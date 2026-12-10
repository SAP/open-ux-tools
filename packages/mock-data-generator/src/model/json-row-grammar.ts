import type { JsonSeparators, SftGrammarField, SftNumberFormat } from './sft-runtime.js';
import { JSON_NUMBER_START, JSON_SIMPLE_ESCAPES } from '../spec/json.js';

type Phase =
    | 'before-open'
    | 'before-key-or-close'
    | 'in-key'
    | 'after-key'
    | 'before-value'
    | 'in-string-value'
    | 'in-nonstring-value'
    | 'after-value'
    | 'done';

export interface JsonRowGrammarState {
    phase: Phase;
    remaining: ReadonlyArray<SftGrammarField>;
    keyTarget: string;
    keyMatched: number;
    escaped: boolean;
    stringHasAlphanumeric: boolean;
    stringLength: number;
    literalText: string;
    valueKind?: SftGrammarField['valueKind'];
    nullable: boolean;
    maximumStringLength?: number;
    numberFormat?: SftNumberFormat;
    separators: JsonSeparators;
    /** `spaced` separators only: the single space that must follow `:` or `,`. */
    separatorSpace: boolean;
    /** Within this many characters of its maximum, the runtime ends the string instead of starting a word. */
    steerWithin: number;
    /** The field whose key or value is being read. */
    fieldName?: string;
}

interface JsonRowGrammarOptions {
    separators: JsonSeparators;
}

const LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;
const COMPLETE_NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/u;
const EXACT_NUMBER = /^(-?)(\d*)(?:(\.)(\d*))?$/u;

/**
 * Start a grammar state that accepts one JSON row object with the requested fields, in order.
 *
 * @param fields fields the row must contain
 * @param options grammar options
 * @returns the initial grammar state
 */
export function createJsonRowGrammar(
    fields: ReadonlyArray<SftGrammarField>,
    options: JsonRowGrammarOptions
): JsonRowGrammarState {
    return {
        phase: 'before-open',
        remaining: fields,
        keyTarget: '',
        keyMatched: 0,
        escaped: false,
        stringHasAlphanumeric: false,
        stringLength: 0,
        literalText: '',
        nullable: true,
        separators: options.separators,
        separatorSpace: false,
        steerWithin: 0
    };
}

/**
 * Whether the row object has been closed.
 *
 * @param state grammar state
 * @returns true when the grammar reached its final phase
 */
export function grammarComplete(state: JsonRowGrammarState): boolean {
    return state.phase === 'done';
}

/**
 * Whether a character can begin the current field value.
 *
 * @param state grammar state
 * @param character candidate character
 * @returns true when the character opens a value of the field kind, or null for a nullable field
 */
function startAllowed(state: JsonRowGrammarState, character: string): boolean {
    if (state.nullable && character === 'n') {
        return true;
    }
    if (state.valueKind === 'string') {
        return character === '"';
    }
    if (state.valueKind === 'number') {
        return (
            JSON_NUMBER_START.has(character) &&
            (!state.numberFormat || exactNumberPrefixAllowed(state.numberFormat, character))
        );
    }
    return character === 't' || character === 'f';
}

/**
 * Whether text is a prefix of a JSON number.
 *
 * @param text number text so far
 * @returns true when some completion is a valid JSON number
 */
function numberPrefixAllowed(text: string): boolean {
    return (
        text === '-' ||
        /^-?(?:0|[1-9]\d*)$/u.test(text) ||
        /^-?(?:0|[1-9]\d*)\.\d*$/u.test(text) ||
        /^-?(?:0|[1-9]\d*)(?:\.\d+)?[eE][+-]?\d*$/u.test(text)
    );
}

/**
 * Whether a number prefix can still become a value of the format: no exponent or leading zeros, bounded
 * digits, and within the range on the sign's side of zero.
 *
 * @param format type-exact number format
 * @param text number text so far
 * @returns true when some completion is valid
 */
function exactNumberPrefixAllowed(format: SftNumberFormat, text: string): boolean {
    const match = EXACT_NUMBER.exec(text);
    if (!match) {
        return false;
    }
    const [, sign = '', integerDigits = '', point = '', fraction = ''] = match;
    if (sign && format.minimum !== undefined && format.minimum >= 0) {
        return false;
    }
    if (integerDigits.length === 0) {
        return point === '' && sign !== '';
    }
    if (
        (integerDigits.length > 1 && integerDigits.startsWith('0')) ||
        integerDigits.length > format.maxIntegerDigits ||
        (point !== '' &&
            (format.integer || format.maxFractionDigits === 0 || fraction.length > format.maxFractionDigits))
    ) {
        return false;
    }
    const magnitude = Number(integerDigits);
    if (!sign && format.maximum !== undefined && magnitude > format.maximum) {
        return false;
    }
    return !(sign && format.minimum !== undefined && -magnitude < format.minimum);
}

