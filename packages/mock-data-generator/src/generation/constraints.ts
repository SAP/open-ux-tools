import type { JsonValue } from '../types.js';
import type { SchemaProperty } from '../schema/graph.js';
import { EDM_V2_TIME } from '../spec/odata.js';

/**
 * The number of decimal places of a number, read from its shortest decimal or exponent notation.
 *
 * @param value the number
 * @returns the count of digits after the decimal point
 */
function decimalPlaces(value: number): number {
    const text = value.toString().toLowerCase();
    if (text.includes('e')) {
        const [coefficient, exponentText] = text.split('e');
        const exponent = Number(exponentText);
        const fraction = coefficient?.split('.')[1]?.length ?? 0;
        return Math.max(0, fraction - exponent);
    }
    return text.split('.')[1]?.length ?? 0;
}

/**
 * Whether a `YYYY-MM-DD` string names a real calendar date; month and day overflows (`2025-02-30`) are rejected.
 *
 * @param value the candidate date
 * @returns true for an existing calendar date
 */
function calendarDateIsValid(value: string): boolean {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) {
        return false;
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const parsed = new Date(0);
    parsed.setUTCHours(0, 0, 0, 0);
    parsed.setUTCFullYear(year, month - 1, day);
    return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

/** The shape of an ISO 8601 date-time: date, time of day with optional fraction, and optional offset. */
const DATE_TIME_SHAPE = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2}(?:\.\d+)?)(Z|[+-]\d{2}:\d{2})?$/;
/** A time of day from `00:00:00` to `23:59:59`, with an optional fraction of a second. */
const TIME_OF_DAY = /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?$/;
/** An OData V2 Edm.Time within one day, `PT14H05M09S`; at least one component, as ISO 8601 requires. */
const V2_TIME_OF_DAY = /^PT(?=\d)(?:(?:[01]?\d|2[0-3])H)?(?:[0-5]?\dM)?(?:[0-5]?\d(?:\.\d+)?S)?$/;
/** A UTC offset: `Z`, or from `-14:00` to `+14:00` with minutes up to 59 below 14 hours. */
const UTC_OFFSET = /^(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))$/;

/**
 * Whether a string is an ISO 8601 date-time with a real calendar date, a valid time of day and, when present or
 * required, a valid UTC offset.
 *
 * @param value the candidate date-time
 * @param requireOffset whether a UTC offset must be present
 * @returns true for a valid date-time
 */
function dateTimeIsValid(value: string, requireOffset: boolean): boolean {
    const match = DATE_TIME_SHAPE.exec(value);
    if (match === null) {
        return false;
    }
    const [, date, time, offset] = match;
    return (
        TIME_OF_DAY.test(time) &&
        (offset === undefined ? !requireOffset : UTC_OFFSET.test(offset)) &&
        calendarDateIsValid(date) &&
        !Number.isNaN(Date.parse(value))
    );
}

/**
 * Whether a value is a safe integer within the field's numeric bounds.
 *
 * @param property the field
 * @param value the candidate value
 * @returns true for a valid integer
 */
function integerIsValid(property: SchemaProperty, value: unknown): boolean {
    return (
        typeof value === 'number' &&
        Number.isSafeInteger(value) &&
        (property.numericMinimum === undefined || value >= property.numericMinimum) &&
        (property.numericMaximum === undefined || value <= property.numericMaximum)
    );
}

/**
 * Whether a value is a finite number within the field's scale and precision.
 *
 * @param property the field
 * @param value the candidate value
 * @returns true for a valid decimal
 */
function decimalIsValid(property: SchemaProperty, value: unknown): boolean {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return false;
    }
    if (property.scale !== undefined && decimalPlaces(value) > property.scale) {
        return false;
    }
    if (property.precision === undefined) {
        return true;
    }
    // The integer digits are what the precision leaves after the scale; a scale above the precision leaves none.
    return Math.abs(value) < 10 ** Math.max(0, property.precision - (property.scale ?? 0));
}

/**
 * Shared structural constraint check used for deterministic and learned candidates.
 *
 * @param property the field
 * @param value the candidate value
 * @returns true when the value satisfies the field's type and facets
 */
export function propertyValueIsValid(property: SchemaProperty, value: unknown): value is JsonValue {
    if (value === null) {
        return property.nullable;
    }
    // `includes` is typed by the array's element type; any other value is simply not found.
    if (property.enumValues && !property.enumValues.includes(value as string | number | boolean)) {
        return false;
    }
    switch (property.primitiveType) {
        case 'int':
            return integerIsValid(property, value);
        case 'decimal':
            return decimalIsValid(property, value);
        case 'bool':
            return typeof value === 'boolean';
        case 'string':
            return (
                typeof value === 'string' &&
                (property.maxLength === undefined || Array.from(value).length <= property.maxLength)
            );
        case 'binary':
            // Base64 text; OData declares a binary MaxLength in bytes, before encoding.
            return (
                typeof value === 'string' &&
                (property.maxLength === undefined || Buffer.from(value, 'base64').length <= property.maxLength)
            );
        case 'guid':
            return typeof value === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value);
        case 'date':
            return typeof value === 'string' && calendarDateIsValid(value);
        case 'datetime':
            return typeof value === 'string' && dateTimeIsValid(value, false);
        case 'datetimeoffset':
            return typeof value === 'string' && dateTimeIsValid(value, true);
        case 'time':
            if (property.declaredType === EDM_V2_TIME) {
                // OData V2 Edm.Time as a time of day: an ISO 8601 duration within one day, the form the V2 model reads.
                return typeof value === 'string' && V2_TIME_OF_DAY.test(value);
            }
            // OData CSDL 4.01 Edm.TimeOfDay: hh:mm:ss with up to 12 fractional-second digits.
            return typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,12})?$/.test(value);
        default:
            return false;
    }
}
