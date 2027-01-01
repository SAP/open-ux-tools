import type {
    ConceptBank,
    ExistingMockData,
    JsonValue,
    MockDataGeneratorDiagnostic,
    MockDataGeneratorOptions,
    MockDataRow,
    MockDataTarget,
    SemanticClassification,
    SyntheticSampleDataset,
    ValueTier
} from '../types.js';
import { VALUE_TIER } from '../types.js';
import { isNameForm } from '../schema/code-texts.js';
import type { PrimitiveType, SchemaEntity, SchemaGraph, SchemaProperty, SchemaRelationship } from '../schema/graph.js';
import { groupsOf } from '../schema/linked-groups.js';
import { valueLists, valueListsOf, valueListsReading } from '../schema/value-lists.js';
import { generationRelationships, relationshipEndNames } from '../schema/relationships.js';
import { referencedFirst } from '../schema/reference-order.js';
import { decidesCode, semanticPropertyKey } from '../semantics/classifier.js';
import { codeShaped, fieldCode, nameInitials, unusedCodes } from '../semantics/code-shape.js';
import { cyclicIndex } from '../semantics/pass-order.js';
import {
    isStringDateRole,
    semanticRoleHasFormat,
    semanticRoleIsStandardCode,
    semanticRoleKeyCardinality
} from '../semantics/role-registry.js';
import { authoredRows, completeValueListDomains, mergedRows, publishedRows, suppliedRowSlots } from './authored.js';
import { suppliedContainedRows } from './containment.js';
import {
    entityRowDraw,
    sampleDomainSize,
    semanticRowContext,
    semanticValue,
    type SemanticRowContext
} from '../semantics/value-banks.js';
import { publicCodes } from './public-codes.js';
import { applySemanticCoherence } from './coherence.js';
import {
    bankShares,
    banksWithoutServiceNames,
    conceptValue,
    distinctConceptValues,
    type BankShare
} from './concept-values.js';
import { propertyValueIsValid } from './constraints.js';
import { listedKeyCodes, type EntityKey } from './listed-keys.js';
import { standardFallbackValue } from '../spec/standard-mockserver.js';
import { compileTemporalPlan, inferredCoherenceRules, type TemporalConstraint } from './temporal-plan.js';
import { compareCodePoints } from '../ordering.js';
import { DRAFT_KEY_PROPERTY_NAMES } from '../spec/draft.js';
import { semanticRules } from '../semantics/rule-store.js';
import { KEY_DATE_SPREAD_DAYS, MAX_ROWS_PER_ENTITY, SATURATED_KEY_CAPACITY } from '../limits.js';
import { createDateWindow, DEFAULT_DATE_WINDOW, LAST_YEAR, type DateWindow } from '../date-window.js';
import { sha256, sha256Uint32 } from '../hash.js';
import { identifierTokens } from '../naming.js';
import { freezeRows, keySignature, optionalReferenceFields, refersToNothing, sameValue } from './rows.js';
import { codeFormProperties, holdsWords, textOfCodeProperties } from './code-texts.js';
import type { DrawValue } from './code-texts.js';
import { coherenceFixedNames, descriptiveKeyNames } from './key-identity.js';
import { activeDraftValue } from './draft-state.js';
import { siblingOffsets } from './sibling-references.js';
import { holdsConstants } from './value-list-context.js';
import { inFacetForm, stringFacets } from '../spec/facets.js';
import { CALENDAR_DATE_FORM, periodText, successivePeriods } from '../spec/calendar-periods.js';
import { instantJson, timeOfDayJson, utcMilliseconds } from '../spec/odata.js';

/**
 * The semantic role to route a field by, or undefined when it has no usable classification: none, an unknown role, or a
 * confidence below its routing threshold (a best-effort decision is routed regardless of confidence).
 *
 * @param classification the field's classification, when it has one
 * @returns the role to route by
 */
function routedRole(classification: SemanticClassification | undefined): string | undefined {
    if (
        !classification ||
        classification.role === 'unknown' ||
        (!classification.bestEffort &&
            classification.confidence < (classification.routeThreshold ?? semanticRules().thresholds.statistics))
    ) {
        return undefined;
    }
    return classification.role;
}

/**
 * The distinct enum values of a field, in declaration order.
 *
 * @param property the field
 * @returns the values, empty when the field has no enumeration
 */
function uniqueEnumValues(property: SchemaProperty): ReadonlyArray<string | number | boolean> {
    return [...new Set(property.enumValues ?? [])];
}

/**
 * An ordinal as a base64 string of its big-endian bytes, at least one byte.
 *
 * @param ordinal the ordinal
 * @param maximumLength the declared length of the key; an empty string when zero
 * @returns the base64 text
 */
function binaryOrdinal(ordinal: number, maximumLength?: number): string {
    if (maximumLength === 0) {
        return '';
    }
    const hexadecimal = ordinal.toString(16).padStart(2, '0');
    return Buffer.from(hexadecimal.length % 2 === 0 ? hexadecimal : `0${hexadecimal}`, 'hex').toString('base64');
}

/**
 * A zero-padded number key of an exact length for an ordinal, wrapping within the numbers of that length (a
 * one-character key starts at 0, a longer one at 10^(length-1)).
 *
 * @param length the key length in digits
 * @param ordinal the ordinal
 * @returns the key
 */
function numericStringKey(length: number, ordinal: number): string {
    const capacity = 10n ** BigInt(length);
    const baseline = length === 1 ? 0n : 10n ** BigInt(length - 1);
    return ((baseline + BigInt(ordinal)) % capacity).toString().padStart(length, '0');
}

interface GovernedStringKeyDomain {
    cardinality: number;
    /** The key of an ordinal below `cardinality`; `offset` rotates the domain so unrelated entity sets differ. */
    value: (ordinal: number, offset?: number) => string;
}

/**
 * A power capped at the saturated key capacity, so a long key cannot overflow a number.
 *
 * @param base the base
 * @param exponent the exponent
 * @returns the power, at most the saturated key capacity
 */
function cappedPower(base: number, exponent: number): number {
    let result = 1;
    for (let index = 0; index < exponent && result < SATURATED_KEY_CAPACITY; index += 1) {
        result = Math.min(SATURATED_KEY_CAPACITY, result * base);
    }
    return result;
}

/**
 * The key domain of a string key that metadata declares a digit sequence: zero-padded numbers of the declared
 * length, at most ten digits.
 *
 * @param property the key property
 * @returns the key domain
 */
function digitSequenceKeyDomain(property: SchemaProperty): GovernedStringKeyDomain {
    const length = Math.min(property.maxLength ?? 8, 10);
    if (length === 0) {
        return { cardinality: 0, value: () => '' };
    }
    const span = length === 1 ? 10 : 9 * 10 ** (length - 1);
    return {
        cardinality: Math.min(SATURATED_KEY_CAPACITY, span),
        value: (ordinal, offset = 0) => numericStringKey(length, (offset + ordinal) % span)
    };
}

/**
 * The key domain of a serial-number key: `SN` (or `S` in two characters) and an upper-case base-36 ordinal.
 *
 * @param property the key property
 * @returns the key domain
 */
function serialNumberKeyDomain(property: SchemaProperty): GovernedStringKeyDomain {
    const length = Math.min(property.maxLength ?? 18, 18);
    if (length === 0) {
        return { cardinality: 0, value: () => '' };
    }
    let prefix = '';
    if (length >= 3) {
        prefix = 'SN';
    } else if (length === 2) {
        prefix = 'S';
    }
    const suffixLength = length - prefix.length;
    const cardinality = cappedPower(36, suffixLength);
    return {
        cardinality,
        value: (ordinal) => `${prefix}${(ordinal % cardinality).toString(36).toUpperCase().padStart(suffixLength, '0')}`
    };
}

/**
 * Keep governed key formatting and declared capacity on the same domain definition.
 *
 * @param property the key property
 * @param dateWindow the calendar window that key periods run through
 * @returns the key domain, or undefined when no format governs the key
 */
function governedStringKeyDomain(
    property: SchemaProperty,
    dateWindow: DateWindow
): GovernedStringKeyDomain | undefined {
    const { digits, period } = stringFacets(property);
    // A key that metadata declares a period takes the periods of the date window, one after the other.
    if (period !== undefined) {
        const { count, period: value } = successivePeriods(period, new Date(dateWindow.startMs), dateWindow.years);
        return { cardinality: count, value };
    }
    // A key that metadata declares a digit sequence is a zero-padded number, whatever its name.
    if (digits) {
        return digitSequenceKeyDomain(property);
    }
    const words = new Set(identifierTokens(property.name, { splitAcronyms: false }));
    if (words.has('serial')) {
        return serialNumberKeyDomain(property);
    }
    // SAP business-object keys named by the object alone (`Customer`, `Supplier`, `SalesDocument`,
    // `AccountingDocument`) are numeric, like the DDIC types KUNNR, LIFNR, VBELN and BELNR.
    if ([...words].some((word) => ['customer', 'supplier', 'order', 'document'].includes(word))) {
        const length = Math.min(property.maxLength ?? 10, 10);
        if (length === 0) {
            return { cardinality: 0, value: () => '' };
        }
        const cardinality = cappedPower(10, length);
        return { cardinality, value: (ordinal) => numericStringKey(length, ordinal) };
    }
    return readableStringKeyDomain(property, words);
}

/**
 * The key format of a string key no other rule governs, for columns of four or more characters: a zero-padded
 * number for an identifier, else name initials and an ordinal (`ST0001`).
 *
 * @param property the key property
 * @param words the lower-case words of its name
 * @returns the key domain, or undefined for columns shorter than four characters
 */
function readableStringKeyDomain(
    property: SchemaProperty,
    words: ReadonlySet<string>
): GovernedStringKeyDomain | undefined {
    if (property.maxLength !== undefined && property.maxLength < 4) {
        return undefined;
    }
    const nameWords = [...words];
    const last = nameWords.at(-1) ?? '';
    const length = Math.min(property.maxLength ?? 8, 10);
    if (['id', 'number', 'no', 'nr', 'num'].includes(last)) {
        // A rotation of the numbers from 10^(length-1): distinct for every ordinal below the cardinality.
        const span = 9 * 10 ** (length - 1);
        return {
            cardinality: Math.min(SATURATED_KEY_CAPACITY, span),
            value: (ordinal, offset = 0) => numericStringKey(length, (offset + ordinal) % span)
        };
    }
    const prefix = nameInitials(property.name, Math.min(3, length - 3));
    const digits = length - prefix.length;
    return {
        cardinality: cappedPower(10, digits),
        value: (ordinal, offset = 0) => `${prefix}${String((offset + ordinal) % 10 ** digits).padStart(digits, '0')}`
    };
}

/**
 * The range an integer field takes values from: the preferred range clipped to the field's numeric facets. When the two
 * do not overlap, the facet range is used.
 *
 * @param property the field
 * @param preferredMinimum the lowest value to prefer
 * @param preferredMaximum the highest value to prefer
 * @returns the inclusive minimum and maximum
 */
function integerRange(
    property: SchemaProperty,
    preferredMinimum: number,
    preferredMaximum: number
): Readonly<{ minimum: number; maximum: number }> {
    const facetMinimum = property.numericMinimum ?? Number.MIN_SAFE_INTEGER;
    const facetMaximum = property.numericMaximum ?? Number.MAX_SAFE_INTEGER;
    const minimum = Math.max(facetMinimum, preferredMinimum);
    const maximum = Math.min(facetMaximum, preferredMaximum);
    return minimum <= maximum ? { minimum, maximum } : { minimum: facetMinimum, maximum: facetMaximum };
}

const SECONDS_PER_DAY = 86_400;
const MILLISECONDS_PER_SECOND = 1_000;
const MILLISECONDS_PER_DAY = SECONDS_PER_DAY * MILLISECONDS_PER_SECOND;
/** The types whose values name a day. */
const DAY_TYPES: ReadonlySet<PrimitiveType> = new Set(['date', 'datetime', 'datetimeoffset']);

/**
 * The first instant of a seeded key-date sequence: midnight of a seeded day within the key-date spread
 * of the window, or, for a key that follows another, the longest gap of an ordered pair after that key's sequence.
 *
 * @param dateWindow the calendar window
 * @param seed the generation seed
 * @param profile the key's generation profile
 * @returns epoch milliseconds
 */
function keyDateStartMs(dateWindow: DateWindow, seed: number, profile: KeyGenerationProfile): number {
    const { scope, earlierScope } = profile;
    const spreadDays = Math.min(KEY_DATE_SPREAD_DAYS, dateWindow.days);
    const gapDays = earlierScope === undefined ? 0 : semanticRules().temporalSpread.maximumGapDays;
    const firstDay = sha256Uint32(`${seed}:${earlierScope ?? scope}:date-key`) % spreadDays;
    return dateWindow.startMs + (firstDay + gapDays) * MILLISECONDS_PER_DAY;
}

/**
 * The key value of an ordinal for a key property, by type: an enum member, a counter, a hash-derived guid, a
 * consecutive date or timestamp, a time of day, binary bytes or a string in the key's governed format.
 *
 * @param profile the key's generation profile, whose scope separates the domains of unrelated keys
 * @param ordinal the ordinal of the row within the key's domain
 * @param seed the generation seed
 * @param dateWindow the calendar window that key dates start in
 * @returns the key value
 * @throws {TypeError} when the property type cannot be a key
 */
function keyValue(profile: KeyGenerationProfile, ordinal: number, seed: number, dateWindow: DateWindow): JsonValue {
    const { property, scope } = profile;
    const values = uniqueEnumValues(property);
    if (values.length > 0) {
        return values[ordinal % values.length];
    }
    switch (property.primitiveType) {
        case 'int': {
            const range = integerRange(property, 1, Number.MAX_SAFE_INTEGER);
            return range.minimum + ordinal;
        }
        case 'decimal': {
            const precision = Math.min(property.precision ?? 15, 15);
            const scale = Math.min(property.scale ?? 0, precision);
            return Number((ordinal / 10 ** scale).toFixed(scale));
        }
        case 'bool':
            return ordinal % 2 === 1;
        case 'guid': {
            const value = sha256(`${seed}:${scope}:${ordinal}`);
            return `${value.slice(0, 8)}-${value.slice(8, 12)}-4${value.slice(13, 16)}-a${value.slice(
                17,
                20
            )}-${value.slice(20, 32)}`;
        }
        case 'date':
            return instantJson(
                property,
                new Date(keyDateStartMs(dateWindow, seed, profile) + ordinal * MILLISECONDS_PER_DAY)
            );
        case 'datetime':
        case 'datetimeoffset':
            return instantJson(
                property,
                new Date(keyDateStartMs(dateWindow, seed, profile) + ordinal * MILLISECONDS_PER_SECOND)
            );
        case 'time': {
            const hours = Math.floor(ordinal / 3_600);
            const minutes = Math.floor((ordinal % 3_600) / 60);
            const seconds = ordinal % 60;
            return timeOfDayJson(
                property.declaredType,
                [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':')
            );
        }
        case 'binary':
            return binaryOrdinal(ordinal, property.maxLength);
        case 'string': {
            const governed = governedStringKeyDomain(property, dateWindow);
            if (governed) {
                return governed.value(ordinal, sha256Uint32(`${seed}:${scope}`));
            }
            const seedHex = sha256(`${seed}:${scope}`).slice(0, 16);
            if (property.maxLength === undefined) {
                const key = `K${seedHex}${ordinal.toString(36)}`;
                return stringFacets(property).upperCase ? key.toUpperCase() : key;
            }
            const capacity = 36n ** BigInt(property.maxLength);
            const value = (BigInt(`0x${seedHex}`) + BigInt(ordinal)) % capacity;
            return value.toString(36).toUpperCase().padStart(property.maxLength, '0');
        }
        default:
            throw new TypeError('Unsupported primitive key type');
    }
}

interface KeyGenerationProfile {
    scope: string;
    /** The key, or the common property of its shared domain, narrowed to the fields that copy it. */
    property: SchemaProperty;
    /** The same before narrowing. */
    declared: SchemaProperty;
    shared: boolean;
    /** The routed role every key of a shared domain is generated with, so all of them hold the same values. */
    role?: string;
    /** The scope of the key that starts the interval this date key ends. */
    earlierScope?: string;
    /** The codes the value helps the caller supplied hold for the key, which its first ordinals take. */
    listed?: ReadonlyArray<JsonValue>;
    /** The public codes that are the whole domain of the key, such as those of the airports. */
    codes?: ReadonlyArray<string>;
}

