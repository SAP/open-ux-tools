# @sap-ux/cf-deploy-config-sub-generator

## 1.0.78

### Patch Changes

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.64 → 1.0.65
- @sap-ux/fiori-generator-shared 1.4.12 → 1.4.13
- @sap-ux/inquirer-common 1.1.1 → 1.1.2
- @sap-ux/cf-deploy-config-inquirer 1.1.1 → 1.1.2

## 1.0.77

### Patch Changes

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.63 → 1.0.64
- @sap-ux/fiori-generator-shared 1.4.11 → 1.4.12
- @sap-ux/cf-deploy-config-writer 1.1.23 → 1.1.24
- @sap-ux/project-access 2.3.10 → 2.3.11
- @sap-ux/inquirer-common 1.1.0 → 1.1.1
- @sap-ux/cf-deploy-config-inquirer 1.1.0 → 1.1.1

## 1.0.76

### Patch Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.66 → 1.1.0
- @sap-ux/cf-deploy-config-inquirer 1.0.69 → 1.1.0
- @sap-ux/deploy-config-generator-shared 1.0.62 → 1.0.63

## 1.0.75

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.10 → 1.4.11
- @sap-ux/inquirer-common 1.0.65 → 1.0.66
- @sap-ux/deploy-config-generator-shared 1.0.61 → 1.0.62
- @sap-ux/cf-deploy-config-inquirer 1.0.68 → 1.0.69

## 1.0.74

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/cf-deploy-config-writer 1.1.22 → 1.1.23
- @sap-ux/fiori-generator-shared 1.4.9 → 1.4.10
- @sap-ux/inquirer-common 1.0.64 → 1.0.65
- @sap-ux/deploy-config-generator-shared 1.0.60 → 1.0.61
- @sap-ux/cf-deploy-config-inquirer 1.0.67 → 1.0.68

## 1.0.73

### Patch Changes

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.59 → 1.0.60
- @sap-ux/fiori-generator-shared 1.4.8 → 1.4.9
- @sap-ux/inquirer-common 1.0.63 → 1.0.64
- @sap-ux/cf-deploy-config-inquirer 1.0.66 → 1.0.67

## 1.0.72

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/cf-deploy-config-writer 1.1.21 → 1.1.22
- @sap-ux/fiori-generator-shared 1.4.7 → 1.4.8
- @sap-ux/inquirer-common 1.0.62 → 1.0.63
- @sap-ux/cf-deploy-config-inquirer 1.0.65 → 1.0.66
- @sap-ux/deploy-config-generator-shared 1.0.58 → 1.0.59

## 1.0.71

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/cf-deploy-config-writer 1.1.20 → 1.1.21
- @sap-ux/fiori-generator-shared 1.4.6 → 1.4.7
- @sap-ux/inquirer-common 1.0.61 → 1.0.62
- @sap-ux/deploy-config-generator-shared 1.0.57 → 1.0.58
- @sap-ux/cf-deploy-config-inquirer 1.0.64 → 1.0.65

## 1.0.70

### Patch Changes

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.56 → 1.0.57
- @sap-ux/fiori-generator-shared 1.4.5 → 1.4.6
- @sap-ux/cf-deploy-config-inquirer 1.0.63 → 1.0.64
- @sap-ux/inquirer-common 1.0.60 → 1.0.61

## 1.0.69

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/cf-deploy-config-inquirer 1.0.62 → 1.0.63
- @sap-ux/cf-deploy-config-writer 1.1.19 → 1.1.20
- @sap-ux/deploy-config-generator-shared 1.0.55 → 1.0.56
- @sap-ux/fiori-generator-shared 1.4.4 → 1.4.5
- @sap-ux/inquirer-common 1.0.59 → 1.0.60

## 1.0.68

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/deploy-config-generator-shared 1.0.54 → 1.0.55
- @sap-ux/fiori-generator-shared 1.4.3 → 1.4.4
- @sap-ux/inquirer-common 1.0.58 → 1.0.59
- @sap-ux/cf-deploy-config-writer 1.1.18 → 1.1.19
- @sap-ux/cf-deploy-config-inquirer 1.0.61 → 1.0.62

## 1.0.67

### Patch Changes

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.53 → 1.0.54
- @sap-ux/fiori-generator-shared 1.4.2 → 1.4.3
- @sap-ux/inquirer-common 1.0.57 → 1.0.58
- @sap-ux/cf-deploy-config-inquirer 1.0.60 → 1.0.61

## 1.0.66

### Patch Changes

#### Workspace Updates

- @sap-ux/cf-deploy-config-writer 1.1.17 → 1.1.18
- @sap-ux/fiori-generator-shared 1.4.1 → 1.4.2
- @sap-ux/inquirer-common 1.0.56 → 1.0.57
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/deploy-config-generator-shared 1.0.52 → 1.0.53
- @sap-ux/cf-deploy-config-inquirer 1.0.59 → 1.0.60

## 1.0.65

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.55 → 1.0.56
- @sap-ux/deploy-config-generator-shared 1.0.51 → 1.0.52
- @sap-ux/fiori-generator-shared 1.4.0 → 1.4.1
- @sap-ux/project-access 2.3.4 → 2.3.5
- @sap-ux/cf-deploy-config-inquirer 1.0.58 → 1.0.59
- @sap-ux/cf-deploy-config-writer 1.1.16 → 1.1.17

## 1.0.64

### Patch Changes

#### Workspace Updates

- @sap-ux/cf-deploy-config-writer 1.1.15 → 1.1.16

## 1.0.63

### Patch Changes

#### Release Date

2026-11-13

#### Bug Fixes

