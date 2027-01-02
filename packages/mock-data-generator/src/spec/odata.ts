import type { PrimitiveType, SchemaProperty } from '../schema/graph.js';

/**
 * OData protocol and SAP annotation names the generator reads. Each block names its specification.
 * Annotation terms are compared in lower case: a V4 term is matched by its qualified-name suffix
 * (`.<term>`), whatever alias the service declares for its vocabulary namespace.
 */

/**
 * The entity-set prefix SAP Gateway reserves for the protocol sets it adds to every service (code lists, PDF
 * export formats, value helps).
 *
 * @see https://github.com/SAP/odata-vocabularies/blob/main/docs/v4-annotations.md
 */
export const SAP_PROTOCOL_ENTITY_SET_PREFIX = 'SAP__';

/**
 * SAP annotations for OData V2 (namespace `http://www.sap.com/Protocols/SAPData`): the property
 * attributes the parser lifts into annotations, with the term name they get.
 *
 * @see https://github.com/SAP/odata-vocabularies/blob/main/docs/v2-annotations.md
 */
export const SAP_V2_TERM = Object.freeze({
    semantics: 'sap:semantics',
    unit: 'sap:unit',
    text: 'sap:text',
    displayFormat: 'sap:display-format',
    fieldControl: 'sap:field-control'
} as const);

/** The V2 property attributes lifted into annotations, in precedence order, as `[attribute, term]`. */
export const SAP_V2_PROPERTY_ATTRIBUTES: ReadonlyArray<readonly [string, string]> = [
    ['semantics', SAP_V2_TERM.semantics],
    ['unit', SAP_V2_TERM.unit],
    ['text', SAP_V2_TERM.text],
    ['display-format', SAP_V2_TERM.displayFormat],
    ['field-control', SAP_V2_TERM.fieldControl]
];

/** Values of the V2 `sap:display-format` attribute. */
export const SAP_V2_DISPLAY_FORMAT = Object.freeze({
    /** An `Edm.DateTime` that carries a date only. */
    date: 'Date',
    /** A string of digits without sign, compared in lower case. */
    nonNegative: 'nonnegative',
    /** A string held in upper case, compared in lower case. */
    upperCase: 'uppercase'
} as const);

/** The V2 `sap:semantics` value that marks a currency code. */
export const SAP_V2_SEMANTICS_CURRENCY_CODE = 'currency-code';

/**
 * Lower-case qualified-name suffixes of the OData V4 vocabulary terms the generator reads:
 * OASIS `Org.OData.Measures.V1` and `Org.OData.Core.V1`, and SAP `Common`, `Communication`,
 * `CodeList` and `UI` (github.com/SAP/odata-vocabularies, main).
 *
 * @see https://github.com/oasis-tcs/odata-vocabularies
 * @see https://github.com/SAP/odata-vocabularies
 */
export const VOCABULARY_TERM_SUFFIX = Object.freeze({
    /** `Measures.ISOCurrency`. */
    isoCurrency: '.isocurrency',
    /** `Measures.Unit`. */
    unit: '.unit',
    /** `Common.IsCurrency`. */
    isCurrency: '.iscurrency',
    /** `Common.Text`. */
    text: '.text',
    /** `CodeList.ExternalCode`. */
    externalCode: '.externalcode',
    /** `Common.SemanticKey`. */
    semanticKey: '.semantickey',
    /** `Core.AlternateKeys`. */
    alternateKeys: '.alternatekeys',
    /** `Common.ReferentialConstraint`. */
    referentialConstraint: '.referentialconstraint',
    /** `Common.IsDigitSequence`. */
    isDigitSequence: '.isdigitsequence',
    /** `Common.IsUpperCase`. */
    isUpperCase: '.isuppercase',
    /** `Common.ValueList`. */
    valueList: '.valuelist',
    /** `Common.ValueListReferences`. */
    valueListReferences: '.valuelistreferences',
    /** `Common.ValueListWithFixedValues`. */
    valueListWithFixedValues: '.valuelistwithfixedvalues',
    /** `Common.ValueListMapping`. */
    valueListMapping: '.valuelistmapping',
    /** `Common.FieldControl`. */
    fieldControl: '.fieldcontrol',
    /** `Common.DocumentationRef`. */
    documentationRef: '.documentationref',
    /** `UI.DisplayFormat` style terms. */
    displayFormat: '.displayformat',
    /** `CodeList.CurrencyCodes`. */
    currencyCodes: '.currencycodes',
    /** `CodeList.UnitsOfMeasure`. */
    unitsOfMeasure: '.unitsofmeasure',
    /** Currency path terms such as `Measures.ISOCurrency` addressed by their last segment. */
    currency: '.currency'
} as const);

/** `Common.FieldControlType/Optional`: the field is shown and may be edited. */
const FIELD_CONTROL_OPTIONAL = 3;

