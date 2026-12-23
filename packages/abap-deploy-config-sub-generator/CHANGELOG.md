# @sap-ux/abap-deploy-config-sub-generator

## 1.0.100

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.1.1 → 2.1.2
- @sap-ux/adp-tooling 1.5.2 → 1.5.3
- @sap-ux/deploy-config-generator-shared 1.0.64 → 1.0.65
- @sap-ux/fiori-generator-shared 1.4.12 → 1.4.13
- @sap-ux/ui5-config 1.0.15 → 1.0.15
- @sap-ux/abap-deploy-config-writer 1.0.48 → 1.0.49

## 1.0.99

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.5.1 → 1.5.2

## 1.0.98

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.1.0 → 2.1.1
- @sap-ux/adp-tooling 1.5.0 → 1.5.1
- @sap-ux/ui5-config 1.0.14 → 1.0.15
- @sap-ux/deploy-config-generator-shared 1.0.63 → 1.0.64
- @sap-ux/fiori-generator-shared 1.4.11 → 1.4.12
- @sap-ux/abap-deploy-config-writer 1.0.47 → 1.0.48
- @sap-ux/project-access 2.3.10 → 2.3.11
- @sap-ux/axios-extension 2.2.0 → 2.2.0

## 1.0.97

### Patch Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.72 → 2.1.0
- @sap-ux/adp-tooling 1.4.6 → 1.5.0
- @sap-ux/deploy-config-generator-shared 1.0.62 → 1.0.63

## 1.0.96

### Patch Changes

#### Release Date

2026-12-10

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.10 → 1.4.11
- @sap-ux/abap-deploy-config-inquirer 2.0.71 → 2.0.72
- @sap-ux/deploy-config-generator-shared 1.0.61 → 1.0.62
- @sap-ux/adp-tooling 1.4.5 → 1.4.6

## 1.0.95

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/abap-deploy-config-writer 1.0.46 → 1.0.47
- @sap-ux/adp-tooling 1.4.4 → 1.4.5
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/fiori-generator-shared 1.4.9 → 1.4.10
- @sap-ux/abap-deploy-config-inquirer 2.0.70 → 2.0.71
- @sap-ux/deploy-config-generator-shared 1.0.60 → 1.0.61

## 1.0.94

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.2.0
- @sap-ux/abap-deploy-config-inquirer 2.0.69 → 2.0.70
- @sap-ux/adp-tooling 1.4.3 → 1.4.4
- @sap-ux/deploy-config-generator-shared 1.0.59 → 1.0.60
- @sap-ux/fiori-generator-shared 1.4.8 → 1.4.9
- @sap-ux/abap-deploy-config-writer 1.0.45 → 1.0.46

## 1.0.93

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.4.2 → 1.4.3
- @sap-ux/ui5-config 1.0.13 → 1.0.14
- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/abap-deploy-config-inquirer 2.0.68 → 2.0.69
- @sap-ux/abap-deploy-config-writer 1.0.44 → 1.0.45
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.7 → 1.4.8
- @sap-ux/deploy-config-generator-shared 1.0.58 → 1.0.59

## 1.0.92

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.4.1 → 1.4.2
- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/abap-deploy-config-writer 1.0.43 → 1.0.44
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.6 → 1.4.7
- @sap-ux/abap-deploy-config-inquirer 2.0.67 → 2.0.68
- @sap-ux/deploy-config-generator-shared 1.0.57 → 1.0.58

## 1.0.91

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.11 → 2.1.12
- @sap-ux/abap-deploy-config-inquirer 2.0.66 → 2.0.67
- @sap-ux/adp-tooling 1.4.0 → 1.4.1
- @sap-ux/deploy-config-generator-shared 1.0.56 → 1.0.57
- @sap-ux/fiori-generator-shared 1.4.5 → 1.4.6
- @sap-ux/abap-deploy-config-writer 1.0.42 → 1.0.43

## 1.0.90

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.3.3 → 1.4.0

## 1.0.89

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.3.2 → 1.3.3

## 1.0.88

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/abap-deploy-config-inquirer 2.0.65 → 2.0.66
- @sap-ux/adp-tooling 1.3.1 → 1.3.2
- @sap-ux/axios-extension 2.1.10 → 2.1.11
- @sap-ux/deploy-config-generator-shared 1.0.55 → 1.0.56
- @sap-ux/fiori-generator-shared 1.4.4 → 1.4.5
- @sap-ux/abap-deploy-config-writer 1.0.41 → 1.0.42

## 1.0.87

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.64 → 2.0.65

## 1.0.86

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.9 → 2.1.10
- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/abap-deploy-config-inquirer 2.0.63 → 2.0.64
- @sap-ux/adp-tooling 1.3.0 → 1.3.1
- @sap-ux/deploy-config-generator-shared 1.0.54 → 1.0.55
- @sap-ux/fiori-generator-shared 1.4.3 → 1.4.4
- @sap-ux/abap-deploy-config-writer 1.0.40 → 1.0.41

## 1.0.85

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.2.5 → 1.3.0

## 1.0.84

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.2.4 → 1.2.5
- @sap-ux/axios-extension 2.1.8 → 2.1.9
- @sap-ux/abap-deploy-config-inquirer 2.0.62 → 2.0.63
- @sap-ux/deploy-config-generator-shared 1.0.53 → 1.0.54
- @sap-ux/fiori-generator-shared 1.4.2 → 1.4.3
- @sap-ux/abap-deploy-config-writer 1.0.39 → 1.0.40

## 1.0.83

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-writer 1.0.38 → 1.0.39
- @sap-ux/fiori-generator-shared 1.4.1 → 1.4.2
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/ui5-config 1.0.12 → 1.0.13
- @sap-ux/adp-tooling 1.2.3 → 1.2.4
- @sap-ux/axios-extension 2.1.7 → 2.1.8
- @sap-ux/abap-deploy-config-inquirer 2.0.61 → 2.0.62
- @sap-ux/deploy-config-generator-shared 1.0.52 → 1.0.53

## 1.0.82

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.6 → 2.1.7
- @sap-ux/abap-deploy-config-inquirer 2.0.60 → 2.0.61
- @sap-ux/adp-tooling 1.2.2 → 1.2.3
- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/ui5-config 1.0.11 → 1.0.12
- @sap-ux/deploy-config-generator-shared 1.0.51 → 1.0.52
- @sap-ux/fiori-generator-shared 1.4.0 → 1.4.1
- @sap-ux/project-access 2.3.4 → 2.3.5
- @sap-ux/abap-deploy-config-writer 1.0.37 → 1.0.38

## 1.0.81

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.3.0 → 1.4.0
- @sap-ux/abap-deploy-config-inquirer 2.0.59 → 2.0.60
- @sap-ux/deploy-config-generator-shared 1.0.50 → 1.0.51
- @sap-ux/adp-tooling 1.2.1 → 1.2.2

## 1.0.80

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.27 → 1.3.0
- @sap-ux/abap-deploy-config-inquirer 2.0.58 → 2.0.59
- @sap-ux/deploy-config-generator-shared 1.0.49 → 1.0.50
- @sap-ux/adp-tooling 1.2.0 → 1.2.1

## 1.0.79

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.1.1 → 1.2.0

## 1.0.78

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.5 → 2.1.6
- @sap-ux/abap-deploy-config-inquirer 2.0.57 → 2.0.58
- @sap-ux/adp-tooling 1.1.0 → 1.1.1
- @sap-ux/deploy-config-generator-shared 1.0.48 → 1.0.49
- @sap-ux/fiori-generator-shared 1.2.26 → 1.2.27
- @sap-ux/abap-deploy-config-writer 1.0.36 → 1.0.37

## 1.0.77

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.71 → 1.1.0
- @sap-ux/fiori-generator-shared 1.2.25 → 1.2.26
- @sap-ux/abap-deploy-config-inquirer 2.0.56 → 2.0.57
- @sap-ux/deploy-config-generator-shared 1.0.47 → 1.0.48
- @sap-ux/project-access 2.3.3 → 2.3.4
- @sap-ux/abap-deploy-config-writer 1.0.35 → 1.0.36
- @sap-ux/axios-extension 2.1.5 → 2.1.5

## 1.0.76

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.70 → 1.0.71

## 1.0.75

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.55 → 2.0.56
- @sap-ux/adp-tooling 1.0.69 → 1.0.70
- @sap-ux/deploy-config-generator-shared 1.0.46 → 1.0.47
- @sap-ux/fiori-generator-shared 1.2.24 → 1.2.25
- @sap-ux/axios-extension 2.1.4 → 2.1.5
- @sap-ux/ui5-config 1.0.10 → 1.0.11
- @sap-ux/abap-deploy-config-writer 1.0.34 → 1.0.35
- @sap-ux/project-access 2.3.2 → 2.3.3

## 1.0.74

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.68 → 1.0.69

## 1.0.73

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.3 → 2.1.4
- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/abap-deploy-config-inquirer 2.0.54 → 2.0.55
- @sap-ux/adp-tooling 1.0.67 → 1.0.68
- @sap-ux/deploy-config-generator-shared 1.0.45 → 1.0.46
- @sap-ux/fiori-generator-shared 1.2.23 → 1.2.24
- @sap-ux/abap-deploy-config-writer 1.0.33 → 1.0.34

## 1.0.72

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.66 → 1.0.67

## 1.0.71

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/abap-deploy-config-inquirer 2.0.53 → 2.0.54
- @sap-ux/adp-tooling 1.0.65 → 1.0.66
- @sap-ux/axios-extension 2.1.2 → 2.1.3
- @sap-ux/deploy-config-generator-shared 1.0.44 → 1.0.45
- @sap-ux/fiori-generator-shared 1.2.22 → 1.2.23
- @sap-ux/abap-deploy-config-writer 1.0.32 → 1.0.33

## 1.0.70

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.64 → 1.0.65
- @sap-ux/axios-extension 2.1.1 → 2.1.2
- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/ui5-config 1.0.9 → 1.0.10
- @sap-ux/deploy-config-generator-shared 1.0.43 → 1.0.44
- @sap-ux/fiori-generator-shared 1.2.21 → 1.2.22
- @sap-ux/abap-deploy-config-inquirer 2.0.52 → 2.0.53
- @sap-ux/abap-deploy-config-writer 1.0.31 → 1.0.32
- @sap-ux/project-access 2.3.0 → 2.3.1

## 1.0.69

### Patch Changes

#### Release Date

2026-10-14

#### Bug Fixes

