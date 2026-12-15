import type { JsonValue, SftFieldRequest, SftGenerationInput, SftGenerationOutput, SftGenerator } from '../types.js';
import { rememberLatest } from './bounded-entries.js';
import {
    DEFAULT_COMPLETION_STORE_ENTRIES,
    DEFAULT_SFT_ENTITY_TIMEOUT_MS,
    DEFAULT_SFT_FIELDS_PER_CALL,
    MAX_SFT_GUIDANCE_LENGTH,
    MAX_SFT_PROMPT_ENUM_VALUES,
    SFT_BATCH_ROWS
} from '../limits.js';
import { sha256, sha256Uint32 } from '../hash.js';
import { errnoCode, errorMessage, isRecord } from '../guards.js';
import { assertKeys, nonEmptyString, objectRecord } from '../semantics/strict-json.js';

type JsonValueKind = 'string' | 'number' | 'boolean';

export interface SftGrammarField {
    name: string;
    valueKind: JsonValueKind;
    nullable: boolean;
    maxLength?: number;
    /** Type-exact number format: no exponent, bounded digits and range; any JSON number when absent. */
    numberFormat?: SftNumberFormat;
    /** Within this many characters of `maxLength` the string may finish its word but not start one; 0 disables. */
    steerWithin?: number;
}

export interface SftNumberFormat {
    integer: boolean;
    /** Digits before the decimal point. */
    maxIntegerDigits: number;
    /** Digits after the decimal point; 0 for integers. */
    maxFractionDigits: number;
    minimum?: number;
    maximum?: number;
}

/**
 * JSON punctuation the runtime enforces outside strings: `compact` (`{"A":"x","B":1}`) or `spaced`
 * (`{"A": "x", "B": 1}`, the separators of the training rows).
 */
export type JsonSeparators = 'compact' | 'spaced';

export interface ConstrainedTextGenerationInput {
    prompt: string;
    grammar: ReadonlyArray<SftGrammarField>;
    seed: number;
    temperature: number;
    topP: number;
    repetitionPenalty: number;
    /** Token bound of the completion, derived from the grammar. */
    maxNewTokens: number;
    /** JSON punctuation enforced outside strings. */
    separators: JsonSeparators;
}

export interface ConstrainedTextGenerator {
    /** Generate one completion of the prompt under the grammar. */
    generate(input: ConstrainedTextGenerationInput, signal: AbortSignal): Promise<string>;
    /**
     * One completion of the same prompt per seed, decoded together. A row not completed within
     * `maxNewTokens` or before abort is undefined; cancellation returns completed rows instead of throwing.
     */
    generateBatch?(
        input: ConstrainedTextGenerationInput,
        seeds: ReadonlyArray<number>,
        signal: AbortSignal
    ): Promise<ReadonlyArray<string | undefined>>;
    /** Release the native resources of the generator. */
    dispose?(): Promise<void> | void;
}

export interface SamplingOptions {
    temperature: number;
    topP: number;
    repetitionPenalty: number;
}

/**
 * The prompt texts of prompt contract 1, from the SHA-256-pinned `generation-config.json`; the user-prompt
 * skeleton around them is in {@link renderRowPrompt}.
 */
export interface SftPromptTemplate {
    /** Text of the system turn. */
    readonly systemPrompt: string;
    /** Example row shown to the model; its first entries, in order, are rendered. */
    readonly exampleRow: Readonly<Record<string, string | number>>;
    /** ChatML turn markers of the tokenizer. */
    readonly chatMarkers: Readonly<{ turnStart: string; turnEnd: string }>;
}

const PROMPT_TEMPLATE_KEYS: ReadonlySet<string> = new Set(['systemPrompt', 'exampleRow', 'chatMarkers']);
const CHAT_MARKER_KEYS: ReadonlySet<string> = new Set(['turnStart', 'turnEnd']);

/**
 * Strictly validate the prompt template of a `generation-config.json`, so a defective artifact fails to load
 * instead of changing the prompt. Integer-like example keys are rejected because objects do not keep their order.
 *
 * @param value the `promptTemplate` value of the parsed config
 * @returns the frozen template
 * @throws {TypeError} naming the first invalid entry
 */
