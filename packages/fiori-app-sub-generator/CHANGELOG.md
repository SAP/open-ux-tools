# @sap-ux/fiori-app-sub-generator

## 1.5.29

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.126 → 3.1.127
- @sap-ux/fiori-freestyle-writer 3.0.166 → 3.0.167
- @sap-ux/fe-fpm-writer 1.7.1 → 1.7.1
- @sap-ux/odata-service-inquirer 3.4.2 → 3.4.2

## 1.5.28

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.10 → 2.0.11
- @sap-ux/fiori-generator-shared 1.4.12 → 1.4.13
- @sap-ux/odata-service-inquirer 3.4.1 → 3.4.2
- @sap-ux/telemetry 2.0.24 → 2.0.25
- @sap-ux/cap-config-writer 1.0.64 → 1.0.65
- @sap-ux/fiori-elements-writer 3.1.125 → 3.1.126
- @sap-ux/fiori-freestyle-writer 3.0.165 → 3.0.166
- @sap-ux/fe-fpm-writer 1.7.1 → 1.7.1
- @sap-ux/ui5-application-inquirer 1.1.2 → 1.1.3

## 1.5.27

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.124 → 3.1.125
- @sap-ux/fiori-freestyle-writer 3.0.164 → 3.0.165
- @sap-ux/fe-fpm-writer 1.7.1 → 1.7.1
- @sap-ux/odata-service-inquirer 3.4.1 → 3.4.1

## 1.5.26

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.35 → 1.0.36
- @sap-ux/odata-service-inquirer 3.4.0 → 3.4.1
- @sap-ux/ui5-application-inquirer 1.1.1 → 1.1.2
- @sap-ux/fiori-elements-writer 3.1.123 → 3.1.124
- @sap-ux/fiori-freestyle-writer 3.0.163 → 3.0.164

## 1.5.25

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.3.0 → 3.4.0
- @sap-ux/store 2.0.9 → 2.0.10
- @sap-ux/fiori-elements-writer 3.1.122 → 3.1.123
- @sap-ux/fiori-freestyle-writer 3.0.162 → 3.0.163
- @sap-ux/fiori-generator-shared 1.4.11 → 1.4.12
- @sap-ux/telemetry 2.0.23 → 2.0.24
- @sap-ux/launch-config 1.0.35 → 1.0.36
- @sap-ux/odata-service-writer 1.0.35 → 1.0.36
- @sap-ux/project-access 2.3.10 → 2.3.11
- @sap-ux/annotation-generator 1.0.42 → 1.0.43
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/cap-config-writer 1.0.63 → 1.0.64
- @sap-ux/fe-fpm-writer 1.7.0 → 1.7.1
- @sap-ux/project-input-validator 1.0.34 → 1.0.35
- @sap-ux/ui5-application-inquirer 1.1.0 → 1.1.1

## 1.5.24

### Patch Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.44 → 3.3.0
- @sap-ux/ui5-application-inquirer 1.0.67 → 1.1.0
- @sap-ux/fe-fpm-writer 1.6.1 → 1.7.0
- @sap-ux/fiori-elements-writer 3.1.121 → 3.1.122
- @sap-ux/fiori-freestyle-writer 3.0.161 → 3.0.162

## 1.5.23

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.120 → 3.1.121
- @sap-ux/fiori-freestyle-writer 3.0.160 → 3.0.161
- @sap-ux/fe-fpm-writer 1.6.1 → 1.6.1
- @sap-ux/odata-service-inquirer 3.2.44 → 3.2.44

## 1.5.22

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.22 → 2.0.23
- @sap-ux/fiori-generator-shared 1.4.10 → 1.4.11
- @sap-ux/odata-service-inquirer 3.2.43 → 3.2.44
- @sap-ux/cap-config-writer 1.0.62 → 1.0.63
- @sap-ux/fiori-elements-writer 3.1.119 → 3.1.120
- @sap-ux/fiori-freestyle-writer 3.0.159 → 3.0.160
- @sap-ux/ui5-application-inquirer 1.0.66 → 1.0.67

## 1.5.21

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/fiori-elements-writer 3.1.118 → 3.1.119
- @sap-ux/fiori-freestyle-writer 3.0.158 → 3.0.159
- @sap-ux/annotation-generator 1.0.41 → 1.0.42
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/cap-config-writer 1.0.61 → 1.0.62
- @sap-ux/fe-fpm-writer 1.6.0 → 1.6.1
- @sap-ux/fiori-generator-shared 1.4.9 → 1.4.10
- @sap-ux/launch-config 1.0.34 → 1.0.35
- @sap-ux/odata-service-inquirer 3.2.42 → 3.2.43
- @sap-ux/odata-service-writer 1.0.34 → 1.0.35
- @sap-ux/project-input-validator 1.0.33 → 1.0.34
- @sap-ux/telemetry 2.0.21 → 2.0.22
- @sap-ux/ui5-application-inquirer 1.0.65 → 1.0.66

## 1.5.20

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.117 → 3.1.118
- @sap-ux/fiori-freestyle-writer 3.0.157 → 3.0.158
- @sap-ux/odata-service-inquirer 3.2.42 → 3.2.42

## 1.5.19

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.5.5 → 1.6.0
- @sap-ux/fiori-elements-writer 3.1.116 → 3.1.117
- @sap-ux/odata-service-inquirer 3.2.42 → 3.2.42

## 1.5.18

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.2.0
- @sap-ux/fiori-generator-shared 1.4.8 → 1.4.9
- @sap-ux/odata-service-inquirer 3.2.41 → 3.2.42
- @sap-ux/odata-service-writer 1.0.34 → 1.0.34
- @sap-ux/cap-config-writer 1.0.60 → 1.0.61
- @sap-ux/fiori-elements-writer 3.1.115 → 3.1.116
- @sap-ux/fiori-freestyle-writer 3.0.156 → 3.0.157
- @sap-ux/ui5-application-inquirer 1.0.64 → 1.0.65

## 1.5.17

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/project-input-validator 1.0.32 → 1.0.33
- @sap-ux/fiori-elements-writer 3.1.114 → 3.1.115
- @sap-ux/fiori-freestyle-writer 3.0.155 → 3.0.156
- @sap-ux/launch-config 1.0.33 → 1.0.34
- @sap-ux/odata-service-writer 1.0.33 → 1.0.34
- @sap-ux/telemetry 2.0.20 → 2.0.21
- @sap-ux/annotation-generator 1.0.40 → 1.0.41
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/cap-config-writer 1.0.59 → 1.0.60
- @sap-ux/fe-fpm-writer 1.5.4 → 1.5.5
- @sap-ux/fiori-generator-shared 1.4.7 → 1.4.8
- @sap-ux/odata-service-inquirer 3.2.40 → 3.2.41
- @sap-ux/ui5-application-inquirer 1.0.63 → 1.0.64

## 1.5.16

### Patch Changes

#### Workspace Updates

- @sap-ux/annotation-generator 1.0.39 → 1.0.40
- @sap-ux/fe-fpm-writer 1.5.3 → 1.5.4
- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/fiori-elements-writer 3.1.113 → 3.1.114
- @sap-ux/fiori-freestyle-writer 3.0.154 → 3.0.155
- @sap-ux/odata-service-inquirer 3.2.39 → 3.2.40
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/cap-config-writer 1.0.58 → 1.0.59
- @sap-ux/fiori-generator-shared 1.4.6 → 1.4.7
- @sap-ux/launch-config 1.0.32 → 1.0.33
- @sap-ux/odata-service-writer 1.0.32 → 1.0.33
- @sap-ux/project-input-validator 1.0.31 → 1.0.32
- @sap-ux/telemetry 2.0.19 → 2.0.20
- @sap-ux/ui5-application-inquirer 1.0.62 → 1.0.63

## 1.5.15

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.11 → 2.1.12
- @sap-ux/odata-service-inquirer 3.2.38 → 3.2.39
- @sap-ux/project-input-validator 1.0.30 → 1.0.31
- @sap-ux/fiori-generator-shared 1.4.5 → 1.4.6
- @sap-ux/odata-service-writer 1.0.32 → 1.0.32
- @sap-ux/ui5-application-inquirer 1.0.61 → 1.0.62
- @sap-ux/cap-config-writer 1.0.57 → 1.0.58
- @sap-ux/fiori-elements-writer 3.1.112 → 3.1.113
- @sap-ux/fiori-freestyle-writer 3.0.153 → 3.0.154

## 1.5.14

### Patch Changes

#### Workspace Updates

- @sap-ux/cap-config-writer 1.0.56 → 1.0.57
- @sap-ux/fiori-elements-writer 3.1.111 → 3.1.112
- @sap-ux/fiori-freestyle-writer 3.0.152 → 3.0.153
- @sap-ux/odata-service-inquirer 3.2.38 → 3.2.38
- @sap-ux/ui5-application-inquirer 1.0.61 → 1.0.61

## 1.5.13

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.110 → 3.1.111
- @sap-ux/fiori-freestyle-writer 3.0.151 → 3.0.152
- @sap-ux/odata-service-inquirer 3.2.38 → 3.2.38

## 1.5.12

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/axios-extension 2.1.10 → 2.1.11
- @sap-ux/fiori-generator-shared 1.4.4 → 1.4.5
- @sap-ux/odata-service-inquirer 3.2.37 → 3.2.38
- @sap-ux/telemetry 2.0.18 → 2.0.19
- @sap-ux/odata-service-writer 1.0.32 → 1.0.32
- @sap-ux/cap-config-writer 1.0.55 → 1.0.56
- @sap-ux/fiori-elements-writer 3.1.109 → 3.1.110
- @sap-ux/fiori-freestyle-writer 3.0.150 → 3.0.151
- @sap-ux/ui5-application-inquirer 1.0.60 → 1.0.61

## 1.5.11

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.9 → 2.1.10
- @sap-ux/odata-service-inquirer 3.2.36 → 3.2.37
- @sap-ux/odata-service-writer 1.0.31 → 1.0.32
- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/fiori-generator-shared 1.4.3 → 1.4.4
- @sap-ux/fiori-elements-writer 3.1.108 → 3.1.109
- @sap-ux/fiori-freestyle-writer 3.0.149 → 3.0.150
- @sap-ux/annotation-generator 1.0.38 → 1.0.39
- @sap-ux/cap-config-writer 1.0.54 → 1.0.55
- @sap-ux/fe-fpm-writer 1.5.2 → 1.5.3
- @sap-ux/launch-config 1.0.31 → 1.0.32
- @sap-ux/project-input-validator 1.0.29 → 1.0.30
- @sap-ux/telemetry 2.0.17 → 2.0.18
- @sap-ux/ui5-application-inquirer 1.0.59 → 1.0.60

## 1.5.10

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.107 → 3.1.108
- @sap-ux/fiori-freestyle-writer 3.0.148 → 3.0.149
- @sap-ux/odata-service-inquirer 3.2.36 → 3.2.36

## 1.5.9

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.8 → 2.1.9
- @sap-ux/fiori-generator-shared 1.4.2 → 1.4.3
- @sap-ux/odata-service-inquirer 3.2.35 → 3.2.36
- @sap-ux/odata-service-writer 1.0.31 → 1.0.31
- @sap-ux/cap-config-writer 1.0.53 → 1.0.54
- @sap-ux/fiori-elements-writer 3.1.106 → 3.1.107
- @sap-ux/fiori-freestyle-writer 3.0.147 → 3.0.148
- @sap-ux/ui5-application-inquirer 1.0.58 → 1.0.59

## 1.5.8

### Patch Changes

#### Dependency Updates

