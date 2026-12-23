# @sap-ux/ui-components

## 4.0.5

### Patch Changes

#### Release Date

2026-12-23

#### Features

- Add disabled tab style to UITabs setTabsStyle [[794e729](https://github.com/SAP/open-ux-tools/commit/794e729b3b095c8afa742045d6c04903890f2b7d)]

## 4.0.4

### Patch Changes

#### Release Date

2026-12-22

#### Bug Fixes

- Allow onRenderItem callbacks to pass modified props through to the default renderer in UIDropdown and UIComboBox [[1081149](https://github.com/SAP/open-ux-tools/commit/10811492413f9ab72f6f69e2c38f55b4dbe03c64)]

## 4.0.3

### Patch Changes

#### Release Date

2026-12-15

#### Bug Fixes

- Update Icons.tsx. Removed weird translate that somehow got into code. It moved the triangle to the left. [[6992b0f](https://github.com/SAP/open-ux-tools/commit/6992b0f54a8ac4714e7d493c3c6909b4d8501c92)]

## 4.0.2

### Patch Changes

#### Dependency Updates

- Upgrade dotenv 18.0.8→18.0.10, semver 7.8.5→7.8.6, sanitize-html 2.18.1→2.18.2, sanitize-filename 1.6.4→1.6.5, xml-formatter 3.7.0→3.7.1, fast-xml-validator 1.4.2→1.4.4, applicationinsights 3.17.0→3.17.1, @ui5/fs 4.0.6→4.0.7, @zowe/secrets-for-zowe-sdk 8.35.3→8.39.1, xpath 0.0.36→0.1.0 [[df4b038](https://github.com/SAP/open-ux-tools/commit/df4b038c7178d0e373aef0a7036b294c465eae8d)]

#### Release Date

2026-11-25

#### Dependency Updates

- Upgrade @sap/service-provider-apis 2.13.2→2.13.4, @fluentui/react 8.125.8→8.125.10, @langchain/mcp-adapters 2.0.1→2.0.3, @modelcontextprotocol/sdk 1.32.1→1.32.2 [[4b49abf](https://github.com/SAP/open-ux-tools/commit/4b49abf8d3b80759fc6ecfdc1a65f999523b3b15)]

## 4.0.1

### Patch Changes

#### Dependency Updates

- Upgrade uuid 11.1.1 → 14.0.3 [[0ade21d](https://github.com/SAP/open-ux-tools/commit/0ade21d80bbbe39fecb4681e4bd18cd3471a5264)]

## 4.0.0

### Major Changes

#### Release Date

2026-11-20

#### Bug Fixes

- Replace ReactDOM.render with createRoot in UIToggle; narrow peerDependencies react/react-dom to >=18 [[7952e31](https://github.com/SAP/open-ux-tools/commit/7952e3192861a3eb96f2f37e5cb09ed8a0701fd9)]

## 3.2.1

### Patch Changes

#### Release Date

2026-11-12

#### Features

- new UiIcons.FioriApp icon has been added [[d1377b8](https://github.com/SAP/open-ux-tools/commit/d1377b8d249e4fec9c3a4d48020376adb46383df)]

## 3.2.0

### Minor Changes

#### Release Date

2026-11-09

#### Features

- Add CheckboxGroup icon to UiIcons [[3cd86b7](https://github.com/SAP/open-ux-tools/commit/3cd86b7096d7b9fa54b57fc98d487e58925509f4)]

## 3.1.0

### Minor Changes

#### Release Date

2026-11-05

#### Features

- Add a new LinkingTo icon to UiIcons [[28edb94](https://github.com/SAP/open-ux-tools/commit/28edb94c6324bc2526374f7dfc4ddeb6e194038a)]

## 3.0.21

### Patch Changes

#### Release Date

2026-11-03

#### Bug Fixes

- Avoid double padding in UITooltip callout [[63814cf](https://github.com/SAP/open-ux-tools/commit/63814cfe24b07018f2d8515a3361084ecfadeca8)]

## 3.0.20

### Patch Changes

#### Release Date

2026-11-02

#### Dependency Updates

- Upgrade sanitize-html 2.17.7 → 2.18.1 [[05b1a43](https://github.com/SAP/open-ux-tools/commit/05b1a4300f69662ae1806c79d98369d9b9324b02)]

## 3.0.19

### Patch Changes

#### Dependency Updates

- Patch dependency updates (Oct 2026) — yaml 2.9.1, xpath 0.0.35, @xml-tools/ast 5.0.6, @xml-tools/parser 1.0.12, @sap-ux/annotation-converter 0.10.23, @sap-devx/feature-toggle-node 2.1.1, folder-hash 4.1.4, @fluentui/react 8.125.8 [[85d5e62](https://github.com/SAP/open-ux-tools/commit/85d5e62bcbc4f65601276277d028d340dc098eab)]

## 3.0.18

### Patch Changes

#### Release Date

2026-10-23

#### Bug Fixes

- Prevent the translation input callout from restoring focus to its button when a new i18n entry is created. Restoring focus pulled focus back into the host (e.g. a VS Code webview) and dismissed any host dialog opened in response, such as a QuickPick for selecting the target i18n file. [[b97d413](https://github.com/SAP/open-ux-tools/commit/b97d41343f85755ae21b387f12109fa612192e08)]

## 3.0.17

### Patch Changes

#### Release Date

2026-10-22

#### Dependency Updates

- Upgrade react-movable 2.5.4 → 3.4.1 [[5545002](https://github.com/SAP/open-ux-tools/commit/5545002e520272845923f57b7ae9a53f77acd9f3)]

## 3.0.16

### Patch Changes

#### Bug Fixes

- Resolve npm audit vulnerabilities — adm-zip 0.6.1, sanitize-html 2.17.7, @xmldom/xmldom 0.9.12, @sap/approuter 23.0.0, qs 6.16.0; add pnpm-workspace.yaml overrides for browserslist, hono, js-yaml, smol-toml, sharp, stream-json, csv-parse, pacote, and others; upgrade @modelcontextprotocol/sdk to 1.32.1 (GHSA-6qxp-vccf-f47h) [[33b98a5](https://github.com/SAP/open-ux-tools/commit/33b98a54ec2f1e2d937cdcd068017c76cc230080)]

## 3.0.15

## 3.0.14

### Patch Changes

#### Release Date

2026-08-31

#### Bug Fixes

- Remove empty space in UIFlexibleTable actions column when reorder or delete actions are not rendered [[8ee2690](https://github.com/SAP/open-ux-tools/commit/8ee2690f3d00e6d0ce5b3cbd2e880ebb2a012208)]

## 3.0.13

### Patch Changes

#### Release Date

2026-08-26

#### Bug Fixes

- Update UIIcon import to use direct path instead of barrel to avoid circular resolution [[ef7c4b4](https://github.com/SAP/open-ux-tools/commit/ef7c4b4cce828fff70c10389bd58f6f02179d10d)]

## 3.0.12

### Patch Changes

#### Release Date

2026-08-26

#### Features

- Add shared CSS variables for the UI spacing scale [[f044e50](https://github.com/SAP/open-ux-tools/commit/f044e50fb85f83baac12fcac96e5453bd6da6f7a)]

## 3.0.11

### Patch Changes

#### Release Date

2026-08-17

#### Bug Fixes

- Align ValidationWarning icon circle with Info, Success and Warning icons by shifting circle and checkmark 1px right [[50c09b5](https://github.com/SAP/open-ux-tools/commit/50c09b507035c9876f4d098cfa4294864d73e0e8)]

## 3.0.10

### Patch Changes

#### Release Date

2026-08-11

#### Bug Fixes

- UIButtons - menu open shortcut(alt + arrow down) does not propagate event which leads to issue that focus is left from button. Allow to propagate event [[830573e](https://github.com/SAP/open-ux-tools/commit/830573e1da6ec7e3768f8b1c58f70513ef269d29)]

## 3.0.9

### Patch Changes

#### Release Date

2026-07-24

#### Dependency Updates

- Upgrade sanitize-html 2.17.5 → 2.17.6 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

## 3.0.8

### Patch Changes

#### Release Date

2026-07-22

#### Dependency Updates

- Reformat source files after prettier 3.8.4 → 3.9.5 upgrade [[e07b300](https://github.com/SAP/open-ux-tools/commit/e07b3009552002d60344dbd46fee5b957b054f03)]

## 3.0.7

### Patch Changes

#### Release Date

2026-07-20

#### Bug Fixes

- Override Fluent UI TextField validation message styles - remove border-radius and animation, add negative margin-top and dynamic border-top color per message type (error/warning/info) [[c8741b3](https://github.com/SAP/open-ux-tools/commit/c8741b3f8a925ad3a8be8a701920af9e0c8b6bbf)]

## 3.0.6

### Patch Changes

#### Release Date

2026-07-07

#### Features

- use new vscode variable '--vscode-button-secondaryBorder' for secondary buttons [[647b8d2](https://github.com/SAP/open-ux-tools/commit/647b8d2ad5560f78f85bb146b9cae7549536bb81)]

## 3.0.5

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

## 3.0.4

### Patch Changes

#### Dependency Updates

- Upgrade patch-level dependencies [[aed328d](https://github.com/SAP/open-ux-tools/commit/aed328da8a5c93e226c58e4d7dc14c7c82756259)]

## 3.0.3

_Released: 2026-06-10T07:55:58Z_

### Patch Changes

- a1235d6: feat: add ValidationWarning icon to UiIcons

## 3.0.2

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)

## 3.0.1

_Released: 2026-06-03T10:37:52Z_

### Patch Changes

- 21cadc3: fix: use VSCode cornerRadius CSS variables instead of hardcoded border-radius values in buttons, callouts, dialogs and toggle

## 3.0.0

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

## 2.2.5

_Released: 2026-05-29T09:10:40Z_

### Patch Changes

- b0a922a: fix(UITranslationButton): use onCancel for callout onDismiss instead of onToggleCallout

## 2.2.4

_Released: 2026-05-27T08:56:54Z_

### Patch Changes

- bc315f0: chore: use VSCode cornerRadius CSS variables instead of hardcoded border-radius values

## 2.2.3

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- 01b70ca: chore: upgrade sanitize-html 2.17.3 → 2.17.4 (GHSA-rpr9-rxv7-x643)
- a97d926: fix(ui-components): upgrade sanitize-html 2.17.3 → 2.17.4 to resolve critical XSS vulnerability (GHSA-mjxr-4v3x-q3m4)

## 2.2.2

_Released: 2026-05-22T06:20:19Z_

### Patch Changes

- 882d45b: Fixed UIDropdown background overflowing past rounded borders.

## 2.2.1

_Released: 2026-05-15T10:52:26Z_

### Patch Changes

- 742d896: Fixed missing local-variable box shadow for dropdown menus in UICombobox, UIDropdown.

## 2.2.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

## 2.1.16

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates

## 2.1.15

_Released: 2026-05-11T17:25:40Z_

### Patch Changes

- 189ad98: UISections/UISplitter: Updated resize splitter UI and set `UISplitterLayoutType.Compact` as the default `splitterLayoutType`.

## 2.1.14

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- 678a08e: chore: upgrade uuid 11.1.0 → 11.1.1 (GHSA-w5hq-g745-h8pq buffer bounds check fix)

## 2.1.13

_Released: 2026-05-06T14:01:23Z_

### Patch Changes

- 7f8a712: Adjust toolbar border and separator color variables

## 2.1.12

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- c160401: fix: SONAR issues

## 2.1.11

_Released: 2026-04-22T14:26:13Z_

### Patch Changes

- f77f003: fix(deps): update dependency sanitize-html to v2.17.3 [security]

## 2.1.10

_Released: 2026-04-14T21:37:37Z_

### Patch Changes

- 4357b0b: generate opa5 tests from app info

## 2.1.9

_Released: 2026-04-01T10:25:12Z_

### Patch Changes

- 9357457: fix(ui-components): add inline code block styling for VS Code webviews

## 2.1.8

_Released: 2026-03-31T17:04:36Z_

### Patch Changes

- 10f83b6: UIActionButton, UIDefaultButton - adjust `min height` after latest Fluent UI update

## 2.1.7

_Released: 2026-03-31T10:49:34Z_

### Patch Changes

- f101671: Add line-height to UITranslationInput text

## 2.1.6

_Released: 2026-03-31T08:19:05Z_

### Patch Changes

- 6b622e0: error, warning, info boxes have rounded corners

## 2.1.5

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(ui-components): upgrade @testing-library/jest-dom 5.17.0 → 6.9.1; upgrade sass-loader 13→16, style-loader 3→4, css-loader 6→7; implement custom jsdom env for writable window.location

## 2.1.4

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(ui-components): upgrade runtime dependencies (@fluentui/react 8.125.5, sanitize-html 2.17.2)

## 2.1.3

_Released: 2026-03-24T09:40:46Z_

### Patch Changes

- 7f2689f: `UITranslationInput` - removed unnecessary <span> elements and left-aligned message content.

## 2.1.2

_Released: 2026-03-16T13:36:45Z_

### Patch Changes

- addfdee: Add `GoToData` icon to `UiIcons` enum and `initIcons()` function

## 2.1.1

_Released: 2026-03-16T12:21:56Z_

### Patch Changes

- 59c6ac3: `UITranslationInput` — new property `invertedCalloutTheme` to toggle between normal and inverted callout styles. Default is `false`. Previously `invertedCalloutTheme` was applied by default.

## 2.1.0

_Released: 2026-03-16T09:52:00Z_

### Minor Changes

- 24bd091: feat(ui-component): add form, form field and mighty pen icons

## 2.0.3

_Released: 2026-03-12T15:14:05Z_

### Patch Changes

- 12b8b2e: Change icon color to use default color variable

## 2.0.2

_Released: 2026-03-05T15:09:36Z_

### Patch Changes

- 5d458c7: fix(deps): update dependency uuid to v13

## 2.0.1

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- 14d8ab3: fix(deps): update dependency babel-loader to v10

## 2.0.0

_Released: 2026-03-04T12:59:11Z_

### Major Changes

- c4839f5: update border radius for UI components to improve consistency

## 1.27.10

_Released: 2026-03-03T11:24:48Z_

### Patch Changes

- 88a1f57: fix(deps): update dependency storybook to v8.6.17 [security]

## 1.27.9

_Released: 2026-02-24T13:51:51Z_

### Patch Changes

- 4e6c4d5: Update of Icons - `SidePanelRight`, `Edit`, `Trash`, `Add`, `Filter`

## 1.27.8

_Released: 2026-02-23T23:44:05Z_

### Patch Changes

- 4d381b7: fix(deps): update dependencies [react]

## 1.27.7

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- cc1c422: fix(deps): update dependency npm-run-all2 to v8

## 1.27.6

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- 5deb976: Dropdowns and contextual menus: update header item style in dropdown list
- d8a39ce: fix(deps): update dependency sanitize-html to v2.17.1

## 1.27.5

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- a22d236: fix(deps): update dependency sanitize-html to v2.17.0

## 1.27.4

_Released: 2026-02-10T21:03:43Z_

### Patch Changes

- 3795bb2: Add Node.js engine requirement (>=20.x)

## 1.27.3

_Released: 2026-02-06T13:45:47Z_

### Patch Changes

- b990534: UIFlexibleTable. Large cell content in flexible table items no longer shifts the other column to the right.

## 1.27.2

_Released: 2026-01-16T11:48:02Z_

### Patch Changes

- 26dde65: UIComboBox: Fixed an issue where hidden options became visible after search.

## 1.27.1

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- e111d0d: fix sonar issues

## 1.27.0

_Released: 2025-12-30T13:15:47Z_

### Minor Changes

- f9f119d: Added icon StarBig which is a 24x24 start icon

## 1.26.19

_Released: 2025-12-19T12:55:00Z_

### Patch Changes

- 87a6696: UIIconButton. Issue on MacOS(in VSCode) - tooltips does not appear on icon buttons

## 1.26.18

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues

## 1.26.17

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.

## 1.26.16

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues

## 1.26.15

_Released: 2025-11-11T14:10:21Z_

### Patch Changes

- afb4be5: Update building block icon svg

## 1.26.14

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md

## 1.26.13

_Released: 2025-10-15T14:30:03Z_

### Patch Changes

- 6debb89: style update for disabled combobox option

## 1.26.12

_Released: 2025-10-10T08:12:15Z_

### Patch Changes

- 4c448a7: UIDialog: updated interface to support multiple elements within the footer

## 1.26.11

_Released: 2025-10-01T14:21:20Z_

### Patch Changes

- 7f652f3: Update Icons for Page and Building Block

## 1.26.10

_Released: 2025-08-19T15:08:38Z_

### Patch Changes

- 904f8e3: Change Help Action icon to blue.

## 1.26.9

_Released: 2025-08-01T17:01:04Z_

### Patch Changes

- e660064: add an alert red color uidefaultbutton

## 1.26.8

_Released: 2025-06-23T14:13:34Z_

### Patch Changes

- 282f30e: feat(ui-components) add icon check

## 1.26.7

_Released: 2025-06-20T07:40:14Z_

### Patch Changes

- a4e81fc: UIDialog: Override FluentUI overlay background with VSCode theme variable

## 1.26.6

_Released: 2025-06-13T11:42:58Z_

### Patch Changes

- 12faf8b: feat(ui-components) add icon pdf and word

## 1.26.5

_Released: 2025-05-30T12:59:04Z_

### Patch Changes

- 5b4af69: UIComboBox: Add support for external (backend) search with example in Storybook

## 1.26.4

_Released: 2025-05-19T15:23:07Z_

### Patch Changes

- 739045a: feat(ui-components) export pivot

## 1.26.3

_Released: 2025-04-28T05:54:02Z_

### Patch Changes

- 46c775f: Icons update. Update icons "SwitchOff" and "SwitchOn"

## 1.26.2

_Released: 2025-04-22T16:27:34Z_

### Patch Changes

- 077eae5: feat(ui-components): UIIcons. Add new icon "Shift"

## 1.26.1

_Released: 2025-04-17T14:55:33Z_

### Patch Changes

- 698b7e3: Fixes space between empty table and Add button.

## 1.26.0

_Released: 2025-03-31T13:28:17Z_

### Minor Changes

- e21805c: The icons <i>SwitchOff</i> and <i>SwitchOn</i> were standardized to 16×16 size. The UIToggle component was adjusted to use these icons.

## 1.25.0

_Released: 2025-03-31T12:27:46Z_

### Minor Changes

- 1c276ac: Remove font-family definitions from individual components and apply it globally.

## 1.24.12

_Released: 2025-03-14T19:30:43Z_

### Patch Changes

- 3a01535: UISections. Issue with window resize hiding section on fullscreen toggle event

## 1.24.11

_Released: 2025-03-12T23:05:41Z_

### Patch Changes

- 21292ad: Feat(UI components): issue #32314 - UITranslationInput inverted theme

## 1.24.10

_Released: 2025-03-12T08:27:36Z_

### Patch Changes

- 17847f9: UISections. Error `Cannot read properties of undefined (reading 'size')` is throws for section on initial rendering

## 1.24.9

_Released: 2025-03-06T11:37:39Z_

### Patch Changes

- 3190a55: UISections. Fixed incorrect position calculations when hiding sections with three or more sections present.

## 1.24.8

_Released: 2025-03-05T14:45:32Z_

### Patch Changes

- 8568e6b: feat: Info Center for different type of messages

## 1.24.7

_Released: 2025-03-04T09:51:37Z_

### Patch Changes

- 8b27155: UIToggle: Avoid triggering change when click happens on whitespace between label and toggle switch button

## 1.24.6

_Released: 2025-02-28T12:18:07Z_

### Patch Changes

- 689f1b8: UIIcons. Add new icon "DataSparkle"

## 1.24.5

_Released: 2025-02-18T13:23:57Z_

### Patch Changes

- b410041: fix(ui-components): UIButtonAction set margin left icon to zero

## 1.24.4

_Released: 2025-02-18T11:24:40Z_

### Patch Changes

- 1215e5b: fix(ui-components): UIButtonAction underline in normal mode

## 1.24.3

_Released: 2025-02-11T13:17:16Z_

### Patch Changes

- ec30d25: Update Icons.tsx

    Shrunken down info icon

## 1.24.2

_Released: 2025-01-27T11:41:12Z_

### Patch Changes

- dd34d62: UI accessability improvements for disabled elements and in quick action list

## 1.24.1

_Released: 2025-01-14T15:34:10Z_

### Patch Changes

- 7b5e3b9: UISections: Recalculate section sizes when external prop sizes change.

## 1.24.0

_Released: 2025-01-09T16:10:30Z_

### Minor Changes

- f48bfa0: This update introduces hover styles for the UIToggle component's thumb when in a checked state. It improves the visual feedback for users interacting with the toggle.

## 1.23.0

_Released: 2024-12-20T09:13:58Z_

### Minor Changes

- c570683: Unified the size-property in the UIToggle component. Fixed padding issues throughout the component. Fixed icon display issues during component mounting.

## 1.22.3

_Released: 2024-12-19T10:24:13Z_

### Patch Changes

- 81a5351: Add export for `setIconOptions` method from `@fluentui/react`

## 1.22.2

_Released: 2024-12-17T17:15:28Z_

### Patch Changes

- 318477a: Add missing exports:
    - `UIChoiceGroup` - export interface `IChoiceGroup`
    - `UIList` - export interfaces `UIGroup`, `UIGroupedListProps`, `UIGroupHeaderProps`, `UIGroupRenderProps`
    - `UILoader` - export enum `UISpinnerSize `
    - `UIStack` - export component `UIStack`
    - focus utility functions - export method `isElementTabbable`

## 1.22.1

_Released: 2024-12-17T08:02:28Z_

### Patch Changes

- 0fd924b: Adding a workaround for FluentUI not setting aria-invalid correctly for ComboBoxes

## 1.22.0

_Released: 2024-12-16T14:46:46Z_

### Minor Changes

- 0f9d186: Added new SVG icons: SwitchOff and SwitchOn.
  Enhanced the UIToggle component by adding visual indicators to display the switch status.

## 1.21.4

_Released: 2024-12-10T13:07:23Z_

### Patch Changes

- d167a73: Enhancements to UISections: Supports resizing with three or more sections.

## 1.21.3

_Released: 2024-12-02T12:10:17Z_

### Patch Changes

- bb0531d: Introduce a new 'Manage' icon to the UIIcons component. This enhancement expands the icon library, allowing for more diversified icon usage in UI components.

## 1.21.2

_Released: 2024-11-19T15:25:45Z_

### Patch Changes

- 2a72ad2: chore - Fix audit issues

## 1.21.1

_Released: 2024-11-15T09:46:36Z_

### Patch Changes

- 32191dd: UITranslationInput. Screen readers read the resolved translation tooltip/title of UITranslationInput as part of the screen reader speech, displaying it as 'Value: ... Translation: ...'.

## 1.21.0

_Released: 2024-11-11T09:33:19Z_

### Minor Changes

- 25b90b5: UIComboBox: New property "customSearchFilter" allows passing a custom filter function to apply additional filtering logic on top of the default search.

## 1.20.4

_Released: 2024-11-11T08:02:21Z_

### Patch Changes

- 1c8b59f: Fix UITreeDropdown change callback being triggered twice on first selection:
    1. First call with empty value
    2. Second call with selected value

## 1.20.3

_Released: 2024-10-29T12:32:46Z_

### Patch Changes

- e9e1e4d: Add aria-label for UIFlexibleTable Add Row Button

## 1.20.2

_Released: 2024-10-28T20:28:02Z_

### Patch Changes

- 9d06579: UITextInput, UIComboBox, UIDropdown, and UIChoiceGroup: Do not announce 'asterisk' on screen readers for required labels

## 1.20.1

_Released: 2024-10-25T05:28:32Z_

### Patch Changes

- f7c606c: UIComboBox/UIDropdown:
  Fixed an issue where `calloutCollisionTransformation` gets overwritten when external listeners are passed for the following props:
    - calloutProps.preventDismissOnEvent
    - calloutProps.layerProps.onLayerDidMount
    - calloutProps.layerProps.onLayerWillUnmount

## 1.20.0

_Released: 2024-10-23T17:57:31Z_

### Minor Changes

- ae2a993: UICombobox: Added new property 'searchByKeyEnabled' to allow searching by the option's "key" in addition to "text".

## 1.19.0

_Released: 2024-10-18T13:47:38Z_

### Minor Changes

- ea18bcb: Added new API method `initTheme` to override default Fluent UI styles, removing `-webkit-font-smoothing: antialiased`.

## 1.18.11

_Released: 2024-10-15T21:45:56Z_

### Patch Changes

- b403459: fix(ui-components): #2140 - fix dropdown vertical align input field

## 1.18.10

_Released: 2024-10-15T16:25:45Z_

### Patch Changes

- 9e9daa4: UIComboBox, UIDropdown: Allow extending 'calloutProps' instead of overwriting.

## 1.18.9

_Released: 2024-10-11T10:01:35Z_

### Patch Changes

- 4c6f92c: feat(ui-c): add UIsetIconOptions and UIunregisterIcons

## 1.18.8

_Released: 2024-10-10T17:50:56Z_

### Patch Changes

- b669796: UIComboBox and UIDropdown support custom renderers for dropdown items via the `onRenderOption` and `onRenderItem` properties

## 1.18.7

_Released: 2024-10-10T05:24:04Z_

### Patch Changes

- e65bb7f: Update style for UICallout

## 1.18.6

_Released: 2024-10-07T09:17:53Z_

### Patch Changes

- 64aacf2: Sass warning about deprecate usage of '/' for division outside of calc

## 1.18.5

_Released: 2024-10-04T15:21:13Z_

### Patch Changes

- 93f8a83: chore - upgrade typescript 5.6.2

## 1.18.4

_Released: 2024-09-23T13:16:17Z_

### Patch Changes

- 195d758: Applied missing styles for the disabled state of UILink.

## 1.18.3

_Released: 2024-09-20T13:10:30Z_

### Patch Changes

- 89ec1c3: Uitable a11y fix: The `:focus` style should have been added to the column header cells (not to the header row).

## 1.18.2

_Released: 2024-09-20T07:56:40Z_

### Patch Changes

- 1fdac94: UITable. Fix for react warning 'Each child in a list should have a unique "key" prop'

## 1.18.1

_Released: 2024-09-19T18:22:44Z_

### Patch Changes

- 15c57bc: fix(ui-c): accessibility updates for uitable

## 1.18.0

_Released: 2024-09-11T11:29:10Z_

### Minor Changes

- a492b41: Provide the ability to pass any props to UITreeDropdown input.

## 1.17.9

_Released: 2024-08-30T10:03:37Z_

### Patch Changes

- ea0674c: UIContextualMenu.getUIcontextualMenuCalloutStyles - change parameter from `props?: IContextualMenuProps` to `styles?: IStyleFunctionOrObject<IContextualMenuStyleProps, IContextualMenuStyles>` and make parameter as optional

## 1.17.8

_Released: 2024-08-29T16:31:35Z_

### Patch Changes

- b124873: UIContextualMenu.getUIContextualMenuItemStyles - make `props` param optional

## 1.17.7

_Released: 2024-08-29T09:14:28Z_

### Patch Changes

- 73f905f: Added optional `tabIndex` property for UISplitter component.

## 1.17.6

_Released: 2024-08-23T17:49:39Z_

### Patch Changes

- 7710aa5: chore upgrade @fluentui/react@8.120.5

## 1.17.5

_Released: 2024-08-20T14:24:47Z_

### Patch Changes

- 128a3dc: UIDefaultButton. Regression after context menu enhancements - ArrowDown icon always rendered for button

## 1.17.4

_Released: 2024-08-20T07:11:53Z_

### Patch Changes

- ee7aeb8: Layout types for UIContextualMenu and consider underline prop for UILink

## 1.17.3

_Released: 2024-08-07T08:31:04Z_

### Patch Changes

- 0084205: chore: update sanitize-html and transitive dependencies

## 1.17.2

_Released: 2024-08-01T18:27:11Z_

### Patch Changes

- 88c8bf6: export interface for UISelectableOption(ISelectableOption from fluent-ui) which support generic type for "data" property

## 1.17.1

_Released: 2024-07-19T09:48:06Z_

### Patch Changes

- 9b7f144: adjust storybook after stroybook update from "7.6.18" to "8.1.11"

## 1.17.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

## 1.16.3

_Released: 2024-06-19T15:00:35Z_

### Patch Changes

- ccd9256d: Update Icons.tsx
  Icon16/ThumbsUp Icon16/ThumbsDown

## 1.16.2

_Released: 2024-06-12T06:02:01Z_

### Patch Changes

- 915e7d0c: UIContextualMenu. Wrong visualisation of menu item without text when menu contains at least one menu item with icon

## 1.16.1

_Released: 2024-05-24T11:49:12Z_

### Patch Changes

- 33f1df85: Update build in themes(`dark`, `light`, `hcb`) by syncing from latest VSCode 1.89.1

## 1.16.0

_Released: 2024-05-24T11:31:34Z_

### Minor Changes

- 43b0ebdd: Buttons. New property 'transparent' for UIDefaultButton and minor coloring styles correction

## 1.15.15

_Released: 2024-05-23T08:33:43Z_

### Patch Changes

- fcc980f9: Save icon update
  Icon was in wrong position for some reason, so I've recentered it.

## 1.15.14

_Released: 2024-05-22T12:24:05Z_

### Patch Changes

- 833718a0: Update Icons.tsx
  New icons for dev efforts

## 1.15.13

_Released: 2024-04-18T08:13:44Z_

### Patch Changes

- 494fd0f1: fix: UISections splitter resize issue after window resize

## 1.15.12

_Released: 2024-04-10T10:44:28Z_

### Patch Changes

- 8b0e0418: Fixed styling for disabled UICheckbox.

## 1.15.11

_Released: 2024-04-10T08:23:35Z_

### Patch Changes

- f3acc1c6: Security upgrade fixes - `webpack-dev-middleware` from `6.1.1` to `6.1.3`

## 1.15.10

_Released: 2024-03-21T16:21:01Z_

### Patch Changes

- edc3a166: UIComboBox. Extender 'isLoading' property with option to set loading within combobox input.

## 1.15.9

_Released: 2024-03-18T09:37:44Z_

### Patch Changes

- d188f765: Upgrading version of `sanitize-html` due to medium priority security issue

## 1.15.8

_Released: 2024-03-05T08:49:15Z_

### Patch Changes

- 75653b31: UIIconButton. Some icons(which are not 16x16) are not centered within UIIconButton

## 1.15.7

_Released: 2024-03-01T08:32:54Z_

### Patch Changes

- 942b8f2f: Fixes for SonarQube issues:
    1. Prefer using nullish coalescing operator (`??`) instead of a logical or (`||`), as it is a safer operator.
    1. Refactor this code to not use nested template literals.
    1. Remove this property or method or refactor "Class", as "method" is not used inside component body
    1. Move this component definition out of the parent component and pass data as props.
    1. The signature '(from: number, length?: number | undefined): string' of 'text.substr' is deprecated.
    1. Mark the props of the component as read-only.
    1. Make this public static property readonly.
    1. Prefer using an optional chain expression instead, as it's more concise and easier to read.
    1. '{property}' is deprecated.
    1. Unnecessary use of boolean literals in conditional expression.
    1. useState call is not destructured into value + setter pair
    1. Remove this commented out code.

## 1.15.6

_Released: 2024-02-29T16:43:58Z_

### Patch Changes

- f6f7111c: UIIconButton. Apply vscode theme variables for UIIconButton when 'checked' property is set as 'true'

## 1.15.5

_Released: 2024-02-22T09:27:36Z_

### Patch Changes

- 80fae216: Addition of Icon for App Info Page. Needed for new dev efforts

## 1.15.4

_Released: 2024-02-07T11:10:48Z_

### Patch Changes

- eb0b7b37: Chore - TypeScript 5 upgrade

## 1.15.3

_Released: 2024-02-02T15:43:24Z_

### Patch Changes

- 13dcde74: Update Icons.tsx to fix typo

## 1.15.2

_Released: 2024-02-02T10:28:13Z_

### Patch Changes

- ccf2767a: Update Icons - Expand/Collapse Groups & 3 Layout options (Layout Centre, Left. & Right)

## 1.15.1

_Released: 2024-02-02T09:59:19Z_

### Patch Changes

- 601f6389: fix: Allow to pass custom `data-*` attributes for `UISections`, `UISection`, `UIToolbar` and `UIToolbarColumn` components.

## 1.15.0

_Released: 2024-02-02T09:07:20Z_

### Minor Changes

- ea1ed433: feat: New component UIQuickNavigation to allow focus through groups using keyboard shortcuts

## 1.14.2

_Released: 2024-01-17T14:59:46Z_

### Patch Changes

- be152c6f: Add lightning icon

## 1.14.1

_Released: 2024-01-08T14:50:43Z_

### Patch Changes

- 17cd1c21: fix: UIDefaultButton. Apply VSCode border color(`--vscode-button-border`) to UIDefaultButton

## 1.14.0

_Released: 2023-12-20T08:23:38Z_

### Minor Changes

- 3ec4de4b: Fix: UIComboBox. Prevent caret jump on input value change and on autocomplete value click

## 1.13.5

_Released: 2023-12-05T11:08:26Z_

### Patch Changes

- 4f792c88: - add `ValidateInfo` icon
    - add `ValidateError` icon
    - add `ValidateWarning` icon

## 1.13.4

_Released: 2023-11-27T08:39:30Z_

### Patch Changes

- e47492f0: Reusable css variables and classes for common box shadows.
  Variables - `--ui-box-shadow-small`, `--ui-box-shadow-medium`, `--ui-box-shadow-large`.
  Classes - `ui-box-shadow-small `, `ui-box-shadow-medium`, `ui-box-shadow-large`.

## 1.13.3

_Released: 2023-11-23T10:14:35Z_

### Patch Changes

- 3473d4b0: UIFlexibleTable. New property "isTouchDragDisabled" which allows to disable drag/reordering of table rows where drag is initalized by touch events

## 1.13.2

_Released: 2023-11-23T08:28:39Z_

### Patch Changes

- f1221f2b: fix: UIContextualMenu. Border bottom is cut for UIContextualMenu in some zoom levels

## 1.13.1

_Released: 2023-11-20T17:17:06Z_

### Patch Changes

- cbae7aba: fix: UICallout. New property "focusTargetSiblingOnTabPress", which allows to focus next/previous element relative to target when Tab key is pressed using keyboard

## 1.13.0

_Released: 2023-11-13T06:40:18Z_

### Minor Changes

- c7d5b85c: UIDropdown, UIComboBox - new property "calloutCollisionTransformation" to improve interaction between multi-select dropdown and dialog action buttons(transformation makes dialog action buttons if its overlapped by dropdown menu)

## 1.12.5

_Released: 2023-11-10T12:55:49Z_

### Patch Changes

- ade42a17: add `bookbookmark` icon

## 1.12.4

_Released: 2023-11-10T12:35:38Z_

### Patch Changes

- f2b5e735: update `header` and `layout` icons

## 1.12.3

_Released: 2023-11-08T15:55:56Z_

### Patch Changes

- c53c31e3: Update Icons.tsx

## 1.12.2

_Released: 2023-11-08T11:34:34Z_

### Patch Changes

- 37f4e176: Parameterise UI Action Aallout border colour

## 1.12.1

_Released: 2023-11-07T16:44:29Z_

### Patch Changes

- 9896d6f4: add `footer` icon

## 1.12.0

_Released: 2023-11-07T15:22:31Z_

### Minor Changes

- 22a21267: UISplitButton update state on props change

## 1.11.21

_Released: 2023-11-01T17:43:17Z_

### Patch Changes

- 95f951f9: styling changes for UIActionCallout

## 1.11.20

_Released: 2023-11-01T09:50:49Z_

### Patch Changes

- 767e1c36: UIDialog, UICallout, UIContextualMenu, dropdown menus - apply border radius. 4px for UIDialog and UICallout. 2px for contextual and dropdown menus

## 1.11.19

_Released: 2023-10-16T15:58:45Z_

### Patch Changes

- a6de5157: Fixed SonarQube issue: "setState" should use a callback when referencing the previous state

## 1.11.18

_Released: 2023-10-04T14:33:48Z_

### Patch Changes

- 80b95469: fix(ui-components): fix focus state for the split button

## 1.11.17

_Released: 2023-10-04T07:26:58Z_

### Patch Changes

- 38d70e31: UIList. Fix - ListProps interface is extended from fluent-ui IGroupedListProps

## 1.11.16

_Released: 2023-10-03T14:55:12Z_

### Patch Changes

- 2039c789: UIFlexibleTable. Fix - impossible to scroll with touch when user touches disabled row.

## 1.11.15

_Released: 2023-10-03T13:11:03Z_

### Patch Changes

- a1c0d41f: UITextField. Fix - apply font family using vscode variable to UITextField input.

## 1.11.14

_Released: 2023-09-21T11:59:35Z_

### Patch Changes

- 67179f36: chore(deps): update storybook monorepo to v7.4.3

## 1.11.13

_Released: 2023-09-20T13:13:51Z_

### Patch Changes

- 63c698a8: chore - fix publishing of modules missed in failed release build

## 1.11.12

_Released: 2023-09-19T15:51:30Z_

### Patch Changes

- a77300c4: chore(uic): re-fix the sleep function tests

## 1.11.11

_Released: 2023-09-19T15:06:34Z_

### Patch Changes

- 0dbad1b8: chore(deps): update dependency typescript to v4.9.5

## 1.11.10

_Released: 2023-09-19T13:39:12Z_

### Patch Changes

- 777d9d9d: chore(deps): update babel dependencies

## 1.11.9

_Released: 2023-09-19T13:00:35Z_

### Patch Changes

- de3bc3d5: chore(deps): update storybook monorepo to v7.4.2

## 1.11.8

_Released: 2023-09-18T08:45:35Z_

### Patch Changes

- 6ab0976e: fix(uitable): fix waitFor function

## 1.11.7

_Released: 2023-09-13T14:04:14Z_

### Patch Changes

- 93f711c7: 2px border radius is applied for input, dropdown, button components.

## 1.11.6

_Released: 2023-09-12T17:23:46Z_

### Patch Changes

- 50bf49ac: chore(deps): update storybook to v7.4.1

## 1.11.5

_Released: 2023-09-12T16:40:08Z_

### Patch Changes

- 30fc4a11: feat(ui-components) add createref as props to UICreateSelect

## 1.11.4

_Released: 2023-09-07T08:37:05Z_

### Patch Changes

- 27f9cdf9: feat(ui-components) add the noOptionsMessage to UICreateSelect

## 1.11.3

_Released: 2023-09-06T13:33:28Z_

### Patch Changes

- 540c38c2: feat(ui-components) add UICreateSelect component

## 1.11.2

_Released: 2023-09-06T08:50:59Z_

### Patch Changes

- 4c2eef88: UIFlexibleTable. Text of column title is not fully visible

## 1.11.1

_Released: 2023-08-31T05:42:02Z_

### Patch Changes

- b9320dbf: update devDependencies

## 1.11.0

_Released: 2023-08-24T08:34:02Z_

### Minor Changes

- cb80467e: feat: add GoLeft and GoRight icons

## 1.10.0

_Released: 2023-08-22T08:06:32Z_

### Minor Changes

- c908acf2: feat(562): update star icon and add history icon

## 1.9.0

_Released: 2023-08-15T06:52:37Z_

### Minor Changes

- 8577ffa4: Enhancements for DropdownMenues. UICombobox, UIDropdown and UIContextualMenu - support headers and separators. UIContextualMenu - support item text with icons(rendered on right).

## 1.8.5

_Released: 2023-08-09T18:54:10Z_

### Patch Changes

- d3e7d06b: Fixes for 'promises should not be misused' sonar bugs

## 1.8.4

_Released: 2023-07-05T15:04:04Z_

### Patch Changes

- deb06c73: `terminal` icon added

## 1.8.3

_Released: 2023-06-27T14:58:54Z_

### Patch Changes

- 4ba13898: Chore - update devDeps, fix lint issues, adjust rimraf.

## 1.8.2

_Released: 2023-06-12T06:59:29Z_

### Patch Changes

- 25911701: Fix for 'promises must be awaited' sonar issues

## 1.8.1

_Released: 2023-06-07T14:08:50Z_

### Patch Changes

- e315fd8a: fix: make icon positioning consistent in searchbox inputs

## 1.8.0

_Released: 2023-05-25T08:10:21Z_

### Minor Changes

- 5c34522c: fix on click logic

## 1.7.0

_Released: 2023-05-24T06:58:50Z_

### Minor Changes

- 8c3aecc6: update to ui action callout component

## 1.6.0

_Released: 2023-05-22T09:19:23Z_

### Minor Changes

- 14c4c34f: feat: update clipboard icons

## 1.5.1

_Released: 2023-05-16T13:02:55Z_

### Patch Changes

- 6b26d421: UITranslationInput. Generic type for "entries" property("I18nBundle" type) - generic type is used as parameter when "onShowExistingEntry" is called.

## 1.5.0

_Released: 2023-04-14T17:26:38Z_

### Minor Changes

- faa2fac3: feat(ui-components) add uiseparator to index

## 1.4.0

_Released: 2023-04-14T15:14:53Z_

### Minor Changes

- 3771a579: feat(ui-components) icons - separator - small btn

## 1.3.9

_Released: 2023-03-21T15:44:10Z_

### Patch Changes

- 28c472e: Addition of new icons- refresh, refreshsmall, expandnodes, contractnodes, contractnodessmall

## 1.3.8

_Released: 2023-03-21T13:54:41Z_

### Patch Changes

- 3a61b8d: Column ids added to the flexible table header row cells

## 1.3.7

_Released: 2023-03-17T14:46:48Z_

### Patch Changes

- 3d9e5ef: chore: upgrade webpack to version 5.76.0

## 1.3.6

_Released: 2023-03-07T16:30:24Z_

### Patch Changes

- 925a52c: UITranslationInput. Fix - allow to pass custom "title" when i18n entry resolved

## 1.3.5

_Released: 2023-02-23T13:56:23Z_

### Patch Changes

- d350038: chore - TypeScript 4.9.4 upgrade

## 1.3.4

_Released: 2023-02-22T16:47:58Z_

### Patch Changes

- f8c3fe5: Updated filter icon, as it was totally buggy

## 1.3.3

_Released: 2023-02-10T14:09:06Z_

### Patch Changes

- ed04f6f: chore(open-ux-tools) Upgrade Dev Dependencies and fix Audit issues

## 1.3.2

_Released: 2023-02-10T10:54:52Z_

### Patch Changes

- 59fc7a9: message sent icon added

## 1.3.1

_Released: 2023-02-10T07:53:56Z_

### Patch Changes

- 4418744: UITranslationInput. Rename accept button default text, add title to input with information about resolved i18n value

## 1.3.0

_Released: 2023-02-08T14:07:05Z_

### Minor Changes

- e007958: feat(21552): add generic combobox column type to UITable (ColumnControlType.UICombobox)

## 1.2.0

_Released: 2023-02-08T06:39:22Z_

### Minor Changes

- 92184eb: New component - UITranslationInput which provide UI to generate i18n key for entered text value

## 1.1.10

_Released: 2023-02-02T18:25:25Z_

### Patch Changes

- 2bac3c4: New icon Id tag

## 1.1.9

_Released: 2023-01-27T15:43:53Z_

### Patch Changes

- ce13abe: UITextInput. Background color issue for read only input field

## 1.1.8

_Released: 2023-01-26T08:02:13Z_

### Patch Changes

- b9b66e9: UIFlexibleTable. Fixed "undefined" error when "No data." row was clicked and dragged.

## 1.1.7

_Released: 2023-01-20T09:34:34Z_

### Patch Changes

- 2942309: fix(uic): fixes jumping cursor in editable table input

## 1.1.6

_Released: 2023-01-19T14:57:57Z_

### Patch Changes

- 2014255: Added warning icon with smiley style.

## 1.1.5

_Released: 2023-01-19T14:18:54Z_

### Patch Changes

- e415208: UIActionButton. Remove forced color for inner icon - icon will be taken from individual icon styles

## 1.1.4

_Released: 2023-01-17T12:19:27Z_

### Patch Changes

- 2447b96: New icons added for knowledge centre, Icon16/ Mission, Graduate, ClockShort, ClockMedium, ClockLong

## 1.1.3

_Released: 2023-01-13T15:07:08Z_

### Patch Changes

- dbfb2ae: UITextInput, UIComboBox, UIDropdown, UITreeDropdown. Support for "readonly" property

## 1.1.2

_Released: 2023-01-10T10:52:46Z_

### Patch Changes

- 1777aff: UIFlexibleTable. Added "grab" icon for cursor when table reordering is enabled. Cursor icon changes to "default" when reordering is disabled, "grabbing" icon is displayed if reordering is started.

## 1.1.1

_Released: 2022-12-23T10:30:44Z_

### Patch Changes

- 703989a: UIDialog. Enable animation for dialog open with new property "isOpenAnimated". Default value is "true".

## 1.1.0

_Released: 2022-12-16T16:34:40Z_

### Minor Changes

- 69260c3: Adds UIActionCallout

## 1.0.28

_Released: 2022-12-15T14:55:07Z_

### Patch Changes

- d19e72e: New 16 px and 12px icons added. 16px Icons: Link, Highlighter. 12px Icons: Key, Hide, Main Entity, Foreighn Key, Complex Type

## 1.0.27

_Released: 2022-12-07T19:19:11Z_

### Patch Changes

- e7d10c9: Storybook update

## 1.0.26

_Released: 2022-12-05T09:07:08Z_

### Patch Changes

- cedf427: UICombobox. Default value for property "openMenuOnClick" changed to "true". Additionally, property "openMenuOnClick" is not considered during key press handling - dropdown menu is opened on first key press.

## 1.0.25

_Released: 2022-12-05T07:50:58Z_

### Patch Changes

- 070d8dc: Upgrade Decode URI Component to fix potential Denial of Service vulnerability

## 1.0.24

_Released: 2022-11-22T13:02:32Z_

### Patch Changes

- cc04479: Upgrade loader-utils modules to fix known vulnerability

## 1.0.23

_Released: 2022-11-21T10:58:36Z_

### Patch Changes

- d6cb122: Changes to current icons and 2 new icons added. Expand and Collapse icons changed and CopyToClipboard and Warningsmall added

## 1.0.22

_Released: 2022-11-18T15:55:05Z_

### Patch Changes

- 3a8e205: feat(ui-components) - ui-treedropdown add error message handling

## 1.0.21

_Released: 2022-11-16T15:59:45Z_

### Patch Changes

- a1ec78c: New icon for Foreign Key and 2 new icons added - Guided Answers and Chat Bubbles

## 1.0.20

_Released: 2022-11-16T14:31:37Z_

### Patch Changes

- d5431e7: Update to Info icon svg made larger

## 1.0.19

_Released: 2022-11-14T15:56:45Z_

### Patch Changes

- 4ab13f2: UIFlexiblaTeble row reordering restricitions support, tooltips for cell and row headers and reordering actions

## 1.0.18

_Released: 2022-11-11T08:57:32Z_

### Patch Changes

- d893805: fix: transparent splitter issue, apply lost background color variable for splitter component

## 1.0.17

_Released: 2022-11-08T18:08:21Z_

### Patch Changes

- e4a9572: Update dependencies

## 1.0.16

_Released: 2022-10-28T14:40:51Z_

### Patch Changes

- 1f3d134: chore(uie): replace vscuie prefix in css vars with vscode

## 1.0.15

_Released: 2022-10-28T11:11:12Z_

### Patch Changes

- 57ed473: Add UIPersona

## 1.0.14

_Released: 2022-10-25T14:02:20Z_

### Patch Changes

- 4bdcbdc: Fix peer dependencies

## 1.0.13

_Released: 2022-10-21T07:04:47Z_

### Patch Changes

- f3cbe4d: Remove dependency to i18n libraries in Yaml module

## 1.0.12

_Released: 2022-10-19T15:58:11Z_

### Patch Changes

- 5becde5: New storybook story for UIMessageBar and cleanup in UIMessageBar component

## 1.0.11

_Released: 2022-10-13T10:35:19Z_

### Patch Changes

- 7c0ae60: Added CustomFPMPage icon

## 1.0.10

_Released: 2022-10-13T09:24:39Z_

### Patch Changes

- b5c89da: feat - new property "secondary" for UILink component

## 1.0.9

_Released: 2022-10-12T18:03:48Z_

### Patch Changes

- 41813bd: fix - Reversed logic for underline in plaintext links. It's now underlined by default, and on hover underline is removed.

## 1.0.8

_Released: 2022-10-12T07:27:09Z_

### Patch Changes

- 117ba24: chore(UI-Components) Export fluentui types used in UITable

## 1.0.7

_Released: 2022-10-11T14:43:28Z_

### Patch Changes

- 6f204c0: move devDependencies to dependencies

## 1.0.6

_Released: 2022-10-11T14:06:32Z_

### Patch Changes

- 5b487ef: chore - Apply linting to test folders and linting fixes

## 1.0.5

_Released: 2022-10-05T18:37:36Z_

### Patch Changes

- 0024d55: chore(ui-components) cherrypick UIDefaultButton fix tools-suite/pull/21665

## 1.0.4

_Released: 2022-10-04T15:02:00Z_

### Patch Changes

- a1a67b7: chore(ui-components) cherrypick UITable fix tools-suite/pull/21766

## 1.0.3

_Released: 2022-09-28T16:56:28Z_

### Patch Changes

- 583a009: Fixing eslint issues

## 1.0.2

_Released: 2022-09-28T12:37:23Z_

### Patch Changes

- cf49b22: update package dependencies

## 1.0.1

_Released: 2022-09-26T13:19:50Z_

### Patch Changes

- c4fffe0: sync ui-components

## 1.0.0

### Major Changes

- dd98509: New module @sap-ux/ui-components. Remove unused dependencies from @sap-ux/store.
