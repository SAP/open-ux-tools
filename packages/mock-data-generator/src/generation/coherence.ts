import type { JsonValue, MockDataRow, SyntheticCoherenceRule } from '../types.js';
import type { SchemaEntity, SchemaProperty } from '../schema/graph.js';
import { packagedBanks } from '../semantics/bank-store.js';
import { semanticRules, type CoherenceVocabulary, type VdmFieldGroups } from '../semantics/rule-store.js';
import { lazy } from '../lazy.js';
import { ACTIVE_ROW_DRAFT_FLAGS, DRAFT_STATE_PROPERTY_NAMES } from '../spec/draft.js';
import { instantJson, SAP_V2_TERM, utcMilliseconds, VOCABULARY_TERM_SUFFIX } from '../spec/odata.js';
import { propertyValueIsValid } from './constraints.js';
import { identifierTokens } from '../naming.js';

type MutableRow = Record<string, JsonValue>;

/**
 * The coherence vocabulary of the semantic rule store.
 *
 * @returns the phone, country, status, balance and monetary words
 */
function vocabulary(): CoherenceVocabulary {
    return semanticRules().coherenceVocabulary;
}

/**
 * The SAP standard-view field groups of the semantic rule store.
 *
 * @returns the unit, conversion, lifecycle and processing-status profiles
 */
function fieldGroups(): VdmFieldGroups {
    return semanticRules().vdmFieldGroups;
}

/** Exact conversions of the bank units to their SI base unit, for the units the store records one for. */
const siConversionFactors: () => ReadonlyMap<string, Readonly<{ numerator: number; denominator: number }>> = lazy(
    () =>
        new Map(
            packagedBanks().unitSamples.flatMap(({ code, toBaseNumerator, toBaseDenominator }) =>
                toBaseNumerator === undefined || toBaseDenominator === undefined
                    ? []
                    : [[code, { numerator: toBaseNumerator, denominator: toBaseDenominator }] as const]
            )
        )
);
const TEMPORAL_TYPES = new Set<SchemaProperty['primitiveType']>(['date', 'datetime', 'datetimeoffset']);
/** Phone formats of the bank locations, keyed by upper-case country code and country name. */
const phoneFormats: () => ReadonlyMap<string, Readonly<{ prefix: string; subscriberDigits: number }>> = lazy(
    () =>
        new Map(
            packagedBanks().locations.flatMap(({ country, countryName, phonePrefix, phoneSubscriberDigits }) => {
                const format = { prefix: phonePrefix, subscriberDigits: phoneSubscriberDigits };
                return [
                    [country.toUpperCase(), format],
                    [countryName.toUpperCase(), format]
                ] as const;
            })
        )
);

const ALL_COHERENCE_RULES: readonly SyntheticCoherenceRule[] = [
    'temporal',
    'status',
    'units',
    'monetary',
    'balance',
    'conversion',
    'lifecycle',
    'processing-status',
    'country-phone'
];

/**
 * Lowercase name tokens for the coherence vocabulary, which matches capital runs joined to the next
 * word (`ORDERId` is the one token `orderid`).
 *
 * @param value identifier
 * @returns lowercase tokens
 */
function tokens(value: string): ReadonlyArray<string> {
    return identifierTokens(value, { splitAcronyms: false });
}

/**
 * A name's words joined into one lower-case string, so differently cased or separated names compare equal.
 *
 * @param value the identifier or label
 * @returns the normalized name
 */
function normalized(value: string): string {
    return tokens(value).join('');
}

/**
 * The properties of an entity by normalized name.
 *
 * @param entity the entity
 * @returns the properties keyed by normalized name
 */
function propertyMap(entity: SchemaEntity): ReadonlyMap<string, SchemaProperty> {
    return new Map(entity.properties.map((property) => [normalized(property.name), property]));
}

interface CountryPhonePair {
    country: SchemaProperty;
    phone: SchemaProperty;
}

/**
 * The words of a field's name that are not ignored, which tie it to the field it describes.
 *
 * @param property the field
 * @param ignored the words to leave out
 * @returns the context words
 */
function contextualTokens(property: SchemaProperty, ignored: ReadonlySet<string>): ReadonlySet<string> {
    return new Set(tokens(property.name).filter((token) => !ignored.has(token)));
}

/**
 * How many context words of its name, and of its entity's name when given, a phone or place field shares
 * with a country field (`Payee` of `PayeePhone` and `PayeeCountry`, or of a payee entity's `Phone`).
 *
 * @param field the phone or place field
 * @param country the country field
 * @param entityName the name of the field's entity, whose words also give the field its context
 * @returns the number of shared context words
 */
export function sharedContext(field: SchemaProperty, country: SchemaProperty, entityName?: string): number {
    const fieldContext = new Set([
        ...contextualTokens(field, vocabulary().phoneContextIgnored),
        ...(entityName === undefined ? [] : tokens(entityName))
    ]);
    return [...contextualTokens(country, vocabulary().countryContextIgnored)].filter((token) => fieldContext.has(token))
        .length;
}

/**
 * The country field a phone or place field belongs to: the only one, else the one sharing the most name
 * words with it (`PayeeCountry` for `PayeePhone`), else the field named only as a country.
 *
 * @param field the phone or place field
 * @param countries the entity's country fields
 * @returns the country field, or undefined when none matches
 */
export function matchingCountry(
    field: SchemaProperty,
    countries: ReadonlyArray<SchemaProperty>
): SchemaProperty | undefined {
    if (countries.length === 1) {
        return countries[0];
    }
    const generic = countries.find((country) => vocabulary().country.has(normalized(country.name)));
    const ranked = countries
        .map((country) => ({ country, score: sharedContext(field, country) }))
        .sort((left, right) => right.score - left.score);
    return ranked[0]?.score > 0 && ranked[0].score > (ranked[1]?.score ?? -1) ? ranked[0].country : generic;
}

/**
 * Whether a field holds a country code by its name: a string named with a country word and no name word.
 *
 * @param property the field
 * @returns true for a country code field
 */
