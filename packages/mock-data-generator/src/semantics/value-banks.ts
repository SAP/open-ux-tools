import type { JsonValue, SyntheticSampleDataset, SyntheticScenario } from '../types.js';
import type { SchemaProperty } from '../schema/graph.js';
import { DEFAULT_DATE_WINDOW, type DateWindow } from '../date-window.js';

import { packagedRoleRegistry, semanticRoleDefinition, stringDateFormat, stringTimeFormat } from './role-registry.js';
import { packagedBanks, roleSamples, type PackagedBanks } from './bank-store.js';
import { numberedCode } from './code-shape.js';
import { passOrder } from './pass-order.js';
import { semanticRules, type IntegerRange } from './rule-store.js';
import { lazy } from '../lazy.js';
import { sha256, sha256Uint32 } from '../hash.js';
import { MOCKGEN_ERROR_CODE, MockGenError } from '../errors.js';
import { stringFacets } from '../spec/facets.js';
import { instantJson, timeOfDayJson } from '../spec/odata.js';

// Roles the switches of the `stringRoleValue` groups and of `semanticValue` produce a value for, by
// their `case` labels; `provider-capability.test.ts` keeps this list in step with them.
const SWITCH_PROVIDER_ROLES = [
    'account_description',
    'audit_user',
    'bank_account_internal_id',
    'bank_name',
    'bank_statement_id',
    'bank_statement_page',
    'batch',
    'bic',
    'boolean_flag',
    'business_identifier',
    'business_network_id',
    'business_partner_id',
    'city',
    'comment',
    'count',
    'country',
    'country_name',
    'currency',
    'currency_name',
    'customer_id',
    'customer_purchase_order',
    'date',
    'datetime',
    'decimal_places',
    'description',
    'dimension_exponent',
    'document_id',
    'document_item',
    'email',
    'employee_id',
    'end_date',
    'equipment_id',
    'equipment_name',
    'field_control',
    'guid_text',
    'iban',
    'indicator',
    'long_text',
    'material_no',
    'measurement_dimension',
    'mobile_phone',
    'notes',
    'numeric_identifier',
    'org_name',
    'payment_file_id',
    'person_first_name',
    'person_full_name',
    'person_last_name',
    'phone',
    'postal_code',
    'product_name',
    'purchase_order_no',
    'region',
    'region_name',
    'remark',
    'sales_doc_no',
    'service_organization',
    'service_team',
    'source_name',
    'start_date',
    'street_address',
    'time',
    'timezone',
    'unique_item_identifier',
    'unit_of_measure',
    'unit_of_measure_iso',
    'url',
    'vendor_id',
    'year'
];

/**
 * The roles whose values are the packaged samples of the role, taken by position (see `catalogSample`): the
 * registered semantic roles the value-bank store holds string samples for. The store declares them; adding a bank
 * named for a registered role adds the role.
 */
export const catalogSampleRoles: () => ReadonlySet<string> = lazy(() =>
    Object.freeze(new Set(Object.keys(packagedRoleRegistry().roles).filter((role) => roleSamples(role)?.length)))
);

// Roles `semanticValue` can produce a value for: the switch roles, the catalog roles and the value banks' numeric
// roles. Accepting another role would claim coverage the generator cannot deliver; the cell would fall through to
// the typed floor.
export const providerCapableRoles: () => ReadonlySet<string> = lazy(() =>
    Object.freeze(
        new Set([...SWITCH_PROVIDER_ROLES, ...catalogSampleRoles(), ...packagedBanks().numericRoleRanges.keys()])
    )
);

export const SEMANTIC_CATALOG_VERSION = 'synthetic-providers-v2' as const;

/** The site every generated URL belongs to; the bare site is the shortest URL the providers write. */
export const URL_ORIGIN = 'https://example.com';
// The value-bank digest covers every bank, concept banks included, so a changed bank invalidates cached data.
export const semanticCatalogFingerprint: () => string = lazy(() =>
    sha256(JSON.stringify({ version: SEMANTIC_CATALOG_VERSION, valueBanks: packagedBanks().sha256 }))
);

/**
 * Reject unusable host sample datasets before generation, including untyped host configuration.
 *
 * @param dataset the sample dataset a host passes in `sampleDataset`
 */
