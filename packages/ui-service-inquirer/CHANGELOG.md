# @sap-ux/ui-service-inquirer

## 1.0.81

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.1.1 → 2.1.2
- @sap-ux/odata-service-inquirer 3.4.1 → 3.4.2
- @sap-ux/telemetry 2.0.24 → 2.0.25
- @sap-ux/inquirer-common 1.1.1 → 1.1.2

## 1.0.80

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.4.0 → 3.4.1

## 1.0.79

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.1.0 → 2.1.1
- @sap-ux/odata-service-inquirer 3.3.0 → 3.4.0
- @sap-ux/telemetry 2.0.23 → 2.0.24
- @sap-ux/inquirer-common 1.1.0 → 1.1.1
- @sap-ux/axios-extension 2.2.0 → 2.2.0

## 1.0.78

### Patch Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.66 → 1.1.0
- @sap-ux/abap-deploy-config-inquirer 2.0.72 → 2.1.0
- @sap-ux/odata-service-inquirer 3.2.44 → 3.3.0

## 1.0.77

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.22 → 2.0.23
- @sap-ux/inquirer-common 1.0.65 → 1.0.66
- @sap-ux/odata-service-inquirer 3.2.43 → 3.2.44
- @sap-ux/abap-deploy-config-inquirer 2.0.71 → 2.0.72

## 1.0.76

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/inquirer-common 1.0.64 → 1.0.65
- @sap-ux/odata-service-inquirer 3.2.42 → 3.2.43
- @sap-ux/telemetry 2.0.21 → 2.0.22
- @sap-ux/abap-deploy-config-inquirer 2.0.70 → 2.0.71

## 1.0.75

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.2.0
- @sap-ux/abap-deploy-config-inquirer 2.0.69 → 2.0.70
- @sap-ux/odata-service-inquirer 3.2.41 → 3.2.42
- @sap-ux/inquirer-common 1.0.63 → 1.0.64

## 1.0.74

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.68 → 2.0.69
- @sap-ux/telemetry 2.0.20 → 2.0.21
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/inquirer-common 1.0.62 → 1.0.63
- @sap-ux/odata-service-inquirer 3.2.40 → 3.2.41

## 1.0.73

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.39 → 3.2.40
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/inquirer-common 1.0.61 → 1.0.62
- @sap-ux/telemetry 2.0.19 → 2.0.20
- @sap-ux/abap-deploy-config-inquirer 2.0.67 → 2.0.68

## 1.0.72

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.11 → 2.1.12
- @sap-ux/odata-service-inquirer 3.2.38 → 3.2.39
- @sap-ux/abap-deploy-config-inquirer 2.0.66 → 2.0.67
- @sap-ux/inquirer-common 1.0.60 → 1.0.61

## 1.0.71

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/abap-deploy-config-inquirer 2.0.65 → 2.0.66
- @sap-ux/axios-extension 2.1.10 → 2.1.11
- @sap-ux/inquirer-common 1.0.59 → 1.0.60
- @sap-ux/odata-service-inquirer 3.2.37 → 3.2.38
- @sap-ux/telemetry 2.0.18 → 2.0.19

## 1.0.70

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.64 → 2.0.65

## 1.0.69

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.9 → 2.1.10
- @sap-ux/odata-service-inquirer 3.2.36 → 3.2.37
- @sap-ux/abap-deploy-config-inquirer 2.0.63 → 2.0.64
- @sap-ux/inquirer-common 1.0.58 → 1.0.59
- @sap-ux/telemetry 2.0.17 → 2.0.18

## 1.0.68

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.8 → 2.1.9
- @sap-ux/abap-deploy-config-inquirer 2.0.62 → 2.0.63
- @sap-ux/odata-service-inquirer 3.2.35 → 3.2.36
- @sap-ux/inquirer-common 1.0.57 → 1.0.58

## 1.0.67

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.56 → 1.0.57
- @sap-ux/telemetry 2.0.16 → 2.0.17
- @sap-ux/axios-extension 2.1.7 → 2.1.8
- @sap-ux/odata-service-inquirer 3.2.34 → 3.2.35
- @sap-ux/abap-deploy-config-inquirer 2.0.61 → 2.0.62

## 1.0.66

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.6 → 2.1.7
- @sap-ux/abap-deploy-config-inquirer 2.0.60 → 2.0.61
- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.55 → 1.0.56
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.34
- @sap-ux/telemetry 2.0.15 → 2.0.16

## 1.0.65

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.59 → 2.0.60
- @sap-ux/inquirer-common 1.0.54 → 1.0.55
- @sap-ux/odata-service-inquirer 3.2.32 → 3.2.33

## 1.0.64

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.58 → 2.0.59
- @sap-ux/inquirer-common 1.0.53 → 1.0.54
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.32

## 1.0.63

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.5 → 2.1.6
- @sap-ux/abap-deploy-config-inquirer 2.0.57 → 2.0.58
- @sap-ux/odata-service-inquirer 3.2.30 → 3.2.31
- @sap-ux/inquirer-common 1.0.52 → 1.0.53

## 1.0.62

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.14 → 2.0.15
- @sap-ux/inquirer-common 1.0.51 → 1.0.52
- @sap-ux/odata-service-inquirer 3.2.29 → 3.2.30
- @sap-ux/abap-deploy-config-inquirer 2.0.56 → 2.0.57
- @sap-ux/axios-extension 2.1.5 → 2.1.5

## 1.0.61

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.55 → 2.0.56
- @sap-ux/inquirer-common 1.0.50 → 1.0.51
- @sap-ux/odata-service-inquirer 3.2.28 → 3.2.29
- @sap-ux/axios-extension 2.1.4 → 2.1.5
- @sap-ux/telemetry 2.0.13 → 2.0.14

## 1.0.60

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.3 → 2.1.4
- @sap-ux/odata-service-inquirer 3.2.27 → 3.2.28
- @sap-ux/abap-deploy-config-inquirer 2.0.54 → 2.0.55
- @sap-ux/inquirer-common 1.0.49 → 1.0.50
- @sap-ux/telemetry 2.0.12 → 2.0.13

## 1.0.59

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/abap-deploy-config-inquirer 2.0.53 → 2.0.54
- @sap-ux/axios-extension 2.1.2 → 2.1.3
- @sap-ux/inquirer-common 1.0.48 → 1.0.49
- @sap-ux/odata-service-inquirer 3.2.26 → 3.2.27
- @sap-ux/telemetry 2.0.11 → 2.0.12

## 1.0.58

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.1 → 2.1.2
- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/inquirer-common 1.0.47 → 1.0.48
- @sap-ux/odata-service-inquirer 3.2.25 → 3.2.26
- @sap-ux/telemetry 2.0.10 → 2.0.11
- @sap-ux/abap-deploy-config-inquirer 2.0.52 → 2.0.53

## 1.0.57

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.1
- @sap-ux/abap-deploy-config-inquirer 2.0.51 → 2.0.52
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.25
- @sap-ux/inquirer-common 1.0.46 → 1.0.47

## 1.0.56

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/inquirer-common 1.0.45 → 1.0.46
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.24
- @sap-ux/telemetry 2.0.9 → 2.0.10
- @sap-ux/abap-deploy-config-inquirer 2.0.50 → 2.0.51

## 1.0.55

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.23
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/inquirer-common 1.0.44 → 1.0.45
- @sap-ux/telemetry 2.0.8 → 2.0.9
- @sap-ux/abap-deploy-config-inquirer 2.0.49 → 2.0.50

## 1.0.54

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.21 → 3.2.22

## 1.0.53

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.20 → 3.2.21
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/inquirer-common 1.0.43 → 1.0.44
- @sap-ux/telemetry 2.0.7 → 2.0.8
- @sap-ux/abap-deploy-config-inquirer 2.0.48 → 2.0.49

## 1.0.52

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.6 → 2.0.7
- @sap-ux/inquirer-common 1.0.42 → 1.0.43
- @sap-ux/odata-service-inquirer 3.2.19 → 3.2.20
- @sap-ux/abap-deploy-config-inquirer 2.0.47 → 2.0.48

## 1.0.51

### Patch Changes

#### Workspace Updates

- @sap-ux/guided-answers-helper 1.0.1 → 1.0.2
- @sap-ux/abap-deploy-config-inquirer 2.0.46 → 2.0.47
- @sap-ux/inquirer-common 1.0.41 → 1.0.42
- @sap-ux/odata-service-inquirer 3.2.18 → 3.2.19

## 1.0.50

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.10 → 2.1.0
- @sap-ux/abap-deploy-config-inquirer 2.0.45 → 2.0.46
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.18
- @sap-ux/inquirer-common 1.0.40 → 1.0.41

## 1.0.49

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.10 → 2.0.10
- @sap-ux/inquirer-common 1.0.39 → 1.0.40
- @sap-ux/odata-service-inquirer 3.2.16 → 3.2.17
- @sap-ux/telemetry 2.0.5 → 2.0.6
- @sap-ux/abap-deploy-config-inquirer 2.0.44 → 2.0.45

## 1.0.48

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.9 → 2.0.10
- @sap-ux/abap-deploy-config-inquirer 2.0.43 → 2.0.44
- @sap-ux/odata-service-inquirer 3.2.15 → 3.2.16
- @sap-ux/inquirer-common 1.0.38 → 1.0.39

## 1.0.47

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.42 → 2.0.43
- @sap-ux/odata-service-inquirer 3.2.14 → 3.2.15
- @sap-ux/telemetry 2.0.4 → 2.0.5
- @sap-ux/inquirer-common 1.0.37 → 1.0.38

## 1.0.46

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.3 → 2.0.4
- @sap-ux/inquirer-common 1.0.36 → 1.0.37
- @sap-ux/odata-service-inquirer 3.2.13 → 3.2.14
- @sap-ux/abap-deploy-config-inquirer 2.0.41 → 2.0.42

## 1.0.45

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.40 → 2.0.41
- @sap-ux/odata-service-inquirer 3.2.12 → 3.2.13
- @sap-ux/telemetry 2.0.2 → 2.0.3
- @sap-ux/inquirer-common 1.0.35 → 1.0.36

## 1.0.44

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.39 → 2.0.40
- @sap-ux/telemetry 2.0.1 → 2.0.2
- @sap-ux/odata-service-inquirer 3.2.11 → 3.2.12
- @sap-ux/inquirer-common 1.0.34 → 1.0.35
- @sap-ux/axios-extension 2.0.9 → 2.0.9

## 1.0.43

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.38 → 2.0.39
- @sap-ux/telemetry 2.0.0 → 2.0.1
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/inquirer-common 1.0.33 → 1.0.34
- @sap-ux/odata-service-inquirer 3.2.10 → 3.2.11

## 1.0.42

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.25 → 2.0.0
- @sap-ux/inquirer-common 1.0.32 → 1.0.33
- @sap-ux/odata-service-inquirer 3.2.9 → 3.2.10
- @sap-ux/abap-deploy-config-inquirer 2.0.37 → 2.0.38

## 1.0.41

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.9
- @sap-ux/axios-extension 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.31 → 1.0.32
- @sap-ux/abap-deploy-config-inquirer 2.0.36 → 2.0.37
- @sap-ux/telemetry 1.0.24 → 1.0.25