/**
 * Whether text is a complete number of the format within its range.
 *
 * @param format type-exact number format
 * @param text number text so far
 * @returns true when the text is a finished in-range number
 */
function exactNumberComplete(format: SftNumberFormat, text: string): boolean {
    const match = EXACT_NUMBER.exec(text);
    if (!match || !exactNumberPrefixAllowed(format, text)) {
        return false;
    }
    const [, , integerDigits = '', point = '', fraction = ''] = match;
    if (integerDigits.length === 0 || (point !== '' && fraction.length === 0)) {
        return false;
    }
    const value = Number(text);
    return (
        (format.minimum === undefined || value >= format.minimum) &&
        (format.maximum === undefined || value <= format.maximum)
    );
}

/**
 * Whether text is a prefix of a number, boolean or null literal allowed for the field.
 *
 * @param state grammar state
 * @param text literal text so far
 * @returns true when some completion is a valid literal
 */
function literalPrefixAllowed(state: JsonRowGrammarState, text: string): boolean {
    const literals = [...(state.valueKind === 'boolean' ? ['true', 'false'] : []), ...(state.nullable ? ['null'] : [])];
    let number = false;
    if (state.valueKind === 'number') {
        number = state.numberFormat ? exactNumberPrefixAllowed(state.numberFormat, text) : numberPrefixAllowed(text);
    }
    return number || literals.some((literal) => literal.startsWith(text));
}

/**
 * Whether the literal read so far is a finished number, boolean or null allowed for the field.
 *
 * @param state grammar state
 * @returns true when the literal text is complete
 */
function literalComplete(state: JsonRowGrammarState): boolean {
    let number = false;
    if (state.valueKind === 'number') {
        number = state.numberFormat
            ? exactNumberComplete(state.numberFormat, state.literalText)
            : COMPLETE_NUMBER.test(state.literalText);
    }
    return (
        number ||
        (state.valueKind === 'boolean' && ['true', 'false'].includes(state.literalText)) ||
        (state.nullable && state.literalText === 'null')
    );
}

/**
 * Whether a character can extend the current string value, respecting escapes, the length bound and the requirement for a letter or digit.
 *
 * @param state grammar state
 * @param character candidate character
 * @returns true when the string can still end validly after the character
 */
function stringCharacterAllowed(state: JsonRowGrammarState, character: string): boolean {
    if (state.escaped) {
        if (
            !JSON_SIMPLE_ESCAPES.has(character) ||
            (state.maximumStringLength !== undefined && state.stringLength >= state.maximumStringLength)
        ) {
            return false;
        }
        return (
            state.stringHasAlphanumeric ||
            state.maximumStringLength === undefined ||
            state.stringLength + 1 < state.maximumStringLength
        );
    }
    if (character === '"') {
        return state.stringHasAlphanumeric;
    }
    // A value that opens like JSON is a structure echoed into a string, never field content.
    if (state.stringLength === 0 && (character === '[' || character === '{')) {
        return false;
    }
    if (
        (character.codePointAt(0) ?? 0) < 0x20 ||
        (state.maximumStringLength !== undefined && state.stringLength >= state.maximumStringLength)
    ) {
        return false;
    }
    // Canonical output has no \u escapes, so a backslash in the last position cannot supply the letter or
    // digit the string still needs: a dead end.
    return (
        state.stringHasAlphanumeric ||
        LETTER_OR_NUMBER.test(character) ||
        state.maximumStringLength === undefined ||
        state.stringLength + 1 < state.maximumStringLength
    );
}

/**
 * Whether a character is valid next in the current phase.
 *
 * @param state grammar state
 * @param character candidate character
 * @returns true when the character keeps the row completable
 */
function characterAllowed(state: JsonRowGrammarState, character: string): boolean {
    if (state.separatorSpace) {
        return character === ' ';
    }
    switch (state.phase) {
        case 'before-open':
            return character === '{';
        case 'before-key-or-close':
            return state.remaining.length > 0 ? character === '"' : character === '}';
        case 'in-key':
            return character === state.keyTarget[state.keyMatched];
        case 'after-key':
            return character === ':';
        case 'before-value':
            return startAllowed(state, character);
        case 'in-string-value':
            return stringCharacterAllowed(state, character);
        case 'in-nonstring-value':
            return (
                literalPrefixAllowed(state, `${state.literalText}${character}`) ||
                (literalComplete(state) && characterAllowed({ ...state, phase: 'after-value' }, character))
            );
        case 'after-value':
            return (
                (character === ',' && state.remaining.length > 0) || (character === '}' && state.remaining.length === 0)
            );
        case 'done':
            return false;
        default:
            return false;
    }
}