/**
 * The reference that identifies a property of an entity set across the graph.
 *
 * @param entitySetName the entity set
 * @param propertyName the property
 * @returns the reference
 */
function propertyReference(entitySetName: string, propertyName: string): string {
    return `${entitySetName}\u0000${propertyName}`;
}

/**
 * One property that stands for a group of shared keys: their common type with the facets every member accepts (the
 * shortest length, the tightest numeric range, the enum members all of them allow, and digits or upper case only where
 * one of them requires it).
 *
 * @param properties the keys of the group
 * @returns the common property, or undefined when the types differ or the facets leave no value
 */
function commonKeyProperty(properties: ReadonlyArray<SchemaProperty>): SchemaProperty | undefined {
    const first = properties[0];
    if (!first || properties.some(({ primitiveType }) => primitiveType !== first.primitiveType)) {
        return undefined;
    }
    const constrainedEnums = properties.filter(({ enumValues }) => enumValues !== undefined);
    const enumValues =
        constrainedEnums.length === 0
            ? undefined
            : uniqueEnumValues(constrainedEnums[0]).filter((value) =>
                  properties.every((property) => propertyValueIsValid(property, value))
              );
    if (enumValues?.length === 0) {
        return undefined;
    }
    const maximumLengths = properties.flatMap(({ maxLength }) => (maxLength === undefined ? [] : [maxLength]));
    const numericMinimums = properties.flatMap(({ numericMinimum }) =>
        numericMinimum === undefined ? [] : [numericMinimum]
    );
    const numericMaximums = properties.flatMap(({ numericMaximum }) =>
        numericMaximum === undefined ? [] : [numericMaximum]
    );
    const numericMinimum = numericMinimums.length === 0 ? undefined : Math.max(...numericMinimums);
    const numericMaximum = numericMaximums.length === 0 ? undefined : Math.min(...numericMaximums);
    if (numericMinimum !== undefined && numericMaximum !== undefined && numericMinimum > numericMaximum) {
        return undefined;
    }
    const decimalScale =
        first.primitiveType === 'decimal' ? Math.min(...properties.map(({ scale }) => scale ?? 0)) : first.scale;
    const decimalPrecisionBounds =
        first.primitiveType === 'decimal'
            ? properties.flatMap(({ precision, scale }) =>
                  precision === undefined ? [] : [precision - ((scale ?? 0) - (decimalScale ?? 0))]
              )
            : [];
    const decimalPrecision =
        decimalPrecisionBounds.length === 0 ? first.precision : Math.min(...decimalPrecisionBounds);
    if (first.primitiveType === 'decimal' && decimalPrecision !== undefined && decimalPrecision < 1) {
        return undefined;
    }
    return {
        ...first,
        maxLength: maximumLengths.length === 0 ? undefined : Math.min(...maximumLengths),
        precision: decimalPrecision,
        scale: decimalScale,
        numericMinimum,
        numericMaximum,
        enumValues,
        inheritedFacets: {
            digits: properties.some((property) => stringFacets(property).digits),
            upperCase: properties.some((property) => stringFacets(property).upperCase),
            period: properties.map((property) => stringFacets(property).period).find((period) => period !== undefined)
        }
    };
}

/** Key references that relationships connect, read from the generation relationships. */
interface KeyReferenceLinks {
    /** Foreign-key reference to the key references it points to. */
    groupedTargets: Map<string, Set<string>>;
    /** Key-to-key mappings, as source and target references. */
    directKeyMappings: Array<readonly [string, string]>;
    /** Key reference to the foreign-key properties that copy its values. */
    referencingProperties: Map<string, SchemaProperty[]>;
    /** Key reference to the fields that take its values through a value list. */
    readingProperties: Map<string, SchemaProperty[]>;
}

/**
 * Read which key properties each relationship mapping points to, and which properties copy them.
 *
 * @param graph - The service schema.
 * @param entities - Entities by entity set name.
 * @returns The key reference links, in relationship order.
 */
function keyReferenceLinks(graph: SchemaGraph, entities: ReadonlyMap<string, SchemaEntity>): KeyReferenceLinks {
    const groupedTargets = new Map<string, Set<string>>();
    const directKeyMappings: Array<readonly [string, string]> = [];
    // Every foreign key receives the referenced key's values verbatim, so each key must be generated
    // inside the facets of all the properties that reference it.
    const referencingProperties = new Map<string, SchemaProperty[]>();
    for (const relationship of generationRelationships(graph)) {
        const sourceEntity = entities.get(relationship.fromEntitySet);
        const targetEntity = entities.get(relationship.toEntitySet);
        for (const { sourceProperty, targetProperty } of relationship.mappings) {
            if (!targetEntity?.properties.some(({ name, isKey }) => isKey && name === targetProperty)) {
                continue;
            }
            const source = propertyReference(relationship.fromEntitySet, sourceProperty);
            const target = propertyReference(relationship.toEntitySet, targetProperty);
            const referencing = sourceEntity?.properties.find(({ name }) => name === sourceProperty);
            if (referencing) {
                referencingProperties.set(target, [...(referencingProperties.get(target) ?? []), referencing]);
            }
            const targets = groupedTargets.get(source) ?? new Set<string>();
            targets.add(target);
            groupedTargets.set(source, targets);
            if (sourceEntity?.properties.some(({ name, isKey }) => isKey && name === sourceProperty)) {
                directKeyMappings.push([source, propertyReference(relationship.toEntitySet, targetProperty)]);
            }
        }
    }
    directKeyMappings.push(...valueListKeyMappings(graph));
    return {
        groupedTargets,
        directKeyMappings,
        referencingProperties,
        readingProperties: valueListReaders(graph)
    };
}

/**
 * The fields that take the values of a key through a value list. No other code of the value help can be chosen for
 * them, so a key wider than such a field would leave it without one. Only their form counts: the values such a field
 * enumerates may be those of the supplied value-help rows, which new rows must not repeat.
 *
 * @param graph - The service schema.
 * @returns The reading fields of the key's type, by key reference.
 */
function valueListReaders(graph: SchemaGraph): Map<string, SchemaProperty[]> {
    const readers = new Map<string, SchemaProperty[]>();
    for (const { entity, valueHelp, parameters } of valueLists(graph)) {
        for (const { direction, localProperty, valueListProperty } of parameters) {
            const key = valueHelp?.properties.find(({ isKey, name }) => isKey && name === valueListProperty);
            const reader = entity.properties.find(({ name }) => name === localProperty);
            if (valueHelp && key && direction !== 'DisplayOnly' && reader?.primitiveType === key.primitiveType) {
                const reference = propertyReference(valueHelp.entitySetName, key.name);
                const form = { ...reader, enumValues: undefined };
                readers.set(reference, [...(readers.get(reference) ?? []), form]);
            }
        }
    }
    return readers;
}

/**
 * Key-to-key links that value lists declare: a key mapped to the single key of a value-list entity set takes its
 * values from it. Value-list projection never rewrites keys, so the link must hold at key generation.
 *
 * @param graph - The service schema.
 * @returns The links, as source and target references.
 */
function valueListKeyMappings(graph: SchemaGraph): Array<readonly [string, string]> {
    return valueLists(graph).flatMap(({ entity, owner, collection, valueHelp }) => {
        const targetKeys = valueHelp?.properties.filter(({ isKey }) => isKey) ?? [];
        const mapped = owner.links?.valueListMappings?.find(
            ({ localProperty }) => localProperty === owner.name
        )?.valueListProperty;
        const targetKey = targetKeys.length === 1 ? targetKeys[0] : undefined;
        if (!owner.isKey || !targetKey || mapped !== targetKey.name) {
            return [];
        }
        const source = propertyReference(entity.entitySetName, owner.name);
        const target = propertyReference(collection, targetKey.name);
        return source === target ? [] : [[source, target] as const];
    });
}

/**
 * Group the key references that must be generated from one shared value domain: the targets of a
 * foreign key that points to several keys, and both ends of every key-to-key mapping.
 *
 * @param links - The key reference links.
 * @returns The references of each group, by the group's smallest reference, in first-seen order.
 */
function sharedKeyComponents(links: KeyReferenceLinks): Map<string, string[]> {
    const alternatives = [...links.groupedTargets].flatMap(([source, targets]) =>
        targets.size < 2 ? [] : [...targets].map((target) => [source, target] as const)
    );
    const components = new Map<string, string[]>();
    for (const [reference, root] of groupsOf([...alternatives, ...links.directKeyMappings])) {
        const component = components.get(root) ?? [];
        component.push(reference);
        components.set(root, component);
    }
    return components;
}

/**
 * The key generation profile of every key that relationships connect: keys generated from one shared
 * domain, and keys narrowed to the facets of the foreign keys and value-list fields that copy them.
 *
 * @param graph - The service schema.
 * @returns Profiles by property reference.
 */
function relationshipKeyProfiles(graph: SchemaGraph): ReadonlyMap<string, KeyGenerationProfile> {
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const links = keyReferenceLinks(graph, entities);
    const { referencingProperties, readingProperties } = links;
    const narrowedBy = (property: SchemaProperty, references: ReadonlyArray<string>): SchemaProperty =>
        [referencingProperties, readingProperties].reduce(
            (narrowed, fields) =>
                narrowedKeyProperty(
                    narrowed,
                    references.flatMap((reference) => fields.get(reference) ?? [])
                ),
            property
        );
    const components = sharedKeyComponents(links);
    const profiles = new Map<string, KeyGenerationProfile>();
    const propertyAt = (reference: string): SchemaProperty | undefined => {
        const [entitySetName, propertyName] = reference.split('\u0000');
        return entities.get(entitySetName)?.properties.find(({ name }) => name === propertyName);
    };
    for (const references of components.values()) {
        if (references.length < 2) {
            continue;
        }
        const properties = references.flatMap((reference) => {
            const property = propertyAt(reference);
            return property ? [property] : [];
        });
        if (properties.length !== references.length) {
            continue;
        }
        const property = commonKeyProperty(properties);
        if (!property) {
            continue;
        }
        const sortedReferences = [...references].sort(compareCodePoints);
        const scope = `relationship:${sha256(sortedReferences.join('|'))}`;
        const narrowed = narrowedBy(property, sortedReferences);
        sortedReferences.forEach((reference) =>
            profiles.set(reference, { scope, property: narrowed, declared: property, shared: true })
        );
    }
    for (const reference of new Set([...referencingProperties.keys(), ...readingProperties.keys()])) {
        const property = propertyAt(reference);
        if (profiles.has(reference) || !property) {
            continue;
        }
        const narrowed = narrowedBy(property, [reference]);
        if (narrowed !== property) {
            const [entitySetName, propertyName] = reference.split('\u0000');
            // The scope stays the key's own, so only keys that must narrow change their values.
            profiles.set(reference, {
                scope: `entity:${entitySetName}:${propertyName}`,
                property: narrowed,
                declared: property,
                shared: false
            });
        }
    }
    return profiles;
}

/**
 * Restrict a key's generation facets to those of the fields that copy its values.
 *
 * @param property the key, or the shared profile of keys generated together
 * @param referencing the properties whose values are drawn from the key
 * @returns the narrowed property, or the input when no referencing facet is tighter or the facets share no value
 * (relationship assignment then keeps incompatible values out)
 */
function narrowedKeyProperty(property: SchemaProperty, referencing: ReadonlyArray<SchemaProperty>): SchemaProperty {
    if (referencing.length === 0) {
        return property;
    }
    const narrowed = commonKeyProperty([property, ...referencing]);
    if (
        !narrowed ||
        (narrowed.maxLength === property.maxLength &&
            narrowed.precision === property.precision &&
            narrowed.scale === property.scale &&
            narrowed.numericMinimum === property.numericMinimum &&
            narrowed.numericMaximum === property.numericMaximum &&
            JSON.stringify(stringFacets(narrowed)) === JSON.stringify(stringFacets(property)) &&
            JSON.stringify(narrowed.enumValues) === JSON.stringify(property.enumValues))
    ) {
        return property;
    }
    return narrowed;
}

/**
 * Give every shared key domain the routed role of its first key, in reference order, that has one: keys a
 * relationship connects hold the same values, so they share one role. A role with a format goes before one without:
 * its values also serve the other keys, while other values would break the format.
 *
 * @param profiles - Key generation profiles by property reference.
 * @param classifications - Planned semantic roles by `EntitySet.Property`.
 * @returns The profiles, each shared one with the role of its domain.
 */
function withSharedKeyRoles(
    profiles: ReadonlyMap<string, KeyGenerationProfile>,
    classifications: ReadonlyMap<string, SemanticClassification>
): ReadonlyMap<string, KeyGenerationProfile> {
    const roles = new Map<string, string>();
    for (const reference of [...profiles.keys()].sort(compareCodePoints)) {
        const profile = profiles.get(reference);
        const [entitySetName, propertyName] = reference.split('\u0000');
        const role = routedRole(classifications.get(semanticPropertyKey(entitySetName, propertyName)));
        if (!profile?.shared || role === undefined) {
            continue;
        }
        const shared = roles.get(profile.scope);
        if (shared === undefined || (semanticRoleHasFormat(role) && !semanticRoleHasFormat(shared))) {
            roles.set(profile.scope, role);
        }
    }
    return new Map(
        [...profiles].map(([reference, profile]) => [
            reference,
            profile.shared ? { ...profile, role: roles.get(profile.scope) } : profile
        ])
    );
}

/**
 * Tell every date key that ends an interval which key starts it. Keys are ordered where their values are first drawn,
 * as other rows refer to them afterwards.
 *
 * @param graph - The service schema.
 * @param profiles - Key generation profiles by property reference.
 * @param constraints - The ordered pairs of the temporal plan.
 * @returns The profiles, with one for each such key; keys of one shared domain follow the same key.
 */
function withKeyIntervals(
    graph: SchemaGraph,
    profiles: ReadonlyMap<string, KeyGenerationProfile>,
    constraints: ReadonlyArray<TemporalConstraint>
): ReadonlyMap<string, KeyGenerationProfile> {
    const earlierScopes = new Map<string, string>();
    const ordered = new Map(profiles);
    for (const { resource, before, after } of constraints) {
        const entity = graph.entities.find(({ entitySetName }) => entitySetName === resource);
        const keyNamed = (name: string): KeyGenerationProfile | undefined => {
            const key = entity?.properties.find((property) => property.isKey && property.name === name);
            return entity && key && keyProfile(entity, key, profiles);
        };
        const [earlier, later] = [keyNamed(before), keyNamed(after)];
        if (earlier && later && earlier.scope !== later.scope && !earlierScopes.has(later.scope)) {
            earlierScopes.set(later.scope, earlier.scope);
            ordered.set(propertyReference(resource, after), later);
        }
    }
    return new Map(
        [...ordered].map(([reference, profile]) => {
            const earlierScope = earlierScopes.get(profile.scope);
            return [reference, earlierScope === undefined ? profile : { ...profile, earlierScope }];
        })
    );
}

/**
 * Give every key the codes it takes from supplied value helps (see `listedKeyCodes`), or else the public codes that are
 * its domain (see `publicCodes`). Keys of one shared domain take the same codes.
 *
 * @param graph - The service schema.
 * @param profiles - Key generation profiles by property reference.
 * @param existingData - The caller's own rows by entity set.
 * @param codesOfKeys - The public codes by `EntitySet.Property`.
 * @returns The profiles, with one for each such key.
 */
