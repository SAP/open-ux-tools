# @sap-ux/ui5-application-inquirer

## 1.1.3

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.1.1 → 1.1.2

## 1.1.2

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.35 → 1.0.36

## 1.1.1

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.10 → 2.3.11
- @sap-ux/inquirer-common 1.1.0 → 1.1.1
- @sap-ux/project-input-validator 1.0.34 → 1.0.35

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

## 1.0.67

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.65 → 1.0.66

## 1.0.66

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/inquirer-common 1.0.64 → 1.0.65
- @sap-ux/project-input-validator 1.0.33 → 1.0.34

## 1.0.65

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.63 → 1.0.64

## 1.0.64

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/project-input-validator 1.0.32 → 1.0.33
- @sap-ux/inquirer-common 1.0.62 → 1.0.63

## 1.0.63

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/inquirer-common 1.0.61 → 1.0.62
- @sap-ux/project-input-validator 1.0.31 → 1.0.32

## 1.0.62

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.30 → 1.0.31
- @sap-ux/inquirer-common 1.0.60 → 1.0.61

## 1.0.61

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.59 → 1.0.60

## 1.0.60

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/inquirer-common 1.0.58 → 1.0.59
- @sap-ux/project-input-validator 1.0.29 → 1.0.30

## 1.0.59

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.57 → 1.0.58

## 1.0.58

### Patch Changes

#### Dependency Updates

