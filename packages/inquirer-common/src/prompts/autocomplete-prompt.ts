import type { Answers, NormalizedChoice, PromptModule, SearchPrompt, YUIQuestionBase } from '../types.js';
import { InjectedSearchPrompt, type AutocompleteQuestionLike } from './autocomplete-injected-prompt.js';
import { normalizeChoice } from './utility.js';

/**
 * The `autocomplete` registration backed by inquirer 13's native `search` prompt, used when the host prompt
 * module exposes it.
 *
 * This is deliberately the simplest thing that can work: inquirer constructs it with `new Prompt(question,
 * rl, answers)` and awaits `run()`. `run()` adapts the question into `search`'s config and calls `search`.
 * The host readline (`rl`) that inquirer passes to the constructor is intentionally ignored — no stream
 * forwarding, no mute-stream, raw-mode, or stdin manipulation — so `search` renders through its own default
 * streams. The native `search` shares the host's one persistent readline and needs none of the teardown the
 * inquirer-8 injected fallback does (see autocomplete-injected-prompt.ts).
 */
class NativeSearchPrompt<V = unknown> {
    /**
     * @param search - the `search` prompt function read off the host prompt module
     * @param question - the `autocomplete` question inquirer is resolving
     * @param answers - the answers collected so far
     */
    constructor(
        private readonly search: SearchPrompt<V>,
        private readonly question: AutocompleteQuestionLike<V>,
        private readonly answers: Record<string, unknown> = {}
    ) {}

    /**
     * Adapts the question into `search`'s config and runs it.
     *
     * @returns the value selected via the `search` prompt
     */
    async run(): Promise<V> {
        const { question, answers } = this;
        const config = {
            message: typeof question.message === 'function' ? question.message(answers) : (question.message ?? ''),
            ...(question.default !== undefined ? { default: question.default as unknown as V } : {}),
            source: async (term?: string): Promise<NormalizedChoice<V>[]> => {
                const candidates = (await question.source(answers, term ?? '')) ?? [];
                return candidates.map(normalizeChoice);
            },
            ...(question.validate
                ? {
                      validate: (value: V): boolean | string | Promise<boolean | string> =>
                          question.validate?.(value, answers) ?? true
                  }
                : {})
        };
        return this.search(config);
    }
}

/**
 * Registers a handler for the `autocomplete` prompt type when any question uses that type and a prompt
 * module is available. The CLI renders `autocomplete` through this handler; the App Wizard (YUI) renders it
 * with its own renderer and supplies no prompt module, so registration is skipped there.
 *
 * The backing implementation is inquirer 13's built-in `search` prompt, read off the host prompt module when
 * present. On a legacy inquirer-8 host (yeoman-generator 5) that has no native `search`, an injected
 * `@inquirer/search` is registered instead (see {@link InjectedSearchPrompt}).
 * `autocomplete` stays the only public prompt type — `search` is never declared as a type (YUI would not
 * recognise it), only used as the backing engine registered under the name `autocomplete`.
 *
 * The handler is registered as a class because inquirer's prompt UI instantiates registered prompts with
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
    const hostSearch = (promptModule as { prompts?: Record<string, unknown> }).prompts?.search;
    // Prefer the host module's native `search` (inquirer 13); on a legacy inquirer-8 host (yeoman-generator 5)
    // that has none, fall back to the injected `@inquirer/search` prompt (which carries the host-stream
    // teardown in its own `run()`).
    const SearchPrompt =
        typeof hostSearch === 'function'
            ? class extends NativeSearchPrompt {
                  /**
                   * Binds the host's native `search` and adapts to inquirer's `new Prompt(question, rl, answers)`
                   * calling convention; `rl` is ignored since native `search` shares the host readline.
                   *
                   * @param question - the `autocomplete` question inquirer is resolving
                   * @param _rl - the host readline instance, ignored
                   * @param answers - the answers collected so far
                   */
                  constructor(question: AutocompleteQuestionLike, _rl: unknown, answers?: Record<string, unknown>) {
                      super(hostSearch as SearchPrompt<unknown>, question, answers);
                  }
              }
            : InjectedSearchPrompt;

    promptModule.registerPrompt('autocomplete', SearchPrompt);
}