/**
 * Consume one character in the current phase.
 *
 * @param state grammar state
 * @param character character taken from the output
 * @returns the next grammar state
 */
function advanceCharacter(state: JsonRowGrammarState, character: string): JsonRowGrammarState {
    if (state.separatorSpace) {
        return character === ' ' ? { ...state, separatorSpace: false } : state;
    }
    switch (state.phase) {
        case 'before-open':
            return character === '{' ? { ...state, phase: 'before-key-or-close' } : state;
        case 'before-key-or-close':
            return advanceBeforeKeyOrClose(state, character);
        case 'in-key': {
            const keyMatched = state.keyMatched + 1;
            return keyMatched === state.keyTarget.length
                ? { ...state, phase: 'after-key', keyTarget: '', keyMatched: 0 }
                : { ...state, keyMatched };
        }
        case 'after-key':
            return character === ':'
                ? { ...state, phase: 'before-value', separatorSpace: state.separators === 'spaced' }
                : state;
        case 'before-value':
            return advanceBeforeValue(state, character);
        case 'in-string-value':
            return advanceInStringValue(state, character);
        case 'in-nonstring-value':
            return literalPrefixAllowed(state, `${state.literalText}${character}`)
                ? { ...state, literalText: `${state.literalText}${character}` }
                : advanceCharacter({ ...state, phase: 'after-value' }, character);
        case 'after-value':
            return advanceAfterValue(state, character);
        case 'done':
            return state;
        default:
            return state;
    }
}

/**
 * Advance past a character where a key or the closing brace is expected: a quote opens the next field's key.
 *
 * @param state the state before the character
 * @param character the character
 * @returns the state after it
 */
function advanceBeforeKeyOrClose(state: JsonRowGrammarState, character: string): JsonRowGrammarState {
    if (character === '}') {
        return { ...state, phase: 'done' };
    }
    if (character !== '"') {
        return state;
    }
    const [next, ...remaining] = state.remaining;
    if (!next) {
        return state;
    }
    return {
        ...state,
        phase: 'in-key',
        remaining,
        keyTarget: `${next.name}"`,
        keyMatched: 0,
        valueKind: next.valueKind,
        nullable: next.nullable,
        maximumStringLength: next.maxLength,
        numberFormat: next.numberFormat,
        steerWithin: Math.max(0, next.steerWithin ?? 0),
        fieldName: next.name
    };
}

/**
 * Advance past the first character of a value: a quote opens a string, an allowed start opens a literal.
 *
 * @param state the state before the character
 * @param character the character
 * @returns the state after it
 */
function advanceBeforeValue(state: JsonRowGrammarState, character: string): JsonRowGrammarState {
    if (character === '"') {
        return {
            ...state,
            phase: 'in-string-value',
            escaped: false,
            stringHasAlphanumeric: false,
            stringLength: 0
        };
    }
    return startAllowed(state, character) ? { ...state, phase: 'in-nonstring-value', literalText: character } : state;
}

/**
 * Advance past a character inside a string value, tracking escapes, length and whether it holds a letter or digit.
 *
 * @param state the state before the character
 * @param character the character
 * @returns the state after it
 */
function advanceInStringValue(state: JsonRowGrammarState, character: string): JsonRowGrammarState {
    if (state.escaped) {
        return { ...state, escaped: false, stringLength: state.stringLength + 1 };
    }
    if (character === '\\') {
        return { ...state, escaped: true };
    }
    if (character === '"') {
        return { ...state, phase: 'after-value' };
    }
    return {
        ...state,
        stringHasAlphanumeric: state.stringHasAlphanumeric || LETTER_OR_NUMBER.test(character),
        stringLength: state.stringLength + 1
    };
}

/**
 * Advance past a character after a value: a comma expects the next key, a closing brace ends the row.
 *
 * @param state the state before the character
 * @param character the character
 * @returns the state after it
 */
function advanceAfterValue(state: JsonRowGrammarState, character: string): JsonRowGrammarState {
    if (character === ',') {
        return { ...state, phase: 'before-key-or-close', separatorSpace: state.separators === 'spaced' };
    }
    if (character === '}') {
        return { ...state, phase: 'done' };
    }
    return state;
}