export function isCountryCodeField(property: SchemaProperty): boolean {
    return (
        property.primitiveType === 'string' &&
        tokens(property.name).some((token) => vocabulary().country.has(token)) &&
        !tokens(property.name).some((token) => vocabulary().countryNameMarkers.has(token))
    );
}

/**
 * The phone fields of an entity paired with the country code field they belong to.
 *
 * @param entity the entity
 * @returns the country and phone fields of each pair
 */
function countryPhonePairs(entity: SchemaEntity): ReadonlyArray<CountryPhonePair> {
    const countries = entity.properties.filter(isCountryCodeField);
    const phones = entity.properties.filter(
        (property) =>
            property.primitiveType === 'string' && tokens(property.name).some((token) => vocabulary().phone.has(token))
    );
    return phones.flatMap((phone) => {
        const country = matchingCountry(phone, countries);
        return country ? [{ country, phone }] : [];
    });
}

/**
 * Rewrite the phone fields of pairs so they carry the dialing prefix of the row's country, keeping the subscriber digits
 * when they have the right count and deriving them otherwise.
 *
 * @param rows the rows, changed in place
 * @param pairs the country and phone fields
 * @param seed the generation seed
 * @param protectedProperties fields that must keep their values
 */
function reconcileCountryPhones(
    rows: ReadonlyArray<MutableRow>,
    pairs: ReadonlyArray<CountryPhonePair>,
    seed: number,
    protectedProperties: ReadonlySet<string>
): void {
    rows.forEach((row, rowIndex) => {
        pairs.forEach(({ country, phone }, phoneIndex) => {
            if (propertyIsProtected(phone, protectedProperties)) {
                return;
            }
            const countryValue = row[country.name];
            const format =
                typeof countryValue === 'string' ? phoneFormats().get(countryValue.trim().toUpperCase()) : undefined;
            if (!format) {
                return;
            }
            const { prefix, subscriberDigits } = format;
            const current = row[phone.name];
            const currentDigits =
                typeof current === 'string' ? current.replace(/\D/gu, '').slice(-subscriberDigits) : '';
            const smallest = 10 ** (subscriberDigits - 1);
            const fallbackDigits = String(
                ((Math.abs(seed) + rowIndex * 1_000_003 + phoneIndex * 97) % (9 * smallest)) + smallest
            );
            setIfValid(
                row,
                phone,
                `${prefix} ${currentDigits.length === subscriberDigits ? currentDigits : fallbackDigits}`
            );
        });
    });
}

/**
 * The key that ties a start or end date field to its counterpart: its name without the marker word. A field that is not
 * temporal, names no anchor or holds no marker has none.
 *
 * @param property the field
 * @param markers the start or end marker words
 * @returns the pair key, or undefined
 */
function datePairKey(property: SchemaProperty, markers: ReadonlySet<string>): string | undefined {
    if (!TEMPORAL_TYPES.has(property.primitiveType)) {
        return undefined;
    }
    const nameTokens = tokens(property.name);
    if (!nameTokens.some((token) => semanticRules().temporalVocabulary.datePairAnchor.has(token))) {
        return undefined;
    }
    const marker = nameTokens.find((token) => markers.has(token));
    return marker ? nameTokens.filter((token) => token !== marker).join(':') : undefined;
}

/**
 * The start and end date fields of an entity that belong together, matched by their names without the start and end
 * markers.
 *
 * @param entity the entity
 * @returns the start and end field of each pair
 */
export function datePairs(entity: SchemaEntity): ReadonlyArray<readonly [SchemaProperty, SchemaProperty]> {
    const starts = new Map<string, SchemaProperty>();
    const ends = new Map<string, SchemaProperty>();
    for (const property of entity.properties) {
        const startKey = datePairKey(property, semanticRules().temporalVocabulary.datePairStart);
        const endKey = datePairKey(property, semanticRules().temporalVocabulary.datePairEnd);
        if (startKey) {
            starts.set(startKey, property);
        }
        if (endKey) {
            ends.set(endKey, property);
        }
    }
    return [...starts].flatMap(([key, start]) => {
        const end = ends.get(key);
        return end ? [[start, end] as const] : [];
    });
}

/**
 * The status code fields of an entity paired with their text fields, matched by the status marker and text suffix in
 * the field names.
 *
 * @param entity the entity
 * @returns the code and text field of each pair
 */
function statusPairs(entity: SchemaEntity): ReadonlyArray<readonly [SchemaProperty, SchemaProperty]> {
    const properties = propertyMap(entity);
    return entity.properties.flatMap((code) => {
        const base = normalized(code.name);
        if (
            !base.includes(vocabulary().statusMarker) ||
            base.endsWith(vocabulary().statusTextSuffix) ||
            code.primitiveType !== 'string'
        ) {
            return [];
        }
        const text = properties.get(`${base}${vocabulary().statusTextSuffix}`);
        return text?.primitiveType === 'string' ? [[code, text] as const] : [];
    });
}

interface UnitGroup {
    code: SchemaProperty;
    text: SchemaProperty;
    iso: SchemaProperty;
    temperature?: SchemaProperty;
    pressure?: SchemaProperty;
}

/**
 * The unit of measure fields of an entity (code, text and ISO code, and the dimension exponents when present).
 *
 * @param entity the entity
 * @returns the group, or undefined when the code, text or ISO code field is missing or not a string
 */
function unitGroup(entity: SchemaEntity): UnitGroup | undefined {
    const properties = propertyMap(entity);
    const code = properties.get(fieldGroups().unitOfMeasure.code);
    const text = properties.get(fieldGroups().unitOfMeasure.text);
    const iso = properties.get(fieldGroups().unitOfMeasure.iso);
    const temperature = properties.get(fieldGroups().unitOfMeasure.temperature);
    const pressure = properties.get(fieldGroups().unitOfMeasure.pressure);
    return code?.primitiveType === 'string' && text?.primitiveType === 'string' && iso?.primitiveType === 'string'
        ? { code, text, iso, temperature, pressure }
        : undefined;
}

