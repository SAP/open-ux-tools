# @sap-ux/repo-app-download-sub-generator

## 1.3.5

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.126 → 3.1.127
- @sap-ux/fiori-freestyle-writer 3.0.166 → 3.0.167
- @sap-ux/odata-service-inquirer 3.4.2 → 3.4.2

## 1.3.4

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.10 → 2.0.11
- @sap-ux/fiori-generator-shared 1.4.12 → 1.4.13
- @sap-ux/odata-service-inquirer 3.4.1 → 3.4.2
- @sap-ux/system-access 1.0.28 → 1.0.29
- @sap-ux/abap-deploy-config-writer 1.0.48 → 1.0.49
- @sap-ux/inquirer-common 1.1.1 → 1.1.2
- @sap-ux/fiori-elements-writer 3.1.125 → 3.1.126
- @sap-ux/fiori-freestyle-writer 3.0.165 → 3.0.166

## 1.3.3

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.124 → 3.1.125
- @sap-ux/fiori-freestyle-writer 3.0.164 → 3.0.165
- @sap-ux/odata-service-inquirer 3.4.1 → 3.4.1

## 1.3.2

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.35 → 1.0.36
- @sap-ux/odata-service-inquirer 3.4.0 → 3.4.1
- @sap-ux/fiori-elements-writer 3.1.123 → 3.1.124
- @sap-ux/fiori-freestyle-writer 3.0.163 → 3.0.164

## 1.3.1

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.3.0 → 3.4.0
- @sap-ux/store 2.0.9 → 2.0.10
- @sap-ux/system-access 1.0.27 → 1.0.28
- @sap-ux/fiori-elements-writer 3.1.122 → 3.1.123
- @sap-ux/fiori-freestyle-writer 3.0.162 → 3.0.163
- @sap-ux/fiori-generator-shared 1.4.11 → 1.4.12
- @sap-ux/abap-deploy-config-writer 1.0.47 → 1.0.48
- @sap-ux/launch-config 1.0.35 → 1.0.36
- @sap-ux/project-access 2.3.10 → 2.3.11
- @sap-ux/inquirer-common 1.1.0 → 1.1.1
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/project-input-validator 1.0.34 → 1.0.35

## 1.3.0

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
- @sap-ux/fiori-elements-writer 3.1.121 → 3.1.122
- @sap-ux/fiori-freestyle-writer 3.0.161 → 3.0.162

## 1.2.128

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.120 → 3.1.121
- @sap-ux/fiori-freestyle-writer 3.0.160 → 3.0.161
- @sap-ux/odata-service-inquirer 3.2.44 → 3.2.44

## 1.2.127

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.4.10 → 1.4.11
- @sap-ux/inquirer-common 1.0.65 → 1.0.66
- @sap-ux/odata-service-inquirer 3.2.43 → 3.2.44
- @sap-ux/fiori-elements-writer 3.1.119 → 3.1.120
- @sap-ux/fiori-freestyle-writer 3.0.159 → 3.0.160

## 1.2.126

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/fiori-elements-writer 3.1.118 → 3.1.119
- @sap-ux/fiori-freestyle-writer 3.0.158 → 3.0.159
- @sap-ux/abap-deploy-config-writer 1.0.46 → 1.0.47
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/fiori-generator-shared 1.4.9 → 1.4.10
- @sap-ux/inquirer-common 1.0.64 → 1.0.65
- @sap-ux/launch-config 1.0.34 → 1.0.35
- @sap-ux/odata-service-inquirer 3.2.42 → 3.2.43
- @sap-ux/project-input-validator 1.0.33 → 1.0.34
- @sap-ux/system-access 1.0.27 → 1.0.27

## 1.2.125

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.117 → 3.1.118
- @sap-ux/fiori-freestyle-writer 3.0.157 → 3.0.158
- @sap-ux/odata-service-inquirer 3.2.42 → 3.2.42

## 1.2.124

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.116 → 3.1.117
- @sap-ux/odata-service-inquirer 3.2.42 → 3.2.42

## 1.2.123

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.2.0
- @sap-ux/fiori-generator-shared 1.4.8 → 1.4.9
- @sap-ux/odata-service-inquirer 3.2.41 → 3.2.42
- @sap-ux/system-access 1.0.26 → 1.0.27
- @sap-ux/fiori-elements-writer 3.1.115 → 3.1.116
- @sap-ux/fiori-freestyle-writer 3.0.156 → 3.0.157
- @sap-ux/inquirer-common 1.0.63 → 1.0.64
- @sap-ux/abap-deploy-config-writer 1.0.45 → 1.0.46

## 1.2.122

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/project-input-validator 1.0.32 → 1.0.33
- @sap-ux/fiori-elements-writer 3.1.114 → 3.1.115
- @sap-ux/fiori-freestyle-writer 3.0.155 → 3.0.156
- @sap-ux/abap-deploy-config-writer 1.0.44 → 1.0.45
- @sap-ux/launch-config 1.0.33 → 1.0.34
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.7 → 1.4.8
- @sap-ux/inquirer-common 1.0.62 → 1.0.63
- @sap-ux/odata-service-inquirer 3.2.40 → 3.2.41
- @sap-ux/system-access 1.0.26 → 1.0.26

## 1.2.121

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/fiori-elements-writer 3.1.113 → 3.1.114
- @sap-ux/fiori-freestyle-writer 3.0.154 → 3.0.155
- @sap-ux/odata-service-inquirer 3.2.39 → 3.2.40
- @sap-ux/abap-deploy-config-writer 1.0.43 → 1.0.44
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/fiori-generator-shared 1.4.6 → 1.4.7
- @sap-ux/inquirer-common 1.0.61 → 1.0.62
- @sap-ux/launch-config 1.0.32 → 1.0.33
- @sap-ux/project-input-validator 1.0.31 → 1.0.32
- @sap-ux/system-access 1.0.26 → 1.0.26

## 1.2.120

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.11 → 2.1.12
- @sap-ux/odata-service-inquirer 3.2.38 → 3.2.39
- @sap-ux/project-input-validator 1.0.30 → 1.0.31
- @sap-ux/fiori-generator-shared 1.4.5 → 1.4.6
- @sap-ux/system-access 1.0.25 → 1.0.26
- @sap-ux/fiori-elements-writer 3.1.112 → 3.1.113
- @sap-ux/fiori-freestyle-writer 3.0.153 → 3.0.154
- @sap-ux/inquirer-common 1.0.60 → 1.0.61
- @sap-ux/abap-deploy-config-writer 1.0.42 → 1.0.43

## 1.2.119

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.111 → 3.1.112
- @sap-ux/fiori-freestyle-writer 3.0.152 → 3.0.153
- @sap-ux/odata-service-inquirer 3.2.38 → 3.2.38

## 1.2.118

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.110 → 3.1.111
- @sap-ux/fiori-freestyle-writer 3.0.151 → 3.0.152
- @sap-ux/odata-service-inquirer 3.2.38 → 3.2.38

## 1.2.117

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/axios-extension 2.1.10 → 2.1.11
- @sap-ux/fiori-generator-shared 1.4.4 → 1.4.5
- @sap-ux/inquirer-common 1.0.59 → 1.0.60
- @sap-ux/odata-service-inquirer 3.2.37 → 3.2.38
- @sap-ux/system-access 1.0.24 → 1.0.25
- @sap-ux/fiori-elements-writer 3.1.109 → 3.1.110
- @sap-ux/fiori-freestyle-writer 3.0.150 → 3.0.151
- @sap-ux/abap-deploy-config-writer 1.0.41 → 1.0.42

## 1.2.116

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.9 → 2.1.10
- @sap-ux/odata-service-inquirer 3.2.36 → 3.2.37
- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/fiori-generator-shared 1.4.3 → 1.4.4
- @sap-ux/system-access 1.0.23 → 1.0.24
- @sap-ux/fiori-elements-writer 3.1.108 → 3.1.109
- @sap-ux/fiori-freestyle-writer 3.0.149 → 3.0.150
- @sap-ux/inquirer-common 1.0.58 → 1.0.59
- @sap-ux/abap-deploy-config-writer 1.0.40 → 1.0.41
- @sap-ux/launch-config 1.0.31 → 1.0.32
- @sap-ux/project-input-validator 1.0.29 → 1.0.30

## 1.2.115

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.107 → 3.1.108
- @sap-ux/fiori-freestyle-writer 3.0.148 → 3.0.149
- @sap-ux/odata-service-inquirer 3.2.36 → 3.2.36

## 1.2.114

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.8 → 2.1.9
- @sap-ux/fiori-generator-shared 1.4.2 → 1.4.3
- @sap-ux/odata-service-inquirer 3.2.35 → 3.2.36
- @sap-ux/system-access 1.0.22 → 1.0.23
- @sap-ux/fiori-elements-writer 3.1.106 → 3.1.107
- @sap-ux/fiori-freestyle-writer 3.0.147 → 3.0.148
- @sap-ux/inquirer-common 1.0.57 → 1.0.58
- @sap-ux/abap-deploy-config-writer 1.0.39 → 1.0.40

## 1.2.113

### Patch Changes

#### Workspace Updates

- @sap-ux/abap-deploy-config-writer 1.0.38 → 1.0.39
- @sap-ux/fiori-elements-writer 3.1.105 → 3.1.106
- @sap-ux/fiori-freestyle-writer 3.0.146 → 3.0.147
- @sap-ux/fiori-generator-shared 1.4.1 → 1.4.2
- @sap-ux/inquirer-common 1.0.56 → 1.0.57
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/ui5-info 1.0.8 → 1.0.9
- @sap-ux/store 2.0.8 → 2.0.9
- @sap-ux/axios-extension 2.1.7 → 2.1.8
- @sap-ux/odata-service-inquirer 3.2.34 → 3.2.35
- @sap-ux/launch-config 1.0.30 → 1.0.31
- @sap-ux/project-input-validator 1.0.28 → 1.0.29
- @sap-ux/system-access 1.0.21 → 1.0.22

## 1.2.112

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.6 → 2.1.7
- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.55 → 1.0.56
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.34
- @sap-ux/ui5-info 1.0.7 → 1.0.8
- @sap-ux/fiori-generator-shared 1.4.0 → 1.4.1
- @sap-ux/system-access 1.0.20 → 1.0.21
- @sap-ux/fiori-elements-writer 3.1.104 → 3.1.105
- @sap-ux/fiori-freestyle-writer 3.0.145 → 3.0.146
- @sap-ux/project-access 2.3.4 → 2.3.5
- @sap-ux/abap-deploy-config-writer 1.0.37 → 1.0.38
- @sap-ux/launch-config 1.0.29 → 1.0.30
- @sap-ux/project-input-validator 1.0.27 → 1.0.28

## 1.2.111

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.103 → 3.1.104
- @sap-ux/fiori-freestyle-writer 3.0.144 → 3.0.145
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.33

## 1.2.110

### Patch Changes

#### Workspace Updates

- @sap-ux/launch-config 1.0.28 → 1.0.29

## 1.2.109

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.102 → 3.1.103
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.33

## 1.2.108

### Patch Changes

#### Release Date

2026-11-13

#### Bug Fixes

