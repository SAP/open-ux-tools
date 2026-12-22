# @sap-ux/deploy-config-sub-generator

## 1.1.3

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.10 → 2.0.11
- @sap-ux/abap-deploy-config-sub-generator 1.0.99 → 1.0.100
- @sap-ux/deploy-config-generator-shared 1.0.64 → 1.0.65
- @sap-ux/fiori-generator-shared 1.4.12 → 1.4.13
- @sap-ux/odata-service-inquirer 3.4.1 → 3.4.2
- @sap-ux/ui5-config 1.0.15 → 1.0.15
- @sap-ux/inquirer-common 1.1.1 → 1.1.2
- @sap-ux/cf-deploy-config-sub-generator 1.0.77 → 1.0.78

## 1.1.2

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.4.0 → 3.4.1
- @sap-ux/abap-deploy-config-sub-generator 1.0.98 → 1.0.99

## 1.1.1

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.3.0 → 3.4.0
- @sap-ux/store 2.0.9 → 2.0.10
- @sap-ux/ui5-config 1.0.14 → 1.0.15
- @sap-ux/abap-deploy-config-sub-generator 1.0.97 → 1.0.98
- @sap-ux/deploy-config-generator-shared 1.0.63 → 1.0.64
- @sap-ux/fiori-generator-shared 1.4.11 → 1.4.12
- @sap-ux/project-access 2.3.10 → 2.3.11
- @sap-ux/inquirer-common 1.1.0 → 1.1.1
- @sap-ux/cf-deploy-config-sub-generator 1.0.76 → 1.0.77

## 1.1.0

### Minor Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.66 → 1.1.0
- @sap-ux/odata-service-inquirer 3.2.44 → 3.3.0
- @sap-ux/deploy-config-generator-shared 1.0.62 → 1.0.63
- @sap-ux/abap-deploy-config-sub-generator 1.0.96 → 1.0.97
- @sap-ux/cf-deploy-config-sub-generator 1.0.75 → 1.0.76

## 1.0.109

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.95 → 1.0.96
- @sap-ux/fiori-generator-shared 1.4.10 → 1.4.11
- @sap-ux/inquirer-common 1.0.65 → 1.0.66
- @sap-ux/odata-service-inquirer 3.2.43 → 3.2.44
- @sap-ux/cf-deploy-config-sub-generator 1.0.74 → 1.0.75
- @sap-ux/deploy-config-generator-shared 1.0.61 → 1.0.62

## 1.0.108

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/abap-deploy-config-sub-generator 1.0.94 → 1.0.95
- @sap-ux/cf-deploy-config-sub-generator 1.0.73 → 1.0.74
- @sap-ux/fiori-generator-shared 1.4.9 → 1.4.10
- @sap-ux/inquirer-common 1.0.64 → 1.0.65
- @sap-ux/odata-service-inquirer 3.2.42 → 3.2.43
- @sap-ux/deploy-config-generator-shared 1.0.60 → 1.0.61

## 1.0.107

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.93 → 1.0.94
- @sap-ux/deploy-config-generator-shared 1.0.59 → 1.0.60
- @sap-ux/fiori-generator-shared 1.4.8 → 1.4.9
- @sap-ux/odata-service-inquirer 3.2.41 → 3.2.42
- @sap-ux/cf-deploy-config-sub-generator 1.0.72 → 1.0.73
- @sap-ux/inquirer-common 1.0.63 → 1.0.64

## 1.0.106

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.13 → 1.0.14
- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/abap-deploy-config-sub-generator 1.0.92 → 1.0.93
- @sap-ux/cf-deploy-config-sub-generator 1.0.71 → 1.0.72
- @sap-ux/fiori-generator-shared 1.4.7 → 1.4.8
- @sap-ux/inquirer-common 1.0.62 → 1.0.63
- @sap-ux/odata-service-inquirer 3.2.40 → 3.2.41
- @sap-ux/deploy-config-generator-shared 1.0.58 → 1.0.59

## 1.0.105

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/odata-service-inquirer 3.2.39 → 3.2.40
- @sap-ux/abap-deploy-config-sub-generator 1.0.91 → 1.0.92
- @sap-ux/cf-deploy-config-sub-generator 1.0.70 → 1.0.71
- @sap-ux/fiori-generator-shared 1.4.6 → 1.4.7
- @sap-ux/inquirer-common 1.0.61 → 1.0.62
- @sap-ux/deploy-config-generator-shared 1.0.57 → 1.0.58

## 1.0.104

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.38 → 3.2.39
- @sap-ux/abap-deploy-config-sub-generator 1.0.90 → 1.0.91
- @sap-ux/deploy-config-generator-shared 1.0.56 → 1.0.57
- @sap-ux/fiori-generator-shared 1.4.5 → 1.4.6
- @sap-ux/cf-deploy-config-sub-generator 1.0.69 → 1.0.70
- @sap-ux/inquirer-common 1.0.60 → 1.0.61

## 1.0.103

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.89 → 1.0.90
- @sap-ux/odata-service-inquirer 3.2.38 → 3.2.38

## 1.0.102

### Patch Changes

#### Release Date

2026-12-02

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.88 → 1.0.89
- @sap-ux/odata-service-inquirer 3.2.38 → 3.2.38

## 1.0.101

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/abap-deploy-config-sub-generator 1.0.87 → 1.0.88
- @sap-ux/cf-deploy-config-sub-generator 1.0.68 → 1.0.69
- @sap-ux/deploy-config-generator-shared 1.0.55 → 1.0.56
- @sap-ux/fiori-generator-shared 1.4.4 → 1.4.5
- @sap-ux/inquirer-common 1.0.59 → 1.0.60
- @sap-ux/odata-service-inquirer 3.2.37 → 3.2.38

## 1.0.100

### Patch Changes

#### Release Date

2026-11-27

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.86 → 1.0.87

## 1.0.99

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.36 → 3.2.37
- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/abap-deploy-config-sub-generator 1.0.85 → 1.0.86
- @sap-ux/deploy-config-generator-shared 1.0.54 → 1.0.55
- @sap-ux/fiori-generator-shared 1.4.3 → 1.4.4
- @sap-ux/inquirer-common 1.0.58 → 1.0.59
- @sap-ux/cf-deploy-config-sub-generator 1.0.67 → 1.0.68

## 1.0.98

### Patch Changes

#### Release Date

2026-11-26

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.84 → 1.0.85
- @sap-ux/odata-service-inquirer 3.2.36 → 3.2.36

## 1.0.97

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.83 → 1.0.84
- @sap-ux/deploy-config-generator-shared 1.0.53 → 1.0.54
- @sap-ux/fiori-generator-shared 1.4.2 → 1.4.3
- @sap-ux/odata-service-inquirer 3.2.35 → 3.2.36
- @sap-ux/cf-deploy-config-sub-generator 1.0.66 → 1.0.67
- @sap-ux/inquirer-common 1.0.57 → 1.0.58

## 1.0.96

### Patch Changes

#### Dependency Updates