export function parseSftPromptTemplate(value: unknown): SftPromptTemplate {
    const input = objectRecord(value, 'SFT promptTemplate');
    assertKeys(input, PROMPT_TEMPLATE_KEYS, 'SFT promptTemplate');
    const exampleInput = objectRecord(input.exampleRow, 'SFT promptTemplate.exampleRow');
    const entries = Object.entries(exampleInput);
    if (entries.length === 0) {
        throw new TypeError('SFT promptTemplate.exampleRow must not be empty');
    }
    for (const [key, entry] of entries) {
        if (key.length === 0 || /^\d+$/u.test(key)) {
            throw new TypeError('SFT promptTemplate.exampleRow keys must be non-numeric names');
        }
        if (typeof entry !== 'string' && (typeof entry !== 'number' || !Number.isFinite(entry))) {
            throw new TypeError(`SFT promptTemplate.exampleRow.${key} must be a string or a finite number`);
        }
    }
    const markers = objectRecord(input.chatMarkers, 'SFT promptTemplate.chatMarkers');
    assertKeys(markers, CHAT_MARKER_KEYS, 'SFT promptTemplate.chatMarkers');
    return Object.freeze({
        systemPrompt: nonEmptyString(input.systemPrompt, 'SFT promptTemplate.systemPrompt'),
        // Every value was checked to be a string or a finite number above.
        exampleRow: Object.freeze({ ...exampleInput }) as Readonly<Record<string, string | number>>,
        chatMarkers: Object.freeze({
            turnStart: nonEmptyString(markers.turnStart, 'SFT promptTemplate.chatMarkers.turnStart'),
            turnEnd: nonEmptyString(markers.turnEnd, 'SFT promptTemplate.chatMarkers.turnEnd')
        })
    });
}

interface CreateRowGeneratorOptions {
    fingerprint: string;
    textGenerator: ConstrainedTextGenerator;
    sampling: SamplingOptions;
    /** The prompt texts of the model contract, from the artifact's `generation-config.json`. */
    promptTemplate: SftPromptTemplate;
    budgetMs?: number;
    /** Fields per model call; `DEFAULT_SFT_FIELDS_PER_CALL` when absent. */
    maxFieldsPerPrompt?: number;
    /** Punctuation outside strings; `spaced` when absent. */
    separators?: JsonSeparators;
    /** Completed answers by request, so an identical request skips the model; none are kept when absent. */
    completionStore?: SftCompletionStore;
}

/** Completed model answers keyed by a hash of everything that determines them. */
export interface SftCompletionStore {
    /** Read the completion kept under a key. */
    get(key: string): string | undefined;
    /** Keep a completion under its key. */
    set(key: string, completion: string): void;
}

/**
 * A bounded in-memory completion store; the oldest entries leave first.
 *
 * @param maximumEntries entries kept
 * @returns the store
 */
export function createMemoryCompletionStore(maximumEntries = DEFAULT_COMPLETION_STORE_ENTRIES): SftCompletionStore {
    const entries = new Map<string, string>();
    return Object.freeze({
        get: (key: string) => entries.get(key),
        set: (key: string, completion: string) => rememberLatest(entries, key, completion, maximumEntries)
    });
}

const PROCESS_COMPLETION_STORE = createMemoryCompletionStore();

/**
 * The completion store shared by this process's generators, so a regeneration spends its budget on new requests.
 *
 * @returns the process-wide store
 */
export function processCompletionStore(): SftCompletionStore {
    return PROCESS_COMPLETION_STORE;
}

/**
 * Runtime contract 2: runtime-fed separators, type-exact numbers, length steering, coupled fields in one call,
 * rows sharing a prompt decoded together, and rows returned with the fields that completed.
 */
// Steering window: a third of the maximum length, clamped to 2..12 characters.
const MAXIMUM_STEERING_CHARACTERS = 12;
const MINIMUM_STEERING_CHARACTERS = 2;
const DEFAULT_DECIMAL_INTEGER_DIGITS = 15;
const DEFAULT_DECIMAL_FRACTION_DIGITS = 6;
const MAXIMUM_SAFE_INTEGER_DIGITS = 15;

/**
 * A metadata text as the prompt carries it: at most `MAX_SFT_GUIDANCE_LENGTH` characters.
 *
 * @param text the label or description
 * @returns the text, cut at the bound
 */
function boundedGuidance(text: string): string {
    const characters = Array.from(text);
    return characters.length <= MAX_SFT_GUIDANCE_LENGTH ? text : characters.slice(0, MAX_SFT_GUIDANCE_LENGTH).join('');
}