## 1.0.40

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.30 → 1.0.31
- @sap-ux/odata-service-inquirer 3.2.7 → 3.2.8
- @sap-ux/abap-deploy-config-inquirer 2.0.35 → 2.0.36

## 1.0.39

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.34 → 2.0.35
- @sap-ux/inquirer-common 1.0.29 → 1.0.30
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.7

## 1.0.38

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.33 → 2.0.34
- @sap-ux/telemetry 1.0.23 → 1.0.24
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.6
- @sap-ux/inquirer-common 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.0.8 → 2.0.8

## 1.0.37

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.32 → 2.0.33

## 1.0.36

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.4 → 3.2.5
- @sap-ux/abap-deploy-config-inquirer 2.0.31 → 2.0.32
- @sap-ux/telemetry 1.0.22 → 1.0.23
- @sap-ux/inquirer-common 1.0.27 → 1.0.28

## 1.0.35

### Patch Changes

#### Dependency Updates

- Upgrade @sap-devx/yeoman-ui-types 1.25.0 → 1.25.1 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/telemetry 1.0.21 → 1.0.22
- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/axios-extension 2.0.7 → 2.0.8
- @sap-ux/inquirer-common 1.0.26 → 1.0.27
- @sap-ux/abap-deploy-config-inquirer 2.0.30 → 2.0.31
- @sap-ux/odata-service-inquirer 3.2.3 → 3.2.4

## 1.0.34

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.29 → 2.0.30
- @sap-ux/inquirer-common 1.0.25 → 1.0.26
- @sap-ux/odata-service-inquirer 3.2.2 → 3.2.3
- @sap-ux/telemetry 1.0.20 → 1.0.21

## 1.0.33

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/inquirer-common 1.0.24 → 1.0.25
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.2
- @sap-ux/telemetry 1.0.19 → 1.0.20
- @sap-ux/abap-deploy-config-inquirer 2.0.28 → 2.0.29

## 1.0.32

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/inquirer-common 1.0.23 → 1.0.24
- @sap-ux/odata-service-inquirer 3.2.0 → 3.2.1
- @sap-ux/telemetry 1.0.18 → 1.0.19
- @sap-ux/abap-deploy-config-inquirer 2.0.27 → 2.0.28

## 1.0.31

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.26 → 2.0.27

## 1.0.30

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.1.0 → 3.2.0

## 1.0.29

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.25 → 3.1.0
- @sap-ux/abap-deploy-config-inquirer 2.0.25 → 2.0.26
- @sap-ux/inquirer-common 1.0.22 → 1.0.23

## 1.0.28

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.24 → 3.0.25

## 1.0.27

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.24 → 2.0.25
- @sap-ux/inquirer-common 1.0.21 → 1.0.22
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.24

## 1.0.26

### Patch Changes

#### Workspace Updates

- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/abap-deploy-config-inquirer 2.0.23 → 2.0.24
- @sap-ux/inquirer-common 1.0.20 → 1.0.21
- @sap-ux/odata-service-inquirer 3.0.22 → 3.0.23
- @sap-ux/axios-extension 2.0.6 → 2.0.7
- @sap-ux/telemetry 1.0.17 → 1.0.18
- @sap-ux/btp-utils 2.0.5 → 2.0.5

## 1.0.25

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.16 → 1.0.17
- @sap-ux/inquirer-common 1.0.19 → 1.0.20
- @sap-ux/odata-service-inquirer 3.0.21 → 3.0.22
- @sap-ux/abap-deploy-config-inquirer 2.0.22 → 2.0.23

## 1.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.21 → 2.0.22
- @sap-ux/odata-service-inquirer 3.0.20 → 3.0.21
- @sap-ux/axios-extension 2.0.5 → 2.0.6
- @sap-ux/inquirer-common 1.0.18 → 1.0.19
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/telemetry 1.0.15 → 1.0.16

## 1.0.23

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.20 → 2.0.21
- @sap-ux/odata-service-inquirer 3.0.19 → 3.0.20
- @sap-ux/axios-extension 2.0.4 → 2.0.5
- @sap-ux/inquirer-common 1.0.17 → 1.0.18
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/telemetry 1.0.14 → 1.0.15
- @sap-ux/logger 1.0.1 → 1.0.2

## 1.0.22

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.19 → 2.0.20

## 1.0.21

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.13 → 1.0.14
- @sap-ux/inquirer-common 1.0.16 → 1.0.17
- @sap-ux/odata-service-inquirer 3.0.18 → 3.0.19
- @sap-ux/abap-deploy-config-inquirer 2.0.18 → 2.0.19

## 1.0.20

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.12 → 1.0.13
- @sap-ux/inquirer-common 1.0.15 → 1.0.16
- @sap-ux/odata-service-inquirer 3.0.17 → 3.0.18
- @sap-ux/abap-deploy-config-inquirer 2.0.17 → 2.0.18

## 1.0.19

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.4 → 2.0.4
- @sap-ux/inquirer-common 1.0.14 → 1.0.15
- @sap-ux/odata-service-inquirer 3.0.16 → 3.0.17
- @sap-ux/telemetry 1.0.11 → 1.0.12
- @sap-ux/abap-deploy-config-inquirer 2.0.16 → 2.0.17

## 1.0.18

### Patch Changes

#### Dependency Updates

