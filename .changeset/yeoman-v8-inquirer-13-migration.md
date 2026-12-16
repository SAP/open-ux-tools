---
"@sap-ux-private/ui-prompting-examples": patch
"@sap-ux/abap-deploy-config-inquirer": minor
"@sap-ux/abap-deploy-config-sub-generator": patch
"@sap-ux/abap-deploy-config-writer": patch
"@sap-ux/adp-flp-config-sub-generator": patch
"@sap-ux/adp-tooling": minor
"@sap-ux/annotation-generator": patch
"@sap-ux/app-config-writer": patch
"@sap-ux/cap-config-writer": patch
"@sap-ux/cf-deploy-config-inquirer": minor
"@sap-ux/cf-deploy-config-sub-generator": patch
"@sap-ux/cf-deploy-config-writer": patch
"@sap-ux/create": patch
"@sap-ux/deploy-config-generator-shared": patch
"@sap-ux/deploy-config-sub-generator": minor
"@sap-ux/eslint-plugin-fiori-tools": patch
"@sap-ux/fe-fpm-cli": patch
"@sap-ux/fe-fpm-writer": minor
"@sap-ux/fiori-annotation-api": patch
"@sap-ux/fiori-app-sub-generator": patch
"@sap-ux/fiori-elements-writer": patch
"@sap-ux/fiori-freestyle-writer": patch
"@sap-ux/fiori-generator-shared": patch
"@sap-ux/fiori-mcp-server": patch
"@sap-ux/fiori-migration-writer": patch
"@sap-ux/fiori-tools-plugin": patch
"@sap-ux/fiori-tools-settings": patch
"@sap-ux/flp-config-inquirer": minor
"@sap-ux/flp-config-sub-generator": patch
"@sap-ux/generator-adp": minor
"@sap-ux/generator-odata-downloader": patch
"@sap-ux/generator-simple-fe": patch
"@sap-ux/i18n": patch
"@sap-ux/inquirer-common": minor
"@sap-ux/launch-config": patch
"@sap-ux/mockserver-config-writer": patch
"@sap-ux/odata-service-inquirer": minor
"@sap-ux/odata-service-writer": patch
"@sap-ux/preview-middleware": patch
"@sap-ux/project-access": patch
"@sap-ux/repo-app-import-sub-generator": minor
"@sap-ux/ui-prompting": minor
"@sap-ux/ui-service-inquirer": patch
"@sap-ux/ui-service-sub-generator": patch
"@sap-ux/ui5-application-inquirer": minor
"@sap-ux/ui5-application-writer": patch
"@sap-ux/ui5-library-inquirer": minor
"@sap-ux/ui5-library-reference-inquirer": minor
"@sap-ux/ui5-library-reference-sub-generator": patch
"@sap-ux/ui5-library-reference-writer": patch
"@sap-ux/ui5-library-sub-generator": patch
"@sap-ux/ui5-library-writer": patch
"@sap-ux/ui5-test-writer": patch
"sap-ux-sap-systems-ext": patch
---

FEAT: Upgrade the Yeoman stack to the v8/v6 ESM line (yeoman-generator 5→8, yeoman-environment 3→6), with the mem-fs 2→4 / mem-fs-editor 9→12 upgrade as its prerequisite. Migrates generator option typing, async `composeWith`/`env.lookup`/`env.create`, `spawnCommand`→`spawn`, inquirer-sourced `Question` types, and the mem-fs-editor v12 (promise-based `commit`, `MemFsEditor` type, `dump`/`move` rename passes) API across the workspace.

Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`. A question's `name` is typed as a key of its answers and `when` receives `Partial` answers, as in inquirer 13, so `this.prompt(...)` accepts them without casting; the exceptions are `list` and `autocomplete` questions, bridged by `toYeomanQuestions` until the renderer accepts `select` and `search`, and questions whose names are generated at runtime. CLI-only hook questions now declare `type: 'input'` and `message: ''` and their names are declared as `?: never` answer keys. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.

Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.

Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`.

`@sap-ux/fiori-app-sub-generator` also passes `appWizard` and `vscode` to the FLP config sub-generator in the order it declares them; they were previously swapped.

The private example `@sap-ux/generator-simple-fe` is upgraded to yeoman-generator 8.2.2 and yeoman-environment 6.1.0, and the `fe-fpm-cli` and `@sap-ux-private/ui-prompting-examples` examples now await the promise-based mem-fs-editor 12 `commit()`.

`@sap-ux/eslint-plugin-fiori-tools` and `sap-ux-sap-systems-ext` have no source changes of their own; they inline their dependency graph into their shipped `dist` via esbuild, and that graph includes workspace packages released here (e.g. `@sap-ux/i18n`, `@sap-ux/project-access`, `@sap-ux/fiori-annotation-api`), so they are re-released to pick up the new bundled code.

The post-copy rename of `gitignore.tmpl` and versioned template paths is now a single `renameInStore` helper in `@sap-ux/project-access`, used by `@sap-ux/ui5-application-writer`, `@sap-ux/ui5-library-writer`, `@sap-ux/adp-tooling` and `@sap-ux/fiori-freestyle-writer`. It works on the mem-fs store directly, so project folders containing glob characters such as `(`, `[` or `{` generate correctly. A failing `npm install` in the ABAP deploy-config and CF app-router sub-generators is now reported to the user instead of aborting the generator, and `@sap-ux/fiori-tools-settings` logs failures to write or delete `appInfo.json` instead of failing the generation that triggered them.
