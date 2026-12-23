# @sap-ux/store

## 2.0.11

### Patch Changes

#### Bug Fixes

- HybridStore no longer returns stale keychain credentials for entities with hasSensitiveData false [[b0dd262](https://github.com/SAP/open-ux-tools/commit/b0dd2621e48b25fc1adaf54b4396ba9ea7e7ed04)]

## 2.0.10

### Patch Changes

#### Bug Fixes

- getBackendSystemType returns OnPrem for reentrance ticket systems with explicit OnPrem systemType [[5188269](https://github.com/SAP/open-ux-tools/commit/5188269e97c22a9b864a6f36de5b8d20a0ff7de7)]

## 2.0.9

### Patch Changes

#### Dependency Updates

- Upgrade dotenv 18.0.8→18.0.10, semver 7.8.5→7.8.6, sanitize-html 2.18.1→2.18.2, sanitize-filename 1.6.4→1.6.5, xml-formatter 3.7.0→3.7.1, fast-xml-validator 1.4.2→1.4.4, applicationinsights 3.17.0→3.17.1, @ui5/fs 4.0.6→4.0.7, @zowe/secrets-for-zowe-sdk 8.35.3→8.39.1, xpath 0.0.36→0.1.0 [[df4b038](https://github.com/SAP/open-ux-tools/commit/df4b038c7178d0e373aef0a7036b294c465eae8d)]

## 2.0.8

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

## 2.0.7

### Patch Changes

#### Release Date

2026-08-26

#### Dependency Updates

- Upgrade @zowe/secrets-for-zowe-sdk 8.32.0 → 8.35.3 [[3af3daf](https://github.com/SAP/open-ux-tools/commit/3af3dafef0833d88bc2cf77de1ad1a4d69f8fa36)]

## 2.0.6

### Patch Changes

#### Features

- Add interactive prompting and connection checking for system management commands

    - Added interactive prompts for `add system`, `update system`, and `remove system` commands when flags are not provided
    - Added connection verification for `add system` and `update system` before saving (with `--skip-check` flag to bypass)
    - Added confirmation prompt for `remove system` (with `--force` flag to bypass)
    - All commands now support both flag-based and fully interactive modes
    - Use centralized `isSystemNameInUse` from @sap-ux/store for global system name uniqueness validation
      BUMP: Rebuild bundle with updated @sap-ux/store [[85fde11](https://github.com/SAP/open-ux-tools/commit/85fde118d01675c9b5d68e612e7bb5ef46aacf91)]

## 2.0.5

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

## 2.0.4

### Patch Changes

#### Workspace Updates

- @sap-ux/logger 1.0.2 → 1.0.3

## 2.0.3

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/logger 1.0.1 → 1.0.2

## 2.0.2

### Patch Changes

#### Dependency Updates

- Upgrade patch-level dependencies [[aed328d](https://github.com/SAP/open-ux-tools/commit/aed328da8a5c93e226c58e4d7dc14c7c82756259)]

## 2.0.1

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/logger@1.0.1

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
    - @sap-ux/logger@1.0.0

## 1.6.1

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- c12420a: correction for log levels

## 1.6.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/logger@0.9.0

## 1.5.14

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/logger@0.8.6

## 1.5.13

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
    - @sap-ux/logger@0.8.5

## 1.5.12

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(store): upgrade shared devDependencies (jest 30, i18next 25)
- Updated dependencies [c53a4ba]
    - @sap-ux/logger@0.8.4

## 1.5.11

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(store): upgrade runtime dependencies (i18next 25.8.20, reflect-metadata 0.2.2)
- Updated dependencies [a41533f]
    - @sap-ux/logger@0.8.3

## 1.5.10

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18

## 1.5.9

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- Updated dependencies [45d4797]
    - @sap-ux/logger@0.8.2

## 1.5.8

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice

## 1.5.7

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12

## 1.5.6

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- 9f94937: support adding full service urls as a new connection type

## 1.5.5

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- 38e215e: chore(deps): update dependency @zowe/secrets-for-zowe-sdk to v8.29.4

## 1.5.4

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- 83e3b70: check for presence of legacy systems.json file

## 1.5.3

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/logger@0.8.1

## 1.5.2

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- be6ea11: fix(deps): update dependency i18next to v25.8.0

## 1.5.1

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- 32f8644: add support for filtering on system info property

## 1.5.0

_Released: 2026-01-16T12:32:24Z_

### Minor Changes

- c9fd939: update backend systems with system info from adt api

## 1.4.2

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0

## 1.4.1

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/logger@0.7.3

## 1.4.0

_Released: 2025-12-16T11:43:52Z_

### Minor Changes

- ba58398: adds mandatory props to backend systems and migrates existing

## 1.3.5

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/logger@0.7.2

## 1.3.4

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues

## 1.3.3

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/logger@0.7.1

## 1.3.2

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- cc65eec: adds new vscode sap systems extension

## 1.3.1

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- ae8dbc6: correction for merging systems added to legacy path

## 1.3.0

_Released: 2025-10-29T11:04:17Z_

### Minor Changes

- 36b0f19: migrate backend system file from .fioritools to .saptools

## 1.2.1

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- f8c596d: Reverts removal of @sensitiveData for service keys property of backend systems

## 1.2.0

_Released: 2025-10-14T13:22:30Z_

### Minor Changes

- bacaf93: Connections to Abap cloud will always use re-entrance tickets instead of UAA/OAuth2

## 1.1.5

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues

## 1.1.4

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- 77c1459: fix for returning systems after recovery

## 1.1.3

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- c6a0062: improve backend system recovery when file read fails

## 1.1.2

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0

## 1.1.1

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- 77b3b22: update fiori gen to fetch credentials only upon system selection

## 1.1.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/logger@0.7.0

## 1.0.0

_Released: 2024-12-10T16:04:29Z_

### Major Changes

- 3ebd767: Replace keytar with @zowe/secrets-for-zowe-sdk

## 0.9.3

_Released: 2024-11-01T22:26:57Z_

### Patch Changes

- ff75382: No error message for systems with denied keychain access

## 0.9.2

_Released: 2024-10-04T15:21:13Z_

### Patch Changes

- 93f8a83: chore - upgrade typescript 5.6.2

## 0.9.1

_Released: 2024-08-16T14:27:07Z_

### Patch Changes

- 08b788c: export getFioriToolsDirectory, FioriToolsSettings

## 0.9.0

_Released: 2024-08-14T12:04:43Z_

### Minor Changes

- e7a6c68: Load keytar from application modeler extension

## 0.8.0

_Released: 2024-08-14T08:37:46Z_

### Minor Changes

- dced368: Load keytar from application modeler extension

## 0.7.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/logger@0.6.0

## 0.6.0

_Released: 2024-06-19T15:33:01Z_

### Minor Changes

- d02be637: Replaces AuthenticationType with const and string literal type

## 0.5.0

_Released: 2024-03-06T14:41:52Z_

### Minor Changes

- e443e534: Allow to disable access to secure storage via environment variable FIORI_TOOLS_DISABLE_SECURE_STORE

## 0.4.3

_Released: 2024-02-27T22:07:50Z_

### Patch Changes

- c15435b6: fix: remove engines pnpm from package.json
- Updated dependencies [c15435b6]
    - @sap-ux/logger@0.5.1

## 0.4.2

_Released: 2024-02-08T13:37:06Z_

### Patch Changes

- Updated dependencies [2e0b1a6d]
    - @sap-ux/logger@0.5.0

## 0.4.1

_Released: 2024-02-07T11:10:48Z_

### Patch Changes

- eb0b7b37: Chore - TypeScript 5 upgrade

## 0.4.0

_Released: 2023-10-19T12:06:19Z_

### Minor Changes

- 1aa0fc43: Drop NodeJS 16 support, current supported versions NodeJS 18 and 20.

### Patch Changes

- Updated dependencies [1aa0fc43]
    - @sap-ux/logger@0.4.0

## 0.3.16

_Released: 2023-10-18T13:59:49Z_

### Patch Changes

- cbcad88d: fix(deps): update dependencies [i18next]

## 0.3.15

_Released: 2023-10-17T08:28:48Z_

### Patch Changes

- 4052822f: Corrected license reference in package.json (no license change)
- Updated dependencies [4052822f]
    - @sap-ux/logger@0.3.9

## 0.3.14

_Released: 2023-09-20T13:13:51Z_

### Patch Changes

- 63c698a8: chore - fix publishing of modules missed in failed release build
- Updated dependencies [63c698a8]
    - @sap-ux/logger@0.3.8

## 0.3.13

_Released: 2023-09-19T15:06:34Z_

### Patch Changes

- 0dbad1b8: chore(deps): update dependency typescript to v4.9.5

## 0.3.12

_Released: 2023-06-27T14:58:54Z_

### Patch Changes

- 4ba13898: Chore - update devDeps, fix lint issues, adjust rimraf.
- Updated dependencies [4ba13898]
    - @sap-ux/logger@0.3.7

## 0.3.11

_Released: 2023-06-12T06:59:29Z_

### Patch Changes

- 25911701: Fix for 'promises must be awaited' sonar issues
- Updated dependencies [25911701]
    - @sap-ux/logger@0.3.6

## 0.3.10

_Released: 2023-02-23T13:56:23Z_

### Patch Changes

- d350038: chore - TypeScript 4.9.4 upgrade
- Updated dependencies [d350038]
    - @sap-ux/logger@0.3.5

## 0.3.9

_Released: 2023-02-10T14:09:06Z_

### Patch Changes

- ed04f6f: chore(open-ux-tools) Upgrade Dev Dependencies and fix Audit issues
- Updated dependencies [ed04f6f]
    - @sap-ux/logger@0.3.4

## 0.3.8

_Released: 2022-12-16T11:48:52Z_

### Patch Changes

- Updated dependencies [c6f4c8c]
    - @sap-ux/logger@0.3.3

## 0.3.7

_Released: 2022-12-05T07:50:58Z_

### Patch Changes

- 070d8dc: Upgrade Decode URI Component to fix potential Denial of Service vulnerability
- Updated dependencies [070d8dc]
    - @sap-ux/logger@0.3.2

## 0.3.6

_Released: 2022-10-25T02:04:00Z_

### Patch Changes

- 0439760: Upgrade to keytar@7.9.0

## 0.3.5

_Released: 2022-10-11T14:06:32Z_

### Patch Changes

- 5b487ef: chore - Apply linting to test folders and linting fixes
- Updated dependencies [5b487ef]
    - @sap-ux/logger@0.3.1

## 0.3.4

_Released: 2022-09-20T11:29:57Z_

### Patch Changes

- dd98509: New module @sap-ux/ui-components. Remove unused dependencies from @sap-ux/store.

## 0.3.3

_Released: 2022-08-26T23:41:09Z_

### Patch Changes

- Updated dependencies [bc4cb3a]
    - @sap-ux/logger@0.3.0

## 0.3.2

_Released: 2022-07-21T14:10:31Z_

### Patch Changes

- 09c6eb5: chore(open-ux-tools) update .npmrc and devDependencies
- Updated dependencies [09c6eb5]
    - @sap-ux/logger@0.2.2

## 0.3.1

_Released: 2022-07-04T13:03:56Z_

### Patch Changes

- cc1c406: chore(open-ux-tools) ignore source map files when publishing to npm
- Updated dependencies [cc1c406]
    - @sap-ux/logger@0.2.1

## 0.3.0

_Released: 2022-06-24T14:55:09Z_

### Minor Changes

- ebc59b4: Added support for migrating api-hub settings from old to new format.

## 0.2.0

_Released: 2022-06-13T09:53:27Z_

### Minor Changes

- 6f51973: chore(open-ux-tools) Remove node 12 from the list of supported engines for all modules

### Patch Changes

- Updated dependencies [6f51973]
    - @sap-ux/logger@0.2.0

## 0.1.5

_Released: 2022-05-19T14:38:34Z_

### Patch Changes

- c70fd4d: chore(open-ux-tools) pnpm 7 and node 18 support.
- Updated dependencies [c70fd4d]
    - @sap-ux/logger@0.1.6

## 0.1.4

_Released: 2022-05-18T15:24:28Z_

### Patch Changes

- 9f84d52: Intrdocded new backend-proxy-middleware.

## 0.1.3

_Released: 2022-03-29T13:57:37Z_

### Patch Changes

- c18fc5c: chore(open-ux-tools) update devDependencies and change dependabot config
- Updated dependencies [a34d058]
- Updated dependencies [c18fc5c]
    - @sap-ux/logger@0.1.5

## 0.1.2

_Released: 2022-03-24T07:10:57Z_

### Patch Changes

- 0837ac1: Add missing information to package.json and enforced use of higher version of minimist
- Updated dependencies [0837ac1]
    - @sap-ux/logger@0.1.4

## 0.1.1

_Released: 2022-03-22T19:34:16Z_

### Patch Changes

- 7107fbc: chore - use import type in TS code.
- Updated dependencies [7107fbc]
    - @sap-ux/logger@0.1.3

## 0.1.0

_Released: 2022-03-07T19:54:59Z_

### Minor Changes

- 51daada: tbi: add central telemetry settings api to be managed by store

## 0.0.3

_Released: 2022-02-03T20:45:25Z_

### Patch Changes

- 5aff853: fix(security): upgrade keytar module version

## 0.0.2

### Patch Changes

- 6da5408: Add store module
