# @sap-ux/fe-fpm-cli

## 1.0.59

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.7.0 → 1.7.1

## 1.0.58

### Patch Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.6.1 → 1.7.0

## 1.0.57

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.6.0 → 1.6.1

## 1.0.56

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.5.5 → 1.6.0

## 1.0.55

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.5.4 → 1.5.5

## 1.0.54

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.5.3 → 1.5.4

## 1.0.53

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.5.2 → 1.5.3

## 1.0.52

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.5.1 → 1.5.2

## 1.0.51

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.5.0 → 1.5.1

## 1.0.50

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.4.1 → 1.5.0

## 1.0.49

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.4.0 → 1.4.1

## 1.0.48

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.28 → 1.4.0

## 1.0.47

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.27 → 1.3.28

## 1.0.46

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.26 → 1.3.27

## 1.0.45

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.25 → 1.3.26

## 1.0.44

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.24 → 1.3.25

## 1.0.43

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.23 → 1.3.24

## 1.0.42

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.22 → 1.3.23

## 1.0.41

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.21 → 1.3.22

## 1.0.40

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.20 → 1.3.21

## 1.0.39

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.19 → 1.3.20

## 1.0.38

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.18 → 1.3.19

## 1.0.37

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.17 → 1.3.18

## 1.0.36

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.16 → 1.3.17

## 1.0.35

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.15 → 1.3.16

## 1.0.34

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.14 → 1.3.15

## 1.0.33

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.13 → 1.3.14

## 1.0.32

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.12 → 1.3.13

## 1.0.31

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.11 → 1.3.12

## 1.0.30

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.10 → 1.3.11

## 1.0.29

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.9 → 1.3.10

## 1.0.28

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.8 → 1.3.9

## 1.0.27

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.7 → 1.3.8

## 1.0.26

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.6 → 1.3.7

## 1.0.25

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.5 → 1.3.6

## 1.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.4 → 1.3.5

## 1.0.23

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.3 → 1.3.4

## 1.0.22

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.2 → 1.3.3

## 1.0.21

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.1 → 1.3.2

## 1.0.20

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.3.0 → 1.3.1

## 1.0.19

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.2.1 → 1.3.0

## 1.0.18

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.2.0 → 1.2.1

## 1.0.17

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.1.7 → 1.2.0

## 1.0.16

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.1.6 → 1.1.7

## 1.0.15

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.1.5 → 1.1.6

## 1.0.14

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.1.4 → 1.1.5

## 1.0.13

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.1.3 → 1.1.4

## 1.0.12

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.1.2 → 1.1.3

## 1.0.11

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.1.1 → 1.1.2

## 1.0.10

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.1.0 → 1.1.1

## 1.0.9

### Patch Changes

#### Workspace Updates

- @sap-ux/fe-fpm-writer 1.0.8 → 1.1.0

## 1.0.8

### Patch Changes

- @sap-ux/fe-fpm-writer@1.0.8

## 1.0.7

### Patch Changes

- @sap-ux/fe-fpm-writer@1.0.7

## 1.0.6

### Patch Changes

- @sap-ux/fe-fpm-writer@1.0.6

## 1.0.5

### Patch Changes

- @sap-ux/fe-fpm-writer@1.0.5

## 1.0.4

### Patch Changes

- @sap-ux/fe-fpm-writer@1.0.4

## 1.0.3

### Patch Changes

- Updated dependencies [21a3de7]
    - @sap-ux/fe-fpm-writer@1.0.3

## 1.0.2

### Patch Changes

- @sap-ux/fe-fpm-writer@1.0.2

## 1.0.1

### Patch Changes

- @sap-ux/fe-fpm-writer@1.0.1

## 1.0.0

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
    - @sap-ux/fe-fpm-writer@1.0.0

## 0.1.148

### Patch Changes

- @sap-ux/fe-fpm-writer@0.44.3

## 0.1.147

### Patch Changes

- @sap-ux/fe-fpm-writer@0.44.2

## 0.1.146

### Patch Changes

- @sap-ux/fe-fpm-writer@0.44.1

## 0.1.145

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/fe-fpm-writer@0.44.0

## 0.1.144

### Patch Changes

- Updated dependencies [50a8ba5]
    - @sap-ux/fe-fpm-writer@0.43.30

## 0.1.143

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.29

## 0.1.142

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.28

## 0.1.141

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/fe-fpm-writer@0.43.27

## 0.1.140

### Patch Changes

- Updated dependencies [3945459]
    - @sap-ux/fe-fpm-writer@0.43.26

## 0.1.139