/**
 * Describe a field and its constraints for the prompt.
 *
 * @param field requested field
 * @returns one line with the name, type and constraints
 */
function fieldDescription(field: SftFieldRequest): string {
    const parts = [`${field.name}: ${field.primitiveType}`];
    if (field.isKey) {
        parts.push('[PRIMARY KEY]');
    }
    if (!field.nullable) {
        parts.push('[required]');
    }
    const declaredMaxLength = field.declaredMaxLength ?? field.maxLength;
    if (declaredMaxLength !== undefined) {
        parts.push(`maxLength=${declaredMaxLength}`);
    }
    if (field.precision !== undefined) {
        parts.push(`precision=${field.precision}`);
    }
    if (field.scale !== undefined) {
        parts.push(`scale=${field.scale}`);
    }
    if (field.label) {
        parts.push(`label=${JSON.stringify(boundedGuidance(field.label))}`);
    }
    if (field.semanticRole && field.semanticRole !== 'unknown') {
        parts.push(`semantics=${field.semanticRole}`);
    }
    if (field.description && field.description !== field.name) {
        parts.push(`guidance=${JSON.stringify(boundedGuidance(field.description))}`);
    }
    if (field.allowedDomain?.length) {
        parts.push(`enum=${JSON.stringify(field.allowedDomain.slice(0, MAX_SFT_PROMPT_ENUM_VALUES))}`);
    }
    if (field.currencyOrUnitField) {
        parts.push(`currency/unit-code-field=${field.currencyOrUnitField}`);
    }
    for (const target of field.valueHelpTargets ?? []) {
        parts.push(`value-help-target=${target}`);
    }
    for (const target of field.foreignKeyTargets ?? []) {
        parts.push(`FK-target=${target}`);
    }
    for (const source of field.referencedBy ?? []) {
        parts.push(`referenced-by=${source}`);
    }
    return parts.join(', ');
}

/**
 * Render the row-completion prompt (prompt contract 1) the SFT model was trained on.
 *
 * @param template the prompt texts of the model contract
 * @param input generation request; only the entity name and the fields are rendered
 * @returns the ChatML prompt
 */
export function renderRowPrompt(
    template: SftPromptTemplate,
    input: Pick<SftGenerationInput, 'entityName' | 'fields'>
): string {
    const names = input.fields.map(({ name }) => name);
    const example = Object.fromEntries(Object.entries(template.exampleRow).slice(0, Math.min(5, names.length)));
    const entityName = input.entityName.replace(/Type$/, '');
    const userPrompt =
        `Entity: ${entityName}\n` +
        'Generate 1 realistic row for this service entity.\n' +
        'Fields:\n' +
        input.fields.map((field) => `- ${fieldDescription(field)}`).join('\n') +
        '\n\nExample of the kind of concrete, filled-in values expected (different entity, ' +
        'shown only to demonstrate the JSON shape and level of detail):\n' +
        `${JSON.stringify(example)}\n\n` +
        'Now return a JSON array of exactly 1 filled-in objects (no "..." placeholders, ' +
        `no comments) with keys: ${names.join(', ')}`;
    const { turnStart, turnEnd } = template.chatMarkers;
    return (
        `${turnStart}system\n${template.systemPrompt}${turnEnd}\n` +
        `${turnStart}user\n${userPrompt}${turnEnd}\n` +
        `${turnStart}assistant\n`
    );
}

/**
 * The type-exact number format of an integer or decimal field.
 *
 * @param field requested field
 * @returns number format, or undefined for non-numeric fields
 */
export function numberFormatOf(field: SftFieldRequest): SftNumberFormat | undefined {
    if (field.primitiveType === 'int') {
        const bound = Math.max(Math.abs(field.minimum ?? 0), Math.abs(field.maximum ?? 0));
        return Object.freeze({
            integer: true,
            maxIntegerDigits:
                bound > 0
                    ? Math.min(MAXIMUM_SAFE_INTEGER_DIGITS, String(Math.trunc(bound)).length)
                    : MAXIMUM_SAFE_INTEGER_DIGITS,
            maxFractionDigits: 0,
            ...(field.minimum === undefined ? {} : { minimum: field.minimum }),
            ...(field.maximum === undefined ? {} : { maximum: field.maximum })
        });
    }
    if (field.primitiveType !== 'decimal') {
        return undefined;
    }
    const scale = field.scale ?? DEFAULT_DECIMAL_FRACTION_DIGITS;
    const integerDigits =
        field.precision === undefined ? DEFAULT_DECIMAL_INTEGER_DIGITS : field.precision - (field.scale ?? 0);
    if (integerDigits <= 0) {
        // Every digit is a fraction digit: the integer part is 0.
        return Object.freeze({
            integer: false,
            maxIntegerDigits: 1,
            maxFractionDigits: scale,
            maximum: 1 - 10 ** -Math.max(1, scale)
        });
    }
    return Object.freeze({
        integer: false,
        maxIntegerDigits: Math.min(MAXIMUM_SAFE_INTEGER_DIGITS, integerDigits),
        maxFractionDigits: scale
    });
}

