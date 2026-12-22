# @sap-ux/generator-odata-downloader

## 0.3.79

### Patch Changes

#### Release Date

2026-12-22

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/store [[b0dd262](https://github.com/SAP/open-ux-tools/commit/b0dd2621e48b25fc1adaf54b4396ba9ea7e7ed04)]

#### Release Date

2026-12-22

#### Workspace Updates

- @sap-ux/store 2.0.10 → 2.0.11
- @sap-ux/fiori-generator-shared 1.4.12 → 1.4.13
- @sap-ux/odata-service-inquirer 3.4.1 → 3.4.2
- @sap-ux/telemetry 2.0.24 → 2.0.25
- @sap-ux/ui5-config 1.0.15 → 1.0.15
- @sap-ux/inquirer-common 1.1.1 → 1.1.2

## 0.3.78

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/project-input-validator [[5b60d77](https://github.com/SAP/open-ux-tools/commit/5b60d776d2fa2b51bce00758026271f977343fc2)]

#### Release Date

2026-12-21

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.4.0 → 3.4.1

## 0.3.77

### Patch Changes

#### Release Date

2026-12-18

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/store and @sap-ux/odata-service-inquirer [[5188269](https://github.com/SAP/open-ux-tools/commit/5188269e97c22a9b864a6f36de5b8d20a0ff7de7)]

#### Release Date

2026-12-18

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.3.0 → 3.4.0
- @sap-ux/store 2.0.9 → 2.0.10
- @sap-ux/ui5-config 1.0.14 → 1.0.15
- @sap-ux/fiori-generator-shared 1.4.11 → 1.4.12
- @sap-ux/telemetry 2.0.23 → 2.0.24
- @sap-ux/mockserver-config-writer 1.0.32 → 1.0.33
- @sap-ux/odata-service-writer 1.0.35 → 1.0.36
- @sap-ux/project-access 2.3.10 → 2.3.11
- @sap-ux/inquirer-common 1.1.0 → 1.1.1
- @sap-ux/axios-extension 2.2.0 → 2.2.0

## 0.3.76

### Patch Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.66 → 1.1.0
- @sap-ux/odata-service-inquirer 3.2.44 → 3.3.0

## 0.3.75

### Patch Changes

#### Release Date

2026-12-10

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/telemetry [[0bfd3be](https://github.com/SAP/open-ux-tools/commit/0bfd3be80eb0cd31f0e4e655010c00683dfd7869)]

#### Workspace Updates

- @sap-ux/telemetry 2.0.22 → 2.0.23
- @sap-ux/fiori-generator-shared 1.4.10 → 1.4.11
- @sap-ux/inquirer-common 1.0.65 → 1.0.66
- @sap-ux/odata-service-inquirer 3.2.43 → 3.2.44

## 0.3.74

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/project-access [[900431c](https://github.com/SAP/open-ux-tools/commit/900431c2f685daa378f7f753038af29a4134eff1)]

#### Release Date

2026-12-10

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/fiori-generator-shared 1.4.9 → 1.4.10
- @sap-ux/inquirer-common 1.0.64 → 1.0.65
- @sap-ux/mockserver-config-writer 1.0.31 → 1.0.32
- @sap-ux/odata-service-inquirer 3.2.42 → 3.2.43
- @sap-ux/odata-service-writer 1.0.34 → 1.0.35
- @sap-ux/telemetry 2.0.21 → 2.0.22

## 0.3.73

### Patch Changes

#### Release Date

2026-12-08

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/axios-extension [[34c031a](https://github.com/SAP/open-ux-tools/commit/34c031afc361746e32e3aef00bc21daae9676d43)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.2.0
- @sap-ux/fiori-generator-shared 1.4.8 → 1.4.9
- @sap-ux/odata-service-inquirer 3.2.41 → 3.2.42
- @sap-ux/odata-service-writer 1.0.34 → 1.0.34
- @sap-ux/inquirer-common 1.0.63 → 1.0.64

## 0.3.72

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/ui5-config and @sap-ux/adp-tooling (js-yaml 5) [[1db2adf](https://github.com/SAP/open-ux-tools/commit/1db2adf622425851bca6e067821ed910f3e1fed9)]

#### Release Date

2026-12-04

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/project-access, @sap-ux/project-input-validator [[cc6c2c6](https://github.com/SAP/open-ux-tools/commit/cc6c2c6ed2b1b61008744e9083d841fa0338873a)]

#### Release Date

2026-12-04

#### Workspace Updates

- @sap-ux/ui5-config 1.0.13 → 1.0.14
- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/mockserver-config-writer 1.0.30 → 1.0.31
- @sap-ux/odata-service-writer 1.0.33 → 1.0.34
- @sap-ux/telemetry 2.0.20 → 2.0.21
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.7 → 1.4.8
- @sap-ux/inquirer-common 1.0.62 → 1.0.63
- @sap-ux/odata-service-inquirer 3.2.40 → 3.2.41

## 0.3.71

### Patch Changes

#### Dependency Updates

- Upgrade @types/lodash 4.17.26→4.17.27, @types/react-redux 7.1.34→7.1.35, @types/estree 1.0.9→1.0.10, @types/folder-hash 4.0.4→4.0.5, vscode-languageserver-textdocument 1.0.15→1.0.16, vscode-languageserver-types 3.18.5→3.18.6 [[868a818](https://github.com/SAP/open-ux-tools/commit/868a8182f5e2315570dd4c861417c2bd3db13d35)]

#### Release Date

2026-12-04

#### Workspace Updates

- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/odata-service-inquirer 3.2.39 → 3.2.40
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.6 → 1.4.7
- @sap-ux/inquirer-common 1.0.61 → 1.0.62
- @sap-ux/mockserver-config-writer 1.0.29 → 1.0.30
- @sap-ux/odata-service-writer 1.0.32 → 1.0.33
- @sap-ux/telemetry 2.0.19 → 2.0.20

## 0.3.70

### Patch Changes

#### Release Date

2026-12-03

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/axios-extension [[c7148d1](https://github.com/SAP/open-ux-tools/commit/c7148d170e3202bcc74e1d46119d8ee8183458bf)]

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/odata-service-inquirer [[cc81d7f](https://github.com/SAP/open-ux-tools/commit/cc81d7fa306327afb4bcb828bd9ef465ccd91188)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.11 → 2.1.12
- @sap-ux/odata-service-inquirer 3.2.38 → 3.2.39
- @sap-ux/fiori-generator-shared 1.4.5 → 1.4.6
- @sap-ux/odata-service-writer 1.0.32 → 1.0.32
- @sap-ux/inquirer-common 1.0.60 → 1.0.61

## 0.3.69

### Patch Changes

#### Dependency Updates

- Rebuild bundled consumers with the BAS proxy initialization fix. [[aeb8bd8](https://github.com/SAP/open-ux-tools/commit/aeb8bd8867c546b0d0dfd64e1c00b2a60eb56173)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/axios-extension 2.1.10 → 2.1.11
- @sap-ux/fiori-generator-shared 1.4.4 → 1.4.5
- @sap-ux/inquirer-common 1.0.59 → 1.0.60
- @sap-ux/odata-service-inquirer 3.2.37 → 3.2.38
- @sap-ux/telemetry 2.0.18 → 2.0.19
- @sap-ux/odata-service-writer 1.0.32 → 1.0.32

## 0.3.68

### Patch Changes

#### Release Date

2026-11-26

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/axios-extension, @sap-ux/project-access, @sap-ux/odata-service-writer, @sap-ux/odata-service-inquirer [[814f624](https://github.com/SAP/open-ux-tools/commit/814f624adf781f14a9af469d247a732439d92fc5)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.9 → 2.1.10
- @sap-ux/odata-service-inquirer 3.2.36 → 3.2.37
- @sap-ux/odata-service-writer 1.0.31 → 1.0.32
- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/fiori-generator-shared 1.4.3 → 1.4.4
- @sap-ux/inquirer-common 1.0.58 → 1.0.59
- @sap-ux/mockserver-config-writer 1.0.28 → 1.0.29
- @sap-ux/telemetry 2.0.17 → 2.0.18

## 0.3.67

### Patch Changes

#### Features

- Enhanced loging in Adaptation project creation wizard [[9689a3a](https://github.com/SAP/open-ux-tools/commit/9689a3a6c5df2ef001b4dd16db188f7bcdc273b4)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.8 → 2.1.9
- @sap-ux/fiori-generator-shared 1.4.2 → 1.4.3
- @sap-ux/odata-service-inquirer 3.2.35 → 3.2.36
- @sap-ux/odata-service-writer 1.0.31 → 1.0.31
- @sap-ux/inquirer-common 1.0.57 → 1.0.58

## 0.3.66

### Patch Changes

#### Dependency Updates

- Upgrade dotenv 18.0.8→18.0.10, semver 7.8.5→7.8.6, sanitize-html 2.18.1→2.18.2, sanitize-filename 1.6.4→1.6.5, xml-formatter 3.7.0→3.7.1, fast-xml-validator 1.4.2→1.4.4, applicationinsights 3.17.0→3.17.1, @ui5/fs 4.0.6→4.0.7, @zowe/secrets-for-zowe-sdk 8.35.3→8.39.1, xpath 0.0.36→0.1.0 [[df4b038](https://github.com/SAP/open-ux-tools/commit/df4b038c7178d0e373aef0a7036b294c465eae8d)]

#### Release Date

2026-11-25

#### Dependency Updates

- Rebuild bundles with updated @sap-ux/adp-tooling, @sap-ux/project-access, @sap-ux-private/preview-middleware-client [[adfa16e](https://github.com/SAP/open-ux-tools/commit/adfa16e598c7a609fd5eeaca458fc02ad73a10c1)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.1 → 1.4.2
- @sap-ux/inquirer-common 1.0.56 → 1.0.57
- @sap-ux/odata-service-writer 1.0.30 → 1.0.31
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/ui5-config 1.0.12 → 1.0.13
- @sap-ux/telemetry 2.0.16 → 2.0.17
- @sap-ux/store 2.0.8 → 2.0.9
- @sap-ux/axios-extension 2.1.7 → 2.1.8
- @sap-ux/odata-service-inquirer 3.2.34 → 3.2.35
- @sap-ux/mockserver-config-writer 1.0.27 → 1.0.28

## 0.3.65

### Patch Changes

#### Release Date

2026-11-24

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/axios-extension [[07a23e3](https://github.com/SAP/open-ux-tools/commit/07a23e3a07e4116e54ad78c5ee4eb8543595ac5a)]

#### Dependency Updates

- Rebuild bundle with updated dependencies (axios 1.21.1) [[95b4f5a](https://github.com/SAP/open-ux-tools/commit/95b4f5aa4feea8210150d1144693ee36d2f289e3)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.6 → 2.1.7
- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.55 → 1.0.56
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.34
- @sap-ux/telemetry 2.0.15 → 2.0.16
- @sap-ux/ui5-config 1.0.11 → 1.0.12
- @sap-ux/fiori-generator-shared 1.4.0 → 1.4.1
- @sap-ux/odata-service-writer 1.0.29 → 1.0.30
- @sap-ux/project-access 2.3.4 → 2.3.5
- @sap-ux/mockserver-config-writer 1.0.26 → 1.0.27

## 0.3.64

### Patch Changes

#### Release Date

2026-11-11

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/fiori-generator-shared [[75d0823](https://github.com/SAP/open-ux-tools/commit/75d0823084c6499c04fa4c564ea28a76b9e32df4)]

#### Release Date

2026-11-11

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.3.0 → 1.4.0
- @sap-ux/inquirer-common 1.0.54 → 1.0.55
- @sap-ux/odata-service-inquirer 3.2.32 → 3.2.33

## 0.3.63

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/fiori-generator-shared [[5e9c948](https://github.com/SAP/open-ux-tools/commit/5e9c94868b38d60d0643ea14e60f44f481138a80)]

#### Release Date

2026-11-09

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.27 → 1.3.0
- @sap-ux/inquirer-common 1.0.53 → 1.0.54
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.32

## 0.3.62

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/axios-extension [[da67944](https://github.com/SAP/open-ux-tools/commit/da6794455b7a46311c194dbe659fd6cd74344282)]

#### Release Date

2026-11-03

#### Workspace Updates

- @sap-ux/axios-extension 2.1.5 → 2.1.6
- @sap-ux/fiori-generator-shared 1.2.26 → 1.2.27
- @sap-ux/odata-service-inquirer 3.2.30 → 3.2.31
- @sap-ux/odata-service-writer 1.0.29 → 1.0.29
- @sap-ux/inquirer-common 1.0.52 → 1.0.53

## 0.3.61

### Patch Changes

#### Release Date

2026-11-02

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/telemetry [[05b1a43](https://github.com/SAP/open-ux-tools/commit/05b1a4300f69662ae1806c79d98369d9b9324b02)]

#### Release Date

2026-11-02

#### Workspace Updates

- @sap-ux/telemetry 2.0.14 → 2.0.15
- @sap-ux/fiori-generator-shared 1.2.25 → 1.2.26
- @sap-ux/inquirer-common 1.0.51 → 1.0.52
- @sap-ux/odata-service-inquirer 3.2.29 → 3.2.30
- @sap-ux/project-access 2.3.3 → 2.3.4
- @sap-ux/axios-extension 2.1.5 → 2.1.5
- @sap-ux/mockserver-config-writer 1.0.25 → 1.0.26
- @sap-ux/odata-service-writer 1.0.28 → 1.0.29

## 0.3.60

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/axios-extension [[641aebd](https://github.com/SAP/open-ux-tools/commit/641aebd17bd88af4257d45bc89c675eee0d997ac)]

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Dependency Updates

- Patch dependency updates (Oct 2026) — yaml 2.9.1, xpath 0.0.35, @xml-tools/ast 5.0.6, @xml-tools/parser 1.0.12, @sap-ux/annotation-converter 0.10.23, @sap-devx/feature-toggle-node 2.1.1, folder-hash 4.1.4, @fluentui/react 8.125.8 [[85d5e62](https://github.com/SAP/open-ux-tools/commit/85d5e62bcbc4f65601276277d028d340dc098eab)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.24 → 1.2.25
- @sap-ux/inquirer-common 1.0.50 → 1.0.51
- @sap-ux/mockserver-config-writer 1.0.24 → 1.0.25
- @sap-ux/odata-service-inquirer 3.2.28 → 3.2.29
- @sap-ux/odata-service-writer 1.0.27 → 1.0.28
- @sap-ux/store 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.4 → 2.1.5
- @sap-ux/telemetry 2.0.13 → 2.0.14
- @sap-ux/ui5-config 1.0.10 → 1.0.11
- @sap-ux/project-access 2.3.2 → 2.3.3

## 0.3.59

### Patch Changes

#### Release Date

2026-10-28

#### Dependency Updates

- Rebuild bundle with updated fast-xml-parser dependencies [[ede63f6](https://github.com/SAP/open-ux-tools/commit/ede63f6d7f5958476bc311b6779a711bfeed12ac)]

#### Release Date

2026-10-28

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/nodejs-utils [[bdccc10](https://github.com/SAP/open-ux-tools/commit/bdccc104a9d9e74975bae38254cd9108591c7cc0)]

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/axios-extension [[3191804](https://github.com/SAP/open-ux-tools/commit/319180445190fffe5a43289fb5b389d34f6f1a34)]

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/project-access [[03be582](https://github.com/SAP/open-ux-tools/commit/03be5829af8d2736479336106be19b2162e9fa0c)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.3 → 2.1.4
- @sap-ux/odata-service-writer 1.0.26 → 1.0.27
- @sap-ux/odata-service-inquirer 3.2.27 → 3.2.28
- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/fiori-generator-shared 1.2.23 → 1.2.24
- @sap-ux/inquirer-common 1.0.49 → 1.0.50
- @sap-ux/mockserver-config-writer 1.0.23 → 1.0.24
- @sap-ux/telemetry 2.0.12 → 2.0.13

## 0.3.58

### Patch Changes

#### Release Date

2026-10-23

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/btp-utils [[155f6f4](https://github.com/SAP/open-ux-tools/commit/155f6f435078bd30912b0a7ac715d69ad8fbbae2)]

#### Release Date

2026-10-23

#### Dependency Updates

- Rebuild bundle with updated dependencies (dotenv 18) [[c12e096](https://github.com/SAP/open-ux-tools/commit/c12e096b48bd3ebc18afc8bcae5f9825974bb55c)]

#### Release Date

2026-10-23

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.2 → 2.1.3
- @sap-ux/fiori-generator-shared 1.2.22 → 1.2.23
- @sap-ux/inquirer-common 1.0.48 → 1.0.49
- @sap-ux/odata-service-inquirer 3.2.26 → 3.2.27
- @sap-ux/telemetry 2.0.11 → 2.0.12
- @sap-ux/odata-service-writer 1.0.26 → 1.0.26

## 0.3.57

### Patch Changes

#### Dependency Updates

- Upgrade vscode-languageserver-textdocument 1.0.12 → 1.0.15, vscode-languageserver-types 3.18.0 → 3.18.4, @vscode-logging/logger 2.0.9 → 2.0.10 [[35f731a](https://github.com/SAP/open-ux-tools/commit/35f731ae4482c014726fe6bbbfdcac497382715b)]

#### Release Date

2026-10-16

#### Dependency Updates

- Rebuild bundle with updated bundled dependencies [[192bae1](https://github.com/SAP/open-ux-tools/commit/192bae152640fb51741f16d77402719d0dde0979)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.1 → 2.1.2
- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/inquirer-common 1.0.47 → 1.0.48
- @sap-ux/odata-service-inquirer 3.2.25 → 3.2.26
- @sap-ux/telemetry 2.0.10 → 2.0.11
- @sap-ux/ui5-config 1.0.9 → 1.0.10
- @sap-ux/fiori-generator-shared 1.2.21 → 1.2.22
- @sap-ux/odata-service-writer 1.0.25 → 1.0.26
- @sap-ux/mockserver-config-writer 1.0.22 → 1.0.23
- @sap-ux/project-access 2.3.0 → 2.3.1

## 0.3.56

### Patch Changes

#### Bug Fixes

- Resolve npm audit vulnerabilities — adm-zip 0.6.1, sanitize-html 2.17.7, @xmldom/xmldom 0.9.12, @sap/approuter 23.0.0, qs 6.16.0; add pnpm-workspace.yaml overrides for browserslist, hono, js-yaml, smol-toml, sharp, stream-json, csv-parse, pacote, and others; upgrade @modelcontextprotocol/sdk to 1.32.1 (GHSA-6qxp-vccf-f47h) [[33b98a5](https://github.com/SAP/open-ux-tools/commit/33b98a54ec2f1e2d937cdcd068017c76cc230080)]

#### Release Date

2026-10-14

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/axios-extension [[fbee098](https://github.com/SAP/open-ux-tools/commit/fbee09852355f9c51820ccd4bfbc04553c78b308)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.1
- @sap-ux/fiori-generator-shared 1.2.20 → 1.2.21
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.25
- @sap-ux/odata-service-writer 1.0.25 → 1.0.25
- @sap-ux/inquirer-common 1.0.46 → 1.0.47

## 0.3.55

### Patch Changes

#### Release Date

2026-10-08

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/project-access [[c48a802](https://github.com/SAP/open-ux-tools/commit/c48a8025a353b00e8851bd5df6aa1ef6f1643fe3)]

#### Release Date

2026-10-08

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.19 → 1.2.20
- @sap-ux/inquirer-common 1.0.45 → 1.0.46
- @sap-ux/mockserver-config-writer 1.0.21 → 1.0.22
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.24
- @sap-ux/odata-service-writer 1.0.24 → 1.0.25
- @sap-ux/telemetry 2.0.9 → 2.0.10

## 0.3.54

### Patch Changes

#### Release Date

2026-10-06

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/i18n [[4d2a60a](https://github.com/SAP/open-ux-tools/commit/4d2a60a7e0f1dadb6557e2671c64d3f476569a00)]

#### Release Date

2026-10-06

#### Workspace Updates

- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.23
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.18 → 1.2.19
- @sap-ux/inquirer-common 1.0.44 → 1.0.45
- @sap-ux/mockserver-config-writer 1.0.20 → 1.0.21
- @sap-ux/odata-service-writer 1.0.23 → 1.0.24
- @sap-ux/telemetry 2.0.8 → 2.0.9

## 0.3.53

### Patch Changes

#### Release Date

2026-09-24

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/project-input-validator [[2bdadd6](https://github.com/SAP/open-ux-tools/commit/2bdadd61025d3b0c53888c652f07974d2b5dcfae)]

#### Release Date

2026-09-24

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.21 → 3.2.22

## 0.3.52

### Patch Changes

#### Features

- Emit LICENSES.txt alongside each esbuild bundle listing all bundled node_modules packages; enable legalComments: 'linked' to preserve copyright comments; upgrade esbuild 0.27.4/0.28.1 → 0.28.2 [[9c6ecd9](https://github.com/SAP/open-ux-tools/commit/9c6ecd9adae607b3ec72f098bfad6fabe256efe6)]

## 0.3.51

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.20 → 3.2.21
- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.17 → 1.2.18
- @sap-ux/inquirer-common 1.0.43 → 1.0.44
- @sap-ux/mockserver-config-writer 1.0.19 → 1.0.20
- @sap-ux/odata-service-writer 1.0.22 → 1.0.23
- @sap-ux/telemetry 2.0.7 → 2.0.8

## 0.3.50

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.6 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.16 → 1.2.17
- @sap-ux/inquirer-common 1.0.42 → 1.0.43
- @sap-ux/odata-service-inquirer 3.2.19 → 3.2.20

## 0.3.49

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.41 → 1.0.42
- @sap-ux/odata-service-inquirer 3.2.18 → 3.2.19

## 0.3.48

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.10 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.15 → 1.2.16
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.18
- @sap-ux/odata-service-writer 1.0.22 → 1.0.22
- @sap-ux/inquirer-common 1.0.40 → 1.0.41

## 0.3.47

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/axios-extension 2.0.10 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.14 → 1.2.15
- @sap-ux/inquirer-common 1.0.39 → 1.0.40
- @sap-ux/mockserver-config-writer 1.0.18 → 1.0.19
- @sap-ux/odata-service-inquirer 3.2.16 → 3.2.17
- @sap-ux/odata-service-writer 1.0.21 → 1.0.22
- @sap-ux/telemetry 2.0.5 → 2.0.6

## 0.3.46

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.9 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.13 → 1.2.14
- @sap-ux/odata-service-inquirer 3.2.15 → 3.2.16
- @sap-ux/odata-service-writer 1.0.21 → 1.0.21
- @sap-ux/inquirer-common 1.0.38 → 1.0.39

## 0.3.45

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.14 → 3.2.15
- @sap-ux/telemetry 2.0.4 → 2.0.5
- @sap-ux/fiori-generator-shared 1.2.12 → 1.2.13
- @sap-ux/inquirer-common 1.0.37 → 1.0.38

## 0.3.44

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.3 → 2.0.4
- @sap-ux/fiori-generator-shared 1.2.11 → 1.2.12
- @sap-ux/inquirer-common 1.0.36 → 1.0.37
- @sap-ux/odata-service-inquirer 3.2.13 → 3.2.14

## 0.3.43

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.6 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.10 → 1.2.11
- @sap-ux/odata-service-inquirer 3.2.12 → 3.2.13
- @sap-ux/telemetry 2.0.2 → 2.0.3
- @sap-ux/ui5-config 1.0.9 → 1.0.9
- @sap-ux/inquirer-common 1.0.35 → 1.0.36

## 0.3.42

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.8 → 1.0.9
- @sap-ux/mockserver-config-writer 1.0.17 → 1.0.18
- @sap-ux/odata-service-writer 1.0.20 → 1.0.21
- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/telemetry 2.0.1 → 2.0.2
- @sap-ux/odata-service-inquirer 3.2.11 → 3.2.12
- @sap-ux/inquirer-common 1.0.34 → 1.0.35
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.9 → 1.2.10

## 0.3.41

### Patch Changes

#### Release Date

2026-08-25

#### Dependency Updates

- Upgrade odata-query 8.0.5 → 8.1.0 [[39f2e27](https://github.com/SAP/open-ux-tools/commit/39f2e27259354ce14e6de9d800fa4ecd487db596)]

#### Workspace Updates

- @sap-ux/ui5-config 1.0.7 → 1.0.8
- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/mockserver-config-writer 1.0.16 → 1.0.17
- @sap-ux/odata-service-writer 1.0.19 → 1.0.20
- @sap-ux/telemetry 2.0.0 → 2.0.1
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.8 → 1.2.9
- @sap-ux/inquirer-common 1.0.33 → 1.0.34
- @sap-ux/odata-service-inquirer 3.2.10 → 3.2.11

## 0.3.40

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.25 → 2.0.0
- @sap-ux/fiori-generator-shared 1.2.7 → 1.2.8
- @sap-ux/inquirer-common 1.0.32 → 1.0.33
- @sap-ux/odata-service-inquirer 3.2.9 → 3.2.10

## 0.3.39

### Patch Changes

#### Release Date

2026-08-19

#### Dependency Updates

- update dependencies [open-ux-odata] [[c0a9e6b](https://github.com/SAP/open-ux-tools/commit/c0a9e6b6f81bf1e24a2712e25dde08d72bd12604)]

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.9
- @sap-ux/odata-service-writer 1.0.18 → 1.0.19
- @sap-ux/axios-extension 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.31 → 1.0.32
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/fiori-generator-shared 1.2.6 → 1.2.7
- @sap-ux/mockserver-config-writer 1.0.15 → 1.0.16
- @sap-ux/telemetry 1.0.24 → 1.0.25

## 0.3.38

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.17 → 1.0.18
- @sap-ux/inquirer-common 1.0.30 → 1.0.31
- @sap-ux/odata-service-inquirer 3.2.7 → 3.2.8

## 0.3.37

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.29 → 1.0.30
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.7

## 0.3.36

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.6 → 1.0.7
- @sap-ux/mockserver-config-writer 1.0.14 → 1.0.15
- @sap-ux/odata-service-writer 1.0.16 → 1.0.17
- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/telemetry 1.0.23 → 1.0.24
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.6
- @sap-ux/inquirer-common 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.0.8 → 2.0.8
- @sap-ux/fiori-generator-shared 1.2.5 → 1.2.6

## 0.3.35

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.4 → 3.2.5
- @sap-ux/store 2.0.5 → 2.0.6
- @sap-ux/fiori-generator-shared 1.2.4 → 1.2.5
- @sap-ux/telemetry 1.0.22 → 1.0.23
- @sap-ux/ui5-config 1.0.6 → 1.0.6
- @sap-ux/inquirer-common 1.0.27 → 1.0.28

## 0.3.34

### Patch Changes

#### Dependency Updates

- Upgrade @sap-devx/yeoman-ui-types 1.25.0 → 1.25.1 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/telemetry 1.0.21 → 1.0.22
- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/axios-extension 2.0.7 → 2.0.8
- @sap-ux/fiori-generator-shared 1.2.3 → 1.2.4
- @sap-ux/inquirer-common 1.0.26 → 1.0.27
- @sap-ux/odata-service-writer 1.0.15 → 1.0.16
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/ui5-config 1.0.5 → 1.0.6
- @sap-ux/odata-service-inquirer 3.2.3 → 3.2.4
- @sap-ux/mockserver-config-writer 1.0.13 → 1.0.14

## 0.3.33

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.2 → 1.2.3
- @sap-ux/inquirer-common 1.0.25 → 1.0.26
- @sap-ux/mockserver-config-writer 1.0.12 → 1.0.13
- @sap-ux/odata-service-inquirer 3.2.2 → 3.2.3
- @sap-ux/odata-service-writer 1.0.14 → 1.0.15
- @sap-ux/store 2.0.4 → 2.0.5
- @sap-ux/telemetry 1.0.20 → 1.0.21
- @sap-ux/ui5-config 1.0.5 → 1.0.5

## 0.3.32

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.1 → 1.2.2
- @sap-ux/inquirer-common 1.0.24 → 1.0.25
- @sap-ux/mockserver-config-writer 1.0.11 → 1.0.12
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.2
- @sap-ux/odata-service-writer 1.0.13 → 1.0.14
- @sap-ux/telemetry 1.0.19 → 1.0.20

## 0.3.31

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.0 → 1.2.1
- @sap-ux/inquirer-common 1.0.23 → 1.0.24
- @sap-ux/mockserver-config-writer 1.0.10 → 1.0.11
- @sap-ux/odata-service-inquirer 3.2.0 → 3.2.1
- @sap-ux/odata-service-writer 1.0.12 → 1.0.13
- @sap-ux/telemetry 1.0.18 → 1.0.19

## 0.3.30

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.1.0 → 3.2.0

## 0.3.29

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.25 → 3.1.0
- @sap-ux/fiori-generator-shared 1.1.0 → 1.2.0
- @sap-ux/inquirer-common 1.0.22 → 1.0.23

## 0.3.28

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.24 → 3.0.25

## 0.3.27

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.20 → 1.1.0
- @sap-ux/inquirer-common 1.0.21 → 1.0.22
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.24

## 0.3.26

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.19 → 1.0.20
- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/inquirer-common 1.0.20 → 1.0.21
- @sap-ux/odata-service-inquirer 3.0.22 → 3.0.23
- @sap-ux/axios-extension 2.0.6 → 2.0.7
- @sap-ux/telemetry 1.0.17 → 1.0.18
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/project-access 2.1.6 → 2.1.6
- @sap-ux/store 2.0.3 → 2.0.4
- @sap-ux/odata-service-writer 1.0.12 → 1.0.12
- @sap-ux/ui5-config 1.0.5 → 1.0.5

## 0.3.25

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.16 → 1.0.17
- @sap-ux/fiori-generator-shared 1.0.18 → 1.0.19
- @sap-ux/inquirer-common 1.0.19 → 1.0.20
- @sap-ux/odata-service-inquirer 3.0.21 → 3.0.22

## 0.3.24

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.20 → 3.0.21
- @sap-ux/axios-extension 2.0.5 → 2.0.6
- @sap-ux/inquirer-common 1.0.18 → 1.0.19
- @sap-ux/ui5-config 1.0.4 → 1.0.5
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/telemetry 1.0.15 → 1.0.16
- @sap-ux/fiori-generator-shared 1.0.17 → 1.0.18
- @sap-ux/odata-service-writer 1.0.11 → 1.0.12
- @sap-ux/mockserver-config-writer 1.0.9 → 1.0.10
- @sap-ux/project-access 2.1.5 → 2.1.6

## 0.3.23

### Patch Changes

#### Release Date

2026-07-03

#### Dependency Updates

- Replace unmaintained prettify-xml with xml-formatter [[7717377](https://github.com/SAP/open-ux-tools/commit/7717377a60beb8c331bd11e0f41fa387fe3d9284)]

#### Release Date

2026-07-03

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.10 → 1.0.11
- @sap-ux/fiori-generator-shared 1.0.16 → 1.0.17
- @sap-ux/odata-service-inquirer 3.0.19 → 3.0.20
- @sap-ux/axios-extension 2.0.4 → 2.0.5
- @sap-ux/inquirer-common 1.0.17 → 1.0.18
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/ui5-config 1.0.3 → 1.0.4
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/telemetry 1.0.14 → 1.0.15
- @sap-ux/logger 1.0.1 → 1.0.2
- @sap-ux/store 2.0.2 → 2.0.3
- @sap-ux/mockserver-config-writer 1.0.8 → 1.0.9

## 0.3.22

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.13 → 1.0.14
- @sap-ux/fiori-generator-shared 1.0.15 → 1.0.16
- @sap-ux/inquirer-common 1.0.16 → 1.0.17
- @sap-ux/odata-service-inquirer 3.0.18 → 3.0.19

## 0.3.21

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.12 → 1.0.13
- @sap-ux/fiori-generator-shared 1.0.14 → 1.0.15
- @sap-ux/inquirer-common 1.0.15 → 1.0.16
- @sap-ux/odata-service-inquirer 3.0.17 → 3.0.18

## 0.3.20

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/axios-extension 2.0.4 → 2.0.4
- @sap-ux/fiori-generator-shared 1.0.13 → 1.0.14
- @sap-ux/inquirer-common 1.0.14 → 1.0.15
- @sap-ux/mockserver-config-writer 1.0.7 → 1.0.8
- @sap-ux/odata-service-inquirer 3.0.16 → 3.0.17
- @sap-ux/odata-service-writer 1.0.9 → 1.0.10
- @sap-ux/telemetry 1.0.11 → 1.0.12

## 0.3.19

### Patch Changes

#### Dependency Updates

- Upgrade patch-level dependencies [[aed328d](https://github.com/SAP/open-ux-tools/commit/aed328da8a5c93e226c58e4d7dc14c7c82756259)]

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.8 → 1.0.9
- @sap-ux/axios-extension 2.0.3 → 2.0.4
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/store 2.0.1 → 2.0.2
- @sap-ux/odata-service-inquirer 3.0.15 → 3.0.16
- @sap-ux/inquirer-common 1.0.13 → 1.0.14
- @sap-ux/fiori-generator-shared 1.0.12 → 1.0.13
- @sap-ux/telemetry 1.0.10 → 1.0.11
- @sap-ux/ui5-config 1.0.3 → 1.0.3

## 0.3.18

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/axios-extension 2.0.3 → 2.0.3
- @sap-ux/fiori-generator-shared 1.0.11 → 1.0.12
- @sap-ux/inquirer-common 1.0.12 → 1.0.13
- @sap-ux/mockserver-config-writer 1.0.6 → 1.0.7
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.15
- @sap-ux/odata-service-writer 1.0.7 → 1.0.8
- @sap-ux/telemetry 1.0.9 → 1.0.10

## 0.3.17

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.13 → 3.0.14

## 0.3.16

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.13

## 0.3.15

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.6 → 1.0.7
- @sap-ux/inquirer-common 1.0.11 → 1.0.12
- @sap-ux/odata-service-inquirer 3.0.11 → 3.0.12

## 0.3.14

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.3
- @sap-ux/inquirer-common@1.0.11
- @sap-ux/odata-service-inquirer@3.0.11
- @sap-ux/fiori-generator-shared@1.0.11
- @sap-ux/odata-service-writer@1.0.6

## 0.3.13

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- Updated dependencies [7bfa518]
    - @sap-ux/telemetry@1.0.9
    - @sap-ux/fiori-generator-shared@1.0.10
    - @sap-ux/inquirer-common@1.0.10
    - @sap-ux/odata-service-inquirer@3.0.10

## 0.3.12

_Released: 2026-06-10T17:43:20Z_

### Patch Changes

- 8abbd6f: Fix for hierarchy parent property incorrectly set as `target` instead of `source`

## 0.3.11

_Released: 2026-06-10T10:53:28Z_

### Patch Changes

- a11a7c7: Adds `Show Logs` link`

## 0.3.10

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- Updated dependencies [c8e8f7e]
    - @sap-ux/ui5-config@1.0.3
    - @sap-ux/mockserver-config-writer@1.0.6
    - @sap-ux/odata-service-writer@1.0.6
    - @sap-ux/project-access@2.1.2
    - @sap-ux/telemetry@1.0.8
    - @sap-ux/odata-service-inquirer@3.0.9
    - @sap-ux/inquirer-common@1.0.9
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.9

## 0.3.9

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.8
    - @sap-ux/inquirer-common@1.0.8
    - @sap-ux/odata-service-inquirer@3.0.8
    - @sap-ux/telemetry@1.0.7
    - @sap-ux/odata-service-writer@1.0.5

## 0.3.8

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- Updated dependencies [a328e14]
    - @sap-ux/fiori-generator-shared@1.0.7
    - @sap-ux/inquirer-common@1.0.7
    - @sap-ux/odata-service-inquirer@3.0.7

## 0.3.7

_Released: 2026-06-04T14:49:00Z_

### Patch Changes

- 78f39f4: revert odata-downloader to cjs

## 0.3.6

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/fiori-generator-shared@1.0.6
    - @sap-ux/inquirer-common@1.0.6
    - @sap-ux/mockserver-config-writer@1.0.5
    - @sap-ux/odata-service-inquirer@3.0.6
    - @sap-ux/odata-service-writer@1.0.5
    - @sap-ux/telemetry@1.0.6

## 0.3.5

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- Updated dependencies [b326a9a]
    - @sap-ux/project-access@2.1.0
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/fiori-generator-shared@1.0.5
    - @sap-ux/inquirer-common@1.0.5
    - @sap-ux/mockserver-config-writer@1.0.4
    - @sap-ux/odata-service-inquirer@3.0.5
    - @sap-ux/odata-service-writer@1.0.4
    - @sap-ux/telemetry@1.0.5

## 0.3.4

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- Updated dependencies [21a3de7]
    - @sap-ux/mockserver-config-writer@1.0.3
    - @sap-ux/fiori-generator-shared@1.0.4
    - @sap-ux/odata-service-inquirer@3.0.4
    - @sap-ux/odata-service-writer@1.0.3
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/inquirer-common@1.0.4
    - @sap-ux/project-access@2.0.3
    - @sap-ux/ui5-config@1.0.2
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/telemetry@1.0.4
    - @sap-ux/logger@1.0.1
    - @sap-ux/store@2.0.1

## 0.3.3

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- Updated dependencies [9580241]
    - @sap-ux/ui5-config@1.0.1
    - @sap-ux/mockserver-config-writer@1.0.2
    - @sap-ux/odata-service-writer@1.0.2
    - @sap-ux/project-access@2.0.2
    - @sap-ux/telemetry@1.0.3
    - @sap-ux/odata-service-inquirer@3.0.3
    - @sap-ux/inquirer-common@1.0.3
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/fiori-generator-shared@1.0.3

## 0.3.2

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@3.0.2
- @sap-ux/telemetry@1.0.2
- @sap-ux/fiori-generator-shared@1.0.2
- @sap-ux/inquirer-common@1.0.2

## 0.3.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/fiori-generator-shared@1.0.1
    - @sap-ux/inquirer-common@1.0.1
    - @sap-ux/mockserver-config-writer@1.0.1
    - @sap-ux/odata-service-inquirer@3.0.1
    - @sap-ux/odata-service-writer@1.0.1
    - @sap-ux/telemetry@1.0.1

## 0.3.0

_Released: 2026-05-30T20:54:07Z_

### Minor Changes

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
    - @sap-ux/mockserver-config-writer@1.0.0
    - @sap-ux/fiori-generator-shared@1.0.0
    - @sap-ux/odata-service-inquirer@3.0.0
    - @sap-ux/odata-service-writer@1.0.0
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/inquirer-common@1.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/ui5-config@1.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/telemetry@1.0.0
    - @sap-ux/logger@1.0.0
    - @sap-ux/store@2.0.0

## 0.2.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

## 0.1.2

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates

## 0.1.1

_Released: 2026-05-11T16:10:02Z_

### Patch Changes

- 18e298b: Package is self contained, no external dependencies required.

## 0.1.0

_Released: 2026-05-07T12:44:55Z_

### Minor Changes

- 9244c23: Adds recursive hierarchy support

## 0.0.10

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(generator-odata-downloader): upgrade shared devDependencies (jest 30, i18next 25, @types/yeoman-generator 5.2.14)

## 0.0.9

_Released: 2026-03-23T14:11:51Z_

### Patch Changes

- 55d833f: fix i18next init showSupportNotice: false.

## 0.0.8

_Released: 2026-03-19T15:30:29Z_

### Patch Changes

- 42b558b: Updates readme. Move deps tto devDeps

## 0.0.7

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- Updated dependencies [ae6758f]
    - @sap-ux/fiori-generator-shared@0.13.87
    - @sap-ux/inquirer-common@0.11.25
    - @sap-ux/odata-service-inquirer@2.19.14

## 0.0.6

_Released: 2026-03-17T07:55:04Z_

### Patch Changes

- Updated dependencies [a854433]
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/odata-service-inquirer@2.19.13
    - @sap-ux/odata-service-writer@0.30.1

## 0.0.5

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/axios-extension@1.25.23
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/inquirer-common@0.11.24
    - @sap-ux/mockserver-config-writer@0.9.63
    - @sap-ux/odata-service-inquirer@2.19.12
    - @sap-ux/odata-service-writer@0.30.1
    - @sap-ux/store@1.5.10
    - @sap-ux/telemetry@0.6.87
    - @sap-ux/ui5-config@0.29.21

## 0.0.4

_Released: 2026-03-16T23:16:05Z_

### Patch Changes

- 1b7094e: fix(deps): update dependency @sap/ux-specification to v1.144.0
    - @sap-ux/odata-service-inquirer@2.19.11

## 0.0.3

_Released: 2026-03-13T18:19:04Z_

### Patch Changes

- 076623d: Renames folder, fixes publish by renaming package

## 0.0.2

### Patch Changes

- b7461bc: Adds new package @sap-ux/generator-odata-downloader