export function validateSampleDataset(dataset: SyntheticSampleDataset): void {
    if (
        !dataset ||
        typeof dataset.id !== 'string' ||
        !dataset.id ||
        typeof dataset.version !== 'string' ||
        !dataset.version ||
        ![dataset.firstNames, dataset.lastNames, dataset.organizations, dataset.descriptions].every(
            (values) =>
                Array.isArray(values) &&
                values.length > 0 &&
                values.every((value) => typeof value === 'string' && value.length > 0)
        )
    ) {
        throw new MockGenError(
            MOCKGEN_ERROR_CODE.REQUEST_INVALID,
            'A synthetic sample dataset requires an identity, version and non-empty string arrays.'
        );
    }
    if (
        dataset.roleSamples !== undefined &&
        (!dataset.roleSamples ||
            typeof dataset.roleSamples !== 'object' ||
            Array.isArray(dataset.roleSamples) ||
            !Object.values(dataset.roleSamples).every(
                (values) =>
                    Array.isArray(values) &&
                    values.length > 0 &&
                    values.every((value) => typeof value === 'string' && value.length > 0)
            ))
    ) {
        throw new MockGenError(
            MOCKGEN_ERROR_CODE.REQUEST_INVALID,
            'Synthetic role samples must be non-empty string arrays.'
        );
    }
    for (const role of Object.keys(dataset.roleSamples ?? {})) {
        const definition = semanticRoleDefinition(role);
        if (
            definition?.keyPolicy !== 'forbidden' ||
            definition.validator !== 'structural' ||
            !definition.compatiblePrimitiveTypes.includes('string')
        ) {
            throw new MockGenError(
                MOCKGEN_ERROR_CODE.REQUEST_INVALID,
                'Only non-key descriptive roles can use sample replacements; use explicit field domains for codes.'
            );
        }
    }
}

/**
 * A digit string of an exact length with no leading zero, chosen by a hash.
 *
 * @param hash a non-negative hash
 * @param length the number of digits
 * @returns the digits
 */
function subscriberDigits(hash: number, length: number): string {
    const minimum = 10 ** (length - 1);
    return String((hash % (9 * minimum)) + minimum);
}

export interface SemanticRowContext {
    dataset: SyntheticSampleDataset;
    ibanCountry?: NonNullable<SyntheticScenario['ibanCountry']>;
    givenName: string;
    familyName: string;
    location: PackagedBanks['locations'][number];
    currency: PackagedBanks['currencies'][number];
    unit: PackagedBanks['units'][number];
    organization: string;
    /** The street of the row's address; a street address puts its own house number before it. */
    streetName: string | undefined;
    startDate: Date;
    /** The calendar window the row's dates are drawn from. */
    dateWindow: DateWindow;
}

/**
 * Whether a value fits a length facet whole, counted in code points as OData counts characters.
 *
 * @param value the value
 * @param maximumLength the field's MaxLength, if any
 * @returns true when the value fits
 */
function fits(value: string, maximumLength: number | undefined): boolean {
    return maximumLength === undefined || Array.from(value).length <= maximumLength;
}

/**
 * The digits of a hash, repeated and cut to a length.
 *
 * @param hash a non-negative hash
 * @param maximumLength the length of the result
 * @returns the digit string
 */
function repeatedDigits(hash: number, maximumLength = 10): string {
    const source = String(hash).padStart(10, '0');
    return source.repeat(Math.ceil(maximumLength / source.length)).slice(0, maximumLength);
}

/**
 * Uppercase hexadecimal text of a length, derived from a hash and a row index with a fixed generator.
 *
 * @param hash the hash
 * @param rowIndex the row's position
 * @param maximumLength the length of the result
 * @returns the hexadecimal text
 */
function stableHex(hash: number, rowIndex: number, maximumLength: number): string {
    let state = (hash ^ Math.imul(rowIndex + 1, 0x9e3779b9)) >>> 0;
    let value = '';
    while (value.length < maximumLength) {
        state ^= state << 13;
        state ^= state >>> 17;
        state ^= state << 5;
        state >>>= 0;
        value += state.toString(16).toUpperCase().padStart(8, '0');
    }
    return value.slice(0, maximumLength);
}

/**
 * The first candidate that fits the column width, searching from `start` so successive rows draw different samples.
 *
 * @param candidates the samples to choose from, in preference order
 * @param maximumLength the column width, when declared
 * @param start the row-specific position to begin the search from
 * @returns a sample that fits whole, or undefined when none does
 */
function completeString(
    candidates: ReadonlyArray<string>,
    maximumLength: number | undefined,
    start = 0
): string | undefined {
    for (let offset = 0; offset < candidates.length; offset++) {
        const candidate = candidates[(start + offset) % candidates.length];
        if (fits(candidate, maximumLength)) {
            return candidate;
        }
    }
    return undefined;
}

/** A winter day, so a zone's offset is its standard time rather than its daylight saving time. */
const STANDARD_TIME_INSTANT = new Date(Date.UTC(2024, 0, 15));

/**
 * The standard-time offset of an IANA time zone from UTC in its short form.
 *
 * @param timeZone IANA time zone name
 * @returns `UTC` for no offset, else the offset in hours and minutes when they are not whole
 */