/**
 * The grammar of one call's fields: type-exact numbers, length steering and no null values.
 *
 * @param fields requested fields, in prompt order
 * @returns grammar fields
 */
export function grammarFields(fields: ReadonlyArray<SftFieldRequest>): ReadonlyArray<SftGrammarField> {
    return Object.freeze(
        fields.map((field) => {
            const numberFormat = numberFormatOf(field);
            const steerWithin =
                field.maxLength !== undefined
                    ? Math.min(
                          MAXIMUM_STEERING_CHARACTERS,
                          Math.max(MINIMUM_STEERING_CHARACTERS, Math.floor(field.maxLength / 3))
                      )
                    : 0;
            return Object.freeze({
                name: field.name,
                valueKind: valueKind(field),
                // A null would publish an empty cell where the typed floor already has a value.
                nullable: false,
                ...(field.maxLength === undefined ? {} : { maxLength: field.maxLength }),
                ...(numberFormat ? { numberFormat } : {}),
                ...(steerWithin > 0 ? { steerWithin } : {})
            });
        })
    );
}

/**
 * An upper bound on a completion's tokens: the longest text the grammar admits, since every token has at least
 * one character. Escapes count two characters.
 *
 * @param grammar the call's grammar fields
 * @returns token bound
 */
export function grammarTokenBound(grammar: ReadonlyArray<SftGrammarField>): number {
    let characters = 2;
    for (const field of grammar) {
        // `"Name": ` plus `, ` between fields.
        characters += field.name.length + 6;
        if (field.valueKind === 'string') {
            characters += 2 + 2 * (field.maxLength ?? 80);
        } else if (field.numberFormat) {
            characters += 2 + field.numberFormat.maxIntegerDigits + field.numberFormat.maxFractionDigits;
        } else {
            characters += 24;
        }
    }
    return characters;
}

/**
 * Map a field primitive type to the JSON value kind the grammar enforces.
 *
 * @param field requested field
 * @returns number for int and decimal, boolean for bool, string otherwise
 */
function valueKind(field: SftFieldRequest): JsonValueKind {
    if (field.primitiveType === 'int' || field.primitiveType === 'decimal') {
        return 'number';
    }
    if (field.primitiveType === 'bool') {
        return 'boolean';
    }
    return 'string';
}

/**
 * Derive the seed of one row of one call from the request seed.
 *
 * @param seed request seed
 * @param entityName entity the row belongs to
 * @param rowIndex index of the row
 * @param chunkKey identifies the field chunk of the call
 * @returns a 32-bit seed
 */
function rowSeed(seed: number, entityName: string, rowIndex: number, chunkKey: string): number {
    return sha256Uint32(`${seed}:${entityName}:${rowIndex}:${chunkKey}`);
}

/**
 * Split fields into calls of at most `maximum` fields in order, keeping each coupled group in one call
 * (a larger group is a call of its own).
 *
 * @param fields requested fields
 * @param maximum fields per call
 * @param groups coupled field names
 * @returns calls, each a list of fields
 */
export function chunkFields(
    fields: ReadonlyArray<SftFieldRequest>,
    maximum: number,
    groups: ReadonlyArray<ReadonlyArray<string>> = []
): ReadonlyArray<ReadonlyArray<SftFieldRequest>> {
    const groupOf = new Map<string, number>();
    groups.forEach((group, index) => group.forEach((name) => groupOf.set(name, index)));
    const units: SftFieldRequest[][] = [];
    const emitted = new Set<number>();
    for (const field of fields) {
        const group = groupOf.get(field.name);
        if (group === undefined) {
            units.push([field]);
        } else if (!emitted.has(group)) {
            emitted.add(group);
            units.push(fields.filter(({ name }) => groupOf.get(name) === group));
        }
    }
    const chunks: ReadonlyArray<SftFieldRequest>[] = [];
    let current: SftFieldRequest[] = [];
    for (const unit of units) {
        if (current.length > 0 && current.length + unit.length > maximum) {
            chunks.push(Object.freeze(current));
            current = [];
        }
        current.push(...unit);
    }
    if (current.length > 0) {
        chunks.push(Object.freeze(current));
    }
    return Object.freeze(chunks);
}

