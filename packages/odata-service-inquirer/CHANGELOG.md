# @sap-ux/odata-service-inquirer

## 3.4.2

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.10 → 2.0.11
- @sap-ux/fiori-generator-shared 1.4.12 → 1.4.13
- @sap-ux/telemetry 2.0.24 → 2.0.25
- @sap-ux/inquirer-common 1.1.1 → 1.1.2

## 3.4.1

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.35 → 1.0.36

## 3.4.0

### Minor Changes

#### Features

- Add on-premise ABAP reentrance ticket SSO support in connection validator [[5188269](https://github.com/SAP/open-ux-tools/commit/5188269e97c22a9b864a6f36de5b8d20a0ff7de7)]

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.9 → 2.0.10
- @sap-ux/fiori-generator-shared 1.4.11 → 1.4.12
- @sap-ux/telemetry 2.0.23 → 2.0.24
- @sap-ux/project-access 2.3.10 → 2.3.11
- @sap-ux/inquirer-common 1.1.0 → 1.1.1
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/project-input-validator 1.0.34 → 1.0.35

## 3.3.0

### Minor Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.66 → 1.1.0

## 3.2.44

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.22 → 2.0.23
- @sap-ux/fiori-generator-shared 1.4.10 → 1.4.11
- @sap-ux/inquirer-common 1.0.65 → 1.0.66

## 3.2.43

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/fiori-generator-shared 1.4.9 → 1.4.10
- @sap-ux/inquirer-common 1.0.64 → 1.0.65
- @sap-ux/project-input-validator 1.0.33 → 1.0.34
- @sap-ux/telemetry 2.0.21 → 2.0.22

## 3.2.42

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.2.0
- @sap-ux/fiori-generator-shared 1.4.8 → 1.4.9
- @sap-ux/inquirer-common 1.0.63 → 1.0.64

## 3.2.41

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/project-input-validator 1.0.32 → 1.0.33
- @sap-ux/telemetry 2.0.20 → 2.0.21
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.7 → 1.4.8
- @sap-ux/inquirer-common 1.0.62 → 1.0.63

## 3.2.40

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.6 → 1.4.7
- @sap-ux/inquirer-common 1.0.61 → 1.0.62
- @sap-ux/project-input-validator 1.0.31 → 1.0.32
- @sap-ux/telemetry 2.0.19 → 2.0.20

## 3.2.39

### Patch Changes

#### Release Date

2026-12-03

#### Bug Fixes

- Resolve SonarCloud reliability and security findings — localeCompare sort, ReDoS regex, md5 NOSONAR annotation [[cc81d7f](https://github.com/SAP/open-ux-tools/commit/cc81d7fa306327afb4bcb828bd9ef465ccd91188)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.11 → 2.1.12
- @sap-ux/project-input-validator 1.0.30 → 1.0.31
- @sap-ux/fiori-generator-shared 1.4.5 → 1.4.6
- @sap-ux/inquirer-common 1.0.60 → 1.0.61

## 3.2.38

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/axios-extension 2.1.10 → 2.1.11
- @sap-ux/fiori-generator-shared 1.4.4 → 1.4.5
- @sap-ux/inquirer-common 1.0.59 → 1.0.60
- @sap-ux/nodejs-utils 1.0.16 → 1.0.17
- @sap-ux/telemetry 2.0.18 → 2.0.19

## 3.2.37

### Patch Changes

#### Dependency Updates

- Upgrade fast-xml-parser 5.11.2→5.12.1, qs 6.16.0→6.17.1, @sap/approuter 23.3.0→23.5.0, @langchain/core 1.3.1→1.5.0, @sap-ai-sdk/foundation-models+langchain 2.17.0→2.18.0 [[814f624](https://github.com/SAP/open-ux-tools/commit/814f624adf781f14a9af469d247a732439d92fc5)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.9 → 2.1.10
- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/fiori-generator-shared 1.4.3 → 1.4.4
- @sap-ux/inquirer-common 1.0.58 → 1.0.59
- @sap-ux/project-input-validator 1.0.29 → 1.0.30
- @sap-ux/telemetry 2.0.17 → 2.0.18

## 3.2.36

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.8 → 2.1.9
- @sap-ux/fiori-generator-shared 1.4.2 → 1.4.3
- @sap-ux/inquirer-common 1.0.57 → 1.0.58

## 3.2.35

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.1 → 1.4.2
- @sap-ux/inquirer-common 1.0.56 → 1.0.57
- @sap-ux/nodejs-utils 1.0.15 → 1.0.16
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/telemetry 2.0.16 → 2.0.17
- @sap-ux/store 2.0.8 → 2.0.9
- @sap-ux/axios-extension 2.1.7 → 2.1.8
- @sap-ux/project-input-validator 1.0.28 → 1.0.29

## 3.2.34

### Patch Changes

#### Dependency Updates

- Upgrade axios 1.20.0 → 1.21.1 [[95b4f5a](https://github.com/SAP/open-ux-tools/commit/95b4f5aa4feea8210150d1144693ee36d2f289e3)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.6 → 2.1.7
- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.55 → 1.0.56
- @sap-ux/telemetry 2.0.15 → 2.0.16
- @sap-ux/fiori-generator-shared 1.4.0 → 1.4.1
- @sap-ux/project-access 2.3.4 → 2.3.5
- @sap-ux/nodejs-utils 1.0.14 → 1.0.15
- @sap-ux/project-input-validator 1.0.27 → 1.0.28

## 3.2.33

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.3.0 → 1.4.0
- @sap-ux/inquirer-common 1.0.54 → 1.0.55

## 3.2.32

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.27 → 1.3.0
- @sap-ux/inquirer-common 1.0.53 → 1.0.54

## 3.2.31

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.5 → 2.1.6
- @sap-ux/fiori-generator-shared 1.2.26 → 1.2.27
- @sap-ux/inquirer-common 1.0.52 → 1.0.53

## 3.2.30

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.14 → 2.0.15
- @sap-ux/fiori-generator-shared 1.2.25 → 1.2.26
- @sap-ux/inquirer-common 1.0.51 → 1.0.52
- @sap-ux/project-access 2.3.3 → 2.3.4
- @sap-ux/axios-extension 2.1.5 → 2.1.5
- @sap-ux/project-input-validator 1.0.26 → 1.0.27

## 3.2.29

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Dependency Updates

- Patch dependency updates (Oct 2026) — yaml 2.9.1, xpath 0.0.35, @xml-tools/ast 5.0.6, @xml-tools/parser 1.0.12, @sap-ux/annotation-converter 0.10.23, @sap-devx/feature-toggle-node 2.1.1, folder-hash 4.1.4, @fluentui/react 8.125.8 [[85d5e62](https://github.com/SAP/open-ux-tools/commit/85d5e62bcbc4f65601276277d028d340dc098eab)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.24 → 1.2.25
- @sap-ux/inquirer-common 1.0.50 → 1.0.51
- @sap-ux/nodejs-utils 1.0.13 → 1.0.14
- @sap-ux/project-input-validator 1.0.25 → 1.0.26
- @sap-ux/store 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.4 → 2.1.5
- @sap-ux/telemetry 2.0.13 → 2.0.14
- @sap-ux/project-access 2.3.2 → 2.3.3

## 3.2.28

### Patch Changes

#### Dependency Updates

- Upgrade fast-xml-parser 5.10.1 → 5.11.2 [[ede63f6](https://github.com/SAP/open-ux-tools/commit/ede63f6d7f5958476bc311b6779a711bfeed12ac)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.3 → 2.1.4
- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/nodejs-utils 1.0.12 → 1.0.13
- @sap-ux/fiori-generator-shared 1.2.23 → 1.2.24
- @sap-ux/inquirer-common 1.0.49 → 1.0.50
- @sap-ux/project-input-validator 1.0.24 → 1.0.25
- @sap-ux/telemetry 2.0.12 → 2.0.13

## 3.2.27

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.2 → 2.1.3
- @sap-ux/fiori-generator-shared 1.2.22 → 1.2.23
- @sap-ux/inquirer-common 1.0.48 → 1.0.49
- @sap-ux/nodejs-utils 1.0.11 → 1.0.12
- @sap-ux/telemetry 2.0.11 → 2.0.12

## 3.2.26

### Patch Changes

#### Dependency Updates

- Upgrade axios 1.18.1 → 1.20.0 [[192bae1](https://github.com/SAP/open-ux-tools/commit/192bae152640fb51741f16d77402719d0dde0979)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.1 → 2.1.2
- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/inquirer-common 1.0.47 → 1.0.48
- @sap-ux/telemetry 2.0.10 → 2.0.11
- @sap-ux/fiori-generator-shared 1.2.21 → 1.2.22
- @sap-ux/nodejs-utils 1.0.10 → 1.0.11
- @sap-ux/project-access 2.3.0 → 2.3.1
- @sap-ux/project-input-validator 1.0.23 → 1.0.24

## 3.2.25

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.1
- @sap-ux/fiori-generator-shared 1.2.20 → 1.2.21
- @sap-ux/inquirer-common 1.0.46 → 1.0.47

## 3.2.24

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.19 → 1.2.20
- @sap-ux/inquirer-common 1.0.45 → 1.0.46
- @sap-ux/project-input-validator 1.0.22 → 1.0.23
- @sap-ux/telemetry 2.0.9 → 2.0.10

## 3.2.23

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.18 → 1.2.19
- @sap-ux/inquirer-common 1.0.44 → 1.0.45
- @sap-ux/project-input-validator 1.0.21 → 1.0.22
- @sap-ux/telemetry 2.0.8 → 2.0.9

## 3.2.22

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.20 → 1.0.21

## 3.2.21

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.17 → 1.2.18
- @sap-ux/inquirer-common 1.0.43 → 1.0.44
- @sap-ux/project-input-validator 1.0.19 → 1.0.20
- @sap-ux/telemetry 2.0.7 → 2.0.8

## 3.2.20

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.6 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.16 → 1.2.17
- @sap-ux/inquirer-common 1.0.42 → 1.0.43

## 3.2.19

### Patch Changes

#### Workspace Updates

- @sap-ux/guided-answers-helper 1.0.1 → 1.0.2
- @sap-ux/inquirer-common 1.0.41 → 1.0.42

## 3.2.18

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.10 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.15 → 1.2.16
- @sap-ux/inquirer-common 1.0.40 → 1.0.41

## 3.2.17

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/axios-extension 2.0.10 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.14 → 1.2.15
- @sap-ux/inquirer-common 1.0.39 → 1.0.40
- @sap-ux/project-input-validator 1.0.18 → 1.0.19
- @sap-ux/telemetry 2.0.5 → 2.0.6

## 3.2.16

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.9 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.13 → 1.2.14
- @sap-ux/inquirer-common 1.0.38 → 1.0.39

## 3.2.15

### Patch Changes

#### Workspace Updates

- @sap-ux/nodejs-utils 1.0.9 → 1.0.10
- @sap-ux/telemetry 2.0.4 → 2.0.5
- @sap-ux/fiori-generator-shared 1.2.12 → 1.2.13
- @sap-ux/inquirer-common 1.0.37 → 1.0.38

## 3.2.14

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.3 → 2.0.4
- @sap-ux/fiori-generator-shared 1.2.11 → 1.2.12
- @sap-ux/inquirer-common 1.0.36 → 1.0.37

## 3.2.13

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.6 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.10 → 1.2.11
- @sap-ux/telemetry 2.0.2 → 2.0.3
- @sap-ux/inquirer-common 1.0.35 → 1.0.36

## 3.2.12

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/telemetry 2.0.1 → 2.0.2
- @sap-ux/inquirer-common 1.0.34 → 1.0.35
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.9 → 1.2.10
- @sap-ux/project-input-validator 1.0.17 → 1.0.18

## 3.2.11

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/telemetry 2.0.0 → 2.0.1
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.8 → 1.2.9
- @sap-ux/inquirer-common 1.0.33 → 1.0.34
- @sap-ux/project-input-validator 1.0.16 → 1.0.17

## 3.2.10

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.25 → 2.0.0
- @sap-ux/fiori-generator-shared 1.2.7 → 1.2.8
- @sap-ux/inquirer-common 1.0.32 → 1.0.33

## 3.2.9

### Patch Changes

#### Dependency Updates

- update dependencies [open-ux-odata] [[c0a9e6b](https://github.com/SAP/open-ux-tools/commit/c0a9e6b6f81bf1e24a2712e25dde08d72bd12604)]

#### Workspace Updates

- @sap-ux/axios-extension 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.31 → 1.0.32
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/fiori-generator-shared 1.2.6 → 1.2.7
- @sap-ux/project-input-validator 1.0.15 → 1.0.16
- @sap-ux/telemetry 1.0.24 → 1.0.25

## 3.2.8

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.30 → 1.0.31

## 3.2.7

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.29 → 1.0.30

## 3.2.6

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/telemetry 1.0.23 → 1.0.24
- @sap-ux/inquirer-common 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.0.8 → 2.0.8
- @sap-ux/fiori-generator-shared 1.2.5 → 1.2.6
- @sap-ux/project-input-validator 1.0.14 → 1.0.15

## 3.2.5

### Patch Changes

#### Features

- Add interactive prompting and connection checking for system management commands

    - Added interactive prompts for `add system`, `update system`, and `remove system` commands when flags are not provided
    - Added connection verification for `add system` and `update system` before saving (with `--skip-check` flag to bypass)
    - Added confirmation prompt for `remove system` (with `--force` flag to bypass)
    - All commands now support both flag-based and fully interactive modes
    - Use centralized `isSystemNameInUse` from @sap-ux/store for global system name uniqueness validation
      BUMP: Rebuild bundle with updated @sap-ux/store [[85fde11](https://github.com/SAP/open-ux-tools/commit/85fde118d01675c9b5d68e612e7bb5ef46aacf91)]

#### Workspace Updates

- @sap-ux/store 2.0.5 → 2.0.6
- @sap-ux/fiori-generator-shared 1.2.4 → 1.2.5
- @sap-ux/telemetry 1.0.22 → 1.0.23
- @sap-ux/inquirer-common 1.0.27 → 1.0.28

## 3.2.4

### Patch Changes

#### Dependency Updates

- Upgrade @sap-devx/yeoman-ui-types 1.25.0 → 1.25.1 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/telemetry 1.0.21 → 1.0.22
- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/axios-extension 2.0.7 → 2.0.8
- @sap-ux/fiori-generator-shared 1.2.3 → 1.2.4
- @sap-ux/inquirer-common 1.0.26 → 1.0.27
- @sap-ux/nodejs-utils 1.0.8 → 1.0.9
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/project-input-validator 1.0.13 → 1.0.14

## 3.2.3

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.2 → 1.2.3
- @sap-ux/inquirer-common 1.0.25 → 1.0.26
- @sap-ux/nodejs-utils 1.0.7 → 1.0.8
- @sap-ux/project-input-validator 1.0.12 → 1.0.13
- @sap-ux/store 2.0.4 → 2.0.5
- @sap-ux/telemetry 1.0.20 → 1.0.21

## 3.2.2

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.1 → 1.2.2
- @sap-ux/inquirer-common 1.0.24 → 1.0.25
- @sap-ux/project-input-validator 1.0.11 → 1.0.12
- @sap-ux/telemetry 1.0.19 → 1.0.20

## 3.2.1

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.0 → 1.2.1
- @sap-ux/inquirer-common 1.0.23 → 1.0.24
- @sap-ux/project-input-validator 1.0.10 → 1.0.11
- @sap-ux/telemetry 1.0.18 → 1.0.19

## 3.2.0

### Minor Changes

#### Features

- Add option to create Page Building Block with full layout during app generation [[85b88aa](https://github.com/SAP/open-ux-tools/commit/85b88aa64241d65d7a0618222221281bae2e3e45)]

## 3.1.0

### Minor Changes

#### Release Date

2026-07-16

#### Features

- Add backendSystemFilter option to system selection and filter full-service-URL systems in repo app import; move getFloorplanLabel and floorplan label/description translations to fiori-generator-shared and export tFioriGeneratorShared [[22c974b](https://github.com/SAP/open-ux-tools/commit/22c974bbd38773e62e87aa34b60481ee6a3da62f)]

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.1.0 → 1.2.0
- @sap-ux/inquirer-common 1.0.22 → 1.0.23

## 3.0.25

### Patch Changes

#### Release Date

2026-07-15

#### Bug Fixes

- Enable TreeTable for CAP services with hierarchy annotations [[27a2803](https://github.com/SAP/open-ux-tools/commit/27a280315f2f7eda132778db2caff6fc00301dba)]

## 3.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.20 → 1.1.0
- @sap-ux/inquirer-common 1.0.21 → 1.0.22

## 3.0.23

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.19 → 1.0.20
- @sap-ux/nodejs-utils 1.0.6 → 1.0.7
- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/inquirer-common 1.0.20 → 1.0.21
- @sap-ux/axios-extension 2.0.6 → 2.0.7
- @sap-ux/telemetry 1.0.17 → 1.0.18
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/project-access 2.1.6 → 2.1.6
- @sap-ux/store 2.0.3 → 2.0.4

## 3.0.22

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.16 → 1.0.17
- @sap-ux/fiori-generator-shared 1.0.18 → 1.0.19
- @sap-ux/inquirer-common 1.0.19 → 1.0.20

## 3.0.21

### Patch Changes

#### Dependency Updates

- upgrade axios dependency [[526d59b](https://github.com/SAP/open-ux-tools/commit/526d59b558a653635ab44ab10dbfedccb3c0dc43)]

#### Workspace Updates

- @sap-ux/axios-extension 2.0.5 → 2.0.6
- @sap-ux/inquirer-common 1.0.18 → 1.0.19
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/telemetry 1.0.15 → 1.0.16
- @sap-ux/fiori-generator-shared 1.0.17 → 1.0.18
- @sap-ux/project-access 2.1.5 → 2.1.6
- @sap-ux/nodejs-utils 1.0.5 → 1.0.6
- @sap-ux/project-input-validator 1.0.9 → 1.0.10

## 3.0.20

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.8 → 1.0.9
- @sap-ux/fiori-generator-shared 1.0.16 → 1.0.17
- @sap-ux/axios-extension 2.0.4 → 2.0.5
- @sap-ux/inquirer-common 1.0.17 → 1.0.18
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/nodejs-utils 1.0.4 → 1.0.5
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/telemetry 1.0.14 → 1.0.15
- @sap-ux/logger 1.0.1 → 1.0.2
- @sap-ux/store 2.0.2 → 2.0.3

## 3.0.19

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.13 → 1.0.14
- @sap-ux/fiori-generator-shared 1.0.15 → 1.0.16
- @sap-ux/inquirer-common 1.0.16 → 1.0.17

## 3.0.18

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.12 → 1.0.13
- @sap-ux/fiori-generator-shared 1.0.14 → 1.0.15
- @sap-ux/inquirer-common 1.0.15 → 1.0.16

## 3.0.17

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/axios-extension 2.0.4 → 2.0.4
- @sap-ux/fiori-generator-shared 1.0.13 → 1.0.14
- @sap-ux/inquirer-common 1.0.14 → 1.0.15
- @sap-ux/project-input-validator 1.0.7 → 1.0.8
- @sap-ux/telemetry 1.0.11 → 1.0.12

## 3.0.16

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.3 → 2.0.4
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/store 2.0.1 → 2.0.2
- @sap-ux/inquirer-common 1.0.13 → 1.0.14
- @sap-ux/fiori-generator-shared 1.0.12 → 1.0.13
- @sap-ux/nodejs-utils 1.0.3 → 1.0.4
- @sap-ux/telemetry 1.0.10 → 1.0.11

## 3.0.15

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/axios-extension 2.0.3 → 2.0.3
- @sap-ux/fiori-generator-shared 1.0.11 → 1.0.12
- @sap-ux/inquirer-common 1.0.12 → 1.0.13
- @sap-ux/project-input-validator 1.0.6 → 1.0.7
- @sap-ux/telemetry 1.0.9 → 1.0.10

## 3.0.14

### Patch Changes

#### Release Date

2026-06-23

#### Bug Fixes

- Explicitly set connect type to abap_catalog when no connection path is provided [[e4a8650](https://github.com/SAP/open-ux-tools/commit/e4a8650c64afc42ab965e2820bbb076fb94ce273)]

## 3.0.13

### Patch Changes

#### Release Date

2026-06-22

#### Bug Fixes

- Force URL revalidation and reset connection state on system type change [[0268e8b](https://github.com/SAP/open-ux-tools/commit/0268e8b5c39bd7e040002953803a3f33ed8b211a)]

## 3.0.12

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.11 → 1.0.12

## 3.0.11

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.3
- @sap-ux/inquirer-common@1.0.11
- @sap-ux/fiori-generator-shared@1.0.11

## 3.0.10

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- Updated dependencies [7bfa518]
    - @sap-ux/telemetry@1.0.9
    - @sap-ux/fiori-generator-shared@1.0.10
    - @sap-ux/inquirer-common@1.0.10

## 3.0.9

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- @sap-ux/project-access@2.1.2
- @sap-ux/telemetry@1.0.8
- @sap-ux/inquirer-common@1.0.9
- @sap-ux/axios-extension@2.0.2
- @sap-ux/fiori-generator-shared@1.0.9
- @sap-ux/project-input-validator@1.0.6

## 3.0.8

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.8
    - @sap-ux/inquirer-common@1.0.8
    - @sap-ux/nodejs-utils@1.0.3
    - @sap-ux/telemetry@1.0.7

## 3.0.7

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- Updated dependencies [a328e14]
    - @sap-ux/fiori-generator-shared@1.0.7
    - @sap-ux/inquirer-common@1.0.7

## 3.0.6

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/fiori-generator-shared@1.0.6
    - @sap-ux/inquirer-common@1.0.6
    - @sap-ux/project-input-validator@1.0.5
    - @sap-ux/telemetry@1.0.6

## 3.0.5

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- Updated dependencies [b326a9a]
    - @sap-ux/project-access@2.1.0
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/fiori-generator-shared@1.0.5
    - @sap-ux/inquirer-common@1.0.5
    - @sap-ux/project-input-validator@1.0.4
    - @sap-ux/telemetry@1.0.5

## 3.0.4

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/project-input-validator@1.0.3
    - @sap-ux/fiori-generator-shared@1.0.4
    - @sap-ux/guided-answers-helper@1.0.1
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/inquirer-common@1.0.4
    - @sap-ux/project-access@2.0.3
    - @sap-ux/nodejs-utils@1.0.2
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/telemetry@1.0.4
    - @sap-ux/logger@1.0.1
    - @sap-ux/store@2.0.1

## 3.0.3

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- @sap-ux/project-access@2.0.2
- @sap-ux/telemetry@1.0.3
- @sap-ux/inquirer-common@1.0.3
- @sap-ux/axios-extension@2.0.0
- @sap-ux/fiori-generator-shared@1.0.3
- @sap-ux/project-input-validator@1.0.2

## 3.0.2

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- Updated dependencies [41f327a]
    - @sap-ux/nodejs-utils@1.0.1
    - @sap-ux/telemetry@1.0.2
    - @sap-ux/fiori-generator-shared@1.0.2
    - @sap-ux/inquirer-common@1.0.2

## 3.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/fiori-generator-shared@1.0.1
    - @sap-ux/inquirer-common@1.0.1
    - @sap-ux/project-input-validator@1.0.1
    - @sap-ux/telemetry@1.0.1

## 3.0.0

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
    - @sap-ux/project-input-validator@1.0.0
    - @sap-ux/fiori-generator-shared@1.0.0
    - @sap-ux/guided-answers-helper@1.0.0
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/inquirer-common@1.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/nodejs-utils@1.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/telemetry@1.0.0
    - @sap-ux/logger@1.0.0
    - @sap-ux/store@2.0.0

## 2.23.4

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- Updated dependencies [a1c9cd7]
    - @sap-ux/guided-answers-helper@0.5.1
    - @sap-ux/inquirer-common@0.13.6

## 2.23.3

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- Updated dependencies [ea9cbb1]
    - @sap-ux/nodejs-utils@0.3.2
    - @sap-ux/telemetry@0.7.5
    - @sap-ux/fiori-generator-shared@0.15.6
    - @sap-ux/inquirer-common@0.13.5

## 2.23.2

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- Updated dependencies [c12420a]
    - @sap-ux/store@1.6.1
    - @sap-ux/fiori-generator-shared@0.15.5
    - @sap-ux/telemetry@0.7.4
    - @sap-ux/inquirer-common@0.13.4

## 2.23.1

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/axios-extension@1.26.1
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/fiori-generator-shared@0.15.4
    - @sap-ux/inquirer-common@0.13.3
    - @sap-ux/nodejs-utils@0.3.1
    - @sap-ux/telemetry@0.7.3

## 2.23.0

_Released: 2026-05-25T14:44:33Z_

### Minor Changes

- acb9875: Adds relative path support to CAP and non-CAP target folder prompts

## 2.22.2

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- @sap-ux/project-access@1.38.1
- @sap-ux/telemetry@0.7.2
- @sap-ux/inquirer-common@0.13.2
- @sap-ux/axios-extension@1.26.0
- @sap-ux/fiori-generator-shared@0.15.3
- @sap-ux/project-input-validator@0.7.2

## 2.22.1

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- Updated dependencies [63e6846]
    - @sap-ux/project-access@1.38.0
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/fiori-generator-shared@0.15.2
    - @sap-ux/inquirer-common@0.13.1
    - @sap-ux/project-input-validator@0.7.1
    - @sap-ux/telemetry@0.7.1

## 2.22.0

_Released: 2026-05-15T13:12:06Z_

### Minor Changes

- 2c76f8f: feat(odata-service-inquirer): set showOutputTabLink on service URL, credentials, service selection and CAP project questions so the output tab link appears when validation errors overflow 2 lines

### Patch Changes

- 2c76f8f: chore: upgrade @sap-devx/yeoman-ui-types 1.23.0 → 1.25.0
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
    - @sap-ux/fiori-generator-shared@0.15.1
    - @sap-ux/inquirer-common@0.13.0

## 2.21.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/fiori-generator-shared@0.15.0
    - @sap-ux/guided-answers-helper@0.5.0
    - @sap-ux/inquirer-common@0.12.0
    - @sap-ux/logger@0.9.0
    - @sap-ux/nodejs-utils@0.3.0
    - @sap-ux/project-access@1.37.0
    - @sap-ux/project-input-validator@0.7.0
    - @sap-ux/store@1.6.0
    - @sap-ux/telemetry@0.7.0

## 2.20.25

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.48

## 2.20.24

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/axios-extension@1.25.37
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/fiori-generator-shared@0.14.2
    - @sap-ux/guided-answers-helper@0.4.3
    - @sap-ux/inquirer-common@0.11.47
    - @sap-ux/logger@0.8.6
    - @sap-ux/nodejs-utils@0.2.23
    - @sap-ux/project-access@1.36.5
    - @sap-ux/project-input-validator@0.6.84
    - @sap-ux/store@1.5.14
    - @sap-ux/telemetry@0.6.106

## 2.20.23

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- 21abda3: chore: upgrade fast-xml-parser 5.7.2 → 5.8.0 (fixes fast-xml-builder CVE-2025-47916)
- Updated dependencies [21abda3]
    - @sap-ux/axios-extension@1.25.36
    - @sap-ux/project-access@1.36.4
    - @sap-ux/fiori-generator-shared@0.14.1
    - @sap-ux/inquirer-common@0.11.46
    - @sap-ux/project-input-validator@0.6.83
    - @sap-ux/telemetry@0.6.105

## 2.20.22

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- Updated dependencies [9360ea5]
    - @sap-ux/fiori-generator-shared@0.14.0
    - @sap-ux/inquirer-common@0.11.45

## 2.20.21

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- 678a08e: chore: upgrade axios 1.15.0 → 1.16.0 (CVE-2025-62718, CVE prototype pollution fixes)
- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
    - @sap-ux/axios-extension@1.25.35
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/inquirer-common@0.11.44
    - @sap-ux/telemetry@0.6.104
    - @sap-ux/fiori-generator-shared@0.13.105
    - @sap-ux/nodejs-utils@0.2.22
    - @sap-ux/project-access@1.36.3
    - @sap-ux/project-input-validator@0.6.82

## 2.20.20

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/telemetry@0.6.103
    - @sap-ux/axios-extension@1.25.34
    - @sap-ux/fiori-generator-shared@0.13.104
    - @sap-ux/inquirer-common@0.11.43
    - @sap-ux/project-access@1.36.2
    - @sap-ux/project-input-validator@0.6.81

## 2.20.19

_Released: 2026-04-30T13:10:33Z_

### Patch Changes

- Updated dependencies [a4b90ca]
    - @sap-ux/project-input-validator@0.6.80

## 2.20.18

_Released: 2026-04-29T16:22:20Z_

### Patch Changes

- 8b2c55b: Fix for system selection change incorrectly validated as true

## 2.20.17

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- 3945459: chore: upgrade fast-xml-parser 5.5.9 to 5.7.2 (security fix for XML comment/CDATA injection)
- Updated dependencies [3945459]
- Updated dependencies [3945459]
    - @sap-ux/axios-extension@1.25.33
    - @sap-ux/project-access@1.36.1
    - @sap-ux/fiori-generator-shared@0.13.103
    - @sap-ux/inquirer-common@0.11.42
    - @sap-ux/project-input-validator@0.6.79
    - @sap-ux/telemetry@0.6.102

## 2.20.16

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/project-access@1.36.0
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.102
    - @sap-ux/inquirer-common@0.11.41
    - @sap-ux/project-input-validator@0.6.78
    - @sap-ux/telemetry@0.6.101

## 2.20.15

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- Updated dependencies [03d3ea1]
    - @sap-ux/project-access@1.35.21
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.101
    - @sap-ux/inquirer-common@0.11.40
    - @sap-ux/project-input-validator@0.6.77
    - @sap-ux/telemetry@0.6.100

## 2.20.14

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.100
    - @sap-ux/inquirer-common@0.11.39

## 2.20.13

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.38

## 2.20.12

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- Updated dependencies [67d1f8b]
    - @sap-ux/telemetry@0.6.99
    - @sap-ux/fiori-generator-shared@0.13.99
    - @sap-ux/inquirer-common@0.11.37

## 2.20.11

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/axios-extension@1.25.31
    - @sap-ux/fiori-generator-shared@0.13.98
    - @sap-ux/inquirer-common@0.11.36
    - @sap-ux/nodejs-utils@0.2.21
    - @sap-ux/telemetry@0.6.98

## 2.20.10

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- cc4450c: chore: upgrade axios 1.13.6 → 1.15.0 (security fix GHSA-3p68-rc4w-qgx5, GHSA-fvcv-3m26-pcqx)
- Updated dependencies [cc4450c]
    - @sap-ux/axios-extension@1.25.30
    - @sap-ux/btp-utils@1.1.13
    - @sap-ux/inquirer-common@0.11.35
    - @sap-ux/telemetry@0.6.97
    - @sap-ux/fiori-generator-shared@0.13.97
    - @sap-ux/nodejs-utils@0.2.20
    - @sap-ux/project-access@1.35.20
    - @sap-ux/project-input-validator@0.6.76

## 2.20.9

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
- Updated dependencies [f1e4481]
    - @sap-ux/axios-extension@1.25.29
    - @sap-ux/inquirer-common@0.11.34
    - @sap-ux/logger@0.8.5
    - @sap-ux/fiori-generator-shared@0.13.96
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/nodejs-utils@0.2.19
    - @sap-ux/project-access@1.35.19
    - @sap-ux/store@1.5.13
    - @sap-ux/telemetry@0.6.96
    - @sap-ux/project-input-validator@0.6.75

## 2.20.8

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- Updated dependencies [3291f6c]
    - @sap-ux/project-access@1.35.18
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/fiori-generator-shared@0.13.95
    - @sap-ux/inquirer-common@0.11.33
    - @sap-ux/project-input-validator@0.6.74
    - @sap-ux/telemetry@0.6.95

## 2.20.7

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(odata-service-inquirer): upgrade @sap-devx/yeoman-ui-types 1.22.0 → 1.23.0 (runtime dep); upgrade devDependencies (jest 30, i18next 25)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/fiori-generator-shared@0.13.94
    - @sap-ux/inquirer-common@0.11.32
    - @sap-ux/logger@0.8.4
    - @sap-ux/project-input-validator@0.6.73
    - @sap-ux/store@1.5.12
    - @sap-ux/telemetry@0.6.94
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/nodejs-utils@0.2.19
    - @sap-ux/project-access@1.35.17

## 2.20.6

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- Updated dependencies [e92850e]
    - @sap-ux/telemetry@0.6.93
    - @sap-ux/fiori-generator-shared@0.13.93
    - @sap-ux/inquirer-common@0.11.31

## 2.20.5

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/axios-extension@1.25.27
    - @sap-ux/fiori-generator-shared@0.13.92
    - @sap-ux/inquirer-common@0.11.30
    - @sap-ux/nodejs-utils@0.2.19
    - @sap-ux/telemetry@0.6.92

## 2.20.4

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- Updated dependencies [b66e827]
    - @sap-ux/project-access@1.35.17
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/fiori-generator-shared@0.13.91
    - @sap-ux/inquirer-common@0.11.29
    - @sap-ux/project-input-validator@0.6.72
    - @sap-ux/telemetry@0.6.91

## 2.20.3

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(odata-service-inquirer): upgrade runtime dependencies (axios 1.13.6, fast-xml-parser 5.5.9, i18next 25.8.20)
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/fiori-generator-shared@0.13.90
    - @sap-ux/inquirer-common@0.11.28
    - @sap-ux/logger@0.8.3
    - @sap-ux/nodejs-utils@0.2.18
    - @sap-ux/project-access@1.35.16
    - @sap-ux/project-input-validator@0.6.71
    - @sap-ux/store@1.5.11
    - @sap-ux/telemetry@0.6.90

## 2.20.2

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- Updated dependencies [f384ace]
    - @sap-ux/project-access@1.35.15
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/fiori-generator-shared@0.13.89
    - @sap-ux/inquirer-common@0.11.27
    - @sap-ux/project-input-validator@0.6.70
    - @sap-ux/telemetry@0.6.89

## 2.20.1

_Released: 2026-03-23T18:25:40Z_

### Patch Changes

- Updated dependencies [c0e05ab]
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/fiori-generator-shared@0.13.88

## 2.20.0

_Released: 2026-03-20T16:07:49Z_

### Minor Changes

- 25e5177: support full service url systems in the application generator and generated apps for preview and deployment

### Patch Changes

- @sap-ux/inquirer-common@0.11.26
- @sap-ux/project-access@1.35.14
- @sap-ux/telemetry@0.6.88
- @sap-ux/axios-extension@1.25.24
- @sap-ux/fiori-generator-shared@0.13.88
- @sap-ux/project-input-validator@0.6.69

## 2.19.14

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- Updated dependencies [ae6758f]
    - @sap-ux/fiori-generator-shared@0.13.87
    - @sap-ux/inquirer-common@0.11.25

## 2.19.13

_Released: 2026-03-17T07:55:04Z_

### Patch Changes

- Updated dependencies [a854433]
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/fiori-generator-shared@0.13.86

## 2.19.12

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/axios-extension@1.25.23
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/inquirer-common@0.11.24
    - @sap-ux/project-input-validator@0.6.68
    - @sap-ux/store@1.5.10
    - @sap-ux/nodejs-utils@0.2.17
    - @sap-ux/telemetry@0.6.87

## 2.19.11

_Released: 2026-03-06T14:12:58Z_

### Patch Changes

- 32d028b: Fixes: create an abap service provider when a connect path is specified

## 2.19.10

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.23

## 2.19.9

_Released: 2026-03-05T23:21:37Z_

### Patch Changes

- Updated dependencies [2d21925]
    - @sap-ux/axios-extension@1.25.22
    - @sap-ux/fiori-generator-shared@0.13.85

## 2.19.8

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- Updated dependencies [d834713]
    - @sap-ux/project-access@1.35.13
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/inquirer-common@0.11.22
    - @sap-ux/project-input-validator@0.6.67
    - @sap-ux/telemetry@0.6.86

## 2.19.7

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- 7c06ef0: fix(deps): update dependencies [open-ux-odata]
- Updated dependencies [2917c4c]
- Updated dependencies [7c06ef0]
- Updated dependencies [fdd57de]
    - @sap-ux/telemetry@0.6.85
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/inquirer-common@0.11.21
    - @sap-ux/project-access@1.35.12
    - @sap-ux/fiori-generator-shared@0.13.84
    - @sap-ux/project-input-validator@0.6.66

## 2.19.6

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.20

## 2.19.5

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- f5f9a78: fix(deps): update dependency @sap-devx/yeoman-ui-types to v1.22.0
- Updated dependencies [f5f9a78]
- Updated dependencies [45d4797]
    - @sap-ux/inquirer-common@0.11.19
    - @sap-ux/logger@0.8.2
    - @sap-ux/axios-extension@1.25.20
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/fiori-generator-shared@0.13.83
    - @sap-ux/nodejs-utils@0.2.16
    - @sap-ux/project-access@1.35.11
    - @sap-ux/store@1.5.9
    - @sap-ux/telemetry@0.6.84

## 2.19.4

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- 2302698: fix(deps): update dependency @sap-ux/edmx-parser to v0.10.0
- Updated dependencies [2302698]
- Updated dependencies [96e9b9e]
    - @sap-ux/inquirer-common@0.11.18
    - @sap-ux/axios-extension@1.25.19
    - @sap-ux/fiori-generator-shared@0.13.82

## 2.19.3

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- @sap-ux/project-access@1.35.11
- @sap-ux/telemetry@0.6.83
- @sap-ux/inquirer-common@0.11.17
- @sap-ux/axios-extension@1.25.18
- @sap-ux/fiori-generator-shared@0.13.82
- @sap-ux/project-input-validator@0.6.65

## 2.19.2

_Released: 2026-03-03T08:27:12Z_

### Patch Changes

- Updated dependencies [4af92b5]
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/fiori-generator-shared@0.13.81

## 2.19.1

_Released: 2026-02-27T17:32:57Z_

### Patch Changes

- bda1120: Adds support for connection path option to system selection for authentication

## 2.19.0

_Released: 2026-02-27T16:28:36Z_

### Minor Changes

- 698fd9e: Display an info message when the responsive table is selected.

## 2.18.13

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- ca2566b: Update fast-xml-parser

    Issue: #37278

- Updated dependencies [ca2566b]
    - @sap-ux/axios-extension@1.25.17
    - @sap-ux/project-access@1.35.10
    - @sap-ux/inquirer-common@0.11.16
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/project-input-validator@0.6.64
    - @sap-ux/telemetry@0.6.82

## 2.18.12

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/project-input-validator@0.6.63
    - @sap-ux/fiori-generator-shared@0.13.80
    - @sap-ux/inquirer-common@0.11.15
    - @sap-ux/store@1.5.8
    - @sap-ux/telemetry@0.6.81

## 2.18.11

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- Updated dependencies [c043712]
- Updated dependencies [b96de78]
    - @sap-ux/axios-extension@1.25.16
    - @sap-ux/project-input-validator@0.6.62
    - @sap-ux/project-access@1.35.9
    - @sap-ux/fiori-generator-shared@0.13.79
    - @sap-ux/inquirer-common@0.11.14
    - @sap-ux/telemetry@0.6.80

## 2.18.10

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- Updated dependencies [0ecc5f1]
    - @sap-ux/project-access@1.35.8
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/fiori-generator-shared@0.13.78
    - @sap-ux/inquirer-common@0.11.13
    - @sap-ux/project-input-validator@0.6.61
    - @sap-ux/telemetry@0.6.79

## 2.18.9

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- @sap-ux/project-access@1.35.7
- @sap-ux/telemetry@0.6.78
- @sap-ux/inquirer-common@0.11.12
- @sap-ux/axios-extension@1.25.15
- @sap-ux/fiori-generator-shared@0.13.77
- @sap-ux/project-input-validator@0.6.60

## 2.18.8

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- ff634b0: fix(deps): update dependency @sap-ux/edmx-parser to v0.9.8
- Updated dependencies [ff634b0]
    - @sap-ux/inquirer-common@0.11.11
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/fiori-generator-shared@0.13.76

## 2.18.7

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/fiori-generator-shared@0.13.76
    - @sap-ux/inquirer-common@0.11.10
    - @sap-ux/project-input-validator@0.6.59
    - @sap-ux/store@1.5.7
    - @sap-ux/telemetry@0.6.77

## 2.18.6

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- Updated dependencies [c94cc8e]
- Updated dependencies [bb310dc]
- Updated dependencies [e5bc3ca]
    - @sap-ux/fiori-generator-shared@0.13.75
    - @sap-ux/inquirer-common@0.11.9
    - @sap-ux/nodejs-utils@0.2.16
    - @sap-ux/project-access@1.35.6
    - @sap-ux/telemetry@0.6.76
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/project-input-validator@0.6.58

## 2.18.5

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- d57cc47: Update fast-xml-parser
- Updated dependencies [d57cc47]
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/project-access@1.35.5
    - @sap-ux/inquirer-common@0.11.8
    - @sap-ux/fiori-generator-shared@0.13.74
    - @sap-ux/project-input-validator@0.6.57
    - @sap-ux/telemetry@0.6.75

## 2.18.4

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/axios-extension@1.25.13
    - @sap-ux/fiori-generator-shared@0.13.73
    - @sap-ux/inquirer-common@0.11.7
    - @sap-ux/nodejs-utils@0.2.15
    - @sap-ux/telemetry@0.6.74

## 2.18.3

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- Updated dependencies [bda7356]
    - @sap-ux/axios-extension@1.25.12
    - @sap-ux/fiori-generator-shared@0.13.72
    - @sap-ux/project-access@1.35.4
    - @sap-ux/telemetry@0.6.73
    - @sap-ux/inquirer-common@0.11.6
    - @sap-ux/project-input-validator@0.6.56

## 2.18.2

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- Updated dependencies [9f94937]
    - @sap-ux/store@1.5.6
    - @sap-ux/fiori-generator-shared@0.13.71
    - @sap-ux/telemetry@0.6.72
    - @sap-ux/inquirer-common@0.11.5

## 2.18.1

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- Updated dependencies [346f09c]
    - @sap-ux/project-access@1.35.3
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/fiori-generator-shared@0.13.70
    - @sap-ux/inquirer-common@0.11.4
    - @sap-ux/project-input-validator@0.6.55
    - @sap-ux/telemetry@0.6.71

## 2.18.0

_Released: 2026-02-12T12:53:37Z_

### Minor Changes

- bb5eea0: Fix value helps download in CLI generator.

## 2.17.3

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- Updated dependencies [d2b772d]
    - @sap-ux/project-access@1.35.2
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/fiori-generator-shared@0.13.69
    - @sap-ux/inquirer-common@0.11.3
    - @sap-ux/project-input-validator@0.6.54
    - @sap-ux/telemetry@0.6.70

## 2.17.2

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- 2fc459c: Upgrade axios
- Updated dependencies [2fc459c]
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/inquirer-common@0.11.2
    - @sap-ux/btp-utils@1.1.8
    - @sap-ux/telemetry@0.6.69
    - @sap-ux/fiori-generator-shared@0.13.68
    - @sap-ux/project-access@1.35.1
    - @sap-ux/nodejs-utils@0.2.14
    - @sap-ux/project-input-validator@0.6.53

## 2.17.1

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- 1ad56d1: Fix for previous errors shown as info under services selection prompt
- Updated dependencies [1ad56d1]
    - @sap-ux/inquirer-common@0.11.1

## 2.17.0

_Released: 2026-02-09T11:21:43Z_

### Minor Changes

- a5ecd7f: Moved the minimal set of helper functions needed for getTableCapabilitiesByEntitySet into project-access, added that new capability aggregator, and refactored odata-service-inquirer and inquirer-common to use the new API.

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/inquirer-common@0.11.0
    - @sap-ux/project-access@1.35.0
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/fiori-generator-shared@0.13.67
    - @sap-ux/project-input-validator@0.6.52
    - @sap-ux/telemetry@0.6.68

## 2.16.11

_Released: 2026-02-09T10:08:59Z_

### Patch Changes

- 14e914a: strip path from cloud system URLs during connection validation for reentrance ticket auth type

## 2.16.10

_Released: 2026-02-07T13:20:19Z_

### Patch Changes

- 722266d: fix(deps): update dependency axios-logger to v2.8.1

## 2.16.9

_Released: 2026-02-06T10:18:27Z_

### Patch Changes

- ac865af: Fix for incorrect auth info message shown after auth success

## 2.16.8

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- Updated dependencies [467e6aa]
    - @sap-ux/project-access@1.34.7
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/fiori-generator-shared@0.13.66
    - @sap-ux/project-input-validator@0.6.51
    - @sap-ux/telemetry@0.6.67
    - @sap-ux/inquirer-common@0.10.26

## 2.16.7

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- 9a96150: Unhide value helps download during generation.
- Updated dependencies [38e215e]
    - @sap-ux/store@1.5.5
    - @sap-ux/fiori-generator-shared@0.13.65
    - @sap-ux/telemetry@0.6.66
    - @sap-ux/inquirer-common@0.10.25

## 2.16.6

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- Updated dependencies [83e3b70]
    - @sap-ux/store@1.5.4
    - @sap-ux/fiori-generator-shared@0.13.64
    - @sap-ux/telemetry@0.6.65
    - @sap-ux/inquirer-common@0.10.24

## 2.16.5

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/fiori-generator-shared@0.13.63
    - @sap-ux/inquirer-common@0.10.23
    - @sap-ux/nodejs-utils@0.2.13
    - @sap-ux/project-access@1.34.6
    - @sap-ux/telemetry@0.6.64
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/project-input-validator@0.6.50

## 2.16.4

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- 9f11dd2: chore - address audit issues
- Updated dependencies [9f11dd2]
    - @sap-ux/inquirer-common@0.10.22
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/fiori-generator-shared@0.13.62
    - @sap-ux/nodejs-utils@0.2.12
    - @sap-ux/telemetry@0.6.63

## 2.16.3

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- 89175fe: fix(deps): update dependency fast-xml-parser to v5 [security]
- Updated dependencies [89175fe]
    - @sap-ux/axios-extension@1.25.9
    - @sap-ux/project-access@1.34.5
    - @sap-ux/fiori-generator-shared@0.13.61
    - @sap-ux/inquirer-common@0.10.21
    - @sap-ux/project-input-validator@0.6.49
    - @sap-ux/telemetry@0.6.62

## 2.16.2

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/axios-extension@1.25.8
    - @sap-ux/inquirer-common@0.10.20
    - @sap-ux/logger@0.8.1
    - @sap-ux/fiori-generator-shared@0.13.60
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/nodejs-utils@0.2.11
    - @sap-ux/project-access@1.34.4
    - @sap-ux/store@1.5.3
    - @sap-ux/telemetry@0.6.61
    - @sap-ux/project-input-validator@0.6.48

## 2.16.1

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- Updated dependencies [6d71400]
    - @sap-ux/project-access@1.34.3
    - @sap-ux/inquirer-common@0.10.19
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/fiori-generator-shared@0.13.59
    - @sap-ux/project-input-validator@0.6.47
    - @sap-ux/telemetry@0.6.60

## 2.16.0

_Released: 2026-01-28T15:52:09Z_

### Minor Changes

- 92244b8: Improve entity validation in Generator.

## 2.15.0

_Released: 2026-01-28T12:56:39Z_

### Minor Changes

- 1d3e398: Improve the error message for service input.

## 2.14.19

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- Updated dependencies [be6ea11]
    - @sap-ux/store@1.5.2
    - @sap-ux/fiori-generator-shared@0.13.58
    - @sap-ux/telemetry@0.6.59
    - @sap-ux/inquirer-common@0.10.18

## 2.14.18

_Released: 2026-01-26T09:14:13Z_

### Patch Changes

- Updated dependencies [0492325]
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/fiori-generator-shared@0.13.57

## 2.14.17

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- Updated dependencies [c707af1]
    - @sap-ux/telemetry@0.6.58
    - @sap-ux/fiori-generator-shared@0.13.57
    - @sap-ux/inquirer-common@0.10.17

## 2.14.16

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- d11943d: fix(deps): update dependency i18next to v25.8.0
- Updated dependencies [d11943d]
    - @sap-ux/fiori-generator-shared@0.13.56
    - @sap-ux/inquirer-common@0.10.16
    - @sap-ux/project-input-validator@0.6.46

## 2.14.15

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- Updated dependencies [32f8644]
    - @sap-ux/store@1.5.1
    - @sap-ux/fiori-generator-shared@0.13.55
    - @sap-ux/telemetry@0.6.57
    - @sap-ux/inquirer-common@0.10.15

## 2.14.14

_Released: 2026-01-23T10:10:07Z_

### Patch Changes

- e746e10: Fix for system selection where one service and answers are undefined

## 2.14.13

_Released: 2026-01-22T13:16:27Z_

### Patch Changes

- a90c3e7: restrict input of non origin urls for new systems, adjust validation messages

## 2.14.12

_Released: 2026-01-21T17:53:12Z_

### Patch Changes

- f31a340: Removes `lodash` use.

## 2.14.11

_Released: 2026-01-21T14:01:11Z_

### Patch Changes

- 43a86e2: ServiceFilter mutation should retrigger service choice filtering

## 2.14.10

_Released: 2026-01-20T14:28:12Z_

### Patch Changes

- 33d92e4: Adds new options for system and service selection.

## 2.14.9

_Released: 2026-01-20T11:22:57Z_

### Patch Changes

- 090cdec: Fix for odata version restriction not applied for Abap-on-prem credentials prompts

## 2.14.8

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.14

## 2.14.7

_Released: 2026-01-16T14:56:13Z_

### Patch Changes

- 7597059: add new promp option to hide 'New System' from system selection list

## 2.14.6

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- Updated dependencies [be67fc4]
    - @sap-ux/project-access@1.34.2
    - @sap-ux/telemetry@0.6.56
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.54
    - @sap-ux/project-input-validator@0.6.45
    - @sap-ux/inquirer-common@0.10.13

## 2.14.5

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- Updated dependencies [c9fd939]
    - @sap-ux/store@1.5.0
    - @sap-ux/fiori-generator-shared@0.13.53
    - @sap-ux/telemetry@0.6.55
    - @sap-ux/inquirer-common@0.10.12

## 2.14.4

_Released: 2026-01-16T10:16:49Z_

### Patch Changes

- 4ec10e4: reset stale connection when switching system auth type

## 2.14.3

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- Updated dependencies [55ac9f0]
    - @sap-ux/project-access@1.34.1
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.52
    - @sap-ux/project-input-validator@0.6.44
    - @sap-ux/telemetry@0.6.54
    - @sap-ux/inquirer-common@0.10.11

## 2.14.2

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- Updated dependencies [b132944]
    - @sap-ux/project-access@1.34.0
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.51
    - @sap-ux/project-input-validator@0.6.43
    - @sap-ux/telemetry@0.6.53
    - @sap-ux/inquirer-common@0.10.10

## 2.14.1

_Released: 2026-01-13T18:24:08Z_

### Patch Changes

- 5d2a018: Adds services unavailable info message if with catalog request fails

## 2.14.0

_Released: 2026-01-12T12:01:34Z_

### Minor Changes

- f13d1c2: CAP project selection now searches parent directories and supports autocomplete in CLI

### Patch Changes

- Updated dependencies [f13d1c2]
    - @sap-ux/project-access@1.33.2
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.50
    - @sap-ux/project-input-validator@0.6.42
    - @sap-ux/telemetry@0.6.52
    - @sap-ux/inquirer-common@0.10.9

## 2.13.10

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- e111d0d: fix sonar issues
- Updated dependencies [e111d0d]
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/inquirer-common@0.10.8
    - @sap-ux/project-access@1.33.1
    - @sap-ux/fiori-generator-shared@0.13.49
    - @sap-ux/project-input-validator@0.6.41
    - @sap-ux/telemetry@0.6.51

## 2.13.9

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- 2204ad3: fix(deps): update dependencies @sap-ux/annotation-converter to v0.10.19 and @sap-ux/vocabularies-types to v0.14.5
- Updated dependencies [2204ad3]
    - @sap-ux/axios-extension@1.25.5
    - @sap-ux/inquirer-common@0.10.7
    - @sap-ux/fiori-generator-shared@0.13.48

## 2.13.8

_Released: 2026-01-07T16:03:58Z_

### Patch Changes

- Updated dependencies [4e0f204]
    - @sap-ux/axios-extension@1.25.4
    - @sap-ux/fiori-generator-shared@0.13.48

## 2.13.7

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- Updated dependencies [6382440]
    - @sap-ux/inquirer-common@0.10.6

## 2.13.6

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- Updated dependencies [03598eb]
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/inquirer-common@0.10.5

## 2.13.5

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- Updated dependencies [62bb798]
    - @sap-ux/fiori-generator-shared@0.13.47
    - @sap-ux/inquirer-common@0.10.4

## 2.13.4

_Released: 2025-12-22T17:36:43Z_

### Patch Changes

- Updated dependencies [14a1bc2]
    - @sap-ux/axios-extension@1.25.3
    - @sap-ux/fiori-generator-shared@0.13.46

## 2.13.3

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0
    - @sap-ux/project-access@1.33.0
    - @sap-ux/axios-extension@1.25.2
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/inquirer-common@0.10.3
    - @sap-ux/nodejs-utils@0.2.11
    - @sap-ux/store@1.4.2
    - @sap-ux/telemetry@0.6.50
    - @sap-ux/project-input-validator@0.6.40

## 2.13.2

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/project-input-validator@0.6.39
    - @sap-ux/axios-extension@1.25.1
    - @sap-ux/inquirer-common@0.10.2
    - @sap-ux/project-access@1.32.17
    - @sap-ux/nodejs-utils@0.2.11
    - @sap-ux/telemetry@0.6.49
    - @sap-ux/logger@0.7.3
    - @sap-ux/store@1.4.1
    - @sap-ux/fiori-generator-shared@0.13.45
    - @sap-ux/btp-utils@1.1.6

## 2.13.1

_Released: 2025-12-18T14:44:52Z_

### Patch Changes

- cda79d4: Update telemetry timing test.

## 2.13.0

_Released: 2025-12-18T13:13:52Z_

### Minor Changes

- 691ab27: Prompt user to download value helps for V4 services with associated value helps. Add downloaded value helps as multiple metadata files alongside the service in the generated project.

### Patch Changes

- @sap-ux/inquirer-common@0.10.1

## 2.12.0

_Released: 2025-12-18T08:56:52Z_

### Minor Changes

- 5287327: Updated @sap-ux/annotation-converter to version 0.10.9 and @sap-ux/vocabularies-types to version 0.13.2 across multiple packages. These changes ensure that the latest versions with potential fixes and enhancements are used.

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/axios-extension@1.25.0
    - @sap-ux/inquirer-common@0.10.0
    - @sap-ux/fiori-generator-shared@0.13.44

## 2.11.22

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- ba58398: adds mandatory props to backend systems and migrates existing
- Updated dependencies [ba58398]
    - @sap-ux/store@1.4.0
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/telemetry@0.6.48
    - @sap-ux/inquirer-common@0.9.17

## 2.11.21

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/project-input-validator@0.6.38
    - @sap-ux/fiori-generator-shared@0.13.43
    - @sap-ux/guided-answers-helper@0.4.2
    - @sap-ux/axios-extension@1.24.6
    - @sap-ux/inquirer-common@0.9.16
    - @sap-ux/project-access@1.32.16
    - @sap-ux/nodejs-utils@0.2.10
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/telemetry@0.6.47
    - @sap-ux/logger@0.7.2
    - @sap-ux/store@1.3.5

## 2.11.20

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- Updated dependencies [7217d7d]
    - @sap-ux/project-access@1.32.15
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/fiori-generator-shared@0.13.42
    - @sap-ux/project-input-validator@0.6.37
    - @sap-ux/telemetry@0.6.46
    - @sap-ux/inquirer-common@0.9.15

## 2.11.19

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.14

## 2.11.18

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- Updated dependencies [4bdced0]
    - @sap-ux/project-access@1.32.14
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/fiori-generator-shared@0.13.41
    - @sap-ux/project-input-validator@0.6.36
    - @sap-ux/telemetry@0.6.45
    - @sap-ux/inquirer-common@0.9.13

## 2.11.17

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- Updated dependencies [985223a]
    - @sap-ux/project-access@1.32.13
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/fiori-generator-shared@0.13.40
    - @sap-ux/project-input-validator@0.6.35
    - @sap-ux/telemetry@0.6.44
    - @sap-ux/inquirer-common@0.9.12

## 2.11.16

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues
- Updated dependencies [037a430]
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/nodejs-utils@0.2.9
    - @sap-ux/telemetry@0.6.43
    - @sap-ux/store@1.3.4
    - @sap-ux/fiori-generator-shared@0.13.39
    - @sap-ux/inquirer-common@0.9.11

## 2.11.15

_Released: 2025-12-08T11:51:00Z_

### Patch Changes

- Updated dependencies [f71a139]
    - @sap-ux/axios-extension@1.24.4
    - @sap-ux/fiori-generator-shared@0.13.38

## 2.11.14

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- Updated dependencies [d202c17]
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/inquirer-common@0.9.10

## 2.11.13

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- Updated dependencies [45fe64e]
    - @sap-ux/project-access@1.32.12
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/fiori-generator-shared@0.13.37
    - @sap-ux/project-input-validator@0.6.34
    - @sap-ux/telemetry@0.6.42
    - @sap-ux/inquirer-common@0.9.9

## 2.11.12

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- Updated dependencies [07725fe]
    - @sap-ux/project-access@1.32.11
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/fiori-generator-shared@0.13.36
    - @sap-ux/project-input-validator@0.6.33
    - @sap-ux/telemetry@0.6.41
    - @sap-ux/inquirer-common@0.9.8

## 2.11.11

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/inquirer-common@0.9.7
    - @sap-ux/fiori-generator-shared@0.13.35
    - @sap-ux/project-access@1.32.10
    - @sap-ux/telemetry@0.6.40
    - @sap-ux/project-input-validator@0.6.32

## 2.11.10

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.6

## 2.11.9

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- 597834f: chore - update "@sap-ux/annotation-converter": "0.10.8" and "@sap-ux/vocabularies-types": "0.13.1"
- Updated dependencies [597834f]
    - @sap-ux/inquirer-common@0.9.5

## 2.11.8

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- Updated dependencies [7c09c8e]
- Updated dependencies [1c13c9c]
    - @sap-ux/project-access@1.32.9
    - @sap-ux/axios-extension@1.24.2
    - @sap-ux/fiori-generator-shared@0.13.34
    - @sap-ux/project-input-validator@0.6.31
    - @sap-ux/telemetry@0.6.39
    - @sap-ux/inquirer-common@0.9.4

## 2.11.7

_Released: 2025-11-19T18:58:06Z_

### Patch Changes

- 5eb784b: Fixes auth fail when required catalog is not accessible

## 2.11.6

_Released: 2025-11-18T22:51:59Z_

### Patch Changes

- 1357412: add error handling for store read and writes

## 2.11.5

_Released: 2025-11-12T10:01:42Z_

### Patch Changes

- caff0ca: fix for saving systems

## 2.11.4

_Released: 2025-11-07T14:33:42Z_

### Patch Changes

- 2e75589: Change condition and location of the password store warning

## 2.11.3

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.3

## 2.11.2

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- Updated dependencies [56235f8]
    - @sap-ux/telemetry@0.6.38
    - @sap-ux/fiori-generator-shared@0.13.33
    - @sap-ux/inquirer-common@0.9.2

## 2.11.1

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/project-input-validator@0.6.30
    - @sap-ux/fiori-generator-shared@0.13.32
    - @sap-ux/guided-answers-helper@0.4.1
    - @sap-ux/inquirer-common@0.9.1
    - @sap-ux/project-access@1.32.8
    - @sap-ux/nodejs-utils@0.2.8
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/telemetry@0.6.37
    - @sap-ux/logger@0.7.1
    - @sap-ux/store@1.3.3
    - @sap-ux/axios-extension@1.24.2

## 2.11.0

_Released: 2025-11-03T15:21:45Z_

### Minor Changes

- 10a3b57: Adds a system store warning to password input, add new prompt (default false) whether to store the credentials for new system / existing system on reauth and a relevant breadcrumb.

## 2.10.0

_Released: 2025-11-03T10:50:00Z_

### Minor Changes

- 4ddcff3: Add a message for the Tree table default. Move and export shouldUseAnalyticalTable() for use in other repos.

### Patch Changes

- Updated dependencies [4ddcff3]
    - @sap-ux/inquirer-common@0.9.0

## 2.9.14

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- Updated dependencies [cc65eec]
    - @sap-ux/store@1.3.2
    - @sap-ux/fiori-generator-shared@0.13.31
    - @sap-ux/telemetry@0.6.36
    - @sap-ux/inquirer-common@0.8.10

## 2.9.13

_Released: 2025-10-30T10:09:21Z_

### Patch Changes

- Updated dependencies [3253294]
    - @sap-ux/axios-extension@1.24.1
    - @sap-ux/fiori-generator-shared@0.13.30

## 2.9.12

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- Updated dependencies [ae8dbc6]
    - @sap-ux/store@1.3.1
    - @sap-ux/fiori-generator-shared@0.13.30
    - @sap-ux/telemetry@0.6.35
    - @sap-ux/inquirer-common@0.8.9

## 2.9.11

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- 36b0f19: migrate backend system file from .fioritools to .saptools
- Updated dependencies [36b0f19]
    - @sap-ux/store@1.3.0
    - @sap-ux/fiori-generator-shared@0.13.29
    - @sap-ux/telemetry@0.6.34
    - @sap-ux/inquirer-common@0.8.8

## 2.9.10

_Released: 2025-10-28T13:36:39Z_

### Patch Changes

- Updated dependencies [cdeb18b]
    - @sap-ux/axios-extension@1.24.0
    - @sap-ux/fiori-generator-shared@0.13.28

## 2.9.9

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- Updated dependencies [d895232]
    - @sap-ux/project-access@1.32.7
    - @sap-ux/axios-extension@1.23.1
    - @sap-ux/fiori-generator-shared@0.13.28
    - @sap-ux/project-input-validator@0.6.29
    - @sap-ux/telemetry@0.6.33
    - @sap-ux/inquirer-common@0.8.7

## 2.9.8

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- @sap-ux/axios-extension@1.23.1
- @sap-ux/inquirer-common@0.8.6
- @sap-ux/fiori-generator-shared@0.13.27

## 2.9.7

_Released: 2025-10-22T10:38:40Z_

### Patch Changes

- 1b5d459: Fixes creds prompt shown when sap client invalid (on-prem url/client only)

## 2.9.6

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- Updated dependencies [ea0a942]
    - @sap-ux/project-access@1.32.6
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/project-input-validator@0.6.28
    - @sap-ux/telemetry@0.6.32
    - @sap-ux/inquirer-common@0.8.5

## 2.9.5

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- 06bc541: Check Transformations for Analytical default table.
- Updated dependencies [06bc541]
    - @sap-ux/inquirer-common@0.8.4

## 2.9.4

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- Updated dependencies [c5d7915]
    - @sap-ux/project-access@1.32.5
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/fiori-generator-shared@0.13.26
    - @sap-ux/project-input-validator@0.6.27
    - @sap-ux/telemetry@0.6.31
    - @sap-ux/inquirer-common@0.8.3

## 2.9.3

_Released: 2025-10-20T07:42:46Z_

### Patch Changes

- 7b89529: Fix for existing system url/client validation shown in wrong prompt (abap-on-prem)

## 2.9.2

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- Updated dependencies [f8c596d]
    - @sap-ux/store@1.2.1
    - @sap-ux/fiori-generator-shared@0.13.25
    - @sap-ux/telemetry@0.6.30
    - @sap-ux/inquirer-common@0.8.2

## 2.9.1

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- Updated dependencies [d4dabbd]
    - @sap-ux/fiori-generator-shared@0.13.24
    - @sap-ux/inquirer-common@0.8.1

## 2.9.0

_Released: 2025-10-15T16:45:46Z_

### Minor Changes

- 4053369: Determine the default table type based on the service capabilities. Auto-populate qualifier from RecursiveHierarchy annotation if available.

### Patch Changes

- Updated dependencies [4053369]
    - @sap-ux/inquirer-common@0.8.0

## 2.8.13

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- bacaf93: Connections to Abap cloud will always use re-entrance tickets instead of UAA/OAuth2
- Updated dependencies [bacaf93]
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/store@1.2.0
    - @sap-ux/fiori-generator-shared@0.13.23
    - @sap-ux/telemetry@0.6.29
    - @sap-ux/inquirer-common@0.7.51

## 2.8.12

_Released: 2025-10-13T14:40:48Z_

### Patch Changes

- Updated dependencies [247a5a9]
    - @sap-ux/project-input-validator@0.6.26

## 2.8.11

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.50

## 2.8.10

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- @sap-ux/project-access@1.32.4
- @sap-ux/telemetry@0.6.28
- @sap-ux/axios-extension@1.22.10
- @sap-ux/fiori-generator-shared@0.13.22
- @sap-ux/project-input-validator@0.6.25
- @sap-ux/inquirer-common@0.7.49

## 2.8.9

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- Updated dependencies [b268021]
    - @sap-ux/nodejs-utils@0.2.7
    - @sap-ux/telemetry@0.6.27
    - @sap-ux/fiori-generator-shared@0.13.21
    - @sap-ux/inquirer-common@0.7.48

## 2.8.8

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/project-input-validator@0.6.24
    - @sap-ux/fiori-generator-shared@0.13.20
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/inquirer-common@0.7.47
    - @sap-ux/project-access@1.32.3
    - @sap-ux/nodejs-utils@0.2.6
    - @sap-ux/btp-utils@1.1.4
    - @sap-ux/telemetry@0.6.26
    - @sap-ux/store@1.1.5

## 2.8.7

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- @sap-ux/project-access@1.32.2
- @sap-ux/telemetry@0.6.25
- @sap-ux/axios-extension@1.22.9
- @sap-ux/fiori-generator-shared@0.13.19
- @sap-ux/project-input-validator@0.6.23
- @sap-ux/inquirer-common@0.7.46

## 2.8.6

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/axios-extension@1.22.9
    - @sap-ux/fiori-generator-shared@0.13.18
    - @sap-ux/inquirer-common@0.7.45
    - @sap-ux/nodejs-utils@0.2.5
    - @sap-ux/telemetry@0.6.24

## 2.8.5

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- 9872384: Upgrade axios module
- Updated dependencies [9872384]
    - @sap-ux/axios-extension@1.22.8
    - @sap-ux/inquirer-common@0.7.44
    - @sap-ux/btp-utils@1.1.2
    - @sap-ux/telemetry@0.6.23
    - @sap-ux/fiori-generator-shared@0.13.17
    - @sap-ux/project-access@1.32.1
    - @sap-ux/nodejs-utils@0.2.4
    - @sap-ux/project-input-validator@0.6.22

## 2.8.4

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- Updated dependencies [f9b4afe]
    - @sap-ux/project-access@1.32.0
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/fiori-generator-shared@0.13.16
    - @sap-ux/project-input-validator@0.6.21
    - @sap-ux/telemetry@0.6.22
    - @sap-ux/inquirer-common@0.7.43

## 2.8.3

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- Updated dependencies [c385a76]
    - @sap-ux/project-access@1.31.0
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/fiori-generator-shared@0.13.15
    - @sap-ux/project-input-validator@0.6.20
    - @sap-ux/telemetry@0.6.21
    - @sap-ux/inquirer-common@0.7.42

## 2.8.2

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- @sap-ux/project-access@1.30.14
- @sap-ux/telemetry@0.6.20
- @sap-ux/axios-extension@1.22.7
- @sap-ux/fiori-generator-shared@0.13.14
- @sap-ux/project-input-validator@0.6.19
- @sap-ux/inquirer-common@0.7.41

## 2.8.1

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- Updated dependencies [3c094af]
    - @sap-ux/fiori-generator-shared@0.13.13
    - @sap-ux/inquirer-common@0.7.40

## 2.8.0

_Released: 2025-09-02T13:22:05Z_

### Minor Changes

- 04d2103: Revert the removal of the addition of the service key, and place it behind the feature toggle

### Patch Changes

- @sap-ux/axios-extension@1.22.7
- @sap-ux/inquirer-common@0.7.39
- @sap-ux/fiori-generator-shared@0.13.12

## 2.7.3

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- Updated dependencies [77c1459]
    - @sap-ux/store@1.1.4
    - @sap-ux/telemetry@0.6.19
    - @sap-ux/fiori-generator-shared@0.13.12
    - @sap-ux/inquirer-common@0.7.38

## 2.7.2

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- 4cfebaf: Update axios module
- Updated dependencies [4cfebaf]
    - @sap-ux/axios-extension@1.22.6
    - @sap-ux/inquirer-common@0.7.37
    - @sap-ux/btp-utils@1.1.1
    - @sap-ux/telemetry@0.6.18
    - @sap-ux/fiori-generator-shared@0.13.11
    - @sap-ux/project-access@1.30.13
    - @sap-ux/nodejs-utils@0.2.3
    - @sap-ux/project-input-validator@0.6.18

## 2.7.1

_Released: 2025-08-26T14:19:56Z_

### Patch Changes

- 6e1008e: bugfix: Restrict Page Building Block support to UI5 version 1.136.0 and above for custom app

## 2.7.0

_Released: 2025-08-26T10:18:25Z_

### Minor Changes

- 2d11a6d: Removes support for adding new BTP systems via service keys

## 2.6.1

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- Updated dependencies [c6a0062]
    - @sap-ux/store@1.1.3
    - @sap-ux/telemetry@0.6.17
    - @sap-ux/fiori-generator-shared@0.13.10
    - @sap-ux/inquirer-common@0.7.36

## 2.6.0

_Released: 2025-08-20T09:55:47Z_

### Minor Changes

- 43f94eb: Add support for automatically including a Page Building Block when generating a custom page

## 2.5.33

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- 178dbea: sanitize ignoreCertError (singular) configration option to ignoreCertErrors (plural)
    - @sap-ux/project-access@1.30.12
    - @sap-ux/telemetry@0.6.16
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/fiori-generator-shared@0.13.9
    - @sap-ux/project-input-validator@0.6.17
    - @sap-ux/inquirer-common@0.7.35

## 2.5.32

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/project-access@1.30.11
- @sap-ux/axios-extension@1.22.5
- @sap-ux/fiori-generator-shared@0.13.8
- @sap-ux/project-input-validator@0.6.16
- @sap-ux/telemetry@0.6.15
- @sap-ux/inquirer-common@0.7.34

## 2.5.31

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- Updated dependencies [b6ce4a2]
    - @sap-ux/guided-answers-helper@0.4.0
    - @sap-ux/inquirer-common@0.7.33

## 2.5.30

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- Updated dependencies [18a5ee2]
    - @sap-ux/telemetry@0.6.14
    - @sap-ux/fiori-generator-shared@0.13.7
    - @sap-ux/inquirer-common@0.7.32

## 2.5.29

_Released: 2025-08-01T13:45:39Z_

### Patch Changes

- 9f10a60: Use `ZLOCAL` to determine local packages and multiple minor bug fixes
- Updated dependencies [9f10a60]
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/fiori-generator-shared@0.13.6

## 2.5.28

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- @sap-ux/project-access@1.30.10
- @sap-ux/telemetry@0.6.13
- @sap-ux/axios-extension@1.22.4
- @sap-ux/fiori-generator-shared@0.13.6
- @sap-ux/project-input-validator@0.6.15
- @sap-ux/inquirer-common@0.7.31

## 2.5.27

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- 9fa7f0b: move aggregration entity helpers to inq-common
- Updated dependencies [9fa7f0b]
    - @sap-ux/inquirer-common@0.7.30

## 2.5.26

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- @sap-ux/project-access@1.30.9
- @sap-ux/axios-extension@1.22.4
- @sap-ux/fiori-generator-shared@0.13.5
- @sap-ux/project-input-validator@0.6.14
- @sap-ux/telemetry@0.6.12
- @sap-ux/inquirer-common@0.7.29

## 2.5.25

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- Updated dependencies [4e0bd83]
    - @sap-ux/project-access@1.30.8
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/fiori-generator-shared@0.13.4
    - @sap-ux/project-input-validator@0.6.13
    - @sap-ux/telemetry@0.6.11
    - @sap-ux/inquirer-common@0.7.28

## 2.5.24

_Released: 2025-07-28T21:20:33Z_

### Patch Changes

- 2cae662: fix(deps): update dependency @sap-ux/annotation-converter to v0.10.3

## 2.5.23

_Released: 2025-07-28T08:36:50Z_

### Patch Changes

- ffac61c: Improved performance of v4 catalog service loading
- Updated dependencies [ffac61c]
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/fiori-generator-shared@0.13.3

## 2.5.22

_Released: 2025-07-23T09:52:23Z_

### Patch Changes

- 45bbe6c: set analytical table type when supported by entity

## 2.5.21

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- Updated dependencies [ca44076]
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/inquirer-common@0.7.27

## 2.5.20

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.26

## 2.5.19

_Released: 2025-07-17T13:47:26Z_

### Patch Changes

- Updated dependencies [84a8d56]
    - @sap-ux/nodejs-utils@0.2.2

## 2.5.18

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- Updated dependencies [485ae8d]
    - @sap-ux/guided-answers-helper@0.3.1
    - @sap-ux/inquirer-common@0.7.25

## 2.5.17

_Released: 2025-07-11T15:10:00Z_

### Patch Changes

- Updated dependencies [a1f282f]
    - @sap-ux/project-input-validator@0.6.12

## 2.5.16

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- Updated dependencies [d75db00]
    - @sap-ux/fiori-generator-shared@0.13.2
    - @sap-ux/inquirer-common@0.7.24

## 2.5.15

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- Updated dependencies [58cdce6]
    - @sap-ux/project-access@1.30.7
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/fiori-generator-shared@0.13.1
    - @sap-ux/project-input-validator@0.6.11
    - @sap-ux/telemetry@0.6.10
    - @sap-ux/inquirer-common@0.7.23

## 2.5.14

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- Updated dependencies [58abe82]
    - @sap-ux/fiori-generator-shared@0.13.0
    - @sap-ux/inquirer-common@0.7.22

## 2.5.13

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/project-input-validator@0.6.10
    - @sap-ux/fiori-generator-shared@0.12.16
    - @sap-ux/inquirer-common@0.7.21
    - @sap-ux/store@1.1.2
    - @sap-ux/telemetry@0.6.9

## 2.5.12

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- @sap-ux/project-access@1.30.6
- @sap-ux/telemetry@0.6.8
- @sap-ux/axios-extension@1.22.3
- @sap-ux/fiori-generator-shared@0.12.15
- @sap-ux/project-input-validator@0.6.9
- @sap-ux/inquirer-common@0.7.20

## 2.5.11

_Released: 2025-07-03T13:23:41Z_

### Patch Changes

- a41030c: ensure userdisplayname is assigned to backend system

## 2.5.10

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- Updated dependencies [7a4543e]
    - @sap-ux/project-access@1.30.5
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/fiori-generator-shared@0.12.14
    - @sap-ux/project-input-validator@0.6.8
    - @sap-ux/telemetry@0.6.7
    - @sap-ux/inquirer-common@0.7.19

## 2.5.9

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
    - @sap-ux/project-input-validator@0.6.7
    - @sap-ux/fiori-generator-shared@0.12.13
    - @sap-ux/inquirer-common@0.7.18

## 2.5.8

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- Updated dependencies [f75b89d]
    - @sap-ux/project-access@1.30.4
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/fiori-generator-shared@0.12.12
    - @sap-ux/project-input-validator@0.6.6
    - @sap-ux/telemetry@0.6.6
    - @sap-ux/inquirer-common@0.7.17

## 2.5.7

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- 77b3b22: update fiori gen to fetch credentials only upon system selection
- Updated dependencies [77b3b22]
    - @sap-ux/store@1.1.1
    - @sap-ux/telemetry@0.6.5
    - @sap-ux/fiori-generator-shared@0.12.11
    - @sap-ux/inquirer-common@0.7.16

## 2.5.6

_Released: 2025-06-25T10:51:12Z_

### Patch Changes

- Updated dependencies [83109eb]
    - @sap-ux/project-input-validator@0.6.5

## 2.5.5

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- Updated dependencies [4fef16a]
    - @sap-ux/fiori-generator-shared@0.12.10
    - @sap-ux/inquirer-common@0.7.15

## 2.5.4

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- Updated dependencies [f9ea9e3]
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/project-access@1.30.3
    - @sap-ux/fiori-generator-shared@0.12.9
    - @sap-ux/project-input-validator@0.6.4
    - @sap-ux/telemetry@0.6.4
    - @sap-ux/inquirer-common@0.7.14

## 2.5.3

_Released: 2025-06-23T22:19:01Z_

### Patch Changes

- Updated dependencies [14214a3]
    - @sap-ux/axios-extension@1.22.2

## 2.5.2

_Released: 2025-06-19T10:31:56Z_

### Patch Changes

- Updated dependencies [a9f1808]
    - @sap-ux/axios-extension@1.22.1

## 2.5.1

_Released: 2025-06-19T04:44:24Z_

### Patch Changes

- Updated dependencies [aaf0c14]
    - @sap-ux/axios-extension@1.22.0

## 2.5.0

_Released: 2025-06-18T12:01:34Z_

### Minor Changes

- 45e1035: Add support for parameterised main entities across FE writer and OData service inquirer

## 2.4.23

_Released: 2025-06-17T13:40:19Z_

### Patch Changes

- Updated dependencies [c9f79c1]
    - @sap-ux/project-input-validator@0.6.3

## 2.4.22

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- Updated dependencies [163522f]
    - @sap-ux/fiori-generator-shared@0.12.8
    - @sap-ux/inquirer-common@0.7.13

## 2.4.21

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- Updated dependencies [20cc54f]
    - @sap-ux/inquirer-common@0.7.12

## 2.4.20

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.11

## 2.4.19

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- Updated dependencies [bf752f3]
    - @sap-ux/inquirer-common@0.7.10

## 2.4.18

_Released: 2025-06-11T12:23:45Z_

### Patch Changes

- Updated dependencies [b45093b]
    - @sap-ux/axios-extension@1.21.4

## 2.4.17

_Released: 2025-06-10T17:08:16Z_

### Patch Changes

- Updated dependencies [4303f99]
    - @sap-ux/axios-extension@1.21.3

## 2.4.16

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- 4e6c22e: adds support for external param abapCSN
- Updated dependencies [4e6c22e]
    - @sap-ux/fiori-generator-shared@0.12.7
    - @sap-ux/inquirer-common@0.7.9

## 2.4.15

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- d6943aa: Adds GA link to deploy.
- Updated dependencies [d6943aa]
    - @sap-ux/inquirer-common@0.7.8
    - @sap-ux/nodejs-utils@0.2.1

## 2.4.14

_Released: 2025-06-05T16:14:06Z_

### Patch Changes

- 18c7e5d: Adds support for cert bypassing and cert error GA link generation

## 2.4.13

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- Updated dependencies [95a816d]
    - @sap-ux/fiori-generator-shared@0.12.6
    - @sap-ux/inquirer-common@0.7.7

## 2.4.12

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- Updated dependencies [15ec5c4]
    - @sap-ux/fiori-generator-shared@0.12.5
    - @sap-ux/inquirer-common@0.7.6

## 2.4.11

_Released: 2025-06-04T10:59:54Z_

### Patch Changes

- Updated dependencies [61d4060]
    - @sap-ux/axios-extension@1.21.2

## 2.4.10

_Released: 2025-05-30T15:02:23Z_

### Patch Changes

- 944a0cd: Adds node TLS setting warning to credentials prompt

## 2.4.9

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- Updated dependencies [91726b0]
    - @sap-ux/fiori-generator-shared@0.12.4
    - @sap-ux/inquirer-common@0.7.5

## 2.4.8

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- @sap-ux/project-access@1.30.2
- @sap-ux/telemetry@0.6.3
- @sap-ux/axios-extension@1.21.1
- @sap-ux/fiori-generator-shared@0.12.3
- @sap-ux/project-input-validator@0.6.2
- @sap-ux/inquirer-common@0.7.4

## 2.4.7

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- Updated dependencies [ac55cca]
    - @sap-ux/fiori-generator-shared@0.12.2
    - @sap-ux/telemetry@0.6.2
    - @sap-ux/inquirer-common@0.7.3

## 2.4.6

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- b3fe5b8: Adds support for bypassing cert errors in limited situations
- Updated dependencies [b3fe5b8]
    - @sap-ux/inquirer-common@0.7.2

## 2.4.5

_Released: 2025-05-27T12:59:01Z_

### Patch Changes

- 2b9e7af: fix(deps): update dependency @sap-ux/edmx-parser to v0.9.1

## 2.4.4

_Released: 2025-05-23T13:35:39Z_

### Patch Changes

- Updated dependencies [2224d63]
    - @sap-ux/axios-extension@1.21.1

## 2.4.3

_Released: 2025-05-21T14:23:57Z_

### Patch Changes

- d1b5ab7: adds new service filter prompt option

## 2.4.2

_Released: 2025-05-20T15:02:49Z_

### Patch Changes

- 6cc19b7: Fix for drive letter casing mismatch when selecting CAP projects on Windows

## 2.4.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- Updated dependencies [66b88e1]
    - @sap-ux/inquirer-common@0.7.1
    - @sap-ux/project-access@1.30.1
    - @sap-ux/telemetry@0.6.1
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/fiori-generator-shared@0.12.1
    - @sap-ux/project-input-validator@0.6.1

## 2.4.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/project-input-validator@0.6.0
    - @sap-ux/fiori-generator-shared@0.12.0
    - @sap-ux/guided-answers-helper@0.3.0
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/inquirer-common@0.7.0
    - @sap-ux/project-access@1.30.0
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/telemetry@0.6.0
    - @sap-ux/logger@0.7.0
    - @sap-ux/store@1.1.0

## 2.3.15

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- @sap-ux/axios-extension@1.20.3
- @sap-ux/inquirer-common@0.6.43

## 2.3.14

_Released: 2025-05-08T10:12:31Z_

### Patch Changes

- Updated dependencies [6cb23c8]
    - @sap-ux/project-input-validator@0.5.6

## 2.3.13

_Released: 2025-05-07T16:24:47Z_

### Patch Changes

- f2aca4a: Fix, adds `ignoreCertError` to prompt state

## 2.3.12

_Released: 2025-05-07T15:17:23Z_

### Patch Changes

- f1608ab: Fixes for `ignoreCertErrors` not set

## 2.3.11

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- Updated dependencies [ea0e2c0]
    - @sap-ux/project-access@1.29.22
    - @sap-ux/axios-extension@1.20.2
    - @sap-ux/fiori-generator-shared@0.11.3
    - @sap-ux/project-input-validator@0.5.5
    - @sap-ux/telemetry@0.5.78
    - @sap-ux/inquirer-common@0.6.42

## 2.3.10

_Released: 2025-05-02T10:00:21Z_

### Patch Changes

- Updated dependencies [1a01c5e]
    - @sap-ux/axios-extension@1.20.2

## 2.3.9

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.41

## 2.3.8

_Released: 2025-05-01T11:45:06Z_

### Patch Changes

- 38519fa: Fix for cached connection crash

## 2.3.7

_Released: 2025-04-30T08:50:36Z_

### Patch Changes

- Updated dependencies [a3a43b2]
    - @sap-ux/axios-extension@1.20.1

## 2.3.6

_Released: 2025-04-29T17:55:48Z_

### Patch Changes

- ab4e908: handle list destinations error

## 2.3.5

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.40

## 2.3.4

_Released: 2025-04-25T15:42:49Z_

### Patch Changes

- 26f9280: Adds connection caching to prevent re-auth via browser

## 2.3.3

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- @sap-ux/project-access@1.29.21
- @sap-ux/telemetry@0.5.77
- @sap-ux/axios-extension@1.20.0
- @sap-ux/fiori-generator-shared@0.11.2
- @sap-ux/project-input-validator@0.5.4
- @sap-ux/inquirer-common@0.6.39

## 2.3.2

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- Updated dependencies [294bbe3]
    - @sap-ux/project-access@1.29.20
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/fiori-generator-shared@0.11.1
    - @sap-ux/project-input-validator@0.5.3
    - @sap-ux/telemetry@0.5.76
    - @sap-ux/inquirer-common@0.6.38

## 2.3.1

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/fiori-generator-shared@0.11.0
    - @sap-ux/inquirer-common@0.6.37
    - @sap-ux/project-access@1.29.19
    - @sap-ux/telemetry@0.5.75
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/project-input-validator@0.5.2

## 2.3.0

_Released: 2025-04-23T10:09:45Z_

### Minor Changes

- afd26c8: Use globalFilterEntitySet instead of globalFilterEntityType

## 2.2.36

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- Updated dependencies [e5f4915]
    - @sap-ux/guided-answers-helper@0.2.2
    - @sap-ux/inquirer-common@0.6.36

## 2.2.35

_Released: 2025-04-17T09:03:34Z_

### Patch Changes

- Updated dependencies [2db2c33]
    - @sap-ux/project-input-validator@0.5.1

## 2.2.34

_Released: 2025-04-16T15:50:22Z_

### Patch Changes

- 1bc1cf2: Fix for v2 annotations not downloaded for generic destinations (full/partial urls)

## 2.2.33

_Released: 2025-04-15T14:18:17Z_

### Patch Changes

- Updated dependencies [28c6594]
    - @sap-ux/axios-extension@1.20.0

## 2.2.32

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- Updated dependencies [9392ebd]
    - @sap-ux/telemetry@0.5.74
    - @sap-ux/fiori-generator-shared@0.10.2
    - @sap-ux/inquirer-common@0.6.35

## 2.2.31

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3
    - @sap-ux/axios-extension@1.19.3
    - @sap-ux/fiori-generator-shared@0.10.1
    - @sap-ux/inquirer-common@0.6.34
    - @sap-ux/telemetry@0.5.73

## 2.2.30

_Released: 2025-04-14T10:01:18Z_

### Patch Changes

- 751cad8: update for handling catalog request errors

## 2.2.29

_Released: 2025-04-14T08:07:15Z_

### Patch Changes

- 3fc72be: Fix for undefined ref exception

## 2.2.28

_Released: 2025-04-10T13:52:38Z_

### Patch Changes

- 23e055a: Adds new module @sap-ux/fiori-app-sub-generator
- Updated dependencies [23e055a]
    - @sap-ux/fiori-generator-shared@0.10.0
    - @sap-ux/inquirer-common@0.6.33

## 2.2.27

_Released: 2025-04-01T08:11:09Z_

### Patch Changes

- 07b9160: prevent converting service path to lower case

## 2.2.26

_Released: 2025-03-26T12:15:41Z_

### Patch Changes

- Updated dependencies [ced5edf]
    - @sap-ux/axios-extension@1.19.2
    - @sap-ux/inquirer-common@0.6.32

## 2.2.25

_Released: 2025-03-26T09:06:26Z_

### Patch Changes

- Updated dependencies [ab81490]
    - @sap-ux/project-input-validator@0.5.0

## 2.2.24

_Released: 2025-03-22T09:43:02Z_

### Patch Changes

- Updated dependencies [c69752b]
    - @sap-ux/project-input-validator@0.4.0

## 2.2.23

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- Updated dependencies [c3ebc82]
    - @sap-ux/project-access@1.29.18
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/fiori-generator-shared@0.9.11
    - @sap-ux/telemetry@0.5.72
    - @sap-ux/inquirer-common@0.6.31

## 2.2.22

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- @sap-ux/project-access@1.29.17
- @sap-ux/telemetry@0.5.71
- @sap-ux/axios-extension@1.19.1
- @sap-ux/fiori-generator-shared@0.9.10
- @sap-ux/inquirer-common@0.6.30

## 2.2.21

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- 011c8c5: fix(deps): update dependency axios to v1.8.2 [security]
- Updated dependencies [011c8c5]
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/btp-utils@1.0.2
    - @sap-ux/inquirer-common@0.6.29
    - @sap-ux/telemetry@0.5.70
    - @sap-ux/fiori-generator-shared@0.9.9
    - @sap-ux/project-access@1.29.16

## 2.2.20

_Released: 2025-03-06T16:16:20Z_

### Patch Changes

- Updated dependencies [1ce7fe9]
    - @sap-ux/project-access@1.29.15
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/fiori-generator-shared@0.9.8
    - @sap-ux/telemetry@0.5.69
    - @sap-ux/inquirer-common@0.6.28

## 2.2.19

_Released: 2025-03-05T11:16:53Z_

### Patch Changes

- Updated dependencies [3cc8f8a]
    - @sap-ux/project-access@1.29.14
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/fiori-generator-shared@0.9.7
    - @sap-ux/telemetry@0.5.68
    - @sap-ux/inquirer-common@0.6.27

## 2.2.18

_Released: 2025-03-05T09:14:02Z_

### Patch Changes

- @sap-ux/project-access@1.29.13
- @sap-ux/telemetry@0.5.67
- @sap-ux/axios-extension@1.19.0
- @sap-ux/fiori-generator-shared@0.9.6
- @sap-ux/inquirer-common@0.6.26

## 2.2.17

_Released: 2025-03-04T08:55:15Z_

### Patch Changes

- @sap-ux/project-access@1.29.12
- @sap-ux/axios-extension@1.19.0
- @sap-ux/fiori-generator-shared@0.9.5
- @sap-ux/telemetry@0.5.66
- @sap-ux/inquirer-common@0.6.25

## 2.2.16

_Released: 2025-03-03T11:06:12Z_

### Patch Changes

- Updated dependencies [d47a1b1]
    - @sap-ux/fiori-generator-shared@0.9.4
    - @sap-ux/inquirer-common@0.6.24

## 2.2.15

_Released: 2025-03-03T08:50:39Z_

### Patch Changes

- Updated dependencies [aaa432a]
    - @sap-ux/axios-extension@1.19.0

## 2.2.14

_Released: 2025-02-28T15:10:48Z_

### Patch Changes

- Updated dependencies [0f35b4b]
    - @sap-ux/project-access@1.29.11
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/fiori-generator-shared@0.9.3
    - @sap-ux/telemetry@0.5.65
    - @sap-ux/inquirer-common@0.6.23

## 2.2.13

_Released: 2025-02-28T13:31:37Z_

### Patch Changes

- 0ff192b: handle exception thrown when creating CF destination

## 2.2.12

_Released: 2025-02-27T19:24:50Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.22

## 2.2.11

_Released: 2025-02-27T14:15:03Z_

### Patch Changes

- Updated dependencies [4b8577f]
    - @sap-ux/telemetry@0.5.64
    - @sap-ux/fiori-generator-shared@0.9.2
    - @sap-ux/inquirer-common@0.6.21
    - @sap-ux/project-access@1.29.10
    - @sap-ux/axios-extension@1.18.6

## 2.2.10

_Released: 2025-02-27T08:22:17Z_

### Patch Changes

- Updated dependencies [c8c292c]
    - @sap-ux/project-access@1.29.9
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/fiori-generator-shared@0.9.1
    - @sap-ux/telemetry@0.5.63
    - @sap-ux/inquirer-common@0.6.20

## 2.2.9

_Released: 2025-02-24T09:17:17Z_

### Patch Changes

- Updated dependencies [fffc3a7]
    - @sap-ux/fiori-generator-shared@0.9.0
    - @sap-ux/inquirer-common@0.6.19

## 2.2.8

_Released: 2025-02-17T13:42:22Z_

### Patch Changes

- Updated dependencies [c50e09f]
    - @sap-ux/project-access@1.29.8
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/fiori-generator-shared@0.8.1
    - @sap-ux/telemetry@0.5.62
    - @sap-ux/inquirer-common@0.6.18

## 2.2.7

_Released: 2025-02-17T11:44:22Z_

### Patch Changes

- Updated dependencies [4fd3029]
    - @sap-ux/axios-extension@1.18.6

## 2.2.6

_Released: 2025-02-13T17:39:11Z_

### Patch Changes

- fb4e328: Adds interoperability between `@vscode-logging/logger` and `@sap-ux/logger` to prevent crashes where non-implemented log functions were being called.
  Fix entity-helper.ts to log error at correct level.
- Updated dependencies [fb4e328]
    - @sap-ux/fiori-generator-shared@0.8.0
    - @sap-ux/inquirer-common@0.6.17

## 2.2.5

_Released: 2025-02-13T10:58:34Z_

### Patch Changes

- Updated dependencies [2c0d657]
    - @sap-ux/project-access@1.29.7
    - @sap-ux/axios-extension@1.18.5
    - @sap-ux/fiori-generator-shared@0.7.29
    - @sap-ux/telemetry@0.5.61
    - @sap-ux/inquirer-common@0.6.16

## 2.2.4

_Released: 2025-02-12T15:16:02Z_

### Patch Changes

- 7a6def1: Fix for connected system not returned for Cloud Foundry related prompts

## 2.2.3

_Released: 2025-02-07T19:58:32Z_

### Patch Changes

- @sap-ux/project-access@1.29.6
- @sap-ux/telemetry@0.5.60
- @sap-ux/axios-extension@1.18.5
- @sap-ux/fiori-generator-shared@0.7.28
- @sap-ux/inquirer-common@0.6.15

## 2.2.2

_Released: 2025-02-06T23:03:09Z_

### Patch Changes

- cfa9b8c: add param to set isYUI for getSystemSelectionQuestions

## 2.2.1

_Released: 2025-02-05T17:08:20Z_

### Patch Changes

- @sap-ux/project-access@1.29.5
- @sap-ux/axios-extension@1.18.5
- @sap-ux/fiori-generator-shared@0.7.27
- @sap-ux/telemetry@0.5.59
- @sap-ux/inquirer-common@0.6.14

## 2.2.0

_Released: 2025-02-05T14:44:29Z_

### Minor Changes

- 65f15d9: Fix for btp-utils create dest api mapping. Adds feature CF Abap prompts for BAS.

### Patch Changes

- Updated dependencies [65f15d9]
    - @sap-ux/btp-utils@1.0.1
    - @sap-ux/axios-extension@1.18.5
    - @sap-ux/fiori-generator-shared@0.7.26
    - @sap-ux/inquirer-common@0.6.13
    - @sap-ux/telemetry@0.5.58

## 2.1.3

_Released: 2025-02-04T15:39:07Z_

### Patch Changes

- Updated dependencies [29abc73]
    - @sap-ux/project-access@1.29.4
    - @sap-ux/axios-extension@1.18.4
    - @sap-ux/fiori-generator-shared@0.7.25
    - @sap-ux/telemetry@0.5.57
    - @sap-ux/inquirer-common@0.6.12

## 2.1.2

_Released: 2025-02-04T14:25:43Z_

### Patch Changes

- Updated dependencies [9980073]
    - @sap-ux/btp-utils@1.0.0
    - @sap-ux/axios-extension@1.18.4
    - @sap-ux/fiori-generator-shared@0.7.24
    - @sap-ux/inquirer-common@0.6.11
    - @sap-ux/telemetry@0.5.56

## 2.1.1

_Released: 2025-01-30T10:04:50Z_

### Patch Changes

- Updated dependencies [096b021]
    - @sap-ux/project-access@1.29.3
    - @sap-ux/axios-extension@1.18.3
    - @sap-ux/fiori-generator-shared@0.7.23
    - @sap-ux/telemetry@0.5.55
    - @sap-ux/inquirer-common@0.6.10

## 2.1.0

_Released: 2025-01-29T17:41:08Z_

### Minor Changes

- 5e3a5f8: Adds support for `showCollaborativeDraftWarning` option

### Patch Changes

- 2a85cad: Fix for qualifier prompt shown with no qualifiers
- Updated dependencies [5e3a5f8]
    - @sap-ux/inquirer-common@0.6.9

## 2.0.1

_Released: 2025-01-29T13:31:31Z_

### Patch Changes

- Updated dependencies [df2d965]
    - @sap-ux/btp-utils@0.18.0
    - @sap-ux/axios-extension@1.18.3
    - @sap-ux/fiori-generator-shared@0.7.22
    - @sap-ux/inquirer-common@0.6.8
    - @sap-ux/telemetry@0.5.54

## 2.0.0

_Released: 2025-01-28T15:58:27Z_

### Major Changes

- d6b7440: Move `CapService` and `CapRuntime` types from `@sap-ux/odata-service-inquirer` to `@sap-ux/cap-config-writer` for better relevance; add CAP updates to generate functions of Fiori Elements and Freestyle writers

## 1.3.0

_Released: 2025-01-28T14:20:43Z_

### Minor Changes

- e6f42df: Update @sap-ux/annotation-converter, @sap-ux/vocabularies-types, @sap/ux-cds-compiler-facade dependencies

## 1.2.5

_Released: 2025-01-28T10:44:06Z_

### Patch Changes

- Updated dependencies [e516306]
    - @sap-ux/axios-extension@1.18.2

## 1.2.4

_Released: 2025-01-28T09:20:06Z_

### Patch Changes

- Updated dependencies [93ef8c1]
    - @sap-ux/project-access@1.29.2
    - @sap-ux/axios-extension@1.18.1
    - @sap-ux/fiori-generator-shared@0.7.21
    - @sap-ux/telemetry@0.5.53
    - @sap-ux/inquirer-common@0.6.7

## 1.2.3

_Released: 2025-01-27T18:57:16Z_

### Patch Changes

- @sap-ux/project-access@1.29.1
- @sap-ux/telemetry@0.5.52
- @sap-ux/axios-extension@1.18.1
- @sap-ux/fiori-generator-shared@0.7.20
- @sap-ux/inquirer-common@0.6.6

## 1.2.2

_Released: 2025-01-22T17:11:37Z_

### Patch Changes

- Updated dependencies [080bda2]
    - @sap-ux/guided-answers-helper@0.2.1
    - @sap-ux/inquirer-common@0.6.5

## 1.2.1

_Released: 2025-01-22T16:10:23Z_

### Patch Changes

- 1f7b31e: update alp v4 error text

## 1.2.0

_Released: 2025-01-22T11:45:16Z_

### Minor Changes

- 1bb80a1: Warn when selected v2 service has no annotations.

## 1.1.1

_Released: 2025-01-21T11:57:10Z_

### Patch Changes

- 09e5200: adds check on entity type for aggregation apply supported annotation

## 1.1.0

_Released: 2025-01-20T13:19:29Z_

### Minor Changes

- 7ecd4ec: Makes all properties of types `AlpTableConfigAnswers` and `TableConfigAnswers` optional

## 1.0.0

_Released: 2025-01-17T13:41:20Z_

### Major Changes

- 77b0800: Adds support for entity related prompting. Update some exported types `fiori-elements-writer`, `fiori-freestyle-writer` to remove problematic enum usage.
  The major version updates for modules `@sap-ux/fiori-elements-writer` and `@sap-ux/fiori-freestyle-writer` indicates a breaking change of type definitions:

    `@sap-ux/fiori-elements-writer`:
    `TemplateType`
    `TableType`
    `TableSelectionMode`

    `@sap-ux/fiori-freestyle-writer`:
    `TemplateType`

    These changes are required to reduce the impact of importing these types by consumers. Previously defined as enums, requiring full dependencies and bloating
    consumer code where only these types are required. The new type defintions still allow both uses (type or value) but the `enums` are now defined as `const`.
    This change requires updates to consuming code where the type is imported and referenced.
    Example where a single enum was used as a value type:

    ```
    type Template = {
        template: TemplateType.ListReportObjectPage
    }
    ```

    should now be defined as:

    ```
    type Template = {
        template: typeof TemplateType.ListReportObjectPage
    }
    ```

## 0.8.8

_Released: 2025-01-16T02:22:29Z_

### Patch Changes

- Updated dependencies [88bf030]
    - @sap-ux/project-access@1.29.0
    - @sap-ux/axios-extension@1.18.1
    - @sap-ux/fiori-generator-shared@0.7.19
    - @sap-ux/telemetry@0.5.51
    - @sap-ux/inquirer-common@0.6.4

## 0.8.7

_Released: 2025-01-14T16:54:17Z_

### Patch Changes

- Updated dependencies [1559aee]
    - @sap-ux/axios-extension@1.18.1

## 0.8.6

_Released: 2025-01-08T15:30:03Z_

### Patch Changes

- Updated dependencies [40ba546]
    - @sap-ux/inquirer-common@0.6.3

## 0.8.5

_Released: 2025-01-08T11:51:44Z_

### Patch Changes

- Updated dependencies [dac696a]
    - @sap-ux/guided-answers-helper@0.2.0
    - @sap-ux/inquirer-common@0.6.2

## 0.8.4

_Released: 2025-01-08T10:44:36Z_

### Patch Changes

- Updated dependencies [2e3c15e]
    - @sap-ux/axios-extension@1.18.0

## 0.8.3

_Released: 2024-12-20T15:43:15Z_

### Patch Changes

- Updated dependencies [fe0878d]
    - @sap-ux/fiori-generator-shared@0.7.18
    - @sap-ux/inquirer-common@0.6.1

## 0.8.2

_Released: 2024-12-20T15:01:48Z_

### Patch Changes

- 2d4fc36: Fix for connection reset when switching system selection

## 0.8.1

_Released: 2024-12-19T17:24:19Z_

### Patch Changes

- Updated dependencies [112d29a]
    - @sap-ux/inquirer-common@0.6.0

## 0.8.0

_Released: 2024-12-19T12:39:35Z_

### Minor Changes

- 46b9357: Provide onlyShowDefault option and expose getSystemSelectionQuestions

## 0.7.14

_Released: 2024-12-18T18:08:28Z_

### Patch Changes

- 77cff66: Fix for CF selection not resetting connection

## 0.7.13

_Released: 2024-12-18T10:32:41Z_

### Patch Changes

- f8dda3b: Fix for multiple issues relating to prompt validations
- Updated dependencies [f8dda3b]
    - @sap-ux/inquirer-common@0.5.15

## 0.7.12

_Released: 2024-12-17T15:31:53Z_

### Patch Changes

- Updated dependencies [e1edcd7]
    - @sap-ux/project-access@1.28.10
    - @sap-ux/axios-extension@1.17.8
    - @sap-ux/fiori-generator-shared@0.7.17
    - @sap-ux/telemetry@0.5.50
    - @sap-ux/inquirer-common@0.5.14

## 0.7.11

_Released: 2024-12-17T13:32:02Z_

### Patch Changes

- Updated dependencies [cb54b44]
    - @sap-ux/btp-utils@0.17.2
    - @sap-ux/axios-extension@1.17.8
    - @sap-ux/fiori-generator-shared@0.7.16
    - @sap-ux/inquirer-common@0.5.13
    - @sap-ux/telemetry@0.5.49

## 0.7.10

_Released: 2024-12-12T12:54:00Z_

### Patch Changes

- ec1dc17: Fix `additionalMessages` option not applied for system service prompt

## 0.7.9

_Released: 2024-12-10T16:04:29Z_

### Patch Changes

- Updated dependencies [3ebd767]
    - @sap-ux/store@1.0.0
    - @sap-ux/telemetry@0.5.48
    - @sap-ux/fiori-generator-shared@0.7.15
    - @sap-ux/inquirer-common@0.5.12

## 0.7.8

_Released: 2024-12-10T14:32:00Z_

### Patch Changes

- Updated dependencies [0c64478]
    - @sap-ux/inquirer-common@0.5.11

## 0.7.7

_Released: 2024-12-10T11:51:29Z_

### Patch Changes

- Updated dependencies [1bb4d48]
    - @sap-ux/fiori-generator-shared@0.7.14
    - @sap-ux/inquirer-common@0.5.10

## 0.7.6

_Released: 2024-12-10T10:48:59Z_

### Patch Changes

- Updated dependencies [727fd86]
    - @sap-ux/axios-extension@1.17.7

## 0.7.5

_Released: 2024-12-09T11:36:26Z_

### Patch Changes

- 9516ca8: Fix for wrong format destination urls returned

## 0.7.4

_Released: 2024-12-06T21:07:01Z_

### Patch Changes

- Updated dependencies [e93797a]
    - @sap-ux/project-access@1.28.9
    - @sap-ux/axios-extension@1.17.6
    - @sap-ux/fiori-generator-shared@0.7.13
    - @sap-ux/telemetry@0.5.47
    - @sap-ux/inquirer-common@0.5.9

## 0.7.3

_Released: 2024-12-04T15:30:32Z_

### Patch Changes

- Updated dependencies [307706e]
    - @sap-ux/guided-answers-helper@0.1.1
    - @sap-ux/inquirer-common@0.5.8

## 0.7.2

_Released: 2024-12-04T12:27:41Z_

### Patch Changes

- 2359524: align versions of cf-tools
- Updated dependencies [2359524]
    - @sap-ux/inquirer-common@0.5.7
    - @sap-ux/btp-utils@0.17.1
    - @sap-ux/axios-extension@1.17.6
    - @sap-ux/fiori-generator-shared@0.7.12
    - @sap-ux/telemetry@0.5.46

## 0.7.1

_Released: 2024-12-04T11:05:53Z_

### Patch Changes

- @sap-ux/axios-extension@1.17.5
- @sap-ux/inquirer-common@0.5.6

## 0.7.0

_Released: 2024-12-03T19:20:21Z_

### Minor Changes

- cce9609: Adds auth handling for service url destination. Fix for client validation text not shown.

## 0.6.13

_Released: 2024-12-02T16:28:38Z_

### Patch Changes

- @sap-ux/project-access@1.28.8
- @sap-ux/telemetry@0.5.45
- @sap-ux/axios-extension@1.17.4
- @sap-ux/fiori-generator-shared@0.7.11
- @sap-ux/inquirer-common@0.5.5

## 0.6.12

_Released: 2024-11-27T12:48:07Z_

### Patch Changes

- Updated dependencies [cfdd442]
    - @sap-ux/project-input-validator@0.3.4

## 0.6.11

_Released: 2024-11-26T16:19:11Z_

### Patch Changes

- 747c60d: Fix for refresh token use
- 5a9d1ee: Updates service type text, add breadcrumb to system prompt. Fix for re-evaluate service url path when input changed

## 0.6.10

_Released: 2024-11-25T14:37:36Z_

### Patch Changes

- be65344: Fix for re-evaluate service url path when input changed

## 0.6.9

_Released: 2024-11-22T10:07:30Z_

### Patch Changes

- 8806c46: Adds system selection default choice option

## 0.6.8

_Released: 2024-11-21T11:48:14Z_

### Patch Changes

- aea4ac9: Revert datasource type labels to previous values.
- 74dc5fe: Fix CAP loading errors messages
- Updated dependencies [74dc5fe]
    - @sap-ux/inquirer-common@0.5.4

## 0.6.7

_Released: 2024-11-19T13:21:01Z_

### Patch Changes

- Updated dependencies [575ff89]
    - @sap-ux/fiori-generator-shared@0.7.10
    - @sap-ux/inquirer-common@0.5.3

## 0.6.6

_Released: 2024-11-19T10:47:54Z_

### Patch Changes

- 481e6b4: Fix for i18n not loading

## 0.6.5

_Released: 2024-11-18T22:28:16Z_

### Patch Changes

- a62ff25: adds new options for listing destinations api
- Updated dependencies [a62ff25]
    - @sap-ux/btp-utils@0.17.0
    - @sap-ux/axios-extension@1.17.4
    - @sap-ux/fiori-generator-shared@0.7.9
    - @sap-ux/inquirer-common@0.5.2
    - @sap-ux/telemetry@0.5.44

## 0.6.4

_Released: 2024-11-18T20:38:37Z_

### Patch Changes

- @sap-ux/project-access@1.28.7
- @sap-ux/telemetry@0.5.43
- @sap-ux/axios-extension@1.17.3
- @sap-ux/fiori-generator-shared@0.7.8
- @sap-ux/inquirer-common@0.5.1

## 0.6.3

_Released: 2024-11-17T22:14:47Z_

### Patch Changes

- Updated dependencies [8237f83]
    - @sap-ux/axios-extension@1.17.3

## 0.6.2

_Released: 2024-11-15T13:47:36Z_

### Patch Changes

- 1fb5a5c: Removes console log statement

## 0.6.1

_Released: 2024-11-14T17:04:56Z_

### Patch Changes

- 2886db3: Moves `getCFAbapServiceChoices` to inquirer-common and exports.
- Updated dependencies [2886db3]
    - @sap-ux/inquirer-common@0.5.0
    - @sap-ux/fiori-generator-shared@0.7.7

## 0.6.0

_Released: 2024-11-11T17:55:13Z_

### Minor Changes

- 3734fe8: Adds system prompting to `@sap-ux/odata-service-inquirer`

### Patch Changes

- Updated dependencies [3734fe8]
    - @sap-ux/guided-answers-helper@0.1.0
    - @sap-ux/btp-utils@0.16.0
    - @sap-ux/axios-extension@1.17.2
    - @sap-ux/fiori-generator-shared@0.7.6
    - @sap-ux/telemetry@0.5.42

## 0.5.60

_Released: 2024-11-08T15:21:08Z_

### Patch Changes

- Updated dependencies [7551316]
    - @sap-ux/axios-extension@1.17.1

## 0.5.59

_Released: 2024-11-08T08:58:34Z_

### Patch Changes

- Updated dependencies [fb26f92]
    - @sap-ux/project-access@1.28.6
    - @sap-ux/axios-extension@1.17.0
    - @sap-ux/telemetry@0.5.41

## 0.5.58

_Released: 2024-11-07T09:36:42Z_

### Patch Changes

- Updated dependencies [0120dda]
    - @sap-ux/axios-extension@1.17.0

## 0.5.57

_Released: 2024-11-05T21:46:19Z_

### Patch Changes

- @sap-ux/project-access@1.28.5
- @sap-ux/telemetry@0.5.40
- @sap-ux/axios-extension@1.16.7

## 0.5.56

_Released: 2024-11-05T13:50:29Z_

### Patch Changes

- Updated dependencies [5a68903]
    - @sap-ux/project-access@1.28.4
    - @sap-ux/axios-extension@1.16.7
    - @sap-ux/telemetry@0.5.39

## 0.5.55

_Released: 2024-11-01T22:26:57Z_

### Patch Changes

- Updated dependencies [ff75382]
    - @sap-ux/store@0.9.3
    - @sap-ux/telemetry@0.5.38

## 0.5.54

_Released: 2024-11-01T07:47:25Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.10

## 0.5.53

_Released: 2024-10-31T07:40:48Z_

### Patch Changes

- Updated dependencies [42f13eb]
    - @sap-ux/project-access@1.28.3
    - @sap-ux/axios-extension@1.16.7
    - @sap-ux/telemetry@0.5.37

## 0.5.52

_Released: 2024-10-30T13:01:12Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.9

## 0.5.51

_Released: 2024-10-24T14:04:35Z_

### Patch Changes

- Updated dependencies [02e4f29]
    - @sap-ux/inquirer-common@0.4.8

## 0.5.50

_Released: 2024-10-23T12:50:19Z_

### Patch Changes

- Updated dependencies [d29b1a3]
    - @sap-ux/inquirer-common@0.4.7

## 0.5.49

_Released: 2024-10-22T09:03:13Z_

### Patch Changes

- Updated dependencies [9bda640]
    - @sap-ux/axios-extension@1.16.7

## 0.5.48

_Released: 2024-10-16T08:21:13Z_

### Patch Changes

- Updated dependencies [eb38e5b]
    - @sap-ux/project-access@1.28.2
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/telemetry@0.5.36

## 0.5.47

_Released: 2024-10-14T21:48:37Z_

### Patch Changes

- Updated dependencies [64e037d]
    - @sap-ux/project-access@1.28.1
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/telemetry@0.5.35

## 0.5.46

_Released: 2024-10-14T16:41:16Z_

### Patch Changes

- Updated dependencies [15e6959]
    - @sap-ux/project-access@1.28.0
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/telemetry@0.5.34

## 0.5.45

_Released: 2024-10-08T10:16:01Z_

### Patch Changes

- Updated dependencies [eb74890]
    - @sap-ux/project-access@1.27.6
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/telemetry@0.5.33

## 0.5.44

_Released: 2024-10-04T15:21:13Z_

### Patch Changes

- Updated dependencies [93f8a83]
    - @sap-ux/store@0.9.2
    - @sap-ux/telemetry@0.5.32

## 0.5.43

_Released: 2024-10-02T14:28:15Z_

### Patch Changes

- Updated dependencies [a64a3a5]
    - @sap-ux/project-access@1.27.5
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/telemetry@0.5.31

## 0.5.42

_Released: 2024-09-23T10:02:33Z_

### Patch Changes

- @sap-ux/project-access@1.27.4
- @sap-ux/telemetry@0.5.30
- @sap-ux/axios-extension@1.16.6

## 0.5.41

_Released: 2024-09-20T17:47:31Z_

### Patch Changes

- b4b3ebe: Fix: correctly escapes ' & '

## 0.5.40

_Released: 2024-09-18T14:01:49Z_

### Patch Changes

- Updated dependencies [070182d]
    - @sap-ux/project-access@1.27.3
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/telemetry@0.5.29

## 0.5.39

_Released: 2024-09-12T09:42:45Z_

### Patch Changes

- Updated dependencies [09522df]
    - @sap-ux/project-access@1.27.2
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/telemetry@0.5.28

## 0.5.38

_Released: 2024-09-11T10:59:39Z_

### Patch Changes

- Updated dependencies [aa72f3c]
    - @sap-ux/axios-extension@1.16.6

## 0.5.37

_Released: 2024-09-11T09:14:14Z_

### Patch Changes

- 97f1d2a: Fixes for client issues when running in YUI

## 0.5.36

_Released: 2024-09-03T19:06:21Z_

### Patch Changes

- Updated dependencies [d962ce1]
    - @sap-ux/project-access@1.27.1
    - @sap-ux/axios-extension@1.16.5
    - @sap-ux/telemetry@0.5.27

## 0.5.35

_Released: 2024-09-02T15:00:21Z_

### Patch Changes

- eb958a1: Fix for annotations not retrieved by service url prompt

## 0.5.34

_Released: 2024-08-30T14:05:36Z_

### Patch Changes

- 8a84adf: Fix for no services + error GA link

## 0.5.33

_Released: 2024-08-30T06:05:30Z_

### Patch Changes

- Updated dependencies [df29368]
    - @sap-ux/project-access@1.27.0
    - @sap-ux/axios-extension@1.16.5
    - @sap-ux/telemetry@0.5.26

## 0.5.32

_Released: 2024-08-28T13:09:47Z_

### Patch Changes

- Updated dependencies [342e4be]
    - @sap-ux/guided-answers-helper@0.0.2

## 0.5.31

_Released: 2024-08-28T11:16:50Z_

### Patch Changes

- e2f644a: Fix for CF logon validation message not shown
    - @sap-ux/project-access@1.26.9
    - @sap-ux/telemetry@0.5.25
    - @sap-ux/axios-extension@1.16.5

## 0.5.30

_Released: 2024-08-28T06:45:55Z_

### Patch Changes

- f7d2895: Adds fallback to v4 catalog service for auth or not found errors

## 0.5.29

_Released: 2024-08-27T13:55:45Z_

### Patch Changes

- 34b2606: Adds new system prompts for Abap on BTP

## 0.5.28

_Released: 2024-08-23T10:57:41Z_

### Patch Changes

- Updated dependencies [d3dafeb]
    - @sap-ux/btp-utils@0.15.2
    - @sap-ux/axios-extension@1.16.5
    - @sap-ux/telemetry@0.5.24

## 0.5.27

_Released: 2024-08-22T19:38:11Z_

### Patch Changes

- 3e1a83a: FEAT - Move Guided Help code into a new module @sap-ux/guided-answers-helper
- Updated dependencies [3e1a83a]
    - @sap-ux/guided-answers-helper@0.0.1

## 0.5.26

_Released: 2024-08-20T14:54:47Z_

### Patch Changes

- 12504d5: adds new module @sap-ux/abap-deploy-config-inquirer
- Updated dependencies [12504d5]
    - @sap-ux/fiori-generator-shared@0.3.14

## 0.5.25

_Released: 2024-08-20T10:06:29Z_

### Patch Changes

- Updated dependencies [df6262e]
    - @sap-ux/project-access@1.26.8
    - @sap-ux/axios-extension@1.16.4
    - @sap-ux/telemetry@0.5.23

## 0.5.24

_Released: 2024-08-19T11:34:45Z_

### Patch Changes

- @sap-ux/project-access@1.26.7
- @sap-ux/telemetry@0.5.22
- @sap-ux/axios-extension@1.16.4

## 0.5.23

_Released: 2024-08-19T09:48:14Z_

### Patch Changes

- 9c8dc5c: fix: update `axios` to `1.7.4`
- Updated dependencies [9c8dc5c]
    - @sap-ux/axios-extension@1.16.4
    - @sap-ux/btp-utils@0.15.1
    - @sap-ux/telemetry@0.5.21
    - @sap-ux/inquirer-common@0.4.6

## 0.5.22

_Released: 2024-08-16T14:27:07Z_

### Patch Changes

- Updated dependencies [08b788c]
    - @sap-ux/store@0.9.1
    - @sap-ux/telemetry@0.5.20

## 0.5.21

_Released: 2024-08-16T10:46:05Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.5

## 0.5.20

_Released: 2024-08-14T12:04:43Z_

### Patch Changes

- Updated dependencies [e7a6c68]
    - @sap-ux/store@0.9.0
    - @sap-ux/telemetry@0.5.19

## 0.5.19

_Released: 2024-08-14T08:37:46Z_

### Patch Changes

- Updated dependencies [dced368]
    - @sap-ux/store@0.8.0
    - @sap-ux/telemetry@0.5.18

## 0.5.18

_Released: 2024-08-12T10:50:52Z_

### Patch Changes

- Updated dependencies [82aaea3]
    - @sap-ux/project-access@1.26.6
    - @sap-ux/axios-extension@1.16.3
    - @sap-ux/telemetry@0.5.17

## 0.5.17

_Released: 2024-08-08T13:01:35Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.4

## 0.5.16

_Released: 2024-08-08T07:33:51Z_

### Patch Changes

- Updated dependencies [cc16cbb]
    - @sap-ux/project-access@1.26.5
    - @sap-ux/axios-extension@1.16.3
    - @sap-ux/telemetry@0.5.16

## 0.5.15

_Released: 2024-08-07T14:42:33Z_

### Patch Changes

- Updated dependencies [593ad0f]
    - @sap-ux/project-input-validator@0.3.3

## 0.5.14

_Released: 2024-08-07T11:06:05Z_

### Patch Changes

- @sap-ux/project-access@1.26.4
- @sap-ux/axios-extension@1.16.3
- @sap-ux/telemetry@0.5.15

## 0.5.13

_Released: 2024-08-07T08:31:04Z_

### Patch Changes

- Updated dependencies [0084205]
    - @sap-ux/axios-extension@1.16.3

## 0.5.12

_Released: 2024-08-01T18:27:11Z_

### Patch Changes

- Updated dependencies [88c8bf6]
    - @sap-ux/project-access@1.26.3
    - @sap-ux/axios-extension@1.16.2
    - @sap-ux/telemetry@0.5.14

## 0.5.11

_Released: 2024-08-01T17:28:17Z_

### Patch Changes

- e69db46: Upgrade fast-xml-parser
- Updated dependencies [e69db46]
    - @sap-ux/axios-extension@1.16.2
    - @sap-ux/project-access@1.26.2
    - @sap-ux/telemetry@0.5.13

## 0.5.10

_Released: 2024-08-01T16:21:31Z_

### Patch Changes

- Updated dependencies [a986655]
    - @sap-ux/project-access@1.26.1
    - @sap-ux/axios-extension@1.16.1
    - @sap-ux/telemetry@0.5.12

## 0.5.9

_Released: 2024-08-01T15:38:02Z_

### Patch Changes

- ad55f26: fix adding backend system to prompt state

## 0.5.8

_Released: 2024-08-01T14:53:05Z_

### Patch Changes

- Updated dependencies [518bf7e]
    - @sap-ux/project-access@1.26.0
    - @sap-ux/axios-extension@1.16.1
    - @sap-ux/telemetry@0.5.11

## 0.5.7

_Released: 2024-08-01T12:24:50Z_

### Patch Changes

- Updated dependencies [99b7b5f]
    - @sap-ux/project-access@1.25.8
    - @sap-ux/axios-extension@1.16.1
    - @sap-ux/telemetry@0.5.10

## 0.5.6

_Released: 2024-08-01T10:59:20Z_

### Patch Changes

- Updated dependencies [7ae8207]
    - @sap-ux/inquirer-common@0.4.3
    - @sap-ux/project-input-validator@0.3.2

## 0.5.5

_Released: 2024-07-29T15:10:43Z_

### Patch Changes

- eb1adcc: Fixes multiple issues with Abap On Prem system creation

## 0.5.4

_Released: 2024-07-25T12:05:28Z_

### Patch Changes

- Updated dependencies [ad9b56d]
    - @sap-ux/axios-extension@1.16.1

## 0.5.3

_Released: 2024-07-23T09:01:05Z_

### Patch Changes

- Updated dependencies [d549173]
    - @sap-ux/project-access@1.25.7
    - @sap-ux/axios-extension@1.16.0
    - @sap-ux/telemetry@0.5.9

## 0.5.2

_Released: 2024-07-22T13:28:51Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.2

## 0.5.1

_Released: 2024-07-18T16:34:38Z_

### Patch Changes

- Updated dependencies [a9fac04]
    - @sap-ux/project-access@1.25.6
    - @sap-ux/axios-extension@1.16.0
    - @sap-ux/telemetry@0.5.8

## 0.5.0

_Released: 2024-07-18T11:50:01Z_

### Minor Changes

- 108336f: Adds prompts for abap on premise systems to odata-service-inquirer

### Patch Changes

- Updated dependencies [108336f]
    - @sap-ux/project-input-validator@0.3.1
    - @sap-ux/inquirer-common@0.4.1

## 0.4.9

_Released: 2024-07-18T09:34:40Z_

### Patch Changes

- Updated dependencies [3a878f3]
    - @sap-ux/axios-extension@1.16.0

## 0.4.8

_Released: 2024-07-17T10:08:55Z_

### Patch Changes

- Updated dependencies [421f3ca]
    - @sap-ux/project-access@1.25.5
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/telemetry@0.5.7

## 0.4.7

_Released: 2024-07-12T15:28:30Z_

### Patch Changes

- Updated dependencies [173b5f2]
    - @sap-ux/project-access@1.25.4
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/telemetry@0.5.6

## 0.4.6

_Released: 2024-07-12T09:20:42Z_

### Patch Changes

- Updated dependencies [e7b9184]
    - @sap-ux/project-access@1.25.3
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/telemetry@0.5.5

## 0.4.5

_Released: 2024-07-12T08:50:08Z_

### Patch Changes

- @sap-ux/project-access@1.25.2
- @sap-ux/telemetry@0.5.4
- @sap-ux/axios-extension@1.15.1

## 0.4.4

_Released: 2024-07-10T11:59:21Z_

### Patch Changes

- Updated dependencies [0f3cf6b]
    - @sap-ux/project-access@1.25.1
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/telemetry@0.5.3

## 0.4.3

_Released: 2024-07-09T12:14:56Z_

### Patch Changes

- Updated dependencies [f076dd3]
    - @sap-ux/project-access@1.25.0
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/telemetry@0.5.2

## 0.4.2

_Released: 2024-07-09T08:05:42Z_

### Patch Changes

- Updated dependencies [0ae685e]
    - @sap-ux/project-access@1.24.0
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/telemetry@0.5.1

## 0.4.1

_Released: 2024-07-05T16:16:30Z_

### Patch Changes

- Updated dependencies [abf491a7]
    - @sap-ux/axios-extension@1.15.1

## 0.4.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/axios-extension@1.15.0
    - @sap-ux/btp-utils@0.15.0
    - @sap-ux/inquirer-common@0.4.0
    - @sap-ux/logger@0.6.0
    - @sap-ux/project-access@1.23.0
    - @sap-ux/telemetry@0.5.0

## 0.3.11

_Released: 2024-07-03T10:48:46Z_

### Patch Changes

- Updated dependencies [9ea58ad4]
    - @sap-ux/project-access@1.22.4
    - @sap-ux/axios-extension@1.14.4
    - @sap-ux/telemetry@0.4.37

## 0.3.10

_Released: 2024-07-01T14:53:05Z_

### Patch Changes

- Updated dependencies [4492fe10]
    - @sap-ux/axios-extension@1.14.4

## 0.3.9

_Released: 2024-07-01T13:51:23Z_

### Patch Changes

- Updated dependencies [d5d3626c]
    - @sap-ux/axios-extension@1.14.3

## 0.3.8

_Released: 2024-06-27T07:14:34Z_

### Patch Changes

- Updated dependencies [65bfb244]
    - @sap-ux/axios-extension@1.14.2
    - @sap-ux/inquirer-common@0.3.1

## 0.3.7

_Released: 2024-06-26T13:30:18Z_

### Patch Changes

- @sap-ux/project-access@1.22.3
- @sap-ux/telemetry@0.4.36
- @sap-ux/axios-extension@1.14.1

## 0.3.6

_Released: 2024-06-26T11:28:03Z_

### Patch Changes

- Updated dependencies [844e79c4]
    - @sap-ux/axios-extension@1.14.1

## 0.3.5

_Released: 2024-06-26T10:58:33Z_

### Patch Changes

- Updated dependencies [31cc53f8]
    - @sap-ux/axios-extension@1.14.0

## 0.3.4

_Released: 2024-06-25T14:41:22Z_

### Patch Changes

- Updated dependencies [399d2ad8]
    - @sap-ux/project-access@1.22.2
    - @sap-ux/axios-extension@1.13.1
    - @sap-ux/telemetry@0.4.35

## 0.3.3

_Released: 2024-06-21T11:57:44Z_

### Patch Changes

- 017d008f: Removes unimplemented message for odata service url datasource

## 0.3.2

_Released: 2024-06-19T15:33:01Z_

### Patch Changes

- @sap-ux/telemetry@0.4.34

## 0.3.1

_Released: 2024-06-18T15:06:09Z_

### Patch Changes

- @sap-ux/project-access@1.22.1
- @sap-ux/telemetry@0.4.33
- @sap-ux/axios-extension@1.13.1

## 0.3.0

_Released: 2024-06-17T12:35:55Z_

### Minor Changes

- 1ea831d5: Adds support for service url prompting

### Patch Changes

- Updated dependencies [1ea831d5]
    - @sap-ux/inquirer-common@0.3.0

## 0.2.3

_Released: 2024-06-13T16:04:23Z_

### Patch Changes

- Updated dependencies [ad93a484]
    - @sap-ux/project-access@1.22.0
    - @sap-ux/telemetry@0.4.32

## 0.2.2

_Released: 2024-06-12T15:20:44Z_

### Patch Changes

- @sap-ux/project-access@1.21.2
- @sap-ux/telemetry@0.4.31

## 0.2.1

_Released: 2024-06-07T14:16:07Z_

### Patch Changes

- @sap-ux/project-access@1.21.1
- @sap-ux/telemetry@0.4.30

## 0.2.0

_Released: 2024-06-04T12:43:36Z_

### Minor Changes

- 69b8d6de: Introduces enhanced functionality by returning CDS information, extracted during the prompt phase, and is made available for later use .

### Patch Changes

- Updated dependencies [69b8d6de]
    - @sap-ux/project-access@1.21.0
    - @sap-ux/telemetry@0.4.29

## 0.1.12

_Released: 2024-06-04T12:14:54Z_

### Patch Changes

- Updated dependencies [a7d78229]
    - @sap-ux/project-access@1.20.4
    - @sap-ux/telemetry@0.4.28

## 0.1.11

_Released: 2024-05-31T13:42:35Z_

### Patch Changes

- @sap-ux/project-access@1.20.3
- @sap-ux/telemetry@0.4.27

## 0.1.10

_Released: 2024-05-29T14:07:16Z_

### Patch Changes

- Updated dependencies [54c91c6d]
    - @sap-ux/project-access@1.20.2
    - @sap-ux/telemetry@0.4.26

## 0.1.9

_Released: 2024-05-28T10:40:01Z_

### Patch Changes

- Updated dependencies [2b95fee9]
    - @sap-ux/telemetry@0.4.25

## 0.1.8

_Released: 2024-05-27T13:04:53Z_

### Patch Changes

- @sap-ux/project-access@1.20.1
- @sap-ux/telemetry@0.4.24

## 0.1.7

_Released: 2024-05-17T10:57:40Z_

### Patch Changes

- 39c22835: Fixes typo in i18n key

## 0.1.6

_Released: 2024-05-16T09:54:54Z_

### Patch Changes

- 1fee817f: Exports needed for open source migration

## 0.1.5

_Released: 2024-05-14T08:36:35Z_

### Patch Changes

- Updated dependencies [e3d2324c]
    - @sap-ux/project-access@1.20.0
    - @sap-ux/telemetry@0.4.23

## 0.1.4

_Released: 2024-05-10T15:53:32Z_

### Patch Changes

- @sap-ux/inquirer-common@0.2.8

## 0.1.3

_Released: 2024-05-09T17:02:34Z_

### Patch Changes

- cd430f98: Fix for prompt texts not loaded

## 0.1.2

_Released: 2024-05-06T12:14:11Z_

### Patch Changes

- Updated dependencies [9a32e102]
    - @sap-ux/btp-utils@0.14.4
    - @sap-ux/telemetry@0.4.22

## 0.1.1

_Released: 2024-05-29T14:07:16Z_

### Patch Changes

- 4098bed2: Moves some prompting code to inquirer-common. Adds new module odata-service-inquirer
- Updated dependencies [4098bed2]
    - @sap-ux/inquirer-common@0.2.7