- Export clearCache utility to allow test isolation of module-level backend system and destination caches [[33b98a5](https://github.com/SAP/open-ux-tools/commit/33b98a54ec2f1e2d937cdcd068017c76cc230080)]

#### Release Date

2026-10-14

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.1
- @sap-ux/adp-tooling 1.0.63 → 1.0.64
- @sap-ux/abap-deploy-config-inquirer 2.0.51 → 2.0.52
- @sap-ux/deploy-config-generator-shared 1.0.42 → 1.0.43
- @sap-ux/fiori-generator-shared 1.2.20 → 1.2.21
- @sap-ux/abap-deploy-config-writer 1.0.30 → 1.0.31

## 1.0.68

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/abap-deploy-config-writer 1.0.29 → 1.0.30
- @sap-ux/adp-tooling 1.0.62 → 1.0.63
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.19 → 1.2.20
- @sap-ux/abap-deploy-config-inquirer 2.0.50 → 2.0.51
- @sap-ux/deploy-config-generator-shared 1.0.41 → 1.0.42

## 1.0.67

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.61 → 1.0.62

## 1.0.66

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.60 → 1.0.61
- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/abap-deploy-config-writer 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.18 → 1.2.19
- @sap-ux/abap-deploy-config-inquirer 2.0.49 → 2.0.50
- @sap-ux/deploy-config-generator-shared 1.0.40 → 1.0.41

## 1.0.65

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.59 → 1.0.60

## 1.0.64

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.58 → 1.0.59

## 1.0.63

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.57 → 1.0.58
- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/abap-deploy-config-writer 1.0.27 → 1.0.28
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.17 → 1.2.18
- @sap-ux/abap-deploy-config-inquirer 2.0.48 → 2.0.49
- @sap-ux/deploy-config-generator-shared 1.0.39 → 1.0.40

## 1.0.62

### Patch Changes

#### Release Date

2026-09-21

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.16 → 1.2.17
- @sap-ux/abap-deploy-config-inquirer 2.0.47 → 2.0.48
- @sap-ux/deploy-config-generator-shared 1.0.38 → 1.0.39
- @sap-ux/adp-tooling 1.0.56 → 1.0.57

## 1.0.61

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.55 → 1.0.56

## 1.0.60

### Patch Changes

#### Release Date

2026-09-18

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.46 → 2.0.47
- @sap-ux/adp-tooling 1.0.54 → 1.0.55
- @sap-ux/deploy-config-generator-shared 1.0.38 → 1.0.38

## 1.0.59

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.53 → 1.0.54
- @sap-ux/axios-extension 2.0.10 → 2.1.0
- @sap-ux/abap-deploy-config-inquirer 2.0.45 → 2.0.46
- @sap-ux/deploy-config-generator-shared 1.0.37 → 1.0.38
- @sap-ux/fiori-generator-shared 1.2.15 → 1.2.16
- @sap-ux/abap-deploy-config-writer 1.0.26 → 1.0.27

## 1.0.58

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/abap-deploy-config-writer 1.0.25 → 1.0.26
- @sap-ux/adp-tooling 1.0.52 → 1.0.53
- @sap-ux/axios-extension 2.0.10 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.14 → 1.2.15
- @sap-ux/abap-deploy-config-inquirer 2.0.44 → 2.0.45
- @sap-ux/deploy-config-generator-shared 1.0.36 → 1.0.37

## 1.0.57

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.9 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.13 → 1.2.14
- @sap-ux/abap-deploy-config-inquirer 2.0.43 → 2.0.44
- @sap-ux/adp-tooling 1.0.51 → 1.0.52
- @sap-ux/deploy-config-generator-shared 1.0.35 → 1.0.36
- @sap-ux/abap-deploy-config-writer 1.0.24 → 1.0.25

## 1.0.56

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.42 → 2.0.43
- @sap-ux/adp-tooling 1.0.50 → 1.0.51
- @sap-ux/deploy-config-generator-shared 1.0.34 → 1.0.35
- @sap-ux/fiori-generator-shared 1.2.12 → 1.2.13

## 1.0.55

### Patch Changes

#### Release Date

2026-08-28

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.11 → 1.2.12
- @sap-ux/abap-deploy-config-inquirer 2.0.41 → 2.0.42
- @sap-ux/deploy-config-generator-shared 1.0.33 → 1.0.34
- @sap-ux/adp-tooling 1.0.49 → 1.0.50

## 1.0.54

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.40 → 2.0.41
- @sap-ux/adp-tooling 1.0.48 → 1.0.49
- @sap-ux/deploy-config-generator-shared 1.0.32 → 1.0.33
- @sap-ux/fiori-generator-shared 1.2.10 → 1.2.11
- @sap-ux/ui5-config 1.0.9 → 1.0.9
- @sap-ux/abap-deploy-config-writer 1.0.23 → 1.0.24

## 1.0.53

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.47 → 1.0.48
- @sap-ux/ui5-config 1.0.8 → 1.0.9
- @sap-ux/abap-deploy-config-inquirer 2.0.39 → 2.0.40
- @sap-ux/abap-deploy-config-writer 1.0.22 → 1.0.23
- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.9 → 1.2.10
- @sap-ux/deploy-config-generator-shared 1.0.31 → 1.0.32

## 1.0.52

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.7 → 1.0.8
- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/abap-deploy-config-inquirer 2.0.38 → 2.0.39
- @sap-ux/abap-deploy-config-writer 1.0.21 → 1.0.22
- @sap-ux/adp-tooling 1.0.46 → 1.0.47
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.8 → 1.2.9
- @sap-ux/deploy-config-generator-shared 1.0.30 → 1.0.31

## 1.0.51

### Patch Changes

#### Release Date

2026-08-20

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.7 → 1.2.8
- @sap-ux/abap-deploy-config-inquirer 2.0.37 → 2.0.38
- @sap-ux/deploy-config-generator-shared 1.0.29 → 1.0.30
- @sap-ux/adp-tooling 1.0.45 → 1.0.46

## 1.0.50

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.8 → 2.0.9
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/adp-tooling 1.0.44 → 1.0.45
- @sap-ux/abap-deploy-config-inquirer 2.0.36 → 2.0.37
- @sap-ux/deploy-config-generator-shared 1.0.28 → 1.0.29
- @sap-ux/fiori-generator-shared 1.2.6 → 1.2.7
- @sap-ux/abap-deploy-config-writer 1.0.20 → 1.0.21

## 1.0.49

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.43 → 1.0.44

## 1.0.48

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.42 → 1.0.43

## 1.0.47

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.41 → 1.0.42
- @sap-ux/abap-deploy-config-inquirer 2.0.35 → 2.0.36
- @sap-ux/deploy-config-generator-shared 1.0.28 → 1.0.28

## 1.0.46

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.34 → 2.0.35
- @sap-ux/adp-tooling 1.0.40 → 1.0.41
- @sap-ux/deploy-config-generator-shared 1.0.28 → 1.0.28

## 1.0.45

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.6 → 1.0.7
- @sap-ux/abap-deploy-config-inquirer 2.0.33 → 2.0.34
- @sap-ux/abap-deploy-config-writer 1.0.19 → 1.0.20
- @sap-ux/adp-tooling 1.0.39 → 1.0.40
- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/axios-extension 2.0.8 → 2.0.8
- @sap-ux/fiori-generator-shared 1.2.5 → 1.2.6
- @sap-ux/deploy-config-generator-shared 1.0.27 → 1.0.28

## 1.0.44

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.32 → 2.0.33

## 1.0.43

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.31 → 2.0.32
- @sap-ux/adp-tooling 1.0.38 → 1.0.39
- @sap-ux/deploy-config-generator-shared 1.0.26 → 1.0.27
- @sap-ux/fiori-generator-shared 1.2.4 → 1.2.5
- @sap-ux/ui5-config 1.0.6 → 1.0.6
- @sap-ux/abap-deploy-config-writer 1.0.18 → 1.0.19

## 1.0.42

### Patch Changes

#### Dependency Updates

- Upgrade @sap-devx/yeoman-ui-types 1.25.0 → 1.25.1 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/axios-extension 2.0.7 → 2.0.8
- @sap-ux/abap-deploy-config-writer 1.0.17 → 1.0.18
- @sap-ux/fiori-generator-shared 1.2.3 → 1.2.4
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/ui5-config 1.0.5 → 1.0.6
- @sap-ux/abap-deploy-config-inquirer 2.0.30 → 2.0.31
- @sap-ux/adp-tooling 1.0.37 → 1.0.38
- @sap-ux/deploy-config-generator-shared 1.0.25 → 1.0.26

## 1.0.41

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.29 → 2.0.30
- @sap-ux/adp-tooling 1.0.36 → 1.0.37
- @sap-ux/deploy-config-generator-shared 1.0.24 → 1.0.25
- @sap-ux/fiori-generator-shared 1.2.2 → 1.2.3
- @sap-ux/ui5-config 1.0.5 → 1.0.5
- @sap-ux/abap-deploy-config-writer 1.0.16 → 1.0.17

## 1.0.40

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.35 → 1.0.36

## 1.0.39

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/abap-deploy-config-writer 1.0.15 → 1.0.16
- @sap-ux/adp-tooling 1.0.34 → 1.0.35
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.1 → 1.2.2
- @sap-ux/abap-deploy-config-inquirer 2.0.28 → 2.0.29
- @sap-ux/deploy-config-generator-shared 1.0.23 → 1.0.24

## 1.0.38

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/abap-deploy-config-writer 1.0.14 → 1.0.15
- @sap-ux/adp-tooling 1.0.33 → 1.0.34
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.0 → 1.2.1
- @sap-ux/abap-deploy-config-inquirer 2.0.27 → 2.0.28
- @sap-ux/deploy-config-generator-shared 1.0.22 → 1.0.23

## 1.0.37

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.26 → 2.0.27

## 1.0.36

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.1.0 → 1.2.0
- @sap-ux/abap-deploy-config-inquirer 2.0.25 → 2.0.26
- @sap-ux/deploy-config-generator-shared 1.0.21 → 1.0.22
- @sap-ux/adp-tooling 1.0.32 → 1.0.33

## 1.0.35

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.20 → 1.1.0
- @sap-ux/abap-deploy-config-inquirer 2.0.24 → 2.0.25
- @sap-ux/deploy-config-generator-shared 1.0.20 → 1.0.21
- @sap-ux/adp-tooling 1.0.31 → 1.0.32

## 1.0.34

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.30 → 1.0.31

## 1.0.33

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.29 → 1.0.30

## 1.0.32

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.19 → 1.0.20
- @sap-ux/feature-toggle 1.0.4 → 1.0.5
- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/abap-deploy-config-inquirer 2.0.23 → 2.0.24
- @sap-ux/deploy-config-generator-shared 1.0.19 → 1.0.20
- @sap-ux/axios-extension 2.0.6 → 2.0.7
- @sap-ux/adp-tooling 1.0.28 → 1.0.29
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/project-access 2.1.6 → 2.1.6
- @sap-ux/ui5-config 1.0.5 → 1.0.5
- @sap-ux/abap-deploy-config-writer 1.0.13 → 1.0.14

## 1.0.31

### Patch Changes

#### Release Date

2026-07-06

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.18 → 1.0.19
- @sap-ux/abap-deploy-config-inquirer 2.0.22 → 2.0.23
- @sap-ux/deploy-config-generator-shared 1.0.18 → 1.0.19
- @sap-ux/adp-tooling 1.0.27 → 1.0.28

## 1.0.30

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.21 → 2.0.22
- @sap-ux/axios-extension 2.0.5 → 2.0.6
- @sap-ux/adp-tooling 1.0.26 → 1.0.27
- @sap-ux/ui5-config 1.0.4 → 1.0.5
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/deploy-config-generator-shared 1.0.17 → 1.0.18
- @sap-ux/fiori-generator-shared 1.0.17 → 1.0.18
- @sap-ux/abap-deploy-config-writer 1.0.12 → 1.0.13
- @sap-ux/project-access 2.1.5 → 2.1.6

## 1.0.29

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.16 → 1.0.17
- @sap-ux/abap-deploy-config-inquirer 2.0.20 → 2.0.21
- @sap-ux/abap-deploy-config-writer 1.0.11 → 1.0.12
- @sap-ux/fiori-generator-shared 1.0.16 → 1.0.17
- @sap-ux/axios-extension 2.0.4 → 2.0.5
- @sap-ux/feature-toggle 1.0.3 → 1.0.4
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/adp-tooling 1.0.25 → 1.0.26
- @sap-ux/ui5-config 1.0.3 → 1.0.4
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/logger 1.0.1 → 1.0.2

## 1.0.28

### Patch Changes

#### Bug Fixes

- Register autocomplete plugin inside getPrompts so CLI renders package autocomplete correctly [[4c34a73](https://github.com/SAP/open-ux-tools/commit/4c34a73ad972fa63eb83cf7ee2f775725e7cca71)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.19 → 2.0.20

## 1.0.27

### Patch Changes

#### Release Date

2026-07-01

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.15 → 1.0.16
- @sap-ux/abap-deploy-config-inquirer 2.0.18 → 2.0.19
- @sap-ux/deploy-config-generator-shared 1.0.15 → 1.0.16
- @sap-ux/adp-tooling 1.0.24 → 1.0.25

## 1.0.26

### Patch Changes

#### Release Date

2026-06-30

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.14 → 1.0.15
- @sap-ux/abap-deploy-config-inquirer 2.0.17 → 2.0.18
- @sap-ux/deploy-config-generator-shared 1.0.14 → 1.0.15
- @sap-ux/adp-tooling 1.0.23 → 1.0.24

## 1.0.25

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/abap-deploy-config-writer 1.0.10 → 1.0.11
- @sap-ux/adp-tooling 1.0.22 → 1.0.23
- @sap-ux/axios-extension 2.0.4 → 2.0.4
- @sap-ux/fiori-generator-shared 1.0.13 → 1.0.14
- @sap-ux/abap-deploy-config-inquirer 2.0.16 → 2.0.17
- @sap-ux/deploy-config-generator-shared 1.0.13 → 1.0.14

## 1.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.21 → 1.0.22

## 1.0.23

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-writer 1.0.9 → 1.0.10
- @sap-ux/axios-extension 2.0.3 → 2.0.4
- @sap-ux/feature-toggle 1.0.2 → 1.0.3
- @sap-ux/adp-tooling 1.0.20 → 1.0.21
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/abap-deploy-config-inquirer 2.0.15 → 2.0.16
- @sap-ux/deploy-config-generator-shared 1.0.12 → 1.0.13
- @sap-ux/fiori-generator-shared 1.0.12 → 1.0.13
- @sap-ux/ui5-config 1.0.3 → 1.0.3

## 1.0.22

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/abap-deploy-config-writer 1.0.8 → 1.0.9
- @sap-ux/adp-tooling 1.0.19 → 1.0.20
- @sap-ux/axios-extension 2.0.3 → 2.0.3
- @sap-ux/fiori-generator-shared 1.0.11 → 1.0.12
- @sap-ux/abap-deploy-config-inquirer 2.0.14 → 2.0.15
- @sap-ux/deploy-config-generator-shared 1.0.11 → 1.0.12

## 1.0.21

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.18 → 1.0.19

## 1.0.20

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.17 → 1.0.18

## 1.0.19

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.13 → 2.0.14

## 1.0.18

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.16 → 1.0.17
- @sap-ux/abap-deploy-config-inquirer 2.0.12 → 2.0.13
- @sap-ux/deploy-config-generator-shared 1.0.11 → 1.0.11

## 1.0.17

_Released: 2026-06-16T21:19:36Z_

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.11 → 2.0.12

## 1.0.16

_Released: 2026-06-14T10:40:09Z_

### Patch Changes

- Updated dependencies [adae40d]
    - @sap-ux/adp-tooling@1.0.16

## 1.0.15

_Released: 2026-06-12T10:49:08Z_

### Patch Changes

- Updated dependencies [6e4a71a]
    - @sap-ux/adp-tooling@1.0.15

## 1.0.14

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- Updated dependencies [41b3908]
    - @sap-ux/feature-toggle@1.0.2
    - @sap-ux/axios-extension@2.0.3
    - @sap-ux/abap-deploy-config-inquirer@2.0.11
    - @sap-ux/adp-tooling@1.0.14
    - @sap-ux/deploy-config-generator-shared@1.0.11
    - @sap-ux/fiori-generator-shared@1.0.11
    - @sap-ux/abap-deploy-config-writer@1.0.8

## 1.0.13

_Released: 2026-06-11T13:37:16Z_

### Patch Changes

- Updated dependencies [e66a8a9]
    - @sap-ux/adp-tooling@1.0.13

## 1.0.12

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@1.0.10
- @sap-ux/abap-deploy-config-inquirer@2.0.10
- @sap-ux/deploy-config-generator-shared@1.0.10
- @sap-ux/adp-tooling@1.0.12

## 1.0.11

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- Updated dependencies [c8e8f7e]
    - @sap-ux/ui5-config@1.0.3
    - @sap-ux/abap-deploy-config-writer@1.0.7
    - @sap-ux/adp-tooling@1.0.11
    - @sap-ux/abap-deploy-config-inquirer@2.0.9
    - @sap-ux/project-access@2.1.2
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.9
    - @sap-ux/deploy-config-generator-shared@1.0.9

## 1.0.10

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/abap-deploy-config-inquirer@2.0.8
    - @sap-ux/adp-tooling@1.0.10
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/deploy-config-generator-shared@1.0.8
    - @sap-ux/fiori-generator-shared@1.0.8
    - @sap-ux/abap-deploy-config-writer@1.0.6

## 1.0.9

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- Updated dependencies [a328e14]
    - @sap-ux/fiori-generator-shared@1.0.7
    - @sap-ux/abap-deploy-config-inquirer@2.0.7
    - @sap-ux/deploy-config-generator-shared@1.0.7
    - @sap-ux/adp-tooling@1.0.9

## 1.0.8

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/abap-deploy-config-writer@1.0.5
    - @sap-ux/adp-tooling@1.0.8
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/fiori-generator-shared@1.0.6
    - @sap-ux/abap-deploy-config-inquirer@2.0.6
    - @sap-ux/deploy-config-generator-shared@1.0.6

## 1.0.7

_Released: 2026-06-04T12:10:05Z_

### Patch Changes

- Updated dependencies [fb84c0e]
    - @sap-ux/adp-tooling@1.0.7

## 1.0.6

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- Updated dependencies [b326a9a]
    - @sap-ux/project-access@2.1.0
    - @sap-ux/abap-deploy-config-writer@1.0.4
    - @sap-ux/adp-tooling@1.0.6
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/fiori-generator-shared@1.0.5
    - @sap-ux/abap-deploy-config-inquirer@2.0.5
    - @sap-ux/deploy-config-generator-shared@1.0.5

## 1.0.5

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/deploy-config-generator-shared@1.0.4
    - @sap-ux/abap-deploy-config-inquirer@2.0.4
    - @sap-ux/abap-deploy-config-writer@1.0.3
    - @sap-ux/fiori-generator-shared@1.0.4
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/feature-toggle@1.0.1
    - @sap-ux/project-access@2.0.3
    - @sap-ux/adp-tooling@1.0.5
    - @sap-ux/ui5-config@1.0.2
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/logger@1.0.1

## 1.0.4

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- Updated dependencies [9580241]
    - @sap-ux/ui5-config@1.0.1
    - @sap-ux/abap-deploy-config-inquirer@2.0.3
    - @sap-ux/abap-deploy-config-writer@1.0.2
    - @sap-ux/adp-tooling@1.0.4
    - @sap-ux/project-access@2.0.2
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/fiori-generator-shared@1.0.3
    - @sap-ux/deploy-config-generator-shared@1.0.3

## 1.0.3

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@2.0.2
- @sap-ux/adp-tooling@1.0.3
- @sap-ux/deploy-config-generator-shared@1.0.2
- @sap-ux/fiori-generator-shared@1.0.2

## 1.0.2

_Released: 2026-06-02T08:56:31Z_

### Patch Changes

- Updated dependencies [a8e4cf0]
    - @sap-ux/adp-tooling@1.0.2

## 1.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/abap-deploy-config-writer@1.0.1
    - @sap-ux/adp-tooling@1.0.1
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/fiori-generator-shared@1.0.1
    - @sap-ux/abap-deploy-config-inquirer@2.0.1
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
    - @sap-ux/deploy-config-generator-shared@1.0.0
    - @sap-ux/abap-deploy-config-inquirer@2.0.0
    - @sap-ux/abap-deploy-config-writer@1.0.0
    - @sap-ux/fiori-generator-shared@1.0.0
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/feature-toggle@1.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/adp-tooling@1.0.0
    - @sap-ux/ui5-config@1.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/logger@1.0.0

## 0.4.11

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.9.7
- @sap-ux/adp-tooling@0.19.11
- @sap-ux/deploy-config-generator-shared@0.2.6

## 0.4.10

_Released: 2026-05-29T06:59:27Z_

### Patch Changes

- Updated dependencies [9a980a9]
    - @sap-ux/adp-tooling@0.19.10

## 0.4.9

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.9.6
- @sap-ux/adp-tooling@0.19.9
- @sap-ux/deploy-config-generator-shared@0.2.6
- @sap-ux/fiori-generator-shared@0.15.6

## 0.4.8

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.9.5
- @sap-ux/adp-tooling@0.19.8
- @sap-ux/deploy-config-generator-shared@0.2.5
- @sap-ux/fiori-generator-shared@0.15.5
- @sap-ux/ui5-config@0.31.1
- @sap-ux/abap-deploy-config-writer@0.4.4

## 0.4.7

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/axios-extension@1.26.1
    - @sap-ux/adp-tooling@0.19.7
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/abap-deploy-config-inquirer@1.9.4
    - @sap-ux/deploy-config-generator-shared@0.2.4
    - @sap-ux/fiori-generator-shared@0.15.4
    - @sap-ux/abap-deploy-config-writer@0.4.3

## 0.4.6

_Released: 2026-05-22T13:30:05Z_

### Patch Changes

- Updated dependencies [758b0d4]
    - @sap-ux/adp-tooling@0.19.6

## 0.4.5

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- Updated dependencies [9752c40]
    - @sap-ux/ui5-config@0.31.1
    - @sap-ux/abap-deploy-config-inquirer@1.9.3
    - @sap-ux/abap-deploy-config-writer@0.4.2
    - @sap-ux/adp-tooling@0.19.5
    - @sap-ux/project-access@1.38.1
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/fiori-generator-shared@0.15.3
    - @sap-ux/deploy-config-generator-shared@0.2.3

## 0.4.4

_Released: 2026-05-21T14:58:44Z_

### Patch Changes

- Updated dependencies [dab1aa2]
    - @sap-ux/adp-tooling@0.19.4

## 0.4.3

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- Updated dependencies [63e6846]
    - @sap-ux/project-access@1.38.0
    - @sap-ux/abap-deploy-config-writer@0.4.1
    - @sap-ux/adp-tooling@0.19.3
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/fiori-generator-shared@0.15.2
    - @sap-ux/abap-deploy-config-inquirer@1.9.2
    - @sap-ux/deploy-config-generator-shared@0.2.2

## 0.4.2

_Released: 2026-05-18T08:15:14Z_

### Patch Changes

- Updated dependencies [342c544]
    - @sap-ux/adp-tooling@0.19.2

## 0.4.1

_Released: 2026-05-15T13:12:06Z_

### Patch Changes

- 2c76f8f: chore: upgrade @sap-devx/yeoman-ui-types 1.23.0 → 1.25.0
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
    - @sap-ux/fiori-generator-shared@0.15.1
    - @sap-ux/abap-deploy-config-inquirer@1.9.1
    - @sap-ux/adp-tooling@0.19.1
    - @sap-ux/deploy-config-generator-shared@0.2.1

## 0.4.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/abap-deploy-config-inquirer@1.9.0
    - @sap-ux/abap-deploy-config-writer@0.4.0
    - @sap-ux/adp-tooling@0.19.0
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/deploy-config-generator-shared@0.2.0
    - @sap-ux/feature-toggle@0.4.0
    - @sap-ux/fiori-generator-shared@0.15.0
    - @sap-ux/logger@0.9.0
    - @sap-ux/project-access@1.37.0
    - @sap-ux/ui5-config@0.31.0

## 0.3.37

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.134
- @sap-ux/abap-deploy-config-inquirer@1.8.23
- @sap-ux/deploy-config-generator-shared@0.1.127

## 0.3.36

_Released: 2026-05-14T14:16:50Z_

### Patch Changes

- Updated dependencies [8c4185a]
    - @sap-ux/adp-tooling@0.18.133

## 0.3.35

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/abap-deploy-config-inquirer@1.8.22
    - @sap-ux/abap-deploy-config-writer@0.3.18
    - @sap-ux/adp-tooling@0.18.132
    - @sap-ux/axios-extension@1.25.37
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/deploy-config-generator-shared@0.1.127
    - @sap-ux/feature-toggle@0.3.9
    - @sap-ux/fiori-generator-shared@0.14.2
    - @sap-ux/logger@0.8.6
    - @sap-ux/project-access@1.36.5
    - @sap-ux/ui5-config@0.30.5

## 0.3.34

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/axios-extension@1.25.36
    - @sap-ux/project-access@1.36.4
    - @sap-ux/abap-deploy-config-inquirer@1.8.21
    - @sap-ux/adp-tooling@0.18.131
    - @sap-ux/deploy-config-generator-shared@0.1.126
    - @sap-ux/fiori-generator-shared@0.14.1
    - @sap-ux/abap-deploy-config-writer@0.3.17

## 0.3.33

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- Updated dependencies [9360ea5]
    - @sap-ux/fiori-generator-shared@0.14.0
    - @sap-ux/abap-deploy-config-inquirer@1.8.20
    - @sap-ux/deploy-config-generator-shared@0.1.125
    - @sap-ux/adp-tooling@0.18.130

## 0.3.32

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
    - @sap-ux/adp-tooling@0.18.129
    - @sap-ux/axios-extension@1.25.35
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/ui5-config@0.30.4
    - @sap-ux/deploy-config-generator-shared@0.1.124
    - @sap-ux/fiori-generator-shared@0.13.105
    - @sap-ux/abap-deploy-config-inquirer@1.8.19
    - @sap-ux/abap-deploy-config-writer@0.3.16
    - @sap-ux/project-access@1.36.3

## 0.3.31

_Released: 2026-05-01T15:46:09Z_

### Patch Changes

- Updated dependencies [b2ffc7e]
    - @sap-ux/adp-tooling@0.18.128

## 0.3.30

_Released: 2026-04-30T19:47:20Z_

### Patch Changes

- Updated dependencies [fcaa70c]
    - @sap-ux/adp-tooling@0.18.127

## 0.3.29

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/axios-extension@1.25.34
    - @sap-ux/abap-deploy-config-inquirer@1.8.18
    - @sap-ux/abap-deploy-config-writer@0.3.15
    - @sap-ux/adp-tooling@0.18.126
    - @sap-ux/fiori-generator-shared@0.13.104
    - @sap-ux/deploy-config-generator-shared@0.1.123
    - @sap-ux/project-access@1.36.2

## 0.3.28

_Released: 2026-04-30T13:10:33Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.125

## 0.3.27

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
- Updated dependencies [3945459]
    - @sap-ux/axios-extension@1.25.33
    - @sap-ux/project-access@1.36.1
    - @sap-ux/abap-deploy-config-inquirer@1.8.17
    - @sap-ux/adp-tooling@0.18.124
    - @sap-ux/deploy-config-generator-shared@0.1.122
    - @sap-ux/fiori-generator-shared@0.13.103
    - @sap-ux/abap-deploy-config-writer@0.3.14

## 0.3.26

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/project-access@1.36.0
    - @sap-ux/abap-deploy-config-writer@0.3.13
    - @sap-ux/adp-tooling@0.18.123
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.102
    - @sap-ux/abap-deploy-config-inquirer@1.8.16
    - @sap-ux/deploy-config-generator-shared@0.1.121

## 0.3.25

_Released: 2026-04-27T07:30:24Z_

### Patch Changes

- Updated dependencies [10847a1]
    - @sap-ux/adp-tooling@0.18.122

## 0.3.24

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- Updated dependencies [03d3ea1]
    - @sap-ux/project-access@1.35.21
    - @sap-ux/abap-deploy-config-writer@0.3.12
    - @sap-ux/adp-tooling@0.18.121
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.101
    - @sap-ux/abap-deploy-config-inquirer@1.8.15
    - @sap-ux/deploy-config-generator-shared@0.1.120

## 0.3.23

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.100
    - @sap-ux/abap-deploy-config-inquirer@1.8.14
    - @sap-ux/adp-tooling@0.18.120
    - @sap-ux/deploy-config-generator-shared@0.1.119
    - @sap-ux/abap-deploy-config-writer@0.3.11

## 0.3.22

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.119
- @sap-ux/abap-deploy-config-inquirer@1.8.13
- @sap-ux/deploy-config-generator-shared@0.1.118

## 0.3.21

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- Updated dependencies [67d1f8b]
    - @sap-ux/adp-tooling@0.18.118
    - @sap-ux/fiori-generator-shared@0.13.99
    - @sap-ux/abap-deploy-config-inquirer@1.8.12
    - @sap-ux/deploy-config-generator-shared@0.1.118

## 0.3.20

_Released: 2026-04-15T08:11:32Z_

### Patch Changes

- Updated dependencies [8fb08a2]
    - @sap-ux/adp-tooling@0.18.117

## 0.3.19

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/abap-deploy-config-inquirer@1.8.11
    - @sap-ux/adp-tooling@0.18.116
    - @sap-ux/axios-extension@1.25.31
    - @sap-ux/deploy-config-generator-shared@0.1.117
    - @sap-ux/fiori-generator-shared@0.13.98
    - @sap-ux/abap-deploy-config-writer@0.3.10

## 0.3.18

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/adp-tooling@0.18.115
    - @sap-ux/axios-extension@1.25.30
    - @sap-ux/btp-utils@1.1.13
    - @sap-ux/ui5-config@0.30.3
    - @sap-ux/abap-deploy-config-inquirer@1.8.10
    - @sap-ux/deploy-config-generator-shared@0.1.116
    - @sap-ux/fiori-generator-shared@0.13.97
    - @sap-ux/abap-deploy-config-writer@0.3.9
    - @sap-ux/project-access@1.35.20

## 0.3.17

_Released: 2026-04-14T11:39:16Z_

### Patch Changes

- Updated dependencies [497317c]
    - @sap-ux/adp-tooling@0.18.114

## 0.3.16

_Released: 2026-04-09T07:00:16Z_

### Patch Changes

- Updated dependencies [7a8613b]
    - @sap-ux/adp-tooling@0.18.113

## 0.3.15

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
- Updated dependencies [f1e4481]
    - @sap-ux/abap-deploy-config-writer@0.3.8
    - @sap-ux/axios-extension@1.25.29
    - @sap-ux/logger@0.8.5
    - @sap-ux/ui5-config@0.30.2
    - @sap-ux/abap-deploy-config-inquirer@1.8.9
    - @sap-ux/adp-tooling@0.18.112
    - @sap-ux/deploy-config-generator-shared@0.1.115
    - @sap-ux/fiori-generator-shared@0.13.96
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/project-access@1.35.19

## 0.3.14

_Released: 2026-04-07T11:09:34Z_

### Patch Changes

- Updated dependencies [1b10e9f]
    - @sap-ux/adp-tooling@0.18.111

## 0.3.13

_Released: 2026-04-01T14:51:40Z_

### Patch Changes

- Updated dependencies [6b74074]
    - @sap-ux/adp-tooling@0.18.110

## 0.3.12

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- Updated dependencies [3291f6c]
    - @sap-ux/project-access@1.35.18
    - @sap-ux/abap-deploy-config-writer@0.3.7
    - @sap-ux/adp-tooling@0.18.109
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/fiori-generator-shared@0.13.95
    - @sap-ux/abap-deploy-config-inquirer@1.8.8
    - @sap-ux/deploy-config-generator-shared@0.1.114

## 0.3.11

_Released: 2026-04-01T06:34:51Z_

### Patch Changes

- Updated dependencies [68b5523]
    - @sap-ux/adp-tooling@0.18.108

## 0.3.10

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(abap-deploy-config-sub-generator): upgrade @sap-devx/yeoman-ui-types 1.22.0 → 1.23.0 (runtime dep); upgrade devDependencies (jest 30, i18next 25, @types/yeoman-generator 5.2.14)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/abap-deploy-config-inquirer@1.8.7
    - @sap-ux/adp-tooling@0.18.107
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/deploy-config-generator-shared@0.1.113
    - @sap-ux/feature-toggle@0.3.8
    - @sap-ux/fiori-generator-shared@0.13.94
    - @sap-ux/logger@0.8.4
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/project-access@1.35.17
    - @sap-ux/ui5-config@0.30.1
    - @sap-ux/abap-deploy-config-writer@0.3.6

## 0.3.9

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.93
- @sap-ux/abap-deploy-config-inquirer@1.8.6
- @sap-ux/deploy-config-generator-shared@0.1.112
- @sap-ux/adp-tooling@0.18.106

## 0.3.8

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/abap-deploy-config-inquirer@1.8.5
    - @sap-ux/adp-tooling@0.18.105
    - @sap-ux/axios-extension@1.25.27
    - @sap-ux/deploy-config-generator-shared@0.1.111
    - @sap-ux/fiori-generator-shared@0.13.92
    - @sap-ux/abap-deploy-config-writer@0.3.5

## 0.3.7

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- Updated dependencies [b66e827]
    - @sap-ux/project-access@1.35.17
    - @sap-ux/abap-deploy-config-writer@0.3.4
    - @sap-ux/adp-tooling@0.18.104
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/fiori-generator-shared@0.13.91
    - @sap-ux/abap-deploy-config-inquirer@1.8.4
    - @sap-ux/deploy-config-generator-shared@0.1.110

## 0.3.6

_Released: 2026-03-26T16:48:32Z_

### Patch Changes

- Updated dependencies [96a689b]
    - @sap-ux/adp-tooling@0.18.103

## 0.3.5

_Released: 2026-03-26T15:15:10Z_

### Patch Changes

- Updated dependencies [3dcd3f7]
    - @sap-ux/adp-tooling@0.18.102

## 0.3.4

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(abap-deploy-config-sub-generator): upgrade i18next 25.8.18 → 25.8.20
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
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/deploy-config-generator-shared@0.1.109
    - @sap-ux/fiori-generator-shared@0.13.90
    - @sap-ux/logger@0.8.3
    - @sap-ux/project-access@1.35.16
    - @sap-ux/ui5-config@0.30.1

## 0.3.3

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- Updated dependencies [f384ace]
    - @sap-ux/project-access@1.35.15
    - @sap-ux/abap-deploy-config-writer@0.3.2
    - @sap-ux/adp-tooling@0.18.100
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/fiori-generator-shared@0.13.89
    - @sap-ux/abap-deploy-config-inquirer@1.8.2
    - @sap-ux/deploy-config-generator-shared@0.1.108

## 0.3.2

_Released: 2026-03-23T18:25:40Z_

### Patch Changes

- Updated dependencies [c0e05ab]
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/abap-deploy-config-inquirer@1.8.1
    - @sap-ux/adp-tooling@0.18.99
    - @sap-ux/deploy-config-generator-shared@0.1.107
    - @sap-ux/fiori-generator-shared@0.13.88
    - @sap-ux/abap-deploy-config-writer@0.3.1

## 0.3.1

_Released: 2026-03-23T10:51:10Z_

### Patch Changes

- Updated dependencies [2cd2544]
    - @sap-ux/adp-tooling@0.18.98

## 0.3.0

_Released: 2026-03-20T16:07:49Z_

### Minor Changes

- 25e5177: support full service url systems in the application generator and generated apps for preview and deployment

### Patch Changes

- Updated dependencies [25e5177]
    - @sap-ux/abap-deploy-config-inquirer@1.8.0
    - @sap-ux/abap-deploy-config-writer@0.3.0
    - @sap-ux/ui5-config@0.30.0
    - @sap-ux/adp-tooling@0.18.97
    - @sap-ux/project-access@1.35.14
    - @sap-ux/deploy-config-generator-shared@0.1.107
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/fiori-generator-shared@0.13.88

## 0.2.33

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- Updated dependencies [ae6758f]
    - @sap-ux/fiori-generator-shared@0.13.87
    - @sap-ux/abap-deploy-config-inquirer@1.7.23
    - @sap-ux/deploy-config-generator-shared@0.1.106
    - @sap-ux/adp-tooling@0.18.96

## 0.2.32

_Released: 2026-03-18T15:22:00Z_

### Patch Changes

- Updated dependencies [4f86250]
    - @sap-ux/adp-tooling@0.18.95

## 0.2.31

_Released: 2026-03-17T08:35:25Z_

### Patch Changes

- Updated dependencies [3626b55]
    - @sap-ux/adp-tooling@0.18.94

## 0.2.30

_Released: 2026-03-17T07:55:04Z_

### Patch Changes

- Updated dependencies [a854433]
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/adp-tooling@0.18.93
    - @sap-ux/abap-deploy-config-inquirer@1.7.22
    - @sap-ux/deploy-config-generator-shared@0.1.105
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/abap-deploy-config-writer@0.2.93

## 0.2.29

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/adp-tooling@0.18.92
    - @sap-ux/axios-extension@1.25.23
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/abap-deploy-config-inquirer@1.7.21
    - @sap-ux/deploy-config-generator-shared@0.1.105
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/abap-deploy-config-writer@0.2.92
    - @sap-ux/ui5-config@0.29.21

## 0.2.28

_Released: 2026-03-13T07:45:50Z_

### Patch Changes

- Updated dependencies [53af342]
    - @sap-ux/adp-tooling@0.18.91

## 0.2.27

_Released: 2026-03-10T13:28:49Z_

### Patch Changes

- Updated dependencies [05f3f4c]
    - @sap-ux/adp-tooling@0.18.90

## 0.2.26

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.89
- @sap-ux/abap-deploy-config-inquirer@1.7.20
- @sap-ux/deploy-config-generator-shared@0.1.104

## 0.2.25

_Released: 2026-03-06T10:26:32Z_

### Patch Changes

- Updated dependencies [f14a3d1]
    - @sap-ux/adp-tooling@0.18.88

## 0.2.24

_Released: 2026-03-05T23:21:37Z_

### Patch Changes

- Updated dependencies [2d21925]
    - @sap-ux/axios-extension@1.25.22
    - @sap-ux/abap-deploy-config-inquirer@1.7.19
    - @sap-ux/adp-tooling@0.18.87
    - @sap-ux/deploy-config-generator-shared@0.1.104
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/abap-deploy-config-writer@0.2.91

## 0.2.23

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- Updated dependencies [d834713]
    - @sap-ux/project-access@1.35.13
    - @sap-ux/abap-deploy-config-writer@0.2.90
    - @sap-ux/adp-tooling@0.18.86
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/abap-deploy-config-inquirer@1.7.18
    - @sap-ux/deploy-config-generator-shared@0.1.104

## 0.2.22

_Released: 2026-03-05T15:09:36Z_

### Patch Changes

- Updated dependencies [5d458c7]
    - @sap-ux/adp-tooling@0.18.85

## 0.2.21

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- Updated dependencies [7c06ef0]
- Updated dependencies [83ca0e9]
- Updated dependencies [fdd57de]
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/project-access@1.35.12
    - @sap-ux/adp-tooling@0.18.84
    - @sap-ux/fiori-generator-shared@0.13.84
    - @sap-ux/ui5-config@0.29.21
    - @sap-ux/abap-deploy-config-inquirer@1.7.17
    - @sap-ux/deploy-config-generator-shared@0.1.103
    - @sap-ux/abap-deploy-config-writer@0.2.89

## 0.2.20

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- Updated dependencies [5aff25c]
    - @sap-ux/abap-deploy-config-writer@0.2.88
    - @sap-ux/adp-tooling@0.18.83
    - @sap-ux/abap-deploy-config-inquirer@1.7.16
    - @sap-ux/deploy-config-generator-shared@0.1.102

## 0.2.19

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- f5f9a78: fix(deps): update dependency @sap-devx/yeoman-ui-types to v1.22.0
- Updated dependencies [f5f9a78]
- Updated dependencies [ac58145]
- Updated dependencies [45d4797]
    - @sap-ux/abap-deploy-config-inquirer@1.7.15
    - @sap-ux/adp-tooling@0.18.82
    - @sap-ux/deploy-config-generator-shared@0.1.102
    - @sap-ux/abap-deploy-config-writer@0.2.87
    - @sap-ux/logger@0.8.2
    - @sap-ux/axios-extension@1.25.20
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/fiori-generator-shared@0.13.83
    - @sap-ux/project-access@1.35.11
    - @sap-ux/ui5-config@0.29.20

## 0.2.18

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- Updated dependencies [96e9b9e]
    - @sap-ux/axios-extension@1.25.19
    - @sap-ux/abap-deploy-config-inquirer@1.7.14
    - @sap-ux/adp-tooling@0.18.81
    - @sap-ux/deploy-config-generator-shared@0.1.101
    - @sap-ux/fiori-generator-shared@0.13.82
    - @sap-ux/abap-deploy-config-writer@0.2.86

## 0.2.17

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- Updated dependencies [c09b843]
    - @sap-ux/abap-deploy-config-inquirer@1.7.13
    - @sap-ux/adp-tooling@0.18.80
    - @sap-ux/ui5-config@0.29.20
    - @sap-ux/abap-deploy-config-writer@0.2.85
    - @sap-ux/project-access@1.35.11
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/fiori-generator-shared@0.13.82
    - @sap-ux/deploy-config-generator-shared@0.1.101

## 0.2.16

_Released: 2026-03-04T11:03:29Z_

### Patch Changes

- Updated dependencies [2d42592]
    - @sap-ux/adp-tooling@0.18.79

## 0.2.15

_Released: 2026-03-03T08:27:12Z_

### Patch Changes

- Updated dependencies [4af92b5]
    - @sap-ux/abap-deploy-config-inquirer@1.7.12
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/adp-tooling@0.18.78
    - @sap-ux/deploy-config-generator-shared@0.1.100
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/abap-deploy-config-writer@0.2.84

## 0.2.14

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/axios-extension@1.25.17
    - @sap-ux/project-access@1.35.10
    - @sap-ux/adp-tooling@0.18.77
    - @sap-ux/abap-deploy-config-inquirer@1.7.11
    - @sap-ux/deploy-config-generator-shared@0.1.100
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/abap-deploy-config-writer@0.2.83

## 0.2.13

_Released: 2026-02-27T14:38:29Z_

### Patch Changes

- Updated dependencies [0e2d686]
    - @sap-ux/abap-deploy-config-inquirer@1.7.10

## 0.2.12

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/deploy-config-generator-shared@0.1.99
    - @sap-ux/abap-deploy-config-inquirer@1.7.9
    - @sap-ux/fiori-generator-shared@0.13.80
    - @sap-ux/adp-tooling@0.18.76
    - @sap-ux/ui5-config@0.29.19
    - @sap-ux/abap-deploy-config-writer@0.2.82

## 0.2.11

_Released: 2026-02-25T14:21:41Z_

### Patch Changes

- Updated dependencies [ed1399d]
    - @sap-ux/adp-tooling@0.18.75

## 0.2.10

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- Updated dependencies [c043712]
    - @sap-ux/adp-tooling@0.18.74
    - @sap-ux/axios-extension@1.25.16
    - @sap-ux/project-access@1.35.9
    - @sap-ux/abap-deploy-config-inquirer@1.7.8
    - @sap-ux/deploy-config-generator-shared@0.1.98
    - @sap-ux/fiori-generator-shared@0.13.79
    - @sap-ux/abap-deploy-config-writer@0.2.81

## 0.2.9

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- Updated dependencies [0ecc5f1]
    - @sap-ux/project-access@1.35.8
    - @sap-ux/abap-deploy-config-writer@0.2.80
    - @sap-ux/adp-tooling@0.18.73
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/fiori-generator-shared@0.13.78
    - @sap-ux/abap-deploy-config-inquirer@1.7.7
    - @sap-ux/deploy-config-generator-shared@0.1.97

## 0.2.8

_Released: 2026-02-23T15:13:48Z_

### Patch Changes

- Updated dependencies [ce9f074]
    - @sap-ux/adp-tooling@0.18.72

## 0.2.7

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- Updated dependencies [d92cd35]
    - @sap-ux/ui5-config@0.29.19
    - @sap-ux/abap-deploy-config-inquirer@1.7.6
    - @sap-ux/abap-deploy-config-writer@0.2.79
    - @sap-ux/adp-tooling@0.18.71
    - @sap-ux/project-access@1.35.7
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/fiori-generator-shared@0.13.77
    - @sap-ux/deploy-config-generator-shared@0.1.96

## 0.2.6

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- Updated dependencies [d588c26]
    - @sap-ux/adp-tooling@0.18.70
    - @sap-ux/feature-toggle@0.3.7
    - @sap-ux/abap-deploy-config-inquirer@1.7.5
    - @sap-ux/deploy-config-generator-shared@0.1.95
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/abap-deploy-config-writer@0.2.78
    - @sap-ux/fiori-generator-shared@0.13.76

## 0.2.5

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/abap-deploy-config-inquirer@1.7.4
    - @sap-ux/adp-tooling@0.18.69
    - @sap-ux/deploy-config-generator-shared@0.1.95
    - @sap-ux/fiori-generator-shared@0.13.76
    - @sap-ux/ui5-config@0.29.18
    - @sap-ux/abap-deploy-config-writer@0.2.77

## 0.2.4

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- Updated dependencies [c94cc8e]
- Updated dependencies [bb310dc]
- Updated dependencies [e5bc3ca]
    - @sap-ux/deploy-config-generator-shared@0.1.94
    - @sap-ux/fiori-generator-shared@0.13.75
    - @sap-ux/abap-deploy-config-writer@0.2.76
    - @sap-ux/project-access@1.35.6
    - @sap-ux/ui5-config@0.29.18
    - @sap-ux/abap-deploy-config-inquirer@1.7.3
    - @sap-ux/adp-tooling@0.18.68
    - @sap-ux/axios-extension@1.25.14

## 0.2.3

_Released: 2026-02-20T11:22:50Z_

### Patch Changes

- Updated dependencies [d1b13c4]
    - @sap-ux/adp-tooling@0.18.67

## 0.2.2

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/project-access@1.35.5
    - @sap-ux/adp-tooling@0.18.66
    - @sap-ux/abap-deploy-config-inquirer@1.7.2
    - @sap-ux/deploy-config-generator-shared@0.1.93
    - @sap-ux/fiori-generator-shared@0.13.74
    - @sap-ux/abap-deploy-config-writer@0.2.75

## 0.2.1

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/adp-tooling@0.18.65
    - @sap-ux/abap-deploy-config-inquirer@1.7.1
    - @sap-ux/axios-extension@1.25.13
    - @sap-ux/deploy-config-generator-shared@0.1.92
    - @sap-ux/fiori-generator-shared@0.13.73
    - @sap-ux/abap-deploy-config-writer@0.2.74

## 0.2.0

_Released: 2026-02-16T16:08:11Z_

### Minor Changes

- e7f58d7: (ADP) Introduce Private Cloud feature

### Patch Changes

- Updated dependencies [bda7356]
- Updated dependencies [e7f58d7]
    - @sap-ux/axios-extension@1.25.12
    - @sap-ux/abap-deploy-config-inquirer@1.7.0
    - @sap-ux/adp-tooling@0.18.64
    - @sap-ux/ui5-config@0.29.17
    - @sap-ux/deploy-config-generator-shared@0.1.91
    - @sap-ux/fiori-generator-shared@0.13.72
    - @sap-ux/abap-deploy-config-writer@0.2.73
    - @sap-ux/project-access@1.35.4

## 0.1.148

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.99
- @sap-ux/deploy-config-generator-shared@0.1.90
- @sap-ux/fiori-generator-shared@0.13.71
- @sap-ux/ui5-config@0.29.16
- @sap-ux/abap-deploy-config-writer@0.2.72

## 0.1.147

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- Updated dependencies [346f09c]
    - @sap-ux/project-access@1.35.3
    - @sap-ux/abap-deploy-config-writer@0.2.71
    - @sap-ux/fiori-generator-shared@0.13.70
    - @sap-ux/abap-deploy-config-inquirer@1.6.98
    - @sap-ux/deploy-config-generator-shared@0.1.89

## 0.1.146

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- Updated dependencies [d2b772d]
    - @sap-ux/project-access@1.35.2
    - @sap-ux/abap-deploy-config-writer@0.2.70
    - @sap-ux/fiori-generator-shared@0.13.69
    - @sap-ux/abap-deploy-config-inquirer@1.6.97
    - @sap-ux/deploy-config-generator-shared@0.1.88

## 0.1.145

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/abap-deploy-config-inquirer@1.6.96
    - @sap-ux/ui5-config@0.29.16
    - @sap-ux/btp-utils@1.1.8
    - @sap-ux/deploy-config-generator-shared@0.1.87
    - @sap-ux/fiori-generator-shared@0.13.68
    - @sap-ux/abap-deploy-config-writer@0.2.69
    - @sap-ux/project-access@1.35.1

## 0.1.144

_Released: 2026-02-10T08:40:44Z_

### Patch Changes

- Updated dependencies [ede6ae8]
    - @sap-ux/abap-deploy-config-inquirer@1.6.95

## 0.1.143

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.94
- @sap-ux/deploy-config-generator-shared@0.1.86

## 0.1.142

_Released: 2026-02-09T11:21:43Z_

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/project-access@1.35.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.93
    - @sap-ux/deploy-config-generator-shared@0.1.86
    - @sap-ux/abap-deploy-config-writer@0.2.68
    - @sap-ux/fiori-generator-shared@0.13.67

## 0.1.141

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- Updated dependencies [467e6aa]
    - @sap-ux/project-access@1.34.7
    - @sap-ux/abap-deploy-config-writer@0.2.67
    - @sap-ux/fiori-generator-shared@0.13.66
    - @sap-ux/abap-deploy-config-inquirer@1.6.92
    - @sap-ux/deploy-config-generator-shared@0.1.85

## 0.1.140

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.91
- @sap-ux/deploy-config-generator-shared@0.1.84
- @sap-ux/fiori-generator-shared@0.13.65
- @sap-ux/ui5-config@0.29.15
- @sap-ux/abap-deploy-config-writer@0.2.66

## 0.1.139

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.90
- @sap-ux/deploy-config-generator-shared@0.1.83
- @sap-ux/fiori-generator-shared@0.13.64
- @sap-ux/ui5-config@0.29.15
- @sap-ux/abap-deploy-config-writer@0.2.65

## 0.1.138

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/abap-deploy-config-writer@0.2.64
    - @sap-ux/fiori-generator-shared@0.13.63
    - @sap-ux/project-access@1.34.6
    - @sap-ux/ui5-config@0.29.15
    - @sap-ux/abap-deploy-config-inquirer@1.6.89
    - @sap-ux/deploy-config-generator-shared@0.1.82

## 0.1.137

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- Updated dependencies [9f11dd2]
    - @sap-ux/feature-toggle@0.3.6
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/abap-deploy-config-inquirer@1.6.88
    - @sap-ux/deploy-config-generator-shared@0.1.81
    - @sap-ux/abap-deploy-config-writer@0.2.63
    - @sap-ux/fiori-generator-shared@0.13.62

## 0.1.136

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/project-access@1.34.5
    - @sap-ux/abap-deploy-config-inquirer@1.6.87
    - @sap-ux/deploy-config-generator-shared@0.1.80
    - @sap-ux/fiori-generator-shared@0.13.61
    - @sap-ux/abap-deploy-config-writer@0.2.62

## 0.1.135

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/abap-deploy-config-writer@0.2.61
    - @sap-ux/logger@0.8.1
    - @sap-ux/ui5-config@0.29.14
    - @sap-ux/abap-deploy-config-inquirer@1.6.86
    - @sap-ux/deploy-config-generator-shared@0.1.79
    - @sap-ux/fiori-generator-shared@0.13.60
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/project-access@1.34.4

## 0.1.134

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- Updated dependencies [6d71400]
    - @sap-ux/project-access@1.34.3
    - @sap-ux/abap-deploy-config-writer@0.2.60
    - @sap-ux/fiori-generator-shared@0.13.59
    - @sap-ux/abap-deploy-config-inquirer@1.6.85
    - @sap-ux/deploy-config-generator-shared@0.1.78

## 0.1.133

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.84
- @sap-ux/deploy-config-generator-shared@0.1.77
- @sap-ux/fiori-generator-shared@0.13.58
- @sap-ux/ui5-config@0.29.13
- @sap-ux/abap-deploy-config-writer@0.2.59

## 0.1.132

_Released: 2026-01-26T09:14:13Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.83
- @sap-ux/deploy-config-generator-shared@0.1.76
- @sap-ux/fiori-generator-shared@0.13.57
- @sap-ux/abap-deploy-config-writer@0.2.58

## 0.1.131

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.57
- @sap-ux/abap-deploy-config-inquirer@1.6.82
- @sap-ux/deploy-config-generator-shared@0.1.76

## 0.1.130

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- d11943d: fix(deps): update dependency i18next to v25.8.0
- Updated dependencies [d11943d]
    - @sap-ux/abap-deploy-config-inquirer@1.6.81
    - @sap-ux/deploy-config-generator-shared@0.1.75
    - @sap-ux/fiori-generator-shared@0.13.56

## 0.1.129

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.80
- @sap-ux/deploy-config-generator-shared@0.1.74
- @sap-ux/fiori-generator-shared@0.13.55
- @sap-ux/ui5-config@0.29.13
- @sap-ux/abap-deploy-config-writer@0.2.57

## 0.1.128

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.79
- @sap-ux/deploy-config-generator-shared@0.1.73

## 0.1.127

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- Updated dependencies [be67fc4]
- Updated dependencies [be67fc4]
    - @sap-ux/ui5-config@0.29.13
    - @sap-ux/project-access@1.34.2
    - @sap-ux/abap-deploy-config-inquirer@1.6.78
    - @sap-ux/abap-deploy-config-writer@0.2.56
    - @sap-ux/fiori-generator-shared@0.13.54
    - @sap-ux/deploy-config-generator-shared@0.1.73

## 0.1.126

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.77
- @sap-ux/deploy-config-generator-shared@0.1.72
- @sap-ux/fiori-generator-shared@0.13.53
- @sap-ux/ui5-config@0.29.12
- @sap-ux/abap-deploy-config-writer@0.2.55

## 0.1.125

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- Updated dependencies [55ac9f0]
    - @sap-ux/project-access@1.34.1
    - @sap-ux/abap-deploy-config-writer@0.2.54
    - @sap-ux/fiori-generator-shared@0.13.52
    - @sap-ux/abap-deploy-config-inquirer@1.6.76
    - @sap-ux/deploy-config-generator-shared@0.1.71

## 0.1.124

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- Updated dependencies [b132944]
    - @sap-ux/project-access@1.34.0
    - @sap-ux/abap-deploy-config-writer@0.2.53
    - @sap-ux/fiori-generator-shared@0.13.51
    - @sap-ux/abap-deploy-config-inquirer@1.6.75
    - @sap-ux/deploy-config-generator-shared@0.1.70

## 0.1.123

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- Updated dependencies [f13d1c2]
    - @sap-ux/project-access@1.33.2
    - @sap-ux/abap-deploy-config-writer@0.2.52
    - @sap-ux/fiori-generator-shared@0.13.50
    - @sap-ux/abap-deploy-config-inquirer@1.6.74
    - @sap-ux/deploy-config-generator-shared@0.1.69

## 0.1.122

_Released: 2026-01-12T09:10:27Z_

### Patch Changes

- Updated dependencies [234dc8b]
    - @sap-ux/abap-deploy-config-inquirer@1.6.73

## 0.1.121

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/project-access@1.33.1
    - @sap-ux/abap-deploy-config-inquirer@1.6.72
    - @sap-ux/deploy-config-generator-shared@0.1.68
    - @sap-ux/fiori-generator-shared@0.13.49
    - @sap-ux/abap-deploy-config-writer@0.2.51

## 0.1.120

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.71
- @sap-ux/deploy-config-generator-shared@0.1.67
- @sap-ux/fiori-generator-shared@0.13.48
- @sap-ux/abap-deploy-config-writer@0.2.50

## 0.1.119

_Released: 2026-01-07T16:03:58Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.70
- @sap-ux/deploy-config-generator-shared@0.1.67
- @sap-ux/fiori-generator-shared@0.13.48
- @sap-ux/abap-deploy-config-writer@0.2.49

## 0.1.118

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.69
- @sap-ux/deploy-config-generator-shared@0.1.67

## 0.1.117

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- Updated dependencies [03598eb]
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/abap-deploy-config-inquirer@1.6.68
    - @sap-ux/deploy-config-generator-shared@0.1.67

## 0.1.116

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- 62bb798: set conflicter option
- Updated dependencies [62bb798]
    - @sap-ux/fiori-generator-shared@0.13.47
    - @sap-ux/abap-deploy-config-inquirer@1.6.67
    - @sap-ux/deploy-config-generator-shared@0.1.66

## 0.1.115

_Released: 2025-12-22T17:36:43Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.66
- @sap-ux/deploy-config-generator-shared@0.1.65
- @sap-ux/fiori-generator-shared@0.13.46
- @sap-ux/abap-deploy-config-writer@0.2.48

## 0.1.114

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0
    - @sap-ux/project-access@1.33.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.65
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/abap-deploy-config-writer@0.2.47
    - @sap-ux/deploy-config-generator-shared@0.1.65
    - @sap-ux/ui5-config@0.29.12

## 0.1.113

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/abap-deploy-config-inquirer@1.6.64
    - @sap-ux/abap-deploy-config-writer@0.2.46
    - @sap-ux/project-access@1.32.17
    - @sap-ux/ui5-config@0.29.12
    - @sap-ux/logger@0.7.3
    - @sap-ux/deploy-config-generator-shared@0.1.64
    - @sap-ux/fiori-generator-shared@0.13.45
    - @sap-ux/btp-utils@1.1.6

## 0.1.112

_Released: 2025-12-18T13:13:52Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.63
- @sap-ux/deploy-config-generator-shared@0.1.63

## 0.1.111

_Released: 2025-12-18T08:56:52Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.62
- @sap-ux/deploy-config-generator-shared@0.1.63
- @sap-ux/fiori-generator-shared@0.13.44
- @sap-ux/abap-deploy-config-writer@0.2.45

## 0.1.110

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.61
- @sap-ux/deploy-config-generator-shared@0.1.63
- @sap-ux/fiori-generator-shared@0.13.44
- @sap-ux/ui5-config@0.29.11
- @sap-ux/abap-deploy-config-writer@0.2.44

## 0.1.109

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/deploy-config-generator-shared@0.1.62
    - @sap-ux/abap-deploy-config-inquirer@1.6.60
    - @sap-ux/abap-deploy-config-writer@0.2.43
    - @sap-ux/fiori-generator-shared@0.13.43
    - @sap-ux/feature-toggle@0.3.5
    - @sap-ux/project-access@1.32.16
    - @sap-ux/ui5-config@0.29.11
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/logger@0.7.2

## 0.1.108

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- Updated dependencies [7217d7d]
    - @sap-ux/project-access@1.32.15
    - @sap-ux/abap-deploy-config-writer@0.2.42
    - @sap-ux/fiori-generator-shared@0.13.42
    - @sap-ux/abap-deploy-config-inquirer@1.6.59
    - @sap-ux/deploy-config-generator-shared@0.1.61

## 0.1.107

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.58
- @sap-ux/deploy-config-generator-shared@0.1.60

## 0.1.106

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- Updated dependencies [4bdced0]
    - @sap-ux/project-access@1.32.14
    - @sap-ux/abap-deploy-config-writer@0.2.41
    - @sap-ux/fiori-generator-shared@0.13.41
    - @sap-ux/abap-deploy-config-inquirer@1.6.57
    - @sap-ux/deploy-config-generator-shared@0.1.60

## 0.1.105

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- Updated dependencies [985223a]
    - @sap-ux/project-access@1.32.13
    - @sap-ux/abap-deploy-config-writer@0.2.40
    - @sap-ux/fiori-generator-shared@0.13.40
    - @sap-ux/abap-deploy-config-inquirer@1.6.56
    - @sap-ux/deploy-config-generator-shared@0.1.59

## 0.1.104

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues
- Updated dependencies [037a430]
    - @sap-ux/abap-deploy-config-inquirer@1.6.55
    - @sap-ux/abap-deploy-config-writer@0.2.39
    - @sap-ux/deploy-config-generator-shared@0.1.58
    - @sap-ux/fiori-generator-shared@0.13.39
    - @sap-ux/ui5-config@0.29.10

## 0.1.103

_Released: 2025-12-08T11:51:00Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.54
- @sap-ux/deploy-config-generator-shared@0.1.57
- @sap-ux/fiori-generator-shared@0.13.38
- @sap-ux/abap-deploy-config-writer@0.2.38

## 0.1.102

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- Updated dependencies [d202c17]
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/abap-deploy-config-inquirer@1.6.53
    - @sap-ux/deploy-config-generator-shared@0.1.57

## 0.1.101

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- Updated dependencies [45fe64e]
    - @sap-ux/project-access@1.32.12
    - @sap-ux/abap-deploy-config-writer@0.2.37
    - @sap-ux/fiori-generator-shared@0.13.37
    - @sap-ux/abap-deploy-config-inquirer@1.6.52
    - @sap-ux/deploy-config-generator-shared@0.1.56

## 0.1.100

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- Updated dependencies [07725fe]
    - @sap-ux/project-access@1.32.11
    - @sap-ux/abap-deploy-config-writer@0.2.36
    - @sap-ux/fiori-generator-shared@0.13.36
    - @sap-ux/abap-deploy-config-inquirer@1.6.51
    - @sap-ux/deploy-config-generator-shared@0.1.55

## 0.1.99

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/ui5-config@0.29.10
    - @sap-ux/abap-deploy-config-inquirer@1.6.50
    - @sap-ux/deploy-config-generator-shared@0.1.54
    - @sap-ux/fiori-generator-shared@0.13.35
    - @sap-ux/abap-deploy-config-writer@0.2.35
    - @sap-ux/project-access@1.32.10

## 0.1.98

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.49
- @sap-ux/deploy-config-generator-shared@0.1.53

## 0.1.97

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.48
- @sap-ux/deploy-config-generator-shared@0.1.53

## 0.1.96

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- Updated dependencies [7c09c8e]
- Updated dependencies [1c13c9c]
    - @sap-ux/project-access@1.32.9
    - @sap-ux/abap-deploy-config-writer@0.2.34
    - @sap-ux/fiori-generator-shared@0.13.34
    - @sap-ux/abap-deploy-config-inquirer@1.6.47
    - @sap-ux/deploy-config-generator-shared@0.1.53

## 0.1.95

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.46
- @sap-ux/deploy-config-generator-shared@0.1.52

## 0.1.94

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.33
- @sap-ux/abap-deploy-config-inquirer@1.6.45
- @sap-ux/deploy-config-generator-shared@0.1.52

## 0.1.93

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/deploy-config-generator-shared@0.1.51
    - @sap-ux/abap-deploy-config-inquirer@1.6.44
    - @sap-ux/abap-deploy-config-writer@0.2.33
    - @sap-ux/fiori-generator-shared@0.13.32
    - @sap-ux/feature-toggle@0.3.4
    - @sap-ux/project-access@1.32.8
    - @sap-ux/ui5-config@0.29.9
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/logger@0.7.1

## 0.1.92

_Released: 2025-11-03T10:50:00Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.43
- @sap-ux/deploy-config-generator-shared@0.1.50

## 0.1.91

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.42
- @sap-ux/deploy-config-generator-shared@0.1.50
- @sap-ux/fiori-generator-shared@0.13.31
- @sap-ux/ui5-config@0.29.8
- @sap-ux/abap-deploy-config-writer@0.2.32

## 0.1.90

_Released: 2025-10-30T10:09:21Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.41
- @sap-ux/deploy-config-generator-shared@0.1.49
- @sap-ux/fiori-generator-shared@0.13.30
- @sap-ux/abap-deploy-config-writer@0.2.31

## 0.1.89

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.40
- @sap-ux/deploy-config-generator-shared@0.1.49
- @sap-ux/fiori-generator-shared@0.13.30
- @sap-ux/ui5-config@0.29.8
- @sap-ux/abap-deploy-config-writer@0.2.30

## 0.1.88

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.39
- @sap-ux/deploy-config-generator-shared@0.1.48
- @sap-ux/fiori-generator-shared@0.13.29
- @sap-ux/ui5-config@0.29.8
- @sap-ux/abap-deploy-config-writer@0.2.29

## 0.1.87

_Released: 2025-10-28T13:36:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.38
- @sap-ux/deploy-config-generator-shared@0.1.47
- @sap-ux/fiori-generator-shared@0.13.28
- @sap-ux/abap-deploy-config-writer@0.2.28

## 0.1.86

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- Updated dependencies [d895232]
    - @sap-ux/project-access@1.32.7
    - @sap-ux/abap-deploy-config-writer@0.2.27
    - @sap-ux/fiori-generator-shared@0.13.28
    - @sap-ux/abap-deploy-config-inquirer@1.6.37
    - @sap-ux/deploy-config-generator-shared@0.1.47

## 0.1.85

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- Updated dependencies [fa9580c]
    - @sap-ux/feature-toggle@0.3.3
    - @sap-ux/abap-deploy-config-inquirer@1.6.36
    - @sap-ux/deploy-config-generator-shared@0.1.46
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/abap-deploy-config-writer@0.2.26

## 0.1.84

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- Updated dependencies [ea0a942]
    - @sap-ux/project-access@1.32.6
    - @sap-ux/abap-deploy-config-writer@0.2.25
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/abap-deploy-config-inquirer@1.6.35
    - @sap-ux/deploy-config-generator-shared@0.1.46

## 0.1.83

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.34
- @sap-ux/deploy-config-generator-shared@0.1.45

## 0.1.82

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- Updated dependencies [c5d7915]
    - @sap-ux/project-access@1.32.5
    - @sap-ux/abap-deploy-config-writer@0.2.24
    - @sap-ux/fiori-generator-shared@0.13.26
    - @sap-ux/abap-deploy-config-inquirer@1.6.33
    - @sap-ux/deploy-config-generator-shared@0.1.45

## 0.1.81

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.32
- @sap-ux/deploy-config-generator-shared@0.1.44
- @sap-ux/fiori-generator-shared@0.13.25
- @sap-ux/ui5-config@0.29.8
- @sap-ux/abap-deploy-config-writer@0.2.23

## 0.1.80

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- Updated dependencies [d4dabbd]
    - @sap-ux/fiori-generator-shared@0.13.24
    - @sap-ux/abap-deploy-config-inquirer@1.6.31
    - @sap-ux/deploy-config-generator-shared@0.1.43

## 0.1.79

_Released: 2025-10-15T16:45:46Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.30
- @sap-ux/deploy-config-generator-shared@0.1.42

## 0.1.78

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- bacaf93: Connections to Abap cloud will always use re-entrance tickets instead of UAA/OAuth2
- Updated dependencies [bacaf93]
    - @sap-ux/abap-deploy-config-inquirer@1.6.29
    - @sap-ux/fiori-generator-shared@0.13.23
    - @sap-ux/feature-toggle@0.3.2
    - @sap-ux/deploy-config-generator-shared@0.1.42
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/abap-deploy-config-writer@0.2.22

## 0.1.77

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.28
- @sap-ux/deploy-config-generator-shared@0.1.41

## 0.1.76

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- Updated dependencies [9e94382]
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/abap-deploy-config-inquirer@1.6.27
    - @sap-ux/abap-deploy-config-writer@0.2.21
    - @sap-ux/project-access@1.32.4
    - @sap-ux/fiori-generator-shared@0.13.22
    - @sap-ux/deploy-config-generator-shared@0.1.41

## 0.1.75

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.26
- @sap-ux/deploy-config-generator-shared@0.1.40
- @sap-ux/fiori-generator-shared@0.13.21

## 0.1.74

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/abap-deploy-config-writer@0.2.20
    - @sap-ux/fiori-generator-shared@0.13.20
    - @sap-ux/project-access@1.32.3
    - @sap-ux/ui5-config@0.29.7
    - @sap-ux/btp-utils@1.1.4
    - @sap-ux/abap-deploy-config-inquirer@1.6.25
    - @sap-ux/deploy-config-generator-shared@0.1.39

## 0.1.73

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- Updated dependencies [d866995]
    - @sap-ux/ui5-config@0.29.6
    - @sap-ux/abap-deploy-config-inquirer@1.6.24
    - @sap-ux/abap-deploy-config-writer@0.2.19
    - @sap-ux/project-access@1.32.2
    - @sap-ux/fiori-generator-shared@0.13.19
    - @sap-ux/deploy-config-generator-shared@0.1.38

## 0.1.72

_Released: 2025-10-03T09:25:07Z_

### Patch Changes

- 4b0b8fb: fix: Missing build script for ADP onPremise projects leads to error during deployment
- Updated dependencies [4b0b8fb]
    - @sap-ux/abap-deploy-config-writer@0.2.18

## 0.1.71

_Released: 2025-10-01T12:59:50Z_

### Patch Changes

- 30cf923: fix: "lrep" property is not added when the deploy config is created from within the ADP Generator

## 0.1.70

_Released: 2025-09-26T12:52:39Z_

### Patch Changes

- Updated dependencies [fe5fd09]
    - @sap-ux/abap-deploy-config-inquirer@1.6.23

## 0.1.69

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/abap-deploy-config-inquirer@1.6.22
    - @sap-ux/deploy-config-generator-shared@0.1.37
    - @sap-ux/fiori-generator-shared@0.13.18
    - @sap-ux/abap-deploy-config-writer@0.2.17

## 0.1.68

_Released: 2025-09-23T12:40:54Z_

### Patch Changes

- Updated dependencies [bfdbaca]
    - @sap-ux/abap-deploy-config-inquirer@1.6.21

## 0.1.67

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/abap-deploy-config-inquirer@1.6.20
    - @sap-ux/ui5-config@0.29.5
    - @sap-ux/btp-utils@1.1.2
    - @sap-ux/deploy-config-generator-shared@0.1.36
    - @sap-ux/fiori-generator-shared@0.13.17
    - @sap-ux/abap-deploy-config-writer@0.2.16
    - @sap-ux/project-access@1.32.1

## 0.1.66

_Released: 2025-09-19T12:41:40Z_

### Patch Changes

- Updated dependencies [c15aa4f]
    - @sap-ux/abap-deploy-config-writer@0.2.15

## 0.1.65

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- Updated dependencies [f9b4afe]
    - @sap-ux/project-access@1.32.0
    - @sap-ux/abap-deploy-config-writer@0.2.14
    - @sap-ux/fiori-generator-shared@0.13.16
    - @sap-ux/abap-deploy-config-inquirer@1.6.19
    - @sap-ux/deploy-config-generator-shared@0.1.35

## 0.1.64

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- Updated dependencies [c385a76]
    - @sap-ux/project-access@1.31.0
    - @sap-ux/abap-deploy-config-writer@0.2.13
    - @sap-ux/fiori-generator-shared@0.13.15
    - @sap-ux/abap-deploy-config-inquirer@1.6.18
    - @sap-ux/deploy-config-generator-shared@0.1.34

## 0.1.63

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- 8ccc4da: fix: "Undeploy" does not work with the new ui5-deploy.yaml file for ADP
- Updated dependencies [8ccc4da]
    - @sap-ux/ui5-config@0.29.4
    - @sap-ux/abap-deploy-config-inquirer@1.6.17
    - @sap-ux/abap-deploy-config-writer@0.2.12
    - @sap-ux/project-access@1.30.14
    - @sap-ux/fiori-generator-shared@0.13.14
    - @sap-ux/deploy-config-generator-shared@0.1.33

## 0.1.62

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- Updated dependencies [3c094af]
    - @sap-ux/fiori-generator-shared@0.13.13
    - @sap-ux/abap-deploy-config-inquirer@1.6.16
    - @sap-ux/deploy-config-generator-shared@0.1.32

## 0.1.61

_Released: 2025-09-03T14:26:25Z_

### Patch Changes

- Updated dependencies [f46dd02]
    - @sap-ux/abap-deploy-config-inquirer@1.6.15

## 0.1.60

_Released: 2025-09-03T13:57:15Z_

### Patch Changes

- Updated dependencies [2aecea7]
    - @sap-ux/abap-deploy-config-inquirer@1.6.14

## 0.1.59

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- Updated dependencies [04d2103]
    - @sap-ux/feature-toggle@0.3.1
    - @sap-ux/abap-deploy-config-inquirer@1.6.13
    - @sap-ux/deploy-config-generator-shared@0.1.31
    - @sap-ux/fiori-generator-shared@0.13.12
    - @sap-ux/abap-deploy-config-writer@0.2.11

## 0.1.58

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.12
- @sap-ux/deploy-config-generator-shared@0.1.31
- @sap-ux/ui5-config@0.29.3
- @sap-ux/abap-deploy-config-writer@0.2.10
- @sap-ux/fiori-generator-shared@0.13.12

## 0.1.57

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/abap-deploy-config-inquirer@1.6.11
    - @sap-ux/ui5-config@0.29.3
    - @sap-ux/btp-utils@1.1.1
    - @sap-ux/deploy-config-generator-shared@0.1.30
    - @sap-ux/fiori-generator-shared@0.13.11
    - @sap-ux/abap-deploy-config-writer@0.2.9
    - @sap-ux/project-access@1.30.13

## 0.1.56

_Released: 2025-08-25T12:19:51Z_

### Patch Changes

- Updated dependencies [384bb40]
    - @sap-ux/abap-deploy-config-inquirer@1.6.10

## 0.1.55

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.9
- @sap-ux/deploy-config-generator-shared@0.1.29
- @sap-ux/ui5-config@0.29.2
- @sap-ux/abap-deploy-config-writer@0.2.8
- @sap-ux/fiori-generator-shared@0.13.10

## 0.1.54

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- 178dbea: sanitize ignoreCertError (singular) configration option to ignoreCertErrors (plural)
- Updated dependencies [178dbea]
    - @sap-ux/abap-deploy-config-inquirer@1.6.8
    - @sap-ux/ui5-config@0.29.2
    - @sap-ux/abap-deploy-config-writer@0.2.7
    - @sap-ux/project-access@1.30.12
    - @sap-ux/fiori-generator-shared@0.13.9
    - @sap-ux/deploy-config-generator-shared@0.1.28

## 0.1.53

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/project-access@1.30.11
- @sap-ux/abap-deploy-config-writer@0.2.6
- @sap-ux/fiori-generator-shared@0.13.8
- @sap-ux/abap-deploy-config-inquirer@1.6.7
- @sap-ux/deploy-config-generator-shared@0.1.27

## 0.1.52

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.6
- @sap-ux/deploy-config-generator-shared@0.1.26

## 0.1.51

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.7
- @sap-ux/abap-deploy-config-inquirer@1.6.5
- @sap-ux/deploy-config-generator-shared@0.1.26

## 0.1.50

_Released: 2025-08-01T13:45:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.4
- @sap-ux/deploy-config-generator-shared@0.1.25
- @sap-ux/fiori-generator-shared@0.13.6
- @sap-ux/abap-deploy-config-writer@0.2.5

## 0.1.49

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- Updated dependencies [43bc887]
    - @sap-ux/ui5-config@0.29.1
    - @sap-ux/abap-deploy-config-inquirer@1.6.3
    - @sap-ux/abap-deploy-config-writer@0.2.4
    - @sap-ux/project-access@1.30.10
    - @sap-ux/fiori-generator-shared@0.13.6
    - @sap-ux/deploy-config-generator-shared@0.1.25

## 0.1.48

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.2
- @sap-ux/deploy-config-generator-shared@0.1.24

## 0.1.47

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- @sap-ux/project-access@1.30.9
- @sap-ux/abap-deploy-config-writer@0.2.3
- @sap-ux/fiori-generator-shared@0.13.5
- @sap-ux/abap-deploy-config-inquirer@1.6.1
- @sap-ux/deploy-config-generator-shared@0.1.24

## 0.1.46

_Released: 2025-07-30T11:42:24Z_

### Patch Changes

- 6e2c5aa: fix overwrite prompt conflict
- Updated dependencies [6e2c5aa]
    - @sap-ux/abap-deploy-config-inquirer@1.6.0

## 0.1.45

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- Updated dependencies [4e0bd83]
    - @sap-ux/project-access@1.30.8
    - @sap-ux/abap-deploy-config-writer@0.2.2
    - @sap-ux/fiori-generator-shared@0.13.4
    - @sap-ux/abap-deploy-config-inquirer@1.5.2
    - @sap-ux/deploy-config-generator-shared@0.1.23

## 0.1.44

_Released: 2025-07-28T08:36:50Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.5.1
- @sap-ux/deploy-config-generator-shared@0.1.22
- @sap-ux/fiori-generator-shared@0.13.3
- @sap-ux/abap-deploy-config-writer@0.2.1

## 0.1.43

_Released: 2025-07-24T09:25:40Z_

### Patch Changes

- Updated dependencies [089b56f]
    - @sap-ux/abap-deploy-config-inquirer@1.5.0

## 0.1.42

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- Updated dependencies [ca44076]
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/abap-deploy-config-inquirer@1.4.38
    - @sap-ux/deploy-config-generator-shared@0.1.22

## 0.1.41

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.37
- @sap-ux/deploy-config-generator-shared@0.1.21

## 0.1.40

_Released: 2025-07-17T13:47:26Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.36
- @sap-ux/deploy-config-generator-shared@0.1.21

## 0.1.39

_Released: 2025-07-16T14:40:22Z_

### Patch Changes

- Updated dependencies [e53c1f8]
    - @sap-ux/abap-deploy-config-writer@0.2.0

## 0.1.38

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.35
- @sap-ux/deploy-config-generator-shared@0.1.20

## 0.1.37

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- Updated dependencies [d75db00]
    - @sap-ux/fiori-generator-shared@0.13.2
    - @sap-ux/abap-deploy-config-inquirer@1.4.34
    - @sap-ux/deploy-config-generator-shared@0.1.20

## 0.1.36

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- Updated dependencies [58cdce6]
    - @sap-ux/project-access@1.30.7
    - @sap-ux/abap-deploy-config-writer@0.1.17
    - @sap-ux/fiori-generator-shared@0.13.1
    - @sap-ux/abap-deploy-config-inquirer@1.4.33
    - @sap-ux/deploy-config-generator-shared@0.1.19

## 0.1.35

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- Updated dependencies [58abe82]
    - @sap-ux/fiori-generator-shared@0.13.0
    - @sap-ux/abap-deploy-config-inquirer@1.4.32
    - @sap-ux/deploy-config-generator-shared@0.1.18

## 0.1.34

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/deploy-config-generator-shared@0.1.17
    - @sap-ux/abap-deploy-config-inquirer@1.4.31
    - @sap-ux/fiori-generator-shared@0.12.16
    - @sap-ux/ui5-config@0.29.0
    - @sap-ux/abap-deploy-config-writer@0.1.16

## 0.1.33

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- Updated dependencies [c0fa1d1]
    - @sap-ux/ui5-config@0.29.0
    - @sap-ux/abap-deploy-config-inquirer@1.4.30
    - @sap-ux/abap-deploy-config-writer@0.1.15
    - @sap-ux/project-access@1.30.6
    - @sap-ux/fiori-generator-shared@0.12.15
    - @sap-ux/deploy-config-generator-shared@0.1.16

## 0.1.32

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- Updated dependencies [7a4543e]
    - @sap-ux/project-access@1.30.5
    - @sap-ux/abap-deploy-config-writer@0.1.14
    - @sap-ux/fiori-generator-shared@0.12.14
    - @sap-ux/abap-deploy-config-inquirer@1.4.29
    - @sap-ux/deploy-config-generator-shared@0.1.15

## 0.1.31

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
    - @sap-ux/deploy-config-generator-shared@0.1.14
    - @sap-ux/abap-deploy-config-inquirer@1.4.28
    - @sap-ux/fiori-generator-shared@0.12.13

## 0.1.30

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- Updated dependencies [f75b89d]
    - @sap-ux/project-access@1.30.4
    - @sap-ux/ui5-config@0.28.3
    - @sap-ux/abap-deploy-config-writer@0.1.13
    - @sap-ux/fiori-generator-shared@0.12.12
    - @sap-ux/abap-deploy-config-inquirer@1.4.27
    - @sap-ux/deploy-config-generator-shared@0.1.13

## 0.1.29

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.26
- @sap-ux/deploy-config-generator-shared@0.1.12
- @sap-ux/ui5-config@0.28.2
- @sap-ux/abap-deploy-config-writer@0.1.12
- @sap-ux/fiori-generator-shared@0.12.11

## 0.1.28

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- Updated dependencies [4fef16a]
    - @sap-ux/fiori-generator-shared@0.12.10
    - @sap-ux/abap-deploy-config-inquirer@1.4.25
    - @sap-ux/deploy-config-generator-shared@0.1.11

## 0.1.27

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.24
- @sap-ux/deploy-config-generator-shared@0.1.10
- @sap-ux/project-access@1.30.3
- @sap-ux/abap-deploy-config-writer@0.1.11
- @sap-ux/fiori-generator-shared@0.12.9

## 0.1.26

_Released: 2025-06-23T22:19:01Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.23
- @sap-ux/deploy-config-generator-shared@0.1.9
- @sap-ux/abap-deploy-config-writer@0.1.10

## 0.1.25

_Released: 2025-06-20T08:26:14Z_

### Patch Changes

- Updated dependencies [5a88606]
    - @sap-ux/abap-deploy-config-inquirer@1.4.22

## 0.1.24

_Released: 2025-06-19T10:31:56Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.21
- @sap-ux/deploy-config-generator-shared@0.1.9
- @sap-ux/abap-deploy-config-writer@0.1.9

## 0.1.23

_Released: 2025-06-19T04:44:24Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.20
- @sap-ux/deploy-config-generator-shared@0.1.9
- @sap-ux/abap-deploy-config-writer@0.1.8

## 0.1.22

_Released: 2025-06-18T14:50:19Z_

### Patch Changes

- Updated dependencies [3ea811a]
    - @sap-ux/abap-deploy-config-writer@0.1.7

## 0.1.21

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- Updated dependencies [163522f]
    - @sap-ux/fiori-generator-shared@0.12.8
    - @sap-ux/abap-deploy-config-inquirer@1.4.19
    - @sap-ux/deploy-config-generator-shared@0.1.9

## 0.1.20

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.18
- @sap-ux/deploy-config-generator-shared@0.1.8

## 0.1.19

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.17
- @sap-ux/deploy-config-generator-shared@0.1.8

## 0.1.18

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- Updated dependencies [bf752f3]
    - @sap-ux/abap-deploy-config-inquirer@1.4.16
    - @sap-ux/deploy-config-generator-shared@0.1.8

## 0.1.17

_Released: 2025-06-11T12:23:45Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.15
- @sap-ux/deploy-config-generator-shared@0.1.8
- @sap-ux/abap-deploy-config-writer@0.1.6

## 0.1.16

_Released: 2025-06-10T17:08:16Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.14
- @sap-ux/deploy-config-generator-shared@0.1.8
- @sap-ux/abap-deploy-config-writer@0.1.5

## 0.1.15

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- Updated dependencies [4e6c22e]
    - @sap-ux/fiori-generator-shared@0.12.7
    - @sap-ux/abap-deploy-config-inquirer@1.4.13
    - @sap-ux/deploy-config-generator-shared@0.1.8

## 0.1.14

_Released: 2025-06-09T13:13:13Z_

### Patch Changes

- 7132e18: add conflicter force prop for yui usage

## 0.1.13

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- Updated dependencies [d6943aa]
    - @sap-ux/abap-deploy-config-inquirer@1.4.12
    - @sap-ux/deploy-config-generator-shared@0.1.7

## 0.1.12

_Released: 2025-06-06T09:19:35Z_

### Patch Changes

- 3630ec9: fixs for abap headless

## 0.1.11

_Released: 2025-06-05T16:14:06Z_

### Patch Changes

- Updated dependencies [18c7e5d]
    - @sap-ux/abap-deploy-config-inquirer@1.4.11

## 0.1.10

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- Updated dependencies [95a816d]
    - @sap-ux/fiori-generator-shared@0.12.6
    - @sap-ux/abap-deploy-config-inquirer@1.4.10
    - @sap-ux/deploy-config-generator-shared@0.1.6

## 0.1.9

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- 15ec5c4: adds support for adding deployment config via headless generator
- Updated dependencies [15ec5c4]
    - @sap-ux/abap-deploy-config-inquirer@1.4.9
    - @sap-ux/fiori-generator-shared@0.12.5
    - @sap-ux/deploy-config-generator-shared@0.1.5

## 0.1.8

_Released: 2025-06-04T10:59:54Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.8
- @sap-ux/deploy-config-generator-shared@0.1.4
- @sap-ux/abap-deploy-config-writer@0.1.4

## 0.1.7

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- Updated dependencies [91726b0]
    - @sap-ux/fiori-generator-shared@0.12.4
    - @sap-ux/abap-deploy-config-inquirer@1.4.7
    - @sap-ux/deploy-config-generator-shared@0.1.4

## 0.1.6

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- Updated dependencies [61ea5c0]
    - @sap-ux/ui5-config@0.28.2
    - @sap-ux/abap-deploy-config-inquirer@1.4.6
    - @sap-ux/abap-deploy-config-writer@0.1.3
    - @sap-ux/project-access@1.30.2
    - @sap-ux/telemetry@0.6.3
    - @sap-ux/fiori-generator-shared@0.12.3
    - @sap-ux/deploy-config-generator-shared@0.1.3

## 0.1.5

_Released: 2025-05-28T07:35:56Z_

### Patch Changes

- 4c6b7a1: add package default to fiori gen settings
- Updated dependencies [4c6b7a1]
    - @sap-ux/abap-deploy-config-inquirer@1.4.5

## 0.1.4

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- Updated dependencies [ac55cca]
    - @sap-ux/fiori-generator-shared@0.12.2
    - @sap-ux/telemetry@0.6.2
    - @sap-ux/abap-deploy-config-inquirer@1.4.4
    - @sap-ux/deploy-config-generator-shared@0.1.2

## 0.1.3

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.3
- @sap-ux/deploy-config-generator-shared@0.1.1

## 0.1.2

_Released: 2025-05-23T13:35:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.2
- @sap-ux/deploy-config-generator-shared@0.1.1
- @sap-ux/abap-deploy-config-writer@0.1.2

## 0.1.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- Updated dependencies [5e0020b]
    - @sap-ux/ui5-config@0.28.1
    - @sap-ux/abap-deploy-config-inquirer@1.4.1
    - @sap-ux/abap-deploy-config-writer@0.1.1
    - @sap-ux/project-access@1.30.1
    - @sap-ux/telemetry@0.6.1
    - @sap-ux/deploy-config-generator-shared@0.1.1
    - @sap-ux/fiori-generator-shared@0.12.1

## 0.1.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/deploy-config-generator-shared@0.1.0
    - @sap-ux/abap-deploy-config-inquirer@1.4.0
    - @sap-ux/abap-deploy-config-writer@0.1.0
    - @sap-ux/fiori-generator-shared@0.12.0
    - @sap-ux/feature-toggle@0.3.0
    - @sap-ux/project-access@1.30.0
    - @sap-ux/ui5-config@0.28.0
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/telemetry@0.6.0
    - @sap-ux/logger@0.7.0

## 0.0.75

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- Updated dependencies [5585f0d]
    - @sap-ux/feature-toggle@0.2.4
    - @sap-ux/abap-deploy-config-inquirer@1.3.2
    - @sap-ux/deploy-config-generator-shared@0.0.47
    - @sap-ux/abap-deploy-config-writer@0.0.110

## 0.0.74

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- Updated dependencies [ea0e2c0]
    - @sap-ux/project-access@1.29.22
    - @sap-ux/abap-deploy-config-writer@0.0.109
    - @sap-ux/fiori-generator-shared@0.11.3
    - @sap-ux/telemetry@0.5.78
    - @sap-ux/abap-deploy-config-inquirer@1.3.1
    - @sap-ux/deploy-config-generator-shared@0.0.47

## 0.0.73

_Released: 2025-05-02T16:07:01Z_

### Patch Changes

- Updated dependencies [cb8ff79]
    - @sap-ux/abap-deploy-config-inquirer@1.3.0

## 0.0.72

_Released: 2025-05-02T10:00:21Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.51
- @sap-ux/deploy-config-generator-shared@0.0.46
- @sap-ux/abap-deploy-config-writer@0.0.108

## 0.0.71

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.50
- @sap-ux/deploy-config-generator-shared@0.0.46

## 0.0.70

_Released: 2025-04-30T09:58:47Z_

### Patch Changes

- 39cf280: apply validation for package format and starting prefix with flag
- Updated dependencies [39cf280]
    - @sap-ux/abap-deploy-config-inquirer@1.2.49

## 0.0.69

_Released: 2025-04-30T08:50:36Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.48
- @sap-ux/deploy-config-generator-shared@0.0.46
- @sap-ux/abap-deploy-config-writer@0.0.107

## 0.0.68

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.47
- @sap-ux/deploy-config-generator-shared@0.0.46

## 0.0.67

_Released: 2025-04-28T10:13:20Z_

### Patch Changes

- Updated dependencies [65e178f]
    - @sap-ux/deploy-config-generator-shared@0.0.46

## 0.0.66

_Released: 2025-04-28T08:38:04Z_

### Patch Changes

- Updated dependencies [55e7ebd]
    - @sap-ux/abap-deploy-config-inquirer@1.2.46

## 0.0.65

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- Updated dependencies [7590bc3]
    - @sap-ux/ui5-config@0.27.2
    - @sap-ux/abap-deploy-config-inquirer@1.2.45
    - @sap-ux/abap-deploy-config-writer@0.0.106
    - @sap-ux/project-access@1.29.21
    - @sap-ux/telemetry@0.5.77
    - @sap-ux/fiori-generator-shared@0.11.2
    - @sap-ux/deploy-config-generator-shared@0.0.45

## 0.0.64

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- Updated dependencies [294bbe3]
    - @sap-ux/project-access@1.29.20
    - @sap-ux/ui5-config@0.27.1
    - @sap-ux/abap-deploy-config-writer@0.0.105
    - @sap-ux/fiori-generator-shared@0.11.1
    - @sap-ux/telemetry@0.5.76
    - @sap-ux/abap-deploy-config-inquirer@1.2.44
    - @sap-ux/deploy-config-generator-shared@0.0.44

## 0.0.63

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/fiori-generator-shared@0.11.0
    - @sap-ux/ui5-config@0.27.0
    - @sap-ux/abap-deploy-config-inquirer@1.2.43
    - @sap-ux/deploy-config-generator-shared@0.0.43
    - @sap-ux/abap-deploy-config-writer@0.0.104
    - @sap-ux/project-access@1.29.19
    - @sap-ux/telemetry@0.5.75

## 0.0.62

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.42
- @sap-ux/deploy-config-generator-shared@0.0.42

## 0.0.61

_Released: 2025-04-15T14:18:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.41
- @sap-ux/deploy-config-generator-shared@0.0.42
- @sap-ux/abap-deploy-config-writer@0.0.103

## 0.0.60

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- Updated dependencies [9392ebd]
    - @sap-ux/telemetry@0.5.74
    - @sap-ux/fiori-generator-shared@0.10.2
    - @sap-ux/abap-deploy-config-inquirer@1.2.40
    - @sap-ux/deploy-config-generator-shared@0.0.42

## 0.0.59

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3
    - @sap-ux/abap-deploy-config-inquirer@1.2.39
    - @sap-ux/deploy-config-generator-shared@0.0.41
    - @sap-ux/fiori-generator-shared@0.10.1
    - @sap-ux/telemetry@0.5.73
    - @sap-ux/abap-deploy-config-writer@0.0.102

## 0.0.58

_Released: 2025-04-10T13:52:38Z_

### Patch Changes

- Updated dependencies [23e055a]
    - @sap-ux/fiori-generator-shared@0.10.0
    - @sap-ux/abap-deploy-config-inquirer@1.2.38
    - @sap-ux/deploy-config-generator-shared@0.0.40

## 0.0.57

_Released: 2025-04-04T14:37:20Z_

### Patch Changes

- Updated dependencies [36518cc]
    - @sap-ux/abap-deploy-config-inquirer@1.2.37

## 0.0.56

_Released: 2025-04-01T14:03:23Z_

### Patch Changes

- Updated dependencies [5629071]
    - @sap-ux/abap-deploy-config-inquirer@1.2.36

## 0.0.55

_Released: 2025-03-26T12:15:41Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.35
- @sap-ux/deploy-config-generator-shared@0.0.39
- @sap-ux/abap-deploy-config-writer@0.0.101

## 0.0.54

_Released: 2025-03-20T14:57:37Z_

### Patch Changes

- 1bca2d8: Adapt Deploy Config Inquirer and Deploy Config Sub Generator to support ADP Projects
- Updated dependencies [1bca2d8]
    - @sap-ux/abap-deploy-config-inquirer@1.2.34

## 0.0.53

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- Updated dependencies [c3ebc82]
    - @sap-ux/project-access@1.29.18
    - @sap-ux/abap-deploy-config-writer@0.0.100
    - @sap-ux/fiori-generator-shared@0.9.11
    - @sap-ux/telemetry@0.5.72
    - @sap-ux/abap-deploy-config-inquirer@1.2.33
    - @sap-ux/deploy-config-generator-shared@0.0.39

## 0.0.52

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- Updated dependencies [224494c]
    - @sap-ux/ui5-config@0.26.5
    - @sap-ux/abap-deploy-config-inquirer@1.2.32
    - @sap-ux/abap-deploy-config-writer@0.0.99
    - @sap-ux/project-access@1.29.17
    - @sap-ux/telemetry@0.5.71
    - @sap-ux/fiori-generator-shared@0.9.10
    - @sap-ux/deploy-config-generator-shared@0.0.38

## 0.0.51

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/btp-utils@1.0.2
    - @sap-ux/telemetry@0.5.70
    - @sap-ux/ui5-config@0.26.4
    - @sap-ux/abap-deploy-config-inquirer@1.2.31
    - @sap-ux/deploy-config-generator-shared@0.0.37
    - @sap-ux/fiori-generator-shared@0.9.9
    - @sap-ux/abap-deploy-config-writer@0.0.98
    - @sap-ux/project-access@1.29.16

## 0.0.50

_Released: 2025-03-06T16:16:20Z_

### Patch Changes

- Updated dependencies [1ce7fe9]
    - @sap-ux/project-access@1.29.15
    - @sap-ux/abap-deploy-config-writer@0.0.97
    - @sap-ux/fiori-generator-shared@0.9.8
    - @sap-ux/telemetry@0.5.69
    - @sap-ux/abap-deploy-config-inquirer@1.2.30
    - @sap-ux/deploy-config-generator-shared@0.0.36

## 0.0.49

_Released: 2025-03-06T10:25:49Z_

### Patch Changes

- 19a19dd: add new main deploy gen module
- Updated dependencies [19a19dd]
    - @sap-ux/deploy-config-generator-shared@0.0.35
    - @sap-ux/abap-deploy-config-inquirer@1.2.29

## 0.0.48

_Released: 2025-03-05T11:16:53Z_

### Patch Changes

- Updated dependencies [3cc8f8a]
    - @sap-ux/project-access@1.29.14
    - @sap-ux/abap-deploy-config-writer@0.0.96
    - @sap-ux/fiori-generator-shared@0.9.7
    - @sap-ux/telemetry@0.5.68
    - @sap-ux/abap-deploy-config-inquirer@1.2.28
    - @sap-ux/deploy-config-generator-shared@0.0.34

## 0.0.47

_Released: 2025-03-05T09:14:02Z_

### Patch Changes

- Updated dependencies [5817923]
    - @sap-ux/ui5-config@0.26.3
    - @sap-ux/abap-deploy-config-inquirer@1.2.27
    - @sap-ux/abap-deploy-config-writer@0.0.95
    - @sap-ux/project-access@1.29.13
    - @sap-ux/telemetry@0.5.67
    - @sap-ux/fiori-generator-shared@0.9.6
    - @sap-ux/deploy-config-generator-shared@0.0.33

## 0.0.46

_Released: 2025-03-04T14:54:47Z_

### Patch Changes

- Updated dependencies [2202356]
    - @sap-ux/abap-deploy-config-inquirer@1.2.26

## 0.0.45

_Released: 2025-03-04T08:55:15Z_

### Patch Changes

- @sap-ux/project-access@1.29.12
- @sap-ux/abap-deploy-config-writer@0.0.94
- @sap-ux/fiori-generator-shared@0.9.5
- @sap-ux/telemetry@0.5.66
- @sap-ux/abap-deploy-config-inquirer@1.2.25
- @sap-ux/deploy-config-generator-shared@0.0.32

## 0.0.44

_Released: 2025-03-03T11:06:12Z_

### Patch Changes

- Updated dependencies [d47a1b1]
    - @sap-ux/fiori-generator-shared@0.9.4
    - @sap-ux/abap-deploy-config-inquirer@1.2.24
    - @sap-ux/deploy-config-generator-shared@0.0.31

## 0.0.43

_Released: 2025-03-03T08:50:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.23
- @sap-ux/deploy-config-generator-shared@0.0.30
- @sap-ux/abap-deploy-config-writer@0.0.93

## 0.0.42

_Released: 2025-02-28T15:10:48Z_

### Patch Changes

- Updated dependencies [0f35b4b]
    - @sap-ux/project-access@1.29.11
    - @sap-ux/abap-deploy-config-writer@0.0.92
    - @sap-ux/fiori-generator-shared@0.9.3
    - @sap-ux/telemetry@0.5.65
    - @sap-ux/abap-deploy-config-inquirer@1.2.22
    - @sap-ux/deploy-config-generator-shared@0.0.30

## 0.0.41

_Released: 2025-02-27T19:24:50Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.21

## 0.0.40

_Released: 2025-02-27T14:15:03Z_

### Patch Changes

- Updated dependencies [4b8577f]
    - @sap-ux/telemetry@0.5.64
    - @sap-ux/fiori-generator-shared@0.9.2
    - @sap-ux/project-access@1.29.10
    - @sap-ux/abap-deploy-config-inquirer@1.2.20
    - @sap-ux/deploy-config-generator-shared@0.0.29
    - @sap-ux/abap-deploy-config-writer@0.0.91

## 0.0.39

_Released: 2025-02-27T08:22:17Z_

### Patch Changes

- Updated dependencies [c8c292c]
    - @sap-ux/project-access@1.29.9
    - @sap-ux/abap-deploy-config-writer@0.0.90
    - @sap-ux/fiori-generator-shared@0.9.1
    - @sap-ux/telemetry@0.5.63
    - @sap-ux/abap-deploy-config-inquirer@1.2.19
    - @sap-ux/deploy-config-generator-shared@0.0.28

## 0.0.38

_Released: 2025-02-24T10:50:02Z_

### Patch Changes

- Updated dependencies [d6118c9]
    - @sap-ux/deploy-config-generator-shared@0.0.27

## 0.0.37

_Released: 2025-02-24T09:17:17Z_

### Patch Changes

- Updated dependencies [fffc3a7]
    - @sap-ux/fiori-generator-shared@0.9.0
    - @sap-ux/abap-deploy-config-inquirer@1.2.18
    - @sap-ux/deploy-config-generator-shared@0.0.26

## 0.0.36

_Released: 2025-02-17T13:42:22Z_

### Patch Changes

- Updated dependencies [c50e09f]
    - @sap-ux/project-access@1.29.8
    - @sap-ux/abap-deploy-config-writer@0.0.89
    - @sap-ux/fiori-generator-shared@0.8.1
    - @sap-ux/telemetry@0.5.62
    - @sap-ux/abap-deploy-config-inquirer@1.2.17
    - @sap-ux/deploy-config-generator-shared@0.0.25

## 0.0.35

_Released: 2025-02-17T11:44:22Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.16
- @sap-ux/deploy-config-generator-shared@0.0.24
- @sap-ux/abap-deploy-config-writer@0.0.88

## 0.0.34

_Released: 2025-02-13T17:39:11Z_

### Patch Changes

- Updated dependencies [fb4e328]
    - @sap-ux/fiori-generator-shared@0.8.0
    - @sap-ux/abap-deploy-config-inquirer@1.2.15
    - @sap-ux/deploy-config-generator-shared@0.0.24

## 0.0.33

_Released: 2025-02-13T10:58:34Z_

### Patch Changes

- Updated dependencies [2c0d657]
    - @sap-ux/project-access@1.29.7
    - @sap-ux/abap-deploy-config-writer@0.0.87
    - @sap-ux/fiori-generator-shared@0.7.29
    - @sap-ux/telemetry@0.5.61
    - @sap-ux/abap-deploy-config-inquirer@1.2.14
    - @sap-ux/deploy-config-generator-shared@0.0.23

## 0.0.32

_Released: 2025-02-13T10:39:20Z_

### Patch Changes

- Updated dependencies [7c96039]
    - @sap-ux/deploy-config-generator-shared@0.0.22

## 0.0.31

_Released: 2025-02-07T19:58:32Z_

### Patch Changes

- Updated dependencies [ed8a9b9]
    - @sap-ux/ui5-config@0.26.2
    - @sap-ux/abap-deploy-config-inquirer@1.2.13
    - @sap-ux/abap-deploy-config-writer@0.0.86
    - @sap-ux/project-access@1.29.6
    - @sap-ux/telemetry@0.5.60
    - @sap-ux/fiori-generator-shared@0.7.28
    - @sap-ux/deploy-config-generator-shared@0.0.21

## 0.0.30

_Released: 2025-02-05T20:45:59Z_

### Patch Changes

- Updated dependencies [c08e1e3]
    - @sap-ux/abap-deploy-config-inquirer@1.2.12

## 0.0.29

_Released: 2025-02-05T17:08:20Z_

### Patch Changes

- @sap-ux/project-access@1.29.5
- @sap-ux/abap-deploy-config-writer@0.0.85
- @sap-ux/fiori-generator-shared@0.7.27
- @sap-ux/telemetry@0.5.59
- @sap-ux/abap-deploy-config-inquirer@1.2.11
- @sap-ux/deploy-config-generator-shared@0.0.20

## 0.0.28

_Released: 2025-02-05T14:44:29Z_

### Patch Changes

- Updated dependencies [65f15d9]
    - @sap-ux/btp-utils@1.0.1
    - @sap-ux/abap-deploy-config-inquirer@1.2.10
    - @sap-ux/deploy-config-generator-shared@0.0.19
    - @sap-ux/fiori-generator-shared@0.7.26
    - @sap-ux/telemetry@0.5.58
    - @sap-ux/abap-deploy-config-writer@0.0.84

## 0.0.27

_Released: 2025-02-05T10:10:11Z_

### Patch Changes

- 9b755fc: adds new cf generator
- Updated dependencies [9b755fc]
    - @sap-ux/deploy-config-generator-shared@0.0.18

## 0.0.26

_Released: 2025-02-04T15:39:07Z_

### Patch Changes

- Updated dependencies [29abc73]
    - @sap-ux/project-access@1.29.4
    - @sap-ux/abap-deploy-config-writer@0.0.83
    - @sap-ux/fiori-generator-shared@0.7.25
    - @sap-ux/telemetry@0.5.57
    - @sap-ux/abap-deploy-config-inquirer@1.2.9
    - @sap-ux/deploy-config-generator-shared@0.0.17

## 0.0.25

_Released: 2025-02-04T14:25:43Z_

### Patch Changes

- Updated dependencies [9980073]
    - @sap-ux/btp-utils@1.0.0
    - @sap-ux/abap-deploy-config-inquirer@1.2.8
    - @sap-ux/deploy-config-generator-shared@0.0.16
    - @sap-ux/fiori-generator-shared@0.7.24
    - @sap-ux/telemetry@0.5.56
    - @sap-ux/abap-deploy-config-writer@0.0.82

## 0.0.24

_Released: 2025-01-30T10:04:50Z_

### Patch Changes

- Updated dependencies [096b021]
    - @sap-ux/project-access@1.29.3
    - @sap-ux/abap-deploy-config-writer@0.0.81
    - @sap-ux/fiori-generator-shared@0.7.23
    - @sap-ux/telemetry@0.5.55
    - @sap-ux/abap-deploy-config-inquirer@1.2.7
    - @sap-ux/deploy-config-generator-shared@0.0.15

## 0.0.23

_Released: 2025-01-29T17:41:08Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.6

## 0.0.22

_Released: 2025-01-29T13:31:31Z_

### Patch Changes

- Updated dependencies [df2d965]
    - @sap-ux/btp-utils@0.18.0
    - @sap-ux/abap-deploy-config-inquirer@1.2.5
    - @sap-ux/deploy-config-generator-shared@0.0.14
    - @sap-ux/fiori-generator-shared@0.7.22
    - @sap-ux/telemetry@0.5.54
    - @sap-ux/abap-deploy-config-writer@0.0.80

## 0.0.21

_Released: 2025-01-28T10:44:06Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.4
- @sap-ux/deploy-config-generator-shared@0.0.13
- @sap-ux/abap-deploy-config-writer@0.0.79

## 0.0.20

_Released: 2025-01-28T09:20:06Z_

### Patch Changes

- Updated dependencies [93ef8c1]
    - @sap-ux/project-access@1.29.2
    - @sap-ux/abap-deploy-config-writer@0.0.78
    - @sap-ux/fiori-generator-shared@0.7.21
    - @sap-ux/telemetry@0.5.53
    - @sap-ux/abap-deploy-config-inquirer@1.2.3
    - @sap-ux/deploy-config-generator-shared@0.0.13

## 0.0.19

_Released: 2025-01-27T22:28:20Z_

### Patch Changes

- Updated dependencies [ccb96dd]
    - @sap-ux/abap-deploy-config-writer@0.0.77

## 0.0.18

_Released: 2025-01-27T18:57:16Z_

### Patch Changes

- Updated dependencies [19aad96]
    - @sap-ux/ui5-config@0.26.1
    - @sap-ux/abap-deploy-config-inquirer@1.2.2
    - @sap-ux/abap-deploy-config-writer@0.0.76
    - @sap-ux/project-access@1.29.1
    - @sap-ux/telemetry@0.5.52
    - @sap-ux/fiori-generator-shared@0.7.20
    - @sap-ux/deploy-config-generator-shared@0.0.12

## 0.0.17

_Released: 2025-01-22T17:11:37Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.1

## 0.0.16

_Released: 2025-01-22T09:48:33Z_

### Patch Changes

- 71e5a5e: fix issues for library deployment
- Updated dependencies [71e5a5e]
    - @sap-ux/abap-deploy-config-writer@0.0.75

## 0.0.15

_Released: 2025-01-20T11:37:42Z_

### Patch Changes

- 6b6c64a: adds new module cf deploy config sub gen
- Updated dependencies [6b6c64a]
    - @sap-ux/deploy-config-generator-shared@0.0.11

## 0.0.14

_Released: 2025-01-17T14:33:24Z_

### Patch Changes

- Updated dependencies [fc5916a]
    - @sap-ux/abap-deploy-config-inquirer@1.2.0

## 0.0.13

_Released: 2025-01-16T02:22:29Z_

### Patch Changes

- Updated dependencies [88bf030]
    - @sap-ux/project-access@1.29.0
    - @sap-ux/abap-deploy-config-writer@0.0.74
    - @sap-ux/fiori-generator-shared@0.7.19
    - @sap-ux/telemetry@0.5.51
    - @sap-ux/abap-deploy-config-inquirer@1.1.21
    - @sap-ux/deploy-config-generator-shared@0.0.10

## 0.0.12

_Released: 2025-01-14T16:54:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.20
- @sap-ux/deploy-config-generator-shared@0.0.9
- @sap-ux/abap-deploy-config-writer@0.0.73

## 0.0.11

_Released: 2025-01-08T15:30:03Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.19

## 0.0.10

_Released: 2025-01-08T11:51:44Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.18

## 0.0.9

_Released: 2025-01-08T10:44:36Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.17
- @sap-ux/deploy-config-generator-shared@0.0.9
- @sap-ux/abap-deploy-config-writer@0.0.72

## 0.0.8

_Released: 2024-12-20T15:43:15Z_

### Patch Changes

- fe0878d: feat(flp-config): adds new flp config generator
- Updated dependencies [fe0878d]
    - @sap-ux/deploy-config-generator-shared@0.0.9
    - @sap-ux/fiori-generator-shared@0.7.18
    - @sap-ux/abap-deploy-config-inquirer@1.1.16

## 0.0.7

_Released: 2024-12-19T17:24:19Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.15

## 0.0.6

_Released: 2024-12-18T10:32:41Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.14

## 0.0.5

_Released: 2024-12-17T15:31:53Z_

### Patch Changes

- Updated dependencies [e1edcd7]
    - @sap-ux/project-access@1.28.10
    - @sap-ux/abap-deploy-config-writer@0.0.71
    - @sap-ux/fiori-generator-shared@0.7.17
    - @sap-ux/telemetry@0.5.50
    - @sap-ux/abap-deploy-config-inquirer@1.1.13
    - @sap-ux/deploy-config-generator-shared@0.0.8

## 0.0.4

_Released: 2024-12-17T13:32:02Z_

### Patch Changes

- Updated dependencies [cb54b44]
    - @sap-ux/btp-utils@0.17.2
    - @sap-ux/abap-deploy-config-inquirer@1.1.12
    - @sap-ux/deploy-config-generator-shared@0.0.7
    - @sap-ux/fiori-generator-shared@0.7.16
    - @sap-ux/telemetry@0.5.49
    - @sap-ux/abap-deploy-config-writer@0.0.70

## 0.0.3

_Released: 2024-12-10T16:04:29Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.11
- @sap-ux/deploy-config-generator-shared@0.0.6
- @sap-ux/telemetry@0.5.48
- @sap-ux/ui5-config@0.26.0
- @sap-ux/abap-deploy-config-writer@0.0.69
- @sap-ux/fiori-generator-shared@0.7.15

## 0.0.2

_Released: 2024-12-10T14:32:00Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.1.10

## 0.0.1

_Released: 2025-01-08T11:51:44Z_

### Patch Changes

- 1bb4d48: adds new module @sap-ux/abap-deploy-config-sub-generator
- Updated dependencies [1bb4d48]
    - @sap-ux/deploy-config-generator-shared@0.0.5
    - @sap-ux/abap-deploy-config-inquirer@1.1.9
    - @sap-ux/abap-deploy-config-writer@0.0.68
    - @sap-ux/fiori-generator-shared@0.7.14
