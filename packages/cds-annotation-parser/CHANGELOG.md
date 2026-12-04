# @sap-ux/cds-annotation-parser

## 1.1.4

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.5 → 1.0.6
- @sap-ux/odata-annotation-core 1.0.5 → 1.0.6
- @sap-ux/odata-entity-model 1.0.1 → 1.0.1
- @sap-ux/odata-vocabularies 1.1.5 → 1.1.6

## 1.1.3

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.1.4 → 1.1.5

## 1.1.2

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.4 → 1.0.5
- @sap-ux/odata-annotation-core 1.0.4 → 1.0.5
- @sap-ux/odata-entity-model 1.0.1 → 1.0.1
- @sap-ux/odata-vocabularies 1.1.3 → 1.1.4

## 1.1.1

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.3 → 1.0.4
- @sap-ux/odata-annotation-core 1.0.3 → 1.0.4
- @sap-ux/odata-entity-model 1.0.1 → 1.0.1
- @sap-ux/odata-vocabularies 1.1.2 → 1.1.3

## 1.1.0

### Minor Changes

#### Bug Fixes

- Migration to a new AST format of the CDS flattened annotations [[1466bf7](https://github.com/SAP/open-ux-tools/commit/1466bf721e0abc05a513d4389d7ffea6c43b9ce5)]

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.2 → 1.0.3
- @sap-ux/odata-annotation-core 1.0.2 → 1.0.3
- @sap-ux/odata-entity-model 1.0.1 → 1.0.1
- @sap-ux/odata-vocabularies 1.1.1 → 1.1.2

## 1.0.7

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.1 → 1.0.2
- @sap-ux/odata-annotation-core 1.0.1 → 1.0.2
- @sap-ux/odata-entity-model 1.0.1 → 1.0.1
- @sap-ux/odata-vocabularies 1.1.0 → 1.1.1

## 1.0.6

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.0.5 → 1.1.0

## 1.0.5

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.0.4 → 1.0.5

## 1.0.4

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.0.3 → 1.0.4

## 1.0.3

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.0.2 → 1.0.3

## 1.0.2

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.0.1 → 1.0.2

## 1.0.1

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/odata-annotation-core@1.0.1
    - @sap-ux/text-document-utils@1.0.1
    - @sap-ux/odata-entity-model@1.0.1
    - @sap-ux/odata-vocabularies@1.0.1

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
    - @sap-ux/odata-annotation-core@1.0.0
    - @sap-ux/text-document-utils@1.0.0
    - @sap-ux/odata-entity-model@1.0.0
    - @sap-ux/odata-vocabularies@1.0.0

## 0.3.1

_Released: 2026-05-20T13:39:22Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.3.1
- @sap-ux/odata-entity-model@0.4.0
- @sap-ux/odata-vocabularies@0.5.1

## 0.3.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/odata-annotation-core@0.3.0
    - @sap-ux/odata-entity-model@0.4.0
    - @sap-ux/odata-vocabularies@0.5.0
    - @sap-ux/text-document-utils@0.4.0

## 0.2.37

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/odata-annotation-core@0.2.19
    - @sap-ux/odata-entity-model@0.3.8
    - @sap-ux/odata-vocabularies@0.4.32
    - @sap-ux/text-document-utils@0.3.5

## 0.2.36

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/text-document-utils@0.3.4
    - @sap-ux/odata-annotation-core@0.2.18
    - @sap-ux/odata-entity-model@0.3.7
    - @sap-ux/odata-vocabularies@0.4.31

## 0.2.35

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- Updated dependencies [c53a4ba]
    - @sap-ux/odata-vocabularies@0.4.30

## 0.2.34

_Released: 2026-03-16T17:06:45Z_

### Patch Changes

- Updated dependencies [dfa433e]
    - @sap-ux/odata-entity-model@0.3.7
    - @sap-ux/odata-annotation-core@0.2.17
    - @sap-ux/odata-vocabularies@0.4.29

## 0.2.33

_Released: 2026-03-11T16:49:00Z_

### Patch Changes

- Updated dependencies [79e69b9]
    - @sap-ux/odata-vocabularies@0.4.28

## 0.2.32

_Released: 2026-03-04T09:03:38Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.16
- @sap-ux/odata-entity-model@0.3.6
- @sap-ux/odata-vocabularies@0.4.27

## 0.2.31

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- cc1c422: fix(deps): update dependency npm-run-all2 to v8
- Updated dependencies [cc1c422]
    - @sap-ux/odata-annotation-core@0.2.15
    - @sap-ux/odata-entity-model@0.3.6
    - @sap-ux/odata-vocabularies@0.4.26

## 0.2.30

_Released: 2026-02-17T01:38:30Z_

### Patch Changes

- Updated dependencies [1fa3bb7]
    - @sap-ux/odata-vocabularies@0.4.25

## 0.2.29

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/odata-vocabularies@0.4.24

## 0.2.28

_Released: 2026-02-10T21:03:43Z_

### Patch Changes

- 3795bb2: Add Node.js engine requirement (>=20.x)
- Updated dependencies [3795bb2]
    - @sap-ux/odata-annotation-core@0.2.14
    - @sap-ux/odata-entity-model@0.3.5
    - @sap-ux/odata-vocabularies@0.4.23

## 0.2.27

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.13
- @sap-ux/odata-entity-model@0.3.4
- @sap-ux/odata-vocabularies@0.4.22

## 0.2.26

_Released: 2026-01-12T09:10:27Z_

### Patch Changes

- Updated dependencies [d667a5e]
    - @sap-ux/odata-entity-model@0.3.4
    - @sap-ux/odata-annotation-core@0.2.12

## 0.2.25

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- e111d0d: fix sonar issues
- Updated dependencies [e111d0d]
    - @sap-ux/odata-annotation-core@0.2.12

## 0.2.24

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- Updated dependencies [a9471d0]
    - @sap-ux/odata-vocabularies@0.4.21

## 0.2.23

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/odata-annotation-core@0.2.11
    - @sap-ux/text-document-utils@0.3.3
    - @sap-ux/odata-entity-model@0.3.3
    - @sap-ux/odata-vocabularies@0.4.20

## 0.2.22

_Released: 2025-12-04T09:20:42Z_

### Patch Changes

- Updated dependencies [76742fa]
    - @sap-ux/odata-vocabularies@0.4.19

## 0.2.21

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/odata-annotation-core@0.2.10
    - @sap-ux/text-document-utils@0.3.2
    - @sap-ux/odata-entity-model@0.3.2
    - @sap-ux/odata-vocabularies@0.4.18

## 0.2.20

_Released: 2025-10-15T11:57:34Z_

### Patch Changes

- Updated dependencies [ccb5285]
    - @sap-ux/odata-vocabularies@0.4.17

## 0.2.19

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/odata-annotation-core@0.2.9
    - @sap-ux/odata-vocabularies@0.4.16

## 0.2.18

_Released: 2025-09-23T16:06:33Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.8
- @sap-ux/odata-entity-model@0.3.1
- @sap-ux/odata-vocabularies@0.4.15

## 0.2.17

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/odata-vocabularies@0.4.14

## 0.2.16

_Released: 2025-09-16T20:04:56Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.7
- @sap-ux/odata-entity-model@0.3.1
- @sap-ux/odata-vocabularies@0.4.13

## 0.2.15

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/odata-vocabularies@0.4.12

## 0.2.14

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- Updated dependencies [c7db726]
    - @sap-ux/text-document-utils@0.3.1
    - @sap-ux/odata-annotation-core@0.2.6
    - @sap-ux/odata-entity-model@0.3.1
    - @sap-ux/odata-vocabularies@0.4.11

## 0.2.13

_Released: 2025-06-16T13:15:49Z_

### Patch Changes

- Updated dependencies [070dcb2]
    - @sap-ux/odata-vocabularies@0.4.10

## 0.2.12

_Released: 2025-06-12T12:47:49Z_

### Patch Changes

- be6febe: fix: parsing of single path in expression

## 0.2.11

_Released: 2025-06-10T10:19:01Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.5
- @sap-ux/odata-entity-model@0.3.1
- @sap-ux/odata-vocabularies@0.4.9

## 0.2.10

_Released: 2025-05-14T22:35:53Z_

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/text-document-utils@0.3.0
    - @sap-ux/odata-annotation-core@0.2.4
    - @sap-ux/odata-entity-model@0.3.1
    - @sap-ux/odata-vocabularies@0.4.8

## 0.2.9

_Released: 2025-04-28T07:24:41Z_

### Patch Changes

- Updated dependencies [2a16531]
    - @sap-ux/odata-annotation-core@0.2.3

## 0.2.8

_Released: 2025-03-20T17:18:47Z_

### Patch Changes

- d873cbd: chore - Add repository metadata in package.json

## 0.2.7

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/odata-vocabularies@0.4.7

## 0.2.6

_Released: 2025-02-11T12:08:20Z_

### Patch Changes

- Updated dependencies [3f273c9]
    - @sap-ux/odata-vocabularies@0.4.6

## 0.2.5

_Released: 2025-01-15T13:31:47Z_

### Patch Changes

- Updated dependencies [54b6d61]
    - @sap-ux/odata-vocabularies@0.4.5

## 0.2.4

_Released: 2024-10-22T09:42:10Z_

### Patch Changes

- Updated dependencies [8af1ba2]
    - @sap-ux/odata-vocabularies@0.4.4

## 0.2.3

_Released: 2024-10-04T15:21:13Z_

### Patch Changes

- 93f8a83: chore - upgrade typescript 5.6.2
- Updated dependencies [93f8a83]
    - @sap-ux/odata-annotation-core@0.2.2
    - @sap-ux/odata-entity-model@0.3.1
    - @sap-ux/odata-vocabularies@0.4.3

## 0.2.2

_Released: 2024-08-19T09:48:14Z_

### Patch Changes

- Updated dependencies [9c8dc5c]
    - @sap-ux/odata-vocabularies@0.4.2

## 0.2.1

_Released: 2024-08-07T11:06:05Z_

### Patch Changes

- ac22b7e: feat: new package for text document utility functions and types
- Updated dependencies [ac22b7e]
    - @sap-ux/text-document-utils@0.2.0
    - @sap-ux/odata-annotation-core@0.2.1
    - @sap-ux/odata-entity-model@0.3.0
    - @sap-ux/odata-vocabularies@0.4.1

## 0.2.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/odata-annotation-core@0.2.0
    - @sap-ux/odata-entity-model@0.3.0
    - @sap-ux/odata-vocabularies@0.4.0

## 0.1.13

_Released: 2024-06-20T13:03:49Z_

### Patch Changes

- Updated dependencies [d09edfd5]
    - @sap-ux/odata-vocabularies@0.3.8

## 0.1.12

_Released: 2024-06-19T07:38:28Z_

### Patch Changes

- 4d8e6c65: fix wrong text edits

## 0.1.11

_Released: 2024-04-03T09:16:44Z_

### Patch Changes

- Updated dependencies [95c72dff]
    - @sap-ux/odata-vocabularies@0.3.7

## 0.1.10

_Released: 2024-03-22T08:51:54Z_

### Patch Changes

- 61b46bc8: Security upgrade fixes
- Updated dependencies [61b46bc8]
    - @sap-ux/odata-vocabularies@0.3.6

## 0.1.9

_Released: 2024-03-14T15:29:35Z_

### Patch Changes

- Updated dependencies [82c07285]
    - @sap-ux/odata-vocabularies@0.3.5

## 0.1.8

_Released: 2024-02-07T11:10:48Z_

### Patch Changes

- eb0b7b37: Chore - TypeScript 5 upgrade
- Updated dependencies [eb0b7b37]
    - @sap-ux/odata-annotation-core@0.1.8
    - @sap-ux/odata-entity-model@0.2.1
    - @sap-ux/odata-vocabularies@0.3.4

## 0.1.7

_Released: 2024-01-24T11:05:22Z_

### Patch Changes

- Updated dependencies [aa8469f3]
    - @sap-ux/odata-vocabularies@0.3.3

## 0.1.6

_Released: 2024-01-19T16:44:06Z_

### Patch Changes

- Updated dependencies [820ad0dc]
    - @sap-ux/odata-vocabularies@0.3.2

## 0.1.5

_Released: 2024-01-17T11:20:38Z_

### Patch Changes

- fa99989d: fix(cds-anno-parser): consider ALL potential vocabulary aliases

## 0.1.4

_Released: 2024-01-17T08:59:35Z_

### Patch Changes

- Updated dependencies [2f1f8366]
    - @sap-ux/odata-vocabularies@0.3.1

## 0.1.3

_Released: 2024-01-16T12:59:00Z_

### Patch Changes

- Updated dependencies [39877d71]
    - @sap-ux/odata-vocabularies@0.3.0

## 0.1.2

_Released: 2024-01-09T09:27:13Z_

### Patch Changes

- Updated dependencies [d6151909]
    - @sap-ux/odata-entity-model@0.2.0
    - @sap-ux/odata-annotation-core@0.1.7
    - @sap-ux/odata-vocabularies@0.2.1

## 0.1.1

_Released: 2024-03-22T08:51:54Z_

### Patch Changes

- 20e6a4d8: CDS annotation parser package added to the repo