### Patch Changes

- Updated dependencies [d45b5a4]
    - @sap-ux/fe-fpm-writer@0.43.25

## 0.1.138

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/fe-fpm-writer@0.43.24

## 0.1.137

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.23

## 0.1.136

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.22

## 0.1.135

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.21

## 0.1.134

### Patch Changes

- Updated dependencies [9700a95]
    - @sap-ux/fe-fpm-writer@0.43.20

## 0.1.133

### Patch Changes

- Updated dependencies [f1e4481]
    - @sap-ux/fe-fpm-writer@0.43.19

## 0.1.132

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.18

## 0.1.131

### Patch Changes

- Updated dependencies [c53a4ba]
    - @sap-ux/fe-fpm-writer@0.43.17

## 0.1.130

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.16

## 0.1.129

### Patch Changes

- Updated dependencies [a41533f]
    - @sap-ux/fe-fpm-writer@0.43.15

## 0.1.128

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.14

## 0.1.127

### Patch Changes

- Updated dependencies [08f3a5c]
    - @sap-ux/fe-fpm-writer@0.43.13

## 0.1.126

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.12

## 0.1.125

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.11

## 0.1.124

### Patch Changes

- Updated dependencies [55417bb]
    - @sap-ux/fe-fpm-writer@0.43.10

## 0.1.123

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.9

## 0.1.122

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.8

## 0.1.121

### Patch Changes

- Updated dependencies [d45d105]
    - @sap-ux/fe-fpm-writer@0.43.7

## 0.1.120

### Patch Changes

- Updated dependencies [620ca53]
    - @sap-ux/fe-fpm-writer@0.43.6

## 0.1.119

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.5

## 0.1.118

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.4

## 0.1.117

### Patch Changes

- Updated dependencies [7c06ef0]
    - @sap-ux/fe-fpm-writer@0.43.3

## 0.1.116

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.2

## 0.1.115

### Patch Changes

- @sap-ux/fe-fpm-writer@0.43.1

## 0.1.114

### Patch Changes

- Updated dependencies [2b276ec]
- Updated dependencies [b1c3f49]
    - @sap-ux/fe-fpm-writer@0.43.0

## 0.1.113

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.21

## 0.1.112

### Patch Changes

- Updated dependencies [efc4ec1]
    - @sap-ux/fe-fpm-writer@0.42.20

## 0.1.111

### Patch Changes

- Updated dependencies [4af92b5]
    - @sap-ux/fe-fpm-writer@0.42.19

## 0.1.110

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.18

## 0.1.109

### Patch Changes

- Updated dependencies [6c993f3]
    - @sap-ux/fe-fpm-writer@0.42.17

## 0.1.108

### Patch Changes

- Updated dependencies [18c6932]
    - @sap-ux/fe-fpm-writer@0.42.16

## 0.1.107

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.15

## 0.1.106

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.14

## 0.1.105

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.13

## 0.1.104

### Patch Changes

- Updated dependencies [cbd340a]
    - @sap-ux/fe-fpm-writer@0.42.12

## 0.1.103

### Patch Changes

- Updated dependencies [bb310dc]
    - @sap-ux/fe-fpm-writer@0.42.11

## 0.1.102

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.10

## 0.1.101

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.9

## 0.1.100

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.8

## 0.1.99

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.7

## 0.1.98

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.6

## 0.1.97

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.5

## 0.1.96

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.4

## 0.1.95

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.3

## 0.1.94

### Patch Changes

- @sap-ux/fe-fpm-writer@0.42.2

## 0.1.93

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/fe-fpm-writer@0.42.1

## 0.1.92

### Patch Changes

- Updated dependencies [8064811]
    - @sap-ux/fe-fpm-writer@0.42.0

## 0.1.91

### Patch Changes

- @sap-ux/fe-fpm-writer@0.41.6

## 0.1.90

### Patch Changes

- @sap-ux/fe-fpm-writer@0.41.5

## 0.1.89

### Patch Changes

- Updated dependencies [1c6288d]
    - @sap-ux/fe-fpm-writer@0.41.4

## 0.1.88

### Patch Changes

- @sap-ux/fe-fpm-writer@0.41.3

## 0.1.87

### Patch Changes

- Updated dependencies [22fbaef]
    - @sap-ux/fe-fpm-writer@0.41.2

## 0.1.86

### Patch Changes

- Updated dependencies [d11943d]
    - @sap-ux/fe-fpm-writer@0.41.1

## 0.1.85

### Patch Changes

- Updated dependencies [68b0e54]
    - @sap-ux/fe-fpm-writer@0.41.0

