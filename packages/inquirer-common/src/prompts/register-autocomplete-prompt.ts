import autocomplete, { Separator as StandaloneSeparator } from 'inquirer-autocomplete-standalone';
import type { Answers, ChoiceOptions, PromptModule, YUIQuestionBase } from '../types.js';

/** A separator-like entry a consumer `source` may yield, identified structurally by `type: 'separator'`. */
interface SeparatorLike {
    type: 'separator';
    line?: string;
}

/** An element a consumer `source` may return: a bare value, a choice object, or a separator. */
type SourceItem<V> = V | ChoiceOptions<V> | SeparatorLike;

/** The choice/separator shape `inquirer-autocomplete-standalone` expects back from its `source`. */
type StandaloneChoice<V> = { value: V; name?: string } | StandaloneSeparator;

/**
 * The `autocomplete` question shape consumed by the registered CLI handler: a `message`, a `source`
 * taking the answers so far plus the typed input, and an optional `validate`. Declared structurally so
 * the helper stays decoupled from any consumer package's concrete question type, and generic over the
 * choice `value` type so object-valued choices (not just strings) survive the round trip.
 */
interface AutocompleteQuestionLike<V = unknown> {
    message?: string | ((answers: Record<string, unknown>) => string);
    default?: string;
    source: (previousAnswers: Record<string, unknown>, input: string) => Promise<SourceItem<V>[] | undefined>;
    validate?: (input: V, answers: Record<string, unknown>) => boolean | string | Promise<boolean | string>;
}

/**
 * Normalizes one `source` element to the standalone choice shape. Bare values and choice objects both
 * gain a `name` label (falling back to the stringified value); separators pass through untouched.
 *
 * @param item - a bare value, a {@link ChoiceOptions} object, or a separator
 * @returns the element as a standalone choice or separator
 */
function normalizeChoice<V>(item: SourceItem<V>): StandaloneChoice<V> {
    if (typeof item === 'object' && item !== null && 'type' in item && item.type === 'separator') {
        const separator = item as SeparatorLike;
        return new StandaloneSeparator(separator.line);
    }
    if (typeof item === 'object' && item !== null && 'value' in item) {
        const choice = item as ChoiceOptions<V>;
        return { value: choice.value as V, name: choice.name ?? String(choice.value) };
    }
    // A bare value is expected to be a primitive here; only primitives get a meaningful `String()` label.
    const name = typeof item === 'object' && item !== null ? JSON.stringify(item) : String(item);
    return { value: item as V, name };
}

/**
 * Builds a registrable `autocomplete` prompt handler backed by `inquirer-autocomplete-standalone`.
 *
 * The old `inquirer-autocomplete-prompt` plugin was a directly registrable inquirer prompt; its
 * successor `inquirer-autocomplete-standalone` is a direct-call function on `@inquirer/core` that
 * resolves to the selected value and whose `source` takes only the typed input. This adapts the
 * question's `source(previousAnswers, input)` to the standalone `source(input)` (the answers object is
 * captured from the handler invocation), normalizes the returned strings / choice objects / separators
 * to standalone choices, and passes `message`/`default`/`validate` through.
 *
 * @returns a handler compatible with `registerPrompt('autocomplete', handler)`
 */
function createAutocompleteHandler<V = unknown>(): (
    question: AutocompleteQuestionLike<V>,
    answers?: Record<string, unknown>
) => Promise<V> {
    return async (question, answers = {}) => {
        const config = {
            message: typeof question.message === 'function' ? question.message(answers) : (question.message ?? ''),
            ...(question.default !== undefined ? { default: question.default } : {}),
            source: async (input?: string) => {
                const candidates = (await question.source(answers, input ?? '')) ?? [];
                return candidates.map(normalizeChoice);
            },
            ...(question.validate ? { validate: (value: V) => question.validate?.(value, answers) ?? true } : {})
        };
        // `inquirer-autocomplete-standalone` intersects its config with `@inquirer/core`'s
        // `AsyncPromptConfig`, whose `validate` is hardcoded to `(value: string)`. That conflicts with the
        // generic `(value: V)` here, so the assembled config is cast to the function's parameter type.
        const selected = await autocomplete<V>(config as Parameters<typeof autocomplete<V>>[0]);
        // `inquirer-autocomplete-standalone` (via `@inquirer/core`) leaves `process.stdin` paused when it
        // resolves. inquirer 8/9's prompt UI does not resume it before running the next question, so a
        // prompt following an autocomplete in the same `prompt([...])` call stalls with no input. Resuming
        // here restores the shared input stream for whatever prompt the host runs next.
        if (process.stdin.isPaused()) {
            process.stdin.resume();
        }
        return selected;
    };
}

/**
 * Adapts the `inquirer-autocomplete-standalone` resolver to the prompt shape inquirer 8's prompt UI
 * expects. inquirer 8 drives a registered prompt by constructing it (`new Prompt(question, rl, answers)`)
 * and awaiting `run()`; it never requires the instance to use the readline it is handed, so the standalone
 * resolver (which renders through `@inquirer/core` and manages its own I/O) can back `run()` directly.
 *
 * Registering the standalone resolver function as-is fails under inquirer 8 because an arrow function is
 * not a constructor (`TypeError: Prompt is not a constructor`); this class provides the constructor.
 */
class AutocompletePrompt<V = unknown> {
    private readonly handler = createAutocompleteHandler<V>();

    /**
     * @param question - the `autocomplete` question inquirer 8 is resolving
     * @param _rl - the host readline instance (unused; the standalone resolver owns its own I/O)
     * @param answers - the answers collected so far
     */
    constructor(
        private readonly question: AutocompleteQuestionLike<V>,
        _rl: unknown,
        private readonly answers: Record<string, unknown> = {}
    ) {}

    /**
     * @returns the value selected via the `inquirer-autocomplete-standalone` resolver
     */
    run(): Promise<V> {
        return this.handler(this.question, this.answers);
    }
}

/**
 * Registers the `inquirer-autocomplete-standalone` handler for the `autocomplete` prompt type when any
 * question uses that type and a prompt module is available. The CLI renders `autocomplete` through this
 * handler; the App Wizard (YUI) renders it with its own renderer and supplies no prompt module, so the
 * registration is skipped there.
 *
 * The handler is registered as a class because inquirer 8's prompt UI instantiates registered prompts
 * with `new` before calling `run()` (see {@link AutocompletePrompt}).
 *
 * @param questions - the list of questions to inspect for an `autocomplete` type
 * @param promptModule - the inquirer prompt module from the calling adapter, if any
 */
export function registerAutocompletePlugin<A extends Answers = Answers>(
    questions: YUIQuestionBase<A>[],
    promptModule: PromptModule | undefined
): void {
    if (promptModule && questions.some((question) => 'type' in question && question.type === 'autocomplete')) {
        promptModule.registerPrompt('autocomplete', AutocompletePrompt);
    }
}
