# @sap-ux/project-access

## 2.3.11

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.14 → 1.0.15

## 2.3.10

### Patch Changes

#### Features

- Export hasSpecificationDevDependency from @sap-ux/project-access [[900431c](https://github.com/SAP/open-ux-tools/commit/900431c2f685daa378f7f753038af29a4134eff1)]

## 2.3.9

### Patch Changes

#### Dependency Updates

- Upgrade json-parse-even-better-errors 5.0.0→6.0.0 [[cc6c2c6](https://github.com/SAP/open-ux-tools/commit/cc6c2c6ed2b1b61008744e9083d841fa0338873a)]

#### Workspace Updates

- @sap-ux/ui5-config 1.0.13 → 1.0.14

## 2.3.8

### Patch Changes

#### Workspace Updates

- @sap-ux/i18n 1.0.8 → 1.0.9

## 2.3.7

### Patch Changes

#### Dependency Updates

- Upgrade fast-xml-parser 5.11.2→5.12.1, qs 6.16.0→6.17.1, @sap/approuter 23.3.0→23.5.0, @langchain/core 1.3.1→1.5.0, @sap-ai-sdk/foundation-models+langchain 2.17.0→2.18.0 [[814f624](https://github.com/SAP/open-ux-tools/commit/814f624adf781f14a9af469d247a732439d92fc5)]

## 2.3.6

### Patch Changes

#### Dependency Updates

- Upgrade dotenv 18.0.8→18.0.10, semver 7.8.5→7.8.6, sanitize-html 2.18.1→2.18.2, sanitize-filename 1.6.4→1.6.5, xml-formatter 3.7.0→3.7.1, fast-xml-validator 1.4.2→1.4.4, applicationinsights 3.17.0→3.17.1, @ui5/fs 4.0.6→4.0.7, @zowe/secrets-for-zowe-sdk 8.35.3→8.39.1, xpath 0.0.36→0.1.0 [[df4b038](https://github.com/SAP/open-ux-tools/commit/df4b038c7178d0e373aef0a7036b294c465eae8d)]

#### Dependency Updates

- Upgrade @ui5/task-adaptation 1.6.8→1.7.0, @ui5/manifest 1.89.0→1.92.0, ui5-tooling-modules 3.35.0→3.43.2, ui5-tooling-transpile 3.11.3→3.14.1 [[adfa16e](https://github.com/SAP/open-ux-tools/commit/adfa16e598c7a609fd5eeaca458fc02ad73a10c1)]

#### Workspace Updates

- @sap-ux/ui5-config 1.0.12 → 1.0.13

## 2.3.5

### Patch Changes

#### Workspace Updates

- @sap-ux/i18n 1.0.7 → 1.0.8
- @sap-ux/ui5-config 1.0.11 → 1.0.12

## 2.3.4

### Patch Changes

#### Workspace Updates

- @sap-ux/i18n 1.0.6 → 1.0.7

## 2.3.3

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.10 → 1.0.11

## 2.3.2

### Patch Changes

#### Dependency Updates

- Upgrade fast-xml-parser 5.10.1 → 5.11.2 [[ede63f6](https://github.com/SAP/open-ux-tools/commit/ede63f6d7f5958476bc311b6779a711bfeed12ac)]

#### Release Date

2026-10-28

#### Bug Fixes

- export PackageJson namespace to resolve typescript-eslint no-unused-vars [[03be582](https://github.com/SAP/open-ux-tools/commit/03be5829af8d2736479336106be19b2162e9fa0c)]

## 2.3.1

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.9 → 1.0.10
- @sap-ux/i18n 1.0.5 → 1.0.6

## 2.3.0

### Minor Changes

#### Features

- Support `fallbackLocale` in i18n path resolution and bundle reading. `I18nPropertiesPaths` now includes optional `sap.app.fallbackLocale` and per-model `fallbackLocalePath` fields. `getI18nPropertiesPaths` extracts the fallback locale from `sap.app.i18n` and `sap.ui5.models[key].settings`. `getI18nBundles` merges fallback locale entries into the primary bundle so keys defined only in the fallback file no longer trigger a "not available" warning. New `createI18nEntriesAtPath` export allows writing to a caller-specified properties file path. [[c48a802](https://github.com/SAP/open-ux-tools/commit/c48a8025a353b00e8851bd5df6aa1ef6f1643fe3)]

## 2.2.2

### Patch Changes

#### Workspace Updates

- @sap-ux/i18n 1.0.4 → 1.0.5

## 2.2.1

### Patch Changes

#### Workspace Updates

- @sap-ux/i18n 1.0.3 → 1.0.4

## 2.2.0

### Minor Changes

#### Release Date

2026-09-11

#### Features

- Add resolveApplicationTitle to resolve app title from manifest and i18n [[bac78ad](https://github.com/SAP/open-ux-tools/commit/bac78ad9eae1b359c644c403bc7ac6d2e00716f1)]

## 2.1.13

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.8 → 1.0.9

## 2.1.12

### Patch Changes

#### Dependency Updates

- Upgrade @ui5/manifest 1.88.0 → 1.89.0 [[ed4f7bc](https://github.com/SAP/open-ux-tools/commit/ed4f7bc7b4d118d43280295e50e4f0c077ef0afb)]

#### Workspace Updates

- @sap-ux/ui5-config 1.0.7 → 1.0.8
- @sap-ux/i18n 1.0.2 → 1.0.3

## 2.1.11

### Patch Changes

#### Dependency Updates

- update dependencies [open-ux-odata] [[c0a9e6b](https://github.com/SAP/open-ux-tools/commit/c0a9e6b6f81bf1e24a2712e25dde08d72bd12604)]

## 2.1.10

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.6 → 1.0.7

## 2.1.9

### Patch Changes

#### Dependency Updates

- Upgrade semver 7.8.4 → 7.8.5 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/ui5-config 1.0.5 → 1.0.6

## 2.1.8

### Patch Changes

#### Release Date

2026-07-22

#### Bug Fixes

- findCapProjectRoot now correctly starts search at the given path instead of its parent, so passing a CAP root directly returns it as expected [[0249ff6](https://github.com/SAP/open-ux-tools/commit/0249ff67bdc2103aada7fb0d2d55f37c40d13339)]

## 2.1.7

### Patch Changes

#### Release Date

2026-07-21

#### Bug Fixes

- `getSpecification` and `getSpecificationPath` methods did not consider `memFs` for reading `minUI5Version` from `manifest.json` and dev dependency from `package.json`. This caused these files to be read from the physical file system instead of the in-memory file system, leading to incorrect version detection and loading wrong specification version. [[a94300d](https://github.com/SAP/open-ux-tools/commit/a94300db617727229f9e1c1fc7c878350e47deba)]

## 2.1.6

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.4 → 1.0.5

## 2.1.5

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/ui5-config 1.0.3 → 1.0.4
- @sap-ux/i18n 1.0.1 → 1.0.2

## 2.1.4

### Patch Changes

#### Release Date

2026-06-30

#### Bug Fixes

- node module path resolution [[085ca39](https://github.com/SAP/open-ux-tools/commit/085ca39943b3d3bfe038968049f45d261235cbd3)]

## 2.1.3

### Patch Changes

#### Dependency Updates

- Update dependency @ui5/manifest to v1.86.0 [[666a17e](https://github.com/SAP/open-ux-tools/commit/666a17eb6f8cb5f4b414e64b1d66b234ca3a1a57)]

## 2.1.2

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- Updated dependencies [c8e8f7e]
    - @sap-ux/ui5-config@1.0.3

## 2.1.1

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- fff7490: fix: bump min `cds-plugin-ui5` version to `^0.17.0` to avoid welcome-page injection error reported with `^0.13.0` ("Failed to inject application pages to welcome page")

## 2.1.0

_Released: 2026-06-04T10:19:37Z_

### Minor Changes

- b326a9a: fix(project-access): restore strict types from `@ui5/manifest` for the `Manifest` and `ManifestNamespace` exports

    Removes the local ambient module declaration that was redeclaring `@ui5/manifest`
    with permissive `[key: string]: any` shapes (and an optional `'sap.app'`).
    Consumers now receive the real, strict types shipped by `@ui5/manifest`. This
    matches the pre-ESM behaviour and brings back accurate compile-time checking
    of manifest structures (e.g. `Manifest['sap.app']` is required again).

    `@ui5/manifest` is also promoted from `devDependencies` to `dependencies`
    because the emitted `.d.ts` files reference its types, so consumers now need
    the package available at type-check time.

## 2.0.3

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/ui5-config@1.0.2
    - @sap-ux/i18n@1.0.1

## 2.0.2

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- Updated dependencies [9580241]
    - @sap-ux/ui5-config@1.0.1

## 2.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- aed799d: `loadModuleFromProject` throws error on Windows: `Only URLs with a scheme in: file, data, node, and electron are supported by the default ESM loader. On Windows, absolute paths must be valid file:// URLs. Received protocol 'c:'`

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
    - @sap-ux/ui5-config@1.0.0
    - @sap-ux/i18n@1.0.0

## 1.38.1

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- Updated dependencies [9752c40]
    - @sap-ux/ui5-config@0.31.1

## 1.38.0

_Released: 2026-05-19T15:16:46Z_

### Minor Changes

- 63e6846: add method `getUsedEntitiesFromManifest` returning used entitySets by page and views from manifest.json

## 1.37.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/i18n@0.4.0
    - @sap-ux/ui5-config@0.31.0

## 1.36.5

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/i18n@0.3.12
    - @sap-ux/ui5-config@0.30.5

## 1.36.4

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- 21abda3: chore: upgrade fast-xml-parser 5.7.2 → 5.8.0 (fixes fast-xml-builder CVE-2025-47916)

## 1.36.3

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- Updated dependencies [678a08e]
    - @sap-ux/ui5-config@0.30.4

## 1.36.2

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- @sap-ux/i18n@0.3.11

## 1.36.1

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- 3945459: chore: upgrade fast-xml-parser 5.5.9 to 5.7.2 (security fix for XML comment/CDATA injection)

## 1.36.0

_Released: 2026-04-27T19:47:46Z_

### Minor Changes

- 1d60871: Added isUI5IdUnique function to check UI5 control ID uniqueness in XML views/fragments.
  Exported findFilesByExtension from @sap-ux/project-access and removed deep imports.

## 1.35.21

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- 03d3ea1: fix(deps): Update dependency @ui5/manifest to v1.85.0

## 1.35.20

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/ui5-config@0.30.3

## 1.35.19

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
    - @sap-ux/ui5-config@0.30.2

## 1.35.18

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- 3291f6c: Fix: guard against undefined URL in uniformUrl to prevent TypeError when service endpoints have no path

## 1.35.17

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- b66e827: Enhance `getCapServiceName` to return service by ignoring prefix for service URL in parameter `datasourceUri`.

## 1.35.16

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(project-access): upgrade runtime dependencies (fast-xml-parser 5.5.9, json-parse-even-better-errors 5.0.0)
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
    - @sap-ux/i18n@0.3.10
    - @sap-ux/ui5-config@0.30.1

## 1.35.15

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- f384ace: fix: npm command execution error detection

## 1.35.14

_Released: 2026-03-20T16:07:49Z_

### Patch Changes

- Updated dependencies [25e5177]
    - @sap-ux/ui5-config@0.30.0

## 1.35.13

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- d834713: Export function `getGlobalCdsHomePath` to return the path to the global CDS home directory.

## 1.35.12

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- 7c06ef0: fix(deps): update dependencies [open-ux-odata]
    - @sap-ux/ui5-config@0.29.21

## 1.35.11

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- Updated dependencies [c09b843]
    - @sap-ux/ui5-config@0.29.20

## 1.35.10

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- ca2566b: Update fast-xml-parser

    Issue: #37278

## 1.35.9

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- Updated dependencies [fd8de2b]
    - @sap-ux/i18n@0.3.9

## 1.35.8

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- 0ecc5f1: fix(deps): Update dependency @ui5/manifest to v1.83.0
- Updated dependencies [cc1c422]
    - @sap-ux/i18n@0.3.8

## 1.35.7

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- Updated dependencies [d92cd35]
    - @sap-ux/ui5-config@0.29.19

## 1.35.6

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- bb310dc: fix(deps): update dependency semver to v7.7.4
- e5bc3ca: fix(deps): update dependency vscode-uri to v3.1.0
- Updated dependencies [bb310dc]
    - @sap-ux/ui5-config@0.29.18

## 1.35.5

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- d57cc47: Update fast-xml-parser

## 1.35.4

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- Updated dependencies [e7f58d7]
    - @sap-ux/ui5-config@0.29.17

## 1.35.3

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- 346f09c: feat: support reuse libraries in adaptation project for CF

## 1.35.2

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- d2b772d: Fix `loadGlobalCdsModule` failing to load global CDS module for CDS versions >= 9.7.0

## 1.35.1

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/ui5-config@0.29.16

## 1.35.0

_Released: 2026-02-09T11:21:43Z_

### Minor Changes

- a5ecd7f: Moved the minimal set of helper functions needed for getTableCapabilitiesByEntitySet into project-access, added that new capability aggregator, and refactored odata-service-inquirer and inquirer-common to use the new API.

## 1.34.7

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- 467e6aa: Fixed: `getSpecification` fails with `ENOENT: no such file or directory, open '/home/user/.fioritools/specification-dist-tags.json'"` if .fioritools does not exist before the call.

## 1.34.6

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- ad321ab: fix(deps): update dependency semver to v7.7.3
- Updated dependencies [ad321ab]
    - @sap-ux/ui5-config@0.29.15

## 1.34.5

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- 89175fe: fix(deps): update dependency fast-xml-parser to v5 [security]

## 1.34.4

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/ui5-config@0.29.14

## 1.34.3

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- 6d71400: Changes to support v4.01 odata services

## 1.34.2

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- be67fc4: refactor getPathMappings and export respective type
- Updated dependencies [be67fc4]
    - @sap-ux/ui5-config@0.29.13

## 1.34.1

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- 55ac9f0: enable generation of OPA5 tests based on project spec

## 1.34.0

_Released: 2026-01-14T17:56:49Z_

### Minor Changes

- b132944: feat: add consistency rules `sap-flex-enabled`, `sap-disable-copy-to-clipboard` and `sap-width-including-column-header`.

## 1.33.2

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- f13d1c2: CAP project selection now searches parent directories and supports autocomplete in CLI

## 1.33.1

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- e111d0d: fix sonar issues

## 1.33.0

_Released: 2025-12-19T11:36:13Z_

### Minor Changes

- c7f9a60: Export fioriToolsDirectory

### Patch Changes

- @sap-ux/ui5-config@0.29.12

## 1.32.17

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/ui5-config@0.29.12
    - @sap-ux/i18n@0.3.7

## 1.32.16

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/ui5-config@0.29.11
    - @sap-ux/i18n@0.3.6

## 1.32.15

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- 7217d7d: Export method `getSpecificationModuleFromCache` to allow loading the specification directly from the global cache.

## 1.32.14

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- 4bdced0: fix: usage of mem-fs-editor when creating application access instance

## 1.32.13

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- 985223a: fix loading i18n bundle for CAP projects

## 1.32.12

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- 45fe64e: feat: support reading path mappings for other types than application

## 1.32.11

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- 07725fe: Bump @sap/manifest version

## 1.32.10

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/ui5-config@0.29.10

## 1.32.9

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- 7c09c8e: New public method for `ApplicationAccess`
    - `readManifest` - reads and returns the parsed `manifest.json` file for the application.
    - `readFlexChanges` - reads and returns all Flex Changes (`*.change` files) associated with the application.
    - `readAnnotationFiles` - reads and returns all annotation files associated with the application's main service.
- 1c13c9c: fix: min cds version

## 1.32.8

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/ui5-config@0.29.9
    - @sap-ux/i18n@0.3.5

## 1.32.7

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- d895232: feat: add new API method `readFlexChanges` to read change files from a specified folder path

## 1.32.6

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- ea0a942: Improve function `refreshSpecificationDistTags` - prevent caching `specification-dist-tags.json` if an error is returned in the JSON from `npm view @sap/ux-specification dist-tags --json`

## 1.32.5

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- c5d7915: Improve method `getSpecification` - retry loading specification `specification-dist-tags.json` if the initial load contains an error.

## 1.32.4

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- Updated dependencies [9e94382]
    - @sap-ux/ui5-config@0.29.8

## 1.32.3

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/ui5-config@0.29.7
    - @sap-ux/i18n@0.3.4

## 1.32.2

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- Updated dependencies [d866995]
    - @sap-ux/ui5-config@0.29.6

## 1.32.1

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/ui5-config@0.29.5

## 1.32.0

_Released: 2025-09-19T00:44:48Z_

### Minor Changes

- f9b4afe: Enhanced the Project type with the capCustomPaths property to store information about custom paths in CAP projects. These custom paths should be considered during performance optimization checks.

## 1.31.0

_Released: 2025-09-18T07:30:28Z_

### Minor Changes

- c385a76: Enhanced the Project type with the capCustomPaths property to store information about custom paths in CAP projects. These custom paths should be considered during performance optimization checks.

## 1.30.14

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- Updated dependencies [8ccc4da]
    - @sap-ux/ui5-config@0.29.4

## 1.30.13

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/ui5-config@0.29.3

## 1.30.12

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- Updated dependencies [178dbea]
    - @sap-ux/ui5-config@0.29.2

## 1.30.11

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/i18n@0.3.3

## 1.30.10

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- Updated dependencies [43bc887]
    - @sap-ux/ui5-config@0.29.1

## 1.30.9

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- Updated dependencies [009143e]
    - @sap-ux/i18n@0.3.2

## 1.30.8

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- 4e0bd83: fix(deps): update dependency @ui5/manifest to v1.76.0

## 1.30.7

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- 58cdce6: fix: Windows path issue for CAP CDS projects

## 1.30.6

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- Updated dependencies [c0fa1d1]
    - @sap-ux/ui5-config@0.29.0

## 1.30.5

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- 7a4543e: fix: remove usage of static webapp folder

## 1.30.4

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- f75b89d: Get mock data server config from ui5 yaml file
- Updated dependencies [f75b89d]
    - @sap-ux/ui5-config@0.28.3

## 1.30.3

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- Updated dependencies [f9ea9e3]
    - @sap-ux/i18n@0.3.1

## 1.30.2

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- Updated dependencies [61ea5c0]
    - @sap-ux/ui5-config@0.28.2

## 1.30.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- Updated dependencies [5e0020b]
    - @sap-ux/ui5-config@0.28.1

## 1.30.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/ui5-config@0.28.0
    - @sap-ux/i18n@0.3.0

## 1.29.22

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- ea0e2c0: Use memFs if passed while application access creation

## 1.29.21

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- Updated dependencies [7590bc3]
    - @sap-ux/ui5-config@0.27.2

## 1.29.20

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- 294bbe3: code cleanup with help from copilot
- Updated dependencies [294bbe3]
    - @sap-ux/ui5-config@0.27.1

## 1.29.19

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/ui5-config@0.27.0

## 1.29.18

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- c3ebc82: fix: wrong convert preview-config prerequisites check for usage of cds-plugin-ui5

## 1.29.17

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- Updated dependencies [224494c]
    - @sap-ux/ui5-config@0.26.5

## 1.29.16

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/ui5-config@0.26.4

## 1.29.15

_Released: 2025-03-06T16:16:20Z_

### Patch Changes

- 1ce7fe9: Improve `getModule` to attempt module reinstallation if loading fails.

## 1.29.14

_Released: 2025-03-05T11:16:53Z_

### Patch Changes

- 3cc8f8a: fix: check files in srv folder of CAP project when srv folder contains subfolders

## 1.29.13

_Released: 2025-03-05T09:14:02Z_

### Patch Changes

- Updated dependencies [5817923]
    - @sap-ux/ui5-config@0.26.3

## 1.29.12

_Released: 2025-03-04T08:55:15Z_

### Patch Changes

- Updated dependencies [cf05ceb]
    - @sap-ux/i18n@0.2.3

## 1.29.11

_Released: 2025-02-28T15:10:48Z_

### Patch Changes

- 0f35b4b: ignore error thrown when no .library file found

## 1.29.10

_Released: 2025-02-27T14:15:03Z_

### Patch Changes

- Updated dependencies [4b8577f]
    - @sap-ux/i18n@0.2.2

## 1.29.9

_Released: 2025-02-27T08:22:17Z_

### Patch Changes

- c8c292c: Fix: method 'getCapModelAndServices' not returning 'odata-v4' services

## 1.29.8

_Released: 2025-02-17T13:42:22Z_

### Patch Changes

- c50e09f: Improve performance and fix code smells

## 1.29.7

_Released: 2025-02-13T10:58:34Z_

### Patch Changes

- 2c0d657: Export `getI18nBundles` function

## 1.29.6

_Released: 2025-02-07T19:58:32Z_

### Patch Changes

- Updated dependencies [ed8a9b9]
    - @sap-ux/ui5-config@0.26.2

## 1.29.5

_Released: 2025-02-05T17:08:20Z_

### Patch Changes

- Updated dependencies [78bc772]
    - @sap-ux/i18n@0.2.1

## 1.29.4

_Released: 2025-02-04T15:39:07Z_

### Patch Changes

- 29abc73: feat: support component type

## 1.29.3

_Released: 2025-01-30T10:04:50Z_

### Patch Changes

- 096b021: filter CAP services to include odata only

## 1.29.2

_Released: 2025-01-28T09:20:06Z_

### Patch Changes

- 93ef8c1: Improved `getWebappPath` for projects that has relative webapp path defined in ui5.yaml.

## 1.29.1

_Released: 2025-01-27T18:57:16Z_

### Patch Changes

- Updated dependencies [19aad96]
    - @sap-ux/ui5-config@0.26.1

## 1.29.0

_Released: 2025-01-16T02:22:29Z_

### Minor Changes

- 88bf030: Add optional mem-fs editor to function in project-access

## 1.28.10

_Released: 2024-12-17T15:31:53Z_

### Patch Changes

- e1edcd7: Make module caching more robust in case of failed installations

## 1.28.9

_Released: 2024-12-06T21:07:01Z_

### Patch Changes

- e93797a: Added the `convert` command to convert local preview files of a project to virtual files.

## 1.28.8

_Released: 2024-12-02T16:28:38Z_

### Patch Changes

- Updated dependencies [73475e5]
    - @sap-ux/ui5-config@0.26.0

## 1.28.7

_Released: 2024-11-18T20:38:37Z_

### Patch Changes

- Updated dependencies [1beac7e]
    - @sap-ux/ui5-config@0.25.2

## 1.28.6

_Released: 2024-11-08T08:58:34Z_

### Patch Changes

- fb26f92: Enhance RTA handling for variants-config command

## 1.28.5

_Released: 2024-11-05T21:46:19Z_

### Patch Changes

- Updated dependencies [6275288]
    - @sap-ux/ui5-config@0.25.1

## 1.28.4

_Released: 2024-11-05T13:50:29Z_

### Patch Changes

- 5a68903: adds new reference library sub generator

## 1.28.3

_Released: 2024-10-31T07:40:48Z_

### Patch Changes

- 42f13eb: **Fix**: Resolved an issue where running `npm install` after executing a create command would fail on Windows. This fix ensures that the installation process completes successfully across all platforms.

## 1.28.2

_Released: 2024-10-16T08:21:13Z_

### Patch Changes

- eb38e5b: refactor: Update variable declarations in getCapModelAndServices function

## 1.28.1

_Released: 2024-10-14T21:48:37Z_

### Patch Changes

- 64e037d: TBI - Optionally allow filtering CAP folder(s) to compile CAP model from

## 1.28.0

_Released: 2024-10-14T16:41:16Z_

### Minor Changes

- 15e6959: TBI - refactor validation on target folder in app inquirer

## 1.27.6

_Released: 2024-10-08T10:16:01Z_

### Patch Changes

- eb74890: Fix the bug for the app folder within CAP as the target folder for the new project.

## 1.27.5

_Released: 2024-10-02T14:28:15Z_

### Patch Changes

- a64a3a5: Alert and prevent from generating a Fiori application into a CAP project folder

## 1.27.4

_Released: 2024-09-23T10:02:33Z_

### Patch Changes

- Updated dependencies [484195d]
    - @sap-ux/ui5-config@0.25.0

## 1.27.3

_Released: 2024-09-18T14:01:49Z_

### Patch Changes

- 070182d: New public API method 'deleteCapApp', which allow delete application from CAP project

## 1.27.2

_Released: 2024-09-12T09:42:45Z_

### Patch Changes

- 09522df: Validates provided path does not contain a Fiori project, appropriate validation message displayed.

## 1.27.1

_Released: 2024-09-03T19:06:21Z_

### Patch Changes

- d962ce1: Move hasUI5CliV3 to project-access for common re-use

## 1.27.0

_Released: 2024-08-30T06:05:30Z_

### Minor Changes

- df29368: Method `createCapI18nEntries` - handle absolute path to cds file instead of relative path

### Patch Changes

- Updated dependencies [df29368]
    - @sap-ux/i18n@0.2.0

## 1.26.9

_Released: 2024-08-28T11:16:50Z_

### Patch Changes

- Updated dependencies [1a99abc]
    - @sap-ux/ui5-config@0.24.1

## 1.26.8

_Released: 2024-08-20T10:06:29Z_

### Patch Changes

- df6262e: fix: use manifest.json path as root for `i18n` folder

## 1.26.7

_Released: 2024-08-19T11:34:45Z_

### Patch Changes

- Updated dependencies [61721f2]
    - @sap-ux/ui5-config@0.24.0

## 1.26.6

_Released: 2024-08-12T10:50:52Z_

### Patch Changes

- 82aaea3: Parallelize filtering of applications by manifest path

## 1.26.5

_Released: 2024-08-08T07:33:51Z_

### Patch Changes

- cc16cbb: fix CAP CDS evironment e.g. loading cds jar dependencies

## 1.26.4

_Released: 2024-08-07T11:06:05Z_

### Patch Changes

- Updated dependencies [ac22b7e]
    - @sap-ux/i18n@0.1.1

## 1.26.3

_Released: 2024-08-01T18:27:11Z_

### Patch Changes

- 88c8bf6: new public/exported method "getCapServiceName" which returns CAP service name by passed datasource uri

## 1.26.2

_Released: 2024-08-01T17:28:17Z_

### Patch Changes

- e69db46: Upgrade fast-xml-parser

## 1.26.1

_Released: 2024-08-01T16:21:31Z_

### Patch Changes

- a986655: Revert "fix(#2173): consider variables in minUI5Version"

## 1.26.0

_Released: 2024-08-01T14:53:05Z_

### Minor Changes

- 518bf7e: Update CAP serviceInfo API handling

## 1.25.8

_Released: 2024-08-01T12:24:50Z_

### Patch Changes

- 99b7b5f: Fixed an issue where variables in minUI5Version were considered invalid

## 1.25.7

_Released: 2024-07-23T09:01:05Z_

### Patch Changes

- d549173: - Adjusts getMinUI5VersionAsArray so that semver valid check is included; the function now only returns valid versions.
    - Upgrade of @ui5/manifest to 1.66.0; adjustment of all components so that minimumUI5Version definitions as array are processed properly.

## 1.25.6

_Released: 2024-07-18T16:34:38Z_

### Patch Changes

- a9fac04: Caching promise to load global cds module:
    - When loading the global installed cds module is required, we call `cds --version` to locate the path to load from. As this call is quite expensive, so far, after the result was retrieved, the path was cached. Now, we already cache the promise waiting for the result and resolving to the loaded module.
    - When `loadGlobalCdsModule` was called a second time before the first execution was finished, by this, we can avoid a useless second expensive call to `cds --version`.
    - If your code is calling `loadGlobalCdsModule` (or any method using it) several times, you could possibly have observed sequential execution being faster than parallel execution. In that case you should consider to gain performance by changing to parallel execution now.

## 1.25.5

_Released: 2024-07-17T10:08:55Z_

### Patch Changes

- 421f3ca: fix: module-loader fails to install specification dependecy in '.fioritools' folder when user has 'node_modules' in user home folder

## 1.25.4

_Released: 2024-07-12T15:28:30Z_

### Patch Changes

- 173b5f2: export findCapProjectRoot, required by other modules

## 1.25.3

_Released: 2024-07-12T09:20:42Z_

### Patch Changes

- e7b9184: fix: outputs specification version when loading from cache

## 1.25.2

_Released: 2024-07-12T08:50:08Z_

### Patch Changes

- Updated dependencies [22e4ad8]
    - @sap-ux/ui5-config@0.23.1

## 1.25.1

_Released: 2024-07-10T11:59:21Z_

### Patch Changes

- 0f3cf6b: feat: Add path to specification

## 1.25.0

_Released: 2024-07-09T12:14:56Z_

### Minor Changes

- f076dd3: Add freestyle CAP app support.

## 1.24.0

_Released: 2024-07-09T08:05:42Z_

### Minor Changes

- 0ae685e: Add feature to cache node modules locally, consumed by specification

## 1.23.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/i18n@0.1.0
    - @sap-ux/ui5-config@0.23.0

## 1.22.4

_Released: 2024-07-03T10:48:46Z_

### Patch Changes

- 9ea58ad4: fix: Release version of @sap-ux/project-access with filterDataSourcesByType

## 1.22.3

_Released: 2024-06-26T13:30:18Z_

### Patch Changes

- Updated dependencies [1a1baeb0]
    - @sap-ux/ui5-config@0.22.10

## 1.22.2

_Released: 2024-06-25T14:41:22Z_

### Patch Changes

- 399d2ad8: adds new abap deploy config writer
- Updated dependencies [399d2ad8]
    - @sap-ux/ui5-config@0.22.9

## 1.22.1

_Released: 2024-06-18T15:06:09Z_

### Patch Changes

- Updated dependencies [a140cf8b]
    - @sap-ux/ui5-config@0.22.8

## 1.22.0

_Released: 2024-06-13T16:04:23Z_

### Minor Changes

- ad93a484: Update functions for package.json and manifest.json that keeps previous indentation.

## 1.21.2

_Released: 2024-06-12T15:20:44Z_

### Patch Changes

- Updated dependencies [9188fe8b]
    - @sap-ux/ui5-config@0.22.7

## 1.21.1

_Released: 2024-06-07T14:16:07Z_

### Patch Changes

- @sap-ux/ui5-config@0.22.6

## 1.21.0

_Released: 2024-06-04T12:43:36Z_

### Minor Changes

- 69b8d6de: Introduces enhanced functionality by returning CDS information, extracted during the prompt phase, and is made available for later use .

## 1.20.4

_Released: 2024-06-04T12:14:54Z_

### Patch Changes

- a7d78229: Added new functions for retrieving the minUI5Version(s) from manifest

## 1.20.3

_Released: 2024-05-31T13:42:35Z_

### Patch Changes

- Updated dependencies [f80a4256]
    - @sap-ux/i18n@0.0.7

## 1.20.2

_Released: 2024-05-29T14:07:16Z_

### Patch Changes

- 54c91c6d: Export method 'clearCdsModuleCache' to provide option to clear cds module cache for passed project root path.

## 1.20.1

_Released: 2024-05-27T13:04:53Z_

### Patch Changes

- Updated dependencies [3684195d]
    - @sap-ux/ui5-config@0.22.5

## 1.20.0

_Released: 2024-05-14T08:36:35Z_

### Minor Changes

- e3d2324c: Improvements for consumption

### Patch Changes

- Updated dependencies [e3d2324c]
    - @sap-ux/ui5-config@0.22.4

## 1.19.14

_Released: 2024-05-02T14:43:18Z_

### Patch Changes

- Updated dependencies [7f8105c7]
    - @sap-ux/ui5-config@0.22.3

## 1.19.13

_Released: 2024-04-26T19:12:20Z_

### Patch Changes

- 99bca62c: Add error code for cds mismatch

## 1.19.12

_Released: 2024-04-23T22:35:35Z_

### Patch Changes

- b7d95fb3: fix paths and config writers
- Updated dependencies [b7d95fb3]
    - @sap-ux/ui5-config@0.22.2

## 1.19.11

_Released: 2024-04-23T07:22:50Z_

### Patch Changes

- 4389c528: expose library types

## 1.19.10

_Released: 2024-04-18T07:12:06Z_

### Patch Changes

- f8e16120: Add missing fiori tools settings enum

## 1.19.9

_Released: 2024-04-17T07:44:37Z_

### Patch Changes

- ee76e47f: fix: get i18n bundles for CAPJava

## 1.19.8

_Released: 2024-04-15T19:27:29Z_

### Patch Changes

- Updated dependencies [03167a06]
    - @sap-ux/i18n@0.0.6

## 1.19.7

_Released: 2024-04-15T16:20:25Z_

### Patch Changes

- 98496d57: adds new module @sap-ux/ui5-library-reference-inquirer
- e3d2e003: Detect mismatching global and project installations of @sap/cds

## 1.19.6

_Released: 2024-04-04T14:37:58Z_

### Patch Changes

- f0e3263a: Adds missing constants entries, refactor duplicate constants, use project-access const instead

## 1.19.5

_Released: 2024-04-04T13:19:16Z_

### Patch Changes

- Updated dependencies [efa35ddd]
    - @sap-ux/ui5-config@0.22.1

## 1.19.4

_Released: 2024-03-27T09:13:31Z_

### Patch Changes

- 87c942e5: Remove setting of cds.root.

## 1.19.3

_Released: 2024-03-25T11:18:54Z_

### Patch Changes

- 89013210: Revert setting of cds.root

## 1.19.2

_Released: 2024-03-21T16:21:01Z_

### Patch Changes

- Updated dependencies [ec509c40]
    - @sap-ux/ui5-config@0.22.0

## 1.19.1

_Released: 2024-03-18T10:40:39Z_

### Patch Changes

- Updated dependencies [cc95c0a8]
    - @sap-ux/i18n@0.0.5

## 1.19.0

_Released: 2024-03-13T17:30:13Z_

### Minor Changes

- a4f00f7c: Remove setting of cds.root. Set the project in cds.load() instead.

## 1.18.0

_Released: 2024-03-11T09:22:39Z_

### Minor Changes

- e6da2117: adds iscapproject function

## 1.17.6

_Released: 2024-03-06T10:34:51Z_

### Patch Changes

- c381d32f: feat(project-access): detect libraries with `.library`

## 1.17.5

_Released: 2024-02-28T10:41:24Z_

### Patch Changes

- 33ec9ff9: fix: enhance `getI18nBundles` to be more tolerant

## 1.17.4

_Released: 2024-02-27T22:07:50Z_

### Patch Changes

- c15435b6: fix: remove engines pnpm from package.json
- Updated dependencies [c15435b6]
    - @sap-ux/ui5-config@0.21.1
    - @sap-ux/i18n@0.0.4

## 1.17.3

_Released: 2024-02-23T10:07:52Z_

### Patch Changes

- 2eda843d: feat(project-access): expose "toReferenceUri" in package interface

## 1.17.2

_Released: 2024-02-19T10:29:40Z_

### Patch Changes

- 76ce5c2f: fix: expose getI18nPropertiesPaths and export types for browser in @sap-ux/i18n
- Updated dependencies [76ce5c2f]
    - @sap-ux/i18n@0.0.3

## 1.17.1

_Released: 2024-02-15T08:46:21Z_

### Patch Changes

- 86da13e3: Add i18n support
- Updated dependencies [86da13e3]
    - @sap-ux/i18n@0.0.2

## 1.17.0

_Released: 2024-01-31T16:38:48Z_

### Minor Changes

- 236146b4: Add retrieval of project structure

## 1.16.3

_Released: 2024-01-18T17:29:05Z_

### Patch Changes

- e6f454ab: Fix for detecting apps that are part of CAP

## 1.16.2

_Released: 2023-12-15T15:51:00Z_

### Patch Changes

- d5b99a28: cds.root is now set from passed project root

## 1.16.1

_Released: 2023-12-04T16:03:31Z_

### Patch Changes

- 20a4dbfc: Fix for classification of freestyle apps in CAP Java projects

## 1.16.0

_Released: 2023-11-28T18:07:24Z_

### Minor Changes

- f7382bd1: Add getAppType() and getProjectType()

## 1.15.5

_Released: 2023-11-22T17:04:27Z_

### Patch Changes

- f11f9b2c: fix(deps): update dependency @ui5/manifest to v1.61.0

## 1.15.4

_Released: 2023-11-22T08:53:28Z_

### Patch Changes

- Updated dependencies [3f977f21]
    - @sap-ux/ui5-config@0.21.0

## 1.15.3

_Released: 2023-11-21T14:35:03Z_

### Patch Changes

- a82759be: Fix for "TypeError: Cannot read properties of undefined (reading 'odata-v4')" which can occur when dynamically loading different @sap/cds verrsions

## 1.15.2

_Released: 2023-11-13T15:54:28Z_

### Patch Changes

- d7d52155: Find project root of adp by searching for package.json

## 1.15.1

_Released: 2023-11-08T16:33:21Z_

### Patch Changes

- e4821c0f: SonarCloud code smells

## 1.15.0

_Released: 2023-11-07T15:51:52Z_

### Minor Changes

- b458bf43: Adding functions getCdsFiles(), getCdsRoots(), getCdsServices()

## 1.14.0

_Released: 2023-10-19T12:06:19Z_

### Minor Changes

- 1aa0fc43: Drop NodeJS 16 support, current supported versions NodeJS 18 and 20.

### Patch Changes

- Updated dependencies [1aa0fc43]
    - @sap-ux/ui5-config@0.20.0

## 1.13.8

_Released: 2023-10-17T08:28:48Z_

### Patch Changes

- @sap-ux/ui5-config@0.19.5

## 1.13.7

_Released: 2023-10-09T17:37:13Z_

### Patch Changes

- Updated dependencies [65010b09]
    - @sap-ux/ui5-config@0.19.4

## 1.13.6

_Released: 2023-09-20T13:13:51Z_

### Patch Changes

- 63c698a8: chore - fix publishing of modules missed in failed release build
- Updated dependencies [63c698a8]
    - @sap-ux/ui5-config@0.19.3

## 1.13.5

_Released: 2023-09-19T15:51:30Z_

### Patch Changes

- Updated dependencies [3137514f]
    - @sap-ux/ui5-config@0.19.2

## 1.13.4

_Released: 2023-09-19T14:02:55Z_

### Patch Changes

- Updated dependencies [7c8a6946]
    - @sap-ux/ui5-config@0.19.1

## 1.13.3

_Released: 2023-09-18T08:45:35Z_

### Patch Changes

- 7fd593f0: fix(deps): update dependency @ui5/manifest to v1.59.0

## 1.13.2

_Released: 2023-08-31T09:49:30Z_

### Patch Changes

- 164d52b5: chore(deps): update dependency vscode-uri to v3.0.7

## 1.13.1

_Released: 2023-08-25T16:47:26Z_

### Patch Changes

- 56dc4c59: Fix for leading slashes on Windows

## 1.13.0

_Released: 2023-08-24T14:57:26Z_

### Minor Changes

- d13264b3: Add function to search for CAP project roots in local folders or workspace

## 1.12.1

_Released: 2023-08-16T16:12:40Z_

### Patch Changes

- f880ea76: fix for async function definition

## 1.12.0

_Released: 2023-08-15T21:07:23Z_

### Minor Changes

- 6feb0cea: Add fallback to load @sap/cds from any module location

## 1.11.2

_Released: 2023-08-11T09:14:46Z_

### Patch Changes

- Updated dependencies [375ca861]
    - @sap-ux/ui5-config@0.19.0

## 1.11.1

_Released: 2023-08-09T07:11:57Z_

### Patch Changes

- 88861559: Fix for module loading after installation

## 1.11.0

_Released: 2023-07-28T15:06:29Z_

### Minor Changes

- 1c267b37: Adding getMtaPath(appRoot: string, fs: Editor) utility function. It helps to identify if the input Fiori app is part of a MTA project or not.

## 1.10.2

_Released: 2023-07-25T07:27:48Z_

### Patch Changes

- c18f957a: add readonly for WorkspaceFolder usage

## 1.10.1

_Released: 2023-07-19T19:28:10Z_

### Patch Changes

- 95a8daae: Ignore leading or trailing slashes when searching for services in CAP project

## 1.10.0

_Released: 2023-07-14T05:10:40Z_

### Minor Changes

- ff74ee09: Add functionality to convert CDS into EDMX

## 1.9.1

_Released: 2023-07-11T16:39:53Z_

### Patch Changes

- 5ab0638f: Fix "getCapModelAndServices" for CDS v7

## 1.9.0

_Released: 2023-07-11T13:11:34Z_

### Minor Changes

- 42b1de7b: Add utils method for getting absolute and reference uri for cap resources

## 1.8.4

_Released: 2023-06-27T14:58:54Z_

### Patch Changes

- 4ba13898: Chore - update devDeps, fix lint issues, adjust rimraf.
- Updated dependencies [4ba13898]
    - @sap-ux/ui5-config@0.18.2

## 1.8.3

_Released: 2023-06-26T15:34:40Z_

### Patch Changes

- Updated dependencies [d9355692]
    - @sap-ux/ui5-config@0.18.1

## 1.8.2

_Released: 2023-06-21T06:38:48Z_

### Patch Changes

- Updated dependencies [59863d93]
    - @sap-ux/ui5-config@0.18.0

## 1.8.1

_Released: 2023-06-12T06:59:29Z_

### Patch Changes

- 25911701: Fix for 'promises must be awaited' sonar issues
- Updated dependencies [25911701]
    - @sap-ux/ui5-config@0.17.1

## 1.8.0

_Released: 2023-06-07T13:09:23Z_

### Minor Changes

- 61f4ecc7: Add cds-plugin-ui5 to CAP project

## 1.7.0

_Released: 2023-06-01T08:16:47Z_

### Minor Changes

- 31207b95: abstract ui5-app-writer functions into appropriate modules

### Patch Changes

- Updated dependencies [31207b95]
    - @sap-ux/ui5-config@0.17.0

## 1.6.0

_Released: 2023-05-30T17:03:55Z_

### Minor Changes

- 71a06864: Add path to manifest.appdescr_variant to search results of search for adaptation projects

## 1.5.1

_Released: 2023-05-29T07:32:41Z_

### Patch Changes

- 7ed591a8: properly handle "@sap/cds" dynamic import

## 1.5.0

_Released: 2023-05-19T22:36:46Z_

### Minor Changes

- d80f6f34: Add findFioriArtifacts() to allow searching for apps, adaptation projects, extension projects, and libraries

## 1.4.0

_Released: 2023-05-16T15:00:27Z_

### Minor Changes

- f50c3517: Add getCapEnvironment() to allow getting project specific configuration

## 1.3.1

_Released: 2023-04-26T14:34:08Z_

### Patch Changes

- 100248f3: fix(security): upgrade yaml
- Updated dependencies [100248f3]
    - @sap-ux/ui5-config@0.16.6

## 1.3.0

_Released: 2023-03-24T14:54:37Z_

### Minor Changes

- e7614e5: Add `readUi5Yaml` to read ui5.yaml files

### Patch Changes

- Updated dependencies [e7614e5]
    - @sap-ux/ui5-config@0.16.5

## 1.2.0

_Released: 2023-03-10T15:06:00Z_

### Minor Changes

- f8022a8: Add getAppLanguage to detect used app programming language JavaScript or TypeScript

## 1.1.3

_Released: 2023-02-24T09:50:41Z_

### Patch Changes

- 8c45841: Fixed silent mode throwing an error when sapuxRequired was set to true

## 1.1.2

_Released: 2023-02-23T13:56:23Z_

### Patch Changes

- d350038: chore - TypeScript 4.9.4 upgrade
- Updated dependencies [d350038]
    - @sap-ux/ui5-config@0.16.4

## 1.1.1

_Released: 2023-02-17T07:56:11Z_

### Patch Changes

- @sap-ux/ui5-config@0.16.3

## 1.1.0

_Released: 2023-02-15T08:55:18Z_

### Minor Changes

- 470275c: Add option for findProjectRoot function to not throw errors when no match is found

## 1.0.6

_Released: 2023-02-10T14:09:06Z_

### Patch Changes

- ed04f6f: chore(open-ux-tools) Upgrade Dev Dependencies and fix Audit issues
- Updated dependencies [ed04f6f]
    - @sap-ux/ui5-config@0.16.2

## 1.0.5

_Released: 2023-02-03T05:15:28Z_

### Patch Changes

- 8cc76b5: chore: consume App Descriptor (manifest.json) types from @ui5/manifest

## 1.0.4

_Released: 2022-12-13T19:12:25Z_

### Patch Changes

- e49be41: Init modules to add, update, remove features

## 1.0.3

_Released: 2022-12-05T07:50:58Z_

### Patch Changes

- 070d8dc: Upgrade Decode URI Component to fix potential Denial of Service vulnerability
- Updated dependencies [070d8dc]
    - @sap-ux/ui5-config@0.16.1

## 1.0.2

_Released: 2022-11-04T17:06:16Z_

### Patch Changes

- Updated dependencies [d760b69]
    - @sap-ux/ui5-config@0.16.0

## 1.0.1

_Released: 2022-10-21T07:04:47Z_

### Patch Changes

- @sap-ux/ui5-config@0.15.4

## 1.0.0

### Major Changes

- 11c8f5d: Adding module

### Patch Changes

- Updated dependencies [11c8f5d]
    - @sap-ux/ui5-config@0.15.3
