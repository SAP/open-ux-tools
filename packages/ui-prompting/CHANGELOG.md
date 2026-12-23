# @sap-ux/ui-prompting

## 2.1.2

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 4.0.4 → 4.0.5

## 2.1.1

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 4.0.3 → 4.0.4

## 2.1.0

### Minor Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

## 2.0.3

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 4.0.2 → 4.0.3

## 2.0.2

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 4.0.1 → 4.0.2

## 2.0.1

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 4.0.0 → 4.0.1

## 2.0.0

### Major Changes

#### Release Date

2026-11-20

#### Bug Fixes

- Narrow peerDependencies react/react-dom to >=18 to match @sap-ux/ui-components requirement [[7952e31](https://github.com/SAP/open-ux-tools/commit/7952e3192861a3eb96f2f37e5cb09ed8a0701fd9)]

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.2.1 → 4.0.0

## 1.0.26

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.2.0 → 3.2.1

## 1.0.25

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.1.0 → 3.2.0

## 1.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.21 → 3.1.0

## 1.0.23

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.20 → 3.0.21

## 1.0.22

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.19 → 3.0.20

## 1.0.21

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.18 → 3.0.19

## 1.0.20

### Patch Changes

#### Release Date

2026-10-29

#### Bug Fixes

- Allow consumers to prevent translation callout focus restoration on accept so external file pickers retain focus. [[b824f0e](https://github.com/SAP/open-ux-tools/commit/b824f0e18aa129fd8d15828b25c5762d3234359b)]

## 1.0.19

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.17 → 3.0.18

## 1.0.18

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.16 → 3.0.17

## 1.0.17

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.15 → 3.0.16

## 1.0.16

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.14 → 3.0.15

## 1.0.15

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.13 → 3.0.14

## 1.0.14

### Patch Changes

#### Release Date

2026-08-26

#### Dependency Updates

- Upgrade jest-environment-jsdom to 30.4.1 — aligns with jest 30 runtime to fix "Jest environment has been torn down" test failures [[ef7c4b4](https://github.com/SAP/open-ux-tools/commit/ef7c4b4cce828fff70c10389bd58f6f02179d10d)]

#### Workspace Updates

- @sap-ux/ui-components 3.0.12 → 3.0.13

## 1.0.13

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.11 → 3.0.12

## 1.0.12

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.10 → 3.0.11

## 1.0.11

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.9 → 3.0.10

## 1.0.10

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.8 → 3.0.9

## 1.0.9

### Patch Changes

#### Dependency Updates

- Reformat source files after prettier 3.8.4 → 3.9.5 upgrade [[e07b300](https://github.com/SAP/open-ux-tools/commit/e07b3009552002d60344dbd46fee5b957b054f03)]

#### Workspace Updates

- @sap-ux/ui-components 3.0.7 → 3.0.8

## 1.0.8

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.6 → 3.0.7

## 1.0.7

### Patch Changes

#### Workspace Updates

- @sap-ux/ui-components 3.0.5 → 3.0.6

## 1.0.6

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/ui-components 3.0.4 → 3.0.5

## 1.0.5

### Patch Changes

#### Dependency Updates

- Upgrade patch-level dependencies [[aed328d](https://github.com/SAP/open-ux-tools/commit/aed328da8a5c93e226c58e4d7dc14c7c82756259)]

#### Workspace Updates

- @sap-ux/ui-components 3.0.3 → 3.0.4

## 1.0.4

### Patch Changes

#### Bug Fixes

- Code preview in Storybook examples was hard to read due to background color [[e3b09f8](https://github.com/SAP/open-ux-tools/commit/e3b09f83d9ea244a4d3b107ed4e50615a1c45367)]

## 1.0.3

_Released: 2026-06-10T07:55:58Z_

### Patch Changes

- Updated dependencies [a1235d6]
    - @sap-ux/ui-components@3.0.3

## 1.0.2

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/ui-components@3.0.2

## 1.0.1

_Released: 2026-06-03T10:37:52Z_

### Patch Changes

- Updated dependencies [21cadc3]
    - @sap-ux/ui-components@3.0.1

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
    - @sap-ux/ui-components@3.0.0

## 0.7.5

_Released: 2026-05-29T09:10:40Z_

### Patch Changes

- Updated dependencies [b0a922a]
    - @sap-ux/ui-components@2.2.5

## 0.7.4

_Released: 2026-05-27T08:56:54Z_

### Patch Changes

- Updated dependencies [bc315f0]
    - @sap-ux/ui-components@2.2.4

## 0.7.3

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- Updated dependencies [01b70ca]
- Updated dependencies [a97d926]
    - @sap-ux/ui-components@2.2.3

## 0.7.2

_Released: 2026-05-22T06:20:19Z_

### Patch Changes

- Updated dependencies [882d45b]
    - @sap-ux/ui-components@2.2.2

## 0.7.1

_Released: 2026-05-15T10:52:26Z_

### Patch Changes

- Updated dependencies [742d896]
    - @sap-ux/ui-components@2.2.1

## 0.7.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/ui-components@2.2.0

## 0.6.29

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/ui-components@2.1.16

## 0.6.28

_Released: 2026-05-11T17:25:40Z_

### Patch Changes

- Updated dependencies [189ad98]
    - @sap-ux/ui-components@2.1.15

## 0.6.27

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
    - @sap-ux/ui-components@2.1.14

## 0.6.26

_Released: 2026-05-06T14:01:23Z_

### Patch Changes

- Updated dependencies [7f8a712]
    - @sap-ux/ui-components@2.1.13

## 0.6.25

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/ui-components@2.1.12

## 0.6.24

_Released: 2026-04-22T14:26:13Z_

### Patch Changes

- Updated dependencies [f77f003]
    - @sap-ux/ui-components@2.1.11

## 0.6.23

_Released: 2026-04-14T21:37:37Z_

### Patch Changes

- Updated dependencies [4357b0b]
    - @sap-ux/ui-components@2.1.10

## 0.6.22

_Released: 2026-04-01T10:25:12Z_

### Patch Changes

- Updated dependencies [9357457]
    - @sap-ux/ui-components@2.1.9

## 0.6.21

_Released: 2026-03-31T17:04:36Z_

### Patch Changes

- Updated dependencies [10f83b6]
    - @sap-ux/ui-components@2.1.8

## 0.6.20

_Released: 2026-03-31T10:49:34Z_

### Patch Changes

- Updated dependencies [f101671]
    - @sap-ux/ui-components@2.1.7

## 0.6.19

_Released: 2026-03-31T08:19:05Z_

### Patch Changes

- Updated dependencies [6b622e0]
    - @sap-ux/ui-components@2.1.6

## 0.6.18

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(ui-prompting): upgrade @testing-library/jest-dom 5.17.0 → 6.9.1

    chore(ui-prompting): replace deprecated @storybook/addons 7.6.20 with @storybook/manager-api 8.6.17; align @storybook/react + @storybook/react-webpack5 8.4.2 → 8.6.17

    Note: jest-environment-jsdom kept at 29.7.0 — jsdom 26 (bundled in v30) hangs with enzyme-adapter-react-16

- Updated dependencies [c53a4ba]
    - @sap-ux/ui-components@2.1.5

## 0.6.17

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- Updated dependencies [a41533f]
    - @sap-ux/ui-components@2.1.4

## 0.6.16

_Released: 2026-03-24T09:40:46Z_

### Patch Changes

- Updated dependencies [7f2689f]
    - @sap-ux/ui-components@2.1.3

## 0.6.15

_Released: 2026-03-16T13:36:45Z_

### Patch Changes

- Updated dependencies [addfdee]
    - @sap-ux/ui-components@2.1.2

## 0.6.14

_Released: 2026-03-16T12:21:56Z_

### Patch Changes

- Updated dependencies [59c6ac3]
    - @sap-ux/ui-components@2.1.1

## 0.6.13

_Released: 2026-03-16T09:52:00Z_

### Patch Changes

- Updated dependencies [24bd091]
    - @sap-ux/ui-components@2.1.0

## 0.6.12

_Released: 2026-03-12T15:14:05Z_

### Patch Changes

- Updated dependencies [12b8b2e]
    - @sap-ux/ui-components@2.0.3

## 0.6.11

_Released: 2026-03-05T15:09:36Z_

### Patch Changes

- Updated dependencies [5d458c7]
    - @sap-ux/ui-components@2.0.2

## 0.6.10

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- 14d8ab3: fix(deps): update dependency babel-loader to v10
- Updated dependencies [14d8ab3]
    - @sap-ux/ui-components@2.0.1

## 0.6.9

_Released: 2026-03-04T12:59:11Z_

### Patch Changes

- Updated dependencies [c4839f5]
    - @sap-ux/ui-components@2.0.0

## 0.6.8

_Released: 2026-03-03T11:24:48Z_

### Patch Changes

- 88a1f57: fix(deps): update dependency storybook to v8.6.17 [security]
- Updated dependencies [88a1f57]
    - @sap-ux/ui-components@1.27.10

## 0.6.7

_Released: 2026-02-24T13:51:51Z_

### Patch Changes

- Updated dependencies [4e6c4d5]
    - @sap-ux/ui-components@1.27.9

## 0.6.6

_Released: 2026-02-23T23:44:05Z_

### Patch Changes

- 4d381b7: fix(deps): update dependencies [react]
- Updated dependencies [4d381b7]
    - @sap-ux/ui-components@1.27.8

## 0.6.5

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- cc1c422: fix(deps): update dependency npm-run-all2 to v8
- Updated dependencies [cc1c422]
    - @sap-ux/ui-components@1.27.7

## 0.6.4

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- Updated dependencies [5deb976]
- Updated dependencies [d8a39ce]
    - @sap-ux/ui-components@1.27.6

## 0.6.3

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- Updated dependencies [a22d236]
    - @sap-ux/ui-components@1.27.5

## 0.6.2

_Released: 2026-02-10T21:03:43Z_

### Patch Changes

- 3795bb2: Add Node.js engine requirement (>=20.x)
- Updated dependencies [3795bb2]
    - @sap-ux/ui-components@1.27.4

## 0.6.1

_Released: 2026-02-06T13:45:47Z_

### Patch Changes

- Updated dependencies [b990534]
    - @sap-ux/ui-components@1.27.3

## 0.6.0

_Released: 2026-01-20T12:48:23Z_

### Minor Changes

- 68b0e54: Add hidden, calloutCollisionTransformation and checked support for multi select component

## 0.5.13

_Released: 2026-01-16T11:48:02Z_

### Patch Changes

- Updated dependencies [26dde65]
    - @sap-ux/ui-components@1.27.2

## 0.5.12

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/ui-components@1.27.1

## 0.5.11

_Released: 2025-12-30T13:15:47Z_

### Patch Changes

- Updated dependencies [f9f119d]
    - @sap-ux/ui-components@1.27.0

## 0.5.10

_Released: 2025-12-19T12:55:00Z_

### Patch Changes

- Updated dependencies [87a6696]
    - @sap-ux/ui-components@1.26.19

## 0.5.9

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- Updated dependencies [a9471d0]
    - @sap-ux/ui-components@1.26.18

## 0.5.8

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/ui-components@1.26.17

## 0.5.7

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- Updated dependencies [037a430]
    - @sap-ux/ui-components@1.26.16

## 0.5.6

_Released: 2025-11-11T14:10:21Z_

### Patch Changes

- Updated dependencies [afb4be5]
    - @sap-ux/ui-components@1.26.15

## 0.5.5

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/ui-components@1.26.14

## 0.5.4

_Released: 2025-10-15T14:30:03Z_

### Patch Changes

- 6debb89: support for disabled options in Select choice lists
- Updated dependencies [6debb89]
    - @sap-ux/ui-components@1.26.13

## 0.5.3

_Released: 2025-10-10T08:12:15Z_

### Patch Changes

- Updated dependencies [4c448a7]
    - @sap-ux/ui-components@1.26.12

## 0.5.2

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues

## 0.5.1

_Released: 2025-10-01T14:21:20Z_

### Patch Changes

- Updated dependencies [7f652f3]
    - @sap-ux/ui-components@1.26.11

## 0.5.0

_Released: 2025-09-26T11:12:01Z_

### Minor Changes

- 1276258: Add support for Rich text editor

## 0.4.2

_Released: 2025-08-19T15:08:38Z_

### Patch Changes

- Updated dependencies [904f8e3]
    - @sap-ux/ui-components@1.26.10

## 0.4.1

_Released: 2025-08-19T09:29:58Z_

### Patch Changes

- 2d0380a: Improve answer change handling and dependent question choice requests in Questions component in ui prompting

## 0.4.0

_Released: 2025-08-12T07:55:40Z_

### Minor Changes

- 69cfbe3: add support for checked property in Select choices for default selection

## 0.3.37

_Released: 2025-08-05T13:27:24Z_

### Patch Changes

- e4197e0: Support index-based default values for 'list' type questions. New property 'defaultIndex' for 'list' question.

## 0.3.36

_Released: 2025-08-01T17:01:04Z_

### Patch Changes

- Updated dependencies [e660064]
    - @sap-ux/ui-components@1.26.9

## 0.3.35

_Released: 2025-06-23T14:13:34Z_

### Patch Changes

- Updated dependencies [282f30e]
    - @sap-ux/ui-components@1.26.8

## 0.3.34

_Released: 2025-06-20T07:40:14Z_

### Patch Changes

- Updated dependencies [a4e81fc]
    - @sap-ux/ui-components@1.26.7

## 0.3.33

_Released: 2025-06-13T11:42:58Z_

### Patch Changes

- Updated dependencies [12faf8b]
    - @sap-ux/ui-components@1.26.6

## 0.3.32

_Released: 2025-05-30T12:59:04Z_

### Patch Changes

- Updated dependencies [5b4af69]
    - @sap-ux/ui-components@1.26.5

## 0.3.31

_Released: 2025-05-19T15:23:07Z_

### Patch Changes

- Updated dependencies [739045a]
    - @sap-ux/ui-components@1.26.4

## 0.3.30

_Released: 2025-04-28T05:54:02Z_

### Patch Changes

- Updated dependencies [46c775f]
    - @sap-ux/ui-components@1.26.3

## 0.3.29

_Released: 2025-04-22T16:27:34Z_

### Patch Changes

- Updated dependencies [077eae5]
    - @sap-ux/ui-components@1.26.2

## 0.3.28

_Released: 2025-04-17T14:55:33Z_

### Patch Changes

- Updated dependencies [698b7e3]
    - @sap-ux/ui-components@1.26.1

## 0.3.27

_Released: 2025-03-31T13:28:17Z_

### Patch Changes

- Updated dependencies [e21805c]
    - @sap-ux/ui-components@1.26.0

## 0.3.26

_Released: 2025-03-31T12:27:46Z_

### Patch Changes

- Updated dependencies [1c276ac]
    - @sap-ux/ui-components@1.25.0

## 0.3.25

_Released: 2025-03-14T19:30:43Z_

### Patch Changes

- Updated dependencies [3a01535]
    - @sap-ux/ui-components@1.24.12

## 0.3.24

_Released: 2025-03-12T23:05:41Z_

### Patch Changes

- Updated dependencies [21292ad]
    - @sap-ux/ui-components@1.24.11

## 0.3.23

_Released: 2025-03-12T08:27:36Z_

### Patch Changes

- Updated dependencies [17847f9]
    - @sap-ux/ui-components@1.24.10

## 0.3.22

_Released: 2025-03-06T11:37:39Z_

### Patch Changes

- Updated dependencies [3190a55]
    - @sap-ux/ui-components@1.24.9

## 0.3.21

_Released: 2025-03-05T14:45:32Z_

### Patch Changes

- Updated dependencies [8568e6b]
    - @sap-ux/ui-components@1.24.8

## 0.3.20

_Released: 2025-03-04T09:51:37Z_

### Patch Changes

- Updated dependencies [8b27155]
    - @sap-ux/ui-components@1.24.7

## 0.3.19

_Released: 2025-02-28T12:18:07Z_

### Patch Changes

- Updated dependencies [689f1b8]
    - @sap-ux/ui-components@1.24.6

## 0.3.18

_Released: 2025-02-18T13:23:57Z_

### Patch Changes

- Updated dependencies [b410041]
    - @sap-ux/ui-components@1.24.5

## 0.3.17

_Released: 2025-02-18T11:24:40Z_

### Patch Changes

- Updated dependencies [1215e5b]
    - @sap-ux/ui-components@1.24.4

## 0.3.16

_Released: 2025-02-11T13:17:16Z_

### Patch Changes

- Updated dependencies [ec30d25]
    - @sap-ux/ui-components@1.24.3

## 0.3.15

_Released: 2025-02-06T22:08:41Z_

### Patch Changes

- 59453ba: fix(security): security findings from github

## 0.3.14

_Released: 2025-01-27T11:41:12Z_

### Patch Changes

- Updated dependencies [dd34d62]
    - @sap-ux/ui-components@1.24.2

## 0.3.13

_Released: 2025-01-14T15:34:10Z_

### Patch Changes

- Updated dependencies [7b5e3b9]
    - @sap-ux/ui-components@1.24.1

## 0.3.12

_Released: 2025-01-09T16:10:30Z_

### Patch Changes

- Updated dependencies [f48bfa0]
    - @sap-ux/ui-components@1.24.0

## 0.3.11

_Released: 2024-12-20T09:13:58Z_

### Patch Changes

- Updated dependencies [c570683]
    - @sap-ux/ui-components@1.23.0

## 0.3.10

_Released: 2024-12-19T10:24:13Z_

### Patch Changes

- Updated dependencies [81a5351]
    - @sap-ux/ui-components@1.22.3

## 0.3.9

_Released: 2024-12-17T17:15:28Z_

### Patch Changes

- Updated dependencies [318477a]
    - @sap-ux/ui-components@1.22.2

## 0.3.8

_Released: 2024-12-17T08:02:28Z_

### Patch Changes

- Updated dependencies [0fd924b]
    - @sap-ux/ui-components@1.22.1

## 0.3.7

_Released: 2024-12-16T14:46:46Z_

### Patch Changes

- Updated dependencies [0f9d186]
    - @sap-ux/ui-components@1.22.0

## 0.3.6

_Released: 2024-12-10T13:07:23Z_

### Patch Changes

- Updated dependencies [d167a73]
    - @sap-ux/ui-components@1.21.4

## 0.3.5

_Released: 2024-12-02T12:10:17Z_

### Patch Changes

- Updated dependencies [bb0531d]
    - @sap-ux/ui-components@1.21.3

## 0.3.4

_Released: 2024-11-19T15:25:45Z_

### Patch Changes

- 2a72ad2: chore - Fix audit issues
- Updated dependencies [2a72ad2]
    - @sap-ux/ui-components@1.21.2

## 0.3.3

_Released: 2024-11-15T09:46:36Z_

### Patch Changes

- Updated dependencies [32191dd]
    - @sap-ux/ui-components@1.21.1

## 0.3.2

_Released: 2024-11-11T09:33:19Z_

### Patch Changes

- Updated dependencies [25b90b5]
    - @sap-ux/ui-components@1.21.0

## 0.3.1

_Released: 2024-11-11T08:02:21Z_

### Patch Changes

- Updated dependencies [1c8b59f]
    - @sap-ux/ui-components@1.20.4

## 0.3.0

_Released: 2024-11-06T09:55:42Z_

### Minor Changes

- a52de73: Enhance the translation input to allow passing i18n annotation information.

## 0.2.13

_Released: 2024-10-29T12:32:46Z_

### Patch Changes

- Updated dependencies [e9e1e4d]
    - @sap-ux/ui-components@1.20.3

## 0.2.12

_Released: 2024-10-28T20:28:02Z_

### Patch Changes

- Updated dependencies [9d06579]
    - @sap-ux/ui-components@1.20.2

## 0.2.11

_Released: 2024-10-25T05:28:32Z_

### Patch Changes

- Updated dependencies [f7c606c]
    - @sap-ux/ui-components@1.20.1

## 0.2.10

_Released: 2024-10-23T17:57:31Z_

### Patch Changes

- Updated dependencies [ae2a993]
    - @sap-ux/ui-components@1.20.0

## 0.2.9

_Released: 2024-10-18T13:47:38Z_

### Patch Changes

- Updated dependencies [ea18bcb]
    - @sap-ux/ui-components@1.19.0

## 0.2.8

_Released: 2024-10-15T21:45:56Z_

### Patch Changes

- Updated dependencies [b403459]
    - @sap-ux/ui-components@1.18.11

## 0.2.7

_Released: 2024-10-15T16:25:45Z_

### Patch Changes

- Updated dependencies [9e9daa4]
    - @sap-ux/ui-components@1.18.10

## 0.2.6

_Released: 2024-10-11T10:01:35Z_

### Patch Changes

- Updated dependencies [4c6f92c]
    - @sap-ux/ui-components@1.18.9

## 0.2.5

_Released: 2024-10-10T17:50:56Z_

### Patch Changes

- Updated dependencies [b669796]
    - @sap-ux/ui-components@1.18.8

## 0.2.4

_Released: 2024-10-10T05:24:04Z_

### Patch Changes

- Updated dependencies [e65bb7f]
    - @sap-ux/ui-components@1.18.7

## 0.2.3

_Released: 2024-10-07T19:10:12Z_

### Patch Changes

- 0b8a374: Do not show the translation input if the translation props are not provided (i.e., no I18N bundle and no translation event handler).

## 0.2.2

_Released: 2024-10-07T09:17:53Z_

### Patch Changes

- Updated dependencies [64aacf2]
    - @sap-ux/ui-components@1.18.6

## 0.2.1

_Released: 2024-10-04T15:21:13Z_

### Patch Changes

- 93f8a83: chore - upgrade typescript 5.6.2
- Updated dependencies [93f8a83]
    - @sap-ux/ui-components@1.18.5

## 0.2.0

_Released: 2024-09-27T11:06:11Z_

### Minor Changes

- 05b554d: Support translation input

## 0.1.14

_Released: 2024-09-23T13:16:17Z_

### Patch Changes

- Updated dependencies [195d758]
    - @sap-ux/ui-components@1.18.4

## 0.1.13

_Released: 2024-09-20T13:10:30Z_

### Patch Changes

- Updated dependencies [89ec1c3]
    - @sap-ux/ui-components@1.18.3

## 0.1.12

_Released: 2024-09-20T07:56:40Z_

### Patch Changes

- Updated dependencies [1fdac94]
    - @sap-ux/ui-components@1.18.2

## 0.1.11

_Released: 2024-09-19T18:22:44Z_

### Patch Changes

- Updated dependencies [15c57bc]
    - @sap-ux/ui-components@1.18.1

## 0.1.10

_Released: 2024-09-18T17:27:54Z_

### Patch Changes

- 3174ebc: - List/dropdown question - automatically select the option when only one item is available in a dropdown list.
    - Updated README.md to remove the mention of `ui-components`.

## 0.1.9

_Released: 2024-09-11T11:29:10Z_

### Patch Changes

- Updated dependencies [a492b41]
    - @sap-ux/ui-components@1.18.0

## 0.1.8

_Released: 2024-08-30T10:03:37Z_

### Patch Changes

- Updated dependencies [ea0674c]
    - @sap-ux/ui-components@1.17.9

## 0.1.7

_Released: 2024-08-29T16:31:35Z_

### Patch Changes

- Updated dependencies [b124873]
    - @sap-ux/ui-components@1.17.8

## 0.1.6

_Released: 2024-08-29T09:14:28Z_

### Patch Changes

- Updated dependencies [73f905f]
    - @sap-ux/ui-components@1.17.7

## 0.1.5

_Released: 2024-08-23T17:49:39Z_

### Patch Changes

- Updated dependencies [7710aa5]
    - @sap-ux/ui-components@1.17.6

## 0.1.4

_Released: 2024-08-20T14:24:47Z_

### Patch Changes

- Updated dependencies [128a3dc]
    - @sap-ux/ui-components@1.17.5

## 0.1.3

_Released: 2024-08-20T13:58:47Z_

### Patch Changes

- 3de01ca: Remove left margin from prompt group element when in multi-column view

## 0.1.2

_Released: 2024-08-20T07:11:53Z_

### Patch Changes

- Updated dependencies [ee7aeb8]
    - @sap-ux/ui-components@1.17.4

## 0.1.1

_Released: 2024-08-07T08:31:04Z_

### Patch Changes

- Updated dependencies [0084205]
    - @sap-ux/ui-components@1.17.3

## 0.1.0

_Released: 2024-08-01T18:27:11Z_

### Minor Changes

- 88c8bf6: feat: add ui-prompting api package

### Patch Changes

- Updated dependencies [88c8bf6]
    - @sap-ux/ui-components@1.17.2