/**
 * Parse the first JSON object in a completion.
 *
 * @param text completion text
 * @returns the parsed row
 * @throws {TypeError} when there is no complete object or it is not a record
 * @throws {SyntaxError} when the object is not valid JSON
 */
function firstJsonObject(text: string): Record<string, JsonValue> {
    const start = text.indexOf('{');
    if (start < 0) {
        throw new TypeError('SFT completion does not contain a JSON object');
    }
    const end = objectEnd(text, start);
    if (end < 0) {
        throw new TypeError('SFT completion contains an unterminated JSON object');
    }
    const parsed: unknown = JSON.parse(text.slice(start, end + 1));
    if (!isRecord(parsed)) {
        throw new TypeError('SFT completion row must be an object');
    }
    // JSON.parse yields only JSON values, so every field of the parsed object is a JsonValue.
    return parsed as Record<string, JsonValue>;
}

/**
 * The offset of the brace that closes the JSON object opening at an offset, skipping braces inside strings.
 *
 * @param text the completion text
 * @param start the offset of the opening brace
 * @returns the offset of the closing brace, or -1 when the object is not terminated
 */
function objectEnd(text: string, start: number): number {
    let depth = 0;
    let quoted = false;
    let escaped = false;
    for (let index = start; index < text.length; index += 1) {
        const character = text[index];
        if (escaped) {
            escaped = false;
        } else if (quoted) {
            escaped = character === '\\';
            quoted = character !== '"';
        } else if (character === '"') {
            quoted = true;
        } else if (character === '{') {
            depth += 1;
        } else if (character === '}') {
            depth -= 1;
            if (depth === 0) {
                return index;
            }
        }
    }
    return -1;
}

/**
 * Join a caller's cancellation with a time budget.
 *
 * @param parent caller cancellation
 * @param budgetMs milliseconds after which the signal aborts
 * @returns the joined signal and a disposer that clears the timer and the parent listener
 */
function abortContext(
    parent: AbortSignal,
    budgetMs: number
): {
    signal: AbortSignal;
    /** Clear the budget timer and detach from the parent signal. */
    dispose(): void;
} {
    const controller = new AbortController();
    const abortFromParent = (): void => controller.abort(parent.reason);
    parent.addEventListener('abort', abortFromParent, { once: true });
    if (parent.aborted) {
        abortFromParent();
    }
    const timer = setTimeout(() => controller.abort(new Error('SFT generation timed out')), budgetMs);
    timer.unref();
    return {
        signal: controller.signal,
        dispose: (): void => {
            clearTimeout(timer);
            parent.removeEventListener('abort', abortFromParent);
        }
    };
}

/**
 * Reject as soon as a signal aborts, otherwise settle with the operation.
 *
 * @param operation operation to await
 * @param signal cancellation to honour
 * @returns the operation result
 * @throws {unknown} the abort reason when the signal is aborted
 */
async function abortable<T>(operation: Promise<T>, signal: AbortSignal): Promise<T> {
    if (signal.aborted) {
        // An async function turns the throw into a rejection, as callers expect.
        throw signal.reason;
    }
    return new Promise<T>((resolve, reject) => {
        const abort = (): void => reject(signal.reason);
        signal.addEventListener('abort', abort, { once: true });
        operation
            .then(resolve, reject)
            .finally(() => signal.removeEventListener('abort', abort))
            .catch(reject);
    });
}

/**
 * Whether an error means the model produced no complete row, as opposed to a failure of the runtime.
 *
 * @param error error thrown while generating or parsing a completion
 * @param signal cancellation of the call
 * @returns true for an incomplete-completion error while the call is still live
 */
function isIncompleteCompletion(error: unknown, signal: AbortSignal): boolean {
    if (signal.aborted || !(error instanceof Error)) {
        return false;
    }
    return (
        error instanceof SyntaxError ||
        error.message.startsWith('SFT completion ') ||
        error.message === 'SFT generation ended before completing its JSON object'
    );
}

