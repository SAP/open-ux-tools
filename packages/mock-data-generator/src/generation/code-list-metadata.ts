import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import { capCodeList, type CapCodeListKind } from '../semantics/cap-code-lists.js';
import { CODE_LIST_COLUMN, CODE_LIST_DERIVED_COLUMNS } from '../spec/cap-common.js';
import { packagedBanks } from '../semantics/bank-store.js';
import { lazy } from '../lazy.js';
import type { JsonValue, MockDataRow } from '../types.js';
import { VALUE_TIER } from '../types.js';
import { currencyFractionDigits } from './coherence.js';
import { propertyValueIsValid } from './constraints.js';
import { assignmentIsProtected } from './currency-metadata.js';
import { retagValueTier, type ValueTierTally } from './deterministic.js';
import { fitDisplayText } from './value-list-context.js';

// ISO 4217 numeric codes and unit display decimals come from the value-bank store.
const iso4217Numeric: () => ReadonlyMap<string, string> = lazy(
    () =>
        new Map(
            packagedBanks().iso4217Currencies.flatMap(({ code, numeric }) =>
                numeric === undefined ? [] : [[code, numeric] as const]
            )
        )
);
const unitDecimals: () => ReadonlyMap<string, number> = lazy(
    () => new Map(packagedBanks().unitSamples.map(({ code, decimals }) => [code, decimals]))
);
const unitTexts: () => ReadonlyMap<string, string> = lazy(
    () => new Map(packagedBanks().unitSamples.map(({ code, text }) => [code, text]))
);

/**
 * The result of an `Intl` lookup, or undefined when the host's ICU data does not support the locale,
 * currency, time zone or code: `Intl` reports those with a RangeError. Other failures propagate.
 *
 * @param compute the lookup
 * @returns the looked-up value, or undefined for an unsupported input
 */
function unlessUnsupported<T>(compute: () => T): T | undefined {
    try {
        return compute();
    } catch (error) {
        if (error instanceof RangeError) {
            return undefined;
        }
        throw error;
    }
}

/**
 * The display name of a currency, region or language code in a locale.
 *
 * @param locale BCP 47 locale
 * @param type what the code names
 * @param code the code
 * @returns the name, or undefined when the host's ICU data does not know the locale or the code
 */
export function displayName(
    locale: string,
    type: 'currency' | 'region' | 'language',
    code: string
): string | undefined {
    return unlessUnsupported(() => new Intl.DisplayNames(locale, { type, fallback: 'none' }).of(code));
}

/**
 * The narrow currency symbol of a currency code in a locale.
 *
 * @param locale BCP 47 locale
 * @param code ISO 4217 currency code
 * @returns the symbol, or undefined when the host's ICU data does not know the locale or the code
 */
