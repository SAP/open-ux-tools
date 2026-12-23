# @sap-ux/adp-flp-config-sub-generator

## 1.0.94

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.10 → 2.0.11
- @sap-ux/adp-tooling 1.5.2 → 1.5.3
- @sap-ux/fiori-generator-shared 1.4.12 → 1.4.13
- @sap-ux/system-access 1.0.28 → 1.0.29
- @sap-ux/flp-config-inquirer 1.1.2 → 1.1.3
- @sap-ux/inquirer-common 1.1.1 → 1.1.2

## 1.0.93

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.5.1 → 1.5.2
- @sap-ux/flp-config-inquirer 1.1.1 → 1.1.2

## 1.0.92

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.5.0 → 1.5.1
- @sap-ux/store 2.0.9 → 2.0.10
- @sap-ux/system-access 1.0.27 → 1.0.28
- @sap-ux/flp-config-inquirer 1.1.0 → 1.1.1
- @sap-ux/fiori-generator-shared 1.4.11 → 1.4.12
- @sap-ux/project-access 2.3.10 → 2.3.11
- @sap-ux/inquirer-common 1.1.0 → 1.1.1
- @sap-ux/axios-extension 2.2.0 → 2.2.0

## 1.0.91

### Patch Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.66 → 1.1.0
- @sap-ux/flp-config-inquirer 1.0.90 → 1.1.0
- @sap-ux/adp-tooling 1.4.6 → 1.5.0

## 1.0.90

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.10 → 1.4.11
- @sap-ux/inquirer-common 1.0.65 → 1.0.66
- @sap-ux/flp-config-inquirer 1.0.89 → 1.0.90
- @sap-ux/adp-tooling 1.4.5 → 1.4.6

## 1.0.89

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/adp-tooling 1.4.4 → 1.4.5
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/fiori-generator-shared 1.4.9 → 1.4.10
- @sap-ux/flp-config-inquirer 1.0.88 → 1.0.89
- @sap-ux/inquirer-common 1.0.64 → 1.0.65
- @sap-ux/system-access 1.0.27 → 1.0.27

## 1.0.88

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.2.0
- @sap-ux/adp-tooling 1.4.3 → 1.4.4
- @sap-ux/fiori-generator-shared 1.4.8 → 1.4.9
- @sap-ux/flp-config-inquirer 1.0.87 → 1.0.88
- @sap-ux/system-access 1.0.26 → 1.0.27
- @sap-ux/inquirer-common 1.0.63 → 1.0.64

## 1.0.87

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.4.2 → 1.4.3
- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/flp-config-inquirer 1.0.86 → 1.0.87
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.7 → 1.4.8
- @sap-ux/inquirer-common 1.0.62 → 1.0.63
- @sap-ux/system-access 1.0.26 → 1.0.26

## 1.0.86

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.4.1 → 1.4.2
- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/flp-config-inquirer 1.0.85 → 1.0.86
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.6 → 1.4.7
- @sap-ux/inquirer-common 1.0.61 → 1.0.62
- @sap-ux/system-access 1.0.26 → 1.0.26

## 1.0.85

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.11 → 2.1.12
- @sap-ux/adp-tooling 1.4.0 → 1.4.1
- @sap-ux/fiori-generator-shared 1.4.5 → 1.4.6
- @sap-ux/flp-config-inquirer 1.0.84 → 1.0.85
- @sap-ux/system-access 1.0.25 → 1.0.26
- @sap-ux/inquirer-common 1.0.60 → 1.0.61

## 1.0.84

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.3.3 → 1.4.0
- @sap-ux/flp-config-inquirer 1.0.83 → 1.0.84

## 1.0.83

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.3.2 → 1.3.3
- @sap-ux/flp-config-inquirer 1.0.82 → 1.0.83

## 1.0.82

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/adp-tooling 1.3.1 → 1.3.2
- @sap-ux/axios-extension 2.1.10 → 2.1.11
- @sap-ux/fiori-generator-shared 1.4.4 → 1.4.5
- @sap-ux/flp-config-inquirer 1.0.81 → 1.0.82
- @sap-ux/inquirer-common 1.0.59 → 1.0.60
- @sap-ux/system-access 1.0.24 → 1.0.25

## 1.0.81

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.9 → 2.1.10
- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/adp-tooling 1.3.0 → 1.3.1
- @sap-ux/fiori-generator-shared 1.4.3 → 1.4.4
- @sap-ux/flp-config-inquirer 1.0.80 → 1.0.81
- @sap-ux/system-access 1.0.23 → 1.0.24
- @sap-ux/inquirer-common 1.0.58 → 1.0.59

## 1.0.80

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.2.5 → 1.3.0
- @sap-ux/flp-config-inquirer 1.0.79 → 1.0.80

## 1.0.79

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.2.4 → 1.2.5
- @sap-ux/axios-extension 2.1.8 → 2.1.9
- @sap-ux/flp-config-inquirer 1.0.78 → 1.0.79
- @sap-ux/fiori-generator-shared 1.4.2 → 1.4.3
- @sap-ux/system-access 1.0.22 → 1.0.23
- @sap-ux/inquirer-common 1.0.57 → 1.0.58

## 1.0.78

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.1 → 1.4.2
- @sap-ux/inquirer-common 1.0.56 → 1.0.57
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/adp-tooling 1.2.3 → 1.2.4
- @sap-ux/store 2.0.8 → 2.0.9
- @sap-ux/axios-extension 2.1.7 → 2.1.8
- @sap-ux/flp-config-inquirer 1.0.77 → 1.0.78
- @sap-ux/system-access 1.0.21 → 1.0.22

## 1.0.77

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.6 → 2.1.7
- @sap-ux/adp-tooling 1.2.2 → 1.2.3
- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.55 → 1.0.56
- @sap-ux/fiori-generator-shared 1.4.0 → 1.4.1
- @sap-ux/flp-config-inquirer 1.0.76 → 1.0.77
- @sap-ux/system-access 1.0.20 → 1.0.21
- @sap-ux/project-access 2.3.4 → 2.3.5

## 1.0.76

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.3.0 → 1.4.0
- @sap-ux/flp-config-inquirer 1.0.75 → 1.0.76
- @sap-ux/inquirer-common 1.0.54 → 1.0.55
- @sap-ux/adp-tooling 1.2.1 → 1.2.2

## 1.0.75

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.27 → 1.3.0
- @sap-ux/flp-config-inquirer 1.0.74 → 1.0.75
- @sap-ux/inquirer-common 1.0.53 → 1.0.54
- @sap-ux/adp-tooling 1.2.0 → 1.2.1

## 1.0.74

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.1.1 → 1.2.0
- @sap-ux/flp-config-inquirer 1.0.73 → 1.0.74

## 1.0.73

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.5 → 2.1.6
- @sap-ux/adp-tooling 1.1.0 → 1.1.1
- @sap-ux/fiori-generator-shared 1.2.26 → 1.2.27
- @sap-ux/flp-config-inquirer 1.0.72 → 1.0.73
- @sap-ux/system-access 1.0.19 → 1.0.20
- @sap-ux/inquirer-common 1.0.52 → 1.0.53

## 1.0.72

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.71 → 1.1.0
- @sap-ux/flp-config-inquirer 1.0.71 → 1.0.72
- @sap-ux/fiori-generator-shared 1.2.25 → 1.2.26
- @sap-ux/inquirer-common 1.0.51 → 1.0.52
- @sap-ux/project-access 2.3.3 → 2.3.4
- @sap-ux/axios-extension 2.1.5 → 2.1.5
- @sap-ux/system-access 1.0.19 → 1.0.19

## 1.0.71

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.70 → 1.0.71
- @sap-ux/flp-config-inquirer 1.0.70 → 1.0.71

## 1.0.70

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.69 → 1.0.70
- @sap-ux/fiori-generator-shared 1.2.24 → 1.2.25
- @sap-ux/flp-config-inquirer 1.0.69 → 1.0.70
- @sap-ux/inquirer-common 1.0.50 → 1.0.51
- @sap-ux/store 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.4 → 2.1.5
- @sap-ux/system-access 1.0.18 → 1.0.19
- @sap-ux/project-access 2.3.2 → 2.3.3

## 1.0.69

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.68 → 1.0.69
- @sap-ux/flp-config-inquirer 1.0.68 → 1.0.69

## 1.0.68

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.3 → 2.1.4
- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/adp-tooling 1.0.67 → 1.0.68
- @sap-ux/fiori-generator-shared 1.2.23 → 1.2.24
- @sap-ux/flp-config-inquirer 1.0.67 → 1.0.68
- @sap-ux/system-access 1.0.17 → 1.0.18
- @sap-ux/inquirer-common 1.0.49 → 1.0.50

## 1.0.67

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.66 → 1.0.67
- @sap-ux/flp-config-inquirer 1.0.66 → 1.0.67

## 1.0.66

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/adp-tooling 1.0.65 → 1.0.66
- @sap-ux/axios-extension 2.1.2 → 2.1.3
- @sap-ux/fiori-generator-shared 1.2.22 → 1.2.23
- @sap-ux/flp-config-inquirer 1.0.65 → 1.0.66
- @sap-ux/inquirer-common 1.0.48 → 1.0.49
- @sap-ux/system-access 1.0.16 → 1.0.17

## 1.0.65

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.64 → 1.0.65
- @sap-ux/axios-extension 2.1.1 → 2.1.2
- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/inquirer-common 1.0.47 → 1.0.48
- @sap-ux/fiori-generator-shared 1.2.21 → 1.2.22
- @sap-ux/flp-config-inquirer 1.0.64 → 1.0.65
- @sap-ux/system-access 1.0.15 → 1.0.16
- @sap-ux/project-access 2.3.0 → 2.3.1

## 1.0.64

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.1
- @sap-ux/adp-tooling 1.0.63 → 1.0.64
- @sap-ux/fiori-generator-shared 1.2.20 → 1.2.21
- @sap-ux/flp-config-inquirer 1.0.63 → 1.0.64
- @sap-ux/system-access 1.0.14 → 1.0.15
- @sap-ux/inquirer-common 1.0.46 → 1.0.47

## 1.0.63

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/adp-tooling 1.0.62 → 1.0.63
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.19 → 1.2.20
- @sap-ux/flp-config-inquirer 1.0.62 → 1.0.63
- @sap-ux/inquirer-common 1.0.45 → 1.0.46
- @sap-ux/system-access 1.0.14 → 1.0.14

## 1.0.62

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.61 → 1.0.62
- @sap-ux/flp-config-inquirer 1.0.61 → 1.0.62

## 1.0.61

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.60 → 1.0.61
- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/flp-config-inquirer 1.0.60 → 1.0.61
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.18 → 1.2.19
- @sap-ux/inquirer-common 1.0.44 → 1.0.45
- @sap-ux/system-access 1.0.14 → 1.0.14

## 1.0.60

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.59 → 1.0.60
- @sap-ux/flp-config-inquirer 1.0.59 → 1.0.60

## 1.0.59

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.58 → 1.0.59
- @sap-ux/flp-config-inquirer 1.0.58 → 1.0.59

## 1.0.58

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.57 → 1.0.58
- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/flp-config-inquirer 1.0.57 → 1.0.58
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.17 → 1.2.18
- @sap-ux/inquirer-common 1.0.43 → 1.0.44
- @sap-ux/system-access 1.0.14 → 1.0.14

## 1.0.57

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.16 → 1.2.17
- @sap-ux/inquirer-common 1.0.42 → 1.0.43
- @sap-ux/flp-config-inquirer 1.0.56 → 1.0.57
- @sap-ux/adp-tooling 1.0.56 → 1.0.57

## 1.0.56

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.55 → 1.0.56
- @sap-ux/flp-config-inquirer 1.0.55 → 1.0.56

## 1.0.55

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.41 → 1.0.42
- @sap-ux/adp-tooling 1.0.54 → 1.0.55
- @sap-ux/flp-config-inquirer 1.0.54 → 1.0.55

## 1.0.54

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.53 → 1.0.54
- @sap-ux/axios-extension 2.0.10 → 2.1.0
- @sap-ux/flp-config-inquirer 1.0.53 → 1.0.54
- @sap-ux/fiori-generator-shared 1.2.15 → 1.2.16
- @sap-ux/system-access 1.0.13 → 1.0.14
- @sap-ux/inquirer-common 1.0.40 → 1.0.41

## 1.0.53

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/adp-tooling 1.0.52 → 1.0.53
- @sap-ux/axios-extension 2.0.10 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.14 → 1.2.15
- @sap-ux/flp-config-inquirer 1.0.52 → 1.0.53
- @sap-ux/inquirer-common 1.0.39 → 1.0.40
- @sap-ux/system-access 1.0.13 → 1.0.13

## 1.0.52

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.9 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.13 → 1.2.14
- @sap-ux/adp-tooling 1.0.51 → 1.0.52
- @sap-ux/flp-config-inquirer 1.0.51 → 1.0.52
- @sap-ux/system-access 1.0.12 → 1.0.13
- @sap-ux/inquirer-common 1.0.38 → 1.0.39

## 1.0.51

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.50 → 1.0.51
- @sap-ux/flp-config-inquirer 1.0.50 → 1.0.51
- @sap-ux/fiori-generator-shared 1.2.12 → 1.2.13
- @sap-ux/inquirer-common 1.0.37 → 1.0.38

## 1.0.50

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.11 → 1.2.12
- @sap-ux/inquirer-common 1.0.36 → 1.0.37
- @sap-ux/flp-config-inquirer 1.0.49 → 1.0.50
- @sap-ux/adp-tooling 1.0.49 → 1.0.50

## 1.0.49

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.6 → 2.0.7
- @sap-ux/adp-tooling 1.0.48 → 1.0.49
- @sap-ux/fiori-generator-shared 1.2.10 → 1.2.11
- @sap-ux/system-access 1.0.11 → 1.0.12
- @sap-ux/flp-config-inquirer 1.0.48 → 1.0.49
- @sap-ux/inquirer-common 1.0.35 → 1.0.36

## 1.0.48

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.47 → 1.0.48
- @sap-ux/flp-config-inquirer 1.0.47 → 1.0.48
- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/inquirer-common 1.0.34 → 1.0.35
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.9 → 1.2.10
- @sap-ux/system-access 1.0.11 → 1.0.11

## 1.0.47

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/adp-tooling 1.0.46 → 1.0.47
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.8 → 1.2.9
- @sap-ux/flp-config-inquirer 1.0.46 → 1.0.47
- @sap-ux/inquirer-common 1.0.33 → 1.0.34
- @sap-ux/system-access 1.0.11 → 1.0.11

## 1.0.46

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.7 → 1.2.8
- @sap-ux/inquirer-common 1.0.32 → 1.0.33
- @sap-ux/flp-config-inquirer 1.0.45 → 1.0.46
- @sap-ux/adp-tooling 1.0.45 → 1.0.46

## 1.0.45

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.31 → 1.0.32
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/adp-tooling 1.0.44 → 1.0.45
- @sap-ux/fiori-generator-shared 1.2.6 → 1.2.7
- @sap-ux/flp-config-inquirer 1.0.44 → 1.0.45
- @sap-ux/system-access 1.0.10 → 1.0.11

## 1.0.44

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.43 → 1.0.44
- @sap-ux/flp-config-inquirer 1.0.43 → 1.0.44

## 1.0.43

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.42 → 1.0.43
- @sap-ux/flp-config-inquirer 1.0.42 → 1.0.43

## 1.0.42

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.41 → 1.0.42
- @sap-ux/inquirer-common 1.0.30 → 1.0.31
- @sap-ux/flp-config-inquirer 1.0.41 → 1.0.42

## 1.0.41

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.29 → 1.0.30
- @sap-ux/adp-tooling 1.0.40 → 1.0.41
- @sap-ux/flp-config-inquirer 1.0.40 → 1.0.41

## 1.0.40

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.39 → 1.0.40
- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/flp-config-inquirer 1.0.39 → 1.0.40
- @sap-ux/inquirer-common 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.0.8 → 2.0.8
- @sap-ux/fiori-generator-shared 1.2.5 → 1.2.6
- @sap-ux/system-access 1.0.10 → 1.0.10

