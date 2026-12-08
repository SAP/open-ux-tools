import type { Answers, PromptModule, YUIQuestionBase } from '../types.js';
import { registerAutocompletePlugin } from './autocomplete-prompt.js';
import { registerListPrompt } from './list-prompt.js';

/** Controls which prompt-type handlers {@link registerPrompts} registers. Both default to enabled. */
interface RegisterPromptsOptions {
    /** Register the `autocomplete` handler. Set `false` to skip it (e.g. autocomplete is opt-in). */
    autocomplete?: boolean;
    /** Register the `list`→`select` alias. */
    list?: boolean;
}

/**
 * Registers the CLI prompt-type handlers a question list needs on the calling adapter's prompt module, in
 * one call. Consumers that previously called {@link registerAutocompletePlugin} and {@link registerListPrompt}
 * back to back with the same arguments can route through this instead.
 *
 * Each underlying registration already no-ops when its prompt type is absent from `questions` or when no
 * prompt module is supplied (the App Wizard / YUI case), so enabling both by default is safe: a handler is
 * only ever registered when a matching question is present. The `autocomplete` toggle exists because some
 * consumers gate autocomplete behind a prompt option (it is opt-in), not because registering it would
 * otherwise misbehave.
 *
 * @param questions - the questions to inspect for `autocomplete` / `list` types
 * @param promptModule - the inquirer prompt module from the calling adapter, if any
 * @param options - which handlers to register; see {@link RegisterPromptsOptions}
 */
export function registerPrompts<A extends Answers = Answers>(
    questions: YUIQuestionBase<A>[],
    promptModule: PromptModule | undefined,
    options: RegisterPromptsOptions = {}
): void {
    if (options.autocomplete !== false) {
        registerAutocompletePlugin(questions, promptModule);
    }
    if (options.list !== false) {
        registerListPrompt(questions, promptModule);
    }
}