/** The settings of a row generator, resolved once when it is created. */
interface RowGeneratorSettings {
    options: CreateRowGeneratorOptions;
    /** Budget of one call in milliseconds. */
    budgetMs: number;
    separators: JsonSeparators;
    maxFieldsPerPrompt: number;
}

/** One `generate` call of a row generator: its request, its cancellation and what it has produced. */
interface RowGenerationCall {
    options: CreateRowGeneratorOptions;
    separators: JsonSeparators;
    input: SftGenerationInput;
    /** The caller's cancellation. */
    signal: AbortSignal;
    /** The caller's cancellation joined with the call's budget. */
    context: {
        signal: AbortSignal;
        /** Clear the budget timer and detach from the caller signal. */
        dispose(): void;
    };
    /** Fields completed so far, one record per row. */
    rows: Array<Record<string, JsonValue>>;
    /** Model answers requested, stored ones included. */
    attempts: number;
    /** Answers that parsed against the requested grammar. */
    parsedResponses: number;
}

/**
 * The key of a completed answer: a hash of everything that determines it.
 *
 * @param fingerprint the model fingerprint
 * @param request the constrained generation request
 * @param seed the row's seed
 * @returns the hexadecimal key
 */
function completionKey(fingerprint: string, request: ConstrainedTextGenerationInput, seed: number): string {
    return sha256(
        JSON.stringify([
            fingerprint,
            request.prompt,
            request.grammar,
            request.temperature,
            request.topP,
            request.repetitionPenalty,
            request.maxNewTokens,
            request.separators,
            seed
        ])
    );
}

/**
 * The constrained request for some fields of a row; the prompt is shared by every row of a call.
 *
 * @param call the generation call
 * @param fields the fields to generate
 * @param seed the row's seed
 * @returns the frozen request
 */
function rowGenerationInput(
    call: RowGenerationCall,
    fields: ReadonlyArray<SftFieldRequest>,
    seed: number
): ConstrainedTextGenerationInput {
    const prompt = renderRowPrompt(call.options.promptTemplate, { entityName: call.input.entityName, fields });
    const grammar = grammarFields(fields);
    return Object.freeze({
        prompt,
        grammar,
        seed,
        ...call.options.sampling,
        maxNewTokens: grammarTokenBound(grammar),
        separators: call.separators
    });
}

/**
 * Parse a completion and check that it has exactly the requested fields, in order.
 *
 * @param completion the model's answer
 * @param fields the requested fields
 * @returns the fields of the answer
 * @throws {TypeError} when the answer is not one JSON object with exactly the requested keys
 */
function parseCompletion(completion: string, fields: ReadonlyArray<SftFieldRequest>): Record<string, JsonValue> {
    const partial = firstJsonObject(completion);
    if (JSON.stringify(Object.keys(partial)) !== JSON.stringify(fields.map(({ name }) => name))) {
        throw new TypeError('SFT completion keys do not match the requested grammar');
    }
    return partial;
}

/**
 * Generate some fields of one row, from the completion store when it has the answer.
 *
 * @param call the generation call
 * @param fields the fields to generate
 * @param rowIndex the row
 * @param chunkKey the field chunk, part of the row's seed
 * @returns the generated fields
 */
async function generateRowFields(
    call: RowGenerationCall,
    fields: ReadonlyArray<SftFieldRequest>,
    rowIndex: number,
    chunkKey: string
): Promise<Record<string, JsonValue>> {
    const { options, input, context } = call;
    const store = options.completionStore;
    context.signal.throwIfAborted();
    call.attempts += 1;
    const request = rowGenerationInput(
        call,
        fields,
        rowSeed(input.seed, input.entityName, (input.firstRowIndex ?? 0) + rowIndex, chunkKey)
    );
    const key = store ? completionKey(options.fingerprint, request, request.seed) : undefined;
    const completion =
        (key === undefined ? undefined : store?.get(key)) ??
        (await abortable(options.textGenerator.generate(request, context.signal), context.signal));
    const partial = parseCompletion(completion, fields);
    if (key !== undefined) {
        store?.set(key, completion);
    }
    call.parsedResponses += 1;
    return partial;
}