function withListedCodes(
    graph: SchemaGraph,
    profiles: ReadonlyMap<string, KeyGenerationProfile>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    codesOfKeys: ReadonlyMap<string, ReadonlyArray<string>>
): ReadonlyMap<string, KeyGenerationProfile> {
    const scopes = new Map<string, Array<EntityKey & { profile: KeyGenerationProfile }>>();
    for (const entity of graph.entities) {
        for (const key of entity.properties.filter(({ isKey }) => isKey)) {
            const profile = keyProfile(entity, key, profiles);
            scopes.set(profile.scope, [...(scopes.get(profile.scope) ?? []), { entity, key, profile }]);
        }
    }
    const codesOf = listedKeyCodes(graph, existingData);
    const listing = new Map(profiles);
    for (const keys of scopes.values()) {
        const fitsKeys = (code: JsonValue): boolean =>
            keys.every(({ profile }) => propertyValueIsValid(profile.property, code));
        const listed = codesOf(keys).filter(fitsKeys);
        const [codes] = keys.flatMap(({ entity, key }) =>
            [codesOfKeys.get(semanticPropertyKey(entity.entitySetName, key.name)) ?? []].filter(
                (candidates) => candidates.length > 0 && candidates.every(fitsKeys)
            )
        );
        if (listed.length === 0 && codes === undefined) {
            continue;
        }
        for (const { entity, key, profile } of keys) {
            listing.set(
                propertyReference(entity.entitySetName, key.name),
                listed.length > 0 ? { ...profile, listed } : { ...profile, codes }
            );
        }
    }
    return listing;
}

/**
 * The routed role a key is generated with: the role of its shared domain, or its own. A key that declares a period
 * needs none.
 *
 * @param entity - The key's entity.
 * @param property - The key.
 * @param profile - Its key generation profile.
 * @param classifications - Planned semantic roles by `EntitySet.Property`.
 * @returns The role, or undefined when none is routed.
 */
function keyRole(
    entity: SchemaEntity,
    property: SchemaProperty,
    profile: KeyGenerationProfile,
    classifications: ReadonlyMap<string, SemanticClassification>
): string | undefined {
    if (stringFacets(profile.property).period !== undefined) {
        return undefined;
    }
    return profile.shared
        ? profile.role
        : routedRole(classifications.get(semanticPropertyKey(entity.entitySetName, property.name)));
}

/**
 * The key generation profile of a key: the one of its shared key group, else its own scope.
 *
 * @param entity the key's entity
 * @param property the key
 * @param profiles key generation profiles by property reference
 * @returns the profile
 */
function keyProfile(
    entity: SchemaEntity,
    property: SchemaProperty,
    profiles: ReadonlyMap<string, KeyGenerationProfile>
): KeyGenerationProfile {
    return (
        profiles.get(propertyReference(entity.entitySetName, property.name)) ?? {
            scope: `entity:${entity.entitySetName}:${property.name}`,
            property,
            declared: property,
            shared: false
        }
    );
}

/**
 * The typed floor of a string: the code shape when the plan or the metadata (a text, value list or value help) makes a
 * field a code and it is not a name form. Any other string abstains (null, or the empty string when mandatory).
 *
 * @param property the string property
 * @param hash stable per-cell hash
 * @param isCode whether the field holds a code
 * @returns the code, or null or the empty string when the floor abstains
 */
function stringValue(property: SchemaProperty, hash: number, isCode: boolean): string | null {
    if (isCode && !isNameForm(property)) {
        return fieldCode(property, hash);
    }
    return property.nullable ? null : '';
}

/**
 * The period a field declares, of the row's date, so all periods of a row agree. A declared date whose role is a
 * date role takes the day that role gives it instead.
 *
 * @param role the field's routed role
 * @param property the field
 * @param rowContext the coherent per-row context shared by the value banks
 * @returns the period, or undefined for a field that declares none
 */
function periodValue(
    role: string | undefined,
    property: SchemaProperty,
    rowContext: SemanticRowContext
): string | undefined {
    const { period } = stringFacets(property);
    return period === undefined || (period === CALENDAR_DATE_FORM && isStringDateRole(role))
        ? undefined
        : periodText(period, rowContext.startDate);
}

/** The cell a generated value fills: its entity, property and row, and the generation seed. */
interface GeneratedCell {
    entity: SchemaEntity;
    property: SchemaProperty;
    /** The zero-based row. */
    rowIndex: number;
    seed: number;
    /** Whether the plan decided that the field holds a code. */
    isCode?: boolean;
    /** The row's own code, for a field that identifies the row without being its key. */
    identifyingCode?: string;
}

/**
 * The value the routed role of a key gives it, in the form that every field sharing or copying the key accepts.
 *
 * @param cell the entity, property, row and seed of the key
 * @param role the routed semantic role, when one was accepted
 * @param rowContext the coherent per-row context shared by the value banks
 * @param keyOrdinal the planned ordinal of the key
 * @param profile the key profile shared across a relationship
 * @returns the value, or undefined when the role has none that fits
 */
function roleKeyValue(
    cell: GeneratedCell,
    role: string | undefined,
    rowContext: SemanticRowContext,
    keyOrdinal: number,
    profile: KeyGenerationProfile
): JsonValue | undefined {
    const { property, seed } = cell;
    const scope = sha256Uint32(`${seed}:${profile.scope}`);
    const context = semanticRowContext(
        scope + keyOrdinal,
        rowContext.dataset,
        rowContext.ibanCountry,
        rowContext.dateWindow,
        { scope, position: keyOrdinal }
    );
    const hash = sha256Uint32(`${seed}:${profile.scope}:${role ?? property.name}`) + keyOrdinal;
    const value = semanticValue(role, property, context, hash, keyOrdinal);
    // The profile carries the facets of every property that shares or copies this key.
    const facets = roleKeyFacets(role, profile);
    const hasFormat = role !== undefined && semanticRoleHasFormat(role);
    const semanticKey = typeof value === 'string' && !hasFormat ? inFacetForm(facets, value) : value;
    return semanticKey !== undefined &&
        propertyValueIsValid(property, semanticKey) &&
        propertyValueIsValid(facets, semanticKey)
        ? semanticKey
        : undefined;
}

/**
 * The key of an ordinal where the first ordinals take the codes a supplied value help holds. A drawn key that is one of
 * those codes gives way to the key drawn for the ordinal that took the code, so the keys stay distinct.
 *
 * @param listed the codes, each once
 * @param ordinal the planned ordinal of the key
 * @param drawnKey draws the key of an ordinal
 * @returns the key and the tier that wrote it
 */
function listedKey(
    listed: ReadonlyArray<JsonValue>,
    ordinal: number,
    drawnKey: (ordinal: number) => { value: JsonValue; tier: ValueTier }
): { value: JsonValue; tier: ValueTier } {
    if (ordinal < listed.length) {
        return { value: listed[ordinal], tier: VALUE_TIER.declared };
    }
    let drawn = drawnKey(ordinal);
    // Distinct keys lead to distinct codes, so no more steps than there are codes.
    for (let step = 0; step < listed.length && listed.includes(drawn.value); step += 1) {
        drawn = drawnKey(listed.indexOf(drawn.value));
    }
    return drawn;
}

/**
 * One generated value together with the tier that produced it.
 *
 * @param cell the entity, property, row and seed of the value
 * @param role the routed semantic role, when one was accepted
 * @param rowContext the coherent per-row context shared by the value banks
 * @param keyOrdinal the planned ordinal for a key property
 * @param generationProfile the key profile shared across a relationship
 * @returns the value and the tier that wrote it
 */
function sourcedValueFor(
    cell: GeneratedCell,
    role: string | undefined,
    rowContext: SemanticRowContext,
    keyOrdinal?: number,
    generationProfile?: KeyGenerationProfile
): { value: JsonValue; tier: ValueTier } {
    const { entity, property, rowIndex, seed, isCode, identifyingCode } = cell;
    const hash = sha256Uint32(`${seed}:${entity.entitySetName}:${property.name}:${rowIndex}`);
    // A draft-enabled row is an active instance; its draft administration fields say so.
    const draftValue = activeDraftValue(entity, property);
    if (draftValue !== undefined) {
        return { value: draftValue, tier: VALUE_TIER.typed };
    }
    if (property.isKey && keyOrdinal !== undefined) {
        const profile = generationProfile ?? keyProfile(entity, property, new Map());
        const { codes } = profile;
        if (codes) {
            return { value: codes[keyOrdinal % codes.length], tier: VALUE_TIER.recognised };
        }
        const drawnKey = (ordinal: number): { value: JsonValue; tier: ValueTier } => {
            const semanticKey = property.enumValues
                ? undefined
                : roleKeyValue(cell, role, rowContext, ordinal, profile);
            return semanticKey === undefined
                ? { value: keyValue(profile, ordinal, seed, rowContext.dateWindow), tier: VALUE_TIER.typed }
                : { value: semanticKey, tier: VALUE_TIER.recognised };
        };
        return listedKey(profile.listed ?? [], keyOrdinal, drawnKey);
    }
    if (property.enumValues && property.enumValues.length > 0) {
        return {
            // Each pass over the values takes another order, so rows added to an earlier run's rows do not take
            // the values in the order that run took them.
            value: property.enumValues[
                cyclicIndex(rowIndex, property.enumValues.length, `${seed}:${entity.entitySetName}:${property.name}`)
            ],
            tier: VALUE_TIER.declared
        };
    }
    const governedValue =
        periodValue(role, property, rowContext) ?? semanticValue(role, property, rowContext, hash, rowIndex);
    if (governedValue !== undefined && propertyValueIsValid(property, governedValue)) {
        return { value: governedValue, tier: VALUE_TIER.recognised };
    }
    // A boolean's type enumerates its whole domain, like a declared enumeration, so it counts as declared.
    if (property.primitiveType === 'bool') {
        return {
            value: typedValue(cell, hash, rowContext.dateWindow),
            tier: VALUE_TIER.declared
        };
    }
    if (identifyingCode !== undefined && isCode && !isNameForm(property)) {
        return { value: identifyingCode, tier: VALUE_TIER.typed };
    }
    return { value: typedValue(cell, hash, rowContext.dateWindow), tier: VALUE_TIER.typed };
}

/**
 * A whole-second instant inside the date window; day and second of day are separate mixed-radix digits of the
 * hash, so they vary independently. Both are close to uniform but not exactly: the second of day is drawn from
 * the 32-bit hash divided by the window's days, which does not split evenly into 86,400 seconds, so some seconds
 * of the day come up one draw in about 22 more often for the default six-year window (less for shorter ones). Exact
 * uniformity would change every seeded value for no visible gain.
 *
 * @param hash the stable per-cell hash
 * @param dateWindow the calendar window
 * @returns the instant for the cell
 */
function typedInstant(hash: number, dateWindow: DateWindow): Date {
    const day = hash % dateWindow.days;
    const secondOfDay = Math.floor(hash / dateWindow.days) % SECONDS_PER_DAY;
    return new Date(dateWindow.startMs + (day * SECONDS_PER_DAY + secondOfDay) * MILLISECONDS_PER_SECOND);
}

/**
 * The typed floor: a value that respects the declared shape of the property and never declines.
 *
 * @param cell the entity, property, row and seed of the value
 * @param hash the stable per-cell hash
 * @param dateWindow the calendar window that date values fall in
 * @returns a value of the property's primitive type
 */
function typedValue(cell: GeneratedCell, hash: number, dateWindow: DateWindow): JsonValue {
    const { entity, property, rowIndex, seed } = cell;
    switch (property.primitiveType) {
        case 'int': {
            const range = integerRange(property, 0, 9_999);
            return range.minimum + (hash % (range.maximum - range.minimum + 1));
        }
        case 'decimal': {
            // At most four integer and four fraction digits, so a wide decimal reads as an ordinary quantity.
            const precision = Math.min(property.precision ?? 8, 15);
            const scale = Math.min(property.scale ?? 2, precision, 4);
            const integerDigits = Math.min(Math.max(0, precision - Math.min(property.scale ?? 2, precision)), 4);
            const maximumScaled = Math.min(Number.MAX_SAFE_INTEGER, 10 ** (integerDigits + scale) - 1);
            return Number(((hash % (maximumScaled + 1)) / 10 ** scale).toFixed(scale));
        }
        case 'bool':
            return hash % 2 === 0;
        case 'guid': {
            const value = sha256(`${seed}:${entity.entitySetName}:${property.name}:${rowIndex}`);
            return `${value.slice(0, 8)}-${value.slice(8, 12)}-4${value.slice(13, 16)}-a${value.slice(
                17,
                20
            )}-${value.slice(20, 32)}`;
        }
        case 'date':
        case 'datetime':
        case 'datetimeoffset':
            return instantJson(property, typedInstant(hash, dateWindow));
        case 'time':
            return timeOfDayJson(property.declaredType, typedInstant(hash, dateWindow).toISOString().slice(11, 19));
        case 'binary': {
            // OData declares a binary MaxLength in bytes, before base64 encoding.
            const bytes = Buffer.from(`${entity.name}:${rowIndex + 1}`);
            return bytes.subarray(0, property.maxLength ?? bytes.length).toString('base64');
        }
        case 'string':
            return stringValue(property, hash, cell.isCode === true || codeFormProperties(entity).has(property.name));
        default:
            throw new TypeError('Unsupported primitive property type');
    }
}

/**
 * How many distinct values a key can take, by type: its enum members, two for a boolean, its numeric range, its string
 * or binary capacity. Types with no such bound have none.
 *
 * @param property the key property
 * @param dateWindow the calendar window that key periods run through
 * @returns the cardinality, or undefined when it is unbounded
 */
function finiteKeyCardinality(property: SchemaProperty, dateWindow: DateWindow): number | undefined {
    if (property.enumValues) {
        return uniqueEnumValues(property).length;
    }
    if (property.primitiveType === 'bool') {
        return 2;
    }
    if (
        property.primitiveType === 'int' &&
        property.numericMinimum !== undefined &&
        property.numericMaximum !== undefined
    ) {
        const range = integerRange(property, 1, property.numericMaximum);
        return Math.min(SATURATED_KEY_CAPACITY, range.maximum - range.minimum + 1);
    }
    if (property.primitiveType === 'string') {
        return stringKeyCardinality(property, dateWindow);
    }
    if (property.primitiveType === 'decimal' && property.precision !== undefined) {
        return property.precision >= 4 ? SATURATED_KEY_CAPACITY : 10 ** property.precision;
    }
    if (property.primitiveType === 'time') {
        return SATURATED_KEY_CAPACITY;
    }
    if (property.primitiveType === 'binary' && property.maxLength !== undefined) {
        return binaryKeyCardinality(property.maxLength);
    }
    return undefined;
}

/**
 * How many distinct values a string key can take: those of its governed format, else every base-36 string of
 * its declared length.
 *
 * @param property the string key property
 * @param dateWindow the calendar window that key periods run through
 * @returns the cardinality, or undefined for an unbounded key
 */
function stringKeyCardinality(property: SchemaProperty, dateWindow: DateWindow): number | undefined {
    if (property.maxLength === undefined) {
        return governedStringKeyDomain(property, dateWindow)?.cardinality;
    }
    if (property.maxLength === 0) {
        return 0;
    }
    return governedStringKeyDomain(property, dateWindow)?.cardinality ?? cappedPower(36, property.maxLength);
}

/**
 * How many distinct values a binary key of a declared length can take. OData declares a binary MaxLength in
 * bytes, and each byte takes 256 values.
 *
 * @param maxLength the declared length of the key in bytes
 * @returns the cardinality
 */
function binaryKeyCardinality(maxLength: number): number {
    if (maxLength === 0) {
        return 0;
    }
    return Math.min(256 ** Math.min(maxLength, 4), SATURATED_KEY_CAPACITY);
}

/**
 * The facets the values of a key's routed role must keep. A role with a checked format keeps its values where a field
 * that copies the key is too narrow for them, as any other value would break the format; other roles, such as an
 * identifier, yield to those fields.
 *
 * @param role the key's routed role
 * @param profile the key's generation profile
 * @returns the property whose facets apply
 */
function roleKeyFacets(role: string | undefined, profile: KeyGenerationProfile): SchemaProperty {
    return role !== undefined && semanticRoleHasFormat(role) ? profile.declared : profile.property;
}

/**
 * How many distinct values the provider of a key's routed role writes into it: the role's declared key domain, else
 * the samples it takes by position.
 *
 * @param role the key's routed role
 * @param property the key, or the shared profile of keys generated together
 * @param sampleDataset the sample dataset in effect
 * @returns the number of values, or undefined when the role does not bound the key
 */
function roleKeyCardinality(
    role: string | undefined,
    property: SchemaProperty,
    sampleDataset: SyntheticSampleDataset | undefined
): number | undefined {
    return semanticRoleKeyCardinality(role, property) ?? sampleDomainSize(role, property, sampleDataset);
}

/**
 * The greatest common divisor of two non-negative integers.
 *
 * @param left one integer
 * @param right the other
 * @returns their greatest common divisor
 */
