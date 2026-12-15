import injectedSearch from '@inquirer/search';
import type { NormalizedChoice, SourceItem } from '../types.js';
import { normalizeChoice } from './utility.js';

/**
 * ============================================================================
 *  LEGACY inquirer-8 host (yo v5) AUTOCOMPLETE SHIM — DELETE-ME FILE
 * ============================================================================
 *
 * Every line in this file exists for ONE reason: to make an autocomplete prompt
 * work on the legacy CLI host — an inquirer 8 prompt module (as bundled by
 * yeoman-generator 5 / yo 5), which has no native `search` prompt. On that host
 * `registerAutocompletePlugin` (in autocomplete-prompt.ts) falls back to the
 * {@link InjectedSearchPrompt} exported here, backed by an injected
 * `@inquirer/search` — the modern successor to inquirer's removed autocomplete
 * plugin, imported directly rather than read off the host prompt module.
 *
 * WHEN TO DELETE THIS WHOLE FILE:
 *   The moment the CLI no longer runs on an inquirer-8 host (i.e. every consumer
 *   is running yo v7+, where the host prompt module exposes
 *   a native `search`). At that point:
 *     1. delete this file,
 *     2. delete `@inquirer/search` from package.json,
 *     3. drop the fallback branch in autocomplete-prompt.ts that imports it, and
 *        move the handful of types / `normalizeChoice` it still needs inline there.
 *   Nothing else depends on it; the native `search` path is untouched.
 *
 * WHY IT IS HACKY (and unavoidable while the inquirer-8 host is supported):
 *   `@inquirer/search` is a `@inquirer/core` *function* prompt — inquirer-13 era —
 *   but here it is driven by an inquirer-8 host readline that stays open underneath
 *   it (yeoman's `QueuedAdapter` keeps the host readline open for the whole
 *   `prompt([...])` loop). Two prompt engines sharing one terminal and one stdin is a
 *   cross-era mismatch; the injected prompt leaves shared readline/TTY state in a shape
 *   the inquirer-8 host does not expect. The teardown in {@link InjectedSearchPrompt.run}
 *   reaches into host-private stream internals to put that state back.
 *
 * THE DEFECTS THIS SHIM ADDRESSES (both handled in `run()`):
 *   - `@inquirer/core` renders to `process.stdout` by default, not the host readline's
 *     muted output sink, so an in-progress frame is left stranded above the answered
 *     line. The prompt forwards the host output sink via the prompt `context` and mutes
 *     the host mute-stream for the duration of the call.
 *   - `@inquirer/core` opens its own `terminal: true` readline and `close()`s it on
 *     resolve, which flips `process.stdin` out of raw-mode and can leave it paused; the
 *     inquirer-8 host never re-arms it before the next question. The prompt restores the
 *     prior raw-mode and resumes a paused stdin.
 *
 * The native `search` path (autocomplete-prompt.ts) shares none of this file.
 * ============================================================================
 */

/**
 * The `autocomplete` question shape consumed by the registered CLI handler: a `message`, a `source`
 * taking the answers so far plus the typed input, and an optional `validate`. Declared structurally so
 * the helper stays decoupled from any consumer package's concrete question type, and generic over the
 * choice `value` type so object-valued choices (not just strings) survive the round trip.
 */
export interface AutocompleteQuestionLike<V = unknown> {
    message?: string | ((answers: Record<string, unknown>) => string);
    default?: string;
    source: (previousAnswers: Record<string, unknown>, input: string) => Promise<SourceItem<V>[] | undefined>;
    validate?: (input: V, answers: Record<string, unknown>) => boolean | string | Promise<boolean | string>;
}

/**
 * The input/output streams `@inquirer/core` reads from its second (context) argument — the subset of
 * `@inquirer/type`'s `Context` this shim sets. Declared locally rather than imported: `@inquirer/type`
 * reaches this package only nested under `@inquirer/search`, so importing it would mean adding it as a
 * direct dependency pinned to `@inquirer/search`'s major (4.x), which mismatches the `@inquirer/type` 1.x
 * that the host `inquirer` 13 resolves. Passing `this.context` into `injectedSearch` type-checks against the
 * function's own signature regardless.
 */
interface PromptContext {
    input?: NodeJS.ReadableStream;
    output?: NodeJS.WritableStream;
}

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
 * The `autocomplete` registration backed by the injected `@inquirer/search` resolver, used only when the host
 * prompt module predates inquirer 13's native `search` (an inquirer 8 module under yeoman-generator 5).
 *
 * inquirer drives a registered prompt by constructing it (`new Prompt(question, rl, answers)`) and awaiting
 * `run()`. `@inquirer/search` renders through `@inquirer/core` while the host readline stays open underneath it
 * (yeoman's `QueuedAdapter` keeps the host readline open for the whole `prompt([...])` loop); that cross-era
 * situation causes the two defects the class doc describes, so `run()` forwards the host streams as the prompt
 * `context` and applies the mute / raw-mode / resume teardown.
 *
 * Registering a bare resolver function fails because an arrow function is not a constructor
 * (`TypeError: Prompt is not a constructor`); this class provides the constructor inquirer needs.
 */
export class InjectedSearchPrompt<V = unknown> {
    private readonly context?: PromptContext;

    /**
     * @param question - the `autocomplete` question inquirer is resolving
     * @param rl - the host readline instance; its `input` stream and its output sink are forwarded to the
     *   injected search so it renders through the same terminal as the surrounding classic prompts
     * @param answers - the answers collected so far
     */
    constructor(
        private readonly question: AutocompleteQuestionLike<V>,
        private readonly rl: HostReadline | undefined,
        private readonly answers: Record<string, unknown> = {}
    ) {
        // Render to the host output's underlying sink (`_dest`, the real stdout), not the host mute-stream
        // itself — so `run()` can mute the mute-stream to suppress the host readline's stray Enter echo
        // without also suppressing the prompt. Fall back to the output as-is when it is not a mute-stream.
        const outputSink = rl?.output?._dest ?? rl?.output;
        this.context = rl?.input || outputSink ? { input: rl?.input, output: outputSink } : undefined;
    }

    /**
     * Adapts the question into `@inquirer/search`'s config and runs it, applying the shared teardown: mute the
     * host output across the call, then restore prior muted state, `process.stdin` raw-mode, and input/readline
     * paused state on resolve or throw.
     *
     * @returns the value selected via the injected search prompt
     */
    async run(): Promise<V> {
        const { question, answers } = this;
        const config = {
            message: typeof question.message === 'function' ? question.message(answers) : (question.message ?? ''),
            ...(question.default !== undefined ? { default: question.default } : {}),
            source: async (input?: string): Promise<NormalizedChoice<V>[]> => {
                const candidates = (await question.source(answers, input ?? '')) ?? [];
                return candidates.map(normalizeChoice);
            },
            ...(question.validate
                ? {
                      validate: (value: V): boolean | string | Promise<boolean | string> =>
                          question.validate?.(value, answers) ?? true
                  }
                : {})
        };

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
            // `@inquirer/search`'s config `validate` is typed `(value: string)`, which conflicts with the
            // generic `(value: V)` here, so the assembled config is cast to the function's parameter type.
            return await injectedSearch(config as Parameters<typeof injectedSearch<V>>[0], this.context);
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
