# @sap-ux/inquirer-common

## 1.1.2

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.12 → 1.4.13
- @sap-ux/telemetry 2.0.24 → 2.0.25

## 1.1.1

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.11 → 1.4.12
- @sap-ux/telemetry 2.0.23 → 2.0.24
- @sap-ux/odata-service-writer 1.0.35 → 1.0.36
- @sap-ux/project-access 2.3.10 → 2.3.11

## 1.1.0

### Minor Changes

#### Release Date

2026-12-15

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

## 1.0.66

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.22 → 2.0.23
- @sap-ux/fiori-generator-shared 1.4.10 → 1.4.11

## 1.0.65

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/fiori-generator-shared 1.4.9 → 1.4.10
- @sap-ux/odata-service-writer 1.0.34 → 1.0.35
- @sap-ux/telemetry 2.0.21 → 2.0.22

## 1.0.64

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.8 → 1.4.9
- @sap-ux/odata-service-writer 1.0.34 → 1.0.34

## 1.0.63

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/odata-service-writer 1.0.33 → 1.0.34
- @sap-ux/telemetry 2.0.20 → 2.0.21
- @sap-ux/fiori-generator-shared 1.4.7 → 1.4.8

## 1.0.62

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/fiori-generator-shared 1.4.6 → 1.4.7
- @sap-ux/odata-service-writer 1.0.32 → 1.0.33
- @sap-ux/telemetry 2.0.19 → 2.0.20

## 1.0.61

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.5 → 1.4.6
- @sap-ux/odata-service-writer 1.0.32 → 1.0.32

## 1.0.60

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/fiori-generator-shared 1.4.4 → 1.4.5
- @sap-ux/telemetry 2.0.18 → 2.0.19
- @sap-ux/odata-service-writer 1.0.32 → 1.0.32

## 1.0.59

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.31 → 1.0.32
- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/fiori-generator-shared 1.4.3 → 1.4.4
- @sap-ux/telemetry 2.0.17 → 2.0.18

## 1.0.58

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.2 → 1.4.3
- @sap-ux/odata-service-writer 1.0.31 → 1.0.31

## 1.0.57

### Patch Changes

#### Dependency Updates

