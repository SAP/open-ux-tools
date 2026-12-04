# @sap-ux/xml-odata-annotation-converter

## 1.0.7

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-annotation-core 1.0.5 → 1.0.6

## 1.0.6

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-annotation-core 1.0.4 → 1.0.5

## 1.0.5

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-annotation-core 1.0.3 → 1.0.4

## 1.0.4

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-annotation-core 1.0.2 → 1.0.3

## 1.0.3

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-annotation-core 1.0.1 → 1.0.2

## 1.0.2

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

## 1.0.1

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/odata-annotation-core@1.0.1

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

## 0.6.0

_Released: 2026-05-20T13:39:22Z_

### Minor Changes

- 2f1ece0: feat: add convertMetadataDocumentV2 API and expose V2Annotation type; getXmlServiceArtifacts now returns [ServiceArtifacts, V2Annotation[]]

### Patch Changes

- @sap-ux/odata-annotation-core@0.3.1

## 0.5.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/odata-annotation-core@0.3.0

## 0.4.14

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/odata-annotation-core@0.2.19

## 0.4.13

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- c160401: fix: SONAR issues
- Updated dependencies [c160401]
    - @sap-ux/odata-annotation-core@0.2.18

## 0.4.12

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(xml-odata-annotation-converter): upgrade prettier 2.5.1 → 3.8.1; remove @types/prettier (types now bundled in prettier 3.x)

## 0.4.11

_Released: 2026-03-16T17:06:45Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.17

## 0.4.10

_Released: 2026-03-04T09:03:38Z_

### Patch Changes

- a2cbf4e: Include `Partner` and `ContainsTarget` attributes from `NavigationProperty` to converted object of `MetadataElementProperties`
    - @sap-ux/odata-annotation-core@0.2.16

## 0.4.9

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- cc1c422: fix(deps): update dependency npm-run-all2 to v8
- Updated dependencies [cc1c422]
    - @sap-ux/odata-annotation-core@0.2.15

## 0.4.8

_Released: 2026-02-10T21:03:43Z_

### Patch Changes

- 3795bb2: Add Node.js engine requirement (>=20.x)
- Updated dependencies [3795bb2]
    - @sap-ux/odata-annotation-core@0.2.14

## 0.4.7

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.13

## 0.4.6

_Released: 2026-01-12T09:10:27Z_

### Patch Changes

- d667a5e: fix: add repository field to package.json
    - @sap-ux/odata-annotation-core@0.2.12

## 0.4.5

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/odata-annotation-core@0.2.12

## 0.4.4

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues

## 0.4.3

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/odata-annotation-core@0.2.11

## 0.4.2

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/odata-annotation-core@0.2.10

## 0.4.1

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/odata-annotation-core@0.2.9

## 0.4.0

_Released: 2025-09-23T16:06:33Z_

### Minor Changes

- aa8bb7a: feat: Add missing referential constraint data to navigation property metadata elements.
  feat: Add type facets with constraints to metadata elements.

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.8

## 0.3.7

_Released: 2025-09-16T20:04:56Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.7

## 0.3.6

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.6

## 0.3.5

_Released: 2025-06-10T10:19:01Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.5

## 0.3.4

_Released: 2025-05-14T22:35:53Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.4

## 0.3.3

_Released: 2025-04-28T07:24:41Z_

### Patch Changes

- Updated dependencies [2a16531]
    - @sap-ux/odata-annotation-core@0.2.3

## 0.3.2

_Released: 2024-10-04T15:21:13Z_

### Patch Changes

- 93f8a83: chore - upgrade typescript 5.6.2
- Updated dependencies [93f8a83]
    - @sap-ux/odata-annotation-core@0.2.2

## 0.3.1

_Released: 2024-08-07T11:06:05Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.2.1

## 0.3.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/odata-annotation-core@0.2.0

## 0.2.2

_Released: 2024-03-22T08:51:54Z_

### Patch Changes

- 61b46bc8: Security upgrade fixes

## 0.2.1

_Released: 2024-02-07T11:10:48Z_

### Patch Changes

- Updated dependencies [eb0b7b37]
    - @sap-ux/odata-annotation-core@0.1.8

## 0.2.0

_Released: 2024-01-09T09:27:13Z_

### Minor Changes

- d6151909: add target kinds directly to metadata element

### Patch Changes

- @sap-ux/odata-annotation-core@0.1.7

## 0.1.3

_Released: 2023-12-12T07:54:42Z_

### Patch Changes

- @sap-ux/odata-annotation-core@0.1.6

## 0.1.2

_Released: 2023-12-07T12:16:28Z_

### Patch Changes

- 807e2857: Vocabularies types and interfaces definitions optimization
- Updated dependencies [807e2857]
    - @sap-ux/odata-annotation-core@0.1.5

## 0.1.1

### Patch Changes

- 120d6631: Added new package xml-odata-annotation-converter
    - @sap-ux/odata-annotation-core@0.1.4