function greatestCommonDivisor(left: number, right: number): number {
    let [a, b] = [left, right];
    while (b !== 0) {
        [a, b] = [b, a % b];
    }
    return a;
}

/**
 * The smallest multiplier of at least a given size that is coprime to a modulus, so multiplying by it permutes the
 * residues of the modulus.
 *
 * @param atLeast the smallest multiplier wanted
 * @param modulus the modulus
 * @returns the multiplier
 */
function coprimeMultiplier(atLeast: number, modulus: number): number {
    let multiplier = Math.max(1, atLeast);
    while (greatestCommonDivisor(multiplier, modulus) !== 1) {
        multiplier += 1;
    }
    return multiplier;
}

/**
 * Plan the keys of an entity: how many rows can have distinct keys, and the ordinal each key takes per row. The
 * ordinals form a mixed-radix numbering of the row index: the first finite key cycles through its cardinality, and
 * each later one steps once per block of the keys before it, offset by the row's place in that block, so key tuples
 * stay unique. Each block of the first key takes its values in an order of its own (the first block in order), and
 * a later key steps by at least its block size rather than by one, so rows added after an earlier run's rows neither
 * take the first key's values in the order that run took them nor shift the later keys' values by one; the row
 * count is capped at the capacity of every key together. A key that holds a period stays within the date window as
 * long as the window has enough periods for the rows, and goes on after it otherwise.
 *
 * @param entity the entity
 * @param requestedRows the rows asked for
 * @param profiles key generation profiles by property reference
 * @param classifications planned semantic roles by `EntitySet.Property`
 * @param descriptiveKeys keys that describe rather than identify and so get no ordinal
 * @param seed the generation seed, which fixes the order of each block
 * @param sampleDataset the sample dataset in effect, whose role samples bound the keys drawn from them
 * @param dateWindow the calendar window that key periods run through
 * @returns the row count and the ordinal of each key by row index
 */
export function keyPlan(
    entity: SchemaEntity,
    requestedRows: number,
    profiles: ReadonlyMap<string, KeyGenerationProfile>,
    classifications: ReadonlyMap<string, SemanticClassification>,
    descriptiveKeys: ReadonlySet<string>,
    seed: number,
    sampleDataset?: SyntheticSampleDataset,
    dateWindow: DateWindow = DEFAULT_DATE_WINDOW
): { rowCount: number; ordinals: ReadonlyMap<string, (rowIndex: number) => number> } {
    // Descriptive keys get no ordinal, as another key tells rows apart; a descriptive string keeps one so no key
    // cell is empty when no role names it.
    const keys = entity.properties
        .map((property, index) => ({ property, index, profile: keyProfile(entity, property, profiles) }))
        .filter(
            ({ property }) =>
                property.isKey && (property.primitiveType === 'string' || !descriptiveKeys.has(property.name))
        )
        .sort((left, right) => {
            if (left.profile.shared !== right.profile.shared) {
                return left.profile.shared ? -1 : 1;
            }
            return left.profile.shared
                ? Number(!left.property.name.toLowerCase().includes('serial')) -
                      Number(!right.property.name.toLowerCase().includes('serial')) ||
                      compareCodePoints(left.profile.scope, right.profile.scope)
                : left.index - right.index;
        });
    // A draft key holds one value in every row (all rows are active), so the other keys tell the rows apart.
    const cardinalities = keys.map(({ property, profile }) => {
        const role = profile.property.enumValues ? undefined : keyRole(entity, property, profile, classifications);
        const roleCardinality =
            profile.codes?.length ?? roleKeyCardinality(role, roleKeyFacets(role, profile), sampleDataset);
        return {
            property,
            cardinality:
                (activeDraftValue(entity, property) !== undefined ? 1 : undefined) ??
                roleCardinality ??
                finiteKeyCardinality(profile.property, dateWindow),
            // The provider of a routed role without a known key domain may write fewer values than the column
            // holds, so its cardinality bounds the plan but is not exact.
            exact: role === undefined || roleCardinality !== undefined
        };
    });
    const finiteCardinalities = cardinalities.flatMap(({ cardinality }) =>
        cardinality === undefined ? [] : [cardinality]
    );
    const everyKeyFinite = cardinalities.length > 0 && finiteCardinalities.length === cardinalities.length;
    const capacity = everyKeyFinite
        ? finiteCardinalities.reduce(
              (product, cardinality) => Math.min(SATURATED_KEY_CAPACITY, product * cardinality),
              1
          )
        : requestedRows;
    const yearsLeft = LAST_YEAR - dateWindow.startYear + 1;
    if (capacity < requestedRows && dateWindow.years < yearsLeft) {
        const wholeCalendar = { ...dateWindow, years: yearsLeft };
        return keyPlan(
            entity,
            requestedRows,
            profiles,
            classifications,
            descriptiveKeys,
            seed,
            sampleDataset,
            wholeCalendar
        );
    }
    // Each block of the first finite key is read in an order of its own: a permutation of the row index within the
    // block, so every row index keeps a distinct planned index. The order depends on the seed and the block size
    // only, so sets whose keys a relationship aligns (a child that references two parents keyed alike) plan the
    // same key tuples, as they would without the permutation.
    const blockSize = finiteCardinalities.find((cardinality) => cardinality > 1);
    const salt = `${seed}:key-blocks`;
    const plannedIndex = (rowIndex: number): number =>
        blockSize === undefined ? rowIndex : rowIndex - (rowIndex % blockSize) + cyclicIndex(rowIndex, blockSize, salt);
    let stride = 1;
    const ordinals = new Map<string, (rowIndex: number) => number>();
    for (const { property, cardinality, exact } of cardinalities) {
        if (cardinality !== undefined && cardinality > 0) {
            const currentStride = stride;
            // A mixed-radix permutation that spreads small samples across all dimensions: the lower digits set the
            // offset and the block steps by a multiplier coprime to the cardinality, so every digit stays
            // recoverable and tuples stay unique. Over a domain whose size is not known exactly the block steps by
            // one, so a provider that wraps sooner still tells the blocks apart while they are fewer than its values.
            const step = exact ? coprimeMultiplier(Math.min(currentStride, cardinality), cardinality) : 1;
            ordinals.set(property.name, (rowIndex) => {
                const index = plannedIndex(rowIndex);
                return (Math.floor(index / currentStride) * step + (index % currentStride)) % cardinality;
            });
            stride *= cardinality;
        } else if (cardinality === undefined) {
            ordinals.set(property.name, plannedIndex);
        }
    }
    return { rowCount: Math.min(requestedRows, capacity), ordinals };
}

/** Slot counts per writing tier, keyed by entity set and then property. */
export type ValueTierTally = Map<string, Map<string, Map<ValueTier, number>>>;

/** How the values of the rows were drawn. */
export interface RowDraws {
    /** Draws a further value of a field, for a row added after generation. */
    drawValue: DrawValue;
    /** The value the row at an index was drawn with, before relationships and value lists wrote into it. */
    drawnValueOf: DrawValue;
}

interface DeterministicGenerationResult extends RowDraws {
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    diagnostics: ReadonlyArray<MockDataGeneratorDiagnostic>;
    valueTiers: ValueTierTally;
}

/**
 * Records one generated cell against the tier that wrote it.
 *
 * @param tally the running tally
 * @param resourceName the entity set the cell belongs to
 * @param propertyName the property the cell belongs to
 * @param tier the tier that produced the value
 */
function recordValueTier(tally: ValueTierTally, resourceName: string, propertyName: string, tier: ValueTier): void {
    const properties = tally.get(resourceName) ?? new Map<string, Map<ValueTier, number>>();
    const tiers = properties.get(propertyName) ?? new Map<ValueTier, number>();
    tiers.set(tier, (tiers.get(tier) ?? 0) + 1);
    properties.set(propertyName, tiers);
    tally.set(resourceName, properties);
}

/**
 * Reassigns every recorded cell of one property to a different tier, for the passes that rewrite
 * values after the first generation sweep.
 *
 * @param tally the running tally
 * @param resourceName the entity set the property belongs to
 * @param propertyName the property whose cells were rewritten
 * @param tier the tier that rewrote them
 */
export function retagValueTier(
    tally: ValueTierTally,
    resourceName: string,
    propertyName: string,
    tier: ValueTier
): void {
    const tiers = tally.get(resourceName)?.get(propertyName);
    if (!tiers) {
        return;
    }
    const slots = [...tiers.values()].reduce((sum, count) => sum + count, 0);
    tiers.clear();
    if (slots > 0) {
        tiers.set(tier, slots);
    }
}

/**
 * Whether an entity set gains rows, or for a contained entity the entity set that holds its rows at any depth.
 *
 * @param graph - Service schema.
 * @param entitySetName - The entity set, or the containment path of a contained entity.
 * @param resources - Generated rows by entity set.
 * @param existingData - Rows the caller supplied, by entity set.
 * @returns True when it publishes more rows than the caller supplied.
 */
function containerGainsRows(
    graph: SchemaGraph,
    entitySetName: string,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>
): boolean {
    const containment = graph.entities.find((entity) => entity.entitySetName === entitySetName)?.containedBy;
    return containment
        ? containerGainsRows(graph, containment.entitySetName, resources, existingData)
        : publishedRows(graph, entitySetName, resources, existingData).length >
              authoredRows(existingData[entitySetName]).length;
}

/** The target rows a new row of a source set may reference. */
interface AssignableTargets {
    /** The rows to reference where one fits. */
    preferred: ReadonlyArray<MockDataRow>;
    /** All rows that can be referenced, the preferred ones included. */
    all: ReadonlyArray<MockDataRow>;
}

/**
 * The rows a generated row of a relationship's source may reference: preferably one of the target's new rows, so the
 * caller's rows gain no children while a new parent fits. The caller's target rows are among the preferred ones, tried
 * last (see `indexedRelationshipDomain`), when the target gains no new rows, the source has supplied rows, or the
 * relationship maps the source's whole key. The new rows of a contained target whose container set gains none are not
 * published, so only the rows the caller's containers hold can be referenced.
 *
 * @param graph - Service schema.
 * @param relationship - The relationship.
 * @param resources - Generated rows by entity set.
 * @param existingData - Rows the caller supplied, by entity set.
 * @param sourceEntity - The relationship's source entity.
 * @returns The target rows to reference.
 */
function assignableTargets(
    graph: SchemaGraph,
    relationship: SchemaGraph['relationships'][number],
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    sourceEntity: SchemaEntity
): AssignableTargets {
    const isContained = graph.entities.some(
        ({ entitySetName, containedBy }) => containedBy !== undefined && entitySetName === relationship.toEntitySet
    );
    if (isContained && !containerGainsRows(graph, relationship.toEntitySet, resources, existingData)) {
        const contained = suppliedContainedRows(graph, relationship.toEntitySet, existingData);
        return { preferred: contained, all: contained };
    }
    const published = publishedRows(graph, relationship.toEntitySet, resources, existingData);
    const supplied = authoredRows(existingData[relationship.toEntitySet]);
    const mapped = new Set(relationship.mappings.map(({ sourceProperty }) => sourceProperty));
    const identityKeys = sourceEntity.properties.filter(
        ({ isKey, name }) => isKey && !DRAFT_KEY_PROPERTY_NAMES.has(name.toLowerCase())
    );
    const sharesIdentity = identityKeys.length > 0 && identityKeys.every(({ name }) => mapped.has(name));
    if (supplied.length === 0 || sharesIdentity || authoredRows(existingData[relationship.fromEntitySet]).length > 0) {
        return { preferred: published, all: published };
    }
    const added = published.slice(supplied.length);
    return { preferred: added.length > 0 ? added : published, all: published };
}

/**
 * What makes a row refer to nothing through a relationship: null in each source field that may be empty.
 *
 * @param relationship the relationship
 * @param sourceEntity the relationship's source entity
 * @returns the empty fields, or undefined when the relationship needs all of its fields
 */
function referenceToNothing(
    relationship: SchemaRelationship,
    sourceEntity: SchemaEntity | undefined
): Readonly<Record<string, null>> | undefined {
    const optional = optionalReferenceFields(relationship, sourceEntity);
    return optional.length > 0 ? Object.freeze(Object.fromEntries(optional.map((name) => [name, null]))) : undefined;
}

/**
 * The references a source row can take from a relationship: one per target row, skipping parent values the foreign
 * key's facets reject. With no usable target row, a null reference when every mapped source field is nullable, else none.
 *
 * @param relationship the relationship
 * @param targetRows the target rows
 * @param sourceEntity the relationship's source entity
 * @returns the candidate assignments of the source fields
 */
function relationshipAssignmentCandidates(
    relationship: SchemaGraph['relationships'][number],
    targetRows: ReadonlyArray<MockDataRow> | undefined,
    sourceEntity: SchemaEntity | undefined
): ReadonlyArray<Readonly<Record<string, JsonValue>>> {
    if (!targetRows || targetRows.length === 0) {
        const nothing = referenceToNothing(relationship, sourceEntity);
        return nothing ? [nothing] : [];
    }
    const sourceProperties = new Map(sourceEntity?.properties.map((property) => [property.name, property]));
    // A parent value the foreign key's own facets reject can never be copied, so that parent is no candidate.
    const candidates = targetRows.flatMap((targetRow) => {
        const entries = relationship.mappings.map(
            ({ sourceProperty, targetProperty }) => [sourceProperty, targetRow[targetProperty]] as const
        );
        return entries.some(([sourceProperty, value]) => {
            const property = sourceProperties.get(sourceProperty);
            return value === undefined || (property !== undefined && !propertyValueIsValid(property, value));
        })
            ? []
            : [Object.freeze(Object.fromEntries(entries))];
    });
    return candidates.length === 0 ? relationshipAssignmentCandidates(relationship, [], sourceEntity) : candidates;
}

/**
 * The references whose values the value lists of the source fields hold, where the caller's rows are the whole of such a
 * list (see `completeValueListDomains`): it does not grow, so it misses the parents a run adds unless it holds them.
 *
 * @param context - The generation context.
 * @param relationship - The relationship.
 * @param references - The references its parent rows offer, the caller's included.
 * @param sourceEntity - The relationship's source entity.
 * @returns The listed references, each once; none when no supplied list restricts the source fields.
 */
function listedReferences(
    context: DeterministicGenerationContext,
    relationship: SchemaRelationship,
    references: ReadonlyArray<Readonly<Record<string, JsonValue>>>,
    sourceEntity: SchemaEntity
): ReadonlyArray<Readonly<Record<string, JsonValue>>> {
    const mapped = new Set(relationship.mappings.map(({ sourceProperty }) => sourceProperty));
    const completeLists = completeValueListDomains(context.graph);
    const lists = valueListsOf(context.graph, sourceEntity.entitySetName).flatMap(({ collection, parameters }) => {
        const rows = completeLists.has(collection) ? authoredRows(context.existingData[collection]) : [];
        const members = parameters.flatMap(({ direction, localProperty, valueListProperty }) =>
            (direction === 'In' || direction === 'InOut') &&
            valueListProperty &&
            localProperty &&
            mapped.has(localProperty)
                ? [{ localProperty, valueListProperty }]
                : []
        );
        if (rows.length === 0 || members.length === 0 || collection === relationship.toEntitySet) {
            return [];
        }
        const listed = rows.filter((row) => holdsConstants(parameters, row));
        return [
            {
                members,
                tuples: new Set(
                    listed.map((row) => JSON.stringify(members.map((member) => row[member.valueListProperty])))
                )
            }
        ];
    });
    if (lists.length === 0) {
        return [];
    }
    const distinct = new Map(references.map((reference) => [JSON.stringify(reference), reference]));
    return [...distinct.values()].filter((reference) =>
        lists.every(({ members, tuples }) =>
            tuples.has(JSON.stringify(members.map(({ localProperty }) => reference[localProperty])))
        )
    );
}

export interface IndexedRelationshipDomain {
    candidates: ReadonlyArray<Readonly<Record<string, JsonValue>>>;
    propertyNames: ReadonlyArray<string>;
    indexes: Map<string, ReadonlyMap<string, ReadonlyArray<Readonly<Record<string, JsonValue>>>>>;
    /** The reference to nothing, taken when no candidate fits; only an optional reference has one. */
    nothing?: Readonly<Record<string, null>>;
}

interface RelationshipSearchBudget {
    steps: number;
    exhausted: boolean;
}