/**
 * The four amounts of a statement balance, in the bank-statement convention closing = opening + credit - debit.
 * A general-ledger asset account uses the opposite sign, so the rule applies only where a scenario opts in.
 */
interface BalanceGroup {
    opening: SchemaProperty;
    debit: SchemaProperty;
    credit: SchemaProperty;
    closing: SchemaProperty;
}

interface MonetaryGroup {
    currency: SchemaProperty;
    amounts: ReadonlyArray<SchemaProperty>;
}

interface ConversionGroup {
    unit?: SchemaProperty;
    additive?: SchemaProperty;
    numerator?: SchemaProperty;
    denominator?: SchemaProperty;
    exponent?: SchemaProperty;
}

/**
 * The opening, debit, credit and closing amounts of an entity, found by their names.
 *
 * @param entity the entity
 * @returns the group, or undefined when one of the four amounts is missing
 */
function balanceGroup(entity: SchemaEntity): BalanceGroup | undefined {
    const numeric = entity.properties.filter(
        (property) =>
            (property.primitiveType === 'decimal' || property.primitiveType === 'int') &&
            tokens(property.name).at(-1) !== vocabulary().fieldControlSuffix
    );
    const find = (parts: ReadonlyArray<string>): SchemaProperty | undefined =>
        numeric.find((property) => parts.every((part) => normalized(property.name).includes(part)));
    const opening = find(vocabulary().balance.opening);
    const debit = find(vocabulary().balance.debit);
    const credit = find(vocabulary().balance.credit);
    const closing = find(vocabulary().balance.closing);
    return opening && debit && credit && closing ? { opening, debit, credit, closing } : undefined;
}

/**
 * The currency fields of an entity with the amounts each one governs. An amount belongs to the currency named by its
 * annotation, else to one that shares a context word with it, else to the only currency of the entity.
 *
 * @param entity the entity
 * @returns the currency and amounts of each group
 */
function monetaryGroups(entity: SchemaEntity): ReadonlyArray<MonetaryGroup> {
    const stringProperties = entity.properties.filter((property) => property.primitiveType === 'string');
    const currencies = stringProperties.filter(
        (property) =>
            tokens(property.name).some((token) => vocabulary().currency.has(token)) ||
            (property.dataElement !== undefined &&
                vocabulary().currencyDataElements.has(property.dataElement.toUpperCase())) ||
            property.annotations.some(
                ({ term, value }) =>
                    term.toLowerCase() === SAP_V2_TERM.semantics &&
                    typeof value === 'string' &&
                    vocabulary().currencySemantics.has(value.toLowerCase())
            )
    );
    const currencyAnnotationTarget = (property: SchemaProperty): SchemaProperty | undefined => {
        for (const { term, value } of property.annotations) {
            const normalizedTerm = term.toLowerCase();
            if (
                typeof value !== 'string' ||
                (!normalizedTerm.endsWith(VOCABULARY_TERM_SUFFIX.isoCurrency) && normalizedTerm !== SAP_V2_TERM.unit)
            ) {
                continue;
            }
            const propertyName = value.split('/').at(-1);
            const target = stringProperties.find(({ name }) => name === propertyName);
            if (
                target &&
                (normalizedTerm.endsWith(VOCABULARY_TERM_SUFFIX.isoCurrency) || currencies.includes(target))
            ) {
                return target;
            }
        }
        return undefined;
    };
    const amounts = entity.properties.filter((property) => {
        if (property.primitiveType !== 'decimal' && property.primitiveType !== 'int') {
            return false;
        }
        const nameTokens = tokens(property.name);
        return (
            currencyAnnotationTarget(property) !== undefined ||
            nameTokens.some((token) => vocabulary().amount.has(token))
        );
    });
    const grouped = new Map<string, MonetaryGroup>();
    for (const amount of amounts) {
        const annotationCurrency = currencyAnnotationTarget(amount);
        const contextualCurrency = currencies.find((currency) => {
            const amountContext = contextualTokens(amount, vocabulary().amountContextIgnored);
            const currencyContext = contextualTokens(currency, vocabulary().currencyContextIgnored);
            return [...amountContext].some((token) => currencyContext.has(token));
        });
        const currency =
            annotationCurrency ?? contextualCurrency ?? (currencies.length === 1 ? currencies[0] : undefined);
        if (currency) {
            const group = grouped.get(currency.name) ?? { currency, amounts: [] };
            grouped.set(currency.name, { currency, amounts: [...group.amounts, amount] });
        }
    }
    return [...grouped.values()];
}

/**
 * The SI unit conversion fields of an entity (unit, additive term, numerator, denominator and exponent).
 *
 * @param entity the entity
 * @returns the group, or undefined when too few of its fields exist
 */
function conversionGroup(entity: SchemaEntity): ConversionGroup | undefined {
    const properties = propertyMap(entity);
    const group = {
        unit: properties.get(fieldGroups().siUnitConversion.unit),
        additive: properties.get(fieldGroups().siUnitConversion.additive),
        numerator: properties.get(fieldGroups().siUnitConversion.numerator),
        denominator: properties.get(fieldGroups().siUnitConversion.denominator),
        exponent: properties.get(fieldGroups().siUnitConversion.exponent)
    };
    return Object.values(group).filter(Boolean).length >= fieldGroups().siUnitConversion.minimumFields
        ? group
        : undefined;
}

/**
 * The groups of boolean lifecycle flags of an entity that share a name prefix. Each group maps a lifecycle role of the
 * rule store (for example `available`, `deleted`) to its flag.
 *
 * @param entity the entity
 * @returns the groups that have enough flags
 */
function lifecycleGroups(entity: SchemaEntity): ReadonlyArray<Readonly<Record<string, SchemaProperty>>> {
    const groups = new Map<string, Record<string, SchemaProperty>>();
    for (const property of entity.properties) {
        if (property.primitiveType !== 'bool') {
            continue;
        }
        const name = normalized(property.name);
        for (const [role, suffix] of Object.entries(fieldGroups().lifecycle.suffixes)) {
            if (name.endsWith(suffix)) {
                const prefix = name.slice(0, -suffix.length);
                const group = groups.get(prefix) ?? {};
                group[role] = property;
                groups.set(prefix, group);
            }
        }
    }
    return [...groups.values()].filter((group) => Object.keys(group).length >= fieldGroups().lifecycle.minimumFields);
}