## 0.1.84

### Patch Changes

- Updated dependencies [cc8871a]
    - @sap-ux/fe-fpm-writer@0.40.12

## 0.1.83

### Patch Changes

- @sap-ux/fe-fpm-writer@0.40.11

## 0.1.82

### Patch Changes

- @sap-ux/fe-fpm-writer@0.40.10

## 0.1.81

### Patch Changes

- @sap-ux/fe-fpm-writer@0.40.9

## 0.1.80

### Patch Changes

- @sap-ux/fe-fpm-writer@0.40.8

## 0.1.79

### Patch Changes

- Updated dependencies [38e4633]
    - @sap-ux/fe-fpm-writer@0.40.7

## 0.1.78

### Patch Changes

- @sap-ux/fe-fpm-writer@0.40.6

## 0.1.77

### Patch Changes

- @sap-ux/fe-fpm-writer@0.40.5

## 0.1.76

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/fe-fpm-writer@0.40.4

## 0.1.75

### Patch Changes

- Updated dependencies [2204ad3]
    - @sap-ux/fe-fpm-writer@0.40.3

## 0.1.74

### Patch Changes

- @sap-ux/fe-fpm-writer@0.40.2

## 0.1.73

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/fe-fpm-writer@0.40.1

## 0.1.72

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/fe-fpm-writer@0.40.0

## 0.1.71

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/fe-fpm-writer@0.39.33

## 0.1.70

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.32

## 0.1.69

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.31

## 0.1.68

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.30

## 0.1.67

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.29

## 0.1.66

### Patch Changes

- Updated dependencies [34acfaf]
    - @sap-ux/fe-fpm-writer@0.39.28

## 0.1.65

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.27

## 0.1.64

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.26

## 0.1.63

### Patch Changes

- Updated dependencies [8b334e5]
    - @sap-ux/fe-fpm-writer@0.39.25

## 0.1.62

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.24

## 0.1.61

### Patch Changes

- Updated dependencies [796129a]
    - @sap-ux/fe-fpm-writer@0.39.23

## 0.1.60

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.22

## 0.1.59

### Patch Changes

- Updated dependencies [597834f]
    - @sap-ux/fe-fpm-writer@0.39.21

## 0.1.58

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.20

## 0.1.57

### Patch Changes

- Updated dependencies [5ed4083]
    - @sap-ux/fe-fpm-writer@0.39.19

## 0.1.56

### Patch Changes

- Updated dependencies [3d3c18b]
    - @sap-ux/fe-fpm-writer@0.39.18

## 0.1.55

### Patch Changes

- Updated dependencies [cfe9c13]
    - @sap-ux/fe-fpm-writer@0.39.17

## 0.1.54

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.16

## 0.1.53

### Patch Changes

- Updated dependencies [0cff26e]
    - @sap-ux/fe-fpm-writer@0.39.15

## 0.1.52

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.14

## 0.1.51

### Patch Changes

- Updated dependencies [fa9580c]
    - @sap-ux/fe-fpm-writer@0.39.13

## 0.1.50

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.12

## 0.1.49

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.11

## 0.1.48

### Patch Changes

- Updated dependencies [6debb89]
    - @sap-ux/fe-fpm-writer@0.39.10

## 0.1.47

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.9

## 0.1.46

### Patch Changes

- Updated dependencies [43dc48c]
    - @sap-ux/fe-fpm-writer@0.39.8

## 0.1.45

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.7

## 0.1.44

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.6

## 0.1.43

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.5

## 0.1.42

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/fe-fpm-writer@0.39.4

## 0.1.41

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.3

## 0.1.40

### Patch Changes

- Updated dependencies [99ec164]
    - @sap-ux/fe-fpm-writer@0.39.2

## 0.1.39

### Patch Changes

- @sap-ux/fe-fpm-writer@0.39.1

## 0.1.38

### Patch Changes

- Updated dependencies [1276258]
    - @sap-ux/fe-fpm-writer@0.39.0

## 0.1.37

### Patch Changes

- Updated dependencies [d553f8e]
    - @sap-ux/fe-fpm-writer@0.38.11

## 0.1.36

### Patch Changes

- @sap-ux/fe-fpm-writer@0.38.10

## 0.1.35

### Patch Changes

- @sap-ux/fe-fpm-writer@0.38.9

## 0.1.34

### Patch Changes

- @sap-ux/fe-fpm-writer@0.38.8

## 0.1.33

### Patch Changes

- @sap-ux/fe-fpm-writer@0.38.7

## 0.1.32

### Patch Changes