function utcOffsetName(timeZone: string): string {
    const offset =
        new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' })
            .formatToParts(STANDARD_TIME_INSTANT)
            .find(({ type }) => type === 'timeZoneName')?.value ?? 'GMT';
    const match = /^GMT([+-])(\d{2}):(\d{2})$/u.exec(offset);
    if (!match) {
        return 'UTC';
    }
    const [, sign, hours, minutes] = match;
    const minuteSuffix = minutes === '00' ? '' : `:${minutes}`;
    return `UTC${sign}${Number(hours)}${minuteSuffix}`;
}

/**
 * The sample of a role at a position, wrapping around the role's samples.
 *
 * @param role the role
 * @param index the position
 * @returns the sample, or undefined when the role has none
 */
function catalogSample(role: string, index: number): string | undefined {
    const samples = roleSamples(role);
    return samples?.length ? samples[index % samples.length] : undefined;
}

/**
 * How many distinct values a role writes into a column when its values are samples taken by position: the host
 * dataset's samples of the role, else the packaged samples of a catalog role. Consecutive positions take every
 * sample once before any repeats, so a key drawn from them has that many values. Undefined for any other role, or
 * when a sample does not fit the column (a value that does not fit gives way to a typed value).
 *
 * @param role the routed role
 * @param property the column
 * @param dataset the sample dataset in effect
 * @returns the number of samples, or undefined
 * @example sampleDomainSize('language', { maxLength: 2 }, dataset) // the number of packaged languages
 */
export function sampleDomainSize(
    role: string | undefined,
    property: Pick<SchemaProperty, 'maxLength'>,
    dataset: SyntheticSampleDataset = packagedBanks().defaultSampleDataset
): number | undefined {
    if (role === undefined) {
        return undefined;
    }
    const hostSamples = dataset.roleSamples?.[role];
    const packagedSamples = catalogSampleRoles().has(role) ? roleSamples(role) : undefined;
    const samples = hostSamples?.length ? hostSamples : packagedSamples;
    if (!samples?.length || !samples.every((sample) => fits(sample, property.maxLength))) {
        return undefined;
    }
    return new Set(samples).size === samples.length ? samples.length : undefined;
}

/**
 * An integer of an inclusive range, chosen by a non-negative hash.
 *
 * @param range the range
 * @param hash the hash
 * @returns the integer
 */
function drawn(range: IntegerRange, hash: number): number {
    return range.minimum + (hash % (range.maximum - range.minimum + 1));
}

/**
 * A digit string of an exact length, padded with leading zeros, chosen by a hash.
 *
 * @param hash a non-negative hash
 * @param length the number of digits
 * @returns the digits
 */
function fixedDigits(hash: number, length: number): string {
    const modulus = 10n ** BigInt(length);
    return (BigInt(hash) % modulus).toString().padStart(length, '0');
}

/**
 * The range and decimal places a numeric property's facets allow.
 *
 * @param property the integer or decimal property
 * @returns the minimum, maximum and scale; scale is capped at 6 and precision at 15
 */
function numericFacetBounds(property: SchemaProperty): Readonly<{ minimum: number; maximum: number; scale: number }> {
    if (property.primitiveType === 'int') {
        return {
            minimum: property.numericMinimum ?? Number.MIN_SAFE_INTEGER,
            maximum: property.numericMaximum ?? Number.MAX_SAFE_INTEGER,
            scale: 0
        };
    }
    const scale = Math.min(property.scale ?? (property.precision === undefined ? 2 : 0), 6);
    const precision = Math.min(property.precision ?? 15, 15);
    const maximum =
        property.precision === undefined
            ? Number.MAX_SAFE_INTEGER
            : (10 ** precision - 1) / 10 ** Math.min(property.scale ?? 0, precision);
    return { minimum: -maximum, maximum, scale };
}

/**
 * A number chosen by a hash within a desired range narrowed to what the property's facets allow.
 *
 * @param property the numeric property
 * @param hash a non-negative hash
 * @param desiredMinimum the lowest value wanted
 * @param desiredMaximum the highest value wanted
 * @returns the number, or undefined for a non-numeric property or an empty range
 */
function boundedNumericValue(
    property: SchemaProperty,
    hash: number,
    desiredMinimum: number,
    desiredMaximum: number
): number | undefined {
    if (property.primitiveType !== 'int' && property.primitiveType !== 'decimal') {
        return undefined;
    }
    const facets = numericFacetBounds(property);
    const factor = 10 ** facets.scale;
    const minimum = Math.ceil(Math.max(desiredMinimum, facets.minimum) * factor);
    const maximum = Math.floor(Math.min(desiredMaximum, facets.maximum) * factor);
    if (minimum > maximum) {
        return undefined;
    }
    return Number(((minimum + (hash % (maximum - minimum + 1))) / factor).toFixed(facets.scale));
}

