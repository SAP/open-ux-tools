# @sap-ux/create

## 1.6.7

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.65 → 1.2.66
- @sap-ux/app-config-writer 1.1.46 → 1.1.46
- @sap-ux/ui5-test-writer 1.19.40 → 1.19.41

## 1.6.6

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.10 → 2.0.11
- @sap-ux/abap-deploy-config-inquirer 2.1.1 → 2.1.2
- @sap-ux/adp-tooling 1.5.2 → 1.5.3
- @sap-ux/app-config-writer 1.1.45 → 1.1.46
- @sap-ux/fiori-migration-writer 1.3.5 → 1.3.6
- @sap-ux/preview-middleware 1.2.64 → 1.2.65
- @sap-ux/system-access 1.0.28 → 1.0.29
- @sap-ux/telemetry 2.0.24 → 2.0.25
- @sap-ux/ui5-config 1.0.15 → 1.0.15
- @sap-ux/flp-config-inquirer 1.1.2 → 1.1.3
- @sap-ux/abap-deploy-config-writer 1.0.48 → 1.0.49
- @sap-ux/inquirer-common 1.1.1 → 1.1.2
- @sap-ux/ui5-test-writer 1.19.39 → 1.19.40
- @sap-ux/cap-config-writer 1.0.64 → 1.0.65

## 1.6.5

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.63 → 1.2.64
- @sap-ux/app-config-writer 1.1.45 → 1.1.45
- @sap-ux/ui5-test-writer 1.19.38 → 1.19.39

## 1.6.4

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.35 → 1.0.36
- @sap-ux/adp-tooling 1.5.1 → 1.5.2
- @sap-ux/flp-config-inquirer 1.1.1 → 1.1.2
- @sap-ux/fiori-migration-writer 1.3.4 → 1.3.5
- @sap-ux/preview-middleware 1.2.62 → 1.2.63
- @sap-ux/app-config-writer 1.1.45 → 1.1.45
- @sap-ux/ui5-test-writer 1.19.37 → 1.19.38

## 1.6.3

### Patch Changes

#### Release Date

2026-12-18

#### Bug Fixes

- Route on-prem ABAP reentrance ticket systems to createForAbapOnPremWithReentranceTicket in update service command [[5188269](https://github.com/SAP/open-ux-tools/commit/5188269e97c22a9b864a6f36de5b8d20a0ff7de7)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.1.0 → 2.1.1
- @sap-ux/adp-tooling 1.5.0 → 1.5.1
- @sap-ux/store 2.0.9 → 2.0.10
- @sap-ux/system-access 1.0.27 → 1.0.28
- @sap-ux/ui5-config 1.0.14 → 1.0.15
- @sap-ux/fiori-migration-writer 1.3.3 → 1.3.4
- @sap-ux/flp-config-inquirer 1.1.0 → 1.1.1
- @sap-ux/preview-middleware 1.2.61 → 1.2.62
- @sap-ux/app-config-writer 1.1.44 → 1.1.45
- @sap-ux/telemetry 2.0.23 → 2.0.24
- @sap-ux/abap-deploy-config-writer 1.0.47 → 1.0.48
- @sap-ux/mockserver-config-writer 1.0.32 → 1.0.33
- @sap-ux/odata-service-writer 1.0.35 → 1.0.36
- @sap-ux/project-access 2.3.10 → 2.3.11
- @sap-ux/ui5-test-writer 1.19.36 → 1.19.37
- @sap-ux/inquirer-common 1.1.0 → 1.1.1
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/cap-config-writer 1.0.63 → 1.0.64
- @sap-ux/project-input-validator 1.0.34 → 1.0.35

## 1.6.2

### Patch Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.66 → 1.1.0
- @sap-ux/abap-deploy-config-inquirer 2.0.72 → 2.1.0
- @sap-ux/flp-config-inquirer 1.0.90 → 1.1.0
- @sap-ux/adp-tooling 1.4.6 → 1.5.0
- @sap-ux/fiori-migration-writer 1.3.2 → 1.3.3
- @sap-ux/preview-middleware 1.2.60 → 1.2.61
- @sap-ux/app-config-writer 1.1.44 → 1.1.44
- @sap-ux/ui5-test-writer 1.19.35 → 1.19.36

## 1.6.1

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.59 → 1.2.60
- @sap-ux/app-config-writer 1.1.44 → 1.1.44
- @sap-ux/ui5-test-writer 1.19.34 → 1.19.35

## 1.6.0

### Minor Changes

#### Release Date

2026-12-10

#### Features

- add telemetry to the `migrate` command, aligned with the migration events of the IDE (`MIGRATION_BACKEND_LOAD`, `MIGRATION_SUCCESS`, `MIGRATION_FAILED`, `MIGRATION_COMPLETED`, with `source: 'CLI'`), and add the `telemetry enable|disable|status` command to manage the shared Fiori tools telemetry setting. [[0bfd3be](https://github.com/SAP/open-ux-tools/commit/0bfd3be80eb0cd31f0e4e655010c00683dfd7869)]

### Patch Changes

#### Release Date

2026-12-10

#### Workspace Updates

- @sap-ux/telemetry 2.0.22 → 2.0.23
- @sap-ux/inquirer-common 1.0.65 → 1.0.66
- @sap-ux/abap-deploy-config-inquirer 2.0.71 → 2.0.72
- @sap-ux/cap-config-writer 1.0.62 → 1.0.63
- @sap-ux/flp-config-inquirer 1.0.89 → 1.0.90
- @sap-ux/ui5-test-writer 1.19.33 → 1.19.34
- @sap-ux/adp-tooling 1.4.5 → 1.4.6
- @sap-ux/fiori-migration-writer 1.3.1 → 1.3.2
- @sap-ux/preview-middleware 1.2.58 → 1.2.59
- @sap-ux/app-config-writer 1.1.44 → 1.1.44

## 1.5.43

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/fiori-migration-writer 1.3.0 → 1.3.1
- @sap-ux/abap-deploy-config-writer 1.0.46 → 1.0.47
- @sap-ux/adp-tooling 1.4.4 → 1.4.5
- @sap-ux/app-config-writer 1.1.43 → 1.1.44
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/cap-config-writer 1.0.61 → 1.0.62
- @sap-ux/flp-config-inquirer 1.0.88 → 1.0.89
- @sap-ux/inquirer-common 1.0.64 → 1.0.65
- @sap-ux/mockserver-config-writer 1.0.31 → 1.0.32
- @sap-ux/odata-service-writer 1.0.34 → 1.0.35
- @sap-ux/preview-middleware 1.2.57 → 1.2.58
- @sap-ux/project-input-validator 1.0.33 → 1.0.34
- @sap-ux/system-access 1.0.27 → 1.0.27
- @sap-ux/ui5-test-writer 1.19.32 → 1.19.33
- @sap-ux/abap-deploy-config-inquirer 2.0.70 → 2.0.71

## 1.5.42

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.56 → 1.2.57
- @sap-ux/fiori-migration-writer 1.2.14 → 1.3.0
- @sap-ux/app-config-writer 1.1.43 → 1.1.43
- @sap-ux/ui5-test-writer 1.19.31 → 1.19.32

## 1.5.41

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.2.0
- @sap-ux/abap-deploy-config-inquirer 2.0.69 → 2.0.70
- @sap-ux/adp-tooling 1.4.3 → 1.4.4
- @sap-ux/app-config-writer 1.1.42 → 1.1.43
- @sap-ux/fiori-migration-writer 1.2.13 → 1.2.14
- @sap-ux/flp-config-inquirer 1.0.87 → 1.0.88
- @sap-ux/odata-service-writer 1.0.34 → 1.0.34
- @sap-ux/preview-middleware 1.2.55 → 1.2.56
- @sap-ux/system-access 1.0.26 → 1.0.27
- @sap-ux/cap-config-writer 1.0.60 → 1.0.61
- @sap-ux/inquirer-common 1.0.63 → 1.0.64
- @sap-ux/ui5-test-writer 1.19.30 → 1.19.31
- @sap-ux/abap-deploy-config-writer 1.0.45 → 1.0.46

## 1.5.40

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.4.2 → 1.4.3
- @sap-ux/ui5-config 1.0.13 → 1.0.14
- @sap-ux/fiori-migration-writer 1.2.12 → 1.2.13
- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/project-input-validator 1.0.32 → 1.0.33
- @sap-ux/flp-config-inquirer 1.0.86 → 1.0.87
- @sap-ux/preview-middleware 1.2.54 → 1.2.55
- @sap-ux/abap-deploy-config-inquirer 2.0.68 → 2.0.69
- @sap-ux/abap-deploy-config-writer 1.0.44 → 1.0.45
- @sap-ux/app-config-writer 1.1.41 → 1.1.42
- @sap-ux/mockserver-config-writer 1.0.30 → 1.0.31
- @sap-ux/odata-service-writer 1.0.33 → 1.0.34
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/cap-config-writer 1.0.59 → 1.0.60
- @sap-ux/inquirer-common 1.0.62 → 1.0.63
- @sap-ux/system-access 1.0.26 → 1.0.26
- @sap-ux/ui5-test-writer 1.19.29 → 1.19.30

## 1.5.39

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.19.28 → 1.19.29
- @sap-ux/adp-tooling 1.4.1 → 1.4.2
- @sap-ux/fiori-migration-writer 1.2.11 → 1.2.12
- @sap-ux/preview-middleware 1.2.53 → 1.2.54
- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/flp-config-inquirer 1.0.85 → 1.0.86
- @sap-ux/app-config-writer 1.1.40 → 1.1.41
- @sap-ux/abap-deploy-config-writer 1.0.43 → 1.0.44
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/cap-config-writer 1.0.58 → 1.0.59
- @sap-ux/inquirer-common 1.0.61 → 1.0.62
- @sap-ux/mockserver-config-writer 1.0.29 → 1.0.30
- @sap-ux/odata-service-writer 1.0.32 → 1.0.33
- @sap-ux/project-input-validator 1.0.31 → 1.0.32
- @sap-ux/system-access 1.0.26 → 1.0.26
- @sap-ux/abap-deploy-config-inquirer 2.0.67 → 2.0.68

## 1.5.38

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.11 → 2.1.12
- @sap-ux/project-input-validator 1.0.30 → 1.0.31
- @sap-ux/abap-deploy-config-inquirer 2.0.66 → 2.0.67
- @sap-ux/adp-tooling 1.4.0 → 1.4.1
- @sap-ux/app-config-writer 1.1.39 → 1.1.40
- @sap-ux/fiori-migration-writer 1.2.10 → 1.2.11
- @sap-ux/flp-config-inquirer 1.0.84 → 1.0.85
- @sap-ux/odata-service-writer 1.0.32 → 1.0.32
- @sap-ux/preview-middleware 1.2.52 → 1.2.53
- @sap-ux/system-access 1.0.25 → 1.0.26
- @sap-ux/cap-config-writer 1.0.57 → 1.0.58
- @sap-ux/inquirer-common 1.0.60 → 1.0.61
- @sap-ux/ui5-test-writer 1.19.27 → 1.19.28
- @sap-ux/abap-deploy-config-writer 1.0.42 → 1.0.43

## 1.5.37

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.3.3 → 1.4.0
- @sap-ux/cap-config-writer 1.0.56 → 1.0.57
- @sap-ux/app-config-writer 1.1.38 → 1.1.39
- @sap-ux/fiori-migration-writer 1.2.9 → 1.2.10
- @sap-ux/ui5-test-writer 1.19.26 → 1.19.27
- @sap-ux/flp-config-inquirer 1.0.83 → 1.0.84
- @sap-ux/preview-middleware 1.2.51 → 1.2.52

## 1.5.36

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.3.2 → 1.3.3
- @sap-ux/preview-middleware 1.2.50 → 1.2.51
- @sap-ux/fiori-migration-writer 1.2.8 → 1.2.9
- @sap-ux/flp-config-inquirer 1.0.82 → 1.0.83
- @sap-ux/app-config-writer 1.1.38 → 1.1.38
- @sap-ux/ui5-test-writer 1.19.25 → 1.19.26

## 1.5.35

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/abap-deploy-config-inquirer 2.0.65 → 2.0.66
- @sap-ux/adp-tooling 1.3.1 → 1.3.2
- @sap-ux/app-config-writer 1.1.37 → 1.1.38
- @sap-ux/axios-extension 2.1.10 → 2.1.11
- @sap-ux/fiori-migration-writer 1.2.7 → 1.2.8
- @sap-ux/flp-config-inquirer 1.0.81 → 1.0.82
- @sap-ux/inquirer-common 1.0.59 → 1.0.60
- @sap-ux/nodejs-utils 1.0.16 → 1.0.17
- @sap-ux/preview-middleware 1.2.49 → 1.2.50
- @sap-ux/system-access 1.0.24 → 1.0.25
- @sap-ux/odata-service-writer 1.0.32 → 1.0.32
- @sap-ux/cap-config-writer 1.0.55 → 1.0.56
- @sap-ux/ui5-test-writer 1.19.24 → 1.19.25
- @sap-ux/abap-deploy-config-writer 1.0.41 → 1.0.42

## 1.5.34

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.64 → 2.0.65

## 1.5.33

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.9 → 2.1.10
- @sap-ux/fiori-migration-writer 1.2.6 → 1.2.7
- @sap-ux/odata-service-writer 1.0.31 → 1.0.32
- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/abap-deploy-config-inquirer 2.0.63 → 2.0.64
- @sap-ux/adp-tooling 1.3.0 → 1.3.1
- @sap-ux/app-config-writer 1.1.36 → 1.1.37
- @sap-ux/flp-config-inquirer 1.0.80 → 1.0.81
- @sap-ux/preview-middleware 1.2.48 → 1.2.49
- @sap-ux/system-access 1.0.23 → 1.0.24
- @sap-ux/inquirer-common 1.0.58 → 1.0.59
- @sap-ux/abap-deploy-config-writer 1.0.40 → 1.0.41
- @sap-ux/cap-config-writer 1.0.54 → 1.0.55
- @sap-ux/mockserver-config-writer 1.0.28 → 1.0.29
- @sap-ux/project-input-validator 1.0.29 → 1.0.30
- @sap-ux/ui5-test-writer 1.19.23 → 1.19.24

## 1.5.32

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.2.5 → 1.3.0
- @sap-ux/fiori-migration-writer 1.2.5 → 1.2.6
- @sap-ux/flp-config-inquirer 1.0.79 → 1.0.80
- @sap-ux/preview-middleware 1.2.47 → 1.2.48
- @sap-ux/app-config-writer 1.1.36 → 1.1.36
- @sap-ux/ui5-test-writer 1.19.22 → 1.19.23

## 1.5.31

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.2.4 → 1.2.5
- @sap-ux/axios-extension 2.1.8 → 2.1.9
- @sap-ux/fiori-migration-writer 1.2.4 → 1.2.5
- @sap-ux/flp-config-inquirer 1.0.78 → 1.0.79
- @sap-ux/preview-middleware 1.2.46 → 1.2.47
- @sap-ux/abap-deploy-config-inquirer 2.0.62 → 2.0.63
- @sap-ux/app-config-writer 1.1.35 → 1.1.36
- @sap-ux/odata-service-writer 1.0.31 → 1.0.31
- @sap-ux/system-access 1.0.22 → 1.0.23
- @sap-ux/ui5-test-writer 1.19.21 → 1.19.22
- @sap-ux/cap-config-writer 1.0.53 → 1.0.54
- @sap-ux/inquirer-common 1.0.57 → 1.0.58
- @sap-ux/abap-deploy-config-writer 1.0.39 → 1.0.40

## 1.5.30

### Patch Changes

#### Dependency Updates

- Upgrade dotenv 18.0.8→18.0.10, semver 7.8.5→7.8.6, sanitize-html 2.18.1→2.18.2, sanitize-filename 1.6.4→1.6.5, xml-formatter 3.7.0→3.7.1, fast-xml-validator 1.4.2→1.4.4, applicationinsights 3.17.0→3.17.1, @ui5/fs 4.0.6→4.0.7, @zowe/secrets-for-zowe-sdk 8.35.3→8.39.1, xpath 0.0.36→0.1.0 [[df4b038](https://github.com/SAP/open-ux-tools/commit/df4b038c7178d0e373aef0a7036b294c465eae8d)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-writer 1.0.38 → 1.0.39
- @sap-ux/cap-config-writer 1.0.52 → 1.0.53
- @sap-ux/app-config-writer 1.1.34 → 1.1.35
- @sap-ux/fiori-migration-writer 1.2.3 → 1.2.4
- @sap-ux/inquirer-common 1.0.56 → 1.0.57
- @sap-ux/nodejs-utils 1.0.15 → 1.0.16
- @sap-ux/odata-service-writer 1.0.30 → 1.0.31
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/ui5-config 1.0.12 → 1.0.13
- @sap-ux/adp-tooling 1.2.3 → 1.2.4
- @sap-ux/store 2.0.8 → 2.0.9
- @sap-ux/axios-extension 2.1.7 → 2.1.8
- @sap-ux/preview-middleware 1.2.45 → 1.2.46
- @sap-ux/abap-deploy-config-inquirer 2.0.61 → 2.0.62
- @sap-ux/flp-config-inquirer 1.0.77 → 1.0.78
- @sap-ux/ui5-test-writer 1.19.20 → 1.19.21
- @sap-ux/mockserver-config-writer 1.0.27 → 1.0.28
- @sap-ux/project-input-validator 1.0.28 → 1.0.29
- @sap-ux/system-access 1.0.21 → 1.0.22

## 1.5.29

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.6 → 2.1.7
- @sap-ux/abap-deploy-config-inquirer 2.0.60 → 2.0.61
- @sap-ux/app-config-writer 1.1.33 → 1.1.34
- @sap-ux/adp-tooling 1.2.2 → 1.2.3
- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.55 → 1.0.56
- @sap-ux/ui5-config 1.0.11 → 1.0.12
- @sap-ux/preview-middleware 1.2.44 → 1.2.45
- @sap-ux/fiori-migration-writer 1.2.2 → 1.2.3
- @sap-ux/flp-config-inquirer 1.0.76 → 1.0.77
- @sap-ux/odata-service-writer 1.0.29 → 1.0.30
- @sap-ux/system-access 1.0.20 → 1.0.21
- @sap-ux/project-access 2.3.4 → 2.3.5
- @sap-ux/ui5-test-writer 1.19.19 → 1.19.20
- @sap-ux/nodejs-utils 1.0.14 → 1.0.15
- @sap-ux/abap-deploy-config-writer 1.0.37 → 1.0.38
- @sap-ux/mockserver-config-writer 1.0.26 → 1.0.27
- @sap-ux/cap-config-writer 1.0.51 → 1.0.52
- @sap-ux/project-input-validator 1.0.27 → 1.0.28

## 1.5.28

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.43 → 1.2.44
- @sap-ux/app-config-writer 1.1.33 → 1.1.33
- @sap-ux/ui5-test-writer 1.19.18 → 1.19.19

## 1.5.27

### Patch Changes

#### Release Date

2026-11-18

#### Workspace Updates

- @sap-ux/fiori-migration-writer 1.2.1 → 1.2.2
- @sap-ux/preview-middleware 1.2.43 → 1.2.43

## 1.5.26

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-migration-writer 1.2.0 → 1.2.1

## 1.5.25

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.42 → 1.2.43
- @sap-ux/ui5-test-writer 1.19.17 → 1.19.18
- @sap-ux/app-config-writer 1.1.33 → 1.1.33

## 1.5.24

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.19.16 → 1.19.17

## 1.5.23

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.41 → 1.2.42
- @sap-ux/app-config-writer 1.1.33 → 1.1.33
- @sap-ux/ui5-test-writer 1.19.15 → 1.19.16

## 1.5.22

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-migration-writer 1.1.0 → 1.2.0
- @sap-ux/abap-deploy-config-inquirer 2.0.59 → 2.0.60
- @sap-ux/cap-config-writer 1.0.50 → 1.0.51
- @sap-ux/flp-config-inquirer 1.0.75 → 1.0.76
- @sap-ux/inquirer-common 1.0.54 → 1.0.55
- @sap-ux/ui5-test-writer 1.19.14 → 1.19.15
- @sap-ux/adp-tooling 1.2.1 → 1.2.2
- @sap-ux/preview-middleware 1.2.40 → 1.2.41
- @sap-ux/app-config-writer 1.1.33 → 1.1.33

## 1.5.21

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.39 → 1.2.40
- @sap-ux/app-config-writer 1.1.33 → 1.1.33
- @sap-ux/ui5-test-writer 1.19.13 → 1.19.14

## 1.5.20

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.19.12 → 1.19.13

## 1.5.19

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.38 → 1.2.39
- @sap-ux/fiori-migration-writer 1.0.0 → 1.1.0
- @sap-ux/app-config-writer 1.1.33 → 1.1.33
- @sap-ux/ui5-test-writer 1.19.11 → 1.19.12
- @sap-ux/abap-deploy-config-inquirer 2.0.58 → 2.0.59
- @sap-ux/cap-config-writer 1.0.49 → 1.0.50
- @sap-ux/flp-config-inquirer 1.0.74 → 1.0.75
- @sap-ux/inquirer-common 1.0.53 → 1.0.54
- @sap-ux/adp-tooling 1.2.0 → 1.2.1

## 1.5.18

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-migration-writer 0.0.16 → 1.0.0

## 1.5.17

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-migration-writer 0.0.15 → 0.0.16

## 1.5.16

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.37 → 1.2.38
- @sap-ux/app-config-writer 1.1.33 → 1.1.33
- @sap-ux/ui5-test-writer 1.19.10 → 1.19.11

## 1.5.15

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.1.1 → 1.2.0
- @sap-ux/fiori-migration-writer 0.0.14 → 0.0.15
- @sap-ux/flp-config-inquirer 1.0.73 → 1.0.74
- @sap-ux/preview-middleware 1.2.36 → 1.2.37
- @sap-ux/app-config-writer 1.1.33 → 1.1.33
- @sap-ux/ui5-test-writer 1.19.9 → 1.19.10

## 1.5.14

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.35 → 1.2.36
- @sap-ux/app-config-writer 1.1.33 → 1.1.33
- @sap-ux/ui5-test-writer 1.19.8 → 1.19.9

## 1.5.13

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.5 → 2.1.6
- @sap-ux/preview-middleware 1.2.34 → 1.2.35
- @sap-ux/abap-deploy-config-inquirer 2.0.57 → 2.0.58
- @sap-ux/adp-tooling 1.1.0 → 1.1.1
- @sap-ux/app-config-writer 1.1.32 → 1.1.33
- @sap-ux/fiori-migration-writer 0.0.13 → 0.0.14
- @sap-ux/flp-config-inquirer 1.0.72 → 1.0.73
- @sap-ux/odata-service-writer 1.0.29 → 1.0.29
- @sap-ux/system-access 1.0.19 → 1.0.20
- @sap-ux/ui5-test-writer 1.19.7 → 1.19.8
- @sap-ux/cap-config-writer 1.0.48 → 1.0.49
- @sap-ux/inquirer-common 1.0.52 → 1.0.53
- @sap-ux/abap-deploy-config-writer 1.0.36 → 1.0.37

## 1.5.12

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.33 → 1.2.34
- @sap-ux/fiori-migration-writer 0.0.12 → 0.0.13
- @sap-ux/adp-tooling 1.0.71 → 1.1.0
- @sap-ux/app-config-writer 1.1.31 → 1.1.32
- @sap-ux/ui5-test-writer 1.19.6 → 1.19.7
- @sap-ux/flp-config-inquirer 1.0.71 → 1.0.72
- @sap-ux/inquirer-common 1.0.51 → 1.0.52
- @sap-ux/abap-deploy-config-inquirer 2.0.56 → 2.0.57
- @sap-ux/cap-config-writer 1.0.47 → 1.0.48
- @sap-ux/project-access 2.3.3 → 2.3.4
- @sap-ux/abap-deploy-config-writer 1.0.35 → 1.0.36
- @sap-ux/axios-extension 2.1.5 → 2.1.5
- @sap-ux/mockserver-config-writer 1.0.25 → 1.0.26
- @sap-ux/odata-service-writer 1.0.28 → 1.0.29
- @sap-ux/project-input-validator 1.0.26 → 1.0.27
- @sap-ux/system-access 1.0.19 → 1.0.19

## 1.5.11

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.70 → 1.0.71
- @sap-ux/preview-middleware 1.2.32 → 1.2.33
- @sap-ux/fiori-migration-writer 0.0.11 → 0.0.12
- @sap-ux/flp-config-inquirer 1.0.70 → 1.0.71
- @sap-ux/app-config-writer 1.1.31 → 1.1.31
- @sap-ux/ui5-test-writer 1.19.5 → 1.19.6

## 1.5.10

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.55 → 2.0.56
- @sap-ux/adp-tooling 1.0.69 → 1.0.70
- @sap-ux/app-config-writer 1.1.30 → 1.1.31
- @sap-ux/cap-config-writer 1.0.46 → 1.0.47
- @sap-ux/fiori-migration-writer 0.0.10 → 0.0.11
- @sap-ux/flp-config-inquirer 1.0.69 → 1.0.70
- @sap-ux/inquirer-common 1.0.50 → 1.0.51
- @sap-ux/mockserver-config-writer 1.0.24 → 1.0.25
- @sap-ux/nodejs-utils 1.0.13 → 1.0.14
- @sap-ux/odata-service-writer 1.0.27 → 1.0.28
- @sap-ux/project-input-validator 1.0.25 → 1.0.26
- @sap-ux/store 2.0.7 → 2.0.8
- @sap-ux/ui5-test-writer 1.19.4 → 1.19.5
- @sap-ux/preview-middleware 1.2.31 → 1.2.32
- @sap-ux/axios-extension 2.1.4 → 2.1.5
- @sap-ux/system-access 1.0.18 → 1.0.19
- @sap-ux/ui5-config 1.0.10 → 1.0.11
- @sap-ux/abap-deploy-config-writer 1.0.34 → 1.0.35
- @sap-ux/project-access 2.3.2 → 2.3.3

## 1.5.9

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.68 → 1.0.69
- @sap-ux/fiori-migration-writer 0.0.9 → 0.0.10
- @sap-ux/flp-config-inquirer 1.0.68 → 1.0.69
- @sap-ux/preview-middleware 1.2.30 → 1.2.31
- @sap-ux/app-config-writer 1.1.30 → 1.1.30
- @sap-ux/ui5-test-writer 1.19.3 → 1.19.4

## 1.5.8

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-migration-writer 0.0.8 → 0.0.9

## 1.5.7

### Patch Changes

#### Release Date

2026-10-28

#### Dependency Updates

- Upgrade diff 8.0.4 → 9.0.0 [[bdccc10](https://github.com/SAP/open-ux-tools/commit/bdccc104a9d9e74975bae38254cd9108591c7cc0)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.3 → 2.1.4
- @sap-ux/odata-service-writer 1.0.26 → 1.0.27
- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/fiori-migration-writer 0.0.7 → 0.0.8
- @sap-ux/nodejs-utils 1.0.12 → 1.0.13
- @sap-ux/abap-deploy-config-inquirer 2.0.54 → 2.0.55
- @sap-ux/adp-tooling 1.0.67 → 1.0.68
- @sap-ux/app-config-writer 1.1.29 → 1.1.30
- @sap-ux/flp-config-inquirer 1.0.67 → 1.0.68
- @sap-ux/preview-middleware 1.2.29 → 1.2.30
- @sap-ux/system-access 1.0.17 → 1.0.18
- @sap-ux/inquirer-common 1.0.49 → 1.0.50
- @sap-ux/abap-deploy-config-writer 1.0.33 → 1.0.34
- @sap-ux/cap-config-writer 1.0.45 → 1.0.46
- @sap-ux/mockserver-config-writer 1.0.23 → 1.0.24
- @sap-ux/project-input-validator 1.0.24 → 1.0.25
- @sap-ux/ui5-test-writer 1.19.2 → 1.19.3

## 1.5.6

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.66 → 1.0.67
- @sap-ux/preview-middleware 1.2.28 → 1.2.29
- @sap-ux/fiori-migration-writer 0.0.6 → 0.0.7
- @sap-ux/flp-config-inquirer 1.0.66 → 1.0.67
- @sap-ux/app-config-writer 1.1.29 → 1.1.29
- @sap-ux/ui5-test-writer 1.19.1 → 1.19.2

## 1.5.5

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-migration-writer 0.0.5 → 0.0.6

## 1.5.4

### Patch Changes

#### Dependency Updates

- Upgrade dotenv 17.4.2 → 18.0.8 [[c12e096](https://github.com/SAP/open-ux-tools/commit/c12e096b48bd3ebc18afc8bcae5f9825974bb55c)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/preview-middleware 1.2.27 → 1.2.28
- @sap-ux/ui5-test-writer 1.19.0 → 1.19.1
- @sap-ux/abap-deploy-config-inquirer 2.0.53 → 2.0.54
- @sap-ux/adp-tooling 1.0.65 → 1.0.66
- @sap-ux/app-config-writer 1.1.28 → 1.1.29
- @sap-ux/axios-extension 2.1.2 → 2.1.3
- @sap-ux/fiori-migration-writer 0.0.4 → 0.0.5
- @sap-ux/flp-config-inquirer 1.0.65 → 1.0.66
- @sap-ux/inquirer-common 1.0.48 → 1.0.49
- @sap-ux/nodejs-utils 1.0.11 → 1.0.12
- @sap-ux/system-access 1.0.16 → 1.0.17
- @sap-ux/odata-service-writer 1.0.26 → 1.0.26
- @sap-ux/cap-config-writer 1.0.44 → 1.0.45
- @sap-ux/abap-deploy-config-writer 1.0.32 → 1.0.33

## 1.5.3

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.18.3 → 1.19.0
- @sap-ux/fiori-migration-writer 0.0.4 → 0.0.4

## 1.5.2

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.18.2 → 1.18.3

## 1.5.1

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-migration-writer 0.0.3 → 0.0.4

## 1.5.0

### Minor Changes

#### Release Date

2026-10-16

#### Features

- Add `migrate` CLI command for converting WebIDE projects to Fiori tools format

    **New Command: `sap-ux migrate`**
    Migrate legacy WebIDE Fiori projects (SAP Web IDE, Build Work Zone, etc.) to modern Fiori tools format with UI5 tooling support.
    Features:
    - Interactive migration prompts for missing configuration
    - Path validation with security checks
    - Support for destination, hostname, SAP client, UI5 version overrides
    - Comprehensive error handling and user feedback
    - Full test coverage (293 test cases)
      Usage:

    ```sh
    npx @sap-ux/create@latest migrate /path/to/project --destination MY_SYSTEM
    ```

    Migration includes:
    - neo-app.json → ui5.yaml conversion
    - UI5 dependencies in package.json
    - Backend proxy configuration
    - Launch configuration for testing
    - TypeScript setup (if applicable)
      Depends on @sap-ux/fiori-migration-writer package. [[4576e3a](https://github.com/SAP/open-ux-tools/commit/4576e3a0ff7b421483ad004bd7556a75a1c9c3e3)]

### Patch Changes

#### Release Date

2026-10-16

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.64 → 1.0.65
- @sap-ux/axios-extension 2.1.1 → 2.1.2
- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/inquirer-common 1.0.47 → 1.0.48
- @sap-ux/ui5-config 1.0.9 → 1.0.10
- @sap-ux/fiori-migration-writer 0.0.2 → 0.0.3
- @sap-ux/flp-config-inquirer 1.0.64 → 1.0.65
- @sap-ux/preview-middleware 1.2.26 → 1.2.27
- @sap-ux/abap-deploy-config-inquirer 2.0.52 → 2.0.53
- @sap-ux/app-config-writer 1.1.27 → 1.1.28
- @sap-ux/odata-service-writer 1.0.25 → 1.0.26
- @sap-ux/system-access 1.0.15 → 1.0.16
- @sap-ux/nodejs-utils 1.0.10 → 1.0.11
- @sap-ux/abap-deploy-config-writer 1.0.31 → 1.0.32
- @sap-ux/mockserver-config-writer 1.0.22 → 1.0.23
- @sap-ux/project-access 2.3.0 → 2.3.1
- @sap-ux/cap-config-writer 1.0.43 → 1.0.44
- @sap-ux/ui5-test-writer 1.18.1 → 1.18.2
- @sap-ux/project-input-validator 1.0.23 → 1.0.24

## 1.4.18

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.1
- @sap-ux/adp-tooling 1.0.63 → 1.0.64
- @sap-ux/abap-deploy-config-inquirer 2.0.51 → 2.0.52
- @sap-ux/app-config-writer 1.1.26 → 1.1.27
- @sap-ux/flp-config-inquirer 1.0.63 → 1.0.64
- @sap-ux/odata-service-writer 1.0.25 → 1.0.25
- @sap-ux/preview-middleware 1.2.25 → 1.2.26
- @sap-ux/system-access 1.0.14 → 1.0.15
- @sap-ux/cap-config-writer 1.0.42 → 1.0.43
- @sap-ux/inquirer-common 1.0.46 → 1.0.47
- @sap-ux/ui5-test-writer 1.18.0 → 1.18.1
- @sap-ux/abap-deploy-config-writer 1.0.30 → 1.0.31

## 1.4.17

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.17.0 → 1.18.0

## 1.4.16

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.16.3 → 1.17.0

## 1.4.15

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.16.2 → 1.16.3

## 1.4.14

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/abap-deploy-config-writer 1.0.29 → 1.0.30
- @sap-ux/adp-tooling 1.0.62 → 1.0.63
- @sap-ux/app-config-writer 1.1.25 → 1.1.26
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/cap-config-writer 1.0.41 → 1.0.42
- @sap-ux/flp-config-inquirer 1.0.62 → 1.0.63
- @sap-ux/inquirer-common 1.0.45 → 1.0.46
- @sap-ux/mockserver-config-writer 1.0.21 → 1.0.22
- @sap-ux/odata-service-writer 1.0.24 → 1.0.25
- @sap-ux/preview-middleware 1.2.24 → 1.2.25
- @sap-ux/project-input-validator 1.0.22 → 1.0.23
- @sap-ux/system-access 1.0.14 → 1.0.14
- @sap-ux/ui5-test-writer 1.16.1 → 1.16.2
- @sap-ux/abap-deploy-config-inquirer 2.0.50 → 2.0.51

## 1.4.13

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.61 → 1.0.62
- @sap-ux/flp-config-inquirer 1.0.61 → 1.0.62
- @sap-ux/preview-middleware 1.2.23 → 1.2.24
- @sap-ux/app-config-writer 1.1.25 → 1.1.25
- @sap-ux/ui5-test-writer 1.16.0 → 1.16.1

## 1.4.12

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.15.7 → 1.16.0

## 1.4.11

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.15.6 → 1.15.7

## 1.4.10

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.60 → 1.0.61
- @sap-ux/preview-middleware 1.2.22 → 1.2.23
- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/flp-config-inquirer 1.0.60 → 1.0.61
- @sap-ux/app-config-writer 1.1.24 → 1.1.25
- @sap-ux/ui5-test-writer 1.15.5 → 1.15.6
- @sap-ux/abap-deploy-config-writer 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/cap-config-writer 1.0.40 → 1.0.41
- @sap-ux/inquirer-common 1.0.44 → 1.0.45
- @sap-ux/mockserver-config-writer 1.0.20 → 1.0.21
- @sap-ux/odata-service-writer 1.0.23 → 1.0.24
- @sap-ux/project-input-validator 1.0.21 → 1.0.22
- @sap-ux/system-access 1.0.14 → 1.0.14
- @sap-ux/abap-deploy-config-inquirer 2.0.49 → 2.0.50

## 1.4.9

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.21 → 1.2.22
- @sap-ux/app-config-writer 1.1.24 → 1.1.24
- @sap-ux/ui5-test-writer 1.15.4 → 1.15.5

## 1.4.8

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.15.3 → 1.15.4

## 1.4.7

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.59 → 1.0.60
- @sap-ux/flp-config-inquirer 1.0.59 → 1.0.60
- @sap-ux/preview-middleware 1.2.20 → 1.2.21
- @sap-ux/app-config-writer 1.1.24 → 1.1.24
- @sap-ux/ui5-test-writer 1.15.2 → 1.15.3

## 1.4.6

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.19 → 1.2.20
- @sap-ux/app-config-writer 1.1.24 → 1.1.24
- @sap-ux/ui5-test-writer 1.15.1 → 1.15.2

## 1.4.5

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.20 → 1.0.21
- @sap-ux/adp-tooling 1.0.58 → 1.0.59
- @sap-ux/flp-config-inquirer 1.0.58 → 1.0.59
- @sap-ux/preview-middleware 1.2.18 → 1.2.19
- @sap-ux/app-config-writer 1.1.24 → 1.1.24
- @sap-ux/ui5-test-writer 1.15.0 → 1.15.1

## 1.4.4

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.14.0 → 1.15.0

## 1.4.3

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.13.4 → 1.14.0

## 1.4.2

### Patch Changes

#### Release Date

2026-09-22

#### Bug Fixes

- apply i18n text review feedback for clarity and consistency [[c84c818](https://github.com/SAP/open-ux-tools/commit/c84c818790fe1fadb7ff020e67f06efc68873b6d)]

## 1.4.1

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.57 → 1.0.58
- @sap-ux/preview-middleware 1.2.17 → 1.2.18
- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/flp-config-inquirer 1.0.57 → 1.0.58
- @sap-ux/app-config-writer 1.1.23 → 1.1.24
- @sap-ux/ui5-test-writer 1.13.3 → 1.13.4
- @sap-ux/abap-deploy-config-writer 1.0.27 → 1.0.28
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/cap-config-writer 1.0.39 → 1.0.40
- @sap-ux/inquirer-common 1.0.43 → 1.0.44
- @sap-ux/mockserver-config-writer 1.0.19 → 1.0.20
- @sap-ux/odata-service-writer 1.0.22 → 1.0.23
- @sap-ux/project-input-validator 1.0.19 → 1.0.20
- @sap-ux/system-access 1.0.14 → 1.0.14
- @sap-ux/abap-deploy-config-inquirer 2.0.48 → 2.0.49

## 1.4.0

### Minor Changes

#### Release Date

2026-09-22

#### Bug Fixes

- system management CLI improvements

    - Add `--skip-credentials-prompt` flag for non-basic auth
    - Add i18n localization
    - Implement HTTP connection check with error handling
    - Add smart URL lookup (prompt when multiple systems match)
    - Add "Clear Credentials" option
    - Fix re-entrance ticket authentication message display [[77ac0e2](https://github.com/SAP/open-ux-tools/commit/77ac0e2629ef9e95e72723c5a7a31c28aa2a1405)]

## 1.3.28

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.42 → 1.0.43
- @sap-ux/abap-deploy-config-inquirer 2.0.47 → 2.0.48
- @sap-ux/cap-config-writer 1.0.38 → 1.0.39
- @sap-ux/flp-config-inquirer 1.0.56 → 1.0.57
- @sap-ux/ui5-test-writer 1.13.2 → 1.13.3
- @sap-ux/adp-tooling 1.0.56 → 1.0.57
- @sap-ux/preview-middleware 1.2.16 → 1.2.17
- @sap-ux/app-config-writer 1.1.23 → 1.1.23

## 1.3.27

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.15 → 1.2.16
- @sap-ux/adp-tooling 1.0.55 → 1.0.56
- @sap-ux/app-config-writer 1.1.23 → 1.1.23
- @sap-ux/ui5-test-writer 1.13.1 → 1.13.2
- @sap-ux/flp-config-inquirer 1.0.55 → 1.0.56

## 1.3.26

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.46 → 2.0.47
- @sap-ux/inquirer-common 1.0.41 → 1.0.42
- @sap-ux/adp-tooling 1.0.54 → 1.0.55
- @sap-ux/flp-config-inquirer 1.0.54 → 1.0.55
- @sap-ux/preview-middleware 1.2.14 → 1.2.15
- @sap-ux/app-config-writer 1.1.23 → 1.1.23
- @sap-ux/ui5-test-writer 1.13.0 → 1.13.1

## 1.3.25

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.12.1 → 1.13.0

## 1.3.24

### Patch Changes

#### Workspace Updates

- @sap-ux/app-config-writer 1.1.22 → 1.1.23

## 1.3.23

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.53 → 1.0.54
- @sap-ux/axios-extension 2.0.10 → 2.1.0
- @sap-ux/flp-config-inquirer 1.0.53 → 1.0.54
- @sap-ux/preview-middleware 1.2.13 → 1.2.14
- @sap-ux/abap-deploy-config-inquirer 2.0.45 → 2.0.46
- @sap-ux/app-config-writer 1.1.21 → 1.1.22
- @sap-ux/odata-service-writer 1.0.22 → 1.0.22
- @sap-ux/system-access 1.0.13 → 1.0.14
- @sap-ux/ui5-test-writer 1.12.0 → 1.12.1
- @sap-ux/cap-config-writer 1.0.37 → 1.0.38
- @sap-ux/inquirer-common 1.0.40 → 1.0.41
- @sap-ux/abap-deploy-config-writer 1.0.26 → 1.0.27

## 1.3.22

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.11.0 → 1.12.0

## 1.3.21

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.10.7 → 1.11.0

## 1.3.20

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.10.6 → 1.10.7

## 1.3.19

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.10.5 → 1.10.6

## 1.3.18

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.10.4 → 1.10.5

## 1.3.17

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.12 → 1.2.13
- @sap-ux/app-config-writer 1.1.21 → 1.1.21
- @sap-ux/ui5-test-writer 1.10.3 → 1.10.4

## 1.3.16

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/abap-deploy-config-writer 1.0.25 → 1.0.26
- @sap-ux/adp-tooling 1.0.52 → 1.0.53
- @sap-ux/app-config-writer 1.1.20 → 1.1.21
- @sap-ux/axios-extension 2.0.10 → 2.0.10
- @sap-ux/cap-config-writer 1.0.36 → 1.0.37
- @sap-ux/flp-config-inquirer 1.0.52 → 1.0.53
- @sap-ux/inquirer-common 1.0.39 → 1.0.40
- @sap-ux/mockserver-config-writer 1.0.18 → 1.0.19
- @sap-ux/odata-service-writer 1.0.21 → 1.0.22
- @sap-ux/preview-middleware 1.2.11 → 1.2.12
- @sap-ux/project-input-validator 1.0.18 → 1.0.19
- @sap-ux/system-access 1.0.13 → 1.0.13
- @sap-ux/ui5-test-writer 1.10.2 → 1.10.3
- @sap-ux/abap-deploy-config-inquirer 2.0.44 → 2.0.45

## 1.3.15

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.9 → 2.0.10
- @sap-ux/abap-deploy-config-inquirer 2.0.43 → 2.0.44
- @sap-ux/adp-tooling 1.0.51 → 1.0.52
- @sap-ux/app-config-writer 1.1.19 → 1.1.20
- @sap-ux/flp-config-inquirer 1.0.51 → 1.0.52
- @sap-ux/odata-service-writer 1.0.21 → 1.0.21
- @sap-ux/preview-middleware 1.2.10 → 1.2.11
- @sap-ux/system-access 1.0.12 → 1.0.13
- @sap-ux/cap-config-writer 1.0.35 → 1.0.36
- @sap-ux/inquirer-common 1.0.38 → 1.0.39
- @sap-ux/ui5-test-writer 1.10.1 → 1.10.2
- @sap-ux/abap-deploy-config-writer 1.0.24 → 1.0.25

## 1.3.14

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.9 → 1.2.10
- @sap-ux/app-config-writer 1.1.19 → 1.1.19
- @sap-ux/ui5-test-writer 1.10.0 → 1.10.1

## 1.3.13

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.9.6 → 1.10.0

## 1.3.12

### Patch Changes

#### Workspace Updates

- @sap-ux/nodejs-utils 1.0.9 → 1.0.10
- @sap-ux/abap-deploy-config-inquirer 2.0.42 → 2.0.43
- @sap-ux/adp-tooling 1.0.50 → 1.0.51
- @sap-ux/flp-config-inquirer 1.0.50 → 1.0.51
- @sap-ux/preview-middleware 1.2.8 → 1.2.9
- @sap-ux/inquirer-common 1.0.37 → 1.0.38
- @sap-ux/app-config-writer 1.1.19 → 1.1.19
- @sap-ux/ui5-test-writer 1.9.5 → 1.9.6
- @sap-ux/cap-config-writer 1.0.34 → 1.0.35

## 1.3.11

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.2.7 → 1.2.8
- @sap-ux/app-config-writer 1.1.19 → 1.1.19
- @sap-ux/ui5-test-writer 1.9.4 → 1.9.5

## 1.3.10

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.36 → 1.0.37
- @sap-ux/abap-deploy-config-inquirer 2.0.41 → 2.0.42
- @sap-ux/cap-config-writer 1.0.33 → 1.0.34
- @sap-ux/flp-config-inquirer 1.0.49 → 1.0.50
- @sap-ux/ui5-test-writer 1.9.3 → 1.9.4
- @sap-ux/adp-tooling 1.0.49 → 1.0.50
- @sap-ux/preview-middleware 1.2.6 → 1.2.7
- @sap-ux/app-config-writer 1.1.19 → 1.1.19

## 1.3.9

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.6 → 2.0.7
- @sap-ux/preview-middleware 1.2.5 → 1.2.6
- @sap-ux/abap-deploy-config-inquirer 2.0.40 → 2.0.41
- @sap-ux/adp-tooling 1.0.48 → 1.0.49
- @sap-ux/app-config-writer 1.1.18 → 1.1.19
- @sap-ux/system-access 1.0.11 → 1.0.12
- @sap-ux/ui5-config 1.0.9 → 1.0.9
- @sap-ux/ui5-test-writer 1.9.2 → 1.9.3
- @sap-ux/flp-config-inquirer 1.0.48 → 1.0.49
- @sap-ux/abap-deploy-config-writer 1.0.23 → 1.0.24
- @sap-ux/inquirer-common 1.0.35 → 1.0.36
- @sap-ux/cap-config-writer 1.0.32 → 1.0.33

## 1.3.8

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.47 → 1.0.48
- @sap-ux/ui5-config 1.0.8 → 1.0.9
- @sap-ux/ui5-test-writer 1.9.1 → 1.9.2
- @sap-ux/flp-config-inquirer 1.0.47 → 1.0.48
- @sap-ux/preview-middleware 1.2.4 → 1.2.5
- @sap-ux/abap-deploy-config-inquirer 2.0.39 → 2.0.40
- @sap-ux/abap-deploy-config-writer 1.0.22 → 1.0.23
- @sap-ux/app-config-writer 1.1.17 → 1.1.18
- @sap-ux/mockserver-config-writer 1.0.17 → 1.0.18
- @sap-ux/odata-service-writer 1.0.20 → 1.0.21
- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/inquirer-common 1.0.34 → 1.0.35
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/cap-config-writer 1.0.31 → 1.0.32
- @sap-ux/project-input-validator 1.0.17 → 1.0.18
- @sap-ux/system-access 1.0.11 → 1.0.11

## 1.3.7

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.7 → 1.0.8
- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/abap-deploy-config-inquirer 2.0.38 → 2.0.39
- @sap-ux/abap-deploy-config-writer 1.0.21 → 1.0.22
- @sap-ux/adp-tooling 1.0.46 → 1.0.47
- @sap-ux/app-config-writer 1.1.16 → 1.1.17
- @sap-ux/mockserver-config-writer 1.0.16 → 1.0.17
- @sap-ux/odata-service-writer 1.0.19 → 1.0.20
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/cap-config-writer 1.0.30 → 1.0.31
- @sap-ux/flp-config-inquirer 1.0.46 → 1.0.47
- @sap-ux/inquirer-common 1.0.33 → 1.0.34
- @sap-ux/preview-middleware 1.2.3 → 1.2.4
- @sap-ux/project-input-validator 1.0.16 → 1.0.17
- @sap-ux/system-access 1.0.11 → 1.0.11
- @sap-ux/ui5-test-writer 1.9.0 → 1.9.1

## 1.3.6

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.8.2 → 1.9.0

## 1.3.5

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.32 → 1.0.33
- @sap-ux/abap-deploy-config-inquirer 2.0.37 → 2.0.38
- @sap-ux/cap-config-writer 1.0.29 → 1.0.30
- @sap-ux/flp-config-inquirer 1.0.45 → 1.0.46
- @sap-ux/ui5-test-writer 1.8.1 → 1.8.2
- @sap-ux/adp-tooling 1.0.45 → 1.0.46
- @sap-ux/preview-middleware 1.2.2 → 1.2.3
- @sap-ux/app-config-writer 1.1.16 → 1.1.16

## 1.3.4

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.8.0 → 1.8.1

## 1.3.3

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.7.4 → 1.8.0

## 1.3.2

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.18 → 1.0.19
- @sap-ux/axios-extension 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.31 → 1.0.32
- @sap-ux/ui5-test-writer 1.7.3 → 1.7.4
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/adp-tooling 1.0.44 → 1.0.45
- @sap-ux/abap-deploy-config-inquirer 2.0.36 → 2.0.37
- @sap-ux/app-config-writer 1.1.15 → 1.1.16
- @sap-ux/flp-config-inquirer 1.0.44 → 1.0.45
- @sap-ux/preview-middleware 1.2.1 → 1.2.2
- @sap-ux/system-access 1.0.10 → 1.0.11
- @sap-ux/abap-deploy-config-writer 1.0.20 → 1.0.21
- @sap-ux/cap-config-writer 1.0.28 → 1.0.29
- @sap-ux/mockserver-config-writer 1.0.15 → 1.0.16
- @sap-ux/project-input-validator 1.0.15 → 1.0.16

## 1.3.1

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.7.2 → 1.7.3

## 1.3.0

### Minor Changes

#### Release Date

2026-08-19

#### Features

- Add `generate opa5-tests` command to generate OPA5 integration tests for an existing Fiori elements (OData V4) application [[750be80](https://github.com/SAP/open-ux-tools/commit/750be8036bb340d4d50acefad59209f9ae3a573c)]

### Patch Changes

#### Release Date

2026-08-19

#### Workspace Updates

- @sap-ux/ui5-test-writer 1.7.1 → 1.7.2

## 1.2.2

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.43 → 1.0.44
- @sap-ux/preview-middleware 1.2.0 → 1.2.1
- @sap-ux/flp-config-inquirer 1.0.43 → 1.0.44
- @sap-ux/app-config-writer 1.1.15 → 1.1.15

## 1.2.1

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.42 → 1.0.43
- @sap-ux/preview-middleware 1.1.3 → 1.2.0
- @sap-ux/flp-config-inquirer 1.0.42 → 1.0.43
- @sap-ux/app-config-writer 1.1.15 → 1.1.15

## 1.2.0

### Minor Changes

#### Features

- Add update metadata command to refresh local OData service metadata from backend [[a5c33b0](https://github.com/SAP/open-ux-tools/commit/a5c33b05411d86208f77ed3be91c2c1e14991c14)]

### Patch Changes

#### Release Date

2026-08-10

#### Bug Fixes

- Restrict `update service-metadata` to ABAP backend applications with a clear error message [[a5c33b0](https://github.com/SAP/open-ux-tools/commit/a5c33b05411d86208f77ed3be91c2c1e14991c14)]

#### Release Date

2026-08-10

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.17 → 1.0.18
- @sap-ux/adp-tooling 1.0.41 → 1.0.42
- @sap-ux/inquirer-common 1.0.30 → 1.0.31
- @sap-ux/flp-config-inquirer 1.0.41 → 1.0.42
- @sap-ux/preview-middleware 1.1.2 → 1.1.3
- @sap-ux/abap-deploy-config-inquirer 2.0.35 → 2.0.36
- @sap-ux/app-config-writer 1.1.15 → 1.1.15

## 1.1.4

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.34 → 2.0.35
- @sap-ux/inquirer-common 1.0.29 → 1.0.30
- @sap-ux/adp-tooling 1.0.40 → 1.0.41
- @sap-ux/flp-config-inquirer 1.0.40 → 1.0.41
- @sap-ux/preview-middleware 1.1.1 → 1.1.2
- @sap-ux/app-config-writer 1.1.15 → 1.1.15

## 1.1.3

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.6 → 1.0.7
- @sap-ux/abap-deploy-config-inquirer 2.0.33 → 2.0.34
- @sap-ux/abap-deploy-config-writer 1.0.19 → 1.0.20
- @sap-ux/adp-tooling 1.0.39 → 1.0.40
- @sap-ux/app-config-writer 1.1.14 → 1.1.15
- @sap-ux/mockserver-config-writer 1.0.14 → 1.0.15
- @sap-ux/odata-service-writer 1.0.16 → 1.0.17
- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/flp-config-inquirer 1.0.39 → 1.0.40
- @sap-ux/preview-middleware 1.1.0 → 1.1.1
- @sap-ux/inquirer-common 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.0.8 → 2.0.8
- @sap-ux/cap-config-writer 1.0.27 → 1.0.28
- @sap-ux/project-input-validator 1.0.14 → 1.0.15
- @sap-ux/system-access 1.0.10 → 1.0.10

## 1.1.2

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.32 → 2.0.33

## 1.1.1

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.0.49 → 1.1.0
- @sap-ux/app-config-writer 1.1.14 → 1.1.14

## 1.1.0

### Minor Changes

#### Release Date

2026-07-27

#### Features

- Add interactive prompting and connection checking for system management commands

    - Added interactive prompts for `add system`, `update system`, and `remove system` commands when flags are not provided
    - Added connection verification for `add system` and `update system` before saving (with `--skip-check` flag to bypass)
    - Added confirmation prompt for `remove system` (with `--force` flag to bypass)
    - All commands now support both flag-based and fully interactive modes
    - Use centralized `isSystemNameInUse` from @sap-ux/store for global system name uniqueness validation
      BUMP: Rebuild bundle with updated @sap-ux/store [[85fde11](https://github.com/SAP/open-ux-tools/commit/85fde118d01675c9b5d68e612e7bb5ef46aacf91)]

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.5 → 2.0.6
- @sap-ux/abap-deploy-config-inquirer 2.0.31 → 2.0.32
- @sap-ux/adp-tooling 1.0.38 → 1.0.39
- @sap-ux/app-config-writer 1.1.13 → 1.1.14
- @sap-ux/preview-middleware 1.0.48 → 1.0.49
- @sap-ux/system-access 1.0.9 → 1.0.10
- @sap-ux/ui5-config 1.0.6 → 1.0.6
- @sap-ux/flp-config-inquirer 1.0.38 → 1.0.39
- @sap-ux/abap-deploy-config-writer 1.0.18 → 1.0.19
- @sap-ux/inquirer-common 1.0.27 → 1.0.28
- @sap-ux/cap-config-writer 1.0.26 → 1.0.27

## 1.0.62

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/preview-middleware 1.0.47 → 1.0.48
- @sap-ux/axios-extension 2.0.7 → 2.0.8
- @sap-ux/abap-deploy-config-writer 1.0.17 → 1.0.18
- @sap-ux/app-config-writer 1.1.12 → 1.1.13
- @sap-ux/cap-config-writer 1.0.25 → 1.0.26
- @sap-ux/nodejs-utils 1.0.8 → 1.0.9
- @sap-ux/odata-service-writer 1.0.15 → 1.0.16
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/ui5-config 1.0.5 → 1.0.6
- @sap-ux/abap-deploy-config-inquirer 2.0.30 → 2.0.31
- @sap-ux/adp-tooling 1.0.37 → 1.0.38
- @sap-ux/flp-config-inquirer 1.0.37 → 1.0.38
- @sap-ux/system-access 1.0.8 → 1.0.9
- @sap-ux/mockserver-config-writer 1.0.13 → 1.0.14

## 1.0.61

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.29 → 2.0.30
- @sap-ux/adp-tooling 1.0.36 → 1.0.37
- @sap-ux/app-config-writer 1.1.11 → 1.1.12
- @sap-ux/cap-config-writer 1.0.24 → 1.0.25
- @sap-ux/flp-config-inquirer 1.0.36 → 1.0.37
- @sap-ux/mockserver-config-writer 1.0.12 → 1.0.13
- @sap-ux/nodejs-utils 1.0.7 → 1.0.8
- @sap-ux/odata-service-writer 1.0.14 → 1.0.15
- @sap-ux/store 2.0.4 → 2.0.5
- @sap-ux/preview-middleware 1.0.46 → 1.0.47
- @sap-ux/system-access 1.0.7 → 1.0.8
- @sap-ux/ui5-config 1.0.5 → 1.0.5
- @sap-ux/abap-deploy-config-writer 1.0.16 → 1.0.17

## 1.0.60

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.35 → 1.0.36
- @sap-ux/flp-config-inquirer 1.0.35 → 1.0.36
- @sap-ux/preview-middleware 1.0.45 → 1.0.46
- @sap-ux/app-config-writer 1.1.11 → 1.1.11

## 1.0.59

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/abap-deploy-config-writer 1.0.15 → 1.0.16
- @sap-ux/adp-tooling 1.0.34 → 1.0.35
- @sap-ux/app-config-writer 1.1.10 → 1.1.11
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/cap-config-writer 1.0.23 → 1.0.24
- @sap-ux/flp-config-inquirer 1.0.34 → 1.0.35
- @sap-ux/mockserver-config-writer 1.0.11 → 1.0.12
- @sap-ux/odata-service-writer 1.0.13 → 1.0.14
- @sap-ux/preview-middleware 1.0.44 → 1.0.45
- @sap-ux/system-access 1.0.7 → 1.0.7
- @sap-ux/abap-deploy-config-inquirer 2.0.28 → 2.0.29

## 1.0.58

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.0.43 → 1.0.44
- @sap-ux/app-config-writer 1.1.10 → 1.1.10

## 1.0.57

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/abap-deploy-config-writer 1.0.14 → 1.0.15
- @sap-ux/adp-tooling 1.0.33 → 1.0.34
- @sap-ux/app-config-writer 1.1.9 → 1.1.10
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/cap-config-writer 1.0.22 → 1.0.23
- @sap-ux/flp-config-inquirer 1.0.33 → 1.0.34
- @sap-ux/mockserver-config-writer 1.0.10 → 1.0.11
- @sap-ux/odata-service-writer 1.0.12 → 1.0.13
- @sap-ux/preview-middleware 1.0.42 → 1.0.43
- @sap-ux/system-access 1.0.7 → 1.0.7
- @sap-ux/abap-deploy-config-inquirer 2.0.27 → 2.0.28

## 1.0.56

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.26 → 2.0.27

## 1.0.55

### Patch Changes

#### Release Date

2026-07-16

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.25 → 2.0.26
- @sap-ux/cap-config-writer 1.0.21 → 1.0.22
- @sap-ux/flp-config-inquirer 1.0.32 → 1.0.33
- @sap-ux/adp-tooling 1.0.32 → 1.0.33
- @sap-ux/preview-middleware 1.0.41 → 1.0.42
- @sap-ux/app-config-writer 1.1.9 → 1.1.9

## 1.0.54

### Patch Changes

#### Release Date

2026-07-14

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.24 → 2.0.25
- @sap-ux/cap-config-writer 1.0.20 → 1.0.21
- @sap-ux/flp-config-inquirer 1.0.31 → 1.0.32
- @sap-ux/adp-tooling 1.0.31 → 1.0.32
- @sap-ux/preview-middleware 1.0.40 → 1.0.41
- @sap-ux/app-config-writer 1.1.9 → 1.1.9

## 1.0.53

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.30 → 1.0.31
- @sap-ux/flp-config-inquirer 1.0.30 → 1.0.31
- @sap-ux/preview-middleware 1.0.39 → 1.0.40
- @sap-ux/app-config-writer 1.1.9 → 1.1.9

## 1.0.52

### Patch Changes

#### Workspace Updates

- @sap-ux/app-config-writer 1.1.8 → 1.1.9

## 1.0.51

### Patch Changes

#### Bug Fixes

- Use legacy inbound change types for ABAP systems on UI5 1.142 or lower; CF projects always use the new 'appdescr_app_setInbounds' change type [[56fe433](https://github.com/SAP/open-ux-tools/commit/56fe433aebc72d91f2ad5f702ed0125c590f226c)]

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.29 → 1.0.30
- @sap-ux/flp-config-inquirer 1.0.29 → 1.0.30
- @sap-ux/preview-middleware 1.0.38 → 1.0.39
- @sap-ux/app-config-writer 1.1.8 → 1.1.8

## 1.0.50

### Patch Changes

#### Workspace Updates

- @sap-ux/nodejs-utils 1.0.6 → 1.0.7
- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/abap-deploy-config-inquirer 2.0.23 → 2.0.24
- @sap-ux/cap-config-writer 1.0.19 → 1.0.20
- @sap-ux/flp-config-inquirer 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.0.6 → 2.0.7
- @sap-ux/preview-middleware 1.0.37 → 1.0.38
- @sap-ux/adp-tooling 1.0.28 → 1.0.29
- @sap-ux/app-config-writer 1.1.7 → 1.1.8
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/project-access 2.1.6 → 2.1.6
- @sap-ux/store 2.0.3 → 2.0.4
- @sap-ux/system-access 1.0.6 → 1.0.7
- @sap-ux/odata-service-writer 1.0.12 → 1.0.12
- @sap-ux/ui5-config 1.0.5 → 1.0.5
- @sap-ux/abap-deploy-config-writer 1.0.13 → 1.0.14

## 1.0.49

### Patch Changes

#### Workspace Updates

- @sap-ux/app-config-writer 1.1.6 → 1.1.7

## 1.0.48

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.22 → 2.0.23
- @sap-ux/cap-config-writer 1.0.18 → 1.0.19
- @sap-ux/flp-config-inquirer 1.0.27 → 1.0.28
- @sap-ux/adp-tooling 1.0.27 → 1.0.28
- @sap-ux/preview-middleware 1.0.36 → 1.0.37
- @sap-ux/app-config-writer 1.1.6 → 1.1.6

## 1.0.47

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.21 → 2.0.22
- @sap-ux/app-config-writer 1.1.5 → 1.1.6
- @sap-ux/axios-extension 2.0.5 → 2.0.6
- @sap-ux/adp-tooling 1.0.26 → 1.0.27
- @sap-ux/ui5-config 1.0.4 → 1.0.5
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/flp-config-inquirer 1.0.26 → 1.0.27
- @sap-ux/odata-service-writer 1.0.11 → 1.0.12
- @sap-ux/preview-middleware 1.0.35 → 1.0.36
- @sap-ux/system-access 1.0.5 → 1.0.6
- @sap-ux/abap-deploy-config-writer 1.0.12 → 1.0.13
- @sap-ux/mockserver-config-writer 1.0.9 → 1.0.10
- @sap-ux/project-access 2.1.5 → 2.1.6
- @sap-ux/nodejs-utils 1.0.5 → 1.0.6
- @sap-ux/cap-config-writer 1.0.17 → 1.0.18

## 1.0.46

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.10 → 1.0.11
- @sap-ux/abap-deploy-config-inquirer 2.0.20 → 2.0.21
- @sap-ux/abap-deploy-config-writer 1.0.11 → 1.0.12
- @sap-ux/flp-config-inquirer 1.0.25 → 1.0.26
- @sap-ux/preview-middleware 1.0.34 → 1.0.35
- @sap-ux/app-config-writer 1.1.4 → 1.1.5
- @sap-ux/cap-config-writer 1.0.16 → 1.0.17
- @sap-ux/axios-extension 2.0.4 → 2.0.5
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/system-access 1.0.4 → 1.0.5
- @sap-ux/nodejs-utils 1.0.4 → 1.0.5
- @sap-ux/adp-tooling 1.0.25 → 1.0.26
- @sap-ux/ui5-config 1.0.3 → 1.0.4
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/logger 1.0.1 → 1.0.2
- @sap-ux/store 2.0.2 → 2.0.3
- @sap-ux/mockserver-config-writer 1.0.8 → 1.0.9

## 1.0.45

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.19 → 2.0.20

## 1.0.44

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.18 → 2.0.19
- @sap-ux/cap-config-writer 1.0.15 → 1.0.16
- @sap-ux/flp-config-inquirer 1.0.24 → 1.0.25
- @sap-ux/adp-tooling 1.0.24 → 1.0.25
- @sap-ux/preview-middleware 1.0.33 → 1.0.34
- @sap-ux/app-config-writer 1.1.4 → 1.1.4

## 1.0.43

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.17 → 2.0.18
- @sap-ux/cap-config-writer 1.0.14 → 1.0.15
- @sap-ux/flp-config-inquirer 1.0.23 → 1.0.24
- @sap-ux/adp-tooling 1.0.23 → 1.0.24
- @sap-ux/preview-middleware 1.0.32 → 1.0.33
- @sap-ux/app-config-writer 1.1.4 → 1.1.4

## 1.0.42

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/abap-deploy-config-writer 1.0.10 → 1.0.11
- @sap-ux/adp-tooling 1.0.22 → 1.0.23
- @sap-ux/app-config-writer 1.1.3 → 1.1.4
- @sap-ux/axios-extension 2.0.4 → 2.0.4
- @sap-ux/cap-config-writer 1.0.13 → 1.0.14
- @sap-ux/flp-config-inquirer 1.0.22 → 1.0.23
- @sap-ux/mockserver-config-writer 1.0.7 → 1.0.8
- @sap-ux/odata-service-writer 1.0.9 → 1.0.10
- @sap-ux/preview-middleware 1.0.31 → 1.0.32
- @sap-ux/system-access 1.0.4 → 1.0.4
- @sap-ux/abap-deploy-config-inquirer 2.0.16 → 2.0.17

## 1.0.41

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.21 → 1.0.22
- @sap-ux/flp-config-inquirer 1.0.21 → 1.0.22
- @sap-ux/preview-middleware 1.0.30 → 1.0.31
- @sap-ux/app-config-writer 1.1.3 → 1.1.3

## 1.0.40

### Patch Changes

#### Dependency Updates

- Upgrade patch-level dependencies [[aed328d](https://github.com/SAP/open-ux-tools/commit/aed328da8a5c93e226c58e4d7dc14c7c82756259)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-writer 1.0.9 → 1.0.10
- @sap-ux/odata-service-writer 1.0.8 → 1.0.9
- @sap-ux/preview-middleware 1.0.29 → 1.0.30
- @sap-ux/app-config-writer 1.1.2 → 1.1.3
- @sap-ux/axios-extension 2.0.3 → 2.0.4
- @sap-ux/system-access 1.0.3 → 1.0.4
- @sap-ux/adp-tooling 1.0.20 → 1.0.21
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/store 2.0.1 → 2.0.2
- @sap-ux/abap-deploy-config-inquirer 2.0.15 → 2.0.16
- @sap-ux/flp-config-inquirer 1.0.20 → 1.0.21
- @sap-ux/nodejs-utils 1.0.3 → 1.0.4
- @sap-ux/ui5-config 1.0.3 → 1.0.3
- @sap-ux/cap-config-writer 1.0.12 → 1.0.13

## 1.0.39

### Patch Changes

#### Release Date

2026-06-25

#### Bug Fixes

- create cli skill generation only in case of real changes [[6b4e375](https://github.com/SAP/open-ux-tools/commit/6b4e37517739ba4899a8b487d4dabb0dba02b69c)]

## 1.0.38

### Patch Changes

#### Workspace Updates

- @sap-ux/app-config-writer 1.1.1 → 1.1.2

## 1.0.37

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.0.28 → 1.0.29
- @sap-ux/app-config-writer 1.1.1 → 1.1.1

## 1.0.36

### Patch Changes

#### Features

- add skill for usage of @sap-ux/create cli [[2733268](https://github.com/SAP/open-ux-tools/commit/2733268fc635cdef7bded697ecafc5237a59e6b7)]

## 1.0.35

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/app-config-writer 1.1.0 → 1.1.1
- @sap-ux/abap-deploy-config-writer 1.0.8 → 1.0.9
- @sap-ux/adp-tooling 1.0.19 → 1.0.20
- @sap-ux/axios-extension 2.0.3 → 2.0.3
- @sap-ux/cap-config-writer 1.0.11 → 1.0.12
- @sap-ux/flp-config-inquirer 1.0.19 → 1.0.20
- @sap-ux/mockserver-config-writer 1.0.6 → 1.0.7
- @sap-ux/odata-service-writer 1.0.7 → 1.0.8
- @sap-ux/preview-middleware 1.0.27 → 1.0.28
- @sap-ux/system-access 1.0.3 → 1.0.3
- @sap-ux/abap-deploy-config-inquirer 2.0.14 → 2.0.15

## 1.0.34

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.18 → 1.0.19
- @sap-ux/flp-config-inquirer 1.0.18 → 1.0.19
- @sap-ux/preview-middleware 1.0.26 → 1.0.27
- @sap-ux/app-config-writer 1.1.0 → 1.1.0

## 1.0.33

### Patch Changes

#### Workspace Updates

- @sap-ux/app-config-writer 1.0.11 → 1.1.0

## 1.0.32

### Patch Changes

#### Release Date

2026-06-24

#### Workspace Updates

- @sap-ux/preview-middleware 1.0.25 → 1.0.26
- @sap-ux/app-config-writer 1.0.11 → 1.0.11

## 1.0.31

### Patch Changes

#### Workspace Updates

- @sap-ux/app-config-writer 1.0.10 → 1.0.11

## 1.0.30

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.17 → 1.0.18
- @sap-ux/flp-config-inquirer 1.0.17 → 1.0.18
- @sap-ux/preview-middleware 1.0.24 → 1.0.25
- @sap-ux/app-config-writer 1.0.10 → 1.0.10

## 1.0.29

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.13 → 2.0.14

## 1.0.28

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.16 → 1.0.17
- @sap-ux/odata-service-writer 1.0.6 → 1.0.7
- @sap-ux/flp-config-inquirer 1.0.16 → 1.0.17
- @sap-ux/preview-middleware 1.0.23 → 1.0.24
- @sap-ux/app-config-writer 1.0.10 → 1.0.10
- @sap-ux/abap-deploy-config-inquirer 2.0.12 → 2.0.13

## 1.0.27

_Released: 2026-06-16T21:19:36Z_

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.11 → 2.0.12

## 1.0.26

_Released: 2026-06-15T21:05:56Z_

### Patch Changes

#### Workspace Updates

- @sap-ux/preview-middleware 1.0.22 → 1.0.23
- @sap-ux/app-config-writer 1.0.10 → 1.0.10

## 1.0.25

_Released: 2026-06-14T10:40:09Z_

### Patch Changes

- Updated dependencies [adae40d]
    - @sap-ux/preview-middleware@1.0.22
    - @sap-ux/adp-tooling@1.0.16
    - @sap-ux/app-config-writer@1.0.10
    - @sap-ux/flp-config-inquirer@1.0.16

## 1.0.24

_Released: 2026-06-12T19:01:39Z_

### Patch Changes

- Updated dependencies [00ddb82]
    - @sap-ux/preview-middleware@1.0.21
    - @sap-ux/app-config-writer@1.0.10

## 1.0.23

_Released: 2026-06-12T14:48:41Z_

### Patch Changes

- Updated dependencies [d4e24a7]
    - @sap-ux/preview-middleware@1.0.20
    - @sap-ux/app-config-writer@1.0.10

## 1.0.22

_Released: 2026-06-12T10:49:08Z_

### Patch Changes

- Updated dependencies [6e4a71a]
- Updated dependencies [6f3b596]
    - @sap-ux/adp-tooling@1.0.15
    - @sap-ux/preview-middleware@1.0.19
    - @sap-ux/flp-config-inquirer@1.0.15
    - @sap-ux/app-config-writer@1.0.10

## 1.0.21

_Released: 2026-06-12T08:50:00Z_

### Patch Changes

- Updated dependencies [0110219]
    - @sap-ux/preview-middleware@1.0.18
    - @sap-ux/app-config-writer@1.0.10

## 1.0.20

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.3
- @sap-ux/preview-middleware@1.0.17
- @sap-ux/abap-deploy-config-inquirer@2.0.11
- @sap-ux/adp-tooling@1.0.14
- @sap-ux/app-config-writer@1.0.10
- @sap-ux/flp-config-inquirer@1.0.14
- @sap-ux/odata-service-writer@1.0.6
- @sap-ux/system-access@1.0.3
- @sap-ux/cap-config-writer@1.0.11
- @sap-ux/abap-deploy-config-writer@1.0.8

## 1.0.19

_Released: 2026-06-11T13:37:16Z_

### Patch Changes

- Updated dependencies [e66a8a9]
    - @sap-ux/adp-tooling@1.0.13
    - @sap-ux/app-config-writer@1.0.9
    - @sap-ux/flp-config-inquirer@1.0.13
    - @sap-ux/preview-middleware@1.0.16

## 1.0.18

_Released: 2026-06-11T12:06:20Z_

### Patch Changes

- Updated dependencies [28648e0]
    - @sap-ux/app-config-writer@1.0.8

## 1.0.17

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@2.0.10
- @sap-ux/cap-config-writer@1.0.10
- @sap-ux/flp-config-inquirer@1.0.12
- @sap-ux/adp-tooling@1.0.12
- @sap-ux/preview-middleware@1.0.15
- @sap-ux/app-config-writer@1.0.7

## 1.0.16

_Released: 2026-06-10T12:27:36Z_

### Patch Changes

- 9a82ef4: fix(create): correct error message to use 'update system' instead of 'change system'

## 1.0.15

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- Updated dependencies [c8e8f7e]
    - @sap-ux/ui5-config@1.0.3
    - @sap-ux/abap-deploy-config-writer@1.0.7
    - @sap-ux/adp-tooling@1.0.11
    - @sap-ux/abap-deploy-config-inquirer@2.0.9
    - @sap-ux/app-config-writer@1.0.7
    - @sap-ux/mockserver-config-writer@1.0.6
    - @sap-ux/odata-service-writer@1.0.6
    - @sap-ux/project-access@2.1.2
    - @sap-ux/flp-config-inquirer@1.0.11
    - @sap-ux/preview-middleware@1.0.14
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/cap-config-writer@1.0.9
    - @sap-ux/system-access@1.0.2

## 1.0.14

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/abap-deploy-config-inquirer@2.0.8
    - @sap-ux/adp-tooling@1.0.10
    - @sap-ux/app-config-writer@1.0.6
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/flp-config-inquirer@1.0.10
    - @sap-ux/nodejs-utils@1.0.3
    - @sap-ux/preview-middleware@1.0.13
    - @sap-ux/system-access@1.0.2
    - @sap-ux/odata-service-writer@1.0.5
    - @sap-ux/cap-config-writer@1.0.8
    - @sap-ux/abap-deploy-config-writer@1.0.6

## 1.0.13

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@2.0.7
- @sap-ux/cap-config-writer@1.0.7
- @sap-ux/flp-config-inquirer@1.0.9
- @sap-ux/adp-tooling@1.0.9
- @sap-ux/preview-middleware@1.0.12
- @sap-ux/app-config-writer@1.0.5

## 1.0.12

_Released: 2026-06-09T09:41:14Z_

### Patch Changes

- Updated dependencies [bcfe9e3]
    - @sap-ux/preview-middleware@1.0.11
    - @sap-ux/app-config-writer@1.0.5

## 1.0.11

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/cap-config-writer@1.0.6
    - @sap-ux/abap-deploy-config-writer@1.0.5
    - @sap-ux/adp-tooling@1.0.8
    - @sap-ux/app-config-writer@1.0.5
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/flp-config-inquirer@1.0.8
    - @sap-ux/mockserver-config-writer@1.0.5
    - @sap-ux/odata-service-writer@1.0.5
    - @sap-ux/preview-middleware@1.0.10
    - @sap-ux/system-access@1.0.1
    - @sap-ux/abap-deploy-config-inquirer@2.0.6

## 1.0.10

_Released: 2026-06-04T12:10:05Z_

### Patch Changes

- Updated dependencies [fb84c0e]
    - @sap-ux/adp-tooling@1.0.7
    - @sap-ux/flp-config-inquirer@1.0.7
    - @sap-ux/preview-middleware@1.0.9
    - @sap-ux/app-config-writer@1.0.4

## 1.0.9

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- Updated dependencies [b326a9a]
- Updated dependencies [b326a9a]
    - @sap-ux/flp-config-inquirer@1.0.6
    - @sap-ux/project-access@2.1.0
    - @sap-ux/preview-middleware@1.0.8
    - @sap-ux/abap-deploy-config-writer@1.0.4
    - @sap-ux/adp-tooling@1.0.6
    - @sap-ux/app-config-writer@1.0.4
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/cap-config-writer@1.0.5
    - @sap-ux/mockserver-config-writer@1.0.4
    - @sap-ux/odata-service-writer@1.0.4
    - @sap-ux/system-access@1.0.1
    - @sap-ux/abap-deploy-config-inquirer@2.0.5

## 1.0.8

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/abap-deploy-config-inquirer@2.0.4
    - @sap-ux/abap-deploy-config-writer@1.0.3
    - @sap-ux/mockserver-config-writer@1.0.3
    - @sap-ux/odata-service-writer@1.0.3
    - @sap-ux/flp-config-inquirer@1.0.5
    - @sap-ux/preview-middleware@1.0.7
    - @sap-ux/app-config-writer@1.0.3
    - @sap-ux/cap-config-writer@1.0.4
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/project-access@2.0.3
    - @sap-ux/system-access@1.0.1
    - @sap-ux/nodejs-utils@1.0.2
    - @sap-ux/adp-tooling@1.0.5
    - @sap-ux/ui5-config@1.0.2
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/logger@1.0.1
    - @sap-ux/store@2.0.1

## 1.0.7

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- Updated dependencies [9580241]
    - @sap-ux/ui5-config@1.0.1
    - @sap-ux/abap-deploy-config-inquirer@2.0.3
    - @sap-ux/abap-deploy-config-writer@1.0.2
    - @sap-ux/adp-tooling@1.0.4
    - @sap-ux/app-config-writer@1.0.2
    - @sap-ux/mockserver-config-writer@1.0.2
    - @sap-ux/odata-service-writer@1.0.2
    - @sap-ux/project-access@2.0.2
    - @sap-ux/flp-config-inquirer@1.0.4
    - @sap-ux/preview-middleware@1.0.6
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/cap-config-writer@1.0.3
    - @sap-ux/system-access@1.0.0

## 1.0.6

_Released: 2026-06-03T10:10:17Z_

### Patch Changes

- 3140dcc: FIX: replace `change system` with `update system`

## 1.0.5

_Released: 2026-06-02T21:37:28Z_

### Patch Changes

- Updated dependencies [3506d2c]
    - @sap-ux/preview-middleware@1.0.5
    - @sap-ux/app-config-writer@1.0.1

## 1.0.4

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- Updated dependencies [41f327a]
    - @sap-ux/nodejs-utils@1.0.1
    - @sap-ux/abap-deploy-config-inquirer@2.0.2
    - @sap-ux/adp-tooling@1.0.3
    - @sap-ux/flp-config-inquirer@1.0.3
    - @sap-ux/preview-middleware@1.0.4
    - @sap-ux/app-config-writer@1.0.1
    - @sap-ux/cap-config-writer@1.0.2

## 1.0.3

_Released: 2026-06-02T08:56:31Z_

### Patch Changes

- Updated dependencies [a8e4cf0]
    - @sap-ux/adp-tooling@1.0.2
    - @sap-ux/flp-config-inquirer@1.0.2
    - @sap-ux/preview-middleware@1.0.3
    - @sap-ux/app-config-writer@1.0.1

## 1.0.2

_Released: 2026-06-01T17:22:37Z_

### Patch Changes

- Updated dependencies [8024912]
    - @sap-ux/preview-middleware@1.0.2
    - @sap-ux/app-config-writer@1.0.1

## 1.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/abap-deploy-config-writer@1.0.1
    - @sap-ux/adp-tooling@1.0.1
    - @sap-ux/app-config-writer@1.0.1
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/cap-config-writer@1.0.1
    - @sap-ux/flp-config-inquirer@1.0.1
    - @sap-ux/mockserver-config-writer@1.0.1
    - @sap-ux/odata-service-writer@1.0.1
    - @sap-ux/preview-middleware@1.0.1
    - @sap-ux/system-access@1.0.0
    - @sap-ux/abap-deploy-config-inquirer@2.0.1

## 1.0.0

_Released: 2026-05-30T20:54:07Z_

### Major Changes

- 32609a7: # Migration to ECMAScript Modules (ESM)

    Packages in the SAP Open UX Tools monorepo have been migrated from CommonJS (CJS) to ECMAScript Modules (ESM) with NodeNext module resolution.

    '@sap-ux/backend-proxy-middleware-cf' is experimental and will remain at major version 0.
    '@sap-ux/generator-odata-downloader' is a top level yeoman generator and will remain as CJS until validation as ESM is done.

    ## What Changed
    - **Module System**: Most packages now use native ESM (`"type": "module"` in package.json)
    - **TypeScript Configuration**: Updated to `module: "NodeNext"` and `moduleResolution: "NodeNext"`
    - **Import Statements**: All relative imports now include explicit `.js` extensions (per ESM spec)
    - **Build Output**: Generated JavaScript files are now ESM modules
    - **Node.js Requirement**: Minimum Node.js version remains >=22.x

    ### Jest Configuration (for Testing)

    If your project tests code that imports these packages, update your Jest configuration:

    ```js
    export default {
        extensionsToTreatAsEsm: ['.ts'],
        transform: {
            '^.+\\.ts$': ['ts-jest', { useESM: true }]
        }
    };
    ```

    And run Jest with: `NODE_OPTIONS='--experimental-vm-modules' jest`

### Patch Changes

- Updated dependencies [32609a7]
    - @sap-ux/abap-deploy-config-inquirer@2.0.0
    - @sap-ux/abap-deploy-config-writer@1.0.0
    - @sap-ux/mockserver-config-writer@1.0.0
    - @sap-ux/odata-service-writer@1.0.0
    - @sap-ux/flp-config-inquirer@1.0.0
    - @sap-ux/preview-middleware@1.0.0
    - @sap-ux/app-config-writer@1.0.0
    - @sap-ux/cap-config-writer@1.0.0
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/system-access@1.0.0
    - @sap-ux/nodejs-utils@1.0.0
    - @sap-ux/adp-tooling@1.0.0
    - @sap-ux/ui5-config@1.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/logger@1.0.0
    - @sap-ux/store@2.0.0

## 0.17.6

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.9.7
- @sap-ux/adp-tooling@0.19.11
- @sap-ux/flp-config-inquirer@0.5.11
- @sap-ux/preview-middleware@0.26.12
- @sap-ux/app-config-writer@0.7.6

## 0.17.5

_Released: 2026-05-29T06:59:27Z_

### Patch Changes

- Updated dependencies [9a980a9]
    - @sap-ux/preview-middleware@0.26.11
    - @sap-ux/adp-tooling@0.19.10
    - @sap-ux/app-config-writer@0.7.6
    - @sap-ux/flp-config-inquirer@0.5.10

## 0.17.4

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- Updated dependencies [ea9cbb1]
    - @sap-ux/nodejs-utils@0.3.2
    - @sap-ux/abap-deploy-config-inquirer@1.9.6
    - @sap-ux/adp-tooling@0.19.9
    - @sap-ux/flp-config-inquirer@0.5.9
    - @sap-ux/preview-middleware@0.26.10
    - @sap-ux/app-config-writer@0.7.6
    - @sap-ux/cap-config-writer@0.13.6

## 0.17.3

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- Updated dependencies [c12420a]
    - @sap-ux/store@1.6.1
    - @sap-ux/abap-deploy-config-inquirer@1.9.5
    - @sap-ux/adp-tooling@0.19.8
    - @sap-ux/app-config-writer@0.7.6
    - @sap-ux/preview-middleware@0.26.9
    - @sap-ux/system-access@0.8.2
    - @sap-ux/ui5-config@0.31.1
    - @sap-ux/flp-config-inquirer@0.5.8
    - @sap-ux/abap-deploy-config-writer@0.4.4
    - @sap-ux/cap-config-writer@0.13.5

## 0.17.2

_Released: 2026-05-27T09:55:48Z_

### Patch Changes

- @sap-ux/app-config-writer@0.7.5

## 0.17.1

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/axios-extension@1.26.1
    - @sap-ux/adp-tooling@0.19.7
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/preview-middleware@0.26.8
    - @sap-ux/abap-deploy-config-inquirer@1.9.4
    - @sap-ux/app-config-writer@0.7.4
    - @sap-ux/flp-config-inquirer@0.5.7
    - @sap-ux/odata-service-writer@0.32.2
    - @sap-ux/system-access@0.8.1
    - @sap-ux/nodejs-utils@0.3.1
    - @sap-ux/abap-deploy-config-writer@0.4.3
    - @sap-ux/cap-config-writer@0.13.4

## 0.17.0

_Released: 2026-05-25T11:58:02Z_

### Minor Changes

- f6af206: feat: add CLI commands for managing saved backend systems (#37734)

## 0.16.8

_Released: 2026-05-22T13:30:05Z_

### Patch Changes

- Updated dependencies [758b0d4]
    - @sap-ux/adp-tooling@0.19.6
    - @sap-ux/flp-config-inquirer@0.5.6
    - @sap-ux/preview-middleware@0.26.7
    - @sap-ux/app-config-writer@0.7.3

## 0.16.7

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- 9752c40: feat: add command to add flp embedded mode
- Updated dependencies [9752c40]
- Updated dependencies [9752c40]
    - @sap-ux/app-config-writer@0.7.3
    - @sap-ux/ui5-config@0.31.1
    - @sap-ux/abap-deploy-config-inquirer@1.9.3
    - @sap-ux/abap-deploy-config-writer@0.4.2
    - @sap-ux/adp-tooling@0.19.5
    - @sap-ux/mockserver-config-writer@0.10.2
    - @sap-ux/odata-service-writer@0.32.2
    - @sap-ux/project-access@1.38.1
    - @sap-ux/flp-config-inquirer@0.5.5
    - @sap-ux/preview-middleware@0.26.6
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/cap-config-writer@0.13.3
    - @sap-ux/system-access@0.8.0

## 0.16.6

_Released: 2026-05-21T14:58:44Z_

### Patch Changes

- Updated dependencies [dab1aa2]
    - @sap-ux/adp-tooling@0.19.4
    - @sap-ux/flp-config-inquirer@0.5.4
    - @sap-ux/preview-middleware@0.26.5
    - @sap-ux/app-config-writer@0.7.2

## 0.16.5

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- Updated dependencies [63e6846]
    - @sap-ux/project-access@1.38.0
    - @sap-ux/abap-deploy-config-writer@0.4.1
    - @sap-ux/adp-tooling@0.19.3
    - @sap-ux/app-config-writer@0.7.2
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/cap-config-writer@0.13.2
    - @sap-ux/flp-config-inquirer@0.5.3
    - @sap-ux/mockserver-config-writer@0.10.1
    - @sap-ux/odata-service-writer@0.32.1
    - @sap-ux/preview-middleware@0.26.4
    - @sap-ux/system-access@0.8.0
    - @sap-ux/abap-deploy-config-inquirer@1.9.2

## 0.16.4

_Released: 2026-05-18T08:15:14Z_

### Patch Changes

- Updated dependencies [342c544]
    - @sap-ux/adp-tooling@0.19.2
    - @sap-ux/flp-config-inquirer@0.5.2
    - @sap-ux/preview-middleware@0.26.3
    - @sap-ux/app-config-writer@0.7.1

## 0.16.3

_Released: 2026-05-15T20:38:24Z_

### Patch Changes

- Updated dependencies [fb00faa]
    - @sap-ux/preview-middleware@0.26.2
    - @sap-ux/app-config-writer@0.7.1

## 0.16.2

_Released: 2026-05-15T13:12:06Z_

### Patch Changes

- Updated dependencies [2c76f8f]
    - @sap-ux/abap-deploy-config-inquirer@1.9.1
    - @sap-ux/adp-tooling@0.19.1
    - @sap-ux/cap-config-writer@0.13.1
    - @sap-ux/flp-config-inquirer@0.5.1
    - @sap-ux/preview-middleware@0.26.1
    - @sap-ux/app-config-writer@0.7.1

## 0.16.1

_Released: 2026-05-15T12:26:02Z_

### Patch Changes

- Updated dependencies [2f0c182]
    - @sap-ux/app-config-writer@0.7.1

## 0.16.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/abap-deploy-config-inquirer@1.9.0
    - @sap-ux/abap-deploy-config-writer@0.4.0
    - @sap-ux/adp-tooling@0.19.0
    - @sap-ux/app-config-writer@0.7.0
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/cap-config-writer@0.13.0
    - @sap-ux/flp-config-inquirer@0.5.0
    - @sap-ux/logger@0.9.0
    - @sap-ux/mockserver-config-writer@0.10.0
    - @sap-ux/nodejs-utils@0.3.0
    - @sap-ux/odata-service-writer@0.32.0
    - @sap-ux/preview-middleware@0.26.0
    - @sap-ux/project-access@1.37.0
    - @sap-ux/system-access@0.8.0
    - @sap-ux/ui5-config@0.31.0

## 0.15.99

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- Updated dependencies [138246a]
    - @sap-ux/odata-service-writer@0.31.15
    - @sap-ux/adp-tooling@0.18.134
    - @sap-ux/flp-config-inquirer@0.4.194
    - @sap-ux/preview-middleware@0.25.47
    - @sap-ux/abap-deploy-config-inquirer@1.8.23
    - @sap-ux/app-config-writer@0.6.145

## 0.15.98

_Released: 2026-05-14T14:16:50Z_

### Patch Changes

- Updated dependencies [8c4185a]
    - @sap-ux/adp-tooling@0.18.133
    - @sap-ux/flp-config-inquirer@0.4.193
    - @sap-ux/preview-middleware@0.25.46
    - @sap-ux/app-config-writer@0.6.145

## 0.15.97

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/abap-deploy-config-inquirer@1.8.22
    - @sap-ux/abap-deploy-config-writer@0.3.18
    - @sap-ux/adp-tooling@0.18.132
    - @sap-ux/app-config-writer@0.6.145
    - @sap-ux/axios-extension@1.25.37
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/cap-config-writer@0.12.100
    - @sap-ux/flp-config-inquirer@0.4.192
    - @sap-ux/logger@0.8.6
    - @sap-ux/mockserver-config-writer@0.9.78
    - @sap-ux/nodejs-utils@0.2.23
    - @sap-ux/odata-service-writer@0.31.14
    - @sap-ux/preview-middleware@0.25.45
    - @sap-ux/project-access@1.36.5
    - @sap-ux/system-access@0.7.13
    - @sap-ux/ui5-config@0.30.5

## 0.15.96

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/axios-extension@1.25.36
    - @sap-ux/odata-service-writer@0.31.13
    - @sap-ux/project-access@1.36.4
    - @sap-ux/abap-deploy-config-inquirer@1.8.21
    - @sap-ux/adp-tooling@0.18.131
    - @sap-ux/app-config-writer@0.6.144
    - @sap-ux/flp-config-inquirer@0.4.191
    - @sap-ux/preview-middleware@0.25.44
    - @sap-ux/system-access@0.7.12
    - @sap-ux/abap-deploy-config-writer@0.3.17
    - @sap-ux/cap-config-writer@0.12.99
    - @sap-ux/mockserver-config-writer@0.9.77

## 0.15.95

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.8.20
- @sap-ux/cap-config-writer@0.12.98
- @sap-ux/flp-config-inquirer@0.4.190
- @sap-ux/adp-tooling@0.18.130
- @sap-ux/preview-middleware@0.25.43
- @sap-ux/app-config-writer@0.6.143

## 0.15.94

_Released: 2026-05-12T07:58:27Z_

### Patch Changes

- Updated dependencies [be5476f]
    - @sap-ux/preview-middleware@0.25.42
    - @sap-ux/app-config-writer@0.6.143

## 0.15.93

_Released: 2026-05-11T12:52:25Z_

### Patch Changes

- Updated dependencies [3ca8866]
    - @sap-ux/flp-config-inquirer@0.4.189

## 0.15.92

_Released: 2026-05-11T08:53:48Z_

### Patch Changes

- Updated dependencies [17de742]
    - @sap-ux/preview-middleware@0.25.41
    - @sap-ux/app-config-writer@0.6.143

## 0.15.91

_Released: 2026-05-07T07:06:42Z_

### Patch Changes

- @sap-ux/preview-middleware@0.25.40
- @sap-ux/app-config-writer@0.6.143

## 0.15.90

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
    - @sap-ux/adp-tooling@0.18.129
    - @sap-ux/axios-extension@1.25.35
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/ui5-config@0.30.4
    - @sap-ux/flp-config-inquirer@0.4.188
    - @sap-ux/preview-middleware@0.25.39
    - @sap-ux/abap-deploy-config-inquirer@1.8.19
    - @sap-ux/app-config-writer@0.6.143
    - @sap-ux/odata-service-writer@0.31.12
    - @sap-ux/system-access@0.7.11
    - @sap-ux/nodejs-utils@0.2.22
    - @sap-ux/abap-deploy-config-writer@0.3.16
    - @sap-ux/mockserver-config-writer@0.9.76
    - @sap-ux/project-access@1.36.3
    - @sap-ux/cap-config-writer@0.12.97

## 0.15.89

_Released: 2026-05-04T08:49:55Z_

### Patch Changes

- @sap-ux/preview-middleware@0.25.38
- @sap-ux/app-config-writer@0.6.142

## 0.15.88

_Released: 2026-05-01T15:46:09Z_

### Patch Changes

- Updated dependencies [b2ffc7e]
    - @sap-ux/adp-tooling@0.18.128
    - @sap-ux/flp-config-inquirer@0.4.187
    - @sap-ux/preview-middleware@0.25.37
    - @sap-ux/app-config-writer@0.6.142

## 0.15.87

_Released: 2026-04-30T19:47:20Z_

### Patch Changes

- Updated dependencies [fcaa70c]
    - @sap-ux/adp-tooling@0.18.127
    - @sap-ux/flp-config-inquirer@0.4.186
    - @sap-ux/preview-middleware@0.25.36
    - @sap-ux/app-config-writer@0.6.142

## 0.15.86

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/system-access@0.7.10
    - @sap-ux/axios-extension@1.25.34
    - @sap-ux/abap-deploy-config-inquirer@1.8.18
    - @sap-ux/abap-deploy-config-writer@0.3.15
    - @sap-ux/adp-tooling@0.18.126
    - @sap-ux/preview-middleware@0.25.35
    - @sap-ux/app-config-writer@0.6.142
    - @sap-ux/flp-config-inquirer@0.4.185
    - @sap-ux/odata-service-writer@0.31.11
    - @sap-ux/project-access@1.36.2
    - @sap-ux/cap-config-writer@0.12.96
    - @sap-ux/mockserver-config-writer@0.9.75

## 0.15.85

_Released: 2026-04-30T13:10:33Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.125
- @sap-ux/flp-config-inquirer@0.4.184
- @sap-ux/preview-middleware@0.25.34
- @sap-ux/app-config-writer@0.6.141

## 0.15.84

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
- Updated dependencies [3945459]
    - @sap-ux/axios-extension@1.25.33
    - @sap-ux/project-access@1.36.1
    - @sap-ux/odata-service-writer@0.31.10
    - @sap-ux/abap-deploy-config-inquirer@1.8.17
    - @sap-ux/adp-tooling@0.18.124
    - @sap-ux/app-config-writer@0.6.141
    - @sap-ux/flp-config-inquirer@0.4.183
    - @sap-ux/preview-middleware@0.25.33
    - @sap-ux/system-access@0.7.9
    - @sap-ux/abap-deploy-config-writer@0.3.14
    - @sap-ux/cap-config-writer@0.12.95
    - @sap-ux/mockserver-config-writer@0.9.74

## 0.15.83

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/project-access@1.36.0
    - @sap-ux/abap-deploy-config-writer@0.3.13
    - @sap-ux/adp-tooling@0.18.123
    - @sap-ux/app-config-writer@0.6.140
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/cap-config-writer@0.12.94
    - @sap-ux/flp-config-inquirer@0.4.182
    - @sap-ux/mockserver-config-writer@0.9.73
    - @sap-ux/odata-service-writer@0.31.9
    - @sap-ux/preview-middleware@0.25.32
    - @sap-ux/system-access@0.7.8
    - @sap-ux/abap-deploy-config-inquirer@1.8.16

## 0.15.82

_Released: 2026-04-27T15:50:47Z_

### Patch Changes

- Updated dependencies [165a6c2]
    - @sap-ux/app-config-writer@0.6.139
    - @sap-ux/preview-middleware@0.25.31

## 0.15.81

_Released: 2026-04-27T07:30:24Z_

### Patch Changes

- Updated dependencies [10847a1]
    - @sap-ux/adp-tooling@0.18.122
    - @sap-ux/flp-config-inquirer@0.4.181
    - @sap-ux/preview-middleware@0.25.30
    - @sap-ux/app-config-writer@0.6.138

## 0.15.80

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- Updated dependencies [03d3ea1]
    - @sap-ux/project-access@1.35.21
    - @sap-ux/app-config-writer@0.6.138
    - @sap-ux/abap-deploy-config-writer@0.3.12
    - @sap-ux/adp-tooling@0.18.121
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/cap-config-writer@0.12.93
    - @sap-ux/flp-config-inquirer@0.4.180
    - @sap-ux/mockserver-config-writer@0.9.72
    - @sap-ux/odata-service-writer@0.31.8
    - @sap-ux/preview-middleware@0.25.29
    - @sap-ux/system-access@0.7.8
    - @sap-ux/abap-deploy-config-inquirer@1.8.15

## 0.15.79

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/abap-deploy-config-inquirer@1.8.14
    - @sap-ux/adp-tooling@0.18.120
    - @sap-ux/app-config-writer@0.6.137
    - @sap-ux/flp-config-inquirer@0.4.179
    - @sap-ux/odata-service-writer@0.31.7
    - @sap-ux/preview-middleware@0.25.28
    - @sap-ux/system-access@0.7.8
    - @sap-ux/cap-config-writer@0.12.92
    - @sap-ux/abap-deploy-config-writer@0.3.11

## 0.15.78

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.119
- @sap-ux/preview-middleware@0.25.27
- @sap-ux/flp-config-inquirer@0.4.178
- @sap-ux/abap-deploy-config-inquirer@1.8.13
- @sap-ux/app-config-writer@0.6.136

## 0.15.77

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- Updated dependencies [67d1f8b]
    - @sap-ux/preview-middleware@0.25.26
    - @sap-ux/adp-tooling@0.18.118
    - @sap-ux/app-config-writer@0.6.136
    - @sap-ux/flp-config-inquirer@0.4.177
    - @sap-ux/abap-deploy-config-inquirer@1.8.12
    - @sap-ux/cap-config-writer@0.12.91

## 0.15.76

_Released: 2026-04-15T08:11:32Z_

### Patch Changes

- 8fb08a2: feat: Extend add-new-model generator to support external services for CF projects
- Updated dependencies [8fb08a2]
    - @sap-ux/adp-tooling@0.18.117
    - @sap-ux/flp-config-inquirer@0.4.176
    - @sap-ux/preview-middleware@0.25.25
    - @sap-ux/app-config-writer@0.6.136

## 0.15.75

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/preview-middleware@0.25.24
    - @sap-ux/app-config-writer@0.6.136
    - @sap-ux/abap-deploy-config-inquirer@1.8.11
    - @sap-ux/adp-tooling@0.18.116
    - @sap-ux/axios-extension@1.25.31
    - @sap-ux/flp-config-inquirer@0.4.175
    - @sap-ux/nodejs-utils@0.2.21
    - @sap-ux/system-access@0.7.7
    - @sap-ux/odata-service-writer@0.31.7
    - @sap-ux/cap-config-writer@0.12.90
    - @sap-ux/abap-deploy-config-writer@0.3.10

## 0.15.74

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/adp-tooling@0.18.115
    - @sap-ux/axios-extension@1.25.30
    - @sap-ux/ui5-config@0.30.3
    - @sap-ux/flp-config-inquirer@0.4.174
    - @sap-ux/preview-middleware@0.25.23
    - @sap-ux/abap-deploy-config-inquirer@1.8.10
    - @sap-ux/app-config-writer@0.6.135
    - @sap-ux/odata-service-writer@0.31.7
    - @sap-ux/system-access@0.7.6
    - @sap-ux/nodejs-utils@0.2.20
    - @sap-ux/abap-deploy-config-writer@0.3.9
    - @sap-ux/mockserver-config-writer@0.9.71
    - @sap-ux/project-access@1.35.20
    - @sap-ux/cap-config-writer@0.12.89

## 0.15.73

_Released: 2026-04-14T11:39:16Z_

### Patch Changes

- Updated dependencies [497317c]
    - @sap-ux/adp-tooling@0.18.114
    - @sap-ux/flp-config-inquirer@0.4.173
    - @sap-ux/preview-middleware@0.25.22
    - @sap-ux/app-config-writer@0.6.134

## 0.15.72

_Released: 2026-04-10T09:18:00Z_

### Patch Changes

- Updated dependencies [75bed3b]
    - @sap-ux/app-config-writer@0.6.134

## 0.15.71

_Released: 2026-04-09T11:02:11Z_

### Patch Changes

- @sap-ux/preview-middleware@0.25.21
- @sap-ux/app-config-writer@0.6.133

## 0.15.70

_Released: 2026-04-09T07:00:16Z_

### Patch Changes

- Updated dependencies [7a8613b]
    - @sap-ux/adp-tooling@0.18.113
    - @sap-ux/flp-config-inquirer@0.4.172
    - @sap-ux/preview-middleware@0.25.20
    - @sap-ux/app-config-writer@0.6.133

## 0.15.69

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
- Updated dependencies [f1e4481]
    - @sap-ux/abap-deploy-config-writer@0.3.8
    - @sap-ux/axios-extension@1.25.29
    - @sap-ux/flp-config-inquirer@0.4.171
    - @sap-ux/logger@0.8.5
    - @sap-ux/ui5-config@0.30.2
    - @sap-ux/abap-deploy-config-inquirer@1.8.9
    - @sap-ux/adp-tooling@0.18.112
    - @sap-ux/app-config-writer@0.6.133
    - @sap-ux/odata-service-writer@0.31.6
    - @sap-ux/preview-middleware@0.25.19
    - @sap-ux/system-access@0.7.5
    - @sap-ux/cap-config-writer@0.12.88
    - @sap-ux/nodejs-utils@0.2.19
    - @sap-ux/project-access@1.35.19
    - @sap-ux/mockserver-config-writer@0.9.70

## 0.15.68

_Released: 2026-04-07T11:09:34Z_

### Patch Changes

- 1b10e9f: feat: Adapt CF ADP project structure to work with approuter backend middleware
- Updated dependencies [1b10e9f]
    - @sap-ux/adp-tooling@0.18.111
    - @sap-ux/flp-config-inquirer@0.4.170
    - @sap-ux/preview-middleware@0.25.18
    - @sap-ux/app-config-writer@0.6.132

## 0.15.67

_Released: 2026-04-06T06:37:05Z_

### Patch Changes

- Updated dependencies [4237e59]
    - @sap-ux/preview-middleware@0.25.17
    - @sap-ux/app-config-writer@0.6.132

## 0.15.66

_Released: 2026-04-01T14:51:40Z_

### Patch Changes

- Updated dependencies [6b74074]
    - @sap-ux/adp-tooling@0.18.110
    - @sap-ux/flp-config-inquirer@0.4.169
    - @sap-ux/preview-middleware@0.25.16
    - @sap-ux/app-config-writer@0.6.132

## 0.15.65

_Released: 2026-04-01T13:59:33Z_

### Patch Changes

- Updated dependencies [0153757]
    - @sap-ux/preview-middleware@0.25.15
    - @sap-ux/app-config-writer@0.6.132

## 0.15.64

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- Updated dependencies [3291f6c]
    - @sap-ux/project-access@1.35.18
    - @sap-ux/abap-deploy-config-writer@0.3.7
    - @sap-ux/adp-tooling@0.18.109
    - @sap-ux/app-config-writer@0.6.132
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/cap-config-writer@0.12.87
    - @sap-ux/flp-config-inquirer@0.4.168
    - @sap-ux/mockserver-config-writer@0.9.69
    - @sap-ux/odata-service-writer@0.31.5
    - @sap-ux/preview-middleware@0.25.14
    - @sap-ux/system-access@0.7.4
    - @sap-ux/abap-deploy-config-inquirer@1.8.8

## 0.15.63

_Released: 2026-04-01T06:34:51Z_

### Patch Changes

- 68b5523: feat: Adjust FLP configuration wizard for CF scenario
- Updated dependencies [68b5523]
    - @sap-ux/adp-tooling@0.18.108
    - @sap-ux/flp-config-inquirer@0.4.167
    - @sap-ux/preview-middleware@0.25.13
    - @sap-ux/app-config-writer@0.6.131

## 0.15.62

_Released: 2026-03-31T06:45:29Z_

### Patch Changes

- Updated dependencies [f305285]
    - @sap-ux/preview-middleware@0.25.12
    - @sap-ux/app-config-writer@0.6.131

## 0.15.61

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(create): upgrade diff 5.x → 8.x, commander 9.x → 14.x; upgrade shared devDependencies (jest 30)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/abap-deploy-config-inquirer@1.8.7
    - @sap-ux/adp-tooling@0.18.107
    - @sap-ux/app-config-writer@0.6.131
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/cap-config-writer@0.12.86
    - @sap-ux/flp-config-inquirer@0.4.166
    - @sap-ux/logger@0.8.4
    - @sap-ux/mockserver-config-writer@0.9.68
    - @sap-ux/odata-service-writer@0.31.4
    - @sap-ux/preview-middleware@0.25.11
    - @sap-ux/system-access@0.7.4
    - @sap-ux/nodejs-utils@0.2.19
    - @sap-ux/project-access@1.35.17
    - @sap-ux/ui5-config@0.30.1
    - @sap-ux/abap-deploy-config-writer@0.3.6

## 0.15.60

_Released: 2026-03-30T14:18:57Z_

### Patch Changes

- Updated dependencies [8408e10]
    - @sap-ux/preview-middleware@0.25.10
    - @sap-ux/app-config-writer@0.6.130

## 0.15.59

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.8.6
- @sap-ux/cap-config-writer@0.12.85
- @sap-ux/flp-config-inquirer@0.4.165
- @sap-ux/adp-tooling@0.18.106
- @sap-ux/preview-middleware@0.25.9
- @sap-ux/app-config-writer@0.6.130

## 0.15.58

_Released: 2026-03-27T12:51:40Z_

### Patch Changes

- Updated dependencies [3013bf0]
    - @sap-ux/preview-middleware@0.25.8
    - @sap-ux/app-config-writer@0.6.130

## 0.15.57

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.8.5
- @sap-ux/adp-tooling@0.18.105
- @sap-ux/app-config-writer@0.6.130
- @sap-ux/axios-extension@1.25.27
- @sap-ux/flp-config-inquirer@0.4.164
- @sap-ux/nodejs-utils@0.2.19
- @sap-ux/preview-middleware@0.25.7
- @sap-ux/system-access@0.7.3
- @sap-ux/odata-service-writer@0.31.3
- @sap-ux/cap-config-writer@0.12.84
- @sap-ux/abap-deploy-config-writer@0.3.5

## 0.15.56

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- Updated dependencies [b66e827]
    - @sap-ux/project-access@1.35.17
    - @sap-ux/abap-deploy-config-writer@0.3.4
    - @sap-ux/adp-tooling@0.18.104
    - @sap-ux/app-config-writer@0.6.129
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/cap-config-writer@0.12.83
    - @sap-ux/flp-config-inquirer@0.4.163
    - @sap-ux/mockserver-config-writer@0.9.67
    - @sap-ux/odata-service-writer@0.31.3
    - @sap-ux/preview-middleware@0.25.6
    - @sap-ux/system-access@0.7.2
    - @sap-ux/abap-deploy-config-inquirer@1.8.4

## 0.15.55

_Released: 2026-03-26T16:48:32Z_

### Patch Changes

- Updated dependencies [96a689b]
    - @sap-ux/adp-tooling@0.18.103
    - @sap-ux/flp-config-inquirer@0.4.162
    - @sap-ux/preview-middleware@0.25.5
    - @sap-ux/app-config-writer@0.6.128

## 0.15.54

_Released: 2026-03-26T16:10:41Z_

### Patch Changes

- Updated dependencies [8e7d529]
    - @sap-ux/preview-middleware@0.25.4
    - @sap-ux/app-config-writer@0.6.128

## 0.15.53

_Released: 2026-03-26T15:15:10Z_

### Patch Changes

- Updated dependencies [3dcd3f7]
    - @sap-ux/adp-tooling@0.18.102
    - @sap-ux/flp-config-inquirer@0.4.161
    - @sap-ux/preview-middleware@0.25.3
    - @sap-ux/app-config-writer@0.6.128

## 0.15.52

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
    - @sap-ux/abap-deploy-config-inquirer@1.8.3
    - @sap-ux/abap-deploy-config-writer@0.3.3
    - @sap-ux/adp-tooling@0.18.101
    - @sap-ux/app-config-writer@0.6.128
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/cap-config-writer@0.12.82
    - @sap-ux/flp-config-inquirer@0.4.160
    - @sap-ux/logger@0.8.3
    - @sap-ux/mockserver-config-writer@0.9.66
    - @sap-ux/nodejs-utils@0.2.18
    - @sap-ux/odata-service-writer@0.31.2
    - @sap-ux/preview-middleware@0.25.2
    - @sap-ux/project-access@1.35.16
    - @sap-ux/ui5-config@0.30.1
    - @sap-ux/system-access@0.7.2

## 0.15.51

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- Updated dependencies [f384ace]
    - @sap-ux/project-access@1.35.15
    - @sap-ux/abap-deploy-config-writer@0.3.2
    - @sap-ux/adp-tooling@0.18.100
    - @sap-ux/app-config-writer@0.6.127
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/cap-config-writer@0.12.81
    - @sap-ux/flp-config-inquirer@0.4.159
    - @sap-ux/mockserver-config-writer@0.9.65
    - @sap-ux/odata-service-writer@0.31.1
    - @sap-ux/preview-middleware@0.25.1
    - @sap-ux/system-access@0.7.1
    - @sap-ux/abap-deploy-config-inquirer@1.8.2

## 0.15.50

_Released: 2026-03-24T10:27:55Z_

### Patch Changes

- Updated dependencies [997f605]
    - @sap-ux/preview-middleware@0.25.0
    - @sap-ux/app-config-writer@0.6.126

## 0.15.49

_Released: 2026-03-23T18:25:40Z_

### Patch Changes

- Updated dependencies [c0e05ab]
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/abap-deploy-config-inquirer@1.8.1
    - @sap-ux/adp-tooling@0.18.99
    - @sap-ux/app-config-writer@0.6.126
    - @sap-ux/flp-config-inquirer@0.4.158
    - @sap-ux/odata-service-writer@0.31.0
    - @sap-ux/preview-middleware@0.24.6
    - @sap-ux/system-access@0.7.1
    - @sap-ux/abap-deploy-config-writer@0.3.1

## 0.15.48

_Released: 2026-03-23T16:28:28Z_

### Patch Changes

- cfb79f9: fix: npm install issues using convert eslint-config command
- Updated dependencies [cfb79f9]
    - @sap-ux/app-config-writer@0.6.125

## 0.15.47

_Released: 2026-03-23T10:51:10Z_

### Patch Changes

- Updated dependencies [2cd2544]
    - @sap-ux/adp-tooling@0.18.98
    - @sap-ux/flp-config-inquirer@0.4.157
    - @sap-ux/preview-middleware@0.24.5
    - @sap-ux/app-config-writer@0.6.124

## 0.15.46

_Released: 2026-03-20T16:53:08Z_

### Patch Changes

- Updated dependencies [55eb5dc]
    - @sap-ux/preview-middleware@0.24.4
    - @sap-ux/app-config-writer@0.6.124

## 0.15.45

_Released: 2026-03-20T16:07:49Z_

### Patch Changes

- Updated dependencies [25e5177]
    - @sap-ux/abap-deploy-config-inquirer@1.8.0
    - @sap-ux/abap-deploy-config-writer@0.3.0
    - @sap-ux/odata-service-writer@0.31.0
    - @sap-ux/system-access@0.7.0
    - @sap-ux/ui5-config@0.30.0
    - @sap-ux/adp-tooling@0.18.97
    - @sap-ux/preview-middleware@0.24.3
    - @sap-ux/app-config-writer@0.6.124
    - @sap-ux/mockserver-config-writer@0.9.64
    - @sap-ux/project-access@1.35.14
    - @sap-ux/flp-config-inquirer@0.4.156
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/cap-config-writer@0.12.80

## 0.15.44

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.7.23
- @sap-ux/cap-config-writer@0.12.79
- @sap-ux/flp-config-inquirer@0.4.155
- @sap-ux/adp-tooling@0.18.96
- @sap-ux/preview-middleware@0.24.2
- @sap-ux/app-config-writer@0.6.123

## 0.15.43

_Released: 2026-03-18T15:22:00Z_

### Patch Changes

- Updated dependencies [4f86250]
    - @sap-ux/adp-tooling@0.18.95
    - @sap-ux/flp-config-inquirer@0.4.154
    - @sap-ux/preview-middleware@0.24.1
    - @sap-ux/app-config-writer@0.6.123

## 0.15.42

_Released: 2026-03-18T12:34:00Z_

### Patch Changes

- @sap-ux/app-config-writer@0.6.123

## 0.15.41

_Released: 2026-03-17T14:06:05Z_

### Patch Changes

- Updated dependencies [428ee72]
    - @sap-ux/preview-middleware@0.24.0
    - @sap-ux/app-config-writer@0.6.122

## 0.15.40

_Released: 2026-03-17T08:35:25Z_

### Patch Changes

- Updated dependencies [3626b55]
    - @sap-ux/adp-tooling@0.18.94
    - @sap-ux/preview-middleware@0.23.156
    - @sap-ux/flp-config-inquirer@0.4.153
    - @sap-ux/app-config-writer@0.6.122

## 0.15.39

_Released: 2026-03-17T07:55:04Z_

### Patch Changes

- Updated dependencies [a854433]
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/adp-tooling@0.18.93
    - @sap-ux/abap-deploy-config-inquirer@1.7.22
    - @sap-ux/app-config-writer@0.6.122
    - @sap-ux/flp-config-inquirer@0.4.152
    - @sap-ux/odata-service-writer@0.30.1
    - @sap-ux/preview-middleware@0.23.155
    - @sap-ux/system-access@0.6.66
    - @sap-ux/abap-deploy-config-writer@0.2.93

## 0.15.38

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/adp-tooling@0.18.92
    - @sap-ux/app-config-writer@0.6.121
    - @sap-ux/axios-extension@1.25.23
    - @sap-ux/preview-middleware@0.23.154
    - @sap-ux/system-access@0.6.65
    - @sap-ux/abap-deploy-config-inquirer@1.7.21
    - @sap-ux/cap-config-writer@0.12.78
    - @sap-ux/flp-config-inquirer@0.4.151
    - @sap-ux/mockserver-config-writer@0.9.63
    - @sap-ux/odata-service-writer@0.30.1
    - @sap-ux/nodejs-utils@0.2.17
    - @sap-ux/abap-deploy-config-writer@0.2.92
    - @sap-ux/ui5-config@0.29.21

## 0.15.37

_Released: 2026-03-13T07:45:50Z_

### Patch Changes

- Updated dependencies [53af342]
    - @sap-ux/adp-tooling@0.18.91
    - @sap-ux/flp-config-inquirer@0.4.150
    - @sap-ux/preview-middleware@0.23.153
    - @sap-ux/app-config-writer@0.6.120

## 0.15.36

_Released: 2026-03-12T14:39:47Z_

### Patch Changes

- Updated dependencies [0453fe5]
    - @sap-ux/preview-middleware@0.23.152
    - @sap-ux/app-config-writer@0.6.120

## 0.15.35

_Released: 2026-03-10T13:28:49Z_

### Patch Changes

- Updated dependencies [05f3f4c]
    - @sap-ux/adp-tooling@0.18.90
    - @sap-ux/preview-middleware@0.23.151
    - @sap-ux/flp-config-inquirer@0.4.149
    - @sap-ux/app-config-writer@0.6.120

## 0.15.34

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- Updated dependencies [3edf6d7]
    - @sap-ux/odata-service-writer@0.30.0
    - @sap-ux/adp-tooling@0.18.89
    - @sap-ux/flp-config-inquirer@0.4.148
    - @sap-ux/preview-middleware@0.23.150
    - @sap-ux/abap-deploy-config-inquirer@1.7.20
    - @sap-ux/app-config-writer@0.6.120

## 0.15.33

_Released: 2026-03-06T10:26:32Z_

### Patch Changes

- Updated dependencies [f14a3d1]
    - @sap-ux/adp-tooling@0.18.88
    - @sap-ux/flp-config-inquirer@0.4.147
    - @sap-ux/preview-middleware@0.23.149
    - @sap-ux/app-config-writer@0.6.120

## 0.15.32

_Released: 2026-03-05T23:21:37Z_

### Patch Changes

- Updated dependencies [2d21925]
    - @sap-ux/axios-extension@1.25.22
    - @sap-ux/abap-deploy-config-inquirer@1.7.19
    - @sap-ux/adp-tooling@0.18.87
    - @sap-ux/app-config-writer@0.6.120
    - @sap-ux/flp-config-inquirer@0.4.146
    - @sap-ux/odata-service-writer@0.29.34
    - @sap-ux/preview-middleware@0.23.148
    - @sap-ux/system-access@0.6.64
    - @sap-ux/abap-deploy-config-writer@0.2.91

## 0.15.31

_Released: 2026-03-05T17:40:45Z_

### Patch Changes

- Updated dependencies [8df3c88]
    - @sap-ux/app-config-writer@0.6.119

## 0.15.30

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- Updated dependencies [d834713]
    - @sap-ux/project-access@1.35.13
    - @sap-ux/abap-deploy-config-writer@0.2.90
    - @sap-ux/adp-tooling@0.18.86
    - @sap-ux/app-config-writer@0.6.118
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/cap-config-writer@0.12.77
    - @sap-ux/flp-config-inquirer@0.4.145
    - @sap-ux/mockserver-config-writer@0.9.62
    - @sap-ux/odata-service-writer@0.29.34
    - @sap-ux/preview-middleware@0.23.147
    - @sap-ux/system-access@0.6.63
    - @sap-ux/abap-deploy-config-inquirer@1.7.18

## 0.15.29

_Released: 2026-03-05T15:09:36Z_

### Patch Changes

- Updated dependencies [5d458c7]
    - @sap-ux/adp-tooling@0.18.85
    - @sap-ux/flp-config-inquirer@0.4.144
    - @sap-ux/preview-middleware@0.23.146
    - @sap-ux/app-config-writer@0.6.117

## 0.15.28

_Released: 2026-03-05T13:30:55Z_

### Patch Changes

- @sap-ux/app-config-writer@0.6.117

## 0.15.27

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- Updated dependencies [7c06ef0]
- Updated dependencies [83ca0e9]
- Updated dependencies [fdd57de]
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/odata-service-writer@0.29.33
    - @sap-ux/project-access@1.35.12
    - @sap-ux/adp-tooling@0.18.84
    - @sap-ux/preview-middleware@0.23.145
    - @sap-ux/cap-config-writer@0.12.76
    - @sap-ux/ui5-config@0.29.21
    - @sap-ux/abap-deploy-config-inquirer@1.7.17
    - @sap-ux/app-config-writer@0.6.116
    - @sap-ux/flp-config-inquirer@0.4.143
    - @sap-ux/system-access@0.6.63
    - @sap-ux/abap-deploy-config-writer@0.2.89
    - @sap-ux/mockserver-config-writer@0.9.61

## 0.15.26

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- Updated dependencies [5aff25c]
    - @sap-ux/abap-deploy-config-writer@0.2.88
    - @sap-ux/odata-service-writer@0.29.32
    - @sap-ux/adp-tooling@0.18.83
    - @sap-ux/preview-middleware@0.23.144
    - @sap-ux/app-config-writer@0.6.115
    - @sap-ux/flp-config-inquirer@0.4.142
    - @sap-ux/abap-deploy-config-inquirer@1.7.16

## 0.15.25

_Released: 2026-03-05T09:11:37Z_

### Patch Changes

- 77fe375: feat: add new command to convert eslint config of a project
- Updated dependencies [77fe375]
    - @sap-ux/app-config-writer@0.6.114

## 0.15.24

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- Updated dependencies [f5f9a78]
- Updated dependencies [ac58145]
- Updated dependencies [45d4797]
    - @sap-ux/abap-deploy-config-inquirer@1.7.15
    - @sap-ux/adp-tooling@0.18.82
    - @sap-ux/flp-config-inquirer@0.4.141
    - @sap-ux/abap-deploy-config-writer@0.2.87
    - @sap-ux/odata-service-writer@0.29.31
    - @sap-ux/logger@0.8.2
    - @sap-ux/preview-middleware@0.23.143
    - @sap-ux/app-config-writer@0.6.113
    - @sap-ux/axios-extension@1.25.20
    - @sap-ux/cap-config-writer@0.12.75
    - @sap-ux/nodejs-utils@0.2.16
    - @sap-ux/project-access@1.35.11
    - @sap-ux/system-access@0.6.62
    - @sap-ux/ui5-config@0.29.20

## 0.15.23

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- Updated dependencies [2302698]
- Updated dependencies [96e9b9e]
    - @sap-ux/odata-service-writer@0.29.30
    - @sap-ux/axios-extension@1.25.19
    - @sap-ux/preview-middleware@0.23.142
    - @sap-ux/abap-deploy-config-inquirer@1.7.14
    - @sap-ux/adp-tooling@0.18.81
    - @sap-ux/flp-config-inquirer@0.4.140
    - @sap-ux/app-config-writer@0.6.112
    - @sap-ux/system-access@0.6.61
    - @sap-ux/abap-deploy-config-writer@0.2.86

## 0.15.22

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- Updated dependencies [c09b843]
    - @sap-ux/abap-deploy-config-inquirer@1.7.13
    - @sap-ux/adp-tooling@0.18.80
    - @sap-ux/ui5-config@0.29.20
    - @sap-ux/flp-config-inquirer@0.4.139
    - @sap-ux/preview-middleware@0.23.141
    - @sap-ux/abap-deploy-config-writer@0.2.85
    - @sap-ux/app-config-writer@0.6.111
    - @sap-ux/mockserver-config-writer@0.9.60
    - @sap-ux/odata-service-writer@0.29.29
    - @sap-ux/project-access@1.35.11
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/cap-config-writer@0.12.74
    - @sap-ux/system-access@0.6.60

## 0.15.21

_Released: 2026-03-04T11:03:29Z_

### Patch Changes

- Updated dependencies [2d42592]
    - @sap-ux/adp-tooling@0.18.79
    - @sap-ux/flp-config-inquirer@0.4.138
    - @sap-ux/preview-middleware@0.23.140
    - @sap-ux/app-config-writer@0.6.110

## 0.15.20

_Released: 2026-03-03T08:27:12Z_

### Patch Changes

- Updated dependencies [4af92b5]
    - @sap-ux/abap-deploy-config-inquirer@1.7.12
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/adp-tooling@0.18.78
    - @sap-ux/app-config-writer@0.6.110
    - @sap-ux/flp-config-inquirer@0.4.137
    - @sap-ux/odata-service-writer@0.29.28
    - @sap-ux/preview-middleware@0.23.139
    - @sap-ux/system-access@0.6.60
    - @sap-ux/abap-deploy-config-writer@0.2.84

## 0.15.19

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/odata-service-writer@0.29.28
    - @sap-ux/axios-extension@1.25.17
    - @sap-ux/project-access@1.35.10
    - @sap-ux/adp-tooling@0.18.77
    - @sap-ux/abap-deploy-config-inquirer@1.7.11
    - @sap-ux/app-config-writer@0.6.109
    - @sap-ux/flp-config-inquirer@0.4.136
    - @sap-ux/preview-middleware@0.23.138
    - @sap-ux/system-access@0.6.59
    - @sap-ux/abap-deploy-config-writer@0.2.83
    - @sap-ux/cap-config-writer@0.12.73
    - @sap-ux/mockserver-config-writer@0.9.59

## 0.15.18

_Released: 2026-02-27T14:38:29Z_

### Patch Changes

- Updated dependencies [0e2d686]
    - @sap-ux/abap-deploy-config-inquirer@1.7.10

## 0.15.17

_Released: 2026-02-27T08:51:24Z_

### Patch Changes

- Updated dependencies [b68b558]
    - @sap-ux/preview-middleware@0.23.137
    - @sap-ux/app-config-writer@0.6.108

## 0.15.16

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- Updated dependencies [6c993f3]
    - @sap-ux/abap-deploy-config-inquirer@1.7.9
    - @sap-ux/mockserver-config-writer@0.9.58
    - @sap-ux/odata-service-writer@0.29.27
    - @sap-ux/flp-config-inquirer@0.4.135
    - @sap-ux/app-config-writer@0.6.108
    - @sap-ux/cap-config-writer@0.12.72
    - @sap-ux/adp-tooling@0.18.76
    - @sap-ux/preview-middleware@0.23.136
    - @sap-ux/system-access@0.6.58
    - @sap-ux/ui5-config@0.29.19
    - @sap-ux/abap-deploy-config-writer@0.2.82

## 0.15.15

_Released: 2026-02-25T14:21:41Z_

### Patch Changes

- Updated dependencies [ed1399d]
    - @sap-ux/adp-tooling@0.18.75
    - @sap-ux/preview-middleware@0.23.135
    - @sap-ux/flp-config-inquirer@0.4.134
    - @sap-ux/app-config-writer@0.6.107

## 0.15.14

_Released: 2026-02-25T11:58:42Z_

### Patch Changes

- fb0afb5: fix: make generate readme script more robust

## 0.15.13

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- Updated dependencies [c043712]
    - @sap-ux/adp-tooling@0.18.74
    - @sap-ux/axios-extension@1.25.16
    - @sap-ux/preview-middleware@0.23.134
    - @sap-ux/project-access@1.35.9
    - @sap-ux/flp-config-inquirer@0.4.133
    - @sap-ux/abap-deploy-config-inquirer@1.7.8
    - @sap-ux/app-config-writer@0.6.107
    - @sap-ux/odata-service-writer@0.29.26
    - @sap-ux/system-access@0.6.57
    - @sap-ux/abap-deploy-config-writer@0.2.81
    - @sap-ux/cap-config-writer@0.12.71
    - @sap-ux/mockserver-config-writer@0.9.57

## 0.15.12

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- Updated dependencies [0ecc5f1]
- Updated dependencies [cc1c422]
    - @sap-ux/project-access@1.35.8
    - @sap-ux/preview-middleware@0.23.133
    - @sap-ux/abap-deploy-config-writer@0.2.80
    - @sap-ux/adp-tooling@0.18.73
    - @sap-ux/app-config-writer@0.6.106
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/cap-config-writer@0.12.70
    - @sap-ux/flp-config-inquirer@0.4.132
    - @sap-ux/mockserver-config-writer@0.9.56
    - @sap-ux/odata-service-writer@0.29.25
    - @sap-ux/system-access@0.6.56
    - @sap-ux/abap-deploy-config-inquirer@1.7.7

## 0.15.11

_Released: 2026-02-23T15:13:48Z_

### Patch Changes

- Updated dependencies [ce9f074]
    - @sap-ux/adp-tooling@0.18.72
    - @sap-ux/flp-config-inquirer@0.4.131
    - @sap-ux/preview-middleware@0.23.132
    - @sap-ux/app-config-writer@0.6.105

## 0.15.10

_Released: 2026-02-23T12:45:04Z_

### Patch Changes

- Updated dependencies [34b8293]
    - @sap-ux/preview-middleware@0.23.131
    - @sap-ux/app-config-writer@0.6.105

## 0.15.9

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- Updated dependencies [d92cd35]
    - @sap-ux/ui5-config@0.29.19
    - @sap-ux/abap-deploy-config-inquirer@1.7.6
    - @sap-ux/abap-deploy-config-writer@0.2.79
    - @sap-ux/adp-tooling@0.18.71
    - @sap-ux/app-config-writer@0.6.105
    - @sap-ux/mockserver-config-writer@0.9.55
    - @sap-ux/odata-service-writer@0.29.24
    - @sap-ux/project-access@1.35.7
    - @sap-ux/flp-config-inquirer@0.4.130
    - @sap-ux/preview-middleware@0.23.130
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/cap-config-writer@0.12.69
    - @sap-ux/system-access@0.6.56

## 0.15.8

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- Updated dependencies [ff634b0]
- Updated dependencies [d588c26]
    - @sap-ux/odata-service-writer@0.29.23
    - @sap-ux/adp-tooling@0.18.70
    - @sap-ux/system-access@0.6.56
    - @sap-ux/abap-deploy-config-inquirer@1.7.5
    - @sap-ux/flp-config-inquirer@0.4.129
    - @sap-ux/preview-middleware@0.23.129
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/abap-deploy-config-writer@0.2.78
    - @sap-ux/app-config-writer@0.6.104

## 0.15.7

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- Updated dependencies [cbd340a]
    - @sap-ux/abap-deploy-config-inquirer@1.7.4
    - @sap-ux/adp-tooling@0.18.69
    - @sap-ux/app-config-writer@0.6.103
    - @sap-ux/cap-config-writer@0.12.68
    - @sap-ux/flp-config-inquirer@0.4.128
    - @sap-ux/mockserver-config-writer@0.9.54
    - @sap-ux/odata-service-writer@0.29.22
    - @sap-ux/preview-middleware@0.23.128
    - @sap-ux/system-access@0.6.55
    - @sap-ux/ui5-config@0.29.18
    - @sap-ux/abap-deploy-config-writer@0.2.77

## 0.15.6

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- Updated dependencies [bb310dc]
- Updated dependencies [e5bc3ca]
    - @sap-ux/abap-deploy-config-writer@0.2.76
    - @sap-ux/app-config-writer@0.6.102
    - @sap-ux/cap-config-writer@0.12.67
    - @sap-ux/nodejs-utils@0.2.16
    - @sap-ux/odata-service-writer@0.29.21
    - @sap-ux/project-access@1.35.6
    - @sap-ux/ui5-config@0.29.18
    - @sap-ux/abap-deploy-config-inquirer@1.7.3
    - @sap-ux/flp-config-inquirer@0.4.127
    - @sap-ux/adp-tooling@0.18.68
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/mockserver-config-writer@0.9.53
    - @sap-ux/preview-middleware@0.23.127
    - @sap-ux/system-access@0.6.54

## 0.15.5

_Released: 2026-02-20T11:22:50Z_

### Patch Changes

- Updated dependencies [d1b13c4]
    - @sap-ux/adp-tooling@0.18.67
    - @sap-ux/flp-config-inquirer@0.4.126
    - @sap-ux/preview-middleware@0.23.126
    - @sap-ux/app-config-writer@0.6.101

## 0.15.4

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/odata-service-writer@0.29.20
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/project-access@1.35.5
    - @sap-ux/adp-tooling@0.18.66
    - @sap-ux/abap-deploy-config-inquirer@1.7.2
    - @sap-ux/app-config-writer@0.6.101
    - @sap-ux/flp-config-inquirer@0.4.125
    - @sap-ux/preview-middleware@0.23.125
    - @sap-ux/system-access@0.6.54
    - @sap-ux/abap-deploy-config-writer@0.2.75
    - @sap-ux/cap-config-writer@0.12.66
    - @sap-ux/mockserver-config-writer@0.9.52

## 0.15.3

_Released: 2026-02-18T10:31:10Z_

### Patch Changes

- Updated dependencies [227e704]
    - @sap-ux/preview-middleware@0.23.124
    - @sap-ux/app-config-writer@0.6.100

## 0.15.2

_Released: 2026-02-18T07:50:55Z_

### Patch Changes

- Updated dependencies [849529f]
    - @sap-ux/preview-middleware@0.23.123
    - @sap-ux/app-config-writer@0.6.100

## 0.15.1

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/preview-middleware@0.23.122
    - @sap-ux/adp-tooling@0.18.65
    - @sap-ux/app-config-writer@0.6.100
    - @sap-ux/abap-deploy-config-inquirer@1.7.1
    - @sap-ux/axios-extension@1.25.13
    - @sap-ux/flp-config-inquirer@0.4.124
    - @sap-ux/nodejs-utils@0.2.15
    - @sap-ux/system-access@0.6.53
    - @sap-ux/odata-service-writer@0.29.19
    - @sap-ux/cap-config-writer@0.12.65
    - @sap-ux/abap-deploy-config-writer@0.2.74

## 0.15.0

_Released: 2026-02-16T16:08:11Z_

### Minor Changes

- e7f58d7: (ADP) Introduce Private Cloud feature

### Patch Changes

- Updated dependencies [bda7356]
- Updated dependencies [e7f58d7]
    - @sap-ux/axios-extension@1.25.12
    - @sap-ux/abap-deploy-config-inquirer@1.7.0
    - @sap-ux/preview-middleware@0.23.121
    - @sap-ux/adp-tooling@0.18.64
    - @sap-ux/ui5-config@0.29.17
    - @sap-ux/app-config-writer@0.6.99
    - @sap-ux/flp-config-inquirer@0.4.123
    - @sap-ux/odata-service-writer@0.29.19
    - @sap-ux/system-access@0.6.52
    - @sap-ux/abap-deploy-config-writer@0.2.73
    - @sap-ux/mockserver-config-writer@0.9.51
    - @sap-ux/project-access@1.35.4
    - @sap-ux/cap-config-writer@0.12.64

## 0.14.65

_Released: 2026-02-16T13:12:09Z_

### Patch Changes

- Updated dependencies [1a922e7]
    - @sap-ux/cap-config-writer@0.12.63

## 0.14.64

_Released: 2026-02-16T11:08:50Z_

### Patch Changes

- edc7b52: feat: add new command to add eslint config to a project
- Updated dependencies [edc7b52]
    - @sap-ux/app-config-writer@0.6.98

## 0.14.63

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.99
- @sap-ux/adp-tooling@0.18.63
- @sap-ux/app-config-writer@0.6.97
- @sap-ux/preview-middleware@0.23.120
- @sap-ux/system-access@0.6.51
- @sap-ux/ui5-config@0.29.16
- @sap-ux/flp-config-inquirer@0.4.122
- @sap-ux/abap-deploy-config-writer@0.2.72
- @sap-ux/cap-config-writer@0.12.62

## 0.14.62

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- 346f09c: feat: support reuse libraries in adaptation project for CF
- Updated dependencies [346f09c]
    - @sap-ux/adp-tooling@0.18.62
    - @sap-ux/project-access@1.35.3
    - @sap-ux/flp-config-inquirer@0.4.121
    - @sap-ux/preview-middleware@0.23.119
    - @sap-ux/abap-deploy-config-writer@0.2.71
    - @sap-ux/app-config-writer@0.6.96
    - @sap-ux/cap-config-writer@0.12.61
    - @sap-ux/mockserver-config-writer@0.9.50
    - @sap-ux/odata-service-writer@0.29.18
    - @sap-ux/system-access@0.6.50
    - @sap-ux/abap-deploy-config-inquirer@1.6.98

## 0.14.61

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- Updated dependencies [d2b772d]
    - @sap-ux/project-access@1.35.2
    - @sap-ux/abap-deploy-config-writer@0.2.70
    - @sap-ux/adp-tooling@0.18.61
    - @sap-ux/app-config-writer@0.6.95
    - @sap-ux/cap-config-writer@0.12.60
    - @sap-ux/flp-config-inquirer@0.4.120
    - @sap-ux/mockserver-config-writer@0.9.49
    - @sap-ux/odata-service-writer@0.29.17
    - @sap-ux/preview-middleware@0.23.118
    - @sap-ux/system-access@0.6.50
    - @sap-ux/abap-deploy-config-inquirer@1.6.97

## 0.14.60

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/abap-deploy-config-inquirer@1.6.96
    - @sap-ux/app-config-writer@0.6.94
    - @sap-ux/adp-tooling@0.18.60
    - @sap-ux/ui5-config@0.29.16
    - @sap-ux/flp-config-inquirer@0.4.119
    - @sap-ux/odata-service-writer@0.29.16
    - @sap-ux/preview-middleware@0.23.117
    - @sap-ux/system-access@0.6.50
    - @sap-ux/abap-deploy-config-writer@0.2.69
    - @sap-ux/mockserver-config-writer@0.9.48
    - @sap-ux/project-access@1.35.1
    - @sap-ux/cap-config-writer@0.12.59

## 0.14.59

_Released: 2026-02-10T08:40:44Z_

### Patch Changes

- Updated dependencies [ede6ae8]
    - @sap-ux/abap-deploy-config-inquirer@1.6.95

## 0.14.58

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.94
- @sap-ux/adp-tooling@0.18.59
- @sap-ux/flp-config-inquirer@0.4.118
- @sap-ux/preview-middleware@0.23.116
- @sap-ux/app-config-writer@0.6.93

## 0.14.57

_Released: 2026-02-09T13:27:34Z_

### Patch Changes

- Updated dependencies [40989a9]
    - @sap-ux/preview-middleware@0.23.115
    - @sap-ux/app-config-writer@0.6.93

## 0.14.56

_Released: 2026-02-09T11:21:43Z_

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/project-access@1.35.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.93
    - @sap-ux/adp-tooling@0.18.58
    - @sap-ux/flp-config-inquirer@0.4.117
    - @sap-ux/abap-deploy-config-writer@0.2.68
    - @sap-ux/app-config-writer@0.6.93
    - @sap-ux/cap-config-writer@0.12.58
    - @sap-ux/mockserver-config-writer@0.9.47
    - @sap-ux/odata-service-writer@0.29.15
    - @sap-ux/preview-middleware@0.23.114
    - @sap-ux/system-access@0.6.49

## 0.14.55

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- Updated dependencies [467e6aa]
    - @sap-ux/project-access@1.34.7
    - @sap-ux/abap-deploy-config-writer@0.2.67
    - @sap-ux/adp-tooling@0.18.57
    - @sap-ux/app-config-writer@0.6.92
    - @sap-ux/cap-config-writer@0.12.57
    - @sap-ux/flp-config-inquirer@0.4.116
    - @sap-ux/mockserver-config-writer@0.9.46
    - @sap-ux/odata-service-writer@0.29.14
    - @sap-ux/preview-middleware@0.23.113
    - @sap-ux/system-access@0.6.49
    - @sap-ux/abap-deploy-config-inquirer@1.6.92

## 0.14.54

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.91
- @sap-ux/adp-tooling@0.18.56
- @sap-ux/app-config-writer@0.6.91
- @sap-ux/preview-middleware@0.23.112
- @sap-ux/system-access@0.6.49
- @sap-ux/ui5-config@0.29.15
- @sap-ux/flp-config-inquirer@0.4.115
- @sap-ux/abap-deploy-config-writer@0.2.66
- @sap-ux/cap-config-writer@0.12.56

## 0.14.53

_Released: 2026-02-05T13:02:56Z_

### Patch Changes

- Updated dependencies [df61c3a]
    - @sap-ux/adp-tooling@0.18.55
    - @sap-ux/flp-config-inquirer@0.4.114
    - @sap-ux/preview-middleware@0.23.111
    - @sap-ux/app-config-writer@0.6.90

## 0.14.52

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.90
- @sap-ux/adp-tooling@0.18.54
- @sap-ux/app-config-writer@0.6.90
- @sap-ux/preview-middleware@0.23.110
- @sap-ux/system-access@0.6.48
- @sap-ux/ui5-config@0.29.15
- @sap-ux/flp-config-inquirer@0.4.113
- @sap-ux/abap-deploy-config-writer@0.2.65
- @sap-ux/cap-config-writer@0.12.55

## 0.14.51

_Released: 2026-02-05T09:48:57Z_

### Patch Changes

- Updated dependencies [8a56942]
    - @sap-ux/adp-tooling@0.18.53
    - @sap-ux/flp-config-inquirer@0.4.112
    - @sap-ux/preview-middleware@0.23.109
    - @sap-ux/app-config-writer@0.6.89

## 0.14.50

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/abap-deploy-config-writer@0.2.64
    - @sap-ux/app-config-writer@0.6.89
    - @sap-ux/cap-config-writer@0.12.54
    - @sap-ux/odata-service-writer@0.29.13
    - @sap-ux/project-access@1.34.6
    - @sap-ux/ui5-config@0.29.15
    - @sap-ux/abap-deploy-config-inquirer@1.6.89
    - @sap-ux/flp-config-inquirer@0.4.111
    - @sap-ux/adp-tooling@0.18.52
    - @sap-ux/mockserver-config-writer@0.9.45
    - @sap-ux/preview-middleware@0.23.108
    - @sap-ux/system-access@0.6.47

## 0.14.49

_Released: 2026-02-05T06:48:22Z_

### Patch Changes

- f1e6ed6: fix: Incorrect Adaptation Project configuration for Cloud Foundry projects
- Updated dependencies [f1e6ed6]
    - @sap-ux/adp-tooling@0.18.51
    - @sap-ux/preview-middleware@0.23.107
    - @sap-ux/flp-config-inquirer@0.4.110
    - @sap-ux/app-config-writer@0.6.88

## 0.14.48

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- Updated dependencies [9f11dd2]
    - @sap-ux/preview-middleware@0.23.106
    - @sap-ux/system-access@0.6.47
    - @sap-ux/adp-tooling@0.18.50
    - @sap-ux/app-config-writer@0.6.88
    - @sap-ux/abap-deploy-config-inquirer@1.6.88
    - @sap-ux/flp-config-inquirer@0.4.109
    - @sap-ux/abap-deploy-config-writer@0.2.63
    - @sap-ux/odata-service-writer@0.29.12
    - @sap-ux/cap-config-writer@0.12.53

## 0.14.47

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/odata-service-writer@0.29.12
    - @sap-ux/project-access@1.34.5
    - @sap-ux/abap-deploy-config-inquirer@1.6.87
    - @sap-ux/adp-tooling@0.18.49
    - @sap-ux/app-config-writer@0.6.87
    - @sap-ux/flp-config-inquirer@0.4.108
    - @sap-ux/preview-middleware@0.23.105
    - @sap-ux/system-access@0.6.46
    - @sap-ux/abap-deploy-config-writer@0.2.62
    - @sap-ux/cap-config-writer@0.12.52
    - @sap-ux/mockserver-config-writer@0.9.44

## 0.14.46

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/abap-deploy-config-writer@0.2.61
    - @sap-ux/flp-config-inquirer@0.4.107
    - @sap-ux/logger@0.8.1
    - @sap-ux/odata-service-writer@0.29.11
    - @sap-ux/ui5-config@0.29.14
    - @sap-ux/abap-deploy-config-inquirer@1.6.86
    - @sap-ux/adp-tooling@0.18.48
    - @sap-ux/app-config-writer@0.6.86
    - @sap-ux/preview-middleware@0.23.104
    - @sap-ux/system-access@0.6.45
    - @sap-ux/cap-config-writer@0.12.51
    - @sap-ux/project-access@1.34.4
    - @sap-ux/mockserver-config-writer@0.9.43

## 0.14.45

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- Updated dependencies [6d71400]
    - @sap-ux/odata-service-writer@0.29.10
    - @sap-ux/project-access@1.34.3
    - @sap-ux/adp-tooling@0.18.47
    - @sap-ux/abap-deploy-config-writer@0.2.60
    - @sap-ux/app-config-writer@0.6.85
    - @sap-ux/cap-config-writer@0.12.50
    - @sap-ux/flp-config-inquirer@0.4.106
    - @sap-ux/mockserver-config-writer@0.9.42
    - @sap-ux/preview-middleware@0.23.103
    - @sap-ux/system-access@0.6.44
    - @sap-ux/abap-deploy-config-inquirer@1.6.85

## 0.14.44

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.84
- @sap-ux/adp-tooling@0.18.46
- @sap-ux/app-config-writer@0.6.84
- @sap-ux/preview-middleware@0.23.102
- @sap-ux/system-access@0.6.44
- @sap-ux/ui5-config@0.29.13
- @sap-ux/flp-config-inquirer@0.4.105
- @sap-ux/abap-deploy-config-writer@0.2.59
- @sap-ux/cap-config-writer@0.12.49

## 0.14.43

_Released: 2026-01-27T12:14:20Z_

### Patch Changes

- Updated dependencies [af8d6b8]
    - @sap-ux/preview-middleware@0.23.101
    - @sap-ux/app-config-writer@0.6.83

## 0.14.42

_Released: 2026-01-26T14:35:00Z_

### Patch Changes

- Updated dependencies [c061595]
    - @sap-ux/preview-middleware@0.23.100
    - @sap-ux/app-config-writer@0.6.83

## 0.14.41

_Released: 2026-01-26T09:14:13Z_

### Patch Changes

- Updated dependencies [0492325]
    - @sap-ux/adp-tooling@0.18.45
    - @sap-ux/abap-deploy-config-inquirer@1.6.83
    - @sap-ux/app-config-writer@0.6.83
    - @sap-ux/flp-config-inquirer@0.4.104
    - @sap-ux/odata-service-writer@0.29.9
    - @sap-ux/preview-middleware@0.23.99
    - @sap-ux/system-access@0.6.43
    - @sap-ux/abap-deploy-config-writer@0.2.58

## 0.14.40

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- Updated dependencies [c707af1]
    - @sap-ux/adp-tooling@0.18.44
    - @sap-ux/preview-middleware@0.23.98
    - @sap-ux/flp-config-inquirer@0.4.103
    - @sap-ux/app-config-writer@0.6.82
    - @sap-ux/abap-deploy-config-inquirer@1.6.82
    - @sap-ux/cap-config-writer@0.12.48

## 0.14.39

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- Updated dependencies [d11943d]
    - @sap-ux/abap-deploy-config-inquirer@1.6.81
    - @sap-ux/adp-tooling@0.18.43
    - @sap-ux/app-config-writer@0.6.82
    - @sap-ux/cap-config-writer@0.12.47
    - @sap-ux/flp-config-inquirer@0.4.102
    - @sap-ux/mockserver-config-writer@0.9.41
    - @sap-ux/odata-service-writer@0.29.9
    - @sap-ux/preview-middleware@0.23.97

## 0.14.38

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.80
- @sap-ux/adp-tooling@0.18.42
- @sap-ux/app-config-writer@0.6.81
- @sap-ux/preview-middleware@0.23.96
- @sap-ux/system-access@0.6.42
- @sap-ux/ui5-config@0.29.13
- @sap-ux/flp-config-inquirer@0.4.101
- @sap-ux/abap-deploy-config-writer@0.2.57
- @sap-ux/cap-config-writer@0.12.46

## 0.14.37

_Released: 2026-01-23T10:10:07Z_

### Patch Changes

- 8306385: fix(deps): update dependency diff to v5.2.2 [security]

## 0.14.36

_Released: 2026-01-22T12:07:29Z_

### Patch Changes

- Updated dependencies [1970178]
    - @sap-ux/preview-middleware@0.23.95
    - @sap-ux/app-config-writer@0.6.80

## 0.14.35

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.41
- @sap-ux/preview-middleware@0.23.94
- @sap-ux/flp-config-inquirer@0.4.100
- @sap-ux/abap-deploy-config-inquirer@1.6.79
- @sap-ux/app-config-writer@0.6.80

## 0.14.34

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- Updated dependencies [be67fc4]
- Updated dependencies [be67fc4]
    - @sap-ux/ui5-config@0.29.13
    - @sap-ux/project-access@1.34.2
    - @sap-ux/abap-deploy-config-inquirer@1.6.78
    - @sap-ux/abap-deploy-config-writer@0.2.56
    - @sap-ux/adp-tooling@0.18.40
    - @sap-ux/app-config-writer@0.6.80
    - @sap-ux/mockserver-config-writer@0.9.40
    - @sap-ux/odata-service-writer@0.29.8
    - @sap-ux/cap-config-writer@0.12.45
    - @sap-ux/flp-config-inquirer@0.4.99
    - @sap-ux/preview-middleware@0.23.93
    - @sap-ux/system-access@0.6.41

## 0.14.33

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.77
- @sap-ux/adp-tooling@0.18.39
- @sap-ux/app-config-writer@0.6.79
- @sap-ux/preview-middleware@0.23.92
- @sap-ux/system-access@0.6.41
- @sap-ux/ui5-config@0.29.12
- @sap-ux/flp-config-inquirer@0.4.98
- @sap-ux/abap-deploy-config-writer@0.2.55
- @sap-ux/cap-config-writer@0.12.44

## 0.14.32

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- Updated dependencies [55ac9f0]
    - @sap-ux/project-access@1.34.1
    - @sap-ux/abap-deploy-config-writer@0.2.54
    - @sap-ux/adp-tooling@0.18.38
    - @sap-ux/app-config-writer@0.6.78
    - @sap-ux/cap-config-writer@0.12.43
    - @sap-ux/flp-config-inquirer@0.4.97
    - @sap-ux/mockserver-config-writer@0.9.39
    - @sap-ux/odata-service-writer@0.29.7
    - @sap-ux/preview-middleware@0.23.91
    - @sap-ux/system-access@0.6.40
    - @sap-ux/abap-deploy-config-inquirer@1.6.76

## 0.14.31

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- Updated dependencies [b132944]
    - @sap-ux/project-access@1.34.0
    - @sap-ux/abap-deploy-config-writer@0.2.53
    - @sap-ux/adp-tooling@0.18.37
    - @sap-ux/app-config-writer@0.6.77
    - @sap-ux/cap-config-writer@0.12.42
    - @sap-ux/flp-config-inquirer@0.4.96
    - @sap-ux/mockserver-config-writer@0.9.38
    - @sap-ux/odata-service-writer@0.29.6
    - @sap-ux/preview-middleware@0.23.90
    - @sap-ux/system-access@0.6.40
    - @sap-ux/abap-deploy-config-inquirer@1.6.75

## 0.14.30

_Released: 2026-01-14T13:30:42Z_

### Patch Changes

- Updated dependencies [ce4b29c]
    - @sap-ux/preview-middleware@0.23.89
    - @sap-ux/adp-tooling@0.18.36
    - @sap-ux/app-config-writer@0.6.76
    - @sap-ux/flp-config-inquirer@0.4.95

## 0.14.29

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- Updated dependencies [f13d1c2]
    - @sap-ux/project-access@1.33.2
    - @sap-ux/abap-deploy-config-writer@0.2.52
    - @sap-ux/adp-tooling@0.18.35
    - @sap-ux/app-config-writer@0.6.76
    - @sap-ux/cap-config-writer@0.12.41
    - @sap-ux/flp-config-inquirer@0.4.94
    - @sap-ux/mockserver-config-writer@0.9.37
    - @sap-ux/odata-service-writer@0.29.5
    - @sap-ux/preview-middleware@0.23.88
    - @sap-ux/system-access@0.6.40
    - @sap-ux/abap-deploy-config-inquirer@1.6.74

## 0.14.28

_Released: 2026-01-12T09:10:27Z_

### Patch Changes

- Updated dependencies [234dc8b]
    - @sap-ux/abap-deploy-config-inquirer@1.6.73

## 0.14.27

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/project-access@1.33.1
    - @sap-ux/adp-tooling@0.18.34
    - @sap-ux/abap-deploy-config-inquirer@1.6.72
    - @sap-ux/app-config-writer@0.6.75
    - @sap-ux/flp-config-inquirer@0.4.93
    - @sap-ux/odata-service-writer@0.29.4
    - @sap-ux/preview-middleware@0.23.87
    - @sap-ux/system-access@0.6.40
    - @sap-ux/abap-deploy-config-writer@0.2.51
    - @sap-ux/cap-config-writer@0.12.40
    - @sap-ux/mockserver-config-writer@0.9.36

## 0.14.26

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- Updated dependencies [2204ad3]
    - @sap-ux/odata-service-writer@0.29.3
    - @sap-ux/adp-tooling@0.18.33
    - @sap-ux/abap-deploy-config-inquirer@1.6.71
    - @sap-ux/app-config-writer@0.6.74
    - @sap-ux/flp-config-inquirer@0.4.92
    - @sap-ux/preview-middleware@0.23.86
    - @sap-ux/system-access@0.6.39
    - @sap-ux/abap-deploy-config-writer@0.2.50

## 0.14.25

_Released: 2026-01-07T16:03:58Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.70
- @sap-ux/adp-tooling@0.18.32
- @sap-ux/app-config-writer@0.6.73
- @sap-ux/flp-config-inquirer@0.4.91
- @sap-ux/odata-service-writer@0.29.2
- @sap-ux/preview-middleware@0.23.85
- @sap-ux/system-access@0.6.38
- @sap-ux/abap-deploy-config-writer@0.2.49

## 0.14.24

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.69
- @sap-ux/adp-tooling@0.18.31
- @sap-ux/flp-config-inquirer@0.4.90
- @sap-ux/preview-middleware@0.23.84
- @sap-ux/app-config-writer@0.6.72

## 0.14.23

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.68
- @sap-ux/cap-config-writer@0.12.39
- @sap-ux/flp-config-inquirer@0.4.89
- @sap-ux/adp-tooling@0.18.30
- @sap-ux/preview-middleware@0.23.83
- @sap-ux/app-config-writer@0.6.72

## 0.14.22

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.67
- @sap-ux/cap-config-writer@0.12.38
- @sap-ux/flp-config-inquirer@0.4.88
- @sap-ux/adp-tooling@0.18.29
- @sap-ux/preview-middleware@0.23.82
- @sap-ux/app-config-writer@0.6.72

## 0.14.21

_Released: 2025-12-23T12:18:51Z_

### Patch Changes

- Updated dependencies [e81640f]
    - @sap-ux/preview-middleware@0.23.81
    - @sap-ux/app-config-writer@0.6.72

## 0.14.20

_Released: 2025-12-22T17:36:43Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.66
- @sap-ux/adp-tooling@0.18.28
- @sap-ux/app-config-writer@0.6.72
- @sap-ux/flp-config-inquirer@0.4.87
- @sap-ux/odata-service-writer@0.29.2
- @sap-ux/preview-middleware@0.23.80
- @sap-ux/system-access@0.6.37
- @sap-ux/abap-deploy-config-writer@0.2.48

## 0.14.19

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0
    - @sap-ux/project-access@1.33.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.65
    - @sap-ux/adp-tooling@0.18.27
    - @sap-ux/app-config-writer@0.6.71
    - @sap-ux/cap-config-writer@0.12.37
    - @sap-ux/preview-middleware@0.23.79
    - @sap-ux/system-access@0.6.36
    - @sap-ux/abap-deploy-config-writer@0.2.47
    - @sap-ux/flp-config-inquirer@0.4.86
    - @sap-ux/mockserver-config-writer@0.9.35
    - @sap-ux/odata-service-writer@0.29.2
    - @sap-ux/ui5-config@0.29.12

## 0.14.18

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/abap-deploy-config-inquirer@1.6.64
    - @sap-ux/abap-deploy-config-writer@0.2.46
    - @sap-ux/odata-service-writer@0.29.1
    - @sap-ux/flp-config-inquirer@0.4.85
    - @sap-ux/preview-middleware@0.23.78
    - @sap-ux/app-config-writer@0.6.70
    - @sap-ux/project-access@1.32.17
    - @sap-ux/system-access@0.6.35
    - @sap-ux/adp-tooling@0.18.26
    - @sap-ux/ui5-config@0.29.12
    - @sap-ux/logger@0.7.3
    - @sap-ux/cap-config-writer@0.12.36
    - @sap-ux/mockserver-config-writer@0.9.34

## 0.14.17

_Released: 2025-12-18T13:13:52Z_

### Patch Changes

- Updated dependencies [691ab27]
    - @sap-ux/odata-service-writer@0.29.0
    - @sap-ux/adp-tooling@0.18.25
    - @sap-ux/flp-config-inquirer@0.4.84
    - @sap-ux/preview-middleware@0.23.77
    - @sap-ux/abap-deploy-config-inquirer@1.6.63
    - @sap-ux/app-config-writer@0.6.69

## 0.14.16

_Released: 2025-12-18T08:56:52Z_

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/odata-service-writer@0.28.0
    - @sap-ux/adp-tooling@0.18.24
    - @sap-ux/abap-deploy-config-inquirer@1.6.62
    - @sap-ux/app-config-writer@0.6.69
    - @sap-ux/flp-config-inquirer@0.4.83
    - @sap-ux/preview-middleware@0.23.76
    - @sap-ux/system-access@0.6.34
    - @sap-ux/abap-deploy-config-writer@0.2.45

## 0.14.15

_Released: 2025-12-17T13:45:40Z_

### Patch Changes

- Updated dependencies [a79eb1b]
    - @sap-ux/adp-tooling@0.18.23
    - @sap-ux/flp-config-inquirer@0.4.82
    - @sap-ux/preview-middleware@0.23.75
    - @sap-ux/app-config-writer@0.6.68

## 0.14.14

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- Updated dependencies [ba58398]
    - @sap-ux/system-access@0.6.33
    - @sap-ux/abap-deploy-config-inquirer@1.6.61
    - @sap-ux/adp-tooling@0.18.22
    - @sap-ux/app-config-writer@0.6.68
    - @sap-ux/preview-middleware@0.23.74
    - @sap-ux/ui5-config@0.29.11
    - @sap-ux/abap-deploy-config-writer@0.2.44
    - @sap-ux/flp-config-inquirer@0.4.81
    - @sap-ux/cap-config-writer@0.12.35

## 0.14.13

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/abap-deploy-config-inquirer@1.6.60
    - @sap-ux/abap-deploy-config-writer@0.2.43
    - @sap-ux/mockserver-config-writer@0.9.33
    - @sap-ux/odata-service-writer@0.27.38
    - @sap-ux/flp-config-inquirer@0.4.80
    - @sap-ux/preview-middleware@0.23.73
    - @sap-ux/app-config-writer@0.6.67
    - @sap-ux/cap-config-writer@0.12.34
    - @sap-ux/project-access@1.32.16
    - @sap-ux/system-access@0.6.32
    - @sap-ux/adp-tooling@0.18.21
    - @sap-ux/ui5-config@0.29.11
    - @sap-ux/logger@0.7.2

## 0.14.12

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- Updated dependencies [7217d7d]
    - @sap-ux/project-access@1.32.15
    - @sap-ux/abap-deploy-config-writer@0.2.42
    - @sap-ux/adp-tooling@0.18.20
    - @sap-ux/app-config-writer@0.6.66
    - @sap-ux/cap-config-writer@0.12.33
    - @sap-ux/flp-config-inquirer@0.4.79
    - @sap-ux/mockserver-config-writer@0.9.32
    - @sap-ux/odata-service-writer@0.27.37
    - @sap-ux/preview-middleware@0.23.72
    - @sap-ux/system-access@0.6.31
    - @sap-ux/abap-deploy-config-inquirer@1.6.59

## 0.14.11

_Released: 2025-12-12T10:48:23Z_

### Patch Changes

- Updated dependencies [31591a1]
    - @sap-ux/app-config-writer@0.6.65

## 0.14.10

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- Updated dependencies [e1647fe]
    - @sap-ux/odata-service-writer@0.27.36
    - @sap-ux/adp-tooling@0.18.19
    - @sap-ux/flp-config-inquirer@0.4.78
    - @sap-ux/preview-middleware@0.23.71
    - @sap-ux/abap-deploy-config-inquirer@1.6.58
    - @sap-ux/app-config-writer@0.6.64

## 0.14.9

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- Updated dependencies [4bdced0]
    - @sap-ux/project-access@1.32.14
    - @sap-ux/abap-deploy-config-writer@0.2.41
    - @sap-ux/adp-tooling@0.18.18
    - @sap-ux/app-config-writer@0.6.64
    - @sap-ux/cap-config-writer@0.12.32
    - @sap-ux/flp-config-inquirer@0.4.77
    - @sap-ux/mockserver-config-writer@0.9.31
    - @sap-ux/odata-service-writer@0.27.35
    - @sap-ux/preview-middleware@0.23.70
    - @sap-ux/system-access@0.6.31
    - @sap-ux/abap-deploy-config-inquirer@1.6.57

## 0.14.8

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- Updated dependencies [985223a]
    - @sap-ux/preview-middleware@0.23.69
    - @sap-ux/project-access@1.32.13
    - @sap-ux/app-config-writer@0.6.63
    - @sap-ux/abap-deploy-config-writer@0.2.40
    - @sap-ux/adp-tooling@0.18.17
    - @sap-ux/cap-config-writer@0.12.31
    - @sap-ux/flp-config-inquirer@0.4.76
    - @sap-ux/mockserver-config-writer@0.9.30
    - @sap-ux/odata-service-writer@0.27.34
    - @sap-ux/system-access@0.6.31
    - @sap-ux/abap-deploy-config-inquirer@1.6.56

## 0.14.7

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues
- Updated dependencies [037a430]
    - @sap-ux/abap-deploy-config-inquirer@1.6.55
    - @sap-ux/abap-deploy-config-writer@0.2.39
    - @sap-ux/flp-config-inquirer@0.4.75
    - @sap-ux/preview-middleware@0.23.68
    - @sap-ux/app-config-writer@0.6.62
    - @sap-ux/system-access@0.6.31
    - @sap-ux/adp-tooling@0.18.16
    - @sap-ux/odata-service-writer@0.27.33
    - @sap-ux/ui5-config@0.29.10
    - @sap-ux/cap-config-writer@0.12.30

## 0.14.6

_Released: 2025-12-08T11:51:00Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.54
- @sap-ux/adp-tooling@0.18.15
- @sap-ux/app-config-writer@0.6.61
- @sap-ux/flp-config-inquirer@0.4.74
- @sap-ux/odata-service-writer@0.27.33
- @sap-ux/preview-middleware@0.23.67
- @sap-ux/system-access@0.6.30
- @sap-ux/abap-deploy-config-writer@0.2.38

## 0.14.5

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.53
- @sap-ux/cap-config-writer@0.12.29
- @sap-ux/flp-config-inquirer@0.4.73
- @sap-ux/adp-tooling@0.18.14
- @sap-ux/preview-middleware@0.23.66
- @sap-ux/app-config-writer@0.6.60

## 0.14.4

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- Updated dependencies [45fe64e]
    - @sap-ux/project-access@1.32.12
    - @sap-ux/abap-deploy-config-writer@0.2.37
    - @sap-ux/adp-tooling@0.18.13
    - @sap-ux/app-config-writer@0.6.60
    - @sap-ux/cap-config-writer@0.12.28
    - @sap-ux/flp-config-inquirer@0.4.72
    - @sap-ux/mockserver-config-writer@0.9.29
    - @sap-ux/odata-service-writer@0.27.33
    - @sap-ux/preview-middleware@0.23.65
    - @sap-ux/system-access@0.6.29
    - @sap-ux/abap-deploy-config-inquirer@1.6.52

## 0.14.3

_Released: 2025-12-04T07:10:48Z_

### Patch Changes

- Updated dependencies [324d8ed]
    - @sap-ux/preview-middleware@0.23.64
    - @sap-ux/adp-tooling@0.18.12
    - @sap-ux/app-config-writer@0.6.59
    - @sap-ux/flp-config-inquirer@0.4.71

## 0.14.2

_Released: 2025-11-28T13:51:14Z_

### Patch Changes

- Updated dependencies [9c66de4]
    - @sap-ux/adp-tooling@0.18.11
    - @sap-ux/flp-config-inquirer@0.4.70
    - @sap-ux/preview-middleware@0.23.63
    - @sap-ux/app-config-writer@0.6.59

## 0.14.1

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- Updated dependencies [07725fe]
    - @sap-ux/project-access@1.32.11
    - @sap-ux/abap-deploy-config-writer@0.2.36
    - @sap-ux/adp-tooling@0.18.10
    - @sap-ux/app-config-writer@0.6.59
    - @sap-ux/cap-config-writer@0.12.27
    - @sap-ux/flp-config-inquirer@0.4.69
    - @sap-ux/mockserver-config-writer@0.9.28
    - @sap-ux/odata-service-writer@0.27.32
    - @sap-ux/preview-middleware@0.23.62
    - @sap-ux/system-access@0.6.29
    - @sap-ux/abap-deploy-config-inquirer@1.6.51

## 0.14.0

_Released: 2025-11-27T12:06:24Z_

### Minor Changes

- e94df25: feat(create): enable card generator for CAP project

## 0.13.172

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/odata-service-writer@0.27.31
    - @sap-ux/mockserver-config-writer@0.9.27
    - @sap-ux/ui5-config@0.29.10
    - @sap-ux/adp-tooling@0.18.9
    - @sap-ux/abap-deploy-config-inquirer@1.6.50
    - @sap-ux/app-config-writer@0.6.58
    - @sap-ux/flp-config-inquirer@0.4.68
    - @sap-ux/preview-middleware@0.23.61
    - @sap-ux/system-access@0.6.29
    - @sap-ux/abap-deploy-config-writer@0.2.35
    - @sap-ux/project-access@1.32.10
    - @sap-ux/cap-config-writer@0.12.26

## 0.13.171

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.8
- @sap-ux/preview-middleware@0.23.60
- @sap-ux/flp-config-inquirer@0.4.67
- @sap-ux/abap-deploy-config-inquirer@1.6.49
- @sap-ux/app-config-writer@0.6.57

## 0.13.170

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.48
- @sap-ux/adp-tooling@0.18.7
- @sap-ux/flp-config-inquirer@0.4.66
- @sap-ux/preview-middleware@0.23.59
- @sap-ux/app-config-writer@0.6.57

## 0.13.169

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- Updated dependencies [7c09c8e]
- Updated dependencies [1c13c9c]
    - @sap-ux/project-access@1.32.9
    - @sap-ux/cap-config-writer@0.12.25
    - @sap-ux/abap-deploy-config-writer@0.2.34
    - @sap-ux/adp-tooling@0.18.6
    - @sap-ux/app-config-writer@0.6.57
    - @sap-ux/flp-config-inquirer@0.4.65
    - @sap-ux/mockserver-config-writer@0.9.26
    - @sap-ux/odata-service-writer@0.27.30
    - @sap-ux/preview-middleware@0.23.58
    - @sap-ux/system-access@0.6.28
    - @sap-ux/abap-deploy-config-inquirer@1.6.47

## 0.13.168

_Released: 2025-11-21T15:52:30Z_

### Patch Changes

- Updated dependencies [6872b31]
    - @sap-ux/adp-tooling@0.18.5
    - @sap-ux/flp-config-inquirer@0.4.64
    - @sap-ux/preview-middleware@0.23.57
    - @sap-ux/app-config-writer@0.6.56

## 0.13.167

_Released: 2025-11-20T16:33:02Z_

### Patch Changes

- Updated dependencies [d37ad9b]
    - @sap-ux/preview-middleware@0.23.56
    - @sap-ux/app-config-writer@0.6.56

## 0.13.166

_Released: 2025-11-18T12:29:09Z_

### Patch Changes

- Updated dependencies [5475b5b]
    - @sap-ux/adp-tooling@0.18.4
    - @sap-ux/preview-middleware@0.23.55
    - @sap-ux/flp-config-inquirer@0.4.63
    - @sap-ux/app-config-writer@0.6.56

## 0.13.165

_Released: 2025-11-12T16:47:06Z_

### Patch Changes

- Updated dependencies [744fa93]
    - @sap-ux/adp-tooling@0.18.3
    - @sap-ux/flp-config-inquirer@0.4.62
    - @sap-ux/preview-middleware@0.23.54
    - @sap-ux/app-config-writer@0.6.56

## 0.13.164

_Released: 2025-11-12T13:11:21Z_

### Patch Changes

- 92ec778: feat: Replace existing inbounds scenario now replaces all inbounds in FLP configuration generator for ADP
- Updated dependencies [92ec778]
    - @sap-ux/adp-tooling@0.18.2
    - @sap-ux/flp-config-inquirer@0.4.61
    - @sap-ux/preview-middleware@0.23.53
    - @sap-ux/app-config-writer@0.6.56

## 0.13.163

_Released: 2025-11-12T08:08:16Z_

### Patch Changes

- Updated dependencies [3017ce7]
    - @sap-ux/adp-tooling@0.18.1
    - @sap-ux/flp-config-inquirer@0.4.60
    - @sap-ux/preview-middleware@0.23.52
    - @sap-ux/app-config-writer@0.6.56

## 0.13.162

_Released: 2025-11-11T10:38:48Z_

### Patch Changes

- 55b2f11: feat: automatically generate README.md on build

## 0.13.161

_Released: 2025-11-10T14:56:50Z_

### Patch Changes

- Updated dependencies [aa2c7df]
    - @sap-ux/adp-tooling@0.18.0
    - @sap-ux/flp-config-inquirer@0.4.59
    - @sap-ux/preview-middleware@0.23.51
    - @sap-ux/app-config-writer@0.6.56

## 0.13.160

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- @sap-ux/adp-tooling@0.17.8
- @sap-ux/preview-middleware@0.23.50
- @sap-ux/flp-config-inquirer@0.4.58
- @sap-ux/abap-deploy-config-inquirer@1.6.46
- @sap-ux/app-config-writer@0.6.56

## 0.13.159

_Released: 2025-11-07T10:42:49Z_

### Patch Changes

- Updated dependencies [81c99f9]
    - @sap-ux/preview-middleware@0.23.49
    - @sap-ux/app-config-writer@0.6.56

## 0.13.158

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.45
- @sap-ux/cap-config-writer@0.12.24
- @sap-ux/flp-config-inquirer@0.4.57
- @sap-ux/adp-tooling@0.17.7
- @sap-ux/preview-middleware@0.23.48
- @sap-ux/app-config-writer@0.6.56

## 0.13.157

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/abap-deploy-config-inquirer@1.6.44
    - @sap-ux/abap-deploy-config-writer@0.2.33
    - @sap-ux/mockserver-config-writer@0.9.25
    - @sap-ux/odata-service-writer@0.27.29
    - @sap-ux/flp-config-inquirer@0.4.56
    - @sap-ux/preview-middleware@0.23.47
    - @sap-ux/app-config-writer@0.6.56
    - @sap-ux/cap-config-writer@0.12.23
    - @sap-ux/project-access@1.32.8
    - @sap-ux/system-access@0.6.28
    - @sap-ux/adp-tooling@0.17.6
    - @sap-ux/ui5-config@0.29.9
    - @sap-ux/logger@0.7.1

## 0.13.156

_Released: 2025-11-04T05:14:45Z_

### Patch Changes

- Updated dependencies [db63f7b]
    - @sap-ux/preview-middleware@0.23.46
    - @sap-ux/app-config-writer@0.6.55

## 0.13.155

_Released: 2025-11-04T04:08:19Z_

### Patch Changes

- Updated dependencies [e985618]
    - @sap-ux/preview-middleware@0.23.45
    - @sap-ux/app-config-writer@0.6.55

## 0.13.154

_Released: 2025-11-03T12:49:26Z_

### Patch Changes

- Updated dependencies [a0c3b6c]
    - @sap-ux/preview-middleware@0.23.44
    - @sap-ux/app-config-writer@0.6.55

## 0.13.153

_Released: 2025-11-03T10:50:00Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.43
- @sap-ux/adp-tooling@0.17.5
- @sap-ux/flp-config-inquirer@0.4.55
- @sap-ux/preview-middleware@0.23.43
- @sap-ux/app-config-writer@0.6.55

## 0.13.152

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.42
- @sap-ux/adp-tooling@0.17.4
- @sap-ux/app-config-writer@0.6.55
- @sap-ux/preview-middleware@0.23.42
- @sap-ux/system-access@0.6.27
- @sap-ux/ui5-config@0.29.8
- @sap-ux/flp-config-inquirer@0.4.54
- @sap-ux/abap-deploy-config-writer@0.2.32
- @sap-ux/cap-config-writer@0.12.22

## 0.13.151

_Released: 2025-10-30T10:09:21Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.41
- @sap-ux/adp-tooling@0.17.3
- @sap-ux/app-config-writer@0.6.54
- @sap-ux/flp-config-inquirer@0.4.53
- @sap-ux/preview-middleware@0.23.41
- @sap-ux/system-access@0.6.26
- @sap-ux/abap-deploy-config-writer@0.2.31

## 0.13.150

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.40
- @sap-ux/adp-tooling@0.17.2
- @sap-ux/app-config-writer@0.6.53
- @sap-ux/preview-middleware@0.23.40
- @sap-ux/system-access@0.6.25
- @sap-ux/ui5-config@0.29.8
- @sap-ux/flp-config-inquirer@0.4.52
- @sap-ux/abap-deploy-config-writer@0.2.30
- @sap-ux/cap-config-writer@0.12.21

## 0.13.149

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.39
- @sap-ux/adp-tooling@0.17.1
- @sap-ux/app-config-writer@0.6.52
- @sap-ux/preview-middleware@0.23.39
- @sap-ux/system-access@0.6.24
- @sap-ux/ui5-config@0.29.8
- @sap-ux/flp-config-inquirer@0.4.51
- @sap-ux/abap-deploy-config-writer@0.2.29
- @sap-ux/cap-config-writer@0.12.20

## 0.13.148

_Released: 2025-10-28T13:36:39Z_

### Patch Changes

- Updated dependencies [cdeb18b]
    - @sap-ux/adp-tooling@0.17.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.38
    - @sap-ux/app-config-writer@0.6.51
    - @sap-ux/flp-config-inquirer@0.4.50
    - @sap-ux/preview-middleware@0.23.38
    - @sap-ux/system-access@0.6.23
    - @sap-ux/abap-deploy-config-writer@0.2.28

## 0.13.147

_Released: 2025-10-28T09:08:24Z_

### Patch Changes

- Updated dependencies [05ecba6]
    - @sap-ux/adp-tooling@0.16.14
    - @sap-ux/flp-config-inquirer@0.4.49
    - @sap-ux/preview-middleware@0.23.37
    - @sap-ux/app-config-writer@0.6.50

## 0.13.146

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- Updated dependencies [d895232]
    - @sap-ux/project-access@1.32.7
    - @sap-ux/abap-deploy-config-writer@0.2.27
    - @sap-ux/adp-tooling@0.16.13
    - @sap-ux/app-config-writer@0.6.50
    - @sap-ux/cap-config-writer@0.12.19
    - @sap-ux/flp-config-inquirer@0.4.48
    - @sap-ux/mockserver-config-writer@0.9.24
    - @sap-ux/odata-service-writer@0.27.28
    - @sap-ux/preview-middleware@0.23.36
    - @sap-ux/system-access@0.6.22
    - @sap-ux/abap-deploy-config-inquirer@1.6.37

## 0.13.145

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- fa9580c: chore - Rimraf upgrade
- Updated dependencies [fa9580c]
    - @sap-ux/adp-tooling@0.16.12
    - @sap-ux/flp-config-inquirer@0.4.47
    - @sap-ux/preview-middleware@0.23.35
    - @sap-ux/app-config-writer@0.6.49
    - @sap-ux/abap-deploy-config-inquirer@1.6.36
    - @sap-ux/system-access@0.6.22
    - @sap-ux/abap-deploy-config-writer@0.2.26

## 0.13.144

_Released: 2025-10-22T12:44:17Z_

### Patch Changes

- Updated dependencies [27fb53e]
    - @sap-ux/adp-tooling@0.16.11
    - @sap-ux/flp-config-inquirer@0.4.46
    - @sap-ux/preview-middleware@0.23.34
    - @sap-ux/app-config-writer@0.6.48

## 0.13.143

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- Updated dependencies [ea0a942]
    - @sap-ux/project-access@1.32.6
    - @sap-ux/abap-deploy-config-writer@0.2.25
    - @sap-ux/adp-tooling@0.16.10
    - @sap-ux/app-config-writer@0.6.48
    - @sap-ux/cap-config-writer@0.12.18
    - @sap-ux/flp-config-inquirer@0.4.45
    - @sap-ux/mockserver-config-writer@0.9.23
    - @sap-ux/odata-service-writer@0.27.27
    - @sap-ux/preview-middleware@0.23.33
    - @sap-ux/system-access@0.6.21
    - @sap-ux/abap-deploy-config-inquirer@1.6.35

## 0.13.142

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.34
- @sap-ux/adp-tooling@0.16.9
- @sap-ux/flp-config-inquirer@0.4.44
- @sap-ux/preview-middleware@0.23.32
- @sap-ux/app-config-writer@0.6.47

## 0.13.141

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- Updated dependencies [c5d7915]
    - @sap-ux/project-access@1.32.5
    - @sap-ux/abap-deploy-config-writer@0.2.24
    - @sap-ux/adp-tooling@0.16.8
    - @sap-ux/app-config-writer@0.6.47
    - @sap-ux/cap-config-writer@0.12.17
    - @sap-ux/flp-config-inquirer@0.4.43
    - @sap-ux/mockserver-config-writer@0.9.22
    - @sap-ux/odata-service-writer@0.27.26
    - @sap-ux/preview-middleware@0.23.31
    - @sap-ux/system-access@0.6.21
    - @sap-ux/abap-deploy-config-inquirer@1.6.33

## 0.13.140

_Released: 2025-10-20T13:41:22Z_

### Patch Changes

- 20edaf3: feat: add help description to root level commands

## 0.13.139

_Released: 2025-10-17T14:58:57Z_

### Patch Changes

- Updated dependencies [233259c]
    - @sap-ux/adp-tooling@0.16.7
    - @sap-ux/flp-config-inquirer@0.4.42
    - @sap-ux/preview-middleware@0.23.30
    - @sap-ux/app-config-writer@0.6.46

## 0.13.138

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.32
- @sap-ux/adp-tooling@0.16.6
- @sap-ux/app-config-writer@0.6.46
- @sap-ux/preview-middleware@0.23.29
- @sap-ux/system-access@0.6.21
- @sap-ux/ui5-config@0.29.8
- @sap-ux/flp-config-inquirer@0.4.41
- @sap-ux/abap-deploy-config-writer@0.2.23
- @sap-ux/cap-config-writer@0.12.16

## 0.13.137

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.31
- @sap-ux/cap-config-writer@0.12.15
- @sap-ux/flp-config-inquirer@0.4.40
- @sap-ux/adp-tooling@0.16.5
- @sap-ux/preview-middleware@0.23.28
- @sap-ux/app-config-writer@0.6.45

## 0.13.136

_Released: 2025-10-15T16:45:46Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.30
- @sap-ux/adp-tooling@0.16.4
- @sap-ux/flp-config-inquirer@0.4.39
- @sap-ux/preview-middleware@0.23.27
- @sap-ux/app-config-writer@0.6.45

## 0.13.135

_Released: 2025-10-15T14:30:03Z_

### Patch Changes

- Updated dependencies [441be86]
    - @sap-ux/adp-tooling@0.16.3
    - @sap-ux/flp-config-inquirer@0.4.38
    - @sap-ux/preview-middleware@0.23.26
    - @sap-ux/app-config-writer@0.6.45

## 0.13.134

_Released: 2025-10-14T15:08:41Z_

### Patch Changes

- Updated dependencies [3e4bf96]
    - @sap-ux/adp-tooling@0.16.2
    - @sap-ux/flp-config-inquirer@0.4.37
    - @sap-ux/preview-middleware@0.23.25
    - @sap-ux/app-config-writer@0.6.45

## 0.13.133

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- Updated dependencies [bacaf93]
    - @sap-ux/abap-deploy-config-inquirer@1.6.29
    - @sap-ux/system-access@0.6.20
    - @sap-ux/adp-tooling@0.16.1
    - @sap-ux/app-config-writer@0.6.45
    - @sap-ux/flp-config-inquirer@0.4.36
    - @sap-ux/preview-middleware@0.23.24
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/cap-config-writer@0.12.14
    - @sap-ux/abap-deploy-config-writer@0.2.22

## 0.13.132

_Released: 2025-10-14T12:44:48Z_

### Patch Changes

- Updated dependencies [99155bf]
    - @sap-ux/app-config-writer@0.6.44

## 0.13.131

_Released: 2025-10-13T14:40:48Z_

### Patch Changes

- Updated dependencies [247a5a9]
    - @sap-ux/adp-tooling@0.16.0
    - @sap-ux/flp-config-inquirer@0.4.35
    - @sap-ux/preview-middleware@0.23.23
    - @sap-ux/app-config-writer@0.6.43

## 0.13.130

_Released: 2025-10-13T07:04:12Z_

### Patch Changes

- Updated dependencies [1df9184]
    - @sap-ux/adp-tooling@0.15.38
    - @sap-ux/flp-config-inquirer@0.4.34
    - @sap-ux/preview-middleware@0.23.22
    - @sap-ux/app-config-writer@0.6.43

## 0.13.129

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.37
- @sap-ux/preview-middleware@0.23.21
- @sap-ux/flp-config-inquirer@0.4.33
- @sap-ux/abap-deploy-config-inquirer@1.6.28
- @sap-ux/app-config-writer@0.6.43

## 0.13.128

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- Updated dependencies [9e94382]
    - @sap-ux/preview-middleware@0.23.20
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/app-config-writer@0.6.43
    - @sap-ux/abap-deploy-config-inquirer@1.6.27
    - @sap-ux/abap-deploy-config-writer@0.2.21
    - @sap-ux/adp-tooling@0.15.36
    - @sap-ux/mockserver-config-writer@0.9.21
    - @sap-ux/odata-service-writer@0.27.25
    - @sap-ux/project-access@1.32.4
    - @sap-ux/flp-config-inquirer@0.4.32
    - @sap-ux/cap-config-writer@0.12.13
    - @sap-ux/system-access@0.6.19

## 0.13.127

_Released: 2025-10-10T09:39:17Z_

### Patch Changes

- Updated dependencies [e015869]
    - @sap-ux/flp-config-inquirer@0.4.31
    - @sap-ux/adp-tooling@0.15.35
    - @sap-ux/preview-middleware@0.23.19
    - @sap-ux/app-config-writer@0.6.42

## 0.13.126

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.26
- @sap-ux/adp-tooling@0.15.34
- @sap-ux/flp-config-inquirer@0.4.30
- @sap-ux/preview-middleware@0.23.18
- @sap-ux/app-config-writer@0.6.42
- @sap-ux/cap-config-writer@0.12.12

## 0.13.125

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/abap-deploy-config-writer@0.2.20
    - @sap-ux/mockserver-config-writer@0.9.20
    - @sap-ux/odata-service-writer@0.27.24
    - @sap-ux/preview-middleware@0.23.17
    - @sap-ux/app-config-writer@0.6.42
    - @sap-ux/cap-config-writer@0.12.11
    - @sap-ux/project-access@1.32.3
    - @sap-ux/system-access@0.6.19
    - @sap-ux/adp-tooling@0.15.33
    - @sap-ux/ui5-config@0.29.7
    - @sap-ux/flp-config-inquirer@0.4.29
    - @sap-ux/abap-deploy-config-inquirer@1.6.25

## 0.13.124

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- Updated dependencies [d866995]
    - @sap-ux/ui5-config@0.29.6
    - @sap-ux/abap-deploy-config-inquirer@1.6.24
    - @sap-ux/abap-deploy-config-writer@0.2.19
    - @sap-ux/adp-tooling@0.15.32
    - @sap-ux/app-config-writer@0.6.41
    - @sap-ux/mockserver-config-writer@0.9.19
    - @sap-ux/odata-service-writer@0.27.23
    - @sap-ux/project-access@1.32.2
    - @sap-ux/flp-config-inquirer@0.4.28
    - @sap-ux/preview-middleware@0.23.16
    - @sap-ux/cap-config-writer@0.12.10
    - @sap-ux/system-access@0.6.18

## 0.13.123

_Released: 2025-10-03T09:25:07Z_

### Patch Changes

- 4b0b8fb: fix: Missing build script for ADP onPremise projects leads to error during deployment
- Updated dependencies [4b0b8fb]
    - @sap-ux/abap-deploy-config-writer@0.2.18

## 0.13.122

_Released: 2025-09-29T10:51:35Z_

### Patch Changes

- Updated dependencies [a22b24e]
    - @sap-ux/preview-middleware@0.23.15
    - @sap-ux/app-config-writer@0.6.40

## 0.13.121

_Released: 2025-09-26T12:52:39Z_

### Patch Changes

- Updated dependencies [fe5fd09]
    - @sap-ux/abap-deploy-config-inquirer@1.6.23

## 0.13.120

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/preview-middleware@0.23.14
    - @sap-ux/app-config-writer@0.6.40
    - @sap-ux/abap-deploy-config-inquirer@1.6.22
    - @sap-ux/adp-tooling@0.15.31
    - @sap-ux/flp-config-inquirer@0.4.27
    - @sap-ux/system-access@0.6.18
    - @sap-ux/cap-config-writer@0.12.9
    - @sap-ux/abap-deploy-config-writer@0.2.17

## 0.13.119

_Released: 2025-09-23T12:40:54Z_

### Patch Changes

- Updated dependencies [bfdbaca]
    - @sap-ux/abap-deploy-config-inquirer@1.6.21

## 0.13.118

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/abap-deploy-config-inquirer@1.6.20
    - @sap-ux/app-config-writer@0.6.39
    - @sap-ux/ui5-config@0.29.5
    - @sap-ux/adp-tooling@0.15.30
    - @sap-ux/flp-config-inquirer@0.4.26
    - @sap-ux/preview-middleware@0.23.13
    - @sap-ux/system-access@0.6.17
    - @sap-ux/abap-deploy-config-writer@0.2.16
    - @sap-ux/mockserver-config-writer@0.9.18
    - @sap-ux/odata-service-writer@0.27.22
    - @sap-ux/project-access@1.32.1
    - @sap-ux/cap-config-writer@0.12.8

## 0.13.117

_Released: 2025-09-19T12:41:40Z_

### Patch Changes

- Updated dependencies [c15aa4f]
    - @sap-ux/abap-deploy-config-writer@0.2.15

## 0.13.116

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- Updated dependencies [f9b4afe]
    - @sap-ux/project-access@1.32.0
    - @sap-ux/abap-deploy-config-writer@0.2.14
    - @sap-ux/adp-tooling@0.15.29
    - @sap-ux/app-config-writer@0.6.38
    - @sap-ux/cap-config-writer@0.12.7
    - @sap-ux/flp-config-inquirer@0.4.25
    - @sap-ux/mockserver-config-writer@0.9.17
    - @sap-ux/odata-service-writer@0.27.21
    - @sap-ux/preview-middleware@0.23.12
    - @sap-ux/system-access@0.6.16
    - @sap-ux/abap-deploy-config-inquirer@1.6.19

## 0.13.115

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- Updated dependencies [c385a76]
    - @sap-ux/project-access@1.31.0
    - @sap-ux/abap-deploy-config-writer@0.2.13
    - @sap-ux/adp-tooling@0.15.28
    - @sap-ux/app-config-writer@0.6.37
    - @sap-ux/cap-config-writer@0.12.6
    - @sap-ux/flp-config-inquirer@0.4.24
    - @sap-ux/mockserver-config-writer@0.9.16
    - @sap-ux/odata-service-writer@0.27.20
    - @sap-ux/preview-middleware@0.23.11
    - @sap-ux/system-access@0.6.16
    - @sap-ux/abap-deploy-config-inquirer@1.6.18

## 0.13.114

_Released: 2025-09-17T12:37:03Z_

### Patch Changes

- Updated dependencies [8e8d781]
    - @sap-ux/preview-middleware@0.23.10
    - @sap-ux/app-config-writer@0.6.36

## 0.13.113

_Released: 2025-09-16T13:41:31Z_

### Patch Changes

- Updated dependencies [4fa9dd9]
    - @sap-ux/preview-middleware@0.23.9
    - @sap-ux/app-config-writer@0.6.36

## 0.13.112

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- Updated dependencies [8ccc4da]
    - @sap-ux/ui5-config@0.29.4
    - @sap-ux/abap-deploy-config-inquirer@1.6.17
    - @sap-ux/abap-deploy-config-writer@0.2.12
    - @sap-ux/adp-tooling@0.15.27
    - @sap-ux/app-config-writer@0.6.36
    - @sap-ux/mockserver-config-writer@0.9.15
    - @sap-ux/odata-service-writer@0.27.19
    - @sap-ux/project-access@1.30.14
    - @sap-ux/flp-config-inquirer@0.4.23
    - @sap-ux/preview-middleware@0.23.8
    - @sap-ux/cap-config-writer@0.12.5
    - @sap-ux/system-access@0.6.16

## 0.13.111

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.16
- @sap-ux/cap-config-writer@0.12.4
- @sap-ux/flp-config-inquirer@0.4.22
- @sap-ux/adp-tooling@0.15.26
- @sap-ux/preview-middleware@0.23.7
- @sap-ux/app-config-writer@0.6.35

## 0.13.110

_Released: 2025-09-03T14:26:25Z_

### Patch Changes

- Updated dependencies [f46dd02]
    - @sap-ux/abap-deploy-config-inquirer@1.6.15
    - @sap-ux/adp-tooling@0.15.25
    - @sap-ux/flp-config-inquirer@0.4.21
    - @sap-ux/preview-middleware@0.23.6
    - @sap-ux/app-config-writer@0.6.35

## 0.13.109

_Released: 2025-09-03T13:57:15Z_

### Patch Changes

- Updated dependencies [2aecea7]
    - @sap-ux/abap-deploy-config-inquirer@1.6.14

## 0.13.108

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- @sap-ux/preview-middleware@0.23.5
- @sap-ux/abap-deploy-config-inquirer@1.6.13
- @sap-ux/adp-tooling@0.15.24
- @sap-ux/app-config-writer@0.6.35
- @sap-ux/flp-config-inquirer@0.4.20
- @sap-ux/system-access@0.6.16
- @sap-ux/abap-deploy-config-writer@0.2.11

## 0.13.107

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.12
- @sap-ux/adp-tooling@0.15.23
- @sap-ux/app-config-writer@0.6.34
- @sap-ux/preview-middleware@0.23.4
- @sap-ux/system-access@0.6.15
- @sap-ux/ui5-config@0.29.3
- @sap-ux/flp-config-inquirer@0.4.19
- @sap-ux/abap-deploy-config-writer@0.2.10
- @sap-ux/cap-config-writer@0.12.3

## 0.13.106

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/abap-deploy-config-inquirer@1.6.11
    - @sap-ux/app-config-writer@0.6.33
    - @sap-ux/ui5-config@0.29.3
    - @sap-ux/adp-tooling@0.15.22
    - @sap-ux/flp-config-inquirer@0.4.18
    - @sap-ux/preview-middleware@0.23.3
    - @sap-ux/system-access@0.6.14
    - @sap-ux/abap-deploy-config-writer@0.2.9
    - @sap-ux/mockserver-config-writer@0.9.14
    - @sap-ux/odata-service-writer@0.27.18
    - @sap-ux/project-access@1.30.13
    - @sap-ux/cap-config-writer@0.12.2

## 0.13.105

_Released: 2025-08-25T12:19:51Z_

### Patch Changes

- Updated dependencies [384bb40]
    - @sap-ux/abap-deploy-config-inquirer@1.6.10
    - @sap-ux/adp-tooling@0.15.21
    - @sap-ux/flp-config-inquirer@0.4.17
    - @sap-ux/preview-middleware@0.23.2
    - @sap-ux/app-config-writer@0.6.32

## 0.13.104

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.9
- @sap-ux/adp-tooling@0.15.20
- @sap-ux/app-config-writer@0.6.32
- @sap-ux/preview-middleware@0.23.1
- @sap-ux/system-access@0.6.13
- @sap-ux/ui5-config@0.29.2
- @sap-ux/flp-config-inquirer@0.4.16
- @sap-ux/abap-deploy-config-writer@0.2.8
- @sap-ux/cap-config-writer@0.12.1

## 0.13.103

_Released: 2025-08-20T14:35:17Z_

### Patch Changes

- Updated dependencies [372e9ce]
    - @sap-ux/preview-middleware@0.23.0
    - @sap-ux/app-config-writer@0.6.31

## 0.13.102

_Released: 2025-08-20T12:18:39Z_

### Patch Changes

- Updated dependencies [0729936]
    - @sap-ux/adp-tooling@0.15.19
    - @sap-ux/flp-config-inquirer@0.4.15
    - @sap-ux/preview-middleware@0.22.1
    - @sap-ux/app-config-writer@0.6.31

## 0.13.101

_Released: 2025-08-20T10:21:41Z_

### Patch Changes

- Updated dependencies [a39e0d9]
    - @sap-ux/preview-middleware@0.22.0
    - @sap-ux/app-config-writer@0.6.31

## 0.13.100

_Released: 2025-08-20T06:12:11Z_

### Patch Changes

- Updated dependencies [9f84298]
    - @sap-ux/adp-tooling@0.15.18
    - @sap-ux/flp-config-inquirer@0.4.14
    - @sap-ux/preview-middleware@0.21.7
    - @sap-ux/app-config-writer@0.6.31

## 0.13.99

_Released: 2025-08-19T15:08:38Z_

### Patch Changes

- Updated dependencies [8178b2b]
    - @sap-ux/cap-config-writer@0.12.0

## 0.13.98

_Released: 2025-08-14T15:20:59Z_

### Patch Changes

- Updated dependencies [55bb22e]
    - @sap-ux/cap-config-writer@0.11.0

## 0.13.97

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- Updated dependencies [178dbea]
    - @sap-ux/abap-deploy-config-inquirer@1.6.8
    - @sap-ux/mockserver-config-writer@0.9.13
    - @sap-ux/odata-service-writer@0.27.17
    - @sap-ux/adp-tooling@0.15.17
    - @sap-ux/ui5-config@0.29.2
    - @sap-ux/flp-config-inquirer@0.4.13
    - @sap-ux/preview-middleware@0.21.6
    - @sap-ux/abap-deploy-config-writer@0.2.7
    - @sap-ux/app-config-writer@0.6.31
    - @sap-ux/project-access@1.30.12
    - @sap-ux/cap-config-writer@0.10.27
    - @sap-ux/system-access@0.6.12

## 0.13.96

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.16
- @sap-ux/preview-middleware@0.21.5
- @sap-ux/project-access@1.30.11
- @sap-ux/flp-config-inquirer@0.4.12
- @sap-ux/app-config-writer@0.6.30
- @sap-ux/abap-deploy-config-writer@0.2.6
- @sap-ux/cap-config-writer@0.10.26
- @sap-ux/mockserver-config-writer@0.9.12
- @sap-ux/odata-service-writer@0.27.16
- @sap-ux/system-access@0.6.12
- @sap-ux/abap-deploy-config-inquirer@1.6.7

## 0.13.95

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.6
- @sap-ux/adp-tooling@0.15.15
- @sap-ux/flp-config-inquirer@0.4.11
- @sap-ux/preview-middleware@0.21.4
- @sap-ux/app-config-writer@0.6.29

## 0.13.94

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.5
- @sap-ux/cap-config-writer@0.10.25
- @sap-ux/flp-config-inquirer@0.4.10
- @sap-ux/adp-tooling@0.15.14
- @sap-ux/preview-middleware@0.21.3
- @sap-ux/app-config-writer@0.6.29

## 0.13.93

_Released: 2025-08-06T13:30:46Z_

### Patch Changes

- Updated dependencies [ad49c30]
    - @sap-ux/preview-middleware@0.21.2
    - @sap-ux/app-config-writer@0.6.29

## 0.13.92

_Released: 2025-08-04T07:58:35Z_

### Patch Changes

- Updated dependencies [98fbd93]
    - @sap-ux/adp-tooling@0.15.13
    - @sap-ux/preview-middleware@0.21.1
    - @sap-ux/flp-config-inquirer@0.4.9
    - @sap-ux/app-config-writer@0.6.29

## 0.13.91

_Released: 2025-08-01T13:45:39Z_

### Patch Changes

- Updated dependencies [b1213b1]
    - @sap-ux/preview-middleware@0.21.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.4
    - @sap-ux/adp-tooling@0.15.12
    - @sap-ux/app-config-writer@0.6.29
    - @sap-ux/flp-config-inquirer@0.4.8
    - @sap-ux/system-access@0.6.12
    - @sap-ux/abap-deploy-config-writer@0.2.5

## 0.13.90

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- Updated dependencies [43bc887]
    - @sap-ux/ui5-config@0.29.1
    - @sap-ux/abap-deploy-config-inquirer@1.6.3
    - @sap-ux/abap-deploy-config-writer@0.2.4
    - @sap-ux/adp-tooling@0.15.11
    - @sap-ux/app-config-writer@0.6.28
    - @sap-ux/mockserver-config-writer@0.9.11
    - @sap-ux/odata-service-writer@0.27.15
    - @sap-ux/project-access@1.30.10
    - @sap-ux/flp-config-inquirer@0.4.7
    - @sap-ux/preview-middleware@0.20.74
    - @sap-ux/cap-config-writer@0.10.24
    - @sap-ux/system-access@0.6.11

## 0.13.89

_Released: 2025-07-31T15:48:38Z_

### Patch Changes

- Updated dependencies [7b6aaa3]
    - @sap-ux/app-config-writer@0.6.27

## 0.13.88

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.2
- @sap-ux/adp-tooling@0.15.10
- @sap-ux/flp-config-inquirer@0.4.6
- @sap-ux/preview-middleware@0.20.73
- @sap-ux/app-config-writer@0.6.26

## 0.13.87

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- Updated dependencies [009143e]
    - @sap-ux/preview-middleware@0.20.72
    - @sap-ux/app-config-writer@0.6.26
    - @sap-ux/adp-tooling@0.15.9
    - @sap-ux/project-access@1.30.9
    - @sap-ux/flp-config-inquirer@0.4.5
    - @sap-ux/abap-deploy-config-writer@0.2.3
    - @sap-ux/cap-config-writer@0.10.23
    - @sap-ux/mockserver-config-writer@0.9.10
    - @sap-ux/odata-service-writer@0.27.14
    - @sap-ux/system-access@0.6.11
    - @sap-ux/abap-deploy-config-inquirer@1.6.1

## 0.13.86

_Released: 2025-07-30T11:42:24Z_

### Patch Changes

- Updated dependencies [6e2c5aa]
    - @sap-ux/abap-deploy-config-inquirer@1.6.0

## 0.13.85

_Released: 2025-07-30T07:47:49Z_

### Patch Changes

- d0c5ee1: feat: enhance cli command descriptions

## 0.13.84

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- Updated dependencies [4e0bd83]
    - @sap-ux/project-access@1.30.8
    - @sap-ux/abap-deploy-config-writer@0.2.2
    - @sap-ux/adp-tooling@0.15.8
    - @sap-ux/app-config-writer@0.6.25
    - @sap-ux/cap-config-writer@0.10.22
    - @sap-ux/flp-config-inquirer@0.4.4
    - @sap-ux/mockserver-config-writer@0.9.9
    - @sap-ux/odata-service-writer@0.27.13
    - @sap-ux/preview-middleware@0.20.71
    - @sap-ux/system-access@0.6.11
    - @sap-ux/abap-deploy-config-inquirer@1.5.2

## 0.13.83

_Released: 2025-07-28T08:36:50Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.5.1
- @sap-ux/adp-tooling@0.15.7
- @sap-ux/app-config-writer@0.6.24
- @sap-ux/flp-config-inquirer@0.4.3
- @sap-ux/preview-middleware@0.20.70
- @sap-ux/system-access@0.6.11
- @sap-ux/abap-deploy-config-writer@0.2.1

## 0.13.82

_Released: 2025-07-25T11:40:41Z_

### Patch Changes

- Updated dependencies [e25ee86]
    - @sap-ux/adp-tooling@0.15.6
    - @sap-ux/flp-config-inquirer@0.4.2
    - @sap-ux/preview-middleware@0.20.69
    - @sap-ux/app-config-writer@0.6.23

## 0.13.81

_Released: 2025-07-25T09:16:43Z_

### Patch Changes

- Updated dependencies [d4a45ae]
    - @sap-ux/adp-tooling@0.15.5
    - @sap-ux/flp-config-inquirer@0.4.1
    - @sap-ux/preview-middleware@0.20.68
    - @sap-ux/app-config-writer@0.6.23

## 0.13.80

_Released: 2025-07-24T09:25:40Z_

### Patch Changes

- Updated dependencies [089b56f]
    - @sap-ux/abap-deploy-config-inquirer@1.5.0
    - @sap-ux/flp-config-inquirer@0.4.0

## 0.13.79

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- Updated dependencies [ca44076]
    - @sap-ux/cap-config-writer@0.10.21
    - @sap-ux/abap-deploy-config-inquirer@1.4.38
    - @sap-ux/flp-config-inquirer@0.3.49
    - @sap-ux/adp-tooling@0.15.4
    - @sap-ux/preview-middleware@0.20.67
    - @sap-ux/app-config-writer@0.6.23

## 0.13.78

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.3
- @sap-ux/preview-middleware@0.20.66
- @sap-ux/flp-config-inquirer@0.3.48
- @sap-ux/abap-deploy-config-inquirer@1.4.37
- @sap-ux/app-config-writer@0.6.23

## 0.13.77

_Released: 2025-07-17T17:44:35Z_

### Patch Changes

- Updated dependencies [22fc2bf]
    - @sap-ux/preview-middleware@0.20.65
    - @sap-ux/app-config-writer@0.6.23

## 0.13.76

_Released: 2025-07-17T13:47:26Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.36
- @sap-ux/adp-tooling@0.15.2
- @sap-ux/flp-config-inquirer@0.3.47
- @sap-ux/preview-middleware@0.20.64
- @sap-ux/app-config-writer@0.6.23

## 0.13.75

_Released: 2025-07-17T08:59:54Z_

### Patch Changes

- Updated dependencies [52ac1b0]
    - @sap-ux/adp-tooling@0.15.1
    - @sap-ux/flp-config-inquirer@0.3.46
    - @sap-ux/preview-middleware@0.20.63
    - @sap-ux/app-config-writer@0.6.23

## 0.13.74

_Released: 2025-07-16T14:40:22Z_

### Patch Changes

- Updated dependencies [e53c1f8]
    - @sap-ux/abap-deploy-config-writer@0.2.0
    - @sap-ux/adp-tooling@0.15.0
    - @sap-ux/flp-config-inquirer@0.3.45
    - @sap-ux/preview-middleware@0.20.62
    - @sap-ux/app-config-writer@0.6.23

## 0.13.73

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.35
- @sap-ux/adp-tooling@0.14.44
- @sap-ux/flp-config-inquirer@0.3.44
- @sap-ux/preview-middleware@0.20.61
- @sap-ux/app-config-writer@0.6.23

## 0.13.72

_Released: 2025-07-15T08:04:00Z_

### Patch Changes

- Updated dependencies [eafb486]
    - @sap-ux/preview-middleware@0.20.60
    - @sap-ux/app-config-writer@0.6.23

## 0.13.71

_Released: 2025-07-14T09:23:59Z_

### Patch Changes

- Updated dependencies [e5de360]
    - @sap-ux/preview-middleware@0.20.59
    - @sap-ux/app-config-writer@0.6.23

## 0.13.70

_Released: 2025-07-11T15:10:00Z_

### Patch Changes

- @sap-ux/adp-tooling@0.14.43
- @sap-ux/flp-config-inquirer@0.3.43
- @sap-ux/preview-middleware@0.20.58
- @sap-ux/app-config-writer@0.6.23

## 0.13.69

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.34
- @sap-ux/cap-config-writer@0.10.20
- @sap-ux/flp-config-inquirer@0.3.42
- @sap-ux/adp-tooling@0.14.42
- @sap-ux/preview-middleware@0.20.57
- @sap-ux/app-config-writer@0.6.23

## 0.13.68

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- Updated dependencies [58cdce6]
    - @sap-ux/project-access@1.30.7
    - @sap-ux/abap-deploy-config-writer@0.1.17
    - @sap-ux/adp-tooling@0.14.41
    - @sap-ux/app-config-writer@0.6.23
    - @sap-ux/cap-config-writer@0.10.19
    - @sap-ux/flp-config-inquirer@0.3.41
    - @sap-ux/mockserver-config-writer@0.9.8
    - @sap-ux/odata-service-writer@0.27.12
    - @sap-ux/preview-middleware@0.20.56
    - @sap-ux/system-access@0.6.10
    - @sap-ux/abap-deploy-config-inquirer@1.4.33

## 0.13.67

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.32
- @sap-ux/cap-config-writer@0.10.18
- @sap-ux/flp-config-inquirer@0.3.40
- @sap-ux/adp-tooling@0.14.40
- @sap-ux/preview-middleware@0.20.55
- @sap-ux/app-config-writer@0.6.22

## 0.13.66

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- Updated dependencies [69f62ec]
    - @sap-ux/abap-deploy-config-inquirer@1.4.31
    - @sap-ux/mockserver-config-writer@0.9.7
    - @sap-ux/odata-service-writer@0.27.11
    - @sap-ux/flp-config-inquirer@0.3.39
    - @sap-ux/app-config-writer@0.6.22
    - @sap-ux/cap-config-writer@0.10.17
    - @sap-ux/adp-tooling@0.14.39
    - @sap-ux/preview-middleware@0.20.54
    - @sap-ux/system-access@0.6.10
    - @sap-ux/ui5-config@0.29.0
    - @sap-ux/abap-deploy-config-writer@0.1.16

## 0.13.65

_Released: 2025-07-04T11:50:04Z_

### Patch Changes

- fca048c: Remove unused dependency to @sap-ux/cards-editor-config-writer

## 0.13.64

_Released: 2025-07-04T10:48:56Z_

### Patch Changes

- e9beeb4: fix: Various bugs in FLP config generator for Adaptation Project
- Updated dependencies [e9beeb4]
    - @sap-ux/adp-tooling@0.14.38
    - @sap-ux/flp-config-inquirer@0.3.38
    - @sap-ux/preview-middleware@0.20.53
    - @sap-ux/app-config-writer@0.6.21

## 0.13.63

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- Updated dependencies [c0fa1d1]
    - @sap-ux/ui5-config@0.29.0
    - @sap-ux/abap-deploy-config-inquirer@1.4.30
    - @sap-ux/abap-deploy-config-writer@0.1.15
    - @sap-ux/adp-tooling@0.14.37
    - @sap-ux/app-config-writer@0.6.21
    - @sap-ux/cards-editor-config-writer@0.5.4
    - @sap-ux/mockserver-config-writer@0.9.6
    - @sap-ux/odata-service-writer@0.27.10
    - @sap-ux/project-access@1.30.6
    - @sap-ux/flp-config-inquirer@0.3.37
    - @sap-ux/preview-middleware@0.20.52
    - @sap-ux/cap-config-writer@0.10.16
    - @sap-ux/system-access@0.6.9

## 0.13.62

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- Updated dependencies [7a4543e]
    - @sap-ux/project-access@1.30.5
    - @sap-ux/abap-deploy-config-writer@0.1.14
    - @sap-ux/adp-tooling@0.14.36
    - @sap-ux/app-config-writer@0.6.20
    - @sap-ux/cap-config-writer@0.10.15
    - @sap-ux/cards-editor-config-writer@0.5.3
    - @sap-ux/flp-config-inquirer@0.3.36
    - @sap-ux/mockserver-config-writer@0.9.5
    - @sap-ux/odata-service-writer@0.27.9
    - @sap-ux/preview-middleware@0.20.51
    - @sap-ux/system-access@0.6.9
    - @sap-ux/abap-deploy-config-inquirer@1.4.29

## 0.13.61

_Released: 2025-07-03T10:55:06Z_

### Patch Changes

- Updated dependencies [fc8cc4a]
    - @sap-ux/preview-middleware@0.20.50
    - @sap-ux/app-config-writer@0.6.19

## 0.13.60

_Released: 2025-07-03T08:59:28Z_

### Patch Changes

- Updated dependencies [67cf59e]
    - @sap-ux/preview-middleware@0.20.49
    - @sap-ux/app-config-writer@0.6.19

## 0.13.59

_Released: 2025-07-02T05:46:03Z_

### Patch Changes

- Updated dependencies [6c2d08a]
    - @sap-ux/adp-tooling@0.14.35
    - @sap-ux/preview-middleware@0.20.48
    - @sap-ux/flp-config-inquirer@0.3.35
    - @sap-ux/app-config-writer@0.6.19

## 0.13.58

_Released: 2025-06-30T16:59:25Z_

### Patch Changes

- Updated dependencies [a9df80c]
    - @sap-ux/app-config-writer@0.6.19

## 0.13.57

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- Updated dependencies [b9675bb]
    - @sap-ux/abap-deploy-config-inquirer@1.4.28
    - @sap-ux/odata-service-writer@0.27.8
    - @sap-ux/flp-config-inquirer@0.3.34
    - @sap-ux/app-config-writer@0.6.18
    - @sap-ux/cap-config-writer@0.10.14
    - @sap-ux/adp-tooling@0.14.34
    - @sap-ux/preview-middleware@0.20.47

## 0.13.56

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- Updated dependencies [f75b89d]
    - @sap-ux/project-access@1.30.4
    - @sap-ux/ui5-config@0.28.3
    - @sap-ux/abap-deploy-config-writer@0.1.13
    - @sap-ux/adp-tooling@0.14.33
    - @sap-ux/app-config-writer@0.6.17
    - @sap-ux/cap-config-writer@0.10.13
    - @sap-ux/cards-editor-config-writer@0.5.3
    - @sap-ux/flp-config-inquirer@0.3.33
    - @sap-ux/mockserver-config-writer@0.9.4
    - @sap-ux/odata-service-writer@0.27.7
    - @sap-ux/preview-middleware@0.20.46
    - @sap-ux/system-access@0.6.9
    - @sap-ux/abap-deploy-config-inquirer@1.4.27

## 0.13.55

_Released: 2025-06-27T13:35:21Z_

### Patch Changes

- Updated dependencies [0db69d6]
    - @sap-ux/preview-middleware@0.20.45
    - @sap-ux/app-config-writer@0.6.16

## 0.13.54

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.26
- @sap-ux/adp-tooling@0.14.32
- @sap-ux/app-config-writer@0.6.16
- @sap-ux/preview-middleware@0.20.44
- @sap-ux/system-access@0.6.9
- @sap-ux/ui5-config@0.28.2
- @sap-ux/flp-config-inquirer@0.3.32
- @sap-ux/abap-deploy-config-writer@0.1.12
- @sap-ux/cap-config-writer@0.10.12

## 0.13.53

_Released: 2025-06-25T10:51:12Z_

### Patch Changes

- Updated dependencies [83109eb]
    - @sap-ux/adp-tooling@0.14.31
    - @sap-ux/flp-config-inquirer@0.3.31
    - @sap-ux/preview-middleware@0.20.43
    - @sap-ux/app-config-writer@0.6.15

## 0.13.52

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.25
- @sap-ux/cap-config-writer@0.10.11
- @sap-ux/flp-config-inquirer@0.3.30
- @sap-ux/adp-tooling@0.14.30
- @sap-ux/preview-middleware@0.20.42
- @sap-ux/app-config-writer@0.6.15

## 0.13.51

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- f9ea9e3: feat: Enhance ADP FLP configuration generator
- Updated dependencies [f9ea9e3]
    - @sap-ux/adp-tooling@0.14.29
    - @sap-ux/flp-config-inquirer@0.3.29
    - @sap-ux/preview-middleware@0.20.41
    - @sap-ux/abap-deploy-config-inquirer@1.4.24
    - @sap-ux/app-config-writer@0.6.15
    - @sap-ux/system-access@0.6.8
    - @sap-ux/project-access@1.30.3
    - @sap-ux/abap-deploy-config-writer@0.1.11
    - @sap-ux/cap-config-writer@0.10.10
    - @sap-ux/cards-editor-config-writer@0.5.2
    - @sap-ux/mockserver-config-writer@0.9.3
    - @sap-ux/odata-service-writer@0.27.6

## 0.13.50

_Released: 2025-06-23T22:19:01Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.23
- @sap-ux/adp-tooling@0.14.28
- @sap-ux/app-config-writer@0.6.14
- @sap-ux/preview-middleware@0.20.40
- @sap-ux/system-access@0.6.7
- @sap-ux/flp-config-inquirer@0.3.28
- @sap-ux/abap-deploy-config-writer@0.1.10

## 0.13.49

_Released: 2025-06-20T08:26:14Z_

### Patch Changes

- Updated dependencies [5a88606]
    - @sap-ux/abap-deploy-config-inquirer@1.4.22

## 0.13.48

_Released: 2025-06-19T10:31:56Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.21
- @sap-ux/adp-tooling@0.14.27
- @sap-ux/app-config-writer@0.6.13
- @sap-ux/preview-middleware@0.20.39
- @sap-ux/system-access@0.6.6
- @sap-ux/flp-config-inquirer@0.3.27
- @sap-ux/abap-deploy-config-writer@0.1.9

## 0.13.47

_Released: 2025-06-19T04:44:24Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.20
- @sap-ux/adp-tooling@0.14.26
- @sap-ux/app-config-writer@0.6.12
- @sap-ux/preview-middleware@0.20.38
- @sap-ux/system-access@0.6.5
- @sap-ux/flp-config-inquirer@0.3.26
- @sap-ux/abap-deploy-config-writer@0.1.8

## 0.13.46

_Released: 2025-06-18T14:50:19Z_

### Patch Changes

- Updated dependencies [3ea811a]
    - @sap-ux/abap-deploy-config-writer@0.1.7
    - @sap-ux/cap-config-writer@0.10.9

## 0.13.45

_Released: 2025-06-18T13:37:01Z_

### Patch Changes

- 9de0d46: No card config generation for CAP projects

## 0.13.44

_Released: 2025-06-18T09:42:08Z_

### Patch Changes

- Updated dependencies [14c2776]
    - @sap-ux/app-config-writer@0.6.11

## 0.13.43

_Released: 2025-06-17T13:40:19Z_

### Patch Changes

- @sap-ux/adp-tooling@0.14.25
- @sap-ux/flp-config-inquirer@0.3.25
- @sap-ux/preview-middleware@0.20.37
- @sap-ux/app-config-writer@0.6.10

## 0.13.42

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.19
- @sap-ux/cap-config-writer@0.10.8
- @sap-ux/flp-config-inquirer@0.3.24
- @sap-ux/adp-tooling@0.14.24
- @sap-ux/preview-middleware@0.20.36
- @sap-ux/app-config-writer@0.6.10

## 0.13.41

_Released: 2025-06-16T11:05:48Z_

### Patch Changes

- Updated dependencies [59771f3]
    - @sap-ux/preview-middleware@0.20.35
    - @sap-ux/app-config-writer@0.6.10

## 0.13.40

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- @sap-ux/adp-tooling@0.14.23
- @sap-ux/preview-middleware@0.20.34
- @sap-ux/abap-deploy-config-inquirer@1.4.18
- @sap-ux/flp-config-inquirer@0.3.23
- @sap-ux/app-config-writer@0.6.10

## 0.13.39

_Released: 2025-06-16T05:54:38Z_

### Patch Changes

- Updated dependencies [65edfba]
    - @sap-ux/adp-tooling@0.14.22
    - @sap-ux/flp-config-inquirer@0.3.22
    - @sap-ux/preview-middleware@0.20.33
    - @sap-ux/app-config-writer@0.6.10

## 0.13.38

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- @sap-ux/adp-tooling@0.14.21
- @sap-ux/preview-middleware@0.20.32
- @sap-ux/flp-config-inquirer@0.3.21
- @sap-ux/abap-deploy-config-inquirer@1.4.17
- @sap-ux/app-config-writer@0.6.10

## 0.13.37

_Released: 2025-06-13T13:16:13Z_

### Patch Changes

- Updated dependencies [a9e93ff]
    - @sap-ux/preview-middleware@0.20.31
    - @sap-ux/app-config-writer@0.6.10

## 0.13.36

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- Updated dependencies [bf752f3]
    - @sap-ux/abap-deploy-config-inquirer@1.4.16
    - @sap-ux/adp-tooling@0.14.20
    - @sap-ux/flp-config-inquirer@0.3.20
    - @sap-ux/preview-middleware@0.20.30
    - @sap-ux/app-config-writer@0.6.10

## 0.13.35

_Released: 2025-06-11T12:23:45Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.15
- @sap-ux/adp-tooling@0.14.19
- @sap-ux/app-config-writer@0.6.10
- @sap-ux/preview-middleware@0.20.29
- @sap-ux/system-access@0.6.4
- @sap-ux/flp-config-inquirer@0.3.19
- @sap-ux/abap-deploy-config-writer@0.1.6

## 0.13.34

_Released: 2025-06-10T17:08:16Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.14
- @sap-ux/adp-tooling@0.14.18
- @sap-ux/app-config-writer@0.6.9
- @sap-ux/preview-middleware@0.20.28
- @sap-ux/system-access@0.6.3
- @sap-ux/flp-config-inquirer@0.3.18
- @sap-ux/abap-deploy-config-writer@0.1.5

## 0.13.33

_Released: 2025-06-10T09:28:31Z_

### Patch Changes

- Updated dependencies [f4439f1]
    - @sap-ux/adp-tooling@0.14.17
    - @sap-ux/flp-config-inquirer@0.3.17
    - @sap-ux/preview-middleware@0.20.27
    - @sap-ux/app-config-writer@0.6.8

## 0.13.32

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.13
- @sap-ux/cap-config-writer@0.10.7
- @sap-ux/flp-config-inquirer@0.3.16
- @sap-ux/adp-tooling@0.14.16
- @sap-ux/preview-middleware@0.20.26
- @sap-ux/app-config-writer@0.6.8

## 0.13.31

_Released: 2025-06-10T04:37:22Z_

### Patch Changes

- Updated dependencies [135c3ae]
    - @sap-ux/preview-middleware@0.20.25
    - @sap-ux/app-config-writer@0.6.8

## 0.13.30

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- Updated dependencies [d6943aa]
    - @sap-ux/abap-deploy-config-inquirer@1.4.12
    - @sap-ux/adp-tooling@0.14.15
    - @sap-ux/flp-config-inquirer@0.3.15
    - @sap-ux/preview-middleware@0.20.24
    - @sap-ux/app-config-writer@0.6.8

## 0.13.29

_Released: 2025-06-09T08:08:28Z_

### Patch Changes

- Updated dependencies [ec78662]
    - @sap-ux/preview-middleware@0.20.23
    - @sap-ux/app-config-writer@0.6.8

## 0.13.28

_Released: 2025-06-05T16:14:06Z_

### Patch Changes

- Updated dependencies [18c7e5d]
    - @sap-ux/abap-deploy-config-inquirer@1.4.11

## 0.13.27

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.10
- @sap-ux/cap-config-writer@0.10.6
- @sap-ux/flp-config-inquirer@0.3.14
- @sap-ux/adp-tooling@0.14.14
- @sap-ux/preview-middleware@0.20.22
- @sap-ux/app-config-writer@0.6.8

## 0.13.26

_Released: 2025-06-05T11:52:10Z_

### Patch Changes

- Updated dependencies [461c297]
    - @sap-ux/preview-middleware@0.20.21
    - @sap-ux/app-config-writer@0.6.8

## 0.13.25

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- Updated dependencies [15ec5c4]
    - @sap-ux/abap-deploy-config-inquirer@1.4.9
    - @sap-ux/cap-config-writer@0.10.5
    - @sap-ux/flp-config-inquirer@0.3.13
    - @sap-ux/adp-tooling@0.14.13
    - @sap-ux/preview-middleware@0.20.20
    - @sap-ux/app-config-writer@0.6.8

## 0.13.24

_Released: 2025-06-04T10:59:54Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.8
- @sap-ux/adp-tooling@0.14.12
- @sap-ux/app-config-writer@0.6.8
- @sap-ux/preview-middleware@0.20.19
- @sap-ux/system-access@0.6.2
- @sap-ux/flp-config-inquirer@0.3.12
- @sap-ux/abap-deploy-config-writer@0.1.4

## 0.13.23

_Released: 2025-06-03T11:51:09Z_

### Patch Changes

- Updated dependencies [920c23d]
    - @sap-ux/preview-middleware@0.20.18
    - @sap-ux/app-config-writer@0.6.7

## 0.13.22

_Released: 2025-06-03T07:44:02Z_

### Patch Changes

- Updated dependencies [58cea5c]
    - @sap-ux/app-config-writer@0.6.7

## 0.13.21

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.7
- @sap-ux/cap-config-writer@0.10.4
- @sap-ux/flp-config-inquirer@0.3.11
- @sap-ux/adp-tooling@0.14.11
- @sap-ux/preview-middleware@0.20.17
- @sap-ux/app-config-writer@0.6.6

## 0.13.20

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- Updated dependencies [61ea5c0]
    - @sap-ux/adp-tooling@0.14.10
    - @sap-ux/ui5-config@0.28.2
    - @sap-ux/flp-config-inquirer@0.3.10
    - @sap-ux/preview-middleware@0.20.16
    - @sap-ux/abap-deploy-config-inquirer@1.4.6
    - @sap-ux/abap-deploy-config-writer@0.1.3
    - @sap-ux/app-config-writer@0.6.6
    - @sap-ux/cards-editor-config-writer@0.5.2
    - @sap-ux/mockserver-config-writer@0.9.2
    - @sap-ux/odata-service-writer@0.27.5
    - @sap-ux/project-access@1.30.2
    - @sap-ux/cap-config-writer@0.10.3
    - @sap-ux/system-access@0.6.1

## 0.13.19

_Released: 2025-05-29T19:25:53Z_

### Patch Changes

- Updated dependencies [af47fcc]
    - @sap-ux/app-config-writer@0.6.5

## 0.13.18

_Released: 2025-05-29T08:13:17Z_

### Patch Changes

- Updated dependencies [f9e4913]
    - @sap-ux/odata-service-writer@0.27.4
    - @sap-ux/adp-tooling@0.14.9
    - @sap-ux/flp-config-inquirer@0.3.9
    - @sap-ux/preview-middleware@0.20.15
    - @sap-ux/app-config-writer@0.6.4

## 0.13.17

_Released: 2025-05-28T15:06:33Z_

### Patch Changes

- Updated dependencies [f8deed9]
    - @sap-ux/app-config-writer@0.6.4

## 0.13.16

_Released: 2025-05-28T07:35:56Z_

### Patch Changes

- Updated dependencies [4c6b7a1]
    - @sap-ux/abap-deploy-config-inquirer@1.4.5

## 0.13.15

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.4
- @sap-ux/cap-config-writer@0.10.2
- @sap-ux/flp-config-inquirer@0.3.8
- @sap-ux/adp-tooling@0.14.8
- @sap-ux/preview-middleware@0.20.14
- @sap-ux/app-config-writer@0.6.3

## 0.13.14

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.3
- @sap-ux/adp-tooling@0.14.7
- @sap-ux/flp-config-inquirer@0.3.7
- @sap-ux/preview-middleware@0.20.13
- @sap-ux/app-config-writer@0.6.3

## 0.13.13

_Released: 2025-05-27T14:27:55Z_

### Patch Changes

- Updated dependencies [87ecdb8]
    - @sap-ux/preview-middleware@0.20.12
    - @sap-ux/app-config-writer@0.6.3

## 0.13.12

_Released: 2025-05-26T11:57:48Z_

### Patch Changes

- Updated dependencies [6e2ef66]
    - @sap-ux/odata-service-writer@0.27.3
    - @sap-ux/adp-tooling@0.14.6
    - @sap-ux/flp-config-inquirer@0.3.6
    - @sap-ux/preview-middleware@0.20.11
    - @sap-ux/app-config-writer@0.6.3

## 0.13.11

_Released: 2025-05-23T13:35:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.2
- @sap-ux/adp-tooling@0.14.5
- @sap-ux/app-config-writer@0.6.3
- @sap-ux/preview-middleware@0.20.10
- @sap-ux/system-access@0.6.1
- @sap-ux/flp-config-inquirer@0.3.5
- @sap-ux/abap-deploy-config-writer@0.1.2

## 0.13.10

_Released: 2025-05-23T12:26:54Z_

### Patch Changes

- Updated dependencies [8e44d02]
    - @sap-ux/adp-tooling@0.14.4
    - @sap-ux/flp-config-inquirer@0.3.4
    - @sap-ux/preview-middleware@0.20.9
    - @sap-ux/app-config-writer@0.6.2

## 0.13.9

_Released: 2025-05-22T16:20:10Z_

### Patch Changes

- Updated dependencies [07eaebf]
    - @sap-ux/odata-service-writer@0.27.2
    - @sap-ux/adp-tooling@0.14.3
    - @sap-ux/flp-config-inquirer@0.3.3
    - @sap-ux/preview-middleware@0.20.8
    - @sap-ux/app-config-writer@0.6.2

## 0.13.8

_Released: 2025-05-22T12:34:30Z_

### Patch Changes

- Updated dependencies [2702f19]
    - @sap-ux/preview-middleware@0.20.7
    - @sap-ux/app-config-writer@0.6.2

## 0.13.7

_Released: 2025-05-21T11:50:26Z_

### Patch Changes

- Updated dependencies [225e7d7]
    - @sap-ux/preview-middleware@0.20.6
    - @sap-ux/app-config-writer@0.6.2

## 0.13.6

_Released: 2025-05-20T13:37:04Z_

### Patch Changes

- 0748e90: fix create readme for cards-editor

## 0.13.5

_Released: 2025-05-20T08:06:09Z_

### Patch Changes

- Updated dependencies [48872e8]
    - @sap-ux/preview-middleware@0.20.5
    - @sap-ux/app-config-writer@0.6.2

## 0.13.4

_Released: 2025-05-19T05:14:26Z_

### Patch Changes

- c9b65f0: Replace usage of cards-editor-config-writer with app-config-writer.
  Added UI5.yaml config path option for cards-editor command.
- Updated dependencies [c9b65f0]
- Updated dependencies [c9b65f0]
    - @sap-ux/preview-middleware@0.20.4
    - @sap-ux/app-config-writer@0.6.2

## 0.13.3

_Released: 2025-05-16T08:49:04Z_

### Patch Changes

- Updated dependencies [b49c43f]
    - @sap-ux/preview-middleware@0.20.3
    - @sap-ux/app-config-writer@0.6.1

## 0.13.2

_Released: 2025-05-15T14:05:09Z_

### Patch Changes

- Updated dependencies [5f3aa03]
    - @sap-ux/adp-tooling@0.14.2
    - @sap-ux/preview-middleware@0.20.2
    - @sap-ux/flp-config-inquirer@0.3.2
    - @sap-ux/app-config-writer@0.6.1

## 0.13.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- Updated dependencies [5e0020b]
    - @sap-ux/odata-service-writer@0.27.1
    - @sap-ux/ui5-config@0.28.1
    - @sap-ux/adp-tooling@0.14.1
    - @sap-ux/abap-deploy-config-inquirer@1.4.1
    - @sap-ux/abap-deploy-config-writer@0.1.1
    - @sap-ux/app-config-writer@0.6.1
    - @sap-ux/cards-editor-config-writer@0.5.1
    - @sap-ux/mockserver-config-writer@0.9.1
    - @sap-ux/project-access@1.30.1
    - @sap-ux/flp-config-inquirer@0.3.1
    - @sap-ux/preview-middleware@0.20.1
    - @sap-ux/cap-config-writer@0.10.1
    - @sap-ux/system-access@0.6.0

## 0.13.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/abap-deploy-config-inquirer@1.4.0
    - @sap-ux/cards-editor-config-writer@0.5.0
    - @sap-ux/abap-deploy-config-writer@0.1.0
    - @sap-ux/mockserver-config-writer@0.9.0
    - @sap-ux/odata-service-writer@0.27.0
    - @sap-ux/flp-config-inquirer@0.3.0
    - @sap-ux/preview-middleware@0.20.0
    - @sap-ux/app-config-writer@0.6.0
    - @sap-ux/cap-config-writer@0.10.0
    - @sap-ux/project-access@1.30.0
    - @sap-ux/system-access@0.6.0
    - @sap-ux/adp-tooling@0.14.0
    - @sap-ux/ui5-config@0.28.0
    - @sap-ux/logger@0.7.0

## 0.12.76

_Released: 2025-05-14T12:10:48Z_

### Patch Changes

- 2ba9fe9: feat: Improve ADP generator writer by refactoring its logic
- Updated dependencies [2ba9fe9]
    - @sap-ux/adp-tooling@0.13.45
    - @sap-ux/flp-config-inquirer@0.2.90
    - @sap-ux/preview-middleware@0.19.43
    - @sap-ux/app-config-writer@0.5.54

## 0.12.75

_Released: 2025-05-14T10:05:14Z_

### Patch Changes

- Updated dependencies [a49ed05]
    - @sap-ux/preview-middleware@0.19.42
    - @sap-ux/app-config-writer@0.5.54

## 0.12.74

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- @sap-ux/preview-middleware@0.19.41
- @sap-ux/abap-deploy-config-inquirer@1.3.2
- @sap-ux/adp-tooling@0.13.44
- @sap-ux/app-config-writer@0.5.54
- @sap-ux/system-access@0.5.39
- @sap-ux/flp-config-inquirer@0.2.89
- @sap-ux/abap-deploy-config-writer@0.0.110

## 0.12.73

_Released: 2025-05-08T10:12:31Z_

### Patch Changes

- Updated dependencies [6cb23c8]
    - @sap-ux/adp-tooling@0.13.43
    - @sap-ux/flp-config-inquirer@0.2.88
    - @sap-ux/preview-middleware@0.19.40
    - @sap-ux/app-config-writer@0.5.53

## 0.12.72

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- Updated dependencies [ea0e2c0]
    - @sap-ux/project-access@1.29.22
    - @sap-ux/abap-deploy-config-writer@0.0.109
    - @sap-ux/adp-tooling@0.13.42
    - @sap-ux/app-config-writer@0.5.53
    - @sap-ux/cap-config-writer@0.9.29
    - @sap-ux/cards-editor-config-writer@0.4.16
    - @sap-ux/flp-config-inquirer@0.2.87
    - @sap-ux/mockserver-config-writer@0.8.15
    - @sap-ux/odata-service-writer@0.26.18
    - @sap-ux/preview-middleware@0.19.39
    - @sap-ux/system-access@0.5.38
    - @sap-ux/abap-deploy-config-inquirer@1.3.1

## 0.12.71

_Released: 2025-05-02T16:07:01Z_

### Patch Changes

- Updated dependencies [cb8ff79]
    - @sap-ux/abap-deploy-config-inquirer@1.3.0

## 0.12.70

_Released: 2025-05-02T15:10:51Z_

### Patch Changes

- Updated dependencies [c89bdc2]
    - @sap-ux/preview-middleware@0.19.38
    - @sap-ux/app-config-writer@0.5.52

## 0.12.69

_Released: 2025-05-02T10:00:21Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.51
- @sap-ux/adp-tooling@0.13.41
- @sap-ux/app-config-writer@0.5.52
- @sap-ux/preview-middleware@0.19.37
- @sap-ux/system-access@0.5.38
- @sap-ux/flp-config-inquirer@0.2.86
- @sap-ux/abap-deploy-config-writer@0.0.108

## 0.12.68

_Released: 2025-05-02T07:45:43Z_

### Patch Changes

- Updated dependencies [9e7fa23]
    - @sap-ux/adp-tooling@0.13.40
    - @sap-ux/preview-middleware@0.19.36
    - @sap-ux/flp-config-inquirer@0.2.85
    - @sap-ux/app-config-writer@0.5.51

## 0.12.67

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- @sap-ux/preview-middleware@0.19.35
- @sap-ux/abap-deploy-config-inquirer@1.2.50
- @sap-ux/adp-tooling@0.13.39
- @sap-ux/flp-config-inquirer@0.2.84
- @sap-ux/app-config-writer@0.5.51

## 0.12.66

_Released: 2025-04-30T15:57:27Z_

### Patch Changes

- Updated dependencies [e00e43f]
    - @sap-ux/preview-middleware@0.19.34
    - @sap-ux/app-config-writer@0.5.51

## 0.12.65

_Released: 2025-04-30T12:42:30Z_

### Patch Changes

- Updated dependencies [e32dd29]
    - @sap-ux/app-config-writer@0.5.51

## 0.12.64

_Released: 2025-04-30T10:38:47Z_

### Patch Changes

- Updated dependencies [8d4bca6]
    - @sap-ux/odata-service-writer@0.26.17
    - @sap-ux/adp-tooling@0.13.38
    - @sap-ux/flp-config-inquirer@0.2.83
    - @sap-ux/preview-middleware@0.19.33
    - @sap-ux/app-config-writer@0.5.50

## 0.12.63

_Released: 2025-04-30T09:58:47Z_

### Patch Changes

- Updated dependencies [39cf280]
    - @sap-ux/abap-deploy-config-inquirer@1.2.49

## 0.12.62

_Released: 2025-04-30T08:50:36Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.48
- @sap-ux/adp-tooling@0.13.37
- @sap-ux/app-config-writer@0.5.50
- @sap-ux/preview-middleware@0.19.32
- @sap-ux/system-access@0.5.37
- @sap-ux/flp-config-inquirer@0.2.82
- @sap-ux/abap-deploy-config-writer@0.0.107

## 0.12.61

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- @sap-ux/preview-middleware@0.19.31
- @sap-ux/abap-deploy-config-inquirer@1.2.47
- @sap-ux/adp-tooling@0.13.36
- @sap-ux/flp-config-inquirer@0.2.81
- @sap-ux/app-config-writer@0.5.49

## 0.12.60

_Released: 2025-04-28T08:38:04Z_

### Patch Changes

- Updated dependencies [55e7ebd]
    - @sap-ux/abap-deploy-config-inquirer@1.2.46

## 0.12.59

_Released: 2025-04-25T13:08:37Z_

### Patch Changes

- Updated dependencies [258ecca]
    - @sap-ux/adp-tooling@0.13.35
    - @sap-ux/preview-middleware@0.19.30
    - @sap-ux/flp-config-inquirer@0.2.80
    - @sap-ux/app-config-writer@0.5.49

## 0.12.58

_Released: 2025-04-25T08:41:48Z_

### Patch Changes

- Updated dependencies [091c3e9]
    - @sap-ux/preview-middleware@0.19.29
    - @sap-ux/app-config-writer@0.5.49

## 0.12.57

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- Updated dependencies [7590bc3]
    - @sap-ux/ui5-config@0.27.2
    - @sap-ux/abap-deploy-config-inquirer@1.2.45
    - @sap-ux/abap-deploy-config-writer@0.0.106
    - @sap-ux/adp-tooling@0.13.34
    - @sap-ux/app-config-writer@0.5.49
    - @sap-ux/cards-editor-config-writer@0.4.16
    - @sap-ux/mockserver-config-writer@0.8.14
    - @sap-ux/odata-service-writer@0.26.16
    - @sap-ux/project-access@1.29.21
    - @sap-ux/flp-config-inquirer@0.2.79
    - @sap-ux/preview-middleware@0.19.28
    - @sap-ux/cap-config-writer@0.9.28
    - @sap-ux/system-access@0.5.36

## 0.12.56

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- Updated dependencies [294bbe3]
    - @sap-ux/project-access@1.29.20
    - @sap-ux/ui5-config@0.27.1
    - @sap-ux/abap-deploy-config-writer@0.0.105
    - @sap-ux/adp-tooling@0.13.33
    - @sap-ux/app-config-writer@0.5.48
    - @sap-ux/cap-config-writer@0.9.27
    - @sap-ux/cards-editor-config-writer@0.4.15
    - @sap-ux/flp-config-inquirer@0.2.78
    - @sap-ux/mockserver-config-writer@0.8.13
    - @sap-ux/odata-service-writer@0.26.15
    - @sap-ux/preview-middleware@0.19.27
    - @sap-ux/system-access@0.5.36
    - @sap-ux/abap-deploy-config-inquirer@1.2.44

## 0.12.55

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/ui5-config@0.27.0
    - @sap-ux/abap-deploy-config-inquirer@1.2.43
    - @sap-ux/cap-config-writer@0.9.26
    - @sap-ux/flp-config-inquirer@0.2.77
    - @sap-ux/abap-deploy-config-writer@0.0.104
    - @sap-ux/adp-tooling@0.13.32
    - @sap-ux/app-config-writer@0.5.47
    - @sap-ux/cards-editor-config-writer@0.4.14
    - @sap-ux/mockserver-config-writer@0.8.12
    - @sap-ux/odata-service-writer@0.26.14
    - @sap-ux/project-access@1.29.19
    - @sap-ux/preview-middleware@0.19.26
    - @sap-ux/system-access@0.5.36

## 0.12.54

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.42
- @sap-ux/adp-tooling@0.13.31
- @sap-ux/flp-config-inquirer@0.2.76
- @sap-ux/preview-middleware@0.19.25
- @sap-ux/app-config-writer@0.5.46

## 0.12.53

_Released: 2025-04-17T09:03:34Z_

### Patch Changes

- Updated dependencies [2db2c33]
    - @sap-ux/adp-tooling@0.13.30
    - @sap-ux/flp-config-inquirer@0.2.75
    - @sap-ux/preview-middleware@0.19.24
    - @sap-ux/app-config-writer@0.5.46

## 0.12.52

_Released: 2025-04-15T15:11:22Z_

### Patch Changes

- Updated dependencies [838d2de]
    - @sap-ux/preview-middleware@0.19.23
    - @sap-ux/app-config-writer@0.5.46

## 0.12.51

_Released: 2025-04-15T14:18:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.41
- @sap-ux/adp-tooling@0.13.29
- @sap-ux/app-config-writer@0.5.46
- @sap-ux/preview-middleware@0.19.22
- @sap-ux/system-access@0.5.36
- @sap-ux/flp-config-inquirer@0.2.74
- @sap-ux/abap-deploy-config-writer@0.0.103

## 0.12.50

_Released: 2025-04-15T12:59:48Z_

### Patch Changes

- Updated dependencies [8fe1ab6]
    - @sap-ux/preview-middleware@0.19.21
    - @sap-ux/app-config-writer@0.5.45

## 0.12.49

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.40
- @sap-ux/cap-config-writer@0.9.25
- @sap-ux/flp-config-inquirer@0.2.73
- @sap-ux/adp-tooling@0.13.28
- @sap-ux/preview-middleware@0.19.20
- @sap-ux/app-config-writer@0.5.45

## 0.12.48

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.39
- @sap-ux/adp-tooling@0.13.27
- @sap-ux/app-config-writer@0.5.45
- @sap-ux/flp-config-inquirer@0.2.72
- @sap-ux/preview-middleware@0.19.19
- @sap-ux/system-access@0.5.35
- @sap-ux/cap-config-writer@0.9.24
- @sap-ux/abap-deploy-config-writer@0.0.102

## 0.12.47

_Released: 2025-04-14T10:45:46Z_

### Patch Changes

- Updated dependencies [a64c215]
    - @sap-ux/preview-middleware@0.19.18
    - @sap-ux/app-config-writer@0.5.44

## 0.12.46

_Released: 2025-04-11T08:09:06Z_

### Patch Changes

- Updated dependencies [c4278fb]
    - @sap-ux/adp-tooling@0.13.26
    - @sap-ux/flp-config-inquirer@0.2.71
    - @sap-ux/preview-middleware@0.19.17
    - @sap-ux/app-config-writer@0.5.44

## 0.12.45

_Released: 2025-04-10T13:52:38Z_

### Patch Changes

- Updated dependencies [23e055a]
    - @sap-ux/cap-config-writer@0.9.23
    - @sap-ux/abap-deploy-config-inquirer@1.2.38
    - @sap-ux/flp-config-inquirer@0.2.70
    - @sap-ux/adp-tooling@0.13.25
    - @sap-ux/preview-middleware@0.19.16
    - @sap-ux/app-config-writer@0.5.44

## 0.12.44

_Released: 2025-04-09T13:23:29Z_

### Patch Changes

- Updated dependencies [fccd2c2]
    - @sap-ux/preview-middleware@0.19.15
    - @sap-ux/app-config-writer@0.5.44

## 0.12.43

_Released: 2025-04-09T06:44:54Z_

### Patch Changes

- Updated dependencies [c81864a]
    - @sap-ux/adp-tooling@0.13.24
    - @sap-ux/flp-config-inquirer@0.2.69
    - @sap-ux/preview-middleware@0.19.14
    - @sap-ux/app-config-writer@0.5.44

## 0.12.42

_Released: 2025-04-08T13:20:49Z_

### Patch Changes

- Updated dependencies [4f0eaae]
    - @sap-ux/adp-tooling@0.13.23
    - @sap-ux/flp-config-inquirer@0.2.68
    - @sap-ux/preview-middleware@0.19.13
    - @sap-ux/app-config-writer@0.5.44

## 0.12.41

_Released: 2025-04-04T14:37:20Z_

### Patch Changes

- Updated dependencies [36518cc]
    - @sap-ux/abap-deploy-config-inquirer@1.2.37

## 0.12.40

_Released: 2025-04-03T10:27:23Z_

### Patch Changes

- Updated dependencies [3727441]
    - @sap-ux/preview-middleware@0.19.12
    - @sap-ux/app-config-writer@0.5.44

## 0.12.39

_Released: 2025-04-03T09:56:21Z_

### Patch Changes

- Updated dependencies [9522deb]
    - @sap-ux/preview-middleware@0.19.11
    - @sap-ux/app-config-writer@0.5.44

## 0.12.38

_Released: 2025-04-02T15:24:36Z_

### Patch Changes

- Updated dependencies [6095875]
    - @sap-ux/preview-middleware@0.19.10
    - @sap-ux/app-config-writer@0.5.44

## 0.12.37

_Released: 2025-04-02T07:47:22Z_

### Patch Changes

- Updated dependencies [ed6c364]
    - @sap-ux/preview-middleware@0.19.9
    - @sap-ux/app-config-writer@0.5.44

## 0.12.36

_Released: 2025-04-01T14:03:23Z_

### Patch Changes

- Updated dependencies [5629071]
    - @sap-ux/abap-deploy-config-inquirer@1.2.36

## 0.12.35

_Released: 2025-03-31T11:57:23Z_

### Patch Changes

- Updated dependencies [59ab22b]
    - @sap-ux/preview-middleware@0.19.8
    - @sap-ux/app-config-writer@0.5.44

## 0.12.34

_Released: 2025-03-30T09:30:38Z_

### Patch Changes

- Updated dependencies [fbdf2d0]
    - @sap-ux/adp-tooling@0.13.22
    - @sap-ux/flp-config-inquirer@0.2.67
    - @sap-ux/preview-middleware@0.19.7
    - @sap-ux/app-config-writer@0.5.44

## 0.12.33

_Released: 2025-03-28T13:25:45Z_

### Patch Changes

- Updated dependencies [eebf808]
    - @sap-ux/preview-middleware@0.19.6
    - @sap-ux/app-config-writer@0.5.44

## 0.12.32

_Released: 2025-03-27T11:46:15Z_

### Patch Changes

- Updated dependencies [6cedb61]
    - @sap-ux/preview-middleware@0.19.5
    - @sap-ux/app-config-writer@0.5.44

## 0.12.31

_Released: 2025-03-26T12:15:41Z_

### Patch Changes

- Updated dependencies [ced5edf]
    - @sap-ux/adp-tooling@0.13.21
    - @sap-ux/abap-deploy-config-inquirer@1.2.35
    - @sap-ux/app-config-writer@0.5.44
    - @sap-ux/preview-middleware@0.19.4
    - @sap-ux/system-access@0.5.34
    - @sap-ux/flp-config-inquirer@0.2.66
    - @sap-ux/abap-deploy-config-writer@0.0.101

## 0.12.30

_Released: 2025-03-26T09:06:26Z_

### Patch Changes

- @sap-ux/adp-tooling@0.13.20
- @sap-ux/flp-config-inquirer@0.2.65
- @sap-ux/preview-middleware@0.19.3
- @sap-ux/app-config-writer@0.5.43

## 0.12.29

_Released: 2025-03-25T15:09:56Z_

### Patch Changes

- Updated dependencies [93f07bc]
    - @sap-ux/adp-tooling@0.13.19
    - @sap-ux/flp-config-inquirer@0.2.64
    - @sap-ux/preview-middleware@0.19.2
    - @sap-ux/app-config-writer@0.5.43

## 0.12.28

_Released: 2025-03-22T09:43:02Z_

### Patch Changes

- @sap-ux/adp-tooling@0.13.18
- @sap-ux/flp-config-inquirer@0.2.63
- @sap-ux/preview-middleware@0.19.1
- @sap-ux/app-config-writer@0.5.43

## 0.12.27

_Released: 2025-03-20T17:49:21Z_

### Patch Changes

- Updated dependencies [6e32009]
    - @sap-ux/preview-middleware@0.19.0
    - @sap-ux/app-config-writer@0.5.43

## 0.12.26

_Released: 2025-03-20T14:57:37Z_

### Patch Changes

- 1bca2d8: Adapt Deploy Config Inquirer and Deploy Config Sub Generator to support ADP Projects
- Updated dependencies [1bca2d8]
    - @sap-ux/abap-deploy-config-inquirer@1.2.34

## 0.12.25

_Released: 2025-03-19T11:57:33Z_

### Patch Changes

- Updated dependencies [02874f7]
    - @sap-ux/preview-middleware@0.18.23
    - @sap-ux/app-config-writer@0.5.43

## 0.12.24

_Released: 2025-03-19T11:14:07Z_

### Patch Changes

- Updated dependencies [e754cb0]
    - @sap-ux/adp-tooling@0.13.17
    - @sap-ux/preview-middleware@0.18.22
    - @sap-ux/flp-config-inquirer@0.2.62
    - @sap-ux/app-config-writer@0.5.43

## 0.12.23

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- Updated dependencies [c3ebc82]
    - @sap-ux/app-config-writer@0.5.43
    - @sap-ux/project-access@1.29.18
    - @sap-ux/abap-deploy-config-writer@0.0.100
    - @sap-ux/adp-tooling@0.13.16
    - @sap-ux/cap-config-writer@0.9.22
    - @sap-ux/cards-editor-config-writer@0.4.13
    - @sap-ux/flp-config-inquirer@0.2.61
    - @sap-ux/mockserver-config-writer@0.8.11
    - @sap-ux/odata-service-writer@0.26.13
    - @sap-ux/preview-middleware@0.18.21
    - @sap-ux/system-access@0.5.33
    - @sap-ux/abap-deploy-config-inquirer@1.2.33

## 0.12.22

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- Updated dependencies [224494c]
    - @sap-ux/odata-service-writer@0.26.12
    - @sap-ux/ui5-config@0.26.5
    - @sap-ux/adp-tooling@0.13.15
    - @sap-ux/abap-deploy-config-inquirer@1.2.32
    - @sap-ux/abap-deploy-config-writer@0.0.99
    - @sap-ux/app-config-writer@0.5.42
    - @sap-ux/cards-editor-config-writer@0.4.13
    - @sap-ux/mockserver-config-writer@0.8.10
    - @sap-ux/project-access@1.29.17
    - @sap-ux/flp-config-inquirer@0.2.60
    - @sap-ux/preview-middleware@0.18.20
    - @sap-ux/cap-config-writer@0.9.21
    - @sap-ux/system-access@0.5.33

## 0.12.21

_Released: 2025-03-14T14:57:28Z_

### Patch Changes

- Updated dependencies [b012c01]
    - @sap-ux/preview-middleware@0.18.19
    - @sap-ux/app-config-writer@0.5.41

## 0.12.20

_Released: 2025-03-14T13:47:34Z_

### Patch Changes

- Updated dependencies [1fd8b3f]
    - @sap-ux/preview-middleware@0.18.18
    - @sap-ux/app-config-writer@0.5.41

## 0.12.19

_Released: 2025-03-14T09:27:23Z_

### Patch Changes

- Updated dependencies [f659540]
    - @sap-ux/preview-middleware@0.18.17
    - @sap-ux/app-config-writer@0.5.41

## 0.12.18

_Released: 2025-03-11T09:32:55Z_

### Patch Changes

- Updated dependencies [32dafd7]
    - @sap-ux/preview-middleware@0.18.16
    - @sap-ux/app-config-writer@0.5.41

## 0.12.17

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/app-config-writer@0.5.41
    - @sap-ux/ui5-config@0.26.4
    - @sap-ux/abap-deploy-config-inquirer@1.2.31
    - @sap-ux/adp-tooling@0.13.14
    - @sap-ux/preview-middleware@0.18.15
    - @sap-ux/system-access@0.5.33
    - @sap-ux/flp-config-inquirer@0.2.59
    - @sap-ux/abap-deploy-config-writer@0.0.98
    - @sap-ux/cards-editor-config-writer@0.4.12
    - @sap-ux/mockserver-config-writer@0.8.9
    - @sap-ux/odata-service-writer@0.26.11
    - @sap-ux/project-access@1.29.16
    - @sap-ux/cap-config-writer@0.9.20

## 0.12.16

_Released: 2025-03-06T16:16:20Z_

### Patch Changes

- Updated dependencies [1ce7fe9]
    - @sap-ux/project-access@1.29.15
    - @sap-ux/abap-deploy-config-writer@0.0.97
    - @sap-ux/adp-tooling@0.13.13
    - @sap-ux/app-config-writer@0.5.40
    - @sap-ux/cap-config-writer@0.9.19
    - @sap-ux/cards-editor-config-writer@0.4.11
    - @sap-ux/flp-config-inquirer@0.2.58
    - @sap-ux/mockserver-config-writer@0.8.8
    - @sap-ux/odata-service-writer@0.26.10
    - @sap-ux/preview-middleware@0.18.14
    - @sap-ux/system-access@0.5.32
    - @sap-ux/abap-deploy-config-inquirer@1.2.30

## 0.12.15

_Released: 2025-03-06T10:25:49Z_

### Patch Changes

- Updated dependencies [19a19dd]
    - @sap-ux/abap-deploy-config-inquirer@1.2.29

## 0.12.14

_Released: 2025-03-06T08:13:39Z_

### Patch Changes

- Updated dependencies [1c07ab9]
    - @sap-ux/adp-tooling@0.13.12
    - @sap-ux/preview-middleware@0.18.13
    - @sap-ux/flp-config-inquirer@0.2.57
    - @sap-ux/app-config-writer@0.5.39

## 0.12.13

_Released: 2025-03-05T14:45:32Z_

### Patch Changes

- Updated dependencies [8568e6b]
    - @sap-ux/preview-middleware@0.18.12
    - @sap-ux/app-config-writer@0.5.39

## 0.12.12

_Released: 2025-03-05T11:16:53Z_

### Patch Changes

- Updated dependencies [3cc8f8a]
    - @sap-ux/project-access@1.29.14
    - @sap-ux/abap-deploy-config-writer@0.0.96
    - @sap-ux/adp-tooling@0.13.11
    - @sap-ux/app-config-writer@0.5.39
    - @sap-ux/cap-config-writer@0.9.18
    - @sap-ux/cards-editor-config-writer@0.4.11
    - @sap-ux/flp-config-inquirer@0.2.56
    - @sap-ux/mockserver-config-writer@0.8.7
    - @sap-ux/odata-service-writer@0.26.9
    - @sap-ux/preview-middleware@0.18.11
    - @sap-ux/system-access@0.5.32
    - @sap-ux/abap-deploy-config-inquirer@1.2.28

## 0.12.11

_Released: 2025-03-05T09:53:57Z_

### Patch Changes

- Updated dependencies [14bec21]
    - @sap-ux/adp-tooling@0.13.10
    - @sap-ux/flp-config-inquirer@0.2.55
    - @sap-ux/preview-middleware@0.18.10
    - @sap-ux/app-config-writer@0.5.38

## 0.12.10

_Released: 2025-03-05T09:14:02Z_

### Patch Changes

- Updated dependencies [5817923]
    - @sap-ux/mockserver-config-writer@0.8.6
    - @sap-ux/ui5-config@0.26.3
    - @sap-ux/odata-service-writer@0.26.8
    - @sap-ux/abap-deploy-config-inquirer@1.2.27
    - @sap-ux/abap-deploy-config-writer@0.0.95
    - @sap-ux/adp-tooling@0.13.9
    - @sap-ux/app-config-writer@0.5.38
    - @sap-ux/cards-editor-config-writer@0.4.11
    - @sap-ux/project-access@1.29.13
    - @sap-ux/flp-config-inquirer@0.2.54
    - @sap-ux/preview-middleware@0.18.9
    - @sap-ux/cap-config-writer@0.9.17
    - @sap-ux/system-access@0.5.32

## 0.12.9

_Released: 2025-03-04T14:54:47Z_

### Patch Changes

- Updated dependencies [2202356]
    - @sap-ux/abap-deploy-config-inquirer@1.2.26

## 0.12.8

_Released: 2025-03-04T08:55:15Z_

### Patch Changes

- @sap-ux/adp-tooling@0.13.8
- @sap-ux/preview-middleware@0.18.8
- @sap-ux/project-access@1.29.12
- @sap-ux/flp-config-inquirer@0.2.53
- @sap-ux/abap-deploy-config-writer@0.0.94
- @sap-ux/app-config-writer@0.5.37
- @sap-ux/cap-config-writer@0.9.16
- @sap-ux/cards-editor-config-writer@0.4.10
- @sap-ux/mockserver-config-writer@0.8.5
- @sap-ux/odata-service-writer@0.26.7
- @sap-ux/system-access@0.5.32
- @sap-ux/abap-deploy-config-inquirer@1.2.25

## 0.12.7

_Released: 2025-03-03T11:06:12Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.24
- @sap-ux/cap-config-writer@0.9.15
- @sap-ux/flp-config-inquirer@0.2.52
- @sap-ux/adp-tooling@0.13.7
- @sap-ux/preview-middleware@0.18.7
- @sap-ux/app-config-writer@0.5.36

## 0.12.6

_Released: 2025-03-03T08:50:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.23
- @sap-ux/adp-tooling@0.13.6
- @sap-ux/app-config-writer@0.5.36
- @sap-ux/preview-middleware@0.18.6
- @sap-ux/system-access@0.5.32
- @sap-ux/flp-config-inquirer@0.2.51
- @sap-ux/abap-deploy-config-writer@0.0.93

## 0.12.5

_Released: 2025-02-28T15:10:48Z_

### Patch Changes

- Updated dependencies [0f35b4b]
    - @sap-ux/project-access@1.29.11
    - @sap-ux/abap-deploy-config-writer@0.0.92
    - @sap-ux/adp-tooling@0.13.5
    - @sap-ux/app-config-writer@0.5.35
    - @sap-ux/cap-config-writer@0.9.14
    - @sap-ux/cards-editor-config-writer@0.4.10
    - @sap-ux/flp-config-inquirer@0.2.50
    - @sap-ux/mockserver-config-writer@0.8.4
    - @sap-ux/odata-service-writer@0.26.6
    - @sap-ux/preview-middleware@0.18.5
    - @sap-ux/system-access@0.5.31
    - @sap-ux/abap-deploy-config-inquirer@1.2.22

## 0.12.4

_Released: 2025-02-28T08:16:02Z_

### Patch Changes

- Updated dependencies [78dd2c2]
    - @sap-ux/adp-tooling@0.13.4
    - @sap-ux/preview-middleware@0.18.4
    - @sap-ux/flp-config-inquirer@0.2.49
    - @sap-ux/app-config-writer@0.5.34

## 0.12.3

_Released: 2025-02-27T19:24:50Z_

### Patch Changes

- @sap-ux/preview-middleware@0.18.3
- @sap-ux/abap-deploy-config-inquirer@1.2.21
- @sap-ux/adp-tooling@0.13.3
- @sap-ux/flp-config-inquirer@0.2.48
- @sap-ux/app-config-writer@0.5.34

## 0.12.2

_Released: 2025-02-27T14:15:03Z_

### Patch Changes

- 4b8577f: fix: usage of static webapp path
- Updated dependencies [4b8577f]
    - @sap-ux/mockserver-config-writer@0.8.3
    - @sap-ux/odata-service-writer@0.26.5
    - @sap-ux/adp-tooling@0.13.2
    - @sap-ux/flp-config-inquirer@0.2.47
    - @sap-ux/preview-middleware@0.18.2
    - @sap-ux/project-access@1.29.10
    - @sap-ux/app-config-writer@0.5.34
    - @sap-ux/abap-deploy-config-inquirer@1.2.20
    - @sap-ux/cap-config-writer@0.9.13
    - @sap-ux/abap-deploy-config-writer@0.0.91
    - @sap-ux/cards-editor-config-writer@0.4.10
    - @sap-ux/system-access@0.5.31

## 0.12.1

_Released: 2025-02-27T08:22:17Z_

### Patch Changes

- Updated dependencies [1d4ba46]
- Updated dependencies [c8c292c]
    - @sap-ux/preview-middleware@0.18.1
    - @sap-ux/project-access@1.29.9
    - @sap-ux/app-config-writer@0.5.33
    - @sap-ux/abap-deploy-config-writer@0.0.90
    - @sap-ux/adp-tooling@0.13.1
    - @sap-ux/cap-config-writer@0.9.12
    - @sap-ux/cards-editor-config-writer@0.4.10
    - @sap-ux/flp-config-inquirer@0.2.46
    - @sap-ux/mockserver-config-writer@0.8.2
    - @sap-ux/odata-service-writer@0.26.4
    - @sap-ux/system-access@0.5.31
    - @sap-ux/abap-deploy-config-inquirer@1.2.19

## 0.12.0

_Released: 2025-02-26T11:38:25Z_

### Minor Changes

- 127bd12: feat: Add Typescript support for Adaptation Project

### Patch Changes

- Updated dependencies [127bd12]
    - @sap-ux/adp-tooling@0.13.0
    - @sap-ux/preview-middleware@0.18.0
    - @sap-ux/flp-config-inquirer@0.2.45
    - @sap-ux/app-config-writer@0.5.32

## 0.11.95

_Released: 2025-02-24T09:17:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.18
- @sap-ux/cap-config-writer@0.9.11
- @sap-ux/flp-config-inquirer@0.2.44
- @sap-ux/adp-tooling@0.12.138
- @sap-ux/preview-middleware@0.17.48
- @sap-ux/app-config-writer@0.5.32

## 0.11.94

_Released: 2025-02-20T16:17:08Z_

### Patch Changes

- Updated dependencies [df8d790]
    - @sap-ux/adp-tooling@0.12.137
    - @sap-ux/preview-middleware@0.17.47
    - @sap-ux/flp-config-inquirer@0.2.43
    - @sap-ux/app-config-writer@0.5.32

## 0.11.93

_Released: 2025-02-20T14:59:15Z_

### Patch Changes

- Updated dependencies [1bcd64f]
    - @sap-ux/preview-middleware@0.17.46
    - @sap-ux/app-config-writer@0.5.32

## 0.11.92

_Released: 2025-02-20T09:07:29Z_

### Patch Changes

- Updated dependencies [ef57432]
    - @sap-ux/preview-middleware@0.17.45
    - @sap-ux/app-config-writer@0.5.32

## 0.11.91

_Released: 2025-02-19T15:40:17Z_

### Patch Changes

- Updated dependencies [583c4cd]
    - @sap-ux/preview-middleware@0.17.44
    - @sap-ux/app-config-writer@0.5.32

## 0.11.90

_Released: 2025-02-19T14:00:10Z_

### Patch Changes

- Updated dependencies [fd3bfb0]
    - @sap-ux/preview-middleware@0.17.43
    - @sap-ux/app-config-writer@0.5.32

## 0.11.89

_Released: 2025-02-19T07:51:13Z_

### Patch Changes

- Updated dependencies [bb38bef]
    - @sap-ux/adp-tooling@0.12.136
    - @sap-ux/flp-config-inquirer@0.2.42
    - @sap-ux/preview-middleware@0.17.42
    - @sap-ux/app-config-writer@0.5.32

## 0.11.88

_Released: 2025-02-18T18:24:37Z_

### Patch Changes

- Updated dependencies [dbd725a]
    - @sap-ux/odata-service-writer@0.26.3
    - @sap-ux/adp-tooling@0.12.135
    - @sap-ux/flp-config-inquirer@0.2.41
    - @sap-ux/preview-middleware@0.17.41
    - @sap-ux/app-config-writer@0.5.32

## 0.11.87

_Released: 2025-02-18T13:48:13Z_

### Patch Changes

- Updated dependencies [8930179]
    - @sap-ux/adp-tooling@0.12.134
    - @sap-ux/preview-middleware@0.17.40
    - @sap-ux/flp-config-inquirer@0.2.40
    - @sap-ux/app-config-writer@0.5.32

## 0.11.86

_Released: 2025-02-17T19:48:07Z_

### Patch Changes

- Updated dependencies [5226a61]
    - @sap-ux/preview-middleware@0.17.39
    - @sap-ux/app-config-writer@0.5.32

## 0.11.85

_Released: 2025-02-17T16:12:15Z_

### Patch Changes

- Updated dependencies [c244f60]
    - @sap-ux/mockserver-config-writer@0.8.1
    - @sap-ux/odata-service-writer@0.26.2
    - @sap-ux/adp-tooling@0.12.133
    - @sap-ux/flp-config-inquirer@0.2.39
    - @sap-ux/preview-middleware@0.17.38
    - @sap-ux/app-config-writer@0.5.32

## 0.11.84

_Released: 2025-02-17T13:42:22Z_

### Patch Changes

- Updated dependencies [c50e09f]
    - @sap-ux/project-access@1.29.8
    - @sap-ux/abap-deploy-config-writer@0.0.89
    - @sap-ux/adp-tooling@0.12.132
    - @sap-ux/app-config-writer@0.5.32
    - @sap-ux/cap-config-writer@0.9.10
    - @sap-ux/cards-editor-config-writer@0.4.10
    - @sap-ux/flp-config-inquirer@0.2.38
    - @sap-ux/mockserver-config-writer@0.8.0
    - @sap-ux/odata-service-writer@0.26.1
    - @sap-ux/preview-middleware@0.17.37
    - @sap-ux/system-access@0.5.31
    - @sap-ux/abap-deploy-config-inquirer@1.2.17

## 0.11.83

_Released: 2025-02-17T11:44:22Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.16
- @sap-ux/adp-tooling@0.12.131
- @sap-ux/app-config-writer@0.5.31
- @sap-ux/preview-middleware@0.17.36
- @sap-ux/system-access@0.5.31
- @sap-ux/flp-config-inquirer@0.2.37
- @sap-ux/abap-deploy-config-writer@0.0.88

## 0.11.82

_Released: 2025-02-14T13:14:56Z_

### Patch Changes

- Updated dependencies [931e735]
    - @sap-ux/preview-middleware@0.17.35
    - @sap-ux/app-config-writer@0.5.30

## 0.11.81

_Released: 2025-02-14T10:33:11Z_

### Patch Changes

- Updated dependencies [354107e]
    - @sap-ux/preview-middleware@0.17.34
    - @sap-ux/app-config-writer@0.5.30

## 0.11.80

_Released: 2025-02-14T10:07:13Z_

### Patch Changes

- Updated dependencies [f1f9cbe]
    - @sap-ux/mockserver-config-writer@0.8.0
    - @sap-ux/odata-service-writer@0.26.0
    - @sap-ux/adp-tooling@0.12.130
    - @sap-ux/flp-config-inquirer@0.2.36
    - @sap-ux/preview-middleware@0.17.33
    - @sap-ux/app-config-writer@0.5.30

## 0.11.79

_Released: 2025-02-13T17:39:11Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.15
- @sap-ux/cap-config-writer@0.9.9
- @sap-ux/flp-config-inquirer@0.2.35
- @sap-ux/adp-tooling@0.12.129
- @sap-ux/preview-middleware@0.17.32
- @sap-ux/app-config-writer@0.5.30

## 0.11.78

_Released: 2025-02-13T15:50:31Z_

### Patch Changes

- Updated dependencies [4d0b026]
    - @sap-ux/preview-middleware@0.17.31
    - @sap-ux/app-config-writer@0.5.30

## 0.11.77

_Released: 2025-02-13T10:58:34Z_

### Patch Changes

- Updated dependencies [2c0d657]
    - @sap-ux/project-access@1.29.7
    - @sap-ux/abap-deploy-config-writer@0.0.87
    - @sap-ux/adp-tooling@0.12.128
    - @sap-ux/app-config-writer@0.5.30
    - @sap-ux/cap-config-writer@0.9.8
    - @sap-ux/cards-editor-config-writer@0.4.10
    - @sap-ux/flp-config-inquirer@0.2.34
    - @sap-ux/mockserver-config-writer@0.7.3
    - @sap-ux/odata-service-writer@0.25.10
    - @sap-ux/preview-middleware@0.17.30
    - @sap-ux/system-access@0.5.30
    - @sap-ux/abap-deploy-config-inquirer@1.2.14

## 0.11.76

_Released: 2025-02-12T14:18:04Z_

### Patch Changes

- f7e9c9f: feat: add support for test runners
- Updated dependencies [f7e9c9f]
    - @sap-ux/app-config-writer@0.5.29

## 0.11.75

_Released: 2025-02-12T10:20:01Z_

### Patch Changes

- Updated dependencies [063a2f4]
    - @sap-ux/preview-middleware@0.17.29
    - @sap-ux/app-config-writer@0.5.28

## 0.11.74

_Released: 2025-02-11T12:37:59Z_

### Patch Changes

- Updated dependencies [d95bade]
    - @sap-ux/preview-middleware@0.17.28
    - @sap-ux/app-config-writer@0.5.28

## 0.11.73

_Released: 2025-02-11T10:08:55Z_

### Patch Changes

- Updated dependencies [7c76e7c]
    - @sap-ux/preview-middleware@0.17.27
    - @sap-ux/app-config-writer@0.5.28

## 0.11.72

_Released: 2025-02-07T19:58:32Z_

### Patch Changes

- Updated dependencies [ed8a9b9]
    - @sap-ux/odata-service-writer@0.25.9
    - @sap-ux/ui5-config@0.26.2
    - @sap-ux/adp-tooling@0.12.127
    - @sap-ux/abap-deploy-config-inquirer@1.2.13
    - @sap-ux/abap-deploy-config-writer@0.0.86
    - @sap-ux/app-config-writer@0.5.28
    - @sap-ux/cards-editor-config-writer@0.4.10
    - @sap-ux/mockserver-config-writer@0.7.3
    - @sap-ux/project-access@1.29.6
    - @sap-ux/flp-config-inquirer@0.2.33
    - @sap-ux/preview-middleware@0.17.26
    - @sap-ux/cap-config-writer@0.9.7
    - @sap-ux/system-access@0.5.30

## 0.11.71

_Released: 2025-02-07T10:33:58Z_

### Patch Changes

- Updated dependencies [644a9a6]
    - @sap-ux/preview-middleware@0.17.25
    - @sap-ux/app-config-writer@0.5.27

## 0.11.70

_Released: 2025-02-06T22:08:41Z_

### Patch Changes

- Updated dependencies [59453ba]
    - @sap-ux/adp-tooling@0.12.126
    - @sap-ux/preview-middleware@0.17.24
    - @sap-ux/flp-config-inquirer@0.2.32
    - @sap-ux/app-config-writer@0.5.27

## 0.11.69

_Released: 2025-02-06T09:02:49Z_

### Patch Changes

- Updated dependencies [b214776]
    - @sap-ux/preview-middleware@0.17.23
    - @sap-ux/app-config-writer@0.5.27

## 0.11.68

_Released: 2025-02-05T20:45:59Z_

### Patch Changes

- Updated dependencies [c08e1e3]
    - @sap-ux/abap-deploy-config-inquirer@1.2.12

## 0.11.67

_Released: 2025-02-05T19:56:21Z_

### Patch Changes

- Updated dependencies [9bccf03]
    - @sap-ux/preview-middleware@0.17.22
    - @sap-ux/app-config-writer@0.5.27

## 0.11.66

_Released: 2025-02-05T17:08:20Z_

### Patch Changes

- Updated dependencies [78bc772]
    - @sap-ux/adp-tooling@0.12.125
    - @sap-ux/flp-config-inquirer@0.2.31
    - @sap-ux/preview-middleware@0.17.21
    - @sap-ux/project-access@1.29.5
    - @sap-ux/app-config-writer@0.5.27
    - @sap-ux/abap-deploy-config-writer@0.0.85
    - @sap-ux/cap-config-writer@0.9.6
    - @sap-ux/cards-editor-config-writer@0.4.9
    - @sap-ux/mockserver-config-writer@0.7.2
    - @sap-ux/odata-service-writer@0.25.8
    - @sap-ux/system-access@0.5.30
    - @sap-ux/abap-deploy-config-inquirer@1.2.11

## 0.11.65

_Released: 2025-02-05T15:41:32Z_

### Patch Changes

- Updated dependencies [4a90030]
    - @sap-ux/odata-service-writer@0.25.7
    - @sap-ux/adp-tooling@0.12.124
    - @sap-ux/flp-config-inquirer@0.2.30
    - @sap-ux/preview-middleware@0.17.20
    - @sap-ux/app-config-writer@0.5.26

## 0.11.64

_Released: 2025-02-05T14:44:29Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.10
- @sap-ux/adp-tooling@0.12.123
- @sap-ux/app-config-writer@0.5.26
- @sap-ux/flp-config-inquirer@0.2.29
- @sap-ux/preview-middleware@0.17.19
- @sap-ux/system-access@0.5.30
- @sap-ux/cap-config-writer@0.9.5
- @sap-ux/abap-deploy-config-writer@0.0.84

## 0.11.63

_Released: 2025-02-05T12:39:22Z_

### Patch Changes

- Updated dependencies [9ddf98f]
    - @sap-ux/preview-middleware@0.17.18
    - @sap-ux/app-config-writer@0.5.25

## 0.11.62

_Released: 2025-02-05T09:24:10Z_

### Patch Changes

- Updated dependencies [f349f56]
    - @sap-ux/odata-service-writer@0.25.6
    - @sap-ux/adp-tooling@0.12.122
    - @sap-ux/flp-config-inquirer@0.2.28
    - @sap-ux/preview-middleware@0.17.17
    - @sap-ux/app-config-writer@0.5.25

## 0.11.61

_Released: 2025-02-05T07:28:28Z_

### Patch Changes

- Updated dependencies [5eff701]
    - @sap-ux/preview-middleware@0.17.16
    - @sap-ux/app-config-writer@0.5.25

## 0.11.60

_Released: 2025-02-04T23:12:10Z_

### Patch Changes

- 80fc126: feat: remove sap-client from start-variants-management script url parameters
- Updated dependencies [80fc126]
    - @sap-ux/app-config-writer@0.5.25

## 0.11.59

_Released: 2025-02-04T22:04:26Z_

### Patch Changes

- 42dee4d: feat: enhance prompt for convert preview config
- Updated dependencies [42dee4d]
    - @sap-ux/app-config-writer@0.5.24

## 0.11.58

_Released: 2025-02-04T20:58:06Z_

### Patch Changes

- Updated dependencies [5c127cf]
    - @sap-ux/preview-middleware@0.17.15
    - @sap-ux/app-config-writer@0.5.23

## 0.11.57

_Released: 2025-02-04T15:39:07Z_

### Patch Changes

- Updated dependencies [29abc73]
    - @sap-ux/project-access@1.29.4
    - @sap-ux/abap-deploy-config-writer@0.0.83
    - @sap-ux/adp-tooling@0.12.121
    - @sap-ux/app-config-writer@0.5.23
    - @sap-ux/cap-config-writer@0.9.4
    - @sap-ux/cards-editor-config-writer@0.4.9
    - @sap-ux/flp-config-inquirer@0.2.27
    - @sap-ux/mockserver-config-writer@0.7.2
    - @sap-ux/odata-service-writer@0.25.5
    - @sap-ux/preview-middleware@0.17.14
    - @sap-ux/system-access@0.5.29
    - @sap-ux/abap-deploy-config-inquirer@1.2.9

## 0.11.56

_Released: 2025-02-04T14:25:43Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.8
- @sap-ux/adp-tooling@0.12.120
- @sap-ux/app-config-writer@0.5.22
- @sap-ux/flp-config-inquirer@0.2.26
- @sap-ux/preview-middleware@0.17.13
- @sap-ux/system-access@0.5.29
- @sap-ux/cap-config-writer@0.9.3
- @sap-ux/abap-deploy-config-writer@0.0.82

## 0.11.55

_Released: 2025-02-03T11:19:18Z_

### Patch Changes

- Updated dependencies [740f4d9]
    - @sap-ux/preview-middleware@0.17.12
    - @sap-ux/app-config-writer@0.5.21

## 0.11.54

_Released: 2025-02-03T08:48:10Z_

### Patch Changes

- Updated dependencies [6b55228]
    - @sap-ux/preview-middleware@0.17.11
    - @sap-ux/app-config-writer@0.5.21

## 0.11.53

_Released: 2025-01-31T16:09:34Z_

### Patch Changes

- Updated dependencies [1f0bb25]
    - @sap-ux/preview-middleware@0.17.10
    - @sap-ux/app-config-writer@0.5.21

## 0.11.52

_Released: 2025-01-31T13:54:48Z_

### Patch Changes

- Updated dependencies [61edb7b]
    - @sap-ux/preview-middleware@0.17.9
    - @sap-ux/app-config-writer@0.5.21

## 0.11.51

_Released: 2025-01-30T10:04:50Z_

### Patch Changes

- Updated dependencies [096b021]
    - @sap-ux/project-access@1.29.3
    - @sap-ux/abap-deploy-config-writer@0.0.81
    - @sap-ux/adp-tooling@0.12.119
    - @sap-ux/app-config-writer@0.5.21
    - @sap-ux/cap-config-writer@0.9.2
    - @sap-ux/cards-editor-config-writer@0.4.9
    - @sap-ux/flp-config-inquirer@0.2.25
    - @sap-ux/mockserver-config-writer@0.7.2
    - @sap-ux/odata-service-writer@0.25.5
    - @sap-ux/preview-middleware@0.17.8
    - @sap-ux/system-access@0.5.28
    - @sap-ux/abap-deploy-config-inquirer@1.2.7

## 0.11.50

_Released: 2025-01-29T17:41:08Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.6
- @sap-ux/adp-tooling@0.12.118
- @sap-ux/flp-config-inquirer@0.2.24
- @sap-ux/preview-middleware@0.17.7
- @sap-ux/app-config-writer@0.5.20

## 0.11.49

_Released: 2025-01-29T14:23:25Z_

### Patch Changes

- Updated dependencies [1f98f07]
    - @sap-ux/preview-middleware@0.17.6
    - @sap-ux/app-config-writer@0.5.20

## 0.11.48

_Released: 2025-01-29T13:31:31Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.5
- @sap-ux/adp-tooling@0.12.117
- @sap-ux/app-config-writer@0.5.20
- @sap-ux/flp-config-inquirer@0.2.23
- @sap-ux/preview-middleware@0.17.5
- @sap-ux/system-access@0.5.28
- @sap-ux/cap-config-writer@0.9.1
- @sap-ux/abap-deploy-config-writer@0.0.80

## 0.11.47

_Released: 2025-01-28T17:41:21Z_

### Patch Changes

- Updated dependencies [9910e7f]
    - @sap-ux/odata-service-writer@0.25.5
    - @sap-ux/adp-tooling@0.12.116
    - @sap-ux/flp-config-inquirer@0.2.22
    - @sap-ux/preview-middleware@0.17.4
    - @sap-ux/app-config-writer@0.5.19

## 0.11.46

_Released: 2025-01-28T15:58:27Z_

### Patch Changes

- Updated dependencies [d6b7440]
    - @sap-ux/cap-config-writer@0.9.0

## 0.11.45

_Released: 2025-01-28T10:44:06Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.4
- @sap-ux/adp-tooling@0.12.115
- @sap-ux/app-config-writer@0.5.19
- @sap-ux/preview-middleware@0.17.3
- @sap-ux/system-access@0.5.27
- @sap-ux/flp-config-inquirer@0.2.21
- @sap-ux/cap-config-writer@0.8.4
- @sap-ux/abap-deploy-config-writer@0.0.79

## 0.11.44

_Released: 2025-01-28T09:20:06Z_

### Patch Changes

- Updated dependencies [93ef8c1]
    - @sap-ux/project-access@1.29.2
    - @sap-ux/abap-deploy-config-writer@0.0.78
    - @sap-ux/adp-tooling@0.12.114
    - @sap-ux/app-config-writer@0.5.18
    - @sap-ux/cap-config-writer@0.8.4
    - @sap-ux/cards-editor-config-writer@0.4.9
    - @sap-ux/flp-config-inquirer@0.2.20
    - @sap-ux/mockserver-config-writer@0.7.2
    - @sap-ux/odata-service-writer@0.25.4
    - @sap-ux/preview-middleware@0.17.2
    - @sap-ux/system-access@0.5.26
    - @sap-ux/abap-deploy-config-inquirer@1.2.3

## 0.11.43

_Released: 2025-01-27T22:28:20Z_

### Patch Changes

- Updated dependencies [ccb96dd]
    - @sap-ux/abap-deploy-config-writer@0.0.77

## 0.11.42

_Released: 2025-01-27T18:57:16Z_

### Patch Changes

- Updated dependencies [19aad96]
    - @sap-ux/ui5-config@0.26.1
    - @sap-ux/abap-deploy-config-inquirer@1.2.2
    - @sap-ux/abap-deploy-config-writer@0.0.76
    - @sap-ux/adp-tooling@0.12.113
    - @sap-ux/app-config-writer@0.5.17
    - @sap-ux/cards-editor-config-writer@0.4.9
    - @sap-ux/mockserver-config-writer@0.7.2
    - @sap-ux/odata-service-writer@0.25.4
    - @sap-ux/project-access@1.29.1
    - @sap-ux/flp-config-inquirer@0.2.19
    - @sap-ux/preview-middleware@0.17.1
    - @sap-ux/cap-config-writer@0.8.3
    - @sap-ux/system-access@0.5.26

## 0.11.41

_Released: 2025-01-27T17:47:21Z_

### Patch Changes

- Updated dependencies [0c3964e]
    - @sap-ux/preview-middleware@0.17.0
    - @sap-ux/app-config-writer@0.5.16

## 0.11.40

_Released: 2025-01-27T15:56:32Z_

### Patch Changes

- Updated dependencies [34bfb02]
    - @sap-ux/preview-middleware@0.16.175
    - @sap-ux/app-config-writer@0.5.16

## 0.11.39

_Released: 2025-01-27T11:41:12Z_

### Patch Changes

- Updated dependencies [f581b5f]
    - @sap-ux/flp-config-inquirer@0.2.18

## 0.11.38

_Released: 2025-01-24T09:03:05Z_

### Patch Changes

- 6f9104b: various improvements for the convert preview-config
- Updated dependencies [6f9104b]
    - @sap-ux/app-config-writer@0.5.16

## 0.11.37

_Released: 2025-01-22T21:02:11Z_

### Patch Changes

- Updated dependencies [1309fec]
    - @sap-ux/cap-config-writer@0.8.2

## 0.11.36

_Released: 2025-01-22T18:11:17Z_

### Patch Changes

- Updated dependencies [1586cc3]
    - @sap-ux/preview-middleware@0.16.174
    - @sap-ux/app-config-writer@0.5.15

## 0.11.35

_Released: 2025-01-22T17:11:37Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.1
- @sap-ux/adp-tooling@0.12.112
- @sap-ux/flp-config-inquirer@0.2.17
- @sap-ux/cap-config-writer@0.8.1
- @sap-ux/preview-middleware@0.16.173
- @sap-ux/app-config-writer@0.5.15

## 0.11.34

_Released: 2025-01-22T13:03:36Z_

### Patch Changes

- Updated dependencies [b88531b]
    - @sap-ux/preview-middleware@0.16.172
    - @sap-ux/app-config-writer@0.5.15

## 0.11.33

_Released: 2025-01-22T09:48:33Z_

### Patch Changes

- Updated dependencies [71e5a5e]
    - @sap-ux/abap-deploy-config-writer@0.0.75

## 0.11.32

_Released: 2025-01-17T14:33:24Z_

### Patch Changes

- Updated dependencies [fc5916a]
    - @sap-ux/abap-deploy-config-inquirer@1.2.0

## 0.11.31

_Released: 2025-01-17T09:30:45Z_

### Patch Changes

- Updated dependencies [625bca8]
    - @sap-ux/mockserver-config-writer@0.7.1
    - @sap-ux/odata-service-writer@0.25.3
    - @sap-ux/adp-tooling@0.12.111
    - @sap-ux/flp-config-inquirer@0.2.16
    - @sap-ux/preview-middleware@0.16.171
    - @sap-ux/app-config-writer@0.5.15

## 0.11.30

_Released: 2025-01-16T02:22:29Z_

### Patch Changes

- Updated dependencies [88bf030]
    - @sap-ux/project-access@1.29.0
    - @sap-ux/abap-deploy-config-writer@0.0.74
    - @sap-ux/adp-tooling@0.12.110
    - @sap-ux/app-config-writer@0.5.15
    - @sap-ux/cap-config-writer@0.8.1
    - @sap-ux/cards-editor-config-writer@0.4.8
    - @sap-ux/flp-config-inquirer@0.2.15
    - @sap-ux/mockserver-config-writer@0.7.0
    - @sap-ux/odata-service-writer@0.25.2
    - @sap-ux/preview-middleware@0.16.170
    - @sap-ux/system-access@0.5.26
    - @sap-ux/abap-deploy-config-inquirer@1.1.21

## 0.11.29

_Released: 2025-01-15T14:46:53Z_

### Patch Changes

- Updated dependencies [2a9c788]
    - @sap-ux/preview-middleware@0.16.169
    - @sap-ux/app-config-writer@0.5.14

## 0.11.28

_Released: 2025-01-14T16:54:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.20
- @sap-ux/adp-tooling@0.12.109
- @sap-ux/app-config-writer@0.5.14
- @sap-ux/preview-middleware@0.16.168
- @sap-ux/system-access@0.5.26
- @sap-ux/flp-config-inquirer@0.2.14
- @sap-ux/cap-config-writer@0.8.0
- @sap-ux/abap-deploy-config-writer@0.0.73

## 0.11.27

_Released: 2025-01-14T08:43:30Z_

### Patch Changes

- Updated dependencies [1358041]
    - @sap-ux/preview-middleware@0.16.167
    - @sap-ux/app-config-writer@0.5.13

## 0.11.26

_Released: 2025-01-13T18:05:42Z_

### Patch Changes

- Updated dependencies [f115bfa]
- Updated dependencies [f115bfa]
    - @sap-ux/preview-middleware@0.16.166
    - @sap-ux/adp-tooling@0.12.108
    - @sap-ux/app-config-writer@0.5.13
    - @sap-ux/flp-config-inquirer@0.2.13

## 0.11.25

_Released: 2025-01-10T12:45:00Z_

### Patch Changes

- Updated dependencies [030857d]
    - @sap-ux/flp-config-inquirer@0.2.12
    - @sap-ux/adp-tooling@0.12.107
    - @sap-ux/preview-middleware@0.16.165
    - @sap-ux/app-config-writer@0.5.13

## 0.11.24

_Released: 2025-01-09T16:10:30Z_

### Patch Changes

- Updated dependencies [45c01b0]
    - @sap-ux/cap-config-writer@0.8.0

## 0.11.23

_Released: 2025-01-09T12:31:59Z_

### Patch Changes

- Updated dependencies [326cd59]
    - @sap-ux/odata-service-writer@0.25.2
    - @sap-ux/adp-tooling@0.12.106
    - @sap-ux/flp-config-inquirer@0.2.11
    - @sap-ux/preview-middleware@0.16.164
    - @sap-ux/app-config-writer@0.5.13

## 0.11.22

_Released: 2025-01-08T18:32:10Z_

### Patch Changes

- 04f0547: fix: preview config update default configs
- Updated dependencies [04f0547]
    - @sap-ux/app-config-writer@0.5.13

## 0.11.21

_Released: 2025-01-08T17:16:17Z_

### Patch Changes

- Updated dependencies [19d51f3]
    - @sap-ux/preview-middleware@0.16.163
    - @sap-ux/adp-tooling@0.12.105
    - @sap-ux/app-config-writer@0.5.12
    - @sap-ux/flp-config-inquirer@0.2.10

## 0.11.20

_Released: 2025-01-08T16:18:38Z_

### Patch Changes

- Updated dependencies [8b7ed76]
    - @sap-ux/preview-middleware@0.16.162
    - @sap-ux/app-config-writer@0.5.12

## 0.11.19

_Released: 2025-01-08T15:30:03Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.19
- @sap-ux/adp-tooling@0.12.104
- @sap-ux/flp-config-inquirer@0.2.9
- @sap-ux/preview-middleware@0.16.161
- @sap-ux/cap-config-writer@0.7.68
- @sap-ux/app-config-writer@0.5.12

## 0.11.18

_Released: 2025-01-08T14:00:07Z_

### Patch Changes

- 20ab455: fix: prerequisites check for preview conversion
- Updated dependencies [20ab455]
    - @sap-ux/app-config-writer@0.5.12

## 0.11.17

_Released: 2025-01-08T11:51:44Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.18
- @sap-ux/adp-tooling@0.12.103
- @sap-ux/flp-config-inquirer@0.2.8
- @sap-ux/cap-config-writer@0.7.68
- @sap-ux/preview-middleware@0.16.160
- @sap-ux/app-config-writer@0.5.11

## 0.11.16

_Released: 2025-01-08T10:44:36Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.17
- @sap-ux/adp-tooling@0.12.102
- @sap-ux/app-config-writer@0.5.11
- @sap-ux/preview-middleware@0.16.159
- @sap-ux/system-access@0.5.25
- @sap-ux/flp-config-inquirer@0.2.7
- @sap-ux/cap-config-writer@0.7.68
- @sap-ux/abap-deploy-config-writer@0.0.72

## 0.11.15

_Released: 2025-01-07T16:24:13Z_

### Patch Changes

- Updated dependencies [0f1b457]
    - @sap-ux/odata-service-writer@0.25.1

## 0.11.14

_Released: 2025-01-07T14:21:16Z_

### Patch Changes

- d964a24: feat: add option to convert test runners to preview-config command
- Updated dependencies [d964a24]
    - @sap-ux/app-config-writer@0.5.10
    - @sap-ux/preview-middleware@0.16.158

## 0.11.13

_Released: 2024-12-23T10:38:10Z_

### Patch Changes

- Updated dependencies [d529c38]
    - @sap-ux/preview-middleware@0.16.157
    - @sap-ux/app-config-writer@0.5.9

## 0.11.12

_Released: 2024-12-23T08:07:40Z_

### Patch Changes

- Updated dependencies [0633837]
    - @sap-ux/preview-middleware@0.16.156
    - @sap-ux/app-config-writer@0.5.9

## 0.11.11

_Released: 2024-12-20T15:43:15Z_

### Patch Changes

- Updated dependencies [fe0878d]
    - @sap-ux/flp-config-inquirer@0.2.6
    - @sap-ux/abap-deploy-config-inquirer@1.1.16
    - @sap-ux/cap-config-writer@0.7.68
    - @sap-ux/adp-tooling@0.12.101
    - @sap-ux/preview-middleware@0.16.155
    - @sap-ux/app-config-writer@0.5.9

## 0.11.10

_Released: 2024-12-19T17:24:19Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.15
- @sap-ux/adp-tooling@0.12.100
- @sap-ux/flp-config-inquirer@0.2.5
- @sap-ux/preview-middleware@0.16.154
- @sap-ux/cap-config-writer@0.7.67
- @sap-ux/app-config-writer@0.5.9

## 0.11.9

_Released: 2024-12-18T10:32:41Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.67
- @sap-ux/abap-deploy-config-inquirer@1.1.14
- @sap-ux/adp-tooling@0.12.99
- @sap-ux/flp-config-inquirer@0.2.4
- @sap-ux/preview-middleware@0.16.153
- @sap-ux/app-config-writer@0.5.9

## 0.11.8

_Released: 2024-12-17T15:31:53Z_

### Patch Changes

- Updated dependencies [e1edcd7]
    - @sap-ux/project-access@1.28.10
    - @sap-ux/abap-deploy-config-writer@0.0.71
    - @sap-ux/adp-tooling@0.12.98
    - @sap-ux/app-config-writer@0.5.9
    - @sap-ux/cap-config-writer@0.7.67
    - @sap-ux/cards-editor-config-writer@0.4.8
    - @sap-ux/flp-config-inquirer@0.2.3
    - @sap-ux/mockserver-config-writer@0.7.0
    - @sap-ux/odata-service-writer@0.25.0
    - @sap-ux/preview-middleware@0.16.152
    - @sap-ux/system-access@0.5.24
    - @sap-ux/abap-deploy-config-inquirer@1.1.13

## 0.11.7

_Released: 2024-12-17T13:32:02Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.12
- @sap-ux/adp-tooling@0.12.97
- @sap-ux/app-config-writer@0.5.8
- @sap-ux/flp-config-inquirer@0.2.2
- @sap-ux/preview-middleware@0.16.151
- @sap-ux/system-access@0.5.24
- @sap-ux/cap-config-writer@0.7.66
- @sap-ux/abap-deploy-config-writer@0.0.70

## 0.11.6

_Released: 2024-12-16T20:04:55Z_

### Patch Changes

- Updated dependencies [5c4dc74]
    - @sap-ux/preview-middleware@0.16.150
    - @sap-ux/app-config-writer@0.5.7

## 0.11.5

_Released: 2024-12-16T11:25:26Z_

### Patch Changes

- Updated dependencies [036b48b]
    - @sap-ux/odata-service-writer@0.25.0

## 0.11.4

_Released: 2024-12-12T16:56:32Z_

### Patch Changes

- Updated dependencies [77cf576]
    - @sap-ux/preview-middleware@0.16.149
    - @sap-ux/app-config-writer@0.5.7

## 0.11.3

_Released: 2024-12-11T18:23:38Z_

### Patch Changes

- Updated dependencies [9f14de1]
    - @sap-ux/odata-service-writer@0.24.2

## 0.11.2

_Released: 2024-12-11T09:02:53Z_

### Patch Changes

- 29cdac8: fix: add missing logger parameter to convert preview-config
- Updated dependencies [29cdac8]
    - @sap-ux/app-config-writer@0.5.7

## 0.11.1

_Released: 2024-12-10T16:04:29Z_

### Patch Changes

- Updated dependencies [3ebd767]
    - @sap-ux/adp-tooling@0.12.96
    - @sap-ux/abap-deploy-config-inquirer@1.1.11
    - @sap-ux/app-config-writer@0.5.6
    - @sap-ux/preview-middleware@0.16.148
    - @sap-ux/system-access@0.5.23
    - @sap-ux/ui5-config@0.26.0
    - @sap-ux/flp-config-inquirer@0.2.1
    - @sap-ux/cap-config-writer@0.7.65
    - @sap-ux/abap-deploy-config-writer@0.0.69

## 0.11.0

_Released: 2024-12-10T14:32:00Z_

### Minor Changes

- 0c64478: feat: Enhance extracted FLP prompts to support ADP scenario

### Patch Changes

- Updated dependencies [0c64478]
    - @sap-ux/flp-config-inquirer@0.2.0
    - @sap-ux/adp-tooling@0.12.95
    - @sap-ux/abap-deploy-config-inquirer@1.1.10
    - @sap-ux/preview-middleware@0.16.147
    - @sap-ux/cap-config-writer@0.7.64
    - @sap-ux/app-config-writer@0.5.5

## 0.10.12

_Released: 2024-12-10T11:51:29Z_

### Patch Changes

- Updated dependencies [1bb4d48]
    - @sap-ux/abap-deploy-config-inquirer@1.1.9
    - @sap-ux/abap-deploy-config-writer@0.0.68
    - @sap-ux/cap-config-writer@0.7.64
    - @sap-ux/flp-config-inquirer@0.1.6
    - @sap-ux/inquirer-common@0.5.10
    - @sap-ux/adp-tooling@0.12.94
    - @sap-ux/preview-middleware@0.16.146
    - @sap-ux/app-config-writer@0.5.5

## 0.10.11

_Released: 2024-12-10T10:48:59Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.8
- @sap-ux/adp-tooling@0.12.93
- @sap-ux/app-config-writer@0.5.5
- @sap-ux/preview-middleware@0.16.145
- @sap-ux/system-access@0.5.22
- @sap-ux/cap-config-writer@0.7.63
- @sap-ux/abap-deploy-config-writer@0.0.67

## 0.10.10

_Released: 2024-12-06T21:07:01Z_

### Patch Changes

- e93797a: Added the `convert` command to convert local preview files of a project to virtual files.
- Updated dependencies [e93797a]
    - @sap-ux/preview-middleware@0.16.144
    - @sap-ux/app-config-writer@0.5.4
    - @sap-ux/project-access@1.28.9
    - @sap-ux/abap-deploy-config-writer@0.0.66
    - @sap-ux/adp-tooling@0.12.92
    - @sap-ux/cap-config-writer@0.7.63
    - @sap-ux/cards-editor-config-writer@0.4.8
    - @sap-ux/mockserver-config-writer@0.7.0
    - @sap-ux/odata-service-writer@0.24.1
    - @sap-ux/system-access@0.5.21
    - @sap-ux/abap-deploy-config-inquirer@1.1.7
    - @sap-ux/flp-config-inquirer@0.1.5
    - @sap-ux/inquirer-common@0.5.9

## 0.10.9

_Released: 2024-12-06T07:34:32Z_

### Patch Changes

- Updated dependencies [0c9e896]
    - @sap-ux/odata-service-writer@0.24.1

## 0.10.8

_Released: 2024-12-05T14:52:52Z_

### Patch Changes

- Updated dependencies [62c73b8]
    - @sap-ux/preview-middleware@0.16.143
    - @sap-ux/app-config-writer@0.5.3

## 0.10.7

_Released: 2024-12-05T13:35:32Z_

### Patch Changes

- Updated dependencies [76d5dcb]
    - @sap-ux/preview-middleware@0.16.142
    - @sap-ux/app-config-writer@0.5.3

## 0.10.6

_Released: 2024-12-04T15:30:32Z_

### Patch Changes

- Updated dependencies [307706e]
    - @sap-ux/inquirer-common@0.5.8
    - @sap-ux/abap-deploy-config-inquirer@1.1.6
    - @sap-ux/adp-tooling@0.12.91
    - @sap-ux/flp-config-inquirer@0.1.4
    - @sap-ux/cap-config-writer@0.7.62
    - @sap-ux/preview-middleware@0.16.141
    - @sap-ux/app-config-writer@0.5.3

## 0.10.5

_Released: 2024-12-04T14:21:28Z_

### Patch Changes

- Updated dependencies [3805f2e]
    - @sap-ux/adp-tooling@0.12.90
    - @sap-ux/preview-middleware@0.16.140
    - @sap-ux/app-config-writer@0.5.3

## 0.10.4

_Released: 2024-12-04T12:27:41Z_

### Patch Changes

- Updated dependencies [2359524]
    - @sap-ux/inquirer-common@0.5.7
    - @sap-ux/cap-config-writer@0.7.62
    - @sap-ux/abap-deploy-config-inquirer@1.1.5
    - @sap-ux/adp-tooling@0.12.89
    - @sap-ux/flp-config-inquirer@0.1.3
    - @sap-ux/app-config-writer@0.5.3
    - @sap-ux/preview-middleware@0.16.139
    - @sap-ux/system-access@0.5.21
    - @sap-ux/abap-deploy-config-writer@0.0.65

## 0.10.3

_Released: 2024-12-04T11:05:53Z_

### Patch Changes

- @sap-ux/inquirer-common@0.5.6
- @sap-ux/preview-middleware@0.16.138
- @sap-ux/abap-deploy-config-inquirer@1.1.4
- @sap-ux/adp-tooling@0.12.88
- @sap-ux/app-config-writer@0.5.2
- @sap-ux/system-access@0.5.20
- @sap-ux/flp-config-inquirer@0.1.2
- @sap-ux/cap-config-writer@0.7.61
- @sap-ux/abap-deploy-config-writer@0.0.64

## 0.10.2

_Released: 2024-12-03T19:20:21Z_

### Patch Changes

- Updated dependencies [0fb08df]
    - @sap-ux/preview-middleware@0.16.137
    - @sap-ux/app-config-writer@0.5.1
    - @sap-ux/cap-config-writer@0.7.61

## 0.10.1

_Released: 2024-12-02T20:00:53Z_

### Patch Changes

- Updated dependencies [14163cd]
    - @sap-ux/adp-tooling@0.12.87
    - @sap-ux/preview-middleware@0.16.136
    - @sap-ux/app-config-writer@0.5.1

## 0.10.0

_Released: 2024-12-02T16:28:38Z_

### Minor Changes

- 73475e5: Support for multiple services and multiple annotations per service.

### Patch Changes

- Updated dependencies [73475e5]
    - @sap-ux/mockserver-config-writer@0.7.0
    - @sap-ux/odata-service-writer@0.24.0
    - @sap-ux/ui5-config@0.26.0
    - @sap-ux/abap-deploy-config-inquirer@1.1.3
    - @sap-ux/abap-deploy-config-writer@0.0.63
    - @sap-ux/adp-tooling@0.12.86
    - @sap-ux/app-config-writer@0.5.1
    - @sap-ux/cards-editor-config-writer@0.4.8
    - @sap-ux/project-access@1.28.8
    - @sap-ux/preview-middleware@0.16.135
    - @sap-ux/cap-config-writer@0.7.61
    - @sap-ux/system-access@0.5.19
    - @sap-ux/inquirer-common@0.5.5
    - @sap-ux/flp-config-inquirer@0.1.1

## 0.9.4

_Released: 2024-12-02T15:33:37Z_

### Patch Changes

- Updated dependencies [c10bf9f]
    - @sap-ux/preview-middleware@0.16.134
    - @sap-ux/app-config-writer@0.5.0

## 0.9.3

_Released: 2024-12-02T14:31:24Z_

### Patch Changes

- Updated dependencies [72114a8]
    - @sap-ux/abap-deploy-config-inquirer@1.1.2

## 0.9.2

_Released: 2024-12-02T11:02:56Z_

### Patch Changes

- Updated dependencies [70e6d46]
    - @sap-ux/preview-middleware@0.16.133
    - @sap-ux/app-config-writer@0.5.0

## 0.9.1

_Released: 2024-11-29T13:58:32Z_

### Patch Changes

- Updated dependencies [79d2435]
- Updated dependencies [ca82698]
- Updated dependencies [dee9930]
    - @sap-ux/preview-middleware@0.16.132
    - @sap-ux/abap-deploy-config-inquirer@1.1.1
    - @sap-ux/app-config-writer@0.5.0

## 0.9.0

_Released: 2024-11-27T12:48:07Z_

### Minor Changes

- cfdd442: feat: FLP Configuration inquirer

### Patch Changes

- Updated dependencies [cfdd442]
    - @sap-ux/flp-config-inquirer@0.1.0
    - @sap-ux/app-config-writer@0.5.0
    - @sap-ux/adp-tooling@0.12.85
    - @sap-ux/preview-middleware@0.16.131
    - @sap-ux/cap-config-writer@0.7.60

## 0.8.92

_Released: 2024-11-27T11:23:07Z_

### Patch Changes

- Updated dependencies [6e60bdf]
    - @sap-ux/adp-tooling@0.12.84
    - @sap-ux/preview-middleware@0.16.130
    - @sap-ux/app-config-writer@0.4.55

## 0.8.91

_Released: 2024-11-27T09:57:43Z_

### Patch Changes

- Updated dependencies [71bef63]
    - @sap-ux/preview-middleware@0.16.129
    - @sap-ux/app-config-writer@0.4.55

## 0.8.90

_Released: 2024-11-26T15:01:44Z_

### Patch Changes

- Updated dependencies [849ef1e]
    - @sap-ux/abap-deploy-config-inquirer@1.1.0

## 0.8.89

_Released: 2024-11-25T12:18:22Z_

### Patch Changes

- Updated dependencies [09a58bb]
    - @sap-ux/adp-tooling@0.12.83
    - @sap-ux/preview-middleware@0.16.128
    - @sap-ux/app-config-writer@0.4.55

## 0.8.88

_Released: 2024-11-21T17:43:11Z_

### Patch Changes

- Updated dependencies [aa0731f]
    - @sap-ux/abap-deploy-config-inquirer@1.0.26

## 0.8.87

_Released: 2024-11-21T13:02:44Z_

### Patch Changes

- Updated dependencies [c39325c]
    - @sap-ux/preview-middleware@0.16.127
    - @sap-ux/app-config-writer@0.4.55

## 0.8.86

_Released: 2024-11-21T11:48:14Z_

### Patch Changes

- Updated dependencies [74dc5fe]
    - @sap-ux/inquirer-common@0.5.4
    - @sap-ux/cap-config-writer@0.7.60
    - @sap-ux/abap-deploy-config-inquirer@1.0.25
    - @sap-ux/adp-tooling@0.12.82
    - @sap-ux/preview-middleware@0.16.126
    - @sap-ux/app-config-writer@0.4.55

## 0.8.85

_Released: 2024-11-21T09:29:17Z_

### Patch Changes

- Updated dependencies [326dbe5]
    - @sap-ux/preview-middleware@0.16.125
    - @sap-ux/app-config-writer@0.4.55

## 0.8.84

_Released: 2024-11-20T16:11:59Z_

### Patch Changes

- Updated dependencies [e9438d6]
    - @sap-ux/preview-middleware@0.16.124
    - @sap-ux/app-config-writer@0.4.55

## 0.8.83

_Released: 2024-11-19T15:25:45Z_

### Patch Changes

- Updated dependencies [2a72ad2]
    - @sap-ux/adp-tooling@0.12.81
    - @sap-ux/preview-middleware@0.16.123
    - @sap-ux/app-config-writer@0.4.55

## 0.8.82

_Released: 2024-11-19T13:21:01Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.0.24
- @sap-ux/cap-config-writer@0.7.60
- @sap-ux/inquirer-common@0.5.3
- @sap-ux/adp-tooling@0.12.80
- @sap-ux/preview-middleware@0.16.122
- @sap-ux/app-config-writer@0.4.55

## 0.8.81

_Released: 2024-11-18T22:28:16Z_

### Patch Changes

- Updated dependencies [a62ff25]
    - @sap-ux/abap-deploy-config-inquirer@1.0.23
    - @sap-ux/adp-tooling@0.12.79
    - @sap-ux/app-config-writer@0.4.55
    - @sap-ux/inquirer-common@0.5.2
    - @sap-ux/preview-middleware@0.16.121
    - @sap-ux/system-access@0.5.19
    - @sap-ux/cap-config-writer@0.7.59
    - @sap-ux/abap-deploy-config-writer@0.0.62

## 0.8.80

_Released: 2024-11-18T20:38:37Z_

### Patch Changes

- Updated dependencies [1beac7e]
    - @sap-ux/abap-deploy-config-writer@0.0.61
    - @sap-ux/ui5-config@0.25.2
    - @sap-ux/abap-deploy-config-inquirer@1.0.22
    - @sap-ux/adp-tooling@0.12.78
    - @sap-ux/app-config-writer@0.4.54
    - @sap-ux/cards-editor-config-writer@0.4.7
    - @sap-ux/mockserver-config-writer@0.6.7
    - @sap-ux/odata-service-writer@0.23.3
    - @sap-ux/project-access@1.28.7
    - @sap-ux/preview-middleware@0.16.120
    - @sap-ux/cap-config-writer@0.7.58
    - @sap-ux/system-access@0.5.18
    - @sap-ux/inquirer-common@0.5.1

## 0.8.79

_Released: 2024-11-17T22:14:47Z_

### Patch Changes

- 8237f83: feat: add namespaces to annotation template
- Updated dependencies [8237f83]
    - @sap-ux/adp-tooling@0.12.77
    - @sap-ux/odata-service-writer@0.23.2
    - @sap-ux/preview-middleware@0.16.119
    - @sap-ux/abap-deploy-config-inquirer@1.0.21
    - @sap-ux/app-config-writer@0.4.53
    - @sap-ux/system-access@0.5.18
    - @sap-ux/cap-config-writer@0.7.57
    - @sap-ux/abap-deploy-config-writer@0.0.60

## 0.8.78

_Released: 2024-11-15T17:07:03Z_

### Patch Changes

- Updated dependencies [1f7827c]
    - @sap-ux/preview-middleware@0.16.118
    - @sap-ux/app-config-writer@0.4.52

## 0.8.77

_Released: 2024-11-15T09:46:36Z_

### Patch Changes

- Updated dependencies [f2d3335]
    - @sap-ux/preview-middleware@0.16.117
    - @sap-ux/app-config-writer@0.4.52

## 0.8.76

_Released: 2024-11-14T17:04:56Z_

### Patch Changes

- Updated dependencies [2886db3]
    - @sap-ux/inquirer-common@0.5.0
    - @sap-ux/abap-deploy-config-inquirer@1.0.20
    - @sap-ux/adp-tooling@0.12.76
    - @sap-ux/cap-config-writer@0.7.57
    - @sap-ux/preview-middleware@0.16.116
    - @sap-ux/app-config-writer@0.4.52

## 0.8.75

_Released: 2024-11-13T16:02:41Z_

### Patch Changes

- Updated dependencies [8c0ba5c]
    - @sap-ux/preview-middleware@0.16.115
    - @sap-ux/app-config-writer@0.4.52

## 0.8.74

_Released: 2024-11-13T12:42:43Z_

### Patch Changes

- Updated dependencies [8b123e3]
    - @sap-ux/preview-middleware@0.16.114
    - @sap-ux/app-config-writer@0.4.52

## 0.8.73

_Released: 2024-11-13T09:28:03Z_

### Patch Changes

- Updated dependencies [fcc5518]
    - @sap-ux/preview-middleware@0.16.113
    - @sap-ux/app-config-writer@0.4.52

## 0.8.72

_Released: 2024-11-11T17:55:13Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.56
- @sap-ux/abap-deploy-config-inquirer@1.0.19
- @sap-ux/abap-deploy-config-writer@0.0.59
- @sap-ux/adp-tooling@0.12.75
- @sap-ux/app-config-writer@0.4.52
- @sap-ux/preview-middleware@0.16.112
- @sap-ux/system-access@0.5.17

## 0.8.71

_Released: 2024-11-11T16:15:22Z_

### Patch Changes

- Updated dependencies [48dd15d]
    - @sap-ux/adp-tooling@0.12.74
    - @sap-ux/preview-middleware@0.16.111
    - @sap-ux/app-config-writer@0.4.51

## 0.8.70

_Released: 2024-11-11T13:10:42Z_

### Patch Changes

- Updated dependencies [838cdf1]
    - @sap-ux/preview-middleware@0.16.110
    - @sap-ux/app-config-writer@0.4.51

## 0.8.69

_Released: 2024-11-08T15:21:08Z_

### Patch Changes

- Updated dependencies [7551316]
    - @sap-ux/abap-deploy-config-inquirer@1.0.18
    - @sap-ux/adp-tooling@0.12.73
    - @sap-ux/app-config-writer@0.4.51
    - @sap-ux/preview-middleware@0.16.109
    - @sap-ux/system-access@0.5.16
    - @sap-ux/cap-config-writer@0.7.55
    - @sap-ux/abap-deploy-config-writer@0.0.58

## 0.8.68

_Released: 2024-11-08T11:05:11Z_

### Patch Changes

- Updated dependencies [25488a9]
    - @sap-ux/preview-middleware@0.16.108
    - @sap-ux/app-config-writer@0.4.50

## 0.8.67

_Released: 2024-11-08T08:58:34Z_

### Patch Changes

- fb26f92: Enhance RTA handling for variants-config command
- Updated dependencies [fb26f92]
    - @sap-ux/app-config-writer@0.4.50
    - @sap-ux/project-access@1.28.6
    - @sap-ux/abap-deploy-config-writer@0.0.57
    - @sap-ux/adp-tooling@0.12.72
    - @sap-ux/cap-config-writer@0.7.55
    - @sap-ux/cards-editor-config-writer@0.4.6
    - @sap-ux/mockserver-config-writer@0.6.6
    - @sap-ux/preview-middleware@0.16.107
    - @sap-ux/system-access@0.5.15
    - @sap-ux/abap-deploy-config-inquirer@1.0.17

## 0.8.66

_Released: 2024-11-07T16:57:18Z_

### Patch Changes

- Updated dependencies [0671c95]
    - @sap-ux/preview-middleware@0.16.106
    - @sap-ux/app-config-writer@0.4.49

## 0.8.65

_Released: 2024-11-07T09:36:42Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.0.16
- @sap-ux/adp-tooling@0.12.71
- @sap-ux/app-config-writer@0.4.49
- @sap-ux/preview-middleware@0.16.105
- @sap-ux/system-access@0.5.15
- @sap-ux/cap-config-writer@0.7.54
- @sap-ux/abap-deploy-config-writer@0.0.56

## 0.8.64

_Released: 2024-11-05T21:46:19Z_

### Patch Changes

- Updated dependencies [6275288]
    - @sap-ux/ui5-config@0.25.1
    - @sap-ux/abap-deploy-config-inquirer@1.0.15
    - @sap-ux/abap-deploy-config-writer@0.0.55
    - @sap-ux/adp-tooling@0.12.70
    - @sap-ux/app-config-writer@0.4.48
    - @sap-ux/cards-editor-config-writer@0.4.6
    - @sap-ux/mockserver-config-writer@0.6.6
    - @sap-ux/project-access@1.28.5
    - @sap-ux/preview-middleware@0.16.104
    - @sap-ux/cap-config-writer@0.7.54
    - @sap-ux/system-access@0.5.14

## 0.8.63

_Released: 2024-11-05T13:50:29Z_

### Patch Changes

- Updated dependencies [5a68903]
    - @sap-ux/project-access@1.28.4
    - @sap-ux/abap-deploy-config-inquirer@1.0.14
    - @sap-ux/cap-config-writer@0.7.53
    - @sap-ux/abap-deploy-config-writer@0.0.54
    - @sap-ux/adp-tooling@0.12.69
    - @sap-ux/app-config-writer@0.4.47
    - @sap-ux/cards-editor-config-writer@0.4.5
    - @sap-ux/mockserver-config-writer@0.6.5
    - @sap-ux/preview-middleware@0.16.103
    - @sap-ux/system-access@0.5.14

## 0.8.62

_Released: 2024-11-01T22:26:57Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.0.13
- @sap-ux/adp-tooling@0.12.68
- @sap-ux/app-config-writer@0.4.46
- @sap-ux/preview-middleware@0.16.102
- @sap-ux/system-access@0.5.14
- @sap-ux/ui5-config@0.25.0
- @sap-ux/cap-config-writer@0.7.52
- @sap-ux/abap-deploy-config-writer@0.0.53

## 0.8.61

_Released: 2024-11-01T07:47:25Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.10
- @sap-ux/preview-middleware@0.16.101
- @sap-ux/abap-deploy-config-inquirer@1.0.12
- @sap-ux/adp-tooling@0.12.67
- @sap-ux/cap-config-writer@0.7.51
- @sap-ux/app-config-writer@0.4.45

## 0.8.60

_Released: 2024-10-31T15:12:23Z_

### Patch Changes

- Updated dependencies [d69070a]
    - @sap-ux/abap-deploy-config-inquirer@1.0.11

## 0.8.59

_Released: 2024-10-31T11:07:24Z_

### Patch Changes

- Updated dependencies [61cea6d]
    - @sap-ux/preview-middleware@0.16.100
    - @sap-ux/app-config-writer@0.4.45

## 0.8.58

_Released: 2024-10-31T07:40:48Z_

### Patch Changes

- 42f13eb: **Fix**: Resolved an issue where running `npm install` after executing a create command would fail on Windows. This fix ensures that the installation process completes successfully across all platforms.
- Updated dependencies [42f13eb]
    - @sap-ux/project-access@1.28.3
    - @sap-ux/abap-deploy-config-writer@0.0.52
    - @sap-ux/adp-tooling@0.12.66
    - @sap-ux/app-config-writer@0.4.45
    - @sap-ux/cap-config-writer@0.7.51
    - @sap-ux/cards-editor-config-writer@0.4.5
    - @sap-ux/mockserver-config-writer@0.6.5
    - @sap-ux/preview-middleware@0.16.99
    - @sap-ux/system-access@0.5.13
    - @sap-ux/abap-deploy-config-inquirer@1.0.10

## 0.8.57

_Released: 2024-10-30T16:46:53Z_

### Patch Changes

- Updated dependencies [df6fd7f]
    - @sap-ux/adp-tooling@0.12.65
    - @sap-ux/preview-middleware@0.16.98
    - @sap-ux/app-config-writer@0.4.44

## 0.8.56

_Released: 2024-10-30T13:01:12Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.9
- @sap-ux/preview-middleware@0.16.97
- @sap-ux/abap-deploy-config-inquirer@1.0.9
- @sap-ux/adp-tooling@0.12.64
- @sap-ux/cap-config-writer@0.7.50
- @sap-ux/app-config-writer@0.4.44

## 0.8.55

_Released: 2024-10-30T10:01:08Z_

### Patch Changes

- Updated dependencies [29a4ef6]
    - @sap-ux/adp-tooling@0.12.63
    - @sap-ux/preview-middleware@0.16.96
    - @sap-ux/app-config-writer@0.4.44

## 0.8.54

_Released: 2024-10-30T09:11:46Z_

### Patch Changes

- Updated dependencies [4f9528e]
    - @sap-ux/preview-middleware@0.16.95
    - @sap-ux/app-config-writer@0.4.44

## 0.8.53

_Released: 2024-10-29T09:24:19Z_

### Patch Changes

- Updated dependencies [fe9febe]
    - @sap-ux/preview-middleware@0.16.94
    - @sap-ux/app-config-writer@0.4.44

## 0.8.52

_Released: 2024-10-25T17:49:03Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.0.8
- @sap-ux/cap-config-writer@0.7.50

## 0.8.51

_Released: 2024-10-25T14:04:19Z_

### Patch Changes

- Updated dependencies [5ec7106]
    - @sap-ux/preview-middleware@0.16.93
    - @sap-ux/app-config-writer@0.4.44

## 0.8.50

_Released: 2024-10-24T19:40:51Z_

### Patch Changes

- c3a8ebe: Introduce create command to add Configuration for Variants Creation.
- Updated dependencies [c3a8ebe]
    - @sap-ux/app-config-writer@0.4.44

## 0.8.49

_Released: 2024-10-24T14:04:35Z_

### Patch Changes

- Updated dependencies [02e4f29]
    - @sap-ux/inquirer-common@0.4.8
    - @sap-ux/abap-deploy-config-inquirer@1.0.7
    - @sap-ux/adp-tooling@0.12.62
    - @sap-ux/preview-middleware@0.16.92
    - @sap-ux/cap-config-writer@0.7.49

## 0.8.48

_Released: 2024-10-24T10:07:41Z_

### Patch Changes

- Updated dependencies [c04007b]
    - @sap-ux/preview-middleware@0.16.91

## 0.8.47

_Released: 2024-10-23T12:50:19Z_

### Patch Changes

- Updated dependencies [d29b1a3]
    - @sap-ux/inquirer-common@0.4.7
    - @sap-ux/abap-deploy-config-inquirer@1.0.6
    - @sap-ux/adp-tooling@0.12.61
    - @sap-ux/preview-middleware@0.16.90
    - @sap-ux/cap-config-writer@0.7.49

## 0.8.46

_Released: 2024-10-22T10:05:55Z_

### Patch Changes

- Updated dependencies [3e9cab4]
    - @sap-ux/preview-middleware@0.16.89

## 0.8.45

_Released: 2024-10-22T09:03:13Z_

### Patch Changes

- Updated dependencies [9bda640]
    - @sap-ux/adp-tooling@0.12.60
    - @sap-ux/preview-middleware@0.16.88
    - @sap-ux/abap-deploy-config-inquirer@1.0.5
    - @sap-ux/app-config-writer@0.4.43
    - @sap-ux/system-access@0.5.13
    - @sap-ux/cap-config-writer@0.7.49
    - @sap-ux/abap-deploy-config-writer@0.0.51

## 0.8.44

_Released: 2024-10-16T14:50:28Z_

### Patch Changes

- Updated dependencies [93ffe8d]
    - @sap-ux/preview-middleware@0.16.87

## 0.8.43

_Released: 2024-10-16T08:21:13Z_

### Patch Changes

- Updated dependencies [eb38e5b]
    - @sap-ux/project-access@1.28.2
    - @sap-ux/abap-deploy-config-writer@0.0.50
    - @sap-ux/adp-tooling@0.12.59
    - @sap-ux/app-config-writer@0.4.42
    - @sap-ux/cap-config-writer@0.7.49
    - @sap-ux/cards-editor-config-writer@0.4.5
    - @sap-ux/mockserver-config-writer@0.6.5
    - @sap-ux/preview-middleware@0.16.86
    - @sap-ux/system-access@0.5.12
    - @sap-ux/abap-deploy-config-inquirer@1.0.4

## 0.8.42

_Released: 2024-10-14T21:48:37Z_

### Patch Changes

- Updated dependencies [64e037d]
    - @sap-ux/project-access@1.28.1
    - @sap-ux/abap-deploy-config-writer@0.0.49
    - @sap-ux/adp-tooling@0.12.58
    - @sap-ux/app-config-writer@0.4.41
    - @sap-ux/cap-config-writer@0.7.48
    - @sap-ux/cards-editor-config-writer@0.4.5
    - @sap-ux/mockserver-config-writer@0.6.5
    - @sap-ux/preview-middleware@0.16.85
    - @sap-ux/system-access@0.5.12
    - @sap-ux/abap-deploy-config-inquirer@1.0.3

## 0.8.41

_Released: 2024-10-14T16:41:16Z_

### Patch Changes

- Updated dependencies [15e6959]
    - @sap-ux/project-access@1.28.0
    - @sap-ux/abap-deploy-config-writer@0.0.48
    - @sap-ux/adp-tooling@0.12.57
    - @sap-ux/app-config-writer@0.4.40
    - @sap-ux/cap-config-writer@0.7.47
    - @sap-ux/cards-editor-config-writer@0.4.5
    - @sap-ux/mockserver-config-writer@0.6.5
    - @sap-ux/preview-middleware@0.16.84
    - @sap-ux/system-access@0.5.12
    - @sap-ux/abap-deploy-config-inquirer@1.0.2

## 0.8.40

_Released: 2024-10-14T13:46:17Z_

### Patch Changes

- Updated dependencies [43988ca]
    - @sap-ux/abap-deploy-config-inquirer@1.0.1

## 0.8.39

_Released: 2024-10-14T10:09:12Z_

### Patch Changes

- b3b1082: update prompt options for abap deploy config inquirer
- Updated dependencies [b3b1082]
    - @sap-ux/abap-deploy-config-inquirer@1.0.0

## 0.8.38

_Released: 2024-10-08T16:07:31Z_

### Patch Changes

- Updated dependencies [6cd7e89]
    - @sap-ux/preview-middleware@0.16.83

## 0.8.37

_Released: 2024-10-08T10:16:01Z_

### Patch Changes

- Updated dependencies [eb74890]
    - @sap-ux/project-access@1.27.6
    - @sap-ux/abap-deploy-config-writer@0.0.47
    - @sap-ux/adp-tooling@0.12.56
    - @sap-ux/app-config-writer@0.4.39
    - @sap-ux/cap-config-writer@0.7.46
    - @sap-ux/cards-editor-config-writer@0.4.5
    - @sap-ux/mockserver-config-writer@0.6.5
    - @sap-ux/preview-middleware@0.16.82
    - @sap-ux/system-access@0.5.12
    - @sap-ux/abap-deploy-config-inquirer@0.0.25

## 0.8.36

_Released: 2024-10-07T14:03:34Z_

### Patch Changes

- Updated dependencies [fd215c2]
    - @sap-ux/preview-middleware@0.16.81

## 0.8.35

_Released: 2024-10-04T19:18:33Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@0.0.24
- @sap-ux/cap-config-writer@0.7.45

## 0.8.34

_Released: 2024-10-04T15:21:13Z_

### Patch Changes

- Updated dependencies [93f8a83]
    - @sap-ux/abap-deploy-config-writer@0.0.46
    - @sap-ux/abap-deploy-config-inquirer@0.0.23
    - @sap-ux/adp-tooling@0.12.55
    - @sap-ux/app-config-writer@0.4.38
    - @sap-ux/preview-middleware@0.16.80
    - @sap-ux/system-access@0.5.12
    - @sap-ux/ui5-config@0.25.0
    - @sap-ux/cap-config-writer@0.7.44

## 0.8.33

_Released: 2024-10-04T10:42:37Z_

### Patch Changes

- Updated dependencies [4904d67]
    - @sap-ux/app-config-writer@0.4.37

## 0.8.32

_Released: 2024-10-02T14:28:15Z_

### Patch Changes

- Updated dependencies [a64a3a5]
    - @sap-ux/project-access@1.27.5
    - @sap-ux/abap-deploy-config-writer@0.0.45
    - @sap-ux/adp-tooling@0.12.54
    - @sap-ux/app-config-writer@0.4.36
    - @sap-ux/cap-config-writer@0.7.44
    - @sap-ux/cards-editor-config-writer@0.4.5
    - @sap-ux/mockserver-config-writer@0.6.5
    - @sap-ux/preview-middleware@0.16.79
    - @sap-ux/system-access@0.5.11
    - @sap-ux/abap-deploy-config-inquirer@0.0.22

## 0.8.31

_Released: 2024-10-02T11:32:12Z_

### Patch Changes

- Updated dependencies [7479bd3]
    - @sap-ux/adp-tooling@0.12.53
    - @sap-ux/preview-middleware@0.16.78

## 0.8.30

_Released: 2024-10-02T11:00:38Z_

### Patch Changes

- Updated dependencies [9605bb0]
    - @sap-ux/preview-middleware@0.16.77

## 0.8.29

_Released: 2024-10-01T09:10:42Z_

### Patch Changes

- Updated dependencies [1da1e7a]
    - @sap-ux/preview-middleware@0.16.76

## 0.8.28

_Released: 2024-10-01T05:39:47Z_

### Patch Changes

- Updated dependencies [5a79abd]
    - @sap-ux/preview-middleware@0.16.75

## 0.8.27

_Released: 2024-09-27T13:04:40Z_

### Patch Changes

- Updated dependencies [c1462a9]
    - @sap-ux/preview-middleware@0.16.74

## 0.8.26

_Released: 2024-09-26T15:06:27Z_

### Patch Changes

- Updated dependencies [7579b99]
    - @sap-ux/preview-middleware@0.16.73

## 0.8.25

_Released: 2024-09-25T15:31:22Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@0.0.21
- @sap-ux/cap-config-writer@0.7.43

## 0.8.24

_Released: 2024-09-25T13:19:11Z_

### Patch Changes

- Updated dependencies [595bdea]
    - @sap-ux/adp-tooling@0.12.52
    - @sap-ux/preview-middleware@0.16.72

## 0.8.23

_Released: 2024-09-25T08:23:49Z_

### Patch Changes

- Updated dependencies [b37b4c1]
    - @sap-ux/preview-middleware@0.16.71

## 0.8.22

_Released: 2024-09-24T11:55:25Z_

### Patch Changes

- Updated dependencies [8f442a6]
    - @sap-ux/preview-middleware@0.16.70

## 0.8.21

_Released: 2024-09-23T10:02:33Z_

### Patch Changes

- Updated dependencies [484195d]
    - @sap-ux/ui5-config@0.25.0
    - @sap-ux/abap-deploy-config-inquirer@0.0.20
    - @sap-ux/cap-config-writer@0.7.42
    - @sap-ux/abap-deploy-config-writer@0.0.44
    - @sap-ux/adp-tooling@0.12.51
    - @sap-ux/app-config-writer@0.4.35
    - @sap-ux/cards-editor-config-writer@0.4.5
    - @sap-ux/mockserver-config-writer@0.6.5
    - @sap-ux/project-access@1.27.4
    - @sap-ux/preview-middleware@0.16.69
    - @sap-ux/system-access@0.5.11

## 0.8.20

_Released: 2024-09-19T21:55:12Z_

### Patch Changes

- Updated dependencies [00e1835]
    - @sap-ux/preview-middleware@0.16.68
    - @sap-ux/adp-tooling@0.12.50

## 0.8.19

_Released: 2024-09-18T18:06:57Z_

### Patch Changes

- Updated dependencies [7b60a4c]
    - @sap-ux/abap-deploy-config-inquirer@0.0.19

## 0.8.18

_Released: 2024-09-18T16:51:00Z_

### Patch Changes

- Updated dependencies [1c20352]
    - @sap-ux/preview-middleware@0.16.67

## 0.8.17

_Released: 2024-09-18T14:01:49Z_

### Patch Changes

- Updated dependencies [070182d]
    - @sap-ux/project-access@1.27.3
    - @sap-ux/abap-deploy-config-writer@0.0.43
    - @sap-ux/adp-tooling@0.12.49
    - @sap-ux/app-config-writer@0.4.34
    - @sap-ux/cap-config-writer@0.7.41
    - @sap-ux/cards-editor-config-writer@0.4.4
    - @sap-ux/mockserver-config-writer@0.6.4
    - @sap-ux/preview-middleware@0.16.66
    - @sap-ux/system-access@0.5.11
    - @sap-ux/abap-deploy-config-inquirer@0.0.18

## 0.8.16

_Released: 2024-09-17T10:23:36Z_

### Patch Changes

- Updated dependencies [2fd82b1]
    - @sap-ux/adp-tooling@0.12.48
    - @sap-ux/preview-middleware@0.16.65

## 0.8.15

_Released: 2024-09-16T16:29:20Z_

### Patch Changes

- Updated dependencies [09f91c3]
    - @sap-ux/preview-middleware@0.16.64

## 0.8.14

_Released: 2024-09-13T12:22:39Z_

### Patch Changes

- Updated dependencies [614045c]
    - @sap-ux/cap-config-writer@0.7.40

## 0.8.13

_Released: 2024-09-12T10:12:56Z_

### Patch Changes

- Updated dependencies [c538657]
    - @sap-ux/abap-deploy-config-inquirer@0.0.17

## 0.8.12

_Released: 2024-09-12T09:42:45Z_

### Patch Changes

- Updated dependencies [09522df]
    - @sap-ux/project-access@1.27.2
    - @sap-ux/abap-deploy-config-writer@0.0.42
    - @sap-ux/adp-tooling@0.12.47
    - @sap-ux/app-config-writer@0.4.33
    - @sap-ux/cap-config-writer@0.7.39
    - @sap-ux/cards-editor-config-writer@0.4.4
    - @sap-ux/mockserver-config-writer@0.6.4
    - @sap-ux/preview-middleware@0.16.63
    - @sap-ux/system-access@0.5.11
    - @sap-ux/abap-deploy-config-inquirer@0.0.16

## 0.8.11

_Released: 2024-09-11T10:59:39Z_

### Patch Changes

- Updated dependencies [aa72f3c]
    - @sap-ux/adp-tooling@0.12.46
    - @sap-ux/preview-middleware@0.16.62
    - @sap-ux/abap-deploy-config-inquirer@0.0.15
    - @sap-ux/app-config-writer@0.4.32
    - @sap-ux/system-access@0.5.11
    - @sap-ux/cap-config-writer@0.7.38
    - @sap-ux/abap-deploy-config-writer@0.0.41

## 0.8.10

_Released: 2024-09-11T09:14:14Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.37

## 0.8.9

_Released: 2024-09-11T08:45:49Z_

### Patch Changes

- Updated dependencies [515900b]
    - @sap-ux/abap-deploy-config-inquirer@0.0.14

## 0.8.8

_Released: 2024-09-06T10:50:34Z_

### Patch Changes

- Updated dependencies [8467c87]
    - @sap-ux/abap-deploy-config-inquirer@0.0.13

## 0.8.7

_Released: 2024-09-06T09:47:05Z_

### Patch Changes

- Updated dependencies [247e0bb]
    - @sap-ux/preview-middleware@0.16.61

## 0.8.6

_Released: 2024-09-04T13:28:04Z_

### Patch Changes

- Updated dependencies [0b7af6a]
    - @sap-ux/preview-middleware@0.16.60

## 0.8.5

_Released: 2024-09-04T11:08:59Z_

### Patch Changes

- Updated dependencies [b1628da]
    - @sap-ux/preview-middleware@0.16.59

## 0.8.4

_Released: 2024-09-04T10:06:31Z_

### Patch Changes

- Updated dependencies [40ce4ca]
    - @sap-ux/abap-deploy-config-inquirer@0.0.12

## 0.8.3

_Released: 2024-09-03T19:06:21Z_

### Patch Changes

- Updated dependencies [d962ce1]
    - @sap-ux/project-access@1.27.1
    - @sap-ux/abap-deploy-config-writer@0.0.40
    - @sap-ux/adp-tooling@0.12.45
    - @sap-ux/app-config-writer@0.4.31
    - @sap-ux/cap-config-writer@0.7.36
    - @sap-ux/cards-editor-config-writer@0.4.4
    - @sap-ux/mockserver-config-writer@0.6.4
    - @sap-ux/preview-middleware@0.16.58
    - @sap-ux/system-access@0.5.10
    - @sap-ux/abap-deploy-config-inquirer@0.0.11

## 0.8.2

_Released: 2024-09-03T14:50:43Z_

### Patch Changes

- Updated dependencies [7926d8c]
    - @sap-ux/abap-deploy-config-inquirer@0.0.10

## 0.8.1

_Released: 2024-09-02T15:00:21Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.35

## 0.8.0

_Released: 2024-09-02T09:05:39Z_

### Minor Changes

- 99d7394: adds create command add deploy-config

### Patch Changes

- Updated dependencies [99d7394]
    - @sap-ux/abap-deploy-config-inquirer@0.0.9

## 0.7.67

_Released: 2024-08-30T14:05:36Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.34

## 0.7.66

_Released: 2024-08-30T11:32:43Z_

### Patch Changes

- Updated dependencies [1294b1c]
    - @sap-ux/adp-tooling@0.12.44
    - @sap-ux/preview-middleware@0.16.57

## 0.7.65

_Released: 2024-08-30T06:05:30Z_

### Patch Changes

- Updated dependencies [df29368]
    - @sap-ux/project-access@1.27.0
    - @sap-ux/adp-tooling@0.12.43
    - @sap-ux/app-config-writer@0.4.30
    - @sap-ux/cap-config-writer@0.7.33
    - @sap-ux/cards-editor-config-writer@0.4.4
    - @sap-ux/mockserver-config-writer@0.6.4
    - @sap-ux/preview-middleware@0.16.56
    - @sap-ux/system-access@0.5.10

## 0.7.64

_Released: 2024-08-28T13:09:47Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.32

## 0.7.63

_Released: 2024-08-28T11:16:50Z_

### Patch Changes

- Updated dependencies [1a99abc]
    - @sap-ux/ui5-config@0.24.1
    - @sap-ux/cap-config-writer@0.7.31
    - @sap-ux/adp-tooling@0.12.42
    - @sap-ux/app-config-writer@0.4.29
    - @sap-ux/cards-editor-config-writer@0.4.4
    - @sap-ux/mockserver-config-writer@0.6.4
    - @sap-ux/project-access@1.26.9
    - @sap-ux/preview-middleware@0.16.55
    - @sap-ux/system-access@0.5.10

## 0.7.62

_Released: 2024-08-28T06:45:55Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.30

## 0.7.61

_Released: 2024-08-27T13:55:45Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.29

## 0.7.60

_Released: 2024-08-23T10:57:41Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.41
- @sap-ux/app-config-writer@0.4.28
- @sap-ux/preview-middleware@0.16.54
- @sap-ux/system-access@0.5.10
- @sap-ux/cap-config-writer@0.7.28

## 0.7.59

_Released: 2024-08-22T19:38:11Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.27

## 0.7.58

_Released: 2024-08-21T10:47:59Z_

### Patch Changes

- Updated dependencies [ceed987]
    - @sap-ux/preview-middleware@0.16.53

## 0.7.57

_Released: 2024-08-21T08:00:39Z_

### Patch Changes

- 6419b2c: Clean separation between prompting and writing in adp-tooling
- Updated dependencies [6419b2c]
    - @sap-ux/adp-tooling@0.12.40
    - @sap-ux/preview-middleware@0.16.52

## 0.7.56

_Released: 2024-08-20T14:54:47Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.26

## 0.7.55

_Released: 2024-08-20T12:43:42Z_

### Patch Changes

- a3cb772: chore: added missing return types to functions

## 0.7.54

_Released: 2024-08-20T10:06:29Z_

### Patch Changes

- Updated dependencies [df6262e]
    - @sap-ux/project-access@1.26.8
    - @sap-ux/adp-tooling@0.12.39
    - @sap-ux/app-config-writer@0.4.27
    - @sap-ux/cap-config-writer@0.7.25
    - @sap-ux/cards-editor-config-writer@0.4.3
    - @sap-ux/mockserver-config-writer@0.6.3
    - @sap-ux/preview-middleware@0.16.51
    - @sap-ux/system-access@0.5.9

## 0.7.53

_Released: 2024-08-19T11:34:45Z_

### Patch Changes

- Updated dependencies [61721f2]
    - @sap-ux/ui5-config@0.24.0
    - @sap-ux/adp-tooling@0.12.38
    - @sap-ux/app-config-writer@0.4.26
    - @sap-ux/cards-editor-config-writer@0.4.3
    - @sap-ux/mockserver-config-writer@0.6.3
    - @sap-ux/project-access@1.26.7
    - @sap-ux/preview-middleware@0.16.50
    - @sap-ux/cap-config-writer@0.7.24
    - @sap-ux/system-access@0.5.9

## 0.7.52

_Released: 2024-08-19T09:48:14Z_

### Patch Changes

- Updated dependencies [9c8dc5c]
    - @sap-ux/app-config-writer@0.4.25
    - @sap-ux/cap-config-writer@0.7.23
    - @sap-ux/adp-tooling@0.12.37
    - @sap-ux/preview-middleware@0.16.49
    - @sap-ux/system-access@0.5.9
    - @sap-ux/inquirer-common@0.4.6

## 0.7.51

_Released: 2024-08-19T07:45:37Z_

### Patch Changes

- Updated dependencies [53a5b13]
    - @sap-ux/preview-middleware@0.16.48

## 0.7.50

_Released: 2024-08-16T14:27:07Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.36
- @sap-ux/app-config-writer@0.4.24
- @sap-ux/preview-middleware@0.16.47
- @sap-ux/system-access@0.5.8
- @sap-ux/ui5-config@0.23.1
- @sap-ux/cap-config-writer@0.7.22

## 0.7.49

_Released: 2024-08-16T10:46:05Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.5
- @sap-ux/preview-middleware@0.16.46
- @sap-ux/adp-tooling@0.12.35
- @sap-ux/cap-config-writer@0.7.21

## 0.7.48

_Released: 2024-08-16T06:54:30Z_

### Patch Changes

- b813843: Fix validation in change-inbound prompts
- Updated dependencies [b813843]
    - @sap-ux/adp-tooling@0.12.34
    - @sap-ux/preview-middleware@0.16.45

## 0.7.47

_Released: 2024-08-14T12:04:43Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.33
- @sap-ux/app-config-writer@0.4.23
- @sap-ux/preview-middleware@0.16.44
- @sap-ux/system-access@0.5.7
- @sap-ux/ui5-config@0.23.1
- @sap-ux/cap-config-writer@0.7.20

## 0.7.46

_Released: 2024-08-14T08:37:46Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.32
- @sap-ux/app-config-writer@0.4.22
- @sap-ux/preview-middleware@0.16.43
- @sap-ux/system-access@0.5.6
- @sap-ux/ui5-config@0.23.1
- @sap-ux/cap-config-writer@0.7.19

## 0.7.45

_Released: 2024-08-12T10:50:52Z_

### Patch Changes

- Updated dependencies [82aaea3]
    - @sap-ux/project-access@1.26.6
    - @sap-ux/adp-tooling@0.12.31
    - @sap-ux/app-config-writer@0.4.21
    - @sap-ux/cap-config-writer@0.7.18
    - @sap-ux/cards-editor-config-writer@0.4.2
    - @sap-ux/mockserver-config-writer@0.6.2
    - @sap-ux/preview-middleware@0.16.42
    - @sap-ux/system-access@0.5.5

## 0.7.44

_Released: 2024-08-08T13:01:35Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.4
- @sap-ux/preview-middleware@0.16.41
- @sap-ux/adp-tooling@0.12.30
- @sap-ux/cap-config-writer@0.7.17

## 0.7.43

_Released: 2024-08-08T07:33:51Z_

### Patch Changes

- Updated dependencies [cc16cbb]
    - @sap-ux/project-access@1.26.5
    - @sap-ux/adp-tooling@0.12.29
    - @sap-ux/app-config-writer@0.4.20
    - @sap-ux/cap-config-writer@0.7.16
    - @sap-ux/cards-editor-config-writer@0.4.2
    - @sap-ux/mockserver-config-writer@0.6.2
    - @sap-ux/preview-middleware@0.16.40
    - @sap-ux/system-access@0.5.5

## 0.7.42

_Released: 2024-08-07T14:42:33Z_

### Patch Changes

- Updated dependencies [593ad0f]
    - @sap-ux/adp-tooling@0.12.28
    - @sap-ux/preview-middleware@0.16.39
    - @sap-ux/cap-config-writer@0.7.15

## 0.7.41

_Released: 2024-08-07T11:06:05Z_

### Patch Changes

- @sap-ux/preview-middleware@0.16.38
- @sap-ux/project-access@1.26.4
- @sap-ux/adp-tooling@0.12.27
- @sap-ux/app-config-writer@0.4.19
- @sap-ux/cap-config-writer@0.7.14
- @sap-ux/cards-editor-config-writer@0.4.2
- @sap-ux/mockserver-config-writer@0.6.2
- @sap-ux/system-access@0.5.5

## 0.7.40

_Released: 2024-08-07T08:31:04Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.26
- @sap-ux/app-config-writer@0.4.18
- @sap-ux/preview-middleware@0.16.37
- @sap-ux/system-access@0.5.5
- @sap-ux/cap-config-writer@0.7.13

## 0.7.39

_Released: 2024-08-06T09:20:51Z_

### Patch Changes

- Updated dependencies [cea1f9f]
    - @sap-ux/preview-middleware@0.16.36

## 0.7.38

_Released: 2024-08-02T08:51:32Z_

### Patch Changes

- c473d24: feat: Add Adaptation Project's Component Usages prompting
- Updated dependencies [c473d24]
    - @sap-ux/adp-tooling@0.12.25
    - @sap-ux/preview-middleware@0.16.35

## 0.7.37

_Released: 2024-08-01T18:27:11Z_

### Patch Changes

- Updated dependencies [88c8bf6]
    - @sap-ux/project-access@1.26.3
    - @sap-ux/adp-tooling@0.12.24
    - @sap-ux/app-config-writer@0.4.17
    - @sap-ux/cap-config-writer@0.7.12
    - @sap-ux/cards-editor-config-writer@0.4.2
    - @sap-ux/mockserver-config-writer@0.6.2
    - @sap-ux/preview-middleware@0.16.34
    - @sap-ux/system-access@0.5.4

## 0.7.36

_Released: 2024-08-01T17:28:17Z_

### Patch Changes

- e69db46: Upgrade fast-xml-parser
- Updated dependencies [e69db46]
    - @sap-ux/project-access@1.26.2
    - @sap-ux/cap-config-writer@0.7.11
    - @sap-ux/adp-tooling@0.12.23
    - @sap-ux/app-config-writer@0.4.16
    - @sap-ux/preview-middleware@0.16.33
    - @sap-ux/cards-editor-config-writer@0.4.2
    - @sap-ux/mockserver-config-writer@0.6.2
    - @sap-ux/system-access@0.5.4

## 0.7.35

_Released: 2024-08-01T16:21:31Z_

### Patch Changes

- Updated dependencies [a986655]
    - @sap-ux/project-access@1.26.1
    - @sap-ux/adp-tooling@0.12.22
    - @sap-ux/app-config-writer@0.4.15
    - @sap-ux/cap-config-writer@0.7.10
    - @sap-ux/cards-editor-config-writer@0.4.1
    - @sap-ux/mockserver-config-writer@0.6.1
    - @sap-ux/preview-middleware@0.16.32
    - @sap-ux/system-access@0.5.3

## 0.7.34

_Released: 2024-08-01T15:38:02Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.9

## 0.7.33

_Released: 2024-08-01T14:53:05Z_

### Patch Changes

- Updated dependencies [518bf7e]
    - @sap-ux/project-access@1.26.0
    - @sap-ux/adp-tooling@0.12.21
    - @sap-ux/app-config-writer@0.4.14
    - @sap-ux/cap-config-writer@0.7.8
    - @sap-ux/cards-editor-config-writer@0.4.1
    - @sap-ux/mockserver-config-writer@0.6.1
    - @sap-ux/preview-middleware@0.16.31
    - @sap-ux/system-access@0.5.3

## 0.7.32

_Released: 2024-08-01T12:24:50Z_

### Patch Changes

- Updated dependencies [99b7b5f]
    - @sap-ux/project-access@1.25.8
    - @sap-ux/adp-tooling@0.12.20
    - @sap-ux/app-config-writer@0.4.13
    - @sap-ux/cap-config-writer@0.7.7
    - @sap-ux/cards-editor-config-writer@0.4.1
    - @sap-ux/mockserver-config-writer@0.6.1
    - @sap-ux/preview-middleware@0.16.30
    - @sap-ux/system-access@0.5.3

## 0.7.31

_Released: 2024-08-01T10:59:20Z_

### Patch Changes

- 7ae8207: Add Adaptation Project's OData Service and SAPUI5 Model prompting
- Updated dependencies [7ae8207]
    - @sap-ux/inquirer-common@0.4.3
    - @sap-ux/adp-tooling@0.12.19
    - @sap-ux/preview-middleware@0.16.29
    - @sap-ux/cap-config-writer@0.7.6

## 0.7.30

_Released: 2024-07-31T14:27:15Z_

### Patch Changes

- Updated dependencies [cea098a]
    - @sap-ux/preview-middleware@0.16.28

## 0.7.29

_Released: 2024-07-31T13:34:22Z_

### Patch Changes

- Updated dependencies [ab2e5a0]
    - @sap-ux/preview-middleware@0.16.27

## 0.7.28

_Released: 2024-07-29T15:10:43Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.7.5

## 0.7.27

_Released: 2024-07-29T11:52:46Z_

### Patch Changes

- 2a7d3c4: Add Change Inbound prompting and cli command
- Updated dependencies [2a7d3c4]
    - @sap-ux/adp-tooling@0.12.18
    - @sap-ux/preview-middleware@0.16.26

## 0.7.26

_Released: 2024-07-25T14:56:14Z_

### Patch Changes

- Updated dependencies [42486a5]
    - @sap-ux/preview-middleware@0.16.25

## 0.7.25

_Released: 2024-07-25T12:05:28Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.17
- @sap-ux/app-config-writer@0.4.12
- @sap-ux/preview-middleware@0.16.24
- @sap-ux/system-access@0.5.3
- @sap-ux/cap-config-writer@0.7.4

## 0.7.24

_Released: 2024-07-24T12:41:52Z_

### Patch Changes

- Updated dependencies [ae6a213]
    - @sap-ux/preview-middleware@0.16.23

## 0.7.23

_Released: 2024-07-23T09:01:05Z_

### Patch Changes

- Updated dependencies [d549173]
    - @sap-ux/project-access@1.25.7
    - @sap-ux/adp-tooling@0.12.16
    - @sap-ux/app-config-writer@0.4.11
    - @sap-ux/cap-config-writer@0.7.3
    - @sap-ux/cards-editor-config-writer@0.4.1
    - @sap-ux/mockserver-config-writer@0.6.1
    - @sap-ux/preview-middleware@0.16.22
    - @sap-ux/system-access@0.5.2

## 0.7.22

_Released: 2024-07-22T13:28:51Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.2
- @sap-ux/preview-middleware@0.16.21
- @sap-ux/adp-tooling@0.12.15
- @sap-ux/cap-config-writer@0.7.2

## 0.7.21

_Released: 2024-07-18T16:34:38Z_

### Patch Changes

- Updated dependencies [a9fac04]
    - @sap-ux/project-access@1.25.6
    - @sap-ux/adp-tooling@0.12.14
    - @sap-ux/app-config-writer@0.4.10
    - @sap-ux/cap-config-writer@0.7.1
    - @sap-ux/cards-editor-config-writer@0.4.1
    - @sap-ux/mockserver-config-writer@0.6.1
    - @sap-ux/preview-middleware@0.16.20
    - @sap-ux/system-access@0.5.2

## 0.7.20

_Released: 2024-07-18T14:39:01Z_

### Patch Changes

- 4c06318: Add Adaptation Project's Add Annotations To OData generator prompting
- Updated dependencies [4c06318]
    - @sap-ux/adp-tooling@0.12.13
    - @sap-ux/preview-middleware@0.16.19

## 0.7.19

_Released: 2024-07-18T12:16:27Z_

### Patch Changes

- Updated dependencies [cac5277]
    - @sap-ux/cap-config-writer@0.7.0

## 0.7.18

_Released: 2024-07-18T11:50:01Z_

### Patch Changes

- Updated dependencies [108336f]
    - @sap-ux/inquirer-common@0.4.1
    - @sap-ux/cap-config-writer@0.6.10
    - @sap-ux/adp-tooling@0.12.12
    - @sap-ux/preview-middleware@0.16.18

## 0.7.17

_Released: 2024-07-18T09:34:40Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.11
- @sap-ux/app-config-writer@0.4.9
- @sap-ux/preview-middleware@0.16.17
- @sap-ux/system-access@0.5.2
- @sap-ux/cap-config-writer@0.6.9

## 0.7.16

_Released: 2024-07-18T06:30:32Z_

### Patch Changes

- Updated dependencies [90a8291]
    - @sap-ux/preview-middleware@0.16.16

## 0.7.15

_Released: 2024-07-17T10:08:55Z_

### Patch Changes

- Updated dependencies [421f3ca]
    - @sap-ux/project-access@1.25.5
    - @sap-ux/adp-tooling@0.12.10
    - @sap-ux/app-config-writer@0.4.8
    - @sap-ux/cap-config-writer@0.6.8
    - @sap-ux/cards-editor-config-writer@0.4.1
    - @sap-ux/mockserver-config-writer@0.6.1
    - @sap-ux/preview-middleware@0.16.15
    - @sap-ux/system-access@0.5.1

## 0.7.14

_Released: 2024-07-15T06:35:23Z_

### Patch Changes

- Updated dependencies [e0ddba7]
    - @sap-ux/preview-middleware@0.16.14

## 0.7.13

_Released: 2024-07-12T15:28:30Z_

### Patch Changes

- Updated dependencies [173b5f2]
    - @sap-ux/project-access@1.25.4
    - @sap-ux/adp-tooling@0.12.9
    - @sap-ux/app-config-writer@0.4.7
    - @sap-ux/cap-config-writer@0.6.7
    - @sap-ux/cards-editor-config-writer@0.4.1
    - @sap-ux/mockserver-config-writer@0.6.1
    - @sap-ux/preview-middleware@0.16.13
    - @sap-ux/system-access@0.5.1

## 0.7.12

_Released: 2024-07-12T11:17:30Z_

### Patch Changes

- 9e4ce4d: Remove safeMode from adp-tooling types and change order of ui5.yaml custom configuration
- Updated dependencies [9e4ce4d]
    - @sap-ux/adp-tooling@0.12.8
    - @sap-ux/preview-middleware@0.16.12

## 0.7.11

_Released: 2024-07-12T09:20:42Z_

### Patch Changes

- Updated dependencies [e7b9184]
    - @sap-ux/project-access@1.25.3
    - @sap-ux/adp-tooling@0.12.7
    - @sap-ux/app-config-writer@0.4.6
    - @sap-ux/cap-config-writer@0.6.6
    - @sap-ux/cards-editor-config-writer@0.4.1
    - @sap-ux/mockserver-config-writer@0.6.1
    - @sap-ux/preview-middleware@0.16.11
    - @sap-ux/system-access@0.5.1

## 0.7.10

_Released: 2024-07-12T08:50:08Z_

### Patch Changes

- Updated dependencies [22e4ad8]
    - @sap-ux/adp-tooling@0.12.6
    - @sap-ux/ui5-config@0.23.1
    - @sap-ux/preview-middleware@0.16.10
    - @sap-ux/app-config-writer@0.4.5
    - @sap-ux/cards-editor-config-writer@0.4.1
    - @sap-ux/mockserver-config-writer@0.6.1
    - @sap-ux/project-access@1.25.2
    - @sap-ux/cap-config-writer@0.6.5
    - @sap-ux/system-access@0.5.1

## 0.7.9

_Released: 2024-07-10T14:03:43Z_

### Patch Changes

- Updated dependencies [671242b]
    - @sap-ux/preview-middleware@0.16.9

## 0.7.8

_Released: 2024-07-10T13:25:26Z_

### Patch Changes

- Updated dependencies [cec4a97]
    - @sap-ux/preview-middleware@0.16.8

## 0.7.7

_Released: 2024-07-10T11:59:21Z_

### Patch Changes

- Updated dependencies [0f3cf6b]
    - @sap-ux/project-access@1.25.1
    - @sap-ux/adp-tooling@0.12.5
    - @sap-ux/app-config-writer@0.4.4
    - @sap-ux/cap-config-writer@0.6.4
    - @sap-ux/cards-editor-config-writer@0.4.0
    - @sap-ux/mockserver-config-writer@0.6.0
    - @sap-ux/preview-middleware@0.16.7
    - @sap-ux/system-access@0.5.1

## 0.7.6

_Released: 2024-07-10T09:24:19Z_

### Patch Changes

- Updated dependencies [dbb490a]
    - @sap-ux/preview-middleware@0.16.6

## 0.7.5

_Released: 2024-07-10T08:16:28Z_

### Patch Changes

- 5f074a7: Add toolsId in ui5.yaml for Adaptation Project writers and remove safeMode
- Updated dependencies [5f074a7]
    - @sap-ux/adp-tooling@0.12.4
    - @sap-ux/preview-middleware@0.16.5

## 0.7.4

_Released: 2024-07-09T12:14:56Z_

### Patch Changes

- Updated dependencies [f076dd3]
    - @sap-ux/project-access@1.25.0
    - @sap-ux/adp-tooling@0.12.3
    - @sap-ux/app-config-writer@0.4.3
    - @sap-ux/cap-config-writer@0.6.3
    - @sap-ux/cards-editor-config-writer@0.4.0
    - @sap-ux/mockserver-config-writer@0.6.0
    - @sap-ux/preview-middleware@0.16.4
    - @sap-ux/system-access@0.5.1

## 0.7.3

_Released: 2024-07-09T08:05:42Z_

### Patch Changes

- Updated dependencies [0ae685e]
    - @sap-ux/project-access@1.24.0
    - @sap-ux/adp-tooling@0.12.2
    - @sap-ux/app-config-writer@0.4.2
    - @sap-ux/cap-config-writer@0.6.2
    - @sap-ux/cards-editor-config-writer@0.4.0
    - @sap-ux/mockserver-config-writer@0.6.0
    - @sap-ux/preview-middleware@0.16.3
    - @sap-ux/system-access@0.5.1

## 0.7.2

_Released: 2024-07-08T13:31:31Z_

### Patch Changes

- Updated dependencies [b2d5843]
    - @sap-ux/preview-middleware@0.16.2

## 0.7.1

_Released: 2024-07-05T16:16:30Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.1
- @sap-ux/app-config-writer@0.4.1
- @sap-ux/preview-middleware@0.16.1
- @sap-ux/system-access@0.5.1
- @sap-ux/cap-config-writer@0.6.1

## 0.7.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/adp-tooling@0.12.0
    - @sap-ux/app-config-writer@0.4.0
    - @sap-ux/cap-config-writer@0.6.0
    - @sap-ux/cards-editor-config-writer@0.4.0
    - @sap-ux/inquirer-common@0.4.0
    - @sap-ux/logger@0.6.0
    - @sap-ux/mockserver-config-writer@0.6.0
    - @sap-ux/preview-middleware@0.16.0
    - @sap-ux/project-access@1.23.0
    - @sap-ux/system-access@0.5.0
    - @sap-ux/ui5-config@0.23.0

## 0.6.9

_Released: 2024-07-04T09:14:43Z_

### Patch Changes

- Updated dependencies [8f57ac28]
    - @sap-ux/preview-middleware@0.15.8

## 0.6.8

_Released: 2024-07-03T10:48:46Z_

### Patch Changes

- Updated dependencies [9ea58ad4]
    - @sap-ux/adp-tooling@0.11.13
    - @sap-ux/project-access@1.22.4
    - @sap-ux/preview-middleware@0.15.7
    - @sap-ux/app-config-writer@0.3.84
    - @sap-ux/cap-config-writer@0.5.7
    - @sap-ux/cards-editor-config-writer@0.3.9
    - @sap-ux/mockserver-config-writer@0.5.8
    - @sap-ux/system-access@0.4.7

## 0.6.7

_Released: 2024-07-03T08:02:05Z_

### Patch Changes

- Updated dependencies [fa4c088c]
    - @sap-ux/adp-tooling@0.11.12
    - @sap-ux/preview-middleware@0.15.6

## 0.6.6

_Released: 2024-07-02T14:54:18Z_

### Patch Changes

- Updated dependencies [0e0c2864]
    - @sap-ux/preview-middleware@0.15.5

## 0.6.5

_Released: 2024-07-02T09:14:08Z_

### Patch Changes

- Updated dependencies [73c741ef]
    - @sap-ux/adp-tooling@0.11.11
    - @sap-ux/preview-middleware@0.15.4

## 0.6.4

_Released: 2024-07-02T06:37:55Z_

### Patch Changes

- Updated dependencies [c442d2bc]
    - @sap-ux/adp-tooling@0.11.10
    - @sap-ux/preview-middleware@0.15.3

## 0.6.3

_Released: 2024-07-01T14:53:05Z_

### Patch Changes

- @sap-ux/adp-tooling@0.11.9
- @sap-ux/app-config-writer@0.3.83
- @sap-ux/preview-middleware@0.15.2
- @sap-ux/system-access@0.4.7
- @sap-ux/cap-config-writer@0.5.6

## 0.6.2

_Released: 2024-07-01T13:51:23Z_

### Patch Changes

- @sap-ux/adp-tooling@0.11.8
- @sap-ux/app-config-writer@0.3.82
- @sap-ux/preview-middleware@0.15.1
- @sap-ux/system-access@0.4.6
- @sap-ux/cap-config-writer@0.5.5

## 0.6.1

_Released: 2024-07-01T11:46:28Z_

### Patch Changes

- Updated dependencies [da2704c7]
    - @sap-ux/preview-middleware@0.15.0

## 0.6.0

_Released: 2024-06-28T10:44:19Z_

### Minor Changes

- 6ad68964: New 'add html' command creating html files for local testing

### Patch Changes

- Updated dependencies [6ad68964]
    - @sap-ux/preview-middleware@0.14.0

## 0.5.114

_Released: 2024-06-27T07:14:34Z_

### Patch Changes

- 65bfb244: Add Adaptation Project's Change Data Source generator prompting
- 65bfb244: Added internal functionality to support inquirer prompts
- Updated dependencies [65bfb244]
    - @sap-ux/adp-tooling@0.11.7
    - @sap-ux/inquirer-common@0.3.1
    - @sap-ux/app-config-writer@0.3.81
    - @sap-ux/system-access@0.4.5
    - @sap-ux/cap-config-writer@0.5.4

## 0.5.113

_Released: 2024-06-26T13:30:18Z_

### Patch Changes

- @sap-ux/adp-tooling@0.11.6
- @sap-ux/app-config-writer@0.3.80
- @sap-ux/cards-editor-config-writer@0.3.9
- @sap-ux/mockserver-config-writer@0.5.8
- @sap-ux/project-access@1.22.3
- @sap-ux/cap-config-writer@0.5.3

## 0.5.112

_Released: 2024-06-26T11:28:03Z_

### Patch Changes

- @sap-ux/adp-tooling@0.11.5
- @sap-ux/app-config-writer@0.3.79
- @sap-ux/cap-config-writer@0.5.2

## 0.5.111

_Released: 2024-06-26T10:58:33Z_

### Patch Changes

- @sap-ux/adp-tooling@0.11.4
- @sap-ux/app-config-writer@0.3.78
- @sap-ux/cap-config-writer@0.5.1

## 0.5.110

_Released: 2024-06-26T10:38:49Z_

### Patch Changes

- Updated dependencies [200894d7]
    - @sap-ux/cap-config-writer@0.5.0

## 0.5.109

_Released: 2024-06-25T14:41:22Z_

### Patch Changes

- Updated dependencies [399d2ad8]
    - @sap-ux/project-access@1.22.2
    - @sap-ux/adp-tooling@0.11.3
    - @sap-ux/app-config-writer@0.3.77
    - @sap-ux/cap-config-writer@0.4.1
    - @sap-ux/cards-editor-config-writer@0.3.8
    - @sap-ux/mockserver-config-writer@0.5.7

## 0.5.108

_Released: 2024-06-24T10:57:02Z_

### Patch Changes

- Updated dependencies [04ed040a]
    - @sap-ux/cap-config-writer@0.4.0

## 0.5.107

_Released: 2024-06-21T11:57:44Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.3.7

## 0.5.106

_Released: 2024-06-19T15:33:01Z_

### Patch Changes

- @sap-ux/adp-tooling@0.11.2
- @sap-ux/app-config-writer@0.3.76
- @sap-ux/cap-config-writer@0.3.6

## 0.5.105

_Released: 2024-06-18T15:06:09Z_

### Patch Changes

- Updated dependencies [a140cf8b]
    - @sap-ux/adp-tooling@0.11.1
    - @sap-ux/app-config-writer@0.3.75
    - @sap-ux/cards-editor-config-writer@0.3.7
    - @sap-ux/mockserver-config-writer@0.5.6
    - @sap-ux/project-access@1.22.1
    - @sap-ux/cap-config-writer@0.3.5

## 0.5.104

_Released: 2024-06-17T15:53:52Z_

### Patch Changes

- a06687ce: Added internal functionality to support inquirer prompts

## 0.5.103

_Released: 2024-06-17T14:16:04Z_

### Patch Changes

- 7f8bc980: FIX: prompt user for authentication type if not known when generating an adaptation project
- Updated dependencies [7f8bc980]
    - @sap-ux/adp-tooling@0.11.0

## 0.5.102

_Released: 2024-06-17T13:56:24Z_

### Patch Changes

- Updated dependencies [d1045887]
    - @sap-ux/cap-config-writer@0.3.4

## 0.5.101

_Released: 2024-06-17T12:35:55Z_

### Patch Changes

- @sap-ux/cap-config-writer@0.3.3

## 0.5.100

_Released: 2024-06-14T11:31:19Z_

### Patch Changes

- @sap-ux/adp-tooling@0.10.23

## 0.5.99

_Released: 2024-06-13T16:04:23Z_

### Patch Changes

- Updated dependencies [ad93a484]
    - @sap-ux/project-access@1.22.0
    - @sap-ux/adp-tooling@0.10.22
    - @sap-ux/app-config-writer@0.3.74
    - @sap-ux/cap-config-writer@0.3.2
    - @sap-ux/cards-editor-config-writer@0.3.6
    - @sap-ux/mockserver-config-writer@0.5.5

## 0.5.98

_Released: 2024-06-12T15:20:44Z_

### Patch Changes

- @sap-ux/adp-tooling@0.10.21
- @sap-ux/app-config-writer@0.3.73
- @sap-ux/cards-editor-config-writer@0.3.6
- @sap-ux/mockserver-config-writer@0.5.5
- @sap-ux/project-access@1.21.2
- @sap-ux/cap-config-writer@0.3.1

## 0.5.97

_Released: 2024-06-11T10:45:47Z_

### Patch Changes

- @sap-ux/adp-tooling@0.10.20
- @sap-ux/app-config-writer@0.3.72

## 0.5.96

_Released: 2024-06-10T07:24:32Z_

### Patch Changes

- Updated dependencies [98b5aaee]
    - @sap-ux/adp-tooling@0.10.19

## 0.5.95

_Released: 2024-06-07T14:16:07Z_

### Patch Changes

- Updated dependencies [64a95bd1]
    - @sap-ux/cap-config-writer@0.3.0
    - @sap-ux/adp-tooling@0.10.18
    - @sap-ux/app-config-writer@0.3.71
    - @sap-ux/cards-editor-config-writer@0.3.5
    - @sap-ux/mockserver-config-writer@0.5.4
    - @sap-ux/project-access@1.21.1

## 0.5.94

_Released: 2024-06-06T11:57:02Z_

### Patch Changes

- @sap-ux/adp-tooling@0.10.17
- @sap-ux/app-config-writer@0.3.70

## 0.5.93

_Released: 2024-06-04T12:43:36Z_

### Patch Changes

- Updated dependencies [69b8d6de]
    - @sap-ux/project-access@1.21.0
    - @sap-ux/adp-tooling@0.10.16
    - @sap-ux/app-config-writer@0.3.69
    - @sap-ux/cap-config-writer@0.2.40
    - @sap-ux/cards-editor-config-writer@0.3.4
    - @sap-ux/mockserver-config-writer@0.5.3

## 0.5.92

_Released: 2024-06-04T12:14:54Z_

### Patch Changes

- Updated dependencies [a7d78229]
    - @sap-ux/project-access@1.20.4
    - @sap-ux/adp-tooling@0.10.15
    - @sap-ux/app-config-writer@0.3.68
    - @sap-ux/cap-config-writer@0.2.39
    - @sap-ux/cards-editor-config-writer@0.3.4
    - @sap-ux/mockserver-config-writer@0.5.3

## 0.5.91

_Released: 2024-05-31T13:42:35Z_

### Patch Changes

- @sap-ux/project-access@1.20.3
- @sap-ux/adp-tooling@0.10.14
- @sap-ux/app-config-writer@0.3.67
- @sap-ux/cap-config-writer@0.2.38
- @sap-ux/cards-editor-config-writer@0.3.4
- @sap-ux/mockserver-config-writer@0.5.3

## 0.5.90

_Released: 2024-05-29T14:07:16Z_

### Patch Changes

- Updated dependencies [54c91c6d]
    - @sap-ux/project-access@1.20.2
    - @sap-ux/adp-tooling@0.10.13
    - @sap-ux/app-config-writer@0.3.66
    - @sap-ux/cap-config-writer@0.2.37
    - @sap-ux/cards-editor-config-writer@0.3.4
    - @sap-ux/mockserver-config-writer@0.5.3

## 0.5.89

_Released: 2024-05-29T09:49:51Z_

### Patch Changes

- @sap-ux/adp-tooling@0.10.12
- @sap-ux/app-config-writer@0.3.65

## 0.5.88

_Released: 2024-05-29T09:17:16Z_

### Patch Changes

- @sap-ux/adp-tooling@0.10.11
- @sap-ux/app-config-writer@0.3.64

## 0.5.87

_Released: 2024-05-27T13:04:53Z_

### Patch Changes

- @sap-ux/adp-tooling@0.10.10
- @sap-ux/app-config-writer@0.3.63
- @sap-ux/cards-editor-config-writer@0.3.4
- @sap-ux/mockserver-config-writer@0.5.3
- @sap-ux/project-access@1.20.1
- @sap-ux/cap-config-writer@0.2.36

## 0.5.86

_Released: 2024-05-27T09:27:40Z_

### Patch Changes

- 96de8f25: FIX: prompt user for authentication type if not known when generating an adaptation project
    - @sap-ux/adp-tooling@0.10.9

## 0.5.85

_Released: 2024-05-24T10:00:10Z_

### Patch Changes

- @sap-ux/adp-tooling@0.10.8

## 0.5.84

_Released: 2024-05-22T13:22:39Z_

### Patch Changes

- Updated dependencies [6e3d4da4]
    - @sap-ux/adp-tooling@0.10.7
    - @sap-ux/app-config-writer@0.3.62

## 0.5.83

_Released: 2024-05-21T08:32:40Z_

### Patch Changes

- Updated dependencies [da5d9f0b]
    - @sap-ux/adp-tooling@0.10.6

## 0.5.82

_Released: 2024-05-15T07:25:15Z_

### Patch Changes

- Updated dependencies [c87fcc91]
    - @sap-ux/adp-tooling@0.10.5

## 0.5.81

_Released: 2024-05-14T08:36:35Z_

### Patch Changes

- Updated dependencies [e3d2324c]
    - @sap-ux/project-access@1.20.0
    - @sap-ux/adp-tooling@0.10.4
    - @sap-ux/app-config-writer@0.3.61
    - @sap-ux/cap-config-writer@0.2.35
    - @sap-ux/cards-editor-config-writer@0.3.3
    - @sap-ux/mockserver-config-writer@0.5.2

## 0.5.80

_Released: 2024-05-14T06:33:50Z_

### Patch Changes

- @sap-ux/adp-tooling@0.10.3
- @sap-ux/app-config-writer@0.3.60

## 0.5.79

_Released: 2024-05-14T05:14:21Z_

### Patch Changes

- @sap-ux/adp-tooling@0.10.2
- @sap-ux/app-config-writer@0.3.59

## 0.5.78

_Released: 2024-05-13T14:57:08Z_

### Patch Changes

- Updated dependencies [f361f3b4]
    - @sap-ux/adp-tooling@0.10.1

## 0.5.77

_Released: 2024-05-13T11:37:03Z_

### Patch Changes

- Updated dependencies [9ccbaded]
    - @sap-ux/adp-tooling@0.10.0

## 0.5.76

_Released: 2024-05-10T13:30:56Z_

### Patch Changes

- @sap-ux/adp-tooling@0.9.28
- @sap-ux/app-config-writer@0.3.58

## 0.5.75

_Released: 2024-05-08T23:06:17Z_

### Patch Changes

- @sap-ux/adp-tooling@0.9.27
- @sap-ux/app-config-writer@0.3.57

## 0.5.74

_Released: 2024-05-07T14:01:29Z_

### Patch Changes

- Updated dependencies [4e267684]
    - @sap-ux/adp-tooling@0.9.26
    - @sap-ux/app-config-writer@0.3.56

## 0.5.73

_Released: 2024-05-06T12:14:11Z_

### Patch Changes

- @sap-ux/adp-tooling@0.9.25
- @sap-ux/app-config-writer@0.3.55

## 0.5.72

_Released: 2024-05-03T11:18:51Z_

### Patch Changes

- @sap-ux/adp-tooling@0.9.24
- @sap-ux/app-config-writer@0.3.54

## 0.5.71

_Released: 2024-05-02T14:43:18Z_

### Patch Changes

- @sap-ux/adp-tooling@0.9.23
- @sap-ux/app-config-writer@0.3.53
- @sap-ux/cards-editor-config-writer@0.3.2
- @sap-ux/mockserver-config-writer@0.5.1
- @sap-ux/project-access@1.19.14
- @sap-ux/cap-config-writer@0.2.34

## 0.5.70

_Released: 2024-05-02T10:43:05Z_

### Patch Changes

- Updated dependencies [8db928db]
    - @sap-ux/mockserver-config-writer@0.5.0

## 0.5.69

_Released: 2024-04-26T19:12:20Z_

### Patch Changes

- Updated dependencies [99bca62c]
    - @sap-ux/project-access@1.19.13
    - @sap-ux/adp-tooling@0.9.22
    - @sap-ux/app-config-writer@0.3.52
    - @sap-ux/cap-config-writer@0.2.33
    - @sap-ux/cards-editor-config-writer@0.3.1
    - @sap-ux/mockserver-config-writer@0.4.2

## 0.5.68

_Released: 2024-04-23T22:35:35Z_

### Patch Changes

- Updated dependencies [b7d95fb3]
    - @sap-ux/project-access@1.19.12
    - @sap-ux/adp-tooling@0.9.21
    - @sap-ux/app-config-writer@0.3.51
    - @sap-ux/cap-config-writer@0.2.32
    - @sap-ux/cards-editor-config-writer@0.3.1
    - @sap-ux/mockserver-config-writer@0.4.2

## 0.5.67

_Released: 2024-04-23T12:10:47Z_

### Patch Changes

- Updated dependencies [00cf3025]
    - @sap-ux/adp-tooling@0.9.20

## 0.5.66

_Released: 2024-04-23T07:22:50Z_

### Patch Changes

- Updated dependencies [4389c528]
    - @sap-ux/project-access@1.19.11
    - @sap-ux/adp-tooling@0.9.19
    - @sap-ux/app-config-writer@0.3.50
    - @sap-ux/cap-config-writer@0.2.31
    - @sap-ux/cards-editor-config-writer@0.3.0
    - @sap-ux/mockserver-config-writer@0.4.1

## 0.5.65

_Released: 2024-04-23T06:17:08Z_

### Patch Changes

- @sap-ux/adp-tooling@0.9.18
- @sap-ux/app-config-writer@0.3.49

## 0.5.64

_Released: 2024-04-18T19:21:36Z_

### Patch Changes

- Updated dependencies [7693fcfc]
    - @sap-ux/cards-editor-config-writer@0.3.0

## 0.5.63

_Released: 2024-04-18T11:40:00Z_

### Patch Changes

- fc55fd6b: Component Usages writer produces incorrect content of a change
- Updated dependencies [fc55fd6b]
    - @sap-ux/adp-tooling@0.9.17

## 0.5.62

_Released: 2024-04-18T07:12:06Z_

### Patch Changes

- Updated dependencies [f8e16120]
    - @sap-ux/project-access@1.19.10
    - @sap-ux/adp-tooling@0.9.16
    - @sap-ux/app-config-writer@0.3.48
    - @sap-ux/cap-config-writer@0.2.30
    - @sap-ux/mockserver-config-writer@0.4.1

## 0.5.61

_Released: 2024-04-17T07:44:37Z_

### Patch Changes

- Updated dependencies [ee76e47f]
    - @sap-ux/project-access@1.19.9
    - @sap-ux/adp-tooling@0.9.15
    - @sap-ux/app-config-writer@0.3.47
    - @sap-ux/cap-config-writer@0.2.29
    - @sap-ux/mockserver-config-writer@0.4.1

## 0.5.60

_Released: 2024-04-16T06:40:59Z_

### Patch Changes

- Updated dependencies [6291bc37]
    - @sap-ux/adp-tooling@0.9.14

## 0.5.59

_Released: 2024-04-15T19:27:29Z_

### Patch Changes

- @sap-ux/project-access@1.19.8
- @sap-ux/adp-tooling@0.9.13
- @sap-ux/app-config-writer@0.3.46
- @sap-ux/cap-config-writer@0.2.28
- @sap-ux/mockserver-config-writer@0.4.1

## 0.5.58

_Released: 2024-04-15T16:20:25Z_

### Patch Changes

- Updated dependencies [98496d57]
- Updated dependencies [e3d2e003]
    - @sap-ux/project-access@1.19.7
    - @sap-ux/adp-tooling@0.9.12
    - @sap-ux/app-config-writer@0.3.45
    - @sap-ux/cap-config-writer@0.2.27
    - @sap-ux/mockserver-config-writer@0.4.1

## 0.5.57

_Released: 2024-04-12T08:47:33Z_

### Patch Changes

- @sap-ux/adp-tooling@0.9.11
- @sap-ux/app-config-writer@0.3.44

## 0.5.56

_Released: 2024-04-10T11:03:28Z_

### Patch Changes

- @sap-ux/adp-tooling@0.9.10
- @sap-ux/app-config-writer@0.3.43

## 0.5.55

_Released: 2024-04-10T08:23:35Z_

### Patch Changes

- Updated dependencies [4cbb1639]
    - @sap-ux/adp-tooling@0.9.9

## 0.5.54

_Released: 2024-04-04T14:37:58Z_

### Patch Changes

- Updated dependencies [f0e3263a]
    - @sap-ux/project-access@1.19.6
    - @sap-ux/adp-tooling@0.9.8
    - @sap-ux/app-config-writer@0.3.42
    - @sap-ux/cap-config-writer@0.2.26
    - @sap-ux/mockserver-config-writer@0.4.1

## 0.5.53

_Released: 2024-04-04T13:19:16Z_

### Patch Changes

- @sap-ux/adp-tooling@0.9.7
- @sap-ux/app-config-writer@0.3.41
- @sap-ux/mockserver-config-writer@0.4.1
- @sap-ux/project-access@1.19.5
- @sap-ux/cap-config-writer@0.2.25

## 0.5.52

_Released: 2024-03-27T09:13:31Z_

### Patch Changes

- Updated dependencies [87c942e5]
    - @sap-ux/project-access@1.19.4
    - @sap-ux/adp-tooling@0.9.6
    - @sap-ux/app-config-writer@0.3.40
    - @sap-ux/cap-config-writer@0.2.24
    - @sap-ux/mockserver-config-writer@0.4.0

## 0.5.51

_Released: 2024-03-25T11:18:54Z_

### Patch Changes

- Updated dependencies [89013210]
    - @sap-ux/project-access@1.19.3
    - @sap-ux/adp-tooling@0.9.6
    - @sap-ux/app-config-writer@0.3.39
    - @sap-ux/cap-config-writer@0.2.23
    - @sap-ux/mockserver-config-writer@0.4.0

## 0.5.50

_Released: 2024-03-25T10:22:43Z_

### Patch Changes

- Updated dependencies [6b26a64f]
    - @sap-ux/mockserver-config-writer@0.4.0

## 0.5.49

_Released: 2024-03-22T08:51:54Z_

### Patch Changes

- 61b46bc8: Security upgrade fixes
- Updated dependencies [61b46bc8]
    - @sap-ux/app-config-writer@0.3.38
    - @sap-ux/adp-tooling@0.9.6

## 0.5.48

_Released: 2024-03-21T16:21:01Z_

### Patch Changes

- Updated dependencies [ec509c40]
    - @sap-ux/mockserver-config-writer@0.3.0
    - @sap-ux/adp-tooling@0.9.5
    - @sap-ux/app-config-writer@0.3.37
    - @sap-ux/project-access@1.19.2
    - @sap-ux/cap-config-writer@0.2.22

## 0.5.47

_Released: 2024-03-18T10:40:39Z_

### Patch Changes

- @sap-ux/project-access@1.19.1
- @sap-ux/adp-tooling@0.9.4
- @sap-ux/app-config-writer@0.3.36
- @sap-ux/cap-config-writer@0.2.21
- @sap-ux/mockserver-config-writer@0.2.3

## 0.5.46

_Released: 2024-03-15T14:41:45Z_

### Patch Changes

- Updated dependencies [4b29ddcc]
    - @sap-ux/adp-tooling@0.9.4

## 0.5.45

_Released: 2024-03-13T17:30:13Z_

### Patch Changes

- Updated dependencies [a4f00f7c]
    - @sap-ux/project-access@1.19.0
    - @sap-ux/adp-tooling@0.9.3
    - @sap-ux/app-config-writer@0.3.35
    - @sap-ux/cap-config-writer@0.2.20
    - @sap-ux/mockserver-config-writer@0.2.3

## 0.5.44

_Released: 2024-03-13T08:53:45Z_

### Patch Changes

- Updated dependencies [874187b9]
    - @sap-ux/adp-tooling@0.9.3

## 0.5.43

_Released: 2024-03-12T09:08:05Z_

### Patch Changes

- Updated dependencies [212d54ed]
    - @sap-ux/adp-tooling@0.9.2

## 0.5.42

_Released: 2024-03-11T09:22:39Z_

### Patch Changes

- Updated dependencies [e6da2117]
    - @sap-ux/project-access@1.18.0
    - @sap-ux/adp-tooling@0.9.1
    - @sap-ux/app-config-writer@0.3.34
    - @sap-ux/cap-config-writer@0.2.19
    - @sap-ux/mockserver-config-writer@0.2.3

## 0.5.41

_Released: 2024-03-06T14:41:52Z_

### Patch Changes

- @sap-ux/adp-tooling@0.9.1
- @sap-ux/app-config-writer@0.3.33

## 0.5.40

_Released: 2024-03-06T12:49:42Z_

### Patch Changes

- Updated dependencies [cf842794]
    - @sap-ux/adp-tooling@0.9.0

## 0.5.39

_Released: 2024-03-06T10:34:51Z_

### Patch Changes

- Updated dependencies [c381d32f]
    - @sap-ux/project-access@1.17.6
    - @sap-ux/adp-tooling@0.8.11
    - @sap-ux/app-config-writer@0.3.32
    - @sap-ux/cap-config-writer@0.2.18
    - @sap-ux/mockserver-config-writer@0.2.3

## 0.5.38

_Released: 2024-02-28T11:18:12Z_

### Patch Changes

- Updated dependencies [c6e79ef1]
    - @sap-ux/cap-config-writer@0.2.17

## 0.5.37

_Released: 2024-02-28T11:01:55Z_

### Patch Changes

- @sap-ux/app-config-writer@0.3.31
- @sap-ux/adp-tooling@0.8.11

## 0.5.36

_Released: 2024-02-28T10:41:24Z_

### Patch Changes

- Updated dependencies [33ec9ff9]
    - @sap-ux/project-access@1.17.5
    - @sap-ux/adp-tooling@0.8.10
    - @sap-ux/app-config-writer@0.3.30
    - @sap-ux/cap-config-writer@0.2.16
    - @sap-ux/mockserver-config-writer@0.2.3

## 0.5.35

_Released: 2024-02-27T22:07:50Z_

### Patch Changes

- c15435b6: fix: remove engines pnpm from package.json
- Updated dependencies [c15435b6]
    - @sap-ux/mockserver-config-writer@0.2.3
    - @sap-ux/app-config-writer@0.3.29
    - @sap-ux/project-access@1.17.4
    - @sap-ux/adp-tooling@0.8.10
    - @sap-ux/logger@0.5.1
    - @sap-ux/cap-config-writer@0.2.15

## 0.5.34

_Released: 2024-02-26T14:30:46Z_

### Patch Changes

- Updated dependencies [05953a48]
    - @sap-ux/adp-tooling@0.8.9

## 0.5.33

_Released: 2024-02-23T10:07:52Z_

### Patch Changes

- Updated dependencies [2eda843d]
    - @sap-ux/project-access@1.17.3
    - @sap-ux/adp-tooling@0.8.8
    - @sap-ux/app-config-writer@0.3.28
    - @sap-ux/cap-config-writer@0.2.14
    - @sap-ux/mockserver-config-writer@0.2.2

## 0.5.32

_Released: 2024-02-23T08:01:15Z_

### Patch Changes

- @sap-ux/adp-tooling@0.8.8
- @sap-ux/app-config-writer@0.3.27

## 0.5.31

_Released: 2024-02-21T13:16:24Z_

### Patch Changes

- @sap-ux/adp-tooling@0.8.7
- @sap-ux/app-config-writer@0.3.26

## 0.5.30

_Released: 2024-02-20T12:39:56Z_

### Patch Changes

- @sap-ux/adp-tooling@0.8.6
- @sap-ux/app-config-writer@0.3.25

## 0.5.29

_Released: 2024-02-19T10:29:40Z_

### Patch Changes

- Updated dependencies [76ce5c2f]
    - @sap-ux/project-access@1.17.2
    - @sap-ux/adp-tooling@0.8.5
    - @sap-ux/app-config-writer@0.3.24
    - @sap-ux/cap-config-writer@0.2.13
    - @sap-ux/mockserver-config-writer@0.2.2

## 0.5.28

_Released: 2024-02-15T08:46:21Z_

### Patch Changes

- Updated dependencies [86da13e3]
    - @sap-ux/project-access@1.17.1
    - @sap-ux/adp-tooling@0.8.5
    - @sap-ux/app-config-writer@0.3.23
    - @sap-ux/cap-config-writer@0.2.12
    - @sap-ux/mockserver-config-writer@0.2.2

## 0.5.27

_Released: 2024-02-08T13:37:06Z_

### Patch Changes

- Updated dependencies [2e0b1a6d]
    - @sap-ux/logger@0.5.0
    - @sap-ux/adp-tooling@0.8.5
    - @sap-ux/app-config-writer@0.3.22
    - @sap-ux/project-access@1.17.0

## 0.5.26

_Released: 2024-02-07T14:23:48Z_

### Patch Changes

- Updated dependencies [2bedc697]
    - @sap-ux/adp-tooling@0.8.4

## 0.5.25

_Released: 2024-02-07T11:10:48Z_

### Patch Changes

- Updated dependencies [eb0b7b37]
    - @sap-ux/app-config-writer@0.3.21
    - @sap-ux/mockserver-config-writer@0.2.2
    - @sap-ux/adp-tooling@0.8.3

## 0.5.24

_Released: 2024-02-06T22:32:34Z_

### Patch Changes

- @sap-ux/adp-tooling@0.8.2
- @sap-ux/app-config-writer@0.3.20

## 0.5.23

_Released: 2024-02-06T09:17:39Z_

### Patch Changes

- @sap-ux/adp-tooling@0.8.1
- @sap-ux/app-config-writer@0.3.19

## 0.5.22

_Released: 2024-01-31T16:38:48Z_

### Patch Changes

- Updated dependencies [236146b4]
    - @sap-ux/project-access@1.17.0
    - @sap-ux/adp-tooling@0.8.0
    - @sap-ux/app-config-writer@0.3.18
    - @sap-ux/cap-config-writer@0.2.11
    - @sap-ux/mockserver-config-writer@0.2.1

## 0.5.21

_Released: 2024-01-18T17:29:05Z_

### Patch Changes

- Updated dependencies [e6f454ab]
    - @sap-ux/project-access@1.16.3
    - @sap-ux/adp-tooling@0.8.0
    - @sap-ux/app-config-writer@0.3.17
    - @sap-ux/cap-config-writer@0.2.10
    - @sap-ux/mockserver-config-writer@0.2.1

## 0.5.20

_Released: 2024-01-17T13:38:34Z_

### Patch Changes

- Updated dependencies [349fff1a]
    - @sap-ux/adp-tooling@0.8.0

## 0.5.19

_Released: 2024-01-16T14:33:35Z_

### Patch Changes

- @sap-ux/adp-tooling@0.7.4
- @sap-ux/app-config-writer@0.3.16

## 0.5.18

_Released: 2024-01-16T12:59:00Z_

### Patch Changes

- @sap-ux/adp-tooling@0.7.3
- @sap-ux/app-config-writer@0.3.15

## 0.5.17

_Released: 2023-12-15T15:51:00Z_

### Patch Changes

- Updated dependencies [d5b99a28]
    - @sap-ux/project-access@1.16.2
    - @sap-ux/adp-tooling@0.7.2
    - @sap-ux/app-config-writer@0.3.14
    - @sap-ux/cap-config-writer@0.2.9
    - @sap-ux/mockserver-config-writer@0.2.1

## 0.5.16

_Released: 2023-12-04T16:03:31Z_

### Patch Changes

- Updated dependencies [20a4dbfc]
    - @sap-ux/project-access@1.16.1
    - @sap-ux/adp-tooling@0.7.2
    - @sap-ux/app-config-writer@0.3.13
    - @sap-ux/cap-config-writer@0.2.8
    - @sap-ux/mockserver-config-writer@0.2.1

## 0.5.15

_Released: 2023-11-29T20:16:25Z_

### Patch Changes

- Updated dependencies [5a1eb6ed]
    - @sap-ux/adp-tooling@0.7.2

## 0.5.14

_Released: 2023-11-28T18:07:24Z_

### Patch Changes

- Updated dependencies [f7382bd1]
    - @sap-ux/project-access@1.16.0
    - @sap-ux/adp-tooling@0.7.1
    - @sap-ux/app-config-writer@0.3.12
    - @sap-ux/cap-config-writer@0.2.7
    - @sap-ux/mockserver-config-writer@0.2.1

## 0.5.13

_Released: 2023-11-24T08:39:41Z_

### Patch Changes

- Updated dependencies [de818954]
    - @sap-ux/adp-tooling@0.7.1

## 0.5.12

_Released: 2023-11-22T17:04:27Z_

### Patch Changes

- Updated dependencies [f11f9b2c]
    - @sap-ux/project-access@1.15.5
    - @sap-ux/adp-tooling@0.7.0
    - @sap-ux/app-config-writer@0.3.11
    - @sap-ux/cap-config-writer@0.2.6
    - @sap-ux/mockserver-config-writer@0.2.1

## 0.5.11

_Released: 2023-11-22T08:53:28Z_

### Patch Changes

- Updated dependencies [3f977f21]
    - @sap-ux/adp-tooling@0.7.0
    - @sap-ux/app-config-writer@0.3.10
    - @sap-ux/mockserver-config-writer@0.2.1
    - @sap-ux/project-access@1.15.4
    - @sap-ux/cap-config-writer@0.2.5

## 0.5.10

_Released: 2023-11-21T14:35:03Z_

### Patch Changes

- Updated dependencies [a82759be]
    - @sap-ux/project-access@1.15.3
    - @sap-ux/adp-tooling@0.6.0
    - @sap-ux/app-config-writer@0.3.9
    - @sap-ux/cap-config-writer@0.2.4
    - @sap-ux/mockserver-config-writer@0.2.0

## 0.5.9

_Released: 2023-11-13T15:54:28Z_

### Patch Changes

- Updated dependencies [d7d52155]
    - @sap-ux/project-access@1.15.2
    - @sap-ux/adp-tooling@0.6.0
    - @sap-ux/app-config-writer@0.3.8
    - @sap-ux/cap-config-writer@0.2.3
    - @sap-ux/mockserver-config-writer@0.2.0

## 0.5.8

_Released: 2023-11-13T14:11:36Z_

### Patch Changes

- Updated dependencies [793f846b]
    - @sap-ux/adp-tooling@0.6.0

## 0.5.7

_Released: 2023-11-13T08:06:13Z_

### Patch Changes

- Updated dependencies [286883cb]
    - @sap-ux/app-config-writer@0.3.7
    - @sap-ux/adp-tooling@0.5.5

## 0.5.6

_Released: 2023-11-09T16:10:49Z_

### Patch Changes

- @sap-ux/adp-tooling@0.5.4
- @sap-ux/app-config-writer@0.3.6

## 0.5.5

_Released: 2023-11-08T16:33:21Z_

### Patch Changes

- Updated dependencies [e4821c0f]
    - @sap-ux/project-access@1.15.1
    - @sap-ux/adp-tooling@0.5.3
    - @sap-ux/app-config-writer@0.3.5
    - @sap-ux/cap-config-writer@0.2.2
    - @sap-ux/mockserver-config-writer@0.2.0

## 0.5.4

_Released: 2023-11-07T15:51:52Z_

### Patch Changes

- Updated dependencies [b458bf43]
    - @sap-ux/project-access@1.15.0
    - @sap-ux/adp-tooling@0.5.3
    - @sap-ux/app-config-writer@0.3.4
    - @sap-ux/cap-config-writer@0.2.1
    - @sap-ux/mockserver-config-writer@0.2.0

## 0.5.3

_Released: 2023-10-25T10:10:33Z_

### Patch Changes

- @sap-ux/adp-tooling@0.5.3
- @sap-ux/app-config-writer@0.3.3

## 0.5.2

_Released: 2023-10-20T09:47:31Z_

### Patch Changes

- Updated dependencies [aa2ff95b]
    - @sap-ux/adp-tooling@0.5.2
    - @sap-ux/app-config-writer@0.3.2

## 0.5.1

_Released: 2023-10-19T14:36:06Z_

### Patch Changes

- @sap-ux/adp-tooling@0.5.1
- @sap-ux/app-config-writer@0.3.1

## 0.5.0

_Released: 2023-10-19T12:06:19Z_

### Minor Changes

- 1aa0fc43: Drop NodeJS 16 support, current supported versions NodeJS 18 and 20.

### Patch Changes

- Updated dependencies [1aa0fc43]
    - @sap-ux/mockserver-config-writer@0.2.0
    - @sap-ux/app-config-writer@0.3.0
    - @sap-ux/cap-config-writer@0.2.0
    - @sap-ux/project-access@1.14.0
    - @sap-ux/adp-tooling@0.5.0
    - @sap-ux/logger@0.4.0

## 0.4.37

_Released: 2023-10-18T13:59:49Z_

### Patch Changes

- Updated dependencies [cbcad88d]
    - @sap-ux/app-config-writer@0.2.3
    - @sap-ux/cap-config-writer@0.1.27
    - @sap-ux/mockserver-config-writer@0.1.14
    - @sap-ux/adp-tooling@0.4.5

## 0.4.36

_Released: 2023-10-17T08:28:48Z_

### Patch Changes

- Updated dependencies [4052822f]
    - @sap-ux/logger@0.3.9
    - @sap-ux/adp-tooling@0.4.4
    - @sap-ux/app-config-writer@0.2.2
    - @sap-ux/mockserver-config-writer@0.1.13
    - @sap-ux/project-access@1.13.8
    - @sap-ux/cap-config-writer@0.1.26

## 0.4.35

_Released: 2023-10-16T17:12:59Z_

### Patch Changes

- @sap-ux/adp-tooling@0.4.3
- @sap-ux/app-config-writer@0.2.1

## 0.4.34

_Released: 2023-10-11T16:18:17Z_

### Patch Changes

- Updated dependencies [277a0fb1]
    - @sap-ux/app-config-writer@0.2.0

## 0.4.33

_Released: 2023-10-10T15:31:35Z_

### Patch Changes

- Updated dependencies [52aaddd3]
    - @sap-ux/cap-config-writer@0.1.25

## 0.4.32

_Released: 2023-10-09T17:37:13Z_

### Patch Changes

- @sap-ux/adp-tooling@0.4.2
- @sap-ux/app-config-writer@0.1.23
- @sap-ux/mockserver-config-writer@0.1.12
- @sap-ux/project-access@1.13.7
- @sap-ux/cap-config-writer@0.1.24

## 0.4.31

_Released: 2023-10-09T05:48:20Z_

### Patch Changes

- Updated dependencies [5747ca18]
    - @sap-ux/adp-tooling@0.4.1

## 0.4.30

_Released: 2023-10-02T11:21:02Z_

### Patch Changes

- Updated dependencies [b023f4cb]
    - @sap-ux/adp-tooling@0.4.0

## 0.4.29

_Released: 2023-09-29T05:47:52Z_

### Patch Changes

- Updated dependencies [9d0140fa]
    - @sap-ux/adp-tooling@0.3.4

## 0.4.28

_Released: 2023-09-25T15:52:06Z_

### Patch Changes

- Updated dependencies [4f2d9ed8]
    - @sap-ux/adp-tooling@0.3.3

## 0.4.27

_Released: 2023-09-25T13:57:39Z_

### Patch Changes

- Updated dependencies [b3baa9a1]
    - @sap-ux/adp-tooling@0.3.2

## 0.4.26

_Released: 2023-09-20T15:32:03Z_

### Patch Changes

- @sap-ux/adp-tooling@0.3.1
- @sap-ux/app-config-writer@0.1.22

## 0.4.25

_Released: 2023-09-20T14:21:57Z_

### Patch Changes

- Updated dependencies [ac0adb21]
    - @sap-ux/adp-tooling@0.3.0

## 0.4.24

_Released: 2023-09-20T13:13:51Z_

### Patch Changes

- 63c698a8: chore - fix publishing of modules missed in failed release build
- Updated dependencies [63c698a8]
    - @sap-ux/adp-tooling@0.2.5
    - @sap-ux/app-config-writer@0.1.21
    - @sap-ux/cap-config-writer@0.1.23
    - @sap-ux/logger@0.3.8
    - @sap-ux/mockserver-config-writer@0.1.11
    - @sap-ux/project-access@1.13.6

## 0.4.23

_Released: 2023-09-19T16:14:25Z_

### Patch Changes

- @sap-ux/adp-tooling@0.2.4
- @sap-ux/app-config-writer@0.1.20

## 0.4.22

_Released: 2023-09-19T15:51:30Z_

### Patch Changes

- @sap-ux/adp-tooling@0.2.3
- @sap-ux/app-config-writer@0.1.19
- @sap-ux/mockserver-config-writer@0.1.10
- @sap-ux/project-access@1.13.5
- @sap-ux/cap-config-writer@0.1.22

## 0.4.21

_Released: 2023-09-19T15:06:34Z_

### Patch Changes

- @sap-ux/adp-tooling@0.2.2
- @sap-ux/app-config-writer@0.1.18

## 0.4.20

_Released: 2023-09-19T14:02:55Z_

### Patch Changes

- Updated dependencies [7c8a6946]
    - @sap-ux/cap-config-writer@0.1.21
    - @sap-ux/adp-tooling@0.2.1
    - @sap-ux/app-config-writer@0.1.17
    - @sap-ux/mockserver-config-writer@0.1.9
    - @sap-ux/project-access@1.13.4

## 0.4.19

_Released: 2023-09-18T08:45:35Z_

### Patch Changes

- Updated dependencies [7fd593f0]
    - @sap-ux/project-access@1.13.3
    - @sap-ux/adp-tooling@0.2.0
    - @sap-ux/app-config-writer@0.1.16
    - @sap-ux/cap-config-writer@0.1.20
    - @sap-ux/mockserver-config-writer@0.1.8

## 0.4.18

_Released: 2023-09-12T13:07:12Z_

### Patch Changes

- Updated dependencies [62148b07]
    - @sap-ux/adp-tooling@0.2.0

## 0.4.17

_Released: 2023-09-08T14:35:37Z_

### Patch Changes

- @sap-ux/adp-tooling@0.1.8
- @sap-ux/app-config-writer@0.1.15

## 0.4.16

_Released: 2023-09-01T07:49:28Z_

### Patch Changes

- @sap-ux/adp-tooling@0.1.7
- @sap-ux/app-config-writer@0.1.14

## 0.4.15

_Released: 2023-08-31T09:49:30Z_

### Patch Changes

- Updated dependencies [164d52b5]
    - @sap-ux/project-access@1.13.2
    - @sap-ux/adp-tooling@0.1.6
    - @sap-ux/app-config-writer@0.1.13
    - @sap-ux/cap-config-writer@0.1.19
    - @sap-ux/mockserver-config-writer@0.1.8

## 0.4.14

_Released: 2023-08-25T16:47:26Z_

### Patch Changes

- Updated dependencies [56dc4c59]
    - @sap-ux/project-access@1.13.1
    - @sap-ux/adp-tooling@0.1.6
    - @sap-ux/app-config-writer@0.1.12
    - @sap-ux/cap-config-writer@0.1.18
    - @sap-ux/mockserver-config-writer@0.1.8

## 0.4.13

_Released: 2023-08-24T15:31:47Z_

### Patch Changes

- @sap-ux/adp-tooling@0.1.6
- @sap-ux/app-config-writer@0.1.11

## 0.4.12

_Released: 2023-08-24T14:57:26Z_

### Patch Changes

- Updated dependencies [d13264b3]
    - @sap-ux/project-access@1.13.0
    - @sap-ux/adp-tooling@0.1.5
    - @sap-ux/app-config-writer@0.1.10
    - @sap-ux/cap-config-writer@0.1.17
    - @sap-ux/mockserver-config-writer@0.1.8

## 0.4.11

_Released: 2023-08-16T16:12:40Z_

### Patch Changes

- Updated dependencies [f880ea76]
    - @sap-ux/project-access@1.12.1
    - @sap-ux/adp-tooling@0.1.5
    - @sap-ux/app-config-writer@0.1.9
    - @sap-ux/cap-config-writer@0.1.16
    - @sap-ux/mockserver-config-writer@0.1.8

## 0.4.10

_Released: 2023-08-15T21:07:23Z_

### Patch Changes

- Updated dependencies [6feb0cea]
    - @sap-ux/project-access@1.12.0
    - @sap-ux/adp-tooling@0.1.5
    - @sap-ux/app-config-writer@0.1.8
    - @sap-ux/cap-config-writer@0.1.15
    - @sap-ux/mockserver-config-writer@0.1.8

## 0.4.9

_Released: 2023-08-11T10:26:43Z_

### Patch Changes

- @sap-ux/adp-tooling@0.1.5

## 0.4.8

_Released: 2023-08-11T09:14:46Z_

### Patch Changes

- @sap-ux/adp-tooling@0.1.4
- @sap-ux/app-config-writer@0.1.7
- @sap-ux/mockserver-config-writer@0.1.8
- @sap-ux/project-access@1.11.2
- @sap-ux/cap-config-writer@0.1.14

## 0.4.7

_Released: 2023-08-10T12:54:14Z_

### Patch Changes

- Updated dependencies [24e45780]
    - @sap-ux/app-config-writer@0.1.6
    - @sap-ux/adp-tooling@0.1.3

## 0.4.6

_Released: 2023-08-09T07:11:57Z_

### Patch Changes

- Updated dependencies [88861559]
    - @sap-ux/project-access@1.11.1
    - @sap-ux/adp-tooling@0.1.2
    - @sap-ux/app-config-writer@0.1.5
    - @sap-ux/cap-config-writer@0.1.13
    - @sap-ux/mockserver-config-writer@0.1.7

## 0.4.5

_Released: 2023-08-08T09:21:00Z_

### Patch Changes

- Updated dependencies [a256cd54]
    - @sap-ux/adp-tooling@0.1.2

## 0.4.4

_Released: 2023-08-03T14:07:08Z_

### Patch Changes

- Updated dependencies [4a07fa00]
    - @sap-ux/cap-config-writer@0.1.12

## 0.4.3

_Released: 2023-08-02T13:52:19Z_

### Patch Changes

- Updated dependencies [68ef7224]
    - @sap-ux/adp-tooling@0.1.1

## 0.4.2

_Released: 2023-07-28T15:06:29Z_

### Patch Changes

- Updated dependencies [1c267b37]
    - @sap-ux/project-access@1.11.0
    - @sap-ux/adp-tooling@0.1.0
    - @sap-ux/app-config-writer@0.1.4
    - @sap-ux/cap-config-writer@0.1.11
    - @sap-ux/mockserver-config-writer@0.1.7

## 0.4.1

_Released: 2023-07-25T07:27:48Z_

### Patch Changes

- Updated dependencies [c18f957a]
    - @sap-ux/project-access@1.10.2
    - @sap-ux/adp-tooling@0.1.0
    - @sap-ux/app-config-writer@0.1.3
    - @sap-ux/cap-config-writer@0.1.10
    - @sap-ux/mockserver-config-writer@0.1.7

## 0.4.0

_Released: 2023-07-20T22:24:17Z_

### Minor Changes

- d2fd9a58: New generate adaptation-project sub command

### Patch Changes

- Updated dependencies [d2fd9a58]
    - @sap-ux/adp-tooling@0.1.0
    - @sap-ux/app-config-writer@0.1.2

## 0.3.1

_Released: 2023-07-19T19:28:10Z_

### Patch Changes

- Updated dependencies [95a8daae]
    - @sap-ux/project-access@1.10.1
    - @sap-ux/app-config-writer@0.1.1
    - @sap-ux/cap-config-writer@0.1.9
    - @sap-ux/mockserver-config-writer@0.1.7

## 0.3.0

_Released: 2023-07-19T16:36:08Z_

### Minor Changes

- 804e2a18: Feature added: Inbound config writing

### Patch Changes

- Updated dependencies [804e2a18]
    - @sap-ux/app-config-writer@0.1.0

## 0.2.16

_Released: 2023-07-18T17:23:22Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.30

## 0.2.15

_Released: 2023-07-17T22:41:30Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.29

## 0.2.14

_Released: 2023-07-14T13:06:36Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.28

## 0.2.13

_Released: 2023-07-14T05:10:40Z_

### Patch Changes

- Updated dependencies [ff74ee09]
    - @sap-ux/project-access@1.10.0
    - @sap-ux/app-config-writer@0.0.27
    - @sap-ux/cap-config-writer@0.1.8
    - @sap-ux/mockserver-config-writer@0.1.7

## 0.2.12

_Released: 2023-07-11T16:39:53Z_

### Patch Changes

- Updated dependencies [5ab0638f]
    - @sap-ux/project-access@1.9.1
    - @sap-ux/app-config-writer@0.0.26
    - @sap-ux/cap-config-writer@0.1.7
    - @sap-ux/mockserver-config-writer@0.1.7

## 0.2.11

_Released: 2023-07-11T13:11:34Z_

### Patch Changes

- Updated dependencies [42b1de7b]
    - @sap-ux/project-access@1.9.0
    - @sap-ux/app-config-writer@0.0.25
    - @sap-ux/cap-config-writer@0.1.6
    - @sap-ux/mockserver-config-writer@0.1.7

## 0.2.10

_Released: 2023-06-28T08:45:23Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.24

## 0.2.9

_Released: 2023-06-27T14:58:54Z_

### Patch Changes

- 4ba13898: Chore - update devDeps, fix lint issues, adjust rimraf.
- Updated dependencies [4ba13898]
    - @sap-ux/mockserver-config-writer@0.1.7
    - @sap-ux/app-config-writer@0.0.23
    - @sap-ux/cap-config-writer@0.1.5
    - @sap-ux/project-access@1.8.4
    - @sap-ux/logger@0.3.7

## 0.2.8

_Released: 2023-06-27T07:14:01Z_

### Patch Changes

- Updated dependencies [c1f30abc]
    - @sap-ux/cap-config-writer@0.1.4

## 0.2.7

_Released: 2023-06-26T15:34:40Z_

### Patch Changes

- Updated dependencies [d9355692]
    - @sap-ux/cap-config-writer@0.1.3
    - @sap-ux/app-config-writer@0.0.22
    - @sap-ux/mockserver-config-writer@0.1.6
    - @sap-ux/project-access@1.8.3

## 0.2.6

_Released: 2023-06-21T06:38:48Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.21
- @sap-ux/mockserver-config-writer@0.1.5
- @sap-ux/project-access@1.8.2
- @sap-ux/cap-config-writer@0.1.2

## 0.2.5

_Released: 2023-06-20T21:20:25Z_

### Patch Changes

- Updated dependencies [9b684c29]
    - @sap-ux/cap-config-writer@0.1.1

## 0.2.4

_Released: 2023-06-19T08:09:28Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.20

## 0.2.3

_Released: 2023-06-13T03:37:09Z_

### Patch Changes

- Updated dependencies [44f4a098]
    - @sap-ux/cap-config-writer@0.1.0

## 0.2.2

_Released: 2023-06-12T06:59:29Z_

### Patch Changes

- 25911701: Fix for 'promises must be awaited' sonar issues
- Updated dependencies [25911701]
    - @sap-ux/app-config-writer@0.0.19
    - @sap-ux/logger@0.3.6
    - @sap-ux/mockserver-config-writer@0.1.4
    - @sap-ux/project-access@1.8.1
    - @sap-ux/cap-config-writer@0.0.2

## 0.2.1

_Released: 2023-06-09T06:11:17Z_

### Patch Changes

- e4f9748b: Upgrade vulnerable module fast-xml-parser
- Updated dependencies [e4f9748b]
    - @sap-ux/app-config-writer@0.0.18

## 0.2.0

_Released: 2023-06-07T13:09:23Z_

### Minor Changes

- 61f4ecc7: Add cds-plugin-ui5 to CAP project

### Patch Changes

- Updated dependencies [61f4ecc7]
    - @sap-ux/project-access@1.8.0
    - @sap-ux/cap-config-writer@0.0.1
    - @sap-ux/app-config-writer@0.0.17
    - @sap-ux/mockserver-config-writer@0.1.3

## 0.1.14

_Released: 2023-06-06T13:23:15Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.16

## 0.1.13

_Released: 2023-06-01T08:16:47Z_

### Patch Changes

- Updated dependencies [31207b95]
    - @sap-ux/project-access@1.7.0
    - @sap-ux/app-config-writer@0.0.15
    - @sap-ux/mockserver-config-writer@0.1.3

## 0.1.12

_Released: 2023-05-31T11:36:12Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.14

## 0.1.11

_Released: 2023-05-30T17:03:55Z_

### Patch Changes

- Updated dependencies [71a06864]
    - @sap-ux/project-access@1.6.0
    - @sap-ux/app-config-writer@0.0.13
    - @sap-ux/mockserver-config-writer@0.1.2

## 0.1.10

_Released: 2023-05-29T07:32:41Z_

### Patch Changes

- Updated dependencies [7ed591a8]
    - @sap-ux/project-access@1.5.1
    - @sap-ux/app-config-writer@0.0.12
    - @sap-ux/mockserver-config-writer@0.1.2

## 0.1.9

_Released: 2023-05-19T22:36:46Z_

### Patch Changes

- Updated dependencies [d80f6f34]
    - @sap-ux/project-access@1.5.0
    - @sap-ux/app-config-writer@0.0.11
    - @sap-ux/mockserver-config-writer@0.1.2

## 0.1.8

_Released: 2023-05-16T15:00:27Z_

### Patch Changes

- Updated dependencies [f50c3517]
    - @sap-ux/project-access@1.4.0
    - @sap-ux/app-config-writer@0.0.10
    - @sap-ux/mockserver-config-writer@0.1.2

## 0.1.7

_Released: 2023-05-16T12:35:03Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.9

## 0.1.6

_Released: 2023-05-10T20:24:42Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.8

## 0.1.5

_Released: 2023-04-26T14:34:08Z_

### Patch Changes

- 100248f3: fix(security): upgrade yaml
- Updated dependencies [100248f3]
    - @sap-ux/app-config-writer@0.0.7
    - @sap-ux/mockserver-config-writer@0.1.2
    - @sap-ux/project-access@1.3.1

## 0.1.4

_Released: 2023-04-25T14:46:05Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.6

## 0.1.3

_Released: 2023-04-19T18:02:21Z_

### Patch Changes

- Updated dependencies [3d3d8c64]
    - @sap-ux/app-config-writer@0.0.5

## 0.1.2

_Released: 2023-04-17T14:44:21Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.4

## 0.1.1

_Released: 2023-04-03T13:53:13Z_

### Patch Changes

- @sap-ux/app-config-writer@0.0.3

## 0.1.0

_Released: 2023-03-24T14:54:37Z_

### Minor Changes

- e7614e5: Adds `add smartlinks-config` command to add a smartlinks configuration to a project

### Patch Changes

- Updated dependencies [e7614e5]
- Updated dependencies [e7614e5]
    - @sap-ux/app-config-writer@0.0.2
    - @sap-ux/project-access@1.3.0
    - @sap-ux/mockserver-config-writer@0.1.1

## 0.0.12

_Released: 2023-03-10T15:06:00Z_

### Patch Changes

- Updated dependencies [f8022a8]
    - @sap-ux/project-access@1.2.0
    - @sap-ux/mockserver-config-writer@0.1.0

## 0.0.11

_Released: 2023-03-03T17:33:40Z_

### Patch Changes

- Updated dependencies [8b83e93]
    - @sap-ux/mockserver-config-writer@0.1.0

## 0.0.10

_Released: 2023-02-24T09:50:41Z_

### Patch Changes

- Updated dependencies [8c45841]
    - @sap-ux/project-access@1.1.3
    - @sap-ux/mockserver-config-writer@0.0.6

## 0.0.9

_Released: 2023-02-23T13:56:23Z_

### Patch Changes

- d350038: chore - TypeScript 4.9.4 upgrade
- Updated dependencies [d350038]
    - @sap-ux/logger@0.3.5
    - @sap-ux/mockserver-config-writer@0.0.6
    - @sap-ux/project-access@1.1.2

## 0.0.8

_Released: 2023-02-17T07:56:11Z_

### Patch Changes

- @sap-ux/mockserver-config-writer@0.0.5
- @sap-ux/project-access@1.1.1

## 0.0.7

_Released: 2023-02-15T08:55:18Z_

### Patch Changes

- Updated dependencies [470275c]
    - @sap-ux/project-access@1.1.0
    - @sap-ux/mockserver-config-writer@0.0.4

## 0.0.6

_Released: 2023-02-10T14:09:06Z_

### Patch Changes

- ed04f6f: chore(open-ux-tools) Upgrade Dev Dependencies and fix Audit issues
- Updated dependencies [ed04f6f]
    - @sap-ux/logger@0.3.4
    - @sap-ux/mockserver-config-writer@0.0.4
    - @sap-ux/project-access@1.0.6

## 0.0.5

_Released: 2023-02-03T05:15:28Z_

### Patch Changes

- Updated dependencies [8cc76b5]
    - @sap-ux/project-access@1.0.5
    - @sap-ux/mockserver-config-writer@0.0.3

## 0.0.4

_Released: 2022-12-16T11:48:52Z_

### Patch Changes

- Updated dependencies [c6f4c8c]
    - @sap-ux/logger@0.3.3

## 0.0.3

_Released: 2022-12-15T19:34:30Z_

### Patch Changes

- e1e8225: Do not exit with code 1 to avoid error messages when using module without arguments
- Updated dependencies [e1e8225]
    - @sap-ux/mockserver-config-writer@0.0.3

## 0.0.2

### Patch Changes

- e49be41: Init modules to add, update, remove features
- Updated dependencies [e49be41]
    - @sap-ux/mockserver-config-writer@0.0.2
    - @sap-ux/project-access@1.0.4