- Upgrade patch-level dependencies [[aed328d](https://github.com/SAP/open-ux-tools/commit/aed328da8a5c93e226c58e4d7dc14c7c82756259)]

#### Workspace Updates

- @sap-ux/axios-extension 2.0.3 → 2.0.4
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/odata-service-inquirer 3.0.15 → 3.0.16
- @sap-ux/inquirer-common 1.0.13 → 1.0.14
- @sap-ux/abap-deploy-config-inquirer 2.0.15 → 2.0.16
- @sap-ux/telemetry 1.0.10 → 1.0.11

## 1.0.17

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.3 → 2.0.3
- @sap-ux/inquirer-common 1.0.12 → 1.0.13
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.15
- @sap-ux/telemetry 1.0.9 → 1.0.10
- @sap-ux/abap-deploy-config-inquirer 2.0.14 → 2.0.15

## 1.0.16

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.13 → 3.0.14

## 1.0.15

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.13

## 1.0.14

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.13 → 2.0.14

## 1.0.13

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.11 → 1.0.12
- @sap-ux/odata-service-inquirer 3.0.11 → 3.0.12
- @sap-ux/abap-deploy-config-inquirer 2.0.12 → 2.0.13

## 1.0.12

_Released: 2026-06-16T21:19:36Z_

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-inquirer 2.0.11 → 2.0.12

## 1.0.11

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.3
- @sap-ux/inquirer-common@1.0.11
- @sap-ux/odata-service-inquirer@3.0.11
- @sap-ux/abap-deploy-config-inquirer@2.0.11

## 1.0.10

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- Updated dependencies [7bfa518]
    - @sap-ux/telemetry@1.0.9
    - @sap-ux/inquirer-common@1.0.10
    - @sap-ux/odata-service-inquirer@3.0.10
    - @sap-ux/abap-deploy-config-inquirer@2.0.10

## 1.0.9

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@2.0.9
- @sap-ux/telemetry@1.0.8
- @sap-ux/odata-service-inquirer@3.0.9
- @sap-ux/inquirer-common@1.0.9
- @sap-ux/axios-extension@2.0.2

## 1.0.8

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/abap-deploy-config-inquirer@2.0.8
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/inquirer-common@1.0.8
    - @sap-ux/odata-service-inquirer@3.0.8
    - @sap-ux/telemetry@1.0.7

## 1.0.7

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@2.0.7
- @sap-ux/inquirer-common@1.0.7
- @sap-ux/odata-service-inquirer@3.0.7

## 1.0.6

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.1
- @sap-ux/inquirer-common@1.0.6
- @sap-ux/odata-service-inquirer@3.0.6
- @sap-ux/telemetry@1.0.6
- @sap-ux/abap-deploy-config-inquirer@2.0.6

## 1.0.5

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.1
- @sap-ux/inquirer-common@1.0.5
- @sap-ux/odata-service-inquirer@3.0.5
- @sap-ux/telemetry@1.0.5
- @sap-ux/abap-deploy-config-inquirer@2.0.5

## 1.0.4

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/abap-deploy-config-inquirer@2.0.4
    - @sap-ux/odata-service-inquirer@3.0.4
    - @sap-ux/guided-answers-helper@1.0.1
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/inquirer-common@1.0.4
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/telemetry@1.0.4
    - @sap-ux/logger@1.0.1

## 1.0.3

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@2.0.3
- @sap-ux/telemetry@1.0.3
- @sap-ux/odata-service-inquirer@3.0.3
- @sap-ux/inquirer-common@1.0.3
- @sap-ux/axios-extension@2.0.0

## 1.0.2

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@2.0.2
- @sap-ux/odata-service-inquirer@3.0.2
- @sap-ux/telemetry@1.0.2
- @sap-ux/inquirer-common@1.0.2

## 1.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.0
- @sap-ux/inquirer-common@1.0.1
- @sap-ux/odata-service-inquirer@3.0.1
- @sap-ux/telemetry@1.0.1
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
    - @sap-ux/odata-service-inquirer@3.0.0
    - @sap-ux/guided-answers-helper@1.0.0
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/inquirer-common@1.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/telemetry@1.0.0
    - @sap-ux/logger@1.0.0

## 0.3.8

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- Updated dependencies [a1c9cd7]
    - @sap-ux/guided-answers-helper@0.5.1
    - @sap-ux/abap-deploy-config-inquirer@1.9.7
    - @sap-ux/inquirer-common@0.13.6
    - @sap-ux/odata-service-inquirer@2.23.4

## 0.3.7

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.9.6
- @sap-ux/odata-service-inquirer@2.23.3
- @sap-ux/telemetry@0.7.5
- @sap-ux/inquirer-common@0.13.5

## 0.3.6

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.9.5
- @sap-ux/odata-service-inquirer@2.23.2
- @sap-ux/telemetry@0.7.4
- @sap-ux/inquirer-common@0.13.4

## 0.3.5

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/axios-extension@1.26.1
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/abap-deploy-config-inquirer@1.9.4
    - @sap-ux/odata-service-inquirer@2.23.1
    - @sap-ux/inquirer-common@0.13.3
    - @sap-ux/telemetry@0.7.3

## 0.3.4

_Released: 2026-05-25T14:44:33Z_

### Patch Changes

- Updated dependencies [acb9875]
    - @sap-ux/odata-service-inquirer@2.23.0

## 0.3.3

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.9.3
- @sap-ux/telemetry@0.7.2
- @sap-ux/odata-service-inquirer@2.22.2
- @sap-ux/inquirer-common@0.13.2
- @sap-ux/axios-extension@1.26.0

## 0.3.2

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- @sap-ux/axios-extension@1.26.0
- @sap-ux/inquirer-common@0.13.1
- @sap-ux/odata-service-inquirer@2.22.1
- @sap-ux/telemetry@0.7.1
- @sap-ux/abap-deploy-config-inquirer@1.9.2

## 0.3.1

_Released: 2026-05-15T13:12:06Z_

### Patch Changes

- 2c76f8f: chore: upgrade @sap-devx/yeoman-ui-types 1.23.0 → 1.25.0
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
    - @sap-ux/inquirer-common@0.13.0
    - @sap-ux/odata-service-inquirer@2.22.0
    - @sap-ux/abap-deploy-config-inquirer@1.9.1

## 0.3.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/abap-deploy-config-inquirer@1.9.0
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/guided-answers-helper@0.5.0
    - @sap-ux/inquirer-common@0.12.0
    - @sap-ux/logger@0.9.0
    - @sap-ux/odata-service-inquirer@2.21.0
    - @sap-ux/telemetry@0.7.0

## 0.2.174

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.48
- @sap-ux/odata-service-inquirer@2.20.25
- @sap-ux/abap-deploy-config-inquirer@1.8.23

## 0.2.173

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/abap-deploy-config-inquirer@1.8.22
    - @sap-ux/axios-extension@1.25.37
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/guided-answers-helper@0.4.3
    - @sap-ux/inquirer-common@0.11.47
    - @sap-ux/logger@0.8.6
    - @sap-ux/odata-service-inquirer@2.20.24
    - @sap-ux/telemetry@0.6.106

## 0.2.172

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/axios-extension@1.25.36
    - @sap-ux/odata-service-inquirer@2.20.23
    - @sap-ux/abap-deploy-config-inquirer@1.8.21
    - @sap-ux/inquirer-common@0.11.46
    - @sap-ux/telemetry@0.6.105

## 0.2.171

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.8.20
- @sap-ux/inquirer-common@0.11.45
- @sap-ux/odata-service-inquirer@2.20.22

## 0.2.170

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
    - @sap-ux/axios-extension@1.25.35
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/inquirer-common@0.11.44
    - @sap-ux/odata-service-inquirer@2.20.21
    - @sap-ux/telemetry@0.6.104
    - @sap-ux/abap-deploy-config-inquirer@1.8.19

## 0.2.169

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/telemetry@0.6.103
    - @sap-ux/axios-extension@1.25.34
    - @sap-ux/abap-deploy-config-inquirer@1.8.18
    - @sap-ux/inquirer-common@0.11.43
    - @sap-ux/odata-service-inquirer@2.20.20

## 0.2.168

_Released: 2026-04-30T13:10:33Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.20.19

## 0.2.167

_Released: 2026-04-29T16:22:20Z_

### Patch Changes

- Updated dependencies [8b2c55b]
    - @sap-ux/odata-service-inquirer@2.20.18

## 0.2.166

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
- Updated dependencies [3945459]
    - @sap-ux/axios-extension@1.25.33
    - @sap-ux/odata-service-inquirer@2.20.17
    - @sap-ux/abap-deploy-config-inquirer@1.8.17
    - @sap-ux/inquirer-common@0.11.42
    - @sap-ux/telemetry@0.6.102

## 0.2.165

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.32
- @sap-ux/inquirer-common@0.11.41
- @sap-ux/odata-service-inquirer@2.20.16
- @sap-ux/telemetry@0.6.101
- @sap-ux/abap-deploy-config-inquirer@1.8.16

## 0.2.164

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.32
- @sap-ux/inquirer-common@0.11.40
- @sap-ux/odata-service-inquirer@2.20.15
- @sap-ux/telemetry@0.6.100
- @sap-ux/abap-deploy-config-inquirer@1.8.15

## 0.2.163

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/abap-deploy-config-inquirer@1.8.14
    - @sap-ux/odata-service-inquirer@2.20.14
    - @sap-ux/inquirer-common@0.11.39

## 0.2.162

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.38
- @sap-ux/abap-deploy-config-inquirer@1.8.13
- @sap-ux/odata-service-inquirer@2.20.13

## 0.2.161

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- Updated dependencies [67d1f8b]
    - @sap-ux/telemetry@0.6.99
    - @sap-ux/inquirer-common@0.11.37
    - @sap-ux/odata-service-inquirer@2.20.12
    - @sap-ux/abap-deploy-config-inquirer@1.8.12

## 0.2.160

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/abap-deploy-config-inquirer@1.8.11
    - @sap-ux/axios-extension@1.25.31
    - @sap-ux/inquirer-common@0.11.36
    - @sap-ux/odata-service-inquirer@2.20.11
    - @sap-ux/telemetry@0.6.98

## 0.2.159

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/axios-extension@1.25.30
    - @sap-ux/btp-utils@1.1.13
    - @sap-ux/inquirer-common@0.11.35
    - @sap-ux/odata-service-inquirer@2.20.10
    - @sap-ux/telemetry@0.6.97
    - @sap-ux/abap-deploy-config-inquirer@1.8.10

## 0.2.158

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
- Updated dependencies [f1e4481]
    - @sap-ux/axios-extension@1.25.29
    - @sap-ux/inquirer-common@0.11.34
    - @sap-ux/logger@0.8.5
    - @sap-ux/abap-deploy-config-inquirer@1.8.9
    - @sap-ux/odata-service-inquirer@2.20.9
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/telemetry@0.6.96

## 0.2.157

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.28
- @sap-ux/inquirer-common@0.11.33
- @sap-ux/odata-service-inquirer@2.20.8
- @sap-ux/telemetry@0.6.95
- @sap-ux/abap-deploy-config-inquirer@1.8.8

## 0.2.156

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(ui-service-inquirer): upgrade @sap-devx/yeoman-ui-types 1.22.0 → 1.23.0 (runtime dep); upgrade devDependencies (jest 30, i18next 25, @types/yeoman-generator 5.2.14)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/abap-deploy-config-inquirer@1.8.7
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/inquirer-common@0.11.32
    - @sap-ux/logger@0.8.4
    - @sap-ux/odata-service-inquirer@2.20.7
    - @sap-ux/telemetry@0.6.94
    - @sap-ux/btp-utils@1.1.12

## 0.2.155

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- Updated dependencies [e92850e]
    - @sap-ux/telemetry@0.6.93
    - @sap-ux/inquirer-common@0.11.31
    - @sap-ux/odata-service-inquirer@2.20.6
    - @sap-ux/abap-deploy-config-inquirer@1.8.6

## 0.2.154

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/abap-deploy-config-inquirer@1.8.5
    - @sap-ux/axios-extension@1.25.27
    - @sap-ux/inquirer-common@0.11.30
    - @sap-ux/odata-service-inquirer@2.20.5
    - @sap-ux/telemetry@0.6.92

## 0.2.153

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.26
- @sap-ux/inquirer-common@0.11.29
- @sap-ux/odata-service-inquirer@2.20.4
- @sap-ux/telemetry@0.6.91
- @sap-ux/abap-deploy-config-inquirer@1.8.4

## 0.2.152

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(ui-service-inquirer): upgrade i18next 25.8.18 → 25.8.20
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
    - @sap-ux/abap-deploy-config-inquirer@1.8.3
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/inquirer-common@0.11.28
    - @sap-ux/logger@0.8.3
    - @sap-ux/odata-service-inquirer@2.20.3
    - @sap-ux/telemetry@0.6.90

## 0.2.151

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.25
- @sap-ux/inquirer-common@0.11.27
- @sap-ux/odata-service-inquirer@2.20.2
- @sap-ux/telemetry@0.6.89
- @sap-ux/abap-deploy-config-inquirer@1.8.2

## 0.2.150

_Released: 2026-03-23T18:25:40Z_

### Patch Changes

- Updated dependencies [c0e05ab]
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/abap-deploy-config-inquirer@1.8.1
    - @sap-ux/odata-service-inquirer@2.20.1

## 0.2.149

_Released: 2026-03-20T16:07:49Z_

### Patch Changes

- Updated dependencies [25e5177]
    - @sap-ux/abap-deploy-config-inquirer@1.8.0
    - @sap-ux/odata-service-inquirer@2.20.0
    - @sap-ux/inquirer-common@0.11.26
    - @sap-ux/telemetry@0.6.88
    - @sap-ux/axios-extension@1.25.24

## 0.2.148

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.7.23
- @sap-ux/inquirer-common@0.11.25
- @sap-ux/odata-service-inquirer@2.19.14

## 0.2.147

_Released: 2026-03-17T07:55:04Z_

### Patch Changes

- Updated dependencies [a854433]
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/abap-deploy-config-inquirer@1.7.22
    - @sap-ux/odata-service-inquirer@2.19.13

## 0.2.146

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 5d452e5: fix(deps): update dependency nock to v14
- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/axios-extension@1.25.23
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/abap-deploy-config-inquirer@1.7.21
    - @sap-ux/inquirer-common@0.11.24
    - @sap-ux/odata-service-inquirer@2.19.12
    - @sap-ux/telemetry@0.6.87

## 0.2.145

_Released: 2026-03-06T14:12:58Z_

### Patch Changes

- Updated dependencies [32d028b]
    - @sap-ux/odata-service-inquirer@2.19.11

## 0.2.144

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.23
- @sap-ux/odata-service-inquirer@2.19.10
- @sap-ux/abap-deploy-config-inquirer@1.7.20

## 0.2.143

_Released: 2026-03-05T23:21:37Z_

### Patch Changes

- Updated dependencies [2d21925]
    - @sap-ux/axios-extension@1.25.22
    - @sap-ux/abap-deploy-config-inquirer@1.7.19
    - @sap-ux/odata-service-inquirer@2.19.9

## 0.2.142

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.21
- @sap-ux/inquirer-common@0.11.22
- @sap-ux/odata-service-inquirer@2.19.8
- @sap-ux/telemetry@0.6.86
- @sap-ux/abap-deploy-config-inquirer@1.7.18

## 0.2.141

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- Updated dependencies [2917c4c]
- Updated dependencies [7c06ef0]
- Updated dependencies [fdd57de]
    - @sap-ux/telemetry@0.6.85
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/inquirer-common@0.11.21
    - @sap-ux/odata-service-inquirer@2.19.7
    - @sap-ux/abap-deploy-config-inquirer@1.7.17

## 0.2.140

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.19.6
- @sap-ux/inquirer-common@0.11.20
- @sap-ux/abap-deploy-config-inquirer@1.7.16

## 0.2.139

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- f5f9a78: fix(deps): update dependency @sap-devx/yeoman-ui-types to v1.22.0
- Updated dependencies [f5f9a78]
- Updated dependencies [45d4797]
    - @sap-ux/abap-deploy-config-inquirer@1.7.15
    - @sap-ux/inquirer-common@0.11.19
    - @sap-ux/odata-service-inquirer@2.19.5
    - @sap-ux/logger@0.8.2
    - @sap-ux/axios-extension@1.25.20
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/telemetry@0.6.84

## 0.2.138

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- Updated dependencies [2302698]
- Updated dependencies [96e9b9e]
    - @sap-ux/inquirer-common@0.11.18
    - @sap-ux/odata-service-inquirer@2.19.4
    - @sap-ux/axios-extension@1.25.19
    - @sap-ux/abap-deploy-config-inquirer@1.7.14

## 0.2.137

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- Updated dependencies [c09b843]
    - @sap-ux/abap-deploy-config-inquirer@1.7.13
    - @sap-ux/telemetry@0.6.83
    - @sap-ux/odata-service-inquirer@2.19.3
    - @sap-ux/inquirer-common@0.11.17
    - @sap-ux/axios-extension@1.25.18

## 0.2.136

_Released: 2026-03-03T08:27:12Z_

### Patch Changes

- Updated dependencies [4af92b5]
    - @sap-ux/abap-deploy-config-inquirer@1.7.12
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/odata-service-inquirer@2.19.2

## 0.2.135

_Released: 2026-02-27T17:32:57Z_

### Patch Changes

- Updated dependencies [bda1120]
    - @sap-ux/odata-service-inquirer@2.19.1

## 0.2.134

_Released: 2026-02-27T16:28:36Z_

### Patch Changes

- Updated dependencies [698fd9e]
    - @sap-ux/odata-service-inquirer@2.19.0

## 0.2.133

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/odata-service-inquirer@2.18.13
    - @sap-ux/axios-extension@1.25.17
    - @sap-ux/inquirer-common@0.11.16
    - @sap-ux/abap-deploy-config-inquirer@1.7.11
    - @sap-ux/telemetry@0.6.82

## 0.2.132

_Released: 2026-02-27T14:38:29Z_

### Patch Changes

- ae0bf31: use hidenewsystem prompt option for ui service generator
- Updated dependencies [0e2d686]
    - @sap-ux/abap-deploy-config-inquirer@1.7.10

## 0.2.131

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/abap-deploy-config-inquirer@1.7.9
    - @sap-ux/odata-service-inquirer@2.18.12
    - @sap-ux/inquirer-common@0.11.15
    - @sap-ux/telemetry@0.6.81

## 0.2.130

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- Updated dependencies [c043712]
    - @sap-ux/axios-extension@1.25.16
    - @sap-ux/abap-deploy-config-inquirer@1.7.8
    - @sap-ux/odata-service-inquirer@2.18.11
    - @sap-ux/inquirer-common@0.11.14
    - @sap-ux/telemetry@0.6.80

## 0.2.129

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.15
- @sap-ux/inquirer-common@0.11.13
- @sap-ux/odata-service-inquirer@2.18.10
- @sap-ux/telemetry@0.6.79
- @sap-ux/abap-deploy-config-inquirer@1.7.7

## 0.2.128

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.7.6
- @sap-ux/telemetry@0.6.78
- @sap-ux/odata-service-inquirer@2.18.9
- @sap-ux/inquirer-common@0.11.12
- @sap-ux/axios-extension@1.25.15

## 0.2.127

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- d588c26: fix(deps): update dependency rimraf to v6.1.3
- Updated dependencies [ff634b0]
    - @sap-ux/inquirer-common@0.11.11
    - @sap-ux/odata-service-inquirer@2.18.8
    - @sap-ux/abap-deploy-config-inquirer@1.7.5
    - @sap-ux/axios-extension@1.25.15

## 0.2.126

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/abap-deploy-config-inquirer@1.7.4
    - @sap-ux/inquirer-common@0.11.10
    - @sap-ux/odata-service-inquirer@2.18.7
    - @sap-ux/telemetry@0.6.77

## 0.2.125

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- Updated dependencies [bb310dc]
    - @sap-ux/inquirer-common@0.11.9
    - @sap-ux/abap-deploy-config-inquirer@1.7.3
    - @sap-ux/odata-service-inquirer@2.18.6
    - @sap-ux/telemetry@0.6.76
    - @sap-ux/axios-extension@1.25.14

## 0.2.124

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/odata-service-inquirer@2.18.5
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/inquirer-common@0.11.8
    - @sap-ux/abap-deploy-config-inquirer@1.7.2
    - @sap-ux/telemetry@0.6.75

## 0.2.123

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/abap-deploy-config-inquirer@1.7.1
    - @sap-ux/axios-extension@1.25.13
    - @sap-ux/inquirer-common@0.11.7
    - @sap-ux/odata-service-inquirer@2.18.4
    - @sap-ux/telemetry@0.6.74

## 0.2.122

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- Updated dependencies [bda7356]
- Updated dependencies [e7f58d7]
    - @sap-ux/axios-extension@1.25.12
    - @sap-ux/abap-deploy-config-inquirer@1.7.0
    - @sap-ux/odata-service-inquirer@2.18.3
    - @sap-ux/telemetry@0.6.73
    - @sap-ux/inquirer-common@0.11.6

## 0.2.121

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.99
- @sap-ux/odata-service-inquirer@2.18.2
- @sap-ux/telemetry@0.6.72
- @sap-ux/inquirer-common@0.11.5

## 0.2.120

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.11
- @sap-ux/inquirer-common@0.11.4
- @sap-ux/odata-service-inquirer@2.18.1
- @sap-ux/telemetry@0.6.71
- @sap-ux/abap-deploy-config-inquirer@1.6.98

## 0.2.119

_Released: 2026-02-12T12:53:37Z_

### Patch Changes

- Updated dependencies [bb5eea0]
    - @sap-ux/odata-service-inquirer@2.18.0

## 0.2.118

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.11
- @sap-ux/inquirer-common@0.11.3
- @sap-ux/odata-service-inquirer@2.17.3
- @sap-ux/telemetry@0.6.70
- @sap-ux/abap-deploy-config-inquirer@1.6.97

## 0.2.117

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/abap-deploy-config-inquirer@1.6.96
    - @sap-ux/odata-service-inquirer@2.17.2
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/inquirer-common@0.11.2
    - @sap-ux/btp-utils@1.1.8
    - @sap-ux/telemetry@0.6.69

## 0.2.116

_Released: 2026-02-10T08:40:44Z_

### Patch Changes

- Updated dependencies [ede6ae8]
    - @sap-ux/abap-deploy-config-inquirer@1.6.95

## 0.2.115

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- Updated dependencies [1ad56d1]
    - @sap-ux/odata-service-inquirer@2.17.1
    - @sap-ux/inquirer-common@0.11.1
    - @sap-ux/abap-deploy-config-inquirer@1.6.94

## 0.2.114

_Released: 2026-02-09T11:21:43Z_

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/odata-service-inquirer@2.17.0
    - @sap-ux/inquirer-common@0.11.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.93
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/telemetry@0.6.68

## 0.2.113

_Released: 2026-02-09T10:08:59Z_

### Patch Changes

- Updated dependencies [14e914a]
    - @sap-ux/odata-service-inquirer@2.16.11

## 0.2.112

_Released: 2026-02-07T13:20:19Z_

### Patch Changes

- Updated dependencies [722266d]
    - @sap-ux/odata-service-inquirer@2.16.10

## 0.2.111

_Released: 2026-02-06T10:18:27Z_

### Patch Changes

- Updated dependencies [ac865af]
    - @sap-ux/odata-service-inquirer@2.16.9

## 0.2.110

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.10
- @sap-ux/odata-service-inquirer@2.16.8
- @sap-ux/telemetry@0.6.67
- @sap-ux/abap-deploy-config-inquirer@1.6.92
- @sap-ux/inquirer-common@0.10.26

## 0.2.109

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- Updated dependencies [9a96150]
    - @sap-ux/odata-service-inquirer@2.16.7
    - @sap-ux/abap-deploy-config-inquirer@1.6.91
    - @sap-ux/telemetry@0.6.66
    - @sap-ux/inquirer-common@0.10.25

## 0.2.108

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.90
- @sap-ux/odata-service-inquirer@2.16.6
- @sap-ux/telemetry@0.6.65
- @sap-ux/inquirer-common@0.10.24

## 0.2.107

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/inquirer-common@0.10.23
    - @sap-ux/odata-service-inquirer@2.16.5
    - @sap-ux/abap-deploy-config-inquirer@1.6.89
    - @sap-ux/telemetry@0.6.64
    - @sap-ux/axios-extension@1.25.10

## 0.2.106

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- 9f11dd2: chore - address audit issues
- Updated dependencies [9f11dd2]
    - @sap-ux/odata-service-inquirer@2.16.4
    - @sap-ux/inquirer-common@0.10.22
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/abap-deploy-config-inquirer@1.6.88
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/telemetry@0.6.63

## 0.2.105

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/axios-extension@1.25.9
    - @sap-ux/odata-service-inquirer@2.16.3
    - @sap-ux/abap-deploy-config-inquirer@1.6.87
    - @sap-ux/inquirer-common@0.10.21
    - @sap-ux/telemetry@0.6.62

## 0.2.104

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/axios-extension@1.25.8
    - @sap-ux/inquirer-common@0.10.20
    - @sap-ux/logger@0.8.1
    - @sap-ux/abap-deploy-config-inquirer@1.6.86
    - @sap-ux/odata-service-inquirer@2.16.2
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/telemetry@0.6.61

## 0.2.103

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.19
- @sap-ux/odata-service-inquirer@2.16.1
- @sap-ux/axios-extension@1.25.7
- @sap-ux/telemetry@0.6.60
- @sap-ux/abap-deploy-config-inquirer@1.6.85

## 0.2.102

_Released: 2026-01-28T15:52:09Z_

### Patch Changes

- Updated dependencies [92244b8]
    - @sap-ux/odata-service-inquirer@2.16.0

## 0.2.101

_Released: 2026-01-28T12:56:39Z_

### Patch Changes

- Updated dependencies [1d3e398]
    - @sap-ux/odata-service-inquirer@2.15.0

## 0.2.100

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.84
- @sap-ux/odata-service-inquirer@2.14.19
- @sap-ux/telemetry@0.6.59
- @sap-ux/inquirer-common@0.10.18

## 0.2.99

_Released: 2026-01-26T09:14:13Z_

### Patch Changes

- Updated dependencies [0492325]
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/abap-deploy-config-inquirer@1.6.83
    - @sap-ux/odata-service-inquirer@2.14.18

## 0.2.98

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- Updated dependencies [c707af1]
    - @sap-ux/telemetry@0.6.58
    - @sap-ux/inquirer-common@0.10.17
    - @sap-ux/odata-service-inquirer@2.14.17
    - @sap-ux/abap-deploy-config-inquirer@1.6.82

## 0.2.97

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- Updated dependencies [d11943d]
    - @sap-ux/abap-deploy-config-inquirer@1.6.81
    - @sap-ux/inquirer-common@0.10.16
    - @sap-ux/odata-service-inquirer@2.14.16

## 0.2.96

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.80
- @sap-ux/odata-service-inquirer@2.14.15
- @sap-ux/telemetry@0.6.57
- @sap-ux/inquirer-common@0.10.15

## 0.2.95

_Released: 2026-01-23T10:10:07Z_

### Patch Changes

- Updated dependencies [e746e10]
    - @sap-ux/odata-service-inquirer@2.14.14

## 0.2.94

_Released: 2026-01-22T13:16:27Z_

### Patch Changes

- Updated dependencies [a90c3e7]
    - @sap-ux/odata-service-inquirer@2.14.13

## 0.2.93

_Released: 2026-01-21T17:53:12Z_

### Patch Changes

- Updated dependencies [f31a340]
    - @sap-ux/odata-service-inquirer@2.14.12

## 0.2.92

_Released: 2026-01-21T14:01:11Z_

### Patch Changes

- Updated dependencies [43a86e2]
    - @sap-ux/odata-service-inquirer@2.14.11

## 0.2.91

_Released: 2026-01-20T14:28:12Z_

### Patch Changes

- Updated dependencies [33d92e4]
    - @sap-ux/odata-service-inquirer@2.14.10

## 0.2.90

_Released: 2026-01-20T11:22:57Z_

### Patch Changes

- Updated dependencies [090cdec]
    - @sap-ux/odata-service-inquirer@2.14.9

## 0.2.89

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.14
- @sap-ux/abap-deploy-config-inquirer@1.6.79
- @sap-ux/odata-service-inquirer@2.14.8

## 0.2.88

_Released: 2026-01-16T14:56:13Z_

### Patch Changes

- Updated dependencies [7597059]
    - @sap-ux/odata-service-inquirer@2.14.7

## 0.2.87

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.78
- @sap-ux/telemetry@0.6.56
- @sap-ux/axios-extension@1.25.6
- @sap-ux/odata-service-inquirer@2.14.6
- @sap-ux/inquirer-common@0.10.13

## 0.2.86

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.77
- @sap-ux/odata-service-inquirer@2.14.5
- @sap-ux/telemetry@0.6.55
- @sap-ux/inquirer-common@0.10.12

## 0.2.85

_Released: 2026-01-16T10:16:49Z_

### Patch Changes

- Updated dependencies [4ec10e4]
    - @sap-ux/odata-service-inquirer@2.14.4

## 0.2.84

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.14.3
- @sap-ux/axios-extension@1.25.6
- @sap-ux/telemetry@0.6.54
- @sap-ux/abap-deploy-config-inquirer@1.6.76
- @sap-ux/inquirer-common@0.10.11

## 0.2.83

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.6
- @sap-ux/odata-service-inquirer@2.14.2
- @sap-ux/telemetry@0.6.53
- @sap-ux/abap-deploy-config-inquirer@1.6.75
- @sap-ux/inquirer-common@0.10.10

## 0.2.82

_Released: 2026-01-13T18:24:08Z_

### Patch Changes

- Updated dependencies [5d2a018]
    - @sap-ux/odata-service-inquirer@2.14.1

## 0.2.81

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- Updated dependencies [f13d1c2]
    - @sap-ux/odata-service-inquirer@2.14.0
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/telemetry@0.6.52
    - @sap-ux/abap-deploy-config-inquirer@1.6.74
    - @sap-ux/inquirer-common@0.10.9

## 0.2.80

_Released: 2026-01-12T09:10:27Z_

### Patch Changes

- Updated dependencies [234dc8b]
    - @sap-ux/abap-deploy-config-inquirer@1.6.73
    - @sap-ux/odata-service-inquirer@2.13.10

## 0.2.79

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/odata-service-inquirer@2.13.10
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/inquirer-common@0.10.8
    - @sap-ux/abap-deploy-config-inquirer@1.6.72
    - @sap-ux/telemetry@0.6.51

## 0.2.78

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- Updated dependencies [2204ad3]
    - @sap-ux/odata-service-inquirer@2.13.9
    - @sap-ux/axios-extension@1.25.5
    - @sap-ux/inquirer-common@0.10.7
    - @sap-ux/abap-deploy-config-inquirer@1.6.71

## 0.2.77

_Released: 2026-01-07T16:03:58Z_

### Patch Changes

- Updated dependencies [4e0f204]
    - @sap-ux/axios-extension@1.25.4
    - @sap-ux/abap-deploy-config-inquirer@1.6.70
    - @sap-ux/odata-service-inquirer@2.13.8

## 0.2.76

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- Updated dependencies [6382440]
    - @sap-ux/inquirer-common@0.10.6
    - @sap-ux/abap-deploy-config-inquirer@1.6.69
    - @sap-ux/odata-service-inquirer@2.13.7

## 0.2.75

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.13.6
- @sap-ux/abap-deploy-config-inquirer@1.6.68
- @sap-ux/inquirer-common@0.10.5

## 0.2.74

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.67
- @sap-ux/inquirer-common@0.10.4
- @sap-ux/odata-service-inquirer@2.13.5

## 0.2.73

_Released: 2025-12-22T17:36:43Z_

### Patch Changes

- Updated dependencies [14a1bc2]
    - @sap-ux/axios-extension@1.25.3
    - @sap-ux/abap-deploy-config-inquirer@1.6.66
    - @sap-ux/odata-service-inquirer@2.13.4

## 0.2.72

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.65
    - @sap-ux/axios-extension@1.25.2
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/inquirer-common@0.10.3
    - @sap-ux/odata-service-inquirer@2.13.3
    - @sap-ux/telemetry@0.6.50

## 0.2.71

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/abap-deploy-config-inquirer@1.6.64
    - @sap-ux/odata-service-inquirer@2.13.2
    - @sap-ux/axios-extension@1.25.1
    - @sap-ux/inquirer-common@0.10.2
    - @sap-ux/telemetry@0.6.49
    - @sap-ux/logger@0.7.3
    - @sap-ux/btp-utils@1.1.6

## 0.2.70

_Released: 2025-12-18T14:44:52Z_

### Patch Changes

- Updated dependencies [cda79d4]
    - @sap-ux/odata-service-inquirer@2.13.1

## 0.2.69

_Released: 2025-12-18T13:13:52Z_

### Patch Changes

- Updated dependencies [691ab27]
    - @sap-ux/odata-service-inquirer@2.13.0
    - @sap-ux/inquirer-common@0.10.1
    - @sap-ux/abap-deploy-config-inquirer@1.6.63

## 0.2.68

_Released: 2025-12-18T08:56:52Z_

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/odata-service-inquirer@2.12.0
    - @sap-ux/axios-extension@1.25.0
    - @sap-ux/inquirer-common@0.10.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.62

## 0.2.67

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- Updated dependencies [ba58398]
    - @sap-ux/odata-service-inquirer@2.11.22
    - @sap-ux/abap-deploy-config-inquirer@1.6.61
    - @sap-ux/telemetry@0.6.48
    - @sap-ux/inquirer-common@0.9.17

## 0.2.66

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/abap-deploy-config-inquirer@1.6.60
    - @sap-ux/odata-service-inquirer@2.11.21
    - @sap-ux/guided-answers-helper@0.4.2
    - @sap-ux/axios-extension@1.24.6
    - @sap-ux/inquirer-common@0.9.16
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/telemetry@0.6.47
    - @sap-ux/logger@0.7.2

## 0.2.65

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.5
- @sap-ux/odata-service-inquirer@2.11.20
- @sap-ux/telemetry@0.6.46
- @sap-ux/abap-deploy-config-inquirer@1.6.59
- @sap-ux/inquirer-common@0.9.15

## 0.2.64

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.14
- @sap-ux/odata-service-inquirer@2.11.19
- @sap-ux/abap-deploy-config-inquirer@1.6.58

## 0.2.63

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.5
- @sap-ux/odata-service-inquirer@2.11.18
- @sap-ux/telemetry@0.6.45
- @sap-ux/abap-deploy-config-inquirer@1.6.57
- @sap-ux/inquirer-common@0.9.13

## 0.2.62

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.5
- @sap-ux/odata-service-inquirer@2.11.17
- @sap-ux/telemetry@0.6.44
- @sap-ux/abap-deploy-config-inquirer@1.6.56
- @sap-ux/inquirer-common@0.9.12

## 0.2.61

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues
- Updated dependencies [037a430]
    - @sap-ux/abap-deploy-config-inquirer@1.6.55
    - @sap-ux/odata-service-inquirer@2.11.16
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/telemetry@0.6.43
    - @sap-ux/inquirer-common@0.9.11

## 0.2.60

_Released: 2025-12-08T11:51:00Z_

### Patch Changes

- Updated dependencies [f71a139]
    - @sap-ux/axios-extension@1.24.4
    - @sap-ux/abap-deploy-config-inquirer@1.6.54
    - @sap-ux/odata-service-inquirer@2.11.15

## 0.2.59

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.53
- @sap-ux/inquirer-common@0.9.10
- @sap-ux/odata-service-inquirer@2.11.14

## 0.2.58

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.3
- @sap-ux/odata-service-inquirer@2.11.13
- @sap-ux/telemetry@0.6.42
- @sap-ux/abap-deploy-config-inquirer@1.6.52
- @sap-ux/inquirer-common@0.9.9

## 0.2.57

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.3
- @sap-ux/odata-service-inquirer@2.11.12
- @sap-ux/telemetry@0.6.41
- @sap-ux/abap-deploy-config-inquirer@1.6.51
- @sap-ux/inquirer-common@0.9.8

## 0.2.56

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/inquirer-common@0.9.7
    - @sap-ux/odata-service-inquirer@2.11.11
    - @sap-ux/abap-deploy-config-inquirer@1.6.50
    - @sap-ux/telemetry@0.6.40

## 0.2.55

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.6
- @sap-ux/abap-deploy-config-inquirer@1.6.49
- @sap-ux/odata-service-inquirer@2.11.10

## 0.2.54

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- Updated dependencies [597834f]
    - @sap-ux/odata-service-inquirer@2.11.9
    - @sap-ux/inquirer-common@0.9.5
    - @sap-ux/abap-deploy-config-inquirer@1.6.48

## 0.2.53

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.2
- @sap-ux/odata-service-inquirer@2.11.8
- @sap-ux/telemetry@0.6.39
- @sap-ux/abap-deploy-config-inquirer@1.6.47
- @sap-ux/inquirer-common@0.9.4

## 0.2.52

_Released: 2025-11-19T18:58:06Z_

### Patch Changes

- Updated dependencies [5eb784b]
    - @sap-ux/odata-service-inquirer@2.11.7

## 0.2.51

_Released: 2025-11-18T22:51:59Z_

### Patch Changes

- Updated dependencies [1357412]
    - @sap-ux/odata-service-inquirer@2.11.6

## 0.2.50

_Released: 2025-11-12T10:01:42Z_

### Patch Changes

- Updated dependencies [caff0ca]
    - @sap-ux/odata-service-inquirer@2.11.5

## 0.2.49

_Released: 2025-11-07T14:33:42Z_

### Patch Changes

- Updated dependencies [2e75589]
    - @sap-ux/odata-service-inquirer@2.11.4

## 0.2.48

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.3
- @sap-ux/abap-deploy-config-inquirer@1.6.46
- @sap-ux/odata-service-inquirer@2.11.3

## 0.2.47

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- Updated dependencies [56235f8]
    - @sap-ux/telemetry@0.6.38
    - @sap-ux/inquirer-common@0.9.2
    - @sap-ux/odata-service-inquirer@2.11.2
    - @sap-ux/abap-deploy-config-inquirer@1.6.45

## 0.2.46

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- Updated dependencies [cfe9c13]
    - @sap-ux/abap-deploy-config-inquirer@1.6.44
    - @sap-ux/odata-service-inquirer@2.11.1
    - @sap-ux/guided-answers-helper@0.4.1
    - @sap-ux/inquirer-common@0.9.1
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/telemetry@0.6.37
    - @sap-ux/logger@0.7.1
    - @sap-ux/axios-extension@1.24.2

## 0.2.45

_Released: 2025-11-03T15:21:45Z_

### Patch Changes

- Updated dependencies [10a3b57]
    - @sap-ux/odata-service-inquirer@2.11.0

## 0.2.44

_Released: 2025-11-03T10:50:00Z_

### Patch Changes

- Updated dependencies [4ddcff3]
    - @sap-ux/odata-service-inquirer@2.10.0
    - @sap-ux/inquirer-common@0.9.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.43

## 0.2.43

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.42
- @sap-ux/odata-service-inquirer@2.9.14
- @sap-ux/telemetry@0.6.36
- @sap-ux/inquirer-common@0.8.10

## 0.2.42

_Released: 2025-10-30T10:09:21Z_

### Patch Changes

- Updated dependencies [3253294]
    - @sap-ux/axios-extension@1.24.1
    - @sap-ux/abap-deploy-config-inquirer@1.6.41
    - @sap-ux/odata-service-inquirer@2.9.13

## 0.2.41

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.40
- @sap-ux/odata-service-inquirer@2.9.12
- @sap-ux/telemetry@0.6.35
- @sap-ux/inquirer-common@0.8.9

## 0.2.40

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- Updated dependencies [36b0f19]
    - @sap-ux/odata-service-inquirer@2.9.11
    - @sap-ux/abap-deploy-config-inquirer@1.6.39
    - @sap-ux/telemetry@0.6.34
    - @sap-ux/inquirer-common@0.8.8

## 0.2.39

_Released: 2025-10-28T13:36:39Z_

### Patch Changes

- Updated dependencies [cdeb18b]
    - @sap-ux/axios-extension@1.24.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.38
    - @sap-ux/odata-service-inquirer@2.9.10

## 0.2.38

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- @sap-ux/axios-extension@1.23.1
- @sap-ux/odata-service-inquirer@2.9.9
- @sap-ux/telemetry@0.6.33
- @sap-ux/abap-deploy-config-inquirer@1.6.37
- @sap-ux/inquirer-common@0.8.7

## 0.2.37

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- @sap-ux/axios-extension@1.23.1
- @sap-ux/inquirer-common@0.8.6
- @sap-ux/odata-service-inquirer@2.9.8
- @sap-ux/abap-deploy-config-inquirer@1.6.36

## 0.2.36

_Released: 2025-10-22T10:38:40Z_

### Patch Changes

- Updated dependencies [1b5d459]
    - @sap-ux/odata-service-inquirer@2.9.7

## 0.2.35

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- @sap-ux/axios-extension@1.23.0
- @sap-ux/odata-service-inquirer@2.9.6
- @sap-ux/telemetry@0.6.32
- @sap-ux/abap-deploy-config-inquirer@1.6.35
- @sap-ux/inquirer-common@0.8.5

## 0.2.34

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- Updated dependencies [06bc541]
    - @sap-ux/odata-service-inquirer@2.9.5
    - @sap-ux/inquirer-common@0.8.4
    - @sap-ux/abap-deploy-config-inquirer@1.6.34

## 0.2.33

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- @sap-ux/axios-extension@1.23.0
- @sap-ux/odata-service-inquirer@2.9.4
- @sap-ux/telemetry@0.6.31
- @sap-ux/abap-deploy-config-inquirer@1.6.33
- @sap-ux/inquirer-common@0.8.3

## 0.2.32

_Released: 2025-10-20T07:42:46Z_

### Patch Changes

- Updated dependencies [7b89529]
    - @sap-ux/odata-service-inquirer@2.9.3

## 0.2.31

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.32
- @sap-ux/odata-service-inquirer@2.9.2
- @sap-ux/telemetry@0.6.30
- @sap-ux/inquirer-common@0.8.2

## 0.2.30

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.31
- @sap-ux/inquirer-common@0.8.1
- @sap-ux/odata-service-inquirer@2.9.1

## 0.2.29

_Released: 2025-10-15T16:45:46Z_

### Patch Changes

- Updated dependencies [4053369]
    - @sap-ux/odata-service-inquirer@2.9.0
    - @sap-ux/inquirer-common@0.8.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.30

## 0.2.28

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- Updated dependencies [bacaf93]
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.29
    - @sap-ux/odata-service-inquirer@2.8.13
    - @sap-ux/telemetry@0.6.29
    - @sap-ux/inquirer-common@0.7.51

## 0.2.27

_Released: 2025-10-13T14:40:48Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.8.12

## 0.2.26

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.50
- @sap-ux/abap-deploy-config-inquirer@1.6.28
- @sap-ux/odata-service-inquirer@2.8.11

## 0.2.25

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.8.10
- @sap-ux/abap-deploy-config-inquirer@1.6.27
- @sap-ux/telemetry@0.6.28
- @sap-ux/axios-extension@1.22.10
- @sap-ux/inquirer-common@0.7.49

## 0.2.24

_Released: 2025-10-10T09:39:17Z_

### Patch Changes

- e015869: chore: patch inquirer dependency

## 0.2.23

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.26
- @sap-ux/odata-service-inquirer@2.8.9
- @sap-ux/telemetry@0.6.27
- @sap-ux/inquirer-common@0.7.48

## 0.2.22

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- Updated dependencies [43a2446]
    - @sap-ux/odata-service-inquirer@2.8.8
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/inquirer-common@0.7.47
    - @sap-ux/btp-utils@1.1.4
    - @sap-ux/telemetry@0.6.26
    - @sap-ux/abap-deploy-config-inquirer@1.6.25

## 0.2.21

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.24
- @sap-ux/telemetry@0.6.25
- @sap-ux/odata-service-inquirer@2.8.7
- @sap-ux/axios-extension@1.22.9
- @sap-ux/inquirer-common@0.7.46

## 0.2.20

_Released: 2025-09-26T12:52:39Z_

### Patch Changes

- Updated dependencies [fe5fd09]
    - @sap-ux/abap-deploy-config-inquirer@1.6.23
    - @sap-ux/odata-service-inquirer@2.8.6

## 0.2.19

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/abap-deploy-config-inquirer@1.6.22
    - @sap-ux/axios-extension@1.22.9
    - @sap-ux/inquirer-common@0.7.45
    - @sap-ux/odata-service-inquirer@2.8.6
    - @sap-ux/telemetry@0.6.24

## 0.2.18

_Released: 2025-09-23T12:40:54Z_

### Patch Changes

- Updated dependencies [bfdbaca]
    - @sap-ux/abap-deploy-config-inquirer@1.6.21

## 0.2.17

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/abap-deploy-config-inquirer@1.6.20
    - @sap-ux/odata-service-inquirer@2.8.5
    - @sap-ux/axios-extension@1.22.8
    - @sap-ux/inquirer-common@0.7.44
    - @sap-ux/btp-utils@1.1.2
    - @sap-ux/telemetry@0.6.23

## 0.2.16

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.7
- @sap-ux/odata-service-inquirer@2.8.4
- @sap-ux/telemetry@0.6.22
- @sap-ux/abap-deploy-config-inquirer@1.6.19
- @sap-ux/inquirer-common@0.7.43

## 0.2.15

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.7
- @sap-ux/odata-service-inquirer@2.8.3
- @sap-ux/telemetry@0.6.21
- @sap-ux/abap-deploy-config-inquirer@1.6.18
- @sap-ux/inquirer-common@0.7.42

## 0.2.14

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.17
- @sap-ux/telemetry@0.6.20
- @sap-ux/odata-service-inquirer@2.8.2
- @sap-ux/axios-extension@1.22.7
- @sap-ux/inquirer-common@0.7.41

## 0.2.13

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.16
- @sap-ux/inquirer-common@0.7.40
- @sap-ux/odata-service-inquirer@2.8.1

## 0.2.12

_Released: 2025-09-03T14:26:25Z_

### Patch Changes

- Updated dependencies [f46dd02]
    - @sap-ux/abap-deploy-config-inquirer@1.6.15

## 0.2.11

_Released: 2025-09-03T13:57:15Z_

### Patch Changes

- Updated dependencies [2aecea7]
    - @sap-ux/abap-deploy-config-inquirer@1.6.14

## 0.2.10

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- Updated dependencies [04d2103]
    - @sap-ux/odata-service-inquirer@2.8.0
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/inquirer-common@0.7.39
    - @sap-ux/abap-deploy-config-inquirer@1.6.13

## 0.2.9

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.12
- @sap-ux/odata-service-inquirer@2.7.3
- @sap-ux/telemetry@0.6.19
- @sap-ux/inquirer-common@0.7.38

## 0.2.8

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/abap-deploy-config-inquirer@1.6.11
    - @sap-ux/odata-service-inquirer@2.7.2
    - @sap-ux/axios-extension@1.22.6
    - @sap-ux/inquirer-common@0.7.37
    - @sap-ux/btp-utils@1.1.1
    - @sap-ux/telemetry@0.6.18

## 0.2.7

_Released: 2025-08-26T14:19:56Z_

### Patch Changes

- Updated dependencies [6e1008e]
    - @sap-ux/odata-service-inquirer@2.7.1

## 0.2.6

_Released: 2025-08-26T10:18:25Z_

### Patch Changes

- Updated dependencies [2d11a6d]
    - @sap-ux/odata-service-inquirer@2.7.0

## 0.2.5

_Released: 2025-08-25T12:19:51Z_

### Patch Changes

- Updated dependencies [384bb40]
    - @sap-ux/abap-deploy-config-inquirer@1.6.10

## 0.2.4

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.9
- @sap-ux/odata-service-inquirer@2.6.1
- @sap-ux/telemetry@0.6.17
- @sap-ux/inquirer-common@0.7.36

## 0.2.3

_Released: 2025-08-20T09:55:47Z_

### Patch Changes

- Updated dependencies [43f94eb]
    - @sap-ux/odata-service-inquirer@2.6.0

## 0.2.2

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- 178dbea: sanitize ignoreCertError (singular) configration option to ignoreCertErrors (plural)
- Updated dependencies [178dbea]
    - @sap-ux/abap-deploy-config-inquirer@1.6.8
    - @sap-ux/odata-service-inquirer@2.5.33
    - @sap-ux/telemetry@0.6.16
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/inquirer-common@0.7.35

## 0.2.1

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.5.32
- @sap-ux/axios-extension@1.22.5
- @sap-ux/telemetry@0.6.15
- @sap-ux/abap-deploy-config-inquirer@1.6.7
- @sap-ux/inquirer-common@0.7.34

## 0.2.0

_Released: 2025-08-12T14:05:27Z_

### Minor Changes

- b6ce4a2: Change Guided Answers error icon colour.

### Patch Changes

- Updated dependencies [b6ce4a2]
    - @sap-ux/guided-answers-helper@0.4.0
    - @sap-ux/abap-deploy-config-inquirer@1.6.6
    - @sap-ux/inquirer-common@0.7.33
    - @sap-ux/odata-service-inquirer@2.5.31

## 0.1.59

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- Updated dependencies [18a5ee2]
    - @sap-ux/telemetry@0.6.14
    - @sap-ux/inquirer-common@0.7.32
    - @sap-ux/odata-service-inquirer@2.5.30
    - @sap-ux/abap-deploy-config-inquirer@1.6.5

## 0.1.58

_Released: 2025-08-01T13:45:39Z_

### Patch Changes

- Updated dependencies [9f10a60]
    - @sap-ux/odata-service-inquirer@2.5.29
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/abap-deploy-config-inquirer@1.6.4

## 0.1.57

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.6.3
- @sap-ux/telemetry@0.6.13
- @sap-ux/odata-service-inquirer@2.5.28
- @sap-ux/axios-extension@1.22.4
- @sap-ux/inquirer-common@0.7.31

## 0.1.56

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- Updated dependencies [9fa7f0b]
    - @sap-ux/odata-service-inquirer@2.5.27
    - @sap-ux/inquirer-common@0.7.30
    - @sap-ux/abap-deploy-config-inquirer@1.6.2

## 0.1.55

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.4
- @sap-ux/odata-service-inquirer@2.5.26
- @sap-ux/telemetry@0.6.12
- @sap-ux/abap-deploy-config-inquirer@1.6.1
- @sap-ux/inquirer-common@0.7.29

## 0.1.54

_Released: 2025-07-30T11:42:24Z_

### Patch Changes

- Updated dependencies [6e2c5aa]
    - @sap-ux/abap-deploy-config-inquirer@1.6.0

## 0.1.53

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.4
- @sap-ux/odata-service-inquirer@2.5.25
- @sap-ux/telemetry@0.6.11
- @sap-ux/abap-deploy-config-inquirer@1.5.2
- @sap-ux/inquirer-common@0.7.28

## 0.1.52

_Released: 2025-07-28T21:20:33Z_

### Patch Changes

- Updated dependencies [2cae662]
    - @sap-ux/odata-service-inquirer@2.5.24

## 0.1.51

_Released: 2025-07-28T08:36:50Z_

### Patch Changes

- Updated dependencies [ffac61c]
    - @sap-ux/odata-service-inquirer@2.5.23
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/abap-deploy-config-inquirer@1.5.1

## 0.1.50

_Released: 2025-07-24T09:25:40Z_

### Patch Changes

- Updated dependencies [089b56f]
    - @sap-ux/abap-deploy-config-inquirer@1.5.0

## 0.1.49

_Released: 2025-07-23T09:52:23Z_

### Patch Changes

- Updated dependencies [45bbe6c]
    - @sap-ux/odata-service-inquirer@2.5.22

## 0.1.48

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.38
- @sap-ux/inquirer-common@0.7.27
- @sap-ux/odata-service-inquirer@2.5.21

## 0.1.47

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.26
- @sap-ux/abap-deploy-config-inquirer@1.4.37
- @sap-ux/odata-service-inquirer@2.5.20

## 0.1.46

_Released: 2025-07-17T13:47:26Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.36
- @sap-ux/odata-service-inquirer@2.5.19

## 0.1.45

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- Updated dependencies [485ae8d]
    - @sap-ux/guided-answers-helper@0.3.1
    - @sap-ux/abap-deploy-config-inquirer@1.4.35
    - @sap-ux/inquirer-common@0.7.25
    - @sap-ux/odata-service-inquirer@2.5.18

## 0.1.44

_Released: 2025-07-11T15:10:00Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.5.17

## 0.1.43

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.34
- @sap-ux/inquirer-common@0.7.24
- @sap-ux/odata-service-inquirer@2.5.16

## 0.1.42

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.3
- @sap-ux/odata-service-inquirer@2.5.15
- @sap-ux/telemetry@0.6.10
- @sap-ux/abap-deploy-config-inquirer@1.4.33
- @sap-ux/inquirer-common@0.7.23

## 0.1.41

_Released: 2025-07-07T13:12:16Z_

### Patch Changes

- 4459a7f: add filter for abap destinations

## 0.1.40

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.32
- @sap-ux/inquirer-common@0.7.22
- @sap-ux/odata-service-inquirer@2.5.14

## 0.1.39

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/abap-deploy-config-inquirer@1.4.31
    - @sap-ux/odata-service-inquirer@2.5.13
    - @sap-ux/inquirer-common@0.7.21
    - @sap-ux/telemetry@0.6.9

## 0.1.38

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.30
- @sap-ux/telemetry@0.6.8
- @sap-ux/odata-service-inquirer@2.5.12
- @sap-ux/axios-extension@1.22.3
- @sap-ux/inquirer-common@0.7.20

## 0.1.37

_Released: 2025-07-03T13:23:41Z_

### Patch Changes

- Updated dependencies [a41030c]
    - @sap-ux/odata-service-inquirer@2.5.11

## 0.1.36

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.3
- @sap-ux/odata-service-inquirer@2.5.10
- @sap-ux/telemetry@0.6.7
- @sap-ux/abap-deploy-config-inquirer@1.4.29
- @sap-ux/inquirer-common@0.7.19

## 0.1.35

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
    - @sap-ux/abap-deploy-config-inquirer@1.4.28
    - @sap-ux/odata-service-inquirer@2.5.9
    - @sap-ux/inquirer-common@0.7.18

## 0.1.34

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.3
- @sap-ux/odata-service-inquirer@2.5.8
- @sap-ux/telemetry@0.6.6
- @sap-ux/abap-deploy-config-inquirer@1.4.27
- @sap-ux/inquirer-common@0.7.17

## 0.1.33

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- Updated dependencies [77b3b22]
    - @sap-ux/odata-service-inquirer@2.5.7
    - @sap-ux/abap-deploy-config-inquirer@1.4.26
    - @sap-ux/telemetry@0.6.5
    - @sap-ux/inquirer-common@0.7.16

## 0.1.32

_Released: 2025-06-25T10:51:12Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.5.6

## 0.1.31

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.25
- @sap-ux/inquirer-common@0.7.15
- @sap-ux/odata-service-inquirer@2.5.5

## 0.1.30

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- Updated dependencies [f9ea9e3]
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/abap-deploy-config-inquirer@1.4.24
    - @sap-ux/odata-service-inquirer@2.5.4
    - @sap-ux/telemetry@0.6.4
    - @sap-ux/inquirer-common@0.7.14

## 0.1.29

_Released: 2025-06-23T22:19:01Z_

### Patch Changes

- Updated dependencies [14214a3]
    - @sap-ux/axios-extension@1.22.2
    - @sap-ux/abap-deploy-config-inquirer@1.4.23
    - @sap-ux/odata-service-inquirer@2.5.3

## 0.1.28

_Released: 2025-06-20T08:26:14Z_

### Patch Changes

- Updated dependencies [5a88606]
    - @sap-ux/abap-deploy-config-inquirer@1.4.22

## 0.1.27

_Released: 2025-06-19T10:31:56Z_

### Patch Changes

- Updated dependencies [a9f1808]
    - @sap-ux/axios-extension@1.22.1
    - @sap-ux/abap-deploy-config-inquirer@1.4.21
    - @sap-ux/odata-service-inquirer@2.5.2

## 0.1.26

_Released: 2025-06-19T04:44:24Z_

### Patch Changes

- Updated dependencies [aaf0c14]
    - @sap-ux/axios-extension@1.22.0
    - @sap-ux/abap-deploy-config-inquirer@1.4.20
    - @sap-ux/odata-service-inquirer@2.5.1

## 0.1.25

_Released: 2025-06-18T12:01:34Z_

### Patch Changes

- Updated dependencies [45e1035]
    - @sap-ux/odata-service-inquirer@2.5.0

## 0.1.24

_Released: 2025-06-17T13:40:19Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.4.23

## 0.1.23

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.4.22
- @sap-ux/abap-deploy-config-inquirer@1.4.19
- @sap-ux/inquirer-common@0.7.13

## 0.1.22

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- Updated dependencies [20cc54f]
    - @sap-ux/inquirer-common@0.7.12
    - @sap-ux/abap-deploy-config-inquirer@1.4.18
    - @sap-ux/odata-service-inquirer@2.4.21

## 0.1.21

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.11
- @sap-ux/abap-deploy-config-inquirer@1.4.17
- @sap-ux/odata-service-inquirer@2.4.20

## 0.1.20

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- Updated dependencies [bf752f3]
    - @sap-ux/abap-deploy-config-inquirer@1.4.16
    - @sap-ux/inquirer-common@0.7.10
    - @sap-ux/odata-service-inquirer@2.4.19

## 0.1.19

_Released: 2025-06-11T12:23:45Z_

### Patch Changes

- Updated dependencies [b45093b]
    - @sap-ux/axios-extension@1.21.4
    - @sap-ux/abap-deploy-config-inquirer@1.4.15
    - @sap-ux/odata-service-inquirer@2.4.18

## 0.1.18

_Released: 2025-06-10T17:08:16Z_

### Patch Changes

- Updated dependencies [4303f99]
    - @sap-ux/axios-extension@1.21.3
    - @sap-ux/abap-deploy-config-inquirer@1.4.14
    - @sap-ux/odata-service-inquirer@2.4.17

## 0.1.17

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- Updated dependencies [4e6c22e]
    - @sap-ux/odata-service-inquirer@2.4.16
    - @sap-ux/abap-deploy-config-inquirer@1.4.13
    - @sap-ux/inquirer-common@0.7.9

## 0.1.16

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- Updated dependencies [d6943aa]
    - @sap-ux/abap-deploy-config-inquirer@1.4.12
    - @sap-ux/odata-service-inquirer@2.4.15
    - @sap-ux/inquirer-common@0.7.8

## 0.1.15

_Released: 2025-06-05T16:14:06Z_

### Patch Changes

- Updated dependencies [18c7e5d]
    - @sap-ux/abap-deploy-config-inquirer@1.4.11
    - @sap-ux/odata-service-inquirer@2.4.14

## 0.1.14

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.10
- @sap-ux/inquirer-common@0.7.7
- @sap-ux/odata-service-inquirer@2.4.13

## 0.1.13

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- Updated dependencies [15ec5c4]
    - @sap-ux/abap-deploy-config-inquirer@1.4.9
    - @sap-ux/inquirer-common@0.7.6
    - @sap-ux/odata-service-inquirer@2.4.12

## 0.1.12

_Released: 2025-06-04T10:59:54Z_

### Patch Changes

- 61d4060: use accept header for service generator content request from config
- Updated dependencies [61d4060]
    - @sap-ux/axios-extension@1.21.2
    - @sap-ux/abap-deploy-config-inquirer@1.4.8
    - @sap-ux/odata-service-inquirer@2.4.11

## 0.1.11

_Released: 2025-05-30T15:02:23Z_

### Patch Changes

- Updated dependencies [944a0cd]
    - @sap-ux/odata-service-inquirer@2.4.10

## 0.1.10

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.7
- @sap-ux/inquirer-common@0.7.5
- @sap-ux/odata-service-inquirer@2.4.9

## 0.1.9

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.4.6
- @sap-ux/telemetry@0.6.3
- @sap-ux/odata-service-inquirer@2.4.8
- @sap-ux/axios-extension@1.21.1
- @sap-ux/inquirer-common@0.7.4

## 0.1.8

_Released: 2025-05-28T07:35:56Z_

### Patch Changes

- Updated dependencies [4c6b7a1]
    - @sap-ux/abap-deploy-config-inquirer@1.4.5

## 0.1.7

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- Updated dependencies [ac55cca]
    - @sap-ux/telemetry@0.6.2
    - @sap-ux/abap-deploy-config-inquirer@1.4.4
    - @sap-ux/inquirer-common@0.7.3
    - @sap-ux/odata-service-inquirer@2.4.7

## 0.1.6

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- Updated dependencies [b3fe5b8]
    - @sap-ux/odata-service-inquirer@2.4.6
    - @sap-ux/inquirer-common@0.7.2
    - @sap-ux/abap-deploy-config-inquirer@1.4.3

## 0.1.5

_Released: 2025-05-27T12:59:01Z_

### Patch Changes

- Updated dependencies [2b9e7af]
    - @sap-ux/odata-service-inquirer@2.4.5

## 0.1.4

_Released: 2025-05-23T13:35:39Z_

### Patch Changes

- Updated dependencies [2224d63]
    - @sap-ux/axios-extension@1.21.1
    - @sap-ux/abap-deploy-config-inquirer@1.4.2
    - @sap-ux/odata-service-inquirer@2.4.4

## 0.1.3

_Released: 2025-05-21T14:23:57Z_

### Patch Changes

- Updated dependencies [d1b5ab7]
    - @sap-ux/odata-service-inquirer@2.4.3

## 0.1.2

_Released: 2025-05-20T15:02:49Z_

### Patch Changes

- Updated dependencies [6cc19b7]
    - @sap-ux/odata-service-inquirer@2.4.2

## 0.1.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- Updated dependencies [66b88e1]
    - @sap-ux/inquirer-common@0.7.1
    - @sap-ux/odata-service-inquirer@2.4.1
    - @sap-ux/abap-deploy-config-inquirer@1.4.1
    - @sap-ux/telemetry@0.6.1
    - @sap-ux/axios-extension@1.21.0

## 0.1.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/abap-deploy-config-inquirer@1.4.0
    - @sap-ux/odata-service-inquirer@2.4.0
    - @sap-ux/guided-answers-helper@0.3.0
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/inquirer-common@0.7.0
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/telemetry@0.6.0
    - @sap-ux/logger@0.7.0

## 0.0.42

_Released: 2025-05-14T10:30:39Z_

### Patch Changes

- d41992e: use namespace correctly for transport and metadata requests

## 0.0.41

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- @sap-ux/axios-extension@1.20.3
- @sap-ux/inquirer-common@0.6.43
- @sap-ux/odata-service-inquirer@2.3.15
- @sap-ux/abap-deploy-config-inquirer@1.3.2

## 0.0.40

_Released: 2025-05-08T10:12:31Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.3.14

## 0.0.39

_Released: 2025-05-07T16:24:47Z_

### Patch Changes

- Updated dependencies [f2aca4a]
    - @sap-ux/odata-service-inquirer@2.3.13

## 0.0.38

_Released: 2025-05-07T15:17:23Z_

### Patch Changes

- Updated dependencies [f1608ab]
    - @sap-ux/odata-service-inquirer@2.3.12

## 0.0.37

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- @sap-ux/axios-extension@1.20.2
- @sap-ux/odata-service-inquirer@2.3.11
- @sap-ux/telemetry@0.5.78
- @sap-ux/abap-deploy-config-inquirer@1.3.1
- @sap-ux/inquirer-common@0.6.42

## 0.0.36

_Released: 2025-05-02T16:07:01Z_

### Patch Changes

- cb8ff79: Adds new option to provide custom descriptions for new transport requests
- Updated dependencies [cb8ff79]
    - @sap-ux/abap-deploy-config-inquirer@1.3.0

## 0.0.35

_Released: 2025-05-02T10:00:21Z_

### Patch Changes

- Updated dependencies [1a01c5e]
    - @sap-ux/axios-extension@1.20.2
    - @sap-ux/abap-deploy-config-inquirer@1.2.51
    - @sap-ux/odata-service-inquirer@2.3.10

## 0.0.34

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.41
- @sap-ux/abap-deploy-config-inquirer@1.2.50
- @sap-ux/odata-service-inquirer@2.3.9

## 0.0.33

_Released: 2025-05-01T11:45:06Z_

### Patch Changes

- Updated dependencies [38519fa]
    - @sap-ux/odata-service-inquirer@2.3.8

## 0.0.32

_Released: 2025-04-30T09:58:47Z_

### Patch Changes

- Updated dependencies [39cf280]
    - @sap-ux/abap-deploy-config-inquirer@1.2.49

## 0.0.31

_Released: 2025-04-30T08:50:36Z_

### Patch Changes

- Updated dependencies [a3a43b2]
    - @sap-ux/axios-extension@1.20.1
    - @sap-ux/abap-deploy-config-inquirer@1.2.48
    - @sap-ux/odata-service-inquirer@2.3.7

## 0.0.30

_Released: 2025-04-29T17:55:48Z_

### Patch Changes

- Updated dependencies [ab4e908]
    - @sap-ux/odata-service-inquirer@2.3.6

## 0.0.29

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.40
- @sap-ux/abap-deploy-config-inquirer@1.2.47
- @sap-ux/odata-service-inquirer@2.3.5

## 0.0.28

_Released: 2025-04-28T08:38:04Z_

### Patch Changes

- Updated dependencies [55e7ebd]
    - @sap-ux/abap-deploy-config-inquirer@1.2.46

## 0.0.27

_Released: 2025-04-25T15:42:49Z_

### Patch Changes

- Updated dependencies [26f9280]
    - @sap-ux/odata-service-inquirer@2.3.4

## 0.0.26

_Released: 2025-04-24T19:30:21Z_

### Patch Changes

- 10f1d60: show draft enabled prompt for compatible business objects

## 0.0.25

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- @sap-ux/abap-deploy-config-inquirer@1.2.45
- @sap-ux/telemetry@0.5.77
- @sap-ux/odata-service-inquirer@2.3.3
- @sap-ux/axios-extension@1.20.0
- @sap-ux/inquirer-common@0.6.39

## 0.0.24

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- @sap-ux/axios-extension@1.20.0
- @sap-ux/odata-service-inquirer@2.3.2
- @sap-ux/telemetry@0.5.76
- @sap-ux/abap-deploy-config-inquirer@1.2.44
- @sap-ux/inquirer-common@0.6.38

## 0.0.23

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.3.1
- @sap-ux/abap-deploy-config-inquirer@1.2.43
- @sap-ux/inquirer-common@0.6.37
- @sap-ux/telemetry@0.5.75
- @sap-ux/axios-extension@1.20.0

## 0.0.22

_Released: 2025-04-23T10:09:45Z_

### Patch Changes

- Updated dependencies [afd26c8]
    - @sap-ux/odata-service-inquirer@2.3.0

## 0.0.21

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- Updated dependencies [e5f4915]
    - @sap-ux/guided-answers-helper@0.2.2
    - @sap-ux/abap-deploy-config-inquirer@1.2.42
    - @sap-ux/inquirer-common@0.6.36
    - @sap-ux/odata-service-inquirer@2.2.36

## 0.0.20

_Released: 2025-04-17T09:03:34Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.2.35

## 0.0.19

_Released: 2025-04-16T15:50:22Z_

### Patch Changes

- Updated dependencies [1bc1cf2]
    - @sap-ux/odata-service-inquirer@2.2.34

## 0.0.18

_Released: 2025-04-15T14:18:17Z_

### Patch Changes

- Updated dependencies [28c6594]
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/abap-deploy-config-inquirer@1.2.41
    - @sap-ux/odata-service-inquirer@2.2.33

## 0.0.17

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- Updated dependencies [9392ebd]
    - @sap-ux/telemetry@0.5.74
    - @sap-ux/inquirer-common@0.6.35
    - @sap-ux/odata-service-inquirer@2.2.32
    - @sap-ux/abap-deploy-config-inquirer@1.2.40

## 0.0.16

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3
    - @sap-ux/abap-deploy-config-inquirer@1.2.39
    - @sap-ux/axios-extension@1.19.3
    - @sap-ux/inquirer-common@0.6.34
    - @sap-ux/odata-service-inquirer@2.2.31
    - @sap-ux/telemetry@0.5.73

## 0.0.15

_Released: 2025-04-14T19:08:52Z_

### Patch Changes

- d0b2dc2: remove draftEnabled prompt for ABAP CDS view

## 0.0.14

_Released: 2025-04-14T10:01:18Z_

### Patch Changes

- Updated dependencies [751cad8]
    - @sap-ux/odata-service-inquirer@2.2.30

## 0.0.13

_Released: 2025-04-14T08:07:15Z_

### Patch Changes

- Updated dependencies [3fc72be]
    - @sap-ux/odata-service-inquirer@2.2.29

## 0.0.12

_Released: 2025-04-10T13:52:38Z_

### Patch Changes

- Updated dependencies [23e055a]
    - @sap-ux/odata-service-inquirer@2.2.28
    - @sap-ux/abap-deploy-config-inquirer@1.2.38
    - @sap-ux/inquirer-common@0.6.33

## 0.0.11

_Released: 2025-04-04T14:37:20Z_

### Patch Changes

- Updated dependencies [36518cc]
    - @sap-ux/abap-deploy-config-inquirer@1.2.37

## 0.0.10

_Released: 2025-04-01T14:03:23Z_

### Patch Changes

- Updated dependencies [5629071]
    - @sap-ux/abap-deploy-config-inquirer@1.2.36

## 0.0.9

_Released: 2025-04-01T08:11:09Z_

### Patch Changes

- Updated dependencies [07b9160]
    - @sap-ux/odata-service-inquirer@2.2.27

## 0.0.8

_Released: 2025-03-26T12:15:41Z_

### Patch Changes

- Updated dependencies [ced5edf]
    - @sap-ux/axios-extension@1.19.2
    - @sap-ux/inquirer-common@0.6.32
    - @sap-ux/abap-deploy-config-inquirer@1.2.35
    - @sap-ux/odata-service-inquirer@2.2.26

## 0.0.7

_Released: 2025-03-26T09:06:26Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.2.25

## 0.0.6

_Released: 2025-03-22T09:43:02Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.2.24

## 0.0.5

_Released: 2025-03-20T14:57:37Z_

### Patch Changes

- Updated dependencies [1bca2d8]
    - @sap-ux/abap-deploy-config-inquirer@1.2.34

## 0.0.4

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- @sap-ux/axios-extension@1.19.1
- @sap-ux/odata-service-inquirer@2.2.23
- @sap-ux/telemetry@0.5.72
- @sap-ux/abap-deploy-config-inquirer@1.2.33
- @sap-ux/inquirer-common@0.6.31

## 0.0.3

_Released: 2025-03-18T22:01:55Z_

### Patch Changes

- a566e73: use package from existing value correctly

## 0.0.2

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.2.22
- @sap-ux/abap-deploy-config-inquirer@1.2.32
- @sap-ux/telemetry@0.5.71
- @sap-ux/axios-extension@1.19.1
- @sap-ux/inquirer-common@0.6.30

## 0.0.1

_Released: 2025-04-01T14:03:23Z_

### Patch Changes

- fe34c7e: add new modules for ui service inquirer and sub gen