const MAX_RELATIONSHIP_SEARCH_STEPS = 2_000_000;

/** A row of a source set while its references are assigned. */
interface SourceRow {
    /** The row before any assignment. */
    readonly base: Readonly<Record<string, JsonValue>>;
    /** The references it took in the last pass, if any fitted. */
    assignment?: Readonly<Record<string, JsonValue>>;
}

/**
 * A signature of a JSON value that tells its type apart, such as `number:1` from `string:"1"`.
 *
 * @param value the value
 * @returns the signature
 */
function valueSignature(value: JsonValue): string {
    return `${typeof value}:${JSON.stringify(value)}`;
}

/**
 * A signature of an assignment over some of its properties, in the order given.
 *
 * @param assignment the assignment
 * @param propertyNames the properties to include
 * @returns the signature
 */
function assignmentSignature(
    assignment: Readonly<Record<string, JsonValue>>,
    propertyNames: ReadonlyArray<string>
): string {
    return propertyNames.map((name) => `${name}=${valueSignature(assignment[name])}`).join('|');
}

/**
 * A signature of a relationship domain: its property names and every candidate over them.
 *
 * @param domain the domain
 * @returns the signature
 */
function domainSignature(domain: IndexedRelationshipDomain): string {
    return `${domain.propertyNames.join('\u0000')}\u0001${domain.candidates
        .map((candidate) => assignmentSignature(candidate, domain.propertyNames))
        .join('\u0002')}`;
}

/**
 * Order two relationship domains by their signatures, so the search order does not depend on input order.
 *
 * @param left the first domain
 * @param right the second domain
 * @returns a negative, zero or positive number, as for a sort comparator
 */
function compareDomains(left: IndexedRelationshipDomain, right: IndexedRelationshipDomain): number {
    return compareCodePoints(domainSignature(left), domainSignature(right));
}

/**
 * The candidate references of one relationship in assignment order: new parents first, then those fewest existing
 * rows reference, so new and childless parents get children before any parent gets a second.
 *
 * @param candidates - The references the parent rows offer.
 * @param existingRows - The rows of the source entity set already in the mock data folder.
 * @param suppliedCandidates - The references the caller's parent rows offer.
 * @param assignsKey - Whether the relationship assigns a key part of the source rows.
 * @param offset - How many places the parents tried alike move forward (see `siblingOffsets`).
 * @returns The indexed domain.
 */
export function indexedRelationshipDomain(
    candidates: ReadonlyArray<Readonly<Record<string, JsonValue>>>,
    existingRows: ReadonlyArray<MockDataRow>,
    suppliedCandidates: ReadonlyArray<Readonly<Record<string, JsonValue>>> = [],
    assignsKey = false,
    offset = 0
): IndexedRelationshipDomain {
    const propertyNames = Object.keys(candidates[0] ?? {}).sort(compareCodePoints);
    const referenceCounts = new Map<string, number>();
    for (const row of existingRows) {
        const signature = assignmentSignature(row, propertyNames);
        referenceCounts.set(signature, (referenceCounts.get(signature) ?? 0) + 1);
    }
    const references = (candidate: Readonly<Record<string, JsonValue>>): number =>
        referenceCounts.get(assignmentSignature(candidate, propertyNames)) ?? 0;
    const supplied = new Set(suppliedCandidates.map((candidate) => assignmentSignature(candidate, propertyNames)));
    const isSupplied = (candidate: Readonly<Record<string, JsonValue>>): number =>
        supplied.has(assignmentSignature(candidate, propertyNames)) ? 1 : 0;
    // Parents equally referenced are tried in an order of their own for each count of rows already there: a set whose
    // parents do not grow (a value help) has them all referenced once after a run, and in a fixed order every run
    // that adds rows would reference them in the same order as the run before. New parents that give their children
    // a key part keep their planned order, which the keys of children numbered per parent follow.
    const tieOrder = (candidate: Readonly<Record<string, JsonValue>>): number =>
        existingRows.length === 0 || (assignsKey && isSupplied(candidate) === 0)
            ? 0
            : sha256Uint32(`${existingRows.length}:${assignmentSignature(candidate, propertyNames)}`);
    const ordered = [...candidates].sort(
        (left, right) =>
            isSupplied(left) - isSupplied(right) ||
            references(left) - references(right) ||
            tieOrder(left) - tieOrder(right) ||
            compareCodePoints(assignmentSignature(left, propertyNames), assignmentSignature(right, propertyNames))
    );
    const rankOf = (candidate: Readonly<Record<string, JsonValue>>): string =>
        `${isSupplied(candidate)}:${references(candidate)}`;
    return {
        candidates: offset === 0 ? ordered : rotatedWithinRanks(ordered, rankOf, offset),
        propertyNames,
        indexes: new Map()
    };
}

/**
 * Move the parents of each rank forward by an offset, the first ones to the rank's end, so that new and childless
 * parents still come first.
 *
 * @param ordered - The candidate references, rank after rank.
 * @param rankOf - The rank of a candidate.
 * @param offset - How many places to move.
 * @returns The candidates, rank after rank.
 */
function rotatedWithinRanks<Candidate>(
    ordered: ReadonlyArray<Candidate>,
    rankOf: (candidate: Candidate) => string,
    offset: number
): Candidate[] {
    const rotated: Candidate[] = [];
    while (rotated.length < ordered.length) {
        const rank = rankOf(ordered[rotated.length]);
        const tied = ordered.filter((candidate) => rankOf(candidate) === rank);
        const first = offset % tied.length;
        rotated.push(...tied.slice(first), ...tied.slice(0, first));
    }
    return rotated;
}

/**
 * Whether two relationship domains assign at least one property in common.
 *
 * @param left the first domain
 * @param right the second domain
 * @returns true when they share a property
 */
function domainsOverlap(left: IndexedRelationshipDomain, right: IndexedRelationshipDomain): boolean {
    return left.propertyNames.some((name) => right.propertyNames.includes(name));
}

/**
 * Group relationship domains into connected components, where domains sharing a property are connected. The components
 * and the domains within them are in signature order.
 *
 * @param domains the domains of one source entity set
 * @returns the connected components
 */
function connectedDomainComponents(
    domains: ReadonlyArray<IndexedRelationshipDomain>
): ReadonlyArray<ReadonlyArray<IndexedRelationshipDomain>> {
    const remaining = new Set([...domains].sort(compareDomains));
    const components: IndexedRelationshipDomain[][] = [];
    while (remaining.size > 0) {
        const [first] = remaining;
        remaining.delete(first);
        const component = [first];
        // The component grows while it is walked; the array iterator visits the appended domains too.
        for (const current of component) {
            // Deleting the visited domain from the set does not disturb the iteration over the others.
            for (const candidate of remaining) {
                if (domainsOverlap(current, candidate)) {
                    remaining.delete(candidate);
                    component.push(candidate);
                }
            }
        }
        components.push(component);
    }
    return components.sort((left, right) => compareDomains(left[0], right[0]));
}

/**
 * Order the domains of one connected component: most connected first, then fewest candidates, and afterwards each next
 * domain overlaps the already ordered domains most.
 *
 * @param domains the domains of one connected component
 * @returns the domains in search order
 */
function orderConnectedDomains(domains: ReadonlyArray<IndexedRelationshipDomain>): IndexedRelationshipDomain[] {
    const remaining = [...domains];
    remaining.sort((left, right) => {
        const leftDegree = domains.filter((candidate) => candidate !== left && domainsOverlap(left, candidate)).length;
        const rightDegree = domains.filter(
            (candidate) => candidate !== right && domainsOverlap(right, candidate)
        ).length;
        return (
            rightDegree - leftDegree || left.candidates.length - right.candidates.length || compareDomains(left, right)
        );
    });
    const ordered = remaining.splice(0, 1);
    const assignedNames = new Set(ordered[0].propertyNames);
    while (remaining.length > 0) {
        remaining.sort((left, right) => {
            const leftOverlap = left.propertyNames.filter((name) => assignedNames.has(name)).length;
            const rightOverlap = right.propertyNames.filter((name) => assignedNames.has(name)).length;
            return (
                rightOverlap - leftOverlap ||
                left.candidates.length - right.candidates.length ||
                compareDomains(left, right)
            );
        });
        const [next] = remaining.splice(0, 1);
        next.propertyNames.forEach((name) => assignedNames.add(name));
        ordered.push(next);
    }
    return ordered;
}

/**
 * The candidates of a domain that agree with an assignment on the properties they share. Domains that share nothing
 * offer all candidates. The candidates are indexed by shared properties, and the search budget is charged for indexing.
 *
 * @param domain the domain
 * @param assignment the properties assigned so far
 * @param budget the relationship search budget, marked exhausted when the indexing exceeds it
 * @returns the compatible candidates, none when the budget is exhausted
 */
function compatibleDomainCandidates(
    domain: IndexedRelationshipDomain,
    assignment: Readonly<Record<string, JsonValue>>,
    budget: RelationshipSearchBudget
): ReadonlyArray<Readonly<Record<string, JsonValue>>> {
    const sharedNames = domain.propertyNames.filter((name) => Object.hasOwn(assignment, name));
    if (sharedNames.length === 0) {
        return domain.candidates;
    }
    const indexKey = sharedNames.join('\u0000');
    let index = domain.indexes.get(indexKey);
    if (!index) {
        const mutable = new Map<string, Array<Readonly<Record<string, JsonValue>>>>();
        for (const candidate of domain.candidates) {
            budget.steps += 1;
            if (budget.steps > MAX_RELATIONSHIP_SEARCH_STEPS) {
                budget.exhausted = true;
                return [];
            }
            const signature = assignmentSignature(candidate, sharedNames);
            const matches = mutable.get(signature) ?? [];
            matches.push(candidate);
            mutable.set(signature, matches);
        }
        index = new Map([...mutable].map(([signature, matches]) => [signature, Object.freeze(matches)]));
        domain.indexes.set(indexKey, index);
    }
    return index.get(assignmentSignature(assignment, sharedNames)) ?? [];
}

/**
 * The groups of domains the relationship search assigns one after the other. No property belongs to two groups, so
 * what one group takes never rules out a choice in another. The domains that assign a key part form the first group,
 * as they alone decide whether the key of a row is free.
 *
 * @param domains - The domains of one source entity set.
 * @param keys - The key properties of the set.
 * @returns The groups, each in search order; the first is empty when no domain assigns a key part.
 */
function relationshipSearchGroups(
    domains: ReadonlyArray<IndexedRelationshipDomain>,
    keys: ReadonlyArray<SchemaProperty>
): ReadonlyArray<ReadonlyArray<IndexedRelationshipDomain>> {
    const components = connectedDomainComponents(domains).map((component) => orderConnectedDomains(component));
    const assignsKey = (component: ReadonlyArray<IndexedRelationshipDomain>): boolean =>
        component.some(({ propertyNames }) => keys.some(({ name }) => propertyNames.includes(name)));
    return [components.filter(assignsKey).flat(), ...components.filter((component) => !assignsKey(component))];
}

/**
 * Search for one assignment that takes a candidate from every domain, agreeing where domains share a property and
 * with a key accepted by the caller. The candidates are tried from a start rotated by the row index, with backtracking
 * inside a group of domains; the reference to nothing of a domain that has one comes after them.
 *
 * @param kept the values the assignment starts from and does not change
 * @param groups the domains in search order, by group (see `relationshipSearchGroups`)
 * @param rowIndex the row, which rotates the first candidate tried
 * @param budget the relationship search budget, marked exhausted when exceeded
 * @param accept whether the assignment of the first group is acceptable
 * @returns the assignment, or undefined when none is found
 */
function findCompatibleRelationshipAssignment(
    kept: Readonly<Record<string, JsonValue>>,
    groups: ReadonlyArray<ReadonlyArray<IndexedRelationshipDomain>>,
    rowIndex: number,
    budget: RelationshipSearchBudget,
    accept: (assignment: Readonly<Record<string, JsonValue>>) => boolean
): Readonly<Record<string, JsonValue>> | undefined {
    const assignment: Record<string, JsonValue> = { ...kept };
    const visit = (group: ReadonlyArray<IndexedRelationshipDomain>, isFirst: boolean, domainIndex = 0): boolean => {
        if (domainIndex === group.length) {
            return !isFirst || accept(assignment);
        }
        const takes = (candidate: Readonly<Record<string, JsonValue>>): boolean => {
            const entries = Object.entries(candidate);
            const added = entries.filter(([name]) => !Object.hasOwn(assignment, name));
            entries.forEach(([name, value]) => (assignment[name] = value));
            if (visit(group, isFirst, domainIndex + 1)) {
                return true;
            }
            added.forEach(([name]) => delete assignment[name]);
            return false;
        };
        const candidates = compatibleDomainCandidates(group[domainIndex], assignment, budget);
        for (let offset = 0; offset < candidates.length && !budget.exhausted; offset += 1) {
            budget.steps += 1;
            if (budget.steps > MAX_RELATIONSHIP_SEARCH_STEPS) {
                budget.exhausted = true;
                return false;
            }
            if (takes(candidates[(rowIndex + offset) % candidates.length])) {
                return true;
            }
        }
        const { nothing } = group[domainIndex];
        return (
            nothing !== undefined &&
            !budget.exhausted &&
            Object.keys(nothing).every((name) => (assignment[name] ?? null) === null) &&
            takes(nothing)
        );
    };
    return groups.every((group, index) => visit(group, index === 0)) ? Object.freeze({ ...assignment }) : undefined;
}

/**
 * Validate every generated relationship against the parent rows as published.
 *
 * @param graph service schema
 * @param resources the merged rows by entity set (see `preserveAuthoredRows`)
 * @param existingData rows the caller supplied, by entity set
 * @param failures unresolved references when the caller has already computed them
 * @throws {TypeError} when a generated reference does not resolve to a target row
 */
export function assertRelationshipIntegrity(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>> = {},
    failures: ReturnType<typeof relationshipIntegrityFailures> = relationshipIntegrityFailures(
        graph,
        resources,
        existingData
    )
): void {
    const failure = failures.find(({ supplied }) => !supplied);
    if (failure) {
        throw new TypeError(
            `Generated relationship ${failure.relationship.fromEntitySet}.${failure.relationship.name}->${failure.relationship.toEntitySet} is not referentially valid ` +
                `(sourceRows=${resources[failure.relationship.fromEntitySet]?.length ?? 0}, targetRows=${failure.targetRows})`
        );
    }
}

/**
 * Every source row whose relationship values resolve to no target row. A reference the caller supplied is
 * published as written and reported as `supplied`; every generated reference must resolve.
 *
 * @param graph - Service schema.
 * @param resources - The merged rows by entity set (see `preserveAuthoredRows`).
 * @param existingData - Rows the caller supplied, by entity set.
 * @returns The unresolved references, in relationship and row order.
 */
export function relationshipIntegrityFailures(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>> = {}
): ReadonlyArray<{ relationship: SchemaRelationship; rowIndex: number; supplied: boolean; targetRows: number }> {
    const failures: Array<{
        relationship: SchemaRelationship;
        rowIndex: number;
        supplied: boolean;
        targetRows: number;
    }> = [];
    for (const relationship of generationRelationships(graph)) {
        const source = graph.entities.find(({ entitySetName }) => entitySetName === relationship.fromEntitySet);
        const targetRows = [
            ...mergedRows(relationship.toEntitySet, resources, existingData),
            ...suppliedContainedRows(graph, relationship.toEntitySet, existingData)
        ];
        const suppliedRows = authoredRows(existingData[relationship.fromEntitySet]);
        for (const [rowIndex, sourceRow] of (resources[relationship.fromEntitySet] ?? []).entries()) {
            if (refersToNothing(relationship, source, sourceRow)) {
                continue;
            }
            const resolved = targetRows.some((targetRow) =>
                relationship.mappings.every(({ sourceProperty, targetProperty }) =>
                    sameValue(sourceRow[sourceProperty], targetRow[targetProperty])
                )
            );
            if (!resolved) {
                // A supplied row that leaves out a reference property wrote no value there, the same as null: the
                // reference is still the one the caller wrote, so it is reported, not treated as generated.
                const supplied =
                    rowIndex < suppliedRows.length &&
                    relationship.mappings.every(({ sourceProperty }) =>
                        sameValue(suppliedRows[rowIndex][sourceProperty] ?? null, sourceRow[sourceProperty] ?? null)
                    );
                failures.push({ relationship, rowIndex, supplied, targetRows: targetRows.length });
            }
        }
    }
    return failures;
}

