# @sap-ux/cds-odata-annotation-converter

## 1.1.5

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.5 → 1.0.6
- @sap-ux/cds-annotation-parser 1.1.3 → 1.1.4
- @sap-ux/odata-annotation-core 1.0.5 → 1.0.6
- @sap-ux/odata-vocabularies 1.1.5 → 1.1.6

## 1.1.4

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.1.4 → 1.1.5
- @sap-ux/cds-annotation-parser 1.1.2 → 1.1.3

## 1.1.3

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.4 → 1.0.5
- @sap-ux/cds-annotation-parser 1.1.1 → 1.1.2
- @sap-ux/odata-annotation-core 1.0.4 → 1.0.5
- @sap-ux/odata-vocabularies 1.1.3 → 1.1.4

## 1.1.2

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

## 1.1.1

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.3 → 1.0.4
- @sap-ux/cds-annotation-parser 1.1.0 → 1.1.1
- @sap-ux/odata-annotation-core 1.0.3 → 1.0.4
- @sap-ux/odata-vocabularies 1.1.2 → 1.1.3

## 1.1.0

### Minor Changes

#### Release Date

2026-09-22

#### Bug Fixes

- Migration to a new AST format of the CDS flattened annotations [[1466bf7](https://github.com/SAP/open-ux-tools/commit/1466bf721e0abc05a513d4389d7ffea6c43b9ce5)]

### Patch Changes

#### Workspace Updates

- @sap-ux/cds-annotation-parser 1.0.7 → 1.1.0
- @sap-ux/text-document-utils 1.0.2 → 1.0.3
- @sap-ux/odata-annotation-core 1.0.2 → 1.0.3
- @sap-ux/odata-vocabularies 1.1.1 → 1.1.2

## 1.0.11

### Patch Changes

#### Release Date

2026-08-26

#### Dependency Updates

- Update @sap/ux-cds-compiler-facade to 1.25.0 and fix imports to use named exports [[cf28a5b](https://github.com/SAP/open-ux-tools/commit/cf28a5b0dc7f274240a2cbba2855607eb6c9e9ba)]

## 1.0.10

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.1 → 1.0.2
- @sap-ux/cds-annotation-parser 1.0.6 → 1.0.7
- @sap-ux/odata-annotation-core 1.0.1 → 1.0.2
- @sap-ux/odata-vocabularies 1.1.0 → 1.1.1

## 1.0.9

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.0.5 → 1.1.0
- @sap-ux/cds-annotation-parser 1.0.5 → 1.0.6

## 1.0.8

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

## 1.0.7

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.0.4 → 1.0.5
- @sap-ux/cds-annotation-parser 1.0.4 → 1.0.5

## 1.0.6

### Patch Changes

#### Release Date

2026-07-06

#### Bug Fixes

- Minor update to texts to align with the larger text review

    Changed did to do in Did you mean? [[5b2a7f2](https://github.com/SAP/open-ux-tools/commit/5b2a7f2fce7f0faa43e2ab083ec25b80ea204503)]

## 1.0.5

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.0.3 → 1.0.4
- @sap-ux/cds-annotation-parser 1.0.3 → 1.0.4

## 1.0.4

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.0.2 → 1.0.3
- @sap-ux/cds-annotation-parser 1.0.2 → 1.0.3

## 1.0.3

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-vocabularies 1.0.1 → 1.0.2
- @sap-ux/cds-annotation-parser 1.0.1 → 1.0.2

## 1.0.2

_Released: 2026-06-09T19:59:54Z_

### Patch Changes

- 79047c2: fix: access target kind from \_id.kind with fallback to definitions.kind for backward compatibility

## 1.0.1

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/cds-annotation-parser@1.0.1
    - @sap-ux/odata-annotation-core@1.0.1
    - @sap-ux/text-document-utils@1.0.1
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
    - @sap-ux/cds-annotation-parser@1.0.0
    - @sap-ux/odata-annotation-core@1.0.0
    - @sap-ux/text-document-utils@1.0.0
    - @sap-ux/odata-vocabularies@1.0.0

## 0.8.1

_Released: 2026-05-20T13:39:22Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.3.1
- @sap-ux/odata-vocabularies@0.5.1
- @sap-ux/cds-annotation-parser@0.3.1

## 0.8.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/cds-annotation-parser@0.3.0
    - @sap-ux/odata-annotation-core@0.3.0
    - @sap-ux/odata-vocabularies@0.5.0
    - @sap-ux/text-document-utils@0.4.0

## 0.7.18

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/cds-annotation-parser@0.2.37
    - @sap-ux/odata-annotation-core@0.2.19
    - @sap-ux/odata-vocabularies@0.4.32
    - @sap-ux/text-document-utils@0.3.5

## 0.7.17

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- c160401: fix: SONAR issues
- Updated dependencies [c160401]
    - @sap-ux/text-document-utils@0.3.4
    - @sap-ux/odata-annotation-core@0.2.18
    - @sap-ux/cds-annotation-parser@0.2.36
    - @sap-ux/odata-vocabularies@0.4.31

## 0.7.16

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(cds-odata-annotation-converter): upgrade shared devDependencies (jest 30)
- Updated dependencies [c53a4ba]
    - @sap-ux/odata-vocabularies@0.4.30
    - @sap-ux/cds-annotation-parser@0.2.35

## 0.7.15

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(cds-odata-annotation-converter): upgrade i18next 25.8.18 → 25.8.20

## 0.7.14

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 55417bb: fix(deps): update dependency i18next to v25.8.18

## 0.7.13

_Released: 2026-03-16T17:06:45Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.17
- @sap-ux/odata-vocabularies@0.4.29
- @sap-ux/cds-annotation-parser@0.2.34

## 0.7.12

_Released: 2026-03-11T16:49:00Z_

### Patch Changes

- Updated dependencies [79e69b9]
    - @sap-ux/odata-vocabularies@0.4.28
    - @sap-ux/cds-annotation-parser@0.2.33

## 0.7.11

_Released: 2026-03-10T07:46:29Z_

### Patch Changes

- e1ef0ba: chore update `@sap/ux-cds-compiler-facade` dependency

## 0.7.10

_Released: 2026-03-04T09:03:38Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.16
- @sap-ux/odata-vocabularies@0.4.27
- @sap-ux/cds-annotation-parser@0.2.32

## 0.7.9

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice

## 0.7.8

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- cc1c422: fix(deps): update dependency npm-run-all2 to v8
- Updated dependencies [cc1c422]
    - @sap-ux/cds-annotation-parser@0.2.31
    - @sap-ux/odata-annotation-core@0.2.15
    - @sap-ux/odata-vocabularies@0.4.26

## 0.7.7

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12

## 0.7.6

_Released: 2026-02-17T01:38:30Z_

### Patch Changes

- Updated dependencies [1fa3bb7]
    - @sap-ux/odata-vocabularies@0.4.25
    - @sap-ux/cds-annotation-parser@0.2.30

## 0.7.5

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/odata-vocabularies@0.4.24
    - @sap-ux/cds-annotation-parser@0.2.29

## 0.7.4

_Released: 2026-02-10T21:03:43Z_

### Patch Changes

- 3795bb2: Add Node.js engine requirement (>=20.x)
- Updated dependencies [3795bb2]
    - @sap-ux/cds-annotation-parser@0.2.28
    - @sap-ux/odata-annotation-core@0.2.14
    - @sap-ux/odata-vocabularies@0.4.23

## 0.7.3

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.13
- @sap-ux/odata-vocabularies@0.4.22
- @sap-ux/cds-annotation-parser@0.2.27

## 0.7.2

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- d11943d: fix(deps): update dependency i18next to v25.8.0

## 0.7.1

_Released: 2026-01-15T12:16:35Z_

### Patch Changes

- 4d6695f: fix: add missing JSDoc

## 0.7.0

_Released: 2026-01-14T17:56:49Z_

### Minor Changes

- b132944: feat: add consistency rules `sap-flex-enabled`, `sap-disable-copy-to-clipboard` and `sap-width-including-column-header`.

## 0.6.19

_Released: 2026-01-12T09:10:27Z_

### Patch Changes

- @sap-ux/cds-annotation-parser@0.2.26
- @sap-ux/odata-annotation-core@0.2.12

## 0.6.18

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- e111d0d: fix sonar issues
- Updated dependencies [e111d0d]
    - @sap-ux/cds-annotation-parser@0.2.25
    - @sap-ux/odata-annotation-core@0.2.12

## 0.6.17

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/odata-vocabularies@0.4.21
    - @sap-ux/cds-annotation-parser@0.2.24

## 0.6.16

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/cds-annotation-parser@0.2.23
    - @sap-ux/odata-annotation-core@0.2.11
    - @sap-ux/text-document-utils@0.3.3
    - @sap-ux/odata-vocabularies@0.4.20

## 0.6.15

_Released: 2025-12-04T09:20:42Z_

### Patch Changes

- Updated dependencies [76742fa]
    - @sap-ux/odata-vocabularies@0.4.19
    - @sap-ux/cds-annotation-parser@0.2.22

## 0.6.14

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/cds-annotation-parser@0.2.21
    - @sap-ux/odata-annotation-core@0.2.10
    - @sap-ux/text-document-utils@0.3.2
    - @sap-ux/odata-vocabularies@0.4.18

## 0.6.13

_Released: 2025-10-15T11:57:34Z_

### Patch Changes

- Updated dependencies [ccb5285]
    - @sap-ux/odata-vocabularies@0.4.17
    - @sap-ux/cds-annotation-parser@0.2.20

## 0.6.12

_Released: 2025-10-08T13:16:50Z_

### Patch Changes

- 376daf5: chore update `@sap/ux-cds-compiler-facade` dependency

## 0.6.11

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/cds-annotation-parser@0.2.19
    - @sap-ux/odata-annotation-core@0.2.9
    - @sap-ux/odata-vocabularies@0.4.16

## 0.6.10

_Released: 2025-09-23T16:06:33Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.8
- @sap-ux/odata-vocabularies@0.4.15
- @sap-ux/cds-annotation-parser@0.2.18

## 0.6.9

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/odata-vocabularies@0.4.14
    - @sap-ux/cds-annotation-parser@0.2.17

## 0.6.8

_Released: 2025-09-16T20:04:56Z_

### Patch Changes

- 1f18878: feat: extend `deprecated-$value-syntax` diagnostic with data required to create a quick fix.
    - @sap-ux/odata-annotation-core@0.2.7
    - @sap-ux/odata-vocabularies@0.4.13
    - @sap-ux/cds-annotation-parser@0.2.16

## 0.6.7

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/odata-vocabularies@0.4.12
    - @sap-ux/cds-annotation-parser@0.2.15

## 0.6.6

_Released: 2025-08-19T12:23:05Z_

### Patch Changes

- 48c6aaa: fix: crash on empty flattened annotation term conversion

## 0.6.5

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- c7db726: feat: add deprecated $value syntax diagnostic message.
- Updated dependencies [c7db726]
    - @sap-ux/text-document-utils@0.3.1
    - @sap-ux/odata-annotation-core@0.2.6
    - @sap-ux/odata-vocabularies@0.4.11
    - @sap-ux/cds-annotation-parser@0.2.14

## 0.6.4

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0

## 0.6.3

_Released: 2025-06-17T14:16:05Z_

### Patch Changes

- bdff312: chore: update `@sap/ux-cds-compiler-facade` dependency.

## 0.6.2

_Released: 2025-06-16T13:15:49Z_

### Patch Changes

- Updated dependencies [070dcb2]
    - @sap-ux/odata-vocabularies@0.4.10
    - @sap-ux/cds-annotation-parser@0.2.13

## 0.6.1

_Released: 2025-06-12T12:47:49Z_

### Patch Changes

- Updated dependencies [be6febe]
    - @sap-ux/cds-annotation-parser@0.2.12

## 0.6.0

_Released: 2025-06-10T11:56:07Z_

### Minor Changes

- d2c10e7: feat: write cds annotations using new syntax without `![]` escape sequence.

## 0.5.9

_Released: 2025-06-10T10:19:01Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.5
- @sap-ux/odata-vocabularies@0.4.9
- @sap-ux/cds-annotation-parser@0.2.11

## 0.5.8

_Released: 2025-05-14T22:35:53Z_

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/text-document-utils@0.3.0
    - @sap-ux/cds-annotation-parser@0.2.10
    - @sap-ux/odata-annotation-core@0.2.4
    - @sap-ux/odata-vocabularies@0.4.8

## 0.5.7

_Released: 2025-04-29T08:08:36Z_

### Patch Changes

- 2024a9f: chore: update `@sap/ux-cds-compiler-facade` dependency

## 0.5.6

_Released: 2025-04-28T07:24:41Z_

### Patch Changes

- Updated dependencies [2a16531]
    - @sap-ux/odata-annotation-core@0.2.3
    - @sap-ux/cds-annotation-parser@0.2.9

## 0.5.5

_Released: 2025-04-16T13:54:40Z_

### Patch Changes

- fb49882: fix: add flattened record type info in generic format

## 0.5.4

_Released: 2025-04-16T12:27:23Z_

### Patch Changes

- 7cda000: fix: writing empty path values results in a compile error in CDS projects

## 0.5.3

_Released: 2025-03-20T17:18:47Z_

### Patch Changes

- d873cbd: chore - Add repository metadata in package.json
- Updated dependencies [d873cbd]
    - @sap-ux/cds-annotation-parser@0.2.8

## 0.5.2

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/odata-vocabularies@0.4.7
    - @sap-ux/cds-annotation-parser@0.2.7

## 0.5.1

_Released: 2025-03-05T12:32:21Z_

### Patch Changes

- 282dd9a: Fix: creation of complex type annotation target

## 0.5.0

_Released: 2025-02-27T08:22:17Z_

### Minor Changes

- 4373718: Updated UI texts.

## 0.4.1

_Released: 2025-02-11T12:08:20Z_

### Patch Changes

- Updated dependencies [3f273c9]
    - @sap-ux/odata-vocabularies@0.4.6
    - @sap-ux/cds-annotation-parser@0.2.6

## 0.4.0

_Released: 2025-01-28T14:20:43Z_

### Minor Changes

- e6f42df: Update @sap-ux/annotation-converter, @sap-ux/vocabularies-types, @sap/ux-cds-compiler-facade dependencies

## 0.3.10

_Released: 2025-01-15T13:31:47Z_

### Patch Changes

- Updated dependencies [54b6d61]
    - @sap-ux/odata-vocabularies@0.4.5
    - @sap-ux/cds-annotation-parser@0.2.5

## 0.3.9

_Released: 2024-11-13T15:30:16Z_

### Patch Changes

- 0235973: Update @sap/ux-cds-compiler-facade dependency

## 0.3.8

_Released: 2024-10-22T09:42:10Z_

### Patch Changes

- Updated dependencies [8af1ba2]
    - @sap-ux/odata-vocabularies@0.4.4
    - @sap-ux/cds-annotation-parser@0.2.4

## 0.3.7

_Released: 2024-10-04T15:21:13Z_

### Patch Changes

- 93f8a83: chore - upgrade typescript 5.6.2
- Updated dependencies [93f8a83]
    - @sap-ux/cds-annotation-parser@0.2.3
    - @sap-ux/odata-annotation-core@0.2.2
    - @sap-ux/odata-vocabularies@0.4.3

## 0.3.6

_Released: 2024-09-09T11:35:24Z_

### Patch Changes

- 2f64664: Refactor unit tests and remove cdsArtifacts method

## 0.3.5

_Released: 2024-08-19T09:48:14Z_

### Patch Changes

- Updated dependencies [9c8dc5c]
    - @sap-ux/odata-vocabularies@0.4.2
    - @sap-ux/cds-annotation-parser@0.2.2

## 0.3.4

_Released: 2024-08-12T11:41:22Z_

### Patch Changes

- 26379ea: - Updated dependencies - @sap/ux-cds-compiler-facade@1.14.1

## 0.3.3

_Released: 2024-08-07T11:06:05Z_

### Patch Changes

- ac22b7e: feat: new package for text document utility functions and types
- Updated dependencies [ac22b7e]
    - @sap-ux/cds-annotation-parser@0.2.1
    - @sap-ux/text-document-utils@0.2.0
    - @sap-ux/odata-annotation-core@0.2.1
    - @sap-ux/odata-vocabularies@0.4.1

## 0.3.2

_Released: 2024-08-01T17:28:17Z_

### Patch Changes

- e69db46: Upgrade fast-xml-parser

## 0.3.1

_Released: 2024-07-09T14:03:41Z_

### Patch Changes

- 94cee16: Cds compiler facade version bump in dependencies

## 0.3.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/cds-annotation-parser@0.2.0
    - @sap-ux/odata-annotation-core@0.2.0
    - @sap-ux/odata-vocabularies@0.4.0

## 0.2.9

_Released: 2024-06-20T13:03:49Z_

### Patch Changes

- Updated dependencies [d09edfd5]
    - @sap-ux/odata-vocabularies@0.3.8
    - @sap-ux/cds-annotation-parser@0.1.13

## 0.2.8

_Released: 2024-06-19T07:38:28Z_

### Patch Changes

- Updated dependencies [4d8e6c65]
    - @sap-ux/cds-annotation-parser@0.1.12

## 0.2.7

_Released: 2024-06-13T13:08:09Z_

### Patch Changes

- 30064346: feat: add fiori annotation api package

## 0.2.6

_Released: 2024-06-07T08:16:59Z_

### Patch Changes

- ca2385e5: fix: facade version

## 0.2.5

_Released: 2024-04-03T09:16:44Z_

### Patch Changes

- Updated dependencies [95c72dff]
    - @sap-ux/odata-vocabularies@0.3.7
    - @sap-ux/cds-annotation-parser@0.1.11

## 0.2.4

_Released: 2024-03-22T08:51:54Z_

### Patch Changes

- Updated dependencies [61b46bc8]
    - @sap-ux/odata-vocabularies@0.3.6
    - @sap-ux/cds-annotation-parser@0.1.10

## 0.2.3

_Released: 2024-03-14T15:29:35Z_

### Patch Changes

- Updated dependencies [82c07285]
    - @sap-ux/odata-vocabularies@0.3.5
    - @sap-ux/cds-annotation-parser@0.1.9

## 0.2.2

_Released: 2024-02-07T11:10:48Z_

### Patch Changes

- Updated dependencies [eb0b7b37]
    - @sap-ux/cds-annotation-parser@0.1.8
    - @sap-ux/odata-annotation-core@0.1.8
    - @sap-ux/odata-vocabularies@0.3.4

## 0.2.1

_Released: 2024-01-30T14:04:28Z_

### Patch Changes

- 6a3947a2: fix: refactor print target

## 0.2.0

### Minor Changes

- 760ef9f6: feat: move cds annotation converter package