/**
 * Generate some fields of every row in batches, running only rows without a stored answer through the model.
 *
 * @param call the generation call
 * @param fields the fields to generate
 * @param chunkKey the field chunk, part of each row's seed
 */
async function generateRowsTogether(
    call: RowGenerationCall,
    fields: ReadonlyArray<SftFieldRequest>,
    chunkKey: string
): Promise<void> {
    const { options, input, context } = call;
    const store = options.completionStore;
    const generateRows = options.textGenerator.generateBatch;
    if (!generateRows) {
        throw new TypeError('SFT text generator does not decode rows together');
    }
    context.signal.throwIfAborted();
    const seeds = Array.from({ length: input.rowCount }, (_unused, rowIndex) =>
        rowSeed(input.seed, input.entityName, (input.firstRowIndex ?? 0) + rowIndex, chunkKey)
    );
    call.attempts += input.rowCount;
    const request = rowGenerationInput(call, fields, seeds[0] ?? input.seed);
    const keys = seeds.map((seed) => completionKey(options.fingerprint, request, seed));
    const completions: Array<string | undefined> = keys.map((key) => store?.get(key));
    const missing = completions.flatMap((completion, rowIndex) => (completion === undefined ? [rowIndex] : []));
    for (let start = 0; start < missing.length && !context.signal.aborted; start += SFT_BATCH_ROWS) {
        const group = missing.slice(start, start + SFT_BATCH_ROWS);
        const groupSeeds = group.map((rowIndex) => seeds[rowIndex] ?? input.seed);
        // One model decodes the groups in order, so a cancelled or exhausted budget stops the next group.
        const generatedRows = await generateRows.call(options.textGenerator, request, groupSeeds, context.signal); // NOSONAR
        group.forEach((rowIndex, position) => {
            completions[rowIndex] = generatedRows[position];
        });
    }
    completions.forEach((completion, rowIndex) => {
        if (completion === undefined) {
            return;
        }
        let partial: Record<string, JsonValue>;
        try {
            partial = parseCompletion(completion, fields);
        } catch (error) {
            // An unparseable row keeps its fallback values; any other failure is a defect and propagates.
            if (error instanceof SyntaxError || error instanceof TypeError) {
                return;
            }
            throw error;
        }
        store?.set(keys[rowIndex] ?? '', completion);
        call.parsedResponses += 1;
        Object.assign(call.rows[rowIndex] ?? {}, partial);
    });
}

/**
 * Generate a chunk of fields for every row together. A failure after the budget ran out ends only the chunk;
 * caller cancellation propagates.
 *
 * @param call the generation call
 * @param fields the fields to generate
 * @param chunkKey the field chunk, part of each row's seed
 */
async function generateChunkTogether(
    call: RowGenerationCall,
    fields: ReadonlyArray<SftFieldRequest>,
    chunkKey: string
): Promise<void> {
    try {
        await generateRowsTogether(call, fields, chunkKey);
    } catch (error) {
        call.signal.throwIfAborted();
        if (!call.context.signal.aborted) {
            throw error;
        }
    }
}

/**
 * Generate a chunk of fields row by row. An incomplete answer leaves the row to the fallback, an exhausted
 * budget ends the chunk, and any other failure propagates with its row and chunk.
 *
 * @param call the generation call
 * @param fields the fields to generate
 * @param chunkIndex the chunk's position
 * @param chunkCount the number of chunks of the call
 */
async function generateChunkRowByRow(
    call: RowGenerationCall,
    fields: ReadonlyArray<SftFieldRequest>,
    chunkIndex: number,
    chunkCount: number
): Promise<void> {
    for (let rowIndex = 0; rowIndex < call.input.rowCount; rowIndex += 1) {
        try {
            // Sequential: one model decodes in order.
            const partial = await generateRowFields(call, fields, rowIndex, String(chunkIndex)); // NOSONAR
            const row = call.rows[rowIndex];
            if (!row) {
                throw new RangeError('SFT row index is outside its established bounds');
            }
            Object.assign(row, partial);
        } catch (error) {
            call.signal.throwIfAborted();
            if (call.context.signal.aborted) {
                return;
            }
            if (isIncompleteCompletion(error, call.context.signal)) {
                continue;
            }
            const reason = errorMessage(error);
            const failure = new Error(
                `SFT generation failed for row ${rowIndex + 1}, chunk ${chunkIndex + 1}/${chunkCount}: ${reason}`,
                { cause: error }
            );
            const code = errnoCode(error);
            if (code !== undefined) {
                Object.assign(failure, { code });
            }
            throw failure;
        }
    }
}