const VALUE_PHASES: ReadonlySet<Phase> = new Set(['before-value', 'in-string-value', 'in-nonstring-value']);

/**
 * Whether a token text can follow the state.
 *
 * @param state grammar state before the text
 * @param text token text
 * @param options check options
 * @param options.withinValue a text starting in a value may end it and take the delimiter but not reach the
 *   next key, so a value's tokens do not depend on the field names after it
 * @returns true when the grammar accepts every character
 */
export function textAllowed(
    state: JsonRowGrammarState,
    text: string,
    options: { withinValue?: boolean } = {}
): boolean {
    if (text.length === 0) {
        return false;
    }
    const bounded = options.withinValue === true && VALUE_PHASES.has(state.phase);
    let current = state;
    for (const character of text) {
        if (!characterAllowed(current, character)) {
            return false;
        }
        current = advanceCharacter(current, character);
        if (bounded && (current.phase === 'in-key' || current.phase === 'after-key')) {
            return false;
        }
    }
    return true;
}

/**
 * Consume a text character by character.
 *
 * @param state grammar state
 * @param text text taken from the output
 * @returns the grammar state after the text
 */
export function advanceText(state: JsonRowGrammarState, text: string): JsonRowGrammarState {
    let current = state;
    for (const character of text) {
        current = advanceCharacter(current, character);
    }
    return current;
}

/**
 * The only character the grammar accepts next (key text, punctuation, canonical spaces, a required
 * string's opening quote, the closing brace), or undefined when the model has a choice.
 *
 * @param state grammar state
 * @returns the forced character, if any
 */
function forcedCharacter(state: JsonRowGrammarState): string | undefined {
    if (state.separatorSpace) {
        return ' ';
    }
    switch (state.phase) {
        case 'before-open':
            return '{';
        case 'before-key-or-close':
            return state.remaining.length > 0 ? '"' : '}';
        case 'in-key':
            return state.keyTarget[state.keyMatched];
        case 'after-key':
            return ':';
        case 'before-value':
            return state.valueKind === 'string' && !state.nullable ? '"' : undefined;
        case 'after-value':
            return state.remaining.length > 0 ? ',' : '}';
        default:
            return undefined;
    }
}

/**
 * Text the grammar forces from this state on, up to the next point where the model chooses.
 *
 * @param state grammar state
 * @returns forced text, empty when the next character is the model's choice or the row is complete
 */
export function forcedText(state: JsonRowGrammarState): string {
    let text = '';
    let current = state;
    while (current.phase !== 'done') {
        const character = forcedCharacter(current);
        if (character === undefined) {
            break;
        }
        text += character;
        current = advanceCharacter(current, character);
    }
    return text;
}

/**
 * Whether a string is close enough to its maximum length that a new word should end it instead.
 *
 * @param state grammar state
 * @returns true inside the steering window of a string that already has content
 */
export function withinSteeringWindow(state: JsonRowGrammarState): boolean {
    return (
        state.phase === 'in-string-value' &&
        state.steerWithin > 0 &&
        state.stringHasAlphanumeric &&
        !state.escaped &&
        state.maximumStringLength !== undefined &&
        state.maximumStringLength - state.stringLength <= state.steerWithin
    );
}

/**
 * A key for the tokens a value state can sample; under `withinValue` checks it omits field names, so
 * resources with different fields share entries.
 *
 * @param state grammar state in a value phase
 * @param maximumTokenLength longest token text; a string capacity at or above it is equivalent
 * @returns cache key
 */
export function valueStateKey(state: JsonRowGrammarState, maximumTokenLength: number): string {
    const inString = state.phase === 'in-string-value';
    let capacity: number | undefined;
    if (state.maximumStringLength !== undefined) {
        const remainingCapacity = state.maximumStringLength - (inString ? state.stringLength : 0);
        // A token cannot reach the length limit or the steering window from this far away.
        capacity = remainingCapacity >= maximumTokenLength + state.steerWithin ? -1 : remainingCapacity;
    }
    return JSON.stringify([
        state.phase,
        state.valueKind,
        state.nullable,
        capacity,
        inString && state.escaped,
        inString && state.stringHasAlphanumeric,
        // An empty string refuses a first character that opens like JSON.
        inString && state.stringLength === 0,
        state.phase === 'in-nonstring-value' ? state.literalText : '',
        state.valueKind === 'number' ? (state.numberFormat ?? null) : null,
        state.separators,
        state.separatorSpace,
        state.steerWithin,
        state.remaining.length > 0
    ]);
}