interface DraftGroup {
    hasDraft: SchemaProperty;
    hasActive: SchemaProperty;
    isActiveEntity: SchemaProperty;
    activeUuid?: SchemaProperty;
}

interface ProcessingStatusGroup {
    primaryPosted: SchemaProperty;
    secondaryPosted: SchemaProperty;
    interpreted: SchemaProperty;
}

/**
 * The posting and interpretation flags of an entity that form a processing status, found by their name suffixes.
 *
 * @param entity the entity
 * @returns the group, or undefined when one of the three fields is missing
 */
function processingStatusGroup(entity: SchemaEntity): ProcessingStatusGroup | undefined {
    const primaryPosted = entity.properties.find(
        (property) =>
            property.primitiveType === 'bool' &&
            normalized(property.name).endsWith(fieldGroups().processingStatus.primaryPostedSuffix) &&
            !normalized(property.name).includes(fieldGroups().processingStatus.primaryPostedExcludes)
    );
    const secondaryPosted = entity.properties.find(
        (property) =>
            property.primitiveType === 'bool' &&
            normalized(property.name).endsWith(fieldGroups().processingStatus.secondaryPostedSuffix)
    );
    const interpreted = entity.properties.find(
        (property) =>
            (property.primitiveType === 'bool' || property.primitiveType === 'string') &&
            normalized(property.name).endsWith(fieldGroups().processingStatus.interpretedSuffix)
    );
    return primaryPosted && secondaryPosted && interpreted
        ? { primaryPosted, secondaryPosted, interpreted }
        : undefined;
}

/**
 * The draft state flags of an entity (has draft, has active, is active entity and, when present, the active UUID).
 *
 * @param entity the entity
 * @returns the group, or undefined when a draft flag is missing or not a boolean
 */
function draftGroup(entity: SchemaEntity): DraftGroup | undefined {
    const properties = propertyMap(entity);
    const hasDraft = properties.get(DRAFT_STATE_PROPERTY_NAMES.hasDraft);
    const hasActive = properties.get(DRAFT_STATE_PROPERTY_NAMES.hasActive);
    const isActiveEntity = properties.get(DRAFT_STATE_PROPERTY_NAMES.isActiveEntity);
    const activeUuid = properties.get(DRAFT_STATE_PROPERTY_NAMES.activeUuid);
    return hasDraft?.primitiveType === 'bool' &&
        hasActive?.primitiveType === 'bool' &&
        isActiveEntity?.primitiveType === 'bool'
        ? { hasDraft, hasActive, isActiveEntity, ...(activeUuid ? { activeUuid } : {}) }
        : undefined;
}

/**
 * Set a row's field to a value when the field accepts it.
 *
 * @param row the row, changed in place
 * @param property the field
 * @param value the value to set
 */
function setIfValid(row: MutableRow, property: SchemaProperty, value: JsonValue): void {
    if (propertyValueIsValid(property, value)) {
        row[property.name] = value;
    }
}

/**
 * Whether a field must keep its value: it is protected, or it is an enumeration.
 *
 * @param property the field
 * @param protectedProperties fields that must keep their values
 * @returns true when the field must not be rewritten
 */
function propertyIsProtected(property: SchemaProperty, protectedProperties: ReadonlySet<string>): boolean {
    return protectedProperties.has(property.name) || property.enumValues !== undefined;
}

/**
 * Whether any field of a group must keep its value.
 *
 * @param properties the fields of the group
 * @param protectedProperties fields that must keep their values
 * @returns true when a field of the group is protected
 */
function groupIsProtected(
    properties: ReadonlyArray<SchemaProperty>,
    protectedProperties: ReadonlySet<string>
): boolean {
    return properties.some((property) => propertyIsProtected(property, protectedProperties));
}

/**
 * Repair a row whose end date is before its start date by moving the end a few days past the start, within the
 * configured repair gap. Protected, non-string or unparsable dates are left as they are.
 *
 * @param row the row, changed in place
 * @param start the start date field
 * @param end the end date field
 * @param rowIndex the row's position, which varies the gap
 * @param protectedProperties fields that must keep their values
 */
function reconcileDates(
    row: MutableRow,
    start: SchemaProperty,
    end: SchemaProperty,
    rowIndex: number,
    protectedProperties: ReadonlySet<string>
): void {
    if (groupIsProtected([start, end], protectedProperties)) {
        return;
    }
    const startValue = row[start.name];
    const endValue = row[end.name];
    // Compared as instants: two fields may write the same instant with different fractional digits.
    if (
        typeof startValue !== 'string' ||
        typeof endValue !== 'string' ||
        utcMilliseconds(startValue) <= utcMilliseconds(endValue)
    ) {
        return;
    }
    const parsed = new Date(utcMilliseconds(startValue));
    if (Number.isNaN(parsed.getTime())) {
        return;
    }
    const { minimum, maximum } = semanticRules().generationRanges.dateRepairGapDays;
    parsed.setUTCDate(parsed.getUTCDate() + minimum + (rowIndex % (maximum - minimum + 1)));
    setIfValid(row, end, instantJson(end, parsed));
}

/**
 * The words a code spells, capitalised (`IN_PROCESS` gives `In Process`); undefined for a code without letters,
 * whose meaning its characters do not tell.
 *
 * @param code the code
 * @returns the display words, or undefined
 */
