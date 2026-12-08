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

/** The input/output streams `@inquirer/core` reads from its second (context) argument. */
interface PromptContext {
    input?: NodeJS.ReadableStream;
    output?: NodeJS.WritableStream;
}

/**
 * inquirer 13's built-in `search` prompt. A `@inquirer/core` function prompt (not a constructor), so
 * the host `PromptsRunner` invokes it directly on its own readline — no second prompt engine, unlike the
 * `inquirer-autocomplete-standalone` class. Its `source` takes `(term, { signal })` and returns bare
 * values / choice objects / separators; `message`, `default` and `validate` match the question shape.
 */
type SearchPrompt<V> = (
    config: {
        message: string;
        default?: V;
        source: (
            term: string | undefined,
            opt: { signal: AbortSignal }
        ) => Promise<StandaloneChoice<V>[]> | StandaloneChoice<V>[];
        validate?: (value: V) => boolean | string | Promise<boolean | string>;
    },
    context?: PromptContext
) => Promise<V>;

/**
 * The host readline's `output` is a `mute-stream`: a writable that pipes to an underlying sink
 * (`_dest`, the real stdout) and can be muted to swallow everything written to it. The surrounding
 * classic prompts write through it; muting it suppresses their output without affecting the sink.
 */
interface MuteStreamLike extends NodeJS.WritableStream {
    muted?: boolean;
    mute?: () => void;
    unmute?: () => void;
    _dest?: NodeJS.WritableStream;
}