/**
 * The terms, record properties and V2 attributes whose value decides whether a user interface offers an operation: an
 * action or a create, update or delete. Each comes with the value that offers it; a path in one of them names the field
 * of the row that holds the decision.
 *
 * @see https://github.com/oasis-tcs/odata-vocabularies/blob/main/vocabularies/Org.OData.Capabilities.V1.md
 * @see https://github.com/SAP/odata-vocabularies/blob/main/docs/v2-annotations.md
 */
export const OPERATION_CONTROL_OFFER: ReadonlyMap<string, boolean> = new Map([
    ['OperationAvailable', true],
    ['Insertable', true],
    ['Updatable', true],
    ['Deletable', true],
    ['CreateHidden', false],
    ['UpdateHidden', false],
    ['DeleteHidden', false],
    ['creatable-path', true],
    ['updatable-path', true],
    ['deletable-path', true],
    ['applicable-path', true]
]);

/**
 * The terms whose value decides whether a user interface offers a field, each with the value that offers it.
 *
 * @see https://github.com/SAP/odata-vocabularies/blob/main/vocabularies/Common.md#FieldControl
 */
export const FIELD_CONTROL_OFFER: ReadonlyMap<string, boolean | number> = new Map<string, boolean | number>([
    ['Hidden', false],
    ['FieldControl', FIELD_CONTROL_OPTIONAL]
]);

/**
 * The generator's primitive type of each EDM primitive type it can write inline (OData CSDL XML 4.01 section 4.4,
 * plus V2 `Edm.DateTime` and `Edm.Time`). `Edm.Stream`, `Edm.Duration` and geospatial types have no generatable
 * inline JSON value.
 *
 * @see https://docs.oasis-open.org/odata/odata-csdl-xml/v4.01/odata-csdl-xml-v4.01.html#sec_PrimitiveTypes
 */
export const EDM_PRIMITIVE_TYPES: Readonly<Record<string, PrimitiveType>> = Object.freeze({
    'Edm.String': 'string',
    'Edm.Byte': 'int',
    'Edm.SByte': 'int',
    'Edm.Int16': 'int',
    'Edm.Int32': 'int',
    'Edm.Int64': 'int',
    'Edm.Decimal': 'decimal',
    'Edm.Double': 'decimal',
    'Edm.Single': 'decimal',
    'Edm.Boolean': 'bool',
    'Edm.Guid': 'guid',
    'Edm.Date': 'date',
    'Edm.DateTime': 'datetime',
    'Edm.DateTimeOffset': 'datetimeoffset',
    'Edm.Binary': 'binary',
    'Edm.Time': 'time',
    'Edm.TimeOfDay': 'time'
});

/** Namespace of the OASIS Measures vocabulary, which declares `Unit` and `ISOCurrency`. */
export const MEASURES_VOCABULARY = 'Org.OData.Measures.V1';

/**
 * Whether an annotation is the OData `Measures.Unit` term. A term whose vocabulary the document resolves is
 * judged by that vocabulary whatever its alias; otherwise its qualifier must name the Measures vocabulary. A V2
 * `sap:unit` may name a currency, so it is not one.
 *
 * @param annotation the annotation
 * @param annotation.term its term, as written
 * @param annotation.vocabulary the namespace of the term's vocabulary, when resolved
 * @returns true for `Measures.Unit`
 * @example
 * isMeasuresUnitAnnotation({ term: 'M.Unit', vocabulary: 'Org.OData.Measures.V1' }); // true
 */
export function isMeasuresUnitAnnotation(annotation: Readonly<{ term: string; vocabulary?: string }>): boolean {
    const term = annotation.term.toLowerCase();
    if (!term.endsWith(VOCABULARY_TERM_SUFFIX.unit)) {
        return false;
    }
    return annotation.vocabulary === undefined
        ? term.includes('measures')
        : annotation.vocabulary === MEASURES_VOCABULARY;
}

/**
 * Value ranges of the EDM integer types (OData CSDL 4.01 section 4.4). `Edm.Int64` is bounded by the
 * safe JavaScript integer range, since JSON numbers beyond it lose precision.
 */
export const EDM_INTEGER_BOUNDS: Readonly<
    Record<string, Readonly<{ numericMinimum: number; numericMaximum: number }>>
> = Object.freeze({
    'Edm.Byte': { numericMinimum: 0, numericMaximum: 255 },
    'Edm.SByte': { numericMinimum: -128, numericMaximum: 127 },
    'Edm.Int16': { numericMinimum: -32_768, numericMaximum: 32_767 },
    'Edm.Int32': { numericMinimum: -2_147_483_648, numericMaximum: 2_147_483_647 },
    'Edm.Int64': { numericMinimum: Number.MIN_SAFE_INTEGER, numericMaximum: Number.MAX_SAFE_INTEGER }
});