- @sap-ux/fe-fpm-writer@0.38.6

## 0.1.31

### Patch Changes

- @sap-ux/fe-fpm-writer@0.38.5

## 0.1.30

### Patch Changes

- @sap-ux/fe-fpm-writer@0.38.4

## 0.1.29

### Patch Changes

- Updated dependencies [080480a]
    - @sap-ux/fe-fpm-writer@0.38.3

## 0.1.28

### Patch Changes

- Updated dependencies [b3e95fb]
    - @sap-ux/fe-fpm-writer@0.38.2

## 0.1.27

### Patch Changes

- @sap-ux/fe-fpm-writer@0.38.1

## 0.1.26

### Patch Changes

- Updated dependencies [43f94eb]
    - @sap-ux/fe-fpm-writer@0.38.0

## 0.1.25

### Patch Changes

- @sap-ux/fe-fpm-writer@0.37.3

## 0.1.24

### Patch Changes

- @sap-ux/fe-fpm-writer@0.37.2

## 0.1.23

### Patch Changes

- @sap-ux/fe-fpm-writer@0.37.1

## 0.1.22

### Patch Changes

- Updated dependencies [69cfbe3]
    - @sap-ux/fe-fpm-writer@0.37.0

## 0.1.21

### Patch Changes

- Updated dependencies [47bd07a]
    - @sap-ux/fe-fpm-writer@0.36.1

## 0.1.20

### Patch Changes

- Updated dependencies [f81c86b]
    - @sap-ux/fe-fpm-writer@0.36.0

## 0.1.19

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.15

## 0.1.18

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.14

## 0.1.17

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.13

## 0.1.16

### Patch Changes

- Updated dependencies [2cae662]
    - @sap-ux/fe-fpm-writer@0.35.12

## 0.1.15

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.11

## 0.1.14

### Patch Changes

- Updated dependencies [69f62ec]
    - @sap-ux/fe-fpm-writer@0.35.10

## 0.1.13

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.9

## 0.1.12

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.8

## 0.1.11

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.7

## 0.1.10

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.6

## 0.1.9

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.5

## 0.1.8

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.4

## 0.1.7

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.3

## 0.1.6

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.2

## 0.1.5

### Patch Changes

- @sap-ux/fe-fpm-writer@0.35.1

## 0.1.4

### Patch Changes

- Updated dependencies [ccd85c8]
    - @sap-ux/fe-fpm-writer@0.35.0

## 0.1.3

### Patch Changes

- @sap-ux/fe-fpm-writer@0.34.3

## 0.1.2

### Patch Changes

- @sap-ux/fe-fpm-writer@0.34.2

## 0.1.1

### Patch Changes

- @sap-ux/fe-fpm-writer@0.34.1

## 0.1.0

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/fe-fpm-writer@0.34.0

## 0.0.89

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.29

## 0.0.88

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.28

## 0.0.87

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.27

## 0.0.86

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.26

## 0.0.85

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.25

## 0.0.84

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.24

## 0.0.83

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.23

## 0.0.82

### Patch Changes

- Updated dependencies [8b035bd]
    - @sap-ux/fe-fpm-writer@0.33.22

## 0.0.81

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.21

## 0.0.80

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.20

## 0.0.79

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.19

## 0.0.78

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.18

## 0.0.77

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.17

## 0.0.76

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.16

## 0.0.75

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.15

## 0.0.74

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.14

## 0.0.73

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.13

## 0.0.72

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.12

## 0.0.71

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.11

## 0.0.70

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.10

## 0.0.69

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.9

## 0.0.68

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.8

## 0.0.67

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.7

## 0.0.66

### Patch Changes

- Updated dependencies [0c37c3d]
    - @sap-ux/fe-fpm-writer@0.33.6

## 0.0.65

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.5

## 0.0.64

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.4

## 0.0.63

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.3

## 0.0.62

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.2

## 0.0.61

### Patch Changes

- @sap-ux/fe-fpm-writer@0.33.1

## 0.0.60

### Patch Changes

- Updated dependencies [aaaf046]
    - @sap-ux/fe-fpm-writer@0.33.0

## 0.0.59

### Patch Changes

- @sap-ux/fe-fpm-writer@0.32.4

## 0.0.58

### Patch Changes

- @sap-ux/fe-fpm-writer@0.32.3

## 0.0.57

### Patch Changes

- @sap-ux/fe-fpm-writer@0.32.2

## 0.0.56

### Patch Changes

- @sap-ux/fe-fpm-writer@0.32.1

## 0.0.55

### Patch Changes