## 1.0.39

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.5 → 2.0.6
- @sap-ux/adp-tooling 1.0.38 → 1.0.39
- @sap-ux/fiori-generator-shared 1.2.4 → 1.2.5
- @sap-ux/system-access 1.0.9 → 1.0.10
- @sap-ux/flp-config-inquirer 1.0.38 → 1.0.39
- @sap-ux/inquirer-common 1.0.27 → 1.0.28

## 1.0.38

### Patch Changes

#### Dependency Updates

- Upgrade @sap-devx/yeoman-ui-types 1.25.0 → 1.25.1 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/axios-extension 2.0.7 → 2.0.8
- @sap-ux/fiori-generator-shared 1.2.3 → 1.2.4
- @sap-ux/inquirer-common 1.0.26 → 1.0.27
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/adp-tooling 1.0.37 → 1.0.38
- @sap-ux/flp-config-inquirer 1.0.37 → 1.0.38
- @sap-ux/system-access 1.0.8 → 1.0.9

## 1.0.37

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.36 → 1.0.37
- @sap-ux/fiori-generator-shared 1.2.2 → 1.2.3
- @sap-ux/flp-config-inquirer 1.0.36 → 1.0.37
- @sap-ux/inquirer-common 1.0.25 → 1.0.26
- @sap-ux/store 2.0.4 → 2.0.5
- @sap-ux/system-access 1.0.7 → 1.0.8

## 1.0.36

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.35 → 1.0.36
- @sap-ux/flp-config-inquirer 1.0.35 → 1.0.36

## 1.0.35

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/adp-tooling 1.0.34 → 1.0.35
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.1 → 1.2.2
- @sap-ux/flp-config-inquirer 1.0.34 → 1.0.35
- @sap-ux/inquirer-common 1.0.24 → 1.0.25
- @sap-ux/system-access 1.0.7 → 1.0.7

## 1.0.34

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/adp-tooling 1.0.33 → 1.0.34
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.0 → 1.2.1
- @sap-ux/flp-config-inquirer 1.0.33 → 1.0.34
- @sap-ux/inquirer-common 1.0.23 → 1.0.24
- @sap-ux/system-access 1.0.7 → 1.0.7

## 1.0.33

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.1.0 → 1.2.0
- @sap-ux/flp-config-inquirer 1.0.32 → 1.0.33
- @sap-ux/inquirer-common 1.0.22 → 1.0.23
- @sap-ux/adp-tooling 1.0.32 → 1.0.33

## 1.0.32

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.20 → 1.1.0
- @sap-ux/flp-config-inquirer 1.0.31 → 1.0.32
- @sap-ux/inquirer-common 1.0.21 → 1.0.22
- @sap-ux/adp-tooling 1.0.31 → 1.0.32

## 1.0.31

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.30 → 1.0.31
- @sap-ux/flp-config-inquirer 1.0.30 → 1.0.31

## 1.0.30

### Patch Changes

#### Bug Fixes

