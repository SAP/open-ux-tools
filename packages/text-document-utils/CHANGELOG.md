# @sap-ux/text-document-utils

## 1.0.6

### Patch Changes

#### Dependency Updates

- Upgrade @types/lodash 4.17.26→4.17.27, @types/react-redux 7.1.34→7.1.35, @types/estree 1.0.9→1.0.10, @types/folder-hash 4.0.4→4.0.5, vscode-languageserver-textdocument 1.0.15→1.0.16, vscode-languageserver-types 3.18.5→3.18.6 [[868a818](https://github.com/SAP/open-ux-tools/commit/868a8182f5e2315570dd4c861417c2bd3db13d35)]

## 1.0.5

### Patch Changes

#### Release Date

2026-11-02

#### Dependency Updates

- Upgrade vscode-languageserver-types 3.18.4 → 3.18.5 [[05b1a43](https://github.com/SAP/open-ux-tools/commit/05b1a4300f69662ae1806c79d98369d9b9324b02)]

## 1.0.4

### Patch Changes

#### Dependency Updates

- Upgrade vscode-languageserver-textdocument 1.0.12 → 1.0.15, vscode-languageserver-types 3.18.0 → 3.18.4, @vscode-logging/logger 2.0.9 → 2.0.10 [[35f731a](https://github.com/SAP/open-ux-tools/commit/35f731ae4482c014726fe6bbbfdcac497382715b)]

## 1.0.3

### Patch Changes

#### Bug Fixes

- Migration to a new AST format of the CDS flattened annotations [[1466bf7](https://github.com/SAP/open-ux-tools/commit/1466bf721e0abc05a513d4389d7ffea6c43b9ce5)]

## 1.0.2

### Patch Changes

#### Release Date

2026-08-25

#### Dependency Updates

- Upgrade vscode-languageserver-types 3.17.5 → 3.18.0 [[39f2e27](https://github.com/SAP/open-ux-tools/commit/39f2e27259354ce14e6de9d800fa4ecd487db596)]

## 1.0.1

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)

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

## 0.4.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

## 0.3.5

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates

## 0.3.4

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- c160401: fix: SONAR issues

## 0.3.3

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.

## 0.3.2

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md

## 0.3.1

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- c7db726: feat: add deprecated $value syntax diagnostic message.

## 0.3.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

## 0.2.0

### Minor Changes

- ac22b7e: feat: new package for text document utility functions and types