function currencySymbol(locale: string, code: string): string | undefined {
    return unlessUnsupported(
        () =>
            new Intl.NumberFormat(locale, { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' })
                .formatToParts(0)
                .find((part) => part.type === 'currency')?.value
    );
}

/**
 * The long display name of an IANA time zone in a locale.
 *
 * @param locale BCP 47 locale
 * @param code IANA time zone identifier
 * @returns the name, or undefined when the host's ICU data does not know the locale or the zone
 */
function timezoneName(locale: string, code: string): string | undefined {
    return unlessUnsupported(
        () =>
            new Intl.DateTimeFormat(locale, { timeZone: code, timeZoneName: 'long' })
                .formatToParts(new Date(Date.UTC(2026, 0, 15)))
                .find((part) => part.type === 'timeZoneName')?.value
    );
}

/**
 * A value as a canonical BCP 47 locale, with underscores read as hyphens.
 *
 * @param value the candidate locale, such as a row's language code
 * @param fallback the locale to use when the value is empty, not a string or not a valid locale
 * @returns the canonical locale
 */
function localeOf(value: JsonValue | undefined, fallback: string): string {
    if (typeof value !== 'string' || value.length === 0) {
        return fallback;
    }
    const normalized = value.replaceAll('_', '-');
    return unlessUnsupported(() => Intl.getCanonicalLocales(normalized)[0]) ?? fallback;
}

/**
 * The name of a code in a standard code list: from the host's display names for currencies, countries, languages and
 * time zones (the zone code itself when unknown), and from the packaged unit texts for units.
 *
 * @param kind the kind of code list
 * @param locale BCP 47 locale
 * @param code the code
 * @returns the name, or undefined when none is known
 */
function nameFor(kind: CapCodeListKind, locale: string, code: string): string | undefined {
    switch (kind) {
        case 'currency':
            return displayName(locale, 'currency', code);
        case 'country':
            return displayName(locale, 'region', code);
        case 'language':
            return displayName(locale, 'language', code);
        case 'timezone':
            return timezoneName(locale, code) ?? code;
        case 'unit':
            return unitTexts().get(code);
        default:
            return undefined;
    }
}

/**
 * A table entry for a code, ignoring inherited object properties.
 *
 * @param table the table by code
 * @param code the code
 * @returns the entry, or undefined when the table has no own entry for the code
 */
function own<T>(table: Readonly<Record<string, T>>, code: string): T | undefined {
    return Object.hasOwn(table, code) ? table[code] : undefined;
}

/**
 * The number of decimal places of a currency or unit code.
 *
 * @param kind the kind of code list
 * @param code the code
 * @returns the decimals, or undefined when the list kind has none or the code is unknown
 */
function decimalsFor(kind: CapCodeListKind, code: string): number | undefined {
    if (kind === 'currency') {
        return currencyFractionDigits(code);
    }
    return kind === 'unit' ? unitDecimals().get(code) : undefined;
}

/**
 * A number as a value of the field's type: a string for a string field, a number otherwise.
 *
 * @param field the column
 * @param value the number or string to write
 * @returns the column value, or undefined when there is no value
 */
function asColumn(field: SchemaProperty, value: number | string | undefined): JsonValue | undefined {
    if (value === undefined) {
        return undefined;
    }
    return field.primitiveType === 'string' ? String(value) : Number(value);
}

/**
 * The value of a code-list column derived from the row's own code: a name, symbol, minor unit, numeric code, ISO code
 * or external code, depending on the column. Other columns have no derived value.
 *
 * @param kind the kind of code list
 * @param field the column
 * @param locale BCP 47 locale
 * @param code the row's code
 * @returns the column value, or undefined when none is derived
 */
function valueFor(kind: CapCodeListKind, field: SchemaProperty, locale: string, code: string): JsonValue | undefined {
    switch (field.name.toLowerCase()) {
        case CODE_LIST_COLUMN.name:
        case CODE_LIST_COLUMN.descr:
        case CODE_LIST_COLUMN.text:
            // A short text column holds the leading characters of the name, as the backend's does.
            return fitDisplayText(field, nameFor(kind, locale, code));
        case CODE_LIST_COLUMN.symbol:
            return kind === 'currency' ? currencySymbol(locale, code) : undefined;
        case CODE_LIST_COLUMN.minor:
        case CODE_LIST_COLUMN.minorUnit:
        case CODE_LIST_COLUMN.decimalPlaces:
            return asColumn(field, decimalsFor(kind, code));
        case CODE_LIST_COLUMN.numCode:
            return asColumn(field, kind === 'currency' ? iso4217Numeric().get(code) : undefined);
        case CODE_LIST_COLUMN.isoCode:
            // A currency's code is already its ISO 4217 code; a unit's internal code maps to ISO/UN-ECE.
            if (kind === 'unit') {
                return own(packagedBanks().unitIsoCodes, code);
            }
            return kind === 'currency' ? code : undefined;
        case CODE_LIST_COLUMN.externalCode:
            return kind === 'unit' || kind === 'currency' ? code : undefined;
        default:
            return undefined;
    }
}

/**
 * The columns of a code-list entity that are derived from the code and not protected from rewriting.
 *
 * @param graph schema graph
 * @param entity the code-list entity
 * @returns the derivable columns
 */
function codeListFields(graph: SchemaGraph, entity: SchemaEntity): ReadonlyArray<SchemaProperty> {
    return entity.properties.filter(
        (property) =>
            CODE_LIST_DERIVED_COLUMNS.has(property.name.toLowerCase()) &&
            !assignmentIsProtected(graph, entity, property)
    );
}

/**
 * Fill the columns of the standard code lists (CAP `sap.common` and SAP Gateway `SAP__Currencies`,
 * `SAP__UnitsOfMeasure`) from each row's own code, so a row reads coherently. Keys, enumerations, relationship fields
 * and value-list parameters are never rewritten.
 *
 * @param graph schema graph
 * @param resources generated rows by entity set
 * @param valueTiers value-tier tally to retag, when tiers are being tracked
 * @param locale locale for names outside a `_texts` entity
 * @returns rows with code-list columns filled
 */
export function applyCapCodeListMetadata(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    valueTiers?: ValueTierTally,
    locale = 'en'
): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const generated = { ...resources };
    for (const entity of graph.entities) {
        const codeList = capCodeList(entity);
        const rows = resources[entity.entitySetName];
        if (!codeList || !rows) {
            continue;
        }
        const fields = codeListFields(graph, entity);
        const filled = new Set<string>();
        generated[entity.entitySetName] = rows.map((row) => {
            const code = row[codeList.codeProperty];
            if (typeof code !== 'string' || code.length === 0) {
                return row;
            }
            const rowLocale = codeList.texts ? localeOf(row.locale, locale) : locale;
            const updated = { ...row };
            for (const field of fields) {
                const value = valueFor(codeList.kind, field, rowLocale, code);
                if (value !== undefined && propertyValueIsValid(field, value)) {
                    updated[field.name] = value;
                    filled.add(field.name);
                }
            }
            return Object.freeze(updated);
        });
        if (valueTiers) {
            for (const name of filled) {
                retagValueTier(valueTiers, entity.entitySetName, name, VALUE_TIER.recognised);
            }
        }
    }
    return Object.freeze(generated);
}