- Upgrade @sap/service-provider-apis 2.13.2→2.13.4, @fluentui/react 8.125.8→8.125.10, @langchain/mcp-adapters 2.0.1→2.0.3, @modelcontextprotocol/sdk 1.32.1→1.32.2 [[4b49abf](https://github.com/SAP/open-ux-tools/commit/4b49abf8d3b80759fc6ecfdc1a65f999523b3b15)]

#### Workspace Updates

- @sap-ux/cap-config-writer 1.0.52 → 1.0.53
- @sap-ux/fe-fpm-writer 1.5.1 → 1.5.2
- @sap-ux/fiori-elements-writer 3.1.105 → 3.1.106
- @sap-ux/fiori-freestyle-writer 3.0.146 → 3.0.147
- @sap-ux/fiori-generator-shared 1.4.1 → 1.4.2
- @sap-ux/odata-service-writer 1.0.30 → 1.0.31
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/ui5-application-inquirer 1.0.57 → 1.0.58
- @sap-ux/ui5-info 1.0.8 → 1.0.9
- @sap-ux/telemetry 2.0.16 → 2.0.17
- @sap-ux/store 2.0.8 → 2.0.9
- @sap-ux/axios-extension 2.1.7 → 2.1.8
- @sap-ux/odata-service-inquirer 3.2.34 → 3.2.35
- @sap-ux/annotation-generator 1.0.37 → 1.0.38
- @sap-ux/launch-config 1.0.30 → 1.0.31
- @sap-ux/project-input-validator 1.0.28 → 1.0.29

## 1.5.7

### Patch Changes

#### Dependency Updates

- Upgrade uuid 11.1.1 → 14.0.3 [[0ade21d](https://github.com/SAP/open-ux-tools/commit/0ade21d80bbbe39fecb4681e4bd18cd3471a5264)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.6 → 2.1.7
- @sap-ux/fe-fpm-writer 1.5.0 → 1.5.1
- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.34
- @sap-ux/telemetry 2.0.15 → 2.0.16
- @sap-ux/ui5-info 1.0.7 → 1.0.8
- @sap-ux/fiori-generator-shared 1.4.0 → 1.4.1
- @sap-ux/odata-service-writer 1.0.29 → 1.0.30
- @sap-ux/fiori-elements-writer 3.1.104 → 3.1.105
- @sap-ux/fiori-freestyle-writer 3.0.145 → 3.0.146
- @sap-ux/annotation-generator 1.0.36 → 1.0.37
- @sap-ux/project-access 2.3.4 → 2.3.5
- @sap-ux/ui5-application-inquirer 1.0.56 → 1.0.57
- @sap-ux/launch-config 1.0.29 → 1.0.30
- @sap-ux/cap-config-writer 1.0.51 → 1.0.52
- @sap-ux/project-input-validator 1.0.27 → 1.0.28

## 1.5.6

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.5.0 → 1.5.0
- @sap-ux/fiori-elements-writer 3.1.103 → 3.1.104
- @sap-ux/fiori-freestyle-writer 3.0.144 → 3.0.145
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.33

## 1.5.5

### Patch Changes

#### Workspace Updates

- @sap-ux/launch-config 1.0.28 → 1.0.29

## 1.5.4

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.4.1 → 1.5.0
- @sap-ux/fiori-elements-writer 3.1.102 → 3.1.103
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.33

## 1.5.3

### Patch Changes

#### Release Date

2026-11-13

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.101 → 3.1.102
- @sap-ux/fiori-freestyle-writer 3.0.143 → 3.0.144
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.33

## 1.5.2

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.100 → 3.1.101
- @sap-ux/fiori-freestyle-writer 3.0.142 → 3.0.143
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.33

## 1.5.1

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.4.0 → 1.4.1
- @sap-ux/fiori-elements-writer 3.1.99 → 3.1.100
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.33
- @sap-ux/fiori-freestyle-writer 3.0.141 → 3.0.142

## 1.5.0

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.3.0 → 1.4.0
- @sap-ux/fiori-elements-writer 3.1.98 → 3.1.99
- @sap-ux/fiori-freestyle-writer 3.0.140 → 3.0.141
- @sap-ux/cap-config-writer 1.0.50 → 1.0.51
- @sap-ux/odata-service-inquirer 3.2.32 → 3.2.33
- @sap-ux/ui5-application-inquirer 1.0.55 → 1.0.56

## 1.4.2

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.97 → 3.1.98
- @sap-ux/fiori-freestyle-writer 3.0.139 → 3.0.140
- @sap-ux/odata-service-inquirer 3.2.32 → 3.2.32

## 1.4.1

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.96 → 3.1.97
- @sap-ux/fiori-freestyle-writer 3.0.138 → 3.0.139
- @sap-ux/odata-service-inquirer 3.2.32 → 3.2.32

## 1.4.0

### Minor Changes

#### Bug Fixes

- add `ApiHubType`, `ApiHubConfig`, `BaseProject` and `BaseService` to `@sap-ux/fiori-generator-shared` and use them in `@sap-ux/fiori-app-sub-generator` and `@sap-ux/fiori-migration-writer` instead of duplicated definitions. `ApiHubType` and `ApiHubConfig` are no longer exported from `@sap-ux/fiori-app-sub-generator`, and its unused `Credentials`, `PackageJson` and `Script` types are removed [[5e9c948](https://github.com/SAP/open-ux-tools/commit/5e9c94868b38d60d0643ea14e60f44f481138a80)]

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.27 → 1.3.0
- @sap-ux/cap-config-writer 1.0.49 → 1.0.50
- @sap-ux/fiori-elements-writer 3.1.95 → 3.1.96
- @sap-ux/fiori-freestyle-writer 3.0.137 → 3.0.138
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.32
- @sap-ux/ui5-application-inquirer 1.0.54 → 1.0.55
- @sap-ux/fe-fpm-writer 1.4.0 → 1.4.0

## 1.3.97

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.28 → 1.4.0
- @sap-ux/fiori-elements-writer 3.1.94 → 3.1.95
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.31

## 1.3.96

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.28 → 1.3.28
- @sap-ux/fiori-elements-writer 3.1.93 → 3.1.94
- @sap-ux/fiori-freestyle-writer 3.0.136 → 3.0.137
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.31

## 1.3.95

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.92 → 3.1.93
- @sap-ux/fiori-freestyle-writer 3.0.135 → 3.0.136
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.31

## 1.3.94

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.28 → 1.3.28
- @sap-ux/fiori-elements-writer 3.1.91 → 3.1.92
- @sap-ux/fiori-freestyle-writer 3.0.134 → 3.0.135
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.31

## 1.3.93

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.5 → 2.1.6
- @sap-ux/fiori-generator-shared 1.2.26 → 1.2.27
- @sap-ux/odata-service-inquirer 3.2.30 → 3.2.31
- @sap-ux/odata-service-writer 1.0.29 → 1.0.29
- @sap-ux/cap-config-writer 1.0.48 → 1.0.49
- @sap-ux/fiori-elements-writer 3.1.90 → 3.1.91
- @sap-ux/fiori-freestyle-writer 3.0.133 → 3.0.134
- @sap-ux/ui5-application-inquirer 1.0.53 → 1.0.54

## 1.3.92

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.14 → 2.0.15
- @sap-ux/fiori-elements-writer 3.1.89 → 3.1.90
- @sap-ux/fiori-freestyle-writer 3.0.132 → 3.0.133
- @sap-ux/fiori-generator-shared 1.2.25 → 1.2.26
- @sap-ux/odata-service-inquirer 3.2.29 → 3.2.30
- @sap-ux/cap-config-writer 1.0.47 → 1.0.48
- @sap-ux/ui5-application-inquirer 1.0.52 → 1.0.53
- @sap-ux/annotation-generator 1.0.35 → 1.0.36
- @sap-ux/fe-fpm-writer 1.3.27 → 1.3.28
- @sap-ux/project-access 2.3.3 → 2.3.4
- @sap-ux/axios-extension 2.1.5 → 2.1.5
- @sap-ux/launch-config 1.0.27 → 1.0.28
- @sap-ux/odata-service-writer 1.0.28 → 1.0.29
- @sap-ux/project-input-validator 1.0.26 → 1.0.27

## 1.3.91

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.88 → 3.1.89
- @sap-ux/fiori-freestyle-writer 3.0.131 → 3.0.132
- @sap-ux/odata-service-inquirer 3.2.29 → 3.2.29

## 1.3.90

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Dependency Updates

- Patch dependency updates (Oct 2026) — yaml 2.9.1, xpath 0.0.35, @xml-tools/ast 5.0.6, @xml-tools/parser 1.0.12, @sap-ux/annotation-converter 0.10.23, @sap-devx/feature-toggle-node 2.1.1, folder-hash 4.1.4, @fluentui/react 8.125.8 [[85d5e62](https://github.com/SAP/open-ux-tools/commit/85d5e62bcbc4f65601276277d028d340dc098eab)]

#### Workspace Updates

- @sap-ux/cap-config-writer 1.0.46 → 1.0.47
- @sap-ux/fe-fpm-writer 1.3.26 → 1.3.27
- @sap-ux/fiori-elements-writer 3.1.87 → 3.1.88
- @sap-ux/fiori-freestyle-writer 3.0.130 → 3.0.131
- @sap-ux/fiori-generator-shared 1.2.24 → 1.2.25
- @sap-ux/launch-config 1.0.26 → 1.0.27
- @sap-ux/odata-service-inquirer 3.2.28 → 3.2.29
- @sap-ux/odata-service-writer 1.0.27 → 1.0.28
- @sap-ux/project-input-validator 1.0.25 → 1.0.26
- @sap-ux/store 2.0.7 → 2.0.8
- @sap-ux/ui5-application-inquirer 1.0.51 → 1.0.52
- @sap-ux/axios-extension 2.1.4 → 2.1.5
- @sap-ux/telemetry 2.0.13 → 2.0.14
- @sap-ux/annotation-generator 1.0.34 → 1.0.35
- @sap-ux/project-access 2.3.2 → 2.3.3

## 1.3.89

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.86 → 3.1.87
- @sap-ux/fiori-freestyle-writer 3.0.129 → 3.0.130
- @sap-ux/odata-service-inquirer 3.2.28 → 3.2.28

## 1.3.88

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.3 → 2.1.4
- @sap-ux/odata-service-writer 1.0.26 → 1.0.27
- @sap-ux/odata-service-inquirer 3.2.27 → 3.2.28
- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/fiori-freestyle-writer 3.0.128 → 3.0.129
- @sap-ux/fiori-elements-writer 3.1.85 → 3.1.86
- @sap-ux/fiori-generator-shared 1.2.23 → 1.2.24
- @sap-ux/annotation-generator 1.0.33 → 1.0.34
- @sap-ux/cap-config-writer 1.0.45 → 1.0.46
- @sap-ux/fe-fpm-writer 1.3.25 → 1.3.26
- @sap-ux/launch-config 1.0.25 → 1.0.26
- @sap-ux/project-input-validator 1.0.24 → 1.0.25
- @sap-ux/telemetry 2.0.12 → 2.0.13
- @sap-ux/ui5-application-inquirer 1.0.50 → 1.0.51

## 1.3.87

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.84 → 3.1.85
- @sap-ux/fiori-freestyle-writer 3.0.127 → 3.0.128
- @sap-ux/odata-service-inquirer 3.2.27 → 3.2.27

## 1.3.86

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.2 → 2.1.3
- @sap-ux/fiori-generator-shared 1.2.22 → 1.2.23
- @sap-ux/odata-service-inquirer 3.2.26 → 3.2.27
- @sap-ux/telemetry 2.0.11 → 2.0.12
- @sap-ux/fiori-elements-writer 3.1.83 → 3.1.84
- @sap-ux/fiori-freestyle-writer 3.0.126 → 3.0.127
- @sap-ux/odata-service-writer 1.0.26 → 1.0.26
- @sap-ux/cap-config-writer 1.0.44 → 1.0.45
- @sap-ux/ui5-application-inquirer 1.0.49 → 1.0.50

## 1.3.85

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.82 → 3.1.83
- @sap-ux/fiori-freestyle-writer 3.0.125 → 3.0.126
- @sap-ux/fe-fpm-writer 1.3.25 → 1.3.25
- @sap-ux/odata-service-inquirer 3.2.26 → 3.2.26

## 1.3.84

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.81 → 3.1.82
- @sap-ux/fiori-freestyle-writer 3.0.124 → 3.0.125
- @sap-ux/odata-service-inquirer 3.2.26 → 3.2.26

## 1.3.83

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.1 → 2.1.2
- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/odata-service-inquirer 3.2.25 → 3.2.26
- @sap-ux/telemetry 2.0.10 → 2.0.11
- @sap-ux/ui5-info 1.0.6 → 1.0.7
- @sap-ux/fiori-generator-shared 1.2.21 → 1.2.22
- @sap-ux/launch-config 1.0.24 → 1.0.25
- @sap-ux/odata-service-writer 1.0.25 → 1.0.26
- @sap-ux/ui5-application-inquirer 1.0.48 → 1.0.49
- @sap-ux/fiori-elements-writer 3.1.80 → 3.1.81
- @sap-ux/fiori-freestyle-writer 3.0.123 → 3.0.124
- @sap-ux/project-access 2.3.0 → 2.3.1
- @sap-ux/annotation-generator 1.0.32 → 1.0.33
- @sap-ux/fe-fpm-writer 1.3.24 → 1.3.25
- @sap-ux/cap-config-writer 1.0.43 → 1.0.44
- @sap-ux/project-input-validator 1.0.23 → 1.0.24

## 1.3.82

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.1
- @sap-ux/fe-fpm-writer 1.3.23 → 1.3.24
- @sap-ux/fiori-tools-settings 1.1.0 → 1.1.1
- @sap-ux/fiori-generator-shared 1.2.20 → 1.2.21
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.25
- @sap-ux/odata-service-writer 1.0.25 → 1.0.25
- @sap-ux/fiori-elements-writer 3.1.79 → 3.1.80
- @sap-ux/cap-config-writer 1.0.42 → 1.0.43
- @sap-ux/fiori-freestyle-writer 3.0.122 → 3.0.123
- @sap-ux/ui5-application-inquirer 1.0.47 → 1.0.48

## 1.3.81

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.78 → 3.1.79
- @sap-ux/fiori-freestyle-writer 3.0.121 → 3.0.122
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.24

## 1.3.80

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.77 → 3.1.78
- @sap-ux/fiori-freestyle-writer 3.0.121 → 3.0.121
- @sap-ux/annotation-generator 1.0.31 → 1.0.32
- @sap-ux/fe-fpm-writer 1.3.22 → 1.3.23
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.24

## 1.3.79

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.76 → 3.1.77
- @sap-ux/fiori-freestyle-writer 3.0.120 → 3.0.121
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.24

## 1.3.78

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.75 → 3.1.76
- @sap-ux/fiori-freestyle-writer 3.0.119 → 3.0.120
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.24

## 1.3.77

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/fiori-elements-writer 3.1.74 → 3.1.75
- @sap-ux/fiori-freestyle-writer 3.0.118 → 3.0.119
- @sap-ux/annotation-generator 1.0.30 → 1.0.31
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/cap-config-writer 1.0.41 → 1.0.42
- @sap-ux/fe-fpm-writer 1.3.21 → 1.3.22
- @sap-ux/fiori-generator-shared 1.2.19 → 1.2.20
- @sap-ux/launch-config 1.0.23 → 1.0.24
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.24
- @sap-ux/odata-service-writer 1.0.24 → 1.0.25
- @sap-ux/project-input-validator 1.0.22 → 1.0.23
- @sap-ux/telemetry 2.0.9 → 2.0.10
- @sap-ux/ui5-application-inquirer 1.0.46 → 1.0.47

## 1.3.76

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.20 → 1.3.21
- @sap-ux/fiori-elements-writer 3.1.73 → 3.1.74
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.23

## 1.3.75

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.72 → 3.1.73
- @sap-ux/fiori-freestyle-writer 3.0.117 → 3.0.118
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.23

## 1.3.74

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.71 → 3.1.72
- @sap-ux/fiori-freestyle-writer 3.0.116 → 3.0.117
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.23

## 1.3.73

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.70 → 3.1.71
- @sap-ux/fiori-freestyle-writer 3.0.115 → 3.0.116
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.23

## 1.3.72

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.69 → 3.1.70
- @sap-ux/fiori-freestyle-writer 3.0.114 → 3.0.115
- @sap-ux/fe-fpm-writer 1.3.19 → 1.3.20
- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.23
- @sap-ux/annotation-generator 1.0.29 → 1.0.30
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/cap-config-writer 1.0.40 → 1.0.41
- @sap-ux/fiori-generator-shared 1.2.18 → 1.2.19
- @sap-ux/launch-config 1.0.22 → 1.0.23
- @sap-ux/odata-service-writer 1.0.23 → 1.0.24
- @sap-ux/project-input-validator 1.0.21 → 1.0.22
- @sap-ux/telemetry 2.0.8 → 2.0.9
- @sap-ux/ui5-application-inquirer 1.0.45 → 1.0.46

## 1.3.71

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.68 → 3.1.69
- @sap-ux/fiori-freestyle-writer 3.0.113 → 3.0.114
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.22

## 1.3.70

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.67 → 3.1.68
- @sap-ux/fiori-freestyle-writer 3.0.112 → 3.0.113
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.22

## 1.3.69

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.66 → 3.1.67
- @sap-ux/fiori-freestyle-writer 3.0.111 → 3.0.112
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.22

## 1.3.68

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.65 → 3.1.66
- @sap-ux/fiori-freestyle-writer 3.0.110 → 3.0.111
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.22

## 1.3.67

### Patch Changes

#### Release Date

2026-09-24

#### Bug Fixes

- Replace local validateViewName with shared implementation from @sap-ux/project-input-validator [[2bdadd6](https://github.com/SAP/open-ux-tools/commit/2bdadd61025d3b0c53888c652f07974d2b5dcfae)]

#### Release Date

2026-09-24

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.20 → 1.0.21
- @sap-ux/odata-service-inquirer 3.2.21 → 3.2.22
- @sap-ux/ui5-application-inquirer 1.0.44 → 1.0.45
- @sap-ux/fiori-elements-writer 3.1.64 → 3.1.65
- @sap-ux/fiori-freestyle-writer 3.0.109 → 3.0.110

## 1.3.66

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.63 → 3.1.64
- @sap-ux/fiori-freestyle-writer 3.0.108 → 3.0.109
- @sap-ux/odata-service-inquirer 3.2.21 → 3.2.21

## 1.3.65

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.62 → 3.1.63
- @sap-ux/fiori-freestyle-writer 3.0.107 → 3.0.108
- @sap-ux/odata-service-inquirer 3.2.21 → 3.2.21

## 1.3.64

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.61 → 3.1.62
- @sap-ux/fiori-freestyle-writer 3.0.106 → 3.0.107
- @sap-ux/annotation-generator 1.0.28 → 1.0.29
- @sap-ux/fe-fpm-writer 1.3.18 → 1.3.19
- @sap-ux/odata-service-inquirer 3.2.20 → 3.2.21
- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/cap-config-writer 1.0.39 → 1.0.40
- @sap-ux/fiori-generator-shared 1.2.17 → 1.2.18
- @sap-ux/launch-config 1.0.21 → 1.0.22
- @sap-ux/odata-service-writer 1.0.22 → 1.0.23
- @sap-ux/telemetry 2.0.7 → 2.0.8
- @sap-ux/ui5-application-inquirer 1.0.43 → 1.0.44

## 1.3.63

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.6 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.16 → 1.2.17
- @sap-ux/odata-service-inquirer 3.2.19 → 3.2.20
- @sap-ux/cap-config-writer 1.0.38 → 1.0.39
- @sap-ux/fiori-elements-writer 3.1.60 → 3.1.61
- @sap-ux/fiori-freestyle-writer 3.0.105 → 3.0.106
- @sap-ux/ui5-application-inquirer 1.0.42 → 1.0.43

## 1.3.62

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.59 → 3.1.60
- @sap-ux/fiori-freestyle-writer 3.0.104 → 3.0.105
- @sap-ux/odata-service-inquirer 3.2.19 → 3.2.19

## 1.3.61

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.18 → 3.2.19
- @sap-ux/ui5-application-inquirer 1.0.41 → 1.0.42
- @sap-ux/fiori-elements-writer 3.1.58 → 3.1.59
- @sap-ux/fiori-freestyle-writer 3.0.103 → 3.0.104

## 1.3.60

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.57 → 3.1.58
- @sap-ux/fiori-freestyle-writer 3.0.102 → 3.0.103
- @sap-ux/odata-service-inquirer 3.2.18 → 3.2.18

## 1.3.59

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.10 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.15 → 1.2.16
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.18
- @sap-ux/odata-service-writer 1.0.22 → 1.0.22
- @sap-ux/cap-config-writer 1.0.37 → 1.0.38
- @sap-ux/fiori-elements-writer 3.1.56 → 3.1.57
- @sap-ux/fiori-freestyle-writer 3.0.101 → 3.0.102
- @sap-ux/ui5-application-inquirer 1.0.40 → 1.0.41

## 1.3.58

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.55 → 3.1.56
- @sap-ux/fiori-freestyle-writer 3.0.100 → 3.0.101
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.3.57

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.54 → 3.1.55
- @sap-ux/fiori-freestyle-writer 3.0.99 → 3.0.100
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.3.56

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.53 → 3.1.54
- @sap-ux/fiori-freestyle-writer 3.0.98 → 3.0.99
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.3.55

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.52 → 3.1.53
- @sap-ux/fiori-freestyle-writer 3.0.97 → 3.0.98
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.3.54

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.51 → 3.1.52
- @sap-ux/fiori-freestyle-writer 3.0.96 → 3.0.97
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.3.53

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.50 → 3.1.51
- @sap-ux/fiori-freestyle-writer 3.0.95 → 3.0.96
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.3.52

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/fiori-elements-writer 3.1.49 → 3.1.50
- @sap-ux/fiori-freestyle-writer 3.0.94 → 3.0.95
- @sap-ux/annotation-generator 1.0.27 → 1.0.28
- @sap-ux/axios-extension 2.0.10 → 2.0.10
- @sap-ux/cap-config-writer 1.0.36 → 1.0.37
- @sap-ux/fe-fpm-writer 1.3.17 → 1.3.18
- @sap-ux/fiori-generator-shared 1.2.14 → 1.2.15
- @sap-ux/launch-config 1.0.20 → 1.0.21
- @sap-ux/odata-service-inquirer 3.2.16 → 3.2.17
- @sap-ux/odata-service-writer 1.0.21 → 1.0.22
- @sap-ux/telemetry 2.0.5 → 2.0.6
- @sap-ux/ui5-application-inquirer 1.0.39 → 1.0.40

## 1.3.51

### Patch Changes

#### Release Date

2026-09-10

#### Bug Fixes

- thread authenticationType into connectedSystem backendSystem in service defaults [[41e9341](https://github.com/SAP/open-ux-tools/commit/41e934192805ce9fc954bc34b42f9085b3ea2b36)]

#### Workspace Updates

- @sap-ux/axios-extension 2.0.9 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.13 → 1.2.14
- @sap-ux/odata-service-inquirer 3.2.15 → 3.2.16
- @sap-ux/odata-service-writer 1.0.21 → 1.0.21
- @sap-ux/cap-config-writer 1.0.35 → 1.0.36
- @sap-ux/fiori-elements-writer 3.1.48 → 3.1.49
- @sap-ux/fiori-freestyle-writer 3.0.93 → 3.0.94
- @sap-ux/ui5-application-inquirer 1.0.38 → 1.0.39

## 1.3.50

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.47 → 3.1.48
- @sap-ux/fiori-freestyle-writer 3.0.92 → 3.0.93
- @sap-ux/fe-fpm-writer 1.3.17 → 1.3.17
- @sap-ux/odata-service-inquirer 3.2.15 → 3.2.15

## 1.3.49

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.46 → 3.1.47
- @sap-ux/fiori-freestyle-writer 3.0.91 → 3.0.92
- @sap-ux/odata-service-inquirer 3.2.15 → 3.2.15

## 1.3.48

### Patch Changes

#### Bug Fixes

- Replace this.env.error() with throw to support newer Yeoman versions that no longer expose env.error [[6d6f4bf](https://github.com/SAP/open-ux-tools/commit/6d6f4bfc44585b778911a9ea69ae641a445d338c)]

## 1.3.47

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.45 → 3.1.46
- @sap-ux/fiori-freestyle-writer 3.0.90 → 3.0.91
- @sap-ux/odata-service-inquirer 3.2.14 → 3.2.15
- @sap-ux/telemetry 2.0.4 → 2.0.5
- @sap-ux/fiori-generator-shared 1.2.12 → 1.2.13
- @sap-ux/cap-config-writer 1.0.34 → 1.0.35
- @sap-ux/ui5-application-inquirer 1.0.37 → 1.0.38

## 1.3.46

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-tools-settings 1.0.1 → 1.1.0

## 1.3.45

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.44 → 3.1.45
- @sap-ux/fiori-freestyle-writer 3.0.89 → 3.0.90
- @sap-ux/odata-service-inquirer 3.2.14 → 3.2.14

## 1.3.44

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 2.0.3 → 2.0.4
- @sap-ux/fiori-generator-shared 1.2.11 → 1.2.12
- @sap-ux/odata-service-inquirer 3.2.13 → 3.2.14
- @sap-ux/cap-config-writer 1.0.33 → 1.0.34
- @sap-ux/fiori-elements-writer 3.1.43 → 3.1.44
- @sap-ux/fiori-freestyle-writer 3.0.88 → 3.0.89
- @sap-ux/ui5-application-inquirer 1.0.36 → 1.0.37

## 1.3.43

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.6 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.10 → 1.2.11
- @sap-ux/odata-service-inquirer 3.2.12 → 3.2.13
- @sap-ux/telemetry 2.0.2 → 2.0.3
- @sap-ux/fe-fpm-writer 1.3.16 → 1.3.17
- @sap-ux/fiori-elements-writer 3.1.42 → 3.1.43
- @sap-ux/fiori-freestyle-writer 3.0.87 → 3.0.88
- @sap-ux/annotation-generator 1.0.26 → 1.0.27
- @sap-ux/cap-config-writer 1.0.32 → 1.0.33
- @sap-ux/ui5-application-inquirer 1.0.35 → 1.0.36

## 1.3.42

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.41 → 3.1.42
- @sap-ux/fiori-freestyle-writer 3.0.86 → 3.0.87
- @sap-ux/launch-config 1.0.19 → 1.0.20
- @sap-ux/odata-service-writer 1.0.20 → 1.0.21
- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/telemetry 2.0.1 → 2.0.2
- @sap-ux/odata-service-inquirer 3.2.11 → 3.2.12
- @sap-ux/annotation-generator 1.0.25 → 1.0.26
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/cap-config-writer 1.0.31 → 1.0.32
- @sap-ux/fe-fpm-writer 1.3.15 → 1.3.16
- @sap-ux/fiori-generator-shared 1.2.9 → 1.2.10
- @sap-ux/ui5-application-inquirer 1.0.34 → 1.0.35

## 1.3.41

### Patch Changes

#### Release Date

2026-08-25

#### Dependency Updates

- Upgrade @sap/service-provider-apis 2.10.4 → 2.13.2 [[ed4f7bc](https://github.com/SAP/open-ux-tools/commit/ed4f7bc7b4d118d43280295e50e4f0c077ef0afb)]

#### Release Date

2026-08-25

#### Workspace Updates

- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/fiori-elements-writer 3.1.40 → 3.1.41
- @sap-ux/fiori-freestyle-writer 3.0.85 → 3.0.86
- @sap-ux/launch-config 1.0.18 → 1.0.19
- @sap-ux/odata-service-writer 1.0.19 → 1.0.20
- @sap-ux/telemetry 2.0.0 → 2.0.1
- @sap-ux/annotation-generator 1.0.24 → 1.0.25
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/cap-config-writer 1.0.30 → 1.0.31
- @sap-ux/fe-fpm-writer 1.3.14 → 1.3.15
- @sap-ux/fiori-generator-shared 1.2.8 → 1.2.9
- @sap-ux/odata-service-inquirer 3.2.10 → 3.2.11
- @sap-ux/ui5-application-inquirer 1.0.33 → 1.0.34

## 1.3.40

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.39 → 3.1.40
- @sap-ux/fiori-freestyle-writer 3.0.84 → 3.0.85
- @sap-ux/odata-service-inquirer 3.2.10 → 3.2.10

## 1.3.39

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.25 → 2.0.0
- @sap-ux/fiori-generator-shared 1.2.7 → 1.2.8
- @sap-ux/odata-service-inquirer 3.2.9 → 3.2.10
- @sap-ux/cap-config-writer 1.0.29 → 1.0.30
- @sap-ux/fiori-elements-writer 3.1.38 → 3.1.39
- @sap-ux/fiori-freestyle-writer 3.0.83 → 3.0.84
- @sap-ux/ui5-application-inquirer 1.0.32 → 1.0.33

## 1.3.38

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.37 → 3.1.38
- @sap-ux/fiori-freestyle-writer 3.0.82 → 3.0.83
- @sap-ux/odata-service-inquirer 3.2.9 → 3.2.9

## 1.3.37

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.36 → 3.1.37
- @sap-ux/fiori-freestyle-writer 3.0.81 → 3.0.82
- @sap-ux/odata-service-inquirer 3.2.9 → 3.2.9

## 1.3.36

### Patch Changes

#### Dependency Updates

- update dependencies [open-ux-odata] [[c0a9e6b](https://github.com/SAP/open-ux-tools/commit/c0a9e6b6f81bf1e24a2712e25dde08d72bd12604)]

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.9
- @sap-ux/annotation-generator 1.0.23 → 1.0.24
- @sap-ux/odata-service-writer 1.0.18 → 1.0.19
- @sap-ux/axios-extension 2.0.8 → 2.0.9
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/fe-fpm-writer 1.3.13 → 1.3.14
- @sap-ux/fiori-elements-writer 3.1.35 → 3.1.36
- @sap-ux/fiori-freestyle-writer 3.0.80 → 3.0.81
- @sap-ux/fiori-generator-shared 1.2.6 → 1.2.7
- @sap-ux/ui5-application-inquirer 1.0.31 → 1.0.32
- @sap-ux/cap-config-writer 1.0.28 → 1.0.29
- @sap-ux/launch-config 1.0.17 → 1.0.18
- @sap-ux/telemetry 1.0.24 → 1.0.25

## 1.3.35

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.34 → 3.1.35
- @sap-ux/fiori-freestyle-writer 3.0.79 → 3.0.80
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.3.34

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.33 → 3.1.34
- @sap-ux/fiori-freestyle-writer 3.0.78 → 3.0.79
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.3.33

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.32 → 3.1.33
- @sap-ux/fiori-freestyle-writer 3.0.77 → 3.0.78
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.3.32

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.31 → 3.1.32
- @sap-ux/fiori-freestyle-writer 3.0.76 → 3.0.77
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.3.31

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.30 → 3.1.31
- @sap-ux/fiori-freestyle-writer 3.0.75 → 3.0.76
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.3.30

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.29 → 3.1.30
- @sap-ux/fiori-freestyle-writer 3.0.74 → 3.0.75
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.3.29

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.28 → 3.1.29
- @sap-ux/fiori-freestyle-writer 3.0.73 → 3.0.74
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.3.28

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.17 → 1.0.18
- @sap-ux/fiori-elements-writer 3.1.27 → 3.1.28
- @sap-ux/fiori-freestyle-writer 3.0.72 → 3.0.73
- @sap-ux/odata-service-inquirer 3.2.7 → 3.2.8
- @sap-ux/ui5-application-inquirer 1.0.30 → 1.0.31

## 1.3.27

### Patch Changes

#### Release Date

2026-08-07

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.7
- @sap-ux/ui5-application-inquirer 1.0.29 → 1.0.30
- @sap-ux/fiori-elements-writer 3.1.26 → 3.1.27
- @sap-ux/fiori-freestyle-writer 3.0.71 → 3.0.72

## 1.3.26

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.25 → 3.1.26
- @sap-ux/fiori-freestyle-writer 3.0.70 → 3.0.71
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.3.25

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.24 → 3.1.25
- @sap-ux/fiori-freestyle-writer 3.0.69 → 3.0.70
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.3.24

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.23 → 3.1.24
- @sap-ux/fiori-freestyle-writer 3.0.68 → 3.0.69
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.3.23

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.22 → 3.1.23
- @sap-ux/fiori-freestyle-writer 3.0.67 → 3.0.68
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.3.22

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.12 → 1.3.13
- @sap-ux/fiori-elements-writer 3.1.21 → 3.1.22
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.3.21

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.20 → 3.1.21
- @sap-ux/fiori-freestyle-writer 3.0.67 → 3.0.67
- @sap-ux/annotation-generator 1.0.22 → 1.0.23
- @sap-ux/fe-fpm-writer 1.3.11 → 1.3.12
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.3.20

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.19 → 3.1.20
- @sap-ux/fiori-freestyle-writer 3.0.66 → 3.0.67
- @sap-ux/launch-config 1.0.16 → 1.0.17
- @sap-ux/odata-service-writer 1.0.16 → 1.0.17
- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/telemetry 1.0.23 → 1.0.24
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.6
- @sap-ux/annotation-generator 1.0.21 → 1.0.22
- @sap-ux/axios-extension 2.0.8 → 2.0.8
- @sap-ux/cap-config-writer 1.0.27 → 1.0.28
- @sap-ux/fe-fpm-writer 1.3.10 → 1.3.11
- @sap-ux/fiori-generator-shared 1.2.5 → 1.2.6
- @sap-ux/ui5-application-inquirer 1.0.28 → 1.0.29

## 1.3.19

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.18 → 3.1.19
- @sap-ux/fiori-freestyle-writer 3.0.65 → 3.0.66
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5

## 1.3.18

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.17 → 3.1.18
- @sap-ux/fiori-freestyle-writer 3.0.65 → 3.0.65
- @sap-ux/annotation-generator 1.0.20 → 1.0.21
- @sap-ux/fe-fpm-writer 1.3.9 → 1.3.10
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5

## 1.3.17

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.16 → 3.1.17
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5
- @sap-ux/fiori-freestyle-writer 3.0.64 → 3.0.65

## 1.3.16

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.15 → 3.1.16
- @sap-ux/fiori-freestyle-writer 3.0.63 → 3.0.64
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5

## 1.3.15

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.8 → 1.3.9
- @sap-ux/fiori-elements-writer 3.1.14 → 3.1.15
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5

## 1.3.14

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.13 → 3.1.14
- @sap-ux/fiori-freestyle-writer 3.0.62 → 3.0.63
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5

## 1.3.13

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.4 → 3.2.5
- @sap-ux/store 2.0.5 → 2.0.6
- @sap-ux/fiori-generator-shared 1.2.4 → 1.2.5
- @sap-ux/telemetry 1.0.22 → 1.0.23
- @sap-ux/cap-config-writer 1.0.26 → 1.0.27
- @sap-ux/fiori-elements-writer 3.1.12 → 3.1.13
- @sap-ux/fiori-freestyle-writer 3.0.61 → 3.0.62
- @sap-ux/ui5-application-inquirer 1.0.27 → 1.0.28

## 1.3.12

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.21 → 1.0.22
- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/axios-extension 2.0.7 → 2.0.8
- @sap-ux/cap-config-writer 1.0.25 → 1.0.26
- @sap-ux/fe-fpm-writer 1.3.7 → 1.3.8
- @sap-ux/fiori-elements-writer 3.1.11 → 3.1.12
- @sap-ux/fiori-freestyle-writer 3.0.60 → 3.0.61
- @sap-ux/fiori-generator-shared 1.2.3 → 1.2.4
- @sap-ux/odata-service-writer 1.0.15 → 1.0.16
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/ui5-application-inquirer 1.0.26 → 1.0.27
- @sap-ux/ui5-info 1.0.5 → 1.0.6
- @sap-ux/odata-service-inquirer 3.2.3 → 3.2.4
- @sap-ux/annotation-generator 1.0.19 → 1.0.20
- @sap-ux/launch-config 1.0.15 → 1.0.16

## 1.3.11

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/cap-config-writer 1.0.24 → 1.0.25
- @sap-ux/fe-fpm-writer 1.3.6 → 1.3.7
- @sap-ux/fiori-elements-writer 3.1.10 → 3.1.11
- @sap-ux/fiori-freestyle-writer 3.0.59 → 3.0.60
- @sap-ux/fiori-generator-shared 1.2.2 → 1.2.3
- @sap-ux/launch-config 1.0.14 → 1.0.15
- @sap-ux/odata-service-inquirer 3.2.2 → 3.2.3
- @sap-ux/odata-service-writer 1.0.14 → 1.0.15
- @sap-ux/store 2.0.4 → 2.0.5
- @sap-ux/ui5-application-inquirer 1.0.25 → 1.0.26
- @sap-ux/telemetry 1.0.20 → 1.0.21
- @sap-ux/annotation-generator 1.0.18 → 1.0.19

## 1.3.10

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.6 → 1.3.6
- @sap-ux/fiori-elements-writer 3.1.9 → 3.1.10
- @sap-ux/fiori-freestyle-writer 3.0.58 → 3.0.59
- @sap-ux/odata-service-inquirer 3.2.2 → 3.2.2

## 1.3.9

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.8 → 3.1.9
- @sap-ux/fiori-freestyle-writer 3.0.57 → 3.0.58
- @sap-ux/odata-service-inquirer 3.2.2 → 3.2.2

## 1.3.8

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/fiori-elements-writer 3.1.7 → 3.1.8
- @sap-ux/fiori-freestyle-writer 3.0.56 → 3.0.57
- @sap-ux/annotation-generator 1.0.17 → 1.0.18
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/cap-config-writer 1.0.23 → 1.0.24
- @sap-ux/fe-fpm-writer 1.3.5 → 1.3.6
- @sap-ux/fiori-generator-shared 1.2.1 → 1.2.2
- @sap-ux/launch-config 1.0.13 → 1.0.14
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.2
- @sap-ux/odata-service-writer 1.0.13 → 1.0.14
- @sap-ux/telemetry 1.0.19 → 1.0.20
- @sap-ux/ui5-application-inquirer 1.0.24 → 1.0.25

## 1.3.7

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.6 → 3.1.7
- @sap-ux/fiori-freestyle-writer 3.0.55 → 3.0.56
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.1

## 1.3.6

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.5 → 3.1.6
- @sap-ux/fiori-freestyle-writer 3.0.55 → 3.0.55
- @sap-ux/annotation-generator 1.0.16 → 1.0.17
- @sap-ux/fe-fpm-writer 1.3.4 → 1.3.5
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.1

## 1.3.5

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.3 → 1.3.4
- @sap-ux/fiori-elements-writer 3.1.4 → 3.1.5
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.1

## 1.3.4

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.3 → 3.1.4
- @sap-ux/fiori-freestyle-writer 3.0.54 → 3.0.55
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.1

## 1.3.3

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/fiori-elements-writer 3.1.2 → 3.1.3
- @sap-ux/fiori-freestyle-writer 3.0.53 → 3.0.54
- @sap-ux/annotation-generator 1.0.15 → 1.0.16
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/cap-config-writer 1.0.22 → 1.0.23
- @sap-ux/fe-fpm-writer 1.3.2 → 1.3.3
- @sap-ux/fiori-generator-shared 1.2.0 → 1.2.1
- @sap-ux/launch-config 1.0.12 → 1.0.13
- @sap-ux/odata-service-inquirer 3.2.0 → 3.2.1
- @sap-ux/odata-service-writer 1.0.12 → 1.0.13
- @sap-ux/telemetry 1.0.18 → 1.0.19
- @sap-ux/ui5-application-inquirer 1.0.23 → 1.0.24

## 1.3.2

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.1 → 1.3.2
- @sap-ux/fiori-elements-writer 3.1.1 → 3.1.2
- @sap-ux/odata-service-inquirer 3.2.0 → 3.2.0

## 1.3.1

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.0 → 1.3.1
- @sap-ux/fiori-elements-writer 3.1.0 → 3.1.1
- @sap-ux/odata-service-inquirer 3.2.0 → 3.2.0

## 1.3.0

### Minor Changes

#### Features

- Add option to create Page Building Block with full layout during app generation [[85b88aa](https://github.com/SAP/open-ux-tools/commit/85b88aa64241d65d7a0618222221281bae2e3e45)]

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.2.1 → 1.3.0
- @sap-ux/odata-service-inquirer 3.1.0 → 3.2.0
- @sap-ux/fiori-elements-writer 3.0.60 → 3.1.0

## 1.2.0

### Minor Changes

#### Features

- Add backendSystemFilter option to system selection and filter full-service-URL systems in repo app import; move getFloorplanLabel and floorplan label/description translations to fiori-generator-shared and export tFioriGeneratorShared [[22c974b](https://github.com/SAP/open-ux-tools/commit/22c974bbd38773e62e87aa34b60481ee6a3da62f)]

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.25 → 3.1.0
- @sap-ux/fiori-generator-shared 1.1.0 → 1.2.0
- @sap-ux/cap-config-writer 1.0.21 → 1.0.22
- @sap-ux/fiori-elements-writer 3.0.59 → 3.0.60
- @sap-ux/fiori-freestyle-writer 3.0.52 → 3.0.53
- @sap-ux/ui5-application-inquirer 1.0.22 → 1.0.23

## 1.1.12

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.58 → 3.0.59
- @sap-ux/fiori-freestyle-writer 3.0.51 → 3.0.52
- @sap-ux/odata-service-inquirer 3.0.25 → 3.0.25

## 1.1.11

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.57 → 3.0.58
- @sap-ux/odata-service-inquirer 3.0.25 → 3.0.25

## 1.1.10

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.24 → 3.0.25

## 1.1.9

### Patch Changes

#### Features

- Move getFloorplanLabel and floorplans translations from fiori-app-sub-generator to fiori-generator-shared. Add flow-specific telemetry events for ABAP repository download and ADT quick deploy flows. [[f14486c](https://github.com/SAP/open-ux-tools/commit/f14486c70e455b042c6bb4c009a717b615cbf06f)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.20 → 1.1.0
- @sap-ux/cap-config-writer 1.0.20 → 1.0.21
- @sap-ux/fiori-elements-writer 3.0.56 → 3.0.57
- @sap-ux/fiori-freestyle-writer 3.0.50 → 3.0.51
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.24
- @sap-ux/ui5-application-inquirer 1.0.21 → 1.0.22

## 1.1.8

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.55 → 3.0.56
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.1.7

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.54 → 3.0.55
- @sap-ux/fiori-freestyle-writer 3.0.49 → 3.0.50
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.1.6

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.53 → 3.0.54
- @sap-ux/fiori-freestyle-writer 3.0.48 → 3.0.49
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.1.5

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.52 → 3.0.53
- @sap-ux/fiori-freestyle-writer 3.0.47 → 3.0.48
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.1.4

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.51 → 3.0.52
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23
- @sap-ux/fiori-freestyle-writer 3.0.46 → 3.0.47

## 1.1.3

### Patch Changes

#### Release Date

2026-07-08

#### Bug Fixes

- Use const in JS templates instead of var [[824ed4d](https://github.com/SAP/open-ux-tools/commit/824ed4dbb03ac46752e5d2ba6dca5bfcb7675a09)]

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.50 → 3.0.51
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23
- @sap-ux/fiori-freestyle-writer 3.0.45 → 3.0.46

## 1.1.2

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.49 → 3.0.50
- @sap-ux/fiori-freestyle-writer 3.0.44 → 3.0.45
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.1.1

### Patch Changes

#### Dependency Updates

- align vscode and types with fiori tools extensions [[369c494](https://github.com/SAP/open-ux-tools/commit/369c49497073e99fda01bad7dfda1840e68c029a)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.19 → 1.0.20
- @sap-ux/feature-toggle 1.0.4 → 1.0.5
- @sap-ux/cap-config-writer 1.0.19 → 1.0.20
- @sap-ux/fiori-elements-writer 3.0.48 → 3.0.49
- @sap-ux/fiori-freestyle-writer 3.0.43 → 3.0.44
- @sap-ux/odata-service-inquirer 3.0.22 → 3.0.23
- @sap-ux/axios-extension 2.0.6 → 2.0.7
- @sap-ux/telemetry 1.0.17 → 1.0.18
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/launch-config 1.0.11 → 1.0.12
- @sap-ux/project-access 2.1.6 → 2.1.6
- @sap-ux/store 2.0.3 → 2.0.4
- @sap-ux/ui5-info 1.0.4 → 1.0.5
- @sap-ux/ui5-application-inquirer 1.0.20 → 1.0.21
- @sap-ux/odata-service-writer 1.0.12 → 1.0.12
- @sap-ux/annotation-generator 1.0.14 → 1.0.15

## 1.1.0

### Minor Changes

#### Bug Fixes

- Set up TypeScript development environment after downloading a TypeScript app from ABAP repository [[c32b85f](https://github.com/SAP/open-ux-tools/commit/c32b85f9522b87950397682e6adfc48ca3174ece)]

### Patch Changes

#### Release Date

2026-07-07

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.47 → 3.0.48
- @sap-ux/fiori-freestyle-writer 3.0.42 → 3.0.43
- @sap-ux/odata-service-inquirer 3.0.22 → 3.0.22

## 1.0.50

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.46 → 3.0.47
- @sap-ux/fiori-freestyle-writer 3.0.42 → 3.0.42
- @sap-ux/annotation-generator 1.0.13 → 1.0.14
- @sap-ux/odata-service-inquirer 3.0.22 → 3.0.22

## 1.0.49

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.16 → 1.0.17
- @sap-ux/fiori-generator-shared 1.0.18 → 1.0.19
- @sap-ux/odata-service-inquirer 3.0.21 → 3.0.22
- @sap-ux/cap-config-writer 1.0.18 → 1.0.19
- @sap-ux/fiori-elements-writer 3.0.45 → 3.0.46
- @sap-ux/fiori-freestyle-writer 3.0.41 → 3.0.42
- @sap-ux/ui5-application-inquirer 1.0.19 → 1.0.20

## 1.0.48

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.20 → 3.0.21
- @sap-ux/axios-extension 2.0.5 → 2.0.6
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/telemetry 1.0.15 → 1.0.16
- @sap-ux/ui5-info 1.0.3 → 1.0.4
- @sap-ux/fiori-elements-writer 3.0.44 → 3.0.45
- @sap-ux/fiori-freestyle-writer 3.0.40 → 3.0.41
- @sap-ux/fiori-generator-shared 1.0.17 → 1.0.18
- @sap-ux/odata-service-writer 1.0.11 → 1.0.12
- @sap-ux/ui5-application-inquirer 1.0.18 → 1.0.19
- @sap-ux/launch-config 1.0.10 → 1.0.11
- @sap-ux/project-access 2.1.5 → 2.1.6
- @sap-ux/annotation-generator 1.0.12 → 1.0.13
- @sap-ux/cap-config-writer 1.0.17 → 1.0.18

## 1.0.47

### Patch Changes

#### Dependency Updates

- Replace unmaintained prettify-xml with xml-formatter [[7717377](https://github.com/SAP/open-ux-tools/commit/7717377a60beb8c331bd11e0f41fa387fe3d9284)]

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/fiori-freestyle-writer 3.0.39 → 3.0.40
- @sap-ux/fiori-elements-writer 3.0.43 → 3.0.44
- @sap-ux/odata-service-writer 1.0.10 → 1.0.11
- @sap-ux/ui5-application-inquirer 1.0.17 → 1.0.18
- @sap-ux/fiori-generator-shared 1.0.16 → 1.0.17
- @sap-ux/odata-service-inquirer 3.0.19 → 3.0.20
- @sap-ux/cap-config-writer 1.0.16 → 1.0.17
- @sap-ux/axios-extension 2.0.4 → 2.0.5
- @sap-ux/feature-toggle 1.0.3 → 1.0.4
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/launch-config 1.0.9 → 1.0.10
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/telemetry 1.0.14 → 1.0.15
- @sap-ux/ui5-info 1.0.2 → 1.0.3
- @sap-ux/store 2.0.2 → 2.0.3
- @sap-ux/annotation-generator 1.0.11 → 1.0.12

## 1.0.46

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.13 → 1.0.14
- @sap-ux/fiori-generator-shared 1.0.15 → 1.0.16
- @sap-ux/odata-service-inquirer 3.0.18 → 3.0.19
- @sap-ux/cap-config-writer 1.0.15 → 1.0.16
- @sap-ux/fiori-elements-writer 3.0.42 → 3.0.43
- @sap-ux/fiori-freestyle-writer 3.0.38 → 3.0.39
- @sap-ux/ui5-application-inquirer 1.0.16 → 1.0.17

## 1.0.45

### Patch Changes

#### Workspace Updates

- @sap-ux/telemetry 1.0.12 → 1.0.13
- @sap-ux/fiori-generator-shared 1.0.14 → 1.0.15
- @sap-ux/odata-service-inquirer 3.0.17 → 3.0.18
- @sap-ux/cap-config-writer 1.0.14 → 1.0.15
- @sap-ux/fiori-elements-writer 3.0.41 → 3.0.42
- @sap-ux/fiori-freestyle-writer 3.0.37 → 3.0.38
- @sap-ux/ui5-application-inquirer 1.0.15 → 1.0.16

## 1.0.44

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/annotation-generator 1.0.10 → 1.0.11
- @sap-ux/axios-extension 2.0.4 → 2.0.4
- @sap-ux/cap-config-writer 1.0.13 → 1.0.14
- @sap-ux/fiori-elements-writer 3.0.40 → 3.0.41
- @sap-ux/fiori-generator-shared 1.0.13 → 1.0.14
- @sap-ux/launch-config 1.0.8 → 1.0.9
- @sap-ux/odata-service-inquirer 3.0.16 → 3.0.17
- @sap-ux/odata-service-writer 1.0.9 → 1.0.10
- @sap-ux/telemetry 1.0.11 → 1.0.12
- @sap-ux/ui5-application-inquirer 1.0.14 → 1.0.15
- @sap-ux/fiori-freestyle-writer 3.0.36 → 3.0.37

## 1.0.43

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.39 → 3.0.40
- @sap-ux/fiori-freestyle-writer 3.0.35 → 3.0.36
- @sap-ux/odata-service-inquirer 3.0.16 → 3.0.16

## 1.0.42

### Patch Changes

#### Dependency Updates

- Upgrade patch-level dependencies [[aed328d](https://github.com/SAP/open-ux-tools/commit/aed328da8a5c93e226c58e4d7dc14c7c82756259)]

#### Workspace Updates

- @sap-ux/fiori-freestyle-writer 3.0.34 → 3.0.35
- @sap-ux/fiori-elements-writer 3.0.38 → 3.0.39
- @sap-ux/odata-service-writer 1.0.8 → 1.0.9
- @sap-ux/axios-extension 2.0.3 → 2.0.4
- @sap-ux/feature-toggle 1.0.2 → 1.0.3
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/ui5-info 1.0.1 → 1.0.2
- @sap-ux/store 2.0.1 → 2.0.2
- @sap-ux/odata-service-inquirer 3.0.15 → 3.0.16
- @sap-ux/fiori-generator-shared 1.0.12 → 1.0.13
- @sap-ux/telemetry 1.0.10 → 1.0.11
- @sap-ux/launch-config 1.0.7 → 1.0.8
- @sap-ux/ui5-application-inquirer 1.0.13 → 1.0.14
- @sap-ux/cap-config-writer 1.0.12 → 1.0.13

## 1.0.41

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.37 → 3.0.38
- @sap-ux/fiori-freestyle-writer 3.0.33 → 3.0.34
- @sap-ux/odata-service-inquirer 3.0.15 → 3.0.15

## 1.0.40

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/fiori-elements-writer 3.0.36 → 3.0.37
- @sap-ux/fiori-freestyle-writer 3.0.32 → 3.0.33
- @sap-ux/annotation-generator 1.0.9 → 1.0.10
- @sap-ux/axios-extension 2.0.3 → 2.0.3
- @sap-ux/cap-config-writer 1.0.11 → 1.0.12
- @sap-ux/fiori-generator-shared 1.0.11 → 1.0.12
- @sap-ux/launch-config 1.0.6 → 1.0.7
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.15
- @sap-ux/odata-service-writer 1.0.7 → 1.0.8
- @sap-ux/telemetry 1.0.9 → 1.0.10
- @sap-ux/ui5-application-inquirer 1.0.12 → 1.0.13

## 1.0.39

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.35 → 3.0.36
- @sap-ux/fiori-freestyle-writer 3.0.31 → 3.0.32
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.14

## 1.0.38

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.34 → 3.0.35
- @sap-ux/fiori-freestyle-writer 3.0.30 → 3.0.31
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.14

## 1.0.37

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.33 → 3.0.34
- @sap-ux/fiori-freestyle-writer 3.0.29 → 3.0.30
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.14

## 1.0.36

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.13 → 3.0.14

## 1.0.35

### Patch Changes

#### Release Date

2026-06-23

#### Features

- pass logger instance to writers [[c25af79](https://github.com/SAP/open-ux-tools/commit/c25af79b4a72d9194572dd17cdc9c5755b964b87)]

## 1.0.34

### Patch Changes

#### Workspace Updates

- @sap-ux/annotation-generator 1.0.8 → 1.0.9
- @sap-ux/fiori-elements-writer 3.0.32 → 3.0.33
- @sap-ux/odata-service-inquirer 3.0.13 → 3.0.13

## 1.0.33

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.13

## 1.0.32

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.31 → 3.0.32
- @sap-ux/fiori-freestyle-writer 3.0.28 → 3.0.29
- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.12

## 1.0.31

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.30 → 3.0.31
- @sap-ux/fiori-freestyle-writer 3.0.27 → 3.0.28
- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.12

## 1.0.30

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.29 → 3.0.30
- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.12

## 1.0.29

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.6 → 1.0.7
- @sap-ux/fiori-elements-writer 3.0.28 → 3.0.29
- @sap-ux/fiori-freestyle-writer 3.0.26 → 3.0.27
- @sap-ux/odata-service-inquirer 3.0.11 → 3.0.12
- @sap-ux/ui5-application-inquirer 1.0.11 → 1.0.12

## 1.0.28

_Released: 2026-06-15T21:05:56Z_

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.27 → 3.0.28
- @sap-ux/fiori-freestyle-writer 3.0.25 → 3.0.26
- @sap-ux/odata-service-inquirer 3.0.11 → 3.0.11

## 1.0.27

_Released: 2026-06-14T10:40:09Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.27
- @sap-ux/fiori-freestyle-writer@3.0.25
- @sap-ux/odata-service-inquirer@3.0.11

## 1.0.26

_Released: 2026-06-12T19:01:39Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.26
- @sap-ux/fiori-freestyle-writer@3.0.24
- @sap-ux/odata-service-inquirer@3.0.11

## 1.0.25

_Released: 2026-06-12T14:48:41Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.25
- @sap-ux/fiori-freestyle-writer@3.0.23
- @sap-ux/odata-service-inquirer@3.0.11

## 1.0.24

_Released: 2026-06-12T10:49:08Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.24
- @sap-ux/fiori-freestyle-writer@3.0.22
- @sap-ux/odata-service-inquirer@3.0.11

## 1.0.23

_Released: 2026-06-12T08:50:00Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.23
- @sap-ux/fiori-freestyle-writer@3.0.21
- @sap-ux/odata-service-inquirer@3.0.11

## 1.0.22

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- Updated dependencies [41b3908]
    - @sap-ux/feature-toggle@1.0.2
    - @sap-ux/axios-extension@2.0.3
    - @sap-ux/odata-service-inquirer@3.0.11
    - @sap-ux/fiori-generator-shared@1.0.11
    - @sap-ux/odata-service-writer@1.0.6
    - @sap-ux/ui5-application-inquirer@1.0.11
    - @sap-ux/cap-config-writer@1.0.11
    - @sap-ux/fiori-elements-writer@3.0.22
    - @sap-ux/fiori-freestyle-writer@3.0.20

## 1.0.21

_Released: 2026-06-11T19:22:44Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.21
- @sap-ux/fiori-freestyle-writer@3.0.19
- @sap-ux/odata-service-inquirer@3.0.10

## 1.0.20

_Released: 2026-06-11T13:37:16Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.20
- @sap-ux/fiori-freestyle-writer@3.0.18
- @sap-ux/odata-service-inquirer@3.0.10

## 1.0.19

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- Updated dependencies [7bfa518]
    - @sap-ux/telemetry@1.0.9
    - @sap-ux/fiori-generator-shared@1.0.10
    - @sap-ux/odata-service-inquirer@3.0.10
    - @sap-ux/cap-config-writer@1.0.10
    - @sap-ux/fiori-elements-writer@3.0.19
    - @sap-ux/fiori-freestyle-writer@3.0.17
    - @sap-ux/ui5-application-inquirer@1.0.10

## 1.0.18

_Released: 2026-06-11T07:16:28Z_

### Patch Changes

- @sap-ux/annotation-generator@1.0.8
- @sap-ux/fiori-elements-writer@3.0.18
- @sap-ux/odata-service-inquirer@3.0.9

## 1.0.17

_Released: 2026-06-10T16:18:03Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.17
- @sap-ux/fiori-freestyle-writer@3.0.16
- @sap-ux/odata-service-inquirer@3.0.9

## 1.0.16

_Released: 2026-06-10T12:57:40Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.16
- @sap-ux/fiori-freestyle-writer@3.0.15
- @sap-ux/odata-service-inquirer@3.0.9

## 1.0.15

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.15
- @sap-ux/fiori-freestyle-writer@3.0.14
- @sap-ux/launch-config@1.0.6
- @sap-ux/odata-service-writer@1.0.6
- @sap-ux/project-access@2.1.2
- @sap-ux/telemetry@1.0.8
- @sap-ux/odata-service-inquirer@3.0.9
- @sap-ux/annotation-generator@1.0.7
- @sap-ux/axios-extension@2.0.2
- @sap-ux/cap-config-writer@1.0.9
- @sap-ux/fiori-generator-shared@1.0.9
- @sap-ux/ui5-application-inquirer@1.0.9

## 1.0.14

_Released: 2026-06-09T19:59:54Z_

### Patch Changes

- @sap-ux/annotation-generator@1.0.6
- @sap-ux/fiori-elements-writer@3.0.14
- @sap-ux/fiori-freestyle-writer@3.0.13
- @sap-ux/odata-service-inquirer@3.0.8

## 1.0.13

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.8
    - @sap-ux/odata-service-inquirer@3.0.8
    - @sap-ux/telemetry@1.0.7
    - @sap-ux/odata-service-writer@1.0.5
    - @sap-ux/cap-config-writer@1.0.8
    - @sap-ux/fiori-elements-writer@3.0.13
    - @sap-ux/fiori-freestyle-writer@3.0.13
    - @sap-ux/ui5-application-inquirer@1.0.8

## 1.0.12

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- a328e14: refactor: move restoreServiceProviderLoggers to @sap-ux/fiori-generator-shared
- Updated dependencies [a328e14]
    - @sap-ux/fiori-generator-shared@1.0.7
    - @sap-ux/cap-config-writer@1.0.7
    - @sap-ux/fiori-elements-writer@3.0.12
    - @sap-ux/fiori-freestyle-writer@3.0.12
    - @sap-ux/odata-service-inquirer@3.0.7
    - @sap-ux/ui5-application-inquirer@1.0.7

## 1.0.11

_Released: 2026-06-09T09:41:14Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.11
- @sap-ux/fiori-freestyle-writer@3.0.11
- @sap-ux/odata-service-inquirer@3.0.6

## 1.0.10

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/cap-config-writer@1.0.6
    - @sap-ux/annotation-generator@1.0.5
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/fiori-elements-writer@3.0.10
    - @sap-ux/fiori-generator-shared@1.0.6
    - @sap-ux/launch-config@1.0.5
    - @sap-ux/odata-service-inquirer@3.0.6
    - @sap-ux/odata-service-writer@1.0.5
    - @sap-ux/telemetry@1.0.6
    - @sap-ux/ui5-application-inquirer@1.0.6
    - @sap-ux/fiori-freestyle-writer@3.0.10

## 1.0.9

_Released: 2026-06-04T12:10:05Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.9
- @sap-ux/fiori-freestyle-writer@3.0.9
- @sap-ux/odata-service-inquirer@3.0.5

## 1.0.8

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- Updated dependencies [b326a9a]
    - @sap-ux/project-access@2.1.0
    - @sap-ux/annotation-generator@1.0.4
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/cap-config-writer@1.0.5
    - @sap-ux/fiori-elements-writer@3.0.8
    - @sap-ux/fiori-generator-shared@1.0.5
    - @sap-ux/launch-config@1.0.4
    - @sap-ux/odata-service-inquirer@3.0.5
    - @sap-ux/odata-service-writer@1.0.4
    - @sap-ux/telemetry@1.0.5
    - @sap-ux/ui5-application-inquirer@1.0.5
    - @sap-ux/fiori-freestyle-writer@3.0.8

## 1.0.7

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/ui5-application-inquirer@1.0.4
    - @sap-ux/fiori-freestyle-writer@3.0.7
    - @sap-ux/fiori-generator-shared@1.0.4
    - @sap-ux/odata-service-inquirer@3.0.4
    - @sap-ux/fiori-elements-writer@3.0.7
    - @sap-ux/annotation-generator@1.0.3
    - @sap-ux/fiori-tools-settings@1.0.1
    - @sap-ux/odata-service-writer@1.0.3
    - @sap-ux/cap-config-writer@1.0.4
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/feature-toggle@1.0.1
    - @sap-ux/project-access@2.0.3
    - @sap-ux/launch-config@1.0.3
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/telemetry@1.0.4
    - @sap-ux/ui5-info@1.0.1
    - @sap-ux/store@2.0.1

## 1.0.6

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.6
- @sap-ux/fiori-freestyle-writer@3.0.6
- @sap-ux/launch-config@1.0.2
- @sap-ux/odata-service-writer@1.0.2
- @sap-ux/project-access@2.0.2
- @sap-ux/telemetry@1.0.3
- @sap-ux/odata-service-inquirer@3.0.3
- @sap-ux/annotation-generator@1.0.2
- @sap-ux/axios-extension@2.0.0
- @sap-ux/cap-config-writer@1.0.3
- @sap-ux/fiori-generator-shared@1.0.3
- @sap-ux/ui5-application-inquirer@1.0.3

## 1.0.5

_Released: 2026-06-02T21:37:28Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.5
- @sap-ux/fiori-freestyle-writer@3.0.5
- @sap-ux/odata-service-inquirer@3.0.2

## 1.0.4

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@3.0.2
- @sap-ux/telemetry@1.0.2
- @sap-ux/fiori-generator-shared@1.0.2
- @sap-ux/cap-config-writer@1.0.2
- @sap-ux/fiori-elements-writer@3.0.4
- @sap-ux/fiori-freestyle-writer@3.0.4
- @sap-ux/ui5-application-inquirer@1.0.2

## 1.0.3

_Released: 2026-06-02T08:56:31Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.3
- @sap-ux/fiori-freestyle-writer@3.0.3
- @sap-ux/odata-service-inquirer@3.0.1

## 1.0.2

_Released: 2026-06-01T17:22:37Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.2
- @sap-ux/fiori-freestyle-writer@3.0.2
- @sap-ux/odata-service-inquirer@3.0.1

## 1.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/annotation-generator@1.0.1
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/cap-config-writer@1.0.1
    - @sap-ux/fiori-elements-writer@3.0.1
    - @sap-ux/fiori-generator-shared@1.0.1
    - @sap-ux/launch-config@1.0.1
    - @sap-ux/odata-service-inquirer@3.0.1
    - @sap-ux/odata-service-writer@1.0.1
    - @sap-ux/telemetry@1.0.1
    - @sap-ux/ui5-application-inquirer@1.0.1
    - @sap-ux/fiori-freestyle-writer@3.0.1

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
    - @sap-ux/ui5-application-inquirer@1.0.0
    - @sap-ux/fiori-freestyle-writer@3.0.0
    - @sap-ux/fiori-generator-shared@1.0.0
    - @sap-ux/odata-service-inquirer@3.0.0
    - @sap-ux/fiori-elements-writer@3.0.0
    - @sap-ux/annotation-generator@1.0.0
    - @sap-ux/fiori-tools-settings@1.0.0
    - @sap-ux/odata-service-writer@1.0.0
    - @sap-ux/cap-config-writer@1.0.0
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/feature-toggle@1.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/launch-config@1.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/telemetry@1.0.0
    - @sap-ux/ui5-info@1.0.0
    - @sap-ux/store@2.0.0

## 0.15.21

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.23.4
- @sap-ux/ui5-application-inquirer@0.19.5
- @sap-ux/fiori-elements-writer@2.10.16
- @sap-ux/fiori-freestyle-writer@2.7.15

## 0.15.20

_Released: 2026-05-29T06:59:27Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.15
- @sap-ux/fiori-freestyle-writer@2.7.14
- @sap-ux/odata-service-inquirer@2.23.3

## 0.15.19

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.23.3
- @sap-ux/telemetry@0.7.5
- @sap-ux/fiori-generator-shared@0.15.6
- @sap-ux/cap-config-writer@0.13.6
- @sap-ux/fiori-elements-writer@2.10.14
- @sap-ux/fiori-freestyle-writer@2.7.13
- @sap-ux/ui5-application-inquirer@0.19.4

## 0.15.18

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- Updated dependencies [c12420a]
    - @sap-ux/store@1.6.1
    - @sap-ux/fiori-generator-shared@0.15.5
    - @sap-ux/odata-service-inquirer@2.23.2
    - @sap-ux/telemetry@0.7.4
    - @sap-ux/cap-config-writer@0.13.5
    - @sap-ux/fiori-elements-writer@2.10.13
    - @sap-ux/fiori-freestyle-writer@2.7.12
    - @sap-ux/ui5-application-inquirer@0.19.3

## 0.15.17

_Released: 2026-05-27T09:55:48Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.12
- @sap-ux/fiori-freestyle-writer@2.7.11
- @sap-ux/odata-service-inquirer@2.23.1

## 0.15.16

_Released: 2026-05-27T08:23:20Z_

### Patch Changes

- Updated dependencies [acb3b58]
    - @sap-ux/ui5-application-inquirer@0.19.2

## 0.15.15

_Released: 2026-05-26T21:32:06Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.11
- @sap-ux/fiori-freestyle-writer@2.7.10
- @sap-ux/odata-service-inquirer@2.23.1

## 0.15.14

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- 01b70ca: chore: upgrade promptfoo 0.121.3 → 0.121.12 (security: dependency vulnerabilities)
- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/axios-extension@1.26.1
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/fiori-generator-shared@0.15.4
    - @sap-ux/odata-service-inquirer@2.23.1
    - @sap-ux/odata-service-writer@0.32.2
    - @sap-ux/telemetry@0.7.3
    - @sap-ux/cap-config-writer@0.13.4
    - @sap-ux/fiori-elements-writer@2.10.10
    - @sap-ux/fiori-freestyle-writer@2.7.9
    - @sap-ux/ui5-application-inquirer@0.19.1

## 0.15.13

_Released: 2026-05-25T14:44:33Z_

### Patch Changes

- Updated dependencies [acb9875]
    - @sap-ux/ui5-application-inquirer@0.19.0
    - @sap-ux/odata-service-inquirer@2.23.0

## 0.15.12

_Released: 2026-05-25T11:58:02Z_

### Patch Changes

- Updated dependencies [f6af206]
    - @sap-ux/ui5-application-inquirer@0.18.5

## 0.15.11

_Released: 2026-05-22T13:30:05Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.9
- @sap-ux/fiori-freestyle-writer@2.7.8
- @sap-ux/odata-service-inquirer@2.22.2

## 0.15.10

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.8
- @sap-ux/fiori-freestyle-writer@2.7.7
- @sap-ux/launch-config@0.11.2
- @sap-ux/odata-service-writer@0.32.2
- @sap-ux/project-access@1.38.1
- @sap-ux/telemetry@0.7.2
- @sap-ux/odata-service-inquirer@2.22.2
- @sap-ux/annotation-generator@0.5.3
- @sap-ux/axios-extension@1.26.0
- @sap-ux/cap-config-writer@0.13.3
- @sap-ux/fiori-generator-shared@0.15.3
- @sap-ux/ui5-application-inquirer@0.18.4

## 0.15.9

_Released: 2026-05-21T14:58:44Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.7
- @sap-ux/fiori-freestyle-writer@2.7.6
- @sap-ux/odata-service-inquirer@2.22.1

## 0.15.8

_Released: 2026-05-21T06:20:29Z_

### Patch Changes

- Updated dependencies [eda2ce4]
    - @sap-ux/ui5-application-inquirer@0.18.3

## 0.15.7

_Released: 2026-05-20T13:39:22Z_

### Patch Changes

- @sap-ux/annotation-generator@0.5.2
- @sap-ux/fiori-elements-writer@2.10.6
- @sap-ux/fiori-freestyle-writer@2.7.5
- @sap-ux/odata-service-inquirer@2.22.1

## 0.15.6

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- Updated dependencies [63e6846]
    - @sap-ux/project-access@1.38.0
    - @sap-ux/annotation-generator@0.5.1
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/cap-config-writer@0.13.2
    - @sap-ux/fiori-elements-writer@2.10.5
    - @sap-ux/fiori-generator-shared@0.15.2
    - @sap-ux/launch-config@0.11.1
    - @sap-ux/odata-service-inquirer@2.22.1
    - @sap-ux/odata-service-writer@0.32.1
    - @sap-ux/telemetry@0.7.1
    - @sap-ux/ui5-application-inquirer@0.18.2
    - @sap-ux/fiori-freestyle-writer@2.7.5

## 0.15.5

_Released: 2026-05-19T10:17:18Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.4
- @sap-ux/fiori-freestyle-writer@2.7.4
- @sap-ux/odata-service-inquirer@2.22.0

## 0.15.4

_Released: 2026-05-18T08:15:14Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.3
- @sap-ux/fiori-freestyle-writer@2.7.3
- @sap-ux/odata-service-inquirer@2.22.0

## 0.15.3

_Released: 2026-05-15T20:38:24Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.2
- @sap-ux/fiori-freestyle-writer@2.7.2
- @sap-ux/odata-service-inquirer@2.22.0

## 0.15.2

_Released: 2026-05-15T13:12:06Z_

### Patch Changes

- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
- Updated dependencies [2c76f8f]
    - @sap-ux/fiori-generator-shared@0.15.1
    - @sap-ux/odata-service-inquirer@2.22.0
    - @sap-ux/cap-config-writer@0.13.1
    - @sap-ux/fiori-elements-writer@2.10.1
    - @sap-ux/fiori-freestyle-writer@2.7.1
    - @sap-ux/ui5-application-inquirer@0.18.1

## 0.15.1

_Released: 2026-05-15T12:26:02Z_

### Patch Changes

- Updated dependencies [2f0c182]
    - @sap-ux/fiori-elements-writer@2.10.0
    - @sap-ux/fiori-freestyle-writer@2.7.0
    - @sap-ux/odata-service-inquirer@2.21.0

## 0.15.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/annotation-generator@0.5.0
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/cap-config-writer@0.13.0
    - @sap-ux/feature-toggle@0.4.0
    - @sap-ux/fiori-elements-writer@2.9.0
    - @sap-ux/fiori-freestyle-writer@2.6.0
    - @sap-ux/fiori-generator-shared@0.15.0
    - @sap-ux/fiori-tools-settings@0.3.0
    - @sap-ux/launch-config@0.11.0
    - @sap-ux/odata-service-inquirer@2.21.0
    - @sap-ux/odata-service-writer@0.32.0
    - @sap-ux/project-access@1.37.0
    - @sap-ux/store@1.6.0
    - @sap-ux/telemetry@0.7.0
    - @sap-ux/ui5-application-inquirer@0.18.0
    - @sap-ux/ui5-info@0.14.0

## 0.14.3

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- Updated dependencies [138246a]
    - @sap-ux/odata-service-writer@0.31.15
    - @sap-ux/fiori-elements-writer@2.8.140
    - @sap-ux/fiori-freestyle-writer@2.5.107
    - @sap-ux/odata-service-inquirer@2.20.25
    - @sap-ux/ui5-application-inquirer@0.17.25

## 0.14.2

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/annotation-generator@0.4.57
    - @sap-ux/axios-extension@1.25.37
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/cap-config-writer@0.12.100
    - @sap-ux/feature-toggle@0.3.9
    - @sap-ux/fiori-elements-writer@2.8.139
    - @sap-ux/fiori-freestyle-writer@2.5.106
    - @sap-ux/fiori-generator-shared@0.14.2
    - @sap-ux/fiori-tools-settings@0.2.4
    - @sap-ux/launch-config@0.10.92
    - @sap-ux/odata-service-inquirer@2.20.24
    - @sap-ux/odata-service-writer@0.31.14
    - @sap-ux/project-access@1.36.5
    - @sap-ux/store@1.5.14
    - @sap-ux/telemetry@0.6.106
    - @sap-ux/ui5-application-inquirer@0.17.24
    - @sap-ux/ui5-info@0.13.22

## 0.14.1

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/axios-extension@1.25.36
    - @sap-ux/odata-service-inquirer@2.20.23
    - @sap-ux/odata-service-writer@0.31.13
    - @sap-ux/project-access@1.36.4
    - @sap-ux/fiori-generator-shared@0.14.1
    - @sap-ux/fiori-elements-writer@2.8.138
    - @sap-ux/fiori-freestyle-writer@2.5.105
    - @sap-ux/annotation-generator@0.4.56
    - @sap-ux/cap-config-writer@0.12.99
    - @sap-ux/launch-config@0.10.91
    - @sap-ux/telemetry@0.6.105
    - @sap-ux/ui5-application-inquirer@0.17.23

## 0.14.0

_Released: 2026-05-12T18:00:39Z_

### Minor Changes

- 9360ea5: feat(fiori-app-sub-generator): support virtual endpoints in headless generator, defaulting to true

    Added `enableVirtualEndpoints` option to `AppConfig` in `fiori-generator-shared`. When used in the headless generator, this defaults to `true`, causing virtual preview endpoints to be used instead of generating `flpSandbox.html` and related test files.

### Patch Changes

- Updated dependencies [9360ea5]
    - @sap-ux/fiori-generator-shared@0.14.0
    - @sap-ux/cap-config-writer@0.12.98
    - @sap-ux/fiori-elements-writer@2.8.137
    - @sap-ux/fiori-freestyle-writer@2.5.104
    - @sap-ux/odata-service-inquirer@2.20.22
    - @sap-ux/ui5-application-inquirer@0.17.22

## 0.13.33

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- 678a08e: chore: upgrade uuid 11.1.0 → 11.1.1 (GHSA-w5hq-g745-h8pq buffer bounds check fix)
- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
    - @sap-ux/axios-extension@1.25.35
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/odata-service-inquirer@2.20.21
    - @sap-ux/telemetry@0.6.104
    - @sap-ux/ui5-info@0.13.21
    - @sap-ux/fiori-generator-shared@0.13.105
    - @sap-ux/odata-service-writer@0.31.12
    - @sap-ux/ui5-application-inquirer@0.17.21
    - @sap-ux/fiori-elements-writer@2.8.136
    - @sap-ux/fiori-freestyle-writer@2.5.103
    - @sap-ux/launch-config@0.10.90
    - @sap-ux/project-access@1.36.3
    - @sap-ux/cap-config-writer@0.12.97
    - @sap-ux/annotation-generator@0.4.55

## 0.13.32

_Released: 2026-04-30T15:37:27Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.135
- @sap-ux/fiori-freestyle-writer@2.5.102
- @sap-ux/odata-service-inquirer@2.20.20

## 0.13.31

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/telemetry@0.6.103
    - @sap-ux/axios-extension@1.25.34
    - @sap-ux/annotation-generator@0.4.54
    - @sap-ux/fiori-elements-writer@2.8.134
    - @sap-ux/fiori-generator-shared@0.13.104
    - @sap-ux/odata-service-inquirer@2.20.20
    - @sap-ux/odata-service-writer@0.31.11
    - @sap-ux/fiori-freestyle-writer@2.5.101
    - @sap-ux/project-access@1.36.2
    - @sap-ux/cap-config-writer@0.12.96
    - @sap-ux/ui5-application-inquirer@0.17.20
    - @sap-ux/launch-config@0.10.89

## 0.13.30

_Released: 2026-04-30T13:10:33Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.20.19
- @sap-ux/ui5-application-inquirer@0.17.19

## 0.13.29

_Released: 2026-04-29T16:22:20Z_

### Patch Changes

- Updated dependencies [8b2c55b]
    - @sap-ux/odata-service-inquirer@2.20.18

## 0.13.28

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
- Updated dependencies [3945459]
    - @sap-ux/axios-extension@1.25.33
    - @sap-ux/project-access@1.36.1
    - @sap-ux/odata-service-writer@0.31.10
    - @sap-ux/odata-service-inquirer@2.20.17
    - @sap-ux/fiori-elements-writer@2.8.133
    - @sap-ux/fiori-freestyle-writer@2.5.100
    - @sap-ux/fiori-generator-shared@0.13.103
    - @sap-ux/annotation-generator@0.4.53
    - @sap-ux/cap-config-writer@0.12.95
    - @sap-ux/launch-config@0.10.88
    - @sap-ux/telemetry@0.6.102
    - @sap-ux/ui5-application-inquirer@0.17.18

## 0.13.27

_Released: 2026-04-28T12:02:15Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.132
- @sap-ux/odata-service-inquirer@2.20.16

## 0.13.26

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/project-access@1.36.0
    - @sap-ux/annotation-generator@0.4.52
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/cap-config-writer@0.12.94
    - @sap-ux/fiori-elements-writer@2.8.131
    - @sap-ux/fiori-generator-shared@0.13.102
    - @sap-ux/launch-config@0.10.87
    - @sap-ux/odata-service-inquirer@2.20.16
    - @sap-ux/odata-service-writer@0.31.9
    - @sap-ux/telemetry@0.6.101
    - @sap-ux/ui5-application-inquirer@0.17.17
    - @sap-ux/fiori-freestyle-writer@2.5.99

## 0.13.25

_Released: 2026-04-27T15:50:47Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.130
- @sap-ux/fiori-freestyle-writer@2.5.98
- @sap-ux/odata-service-inquirer@2.20.15

## 0.13.24

_Released: 2026-04-24T09:57:47Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.129
- @sap-ux/fiori-freestyle-writer@2.5.97
- @sap-ux/annotation-generator@0.4.51
- @sap-ux/odata-service-inquirer@2.20.15

## 0.13.23

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- 03d3ea1: fix(deps): Update dependency @ui5/manifest to v1.85.0
- Updated dependencies [03d3ea1]
    - @sap-ux/project-access@1.35.21
    - @sap-ux/fiori-elements-writer@2.8.128
    - @sap-ux/fiori-freestyle-writer@2.5.97
    - @sap-ux/annotation-generator@0.4.50
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/cap-config-writer@0.12.93
    - @sap-ux/fiori-generator-shared@0.13.101
    - @sap-ux/launch-config@0.10.86
    - @sap-ux/odata-service-inquirer@2.20.15
    - @sap-ux/odata-service-writer@0.31.8
    - @sap-ux/telemetry@0.6.100
    - @sap-ux/ui5-application-inquirer@0.17.16

## 0.13.22

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- 237371b: fix(axios-extension): export EntitySetData type
  feat(fiori-generator-shared): add ExternalServiceConfig headless type supporting metadata and entityData as inline values or file paths
  feat(fiori-app-sub-generator): resolve external service metadata and entityData file paths in headless generator before passing to writer
- Updated dependencies [237371b]
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.100
    - @sap-ux/odata-service-inquirer@2.20.14
    - @sap-ux/odata-service-writer@0.31.7
    - @sap-ux/cap-config-writer@0.12.92
    - @sap-ux/fiori-elements-writer@2.8.127
    - @sap-ux/fiori-freestyle-writer@2.5.96
    - @sap-ux/ui5-application-inquirer@0.17.15

## 0.13.21

_Released: 2026-04-22T15:02:56Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.126
- @sap-ux/fiori-freestyle-writer@2.5.95
- @sap-ux/odata-service-inquirer@2.20.13

## 0.13.20

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- Updated dependencies [9a48e63]
    - @sap-ux/ui5-info@0.13.20
    - @sap-ux/launch-config@0.10.85
    - @sap-ux/ui5-application-inquirer@0.17.14
    - @sap-ux/odata-service-inquirer@2.20.13

## 0.13.19

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- Updated dependencies [67d1f8b]
    - @sap-ux/telemetry@0.6.99
    - @sap-ux/fiori-generator-shared@0.13.99
    - @sap-ux/odata-service-inquirer@2.20.12
    - @sap-ux/cap-config-writer@0.12.91
    - @sap-ux/fiori-elements-writer@2.8.125
    - @sap-ux/fiori-freestyle-writer@2.5.94
    - @sap-ux/ui5-application-inquirer@0.17.13

## 0.13.18

_Released: 2026-04-14T21:37:37Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.124
- @sap-ux/fiori-freestyle-writer@2.5.93
- @sap-ux/odata-service-inquirer@2.20.11

## 0.13.17

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/axios-extension@1.25.31
    - @sap-ux/fiori-generator-shared@0.13.98
    - @sap-ux/odata-service-inquirer@2.20.11
    - @sap-ux/telemetry@0.6.98
    - @sap-ux/odata-service-writer@0.31.7
    - @sap-ux/cap-config-writer@0.12.90
    - @sap-ux/fiori-elements-writer@2.8.123
    - @sap-ux/fiori-freestyle-writer@2.5.92
    - @sap-ux/ui5-application-inquirer@0.17.12

## 0.13.16

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/axios-extension@1.25.30
    - @sap-ux/btp-utils@1.1.13
    - @sap-ux/odata-service-inquirer@2.20.10
    - @sap-ux/telemetry@0.6.97
    - @sap-ux/ui5-info@0.13.19
    - @sap-ux/fiori-generator-shared@0.13.97
    - @sap-ux/odata-service-writer@0.31.7
    - @sap-ux/ui5-application-inquirer@0.17.11
    - @sap-ux/fiori-elements-writer@2.8.122
    - @sap-ux/fiori-freestyle-writer@2.5.91
    - @sap-ux/launch-config@0.10.84
    - @sap-ux/project-access@1.35.20
    - @sap-ux/cap-config-writer@0.12.89
    - @sap-ux/annotation-generator@0.4.49

## 0.13.15

_Released: 2026-04-13T13:12:49Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.121
- @sap-ux/odata-service-inquirer@2.20.9

## 0.13.14

_Released: 2026-04-09T20:40:49Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.120
- @sap-ux/fiori-freestyle-writer@2.5.90
- @sap-ux/odata-service-inquirer@2.20.9

## 0.13.13

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- f1e4481: chore: upgrade lodash 4.17.23 → 4.18.1 (CVE security fix, vulnerable range <=4.17.23)
- Updated dependencies [f1e4481]
- Updated dependencies [f1e4481]
    - @sap-ux/axios-extension@1.25.29
    - @sap-ux/fiori-elements-writer@2.8.119
    - @sap-ux/fiori-freestyle-writer@2.5.89
    - @sap-ux/ui5-application-inquirer@0.17.10
    - @sap-ux/fiori-generator-shared@0.13.96
    - @sap-ux/odata-service-inquirer@2.20.9
    - @sap-ux/odata-service-writer@0.31.6
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/cap-config-writer@0.12.88
    - @sap-ux/launch-config@0.10.83
    - @sap-ux/project-access@1.35.19
    - @sap-ux/store@1.5.13
    - @sap-ux/telemetry@0.6.96
    - @sap-ux/ui5-info@0.13.18
    - @sap-ux/annotation-generator@0.4.48

## 0.13.12

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- Updated dependencies [3291f6c]
    - @sap-ux/project-access@1.35.18
    - @sap-ux/annotation-generator@0.4.47
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/cap-config-writer@0.12.87
    - @sap-ux/fiori-elements-writer@2.8.118
    - @sap-ux/fiori-generator-shared@0.13.95
    - @sap-ux/launch-config@0.10.82
    - @sap-ux/odata-service-inquirer@2.20.8
    - @sap-ux/odata-service-writer@0.31.5
    - @sap-ux/telemetry@0.6.95
    - @sap-ux/ui5-application-inquirer@0.17.9
    - @sap-ux/fiori-freestyle-writer@2.5.88

## 0.13.11

_Released: 2026-04-01T09:52:29Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.117
- @sap-ux/fiori-freestyle-writer@2.5.87
- @sap-ux/odata-service-inquirer@2.20.7

## 0.13.10

_Released: 2026-03-31T14:07:26Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.116
- @sap-ux/fiori-freestyle-writer@2.5.86
- @sap-ux/odata-service-inquirer@2.20.7

## 0.13.9

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(fiori-app-sub-generator): upgrade shared devDependencies (jest 30, i18next 25)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/cap-config-writer@0.12.86
    - @sap-ux/feature-toggle@0.3.8
    - @sap-ux/fiori-elements-writer@2.8.115
    - @sap-ux/fiori-freestyle-writer@2.5.85
    - @sap-ux/fiori-generator-shared@0.13.94
    - @sap-ux/launch-config@0.10.81
    - @sap-ux/odata-service-inquirer@2.20.7
    - @sap-ux/odata-service-writer@0.31.4
    - @sap-ux/store@1.5.12
    - @sap-ux/telemetry@0.6.94
    - @sap-ux/ui5-application-inquirer@0.17.8
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/project-access@1.35.17
    - @sap-ux/ui5-info@0.13.17
    - @sap-ux/annotation-generator@0.4.46

## 0.13.8

_Released: 2026-03-27T16:43:53Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.114
- @sap-ux/fiori-freestyle-writer@2.5.84
- @sap-ux/odata-service-inquirer@2.20.6

## 0.13.7

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- Updated dependencies [e92850e]
    - @sap-ux/telemetry@0.6.93
    - @sap-ux/fiori-generator-shared@0.13.93
    - @sap-ux/odata-service-inquirer@2.20.6
    - @sap-ux/cap-config-writer@0.12.85
    - @sap-ux/fiori-elements-writer@2.8.113
    - @sap-ux/fiori-freestyle-writer@2.5.83
    - @sap-ux/ui5-application-inquirer@0.17.7

## 0.13.6

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/axios-extension@1.25.27
    - @sap-ux/fiori-generator-shared@0.13.92
    - @sap-ux/odata-service-inquirer@2.20.5
    - @sap-ux/telemetry@0.6.92
    - @sap-ux/odata-service-writer@0.31.3
    - @sap-ux/cap-config-writer@0.12.84
    - @sap-ux/fiori-elements-writer@2.8.112
    - @sap-ux/fiori-freestyle-writer@2.5.82
    - @sap-ux/ui5-application-inquirer@0.17.6

## 0.13.5

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- Updated dependencies [b66e827]
    - @sap-ux/project-access@1.35.17
    - @sap-ux/annotation-generator@0.4.45
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/cap-config-writer@0.12.83
    - @sap-ux/fiori-elements-writer@2.8.111
    - @sap-ux/fiori-generator-shared@0.13.91
    - @sap-ux/launch-config@0.10.80
    - @sap-ux/odata-service-inquirer@2.20.4
    - @sap-ux/odata-service-writer@0.31.3
    - @sap-ux/telemetry@0.6.91
    - @sap-ux/ui5-application-inquirer@0.17.5
    - @sap-ux/fiori-freestyle-writer@2.5.81

## 0.13.4

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(fiori-app-sub-generator): upgrade runtime dependencies (@sap/service-provider-apis 2.8.0, i18next 25.8.20)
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
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/cap-config-writer@0.12.82
    - @sap-ux/fiori-elements-writer@2.8.110
    - @sap-ux/fiori-freestyle-writer@2.5.80
    - @sap-ux/fiori-generator-shared@0.13.90
    - @sap-ux/launch-config@0.10.79
    - @sap-ux/odata-service-inquirer@2.20.3
    - @sap-ux/odata-service-writer@0.31.2
    - @sap-ux/project-access@1.35.16
    - @sap-ux/store@1.5.11
    - @sap-ux/ui5-application-inquirer@0.17.4
    - @sap-ux/ui5-info@0.13.16
    - @sap-ux/telemetry@0.6.90
    - @sap-ux/annotation-generator@0.4.44

## 0.13.3

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- Updated dependencies [f384ace]
    - @sap-ux/project-access@1.35.15
    - @sap-ux/annotation-generator@0.4.43
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/cap-config-writer@0.12.81
    - @sap-ux/fiori-elements-writer@2.8.109
    - @sap-ux/fiori-generator-shared@0.13.89
    - @sap-ux/launch-config@0.10.78
    - @sap-ux/odata-service-inquirer@2.20.2
    - @sap-ux/odata-service-writer@0.31.1
    - @sap-ux/telemetry@0.6.89
    - @sap-ux/ui5-application-inquirer@0.17.3
    - @sap-ux/fiori-freestyle-writer@2.5.79

## 0.13.2

_Released: 2026-03-24T08:12:44Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.108
- @sap-ux/odata-service-inquirer@2.20.1

## 0.13.1

_Released: 2026-03-23T18:25:40Z_

### Patch Changes

- Updated dependencies [c0e05ab]
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/fiori-generator-shared@0.13.88
    - @sap-ux/odata-service-inquirer@2.20.1
    - @sap-ux/odata-service-writer@0.31.0

## 0.13.0

_Released: 2026-03-20T16:07:49Z_

### Minor Changes

- 25e5177: support full service url systems in the application generator and generated apps for preview and deployment

### Patch Changes

- Updated dependencies [25e5177]
    - @sap-ux/odata-service-inquirer@2.20.0
    - @sap-ux/odata-service-writer@0.31.0
    - @sap-ux/fiori-elements-writer@2.8.107
    - @sap-ux/fiori-freestyle-writer@2.5.78
    - @sap-ux/launch-config@0.10.77
    - @sap-ux/project-access@1.35.14
    - @sap-ux/telemetry@0.6.88
    - @sap-ux/ui5-application-inquirer@0.17.2
    - @sap-ux/annotation-generator@0.4.42
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/cap-config-writer@0.12.80
    - @sap-ux/fiori-generator-shared@0.13.88

## 0.12.3

_Released: 2026-03-19T16:10:59Z_

### Patch Changes

- b516f01: add new opa tests for LR and OP, refactor file writing
- Updated dependencies [b516f01]
    - @sap-ux/fiori-elements-writer@2.8.106
    - @sap-ux/odata-service-inquirer@2.19.14
    - @sap-ux/fiori-freestyle-writer@2.5.77

## 0.12.2

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- Updated dependencies [ae6758f]
    - @sap-ux/fiori-generator-shared@0.13.87
    - @sap-ux/cap-config-writer@0.12.79
    - @sap-ux/fiori-elements-writer@2.8.105
    - @sap-ux/fiori-freestyle-writer@2.5.76
    - @sap-ux/odata-service-inquirer@2.19.14
    - @sap-ux/ui5-application-inquirer@0.17.1

## 0.12.1

_Released: 2026-03-18T14:50:43Z_

### Patch Changes

- @sap-ux/annotation-generator@0.4.41
- @sap-ux/fiori-elements-writer@2.8.104
- @sap-ux/fiori-freestyle-writer@2.5.75
- @sap-ux/odata-service-inquirer@2.19.13

## 0.12.0

_Released: 2026-03-18T12:34:00Z_

### Minor Changes

- b5c7d47: Enable ESLint by default for new applications.

### Patch Changes

- Updated dependencies [b5c7d47]
    - @sap-ux/ui5-application-inquirer@0.17.0
    - @sap-ux/fiori-elements-writer@2.8.103
    - @sap-ux/fiori-freestyle-writer@2.5.75
    - @sap-ux/odata-service-inquirer@2.19.13

## 0.11.107

_Released: 2026-03-17T07:55:04Z_

### Patch Changes

- Updated dependencies [a854433]
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/odata-service-inquirer@2.19.13
    - @sap-ux/odata-service-writer@0.30.1

## 0.11.106

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/axios-extension@1.25.23
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/ui5-info@0.13.15
    - @sap-ux/cap-config-writer@0.12.78
    - @sap-ux/fiori-elements-writer@2.8.102
    - @sap-ux/fiori-freestyle-writer@2.5.74
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/launch-config@0.10.76
    - @sap-ux/odata-service-inquirer@2.19.12
    - @sap-ux/odata-service-writer@0.30.1
    - @sap-ux/store@1.5.10
    - @sap-ux/ui5-application-inquirer@0.16.46
    - @sap-ux/telemetry@0.6.87
    - @sap-ux/annotation-generator@0.4.40

## 0.11.105

_Released: 2026-03-16T23:16:05Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.101
- @sap-ux/fiori-freestyle-writer@2.5.73
- @sap-ux/odata-service-inquirer@2.19.11

## 0.11.104

_Released: 2026-03-16T17:06:45Z_

### Patch Changes

- @sap-ux/annotation-generator@0.4.39
- @sap-ux/fiori-elements-writer@2.8.100
- @sap-ux/fiori-freestyle-writer@2.5.72
- @sap-ux/odata-service-inquirer@2.19.11

## 0.11.103

_Released: 2026-03-11T16:49:00Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.99
- @sap-ux/fiori-freestyle-writer@2.5.72
- @sap-ux/annotation-generator@0.4.38
- @sap-ux/odata-service-inquirer@2.19.11

## 0.11.102

_Released: 2026-03-11T11:14:18Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.98
- @sap-ux/odata-service-inquirer@2.19.11

## 0.11.101

_Released: 2026-03-10T10:25:55Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.97
- @sap-ux/odata-service-inquirer@2.19.11

## 0.11.100

_Released: 2026-03-10T07:46:29Z_

### Patch Changes

- @sap-ux/annotation-generator@0.4.37
- @sap-ux/fiori-elements-writer@2.8.96
- @sap-ux/fiori-freestyle-writer@2.5.72
- @sap-ux/odata-service-inquirer@2.19.11

## 0.11.99

_Released: 2026-03-06T14:12:58Z_

### Patch Changes

- Updated dependencies [32d028b]
    - @sap-ux/odata-service-inquirer@2.19.11

## 0.11.98

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- Updated dependencies [3edf6d7]
    - @sap-ux/odata-service-writer@0.30.0
    - @sap-ux/fiori-elements-writer@2.8.95
    - @sap-ux/fiori-freestyle-writer@2.5.72
    - @sap-ux/odata-service-inquirer@2.19.10
    - @sap-ux/ui5-application-inquirer@0.16.45

## 0.11.97

_Released: 2026-03-06T12:16:42Z_

### Patch Changes

- 295cacc: fix: remove sap-no-global-define eslint annotations from testsuite templates
- Updated dependencies [295cacc]
    - @sap-ux/fiori-freestyle-writer@2.5.71
    - @sap-ux/fiori-elements-writer@2.8.94
    - @sap-ux/odata-service-inquirer@2.19.9

## 0.11.96

_Released: 2026-03-05T23:21:37Z_

### Patch Changes

- Updated dependencies [2d21925]
    - @sap-ux/axios-extension@1.25.22
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/odata-service-inquirer@2.19.9
    - @sap-ux/odata-service-writer@0.29.34

## 0.11.95

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- Updated dependencies [d834713]
    - @sap-ux/project-access@1.35.13
    - @sap-ux/annotation-generator@0.4.36
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/cap-config-writer@0.12.77
    - @sap-ux/fiori-elements-writer@2.8.93
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/launch-config@0.10.75
    - @sap-ux/odata-service-inquirer@2.19.8
    - @sap-ux/odata-service-writer@0.29.34
    - @sap-ux/telemetry@0.6.86
    - @sap-ux/ui5-application-inquirer@0.16.44
    - @sap-ux/fiori-freestyle-writer@2.5.70

## 0.11.94

_Released: 2026-03-05T15:09:36Z_

### Patch Changes

- 5d458c7: fix(deps): update dependency uuid to v13

## 0.11.93

_Released: 2026-03-05T13:30:55Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.92
- @sap-ux/fiori-freestyle-writer@2.5.69
- @sap-ux/odata-service-inquirer@2.19.7

## 0.11.92

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- 7c06ef0: fix(deps): update dependencies [open-ux-odata]
- Updated dependencies [2917c4c]
- Updated dependencies [7c06ef0]
- Updated dependencies [fdd57de]
    - @sap-ux/telemetry@0.6.85
    - @sap-ux/annotation-generator@0.4.35
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/odata-service-inquirer@2.19.7
    - @sap-ux/odata-service-writer@0.29.33
    - @sap-ux/project-access@1.35.12
    - @sap-ux/fiori-elements-writer@2.8.91
    - @sap-ux/fiori-freestyle-writer@2.5.68
    - @sap-ux/fiori-generator-shared@0.13.84
    - @sap-ux/cap-config-writer@0.12.76
    - @sap-ux/ui5-application-inquirer@0.16.43
    - @sap-ux/launch-config@0.10.74

## 0.11.91

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- Updated dependencies [5aff25c]
    - @sap-ux/fiori-elements-writer@2.8.90
    - @sap-ux/fiori-freestyle-writer@2.5.67
    - @sap-ux/odata-service-writer@0.29.32
    - @sap-ux/odata-service-inquirer@2.19.6
    - @sap-ux/ui5-application-inquirer@0.16.42

## 0.11.90

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- f5f9a78: fix(deps): update dependency @sap-devx/yeoman-ui-types to v1.22.0
- Updated dependencies [f5f9a78]
- Updated dependencies [ac58145]
    - @sap-ux/odata-service-inquirer@2.19.5
    - @sap-ux/ui5-application-inquirer@0.16.41
    - @sap-ux/fiori-elements-writer@2.8.89
    - @sap-ux/fiori-freestyle-writer@2.5.66
    - @sap-ux/odata-service-writer@0.29.31
    - @sap-ux/axios-extension@1.25.20
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/cap-config-writer@0.12.75
    - @sap-ux/fiori-generator-shared@0.13.83
    - @sap-ux/launch-config@0.10.73
    - @sap-ux/project-access@1.35.11
    - @sap-ux/store@1.5.9
    - @sap-ux/telemetry@0.6.84
    - @sap-ux/ui5-info@0.13.14
    - @sap-ux/annotation-generator@0.4.34

## 0.11.89

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- 2302698: fix(deps): update dependency @sap-ux/edmx-parser to v0.10.0
- Updated dependencies [2302698]
- Updated dependencies [96e9b9e]
    - @sap-ux/odata-service-inquirer@2.19.4
    - @sap-ux/odata-service-writer@0.29.30
    - @sap-ux/axios-extension@1.25.19
    - @sap-ux/fiori-elements-writer@2.8.88
    - @sap-ux/fiori-freestyle-writer@2.5.65
    - @sap-ux/ui5-application-inquirer@0.16.40
    - @sap-ux/fiori-generator-shared@0.13.82

## 0.11.88

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.87
- @sap-ux/fiori-freestyle-writer@2.5.64
- @sap-ux/launch-config@0.10.72
- @sap-ux/odata-service-writer@0.29.29
- @sap-ux/project-access@1.35.11
- @sap-ux/telemetry@0.6.83
- @sap-ux/odata-service-inquirer@2.19.3
- @sap-ux/annotation-generator@0.4.33
- @sap-ux/axios-extension@1.25.18
- @sap-ux/cap-config-writer@0.12.74
- @sap-ux/fiori-generator-shared@0.13.82
- @sap-ux/ui5-application-inquirer@0.16.39

## 0.11.87

_Released: 2026-03-04T11:44:41Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.86
- @sap-ux/fiori-freestyle-writer@2.5.63
- @sap-ux/odata-service-inquirer@2.19.2

## 0.11.86

_Released: 2026-03-04T10:34:42Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.85
- @sap-ux/odata-service-inquirer@2.19.2

## 0.11.85

_Released: 2026-03-04T09:03:38Z_

### Patch Changes

- @sap-ux/annotation-generator@0.4.32
- @sap-ux/fiori-elements-writer@2.8.84
- @sap-ux/fiori-freestyle-writer@2.5.62
- @sap-ux/odata-service-inquirer@2.19.2

## 0.11.84

_Released: 2026-03-03T20:14:02Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.83
- @sap-ux/odata-service-inquirer@2.19.2

## 0.11.83

_Released: 2026-03-03T08:27:12Z_

### Patch Changes

- Updated dependencies [4af92b5]
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/odata-service-inquirer@2.19.2
    - @sap-ux/odata-service-writer@0.29.28
    - @sap-ux/fiori-elements-writer@2.8.82

## 0.11.82

_Released: 2026-02-27T17:32:57Z_

### Patch Changes

- Updated dependencies [bda1120]
    - @sap-ux/odata-service-inquirer@2.19.1

## 0.11.81

_Released: 2026-02-27T16:28:36Z_

### Patch Changes

- Updated dependencies [698fd9e]
    - @sap-ux/odata-service-inquirer@2.19.0

## 0.11.80

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/odata-service-inquirer@2.18.13
    - @sap-ux/odata-service-writer@0.29.28
    - @sap-ux/axios-extension@1.25.17
    - @sap-ux/project-access@1.35.10
    - @sap-ux/fiori-elements-writer@2.8.81
    - @sap-ux/fiori-freestyle-writer@2.5.62
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/annotation-generator@0.4.31
    - @sap-ux/cap-config-writer@0.12.73
    - @sap-ux/launch-config@0.10.71
    - @sap-ux/telemetry@0.6.82
    - @sap-ux/ui5-application-inquirer@0.16.38

## 0.11.79

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/ui5-application-inquirer@0.16.37
    - @sap-ux/fiori-freestyle-writer@2.5.61
    - @sap-ux/fiori-generator-shared@0.13.80
    - @sap-ux/odata-service-inquirer@2.18.12
    - @sap-ux/fiori-elements-writer@2.8.80
    - @sap-ux/odata-service-writer@0.29.27
    - @sap-ux/cap-config-writer@0.12.72
    - @sap-ux/launch-config@0.10.70
    - @sap-ux/store@1.5.8
    - @sap-ux/telemetry@0.6.81
    - @sap-ux/annotation-generator@0.4.30

## 0.11.78

_Released: 2026-02-25T12:30:29Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.79
- @sap-ux/odata-service-inquirer@2.18.11

## 0.11.77

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- Updated dependencies [fd8de2b]
- Updated dependencies [c043712]
    - @sap-ux/launch-config@0.10.69
    - @sap-ux/axios-extension@1.25.16
    - @sap-ux/project-access@1.35.9
    - @sap-ux/fiori-generator-shared@0.13.79
    - @sap-ux/odata-service-inquirer@2.18.11
    - @sap-ux/odata-service-writer@0.29.26
    - @sap-ux/ui5-application-inquirer@0.16.36
    - @sap-ux/annotation-generator@0.4.29
    - @sap-ux/cap-config-writer@0.12.71
    - @sap-ux/fiori-elements-writer@2.8.78
    - @sap-ux/telemetry@0.6.80
    - @sap-ux/fiori-freestyle-writer@2.5.60

## 0.11.76

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- Updated dependencies [0ecc5f1]
- Updated dependencies [cc1c422]
    - @sap-ux/project-access@1.35.8
    - @sap-ux/annotation-generator@0.4.28
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/cap-config-writer@0.12.70
    - @sap-ux/fiori-elements-writer@2.8.77
    - @sap-ux/fiori-generator-shared@0.13.78
    - @sap-ux/launch-config@0.10.68
    - @sap-ux/odata-service-inquirer@2.18.10
    - @sap-ux/odata-service-writer@0.29.25
    - @sap-ux/telemetry@0.6.79
    - @sap-ux/ui5-application-inquirer@0.16.35
    - @sap-ux/fiori-freestyle-writer@2.5.59

## 0.11.75

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.76
- @sap-ux/fiori-freestyle-writer@2.5.58
- @sap-ux/launch-config@0.10.67
- @sap-ux/odata-service-writer@0.29.24
- @sap-ux/project-access@1.35.7
- @sap-ux/telemetry@0.6.78
- @sap-ux/odata-service-inquirer@2.18.9
- @sap-ux/annotation-generator@0.4.27
- @sap-ux/axios-extension@1.25.15
- @sap-ux/cap-config-writer@0.12.69
- @sap-ux/fiori-generator-shared@0.13.77
- @sap-ux/ui5-application-inquirer@0.16.34

## 0.11.74

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- ff634b0: fix(deps): update dependency @sap-ux/edmx-parser to v0.9.8
- d588c26: fix(deps): update dependency rimraf to v6.1.3
- Updated dependencies [ff634b0]
- Updated dependencies [d588c26]
    - @sap-ux/odata-service-inquirer@2.18.8
    - @sap-ux/odata-service-writer@0.29.23
    - @sap-ux/feature-toggle@0.3.7
    - @sap-ux/ui5-application-inquirer@0.16.33
    - @sap-ux/fiori-elements-writer@2.8.75
    - @sap-ux/fiori-freestyle-writer@2.5.57
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/fiori-generator-shared@0.13.76

## 0.11.73

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/cap-config-writer@0.12.68
    - @sap-ux/fiori-elements-writer@2.8.74
    - @sap-ux/fiori-freestyle-writer@2.5.56
    - @sap-ux/fiori-generator-shared@0.13.76
    - @sap-ux/launch-config@0.10.66
    - @sap-ux/odata-service-inquirer@2.18.7
    - @sap-ux/odata-service-writer@0.29.22
    - @sap-ux/store@1.5.7
    - @sap-ux/ui5-application-inquirer@0.16.32
    - @sap-ux/telemetry@0.6.77
    - @sap-ux/annotation-generator@0.4.26

## 0.11.72

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- Updated dependencies [c94cc8e]
- Updated dependencies [bb310dc]
- Updated dependencies [e5bc3ca]
    - @sap-ux/fiori-generator-shared@0.13.75
    - @sap-ux/cap-config-writer@0.12.67
    - @sap-ux/fiori-elements-writer@2.8.73
    - @sap-ux/fiori-freestyle-writer@2.5.55
    - @sap-ux/odata-service-writer@0.29.21
    - @sap-ux/project-access@1.35.6
    - @sap-ux/ui5-application-inquirer@0.16.31
    - @sap-ux/ui5-info@0.13.13
    - @sap-ux/odata-service-inquirer@2.18.6
    - @sap-ux/telemetry@0.6.76
    - @sap-ux/annotation-generator@0.4.25
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/launch-config@0.10.65

## 0.11.71

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/odata-service-inquirer@2.18.5
    - @sap-ux/odata-service-writer@0.29.20
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/project-access@1.35.5
    - @sap-ux/fiori-elements-writer@2.8.72
    - @sap-ux/fiori-freestyle-writer@2.5.54
    - @sap-ux/fiori-generator-shared@0.13.74
    - @sap-ux/annotation-generator@0.4.24
    - @sap-ux/cap-config-writer@0.12.66
    - @sap-ux/launch-config@0.10.64
    - @sap-ux/telemetry@0.6.75
    - @sap-ux/ui5-application-inquirer@0.16.30

## 0.11.70

_Released: 2026-02-17T01:38:30Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.71
- @sap-ux/fiori-freestyle-writer@2.5.53
- @sap-ux/annotation-generator@0.4.23
- @sap-ux/odata-service-inquirer@2.18.4

## 0.11.69

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/axios-extension@1.25.13
    - @sap-ux/fiori-generator-shared@0.13.73
    - @sap-ux/odata-service-inquirer@2.18.4
    - @sap-ux/telemetry@0.6.74
    - @sap-ux/odata-service-writer@0.29.19
    - @sap-ux/cap-config-writer@0.12.65
    - @sap-ux/fiori-elements-writer@2.8.70
    - @sap-ux/fiori-freestyle-writer@2.5.53
    - @sap-ux/ui5-application-inquirer@0.16.29

## 0.11.68

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- Updated dependencies [bda7356]
    - @sap-ux/axios-extension@1.25.12
    - @sap-ux/fiori-generator-shared@0.13.72
    - @sap-ux/odata-service-inquirer@2.18.3
    - @sap-ux/odata-service-writer@0.29.19
    - @sap-ux/fiori-elements-writer@2.8.69
    - @sap-ux/fiori-freestyle-writer@2.5.52
    - @sap-ux/launch-config@0.10.63
    - @sap-ux/project-access@1.35.4
    - @sap-ux/telemetry@0.6.73
    - @sap-ux/annotation-generator@0.4.22
    - @sap-ux/cap-config-writer@0.12.64
    - @sap-ux/ui5-application-inquirer@0.16.28

## 0.11.67

_Released: 2026-02-16T13:12:09Z_

### Patch Changes

- 1a922e7: adds option to prevent root package json updates for cap
- Updated dependencies [1a922e7]
    - @sap-ux/fiori-freestyle-writer@2.5.51
    - @sap-ux/fiori-elements-writer@2.8.68
    - @sap-ux/cap-config-writer@0.12.63
    - @sap-ux/odata-service-inquirer@2.18.2
    - @sap-ux/ui5-application-inquirer@0.16.27

## 0.11.66

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- Updated dependencies [9f94937]
    - @sap-ux/store@1.5.6
    - @sap-ux/fiori-generator-shared@0.13.71
    - @sap-ux/odata-service-inquirer@2.18.2
    - @sap-ux/telemetry@0.6.72
    - @sap-ux/cap-config-writer@0.12.62
    - @sap-ux/fiori-elements-writer@2.8.67
    - @sap-ux/fiori-freestyle-writer@2.5.50
    - @sap-ux/ui5-application-inquirer@0.16.27

## 0.11.65

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- Updated dependencies [346f09c]
    - @sap-ux/project-access@1.35.3
    - @sap-ux/annotation-generator@0.4.21
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/cap-config-writer@0.12.61
    - @sap-ux/fiori-elements-writer@2.8.66
    - @sap-ux/fiori-generator-shared@0.13.70
    - @sap-ux/launch-config@0.10.62
    - @sap-ux/odata-service-inquirer@2.18.1
    - @sap-ux/odata-service-writer@0.29.18
    - @sap-ux/telemetry@0.6.71
    - @sap-ux/ui5-application-inquirer@0.16.26
    - @sap-ux/fiori-freestyle-writer@2.5.49

## 0.11.64

_Released: 2026-02-12T12:53:37Z_

### Patch Changes

- Updated dependencies [bb5eea0]
    - @sap-ux/odata-service-inquirer@2.18.0

## 0.11.63

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- Updated dependencies [d2b772d]
    - @sap-ux/project-access@1.35.2
    - @sap-ux/annotation-generator@0.4.20
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/cap-config-writer@0.12.60
    - @sap-ux/fiori-elements-writer@2.8.65
    - @sap-ux/fiori-generator-shared@0.13.69
    - @sap-ux/launch-config@0.10.61
    - @sap-ux/odata-service-inquirer@2.17.3
    - @sap-ux/odata-service-writer@0.29.17
    - @sap-ux/telemetry@0.6.70
    - @sap-ux/ui5-application-inquirer@0.16.25
    - @sap-ux/fiori-freestyle-writer@2.5.48

## 0.11.62

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/odata-service-inquirer@2.17.2
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/btp-utils@1.1.8
    - @sap-ux/telemetry@0.6.69
    - @sap-ux/ui5-info@0.13.12
    - @sap-ux/fiori-generator-shared@0.13.68
    - @sap-ux/odata-service-writer@0.29.16
    - @sap-ux/ui5-application-inquirer@0.16.24
    - @sap-ux/fiori-elements-writer@2.8.64
    - @sap-ux/fiori-freestyle-writer@2.5.47
    - @sap-ux/launch-config@0.10.60
    - @sap-ux/project-access@1.35.1
    - @sap-ux/annotation-generator@0.4.19
    - @sap-ux/cap-config-writer@0.12.59

## 0.11.61

_Released: 2026-02-10T21:03:43Z_

### Patch Changes

- Updated dependencies [3795bb2]
    - @sap-ux/annotation-generator@0.4.18
    - @sap-ux/fiori-elements-writer@2.8.63
    - @sap-ux/fiori-freestyle-writer@2.5.46
    - @sap-ux/odata-service-inquirer@2.17.1

## 0.11.60

_Released: 2026-02-10T17:22:04Z_

### Patch Changes

- 2bffca7: Refactor eslint config to use mjs extension in project templates
- Updated dependencies [2bffca7]
    - @sap-ux/fiori-freestyle-writer@2.5.46
    - @sap-ux/fiori-elements-writer@2.8.62
    - @sap-ux/odata-service-inquirer@2.17.1

## 0.11.59

_Released: 2026-02-09T16:13:03Z_

### Patch Changes

- 8c61352: fiori project templates clean eslint warning re @typescript-eslint/no-empty-function
- Updated dependencies [8c61352]
    - @sap-ux/fiori-freestyle-writer@2.5.45
    - @sap-ux/odata-service-inquirer@2.17.1

## 0.11.58

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- Updated dependencies [1ad56d1]
    - @sap-ux/odata-service-inquirer@2.17.1
    - @sap-ux/ui5-application-inquirer@0.16.23

## 0.11.57

_Released: 2026-02-09T11:21:43Z_

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/odata-service-inquirer@2.17.0
    - @sap-ux/project-access@1.35.0
    - @sap-ux/ui5-application-inquirer@0.16.22
    - @sap-ux/annotation-generator@0.4.17
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/cap-config-writer@0.12.58
    - @sap-ux/fiori-elements-writer@2.8.61
    - @sap-ux/fiori-generator-shared@0.13.67
    - @sap-ux/launch-config@0.10.59
    - @sap-ux/odata-service-writer@0.29.15
    - @sap-ux/telemetry@0.6.68
    - @sap-ux/fiori-freestyle-writer@2.5.44

## 0.11.56

_Released: 2026-02-09T10:08:59Z_

### Patch Changes

- Updated dependencies [14e914a]
    - @sap-ux/odata-service-inquirer@2.16.11
    - @sap-ux/fiori-elements-writer@2.8.60
    - @sap-ux/fiori-freestyle-writer@2.5.43

## 0.11.55

_Released: 2026-02-07T13:20:19Z_

### Patch Changes

- Updated dependencies [722266d]
    - @sap-ux/odata-service-inquirer@2.16.10

## 0.11.54

_Released: 2026-02-06T10:18:27Z_

### Patch Changes

- Updated dependencies [ac865af]
    - @sap-ux/odata-service-inquirer@2.16.9

## 0.11.53

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- Updated dependencies [467e6aa]
    - @sap-ux/project-access@1.34.7
    - @sap-ux/annotation-generator@0.4.16
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/cap-config-writer@0.12.57
    - @sap-ux/fiori-elements-writer@2.8.60
    - @sap-ux/fiori-generator-shared@0.13.66
    - @sap-ux/launch-config@0.10.58
    - @sap-ux/odata-service-inquirer@2.16.8
    - @sap-ux/odata-service-writer@0.29.14
    - @sap-ux/telemetry@0.6.67
    - @sap-ux/ui5-application-inquirer@0.16.21
    - @sap-ux/fiori-freestyle-writer@2.5.43

## 0.11.52

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- 9a96150: Unhide value helps download during generation.
- Updated dependencies [38e215e]
- Updated dependencies [9a96150]
    - @sap-ux/store@1.5.5
    - @sap-ux/odata-service-inquirer@2.16.7
    - @sap-ux/fiori-generator-shared@0.13.65
    - @sap-ux/telemetry@0.6.66
    - @sap-ux/cap-config-writer@0.12.56
    - @sap-ux/fiori-elements-writer@2.8.59
    - @sap-ux/fiori-freestyle-writer@2.5.42
    - @sap-ux/ui5-application-inquirer@0.16.20

## 0.11.51

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- Updated dependencies [83e3b70]
    - @sap-ux/store@1.5.4
    - @sap-ux/fiori-generator-shared@0.13.64
    - @sap-ux/odata-service-inquirer@2.16.6
    - @sap-ux/telemetry@0.6.65
    - @sap-ux/cap-config-writer@0.12.55
    - @sap-ux/fiori-elements-writer@2.8.58
    - @sap-ux/fiori-freestyle-writer@2.5.41
    - @sap-ux/ui5-application-inquirer@0.16.19

## 0.11.50

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/cap-config-writer@0.12.54
    - @sap-ux/fiori-elements-writer@2.8.57
    - @sap-ux/fiori-freestyle-writer@2.5.40
    - @sap-ux/fiori-generator-shared@0.13.63
    - @sap-ux/odata-service-writer@0.29.13
    - @sap-ux/project-access@1.34.6
    - @sap-ux/ui5-application-inquirer@0.16.18
    - @sap-ux/ui5-info@0.13.11
    - @sap-ux/odata-service-inquirer@2.16.5
    - @sap-ux/telemetry@0.6.64
    - @sap-ux/annotation-generator@0.4.15
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/launch-config@0.10.57

## 0.11.49

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- 9f11dd2: chore - address audit issues
- Updated dependencies [9f11dd2]
    - @sap-ux/odata-service-inquirer@2.16.4
    - @sap-ux/feature-toggle@0.3.6
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/ui5-application-inquirer@0.16.17
    - @sap-ux/fiori-elements-writer@2.8.56
    - @sap-ux/fiori-freestyle-writer@2.5.39
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/fiori-generator-shared@0.13.62
    - @sap-ux/telemetry@0.6.63
    - @sap-ux/odata-service-writer@0.29.12
    - @sap-ux/cap-config-writer@0.12.53

## 0.11.48

_Released: 2026-02-04T15:08:32Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.55
- @sap-ux/odata-service-inquirer@2.16.3

## 0.11.47

_Released: 2026-02-04T14:42:07Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.54
- @sap-ux/fiori-freestyle-writer@2.5.38
- @sap-ux/odata-service-inquirer@2.16.3

## 0.11.46

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/axios-extension@1.25.9
    - @sap-ux/odata-service-inquirer@2.16.3
    - @sap-ux/odata-service-writer@0.29.12
    - @sap-ux/project-access@1.34.5
    - @sap-ux/fiori-generator-shared@0.13.61
    - @sap-ux/fiori-elements-writer@2.8.53
    - @sap-ux/fiori-freestyle-writer@2.5.37
    - @sap-ux/annotation-generator@0.4.14
    - @sap-ux/cap-config-writer@0.12.52
    - @sap-ux/launch-config@0.10.56
    - @sap-ux/telemetry@0.6.62
    - @sap-ux/ui5-application-inquirer@0.16.16

## 0.11.45

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- ea7a16c: Fix Extend lodash vulnerability
- Updated dependencies [ea7a16c]
    - @sap-ux/axios-extension@1.25.8
    - @sap-ux/fiori-elements-writer@2.8.52
    - @sap-ux/fiori-freestyle-writer@2.5.36
    - @sap-ux/odata-service-writer@0.29.11
    - @sap-ux/ui5-application-inquirer@0.16.15
    - @sap-ux/fiori-generator-shared@0.13.60
    - @sap-ux/odata-service-inquirer@2.16.2
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/cap-config-writer@0.12.51
    - @sap-ux/launch-config@0.10.55
    - @sap-ux/project-access@1.34.4
    - @sap-ux/store@1.5.3
    - @sap-ux/telemetry@0.6.61
    - @sap-ux/ui5-info@0.13.10
    - @sap-ux/annotation-generator@0.4.13

## 0.11.44

_Released: 2026-01-30T10:53:11Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.51
- @sap-ux/odata-service-inquirer@2.16.1

## 0.11.43

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- 6d71400: Changes to support v4.01 odata services
- Updated dependencies [6d71400]
    - @sap-ux/odata-service-writer@0.29.10
    - @sap-ux/project-access@1.34.3
    - @sap-ux/ui5-info@0.13.9
    - @sap-ux/annotation-generator@0.4.12
    - @sap-ux/fiori-elements-writer@2.8.50
    - @sap-ux/fiori-freestyle-writer@2.5.35
    - @sap-ux/odata-service-inquirer@2.16.1
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/cap-config-writer@0.12.50
    - @sap-ux/fiori-generator-shared@0.13.59
    - @sap-ux/launch-config@0.10.54
    - @sap-ux/telemetry@0.6.60
    - @sap-ux/ui5-application-inquirer@0.16.14

## 0.11.42

_Released: 2026-01-29T13:15:38Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.49
- @sap-ux/odata-service-inquirer@2.16.0

## 0.11.41

_Released: 2026-01-28T15:52:09Z_

### Patch Changes

- Updated dependencies [92244b8]
    - @sap-ux/odata-service-inquirer@2.16.0

## 0.11.40

_Released: 2026-01-28T12:56:39Z_

### Patch Changes

- Updated dependencies [1d3e398]
    - @sap-ux/odata-service-inquirer@2.15.0

## 0.11.39

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- Updated dependencies [be6ea11]
    - @sap-ux/store@1.5.2
    - @sap-ux/fiori-generator-shared@0.13.58
    - @sap-ux/odata-service-inquirer@2.14.19
    - @sap-ux/telemetry@0.6.59
    - @sap-ux/fiori-elements-writer@2.8.48
    - @sap-ux/fiori-freestyle-writer@2.5.34
    - @sap-ux/cap-config-writer@0.12.49
    - @sap-ux/ui5-application-inquirer@0.16.13

## 0.11.38

_Released: 2026-01-26T13:25:41Z_

### Patch Changes

- Updated dependencies [4368c00]
    - @sap-ux/fiori-elements-writer@2.8.47
    - @sap-ux/odata-service-inquirer@2.14.18

## 0.11.37

_Released: 2026-01-26T09:14:13Z_

### Patch Changes

- Updated dependencies [0492325]
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/fiori-generator-shared@0.13.57
    - @sap-ux/odata-service-inquirer@2.14.18
    - @sap-ux/odata-service-writer@0.29.9

## 0.11.36

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- Updated dependencies [c707af1]
    - @sap-ux/telemetry@0.6.58
    - @sap-ux/fiori-generator-shared@0.13.57
    - @sap-ux/odata-service-inquirer@2.14.17
    - @sap-ux/cap-config-writer@0.12.48
    - @sap-ux/fiori-elements-writer@2.8.46
    - @sap-ux/fiori-freestyle-writer@2.5.33
    - @sap-ux/ui5-application-inquirer@0.16.12

## 0.11.35

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- d11943d: fix(deps): update dependency i18next to v25.8.0
- Updated dependencies [d11943d]
    - @sap-ux/cap-config-writer@0.12.47
    - @sap-ux/fiori-elements-writer@2.8.45
    - @sap-ux/fiori-freestyle-writer@2.5.32
    - @sap-ux/fiori-generator-shared@0.13.56
    - @sap-ux/launch-config@0.10.53
    - @sap-ux/odata-service-inquirer@2.14.16
    - @sap-ux/odata-service-writer@0.29.9
    - @sap-ux/ui5-application-inquirer@0.16.11
    - @sap-ux/annotation-generator@0.4.11

## 0.11.34

_Released: 2026-01-23T14:04:48Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.44
- @sap-ux/fiori-freestyle-writer@2.5.31
- @sap-ux/odata-service-inquirer@2.14.15

## 0.11.33

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- Updated dependencies [32f8644]
    - @sap-ux/store@1.5.1
    - @sap-ux/fiori-generator-shared@0.13.55
    - @sap-ux/odata-service-inquirer@2.14.15
    - @sap-ux/telemetry@0.6.57
    - @sap-ux/cap-config-writer@0.12.46
    - @sap-ux/fiori-elements-writer@2.8.43
    - @sap-ux/fiori-freestyle-writer@2.5.30
    - @sap-ux/ui5-application-inquirer@0.16.10

## 0.11.32

_Released: 2026-01-23T10:10:07Z_

### Patch Changes

- Updated dependencies [e746e10]
    - @sap-ux/odata-service-inquirer@2.14.14

## 0.11.31

_Released: 2026-01-22T13:16:27Z_

### Patch Changes

- Updated dependencies [a90c3e7]
    - @sap-ux/odata-service-inquirer@2.14.13

## 0.11.30

_Released: 2026-01-21T17:53:12Z_

### Patch Changes

- Updated dependencies [f31a340]
    - @sap-ux/odata-service-inquirer@2.14.12

## 0.11.29

_Released: 2026-01-21T14:01:11Z_

### Patch Changes

- Updated dependencies [43a86e2]
    - @sap-ux/odata-service-inquirer@2.14.11

## 0.11.28

_Released: 2026-01-20T14:28:12Z_

### Patch Changes

- Updated dependencies [33d92e4]
    - @sap-ux/odata-service-inquirer@2.14.10

## 0.11.27

_Released: 2026-01-20T12:48:23Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.42
- @sap-ux/odata-service-inquirer@2.14.9

## 0.11.26

_Released: 2026-01-20T12:04:18Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.41
- @sap-ux/odata-service-inquirer@2.14.9

## 0.11.25

_Released: 2026-01-20T11:22:57Z_

### Patch Changes

- Updated dependencies [090cdec]
    - @sap-ux/odata-service-inquirer@2.14.9

## 0.11.24

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- Updated dependencies [9aad34c]
    - @sap-ux/ui5-info@0.13.8
    - @sap-ux/launch-config@0.10.52
    - @sap-ux/ui5-application-inquirer@0.16.9
    - @sap-ux/odata-service-inquirer@2.14.8

## 0.11.23

_Released: 2026-01-16T14:56:13Z_

### Patch Changes

- Updated dependencies [7597059]
    - @sap-ux/odata-service-inquirer@2.14.7

## 0.11.22

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- Updated dependencies [be67fc4]
    - @sap-ux/project-access@1.34.2
    - @sap-ux/fiori-elements-writer@2.8.40
    - @sap-ux/fiori-freestyle-writer@2.5.29
    - @sap-ux/launch-config@0.10.51
    - @sap-ux/odata-service-writer@0.29.8
    - @sap-ux/telemetry@0.6.56
    - @sap-ux/annotation-generator@0.4.10
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/cap-config-writer@0.12.45
    - @sap-ux/fiori-generator-shared@0.13.54
    - @sap-ux/odata-service-inquirer@2.14.6
    - @sap-ux/ui5-application-inquirer@0.16.8

## 0.11.21

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- Updated dependencies [c9fd939]
    - @sap-ux/store@1.5.0
    - @sap-ux/fiori-generator-shared@0.13.53
    - @sap-ux/odata-service-inquirer@2.14.5
    - @sap-ux/telemetry@0.6.55
    - @sap-ux/cap-config-writer@0.12.44
    - @sap-ux/fiori-elements-writer@2.8.39
    - @sap-ux/fiori-freestyle-writer@2.5.28
    - @sap-ux/ui5-application-inquirer@0.16.7

## 0.11.20

_Released: 2026-01-16T10:16:49Z_

### Patch Changes

- Updated dependencies [4ec10e4]
    - @sap-ux/odata-service-inquirer@2.14.4

## 0.11.19

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- 55ac9f0: enable generation of OPA5 tests based on project spec
- Updated dependencies [55ac9f0]
    - @sap-ux/fiori-elements-writer@2.8.38
    - @sap-ux/project-access@1.34.1
    - @sap-ux/odata-service-inquirer@2.14.3
    - @sap-ux/fiori-freestyle-writer@2.5.27
    - @sap-ux/annotation-generator@0.4.9
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/cap-config-writer@0.12.43
    - @sap-ux/fiori-generator-shared@0.13.52
    - @sap-ux/launch-config@0.10.50
    - @sap-ux/odata-service-writer@0.29.7
    - @sap-ux/telemetry@0.6.54
    - @sap-ux/ui5-application-inquirer@0.16.6

## 0.11.18

_Released: 2026-01-15T12:16:35Z_

### Patch Changes

- @sap-ux/annotation-generator@0.4.8
- @sap-ux/fiori-elements-writer@2.8.37
- @sap-ux/fiori-freestyle-writer@2.5.26
- @sap-ux/odata-service-inquirer@2.14.2

## 0.11.17

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- Updated dependencies [b132944]
    - @sap-ux/project-access@1.34.0
    - @sap-ux/fiori-elements-writer@2.8.36
    - @sap-ux/fiori-freestyle-writer@2.5.26
    - @sap-ux/annotation-generator@0.4.7
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/cap-config-writer@0.12.42
    - @sap-ux/fiori-generator-shared@0.13.51
    - @sap-ux/launch-config@0.10.49
    - @sap-ux/odata-service-inquirer@2.14.2
    - @sap-ux/odata-service-writer@0.29.6
    - @sap-ux/telemetry@0.6.53
    - @sap-ux/ui5-application-inquirer@0.16.5

## 0.11.16

_Released: 2026-01-13T18:24:08Z_

### Patch Changes

- Updated dependencies [5d2a018]
    - @sap-ux/odata-service-inquirer@2.14.1

## 0.11.15

_Released: 2026-01-13T10:50:18Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.35
- @sap-ux/odata-service-inquirer@2.14.0

## 0.11.14

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- f13d1c2: CAP project selection now searches parent directories and supports autocomplete in CLI
- Updated dependencies [f13d1c2]
    - @sap-ux/odata-service-inquirer@2.14.0
    - @sap-ux/project-access@1.33.2
    - @sap-ux/annotation-generator@0.4.6
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/cap-config-writer@0.12.41
    - @sap-ux/fiori-generator-shared@0.13.50
    - @sap-ux/launch-config@0.10.48
    - @sap-ux/odata-service-writer@0.29.5
    - @sap-ux/telemetry@0.6.52
    - @sap-ux/ui5-application-inquirer@0.16.4
    - @sap-ux/fiori-elements-writer@2.8.34
    - @sap-ux/fiori-freestyle-writer@2.5.25

## 0.11.13

_Released: 2026-01-12T09:10:27Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.33
- @sap-ux/fiori-freestyle-writer@2.5.24
- @sap-ux/annotation-generator@0.4.5
- @sap-ux/odata-service-inquirer@2.13.10

## 0.11.12

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/odata-service-inquirer@2.13.10
    - @sap-ux/fiori-elements-writer@2.8.32
    - @sap-ux/annotation-generator@0.4.4
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/project-access@1.33.1
    - @sap-ux/launch-config@0.10.47
    - @sap-ux/fiori-freestyle-writer@2.5.24
    - @sap-ux/fiori-generator-shared@0.13.49
    - @sap-ux/odata-service-writer@0.29.4
    - @sap-ux/ui5-application-inquirer@0.16.3
    - @sap-ux/cap-config-writer@0.12.40
    - @sap-ux/telemetry@0.6.51

## 0.11.11

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- 2204ad3: fix(deps): update dependencies @sap-ux/annotation-converter to v0.10.19 and @sap-ux/vocabularies-types to v0.14.5
- Updated dependencies [2204ad3]
    - @sap-ux/odata-service-inquirer@2.13.9
    - @sap-ux/annotation-generator@0.4.3
    - @sap-ux/odata-service-writer@0.29.3
    - @sap-ux/axios-extension@1.25.5
    - @sap-ux/fiori-elements-writer@2.8.31
    - @sap-ux/fiori-freestyle-writer@2.5.23
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/ui5-application-inquirer@0.16.2

## 0.11.10

_Released: 2026-01-07T16:03:58Z_

### Patch Changes

- Updated dependencies [4e0f204]
    - @sap-ux/axios-extension@1.25.4
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/odata-service-inquirer@2.13.8
    - @sap-ux/odata-service-writer@0.29.2

## 0.11.9

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.13.7
- @sap-ux/ui5-application-inquirer@0.16.1

## 0.11.8

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- 03598eb: Remove codeAssist support during project generation prompts and writing.
- Updated dependencies [03598eb]
    - @sap-ux/ui5-application-inquirer@0.16.0
    - @sap-ux/fiori-freestyle-writer@2.5.22
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/ui5-info@0.13.7
    - @sap-ux/odata-service-inquirer@2.13.6
    - @sap-ux/cap-config-writer@0.12.39
    - @sap-ux/fiori-elements-writer@2.8.30
    - @sap-ux/launch-config@0.10.46

## 0.11.7

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- 62bb798: set conflicter option
- Updated dependencies [62bb798]
    - @sap-ux/fiori-generator-shared@0.13.47
    - @sap-ux/cap-config-writer@0.12.38
    - @sap-ux/fiori-elements-writer@2.8.29
    - @sap-ux/fiori-freestyle-writer@2.5.21
    - @sap-ux/odata-service-inquirer@2.13.5
    - @sap-ux/ui5-application-inquirer@0.15.53

## 0.11.6

_Released: 2025-12-23T18:45:16Z_

### Patch Changes

- d24f36d: refactor: update ESLint configuration to remove unnecessary `defineConfig` usage
- Updated dependencies [d24f36d]
    - @sap-ux/fiori-elements-writer@2.8.28
    - @sap-ux/fiori-freestyle-writer@2.5.20
    - @sap-ux/odata-service-inquirer@2.13.4

## 0.11.5

_Released: 2025-12-22T17:36:43Z_

### Patch Changes

- Updated dependencies [14a1bc2]
    - @sap-ux/axios-extension@1.25.3
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/odata-service-inquirer@2.13.4
    - @sap-ux/odata-service-writer@0.29.2

## 0.11.4

_Released: 2025-12-19T15:33:24Z_

### Patch Changes

- dad2bd7: Write Eslint 9 flat config for new project. Replace eslint-plugin-fiori-custom with @sap-ux/eslint-plugin-fiori-tools
- Updated dependencies [dad2bd7]
    - @sap-ux/fiori-freestyle-writer@2.5.19
    - @sap-ux/fiori-elements-writer@2.8.27
    - @sap-ux/odata-service-inquirer@2.13.3

## 0.11.3

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
    - @sap-ux/project-access@1.33.0
    - @sap-ux/axios-extension@1.25.2
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/cap-config-writer@0.12.37
    - @sap-ux/fiori-elements-writer@2.8.26
    - @sap-ux/fiori-freestyle-writer@2.5.18
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/launch-config@0.10.45
    - @sap-ux/odata-service-inquirer@2.13.3
    - @sap-ux/store@1.4.2
    - @sap-ux/telemetry@0.6.50
    - @sap-ux/ui5-info@0.13.6
    - @sap-ux/annotation-generator@0.4.2
    - @sap-ux/odata-service-writer@0.29.2
    - @sap-ux/ui5-application-inquirer@0.15.52

## 0.11.2

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/ui5-application-inquirer@0.15.51
    - @sap-ux/fiori-freestyle-writer@2.5.17
    - @sap-ux/odata-service-inquirer@2.13.2
    - @sap-ux/fiori-elements-writer@2.8.25
    - @sap-ux/annotation-generator@0.4.1
    - @sap-ux/odata-service-writer@0.29.1
    - @sap-ux/axios-extension@1.25.1
    - @sap-ux/project-access@1.32.17
    - @sap-ux/telemetry@0.6.49
    - @sap-ux/ui5-info@0.13.5
    - @sap-ux/store@1.4.1
    - @sap-ux/fiori-generator-shared@0.13.45
    - @sap-ux/cap-config-writer@0.12.36
    - @sap-ux/launch-config@0.10.44
    - @sap-ux/btp-utils@1.1.6

## 0.11.1

_Released: 2025-12-18T14:44:52Z_

### Patch Changes

- Updated dependencies [cda79d4]
    - @sap-ux/odata-service-inquirer@2.13.1

## 0.11.0

_Released: 2025-12-18T13:13:52Z_

### Minor Changes

- 691ab27: Prompt user to download value helps for V4 services with associated value helps. Add downloaded value helps as multiple metadata files alongside the service in the generated project.

### Patch Changes

- Updated dependencies [691ab27]
    - @sap-ux/odata-service-inquirer@2.13.0
    - @sap-ux/odata-service-writer@0.29.0
    - @sap-ux/fiori-elements-writer@2.8.24
    - @sap-ux/fiori-freestyle-writer@2.5.16
    - @sap-ux/ui5-application-inquirer@0.15.50

## 0.10.0

_Released: 2025-12-18T08:56:52Z_

### Minor Changes

- 5287327: Updated @sap-ux/annotation-converter to version 0.10.9 and @sap-ux/vocabularies-types to version 0.13.2 across multiple packages. These changes ensure that the latest versions with potential fixes and enhancements are used.

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/odata-service-inquirer@2.12.0
    - @sap-ux/annotation-generator@0.4.0
    - @sap-ux/odata-service-writer@0.28.0
    - @sap-ux/axios-extension@1.25.0
    - @sap-ux/fiori-elements-writer@2.8.23
    - @sap-ux/fiori-freestyle-writer@2.5.15
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/ui5-application-inquirer@0.15.49

## 0.9.19

_Released: 2025-12-17T11:17:40Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.22
- @sap-ux/fiori-freestyle-writer@2.5.14
- @sap-ux/odata-service-inquirer@2.11.22

## 0.9.18

_Released: 2025-12-16T13:10:35Z_

### Patch Changes

- Updated dependencies [7db4f79]
    - @sap-ux/fiori-elements-writer@2.8.21
    - @sap-ux/odata-service-inquirer@2.11.22

## 0.9.17

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- Updated dependencies [ba58398]
    - @sap-ux/store@1.4.0
    - @sap-ux/odata-service-inquirer@2.11.22
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/telemetry@0.6.48
    - @sap-ux/cap-config-writer@0.12.35
    - @sap-ux/fiori-elements-writer@2.8.20
    - @sap-ux/fiori-freestyle-writer@2.5.13
    - @sap-ux/ui5-application-inquirer@0.15.48

## 0.9.16

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/ui5-application-inquirer@0.15.47
    - @sap-ux/fiori-freestyle-writer@2.5.12
    - @sap-ux/fiori-generator-shared@0.13.43
    - @sap-ux/odata-service-inquirer@2.11.21
    - @sap-ux/fiori-elements-writer@2.8.19
    - @sap-ux/annotation-generator@0.3.85
    - @sap-ux/fiori-tools-settings@0.2.3
    - @sap-ux/odata-service-writer@0.27.38
    - @sap-ux/cap-config-writer@0.12.34
    - @sap-ux/axios-extension@1.24.6
    - @sap-ux/feature-toggle@0.3.5
    - @sap-ux/project-access@1.32.16
    - @sap-ux/launch-config@0.10.43
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/telemetry@0.6.47
    - @sap-ux/ui5-info@0.13.4
    - @sap-ux/store@1.3.5

## 0.9.15

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- Updated dependencies [7217d7d]
    - @sap-ux/project-access@1.32.15
    - @sap-ux/annotation-generator@0.3.84
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/cap-config-writer@0.12.33
    - @sap-ux/fiori-generator-shared@0.13.42
    - @sap-ux/launch-config@0.10.42
    - @sap-ux/odata-service-inquirer@2.11.20
    - @sap-ux/odata-service-writer@0.27.37
    - @sap-ux/telemetry@0.6.46
    - @sap-ux/ui5-application-inquirer@0.15.46
    - @sap-ux/fiori-elements-writer@2.8.18
    - @sap-ux/fiori-freestyle-writer@2.5.11

## 0.9.14

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- Updated dependencies [e1647fe]
    - @sap-ux/odata-service-writer@0.27.36
    - @sap-ux/fiori-elements-writer@2.8.17
    - @sap-ux/fiori-freestyle-writer@2.5.10
    - @sap-ux/odata-service-inquirer@2.11.19
    - @sap-ux/ui5-application-inquirer@0.15.45

## 0.9.13

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- Updated dependencies [4bdced0]
    - @sap-ux/project-access@1.32.14
    - @sap-ux/annotation-generator@0.3.83
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/cap-config-writer@0.12.32
    - @sap-ux/fiori-generator-shared@0.13.41
    - @sap-ux/launch-config@0.10.41
    - @sap-ux/odata-service-inquirer@2.11.18
    - @sap-ux/odata-service-writer@0.27.35
    - @sap-ux/telemetry@0.6.45
    - @sap-ux/ui5-application-inquirer@0.15.44
    - @sap-ux/fiori-elements-writer@2.8.16
    - @sap-ux/fiori-freestyle-writer@2.5.9

## 0.9.12

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- Updated dependencies [985223a]
    - @sap-ux/project-access@1.32.13
    - @sap-ux/annotation-generator@0.3.82
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/cap-config-writer@0.12.31
    - @sap-ux/fiori-generator-shared@0.13.40
    - @sap-ux/launch-config@0.10.40
    - @sap-ux/odata-service-inquirer@2.11.17
    - @sap-ux/odata-service-writer@0.27.34
    - @sap-ux/telemetry@0.6.44
    - @sap-ux/ui5-application-inquirer@0.15.43
    - @sap-ux/fiori-elements-writer@2.8.15
    - @sap-ux/fiori-freestyle-writer@2.5.8

## 0.9.11

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues
- Updated dependencies [037a430]
    - @sap-ux/odata-service-inquirer@2.11.16
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/telemetry@0.6.43
    - @sap-ux/store@1.3.4
    - @sap-ux/annotation-generator@0.3.81
    - @sap-ux/fiori-generator-shared@0.13.39
    - @sap-ux/odata-service-writer@0.27.33
    - @sap-ux/fiori-elements-writer@2.8.14
    - @sap-ux/cap-config-writer@0.12.30
    - @sap-ux/fiori-freestyle-writer@2.5.7
    - @sap-ux/ui5-application-inquirer@0.15.42

## 0.9.10

_Released: 2025-12-08T11:51:00Z_

### Patch Changes

- Updated dependencies [f71a139]
    - @sap-ux/axios-extension@1.24.4
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/odata-service-inquirer@2.11.15
    - @sap-ux/odata-service-writer@0.27.33

## 0.9.9

_Released: 2025-12-05T13:00:51Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.13
- @sap-ux/odata-service-inquirer@2.11.14

## 0.9.8

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- Updated dependencies [d202c17]
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/cap-config-writer@0.12.29
    - @sap-ux/fiori-elements-writer@2.8.12
    - @sap-ux/fiori-freestyle-writer@2.5.6
    - @sap-ux/odata-service-inquirer@2.11.14
    - @sap-ux/ui5-application-inquirer@0.15.41

## 0.9.7

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- Updated dependencies [45fe64e]
    - @sap-ux/project-access@1.32.12
    - @sap-ux/annotation-generator@0.3.80
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/cap-config-writer@0.12.28
    - @sap-ux/fiori-generator-shared@0.13.37
    - @sap-ux/launch-config@0.10.39
    - @sap-ux/odata-service-inquirer@2.11.13
    - @sap-ux/odata-service-writer@0.27.33
    - @sap-ux/telemetry@0.6.42
    - @sap-ux/ui5-application-inquirer@0.15.40
    - @sap-ux/fiori-elements-writer@2.8.11
    - @sap-ux/fiori-freestyle-writer@2.5.5

## 0.9.6

_Released: 2025-12-04T09:20:42Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.79
- @sap-ux/fiori-elements-writer@2.8.10
- @sap-ux/odata-service-inquirer@2.11.12

## 0.9.5

_Released: 2025-12-01T15:39:41Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.9
- @sap-ux/odata-service-inquirer@2.11.12

## 0.9.4

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- Updated dependencies [07725fe]
    - @sap-ux/project-access@1.32.11
    - @sap-ux/fiori-elements-writer@2.8.8
    - @sap-ux/fiori-freestyle-writer@2.5.4
    - @sap-ux/annotation-generator@0.3.78
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/cap-config-writer@0.12.27
    - @sap-ux/fiori-generator-shared@0.13.36
    - @sap-ux/launch-config@0.10.38
    - @sap-ux/odata-service-inquirer@2.11.12
    - @sap-ux/odata-service-writer@0.27.32
    - @sap-ux/telemetry@0.6.41
    - @sap-ux/ui5-application-inquirer@0.15.39

## 0.9.3

_Released: 2025-11-26T16:43:07Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.7
- @sap-ux/odata-service-inquirer@2.11.11

## 0.9.2

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/odata-service-writer@0.27.31
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/fiori-elements-writer@2.8.6
    - @sap-ux/fiori-freestyle-writer@2.5.3
    - @sap-ux/odata-service-inquirer@2.11.11
    - @sap-ux/fiori-generator-shared@0.13.35
    - @sap-ux/launch-config@0.10.37
    - @sap-ux/project-access@1.32.10
    - @sap-ux/telemetry@0.6.40
    - @sap-ux/ui5-application-inquirer@0.15.38
    - @sap-ux/annotation-generator@0.3.77
    - @sap-ux/cap-config-writer@0.12.26

## 0.9.1

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- Updated dependencies [1c45a4d]
    - @sap-ux/ui5-info@0.13.3
    - @sap-ux/launch-config@0.10.36
    - @sap-ux/ui5-application-inquirer@0.15.37
    - @sap-ux/odata-service-inquirer@2.11.10

## 0.9.0

_Released: 2025-11-26T11:04:55Z_

### Minor Changes

- cefffb1: Do not ask the user if they want to use code assist with their generated project or not.

## 0.8.9

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- 597834f: chore - update "@sap-ux/annotation-converter": "0.10.8" and "@sap-ux/vocabularies-types": "0.13.1"
- Updated dependencies [597834f]
    - @sap-ux/odata-service-inquirer@2.11.9
    - @sap-ux/annotation-generator@0.3.76
    - @sap-ux/fiori-elements-writer@2.8.5
    - @sap-ux/ui5-application-inquirer@0.15.36

## 0.8.8

_Released: 2025-11-25T13:50:42Z_

### Patch Changes

- 127e3b5: Fix npm install for CAP when adding first app so that preview works after install.

## 0.8.7

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- Updated dependencies [7c09c8e]
- Updated dependencies [1c13c9c]
    - @sap-ux/project-access@1.32.9
    - @sap-ux/cap-config-writer@0.12.25
    - @sap-ux/annotation-generator@0.3.75
    - @sap-ux/axios-extension@1.24.2
    - @sap-ux/fiori-generator-shared@0.13.34
    - @sap-ux/launch-config@0.10.35
    - @sap-ux/odata-service-inquirer@2.11.8
    - @sap-ux/odata-service-writer@0.27.30
    - @sap-ux/telemetry@0.6.39
    - @sap-ux/ui5-application-inquirer@0.15.35
    - @sap-ux/fiori-elements-writer@2.8.4
    - @sap-ux/fiori-freestyle-writer@2.5.2

## 0.8.6

_Released: 2025-11-19T18:58:06Z_

### Patch Changes

- Updated dependencies [5eb784b]
    - @sap-ux/odata-service-inquirer@2.11.7

## 0.8.5

_Released: 2025-11-18T22:51:59Z_

### Patch Changes

- 1357412: add error handling for store read and writes
- Updated dependencies [1357412]
    - @sap-ux/odata-service-inquirer@2.11.6

## 0.8.4

_Released: 2025-11-15T17:01:08Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.3
- @sap-ux/odata-service-inquirer@2.11.5

## 0.8.3

_Released: 2025-11-14T07:12:13Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.2
- @sap-ux/odata-service-inquirer@2.11.5

## 0.8.2

_Released: 2025-11-12T16:47:06Z_

### Patch Changes

- 744fa93: Updating @ui5/cli references to v4 and align version
- Updated dependencies [744fa93]
    - @sap-ux/fiori-freestyle-writer@2.5.1
    - @sap-ux/fiori-elements-writer@2.8.1
    - @sap-ux/odata-service-inquirer@2.11.5

## 0.8.1

_Released: 2025-11-12T10:01:42Z_

### Patch Changes

- Updated dependencies [caff0ca]
    - @sap-ux/odata-service-inquirer@2.11.5

## 0.8.0

_Released: 2025-11-10T14:56:50Z_

### Minor Changes

- aa2c7df: Bump specVersion

### Patch Changes

- Updated dependencies [aa2c7df]
    - @sap-ux/fiori-freestyle-writer@2.5.0
    - @sap-ux/fiori-elements-writer@2.8.0
    - @sap-ux/odata-service-inquirer@2.11.4

## 0.7.61

_Released: 2025-11-07T14:33:42Z_

### Patch Changes

- Updated dependencies [2e75589]
    - @sap-ux/odata-service-inquirer@2.11.4

## 0.7.60

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- fef7496: Bump fallback versions
- Updated dependencies [fef7496]
    - @sap-ux/ui5-info@0.13.2
    - @sap-ux/launch-config@0.10.34
    - @sap-ux/ui5-application-inquirer@0.15.34
    - @sap-ux/odata-service-inquirer@2.11.3

## 0.7.59

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- Updated dependencies [56235f8]
    - @sap-ux/telemetry@0.6.38
    - @sap-ux/fiori-generator-shared@0.13.33
    - @sap-ux/odata-service-inquirer@2.11.2
    - @sap-ux/cap-config-writer@0.12.24
    - @sap-ux/fiori-elements-writer@2.7.37
    - @sap-ux/fiori-freestyle-writer@2.4.61
    - @sap-ux/ui5-application-inquirer@0.15.33

## 0.7.58

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- Updated dependencies [cfe9c13]
    - @sap-ux/ui5-application-inquirer@0.15.32
    - @sap-ux/fiori-freestyle-writer@2.4.60
    - @sap-ux/fiori-generator-shared@0.13.32
    - @sap-ux/odata-service-inquirer@2.11.1
    - @sap-ux/fiori-elements-writer@2.7.36
    - @sap-ux/annotation-generator@0.3.74
    - @sap-ux/fiori-tools-settings@0.2.2
    - @sap-ux/odata-service-writer@0.27.29
    - @sap-ux/cap-config-writer@0.12.23
    - @sap-ux/feature-toggle@0.3.4
    - @sap-ux/project-access@1.32.8
    - @sap-ux/launch-config@0.10.33
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/telemetry@0.6.37
    - @sap-ux/ui5-info@0.13.1
    - @sap-ux/store@1.3.3
    - @sap-ux/axios-extension@1.24.2

## 0.7.57

_Released: 2025-11-04T14:07:00Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.73
- @sap-ux/fiori-elements-writer@2.7.35
- @sap-ux/odata-service-inquirer@2.11.0

## 0.7.56

_Released: 2025-11-03T15:21:45Z_

### Patch Changes

- 10a3b57: Adds a system store warning to password input, add new prompt (default false) whether to store the credentials for new system / existing system on reauth and a relevant breadcrumb.
- Updated dependencies [10a3b57]
    - @sap-ux/odata-service-inquirer@2.11.0

## 0.7.55

_Released: 2025-11-03T10:50:00Z_

### Patch Changes

- Updated dependencies [4ddcff3]
    - @sap-ux/odata-service-inquirer@2.10.0
    - @sap-ux/ui5-application-inquirer@0.15.31

## 0.7.54

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- Updated dependencies [cc65eec]
    - @sap-ux/store@1.3.2
    - @sap-ux/fiori-generator-shared@0.13.31
    - @sap-ux/odata-service-inquirer@2.9.14
    - @sap-ux/telemetry@0.6.36
    - @sap-ux/cap-config-writer@0.12.22
    - @sap-ux/fiori-elements-writer@2.7.34
    - @sap-ux/fiori-freestyle-writer@2.4.59
    - @sap-ux/ui5-application-inquirer@0.15.30

## 0.7.53

_Released: 2025-10-30T10:09:21Z_

### Patch Changes

- Updated dependencies [3253294]
    - @sap-ux/axios-extension@1.24.1
    - @sap-ux/fiori-generator-shared@0.13.30
    - @sap-ux/odata-service-inquirer@2.9.13

## 0.7.52

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- Updated dependencies [ae8dbc6]
    - @sap-ux/store@1.3.1
    - @sap-ux/fiori-generator-shared@0.13.30
    - @sap-ux/odata-service-inquirer@2.9.12
    - @sap-ux/telemetry@0.6.35
    - @sap-ux/cap-config-writer@0.12.21
    - @sap-ux/fiori-elements-writer@2.7.33
    - @sap-ux/fiori-freestyle-writer@2.4.58
    - @sap-ux/ui5-application-inquirer@0.15.29

## 0.7.51

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- Updated dependencies [36b0f19]
    - @sap-ux/store@1.3.0
    - @sap-ux/odata-service-inquirer@2.9.11
    - @sap-ux/fiori-generator-shared@0.13.29
    - @sap-ux/telemetry@0.6.34
    - @sap-ux/cap-config-writer@0.12.20
    - @sap-ux/fiori-elements-writer@2.7.32
    - @sap-ux/fiori-freestyle-writer@2.4.57
    - @sap-ux/ui5-application-inquirer@0.15.28

## 0.7.50

_Released: 2025-10-28T13:36:39Z_

### Patch Changes

- Updated dependencies [cdeb18b]
    - @sap-ux/axios-extension@1.24.0
    - @sap-ux/fiori-generator-shared@0.13.28
    - @sap-ux/odata-service-inquirer@2.9.10

## 0.7.49

_Released: 2025-10-28T11:21:49Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.31
- @sap-ux/odata-service-inquirer@2.9.9

## 0.7.48

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- Updated dependencies [d895232]
    - @sap-ux/project-access@1.32.7
    - @sap-ux/annotation-generator@0.3.72
    - @sap-ux/axios-extension@1.23.1
    - @sap-ux/cap-config-writer@0.12.19
    - @sap-ux/fiori-generator-shared@0.13.28
    - @sap-ux/launch-config@0.10.32
    - @sap-ux/odata-service-inquirer@2.9.9
    - @sap-ux/odata-service-writer@0.27.28
    - @sap-ux/telemetry@0.6.33
    - @sap-ux/ui5-application-inquirer@0.15.27
    - @sap-ux/fiori-elements-writer@2.7.30
    - @sap-ux/fiori-freestyle-writer@2.4.56

## 0.7.47

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- fa9580c: chore - Rimraf upgrade
- Updated dependencies [fa9580c]
    - @sap-ux/feature-toggle@0.3.3
    - @sap-ux/fiori-elements-writer@2.7.29
    - @sap-ux/axios-extension@1.23.1
    - @sap-ux/odata-service-inquirer@2.9.8
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/ui5-application-inquirer@0.15.26

## 0.7.46

_Released: 2025-10-22T10:38:40Z_

### Patch Changes

- Updated dependencies [1b5d459]
    - @sap-ux/odata-service-inquirer@2.9.7

## 0.7.45

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- Updated dependencies [ea0a942]
    - @sap-ux/project-access@1.32.6
    - @sap-ux/annotation-generator@0.3.71
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/cap-config-writer@0.12.18
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/launch-config@0.10.31
    - @sap-ux/odata-service-inquirer@2.9.6
    - @sap-ux/odata-service-writer@0.27.27
    - @sap-ux/telemetry@0.6.32
    - @sap-ux/ui5-application-inquirer@0.15.25
    - @sap-ux/fiori-elements-writer@2.7.28
    - @sap-ux/fiori-freestyle-writer@2.4.55

## 0.7.44

_Released: 2025-10-21T11:09:37Z_

### Patch Changes

- fbe6acc: Fix for updated systems not saved

## 0.7.43

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- Updated dependencies [06bc541]
    - @sap-ux/odata-service-inquirer@2.9.5
    - @sap-ux/ui5-application-inquirer@0.15.24

## 0.7.42

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- Updated dependencies [c5d7915]
    - @sap-ux/project-access@1.32.5
    - @sap-ux/annotation-generator@0.3.70
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/cap-config-writer@0.12.17
    - @sap-ux/fiori-generator-shared@0.13.26
    - @sap-ux/launch-config@0.10.30
    - @sap-ux/odata-service-inquirer@2.9.4
    - @sap-ux/odata-service-writer@0.27.26
    - @sap-ux/telemetry@0.6.31
    - @sap-ux/ui5-application-inquirer@0.15.23
    - @sap-ux/fiori-elements-writer@2.7.27
    - @sap-ux/fiori-freestyle-writer@2.4.54

## 0.7.41

_Released: 2025-10-20T07:42:46Z_

### Patch Changes

- Updated dependencies [7b89529]
    - @sap-ux/odata-service-inquirer@2.9.3

## 0.7.40

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- Updated dependencies [f8c596d]
    - @sap-ux/store@1.2.1
    - @sap-ux/fiori-generator-shared@0.13.25
    - @sap-ux/odata-service-inquirer@2.9.2
    - @sap-ux/telemetry@0.6.30
    - @sap-ux/cap-config-writer@0.12.16
    - @sap-ux/fiori-elements-writer@2.7.26
    - @sap-ux/fiori-freestyle-writer@2.4.53
    - @sap-ux/ui5-application-inquirer@0.15.22

## 0.7.39

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- Updated dependencies [d4dabbd]
    - @sap-ux/fiori-generator-shared@0.13.24
    - @sap-ux/cap-config-writer@0.12.15
    - @sap-ux/fiori-elements-writer@2.7.25
    - @sap-ux/fiori-freestyle-writer@2.4.52
    - @sap-ux/odata-service-inquirer@2.9.1
    - @sap-ux/ui5-application-inquirer@0.15.21

## 0.7.38

_Released: 2025-10-15T16:45:46Z_

### Patch Changes

- Updated dependencies [4053369]
    - @sap-ux/odata-service-inquirer@2.9.0
    - @sap-ux/ui5-application-inquirer@0.15.20

## 0.7.37

_Released: 2025-10-15T14:30:03Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.24
- @sap-ux/odata-service-inquirer@2.8.13

## 0.7.36

_Released: 2025-10-15T11:57:34Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.69
- @sap-ux/fiori-elements-writer@2.7.23
- @sap-ux/odata-service-inquirer@2.8.13

## 0.7.35

_Released: 2025-10-14T21:48:08Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.22
- @sap-ux/odata-service-inquirer@2.8.13

## 0.7.34

_Released: 2025-10-14T14:20:59Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.68
- @sap-ux/fiori-elements-writer@2.7.21
- @sap-ux/odata-service-inquirer@2.8.13

## 0.7.33

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- bacaf93: Connections to Abap cloud will always use re-entrance tickets instead of UAA/OAuth2
- Updated dependencies [bacaf93]
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/store@1.2.0
    - @sap-ux/fiori-generator-shared@0.13.23
    - @sap-ux/odata-service-inquirer@2.8.13
    - @sap-ux/feature-toggle@0.3.2
    - @sap-ux/telemetry@0.6.29
    - @sap-ux/cap-config-writer@0.12.14
    - @sap-ux/fiori-elements-writer@2.7.20
    - @sap-ux/fiori-freestyle-writer@2.4.51
    - @sap-ux/ui5-application-inquirer@0.15.19

## 0.7.32

_Released: 2025-10-13T14:40:48Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.8.12
- @sap-ux/ui5-application-inquirer@0.15.18

## 0.7.31

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- Updated dependencies [bba16a6]
    - @sap-ux/ui5-info@0.13.0
    - @sap-ux/launch-config@0.10.29
    - @sap-ux/ui5-application-inquirer@0.15.17
    - @sap-ux/odata-service-inquirer@2.8.11

## 0.7.30

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- Updated dependencies [9e94382]
    - @sap-ux/fiori-elements-writer@2.7.19
    - @sap-ux/fiori-freestyle-writer@2.4.50
    - @sap-ux/odata-service-inquirer@2.8.10
    - @sap-ux/launch-config@0.10.28
    - @sap-ux/odata-service-writer@0.27.25
    - @sap-ux/project-access@1.32.4
    - @sap-ux/telemetry@0.6.28
    - @sap-ux/annotation-generator@0.3.67
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/cap-config-writer@0.12.13
    - @sap-ux/fiori-generator-shared@0.13.22
    - @sap-ux/ui5-application-inquirer@0.15.16

## 0.7.29

_Released: 2025-10-10T09:39:17Z_

### Patch Changes

- e015869: chore: patch inquirer dependency
- Updated dependencies [e015869]
    - @sap-ux/ui5-application-inquirer@0.15.15

## 0.7.28

_Released: 2025-10-08T13:16:50Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.66
- @sap-ux/fiori-elements-writer@2.7.18
- @sap-ux/odata-service-inquirer@2.8.9

## 0.7.27

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.8.9
- @sap-ux/telemetry@0.6.27
- @sap-ux/fiori-generator-shared@0.13.21
- @sap-ux/cap-config-writer@0.12.12
- @sap-ux/fiori-elements-writer@2.7.17
- @sap-ux/fiori-freestyle-writer@2.4.49
- @sap-ux/ui5-application-inquirer@0.15.14

## 0.7.26

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/ui5-application-inquirer@0.15.13
    - @sap-ux/fiori-freestyle-writer@2.4.48
    - @sap-ux/fiori-generator-shared@0.13.20
    - @sap-ux/odata-service-inquirer@2.8.8
    - @sap-ux/fiori-elements-writer@2.7.16
    - @sap-ux/annotation-generator@0.3.65
    - @sap-ux/fiori-tools-settings@0.2.1
    - @sap-ux/odata-service-writer@0.27.24
    - @sap-ux/cap-config-writer@0.12.11
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/project-access@1.32.3
    - @sap-ux/launch-config@0.10.27
    - @sap-ux/btp-utils@1.1.4
    - @sap-ux/telemetry@0.6.26
    - @sap-ux/ui5-info@0.12.4
    - @sap-ux/store@1.1.5

## 0.7.25

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.15
- @sap-ux/fiori-freestyle-writer@2.4.47
- @sap-ux/launch-config@0.10.26
- @sap-ux/odata-service-writer@0.27.23
- @sap-ux/project-access@1.32.2
- @sap-ux/telemetry@0.6.25
- @sap-ux/odata-service-inquirer@2.8.7
- @sap-ux/annotation-generator@0.3.64
- @sap-ux/axios-extension@1.22.9
- @sap-ux/cap-config-writer@0.12.10
- @sap-ux/fiori-generator-shared@0.13.19
- @sap-ux/ui5-application-inquirer@0.15.12

## 0.7.24

_Released: 2025-09-29T12:29:29Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.14
- @sap-ux/odata-service-inquirer@2.8.6

## 0.7.23

_Released: 2025-09-26T12:52:39Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.63
- @sap-ux/fiori-elements-writer@2.7.13
- @sap-ux/odata-service-inquirer@2.8.6

## 0.7.22

_Released: 2025-09-26T11:12:01Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.12
- @sap-ux/odata-service-inquirer@2.8.6

## 0.7.21

_Released: 2025-09-25T12:07:53Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.11
- @sap-ux/odata-service-inquirer@2.8.6

## 0.7.20

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/axios-extension@1.22.9
    - @sap-ux/fiori-generator-shared@0.13.18
    - @sap-ux/odata-service-inquirer@2.8.6
    - @sap-ux/telemetry@0.6.24
    - @sap-ux/cap-config-writer@0.12.9
    - @sap-ux/fiori-elements-writer@2.7.10
    - @sap-ux/fiori-freestyle-writer@2.4.46
    - @sap-ux/ui5-application-inquirer@0.15.11

## 0.7.19

_Released: 2025-09-23T16:06:33Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.62
- @sap-ux/fiori-elements-writer@2.7.9
- @sap-ux/odata-service-inquirer@2.8.5

## 0.7.18

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/odata-service-inquirer@2.8.5
    - @sap-ux/axios-extension@1.22.8
    - @sap-ux/btp-utils@1.1.2
    - @sap-ux/telemetry@0.6.23
    - @sap-ux/ui5-info@0.12.3
    - @sap-ux/fiori-generator-shared@0.13.17
    - @sap-ux/ui5-application-inquirer@0.15.10
    - @sap-ux/fiori-elements-writer@2.7.8
    - @sap-ux/fiori-freestyle-writer@2.4.45
    - @sap-ux/launch-config@0.10.25
    - @sap-ux/odata-service-writer@0.27.22
    - @sap-ux/project-access@1.32.1
    - @sap-ux/annotation-generator@0.3.61
    - @sap-ux/cap-config-writer@0.12.8

## 0.7.17

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- Updated dependencies [f9b4afe]
    - @sap-ux/project-access@1.32.0
    - @sap-ux/annotation-generator@0.3.60
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/cap-config-writer@0.12.7
    - @sap-ux/fiori-generator-shared@0.13.16
    - @sap-ux/launch-config@0.10.24
    - @sap-ux/odata-service-inquirer@2.8.4
    - @sap-ux/odata-service-writer@0.27.21
    - @sap-ux/telemetry@0.6.22
    - @sap-ux/ui5-application-inquirer@0.15.9
    - @sap-ux/fiori-elements-writer@2.7.7
    - @sap-ux/fiori-freestyle-writer@2.4.44

## 0.7.16

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- Updated dependencies [c385a76]
    - @sap-ux/project-access@1.31.0
    - @sap-ux/annotation-generator@0.3.59
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/cap-config-writer@0.12.6
    - @sap-ux/fiori-generator-shared@0.13.15
    - @sap-ux/launch-config@0.10.23
    - @sap-ux/odata-service-inquirer@2.8.3
    - @sap-ux/odata-service-writer@0.27.20
    - @sap-ux/telemetry@0.6.21
    - @sap-ux/ui5-application-inquirer@0.15.8
    - @sap-ux/fiori-elements-writer@2.7.6
    - @sap-ux/fiori-freestyle-writer@2.4.43

## 0.7.15

_Released: 2025-09-17T12:37:03Z_

### Patch Changes

- Updated dependencies [8e8d781]
    - @sap-ux/launch-config@0.10.22

## 0.7.14

_Released: 2025-09-16T20:04:56Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.58
- @sap-ux/fiori-elements-writer@2.7.5
- @sap-ux/odata-service-inquirer@2.8.2

## 0.7.13

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.4
- @sap-ux/fiori-freestyle-writer@2.4.42
- @sap-ux/launch-config@0.10.21
- @sap-ux/odata-service-writer@0.27.19
- @sap-ux/project-access@1.30.14
- @sap-ux/telemetry@0.6.20
- @sap-ux/odata-service-inquirer@2.8.2
- @sap-ux/annotation-generator@0.3.57
- @sap-ux/axios-extension@1.22.7
- @sap-ux/cap-config-writer@0.12.5
- @sap-ux/fiori-generator-shared@0.13.14
- @sap-ux/ui5-application-inquirer@0.15.7

## 0.7.12

_Released: 2025-09-12T07:38:54Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.56
- @sap-ux/fiori-elements-writer@2.7.3
- @sap-ux/odata-service-inquirer@2.8.1

## 0.7.11

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- Updated dependencies [3c094af]
    - @sap-ux/fiori-generator-shared@0.13.13
    - @sap-ux/cap-config-writer@0.12.4
    - @sap-ux/fiori-elements-writer@2.7.2
    - @sap-ux/fiori-freestyle-writer@2.4.41
    - @sap-ux/odata-service-inquirer@2.8.1
    - @sap-ux/ui5-application-inquirer@0.15.6

## 0.7.10

_Released: 2025-09-09T08:01:21Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.1
- @sap-ux/odata-service-inquirer@2.8.0

## 0.7.9

_Released: 2025-09-02T19:52:12Z_

### Patch Changes

- Updated dependencies [4d1d774]
    - @sap-ux/fiori-elements-writer@2.7.0
    - @sap-ux/odata-service-inquirer@2.8.0

## 0.7.8

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- Updated dependencies [04d2103]
    - @sap-ux/odata-service-inquirer@2.8.0
    - @sap-ux/feature-toggle@0.3.1
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/fiori-generator-shared@0.13.12
    - @sap-ux/ui5-application-inquirer@0.15.5

## 0.7.7

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- Updated dependencies [77c1459]
    - @sap-ux/store@1.1.4
    - @sap-ux/odata-service-inquirer@2.7.3
    - @sap-ux/telemetry@0.6.19
    - @sap-ux/fiori-generator-shared@0.13.12
    - @sap-ux/cap-config-writer@0.12.3
    - @sap-ux/fiori-elements-writer@2.6.5
    - @sap-ux/fiori-freestyle-writer@2.4.40
    - @sap-ux/ui5-application-inquirer@0.15.4

## 0.7.6

_Released: 2025-08-29T18:55:54Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.6.4
- @sap-ux/odata-service-inquirer@2.7.2

## 0.7.5

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- 4cfebaf: Update axios module
- Updated dependencies [4cfebaf]
    - @sap-ux/odata-service-inquirer@2.7.2
    - @sap-ux/axios-extension@1.22.6
    - @sap-ux/btp-utils@1.1.1
    - @sap-ux/telemetry@0.6.18
    - @sap-ux/ui5-info@0.12.2
    - @sap-ux/fiori-generator-shared@0.13.11
    - @sap-ux/ui5-application-inquirer@0.15.3
    - @sap-ux/fiori-elements-writer@2.6.3
    - @sap-ux/fiori-freestyle-writer@2.4.39
    - @sap-ux/launch-config@0.10.20
    - @sap-ux/odata-service-writer@0.27.18
    - @sap-ux/project-access@1.30.13
    - @sap-ux/annotation-generator@0.3.55
    - @sap-ux/cap-config-writer@0.12.2

## 0.7.4

_Released: 2025-08-26T14:19:56Z_

### Patch Changes

- 6e1008e: bugfix: Restrict Page Building Block support to UI5 version 1.136.0 and above for custom app
- Updated dependencies [6e1008e]
    - @sap-ux/odata-service-inquirer@2.7.1

## 0.7.3

_Released: 2025-08-26T10:18:25Z_

### Patch Changes

- Updated dependencies [2d11a6d]
    - @sap-ux/odata-service-inquirer@2.7.0

## 0.7.2

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- Updated dependencies [c6a0062]
    - @sap-ux/store@1.1.3
    - @sap-ux/odata-service-inquirer@2.6.1
    - @sap-ux/telemetry@0.6.17
    - @sap-ux/fiori-generator-shared@0.13.10
    - @sap-ux/cap-config-writer@0.12.1
    - @sap-ux/fiori-elements-writer@2.6.2
    - @sap-ux/fiori-freestyle-writer@2.4.38
    - @sap-ux/ui5-application-inquirer@0.15.2

## 0.7.1

_Released: 2025-08-20T14:17:32Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.6.1
- @sap-ux/fiori-freestyle-writer@2.4.37
- @sap-ux/odata-service-inquirer@2.6.0

## 0.7.0

_Released: 2025-08-20T09:55:47Z_

### Minor Changes

- 43f94eb: Add support for automatically including a Page Building Block when generating a custom page

### Patch Changes

- Updated dependencies [43f94eb]
    - @sap-ux/odata-service-inquirer@2.6.0
    - @sap-ux/fiori-elements-writer@2.6.0

## 0.6.24

_Released: 2025-08-19T15:08:38Z_

### Patch Changes

- Updated dependencies [8178b2b]
    - @sap-ux/cap-config-writer@0.12.0
    - @sap-ux/fiori-elements-writer@2.5.30
    - @sap-ux/fiori-freestyle-writer@2.4.36
    - @sap-ux/odata-service-inquirer@2.5.33
    - @sap-ux/ui5-application-inquirer@0.15.1

## 0.6.23

_Released: 2025-08-19T14:29:06Z_

### Patch Changes

- Updated dependencies [810d7eb]
    - @sap-ux/annotation-generator@0.3.54
    - @sap-ux/fiori-elements-writer@2.5.29
    - @sap-ux/odata-service-inquirer@2.5.33

## 0.6.22

_Released: 2025-08-19T12:23:05Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.53
- @sap-ux/fiori-elements-writer@2.5.28
- @sap-ux/odata-service-inquirer@2.5.33

## 0.6.21

_Released: 2025-08-15T14:43:36Z_

### Patch Changes

- Updated dependencies [7772a11]
    - @sap-ux/ui5-application-inquirer@0.15.1

## 0.6.20

_Released: 2025-08-14T15:20:59Z_

### Patch Changes

- 55bb22e: updates cap projects to use npm workspaces by default
- Updated dependencies [55bb22e]
    - @sap-ux/ui5-application-inquirer@0.15.0
    - @sap-ux/cap-config-writer@0.11.0
    - @sap-ux/fiori-freestyle-writer@2.4.35
    - @sap-ux/fiori-elements-writer@2.5.27
    - @sap-ux/odata-service-inquirer@2.5.33

## 0.6.19

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- 178dbea: sanitize ignoreCertError (singular) configration option to ignoreCertErrors (plural)
- Updated dependencies [178dbea]
    - @sap-ux/ui5-application-inquirer@0.14.39
    - @sap-ux/fiori-freestyle-writer@2.4.34
    - @sap-ux/odata-service-inquirer@2.5.33
    - @sap-ux/fiori-elements-writer@2.5.26
    - @sap-ux/odata-service-writer@0.27.17
    - @sap-ux/launch-config@0.10.19
    - @sap-ux/project-access@1.30.12
    - @sap-ux/telemetry@0.6.16
    - @sap-ux/annotation-generator@0.3.52
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/cap-config-writer@0.10.27
    - @sap-ux/fiori-generator-shared@0.13.9

## 0.6.18

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.51
- @sap-ux/fiori-elements-writer@2.5.25
- @sap-ux/project-access@1.30.11
- @sap-ux/odata-service-inquirer@2.5.32
- @sap-ux/axios-extension@1.22.5
- @sap-ux/cap-config-writer@0.10.26
- @sap-ux/fiori-generator-shared@0.13.8
- @sap-ux/launch-config@0.10.18
- @sap-ux/odata-service-writer@0.27.16
- @sap-ux/telemetry@0.6.15
- @sap-ux/ui5-application-inquirer@0.14.38
- @sap-ux/fiori-freestyle-writer@2.4.33

## 0.6.17

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.5.31
- @sap-ux/ui5-application-inquirer@0.14.37

## 0.6.16

_Released: 2025-08-12T07:55:40Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.24
- @sap-ux/odata-service-inquirer@2.5.30

## 0.6.15

_Released: 2025-08-11T13:59:55Z_

### Patch Changes

- 944af3e: Update all UI5 OPA test runner HTML files to use relative resource paths instead of absolute paths
- Updated dependencies [944af3e]
    - @sap-ux/fiori-elements-writer@2.5.23
    - @sap-ux/odata-service-inquirer@2.5.30
    - @sap-ux/fiori-freestyle-writer@2.4.32

## 0.6.14

_Released: 2025-08-07T14:27:31Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.22
- @sap-ux/odata-service-inquirer@2.5.30

## 0.6.13

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- Updated dependencies [18a5ee2]
    - @sap-ux/telemetry@0.6.14
    - @sap-ux/fiori-generator-shared@0.13.7
    - @sap-ux/odata-service-inquirer@2.5.30
    - @sap-ux/cap-config-writer@0.10.25
    - @sap-ux/fiori-elements-writer@2.5.21
    - @sap-ux/fiori-freestyle-writer@2.4.31
    - @sap-ux/ui5-application-inquirer@0.14.36

## 0.6.12

_Released: 2025-08-05T13:27:24Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.20
- @sap-ux/odata-service-inquirer@2.5.29

## 0.6.11

_Released: 2025-08-01T13:45:39Z_

### Patch Changes

- 9f10a60: Use `ZLOCAL` to determine local packages and multiple minor bug fixes
- Updated dependencies [9f10a60]
    - @sap-ux/odata-service-inquirer@2.5.29
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/fiori-generator-shared@0.13.6

## 0.6.10

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.19
- @sap-ux/fiori-freestyle-writer@2.4.30
- @sap-ux/launch-config@0.10.17
- @sap-ux/odata-service-writer@0.27.15
- @sap-ux/project-access@1.30.10
- @sap-ux/telemetry@0.6.13
- @sap-ux/odata-service-inquirer@2.5.28
- @sap-ux/annotation-generator@0.3.50
- @sap-ux/axios-extension@1.22.4
- @sap-ux/cap-config-writer@0.10.24
- @sap-ux/fiori-generator-shared@0.13.6
- @sap-ux/ui5-application-inquirer@0.14.35

## 0.6.9

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- Updated dependencies [9fa7f0b]
    - @sap-ux/odata-service-inquirer@2.5.27
    - @sap-ux/ui5-application-inquirer@0.14.34

## 0.6.8

_Released: 2025-07-31T09:29:51Z_

### Patch Changes

- b63a36e: update "@sap/service-provider-apis": "2.1.9"

## 0.6.7

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- @sap-ux/project-access@1.30.9
- @sap-ux/annotation-generator@0.3.49
- @sap-ux/axios-extension@1.22.4
- @sap-ux/cap-config-writer@0.10.23
- @sap-ux/fiori-generator-shared@0.13.5
- @sap-ux/launch-config@0.10.16
- @sap-ux/odata-service-inquirer@2.5.26
- @sap-ux/odata-service-writer@0.27.14
- @sap-ux/telemetry@0.6.12
- @sap-ux/ui5-application-inquirer@0.14.33
- @sap-ux/fiori-elements-writer@2.5.18
- @sap-ux/fiori-freestyle-writer@2.4.29

## 0.6.6

_Released: 2025-07-29T14:20:47Z_

### Patch Changes

- d5cb2a3: remove single quotes from test script paths for Windows compatibility
- Updated dependencies [d5cb2a3]
    - @sap-ux/fiori-freestyle-writer@2.4.28
    - @sap-ux/odata-service-inquirer@2.5.25

## 0.6.5

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- Updated dependencies [4e0bd83]
    - @sap-ux/project-access@1.30.8
    - @sap-ux/annotation-generator@0.3.48
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/cap-config-writer@0.10.22
    - @sap-ux/fiori-generator-shared@0.13.4
    - @sap-ux/launch-config@0.10.15
    - @sap-ux/odata-service-inquirer@2.5.25
    - @sap-ux/odata-service-writer@0.27.13
    - @sap-ux/telemetry@0.6.11
    - @sap-ux/ui5-application-inquirer@0.14.32
    - @sap-ux/fiori-elements-writer@2.5.17
    - @sap-ux/fiori-freestyle-writer@2.4.27

## 0.6.4

_Released: 2025-07-28T21:20:33Z_

### Patch Changes

- Updated dependencies [2cae662]
    - @sap-ux/annotation-generator@0.3.47
    - @sap-ux/odata-service-inquirer@2.5.24
    - @sap-ux/fiori-elements-writer@2.5.16

## 0.6.3

_Released: 2025-07-28T08:36:50Z_

### Patch Changes

- Updated dependencies [ffac61c]
    - @sap-ux/odata-service-inquirer@2.5.23
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/fiori-generator-shared@0.13.3

## 0.6.2

_Released: 2025-07-25T11:40:41Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.15
- @sap-ux/fiori-freestyle-writer@2.4.26
- @sap-ux/odata-service-inquirer@2.5.22

## 0.6.1

_Released: 2025-07-24T16:48:49Z_

### Patch Changes

- eedfc47: updates FioriAppGeneratorPromptSettings

## 0.6.0

_Released: 2025-07-24T09:25:40Z_

### Minor Changes

- 089b56f: updates extension types and extends prompt options in sub gens

## 0.5.30

_Released: 2025-07-23T09:52:23Z_

### Patch Changes

- Updated dependencies [45bbe6c]
    - @sap-ux/odata-service-inquirer@2.5.22

## 0.5.29

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- ca44076: move headless AppConfig type and associated types to fiori gen shared module
- Updated dependencies [ca44076]
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/cap-config-writer@0.10.21
    - @sap-ux/fiori-elements-writer@2.5.14
    - @sap-ux/fiori-freestyle-writer@2.4.25
    - @sap-ux/odata-service-inquirer@2.5.21
    - @sap-ux/ui5-application-inquirer@0.14.31

## 0.5.28

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- Updated dependencies [07d4e25]
    - @sap-ux/ui5-info@0.12.1
    - @sap-ux/launch-config@0.10.14
    - @sap-ux/ui5-application-inquirer@0.14.30
    - @sap-ux/odata-service-inquirer@2.5.20

## 0.5.27

_Released: 2025-07-17T13:47:26Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.5.19

## 0.5.26

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.5.18
- @sap-ux/ui5-application-inquirer@0.14.29

## 0.5.25

_Released: 2025-07-11T15:10:00Z_

### Patch Changes

- Updated dependencies [a1f282f]
    - @sap-ux/ui5-application-inquirer@0.14.28
    - @sap-ux/odata-service-inquirer@2.5.17

## 0.5.24

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- Updated dependencies [d75db00]
    - @sap-ux/fiori-generator-shared@0.13.2
    - @sap-ux/cap-config-writer@0.10.20
    - @sap-ux/fiori-elements-writer@2.5.13
    - @sap-ux/fiori-freestyle-writer@2.4.24
    - @sap-ux/odata-service-inquirer@2.5.16
    - @sap-ux/ui5-application-inquirer@0.14.27

## 0.5.23

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- Updated dependencies [58cdce6]
    - @sap-ux/project-access@1.30.7
    - @sap-ux/annotation-generator@0.3.46
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/cap-config-writer@0.10.19
    - @sap-ux/fiori-generator-shared@0.13.1
    - @sap-ux/launch-config@0.10.13
    - @sap-ux/odata-service-inquirer@2.5.15
    - @sap-ux/odata-service-writer@0.27.12
    - @sap-ux/telemetry@0.6.10
    - @sap-ux/ui5-application-inquirer@0.14.26
    - @sap-ux/fiori-elements-writer@2.5.12
    - @sap-ux/fiori-freestyle-writer@2.4.23

## 0.5.22

_Released: 2025-07-08T09:34:21Z_

### Patch Changes

- 63f1eb7: Update translation bookmark

## 0.5.21

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- Updated dependencies [58abe82]
    - @sap-ux/fiori-generator-shared@0.13.0
    - @sap-ux/cap-config-writer@0.10.18
    - @sap-ux/fiori-elements-writer@2.5.11
    - @sap-ux/fiori-freestyle-writer@2.4.22
    - @sap-ux/odata-service-inquirer@2.5.14
    - @sap-ux/ui5-application-inquirer@0.14.25

## 0.5.20

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/ui5-application-inquirer@0.14.24
    - @sap-ux/fiori-freestyle-writer@2.4.21
    - @sap-ux/fiori-generator-shared@0.12.16
    - @sap-ux/odata-service-inquirer@2.5.13
    - @sap-ux/fiori-elements-writer@2.5.10
    - @sap-ux/odata-service-writer@0.27.11
    - @sap-ux/cap-config-writer@0.10.17
    - @sap-ux/launch-config@0.10.12
    - @sap-ux/store@1.1.2
    - @sap-ux/telemetry@0.6.9
    - @sap-ux/annotation-generator@0.3.45

## 0.5.19

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.9
- @sap-ux/fiori-freestyle-writer@2.4.20
- @sap-ux/launch-config@0.10.11
- @sap-ux/odata-service-writer@0.27.10
- @sap-ux/project-access@1.30.6
- @sap-ux/telemetry@0.6.8
- @sap-ux/odata-service-inquirer@2.5.12
- @sap-ux/annotation-generator@0.3.44
- @sap-ux/axios-extension@1.22.3
- @sap-ux/cap-config-writer@0.10.16
- @sap-ux/fiori-generator-shared@0.12.15
- @sap-ux/ui5-application-inquirer@0.14.23

## 0.5.18

_Released: 2025-07-03T13:23:41Z_

### Patch Changes

- Updated dependencies [a41030c]
    - @sap-ux/odata-service-inquirer@2.5.11

## 0.5.17

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- Updated dependencies [7a4543e]
    - @sap-ux/project-access@1.30.5
    - @sap-ux/annotation-generator@0.3.43
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/cap-config-writer@0.10.15
    - @sap-ux/fiori-generator-shared@0.12.14
    - @sap-ux/launch-config@0.10.10
    - @sap-ux/odata-service-inquirer@2.5.10
    - @sap-ux/odata-service-writer@0.27.9
    - @sap-ux/telemetry@0.6.7
    - @sap-ux/ui5-application-inquirer@0.14.22
    - @sap-ux/fiori-elements-writer@2.5.8
    - @sap-ux/fiori-freestyle-writer@2.4.19

## 0.5.16

_Released: 2025-07-03T11:40:24Z_

### Patch Changes

- Updated dependencies [d152617]
    - @sap-ux/ui5-application-inquirer@0.14.21

## 0.5.15

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
    - @sap-ux/ui5-application-inquirer@0.14.20
    - @sap-ux/fiori-freestyle-writer@2.4.18
    - @sap-ux/fiori-generator-shared@0.12.13
    - @sap-ux/odata-service-inquirer@2.5.9
    - @sap-ux/fiori-elements-writer@2.5.7
    - @sap-ux/odata-service-writer@0.27.8
    - @sap-ux/cap-config-writer@0.10.14
    - @sap-ux/launch-config@0.10.9

## 0.5.14

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- Updated dependencies [f75b89d]
    - @sap-ux/project-access@1.30.4
    - @sap-ux/annotation-generator@0.3.42
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/cap-config-writer@0.10.13
    - @sap-ux/fiori-generator-shared@0.12.12
    - @sap-ux/launch-config@0.10.8
    - @sap-ux/odata-service-inquirer@2.5.8
    - @sap-ux/odata-service-writer@0.27.7
    - @sap-ux/telemetry@0.6.6
    - @sap-ux/ui5-application-inquirer@0.14.19
    - @sap-ux/fiori-elements-writer@2.5.6
    - @sap-ux/fiori-freestyle-writer@2.4.17

## 0.5.13

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- Updated dependencies [77b3b22]
    - @sap-ux/odata-service-inquirer@2.5.7
    - @sap-ux/store@1.1.1
    - @sap-ux/telemetry@0.6.5
    - @sap-ux/fiori-generator-shared@0.12.11
    - @sap-ux/cap-config-writer@0.10.12
    - @sap-ux/fiori-elements-writer@2.5.5
    - @sap-ux/fiori-freestyle-writer@2.4.16
    - @sap-ux/ui5-application-inquirer@0.14.18

## 0.5.12

_Released: 2025-06-26T09:58:33Z_

### Patch Changes

- Updated dependencies [bac9dbc]
    - @sap-ux/launch-config@0.10.7

## 0.5.11

_Released: 2025-06-25T10:51:12Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.5.6
- @sap-ux/ui5-application-inquirer@0.14.17

## 0.5.10

_Released: 2025-06-24T15:00:12Z_

### Patch Changes

- 15c1608: correct launch config start scripts for virtual endpoints
- Updated dependencies [15c1608]
    - @sap-ux/launch-config@0.10.6

## 0.5.9

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- Updated dependencies [4fef16a]
    - @sap-ux/fiori-generator-shared@0.12.10
    - @sap-ux/cap-config-writer@0.10.11
    - @sap-ux/fiori-elements-writer@2.5.4
    - @sap-ux/fiori-freestyle-writer@2.4.15
    - @sap-ux/odata-service-inquirer@2.5.5
    - @sap-ux/ui5-application-inquirer@0.14.16

## 0.5.8

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- Updated dependencies [f9ea9e3]
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/odata-service-inquirer@2.5.4
    - @sap-ux/project-access@1.30.3
    - @sap-ux/annotation-generator@0.3.41
    - @sap-ux/cap-config-writer@0.10.10
    - @sap-ux/fiori-generator-shared@0.12.9
    - @sap-ux/launch-config@0.10.5
    - @sap-ux/odata-service-writer@0.27.6
    - @sap-ux/telemetry@0.6.4
    - @sap-ux/ui5-application-inquirer@0.14.15
    - @sap-ux/fiori-elements-writer@2.5.3
    - @sap-ux/fiori-freestyle-writer@2.4.14

## 0.5.7

_Released: 2025-06-23T22:19:01Z_

### Patch Changes

- Updated dependencies [14214a3]
    - @sap-ux/axios-extension@1.22.2
    - @sap-ux/odata-service-inquirer@2.5.3

## 0.5.6

_Released: 2025-06-19T13:43:32Z_

### Patch Changes

- 5529c63: adds preview settings to external service state

## 0.5.5

_Released: 2025-06-19T10:31:56Z_

### Patch Changes

- Updated dependencies [a9f1808]
    - @sap-ux/axios-extension@1.22.1
    - @sap-ux/odata-service-inquirer@2.5.2

## 0.5.4

_Released: 2025-06-19T04:44:24Z_

### Patch Changes

- Updated dependencies [aaf0c14]
    - @sap-ux/axios-extension@1.22.0
    - @sap-ux/odata-service-inquirer@2.5.1

## 0.5.3

_Released: 2025-06-18T16:15:15Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.2
- @sap-ux/fiori-freestyle-writer@2.4.13
- @sap-ux/odata-service-inquirer@2.5.0

## 0.5.2

_Released: 2025-06-18T15:29:45Z_

### Patch Changes

- 7739504: adds new option addProjectToWorkspace for post gen task

## 0.5.1

_Released: 2025-06-18T14:50:19Z_

### Patch Changes

- Updated dependencies [3ea811a]
    - @sap-ux/cap-config-writer@0.10.9
    - @sap-ux/fiori-elements-writer@2.5.1
    - @sap-ux/fiori-freestyle-writer@2.4.12
    - @sap-ux/odata-service-inquirer@2.5.0
    - @sap-ux/ui5-application-inquirer@0.14.14

## 0.5.0

_Released: 2025-06-18T12:01:34Z_

### Minor Changes

- 45e1035: Add support for parameterised main entities across FE writer and OData service inquirer

### Patch Changes

- Updated dependencies [45e1035]
    - @sap-ux/odata-service-inquirer@2.5.0
    - @sap-ux/fiori-elements-writer@2.5.0

## 0.4.25

_Released: 2025-06-17T14:16:05Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.40
- @sap-ux/fiori-elements-writer@2.4.20
- @sap-ux/odata-service-inquirer@2.4.23

## 0.4.24

_Released: 2025-06-17T13:40:19Z_

### Patch Changes

- Updated dependencies [c9f79c1]
    - @sap-ux/ui5-application-inquirer@0.14.14
    - @sap-ux/odata-service-inquirer@2.4.23

## 0.4.23

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- 163522f: fix non-virtual endpoint preview config
- Updated dependencies [163522f]
    - @sap-ux/fiori-freestyle-writer@2.4.11
    - @sap-ux/fiori-generator-shared@0.12.8
    - @sap-ux/fiori-elements-writer@2.4.19
    - @sap-ux/odata-service-inquirer@2.4.22
    - @sap-ux/cap-config-writer@0.10.8
    - @sap-ux/ui5-application-inquirer@0.14.13

## 0.4.22

_Released: 2025-06-16T13:15:49Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.39
- @sap-ux/fiori-elements-writer@2.4.18
- @sap-ux/odata-service-inquirer@2.4.21

## 0.4.21

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- 20cc54f: enhance theme retrieval for latest UI5 versions
- Updated dependencies [20cc54f]
    - @sap-ux/ui5-info@0.12.0
    - @sap-ux/ui5-application-inquirer@0.14.12
    - @sap-ux/launch-config@0.10.4
    - @sap-ux/odata-service-inquirer@2.4.21

## 0.4.20

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- Updated dependencies [7f35f6c]
    - @sap-ux/ui5-info@0.11.1
    - @sap-ux/launch-config@0.10.3
    - @sap-ux/ui5-application-inquirer@0.14.11
    - @sap-ux/odata-service-inquirer@2.4.20

## 0.4.19

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.4.19
- @sap-ux/ui5-application-inquirer@0.14.10

## 0.4.18

_Released: 2025-06-12T12:47:49Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.38
- @sap-ux/fiori-elements-writer@2.4.17
- @sap-ux/odata-service-inquirer@2.4.18

## 0.4.17

_Released: 2025-06-11T12:23:45Z_

### Patch Changes

- Updated dependencies [b45093b]
    - @sap-ux/axios-extension@1.21.4
    - @sap-ux/odata-service-inquirer@2.4.18

## 0.4.16

_Released: 2025-06-10T17:08:16Z_

### Patch Changes

- Updated dependencies [4303f99]
    - @sap-ux/axios-extension@1.21.3
    - @sap-ux/odata-service-inquirer@2.4.17

## 0.4.15

_Released: 2025-06-10T11:56:07Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.37
- @sap-ux/fiori-elements-writer@2.4.16
- @sap-ux/odata-service-inquirer@2.4.16

## 0.4.14

_Released: 2025-06-10T10:19:01Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.36
- @sap-ux/fiori-elements-writer@2.4.15
- @sap-ux/odata-service-inquirer@2.4.16

## 0.4.13

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- 4e6c22e: adds support for external param abapCSN
- Updated dependencies [4e6c22e]
    - @sap-ux/fiori-generator-shared@0.12.7
    - @sap-ux/odata-service-inquirer@2.4.16
    - @sap-ux/cap-config-writer@0.10.7
    - @sap-ux/fiori-elements-writer@2.4.14
    - @sap-ux/fiori-freestyle-writer@2.4.10
    - @sap-ux/ui5-application-inquirer@0.14.9

## 0.4.12

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- Updated dependencies [d6943aa]
    - @sap-ux/odata-service-inquirer@2.4.15
    - @sap-ux/ui5-application-inquirer@0.14.8

## 0.4.11

_Released: 2025-06-06T12:32:43Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.13
- @sap-ux/odata-service-inquirer@2.4.14

## 0.4.10

_Released: 2025-06-05T16:14:06Z_

### Patch Changes

- Updated dependencies [18c7e5d]
    - @sap-ux/odata-service-inquirer@2.4.14

## 0.4.9

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- 95a816d: update external params on app gen info type
- Updated dependencies [95a816d]
    - @sap-ux/fiori-generator-shared@0.12.6
    - @sap-ux/cap-config-writer@0.10.6
    - @sap-ux/fiori-elements-writer@2.4.12
    - @sap-ux/fiori-freestyle-writer@2.4.9
    - @sap-ux/odata-service-inquirer@2.4.13
    - @sap-ux/ui5-application-inquirer@0.14.7

## 0.4.8

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- Updated dependencies [15ec5c4]
    - @sap-ux/fiori-generator-shared@0.12.5
    - @sap-ux/cap-config-writer@0.10.5
    - @sap-ux/fiori-elements-writer@2.4.11
    - @sap-ux/fiori-freestyle-writer@2.4.8
    - @sap-ux/odata-service-inquirer@2.4.12
    - @sap-ux/ui5-application-inquirer@0.14.6

## 0.4.7

_Released: 2025-06-04T10:59:54Z_

### Patch Changes

- Updated dependencies [61d4060]
    - @sap-ux/axios-extension@1.21.2
    - @sap-ux/odata-service-inquirer@2.4.11

## 0.4.6

_Released: 2025-05-30T15:02:23Z_

### Patch Changes

- Updated dependencies [944a0cd]
    - @sap-ux/odata-service-inquirer@2.4.10

## 0.4.5

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- Updated dependencies [91726b0]
    - @sap-ux/fiori-generator-shared@0.12.4
    - @sap-ux/cap-config-writer@0.10.4
    - @sap-ux/fiori-elements-writer@2.4.10
    - @sap-ux/fiori-freestyle-writer@2.4.7
    - @sap-ux/odata-service-inquirer@2.4.9
    - @sap-ux/ui5-application-inquirer@0.14.5

## 0.4.4

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.9
- @sap-ux/fiori-freestyle-writer@2.4.6
- @sap-ux/launch-config@0.10.2
- @sap-ux/odata-service-writer@0.27.5
- @sap-ux/project-access@1.30.2
- @sap-ux/telemetry@0.6.3
- @sap-ux/odata-service-inquirer@2.4.8
- @sap-ux/annotation-generator@0.3.35
- @sap-ux/axios-extension@1.21.1
- @sap-ux/cap-config-writer@0.10.3
- @sap-ux/fiori-generator-shared@0.12.3
- @sap-ux/ui5-application-inquirer@0.14.4

## 0.4.3

_Released: 2025-05-29T08:13:17Z_

### Patch Changes

- Updated dependencies [f9e4913]
    - @sap-ux/odata-service-writer@0.27.4
    - @sap-ux/fiori-elements-writer@2.4.8
    - @sap-ux/fiori-freestyle-writer@2.4.5
    - @sap-ux/odata-service-inquirer@2.4.7

## 0.4.2

_Released: 2025-05-28T13:35:34Z_

### Patch Changes

- 991a479: Fix for headless generation when setting destination property

## 0.4.1

_Released: 2025-05-28T10:59:21Z_

### Patch Changes

- 0b518f4: fix prompt options for sub gens

## 0.4.0

_Released: 2025-05-28T07:35:56Z_

### Minor Changes

- 4c6b7a1: add package default to fiori gen settings

## 0.3.0

_Released: 2025-05-27T17:59:17Z_

### Minor Changes

- ac55cca: adds .appGenInfo.json file

### Patch Changes

- Updated dependencies [ac55cca]
    - @sap-ux/fiori-generator-shared@0.12.2
    - @sap-ux/telemetry@0.6.2
    - @sap-ux/cap-config-writer@0.10.2
    - @sap-ux/fiori-elements-writer@2.4.7
    - @sap-ux/fiori-freestyle-writer@2.4.4
    - @sap-ux/odata-service-inquirer@2.4.7
    - @sap-ux/ui5-application-inquirer@0.14.3

## 0.2.10

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- Updated dependencies [b3fe5b8]
    - @sap-ux/odata-service-inquirer@2.4.6
    - @sap-ux/ui5-application-inquirer@0.14.2

## 0.2.9

_Released: 2025-05-27T12:59:01Z_

### Patch Changes

- 2b9e7af: fix(deps): update dependency @sap-ux/edmx-parser to v0.9.1
- Updated dependencies [2b9e7af]
    - @sap-ux/odata-service-inquirer@2.4.5

## 0.2.8

_Released: 2025-05-26T11:57:48Z_

### Patch Changes

- Updated dependencies [6e2ef66]
    - @sap-ux/odata-service-writer@0.27.3
    - @sap-ux/fiori-elements-writer@2.4.6
    - @sap-ux/fiori-freestyle-writer@2.4.3
    - @sap-ux/odata-service-inquirer@2.4.4

## 0.2.7

_Released: 2025-05-23T13:35:39Z_

### Patch Changes

- Updated dependencies [2224d63]
    - @sap-ux/axios-extension@1.21.1
    - @sap-ux/odata-service-inquirer@2.4.4

## 0.2.6

_Released: 2025-05-23T13:07:21Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.34
- @sap-ux/fiori-elements-writer@2.4.5
- @sap-ux/odata-service-inquirer@2.4.3

## 0.2.5

_Released: 2025-05-22T16:20:10Z_

### Patch Changes

- Updated dependencies [07eaebf]
    - @sap-ux/odata-service-writer@0.27.2
    - @sap-ux/fiori-elements-writer@2.4.4
    - @sap-ux/fiori-freestyle-writer@2.4.2
    - @sap-ux/odata-service-inquirer@2.4.3

## 0.2.4

_Released: 2025-05-22T10:23:41Z_

### Patch Changes

- Updated dependencies [c05c016]
    - @sap-ux/ui5-application-inquirer@0.14.1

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
    - @sap-ux/fiori-elements-writer@2.4.3

## 0.2.1

_Released: 2025-05-20T09:29:26Z_

### Patch Changes

- Updated dependencies [06d3ba3]
    - @sap-ux/fiori-elements-writer@2.4.2
    - @sap-ux/odata-service-inquirer@2.4.1

## 0.2.0

_Released: 2025-05-15T13:36:04Z_

### Minor Changes

- 66b88e1: updates types for ui5 app inquirer

### Patch Changes

- Updated dependencies [5e0020b]
- Updated dependencies [66b88e1]
    - @sap-ux/odata-service-writer@0.27.1
    - @sap-ux/ui5-application-inquirer@0.14.0
    - @sap-ux/fiori-elements-writer@2.4.1
    - @sap-ux/fiori-freestyle-writer@2.4.1
    - @sap-ux/odata-service-inquirer@2.4.1
    - @sap-ux/launch-config@0.10.1
    - @sap-ux/project-access@1.30.1
    - @sap-ux/telemetry@0.6.1
    - @sap-ux/annotation-generator@0.3.33
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/cap-config-writer@0.10.1
    - @sap-ux/fiori-generator-shared@0.12.1

## 0.1.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/ui5-application-inquirer@0.13.0
    - @sap-ux/fiori-freestyle-writer@2.4.0
    - @sap-ux/fiori-generator-shared@0.12.0
    - @sap-ux/odata-service-inquirer@2.4.0
    - @sap-ux/fiori-elements-writer@2.4.0
    - @sap-ux/fiori-tools-settings@0.2.0
    - @sap-ux/odata-service-writer@0.27.0
    - @sap-ux/cap-config-writer@0.10.0
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/feature-toggle@0.3.0
    - @sap-ux/project-access@1.30.0
    - @sap-ux/launch-config@0.10.0
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/telemetry@0.6.0
    - @sap-ux/ui5-info@0.11.0
    - @sap-ux/store@1.1.0
    - @sap-ux/annotation-generator@0.3.32

## 0.0.40

_Released: 2025-05-14T15:30:12Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.31
- @sap-ux/fiori-elements-writer@2.3.8
- @sap-ux/odata-service-inquirer@2.3.15

## 0.0.39

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- Updated dependencies [5585f0d]
    - @sap-ux/feature-toggle@0.2.4
    - @sap-ux/axios-extension@1.20.3
    - @sap-ux/odata-service-inquirer@2.3.15
    - @sap-ux/ui5-application-inquirer@0.12.9

## 0.0.38

_Released: 2025-05-08T10:12:31Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.3.14
- @sap-ux/ui5-application-inquirer@0.12.8

## 0.0.37

_Released: 2025-05-07T17:15:44Z_

### Patch Changes

- Updated dependencies [b94e186]
    - @sap-ux/ui5-application-inquirer@0.12.7

## 0.0.36

_Released: 2025-05-07T16:24:47Z_

### Patch Changes

- Updated dependencies [f2aca4a]
    - @sap-ux/odata-service-inquirer@2.3.13

## 0.0.35

_Released: 2025-05-07T15:17:23Z_

### Patch Changes

- f1608ab: Fixes for `ignoreCertErrors` not set
- Updated dependencies [f1608ab]
    - @sap-ux/odata-service-inquirer@2.3.12

## 0.0.34

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- Updated dependencies [ea0e2c0]
    - @sap-ux/project-access@1.29.22
    - @sap-ux/annotation-generator@0.3.30
    - @sap-ux/axios-extension@1.20.2
    - @sap-ux/cap-config-writer@0.9.29
    - @sap-ux/fiori-generator-shared@0.11.3
    - @sap-ux/launch-config@0.9.6
    - @sap-ux/odata-service-inquirer@2.3.11
    - @sap-ux/odata-service-writer@0.26.18
    - @sap-ux/telemetry@0.5.78
    - @sap-ux/ui5-application-inquirer@0.12.6
    - @sap-ux/fiori-elements-writer@2.3.7
    - @sap-ux/fiori-freestyle-writer@2.3.5

## 0.0.33

_Released: 2025-05-02T14:39:49Z_

### Patch Changes

- Updated dependencies [5ce363e]
    - @sap-ux/ui5-application-inquirer@0.12.5

## 0.0.32

_Released: 2025-05-02T10:00:21Z_

### Patch Changes

- Updated dependencies [1a01c5e]
    - @sap-ux/axios-extension@1.20.2
    - @sap-ux/odata-service-inquirer@2.3.10

## 0.0.31

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- Updated dependencies [2050952]
    - @sap-ux/ui5-info@0.10.1
    - @sap-ux/launch-config@0.9.5
    - @sap-ux/ui5-application-inquirer@0.12.4
    - @sap-ux/odata-service-inquirer@2.3.9

## 0.0.30

_Released: 2025-05-01T11:45:06Z_

### Patch Changes

- 38519fa: Fix for cached connection crash
- Updated dependencies [38519fa]
    - @sap-ux/odata-service-inquirer@2.3.8

## 0.0.29

_Released: 2025-04-30T17:25:02Z_

### Patch Changes

- 0d8918a: updates for cap and virtual endpoints
- Updated dependencies [0d8918a]
    - @sap-ux/ui5-application-inquirer@0.12.3
    - @sap-ux/fiori-elements-writer@2.3.6
    - @sap-ux/fiori-freestyle-writer@2.3.4
    - @sap-ux/odata-service-inquirer@2.3.7

## 0.0.28

_Released: 2025-04-30T10:38:47Z_

### Patch Changes

- Updated dependencies [8d4bca6]
    - @sap-ux/odata-service-writer@0.26.17
    - @sap-ux/fiori-elements-writer@2.3.5
    - @sap-ux/fiori-freestyle-writer@2.3.3
    - @sap-ux/odata-service-inquirer@2.3.7

## 0.0.27

_Released: 2025-04-30T08:50:36Z_

### Patch Changes

- Updated dependencies [a3a43b2]
    - @sap-ux/axios-extension@1.20.1
    - @sap-ux/odata-service-inquirer@2.3.7

## 0.0.26

_Released: 2025-04-29T17:55:48Z_

### Patch Changes

- Updated dependencies [ab4e908]
    - @sap-ux/odata-service-inquirer@2.3.6

## 0.0.25

_Released: 2025-04-29T08:08:36Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.29
- @sap-ux/fiori-elements-writer@2.3.4
- @sap-ux/odata-service-inquirer@2.3.5

## 0.0.24

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- Updated dependencies [c64de75]
    - @sap-ux/ui5-info@0.10.0
    - @sap-ux/launch-config@0.9.4
    - @sap-ux/ui5-application-inquirer@0.12.2
    - @sap-ux/odata-service-inquirer@2.3.5

## 0.0.23

_Released: 2025-04-28T07:24:41Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.28
- @sap-ux/fiori-elements-writer@2.3.3
- @sap-ux/odata-service-inquirer@2.3.4

## 0.0.22

_Released: 2025-04-25T15:42:49Z_

### Patch Changes

- 26f9280: Adds connection caching to prevent re-auth via browser
- Updated dependencies [26f9280]
    - @sap-ux/odata-service-inquirer@2.3.4

## 0.0.21

_Released: 2025-04-25T11:33:04Z_

### Patch Changes

- Updated dependencies [7a87b92]
    - @sap-ux/ui5-application-inquirer@0.12.1

## 0.0.20

_Released: 2025-04-24T17:01:27Z_

### Patch Changes

- Updated dependencies [398e4da]
    - @sap-ux/ui5-application-inquirer@0.12.0

## 0.0.19

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.3.2
- @sap-ux/fiori-freestyle-writer@2.3.2
- @sap-ux/launch-config@0.9.3
- @sap-ux/odata-service-writer@0.26.16
- @sap-ux/project-access@1.29.21
- @sap-ux/telemetry@0.5.77
- @sap-ux/odata-service-inquirer@2.3.3
- @sap-ux/annotation-generator@0.3.27
- @sap-ux/axios-extension@1.20.0
- @sap-ux/cap-config-writer@0.9.28
- @sap-ux/fiori-generator-shared@0.11.2
- @sap-ux/ui5-application-inquirer@0.11.9

## 0.0.18

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- Updated dependencies [294bbe3]
    - @sap-ux/project-access@1.29.20
    - @sap-ux/annotation-generator@0.3.26
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/cap-config-writer@0.9.27
    - @sap-ux/fiori-generator-shared@0.11.1
    - @sap-ux/launch-config@0.9.2
    - @sap-ux/odata-service-inquirer@2.3.2
    - @sap-ux/odata-service-writer@0.26.15
    - @sap-ux/telemetry@0.5.76
    - @sap-ux/ui5-application-inquirer@0.11.8
    - @sap-ux/fiori-elements-writer@2.3.1
    - @sap-ux/fiori-freestyle-writer@2.3.1

## 0.0.17

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/fiori-freestyle-writer@2.3.0
    - @sap-ux/fiori-generator-shared@0.11.0
    - @sap-ux/fiori-elements-writer@2.3.0
    - @sap-ux/odata-service-inquirer@2.3.1
    - @sap-ux/cap-config-writer@0.9.26
    - @sap-ux/launch-config@0.9.1
    - @sap-ux/odata-service-writer@0.26.14
    - @sap-ux/project-access@1.29.19
    - @sap-ux/telemetry@0.5.75
    - @sap-ux/ui5-application-inquirer@0.11.7
    - @sap-ux/annotation-generator@0.3.25
    - @sap-ux/axios-extension@1.20.0

## 0.0.16

_Released: 2025-04-23T10:09:45Z_

### Patch Changes

- Updated dependencies [afd26c8]
    - @sap-ux/odata-service-inquirer@2.3.0
    - @sap-ux/fiori-elements-writer@2.2.0

## 0.0.15

_Released: 2025-04-22T14:40:39Z_

### Patch Changes

- e691644: check enable typescript answer to determine use of npm workspaces

## 0.0.14

_Released: 2025-04-22T12:39:21Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.1.41
- @sap-ux/odata-service-inquirer@2.2.36

## 0.0.13

_Released: 2025-04-18T10:46:28Z_

### Patch Changes

- Updated dependencies [b49f8d5]
    - @sap-ux/launch-config@0.9.0

## 0.0.12

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.2.36
- @sap-ux/ui5-application-inquirer@0.11.6

## 0.0.11

_Released: 2025-04-17T09:03:34Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.2.35
- @sap-ux/ui5-application-inquirer@0.11.5

## 0.0.10

_Released: 2025-04-16T15:50:22Z_

### Patch Changes

- Updated dependencies [1bc1cf2]
    - @sap-ux/odata-service-inquirer@2.2.34

## 0.0.9

_Released: 2025-04-16T13:54:40Z_

### Patch Changes

- 4b73d5f: Fix for incorrect flp app id during prompt phase only
    - @sap-ux/annotation-generator@0.3.24
    - @sap-ux/fiori-elements-writer@2.1.40
    - @sap-ux/odata-service-inquirer@2.2.33

## 0.0.8

_Released: 2025-04-16T12:27:23Z_

### Patch Changes

- @sap-ux/annotation-generator@0.3.23
- @sap-ux/fiori-elements-writer@2.1.39
- @sap-ux/odata-service-inquirer@2.2.33

## 0.0.7

_Released: 2025-04-15T14:18:17Z_

### Patch Changes

- Updated dependencies [28c6594]
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/odata-service-inquirer@2.2.33

## 0.0.6

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- Updated dependencies [9392ebd]
    - @sap-ux/telemetry@0.5.74
    - @sap-ux/fiori-generator-shared@0.10.2
    - @sap-ux/odata-service-inquirer@2.2.32
    - @sap-ux/cap-config-writer@0.9.25
    - @sap-ux/fiori-elements-writer@2.1.38
    - @sap-ux/fiori-freestyle-writer@2.2.8
    - @sap-ux/ui5-application-inquirer@0.11.4

## 0.0.5

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3
    - @sap-ux/axios-extension@1.19.3
    - @sap-ux/fiori-generator-shared@0.10.1
    - @sap-ux/odata-service-inquirer@2.2.31
    - @sap-ux/telemetry@0.5.73
    - @sap-ux/cap-config-writer@0.9.24
    - @sap-ux/fiori-elements-writer@2.1.37
    - @sap-ux/fiori-freestyle-writer@2.2.7
    - @sap-ux/ui5-application-inquirer@0.11.3

## 0.0.4

_Released: 2025-04-14T10:01:18Z_

### Patch Changes

- Updated dependencies [751cad8]
    - @sap-ux/odata-service-inquirer@2.2.30

## 0.0.3

_Released: 2025-04-14T08:07:15Z_

### Patch Changes

- Updated dependencies [3fc72be]
    - @sap-ux/odata-service-inquirer@2.2.29

## 0.0.2

_Released: 2025-04-24T17:01:27Z_

### Patch Changes

- 23e055a: Adds new module @sap-ux/fiori-app-sub-generator
- Updated dependencies [23e055a]
    - @sap-ux/fiori-generator-shared@0.10.0
    - @sap-ux/ui5-application-inquirer@0.11.2
    - @sap-ux/odata-service-inquirer@2.2.28
    - @sap-ux/cap-config-writer@0.9.23
    - @sap-ux/launch-config@0.8.1
    - @sap-ux/fiori-elements-writer@2.1.36
    - @sap-ux/fiori-freestyle-writer@2.2.6