/** The host readline instance inquirer passes to a registered prompt's constructor. */
interface HostReadline {
    input?: NodeJS.ReadableStream;
    output?: MuteStreamLike;
    pause?: () => void;
    resume?: () => void;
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
    answers?: Record<string, unknown>,
    context?: PromptContext
) => Promise<V> {
    return async (question, answers = {}, context) => {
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
        // The standalone's default export is `@inquirer/core`'s `(config, context) => ...`, so its second
        // argument is forwarded to `@inquirer/core` as the prompt context. Passing the host's streams there
        // makes the standalone render through the same output sink (and thus the same terminal-width view)
        // as the surrounding classic prompts; otherwise it falls back to `process.stdout`, and under a host
        // that wraps stdout (e.g. yeoman-environment) the two sinks' cursor/width bookkeeping desync and the
        // prompt frame is left stranded above the answered line.
        const selected = await autocomplete<V>(config as Parameters<typeof autocomplete<V>>[0], context);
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

/** The handler a {@link HostReadlineAutocompletePrompt} subclass drives inside `run()`. */
type AutocompleteHandler<V> = (
    question: AutocompleteQuestionLike<V>,
    answers: Record<string, unknown>,
    context?: PromptContext
) => Promise<V>;

/**
 * Base class for the two `autocomplete` registrations. inquirer drives a registered prompt by constructing
 * it (`new Prompt(question, rl, answers)`) and awaiting `run()`; this class provides that constructor and
 * the shared teardown, deferring only the actual prompt handler to subclasses.
 *
 * Both backing prompts — the `inquirer-autocomplete-standalone` resolver ({@link StandaloneAutocompletePrompt})
 * and inquirer 13's native `search` ({@link SearchAutocompletePrompt}) — render through `@inquirer/core` while
 * the host readline stays open underneath. That shared situation causes a shared set of defects, so the
 * context construction and `run()` teardown are identical for both and live here:
 *
 * 1. **Stranded prompt frame.** The host readline echoes the committed Enter through its own output
 *    mute-stream, inserting a physical row that `@inquirer/core`'s teardown cursor math never accounts for;
 *    on short lists this leaves the interactive prompt line stranded above the answered line. The prompt is
 *    rendered to the output's underlying sink (`_dest`, the real stdout), so muting the mute-stream for the
 *    duration of `run()` swallows that stray echo at its source without suppressing the prompt itself.
 * 2. **Dead arrow keys.** A `terminal: true` readline `close()` can set `process.stdin.isRaw` to `false`
 *    while the host readline is still open, so the next classic prompt receives arrow keys as literal escape
 *    sequences. Restoring the prior raw-mode flag fixes this.
 *
 * `process.stdin` can also be left paused on resolve; the host does not resume it before the next question,
 * so the input stream is resumed here too.
 *
 * Registering a bare resolver function fails because an arrow function is not a constructor
 * (`TypeError: Prompt is not a constructor`); the subclasses provide the constructor inquirer needs.
 */
abstract class HostReadlineAutocompletePrompt<V = unknown> {
    protected abstract readonly handler: AutocompleteHandler<V>;
    private readonly context?: PromptContext;

    /**
     * @param question - the `autocomplete` question inquirer is resolving
     * @param rl - the host readline instance; its `input` stream and its output sink are forwarded to the
     *   backing prompt so it renders through the same terminal as the surrounding classic prompts
     * @param answers - the answers collected so far
     */
    constructor(
        protected readonly question: AutocompleteQuestionLike<V>,
        private readonly rl: HostReadline | undefined,
        protected readonly answers: Record<string, unknown> = {}
    ) {
        // Render to the host output's underlying sink (`_dest`, the real stdout), not the host mute-stream
        // itself — so `run()` can mute the mute-stream to suppress the host readline's stray Enter echo
        // without also suppressing the prompt. Fall back to the output as-is when it is not a mute-stream.
        const outputSink = rl?.output?._dest ?? rl?.output;
        this.context = rl?.input || outputSink ? { input: rl?.input, output: outputSink } : undefined;
    }

    /**
     * Runs the backing prompt handler, applying the shared teardown described on the class: mute the host
     * output across the call, then restore prior muted state, `process.stdin` raw-mode, and input/readline
     * paused state on resolve or throw.
     *
     * @returns the value selected via the backing prompt
     */
    async run(): Promise<V> {
        const hostInput = this.rl?.input;
        const hostOutput = this.rl?.output;
        const stdin = process.stdin;
        const wasRaw = typeof stdin.isRaw === 'boolean' ? stdin.isRaw : undefined;
        const wasMuted = typeof hostOutput?.muted === 'boolean' ? hostOutput.muted : undefined;
        this.rl?.pause?.();
        // Track that this call muted the stream so the finally always undoes it, even when `muted` was not a
        // readable boolean at capture time — otherwise the host output could be left muted after resolve.
        const didMute = typeof hostOutput?.mute === 'function';
        hostOutput?.mute?.();
        try {
            return await this.handler(this.question, this.answers, this.context);
        } finally {
            if (didMute && hostOutput?.mute && hostOutput?.unmute) {
                // Restore the captured state when known; otherwise unmute, since this call did the muting.
                if (wasMuted) {
                    hostOutput.mute();
                } else {
                    hostOutput.unmute();
                }
            }
            if (stdin.isTTY && typeof stdin.setRawMode === 'function' && wasRaw !== undefined) {
                stdin.setRawMode(wasRaw);
            }
            hostInput?.resume?.();
            this.rl?.resume?.();
            if (stdin.isPaused()) {
                stdin.resume();
            }
        }
    }
}

/**
 * The `autocomplete` registration backed by the `inquirer-autocomplete-standalone` resolver, used when the
 * host prompt module predates inquirer 13's native `search` (e.g. an inquirer 8 module under
 * yeoman-generator 5). The shared constructor and teardown live on {@link HostReadlineAutocompletePrompt}.
 */
class StandaloneAutocompletePrompt<V = unknown> extends HostReadlineAutocompletePrompt<V> {
    protected readonly handler = createAutocompleteHandler<V>();
}

/**
 * Builds a registrable `autocomplete` handler backed by inquirer 13's native `search` prompt.
 *
 * Unlike {@link createAutocompleteHandler} (whose `inquirer-autocomplete-standalone` resolver spins up a
 * second readline), this is a plain function the host `PromptsRunner` calls on its own readline. That avoids
 * the dead-arrow-keys defect, but it does NOT avoid the stranded-prompt-frame defect: under yeoman's open
 * host readline the committed Enter is still echoed through the host mute-stream, so the shared
 * {@link HostReadlineAutocompletePrompt} teardown applies the sink-redirect + mute remedy around `run()`.
 *
 * `search`'s `source` takes `(term, { signal })`; this adapts the question's `source(previousAnswers,
 * input)` to it, normalizes the returned values / choice objects / separators via {@link normalizeChoice},
 * and passes `message` / `default` / `validate` through. The runner does not hand live answers to a
 * function prompt, so `source` receives the answers the handler is invoked with; packages that need
 * cross-prompt state read it from their own prompt-state singleton inside `source`.
 *
 * @param search - the `search` prompt function read off the host prompt module
 * @returns a handler compatible with `registerPrompt('autocomplete', handler)`
 */
function createSearchHandler<V = unknown>(
    search: SearchPrompt<V>
): (question: AutocompleteQuestionLike<V>, answers?: Record<string, unknown>, context?: PromptContext) => Promise<V> {
    return async (question, answers = {}, context) => {
        const config = {
            message: typeof question.message === 'function' ? question.message(answers) : (question.message ?? ''),
            ...(question.default !== undefined ? { default: question.default as unknown as V } : {}),
            source: async (term?: string) => {
                const candidates = (await question.source(answers, term ?? '')) ?? [];
                return candidates.map(normalizeChoice);
            },
            ...(question.validate ? { validate: (value: V) => question.validate?.(value, answers) ?? true } : {})
        };
        return search(config, context);
    };
}

/**
 * The `autocomplete` registration backed by inquirer 13's native `search` prompt, used when the host prompt
 * module exposes it. The shared constructor and teardown live on {@link HostReadlineAutocompletePrompt};
 * this subclass only wires in the `search`-backed handler.
 *
 * A plain `inquirer.prompt()` does not hit the stranded-frame defect because there `search` owns the
 * readline alone; it reproduces here because yeoman's `QueuedAdapter` keeps the host readline open
 * underneath — the shared remedy on the base class is what handles it.
 */
class SearchAutocompletePrompt<V = unknown> extends HostReadlineAutocompletePrompt<V> {
    protected readonly handler: AutocompleteHandler<V>;

    /**
     * @param search - the `search` prompt function read off the host prompt module
     * @param question - the `autocomplete` question inquirer is resolving
     * @param rl - the host readline instance; its `input` stream and output sink are forwarded to `search`
     * @param answers - the answers collected so far
     */
    constructor(
        search: SearchPrompt<V>,
        question: AutocompleteQuestionLike<V>,
        rl: HostReadline | undefined,
        answers: Record<string, unknown> = {}
    ) {
        super(question, rl, answers);
        this.handler = createSearchHandler<V>(search);
    }
}

/**
 * Registers a handler for the `autocomplete` prompt type when any question uses that type and a prompt
 * module is available. The CLI renders `autocomplete` through this handler; the App Wizard (YUI) renders it
 * with its own renderer and supplies no prompt module, so registration is skipped there.
 *
 * When the prompt module exposes inquirer 13's built-in `search` prompt, that is used via
 * {@link SearchAutocompletePrompt}. Otherwise (an inquirer 8 module, e.g. under yeoman-generator 5, which
 * has no `search`) the registration falls back to the `inquirer-autocomplete-standalone`-backed
 * {@link StandaloneAutocompletePrompt}.
 *
 * Both handlers are registered as a class because inquirer's prompt UI instantiates registered prompts with
 * `new` before calling `run()`.
 *
 * @param questions - the list of questions to inspect for an `autocomplete` type
 * @param promptModule - the inquirer prompt module from the calling adapter, if any
 */
export function registerAutocompletePlugin<A extends Answers = Answers>(
    questions: YUIQuestionBase<A>[],
    promptModule: PromptModule | undefined
): void {
    if (!promptModule || !questions.some((question) => 'type' in question && question.type === 'autocomplete')) {
        return;
    }
    const search = (promptModule as { prompts?: Record<string, unknown> }).prompts?.search;
    if (typeof search === 'function') {
        // Bind the module's own `search` function into the class the prompt UI will instantiate with `new`.
        const searchFn = search as SearchPrompt<unknown>;
        promptModule.registerPrompt(
            'autocomplete',
            class extends SearchAutocompletePrompt {
                constructor(
                    question: AutocompleteQuestionLike,
                    rl: HostReadline | undefined,
                    answers?: Record<string, unknown>
                ) {
                    super(searchFn, question, rl, answers);
                }
            }
        );
        return;
    }
    promptModule.registerPrompt('autocomplete', StandaloneAutocompletePrompt);
}