- Upgrade dotenv 18.0.8→18.0.10, semver 7.8.5→7.8.6, sanitize-html 2.18.1→2.18.2, sanitize-filename 1.6.4→1.6.5, xml-formatter 3.7.0→3.7.1, fast-xml-validator 1.4.2→1.4.4, applicationinsights 3.17.0→3.17.1, @ui5/fs 4.0.6→4.0.7, @zowe/secrets-for-zowe-sdk 8.35.3→8.39.1, xpath 0.0.36→0.1.0 [[df4b038](https://github.com/SAP/open-ux-tools/commit/df4b038c7178d0e373aef0a7036b294c465eae8d)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.56 → 1.0.57
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/ui5-info 1.0.8 → 1.0.9
- @sap-ux/project-input-validator 1.0.28 → 1.0.29

## 1.0.57

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.55 → 1.0.56
- @sap-ux/ui5-info 1.0.7 → 1.0.8
- @sap-ux/project-access 2.3.4 → 2.3.5
- @sap-ux/project-input-validator 1.0.27 → 1.0.28

## 1.0.56

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.54 → 1.0.55

## 1.0.55

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.53 → 1.0.54

## 1.0.54

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.52 → 1.0.53

## 1.0.53

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.51 → 1.0.52
- @sap-ux/project-access 2.3.3 → 2.3.4
- @sap-ux/project-input-validator 1.0.26 → 1.0.27

## 1.0.52

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.50 → 1.0.51
- @sap-ux/project-input-validator 1.0.25 → 1.0.26
- @sap-ux/project-access 2.3.2 → 2.3.3

## 1.0.51

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/inquirer-common 1.0.49 → 1.0.50
- @sap-ux/project-input-validator 1.0.24 → 1.0.25

## 1.0.50

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.48 → 1.0.49

## 1.0.49

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.47 → 1.0.48
- @sap-ux/ui5-info 1.0.6 → 1.0.7
- @sap-ux/project-access 2.3.0 → 2.3.1
- @sap-ux/project-input-validator 1.0.23 → 1.0.24

## 1.0.48

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.46 → 1.0.47

## 1.0.47

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/inquirer-common 1.0.45 → 1.0.46
- @sap-ux/project-input-validator 1.0.22 → 1.0.23

## 1.0.46

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/inquirer-common 1.0.44 → 1.0.45
- @sap-ux/project-input-validator 1.0.21 → 1.0.22

## 1.0.45

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.20 → 1.0.21

## 1.0.44

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/inquirer-common 1.0.43 → 1.0.44
- @sap-ux/project-input-validator 1.0.19 → 1.0.20

## 1.0.43

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.42 → 1.0.43

## 1.0.42

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.41 → 1.0.42

## 1.0.41

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.40 → 1.0.41

## 1.0.40

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/inquirer-common 1.0.39 → 1.0.40
- @sap-ux/project-input-validator 1.0.18 → 1.0.19

## 1.0.39

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.38 → 1.0.39

## 1.0.38

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.37 → 1.0.38

## 1.0.37

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.36 → 1.0.37

## 1.0.36

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.35 → 1.0.36

## 1.0.35

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/inquirer-common 1.0.34 → 1.0.35
- @sap-ux/project-input-validator 1.0.17 → 1.0.18

## 1.0.34

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/inquirer-common 1.0.33 → 1.0.34
- @sap-ux/project-input-validator 1.0.16 → 1.0.17

## 1.0.33

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.32 → 1.0.33

## 1.0.32

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.31 → 1.0.32
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/project-input-validator 1.0.15 → 1.0.16

## 1.0.31

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.30 → 1.0.31

## 1.0.30

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.29 → 1.0.30

## 1.0.29

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/inquirer-common 1.0.28 → 1.0.29
- @sap-ux/project-input-validator 1.0.14 → 1.0.15

## 1.0.28

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.27 → 1.0.28

## 1.0.27

### Patch Changes

#### Dependency Updates

- Upgrade semver 7.8.4 → 7.8.5 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.26 → 1.0.27
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/ui5-info 1.0.5 → 1.0.6
- @sap-ux/project-input-validator 1.0.13 → 1.0.14

## 1.0.26

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.25 → 1.0.26
- @sap-ux/project-input-validator 1.0.12 → 1.0.13

## 1.0.25

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/inquirer-common 1.0.24 → 1.0.25
- @sap-ux/project-input-validator 1.0.11 → 1.0.12

## 1.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/inquirer-common 1.0.23 → 1.0.24
- @sap-ux/project-input-validator 1.0.10 → 1.0.11

## 1.0.23

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.22 → 1.0.23

## 1.0.22

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.21 → 1.0.22

## 1.0.21

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.20 → 1.0.21
- @sap-ux/project-access 2.1.6 → 2.1.6
- @sap-ux/ui5-info 1.0.4 → 1.0.5

## 1.0.20

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.19 → 1.0.20

## 1.0.19

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.18 → 1.0.19
- @sap-ux/ui5-info 1.0.3 → 1.0.4
- @sap-ux/project-access 2.1.5 → 2.1.6
- @sap-ux/project-input-validator 1.0.9 → 1.0.10

## 1.0.18

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.8 → 1.0.9
- @sap-ux/inquirer-common 1.0.17 → 1.0.18
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/ui5-info 1.0.2 → 1.0.3

## 1.0.17

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.16 → 1.0.17

## 1.0.16

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.15 → 1.0.16

## 1.0.15

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/inquirer-common 1.0.14 → 1.0.15
- @sap-ux/project-input-validator 1.0.7 → 1.0.8

## 1.0.14

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-info 1.0.1 → 1.0.2
- @sap-ux/inquirer-common 1.0.13 → 1.0.14

## 1.0.13

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/inquirer-common 1.0.12 → 1.0.13
- @sap-ux/project-input-validator 1.0.6 → 1.0.7

## 1.0.12

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.11 → 1.0.12

## 1.0.11

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- @sap-ux/inquirer-common@1.0.11

## 1.0.10

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- @sap-ux/inquirer-common@1.0.10

## 1.0.9

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- @sap-ux/project-access@2.1.2
- @sap-ux/inquirer-common@1.0.9
- @sap-ux/project-input-validator@1.0.6

## 1.0.8

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- @sap-ux/inquirer-common@1.0.8

## 1.0.7

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- @sap-ux/inquirer-common@1.0.7

## 1.0.6

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/inquirer-common@1.0.6
    - @sap-ux/project-input-validator@1.0.5

## 1.0.5

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- Updated dependencies [b326a9a]
    - @sap-ux/project-access@2.1.0
    - @sap-ux/inquirer-common@1.0.5
    - @sap-ux/project-input-validator@1.0.4

## 1.0.4

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/project-input-validator@1.0.3
    - @sap-ux/inquirer-common@1.0.4
    - @sap-ux/project-access@2.0.3
    - @sap-ux/ui5-info@1.0.1

## 1.0.3

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- @sap-ux/project-access@2.0.2
- @sap-ux/inquirer-common@1.0.3
- @sap-ux/project-input-validator@1.0.2

## 1.0.2

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- @sap-ux/inquirer-common@1.0.2

## 1.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/inquirer-common@1.0.1
    - @sap-ux/project-input-validator@1.0.1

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
    - @sap-ux/project-input-validator@1.0.0
    - @sap-ux/inquirer-common@1.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/ui5-info@1.0.0

## 0.19.5

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- @sap-ux/inquirer-common@0.13.6

## 0.19.4

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- @sap-ux/inquirer-common@0.13.5

## 0.19.3

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- @sap-ux/inquirer-common@0.13.4

## 0.19.2

_Released: 2026-05-27T08:23:20Z_

### Patch Changes

- acb3b58: fix: revert accidental virtual-endpoints condition changes from #4675

    The `when` condition and `capCdsInfo` parameter added to `getEnableVirtualEndpoints` in
    PR #4675 (CLI system management) were unintentionally included — they belong to the
    internal bug fix for 38236 which is not intended for open source.

    Reverts the changes to `src/prompts/prompts1.ts`, `src/prompts/index.ts`, and the
    corresponding test snapshots/cases.

## 0.19.1

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- @sap-ux/inquirer-common@0.13.3

## 0.19.0

_Released: 2026-05-25T14:44:33Z_

### Minor Changes

- acb9875: Adds relative path support to CAP and non-CAP target folder prompts

## 0.18.5

_Released: 2026-05-25T11:58:02Z_

### Patch Changes

- f6af206: feat: add CLI commands for managing saved backend systems (#37734)

## 0.18.4

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- @sap-ux/project-access@1.38.1
- @sap-ux/inquirer-common@0.13.2
- @sap-ux/project-input-validator@0.7.2

## 0.18.3

_Released: 2026-05-21T06:20:29Z_

### Patch Changes

- eda2ce4: Adds support for default name generation export. Adds default support for `title` prompt

## 0.18.2

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- Updated dependencies [63e6846]
    - @sap-ux/project-access@1.38.0
    - @sap-ux/inquirer-common@0.13.1
    - @sap-ux/project-input-validator@0.7.1

## 0.18.1

_Released: 2026-05-15T13:12:06Z_

### Patch Changes

- Updated dependencies [2c76f8f]
    - @sap-ux/inquirer-common@0.13.0

## 0.18.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/inquirer-common@0.12.0
    - @sap-ux/project-access@1.37.0
    - @sap-ux/project-input-validator@0.7.0
    - @sap-ux/ui5-info@0.14.0

## 0.17.25

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.48

## 0.17.24

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/inquirer-common@0.11.47
    - @sap-ux/project-access@1.36.5
    - @sap-ux/project-input-validator@0.6.84
    - @sap-ux/ui5-info@0.13.22

## 0.17.23

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/project-access@1.36.4
    - @sap-ux/inquirer-common@0.11.46
    - @sap-ux/project-input-validator@0.6.83

## 0.17.22

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.45

## 0.17.21

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
    - @sap-ux/inquirer-common@0.11.44
    - @sap-ux/ui5-info@0.13.21
    - @sap-ux/project-access@1.36.3
    - @sap-ux/project-input-validator@0.6.82

## 0.17.20

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.43
- @sap-ux/project-access@1.36.2
- @sap-ux/project-input-validator@0.6.81

## 0.17.19

_Released: 2026-04-30T13:10:33Z_

### Patch Changes

- Updated dependencies [a4b90ca]
    - @sap-ux/project-input-validator@0.6.80

## 0.17.18

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
    - @sap-ux/project-access@1.36.1
    - @sap-ux/inquirer-common@0.11.42
    - @sap-ux/project-input-validator@0.6.79

## 0.17.17

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/project-access@1.36.0
    - @sap-ux/inquirer-common@0.11.41
    - @sap-ux/project-input-validator@0.6.78

## 0.17.16

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- Updated dependencies [03d3ea1]
    - @sap-ux/project-access@1.35.21
    - @sap-ux/inquirer-common@0.11.40
    - @sap-ux/project-input-validator@0.6.77

## 0.17.15

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.39

## 0.17.14

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- Updated dependencies [9a48e63]
    - @sap-ux/ui5-info@0.13.20
    - @sap-ux/inquirer-common@0.11.38

## 0.17.13

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.37

## 0.17.12

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.36

## 0.17.11

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/inquirer-common@0.11.35
    - @sap-ux/ui5-info@0.13.19
    - @sap-ux/project-access@1.35.20
    - @sap-ux/project-input-validator@0.6.76

## 0.17.10

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- f1e4481: chore: upgrade lodash 4.17.23 → 4.18.1 (CVE security fix, vulnerable range <=4.17.23)
- Updated dependencies [f1e4481]
    - @sap-ux/inquirer-common@0.11.34
    - @sap-ux/project-access@1.35.19
    - @sap-ux/ui5-info@0.13.18
    - @sap-ux/project-input-validator@0.6.75

## 0.17.9

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- Updated dependencies [3291f6c]
    - @sap-ux/project-access@1.35.18
    - @sap-ux/inquirer-common@0.11.33
    - @sap-ux/project-input-validator@0.6.74

## 0.17.8

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(ui5-application-inquirer): upgrade shared devDependencies (jest 30, i18next 25)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/inquirer-common@0.11.32
    - @sap-ux/project-input-validator@0.6.73
    - @sap-ux/project-access@1.35.17
    - @sap-ux/ui5-info@0.13.17

## 0.17.7

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.31

## 0.17.6

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.30

## 0.17.5

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- Updated dependencies [b66e827]
    - @sap-ux/project-access@1.35.17
    - @sap-ux/inquirer-common@0.11.29
    - @sap-ux/project-input-validator@0.6.72

## 0.17.4

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(ui5-application-inquirer): upgrade i18next 25.8.18 → 25.8.20
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
    - @sap-ux/inquirer-common@0.11.28
    - @sap-ux/project-access@1.35.16
    - @sap-ux/project-input-validator@0.6.71
    - @sap-ux/ui5-info@0.13.16

## 0.17.3

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- Updated dependencies [f384ace]
    - @sap-ux/project-access@1.35.15
    - @sap-ux/inquirer-common@0.11.27
    - @sap-ux/project-input-validator@0.6.70

## 0.17.2

_Released: 2026-03-20T16:07:49Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.26
- @sap-ux/project-access@1.35.14
- @sap-ux/project-input-validator@0.6.69

## 0.17.1

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.25

## 0.17.0

_Released: 2026-03-18T12:34:00Z_

### Minor Changes

- b5c7d47: Hide ESLint prompt from users as ESLint is now enabled by default in the writer. The enableEslint prompt is no longer shown during application generation.

## 0.16.46

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/ui5-info@0.13.15
    - @sap-ux/inquirer-common@0.11.24
    - @sap-ux/project-input-validator@0.6.68

## 0.16.45

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.23

## 0.16.44

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- Updated dependencies [d834713]
    - @sap-ux/project-access@1.35.13
    - @sap-ux/inquirer-common@0.11.22
    - @sap-ux/project-input-validator@0.6.67

## 0.16.43

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- Updated dependencies [7c06ef0]
    - @sap-ux/inquirer-common@0.11.21
    - @sap-ux/project-access@1.35.12
    - @sap-ux/project-input-validator@0.6.66

## 0.16.42

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.20

## 0.16.41

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- f5f9a78: fix(deps): update dependency @sap-devx/yeoman-ui-types to v1.22.0
- Updated dependencies [f5f9a78]
    - @sap-ux/inquirer-common@0.11.19
    - @sap-ux/project-access@1.35.11
    - @sap-ux/ui5-info@0.13.14

## 0.16.40

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- Updated dependencies [2302698]
    - @sap-ux/inquirer-common@0.11.18

## 0.16.39

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- @sap-ux/project-access@1.35.11
- @sap-ux/inquirer-common@0.11.17
- @sap-ux/project-input-validator@0.6.65

## 0.16.38

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/project-access@1.35.10
    - @sap-ux/inquirer-common@0.11.16
    - @sap-ux/project-input-validator@0.6.64

## 0.16.37

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/project-input-validator@0.6.63
    - @sap-ux/inquirer-common@0.11.15

## 0.16.36

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- Updated dependencies [b96de78]
    - @sap-ux/project-input-validator@0.6.62
    - @sap-ux/project-access@1.35.9
    - @sap-ux/inquirer-common@0.11.14

## 0.16.35

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- Updated dependencies [0ecc5f1]
    - @sap-ux/project-access@1.35.8
    - @sap-ux/inquirer-common@0.11.13
    - @sap-ux/project-input-validator@0.6.61

## 0.16.34

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- @sap-ux/project-access@1.35.7
- @sap-ux/inquirer-common@0.11.12
- @sap-ux/project-input-validator@0.6.60

## 0.16.33

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- Updated dependencies [ff634b0]
    - @sap-ux/inquirer-common@0.11.11

## 0.16.32

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/inquirer-common@0.11.10
    - @sap-ux/project-input-validator@0.6.59

## 0.16.31

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- bb310dc: fix(deps): update dependency semver to v7.7.4
- Updated dependencies [bb310dc]
- Updated dependencies [e5bc3ca]
    - @sap-ux/inquirer-common@0.11.9
    - @sap-ux/project-access@1.35.6
    - @sap-ux/ui5-info@0.13.13
    - @sap-ux/project-input-validator@0.6.58

## 0.16.30

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/project-access@1.35.5
    - @sap-ux/inquirer-common@0.11.8
    - @sap-ux/project-input-validator@0.6.57

## 0.16.29

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.7

## 0.16.28

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- @sap-ux/project-access@1.35.4
- @sap-ux/inquirer-common@0.11.6
- @sap-ux/project-input-validator@0.6.56

## 0.16.27

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.5

## 0.16.26

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- Updated dependencies [346f09c]
    - @sap-ux/project-access@1.35.3
    - @sap-ux/inquirer-common@0.11.4
    - @sap-ux/project-input-validator@0.6.55

## 0.16.25

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- Updated dependencies [d2b772d]
    - @sap-ux/project-access@1.35.2
    - @sap-ux/inquirer-common@0.11.3
    - @sap-ux/project-input-validator@0.6.54

## 0.16.24

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/inquirer-common@0.11.2
    - @sap-ux/ui5-info@0.13.12
    - @sap-ux/project-access@1.35.1
    - @sap-ux/project-input-validator@0.6.53

## 0.16.23

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- Updated dependencies [1ad56d1]
    - @sap-ux/inquirer-common@0.11.1

## 0.16.22

_Released: 2026-02-09T11:21:43Z_

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/inquirer-common@0.11.0
    - @sap-ux/project-access@1.35.0
    - @sap-ux/project-input-validator@0.6.52

## 0.16.21

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- Updated dependencies [467e6aa]
    - @sap-ux/project-access@1.34.7
    - @sap-ux/project-input-validator@0.6.51
    - @sap-ux/inquirer-common@0.10.26

## 0.16.20

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.25

## 0.16.19

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.24

## 0.16.18

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- ad321ab: fix(deps): update dependency semver to v7.7.3
- Updated dependencies [ad321ab]
    - @sap-ux/inquirer-common@0.10.23
    - @sap-ux/project-access@1.34.6
    - @sap-ux/ui5-info@0.13.11
    - @sap-ux/project-input-validator@0.6.50

## 0.16.17

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- Updated dependencies [9f11dd2]
    - @sap-ux/inquirer-common@0.10.22

## 0.16.16

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/project-access@1.34.5
    - @sap-ux/inquirer-common@0.10.21
    - @sap-ux/project-input-validator@0.6.49

## 0.16.15

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- ea7a16c: Fix Extend lodash vulnerability
- Updated dependencies [ea7a16c]
    - @sap-ux/inquirer-common@0.10.20
    - @sap-ux/project-access@1.34.4
    - @sap-ux/ui5-info@0.13.10
    - @sap-ux/project-input-validator@0.6.48

## 0.16.14

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- Updated dependencies [6d71400]
    - @sap-ux/project-access@1.34.3
    - @sap-ux/ui5-info@0.13.9
    - @sap-ux/inquirer-common@0.10.19
    - @sap-ux/project-input-validator@0.6.47

## 0.16.13

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.18

## 0.16.12

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.17

## 0.16.11

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- Updated dependencies [d11943d]
    - @sap-ux/inquirer-common@0.10.16
    - @sap-ux/project-input-validator@0.6.46

## 0.16.10

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.15

## 0.16.9

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- Updated dependencies [9aad34c]
    - @sap-ux/ui5-info@0.13.8
    - @sap-ux/inquirer-common@0.10.14

## 0.16.8

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- Updated dependencies [be67fc4]
    - @sap-ux/project-access@1.34.2
    - @sap-ux/project-input-validator@0.6.45
    - @sap-ux/inquirer-common@0.10.13

## 0.16.7

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.12

## 0.16.6

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- Updated dependencies [55ac9f0]
    - @sap-ux/project-access@1.34.1
    - @sap-ux/project-input-validator@0.6.44
    - @sap-ux/inquirer-common@0.10.11

## 0.16.5

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- Updated dependencies [b132944]
    - @sap-ux/project-access@1.34.0
    - @sap-ux/project-input-validator@0.6.43
    - @sap-ux/inquirer-common@0.10.10

## 0.16.4

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- Updated dependencies [f13d1c2]
    - @sap-ux/project-access@1.33.2
    - @sap-ux/project-input-validator@0.6.42
    - @sap-ux/inquirer-common@0.10.9

## 0.16.3

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/inquirer-common@0.10.8
    - @sap-ux/project-access@1.33.1
    - @sap-ux/project-input-validator@0.6.41

## 0.16.2

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- Updated dependencies [2204ad3]
    - @sap-ux/inquirer-common@0.10.7

## 0.16.1

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- Updated dependencies [6382440]
    - @sap-ux/inquirer-common@0.10.6

## 0.16.0

_Released: 2026-01-06T14:37:31Z_

### Minor Changes

- 03598eb: Remove codeAssist support during project generation prompts and writing.

### Patch Changes

- Updated dependencies [03598eb]
    - @sap-ux/ui5-info@0.13.7
    - @sap-ux/inquirer-common@0.10.5

## 0.15.53

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.4

## 0.15.52

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
    - @sap-ux/project-access@1.33.0
    - @sap-ux/inquirer-common@0.10.3
    - @sap-ux/ui5-info@0.13.6
    - @sap-ux/project-input-validator@0.6.40

## 0.15.51

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/project-input-validator@0.6.39
    - @sap-ux/inquirer-common@0.10.2
    - @sap-ux/project-access@1.32.17
    - @sap-ux/ui5-info@0.13.5

## 0.15.50

_Released: 2025-12-18T13:13:52Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.1

## 0.15.49

_Released: 2025-12-18T08:56:52Z_

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/inquirer-common@0.10.0

## 0.15.48

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.17

## 0.15.47

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/project-input-validator@0.6.38
    - @sap-ux/inquirer-common@0.9.16
    - @sap-ux/project-access@1.32.16
    - @sap-ux/ui5-info@0.13.4

## 0.15.46

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- Updated dependencies [7217d7d]
    - @sap-ux/project-access@1.32.15
    - @sap-ux/project-input-validator@0.6.37
    - @sap-ux/inquirer-common@0.9.15

## 0.15.45

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.14

## 0.15.44

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- Updated dependencies [4bdced0]
    - @sap-ux/project-access@1.32.14
    - @sap-ux/project-input-validator@0.6.36
    - @sap-ux/inquirer-common@0.9.13

## 0.15.43

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- Updated dependencies [985223a]
    - @sap-ux/project-access@1.32.13
    - @sap-ux/project-input-validator@0.6.35
    - @sap-ux/inquirer-common@0.9.12

## 0.15.42

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.11

## 0.15.41

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.10

## 0.15.40

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- Updated dependencies [45fe64e]
    - @sap-ux/project-access@1.32.12
    - @sap-ux/project-input-validator@0.6.34
    - @sap-ux/inquirer-common@0.9.9

## 0.15.39

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- Updated dependencies [07725fe]
    - @sap-ux/project-access@1.32.11
    - @sap-ux/project-input-validator@0.6.33
    - @sap-ux/inquirer-common@0.9.8

## 0.15.38

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.7
- @sap-ux/project-access@1.32.10
- @sap-ux/project-input-validator@0.6.32

## 0.15.37

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- Updated dependencies [1c45a4d]
    - @sap-ux/ui5-info@0.13.3
    - @sap-ux/inquirer-common@0.9.6

## 0.15.36

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- Updated dependencies [597834f]
    - @sap-ux/inquirer-common@0.9.5

## 0.15.35

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- Updated dependencies [7c09c8e]
- Updated dependencies [1c13c9c]
    - @sap-ux/project-access@1.32.9
    - @sap-ux/project-input-validator@0.6.31
    - @sap-ux/inquirer-common@0.9.4

## 0.15.34

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- Updated dependencies [fef7496]
    - @sap-ux/ui5-info@0.13.2
    - @sap-ux/inquirer-common@0.9.3

## 0.15.33

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.2

## 0.15.32

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/project-input-validator@0.6.30
    - @sap-ux/inquirer-common@0.9.1
    - @sap-ux/project-access@1.32.8
    - @sap-ux/ui5-info@0.13.1

## 0.15.31

_Released: 2025-11-03T10:50:00Z_

### Patch Changes

- Updated dependencies [4ddcff3]
    - @sap-ux/inquirer-common@0.9.0

## 0.15.30

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- @sap-ux/inquirer-common@0.8.10

## 0.15.29

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- @sap-ux/inquirer-common@0.8.9

## 0.15.28

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- @sap-ux/inquirer-common@0.8.8

## 0.15.27

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- Updated dependencies [d895232]
    - @sap-ux/project-access@1.32.7
    - @sap-ux/project-input-validator@0.6.29
    - @sap-ux/inquirer-common@0.8.7

## 0.15.26

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- @sap-ux/inquirer-common@0.8.6

## 0.15.25

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- Updated dependencies [ea0a942]
    - @sap-ux/project-access@1.32.6
    - @sap-ux/project-input-validator@0.6.28
    - @sap-ux/inquirer-common@0.8.5

## 0.15.24

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- Updated dependencies [06bc541]
    - @sap-ux/inquirer-common@0.8.4

## 0.15.23

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- Updated dependencies [c5d7915]
    - @sap-ux/project-access@1.32.5
    - @sap-ux/project-input-validator@0.6.27
    - @sap-ux/inquirer-common@0.8.3

## 0.15.22

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- @sap-ux/inquirer-common@0.8.2

## 0.15.21

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- @sap-ux/inquirer-common@0.8.1

## 0.15.20

_Released: 2025-10-15T16:45:46Z_

### Patch Changes

- Updated dependencies [4053369]
    - @sap-ux/inquirer-common@0.8.0

## 0.15.19

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.51

## 0.15.18

_Released: 2025-10-13T14:40:48Z_

### Patch Changes

- Updated dependencies [247a5a9]
    - @sap-ux/project-input-validator@0.6.26

## 0.15.17

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- Updated dependencies [bba16a6]
    - @sap-ux/ui5-info@0.13.0
    - @sap-ux/inquirer-common@0.7.50

## 0.15.16

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- @sap-ux/project-access@1.32.4
- @sap-ux/project-input-validator@0.6.25
- @sap-ux/inquirer-common@0.7.49

## 0.15.15

_Released: 2025-10-10T09:39:17Z_

### Patch Changes

- e015869: chore: patch inquirer dependency

## 0.15.14

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.48

## 0.15.13

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/project-input-validator@0.6.24
    - @sap-ux/inquirer-common@0.7.47
    - @sap-ux/project-access@1.32.3
    - @sap-ux/ui5-info@0.12.4

## 0.15.12

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- @sap-ux/project-access@1.32.2
- @sap-ux/project-input-validator@0.6.23
- @sap-ux/inquirer-common@0.7.46

## 0.15.11

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.45

## 0.15.10

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/inquirer-common@0.7.44
    - @sap-ux/ui5-info@0.12.3
    - @sap-ux/project-access@1.32.1
    - @sap-ux/project-input-validator@0.6.22

## 0.15.9

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- Updated dependencies [f9b4afe]
    - @sap-ux/project-access@1.32.0
    - @sap-ux/project-input-validator@0.6.21
    - @sap-ux/inquirer-common@0.7.43

## 0.15.8

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- Updated dependencies [c385a76]
    - @sap-ux/project-access@1.31.0
    - @sap-ux/project-input-validator@0.6.20
    - @sap-ux/inquirer-common@0.7.42

## 0.15.7

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- @sap-ux/project-access@1.30.14
- @sap-ux/project-input-validator@0.6.19
- @sap-ux/inquirer-common@0.7.41

## 0.15.6

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.40

## 0.15.5

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.39

## 0.15.4

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.38

## 0.15.3

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/inquirer-common@0.7.37
    - @sap-ux/ui5-info@0.12.2
    - @sap-ux/project-access@1.30.13
    - @sap-ux/project-input-validator@0.6.18

## 0.15.2

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.36

## 0.15.1

_Released: 2025-08-15T14:43:36Z_

### Patch Changes

- 7772a11: fix typescript and virtual endpoint prompts for cap projects

## 0.15.0

_Released: 2025-08-14T15:20:59Z_

### Minor Changes

- 55bb22e: updates cap projects to use npm workspaces by default

## 0.14.39

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- 178dbea: sanitize ignoreCertError (singular) configration option to ignoreCertErrors (plural)
    - @sap-ux/project-access@1.30.12
    - @sap-ux/project-input-validator@0.6.17
    - @sap-ux/inquirer-common@0.7.35

## 0.14.38

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/project-access@1.30.11
- @sap-ux/project-input-validator@0.6.16
- @sap-ux/inquirer-common@0.7.34

## 0.14.37

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.33

## 0.14.36

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.32

## 0.14.35

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- @sap-ux/project-access@1.30.10
- @sap-ux/project-input-validator@0.6.15
- @sap-ux/inquirer-common@0.7.31

## 0.14.34

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- Updated dependencies [9fa7f0b]
    - @sap-ux/inquirer-common@0.7.30

## 0.14.33

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- @sap-ux/project-access@1.30.9
- @sap-ux/project-input-validator@0.6.14
- @sap-ux/inquirer-common@0.7.29

## 0.14.32

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- Updated dependencies [4e0bd83]
    - @sap-ux/project-access@1.30.8
    - @sap-ux/project-input-validator@0.6.13
    - @sap-ux/inquirer-common@0.7.28

## 0.14.31

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.27

## 0.14.30

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- Updated dependencies [07d4e25]
    - @sap-ux/ui5-info@0.12.1
    - @sap-ux/inquirer-common@0.7.26

## 0.14.29

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.25

## 0.14.28

_Released: 2025-07-11T15:10:00Z_

### Patch Changes

- a1f282f: moves validate fiori app folder to before default is determined
- Updated dependencies [a1f282f]
    - @sap-ux/project-input-validator@0.6.12

## 0.14.27

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.24

## 0.14.26

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- Updated dependencies [58cdce6]
    - @sap-ux/project-access@1.30.7
    - @sap-ux/project-input-validator@0.6.11
    - @sap-ux/inquirer-common@0.7.23

## 0.14.25

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.22

## 0.14.24

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/project-input-validator@0.6.10
    - @sap-ux/inquirer-common@0.7.21

## 0.14.23

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- @sap-ux/project-access@1.30.6
- @sap-ux/project-input-validator@0.6.9
- @sap-ux/inquirer-common@0.7.20

## 0.14.22

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- Updated dependencies [7a4543e]
    - @sap-ux/project-access@1.30.5
    - @sap-ux/project-input-validator@0.6.8
    - @sap-ux/inquirer-common@0.7.19

## 0.14.21

_Released: 2025-07-03T11:40:24Z_

### Patch Changes

- d152617: Align text on mta message and non mta deploy config

## 0.14.20

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
    - @sap-ux/project-input-validator@0.6.7
    - @sap-ux/inquirer-common@0.7.18

## 0.14.19

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- Updated dependencies [f75b89d]
    - @sap-ux/project-access@1.30.4
    - @sap-ux/project-input-validator@0.6.6
    - @sap-ux/inquirer-common@0.7.17

## 0.14.18

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.16

## 0.14.17

_Released: 2025-06-25T10:51:12Z_

### Patch Changes

- Updated dependencies [83109eb]
    - @sap-ux/project-input-validator@0.6.5

## 0.14.16

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.15

## 0.14.15

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- @sap-ux/project-access@1.30.3
- @sap-ux/project-input-validator@0.6.4
- @sap-ux/inquirer-common@0.7.14

## 0.14.14

_Released: 2025-06-17T13:40:19Z_

### Patch Changes

- c9f79c1: Check long Windows paths during project generation and deployment config generation.
- Updated dependencies [c9f79c1]
    - @sap-ux/project-input-validator@0.6.3

## 0.14.13

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.13

## 0.14.12

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- 20cc54f: enhance theme retrieval for latest UI5 versions
- Updated dependencies [20cc54f]
    - @sap-ux/ui5-info@0.12.0
    - @sap-ux/inquirer-common@0.7.12

## 0.14.11

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- Updated dependencies [7f35f6c]
    - @sap-ux/ui5-info@0.11.1
    - @sap-ux/inquirer-common@0.7.11

## 0.14.10

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- Updated dependencies [bf752f3]
    - @sap-ux/inquirer-common@0.7.10

## 0.14.9

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.9

## 0.14.8

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- Updated dependencies [d6943aa]
    - @sap-ux/inquirer-common@0.7.8

## 0.14.7

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.7

## 0.14.6

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.6

## 0.14.5

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.5

## 0.14.4

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- @sap-ux/project-access@1.30.2
- @sap-ux/project-input-validator@0.6.2
- @sap-ux/inquirer-common@0.7.4

## 0.14.3

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.3

## 0.14.2

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- Updated dependencies [b3fe5b8]
    - @sap-ux/inquirer-common@0.7.2

## 0.14.1

_Released: 2025-05-22T10:23:41Z_

### Patch Changes

- c05c016: fix hide fn logic

## 0.14.0

_Released: 2025-05-15T13:36:04Z_

### Minor Changes

- 66b88e1: updates types for ui5 app inquirer

### Patch Changes

- Updated dependencies [66b88e1]
    - @sap-ux/inquirer-common@0.7.1
    - @sap-ux/project-access@1.30.1
    - @sap-ux/project-input-validator@0.6.1

## 0.13.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/project-input-validator@0.6.0
    - @sap-ux/inquirer-common@0.7.0
    - @sap-ux/project-access@1.30.0
    - @sap-ux/ui5-info@0.11.0

## 0.12.9

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.43

## 0.12.8

_Released: 2025-05-08T10:12:31Z_

### Patch Changes

- Updated dependencies [6cb23c8]
    - @sap-ux/project-input-validator@0.5.6

## 0.12.7

_Released: 2025-05-07T17:15:44Z_

### Patch Changes

- b94e186: fix typescript workspace warning for non cap projects

## 0.12.6

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- Updated dependencies [ea0e2c0]
    - @sap-ux/project-access@1.29.22
    - @sap-ux/project-input-validator@0.5.5
    - @sap-ux/inquirer-common@0.6.42

## 0.12.5

_Released: 2025-05-02T14:39:49Z_

### Patch Changes

- 5ce363e: fix when condition for typescript prompt

## 0.12.4

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- Updated dependencies [2050952]
    - @sap-ux/ui5-info@0.10.1
    - @sap-ux/inquirer-common@0.6.41

## 0.12.3

_Released: 2025-04-30T17:25:02Z_

### Patch Changes

- 0d8918a: updates for cap and virtual endpoints

## 0.12.2

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- Updated dependencies [c64de75]
    - @sap-ux/ui5-info@0.10.0
    - @sap-ux/inquirer-common@0.6.40

## 0.12.1

_Released: 2025-04-25T11:33:04Z_

### Patch Changes

- 7a87b92: cap checks for virtual endpoints prompt

## 0.12.0

_Released: 2025-04-24T17:01:27Z_

### Minor Changes

- 398e4da: adds new virtual endpoint prompt

## 0.11.9

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- @sap-ux/project-access@1.29.21
- @sap-ux/project-input-validator@0.5.4
- @sap-ux/inquirer-common@0.6.39

## 0.11.8

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- Updated dependencies [294bbe3]
    - @sap-ux/project-access@1.29.20
    - @sap-ux/project-input-validator@0.5.3
    - @sap-ux/inquirer-common@0.6.38

## 0.11.7

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.37
- @sap-ux/project-access@1.29.19
- @sap-ux/project-input-validator@0.5.2

## 0.11.6

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.36

## 0.11.5

_Released: 2025-04-17T09:03:34Z_

### Patch Changes

- Updated dependencies [2db2c33]
    - @sap-ux/project-input-validator@0.5.1

## 0.11.4

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.35

## 0.11.3

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.34

## 0.11.2

_Released: 2025-04-10T13:52:38Z_

### Patch Changes

- 23e055a: Adds new module @sap-ux/fiori-app-sub-generator
    - @sap-ux/inquirer-common@0.6.33

## 0.11.1

_Released: 2025-03-26T12:15:41Z_

### Patch Changes

- Updated dependencies [ced5edf]
    - @sap-ux/inquirer-common@0.6.32

## 0.11.0

_Released: 2025-03-26T09:06:26Z_

### Minor Changes

- ab81490: Rename validateTargetFolderForFioriApp to validateFioriAppTargetFolder for clarity and improve ts docs

### Patch Changes

- Updated dependencies [ab81490]
    - @sap-ux/project-input-validator@0.5.0

## 0.10.0

_Released: 2025-03-22T09:43:02Z_

### Minor Changes

- c69752b: Move validate target project path logic from ui5-application-inquirer to project-input-validator for improved reuse

### Patch Changes

- Updated dependencies [c69752b]
    - @sap-ux/project-input-validator@0.4.0

## 0.9.31

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- c3ebc82: fix: wrong convert preview-config prerequisites check for usage of cds-plugin-ui5
- Updated dependencies [c3ebc82]
    - @sap-ux/project-access@1.29.18
    - @sap-ux/inquirer-common@0.6.31

## 0.9.30

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- @sap-ux/project-access@1.29.17
- @sap-ux/inquirer-common@0.6.30

## 0.9.29

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/inquirer-common@0.6.29
    - @sap-ux/ui5-info@0.9.1
    - @sap-ux/project-access@1.29.16

## 0.9.28

_Released: 2025-03-06T16:16:20Z_

### Patch Changes

- Updated dependencies [1ce7fe9]
    - @sap-ux/project-access@1.29.15
    - @sap-ux/inquirer-common@0.6.28

## 0.9.27

_Released: 2025-03-05T11:16:53Z_

### Patch Changes

- Updated dependencies [3cc8f8a]
    - @sap-ux/project-access@1.29.14
    - @sap-ux/inquirer-common@0.6.27

## 0.9.26

_Released: 2025-03-05T09:14:02Z_

### Patch Changes

- @sap-ux/project-access@1.29.13
- @sap-ux/inquirer-common@0.6.26

## 0.9.25

_Released: 2025-03-04T08:55:15Z_

### Patch Changes

- @sap-ux/project-access@1.29.12
- @sap-ux/inquirer-common@0.6.25

## 0.9.24

_Released: 2025-03-03T11:06:12Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.24

## 0.9.23

_Released: 2025-02-28T15:10:48Z_

### Patch Changes

- Updated dependencies [0f35b4b]
    - @sap-ux/project-access@1.29.11
    - @sap-ux/inquirer-common@0.6.23

## 0.9.22

_Released: 2025-02-27T19:24:50Z_

### Patch Changes

- Updated dependencies [88520b4]
    - @sap-ux/ui5-info@0.9.0
    - @sap-ux/inquirer-common@0.6.22

## 0.9.21

_Released: 2025-02-27T14:15:03Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.21
- @sap-ux/project-access@1.29.10

## 0.9.20

_Released: 2025-02-27T08:22:17Z_

### Patch Changes

- Updated dependencies [c8c292c]
    - @sap-ux/project-access@1.29.9
    - @sap-ux/inquirer-common@0.6.20

## 0.9.19

_Released: 2025-02-24T09:17:17Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.19

## 0.9.18

_Released: 2025-02-17T13:42:22Z_

### Patch Changes

- Updated dependencies [c50e09f]
    - @sap-ux/project-access@1.29.8
    - @sap-ux/inquirer-common@0.6.18

## 0.9.17

_Released: 2025-02-13T17:39:11Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.17

## 0.9.16

_Released: 2025-02-13T10:58:34Z_

### Patch Changes

- Updated dependencies [2c0d657]
    - @sap-ux/project-access@1.29.7
    - @sap-ux/inquirer-common@0.6.16

## 0.9.15

_Released: 2025-02-07T19:58:32Z_

### Patch Changes

- @sap-ux/project-access@1.29.6
- @sap-ux/inquirer-common@0.6.15

## 0.9.14

_Released: 2025-02-05T17:08:20Z_

### Patch Changes

- @sap-ux/project-access@1.29.5
- @sap-ux/inquirer-common@0.6.14

## 0.9.13

_Released: 2025-02-05T14:44:29Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.13

## 0.9.12

_Released: 2025-02-04T15:39:07Z_

### Patch Changes

- Updated dependencies [29abc73]
    - @sap-ux/project-access@1.29.4
    - @sap-ux/inquirer-common@0.6.12

## 0.9.11

_Released: 2025-02-04T14:25:43Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.11

## 0.9.10

_Released: 2025-01-30T10:04:50Z_

### Patch Changes

- Updated dependencies [096b021]
    - @sap-ux/project-access@1.29.3
    - @sap-ux/inquirer-common@0.6.10

## 0.9.9

_Released: 2025-01-29T17:41:08Z_

### Patch Changes

- Updated dependencies [5e3a5f8]
    - @sap-ux/inquirer-common@0.6.9

## 0.9.8

_Released: 2025-01-29T13:31:31Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.8

## 0.9.7

_Released: 2025-01-28T09:20:06Z_

### Patch Changes

- Updated dependencies [93ef8c1]
    - @sap-ux/project-access@1.29.2
    - @sap-ux/inquirer-common@0.6.7

## 0.9.6

_Released: 2025-01-27T18:57:16Z_

### Patch Changes

- @sap-ux/project-access@1.29.1
- @sap-ux/inquirer-common@0.6.6

## 0.9.5

_Released: 2025-01-22T17:11:37Z_

### Patch Changes

- Updated dependencies [080bda2]
    - @sap-ux/inquirer-common@0.6.5

## 0.9.4

_Released: 2025-01-16T02:22:29Z_

### Patch Changes

- Updated dependencies [88bf030]
    - @sap-ux/project-access@1.29.0
    - @sap-ux/inquirer-common@0.6.4

## 0.9.3

_Released: 2025-01-08T15:30:03Z_

### Patch Changes

- Updated dependencies [40ba546]
    - @sap-ux/inquirer-common@0.6.3

## 0.9.2

_Released: 2025-01-08T11:51:44Z_

### Patch Changes

- Updated dependencies [dac696a]
    - @sap-ux/inquirer-common@0.6.2

## 0.9.1

_Released: 2024-12-20T15:43:15Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.1

## 0.9.0

_Released: 2024-12-19T17:24:19Z_

### Minor Changes

- 112d29a: Include the name label for default UI5 choice

### Patch Changes

- Updated dependencies [112d29a]
    - @sap-ux/inquirer-common@0.6.0

## 0.8.14

_Released: 2024-12-18T10:32:41Z_

### Patch Changes

- Updated dependencies [f8dda3b]
    - @sap-ux/inquirer-common@0.5.15

## 0.8.13

_Released: 2024-12-17T15:31:53Z_

### Patch Changes

- Updated dependencies [e1edcd7]
    - @sap-ux/project-access@1.28.10
    - @sap-ux/inquirer-common@0.5.14

## 0.8.12

_Released: 2024-12-17T13:32:02Z_

### Patch Changes

- @sap-ux/inquirer-common@0.5.13

## 0.8.11

_Released: 2024-12-10T16:04:29Z_

### Patch Changes

- @sap-ux/inquirer-common@0.5.12

## 0.8.10

_Released: 2024-12-10T14:32:00Z_

### Patch Changes

- Updated dependencies [0c64478]
    - @sap-ux/inquirer-common@0.5.11

## 0.8.9

_Released: 2024-12-10T11:51:29Z_

### Patch Changes

- @sap-ux/inquirer-common@0.5.10

## 0.8.8

_Released: 2024-12-06T21:07:01Z_

### Patch Changes

- Updated dependencies [e93797a]
    - @sap-ux/project-access@1.28.9
    - @sap-ux/inquirer-common@0.5.9

## 0.8.7

_Released: 2024-12-05T16:58:37Z_

### Patch Changes

- b67b17d: Fixes non-loading texts from nested dependency

## 0.8.6

_Released: 2024-12-04T15:30:32Z_

### Patch Changes

- Updated dependencies [307706e]
    - @sap-ux/inquirer-common@0.5.8

## 0.8.5

_Released: 2024-12-04T12:27:41Z_

### Patch Changes

- Updated dependencies [2359524]
    - @sap-ux/inquirer-common@0.5.7

## 0.8.4

_Released: 2024-12-04T11:05:53Z_

### Patch Changes

- @sap-ux/inquirer-common@0.5.6

## 0.8.3

_Released: 2024-12-02T16:28:38Z_

### Patch Changes

- @sap-ux/project-access@1.28.8
- @sap-ux/inquirer-common@0.5.5

## 0.8.2

_Released: 2024-11-27T12:48:07Z_

### Patch Changes

- Updated dependencies [cfdd442]
    - @sap-ux/project-input-validator@0.3.4

## 0.8.1

_Released: 2024-11-21T11:48:14Z_

### Patch Changes

- Updated dependencies [74dc5fe]
    - @sap-ux/inquirer-common@0.5.4

## 0.8.0

_Released: 2024-11-21T10:53:16Z_

### Minor Changes

- d11283f: Remove the enableNpmWorkspaces prompt (and all references)

## 0.7.16

_Released: 2024-11-19T13:21:01Z_

### Patch Changes

- @sap-ux/inquirer-common@0.5.3

## 0.7.15

_Released: 2024-11-18T22:28:16Z_

### Patch Changes

- @sap-ux/inquirer-common@0.5.2

## 0.7.14

_Released: 2024-11-18T20:38:37Z_

### Patch Changes

- @sap-ux/project-access@1.28.7
- @sap-ux/inquirer-common@0.5.1

## 0.7.13

_Released: 2024-11-14T17:04:56Z_

### Patch Changes

- Updated dependencies [2886db3]
    - @sap-ux/inquirer-common@0.5.0

## 0.7.12

_Released: 2024-11-08T08:58:34Z_

### Patch Changes

- Updated dependencies [fb26f92]
    - @sap-ux/project-access@1.28.6

## 0.7.11

_Released: 2024-11-05T21:46:19Z_

### Patch Changes

- @sap-ux/project-access@1.28.5

## 0.7.10

_Released: 2024-11-05T13:50:29Z_

### Patch Changes

- Updated dependencies [5a68903]
    - @sap-ux/project-access@1.28.4

## 0.7.9

_Released: 2024-11-01T07:47:25Z_

### Patch Changes

- Updated dependencies [1cccbf1]
    - @sap-ux/ui5-info@0.8.3
    - @sap-ux/inquirer-common@0.4.10

## 0.7.8

_Released: 2024-10-31T07:40:48Z_

### Patch Changes

- Updated dependencies [42f13eb]
    - @sap-ux/project-access@1.28.3

## 0.7.7

_Released: 2024-10-30T13:01:12Z_

### Patch Changes

- Updated dependencies [cd28744]
    - @sap-ux/ui5-info@0.8.2
    - @sap-ux/inquirer-common@0.4.9

## 0.7.6

_Released: 2024-10-24T14:04:35Z_

### Patch Changes

- 02e4f29: add resource bundle for inquirer common in consumers
- Updated dependencies [02e4f29]
    - @sap-ux/inquirer-common@0.4.8

## 0.7.5

_Released: 2024-10-23T12:50:19Z_

### Patch Changes

- d29b1a3: update ui5 default version logic
- Updated dependencies [d29b1a3]
    - @sap-ux/inquirer-common@0.4.7

## 0.7.4

_Released: 2024-10-16T08:21:13Z_

### Patch Changes

- Updated dependencies [eb38e5b]
    - @sap-ux/project-access@1.28.2

## 0.7.3

_Released: 2024-10-14T21:48:37Z_

### Patch Changes

- Updated dependencies [64e037d]
    - @sap-ux/project-access@1.28.1

## 0.7.2

_Released: 2024-10-14T16:41:16Z_

### Patch Changes

- 15e6959: TBI - refactor validation on target folder in app inquirer
- Updated dependencies [15e6959]
    - @sap-ux/project-access@1.28.0

## 0.7.1

_Released: 2024-10-08T10:16:01Z_

### Patch Changes

- Updated dependencies [eb74890]
    - @sap-ux/project-access@1.27.6

## 0.7.0

_Released: 2024-10-02T14:28:15Z_

### Minor Changes

- a64a3a5: Alert and prevent from generating a Fiori application into a CAP project folder

### Patch Changes

- Updated dependencies [a64a3a5]
    - @sap-ux/project-access@1.27.5

## 0.6.6

_Released: 2024-09-23T10:02:33Z_

### Patch Changes

- @sap-ux/project-access@1.27.4

## 0.6.5

_Released: 2024-09-18T14:01:49Z_

### Patch Changes

- Updated dependencies [070182d]
    - @sap-ux/project-access@1.27.3

## 0.6.4

_Released: 2024-09-12T09:42:45Z_

### Patch Changes

- 09522df: Validates provided path does not contain a Fiori project, appropriate validation message displayed.
- Updated dependencies [09522df]
    - @sap-ux/project-access@1.27.2

## 0.6.3

_Released: 2024-09-03T19:06:21Z_

### Patch Changes

- Updated dependencies [d962ce1]
    - @sap-ux/project-access@1.27.1

## 0.6.2

_Released: 2024-08-30T06:05:30Z_

### Patch Changes

- Updated dependencies [df29368]
    - @sap-ux/project-access@1.27.0

## 0.6.1

_Released: 2024-08-28T11:16:50Z_

### Patch Changes

- @sap-ux/project-access@1.26.9

## 0.6.0

_Released: 2024-08-28T08:13:51Z_

### Minor Changes

- e4a9da3: Adds support for `defaultValue` prompt option

## 0.5.26

_Released: 2024-08-20T10:06:29Z_

### Patch Changes

- Updated dependencies [df6262e]
    - @sap-ux/project-access@1.26.8

## 0.5.25

_Released: 2024-08-19T11:34:45Z_

### Patch Changes

- @sap-ux/project-access@1.26.7

## 0.5.24

_Released: 2024-08-19T09:48:14Z_

### Patch Changes

- Updated dependencies [9c8dc5c]
    - @sap-ux/ui5-info@0.8.1
    - @sap-ux/inquirer-common@0.4.6

## 0.5.23

_Released: 2024-08-16T10:46:05Z_

### Patch Changes

- Updated dependencies [cc1ac72]
    - @sap-ux/ui5-info@0.8.0
    - @sap-ux/inquirer-common@0.4.5

## 0.5.22

_Released: 2024-08-12T10:50:52Z_

### Patch Changes

- Updated dependencies [82aaea3]
    - @sap-ux/project-access@1.26.6

## 0.5.21

_Released: 2024-08-08T13:01:35Z_

### Patch Changes

- Updated dependencies [4fcb6fe]
    - @sap-ux/ui5-info@0.7.1
    - @sap-ux/inquirer-common@0.4.4

## 0.5.20

_Released: 2024-08-08T07:33:51Z_

### Patch Changes

- Updated dependencies [cc16cbb]
    - @sap-ux/project-access@1.26.5

## 0.5.19

_Released: 2024-08-07T14:42:33Z_

### Patch Changes

- Updated dependencies [593ad0f]
    - @sap-ux/project-input-validator@0.3.3

## 0.5.18

_Released: 2024-08-07T11:06:05Z_

### Patch Changes

- @sap-ux/project-access@1.26.4

## 0.5.17

_Released: 2024-08-01T18:27:11Z_

### Patch Changes

- Updated dependencies [88c8bf6]
    - @sap-ux/project-access@1.26.3

## 0.5.16

_Released: 2024-08-01T17:28:17Z_

### Patch Changes

- e69db46: Upgrade fast-xml-parser
- Updated dependencies [e69db46]
    - @sap-ux/project-access@1.26.2

## 0.5.15

_Released: 2024-08-01T16:21:31Z_

### Patch Changes

- Updated dependencies [a986655]
    - @sap-ux/project-access@1.26.1

## 0.5.14

_Released: 2024-08-01T14:53:05Z_

### Patch Changes

- Updated dependencies [518bf7e]
    - @sap-ux/project-access@1.26.0

## 0.5.13

_Released: 2024-08-01T12:24:50Z_

### Patch Changes

- Updated dependencies [99b7b5f]
    - @sap-ux/project-access@1.25.8

## 0.5.12

_Released: 2024-08-01T10:59:20Z_

### Patch Changes

- Updated dependencies [7ae8207]
    - @sap-ux/inquirer-common@0.4.3
    - @sap-ux/project-input-validator@0.3.2

## 0.5.11

_Released: 2024-07-23T09:01:05Z_

### Patch Changes

- Updated dependencies [d549173]
    - @sap-ux/project-access@1.25.7

## 0.5.10

_Released: 2024-07-22T13:28:51Z_

### Patch Changes

- Updated dependencies [6ebfae0]
    - @sap-ux/ui5-info@0.7.0
    - @sap-ux/inquirer-common@0.4.2

## 0.5.9

_Released: 2024-07-18T16:34:38Z_

### Patch Changes

- Updated dependencies [a9fac04]
    - @sap-ux/project-access@1.25.6

## 0.5.8

_Released: 2024-07-18T11:50:01Z_

### Patch Changes

- Updated dependencies [108336f]
    - @sap-ux/project-input-validator@0.3.1
    - @sap-ux/inquirer-common@0.4.1

## 0.5.7

_Released: 2024-07-17T10:08:55Z_

### Patch Changes

- Updated dependencies [421f3ca]
    - @sap-ux/project-access@1.25.5

## 0.5.6

_Released: 2024-07-12T15:28:30Z_

### Patch Changes

- Updated dependencies [173b5f2]
    - @sap-ux/project-access@1.25.4

## 0.5.5

_Released: 2024-07-12T09:20:42Z_

### Patch Changes

- Updated dependencies [e7b9184]
    - @sap-ux/project-access@1.25.3

## 0.5.4

_Released: 2024-07-12T08:50:08Z_

### Patch Changes

- @sap-ux/project-access@1.25.2

## 0.5.3

_Released: 2024-07-10T11:59:21Z_

### Patch Changes

- Updated dependencies [0f3cf6b]
    - @sap-ux/project-access@1.25.1

## 0.5.2

_Released: 2024-07-09T12:14:56Z_

### Patch Changes

- Updated dependencies [f076dd3]
    - @sap-ux/project-access@1.25.0

## 0.5.1

_Released: 2024-07-09T08:05:42Z_

### Patch Changes

- Updated dependencies [0ae685e]
    - @sap-ux/project-access@1.24.0

## 0.5.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/inquirer-common@0.4.0
    - @sap-ux/project-access@1.23.0
    - @sap-ux/project-input-validator@0.3.0
    - @sap-ux/ui5-info@0.6.0

## 0.4.5

_Released: 2024-07-03T10:48:46Z_

### Patch Changes

- Updated dependencies [9ea58ad4]
    - @sap-ux/project-access@1.22.4

## 0.4.4

_Released: 2024-06-27T07:14:34Z_

### Patch Changes

- Updated dependencies [65bfb244]
    - @sap-ux/inquirer-common@0.3.1

## 0.4.3

_Released: 2024-06-26T13:30:18Z_

### Patch Changes

- @sap-ux/project-access@1.22.3

## 0.4.2

_Released: 2024-06-25T14:41:22Z_

### Patch Changes

- Updated dependencies [399d2ad8]
    - @sap-ux/project-access@1.22.2

## 0.4.1

_Released: 2024-06-18T15:06:09Z_

### Patch Changes

- @sap-ux/project-access@1.22.1

## 0.4.0

_Released: 2024-06-18T06:09:39Z_

### Minor Changes

- 3c986ab2: Supports conditional default for Enable TypeScript option, provides defaults for Advanced config if not answer provided.

## 0.3.26

_Released: 2024-06-17T12:35:55Z_

### Patch Changes

- Updated dependencies [1ea831d5]
    - @sap-ux/inquirer-common@0.3.0

## 0.3.25

_Released: 2024-06-13T16:04:23Z_

### Patch Changes

- Updated dependencies [ad93a484]
    - @sap-ux/project-access@1.22.0

## 0.3.24

_Released: 2024-06-12T15:20:44Z_

### Patch Changes

- @sap-ux/project-access@1.21.2

## 0.3.23

_Released: 2024-06-07T14:16:07Z_

### Patch Changes

- @sap-ux/project-access@1.21.1

## 0.3.22

_Released: 2024-06-04T12:43:36Z_

### Patch Changes

- Updated dependencies [69b8d6de]
    - @sap-ux/project-access@1.21.0

## 0.3.21

_Released: 2024-06-04T12:14:54Z_

### Patch Changes

- Updated dependencies [a7d78229]
    - @sap-ux/project-access@1.20.4

## 0.3.20

_Released: 2024-05-31T13:42:35Z_

### Patch Changes

- @sap-ux/project-access@1.20.3

## 0.3.19

_Released: 2024-05-29T14:07:16Z_

### Patch Changes

- Updated dependencies [54c91c6d]
    - @sap-ux/project-access@1.20.2

## 0.3.18

_Released: 2024-05-27T13:04:53Z_

### Patch Changes

- @sap-ux/project-access@1.20.1

## 0.3.17

_Released: 2024-05-14T08:36:35Z_

### Patch Changes

- Updated dependencies [e3d2324c]
    - @sap-ux/project-access@1.20.0

## 0.3.16

_Released: 2024-05-10T15:53:32Z_

### Patch Changes

- Updated dependencies [5d4c0dec]
    - @sap-ux/ui5-info@0.5.0
    - @sap-ux/inquirer-common@0.2.8

## 0.3.15

_Released: 2024-05-03T11:39:22Z_

### Patch Changes

- 4098bed2: Moves some prompting code to inquirer-common. Adds new module odata-service-inquirer
- Updated dependencies [4098bed2]
    - @sap-ux/inquirer-common@0.2.7

## 0.3.14

_Released: 2024-05-02T14:43:18Z_

### Patch Changes

- @sap-ux/project-access@1.19.14

## 0.3.13

_Released: 2024-04-26T19:12:20Z_

### Patch Changes

- Updated dependencies [99bca62c]
    - @sap-ux/project-access@1.19.13

## 0.3.12

_Released: 2024-04-23T22:35:35Z_

### Patch Changes

- Updated dependencies [b7d95fb3]
    - @sap-ux/project-access@1.19.12

## 0.3.11

_Released: 2024-04-23T07:22:50Z_

### Patch Changes

- Updated dependencies [4389c528]
    - @sap-ux/project-access@1.19.11

## 0.3.10

_Released: 2024-04-18T07:12:06Z_

### Patch Changes

- Updated dependencies [f8e16120]
    - @sap-ux/project-access@1.19.10

## 0.3.9

_Released: 2024-04-17T07:44:37Z_

### Patch Changes

- Updated dependencies [ee76e47f]
    - @sap-ux/project-access@1.19.9

## 0.3.8

_Released: 2024-04-16T14:18:28Z_

### Patch Changes

- Updated dependencies [f8b24a3a]
    - @sap-ux/inquirer-common@0.2.6

## 0.3.7

_Released: 2024-04-16T13:12:31Z_

### Patch Changes

- Updated dependencies [148d011a]
    - @sap-ux/ui5-info@0.4.0
    - @sap-ux/inquirer-common@0.2.5

## 0.3.6

_Released: 2024-04-15T19:27:29Z_

### Patch Changes

- @sap-ux/project-access@1.19.8

## 0.3.5

_Released: 2024-04-15T16:20:25Z_

### Patch Changes

- Updated dependencies [98496d57]
- Updated dependencies [e3d2e003]
    - @sap-ux/inquirer-common@0.2.4
    - @sap-ux/project-access@1.19.7

## 0.3.4

_Released: 2024-04-04T14:37:58Z_

### Patch Changes

- Updated dependencies [f0e3263a]
    - @sap-ux/project-access@1.19.6

## 0.3.3

_Released: 2024-04-04T13:19:16Z_

### Patch Changes

- @sap-ux/project-access@1.19.5

## 0.3.2

_Released: 2024-03-27T09:13:31Z_

### Patch Changes

- Updated dependencies [87c942e5]
    - @sap-ux/project-access@1.19.4

## 0.3.1

_Released: 2024-03-25T11:18:54Z_

### Patch Changes

- Updated dependencies [89013210]
    - @sap-ux/project-access@1.19.3

## 0.3.0

_Released: 2024-03-22T12:43:23Z_

### Minor Changes

- c17bc130: When passing a default UI5 version its availability will be verified before offering as a choice

### Patch Changes

- Updated dependencies [c17bc130]
    - @sap-ux/inquirer-common@0.2.3

## 0.2.8

_Released: 2024-03-22T08:51:54Z_

### Patch Changes

- 61b46bc8: Security upgrade fixes
- Updated dependencies [61b46bc8]
    - @sap-ux/ui5-info@0.3.3
    - @sap-ux/inquirer-common@0.2.2

## 0.2.7

_Released: 2024-03-21T17:43:52Z_

### Patch Changes

- 9da2dbb8: export extendAdditionalMessages from inquirer common module
- Updated dependencies [9da2dbb8]
    - @sap-ux/inquirer-common@0.2.1

## 0.2.6

_Released: 2024-03-21T16:21:01Z_

### Patch Changes

- @sap-ux/project-access@1.19.2

## 0.2.5

_Released: 2024-03-18T10:40:39Z_

### Patch Changes

- @sap-ux/project-access@1.19.1

## 0.2.4

_Released: 2024-03-13T17:30:13Z_

### Patch Changes

- Updated dependencies [a4f00f7c]
    - @sap-ux/project-access@1.19.0

## 0.2.3

_Released: 2024-03-11T09:22:39Z_

### Patch Changes

- Updated dependencies [e6da2117]
    - @sap-ux/project-access@1.18.0

## 0.2.2

_Released: 2024-03-06T10:34:51Z_

### Patch Changes

- Updated dependencies [c381d32f]
    - @sap-ux/project-access@1.17.6

## 0.2.1

_Released: 2024-03-05T11:26:09Z_

### Patch Changes

- af4c945c: Fix for wrong behaviour when calling prompt with CapCdsInfo

## 0.2.0

### Minor Changes

- 1affcec6: New modules, first release

### Patch Changes

- Updated dependencies [1affcec6]
    - @sap-ux/inquirer-common@0.2.0
    - @sap-ux/project-input-validator@0.2.3