/** Where a row stands among the rows of its entity set, for drawing samples that do not repeat. */
export interface RowDraw {
    /** The same for every row of one entity set and seed; sets and seeds differ in the order of their samples. */
    readonly scope: number;
    /** The row's position in its entity set, from 0. */
    readonly position: number;
}

/**
 * The draw of a generated row: every row of an entity set shares its scope.
 *
 * @param seed the generation seed
 * @param entitySetName the row's entity set
 * @param rowIndex the row's position in its entity set
 * @returns the row's draw
 */
export function entityRowDraw(seed: number, entitySetName: string, rowIndex: number): RowDraw {
    return { scope: sha256Uint32(`${seed}:${entitySetName}`), position: rowIndex };
}

/**
 * The sample a row takes from a bank: a shuffle of the bank, fixed per scope and column, read at the row's
 * position. Rows of one scope take distinct samples until the bank is used up, and only then repeat, in another order
 * each time, so rows added to an earlier run's rows do not repeat them; the bank's own order does not show.
 *
 * @param samples the bank
 * @param draw the row's scope and position
 * @param column names the bank's use, so columns of one scope follow different orders
 * @returns the sample, or undefined for an empty bank
 */
export function distinctSample<T>(samples: ReadonlyArray<T>, draw: RowDraw, column: string): T | undefined {
    return samples[distinctIndex(samples.length, draw, column)];
}

/**
 * Where {@link distinctSample} finds the sample of a row in its bank.
 *
 * @param size how many samples the bank holds
 * @param draw the row's scope and position
 * @param column names the bank's use
 * @returns the index of the sample
 */
function distinctIndex(size: number, draw: RowDraw, column: string): number {
    if (size <= 1) {
        return 0;
    }
    const pass = Math.floor(draw.position / size);
    const order = passOrder(`${draw.scope}:${column}${pass > 0 ? `:${pass}` : ''}`, size);
    return order[((draw.position % size) + size) % size];
}

/**
 * The sample {@link distinctSample} draws from a bank that must hold samples: the sample dataset's names and
 * organizations, which {@link validateSampleDataset} and the bank loader keep non-empty, and the packaged locations.
 *
 * @param samples the bank
 * @param draw the row's scope and position
 * @param column names the bank's use
 * @returns the sample
 * @throws {MockGenError} when the bank is empty
 */
function requiredDistinctSample<T>(samples: ReadonlyArray<T>, draw: RowDraw, column: string): T {
    const sample = distinctSample(samples, draw, column);
    if (sample === undefined) {
        throw new MockGenError(MOCKGEN_ERROR_CODE.REQUEST_INVALID, `The ${column} samples are empty.`);
    }
    return sample;
}

/**
 * Build stable shared values used by semantic coherence groups in one row. Names, organizations, locations and
 * streets follow the row's draw, so rows of one entity set do not repeat them while their banks last; dates,
 * currencies and units follow the hash.
 *
 * @param hash the row's stable hash
 * @param dataset the sample dataset names and organizations come from
 * @param ibanCountry the country of generated IBANs, when the scenario fixes one
 * @param dateWindow the calendar window; the row's start date falls in one of the years after its first
 * @param draw the row's scope and position; a lone row draws by its hash
 * @returns the row's shared values
 */
export function semanticRowContext(
    hash: number,
    dataset: SyntheticSampleDataset = packagedBanks().defaultSampleDataset,
    ibanCountry?: SyntheticScenario['ibanCountry'],
    dateWindow: DateWindow = DEFAULT_DATE_WINDOW,
    draw: RowDraw = { scope: hash, position: 0 }
): SemanticRowContext {
    // Year, month, day and second of day are mixed-radix digits of the hash: independent, and every value can occur.
    const years = Math.max(dateWindow.years - 1, 1);
    const yearOffset = dateWindow.years > 1 ? 1 + (hash % years) : 0;
    const month = Math.floor(hash / years) % 12;
    const year = dateWindow.startYear + yearOffset;
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const day = Math.floor(hash / (years * 12)) % daysInMonth;
    const secondOfDay = Math.floor(hash / (years * 12 * 31)) % 86_400;
    const startDate = new Date(Date.UTC(year, month, day + 1) + secondOfDay * 1_000);
    return Object.freeze({
        dataset,
        ibanCountry,
        givenName: requiredDistinctSample(dataset.firstNames, draw, 'first-name'),
        // A first name takes the next last name in each pass through the first names, so no full name repeats before
        // every first name has had every last name.
        familyName: requiredDistinctSample(
            dataset.lastNames,
            {
                ...draw,
                position:
                    (distinctIndex(dataset.firstNames.length, draw, 'first-name') +
                        Math.floor(draw.position / dataset.firstNames.length)) %
                    dataset.lastNames.length
            },
            'last-name'
        ),
        location: requiredDistinctSample(packagedBanks().locations, draw, 'location'),
        currency:
            packagedBanks().currencies[
                Math.floor(hash / packagedBanks().locations.length) % packagedBanks().currencies.length
            ],
        unit: packagedBanks().units[hash % packagedBanks().units.length],
        organization: requiredDistinctSample(dataset.organizations, draw, 'organization'),
        streetName: distinctSample(roleSamples('street_name') ?? [], draw, 'street-name'),
        startDate,
        dateWindow
    });
}