- Upgrade dotenv 18.0.8→18.0.10, semver 7.8.5→7.8.6, sanitize-html 2.18.1→2.18.2, sanitize-filename 1.6.4→1.6.5, xml-formatter 3.7.0→3.7.1, fast-xml-validator 1.4.2→1.4.4, applicationinsights 3.17.0→3.17.1, @ui5/fs 4.0.6→4.0.7, @zowe/secrets-for-zowe-sdk 8.35.3→8.39.1, xpath 0.0.36→0.1.0 [[df4b038](https://github.com/SAP/open-ux-tools/commit/df4b038c7178d0e373aef0a7036b294c465eae8d)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.1 → 1.4.2
- @sap-ux/inquirer-common 1.0.56 → 1.0.57
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/ui5-config 1.0.12 → 1.0.13
- @sap-ux/store 2.0.8 → 2.0.9
- @sap-ux/abap-deploy-config-sub-generator 1.0.82 → 1.0.83
- @sap-ux/odata-service-inquirer 3.2.34 → 3.2.35
- @sap-ux/cf-deploy-config-sub-generator 1.0.65 → 1.0.66
- @sap-ux/deploy-config-generator-shared 1.0.52 → 1.0.53

## 1.0.95

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.55 → 1.0.56
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.34
- @sap-ux/ui5-config 1.0.11 → 1.0.12
- @sap-ux/abap-deploy-config-sub-generator 1.0.81 → 1.0.82
- @sap-ux/deploy-config-generator-shared 1.0.51 → 1.0.52
- @sap-ux/fiori-generator-shared 1.4.0 → 1.4.1
- @sap-ux/project-access 2.3.4 → 2.3.5
- @sap-ux/cf-deploy-config-sub-generator 1.0.64 → 1.0.65

## 1.0.94

### Patch Changes

#### Release Date

2026-11-16

#### Workspace Updates

- @sap-ux/cf-deploy-config-sub-generator 1.0.63 → 1.0.64

## 1.0.93

### Patch Changes

#### Bug Fixes

- Replace abandoned hasbin (10yr, no releases) with which for binary detection [[73fdfbf](https://github.com/SAP/open-ux-tools/commit/73fdfbfe2a371d5b9666d2a69b55d1ed977bb69e)]

#### Workspace Updates

- @sap-ux/cf-deploy-config-sub-generator 1.0.62 → 1.0.63
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.33

## 1.0.92

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.3.0 → 1.4.0
- @sap-ux/abap-deploy-config-sub-generator 1.0.80 → 1.0.81
- @sap-ux/cf-deploy-config-sub-generator 1.0.61 → 1.0.62
- @sap-ux/deploy-config-generator-shared 1.0.50 → 1.0.51
- @sap-ux/inquirer-common 1.0.54 → 1.0.55
- @sap-ux/odata-service-inquirer 3.2.32 → 3.2.33

## 1.0.91

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.27 → 1.3.0
- @sap-ux/abap-deploy-config-sub-generator 1.0.79 → 1.0.80
- @sap-ux/cf-deploy-config-sub-generator 1.0.60 → 1.0.61
- @sap-ux/deploy-config-generator-shared 1.0.49 → 1.0.50
- @sap-ux/inquirer-common 1.0.53 → 1.0.54
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.32

## 1.0.90

### Patch Changes

#### Release Date

2026-11-04

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.78 → 1.0.79
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.31

## 1.0.89

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.77 → 1.0.78
- @sap-ux/deploy-config-generator-shared 1.0.48 → 1.0.49
- @sap-ux/fiori-generator-shared 1.2.26 → 1.2.27
- @sap-ux/odata-service-inquirer 3.2.30 → 3.2.31
- @sap-ux/cf-deploy-config-sub-generator 1.0.59 → 1.0.60
- @sap-ux/inquirer-common 1.0.52 → 1.0.53

## 1.0.88

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.76 → 1.0.77
- @sap-ux/fiori-generator-shared 1.2.25 → 1.2.26
- @sap-ux/inquirer-common 1.0.51 → 1.0.52
- @sap-ux/odata-service-inquirer 3.2.29 → 3.2.30
- @sap-ux/cf-deploy-config-sub-generator 1.0.58 → 1.0.59
- @sap-ux/deploy-config-generator-shared 1.0.47 → 1.0.48
- @sap-ux/project-access 2.3.3 → 2.3.4

## 1.0.87

### Patch Changes

#### Release Date

2026-11-01

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.75 → 1.0.76
- @sap-ux/odata-service-inquirer 3.2.29 → 3.2.29

## 1.0.86

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.74 → 1.0.75
- @sap-ux/cf-deploy-config-sub-generator 1.0.57 → 1.0.58
- @sap-ux/deploy-config-generator-shared 1.0.46 → 1.0.47
- @sap-ux/fiori-generator-shared 1.2.24 → 1.2.25
- @sap-ux/inquirer-common 1.0.50 → 1.0.51
- @sap-ux/odata-service-inquirer 3.2.28 → 3.2.29
- @sap-ux/store 2.0.7 → 2.0.8
- @sap-ux/ui5-config 1.0.10 → 1.0.11
- @sap-ux/project-access 2.3.2 → 2.3.3

## 1.0.85

### Patch Changes

#### Release Date

2026-10-29

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.73 → 1.0.74
- @sap-ux/odata-service-inquirer 3.2.28 → 3.2.28

## 1.0.84

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.27 → 3.2.28
- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/abap-deploy-config-sub-generator 1.0.72 → 1.0.73
- @sap-ux/deploy-config-generator-shared 1.0.45 → 1.0.46
- @sap-ux/fiori-generator-shared 1.2.23 → 1.2.24
- @sap-ux/inquirer-common 1.0.49 → 1.0.50
- @sap-ux/cf-deploy-config-sub-generator 1.0.56 → 1.0.57

## 1.0.83

### Patch Changes

#### Release Date

2026-10-26

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.71 → 1.0.72
- @sap-ux/odata-service-inquirer 3.2.27 → 3.2.27

## 1.0.82

### Patch Changes

#### Dependency Updates

- Upgrade dotenv 17.4.2 → 18.0.8 [[c12e096](https://github.com/SAP/open-ux-tools/commit/c12e096b48bd3ebc18afc8bcae5f9825974bb55c)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/abap-deploy-config-sub-generator 1.0.70 → 1.0.71
- @sap-ux/cf-deploy-config-sub-generator 1.0.55 → 1.0.56
- @sap-ux/deploy-config-generator-shared 1.0.44 → 1.0.45
- @sap-ux/fiori-generator-shared 1.2.22 → 1.2.23
- @sap-ux/inquirer-common 1.0.48 → 1.0.49
- @sap-ux/odata-service-inquirer 3.2.26 → 3.2.27

## 1.0.81

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/inquirer-common 1.0.47 → 1.0.48
- @sap-ux/odata-service-inquirer 3.2.25 → 3.2.26
- @sap-ux/ui5-config 1.0.9 → 1.0.10
- @sap-ux/deploy-config-generator-shared 1.0.43 → 1.0.44
- @sap-ux/fiori-generator-shared 1.2.21 → 1.2.22
- @sap-ux/abap-deploy-config-sub-generator 1.0.69 → 1.0.70
- @sap-ux/cf-deploy-config-sub-generator 1.0.54 → 1.0.55
- @sap-ux/project-access 2.3.0 → 2.3.1

## 1.0.80

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.68 → 1.0.69
- @sap-ux/deploy-config-generator-shared 1.0.42 → 1.0.43
- @sap-ux/fiori-generator-shared 1.2.20 → 1.2.21
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.25
- @sap-ux/cf-deploy-config-sub-generator 1.0.53 → 1.0.54
- @sap-ux/inquirer-common 1.0.46 → 1.0.47

## 1.0.79

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/abap-deploy-config-sub-generator 1.0.67 → 1.0.68
- @sap-ux/cf-deploy-config-sub-generator 1.0.52 → 1.0.53
- @sap-ux/fiori-generator-shared 1.2.19 → 1.2.20
- @sap-ux/inquirer-common 1.0.45 → 1.0.46
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.24
- @sap-ux/deploy-config-generator-shared 1.0.41 → 1.0.42

## 1.0.78

### Patch Changes

#### Release Date

2026-10-08

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.66 → 1.0.67
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.23

## 1.0.77

### Patch Changes

#### Release Date

2026-10-07

#### Workspace Updates

- @sap-ux/cf-deploy-config-sub-generator 1.0.51 → 1.0.52

## 1.0.76

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/abap-deploy-config-sub-generator 1.0.65 → 1.0.66
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.23
- @sap-ux/cf-deploy-config-sub-generator 1.0.50 → 1.0.51
- @sap-ux/fiori-generator-shared 1.2.18 → 1.2.19
- @sap-ux/inquirer-common 1.0.44 → 1.0.45
- @sap-ux/deploy-config-generator-shared 1.0.40 → 1.0.41

## 1.0.75

### Patch Changes

#### Release Date

2026-10-01

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.64 → 1.0.65
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.22

## 1.0.74

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.21 → 3.2.22
- @sap-ux/abap-deploy-config-sub-generator 1.0.63 → 1.0.64

## 1.0.73

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.20 → 3.2.21
- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/abap-deploy-config-sub-generator 1.0.62 → 1.0.63
- @sap-ux/cf-deploy-config-sub-generator 1.0.49 → 1.0.50
- @sap-ux/fiori-generator-shared 1.2.17 → 1.2.18
- @sap-ux/inquirer-common 1.0.43 → 1.0.44
- @sap-ux/deploy-config-generator-shared 1.0.39 → 1.0.40

## 1.0.72

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.61 → 1.0.62
- @sap-ux/fiori-generator-shared 1.2.16 → 1.2.17
- @sap-ux/inquirer-common 1.0.42 → 1.0.43
- @sap-ux/odata-service-inquirer 3.2.19 → 3.2.20
- @sap-ux/cf-deploy-config-sub-generator 1.0.48 → 1.0.49
- @sap-ux/deploy-config-generator-shared 1.0.38 → 1.0.39

## 1.0.71

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.60 → 1.0.61
- @sap-ux/odata-service-inquirer 3.2.19 → 3.2.19

## 1.0.70

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.41 → 1.0.42
- @sap-ux/odata-service-inquirer 3.2.18 → 3.2.19
- @sap-ux/abap-deploy-config-sub-generator 1.0.59 → 1.0.60
- @sap-ux/cf-deploy-config-sub-generator 1.0.47 → 1.0.48
- @sap-ux/deploy-config-generator-shared 1.0.38 → 1.0.38

## 1.0.69

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.58 → 1.0.59
- @sap-ux/deploy-config-generator-shared 1.0.37 → 1.0.38
- @sap-ux/fiori-generator-shared 1.2.15 → 1.2.16
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.18
- @sap-ux/cf-deploy-config-sub-generator 1.0.46 → 1.0.47
- @sap-ux/inquirer-common 1.0.40 → 1.0.41

## 1.0.68

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/abap-deploy-config-sub-generator 1.0.57 → 1.0.58
- @sap-ux/cf-deploy-config-sub-generator 1.0.45 → 1.0.46
- @sap-ux/fiori-generator-shared 1.2.14 → 1.2.15
- @sap-ux/inquirer-common 1.0.39 → 1.0.40
- @sap-ux/odata-service-inquirer 3.2.16 → 3.2.17
- @sap-ux/deploy-config-generator-shared 1.0.36 → 1.0.37

## 1.0.67

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.13 → 1.2.14
- @sap-ux/abap-deploy-config-sub-generator 1.0.56 → 1.0.57
- @sap-ux/deploy-config-generator-shared 1.0.35 → 1.0.36
- @sap-ux/odata-service-inquirer 3.2.15 → 3.2.16
- @sap-ux/cf-deploy-config-sub-generator 1.0.44 → 1.0.45
- @sap-ux/inquirer-common 1.0.38 → 1.0.39

## 1.0.66

### Patch Changes

#### Release Date

2026-09-03

#### Bug Fixes

- Replace this.env.error() with throw to support newer Yeoman versions that no longer expose env.error [[6d6f4bf](https://github.com/SAP/open-ux-tools/commit/6d6f4bfc44585b778911a9ea69ae641a445d338c)]

## 1.0.65

### Patch Changes

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.34 → 1.0.35
- @sap-ux/odata-service-inquirer 3.2.14 → 3.2.15
- @sap-ux/abap-deploy-config-sub-generator 1.0.55 → 1.0.56
- @sap-ux/cf-deploy-config-sub-generator 1.0.43 → 1.0.44
- @sap-ux/fiori-generator-shared 1.2.12 → 1.2.13
- @sap-ux/inquirer-common 1.0.37 → 1.0.38

## 1.0.64

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.54 → 1.0.55
- @sap-ux/fiori-generator-shared 1.2.11 → 1.2.12
- @sap-ux/inquirer-common 1.0.36 → 1.0.37
- @sap-ux/odata-service-inquirer 3.2.13 → 3.2.14
- @sap-ux/cf-deploy-config-sub-generator 1.0.42 → 1.0.43
- @sap-ux/deploy-config-generator-shared 1.0.33 → 1.0.34

## 1.0.63

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.6 → 2.0.7
- @sap-ux/abap-deploy-config-sub-generator 1.0.53 → 1.0.54
- @sap-ux/deploy-config-generator-shared 1.0.32 → 1.0.33
- @sap-ux/fiori-generator-shared 1.2.10 → 1.2.11
- @sap-ux/odata-service-inquirer 3.2.12 → 3.2.13
- @sap-ux/ui5-config 1.0.9 → 1.0.9
- @sap-ux/inquirer-common 1.0.35 → 1.0.36
- @sap-ux/cf-deploy-config-sub-generator 1.0.41 → 1.0.42

## 1.0.62

### Patch Changes

#### Bug Fixes

- Upgrade js-yaml 4.2.0 → 4.3.1 to address CVE (GHSA-pm4m-ph32-ghv5) [[4f93997](https://github.com/SAP/open-ux-tools/commit/4f9399792acd60f967908570fc8621ee4f8e62bb)]

#### Workspace Updates

- @sap-ux/cf-deploy-config-sub-generator 1.0.40 → 1.0.41
- @sap-ux/ui5-config 1.0.8 → 1.0.9
- @sap-ux/abap-deploy-config-sub-generator 1.0.52 → 1.0.53
- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/odata-service-inquirer 3.2.11 → 3.2.12
- @sap-ux/inquirer-common 1.0.34 → 1.0.35
- @sap-ux/fiori-generator-shared 1.2.9 → 1.2.10
- @sap-ux/deploy-config-generator-shared 1.0.31 → 1.0.32

## 1.0.61

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.7 → 1.0.8
- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/abap-deploy-config-sub-generator 1.0.51 → 1.0.52
- @sap-ux/cf-deploy-config-sub-generator 1.0.39 → 1.0.40
- @sap-ux/fiori-generator-shared 1.2.8 → 1.2.9
- @sap-ux/inquirer-common 1.0.33 → 1.0.34
- @sap-ux/odata-service-inquirer 3.2.10 → 3.2.11
- @sap-ux/deploy-config-generator-shared 1.0.30 → 1.0.31

## 1.0.60

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.50 → 1.0.51
- @sap-ux/fiori-generator-shared 1.2.7 → 1.2.8
- @sap-ux/inquirer-common 1.0.32 → 1.0.33
- @sap-ux/odata-service-inquirer 3.2.9 → 3.2.10
- @sap-ux/cf-deploy-config-sub-generator 1.0.38 → 1.0.39
- @sap-ux/deploy-config-generator-shared 1.0.29 → 1.0.30

## 1.0.59

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.9
- @sap-ux/inquirer-common 1.0.31 → 1.0.32
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/abap-deploy-config-sub-generator 1.0.49 → 1.0.50
- @sap-ux/deploy-config-generator-shared 1.0.28 → 1.0.29
- @sap-ux/fiori-generator-shared 1.2.6 → 1.2.7
- @sap-ux/cf-deploy-config-sub-generator 1.0.37 → 1.0.38

## 1.0.58

### Patch Changes

#### Release Date

2026-08-19

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.48 → 1.0.49
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.0.57

### Patch Changes

#### Release Date

2026-08-11

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.47 → 1.0.48
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.0.56

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.30 → 1.0.31
- @sap-ux/odata-service-inquirer 3.2.7 → 3.2.8
- @sap-ux/abap-deploy-config-sub-generator 1.0.46 → 1.0.47
- @sap-ux/cf-deploy-config-sub-generator 1.0.36 → 1.0.37
- @sap-ux/deploy-config-generator-shared 1.0.28 → 1.0.28

## 1.0.55

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.29 → 1.0.30
- @sap-ux/abap-deploy-config-sub-generator 1.0.45 → 1.0.46
- @sap-ux/cf-deploy-config-sub-generator 1.0.35 → 1.0.36
- @sap-ux/deploy-config-generator-shared 1.0.28 → 1.0.28
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.7

## 1.0.54

### Patch Changes

#### Release Date

2026-08-06

#### Workspace Updates

- @sap-ux/cf-deploy-config-sub-generator 1.0.34 → 1.0.35

## 1.0.53

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.6 → 1.0.7
- @sap-ux/abap-deploy-config-sub-generator 1.0.44 → 1.0.45
- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/cf-deploy-config-sub-generator 1.0.33 → 1.0.34
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.6
- @sap-ux/inquirer-common 1.0.28 → 1.0.29
- @sap-ux/fiori-generator-shared 1.2.5 → 1.2.6
- @sap-ux/deploy-config-generator-shared 1.0.27 → 1.0.28

## 1.0.52

### Patch Changes

#### Release Date

2026-08-05

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.43 → 1.0.44

## 1.0.51

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.4 → 3.2.5
- @sap-ux/store 2.0.5 → 2.0.6
- @sap-ux/abap-deploy-config-sub-generator 1.0.42 → 1.0.43
- @sap-ux/deploy-config-generator-shared 1.0.26 → 1.0.27
- @sap-ux/fiori-generator-shared 1.2.4 → 1.2.5
- @sap-ux/ui5-config 1.0.6 → 1.0.6
- @sap-ux/inquirer-common 1.0.27 → 1.0.28
- @sap-ux/cf-deploy-config-sub-generator 1.0.32 → 1.0.33

## 1.0.50

### Patch Changes

#### Dependency Updates

- Upgrade @sap-devx/yeoman-ui-types 1.25.0 → 1.25.1 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/fiori-generator-shared 1.2.3 → 1.2.4
- @sap-ux/inquirer-common 1.0.26 → 1.0.27
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/ui5-config 1.0.5 → 1.0.6
- @sap-ux/abap-deploy-config-sub-generator 1.0.41 → 1.0.42
- @sap-ux/cf-deploy-config-sub-generator 1.0.31 → 1.0.32
- @sap-ux/deploy-config-generator-shared 1.0.25 → 1.0.26
- @sap-ux/odata-service-inquirer 3.2.3 → 3.2.4

## 1.0.49

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.40 → 1.0.41
- @sap-ux/cf-deploy-config-sub-generator 1.0.30 → 1.0.31
- @sap-ux/deploy-config-generator-shared 1.0.24 → 1.0.25
- @sap-ux/fiori-generator-shared 1.2.2 → 1.2.3
- @sap-ux/inquirer-common 1.0.25 → 1.0.26
- @sap-ux/odata-service-inquirer 3.2.2 → 3.2.3
- @sap-ux/store 2.0.4 → 2.0.5
- @sap-ux/ui5-config 1.0.5 → 1.0.5

## 1.0.48

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.39 → 1.0.40
- @sap-ux/odata-service-inquirer 3.2.2 → 3.2.2

## 1.0.47

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/abap-deploy-config-sub-generator 1.0.38 → 1.0.39
- @sap-ux/cf-deploy-config-sub-generator 1.0.29 → 1.0.30
- @sap-ux/fiori-generator-shared 1.2.1 → 1.2.2
- @sap-ux/inquirer-common 1.0.24 → 1.0.25
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.2
- @sap-ux/deploy-config-generator-shared 1.0.23 → 1.0.24

## 1.0.46

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/abap-deploy-config-sub-generator 1.0.37 → 1.0.38
- @sap-ux/cf-deploy-config-sub-generator 1.0.28 → 1.0.29
- @sap-ux/fiori-generator-shared 1.2.0 → 1.2.1
- @sap-ux/inquirer-common 1.0.23 → 1.0.24
- @sap-ux/odata-service-inquirer 3.2.0 → 3.2.1
- @sap-ux/deploy-config-generator-shared 1.0.22 → 1.0.23

## 1.0.45

### Patch Changes

#### Release Date

2026-07-17

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.36 → 1.0.37

## 1.0.44

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.1.0 → 3.2.0

## 1.0.43

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.25 → 3.1.0
- @sap-ux/fiori-generator-shared 1.1.0 → 1.2.0
- @sap-ux/abap-deploy-config-sub-generator 1.0.35 → 1.0.36
- @sap-ux/cf-deploy-config-sub-generator 1.0.27 → 1.0.28
- @sap-ux/deploy-config-generator-shared 1.0.21 → 1.0.22
- @sap-ux/inquirer-common 1.0.22 → 1.0.23

## 1.0.42

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.24 → 3.0.25

## 1.0.41

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.20 → 1.1.0
- @sap-ux/abap-deploy-config-sub-generator 1.0.34 → 1.0.35
- @sap-ux/cf-deploy-config-sub-generator 1.0.26 → 1.0.27
- @sap-ux/deploy-config-generator-shared 1.0.20 → 1.0.21
- @sap-ux/inquirer-common 1.0.21 → 1.0.22
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.24

## 1.0.40

### Patch Changes

#### Release Date

2026-07-14

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.33 → 1.0.34
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.0.39

### Patch Changes

#### Release Date

2026-07-08

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.32 → 1.0.33
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.0.38

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.19 → 1.0.20
- @sap-ux/abap-deploy-config-sub-generator 1.0.31 → 1.0.32
- @sap-ux/cf-deploy-config-sub-generator 1.0.25 → 1.0.26
- @sap-ux/deploy-config-generator-shared 1.0.19 → 1.0.20
- @sap-ux/inquirer-common 1.0.20 → 1.0.21
- @sap-ux/odata-service-inquirer 3.0.22 → 3.0.23
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/project-access 2.1.6 → 2.1.6
- @sap-ux/store 2.0.3 → 2.0.4
- @sap-ux/ui5-config 1.0.5 → 1.0.5

## 1.0.37

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.30 → 1.0.31
- @sap-ux/fiori-generator-shared 1.0.18 → 1.0.19
- @sap-ux/inquirer-common 1.0.19 → 1.0.20
- @sap-ux/odata-service-inquirer 3.0.21 → 3.0.22
- @sap-ux/cf-deploy-config-sub-generator 1.0.24 → 1.0.25
- @sap-ux/deploy-config-generator-shared 1.0.18 → 1.0.19

## 1.0.36

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.20 → 3.0.21
- @sap-ux/inquirer-common 1.0.18 → 1.0.19
- @sap-ux/ui5-config 1.0.4 → 1.0.5
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/abap-deploy-config-sub-generator 1.0.29 → 1.0.30
- @sap-ux/deploy-config-generator-shared 1.0.17 → 1.0.18
- @sap-ux/fiori-generator-shared 1.0.17 → 1.0.18
- @sap-ux/cf-deploy-config-sub-generator 1.0.23 → 1.0.24
- @sap-ux/project-access 2.1.5 → 2.1.6

## 1.0.35

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.28 → 1.0.29
- @sap-ux/cf-deploy-config-sub-generator 1.0.22 → 1.0.23
- @sap-ux/deploy-config-generator-shared 1.0.16 → 1.0.17
- @sap-ux/fiori-generator-shared 1.0.16 → 1.0.17
- @sap-ux/odata-service-inquirer 3.0.19 → 3.0.20
- @sap-ux/inquirer-common 1.0.17 → 1.0.18
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/ui5-config 1.0.3 → 1.0.4
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/store 2.0.2 → 2.0.3

## 1.0.34

### Patch Changes

#### Release Date

2026-07-02

#### Workspace Updates

- @sap-ux/cf-deploy-config-sub-generator 1.0.21 → 1.0.22

## 1.0.33

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.27 → 1.0.28

## 1.0.32

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.26 → 1.0.27
- @sap-ux/fiori-generator-shared 1.0.15 → 1.0.16
- @sap-ux/inquirer-common 1.0.16 → 1.0.17
- @sap-ux/odata-service-inquirer 3.0.18 → 3.0.19
- @sap-ux/cf-deploy-config-sub-generator 1.0.20 → 1.0.21
- @sap-ux/deploy-config-generator-shared 1.0.15 → 1.0.16

## 1.0.31

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.25 → 1.0.26
- @sap-ux/fiori-generator-shared 1.0.14 → 1.0.15
- @sap-ux/inquirer-common 1.0.15 → 1.0.16
- @sap-ux/odata-service-inquirer 3.0.17 → 3.0.18
- @sap-ux/cf-deploy-config-sub-generator 1.0.19 → 1.0.20
- @sap-ux/deploy-config-generator-shared 1.0.14 → 1.0.15

## 1.0.30

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/abap-deploy-config-sub-generator 1.0.24 → 1.0.25
- @sap-ux/cf-deploy-config-sub-generator 1.0.18 → 1.0.19
- @sap-ux/fiori-generator-shared 1.0.13 → 1.0.14
- @sap-ux/inquirer-common 1.0.14 → 1.0.15
- @sap-ux/odata-service-inquirer 3.0.16 → 3.0.17
- @sap-ux/deploy-config-generator-shared 1.0.13 → 1.0.14

## 1.0.29

### Patch Changes

#### Release Date

2026-06-29

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.23 → 1.0.24
- @sap-ux/odata-service-inquirer 3.0.16 → 3.0.16

## 1.0.28

### Patch Changes

#### Workspace Updates

- @sap-ux/cf-deploy-config-sub-generator 1.0.17 → 1.0.18

## 1.0.27

### Patch Changes

#### Dependency Updates

- Upgrade patch-level dependencies [[aed328d](https://github.com/SAP/open-ux-tools/commit/aed328da8a5c93e226c58e4d7dc14c7c82756259)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/store 2.0.1 → 2.0.2
- @sap-ux/abap-deploy-config-sub-generator 1.0.22 → 1.0.23
- @sap-ux/cf-deploy-config-sub-generator 1.0.16 → 1.0.17
- @sap-ux/odata-service-inquirer 3.0.15 → 3.0.16
- @sap-ux/inquirer-common 1.0.13 → 1.0.14
- @sap-ux/deploy-config-generator-shared 1.0.12 → 1.0.13
- @sap-ux/fiori-generator-shared 1.0.12 → 1.0.13
- @sap-ux/ui5-config 1.0.3 → 1.0.3

## 1.0.26

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/abap-deploy-config-sub-generator 1.0.21 → 1.0.22
- @sap-ux/cf-deploy-config-sub-generator 1.0.15 → 1.0.16
- @sap-ux/fiori-generator-shared 1.0.11 → 1.0.12
- @sap-ux/inquirer-common 1.0.12 → 1.0.13
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.15
- @sap-ux/deploy-config-generator-shared 1.0.11 → 1.0.12

## 1.0.25

### Patch Changes

#### Release Date

2026-06-24

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.20 → 1.0.21
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.14

## 1.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.13 → 3.0.14

## 1.0.23

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.13

## 1.0.22

### Patch Changes

#### Release Date

2026-06-19

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.19 → 1.0.20
- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.12

## 1.0.21

### Patch Changes

#### Release Date

2026-06-18

#### Workspace Updates

- @sap-ux/cf-deploy-config-sub-generator 1.0.14 → 1.0.15
- @sap-ux/abap-deploy-config-sub-generator 1.0.18 → 1.0.19

## 1.0.20

### Patch Changes

#### Bug Fixes

- align xs-security.json and XSUAA mta.yaml config with CDS convention [[f17f880](https://github.com/SAP/open-ux-tools/commit/f17f880229efb91320f9740a4f36e15bbccc1e60)]

#### Workspace Updates

- @sap-ux/cf-deploy-config-sub-generator 1.0.13 → 1.0.14

## 1.0.19

### Patch Changes

#### Release Date

2026-06-18

#### Workspace Updates

- @sap-ux/cf-deploy-config-sub-generator 1.0.12 → 1.0.13

## 1.0.18

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.17 → 1.0.18
- @sap-ux/inquirer-common 1.0.11 → 1.0.12
- @sap-ux/odata-service-inquirer 3.0.11 → 3.0.12
- @sap-ux/cf-deploy-config-sub-generator 1.0.11 → 1.0.12
- @sap-ux/deploy-config-generator-shared 1.0.11 → 1.0.11

## 1.0.17

### Patch Changes

#### Release Date

2026-06-16

#### Workspace Updates

- @sap-ux/abap-deploy-config-sub-generator 1.0.16 → 1.0.17

## 1.0.16

_Released: 2026-06-14T10:40:09Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@1.0.16
- @sap-ux/odata-service-inquirer@3.0.11

## 1.0.15

_Released: 2026-06-12T10:49:08Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@1.0.15
- @sap-ux/odata-service-inquirer@3.0.11

## 1.0.14

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@1.0.14
- @sap-ux/cf-deploy-config-sub-generator@1.0.11
- @sap-ux/inquirer-common@1.0.11
- @sap-ux/odata-service-inquirer@3.0.11
- @sap-ux/deploy-config-generator-shared@1.0.11
- @sap-ux/fiori-generator-shared@1.0.11

## 1.0.13

_Released: 2026-06-11T13:37:16Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@1.0.13
- @sap-ux/odata-service-inquirer@3.0.10

## 1.0.12

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@1.0.12
- @sap-ux/fiori-generator-shared@1.0.10
- @sap-ux/inquirer-common@1.0.10
- @sap-ux/odata-service-inquirer@3.0.10
- @sap-ux/cf-deploy-config-sub-generator@1.0.10
- @sap-ux/deploy-config-generator-shared@1.0.10

## 1.0.11

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- Updated dependencies [c8e8f7e]
    - @sap-ux/ui5-config@1.0.3
    - @sap-ux/abap-deploy-config-sub-generator@1.0.11
    - @sap-ux/project-access@2.1.2
    - @sap-ux/cf-deploy-config-sub-generator@1.0.9
    - @sap-ux/odata-service-inquirer@3.0.9
    - @sap-ux/inquirer-common@1.0.9
    - @sap-ux/fiori-generator-shared@1.0.9
    - @sap-ux/deploy-config-generator-shared@1.0.9

## 1.0.10

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/abap-deploy-config-sub-generator@1.0.10
    - @sap-ux/cf-deploy-config-sub-generator@1.0.8
    - @sap-ux/deploy-config-generator-shared@1.0.8
    - @sap-ux/fiori-generator-shared@1.0.8
    - @sap-ux/inquirer-common@1.0.8
    - @sap-ux/odata-service-inquirer@3.0.8

## 1.0.9

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- Updated dependencies [a328e14]
    - @sap-ux/fiori-generator-shared@1.0.7
    - @sap-ux/abap-deploy-config-sub-generator@1.0.9
    - @sap-ux/cf-deploy-config-sub-generator@1.0.7
    - @sap-ux/deploy-config-generator-shared@1.0.7
    - @sap-ux/inquirer-common@1.0.7
    - @sap-ux/odata-service-inquirer@3.0.7

## 1.0.8

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/abap-deploy-config-sub-generator@1.0.8
    - @sap-ux/cf-deploy-config-sub-generator@1.0.6
    - @sap-ux/fiori-generator-shared@1.0.6
    - @sap-ux/inquirer-common@1.0.6
    - @sap-ux/odata-service-inquirer@3.0.6
    - @sap-ux/deploy-config-generator-shared@1.0.6

## 1.0.7

_Released: 2026-06-04T12:10:05Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@1.0.7
- @sap-ux/odata-service-inquirer@3.0.5

## 1.0.6

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- Updated dependencies [4a19d53]
- Updated dependencies [b326a9a]
    - @sap-ux/cf-deploy-config-sub-generator@1.0.5
    - @sap-ux/project-access@2.1.0
    - @sap-ux/abap-deploy-config-sub-generator@1.0.6
    - @sap-ux/fiori-generator-shared@1.0.5
    - @sap-ux/inquirer-common@1.0.5
    - @sap-ux/odata-service-inquirer@3.0.5
    - @sap-ux/deploy-config-generator-shared@1.0.5

## 1.0.5

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/abap-deploy-config-sub-generator@1.0.5
    - @sap-ux/cf-deploy-config-sub-generator@1.0.4
    - @sap-ux/deploy-config-generator-shared@1.0.4
    - @sap-ux/fiori-generator-shared@1.0.4
    - @sap-ux/odata-service-inquirer@3.0.4
    - @sap-ux/inquirer-common@1.0.4
    - @sap-ux/project-access@2.0.3
    - @sap-ux/ui5-config@1.0.2
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/store@2.0.1

## 1.0.4

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- Updated dependencies [9580241]
    - @sap-ux/ui5-config@1.0.1
    - @sap-ux/abap-deploy-config-sub-generator@1.0.4
    - @sap-ux/project-access@2.0.2
    - @sap-ux/cf-deploy-config-sub-generator@1.0.3
    - @sap-ux/odata-service-inquirer@3.0.3
    - @sap-ux/inquirer-common@1.0.3
    - @sap-ux/fiori-generator-shared@1.0.3
    - @sap-ux/deploy-config-generator-shared@1.0.3

## 1.0.3

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@1.0.2
- @sap-ux/odata-service-inquirer@3.0.2
- @sap-ux/abap-deploy-config-sub-generator@1.0.3
- @sap-ux/cf-deploy-config-sub-generator@1.0.2
- @sap-ux/fiori-generator-shared@1.0.2
- @sap-ux/inquirer-common@1.0.2

## 1.0.2

_Released: 2026-06-02T08:56:31Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@1.0.2
- @sap-ux/odata-service-inquirer@3.0.1

## 1.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/abap-deploy-config-sub-generator@1.0.1
    - @sap-ux/cf-deploy-config-sub-generator@1.0.1
    - @sap-ux/fiori-generator-shared@1.0.1
    - @sap-ux/inquirer-common@1.0.1
    - @sap-ux/odata-service-inquirer@3.0.1
    - @sap-ux/deploy-config-generator-shared@1.0.1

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
    - @sap-ux/abap-deploy-config-sub-generator@1.0.0
    - @sap-ux/cf-deploy-config-sub-generator@1.0.0
    - @sap-ux/deploy-config-generator-shared@1.0.0
    - @sap-ux/fiori-generator-shared@1.0.0
    - @sap-ux/odata-service-inquirer@3.0.0
    - @sap-ux/inquirer-common@1.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/ui5-config@1.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/store@2.0.0

## 0.6.12

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- Updated dependencies [a1c9cd7]
    - @sap-ux/cf-deploy-config-sub-generator@0.3.7
    - @sap-ux/inquirer-common@0.13.6
    - @sap-ux/odata-service-inquirer@2.23.4
    - @sap-ux/abap-deploy-config-sub-generator@0.4.11
    - @sap-ux/deploy-config-generator-shared@0.2.6

## 0.6.11

_Released: 2026-05-29T06:59:27Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.4.10
- @sap-ux/odata-service-inquirer@2.23.3

## 0.6.10

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.2.6
- @sap-ux/odata-service-inquirer@2.23.3
- @sap-ux/abap-deploy-config-sub-generator@0.4.9
- @sap-ux/cf-deploy-config-sub-generator@0.3.6
- @sap-ux/fiori-generator-shared@0.15.6
- @sap-ux/inquirer-common@0.13.5

## 0.6.9

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- Updated dependencies [c12420a]
    - @sap-ux/store@1.6.1
    - @sap-ux/abap-deploy-config-sub-generator@0.4.8
    - @sap-ux/deploy-config-generator-shared@0.2.5
    - @sap-ux/fiori-generator-shared@0.15.5
    - @sap-ux/odata-service-inquirer@2.23.2
    - @sap-ux/ui5-config@0.31.1
    - @sap-ux/inquirer-common@0.13.4
    - @sap-ux/cf-deploy-config-sub-generator@0.3.5

## 0.6.8

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/cf-deploy-config-sub-generator@0.3.4
    - @sap-ux/abap-deploy-config-sub-generator@0.4.7
    - @sap-ux/deploy-config-generator-shared@0.2.4
    - @sap-ux/fiori-generator-shared@0.15.4
    - @sap-ux/odata-service-inquirer@2.23.1
    - @sap-ux/inquirer-common@0.13.3

## 0.6.7

_Released: 2026-05-25T14:44:33Z_

### Patch Changes

- Updated dependencies [acb9875]
    - @sap-ux/odata-service-inquirer@2.23.0

## 0.6.6

_Released: 2026-05-22T13:30:05Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.4.6
- @sap-ux/odata-service-inquirer@2.22.2

## 0.6.5

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- Updated dependencies [9752c40]
    - @sap-ux/ui5-config@0.31.1
    - @sap-ux/abap-deploy-config-sub-generator@0.4.5
    - @sap-ux/project-access@1.38.1
    - @sap-ux/cf-deploy-config-sub-generator@0.3.3
    - @sap-ux/odata-service-inquirer@2.22.2
    - @sap-ux/inquirer-common@0.13.2
    - @sap-ux/fiori-generator-shared@0.15.3
    - @sap-ux/deploy-config-generator-shared@0.2.3

## 0.6.4

_Released: 2026-05-21T14:58:44Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.4.4
- @sap-ux/odata-service-inquirer@2.22.1

## 0.6.3

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- Updated dependencies [63e6846]
    - @sap-ux/project-access@1.38.0
    - @sap-ux/abap-deploy-config-sub-generator@0.4.3
    - @sap-ux/cf-deploy-config-sub-generator@0.3.2
    - @sap-ux/fiori-generator-shared@0.15.2
    - @sap-ux/inquirer-common@0.13.1
    - @sap-ux/odata-service-inquirer@2.22.1
    - @sap-ux/deploy-config-generator-shared@0.2.2

## 0.6.2

_Released: 2026-05-18T08:15:14Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.4.2
- @sap-ux/odata-service-inquirer@2.22.0

## 0.6.1

_Released: 2026-05-15T13:12:06Z_

### Patch Changes

- 2c76f8f: chore: upgrade @sap-devx/yeoman-ui-types 1.23.0 → 1.25.0
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
    - @sap-ux/fiori-generator-shared@0.15.1
    - @sap-ux/inquirer-common@0.13.0
    - @sap-ux/odata-service-inquirer@2.22.0
    - @sap-ux/abap-deploy-config-sub-generator@0.4.1
    - @sap-ux/cf-deploy-config-sub-generator@0.3.1
    - @sap-ux/deploy-config-generator-shared@0.2.1

## 0.6.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/abap-deploy-config-sub-generator@0.4.0
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/cf-deploy-config-sub-generator@0.3.0
    - @sap-ux/deploy-config-generator-shared@0.2.0
    - @sap-ux/fiori-generator-shared@0.15.0
    - @sap-ux/inquirer-common@0.12.0
    - @sap-ux/odata-service-inquirer@2.21.0
    - @sap-ux/project-access@1.37.0
    - @sap-ux/store@1.6.0
    - @sap-ux/ui5-config@0.31.0

## 0.5.161

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.48
- @sap-ux/odata-service-inquirer@2.20.25
- @sap-ux/abap-deploy-config-sub-generator@0.3.37
- @sap-ux/cf-deploy-config-sub-generator@0.2.183
- @sap-ux/deploy-config-generator-shared@0.1.127

## 0.5.160

_Released: 2026-05-14T14:16:50Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.36

## 0.5.159

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/abap-deploy-config-sub-generator@0.3.35
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/cf-deploy-config-sub-generator@0.2.182
    - @sap-ux/deploy-config-generator-shared@0.1.127
    - @sap-ux/fiori-generator-shared@0.14.2
    - @sap-ux/inquirer-common@0.11.47
    - @sap-ux/odata-service-inquirer@2.20.24
    - @sap-ux/project-access@1.36.5
    - @sap-ux/store@1.5.14
    - @sap-ux/ui5-config@0.30.5

## 0.5.158

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/odata-service-inquirer@2.20.23
    - @sap-ux/project-access@1.36.4
    - @sap-ux/abap-deploy-config-sub-generator@0.3.34
    - @sap-ux/deploy-config-generator-shared@0.1.126
    - @sap-ux/fiori-generator-shared@0.14.1
    - @sap-ux/inquirer-common@0.11.46
    - @sap-ux/cf-deploy-config-sub-generator@0.2.181

## 0.5.157

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- Updated dependencies [9360ea5]
    - @sap-ux/fiori-generator-shared@0.14.0
    - @sap-ux/abap-deploy-config-sub-generator@0.3.33
    - @sap-ux/cf-deploy-config-sub-generator@0.2.180
    - @sap-ux/deploy-config-generator-shared@0.1.125
    - @sap-ux/inquirer-common@0.11.45
    - @sap-ux/odata-service-inquirer@2.20.22

## 0.5.156

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/inquirer-common@0.11.44
    - @sap-ux/odata-service-inquirer@2.20.21
    - @sap-ux/ui5-config@0.30.4
    - @sap-ux/deploy-config-generator-shared@0.1.124
    - @sap-ux/fiori-generator-shared@0.13.105
    - @sap-ux/abap-deploy-config-sub-generator@0.3.32
    - @sap-ux/cf-deploy-config-sub-generator@0.2.179
    - @sap-ux/project-access@1.36.3

## 0.5.155

_Released: 2026-05-01T15:46:09Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.178
- @sap-ux/abap-deploy-config-sub-generator@0.3.31

## 0.5.154

_Released: 2026-04-30T19:47:20Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.30

## 0.5.153

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.29
- @sap-ux/fiori-generator-shared@0.13.104
- @sap-ux/inquirer-common@0.11.43
- @sap-ux/odata-service-inquirer@2.20.20
- @sap-ux/deploy-config-generator-shared@0.1.123
- @sap-ux/project-access@1.36.2
- @sap-ux/cf-deploy-config-sub-generator@0.2.177

## 0.5.152

_Released: 2026-04-30T13:10:33Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.20.19
- @sap-ux/abap-deploy-config-sub-generator@0.3.28

## 0.5.151

_Released: 2026-04-29T16:22:20Z_

### Patch Changes

- Updated dependencies [8b2c55b]
    - @sap-ux/odata-service-inquirer@2.20.18

## 0.5.150

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
    - @sap-ux/project-access@1.36.1
    - @sap-ux/odata-service-inquirer@2.20.17
    - @sap-ux/abap-deploy-config-sub-generator@0.3.27
    - @sap-ux/deploy-config-generator-shared@0.1.122
    - @sap-ux/fiori-generator-shared@0.13.103
    - @sap-ux/cf-deploy-config-sub-generator@0.2.176
    - @sap-ux/inquirer-common@0.11.42

## 0.5.149

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/project-access@1.36.0
    - @sap-ux/abap-deploy-config-sub-generator@0.3.26
    - @sap-ux/cf-deploy-config-sub-generator@0.2.175
    - @sap-ux/fiori-generator-shared@0.13.102
    - @sap-ux/inquirer-common@0.11.41
    - @sap-ux/odata-service-inquirer@2.20.16
    - @sap-ux/deploy-config-generator-shared@0.1.121

## 0.5.148

_Released: 2026-04-27T07:30:24Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.25

## 0.5.147

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- Updated dependencies [03d3ea1]
    - @sap-ux/project-access@1.35.21
    - @sap-ux/abap-deploy-config-sub-generator@0.3.24
    - @sap-ux/cf-deploy-config-sub-generator@0.2.174
    - @sap-ux/fiori-generator-shared@0.13.101
    - @sap-ux/inquirer-common@0.11.40
    - @sap-ux/odata-service-inquirer@2.20.15
    - @sap-ux/deploy-config-generator-shared@0.1.120

## 0.5.146

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/fiori-generator-shared@0.13.100
    - @sap-ux/abap-deploy-config-sub-generator@0.3.23
    - @sap-ux/deploy-config-generator-shared@0.1.119
    - @sap-ux/odata-service-inquirer@2.20.14
    - @sap-ux/cf-deploy-config-sub-generator@0.2.173
    - @sap-ux/inquirer-common@0.11.39

## 0.5.145

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.38
- @sap-ux/abap-deploy-config-sub-generator@0.3.22
- @sap-ux/cf-deploy-config-sub-generator@0.2.172
- @sap-ux/deploy-config-generator-shared@0.1.118
- @sap-ux/odata-service-inquirer@2.20.13

## 0.5.144

_Released: 2026-04-20T12:41:53Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.171

## 0.5.143

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- 67d1f8b: Bump dotenv and configure "quiet" option
    - @sap-ux/abap-deploy-config-sub-generator@0.3.21
    - @sap-ux/fiori-generator-shared@0.13.99
    - @sap-ux/inquirer-common@0.11.37
    - @sap-ux/odata-service-inquirer@2.20.12
    - @sap-ux/cf-deploy-config-sub-generator@0.2.170
    - @sap-ux/deploy-config-generator-shared@0.1.118

## 0.5.142

_Released: 2026-04-15T08:11:32Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.20

## 0.5.141

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/abap-deploy-config-sub-generator@0.3.19
    - @sap-ux/cf-deploy-config-sub-generator@0.2.169
    - @sap-ux/deploy-config-generator-shared@0.1.117
    - @sap-ux/fiori-generator-shared@0.13.98
    - @sap-ux/inquirer-common@0.11.36
    - @sap-ux/odata-service-inquirer@2.20.11

## 0.5.140

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/btp-utils@1.1.13
    - @sap-ux/inquirer-common@0.11.35
    - @sap-ux/odata-service-inquirer@2.20.10
    - @sap-ux/ui5-config@0.30.3
    - @sap-ux/abap-deploy-config-sub-generator@0.3.18
    - @sap-ux/deploy-config-generator-shared@0.1.116
    - @sap-ux/fiori-generator-shared@0.13.97
    - @sap-ux/cf-deploy-config-sub-generator@0.2.168
    - @sap-ux/project-access@1.35.20

## 0.5.139

_Released: 2026-04-14T11:39:16Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.17

## 0.5.138

_Released: 2026-04-13T13:57:02Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.167

## 0.5.137

_Released: 2026-04-09T09:57:18Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.166

## 0.5.136

_Released: 2026-04-09T07:00:16Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.16

## 0.5.135

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
    - @sap-ux/inquirer-common@0.11.34
    - @sap-ux/ui5-config@0.30.2
    - @sap-ux/abap-deploy-config-sub-generator@0.3.15
    - @sap-ux/deploy-config-generator-shared@0.1.115
    - @sap-ux/fiori-generator-shared@0.13.96
    - @sap-ux/odata-service-inquirer@2.20.9
    - @sap-ux/cf-deploy-config-sub-generator@0.2.165
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/project-access@1.35.19
    - @sap-ux/store@1.5.13

## 0.5.134

_Released: 2026-04-07T11:09:34Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.14

## 0.5.133

_Released: 2026-04-02T13:21:06Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.164

## 0.5.132

_Released: 2026-04-02T12:50:13Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.163

## 0.5.131

_Released: 2026-04-01T14:51:40Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.13

## 0.5.130

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- Updated dependencies [3291f6c]
    - @sap-ux/project-access@1.35.18
    - @sap-ux/abap-deploy-config-sub-generator@0.3.12
    - @sap-ux/cf-deploy-config-sub-generator@0.2.162
    - @sap-ux/fiori-generator-shared@0.13.95
    - @sap-ux/inquirer-common@0.11.33
    - @sap-ux/odata-service-inquirer@2.20.8
    - @sap-ux/deploy-config-generator-shared@0.1.114

## 0.5.129

_Released: 2026-04-01T06:34:51Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.11

## 0.5.128

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(deploy-config-sub-generator): upgrade @sap-devx/yeoman-ui-types 1.22.0 → 1.23.0 (runtime dep); upgrade devDependencies (jest 30, i18next 25, @types/yeoman-generator 5.2.14)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/abap-deploy-config-sub-generator@0.3.10
    - @sap-ux/cf-deploy-config-sub-generator@0.2.161
    - @sap-ux/deploy-config-generator-shared@0.1.113
    - @sap-ux/fiori-generator-shared@0.13.94
    - @sap-ux/inquirer-common@0.11.32
    - @sap-ux/odata-service-inquirer@2.20.7
    - @sap-ux/store@1.5.12
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/project-access@1.35.17
    - @sap-ux/ui5-config@0.30.1

## 0.5.127

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.9
- @sap-ux/fiori-generator-shared@0.13.93
- @sap-ux/inquirer-common@0.11.31
- @sap-ux/odata-service-inquirer@2.20.6
- @sap-ux/cf-deploy-config-sub-generator@0.2.160
- @sap-ux/deploy-config-generator-shared@0.1.112

## 0.5.126

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/abap-deploy-config-sub-generator@0.3.8
    - @sap-ux/cf-deploy-config-sub-generator@0.2.159
    - @sap-ux/deploy-config-generator-shared@0.1.111
    - @sap-ux/fiori-generator-shared@0.13.92
    - @sap-ux/inquirer-common@0.11.30
    - @sap-ux/odata-service-inquirer@2.20.5

## 0.5.125

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- Updated dependencies [b66e827]
    - @sap-ux/project-access@1.35.17
    - @sap-ux/abap-deploy-config-sub-generator@0.3.7
    - @sap-ux/cf-deploy-config-sub-generator@0.2.158
    - @sap-ux/fiori-generator-shared@0.13.91
    - @sap-ux/inquirer-common@0.11.29
    - @sap-ux/odata-service-inquirer@2.20.4
    - @sap-ux/deploy-config-generator-shared@0.1.110

## 0.5.124

_Released: 2026-03-26T16:48:32Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.6

## 0.5.123

_Released: 2026-03-26T15:15:10Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.5

## 0.5.122

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(deploy-config-sub-generator): upgrade i18next 25.8.18 → 25.8.20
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
    - @sap-ux/abap-deploy-config-sub-generator@0.3.4
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/cf-deploy-config-sub-generator@0.2.157
    - @sap-ux/deploy-config-generator-shared@0.1.109
    - @sap-ux/fiori-generator-shared@0.13.90
    - @sap-ux/inquirer-common@0.11.28
    - @sap-ux/odata-service-inquirer@2.20.3
    - @sap-ux/project-access@1.35.16
    - @sap-ux/store@1.5.11
    - @sap-ux/ui5-config@0.30.1

## 0.5.121

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- Updated dependencies [f384ace]
    - @sap-ux/project-access@1.35.15
    - @sap-ux/abap-deploy-config-sub-generator@0.3.3
    - @sap-ux/cf-deploy-config-sub-generator@0.2.156
    - @sap-ux/fiori-generator-shared@0.13.89
    - @sap-ux/inquirer-common@0.11.27
    - @sap-ux/odata-service-inquirer@2.20.2
    - @sap-ux/deploy-config-generator-shared@0.1.108

## 0.5.120

_Released: 2026-03-23T18:25:40Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.2
- @sap-ux/deploy-config-generator-shared@0.1.107
- @sap-ux/fiori-generator-shared@0.13.88
- @sap-ux/odata-service-inquirer@2.20.1

## 0.5.119

_Released: 2026-03-23T14:11:51Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.155

## 0.5.118

_Released: 2026-03-23T10:51:10Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.3.1

## 0.5.117

_Released: 2026-03-20T16:07:49Z_

### Patch Changes

- Updated dependencies [25e5177]
    - @sap-ux/abap-deploy-config-sub-generator@0.3.0
    - @sap-ux/odata-service-inquirer@2.20.0
    - @sap-ux/ui5-config@0.30.0
    - @sap-ux/inquirer-common@0.11.26
    - @sap-ux/project-access@1.35.14
    - @sap-ux/cf-deploy-config-sub-generator@0.2.154
    - @sap-ux/deploy-config-generator-shared@0.1.107
    - @sap-ux/fiori-generator-shared@0.13.88

## 0.5.116

_Released: 2026-03-20T15:34:52Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.153

## 0.5.115

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- Updated dependencies [ae6758f]
    - @sap-ux/fiori-generator-shared@0.13.87
    - @sap-ux/abap-deploy-config-sub-generator@0.2.33
    - @sap-ux/cf-deploy-config-sub-generator@0.2.152
    - @sap-ux/deploy-config-generator-shared@0.1.106
    - @sap-ux/inquirer-common@0.11.25
    - @sap-ux/odata-service-inquirer@2.19.14

## 0.5.114

_Released: 2026-03-18T15:22:00Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.32

## 0.5.113

_Released: 2026-03-17T08:35:25Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.31

## 0.5.112

_Released: 2026-03-17T07:55:04Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.30
- @sap-ux/deploy-config-generator-shared@0.1.105
- @sap-ux/fiori-generator-shared@0.13.86
- @sap-ux/odata-service-inquirer@2.19.13

## 0.5.111

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/abap-deploy-config-sub-generator@0.2.29
    - @sap-ux/cf-deploy-config-sub-generator@0.2.151
    - @sap-ux/deploy-config-generator-shared@0.1.105
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/inquirer-common@0.11.24
    - @sap-ux/odata-service-inquirer@2.19.12
    - @sap-ux/store@1.5.10
    - @sap-ux/ui5-config@0.29.21

## 0.5.110

_Released: 2026-03-13T07:45:50Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.28

## 0.5.109

_Released: 2026-03-10T13:28:49Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.27

## 0.5.108

_Released: 2026-03-06T14:12:58Z_

### Patch Changes

- Updated dependencies [32d028b]
    - @sap-ux/odata-service-inquirer@2.19.11

## 0.5.107

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.23
- @sap-ux/odata-service-inquirer@2.19.10
- @sap-ux/abap-deploy-config-sub-generator@0.2.26
- @sap-ux/cf-deploy-config-sub-generator@0.2.150
- @sap-ux/deploy-config-generator-shared@0.1.104

## 0.5.106

_Released: 2026-03-06T10:26:32Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.25

## 0.5.105

_Released: 2026-03-05T23:21:37Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.24
- @sap-ux/deploy-config-generator-shared@0.1.104
- @sap-ux/fiori-generator-shared@0.13.85
- @sap-ux/odata-service-inquirer@2.19.9

## 0.5.104

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- Updated dependencies [d834713]
    - @sap-ux/project-access@1.35.13
    - @sap-ux/abap-deploy-config-sub-generator@0.2.23
    - @sap-ux/cf-deploy-config-sub-generator@0.2.149
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/inquirer-common@0.11.22
    - @sap-ux/odata-service-inquirer@2.19.8
    - @sap-ux/deploy-config-generator-shared@0.1.104

## 0.5.103

_Released: 2026-03-05T15:09:36Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.22

## 0.5.102

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- fdd57de: fix(deps): update dependency dotenv to v17
- Updated dependencies [7c06ef0]
    - @sap-ux/inquirer-common@0.11.21
    - @sap-ux/odata-service-inquirer@2.19.7
    - @sap-ux/project-access@1.35.12
    - @sap-ux/abap-deploy-config-sub-generator@0.2.21
    - @sap-ux/fiori-generator-shared@0.13.84
    - @sap-ux/ui5-config@0.29.21
    - @sap-ux/deploy-config-generator-shared@0.1.103
    - @sap-ux/cf-deploy-config-sub-generator@0.2.148

## 0.5.101

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- 5aff25c: fix(deps): update dependency fs-extra to v11
    - @sap-ux/abap-deploy-config-sub-generator@0.2.20
    - @sap-ux/cf-deploy-config-sub-generator@0.2.147
    - @sap-ux/odata-service-inquirer@2.19.6
    - @sap-ux/inquirer-common@0.11.20
    - @sap-ux/deploy-config-generator-shared@0.1.102

## 0.5.100

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- f5f9a78: fix(deps): update dependency @sap-devx/yeoman-ui-types to v1.22.0
- ac58145: fix(deps): update dependency fs-extra to v10.1.0
- Updated dependencies [f5f9a78]
    - @sap-ux/abap-deploy-config-sub-generator@0.2.19
    - @sap-ux/cf-deploy-config-sub-generator@0.2.146
    - @sap-ux/deploy-config-generator-shared@0.1.102
    - @sap-ux/inquirer-common@0.11.19
    - @sap-ux/odata-service-inquirer@2.19.5
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/fiori-generator-shared@0.13.83
    - @sap-ux/project-access@1.35.11
    - @sap-ux/store@1.5.9
    - @sap-ux/ui5-config@0.29.20

## 0.5.99

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- Updated dependencies [2302698]
    - @sap-ux/inquirer-common@0.11.18
    - @sap-ux/odata-service-inquirer@2.19.4
    - @sap-ux/cf-deploy-config-sub-generator@0.2.145
    - @sap-ux/deploy-config-generator-shared@0.1.101
    - @sap-ux/abap-deploy-config-sub-generator@0.2.18
    - @sap-ux/fiori-generator-shared@0.13.82

## 0.5.98

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- Updated dependencies [c09b843]
    - @sap-ux/ui5-config@0.29.20
    - @sap-ux/abap-deploy-config-sub-generator@0.2.17
    - @sap-ux/project-access@1.35.11
    - @sap-ux/cf-deploy-config-sub-generator@0.2.144
    - @sap-ux/odata-service-inquirer@2.19.3
    - @sap-ux/inquirer-common@0.11.17
    - @sap-ux/fiori-generator-shared@0.13.82
    - @sap-ux/deploy-config-generator-shared@0.1.101

## 0.5.97

_Released: 2026-03-04T11:03:29Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.16

## 0.5.96

_Released: 2026-03-03T08:27:12Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.15
- @sap-ux/deploy-config-generator-shared@0.1.100
- @sap-ux/fiori-generator-shared@0.13.81
- @sap-ux/odata-service-inquirer@2.19.2

## 0.5.95

_Released: 2026-02-27T17:32:57Z_

### Patch Changes

- Updated dependencies [bda1120]
    - @sap-ux/odata-service-inquirer@2.19.1

## 0.5.94

_Released: 2026-02-27T16:28:36Z_

### Patch Changes

- Updated dependencies [698fd9e]
    - @sap-ux/odata-service-inquirer@2.19.0

## 0.5.93

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/odata-service-inquirer@2.18.13
    - @sap-ux/project-access@1.35.10
    - @sap-ux/inquirer-common@0.11.16
    - @sap-ux/abap-deploy-config-sub-generator@0.2.14
    - @sap-ux/deploy-config-generator-shared@0.1.100
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/cf-deploy-config-sub-generator@0.2.143

## 0.5.92

_Released: 2026-02-27T14:38:29Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.13

## 0.5.91

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/abap-deploy-config-sub-generator@0.2.12
    - @sap-ux/cf-deploy-config-sub-generator@0.2.142
    - @sap-ux/deploy-config-generator-shared@0.1.99
    - @sap-ux/fiori-generator-shared@0.13.80
    - @sap-ux/odata-service-inquirer@2.18.12
    - @sap-ux/inquirer-common@0.11.15
    - @sap-ux/store@1.5.8
    - @sap-ux/ui5-config@0.29.19

## 0.5.90

_Released: 2026-02-25T14:21:41Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.11

## 0.5.89

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- @sap-ux/project-access@1.35.9
- @sap-ux/abap-deploy-config-sub-generator@0.2.10
- @sap-ux/deploy-config-generator-shared@0.1.98
- @sap-ux/fiori-generator-shared@0.13.79
- @sap-ux/odata-service-inquirer@2.18.11
- @sap-ux/cf-deploy-config-sub-generator@0.2.141
- @sap-ux/inquirer-common@0.11.14

## 0.5.88

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- Updated dependencies [0ecc5f1]
    - @sap-ux/project-access@1.35.8
    - @sap-ux/abap-deploy-config-sub-generator@0.2.9
    - @sap-ux/cf-deploy-config-sub-generator@0.2.140
    - @sap-ux/fiori-generator-shared@0.13.78
    - @sap-ux/inquirer-common@0.11.13
    - @sap-ux/odata-service-inquirer@2.18.10
    - @sap-ux/deploy-config-generator-shared@0.1.97

## 0.5.87

_Released: 2026-02-23T15:13:48Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.8

## 0.5.86

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- Updated dependencies [d92cd35]
    - @sap-ux/ui5-config@0.29.19
    - @sap-ux/abap-deploy-config-sub-generator@0.2.7
    - @sap-ux/project-access@1.35.7
    - @sap-ux/cf-deploy-config-sub-generator@0.2.139
    - @sap-ux/odata-service-inquirer@2.18.9
    - @sap-ux/inquirer-common@0.11.12
    - @sap-ux/fiori-generator-shared@0.13.77
    - @sap-ux/deploy-config-generator-shared@0.1.96

## 0.5.85

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- d588c26: fix(deps): update dependency rimraf to v6.1.3
- Updated dependencies [ff634b0]
- Updated dependencies [d588c26]
    - @sap-ux/inquirer-common@0.11.11
    - @sap-ux/odata-service-inquirer@2.18.8
    - @sap-ux/cf-deploy-config-sub-generator@0.2.138
    - @sap-ux/deploy-config-generator-shared@0.1.95
    - @sap-ux/abap-deploy-config-sub-generator@0.2.6
    - @sap-ux/fiori-generator-shared@0.13.76

## 0.5.84

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/abap-deploy-config-sub-generator@0.2.5
    - @sap-ux/cf-deploy-config-sub-generator@0.2.137
    - @sap-ux/deploy-config-generator-shared@0.1.95
    - @sap-ux/fiori-generator-shared@0.13.76
    - @sap-ux/inquirer-common@0.11.10
    - @sap-ux/odata-service-inquirer@2.18.7
    - @sap-ux/store@1.5.7
    - @sap-ux/ui5-config@0.29.18

## 0.5.83

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- Updated dependencies [c94cc8e]
- Updated dependencies [bb310dc]
- Updated dependencies [e5bc3ca]
    - @sap-ux/deploy-config-generator-shared@0.1.94
    - @sap-ux/fiori-generator-shared@0.13.75
    - @sap-ux/inquirer-common@0.11.9
    - @sap-ux/project-access@1.35.6
    - @sap-ux/ui5-config@0.29.18
    - @sap-ux/abap-deploy-config-sub-generator@0.2.4
    - @sap-ux/cf-deploy-config-sub-generator@0.2.136
    - @sap-ux/odata-service-inquirer@2.18.6

## 0.5.82

_Released: 2026-02-20T11:22:50Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.2.3

## 0.5.81

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/odata-service-inquirer@2.18.5
    - @sap-ux/project-access@1.35.5
    - @sap-ux/inquirer-common@0.11.8
    - @sap-ux/abap-deploy-config-sub-generator@0.2.2
    - @sap-ux/deploy-config-generator-shared@0.1.93
    - @sap-ux/fiori-generator-shared@0.13.74
    - @sap-ux/cf-deploy-config-sub-generator@0.2.135

## 0.5.80

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/abap-deploy-config-sub-generator@0.2.1
    - @sap-ux/cf-deploy-config-sub-generator@0.2.134
    - @sap-ux/deploy-config-generator-shared@0.1.92
    - @sap-ux/fiori-generator-shared@0.13.73
    - @sap-ux/inquirer-common@0.11.7
    - @sap-ux/odata-service-inquirer@2.18.4

## 0.5.79

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- Updated dependencies [e7f58d7]
    - @sap-ux/abap-deploy-config-sub-generator@0.2.0
    - @sap-ux/ui5-config@0.29.17
    - @sap-ux/deploy-config-generator-shared@0.1.91
    - @sap-ux/fiori-generator-shared@0.13.72
    - @sap-ux/odata-service-inquirer@2.18.3
    - @sap-ux/project-access@1.35.4
    - @sap-ux/cf-deploy-config-sub-generator@0.2.133
    - @sap-ux/inquirer-common@0.11.6

## 0.5.78

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- Updated dependencies [9f94937]
    - @sap-ux/store@1.5.6
    - @sap-ux/abap-deploy-config-sub-generator@0.1.148
    - @sap-ux/deploy-config-generator-shared@0.1.90
    - @sap-ux/fiori-generator-shared@0.13.71
    - @sap-ux/odata-service-inquirer@2.18.2
    - @sap-ux/ui5-config@0.29.16
    - @sap-ux/inquirer-common@0.11.5
    - @sap-ux/cf-deploy-config-sub-generator@0.2.132

## 0.5.77

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- Updated dependencies [346f09c]
    - @sap-ux/project-access@1.35.3
    - @sap-ux/abap-deploy-config-sub-generator@0.1.147
    - @sap-ux/cf-deploy-config-sub-generator@0.2.131
    - @sap-ux/fiori-generator-shared@0.13.70
    - @sap-ux/inquirer-common@0.11.4
    - @sap-ux/odata-service-inquirer@2.18.1
    - @sap-ux/deploy-config-generator-shared@0.1.89

## 0.5.76

_Released: 2026-02-12T16:26:42Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.130

## 0.5.75

_Released: 2026-02-12T12:53:37Z_

### Patch Changes

- Updated dependencies [bb5eea0]
    - @sap-ux/odata-service-inquirer@2.18.0

## 0.5.74

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- Updated dependencies [d2b772d]
    - @sap-ux/project-access@1.35.2
    - @sap-ux/abap-deploy-config-sub-generator@0.1.146
    - @sap-ux/cf-deploy-config-sub-generator@0.2.129
    - @sap-ux/fiori-generator-shared@0.13.69
    - @sap-ux/inquirer-common@0.11.3
    - @sap-ux/odata-service-inquirer@2.17.3
    - @sap-ux/deploy-config-generator-shared@0.1.88

## 0.5.73

_Released: 2026-02-11T12:08:25Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.128

## 0.5.72

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/odata-service-inquirer@2.17.2
    - @sap-ux/inquirer-common@0.11.2
    - @sap-ux/ui5-config@0.29.16
    - @sap-ux/btp-utils@1.1.8
    - @sap-ux/abap-deploy-config-sub-generator@0.1.145
    - @sap-ux/deploy-config-generator-shared@0.1.87
    - @sap-ux/fiori-generator-shared@0.13.68
    - @sap-ux/cf-deploy-config-sub-generator@0.2.127
    - @sap-ux/project-access@1.35.1

## 0.5.71

_Released: 2026-02-10T08:40:44Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.1.144

## 0.5.70

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- Updated dependencies [1ad56d1]
    - @sap-ux/odata-service-inquirer@2.17.1
    - @sap-ux/inquirer-common@0.11.1
    - @sap-ux/cf-deploy-config-sub-generator@0.2.126
    - @sap-ux/deploy-config-generator-shared@0.1.86
    - @sap-ux/abap-deploy-config-sub-generator@0.1.143

## 0.5.69

_Released: 2026-02-09T11:21:43Z_

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/odata-service-inquirer@2.17.0
    - @sap-ux/inquirer-common@0.11.0
    - @sap-ux/project-access@1.35.0
    - @sap-ux/cf-deploy-config-sub-generator@0.2.125
    - @sap-ux/deploy-config-generator-shared@0.1.86
    - @sap-ux/abap-deploy-config-sub-generator@0.1.142
    - @sap-ux/fiori-generator-shared@0.13.67

## 0.5.68

_Released: 2026-02-09T10:08:59Z_

### Patch Changes

- Updated dependencies [14e914a]
    - @sap-ux/odata-service-inquirer@2.16.11

## 0.5.67

_Released: 2026-02-07T13:20:19Z_

### Patch Changes

- Updated dependencies [722266d]
    - @sap-ux/odata-service-inquirer@2.16.10

## 0.5.66

_Released: 2026-02-06T10:18:27Z_

### Patch Changes

- Updated dependencies [ac865af]
    - @sap-ux/odata-service-inquirer@2.16.9

## 0.5.65

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- Updated dependencies [467e6aa]
    - @sap-ux/project-access@1.34.7
    - @sap-ux/abap-deploy-config-sub-generator@0.1.141
    - @sap-ux/cf-deploy-config-sub-generator@0.2.124
    - @sap-ux/fiori-generator-shared@0.13.66
    - @sap-ux/odata-service-inquirer@2.16.8
    - @sap-ux/deploy-config-generator-shared@0.1.85
    - @sap-ux/inquirer-common@0.10.26

## 0.5.64

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- Updated dependencies [38e215e]
- Updated dependencies [9a96150]
    - @sap-ux/store@1.5.5
    - @sap-ux/odata-service-inquirer@2.16.7
    - @sap-ux/abap-deploy-config-sub-generator@0.1.140
    - @sap-ux/deploy-config-generator-shared@0.1.84
    - @sap-ux/fiori-generator-shared@0.13.65
    - @sap-ux/ui5-config@0.29.15
    - @sap-ux/inquirer-common@0.10.25
    - @sap-ux/cf-deploy-config-sub-generator@0.2.123

## 0.5.63

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- Updated dependencies [83e3b70]
    - @sap-ux/store@1.5.4
    - @sap-ux/abap-deploy-config-sub-generator@0.1.139
    - @sap-ux/deploy-config-generator-shared@0.1.83
    - @sap-ux/fiori-generator-shared@0.13.64
    - @sap-ux/odata-service-inquirer@2.16.6
    - @sap-ux/ui5-config@0.29.15
    - @sap-ux/inquirer-common@0.10.24
    - @sap-ux/cf-deploy-config-sub-generator@0.2.122

## 0.5.62

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/fiori-generator-shared@0.13.63
    - @sap-ux/inquirer-common@0.10.23
    - @sap-ux/project-access@1.34.6
    - @sap-ux/ui5-config@0.29.15
    - @sap-ux/abap-deploy-config-sub-generator@0.1.138
    - @sap-ux/odata-service-inquirer@2.16.5
    - @sap-ux/cf-deploy-config-sub-generator@0.2.121
    - @sap-ux/deploy-config-generator-shared@0.1.82

## 0.5.61

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- 9f11dd2: chore - address audit issues
- Updated dependencies [9f11dd2]
    - @sap-ux/cf-deploy-config-sub-generator@0.2.120
    - @sap-ux/odata-service-inquirer@2.16.4
    - @sap-ux/inquirer-common@0.10.22
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/deploy-config-generator-shared@0.1.81
    - @sap-ux/abap-deploy-config-sub-generator@0.1.137
    - @sap-ux/fiori-generator-shared@0.13.62

## 0.5.60

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/odata-service-inquirer@2.16.3
    - @sap-ux/project-access@1.34.5
    - @sap-ux/deploy-config-generator-shared@0.1.80
    - @sap-ux/fiori-generator-shared@0.13.61
    - @sap-ux/inquirer-common@0.10.21
    - @sap-ux/abap-deploy-config-sub-generator@0.1.136
    - @sap-ux/cf-deploy-config-sub-generator@0.2.119

## 0.5.59

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- ea7a16c: Fix Extend lodash vulnerability
- Updated dependencies [ea7a16c]
    - @sap-ux/inquirer-common@0.10.20
    - @sap-ux/ui5-config@0.29.14
    - @sap-ux/abap-deploy-config-sub-generator@0.1.135
    - @sap-ux/deploy-config-generator-shared@0.1.79
    - @sap-ux/fiori-generator-shared@0.13.60
    - @sap-ux/odata-service-inquirer@2.16.2
    - @sap-ux/cf-deploy-config-sub-generator@0.2.118
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/project-access@1.34.4
    - @sap-ux/store@1.5.3

## 0.5.58

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- Updated dependencies [6d71400]
    - @sap-ux/project-access@1.34.3
    - @sap-ux/inquirer-common@0.10.19
    - @sap-ux/odata-service-inquirer@2.16.1
    - @sap-ux/abap-deploy-config-sub-generator@0.1.134
    - @sap-ux/cf-deploy-config-sub-generator@0.2.117
    - @sap-ux/fiori-generator-shared@0.13.59
    - @sap-ux/deploy-config-generator-shared@0.1.78

## 0.5.57

_Released: 2026-01-28T15:52:09Z_

### Patch Changes

- Updated dependencies [92244b8]
    - @sap-ux/odata-service-inquirer@2.16.0

## 0.5.56

_Released: 2026-01-28T12:56:39Z_

### Patch Changes

- Updated dependencies [1d3e398]
    - @sap-ux/odata-service-inquirer@2.15.0

## 0.5.55

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- Updated dependencies [be6ea11]
    - @sap-ux/store@1.5.2
    - @sap-ux/abap-deploy-config-sub-generator@0.1.133
    - @sap-ux/deploy-config-generator-shared@0.1.77
    - @sap-ux/fiori-generator-shared@0.13.58
    - @sap-ux/odata-service-inquirer@2.14.19
    - @sap-ux/ui5-config@0.29.13
    - @sap-ux/inquirer-common@0.10.18
    - @sap-ux/cf-deploy-config-sub-generator@0.2.116

## 0.5.54

_Released: 2026-01-26T09:14:13Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.76
- @sap-ux/fiori-generator-shared@0.13.57
- @sap-ux/odata-service-inquirer@2.14.18
- @sap-ux/abap-deploy-config-sub-generator@0.1.132

## 0.5.53

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- c707af1: fix(deps): update dependency dotenv to v16.6.1
    - @sap-ux/abap-deploy-config-sub-generator@0.1.131
    - @sap-ux/fiori-generator-shared@0.13.57
    - @sap-ux/inquirer-common@0.10.17
    - @sap-ux/odata-service-inquirer@2.14.17
    - @sap-ux/cf-deploy-config-sub-generator@0.2.115
    - @sap-ux/deploy-config-generator-shared@0.1.76

## 0.5.52

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- d11943d: fix(deps): update dependency i18next to v25.8.0
- Updated dependencies [d11943d]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.130
    - @sap-ux/cf-deploy-config-sub-generator@0.2.114
    - @sap-ux/deploy-config-generator-shared@0.1.75
    - @sap-ux/fiori-generator-shared@0.13.56
    - @sap-ux/inquirer-common@0.10.16
    - @sap-ux/odata-service-inquirer@2.14.16

## 0.5.51

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- Updated dependencies [32f8644]
    - @sap-ux/store@1.5.1
    - @sap-ux/abap-deploy-config-sub-generator@0.1.129
    - @sap-ux/deploy-config-generator-shared@0.1.74
    - @sap-ux/fiori-generator-shared@0.13.55
    - @sap-ux/odata-service-inquirer@2.14.15
    - @sap-ux/ui5-config@0.29.13
    - @sap-ux/inquirer-common@0.10.15
    - @sap-ux/cf-deploy-config-sub-generator@0.2.113

## 0.5.50

_Released: 2026-01-23T10:10:07Z_

### Patch Changes

- Updated dependencies [e746e10]
    - @sap-ux/odata-service-inquirer@2.14.14

## 0.5.49

_Released: 2026-01-22T13:16:27Z_

### Patch Changes

- Updated dependencies [a90c3e7]
    - @sap-ux/odata-service-inquirer@2.14.13

## 0.5.48

_Released: 2026-01-21T17:53:12Z_

### Patch Changes

- Updated dependencies [f31a340]
    - @sap-ux/odata-service-inquirer@2.14.12

## 0.5.47

_Released: 2026-01-21T14:01:11Z_

### Patch Changes

- Updated dependencies [43a86e2]
    - @sap-ux/odata-service-inquirer@2.14.11

## 0.5.46

_Released: 2026-01-20T14:28:12Z_

### Patch Changes

- Updated dependencies [33d92e4]
    - @sap-ux/odata-service-inquirer@2.14.10

## 0.5.45

_Released: 2026-01-20T11:22:57Z_

### Patch Changes

- Updated dependencies [090cdec]
    - @sap-ux/odata-service-inquirer@2.14.9

## 0.5.44

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.14
- @sap-ux/cf-deploy-config-sub-generator@0.2.112
- @sap-ux/deploy-config-generator-shared@0.1.73
- @sap-ux/odata-service-inquirer@2.14.8
- @sap-ux/abap-deploy-config-sub-generator@0.1.128

## 0.5.43

_Released: 2026-01-16T14:56:13Z_

### Patch Changes

- Updated dependencies [7597059]
    - @sap-ux/odata-service-inquirer@2.14.7

## 0.5.42

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- Updated dependencies [be67fc4]
- Updated dependencies [be67fc4]
    - @sap-ux/ui5-config@0.29.13
    - @sap-ux/project-access@1.34.2
    - @sap-ux/abap-deploy-config-sub-generator@0.1.127
    - @sap-ux/cf-deploy-config-sub-generator@0.2.111
    - @sap-ux/fiori-generator-shared@0.13.54
    - @sap-ux/odata-service-inquirer@2.14.6
    - @sap-ux/inquirer-common@0.10.13
    - @sap-ux/deploy-config-generator-shared@0.1.73

## 0.5.41

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- Updated dependencies [c9fd939]
    - @sap-ux/store@1.5.0
    - @sap-ux/abap-deploy-config-sub-generator@0.1.126
    - @sap-ux/deploy-config-generator-shared@0.1.72
    - @sap-ux/fiori-generator-shared@0.13.53
    - @sap-ux/odata-service-inquirer@2.14.5
    - @sap-ux/ui5-config@0.29.12
    - @sap-ux/inquirer-common@0.10.12
    - @sap-ux/cf-deploy-config-sub-generator@0.2.110

## 0.5.40

_Released: 2026-01-16T10:16:49Z_

### Patch Changes

- Updated dependencies [4ec10e4]
    - @sap-ux/odata-service-inquirer@2.14.4

## 0.5.39

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- Updated dependencies [55ac9f0]
    - @sap-ux/project-access@1.34.1
    - @sap-ux/odata-service-inquirer@2.14.3
    - @sap-ux/abap-deploy-config-sub-generator@0.1.125
    - @sap-ux/cf-deploy-config-sub-generator@0.2.109
    - @sap-ux/fiori-generator-shared@0.13.52
    - @sap-ux/deploy-config-generator-shared@0.1.71
    - @sap-ux/inquirer-common@0.10.11

## 0.5.38

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- Updated dependencies [b132944]
    - @sap-ux/project-access@1.34.0
    - @sap-ux/abap-deploy-config-sub-generator@0.1.124
    - @sap-ux/cf-deploy-config-sub-generator@0.2.108
    - @sap-ux/fiori-generator-shared@0.13.51
    - @sap-ux/odata-service-inquirer@2.14.2
    - @sap-ux/deploy-config-generator-shared@0.1.70
    - @sap-ux/inquirer-common@0.10.10

## 0.5.37

_Released: 2026-01-13T18:24:08Z_

### Patch Changes

- Updated dependencies [5d2a018]
    - @sap-ux/odata-service-inquirer@2.14.1

## 0.5.36

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- Updated dependencies [f13d1c2]
    - @sap-ux/odata-service-inquirer@2.14.0
    - @sap-ux/project-access@1.33.2
    - @sap-ux/abap-deploy-config-sub-generator@0.1.123
    - @sap-ux/cf-deploy-config-sub-generator@0.2.107
    - @sap-ux/fiori-generator-shared@0.13.50
    - @sap-ux/deploy-config-generator-shared@0.1.69
    - @sap-ux/inquirer-common@0.10.9

## 0.5.35

_Released: 2026-01-12T09:10:27Z_

### Patch Changes

- d6562c8: Overwrite is only passed if the prompt is shown
    - @sap-ux/abap-deploy-config-sub-generator@0.1.122
    - @sap-ux/odata-service-inquirer@2.13.10

## 0.5.34

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/odata-service-inquirer@2.13.10
    - @sap-ux/inquirer-common@0.10.8
    - @sap-ux/project-access@1.33.1
    - @sap-ux/deploy-config-generator-shared@0.1.68
    - @sap-ux/fiori-generator-shared@0.13.49
    - @sap-ux/cf-deploy-config-sub-generator@0.2.106
    - @sap-ux/abap-deploy-config-sub-generator@0.1.121

## 0.5.33

_Released: 2026-01-09T09:27:04Z_

### Patch Changes

- 8275370: Handle the overwrite answer
- Updated dependencies [8275370]
    - @sap-ux/cf-deploy-config-sub-generator@0.2.105

## 0.5.32

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- Updated dependencies [2204ad3]
    - @sap-ux/odata-service-inquirer@2.13.9
    - @sap-ux/inquirer-common@0.10.7
    - @sap-ux/deploy-config-generator-shared@0.1.67
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/cf-deploy-config-sub-generator@0.2.104
    - @sap-ux/abap-deploy-config-sub-generator@0.1.120

## 0.5.31

_Released: 2026-01-07T16:03:58Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.67
- @sap-ux/fiori-generator-shared@0.13.48
- @sap-ux/odata-service-inquirer@2.13.8
- @sap-ux/abap-deploy-config-sub-generator@0.1.119

## 0.5.30

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- Updated dependencies [6382440]
    - @sap-ux/inquirer-common@0.10.6
    - @sap-ux/cf-deploy-config-sub-generator@0.2.103
    - @sap-ux/deploy-config-generator-shared@0.1.67
    - @sap-ux/odata-service-inquirer@2.13.7
    - @sap-ux/abap-deploy-config-sub-generator@0.1.118

## 0.5.29

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- Updated dependencies [03598eb]
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/odata-service-inquirer@2.13.6
    - @sap-ux/abap-deploy-config-sub-generator@0.1.117
    - @sap-ux/cf-deploy-config-sub-generator@0.2.102
    - @sap-ux/deploy-config-generator-shared@0.1.67
    - @sap-ux/inquirer-common@0.10.5

## 0.5.28

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- 62bb798: set conflicter option
- Updated dependencies [62bb798]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.116
    - @sap-ux/cf-deploy-config-sub-generator@0.2.101
    - @sap-ux/fiori-generator-shared@0.13.47
    - @sap-ux/deploy-config-generator-shared@0.1.66
    - @sap-ux/inquirer-common@0.10.4
    - @sap-ux/odata-service-inquirer@2.13.5

## 0.5.27

_Released: 2025-12-22T17:36:43Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.65
- @sap-ux/fiori-generator-shared@0.13.46
- @sap-ux/odata-service-inquirer@2.13.4
- @sap-ux/abap-deploy-config-sub-generator@0.1.115

## 0.5.26

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
    - @sap-ux/project-access@1.33.0
    - @sap-ux/abap-deploy-config-sub-generator@0.1.114
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/cf-deploy-config-sub-generator@0.2.100
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/inquirer-common@0.10.3
    - @sap-ux/odata-service-inquirer@2.13.3
    - @sap-ux/store@1.4.2
    - @sap-ux/deploy-config-generator-shared@0.1.65
    - @sap-ux/ui5-config@0.29.12

## 0.5.25

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.113
    - @sap-ux/cf-deploy-config-sub-generator@0.2.99
    - @sap-ux/odata-service-inquirer@2.13.2
    - @sap-ux/inquirer-common@0.10.2
    - @sap-ux/project-access@1.32.17
    - @sap-ux/ui5-config@0.29.12
    - @sap-ux/store@1.4.1
    - @sap-ux/deploy-config-generator-shared@0.1.64
    - @sap-ux/fiori-generator-shared@0.13.45
    - @sap-ux/btp-utils@1.1.6

## 0.5.24

_Released: 2025-12-18T14:44:52Z_

### Patch Changes

- Updated dependencies [cda79d4]
    - @sap-ux/odata-service-inquirer@2.13.1

## 0.5.23

_Released: 2025-12-18T13:13:52Z_

### Patch Changes

- Updated dependencies [691ab27]
    - @sap-ux/odata-service-inquirer@2.13.0
    - @sap-ux/inquirer-common@0.10.1
    - @sap-ux/cf-deploy-config-sub-generator@0.2.98
    - @sap-ux/deploy-config-generator-shared@0.1.63
    - @sap-ux/abap-deploy-config-sub-generator@0.1.112

## 0.5.22

_Released: 2025-12-18T08:56:52Z_

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/odata-service-inquirer@2.12.0
    - @sap-ux/inquirer-common@0.10.0
    - @sap-ux/deploy-config-generator-shared@0.1.63
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/cf-deploy-config-sub-generator@0.2.97
    - @sap-ux/abap-deploy-config-sub-generator@0.1.111

## 0.5.21

_Released: 2025-12-16T14:44:28Z_

### Patch Changes

- 089110c: always register (lookup) sub gens

## 0.5.20

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- Updated dependencies [ba58398]
    - @sap-ux/store@1.4.0
    - @sap-ux/odata-service-inquirer@2.11.22
    - @sap-ux/abap-deploy-config-sub-generator@0.1.110
    - @sap-ux/deploy-config-generator-shared@0.1.63
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/ui5-config@0.29.11
    - @sap-ux/inquirer-common@0.9.17
    - @sap-ux/cf-deploy-config-sub-generator@0.2.96

## 0.5.19

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.109
    - @sap-ux/cf-deploy-config-sub-generator@0.2.95
    - @sap-ux/deploy-config-generator-shared@0.1.62
    - @sap-ux/fiori-generator-shared@0.13.43
    - @sap-ux/odata-service-inquirer@2.11.21
    - @sap-ux/inquirer-common@0.9.16
    - @sap-ux/project-access@1.32.16
    - @sap-ux/ui5-config@0.29.11
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/store@1.3.5

## 0.5.18

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- Updated dependencies [7217d7d]
    - @sap-ux/project-access@1.32.15
    - @sap-ux/abap-deploy-config-sub-generator@0.1.108
    - @sap-ux/cf-deploy-config-sub-generator@0.2.94
    - @sap-ux/fiori-generator-shared@0.13.42
    - @sap-ux/odata-service-inquirer@2.11.20
    - @sap-ux/deploy-config-generator-shared@0.1.61
    - @sap-ux/inquirer-common@0.9.15

## 0.5.17

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.14
- @sap-ux/odata-service-inquirer@2.11.19
- @sap-ux/cf-deploy-config-sub-generator@0.2.93
- @sap-ux/deploy-config-generator-shared@0.1.60
- @sap-ux/abap-deploy-config-sub-generator@0.1.107

## 0.5.16

_Released: 2025-12-11T09:08:37Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.92

## 0.5.15

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- Updated dependencies [4bdced0]
    - @sap-ux/project-access@1.32.14
    - @sap-ux/abap-deploy-config-sub-generator@0.1.106
    - @sap-ux/cf-deploy-config-sub-generator@0.2.91
    - @sap-ux/fiori-generator-shared@0.13.41
    - @sap-ux/odata-service-inquirer@2.11.18
    - @sap-ux/deploy-config-generator-shared@0.1.60
    - @sap-ux/inquirer-common@0.9.13

## 0.5.14

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- Updated dependencies [985223a]
    - @sap-ux/project-access@1.32.13
    - @sap-ux/abap-deploy-config-sub-generator@0.1.105
    - @sap-ux/cf-deploy-config-sub-generator@0.2.90
    - @sap-ux/fiori-generator-shared@0.13.40
    - @sap-ux/odata-service-inquirer@2.11.17
    - @sap-ux/deploy-config-generator-shared@0.1.59
    - @sap-ux/inquirer-common@0.9.12

## 0.5.13

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues
- Updated dependencies [037a430]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.104
    - @sap-ux/odata-service-inquirer@2.11.16
    - @sap-ux/store@1.3.4
    - @sap-ux/deploy-config-generator-shared@0.1.58
    - @sap-ux/fiori-generator-shared@0.13.39
    - @sap-ux/inquirer-common@0.9.11
    - @sap-ux/ui5-config@0.29.10
    - @sap-ux/cf-deploy-config-sub-generator@0.2.89

## 0.5.12

_Released: 2025-12-08T11:51:00Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.57
- @sap-ux/fiori-generator-shared@0.13.38
- @sap-ux/odata-service-inquirer@2.11.15
- @sap-ux/abap-deploy-config-sub-generator@0.1.103

## 0.5.11

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- Updated dependencies [d202c17]
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/abap-deploy-config-sub-generator@0.1.102
    - @sap-ux/cf-deploy-config-sub-generator@0.2.88
    - @sap-ux/deploy-config-generator-shared@0.1.57
    - @sap-ux/inquirer-common@0.9.10
    - @sap-ux/odata-service-inquirer@2.11.14

## 0.5.10

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- Updated dependencies [45fe64e]
    - @sap-ux/project-access@1.32.12
    - @sap-ux/abap-deploy-config-sub-generator@0.1.101
    - @sap-ux/cf-deploy-config-sub-generator@0.2.87
    - @sap-ux/fiori-generator-shared@0.13.37
    - @sap-ux/odata-service-inquirer@2.11.13
    - @sap-ux/deploy-config-generator-shared@0.1.56
    - @sap-ux/inquirer-common@0.9.9

## 0.5.9

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- Updated dependencies [07725fe]
    - @sap-ux/project-access@1.32.11
    - @sap-ux/abap-deploy-config-sub-generator@0.1.100
    - @sap-ux/cf-deploy-config-sub-generator@0.2.86
    - @sap-ux/fiori-generator-shared@0.13.36
    - @sap-ux/odata-service-inquirer@2.11.12
    - @sap-ux/deploy-config-generator-shared@0.1.55
    - @sap-ux/inquirer-common@0.9.8

## 0.5.8

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/ui5-config@0.29.10
    - @sap-ux/inquirer-common@0.9.7
    - @sap-ux/odata-service-inquirer@2.11.11
    - @sap-ux/deploy-config-generator-shared@0.1.54
    - @sap-ux/fiori-generator-shared@0.13.35
    - @sap-ux/abap-deploy-config-sub-generator@0.1.99
    - @sap-ux/project-access@1.32.10
    - @sap-ux/cf-deploy-config-sub-generator@0.2.85

## 0.5.7

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.6
- @sap-ux/cf-deploy-config-sub-generator@0.2.84
- @sap-ux/deploy-config-generator-shared@0.1.53
- @sap-ux/odata-service-inquirer@2.11.10
- @sap-ux/abap-deploy-config-sub-generator@0.1.98

## 0.5.6

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- Updated dependencies [597834f]
    - @sap-ux/odata-service-inquirer@2.11.9
    - @sap-ux/inquirer-common@0.9.5
    - @sap-ux/cf-deploy-config-sub-generator@0.2.83
    - @sap-ux/deploy-config-generator-shared@0.1.53
    - @sap-ux/abap-deploy-config-sub-generator@0.1.97

## 0.5.5

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- Updated dependencies [7c09c8e]
- Updated dependencies [1c13c9c]
    - @sap-ux/project-access@1.32.9
    - @sap-ux/abap-deploy-config-sub-generator@0.1.96
    - @sap-ux/cf-deploy-config-sub-generator@0.2.82
    - @sap-ux/fiori-generator-shared@0.13.34
    - @sap-ux/odata-service-inquirer@2.11.8
    - @sap-ux/deploy-config-generator-shared@0.1.53
    - @sap-ux/inquirer-common@0.9.4

## 0.5.4

_Released: 2025-11-19T18:58:06Z_

### Patch Changes

- Updated dependencies [5eb784b]
    - @sap-ux/odata-service-inquirer@2.11.7

## 0.5.3

_Released: 2025-11-18T22:51:59Z_

### Patch Changes

- Updated dependencies [1357412]
    - @sap-ux/odata-service-inquirer@2.11.6

## 0.5.2

_Released: 2025-11-12T16:47:06Z_

### Patch Changes

- 744fa93: Updating @ui5/cli references to v4 and align version
- Updated dependencies [744fa93]
    - @sap-ux/cf-deploy-config-sub-generator@0.2.81
    - @sap-ux/odata-service-inquirer@2.11.5

## 0.5.1

_Released: 2025-11-12T10:01:42Z_

### Patch Changes

- Updated dependencies [caff0ca]
    - @sap-ux/odata-service-inquirer@2.11.5

## 0.5.0

_Released: 2025-11-10T14:56:50Z_

### Minor Changes

- aa2c7df: Bump specVersion

### Patch Changes

- @sap-ux/odata-service-inquirer@2.11.4

## 0.4.46

_Released: 2025-11-07T14:33:42Z_

### Patch Changes

- Updated dependencies [2e75589]
    - @sap-ux/odata-service-inquirer@2.11.4

## 0.4.45

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.3
- @sap-ux/cf-deploy-config-sub-generator@0.2.80
- @sap-ux/deploy-config-generator-shared@0.1.52
- @sap-ux/odata-service-inquirer@2.11.3
- @sap-ux/abap-deploy-config-sub-generator@0.1.95

## 0.4.44

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.33
- @sap-ux/inquirer-common@0.9.2
- @sap-ux/odata-service-inquirer@2.11.2
- @sap-ux/abap-deploy-config-sub-generator@0.1.94
- @sap-ux/cf-deploy-config-sub-generator@0.2.79
- @sap-ux/deploy-config-generator-shared@0.1.52

## 0.4.43

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.93
    - @sap-ux/cf-deploy-config-sub-generator@0.2.78
    - @sap-ux/deploy-config-generator-shared@0.1.51
    - @sap-ux/fiori-generator-shared@0.13.32
    - @sap-ux/odata-service-inquirer@2.11.1
    - @sap-ux/inquirer-common@0.9.1
    - @sap-ux/project-access@1.32.8
    - @sap-ux/ui5-config@0.29.9
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/store@1.3.3

## 0.4.42

_Released: 2025-11-03T15:21:45Z_

### Patch Changes

- Updated dependencies [10a3b57]
    - @sap-ux/odata-service-inquirer@2.11.0

## 0.4.41

_Released: 2025-11-03T10:50:00Z_

### Patch Changes

- Updated dependencies [4ddcff3]
    - @sap-ux/odata-service-inquirer@2.10.0
    - @sap-ux/inquirer-common@0.9.0
    - @sap-ux/cf-deploy-config-sub-generator@0.2.77
    - @sap-ux/deploy-config-generator-shared@0.1.50
    - @sap-ux/abap-deploy-config-sub-generator@0.1.92

## 0.4.40

_Released: 2025-10-31T15:24:26Z_

### Patch Changes

- 3e88b99: Ensure error message is pushed to the UI soo user is aware why the finish button is not enabled, additional logging appended

## 0.4.39

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- Updated dependencies [cc65eec]
    - @sap-ux/store@1.3.2
    - @sap-ux/abap-deploy-config-sub-generator@0.1.91
    - @sap-ux/deploy-config-generator-shared@0.1.50
    - @sap-ux/fiori-generator-shared@0.13.31
    - @sap-ux/odata-service-inquirer@2.9.14
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.10
    - @sap-ux/cf-deploy-config-sub-generator@0.2.76

## 0.4.38

_Released: 2025-10-30T10:09:21Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.49
- @sap-ux/fiori-generator-shared@0.13.30
- @sap-ux/odata-service-inquirer@2.9.13
- @sap-ux/abap-deploy-config-sub-generator@0.1.90

## 0.4.37

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- Updated dependencies [ae8dbc6]
    - @sap-ux/store@1.3.1
    - @sap-ux/abap-deploy-config-sub-generator@0.1.89
    - @sap-ux/deploy-config-generator-shared@0.1.49
    - @sap-ux/fiori-generator-shared@0.13.30
    - @sap-ux/odata-service-inquirer@2.9.12
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.9
    - @sap-ux/cf-deploy-config-sub-generator@0.2.75

## 0.4.36

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- Updated dependencies [36b0f19]
    - @sap-ux/store@1.3.0
    - @sap-ux/odata-service-inquirer@2.9.11
    - @sap-ux/abap-deploy-config-sub-generator@0.1.88
    - @sap-ux/deploy-config-generator-shared@0.1.48
    - @sap-ux/fiori-generator-shared@0.13.29
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.8
    - @sap-ux/cf-deploy-config-sub-generator@0.2.74

## 0.4.35

_Released: 2025-10-28T13:36:39Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.47
- @sap-ux/fiori-generator-shared@0.13.28
- @sap-ux/odata-service-inquirer@2.9.10
- @sap-ux/abap-deploy-config-sub-generator@0.1.87

## 0.4.34

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- Updated dependencies [d895232]
    - @sap-ux/project-access@1.32.7
    - @sap-ux/abap-deploy-config-sub-generator@0.1.86
    - @sap-ux/cf-deploy-config-sub-generator@0.2.73
    - @sap-ux/fiori-generator-shared@0.13.28
    - @sap-ux/odata-service-inquirer@2.9.9
    - @sap-ux/deploy-config-generator-shared@0.1.47
    - @sap-ux/inquirer-common@0.8.7

## 0.4.33

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- fa9580c: chore - Rimraf upgrade
- Updated dependencies [fa9580c]
    - @sap-ux/cf-deploy-config-sub-generator@0.2.72
    - @sap-ux/abap-deploy-config-sub-generator@0.1.85
    - @sap-ux/inquirer-common@0.8.6
    - @sap-ux/odata-service-inquirer@2.9.8
    - @sap-ux/deploy-config-generator-shared@0.1.46
    - @sap-ux/fiori-generator-shared@0.13.27

## 0.4.32

_Released: 2025-10-22T10:38:40Z_

### Patch Changes

- Updated dependencies [1b5d459]
    - @sap-ux/odata-service-inquirer@2.9.7

## 0.4.31

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- Updated dependencies [ea0a942]
    - @sap-ux/project-access@1.32.6
    - @sap-ux/abap-deploy-config-sub-generator@0.1.84
    - @sap-ux/cf-deploy-config-sub-generator@0.2.71
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/odata-service-inquirer@2.9.6
    - @sap-ux/deploy-config-generator-shared@0.1.46
    - @sap-ux/inquirer-common@0.8.5

## 0.4.30

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- Updated dependencies [06bc541]
    - @sap-ux/odata-service-inquirer@2.9.5
    - @sap-ux/inquirer-common@0.8.4
    - @sap-ux/cf-deploy-config-sub-generator@0.2.70
    - @sap-ux/deploy-config-generator-shared@0.1.45
    - @sap-ux/abap-deploy-config-sub-generator@0.1.83

## 0.4.29

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- Updated dependencies [c5d7915]
    - @sap-ux/project-access@1.32.5
    - @sap-ux/abap-deploy-config-sub-generator@0.1.82
    - @sap-ux/cf-deploy-config-sub-generator@0.2.69
    - @sap-ux/fiori-generator-shared@0.13.26
    - @sap-ux/odata-service-inquirer@2.9.4
    - @sap-ux/deploy-config-generator-shared@0.1.45
    - @sap-ux/inquirer-common@0.8.3

## 0.4.28

_Released: 2025-10-20T07:42:46Z_

### Patch Changes

- Updated dependencies [7b89529]
    - @sap-ux/odata-service-inquirer@2.9.3

## 0.4.27

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- Updated dependencies [f8c596d]
    - @sap-ux/store@1.2.1
    - @sap-ux/abap-deploy-config-sub-generator@0.1.81
    - @sap-ux/deploy-config-generator-shared@0.1.44
    - @sap-ux/fiori-generator-shared@0.13.25
    - @sap-ux/odata-service-inquirer@2.9.2
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.2
    - @sap-ux/cf-deploy-config-sub-generator@0.2.68

## 0.4.26

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- Updated dependencies [d4dabbd]
    - @sap-ux/fiori-generator-shared@0.13.24
    - @sap-ux/abap-deploy-config-sub-generator@0.1.80
    - @sap-ux/cf-deploy-config-sub-generator@0.2.67
    - @sap-ux/deploy-config-generator-shared@0.1.43
    - @sap-ux/inquirer-common@0.8.1
    - @sap-ux/odata-service-inquirer@2.9.1

## 0.4.25

_Released: 2025-10-15T16:45:46Z_

### Patch Changes

- Updated dependencies [4053369]
    - @sap-ux/odata-service-inquirer@2.9.0
    - @sap-ux/inquirer-common@0.8.0
    - @sap-ux/cf-deploy-config-sub-generator@0.2.66
    - @sap-ux/deploy-config-generator-shared@0.1.42
    - @sap-ux/abap-deploy-config-sub-generator@0.1.79

## 0.4.24

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- Updated dependencies [bacaf93]
    - @sap-ux/store@1.2.0
    - @sap-ux/abap-deploy-config-sub-generator@0.1.78
    - @sap-ux/fiori-generator-shared@0.13.23
    - @sap-ux/odata-service-inquirer@2.8.13
    - @sap-ux/deploy-config-generator-shared@0.1.42
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/cf-deploy-config-sub-generator@0.2.65
    - @sap-ux/inquirer-common@0.7.51

## 0.4.23

_Released: 2025-10-13T14:40:48Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.8.12

## 0.4.22

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.50
- @sap-ux/cf-deploy-config-sub-generator@0.2.64
- @sap-ux/deploy-config-generator-shared@0.1.41
- @sap-ux/odata-service-inquirer@2.8.11
- @sap-ux/abap-deploy-config-sub-generator@0.1.77

## 0.4.21

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- Updated dependencies [9e94382]
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/odata-service-inquirer@2.8.10
    - @sap-ux/abap-deploy-config-sub-generator@0.1.76
    - @sap-ux/project-access@1.32.4
    - @sap-ux/cf-deploy-config-sub-generator@0.2.63
    - @sap-ux/fiori-generator-shared@0.13.22
    - @sap-ux/inquirer-common@0.7.49
    - @sap-ux/deploy-config-generator-shared@0.1.41

## 0.4.20

_Released: 2025-10-10T09:39:17Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.62

## 0.4.19

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.40
- @sap-ux/odata-service-inquirer@2.8.9
- @sap-ux/abap-deploy-config-sub-generator@0.1.75
- @sap-ux/cf-deploy-config-sub-generator@0.2.61
- @sap-ux/fiori-generator-shared@0.13.21
- @sap-ux/inquirer-common@0.7.48

## 0.4.18

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.74
    - @sap-ux/cf-deploy-config-sub-generator@0.2.60
    - @sap-ux/fiori-generator-shared@0.13.20
    - @sap-ux/odata-service-inquirer@2.8.8
    - @sap-ux/inquirer-common@0.7.47
    - @sap-ux/project-access@1.32.3
    - @sap-ux/ui5-config@0.29.7
    - @sap-ux/btp-utils@1.1.4
    - @sap-ux/store@1.1.5
    - @sap-ux/deploy-config-generator-shared@0.1.39

## 0.4.17

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- Updated dependencies [d866995]
    - @sap-ux/ui5-config@0.29.6
    - @sap-ux/abap-deploy-config-sub-generator@0.1.73
    - @sap-ux/project-access@1.32.2
    - @sap-ux/cf-deploy-config-sub-generator@0.2.59
    - @sap-ux/odata-service-inquirer@2.8.7
    - @sap-ux/fiori-generator-shared@0.13.19
    - @sap-ux/inquirer-common@0.7.46
    - @sap-ux/deploy-config-generator-shared@0.1.38

## 0.4.16

_Released: 2025-10-03T09:25:07Z_

### Patch Changes

- Updated dependencies [4b0b8fb]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.72

## 0.4.15

_Released: 2025-10-01T12:59:50Z_

### Patch Changes

- Updated dependencies [30cf923]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.71

## 0.4.14

_Released: 2025-09-26T12:52:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.1.70
- @sap-ux/odata-service-inquirer@2.8.6

## 0.4.13

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/abap-deploy-config-sub-generator@0.1.69
    - @sap-ux/cf-deploy-config-sub-generator@0.2.58
    - @sap-ux/deploy-config-generator-shared@0.1.37
    - @sap-ux/fiori-generator-shared@0.13.18
    - @sap-ux/inquirer-common@0.7.45
    - @sap-ux/odata-service-inquirer@2.8.6

## 0.4.12

_Released: 2025-09-23T12:40:54Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.1.68

## 0.4.11

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/odata-service-inquirer@2.8.5
    - @sap-ux/inquirer-common@0.7.44
    - @sap-ux/ui5-config@0.29.5
    - @sap-ux/btp-utils@1.1.2
    - @sap-ux/abap-deploy-config-sub-generator@0.1.67
    - @sap-ux/deploy-config-generator-shared@0.1.36
    - @sap-ux/fiori-generator-shared@0.13.17
    - @sap-ux/cf-deploy-config-sub-generator@0.2.57
    - @sap-ux/project-access@1.32.1

## 0.4.10

_Released: 2025-09-19T12:41:40Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.1.66

## 0.4.9

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- Updated dependencies [f9b4afe]
    - @sap-ux/project-access@1.32.0
    - @sap-ux/abap-deploy-config-sub-generator@0.1.65
    - @sap-ux/cf-deploy-config-sub-generator@0.2.56
    - @sap-ux/fiori-generator-shared@0.13.16
    - @sap-ux/odata-service-inquirer@2.8.4
    - @sap-ux/deploy-config-generator-shared@0.1.35
    - @sap-ux/inquirer-common@0.7.43

## 0.4.8

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- Updated dependencies [c385a76]
    - @sap-ux/project-access@1.31.0
    - @sap-ux/abap-deploy-config-sub-generator@0.1.64
    - @sap-ux/cf-deploy-config-sub-generator@0.2.55
    - @sap-ux/fiori-generator-shared@0.13.15
    - @sap-ux/odata-service-inquirer@2.8.3
    - @sap-ux/deploy-config-generator-shared@0.1.34
    - @sap-ux/inquirer-common@0.7.42

## 0.4.7

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- Updated dependencies [8ccc4da]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.63
    - @sap-ux/ui5-config@0.29.4
    - @sap-ux/project-access@1.30.14
    - @sap-ux/cf-deploy-config-sub-generator@0.2.54
    - @sap-ux/odata-service-inquirer@2.8.2
    - @sap-ux/fiori-generator-shared@0.13.14
    - @sap-ux/inquirer-common@0.7.41
    - @sap-ux/deploy-config-generator-shared@0.1.33

## 0.4.6

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- Updated dependencies [3c094af]
    - @sap-ux/fiori-generator-shared@0.13.13
    - @sap-ux/abap-deploy-config-sub-generator@0.1.62
    - @sap-ux/cf-deploy-config-sub-generator@0.2.53
    - @sap-ux/deploy-config-generator-shared@0.1.32
    - @sap-ux/inquirer-common@0.7.40
    - @sap-ux/odata-service-inquirer@2.8.1

## 0.4.5

_Released: 2025-09-03T14:26:25Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.1.61

## 0.4.4

_Released: 2025-09-03T13:57:15Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.1.60

## 0.4.3

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- Updated dependencies [04d2103]
    - @sap-ux/odata-service-inquirer@2.8.0
    - @sap-ux/abap-deploy-config-sub-generator@0.1.59
    - @sap-ux/cf-deploy-config-sub-generator@0.2.52
    - @sap-ux/inquirer-common@0.7.39
    - @sap-ux/deploy-config-generator-shared@0.1.31
    - @sap-ux/fiori-generator-shared@0.13.12

## 0.4.2

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- Updated dependencies [77c1459]
    - @sap-ux/store@1.1.4
    - @sap-ux/abap-deploy-config-sub-generator@0.1.58
    - @sap-ux/deploy-config-generator-shared@0.1.31
    - @sap-ux/odata-service-inquirer@2.7.3
    - @sap-ux/ui5-config@0.29.3
    - @sap-ux/fiori-generator-shared@0.13.12
    - @sap-ux/inquirer-common@0.7.38
    - @sap-ux/cf-deploy-config-sub-generator@0.2.51

## 0.4.1

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/odata-service-inquirer@2.7.2
    - @sap-ux/inquirer-common@0.7.37
    - @sap-ux/ui5-config@0.29.3
    - @sap-ux/btp-utils@1.1.1
    - @sap-ux/abap-deploy-config-sub-generator@0.1.57
    - @sap-ux/cf-deploy-config-sub-generator@0.2.50
    - @sap-ux/deploy-config-generator-shared@0.1.30
    - @sap-ux/fiori-generator-shared@0.13.11
    - @sap-ux/project-access@1.30.13

## 0.4.0

_Released: 2025-08-26T14:19:56Z_

### Minor Changes

- 6e1008e: bugfix: Restrict Page Building Block support to UI5 version 1.136.0 and above for custom app

### Patch Changes

- Updated dependencies [6e1008e]
    - @sap-ux/odata-service-inquirer@2.7.1

## 0.3.63

_Released: 2025-08-26T10:18:25Z_

### Patch Changes

- Updated dependencies [2d11a6d]
    - @sap-ux/odata-service-inquirer@2.7.0

## 0.3.62

_Released: 2025-08-25T12:19:51Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.1.56

## 0.3.61

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- Updated dependencies [c6a0062]
    - @sap-ux/store@1.1.3
    - @sap-ux/abap-deploy-config-sub-generator@0.1.55
    - @sap-ux/deploy-config-generator-shared@0.1.29
    - @sap-ux/odata-service-inquirer@2.6.1
    - @sap-ux/ui5-config@0.29.2
    - @sap-ux/fiori-generator-shared@0.13.10
    - @sap-ux/inquirer-common@0.7.36
    - @sap-ux/cf-deploy-config-sub-generator@0.2.49

## 0.3.60

_Released: 2025-08-20T09:55:47Z_

### Patch Changes

- Updated dependencies [43f94eb]
    - @sap-ux/odata-service-inquirer@2.6.0

## 0.3.59

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- 178dbea: sanitize ignoreCertError (singular) configration option to ignoreCertErrors (plural)
- Updated dependencies [178dbea]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.54
    - @sap-ux/odata-service-inquirer@2.5.33
    - @sap-ux/ui5-config@0.29.2
    - @sap-ux/cf-deploy-config-sub-generator@0.2.48
    - @sap-ux/project-access@1.30.12
    - @sap-ux/fiori-generator-shared@0.13.9
    - @sap-ux/inquirer-common@0.7.35
    - @sap-ux/deploy-config-generator-shared@0.1.28

## 0.3.58

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/project-access@1.30.11
- @sap-ux/odata-service-inquirer@2.5.32
- @sap-ux/abap-deploy-config-sub-generator@0.1.53
- @sap-ux/cf-deploy-config-sub-generator@0.2.47
- @sap-ux/fiori-generator-shared@0.13.8
- @sap-ux/deploy-config-generator-shared@0.1.27
- @sap-ux/inquirer-common@0.7.34

## 0.3.57

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.33
- @sap-ux/odata-service-inquirer@2.5.31
- @sap-ux/abap-deploy-config-sub-generator@0.1.52
- @sap-ux/cf-deploy-config-sub-generator@0.2.46
- @sap-ux/deploy-config-generator-shared@0.1.26

## 0.3.56

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.7
- @sap-ux/inquirer-common@0.7.32
- @sap-ux/odata-service-inquirer@2.5.30
- @sap-ux/abap-deploy-config-sub-generator@0.1.51
- @sap-ux/cf-deploy-config-sub-generator@0.2.45
- @sap-ux/deploy-config-generator-shared@0.1.26

## 0.3.55

_Released: 2025-08-01T13:45:39Z_

### Patch Changes

- Updated dependencies [9f10a60]
    - @sap-ux/odata-service-inquirer@2.5.29
    - @sap-ux/deploy-config-generator-shared@0.1.25
    - @sap-ux/fiori-generator-shared@0.13.6
    - @sap-ux/abap-deploy-config-sub-generator@0.1.50

## 0.3.54

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- Updated dependencies [43bc887]
    - @sap-ux/ui5-config@0.29.1
    - @sap-ux/abap-deploy-config-sub-generator@0.1.49
    - @sap-ux/project-access@1.30.10
    - @sap-ux/cf-deploy-config-sub-generator@0.2.44
    - @sap-ux/odata-service-inquirer@2.5.28
    - @sap-ux/fiori-generator-shared@0.13.6
    - @sap-ux/inquirer-common@0.7.31
    - @sap-ux/deploy-config-generator-shared@0.1.25

## 0.3.53

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- Updated dependencies [9fa7f0b]
    - @sap-ux/odata-service-inquirer@2.5.27
    - @sap-ux/inquirer-common@0.7.30
    - @sap-ux/cf-deploy-config-sub-generator@0.2.43
    - @sap-ux/deploy-config-generator-shared@0.1.24
    - @sap-ux/abap-deploy-config-sub-generator@0.1.48

## 0.3.52

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- @sap-ux/project-access@1.30.9
- @sap-ux/abap-deploy-config-sub-generator@0.1.47
- @sap-ux/cf-deploy-config-sub-generator@0.2.42
- @sap-ux/fiori-generator-shared@0.13.5
- @sap-ux/odata-service-inquirer@2.5.26
- @sap-ux/deploy-config-generator-shared@0.1.24
- @sap-ux/inquirer-common@0.7.29

## 0.3.51

_Released: 2025-07-30T11:42:24Z_

### Patch Changes

- Updated dependencies [6e2c5aa]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.46
    - @sap-ux/cf-deploy-config-sub-generator@0.2.41

## 0.3.50

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- Updated dependencies [4e0bd83]
    - @sap-ux/project-access@1.30.8
    - @sap-ux/abap-deploy-config-sub-generator@0.1.45
    - @sap-ux/cf-deploy-config-sub-generator@0.2.40
    - @sap-ux/fiori-generator-shared@0.13.4
    - @sap-ux/odata-service-inquirer@2.5.25
    - @sap-ux/deploy-config-generator-shared@0.1.23
    - @sap-ux/inquirer-common@0.7.28

## 0.3.49

_Released: 2025-07-28T21:20:33Z_

### Patch Changes

- Updated dependencies [2cae662]
    - @sap-ux/odata-service-inquirer@2.5.24

## 0.3.48

_Released: 2025-07-28T08:36:50Z_

### Patch Changes

- Updated dependencies [ffac61c]
    - @sap-ux/odata-service-inquirer@2.5.23
    - @sap-ux/deploy-config-generator-shared@0.1.22
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/abap-deploy-config-sub-generator@0.1.44

## 0.3.47

_Released: 2025-07-24T09:25:40Z_

### Patch Changes

- 089b56f: updates extension types and extends prompt options in sub gens
- Updated dependencies [089b56f]
    - @sap-ux/cf-deploy-config-sub-generator@0.2.39
    - @sap-ux/abap-deploy-config-sub-generator@0.1.43

## 0.3.46

_Released: 2025-07-23T09:52:23Z_

### Patch Changes

- Updated dependencies [45bbe6c]
    - @sap-ux/odata-service-inquirer@2.5.22

## 0.3.45

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- ca44076: move headless AppConfig type and associated types to fiori gen shared module
- Updated dependencies [ca44076]
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/abap-deploy-config-sub-generator@0.1.42
    - @sap-ux/cf-deploy-config-sub-generator@0.2.38
    - @sap-ux/deploy-config-generator-shared@0.1.22
    - @sap-ux/inquirer-common@0.7.27
    - @sap-ux/odata-service-inquirer@2.5.21

## 0.3.44

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.26
- @sap-ux/cf-deploy-config-sub-generator@0.2.37
- @sap-ux/deploy-config-generator-shared@0.1.21
- @sap-ux/odata-service-inquirer@2.5.20
- @sap-ux/abap-deploy-config-sub-generator@0.1.41

## 0.3.43

_Released: 2025-07-17T13:47:26Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.21
- @sap-ux/odata-service-inquirer@2.5.19
- @sap-ux/abap-deploy-config-sub-generator@0.1.40
- @sap-ux/cf-deploy-config-sub-generator@0.2.36

## 0.3.42

_Released: 2025-07-16T14:40:22Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.1.39

## 0.3.41

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.25
- @sap-ux/odata-service-inquirer@2.5.18
- @sap-ux/abap-deploy-config-sub-generator@0.1.38
- @sap-ux/cf-deploy-config-sub-generator@0.2.35
- @sap-ux/deploy-config-generator-shared@0.1.20

## 0.3.40

_Released: 2025-07-11T15:10:00Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.5.17

## 0.3.39

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- Updated dependencies [d75db00]
    - @sap-ux/fiori-generator-shared@0.13.2
    - @sap-ux/abap-deploy-config-sub-generator@0.1.37
    - @sap-ux/cf-deploy-config-sub-generator@0.2.34
    - @sap-ux/deploy-config-generator-shared@0.1.20
    - @sap-ux/inquirer-common@0.7.24
    - @sap-ux/odata-service-inquirer@2.5.16

## 0.3.38

_Released: 2025-07-09T12:11:27Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.33

## 0.3.37

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- Updated dependencies [58cdce6]
    - @sap-ux/project-access@1.30.7
    - @sap-ux/abap-deploy-config-sub-generator@0.1.36
    - @sap-ux/cf-deploy-config-sub-generator@0.2.32
    - @sap-ux/fiori-generator-shared@0.13.1
    - @sap-ux/odata-service-inquirer@2.5.15
    - @sap-ux/deploy-config-generator-shared@0.1.19
    - @sap-ux/inquirer-common@0.7.23

## 0.3.36

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- Updated dependencies [58abe82]
    - @sap-ux/fiori-generator-shared@0.13.0
    - @sap-ux/abap-deploy-config-sub-generator@0.1.35
    - @sap-ux/cf-deploy-config-sub-generator@0.2.31
    - @sap-ux/deploy-config-generator-shared@0.1.18
    - @sap-ux/inquirer-common@0.7.22
    - @sap-ux/odata-service-inquirer@2.5.14

## 0.3.35

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.34
    - @sap-ux/cf-deploy-config-sub-generator@0.2.30
    - @sap-ux/deploy-config-generator-shared@0.1.17
    - @sap-ux/fiori-generator-shared@0.12.16
    - @sap-ux/odata-service-inquirer@2.5.13
    - @sap-ux/inquirer-common@0.7.21
    - @sap-ux/store@1.1.2
    - @sap-ux/ui5-config@0.29.0

## 0.3.34

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- Updated dependencies [c0fa1d1]
    - @sap-ux/ui5-config@0.29.0
    - @sap-ux/abap-deploy-config-sub-generator@0.1.33
    - @sap-ux/project-access@1.30.6
    - @sap-ux/cf-deploy-config-sub-generator@0.2.29
    - @sap-ux/odata-service-inquirer@2.5.12
    - @sap-ux/fiori-generator-shared@0.12.15
    - @sap-ux/inquirer-common@0.7.20
    - @sap-ux/deploy-config-generator-shared@0.1.16

## 0.3.33

_Released: 2025-07-03T13:23:41Z_

### Patch Changes

- Updated dependencies [a41030c]
    - @sap-ux/odata-service-inquirer@2.5.11

## 0.3.32

_Released: 2025-07-03T13:03:26Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.28

## 0.3.31

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- Updated dependencies [7a4543e]
    - @sap-ux/project-access@1.30.5
    - @sap-ux/abap-deploy-config-sub-generator@0.1.32
    - @sap-ux/cf-deploy-config-sub-generator@0.2.27
    - @sap-ux/fiori-generator-shared@0.12.14
    - @sap-ux/odata-service-inquirer@2.5.10
    - @sap-ux/deploy-config-generator-shared@0.1.15
    - @sap-ux/inquirer-common@0.7.19

## 0.3.30

_Released: 2025-07-03T11:26:39Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.26

## 0.3.29

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.31
    - @sap-ux/cf-deploy-config-sub-generator@0.2.25
    - @sap-ux/deploy-config-generator-shared@0.1.14
    - @sap-ux/fiori-generator-shared@0.12.13
    - @sap-ux/odata-service-inquirer@2.5.9
    - @sap-ux/inquirer-common@0.7.18

## 0.3.28

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- Updated dependencies [f75b89d]
    - @sap-ux/project-access@1.30.4
    - @sap-ux/ui5-config@0.28.3
    - @sap-ux/abap-deploy-config-sub-generator@0.1.30
    - @sap-ux/cf-deploy-config-sub-generator@0.2.24
    - @sap-ux/fiori-generator-shared@0.12.12
    - @sap-ux/odata-service-inquirer@2.5.8
    - @sap-ux/deploy-config-generator-shared@0.1.13
    - @sap-ux/inquirer-common@0.7.17

## 0.3.27

_Released: 2025-06-27T09:27:28Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.23

## 0.3.26

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- Updated dependencies [77b3b22]
    - @sap-ux/odata-service-inquirer@2.5.7
    - @sap-ux/store@1.1.1
    - @sap-ux/abap-deploy-config-sub-generator@0.1.29
    - @sap-ux/deploy-config-generator-shared@0.1.12
    - @sap-ux/ui5-config@0.28.2
    - @sap-ux/fiori-generator-shared@0.12.11
    - @sap-ux/inquirer-common@0.7.16
    - @sap-ux/cf-deploy-config-sub-generator@0.2.22

## 0.3.25

_Released: 2025-06-25T10:51:12Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.5.6

## 0.3.24

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- Updated dependencies [4fef16a]
    - @sap-ux/fiori-generator-shared@0.12.10
    - @sap-ux/abap-deploy-config-sub-generator@0.1.28
    - @sap-ux/cf-deploy-config-sub-generator@0.2.21
    - @sap-ux/deploy-config-generator-shared@0.1.11
    - @sap-ux/inquirer-common@0.7.15
    - @sap-ux/odata-service-inquirer@2.5.5

## 0.3.23

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.10
- @sap-ux/odata-service-inquirer@2.5.4
- @sap-ux/project-access@1.30.3
- @sap-ux/abap-deploy-config-sub-generator@0.1.27
- @sap-ux/cf-deploy-config-sub-generator@0.2.20
- @sap-ux/fiori-generator-shared@0.12.9
- @sap-ux/inquirer-common@0.7.14

## 0.3.22

_Released: 2025-06-23T22:19:01Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.9
- @sap-ux/odata-service-inquirer@2.5.3
- @sap-ux/abap-deploy-config-sub-generator@0.1.26

## 0.3.21

_Released: 2025-06-23T11:04:05Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.19

## 0.3.20

_Released: 2025-06-20T08:26:14Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.1.25

## 0.3.19

_Released: 2025-06-19T10:31:56Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.9
- @sap-ux/odata-service-inquirer@2.5.2
- @sap-ux/abap-deploy-config-sub-generator@0.1.24

## 0.3.18

_Released: 2025-06-19T04:44:24Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.9
- @sap-ux/odata-service-inquirer@2.5.1
- @sap-ux/abap-deploy-config-sub-generator@0.1.23

## 0.3.17

_Released: 2025-06-18T14:50:19Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.1.22
- @sap-ux/cf-deploy-config-sub-generator@0.2.18
- @sap-ux/odata-service-inquirer@2.5.0

## 0.3.16

_Released: 2025-06-18T12:01:34Z_

### Patch Changes

- Updated dependencies [45e1035]
    - @sap-ux/odata-service-inquirer@2.5.0

## 0.3.15

_Released: 2025-06-17T13:40:19Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.17
- @sap-ux/odata-service-inquirer@2.4.23

## 0.3.14

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- Updated dependencies [163522f]
    - @sap-ux/fiori-generator-shared@0.12.8
    - @sap-ux/odata-service-inquirer@2.4.22
    - @sap-ux/abap-deploy-config-sub-generator@0.1.21
    - @sap-ux/cf-deploy-config-sub-generator@0.2.16
    - @sap-ux/deploy-config-generator-shared@0.1.9
    - @sap-ux/inquirer-common@0.7.13

## 0.3.13

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- Updated dependencies [20cc54f]
    - @sap-ux/inquirer-common@0.7.12
    - @sap-ux/cf-deploy-config-sub-generator@0.2.15
    - @sap-ux/deploy-config-generator-shared@0.1.8
    - @sap-ux/odata-service-inquirer@2.4.21
    - @sap-ux/abap-deploy-config-sub-generator@0.1.20

## 0.3.12

_Released: 2025-06-13T15:01:35Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.2.14

## 0.3.11

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.11
- @sap-ux/cf-deploy-config-sub-generator@0.2.13
- @sap-ux/deploy-config-generator-shared@0.1.8
- @sap-ux/odata-service-inquirer@2.4.20
- @sap-ux/abap-deploy-config-sub-generator@0.1.19

## 0.3.10

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- Updated dependencies [bf752f3]
    - @sap-ux/inquirer-common@0.7.10
    - @sap-ux/abap-deploy-config-sub-generator@0.1.18
    - @sap-ux/cf-deploy-config-sub-generator@0.2.12
    - @sap-ux/deploy-config-generator-shared@0.1.8
    - @sap-ux/odata-service-inquirer@2.4.19

## 0.3.9

_Released: 2025-06-11T12:23:45Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.8
- @sap-ux/odata-service-inquirer@2.4.18
- @sap-ux/abap-deploy-config-sub-generator@0.1.17

## 0.3.8

_Released: 2025-06-10T17:08:16Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.8
- @sap-ux/odata-service-inquirer@2.4.17
- @sap-ux/abap-deploy-config-sub-generator@0.1.16

## 0.3.7

_Released: 2025-06-10T09:28:31Z_

### Patch Changes

- f4439f1: feat(generator-adp): Consume FLP generator and Deployment generator

## 0.3.6

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- Updated dependencies [4e6c22e]
    - @sap-ux/fiori-generator-shared@0.12.7
    - @sap-ux/odata-service-inquirer@2.4.16
    - @sap-ux/abap-deploy-config-sub-generator@0.1.15
    - @sap-ux/cf-deploy-config-sub-generator@0.2.11
    - @sap-ux/deploy-config-generator-shared@0.1.8
    - @sap-ux/inquirer-common@0.7.9

## 0.3.5

_Released: 2025-06-09T13:13:13Z_

### Patch Changes

- Updated dependencies [7132e18]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.14
    - @sap-ux/cf-deploy-config-sub-generator@0.2.10

## 0.3.4

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- Updated dependencies [d6943aa]
    - @sap-ux/odata-service-inquirer@2.4.15
    - @sap-ux/inquirer-common@0.7.8
    - @sap-ux/abap-deploy-config-sub-generator@0.1.13
    - @sap-ux/cf-deploy-config-sub-generator@0.2.9
    - @sap-ux/deploy-config-generator-shared@0.1.7

## 0.3.3

_Released: 2025-06-06T09:19:35Z_

### Patch Changes

- 3630ec9: fixs for abap headless
- Updated dependencies [3630ec9]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.12
    - @sap-ux/cf-deploy-config-sub-generator@0.2.8

## 0.3.2

_Released: 2025-06-05T16:14:06Z_

### Patch Changes

- Updated dependencies [18c7e5d]
    - @sap-ux/odata-service-inquirer@2.4.14
    - @sap-ux/abap-deploy-config-sub-generator@0.1.11

## 0.3.1

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- Updated dependencies [95a816d]
    - @sap-ux/fiori-generator-shared@0.12.6
    - @sap-ux/abap-deploy-config-sub-generator@0.1.10
    - @sap-ux/cf-deploy-config-sub-generator@0.2.7
    - @sap-ux/deploy-config-generator-shared@0.1.6
    - @sap-ux/inquirer-common@0.7.7
    - @sap-ux/odata-service-inquirer@2.4.13

## 0.3.0

_Released: 2025-06-05T07:23:07Z_

### Minor Changes

- 15ec5c4: adds support for adding deployment config via headless generator

### Patch Changes

- Updated dependencies [15ec5c4]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.9
    - @sap-ux/fiori-generator-shared@0.12.5
    - @sap-ux/cf-deploy-config-sub-generator@0.2.6
    - @sap-ux/deploy-config-generator-shared@0.1.5
    - @sap-ux/inquirer-common@0.7.6
    - @sap-ux/odata-service-inquirer@2.4.12

## 0.2.13

_Released: 2025-06-04T10:59:54Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.4
- @sap-ux/odata-service-inquirer@2.4.11
- @sap-ux/abap-deploy-config-sub-generator@0.1.8

## 0.2.12

_Released: 2025-05-30T15:02:23Z_

### Patch Changes

- Updated dependencies [944a0cd]
    - @sap-ux/odata-service-inquirer@2.4.10

## 0.2.11

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- Updated dependencies [91726b0]
    - @sap-ux/fiori-generator-shared@0.12.4
    - @sap-ux/abap-deploy-config-sub-generator@0.1.7
    - @sap-ux/cf-deploy-config-sub-generator@0.2.5
    - @sap-ux/deploy-config-generator-shared@0.1.4
    - @sap-ux/inquirer-common@0.7.5
    - @sap-ux/odata-service-inquirer@2.4.9

## 0.2.10

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- Updated dependencies [61ea5c0]
    - @sap-ux/ui5-config@0.28.2
    - @sap-ux/abap-deploy-config-sub-generator@0.1.6
    - @sap-ux/project-access@1.30.2
    - @sap-ux/cf-deploy-config-sub-generator@0.2.4
    - @sap-ux/odata-service-inquirer@2.4.8
    - @sap-ux/fiori-generator-shared@0.12.3
    - @sap-ux/inquirer-common@0.7.4
    - @sap-ux/deploy-config-generator-shared@0.1.3

## 0.2.9

_Released: 2025-05-28T10:59:21Z_

### Patch Changes

- 0b518f4: fix prompt options for sub gens

## 0.2.8

_Released: 2025-05-28T07:35:56Z_

### Patch Changes

- 4c6b7a1: add package default to fiori gen settings
- Updated dependencies [4c6b7a1]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.5

## 0.2.7

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- Updated dependencies [ac55cca]
    - @sap-ux/fiori-generator-shared@0.12.2
    - @sap-ux/abap-deploy-config-sub-generator@0.1.4
    - @sap-ux/cf-deploy-config-sub-generator@0.2.3
    - @sap-ux/deploy-config-generator-shared@0.1.2
    - @sap-ux/inquirer-common@0.7.3
    - @sap-ux/odata-service-inquirer@2.4.7

## 0.2.6

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- Updated dependencies [b3fe5b8]
    - @sap-ux/odata-service-inquirer@2.4.6
    - @sap-ux/inquirer-common@0.7.2
    - @sap-ux/cf-deploy-config-sub-generator@0.2.2
    - @sap-ux/deploy-config-generator-shared@0.1.1
    - @sap-ux/abap-deploy-config-sub-generator@0.1.3

## 0.2.5

_Released: 2025-05-27T12:59:01Z_

### Patch Changes

- Updated dependencies [2b9e7af]
    - @sap-ux/odata-service-inquirer@2.4.5

## 0.2.4

_Released: 2025-05-23T13:35:39Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.1
- @sap-ux/odata-service-inquirer@2.4.4
- @sap-ux/abap-deploy-config-sub-generator@0.1.2

## 0.2.3

_Released: 2025-05-21T14:23:57Z_

### Patch Changes

- Updated dependencies [d1b5ab7]
    - @sap-ux/odata-service-inquirer@2.4.3

## 0.2.2

_Released: 2025-05-20T15:02:49Z_

### Patch Changes

- Updated dependencies [6cc19b7]
    - @sap-ux/odata-service-inquirer@2.4.2

## 0.2.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- Updated dependencies [5e0020b]
- Updated dependencies [66b88e1]
    - @sap-ux/ui5-config@0.28.1
    - @sap-ux/inquirer-common@0.7.1
    - @sap-ux/odata-service-inquirer@2.4.1
    - @sap-ux/abap-deploy-config-sub-generator@0.1.1
    - @sap-ux/project-access@1.30.1
    - @sap-ux/cf-deploy-config-sub-generator@0.2.1
    - @sap-ux/deploy-config-generator-shared@0.1.1
    - @sap-ux/fiori-generator-shared@0.12.1

## 0.2.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/abap-deploy-config-sub-generator@0.1.0
    - @sap-ux/cf-deploy-config-sub-generator@0.2.0
    - @sap-ux/deploy-config-generator-shared@0.1.0
    - @sap-ux/fiori-generator-shared@0.12.0
    - @sap-ux/odata-service-inquirer@2.4.0
    - @sap-ux/inquirer-common@0.7.0
    - @sap-ux/project-access@1.30.0
    - @sap-ux/ui5-config@0.28.0
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/store@1.1.0

## 0.1.37

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.0.75
- @sap-ux/cf-deploy-config-sub-generator@0.1.60
- @sap-ux/inquirer-common@0.6.43
- @sap-ux/odata-service-inquirer@2.3.15
- @sap-ux/deploy-config-generator-shared@0.0.47

## 0.1.36

_Released: 2025-05-08T10:12:31Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.3.14

## 0.1.35

_Released: 2025-05-07T16:24:47Z_

### Patch Changes

- Updated dependencies [f2aca4a]
    - @sap-ux/odata-service-inquirer@2.3.13

## 0.1.34

_Released: 2025-05-07T15:17:23Z_

### Patch Changes

- Updated dependencies [f1608ab]
    - @sap-ux/odata-service-inquirer@2.3.12

## 0.1.33

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- Updated dependencies [ea0e2c0]
    - @sap-ux/project-access@1.29.22
    - @sap-ux/abap-deploy-config-sub-generator@0.0.74
    - @sap-ux/cf-deploy-config-sub-generator@0.1.59
    - @sap-ux/fiori-generator-shared@0.11.3
    - @sap-ux/odata-service-inquirer@2.3.11
    - @sap-ux/deploy-config-generator-shared@0.0.47
    - @sap-ux/inquirer-common@0.6.42

## 0.1.32

_Released: 2025-05-02T16:07:01Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.0.73

## 0.1.31

_Released: 2025-05-02T10:00:21Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.0.46
- @sap-ux/odata-service-inquirer@2.3.10
- @sap-ux/abap-deploy-config-sub-generator@0.0.72

## 0.1.30

_Released: 2025-05-01T16:11:28Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.58

## 0.1.29

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.41
- @sap-ux/cf-deploy-config-sub-generator@0.1.57
- @sap-ux/deploy-config-generator-shared@0.0.46
- @sap-ux/odata-service-inquirer@2.3.9
- @sap-ux/abap-deploy-config-sub-generator@0.0.71

## 0.1.28

_Released: 2025-05-01T11:45:06Z_

### Patch Changes

- Updated dependencies [38519fa]
    - @sap-ux/odata-service-inquirer@2.3.8

## 0.1.27

_Released: 2025-04-30T09:58:47Z_

### Patch Changes

- Updated dependencies [39cf280]
    - @sap-ux/abap-deploy-config-sub-generator@0.0.70

## 0.1.26

_Released: 2025-04-30T08:50:36Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.0.46
- @sap-ux/odata-service-inquirer@2.3.7
- @sap-ux/abap-deploy-config-sub-generator@0.0.69

## 0.1.25

_Released: 2025-04-29T19:54:25Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.56

## 0.1.24

_Released: 2025-04-29T17:55:48Z_

### Patch Changes

- Updated dependencies [ab4e908]
    - @sap-ux/odata-service-inquirer@2.3.6

## 0.1.23

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.40
- @sap-ux/cf-deploy-config-sub-generator@0.1.55
- @sap-ux/deploy-config-generator-shared@0.0.46
- @sap-ux/odata-service-inquirer@2.3.5
- @sap-ux/abap-deploy-config-sub-generator@0.0.68

## 0.1.22

_Released: 2025-04-28T10:13:20Z_

### Patch Changes

- 65e178f: align npm modules
- Updated dependencies [65e178f]
    - @sap-ux/cf-deploy-config-sub-generator@0.1.54
    - @sap-ux/deploy-config-generator-shared@0.0.46
    - @sap-ux/abap-deploy-config-sub-generator@0.0.67

## 0.1.21

_Released: 2025-04-28T08:38:04Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.0.66

## 0.1.20

_Released: 2025-04-25T15:42:49Z_

### Patch Changes

- Updated dependencies [26f9280]
    - @sap-ux/odata-service-inquirer@2.3.4

## 0.1.19

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- Updated dependencies [7590bc3]
    - @sap-ux/ui5-config@0.27.2
    - @sap-ux/cf-deploy-config-sub-generator@0.1.53
    - @sap-ux/abap-deploy-config-sub-generator@0.0.65
    - @sap-ux/project-access@1.29.21
    - @sap-ux/odata-service-inquirer@2.3.3
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/fiori-generator-shared@0.11.2
    - @sap-ux/inquirer-common@0.6.39
    - @sap-ux/deploy-config-generator-shared@0.0.45

## 0.1.18

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- Updated dependencies [294bbe3]
    - @sap-ux/project-access@1.29.20
    - @sap-ux/ui5-config@0.27.1
    - @sap-ux/cf-deploy-config-sub-generator@0.1.52
    - @sap-ux/abap-deploy-config-sub-generator@0.0.64
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/fiori-generator-shared@0.11.1
    - @sap-ux/odata-service-inquirer@2.3.2
    - @sap-ux/deploy-config-generator-shared@0.0.44
    - @sap-ux/inquirer-common@0.6.38

## 0.1.17

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/fiori-generator-shared@0.11.0
    - @sap-ux/ui5-config@0.27.0
    - @sap-ux/odata-service-inquirer@2.3.1
    - @sap-ux/abap-deploy-config-sub-generator@0.0.63
    - @sap-ux/cf-deploy-config-sub-generator@0.1.51
    - @sap-ux/deploy-config-generator-shared@0.0.43
    - @sap-ux/inquirer-common@0.6.37
    - @sap-ux/project-access@1.29.19
    - @sap-ux/axios-extension@1.20.0

## 0.1.16

_Released: 2025-04-23T11:55:54Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.50

## 0.1.15

_Released: 2025-04-23T10:09:45Z_

### Patch Changes

- Updated dependencies [afd26c8]
    - @sap-ux/odata-service-inquirer@2.3.0

## 0.1.14

_Released: 2025-04-22T12:06:47Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.49

## 0.1.13

_Released: 2025-04-22T11:53:12Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.48

## 0.1.12

_Released: 2025-04-17T16:19:59Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.47

## 0.1.11

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.36
- @sap-ux/odata-service-inquirer@2.2.36
- @sap-ux/abap-deploy-config-sub-generator@0.0.62
- @sap-ux/cf-deploy-config-sub-generator@0.1.46
- @sap-ux/deploy-config-generator-shared@0.0.42

## 0.1.10

_Released: 2025-04-17T09:03:34Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.2.35

## 0.1.9

_Released: 2025-04-16T15:50:22Z_

### Patch Changes

- Updated dependencies [1bc1cf2]
    - @sap-ux/odata-service-inquirer@2.2.34

## 0.1.8

_Released: 2025-04-16T10:08:22Z_

### Patch Changes

- Updated dependencies [d809536]
    - @sap-ux/cf-deploy-config-sub-generator@0.1.45

## 0.1.7

_Released: 2025-04-15T14:18:17Z_

### Patch Changes

- Updated dependencies [28c6594]
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/deploy-config-generator-shared@0.0.42
    - @sap-ux/odata-service-inquirer@2.2.33
    - @sap-ux/abap-deploy-config-sub-generator@0.0.61

## 0.1.6

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.0.60
- @sap-ux/fiori-generator-shared@0.10.2
- @sap-ux/inquirer-common@0.6.35
- @sap-ux/odata-service-inquirer@2.2.32
- @sap-ux/cf-deploy-config-sub-generator@0.1.44
- @sap-ux/deploy-config-generator-shared@0.0.42

## 0.1.5

_Released: 2025-04-15T07:40:05Z_

### Patch Changes

- Updated dependencies [0cdc387]
    - @sap-ux/cf-deploy-config-sub-generator@0.1.43

## 0.1.4

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3
    - @sap-ux/abap-deploy-config-sub-generator@0.0.59
    - @sap-ux/axios-extension@1.19.3
    - @sap-ux/cf-deploy-config-sub-generator@0.1.42
    - @sap-ux/deploy-config-generator-shared@0.0.41
    - @sap-ux/fiori-generator-shared@0.10.1
    - @sap-ux/inquirer-common@0.6.34
    - @sap-ux/nodejs-utils@0.1.9
    - @sap-ux/odata-service-inquirer@2.2.31

## 0.1.3

_Released: 2025-04-14T11:31:18Z_

### Patch Changes

- Updated dependencies [77b7ab1]
    - @sap-ux/cf-deploy-config-sub-generator@0.1.41

## 0.1.2

_Released: 2025-04-14T10:01:18Z_

### Patch Changes

- Updated dependencies [751cad8]
    - @sap-ux/odata-service-inquirer@2.2.30

## 0.1.1

_Released: 2025-04-14T08:07:15Z_

### Patch Changes

- Updated dependencies [3fc72be]
    - @sap-ux/odata-service-inquirer@2.2.29

## 0.1.0

_Released: 2025-04-11T14:17:38Z_

### Minor Changes

- 7e03084: adds headless support to the deploy config sub generator

## 0.0.27

_Released: 2025-04-10T13:52:38Z_

### Patch Changes

- Updated dependencies [23e055a]
    - @sap-ux/fiori-generator-shared@0.10.0
    - @sap-ux/odata-service-inquirer@2.2.28
    - @sap-ux/abap-deploy-config-sub-generator@0.0.58
    - @sap-ux/cf-deploy-config-sub-generator@0.1.40
    - @sap-ux/deploy-config-generator-shared@0.0.40
    - @sap-ux/inquirer-common@0.6.33

## 0.0.26

_Released: 2025-04-09T14:52:12Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.39

## 0.0.25

_Released: 2025-04-09T09:52:51Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.38

## 0.0.24

_Released: 2025-04-08T08:17:07Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.37

## 0.0.23

_Released: 2025-04-07T07:53:03Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.36

## 0.0.22

_Released: 2025-04-04T14:37:20Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.0.57

## 0.0.21

_Released: 2025-04-02T11:29:56Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.35

## 0.0.20

_Released: 2025-04-02T10:54:06Z_

### Patch Changes

- Updated dependencies [04ac8a9]
    - @sap-ux/cf-deploy-config-sub-generator@0.1.34

## 0.0.19

_Released: 2025-04-01T14:03:23Z_

### Patch Changes

- @sap-ux/abap-deploy-config-sub-generator@0.0.56

## 0.0.18

_Released: 2025-04-01T08:11:09Z_

### Patch Changes

- Updated dependencies [07b9160]
    - @sap-ux/odata-service-inquirer@2.2.27

## 0.0.17

_Released: 2025-03-28T09:58:48Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.33

## 0.0.16

_Released: 2025-03-28T09:43:02Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.32

## 0.0.15

_Released: 2025-03-26T12:15:41Z_

### Patch Changes

- Updated dependencies [ced5edf]
    - @sap-ux/axios-extension@1.19.2
    - @sap-ux/inquirer-common@0.6.32
    - @sap-ux/deploy-config-generator-shared@0.0.39
    - @sap-ux/odata-service-inquirer@2.2.26
    - @sap-ux/cf-deploy-config-sub-generator@0.1.31
    - @sap-ux/abap-deploy-config-sub-generator@0.0.55

## 0.0.14

_Released: 2025-03-26T09:06:26Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.2.25

## 0.0.13

_Released: 2025-03-22T09:43:02Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.2.24

## 0.0.12

_Released: 2025-03-20T14:57:37Z_

### Patch Changes

- 1bca2d8: Adapt Deploy Config Inquirer and Deploy Config Sub Generator to support ADP Projects
- Updated dependencies [1bca2d8]
    - @sap-ux/abap-deploy-config-sub-generator@0.0.54

## 0.0.11

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- Updated dependencies [c3ebc82]
    - @sap-ux/project-access@1.29.18
    - @sap-ux/abap-deploy-config-sub-generator@0.0.53
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/cf-deploy-config-sub-generator@0.1.30
    - @sap-ux/fiori-generator-shared@0.9.11
    - @sap-ux/odata-service-inquirer@2.2.23
    - @sap-ux/deploy-config-generator-shared@0.0.39
    - @sap-ux/inquirer-common@0.6.31

## 0.0.10

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- Updated dependencies [224494c]
    - @sap-ux/ui5-config@0.26.5
    - @sap-ux/odata-service-inquirer@2.2.22
    - @sap-ux/abap-deploy-config-sub-generator@0.0.52
    - @sap-ux/cf-deploy-config-sub-generator@0.1.29
    - @sap-ux/project-access@1.29.17
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/fiori-generator-shared@0.9.10
    - @sap-ux/inquirer-common@0.6.30
    - @sap-ux/deploy-config-generator-shared@0.0.38

## 0.0.9

_Released: 2025-03-14T10:33:46Z_

### Patch Changes

- Updated dependencies [c3e7f11]
    - @sap-ux/cf-deploy-config-sub-generator@0.1.28

## 0.0.8

_Released: 2025-03-13T15:45:39Z_

### Patch Changes

- ffbcf28: support yui standalone

## 0.0.7

_Released: 2025-03-11T08:49:13Z_

### Patch Changes

- 61a026c: fix running generator standalone

## 0.0.6

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/btp-utils@1.0.2
    - @sap-ux/inquirer-common@0.6.29
    - @sap-ux/odata-service-inquirer@2.2.21
    - @sap-ux/ui5-config@0.26.4
    - @sap-ux/deploy-config-generator-shared@0.0.37
    - @sap-ux/abap-deploy-config-sub-generator@0.0.51
    - @sap-ux/cf-deploy-config-sub-generator@0.1.27
    - @sap-ux/fiori-generator-shared@0.9.9
    - @sap-ux/nodejs-utils@0.1.8
    - @sap-ux/project-access@1.29.16

## 0.0.5

_Released: 2025-03-10T15:27:17Z_

### Patch Changes

- 625fb21: ensure destination is appended to backend config

## 0.0.4

_Released: 2025-03-10T10:33:17Z_

### Patch Changes

- 026dfe0: fix undefined error when no backend config

## 0.0.3

_Released: 2025-03-07T16:14:27Z_

### Patch Changes

- @sap-ux/cf-deploy-config-sub-generator@0.1.26

## 0.0.2

_Released: 2025-03-06T16:16:20Z_

### Patch Changes

- Updated dependencies [1ce7fe9]
    - @sap-ux/project-access@1.29.15
    - @sap-ux/abap-deploy-config-sub-generator@0.0.50
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/cf-deploy-config-sub-generator@0.1.25
    - @sap-ux/fiori-generator-shared@0.9.8
    - @sap-ux/odata-service-inquirer@2.2.20
    - @sap-ux/deploy-config-generator-shared@0.0.36
    - @sap-ux/inquirer-common@0.6.28

## 0.0.1

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- 19a19dd: add new main deploy gen module
- Updated dependencies [19a19dd]
    - @sap-ux/abap-deploy-config-sub-generator@0.0.49
    - @sap-ux/cf-deploy-config-sub-generator@0.1.24
    - @sap-ux/deploy-config-generator-shared@0.0.35
