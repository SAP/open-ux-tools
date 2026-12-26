import type { SchemaProperty } from '../schema/graph.js';
import { declaredPeriodForm } from './calendar-periods.js';
import { SAP_V2_DISPLAY_FORMAT, SAP_V2_TERM, VOCABULARY_TERM_SUFFIX } from './odata.js';

/**
 * The value facets of a string field beyond its type and length, from the SAP vocabularies: digits only
 * (`Common.IsDigitSequence`, V2 `sap:display-format="NonNegative"`), upper case (`Common.IsUpperCase`,
 * V2 `sap:display-format="UpperCase"`) and a calendar or fiscal period (`Common.IsFiscalYearPeriod`,
 * V2 `sap:semantics="fiscalyearperiod"`).
 *
 * @see https://github.com/SAP/odata-vocabularies/blob/main/vocabularies/Common.md
 * @see https://github.com/SAP/odata-vocabularies/blob/main/docs/v2-annotations.md
 */
export interface StringFacets {
    /** The field holds a sequence of digits. */
    digits: boolean;
    /** The field holds upper-case text. */
    upperCase: boolean;
    /** The form of the date or period the field holds (see `declaredPeriodForm`), when it is long enough for it. */
    period?: string;
}

/** The facets of each field; a parsed field never changes, and its facets are read for every value it may take. */
const facetCache = new WeakMap<SchemaProperty, StringFacets>();

/**
 * The value facets a string field declares, or takes from the fields that draw their values from it.
 *
 * @param property the field
 * @returns its facets; none for a field that is no string
 */
export function stringFacets(property: SchemaProperty): StringFacets {
    const cached = facetCache.get(property);
    if (cached) {
        return cached;
    }
    const facets = Object.freeze(readFacets(property));
    facetCache.set(property, facets);
    return facets;
}

/**
 * Read a field's facets from its annotations and the facets it inherits.
 *
 * @param property the field
 * @returns its facets
 */
function readFacets(property: SchemaProperty): StringFacets {
    const facets: StringFacets = { digits: false, upperCase: false };
    if (property.primitiveType !== 'string') {
        return facets;
    }
    for (const { term, value } of property.annotations) {
        const normalized = term.toLowerCase();
        const format = typeof value === 'string' ? value.toLowerCase() : undefined;
        const enabled = value !== false && value !== 'false';
        if (
            (normalized.endsWith(VOCABULARY_TERM_SUFFIX.isDigitSequence) && enabled) ||
            (normalized === SAP_V2_TERM.displayFormat && format === SAP_V2_DISPLAY_FORMAT.nonNegative)
        ) {
            facets.digits = true;
        }
        if (
            (normalized.endsWith(VOCABULARY_TERM_SUFFIX.isUpperCase) && enabled) ||
            (normalized === SAP_V2_TERM.displayFormat && format === SAP_V2_DISPLAY_FORMAT.upperCase)
        ) {
            facets.upperCase = true;
        }
        facets.period ??= declaredPeriodForm({ term, value });
    }
    facets.digits ||= property.inheritedFacets?.digits === true;
    facets.upperCase ||= property.inheritedFacets?.upperCase === true;
    facets.period ??= property.inheritedFacets?.period;
    if (facets.period !== undefined && property.maxLength !== undefined && property.maxLength < facets.period.length) {
        delete facets.period;
    }
    return facets;
}

/**
 * A string in a field's facet form (upper case for an upper-case field); none for a non-digit string in a digit
 * field or a form longer than the field's maximum length.
 *
 * @param property the field
 * @param value the string
 * @returns the string in the field's form, or undefined when it has none
 */
export function inFacetForm(property: SchemaProperty, value: string): string | undefined {
    const { digits, upperCase } = stringFacets(property);
    if (digits && !/^\d*$/u.test(value)) {
        return undefined;
    }
    const form = upperCase ? value.toUpperCase() : value;
    return property.maxLength !== undefined && Array.from(form).length > property.maxLength ? undefined : form;
}

/**
 * Whether a string already has the form a field's facets give.
 *
 * @param property the field
 * @param value the string
 * @returns true when the value keeps the facets
 */
export function keepsFacets(property: SchemaProperty, value: string): boolean {
    return inFacetForm(property, value) === value;
}