- Use legacy inbound change types for ABAP systems on UI5 1.142 or lower; CF projects always use the new 'appdescr_app_setInbounds' change type [[56fe433](https://github.com/SAP/open-ux-tools/commit/56fe433aebc72d91f2ad5f702ed0125c590f226c)]

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.29 → 1.0.30
- @sap-ux/flp-config-inquirer 1.0.29 → 1.0.30

## 1.0.29

### Patch Changes

#### Dependency Updates

- align vscode and types with fiori tools extensions [[369c494](https://github.com/SAP/open-ux-tools/commit/369c49497073e99fda01bad7dfda1840e68c029a)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.19 → 1.0.20
- @sap-ux/feature-toggle 1.0.4 → 1.0.5
- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/flp-config-inquirer 1.0.28 → 1.0.29
- @sap-ux/inquirer-common 1.0.20 → 1.0.21
- @sap-ux/axios-extension 2.0.6 → 2.0.7
- @sap-ux/adp-tooling 1.0.28 → 1.0.29
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/project-access 2.1.6 → 2.1.6
- @sap-ux/store 2.0.3 → 2.0.4
- @sap-ux/system-access 1.0.6 → 1.0.7

## 1.0.28

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.18 → 1.0.19
- @sap-ux/inquirer-common 1.0.19 → 1.0.20
- @sap-ux/flp-config-inquirer 1.0.27 → 1.0.28
- @sap-ux/adp-tooling 1.0.27 → 1.0.28

## 1.0.27

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.5 → 2.0.6
- @sap-ux/inquirer-common 1.0.18 → 1.0.19
- @sap-ux/adp-tooling 1.0.26 → 1.0.27
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/fiori-generator-shared 1.0.17 → 1.0.18
- @sap-ux/flp-config-inquirer 1.0.26 → 1.0.27
- @sap-ux/system-access 1.0.5 → 1.0.6
- @sap-ux/project-access 2.1.5 → 2.1.6

## 1.0.26

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.16 → 1.0.17
- @sap-ux/flp-config-inquirer 1.0.25 → 1.0.26
- @sap-ux/axios-extension 2.0.4 → 2.0.5
- @sap-ux/inquirer-common 1.0.17 → 1.0.18
- @sap-ux/feature-toggle 1.0.3 → 1.0.4
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/system-access 1.0.4 → 1.0.5
- @sap-ux/adp-tooling 1.0.25 → 1.0.26
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/logger 1.0.1 → 1.0.2
- @sap-ux/store 2.0.2 → 2.0.3

## 1.0.25

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.15 → 1.0.16
- @sap-ux/inquirer-common 1.0.16 → 1.0.17
- @sap-ux/flp-config-inquirer 1.0.24 → 1.0.25
- @sap-ux/adp-tooling 1.0.24 → 1.0.25

## 1.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.14 → 1.0.15
- @sap-ux/inquirer-common 1.0.15 → 1.0.16
- @sap-ux/flp-config-inquirer 1.0.23 → 1.0.24
- @sap-ux/adp-tooling 1.0.23 → 1.0.24

## 1.0.23

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/adp-tooling 1.0.22 → 1.0.23
- @sap-ux/axios-extension 2.0.4 → 2.0.4
- @sap-ux/fiori-generator-shared 1.0.13 → 1.0.14
- @sap-ux/flp-config-inquirer 1.0.22 → 1.0.23
- @sap-ux/inquirer-common 1.0.14 → 1.0.15
- @sap-ux/system-access 1.0.4 → 1.0.4

## 1.0.22

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.21 → 1.0.22
- @sap-ux/flp-config-inquirer 1.0.21 → 1.0.22

## 1.0.21

### Patch Changes

#### Dependency Updates

- Upgrade patch-level dependencies [[aed328d](https://github.com/SAP/open-ux-tools/commit/aed328da8a5c93e226c58e4d7dc14c7c82756259)]

#### Workspace Updates

- @sap-ux/axios-extension 2.0.3 → 2.0.4
- @sap-ux/feature-toggle 1.0.2 → 1.0.3
- @sap-ux/system-access 1.0.3 → 1.0.4
- @sap-ux/adp-tooling 1.0.20 → 1.0.21
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/store 2.0.1 → 2.0.2
- @sap-ux/inquirer-common 1.0.13 → 1.0.14
- @sap-ux/fiori-generator-shared 1.0.12 → 1.0.13
- @sap-ux/flp-config-inquirer 1.0.20 → 1.0.21

## 1.0.20

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/adp-tooling 1.0.19 → 1.0.20
- @sap-ux/axios-extension 2.0.3 → 2.0.3
- @sap-ux/fiori-generator-shared 1.0.11 → 1.0.12
- @sap-ux/flp-config-inquirer 1.0.19 → 1.0.20
- @sap-ux/inquirer-common 1.0.12 → 1.0.13
- @sap-ux/system-access 1.0.3 → 1.0.3

## 1.0.19

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.18 → 1.0.19
- @sap-ux/flp-config-inquirer 1.0.18 → 1.0.19

## 1.0.18

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.17 → 1.0.18
- @sap-ux/flp-config-inquirer 1.0.17 → 1.0.18

## 1.0.17

### Patch Changes

#### Workspace Updates

- @sap-ux/adp-tooling 1.0.16 → 1.0.17
- @sap-ux/flp-config-inquirer 1.0.16 → 1.0.17
- @sap-ux/inquirer-common 1.0.11 → 1.0.12

## 1.0.16

_Released: 2026-06-14T10:40:09Z_

### Patch Changes

- Updated dependencies [adae40d]
    - @sap-ux/adp-tooling@1.0.16
    - @sap-ux/flp-config-inquirer@1.0.16

## 1.0.15

_Released: 2026-06-12T10:49:08Z_

### Patch Changes

- Updated dependencies [6e4a71a]
    - @sap-ux/adp-tooling@1.0.15
    - @sap-ux/flp-config-inquirer@1.0.15

## 1.0.14

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- Updated dependencies [41b3908]
    - @sap-ux/feature-toggle@1.0.2
    - @sap-ux/axios-extension@2.0.3
    - @sap-ux/inquirer-common@1.0.11
    - @sap-ux/adp-tooling@1.0.14
    - @sap-ux/fiori-generator-shared@1.0.11
    - @sap-ux/flp-config-inquirer@1.0.14
    - @sap-ux/system-access@1.0.3

## 1.0.13

_Released: 2026-06-11T13:37:16Z_

### Patch Changes

- Updated dependencies [e66a8a9]
    - @sap-ux/adp-tooling@1.0.13
    - @sap-ux/flp-config-inquirer@1.0.13

## 1.0.12

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@1.0.10
- @sap-ux/inquirer-common@1.0.10
- @sap-ux/flp-config-inquirer@1.0.12
- @sap-ux/adp-tooling@1.0.12

## 1.0.11

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- Updated dependencies [c8e8f7e]
    - @sap-ux/adp-tooling@1.0.11
    - @sap-ux/project-access@2.1.2
    - @sap-ux/flp-config-inquirer@1.0.11
    - @sap-ux/inquirer-common@1.0.9
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.9
    - @sap-ux/system-access@1.0.2

## 1.0.10

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/adp-tooling@1.0.10
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.8
    - @sap-ux/flp-config-inquirer@1.0.10
    - @sap-ux/inquirer-common@1.0.8
    - @sap-ux/system-access@1.0.2

## 1.0.9

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- Updated dependencies [a328e14]
    - @sap-ux/fiori-generator-shared@1.0.7
    - @sap-ux/flp-config-inquirer@1.0.9
    - @sap-ux/inquirer-common@1.0.7
    - @sap-ux/adp-tooling@1.0.9

## 1.0.8

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/adp-tooling@1.0.8
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/fiori-generator-shared@1.0.6
    - @sap-ux/flp-config-inquirer@1.0.8
    - @sap-ux/inquirer-common@1.0.6
    - @sap-ux/system-access@1.0.1

## 1.0.7

_Released: 2026-06-04T12:10:05Z_

### Patch Changes

- Updated dependencies [fb84c0e]
    - @sap-ux/adp-tooling@1.0.7
    - @sap-ux/flp-config-inquirer@1.0.7

## 1.0.6

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- b326a9a: fix: align inbound iteration with strict `ManifestNamespace.Inbound` types

    `ManifestNamespace.Inbound` is a record keyed by inbound id; its values describe
    each inbound. Drop incorrect destructuring annotations that typed the value as
    the full record, and use optional chaining for the optional `signature` field.
    No runtime change.

- Updated dependencies [b326a9a]
- Updated dependencies [b326a9a]
    - @sap-ux/flp-config-inquirer@1.0.6
    - @sap-ux/project-access@2.1.0
    - @sap-ux/adp-tooling@1.0.6
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/fiori-generator-shared@1.0.5
    - @sap-ux/inquirer-common@1.0.5
    - @sap-ux/system-access@1.0.1

## 1.0.5

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/fiori-generator-shared@1.0.4
    - @sap-ux/flp-config-inquirer@1.0.5
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/inquirer-common@1.0.4
    - @sap-ux/feature-toggle@1.0.1
    - @sap-ux/project-access@2.0.3
    - @sap-ux/system-access@1.0.1
    - @sap-ux/adp-tooling@1.0.5
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/logger@1.0.1
    - @sap-ux/store@2.0.1

## 1.0.4

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- @sap-ux/adp-tooling@1.0.4
- @sap-ux/project-access@2.0.2
- @sap-ux/flp-config-inquirer@1.0.4
- @sap-ux/inquirer-common@1.0.3
- @sap-ux/axios-extension@2.0.0
- @sap-ux/fiori-generator-shared@1.0.3
- @sap-ux/system-access@1.0.0

## 1.0.3

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- @sap-ux/adp-tooling@1.0.3
- @sap-ux/flp-config-inquirer@1.0.3
- @sap-ux/fiori-generator-shared@1.0.2
- @sap-ux/inquirer-common@1.0.2

## 1.0.2

_Released: 2026-06-02T08:56:31Z_

### Patch Changes

- Updated dependencies [a8e4cf0]
    - @sap-ux/adp-tooling@1.0.2
    - @sap-ux/flp-config-inquirer@1.0.2

## 1.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/adp-tooling@1.0.1
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/fiori-generator-shared@1.0.1
    - @sap-ux/flp-config-inquirer@1.0.1
    - @sap-ux/inquirer-common@1.0.1
    - @sap-ux/system-access@1.0.0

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
    - @sap-ux/flp-config-inquirer@1.0.0
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/inquirer-common@1.0.0
    - @sap-ux/feature-toggle@1.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/system-access@1.0.0
    - @sap-ux/adp-tooling@1.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/logger@1.0.0
    - @sap-ux/store@2.0.0

## 0.2.11

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- @sap-ux/inquirer-common@0.13.6
- @sap-ux/adp-tooling@0.19.11
- @sap-ux/flp-config-inquirer@0.5.11

## 0.2.10

_Released: 2026-05-29T06:59:27Z_

### Patch Changes

- Updated dependencies [9a980a9]
    - @sap-ux/adp-tooling@0.19.10
    - @sap-ux/flp-config-inquirer@0.5.10

## 0.2.9

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- @sap-ux/adp-tooling@0.19.9
- @sap-ux/flp-config-inquirer@0.5.9
- @sap-ux/fiori-generator-shared@0.15.6
- @sap-ux/inquirer-common@0.13.5

## 0.2.8

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- Updated dependencies [c12420a]
    - @sap-ux/store@1.6.1
    - @sap-ux/adp-tooling@0.19.8
    - @sap-ux/fiori-generator-shared@0.15.5
    - @sap-ux/system-access@0.8.2
    - @sap-ux/flp-config-inquirer@0.5.8
    - @sap-ux/inquirer-common@0.13.4

## 0.2.7

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/axios-extension@1.26.1
    - @sap-ux/adp-tooling@0.19.7
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/fiori-generator-shared@0.15.4
    - @sap-ux/flp-config-inquirer@0.5.7
    - @sap-ux/system-access@0.8.1
    - @sap-ux/inquirer-common@0.13.3

## 0.2.6

_Released: 2026-05-22T13:30:05Z_

### Patch Changes

- Updated dependencies [758b0d4]
    - @sap-ux/adp-tooling@0.19.6
    - @sap-ux/flp-config-inquirer@0.5.6

## 0.2.5

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- @sap-ux/adp-tooling@0.19.5
- @sap-ux/project-access@1.38.1
- @sap-ux/flp-config-inquirer@0.5.5
- @sap-ux/inquirer-common@0.13.2
- @sap-ux/axios-extension@1.26.0
- @sap-ux/fiori-generator-shared@0.15.3
- @sap-ux/system-access@0.8.0

## 0.2.4

_Released: 2026-05-21T14:58:44Z_

### Patch Changes

- Updated dependencies [dab1aa2]
    - @sap-ux/adp-tooling@0.19.4
    - @sap-ux/flp-config-inquirer@0.5.4

## 0.2.3

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- Updated dependencies [63e6846]
    - @sap-ux/project-access@1.38.0
    - @sap-ux/adp-tooling@0.19.3
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/fiori-generator-shared@0.15.2
    - @sap-ux/flp-config-inquirer@0.5.3
    - @sap-ux/inquirer-common@0.13.1
    - @sap-ux/system-access@0.8.0

## 0.2.2

_Released: 2026-05-18T08:15:14Z_

### Patch Changes

- Updated dependencies [342c544]
    - @sap-ux/adp-tooling@0.19.2
    - @sap-ux/flp-config-inquirer@0.5.2

## 0.2.1

_Released: 2026-05-15T13:12:06Z_

### Patch Changes

- 2c76f8f: chore: upgrade @sap-devx/yeoman-ui-types 1.23.0 → 1.25.0
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
    - @sap-ux/fiori-generator-shared@0.15.1
    - @sap-ux/inquirer-common@0.13.0
    - @sap-ux/adp-tooling@0.19.1
    - @sap-ux/flp-config-inquirer@0.5.1

## 0.2.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/adp-tooling@0.19.0
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/feature-toggle@0.4.0
    - @sap-ux/fiori-generator-shared@0.15.0
    - @sap-ux/flp-config-inquirer@0.5.0
    - @sap-ux/inquirer-common@0.12.0
    - @sap-ux/logger@0.9.0
    - @sap-ux/project-access@1.37.0
    - @sap-ux/store@1.6.0
    - @sap-ux/system-access@0.8.0

## 0.1.248

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.134
- @sap-ux/inquirer-common@0.11.48
- @sap-ux/flp-config-inquirer@0.4.194

## 0.1.247

_Released: 2026-05-14T14:16:50Z_

### Patch Changes

- Updated dependencies [8c4185a]
    - @sap-ux/adp-tooling@0.18.133
    - @sap-ux/flp-config-inquirer@0.4.193

## 0.1.246

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/adp-tooling@0.18.132
    - @sap-ux/axios-extension@1.25.37
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/feature-toggle@0.3.9
    - @sap-ux/fiori-generator-shared@0.14.2
    - @sap-ux/flp-config-inquirer@0.4.192
    - @sap-ux/inquirer-common@0.11.47
    - @sap-ux/logger@0.8.6
    - @sap-ux/project-access@1.36.5
    - @sap-ux/store@1.5.14
    - @sap-ux/system-access@0.7.13

## 0.1.245

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/axios-extension@1.25.36
    - @sap-ux/project-access@1.36.4
    - @sap-ux/adp-tooling@0.18.131
    - @sap-ux/fiori-generator-shared@0.14.1
    - @sap-ux/flp-config-inquirer@0.4.191
    - @sap-ux/system-access@0.7.12
    - @sap-ux/inquirer-common@0.11.46

## 0.1.244

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- Updated dependencies [9360ea5]
    - @sap-ux/fiori-generator-shared@0.14.0
    - @sap-ux/flp-config-inquirer@0.4.190
    - @sap-ux/inquirer-common@0.11.45
    - @sap-ux/adp-tooling@0.18.130

## 0.1.243

_Released: 2026-05-11T12:52:25Z_

### Patch Changes

- Updated dependencies [3ca8866]
    - @sap-ux/flp-config-inquirer@0.4.189

## 0.1.242

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
    - @sap-ux/adp-tooling@0.18.129
    - @sap-ux/axios-extension@1.25.35
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/inquirer-common@0.11.44
    - @sap-ux/fiori-generator-shared@0.13.105
    - @sap-ux/flp-config-inquirer@0.4.188
    - @sap-ux/system-access@0.7.11
    - @sap-ux/project-access@1.36.3

## 0.1.241

_Released: 2026-05-01T15:46:09Z_

### Patch Changes

- Updated dependencies [b2ffc7e]
    - @sap-ux/adp-tooling@0.18.128
    - @sap-ux/flp-config-inquirer@0.4.187

## 0.1.240

_Released: 2026-04-30T19:47:20Z_

### Patch Changes

- Updated dependencies [fcaa70c]
    - @sap-ux/adp-tooling@0.18.127
    - @sap-ux/flp-config-inquirer@0.4.186

## 0.1.239

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/system-access@0.7.10
    - @sap-ux/axios-extension@1.25.34
    - @sap-ux/adp-tooling@0.18.126
    - @sap-ux/fiori-generator-shared@0.13.104
    - @sap-ux/inquirer-common@0.11.43
    - @sap-ux/flp-config-inquirer@0.4.185
    - @sap-ux/project-access@1.36.2

## 0.1.238

_Released: 2026-04-30T13:10:33Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.125
- @sap-ux/flp-config-inquirer@0.4.184

## 0.1.237

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
- Updated dependencies [3945459]
    - @sap-ux/axios-extension@1.25.33
    - @sap-ux/project-access@1.36.1
    - @sap-ux/adp-tooling@0.18.124
    - @sap-ux/fiori-generator-shared@0.13.103
    - @sap-ux/flp-config-inquirer@0.4.183
    - @sap-ux/system-access@0.7.9
    - @sap-ux/inquirer-common@0.11.42

## 0.1.236

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/project-access@1.36.0
    - @sap-ux/adp-tooling@0.18.123
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.102
    - @sap-ux/flp-config-inquirer@0.4.182
    - @sap-ux/inquirer-common@0.11.41
    - @sap-ux/system-access@0.7.8

## 0.1.235

_Released: 2026-04-27T07:30:24Z_

### Patch Changes

- Updated dependencies [10847a1]
    - @sap-ux/adp-tooling@0.18.122
    - @sap-ux/flp-config-inquirer@0.4.181

## 0.1.234

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- Updated dependencies [03d3ea1]
    - @sap-ux/project-access@1.35.21
    - @sap-ux/adp-tooling@0.18.121
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.101
    - @sap-ux/flp-config-inquirer@0.4.180
    - @sap-ux/inquirer-common@0.11.40
    - @sap-ux/system-access@0.7.8

## 0.1.233

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.100
    - @sap-ux/adp-tooling@0.18.120
    - @sap-ux/flp-config-inquirer@0.4.179
    - @sap-ux/system-access@0.7.8
    - @sap-ux/inquirer-common@0.11.39

## 0.1.232

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.119
- @sap-ux/inquirer-common@0.11.38
- @sap-ux/flp-config-inquirer@0.4.178

## 0.1.231

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- Updated dependencies [67d1f8b]
    - @sap-ux/adp-tooling@0.18.118
    - @sap-ux/flp-config-inquirer@0.4.177
    - @sap-ux/fiori-generator-shared@0.13.99
    - @sap-ux/inquirer-common@0.11.37

## 0.1.230

_Released: 2026-04-15T08:11:32Z_

### Patch Changes

- Updated dependencies [8fb08a2]
    - @sap-ux/adp-tooling@0.18.117
    - @sap-ux/flp-config-inquirer@0.4.176

## 0.1.229

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/adp-tooling@0.18.116
    - @sap-ux/axios-extension@1.25.31
    - @sap-ux/fiori-generator-shared@0.13.98
    - @sap-ux/flp-config-inquirer@0.4.175
    - @sap-ux/inquirer-common@0.11.36
    - @sap-ux/system-access@0.7.7

## 0.1.228

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/adp-tooling@0.18.115
    - @sap-ux/axios-extension@1.25.30
    - @sap-ux/btp-utils@1.1.13
    - @sap-ux/inquirer-common@0.11.35
    - @sap-ux/flp-config-inquirer@0.4.174
    - @sap-ux/fiori-generator-shared@0.13.97
    - @sap-ux/system-access@0.7.6
    - @sap-ux/project-access@1.35.20

## 0.1.227

_Released: 2026-04-14T11:39:16Z_

### Patch Changes

- Updated dependencies [497317c]
    - @sap-ux/adp-tooling@0.18.114
    - @sap-ux/flp-config-inquirer@0.4.173

## 0.1.226

_Released: 2026-04-14T08:32:33Z_

### Patch Changes

- fa016e6: Error message when user is not logged in Cloud Foundry when starting FLP Config generator
  Change current label for environment prompt from "Cloud Foundry" to "SAP BTP, Cloud Foundry environment".

## 0.1.225

_Released: 2026-04-09T07:00:16Z_

### Patch Changes

- Updated dependencies [7a8613b]
    - @sap-ux/adp-tooling@0.18.113
    - @sap-ux/flp-config-inquirer@0.4.172

## 0.1.224

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
- Updated dependencies [f1e4481]
    - @sap-ux/axios-extension@1.25.29
    - @sap-ux/flp-config-inquirer@0.4.171
    - @sap-ux/inquirer-common@0.11.34
    - @sap-ux/logger@0.8.5
    - @sap-ux/adp-tooling@0.18.112
    - @sap-ux/fiori-generator-shared@0.13.96
    - @sap-ux/system-access@0.7.5
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/project-access@1.35.19
    - @sap-ux/store@1.5.13

## 0.1.223

_Released: 2026-04-07T11:09:34Z_

### Patch Changes

- Updated dependencies [1b10e9f]
    - @sap-ux/adp-tooling@0.18.111
    - @sap-ux/flp-config-inquirer@0.4.170

## 0.1.222

_Released: 2026-04-01T14:51:40Z_

### Patch Changes

- Updated dependencies [6b74074]
    - @sap-ux/adp-tooling@0.18.110
    - @sap-ux/flp-config-inquirer@0.4.169

## 0.1.221

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- Updated dependencies [3291f6c]
    - @sap-ux/project-access@1.35.18
    - @sap-ux/adp-tooling@0.18.109
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/fiori-generator-shared@0.13.95
    - @sap-ux/flp-config-inquirer@0.4.168
    - @sap-ux/inquirer-common@0.11.33
    - @sap-ux/system-access@0.7.4

## 0.1.220

_Released: 2026-04-01T06:34:51Z_

### Patch Changes

- 68b5523: feat: Adjust FLP configuration wizard for CF scenario
- Updated dependencies [68b5523]
    - @sap-ux/adp-tooling@0.18.108
    - @sap-ux/flp-config-inquirer@0.4.167

## 0.1.219

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(adp-flp-config-sub-generator): upgrade @sap-devx/yeoman-ui-types 1.22.0 → 1.23.0 (runtime dep); upgrade devDependencies (jest 30, i18next 25, @types/yeoman-generator 5.2.14)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/adp-tooling@0.18.107
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/feature-toggle@0.3.8
    - @sap-ux/fiori-generator-shared@0.13.94
    - @sap-ux/flp-config-inquirer@0.4.166
    - @sap-ux/inquirer-common@0.11.32
    - @sap-ux/logger@0.8.4
    - @sap-ux/store@1.5.12
    - @sap-ux/system-access@0.7.4
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/project-access@1.35.17

## 0.1.218

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.93
- @sap-ux/inquirer-common@0.11.31
- @sap-ux/flp-config-inquirer@0.4.165
- @sap-ux/adp-tooling@0.18.106

## 0.1.217

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/adp-tooling@0.18.105
    - @sap-ux/axios-extension@1.25.27
    - @sap-ux/fiori-generator-shared@0.13.92
    - @sap-ux/flp-config-inquirer@0.4.164
    - @sap-ux/inquirer-common@0.11.30
    - @sap-ux/system-access@0.7.3

## 0.1.216

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- Updated dependencies [b66e827]
    - @sap-ux/project-access@1.35.17
    - @sap-ux/adp-tooling@0.18.104
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/fiori-generator-shared@0.13.91
    - @sap-ux/flp-config-inquirer@0.4.163
    - @sap-ux/inquirer-common@0.11.29
    - @sap-ux/system-access@0.7.2

## 0.1.215

_Released: 2026-03-26T16:48:32Z_

### Patch Changes

- Updated dependencies [96a689b]
    - @sap-ux/adp-tooling@0.18.103
    - @sap-ux/flp-config-inquirer@0.4.162

## 0.1.214

_Released: 2026-03-26T15:15:10Z_

### Patch Changes

- Updated dependencies [3dcd3f7]
    - @sap-ux/adp-tooling@0.18.102
    - @sap-ux/flp-config-inquirer@0.4.161

## 0.1.213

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
    - @sap-ux/adp-tooling@0.18.101
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/fiori-generator-shared@0.13.90
    - @sap-ux/flp-config-inquirer@0.4.160
    - @sap-ux/inquirer-common@0.11.28
    - @sap-ux/logger@0.8.3
    - @sap-ux/project-access@1.35.16
    - @sap-ux/store@1.5.11
    - @sap-ux/system-access@0.7.2

## 0.1.212

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- Updated dependencies [f384ace]
    - @sap-ux/project-access@1.35.15
    - @sap-ux/adp-tooling@0.18.100
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/fiori-generator-shared@0.13.89
    - @sap-ux/flp-config-inquirer@0.4.159
    - @sap-ux/inquirer-common@0.11.27
    - @sap-ux/system-access@0.7.1

## 0.1.211

_Released: 2026-03-23T18:25:40Z_

### Patch Changes

- Updated dependencies [c0e05ab]
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/adp-tooling@0.18.99
    - @sap-ux/fiori-generator-shared@0.13.88
    - @sap-ux/flp-config-inquirer@0.4.158
    - @sap-ux/system-access@0.7.1

## 0.1.210

_Released: 2026-03-23T10:51:10Z_

### Patch Changes

- Updated dependencies [2cd2544]
    - @sap-ux/adp-tooling@0.18.98
    - @sap-ux/flp-config-inquirer@0.4.157

## 0.1.209

_Released: 2026-03-20T16:07:49Z_

### Patch Changes

- Updated dependencies [25e5177]
    - @sap-ux/system-access@0.7.0
    - @sap-ux/adp-tooling@0.18.97
    - @sap-ux/inquirer-common@0.11.26
    - @sap-ux/project-access@1.35.14
    - @sap-ux/flp-config-inquirer@0.4.156
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/fiori-generator-shared@0.13.88

## 0.1.208

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- Updated dependencies [ae6758f]
    - @sap-ux/fiori-generator-shared@0.13.87
    - @sap-ux/flp-config-inquirer@0.4.155
    - @sap-ux/inquirer-common@0.11.25
    - @sap-ux/adp-tooling@0.18.96

## 0.1.207

_Released: 2026-03-18T15:22:00Z_

### Patch Changes

- Updated dependencies [4f86250]
    - @sap-ux/adp-tooling@0.18.95
    - @sap-ux/flp-config-inquirer@0.4.154

## 0.1.206

_Released: 2026-03-17T08:35:25Z_

### Patch Changes

- Updated dependencies [3626b55]
    - @sap-ux/adp-tooling@0.18.94
    - @sap-ux/flp-config-inquirer@0.4.153

## 0.1.205

_Released: 2026-03-17T07:55:04Z_

### Patch Changes

- Updated dependencies [a854433]
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/adp-tooling@0.18.93
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/flp-config-inquirer@0.4.152
    - @sap-ux/system-access@0.6.66

## 0.1.204

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/adp-tooling@0.18.92
    - @sap-ux/axios-extension@1.25.23
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/system-access@0.6.65
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/flp-config-inquirer@0.4.151
    - @sap-ux/inquirer-common@0.11.24
    - @sap-ux/store@1.5.10

## 0.1.203

_Released: 2026-03-13T07:45:50Z_

### Patch Changes

- Updated dependencies [53af342]
    - @sap-ux/adp-tooling@0.18.91
    - @sap-ux/flp-config-inquirer@0.4.150

## 0.1.202

_Released: 2026-03-10T13:28:49Z_

### Patch Changes

- Updated dependencies [05f3f4c]
    - @sap-ux/adp-tooling@0.18.90
    - @sap-ux/flp-config-inquirer@0.4.149

## 0.1.201

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.89
- @sap-ux/inquirer-common@0.11.23
- @sap-ux/flp-config-inquirer@0.4.148

## 0.1.200

_Released: 2026-03-06T10:26:32Z_

### Patch Changes

- Updated dependencies [f14a3d1]
    - @sap-ux/adp-tooling@0.18.88
    - @sap-ux/flp-config-inquirer@0.4.147

## 0.1.199

_Released: 2026-03-05T23:21:37Z_

### Patch Changes

- Updated dependencies [2d21925]
    - @sap-ux/axios-extension@1.25.22
    - @sap-ux/adp-tooling@0.18.87
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/flp-config-inquirer@0.4.146
    - @sap-ux/system-access@0.6.64

## 0.1.198

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- Updated dependencies [d834713]
    - @sap-ux/project-access@1.35.13
    - @sap-ux/adp-tooling@0.18.86
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/flp-config-inquirer@0.4.145
    - @sap-ux/inquirer-common@0.11.22
    - @sap-ux/system-access@0.6.63

## 0.1.197

_Released: 2026-03-05T15:09:36Z_

### Patch Changes

- Updated dependencies [5d458c7]
    - @sap-ux/adp-tooling@0.18.85
    - @sap-ux/flp-config-inquirer@0.4.144

## 0.1.196

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- Updated dependencies [7c06ef0]
- Updated dependencies [83ca0e9]
- Updated dependencies [fdd57de]
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/inquirer-common@0.11.21
    - @sap-ux/project-access@1.35.12
    - @sap-ux/adp-tooling@0.18.84
    - @sap-ux/fiori-generator-shared@0.13.84
    - @sap-ux/flp-config-inquirer@0.4.143
    - @sap-ux/system-access@0.6.63

## 0.1.195

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- 5aff25c: fix(deps): update dependency fs-extra to v11
    - @sap-ux/adp-tooling@0.18.83
    - @sap-ux/inquirer-common@0.11.20
    - @sap-ux/flp-config-inquirer@0.4.142

## 0.1.194

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- f5f9a78: fix(deps): update dependency @sap-devx/yeoman-ui-types to v1.22.0
- 4fc1fe5: fix(deps): update dependency @jest/types to v30.2.0
- ac58145: fix(deps): update dependency fs-extra to v10.1.0
- Updated dependencies [f5f9a78]
- Updated dependencies [45d4797]
    - @sap-ux/adp-tooling@0.18.82
    - @sap-ux/flp-config-inquirer@0.4.141
    - @sap-ux/inquirer-common@0.11.19
    - @sap-ux/logger@0.8.2
    - @sap-ux/axios-extension@1.25.20
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/fiori-generator-shared@0.13.83
    - @sap-ux/project-access@1.35.11
    - @sap-ux/store@1.5.9
    - @sap-ux/system-access@0.6.62

## 0.1.193

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- Updated dependencies [2302698]
- Updated dependencies [96e9b9e]
    - @sap-ux/inquirer-common@0.11.18
    - @sap-ux/axios-extension@1.25.19
    - @sap-ux/adp-tooling@0.18.81
    - @sap-ux/flp-config-inquirer@0.4.140
    - @sap-ux/fiori-generator-shared@0.13.82
    - @sap-ux/system-access@0.6.61

## 0.1.192

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- Updated dependencies [c09b843]
    - @sap-ux/adp-tooling@0.18.80
    - @sap-ux/flp-config-inquirer@0.4.139
    - @sap-ux/project-access@1.35.11
    - @sap-ux/inquirer-common@0.11.17
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/fiori-generator-shared@0.13.82
    - @sap-ux/system-access@0.6.60

## 0.1.191

_Released: 2026-03-04T11:03:29Z_

### Patch Changes

- Updated dependencies [2d42592]
    - @sap-ux/adp-tooling@0.18.79
    - @sap-ux/flp-config-inquirer@0.4.138

## 0.1.190

_Released: 2026-03-03T08:27:12Z_

### Patch Changes

- Updated dependencies [4af92b5]
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/adp-tooling@0.18.78
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/flp-config-inquirer@0.4.137
    - @sap-ux/system-access@0.6.60

## 0.1.189

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/axios-extension@1.25.17
    - @sap-ux/project-access@1.35.10
    - @sap-ux/adp-tooling@0.18.77
    - @sap-ux/inquirer-common@0.11.16
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/flp-config-inquirer@0.4.136
    - @sap-ux/system-access@0.6.59

## 0.1.188

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/fiori-generator-shared@0.13.80
    - @sap-ux/flp-config-inquirer@0.4.135
    - @sap-ux/inquirer-common@0.11.15
    - @sap-ux/adp-tooling@0.18.76
    - @sap-ux/store@1.5.8
    - @sap-ux/system-access@0.6.58

## 0.1.187

_Released: 2026-02-25T14:21:41Z_

### Patch Changes

- Updated dependencies [ed1399d]
    - @sap-ux/adp-tooling@0.18.75
    - @sap-ux/flp-config-inquirer@0.4.134

## 0.1.186

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- Updated dependencies [c043712]
    - @sap-ux/adp-tooling@0.18.74
    - @sap-ux/axios-extension@1.25.16
    - @sap-ux/project-access@1.35.9
    - @sap-ux/flp-config-inquirer@0.4.133
    - @sap-ux/fiori-generator-shared@0.13.79
    - @sap-ux/system-access@0.6.57
    - @sap-ux/inquirer-common@0.11.14

## 0.1.185

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- Updated dependencies [0ecc5f1]
    - @sap-ux/project-access@1.35.8
    - @sap-ux/adp-tooling@0.18.73
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/fiori-generator-shared@0.13.78
    - @sap-ux/flp-config-inquirer@0.4.132
    - @sap-ux/inquirer-common@0.11.13
    - @sap-ux/system-access@0.6.56

## 0.1.184

_Released: 2026-02-23T15:13:48Z_

### Patch Changes

- Updated dependencies [ce9f074]
    - @sap-ux/adp-tooling@0.18.72
    - @sap-ux/flp-config-inquirer@0.4.131

## 0.1.183

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.71
- @sap-ux/project-access@1.35.7
- @sap-ux/flp-config-inquirer@0.4.130
- @sap-ux/inquirer-common@0.11.12
- @sap-ux/axios-extension@1.25.15
- @sap-ux/fiori-generator-shared@0.13.77
- @sap-ux/system-access@0.6.56

## 0.1.182

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- d588c26: fix(deps): update dependency rimraf to v6.1.3
- Updated dependencies [ff634b0]
- Updated dependencies [d588c26]
    - @sap-ux/inquirer-common@0.11.11
    - @sap-ux/adp-tooling@0.18.70
    - @sap-ux/feature-toggle@0.3.7
    - @sap-ux/system-access@0.6.56
    - @sap-ux/flp-config-inquirer@0.4.129
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/fiori-generator-shared@0.13.76

## 0.1.181

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/adp-tooling@0.18.69
    - @sap-ux/fiori-generator-shared@0.13.76
    - @sap-ux/flp-config-inquirer@0.4.128
    - @sap-ux/inquirer-common@0.11.10
    - @sap-ux/store@1.5.7
    - @sap-ux/system-access@0.6.55

## 0.1.180

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- c94cc8e: fix(deps): update dependency @vscode-logging/logger to v2.0.8
- Updated dependencies [c94cc8e]
- Updated dependencies [bb310dc]
- Updated dependencies [e5bc3ca]
    - @sap-ux/fiori-generator-shared@0.13.75
    - @sap-ux/inquirer-common@0.11.9
    - @sap-ux/project-access@1.35.6
    - @sap-ux/flp-config-inquirer@0.4.127
    - @sap-ux/adp-tooling@0.18.68
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/system-access@0.6.54

## 0.1.179

_Released: 2026-02-20T11:22:50Z_

### Patch Changes

- Updated dependencies [d1b13c4]
    - @sap-ux/adp-tooling@0.18.67
    - @sap-ux/flp-config-inquirer@0.4.126

## 0.1.178

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/project-access@1.35.5
    - @sap-ux/adp-tooling@0.18.66
    - @sap-ux/inquirer-common@0.11.8
    - @sap-ux/fiori-generator-shared@0.13.74
    - @sap-ux/flp-config-inquirer@0.4.125
    - @sap-ux/system-access@0.6.54

## 0.1.177

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/adp-tooling@0.18.65
    - @sap-ux/axios-extension@1.25.13
    - @sap-ux/fiori-generator-shared@0.13.73
    - @sap-ux/flp-config-inquirer@0.4.124
    - @sap-ux/inquirer-common@0.11.7
    - @sap-ux/system-access@0.6.53

## 0.1.176

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- e7f58d7: (ADP) Introduce Private Cloud feature
- Updated dependencies [bda7356]
- Updated dependencies [e7f58d7]
    - @sap-ux/axios-extension@1.25.12
    - @sap-ux/adp-tooling@0.18.64
    - @sap-ux/fiori-generator-shared@0.13.72
    - @sap-ux/flp-config-inquirer@0.4.123
    - @sap-ux/system-access@0.6.52
    - @sap-ux/project-access@1.35.4
    - @sap-ux/inquirer-common@0.11.6

## 0.1.175

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- Updated dependencies [9f94937]
    - @sap-ux/store@1.5.6
    - @sap-ux/adp-tooling@0.18.63
    - @sap-ux/fiori-generator-shared@0.13.71
    - @sap-ux/system-access@0.6.51
    - @sap-ux/flp-config-inquirer@0.4.122
    - @sap-ux/inquirer-common@0.11.5

## 0.1.174

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- 346f09c: feat: support reuse libraries in adaptation project for CF
- Updated dependencies [346f09c]
    - @sap-ux/adp-tooling@0.18.62
    - @sap-ux/project-access@1.35.3
    - @sap-ux/flp-config-inquirer@0.4.121
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/fiori-generator-shared@0.13.70
    - @sap-ux/inquirer-common@0.11.4
    - @sap-ux/system-access@0.6.50

## 0.1.173

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- Updated dependencies [d2b772d]
    - @sap-ux/project-access@1.35.2
    - @sap-ux/adp-tooling@0.18.61
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/fiori-generator-shared@0.13.69
    - @sap-ux/flp-config-inquirer@0.4.120
    - @sap-ux/inquirer-common@0.11.3
    - @sap-ux/system-access@0.6.50

## 0.1.172

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/inquirer-common@0.11.2
    - @sap-ux/adp-tooling@0.18.60
    - @sap-ux/btp-utils@1.1.8
    - @sap-ux/fiori-generator-shared@0.13.68
    - @sap-ux/flp-config-inquirer@0.4.119
    - @sap-ux/system-access@0.6.50
    - @sap-ux/project-access@1.35.1

## 0.1.171

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- Updated dependencies [1ad56d1]
    - @sap-ux/inquirer-common@0.11.1
    - @sap-ux/adp-tooling@0.18.59
    - @sap-ux/flp-config-inquirer@0.4.118

## 0.1.170

_Released: 2026-02-09T11:21:43Z_

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/inquirer-common@0.11.0
    - @sap-ux/project-access@1.35.0
    - @sap-ux/adp-tooling@0.18.58
    - @sap-ux/flp-config-inquirer@0.4.117
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/fiori-generator-shared@0.13.67
    - @sap-ux/system-access@0.6.49

## 0.1.169

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- Updated dependencies [467e6aa]
    - @sap-ux/project-access@1.34.7
    - @sap-ux/adp-tooling@0.18.57
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/fiori-generator-shared@0.13.66
    - @sap-ux/flp-config-inquirer@0.4.116
    - @sap-ux/system-access@0.6.49
    - @sap-ux/inquirer-common@0.10.26

## 0.1.168

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- Updated dependencies [38e215e]
    - @sap-ux/store@1.5.5
    - @sap-ux/adp-tooling@0.18.56
    - @sap-ux/fiori-generator-shared@0.13.65
    - @sap-ux/system-access@0.6.49
    - @sap-ux/flp-config-inquirer@0.4.115
    - @sap-ux/inquirer-common@0.10.25

## 0.1.167

_Released: 2026-02-05T13:02:56Z_

### Patch Changes

- Updated dependencies [df61c3a]
    - @sap-ux/adp-tooling@0.18.55
    - @sap-ux/flp-config-inquirer@0.4.114

## 0.1.166

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- Updated dependencies [83e3b70]
    - @sap-ux/store@1.5.4
    - @sap-ux/adp-tooling@0.18.54
    - @sap-ux/fiori-generator-shared@0.13.64
    - @sap-ux/system-access@0.6.48
    - @sap-ux/flp-config-inquirer@0.4.113
    - @sap-ux/inquirer-common@0.10.24

## 0.1.165

_Released: 2026-02-05T09:48:57Z_

### Patch Changes

- Updated dependencies [8a56942]
    - @sap-ux/adp-tooling@0.18.53
    - @sap-ux/flp-config-inquirer@0.4.112

## 0.1.164

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/fiori-generator-shared@0.13.63
    - @sap-ux/inquirer-common@0.10.23
    - @sap-ux/project-access@1.34.6
    - @sap-ux/flp-config-inquirer@0.4.111
    - @sap-ux/adp-tooling@0.18.52
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/system-access@0.6.47

## 0.1.163

_Released: 2026-02-05T06:48:22Z_

### Patch Changes

- f1e6ed6: fix: Incorrect Adaptation Project configuration for Cloud Foundry projects
- Updated dependencies [f1e6ed6]
    - @sap-ux/adp-tooling@0.18.51
    - @sap-ux/flp-config-inquirer@0.4.110

## 0.1.162

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- 9f11dd2: chore - address audit issues
- Updated dependencies [9f11dd2]
    - @sap-ux/inquirer-common@0.10.22
    - @sap-ux/feature-toggle@0.3.6
    - @sap-ux/system-access@0.6.47
    - @sap-ux/adp-tooling@0.18.50
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/flp-config-inquirer@0.4.109
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/fiori-generator-shared@0.13.62

## 0.1.161

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/axios-extension@1.25.9
    - @sap-ux/project-access@1.34.5
    - @sap-ux/adp-tooling@0.18.49
    - @sap-ux/fiori-generator-shared@0.13.61
    - @sap-ux/flp-config-inquirer@0.4.108
    - @sap-ux/system-access@0.6.46
    - @sap-ux/inquirer-common@0.10.21

## 0.1.160

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/axios-extension@1.25.8
    - @sap-ux/flp-config-inquirer@0.4.107
    - @sap-ux/inquirer-common@0.10.20
    - @sap-ux/logger@0.8.1
    - @sap-ux/adp-tooling@0.18.48
    - @sap-ux/fiori-generator-shared@0.13.60
    - @sap-ux/system-access@0.6.45
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/project-access@1.34.4
    - @sap-ux/store@1.5.3

## 0.1.159

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- Updated dependencies [6d71400]
    - @sap-ux/project-access@1.34.3
    - @sap-ux/adp-tooling@0.18.47
    - @sap-ux/inquirer-common@0.10.19
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/fiori-generator-shared@0.13.59
    - @sap-ux/flp-config-inquirer@0.4.106
    - @sap-ux/system-access@0.6.44

## 0.1.158

_Released: 2026-01-28T10:35:11Z_

### Patch Changes

- 6d1c7ff: fix: Improve error message for Adaptation Project FLP Config generator on older systems

## 0.1.157

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- Updated dependencies [be6ea11]
    - @sap-ux/store@1.5.2
    - @sap-ux/adp-tooling@0.18.46
    - @sap-ux/fiori-generator-shared@0.13.58
    - @sap-ux/system-access@0.6.44
    - @sap-ux/flp-config-inquirer@0.4.105
    - @sap-ux/inquirer-common@0.10.18

## 0.1.156

_Released: 2026-01-26T09:14:13Z_

### Patch Changes

- Updated dependencies [0492325]
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/adp-tooling@0.18.45
    - @sap-ux/fiori-generator-shared@0.13.57
    - @sap-ux/flp-config-inquirer@0.4.104
    - @sap-ux/system-access@0.6.43

## 0.1.155

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- Updated dependencies [c707af1]
    - @sap-ux/adp-tooling@0.18.44
    - @sap-ux/flp-config-inquirer@0.4.103
    - @sap-ux/fiori-generator-shared@0.13.57
    - @sap-ux/inquirer-common@0.10.17

## 0.1.154

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- d11943d: fix(deps): update dependency i18next to v25.8.0
- Updated dependencies [d11943d]
    - @sap-ux/adp-tooling@0.18.43
    - @sap-ux/fiori-generator-shared@0.13.56
    - @sap-ux/flp-config-inquirer@0.4.102
    - @sap-ux/inquirer-common@0.10.16

## 0.1.153

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- Updated dependencies [32f8644]
    - @sap-ux/store@1.5.1
    - @sap-ux/adp-tooling@0.18.42
    - @sap-ux/fiori-generator-shared@0.13.55
    - @sap-ux/system-access@0.6.42
    - @sap-ux/flp-config-inquirer@0.4.101
    - @sap-ux/inquirer-common@0.10.15

## 0.1.152

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.41
- @sap-ux/inquirer-common@0.10.14
- @sap-ux/flp-config-inquirer@0.4.100

## 0.1.151

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- Updated dependencies [be67fc4]
    - @sap-ux/project-access@1.34.2
    - @sap-ux/adp-tooling@0.18.40
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.54
    - @sap-ux/flp-config-inquirer@0.4.99
    - @sap-ux/system-access@0.6.41
    - @sap-ux/inquirer-common@0.10.13

## 0.1.150

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- Updated dependencies [c9fd939]
    - @sap-ux/store@1.5.0
    - @sap-ux/adp-tooling@0.18.39
    - @sap-ux/fiori-generator-shared@0.13.53
    - @sap-ux/system-access@0.6.41
    - @sap-ux/flp-config-inquirer@0.4.98
    - @sap-ux/inquirer-common@0.10.12

## 0.1.149

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- Updated dependencies [55ac9f0]
    - @sap-ux/project-access@1.34.1
    - @sap-ux/adp-tooling@0.18.38
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.52
    - @sap-ux/flp-config-inquirer@0.4.97
    - @sap-ux/system-access@0.6.40
    - @sap-ux/inquirer-common@0.10.11

## 0.1.148

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- Updated dependencies [b132944]
    - @sap-ux/project-access@1.34.0
    - @sap-ux/adp-tooling@0.18.37
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.51
    - @sap-ux/flp-config-inquirer@0.4.96
    - @sap-ux/system-access@0.6.40
    - @sap-ux/inquirer-common@0.10.10

## 0.1.147

_Released: 2026-01-14T13:30:42Z_

### Patch Changes

- Updated dependencies [ce4b29c]
    - @sap-ux/adp-tooling@0.18.36
    - @sap-ux/flp-config-inquirer@0.4.95

## 0.1.146

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- Updated dependencies [f13d1c2]
    - @sap-ux/project-access@1.33.2
    - @sap-ux/adp-tooling@0.18.35
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.50
    - @sap-ux/flp-config-inquirer@0.4.94
    - @sap-ux/system-access@0.6.40
    - @sap-ux/inquirer-common@0.10.9

## 0.1.145

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/inquirer-common@0.10.8
    - @sap-ux/project-access@1.33.1
    - @sap-ux/adp-tooling@0.18.34
    - @sap-ux/fiori-generator-shared@0.13.49
    - @sap-ux/flp-config-inquirer@0.4.93
    - @sap-ux/system-access@0.6.40

## 0.1.144

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- Updated dependencies [2204ad3]
    - @sap-ux/axios-extension@1.25.5
    - @sap-ux/inquirer-common@0.10.7
    - @sap-ux/adp-tooling@0.18.33
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/flp-config-inquirer@0.4.92
    - @sap-ux/system-access@0.6.39

## 0.1.143

_Released: 2026-01-07T16:03:58Z_

### Patch Changes

- Updated dependencies [4e0f204]
    - @sap-ux/axios-extension@1.25.4
    - @sap-ux/adp-tooling@0.18.32
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/flp-config-inquirer@0.4.91
    - @sap-ux/system-access@0.6.38

## 0.1.142

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- Updated dependencies [6382440]
    - @sap-ux/inquirer-common@0.10.6
    - @sap-ux/adp-tooling@0.18.31
    - @sap-ux/flp-config-inquirer@0.4.90

## 0.1.141

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- Updated dependencies [03598eb]
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/flp-config-inquirer@0.4.89
    - @sap-ux/inquirer-common@0.10.5
    - @sap-ux/adp-tooling@0.18.30

## 0.1.140

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- 62bb798: set conflicter option
- Updated dependencies [62bb798]
    - @sap-ux/fiori-generator-shared@0.13.47
    - @sap-ux/flp-config-inquirer@0.4.88
    - @sap-ux/inquirer-common@0.10.4
    - @sap-ux/adp-tooling@0.18.29

## 0.1.139

_Released: 2025-12-22T17:36:43Z_

### Patch Changes

- Updated dependencies [14a1bc2]
    - @sap-ux/axios-extension@1.25.3
    - @sap-ux/adp-tooling@0.18.28
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/flp-config-inquirer@0.4.87
    - @sap-ux/system-access@0.6.37

## 0.1.138

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0
    - @sap-ux/project-access@1.33.0
    - @sap-ux/adp-tooling@0.18.27
    - @sap-ux/axios-extension@1.25.2
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/inquirer-common@0.10.3
    - @sap-ux/store@1.4.2
    - @sap-ux/system-access@0.6.36
    - @sap-ux/flp-config-inquirer@0.4.86

## 0.1.137

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/flp-config-inquirer@0.4.85
    - @sap-ux/axios-extension@1.25.1
    - @sap-ux/inquirer-common@0.10.2
    - @sap-ux/project-access@1.32.17
    - @sap-ux/system-access@0.6.35
    - @sap-ux/adp-tooling@0.18.26
    - @sap-ux/logger@0.7.3
    - @sap-ux/store@1.4.1
    - @sap-ux/fiori-generator-shared@0.13.45
    - @sap-ux/btp-utils@1.1.6

## 0.1.136

_Released: 2025-12-18T13:13:52Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.25
- @sap-ux/inquirer-common@0.10.1
- @sap-ux/flp-config-inquirer@0.4.84

## 0.1.135

_Released: 2025-12-18T08:56:52Z_

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/axios-extension@1.25.0
    - @sap-ux/inquirer-common@0.10.0
    - @sap-ux/adp-tooling@0.18.24
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/flp-config-inquirer@0.4.83
    - @sap-ux/system-access@0.6.34

## 0.1.134

_Released: 2025-12-17T13:45:40Z_

### Patch Changes

- Updated dependencies [a79eb1b]
    - @sap-ux/adp-tooling@0.18.23
    - @sap-ux/flp-config-inquirer@0.4.82

## 0.1.133

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- Updated dependencies [ba58398]
    - @sap-ux/store@1.4.0
    - @sap-ux/system-access@0.6.33
    - @sap-ux/adp-tooling@0.18.22
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/flp-config-inquirer@0.4.81
    - @sap-ux/inquirer-common@0.9.17

## 0.1.132

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/fiori-generator-shared@0.13.43
    - @sap-ux/flp-config-inquirer@0.4.80
    - @sap-ux/axios-extension@1.24.6
    - @sap-ux/inquirer-common@0.9.16
    - @sap-ux/feature-toggle@0.3.5
    - @sap-ux/project-access@1.32.16
    - @sap-ux/system-access@0.6.32
    - @sap-ux/adp-tooling@0.18.21
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/logger@0.7.2
    - @sap-ux/store@1.3.5

## 0.1.131

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- Updated dependencies [7217d7d]
    - @sap-ux/project-access@1.32.15
    - @sap-ux/adp-tooling@0.18.20
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/fiori-generator-shared@0.13.42
    - @sap-ux/flp-config-inquirer@0.4.79
    - @sap-ux/system-access@0.6.31
    - @sap-ux/inquirer-common@0.9.15

## 0.1.130

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.19
- @sap-ux/inquirer-common@0.9.14
- @sap-ux/flp-config-inquirer@0.4.78

## 0.1.129

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- Updated dependencies [4bdced0]
    - @sap-ux/project-access@1.32.14
    - @sap-ux/adp-tooling@0.18.18
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/fiori-generator-shared@0.13.41
    - @sap-ux/flp-config-inquirer@0.4.77
    - @sap-ux/system-access@0.6.31
    - @sap-ux/inquirer-common@0.9.13

## 0.1.128

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- Updated dependencies [985223a]
    - @sap-ux/project-access@1.32.13
    - @sap-ux/adp-tooling@0.18.17
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/fiori-generator-shared@0.13.40
    - @sap-ux/flp-config-inquirer@0.4.76
    - @sap-ux/system-access@0.6.31
    - @sap-ux/inquirer-common@0.9.12

## 0.1.127

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues
- Updated dependencies [037a430]
    - @sap-ux/flp-config-inquirer@0.4.75
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/system-access@0.6.31
    - @sap-ux/adp-tooling@0.18.16
    - @sap-ux/store@1.3.4
    - @sap-ux/fiori-generator-shared@0.13.39
    - @sap-ux/inquirer-common@0.9.11

## 0.1.126

_Released: 2025-12-08T11:51:00Z_

### Patch Changes

- Updated dependencies [f71a139]
    - @sap-ux/axios-extension@1.24.4
    - @sap-ux/adp-tooling@0.18.15
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/flp-config-inquirer@0.4.74
    - @sap-ux/system-access@0.6.30

## 0.1.125

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- Updated dependencies [d202c17]
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/flp-config-inquirer@0.4.73
    - @sap-ux/inquirer-common@0.9.10
    - @sap-ux/adp-tooling@0.18.14

## 0.1.124

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- Updated dependencies [45fe64e]
    - @sap-ux/project-access@1.32.12
    - @sap-ux/adp-tooling@0.18.13
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/fiori-generator-shared@0.13.37
    - @sap-ux/flp-config-inquirer@0.4.72
    - @sap-ux/system-access@0.6.29
    - @sap-ux/inquirer-common@0.9.9

## 0.1.123

_Released: 2025-12-04T07:10:48Z_

### Patch Changes

- Updated dependencies [324d8ed]
    - @sap-ux/adp-tooling@0.18.12
    - @sap-ux/flp-config-inquirer@0.4.71

## 0.1.122

_Released: 2025-11-28T13:51:14Z_

### Patch Changes

- Updated dependencies [9c66de4]
    - @sap-ux/adp-tooling@0.18.11
    - @sap-ux/flp-config-inquirer@0.4.70

## 0.1.121

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- Updated dependencies [07725fe]
    - @sap-ux/project-access@1.32.11
    - @sap-ux/adp-tooling@0.18.10
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/fiori-generator-shared@0.13.36
    - @sap-ux/flp-config-inquirer@0.4.69
    - @sap-ux/system-access@0.6.29
    - @sap-ux/inquirer-common@0.9.8

## 0.1.120

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/adp-tooling@0.18.9
    - @sap-ux/inquirer-common@0.9.7
    - @sap-ux/fiori-generator-shared@0.13.35
    - @sap-ux/flp-config-inquirer@0.4.68
    - @sap-ux/system-access@0.6.29
    - @sap-ux/project-access@1.32.10

## 0.1.119

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- @sap-ux/adp-tooling@0.18.8
- @sap-ux/inquirer-common@0.9.6
- @sap-ux/flp-config-inquirer@0.4.67

## 0.1.118

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- Updated dependencies [597834f]
    - @sap-ux/inquirer-common@0.9.5
    - @sap-ux/adp-tooling@0.18.7
    - @sap-ux/flp-config-inquirer@0.4.66

## 0.1.117

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- Updated dependencies [7c09c8e]
- Updated dependencies [1c13c9c]
    - @sap-ux/project-access@1.32.9
    - @sap-ux/adp-tooling@0.18.6
    - @sap-ux/axios-extension@1.24.2
    - @sap-ux/fiori-generator-shared@0.13.34
    - @sap-ux/flp-config-inquirer@0.4.65
    - @sap-ux/system-access@0.6.28
    - @sap-ux/inquirer-common@0.9.4

## 0.1.116

_Released: 2025-11-21T15:52:30Z_

### Patch Changes

- Updated dependencies [6872b31]
    - @sap-ux/adp-tooling@0.18.5
    - @sap-ux/flp-config-inquirer@0.4.64

## 0.1.115

_Released: 2025-11-18T12:29:09Z_

### Patch Changes

- Updated dependencies [5475b5b]
    - @sap-ux/adp-tooling@0.18.4
    - @sap-ux/flp-config-inquirer@0.4.63

## 0.1.114

_Released: 2025-11-12T16:47:06Z_

### Patch Changes

- Updated dependencies [744fa93]
    - @sap-ux/adp-tooling@0.18.3
    - @sap-ux/flp-config-inquirer@0.4.62

## 0.1.113

_Released: 2025-11-12T13:11:21Z_

### Patch Changes

- 92ec778: feat: Replace existing inbounds scenario now replaces all inbounds in FLP configuration generator for ADP
- Updated dependencies [92ec778]
    - @sap-ux/adp-tooling@0.18.2
    - @sap-ux/flp-config-inquirer@0.4.61

## 0.1.112

_Released: 2025-11-12T08:08:16Z_

### Patch Changes

- Updated dependencies [3017ce7]
    - @sap-ux/adp-tooling@0.18.1
    - @sap-ux/flp-config-inquirer@0.4.60

## 0.1.111

_Released: 2025-11-10T14:56:50Z_

### Patch Changes

- Updated dependencies [aa2c7df]
    - @sap-ux/adp-tooling@0.18.0
    - @sap-ux/flp-config-inquirer@0.4.59

## 0.1.110

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- @sap-ux/adp-tooling@0.17.8
- @sap-ux/inquirer-common@0.9.3
- @sap-ux/flp-config-inquirer@0.4.58

## 0.1.109

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.33
- @sap-ux/inquirer-common@0.9.2
- @sap-ux/flp-config-inquirer@0.4.57
- @sap-ux/adp-tooling@0.17.7

## 0.1.108

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/fiori-generator-shared@0.13.32
    - @sap-ux/flp-config-inquirer@0.4.56
    - @sap-ux/inquirer-common@0.9.1
    - @sap-ux/feature-toggle@0.3.4
    - @sap-ux/project-access@1.32.8
    - @sap-ux/system-access@0.6.28
    - @sap-ux/adp-tooling@0.17.6
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/logger@0.7.1
    - @sap-ux/store@1.3.3
    - @sap-ux/axios-extension@1.24.2

## 0.1.107

_Released: 2025-11-03T10:50:00Z_

### Patch Changes

- Updated dependencies [4ddcff3]
    - @sap-ux/inquirer-common@0.9.0
    - @sap-ux/adp-tooling@0.17.5
    - @sap-ux/flp-config-inquirer@0.4.55

## 0.1.106

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- Updated dependencies [cc65eec]
    - @sap-ux/store@1.3.2
    - @sap-ux/adp-tooling@0.17.4
    - @sap-ux/fiori-generator-shared@0.13.31
    - @sap-ux/system-access@0.6.27
    - @sap-ux/flp-config-inquirer@0.4.54
    - @sap-ux/inquirer-common@0.8.10

## 0.1.105

_Released: 2025-10-30T10:09:21Z_

### Patch Changes

- Updated dependencies [3253294]
    - @sap-ux/axios-extension@1.24.1
    - @sap-ux/adp-tooling@0.17.3
    - @sap-ux/fiori-generator-shared@0.13.30
    - @sap-ux/flp-config-inquirer@0.4.53
    - @sap-ux/system-access@0.6.26

## 0.1.104

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- Updated dependencies [ae8dbc6]
    - @sap-ux/store@1.3.1
    - @sap-ux/adp-tooling@0.17.2
    - @sap-ux/fiori-generator-shared@0.13.30
    - @sap-ux/system-access@0.6.25
    - @sap-ux/flp-config-inquirer@0.4.52
    - @sap-ux/inquirer-common@0.8.9

## 0.1.103

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- Updated dependencies [36b0f19]
    - @sap-ux/store@1.3.0
    - @sap-ux/adp-tooling@0.17.1
    - @sap-ux/fiori-generator-shared@0.13.29
    - @sap-ux/system-access@0.6.24
    - @sap-ux/flp-config-inquirer@0.4.51
    - @sap-ux/inquirer-common@0.8.8

## 0.1.102

_Released: 2025-10-28T13:36:39Z_

### Patch Changes

- Updated dependencies [cdeb18b]
    - @sap-ux/axios-extension@1.24.0
    - @sap-ux/adp-tooling@0.17.0
    - @sap-ux/fiori-generator-shared@0.13.28
    - @sap-ux/flp-config-inquirer@0.4.50
    - @sap-ux/system-access@0.6.23

## 0.1.101

_Released: 2025-10-28T09:08:24Z_

### Patch Changes

- Updated dependencies [05ecba6]
    - @sap-ux/adp-tooling@0.16.14
    - @sap-ux/flp-config-inquirer@0.4.49

## 0.1.100

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- Updated dependencies [d895232]
    - @sap-ux/project-access@1.32.7
    - @sap-ux/adp-tooling@0.16.13
    - @sap-ux/axios-extension@1.23.1
    - @sap-ux/fiori-generator-shared@0.13.28
    - @sap-ux/flp-config-inquirer@0.4.48
    - @sap-ux/system-access@0.6.22
    - @sap-ux/inquirer-common@0.8.7

## 0.1.99

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- fa9580c: chore - Rimraf upgrade
- Updated dependencies [fa9580c]
    - @sap-ux/adp-tooling@0.16.12
    - @sap-ux/feature-toggle@0.3.3
    - @sap-ux/flp-config-inquirer@0.4.47
    - @sap-ux/axios-extension@1.23.1
    - @sap-ux/inquirer-common@0.8.6
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/system-access@0.6.22

## 0.1.98

_Released: 2025-10-22T12:44:17Z_

### Patch Changes

- Updated dependencies [27fb53e]
    - @sap-ux/adp-tooling@0.16.11
    - @sap-ux/flp-config-inquirer@0.4.46

## 0.1.97

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- Updated dependencies [ea0a942]
    - @sap-ux/project-access@1.32.6
    - @sap-ux/adp-tooling@0.16.10
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/flp-config-inquirer@0.4.45
    - @sap-ux/system-access@0.6.21
    - @sap-ux/inquirer-common@0.8.5

## 0.1.96

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- Updated dependencies [06bc541]
    - @sap-ux/inquirer-common@0.8.4
    - @sap-ux/adp-tooling@0.16.9
    - @sap-ux/flp-config-inquirer@0.4.44

## 0.1.95

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- Updated dependencies [c5d7915]
    - @sap-ux/project-access@1.32.5
    - @sap-ux/adp-tooling@0.16.8
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/fiori-generator-shared@0.13.26
    - @sap-ux/flp-config-inquirer@0.4.43
    - @sap-ux/system-access@0.6.21
    - @sap-ux/inquirer-common@0.8.3

## 0.1.94

_Released: 2025-10-17T14:58:57Z_

### Patch Changes

- Updated dependencies [233259c]
    - @sap-ux/adp-tooling@0.16.7
    - @sap-ux/flp-config-inquirer@0.4.42

## 0.1.93

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- Updated dependencies [f8c596d]
    - @sap-ux/store@1.2.1
    - @sap-ux/adp-tooling@0.16.6
    - @sap-ux/fiori-generator-shared@0.13.25
    - @sap-ux/system-access@0.6.21
    - @sap-ux/flp-config-inquirer@0.4.41
    - @sap-ux/inquirer-common@0.8.2

## 0.1.92

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- Updated dependencies [d4dabbd]
    - @sap-ux/fiori-generator-shared@0.13.24
    - @sap-ux/flp-config-inquirer@0.4.40
    - @sap-ux/inquirer-common@0.8.1
    - @sap-ux/adp-tooling@0.16.5

## 0.1.91

_Released: 2025-10-15T16:45:46Z_

### Patch Changes

- Updated dependencies [4053369]
    - @sap-ux/inquirer-common@0.8.0
    - @sap-ux/adp-tooling@0.16.4
    - @sap-ux/flp-config-inquirer@0.4.39

## 0.1.90

_Released: 2025-10-15T14:30:03Z_

### Patch Changes

- Updated dependencies [441be86]
    - @sap-ux/adp-tooling@0.16.3
    - @sap-ux/flp-config-inquirer@0.4.38

## 0.1.89

_Released: 2025-10-14T16:42:16Z_

### Patch Changes

- ee9af90: fix(adp)(vscode): SAP Fiori Launchpad Configuration step appears multiple times.

## 0.1.88

_Released: 2025-10-14T15:08:41Z_

### Patch Changes

- Updated dependencies [3e4bf96]
    - @sap-ux/adp-tooling@0.16.2
    - @sap-ux/flp-config-inquirer@0.4.37

## 0.1.87

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- Updated dependencies [bacaf93]
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/store@1.2.0
    - @sap-ux/fiori-generator-shared@0.13.23
    - @sap-ux/feature-toggle@0.3.2
    - @sap-ux/system-access@0.6.20
    - @sap-ux/adp-tooling@0.16.1
    - @sap-ux/flp-config-inquirer@0.4.36
    - @sap-ux/inquirer-common@0.7.51

## 0.1.86

_Released: 2025-10-13T14:40:48Z_

### Patch Changes

- Updated dependencies [247a5a9]
    - @sap-ux/adp-tooling@0.16.0
    - @sap-ux/flp-config-inquirer@0.4.35

## 0.1.85

_Released: 2025-10-13T07:04:12Z_

### Patch Changes

- Updated dependencies [1df9184]
    - @sap-ux/adp-tooling@0.15.38
    - @sap-ux/flp-config-inquirer@0.4.34

## 0.1.84

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.37
- @sap-ux/inquirer-common@0.7.50
- @sap-ux/flp-config-inquirer@0.4.33

## 0.1.83

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.36
- @sap-ux/project-access@1.32.4
- @sap-ux/flp-config-inquirer@0.4.32
- @sap-ux/axios-extension@1.22.10
- @sap-ux/fiori-generator-shared@0.13.22
- @sap-ux/system-access@0.6.19
- @sap-ux/inquirer-common@0.7.49

## 0.1.82

_Released: 2025-10-10T09:39:17Z_

### Patch Changes

- Updated dependencies [e015869]
    - @sap-ux/flp-config-inquirer@0.4.31
    - @sap-ux/adp-tooling@0.15.35

## 0.1.81

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.34
- @sap-ux/flp-config-inquirer@0.4.30
- @sap-ux/fiori-generator-shared@0.13.21
- @sap-ux/inquirer-common@0.7.48

## 0.1.80

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/fiori-generator-shared@0.13.20
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/inquirer-common@0.7.47
    - @sap-ux/project-access@1.32.3
    - @sap-ux/system-access@0.6.19
    - @sap-ux/adp-tooling@0.15.33
    - @sap-ux/btp-utils@1.1.4
    - @sap-ux/store@1.1.5
    - @sap-ux/flp-config-inquirer@0.4.29

## 0.1.79

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.32
- @sap-ux/project-access@1.32.2
- @sap-ux/flp-config-inquirer@0.4.28
- @sap-ux/axios-extension@1.22.9
- @sap-ux/fiori-generator-shared@0.13.19
- @sap-ux/system-access@0.6.18
- @sap-ux/inquirer-common@0.7.46

## 0.1.78

_Released: 2025-10-01T14:21:20Z_

### Patch Changes

- 487296c: fix: Wrong navigation between steps in FLP Configuration generator for ADP

## 0.1.77

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/adp-tooling@0.15.31
    - @sap-ux/axios-extension@1.22.9
    - @sap-ux/fiori-generator-shared@0.13.18
    - @sap-ux/flp-config-inquirer@0.4.27
    - @sap-ux/inquirer-common@0.7.45
    - @sap-ux/system-access@0.6.18

## 0.1.76

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/axios-extension@1.22.8
    - @sap-ux/inquirer-common@0.7.44
    - @sap-ux/btp-utils@1.1.2
    - @sap-ux/adp-tooling@0.15.30
    - @sap-ux/fiori-generator-shared@0.13.17
    - @sap-ux/flp-config-inquirer@0.4.26
    - @sap-ux/system-access@0.6.17
    - @sap-ux/project-access@1.32.1

## 0.1.75

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- Updated dependencies [f9b4afe]
    - @sap-ux/project-access@1.32.0
    - @sap-ux/adp-tooling@0.15.29
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/fiori-generator-shared@0.13.16
    - @sap-ux/flp-config-inquirer@0.4.25
    - @sap-ux/system-access@0.6.16
    - @sap-ux/inquirer-common@0.7.43

## 0.1.74

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- Updated dependencies [c385a76]
    - @sap-ux/project-access@1.31.0
    - @sap-ux/adp-tooling@0.15.28
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/fiori-generator-shared@0.13.15
    - @sap-ux/flp-config-inquirer@0.4.24
    - @sap-ux/system-access@0.6.16
    - @sap-ux/inquirer-common@0.7.42

## 0.1.73

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.27
- @sap-ux/project-access@1.30.14
- @sap-ux/flp-config-inquirer@0.4.23
- @sap-ux/axios-extension@1.22.7
- @sap-ux/fiori-generator-shared@0.13.14
- @sap-ux/system-access@0.6.16
- @sap-ux/inquirer-common@0.7.41

## 0.1.72

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- Updated dependencies [3c094af]
    - @sap-ux/fiori-generator-shared@0.13.13
    - @sap-ux/flp-config-inquirer@0.4.22
    - @sap-ux/inquirer-common@0.7.40
    - @sap-ux/adp-tooling@0.15.26

## 0.1.71

_Released: 2025-09-03T14:26:25Z_

### Patch Changes

- Updated dependencies [f46dd02]
    - @sap-ux/adp-tooling@0.15.25
    - @sap-ux/flp-config-inquirer@0.4.21

## 0.1.70

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- Updated dependencies [04d2103]
    - @sap-ux/feature-toggle@0.3.1
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/inquirer-common@0.7.39
    - @sap-ux/adp-tooling@0.15.24
    - @sap-ux/fiori-generator-shared@0.13.12
    - @sap-ux/flp-config-inquirer@0.4.20
    - @sap-ux/system-access@0.6.16

## 0.1.69

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- Updated dependencies [77c1459]
    - @sap-ux/store@1.1.4
    - @sap-ux/adp-tooling@0.15.23
    - @sap-ux/system-access@0.6.15
    - @sap-ux/flp-config-inquirer@0.4.19
    - @sap-ux/fiori-generator-shared@0.13.12
    - @sap-ux/inquirer-common@0.7.38

## 0.1.68

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/axios-extension@1.22.6
    - @sap-ux/inquirer-common@0.7.37
    - @sap-ux/btp-utils@1.1.1
    - @sap-ux/adp-tooling@0.15.22
    - @sap-ux/fiori-generator-shared@0.13.11
    - @sap-ux/flp-config-inquirer@0.4.18
    - @sap-ux/system-access@0.6.14
    - @sap-ux/project-access@1.30.13

## 0.1.67

_Released: 2025-08-25T12:19:51Z_

### Patch Changes

- Updated dependencies [384bb40]
    - @sap-ux/adp-tooling@0.15.21
    - @sap-ux/flp-config-inquirer@0.4.17

## 0.1.66

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- Updated dependencies [c6a0062]
    - @sap-ux/store@1.1.3
    - @sap-ux/adp-tooling@0.15.20
    - @sap-ux/system-access@0.6.13
    - @sap-ux/flp-config-inquirer@0.4.16
    - @sap-ux/fiori-generator-shared@0.13.10
    - @sap-ux/inquirer-common@0.7.36

## 0.1.65

_Released: 2025-08-20T12:18:39Z_

### Patch Changes

- Updated dependencies [0729936]
    - @sap-ux/adp-tooling@0.15.19
    - @sap-ux/flp-config-inquirer@0.4.15

## 0.1.64

_Released: 2025-08-20T06:12:11Z_

### Patch Changes

- Updated dependencies [9f84298]
    - @sap-ux/adp-tooling@0.15.18
    - @sap-ux/flp-config-inquirer@0.4.14

## 0.1.63

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- Updated dependencies [178dbea]
    - @sap-ux/adp-tooling@0.15.17
    - @sap-ux/flp-config-inquirer@0.4.13
    - @sap-ux/project-access@1.30.12
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/fiori-generator-shared@0.13.9
    - @sap-ux/system-access@0.6.12
    - @sap-ux/inquirer-common@0.7.35

## 0.1.62

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.16
- @sap-ux/project-access@1.30.11
- @sap-ux/flp-config-inquirer@0.4.12
- @sap-ux/axios-extension@1.22.5
- @sap-ux/fiori-generator-shared@0.13.8
- @sap-ux/system-access@0.6.12
- @sap-ux/inquirer-common@0.7.34

## 0.1.61

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.33
- @sap-ux/adp-tooling@0.15.15
- @sap-ux/flp-config-inquirer@0.4.11

## 0.1.60

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.7
- @sap-ux/inquirer-common@0.7.32
- @sap-ux/flp-config-inquirer@0.4.10
- @sap-ux/adp-tooling@0.15.14

## 0.1.59

_Released: 2025-08-04T07:58:35Z_

### Patch Changes

- Updated dependencies [98fbd93]
    - @sap-ux/adp-tooling@0.15.13
    - @sap-ux/flp-config-inquirer@0.4.9

## 0.1.58

_Released: 2025-08-01T13:45:39Z_

### Patch Changes

- Updated dependencies [9f10a60]
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/adp-tooling@0.15.12
    - @sap-ux/fiori-generator-shared@0.13.6
    - @sap-ux/flp-config-inquirer@0.4.8
    - @sap-ux/system-access@0.6.12

## 0.1.57

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.11
- @sap-ux/project-access@1.30.10
- @sap-ux/flp-config-inquirer@0.4.7
- @sap-ux/axios-extension@1.22.4
- @sap-ux/fiori-generator-shared@0.13.6
- @sap-ux/system-access@0.6.11
- @sap-ux/inquirer-common@0.7.31

## 0.1.56

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- Updated dependencies [9fa7f0b]
    - @sap-ux/inquirer-common@0.7.30
    - @sap-ux/adp-tooling@0.15.10
    - @sap-ux/flp-config-inquirer@0.4.6

## 0.1.55

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.9
- @sap-ux/project-access@1.30.9
- @sap-ux/flp-config-inquirer@0.4.5
- @sap-ux/axios-extension@1.22.4
- @sap-ux/fiori-generator-shared@0.13.5
- @sap-ux/system-access@0.6.11
- @sap-ux/inquirer-common@0.7.29

## 0.1.54

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- Updated dependencies [4e0bd83]
    - @sap-ux/project-access@1.30.8
    - @sap-ux/adp-tooling@0.15.8
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/fiori-generator-shared@0.13.4
    - @sap-ux/flp-config-inquirer@0.4.4
    - @sap-ux/system-access@0.6.11
    - @sap-ux/inquirer-common@0.7.28

## 0.1.53

_Released: 2025-07-28T08:36:50Z_

### Patch Changes

- Updated dependencies [ffac61c]
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/adp-tooling@0.15.7
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/flp-config-inquirer@0.4.3
    - @sap-ux/system-access@0.6.11

## 0.1.52

_Released: 2025-07-25T11:40:41Z_

### Patch Changes

- Updated dependencies [e25ee86]
    - @sap-ux/adp-tooling@0.15.6
    - @sap-ux/flp-config-inquirer@0.4.2

## 0.1.51

_Released: 2025-07-25T09:16:43Z_

### Patch Changes

- Updated dependencies [d4a45ae]
    - @sap-ux/adp-tooling@0.15.5
    - @sap-ux/flp-config-inquirer@0.4.1

## 0.1.50

_Released: 2025-07-24T09:25:40Z_

### Patch Changes

- Updated dependencies [089b56f]
    - @sap-ux/flp-config-inquirer@0.4.0

## 0.1.49

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- Updated dependencies [ca44076]
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/flp-config-inquirer@0.3.49
    - @sap-ux/inquirer-common@0.7.27
    - @sap-ux/adp-tooling@0.15.4

## 0.1.48

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.3
- @sap-ux/inquirer-common@0.7.26
- @sap-ux/flp-config-inquirer@0.3.48

## 0.1.47

_Released: 2025-07-17T13:47:26Z_

### Patch Changes

- @sap-ux/adp-tooling@0.15.2
- @sap-ux/flp-config-inquirer@0.3.47

## 0.1.46

_Released: 2025-07-17T08:59:54Z_

### Patch Changes

- Updated dependencies [52ac1b0]
    - @sap-ux/adp-tooling@0.15.1
    - @sap-ux/flp-config-inquirer@0.3.46

## 0.1.45

_Released: 2025-07-16T14:40:22Z_

### Patch Changes

- Updated dependencies [e53c1f8]
    - @sap-ux/adp-tooling@0.15.0
    - @sap-ux/flp-config-inquirer@0.3.45

## 0.1.44

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.25
- @sap-ux/adp-tooling@0.14.44
- @sap-ux/flp-config-inquirer@0.3.44

## 0.1.43

_Released: 2025-07-11T15:10:00Z_

### Patch Changes

- @sap-ux/adp-tooling@0.14.43
- @sap-ux/flp-config-inquirer@0.3.43

## 0.1.42

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- Updated dependencies [d75db00]
    - @sap-ux/fiori-generator-shared@0.13.2
    - @sap-ux/flp-config-inquirer@0.3.42
    - @sap-ux/inquirer-common@0.7.24
    - @sap-ux/adp-tooling@0.14.42

## 0.1.41

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- Updated dependencies [58cdce6]
    - @sap-ux/project-access@1.30.7
    - @sap-ux/adp-tooling@0.14.41
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/fiori-generator-shared@0.13.1
    - @sap-ux/flp-config-inquirer@0.3.41
    - @sap-ux/system-access@0.6.10
    - @sap-ux/inquirer-common@0.7.23

## 0.1.40

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- Updated dependencies [58abe82]
    - @sap-ux/fiori-generator-shared@0.13.0
    - @sap-ux/flp-config-inquirer@0.3.40
    - @sap-ux/inquirer-common@0.7.22
    - @sap-ux/adp-tooling@0.14.40

## 0.1.39

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/fiori-generator-shared@0.12.16
    - @sap-ux/flp-config-inquirer@0.3.39
    - @sap-ux/inquirer-common@0.7.21
    - @sap-ux/adp-tooling@0.14.39
    - @sap-ux/store@1.1.2
    - @sap-ux/system-access@0.6.10

## 0.1.38

_Released: 2025-07-04T10:48:56Z_

### Patch Changes

- e9beeb4: fix: Various bugs in FLP config generator for Adaptation Project
- Updated dependencies [e9beeb4]
    - @sap-ux/adp-tooling@0.14.38
    - @sap-ux/flp-config-inquirer@0.3.38

## 0.1.37

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- @sap-ux/adp-tooling@0.14.37
- @sap-ux/project-access@1.30.6
- @sap-ux/flp-config-inquirer@0.3.37
- @sap-ux/axios-extension@1.22.3
- @sap-ux/fiori-generator-shared@0.12.15
- @sap-ux/system-access@0.6.9
- @sap-ux/inquirer-common@0.7.20

## 0.1.36

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- Updated dependencies [7a4543e]
    - @sap-ux/project-access@1.30.5
    - @sap-ux/adp-tooling@0.14.36
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/fiori-generator-shared@0.12.14
    - @sap-ux/flp-config-inquirer@0.3.36
    - @sap-ux/system-access@0.6.9
    - @sap-ux/inquirer-common@0.7.19

## 0.1.35

_Released: 2025-07-02T05:46:03Z_

### Patch Changes

- Updated dependencies [6c2d08a]
    - @sap-ux/adp-tooling@0.14.35
    - @sap-ux/flp-config-inquirer@0.3.35

## 0.1.34

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
    - @sap-ux/fiori-generator-shared@0.12.13
    - @sap-ux/flp-config-inquirer@0.3.34
    - @sap-ux/inquirer-common@0.7.18
    - @sap-ux/adp-tooling@0.14.34

## 0.1.33

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- Updated dependencies [f75b89d]
    - @sap-ux/project-access@1.30.4
    - @sap-ux/adp-tooling@0.14.33
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/fiori-generator-shared@0.12.12
    - @sap-ux/flp-config-inquirer@0.3.33
    - @sap-ux/system-access@0.6.9
    - @sap-ux/inquirer-common@0.7.17

## 0.1.32

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- Updated dependencies [77b3b22]
    - @sap-ux/store@1.1.1
    - @sap-ux/adp-tooling@0.14.32
    - @sap-ux/system-access@0.6.9
    - @sap-ux/flp-config-inquirer@0.3.32
    - @sap-ux/fiori-generator-shared@0.12.11
    - @sap-ux/inquirer-common@0.7.16

## 0.1.31

_Released: 2025-06-25T10:51:12Z_

### Patch Changes

- Updated dependencies [83109eb]
    - @sap-ux/adp-tooling@0.14.31
    - @sap-ux/flp-config-inquirer@0.3.31

## 0.1.30

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- Updated dependencies [4fef16a]
    - @sap-ux/fiori-generator-shared@0.12.10
    - @sap-ux/flp-config-inquirer@0.3.30
    - @sap-ux/inquirer-common@0.7.15
    - @sap-ux/adp-tooling@0.14.30

## 0.1.29

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- f9ea9e3: feat: Enhance ADP FLP configuration generator
- Updated dependencies [f9ea9e3]
    - @sap-ux/adp-tooling@0.14.29
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/flp-config-inquirer@0.3.29
    - @sap-ux/system-access@0.6.8
    - @sap-ux/project-access@1.30.3
    - @sap-ux/fiori-generator-shared@0.12.9
    - @sap-ux/inquirer-common@0.7.14

## 0.1.28

_Released: 2025-06-23T22:19:01Z_

### Patch Changes

- Updated dependencies [14214a3]
    - @sap-ux/axios-extension@1.22.2
    - @sap-ux/adp-tooling@0.14.28
    - @sap-ux/system-access@0.6.7
    - @sap-ux/flp-config-inquirer@0.3.28

## 0.1.27

_Released: 2025-06-19T10:31:56Z_

### Patch Changes

- Updated dependencies [a9f1808]
    - @sap-ux/axios-extension@1.22.1
    - @sap-ux/adp-tooling@0.14.27
    - @sap-ux/system-access@0.6.6
    - @sap-ux/flp-config-inquirer@0.3.27

## 0.1.26

_Released: 2025-06-19T04:44:24Z_

### Patch Changes

- Updated dependencies [aaf0c14]
    - @sap-ux/axios-extension@1.22.0
    - @sap-ux/adp-tooling@0.14.26
    - @sap-ux/system-access@0.6.5
    - @sap-ux/flp-config-inquirer@0.3.26

## 0.1.25

_Released: 2025-06-17T13:40:19Z_

### Patch Changes

- @sap-ux/adp-tooling@0.14.25
- @sap-ux/flp-config-inquirer@0.3.25

## 0.1.24

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- Updated dependencies [163522f]
    - @sap-ux/fiori-generator-shared@0.12.8
    - @sap-ux/flp-config-inquirer@0.3.24
    - @sap-ux/inquirer-common@0.7.13
    - @sap-ux/adp-tooling@0.14.24

## 0.1.23

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- Updated dependencies [20cc54f]
    - @sap-ux/inquirer-common@0.7.12
    - @sap-ux/adp-tooling@0.14.23
    - @sap-ux/flp-config-inquirer@0.3.23

## 0.1.22

_Released: 2025-06-16T05:54:38Z_

### Patch Changes

- Updated dependencies [65edfba]
    - @sap-ux/adp-tooling@0.14.22
    - @sap-ux/flp-config-inquirer@0.3.22

## 0.1.21

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- @sap-ux/adp-tooling@0.14.21
- @sap-ux/inquirer-common@0.7.11
- @sap-ux/flp-config-inquirer@0.3.21

## 0.1.20

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- Updated dependencies [bf752f3]
    - @sap-ux/inquirer-common@0.7.10
    - @sap-ux/adp-tooling@0.14.20
    - @sap-ux/flp-config-inquirer@0.3.20

## 0.1.19

_Released: 2025-06-11T12:23:45Z_

### Patch Changes

- Updated dependencies [b45093b]
    - @sap-ux/axios-extension@1.21.4
    - @sap-ux/adp-tooling@0.14.19
    - @sap-ux/system-access@0.6.4
    - @sap-ux/flp-config-inquirer@0.3.19

## 0.1.18

_Released: 2025-06-10T17:08:16Z_

### Patch Changes

- Updated dependencies [4303f99]
    - @sap-ux/axios-extension@1.21.3
    - @sap-ux/adp-tooling@0.14.18
    - @sap-ux/system-access@0.6.3
    - @sap-ux/flp-config-inquirer@0.3.18

## 0.1.17

_Released: 2025-06-10T09:28:31Z_

### Patch Changes

- f4439f1: feat(generator-adp): Consume FLP generator and Deployment generator
- Updated dependencies [f4439f1]
    - @sap-ux/adp-tooling@0.14.17
    - @sap-ux/flp-config-inquirer@0.3.17

## 0.1.16

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- Updated dependencies [4e6c22e]
    - @sap-ux/fiori-generator-shared@0.12.7
    - @sap-ux/flp-config-inquirer@0.3.16
    - @sap-ux/inquirer-common@0.7.9
    - @sap-ux/adp-tooling@0.14.16

## 0.1.15

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- Updated dependencies [d6943aa]
    - @sap-ux/inquirer-common@0.7.8
    - @sap-ux/adp-tooling@0.14.15
    - @sap-ux/flp-config-inquirer@0.3.15

## 0.1.14

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- Updated dependencies [95a816d]
    - @sap-ux/fiori-generator-shared@0.12.6
    - @sap-ux/flp-config-inquirer@0.3.14
    - @sap-ux/inquirer-common@0.7.7
    - @sap-ux/adp-tooling@0.14.14

## 0.1.13

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- Updated dependencies [15ec5c4]
    - @sap-ux/fiori-generator-shared@0.12.5
    - @sap-ux/flp-config-inquirer@0.3.13
    - @sap-ux/inquirer-common@0.7.6
    - @sap-ux/adp-tooling@0.14.13

## 0.1.12

_Released: 2025-06-04T10:59:54Z_

### Patch Changes

- Updated dependencies [61d4060]
    - @sap-ux/axios-extension@1.21.2
    - @sap-ux/adp-tooling@0.14.12
    - @sap-ux/system-access@0.6.2
    - @sap-ux/flp-config-inquirer@0.3.12

## 0.1.11

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- Updated dependencies [91726b0]
    - @sap-ux/fiori-generator-shared@0.12.4
    - @sap-ux/flp-config-inquirer@0.3.11
    - @sap-ux/inquirer-common@0.7.5
    - @sap-ux/adp-tooling@0.14.11

## 0.1.10

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- Updated dependencies [61ea5c0]
    - @sap-ux/adp-tooling@0.14.10
    - @sap-ux/flp-config-inquirer@0.3.10
    - @sap-ux/project-access@1.30.2
    - @sap-ux/axios-extension@1.21.1
    - @sap-ux/fiori-generator-shared@0.12.3
    - @sap-ux/system-access@0.6.1
    - @sap-ux/inquirer-common@0.7.4

## 0.1.9

_Released: 2025-05-29T08:13:17Z_

### Patch Changes

- @sap-ux/adp-tooling@0.14.9
- @sap-ux/flp-config-inquirer@0.3.9

## 0.1.8

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- Updated dependencies [ac55cca]
    - @sap-ux/fiori-generator-shared@0.12.2
    - @sap-ux/flp-config-inquirer@0.3.8
    - @sap-ux/inquirer-common@0.7.3
    - @sap-ux/adp-tooling@0.14.8

## 0.1.7

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- Updated dependencies [b3fe5b8]
    - @sap-ux/inquirer-common@0.7.2
    - @sap-ux/adp-tooling@0.14.7
    - @sap-ux/flp-config-inquirer@0.3.7

## 0.1.6

_Released: 2025-05-26T11:57:48Z_

### Patch Changes

- @sap-ux/adp-tooling@0.14.6
- @sap-ux/flp-config-inquirer@0.3.6

## 0.1.5

_Released: 2025-05-23T13:35:39Z_

### Patch Changes

- Updated dependencies [2224d63]
    - @sap-ux/axios-extension@1.21.1
    - @sap-ux/adp-tooling@0.14.5
    - @sap-ux/system-access@0.6.1
    - @sap-ux/flp-config-inquirer@0.3.5

## 0.1.4

_Released: 2025-05-23T12:26:54Z_

### Patch Changes

- Updated dependencies [8e44d02]
    - @sap-ux/adp-tooling@0.14.4
    - @sap-ux/flp-config-inquirer@0.3.4

## 0.1.3

_Released: 2025-05-22T16:20:10Z_

### Patch Changes

- @sap-ux/adp-tooling@0.14.3
- @sap-ux/flp-config-inquirer@0.3.3

## 0.1.2

_Released: 2025-05-15T14:05:09Z_

### Patch Changes

- Updated dependencies [5f3aa03]
    - @sap-ux/adp-tooling@0.14.2
    - @sap-ux/flp-config-inquirer@0.3.2

## 0.1.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- Updated dependencies [66b88e1]
    - @sap-ux/inquirer-common@0.7.1
    - @sap-ux/adp-tooling@0.14.1
    - @sap-ux/project-access@1.30.1
    - @sap-ux/flp-config-inquirer@0.3.1
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/fiori-generator-shared@0.12.1
    - @sap-ux/system-access@0.6.0

## 0.1.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/fiori-generator-shared@0.12.0
    - @sap-ux/flp-config-inquirer@0.3.0
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/inquirer-common@0.7.0
    - @sap-ux/feature-toggle@0.3.0
    - @sap-ux/project-access@1.30.0
    - @sap-ux/system-access@0.6.0
    - @sap-ux/adp-tooling@0.14.0
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/logger@0.7.0
    - @sap-ux/store@1.1.0

## 0.0.61

_Released: 2025-05-14T12:10:48Z_

### Patch Changes

- Updated dependencies [2ba9fe9]
    - @sap-ux/adp-tooling@0.13.45
    - @sap-ux/flp-config-inquirer@0.2.90

## 0.0.60

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- Updated dependencies [5585f0d]
    - @sap-ux/feature-toggle@0.2.4
    - @sap-ux/axios-extension@1.20.3
    - @sap-ux/inquirer-common@0.6.43
    - @sap-ux/adp-tooling@0.13.44
    - @sap-ux/system-access@0.5.39
    - @sap-ux/flp-config-inquirer@0.2.89

## 0.0.59

_Released: 2025-05-08T10:12:31Z_

### Patch Changes

- Updated dependencies [6cb23c8]
    - @sap-ux/adp-tooling@0.13.43
    - @sap-ux/flp-config-inquirer@0.2.88

## 0.0.58

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- Updated dependencies [ea0e2c0]
    - @sap-ux/project-access@1.29.22
    - @sap-ux/adp-tooling@0.13.42
    - @sap-ux/axios-extension@1.20.2
    - @sap-ux/fiori-generator-shared@0.11.3
    - @sap-ux/flp-config-inquirer@0.2.87
    - @sap-ux/system-access@0.5.38
    - @sap-ux/inquirer-common@0.6.42

## 0.0.57

_Released: 2025-05-02T10:00:21Z_

### Patch Changes

- Updated dependencies [1a01c5e]
    - @sap-ux/axios-extension@1.20.2
    - @sap-ux/adp-tooling@0.13.41
    - @sap-ux/system-access@0.5.38
    - @sap-ux/flp-config-inquirer@0.2.86

## 0.0.56

_Released: 2025-05-02T07:45:43Z_

### Patch Changes

- Updated dependencies [9e7fa23]
    - @sap-ux/adp-tooling@0.13.40
    - @sap-ux/flp-config-inquirer@0.2.85

## 0.0.55

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.41
- @sap-ux/adp-tooling@0.13.39
- @sap-ux/flp-config-inquirer@0.2.84

## 0.0.54

_Released: 2025-04-30T10:38:47Z_

### Patch Changes

- @sap-ux/adp-tooling@0.13.38
- @sap-ux/flp-config-inquirer@0.2.83

## 0.0.53

_Released: 2025-04-30T08:50:36Z_

### Patch Changes

- Updated dependencies [a3a43b2]
    - @sap-ux/axios-extension@1.20.1
    - @sap-ux/adp-tooling@0.13.37
    - @sap-ux/system-access@0.5.37
    - @sap-ux/flp-config-inquirer@0.2.82

## 0.0.52

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.40
- @sap-ux/adp-tooling@0.13.36
- @sap-ux/flp-config-inquirer@0.2.81

## 0.0.51

_Released: 2025-04-25T13:08:37Z_

### Patch Changes

- Updated dependencies [258ecca]
    - @sap-ux/adp-tooling@0.13.35
    - @sap-ux/flp-config-inquirer@0.2.80

## 0.0.50

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- @sap-ux/adp-tooling@0.13.34
- @sap-ux/project-access@1.29.21
- @sap-ux/flp-config-inquirer@0.2.79
- @sap-ux/axios-extension@1.20.0
- @sap-ux/fiori-generator-shared@0.11.2
- @sap-ux/system-access@0.5.36
- @sap-ux/inquirer-common@0.6.39

## 0.0.49

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- Updated dependencies [294bbe3]
    - @sap-ux/project-access@1.29.20
    - @sap-ux/adp-tooling@0.13.33
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/fiori-generator-shared@0.11.1
    - @sap-ux/flp-config-inquirer@0.2.78
    - @sap-ux/system-access@0.5.36
    - @sap-ux/inquirer-common@0.6.38

## 0.0.48

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/fiori-generator-shared@0.11.0
    - @sap-ux/flp-config-inquirer@0.2.77
    - @sap-ux/inquirer-common@0.6.37
    - @sap-ux/adp-tooling@0.13.32
    - @sap-ux/project-access@1.29.19
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/system-access@0.5.36

## 0.0.47

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.36
- @sap-ux/adp-tooling@0.13.31
- @sap-ux/flp-config-inquirer@0.2.76

## 0.0.46

_Released: 2025-04-17T09:03:34Z_

### Patch Changes

- Updated dependencies [2db2c33]
    - @sap-ux/adp-tooling@0.13.30
    - @sap-ux/flp-config-inquirer@0.2.75

## 0.0.45

_Released: 2025-04-15T14:18:17Z_

### Patch Changes

- Updated dependencies [28c6594]
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/adp-tooling@0.13.29
    - @sap-ux/system-access@0.5.36
    - @sap-ux/flp-config-inquirer@0.2.74

## 0.0.44

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.10.2
- @sap-ux/inquirer-common@0.6.35
- @sap-ux/flp-config-inquirer@0.2.73
- @sap-ux/adp-tooling@0.13.28

## 0.0.43

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3
    - @sap-ux/adp-tooling@0.13.27
    - @sap-ux/axios-extension@1.19.3
    - @sap-ux/fiori-generator-shared@0.10.1
    - @sap-ux/flp-config-inquirer@0.2.72
    - @sap-ux/inquirer-common@0.6.34
    - @sap-ux/system-access@0.5.35

## 0.0.42

_Released: 2025-04-11T08:09:06Z_

### Patch Changes

- Updated dependencies [c4278fb]
    - @sap-ux/adp-tooling@0.13.26
    - @sap-ux/flp-config-inquirer@0.2.71

## 0.0.41

_Released: 2025-04-10T13:52:38Z_

### Patch Changes

- Updated dependencies [23e055a]
    - @sap-ux/fiori-generator-shared@0.10.0
    - @sap-ux/flp-config-inquirer@0.2.70
    - @sap-ux/inquirer-common@0.6.33
    - @sap-ux/adp-tooling@0.13.25

## 0.0.40

_Released: 2025-04-09T06:44:54Z_

### Patch Changes

- Updated dependencies [c81864a]
    - @sap-ux/adp-tooling@0.13.24
    - @sap-ux/flp-config-inquirer@0.2.69

## 0.0.39

_Released: 2025-04-08T13:20:49Z_

### Patch Changes

- Updated dependencies [4f0eaae]
    - @sap-ux/adp-tooling@0.13.23
    - @sap-ux/flp-config-inquirer@0.2.68

## 0.0.38

_Released: 2025-03-30T09:30:38Z_

### Patch Changes

- Updated dependencies [fbdf2d0]
    - @sap-ux/adp-tooling@0.13.22
    - @sap-ux/flp-config-inquirer@0.2.67

## 0.0.37

_Released: 2025-03-26T12:15:41Z_

### Patch Changes

- Updated dependencies [ced5edf]
    - @sap-ux/axios-extension@1.19.2
    - @sap-ux/inquirer-common@0.6.32
    - @sap-ux/adp-tooling@0.13.21
    - @sap-ux/system-access@0.5.34
    - @sap-ux/flp-config-inquirer@0.2.66

## 0.0.36

_Released: 2025-03-26T09:06:26Z_

### Patch Changes

- @sap-ux/adp-tooling@0.13.20
- @sap-ux/flp-config-inquirer@0.2.65

## 0.0.35

_Released: 2025-03-25T15:09:56Z_

### Patch Changes

- Updated dependencies [93f07bc]
    - @sap-ux/adp-tooling@0.13.19
    - @sap-ux/flp-config-inquirer@0.2.64

## 0.0.34

_Released: 2025-03-22T09:43:02Z_

### Patch Changes

- @sap-ux/adp-tooling@0.13.18
- @sap-ux/flp-config-inquirer@0.2.63

## 0.0.33

_Released: 2025-03-19T11:14:07Z_

### Patch Changes

- Updated dependencies [e754cb0]
    - @sap-ux/adp-tooling@0.13.17
    - @sap-ux/flp-config-inquirer@0.2.62

## 0.0.32

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- Updated dependencies [c3ebc82]
    - @sap-ux/project-access@1.29.18
    - @sap-ux/adp-tooling@0.13.16
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/fiori-generator-shared@0.9.11
    - @sap-ux/flp-config-inquirer@0.2.61
    - @sap-ux/system-access@0.5.33
    - @sap-ux/inquirer-common@0.6.31

## 0.0.31

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- @sap-ux/adp-tooling@0.13.15
- @sap-ux/project-access@1.29.17
- @sap-ux/flp-config-inquirer@0.2.60
- @sap-ux/axios-extension@1.19.1
- @sap-ux/fiori-generator-shared@0.9.10
- @sap-ux/system-access@0.5.33
- @sap-ux/inquirer-common@0.6.30

## 0.0.30

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/btp-utils@1.0.2
    - @sap-ux/inquirer-common@0.6.29
    - @sap-ux/adp-tooling@0.13.14
    - @sap-ux/system-access@0.5.33
    - @sap-ux/fiori-generator-shared@0.9.9
    - @sap-ux/flp-config-inquirer@0.2.59
    - @sap-ux/project-access@1.29.16

## 0.0.29

_Released: 2025-03-06T16:16:20Z_

### Patch Changes

- Updated dependencies [1ce7fe9]
    - @sap-ux/project-access@1.29.15
    - @sap-ux/adp-tooling@0.13.13
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/fiori-generator-shared@0.9.8
    - @sap-ux/flp-config-inquirer@0.2.58
    - @sap-ux/system-access@0.5.32
    - @sap-ux/inquirer-common@0.6.28

## 0.0.28

_Released: 2025-03-06T08:13:39Z_

### Patch Changes

- Updated dependencies [1c07ab9]
    - @sap-ux/adp-tooling@0.13.12
    - @sap-ux/flp-config-inquirer@0.2.57

## 0.0.27

_Released: 2025-03-05T11:16:53Z_

### Patch Changes

- Updated dependencies [3cc8f8a]
    - @sap-ux/project-access@1.29.14
    - @sap-ux/adp-tooling@0.13.11
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/fiori-generator-shared@0.9.7
    - @sap-ux/flp-config-inquirer@0.2.56
    - @sap-ux/system-access@0.5.32
    - @sap-ux/inquirer-common@0.6.27

## 0.0.26

_Released: 2025-03-05T09:53:57Z_

### Patch Changes

- Updated dependencies [14bec21]
    - @sap-ux/adp-tooling@0.13.10
    - @sap-ux/flp-config-inquirer@0.2.55

## 0.0.25

_Released: 2025-03-05T09:14:02Z_

### Patch Changes

- @sap-ux/adp-tooling@0.13.9
- @sap-ux/project-access@1.29.13
- @sap-ux/flp-config-inquirer@0.2.54
- @sap-ux/axios-extension@1.19.0
- @sap-ux/fiori-generator-shared@0.9.6
- @sap-ux/system-access@0.5.32
- @sap-ux/inquirer-common@0.6.26

## 0.0.24

_Released: 2025-03-04T08:55:15Z_

### Patch Changes

- @sap-ux/adp-tooling@0.13.8
- @sap-ux/project-access@1.29.12
- @sap-ux/flp-config-inquirer@0.2.53
- @sap-ux/axios-extension@1.19.0
- @sap-ux/fiori-generator-shared@0.9.5
- @sap-ux/system-access@0.5.32
- @sap-ux/inquirer-common@0.6.25

## 0.0.23

_Released: 2025-03-03T11:06:12Z_

### Patch Changes

- Updated dependencies [d47a1b1]
    - @sap-ux/fiori-generator-shared@0.9.4
    - @sap-ux/flp-config-inquirer@0.2.52
    - @sap-ux/inquirer-common@0.6.24
    - @sap-ux/adp-tooling@0.13.7

## 0.0.22

_Released: 2025-03-03T08:50:39Z_

### Patch Changes

- Updated dependencies [aaa432a]
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/adp-tooling@0.13.6
    - @sap-ux/system-access@0.5.32
    - @sap-ux/flp-config-inquirer@0.2.51

## 0.0.21

_Released: 2025-02-28T15:10:48Z_

### Patch Changes

- Updated dependencies [0f35b4b]
    - @sap-ux/project-access@1.29.11
    - @sap-ux/adp-tooling@0.13.5
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/fiori-generator-shared@0.9.3
    - @sap-ux/flp-config-inquirer@0.2.50
    - @sap-ux/system-access@0.5.31
    - @sap-ux/inquirer-common@0.6.23

## 0.0.20

_Released: 2025-02-28T08:16:02Z_

### Patch Changes

- Updated dependencies [78dd2c2]
    - @sap-ux/adp-tooling@0.13.4
    - @sap-ux/flp-config-inquirer@0.2.49

## 0.0.19

_Released: 2025-02-27T19:24:50Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.22
- @sap-ux/adp-tooling@0.13.3
- @sap-ux/flp-config-inquirer@0.2.48

## 0.0.18

_Released: 2025-02-27T14:15:03Z_

### Patch Changes

- 4b8577f: fix: usage of static webapp path
- Updated dependencies [4b8577f]
    - @sap-ux/adp-tooling@0.13.2
    - @sap-ux/flp-config-inquirer@0.2.47
    - @sap-ux/fiori-generator-shared@0.9.2
    - @sap-ux/inquirer-common@0.6.21
    - @sap-ux/project-access@1.29.10
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/system-access@0.5.31

## 0.0.17

_Released: 2025-02-27T08:22:17Z_

### Patch Changes

- Updated dependencies [c8c292c]
    - @sap-ux/project-access@1.29.9
    - @sap-ux/adp-tooling@0.13.1
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/fiori-generator-shared@0.9.1
    - @sap-ux/flp-config-inquirer@0.2.46
    - @sap-ux/system-access@0.5.31
    - @sap-ux/inquirer-common@0.6.20

## 0.0.16

_Released: 2025-02-26T11:38:25Z_

### Patch Changes

- Updated dependencies [127bd12]
    - @sap-ux/adp-tooling@0.13.0
    - @sap-ux/flp-config-inquirer@0.2.45

## 0.0.15

_Released: 2025-02-24T09:17:17Z_

### Patch Changes

- Updated dependencies [fffc3a7]
    - @sap-ux/fiori-generator-shared@0.9.0
    - @sap-ux/flp-config-inquirer@0.2.44
    - @sap-ux/inquirer-common@0.6.19
    - @sap-ux/adp-tooling@0.12.138

## 0.0.14

_Released: 2025-02-20T16:17:08Z_

### Patch Changes

- Updated dependencies [df8d790]
    - @sap-ux/adp-tooling@0.12.137
    - @sap-ux/flp-config-inquirer@0.2.43

## 0.0.13

_Released: 2025-02-19T07:51:13Z_

### Patch Changes

- Updated dependencies [bb38bef]
    - @sap-ux/adp-tooling@0.12.136
    - @sap-ux/flp-config-inquirer@0.2.42

## 0.0.12

_Released: 2025-02-18T18:24:37Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.135
- @sap-ux/flp-config-inquirer@0.2.41

## 0.0.11

_Released: 2025-02-18T13:48:13Z_

### Patch Changes

- Updated dependencies [8930179]
    - @sap-ux/adp-tooling@0.12.134
    - @sap-ux/flp-config-inquirer@0.2.40

## 0.0.10

_Released: 2025-02-17T16:12:15Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.133
- @sap-ux/flp-config-inquirer@0.2.39

## 0.0.9

_Released: 2025-02-17T13:42:22Z_

### Patch Changes

- Updated dependencies [c50e09f]
    - @sap-ux/project-access@1.29.8
    - @sap-ux/adp-tooling@0.12.132
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/fiori-generator-shared@0.8.1
    - @sap-ux/flp-config-inquirer@0.2.38
    - @sap-ux/system-access@0.5.31
    - @sap-ux/inquirer-common@0.6.18

## 0.0.8

_Released: 2025-02-17T11:44:22Z_

### Patch Changes

- Updated dependencies [4fd3029]
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/adp-tooling@0.12.131
    - @sap-ux/system-access@0.5.31
    - @sap-ux/flp-config-inquirer@0.2.37

## 0.0.7

_Released: 2025-02-14T10:07:13Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.130
- @sap-ux/flp-config-inquirer@0.2.36

## 0.0.6

_Released: 2025-02-13T17:39:11Z_

### Patch Changes

- Updated dependencies [fb4e328]
    - @sap-ux/fiori-generator-shared@0.8.0
    - @sap-ux/flp-config-inquirer@0.2.35
    - @sap-ux/inquirer-common@0.6.17
    - @sap-ux/adp-tooling@0.12.129

## 0.0.5

_Released: 2025-02-13T10:58:34Z_

### Patch Changes

- Updated dependencies [2c0d657]
    - @sap-ux/project-access@1.29.7
    - @sap-ux/adp-tooling@0.12.128
    - @sap-ux/axios-extension@1.18.5
    - @sap-ux/fiori-generator-shared@0.7.29
    - @sap-ux/flp-config-inquirer@0.2.34
    - @sap-ux/system-access@0.5.30
    - @sap-ux/inquirer-common@0.6.16

## 0.0.4

_Released: 2025-02-07T19:58:32Z_

### Patch Changes

- @sap-ux/adp-tooling@0.12.127
- @sap-ux/project-access@1.29.6
- @sap-ux/flp-config-inquirer@0.2.33
- @sap-ux/axios-extension@1.18.5
- @sap-ux/fiori-generator-shared@0.7.28
- @sap-ux/system-access@0.5.30
- @sap-ux/inquirer-common@0.6.15

## 0.0.3

_Released: 2025-02-06T22:08:41Z_

### Patch Changes

- Updated dependencies [59453ba]
    - @sap-ux/adp-tooling@0.12.126
    - @sap-ux/flp-config-inquirer@0.2.32

## 0.0.2

_Released: 2025-02-05T17:08:20Z_

### Patch Changes

- 78bc772: Introduce ADP FLP config generator
- Updated dependencies [78bc772]
    - @sap-ux/adp-tooling@0.12.125
    - @sap-ux/flp-config-inquirer@0.2.31
    - @sap-ux/project-access@1.29.5
    - @sap-ux/axios-extension@1.18.5
    - @sap-ux/fiori-generator-shared@0.7.27
    - @sap-ux/system-access@0.5.30
    - @sap-ux/inquirer-common@0.6.14
