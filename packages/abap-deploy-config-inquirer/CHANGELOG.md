# @sap-ux/abap-deploy-config-inquirer

## 2.1.2

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.10 → 2.0.11
- @sap-ux/fiori-generator-shared 1.4.12 → 1.4.13
- @sap-ux/system-access 1.0.28 → 1.0.29
- @sap-ux/ui5-config 1.0.15 → 1.0.15
- @sap-ux/inquirer-common 1.1.1 → 1.1.2

## 2.1.1

### Patch Changes

#### Release Date

2026-12-18

#### Bug Fixes

- Correctly route on-prem ABAP reentrance ticket systems to browser redirect in deploy config prompts [[5188269](https://github.com/SAP/open-ux-tools/commit/5188269e97c22a9b864a6f36de5b8d20a0ff7de7)]

#### Release Date

2026-12-18

#### Workspace Updates

- @sap-ux/store 2.0.9 → 2.0.10
- @sap-ux/system-access 1.0.27 → 1.0.28
- @sap-ux/ui5-config 1.0.14 → 1.0.15
- @sap-ux/fiori-generator-shared 1.4.11 → 1.4.12
- @sap-ux/inquirer-common 1.1.0 → 1.1.1
- @sap-ux/axios-extension 2.2.0 → 2.2.0

## 2.1.0

### Minor Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.66 → 1.1.0

## 2.0.72

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.10 → 1.4.11
- @sap-ux/inquirer-common 1.0.65 → 1.0.66

## 2.0.71

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/fiori-generator-shared 1.4.9 → 1.4.10
- @sap-ux/inquirer-common 1.0.64 → 1.0.65
- @sap-ux/system-access 1.0.27 → 1.0.27

## 2.0.70

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.2.0
- @sap-ux/fiori-generator-shared 1.4.8 → 1.4.9
- @sap-ux/system-access 1.0.26 → 1.0.27
- @sap-ux/inquirer-common 1.0.63 → 1.0.64

## 2.0.69

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.13 → 1.0.14
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.7 → 1.4.8
- @sap-ux/inquirer-common 1.0.62 → 1.0.63
- @sap-ux/system-access 1.0.26 → 1.0.26

## 2.0.68

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.6 → 1.4.7
- @sap-ux/inquirer-common 1.0.61 → 1.0.62
- @sap-ux/system-access 1.0.26 → 1.0.26

## 2.0.67

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.11 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.5 → 1.4.6
- @sap-ux/system-access 1.0.25 → 1.0.26
- @sap-ux/inquirer-common 1.0.60 → 1.0.61

## 2.0.66

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/axios-extension 2.1.10 → 2.1.11
- @sap-ux/fiori-generator-shared 1.4.4 → 1.4.5
- @sap-ux/inquirer-common 1.0.59 → 1.0.60
- @sap-ux/nodejs-utils 1.0.16 → 1.0.17
- @sap-ux/system-access 1.0.24 → 1.0.25

## 2.0.65

### Patch Changes

#### Release Date

2026-11-27

#### Bug Fixes

- [ADP] Remove scp flag from the deploy wizard prompt's visibility check. [[719754f](https://github.com/SAP/open-ux-tools/commit/719754ff41d9e5cc170b60fa2e721f4a7682894d)]

## 2.0.64

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.9 → 2.1.10
- @sap-ux/fiori-generator-shared 1.4.3 → 1.4.4
- @sap-ux/system-access 1.0.23 → 1.0.24
- @sap-ux/inquirer-common 1.0.58 → 1.0.59

## 2.0.63

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.8 → 2.1.9
- @sap-ux/fiori-generator-shared 1.4.2 → 1.4.3
- @sap-ux/system-access 1.0.22 → 1.0.23
- @sap-ux/inquirer-common 1.0.57 → 1.0.58

## 2.0.62

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.1 → 1.4.2
- @sap-ux/inquirer-common 1.0.56 → 1.0.57
- @sap-ux/nodejs-utils 1.0.15 → 1.0.16
- @sap-ux/ui5-config 1.0.12 → 1.0.13
- @sap-ux/store 2.0.8 → 2.0.9
- @sap-ux/axios-extension 2.1.7 → 2.1.8
- @sap-ux/system-access 1.0.21 → 1.0.22

## 2.0.61

### Patch Changes

#### Dependency Updates

- Upgrade axios 1.20.0 → 1.21.1 [[95b4f5a](https://github.com/SAP/open-ux-tools/commit/95b4f5aa4feea8210150d1144693ee36d2f289e3)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.6 → 2.1.7
- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.55 → 1.0.56
- @sap-ux/ui5-config 1.0.11 → 1.0.12
- @sap-ux/fiori-generator-shared 1.4.0 → 1.4.1
- @sap-ux/system-access 1.0.20 → 1.0.21
- @sap-ux/nodejs-utils 1.0.14 → 1.0.15

## 2.0.60

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.3.0 → 1.4.0
- @sap-ux/inquirer-common 1.0.54 → 1.0.55

## 2.0.59

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.27 → 1.3.0
- @sap-ux/inquirer-common 1.0.53 → 1.0.54

## 2.0.58

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.5 → 2.1.6
- @sap-ux/fiori-generator-shared 1.2.26 → 1.2.27
- @sap-ux/system-access 1.0.19 → 1.0.20
- @sap-ux/inquirer-common 1.0.52 → 1.0.53

## 2.0.57

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.25 → 1.2.26
- @sap-ux/inquirer-common 1.0.51 → 1.0.52
- @sap-ux/axios-extension 2.1.5 → 2.1.5
- @sap-ux/system-access 1.0.19 → 1.0.19

## 2.0.56

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.24 → 1.2.25
- @sap-ux/inquirer-common 1.0.50 → 1.0.51
- @sap-ux/nodejs-utils 1.0.13 → 1.0.14
- @sap-ux/store 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.4 → 2.1.5
- @sap-ux/system-access 1.0.18 → 1.0.19
- @sap-ux/ui5-config 1.0.10 → 1.0.11

## 2.0.55

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.3 → 2.1.4
- @sap-ux/nodejs-utils 1.0.12 → 1.0.13
- @sap-ux/fiori-generator-shared 1.2.23 → 1.2.24
- @sap-ux/system-access 1.0.17 → 1.0.18
- @sap-ux/inquirer-common 1.0.49 → 1.0.50

## 2.0.54

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.2 → 2.1.3
- @sap-ux/fiori-generator-shared 1.2.22 → 1.2.23
- @sap-ux/inquirer-common 1.0.48 → 1.0.49
- @sap-ux/nodejs-utils 1.0.11 → 1.0.12
- @sap-ux/system-access 1.0.16 → 1.0.17

## 2.0.53

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.1 → 2.1.2
- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/inquirer-common 1.0.47 → 1.0.48
- @sap-ux/ui5-config 1.0.9 → 1.0.10
- @sap-ux/fiori-generator-shared 1.2.21 → 1.2.22
- @sap-ux/system-access 1.0.15 → 1.0.16
- @sap-ux/nodejs-utils 1.0.10 → 1.0.11

## 2.0.52

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.1
- @sap-ux/fiori-generator-shared 1.2.20 → 1.2.21
- @sap-ux/system-access 1.0.14 → 1.0.15
- @sap-ux/inquirer-common 1.0.46 → 1.0.47

## 2.0.51

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.19 → 1.2.20
- @sap-ux/inquirer-common 1.0.45 → 1.0.46
- @sap-ux/system-access 1.0.14 → 1.0.14

## 2.0.50

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.18 → 1.2.19
- @sap-ux/inquirer-common 1.0.44 → 1.0.45
- @sap-ux/system-access 1.0.14 → 1.0.14

## 2.0.49

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.17 → 1.2.18
- @sap-ux/inquirer-common 1.0.43 → 1.0.44
- @sap-ux/system-access 1.0.14 → 1.0.14

## 2.0.48

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.16 → 1.2.17
- @sap-ux/inquirer-common 1.0.42 → 1.0.43

## 2.0.47

### Patch Changes

#### Workspace Updates

- @sap-ux/guided-answers-helper 1.0.1 → 1.0.2
- @sap-ux/inquirer-common 1.0.41 → 1.0.42

## 2.0.46

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.10 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.15 → 1.2.16
- @sap-ux/system-access 1.0.13 → 1.0.14
- @sap-ux/inquirer-common 1.0.40 → 1.0.41

## 2.0.45

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.10 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.14 → 1.2.15
- @sap-ux/inquirer-common 1.0.39 → 1.0.40
- @sap-ux/system-access 1.0.13 → 1.0.13

## 2.0.44

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.9 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.13 → 1.2.14
- @sap-ux/system-access 1.0.12 → 1.0.13
- @sap-ux/inquirer-common 1.0.38 → 1.0.39

## 2.0.43

### Patch Changes

#### Workspace Updates

- @sap-ux/nodejs-utils 1.0.9 → 1.0.10
- @sap-ux/fiori-generator-shared 1.2.12 → 1.2.13
- @sap-ux/inquirer-common 1.0.37 → 1.0.38

## 2.0.42

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.11 → 1.2.12
- @sap-ux/inquirer-common 1.0.36 → 1.0.37

## 2.0.41

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.6 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.10 → 1.2.11
- @sap-ux/system-access 1.0.11 → 1.0.12
- @sap-ux/ui5-config 1.0.9 → 1.0.9
- @sap-ux/inquirer-common 1.0.35 → 1.0.36

## 2.0.40

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.8 → 1.0.9
- @sap-ux/inquirer-common 1.0.34 → 1.0.35
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.9 → 1.2.10
- @sap-ux/system-access 1.0.11 → 1.0.11

## 2.0.39

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.7 → 1.0.8
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.8 → 1.2.9
- @sap-ux/inquirer-common 1.0.33 → 1.0.34
- @sap-ux/system-access 1.0.11 → 1.0.11

## 2.0.38

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.7 → 1.2.8
- @sap-ux/inquirer-common 1.0.32 → 1.0.33

## 2.0.37

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.31 → 1.0.32
- @sap-ux/fiori-generator-shared 1.2.6 → 1.2.7
- @sap-ux/system-access 1.0.10 → 1.0.11

## 2.0.36

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.30 → 1.0.31

## 2.0.35

### Patch Changes

#### Release Date

2026-08-07

#### Bug Fixes

- Clear password field on system change to prevent stale credentials resubmission. [[27840a8](https://github.com/SAP/open-ux-tools/commit/27840a818dc9c2a06c03a0bc0a402bf4af1da960)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.29 → 1.0.30

## 2.0.34

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.6 → 1.0.7
- @sap-ux/inquirer-common 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.0.8 → 2.0.8
- @sap-ux/fiori-generator-shared 1.2.5 → 1.2.6
- @sap-ux/system-access 1.0.10 → 1.0.10

## 2.0.33

### Patch Changes

#### Release Date

2026-08-05

#### Bug Fixes

- Reject non-AbapServiceProvider to prevent "isAbapCloud is not a function" for full URL generic OData destinations [[8cef00e](https://github.com/SAP/open-ux-tools/commit/8cef00e93984bf467b3c44a333da54433deec9dd)]

## 2.0.32

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.5 → 2.0.6
- @sap-ux/fiori-generator-shared 1.2.4 → 1.2.5
- @sap-ux/system-access 1.0.9 → 1.0.10
- @sap-ux/ui5-config 1.0.6 → 1.0.6
- @sap-ux/inquirer-common 1.0.27 → 1.0.28

## 2.0.31

### Patch Changes

#### Release Date

2026-07-24

#### Dependency Updates

- Upgrade @sap-devx/yeoman-ui-types 1.25.0 → 1.25.1 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/axios-extension 2.0.7 → 2.0.8
- @sap-ux/fiori-generator-shared 1.2.3 → 1.2.4
- @sap-ux/inquirer-common 1.0.26 → 1.0.27
- @sap-ux/nodejs-utils 1.0.8 → 1.0.9
- @sap-ux/ui5-config 1.0.5 → 1.0.6
- @sap-ux/system-access 1.0.8 → 1.0.9

## 2.0.30

### Patch Changes

#### Release Date

2026-07-23

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.2 → 1.2.3
- @sap-ux/inquirer-common 1.0.25 → 1.0.26
- @sap-ux/nodejs-utils 1.0.7 → 1.0.8
- @sap-ux/store 2.0.4 → 2.0.5
- @sap-ux/system-access 1.0.7 → 1.0.8
- @sap-ux/ui5-config 1.0.5 → 1.0.5

## 2.0.29

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.1 → 1.2.2
- @sap-ux/inquirer-common 1.0.24 → 1.0.25
- @sap-ux/system-access 1.0.7 → 1.0.7

## 2.0.28

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.0 → 1.2.1
- @sap-ux/inquirer-common 1.0.23 → 1.0.24
- @sap-ux/system-access 1.0.7 → 1.0.7

## 2.0.27

### Patch Changes

#### Release Date

2026-07-17

#### Bug Fixes

- [BAS][Deploy] Password field in the deploy page disappears when the user edits the username. [[ff7fc25](https://github.com/SAP/open-ux-tools/commit/ff7fc25829f6b29a5083a56c8899e646d3c8569d)]

## 2.0.26

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.1.0 → 1.2.0
- @sap-ux/inquirer-common 1.0.22 → 1.0.23

## 2.0.25

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.20 → 1.1.0
- @sap-ux/inquirer-common 1.0.21 → 1.0.22

## 2.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.19 → 1.0.20
- @sap-ux/nodejs-utils 1.0.6 → 1.0.7
- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/inquirer-common 1.0.20 → 1.0.21
- @sap-ux/axios-extension 2.0.6 → 2.0.7
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/store 2.0.3 → 2.0.4
- @sap-ux/system-access 1.0.6 → 1.0.7
- @sap-ux/ui5-config 1.0.5 → 1.0.5

## 2.0.23

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.18 → 1.0.19
- @sap-ux/inquirer-common 1.0.19 → 1.0.20

## 2.0.22

### Patch Changes

#### Release Date

2026-07-03

#### Dependency Updates

- upgrade axios dependency [[526d59b](https://github.com/SAP/open-ux-tools/commit/526d59b558a653635ab44ab10dbfedccb3c0dc43)]

#### Workspace Updates

- @sap-ux/axios-extension 2.0.5 → 2.0.6
- @sap-ux/inquirer-common 1.0.18 → 1.0.19
- @sap-ux/ui5-config 1.0.4 → 1.0.5
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/fiori-generator-shared 1.0.17 → 1.0.18
- @sap-ux/system-access 1.0.5 → 1.0.6
- @sap-ux/nodejs-utils 1.0.5 → 1.0.6

## 2.0.21

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.16 → 1.0.17
- @sap-ux/axios-extension 2.0.4 → 2.0.5
- @sap-ux/inquirer-common 1.0.17 → 1.0.18
- @sap-ux/system-access 1.0.4 → 1.0.5
- @sap-ux/nodejs-utils 1.0.4 → 1.0.5
- @sap-ux/ui5-config 1.0.3 → 1.0.4
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/logger 1.0.1 → 1.0.2
- @sap-ux/store 2.0.2 → 2.0.3

## 2.0.20

### Patch Changes

#### Release Date

2026-07-02

#### Bug Fixes

- Register autocomplete plugin inside getPrompts so CLI renders package autocomplete correctly [[4c34a73](https://github.com/SAP/open-ux-tools/commit/4c34a73ad972fa63eb83cf7ee2f775725e7cca71)]

## 2.0.19

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.15 → 1.0.16
- @sap-ux/inquirer-common 1.0.16 → 1.0.17

## 2.0.18

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.14 → 1.0.15
- @sap-ux/inquirer-common 1.0.15 → 1.0.16

## 2.0.17

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.4 → 2.0.4
- @sap-ux/fiori-generator-shared 1.0.13 → 1.0.14
- @sap-ux/inquirer-common 1.0.14 → 1.0.15
- @sap-ux/system-access 1.0.4 → 1.0.4

## 2.0.16

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.3 → 2.0.4
- @sap-ux/system-access 1.0.3 → 1.0.4
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/store 2.0.1 → 2.0.2
- @sap-ux/inquirer-common 1.0.13 → 1.0.14
- @sap-ux/fiori-generator-shared 1.0.12 → 1.0.13
- @sap-ux/nodejs-utils 1.0.3 → 1.0.4
- @sap-ux/ui5-config 1.0.3 → 1.0.3

## 2.0.15

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.3 → 2.0.3
- @sap-ux/fiori-generator-shared 1.0.11 → 1.0.12
- @sap-ux/inquirer-common 1.0.12 → 1.0.13
- @sap-ux/system-access 1.0.3 → 1.0.3

## 2.0.14

### Patch Changes

#### Features

- show warning when a full URL destination is selected [[d905991](https://github.com/SAP/open-ux-tools/commit/d905991ddc0ac82d5cde833cf4489d8a72bd7ad5)]

## 2.0.13

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.11 → 1.0.12

## 2.0.12

### Patch Changes

#### Release Date

2026-06-16

#### Bug Fixes

- ADP gen crashes on Deployment Configuration step - empty destination field [[eebdc83](https://github.com/SAP/open-ux-tools/commit/eebdc834747fb88f1e2a4862deb5fd73da3263b0)]

## 2.0.11

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.3
- @sap-ux/inquirer-common@1.0.11
- @sap-ux/fiori-generator-shared@1.0.11
- @sap-ux/system-access@1.0.3

## 2.0.10

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@1.0.10
- @sap-ux/inquirer-common@1.0.10

## 2.0.9

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- Updated dependencies [c8e8f7e]
    - @sap-ux/ui5-config@1.0.3
    - @sap-ux/inquirer-common@1.0.9
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.9
    - @sap-ux/system-access@1.0.2

## 2.0.8

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.8
    - @sap-ux/inquirer-common@1.0.8
    - @sap-ux/nodejs-utils@1.0.3
    - @sap-ux/system-access@1.0.2

## 2.0.7

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- Updated dependencies [a328e14]
    - @sap-ux/fiori-generator-shared@1.0.7
    - @sap-ux/inquirer-common@1.0.7

## 2.0.6

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.1
- @sap-ux/fiori-generator-shared@1.0.6
- @sap-ux/inquirer-common@1.0.6
- @sap-ux/system-access@1.0.1

## 2.0.5

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.1
- @sap-ux/fiori-generator-shared@1.0.5
- @sap-ux/inquirer-common@1.0.5
- @sap-ux/system-access@1.0.1

## 2.0.4

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/fiori-generator-shared@1.0.4
    - @sap-ux/guided-answers-helper@1.0.1
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/inquirer-common@1.0.4
    - @sap-ux/system-access@1.0.1
    - @sap-ux/nodejs-utils@1.0.2
    - @sap-ux/ui5-config@1.0.2
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/logger@1.0.1
    - @sap-ux/store@2.0.1

## 2.0.3

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- Updated dependencies [9580241]
    - @sap-ux/ui5-config@1.0.1
    - @sap-ux/inquirer-common@1.0.3
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/fiori-generator-shared@1.0.3
    - @sap-ux/system-access@1.0.0

## 2.0.2

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- Updated dependencies [41f327a]
    - @sap-ux/nodejs-utils@1.0.1
    - @sap-ux/fiori-generator-shared@1.0.2
    - @sap-ux/inquirer-common@1.0.2

## 2.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.0
- @sap-ux/fiori-generator-shared@1.0.1
- @sap-ux/inquirer-common@1.0.1
- @sap-ux/system-access@1.0.0

## 2.0.0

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
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/inquirer-common@1.0.0
    - @sap-ux/system-access@1.0.0
    - @sap-ux/nodejs-utils@1.0.0
    - @sap-ux/ui5-config@1.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/logger@1.0.0
    - @sap-ux/store@2.0.0

## 1.9.7

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- Updated dependencies [a1c9cd7]
    - @sap-ux/guided-answers-helper@0.5.1
    - @sap-ux/inquirer-common@0.13.6

## 1.9.6

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- Updated dependencies [ea9cbb1]
    - @sap-ux/nodejs-utils@0.3.2
    - @sap-ux/fiori-generator-shared@0.15.6
    - @sap-ux/inquirer-common@0.13.5

## 1.9.5

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- Updated dependencies [c12420a]
    - @sap-ux/store@1.6.1
    - @sap-ux/fiori-generator-shared@0.15.5
    - @sap-ux/system-access@0.8.2
    - @sap-ux/ui5-config@0.31.1
    - @sap-ux/inquirer-common@0.13.4

## 1.9.4

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/axios-extension@1.26.1
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/fiori-generator-shared@0.15.4
    - @sap-ux/system-access@0.8.1
    - @sap-ux/inquirer-common@0.13.3
    - @sap-ux/nodejs-utils@0.3.1

## 1.9.3

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- Updated dependencies [9752c40]
    - @sap-ux/ui5-config@0.31.1
    - @sap-ux/inquirer-common@0.13.2
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/fiori-generator-shared@0.15.3
    - @sap-ux/system-access@0.8.0

## 1.9.2

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- @sap-ux/axios-extension@1.26.0
- @sap-ux/fiori-generator-shared@0.15.2
- @sap-ux/inquirer-common@0.13.1
- @sap-ux/system-access@0.8.0

## 1.9.1

_Released: 2026-05-15T13:12:06Z_

### Patch Changes

- 2c76f8f: chore: upgrade @sap-devx/yeoman-ui-types 1.23.0 → 1.25.0
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
    - @sap-ux/fiori-generator-shared@0.15.1
    - @sap-ux/inquirer-common@0.13.0

## 1.9.0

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
    - @sap-ux/store@1.6.0
    - @sap-ux/system-access@0.8.0
    - @sap-ux/ui5-config@0.31.0

## 1.8.23

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.48

## 1.8.22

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
    - @sap-ux/store@1.5.14
    - @sap-ux/system-access@0.7.13
    - @sap-ux/ui5-config@0.30.5

## 1.8.21

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/axios-extension@1.25.36
    - @sap-ux/fiori-generator-shared@0.14.1
    - @sap-ux/system-access@0.7.12
    - @sap-ux/inquirer-common@0.11.46

## 1.8.20

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- Updated dependencies [9360ea5]
    - @sap-ux/fiori-generator-shared@0.14.0
    - @sap-ux/inquirer-common@0.11.45

## 1.8.19

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
    - @sap-ux/axios-extension@1.25.35
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/inquirer-common@0.11.44
    - @sap-ux/ui5-config@0.30.4
    - @sap-ux/fiori-generator-shared@0.13.105
    - @sap-ux/system-access@0.7.11
    - @sap-ux/nodejs-utils@0.2.22

## 1.8.18

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/system-access@0.7.10
    - @sap-ux/axios-extension@1.25.34
    - @sap-ux/fiori-generator-shared@0.13.104
    - @sap-ux/inquirer-common@0.11.43

## 1.8.17

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
- Updated dependencies [3945459]
    - @sap-ux/axios-extension@1.25.33
    - @sap-ux/fiori-generator-shared@0.13.103
    - @sap-ux/system-access@0.7.9
    - @sap-ux/inquirer-common@0.11.42

## 1.8.16

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.32
- @sap-ux/fiori-generator-shared@0.13.102
- @sap-ux/inquirer-common@0.11.41
- @sap-ux/system-access@0.7.8

## 1.8.15

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.32
- @sap-ux/fiori-generator-shared@0.13.101
- @sap-ux/inquirer-common@0.11.40
- @sap-ux/system-access@0.7.8

## 1.8.14

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.100
    - @sap-ux/system-access@0.7.8
    - @sap-ux/inquirer-common@0.11.39

## 1.8.13

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.38

## 1.8.12

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.99
- @sap-ux/inquirer-common@0.11.37

## 1.8.11

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/axios-extension@1.25.31
    - @sap-ux/fiori-generator-shared@0.13.98
    - @sap-ux/inquirer-common@0.11.36
    - @sap-ux/nodejs-utils@0.2.21
    - @sap-ux/system-access@0.7.7

## 1.8.10

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/axios-extension@1.25.30
    - @sap-ux/btp-utils@1.1.13
    - @sap-ux/inquirer-common@0.11.35
    - @sap-ux/ui5-config@0.30.3
    - @sap-ux/fiori-generator-shared@0.13.97
    - @sap-ux/system-access@0.7.6
    - @sap-ux/nodejs-utils@0.2.20

## 1.8.9

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
- Updated dependencies [f1e4481]
    - @sap-ux/axios-extension@1.25.29
    - @sap-ux/inquirer-common@0.11.34
    - @sap-ux/logger@0.8.5
    - @sap-ux/ui5-config@0.30.2
    - @sap-ux/fiori-generator-shared@0.13.96
    - @sap-ux/system-access@0.7.5
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/nodejs-utils@0.2.19
    - @sap-ux/store@1.5.13

## 1.8.8

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.28
- @sap-ux/fiori-generator-shared@0.13.95
- @sap-ux/inquirer-common@0.11.33
- @sap-ux/system-access@0.7.4

## 1.8.7

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(abap-deploy-config-inquirer): upgrade @sap-devx/yeoman-ui-types 1.22.0 → 1.23.0 (runtime dep); upgrade devDependencies (jest 30, i18next 25, @types/yeoman-generator 5.2.14)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/fiori-generator-shared@0.13.94
    - @sap-ux/inquirer-common@0.11.32
    - @sap-ux/logger@0.8.4
    - @sap-ux/store@1.5.12
    - @sap-ux/system-access@0.7.4
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/nodejs-utils@0.2.19
    - @sap-ux/ui5-config@0.30.1

## 1.8.6

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.93
- @sap-ux/inquirer-common@0.11.31

## 1.8.5

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/axios-extension@1.25.27
    - @sap-ux/fiori-generator-shared@0.13.92
    - @sap-ux/inquirer-common@0.11.30
    - @sap-ux/nodejs-utils@0.2.19
    - @sap-ux/system-access@0.7.3

## 1.8.4

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.26
- @sap-ux/fiori-generator-shared@0.13.91
- @sap-ux/inquirer-common@0.11.29
- @sap-ux/system-access@0.7.2

## 1.8.3

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(abap-deploy-config-inquirer): fix indentation in boolean expression (Prettier upgrade autofix)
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
    - @sap-ux/store@1.5.11
    - @sap-ux/ui5-config@0.30.1
    - @sap-ux/system-access@0.7.2

## 1.8.2

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.25
- @sap-ux/fiori-generator-shared@0.13.89
- @sap-ux/inquirer-common@0.11.27
- @sap-ux/system-access@0.7.1

## 1.8.1

_Released: 2026-03-23T18:25:40Z_

### Patch Changes

- Updated dependencies [c0e05ab]
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/fiori-generator-shared@0.13.88
    - @sap-ux/system-access@0.7.1

## 1.8.0

_Released: 2026-03-20T16:07:49Z_

### Minor Changes

- 25e5177: support full service url systems in the application generator and generated apps for preview and deployment

### Patch Changes

- Updated dependencies [25e5177]
    - @sap-ux/system-access@0.7.0
    - @sap-ux/ui5-config@0.30.0
    - @sap-ux/inquirer-common@0.11.26
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/fiori-generator-shared@0.13.88

## 1.7.23

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- Updated dependencies [ae6758f]
    - @sap-ux/fiori-generator-shared@0.13.87
    - @sap-ux/inquirer-common@0.11.25

## 1.7.22

_Released: 2026-03-17T07:55:04Z_

### Patch Changes

- Updated dependencies [a854433]
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/system-access@0.6.66

## 1.7.21

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/axios-extension@1.25.23
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/system-access@0.6.65
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/inquirer-common@0.11.24
    - @sap-ux/store@1.5.10
    - @sap-ux/nodejs-utils@0.2.17
    - @sap-ux/ui5-config@0.29.21

## 1.7.20

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.23

## 1.7.19

_Released: 2026-03-05T23:21:37Z_

### Patch Changes

- Updated dependencies [2d21925]
    - @sap-ux/axios-extension@1.25.22
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/system-access@0.6.64

## 1.7.18

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.21
- @sap-ux/fiori-generator-shared@0.13.85
- @sap-ux/inquirer-common@0.11.22
- @sap-ux/system-access@0.6.63

## 1.7.17

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- Updated dependencies [7c06ef0]
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/inquirer-common@0.11.21
    - @sap-ux/fiori-generator-shared@0.13.84
    - @sap-ux/ui5-config@0.29.21
    - @sap-ux/system-access@0.6.63

## 1.7.16

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.20

## 1.7.15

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
    - @sap-ux/store@1.5.9
    - @sap-ux/system-access@0.6.62
    - @sap-ux/ui5-config@0.29.20

## 1.7.14

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- Updated dependencies [2302698]
- Updated dependencies [96e9b9e]
    - @sap-ux/inquirer-common@0.11.18
    - @sap-ux/axios-extension@1.25.19
    - @sap-ux/fiori-generator-shared@0.13.82
    - @sap-ux/system-access@0.6.61

## 1.7.13

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- c09b843: (ADP) Add small refactoring to deployment validatiors and remove the redundant ui5 config hasBuilderKey() method.
- Updated dependencies [c09b843]
    - @sap-ux/ui5-config@0.29.20
    - @sap-ux/inquirer-common@0.11.17
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/fiori-generator-shared@0.13.82
    - @sap-ux/system-access@0.6.60

## 1.7.12

_Released: 2026-03-03T08:27:12Z_

### Patch Changes

- 4af92b5: add node: proto prefix to imports
- Updated dependencies [4af92b5]
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/system-access@0.6.60

## 1.7.11

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/axios-extension@1.25.17
    - @sap-ux/inquirer-common@0.11.16
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/system-access@0.6.59

## 1.7.10

_Released: 2026-02-27T14:38:29Z_

### Patch Changes

- 0e2d686: Improve package validation message for $TMP with lowercase warning

## 1.7.9

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/fiori-generator-shared@0.13.80
    - @sap-ux/inquirer-common@0.11.15
    - @sap-ux/store@1.5.8
    - @sap-ux/system-access@0.6.58
    - @sap-ux/ui5-config@0.29.19

## 1.7.8

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- Updated dependencies [c043712]
    - @sap-ux/axios-extension@1.25.16
    - @sap-ux/fiori-generator-shared@0.13.79
    - @sap-ux/system-access@0.6.57
    - @sap-ux/inquirer-common@0.11.14

## 1.7.7

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.15
- @sap-ux/fiori-generator-shared@0.13.78
- @sap-ux/inquirer-common@0.11.13
- @sap-ux/system-access@0.6.56

## 1.7.6

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- Updated dependencies [d92cd35]
    - @sap-ux/ui5-config@0.29.19
    - @sap-ux/inquirer-common@0.11.12
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/fiori-generator-shared@0.13.77
    - @sap-ux/system-access@0.6.56

## 1.7.5

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- Updated dependencies [ff634b0]
- Updated dependencies [d588c26]
    - @sap-ux/inquirer-common@0.11.11
    - @sap-ux/system-access@0.6.56
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/fiori-generator-shared@0.13.76

## 1.7.4

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/fiori-generator-shared@0.13.76
    - @sap-ux/inquirer-common@0.11.10
    - @sap-ux/store@1.5.7
    - @sap-ux/system-access@0.6.55
    - @sap-ux/ui5-config@0.29.18

## 1.7.3

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- Updated dependencies [c94cc8e]
- Updated dependencies [bb310dc]
    - @sap-ux/fiori-generator-shared@0.13.75
    - @sap-ux/inquirer-common@0.11.9
    - @sap-ux/nodejs-utils@0.2.16
    - @sap-ux/ui5-config@0.29.18
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/system-access@0.6.54

## 1.7.2

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/inquirer-common@0.11.8
    - @sap-ux/fiori-generator-shared@0.13.74
    - @sap-ux/system-access@0.6.54

## 1.7.1

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/axios-extension@1.25.13
    - @sap-ux/fiori-generator-shared@0.13.73
    - @sap-ux/inquirer-common@0.11.7
    - @sap-ux/nodejs-utils@0.2.15
    - @sap-ux/system-access@0.6.53

## 1.7.0

_Released: 2026-02-16T16:08:11Z_

### Minor Changes

- e7f58d7: (ADP) Introduce Private Cloud feature

### Patch Changes

- Updated dependencies [bda7356]
- Updated dependencies [e7f58d7]
    - @sap-ux/axios-extension@1.25.12
    - @sap-ux/ui5-config@0.29.17
    - @sap-ux/fiori-generator-shared@0.13.72
    - @sap-ux/system-access@0.6.52
    - @sap-ux/inquirer-common@0.11.6

## 1.6.99

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- Updated dependencies [9f94937]
    - @sap-ux/store@1.5.6
    - @sap-ux/fiori-generator-shared@0.13.71
    - @sap-ux/system-access@0.6.51
    - @sap-ux/ui5-config@0.29.16
    - @sap-ux/inquirer-common@0.11.5

## 1.6.98

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.11
- @sap-ux/fiori-generator-shared@0.13.70
- @sap-ux/inquirer-common@0.11.4
- @sap-ux/system-access@0.6.50

## 1.6.97

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.11
- @sap-ux/fiori-generator-shared@0.13.69
- @sap-ux/inquirer-common@0.11.3
- @sap-ux/system-access@0.6.50

## 1.6.96

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- 2fc459c: Upgrade axios
- Updated dependencies [2fc459c]
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/inquirer-common@0.11.2
    - @sap-ux/ui5-config@0.29.16
    - @sap-ux/btp-utils@1.1.8
    - @sap-ux/fiori-generator-shared@0.13.68
    - @sap-ux/system-access@0.6.50
    - @sap-ux/nodejs-utils@0.2.14

## 1.6.95

_Released: 2026-02-10T08:40:44Z_

### Patch Changes

- ede6ae8: extend validation pre check to transport choice prompt

## 1.6.94

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- Updated dependencies [1ad56d1]
    - @sap-ux/inquirer-common@0.11.1

## 1.6.93

_Released: 2026-02-09T11:21:43Z_

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/inquirer-common@0.11.0
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/fiori-generator-shared@0.13.67
    - @sap-ux/system-access@0.6.49

## 1.6.92

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.10
- @sap-ux/fiori-generator-shared@0.13.66
- @sap-ux/system-access@0.6.49
- @sap-ux/inquirer-common@0.10.26

## 1.6.91

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- Updated dependencies [38e215e]
    - @sap-ux/store@1.5.5
    - @sap-ux/fiori-generator-shared@0.13.65
    - @sap-ux/system-access@0.6.49
    - @sap-ux/ui5-config@0.29.15
    - @sap-ux/inquirer-common@0.10.25

## 1.6.90

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- Updated dependencies [83e3b70]
    - @sap-ux/store@1.5.4
    - @sap-ux/fiori-generator-shared@0.13.64
    - @sap-ux/system-access@0.6.48
    - @sap-ux/ui5-config@0.29.15
    - @sap-ux/inquirer-common@0.10.24

## 1.6.89

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/fiori-generator-shared@0.13.63
    - @sap-ux/inquirer-common@0.10.23
    - @sap-ux/nodejs-utils@0.2.13
    - @sap-ux/ui5-config@0.29.15
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/system-access@0.6.47

## 1.6.88

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- Updated dependencies [9f11dd2]
    - @sap-ux/inquirer-common@0.10.22
    - @sap-ux/system-access@0.6.47
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/fiori-generator-shared@0.13.62
    - @sap-ux/nodejs-utils@0.2.12

## 1.6.87

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/axios-extension@1.25.9
    - @sap-ux/fiori-generator-shared@0.13.61
    - @sap-ux/system-access@0.6.46
    - @sap-ux/inquirer-common@0.10.21

## 1.6.86

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/axios-extension@1.25.8
    - @sap-ux/inquirer-common@0.10.20
    - @sap-ux/logger@0.8.1
    - @sap-ux/ui5-config@0.29.14
    - @sap-ux/fiori-generator-shared@0.13.60
    - @sap-ux/system-access@0.6.45
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/nodejs-utils@0.2.11
    - @sap-ux/store@1.5.3

## 1.6.85

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.19
- @sap-ux/axios-extension@1.25.7
- @sap-ux/fiori-generator-shared@0.13.59
- @sap-ux/system-access@0.6.44

## 1.6.84

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- Updated dependencies [be6ea11]
    - @sap-ux/store@1.5.2
    - @sap-ux/fiori-generator-shared@0.13.58
    - @sap-ux/system-access@0.6.44
    - @sap-ux/ui5-config@0.29.13
    - @sap-ux/inquirer-common@0.10.18

## 1.6.83

_Released: 2026-01-26T09:14:13Z_

### Patch Changes

- Updated dependencies [0492325]
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/fiori-generator-shared@0.13.57
    - @sap-ux/system-access@0.6.43

## 1.6.82

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.57
- @sap-ux/inquirer-common@0.10.17

## 1.6.81

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- d11943d: fix(deps): update dependency i18next to v25.8.0
- Updated dependencies [d11943d]
    - @sap-ux/fiori-generator-shared@0.13.56
    - @sap-ux/inquirer-common@0.10.16

## 1.6.80

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- Updated dependencies [32f8644]
    - @sap-ux/store@1.5.1
    - @sap-ux/fiori-generator-shared@0.13.55
    - @sap-ux/system-access@0.6.42
    - @sap-ux/ui5-config@0.29.13
    - @sap-ux/inquirer-common@0.10.15

## 1.6.79

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.14

## 1.6.78

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- Updated dependencies [be67fc4]
    - @sap-ux/ui5-config@0.29.13
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.54
    - @sap-ux/system-access@0.6.41
    - @sap-ux/inquirer-common@0.10.13

## 1.6.77

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- Updated dependencies [c9fd939]
    - @sap-ux/store@1.5.0
    - @sap-ux/fiori-generator-shared@0.13.53
    - @sap-ux/system-access@0.6.41
    - @sap-ux/ui5-config@0.29.12
    - @sap-ux/inquirer-common@0.10.12

## 1.6.76

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.6
- @sap-ux/fiori-generator-shared@0.13.52
- @sap-ux/system-access@0.6.40
- @sap-ux/inquirer-common@0.10.11

## 1.6.75

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.6
- @sap-ux/fiori-generator-shared@0.13.51
- @sap-ux/system-access@0.6.40
- @sap-ux/inquirer-common@0.10.10

## 1.6.74

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- @sap-ux/axios-extension@1.25.6
- @sap-ux/fiori-generator-shared@0.13.50
- @sap-ux/system-access@0.6.40
- @sap-ux/inquirer-common@0.10.9

## 1.6.73

_Released: 2026-01-12T09:10:27Z_

### Patch Changes

- 234dc8b: add precheck for package validation based on answers

## 1.6.72

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/inquirer-common@0.10.8
    - @sap-ux/fiori-generator-shared@0.13.49
    - @sap-ux/system-access@0.6.40

## 1.6.71

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- Updated dependencies [2204ad3]
    - @sap-ux/axios-extension@1.25.5
    - @sap-ux/inquirer-common@0.10.7
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/system-access@0.6.39

## 1.6.70

_Released: 2026-01-07T16:03:58Z_

### Patch Changes

- Updated dependencies [4e0f204]
    - @sap-ux/axios-extension@1.25.4
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/system-access@0.6.38

## 1.6.69

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- Updated dependencies [6382440]
    - @sap-ux/inquirer-common@0.10.6

## 1.6.68

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- Updated dependencies [03598eb]
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/inquirer-common@0.10.5

## 1.6.67

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- Updated dependencies [62bb798]
    - @sap-ux/fiori-generator-shared@0.13.47
    - @sap-ux/inquirer-common@0.10.4

## 1.6.66

_Released: 2025-12-22T17:36:43Z_

### Patch Changes

- Updated dependencies [14a1bc2]
    - @sap-ux/axios-extension@1.25.3
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/system-access@0.6.37

## 1.6.65

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0
    - @sap-ux/axios-extension@1.25.2
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/inquirer-common@0.10.3
    - @sap-ux/nodejs-utils@0.2.11
    - @sap-ux/store@1.4.2
    - @sap-ux/system-access@0.6.36
    - @sap-ux/ui5-config@0.29.12

## 1.6.64

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/axios-extension@1.25.1
    - @sap-ux/inquirer-common@0.10.2
    - @sap-ux/system-access@0.6.35
    - @sap-ux/nodejs-utils@0.2.11
    - @sap-ux/ui5-config@0.29.12
    - @sap-ux/logger@0.7.3
    - @sap-ux/store@1.4.1
    - @sap-ux/fiori-generator-shared@0.13.45
    - @sap-ux/btp-utils@1.1.6

## 1.6.63

_Released: 2025-12-18T13:13:52Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.1

## 1.6.62

_Released: 2025-12-18T08:56:52Z_

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/axios-extension@1.25.0
    - @sap-ux/inquirer-common@0.10.0
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/system-access@0.6.34

## 1.6.61

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- Updated dependencies [ba58398]
    - @sap-ux/store@1.4.0
    - @sap-ux/system-access@0.6.33
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/ui5-config@0.29.11
    - @sap-ux/inquirer-common@0.9.17

## 1.6.60

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/fiori-generator-shared@0.13.43
    - @sap-ux/guided-answers-helper@0.4.2
    - @sap-ux/axios-extension@1.24.6
    - @sap-ux/inquirer-common@0.9.16
    - @sap-ux/system-access@0.6.32
    - @sap-ux/nodejs-utils@0.2.10
    - @sap-ux/ui5-config@0.29.11
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/logger@0.7.2
    - @sap-ux/store@1.3.5

## 1.6.59

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.5
- @sap-ux/fiori-generator-shared@0.13.42
- @sap-ux/system-access@0.6.31
- @sap-ux/inquirer-common@0.9.15

## 1.6.58

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.14

## 1.6.57

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.5
- @sap-ux/fiori-generator-shared@0.13.41
- @sap-ux/system-access@0.6.31
- @sap-ux/inquirer-common@0.9.13

## 1.6.56

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.5
- @sap-ux/fiori-generator-shared@0.13.40
- @sap-ux/system-access@0.6.31
- @sap-ux/inquirer-common@0.9.12

## 1.6.55

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues
- Updated dependencies [037a430]
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/system-access@0.6.31
    - @sap-ux/nodejs-utils@0.2.9
    - @sap-ux/store@1.3.4
    - @sap-ux/fiori-generator-shared@0.13.39
    - @sap-ux/inquirer-common@0.9.11
    - @sap-ux/ui5-config@0.29.10

## 1.6.54

_Released: 2025-12-08T11:51:00Z_

### Patch Changes

- Updated dependencies [f71a139]
    - @sap-ux/axios-extension@1.24.4
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/system-access@0.6.30

## 1.6.53

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- Updated dependencies [d202c17]
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/inquirer-common@0.9.10

## 1.6.52

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.3
- @sap-ux/fiori-generator-shared@0.13.37
- @sap-ux/system-access@0.6.29
- @sap-ux/inquirer-common@0.9.9

## 1.6.51

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.3
- @sap-ux/fiori-generator-shared@0.13.36
- @sap-ux/system-access@0.6.29
- @sap-ux/inquirer-common@0.9.8

## 1.6.50

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/ui5-config@0.29.10
    - @sap-ux/inquirer-common@0.9.7
    - @sap-ux/fiori-generator-shared@0.13.35
    - @sap-ux/system-access@0.6.29

## 1.6.49

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.6

## 1.6.48

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- Updated dependencies [597834f]
    - @sap-ux/inquirer-common@0.9.5

## 1.6.47

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- @sap-ux/axios-extension@1.24.2
- @sap-ux/fiori-generator-shared@0.13.34
- @sap-ux/system-access@0.6.28
- @sap-ux/inquirer-common@0.9.4

## 1.6.46

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.3

## 1.6.45

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.33
- @sap-ux/inquirer-common@0.9.2

## 1.6.44

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/fiori-generator-shared@0.13.32
    - @sap-ux/guided-answers-helper@0.4.1
    - @sap-ux/inquirer-common@0.9.1
    - @sap-ux/system-access@0.6.28
    - @sap-ux/nodejs-utils@0.2.8
    - @sap-ux/ui5-config@0.29.9
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/logger@0.7.1
    - @sap-ux/store@1.3.3
    - @sap-ux/axios-extension@1.24.2

## 1.6.43

_Released: 2025-11-03T10:50:00Z_

### Patch Changes

- Updated dependencies [4ddcff3]
    - @sap-ux/inquirer-common@0.9.0

## 1.6.42

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- Updated dependencies [cc65eec]
    - @sap-ux/store@1.3.2
    - @sap-ux/fiori-generator-shared@0.13.31
    - @sap-ux/system-access@0.6.27
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.10

## 1.6.41

_Released: 2025-10-30T10:09:21Z_

### Patch Changes

- Updated dependencies [3253294]
    - @sap-ux/axios-extension@1.24.1
    - @sap-ux/fiori-generator-shared@0.13.30
    - @sap-ux/system-access@0.6.26

## 1.6.40

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- Updated dependencies [ae8dbc6]
    - @sap-ux/store@1.3.1
    - @sap-ux/fiori-generator-shared@0.13.30
    - @sap-ux/system-access@0.6.25
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.9

## 1.6.39

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- Updated dependencies [36b0f19]
    - @sap-ux/store@1.3.0
    - @sap-ux/fiori-generator-shared@0.13.29
    - @sap-ux/system-access@0.6.24
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.8

## 1.6.38

_Released: 2025-10-28T13:36:39Z_

### Patch Changes

- Updated dependencies [cdeb18b]
    - @sap-ux/axios-extension@1.24.0
    - @sap-ux/fiori-generator-shared@0.13.28
    - @sap-ux/system-access@0.6.23

## 1.6.37

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- @sap-ux/axios-extension@1.23.1
- @sap-ux/fiori-generator-shared@0.13.28
- @sap-ux/system-access@0.6.22
- @sap-ux/inquirer-common@0.8.7

## 1.6.36

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- @sap-ux/axios-extension@1.23.1
- @sap-ux/inquirer-common@0.8.6
- @sap-ux/fiori-generator-shared@0.13.27
- @sap-ux/system-access@0.6.22

## 1.6.35

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- @sap-ux/axios-extension@1.23.0
- @sap-ux/fiori-generator-shared@0.13.27
- @sap-ux/system-access@0.6.21
- @sap-ux/inquirer-common@0.8.5

## 1.6.34

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- Updated dependencies [06bc541]
    - @sap-ux/inquirer-common@0.8.4

## 1.6.33

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- @sap-ux/axios-extension@1.23.0
- @sap-ux/fiori-generator-shared@0.13.26
- @sap-ux/system-access@0.6.21
- @sap-ux/inquirer-common@0.8.3

## 1.6.32

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- Updated dependencies [f8c596d]
    - @sap-ux/store@1.2.1
    - @sap-ux/fiori-generator-shared@0.13.25
    - @sap-ux/system-access@0.6.21
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.2

## 1.6.31

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- Updated dependencies [d4dabbd]
    - @sap-ux/fiori-generator-shared@0.13.24
    - @sap-ux/inquirer-common@0.8.1

## 1.6.30

_Released: 2025-10-15T16:45:46Z_

### Patch Changes

- Updated dependencies [4053369]
    - @sap-ux/inquirer-common@0.8.0

## 1.6.29

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- bacaf93: Connections to Abap cloud will always use re-entrance tickets instead of UAA/OAuth2
- Updated dependencies [bacaf93]
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/store@1.2.0
    - @sap-ux/fiori-generator-shared@0.13.23
    - @sap-ux/system-access@0.6.20
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.7.51

## 1.6.28

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.50

## 1.6.27

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- Updated dependencies [9e94382]
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/fiori-generator-shared@0.13.22
    - @sap-ux/system-access@0.6.19
    - @sap-ux/inquirer-common@0.7.49

## 1.6.26

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- Updated dependencies [b268021]
    - @sap-ux/nodejs-utils@0.2.7
    - @sap-ux/fiori-generator-shared@0.13.21
    - @sap-ux/inquirer-common@0.7.48

## 1.6.25

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- Updated dependencies [43a2446]
    - @sap-ux/fiori-generator-shared@0.13.20
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/inquirer-common@0.7.47
    - @sap-ux/system-access@0.6.19
    - @sap-ux/nodejs-utils@0.2.6
    - @sap-ux/ui5-config@0.29.7
    - @sap-ux/btp-utils@1.1.4
    - @sap-ux/store@1.1.5

## 1.6.24

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- Updated dependencies [d866995]
    - @sap-ux/ui5-config@0.29.6
    - @sap-ux/axios-extension@1.22.9
    - @sap-ux/fiori-generator-shared@0.13.19
    - @sap-ux/system-access@0.6.18
    - @sap-ux/inquirer-common@0.7.46

## 1.6.23

_Released: 2025-09-26T12:52:39Z_

### Patch Changes

- fe5fd09: Show asterisk for the Transport Request textbox.

## 1.6.22

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/axios-extension@1.22.9
    - @sap-ux/fiori-generator-shared@0.13.18
    - @sap-ux/inquirer-common@0.7.45
    - @sap-ux/nodejs-utils@0.2.5
    - @sap-ux/system-access@0.6.18

## 1.6.21

_Released: 2025-09-23T12:40:54Z_

### Patch Changes

- bfdbaca: fix: Deploy Config generator should not validate the package for OnPremise systems for ADP

## 1.6.20

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- 9872384: Upgrade axios module
- Updated dependencies [9872384]
    - @sap-ux/axios-extension@1.22.8
    - @sap-ux/inquirer-common@0.7.44
    - @sap-ux/ui5-config@0.29.5
    - @sap-ux/btp-utils@1.1.2
    - @sap-ux/fiori-generator-shared@0.13.17
    - @sap-ux/system-access@0.6.17
    - @sap-ux/nodejs-utils@0.2.4

## 1.6.19

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.7
- @sap-ux/fiori-generator-shared@0.13.16
- @sap-ux/system-access@0.6.16
- @sap-ux/inquirer-common@0.7.43

## 1.6.18

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.7
- @sap-ux/fiori-generator-shared@0.13.15
- @sap-ux/system-access@0.6.16
- @sap-ux/inquirer-common@0.7.42

## 1.6.17

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- Updated dependencies [8ccc4da]
    - @sap-ux/ui5-config@0.29.4
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/fiori-generator-shared@0.13.14
    - @sap-ux/system-access@0.6.16
    - @sap-ux/inquirer-common@0.7.41

## 1.6.16

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- Updated dependencies [3c094af]
    - @sap-ux/fiori-generator-shared@0.13.13
    - @sap-ux/inquirer-common@0.7.40

## 1.6.15

_Released: 2025-09-03T14:26:25Z_

### Patch Changes

- f46dd02: fix: Deploy Config generator does not allow package with CloudReady and OnPremise project types

## 1.6.14

_Released: 2025-09-03T13:57:15Z_

### Patch Changes

- 2aecea7: Adjust the deployment host info message.

## 1.6.13

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.7
- @sap-ux/inquirer-common@0.7.39
- @sap-ux/fiori-generator-shared@0.13.12
- @sap-ux/system-access@0.6.16

## 1.6.12

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- Updated dependencies [77c1459]
    - @sap-ux/store@1.1.4
    - @sap-ux/system-access@0.6.15
    - @sap-ux/ui5-config@0.29.3
    - @sap-ux/fiori-generator-shared@0.13.12
    - @sap-ux/inquirer-common@0.7.38

## 1.6.11

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- 4cfebaf: Update axios module
- Updated dependencies [4cfebaf]
    - @sap-ux/axios-extension@1.22.6
    - @sap-ux/inquirer-common@0.7.37
    - @sap-ux/ui5-config@0.29.3
    - @sap-ux/btp-utils@1.1.1
    - @sap-ux/fiori-generator-shared@0.13.11
    - @sap-ux/system-access@0.6.14
    - @sap-ux/nodejs-utils@0.2.3

## 1.6.10

_Released: 2025-08-25T12:19:51Z_

### Patch Changes

- 384bb40: fix: Deploy Config generator does not show cloud-specific prompts for ADP when login is required

## 1.6.9

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- Updated dependencies [c6a0062]
    - @sap-ux/store@1.1.3
    - @sap-ux/system-access@0.6.13
    - @sap-ux/ui5-config@0.29.2
    - @sap-ux/fiori-generator-shared@0.13.10
    - @sap-ux/inquirer-common@0.7.36

## 1.6.8

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- 178dbea: sanitize ignoreCertError (singular) configration option to ignoreCertErrors (plural)
- Updated dependencies [178dbea]
    - @sap-ux/ui5-config@0.29.2
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/fiori-generator-shared@0.13.9
    - @sap-ux/system-access@0.6.12
    - @sap-ux/inquirer-common@0.7.35

## 1.6.7

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.5
- @sap-ux/fiori-generator-shared@0.13.8
- @sap-ux/system-access@0.6.12
- @sap-ux/inquirer-common@0.7.34

## 1.6.6

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- Updated dependencies [b6ce4a2]
    - @sap-ux/guided-answers-helper@0.4.0
    - @sap-ux/inquirer-common@0.7.33

## 1.6.5

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.7
- @sap-ux/inquirer-common@0.7.32

## 1.6.4

_Released: 2025-08-01T13:45:39Z_

### Patch Changes

- Updated dependencies [9f10a60]
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/fiori-generator-shared@0.13.6
    - @sap-ux/system-access@0.6.12

## 1.6.3

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- Updated dependencies [43bc887]
    - @sap-ux/ui5-config@0.29.1
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/fiori-generator-shared@0.13.6
    - @sap-ux/system-access@0.6.11
    - @sap-ux/inquirer-common@0.7.31

## 1.6.2

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- Updated dependencies [9fa7f0b]
    - @sap-ux/inquirer-common@0.7.30

## 1.6.1

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.4
- @sap-ux/fiori-generator-shared@0.13.5
- @sap-ux/system-access@0.6.11
- @sap-ux/inquirer-common@0.7.29

## 1.6.0

_Released: 2025-07-30T11:42:24Z_

### Minor Changes

- 6e2c5aa: fix overwrite prompt conflict

## 1.5.2

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.4
- @sap-ux/fiori-generator-shared@0.13.4
- @sap-ux/system-access@0.6.11
- @sap-ux/inquirer-common@0.7.28

## 1.5.1

_Released: 2025-07-28T08:36:50Z_

### Patch Changes

- Updated dependencies [ffac61c]
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/system-access@0.6.11

## 1.5.0

_Released: 2025-07-24T09:25:40Z_

### Minor Changes

- 089b56f: updates extension types and extends prompt options in sub gens

## 1.4.38

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- Updated dependencies [ca44076]
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/inquirer-common@0.7.27

## 1.4.37

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.26

## 1.4.36

_Released: 2025-07-17T13:47:26Z_

### Patch Changes

- Updated dependencies [84a8d56]
    - @sap-ux/nodejs-utils@0.2.2

## 1.4.35

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- Updated dependencies [485ae8d]
    - @sap-ux/guided-answers-helper@0.3.1
    - @sap-ux/inquirer-common@0.7.25

## 1.4.34

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- Updated dependencies [d75db00]
    - @sap-ux/fiori-generator-shared@0.13.2
    - @sap-ux/inquirer-common@0.7.24

## 1.4.33

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.3
- @sap-ux/fiori-generator-shared@0.13.1
- @sap-ux/system-access@0.6.10
- @sap-ux/inquirer-common@0.7.23

## 1.4.32

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- Updated dependencies [58abe82]
    - @sap-ux/fiori-generator-shared@0.13.0
    - @sap-ux/inquirer-common@0.7.22

## 1.4.31

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/fiori-generator-shared@0.12.16
    - @sap-ux/inquirer-common@0.7.21
    - @sap-ux/store@1.1.2
    - @sap-ux/system-access@0.6.10
    - @sap-ux/ui5-config@0.29.0

## 1.4.30

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- Updated dependencies [c0fa1d1]
    - @sap-ux/ui5-config@0.29.0
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/fiori-generator-shared@0.12.15
    - @sap-ux/system-access@0.6.9
    - @sap-ux/inquirer-common@0.7.20

## 1.4.29

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.3
- @sap-ux/fiori-generator-shared@0.12.14
- @sap-ux/system-access@0.6.9
- @sap-ux/inquirer-common@0.7.19

## 1.4.28

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
    - @sap-ux/fiori-generator-shared@0.12.13
    - @sap-ux/inquirer-common@0.7.18

## 1.4.27

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- Updated dependencies [f75b89d]
    - @sap-ux/ui5-config@0.28.3
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/fiori-generator-shared@0.12.12
    - @sap-ux/system-access@0.6.9
    - @sap-ux/inquirer-common@0.7.17

## 1.4.26

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- Updated dependencies [77b3b22]
    - @sap-ux/store@1.1.1
    - @sap-ux/system-access@0.6.9
    - @sap-ux/ui5-config@0.28.2
    - @sap-ux/fiori-generator-shared@0.12.11
    - @sap-ux/inquirer-common@0.7.16

## 1.4.25

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- Updated dependencies [4fef16a]
    - @sap-ux/fiori-generator-shared@0.12.10
    - @sap-ux/inquirer-common@0.7.15

## 1.4.24

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- Updated dependencies [f9ea9e3]
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/system-access@0.6.8
    - @sap-ux/fiori-generator-shared@0.12.9
    - @sap-ux/inquirer-common@0.7.14

## 1.4.23

_Released: 2025-06-23T22:19:01Z_

### Patch Changes

- Updated dependencies [14214a3]
    - @sap-ux/axios-extension@1.22.2
    - @sap-ux/system-access@0.6.7

## 1.4.22

_Released: 2025-06-20T08:26:14Z_

### Patch Changes

- 5a88606: Remove warning messages, no longer applicable and GA link is too complex to follow

## 1.4.21

_Released: 2025-06-19T10:31:56Z_

### Patch Changes

- Updated dependencies [a9f1808]
    - @sap-ux/axios-extension@1.22.1
    - @sap-ux/system-access@0.6.6

## 1.4.20

_Released: 2025-06-19T04:44:24Z_

### Patch Changes

- Updated dependencies [aaf0c14]
    - @sap-ux/axios-extension@1.22.0
    - @sap-ux/system-access@0.6.5

## 1.4.19

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- Updated dependencies [163522f]
    - @sap-ux/fiori-generator-shared@0.12.8
    - @sap-ux/inquirer-common@0.7.13

## 1.4.18

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- Updated dependencies [20cc54f]
    - @sap-ux/inquirer-common@0.7.12

## 1.4.17

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.11

## 1.4.16

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- bf752f3: Adds more specific cert error messages with GA links.
- Updated dependencies [bf752f3]
    - @sap-ux/inquirer-common@0.7.10

## 1.4.15

_Released: 2025-06-11T12:23:45Z_

### Patch Changes

- Updated dependencies [b45093b]
    - @sap-ux/axios-extension@1.21.4
    - @sap-ux/system-access@0.6.4

## 1.4.14

_Released: 2025-06-10T17:08:16Z_

### Patch Changes

- Updated dependencies [4303f99]
    - @sap-ux/axios-extension@1.21.3
    - @sap-ux/system-access@0.6.3

## 1.4.13

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- Updated dependencies [4e6c22e]
    - @sap-ux/fiori-generator-shared@0.12.7
    - @sap-ux/inquirer-common@0.7.9

## 1.4.12

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- d6943aa: Adds GA link to deploy.
- Updated dependencies [d6943aa]
    - @sap-ux/inquirer-common@0.7.8
    - @sap-ux/nodejs-utils@0.2.1

## 1.4.11

_Released: 2025-06-05T16:14:06Z_

### Patch Changes

- 18c7e5d: Adds support for cert bypassing and cert error GA link generation

## 1.4.10

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- Updated dependencies [95a816d]
    - @sap-ux/fiori-generator-shared@0.12.6
    - @sap-ux/inquirer-common@0.7.7

## 1.4.9

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- 15ec5c4: adds support for adding deployment config via headless generator
- Updated dependencies [15ec5c4]
    - @sap-ux/fiori-generator-shared@0.12.5
    - @sap-ux/inquirer-common@0.7.6

## 1.4.8

_Released: 2025-06-04T10:59:54Z_

### Patch Changes

- Updated dependencies [61d4060]
    - @sap-ux/axios-extension@1.21.2
    - @sap-ux/system-access@0.6.2

## 1.4.7

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- Updated dependencies [91726b0]
    - @sap-ux/fiori-generator-shared@0.12.4
    - @sap-ux/inquirer-common@0.7.5

## 1.4.6

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- Updated dependencies [61ea5c0]
    - @sap-ux/ui5-config@0.28.2
    - @sap-ux/axios-extension@1.21.1
    - @sap-ux/fiori-generator-shared@0.12.3
    - @sap-ux/system-access@0.6.1
    - @sap-ux/inquirer-common@0.7.4

## 1.4.5

_Released: 2025-05-28T07:35:56Z_

### Patch Changes

- 4c6b7a1: add package default to fiori gen settings

## 1.4.4

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- Updated dependencies [ac55cca]
    - @sap-ux/fiori-generator-shared@0.12.2
    - @sap-ux/inquirer-common@0.7.3

## 1.4.3

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- Updated dependencies [b3fe5b8]
    - @sap-ux/inquirer-common@0.7.2

## 1.4.2

_Released: 2025-05-23T13:35:39Z_

### Patch Changes

- Updated dependencies [2224d63]
    - @sap-ux/axios-extension@1.21.1
    - @sap-ux/system-access@0.6.1

## 1.4.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- Updated dependencies [5e0020b]
- Updated dependencies [66b88e1]
    - @sap-ux/ui5-config@0.28.1
    - @sap-ux/inquirer-common@0.7.1
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/fiori-generator-shared@0.12.1
    - @sap-ux/system-access@0.6.0

## 1.4.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/fiori-generator-shared@0.12.0
    - @sap-ux/guided-answers-helper@0.3.0
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/inquirer-common@0.7.0
    - @sap-ux/system-access@0.6.0
    - @sap-ux/ui5-config@0.28.0
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/logger@0.7.0
    - @sap-ux/store@1.1.0

## 1.3.2

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- @sap-ux/axios-extension@1.20.3
- @sap-ux/inquirer-common@0.6.43
- @sap-ux/system-access@0.5.39

## 1.3.1

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- @sap-ux/axios-extension@1.20.2
- @sap-ux/fiori-generator-shared@0.11.3
- @sap-ux/system-access@0.5.38
- @sap-ux/inquirer-common@0.6.42

## 1.3.0

_Released: 2025-05-02T16:07:01Z_

### Minor Changes

- cb8ff79: Adds new option to provide custom descriptions for new transport requests

## 1.2.51

_Released: 2025-05-02T10:00:21Z_

### Patch Changes

- Updated dependencies [1a01c5e]
    - @sap-ux/axios-extension@1.20.2
    - @sap-ux/system-access@0.5.38

## 1.2.50

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.41

## 1.2.49

_Released: 2025-04-30T09:58:47Z_

### Patch Changes

- 39cf280: apply validation for package format and starting prefix with flag

## 1.2.48

_Released: 2025-04-30T08:50:36Z_

### Patch Changes

- Updated dependencies [a3a43b2]
    - @sap-ux/axios-extension@1.20.1
    - @sap-ux/system-access@0.5.37

## 1.2.47

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.40

## 1.2.46

_Released: 2025-04-28T08:38:04Z_

### Patch Changes

- 55e7ebd: Fixes re-authentication should not be required

## 1.2.45

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- Updated dependencies [7590bc3]
    - @sap-ux/ui5-config@0.27.2
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/fiori-generator-shared@0.11.2
    - @sap-ux/system-access@0.5.36
    - @sap-ux/inquirer-common@0.6.39

## 1.2.44

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- Updated dependencies [294bbe3]
    - @sap-ux/ui5-config@0.27.1
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/fiori-generator-shared@0.11.1
    - @sap-ux/system-access@0.5.36
    - @sap-ux/inquirer-common@0.6.38

## 1.2.43

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/fiori-generator-shared@0.11.0
    - @sap-ux/ui5-config@0.27.0
    - @sap-ux/inquirer-common@0.6.37
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/system-access@0.5.36

## 1.2.42

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- Updated dependencies [e5f4915]
    - @sap-ux/guided-answers-helper@0.2.2
    - @sap-ux/inquirer-common@0.6.36

## 1.2.41

_Released: 2025-04-15T14:18:17Z_

### Patch Changes

- Updated dependencies [28c6594]
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/system-access@0.5.36

## 1.2.40

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.10.2
- @sap-ux/inquirer-common@0.6.35

## 1.2.39

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3
    - @sap-ux/axios-extension@1.19.3
    - @sap-ux/fiori-generator-shared@0.10.1
    - @sap-ux/inquirer-common@0.6.34
    - @sap-ux/system-access@0.5.35

## 1.2.38

_Released: 2025-04-10T13:52:38Z_

### Patch Changes

- Updated dependencies [23e055a]
    - @sap-ux/fiori-generator-shared@0.10.0
    - @sap-ux/inquirer-common@0.6.33

## 1.2.37

_Released: 2025-04-04T14:37:20Z_

### Patch Changes

- 36518cc: check cloud systems are connected before making backend call

## 1.2.36

_Released: 2025-04-01T14:03:23Z_

### Patch Changes

- 5629071: make backend call for scp systems when initialising transport config

## 1.2.35

_Released: 2025-03-26T12:15:41Z_

### Patch Changes

- Updated dependencies [ced5edf]
    - @sap-ux/axios-extension@1.19.2
    - @sap-ux/inquirer-common@0.6.32
    - @sap-ux/system-access@0.5.34

## 1.2.34

_Released: 2025-03-20T14:57:37Z_

### Patch Changes

- 1bca2d8: Adapt Deploy Config Inquirer and Deploy Config Sub Generator to support ADP Projects

## 1.2.33

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- @sap-ux/axios-extension@1.19.1
- @sap-ux/fiori-generator-shared@0.9.11
- @sap-ux/system-access@0.5.33
- @sap-ux/inquirer-common@0.6.31

## 1.2.32

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- Updated dependencies [224494c]
    - @sap-ux/ui5-config@0.26.5
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/fiori-generator-shared@0.9.10
    - @sap-ux/system-access@0.5.33
    - @sap-ux/inquirer-common@0.6.30

## 1.2.31

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/btp-utils@1.0.2
    - @sap-ux/inquirer-common@0.6.29
    - @sap-ux/ui5-config@0.26.4
    - @sap-ux/system-access@0.5.33
    - @sap-ux/fiori-generator-shared@0.9.9

## 1.2.30

_Released: 2025-03-06T16:16:20Z_

### Patch Changes

- @sap-ux/axios-extension@1.19.0
- @sap-ux/fiori-generator-shared@0.9.8
- @sap-ux/system-access@0.5.32
- @sap-ux/inquirer-common@0.6.28

## 1.2.29

_Released: 2025-03-06T10:25:49Z_

### Patch Changes

- 19a19dd: add new main deploy gen module

## 1.2.28

_Released: 2025-03-05T11:16:53Z_

### Patch Changes

- @sap-ux/axios-extension@1.19.0
- @sap-ux/fiori-generator-shared@0.9.7
- @sap-ux/system-access@0.5.32
- @sap-ux/inquirer-common@0.6.27

## 1.2.27

_Released: 2025-03-05T09:14:02Z_

### Patch Changes

- Updated dependencies [5817923]
    - @sap-ux/ui5-config@0.26.3
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/fiori-generator-shared@0.9.6
    - @sap-ux/system-access@0.5.32
    - @sap-ux/inquirer-common@0.6.26

## 1.2.26

_Released: 2025-03-04T14:54:47Z_

### Patch Changes

- 2202356: cleanup package answer utility method

## 1.2.25

_Released: 2025-03-04T08:55:15Z_

### Patch Changes

- @sap-ux/axios-extension@1.19.0
- @sap-ux/fiori-generator-shared@0.9.5
- @sap-ux/system-access@0.5.32
- @sap-ux/inquirer-common@0.6.25

## 1.2.24

_Released: 2025-03-03T11:06:12Z_

### Patch Changes

- Updated dependencies [d47a1b1]
    - @sap-ux/fiori-generator-shared@0.9.4
    - @sap-ux/inquirer-common@0.6.24

## 1.2.23

_Released: 2025-03-03T08:50:39Z_

### Patch Changes

- Updated dependencies [aaa432a]
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/system-access@0.5.32

## 1.2.22

_Released: 2025-02-28T15:10:48Z_

### Patch Changes

- @sap-ux/axios-extension@1.18.6
- @sap-ux/fiori-generator-shared@0.9.3
- @sap-ux/system-access@0.5.31
- @sap-ux/inquirer-common@0.6.23

## 1.2.21

_Released: 2025-02-27T19:24:50Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.22

## 1.2.20

_Released: 2025-02-27T14:15:03Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.9.2
- @sap-ux/inquirer-common@0.6.21
- @sap-ux/axios-extension@1.18.6
- @sap-ux/system-access@0.5.31

## 1.2.19

_Released: 2025-02-27T08:22:17Z_

### Patch Changes

- @sap-ux/axios-extension@1.18.6
- @sap-ux/fiori-generator-shared@0.9.1
- @sap-ux/system-access@0.5.31
- @sap-ux/inquirer-common@0.6.20

## 1.2.18

_Released: 2025-02-24T09:17:17Z_

### Patch Changes

- Updated dependencies [fffc3a7]
    - @sap-ux/fiori-generator-shared@0.9.0
    - @sap-ux/inquirer-common@0.6.19

## 1.2.17

_Released: 2025-02-17T13:42:22Z_

### Patch Changes

- @sap-ux/axios-extension@1.18.6
- @sap-ux/fiori-generator-shared@0.8.1
- @sap-ux/system-access@0.5.31
- @sap-ux/inquirer-common@0.6.18

## 1.2.16

_Released: 2025-02-17T11:44:22Z_

### Patch Changes

- Updated dependencies [4fd3029]
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/system-access@0.5.31

## 1.2.15

_Released: 2025-02-13T17:39:11Z_

### Patch Changes

- Updated dependencies [fb4e328]
    - @sap-ux/fiori-generator-shared@0.8.0
    - @sap-ux/inquirer-common@0.6.17

## 1.2.14

_Released: 2025-02-13T10:58:34Z_

### Patch Changes

- @sap-ux/axios-extension@1.18.5
- @sap-ux/fiori-generator-shared@0.7.29
- @sap-ux/system-access@0.5.30
- @sap-ux/inquirer-common@0.6.16

## 1.2.13

_Released: 2025-02-07T19:58:32Z_

### Patch Changes

- Updated dependencies [ed8a9b9]
    - @sap-ux/ui5-config@0.26.2
    - @sap-ux/axios-extension@1.18.5
    - @sap-ux/fiori-generator-shared@0.7.28
    - @sap-ux/system-access@0.5.30
    - @sap-ux/inquirer-common@0.6.15

## 1.2.12

_Released: 2025-02-05T20:45:59Z_

### Patch Changes

- c08e1e3: Add option to hide createDuringDeploy list item in getTransportChoices

## 1.2.11

_Released: 2025-02-05T17:08:20Z_

### Patch Changes

- @sap-ux/axios-extension@1.18.5
- @sap-ux/fiori-generator-shared@0.7.27
- @sap-ux/system-access@0.5.30
- @sap-ux/inquirer-common@0.6.14

## 1.2.10

_Released: 2025-02-05T14:44:29Z_

### Patch Changes

- Updated dependencies [65f15d9]
    - @sap-ux/btp-utils@1.0.1
    - @sap-ux/axios-extension@1.18.5
    - @sap-ux/fiori-generator-shared@0.7.26
    - @sap-ux/inquirer-common@0.6.13
    - @sap-ux/system-access@0.5.30

## 1.2.9

_Released: 2025-02-04T15:39:07Z_

### Patch Changes

- @sap-ux/axios-extension@1.18.4
- @sap-ux/fiori-generator-shared@0.7.25
- @sap-ux/system-access@0.5.29
- @sap-ux/inquirer-common@0.6.12

## 1.2.8

_Released: 2025-02-04T14:25:43Z_

### Patch Changes

- Updated dependencies [9980073]
    - @sap-ux/btp-utils@1.0.0
    - @sap-ux/axios-extension@1.18.4
    - @sap-ux/fiori-generator-shared@0.7.24
    - @sap-ux/inquirer-common@0.6.11
    - @sap-ux/system-access@0.5.29

## 1.2.7

_Released: 2025-01-30T10:04:50Z_

### Patch Changes

- @sap-ux/axios-extension@1.18.3
- @sap-ux/fiori-generator-shared@0.7.23
- @sap-ux/system-access@0.5.28
- @sap-ux/inquirer-common@0.6.10

## 1.2.6

_Released: 2025-01-29T17:41:08Z_

### Patch Changes

- Updated dependencies [5e3a5f8]
    - @sap-ux/inquirer-common@0.6.9

## 1.2.5

_Released: 2025-01-29T13:31:31Z_

### Patch Changes

- Updated dependencies [df2d965]
    - @sap-ux/btp-utils@0.18.0
    - @sap-ux/axios-extension@1.18.3
    - @sap-ux/fiori-generator-shared@0.7.22
    - @sap-ux/inquirer-common@0.6.8
    - @sap-ux/system-access@0.5.28

## 1.2.4

_Released: 2025-01-28T10:44:06Z_

### Patch Changes

- Updated dependencies [e516306]
    - @sap-ux/axios-extension@1.18.2
    - @sap-ux/system-access@0.5.27

## 1.2.3

_Released: 2025-01-28T09:20:06Z_

### Patch Changes

- @sap-ux/axios-extension@1.18.1
- @sap-ux/fiori-generator-shared@0.7.21
- @sap-ux/system-access@0.5.26
- @sap-ux/inquirer-common@0.6.7

## 1.2.2

_Released: 2025-01-27T18:57:16Z_

### Patch Changes

- Updated dependencies [19aad96]
    - @sap-ux/ui5-config@0.26.1
    - @sap-ux/axios-extension@1.18.1
    - @sap-ux/fiori-generator-shared@0.7.20
    - @sap-ux/system-access@0.5.26
    - @sap-ux/inquirer-common@0.6.6

## 1.2.1

_Released: 2025-01-22T17:11:37Z_

### Patch Changes

- Updated dependencies [080bda2]
    - @sap-ux/guided-answers-helper@0.2.1
    - @sap-ux/inquirer-common@0.6.5

## 1.2.0

_Released: 2025-01-17T14:33:24Z_

### Minor Changes

- fc5916a: exposes getpackageprompts and gettransportrequest prompts

## 1.1.21

_Released: 2025-01-16T02:22:29Z_

### Patch Changes

- @sap-ux/axios-extension@1.18.1
- @sap-ux/fiori-generator-shared@0.7.19
- @sap-ux/system-access@0.5.26
- @sap-ux/inquirer-common@0.6.4

## 1.1.20

_Released: 2025-01-14T16:54:17Z_

### Patch Changes

- Updated dependencies [1559aee]
    - @sap-ux/axios-extension@1.18.1
    - @sap-ux/system-access@0.5.26

## 1.1.19

_Released: 2025-01-08T15:30:03Z_

### Patch Changes

- Updated dependencies [40ba546]
    - @sap-ux/inquirer-common@0.6.3

## 1.1.18

_Released: 2025-01-08T11:51:44Z_

### Patch Changes

- Updated dependencies [dac696a]
    - @sap-ux/guided-answers-helper@0.2.0
    - @sap-ux/inquirer-common@0.6.2

## 1.1.17

_Released: 2025-01-08T10:44:36Z_

### Patch Changes

- Updated dependencies [2e3c15e]
    - @sap-ux/axios-extension@1.18.0
    - @sap-ux/system-access@0.5.25

## 1.1.16

_Released: 2024-12-20T15:43:15Z_

### Patch Changes

- Updated dependencies [fe0878d]
    - @sap-ux/fiori-generator-shared@0.7.18
    - @sap-ux/inquirer-common@0.6.1

## 1.1.15

_Released: 2024-12-19T17:24:19Z_

### Patch Changes

- Updated dependencies [112d29a]
    - @sap-ux/inquirer-common@0.6.0

## 1.1.14

_Released: 2024-12-18T10:32:41Z_

### Patch Changes

- Updated dependencies [f8dda3b]
    - @sap-ux/inquirer-common@0.5.15

## 1.1.13

_Released: 2024-12-17T15:31:53Z_

### Patch Changes

- @sap-ux/axios-extension@1.17.8
- @sap-ux/fiori-generator-shared@0.7.17
- @sap-ux/system-access@0.5.24
- @sap-ux/inquirer-common@0.5.14

## 1.1.12

_Released: 2024-12-17T13:32:02Z_

### Patch Changes

- Updated dependencies [cb54b44]
    - @sap-ux/btp-utils@0.17.2
    - @sap-ux/axios-extension@1.17.8
    - @sap-ux/fiori-generator-shared@0.7.16
    - @sap-ux/inquirer-common@0.5.13
    - @sap-ux/system-access@0.5.24

## 1.1.11

_Released: 2024-12-10T16:04:29Z_

### Patch Changes

- Updated dependencies [3ebd767]
    - @sap-ux/store@1.0.0
    - @sap-ux/system-access@0.5.23
    - @sap-ux/ui5-config@0.26.0
    - @sap-ux/fiori-generator-shared@0.7.15
    - @sap-ux/inquirer-common@0.5.12

## 1.1.10

_Released: 2024-12-10T14:32:00Z_

### Patch Changes

- Updated dependencies [0c64478]
    - @sap-ux/inquirer-common@0.5.11

## 1.1.9

_Released: 2024-12-10T11:51:29Z_

### Patch Changes

- 1bb4d48: adds new module @sap-ux/abap-deploy-config-sub-generator
- Updated dependencies [1bb4d48]
    - @sap-ux/fiori-generator-shared@0.7.14
    - @sap-ux/inquirer-common@0.5.10

## 1.1.8

_Released: 2024-12-10T10:48:59Z_

### Patch Changes

- Updated dependencies [727fd86]
    - @sap-ux/axios-extension@1.17.7
    - @sap-ux/system-access@0.5.22

## 1.1.7

_Released: 2024-12-06T21:07:01Z_

### Patch Changes

- @sap-ux/axios-extension@1.17.6
- @sap-ux/fiori-generator-shared@0.7.13
- @sap-ux/system-access@0.5.21
- @sap-ux/inquirer-common@0.5.9

## 1.1.6

_Released: 2024-12-04T15:30:32Z_

### Patch Changes

- Updated dependencies [307706e]
    - @sap-ux/guided-answers-helper@0.1.1
    - @sap-ux/inquirer-common@0.5.8

## 1.1.5

_Released: 2024-12-04T12:27:41Z_

### Patch Changes

- Updated dependencies [2359524]
    - @sap-ux/inquirer-common@0.5.7
    - @sap-ux/btp-utils@0.17.1
    - @sap-ux/axios-extension@1.17.6
    - @sap-ux/fiori-generator-shared@0.7.12
    - @sap-ux/system-access@0.5.21

## 1.1.4

_Released: 2024-12-04T11:05:53Z_

### Patch Changes

- @sap-ux/axios-extension@1.17.5
- @sap-ux/inquirer-common@0.5.6
- @sap-ux/system-access@0.5.20

## 1.1.3

_Released: 2024-12-02T16:28:38Z_

### Patch Changes

- Updated dependencies [73475e5]
    - @sap-ux/ui5-config@0.26.0
    - @sap-ux/axios-extension@1.17.4
    - @sap-ux/fiori-generator-shared@0.7.11
    - @sap-ux/system-access@0.5.19
    - @sap-ux/inquirer-common@0.5.5

## 1.1.2

_Released: 2024-12-02T14:31:24Z_

### Patch Changes

- 72114a8: fix package autocomplete input type

## 1.1.1

_Released: 2024-11-29T13:58:32Z_

### Patch Changes

- dee9930: fix source system labelling

## 1.1.0

_Released: 2024-11-26T15:01:44Z_

### Minor Changes

- 849ef1e: updates options and conditions for prompts

## 1.0.26

_Released: 2024-11-21T17:43:11Z_

### Patch Changes

- aa0731f: ensure scp prompt is maintained

## 1.0.25

_Released: 2024-11-21T11:48:14Z_

### Patch Changes

- Updated dependencies [74dc5fe]
    - @sap-ux/inquirer-common@0.5.4

## 1.0.24

_Released: 2024-11-19T13:21:01Z_

### Patch Changes

- Updated dependencies [575ff89]
    - @sap-ux/fiori-generator-shared@0.7.10
    - @sap-ux/inquirer-common@0.5.3

## 1.0.23

_Released: 2024-11-18T22:28:16Z_

### Patch Changes

- a62ff25: adds new options for listing destinations api
- Updated dependencies [a62ff25]
    - @sap-ux/btp-utils@0.17.0
    - @sap-ux/axios-extension@1.17.4
    - @sap-ux/fiori-generator-shared@0.7.9
    - @sap-ux/inquirer-common@0.5.2
    - @sap-ux/system-access@0.5.19

## 1.0.22

_Released: 2024-11-18T20:38:37Z_

### Patch Changes

- Updated dependencies [1beac7e]
    - @sap-ux/ui5-config@0.25.2
    - @sap-ux/axios-extension@1.17.3
    - @sap-ux/fiori-generator-shared@0.7.8
    - @sap-ux/system-access@0.5.18
    - @sap-ux/inquirer-common@0.5.1

## 1.0.21

_Released: 2024-11-17T22:14:47Z_

### Patch Changes

- Updated dependencies [8237f83]
    - @sap-ux/axios-extension@1.17.3
    - @sap-ux/system-access@0.5.18

## 1.0.20

_Released: 2024-11-14T17:04:56Z_

### Patch Changes

- Updated dependencies [2886db3]
    - @sap-ux/inquirer-common@0.5.0
    - @sap-ux/fiori-generator-shared@0.7.7

## 1.0.19

_Released: 2024-11-11T17:55:13Z_

### Patch Changes

- Updated dependencies [3734fe8]
    - @sap-ux/guided-answers-helper@0.1.0
    - @sap-ux/btp-utils@0.16.0
    - @sap-ux/axios-extension@1.17.2
    - @sap-ux/fiori-generator-shared@0.7.6
    - @sap-ux/system-access@0.5.17

## 1.0.18

_Released: 2024-11-08T15:21:08Z_

### Patch Changes

- 7551316: Small text cleanups
- Updated dependencies [7551316]
    - @sap-ux/axios-extension@1.17.1
    - @sap-ux/system-access@0.5.16

## 1.0.17

_Released: 2024-11-08T08:58:34Z_

### Patch Changes

- @sap-ux/axios-extension@1.17.0
- @sap-ux/fiori-generator-shared@0.7.5
- @sap-ux/system-access@0.5.15

## 1.0.16

_Released: 2024-11-07T09:36:42Z_

### Patch Changes

- Updated dependencies [0120dda]
    - @sap-ux/axios-extension@1.17.0
    - @sap-ux/system-access@0.5.15

## 1.0.15

_Released: 2024-11-05T21:46:19Z_

### Patch Changes

- Updated dependencies [6275288]
    - @sap-ux/ui5-config@0.25.1
    - @sap-ux/axios-extension@1.16.7
    - @sap-ux/fiori-generator-shared@0.7.4
    - @sap-ux/system-access@0.5.14

## 1.0.14

_Released: 2024-11-05T13:50:29Z_

### Patch Changes

- Updated dependencies [5a68903]
    - @sap-ux/fiori-generator-shared@0.7.3
    - @sap-ux/axios-extension@1.16.7
    - @sap-ux/system-access@0.5.14

## 1.0.13

_Released: 2024-11-01T22:26:57Z_

### Patch Changes

- Updated dependencies [ff75382]
    - @sap-ux/store@0.9.3
    - @sap-ux/system-access@0.5.14
    - @sap-ux/ui5-config@0.25.0
    - @sap-ux/fiori-generator-shared@0.7.2

## 1.0.12

_Released: 2024-11-01T07:47:25Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.10

## 1.0.11

_Released: 2024-10-31T15:12:23Z_

### Patch Changes

- d69070a: Handle validator method not being invoked for confirm field

## 1.0.10

_Released: 2024-10-31T07:40:48Z_

### Patch Changes

- @sap-ux/axios-extension@1.16.7
- @sap-ux/fiori-generator-shared@0.7.1
- @sap-ux/system-access@0.5.13

## 1.0.9

_Released: 2024-10-30T13:01:12Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.9

## 1.0.8

_Released: 2024-10-25T17:49:03Z_

### Patch Changes

- Updated dependencies [231e713]
    - @sap-ux/fiori-generator-shared@0.7.0

## 1.0.7

_Released: 2024-10-24T14:04:35Z_

### Patch Changes

- Updated dependencies [02e4f29]
    - @sap-ux/inquirer-common@0.4.8

## 1.0.6

_Released: 2024-10-23T12:50:19Z_

### Patch Changes

- Updated dependencies [d29b1a3]
    - @sap-ux/inquirer-common@0.4.7

## 1.0.5

_Released: 2024-10-22T09:03:13Z_

### Patch Changes

- Updated dependencies [9bda640]
    - @sap-ux/axios-extension@1.16.7
    - @sap-ux/system-access@0.5.13

## 1.0.4

_Released: 2024-10-16T08:21:13Z_

### Patch Changes

- @sap-ux/axios-extension@1.16.6
- @sap-ux/fiori-generator-shared@0.6.4
- @sap-ux/system-access@0.5.12

## 1.0.3

_Released: 2024-10-14T21:48:37Z_

### Patch Changes

- @sap-ux/axios-extension@1.16.6
- @sap-ux/fiori-generator-shared@0.6.3
- @sap-ux/system-access@0.5.12

## 1.0.2

_Released: 2024-10-14T16:41:16Z_

### Patch Changes

- @sap-ux/axios-extension@1.16.6
- @sap-ux/fiori-generator-shared@0.6.2
- @sap-ux/system-access@0.5.12

## 1.0.1

_Released: 2024-10-14T13:46:17Z_

### Patch Changes

- 43988ca: bug fix

## 1.0.0

_Released: 2024-10-14T10:09:12Z_

### Major Changes

- b3b1082: update prompt options for abap deploy config inquirer

## 0.0.25

_Released: 2024-10-08T10:16:01Z_

### Patch Changes

- @sap-ux/axios-extension@1.16.6
- @sap-ux/fiori-generator-shared@0.6.1
- @sap-ux/system-access@0.5.12

## 0.0.24

_Released: 2024-10-04T19:18:33Z_

### Patch Changes

- Updated dependencies [d40af34]
    - @sap-ux/fiori-generator-shared@0.6.0

## 0.0.23

_Released: 2024-10-04T15:21:13Z_

### Patch Changes

- Updated dependencies [93f8a83]
    - @sap-ux/store@0.9.2
    - @sap-ux/system-access@0.5.12
    - @sap-ux/ui5-config@0.25.0

## 0.0.22

_Released: 2024-10-02T14:28:15Z_

### Patch Changes

- @sap-ux/axios-extension@1.16.6
- @sap-ux/fiori-generator-shared@0.5.1
- @sap-ux/system-access@0.5.11

## 0.0.21

_Released: 2024-09-25T15:31:22Z_

### Patch Changes

- Updated dependencies [04988f1]
    - @sap-ux/fiori-generator-shared@0.5.0

## 0.0.20

_Released: 2024-09-23T10:02:33Z_

### Patch Changes

- Updated dependencies [484195d]
    - @sap-ux/fiori-generator-shared@0.4.0
    - @sap-ux/ui5-config@0.25.0
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/system-access@0.5.11

## 0.0.19

_Released: 2024-09-18T18:06:57Z_

### Patch Changes

- 7b60a4c: update destination validator

## 0.0.18

_Released: 2024-09-18T14:01:49Z_

### Patch Changes

- @sap-ux/axios-extension@1.16.6
- @sap-ux/fiori-generator-shared@0.3.21
- @sap-ux/system-access@0.5.11

## 0.0.17

_Released: 2024-09-12T10:12:56Z_

### Patch Changes

- c538657: handle missing www-auth header

## 0.0.16

_Released: 2024-09-12T09:42:45Z_

### Patch Changes

- @sap-ux/axios-extension@1.16.6
- @sap-ux/fiori-generator-shared@0.3.20
- @sap-ux/system-access@0.5.11

## 0.0.15

_Released: 2024-09-11T10:59:39Z_

### Patch Changes

- Updated dependencies [aa72f3c]
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/system-access@0.5.11

## 0.0.14

_Released: 2024-09-11T08:45:49Z_

### Patch Changes

- 515900b: cleanup prompts and translation text

## 0.0.13

_Released: 2024-09-06T10:50:34Z_

### Patch Changes

- 8467c87: cleanup validation around autocomplete

## 0.0.12

_Released: 2024-09-04T10:06:31Z_

### Patch Changes

- 40ce4ca: remove inquirer package

## 0.0.11

_Released: 2024-09-03T19:06:21Z_

### Patch Changes

- @sap-ux/axios-extension@1.16.5
- @sap-ux/fiori-generator-shared@0.3.19
- @sap-ux/system-access@0.5.10

## 0.0.10

_Released: 2024-09-03T14:50:43Z_

### Patch Changes

- 7926d8c: Add missing dependencies

## 0.0.9

_Released: 2024-09-02T09:05:39Z_

### Patch Changes

- 99d7394: adds create command add deploy-config

## 0.0.8

_Released: 2024-08-30T06:05:30Z_

### Patch Changes

- @sap-ux/axios-extension@1.16.5
- @sap-ux/fiori-generator-shared@0.3.18
- @sap-ux/system-access@0.5.10

## 0.0.7

_Released: 2024-08-28T13:09:47Z_

### Patch Changes

- Updated dependencies [342e4be]
    - @sap-ux/guided-answers-helper@0.0.2

## 0.0.6

_Released: 2024-08-28T11:16:50Z_

### Patch Changes

- Updated dependencies [1a99abc]
    - @sap-ux/ui5-config@0.24.1
    - @sap-ux/axios-extension@1.16.5
    - @sap-ux/fiori-generator-shared@0.3.17
    - @sap-ux/system-access@0.5.10

## 0.0.5

_Released: 2024-08-27T16:26:50Z_

### Patch Changes

- fc58821: fix for local package verification

## 0.0.4

_Released: 2024-08-23T10:57:41Z_

### Patch Changes

- Updated dependencies [d3dafeb]
    - @sap-ux/btp-utils@0.15.2
    - @sap-ux/axios-extension@1.16.5
    - @sap-ux/fiori-generator-shared@0.3.16
    - @sap-ux/system-access@0.5.10

## 0.0.3

_Released: 2024-08-23T09:47:44Z_

### Patch Changes

- b158244: remove feature toggle usage

## 0.0.2

_Released: 2024-08-22T19:38:11Z_

### Patch Changes

- 3e1a83a: FEAT - Move Guided Help code into a new module @sap-ux/guided-answers-helper
- Updated dependencies [3e1a83a]
    - @sap-ux/fiori-generator-shared@0.3.15
    - @sap-ux/guided-answers-helper@0.0.1

## 0.0.1

_Released: 2024-09-03T14:50:43Z_

### Patch Changes

- 12504d5: adds new module @sap-ux/abap-deploy-config-inquirer
- Updated dependencies [12504d5]
    - @sap-ux/fiori-generator-shared@0.3.14