- Correct label "Download app from UI5 ABAP repository" to "Download app from SAPUI5 ABAP repository" [[62d3f9a](https://github.com/SAP/open-ux-tools/commit/62d3f9a8da9b8e8f643e3e889ac2b0b2677d933d)]

## 1.2.107

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.101 → 3.1.102
- @sap-ux/fiori-freestyle-writer 3.0.143 → 3.0.144
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.33

## 1.2.106

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.100 → 3.1.101
- @sap-ux/fiori-freestyle-writer 3.0.142 → 3.0.143
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.33

## 1.2.105

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.99 → 3.1.100
- @sap-ux/odata-service-inquirer 3.2.33 → 3.2.33
- @sap-ux/fiori-freestyle-writer 3.0.141 → 3.0.142

## 1.2.104

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.3.0 → 1.4.0
- @sap-ux/fiori-elements-writer 3.1.98 → 3.1.99
- @sap-ux/fiori-freestyle-writer 3.0.140 → 3.0.141
- @sap-ux/inquirer-common 1.0.54 → 1.0.55
- @sap-ux/odata-service-inquirer 3.2.32 → 3.2.33

## 1.2.103

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.97 → 3.1.98
- @sap-ux/fiori-freestyle-writer 3.0.139 → 3.0.140
- @sap-ux/odata-service-inquirer 3.2.32 → 3.2.32

## 1.2.102

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.96 → 3.1.97
- @sap-ux/fiori-freestyle-writer 3.0.138 → 3.0.139
- @sap-ux/odata-service-inquirer 3.2.32 → 3.2.32

## 1.2.101

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.27 → 1.3.0
- @sap-ux/fiori-elements-writer 3.1.95 → 3.1.96
- @sap-ux/fiori-freestyle-writer 3.0.137 → 3.0.138
- @sap-ux/inquirer-common 1.0.53 → 1.0.54
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.32

## 1.2.100

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.94 → 3.1.95
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.31

## 1.2.99

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.93 → 3.1.94
- @sap-ux/fiori-freestyle-writer 3.0.136 → 3.0.137
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.31

## 1.2.98

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.92 → 3.1.93
- @sap-ux/fiori-freestyle-writer 3.0.135 → 3.0.136
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.31

## 1.2.97

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.91 → 3.1.92
- @sap-ux/fiori-freestyle-writer 3.0.134 → 3.0.135
- @sap-ux/odata-service-inquirer 3.2.31 → 3.2.31

## 1.2.96

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.5 → 2.1.6
- @sap-ux/fiori-generator-shared 1.2.26 → 1.2.27
- @sap-ux/odata-service-inquirer 3.2.30 → 3.2.31
- @sap-ux/system-access 1.0.19 → 1.0.20
- @sap-ux/fiori-elements-writer 3.1.90 → 3.1.91
- @sap-ux/fiori-freestyle-writer 3.0.133 → 3.0.134
- @sap-ux/inquirer-common 1.0.52 → 1.0.53
- @sap-ux/abap-deploy-config-writer 1.0.36 → 1.0.37

## 1.2.95

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.89 → 3.1.90
- @sap-ux/fiori-freestyle-writer 3.0.132 → 3.0.133
- @sap-ux/fiori-generator-shared 1.2.25 → 1.2.26
- @sap-ux/inquirer-common 1.0.51 → 1.0.52
- @sap-ux/odata-service-inquirer 3.2.29 → 3.2.30
- @sap-ux/project-access 2.3.3 → 2.3.4
- @sap-ux/abap-deploy-config-writer 1.0.35 → 1.0.36
- @sap-ux/axios-extension 2.1.5 → 2.1.5
- @sap-ux/launch-config 1.0.27 → 1.0.28
- @sap-ux/project-input-validator 1.0.26 → 1.0.27
- @sap-ux/system-access 1.0.19 → 1.0.19

## 1.2.94

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.88 → 3.1.89
- @sap-ux/fiori-freestyle-writer 3.0.131 → 3.0.132
- @sap-ux/odata-service-inquirer 3.2.29 → 3.2.29

## 1.2.93

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.87 → 3.1.88
- @sap-ux/fiori-freestyle-writer 3.0.130 → 3.0.131
- @sap-ux/fiori-generator-shared 1.2.24 → 1.2.25
- @sap-ux/inquirer-common 1.0.50 → 1.0.51
- @sap-ux/launch-config 1.0.26 → 1.0.27
- @sap-ux/odata-service-inquirer 3.2.28 → 3.2.29
- @sap-ux/project-input-validator 1.0.25 → 1.0.26
- @sap-ux/store 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.4 → 2.1.5
- @sap-ux/system-access 1.0.18 → 1.0.19
- @sap-ux/abap-deploy-config-writer 1.0.34 → 1.0.35
- @sap-ux/project-access 2.3.2 → 2.3.3

## 1.2.92

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.86 → 3.1.87
- @sap-ux/fiori-freestyle-writer 3.0.129 → 3.0.130
- @sap-ux/odata-service-inquirer 3.2.28 → 3.2.28

## 1.2.91

### Patch Changes

#### Release Date

2026-10-28

#### Bug Fixes

- Support app download on older ABAP systems — retry app list fetch without sap.app/sourceTemplate/id for both flows, and fall back to ADT FileStoreService when ABAP_REPOSITORY_SRV is unavailable [[3191804](https://github.com/SAP/open-ux-tools/commit/319180445190fffe5a43289fb5b389d34f6f1a34)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.3 → 2.1.4
- @sap-ux/odata-service-inquirer 3.2.27 → 3.2.28
- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/fiori-freestyle-writer 3.0.128 → 3.0.129
- @sap-ux/fiori-elements-writer 3.1.85 → 3.1.86
- @sap-ux/fiori-generator-shared 1.2.23 → 1.2.24
- @sap-ux/system-access 1.0.17 → 1.0.18
- @sap-ux/inquirer-common 1.0.49 → 1.0.50
- @sap-ux/abap-deploy-config-writer 1.0.33 → 1.0.34
- @sap-ux/launch-config 1.0.25 → 1.0.26
- @sap-ux/project-input-validator 1.0.24 → 1.0.25

## 1.2.90

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.84 → 3.1.85
- @sap-ux/fiori-freestyle-writer 3.0.127 → 3.0.128
- @sap-ux/odata-service-inquirer 3.2.27 → 3.2.27

## 1.2.89

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.2 → 2.1.3
- @sap-ux/fiori-generator-shared 1.2.22 → 1.2.23
- @sap-ux/inquirer-common 1.0.48 → 1.0.49
- @sap-ux/odata-service-inquirer 3.2.26 → 3.2.27
- @sap-ux/system-access 1.0.16 → 1.0.17
- @sap-ux/fiori-elements-writer 3.1.83 → 3.1.84
- @sap-ux/fiori-freestyle-writer 3.0.126 → 3.0.127
- @sap-ux/abap-deploy-config-writer 1.0.32 → 1.0.33

## 1.2.88

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.82 → 3.1.83
- @sap-ux/fiori-freestyle-writer 3.0.125 → 3.0.126
- @sap-ux/odata-service-inquirer 3.2.26 → 3.2.26

## 1.2.87

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.81 → 3.1.82
- @sap-ux/fiori-freestyle-writer 3.0.124 → 3.0.125
- @sap-ux/odata-service-inquirer 3.2.26 → 3.2.26

## 1.2.86

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.1 → 2.1.2
- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/inquirer-common 1.0.47 → 1.0.48
- @sap-ux/odata-service-inquirer 3.2.25 → 3.2.26
- @sap-ux/ui5-info 1.0.6 → 1.0.7
- @sap-ux/fiori-generator-shared 1.2.21 → 1.2.22
- @sap-ux/launch-config 1.0.24 → 1.0.25
- @sap-ux/system-access 1.0.15 → 1.0.16
- @sap-ux/abap-deploy-config-writer 1.0.31 → 1.0.32
- @sap-ux/fiori-elements-writer 3.1.80 → 3.1.81
- @sap-ux/fiori-freestyle-writer 3.0.123 → 3.0.124
- @sap-ux/project-access 2.3.0 → 2.3.1
- @sap-ux/project-input-validator 1.0.23 → 1.0.24

## 1.2.85

### Patch Changes

#### Bug Fixes

- Resolve npm audit vulnerabilities — adm-zip 0.6.1, sanitize-html 2.17.7, @xmldom/xmldom 0.9.12, @sap/approuter 23.0.0, qs 6.16.0; add pnpm-workspace.yaml overrides for browserslist, hono, js-yaml, smol-toml, sharp, stream-json, csv-parse, pacote, and others; upgrade @modelcontextprotocol/sdk to 1.32.1 (GHSA-6qxp-vccf-f47h) [[33b98a5](https://github.com/SAP/open-ux-tools/commit/33b98a54ec2f1e2d937cdcd068017c76cc230080)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.1
- @sap-ux/fiori-tools-settings 1.1.0 → 1.1.1
- @sap-ux/fiori-generator-shared 1.2.20 → 1.2.21
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.25
- @sap-ux/system-access 1.0.14 → 1.0.15
- @sap-ux/fiori-elements-writer 3.1.79 → 3.1.80
- @sap-ux/fiori-freestyle-writer 3.0.122 → 3.0.123
- @sap-ux/inquirer-common 1.0.46 → 1.0.47
- @sap-ux/abap-deploy-config-writer 1.0.30 → 1.0.31

## 1.2.84

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.78 → 3.1.79
- @sap-ux/fiori-freestyle-writer 3.0.121 → 3.0.122
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.24

## 1.2.83

### Patch Changes

#### Release Date

2026-10-14

#### Features

- Rename and add telemetry events for ABAP repository and ADT quick-deploy download flows [[1d7dce9](https://github.com/SAP/open-ux-tools/commit/1d7dce973cc865ed3381356dc67bbe153f4eb47e)]

## 1.2.82

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.77 → 3.1.78
- @sap-ux/fiori-freestyle-writer 3.0.121 → 3.0.121
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.24

## 1.2.81

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.76 → 3.1.77
- @sap-ux/fiori-freestyle-writer 3.0.120 → 3.0.121
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.24

## 1.2.80

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.75 → 3.1.76
- @sap-ux/fiori-freestyle-writer 3.0.119 → 3.0.120
- @sap-ux/odata-service-inquirer 3.2.24 → 3.2.24

## 1.2.79

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/fiori-elements-writer 3.1.74 → 3.1.75
- @sap-ux/fiori-freestyle-writer 3.0.118 → 3.0.119
- @sap-ux/abap-deploy-config-writer 1.0.29 → 1.0.30
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.19 → 1.2.20
- @sap-ux/inquirer-common 1.0.45 → 1.0.46
- @sap-ux/launch-config 1.0.23 → 1.0.24
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.24
- @sap-ux/project-input-validator 1.0.22 → 1.0.23
- @sap-ux/system-access 1.0.14 → 1.0.14

## 1.2.78

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.73 → 3.1.74
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.23

## 1.2.77

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.72 → 3.1.73
- @sap-ux/fiori-freestyle-writer 3.0.117 → 3.0.118
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.23

## 1.2.76

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.71 → 3.1.72
- @sap-ux/fiori-freestyle-writer 3.0.116 → 3.0.117
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.23

## 1.2.75

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.70 → 3.1.71
- @sap-ux/fiori-freestyle-writer 3.0.115 → 3.0.116
- @sap-ux/odata-service-inquirer 3.2.23 → 3.2.23

## 1.2.74

### Patch Changes

#### Release Date

2026-10-07

#### Bug Fixes

- support corrected ADT source template ID alongside legacy typo for backward compatibility [[f8a6f21](https://github.com/SAP/open-ux-tools/commit/f8a6f21e328d4b1aacb675bbf0294d7f4073b6b1)]

## 1.2.73

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.69 → 3.1.70
- @sap-ux/fiori-freestyle-writer 3.0.114 → 3.0.115
- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.23
- @sap-ux/abap-deploy-config-writer 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.18 → 1.2.19
- @sap-ux/inquirer-common 1.0.44 → 1.0.45
- @sap-ux/launch-config 1.0.22 → 1.0.23
- @sap-ux/project-input-validator 1.0.21 → 1.0.22
- @sap-ux/system-access 1.0.14 → 1.0.14

## 1.2.72

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.68 → 3.1.69
- @sap-ux/fiori-freestyle-writer 3.0.113 → 3.0.114
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.22

## 1.2.71

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.67 → 3.1.68
- @sap-ux/fiori-freestyle-writer 3.0.112 → 3.0.113
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.22

## 1.2.70

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.66 → 3.1.67
- @sap-ux/fiori-freestyle-writer 3.0.111 → 3.0.112
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.22

## 1.2.69

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.65 → 3.1.66
- @sap-ux/fiori-freestyle-writer 3.0.110 → 3.0.111
- @sap-ux/odata-service-inquirer 3.2.22 → 3.2.22

## 1.2.68

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.20 → 1.0.21
- @sap-ux/odata-service-inquirer 3.2.21 → 3.2.22
- @sap-ux/fiori-elements-writer 3.1.64 → 3.1.65
- @sap-ux/fiori-freestyle-writer 3.0.109 → 3.0.110

## 1.2.67

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.63 → 3.1.64
- @sap-ux/fiori-freestyle-writer 3.0.108 → 3.0.109
- @sap-ux/odata-service-inquirer 3.2.21 → 3.2.21

## 1.2.66

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.62 → 3.1.63
- @sap-ux/fiori-freestyle-writer 3.0.107 → 3.0.108
- @sap-ux/odata-service-inquirer 3.2.21 → 3.2.21

## 1.2.65

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.61 → 3.1.62
- @sap-ux/fiori-freestyle-writer 3.0.106 → 3.0.107
- @sap-ux/odata-service-inquirer 3.2.20 → 3.2.21
- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/abap-deploy-config-writer 1.0.27 → 1.0.28
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.17 → 1.2.18
- @sap-ux/inquirer-common 1.0.43 → 1.0.44
- @sap-ux/launch-config 1.0.21 → 1.0.22
- @sap-ux/project-input-validator 1.0.19 → 1.0.20
- @sap-ux/system-access 1.0.14 → 1.0.14

## 1.2.64

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.16 → 1.2.17
- @sap-ux/inquirer-common 1.0.42 → 1.0.43
- @sap-ux/odata-service-inquirer 3.2.19 → 3.2.20
- @sap-ux/fiori-elements-writer 3.1.60 → 3.1.61
- @sap-ux/fiori-freestyle-writer 3.0.105 → 3.0.106

## 1.2.63

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.59 → 3.1.60
- @sap-ux/fiori-freestyle-writer 3.0.104 → 3.0.105
- @sap-ux/odata-service-inquirer 3.2.19 → 3.2.19

## 1.2.62

### Patch Changes

#### Release Date

2026-09-18

#### Bug Fixes

- Retry app list fetch without sap.app/sourceTemplate/id on older ABAP systems that reject the field with HTTP 400 [[9d027ea](https://github.com/SAP/open-ux-tools/commit/9d027eab83ad80aba159d824ab9b0a1ea0020b3b)]

#### Workspace Updates

- @sap-ux/guided-answers-helper 1.0.1 → 1.0.2
- @sap-ux/inquirer-common 1.0.41 → 1.0.42
- @sap-ux/odata-service-inquirer 3.2.18 → 3.2.19
- @sap-ux/fiori-elements-writer 3.1.58 → 3.1.59
- @sap-ux/fiori-freestyle-writer 3.0.103 → 3.0.104

## 1.2.61

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.57 → 3.1.58
- @sap-ux/fiori-freestyle-writer 3.0.102 → 3.0.103
- @sap-ux/odata-service-inquirer 3.2.18 → 3.2.18

## 1.2.60

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.10 → 2.1.0
- @sap-ux/fiori-generator-shared 1.2.15 → 1.2.16
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.18
- @sap-ux/system-access 1.0.13 → 1.0.14
- @sap-ux/fiori-elements-writer 3.1.56 → 3.1.57
- @sap-ux/fiori-freestyle-writer 3.0.101 → 3.0.102
- @sap-ux/inquirer-common 1.0.40 → 1.0.41
- @sap-ux/abap-deploy-config-writer 1.0.26 → 1.0.27

## 1.2.59

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.55 → 3.1.56
- @sap-ux/fiori-freestyle-writer 3.0.100 → 3.0.101
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.2.58

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.54 → 3.1.55
- @sap-ux/fiori-freestyle-writer 3.0.99 → 3.0.100
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.2.57

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.53 → 3.1.54
- @sap-ux/fiori-freestyle-writer 3.0.98 → 3.0.99
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.2.56

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.52 → 3.1.53
- @sap-ux/fiori-freestyle-writer 3.0.97 → 3.0.98
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.2.55

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.51 → 3.1.52
- @sap-ux/fiori-freestyle-writer 3.0.96 → 3.0.97
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.2.54

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.50 → 3.1.51
- @sap-ux/fiori-freestyle-writer 3.0.95 → 3.0.96
- @sap-ux/odata-service-inquirer 3.2.17 → 3.2.17

## 1.2.53

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/fiori-elements-writer 3.1.49 → 3.1.50
- @sap-ux/fiori-freestyle-writer 3.0.94 → 3.0.95
- @sap-ux/abap-deploy-config-writer 1.0.25 → 1.0.26
- @sap-ux/axios-extension 2.0.10 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.14 → 1.2.15
- @sap-ux/inquirer-common 1.0.39 → 1.0.40
- @sap-ux/launch-config 1.0.20 → 1.0.21
- @sap-ux/odata-service-inquirer 3.2.16 → 3.2.17
- @sap-ux/project-input-validator 1.0.18 → 1.0.19
- @sap-ux/system-access 1.0.13 → 1.0.13

## 1.2.52

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.9 → 2.0.10
- @sap-ux/fiori-generator-shared 1.2.13 → 1.2.14
- @sap-ux/odata-service-inquirer 3.2.15 → 3.2.16
- @sap-ux/system-access 1.0.12 → 1.0.13
- @sap-ux/fiori-elements-writer 3.1.48 → 3.1.49
- @sap-ux/fiori-freestyle-writer 3.0.93 → 3.0.94
- @sap-ux/inquirer-common 1.0.38 → 1.0.39
- @sap-ux/abap-deploy-config-writer 1.0.24 → 1.0.25

## 1.2.51

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.47 → 3.1.48
- @sap-ux/fiori-freestyle-writer 3.0.92 → 3.0.93
- @sap-ux/odata-service-inquirer 3.2.15 → 3.2.15

## 1.2.50

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.46 → 3.1.47
- @sap-ux/fiori-freestyle-writer 3.0.91 → 3.0.92
- @sap-ux/odata-service-inquirer 3.2.15 → 3.2.15

## 1.2.49

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.45 → 3.1.46
- @sap-ux/fiori-freestyle-writer 3.0.90 → 3.0.91
- @sap-ux/odata-service-inquirer 3.2.14 → 3.2.15
- @sap-ux/fiori-generator-shared 1.2.12 → 1.2.13
- @sap-ux/inquirer-common 1.0.37 → 1.0.38

## 1.2.48

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-tools-settings 1.0.1 → 1.1.0

## 1.2.47

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.44 → 3.1.45
- @sap-ux/fiori-freestyle-writer 3.0.89 → 3.0.90
- @sap-ux/odata-service-inquirer 3.2.14 → 3.2.14

## 1.2.46

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.11 → 1.2.12
- @sap-ux/inquirer-common 1.0.36 → 1.0.37
- @sap-ux/odata-service-inquirer 3.2.13 → 3.2.14
- @sap-ux/fiori-elements-writer 3.1.43 → 3.1.44
- @sap-ux/fiori-freestyle-writer 3.0.88 → 3.0.89

## 1.2.45

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.6 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.10 → 1.2.11
- @sap-ux/odata-service-inquirer 3.2.12 → 3.2.13
- @sap-ux/system-access 1.0.11 → 1.0.12
- @sap-ux/fiori-elements-writer 3.1.42 → 3.1.43
- @sap-ux/fiori-freestyle-writer 3.0.87 → 3.0.88
- @sap-ux/abap-deploy-config-writer 1.0.23 → 1.0.24
- @sap-ux/inquirer-common 1.0.35 → 1.0.36

## 1.2.44

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.41 → 3.1.42
- @sap-ux/fiori-freestyle-writer 3.0.86 → 3.0.87
- @sap-ux/abap-deploy-config-writer 1.0.22 → 1.0.23
- @sap-ux/launch-config 1.0.19 → 1.0.20
- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/odata-service-inquirer 3.2.11 → 3.2.12
- @sap-ux/inquirer-common 1.0.34 → 1.0.35
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.9 → 1.2.10
- @sap-ux/project-input-validator 1.0.17 → 1.0.18
- @sap-ux/system-access 1.0.11 → 1.0.11

## 1.2.43

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/abap-deploy-config-writer 1.0.21 → 1.0.22
- @sap-ux/fiori-elements-writer 3.1.40 → 3.1.41
- @sap-ux/fiori-freestyle-writer 3.0.85 → 3.0.86
- @sap-ux/launch-config 1.0.18 → 1.0.19
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/fiori-generator-shared 1.2.8 → 1.2.9
- @sap-ux/inquirer-common 1.0.33 → 1.0.34
- @sap-ux/odata-service-inquirer 3.2.10 → 3.2.11
- @sap-ux/project-input-validator 1.0.16 → 1.0.17
- @sap-ux/system-access 1.0.11 → 1.0.11

## 1.2.42

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.39 → 3.1.40
- @sap-ux/fiori-freestyle-writer 3.0.84 → 3.0.85
- @sap-ux/odata-service-inquirer 3.2.10 → 3.2.10

## 1.2.41

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.2.7 → 1.2.8
- @sap-ux/inquirer-common 1.0.32 → 1.0.33
- @sap-ux/odata-service-inquirer 3.2.9 → 3.2.10
- @sap-ux/fiori-elements-writer 3.1.38 → 3.1.39
- @sap-ux/fiori-freestyle-writer 3.0.83 → 3.0.84

## 1.2.40

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.37 → 3.1.38
- @sap-ux/fiori-freestyle-writer 3.0.82 → 3.0.83
- @sap-ux/odata-service-inquirer 3.2.9 → 3.2.9

## 1.2.39

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.36 → 3.1.37
- @sap-ux/fiori-freestyle-writer 3.0.81 → 3.0.82
- @sap-ux/odata-service-inquirer 3.2.9 → 3.2.9

## 1.2.38

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.9
- @sap-ux/axios-extension 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.31 → 1.0.32
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/fiori-elements-writer 3.1.35 → 3.1.36
- @sap-ux/fiori-freestyle-writer 3.0.80 → 3.0.81
- @sap-ux/fiori-generator-shared 1.2.6 → 1.2.7
- @sap-ux/system-access 1.0.10 → 1.0.11
- @sap-ux/abap-deploy-config-writer 1.0.20 → 1.0.21
- @sap-ux/launch-config 1.0.17 → 1.0.18
- @sap-ux/project-input-validator 1.0.15 → 1.0.16

## 1.2.37

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.34 → 3.1.35
- @sap-ux/fiori-freestyle-writer 3.0.79 → 3.0.80
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.2.36

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.33 → 3.1.34
- @sap-ux/fiori-freestyle-writer 3.0.78 → 3.0.79
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.2.35

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.32 → 3.1.33
- @sap-ux/fiori-freestyle-writer 3.0.77 → 3.0.78
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.2.34

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.31 → 3.1.32
- @sap-ux/fiori-freestyle-writer 3.0.76 → 3.0.77
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.2.33

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.30 → 3.1.31
- @sap-ux/fiori-freestyle-writer 3.0.75 → 3.0.76
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.2.32

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.29 → 3.1.30
- @sap-ux/fiori-freestyle-writer 3.0.74 → 3.0.75
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.2.31

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.28 → 3.1.29
- @sap-ux/fiori-freestyle-writer 3.0.73 → 3.0.74
- @sap-ux/odata-service-inquirer 3.2.8 → 3.2.8

## 1.2.30

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.27 → 3.1.28
- @sap-ux/fiori-freestyle-writer 3.0.72 → 3.0.73
- @sap-ux/inquirer-common 1.0.30 → 1.0.31
- @sap-ux/odata-service-inquirer 3.2.7 → 3.2.8

## 1.2.29

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.29 → 1.0.30
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.7
- @sap-ux/fiori-elements-writer 3.1.26 → 3.1.27
- @sap-ux/fiori-freestyle-writer 3.0.71 → 3.0.72

## 1.2.28

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.25 → 3.1.26
- @sap-ux/fiori-freestyle-writer 3.0.70 → 3.0.71
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.2.27

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.24 → 3.1.25
- @sap-ux/fiori-freestyle-writer 3.0.69 → 3.0.70
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.2.26

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.23 → 3.1.24
- @sap-ux/fiori-freestyle-writer 3.0.68 → 3.0.69
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.2.25

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.22 → 3.1.23
- @sap-ux/fiori-freestyle-writer 3.0.67 → 3.0.68
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.2.24

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.21 → 3.1.22
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.2.23

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.20 → 3.1.21
- @sap-ux/fiori-freestyle-writer 3.0.67 → 3.0.67
- @sap-ux/odata-service-inquirer 3.2.6 → 3.2.6

## 1.2.22

### Patch Changes

#### Release Date

2026-08-05

#### Workspace Updates

- @sap-ux/abap-deploy-config-writer 1.0.19 → 1.0.20
- @sap-ux/fiori-elements-writer 3.1.19 → 3.1.20
- @sap-ux/fiori-freestyle-writer 3.0.66 → 3.0.67
- @sap-ux/launch-config 1.0.16 → 1.0.17
- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.6
- @sap-ux/inquirer-common 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.0.8 → 2.0.8
- @sap-ux/fiori-generator-shared 1.2.5 → 1.2.6
- @sap-ux/project-input-validator 1.0.14 → 1.0.15
- @sap-ux/system-access 1.0.10 → 1.0.10

## 1.2.21

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.18 → 3.1.19
- @sap-ux/fiori-freestyle-writer 3.0.65 → 3.0.66
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5

## 1.2.20

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.17 → 3.1.18
- @sap-ux/fiori-freestyle-writer 3.0.65 → 3.0.65
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5

## 1.2.19

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.16 → 3.1.17
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5
- @sap-ux/fiori-freestyle-writer 3.0.64 → 3.0.65

## 1.2.18

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.15 → 3.1.16
- @sap-ux/fiori-freestyle-writer 3.0.63 → 3.0.64
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5

## 1.2.17

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.14 → 3.1.15
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5

## 1.2.16

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.13 → 3.1.14
- @sap-ux/fiori-freestyle-writer 3.0.62 → 3.0.63
- @sap-ux/odata-service-inquirer 3.2.5 → 3.2.5

## 1.2.15

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.2.4 → 3.2.5
- @sap-ux/store 2.0.5 → 2.0.6
- @sap-ux/fiori-generator-shared 1.2.4 → 1.2.5
- @sap-ux/system-access 1.0.9 → 1.0.10
- @sap-ux/abap-deploy-config-writer 1.0.18 → 1.0.19
- @sap-ux/inquirer-common 1.0.27 → 1.0.28
- @sap-ux/fiori-elements-writer 3.1.12 → 3.1.13
- @sap-ux/fiori-freestyle-writer 3.0.61 → 3.0.62

## 1.2.14

### Patch Changes

#### Dependency Updates

- Upgrade @sap-devx/yeoman-ui-types 1.25.0 → 1.25.1 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/axios-extension 2.0.7 → 2.0.8
- @sap-ux/abap-deploy-config-writer 1.0.17 → 1.0.18
- @sap-ux/fiori-elements-writer 3.1.11 → 3.1.12
- @sap-ux/fiori-freestyle-writer 3.0.60 → 3.0.61
- @sap-ux/fiori-generator-shared 1.2.3 → 1.2.4
- @sap-ux/inquirer-common 1.0.26 → 1.0.27
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/ui5-info 1.0.5 → 1.0.6
- @sap-ux/odata-service-inquirer 3.2.3 → 3.2.4
- @sap-ux/system-access 1.0.8 → 1.0.9
- @sap-ux/launch-config 1.0.15 → 1.0.16
- @sap-ux/project-input-validator 1.0.13 → 1.0.14

## 1.2.13

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.10 → 3.1.11
- @sap-ux/fiori-freestyle-writer 3.0.59 → 3.0.60
- @sap-ux/fiori-generator-shared 1.2.2 → 1.2.3
- @sap-ux/inquirer-common 1.0.25 → 1.0.26
- @sap-ux/launch-config 1.0.14 → 1.0.15
- @sap-ux/odata-service-inquirer 3.2.2 → 3.2.3
- @sap-ux/project-input-validator 1.0.12 → 1.0.13
- @sap-ux/store 2.0.4 → 2.0.5
- @sap-ux/system-access 1.0.7 → 1.0.8
- @sap-ux/abap-deploy-config-writer 1.0.16 → 1.0.17

## 1.2.12

### Patch Changes

#### Dependency Updates

- Upgrade adm-zip 0.5.17 → 0.6.0 [[e07b300](https://github.com/SAP/open-ux-tools/commit/e07b3009552002d60344dbd46fee5b957b054f03)]

#### Release Date

2026-07-22

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.9 → 3.1.10
- @sap-ux/fiori-freestyle-writer 3.0.58 → 3.0.59
- @sap-ux/odata-service-inquirer 3.2.2 → 3.2.2

## 1.2.11

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.8 → 3.1.9
- @sap-ux/fiori-freestyle-writer 3.0.57 → 3.0.58
- @sap-ux/odata-service-inquirer 3.2.2 → 3.2.2

## 1.2.10

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/fiori-elements-writer 3.1.7 → 3.1.8
- @sap-ux/fiori-freestyle-writer 3.0.56 → 3.0.57
- @sap-ux/abap-deploy-config-writer 1.0.15 → 1.0.16
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.1 → 1.2.2
- @sap-ux/inquirer-common 1.0.24 → 1.0.25
- @sap-ux/launch-config 1.0.13 → 1.0.14
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.2
- @sap-ux/project-input-validator 1.0.11 → 1.0.12
- @sap-ux/system-access 1.0.7 → 1.0.7

## 1.2.9

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.6 → 3.1.7
- @sap-ux/fiori-freestyle-writer 3.0.55 → 3.0.56
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.1

## 1.2.8

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.5 → 3.1.6
- @sap-ux/fiori-freestyle-writer 3.0.55 → 3.0.55
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.1

## 1.2.7

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.4 → 3.1.5
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.1

## 1.2.6

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.3 → 3.1.4
- @sap-ux/fiori-freestyle-writer 3.0.54 → 3.0.55
- @sap-ux/odata-service-inquirer 3.2.1 → 3.2.1

## 1.2.5

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/fiori-elements-writer 3.1.2 → 3.1.3
- @sap-ux/fiori-freestyle-writer 3.0.53 → 3.0.54
- @sap-ux/abap-deploy-config-writer 1.0.14 → 1.0.15
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/fiori-generator-shared 1.2.0 → 1.2.1
- @sap-ux/inquirer-common 1.0.23 → 1.0.24
- @sap-ux/launch-config 1.0.12 → 1.0.13
- @sap-ux/odata-service-inquirer 3.2.0 → 3.2.1
- @sap-ux/project-input-validator 1.0.10 → 1.0.11
- @sap-ux/system-access 1.0.7 → 1.0.7

## 1.2.4

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.1 → 3.1.2
- @sap-ux/odata-service-inquirer 3.2.0 → 3.2.0

## 1.2.3

### Patch Changes

#### Release Date

2026-07-20

#### Features

- add telemetry event to track migration triggered via ABAP repository download [[cd55989](https://github.com/SAP/open-ux-tools/commit/cd559894de83a3b70b69147805861ed796cc2a62)]

## 1.2.2

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.1.0 → 3.1.1
- @sap-ux/odata-service-inquirer 3.2.0 → 3.2.0

## 1.2.1

### Patch Changes

#### Workspace Updates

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
- @sap-ux/fiori-elements-writer 3.0.59 → 3.0.60
- @sap-ux/fiori-freestyle-writer 3.0.52 → 3.0.53
- @sap-ux/inquirer-common 1.0.22 → 1.0.23

## 1.1.44

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.58 → 3.0.59
- @sap-ux/fiori-freestyle-writer 3.0.51 → 3.0.52
- @sap-ux/odata-service-inquirer 3.0.25 → 3.0.25

## 1.1.43

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.57 → 3.0.58
- @sap-ux/odata-service-inquirer 3.0.25 → 3.0.25

## 1.1.42

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.24 → 3.0.25

## 1.1.41

### Patch Changes

#### Features

- Move getFloorplanLabel and floorplans translations from fiori-app-sub-generator to fiori-generator-shared. Add flow-specific telemetry events for ABAP repository download and ADT quick deploy flows. [[f14486c](https://github.com/SAP/open-ux-tools/commit/f14486c70e455b042c6bb4c009a717b615cbf06f)]

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.20 → 1.1.0
- @sap-ux/fiori-elements-writer 3.0.56 → 3.0.57
- @sap-ux/fiori-freestyle-writer 3.0.50 → 3.0.51
- @sap-ux/inquirer-common 1.0.21 → 1.0.22
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.24

## 1.1.40

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.55 → 3.0.56
- @sap-ux/fiori-app-sub-generator 1.1.7 → 1.1.8
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.1.39

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-app-sub-generator 1.1.6 → 1.1.7
- @sap-ux/fiori-elements-writer 3.0.54 → 3.0.55
- @sap-ux/fiori-freestyle-writer 3.0.49 → 3.0.50
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.1.38

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.53 → 3.0.54
- @sap-ux/fiori-freestyle-writer 3.0.48 → 3.0.49
- @sap-ux/fiori-app-sub-generator 1.1.5 → 1.1.6
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.1.37

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.52 → 3.0.53
- @sap-ux/fiori-freestyle-writer 3.0.47 → 3.0.48
- @sap-ux/fiori-app-sub-generator 1.1.4 → 1.1.5
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.1.36

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.51 → 3.0.52
- @sap-ux/fiori-app-sub-generator 1.1.3 → 1.1.4
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23
- @sap-ux/fiori-freestyle-writer 3.0.46 → 3.0.47

## 1.1.35

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-app-sub-generator 1.1.2 → 1.1.3
- @sap-ux/fiori-elements-writer 3.0.50 → 3.0.51
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23
- @sap-ux/fiori-freestyle-writer 3.0.45 → 3.0.46

## 1.1.34

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-app-sub-generator 1.1.1 → 1.1.2
- @sap-ux/fiori-elements-writer 3.0.49 → 3.0.50
- @sap-ux/fiori-freestyle-writer 3.0.44 → 3.0.45
- @sap-ux/odata-service-inquirer 3.0.23 → 3.0.23

## 1.1.33

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-app-sub-generator 1.1.0 → 1.1.1
- @sap-ux/fiori-generator-shared 1.0.19 → 1.0.20
- @sap-ux/feature-toggle 1.0.4 → 1.0.5
- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/fiori-elements-writer 3.0.48 → 3.0.49
- @sap-ux/fiori-freestyle-writer 3.0.43 → 3.0.44
- @sap-ux/inquirer-common 1.0.20 → 1.0.21
- @sap-ux/odata-service-inquirer 3.0.22 → 3.0.23
- @sap-ux/axios-extension 2.0.6 → 2.0.7
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/launch-config 1.0.11 → 1.0.12
- @sap-ux/project-access 2.1.6 → 2.1.6
- @sap-ux/store 2.0.3 → 2.0.4
- @sap-ux/system-access 1.0.6 → 1.0.7
- @sap-ux/ui5-info 1.0.4 → 1.0.5
- @sap-ux/abap-deploy-config-writer 1.0.13 → 1.0.14

## 1.1.32

### Patch Changes

#### Release Date

2026-07-07

#### Bug Fixes

- Set up TypeScript development environment after downloading a TypeScript app from ABAP repository [[c32b85f](https://github.com/SAP/open-ux-tools/commit/c32b85f9522b87950397682e6adfc48ca3174ece)]

#### Workspace Updates

- @sap-ux/fiori-app-sub-generator 1.0.50 → 1.1.0
- @sap-ux/fiori-elements-writer 3.0.47 → 3.0.48
- @sap-ux/fiori-freestyle-writer 3.0.42 → 3.0.43
- @sap-ux/odata-service-inquirer 3.0.22 → 3.0.22

## 1.1.31

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.46 → 3.0.47
- @sap-ux/fiori-freestyle-writer 3.0.42 → 3.0.42
- @sap-ux/odata-service-inquirer 3.0.22 → 3.0.22

## 1.1.30

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.18 → 1.0.19
- @sap-ux/inquirer-common 1.0.19 → 1.0.20
- @sap-ux/odata-service-inquirer 3.0.21 → 3.0.22
- @sap-ux/fiori-elements-writer 3.0.45 → 3.0.46
- @sap-ux/fiori-freestyle-writer 3.0.41 → 3.0.42

## 1.1.29

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.20 → 3.0.21
- @sap-ux/axios-extension 2.0.5 → 2.0.6
- @sap-ux/inquirer-common 1.0.18 → 1.0.19
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/ui5-info 1.0.3 → 1.0.4
- @sap-ux/fiori-elements-writer 3.0.44 → 3.0.45
- @sap-ux/fiori-freestyle-writer 3.0.40 → 3.0.41
- @sap-ux/fiori-generator-shared 1.0.17 → 1.0.18
- @sap-ux/system-access 1.0.5 → 1.0.6
- @sap-ux/abap-deploy-config-writer 1.0.12 → 1.0.13
- @sap-ux/launch-config 1.0.10 → 1.0.11
- @sap-ux/project-access 2.1.5 → 2.1.6
- @sap-ux/project-input-validator 1.0.9 → 1.0.10

## 1.1.28

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/fiori-freestyle-writer 3.0.39 → 3.0.40
- @sap-ux/fiori-elements-writer 3.0.43 → 3.0.44
- @sap-ux/abap-deploy-config-writer 1.0.11 → 1.0.12
- @sap-ux/project-input-validator 1.0.8 → 1.0.9
- @sap-ux/fiori-generator-shared 1.0.16 → 1.0.17
- @sap-ux/odata-service-inquirer 3.0.19 → 3.0.20
- @sap-ux/axios-extension 2.0.4 → 2.0.5
- @sap-ux/inquirer-common 1.0.17 → 1.0.18
- @sap-ux/feature-toggle 1.0.3 → 1.0.4
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/launch-config 1.0.9 → 1.0.10
- @sap-ux/system-access 1.0.4 → 1.0.5
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/ui5-info 1.0.2 → 1.0.3
- @sap-ux/logger 1.0.1 → 1.0.2
- @sap-ux/store 2.0.2 → 2.0.3

## 1.1.27

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.15 → 1.0.16
- @sap-ux/inquirer-common 1.0.16 → 1.0.17
- @sap-ux/odata-service-inquirer 3.0.18 → 3.0.19
- @sap-ux/fiori-elements-writer 3.0.42 → 3.0.43
- @sap-ux/fiori-freestyle-writer 3.0.38 → 3.0.39

## 1.1.26

### Patch Changes

#### Release Date

2026-07-01

#### Bug Fixes

- Remove injection of sapux property into package.json during app download [[dd67ad4](https://github.com/SAP/open-ux-tools/commit/dd67ad4e35aa2a02672548e240036a7cdb83e752)]

## 1.1.25

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-generator-shared 1.0.14 → 1.0.15
- @sap-ux/inquirer-common 1.0.15 → 1.0.16
- @sap-ux/odata-service-inquirer 3.0.17 → 3.0.18
- @sap-ux/fiori-elements-writer 3.0.41 → 3.0.42
- @sap-ux/fiori-freestyle-writer 3.0.37 → 3.0.38

## 1.1.24

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/abap-deploy-config-writer 1.0.10 → 1.0.11
- @sap-ux/axios-extension 2.0.4 → 2.0.4
- @sap-ux/fiori-elements-writer 3.0.40 → 3.0.41
- @sap-ux/fiori-generator-shared 1.0.13 → 1.0.14
- @sap-ux/inquirer-common 1.0.14 → 1.0.15
- @sap-ux/launch-config 1.0.8 → 1.0.9
- @sap-ux/odata-service-inquirer 3.0.16 → 3.0.17
- @sap-ux/project-input-validator 1.0.7 → 1.0.8
- @sap-ux/system-access 1.0.4 → 1.0.4
- @sap-ux/fiori-freestyle-writer 3.0.36 → 3.0.37

## 1.1.23

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.39 → 3.0.40
- @sap-ux/fiori-freestyle-writer 3.0.35 → 3.0.36
- @sap-ux/odata-service-inquirer 3.0.16 → 3.0.16

## 1.1.22

### Patch Changes

#### Release Date

2026-06-26

#### Bug Fixes

- support ABAP repository app download with service metadata, debug artifact cleanup, and sapux detection [[0192436](https://github.com/SAP/open-ux-tools/commit/0192436b65e7dbc08349a9bd3e2971a3fa214e7c)]

## 1.1.21

### Patch Changes

#### Dependency Updates

- Upgrade patch-level dependencies [[aed328d](https://github.com/SAP/open-ux-tools/commit/aed328da8a5c93e226c58e4d7dc14c7c82756259)]

#### Workspace Updates

- @sap-ux/abap-deploy-config-writer 1.0.9 → 1.0.10
- @sap-ux/fiori-elements-writer 3.0.38 → 3.0.39
- @sap-ux/axios-extension 2.0.3 → 2.0.4
- @sap-ux/feature-toggle 1.0.2 → 1.0.3
- @sap-ux/system-access 1.0.3 → 1.0.4
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/ui5-info 1.0.1 → 1.0.2
- @sap-ux/store 2.0.1 → 2.0.2
- @sap-ux/odata-service-inquirer 3.0.15 → 3.0.16
- @sap-ux/inquirer-common 1.0.13 → 1.0.14
- @sap-ux/fiori-generator-shared 1.0.12 → 1.0.13
- @sap-ux/launch-config 1.0.7 → 1.0.8

## 1.1.20

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.37 → 3.0.38
- @sap-ux/odata-service-inquirer 3.0.15 → 3.0.15

## 1.1.19

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/fiori-elements-writer 3.0.36 → 3.0.37
- @sap-ux/abap-deploy-config-writer 1.0.8 → 1.0.9
- @sap-ux/axios-extension 2.0.3 → 2.0.3
- @sap-ux/fiori-generator-shared 1.0.11 → 1.0.12
- @sap-ux/inquirer-common 1.0.12 → 1.0.13
- @sap-ux/launch-config 1.0.6 → 1.0.7
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.15
- @sap-ux/project-input-validator 1.0.6 → 1.0.7
- @sap-ux/system-access 1.0.3 → 1.0.3

## 1.1.18

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.35 → 3.0.36
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.14

## 1.1.17

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.34 → 3.0.35
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.14

## 1.1.16

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.33 → 3.0.34
- @sap-ux/odata-service-inquirer 3.0.14 → 3.0.14

## 1.1.15

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.13 → 3.0.14

## 1.1.14

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.32 → 3.0.33
- @sap-ux/odata-service-inquirer 3.0.13 → 3.0.13

## 1.1.13

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.13

## 1.1.12

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.31 → 3.0.32
- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.12

## 1.1.11

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.30 → 3.0.31
- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.12

## 1.1.10

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.29 → 3.0.30
- @sap-ux/odata-service-inquirer 3.0.12 → 3.0.12

## 1.1.9

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.28 → 3.0.29
- @sap-ux/inquirer-common 1.0.11 → 1.0.12
- @sap-ux/odata-service-inquirer 3.0.11 → 3.0.12

## 1.1.8

_Released: 2026-06-15T21:05:56Z_

### Patch Changes

#### Workspace Updates

- @sap-ux/fiori-elements-writer 3.0.27 → 3.0.28
- @sap-ux/odata-service-inquirer 3.0.11 → 3.0.11

## 1.1.7

_Released: 2026-06-14T10:40:09Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.27
- @sap-ux/odata-service-inquirer@3.0.11

## 1.1.6

_Released: 2026-06-12T19:01:39Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.26
- @sap-ux/odata-service-inquirer@3.0.11

## 1.1.5

_Released: 2026-06-12T14:48:41Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.25
- @sap-ux/odata-service-inquirer@3.0.11

## 1.1.4

_Released: 2026-06-12T10:49:08Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.24
- @sap-ux/odata-service-inquirer@3.0.11

## 1.1.3

_Released: 2026-06-12T08:50:00Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.23
- @sap-ux/odata-service-inquirer@3.0.11

## 1.1.2

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- Updated dependencies [41b3908]
    - @sap-ux/feature-toggle@1.0.2
    - @sap-ux/axios-extension@2.0.3
    - @sap-ux/inquirer-common@1.0.11
    - @sap-ux/odata-service-inquirer@3.0.11
    - @sap-ux/fiori-generator-shared@1.0.11
    - @sap-ux/system-access@1.0.3
    - @sap-ux/fiori-elements-writer@3.0.22
    - @sap-ux/abap-deploy-config-writer@1.0.8

## 1.1.1

_Released: 2026-06-11T19:22:44Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.21
- @sap-ux/odata-service-inquirer@3.0.10

## 1.1.0

_Released: 2026-06-11T14:41:29Z_

### Minor Changes

- ad59554: feat(repo-app-import-sub-generator): support ABAP Repository app download alongside ADT Quick Deploy flow

## 1.0.20

_Released: 2026-06-11T13:37:16Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.20
- @sap-ux/odata-service-inquirer@3.0.10

## 1.0.19

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@1.0.10
- @sap-ux/inquirer-common@1.0.10
- @sap-ux/odata-service-inquirer@3.0.10
- @sap-ux/fiori-elements-writer@3.0.19

## 1.0.18

_Released: 2026-06-11T07:16:28Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.18
- @sap-ux/odata-service-inquirer@3.0.9

## 1.0.17

_Released: 2026-06-10T16:18:03Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.17
- @sap-ux/odata-service-inquirer@3.0.9

## 1.0.16

_Released: 2026-06-10T12:57:40Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.16
- @sap-ux/odata-service-inquirer@3.0.9

## 1.0.15

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- Updated dependencies [c8e8f7e]
    - @sap-ux/abap-deploy-config-writer@1.0.7
    - @sap-ux/fiori-elements-writer@3.0.15
    - @sap-ux/launch-config@1.0.6
    - @sap-ux/project-access@2.1.2
    - @sap-ux/odata-service-inquirer@3.0.9
    - @sap-ux/inquirer-common@1.0.9
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.9
    - @sap-ux/project-input-validator@1.0.6
    - @sap-ux/system-access@1.0.2

## 1.0.14

_Released: 2026-06-09T19:59:54Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.14
- @sap-ux/odata-service-inquirer@3.0.8

## 1.0.13

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/fiori-generator-shared@1.0.8
    - @sap-ux/inquirer-common@1.0.8
    - @sap-ux/odata-service-inquirer@3.0.8
    - @sap-ux/system-access@1.0.2
    - @sap-ux/fiori-elements-writer@3.0.13
    - @sap-ux/abap-deploy-config-writer@1.0.6

## 1.0.12

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- Updated dependencies [a328e14]
    - @sap-ux/fiori-generator-shared@1.0.7
    - @sap-ux/fiori-elements-writer@3.0.12
    - @sap-ux/inquirer-common@1.0.7
    - @sap-ux/odata-service-inquirer@3.0.7

## 1.0.11

_Released: 2026-06-09T09:41:14Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.11
- @sap-ux/odata-service-inquirer@3.0.6

## 1.0.10

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/abap-deploy-config-writer@1.0.5
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/fiori-elements-writer@3.0.10
    - @sap-ux/fiori-generator-shared@1.0.6
    - @sap-ux/inquirer-common@1.0.6
    - @sap-ux/launch-config@1.0.5
    - @sap-ux/odata-service-inquirer@3.0.6
    - @sap-ux/project-input-validator@1.0.5
    - @sap-ux/system-access@1.0.1

## 1.0.9

_Released: 2026-06-04T12:10:05Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.9
- @sap-ux/odata-service-inquirer@3.0.5

## 1.0.8

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- Updated dependencies [b326a9a]
    - @sap-ux/project-access@2.1.0
    - @sap-ux/abap-deploy-config-writer@1.0.4
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/fiori-elements-writer@3.0.8
    - @sap-ux/fiori-generator-shared@1.0.5
    - @sap-ux/inquirer-common@1.0.5
    - @sap-ux/launch-config@1.0.4
    - @sap-ux/odata-service-inquirer@3.0.5
    - @sap-ux/project-input-validator@1.0.4
    - @sap-ux/system-access@1.0.1

## 1.0.7

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/abap-deploy-config-writer@1.0.3
    - @sap-ux/project-input-validator@1.0.3
    - @sap-ux/fiori-generator-shared@1.0.4
    - @sap-ux/odata-service-inquirer@3.0.4
    - @sap-ux/fiori-elements-writer@3.0.7
    - @sap-ux/guided-answers-helper@1.0.1
    - @sap-ux/fiori-tools-settings@1.0.1
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/inquirer-common@1.0.4
    - @sap-ux/feature-toggle@1.0.1
    - @sap-ux/project-access@2.0.3
    - @sap-ux/launch-config@1.0.3
    - @sap-ux/system-access@1.0.1
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/ui5-info@1.0.1
    - @sap-ux/logger@1.0.1
    - @sap-ux/store@2.0.1

## 1.0.6

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- @sap-ux/abap-deploy-config-writer@1.0.2
- @sap-ux/fiori-elements-writer@3.0.6
- @sap-ux/launch-config@1.0.2
- @sap-ux/project-access@2.0.2
- @sap-ux/odata-service-inquirer@3.0.3
- @sap-ux/inquirer-common@1.0.3
- @sap-ux/axios-extension@2.0.0
- @sap-ux/fiori-generator-shared@1.0.3
- @sap-ux/project-input-validator@1.0.2
- @sap-ux/system-access@1.0.0

## 1.0.5

_Released: 2026-06-02T21:37:28Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.5
- @sap-ux/odata-service-inquirer@3.0.2

## 1.0.4

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@3.0.2
- @sap-ux/fiori-generator-shared@1.0.2
- @sap-ux/inquirer-common@1.0.2
- @sap-ux/fiori-elements-writer@3.0.4

## 1.0.3

_Released: 2026-06-02T08:56:31Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.3
- @sap-ux/odata-service-inquirer@3.0.1

## 1.0.2

_Released: 2026-06-01T17:22:37Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@3.0.2
- @sap-ux/odata-service-inquirer@3.0.1

## 1.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/abap-deploy-config-writer@1.0.1
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/fiori-elements-writer@3.0.1
    - @sap-ux/fiori-generator-shared@1.0.1
    - @sap-ux/inquirer-common@1.0.1
    - @sap-ux/launch-config@1.0.1
    - @sap-ux/odata-service-inquirer@3.0.1
    - @sap-ux/project-input-validator@1.0.1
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
    - @sap-ux/abap-deploy-config-writer@1.0.0
    - @sap-ux/project-input-validator@1.0.0
    - @sap-ux/fiori-generator-shared@1.0.0
    - @sap-ux/odata-service-inquirer@3.0.0
    - @sap-ux/fiori-elements-writer@3.0.0
    - @sap-ux/guided-answers-helper@1.0.0
    - @sap-ux/fiori-tools-settings@1.0.0
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/inquirer-common@1.0.0
    - @sap-ux/feature-toggle@1.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/launch-config@1.0.0
    - @sap-ux/system-access@1.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/ui5-info@1.0.0
    - @sap-ux/logger@1.0.0
    - @sap-ux/store@2.0.0

## 0.4.18

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- Updated dependencies [a1c9cd7]
    - @sap-ux/guided-answers-helper@0.5.1
    - @sap-ux/inquirer-common@0.13.6
    - @sap-ux/odata-service-inquirer@2.23.4
    - @sap-ux/fiori-elements-writer@2.10.16

## 0.4.17

_Released: 2026-05-29T06:59:27Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.15
- @sap-ux/odata-service-inquirer@2.23.3

## 0.4.16

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.23.3
- @sap-ux/fiori-generator-shared@0.15.6
- @sap-ux/inquirer-common@0.13.5
- @sap-ux/fiori-elements-writer@2.10.14

## 0.4.15

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- Updated dependencies [c12420a]
    - @sap-ux/store@1.6.1
    - @sap-ux/fiori-generator-shared@0.15.5
    - @sap-ux/odata-service-inquirer@2.23.2
    - @sap-ux/system-access@0.8.2
    - @sap-ux/abap-deploy-config-writer@0.4.4
    - @sap-ux/inquirer-common@0.13.4
    - @sap-ux/fiori-elements-writer@2.10.13

## 0.4.14

_Released: 2026-05-27T09:55:48Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.12
- @sap-ux/odata-service-inquirer@2.23.1

## 0.4.13

_Released: 2026-05-26T21:32:06Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.11
- @sap-ux/odata-service-inquirer@2.23.1

## 0.4.12

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/axios-extension@1.26.1
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/fiori-generator-shared@0.15.4
    - @sap-ux/odata-service-inquirer@2.23.1
    - @sap-ux/system-access@0.8.1
    - @sap-ux/inquirer-common@0.13.3
    - @sap-ux/abap-deploy-config-writer@0.4.3
    - @sap-ux/fiori-elements-writer@2.10.10

## 0.4.11

_Released: 2026-05-25T14:44:33Z_

### Patch Changes

- Updated dependencies [acb9875]
    - @sap-ux/odata-service-inquirer@2.23.0

## 0.4.10

_Released: 2026-05-22T13:30:05Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.9
- @sap-ux/odata-service-inquirer@2.22.2

## 0.4.9

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- @sap-ux/abap-deploy-config-writer@0.4.2
- @sap-ux/fiori-elements-writer@2.10.8
- @sap-ux/launch-config@0.11.2
- @sap-ux/project-access@1.38.1
- @sap-ux/odata-service-inquirer@2.22.2
- @sap-ux/inquirer-common@0.13.2
- @sap-ux/axios-extension@1.26.0
- @sap-ux/fiori-generator-shared@0.15.3
- @sap-ux/project-input-validator@0.7.2
- @sap-ux/system-access@0.8.0

## 0.4.8

_Released: 2026-05-21T14:58:44Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.7
- @sap-ux/odata-service-inquirer@2.22.1

## 0.4.7

_Released: 2026-05-20T13:39:22Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.6
- @sap-ux/odata-service-inquirer@2.22.1

## 0.4.6

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- Updated dependencies [63e6846]
    - @sap-ux/project-access@1.38.0
    - @sap-ux/abap-deploy-config-writer@0.4.1
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/fiori-elements-writer@2.10.5
    - @sap-ux/fiori-generator-shared@0.15.2
    - @sap-ux/inquirer-common@0.13.1
    - @sap-ux/launch-config@0.11.1
    - @sap-ux/odata-service-inquirer@2.22.1
    - @sap-ux/project-input-validator@0.7.1
    - @sap-ux/system-access@0.8.0

## 0.4.5

_Released: 2026-05-19T10:17:18Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.4
- @sap-ux/odata-service-inquirer@2.22.0

## 0.4.4

_Released: 2026-05-18T08:15:14Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.3
- @sap-ux/odata-service-inquirer@2.22.0

## 0.4.3

_Released: 2026-05-15T20:38:24Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.10.2
- @sap-ux/odata-service-inquirer@2.22.0

## 0.4.2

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
    - @sap-ux/fiori-elements-writer@2.10.1

## 0.4.1

_Released: 2026-05-15T12:26:02Z_

### Patch Changes

- Updated dependencies [2f0c182]
    - @sap-ux/fiori-elements-writer@2.10.0
    - @sap-ux/odata-service-inquirer@2.21.0

## 0.4.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/abap-deploy-config-writer@0.4.0
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/feature-toggle@0.4.0
    - @sap-ux/fiori-elements-writer@2.9.0
    - @sap-ux/fiori-generator-shared@0.15.0
    - @sap-ux/fiori-tools-settings@0.3.0
    - @sap-ux/guided-answers-helper@0.5.0
    - @sap-ux/inquirer-common@0.12.0
    - @sap-ux/launch-config@0.11.0
    - @sap-ux/logger@0.9.0
    - @sap-ux/odata-service-inquirer@2.21.0
    - @sap-ux/project-access@1.37.0
    - @sap-ux/project-input-validator@0.7.0
    - @sap-ux/store@1.6.0
    - @sap-ux/system-access@0.8.0
    - @sap-ux/ui5-info@0.14.0

## 0.3.328

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.140
- @sap-ux/inquirer-common@0.11.48
- @sap-ux/odata-service-inquirer@2.20.25

## 0.3.327

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/abap-deploy-config-writer@0.3.18
    - @sap-ux/axios-extension@1.25.37
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/feature-toggle@0.3.9
    - @sap-ux/fiori-elements-writer@2.8.139
    - @sap-ux/fiori-generator-shared@0.14.2
    - @sap-ux/fiori-tools-settings@0.2.4
    - @sap-ux/guided-answers-helper@0.4.3
    - @sap-ux/inquirer-common@0.11.47
    - @sap-ux/launch-config@0.10.92
    - @sap-ux/logger@0.8.6
    - @sap-ux/odata-service-inquirer@2.20.24
    - @sap-ux/project-access@1.36.5
    - @sap-ux/project-input-validator@0.6.84
    - @sap-ux/store@1.5.14
    - @sap-ux/system-access@0.7.13
    - @sap-ux/ui5-info@0.13.22

## 0.3.326

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/axios-extension@1.25.36
    - @sap-ux/odata-service-inquirer@2.20.23
    - @sap-ux/project-access@1.36.4
    - @sap-ux/fiori-generator-shared@0.14.1
    - @sap-ux/system-access@0.7.12
    - @sap-ux/fiori-elements-writer@2.8.138
    - @sap-ux/inquirer-common@0.11.46
    - @sap-ux/abap-deploy-config-writer@0.3.17
    - @sap-ux/launch-config@0.10.91
    - @sap-ux/project-input-validator@0.6.83

## 0.3.325

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- Updated dependencies [9360ea5]
    - @sap-ux/fiori-generator-shared@0.14.0
    - @sap-ux/fiori-elements-writer@2.8.137
    - @sap-ux/inquirer-common@0.11.45
    - @sap-ux/odata-service-inquirer@2.20.22

## 0.3.324

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
- Updated dependencies [678a08e]
    - @sap-ux/axios-extension@1.25.35
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/inquirer-common@0.11.44
    - @sap-ux/odata-service-inquirer@2.20.21
    - @sap-ux/ui5-info@0.13.21
    - @sap-ux/fiori-generator-shared@0.13.105
    - @sap-ux/system-access@0.7.11
    - @sap-ux/abap-deploy-config-writer@0.3.16
    - @sap-ux/fiori-elements-writer@2.8.136
    - @sap-ux/launch-config@0.10.90
    - @sap-ux/project-access@1.36.3
    - @sap-ux/project-input-validator@0.6.82

## 0.3.323

_Released: 2026-04-30T15:37:27Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.135
- @sap-ux/odata-service-inquirer@2.20.20

## 0.3.322

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/system-access@0.7.10
    - @sap-ux/axios-extension@1.25.34
    - @sap-ux/abap-deploy-config-writer@0.3.15
    - @sap-ux/fiori-elements-writer@2.8.134
    - @sap-ux/fiori-generator-shared@0.13.104
    - @sap-ux/inquirer-common@0.11.43
    - @sap-ux/odata-service-inquirer@2.20.20
    - @sap-ux/project-access@1.36.2
    - @sap-ux/launch-config@0.10.89
    - @sap-ux/project-input-validator@0.6.81

## 0.3.321

_Released: 2026-04-30T13:10:33Z_

### Patch Changes

- Updated dependencies [a4b90ca]
    - @sap-ux/project-input-validator@0.6.80
    - @sap-ux/odata-service-inquirer@2.20.19

## 0.3.320

_Released: 2026-04-29T16:22:20Z_

### Patch Changes

- Updated dependencies [8b2c55b]
    - @sap-ux/odata-service-inquirer@2.20.18

## 0.3.319

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
- Updated dependencies [3945459]
    - @sap-ux/axios-extension@1.25.33
    - @sap-ux/project-access@1.36.1
    - @sap-ux/odata-service-inquirer@2.20.17
    - @sap-ux/fiori-elements-writer@2.8.133
    - @sap-ux/fiori-generator-shared@0.13.103
    - @sap-ux/system-access@0.7.9
    - @sap-ux/abap-deploy-config-writer@0.3.14
    - @sap-ux/inquirer-common@0.11.42
    - @sap-ux/launch-config@0.10.88
    - @sap-ux/project-input-validator@0.6.79

## 0.3.318

_Released: 2026-04-28T12:02:15Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.132
- @sap-ux/odata-service-inquirer@2.20.16

## 0.3.317

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/project-access@1.36.0
    - @sap-ux/abap-deploy-config-writer@0.3.13
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-elements-writer@2.8.131
    - @sap-ux/fiori-generator-shared@0.13.102
    - @sap-ux/inquirer-common@0.11.41
    - @sap-ux/launch-config@0.10.87
    - @sap-ux/odata-service-inquirer@2.20.16
    - @sap-ux/project-input-validator@0.6.78
    - @sap-ux/system-access@0.7.8

## 0.3.316

_Released: 2026-04-27T15:50:47Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.130
- @sap-ux/odata-service-inquirer@2.20.15

## 0.3.315

_Released: 2026-04-24T09:57:47Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.129
- @sap-ux/odata-service-inquirer@2.20.15

## 0.3.314

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- Updated dependencies [03d3ea1]
    - @sap-ux/project-access@1.35.21
    - @sap-ux/fiori-elements-writer@2.8.128
    - @sap-ux/abap-deploy-config-writer@0.3.12
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.101
    - @sap-ux/inquirer-common@0.11.40
    - @sap-ux/launch-config@0.10.86
    - @sap-ux/odata-service-inquirer@2.20.15
    - @sap-ux/project-input-validator@0.6.77
    - @sap-ux/system-access@0.7.8

## 0.3.313

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/fiori-generator-shared@0.13.100
    - @sap-ux/odata-service-inquirer@2.20.14
    - @sap-ux/system-access@0.7.8
    - @sap-ux/fiori-elements-writer@2.8.127
    - @sap-ux/inquirer-common@0.11.39
    - @sap-ux/abap-deploy-config-writer@0.3.11

## 0.3.312

_Released: 2026-04-22T15:02:56Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.126
- @sap-ux/odata-service-inquirer@2.20.13

## 0.3.311

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- Updated dependencies [9a48e63]
    - @sap-ux/ui5-info@0.13.20
    - @sap-ux/inquirer-common@0.11.38
    - @sap-ux/launch-config@0.10.85
    - @sap-ux/odata-service-inquirer@2.20.13

## 0.3.310

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.99
- @sap-ux/inquirer-common@0.11.37
- @sap-ux/odata-service-inquirer@2.20.12
- @sap-ux/fiori-elements-writer@2.8.125

## 0.3.309

_Released: 2026-04-14T21:37:37Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.124
- @sap-ux/odata-service-inquirer@2.20.11

## 0.3.308

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/axios-extension@1.25.31
    - @sap-ux/fiori-generator-shared@0.13.98
    - @sap-ux/inquirer-common@0.11.36
    - @sap-ux/odata-service-inquirer@2.20.11
    - @sap-ux/system-access@0.7.7
    - @sap-ux/fiori-elements-writer@2.8.123
    - @sap-ux/abap-deploy-config-writer@0.3.10

## 0.3.307

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/axios-extension@1.25.30
    - @sap-ux/btp-utils@1.1.13
    - @sap-ux/inquirer-common@0.11.35
    - @sap-ux/odata-service-inquirer@2.20.10
    - @sap-ux/ui5-info@0.13.19
    - @sap-ux/fiori-generator-shared@0.13.97
    - @sap-ux/system-access@0.7.6
    - @sap-ux/abap-deploy-config-writer@0.3.9
    - @sap-ux/fiori-elements-writer@2.8.122
    - @sap-ux/launch-config@0.10.84
    - @sap-ux/project-access@1.35.20
    - @sap-ux/project-input-validator@0.6.76

## 0.3.306

_Released: 2026-04-13T13:12:49Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.121
- @sap-ux/odata-service-inquirer@2.20.9

## 0.3.305

_Released: 2026-04-09T20:40:49Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.120
- @sap-ux/odata-service-inquirer@2.20.9

## 0.3.304

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
- Updated dependencies [f1e4481]
    - @sap-ux/abap-deploy-config-writer@0.3.8
    - @sap-ux/axios-extension@1.25.29
    - @sap-ux/fiori-elements-writer@2.8.119
    - @sap-ux/inquirer-common@0.11.34
    - @sap-ux/logger@0.8.5
    - @sap-ux/fiori-generator-shared@0.13.96
    - @sap-ux/odata-service-inquirer@2.20.9
    - @sap-ux/system-access@0.7.5
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/launch-config@0.10.83
    - @sap-ux/project-access@1.35.19
    - @sap-ux/store@1.5.13
    - @sap-ux/ui5-info@0.13.18
    - @sap-ux/project-input-validator@0.6.75

## 0.3.303

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- Updated dependencies [3291f6c]
    - @sap-ux/project-access@1.35.18
    - @sap-ux/abap-deploy-config-writer@0.3.7
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/fiori-elements-writer@2.8.118
    - @sap-ux/fiori-generator-shared@0.13.95
    - @sap-ux/inquirer-common@0.11.33
    - @sap-ux/launch-config@0.10.82
    - @sap-ux/odata-service-inquirer@2.20.8
    - @sap-ux/project-input-validator@0.6.74
    - @sap-ux/system-access@0.7.4

## 0.3.302

_Released: 2026-04-01T09:52:29Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.117
- @sap-ux/odata-service-inquirer@2.20.7

## 0.3.301

_Released: 2026-03-31T14:07:26Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.116
- @sap-ux/odata-service-inquirer@2.20.7

## 0.3.300

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(repo-app-import-sub-generator): upgrade @sap-devx/yeoman-ui-types 1.22.0 → 1.23.0 (runtime dep); upgrade devDependencies (jest 30, i18next 25, @types/yeoman-generator 5.2.14)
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
    - @sap-ux/feature-toggle@0.3.8
    - @sap-ux/fiori-elements-writer@2.8.115
    - @sap-ux/fiori-generator-shared@0.13.94
    - @sap-ux/inquirer-common@0.11.32
    - @sap-ux/launch-config@0.10.81
    - @sap-ux/logger@0.8.4
    - @sap-ux/odata-service-inquirer@2.20.7
    - @sap-ux/project-input-validator@0.6.73
    - @sap-ux/store@1.5.12
    - @sap-ux/system-access@0.7.4
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/project-access@1.35.17
    - @sap-ux/ui5-info@0.13.17
    - @sap-ux/abap-deploy-config-writer@0.3.6

## 0.3.299

_Released: 2026-03-27T16:43:53Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.114
- @sap-ux/odata-service-inquirer@2.20.6

## 0.3.298

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.93
- @sap-ux/inquirer-common@0.11.31
- @sap-ux/odata-service-inquirer@2.20.6
- @sap-ux/fiori-elements-writer@2.8.113

## 0.3.297

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/axios-extension@1.25.27
    - @sap-ux/fiori-generator-shared@0.13.92
    - @sap-ux/inquirer-common@0.11.30
    - @sap-ux/odata-service-inquirer@2.20.5
    - @sap-ux/system-access@0.7.3
    - @sap-ux/fiori-elements-writer@2.8.112
    - @sap-ux/abap-deploy-config-writer@0.3.5

## 0.3.296

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- Updated dependencies [b66e827]
    - @sap-ux/project-access@1.35.17
    - @sap-ux/abap-deploy-config-writer@0.3.4
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/fiori-elements-writer@2.8.111
    - @sap-ux/fiori-generator-shared@0.13.91
    - @sap-ux/inquirer-common@0.11.29
    - @sap-ux/launch-config@0.10.80
    - @sap-ux/odata-service-inquirer@2.20.4
    - @sap-ux/project-input-validator@0.6.72
    - @sap-ux/system-access@0.7.2

## 0.3.295

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(repo-app-import-sub-generator): upgrade runtime dependencies (adm-zip 0.5.16, i18next 25.8.20)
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
    - @sap-ux/abap-deploy-config-writer@0.3.3
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/fiori-elements-writer@2.8.110
    - @sap-ux/fiori-generator-shared@0.13.90
    - @sap-ux/inquirer-common@0.11.28
    - @sap-ux/launch-config@0.10.79
    - @sap-ux/logger@0.8.3
    - @sap-ux/odata-service-inquirer@2.20.3
    - @sap-ux/project-access@1.35.16
    - @sap-ux/project-input-validator@0.6.71
    - @sap-ux/store@1.5.11
    - @sap-ux/ui5-info@0.13.16
    - @sap-ux/system-access@0.7.2

## 0.3.294

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- Updated dependencies [f384ace]
    - @sap-ux/project-access@1.35.15
    - @sap-ux/abap-deploy-config-writer@0.3.2
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/fiori-elements-writer@2.8.109
    - @sap-ux/fiori-generator-shared@0.13.89
    - @sap-ux/inquirer-common@0.11.27
    - @sap-ux/launch-config@0.10.78
    - @sap-ux/odata-service-inquirer@2.20.2
    - @sap-ux/project-input-validator@0.6.70
    - @sap-ux/system-access@0.7.1

## 0.3.293

_Released: 2026-03-24T08:12:44Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.108
- @sap-ux/odata-service-inquirer@2.20.1

## 0.3.292

_Released: 2026-03-23T18:25:40Z_

### Patch Changes

- Updated dependencies [c0e05ab]
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/fiori-generator-shared@0.13.88
    - @sap-ux/odata-service-inquirer@2.20.1
    - @sap-ux/system-access@0.7.1
    - @sap-ux/abap-deploy-config-writer@0.3.1

## 0.3.291

_Released: 2026-03-20T16:07:49Z_

### Patch Changes

- Updated dependencies [25e5177]
    - @sap-ux/abap-deploy-config-writer@0.3.0
    - @sap-ux/odata-service-inquirer@2.20.0
    - @sap-ux/system-access@0.7.0
    - @sap-ux/fiori-elements-writer@2.8.107
    - @sap-ux/inquirer-common@0.11.26
    - @sap-ux/launch-config@0.10.77
    - @sap-ux/project-access@1.35.14
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/fiori-generator-shared@0.13.88
    - @sap-ux/project-input-validator@0.6.69

## 0.3.290

_Released: 2026-03-19T16:10:59Z_

### Patch Changes

- Updated dependencies [b516f01]
    - @sap-ux/fiori-elements-writer@2.8.106
    - @sap-ux/odata-service-inquirer@2.19.14

## 0.3.289

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- Updated dependencies [ae6758f]
    - @sap-ux/fiori-generator-shared@0.13.87
    - @sap-ux/fiori-elements-writer@2.8.105
    - @sap-ux/inquirer-common@0.11.25
    - @sap-ux/odata-service-inquirer@2.19.14

## 0.3.288

_Released: 2026-03-18T14:50:43Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.104
- @sap-ux/odata-service-inquirer@2.19.13

## 0.3.287

_Released: 2026-03-18T12:34:00Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.103
- @sap-ux/odata-service-inquirer@2.19.13

## 0.3.286

_Released: 2026-03-17T07:55:04Z_

### Patch Changes

- Updated dependencies [a854433]
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/odata-service-inquirer@2.19.13
    - @sap-ux/system-access@0.6.66
    - @sap-ux/abap-deploy-config-writer@0.2.93

## 0.3.285

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/axios-extension@1.25.23
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/system-access@0.6.65
    - @sap-ux/ui5-info@0.13.15
    - @sap-ux/fiori-elements-writer@2.8.102
    - @sap-ux/fiori-generator-shared@0.13.86
    - @sap-ux/inquirer-common@0.11.24
    - @sap-ux/launch-config@0.10.76
    - @sap-ux/odata-service-inquirer@2.19.12
    - @sap-ux/project-input-validator@0.6.68
    - @sap-ux/store@1.5.10
    - @sap-ux/abap-deploy-config-writer@0.2.92

## 0.3.284

_Released: 2026-03-16T23:16:05Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.101
- @sap-ux/odata-service-inquirer@2.19.11

## 0.3.283

_Released: 2026-03-16T17:06:45Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.100
- @sap-ux/odata-service-inquirer@2.19.11

## 0.3.282

_Released: 2026-03-11T16:49:00Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.99
- @sap-ux/odata-service-inquirer@2.19.11

## 0.3.281

_Released: 2026-03-11T11:14:18Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.98
- @sap-ux/odata-service-inquirer@2.19.11

## 0.3.280

_Released: 2026-03-10T10:25:55Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.97
- @sap-ux/odata-service-inquirer@2.19.11

## 0.3.279

_Released: 2026-03-10T07:46:29Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.96
- @sap-ux/odata-service-inquirer@2.19.11

## 0.3.278

_Released: 2026-03-06T14:12:58Z_

### Patch Changes

- Updated dependencies [32d028b]
    - @sap-ux/odata-service-inquirer@2.19.11

## 0.3.277

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.95
- @sap-ux/inquirer-common@0.11.23
- @sap-ux/odata-service-inquirer@2.19.10

## 0.3.276

_Released: 2026-03-06T12:16:42Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.94
- @sap-ux/odata-service-inquirer@2.19.9

## 0.3.275

_Released: 2026-03-05T23:21:37Z_

### Patch Changes

- Updated dependencies [2d21925]
    - @sap-ux/axios-extension@1.25.22
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/odata-service-inquirer@2.19.9
    - @sap-ux/system-access@0.6.64
    - @sap-ux/abap-deploy-config-writer@0.2.91

## 0.3.274

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- Updated dependencies [d834713]
    - @sap-ux/project-access@1.35.13
    - @sap-ux/abap-deploy-config-writer@0.2.90
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/fiori-elements-writer@2.8.93
    - @sap-ux/fiori-generator-shared@0.13.85
    - @sap-ux/inquirer-common@0.11.22
    - @sap-ux/launch-config@0.10.75
    - @sap-ux/odata-service-inquirer@2.19.8
    - @sap-ux/project-input-validator@0.6.67
    - @sap-ux/system-access@0.6.63

## 0.3.273

_Released: 2026-03-05T13:30:55Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.92
- @sap-ux/odata-service-inquirer@2.19.7

## 0.3.272

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- Updated dependencies [7c06ef0]
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/inquirer-common@0.11.21
    - @sap-ux/odata-service-inquirer@2.19.7
    - @sap-ux/project-access@1.35.12
    - @sap-ux/fiori-elements-writer@2.8.91
    - @sap-ux/fiori-generator-shared@0.13.84
    - @sap-ux/system-access@0.6.63
    - @sap-ux/abap-deploy-config-writer@0.2.89
    - @sap-ux/launch-config@0.10.74
    - @sap-ux/project-input-validator@0.6.66

## 0.3.271

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- 5aff25c: fix(deps): update dependency fs-extra to v11
- Updated dependencies [5aff25c]
    - @sap-ux/abap-deploy-config-writer@0.2.88
    - @sap-ux/fiori-elements-writer@2.8.90
    - @sap-ux/odata-service-inquirer@2.19.6
    - @sap-ux/inquirer-common@0.11.20

## 0.3.270

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- f5f9a78: fix(deps): update dependency @sap-devx/yeoman-ui-types to v1.22.0
- 4fc1fe5: fix(deps): update dependency @jest/types to v30.2.0
- ac58145: fix(deps): update dependency fs-extra to v10.1.0
- Updated dependencies [f5f9a78]
- Updated dependencies [ac58145]
- Updated dependencies [45d4797]
    - @sap-ux/inquirer-common@0.11.19
    - @sap-ux/odata-service-inquirer@2.19.5
    - @sap-ux/abap-deploy-config-writer@0.2.87
    - @sap-ux/fiori-elements-writer@2.8.89
    - @sap-ux/logger@0.8.2
    - @sap-ux/axios-extension@1.25.20
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/fiori-generator-shared@0.13.83
    - @sap-ux/launch-config@0.10.73
    - @sap-ux/project-access@1.35.11
    - @sap-ux/store@1.5.9
    - @sap-ux/system-access@0.6.62
    - @sap-ux/ui5-info@0.13.14

## 0.3.269

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- Updated dependencies [2302698]
- Updated dependencies [96e9b9e]
    - @sap-ux/inquirer-common@0.11.18
    - @sap-ux/odata-service-inquirer@2.19.4
    - @sap-ux/axios-extension@1.25.19
    - @sap-ux/fiori-elements-writer@2.8.88
    - @sap-ux/fiori-generator-shared@0.13.82
    - @sap-ux/system-access@0.6.61
    - @sap-ux/abap-deploy-config-writer@0.2.86

## 0.3.268

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- @sap-ux/abap-deploy-config-writer@0.2.85
- @sap-ux/fiori-elements-writer@2.8.87
- @sap-ux/launch-config@0.10.72
- @sap-ux/project-access@1.35.11
- @sap-ux/odata-service-inquirer@2.19.3
- @sap-ux/inquirer-common@0.11.17
- @sap-ux/axios-extension@1.25.18
- @sap-ux/fiori-generator-shared@0.13.82
- @sap-ux/project-input-validator@0.6.65
- @sap-ux/system-access@0.6.60

## 0.3.267

_Released: 2026-03-04T11:44:41Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.86
- @sap-ux/odata-service-inquirer@2.19.2

## 0.3.266

_Released: 2026-03-04T10:34:42Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.85
- @sap-ux/odata-service-inquirer@2.19.2

## 0.3.265

_Released: 2026-03-04T09:03:38Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.84
- @sap-ux/odata-service-inquirer@2.19.2

## 0.3.264

_Released: 2026-03-03T20:14:02Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.83
- @sap-ux/odata-service-inquirer@2.19.2

## 0.3.263

_Released: 2026-03-03T08:27:12Z_

### Patch Changes

- Updated dependencies [4af92b5]
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/odata-service-inquirer@2.19.2
    - @sap-ux/system-access@0.6.60
    - @sap-ux/fiori-elements-writer@2.8.82
    - @sap-ux/abap-deploy-config-writer@0.2.84

## 0.3.262

_Released: 2026-02-27T17:32:57Z_

### Patch Changes

- Updated dependencies [bda1120]
    - @sap-ux/odata-service-inquirer@2.19.1

## 0.3.261

_Released: 2026-02-27T16:28:36Z_

### Patch Changes

- Updated dependencies [698fd9e]
    - @sap-ux/odata-service-inquirer@2.19.0

## 0.3.260

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/odata-service-inquirer@2.18.13
    - @sap-ux/axios-extension@1.25.17
    - @sap-ux/project-access@1.35.10
    - @sap-ux/fiori-elements-writer@2.8.81
    - @sap-ux/inquirer-common@0.11.16
    - @sap-ux/fiori-generator-shared@0.13.81
    - @sap-ux/system-access@0.6.59
    - @sap-ux/abap-deploy-config-writer@0.2.83
    - @sap-ux/launch-config@0.10.71
    - @sap-ux/project-input-validator@0.6.64

## 0.3.259

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/project-input-validator@0.6.63
    - @sap-ux/fiori-generator-shared@0.13.80
    - @sap-ux/odata-service-inquirer@2.18.12
    - @sap-ux/fiori-elements-writer@2.8.80
    - @sap-ux/inquirer-common@0.11.15
    - @sap-ux/launch-config@0.10.70
    - @sap-ux/store@1.5.8
    - @sap-ux/system-access@0.6.58
    - @sap-ux/abap-deploy-config-writer@0.2.82

## 0.3.258

_Released: 2026-02-25T12:30:29Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.79
- @sap-ux/odata-service-inquirer@2.18.11

## 0.3.257

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- Updated dependencies [fd8de2b]
- Updated dependencies [c043712]
- Updated dependencies [b96de78]
    - @sap-ux/launch-config@0.10.69
    - @sap-ux/axios-extension@1.25.16
    - @sap-ux/project-input-validator@0.6.62
    - @sap-ux/project-access@1.35.9
    - @sap-ux/fiori-generator-shared@0.13.79
    - @sap-ux/odata-service-inquirer@2.18.11
    - @sap-ux/system-access@0.6.57
    - @sap-ux/abap-deploy-config-writer@0.2.81
    - @sap-ux/fiori-elements-writer@2.8.78
    - @sap-ux/inquirer-common@0.11.14

## 0.3.256

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- Updated dependencies [0ecc5f1]
    - @sap-ux/project-access@1.35.8
    - @sap-ux/abap-deploy-config-writer@0.2.80
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/fiori-elements-writer@2.8.77
    - @sap-ux/fiori-generator-shared@0.13.78
    - @sap-ux/inquirer-common@0.11.13
    - @sap-ux/launch-config@0.10.68
    - @sap-ux/odata-service-inquirer@2.18.10
    - @sap-ux/project-input-validator@0.6.61
    - @sap-ux/system-access@0.6.56

## 0.3.255

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- @sap-ux/abap-deploy-config-writer@0.2.79
- @sap-ux/fiori-elements-writer@2.8.76
- @sap-ux/launch-config@0.10.67
- @sap-ux/project-access@1.35.7
- @sap-ux/odata-service-inquirer@2.18.9
- @sap-ux/inquirer-common@0.11.12
- @sap-ux/axios-extension@1.25.15
- @sap-ux/fiori-generator-shared@0.13.77
- @sap-ux/project-input-validator@0.6.60
- @sap-ux/system-access@0.6.56

## 0.3.254

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- d588c26: fix(deps): update dependency rimraf to v6.1.3
- Updated dependencies [ff634b0]
- Updated dependencies [d588c26]
    - @sap-ux/inquirer-common@0.11.11
    - @sap-ux/odata-service-inquirer@2.18.8
    - @sap-ux/feature-toggle@0.3.7
    - @sap-ux/system-access@0.6.56
    - @sap-ux/fiori-elements-writer@2.8.75
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/abap-deploy-config-writer@0.2.78
    - @sap-ux/fiori-generator-shared@0.13.76

## 0.3.253

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/fiori-elements-writer@2.8.74
    - @sap-ux/fiori-generator-shared@0.13.76
    - @sap-ux/inquirer-common@0.11.10
    - @sap-ux/launch-config@0.10.66
    - @sap-ux/odata-service-inquirer@2.18.7
    - @sap-ux/project-input-validator@0.6.59
    - @sap-ux/store@1.5.7
    - @sap-ux/system-access@0.6.55
    - @sap-ux/abap-deploy-config-writer@0.2.77

## 0.3.252

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- c94cc8e: fix(deps): update dependency @vscode-logging/logger to v2.0.8
- Updated dependencies [c94cc8e]
- Updated dependencies [bb310dc]
- Updated dependencies [e5bc3ca]
    - @sap-ux/fiori-generator-shared@0.13.75
    - @sap-ux/abap-deploy-config-writer@0.2.76
    - @sap-ux/fiori-elements-writer@2.8.73
    - @sap-ux/inquirer-common@0.11.9
    - @sap-ux/project-access@1.35.6
    - @sap-ux/ui5-info@0.13.13
    - @sap-ux/odata-service-inquirer@2.18.6
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/launch-config@0.10.65
    - @sap-ux/project-input-validator@0.6.58
    - @sap-ux/system-access@0.6.54

## 0.3.251

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/odata-service-inquirer@2.18.5
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/project-access@1.35.5
    - @sap-ux/fiori-elements-writer@2.8.72
    - @sap-ux/inquirer-common@0.11.8
    - @sap-ux/fiori-generator-shared@0.13.74
    - @sap-ux/system-access@0.6.54
    - @sap-ux/abap-deploy-config-writer@0.2.75
    - @sap-ux/launch-config@0.10.64
    - @sap-ux/project-input-validator@0.6.57

## 0.3.250

_Released: 2026-02-17T01:38:30Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.71
- @sap-ux/odata-service-inquirer@2.18.4

## 0.3.249

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/axios-extension@1.25.13
    - @sap-ux/fiori-generator-shared@0.13.73
    - @sap-ux/inquirer-common@0.11.7
    - @sap-ux/odata-service-inquirer@2.18.4
    - @sap-ux/system-access@0.6.53
    - @sap-ux/fiori-elements-writer@2.8.70
    - @sap-ux/abap-deploy-config-writer@0.2.74

## 0.3.248

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- Updated dependencies [bda7356]
    - @sap-ux/axios-extension@1.25.12
    - @sap-ux/fiori-generator-shared@0.13.72
    - @sap-ux/odata-service-inquirer@2.18.3
    - @sap-ux/system-access@0.6.52
    - @sap-ux/abap-deploy-config-writer@0.2.73
    - @sap-ux/fiori-elements-writer@2.8.69
    - @sap-ux/launch-config@0.10.63
    - @sap-ux/project-access@1.35.4
    - @sap-ux/inquirer-common@0.11.6
    - @sap-ux/project-input-validator@0.6.56

## 0.3.247

_Released: 2026-02-16T13:12:09Z_

### Patch Changes

- Updated dependencies [1a922e7]
    - @sap-ux/fiori-elements-writer@2.8.68
    - @sap-ux/odata-service-inquirer@2.18.2

## 0.3.246

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- Updated dependencies [9f94937]
    - @sap-ux/store@1.5.6
    - @sap-ux/fiori-generator-shared@0.13.71
    - @sap-ux/odata-service-inquirer@2.18.2
    - @sap-ux/system-access@0.6.51
    - @sap-ux/abap-deploy-config-writer@0.2.72
    - @sap-ux/inquirer-common@0.11.5
    - @sap-ux/fiori-elements-writer@2.8.67

## 0.3.245

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- Updated dependencies [346f09c]
    - @sap-ux/project-access@1.35.3
    - @sap-ux/abap-deploy-config-writer@0.2.71
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/fiori-elements-writer@2.8.66
    - @sap-ux/fiori-generator-shared@0.13.70
    - @sap-ux/inquirer-common@0.11.4
    - @sap-ux/launch-config@0.10.62
    - @sap-ux/odata-service-inquirer@2.18.1
    - @sap-ux/project-input-validator@0.6.55
    - @sap-ux/system-access@0.6.50

## 0.3.244

_Released: 2026-02-12T12:53:37Z_

### Patch Changes

- Updated dependencies [bb5eea0]
    - @sap-ux/odata-service-inquirer@2.18.0

## 0.3.243

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- Updated dependencies [d2b772d]
    - @sap-ux/project-access@1.35.2
    - @sap-ux/abap-deploy-config-writer@0.2.70
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/fiori-elements-writer@2.8.65
    - @sap-ux/fiori-generator-shared@0.13.69
    - @sap-ux/inquirer-common@0.11.3
    - @sap-ux/launch-config@0.10.61
    - @sap-ux/odata-service-inquirer@2.17.3
    - @sap-ux/project-input-validator@0.6.54
    - @sap-ux/system-access@0.6.50

## 0.3.242

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/odata-service-inquirer@2.17.2
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/inquirer-common@0.11.2
    - @sap-ux/btp-utils@1.1.8
    - @sap-ux/ui5-info@0.13.12
    - @sap-ux/fiori-generator-shared@0.13.68
    - @sap-ux/system-access@0.6.50
    - @sap-ux/abap-deploy-config-writer@0.2.69
    - @sap-ux/fiori-elements-writer@2.8.64
    - @sap-ux/launch-config@0.10.60
    - @sap-ux/project-access@1.35.1
    - @sap-ux/project-input-validator@0.6.53

## 0.3.241

_Released: 2026-02-10T21:03:43Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.63
- @sap-ux/odata-service-inquirer@2.17.1

## 0.3.240

_Released: 2026-02-10T17:22:04Z_

### Patch Changes

- Updated dependencies [2bffca7]
    - @sap-ux/fiori-elements-writer@2.8.62
    - @sap-ux/odata-service-inquirer@2.17.1

## 0.3.239

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- Updated dependencies [1ad56d1]
    - @sap-ux/odata-service-inquirer@2.17.1
    - @sap-ux/inquirer-common@0.11.1

## 0.3.238

_Released: 2026-02-09T11:21:43Z_

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/odata-service-inquirer@2.17.0
    - @sap-ux/inquirer-common@0.11.0
    - @sap-ux/project-access@1.35.0
    - @sap-ux/abap-deploy-config-writer@0.2.68
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/fiori-elements-writer@2.8.61
    - @sap-ux/fiori-generator-shared@0.13.67
    - @sap-ux/launch-config@0.10.59
    - @sap-ux/project-input-validator@0.6.52
    - @sap-ux/system-access@0.6.49

## 0.3.237

_Released: 2026-02-09T10:08:59Z_

### Patch Changes

- Updated dependencies [14e914a]
    - @sap-ux/odata-service-inquirer@2.16.11
    - @sap-ux/fiori-elements-writer@2.8.60

## 0.3.236

_Released: 2026-02-07T13:20:19Z_

### Patch Changes

- Updated dependencies [722266d]
    - @sap-ux/odata-service-inquirer@2.16.10

## 0.3.235

_Released: 2026-02-06T10:18:27Z_

### Patch Changes

- Updated dependencies [ac865af]
    - @sap-ux/odata-service-inquirer@2.16.9

## 0.3.234

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- Updated dependencies [467e6aa]
    - @sap-ux/project-access@1.34.7
    - @sap-ux/abap-deploy-config-writer@0.2.67
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/fiori-elements-writer@2.8.60
    - @sap-ux/fiori-generator-shared@0.13.66
    - @sap-ux/launch-config@0.10.58
    - @sap-ux/odata-service-inquirer@2.16.8
    - @sap-ux/project-input-validator@0.6.51
    - @sap-ux/system-access@0.6.49
    - @sap-ux/inquirer-common@0.10.26

## 0.3.233

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- Updated dependencies [38e215e]
- Updated dependencies [9a96150]
    - @sap-ux/store@1.5.5
    - @sap-ux/odata-service-inquirer@2.16.7
    - @sap-ux/fiori-generator-shared@0.13.65
    - @sap-ux/system-access@0.6.49
    - @sap-ux/abap-deploy-config-writer@0.2.66
    - @sap-ux/inquirer-common@0.10.25
    - @sap-ux/fiori-elements-writer@2.8.59

## 0.3.232

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- Updated dependencies [83e3b70]
    - @sap-ux/store@1.5.4
    - @sap-ux/fiori-generator-shared@0.13.64
    - @sap-ux/odata-service-inquirer@2.16.6
    - @sap-ux/system-access@0.6.48
    - @sap-ux/abap-deploy-config-writer@0.2.65
    - @sap-ux/inquirer-common@0.10.24
    - @sap-ux/fiori-elements-writer@2.8.58

## 0.3.231

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/abap-deploy-config-writer@0.2.64
    - @sap-ux/fiori-elements-writer@2.8.57
    - @sap-ux/fiori-generator-shared@0.13.63
    - @sap-ux/inquirer-common@0.10.23
    - @sap-ux/project-access@1.34.6
    - @sap-ux/ui5-info@0.13.11
    - @sap-ux/odata-service-inquirer@2.16.5
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/launch-config@0.10.57
    - @sap-ux/project-input-validator@0.6.50
    - @sap-ux/system-access@0.6.47

## 0.3.230

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- 9f11dd2: chore - address audit issues
- Updated dependencies [9f11dd2]
    - @sap-ux/odata-service-inquirer@2.16.4
    - @sap-ux/inquirer-common@0.10.22
    - @sap-ux/feature-toggle@0.3.6
    - @sap-ux/system-access@0.6.47
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/fiori-elements-writer@2.8.56
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/abap-deploy-config-writer@0.2.63
    - @sap-ux/fiori-generator-shared@0.13.62

## 0.3.229

_Released: 2026-02-04T15:08:32Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.55
- @sap-ux/odata-service-inquirer@2.16.3

## 0.3.228

_Released: 2026-02-04T14:42:07Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.54
- @sap-ux/odata-service-inquirer@2.16.3

## 0.3.227

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/axios-extension@1.25.9
    - @sap-ux/odata-service-inquirer@2.16.3
    - @sap-ux/project-access@1.34.5
    - @sap-ux/fiori-generator-shared@0.13.61
    - @sap-ux/system-access@0.6.46
    - @sap-ux/fiori-elements-writer@2.8.53
    - @sap-ux/inquirer-common@0.10.21
    - @sap-ux/abap-deploy-config-writer@0.2.62
    - @sap-ux/launch-config@0.10.56
    - @sap-ux/project-input-validator@0.6.49

## 0.3.226

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- ea7a16c: Fix Extend lodash vulnerability
- Updated dependencies [ea7a16c]
    - @sap-ux/abap-deploy-config-writer@0.2.61
    - @sap-ux/axios-extension@1.25.8
    - @sap-ux/fiori-elements-writer@2.8.52
    - @sap-ux/inquirer-common@0.10.20
    - @sap-ux/logger@0.8.1
    - @sap-ux/fiori-generator-shared@0.13.60
    - @sap-ux/odata-service-inquirer@2.16.2
    - @sap-ux/system-access@0.6.45
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/launch-config@0.10.55
    - @sap-ux/project-access@1.34.4
    - @sap-ux/store@1.5.3
    - @sap-ux/ui5-info@0.13.10
    - @sap-ux/project-input-validator@0.6.48

## 0.3.225

_Released: 2026-01-30T10:53:11Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.51
- @sap-ux/odata-service-inquirer@2.16.1

## 0.3.224

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- 6d71400: Changes to support v4.01 odata services
- Updated dependencies [6d71400]
    - @sap-ux/project-access@1.34.3
    - @sap-ux/ui5-info@0.13.9
    - @sap-ux/fiori-elements-writer@2.8.50
    - @sap-ux/inquirer-common@0.10.19
    - @sap-ux/odata-service-inquirer@2.16.1
    - @sap-ux/abap-deploy-config-writer@0.2.60
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/fiori-generator-shared@0.13.59
    - @sap-ux/launch-config@0.10.54
    - @sap-ux/project-input-validator@0.6.47
    - @sap-ux/system-access@0.6.44

## 0.3.223

_Released: 2026-01-29T13:15:38Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.49
- @sap-ux/odata-service-inquirer@2.16.0

## 0.3.222

_Released: 2026-01-28T15:52:09Z_

### Patch Changes

- Updated dependencies [92244b8]
    - @sap-ux/odata-service-inquirer@2.16.0

## 0.3.221

_Released: 2026-01-28T12:56:39Z_

### Patch Changes

- Updated dependencies [1d3e398]
    - @sap-ux/odata-service-inquirer@2.15.0

## 0.3.220

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- Updated dependencies [be6ea11]
    - @sap-ux/store@1.5.2
    - @sap-ux/fiori-generator-shared@0.13.58
    - @sap-ux/odata-service-inquirer@2.14.19
    - @sap-ux/system-access@0.6.44
    - @sap-ux/fiori-elements-writer@2.8.48
    - @sap-ux/abap-deploy-config-writer@0.2.59
    - @sap-ux/inquirer-common@0.10.18

## 0.3.219

_Released: 2026-01-26T13:25:41Z_

### Patch Changes

- Updated dependencies [4368c00]
    - @sap-ux/fiori-elements-writer@2.8.47
    - @sap-ux/odata-service-inquirer@2.14.18

## 0.3.218

_Released: 2026-01-26T09:14:13Z_

### Patch Changes

- Updated dependencies [0492325]
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/fiori-generator-shared@0.13.57
    - @sap-ux/odata-service-inquirer@2.14.18
    - @sap-ux/system-access@0.6.43
    - @sap-ux/abap-deploy-config-writer@0.2.58

## 0.3.217

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.57
- @sap-ux/inquirer-common@0.10.17
- @sap-ux/odata-service-inquirer@2.14.17
- @sap-ux/fiori-elements-writer@2.8.46

## 0.3.216

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- Updated dependencies [d11943d]
    - @sap-ux/fiori-elements-writer@2.8.45
    - @sap-ux/fiori-generator-shared@0.13.56
    - @sap-ux/inquirer-common@0.10.16
    - @sap-ux/launch-config@0.10.53
    - @sap-ux/odata-service-inquirer@2.14.16
    - @sap-ux/project-input-validator@0.6.46

## 0.3.215

_Released: 2026-01-23T14:04:48Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.44
- @sap-ux/odata-service-inquirer@2.14.15

## 0.3.214

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- Updated dependencies [32f8644]
    - @sap-ux/store@1.5.1
    - @sap-ux/fiori-generator-shared@0.13.55
    - @sap-ux/odata-service-inquirer@2.14.15
    - @sap-ux/system-access@0.6.42
    - @sap-ux/abap-deploy-config-writer@0.2.57
    - @sap-ux/inquirer-common@0.10.15
    - @sap-ux/fiori-elements-writer@2.8.43

## 0.3.213

_Released: 2026-01-23T10:10:07Z_

### Patch Changes

- Updated dependencies [e746e10]
    - @sap-ux/odata-service-inquirer@2.14.14

## 0.3.212

_Released: 2026-01-22T13:16:27Z_

### Patch Changes

- Updated dependencies [a90c3e7]
    - @sap-ux/odata-service-inquirer@2.14.13

## 0.3.211

_Released: 2026-01-21T17:53:12Z_

### Patch Changes

- Updated dependencies [f31a340]
    - @sap-ux/odata-service-inquirer@2.14.12

## 0.3.210

_Released: 2026-01-21T14:01:11Z_

### Patch Changes

- Updated dependencies [43a86e2]
    - @sap-ux/odata-service-inquirer@2.14.11

## 0.3.209

_Released: 2026-01-20T14:28:12Z_

### Patch Changes

- Updated dependencies [33d92e4]
    - @sap-ux/odata-service-inquirer@2.14.10

## 0.3.208

_Released: 2026-01-20T12:48:23Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.42
- @sap-ux/odata-service-inquirer@2.14.9

## 0.3.207

_Released: 2026-01-20T12:04:18Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.41
- @sap-ux/odata-service-inquirer@2.14.9

## 0.3.206

_Released: 2026-01-20T11:22:57Z_

### Patch Changes

- Updated dependencies [090cdec]
    - @sap-ux/odata-service-inquirer@2.14.9

## 0.3.205

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- Updated dependencies [9aad34c]
    - @sap-ux/ui5-info@0.13.8
    - @sap-ux/inquirer-common@0.10.14
    - @sap-ux/launch-config@0.10.52
    - @sap-ux/odata-service-inquirer@2.14.8

## 0.3.204

_Released: 2026-01-16T14:56:13Z_

### Patch Changes

- 7597059: add new promp option to hide 'New System' from system selection list
- Updated dependencies [7597059]
    - @sap-ux/odata-service-inquirer@2.14.7

## 0.3.203

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- Updated dependencies [be67fc4]
    - @sap-ux/project-access@1.34.2
    - @sap-ux/fiori-elements-writer@2.8.40
    - @sap-ux/abap-deploy-config-writer@0.2.56
    - @sap-ux/launch-config@0.10.51
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.54
    - @sap-ux/odata-service-inquirer@2.14.6
    - @sap-ux/project-input-validator@0.6.45
    - @sap-ux/system-access@0.6.41
    - @sap-ux/inquirer-common@0.10.13

## 0.3.202

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- Updated dependencies [c9fd939]
    - @sap-ux/store@1.5.0
    - @sap-ux/fiori-generator-shared@0.13.53
    - @sap-ux/odata-service-inquirer@2.14.5
    - @sap-ux/system-access@0.6.41
    - @sap-ux/abap-deploy-config-writer@0.2.55
    - @sap-ux/inquirer-common@0.10.12
    - @sap-ux/fiori-elements-writer@2.8.39

## 0.3.201

_Released: 2026-01-16T10:16:49Z_

### Patch Changes

- Updated dependencies [4ec10e4]
    - @sap-ux/odata-service-inquirer@2.14.4

## 0.3.200

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- Updated dependencies [55ac9f0]
    - @sap-ux/fiori-elements-writer@2.8.38
    - @sap-ux/project-access@1.34.1
    - @sap-ux/odata-service-inquirer@2.14.3
    - @sap-ux/abap-deploy-config-writer@0.2.54
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.52
    - @sap-ux/launch-config@0.10.50
    - @sap-ux/project-input-validator@0.6.44
    - @sap-ux/system-access@0.6.40
    - @sap-ux/inquirer-common@0.10.11

## 0.3.199

_Released: 2026-01-15T12:16:35Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.37
- @sap-ux/odata-service-inquirer@2.14.2

## 0.3.198

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- Updated dependencies [b132944]
    - @sap-ux/project-access@1.34.0
    - @sap-ux/fiori-elements-writer@2.8.36
    - @sap-ux/abap-deploy-config-writer@0.2.53
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.51
    - @sap-ux/launch-config@0.10.49
    - @sap-ux/odata-service-inquirer@2.14.2
    - @sap-ux/project-input-validator@0.6.43
    - @sap-ux/system-access@0.6.40
    - @sap-ux/inquirer-common@0.10.10

## 0.3.197

_Released: 2026-01-13T18:24:08Z_

### Patch Changes

- Updated dependencies [5d2a018]
    - @sap-ux/odata-service-inquirer@2.14.1

## 0.3.196

_Released: 2026-01-13T10:50:18Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.35
- @sap-ux/odata-service-inquirer@2.14.0

## 0.3.195

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- Updated dependencies [f13d1c2]
    - @sap-ux/odata-service-inquirer@2.14.0
    - @sap-ux/project-access@1.33.2
    - @sap-ux/abap-deploy-config-writer@0.2.52
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/fiori-generator-shared@0.13.50
    - @sap-ux/launch-config@0.10.48
    - @sap-ux/project-input-validator@0.6.42
    - @sap-ux/system-access@0.6.40
    - @sap-ux/fiori-elements-writer@2.8.34
    - @sap-ux/inquirer-common@0.10.9

## 0.3.194

_Released: 2026-01-12T09:10:27Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.33
- @sap-ux/odata-service-inquirer@2.13.10

## 0.3.193

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/odata-service-inquirer@2.13.10
    - @sap-ux/fiori-elements-writer@2.8.32
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/inquirer-common@0.10.8
    - @sap-ux/project-access@1.33.1
    - @sap-ux/launch-config@0.10.47
    - @sap-ux/fiori-generator-shared@0.13.49
    - @sap-ux/system-access@0.6.40
    - @sap-ux/abap-deploy-config-writer@0.2.51
    - @sap-ux/project-input-validator@0.6.41

## 0.3.192

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- Updated dependencies [2204ad3]
    - @sap-ux/odata-service-inquirer@2.13.9
    - @sap-ux/axios-extension@1.25.5
    - @sap-ux/inquirer-common@0.10.7
    - @sap-ux/fiori-elements-writer@2.8.31
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/system-access@0.6.39
    - @sap-ux/abap-deploy-config-writer@0.2.50

## 0.3.191

_Released: 2026-01-07T16:03:58Z_

### Patch Changes

- Updated dependencies [4e0f204]
    - @sap-ux/axios-extension@1.25.4
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/odata-service-inquirer@2.13.8
    - @sap-ux/system-access@0.6.38
    - @sap-ux/abap-deploy-config-writer@0.2.49

## 0.3.190

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- Updated dependencies [6382440]
    - @sap-ux/inquirer-common@0.10.6
    - @sap-ux/odata-service-inquirer@2.13.7

## 0.3.189

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- Updated dependencies [03598eb]
    - @sap-ux/fiori-generator-shared@0.13.48
    - @sap-ux/ui5-info@0.13.7
    - @sap-ux/odata-service-inquirer@2.13.6
    - @sap-ux/fiori-elements-writer@2.8.30
    - @sap-ux/inquirer-common@0.10.5
    - @sap-ux/launch-config@0.10.46

## 0.3.188

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- 62bb798: set conflicter option
- Updated dependencies [62bb798]
    - @sap-ux/fiori-generator-shared@0.13.47
    - @sap-ux/fiori-elements-writer@2.8.29
    - @sap-ux/inquirer-common@0.10.4
    - @sap-ux/odata-service-inquirer@2.13.5

## 0.3.187

_Released: 2025-12-23T18:45:16Z_

### Patch Changes

- Updated dependencies [d24f36d]
    - @sap-ux/fiori-elements-writer@2.8.28
    - @sap-ux/odata-service-inquirer@2.13.4

## 0.3.186

_Released: 2025-12-22T17:36:43Z_

### Patch Changes

- Updated dependencies [14a1bc2]
    - @sap-ux/axios-extension@1.25.3
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/odata-service-inquirer@2.13.4
    - @sap-ux/system-access@0.6.37
    - @sap-ux/abap-deploy-config-writer@0.2.48

## 0.3.185

_Released: 2025-12-19T15:33:24Z_

### Patch Changes

- Updated dependencies [dad2bd7]
    - @sap-ux/fiori-elements-writer@2.8.27
    - @sap-ux/odata-service-inquirer@2.13.3

## 0.3.184

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0
    - @sap-ux/project-access@1.33.0
    - @sap-ux/axios-extension@1.25.2
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/fiori-elements-writer@2.8.26
    - @sap-ux/fiori-generator-shared@0.13.46
    - @sap-ux/inquirer-common@0.10.3
    - @sap-ux/launch-config@0.10.45
    - @sap-ux/odata-service-inquirer@2.13.3
    - @sap-ux/store@1.4.2
    - @sap-ux/system-access@0.6.36
    - @sap-ux/ui5-info@0.13.6
    - @sap-ux/abap-deploy-config-writer@0.2.47
    - @sap-ux/project-input-validator@0.6.40

## 0.3.183

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/abap-deploy-config-writer@0.2.46
    - @sap-ux/project-input-validator@0.6.39
    - @sap-ux/odata-service-inquirer@2.13.2
    - @sap-ux/fiori-elements-writer@2.8.25
    - @sap-ux/axios-extension@1.25.1
    - @sap-ux/inquirer-common@0.10.2
    - @sap-ux/project-access@1.32.17
    - @sap-ux/system-access@0.6.35
    - @sap-ux/ui5-info@0.13.5
    - @sap-ux/logger@0.7.3
    - @sap-ux/store@1.4.1
    - @sap-ux/fiori-generator-shared@0.13.45
    - @sap-ux/launch-config@0.10.44
    - @sap-ux/btp-utils@1.1.6

## 0.3.182

_Released: 2025-12-18T14:44:52Z_

### Patch Changes

- Updated dependencies [cda79d4]
    - @sap-ux/odata-service-inquirer@2.13.1

## 0.3.181

_Released: 2025-12-18T13:13:52Z_

### Patch Changes

- Updated dependencies [691ab27]
    - @sap-ux/odata-service-inquirer@2.13.0
    - @sap-ux/fiori-elements-writer@2.8.24
    - @sap-ux/inquirer-common@0.10.1

## 0.3.180

_Released: 2025-12-18T08:56:52Z_

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/odata-service-inquirer@2.12.0
    - @sap-ux/axios-extension@1.25.0
    - @sap-ux/inquirer-common@0.10.0
    - @sap-ux/fiori-elements-writer@2.8.23
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/system-access@0.6.34
    - @sap-ux/abap-deploy-config-writer@0.2.45

## 0.3.179

_Released: 2025-12-17T11:17:40Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.22
- @sap-ux/odata-service-inquirer@2.11.22

## 0.3.178

_Released: 2025-12-16T13:10:35Z_

### Patch Changes

- Updated dependencies [7db4f79]
    - @sap-ux/fiori-elements-writer@2.8.21
    - @sap-ux/odata-service-inquirer@2.11.22

## 0.3.177

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- Updated dependencies [ba58398]
    - @sap-ux/store@1.4.0
    - @sap-ux/odata-service-inquirer@2.11.22
    - @sap-ux/system-access@0.6.33
    - @sap-ux/fiori-generator-shared@0.13.44
    - @sap-ux/abap-deploy-config-writer@0.2.44
    - @sap-ux/inquirer-common@0.9.17
    - @sap-ux/fiori-elements-writer@2.8.20

## 0.3.176

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/abap-deploy-config-writer@0.2.43
    - @sap-ux/project-input-validator@0.6.38
    - @sap-ux/fiori-generator-shared@0.13.43
    - @sap-ux/odata-service-inquirer@2.11.21
    - @sap-ux/fiori-elements-writer@2.8.19
    - @sap-ux/guided-answers-helper@0.4.2
    - @sap-ux/fiori-tools-settings@0.2.3
    - @sap-ux/axios-extension@1.24.6
    - @sap-ux/inquirer-common@0.9.16
    - @sap-ux/feature-toggle@0.3.5
    - @sap-ux/project-access@1.32.16
    - @sap-ux/launch-config@0.10.43
    - @sap-ux/system-access@0.6.32
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/ui5-info@0.13.4
    - @sap-ux/logger@0.7.2
    - @sap-ux/store@1.3.5

## 0.3.175

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- Updated dependencies [7217d7d]
    - @sap-ux/project-access@1.32.15
    - @sap-ux/abap-deploy-config-writer@0.2.42
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/fiori-generator-shared@0.13.42
    - @sap-ux/launch-config@0.10.42
    - @sap-ux/odata-service-inquirer@2.11.20
    - @sap-ux/project-input-validator@0.6.37
    - @sap-ux/system-access@0.6.31
    - @sap-ux/fiori-elements-writer@2.8.18
    - @sap-ux/inquirer-common@0.9.15

## 0.3.174

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.17
- @sap-ux/inquirer-common@0.9.14
- @sap-ux/odata-service-inquirer@2.11.19

## 0.3.173

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- Updated dependencies [4bdced0]
    - @sap-ux/project-access@1.32.14
    - @sap-ux/abap-deploy-config-writer@0.2.41
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/fiori-generator-shared@0.13.41
    - @sap-ux/launch-config@0.10.41
    - @sap-ux/odata-service-inquirer@2.11.18
    - @sap-ux/project-input-validator@0.6.36
    - @sap-ux/system-access@0.6.31
    - @sap-ux/fiori-elements-writer@2.8.16
    - @sap-ux/inquirer-common@0.9.13

## 0.3.172

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- Updated dependencies [985223a]
    - @sap-ux/project-access@1.32.13
    - @sap-ux/abap-deploy-config-writer@0.2.40
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/fiori-generator-shared@0.13.40
    - @sap-ux/launch-config@0.10.40
    - @sap-ux/odata-service-inquirer@2.11.17
    - @sap-ux/project-input-validator@0.6.35
    - @sap-ux/system-access@0.6.31
    - @sap-ux/fiori-elements-writer@2.8.15
    - @sap-ux/inquirer-common@0.9.12

## 0.3.171

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues
- Updated dependencies [037a430]
    - @sap-ux/abap-deploy-config-writer@0.2.39
    - @sap-ux/odata-service-inquirer@2.11.16
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/system-access@0.6.31
    - @sap-ux/store@1.3.4
    - @sap-ux/fiori-generator-shared@0.13.39
    - @sap-ux/inquirer-common@0.9.11
    - @sap-ux/fiori-elements-writer@2.8.14

## 0.3.170

_Released: 2025-12-08T11:51:00Z_

### Patch Changes

- Updated dependencies [f71a139]
    - @sap-ux/axios-extension@1.24.4
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/odata-service-inquirer@2.11.15
    - @sap-ux/system-access@0.6.30
    - @sap-ux/abap-deploy-config-writer@0.2.38

## 0.3.169

_Released: 2025-12-05T13:00:51Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.13
- @sap-ux/odata-service-inquirer@2.11.14

## 0.3.168

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- Updated dependencies [d202c17]
    - @sap-ux/fiori-generator-shared@0.13.38
    - @sap-ux/fiori-elements-writer@2.8.12
    - @sap-ux/inquirer-common@0.9.10
    - @sap-ux/odata-service-inquirer@2.11.14

## 0.3.167

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- Updated dependencies [45fe64e]
    - @sap-ux/project-access@1.32.12
    - @sap-ux/abap-deploy-config-writer@0.2.37
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/fiori-generator-shared@0.13.37
    - @sap-ux/launch-config@0.10.39
    - @sap-ux/odata-service-inquirer@2.11.13
    - @sap-ux/project-input-validator@0.6.34
    - @sap-ux/system-access@0.6.29
    - @sap-ux/fiori-elements-writer@2.8.11
    - @sap-ux/inquirer-common@0.9.9

## 0.3.166

_Released: 2025-12-04T09:20:42Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.10
- @sap-ux/odata-service-inquirer@2.11.12

## 0.3.165

_Released: 2025-12-01T15:39:41Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.9
- @sap-ux/odata-service-inquirer@2.11.12

## 0.3.164

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- Updated dependencies [07725fe]
    - @sap-ux/project-access@1.32.11
    - @sap-ux/fiori-elements-writer@2.8.8
    - @sap-ux/abap-deploy-config-writer@0.2.36
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/fiori-generator-shared@0.13.36
    - @sap-ux/launch-config@0.10.38
    - @sap-ux/odata-service-inquirer@2.11.12
    - @sap-ux/project-input-validator@0.6.33
    - @sap-ux/system-access@0.6.29
    - @sap-ux/inquirer-common@0.9.8

## 0.3.163

_Released: 2025-11-26T16:43:07Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.7
- @sap-ux/odata-service-inquirer@2.11.11

## 0.3.162

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/fiori-elements-writer@2.8.6
    - @sap-ux/inquirer-common@0.9.7
    - @sap-ux/odata-service-inquirer@2.11.11
    - @sap-ux/fiori-generator-shared@0.13.35
    - @sap-ux/system-access@0.6.29
    - @sap-ux/abap-deploy-config-writer@0.2.35
    - @sap-ux/launch-config@0.10.37
    - @sap-ux/project-access@1.32.10
    - @sap-ux/project-input-validator@0.6.32

## 0.3.161

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- Updated dependencies [1c45a4d]
    - @sap-ux/ui5-info@0.13.3
    - @sap-ux/inquirer-common@0.9.6
    - @sap-ux/launch-config@0.10.36
    - @sap-ux/odata-service-inquirer@2.11.10

## 0.3.160

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- Updated dependencies [597834f]
    - @sap-ux/odata-service-inquirer@2.11.9
    - @sap-ux/inquirer-common@0.9.5
    - @sap-ux/fiori-elements-writer@2.8.5

## 0.3.159

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- Updated dependencies [7c09c8e]
- Updated dependencies [1c13c9c]
    - @sap-ux/project-access@1.32.9
    - @sap-ux/abap-deploy-config-writer@0.2.34
    - @sap-ux/axios-extension@1.24.2
    - @sap-ux/fiori-generator-shared@0.13.34
    - @sap-ux/launch-config@0.10.35
    - @sap-ux/odata-service-inquirer@2.11.8
    - @sap-ux/project-input-validator@0.6.31
    - @sap-ux/system-access@0.6.28
    - @sap-ux/fiori-elements-writer@2.8.4
    - @sap-ux/inquirer-common@0.9.4

## 0.3.158

_Released: 2025-11-19T18:58:06Z_

### Patch Changes

- Updated dependencies [5eb784b]
    - @sap-ux/odata-service-inquirer@2.11.7

## 0.3.157

_Released: 2025-11-18T22:51:59Z_

### Patch Changes

- Updated dependencies [1357412]
    - @sap-ux/odata-service-inquirer@2.11.6

## 0.3.156

_Released: 2025-11-15T17:01:08Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.3
- @sap-ux/odata-service-inquirer@2.11.5

## 0.3.155

_Released: 2025-11-14T07:12:13Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.8.2
- @sap-ux/odata-service-inquirer@2.11.5

## 0.3.154

_Released: 2025-11-12T16:47:06Z_

### Patch Changes

- Updated dependencies [744fa93]
    - @sap-ux/fiori-elements-writer@2.8.1
    - @sap-ux/odata-service-inquirer@2.11.5

## 0.3.153

_Released: 2025-11-12T10:01:42Z_

### Patch Changes

- Updated dependencies [caff0ca]
    - @sap-ux/odata-service-inquirer@2.11.5

## 0.3.152

_Released: 2025-11-11T09:02:15Z_

### Patch Changes

- d2aae59: Resolve Transport request in adt app download logic

## 0.3.151

_Released: 2025-11-10T14:56:50Z_

### Patch Changes

- Updated dependencies [aa2c7df]
    - @sap-ux/fiori-elements-writer@2.8.0
    - @sap-ux/odata-service-inquirer@2.11.4

## 0.3.150

_Released: 2025-11-07T14:33:42Z_

### Patch Changes

- Updated dependencies [2e75589]
    - @sap-ux/odata-service-inquirer@2.11.4

## 0.3.149

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- Updated dependencies [fef7496]
    - @sap-ux/ui5-info@0.13.2
    - @sap-ux/inquirer-common@0.9.3
    - @sap-ux/launch-config@0.10.34
    - @sap-ux/odata-service-inquirer@2.11.3

## 0.3.148

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.33
- @sap-ux/inquirer-common@0.9.2
- @sap-ux/odata-service-inquirer@2.11.2
- @sap-ux/fiori-elements-writer@2.7.37

## 0.3.147

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/abap-deploy-config-writer@0.2.33
    - @sap-ux/project-input-validator@0.6.30
    - @sap-ux/fiori-generator-shared@0.13.32
    - @sap-ux/odata-service-inquirer@2.11.1
    - @sap-ux/fiori-elements-writer@2.7.36
    - @sap-ux/guided-answers-helper@0.4.1
    - @sap-ux/fiori-tools-settings@0.2.2
    - @sap-ux/inquirer-common@0.9.1
    - @sap-ux/feature-toggle@0.3.4
    - @sap-ux/project-access@1.32.8
    - @sap-ux/launch-config@0.10.33
    - @sap-ux/system-access@0.6.28
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/ui5-info@0.13.1
    - @sap-ux/logger@0.7.1
    - @sap-ux/store@1.3.3
    - @sap-ux/axios-extension@1.24.2

## 0.3.146

_Released: 2025-11-04T14:07:00Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.35
- @sap-ux/odata-service-inquirer@2.11.0

## 0.3.145

_Released: 2025-11-03T15:21:45Z_

### Patch Changes

- Updated dependencies [10a3b57]
    - @sap-ux/odata-service-inquirer@2.11.0

## 0.3.144

_Released: 2025-11-03T10:50:00Z_

### Patch Changes

- Updated dependencies [4ddcff3]
    - @sap-ux/odata-service-inquirer@2.10.0
    - @sap-ux/inquirer-common@0.9.0

## 0.3.143

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- Updated dependencies [cc65eec]
    - @sap-ux/store@1.3.2
    - @sap-ux/fiori-generator-shared@0.13.31
    - @sap-ux/odata-service-inquirer@2.9.14
    - @sap-ux/system-access@0.6.27
    - @sap-ux/abap-deploy-config-writer@0.2.32
    - @sap-ux/inquirer-common@0.8.10
    - @sap-ux/fiori-elements-writer@2.7.34

## 0.3.142

_Released: 2025-10-30T10:09:21Z_

### Patch Changes

- Updated dependencies [3253294]
    - @sap-ux/axios-extension@1.24.1
    - @sap-ux/fiori-generator-shared@0.13.30
    - @sap-ux/odata-service-inquirer@2.9.13
    - @sap-ux/system-access@0.6.26
    - @sap-ux/abap-deploy-config-writer@0.2.31

## 0.3.141

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- Updated dependencies [ae8dbc6]
    - @sap-ux/store@1.3.1
    - @sap-ux/fiori-generator-shared@0.13.30
    - @sap-ux/odata-service-inquirer@2.9.12
    - @sap-ux/system-access@0.6.25
    - @sap-ux/abap-deploy-config-writer@0.2.30
    - @sap-ux/inquirer-common@0.8.9
    - @sap-ux/fiori-elements-writer@2.7.33

## 0.3.140

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- Updated dependencies [36b0f19]
    - @sap-ux/store@1.3.0
    - @sap-ux/odata-service-inquirer@2.9.11
    - @sap-ux/fiori-generator-shared@0.13.29
    - @sap-ux/system-access@0.6.24
    - @sap-ux/abap-deploy-config-writer@0.2.29
    - @sap-ux/inquirer-common@0.8.8
    - @sap-ux/fiori-elements-writer@2.7.32

## 0.3.139

_Released: 2025-10-28T13:36:39Z_

### Patch Changes

- Updated dependencies [cdeb18b]
    - @sap-ux/axios-extension@1.24.0
    - @sap-ux/fiori-generator-shared@0.13.28
    - @sap-ux/odata-service-inquirer@2.9.10
    - @sap-ux/system-access@0.6.23
    - @sap-ux/abap-deploy-config-writer@0.2.28

## 0.3.138

_Released: 2025-10-28T11:21:49Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.31
- @sap-ux/odata-service-inquirer@2.9.9

## 0.3.137

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- Updated dependencies [d895232]
    - @sap-ux/project-access@1.32.7
    - @sap-ux/abap-deploy-config-writer@0.2.27
    - @sap-ux/axios-extension@1.23.1
    - @sap-ux/fiori-generator-shared@0.13.28
    - @sap-ux/launch-config@0.10.32
    - @sap-ux/odata-service-inquirer@2.9.9
    - @sap-ux/project-input-validator@0.6.29
    - @sap-ux/system-access@0.6.22
    - @sap-ux/fiori-elements-writer@2.7.30
    - @sap-ux/inquirer-common@0.8.7

## 0.3.136

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- Updated dependencies [fa9580c]
    - @sap-ux/feature-toggle@0.3.3
    - @sap-ux/fiori-elements-writer@2.7.29
    - @sap-ux/axios-extension@1.23.1
    - @sap-ux/inquirer-common@0.8.6
    - @sap-ux/odata-service-inquirer@2.9.8
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/system-access@0.6.22
    - @sap-ux/abap-deploy-config-writer@0.2.26

## 0.3.135

_Released: 2025-10-22T10:38:40Z_

### Patch Changes

- Updated dependencies [1b5d459]
    - @sap-ux/odata-service-inquirer@2.9.7

## 0.3.134

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- Updated dependencies [ea0a942]
    - @sap-ux/project-access@1.32.6
    - @sap-ux/abap-deploy-config-writer@0.2.25
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/fiori-generator-shared@0.13.27
    - @sap-ux/launch-config@0.10.31
    - @sap-ux/odata-service-inquirer@2.9.6
    - @sap-ux/project-input-validator@0.6.28
    - @sap-ux/system-access@0.6.21
    - @sap-ux/fiori-elements-writer@2.7.28
    - @sap-ux/inquirer-common@0.8.5

## 0.3.133

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- Updated dependencies [06bc541]
    - @sap-ux/odata-service-inquirer@2.9.5
    - @sap-ux/inquirer-common@0.8.4

## 0.3.132

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- Updated dependencies [c5d7915]
    - @sap-ux/project-access@1.32.5
    - @sap-ux/abap-deploy-config-writer@0.2.24
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/fiori-generator-shared@0.13.26
    - @sap-ux/launch-config@0.10.30
    - @sap-ux/odata-service-inquirer@2.9.4
    - @sap-ux/project-input-validator@0.6.27
    - @sap-ux/system-access@0.6.21
    - @sap-ux/fiori-elements-writer@2.7.27
    - @sap-ux/inquirer-common@0.8.3

## 0.3.131

_Released: 2025-10-20T07:42:46Z_

### Patch Changes

- Updated dependencies [7b89529]
    - @sap-ux/odata-service-inquirer@2.9.3

## 0.3.130

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- Updated dependencies [f8c596d]
    - @sap-ux/store@1.2.1
    - @sap-ux/fiori-generator-shared@0.13.25
    - @sap-ux/odata-service-inquirer@2.9.2
    - @sap-ux/system-access@0.6.21
    - @sap-ux/abap-deploy-config-writer@0.2.23
    - @sap-ux/inquirer-common@0.8.2
    - @sap-ux/fiori-elements-writer@2.7.26

## 0.3.129

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- Updated dependencies [d4dabbd]
    - @sap-ux/fiori-generator-shared@0.13.24
    - @sap-ux/fiori-elements-writer@2.7.25
    - @sap-ux/inquirer-common@0.8.1
    - @sap-ux/odata-service-inquirer@2.9.1

## 0.3.128

_Released: 2025-10-15T16:45:46Z_

### Patch Changes

- Updated dependencies [4053369]
    - @sap-ux/odata-service-inquirer@2.9.0
    - @sap-ux/inquirer-common@0.8.0

## 0.3.127

_Released: 2025-10-15T14:30:03Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.24
- @sap-ux/odata-service-inquirer@2.8.13

## 0.3.126

_Released: 2025-10-15T11:57:34Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.23
- @sap-ux/odata-service-inquirer@2.8.13

## 0.3.125

_Released: 2025-10-14T21:48:08Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.22
- @sap-ux/odata-service-inquirer@2.8.13

## 0.3.124

_Released: 2025-10-14T14:20:59Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.21
- @sap-ux/odata-service-inquirer@2.8.13

## 0.3.123

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- Updated dependencies [bacaf93]
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/store@1.2.0
    - @sap-ux/fiori-generator-shared@0.13.23
    - @sap-ux/odata-service-inquirer@2.8.13
    - @sap-ux/feature-toggle@0.3.2
    - @sap-ux/system-access@0.6.20
    - @sap-ux/fiori-elements-writer@2.7.20
    - @sap-ux/inquirer-common@0.7.51
    - @sap-ux/abap-deploy-config-writer@0.2.22

## 0.3.122

_Released: 2025-10-13T14:40:48Z_

### Patch Changes

- Updated dependencies [247a5a9]
    - @sap-ux/project-input-validator@0.6.26
    - @sap-ux/odata-service-inquirer@2.8.12

## 0.3.121

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- Updated dependencies [bba16a6]
    - @sap-ux/ui5-info@0.13.0
    - @sap-ux/inquirer-common@0.7.50
    - @sap-ux/launch-config@0.10.29
    - @sap-ux/odata-service-inquirer@2.8.11

## 0.3.120

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- Updated dependencies [9e94382]
    - @sap-ux/fiori-elements-writer@2.7.19
    - @sap-ux/odata-service-inquirer@2.8.10
    - @sap-ux/abap-deploy-config-writer@0.2.21
    - @sap-ux/launch-config@0.10.28
    - @sap-ux/project-access@1.32.4
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/fiori-generator-shared@0.13.22
    - @sap-ux/project-input-validator@0.6.25
    - @sap-ux/system-access@0.6.19
    - @sap-ux/inquirer-common@0.7.49

## 0.3.119

_Released: 2025-10-10T09:39:17Z_

### Patch Changes

- e015869: chore: patch inquirer dependency

## 0.3.118

_Released: 2025-10-08T13:16:50Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.18
- @sap-ux/odata-service-inquirer@2.8.9

## 0.3.117

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.8.9
- @sap-ux/fiori-generator-shared@0.13.21
- @sap-ux/inquirer-common@0.7.48
- @sap-ux/fiori-elements-writer@2.7.17

## 0.3.116

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/abap-deploy-config-writer@0.2.20
    - @sap-ux/project-input-validator@0.6.24
    - @sap-ux/fiori-generator-shared@0.13.20
    - @sap-ux/odata-service-inquirer@2.8.8
    - @sap-ux/fiori-elements-writer@2.7.16
    - @sap-ux/fiori-tools-settings@0.2.1
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/inquirer-common@0.7.47
    - @sap-ux/project-access@1.32.3
    - @sap-ux/launch-config@0.10.27
    - @sap-ux/system-access@0.6.19
    - @sap-ux/btp-utils@1.1.4
    - @sap-ux/ui5-info@0.12.4
    - @sap-ux/store@1.1.5

## 0.3.115

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- @sap-ux/abap-deploy-config-writer@0.2.19
- @sap-ux/fiori-elements-writer@2.7.15
- @sap-ux/launch-config@0.10.26
- @sap-ux/project-access@1.32.2
- @sap-ux/odata-service-inquirer@2.8.7
- @sap-ux/axios-extension@1.22.9
- @sap-ux/fiori-generator-shared@0.13.19
- @sap-ux/project-input-validator@0.6.23
- @sap-ux/system-access@0.6.18
- @sap-ux/inquirer-common@0.7.46

## 0.3.114

_Released: 2025-10-03T09:25:07Z_

### Patch Changes

- Updated dependencies [4b0b8fb]
    - @sap-ux/abap-deploy-config-writer@0.2.18

## 0.3.113

_Released: 2025-09-29T12:29:29Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.14
- @sap-ux/odata-service-inquirer@2.8.6

## 0.3.112

_Released: 2025-09-26T12:52:39Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.13
- @sap-ux/odata-service-inquirer@2.8.6

## 0.3.111

_Released: 2025-09-26T11:12:01Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.12
- @sap-ux/odata-service-inquirer@2.8.6

## 0.3.110

_Released: 2025-09-25T12:07:53Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.11
- @sap-ux/odata-service-inquirer@2.8.6

## 0.3.109

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/axios-extension@1.22.9
    - @sap-ux/fiori-generator-shared@0.13.18
    - @sap-ux/inquirer-common@0.7.45
    - @sap-ux/odata-service-inquirer@2.8.6
    - @sap-ux/system-access@0.6.18
    - @sap-ux/fiori-elements-writer@2.7.10
    - @sap-ux/abap-deploy-config-writer@0.2.17

## 0.3.108

_Released: 2025-09-23T16:06:33Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.9
- @sap-ux/odata-service-inquirer@2.8.5

## 0.3.107

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/odata-service-inquirer@2.8.5
    - @sap-ux/axios-extension@1.22.8
    - @sap-ux/inquirer-common@0.7.44
    - @sap-ux/btp-utils@1.1.2
    - @sap-ux/ui5-info@0.12.3
    - @sap-ux/fiori-generator-shared@0.13.17
    - @sap-ux/system-access@0.6.17
    - @sap-ux/abap-deploy-config-writer@0.2.16
    - @sap-ux/fiori-elements-writer@2.7.8
    - @sap-ux/launch-config@0.10.25
    - @sap-ux/project-access@1.32.1
    - @sap-ux/project-input-validator@0.6.22

## 0.3.106

_Released: 2025-09-19T12:41:40Z_

### Patch Changes

- Updated dependencies [c15aa4f]
    - @sap-ux/abap-deploy-config-writer@0.2.15

## 0.3.105

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- Updated dependencies [f9b4afe]
    - @sap-ux/project-access@1.32.0
    - @sap-ux/abap-deploy-config-writer@0.2.14
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/fiori-generator-shared@0.13.16
    - @sap-ux/launch-config@0.10.24
    - @sap-ux/odata-service-inquirer@2.8.4
    - @sap-ux/project-input-validator@0.6.21
    - @sap-ux/system-access@0.6.16
    - @sap-ux/fiori-elements-writer@2.7.7
    - @sap-ux/inquirer-common@0.7.43

## 0.3.104

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- Updated dependencies [c385a76]
    - @sap-ux/project-access@1.31.0
    - @sap-ux/abap-deploy-config-writer@0.2.13
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/fiori-generator-shared@0.13.15
    - @sap-ux/launch-config@0.10.23
    - @sap-ux/odata-service-inquirer@2.8.3
    - @sap-ux/project-input-validator@0.6.20
    - @sap-ux/system-access@0.6.16
    - @sap-ux/fiori-elements-writer@2.7.6
    - @sap-ux/inquirer-common@0.7.42

## 0.3.103

_Released: 2025-09-17T12:37:03Z_

### Patch Changes

- Updated dependencies [8e8d781]
    - @sap-ux/launch-config@0.10.22

## 0.3.102

_Released: 2025-09-16T20:04:56Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.5
- @sap-ux/odata-service-inquirer@2.8.2

## 0.3.101

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- @sap-ux/abap-deploy-config-writer@0.2.12
- @sap-ux/fiori-elements-writer@2.7.4
- @sap-ux/launch-config@0.10.21
- @sap-ux/project-access@1.30.14
- @sap-ux/odata-service-inquirer@2.8.2
- @sap-ux/axios-extension@1.22.7
- @sap-ux/fiori-generator-shared@0.13.14
- @sap-ux/project-input-validator@0.6.19
- @sap-ux/system-access@0.6.16
- @sap-ux/inquirer-common@0.7.41

## 0.3.100

_Released: 2025-09-12T07:38:54Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.3
- @sap-ux/odata-service-inquirer@2.8.1

## 0.3.99

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- Updated dependencies [3c094af]
    - @sap-ux/fiori-generator-shared@0.13.13
    - @sap-ux/fiori-elements-writer@2.7.2
    - @sap-ux/inquirer-common@0.7.40
    - @sap-ux/odata-service-inquirer@2.8.1

## 0.3.98

_Released: 2025-09-09T08:01:21Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.7.1
- @sap-ux/odata-service-inquirer@2.8.0

## 0.3.97

_Released: 2025-09-02T19:52:12Z_

### Patch Changes

- Updated dependencies [4d1d774]
    - @sap-ux/fiori-elements-writer@2.7.0
    - @sap-ux/odata-service-inquirer@2.8.0

## 0.3.96

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- Updated dependencies [04d2103]
    - @sap-ux/odata-service-inquirer@2.8.0
    - @sap-ux/feature-toggle@0.3.1
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/inquirer-common@0.7.39
    - @sap-ux/fiori-generator-shared@0.13.12
    - @sap-ux/system-access@0.6.16
    - @sap-ux/abap-deploy-config-writer@0.2.11

## 0.3.95

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- Updated dependencies [77c1459]
    - @sap-ux/store@1.1.4
    - @sap-ux/odata-service-inquirer@2.7.3
    - @sap-ux/system-access@0.6.15
    - @sap-ux/abap-deploy-config-writer@0.2.10
    - @sap-ux/fiori-generator-shared@0.13.12
    - @sap-ux/inquirer-common@0.7.38
    - @sap-ux/fiori-elements-writer@2.6.5

## 0.3.94

_Released: 2025-08-29T18:55:54Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.6.4
- @sap-ux/odata-service-inquirer@2.7.2

## 0.3.93

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- 4cfebaf: Update axios module
- Updated dependencies [4cfebaf]
    - @sap-ux/odata-service-inquirer@2.7.2
    - @sap-ux/axios-extension@1.22.6
    - @sap-ux/inquirer-common@0.7.37
    - @sap-ux/btp-utils@1.1.1
    - @sap-ux/ui5-info@0.12.2
    - @sap-ux/fiori-generator-shared@0.13.11
    - @sap-ux/system-access@0.6.14
    - @sap-ux/abap-deploy-config-writer@0.2.9
    - @sap-ux/fiori-elements-writer@2.6.3
    - @sap-ux/launch-config@0.10.20
    - @sap-ux/project-access@1.30.13
    - @sap-ux/project-input-validator@0.6.18

## 0.3.92

_Released: 2025-08-26T14:19:56Z_

### Patch Changes

- Updated dependencies [6e1008e]
    - @sap-ux/odata-service-inquirer@2.7.1

## 0.3.91

_Released: 2025-08-26T10:18:25Z_

### Patch Changes

- Updated dependencies [2d11a6d]
    - @sap-ux/odata-service-inquirer@2.7.0

## 0.3.90

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- Updated dependencies [c6a0062]
    - @sap-ux/store@1.1.3
    - @sap-ux/odata-service-inquirer@2.6.1
    - @sap-ux/system-access@0.6.13
    - @sap-ux/abap-deploy-config-writer@0.2.8
    - @sap-ux/fiori-generator-shared@0.13.10
    - @sap-ux/inquirer-common@0.7.36
    - @sap-ux/fiori-elements-writer@2.6.2

## 0.3.89

_Released: 2025-08-20T14:17:32Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.6.1
- @sap-ux/odata-service-inquirer@2.6.0

## 0.3.88

_Released: 2025-08-20T09:55:47Z_

### Patch Changes

- Updated dependencies [43f94eb]
    - @sap-ux/odata-service-inquirer@2.6.0
    - @sap-ux/fiori-elements-writer@2.6.0

## 0.3.87

_Released: 2025-08-19T15:08:38Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.30
- @sap-ux/odata-service-inquirer@2.5.33

## 0.3.86

_Released: 2025-08-19T14:29:06Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.29
- @sap-ux/odata-service-inquirer@2.5.33

## 0.3.85

_Released: 2025-08-19T12:23:05Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.28
- @sap-ux/odata-service-inquirer@2.5.33

## 0.3.84

_Released: 2025-08-14T15:20:59Z_

### Patch Changes

- Updated dependencies [55bb22e]
    - @sap-ux/fiori-elements-writer@2.5.27
    - @sap-ux/odata-service-inquirer@2.5.33

## 0.3.83

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- 178dbea: sanitize ignoreCertError (singular) configration option to ignoreCertErrors (plural)
- Updated dependencies [178dbea]
    - @sap-ux/odata-service-inquirer@2.5.33
    - @sap-ux/fiori-elements-writer@2.5.26
    - @sap-ux/abap-deploy-config-writer@0.2.7
    - @sap-ux/launch-config@0.10.19
    - @sap-ux/project-access@1.30.12
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/fiori-generator-shared@0.13.9
    - @sap-ux/project-input-validator@0.6.17
    - @sap-ux/system-access@0.6.12
    - @sap-ux/inquirer-common@0.7.35

## 0.3.82

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.25
- @sap-ux/project-access@1.30.11
- @sap-ux/odata-service-inquirer@2.5.32
- @sap-ux/abap-deploy-config-writer@0.2.6
- @sap-ux/axios-extension@1.22.5
- @sap-ux/fiori-generator-shared@0.13.8
- @sap-ux/launch-config@0.10.18
- @sap-ux/project-input-validator@0.6.16
- @sap-ux/system-access@0.6.12
- @sap-ux/inquirer-common@0.7.34

## 0.3.81

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- Updated dependencies [b6ce4a2]
    - @sap-ux/guided-answers-helper@0.4.0
    - @sap-ux/inquirer-common@0.7.33
    - @sap-ux/odata-service-inquirer@2.5.31

## 0.3.80

_Released: 2025-08-12T07:55:40Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.24
- @sap-ux/odata-service-inquirer@2.5.30

## 0.3.79

_Released: 2025-08-11T13:59:55Z_

### Patch Changes

- Updated dependencies [944af3e]
    - @sap-ux/fiori-elements-writer@2.5.23
    - @sap-ux/odata-service-inquirer@2.5.30

## 0.3.78

_Released: 2025-08-07T14:27:31Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.22
- @sap-ux/odata-service-inquirer@2.5.30

## 0.3.77

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- @sap-ux/fiori-generator-shared@0.13.7
- @sap-ux/inquirer-common@0.7.32
- @sap-ux/odata-service-inquirer@2.5.30
- @sap-ux/fiori-elements-writer@2.5.21

## 0.3.76

_Released: 2025-08-05T13:27:24Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.20
- @sap-ux/odata-service-inquirer@2.5.29

## 0.3.75

_Released: 2025-08-01T13:45:39Z_

### Patch Changes

- Updated dependencies [9f10a60]
    - @sap-ux/odata-service-inquirer@2.5.29
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/fiori-generator-shared@0.13.6
    - @sap-ux/system-access@0.6.12
    - @sap-ux/abap-deploy-config-writer@0.2.5

## 0.3.74

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- @sap-ux/abap-deploy-config-writer@0.2.4
- @sap-ux/fiori-elements-writer@2.5.19
- @sap-ux/launch-config@0.10.17
- @sap-ux/project-access@1.30.10
- @sap-ux/odata-service-inquirer@2.5.28
- @sap-ux/axios-extension@1.22.4
- @sap-ux/fiori-generator-shared@0.13.6
- @sap-ux/project-input-validator@0.6.15
- @sap-ux/system-access@0.6.11
- @sap-ux/inquirer-common@0.7.31

## 0.3.73

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- Updated dependencies [9fa7f0b]
    - @sap-ux/odata-service-inquirer@2.5.27
    - @sap-ux/inquirer-common@0.7.30

## 0.3.72

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- @sap-ux/project-access@1.30.9
- @sap-ux/abap-deploy-config-writer@0.2.3
- @sap-ux/axios-extension@1.22.4
- @sap-ux/fiori-generator-shared@0.13.5
- @sap-ux/launch-config@0.10.16
- @sap-ux/odata-service-inquirer@2.5.26
- @sap-ux/project-input-validator@0.6.14
- @sap-ux/system-access@0.6.11
- @sap-ux/fiori-elements-writer@2.5.18
- @sap-ux/inquirer-common@0.7.29

## 0.3.71

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- Updated dependencies [4e0bd83]
    - @sap-ux/project-access@1.30.8
    - @sap-ux/abap-deploy-config-writer@0.2.2
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/fiori-generator-shared@0.13.4
    - @sap-ux/launch-config@0.10.15
    - @sap-ux/odata-service-inquirer@2.5.25
    - @sap-ux/project-input-validator@0.6.13
    - @sap-ux/system-access@0.6.11
    - @sap-ux/fiori-elements-writer@2.5.17
    - @sap-ux/inquirer-common@0.7.28

## 0.3.70

_Released: 2025-07-28T21:20:33Z_

### Patch Changes

- Updated dependencies [2cae662]
    - @sap-ux/odata-service-inquirer@2.5.24
    - @sap-ux/fiori-elements-writer@2.5.16

## 0.3.69

_Released: 2025-07-28T08:36:50Z_

### Patch Changes

- Updated dependencies [ffac61c]
    - @sap-ux/odata-service-inquirer@2.5.23
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/system-access@0.6.11
    - @sap-ux/abap-deploy-config-writer@0.2.1

## 0.3.68

_Released: 2025-07-25T11:40:41Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.15
- @sap-ux/odata-service-inquirer@2.5.22

## 0.3.67

_Released: 2025-07-24T07:43:22Z_

### Patch Changes

- c073a1b: set only css: [] in manifest resources to avoid deprecated 'sap.ui5/resources/js' linter errors in repo-app-import-sub-generator

## 0.3.66

_Released: 2025-07-23T09:52:23Z_

### Patch Changes

- Updated dependencies [45bbe6c]
    - @sap-ux/odata-service-inquirer@2.5.22

## 0.3.65

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- Updated dependencies [ca44076]
    - @sap-ux/fiori-generator-shared@0.13.3
    - @sap-ux/fiori-elements-writer@2.5.14
    - @sap-ux/inquirer-common@0.7.27
    - @sap-ux/odata-service-inquirer@2.5.21

## 0.3.64

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- Updated dependencies [07d4e25]
    - @sap-ux/ui5-info@0.12.1
    - @sap-ux/inquirer-common@0.7.26
    - @sap-ux/launch-config@0.10.14
    - @sap-ux/odata-service-inquirer@2.5.20

## 0.3.63

_Released: 2025-07-17T13:47:26Z_

### Patch Changes

- @sap-ux/odata-service-inquirer@2.5.19

## 0.3.62

_Released: 2025-07-16T14:40:22Z_

### Patch Changes

- Updated dependencies [e53c1f8]
    - @sap-ux/abap-deploy-config-writer@0.2.0

## 0.3.61

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- Updated dependencies [485ae8d]
    - @sap-ux/guided-answers-helper@0.3.1
    - @sap-ux/inquirer-common@0.7.25
    - @sap-ux/odata-service-inquirer@2.5.18

## 0.3.60

_Released: 2025-07-11T15:10:00Z_

### Patch Changes

- Updated dependencies [a1f282f]
    - @sap-ux/project-input-validator@0.6.12
    - @sap-ux/odata-service-inquirer@2.5.17

## 0.3.59

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- Updated dependencies [d75db00]
    - @sap-ux/fiori-generator-shared@0.13.2
    - @sap-ux/fiori-elements-writer@2.5.13
    - @sap-ux/inquirer-common@0.7.24
    - @sap-ux/odata-service-inquirer@2.5.16

## 0.3.58

_Released: 2025-07-10T10:15:42Z_

### Patch Changes

- 5a465db: Add useVirtualPreviewEndpoints defaulted to true to App Configuration of repo app import sub generator

## 0.3.57

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- Updated dependencies [58cdce6]
    - @sap-ux/project-access@1.30.7
    - @sap-ux/abap-deploy-config-writer@0.1.17
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/fiori-generator-shared@0.13.1
    - @sap-ux/launch-config@0.10.13
    - @sap-ux/odata-service-inquirer@2.5.15
    - @sap-ux/project-input-validator@0.6.11
    - @sap-ux/system-access@0.6.10
    - @sap-ux/fiori-elements-writer@2.5.12
    - @sap-ux/inquirer-common@0.7.23

## 0.3.56

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- Updated dependencies [58abe82]
    - @sap-ux/fiori-generator-shared@0.13.0
    - @sap-ux/fiori-elements-writer@2.5.11
    - @sap-ux/inquirer-common@0.7.22
    - @sap-ux/odata-service-inquirer@2.5.14

## 0.3.55

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/project-input-validator@0.6.10
    - @sap-ux/fiori-generator-shared@0.12.16
    - @sap-ux/odata-service-inquirer@2.5.13
    - @sap-ux/fiori-elements-writer@2.5.10
    - @sap-ux/inquirer-common@0.7.21
    - @sap-ux/launch-config@0.10.12
    - @sap-ux/store@1.1.2
    - @sap-ux/system-access@0.6.10
    - @sap-ux/abap-deploy-config-writer@0.1.16

## 0.3.54

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- @sap-ux/abap-deploy-config-writer@0.1.15
- @sap-ux/fiori-elements-writer@2.5.9
- @sap-ux/launch-config@0.10.11
- @sap-ux/project-access@1.30.6
- @sap-ux/odata-service-inquirer@2.5.12
- @sap-ux/axios-extension@1.22.3
- @sap-ux/fiori-generator-shared@0.12.15
- @sap-ux/project-input-validator@0.6.9
- @sap-ux/system-access@0.6.9
- @sap-ux/inquirer-common@0.7.20

## 0.3.53

_Released: 2025-07-03T13:23:41Z_

### Patch Changes

- Updated dependencies [a41030c]
    - @sap-ux/odata-service-inquirer@2.5.11

## 0.3.52

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- Updated dependencies [7a4543e]
    - @sap-ux/project-access@1.30.5
    - @sap-ux/abap-deploy-config-writer@0.1.14
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/fiori-generator-shared@0.12.14
    - @sap-ux/launch-config@0.10.10
    - @sap-ux/odata-service-inquirer@2.5.10
    - @sap-ux/project-input-validator@0.6.8
    - @sap-ux/system-access@0.6.9
    - @sap-ux/fiori-elements-writer@2.5.8
    - @sap-ux/inquirer-common@0.7.19

## 0.3.51

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
    - @sap-ux/project-input-validator@0.6.7
    - @sap-ux/fiori-generator-shared@0.12.13
    - @sap-ux/odata-service-inquirer@2.5.9
    - @sap-ux/fiori-elements-writer@2.5.7
    - @sap-ux/inquirer-common@0.7.18
    - @sap-ux/launch-config@0.10.9

## 0.3.50

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- Updated dependencies [f75b89d]
    - @sap-ux/project-access@1.30.4
    - @sap-ux/abap-deploy-config-writer@0.1.13
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/fiori-generator-shared@0.12.12
    - @sap-ux/launch-config@0.10.8
    - @sap-ux/odata-service-inquirer@2.5.8
    - @sap-ux/project-input-validator@0.6.6
    - @sap-ux/system-access@0.6.9
    - @sap-ux/fiori-elements-writer@2.5.6
    - @sap-ux/inquirer-common@0.7.17

## 0.3.49

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- Updated dependencies [77b3b22]
    - @sap-ux/odata-service-inquirer@2.5.7
    - @sap-ux/store@1.1.1
    - @sap-ux/system-access@0.6.9
    - @sap-ux/abap-deploy-config-writer@0.1.12
    - @sap-ux/fiori-generator-shared@0.12.11
    - @sap-ux/inquirer-common@0.7.16
    - @sap-ux/fiori-elements-writer@2.5.5

## 0.3.48

_Released: 2025-06-26T09:58:33Z_

### Patch Changes

- Updated dependencies [bac9dbc]
    - @sap-ux/launch-config@0.10.7

## 0.3.47

_Released: 2025-06-25T10:51:12Z_

### Patch Changes

- Updated dependencies [83109eb]
    - @sap-ux/project-input-validator@0.6.5
    - @sap-ux/odata-service-inquirer@2.5.6

## 0.3.46

_Released: 2025-06-24T15:00:12Z_

### Patch Changes

- Updated dependencies [15c1608]
    - @sap-ux/launch-config@0.10.6

## 0.3.45

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- Updated dependencies [4fef16a]
    - @sap-ux/fiori-generator-shared@0.12.10
    - @sap-ux/fiori-elements-writer@2.5.4
    - @sap-ux/inquirer-common@0.7.15
    - @sap-ux/odata-service-inquirer@2.5.5

## 0.3.44

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- Updated dependencies [f9ea9e3]
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/odata-service-inquirer@2.5.4
    - @sap-ux/system-access@0.6.8
    - @sap-ux/project-access@1.30.3
    - @sap-ux/abap-deploy-config-writer@0.1.11
    - @sap-ux/fiori-generator-shared@0.12.9
    - @sap-ux/launch-config@0.10.5
    - @sap-ux/project-input-validator@0.6.4
    - @sap-ux/fiori-elements-writer@2.5.3
    - @sap-ux/inquirer-common@0.7.14

## 0.3.43

_Released: 2025-06-23T22:19:01Z_

### Patch Changes

- Updated dependencies [14214a3]
    - @sap-ux/axios-extension@1.22.2
    - @sap-ux/odata-service-inquirer@2.5.3
    - @sap-ux/system-access@0.6.7
    - @sap-ux/abap-deploy-config-writer@0.1.10

## 0.3.42

_Released: 2025-06-19T14:29:25Z_

### Patch Changes

- 1afb7a3: update validation logic to return ValidationLink or string in repo-app-import-sub-generator when no app is selected

## 0.3.41

_Released: 2025-06-19T10:31:56Z_

### Patch Changes

- Updated dependencies [a9f1808]
    - @sap-ux/axios-extension@1.22.1
    - @sap-ux/odata-service-inquirer@2.5.2
    - @sap-ux/system-access@0.6.6
    - @sap-ux/abap-deploy-config-writer@0.1.9

## 0.3.40

_Released: 2025-06-19T04:44:24Z_

### Patch Changes

- Updated dependencies [aaf0c14]
    - @sap-ux/axios-extension@1.22.0
    - @sap-ux/odata-service-inquirer@2.5.1
    - @sap-ux/system-access@0.6.5
    - @sap-ux/abap-deploy-config-writer@0.1.8

## 0.3.39

_Released: 2025-06-18T16:15:15Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.5.2
- @sap-ux/odata-service-inquirer@2.5.0

## 0.3.38

_Released: 2025-06-18T14:50:19Z_

### Patch Changes

- Updated dependencies [3ea811a]
    - @sap-ux/abap-deploy-config-writer@0.1.7
    - @sap-ux/fiori-elements-writer@2.5.1
    - @sap-ux/odata-service-inquirer@2.5.0

## 0.3.37

_Released: 2025-06-18T12:01:34Z_

### Patch Changes

- Updated dependencies [45e1035]
    - @sap-ux/odata-service-inquirer@2.5.0
    - @sap-ux/fiori-elements-writer@2.5.0

## 0.3.36

_Released: 2025-06-17T14:16:05Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.20
- @sap-ux/odata-service-inquirer@2.4.23

## 0.3.35

_Released: 2025-06-17T13:40:19Z_

### Patch Changes

- Updated dependencies [c9f79c1]
    - @sap-ux/project-input-validator@0.6.3
    - @sap-ux/odata-service-inquirer@2.4.23

## 0.3.34

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- Updated dependencies [163522f]
    - @sap-ux/fiori-generator-shared@0.12.8
    - @sap-ux/fiori-elements-writer@2.4.19
    - @sap-ux/odata-service-inquirer@2.4.22
    - @sap-ux/inquirer-common@0.7.13

## 0.3.33

_Released: 2025-06-16T13:15:49Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.18
- @sap-ux/odata-service-inquirer@2.4.21

## 0.3.32

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- Updated dependencies [20cc54f]
    - @sap-ux/ui5-info@0.12.0
    - @sap-ux/inquirer-common@0.7.12
    - @sap-ux/launch-config@0.10.4
    - @sap-ux/odata-service-inquirer@2.4.21

## 0.3.31

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- Updated dependencies [7f35f6c]
    - @sap-ux/ui5-info@0.11.1
    - @sap-ux/inquirer-common@0.7.11
    - @sap-ux/launch-config@0.10.3
    - @sap-ux/odata-service-inquirer@2.4.20

## 0.3.30

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- Updated dependencies [bf752f3]
    - @sap-ux/inquirer-common@0.7.10
    - @sap-ux/odata-service-inquirer@2.4.19

## 0.3.29

_Released: 2025-06-12T12:47:49Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.17
- @sap-ux/odata-service-inquirer@2.4.18

## 0.3.28

_Released: 2025-06-11T12:23:45Z_

### Patch Changes

- Updated dependencies [b45093b]
    - @sap-ux/axios-extension@1.21.4
    - @sap-ux/odata-service-inquirer@2.4.18
    - @sap-ux/system-access@0.6.4
    - @sap-ux/abap-deploy-config-writer@0.1.6

## 0.3.27

_Released: 2025-06-10T17:08:16Z_

### Patch Changes

- Updated dependencies [4303f99]
    - @sap-ux/axios-extension@1.21.3
    - @sap-ux/odata-service-inquirer@2.4.17
    - @sap-ux/system-access@0.6.3
    - @sap-ux/abap-deploy-config-writer@0.1.5

## 0.3.26

_Released: 2025-06-10T11:56:07Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.16
- @sap-ux/odata-service-inquirer@2.4.16

## 0.3.25

_Released: 2025-06-10T10:19:01Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.15
- @sap-ux/odata-service-inquirer@2.4.16

## 0.3.24

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- Updated dependencies [4e6c22e]
    - @sap-ux/fiori-generator-shared@0.12.7
    - @sap-ux/odata-service-inquirer@2.4.16
    - @sap-ux/fiori-elements-writer@2.4.14
    - @sap-ux/inquirer-common@0.7.9

## 0.3.23

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- Updated dependencies [d6943aa]
    - @sap-ux/odata-service-inquirer@2.4.15
    - @sap-ux/inquirer-common@0.7.8

## 0.3.22

_Released: 2025-06-06T12:32:43Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.13
- @sap-ux/odata-service-inquirer@2.4.14

## 0.3.21

_Released: 2025-06-05T16:14:06Z_

### Patch Changes

- Updated dependencies [18c7e5d]
    - @sap-ux/odata-service-inquirer@2.4.14

## 0.3.20

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- Updated dependencies [95a816d]
    - @sap-ux/fiori-generator-shared@0.12.6
    - @sap-ux/fiori-elements-writer@2.4.12
    - @sap-ux/inquirer-common@0.7.7
    - @sap-ux/odata-service-inquirer@2.4.13

## 0.3.19

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- Updated dependencies [15ec5c4]
    - @sap-ux/fiori-generator-shared@0.12.5
    - @sap-ux/fiori-elements-writer@2.4.11
    - @sap-ux/inquirer-common@0.7.6
    - @sap-ux/odata-service-inquirer@2.4.12

## 0.3.18

_Released: 2025-06-04T16:17:18Z_

### Patch Changes

- 6273a09: Fix deployment config for download ADT App (ui5-deploy.yaml)

## 0.3.17

_Released: 2025-06-04T10:59:54Z_

### Patch Changes

- Updated dependencies [61d4060]
    - @sap-ux/axios-extension@1.21.2
    - @sap-ux/odata-service-inquirer@2.4.11
    - @sap-ux/system-access@0.6.2
    - @sap-ux/abap-deploy-config-writer@0.1.4

## 0.3.16

_Released: 2025-05-30T16:18:42Z_

### Patch Changes

- 345d8c0: fix: missing localUri in datasource settings breaks Fiori tools
  fix: relax check for appindex app title in ADT app being downloaded.

## 0.3.15

_Released: 2025-05-30T15:02:23Z_

### Patch Changes

- Updated dependencies [944a0cd]
    - @sap-ux/odata-service-inquirer@2.4.10

## 0.3.14

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- Updated dependencies [91726b0]
    - @sap-ux/fiori-generator-shared@0.12.4
    - @sap-ux/fiori-elements-writer@2.4.10
    - @sap-ux/inquirer-common@0.7.5
    - @sap-ux/odata-service-inquirer@2.4.9

## 0.3.13

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- @sap-ux/abap-deploy-config-writer@0.1.3
- @sap-ux/fiori-elements-writer@2.4.9
- @sap-ux/launch-config@0.10.2
- @sap-ux/project-access@1.30.2
- @sap-ux/odata-service-inquirer@2.4.8
- @sap-ux/axios-extension@1.21.1
- @sap-ux/fiori-generator-shared@0.12.3
- @sap-ux/project-input-validator@0.6.2
- @sap-ux/inquirer-common@0.7.4

## 0.3.12

_Released: 2025-05-29T08:13:17Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.8
- @sap-ux/odata-service-inquirer@2.4.7

## 0.3.11

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- ac55cca: adds .appGenInfo.json file
- Updated dependencies [ac55cca]
    - @sap-ux/fiori-generator-shared@0.12.2
    - @sap-ux/fiori-elements-writer@2.4.7
    - @sap-ux/inquirer-common@0.7.3
    - @sap-ux/odata-service-inquirer@2.4.7

## 0.3.10

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- Updated dependencies [b3fe5b8]
    - @sap-ux/odata-service-inquirer@2.4.6
    - @sap-ux/inquirer-common@0.7.2

## 0.3.9

_Released: 2025-05-27T12:59:01Z_

### Patch Changes

- Updated dependencies [2b9e7af]
    - @sap-ux/odata-service-inquirer@2.4.5

## 0.3.8

_Released: 2025-05-26T11:57:48Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.6
- @sap-ux/odata-service-inquirer@2.4.4

## 0.3.7

_Released: 2025-05-23T13:35:39Z_

### Patch Changes

- Updated dependencies [2224d63]
    - @sap-ux/axios-extension@1.21.1
    - @sap-ux/odata-service-inquirer@2.4.4
    - @sap-ux/abap-deploy-config-writer@0.1.2

## 0.3.6

_Released: 2025-05-23T13:07:21Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.5
- @sap-ux/odata-service-inquirer@2.4.3

## 0.3.5

_Released: 2025-05-22T16:20:10Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.4.4
- @sap-ux/odata-service-inquirer@2.4.3

## 0.3.4

_Released: 2025-05-21T14:23:57Z_

### Patch Changes

- Updated dependencies [d1b5ab7]
    - @sap-ux/odata-service-inquirer@2.4.3

## 0.3.3

_Released: 2025-05-20T15:02:49Z_

### Patch Changes

- Updated dependencies [6cc19b7]
    - @sap-ux/odata-service-inquirer@2.4.2
    - @sap-ux/fiori-elements-writer@2.4.3

## 0.3.2

_Released: 2025-05-20T09:29:26Z_

### Patch Changes

- Updated dependencies [06d3ba3]
    - @sap-ux/fiori-elements-writer@2.4.2
    - @sap-ux/odata-service-inquirer@2.4.1

## 0.3.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- Updated dependencies [66b88e1]
    - @sap-ux/inquirer-common@0.7.1
    - @sap-ux/fiori-elements-writer@2.4.1
    - @sap-ux/odata-service-inquirer@2.4.1
    - @sap-ux/abap-deploy-config-writer@0.1.1
    - @sap-ux/launch-config@0.10.1
    - @sap-ux/project-access@1.30.1
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/fiori-generator-shared@0.12.1
    - @sap-ux/project-input-validator@0.6.1

## 0.3.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/abap-deploy-config-writer@0.1.0
    - @sap-ux/project-input-validator@0.6.0
    - @sap-ux/fiori-generator-shared@0.12.0
    - @sap-ux/odata-service-inquirer@2.4.0
    - @sap-ux/fiori-elements-writer@2.4.0
    - @sap-ux/guided-answers-helper@0.3.0
    - @sap-ux/fiori-tools-settings@0.2.0
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/inquirer-common@0.7.0
    - @sap-ux/feature-toggle@0.3.0
    - @sap-ux/project-access@1.30.0
    - @sap-ux/launch-config@0.10.0
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/ui5-info@0.11.0
    - @sap-ux/logger@0.7.0
    - @sap-ux/store@1.1.0

## 0.2.25

_Released: 2025-05-14T15:30:12Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.3.8
- @sap-ux/odata-service-inquirer@2.3.15

## 0.2.24

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- Updated dependencies [5585f0d]
    - @sap-ux/feature-toggle@0.2.4
    - @sap-ux/axios-extension@1.20.3
    - @sap-ux/inquirer-common@0.6.43
    - @sap-ux/odata-service-inquirer@2.3.15
    - @sap-ux/abap-deploy-config-writer@0.0.110

## 0.2.23

_Released: 2025-05-08T10:12:31Z_

### Patch Changes

- Updated dependencies [6cb23c8]
    - @sap-ux/project-input-validator@0.5.6
    - @sap-ux/odata-service-inquirer@2.3.14

## 0.2.22

_Released: 2025-05-07T16:24:47Z_

### Patch Changes

- Updated dependencies [f2aca4a]
    - @sap-ux/odata-service-inquirer@2.3.13

## 0.2.21

_Released: 2025-05-07T15:17:23Z_

### Patch Changes

- Updated dependencies [f1608ab]
    - @sap-ux/odata-service-inquirer@2.3.12

## 0.2.20

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- Updated dependencies [ea0e2c0]
    - @sap-ux/project-access@1.29.22
    - @sap-ux/abap-deploy-config-writer@0.0.109
    - @sap-ux/axios-extension@1.20.2
    - @sap-ux/fiori-generator-shared@0.11.3
    - @sap-ux/launch-config@0.9.6
    - @sap-ux/odata-service-inquirer@2.3.11
    - @sap-ux/project-input-validator@0.5.5
    - @sap-ux/fiori-elements-writer@2.3.7
    - @sap-ux/inquirer-common@0.6.42

## 0.2.19

_Released: 2025-05-02T10:00:21Z_

### Patch Changes

- Updated dependencies [1a01c5e]
    - @sap-ux/axios-extension@1.20.2
    - @sap-ux/odata-service-inquirer@2.3.10
    - @sap-ux/abap-deploy-config-writer@0.0.108

## 0.2.18

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- Updated dependencies [2050952]
    - @sap-ux/ui5-info@0.10.1
    - @sap-ux/inquirer-common@0.6.41
    - @sap-ux/launch-config@0.9.5
    - @sap-ux/odata-service-inquirer@2.3.9

## 0.2.17

_Released: 2025-05-01T11:45:06Z_

### Patch Changes

- Updated dependencies [38519fa]
    - @sap-ux/odata-service-inquirer@2.3.8

## 0.2.16

_Released: 2025-04-30T17:25:02Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.3.6
- @sap-ux/odata-service-inquirer@2.3.7

## 0.2.15

_Released: 2025-04-30T10:38:47Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.3.5
- @sap-ux/odata-service-inquirer@2.3.7

## 0.2.14

_Released: 2025-04-30T08:50:36Z_

### Patch Changes

- Updated dependencies [a3a43b2]
    - @sap-ux/axios-extension@1.20.1
    - @sap-ux/odata-service-inquirer@2.3.7
    - @sap-ux/abap-deploy-config-writer@0.0.107

## 0.2.13

_Released: 2025-04-29T17:55:48Z_

### Patch Changes

- Updated dependencies [ab4e908]
    - @sap-ux/odata-service-inquirer@2.3.6

## 0.2.12

_Released: 2025-04-29T12:46:24Z_

### Patch Changes

- a5c77fc: refactor: update logging for missing required fields and enhance prompt options

## 0.2.11

_Released: 2025-04-29T08:08:36Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.3.4
- @sap-ux/odata-service-inquirer@2.3.5

## 0.2.10

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- Updated dependencies [c64de75]
    - @sap-ux/ui5-info@0.10.0
    - @sap-ux/inquirer-common@0.6.40
    - @sap-ux/launch-config@0.9.4
    - @sap-ux/odata-service-inquirer@2.3.5

## 0.2.9

_Released: 2025-04-28T07:24:41Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.3.3
- @sap-ux/odata-service-inquirer@2.3.4

## 0.2.8

_Released: 2025-04-25T15:42:49Z_

### Patch Changes

- Updated dependencies [26f9280]
    - @sap-ux/odata-service-inquirer@2.3.4

## 0.2.7

_Released: 2025-04-25T09:58:38Z_

### Patch Changes

- f01b502: Improve test coverage and add App Validation for @sap-ux/repo-app-import-sub-generator

## 0.2.6

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- @sap-ux/abap-deploy-config-writer@0.0.106
- @sap-ux/fiori-elements-writer@2.3.2
- @sap-ux/launch-config@0.9.3
- @sap-ux/project-access@1.29.21
- @sap-ux/odata-service-inquirer@2.3.3
- @sap-ux/axios-extension@1.20.0
- @sap-ux/fiori-generator-shared@0.11.2
- @sap-ux/project-input-validator@0.5.4
- @sap-ux/inquirer-common@0.6.39

## 0.2.5

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- Updated dependencies [294bbe3]
    - @sap-ux/project-access@1.29.20
    - @sap-ux/abap-deploy-config-writer@0.0.105
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/fiori-generator-shared@0.11.1
    - @sap-ux/launch-config@0.9.2
    - @sap-ux/odata-service-inquirer@2.3.2
    - @sap-ux/project-input-validator@0.5.3
    - @sap-ux/fiori-elements-writer@2.3.1
    - @sap-ux/inquirer-common@0.6.38

## 0.2.4

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/fiori-generator-shared@0.11.0
    - @sap-ux/fiori-elements-writer@2.3.0
    - @sap-ux/odata-service-inquirer@2.3.1
    - @sap-ux/inquirer-common@0.6.37
    - @sap-ux/abap-deploy-config-writer@0.0.104
    - @sap-ux/launch-config@0.9.1
    - @sap-ux/project-access@1.29.19
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/project-input-validator@0.5.2

## 0.2.3

_Released: 2025-04-23T10:09:45Z_

### Patch Changes

- Updated dependencies [afd26c8]
    - @sap-ux/odata-service-inquirer@2.3.0
    - @sap-ux/fiori-elements-writer@2.2.0

## 0.2.2

_Released: 2025-04-22T12:39:21Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.1.41
- @sap-ux/odata-service-inquirer@2.2.36

## 0.2.1

_Released: 2025-04-18T12:20:00Z_

### Patch Changes

- d729875: Handle adt app download generator crash due to invalid destinations

## 0.2.0

_Released: 2025-04-18T10:46:28Z_

### Minor Changes

- b49f8d5: Export handleWorkspaceConfig from launch-config and use in adt app download sub generator

### Patch Changes

- Updated dependencies [b49f8d5]
    - @sap-ux/launch-config@0.9.0

## 0.1.5

_Released: 2025-04-18T09:33:54Z_

### Patch Changes

- f220e1e: ADT Quick Deploy UI Text Review

## 0.1.4

_Released: 2025-04-17T15:32:49Z_

### Patch Changes

- 98e0172: fix to enable local preview for adt downloaded app

## 0.1.3

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- e5f4915: Added GA link and moved validate logic to a function
- Updated dependencies [e5f4915]
    - @sap-ux/guided-answers-helper@0.2.2
    - @sap-ux/inquirer-common@0.6.36
    - @sap-ux/odata-service-inquirer@2.2.36

## 0.1.2

_Released: 2025-04-17T09:03:34Z_

### Patch Changes

- Updated dependencies [2db2c33]
    - @sap-ux/project-input-validator@0.5.1
    - @sap-ux/odata-service-inquirer@2.2.35

## 0.1.1

_Released: 2025-04-16T15:50:22Z_

### Patch Changes

- Updated dependencies [1bc1cf2]
    - @sap-ux/odata-service-inquirer@2.2.34

## 0.1.0

_Released: 2025-04-16T15:25:51Z_

### Minor Changes

- 770f90b: Removed Jest timeout from test and mocked \_runNpmInstall method when skipInstall is false

## 0.0.3

_Released: 2025-04-16T13:54:40Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.1.40
- @sap-ux/odata-service-inquirer@2.2.33

## 0.0.2

_Released: 2025-04-16T12:27:23Z_

### Patch Changes

- @sap-ux/fiori-elements-writer@2.1.39
- @sap-ux/odata-service-inquirer@2.2.33

## 0.0.1

_Released: 2025-04-15T22:47:02Z_

### Patch Changes

- 92726b5: Add new module @sap-ux/repo-app-import-sub-generator

## 0.1.1

_Released: 2025-04-16T15:50:22Z_

### Patch Changes

- 24c8498: Fix unit tests for download utils

## 0.1.0

_Released: 2025-04-16T15:25:51Z_

### Minor Changes

- 28c6594: Added a new sub-generator: `@sap-ux/repo-app-download-sub-generator` to support downloading ABAP deployed Fiori apps from the repository. Enhanced `@sap-ux/axios-extension` to support Base64 download data.

### Patch Changes

- Updated dependencies [28c6594]
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/odata-service-inquirer@2.2.33
    - @sap-ux/abap-deploy-config-writer@0.0.103