/**
 * The number of rows of a resource: one for a singleton, else the configured rows per entity (by resource name, then
 * entity name, defaulting to five).
 *
 * @param target the requested resource
 * @param entity its entity
 * @param options generator options
 * @returns the row count
 */
function rowCount(target: MockDataTarget, entity: SchemaEntity, options: MockDataGeneratorOptions): number {
    if (target.kind === 'singleton') {
        return 1;
    }
    if (typeof options.rowsPerEntity === 'number') {
        return options.rowsPerEntity;
    }
    return options.rowsPerEntity?.[target.name] ?? options.rowsPerEntity?.[entity.name] ?? 5;
}

/**
 * The rows to generate for a resource: as many as requested after the supplied rows, which are kept as they are.
 * A value-list domain with supplied rows is complete as supplied and gains none. A cut by the row limit is reported.
 *
 * @param context - The generation context.
 * @param target - The requested resource.
 * @param entity - Its entity.
 * @returns The number of rows to generate, and how many of them stand in for the supplied rows.
 */
function appendedRowCount(
    context: DeterministicGenerationContext,
    target: MockDataTarget,
    entity: SchemaEntity
): { rows: number; standIns: number } {
    const requested = rowCount(target, entity, context.options);
    const supplied = authoredRows(context.existingData[target.name]).length;
    if (target.kind === 'singleton' || supplied === 0 || completeValueListDomains(context.graph).has(target.name)) {
        return { rows: requested, standIns: 0 };
    }
    if (supplied + requested > MAX_ROWS_PER_ENTITY) {
        context.diagnostics.push(
            Object.freeze({
                code: 'ROW_COUNT_REDUCED_ROW_LIMIT',
                severity: 'warning',
                message: `The set holds ${supplied} rows; ${Math.max(0, MAX_ROWS_PER_ENTITY - supplied)} of the ${requested} requested rows fit within the limit of ${MAX_ROWS_PER_ENTITY}.`,
                target: target.name
            })
        );
    }
    // The supplied keys take one generated row each, after the new rows (see `appendedKeyIndex`).
    const standIns = suppliedRowSlots(entity, authoredRows(context.existingData[target.name]));
    return { rows: standIns + Math.max(0, Math.min(requested, MAX_ROWS_PER_ENTITY - supplied)), standIns };
}

/**
 * Where each generated row is drawn when rows are added to supplied ones: the new rows come first and are drawn at
 * the indexes after the supplied rows', and the rows that stand in for the supplied ones follow and are drawn at the
 * indexes the earlier run drew them at, so each row is the one it was before, moved. A stand-in that repeats a supplied key is left out when published (see
 * `publishedRows`); one that no longer repeats it, because a key part now takes its values from rows the earlier run
 * wrote, is left out too, behind the new rows, instead of being published with the earlier run's own key parts.
 * Without supplied rows every row draws its key at its own index. The caller passes no stand-ins for a set whose key
 * a relationship assigns in part: its first rows take the new parents (see `relationshipSearchStarts`) and are the
 * rows it publishes, its own parts move with `keyPartsAtPosition`, and its keys stay aligned with the sets keyed
 * alike that a child references together with it.
 *
 * @param rowCount - The rows generated.
 * @param standIns - How many of them stand in for supplied rows.
 * @returns The key index of each row index; a permutation of the row indexes.
 * @example appendedKeyIndex(5, 3) maps the rows 0..4 to the key indexes 3, 4, 0, 1, 2
 */
export function appendedKeyIndex(rowCount: number, standIns: number): (rowIndex: number) => number {
    const added = Math.max(0, rowCount - standIns);
    return (rowIndex) => (rowIndex < added ? standIns + rowIndex : rowIndex - added);
}

/**
 * Check a complete key tuple only when the schema declares key properties.
 *
 * @param row - Generated row.
 * @param keys - Declared key properties.
 * @param seenKeys - Key tuples already emitted for the resource.
 * @param resourceName - Resource name for diagnostics.
 */
function assertUniqueKeyTuple(
    row: Readonly<Record<string, JsonValue>>,
    keys: ReadonlyArray<SchemaProperty>,
    seenKeys: Set<string>,
    resourceName: string
): void {
    if (keys.length === 0) {
        return;
    }
    const signature = keySignature(keys, row);
    if (seenKeys.has(signature)) {
        throw new TypeError(`Deterministic generation produced a duplicate key for ${resourceName}`);
    }
    seenKeys.add(signature);
}

/** What every stage of deterministic generation reads, and the tallies it writes. */
interface DeterministicGenerationContext {
    graph: SchemaGraph;
    options: MockDataGeneratorOptions;
    classifications: ReadonlyMap<string, SemanticClassification>;
    existingData: Readonly<Record<string, ExistingMockData>>;
    conceptBank?: (id: string) => ConceptBank | undefined;
    /** The part of its bank each field reads first, by property reference. */
    bankShares: ReadonlyMap<string, BankShare>;
    /** The public codes a code takes, by `EntitySet.Property`. */
    publicCodes: ReadonlyMap<string, ReadonlyArray<string>>;
    /** Entities by entity set name. */
    entities: ReadonlyMap<string, SchemaEntity>;
    /** Key generation profiles shared through relationships, by property reference. */
    generationProfiles: ReadonlyMap<string, KeyGenerationProfile>;
    dateWindow: DateWindow;
    /** What the rows of an entity set share, by entity set name; filled as its rows are generated. */
    rowPlans: Map<string, RowPlan>;
    /** Receives the tier of every generated cell. */
    valueTiers: ValueTierTally;
    /** Receives the diagnostics, in emission order. */
    diagnostics: MockDataGeneratorDiagnostic[];
}

/**
 * How another entity set reads a column: a relationship that references it, or a value list that lists it,
 * possibly restricted to constants.
 */
interface ReadColumn {
    readBy: 'reference' | 'value-list';
    /** The constants value lists restrict the column to, in declaration order; empty when none does. */
    constants: ReadonlyArray<JsonValue>;
    /** The column of the same row whose value it repeats: the one returned into the field this one filters by. */
    repeats?: string;
}

/**
 * The non-key string properties of an entity that another entity set reads, other than texts of its codes that no
 * relationship refers to: the targets of relationship mappings, and the columns a value list of this entity set returns
 * or restricts by a constant. The reading rows can only resolve when these hold values.
 *
 * @param graph the service schema
 * @param entity the entity
 * @returns how each such property is read, by name; a value list wins over a relationship
 */
function columnsReadByOthers(graph: SchemaGraph, entity: SchemaEntity): Map<string, ReadColumn> {
    const read = new Map<string, ReadColumn>();
    for (const { toEntitySet, mappings } of graph.relationships) {
        if (toEntitySet === entity.entitySetName) {
            mappings.forEach(({ targetProperty }) => read.set(targetProperty, { readBy: 'reference', constants: [] }));
        }
    }
    for (const { parameters, members } of valueListsReading(graph, entity.entitySetName)) {
        for (const { direction, valueListProperty, constant } of parameters) {
            // A display-only column is shown beside the value, never read into the owner.
            if (valueListProperty === undefined || (direction === 'DisplayOnly' && constant === undefined)) {
                continue;
            }
            const constants = read.get(valueListProperty)?.constants ?? [];
            read.set(valueListProperty, {
                readBy: 'value-list',
                constants:
                    constant === undefined || constants.includes(constant) ? constants : [...constants, constant],
                repeats: read.get(valueListProperty)?.repeats
            });
        }
        for (const { direction, localProperty, valueListProperty } of members) {
            const returned = members.find(
                (other) => other.localProperty === localProperty && other.direction === 'Out'
            );
            const column = read.get(valueListProperty);
            if (direction === 'In' && returned && column) {
                read.set(valueListProperty, { ...column, repeats: returned.valueListProperty });
            }
        }
    }
    // The text of a code is written by the code-text pass, from the code it describes. That pass leaves a relationship
    // end alone, so a text that others refer to gets its value here.
    const texts = textOfCodeProperties(graph, entity);
    const relationshipEnds = relationshipEndNames(graph, entity);
    const fillable = new Set(
        entity.properties
            .filter(
                ({ name, isKey, primitiveType, enumValues }) =>
                    !isKey &&
                    primitiveType === 'string' &&
                    !enumValues &&
                    (!texts.has(name) || relationshipEnds.has(name))
            )
            .map(({ name }) => name)
    );
    return new Map([...read].filter(([name]) => fillable.has(name)));
}

/**
 * The value of a column another entity set reads. A column a value list restricts by constants takes them in
 * turn on all but every (n+1)-th row, so each restricting owner finds rows and the column does not repeat one value. Otherwise, when every tier abstained, one value per row so the
 * reading rows resolve: a code for a value-list column, the standard mock server value for a referenced one.
 * Any other value is kept.
 *
 * @param property the property
 * @param value the value the tiers produced
 * @param rowIndex the row position
 * @param read how another entity set reads the property, if one does
 * @returns the value to write
 */
function readableValue(property: SchemaProperty, value: JsonValue, rowIndex: number, read?: ReadColumn): JsonValue {
    if (read === undefined) {
        return value;
    }
    // Every constant takes a share of the rows and the rest keep their own value, so the list stays varied.
    const constant = read.constants[rowIndex % (read.constants.length + 1)];
    if (constant !== undefined && propertyValueIsValid(property, constant)) {
        return constant;
    }
    if (value !== null && value !== '') {
        return value;
    }
    const filled =
        read.readBy === 'value-list'
            ? codeShaped(property.name, rowIndex + 1, property.maxLength, stringFacets(property).digits)
            : standardFallbackValue(property, rowIndex);
    return filled !== undefined && filled !== '' && propertyValueIsValid(property, filled) ? filled : value;
}

/** Mutable rows by entity set name, as the generation stages rewrite them. */
type MutableResources = Record<string, Array<Record<string, JsonValue>>>;

/** Relationships oriented for generation, grouped by their source entity set. */
type RelationshipsBySource = Map<string, SchemaGraph['relationships'][number][]>;

/**
 * The key parts of a set drawn at the row's position after the caller's rows rather than at the row index.
 *
 * A set whose key no relationship assigns draws its whole key itself; its first rows stand in for the caller's rows
 * (see `appendedRowCount`) and must repeat their keys to be left out when published, so none moves. Nor does any
 * when a reference to many rows maps a key part, from the set or to it: its orientation was inferred, and the set is
 * not plainly a child of the rows it takes the part from, nor only a parent of the rows that take its parts. A set
 * whose key takes a part from its parent publishes the rows that take the new parents first (see
 * `relationshipSearchStarts`). The parts it takes stay aligned with the parent's planned keys, and so do parts another set references, whose
 * references are planned against them. Its other own parts move: they continue across runs as they do within one,
 * rather than repeat the earlier run's own key parts (and their texts) under the new parents. So do the own parts of a
 * contained set, whose earlier rows stay in the caller's containers and need no stand-ins.
 *
 * @param graph - Service schema.
 * @param entity - The entity.
 * @returns The names of the key parts drawn at the position.
 */
export function keyPartsAtPosition(graph: SchemaGraph, entity: SchemaEntity): ReadonlySet<string> {
    const relationships = generationRelationships(graph);
    const fromSet = relationships.filter(({ fromEntitySet }) => fromEntitySet === entity.entitySetName);
    const assigned = new Set(fromSet.flatMap(({ mappings }) => mappings.map(({ sourceProperty }) => sourceProperty)));
    const referenced = new Set(
        relationships
            .filter(({ toEntitySet }) => toEntitySet === entity.entitySetName)
            .flatMap(({ mappings }) => mappings.map(({ targetProperty }) => targetProperty))
    );
    const keys = entity.properties.filter(({ isKey }) => isKey);
    const isKey = (name: string): boolean => keys.some((key) => key.name === name);
    const toMany = relationships.some(
        ({ fromEntitySet, toEntitySet, targetCardinality, mappings }) =>
            targetCardinality !== 'one' &&
            targetCardinality !== 'zero-or-one' &&
            mappings.some(
                ({ sourceProperty, targetProperty }) =>
                    (fromEntitySet === entity.entitySetName && isKey(sourceProperty)) ||
                    (toEntitySet === entity.entitySetName && isKey(targetProperty))
            )
    );
    if (toMany || (!entity.containedBy && !keys.some(({ name }) => assigned.has(name)))) {
        return new Set();
    }
    return new Set(keys.filter(({ name }) => !assigned.has(name) && !referenced.has(name)).map(({ name }) => name));
}

/** What every row of an entity set shares. */
interface RowPlan {
    /** Key ordinal of a row, by key property name. */
    ordinals: ReadonlyMap<string, (rowIndex: number) => number>;
    /** The fields that hold the text of a code. */
    textsOfCodes: ReadonlySet<string>;
    /** How another entity set reads a column, by property name. */
    readByOthers: ReadonlyMap<string, ReadColumn>;
    /** The code of the row drawn at a position, by the name of a field that identifies a row without being its key. */
    identifyingCodes: ReadonlyMap<string, (position: number) => string | undefined>;
    /** How many rows the entity set holds with the generated ones. */
    rowCount: number;
    /** The position each generated row was drawn at, once the rows that repeat a key are left out. */
    drawnAt: ReadonlyArray<number>;
}

/**
 * The codes of the string fields other than keys that identify a row on their own, a semantic or alternate key of one
 * field: numbered, so no two rows of a set share one while the field has further codes, and none that a supplied row
 * holds.
 *
 * @param entity - The entity.
 * @param supplied - The caller's rows of the set.
 * @param firstPosition - The position of the first new row.
 * @param rowCount - How many rows are new.
 * @returns The code of the row drawn at a position, by field name.
 */
function identifyingCodes(
    entity: SchemaEntity,
    supplied: ReadonlyArray<MockDataRow>,
    firstPosition: number,
    rowCount: number
): RowPlan['identifyingCodes'] {
    const alone = new Set(
        [entity.semanticKey ?? [], ...(entity.alternateKeys ?? [])].filter(({ length }) => length === 1).flat()
    );
    return new Map(
        entity.properties
            .filter(({ isKey, name, primitiveType }) => !isKey && primitiveType === 'string' && alone.has(name))
            .map((property) => {
                const taken = new Set(supplied.map((row) => row[property.name]));
                const codes = unusedCodes(property, firstPosition, rowCount, taken);
                return [property.name, (position: number): string | undefined => codes[position - firstPosition]];
            })
    );
}

/**
 * The context the values of one row share. A date that takes one of a few listed values is settled first: the row
 * starts on it, so the dates drawn from the context lie around it. A listed date farther away than the calendar window
 * is long is no event of the row, but an open end such as 9999-12-31.
 *
 * @param context - The generation context.
 * @param entity - The row's entity.
 * @param plan - What every row of the entity set shares.
 * @param index - The row's position.
 * @returns The context.
 */
function rowContextAt(
    context: DeterministicGenerationContext,
    entity: SchemaEntity,
    plan: RowPlan,
    index: number
): SemanticRowContext {
    const { options, dateWindow } = context;
    const seed = options.seed ?? 1;
    const drawn = semanticRowContext(
        sha256Uint32(`${seed}:${entity.entitySetName}:${index}`),
        options.sampleDataset,
        options.syntheticScenario?.ibanCountry,
        dateWindow,
        entityRowDraw(seed, entity.entitySetName, index)
    );
    const start = drawn.startDate.getTime();
    const dayOf = (instant: number): number => Math.floor(instant / MILLISECONDS_PER_DAY);
    const daysToListed = entity.properties
        .filter(({ isKey, enumValues, primitiveType }) => !isKey && enumValues?.length && DAY_TYPES.has(primitiveType))
        .map((property) => drawnValue(context, entity, plan, property, index, drawn).value)
        .map((listed) => dayOf(utcMilliseconds(String(listed))) - dayOf(start))
        .find((days) => Math.abs(days) <= dateWindow.days);
    return daysToListed === undefined
        ? drawn
        : { ...drawn, startDate: new Date(start + daysToListed * MILLISECONDS_PER_DAY) };
}

