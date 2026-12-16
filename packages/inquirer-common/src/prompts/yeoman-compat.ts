/**
 * The `source` shape of inquirer 13's `search` prompt. YUI `autocomplete` questions use a different protocol,
 * `source(answers, input)`, which is served by the App Wizard plugin and by `registerAutocompletePlugin`
 * rather than by inquirer, so it cannot be expressed in `search`'s terms.
 */
type SearchSource = (
    term: string | undefined,
    opt: { signal: AbortSignal }
) => readonly unknown[] | Promise<readonly unknown[]>;

/**
 * The question as yeoman-generator's `prompt()` sees it: `list` / `autocomplete` are re-tagged as `select` /
 * `search`. Every other property is kept as declared, so the compiler still checks it against
 * `PromptQuestion`; the one exception is an autocomplete question's `source`, which is replaced by
 * {@link SearchSource} for the reason given there.
 */
export type YeomanQuestion<Q> = Q extends { type: 'list' }
    ? Omit<Q, 'type'> & { type: 'select' }
    : Q extends { type: 'autocomplete' }
      ? Omit<Q, 'type' | 'source'> & { type: 'search'; source: SearchSource }
      : Q;

/**
 * Presents `list` / `autocomplete` questions to yeoman-generator's `prompt()` as `select` / `search`.
 *
 * Interim shim: the App Wizard renderer only knows `list` and `autocomplete`, while yeoman-generator 8 has no
 * type arm for them. The questions are returned unchanged at runtime, so the renderer and
 * `registerPrompts` are unaffected. Only the `type` tag is re-labelled in the type system; every other
 * property is still checked by the compiler at the `prompt()` call. Remove once the renderer accepts
 * `select` / `search` and the questions are declared with those types.
 *
 * @param questions - the questions to pass to `prompt()`
 * @returns the same questions, typed as yeoman-generator expects them
 */
export function toYeomanQuestions<Q>(questions: Q[]): YeomanQuestion<Q>[] {
    // Only the `type` tag differs between the two types; the runtime value is intentionally untouched.
    return questions as unknown as YeomanQuestion<Q>[];
}
