import { identifierWords } from '../naming.js';
import type { SchemaProperty } from '../schema/graph.js';
import { stringFacets } from '../spec/facets.js';
import { sha256Uint32 } from '../hash.js';
import { cyclicIndex } from './pass-order.js';
import { semanticRules } from './rule-store.js';

// Words that only say a field is an identifier; they do not name what it identifies.
const IDENTIFIER_WORDS = new Set(['id', 'uuid', 'guid', 'key', 'code', 'no', 'nr', 'num', 'number']);
const CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * Upper-case initials of the words of a technical name, identifier words left out: `SettlementTypeCode`
 * gives `ST`, `TicketID` gives `T`.
 *
 * @param name technical name
 * @param maximum most letters to keep
 * @returns initials, at least one letter
 */
export function nameInitials(name: string, maximum: number): string {
    const words = identifierWords(name, { splitAcronyms: false }).filter((word) => /^\p{L}/u.test(word));
    const meaningful = words.filter((word) => !IDENTIFIER_WORDS.has(word.toLowerCase()));
    const letters = (meaningful.length > 0 ? meaningful : words).map((word) => word[0]?.toUpperCase() ?? '').join('');
    return (letters || 'X').slice(0, Math.max(1, maximum));
}

/**
 * The letters and the number of digits of a code.
 *
 * @param name technical name the letters come from
 * @param maximumLength declared maximum length, if any
 * @param digitsOnly whether the field holds a sequence of digits
 * @returns the letters and the number of digits
 */
function codeForm(
    name: string,
    maximumLength: number | undefined,
    digitsOnly: boolean
): Readonly<{ prefix: string; digits: number }> {
    const length = Math.min(maximumLength ?? 6, 6);
    const prefix = digitsOnly ? '' : nameInitials(name, Math.max(1, Math.min(3, length - 1)));
    return { prefix, digits: Math.max(1, length - prefix.length) };
}

/**
 * A code of at most `maximumLength` characters: name initials and a zero-padded ordinal (`ST001`), one letter or
 * digit for a one-character column, or the padded ordinal alone (`00001`) for a digits-only field.
 *
 * @param name technical name the initials come from
 * @param ordinal 1-based ordinal
 * @param maximumLength declared maximum length, if any
 * @param digitsOnly whether the field holds a sequence of digits
 * @returns the code
 */
export function codeShaped(name: string, ordinal: number, maximumLength?: number, digitsOnly = false): string {
    if (maximumLength !== undefined && maximumLength <= 0) {
        return '';
    }
    if (maximumLength === 1 && !digitsOnly) {
        return CODE_ALPHABET[(ordinal - 1) % CODE_ALPHABET.length] ?? 'A';
    }
    const { prefix, digits } = codeForm(name, maximumLength, digitsOnly);
    return `${prefix}${String(ordinal % 10 ** digits).padStart(digits, '0')}`.slice(0, maximumLength);
}

/** The shortest column that holds a description; ABAP Dictionary short texts have 20 characters. */
const SHORTEST_DESCRIPTION = 20;

/**
 * Whether a column has room for a description. A narrower one holds a code, unless its name or metadata makes it a text.
 *
 * @param property the string field
 * @returns true for a column without a maximum length or with at least the length of a short text
 */
export function fitsDescription(property: SchemaProperty): boolean {
    return (property.maxLength ?? SHORTEST_DESCRIPTION) >= SHORTEST_DESCRIPTION;
}

// A code of one character tells few states apart, so its column holds few values.
const ONE_CHARACTER_CODES = 4;

/**
 * How many different codes a field draws from: no more than its form can write.
 *
 * @param property the string field
 * @returns the number of ordinals
 */
function codeOrdinals(property: SchemaProperty): number {
    if (property.maxLength === 1) {
        return ONE_CHARACTER_CODES;
    }
    const { digits } = codeForm(property.name, property.maxLength, stringFacets(property).digits);
    return Math.min(10 ** digits, semanticRules().typedFloor.codeOrdinals);
}

/**
 * A code in the form of a field, one of `typedFloor.codeOrdinals` drawn by a hash, or of a few when it has one character.
 *
 * @param property the string field
 * @param hash stable per-cell hash
 * @returns the code
 */
export function fieldCode(property: SchemaProperty, hash: number): string {
    const ordinal = (hash % codeOrdinals(property)) + 1;
    return codeShaped(property.name, ordinal, property.maxLength, stringFacets(property).digits);
}

/**
 * The code of the row at a position, in the form of a field: rows take the codes one after another from a start of the
 * field's own, and in another order each time the codes are used up.
 *
 * @param property the string field
 * @param position the row's position, from 0
 * @returns the code
 */
export function numberedCode(property: SchemaProperty, position: number): string {
    const index = cyclicIndex(position, codeOrdinals(property), property.name);
    return fieldCode(property, sha256Uint32(property.name) + index);
}

/**
 * The codes of the rows from a position on (see {@link numberedCode}), without those the set already holds. A field
 * whose codes are used up repeats them.
 *
 * @param property the string field
 * @param first the position of the first row
 * @param count how many rows
 * @param taken the values the set already holds
 * @returns one code per row
 */
export function unusedCodes(
    property: SchemaProperty,
    first: number,
    count: number,
    taken: ReadonlySet<unknown>
): ReadonlyArray<string> {
    const candidates = Array.from({ length: count + taken.size }, (_unused, index) =>
        numberedCode(property, first + index)
    );
    const unused = candidates.filter((code) => !taken.has(code));
    return [...unused, ...candidates].slice(0, count);
}