/**
 * Whether a role can fill a key. The registry says which roles the name of a key may claim; a user is none of them, since
 * persons share names, but its provider numbers the users of a key. A role that describes the row's place without a key
 * domain of its own, such as a time zone, has one value for all rows of a place.
 *
 * @param role the role
 * @returns true when the role's provider writes distinct values into a key
 */
export function roleFillsKeys(role: string): boolean {
    const definition = semanticRoleDefinition(role);
    const followsPlace = definition?.keyDomain === undefined && semanticRules().geography.leafRoles.has(role);
    return role === 'audit_user' || (definition?.keyPolicy === 'allowed' && !followsPlace);
}

/**
 * The user name of the row's person (`BKOCH`). As a key it ends in the ordinal of the row (`BKOCH01`), since persons of
 * one name are different users.
 *
 * @param property the property the value is for
 * @param context the shared values of the row
 * @param ordinal the ordinal of the row or key
 * @returns the user name
 */
function userName(property: SchemaProperty, context: SemanticRowContext, ordinal: number): string {
    const name = `${context.givenName.at(0) ?? 'U'}${context.familyName}`.toUpperCase();
    if (!property.isKey) {
        return name.replace(/[^A-Z0-9_]/gu, '');
    }
    const number = String(ordinal + 1).padStart(2, '0');
    const letters = name.replace(/[^A-Z]/gu, '');
    return `${letters.slice(0, Math.max(0, (property.maxLength ?? 12) - number.length))}${number}`;
}

/**
 * A person name, an audit user or a business identifier.
 *
 * @param role the planned semantic role
 * @param property the property the value is for; its facets bound the value
 * @param context the shared values of the row
 * @param hash the stable hash of the cell
 * @param rowIndex the row's position in its entity set
 * @returns the value, or undefined when the role is not one of this group's or has no value here
 */
function personOrIdentifierValue(
    role: string,
    property: SchemaProperty,
    context: SemanticRowContext,
    hash: number,
    rowIndex: number
): string | undefined {
    switch (role) {
        case 'person_first_name':
            return context.givenName;
        case 'person_last_name':
            return context.familyName;
        case 'person_full_name':
            return `${context.givenName} ${context.familyName}`;
        case 'currency_name':
            return new Intl.DisplayNames('en', { type: 'currency', fallback: 'none' }).of(context.currency);
        case 'audit_user':
            return userName(property, context, rowIndex);
        case 'equipment_id':
            return `EQ${String(hash % 10_000_000_000).padStart(10, '0')}`;
        case 'numeric_identifier':
            if (property.isKey) {
                return fixedDigits(hash, Math.min(property.maxLength ?? 10, 18));
            }
            return repeatedDigits(hash, Math.min(property.maxLength ?? 10, 18));
        case 'business_identifier':
            // Says only that the field identifies something: a key keeps the form of its key domain, which has a value
            // for every row, and any other field gets a code in its own form, one per row.
            if (property.isKey) {
                return undefined;
            }
            return stringFacets(property).digits
                ? fixedDigits(hash, Math.min(property.maxLength ?? 10, 18))
                : numberedCode(property, rowIndex);
        case 'business_partner_id':
        case 'customer_id':
        case 'vendor_id':
        case 'material_no':
        case 'purchase_order_no':
        case 'sales_doc_no':
            return fixedDigits(hash, Math.min(property.maxLength ?? 10, 18));
        case 'business_network_id':
            return `AN${fixedDigits(hash, 10)}`;
        case 'unique_item_identifier':
            return `UII-${context.dateWindow.startYear + 1 + (hash % context.dateWindow.years)}-${fixedDigits(hash, 6)}`;
        case 'guid_text':
            // A GUID is 32 hex digits, however wide its field is declared.
            return stableHex(hash, rowIndex, Math.min(property.maxLength ?? 32, 32));
        case 'customer_purchase_order':
            return `PO-${context.startDate.getUTCFullYear()}-${fixedDigits(hash, 6)}`;
        case 'batch':
            return String(hash % 10_000_000_000).padStart(10, '0');
        default:
            return undefined;
    }
}

