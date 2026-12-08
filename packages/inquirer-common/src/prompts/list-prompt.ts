import type { PromptModule } from '../types.js';

/**
 * Aliases inquirer 13's built-in `select` prompt to the legacy name `list` on the given prompt module,
 * when a question uses `type: 'list'` and the module exposes a `select` prompt to alias.
 *
 * Raw inquirer 13 has no `list` prompt and coerces unknown types to a text `input`, so a `type: 'list'`
 * question silently renders as a free-text field. A created inquirer 13 prompt module always carries
 * `select` in its own `prompts` registry, so the alias is read straight off the module that will run the
 * prompts. This fixes CLI rendering without touching the question's `type`, so the App Wizard (YUI),
 * which supplies no module, keeps rendering `list` itself. The guards no-op when no module, no `select`,
 * or no `list` question is present.
 *
 * The element type is an unconstrained generic and the `type` field is read through an `in` guard, so
 * any package's concrete question array — including union arms that carry no `type` — is assignable
 * without a cast.
 *
 * @param questions - the questions to inspect for a `list` type
 * @param promptModule - the inquirer prompt module from the calling adapter, if any
 */
export function registerListPrompt<Q>(questions: readonly Q[], promptModule: PromptModule | undefined): void {
    const selectPrompt = (promptModule as { prompts?: Record<string, unknown> } | undefined)?.prompts?.select;
    if (
        typeof promptModule?.registerPrompt === 'function' &&
        typeof selectPrompt === 'function' &&
        questions.some((question) => isListQuestion(question))
    ) {
        promptModule.registerPrompt('list', selectPrompt);
    }
}

/**
 * Type guard for a question carrying `type: 'list'`, tolerant of union arms that have no `type` field.
 *
 * @param question - a question of any concrete shape
 * @returns `true` when the question declares `type: 'list'`
 */
function isListQuestion(question: unknown): boolean {
    return (
        typeof question === 'object' &&
        question !== null &&
        'type' in question &&
        (question as { type?: unknown }).type === 'list'
    );
}