function displayText(code: string): string | undefined {
    const parts = tokens(code);
    return parts.some((part) => /[a-z]/iu.test(part))
        ? parts.map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`).join(' ')
        : undefined;
}

/**
 * The text of a status code: the status bank's meaning when the bank supplied the code, else the words the code
 * spells, else the code. The bank never names a code from elsewhere (`A` may mean approved, active or anything).
 *
 * @param code the status code
 * @param property the text field
 * @param fromBank whether the code was drawn from the status bank
 * @returns the text, or undefined when none fits the field
 */
function statusText(code: string, property: SchemaProperty, fromBank: boolean): string | undefined {
    const known = fromBank ? packagedBanks().statusSamples.find((value) => value.code === code)?.text : undefined;
    const candidates = [known, displayText(code), code].filter(
        (candidate): candidate is string => candidate !== undefined
    );
    return candidates.find((candidate) => propertyValueIsValid(property, candidate));
}

/**
 * The code and text pairs a status field can hold: the declared enum codes, else the status bank's, each with a text that
 * fits the text field.
 *
 * @param code the status code field
 * @param text the status text field
 * @returns the valid code and text pairs
 */
function statusDomain(code: SchemaProperty, text: SchemaProperty): ReadonlyArray<readonly [string, string]> {
    const declared = code.enumValues?.filter((value): value is string => typeof value === 'string');
    const fromBank = !declared || declared.length === 0;
    const codes = fromBank ? packagedBanks().statusSamples.map((value) => value.code) : declared;
    return [...new Set(codes)].flatMap((candidate) => {
        const label = statusText(candidate, text, fromBank);
        return propertyValueIsValid(code, candidate) && label ? [[candidate, label] as const] : [];
    });
}

/**
 * Give each row a status code and its text, cycling through the status domain. When the code must be kept, only its text
 * is rewritten.
 *
 * @param rows the rows, changed in place
 * @param code the status code field
 * @param text the status text field
 * @param seed the generation seed
 * @param protectedProperties fields that must keep their values
 * @returns true when the status domain could be applied, false when it is empty or its text is protected
 */
function reconcileStatus(
    rows: ReadonlyArray<MutableRow>,
    code: SchemaProperty,
    text: SchemaProperty,
    seed: number,
    protectedProperties: ReadonlySet<string>
): boolean {
    const values = statusDomain(code, text);
    if (values.length === 0 || propertyIsProtected(text, protectedProperties)) {
        return false;
    }
    const preserveCodes = propertyIsProtected(code, protectedProperties) || (code.isKey && rows.length > values.length);
    rows.forEach((row, rowIndex) => {
        if (preserveCodes) {
            const currentCode = row[code.name];
            const label = typeof currentCode === 'string' ? statusText(currentCode, text, false) : undefined;
            if (label && propertyValueIsValid(code, currentCode)) {
                row[text.name] = label;
            }
            return;
        }
        const [candidateCode, label] = values[(Math.abs(seed) + rowIndex) % values.length];
        row[code.name] = candidateCode;
        row[text.name] = label;
    });
    return true;
}

/**
 * The unit of a code with its ISO code and text: from the unit bank, else the words the code spells.
 *
 * @param code the unit code
 * @param group the unit of measure fields
 * @returns the code, ISO code and text, or undefined when a field rejects one of them
 */
function unitValue(code: string, group: UnitGroup): Readonly<{ code: string; iso: string; text: string }> | undefined {
    const known = packagedBanks().unitSamples.find((value) => value.code === code);
    const textCandidates = [known?.text, displayText(code), code].filter(
        (candidate): candidate is string => candidate !== undefined
    );
    const isoCandidates = [known?.iso, code].filter((candidate): candidate is string => candidate !== undefined);
    const text = textCandidates.find((candidate) => propertyValueIsValid(group.text, candidate));
    const iso = isoCandidates.find((candidate) => propertyValueIsValid(group.iso, candidate));
    return propertyValueIsValid(group.code, code) && text && iso ? { code, text, iso } : undefined;
}

/**
 * The units a unit group can hold: the declared enum codes, else the unit bank's.
 *
 * @param group the unit of measure fields
 * @returns the valid units with their ISO code and text
 */
function unitDomain(group: UnitGroup): ReadonlyArray<Readonly<{ code: string; iso: string; text: string }>> {
    const declared = group.code.enumValues?.filter((value): value is string => typeof value === 'string');
    const codes = declared && declared.length > 0 ? declared : packagedBanks().unitSamples.map((value) => value.code);
    return [...new Set(codes)].flatMap((code) => {
        const value = unitValue(code, group);
        return value ? [value] : [];
    });
}

/**
 * Give each row a unit code with its ISO code and text, cycling through the unit domain, and zero the dimension
 * exponents. When the code must be kept, only its text and ISO code are rewritten.
 *
 * @param rows the rows, changed in place
 * @param group the unit of measure fields
 * @param seed the generation seed
 * @param protectedProperties fields that must keep their values
 */
function reconcileUnits(
    rows: ReadonlyArray<MutableRow>,
    group: UnitGroup,
    seed: number,
    protectedProperties: ReadonlySet<string>
): void {
    const values = unitDomain(group);
    if (
        values.length === 0 ||
        propertyIsProtected(group.text, protectedProperties) ||
        propertyIsProtected(group.iso, protectedProperties)
    ) {
        return;
    }
    const preserveCodes =
        propertyIsProtected(group.code, protectedProperties) || (group.code.isKey && rows.length > values.length);
    rows.forEach((row, rowIndex) => {
        const reconcileDimensionExponents = (): void => {
            if (group.temperature && !propertyIsProtected(group.temperature, protectedProperties)) {
                setIfValid(row, group.temperature, 0);
            }
            if (group.pressure && !propertyIsProtected(group.pressure, protectedProperties)) {
                setIfValid(row, group.pressure, 0);
            }
        };
        if (preserveCodes) {
            const currentCode = row[group.code.name];
            const value = typeof currentCode === 'string' ? unitValue(currentCode, group) : undefined;
            if (value) {
                row[group.text.name] = value.text;
                row[group.iso.name] = value.iso;
            }
            reconcileDimensionExponents();
            return;
        }
        const value = values[(Math.abs(seed) + rowIndex) % values.length];
        row[group.code.name] = value.code;
        row[group.text.name] = value.text;
        row[group.iso.name] = value.iso;
        reconcileDimensionExponents();
    });
}

/**
 * A number rounded to the decimals the field holds: none for an integer, else its scale (two when it has none).
 *
 * @param value the number
 * @param property the field
 * @returns the rounded number
 */
function rounded(value: number, property: SchemaProperty): number {
    return Number(value.toFixed(property.primitiveType === 'int' ? 0 : (property.scale ?? 2)));
}

interface BalanceTuple {
    opening: number;
    debit: number;
    credit: number;
    closing: number;
}

/**
 * Whether a balance tuple closes (opening + credit - debit = closing) and each amount is valid for its field.
 *
 * @param group the balance fields
 * @param tuple the amounts
 * @returns true when the tuple holds
 */
function balanceTupleIsValid(group: BalanceGroup, tuple: BalanceTuple): boolean {
    return (
        Math.abs(tuple.opening + tuple.credit - tuple.debit - tuple.closing) < 1e-6 &&
        propertyValueIsValid(group.opening, tuple.opening) &&
        propertyValueIsValid(group.debit, tuple.debit) &&
        propertyValueIsValid(group.credit, tuple.credit) &&
        propertyValueIsValid(group.closing, tuple.closing)
    );
}

/**
 * The values a balance amount may take: only the current value when the field is locked, else the current value, the
 * declared enum numbers and the digits 0 to 9, filtered to those the field accepts.
 *
 * @param property the amount field
 * @param preferred the amount in the row
 * @param locked whether the field must keep its value
 * @returns the candidate values
 */
function numericCandidates(property: SchemaProperty, preferred: unknown, locked: boolean): ReadonlyArray<number> {
    if (locked) {
        return typeof preferred === 'number' && propertyValueIsValid(property, preferred) ? [preferred] : [];
    }
    const declared = property.enumValues?.filter((value): value is number => typeof value === 'number') ?? [];
    const candidates = [
        typeof preferred === 'number' ? Math.abs(rounded(preferred, property)) : undefined,
        ...declared
    ];
    for (let value = 0; value <= 9; value += 1) {
        candidates.push(value);
    }
    return [...new Set(candidates)].filter(
        (candidate): candidate is number => candidate !== undefined && propertyValueIsValid(property, candidate)
    );
}

/**
 * A balance tuple for a row. The row's own amounts are used when they are made non-negative with the debit capped, and
 * closing recomputed; otherwise a search over candidate values finds one that keeps the protected fields.
 *
 * @param row the row
 * @param group the balance fields
 * @param protectedProperties fields that must keep their values
 * @returns the tuple, or undefined when the row has no numeric amounts or no tuple fits
 */
function compatibleBalanceTuple(
    row: MutableRow,
    group: BalanceGroup,
    protectedProperties: ReadonlySet<string>
): BalanceTuple | undefined {
    const opening = row[group.opening.name];
    const debit = row[group.debit.name];
    const credit = row[group.credit.name];
    if (typeof opening !== 'number' || typeof debit !== 'number' || typeof credit !== 'number') {
        return undefined;
    }
    const safeOpening = Math.abs(opening);
    const safeCredit = Math.abs(credit);
    const safeDebit = Math.min(Math.abs(debit), safeOpening + safeCredit);
    const preferred = {
        opening: rounded(safeOpening, group.opening),
        credit: rounded(safeCredit, group.credit),
        debit: rounded(safeDebit, group.debit),
        closing: rounded(safeOpening + safeCredit - safeDebit, group.closing)
    };
    if (
        balanceTupleIsValid(group, preferred) &&
        Object.entries(group).every(
            ([role, property]) =>
                !propertyIsProtected(property, protectedProperties) ||
                Reflect.get(preferred, role) === row[property.name]
        )
    ) {
        return preferred;
    }
    const openings = numericCandidates(
        group.opening,
        row[group.opening.name],
        propertyIsProtected(group.opening, protectedProperties)
    );
    const debits = numericCandidates(
        group.debit,
        row[group.debit.name],
        propertyIsProtected(group.debit, protectedProperties)
    );
    const credits = numericCandidates(
        group.credit,
        row[group.credit.name],
        propertyIsProtected(group.credit, protectedProperties)
    );
    for (const candidateOpening of openings) {
        for (const candidateCredit of credits) {
            for (const candidateDebit of debits) {
                const candidateClosing = candidateOpening + candidateCredit - candidateDebit;
                const tuple = {
                    opening: candidateOpening,
                    debit: candidateDebit,
                    credit: candidateCredit,
                    closing: candidateClosing
                };
                if (
                    (!propertyIsProtected(group.closing, protectedProperties) ||
                        candidateClosing === row[group.closing.name]) &&
                    balanceTupleIsValid(group, tuple)
                ) {
                    return tuple;
                }
            }
        }
    }
    return undefined;
}

/**
 * Make a row's balance close, when a compatible tuple exists.
 *
 * @param row the row, changed in place
 * @param group the balance fields
 * @param protectedProperties fields that must keep their values
 */
function reconcileBalance(row: MutableRow, group: BalanceGroup, protectedProperties: ReadonlySet<string>): void {
    const tuple = compatibleBalanceTuple(row, group, protectedProperties);
    if (!tuple) {
        return;
    }
    row[group.opening.name] = tuple.opening;
    row[group.debit.name] = tuple.debit;
    row[group.credit.name] = tuple.credit;
    row[group.closing.name] = tuple.closing;
}

/**
 * The ISO 4217 minor-unit digits of each recorded currency (SIX List One); undefined for a currency without
 * a minor unit (precious metals, testing codes).
 *
 * @see https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml
 */
const iso4217MinorUnits: () => ReadonlyMap<string, number | undefined> = lazy(
    () => new Map(packagedBanks().iso4217Currencies.map(({ code, minorUnits }) => [code, minorUnits]))
);

/**
 * The ISO 4217 minor-unit digits of a currency: the recorded digits, none for a currency without a minor
 * unit, and two for any code the store does not record.
 *
 * @param currency ISO 4217 alphabetic code
 * @returns the minor-unit digits, or undefined for a currency without a minor unit
 */
export function currencyFractionDigits(currency: string): number | undefined {
    const minorUnits = iso4217MinorUnits();
    return minorUnits.has(currency) ? minorUnits.get(currency) : 2;
}

/**
 * Round the amounts of each row to the decimals of the row's currency, within each amount's own scale.
 *
 * @param rows the rows, changed in place
 * @param group the currency and its amounts
 * @param protectedProperties fields that must keep their values
 */
function reconcileMonetaryGroup(
    rows: ReadonlyArray<MutableRow>,
    group: MonetaryGroup,
    protectedProperties: ReadonlySet<string>
): void {
    rows.forEach((row) => {
        const currency = row[group.currency.name];
        if (typeof currency !== 'string') {
            return;
        }
        const currencyScale = currencyFractionDigits(currency.toUpperCase());
        if (currencyScale === undefined) {
            return;
        }
        group.amounts.forEach((property) => {
            if (propertyIsProtected(property, protectedProperties)) {
                return;
            }
            const value = row[property.name];
            if (typeof value !== 'number') {
                return;
            }
            const propertyScale = property.primitiveType === 'int' ? 0 : (property.scale ?? currencyScale);
            setIfValid(row, property, Number(value.toFixed(Math.min(currencyScale, propertyScale))));
        });
    });
}

/**
 * Set the SI conversion fields of each row from its unit: no additive term and no exponent, and the unit's numerator
 * and denominator (one when the unit is not known).
 *
 * @param rows the rows, changed in place
 * @param group the conversion fields
 * @param protectedProperties fields that must keep their values
 */
function reconcileConversion(
    rows: ReadonlyArray<MutableRow>,
    group: ConversionGroup,
    protectedProperties: ReadonlySet<string>
): void {
    if (
        groupIsProtected(
            Object.values(group).filter((property): property is SchemaProperty => Boolean(property)),
            protectedProperties
        )
    ) {
        return;
    }
    rows.forEach((row) => {
        const unit = group.unit ? row[group.unit.name] : undefined;
        const factor = typeof unit === 'string' ? siConversionFactors().get(unit) : undefined;
        if (group.additive) {
            setIfValid(row, group.additive, 0);
        }
        if (group.numerator) {
            setIfValid(row, group.numerator, factor?.numerator ?? 1);
        }
        if (group.denominator) {
            setIfValid(row, group.denominator, factor?.denominator ?? 1);
        }
        if (group.exponent) {
            setIfValid(row, group.exponent, 0);
        }
    });
}

/**
 * Give each row one lifecycle state, cycling through the states of the rule store, as the flags of a group.
 *
 * @param rows the rows, changed in place
 * @param group the lifecycle flags by lifecycle role
 * @param seed the generation seed
 * @param protectedProperties fields that must keep their values
 */
function reconcileLifecycle(
    rows: ReadonlyArray<MutableRow>,
    group: Readonly<Record<string, SchemaProperty>>,
    seed: number,
    protectedProperties: ReadonlySet<string>
): void {
    if (groupIsProtected(Object.values(group), protectedProperties)) {
        return;
    }
    rows.forEach((row, rowIndex) => {
        const states = fieldGroups().lifecycle.states;
        const state = states[(Math.abs(seed) + rowIndex) % states.length];
        for (const [role, property] of Object.entries(group)) {
            setIfValid(row, property, state[role]);
        }
    });
}

/**
 * Make every row an active instance with no draft, as the Fiori elements mockserver loads mock data.
 *
 * @param rows the rows, changed in place
 * @param group the draft state flags
 * @param protectedProperties fields that must keep their values
 */
function reconcileDraft(
    rows: ReadonlyArray<MutableRow>,
    group: DraftGroup,
    protectedProperties: ReadonlySet<string>
): void {
    if (groupIsProtected(Object.values(group), protectedProperties)) {
        return;
    }
    // Every row is an active instance with no draft, as the Fiori elements mockserver loads mock data.
    rows.forEach((row) => {
        setIfValid(row, group.isActiveEntity, ACTIVE_ROW_DRAFT_FLAGS[DRAFT_STATE_PROPERTY_NAMES.isActiveEntity]);
        setIfValid(row, group.hasActive, ACTIVE_ROW_DRAFT_FLAGS[DRAFT_STATE_PROPERTY_NAMES.hasActive]);
        setIfValid(row, group.hasDraft, ACTIVE_ROW_DRAFT_FLAGS[DRAFT_STATE_PROPERTY_NAMES.hasDraft]);
        if (group.activeUuid?.nullable) {
            row[group.activeUuid.name] = null;
        }
    });
}

/**
 * Give each row one of three processing states (nothing posted, primary posted, both posted), cycling by seed and row,
 * and set the interpretation field to match.
 *
 * @param rows the rows, changed in place
 * @param group the processing status fields
 * @param seed the generation seed
 * @param protectedProperties fields that must keep their values
 */
function reconcileProcessingStatus(
    rows: ReadonlyArray<MutableRow>,
    group: ProcessingStatusGroup,
    seed: number,
    protectedProperties: ReadonlySet<string>
): void {
    if (groupIsProtected(Object.values(group), protectedProperties)) {
        return;
    }
    rows.forEach((row, rowIndex) => {
        const state = (Math.abs(seed) + rowIndex) % 3;
        const primaryPosted = state > 0;
        const secondaryPosted = state > 1;
        setIfValid(row, group.primaryPosted, primaryPosted);
        setIfValid(row, group.secondaryPosted, secondaryPosted);
        let interpreted: unknown;
        if (group.interpreted.primitiveType === 'bool') {
            interpreted = primaryPosted;
        } else {
            interpreted = primaryPosted ? 'X' : null;
        }
        if (propertyValueIsValid(group.interpreted, interpreted)) {
            row[group.interpreted.name] = interpreted;
        } else {
            setIfValid(row, group.interpreted, '');
        }
    });
}

/**
 * Return fields governed as one cross-field coherence group.
 *
 * @param entity the entity
 * @param rules the selected coherence rules
 * @returns the names of the governed fields
 */
export function coherencePropertyNames(
    entity: SchemaEntity,
    rules: readonly SyntheticCoherenceRule[] = ALL_COHERENCE_RULES
): ReadonlySet<string> {
    const names = new Set<string>();
    if (rules.includes('temporal')) {
        datePairs(entity)
            .flat()
            .forEach((property) => names.add(property.name));
    }
    if (rules.includes('status')) {
        statusPairs(entity).forEach(([code, text]) => {
            if (statusDomain(code, text).length > 0) {
                [code, text].forEach((property) => names.add(property.name));
            }
        });
    }
    const units = unitGroup(entity);
    if (units && rules.includes('units') && unitDomain(units).length > 0) {
        Object.values(units).forEach((property) => property && names.add(property.name));
    }
    const balance = balanceGroup(entity);
    if (balance && rules.includes('balance')) {
        Object.values(balance).forEach((property) => names.add(property.name));
    }
    monetaryGroups(entity).forEach(({ currency, amounts }) => {
        const governedAmounts = rules.includes('monetary')
            ? amounts
            : amounts.filter((property) => property.links?.currency === currency.name);
        governedAmounts.forEach((property) => names.add(property.name));
    });
    const conversion = conversionGroup(entity);
    if (conversion && rules.includes('conversion')) {
        Object.values(conversion).forEach((property) => property && names.add(property.name));
    }
    if (rules.includes('lifecycle')) {
        lifecycleGroups(entity).forEach((group) =>
            Object.values(group).forEach((property) => names.add(property.name))
        );
    }
    const draft = draftGroup(entity);
    if (draft) {
        Object.values(draft).forEach((property) => names.add(property.name));
    }
    const processingStatus = processingStatusGroup(entity);
    if (processingStatus && rules.includes('processing-status')) {
        Object.values(processingStatus).forEach((property) => names.add(property.name));
    }
    if (rules.includes('country-phone')) {
        countryPhonePairs(entity).forEach(({ phone }) => names.add(phone.name));
    }
    return names;
}

/**
 * Reconcile conservative, metadata-derived cross-field groups before relationship planning and learned completion.
 *
 * @param entity the entity
 * @param inputRows the rows to reconcile
 * @param seed generation seed
 * @param protectedProperties fields the pass leaves alone
 * @param rules the selected coherence rules
 * @param reconciled receives the properties this pass supplied values for, so the caller attributes them to
 * the coherence rule rather than the typed floor
 * @returns the reconciled rows
 */
export function applySemanticCoherence(
    entity: SchemaEntity,
    inputRows: ReadonlyArray<MockDataRow>,
    seed: number,
    protectedProperties: ReadonlySet<string> = new Set(),
    rules: readonly SyntheticCoherenceRule[] = ['temporal'],
    reconciled: Set<string> = new Set()
): ReadonlyArray<MockDataRow> {
    const rows = inputRows.map((row) => ({ ...row }));
    const context: CoherencePass = { entity, seed, protectedProperties, rules };
    reconcileFieldPairs(rows, context, reconciled);
    reconcileFieldGroups(rows, context);
    return rows;
}

/** What one coherence pass reconciles: the entity, the seed, the fields it leaves alone and the selected rules. */
interface CoherencePass {
    entity: SchemaEntity;
    seed: number;
    protectedProperties: ReadonlySet<string>;
    rules: readonly SyntheticCoherenceRule[];
}

/**
 * Reconcile the date pairs, status code and text pairs, units and monetary groups of the rows.
 *
 * @param rows the rows, updated in place
 * @param context the coherence pass
 * @param reconciled receives the status fields this pass supplied values for
 */
function reconcileFieldPairs(rows: MockDataRow[], context: CoherencePass, reconciled: Set<string>): void {
    const { entity, seed, protectedProperties, rules } = context;
    for (const [start, end] of rules.includes('temporal') ? datePairs(entity) : []) {
        rows.forEach((row, rowIndex) => reconcileDates(row, start, end, rowIndex, protectedProperties));
    }
    for (const [code, text] of rules.includes('status') ? statusPairs(entity) : []) {
        if (reconcileStatus(rows, code, text, seed, protectedProperties)) {
            reconciled.add(code.name);
            reconciled.add(text.name);
        }
    }
    const units = unitGroup(entity);
    if (units && rules.includes('units')) {
        reconcileUnits(rows, units, seed, protectedProperties);
    }
    for (const monetaryGroup of monetaryGroups(entity)) {
        const amounts = rules.includes('monetary')
            ? monetaryGroup.amounts
            : monetaryGroup.amounts.filter((property) => property.links?.currency === monetaryGroup.currency.name);
        if (amounts.length > 0) {
            reconcileMonetaryGroup(rows, { ...monetaryGroup, amounts }, protectedProperties);
        }
    }
}

/**
 * Reconcile the balance, conversion, lifecycle, draft, processing-status and country-phone groups of the rows.
 *
 * @param rows the rows, updated in place
 * @param context the coherence pass
 */
function reconcileFieldGroups(rows: MockDataRow[], context: CoherencePass): void {
    const { entity, seed, protectedProperties, rules } = context;
    const balance = balanceGroup(entity);
    if (balance && rules.includes('balance')) {
        rows.forEach((row) => reconcileBalance(row, balance, protectedProperties));
    }
    const conversion = conversionGroup(entity);
    if (conversion && rules.includes('conversion')) {
        reconcileConversion(rows, conversion, protectedProperties);
    }
    for (const group of rules.includes('lifecycle') ? lifecycleGroups(entity) : []) {
        reconcileLifecycle(rows, group, seed, protectedProperties);
    }
    const draft = draftGroup(entity);
    if (draft) {
        reconcileDraft(rows, draft, protectedProperties);
    }
    const processingStatus = processingStatusGroup(entity);
    if (processingStatus && rules.includes('processing-status')) {
        reconcileProcessingStatus(rows, processingStatus, seed, protectedProperties);
    }
    const countryPhones = countryPhonePairs(entity);
    if (countryPhones.length > 0 && rules.includes('country-phone')) {
        reconcileCountryPhones(rows, countryPhones, seed, protectedProperties);
    }
}