/**
 * A contact detail, a currency or unit of the row, or a part of its location.
 *
 * @param role the planned semantic role
 * @param property the property the value is for; its facets bound the value
 * @param context the shared values of the row
 * @param hash the stable hash of the cell
 * @param rowIndex the row's position in its entity set
 * @returns the value, or undefined when the role is not one of this group's or has no value here
 */
function contactOrLocationValue(
    role: string,
    property: SchemaProperty,
    context: SemanticRowContext,
    hash: number,
    rowIndex: number
): string | undefined {
    switch (role) {
        case 'email': {
            // Names such as "van Dijk" hold spaces, which an address cannot.
            const address =
                `${context.givenName.toLowerCase()}.${context.familyName.toLowerCase()}@example.com`.replaceAll(
                    /\s+/gu,
                    '.'
                );
            return property.maxLength === undefined || [...address].length <= property.maxLength ? address : 'a@b.test';
        }
        case 'phone':
            return `${context.location.phonePrefix} ${subscriberDigits(hash, context.location.phoneSubscriberDigits)}`;
        case 'mobile_phone':
            return `${context.location.mobilePrefix} ${subscriberDigits(
                hash,
                context.location.mobileSubscriberDigits
            )}`;
        case 'url':
            // The organisation's page when it fits whole, else another organisation's, else the site itself.
            return completeString(
                [
                    ...[context.organization, ...context.dataset.organizations].map(
                        (name) => `${URL_ORIGIN}/${name.toLowerCase().replace(/\s+/g, '-')}`
                    ),
                    URL_ORIGIN
                ],
                property.maxLength
            );
        case 'currency':
            return property.isKey
                ? packagedBanks().currencies[rowIndex % packagedBanks().currencies.length]
                : context.currency;
        case 'unit_of_measure':
            return context.unit;
        case 'unit_of_measure_iso':
            return packagedBanks().unitIsoCodes[context.unit];
        case 'country':
            return context.location.country;
        case 'country_name':
            return context.location.countryName;
        case 'city':
            return context.location.city;
        case 'region':
            return context.location.region;
        case 'region_name':
            return context.location.regionName;
        case 'postal_code':
            return context.location.postalCode;
        case 'street_address':
            // The house number follows the cell's hash and the street the row's draw: independent of each other.
            return `${drawn(semanticRules().generationRanges.streetNumber, hash)} ${context.streetName ?? ''}`.trim();
        default:
            return undefined;
    }
}

/**
 * A name, a description or a code from a governed catalogue.
 *
 * @param role the planned semantic role
 * @param property the property the value is for; its facets bound the value
 * @param context the shared values of the row
 * @param hash the stable hash of the cell
 * @param rowIndex the row's position in its entity set
 * @returns the value, or undefined when the role is not one of this group's or has no value here
 */
function descriptiveValue(
    role: string,
    property: SchemaProperty,
    context: SemanticRowContext,
    hash: number,
    rowIndex: number
): string | undefined {
    switch (role) {
        case 'org_name':
            return completeString([context.organization, ...context.dataset.organizations], property.maxLength);
        case 'product_name':
        case 'equipment_name':
        case 'source_name':
        case 'account_description':
            // These names depend on the service's domain: only host role samples supply them.
            return undefined;
        case 'description':
        case 'long_text':
        case 'notes':
        case 'comment':
        case 'remark':
            // Free text depends on the service's domain: only host descriptions are written, not the packaged set.
            return context.dataset.id === packagedBanks().defaultSampleDataset.id
                ? undefined
                : completeString(context.dataset.descriptions, property.maxLength, hash);
        case 'indicator':
            return rowIndex % 2 === 0 ? '' : 'X';
        case 'measurement_dimension':
            return packagedBanks().measurementDimensions[hash % packagedBanks().measurementDimensions.length];
        case 'timezone':
            // A zone name that does not fit gives way to the same place's UTC offset, never another place's zone.
            return property.maxLength !== undefined && property.maxLength < context.location.timeZone.length
                ? completeString([utcOffsetName(context.location.timeZone)], property.maxLength)
                : context.location.timeZone;
        default:
            return undefined;
    }
}

/**
 * The country of a row's IBAN: the configured one, else the row's own, else, where that country has no IBAN or its
 * IBAN does not fit the field, one drawn from those that fit.
 *
 * @param property the IBAN field
 * @param context the shared values of the row
 * @param hash the stable hash of the cell
 * @returns the country, or undefined when no IBAN fits the field
 */
function ibanCountryOf(
    property: SchemaProperty,
    context: SemanticRowContext,
    hash: number
): SemanticRowContext['ibanCountry'] {
    if (context.ibanCountry) {
        return context.ibanCountry;
    }
    const { ibanFormats } = packagedBanks();
    const fitting = Object.keys(ibanFormats).filter(
        (country) => ibanFormats[country].length <= (property.maxLength ?? Infinity)
    );
    return fitting.find((country) => country === context.location.country) ?? fitting[hash % fitting.length];
}