- Upgrade dotenv 18.0.8→18.0.10, semver 7.8.5→7.8.6, sanitize-html 2.18.1→2.18.2, sanitize-filename 1.6.4→1.6.5, xml-formatter 3.7.0→3.7.1, fast-xml-validator 1.4.2→1.4.4, applicationinsights 3.17.0→3.17.1, @ui5/fs 4.0.6→4.0.7, @zowe/secrets-for-zowe-sdk 8.35.3→8.39.1, xpath 0.0.36→0.1.0 [[df4b038](https://github.com/SAP/open-ux-tools/commit/df4b038c7178d0e373aef0a7036b294c465eae8d)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.1 → 1.4.2
- @sap-ux/odata-service-writer 1.0.30 → 1.0.31
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/ui5-info 1.0.8 → 1.0.9
- @sap-ux/telemetry 2.0.16 → 2.0.17

## 1.0.56

### Patch Changes

#### Dependency Updates

- Upgrade axios 1.20.0 → 1.21.1 [[95b4f5a](https://github.com/SAP/open-ux-tools/commit/95b4f5aa4feea8210150d1144693ee36d2f289e3)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/telemetry 2.0.15 → 2.0.16
- @sap-ux/ui5-info 1.0.7 → 1.0.8
- @sap-ux/fiori-generator-shared 1.4.0 → 1.4.1
- @sap-ux/odata-service-writer 1.0.29 → 1.0.30
- @sap-ux/project-access 2.3.4 → 2.3.5

## 1.0.55

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.3.0 → 1.4.0

## 1.0.54

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.27 → 1.3.0

## 1.0.53

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.26 → 1.2.27
- @sap-ux/odata-service-writer 1.0.29 → 1.0.29

## 1.0.52

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.14 → 2.0.15
- @sap-ux/fiori-generator-shared 1.2.25 → 1.2.26
- @sap-ux/project-access 2.3.3 → 2.3.4
- @sap-ux/odata-service-writer 1.0.28 → 1.0.29

## 1.0.51

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Dependency Updates

- Patch dependency updates (Oct 2026) — yaml 2.9.1, xpath 0.0.35, @xml-tools/ast 5.0.6, @xml-tools/parser 1.0.12, @sap-ux/annotation-converter 0.10.23, @sap-devx/feature-toggle-node 2.1.1, folder-hash 4.1.4, @fluentui/react 8.125.8 [[85d5e62](https://github.com/SAP/open-ux-tools/commit/85d5e62bcbc4f65601276277d028d340dc098eab)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.24 → 1.2.25
- @sap-ux/odata-service-writer 1.0.27 → 1.0.28
- @sap-ux/telemetry 2.0.13 → 2.0.14
- @sap-ux/project-access 2.3.2 → 2.3.3

## 1.0.50

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.26 → 1.0.27
- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/fiori-generator-shared 1.2.23 → 1.2.24
- @sap-ux/telemetry 2.0.12 → 2.0.13

## 1.0.49

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/fiori-generator-shared 1.2.22 → 1.2.23
- @sap-ux/telemetry 2.0.11 → 2.0.12
- @sap-ux/odata-service-writer 1.0.26 → 1.0.26

## 1.0.48

### Patch Changes

#### Dependency Updates

- Upgrade axios 1.18.1 → 1.20.0 [[192bae1](https://github.com/SAP/open-ux-tools/commit/192bae152640fb51741f16d77402719d0dde0979)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/telemetry 2.0.10 → 2.0.11
- @sap-ux/ui5-info 1.0.6 → 1.0.7
- @sap-ux/fiori-generator-shared 1.2.21 → 1.2.22
- @sap-ux/odata-service-writer 1.0.25 → 1.0.26
- @sap-ux/project-access 2.3.0 → 2.3.1

## 1.0.47

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.20 → 1.2.21
- @sap-ux/odata-service-writer 1.0.25 → 1.0.25

## 1.0.46

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/fiori-generator-shared 1.2.19 → 1.2.20
- @sap-ux/odata-service-writer 1.0.24 → 1.0.25
- @sap-ux/telemetry 2.0.9 → 2.0.10

## 1.0.45

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/fiori-generator-shared 1.2.18 → 1.2.19
- @sap-ux/odata-service-writer 1.0.23 → 1.0.24
- @sap-ux/telemetry 2.0.8 → 2.0.9

## 1.0.44

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/fiori-generator-shared 1.2.17 → 1.2.18
- @sap-ux/odata-service-writer 1.0.22 → 1.0.23
- @sap-ux/telemetry 2.0.7 → 2.0.8

## 1.0.43

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.6 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.16 → 1.2.17

## 1.0.42

### Patch Changes

#### Workspace Updates

- @sap-ux/guided-answers-helper 1.0.1 → 1.0.2

## 1.0.41

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.15 → 1.2.16
- @sap-ux/odata-service-writer 1.0.22 → 1.0.22

## 1.0.40

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/fiori-generator-shared 1.2.14 → 1.2.15
- @sap-ux/odata-service-writer 1.0.21 → 1.0.22
- @sap-ux/telemetry 2.0.5 → 2.0.6

## 1.0.39

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.13 → 1.2.14
- @sap-ux/odata-service-writer 1.0.21 → 1.0.21

## 1.0.38

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.4 → 2.0.5
- @sap-ux/fiori-generator-shared 1.2.12 → 1.2.13

## 1.0.37

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.3 → 2.0.4
- @sap-ux/fiori-generator-shared 1.2.11 → 1.2.12

## 1.0.36

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.10 → 1.2.11
- @sap-ux/telemetry 2.0.2 → 2.0.3

## 1.0.35

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.20 → 1.0.21
- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/telemetry 2.0.1 → 2.0.2
- @sap-ux/fiori-generator-shared 1.2.9 → 1.2.10

## 1.0.34

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/odata-service-writer 1.0.19 → 1.0.20
- @sap-ux/telemetry 2.0.0 → 2.0.1
- @sap-ux/fiori-generator-shared 1.2.8 → 1.2.9

## 1.0.33

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.25 → 2.0.0
- @sap-ux/fiori-generator-shared 1.2.7 → 1.2.8

## 1.0.32

### Patch Changes

#### Dependency Updates

- update dependencies [open-ux-odata] [[c0a9e6b](https://github.com/SAP/open-ux-tools/commit/c0a9e6b6f81bf1e24a2712e25dde08d72bd12604)]

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.18 → 1.0.19
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/fiori-generator-shared 1.2.6 → 1.2.7
- @sap-ux/telemetry 1.0.24 → 1.0.25

## 1.0.31

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.17 → 1.0.18

## 1.0.30

### Patch Changes

#### Bug Fixes

- Clear password field on system change to prevent stale credentials resubmission. [[27840a8](https://github.com/SAP/open-ux-tools/commit/27840a818dc9c2a06c03a0bc0a402bf4af1da960)]

## 1.0.29

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.16 → 1.0.17
- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/telemetry 1.0.23 → 1.0.24
- @sap-ux/fiori-generator-shared 1.2.5 → 1.2.6

## 1.0.28

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.4 → 1.2.5
- @sap-ux/telemetry 1.0.22 → 1.0.23

## 1.0.27

### Patch Changes

#### Dependency Updates

- Upgrade semver 7.8.4 → 7.8.5 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/telemetry 1.0.21 → 1.0.22
- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/fiori-generator-shared 1.2.3 → 1.2.4
- @sap-ux/odata-service-writer 1.0.15 → 1.0.16
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/ui5-info 1.0.5 → 1.0.6

## 1.0.26

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.2 → 1.2.3
- @sap-ux/odata-service-writer 1.0.14 → 1.0.15
- @sap-ux/telemetry 1.0.20 → 1.0.21

## 1.0.25

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/fiori-generator-shared 1.2.1 → 1.2.2
- @sap-ux/odata-service-writer 1.0.13 → 1.0.14
- @sap-ux/telemetry 1.0.19 → 1.0.20

## 1.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/fiori-generator-shared 1.2.0 → 1.2.1
- @sap-ux/odata-service-writer 1.0.12 → 1.0.13
- @sap-ux/telemetry 1.0.18 → 1.0.19

## 1.0.23

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.1.0 → 1.2.0

## 1.0.22

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.20 → 1.1.0

## 1.0.21

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.19 → 1.0.20
- @sap-ux/feature-toggle 1.0.4 → 1.0.5
- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/telemetry 1.0.17 → 1.0.18
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/project-access 2.1.6 → 2.1.6
- @sap-ux/ui5-info 1.0.4 → 1.0.5
- @sap-ux/odata-service-writer 1.0.12 → 1.0.12

## 1.0.20

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.16 → 1.0.17
- @sap-ux/fiori-generator-shared 1.0.18 → 1.0.19

## 1.0.19

### Patch Changes

#### Dependency Updates

- upgrade axios dependency [[526d59b](https://github.com/SAP/open-ux-tools/commit/526d59b558a653635ab44ab10dbfedccb3c0dc43)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/telemetry 1.0.15 → 1.0.16
- @sap-ux/ui5-info 1.0.3 → 1.0.4
- @sap-ux/fiori-generator-shared 1.0.17 → 1.0.18
- @sap-ux/odata-service-writer 1.0.11 → 1.0.12
- @sap-ux/project-access 2.1.5 → 2.1.6

## 1.0.18

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.10 → 1.0.11
- @sap-ux/fiori-generator-shared 1.0.16 → 1.0.17
- @sap-ux/feature-toggle 1.0.3 → 1.0.4
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/telemetry 1.0.14 → 1.0.15
- @sap-ux/ui5-info 1.0.2 → 1.0.3
- @sap-ux/logger 1.0.1 → 1.0.2

## 1.0.17

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.13 → 1.0.14
- @sap-ux/fiori-generator-shared 1.0.15 → 1.0.16

## 1.0.16

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.12 → 1.0.13
- @sap-ux/fiori-generator-shared 1.0.14 → 1.0.15

## 1.0.15

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/fiori-generator-shared 1.0.13 → 1.0.14
- @sap-ux/odata-service-writer 1.0.9 → 1.0.10
- @sap-ux/telemetry 1.0.11 → 1.0.12

## 1.0.14

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.8 → 1.0.9
- @sap-ux/feature-toggle 1.0.2 → 1.0.3
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/ui5-info 1.0.1 → 1.0.2
- @sap-ux/fiori-generator-shared 1.0.12 → 1.0.13
- @sap-ux/telemetry 1.0.10 → 1.0.11

## 1.0.13

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/fiori-generator-shared 1.0.11 → 1.0.12
- @sap-ux/odata-service-writer 1.0.7 → 1.0.8
- @sap-ux/telemetry 1.0.9 → 1.0.10

## 1.0.12

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.6 → 1.0.7

## 1.0.11

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- Updated dependencies [41b3908]
    - @sap-ux/feature-toggle@1.0.2
    - @sap-ux/fiori-generator-shared@1.0.11
    - @sap-ux/odata-service-writer@1.0.6

## 1.0.10

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- Updated dependencies [7bfa518]
    - @sap-ux/telemetry@1.0.9
    - @sap-ux/fiori-generator-shared@1.0.10

## 1.0.9

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- @sap-ux/odata-service-writer@1.0.6
- @sap-ux/project-access@2.1.2
- @sap-ux/telemetry@1.0.8
- @sap-ux/fiori-generator-shared@1.0.9

## 1.0.8

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.8
    - @sap-ux/telemetry@1.0.7
    - @sap-ux/odata-service-writer@1.0.5

## 1.0.7

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- Updated dependencies [a328e14]
    - @sap-ux/fiori-generator-shared@1.0.7

## 1.0.6

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/fiori-generator-shared@1.0.6
    - @sap-ux/odata-service-writer@1.0.5
    - @sap-ux/telemetry@1.0.6

## 1.0.5

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- Updated dependencies [b326a9a]
    - @sap-ux/project-access@2.1.0
    - @sap-ux/fiori-generator-shared@1.0.5
    - @sap-ux/odata-service-writer@1.0.4
    - @sap-ux/telemetry@1.0.5

## 1.0.4

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/fiori-generator-shared@1.0.4
    - @sap-ux/guided-answers-helper@1.0.1
    - @sap-ux/odata-service-writer@1.0.3
    - @sap-ux/feature-toggle@1.0.1
    - @sap-ux/project-access@2.0.3
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/telemetry@1.0.4
    - @sap-ux/ui5-info@1.0.1
    - @sap-ux/logger@1.0.1

## 1.0.3

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- @sap-ux/odata-service-writer@1.0.2
- @sap-ux/project-access@2.0.2
- @sap-ux/telemetry@1.0.3
- @sap-ux/fiori-generator-shared@1.0.3

## 1.0.2

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- @sap-ux/telemetry@1.0.2
- @sap-ux/fiori-generator-shared@1.0.2

## 1.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/fiori-generator-shared@1.0.1
    - @sap-ux/odata-service-writer@1.0.1
    - @sap-ux/telemetry@1.0.1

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
    - @sap-ux/fiori-generator-shared@1.0.0
    - @sap-ux/guided-answers-helper@1.0.0
    - @sap-ux/odata-service-writer@1.0.0
    - @sap-ux/feature-toggle@1.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/telemetry@1.0.0
    - @sap-ux/ui5-info@1.0.0
    - @sap-ux/logger@1.0.0

## 0.13.6

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- Updated dependencies [a1c9cd7]
    - @sap-ux/guided-answers-helper@0.5.1

## 0.13.5

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- @sap-ux/telemetry@0.7.5
- @sap-ux/fiori-generator-shared@0.15.6

## 0.13.4

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.15.5
- @sap-ux/telemetry@0.7.4

## 0.13.3

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- Updated dependencies [01b70ca]
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/fiori-generator-shared@0.15.4
    - @sap-ux/odata-service-writer@0.32.2
    - @sap-ux/telemetry@0.7.3

## 0.13.2

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- @sap-ux/odata-service-writer@0.32.2
- @sap-ux/project-access@1.38.1
- @sap-ux/telemetry@0.7.2
- @sap-ux/fiori-generator-shared@0.15.3

## 0.13.1

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- Updated dependencies [63e6846]
    - @sap-ux/project-access@1.38.0
    - @sap-ux/fiori-generator-shared@0.15.2
    - @sap-ux/odata-service-writer@0.32.1
    - @sap-ux/telemetry@0.7.1

## 0.13.0

_Released: 2026-05-15T13:12:06Z_

### Minor Changes

- 2c76f8f: feat(inquirer-common): add ShowOutputTabLink and OutputTabLinkResult types; add showOutputTabLink property to YUIQuestion, InputQuestion, ListQuestion, ConfirmQuestion, CheckBoxQuestion

### Patch Changes

- Updated dependencies [2c76f8f]
    - @sap-ux/fiori-generator-shared@0.15.1

## 0.12.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/feature-toggle@0.4.0
    - @sap-ux/fiori-generator-shared@0.15.0
    - @sap-ux/guided-answers-helper@0.5.0
    - @sap-ux/logger@0.9.0
    - @sap-ux/odata-service-writer@0.32.0
    - @sap-ux/project-access@1.37.0
    - @sap-ux/telemetry@0.7.0
    - @sap-ux/ui5-info@0.14.0

## 0.11.48

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- Updated dependencies [138246a]
    - @sap-ux/odata-service-writer@0.31.15

## 0.11.47

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/feature-toggle@0.3.9
    - @sap-ux/fiori-generator-shared@0.14.2
    - @sap-ux/guided-answers-helper@0.4.3
    - @sap-ux/logger@0.8.6
    - @sap-ux/odata-service-writer@0.31.14
    - @sap-ux/project-access@1.36.5
    - @sap-ux/telemetry@0.6.106
    - @sap-ux/ui5-info@0.13.22

## 0.11.46

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/odata-service-writer@0.31.13
    - @sap-ux/project-access@1.36.4
    - @sap-ux/fiori-generator-shared@0.14.1
    - @sap-ux/telemetry@0.6.105

## 0.11.45

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- Updated dependencies [9360ea5]
    - @sap-ux/fiori-generator-shared@0.14.0

## 0.11.44

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- 678a08e: chore: upgrade axios 1.15.0 → 1.16.0 (CVE-2025-62718, CVE prototype pollution fixes)
- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/telemetry@0.6.104
    - @sap-ux/ui5-info@0.13.21
    - @sap-ux/fiori-generator-shared@0.13.105
    - @sap-ux/odata-service-writer@0.31.12
    - @sap-ux/project-access@1.36.3

## 0.11.43

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/telemetry@0.6.103
    - @sap-ux/fiori-generator-shared@0.13.104
    - @sap-ux/odata-service-writer@0.31.11
    - @sap-ux/project-access@1.36.2

## 0.11.42

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
    - @sap-ux/project-access@1.36.1
    - @sap-ux/odata-service-writer@0.31.10
    - @sap-ux/fiori-generator-shared@0.13.103
    - @sap-ux/telemetry@0.6.102

## 0.11.41

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/project-access@1.36.0
    - @sap-ux/fiori-generator-shared@0.13.102
    - @sap-ux/odata-service-writer@0.31.9
    - @sap-ux/telemetry@0.6.101

## 0.11.40

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- Updated dependencies [03d3ea1]
    - @sap-ux/project-access@1.35.21
    - @sap-ux/fiori-generator-shared@0.13.101
    - @sap-ux/odata-service-writer@0.31.8
    - @sap-ux/telemetry@0.6.100

## 0.11.39

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/fiori-generator-shared@0.13.100
    - @sap-ux/odata-service-writer@0.31.7

## 0.11.38

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- Updated dependencies [9a48e63]
    - @sap-ux/ui5-info@0.13.20

## 0.11.37

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- Updated dependencies [67d1f8b]
    - @sap-ux/telemetry@0.6.99
    - @sap-ux/fiori-generator-shared@0.13.99

## 0.11.36

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/fiori-generator-shared@0.13.98
    - @sap-ux/telemetry@0.6.98
    - @sap-ux/odata-service-writer@0.31.7

## 0.11.35

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- cc4450c: chore: upgrade axios 1.13.6 → 1.15.0 (security fix GHSA-3p68-rc4w-qgx5, GHSA-fvcv-3m26-pcqx)
- Updated dependencies [cc4450c]
    - @sap-ux/btp-utils@1.1.13
    - @sap-ux/telemetry@0.6.97
    - @sap-ux/ui5-info@0.13.19
    - @sap-ux/fiori-generator-shared@0.13.97
    - @sap-ux/odata-service-writer@0.31.7
    - @sap-ux/project-access@1.35.20

## 0.11.34

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- f1e4481: chore: upgrade lodash 4.17.23 → 4.18.1 (CVE security fix, vulnerable range <=4.17.23)
- Updated dependencies [f1e4481]
    - @sap-ux/logger@0.8.5
    - @sap-ux/fiori-generator-shared@0.13.96
    - @sap-ux/odata-service-writer@0.31.6
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/project-access@1.35.19
    - @sap-ux/telemetry@0.6.96
    - @sap-ux/ui5-info@0.13.18

## 0.11.33

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- Updated dependencies [3291f6c]
    - @sap-ux/project-access@1.35.18
    - @sap-ux/fiori-generator-shared@0.13.95
    - @sap-ux/odata-service-writer@0.31.5
    - @sap-ux/telemetry@0.6.95

## 0.11.32

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(inquirer-common): upgrade shared devDependencies (jest 30, i18next 25)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/feature-toggle@0.3.8
    - @sap-ux/fiori-generator-shared@0.13.94
    - @sap-ux/logger@0.8.4
    - @sap-ux/odata-service-writer@0.31.4
    - @sap-ux/telemetry@0.6.94
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/project-access@1.35.17
    - @sap-ux/ui5-info@0.13.17

## 0.11.31

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- Updated dependencies [e92850e]
    - @sap-ux/telemetry@0.6.93
    - @sap-ux/fiori-generator-shared@0.13.93

## 0.11.30

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/fiori-generator-shared@0.13.92
    - @sap-ux/telemetry@0.6.92
    - @sap-ux/odata-service-writer@0.31.3

## 0.11.29

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- Updated dependencies [b66e827]
    - @sap-ux/project-access@1.35.17
    - @sap-ux/fiori-generator-shared@0.13.91
    - @sap-ux/odata-service-writer@0.31.3
    - @sap-ux/telemetry@0.6.91

## 0.11.28

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(inquirer-common): upgrade runtime dependencies (axios 1.13.6, i18next 25.8.20)
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/fiori-generator-shared@0.13.90
    - @sap-ux/logger@0.8.3
    - @sap-ux/odata-service-writer@0.31.2
    - @sap-ux/project-access@1.35.16
    - @sap-ux/ui5-info@0.13.16
    - @sap-ux/telemetry@0.6.90

## 0.11.27

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- Updated dependencies [f384ace]
    - @sap-ux/project-access@1.35.15
    - @sap-ux/fiori-generator-shared@0.13.89
    - @sap-ux/odata-service-writer@0.31.1
    - @sap-ux/telemetry@0.6.89

## 0.11.26

_Released: 2026-03-20T16:07:49Z_

### Patch Changes

- Updated dependencies [25e5177]
    - @sap-ux/odata-service-writer@0.31.0
    - @sap-ux/project-access@1.35.14
    - @sap-ux/telemetry@0.6.88
    - @sap-ux/fiori-generator-shared@0.13.88

## 0.11.25

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- Updated dependencies [ae6758f]
    - @sap-ux/fiori-generator-shared@0.13.87

## 0.11.24

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/ui5-info@0.13.15
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/odata-service-writer@0.30.1
    - @sap-ux/telemetry@0.6.87

## 0.11.23

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- Updated dependencies [3edf6d7]
    - @sap-ux/odata-service-writer@0.30.0

## 0.11.22

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- Updated dependencies [d834713]
    - @sap-ux/project-access@1.35.13
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/odata-service-writer@0.29.34
    - @sap-ux/telemetry@0.6.86

## 0.11.21

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- 7c06ef0: fix(deps): update dependencies [open-ux-odata]
- Updated dependencies [2917c4c]
- Updated dependencies [7c06ef0]
- Updated dependencies [fdd57de]
    - @sap-ux/telemetry@0.6.85
    - @sap-ux/odata-service-writer@0.29.33
    - @sap-ux/project-access@1.35.12
    - @sap-ux/fiori-generator-shared@0.13.84

## 0.11.20

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- Updated dependencies [5aff25c]
    - @sap-ux/odata-service-writer@0.29.32

## 0.11.19

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- f5f9a78: fix(deps): update dependency @sap-devx/yeoman-ui-types to v1.22.0
- Updated dependencies [ac58145]
- Updated dependencies [45d4797]
    - @sap-ux/odata-service-writer@0.29.31
    - @sap-ux/logger@0.8.2
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/fiori-generator-shared@0.13.83
    - @sap-ux/project-access@1.35.11
    - @sap-ux/telemetry@0.6.84
    - @sap-ux/ui5-info@0.13.14

## 0.11.18

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- 2302698: fix(deps): update dependency @sap-ux/edmx-parser to v0.10.0
- Updated dependencies [2302698]
    - @sap-ux/odata-service-writer@0.29.30
    - @sap-ux/fiori-generator-shared@0.13.82

## 0.11.17

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- @sap-ux/odata-service-writer@0.29.29
- @sap-ux/project-access@1.35.11
- @sap-ux/telemetry@0.6.83
- @sap-ux/fiori-generator-shared@0.13.82

## 0.11.16

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/odata-service-writer@0.29.28
    - @sap-ux/project-access@1.35.10
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/telemetry@0.6.82

## 0.11.15

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/fiori-generator-shared@0.13.80
    - @sap-ux/odata-service-writer@0.29.27
    - @sap-ux/telemetry@0.6.81

## 0.11.14

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- @sap-ux/project-access@1.35.9
- @sap-ux/fiori-generator-shared@0.13.79
- @sap-ux/odata-service-writer@0.29.26
- @sap-ux/telemetry@0.6.80

## 0.11.13

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- Updated dependencies [0ecc5f1]
    - @sap-ux/project-access@1.35.8
    - @sap-ux/fiori-generator-shared@0.13.78
    - @sap-ux/odata-service-writer@0.29.25
    - @sap-ux/telemetry@0.6.79

## 0.11.12

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- @sap-ux/odata-service-writer@0.29.24
- @sap-ux/project-access@1.35.7
- @sap-ux/telemetry@0.6.78
- @sap-ux/fiori-generator-shared@0.13.77

## 0.11.11

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- ff634b0: fix(deps): update dependency @sap-ux/edmx-parser to v0.9.8
- Updated dependencies [ff634b0]
- Updated dependencies [d588c26]
    - @sap-ux/odata-service-writer@0.29.23
    - @sap-ux/feature-toggle@0.3.7
    - @sap-ux/fiori-generator-shared@0.13.76

## 0.11.10

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/fiori-generator-shared@0.13.76
    - @sap-ux/odata-service-writer@0.29.22
    - @sap-ux/telemetry@0.6.77

## 0.11.9

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- bb310dc: fix(deps): update dependency semver to v7.7.4
- Updated dependencies [c94cc8e]
- Updated dependencies [bb310dc]
- Updated dependencies [e5bc3ca]
    - @sap-ux/fiori-generator-shared@0.13.75
    - @sap-ux/odata-service-writer@0.29.21
    - @sap-ux/project-access@1.35.6
    - @sap-ux/ui5-info@0.13.13
    - @sap-ux/telemetry@0.6.76

## 0.11.8

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/odata-service-writer@0.29.20
    - @sap-ux/project-access@1.35.5
    - @sap-ux/fiori-generator-shared@0.13.74
    - @sap-ux/telemetry@0.6.75

## 0.11.7

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/fiori-generator-shared@0.13.73
    - @sap-ux/telemetry@0.6.74
    - @sap-ux/odata-service-writer@0.29.19

## 0.11.6

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.72
- @sap-ux/odata-service-writer@0.29.19
- @sap-ux/project-access@1.35.4
- @sap-ux/telemetry@0.6.73

## 0.11.5

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.71
- @sap-ux/telemetry@0.6.72

## 0.11.4

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- Updated dependencies [346f09c]
    - @sap-ux/project-access@1.35.3
    - @sap-ux/fiori-generator-shared@0.13.70
    - @sap-ux/odata-service-writer@0.29.18
    - @sap-ux/telemetry@0.6.71

## 0.11.3

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- Updated dependencies [d2b772d]
    - @sap-ux/project-access@1.35.2
    - @sap-ux/fiori-generator-shared@0.13.69
    - @sap-ux/odata-service-writer@0.29.17
    - @sap-ux/telemetry@0.6.70

## 0.11.2

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- 2fc459c: Upgrade axios
- Updated dependencies [2fc459c]
    - @sap-ux/btp-utils@1.1.8
    - @sap-ux/telemetry@0.6.69
    - @sap-ux/ui5-info@0.13.12
    - @sap-ux/fiori-generator-shared@0.13.68
    - @sap-ux/odata-service-writer@0.29.16
    - @sap-ux/project-access@1.35.1

## 0.11.1

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- 1ad56d1: Fix for previous errors shown as info under services selection prompt

## 0.11.0

_Released: 2026-02-09T11:21:43Z_

### Minor Changes

- a5ecd7f: Moved the minimal set of helper functions needed for getTableCapabilitiesByEntitySet into project-access, added that new capability aggregator, and refactored odata-service-inquirer and inquirer-common to use the new API.

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/project-access@1.35.0
    - @sap-ux/fiori-generator-shared@0.13.67
    - @sap-ux/odata-service-writer@0.29.15
    - @sap-ux/telemetry@0.6.68

## 0.10.26

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.66
- @sap-ux/odata-service-writer@0.29.14
- @sap-ux/telemetry@0.6.67

## 0.10.25

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.65
- @sap-ux/telemetry@0.6.66

## 0.10.24

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.64
- @sap-ux/telemetry@0.6.65

## 0.10.23

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- ad321ab: fix(deps): update dependency semver to v7.7.3
- Updated dependencies [ad321ab]
    - @sap-ux/fiori-generator-shared@0.13.63
    - @sap-ux/odata-service-writer@0.29.13
    - @sap-ux/ui5-info@0.13.11
    - @sap-ux/telemetry@0.6.64

## 0.10.22

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- 9f11dd2: chore - address audit issues
- Updated dependencies [9f11dd2]
    - @sap-ux/feature-toggle@0.3.6
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/fiori-generator-shared@0.13.62
    - @sap-ux/telemetry@0.6.63
    - @sap-ux/odata-service-writer@0.29.12

## 0.10.21

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/odata-service-writer@0.29.12
    - @sap-ux/fiori-generator-shared@0.13.61
    - @sap-ux/telemetry@0.6.62

## 0.10.20

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- ea7a16c: Fix Extend lodash vulnerability
- Updated dependencies [ea7a16c]
    - @sap-ux/logger@0.8.1
    - @sap-ux/odata-service-writer@0.29.11
    - @sap-ux/fiori-generator-shared@0.13.60
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/telemetry@0.6.61
    - @sap-ux/ui5-info@0.13.10

## 0.10.19

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- Updated dependencies [6d71400]
    - @sap-ux/odata-service-writer@0.29.10
    - @sap-ux/ui5-info@0.13.9
    - @sap-ux/fiori-generator-shared@0.13.59
    - @sap-ux/telemetry@0.6.60

## 0.10.18

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.58
- @sap-ux/telemetry@0.6.59

## 0.10.17

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- Updated dependencies [c707af1]
    - @sap-ux/telemetry@0.6.58
    - @sap-ux/fiori-generator-shared@0.13.57

## 0.10.16

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- d11943d: fix(deps): update dependency i18next to v25.8.0
- Updated dependencies [d11943d]
    - @sap-ux/fiori-generator-shared@0.13.56
    - @sap-ux/odata-service-writer@0.29.9

## 0.10.15

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.55
- @sap-ux/telemetry@0.6.57

## 0.10.14

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- Updated dependencies [9aad34c]
    - @sap-ux/ui5-info@0.13.8

## 0.10.13

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- @sap-ux/odata-service-writer@0.29.8
- @sap-ux/telemetry@0.6.56
- @sap-ux/fiori-generator-shared@0.13.54

## 0.10.12

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.53
- @sap-ux/telemetry@0.6.55

## 0.10.11

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.52
- @sap-ux/odata-service-writer@0.29.7
- @sap-ux/telemetry@0.6.54

## 0.10.10

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.51
- @sap-ux/odata-service-writer@0.29.6
- @sap-ux/telemetry@0.6.53

## 0.10.9

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.50
- @sap-ux/odata-service-writer@0.29.5
- @sap-ux/telemetry@0.6.52

## 0.10.8

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- e111d0d: fix sonar issues
    - @sap-ux/fiori-generator-shared@0.13.49
    - @sap-ux/odata-service-writer@0.29.4
    - @sap-ux/telemetry@0.6.51

## 0.10.7

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- 2204ad3: fix(deps): update dependencies @sap-ux/annotation-converter to v0.10.19 and @sap-ux/vocabularies-types to v0.14.5
- Updated dependencies [2204ad3]
    - @sap-ux/odata-service-writer@0.29.3
    - @sap-ux/fiori-generator-shared@0.13.48

## 0.10.6

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- 6382440: update error map to add EPROTO code

## 0.10.5

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- Updated dependencies [03598eb]
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/ui5-info@0.13.7

## 0.10.4

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- Updated dependencies [62bb798]
    - @sap-ux/fiori-generator-shared@0.13.47

## 0.10.3

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/telemetry@0.6.50
    - @sap-ux/ui5-info@0.13.6
    - @sap-ux/odata-service-writer@0.29.2

## 0.10.2

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/odata-service-writer@0.29.1
    - @sap-ux/telemetry@0.6.49
    - @sap-ux/ui5-info@0.13.5
    - @sap-ux/logger@0.7.3
    - @sap-ux/fiori-generator-shared@0.13.45
    - @sap-ux/btp-utils@1.1.6

## 0.10.1

_Released: 2025-12-18T13:13:52Z_

### Patch Changes

- Updated dependencies [691ab27]
    - @sap-ux/odata-service-writer@0.29.0

## 0.10.0

_Released: 2025-12-18T08:56:52Z_

### Minor Changes

- 5287327: Updated @sap-ux/annotation-converter to version 0.10.9 and @sap-ux/vocabularies-types to version 0.13.2 across multiple packages. These changes ensure that the latest versions with potential fixes and enhancements are used.

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/odata-service-writer@0.28.0
    - @sap-ux/fiori-generator-shared@0.13.44

## 0.9.17

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.44
- @sap-ux/telemetry@0.6.48

## 0.9.16

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/fiori-generator-shared@0.13.43
    - @sap-ux/guided-answers-helper@0.4.2
    - @sap-ux/odata-service-writer@0.27.38
    - @sap-ux/feature-toggle@0.3.5
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/telemetry@0.6.47
    - @sap-ux/ui5-info@0.13.4
    - @sap-ux/logger@0.7.2

## 0.9.15

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.42
- @sap-ux/odata-service-writer@0.27.37
- @sap-ux/telemetry@0.6.46

## 0.9.14

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- Updated dependencies [e1647fe]
    - @sap-ux/odata-service-writer@0.27.36

## 0.9.13

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.41
- @sap-ux/odata-service-writer@0.27.35
- @sap-ux/telemetry@0.6.45

## 0.9.12

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.40
- @sap-ux/odata-service-writer@0.27.34
- @sap-ux/telemetry@0.6.44

## 0.9.11

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- Updated dependencies [037a430]
    - @sap-ux/telemetry@0.6.43
    - @sap-ux/fiori-generator-shared@0.13.39
    - @sap-ux/odata-service-writer@0.27.33

## 0.9.10

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- Updated dependencies [d202c17]
    - @sap-ux/fiori-generator-shared@0.13.38

## 0.9.9

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.37
- @sap-ux/odata-service-writer@0.27.33
- @sap-ux/telemetry@0.6.42

## 0.9.8

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.36
- @sap-ux/odata-service-writer@0.27.32
- @sap-ux/telemetry@0.6.41

## 0.9.7

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/odata-service-writer@0.27.31
    - @sap-ux/fiori-generator-shared@0.13.35
    - @sap-ux/telemetry@0.6.40

## 0.9.6

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- Updated dependencies [1c45a4d]
    - @sap-ux/ui5-info@0.13.3

## 0.9.5

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- 597834f: chore - update "@sap-ux/annotation-converter": "0.10.8" and "@sap-ux/vocabularies-types": "0.13.1"

## 0.9.4

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.34
- @sap-ux/odata-service-writer@0.27.30
- @sap-ux/telemetry@0.6.39

## 0.9.3

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- Updated dependencies [fef7496]
    - @sap-ux/ui5-info@0.13.2

## 0.9.2

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- Updated dependencies [56235f8]
    - @sap-ux/telemetry@0.6.38
    - @sap-ux/fiori-generator-shared@0.13.33

## 0.9.1

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/fiori-generator-shared@0.13.32
    - @sap-ux/guided-answers-helper@0.4.1
    - @sap-ux/odata-service-writer@0.27.29
    - @sap-ux/feature-toggle@0.3.4
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/telemetry@0.6.37
    - @sap-ux/ui5-info@0.13.1
    - @sap-ux/logger@0.7.1

## 0.9.0

_Released: 2025-11-03T10:50:00Z_

### Minor Changes

- 4ddcff3: Add a message for the Tree table default. Move and export shouldUseAnalyticalTable() for use in other repos.

## 0.8.10

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.31
- @sap-ux/telemetry@0.6.36

## 0.8.9

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.30
- @sap-ux/telemetry@0.6.35

## 0.8.8

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.29
- @sap-ux/telemetry@0.6.34

## 0.8.7

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.28
- @sap-ux/telemetry@0.6.33

## 0.8.6

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- Updated dependencies [fa9580c]
    - @sap-ux/feature-toggle@0.3.3
    - @sap-ux/fiori-generator-shared@0.13.27

## 0.8.5

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.27
- @sap-ux/telemetry@0.6.32

## 0.8.4

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- 06bc541: Check Transformations for Analytical default table.

## 0.8.3

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.26
- @sap-ux/telemetry@0.6.31

## 0.8.2

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.25
- @sap-ux/telemetry@0.6.30

## 0.8.1

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- Updated dependencies [d4dabbd]
    - @sap-ux/fiori-generator-shared@0.13.24

## 0.8.0

_Released: 2025-10-15T16:45:46Z_

### Minor Changes

- 4053369: Determine the default table type based on the service capabilities. Auto-populate qualifier from RecursiveHierarchy annotation if available.

## 0.7.51

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- Updated dependencies [bacaf93]
    - @sap-ux/fiori-generator-shared@0.13.23
    - @sap-ux/feature-toggle@0.3.2
    - @sap-ux/telemetry@0.6.29

## 0.7.50

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- Updated dependencies [bba16a6]
    - @sap-ux/ui5-info@0.13.0

## 0.7.49

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- @sap-ux/telemetry@0.6.28
- @sap-ux/fiori-generator-shared@0.13.22

## 0.7.48

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- @sap-ux/telemetry@0.6.27
- @sap-ux/fiori-generator-shared@0.13.21

## 0.7.47

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/fiori-generator-shared@0.13.20
    - @sap-ux/btp-utils@1.1.4
    - @sap-ux/telemetry@0.6.26
    - @sap-ux/ui5-info@0.12.4

## 0.7.46

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- @sap-ux/telemetry@0.6.25
- @sap-ux/fiori-generator-shared@0.13.19

## 0.7.45

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/fiori-generator-shared@0.13.18
    - @sap-ux/telemetry@0.6.24

## 0.7.44

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- 9872384: Upgrade axios module
- Updated dependencies [9872384]
    - @sap-ux/btp-utils@1.1.2
    - @sap-ux/telemetry@0.6.23
    - @sap-ux/ui5-info@0.12.3
    - @sap-ux/fiori-generator-shared@0.13.17

## 0.7.43

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.16
- @sap-ux/telemetry@0.6.22

## 0.7.42

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.15
- @sap-ux/telemetry@0.6.21

## 0.7.41

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- @sap-ux/telemetry@0.6.20
- @sap-ux/fiori-generator-shared@0.13.14

## 0.7.40

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- Updated dependencies [3c094af]
    - @sap-ux/fiori-generator-shared@0.13.13

## 0.7.39

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- Updated dependencies [04d2103]
    - @sap-ux/feature-toggle@0.3.1
    - @sap-ux/fiori-generator-shared@0.13.12

## 0.7.38

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- @sap-ux/telemetry@0.6.19
- @sap-ux/fiori-generator-shared@0.13.12

## 0.7.37

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- 4cfebaf: Update axios module
- Updated dependencies [4cfebaf]
    - @sap-ux/btp-utils@1.1.1
    - @sap-ux/telemetry@0.6.18
    - @sap-ux/ui5-info@0.12.2
    - @sap-ux/fiori-generator-shared@0.13.11

## 0.7.36

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- @sap-ux/telemetry@0.6.17
- @sap-ux/fiori-generator-shared@0.13.10

## 0.7.35

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- @sap-ux/telemetry@0.6.16
- @sap-ux/fiori-generator-shared@0.13.9

## 0.7.34

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.8
- @sap-ux/telemetry@0.6.15

## 0.7.33

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- Updated dependencies [b6ce4a2]
    - @sap-ux/guided-answers-helper@0.4.0

## 0.7.32

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- Updated dependencies [18a5ee2]
    - @sap-ux/telemetry@0.6.14
    - @sap-ux/fiori-generator-shared@0.13.7

## 0.7.31

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- @sap-ux/telemetry@0.6.13
- @sap-ux/fiori-generator-shared@0.13.6

## 0.7.30

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- 9fa7f0b: move aggregration entity helpers to inq-common

## 0.7.29

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.5
- @sap-ux/telemetry@0.6.12

## 0.7.28

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.4
- @sap-ux/telemetry@0.6.11

## 0.7.27

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- Updated dependencies [ca44076]
    - @sap-ux/fiori-generator-shared@0.13.3

## 0.7.26

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- Updated dependencies [07d4e25]
    - @sap-ux/ui5-info@0.12.1

## 0.7.25

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- Updated dependencies [485ae8d]
    - @sap-ux/guided-answers-helper@0.3.1

## 0.7.24

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- Updated dependencies [d75db00]
    - @sap-ux/fiori-generator-shared@0.13.2

## 0.7.23

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.1
- @sap-ux/telemetry@0.6.10

## 0.7.22

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- Updated dependencies [58abe82]
    - @sap-ux/fiori-generator-shared@0.13.0

## 0.7.21

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/fiori-generator-shared@0.12.16
    - @sap-ux/telemetry@0.6.9

## 0.7.20

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- @sap-ux/telemetry@0.6.8
- @sap-ux/fiori-generator-shared@0.12.15

## 0.7.19

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.12.14
- @sap-ux/telemetry@0.6.7

## 0.7.18

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
    - @sap-ux/fiori-generator-shared@0.12.13

## 0.7.17

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.12.12
- @sap-ux/telemetry@0.6.6

## 0.7.16

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- @sap-ux/telemetry@0.6.5
- @sap-ux/fiori-generator-shared@0.12.11

## 0.7.15

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- Updated dependencies [4fef16a]
    - @sap-ux/fiori-generator-shared@0.12.10

## 0.7.14

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.12.9
- @sap-ux/telemetry@0.6.4

## 0.7.13

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- Updated dependencies [163522f]
    - @sap-ux/fiori-generator-shared@0.12.8

## 0.7.12

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- 20cc54f: enhance theme retrieval for latest UI5 versions
- Updated dependencies [20cc54f]
    - @sap-ux/ui5-info@0.12.0

## 0.7.11

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- Updated dependencies [7f35f6c]
    - @sap-ux/ui5-info@0.11.1

## 0.7.10

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- bf752f3: Adds more specific cert error messages with GA links.

## 0.7.9

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- Updated dependencies [4e6c22e]
    - @sap-ux/fiori-generator-shared@0.12.7

## 0.7.8

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- d6943aa: Adds GA link to deploy.

## 0.7.7

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- Updated dependencies [95a816d]
    - @sap-ux/fiori-generator-shared@0.12.6

## 0.7.6

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- Updated dependencies [15ec5c4]
    - @sap-ux/fiori-generator-shared@0.12.5

## 0.7.5

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- Updated dependencies [91726b0]
    - @sap-ux/fiori-generator-shared@0.12.4

## 0.7.4

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- @sap-ux/telemetry@0.6.3
- @sap-ux/fiori-generator-shared@0.12.3

## 0.7.3

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- Updated dependencies [ac55cca]
    - @sap-ux/fiori-generator-shared@0.12.2
    - @sap-ux/telemetry@0.6.2

## 0.7.2

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- b3fe5b8: Adds support for bypassing cert errors in limited situations

## 0.7.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- 66b88e1: updates types for ui5 app inquirer
    - @sap-ux/telemetry@0.6.1
    - @sap-ux/fiori-generator-shared@0.12.1

## 0.7.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/fiori-generator-shared@0.12.0
    - @sap-ux/guided-answers-helper@0.3.0
    - @sap-ux/feature-toggle@0.3.0
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/telemetry@0.6.0
    - @sap-ux/ui5-info@0.11.0
    - @sap-ux/logger@0.7.0

## 0.6.43

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- Updated dependencies [5585f0d]
    - @sap-ux/feature-toggle@0.2.4

## 0.6.42

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.11.3
- @sap-ux/telemetry@0.5.78

## 0.6.41

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- Updated dependencies [2050952]
    - @sap-ux/ui5-info@0.10.1

## 0.6.40

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- Updated dependencies [c64de75]
    - @sap-ux/ui5-info@0.10.0

## 0.6.39

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- @sap-ux/telemetry@0.5.77
- @sap-ux/fiori-generator-shared@0.11.2

## 0.6.38

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.11.1
- @sap-ux/telemetry@0.5.76

## 0.6.37

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/fiori-generator-shared@0.11.0
    - @sap-ux/telemetry@0.5.75

## 0.6.36

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- Updated dependencies [e5f4915]
    - @sap-ux/guided-answers-helper@0.2.2

## 0.6.35

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- Updated dependencies [9392ebd]
    - @sap-ux/telemetry@0.5.74
    - @sap-ux/fiori-generator-shared@0.10.2

## 0.6.34

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3
    - @sap-ux/fiori-generator-shared@0.10.1
    - @sap-ux/telemetry@0.5.73

## 0.6.33

_Released: 2025-04-10T13:52:38Z_

### Patch Changes

- Updated dependencies [23e055a]
    - @sap-ux/fiori-generator-shared@0.10.0

## 0.6.32

_Released: 2025-03-26T12:15:41Z_

### Patch Changes

- ced5edf: feat(generator-adp): Create a yeoman package for Adaptation Project generator

## 0.6.31

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.9.11
- @sap-ux/telemetry@0.5.72

## 0.6.30

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- @sap-ux/telemetry@0.5.71
- @sap-ux/fiori-generator-shared@0.9.10

## 0.6.29

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- 011c8c5: fix(deps): update dependency axios to v1.8.2 [security]
- Updated dependencies [011c8c5]
    - @sap-ux/btp-utils@1.0.2
    - @sap-ux/telemetry@0.5.70
    - @sap-ux/ui5-info@0.9.1
    - @sap-ux/fiori-generator-shared@0.9.9

## 0.6.28

_Released: 2025-03-06T16:16:20Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.9.8
- @sap-ux/telemetry@0.5.69

## 0.6.27

_Released: 2025-03-05T11:16:53Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.9.7
- @sap-ux/telemetry@0.5.68

## 0.6.26

_Released: 2025-03-05T09:14:02Z_

### Patch Changes

- @sap-ux/telemetry@0.5.67
- @sap-ux/fiori-generator-shared@0.9.6

## 0.6.25

_Released: 2025-03-04T08:55:15Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.9.5
- @sap-ux/telemetry@0.5.66

## 0.6.24

_Released: 2025-03-03T11:06:12Z_

### Patch Changes

- Updated dependencies [d47a1b1]
    - @sap-ux/fiori-generator-shared@0.9.4

## 0.6.23

_Released: 2025-02-28T15:10:48Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.9.3
- @sap-ux/telemetry@0.5.65

## 0.6.22

_Released: 2025-02-27T19:24:50Z_

### Patch Changes

- Updated dependencies [88520b4]
    - @sap-ux/ui5-info@0.9.0

## 0.6.21

_Released: 2025-02-27T14:15:03Z_

### Patch Changes

- Updated dependencies [4b8577f]
    - @sap-ux/telemetry@0.5.64
    - @sap-ux/fiori-generator-shared@0.9.2

## 0.6.20

_Released: 2025-02-27T08:22:17Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.9.1
- @sap-ux/telemetry@0.5.63

## 0.6.19

_Released: 2025-02-24T09:17:17Z_

### Patch Changes

- Updated dependencies [fffc3a7]
    - @sap-ux/fiori-generator-shared@0.9.0

## 0.6.18

_Released: 2025-02-17T13:42:22Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.8.1
- @sap-ux/telemetry@0.5.62

## 0.6.17

_Released: 2025-02-13T17:39:11Z_

### Patch Changes

- Updated dependencies [fb4e328]
    - @sap-ux/fiori-generator-shared@0.8.0

## 0.6.16

_Released: 2025-02-13T10:58:34Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.7.29
- @sap-ux/telemetry@0.5.61

## 0.6.15

_Released: 2025-02-07T19:58:32Z_

### Patch Changes

- @sap-ux/telemetry@0.5.60
- @sap-ux/fiori-generator-shared@0.7.28

## 0.6.14

_Released: 2025-02-05T17:08:20Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.7.27
- @sap-ux/telemetry@0.5.59

## 0.6.13

_Released: 2025-02-05T14:44:29Z_

### Patch Changes

- Updated dependencies [65f15d9]
    - @sap-ux/btp-utils@1.0.1
    - @sap-ux/fiori-generator-shared@0.7.26
    - @sap-ux/telemetry@0.5.58

## 0.6.12

_Released: 2025-02-04T15:39:07Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.7.25
- @sap-ux/telemetry@0.5.57

## 0.6.11

_Released: 2025-02-04T14:25:43Z_

### Patch Changes

- Updated dependencies [9980073]
    - @sap-ux/btp-utils@1.0.0
    - @sap-ux/fiori-generator-shared@0.7.24
    - @sap-ux/telemetry@0.5.56

## 0.6.10

_Released: 2025-01-30T10:04:50Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.7.23
- @sap-ux/telemetry@0.5.55

## 0.6.9

_Released: 2025-01-29T17:41:08Z_

### Patch Changes

- 5e3a5f8: Adds support for `showCollaborativeDraftWarning` option

## 0.6.8

_Released: 2025-01-29T13:31:31Z_

### Patch Changes

- Updated dependencies [df2d965]
    - @sap-ux/btp-utils@0.18.0
    - @sap-ux/fiori-generator-shared@0.7.22
    - @sap-ux/telemetry@0.5.54

## 0.6.7

_Released: 2025-01-28T09:20:06Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.7.21
- @sap-ux/telemetry@0.5.53

## 0.6.6

_Released: 2025-01-27T18:57:16Z_

### Patch Changes

- @sap-ux/telemetry@0.5.52
- @sap-ux/fiori-generator-shared@0.7.20

## 0.6.5

_Released: 2025-01-22T17:11:37Z_

### Patch Changes

- 080bda2: Adds new GA link for 504
- Updated dependencies [080bda2]
    - @sap-ux/guided-answers-helper@0.2.1

## 0.6.4

_Released: 2025-01-16T02:22:29Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.7.19
- @sap-ux/telemetry@0.5.51

## 0.6.3

_Released: 2025-01-08T15:30:03Z_

### Patch Changes

- 40ba546: Add support to read additional ABAP service types

## 0.6.2

_Released: 2025-01-08T11:51:44Z_

### Patch Changes

- dac696a: Fix for incorrect error messsages connecting to destinations. Correct incorrect GA node name.
- Updated dependencies [dac696a]
    - @sap-ux/guided-answers-helper@0.2.0

## 0.6.1

_Released: 2024-12-20T15:43:15Z_

### Patch Changes

- Updated dependencies [fe0878d]
    - @sap-ux/fiori-generator-shared@0.7.18

## 0.6.0

_Released: 2024-12-19T17:24:19Z_

### Minor Changes

- 112d29a: Include the name label for default UI5 choice

## 0.5.15

_Released: 2024-12-18T10:32:41Z_

### Patch Changes

- f8dda3b: Fix for multiple issues relating to prompt validations

## 0.5.14

_Released: 2024-12-17T15:31:53Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.7.17
- @sap-ux/telemetry@0.5.50

## 0.5.13

_Released: 2024-12-17T13:32:02Z_

### Patch Changes

- Updated dependencies [cb54b44]
    - @sap-ux/btp-utils@0.17.2
    - @sap-ux/fiori-generator-shared@0.7.16
    - @sap-ux/telemetry@0.5.49

## 0.5.12

_Released: 2024-12-10T16:04:29Z_

### Patch Changes

- @sap-ux/telemetry@0.5.48
- @sap-ux/fiori-generator-shared@0.7.15

## 0.5.11

_Released: 2024-12-10T14:32:00Z_

### Patch Changes

- 0c64478: feat: Enhance extracted FLP prompts to support ADP scenario

## 0.5.10

_Released: 2024-12-10T11:51:29Z_

### Patch Changes

- Updated dependencies [1bb4d48]
    - @sap-ux/fiori-generator-shared@0.7.14

## 0.5.9

_Released: 2024-12-06T21:07:01Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.7.13
- @sap-ux/telemetry@0.5.47

## 0.5.8

_Released: 2024-12-04T15:30:32Z_

### Patch Changes

- 307706e: move GA link code in inq-common, add node in GA helper
- Updated dependencies [307706e]
    - @sap-ux/guided-answers-helper@0.1.1

## 0.5.7

_Released: 2024-12-04T12:27:41Z_

### Patch Changes

- 2359524: align versions of cf-tools
- Updated dependencies [2359524]
    - @sap-ux/btp-utils@0.17.1
    - @sap-ux/fiori-generator-shared@0.7.12
    - @sap-ux/telemetry@0.5.46

## 0.5.6

_Released: 2024-12-04T11:05:53Z_

### Patch Changes

- Updated dependencies [d04a40e]
    - @sap-ux/feature-toggle@0.2.3

## 0.5.5

_Released: 2024-12-02T16:28:38Z_

### Patch Changes

- @sap-ux/telemetry@0.5.45
- @sap-ux/fiori-generator-shared@0.7.11

## 0.5.4

_Released: 2024-11-21T11:48:14Z_

### Patch Changes

- 74dc5fe: Fix CAP loading errors messages

## 0.5.3

_Released: 2024-11-19T13:21:01Z_

### Patch Changes

- Updated dependencies [575ff89]
    - @sap-ux/fiori-generator-shared@0.7.10

## 0.5.2

_Released: 2024-11-18T22:28:16Z_

### Patch Changes

- Updated dependencies [a62ff25]
    - @sap-ux/btp-utils@0.17.0
    - @sap-ux/fiori-generator-shared@0.7.9
    - @sap-ux/telemetry@0.5.44

## 0.5.1

_Released: 2024-11-18T20:38:37Z_

### Patch Changes

- @sap-ux/telemetry@0.5.43
- @sap-ux/fiori-generator-shared@0.7.8

## 0.5.0

_Released: 2024-11-14T17:04:56Z_

### Minor Changes

- 2886db3: Moves `getCFAbapServiceChoices` to inquirer-common and exports.

### Patch Changes

- Updated dependencies [2886db3]
    - @sap-ux/fiori-generator-shared@0.7.7

## 0.4.10

_Released: 2024-11-01T07:47:25Z_

### Patch Changes

- Updated dependencies [1cccbf1]
    - @sap-ux/ui5-info@0.8.3

## 0.4.9

_Released: 2024-10-30T13:01:12Z_

### Patch Changes

- Updated dependencies [cd28744]
    - @sap-ux/ui5-info@0.8.2

## 0.4.8

_Released: 2024-10-24T14:04:35Z_

### Patch Changes

- 02e4f29: add resource bundle for inquirer common in consumers

## 0.4.7

_Released: 2024-10-23T12:50:19Z_

### Patch Changes

- d29b1a3: update ui5 default version logic

## 0.4.6

_Released: 2024-08-19T09:48:14Z_

### Patch Changes

- Updated dependencies [9c8dc5c]
    - @sap-ux/ui5-info@0.8.1

## 0.4.5

_Released: 2024-08-16T10:46:05Z_

### Patch Changes

- Updated dependencies [cc1ac72]
    - @sap-ux/ui5-info@0.8.0

## 0.4.4

_Released: 2024-08-08T13:01:35Z_

### Patch Changes

- Updated dependencies [4fcb6fe]
    - @sap-ux/ui5-info@0.7.1

## 0.4.3

_Released: 2024-08-01T10:59:20Z_

### Patch Changes

- 7ae8207: Add Adaptation Project's OData Service and SAPUI5 Model prompting

## 0.4.2

_Released: 2024-07-22T13:28:51Z_

### Patch Changes

- Updated dependencies [6ebfae0]
    - @sap-ux/ui5-info@0.7.0

## 0.4.1

_Released: 2024-07-18T11:50:01Z_

### Patch Changes

- 108336f: Adds prompts for abap on premise systems to odata-service-inquirer

## 0.4.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/ui5-info@0.6.0

## 0.3.1

_Released: 2024-06-27T07:14:34Z_

### Patch Changes

- 65bfb244: Add Adaptation Project's Change Data Source generator prompting

## 0.3.0

_Released: 2024-06-17T12:35:55Z_

### Minor Changes

- 1ea831d5: Adds support for service url prompting

## 0.2.8

_Released: 2024-05-10T15:53:32Z_

### Patch Changes

- Updated dependencies [5d4c0dec]
    - @sap-ux/ui5-info@0.5.0

## 0.2.7

_Released: 2024-05-03T11:39:22Z_

### Patch Changes

- 4098bed2: Moves some prompting code to inquirer-common. Adds new module odata-service-inquirer

## 0.2.6

_Released: 2024-04-16T14:18:28Z_

### Patch Changes

- f8b24a3a: fix additional msgs and readme

## 0.2.5

_Released: 2024-04-16T13:12:31Z_

### Patch Changes

- Updated dependencies [148d011a]
    - @sap-ux/ui5-info@0.4.0

## 0.2.4

_Released: 2024-04-15T16:20:25Z_

### Patch Changes

- 98496d57: adds new module @sap-ux/ui5-library-reference-inquirer

## 0.2.3

_Released: 2024-03-22T12:43:23Z_

### Patch Changes

- c17bc130: When passing a default UI5 version its availability will be verified before offering as a choice

## 0.2.2

_Released: 2024-03-22T08:51:54Z_

### Patch Changes

- 61b46bc8: Security upgrade fixes
- Updated dependencies [61b46bc8]
    - @sap-ux/ui5-info@0.3.3

## 0.2.1

_Released: 2024-03-21T17:43:52Z_

### Patch Changes

- 9da2dbb8: export extendAdditionalMessages from inquirer common module

## 0.2.0

### Minor Changes

- 1affcec6: New modules, first release