- Replace abandoned hasbin (10yr, no releases) with which for binary detection [[73fdfbf](https://github.com/SAP/open-ux-tools/commit/73fdfbfe2a371d5b9666d2a69b55d1ed977bb69e)]

#### Workspace Updates

- @sap-ux/cf-deploy-config-writer 1.1.14 → 1.1.15

## 1.0.62

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.3.0 → 1.4.0
- @sap-ux/deploy-config-generator-shared 1.0.50 → 1.0.51
- @sap-ux/inquirer-common 1.0.54 → 1.0.55
- @sap-ux/cf-deploy-config-inquirer 1.0.57 → 1.0.58

## 1.0.61

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.27 → 1.3.0
- @sap-ux/deploy-config-generator-shared 1.0.49 → 1.0.50
- @sap-ux/inquirer-common 1.0.53 → 1.0.54
- @sap-ux/cf-deploy-config-inquirer 1.0.56 → 1.0.57

## 1.0.60

### Patch Changes

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.48 → 1.0.49
- @sap-ux/fiori-generator-shared 1.2.26 → 1.2.27
- @sap-ux/inquirer-common 1.0.52 → 1.0.53
- @sap-ux/cf-deploy-config-inquirer 1.0.55 → 1.0.56

## 1.0.59

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.25 → 1.2.26
- @sap-ux/inquirer-common 1.0.51 → 1.0.52
- @sap-ux/deploy-config-generator-shared 1.0.47 → 1.0.48
- @sap-ux/cf-deploy-config-inquirer 1.0.54 → 1.0.55
- @sap-ux/project-access 2.3.3 → 2.3.4
- @sap-ux/cf-deploy-config-writer 1.1.13 → 1.1.14

## 1.0.58

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Workspace Updates

- @sap-ux/cf-deploy-config-inquirer 1.0.53 → 1.0.54
- @sap-ux/cf-deploy-config-writer 1.1.12 → 1.1.13
- @sap-ux/deploy-config-generator-shared 1.0.46 → 1.0.47
- @sap-ux/fiori-generator-shared 1.2.24 → 1.2.25
- @sap-ux/inquirer-common 1.0.50 → 1.0.51
- @sap-ux/project-access 2.3.2 → 2.3.3

## 1.0.57

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/deploy-config-generator-shared 1.0.45 → 1.0.46
- @sap-ux/fiori-generator-shared 1.2.23 → 1.2.24
- @sap-ux/inquirer-common 1.0.49 → 1.0.50
- @sap-ux/cf-deploy-config-writer 1.1.11 → 1.1.12
- @sap-ux/cf-deploy-config-inquirer 1.0.52 → 1.0.53

## 1.0.56

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/cf-deploy-config-inquirer 1.0.51 → 1.0.52
- @sap-ux/cf-deploy-config-writer 1.1.10 → 1.1.11
- @sap-ux/deploy-config-generator-shared 1.0.44 → 1.0.45
- @sap-ux/fiori-generator-shared 1.2.22 → 1.2.23
- @sap-ux/inquirer-common 1.0.48 → 1.0.49

## 1.0.55

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/inquirer-common 1.0.47 → 1.0.48
- @sap-ux/deploy-config-generator-shared 1.0.43 → 1.0.44
- @sap-ux/fiori-generator-shared 1.2.21 → 1.2.22
- @sap-ux/cf-deploy-config-inquirer 1.0.50 → 1.0.51
- @sap-ux/cf-deploy-config-writer 1.1.9 → 1.1.10
- @sap-ux/project-access 2.3.0 → 2.3.1

## 1.0.54

### Patch Changes

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.42 → 1.0.43
- @sap-ux/fiori-generator-shared 1.2.20 → 1.2.21
- @sap-ux/inquirer-common 1.0.46 → 1.0.47
- @sap-ux/cf-deploy-config-inquirer 1.0.49 → 1.0.50

## 1.0.53

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/cf-deploy-config-writer 1.1.8 → 1.1.9
- @sap-ux/fiori-generator-shared 1.2.19 → 1.2.20
- @sap-ux/inquirer-common 1.0.45 → 1.0.46
- @sap-ux/deploy-config-generator-shared 1.0.41 → 1.0.42
- @sap-ux/cf-deploy-config-inquirer 1.0.48 → 1.0.49

## 1.0.52

### Patch Changes

#### Workspace Updates

- @sap-ux/cf-deploy-config-writer 1.1.7 → 1.1.8

## 1.0.51

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/cf-deploy-config-writer 1.1.6 → 1.1.7
- @sap-ux/fiori-generator-shared 1.2.18 → 1.2.19
- @sap-ux/inquirer-common 1.0.44 → 1.0.45
- @sap-ux/deploy-config-generator-shared 1.0.40 → 1.0.41
- @sap-ux/cf-deploy-config-inquirer 1.0.47 → 1.0.48

## 1.0.50

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/cf-deploy-config-writer 1.1.5 → 1.1.6
- @sap-ux/fiori-generator-shared 1.2.17 → 1.2.18
- @sap-ux/inquirer-common 1.0.43 → 1.0.44
- @sap-ux/deploy-config-generator-shared 1.0.39 → 1.0.40
- @sap-ux/cf-deploy-config-inquirer 1.0.46 → 1.0.47

## 1.0.49

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.16 → 1.2.17
- @sap-ux/inquirer-common 1.0.42 → 1.0.43
- @sap-ux/deploy-config-generator-shared 1.0.38 → 1.0.39
- @sap-ux/cf-deploy-config-inquirer 1.0.45 → 1.0.46

## 1.0.48

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.41 → 1.0.42
- @sap-ux/cf-deploy-config-inquirer 1.0.44 → 1.0.45
- @sap-ux/deploy-config-generator-shared 1.0.38 → 1.0.38

## 1.0.47

### Patch Changes

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.37 → 1.0.38
- @sap-ux/fiori-generator-shared 1.2.15 → 1.2.16
- @sap-ux/inquirer-common 1.0.40 → 1.0.41
- @sap-ux/cf-deploy-config-inquirer 1.0.43 → 1.0.44

## 1.0.46

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/cf-deploy-config-writer 1.1.4 → 1.1.5
- @sap-ux/fiori-generator-shared 1.2.14 → 1.2.15
- @sap-ux/inquirer-common 1.0.39 → 1.0.40
- @sap-ux/deploy-config-generator-shared 1.0.36 → 1.0.37
- @sap-ux/cf-deploy-config-inquirer 1.0.42 → 1.0.43

## 1.0.45

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.13 → 1.2.14
- @sap-ux/deploy-config-generator-shared 1.0.35 → 1.0.36
- @sap-ux/inquirer-common 1.0.38 → 1.0.39
- @sap-ux/cf-deploy-config-inquirer 1.0.41 → 1.0.42

## 1.0.44

### Patch Changes

#### Workspace Updates

- @sap-ux/cf-deploy-config-writer 1.1.3 → 1.1.4
- @sap-ux/deploy-config-generator-shared 1.0.34 → 1.0.35
- @sap-ux/fiori-generator-shared 1.2.12 → 1.2.13
- @sap-ux/inquirer-common 1.0.37 → 1.0.38
- @sap-ux/cf-deploy-config-inquirer 1.0.40 → 1.0.41

## 1.0.43

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.11 → 1.2.12
- @sap-ux/inquirer-common 1.0.36 → 1.0.37
- @sap-ux/deploy-config-generator-shared 1.0.33 → 1.0.34
- @sap-ux/cf-deploy-config-inquirer 1.0.39 → 1.0.40

## 1.0.42

### Patch Changes

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.32 → 1.0.33
- @sap-ux/fiori-generator-shared 1.2.10 → 1.2.11
- @sap-ux/inquirer-common 1.0.35 → 1.0.36
- @sap-ux/cf-deploy-config-inquirer 1.0.38 → 1.0.39

## 1.0.41

### Patch Changes

#### Bug Fixes

- Upgrade js-yaml 4.2.0 → 4.3.1 to address CVE (GHSA-pm4m-ph32-ghv5) [[4f93997](https://github.com/SAP/open-ux-tools/commit/4f9399792acd60f967908570fc8621ee4f8e62bb)]

#### Workspace Updates

- @sap-ux/cf-deploy-config-writer 1.1.2 → 1.1.3
- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/inquirer-common 1.0.34 → 1.0.35
- @sap-ux/fiori-generator-shared 1.2.9 → 1.2.10
- @sap-ux/cf-deploy-config-inquirer 1.0.37 → 1.0.38
- @sap-ux/deploy-config-generator-shared 1.0.31 → 1.0.32

## 1.0.40

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/cf-deploy-config-writer 1.1.1 → 1.1.2
- @sap-ux/fiori-generator-shared 1.2.8 → 1.2.9
- @sap-ux/inquirer-common 1.0.33 → 1.0.34
- @sap-ux/deploy-config-generator-shared 1.0.30 → 1.0.31
- @sap-ux/cf-deploy-config-inquirer 1.0.36 → 1.0.37

## 1.0.39

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.7 → 1.2.8
- @sap-ux/inquirer-common 1.0.32 → 1.0.33
- @sap-ux/deploy-config-generator-shared 1.0.29 → 1.0.30
- @sap-ux/cf-deploy-config-inquirer 1.0.35 → 1.0.36

## 1.0.38

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.31 → 1.0.32
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/deploy-config-generator-shared 1.0.28 → 1.0.29
- @sap-ux/fiori-generator-shared 1.2.6 → 1.2.7
- @sap-ux/cf-deploy-config-inquirer 1.0.34 → 1.0.35
- @sap-ux/cf-deploy-config-writer 1.1.0 → 1.1.1

## 1.0.37

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.30 → 1.0.31
- @sap-ux/cf-deploy-config-inquirer 1.0.33 → 1.0.34
- @sap-ux/deploy-config-generator-shared 1.0.28 → 1.0.28

## 1.0.36

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.29 → 1.0.30
- @sap-ux/cf-deploy-config-inquirer 1.0.32 → 1.0.33
- @sap-ux/deploy-config-generator-shared 1.0.28 → 1.0.28

## 1.0.35

### Patch Changes

#### Workspace Updates

- @sap-ux/cf-deploy-config-writer 1.0.21 → 1.1.0

## 1.0.34

### Patch Changes

#### Workspace Updates

- @sap-ux/cf-deploy-config-writer 1.0.20 → 1.0.21
- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/inquirer-common 1.0.28 → 1.0.29
- @sap-ux/fiori-generator-shared 1.2.5 → 1.2.6
- @sap-ux/cf-deploy-config-inquirer 1.0.31 → 1.0.32
- @sap-ux/deploy-config-generator-shared 1.0.27 → 1.0.28

## 1.0.33

### Patch Changes

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.26 → 1.0.27
- @sap-ux/fiori-generator-shared 1.2.4 → 1.2.5
- @sap-ux/inquirer-common 1.0.27 → 1.0.28
- @sap-ux/cf-deploy-config-inquirer 1.0.30 → 1.0.31

## 1.0.32

### Patch Changes

#### Dependency Updates

- Upgrade @sap-devx/yeoman-ui-types 1.25.0 → 1.25.1 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/cf-deploy-config-writer 1.0.19 → 1.0.20
- @sap-ux/fiori-generator-shared 1.2.3 → 1.2.4
- @sap-ux/inquirer-common 1.0.26 → 1.0.27
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/deploy-config-generator-shared 1.0.25 → 1.0.26
- @sap-ux/cf-deploy-config-inquirer 1.0.29 → 1.0.30

## 1.0.31

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/cf-deploy-config-inquirer 1.0.28 → 1.0.29
- @sap-ux/cf-deploy-config-writer 1.0.18 → 1.0.19
- @sap-ux/deploy-config-generator-shared 1.0.24 → 1.0.25
- @sap-ux/fiori-generator-shared 1.2.2 → 1.2.3
- @sap-ux/inquirer-common 1.0.25 → 1.0.26

## 1.0.30

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/cf-deploy-config-writer 1.0.17 → 1.0.18
- @sap-ux/fiori-generator-shared 1.2.1 → 1.2.2
- @sap-ux/inquirer-common 1.0.24 → 1.0.25
- @sap-ux/deploy-config-generator-shared 1.0.23 → 1.0.24
- @sap-ux/cf-deploy-config-inquirer 1.0.27 → 1.0.28

## 1.0.29

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/cf-deploy-config-writer 1.0.16 → 1.0.17
- @sap-ux/fiori-generator-shared 1.2.0 → 1.2.1
- @sap-ux/inquirer-common 1.0.23 → 1.0.24
- @sap-ux/deploy-config-generator-shared 1.0.22 → 1.0.23
- @sap-ux/cf-deploy-config-inquirer 1.0.26 → 1.0.27

## 1.0.28

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.1.0 → 1.2.0
- @sap-ux/deploy-config-generator-shared 1.0.21 → 1.0.22
- @sap-ux/inquirer-common 1.0.22 → 1.0.23
- @sap-ux/cf-deploy-config-inquirer 1.0.25 → 1.0.26

## 1.0.27

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.20 → 1.1.0
- @sap-ux/deploy-config-generator-shared 1.0.20 → 1.0.21
- @sap-ux/inquirer-common 1.0.21 → 1.0.22
- @sap-ux/cf-deploy-config-inquirer 1.0.24 → 1.0.25

## 1.0.26

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.19 → 1.0.20
- @sap-ux/feature-toggle 1.0.4 → 1.0.5
- @sap-ux/deploy-config-generator-shared 1.0.19 → 1.0.20
- @sap-ux/inquirer-common 1.0.20 → 1.0.21
- @sap-ux/cf-deploy-config-writer 1.0.15 → 1.0.16
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/cf-deploy-config-inquirer 1.0.23 → 1.0.24
- @sap-ux/project-access 2.1.6 → 2.1.6

## 1.0.25

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.18 → 1.0.19
- @sap-ux/inquirer-common 1.0.19 → 1.0.20
- @sap-ux/deploy-config-generator-shared 1.0.18 → 1.0.19
- @sap-ux/cf-deploy-config-inquirer 1.0.22 → 1.0.23

## 1.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.18 → 1.0.19
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/deploy-config-generator-shared 1.0.17 → 1.0.18
- @sap-ux/fiori-generator-shared 1.0.17 → 1.0.18
- @sap-ux/cf-deploy-config-inquirer 1.0.21 → 1.0.22
- @sap-ux/cf-deploy-config-writer 1.0.14 → 1.0.15
- @sap-ux/project-access 2.1.5 → 2.1.6

## 1.0.23

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/deploy-config-generator-shared 1.0.16 → 1.0.17
- @sap-ux/cf-deploy-config-inquirer 1.0.20 → 1.0.21
- @sap-ux/cf-deploy-config-writer 1.0.13 → 1.0.14
- @sap-ux/fiori-generator-shared 1.0.16 → 1.0.17
- @sap-ux/inquirer-common 1.0.17 → 1.0.18
- @sap-ux/feature-toggle 1.0.3 → 1.0.4
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/btp-utils 2.0.3 → 2.0.4

## 1.0.22

### Patch Changes

#### Workspace Updates

- @sap-ux/cf-deploy-config-inquirer 1.0.19 → 1.0.20

## 1.0.21

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.15 → 1.0.16
- @sap-ux/inquirer-common 1.0.16 → 1.0.17
- @sap-ux/deploy-config-generator-shared 1.0.15 → 1.0.16
- @sap-ux/cf-deploy-config-inquirer 1.0.18 → 1.0.19

## 1.0.20

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.14 → 1.0.15
- @sap-ux/inquirer-common 1.0.15 → 1.0.16
- @sap-ux/deploy-config-generator-shared 1.0.14 → 1.0.15
- @sap-ux/cf-deploy-config-inquirer 1.0.17 → 1.0.18

## 1.0.19

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/cf-deploy-config-writer 1.0.12 → 1.0.13
- @sap-ux/fiori-generator-shared 1.0.13 → 1.0.14
- @sap-ux/inquirer-common 1.0.14 → 1.0.15
- @sap-ux/deploy-config-generator-shared 1.0.13 → 1.0.14
- @sap-ux/cf-deploy-config-inquirer 1.0.16 → 1.0.17

## 1.0.18

### Patch Changes

#### Bug Fixes

- Encapsulate autocomplete plugin registration inside getPrompts; sub-generator passes promptModule so autocomplete works in Yeoman generator flows [[e4dd467](https://github.com/SAP/open-ux-tools/commit/e4dd4675b92f1804b5c111b2ac0c7da8ccc2a545)]

#### Workspace Updates

- @sap-ux/cf-deploy-config-inquirer 1.0.15 → 1.0.16

## 1.0.17

### Patch Changes

#### Workspace Updates

- @sap-ux/cf-deploy-config-writer 1.0.11 → 1.0.12
- @sap-ux/feature-toggle 1.0.2 → 1.0.3
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/inquirer-common 1.0.13 → 1.0.14
- @sap-ux/deploy-config-generator-shared 1.0.12 → 1.0.13
- @sap-ux/fiori-generator-shared 1.0.12 → 1.0.13
- @sap-ux/cf-deploy-config-inquirer 1.0.14 → 1.0.15

## 1.0.16

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/cf-deploy-config-writer 1.0.10 → 1.0.11
- @sap-ux/fiori-generator-shared 1.0.11 → 1.0.12
- @sap-ux/inquirer-common 1.0.12 → 1.0.13
- @sap-ux/deploy-config-generator-shared 1.0.11 → 1.0.12
- @sap-ux/cf-deploy-config-inquirer 1.0.13 → 1.0.14

## 1.0.15

### Patch Changes

#### Workspace Updates

- @sap-ux/cf-deploy-config-inquirer 1.0.12 → 1.0.13

## 1.0.14

### Patch Changes

#### Bug Fixes

- align xs-security.json and XSUAA mta.yaml config with CDS convention [[f17f880](https://github.com/SAP/open-ux-tools/commit/f17f880229efb91320f9740a4f36e15bbccc1e60)]

#### Workspace Updates

- @sap-ux/cf-deploy-config-writer 1.0.9 → 1.0.10

## 1.0.13

### Patch Changes

#### Workspace Updates

- @sap-ux/cf-deploy-config-writer 1.0.8 → 1.0.9

## 1.0.12

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.11 → 1.0.12
- @sap-ux/cf-deploy-config-inquirer 1.0.11 → 1.0.12
- @sap-ux/deploy-config-generator-shared 1.0.11 → 1.0.11

## 1.0.11

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- Updated dependencies [41b3908]
    - @sap-ux/feature-toggle@1.0.2
    - @sap-ux/inquirer-common@1.0.11
    - @sap-ux/deploy-config-generator-shared@1.0.11
    - @sap-ux/fiori-generator-shared@1.0.11
    - @sap-ux/cf-deploy-config-inquirer@1.0.11

## 1.0.10

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@1.0.10
- @sap-ux/inquirer-common@1.0.10
- @sap-ux/deploy-config-generator-shared@1.0.10
- @sap-ux/cf-deploy-config-inquirer@1.0.10

## 1.0.9

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- Updated dependencies [c8e8f7e]
    - @sap-ux/cf-deploy-config-writer@1.0.8
    - @sap-ux/project-access@2.1.2
    - @sap-ux/inquirer-common@1.0.9
    - @sap-ux/fiori-generator-shared@1.0.9
    - @sap-ux/cf-deploy-config-inquirer@1.0.9
    - @sap-ux/deploy-config-generator-shared@1.0.9

## 1.0.8

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/cf-deploy-config-inquirer@1.0.8
    - @sap-ux/cf-deploy-config-writer@1.0.7
    - @sap-ux/deploy-config-generator-shared@1.0.8
    - @sap-ux/fiori-generator-shared@1.0.8
    - @sap-ux/inquirer-common@1.0.8

## 1.0.7

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- Updated dependencies [a328e14]
    - @sap-ux/fiori-generator-shared@1.0.7
    - @sap-ux/deploy-config-generator-shared@1.0.7
    - @sap-ux/inquirer-common@1.0.7
    - @sap-ux/cf-deploy-config-inquirer@1.0.7

## 1.0.6

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/cf-deploy-config-writer@1.0.6
    - @sap-ux/fiori-generator-shared@1.0.6
    - @sap-ux/inquirer-common@1.0.6
    - @sap-ux/deploy-config-generator-shared@1.0.6
    - @sap-ux/cf-deploy-config-inquirer@1.0.6

## 1.0.5

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- 4a19d53: fix(cf-deploy-config-sub-generator): always show default destination for CAP projects
- Updated dependencies [4a19d53]
- Updated dependencies [b326a9a]
    - @sap-ux/cf-deploy-config-writer@1.0.5
    - @sap-ux/project-access@2.1.0
    - @sap-ux/fiori-generator-shared@1.0.5
    - @sap-ux/inquirer-common@1.0.5
    - @sap-ux/deploy-config-generator-shared@1.0.5
    - @sap-ux/cf-deploy-config-inquirer@1.0.5

## 1.0.4

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/deploy-config-generator-shared@1.0.4
    - @sap-ux/cf-deploy-config-inquirer@1.0.4
    - @sap-ux/cf-deploy-config-writer@1.0.4
    - @sap-ux/fiori-generator-shared@1.0.4
    - @sap-ux/inquirer-common@1.0.4
    - @sap-ux/feature-toggle@1.0.1
    - @sap-ux/project-access@2.0.3
    - @sap-ux/btp-utils@2.0.1

## 1.0.3

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@1.0.3
- @sap-ux/project-access@2.0.2
- @sap-ux/inquirer-common@1.0.3
- @sap-ux/fiori-generator-shared@1.0.3
- @sap-ux/cf-deploy-config-inquirer@1.0.3
- @sap-ux/deploy-config-generator-shared@1.0.3

## 1.0.2

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@1.0.2
- @sap-ux/deploy-config-generator-shared@1.0.2
- @sap-ux/fiori-generator-shared@1.0.2
- @sap-ux/inquirer-common@1.0.2
- @sap-ux/cf-deploy-config-inquirer@1.0.2

## 1.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/cf-deploy-config-writer@1.0.1
    - @sap-ux/fiori-generator-shared@1.0.1
    - @sap-ux/inquirer-common@1.0.1
    - @sap-ux/deploy-config-generator-shared@1.0.1
    - @sap-ux/cf-deploy-config-inquirer@1.0.1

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
    - @sap-ux/cf-deploy-config-inquirer@1.0.0
    - @sap-ux/cf-deploy-config-writer@1.0.0
    - @sap-ux/fiori-generator-shared@1.0.0
    - @sap-ux/inquirer-common@1.0.0
    - @sap-ux/feature-toggle@1.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/btp-utils@2.0.0

## 0.3.7

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- a1c9cd7: feat: warn when using a full URL destination during preview and deployment
    - @sap-ux/inquirer-common@0.13.6
    - @sap-ux/cf-deploy-config-inquirer@0.6.7
    - @sap-ux/deploy-config-generator-shared@0.2.6

## 0.3.6

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.4.4
- @sap-ux/deploy-config-generator-shared@0.2.6
- @sap-ux/fiori-generator-shared@0.15.6
- @sap-ux/inquirer-common@0.13.5
- @sap-ux/cf-deploy-config-inquirer@0.6.6

## 0.3.5

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.2.5
- @sap-ux/fiori-generator-shared@0.15.5
- @sap-ux/inquirer-common@0.13.4
- @sap-ux/cf-deploy-config-inquirer@0.6.5

## 0.3.4

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- 01b70ca: chore: upgrade @sap/approuter ^21.0.0 → ^22.0.0 in templates (security: ws vulnerability)
- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/cf-deploy-config-writer@0.4.3
    - @sap-ux/deploy-config-generator-shared@0.2.4
    - @sap-ux/fiori-generator-shared@0.15.4
    - @sap-ux/cf-deploy-config-inquirer@0.6.4
    - @sap-ux/inquirer-common@0.13.3

## 0.3.3

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.4.2
- @sap-ux/project-access@1.38.1
- @sap-ux/inquirer-common@0.13.2
- @sap-ux/fiori-generator-shared@0.15.3
- @sap-ux/cf-deploy-config-inquirer@0.6.3
- @sap-ux/deploy-config-generator-shared@0.2.3

## 0.3.2

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- Updated dependencies [63e6846]
    - @sap-ux/project-access@1.38.0
    - @sap-ux/cf-deploy-config-writer@0.4.1
    - @sap-ux/fiori-generator-shared@0.15.2
    - @sap-ux/inquirer-common@0.13.1
    - @sap-ux/deploy-config-generator-shared@0.2.2
    - @sap-ux/cf-deploy-config-inquirer@0.6.2

## 0.3.1

_Released: 2026-05-15T13:12:06Z_

### Patch Changes

- 2c76f8f: chore: upgrade @sap-devx/yeoman-ui-types 1.23.0 → 1.25.0
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
    - @sap-ux/fiori-generator-shared@0.15.1
    - @sap-ux/inquirer-common@0.13.0
    - @sap-ux/deploy-config-generator-shared@0.2.1
    - @sap-ux/cf-deploy-config-inquirer@0.6.1

## 0.3.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/cf-deploy-config-inquirer@0.6.0
    - @sap-ux/cf-deploy-config-writer@0.4.0
    - @sap-ux/deploy-config-generator-shared@0.2.0
    - @sap-ux/feature-toggle@0.4.0
    - @sap-ux/fiori-generator-shared@0.15.0
    - @sap-ux/inquirer-common@0.12.0
    - @sap-ux/project-access@1.37.0

## 0.2.183

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.48
- @sap-ux/cf-deploy-config-inquirer@0.5.130
- @sap-ux/deploy-config-generator-shared@0.1.127

## 0.2.182

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/cf-deploy-config-inquirer@0.5.129
    - @sap-ux/cf-deploy-config-writer@0.3.107
    - @sap-ux/deploy-config-generator-shared@0.1.127
    - @sap-ux/feature-toggle@0.3.9
    - @sap-ux/fiori-generator-shared@0.14.2
    - @sap-ux/inquirer-common@0.11.47
    - @sap-ux/project-access@1.36.5

## 0.2.181

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/project-access@1.36.4
    - @sap-ux/deploy-config-generator-shared@0.1.126
    - @sap-ux/fiori-generator-shared@0.14.1
    - @sap-ux/inquirer-common@0.11.46
    - @sap-ux/cf-deploy-config-writer@0.3.106
    - @sap-ux/cf-deploy-config-inquirer@0.5.128

## 0.2.180

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- Updated dependencies [9360ea5]
    - @sap-ux/fiori-generator-shared@0.14.0
    - @sap-ux/deploy-config-generator-shared@0.1.125
    - @sap-ux/inquirer-common@0.11.45
    - @sap-ux/cf-deploy-config-inquirer@0.5.127

## 0.2.179

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/inquirer-common@0.11.44
    - @sap-ux/cf-deploy-config-writer@0.3.105
    - @sap-ux/deploy-config-generator-shared@0.1.124
    - @sap-ux/fiori-generator-shared@0.13.105
    - @sap-ux/cf-deploy-config-inquirer@0.5.126
    - @sap-ux/project-access@1.36.3

## 0.2.178

_Released: 2026-05-01T15:46:09Z_

### Patch Changes

- Updated dependencies [b2ffc7e]
    - @sap-ux/cf-deploy-config-writer@0.3.104

## 0.2.177

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.104
- @sap-ux/inquirer-common@0.11.43
- @sap-ux/deploy-config-generator-shared@0.1.123
- @sap-ux/project-access@1.36.2
- @sap-ux/cf-deploy-config-inquirer@0.5.125
- @sap-ux/cf-deploy-config-writer@0.3.103

## 0.2.176

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
    - @sap-ux/project-access@1.36.1
    - @sap-ux/deploy-config-generator-shared@0.1.122
    - @sap-ux/fiori-generator-shared@0.13.103
    - @sap-ux/cf-deploy-config-writer@0.3.102
    - @sap-ux/inquirer-common@0.11.42
    - @sap-ux/cf-deploy-config-inquirer@0.5.124

## 0.2.175

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/project-access@1.36.0
    - @sap-ux/cf-deploy-config-writer@0.3.101
    - @sap-ux/fiori-generator-shared@0.13.102
    - @sap-ux/inquirer-common@0.11.41
    - @sap-ux/deploy-config-generator-shared@0.1.121
    - @sap-ux/cf-deploy-config-inquirer@0.5.123

## 0.2.174

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- Updated dependencies [03d3ea1]
    - @sap-ux/project-access@1.35.21
    - @sap-ux/cf-deploy-config-writer@0.3.100
    - @sap-ux/fiori-generator-shared@0.13.101
    - @sap-ux/inquirer-common@0.11.40
    - @sap-ux/deploy-config-generator-shared@0.1.120
    - @sap-ux/cf-deploy-config-inquirer@0.5.122

## 0.2.173

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/fiori-generator-shared@0.13.100
    - @sap-ux/deploy-config-generator-shared@0.1.119
    - @sap-ux/inquirer-common@0.11.39
    - @sap-ux/cf-deploy-config-inquirer@0.5.121

## 0.2.172

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.38
- @sap-ux/cf-deploy-config-inquirer@0.5.120
- @sap-ux/deploy-config-generator-shared@0.1.118

## 0.2.171

_Released: 2026-04-20T12:41:53Z_

### Patch Changes

- Updated dependencies [45e087a]
    - @sap-ux/cf-deploy-config-writer@0.3.99

## 0.2.170

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.99
- @sap-ux/inquirer-common@0.11.37
- @sap-ux/deploy-config-generator-shared@0.1.118
- @sap-ux/cf-deploy-config-inquirer@0.5.119

## 0.2.169

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/cf-deploy-config-inquirer@0.5.118
    - @sap-ux/cf-deploy-config-writer@0.3.98
    - @sap-ux/deploy-config-generator-shared@0.1.117
    - @sap-ux/fiori-generator-shared@0.13.98
    - @sap-ux/inquirer-common@0.11.36

## 0.2.168

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/btp-utils@1.1.13
    - @sap-ux/inquirer-common@0.11.35
    - @sap-ux/deploy-config-generator-shared@0.1.116
    - @sap-ux/fiori-generator-shared@0.13.97
    - @sap-ux/cf-deploy-config-inquirer@0.5.117
    - @sap-ux/cf-deploy-config-writer@0.3.97
    - @sap-ux/project-access@1.35.20

## 0.2.167

_Released: 2026-04-13T13:57:02Z_

### Patch Changes

- Updated dependencies [5f3b63b]
    - @sap-ux/cf-deploy-config-writer@0.3.96

## 0.2.166

_Released: 2026-04-09T09:57:18Z_

### Patch Changes

- Updated dependencies [6231731]
    - @sap-ux/cf-deploy-config-writer@0.3.95

## 0.2.165

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
    - @sap-ux/inquirer-common@0.11.34
    - @sap-ux/deploy-config-generator-shared@0.1.115
    - @sap-ux/fiori-generator-shared@0.13.96
    - @sap-ux/cf-deploy-config-inquirer@0.5.116
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/cf-deploy-config-writer@0.3.94
    - @sap-ux/project-access@1.35.19

## 0.2.164

_Released: 2026-04-02T13:21:06Z_

### Patch Changes

- Updated dependencies [9858ad4]
    - @sap-ux/cf-deploy-config-writer@0.3.93

## 0.2.163

_Released: 2026-04-02T12:50:13Z_

### Patch Changes

- Updated dependencies [551ae9a]
    - @sap-ux/cf-deploy-config-writer@0.3.92

## 0.2.162

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- Updated dependencies [3291f6c]
    - @sap-ux/project-access@1.35.18
    - @sap-ux/cf-deploy-config-writer@0.3.91
    - @sap-ux/fiori-generator-shared@0.13.95
    - @sap-ux/inquirer-common@0.11.33
    - @sap-ux/deploy-config-generator-shared@0.1.114
    - @sap-ux/cf-deploy-config-inquirer@0.5.115

## 0.2.161

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(cf-deploy-config-sub-generator): upgrade @sap-devx/yeoman-ui-types 1.22.0 → 1.23.0 (runtime dep); upgrade devDependencies (jest 30, i18next 25, @types/yeoman-generator 5.2.14)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/cf-deploy-config-inquirer@0.5.114
    - @sap-ux/cf-deploy-config-writer@0.3.90
    - @sap-ux/deploy-config-generator-shared@0.1.113
    - @sap-ux/feature-toggle@0.3.8
    - @sap-ux/fiori-generator-shared@0.13.94
    - @sap-ux/inquirer-common@0.11.32
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/project-access@1.35.17

## 0.2.160

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.93
- @sap-ux/inquirer-common@0.11.31
- @sap-ux/deploy-config-generator-shared@0.1.112
- @sap-ux/cf-deploy-config-inquirer@0.5.113

## 0.2.159

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/cf-deploy-config-inquirer@0.5.112
    - @sap-ux/cf-deploy-config-writer@0.3.89
    - @sap-ux/deploy-config-generator-shared@0.1.111
    - @sap-ux/fiori-generator-shared@0.13.92
    - @sap-ux/inquirer-common@0.11.30

## 0.2.158

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- Updated dependencies [b66e827]
    - @sap-ux/project-access@1.35.17
    - @sap-ux/cf-deploy-config-writer@0.3.88
    - @sap-ux/fiori-generator-shared@0.13.91
    - @sap-ux/inquirer-common@0.11.29
    - @sap-ux/deploy-config-generator-shared@0.1.110
    - @sap-ux/cf-deploy-config-inquirer@0.5.111

## 0.2.157

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(cf-deploy-config-sub-generator): simplify apiHubConfig null check with optional chaining
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/cf-deploy-config-inquirer@0.5.110
    - @sap-ux/cf-deploy-config-writer@0.3.87
    - @sap-ux/deploy-config-generator-shared@0.1.109
    - @sap-ux/fiori-generator-shared@0.13.90
    - @sap-ux/inquirer-common@0.11.28
    - @sap-ux/project-access@1.35.16

## 0.2.156

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- Updated dependencies [f384ace]
    - @sap-ux/project-access@1.35.15
    - @sap-ux/cf-deploy-config-writer@0.3.86
    - @sap-ux/fiori-generator-shared@0.13.89
    - @sap-ux/inquirer-common@0.11.27
    - @sap-ux/deploy-config-generator-shared@0.1.108
    - @sap-ux/cf-deploy-config-inquirer@0.5.109

## 0.2.155

_Released: 2026-03-23T14:11:51Z_

### Patch Changes

- Updated dependencies [55d833f]
    - @sap-ux/cf-deploy-config-writer@0.3.85

## 0.2.154

_Released: 2026-03-20T16:07:49Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.26
- @sap-ux/cf-deploy-config-writer@0.3.84
- @sap-ux/project-access@1.35.14
- @sap-ux/cf-deploy-config-inquirer@0.5.108
- @sap-ux/deploy-config-generator-shared@0.1.107
- @sap-ux/fiori-generator-shared@0.13.88

## 0.2.153

_Released: 2026-03-20T15:34:52Z_

### Patch Changes

- Updated dependencies [0e856a7]
    - @sap-ux/cf-deploy-config-writer@0.3.83

## 0.2.152

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- Updated dependencies [ae6758f]
    - @sap-ux/fiori-generator-shared@0.13.87
    - @sap-ux/deploy-config-generator-shared@0.1.106
    - @sap-ux/inquirer-common@0.11.25
    - @sap-ux/cf-deploy-config-inquirer@0.5.107

## 0.2.151

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/cf-deploy-config-inquirer@0.5.106
    - @sap-ux/cf-deploy-config-writer@0.3.82
    - @sap-ux/deploy-config-generator-shared@0.1.105
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/inquirer-common@0.11.24

## 0.2.150

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.23
- @sap-ux/cf-deploy-config-inquirer@0.5.105
- @sap-ux/deploy-config-generator-shared@0.1.104

## 0.2.149

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- Updated dependencies [d834713]
    - @sap-ux/project-access@1.35.13
    - @sap-ux/cf-deploy-config-writer@0.3.81
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/inquirer-common@0.11.22
    - @sap-ux/deploy-config-generator-shared@0.1.104
    - @sap-ux/cf-deploy-config-inquirer@0.5.104

## 0.2.148

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- Updated dependencies [7c06ef0]
    - @sap-ux/inquirer-common@0.11.21
    - @sap-ux/project-access@1.35.12
    - @sap-ux/fiori-generator-shared@0.13.84
    - @sap-ux/cf-deploy-config-writer@0.3.80
    - @sap-ux/deploy-config-generator-shared@0.1.103
    - @sap-ux/cf-deploy-config-inquirer@0.5.103

## 0.2.147

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- Updated dependencies [5aff25c]
    - @sap-ux/cf-deploy-config-writer@0.3.79
    - @sap-ux/inquirer-common@0.11.20
    - @sap-ux/cf-deploy-config-inquirer@0.5.102
    - @sap-ux/deploy-config-generator-shared@0.1.102

## 0.2.146

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- f5f9a78: fix(deps): update dependency @sap-devx/yeoman-ui-types to v1.22.0
- Updated dependencies [f5f9a78]
- Updated dependencies [ac58145]
    - @sap-ux/cf-deploy-config-inquirer@0.5.101
    - @sap-ux/deploy-config-generator-shared@0.1.102
    - @sap-ux/inquirer-common@0.11.19
    - @sap-ux/cf-deploy-config-writer@0.3.78
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/fiori-generator-shared@0.13.83
    - @sap-ux/project-access@1.35.11

## 0.2.145

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- Updated dependencies [2302698]
    - @sap-ux/inquirer-common@0.11.18
    - @sap-ux/cf-deploy-config-inquirer@0.5.100
    - @sap-ux/deploy-config-generator-shared@0.1.101
    - @sap-ux/fiori-generator-shared@0.13.82

## 0.2.144

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.3.77
- @sap-ux/project-access@1.35.11
- @sap-ux/inquirer-common@0.11.17
- @sap-ux/fiori-generator-shared@0.13.82
- @sap-ux/cf-deploy-config-inquirer@0.5.99
- @sap-ux/deploy-config-generator-shared@0.1.101

## 0.2.143

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/project-access@1.35.10
    - @sap-ux/inquirer-common@0.11.16
    - @sap-ux/deploy-config-generator-shared@0.1.100
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/cf-deploy-config-writer@0.3.76
    - @sap-ux/cf-deploy-config-inquirer@0.5.98

## 0.2.142

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/deploy-config-generator-shared@0.1.99
    - @sap-ux/cf-deploy-config-inquirer@0.5.97
    - @sap-ux/cf-deploy-config-writer@0.3.75
    - @sap-ux/fiori-generator-shared@0.13.80
    - @sap-ux/inquirer-common@0.11.15

## 0.2.141

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- @sap-ux/project-access@1.35.9
- @sap-ux/deploy-config-generator-shared@0.1.98
- @sap-ux/fiori-generator-shared@0.13.79
- @sap-ux/cf-deploy-config-inquirer@0.5.96
- @sap-ux/cf-deploy-config-writer@0.3.74
- @sap-ux/inquirer-common@0.11.14

## 0.2.140

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- Updated dependencies [0ecc5f1]
    - @sap-ux/project-access@1.35.8
    - @sap-ux/cf-deploy-config-writer@0.3.73
    - @sap-ux/fiori-generator-shared@0.13.78
    - @sap-ux/inquirer-common@0.11.13
    - @sap-ux/deploy-config-generator-shared@0.1.97
    - @sap-ux/cf-deploy-config-inquirer@0.5.95

## 0.2.139

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.3.72
- @sap-ux/project-access@1.35.7
- @sap-ux/inquirer-common@0.11.12
- @sap-ux/fiori-generator-shared@0.13.77
- @sap-ux/cf-deploy-config-inquirer@0.5.94
- @sap-ux/deploy-config-generator-shared@0.1.96

## 0.2.138

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- d588c26: fix(deps): update dependency rimraf to v6.1.3
- Updated dependencies [ff634b0]
- Updated dependencies [d588c26]
    - @sap-ux/inquirer-common@0.11.11
    - @sap-ux/feature-toggle@0.3.7
    - @sap-ux/cf-deploy-config-inquirer@0.5.93
    - @sap-ux/deploy-config-generator-shared@0.1.95
    - @sap-ux/fiori-generator-shared@0.13.76

## 0.2.137

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/cf-deploy-config-inquirer@0.5.92
    - @sap-ux/cf-deploy-config-writer@0.3.71
    - @sap-ux/deploy-config-generator-shared@0.1.95
    - @sap-ux/fiori-generator-shared@0.13.76
    - @sap-ux/inquirer-common@0.11.10

## 0.2.136

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- Updated dependencies [c94cc8e]
- Updated dependencies [bb310dc]
- Updated dependencies [e5bc3ca]
    - @sap-ux/deploy-config-generator-shared@0.1.94
    - @sap-ux/fiori-generator-shared@0.13.75
    - @sap-ux/cf-deploy-config-writer@0.3.70
    - @sap-ux/inquirer-common@0.11.9
    - @sap-ux/project-access@1.35.6
    - @sap-ux/cf-deploy-config-inquirer@0.5.91

## 0.2.135

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/project-access@1.35.5
    - @sap-ux/inquirer-common@0.11.8
    - @sap-ux/deploy-config-generator-shared@0.1.93
    - @sap-ux/fiori-generator-shared@0.13.74
    - @sap-ux/cf-deploy-config-writer@0.3.69
    - @sap-ux/cf-deploy-config-inquirer@0.5.90

## 0.2.134

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/cf-deploy-config-inquirer@0.5.89
    - @sap-ux/cf-deploy-config-writer@0.3.68
    - @sap-ux/deploy-config-generator-shared@0.1.92
    - @sap-ux/fiori-generator-shared@0.13.73
    - @sap-ux/inquirer-common@0.11.7

## 0.2.133

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.91
- @sap-ux/fiori-generator-shared@0.13.72
- @sap-ux/cf-deploy-config-writer@0.3.67
- @sap-ux/project-access@1.35.4
- @sap-ux/inquirer-common@0.11.6
- @sap-ux/cf-deploy-config-inquirer@0.5.88

## 0.2.132

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.90
- @sap-ux/fiori-generator-shared@0.13.71
- @sap-ux/inquirer-common@0.11.5
- @sap-ux/cf-deploy-config-inquirer@0.5.87

## 0.2.131

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- Updated dependencies [346f09c]
    - @sap-ux/project-access@1.35.3
    - @sap-ux/cf-deploy-config-writer@0.3.66
    - @sap-ux/fiori-generator-shared@0.13.70
    - @sap-ux/inquirer-common@0.11.4
    - @sap-ux/deploy-config-generator-shared@0.1.89
    - @sap-ux/cf-deploy-config-inquirer@0.5.86

## 0.2.130

_Released: 2026-02-12T16:26:42Z_

### Patch Changes

- Updated dependencies [c21f1b6]
    - @sap-ux/cf-deploy-config-writer@0.3.65

## 0.2.129

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- Updated dependencies [d2b772d]
    - @sap-ux/project-access@1.35.2
    - @sap-ux/cf-deploy-config-writer@0.3.64
    - @sap-ux/fiori-generator-shared@0.13.69
    - @sap-ux/inquirer-common@0.11.3
    - @sap-ux/deploy-config-generator-shared@0.1.88
    - @sap-ux/cf-deploy-config-inquirer@0.5.85

## 0.2.128

_Released: 2026-02-11T12:08:25Z_

### Patch Changes

- Updated dependencies [14e0ab4]
    - @sap-ux/cf-deploy-config-writer@0.3.63

## 0.2.127

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/inquirer-common@0.11.2
    - @sap-ux/btp-utils@1.1.8
    - @sap-ux/deploy-config-generator-shared@0.1.87
    - @sap-ux/fiori-generator-shared@0.13.68
    - @sap-ux/cf-deploy-config-inquirer@0.5.84
    - @sap-ux/cf-deploy-config-writer@0.3.62
    - @sap-ux/project-access@1.35.1

## 0.2.126

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- Updated dependencies [1ad56d1]
    - @sap-ux/inquirer-common@0.11.1
    - @sap-ux/cf-deploy-config-inquirer@0.5.83
    - @sap-ux/deploy-config-generator-shared@0.1.86

## 0.2.125

_Released: 2026-02-09T11:21:43Z_

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/inquirer-common@0.11.0
    - @sap-ux/project-access@1.35.0
    - @sap-ux/cf-deploy-config-inquirer@0.5.82
    - @sap-ux/deploy-config-generator-shared@0.1.86
    - @sap-ux/cf-deploy-config-writer@0.3.61
    - @sap-ux/fiori-generator-shared@0.13.67

## 0.2.124

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- Updated dependencies [467e6aa]
    - @sap-ux/project-access@1.34.7
    - @sap-ux/cf-deploy-config-writer@0.3.60
    - @sap-ux/fiori-generator-shared@0.13.66
    - @sap-ux/deploy-config-generator-shared@0.1.85
    - @sap-ux/inquirer-common@0.10.26
    - @sap-ux/cf-deploy-config-inquirer@0.5.81

## 0.2.123

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.84
- @sap-ux/fiori-generator-shared@0.13.65
- @sap-ux/inquirer-common@0.10.25
- @sap-ux/cf-deploy-config-inquirer@0.5.80

## 0.2.122

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.83
- @sap-ux/fiori-generator-shared@0.13.64
- @sap-ux/inquirer-common@0.10.24
- @sap-ux/cf-deploy-config-inquirer@0.5.79

## 0.2.121

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/cf-deploy-config-writer@0.3.59
    - @sap-ux/fiori-generator-shared@0.13.63
    - @sap-ux/inquirer-common@0.10.23
    - @sap-ux/project-access@1.34.6
    - @sap-ux/deploy-config-generator-shared@0.1.82
    - @sap-ux/cf-deploy-config-inquirer@0.5.78

## 0.2.120

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- 9f11dd2: chore - address audit issues
- Updated dependencies [9f11dd2]
    - @sap-ux/cf-deploy-config-inquirer@0.5.77
    - @sap-ux/cf-deploy-config-writer@0.3.58
    - @sap-ux/inquirer-common@0.10.22
    - @sap-ux/feature-toggle@0.3.6
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/deploy-config-generator-shared@0.1.81
    - @sap-ux/fiori-generator-shared@0.13.62

## 0.2.119

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/project-access@1.34.5
    - @sap-ux/deploy-config-generator-shared@0.1.80
    - @sap-ux/fiori-generator-shared@0.13.61
    - @sap-ux/inquirer-common@0.10.21
    - @sap-ux/cf-deploy-config-writer@0.3.57
    - @sap-ux/cf-deploy-config-inquirer@0.5.76

## 0.2.118

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/inquirer-common@0.10.20
    - @sap-ux/deploy-config-generator-shared@0.1.79
    - @sap-ux/fiori-generator-shared@0.13.60
    - @sap-ux/cf-deploy-config-inquirer@0.5.75
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/cf-deploy-config-writer@0.3.56
    - @sap-ux/project-access@1.34.4

## 0.2.117

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- Updated dependencies [6d71400]
    - @sap-ux/project-access@1.34.3
    - @sap-ux/inquirer-common@0.10.19
    - @sap-ux/cf-deploy-config-writer@0.3.55
    - @sap-ux/fiori-generator-shared@0.13.59
    - @sap-ux/cf-deploy-config-inquirer@0.5.74
    - @sap-ux/deploy-config-generator-shared@0.1.78

## 0.2.116

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.77
- @sap-ux/fiori-generator-shared@0.13.58
- @sap-ux/inquirer-common@0.10.18
- @sap-ux/cf-deploy-config-inquirer@0.5.73

## 0.2.115

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.57
- @sap-ux/inquirer-common@0.10.17
- @sap-ux/deploy-config-generator-shared@0.1.76
- @sap-ux/cf-deploy-config-inquirer@0.5.72

## 0.2.114

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- d11943d: fix(deps): update dependency i18next to v25.8.0
- Updated dependencies [d11943d]
    - @sap-ux/cf-deploy-config-inquirer@0.5.71
    - @sap-ux/cf-deploy-config-writer@0.3.54
    - @sap-ux/deploy-config-generator-shared@0.1.75
    - @sap-ux/fiori-generator-shared@0.13.56
    - @sap-ux/inquirer-common@0.10.16

## 0.2.113

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.74
- @sap-ux/fiori-generator-shared@0.13.55
- @sap-ux/inquirer-common@0.10.15
- @sap-ux/cf-deploy-config-inquirer@0.5.70

## 0.2.112

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.14
- @sap-ux/cf-deploy-config-inquirer@0.5.69
- @sap-ux/deploy-config-generator-shared@0.1.73

## 0.2.111

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- Updated dependencies [be67fc4]
    - @sap-ux/project-access@1.34.2
    - @sap-ux/cf-deploy-config-writer@0.3.53
    - @sap-ux/fiori-generator-shared@0.13.54
    - @sap-ux/inquirer-common@0.10.13
    - @sap-ux/deploy-config-generator-shared@0.1.73
    - @sap-ux/cf-deploy-config-inquirer@0.5.68

## 0.2.110

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.72
- @sap-ux/fiori-generator-shared@0.13.53
- @sap-ux/inquirer-common@0.10.12
- @sap-ux/cf-deploy-config-inquirer@0.5.67

## 0.2.109

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- Updated dependencies [55ac9f0]
    - @sap-ux/project-access@1.34.1
    - @sap-ux/cf-deploy-config-writer@0.3.52
    - @sap-ux/fiori-generator-shared@0.13.52
    - @sap-ux/deploy-config-generator-shared@0.1.71
    - @sap-ux/inquirer-common@0.10.11
    - @sap-ux/cf-deploy-config-inquirer@0.5.66

## 0.2.108

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- Updated dependencies [b132944]
    - @sap-ux/project-access@1.34.0
    - @sap-ux/cf-deploy-config-writer@0.3.51
    - @sap-ux/fiori-generator-shared@0.13.51
    - @sap-ux/deploy-config-generator-shared@0.1.70
    - @sap-ux/inquirer-common@0.10.10
    - @sap-ux/cf-deploy-config-inquirer@0.5.65

## 0.2.107

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- Updated dependencies [f13d1c2]
    - @sap-ux/project-access@1.33.2
    - @sap-ux/cf-deploy-config-writer@0.3.50
    - @sap-ux/fiori-generator-shared@0.13.50
    - @sap-ux/deploy-config-generator-shared@0.1.69
    - @sap-ux/inquirer-common@0.10.9
    - @sap-ux/cf-deploy-config-inquirer@0.5.64

## 0.2.106

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/inquirer-common@0.10.8
    - @sap-ux/project-access@1.33.1
    - @sap-ux/deploy-config-generator-shared@0.1.68
    - @sap-ux/fiori-generator-shared@0.13.49
    - @sap-ux/cf-deploy-config-inquirer@0.5.63
    - @sap-ux/cf-deploy-config-writer@0.3.49

## 0.2.105

_Released: 2026-01-09T09:27:04Z_

### Patch Changes

- 8275370: Handle the overwrite answer

## 0.2.104

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- Updated dependencies [2204ad3]
    - @sap-ux/inquirer-common@0.10.7
    - @sap-ux/deploy-config-generator-shared@0.1.67
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/cf-deploy-config-inquirer@0.5.62

## 0.2.103

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- Updated dependencies [6382440]
    - @sap-ux/inquirer-common@0.10.6
    - @sap-ux/cf-deploy-config-inquirer@0.5.61
    - @sap-ux/deploy-config-generator-shared@0.1.67

## 0.2.102

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- Updated dependencies [03598eb]
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/deploy-config-generator-shared@0.1.67
    - @sap-ux/inquirer-common@0.10.5
    - @sap-ux/cf-deploy-config-inquirer@0.5.60

## 0.2.101

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- 62bb798: set conflicter option
- Updated dependencies [62bb798]
    - @sap-ux/fiori-generator-shared@0.13.47
    - @sap-ux/deploy-config-generator-shared@0.1.66
    - @sap-ux/inquirer-common@0.10.4
    - @sap-ux/cf-deploy-config-inquirer@0.5.59

## 0.2.100

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
    - @sap-ux/project-access@1.33.0
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/cf-deploy-config-inquirer@0.5.58
    - @sap-ux/cf-deploy-config-writer@0.3.48
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/inquirer-common@0.10.3
    - @sap-ux/deploy-config-generator-shared@0.1.65

## 0.2.99

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/cf-deploy-config-inquirer@0.5.57
    - @sap-ux/cf-deploy-config-writer@0.3.47
    - @sap-ux/inquirer-common@0.10.2
    - @sap-ux/project-access@1.32.17
    - @sap-ux/deploy-config-generator-shared@0.1.64
    - @sap-ux/fiori-generator-shared@0.13.45
    - @sap-ux/btp-utils@1.1.6

## 0.2.98

_Released: 2025-12-18T13:13:52Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.1
- @sap-ux/cf-deploy-config-inquirer@0.5.56
- @sap-ux/deploy-config-generator-shared@0.1.63

## 0.2.97

_Released: 2025-12-18T08:56:52Z_

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/inquirer-common@0.10.0
    - @sap-ux/deploy-config-generator-shared@0.1.63
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/cf-deploy-config-inquirer@0.5.55

## 0.2.96

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.63
- @sap-ux/fiori-generator-shared@0.13.44
- @sap-ux/inquirer-common@0.9.17
- @sap-ux/cf-deploy-config-inquirer@0.5.54

## 0.2.95

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/deploy-config-generator-shared@0.1.62
    - @sap-ux/cf-deploy-config-inquirer@0.5.53
    - @sap-ux/cf-deploy-config-writer@0.3.46
    - @sap-ux/fiori-generator-shared@0.13.43
    - @sap-ux/inquirer-common@0.9.16
    - @sap-ux/feature-toggle@0.3.5
    - @sap-ux/project-access@1.32.16
    - @sap-ux/btp-utils@1.1.6

## 0.2.94

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- Updated dependencies [7217d7d]
    - @sap-ux/project-access@1.32.15
    - @sap-ux/cf-deploy-config-writer@0.3.45
    - @sap-ux/fiori-generator-shared@0.13.42
    - @sap-ux/deploy-config-generator-shared@0.1.61
    - @sap-ux/inquirer-common@0.9.15
    - @sap-ux/cf-deploy-config-inquirer@0.5.52

## 0.2.93

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.14
- @sap-ux/cf-deploy-config-inquirer@0.5.51
- @sap-ux/deploy-config-generator-shared@0.1.60

## 0.2.92

_Released: 2025-12-11T09:08:37Z_

### Patch Changes

- Updated dependencies [d4291ec]
    - @sap-ux/cf-deploy-config-inquirer@0.5.50

## 0.2.91

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- Updated dependencies [4bdced0]
    - @sap-ux/project-access@1.32.14
    - @sap-ux/cf-deploy-config-writer@0.3.44
    - @sap-ux/fiori-generator-shared@0.13.41
    - @sap-ux/deploy-config-generator-shared@0.1.60
    - @sap-ux/inquirer-common@0.9.13
    - @sap-ux/cf-deploy-config-inquirer@0.5.49

## 0.2.90

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- Updated dependencies [985223a]
    - @sap-ux/project-access@1.32.13
    - @sap-ux/cf-deploy-config-writer@0.3.43
    - @sap-ux/fiori-generator-shared@0.13.40
    - @sap-ux/deploy-config-generator-shared@0.1.59
    - @sap-ux/inquirer-common@0.9.12
    - @sap-ux/cf-deploy-config-inquirer@0.5.48

## 0.2.89

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.58
- @sap-ux/fiori-generator-shared@0.13.39
- @sap-ux/cf-deploy-config-writer@0.3.42
- @sap-ux/inquirer-common@0.9.11
- @sap-ux/cf-deploy-config-inquirer@0.5.47

## 0.2.88

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- Updated dependencies [d202c17]
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/deploy-config-generator-shared@0.1.57
    - @sap-ux/inquirer-common@0.9.10
    - @sap-ux/cf-deploy-config-inquirer@0.5.46

## 0.2.87

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- Updated dependencies [45fe64e]
    - @sap-ux/project-access@1.32.12
    - @sap-ux/cf-deploy-config-writer@0.3.41
    - @sap-ux/fiori-generator-shared@0.13.37
    - @sap-ux/deploy-config-generator-shared@0.1.56
    - @sap-ux/inquirer-common@0.9.9
    - @sap-ux/cf-deploy-config-inquirer@0.5.45

## 0.2.86

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- Updated dependencies [07725fe]
    - @sap-ux/project-access@1.32.11
    - @sap-ux/cf-deploy-config-writer@0.3.40
    - @sap-ux/fiori-generator-shared@0.13.36
    - @sap-ux/deploy-config-generator-shared@0.1.55
    - @sap-ux/inquirer-common@0.9.8
    - @sap-ux/cf-deploy-config-inquirer@0.5.44

## 0.2.85

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.7
- @sap-ux/deploy-config-generator-shared@0.1.54
- @sap-ux/fiori-generator-shared@0.13.35
- @sap-ux/cf-deploy-config-writer@0.3.39
- @sap-ux/project-access@1.32.10
- @sap-ux/cf-deploy-config-inquirer@0.5.43

## 0.2.84

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.6
- @sap-ux/cf-deploy-config-inquirer@0.5.42
- @sap-ux/deploy-config-generator-shared@0.1.53

## 0.2.83

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- Updated dependencies [597834f]
    - @sap-ux/inquirer-common@0.9.5
    - @sap-ux/cf-deploy-config-inquirer@0.5.41
    - @sap-ux/deploy-config-generator-shared@0.1.53

## 0.2.82

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- Updated dependencies [7c09c8e]
- Updated dependencies [1c13c9c]
    - @sap-ux/project-access@1.32.9
    - @sap-ux/cf-deploy-config-writer@0.3.38
    - @sap-ux/fiori-generator-shared@0.13.34
    - @sap-ux/deploy-config-generator-shared@0.1.53
    - @sap-ux/inquirer-common@0.9.4
    - @sap-ux/cf-deploy-config-inquirer@0.5.40

## 0.2.81

_Released: 2025-11-12T16:47:06Z_

### Patch Changes

- 744fa93: Updating @ui5/cli references to v4 and align version
- Updated dependencies [744fa93]
    - @sap-ux/cf-deploy-config-writer@0.3.37

## 0.2.80

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.3
- @sap-ux/cf-deploy-config-inquirer@0.5.39
- @sap-ux/deploy-config-generator-shared@0.1.52

## 0.2.79

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.33
- @sap-ux/inquirer-common@0.9.2
- @sap-ux/deploy-config-generator-shared@0.1.52
- @sap-ux/cf-deploy-config-inquirer@0.5.38

## 0.2.78

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/deploy-config-generator-shared@0.1.51
    - @sap-ux/cf-deploy-config-inquirer@0.5.37
    - @sap-ux/cf-deploy-config-writer@0.3.36
    - @sap-ux/fiori-generator-shared@0.13.32
    - @sap-ux/inquirer-common@0.9.1
    - @sap-ux/feature-toggle@0.3.4
    - @sap-ux/project-access@1.32.8
    - @sap-ux/btp-utils@1.1.5

## 0.2.77

_Released: 2025-11-03T10:50:00Z_

### Patch Changes

- Updated dependencies [4ddcff3]
    - @sap-ux/inquirer-common@0.9.0
    - @sap-ux/cf-deploy-config-inquirer@0.5.36
    - @sap-ux/deploy-config-generator-shared@0.1.50

## 0.2.76

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.50
- @sap-ux/fiori-generator-shared@0.13.31
- @sap-ux/inquirer-common@0.8.10
- @sap-ux/cf-deploy-config-inquirer@0.5.35

## 0.2.75

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.49
- @sap-ux/fiori-generator-shared@0.13.30
- @sap-ux/inquirer-common@0.8.9
- @sap-ux/cf-deploy-config-inquirer@0.5.34

## 0.2.74

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.48
- @sap-ux/fiori-generator-shared@0.13.29
- @sap-ux/inquirer-common@0.8.8
- @sap-ux/cf-deploy-config-inquirer@0.5.33

## 0.2.73

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- Updated dependencies [d895232]
    - @sap-ux/project-access@1.32.7
    - @sap-ux/cf-deploy-config-writer@0.3.35
    - @sap-ux/fiori-generator-shared@0.13.28
    - @sap-ux/deploy-config-generator-shared@0.1.47
    - @sap-ux/inquirer-common@0.8.7
    - @sap-ux/cf-deploy-config-inquirer@0.5.32

## 0.2.72

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- fa9580c: chore - Rimraf upgrade
- Updated dependencies [fa9580c]
    - @sap-ux/cf-deploy-config-writer@0.3.34
    - @sap-ux/feature-toggle@0.3.3
    - @sap-ux/inquirer-common@0.8.6
    - @sap-ux/deploy-config-generator-shared@0.1.46
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/cf-deploy-config-inquirer@0.5.31

## 0.2.71

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- Updated dependencies [ea0a942]
    - @sap-ux/project-access@1.32.6
    - @sap-ux/cf-deploy-config-writer@0.3.33
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/deploy-config-generator-shared@0.1.46
    - @sap-ux/inquirer-common@0.8.5
    - @sap-ux/cf-deploy-config-inquirer@0.5.30

## 0.2.70

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- Updated dependencies [06bc541]
    - @sap-ux/inquirer-common@0.8.4
    - @sap-ux/cf-deploy-config-inquirer@0.5.29
    - @sap-ux/deploy-config-generator-shared@0.1.45

## 0.2.69

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- Updated dependencies [c5d7915]
    - @sap-ux/project-access@1.32.5
    - @sap-ux/cf-deploy-config-writer@0.3.32
    - @sap-ux/fiori-generator-shared@0.13.26
    - @sap-ux/deploy-config-generator-shared@0.1.45
    - @sap-ux/inquirer-common@0.8.3
    - @sap-ux/cf-deploy-config-inquirer@0.5.28

## 0.2.68

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.44
- @sap-ux/fiori-generator-shared@0.13.25
- @sap-ux/inquirer-common@0.8.2
- @sap-ux/cf-deploy-config-inquirer@0.5.27

## 0.2.67

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- Updated dependencies [d4dabbd]
    - @sap-ux/fiori-generator-shared@0.13.24
    - @sap-ux/deploy-config-generator-shared@0.1.43
    - @sap-ux/inquirer-common@0.8.1
    - @sap-ux/cf-deploy-config-inquirer@0.5.26

## 0.2.66

_Released: 2025-10-15T16:45:46Z_

### Patch Changes

- Updated dependencies [4053369]
    - @sap-ux/inquirer-common@0.8.0
    - @sap-ux/cf-deploy-config-inquirer@0.5.25
    - @sap-ux/deploy-config-generator-shared@0.1.42

## 0.2.65

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- Updated dependencies [bacaf93]
    - @sap-ux/fiori-generator-shared@0.13.23
    - @sap-ux/feature-toggle@0.3.2
    - @sap-ux/deploy-config-generator-shared@0.1.42
    - @sap-ux/inquirer-common@0.7.51
    - @sap-ux/cf-deploy-config-inquirer@0.5.24

## 0.2.64

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.50
- @sap-ux/cf-deploy-config-inquirer@0.5.23
- @sap-ux/deploy-config-generator-shared@0.1.41

## 0.2.63

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.3.31
- @sap-ux/project-access@1.32.4
- @sap-ux/fiori-generator-shared@0.13.22
- @sap-ux/inquirer-common@0.7.49
- @sap-ux/deploy-config-generator-shared@0.1.41
- @sap-ux/cf-deploy-config-inquirer@0.5.22

## 0.2.62

_Released: 2025-10-10T09:39:17Z_

### Patch Changes

- Updated dependencies [e015869]
    - @sap-ux/cf-deploy-config-inquirer@0.5.21

## 0.2.61

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.3.30
- @sap-ux/deploy-config-generator-shared@0.1.40
- @sap-ux/fiori-generator-shared@0.13.21
- @sap-ux/inquirer-common@0.7.48
- @sap-ux/cf-deploy-config-inquirer@0.5.20

## 0.2.60

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/cf-deploy-config-inquirer@0.5.19
    - @sap-ux/cf-deploy-config-writer@0.3.29
    - @sap-ux/fiori-generator-shared@0.13.20
    - @sap-ux/inquirer-common@0.7.47
    - @sap-ux/project-access@1.32.3
    - @sap-ux/btp-utils@1.1.4
    - @sap-ux/deploy-config-generator-shared@0.1.39

## 0.2.59

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.3.28
- @sap-ux/project-access@1.32.2
- @sap-ux/fiori-generator-shared@0.13.19
- @sap-ux/inquirer-common@0.7.46
- @sap-ux/deploy-config-generator-shared@0.1.38
- @sap-ux/cf-deploy-config-inquirer@0.5.18

## 0.2.58

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/cf-deploy-config-inquirer@0.5.17
    - @sap-ux/cf-deploy-config-writer@0.3.27
    - @sap-ux/deploy-config-generator-shared@0.1.37
    - @sap-ux/fiori-generator-shared@0.13.18
    - @sap-ux/inquirer-common@0.7.45

## 0.2.57

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/inquirer-common@0.7.44
    - @sap-ux/btp-utils@1.1.2
    - @sap-ux/deploy-config-generator-shared@0.1.36
    - @sap-ux/fiori-generator-shared@0.13.17
    - @sap-ux/cf-deploy-config-inquirer@0.5.16
    - @sap-ux/cf-deploy-config-writer@0.3.26
    - @sap-ux/project-access@1.32.1

## 0.2.56

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- Updated dependencies [f9b4afe]
    - @sap-ux/project-access@1.32.0
    - @sap-ux/cf-deploy-config-writer@0.3.25
    - @sap-ux/fiori-generator-shared@0.13.16
    - @sap-ux/deploy-config-generator-shared@0.1.35
    - @sap-ux/inquirer-common@0.7.43
    - @sap-ux/cf-deploy-config-inquirer@0.5.15

## 0.2.55

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- Updated dependencies [c385a76]
    - @sap-ux/project-access@1.31.0
    - @sap-ux/cf-deploy-config-writer@0.3.24
    - @sap-ux/fiori-generator-shared@0.13.15
    - @sap-ux/deploy-config-generator-shared@0.1.34
    - @sap-ux/inquirer-common@0.7.42
    - @sap-ux/cf-deploy-config-inquirer@0.5.14

## 0.2.54

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.3.23
- @sap-ux/project-access@1.30.14
- @sap-ux/fiori-generator-shared@0.13.14
- @sap-ux/inquirer-common@0.7.41
- @sap-ux/deploy-config-generator-shared@0.1.33
- @sap-ux/cf-deploy-config-inquirer@0.5.13

## 0.2.53

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- Updated dependencies [3c094af]
    - @sap-ux/fiori-generator-shared@0.13.13
    - @sap-ux/deploy-config-generator-shared@0.1.32
    - @sap-ux/inquirer-common@0.7.40
    - @sap-ux/cf-deploy-config-inquirer@0.5.12

## 0.2.52

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- Updated dependencies [04d2103]
    - @sap-ux/feature-toggle@0.3.1
    - @sap-ux/inquirer-common@0.7.39
    - @sap-ux/deploy-config-generator-shared@0.1.31
    - @sap-ux/fiori-generator-shared@0.13.12
    - @sap-ux/cf-deploy-config-inquirer@0.5.11

## 0.2.51

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.31
- @sap-ux/fiori-generator-shared@0.13.12
- @sap-ux/inquirer-common@0.7.38
- @sap-ux/cf-deploy-config-inquirer@0.5.10

## 0.2.50

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/cf-deploy-config-writer@0.3.22
    - @sap-ux/inquirer-common@0.7.37
    - @sap-ux/btp-utils@1.1.1
    - @sap-ux/deploy-config-generator-shared@0.1.30
    - @sap-ux/fiori-generator-shared@0.13.11
    - @sap-ux/cf-deploy-config-inquirer@0.5.9
    - @sap-ux/project-access@1.30.13

## 0.2.49

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.29
- @sap-ux/fiori-generator-shared@0.13.10
- @sap-ux/inquirer-common@0.7.36
- @sap-ux/cf-deploy-config-inquirer@0.5.8

## 0.2.48

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- Updated dependencies [178dbea]
    - @sap-ux/cf-deploy-config-inquirer@0.5.7
    - @sap-ux/cf-deploy-config-writer@0.3.21
    - @sap-ux/project-access@1.30.12
    - @sap-ux/fiori-generator-shared@0.13.9
    - @sap-ux/inquirer-common@0.7.35
    - @sap-ux/deploy-config-generator-shared@0.1.28

## 0.2.47

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/project-access@1.30.11
- @sap-ux/cf-deploy-config-writer@0.3.20
- @sap-ux/fiori-generator-shared@0.13.8
- @sap-ux/deploy-config-generator-shared@0.1.27
- @sap-ux/inquirer-common@0.7.34
- @sap-ux/cf-deploy-config-inquirer@0.5.6

## 0.2.46

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.33
- @sap-ux/cf-deploy-config-inquirer@0.5.5
- @sap-ux/deploy-config-generator-shared@0.1.26

## 0.2.45

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.7
- @sap-ux/inquirer-common@0.7.32
- @sap-ux/deploy-config-generator-shared@0.1.26
- @sap-ux/cf-deploy-config-inquirer@0.5.4

## 0.2.44

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.3.19
- @sap-ux/project-access@1.30.10
- @sap-ux/fiori-generator-shared@0.13.6
- @sap-ux/inquirer-common@0.7.31
- @sap-ux/deploy-config-generator-shared@0.1.25
- @sap-ux/cf-deploy-config-inquirer@0.5.3

## 0.2.43

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- Updated dependencies [9fa7f0b]
    - @sap-ux/inquirer-common@0.7.30
    - @sap-ux/cf-deploy-config-inquirer@0.5.2
    - @sap-ux/deploy-config-generator-shared@0.1.24

## 0.2.42

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- @sap-ux/project-access@1.30.9
- @sap-ux/cf-deploy-config-writer@0.3.18
- @sap-ux/fiori-generator-shared@0.13.5
- @sap-ux/deploy-config-generator-shared@0.1.24
- @sap-ux/inquirer-common@0.7.29
- @sap-ux/cf-deploy-config-inquirer@0.5.1

## 0.2.41

_Released: 2025-07-30T11:42:24Z_

### Patch Changes

- 6e2c5aa: fix overwrite prompt conflict
- Updated dependencies [6e2c5aa]
    - @sap-ux/cf-deploy-config-inquirer@0.5.0

## 0.2.40

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- Updated dependencies [4e0bd83]
    - @sap-ux/project-access@1.30.8
    - @sap-ux/cf-deploy-config-writer@0.3.17
    - @sap-ux/fiori-generator-shared@0.13.4
    - @sap-ux/deploy-config-generator-shared@0.1.23
    - @sap-ux/inquirer-common@0.7.28
    - @sap-ux/cf-deploy-config-inquirer@0.4.1

## 0.2.39

_Released: 2025-07-24T09:25:40Z_

### Patch Changes

- 089b56f: updates extension types and extends prompt options in sub gens
- Updated dependencies [089b56f]
    - @sap-ux/cf-deploy-config-inquirer@0.4.0

## 0.2.38

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- Updated dependencies [ca44076]
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/deploy-config-generator-shared@0.1.22
    - @sap-ux/inquirer-common@0.7.27
    - @sap-ux/cf-deploy-config-inquirer@0.3.30

## 0.2.37

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.26
- @sap-ux/cf-deploy-config-inquirer@0.3.29
- @sap-ux/deploy-config-generator-shared@0.1.21

## 0.2.36

_Released: 2025-07-17T13:47:26Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.3.16
- @sap-ux/deploy-config-generator-shared@0.1.21

## 0.2.35

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.25
- @sap-ux/cf-deploy-config-inquirer@0.3.28
- @sap-ux/deploy-config-generator-shared@0.1.20

## 0.2.34

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- Updated dependencies [d75db00]
    - @sap-ux/fiori-generator-shared@0.13.2
    - @sap-ux/deploy-config-generator-shared@0.1.20
    - @sap-ux/inquirer-common@0.7.24
    - @sap-ux/cf-deploy-config-inquirer@0.3.27

## 0.2.33

_Released: 2025-07-09T12:11:27Z_

### Patch Changes

- Updated dependencies [97a61f2]
    - @sap-ux/cf-deploy-config-writer@0.3.15

## 0.2.32

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- Updated dependencies [58cdce6]
    - @sap-ux/project-access@1.30.7
    - @sap-ux/cf-deploy-config-writer@0.3.14
    - @sap-ux/fiori-generator-shared@0.13.1
    - @sap-ux/deploy-config-generator-shared@0.1.19
    - @sap-ux/inquirer-common@0.7.23
    - @sap-ux/cf-deploy-config-inquirer@0.3.26

## 0.2.31

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- Updated dependencies [58abe82]
    - @sap-ux/fiori-generator-shared@0.13.0
    - @sap-ux/deploy-config-generator-shared@0.1.18
    - @sap-ux/inquirer-common@0.7.22
    - @sap-ux/cf-deploy-config-inquirer@0.3.25

## 0.2.30

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/deploy-config-generator-shared@0.1.17
    - @sap-ux/cf-deploy-config-inquirer@0.3.24
    - @sap-ux/cf-deploy-config-writer@0.3.13
    - @sap-ux/fiori-generator-shared@0.12.16
    - @sap-ux/inquirer-common@0.7.21

## 0.2.29

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.3.12
- @sap-ux/project-access@1.30.6
- @sap-ux/fiori-generator-shared@0.12.15
- @sap-ux/inquirer-common@0.7.20
- @sap-ux/deploy-config-generator-shared@0.1.16
- @sap-ux/cf-deploy-config-inquirer@0.3.23

## 0.2.28

_Released: 2025-07-03T13:03:26Z_

### Patch Changes

- Updated dependencies [58df005]
    - @sap-ux/cf-deploy-config-writer@0.3.11

## 0.2.27

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- Updated dependencies [7a4543e]
    - @sap-ux/project-access@1.30.5
    - @sap-ux/cf-deploy-config-writer@0.3.10
    - @sap-ux/fiori-generator-shared@0.12.14
    - @sap-ux/deploy-config-generator-shared@0.1.15
    - @sap-ux/inquirer-common@0.7.19
    - @sap-ux/cf-deploy-config-inquirer@0.3.22

## 0.2.26

_Released: 2025-07-03T11:26:39Z_

### Patch Changes

- Updated dependencies [1998ebb]
    - @sap-ux/cf-deploy-config-writer@0.3.9

## 0.2.25

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
- Updated dependencies [b9675bb]
    - @sap-ux/deploy-config-generator-shared@0.1.14
    - @sap-ux/cf-deploy-config-inquirer@0.3.21
    - @sap-ux/cf-deploy-config-writer@0.3.8
    - @sap-ux/fiori-generator-shared@0.12.13
    - @sap-ux/inquirer-common@0.7.18

## 0.2.24

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- Updated dependencies [f75b89d]
    - @sap-ux/project-access@1.30.4
    - @sap-ux/cf-deploy-config-writer@0.3.7
    - @sap-ux/fiori-generator-shared@0.12.12
    - @sap-ux/deploy-config-generator-shared@0.1.13
    - @sap-ux/inquirer-common@0.7.17
    - @sap-ux/cf-deploy-config-inquirer@0.3.20

## 0.2.23

_Released: 2025-06-27T09:27:28Z_

### Patch Changes

- Updated dependencies [48af01a]
    - @sap-ux/cf-deploy-config-inquirer@0.3.19

## 0.2.22

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.12
- @sap-ux/fiori-generator-shared@0.12.11
- @sap-ux/inquirer-common@0.7.16
- @sap-ux/cf-deploy-config-inquirer@0.3.18

## 0.2.21

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- Updated dependencies [4fef16a]
    - @sap-ux/fiori-generator-shared@0.12.10
    - @sap-ux/deploy-config-generator-shared@0.1.11
    - @sap-ux/inquirer-common@0.7.15
    - @sap-ux/cf-deploy-config-inquirer@0.3.17

## 0.2.20

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- @sap-ux/deploy-config-generator-shared@0.1.10
- @sap-ux/project-access@1.30.3
- @sap-ux/cf-deploy-config-writer@0.3.6
- @sap-ux/fiori-generator-shared@0.12.9
- @sap-ux/inquirer-common@0.7.14
- @sap-ux/cf-deploy-config-inquirer@0.3.16

## 0.2.19

_Released: 2025-06-23T11:04:05Z_

### Patch Changes

- Updated dependencies [ff6ff97]
    - @sap-ux/cf-deploy-config-inquirer@0.3.15

## 0.2.18

_Released: 2025-06-18T14:50:19Z_

### Patch Changes

- Updated dependencies [3ea811a]
    - @sap-ux/cf-deploy-config-writer@0.3.5

## 0.2.17

_Released: 2025-06-17T13:40:19Z_

### Patch Changes

- Updated dependencies [c9f79c1]
    - @sap-ux/cf-deploy-config-inquirer@0.3.14

## 0.2.16

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- Updated dependencies [163522f]
    - @sap-ux/fiori-generator-shared@0.12.8
    - @sap-ux/deploy-config-generator-shared@0.1.9
    - @sap-ux/inquirer-common@0.7.13
    - @sap-ux/cf-deploy-config-inquirer@0.3.13

## 0.2.15

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- Updated dependencies [20cc54f]
    - @sap-ux/inquirer-common@0.7.12
    - @sap-ux/cf-deploy-config-inquirer@0.3.12
    - @sap-ux/deploy-config-generator-shared@0.1.8

## 0.2.14

_Released: 2025-06-13T15:01:35Z_

### Patch Changes

- Updated dependencies [11c317d]
    - @sap-ux/cf-deploy-config-writer@0.3.4

## 0.2.13

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.11
- @sap-ux/cf-deploy-config-inquirer@0.3.11
- @sap-ux/deploy-config-generator-shared@0.1.8

## 0.2.12

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- Updated dependencies [bf752f3]
    - @sap-ux/inquirer-common@0.7.10
    - @sap-ux/cf-deploy-config-inquirer@0.3.10
    - @sap-ux/deploy-config-generator-shared@0.1.8

## 0.2.11

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- Updated dependencies [4e6c22e]
    - @sap-ux/fiori-generator-shared@0.12.7
    - @sap-ux/deploy-config-generator-shared@0.1.8
    - @sap-ux/inquirer-common@0.7.9
    - @sap-ux/cf-deploy-config-inquirer@0.3.9

## 0.2.10

_Released: 2025-06-09T13:13:13Z_

### Patch Changes

- 7132e18: add conflicter force prop for yui usage

## 0.2.9

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- Updated dependencies [d6943aa]
    - @sap-ux/inquirer-common@0.7.8
    - @sap-ux/cf-deploy-config-inquirer@0.3.8
    - @sap-ux/deploy-config-generator-shared@0.1.7
    - @sap-ux/cf-deploy-config-writer@0.3.3

## 0.2.8

_Released: 2025-06-06T09:19:35Z_

### Patch Changes

- 3630ec9: fixs for abap headless

## 0.2.7

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- Updated dependencies [95a816d]
    - @sap-ux/fiori-generator-shared@0.12.6
    - @sap-ux/deploy-config-generator-shared@0.1.6
    - @sap-ux/inquirer-common@0.7.7
    - @sap-ux/cf-deploy-config-inquirer@0.3.7

## 0.2.6

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- Updated dependencies [15ec5c4]
    - @sap-ux/fiori-generator-shared@0.12.5
    - @sap-ux/deploy-config-generator-shared@0.1.5
    - @sap-ux/inquirer-common@0.7.6
    - @sap-ux/cf-deploy-config-inquirer@0.3.6

## 0.2.5

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- Updated dependencies [91726b0]
    - @sap-ux/fiori-generator-shared@0.12.4
    - @sap-ux/deploy-config-generator-shared@0.1.4
    - @sap-ux/inquirer-common@0.7.5
    - @sap-ux/cf-deploy-config-inquirer@0.3.5

## 0.2.4

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.3.2
- @sap-ux/project-access@1.30.2
- @sap-ux/fiori-generator-shared@0.12.3
- @sap-ux/inquirer-common@0.7.4
- @sap-ux/deploy-config-generator-shared@0.1.3
- @sap-ux/cf-deploy-config-inquirer@0.3.4

## 0.2.3

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- Updated dependencies [ac55cca]
    - @sap-ux/fiori-generator-shared@0.12.2
    - @sap-ux/deploy-config-generator-shared@0.1.2
    - @sap-ux/inquirer-common@0.7.3
    - @sap-ux/cf-deploy-config-inquirer@0.3.3

## 0.2.2

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- Updated dependencies [b3fe5b8]
    - @sap-ux/inquirer-common@0.7.2
    - @sap-ux/cf-deploy-config-inquirer@0.3.2
    - @sap-ux/deploy-config-generator-shared@0.1.1

## 0.2.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- Updated dependencies [66b88e1]
    - @sap-ux/inquirer-common@0.7.1
    - @sap-ux/cf-deploy-config-writer@0.3.1
    - @sap-ux/project-access@1.30.1
    - @sap-ux/cf-deploy-config-inquirer@0.3.1
    - @sap-ux/deploy-config-generator-shared@0.1.1
    - @sap-ux/fiori-generator-shared@0.12.1

## 0.2.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/deploy-config-generator-shared@0.1.0
    - @sap-ux/cf-deploy-config-inquirer@0.3.0
    - @sap-ux/cf-deploy-config-writer@0.3.0
    - @sap-ux/fiori-generator-shared@0.12.0
    - @sap-ux/inquirer-common@0.7.0
    - @sap-ux/feature-toggle@0.3.0
    - @sap-ux/project-access@1.30.0
    - @sap-ux/btp-utils@1.1.0

## 0.1.60

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- Updated dependencies [5585f0d]
    - @sap-ux/feature-toggle@0.2.4
    - @sap-ux/inquirer-common@0.6.43
    - @sap-ux/deploy-config-generator-shared@0.0.47
    - @sap-ux/cf-deploy-config-inquirer@0.2.37

## 0.1.59

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- Updated dependencies [ea0e2c0]
    - @sap-ux/project-access@1.29.22
    - @sap-ux/cf-deploy-config-writer@0.2.13
    - @sap-ux/fiori-generator-shared@0.11.3
    - @sap-ux/deploy-config-generator-shared@0.0.47
    - @sap-ux/inquirer-common@0.6.42
    - @sap-ux/cf-deploy-config-inquirer@0.2.36

## 0.1.58

_Released: 2025-05-01T16:11:28Z_

### Patch Changes

- Updated dependencies [b339248]
    - @sap-ux/cf-deploy-config-writer@0.2.12

## 0.1.57

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.41
- @sap-ux/cf-deploy-config-inquirer@0.2.35
- @sap-ux/deploy-config-generator-shared@0.0.46

## 0.1.56

_Released: 2025-04-29T19:54:25Z_

### Patch Changes

- Updated dependencies [42d73c0]
    - @sap-ux/cf-deploy-config-writer@0.2.11

## 0.1.55

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.40
- @sap-ux/cf-deploy-config-inquirer@0.2.34
- @sap-ux/deploy-config-generator-shared@0.0.46

## 0.1.54

_Released: 2025-04-28T10:13:20Z_

### Patch Changes

- 65e178f: align npm modules
- Updated dependencies [65e178f]
    - @sap-ux/deploy-config-generator-shared@0.0.46
    - @sap-ux/cf-deploy-config-writer@0.2.10

## 0.1.53

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- Updated dependencies [7590bc3]
    - @sap-ux/cf-deploy-config-writer@0.2.9
    - @sap-ux/ui5-config@0.27.2
    - @sap-ux/project-access@1.29.21
    - @sap-ux/fiori-generator-shared@0.11.2
    - @sap-ux/inquirer-common@0.6.39
    - @sap-ux/deploy-config-generator-shared@0.0.45
    - @sap-ux/cf-deploy-config-inquirer@0.2.33

## 0.1.52

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- Updated dependencies [294bbe3]
    - @sap-ux/cf-deploy-config-writer@0.2.8
    - @sap-ux/project-access@1.29.20
    - @sap-ux/ui5-config@0.27.1
    - @sap-ux/fiori-generator-shared@0.11.1
    - @sap-ux/deploy-config-generator-shared@0.0.44
    - @sap-ux/inquirer-common@0.6.38
    - @sap-ux/cf-deploy-config-inquirer@0.2.32

## 0.1.51

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/fiori-generator-shared@0.11.0
    - @sap-ux/ui5-config@0.27.0
    - @sap-ux/deploy-config-generator-shared@0.0.43
    - @sap-ux/inquirer-common@0.6.37
    - @sap-ux/cf-deploy-config-writer@0.2.7
    - @sap-ux/project-access@1.29.19
    - @sap-ux/cf-deploy-config-inquirer@0.2.31

## 0.1.50

_Released: 2025-04-23T11:55:54Z_

### Patch Changes

- Updated dependencies [5f18839]
    - @sap-ux/cf-deploy-config-writer@0.2.6

## 0.1.49

_Released: 2025-04-22T12:06:47Z_

### Patch Changes

- Updated dependencies [6578d86]
    - @sap-ux/cf-deploy-config-inquirer@0.2.30

## 0.1.48

_Released: 2025-04-22T11:53:12Z_

### Patch Changes

- Updated dependencies [e0937db]
    - @sap-ux/cf-deploy-config-writer@0.2.5

## 0.1.47

_Released: 2025-04-17T16:19:59Z_

### Patch Changes

- Updated dependencies [ce3fd7a]
    - @sap-ux/cf-deploy-config-writer@0.2.4

## 0.1.46

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.36
- @sap-ux/cf-deploy-config-inquirer@0.2.29
- @sap-ux/deploy-config-generator-shared@0.0.42

## 0.1.45

_Released: 2025-04-16T10:08:22Z_

### Patch Changes

- d809536: update text label and handle options
- Updated dependencies [d809536]
    - @sap-ux/cf-deploy-config-inquirer@0.2.28

## 0.1.44

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.10.2
- @sap-ux/inquirer-common@0.6.35
- @sap-ux/deploy-config-generator-shared@0.0.42
- @sap-ux/cf-deploy-config-inquirer@0.2.27

## 0.1.43

_Released: 2025-04-15T07:40:05Z_

### Patch Changes

- 0cdc387: Expose App Frontend Service from cf-sub-generator, with minor code cleanup
- Updated dependencies [0cdc387]
    - @sap-ux/cf-deploy-config-inquirer@0.2.26
    - @sap-ux/cf-deploy-config-writer@0.2.3

## 0.1.42

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3
    - @sap-ux/cf-deploy-config-inquirer@0.2.25
    - @sap-ux/cf-deploy-config-writer@0.2.2
    - @sap-ux/deploy-config-generator-shared@0.0.41
    - @sap-ux/fiori-generator-shared@0.10.1
    - @sap-ux/inquirer-common@0.6.34

## 0.1.41

_Released: 2025-04-14T11:31:18Z_

### Patch Changes

- 77b7ab1: Introduce improvements to handle known issues with CAP
- Updated dependencies [77b7ab1]
    - @sap-ux/cf-deploy-config-writer@0.2.1

## 0.1.40

_Released: 2025-04-10T13:52:38Z_

### Patch Changes

- Updated dependencies [23e055a]
    - @sap-ux/fiori-generator-shared@0.10.0
    - @sap-ux/deploy-config-generator-shared@0.0.40
    - @sap-ux/inquirer-common@0.6.33
    - @sap-ux/cf-deploy-config-inquirer@0.2.24

## 0.1.39

_Released: 2025-04-09T14:52:12Z_

### Patch Changes

- Updated dependencies [4d3fe73]
    - @sap-ux/cf-deploy-config-writer@0.2.0

## 0.1.38

_Released: 2025-04-09T09:52:51Z_

### Patch Changes

- Updated dependencies [88d2a71]
    - @sap-ux/cf-deploy-config-inquirer@0.2.23

## 0.1.37

_Released: 2025-04-08T08:17:07Z_

### Patch Changes

- Updated dependencies [37c2e00]
    - @sap-ux/cf-deploy-config-writer@0.1.29

## 0.1.36

_Released: 2025-04-07T07:53:03Z_

### Patch Changes

- Updated dependencies [a8cbdcf]
    - @sap-ux/cf-deploy-config-writer@0.1.28

## 0.1.35

_Released: 2025-04-02T11:29:56Z_

### Patch Changes

- Updated dependencies [145f4c9]
    - @sap-ux/cf-deploy-config-writer@0.1.27

## 0.1.34

_Released: 2025-04-02T10:54:06Z_

### Patch Changes

- 04ac8a9: Ensure the completion msg is shown to the user

## 0.1.33

_Released: 2025-03-28T09:58:48Z_

### Patch Changes

- Updated dependencies [d148718]
    - @sap-ux/cf-deploy-config-writer@0.1.26

## 0.1.32

_Released: 2025-03-28T09:43:02Z_

### Patch Changes

- Updated dependencies [15222c2]
    - @sap-ux/cf-deploy-config-writer@0.1.25

## 0.1.31

_Released: 2025-03-26T12:15:41Z_

### Patch Changes

- Updated dependencies [ced5edf]
    - @sap-ux/inquirer-common@0.6.32
    - @sap-ux/deploy-config-generator-shared@0.0.39
    - @sap-ux/cf-deploy-config-inquirer@0.2.22

## 0.1.30

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- Updated dependencies [c3ebc82]
    - @sap-ux/project-access@1.29.18
    - @sap-ux/cf-deploy-config-writer@0.1.24
    - @sap-ux/fiori-generator-shared@0.9.11
    - @sap-ux/deploy-config-generator-shared@0.0.39
    - @sap-ux/inquirer-common@0.6.31
    - @sap-ux/cf-deploy-config-inquirer@0.2.21

## 0.1.29

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- Updated dependencies [224494c]
    - @sap-ux/ui5-config@0.26.5
    - @sap-ux/cf-deploy-config-writer@0.1.23
    - @sap-ux/project-access@1.29.17
    - @sap-ux/fiori-generator-shared@0.9.10
    - @sap-ux/inquirer-common@0.6.30
    - @sap-ux/deploy-config-generator-shared@0.0.38
    - @sap-ux/cf-deploy-config-inquirer@0.2.20

## 0.1.28

_Released: 2025-03-14T10:33:46Z_

### Patch Changes

- c3e7f11: remove mta id prompt for CAP flow
- Updated dependencies [c3e7f11]
    - @sap-ux/cf-deploy-config-inquirer@0.2.19

## 0.1.27

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/btp-utils@1.0.2
    - @sap-ux/inquirer-common@0.6.29
    - @sap-ux/ui5-config@0.26.4
    - @sap-ux/deploy-config-generator-shared@0.0.37
    - @sap-ux/cf-deploy-config-inquirer@0.2.18
    - @sap-ux/cf-deploy-config-writer@0.1.22
    - @sap-ux/fiori-generator-shared@0.9.9
    - @sap-ux/project-access@1.29.16

## 0.1.26

_Released: 2025-03-07T16:14:27Z_

### Patch Changes

- Updated dependencies [751865f]
    - @sap-ux/cf-deploy-config-writer@0.1.21

## 0.1.25

_Released: 2025-03-06T16:16:20Z_

### Patch Changes

- Updated dependencies [1ce7fe9]
    - @sap-ux/project-access@1.29.15
    - @sap-ux/cf-deploy-config-writer@0.1.20
    - @sap-ux/fiori-generator-shared@0.9.8
    - @sap-ux/deploy-config-generator-shared@0.0.36
    - @sap-ux/inquirer-common@0.6.28
    - @sap-ux/cf-deploy-config-inquirer@0.2.17

## 0.1.24

_Released: 2025-03-06T10:25:49Z_

### Patch Changes

- 19a19dd: add new main deploy gen module
- Updated dependencies [19a19dd]
    - @sap-ux/deploy-config-generator-shared@0.0.35

## 0.1.23

_Released: 2025-03-05T11:16:53Z_

### Patch Changes

- Updated dependencies [3cc8f8a]
    - @sap-ux/project-access@1.29.14
    - @sap-ux/cf-deploy-config-writer@0.1.19
    - @sap-ux/fiori-generator-shared@0.9.7
    - @sap-ux/deploy-config-generator-shared@0.0.34
    - @sap-ux/inquirer-common@0.6.27
    - @sap-ux/cf-deploy-config-inquirer@0.2.16

## 0.1.22

_Released: 2025-03-05T09:14:02Z_

### Patch Changes

- Updated dependencies [5817923]
    - @sap-ux/ui5-config@0.26.3
    - @sap-ux/cf-deploy-config-writer@0.1.18
    - @sap-ux/project-access@1.29.13
    - @sap-ux/fiori-generator-shared@0.9.6
    - @sap-ux/inquirer-common@0.6.26
    - @sap-ux/deploy-config-generator-shared@0.0.33
    - @sap-ux/cf-deploy-config-inquirer@0.2.15

## 0.1.21

_Released: 2025-03-04T08:55:15Z_

### Patch Changes

- Updated dependencies [cf05ceb]
    - @sap-ux/i18n@0.2.3
    - @sap-ux/project-access@1.29.12
    - @sap-ux/cf-deploy-config-writer@0.1.17
    - @sap-ux/fiori-generator-shared@0.9.5
    - @sap-ux/deploy-config-generator-shared@0.0.32
    - @sap-ux/inquirer-common@0.6.25
    - @sap-ux/cf-deploy-config-inquirer@0.2.14

## 0.1.20

_Released: 2025-03-03T12:20:10Z_

### Patch Changes

- 4f7f2b4: Fix windows test

## 0.1.19

_Released: 2025-03-03T11:06:12Z_

### Patch Changes

- Updated dependencies [d47a1b1]
    - @sap-ux/fiori-generator-shared@0.9.4
    - @sap-ux/deploy-config-generator-shared@0.0.31
    - @sap-ux/inquirer-common@0.6.24
    - @sap-ux/cf-deploy-config-inquirer@0.2.13

## 0.1.18

_Released: 2025-02-28T15:10:48Z_

### Patch Changes

- Updated dependencies [0f35b4b]
    - @sap-ux/project-access@1.29.11
    - @sap-ux/cf-deploy-config-writer@0.1.16
    - @sap-ux/fiori-generator-shared@0.9.3
    - @sap-ux/deploy-config-generator-shared@0.0.30
    - @sap-ux/inquirer-common@0.6.23
    - @sap-ux/cf-deploy-config-inquirer@0.2.12

## 0.1.17

_Released: 2025-02-28T13:15:22Z_

### Patch Changes

- 3ab6e46: ensure managed approuter is added

## 0.1.16

_Released: 2025-02-27T19:24:50Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.22
- @sap-ux/cf-deploy-config-inquirer@0.2.11

## 0.1.15

_Released: 2025-02-27T14:15:03Z_

### Patch Changes

- Updated dependencies [4b8577f]
    - @sap-ux/i18n@0.2.2
    - @sap-ux/fiori-generator-shared@0.9.2
    - @sap-ux/inquirer-common@0.6.21
    - @sap-ux/project-access@1.29.10
    - @sap-ux/deploy-config-generator-shared@0.0.29
    - @sap-ux/cf-deploy-config-inquirer@0.2.10
    - @sap-ux/cf-deploy-config-writer@0.1.15

## 0.1.14

_Released: 2025-02-27T09:48:07Z_

### Patch Changes

- d0b656b: change where inti and writing are executing when cf-sub-gen is loaded as a sub-gen
- Updated dependencies [d0b656b]
    - @sap-ux/cf-deploy-config-writer@0.1.14

## 0.1.13

_Released: 2025-02-27T08:22:17Z_

### Patch Changes

- Updated dependencies [c8c292c]
    - @sap-ux/project-access@1.29.9
    - @sap-ux/cf-deploy-config-writer@0.1.13
    - @sap-ux/fiori-generator-shared@0.9.1
    - @sap-ux/deploy-config-generator-shared@0.0.28
    - @sap-ux/inquirer-common@0.6.20
    - @sap-ux/cf-deploy-config-inquirer@0.2.9

## 0.1.12

_Released: 2025-02-25T13:27:18Z_

### Patch Changes

- a92b715: Init should only be run when standalone

## 0.1.11

_Released: 2025-02-24T10:50:02Z_

### Patch Changes

- d6118c9: Changes to support adding CAP MTA prompt to allow user generate MTA
- Updated dependencies [d6118c9]
    - @sap-ux/deploy-config-generator-shared@0.0.27
    - @sap-ux/cf-deploy-config-inquirer@0.2.8
    - @sap-ux/cf-deploy-config-writer@0.1.12

## 0.1.10

_Released: 2025-02-24T09:17:17Z_

### Patch Changes

- Updated dependencies [fffc3a7]
    - @sap-ux/fiori-generator-shared@0.9.0
    - @sap-ux/deploy-config-generator-shared@0.0.26
    - @sap-ux/inquirer-common@0.6.19
    - @sap-ux/cf-deploy-config-inquirer@0.2.7

## 0.1.9

_Released: 2025-02-17T13:42:22Z_

### Patch Changes

- Updated dependencies [c50e09f]
    - @sap-ux/project-access@1.29.8
    - @sap-ux/cf-deploy-config-writer@0.1.11
    - @sap-ux/fiori-generator-shared@0.8.1
    - @sap-ux/deploy-config-generator-shared@0.0.25
    - @sap-ux/inquirer-common@0.6.18
    - @sap-ux/cf-deploy-config-inquirer@0.2.6

## 0.1.8

_Released: 2025-02-13T17:39:11Z_

### Patch Changes

- Updated dependencies [fb4e328]
    - @sap-ux/fiori-generator-shared@0.8.0
    - @sap-ux/deploy-config-generator-shared@0.0.24
    - @sap-ux/inquirer-common@0.6.17
    - @sap-ux/cf-deploy-config-inquirer@0.2.5

## 0.1.7

_Released: 2025-02-13T10:58:34Z_

### Patch Changes

- Updated dependencies [2c0d657]
    - @sap-ux/project-access@1.29.7
    - @sap-ux/cf-deploy-config-writer@0.1.10
    - @sap-ux/fiori-generator-shared@0.7.29
    - @sap-ux/deploy-config-generator-shared@0.0.23
    - @sap-ux/inquirer-common@0.6.16
    - @sap-ux/cf-deploy-config-inquirer@0.2.4

## 0.1.6

_Released: 2025-02-13T10:39:20Z_

### Patch Changes

- Updated dependencies [7c96039]
    - @sap-ux/deploy-config-generator-shared@0.0.22

## 0.1.5

_Released: 2025-02-13T09:52:57Z_

### Patch Changes

- f9a2d8f: Update app-router version to address security fix
- Updated dependencies [f9a2d8f]
    - @sap-ux/cf-deploy-config-writer@0.1.9

## 0.1.4

_Released: 2025-02-13T08:52:01Z_

### Patch Changes

- Updated dependencies [f2d7864]
    - @sap-ux/cf-deploy-config-writer@0.1.8

## 0.1.3

_Released: 2025-02-07T19:58:32Z_

### Patch Changes

- Updated dependencies [ed8a9b9]
    - @sap-ux/ui5-config@0.26.2
    - @sap-ux/cf-deploy-config-writer@0.1.7
    - @sap-ux/project-access@1.29.6
    - @sap-ux/fiori-generator-shared@0.7.28
    - @sap-ux/inquirer-common@0.6.15
    - @sap-ux/deploy-config-generator-shared@0.0.21
    - @sap-ux/cf-deploy-config-inquirer@0.2.3

## 0.1.2

_Released: 2025-02-05T17:08:20Z_

### Patch Changes

- Updated dependencies [78bc772]
    - @sap-ux/i18n@0.2.1
    - @sap-ux/project-access@1.29.5
    - @sap-ux/cf-deploy-config-writer@0.1.6
    - @sap-ux/fiori-generator-shared@0.7.27
    - @sap-ux/deploy-config-generator-shared@0.0.20
    - @sap-ux/inquirer-common@0.6.14
    - @sap-ux/cf-deploy-config-inquirer@0.2.2

## 0.1.1

_Released: 2025-02-05T14:44:29Z_

### Patch Changes

- Updated dependencies [65f15d9]
    - @sap-ux/btp-utils@1.0.1
    - @sap-ux/cf-deploy-config-inquirer@0.2.1
    - @sap-ux/cf-deploy-config-writer@0.1.5
    - @sap-ux/deploy-config-generator-shared@0.0.19
    - @sap-ux/fiori-generator-shared@0.7.26
    - @sap-ux/inquirer-common@0.6.13

## 0.1.0

_Released: 2025-02-05T10:10:11Z_

### Minor Changes

- 9b755fc: adds new cf generator

### Patch Changes

- Updated dependencies [9b755fc]
    - @sap-ux/cf-deploy-config-inquirer@0.2.0
    - @sap-ux/deploy-config-generator-shared@0.0.18

## 0.0.10

_Released: 2025-02-04T15:39:07Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.1.4
- @sap-ux/deploy-config-generator-shared@0.0.17
- @sap-ux/inquirer-common@0.6.12
- @sap-ux/cf-deploy-config-inquirer@0.1.26

## 0.0.9

_Released: 2025-02-04T14:25:43Z_

### Patch Changes

- @sap-ux/cf-deploy-config-inquirer@0.1.25
- @sap-ux/cf-deploy-config-writer@0.1.3
- @sap-ux/deploy-config-generator-shared@0.0.16
- @sap-ux/inquirer-common@0.6.11

## 0.0.8

_Released: 2025-01-30T10:04:50Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.1.2
- @sap-ux/deploy-config-generator-shared@0.0.15
- @sap-ux/inquirer-common@0.6.10
- @sap-ux/cf-deploy-config-inquirer@0.1.24

## 0.0.7

_Released: 2025-01-29T17:41:08Z_

### Patch Changes

- Updated dependencies [5e3a5f8]
    - @sap-ux/inquirer-common@0.6.9
    - @sap-ux/cf-deploy-config-inquirer@0.1.23

## 0.0.6

_Released: 2025-01-29T13:31:31Z_

### Patch Changes

- @sap-ux/cf-deploy-config-inquirer@0.1.22
- @sap-ux/cf-deploy-config-writer@0.1.1
- @sap-ux/deploy-config-generator-shared@0.0.14
- @sap-ux/inquirer-common@0.6.8

## 0.0.5

_Released: 2025-01-29T12:28:18Z_

### Patch Changes

- Updated dependencies [3ff99e2]
    - @sap-ux/cf-deploy-config-writer@0.1.0

## 0.0.4

_Released: 2025-01-28T09:20:06Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.0.19
- @sap-ux/deploy-config-generator-shared@0.0.13
- @sap-ux/inquirer-common@0.6.7
- @sap-ux/cf-deploy-config-inquirer@0.1.21

## 0.0.3

_Released: 2025-01-27T18:57:16Z_

### Patch Changes

- @sap-ux/cf-deploy-config-writer@0.0.18
- @sap-ux/inquirer-common@0.6.6
- @sap-ux/deploy-config-generator-shared@0.0.12
- @sap-ux/cf-deploy-config-inquirer@0.1.20

## 0.0.2

_Released: 2025-01-22T17:11:37Z_

### Patch Changes

- Updated dependencies [080bda2]
    - @sap-ux/inquirer-common@0.6.5
    - @sap-ux/cf-deploy-config-inquirer@0.1.19

## 0.0.1

_Released: 2025-02-04T15:39:07Z_

### Patch Changes

- 6b6c64a: adds new module cf deploy config sub gen
- Updated dependencies [6b6c64a]
    - @sap-ux/deploy-config-generator-shared@0.0.11
    - @sap-ux/cf-deploy-config-inquirer@0.1.18
