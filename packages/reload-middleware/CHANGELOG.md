# @sap-ux/reload-middleware

## 1.0.12

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10

## 1.0.11

### Patch Changes

#### Dependency Updates

- Upgrade axios 1.20.0 → 1.21.1 [[95b4f5a](https://github.com/SAP/open-ux-tools/commit/95b4f5aa4feea8210150d1144693ee36d2f289e3)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.8 → 2.0.9

## 1.0.10

### Patch Changes

#### Bug Fixes

- Remove now-unnecessary eslint-disable comments for sonarjs/no-implicit-dependencies rule after eslint-plugin-sonarjs upgrade [[8fba055](https://github.com/SAP/open-ux-tools/commit/8fba0553289b4a033674c5181e9da8cad11bbe9d)]

## 1.0.9

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8

## 1.0.8

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.6 → 2.0.7

## 1.0.7

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.5 → 2.0.6

## 1.0.6

### Patch Changes

#### Workspace Updates

- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/btp-utils 2.0.5 → 2.0.5

## 1.0.5

### Patch Changes

#### Dependency Updates

- upgrade axios dependency [[526d59b](https://github.com/SAP/open-ux-tools/commit/526d59b558a653635ab44ab10dbfedccb3c0dc43)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.4 → 2.0.5

## 1.0.4

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/logger 1.0.1 → 1.0.2

## 1.0.3

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.2 → 2.0.3

## 1.0.2

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2

## 1.0.1

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/logger@1.0.1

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
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/logger@1.0.0

## 0.4.1

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- Updated dependencies [01b70ca]
    - @sap-ux/btp-utils@1.2.1

## 0.4.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/logger@0.9.0

## 0.3.27

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/logger@0.8.6

## 0.3.26

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
    - @sap-ux/btp-utils@1.1.15

## 0.3.25

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14

## 0.3.24

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/btp-utils@1.1.13

## 0.3.23

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
    - @sap-ux/logger@0.8.5
    - @sap-ux/btp-utils@1.1.12

## 0.3.22

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- Updated dependencies [c53a4ba]
    - @sap-ux/logger@0.8.4
    - @sap-ux/btp-utils@1.1.12

## 0.3.21

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12

## 0.3.20

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/logger@0.8.3

## 0.3.19

_Released: 2026-03-25T14:41:35Z_

### Patch Changes

- 1cb2748: fix: Trigger manifest sync on appdescr_ui5_setFlexExtensionPointEnabled change

## 0.3.18

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- Updated dependencies [5d452e5]
    - @sap-ux/btp-utils@1.1.10

## 0.3.17

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- Updated dependencies [45d4797]
    - @sap-ux/logger@0.8.2
    - @sap-ux/btp-utils@1.1.9

## 0.3.16

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- c043712: fix(deps): update dependency supertest to v7.2.2

## 0.3.15

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- 97735d2: fix(deps): update dependency portfinder to v1.0.38

## 0.3.14

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9

## 0.3.13

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- 2fc459c: Upgrade axios
- Updated dependencies [2fc459c]
    - @sap-ux/btp-utils@1.1.8

## 0.3.12

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- Updated dependencies [9f11dd2]
    - @sap-ux/btp-utils@1.1.7

## 0.3.11

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/logger@0.8.1
    - @sap-ux/btp-utils@1.1.6

## 0.3.10

_Released: 2026-01-14T13:30:42Z_

### Patch Changes

- ce4b29c: Upgrade qs/body-parser/express

## 0.3.9

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0
    - @sap-ux/btp-utils@1.1.6

## 0.3.8

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- Updated dependencies [a9471d0]
    - @sap-ux/logger@0.7.3
    - @sap-ux/btp-utils@1.1.6

## 0.3.7

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/logger@0.7.2

## 0.3.6

_Released: 2025-12-02T08:59:04Z_

### Patch Changes

- 67e2b43: add 'express' as peerDependency

## 0.3.5

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/logger@0.7.1

## 0.3.4

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/btp-utils@1.1.4

## 0.3.3

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3

## 0.3.2

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- 9872384: Upgrade axios module
- Updated dependencies [9872384]
    - @sap-ux/btp-utils@1.1.2

## 0.3.1

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- 4cfebaf: Update axios module
- Updated dependencies [4cfebaf]
    - @sap-ux/btp-utils@1.1.1

## 0.3.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/logger@0.7.0

## 0.2.21

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3

## 0.2.20

_Released: 2025-03-31T11:57:23Z_

### Patch Changes

- 59ab22b: feat: Add Subpage CPE quick action added for ADP projects with OData V4.

## 0.2.19

_Released: 2025-03-14T14:57:28Z_

### Patch Changes

- b012c01: feat: Added new CPE Quick Action to create application subpages in V2 ADP projects

## 0.2.18

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- 011c8c5: fix(deps): update dependency axios to v1.8.2 [security]
- Updated dependencies [011c8c5]
    - @sap-ux/btp-utils@1.0.2

## 0.2.17

_Released: 2025-02-06T22:08:41Z_

### Patch Changes

- 59453ba: fix(security): security findings from github

## 0.2.16

_Released: 2025-02-05T14:44:29Z_

### Patch Changes

- Updated dependencies [65f15d9]
    - @sap-ux/btp-utils@1.0.1

## 0.2.15

_Released: 2025-02-04T14:25:43Z_

### Patch Changes

- Updated dependencies [9980073]
    - @sap-ux/btp-utils@1.0.0

## 0.2.14

_Released: 2025-01-29T13:31:31Z_

### Patch Changes

- Updated dependencies [df2d965]
    - @sap-ux/btp-utils@0.18.0

## 0.2.13

_Released: 2025-01-14T08:43:30Z_

### Patch Changes

- 1358041: fix: Manifest change for enabling semantic date range has no effect on running app with UI5 latest snapshot (=>1.132)

## 0.2.12

_Released: 2025-01-08T18:32:10Z_

### Patch Changes

- 261cf6e: Detect annotation changes in CPE.

## 0.2.11

_Released: 2024-12-17T13:32:02Z_

### Patch Changes

- Updated dependencies [cb54b44]
    - @sap-ux/btp-utils@0.17.2

## 0.2.10

_Released: 2024-12-04T12:27:41Z_

### Patch Changes

- Updated dependencies [2359524]
    - @sap-ux/btp-utils@0.17.1

## 0.2.9

_Released: 2024-11-25T12:18:22Z_

### Patch Changes

- 09a58bb: chore: upgrade vocabularies-types + pnpm updates

## 0.2.8

_Released: 2024-11-19T15:25:45Z_

### Patch Changes

- 2a72ad2: chore - Fix audit issues

## 0.2.7

_Released: 2024-11-18T22:28:16Z_

### Patch Changes

- Updated dependencies [a62ff25]
    - @sap-ux/btp-utils@0.17.0

## 0.2.6

_Released: 2024-11-15T09:46:36Z_

### Patch Changes

- f2d3335: Expose `watchManifestChanges` function.

## 0.2.5

_Released: 2024-11-11T17:55:13Z_

### Patch Changes

- Updated dependencies [3734fe8]
    - @sap-ux/btp-utils@0.16.0

## 0.2.4

_Released: 2024-11-07T16:57:18Z_

### Patch Changes

- 0671c95: support semantic date range quick action for v2/v4

## 0.2.3

_Released: 2024-09-19T21:55:12Z_

### Patch Changes

- 00e1835: Fixed manifest changes not visible in preview after reload

## 0.2.2

_Released: 2024-08-23T10:57:41Z_

### Patch Changes

- Updated dependencies [d3dafeb]
    - @sap-ux/btp-utils@0.15.2

## 0.2.1

_Released: 2024-08-19T09:48:14Z_

### Patch Changes

- 9c8dc5c: fix: update `axios` to `1.7.4`
- Updated dependencies [9c8dc5c]
    - @sap-ux/btp-utils@0.15.1

## 0.2.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/btp-utils@0.15.0
    - @sap-ux/logger@0.6.0

## 0.1.5

_Released: 2024-05-06T12:14:11Z_

### Patch Changes

- 9a32e102: fix preview reload on SBAS, by exposing livereload server port over url
- Updated dependencies [9a32e102]
    - @sap-ux/btp-utils@0.14.4

## 0.1.4

_Released: 2024-04-16T06:40:59Z_

### Patch Changes

- 6291bc37: chore - update dependencies to fix audit warnings

## 0.1.3

_Released: 2024-03-27T13:20:35Z_

### Patch Changes

- 057f7461: The appdescr_variant file extension added to the default set of watched files

## 0.1.2

_Released: 2024-03-22T08:51:54Z_

### Patch Changes

- 61b46bc8: Security upgrade fixes

## 0.1.1

_Released: 2024-03-07T11:12:04Z_

### Patch Changes

- 6e8fe634: Expose the livereload port as env variable

## 0.1.0

### Minor Changes

- 6c5dba8e: Add reload-middleware