/** The V2 date-time type that `sap:display-format="Date"` narrows to a date. */
export const EDM_V2_DATETIME = 'Edm.DateTime';

/** The OData V2 time type. Its JSON form is an ISO 8601 duration such as `PT14H05M09S`. */
export const EDM_V2_TIME = 'Edm.Time';

/**
 * Milliseconds since the epoch of an OData date or timestamp. A timestamp without a time zone, as OData V2
 * `Edm.DateTime` writes it, is UTC: `Date.parse` would read it in the host's zone and make the result host-dependent.
 *
 * @param value the date or timestamp
 * @returns milliseconds since the epoch, or NaN when the value is not a date
 * @example
 * utcMilliseconds('2024-03-01T10:00:00'); // Date.UTC(2024, 2, 1, 10), on every host
 */
export function utcMilliseconds(value: string): number {
    const zoneless = value.includes('T') && !/(?:Z|[+-]\d{2}:?\d{2})$/iu.test(value);
    return Date.parse(zoneless ? `${value}Z` : value);
}

/** The timestamp type of OData V4, which V2 also has. Without a declared precision it holds whole seconds. */
const EDM_DATETIMEOFFSET = 'Edm.DateTimeOffset';

/** How many fractional-second digits an instant is written with at most: a JavaScript date holds milliseconds. */
const MILLISECOND_DIGITS = 3;

/**
 * An instant in the JSON form of a date or timestamp field: a date, or a timestamp with the fractional seconds the
 * field declares. The default precision of `Edm.DateTimeOffset` is 0 (OData CSDL XML 4.01, section 7.2.3
 * "Precision"), and CAP serves `cds.DateTime` that way; the UI5 V4 model rejects a fraction there and shows no value.
 * OData V2 `Edm.DateTime` and CAP `cds.Timestamp` keep the milliseconds.
 *
 * @param property the date or timestamp field
 * @param instant the instant
 * @returns the value
 * @example
 * instantJson({ primitiveType: 'datetimeoffset', declaredType: 'Edm.DateTimeOffset' }, new Date(0)); // '1970-01-01T00:00:00Z'
 */
export function instantJson(
    property: Pick<SchemaProperty, 'primitiveType' | 'declaredType' | 'precision'>,
    instant: Date
): string {
    const iso = instant.toISOString();
    if (property.primitiveType === 'date') {
        return iso.slice(0, 10);
    }
    const capDateTime = property.declaredType === undefined && property.primitiveType === 'datetime';
    if (property.declaredType !== EDM_DATETIMEOFFSET && !capDateTime) {
        return iso;
    }
    const digits = Math.min(property.precision ?? 0, MILLISECOND_DIGITS);
    const [seconds, fraction] = iso.slice(0, -1).split('.');
    return digits === 0 ? `${seconds}Z` : `${seconds}.${fraction.slice(0, digits)}Z`;
}

/**
 * A time of day in the JSON form of its declared type. OData V2 `Edm.Time` is an ISO 8601 duration, the only form
 * the UI5 V2 model reads (any other fails the whole read with "Invalid duration value."); OData V4
 * `Edm.TimeOfDay` and CAP `cds.Time` are `HH:MM:SS`.
 *
 * @param declaredType the property's declared type
 * @param timeOfDay the time as `HH:MM:SS`
 * @returns the time in the declared type's form
 * @example
 * timeOfDayJson('Edm.Time', '14:05:09'); // 'PT14H05M09S'
 * timeOfDayJson('Edm.TimeOfDay', '14:05:09'); // '14:05:09'
 */
export function timeOfDayJson(declaredType: string | undefined, timeOfDay: string): string {
    if (declaredType !== EDM_V2_TIME) {
        return timeOfDay;
    }
    const [hours, minutes, seconds] = timeOfDay.split(':');
    return `PT${hours}H${minutes}M${seconds}S`;
}

/**
 * The constant and path expressions of an annotation the parser reads as an inline attribute, in
 * precedence order (OData CSDL XML 4.01, sections 14.4 "Constant Expressions" and 14.5 "Dynamic
 * Expressions").
 *
 * @see https://docs.oasis-open.org/odata/odata-csdl-xml/v4.01/odata-csdl-xml-v4.01.html#sec_ConstantExpression
 */
export const CSDL_INLINE_EXPRESSION_KINDS: ReadonlyArray<string> = [
    'String',
    'Bool',
    'Int',
    'Float',
    'Decimal',
    'Date',
    'DateTimeOffset',
    'TimeOfDay',
    'Guid',
    'Duration',
    'EnumMember',
    'PropertyPath',
    'NavigationPropertyPath',
    'AnnotationPath',
    'Path'
];