- Updated dependencies [e6f42df]
    - @sap-ux/fe-fpm-writer@0.32.0

## 0.0.54

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.27

## 0.0.53

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.26

## 0.0.52

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.25

## 0.0.51

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.24

## 0.0.50

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.23

## 0.0.49

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.22

## 0.0.48

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.21

## 0.0.47

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.20

## 0.0.46

### Patch Changes

- Updated dependencies [09a58bb]
    - @sap-ux/fe-fpm-writer@0.31.19

## 0.0.45

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.18

## 0.0.44

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.17

## 0.0.43

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.16

## 0.0.42

### Patch Changes

- Updated dependencies [a52de73]
    - @sap-ux/fe-fpm-writer@0.31.15

## 0.0.41

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.14

## 0.0.40

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.13

## 0.0.39

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.12

## 0.0.38

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.11

## 0.0.37

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.10

## 0.0.36

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.9

## 0.0.35

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.8

## 0.0.34

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.7

## 0.0.33

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.6

## 0.0.32

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.5

## 0.0.31

### Patch Changes

- Updated dependencies [05b554d]
    - @sap-ux/fe-fpm-writer@0.31.4

## 0.0.30

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.3

## 0.0.29

### Patch Changes

- Updated dependencies [a18d4a2]
    - @sap-ux/fe-fpm-writer@0.31.2

## 0.0.28

### Patch Changes

- @sap-ux/fe-fpm-writer@0.31.1

## 0.0.27

### Patch Changes

- Updated dependencies [327ebec]
    - @sap-ux/fe-fpm-writer@0.31.0

## 0.0.26

### Patch Changes

- Updated dependencies [ddc2d84]
    - @sap-ux/fe-fpm-writer@0.30.0

## 0.0.25

### Patch Changes

- Updated dependencies [86bcf45]
    - @sap-ux/fe-fpm-writer@0.29.6

## 0.0.24

### Patch Changes

- Updated dependencies [19e3b0e]
    - @sap-ux/fe-fpm-writer@0.29.5

## 0.0.23

### Patch Changes

- @sap-ux/fe-fpm-writer@0.29.4

## 0.0.22

### Patch Changes

- @sap-ux/fe-fpm-writer@0.29.3

## 0.0.21

### Patch Changes

- @sap-ux/fe-fpm-writer@0.29.2

## 0.0.20

### Patch Changes

- @sap-ux/fe-fpm-writer@0.29.1

## 0.0.19

### Patch Changes

- Updated dependencies [177cdc8]
    - @sap-ux/fe-fpm-writer@0.29.0

## 0.0.18

### Patch Changes

- @sap-ux/fe-fpm-writer@0.28.3

## 0.0.17

### Patch Changes

- @sap-ux/fe-fpm-writer@0.28.2

## 0.0.16

### Patch Changes

- Updated dependencies [b10e3fd]
    - @sap-ux/fe-fpm-writer@0.28.1

## 0.0.15

### Patch Changes

- Updated dependencies [bb4305f]
    - @sap-ux/fe-fpm-writer@0.28.0

## 0.0.14

### Patch Changes

- @sap-ux/fe-fpm-writer@0.27.7

## 0.0.13

### Patch Changes

- Updated dependencies [087752f]
    - @sap-ux/fe-fpm-writer@0.27.6

## 0.0.12

### Patch Changes

- Updated dependencies [73aa3cd]
    - @sap-ux/fe-fpm-writer@0.27.5

## 0.0.11

### Patch Changes

- @sap-ux/fe-fpm-writer@0.27.4

## 0.0.10

### Patch Changes

- Updated dependencies [6916f9e]
    - @sap-ux/fe-fpm-writer@0.27.3

## 0.0.9

### Patch Changes

- @sap-ux/fe-fpm-writer@0.27.2

## 0.0.8

### Patch Changes

- @sap-ux/fe-fpm-writer@0.27.1

## 0.0.7

### Patch Changes

- Updated dependencies [ec4a9c8]
    - @sap-ux/fe-fpm-writer@0.27.0

## 0.0.6

### Patch Changes

- @sap-ux/fe-fpm-writer@0.26.4

## 0.0.5

### Patch Changes

- @sap-ux/fe-fpm-writer@0.26.3

## 0.0.4

### Patch Changes

- @sap-ux/fe-fpm-writer@0.26.2

## 0.0.3

### Patch Changes

- @sap-ux/fe-fpm-writer@0.26.1

## 0.0.2

### Patch Changes

- Updated dependencies [88c8bf6]
    - @sap-ux/fe-fpm-writer@0.26.0
