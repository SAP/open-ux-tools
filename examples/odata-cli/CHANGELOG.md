# @sap-ux/odata-cli

## 1.0.25

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.2.0

## 1.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.11 → 2.1.12

## 1.0.23

### Patch Changes

#### Dependency Updates

- Align dotenv 18.0.10, sanitize-html 2.18.2, semver 7.8.6 across workspace [[1c198fc](https://github.com/SAP/open-ux-tools/commit/1c198fc7dbc6169e1101bf8c7552ae1008bc0c0e)]

## 1.0.22

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/axios-extension 2.1.10 → 2.1.11

## 1.0.21

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.9 → 2.1.10

## 1.0.20

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.8 → 2.1.9

## 1.0.19

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.7 → 2.1.8

## 1.0.18

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.6 → 2.1.7
- @sap-ux/btp-utils 2.0.8 → 2.0.9

## 1.0.17

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.5 → 2.1.6

## 1.0.16

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.4 → 2.1.5

## 1.0.15

### Patch Changes

#### Dependency Updates

- Upgrade fast-xml-parser 5.10.1 → 5.11.2 [[ede63f6](https://github.com/SAP/open-ux-tools/commit/ede63f6d7f5958476bc311b6779a711bfeed12ac)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.3 → 2.1.4

## 1.0.14

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.2 → 2.1.3

## 1.0.13

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.1 → 2.1.2
- @sap-ux/btp-utils 2.0.6 → 2.0.7

## 1.0.12

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.1

## 1.0.11

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.10 → 2.1.0

## 1.0.10

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.9 → 2.0.10

## 1.0.9

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.8 → 2.0.9

## 1.0.8

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/axios-extension 2.0.7 → 2.0.8

## 1.0.7

### Patch Changes

#### Workspace Updates

- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/axios-extension 2.0.6 → 2.0.7
- @sap-ux/btp-utils 2.0.5 → 2.0.5

## 1.0.6

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.5 → 2.0.6
- @sap-ux/btp-utils 2.0.4 → 2.0.5

## 1.0.5

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.4 → 2.0.5
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/logger 1.0.1 → 1.0.2

## 1.0.4

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.3 → 2.0.4
- @sap-ux/btp-utils 2.0.2 → 2.0.3

## 1.0.3

### Patch Changes

- @sap-ux/axios-extension@2.0.3

## 1.0.2

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/axios-extension@2.0.2

## 1.0.1

### Patch Changes

- Updated dependencies [21a3de7]
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/logger@1.0.1

## 1.0.0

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
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/logger@1.0.0

## 0.17.66

### Patch Changes

- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/axios-extension@1.26.1
    - @sap-ux/btp-utils@1.2.1

## 0.17.65

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/logger@0.9.0

## 0.17.64

### Patch Changes

- Updated dependencies [50a8ba5]
    - @sap-ux/axios-extension@1.25.37
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/logger@0.8.6

## 0.17.63

### Patch Changes

- 21abda3: chore: upgrade fast-xml-parser 5.7.2 → 5.8.0 (fixes fast-xml-builder CVE-2025-47916)
- Updated dependencies [21abda3]
    - @sap-ux/axios-extension@1.25.36

## 0.17.62

### Patch Changes

- Updated dependencies [678a08e]
    - @sap-ux/axios-extension@1.25.35
    - @sap-ux/btp-utils@1.1.15

## 0.17.61

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/axios-extension@1.25.34

## 0.17.60

### Patch Changes

- 3945459: chore: upgrade fast-xml-parser 5.5.9 to 5.7.2 (security fix for XML comment/CDATA injection)
- Updated dependencies [3945459]
- Updated dependencies [3945459]
    - @sap-ux/axios-extension@1.25.33

## 0.17.59

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/axios-extension@1.25.32

## 0.17.58

### Patch Changes

- 67d1f8b: Bump dotenv and configure "quiet" option

## 0.17.57

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/axios-extension@1.25.31

## 0.17.56

### Patch Changes

- Updated dependencies [cc4450c]
    - @sap-ux/axios-extension@1.25.30
    - @sap-ux/btp-utils@1.1.13

## 0.17.55

### Patch Changes

- Updated dependencies [f1e4481]
- Updated dependencies [f1e4481]
    - @sap-ux/axios-extension@1.25.29
    - @sap-ux/logger@0.8.5
    - @sap-ux/btp-utils@1.1.12

## 0.17.54

### Patch Changes

- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/logger@0.8.4
    - @sap-ux/btp-utils@1.1.12

## 0.17.53

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/axios-extension@1.25.27

## 0.17.52

### Patch Changes

- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/logger@0.8.3

## 0.17.51

### Patch Changes

- Updated dependencies [c0e05ab]
    - @sap-ux/axios-extension@1.25.25

## 0.17.50

### Patch Changes

- Updated dependencies [a854433]
    - @sap-ux/axios-extension@1.25.24

## 0.17.49

### Patch Changes

- Updated dependencies [5d452e5]
    - @sap-ux/axios-extension@1.25.23
    - @sap-ux/btp-utils@1.1.10

## 0.17.48

### Patch Changes

- Updated dependencies [2d21925]
    - @sap-ux/axios-extension@1.25.22

## 0.17.47

### Patch Changes

- fdd57de: fix(deps): update dependency dotenv to v17
- Updated dependencies [7c06ef0]
    - @sap-ux/axios-extension@1.25.21

## 0.17.46

### Patch Changes

- Updated dependencies [45d4797]
    - @sap-ux/logger@0.8.2
    - @sap-ux/axios-extension@1.25.20
    - @sap-ux/btp-utils@1.1.9

## 0.17.45

### Patch Changes

- Updated dependencies [96e9b9e]
    - @sap-ux/axios-extension@1.25.19

## 0.17.44

### Patch Changes

- Updated dependencies [4af92b5]
    - @sap-ux/axios-extension@1.25.18

## 0.17.43

### Patch Changes

- ca2566b: Update fast-xml-parser

    Issue: #37278

- Updated dependencies [ca2566b]
    - @sap-ux/axios-extension@1.25.17

## 0.17.42

### Patch Changes

- Updated dependencies [c043712]
    - @sap-ux/axios-extension@1.25.16

## 0.17.41

### Patch Changes

- @sap-ux/axios-extension@1.25.15

## 0.17.40

### Patch Changes

- d57cc47: Update fast-xml-parser
- Updated dependencies [d57cc47]
    - @sap-ux/axios-extension@1.25.14

## 0.17.39

### Patch Changes

- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/axios-extension@1.25.13

## 0.17.38

### Patch Changes

- Updated dependencies [bda7356]
    - @sap-ux/axios-extension@1.25.12

## 0.17.37

### Patch Changes

- Updated dependencies [2fc459c]
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/btp-utils@1.1.8

## 0.17.36

### Patch Changes

- Updated dependencies [9f11dd2]
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/axios-extension@1.25.10

## 0.17.35

### Patch Changes

- 89175fe: fix(deps): update dependency fast-xml-parser to v5 [security]
- Updated dependencies [89175fe]
    - @sap-ux/axios-extension@1.25.9

## 0.17.34

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/axios-extension@1.25.8
    - @sap-ux/logger@0.8.1
    - @sap-ux/btp-utils@1.1.6

## 0.17.33

### Patch Changes

- Updated dependencies [0492325]
    - @sap-ux/axios-extension@1.25.7

## 0.17.32

### Patch Changes

- c707af1: fix(deps): update dependency dotenv to v16.6.1

## 0.17.31

### Patch Changes

- Updated dependencies [e111d0d]
    - @sap-ux/axios-extension@1.25.6

## 0.17.30

### Patch Changes

- Updated dependencies [2204ad3]
    - @sap-ux/axios-extension@1.25.5

## 0.17.29

### Patch Changes

- Updated dependencies [4e0f204]
    - @sap-ux/axios-extension@1.25.4

## 0.17.28

### Patch Changes

- Updated dependencies [14a1bc2]
    - @sap-ux/axios-extension@1.25.3

## 0.17.27

### Patch Changes

- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0
    - @sap-ux/axios-extension@1.25.2
    - @sap-ux/btp-utils@1.1.6

## 0.17.26

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/axios-extension@1.25.1
    - @sap-ux/logger@0.7.3
    - @sap-ux/btp-utils@1.1.6

## 0.17.25

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/axios-extension@1.25.0

## 0.17.24

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/axios-extension@1.24.6
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/logger@0.7.2

## 0.17.23

### Patch Changes

- 037a430: fix high severity Sonar issues
- Updated dependencies [037a430]
    - @sap-ux/axios-extension@1.24.5

## 0.17.22

### Patch Changes

- Updated dependencies [f71a139]
    - @sap-ux/axios-extension@1.24.4

## 0.17.21

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/axios-extension@1.24.3

## 0.17.20

### Patch Changes

- Updated dependencies [cfe9c13]
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/logger@0.7.1
    - @sap-ux/axios-extension@1.24.2

## 0.17.19

### Patch Changes

- Updated dependencies [3253294]
    - @sap-ux/axios-extension@1.24.1

## 0.17.18

### Patch Changes

- Updated dependencies [cdeb18b]
    - @sap-ux/axios-extension@1.24.0

## 0.17.17

### Patch Changes

- @sap-ux/axios-extension@1.23.1

## 0.17.16

### Patch Changes

- Updated dependencies [bacaf93]
    - @sap-ux/axios-extension@1.23.0

## 0.17.15

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/btp-utils@1.1.4

## 0.17.14

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/axios-extension@1.22.9

## 0.17.13

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/axios-extension@1.22.8
    - @sap-ux/btp-utils@1.1.2

## 0.17.12

### Patch Changes

- @sap-ux/axios-extension@1.22.7

## 0.17.11

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/axios-extension@1.22.6
    - @sap-ux/btp-utils@1.1.1

## 0.17.10

### Patch Changes

- Updated dependencies [9f10a60]
    - @sap-ux/axios-extension@1.22.5

## 0.17.9

### Patch Changes

- Updated dependencies [ffac61c]
    - @sap-ux/axios-extension@1.22.4

## 0.17.8

### Patch Changes

- Updated dependencies [f9ea9e3]
    - @sap-ux/axios-extension@1.22.3

## 0.17.7

### Patch Changes

- Updated dependencies [14214a3]
    - @sap-ux/axios-extension@1.22.2

## 0.17.6

### Patch Changes

- Updated dependencies [a9f1808]
    - @sap-ux/axios-extension@1.22.1

## 0.17.5

### Patch Changes

- Updated dependencies [aaf0c14]
    - @sap-ux/axios-extension@1.22.0

## 0.17.4

### Patch Changes

- Updated dependencies [b45093b]
    - @sap-ux/axios-extension@1.21.4

## 0.17.3

### Patch Changes

- Updated dependencies [4303f99]
    - @sap-ux/axios-extension@1.21.3

## 0.17.2

### Patch Changes

- Updated dependencies [61d4060]
    - @sap-ux/axios-extension@1.21.2

## 0.17.1

### Patch Changes

- Updated dependencies [2224d63]
    - @sap-ux/axios-extension@1.21.1

## 0.17.0

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/logger@0.7.0

## 0.16.14

### Patch Changes

- @sap-ux/axios-extension@1.20.3

## 0.16.13

### Patch Changes

- Updated dependencies [1a01c5e]
    - @sap-ux/axios-extension@1.20.2

## 0.16.12

### Patch Changes

- Updated dependencies [a3a43b2]
    - @sap-ux/axios-extension@1.20.1

## 0.16.11

### Patch Changes

- Updated dependencies [28c6594]
    - @sap-ux/axios-extension@1.20.0

## 0.16.10

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3
    - @sap-ux/axios-extension@1.19.3

## 0.16.9

### Patch Changes

- Updated dependencies [ced5edf]
    - @sap-ux/axios-extension@1.19.2

## 0.16.8

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/btp-utils@1.0.2

## 0.16.7

### Patch Changes

- Updated dependencies [aaa432a]
    - @sap-ux/axios-extension@1.19.0

## 0.16.6

### Patch Changes

- Updated dependencies [4fd3029]
    - @sap-ux/axios-extension@1.18.6

## 0.16.5

### Patch Changes

- Updated dependencies [65f15d9]
    - @sap-ux/btp-utils@1.0.1
    - @sap-ux/axios-extension@1.18.5

## 0.16.4

### Patch Changes

- Updated dependencies [9980073]
    - @sap-ux/btp-utils@1.0.0
    - @sap-ux/axios-extension@1.18.4

## 0.16.3

### Patch Changes

- Updated dependencies [df2d965]
    - @sap-ux/btp-utils@0.18.0
    - @sap-ux/axios-extension@1.18.3

## 0.16.2

### Patch Changes

- Updated dependencies [e516306]
    - @sap-ux/axios-extension@1.18.2

## 0.16.1

### Patch Changes

- Updated dependencies [1559aee]
    - @sap-ux/axios-extension@1.18.1

## 0.16.0

### Minor Changes

- 2e3c15e: Proper check for cloud ABAP systems

### Patch Changes

- Updated dependencies [2e3c15e]
    - @sap-ux/axios-extension@1.18.0

## 0.15.16

### Patch Changes

- Updated dependencies [cb54b44]
    - @sap-ux/btp-utils@0.17.2
    - @sap-ux/axios-extension@1.17.8

## 0.15.15

### Patch Changes

- Updated dependencies [727fd86]
    - @sap-ux/axios-extension@1.17.7

## 0.15.14

### Patch Changes

- Updated dependencies [2359524]
    - @sap-ux/btp-utils@0.17.1
    - @sap-ux/axios-extension@1.17.6

## 0.15.13

### Patch Changes

- @sap-ux/axios-extension@1.17.5

## 0.15.12

### Patch Changes

- Updated dependencies [a62ff25]
    - @sap-ux/btp-utils@0.17.0
    - @sap-ux/axios-extension@1.17.4

## 0.15.11

### Patch Changes

- Updated dependencies [8237f83]
    - @sap-ux/axios-extension@1.17.3

## 0.15.10

### Patch Changes

- Updated dependencies [3734fe8]
    - @sap-ux/btp-utils@0.16.0
    - @sap-ux/axios-extension@1.17.2

## 0.15.9

### Patch Changes

- Updated dependencies [7551316]
    - @sap-ux/axios-extension@1.17.1

## 0.15.8

### Patch Changes

- Updated dependencies [0120dda]
    - @sap-ux/axios-extension@1.17.0

## 0.15.7

### Patch Changes

- Updated dependencies [9bda640]
    - @sap-ux/axios-extension@1.16.7

## 0.15.6

### Patch Changes

- Updated dependencies [aa72f3c]
    - @sap-ux/axios-extension@1.16.6

## 0.15.5

### Patch Changes

- Updated dependencies [d3dafeb]
    - @sap-ux/btp-utils@0.15.2
    - @sap-ux/axios-extension@1.16.5

## 0.15.4

### Patch Changes

- Updated dependencies [9c8dc5c]
    - @sap-ux/axios-extension@1.16.4
    - @sap-ux/btp-utils@0.15.1

## 0.15.3

### Patch Changes

- Updated dependencies [0084205]
    - @sap-ux/axios-extension@1.16.3

## 0.15.2

### Patch Changes

- e69db46: Upgrade fast-xml-parser
- Updated dependencies [e69db46]
    - @sap-ux/axios-extension@1.16.2

## 0.15.1

### Patch Changes

- Updated dependencies [ad9b56d]
    - @sap-ux/axios-extension@1.16.1

## 0.15.0

### Minor Changes

- 3a878f3: Add support for abap cds view service generation

### Patch Changes

- Updated dependencies [3a878f3]
    - @sap-ux/axios-extension@1.16.0

## 0.14.1

### Patch Changes

- Updated dependencies [abf491a7]
    - @sap-ux/axios-extension@1.15.1

## 0.14.0

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/axios-extension@1.15.0
    - @sap-ux/btp-utils@0.15.0
    - @sap-ux/logger@0.6.0

## 0.13.4

### Patch Changes

- Updated dependencies [4492fe10]
    - @sap-ux/axios-extension@1.14.4

## 0.13.3

### Patch Changes

- Updated dependencies [d5d3626c]
    - @sap-ux/axios-extension@1.14.3

## 0.13.2

### Patch Changes

- Updated dependencies [65bfb244]
    - @sap-ux/axios-extension@1.14.2

## 0.13.1

### Patch Changes

- Updated dependencies [844e79c4]
    - @sap-ux/axios-extension@1.14.1

## 0.13.0

### Minor Changes

- 31cc53f8: Use new api endpoint for ui service generator

### Patch Changes

- Updated dependencies [31cc53f8]
    - @sap-ux/axios-extension@1.14.0

## 0.12.30

### Patch Changes

- Updated dependencies [869c1c0d]
    - @sap-ux/axios-extension@1.13.1

## 0.12.29

### Patch Changes

- Updated dependencies [b2ee99fc]
    - @sap-ux/axios-extension@1.13.0

## 0.12.28

### Patch Changes

- Updated dependencies [558891c2]
    - @sap-ux/axios-extension@1.12.6

## 0.12.27

### Patch Changes

- Updated dependencies [69282b7d]
    - @sap-ux/axios-extension@1.12.5

## 0.12.26

### Patch Changes

- Updated dependencies [6e3d4da4]
    - @sap-ux/axios-extension@1.12.4

## 0.12.25

### Patch Changes

- Updated dependencies [19ec0f01]
    - @sap-ux/axios-extension@1.12.3

## 0.12.24

### Patch Changes

- Updated dependencies [a41bbd95]
    - @sap-ux/axios-extension@1.12.2

## 0.12.23

### Patch Changes

- Updated dependencies [1b5f7442]
    - @sap-ux/axios-extension@1.12.1

## 0.12.22

### Patch Changes

- 312919ec: Add new adt services for ui service generation and publish
- Updated dependencies [312919ec]
    - @sap-ux/axios-extension@1.12.0

## 0.12.21

### Patch Changes

- Updated dependencies [9a32e102]
    - @sap-ux/btp-utils@0.14.4
    - @sap-ux/axios-extension@1.11.9

## 0.12.20

### Patch Changes

- Updated dependencies [56b77fd9]
    - @sap-ux/axios-extension@1.11.8

## 0.12.19

### Patch Changes

- Updated dependencies [31f5027c]
    - @sap-ux/axios-extension@1.11.7

## 0.12.18

### Patch Changes

- Updated dependencies [080e7b06]
    - @sap-ux/axios-extension@1.11.6

## 0.12.17

### Patch Changes

- Updated dependencies [1db4c60c]
    - @sap-ux/axios-extension@1.11.5

## 0.12.16

### Patch Changes

- 61b46bc8: Security upgrade fixes
- Updated dependencies [61b46bc8]
    - @sap-ux/axios-extension@1.11.4
    - @sap-ux/btp-utils@0.14.3

## 0.12.15

### Patch Changes

- Updated dependencies [811c4324]
    - @sap-ux/btp-utils@0.14.2
    - @sap-ux/axios-extension@1.11.3

## 0.12.14

### Patch Changes

- c15435b6: fix: remove engines pnpm from package.json
- Updated dependencies [c15435b6]
    - @sap-ux/axios-extension@1.11.2
    - @sap-ux/btp-utils@0.14.1
    - @sap-ux/logger@0.5.1

## 0.12.13

### Patch Changes

- Updated dependencies [efd2f6d4]
    - @sap-ux/axios-extension@1.11.1

## 0.12.12

### Patch Changes

- Updated dependencies [0f6e0e1b]
    - @sap-ux/axios-extension@1.11.0
    - @sap-ux/btp-utils@0.14.0

## 0.12.11

### Patch Changes

- Updated dependencies [64f9c513]
    - @sap-ux/axios-extension@1.10.2

## 0.12.10

### Patch Changes

- Updated dependencies [2e0b1a6d]
    - @sap-ux/logger@0.5.0
    - @sap-ux/axios-extension@1.10.1

## 0.12.9

### Patch Changes

- Updated dependencies [ecd5275d]
    - @sap-ux/axios-extension@1.10.0

## 0.12.8

### Patch Changes

- Updated dependencies [de8a4878]
    - @sap-ux/axios-extension@1.9.0
    - @sap-ux/btp-utils@0.13.0

## 0.12.7

### Patch Changes

- Updated dependencies [3000e8f4]
    - @sap-ux/axios-extension@1.8.1

## 0.12.6

### Patch Changes

- Updated dependencies [62232236]
    - @sap-ux/axios-extension@1.8.0

## 0.12.5

### Patch Changes

- Updated dependencies [286883cb]
    - @sap-ux/axios-extension@1.7.3
    - @sap-ux/btp-utils@0.12.1

## 0.12.4

### Patch Changes

- Updated dependencies [db918804]
    - @sap-ux/axios-extension@1.7.2

## 0.12.3

### Patch Changes

- Updated dependencies [fa4537b2]
    - @sap-ux/axios-extension@1.7.1

## 0.12.2

### Patch Changes

- Updated dependencies [aa2ff95b]
    - @sap-ux/axios-extension@1.7.0

## 0.12.1

### Patch Changes

- Updated dependencies [3cfaba52]
    - @sap-ux/axios-extension@1.6.1

## 0.12.0

### Minor Changes

- 1aa0fc43: Drop NodeJS 16 support, current supported versions NodeJS 18 and 20.

### Patch Changes

- Updated dependencies [1aa0fc43]
    - @sap-ux/axios-extension@1.6.0
    - @sap-ux/btp-utils@0.12.0
    - @sap-ux/logger@0.4.0

## 0.11.38

### Patch Changes

- 4052822f: Corrected license reference in package.json (no license change)
- Updated dependencies [4052822f]
    - @sap-ux/logger@0.3.9
    - @sap-ux/axios-extension@1.5.1

## 0.11.37

### Patch Changes

- Updated dependencies [d7492b53]
    - @sap-ux/axios-extension@1.5.0

## 0.11.36

### Patch Changes

- Updated dependencies [0760c9f8]
    - @sap-ux/axios-extension@1.4.8

## 0.11.35

### Patch Changes

- 63c698a8: chore - fix publishing of modules missed in failed release build
- Updated dependencies [63c698a8]
    - @sap-ux/axios-extension@1.4.7
    - @sap-ux/btp-utils@0.11.9
    - @sap-ux/logger@0.3.8

## 0.11.34

### Patch Changes

- Updated dependencies [7b156515]
    - @sap-ux/axios-extension@1.4.6

## 0.11.33

### Patch Changes

- Updated dependencies [01fa690e]
    - @sap-ux/axios-extension@1.4.5

## 0.11.32

### Patch Changes

- Updated dependencies [676f8ba0]
    - @sap-ux/axios-extension@1.4.4

## 0.11.31

### Patch Changes

- Updated dependencies [6e403f27]
    - @sap-ux/axios-extension@1.4.3

## 0.11.30

### Patch Changes

- Updated dependencies [29e71f68]
    - @sap-ux/axios-extension@1.4.2

## 0.11.29

### Patch Changes

- Updated dependencies [24e45780]
    - @sap-ux/axios-extension@1.4.1
    - @sap-ux/btp-utils@0.11.8

## 0.11.28

### Patch Changes

- Updated dependencies [d2fd9a58]
    - @sap-ux/axios-extension@1.4.0

## 0.11.27

### Patch Changes

- Updated dependencies [23059e62]
    - @sap-ux/axios-extension@1.3.6

## 0.11.26

### Patch Changes

- Updated dependencies [69b88bcc]
    - @sap-ux/axios-extension@1.3.5

## 0.11.25

### Patch Changes

- Updated dependencies [da6fbb04]
    - @sap-ux/axios-extension@1.3.4

## 0.11.24

### Patch Changes

- Updated dependencies [1599efac]
    - @sap-ux/axios-extension@1.3.3

## 0.11.23

### Patch Changes

- 4ba13898: Chore - update devDeps, fix lint issues, adjust rimraf.
- Updated dependencies [4ba13898]
    - @sap-ux/axios-extension@1.3.2
    - @sap-ux/btp-utils@0.11.7
    - @sap-ux/logger@0.3.7

## 0.11.22

### Patch Changes

- Updated dependencies [d9355692]
    - @sap-ux/axios-extension@1.3.1

## 0.11.21

### Patch Changes

- Updated dependencies [42dc7395]
    - @sap-ux/axios-extension@1.3.0

## 0.11.20

### Patch Changes

- 25911701: Fix for 'promises must be awaited' sonar issues
- Updated dependencies [25911701]
    - @sap-ux/axios-extension@1.2.8
    - @sap-ux/btp-utils@0.11.6
    - @sap-ux/logger@0.3.6

## 0.11.19

### Patch Changes

- e4f9748b: Upgrade vulnerable module fast-xml-parser
- Updated dependencies [e4f9748b]
    - @sap-ux/axios-extension@1.2.7

## 0.11.18

### Patch Changes

- Updated dependencies [2d279633]
    - @sap-ux/axios-extension@1.2.6

## 0.11.17

### Patch Changes

- Updated dependencies [aeb4cd83]
    - @sap-ux/axios-extension@1.2.5

## 0.11.16

### Patch Changes

- Updated dependencies [aeba5509]
    - @sap-ux/axios-extension@1.2.4

## 0.11.15

### Patch Changes

- Updated dependencies [31eb27c4]
    - @sap-ux/axios-extension@1.2.3

## 0.11.14

### Patch Changes

- Updated dependencies [fa94bfd6]
    - @sap-ux/axios-extension@1.2.2

## 0.11.13

### Patch Changes

- Updated dependencies [3d3d8c64]
    - @sap-ux/axios-extension@1.2.1

## 0.11.12

### Patch Changes

- Updated dependencies [c775d787]
    - @sap-ux/axios-extension@1.2.0

## 0.11.11

### Patch Changes

- Updated dependencies [0fa9c31e]
    - @sap-ux/axios-extension@1.1.0

## 0.11.10

### Patch Changes

- Updated dependencies [7fd2810]
    - @sap-ux/axios-extension@1.0.3

## 0.11.9

### Patch Changes

- Updated dependencies [8e059ae]
    - @sap-ux/axios-extension@1.0.2

## 0.11.8

### Patch Changes

- d350038: chore - TypeScript 4.9.4 upgrade
- Updated dependencies [d350038]
    - @sap-ux/axios-extension@1.0.1
    - @sap-ux/logger@0.3.5
    - @sap-ux/btp-utils@0.11.5

## 0.11.7

### Patch Changes

- Updated dependencies [77ac998]
    - @sap-ux/axios-extension@1.0.0

## 0.11.6

### Patch Changes

- ed04f6f: chore(open-ux-tools) Upgrade Dev Dependencies and fix Audit issues
- Updated dependencies [ed04f6f]
    - @sap-ux/axios-extension@0.14.1
    - @sap-ux/btp-utils@0.11.4
    - @sap-ux/logger@0.3.4

## 0.11.5

### Patch Changes

- Updated dependencies [3748963]
    - @sap-ux/axios-extension@0.14.0

## 0.11.4

### Patch Changes

- Updated dependencies [c6f4c8c]
    - @sap-ux/logger@0.3.3
    - @sap-ux/axios-extension@0.13.4

## 0.11.3

### Patch Changes

- Updated dependencies [b727719]
    - @sap-ux/axios-extension@0.13.3

## 0.11.2

### Patch Changes

- 5589854: Upgrade qs module and the modules using it because of a potential Denial of Service vulnerabity
- Updated dependencies [5589854]
    - @sap-ux/axios-extension@0.13.2

## 0.11.1

### Patch Changes

- 070d8dc: Upgrade Decode URI Component to fix potential Denial of Service vulnerability
- Updated dependencies [070d8dc]
    - @sap-ux/axios-extension@0.13.1
    - @sap-ux/btp-utils@0.11.3
    - @sap-ux/logger@0.3.2

## 0.11.0

### Minor Changes

- 9b9b3d7: - Changed TransportRequestService implementation and API for creating new transport request number.
    - New TransportRequestService API now requires two extra input parameters `packageName` and `appName`.

### Patch Changes

- Updated dependencies [9b9b3d7]
    - @sap-ux/axios-extension@0.13.0

## 0.10.20

### Patch Changes

- Updated dependencies [116ff5e]
    - @sap-ux/axios-extension@0.12.0

## 0.10.19

### Patch Changes

- Updated dependencies [703dc96]
    - @sap-ux/axios-extension@0.11.1

## 0.10.18

### Patch Changes

- Updated dependencies [f4ab2cd]
    - @sap-ux/axios-extension@0.11.0

## 0.10.17

### Patch Changes

- f3cbe4d: Remove dependency to i18n libraries in Yaml module
- Updated dependencies [f3cbe4d]
    - @sap-ux/axios-extension@0.10.3

## 0.10.16

### Patch Changes

- Updated dependencies [9820cef]
    - @sap-ux/axios-extension@0.10.2

## 0.10.15

### Patch Changes

- 5b487ef: chore - Apply linting to test folders and linting fixes
- Updated dependencies [5b487ef]
    - @sap-ux/axios-extension@0.10.1
    - @sap-ux/btp-utils@0.11.2
    - @sap-ux/logger@0.3.1

## 0.10.14

### Patch Changes

- Updated dependencies [8778cbd]
    - @sap-ux/axios-extension@0.10.0

## 0.10.13

### Patch Changes

- Updated dependencies [fac7a5a]
    - @sap-ux/axios-extension@0.9.8

## 0.10.12

### Patch Changes

- Updated dependencies [b8d5315]
    - @sap-ux/axios-extension@0.9.7
    - @sap-ux/btp-utils@0.11.1

## 0.10.11

### Patch Changes

- Updated dependencies [12e4686]
    - @sap-ux/axios-extension@0.9.6

## 0.10.10

### Patch Changes

- Updated dependencies [bc4cb3a]
    - @sap-ux/btp-utils@0.11.0
    - @sap-ux/logger@0.3.0
    - @sap-ux/axios-extension@0.9.5

## 0.10.9

### Patch Changes

- Updated dependencies [2896b77]
    - @sap-ux/axios-extension@0.9.4

## 0.10.8

### Patch Changes

- Updated dependencies [4342e1a]
    - @sap-ux/axios-extension@0.9.3

## 0.10.7

### Patch Changes

- Updated dependencies [d7b3e4f]
    - @sap-ux/axios-extension@0.9.2

## 0.10.6

### Patch Changes

- Updated dependencies [5710cfa]
    - @sap-ux/btp-utils@0.10.4
    - @sap-ux/axios-extension@0.9.1

## 0.10.5

### Patch Changes

- Updated dependencies [49dcf36]
    - @sap-ux/axios-extension@0.9.0

## 0.10.4

### Patch Changes

- 09c6eb5: chore(open-ux-tools) update .npmrc and devDependencies
- Updated dependencies [09c6eb5]
    - @sap-ux/axios-extension@0.8.1
    - @sap-ux/btp-utils@0.10.3
    - @sap-ux/logger@0.2.2

## 0.10.3

### Patch Changes

- Updated dependencies [732171b]
    - @sap-ux/axios-extension@0.8.0

## 0.10.2

### Patch Changes

- cc1c406: chore(open-ux-tools) ignore source map files when publishing to npm
- Updated dependencies [cc1c406]
    - @sap-ux/axios-extension@0.7.2
    - @sap-ux/btp-utils@0.10.2
    - @sap-ux/logger@0.2.1

## 0.10.1

### Patch Changes

- Updated dependencies [6f0f217]
    - @sap-ux/btp-utils@0.10.1
    - @sap-ux/axios-extension@0.7.1

## 0.10.0

### Minor Changes

- 6f51973: chore(open-ux-tools) Remove node 12 from the list of supported engines for all modules

### Patch Changes

- Updated dependencies [6f51973]
    - @sap-ux/axios-extension@0.7.0
    - @sap-ux/btp-utils@0.10.0
    - @sap-ux/logger@0.2.0

## 0.9.0

### Minor Changes

- 9864fb5: Add support for login with reentrance tickets

### Patch Changes

- Updated dependencies [9864fb5]
    - @sap-ux/axios-extension@0.6.0

## 0.8.4

### Patch Changes

- c70fd4d: chore(open-ux-tools) pnpm 7 and node 18 support.
- Updated dependencies [c70fd4d]
    - @sap-ux/axios-extension@0.5.2
    - @sap-ux/btp-utils@0.9.2
    - @sap-ux/logger@0.1.6

## 0.8.3

### Patch Changes

- Updated dependencies [815bf59]
    - @sap-ux/btp-utils@0.9.1
    - @sap-ux/axios-extension@0.5.1

## 0.8.2

### Patch Changes

- Updated dependencies [439b9d0]
    - @sap-ux/axios-extension@0.5.0

## 0.8.1

### Patch Changes

- Updated dependencies [9967c5f]
    - @sap-ux/axios-extension@0.4.0
    - @sap-ux/btp-utils@0.9.0