/**
 * A bank detail, a count or a document, employee or service-organisation number.
 *
 * @param role the planned semantic role
 * @param property the property the value is for; its facets bound the value
 * @param context the shared values of the row
 * @param hash the stable hash of the cell
 * @param rowIndex the row's position in its entity set
 * @returns the value, or undefined when the role is not one of this group's or has no value here
 */
function bankOrDocumentValue(
    role: string,
    property: SchemaProperty,
    context: SemanticRowContext,
    hash: number,
    rowIndex: number
): string | undefined {
    switch (role) {
        case 'iban': {
            const country = ibanCountryOf(property, context, hash);
            if (!country) {
                return undefined;
            }
            const { bbanTemplate } = packagedBanks().ibanFormats[country];
            const bankPart = bbanTemplate.slice(0, bbanTemplate.indexOf('#'));
            const bban = `${bankPart}${fixedDigits(hash, bbanTemplate.length - bankPart.length)}`;
            const digits = `${bban}${country}00`.replace(/[A-Z]/gu, (letter) =>
                String((letter.codePointAt(0) ?? 0) - 55)
            );
            return `${country}${String(98n - (BigInt(digits) % 97n)).padStart(2, '0')}${bban}`;
        }
        case 'bic':
            return context.location.bic;
        case 'bank_account_internal_id':
            return fixedDigits(hash, Math.min(property.maxLength ?? 10, 10));
        case 'bank_statement_id':
            return fixedDigits(hash, Math.min(property.maxLength ?? 5, 5));
        case 'bank_statement_page':
            return String(drawn(semanticRules().generationRanges.bankStatementPage, rowIndex));
        case 'payment_file_id':
            return `PAY${fixedDigits(hash, 8)}`;
        case 'bank_name':
            return context.location.bankName;
        case 'count':
            return String(
                drawn(
                    {
                        minimum: semanticRules().generationRanges.count.minimum,
                        maximum: Math.min(
                            semanticRules().generationRanges.count.maximum,
                            10 ** Math.min(property.maxLength ?? 3, 3) - 1
                        )
                    },
                    hash
                )
            );
        case 'employee_id':
            return fixedDigits(hash, Math.min(property.maxLength ?? 10, 10));
        case 'service_organization':
            return `SORG${fixedDigits(hash, 4)}`;
        case 'service_team':
            return `TEAM${fixedDigits(hash, 4)}`;
        case 'document_id':
            return fixedDigits(hash, Math.min(property.maxLength ?? 10, 10));
        case 'document_item':
            return String((rowIndex + 1) * 10).padStart(Math.min(property.maxLength ?? 6, 6), '0');
        default:
            return undefined;
    }
}

/**
 * The string value of a role: from the host's role samples when it has any, else from the role's group.
 *
 * @param role the planned semantic role
 * @param property the property the value is for; its facets bound the value
 * @param context the shared values of the row
 * @param hash the stable hash of the cell
 * @param rowIndex the row's position in its entity set
 * @returns the value, or undefined when no group has one for the role
 */
function stringRoleValue(
    role: string,
    property: SchemaProperty,
    context: SemanticRowContext,
    hash: number,
    rowIndex: number
): string | undefined {
    const samples = context.dataset.roleSamples?.[role];
    if (samples?.length) {
        return samples[hash % samples.length];
    }
    if (catalogSampleRoles().has(role)) {
        return catalogSample(role, hash);
    }
    // The groups answer disjoint roles, so at most one of them has a value for the role.
    return (
        personOrIdentifierValue(role, property, context, hash, rowIndex) ??
        contactOrLocationValue(role, property, context, hash, rowIndex) ??
        descriptiveValue(role, property, context, hash, rowIndex) ??
        bankOrDocumentValue(role, property, context, hash, rowIndex)
    );
}

/**
 * Produce a governed semantic candidate; undefined means the deterministic type fallback should run.
 *
 * @param role the accepted role, if any
 * @param property the field
 * @param context the row's shared values
 * @param hash a non-negative hash of the cell
 * @param rowIndex the row's position
 * @returns the value, or undefined when the type fallback should run
 */