/**
 * Check a fields-per-call setting.
 *
 * @param maxFieldsPerPrompt the setting, absent when the default applies
 * @throws {TypeError} when it is present and not a positive integer
 */
function assertFieldsPerPrompt(maxFieldsPerPrompt: number | undefined): void {
    if (maxFieldsPerPrompt !== undefined && (!Number.isSafeInteger(maxFieldsPerPrompt) || maxFieldsPerPrompt <= 0)) {
        throw new TypeError('SFT maximum fields per prompt must be a positive integer');
    }
}

/**
 * Generate the requested fields of every row, chunk by chunk, within the call's budget.
 *
 * @param settings the row generator's resolved settings
 * @param input the request
 * @param signal the caller's cancellation
 * @returns the fields completed per row and the call's statistics
 */
async function generateRows(
    settings: RowGeneratorSettings,
    input: SftGenerationInput,
    signal: AbortSignal
): Promise<SftGenerationOutput> {
    const { options, budgetMs, separators } = settings;
    const requestBudgetMs = input.budgetMs ?? budgetMs;
    if (!Number.isFinite(requestBudgetMs) || requestBudgetMs <= 0) {
        throw new TypeError('SFT request budget must be positive');
    }
    assertFieldsPerPrompt(input.maxFieldsPerPrompt);
    if (input.firstRowIndex !== undefined && (!Number.isSafeInteger(input.firstRowIndex) || input.firstRowIndex < 0)) {
        throw new TypeError('SFT first row index must be a non-negative integer');
    }
    const maxFieldsPerPrompt = input.maxFieldsPerPrompt ?? settings.maxFieldsPerPrompt;
    const context = abortContext(signal, Math.min(budgetMs, requestBudgetMs));
    const fieldChunks = chunkFields(input.fields, maxFieldsPerPrompt, input.coupledFieldGroups ?? []);
    const call: RowGenerationCall = {
        options,
        separators,
        input,
        signal,
        context,
        rows: Array.from({ length: input.rowCount }, () => ({})),
        attempts: 0,
        parsedResponses: 0
    };
    // The rows of a call share its prompt, so a backend that decodes several rows at once takes them together.
    const batchable = options.textGenerator.generateBatch !== undefined && input.rowCount > 1;
    try {
        for (const [chunkIndex, fields] of fieldChunks.entries()) {
            if (batchable) {
                // Sequential: one model decodes in order.
                await generateChunkTogether(call, fields, String(chunkIndex)); // NOSONAR
            } else {
                // Sequential: one model decodes in order.
                await generateChunkRowByRow(call, fields, chunkIndex, fieldChunks.length); // NOSONAR
            }
            if (context.signal.aborted) {
                break;
            }
        }
        signal.throwIfAborted();
        return Object.freeze({
            // Each row carries the fields that completed; the caller accepts them one by one.
            rows: Object.freeze(call.rows.map((row) => Object.freeze(row))),
            statistics: Object.freeze({ attempts: call.attempts, parsedResponses: call.parsedResponses })
        });
    } finally {
        context.dispose();
    }
}

/**
 * Adapt a grammar-constrained causal text backend to the package's SFT row interface.
 *
 * @param options model fingerprint, text backend, sampling, budget and call shape
 * @returns the row generator
 */
export function createRowGenerator(options: CreateRowGeneratorOptions): SftGenerator {
    const budgetMs = options.budgetMs ?? DEFAULT_SFT_ENTITY_TIMEOUT_MS;
    if (!Number.isFinite(budgetMs) || budgetMs <= 0) {
        throw new TypeError('SFT budget must be positive');
    }
    assertFieldsPerPrompt(options.maxFieldsPerPrompt);
    const settings: RowGeneratorSettings = Object.freeze({
        options,
        budgetMs,
        separators: options.separators ?? 'spaced',
        maxFieldsPerPrompt: options.maxFieldsPerPrompt ?? DEFAULT_SFT_FIELDS_PER_CALL
    });
    return Object.freeze({
        fingerprint: options.fingerprint,
        generate: (input: SftGenerationInput, signal: AbortSignal) => generateRows(settings, input, signal),
        dispose: async () => {
            await options.textGenerator.dispose?.();
        }
    });
}