/**
 * Draw the first value of a property: a concept bank value when its concept routes the property, otherwise the routed,
 * sourced or typed value.
 *
 * @param context - The generation context.
 * @param entity - The property's entity.
 * @param plan - What every row of the entity set shares.
 * @param property - The property.
 * @param drawAt - The position the value is drawn at.
 * @param rowContext - The context of the row at that position.
 * @returns The value and the tier that wrote it.
 */
function drawnValue(
    context: DeterministicGenerationContext,
    entity: SchemaEntity,
    plan: RowPlan,
    property: SchemaProperty,
    drawAt: number,
    rowContext: SemanticRowContext
): { value: JsonValue; tier: ValueTier } {
    const { options, classifications, conceptBank, generationProfiles } = context;
    const seed = options.seed ?? 1;
    const key = semanticPropertyKey(entity.entitySetName, property.name);
    const decision = classifications.get(key);
    const bank =
        decision?.source === 'concept' && decision.concept && stringFacets(property).period === undefined
            ? conceptBank?.(decision.concept.id)
            : undefined;
    const identifies = plan.identifyingCodes.has(property.name);
    // A bank with fewer values than rows cannot tell the rows apart, so what identifies them is a code of its own.
    const tellsRowsApart = !identifies || (bank && distinctConceptValues(bank, entity, property) >= plan.rowCount);
    const codes = property.isKey ? undefined : context.publicCodes.get(key);
    if (codes && (!identifies || codes.length >= plan.rowCount)) {
        return { value: codes[drawAt % codes.length], tier: VALUE_TIER.recognised };
    }
    const fromConcept =
        bank && tellsRowsApart
            ? conceptValue(bank, entity, property, drawAt, seed, context.bankShares.get(key))
            : undefined;
    // The text of a code takes a concept value only when it holds a word, not a bare code (`0004`).
    if (
        fromConcept !== undefined &&
        propertyValueIsValid(property, fromConcept) &&
        (!plan.textsOfCodes.has(property.name) || holdsWords(fromConcept))
    ) {
        return { value: fromConcept, tier: VALUE_TIER.recognised };
    }
    const profile = property.isKey ? keyProfile(entity, property, generationProfiles) : undefined;
    const sourced = sourcedValueFor(
        {
            entity,
            property,
            rowIndex: drawAt,
            seed,
            isCode:
                (decidesCode(decision) || (bank !== undefined && !tellsRowsApart)) &&
                !plan.textsOfCodes.has(property.name),
            identifyingCode: plan.identifyingCodes.get(property.name)?.(drawAt)
        },
        profile ? keyRole(entity, property, profile, classifications) : routedRole(decision),
        rowContext,
        plan.ordinals.get(property.name)?.(drawAt),
        profile
    );
    return {
        value: readableValue(property, sourced.value, drawAt, plan.readByOthers.get(property.name)),
        tier: sourced.tier
    };
}

/**
 * Generate the first value of every property of one row.
 *
 * @param context - The generation context.
 * @param target - The requested resource.
 * @param entity - Its entity.
 * @param plan - What every row of the entity set shares.
 * @param position - The row's position in its entity set, after the rows already there; it draws the other values.
 * @param keyIndexOf - Where a key property is drawn and its planned ordinal read (see `keyPartsAtPosition`).
 * @returns The row.
 */
function initialRow(
    context: DeterministicGenerationContext,
    target: MockDataTarget,
    entity: SchemaEntity,
    plan: RowPlan,
    position: number,
    keyIndexOf: (propertyName: string) => number
): Record<string, JsonValue> {
    // Values are drawn at the row's position after the caller's rows, so rows added to an earlier run's rows do not
    // repeat that run's values. Keys are drawn where `keyIndexOf` says, in the context of that index, so a stand-in
    // repeats the supplied row's key.
    const contexts = new Map<number, SemanticRowContext>();
    const contextAt = (index: number): SemanticRowContext => {
        const drawn = contexts.get(index) ?? rowContextAt(context, entity, plan, index);
        contexts.set(index, drawn);
        return drawn;
    };
    const row: Record<string, JsonValue> = Object.fromEntries(
        entity.properties.map((property) => {
            const drawAt = property.isKey ? keyIndexOf(property.name) : position;
            const { value, tier } = drawnValue(context, entity, plan, property, drawAt, contextAt(drawAt));
            recordValueTier(context.valueTiers, target.name, property.name, tier);
            return [property.name, value];
        })
    );
    for (const property of entity.properties) {
        const repeats = plan.readByOthers.get(property.name)?.repeats;
        if (repeats !== undefined && propertyValueIsValid(property, row[repeats])) {
            row[property.name] = row[repeats];
        }
    }
    return row;
}

/**
 * Generate the rows of one requested resource: plan its keys, fill every row, apply coherence rules and
 * drop rows whose key tuple repeats. A reduced row count is reported.
 *
 * @param context - The generation context.
 * @param target - The requested resource.
 * @param entity - Its entity.
 * @returns The rows of the resource.
 */
function generateTargetRows(
    context: DeterministicGenerationContext,
    target: MockDataTarget,
    entity: SchemaEntity
): Array<Record<string, JsonValue>> {
    const { options, diagnostics, valueTiers } = context;
    const { rows: requestedRows, standIns } = appendedRowCount(context, target, entity);
    // The earlier rows of a contained entity stay in the caller's containers; its new rows continue after them.
    const heldRows = suppliedContainedRows(context.graph, target.name, context.existingData).length;
    const plannedKeys = keyPlan(
        entity,
        requestedRows + heldRows,
        context.generationProfiles,
        context.classifications,
        descriptiveKeyNames(context.graph, entity),
        options.seed ?? 1,
        options.sampleDataset,
        context.dateWindow
    );
    // Independent contained keys identify rows within a parent. The placement pass checks those tuples
    // after assigning parents, so a finite key domain can be reused across different parents.
    const scopedKeys =
        entity.containedBy !== undefined &&
        !context.graph.relationships.some(
            ({ fromEntitySet, toEntitySet }) => fromEntitySet === target.name || toEntitySet === target.name
        );
    const rowCount =
        scopedKeys && plannedKeys.rowCount > 0 ? requestedRows : Math.min(requestedRows, plannedKeys.rowCount);
    if (rowCount < requestedRows) {
        diagnostics.push(
            Object.freeze({
                code: 'ROW_COUNT_REDUCED_UNSATISFIABLE_KEY_DOMAIN',
                severity: 'warning',
                message: `Requested ${requestedRows} rows but the declared key domain supports ${plannedKeys.rowCount}.`,
                target: target.name
            })
        );
    }
    const reconciledProperties = new Set<string>();
    // Values are drawn at positions after the rows already in the set. The rows an earlier run added took the
    // positions before, so a run that adds to them draws new values rather than the same ones again.
    const firstPosition = authoredRows(context.existingData[target.name]).length + heldRows;
    // A contained key domain without room for the held keys too is reused from its start: other containers hold them.
    const atPosition =
        heldRows > 0 && plannedKeys.rowCount < requestedRows + heldRows
            ? new Set<string>()
            : keyPartsAtPosition(context.graph, entity);
    const keyIsAssigned = generationRelationships(context.graph).some(
        ({ fromEntitySet, mappings }) =>
            fromEntitySet === entity.entitySetName &&
            mappings.some(({ sourceProperty }) =>
                entity.properties.some(({ isKey, name }) => isKey && name === sourceProperty)
            )
    );
    // A row is drawn at its key index throughout: moving the new rows first permutes the rows and nothing else.
    const drawIndex = appendedKeyIndex(rowCount, keyIsAssigned ? 0 : standIns);
    const rowPlan: RowPlan = {
        ordinals: plannedKeys.ordinals,
        textsOfCodes: textOfCodeProperties(context.graph, entity),
        readByOthers: columnsReadByOthers(context.graph, entity),
        identifyingCodes: identifyingCodes(
            entity,
            authoredRows(context.existingData[target.name]),
            firstPosition,
            rowCount
        ),
        rowCount: firstPosition + rowCount,
        drawnAt: []
    };
    context.rowPlans.set(entity.entitySetName, rowPlan);
    const rows = Array.from({ length: rowCount }, (_unused, rowIndex) => {
        const drawnAt = drawIndex(rowIndex);
        return initialRow(context, target, entity, rowPlan, firstPosition + drawnAt, (propertyName) =>
            atPosition.has(propertyName) ? firstPosition + drawnAt : drawnAt
        );
    });
    const coherentRows = applySemanticCoherence(
        entity,
        rows,
        options.seed ?? 1,
        coherenceFixedNames(context.graph, entity),
        inferredCoherenceRules(
            target.name,
            options.syntheticScenario?.coherence?.[target.name],
            options.syntheticScenario?.temporalConstraints
        ),
        reconciledProperties
    ).map((row) => ({ ...row }));
    // A coherence rule that supplies a matching code and text writes recognised values, not typed placeholders.
    for (const propertyName of reconciledProperties) {
        retagValueTier(valueTiers, target.name, propertyName, VALUE_TIER.recognised);
    }
    const keys = entity.properties.filter(({ isKey }) => isKey);
    const seenKeys = new Set<string>();
    const distinctRows =
        keys.length === 0 || scopedKeys
            ? coherentRows
            : coherentRows.filter((row) => {
                  const signature = keySignature(keys, row);
                  if (seenKeys.has(signature)) {
                      return false;
                  }
                  seenKeys.add(signature);
                  return true;
              });
    if (distinctRows.length < coherentRows.length) {
        diagnostics.push(
            Object.freeze({
                code: 'ROW_COUNT_REDUCED_UNSATISFIABLE_KEY_DOMAIN',
                severity: 'warning',
                message: `The routed value provider emitted only ${distinctRows.length} distinct key tuples for ${coherentRows.length} planned rows.`,
                target: target.name
            })
        );
    }
    const kept = new Set(distinctRows);
    context.rowPlans.set(entity.entitySetName, {
        ...rowPlan,
        drawnAt: coherentRows.flatMap((row, rowIndex) => (kept.has(row) ? [firstPosition + drawIndex(rowIndex)] : []))
    });
    return distinctRows;
}

/**
 * Group the generation relationships by their source entity set, in generation order.
 *
 * @param graph - The service schema.
 * @returns Relationships by source entity set name.
 */
function relationshipsBySourceEntity(graph: SchemaGraph): RelationshipsBySource {
    const relationshipsBySource: RelationshipsBySource = new Map();
    generationRelationships(graph).forEach((relationship) => {
        const relationships = relationshipsBySource.get(relationship.fromEntitySet) ?? [];
        relationships.push(relationship);
        relationshipsBySource.set(relationship.fromEntitySet, relationships);
    });
    return relationshipsBySource;
}

/**
 * Where each row of a source set starts its search through the candidate references, which list new parents first.
 * A row whose own key (no part of it assigned by a relationship) repeats a supplied row's key stands in for that
 * row and is not published (see `publishedRows`); it searches after the rows that are. The published rows thus
 * take the new parents first, also when the caller's rows were generated by an earlier run with the same keys.
 * Without such rows every row starts at its own index.
 *
 * @param sourceEntity - The source entity.
 * @param relationships - Its generation relationships.
 * @param existingRows - The caller's rows of the source set.
 * @param rows - The source rows before any assignment, in generation order.
 * @returns The search start of each row.
 */
export function relationshipSearchStarts(
    sourceEntity: SchemaEntity,
    relationships: ReadonlyArray<SchemaRelationship>,
    existingRows: ReadonlyArray<MockDataRow>,
    rows: ReadonlyArray<Readonly<Record<string, JsonValue>>>
): number[] {
    const keys = sourceEntity.properties.filter(({ isKey }) => isKey);
    const assigned = new Set(
        relationships.flatMap(({ mappings }) => mappings.map(({ sourceProperty }) => sourceProperty))
    );
    if (existingRows.length === 0 || keys.length === 0 || keys.some(({ name }) => assigned.has(name))) {
        return rows.map((_row, rowIndex) => rowIndex);
    }
    const supplied = new Set(existingRows.map((row) => keySignature(keys, row)));
    const standsIn = rows.map((row) => supplied.has(keySignature(keys, row)));
    const published = standsIn.filter((stand) => !stand).length;
    let nextPublished = 0;
    let nextStandIn = published;
    return standsIn.map((stand) => (stand ? nextStandIn++ : nextPublished++));
}

/**
 * What a row keeps of the references of the pass before, in the order to try: all of them, or else only the parts of its
 * key, as other rows may refer to that key, or else nothing. A row that gave up its key for a parent that changed its
 * own would make its children do the same, and sets that refer to each other would never settle.
 *
 * @param held - The references of the pass before, if any.
 * @param keys - The key properties of the row's set.
 * @returns The values to start a search from, the most first.
 */
function keptParts(
    held: Readonly<Record<string, JsonValue>> | undefined,
    keys: ReadonlyArray<SchemaProperty>
): ReadonlyArray<Readonly<Record<string, JsonValue>>> {
    if (!held) {
        return [{}];
    }
    const keyParts = Object.entries(held).filter(([name]) => keys.some((key) => key.name === name));
    return keyParts.length > 0 ? [held, Object.fromEntries(keyParts), {}] : [held, {}];
}

/**
 * Assign the foreign keys of one source resource from the current target rows, keeping key tuples unique. Every
 * pass assigns all of the source rows before any assignment, so a row an earlier pass could not keep, while its
 * parents were still being assigned, is kept once they are. A row keeps as much of the references of the pass before as
 * its parents still offer (see `keptParts`). A reference that assigns no part of a key, semantic key or alternate key
 * takes a parent the supplied value lists of its fields hold, if one fits (see `listedReferences`); a row that fits no
 * new parents takes supplied ones. Reports a bounded search that stopped early and rows that no assignment could keep.
 *
 * @param context - The generation context.
 * @param sourceEntity - The source entity.
 * @param relationships - Its generation relationships.
 * @param resources - The current rows by entity set.
 * @param sourceRows - The source rows; receive their assignment.
 * @param addDiagnostic - Reports a diagnostic of this assignment.
 * @returns The rows that received a complete, unique assignment.
 */