export function semanticValue(
    role: string | undefined,
    property: SchemaProperty,
    context: SemanticRowContext,
    hash: number,
    rowIndex = 0
): JsonValue | undefined {
    if (!role) {
        return undefined;
    }
    const stringValue = stringRoleValue(role, property, context, hash, rowIndex);
    if (stringValue !== undefined && property.primitiveType === 'string') {
        // A cut value is another value (`ES` cut to `E` is the SAP key of English), so only whole values are written;
        // keys go to the facet-aware allocator.
        return fits(stringValue, property.maxLength) ? stringValue : undefined;
    }
    const range = packagedBanks().numericRoleRanges.get(role);
    if (range) {
        return boundedNumericValue(property, hash, range.minimum, range.maximum);
    }
    switch (role) {
        case 'date':
        case 'datetime':
        case 'start_date':
        case 'end_date':
            return dateRoleValue(role, property, context, hash);
        case 'time':
            return timeRoleValue(property, context);
        default:
            return scalarRoleValue(role, property, context, hash);
    }
}

/**
 * Whether a role has values for fields of a type with the sample dataset in effect. A product name or a description
 * depends on the service's domain, so without host samples the role is recognised but writes nothing.
 *
 * @param role the role
 * @param property the field
 * @param dataset the sample dataset in effect
 * @returns true when the role writes a value into a field of any length
 */
export function roleWritesValues(role: string, property: SchemaProperty, dataset?: SyntheticSampleDataset): boolean {
    const context = semanticRowContext(1, dataset);
    return semanticValue(role, { ...property, maxLength: undefined }, context, 1) !== undefined;
}

/**
 * A value of a role with a scalar domain: a year, a boolean flag, a field-control state, a number of decimal
 * places or a dimension exponent.
 *
 * @param role the role
 * @param property the field
 * @param context the row's context
 * @param hash the field's hash
 * @returns the value, or undefined for another role or a field that cannot hold it
 */
function scalarRoleValue(
    role: string,
    property: SchemaProperty,
    context: SemanticRowContext,
    hash: number
): JsonValue | undefined {
    switch (role) {
        case 'year':
            if (property.primitiveType === 'int') {
                return context.startDate.getUTCFullYear();
            }
            return property.primitiveType === 'string' ? String(context.startDate.getUTCFullYear()) : undefined;
        case 'boolean_flag':
            return property.primitiveType === 'bool' ? hash % 2 === 0 : undefined;
        case 'field_control':
            return property.primitiveType === 'int'
                ? packagedBanks().fieldControlValues[hash % packagedBanks().fieldControlValues.length]
                : undefined;
        case 'decimal_places':
            return property.primitiveType === 'int'
                ? drawn(semanticRules().generationRanges.decimalPlaces, hash)
                : undefined;
        case 'dimension_exponent': {
            const exponent = drawn(semanticRules().generationRanges.dimensionExponent, hash);
            return boundedNumericValue(property, 0, exponent, exponent);
        }
        default:
            return undefined;
    }
}

/**
 * A date of a date role: the row's start, or for an end date the start plus a drawn gap, in the field's type or,
 * for a string field, in the fixed-width format its length implies.
 *
 * @param role `date`, `datetime`, `start_date` or `end_date`
 * @param property the field
 * @param context the row's context
 * @param hash the field's hash
 * @returns the date, or undefined for a field that cannot hold one
 */
function dateRoleValue(
    role: string,
    property: SchemaProperty,
    context: SemanticRowContext,
    hash: number
): JsonValue | undefined {
    const textFormat = stringDateFormat(property);
    if (!['date', 'datetime', 'datetimeoffset'].includes(property.primitiveType) && !textFormat) {
        return undefined;
    }
    const date = new Date(context.startDate);
    if (role === 'end_date') {
        date.setUTCDate(date.getUTCDate() + drawn(semanticRules().generationRanges.endDateGapDays, hash));
    }
    if (property.primitiveType === 'string' && textFormat) {
        const iso = date.toISOString();
        const digits = iso.replace(/[-:T]/gu, '').slice(0, 14);
        const text: Readonly<Record<typeof textFormat, string>> = {
            yyyymmdd: digits.slice(0, 8),
            'iso-date': iso.slice(0, 10),
            yyyymmddhhmmss: digits,
            'iso-datetime': iso.slice(0, 19)
        };
        return text[textFormat];
    }
    return instantJson(property, date);
}

/**
 * The time of the row's start, so a time agrees with the row's timestamps, in the field's type or, for a string
 * field, in the fixed-width format its length implies.
 *
 * @param property the field
 * @param context the row's context
 * @returns the time, or undefined for a field that cannot hold one
 */
function timeRoleValue(property: SchemaProperty, context: SemanticRowContext): JsonValue | undefined {
    const [hours, minutes, seconds] = context.startDate.toISOString().slice(11, 19).split(':');
    if (property.primitiveType === 'time') {
        return timeOfDayJson(property.declaredType, `${hours}:${minutes}:${seconds}`);
    }
    const format = stringTimeFormat(property);
    if (format === 'hhmmss') {
        return `${hours}${minutes}${seconds}`;
    }
    return format === 'iso-time' ? `${hours}:${minutes}:${seconds}` : undefined;
}
