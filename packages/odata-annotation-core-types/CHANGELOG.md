# @sap-ux/odata-annotation-core-types

## 1.0.6

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.5 → 1.0.6

## 1.0.5

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.4 → 1.0.5

## 1.0.4

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.3 → 1.0.4

## 1.0.3

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.2 → 1.0.3

## 1.0.2

### Patch Changes

#### Workspace Updates

- @sap-ux/text-document-utils 1.0.1 → 1.0.2

## 1.0.1

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/text-document-utils@1.0.1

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
    - @sap-ux/text-document-utils@1.0.0

## 0.6.1

_Released: 2026-05-20T13:39:22Z_

### Patch Changes

- 2f1ece0: [rule] Add rule to check that a Common.Text description property has a meaningful Common.Label annotation

## 0.6.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/text-document-utils@0.4.0

## 0.5.9

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/text-document-utils@0.3.5

## 0.5.8

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/text-document-utils@0.3.4

## 0.5.7

_Released: 2026-03-16T17:06:45Z_

### Patch Changes

- dfa433e: feat: Enabled support of referenced external metadata

## 0.5.6

_Released: 2026-03-04T09:03:38Z_

### Patch Changes

- a2cbf4e: Include `Partner` and `ContainsTarget` attributes from `NavigationProperty` to converted object of `MetadataElementProperties`

## 0.5.5

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- cc1c422: fix(deps): update dependency npm-run-all2 to v8

## 0.5.4

_Released: 2026-02-10T21:03:43Z_

### Patch Changes

- 3795bb2: Add Node.js engine requirement (>=20.x)

## 0.5.3

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- 6d71400: Changes to support v4.01 odata services

## 0.5.2

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/text-document-utils@0.3.3

## 0.5.1

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/text-document-utils@0.3.2

## 0.5.0

_Released: 2025-09-23T16:06:33Z_

### Minor Changes

- aa8bb7a: feat: Add missing referential constraint data to navigation property metadata elements.
  feat: Add type facets with constraints to metadata elements.

## 0.4.6

_Released: 2025-09-16T20:04:56Z_

### Patch Changes

- 1f18878: feat: extend `deprecated-$value-syntax` diagnostic with data required to create a quick fix.

## 0.4.5

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- c7db726: feat: add deprecated $value syntax diagnostic message.
- Updated dependencies [c7db726]
    - @sap-ux/text-document-utils@0.3.1

## 0.4.4

_Released: 2025-06-10T10:19:01Z_

### Patch Changes

- 08ed948: feat: add `enumValues` property to `MetadataElement` and new `NoWhitespaceInPathExpression` diagnostic type.

## 0.4.3

_Released: 2025-05-14T22:35:53Z_

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/text-document-utils@0.3.0

## 0.4.2

_Released: 2024-10-04T15:21:13Z_

### Patch Changes

- 93f8a83: chore - upgrade typescript 5.6.2

## 0.4.1

_Released: 2024-08-07T11:06:05Z_

### Patch Changes

- Updated dependencies [ac22b7e]
    - @sap-ux/text-document-utils@0.2.0

## 0.4.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

## 0.3.1

_Released: 2024-02-07T11:10:48Z_

### Patch Changes

- eb0b7b37: Chore - TypeScript 5 upgrade

## 0.3.0

_Released: 2024-01-09T09:27:13Z_

### Minor Changes

- d6151909: add target kinds directly to metadata element

## 0.2.0

_Released: 2023-12-12T07:54:42Z_

### Minor Changes

- 5b256cea: support applicable terms constraint

## 0.1.3

_Released: 2023-12-07T12:16:28Z_

### Patch Changes

- 807e2857: Vocabularies types and interfaces definitions optimization

## 0.1.2

_Released: 2023-12-04T10:40:33Z_

### Patch Changes

- 120d6631: Added new package xml-odata-annotation-converter

## 0.1.1

### Patch Changes

- dbffe7bd: odata-annotation-core packages moved from UXTools