function assignSourceRelationships(
    context: DeterministicGenerationContext,
    sourceEntity: SchemaEntity,
    relationships: ReadonlyArray<SchemaRelationship>,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    sourceRows: ReadonlyArray<SourceRow>,
    addDiagnostic: (diagnostic: MockDataGeneratorDiagnostic) => void
): Array<Record<string, JsonValue>> {
    const sourceName = sourceEntity.entitySetName;
    const existingRows = authoredRows(context.existingData[sourceName]);
    const otherKeys = new Set([sourceEntity.semanticKey ?? [], ...(sourceEntity.alternateKeys ?? [])].flat());
    const references = relationships.map(({ mappings, toEntitySet }) => {
        const fields = sourceEntity.properties.filter(({ name }) =>
            mappings.some(({ sourceProperty }) => sourceProperty === name)
        );
        const assignsKey = fields.some(({ isKey }) => isKey);
        const identifies = assignsKey || fields.some(({ name }) => otherKeys.has(name));
        const standardCodes = mappings.every(({ targetProperty }) =>
            semanticRoleIsStandardCode(
                context.classifications.get(semanticPropertyKey(toEntitySet, targetProperty))?.role
            )
        );
        return { fields, target: toEntitySet, assignsKey, identifies, fixed: assignsKey || standardCodes };
    });
    const offsets = siblingOffsets(references);
    const listedDomains = new Map<IndexedRelationshipDomain, IndexedRelationshipDomain>();
    const suppliedDomains = new Map<IndexedRelationshipDomain, IndexedRelationshipDomain>();
    const optionalDomains = new Map<IndexedRelationshipDomain, IndexedRelationshipDomain>();
    const domains = relationships.map((relationship, index) => {
        const suppliedParents = authoredRows(context.existingData[relationship.toEntitySet]);
        const targets = assignableTargets(context.graph, relationship, resources, context.existingData, sourceEntity);
        const candidates = relationshipAssignmentCandidates(relationship, targets.preferred, sourceEntity);
        const supplied =
            suppliedParents.length > 0
                ? relationshipAssignmentCandidates(relationship, suppliedParents, sourceEntity)
                : [];
        const { assignsKey, identifies } = references[index];
        const domain = indexedRelationshipDomain(candidates, existingRows, supplied, assignsKey, offsets[index]);
        if (targets.all.length > targets.preferred.length) {
            const all = relationshipAssignmentCandidates(relationship, targets.all, sourceEntity);
            suppliedDomains.set(
                domain,
                indexedRelationshipDomain(all, existingRows, supplied, assignsKey, offsets[index])
            );
        }
        const nothing = referenceToNothing(relationship, sourceEntity);
        if (nothing) {
            optionalDomains.set(domain, { ...(suppliedDomains.get(domain) ?? domain), nothing });
        }
        // The parents of a hierarchy are chosen last, among the rows before each row (see `acyclicSelfReferences`).
        const listed =
            identifies || relationship.toEntitySet === sourceName
                ? []
                : listedReferences(context, relationship, [...candidates, ...supplied], sourceEntity);
        if (listed.length > 0) {
            listedDomains.set(
                domain,
                indexedRelationshipDomain(listed, existingRows, supplied, assignsKey, offsets[index])
            );
        }
        return domain;
    });
    const budget: RelationshipSearchBudget = { steps: 0, exhausted: false };
    const keys = sourceEntity.properties.filter(({ isKey }) => isKey);
    // A keyless resource has no key to keep unique: every row's signature would be the same.
    const uniqueKeys = keys.length > 0;
    const seenKeys = new Set<string>();
    // A row takes parents its supplied value lists hold, else any new ones, else the caller's where no new ones fit, and
    // else refers to nothing where it may: a row without an optional parent is better than no row.
    const searches = [
        listedDomains,
        undefined,
        suppliedDomains,
        optionalDomains.size > 0 ? new Map([...suppliedDomains, ...optionalDomains]) : optionalDomains
    ].flatMap((replaced) => {
        if (replaced?.size === 0) {
            return [];
        }
        return [
            relationshipSearchGroups(
                domains.map((domain) => replaced?.get(domain) ?? domain),
                keys
            )
        ];
    });
    const baseRows = sourceRows.map(({ base }) => base);
    const searchStarts = relationshipSearchStarts(sourceEntity, relationships, existingRows, baseRows);
    const resolvedRows = sourceRows.flatMap((sourceRow, rowIndex) => {
        const { base: baseRow, assignment: held } = sourceRow;
        const start = searchStarts[rowIndex];
        const isFree = (candidate: Readonly<Record<string, JsonValue>>): boolean =>
            !uniqueKeys || !seenKeys.has(keySignature(keys, { ...baseRow, ...candidate }));
        let assignment: Readonly<Record<string, JsonValue>> | undefined;
        for (const groups of searches) {
            for (const kept of keptParts(held, keys)) {
                assignment ??= findCompatibleRelationshipAssignment(kept, groups, start, budget, isFree);
            }
        }
        sourceRow.assignment = assignment;
        if (!assignment) {
            return [];
        }
        const row = { ...baseRow, ...assignment };
        if (!uniqueKeys) {
            return [row];
        }
        const signature = keySignature(keys, row);
        if (seenKeys.has(signature)) {
            return [];
        }
        seenKeys.add(signature);
        return [row];
    });
    if (budget.exhausted) {
        addDiagnostic({
            code: 'ROW_COUNT_REDUCED_RELATIONSHIP_SEARCH_LIMIT',
            severity: 'warning',
            message: `Relationship planning reached its bounded search limit and retained ${resolvedRows.length} rows.`,
            target: sourceName
        });
    }
    if (resolvedRows.length < sourceRows.length) {
        const missingReferenceDomain = domains.some(({ candidates }) => candidates.length === 0);
        addDiagnostic({
            code: missingReferenceDomain
                ? 'ROW_COUNT_REDUCED_UNSATISFIABLE_REFERENCE_DOMAIN'
                : 'ROW_COUNT_REDUCED_UNSATISFIABLE_RELATIONSHIP_CONSTRAINTS',
            severity: 'warning',
            message: missingReferenceDomain
                ? `A required parent domain is empty; retained ${resolvedRows.length} of ${sourceRows.length} rows.`
                : `Relationship and key constraints retained ${resolvedRows.length} of ${sourceRows.length} rows.`,
            target: sourceName
        });
    }
    return acyclicSelfReferences(context, sourceEntity, relationships, resolvedRows);
}

/**
 * Give every row of a self-referencing set an earlier row as its parent, so the hierarchy has no cycles; the first row
 * is the root. A field of the reference that is a key part, or that another relationship assigns too, keeps its value:
 * the parent is an earlier row that agrees in it, as a node and its parent belong to one hierarchy, and a row without
 * such a row is a root. A parent value that does not fit keeps its assignment. Published rows refer to published rows
 * only, and come first where a key tells them apart.
 *
 * @param context - The generation context.
 * @param sourceEntity - The entity of the rows.
 * @param relationships - The relationships the rows hold.
 * @param rows - The rows with their assigned references.
 * @returns The rows, each self-reference pointing to an earlier row.
 */
function acyclicSelfReferences(
    context: DeterministicGenerationContext,
    sourceEntity: SchemaEntity,
    relationships: ReadonlyArray<SchemaRelationship>,
    rows: Array<Record<string, JsonValue>>
): Array<Record<string, JsonValue>> {
    const name = sourceEntity.entitySetName;
    const selfReferences = relationships.filter(
        ({ fromEntitySet, toEntitySet, mappings }) =>
            fromEntitySet === name && toEntitySet === name && mappings.length > 0
    );
    if (selfReferences.length === 0) {
        return rows;
    }
    const properties = new Map(sourceEntity.properties.map((property) => [property.name, property]));
    const published = new Set(publishedRows(context.graph, name, { [name]: rows }, context.existingData));
    // Without a key the published rows are told by their place, so they keep it.
    const hasKey = sourceEntity.properties.some(({ isKey }) => isKey);
    let result = hasKey
        ? [...rows.filter((row) => published.has(row)), ...rows.filter((row) => !published.has(row))]
        : rows;
    const publication = result.map((row) => published.has(row));
    for (const relationship of selfReferences) {
        const isKept = ({ sourceProperty }: SchemaRelationship['mappings'][number]): boolean =>
            properties.get(sourceProperty)?.isKey !== false ||
            relationships.some(
                (other) => other !== relationship && other.mappings.some((own) => own.sourceProperty === sourceProperty)
            );
        const kept = relationship.mappings.filter(isKept);
        const free = relationship.mappings.filter((mapping) => !isKept(mapping));
        if (free.length === 0) {
            continue;
        }
        const nullable = free.every(({ sourceProperty }) => properties.get(sourceProperty)?.nullable === true);
        // The earlier rows by what a child must agree with.
        const earlier = new Map<string, Array<Record<string, JsonValue>>>();
        const rewritten = result.map((row, index) => {
            const [wanted, offered] = (['sourceProperty', 'targetProperty'] as const).map((end) =>
                JSON.stringify([publication[index], ...kept.map((mapping) => row[mapping[end]])])
            );
            // A mandatory reference makes the root its own parent, which only a row that agrees with itself can be.
            const candidates = earlier.get(wanted) ?? (nullable || wanted !== offered ? [] : [row]);
            // A binary tree over the row order: row i's parent is row (i - 1) / 2, always an earlier row.
            const parent = candidates[Math.floor((candidates.length - 1) / 2)];
            const alike = earlier.get(offered) ?? [];
            alike.push(row);
            earlier.set(offered, alike);
            const values = free.map(
                ({ sourceProperty, targetProperty }) =>
                    [sourceProperty, parent ? parent[targetProperty] : null] as const
            );
            return values.every(([propertyName, value]) => {
                const property = properties.get(propertyName);
                return property !== undefined && value !== undefined && propertyValueIsValid(property, value);
            })
                ? { ...row, ...Object.fromEntries(values) }
                : undefined;
        });
        if (rewritten.every((row) => row !== undefined)) {
            result = rewritten.filter((row): row is Record<string, JsonValue> => row !== undefined);
        }
    }
    return result;
}

/**
 * Assign foreign keys in passes until no source resource changes, at most one pass more than there are
 * source resources. Parents come before their children, so a child chooses among rows that have found their own parents;
 * a source whose parent lost rows, in a cycle of references, is reassigned in the next pass.
 *
 * @param context - The generation context.
 * @param resources - The rows by entity set; rewritten in place.
 * @param relationshipsBySource - Generation relationships by source entity set.
 */
function assignRelationships(
    context: DeterministicGenerationContext,
    resources: MutableResources,
    relationshipsBySource: ReadonlyMap<string, ReadonlyArray<SchemaRelationship>>
): void {
    const { diagnostics } = context;
    const rowsBySource = new Map(
        Object.entries(resources).map(([name, rows]) => [name, rows.map((row): SourceRow => ({ base: { ...row } }))])
    );
    // Only the last assignment of each source reports: an earlier pass ran before its parents settled.
    const latestDiagnostics = new Map<string, MockDataGeneratorDiagnostic[]>();
    const sourceNames = referencedFirst([...relationshipsBySource.keys()].sort(compareCodePoints), (sourceName) =>
        (relationshipsBySource.get(sourceName) ?? []).map(({ toEntitySet }) => toEntitySet)
    );
    const maximumPasses = Math.max(1, sourceNames.length + 1);
    for (let pass = 0; pass < maximumPasses; pass += 1) {
        let changed = false;
        for (const sourceName of sourceNames) {
            const sourceRows = rowsBySource.get(sourceName) ?? [];
            const sourceEntity = context.entities.get(sourceName);
            if (!sourceEntity || sourceRows.length === 0) {
                continue;
            }
            const reported: MockDataGeneratorDiagnostic[] = [];
            latestDiagnostics.set(sourceName, reported);
            const resolvedRows = assignSourceRelationships(
                context,
                sourceEntity,
                relationshipsBySource.get(sourceName) ?? [],
                resources,
                sourceRows,
                (diagnostic) => reported.push(diagnostic)
            );
            if (JSON.stringify(resolvedRows) !== JSON.stringify(resources[sourceName])) {
                resources[sourceName] = resolvedRows;
                changed = true;
            }
        }
        if (!changed) {
            break;
        }
    }
    const diagnosticKeys = new Set(diagnostics.map(({ code, target }) => `${code}:${target ?? ''}`));
    for (const diagnostic of [...latestDiagnostics.values()].flat()) {
        const key = `${diagnostic.code}:${diagnostic.target ?? ''}`;
        if (!diagnosticKeys.has(key)) {
            diagnosticKeys.add(key);
            diagnostics.push(Object.freeze(diagnostic));
        }
    }
}

/**
 * Re-apply the coherence rules after foreign-key assignment, keeping keys, enumerations and assigned
 * foreign keys fixed.
 *
 * @param context - The generation context.
 * @param resources - The rows by entity set; rewritten in place.
 * @param relationshipsBySource - Generation relationships by source entity set.
 */
function applyFinalCoherence(
    context: DeterministicGenerationContext,
    resources: MutableResources,
    relationshipsBySource: ReadonlyMap<string, ReadonlyArray<SchemaRelationship>>
): void {
    const { options } = context;
    for (const [resourceName, rows] of Object.entries(resources)) {
        const entity = context.entities.get(resourceName);
        if (!entity) {
            continue;
        }
        const relationshipProperties = new Set(
            (relationshipsBySource.get(resourceName) ?? []).flatMap((relationship) =>
                relationship.mappings.map(({ sourceProperty }) => sourceProperty)
            )
        );
        coherenceFixedNames(context.graph, entity).forEach((name) => relationshipProperties.add(name));
        resources[resourceName] = applySemanticCoherence(
            entity,
            rows,
            options.seed ?? 1,
            relationshipProperties,
            inferredCoherenceRules(
                resourceName,
                options.syntheticScenario?.coherence?.[resourceName],
                options.syntheticScenario?.temporalConstraints
            )
        ).map((row) => ({ ...row }));
    }
}

/**
 * Check every value against its property facets and every key tuple for uniqueness, then freeze the rows.
 *
 * @param entities - Entities by entity set name.
 * @param resources - The final rows by entity set.
 * @returns The frozen rows by entity set.
 * @throws {TypeError} when a value violates its property or a key tuple repeats
 */
function freezeValidatedResources(
    entities: ReadonlyMap<string, SchemaEntity>,
    resources: Readonly<MutableResources>
): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    return Object.freeze(
        Object.fromEntries(
            Object.entries(resources).map(([name, rows]) => {
                const entity = entities.get(name);
                if (entity) {
                    const keys = entity.properties.filter(({ isKey }) => isKey);
                    const seenKeys = new Set<string>();
                    for (const row of rows) {
                        for (const property of entity.properties) {
                            if (!propertyValueIsValid(property, row[property.name])) {
                                throw new TypeError(`Deterministic value violates ${name}.${property.name}`);
                            }
                        }
                        if (!entity.containedBy) {
                            assertUniqueKeyTuple(row, keys, seenKeys, name);
                        }
                    }
                }
                return [name, freezeRows(rows)];
            })
        )
    );
}

/**
 * Generate the rows of the requested resources without any model: routed, sourced and typed values,
 * coherence rules, and foreign keys assigned from the generated or authoritative parent rows.
 *
 * @param graph - The service schema.
 * @param targets - The requested resources, in generation order.
 * @param options - Generation options.
 * @param classifications - Planned semantic roles by `EntitySet.Property`.
 * @param existingData - The caller's own rows by entity set.
 * @param conceptBank - Resolves the value bank of a routed concept.
 * @returns The frozen rows, not yet merged with the caller's (see `preserveAuthoredRows`), the diagnostics and the tier
 * of every cell.
 * @throws {TypeError} when a generated value or key tuple violates the schema
 */
export function generateDeterministicResources(
    graph: SchemaGraph,
    targets: ReadonlyArray<MockDataTarget>,
    options: MockDataGeneratorOptions,
    classifications: ReadonlyMap<string, SemanticClassification> = new Map(),
    existingData: Readonly<Record<string, ExistingMockData>> = {},
    conceptBank?: (id: string) => ConceptBank | undefined
): DeterministicGenerationResult {
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const bankFor = conceptBank && banksWithoutServiceNames(conceptBank, graph);
    const shares = bankShares(graph, classifications);
    const codes = bankFor ? publicCodes(graph, classifications, bankFor, shares, options.seed ?? 1) : new Map();
    const context: DeterministicGenerationContext = {
        graph,
        options,
        classifications,
        existingData,
        conceptBank: bankFor,
        bankShares: shares,
        publicCodes: codes,
        entities,
        generationProfiles: withKeyIntervals(
            graph,
            withListedCodes(
                graph,
                withSharedKeyRoles(relationshipKeyProfiles(graph), classifications),
                existingData,
                codes
            ),
            compileTemporalPlan(
                graph,
                options.syntheticScenario?.temporalConstraints,
                options.syntheticScenario?.coherence
            ).constraints
        ),
        dateWindow: createDateWindow(options.referenceDate, options.windowYears),
        rowPlans: new Map(),
        valueTiers: new Map(),
        diagnostics: []
    };
    const resources: MutableResources = {};
    for (const target of targets) {
        const entity = entities.get(target.name);
        if (entity) {
            resources[target.name] = generateTargetRows(context, target, entity);
        }
    }
    const relationshipsBySource = relationshipsBySourceEntity(graph);
    assignRelationships(context, resources, relationshipsBySource);
    applyFinalCoherence(context, resources, relationshipsBySource);
    const frozenResources = freezeValidatedResources(entities, resources);
    // Foreign keys come from relational assignment against the generated rows, so no tier's value bank owns them.
    for (const relationship of generationRelationships(graph)) {
        for (const { sourceProperty } of relationship.mappings) {
            retagValueTier(context.valueTiers, relationship.fromEntitySet, sourceProperty, VALUE_TIER.structural);
        }
    }
    const drawValue: DrawValue = (entitySetName, property, position) => {
        const entity = entities.get(entitySetName);
        const plan = context.rowPlans.get(entitySetName);
        return entity && plan
            ? drawnValue(context, entity, plan, property, position, rowContextAt(context, entity, plan, position)).value
            : undefined;
    };
    return Object.freeze({
        resources: frozenResources,
        diagnostics: Object.freeze(context.diagnostics),
        valueTiers: context.valueTiers,
        drawValue,
        drawnValueOf: (entitySetName: string, property: SchemaProperty, index: number): JsonValue | undefined => {
            const position = context.rowPlans.get(entitySetName)?.drawnAt[index];
            return position === undefined ? undefined : drawValue(entitySetName, property, position);
        }
    });
}
