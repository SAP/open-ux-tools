# @sap-ux/adp-tooling

## 1.5.3

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.10 → 2.0.11
- @sap-ux/system-access 1.0.28 → 1.0.29
- @sap-ux/ui5-config 1.0.15 → 1.0.15
- @sap-ux/inquirer-common 1.1.1 → 1.1.2

## 1.5.2

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.35 → 1.0.36

## 1.5.1

### Patch Changes

#### Release Date

2026-12-18

#### Bug Fixes

- Exclude on-prem ABAP reentrance ticket systems from ADP system list (not supported in adaptation projects) [[5188269](https://github.com/SAP/open-ux-tools/commit/5188269e97c22a9b864a6f36de5b8d20a0ff7de7)]

#### Workspace Updates

- @sap-ux/store 2.0.9 → 2.0.10
- @sap-ux/system-access 1.0.27 → 1.0.28
- @sap-ux/ui5-config 1.0.14 → 1.0.15
- @sap-ux/odata-service-writer 1.0.35 → 1.0.36
- @sap-ux/project-access 2.3.10 → 2.3.11
- @sap-ux/inquirer-common 1.1.0 → 1.1.1
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/project-input-validator 1.0.34 → 1.0.35

## 1.5.0

### Minor Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.66 → 1.1.0

## 1.4.6

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.65 → 1.0.66

## 1.4.5

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.3.9 → 2.3.10
- @sap-ux/axios-extension 2.2.0 → 2.2.0
- @sap-ux/inquirer-common 1.0.64 → 1.0.65
- @sap-ux/odata-service-writer 1.0.34 → 1.0.35
- @sap-ux/project-input-validator 1.0.33 → 1.0.34
- @sap-ux/system-access 1.0.27 → 1.0.27

## 1.4.4

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.12 → 2.2.0
- @sap-ux/odata-service-writer 1.0.34 → 1.0.34
- @sap-ux/system-access 1.0.26 → 1.0.27
- @sap-ux/inquirer-common 1.0.63 → 1.0.64

## 1.4.3

### Patch Changes

#### Dependency Updates

- Upgrade js-yaml 4.3.1 → 5.5.0 [[1db2adf](https://github.com/SAP/open-ux-tools/commit/1db2adf622425851bca6e067821ed910f3e1fed9)]

#### Workspace Updates

- @sap-ux/ui5-config 1.0.13 → 1.0.14
- @sap-ux/project-access 2.3.8 → 2.3.9
- @sap-ux/project-input-validator 1.0.32 → 1.0.33
- @sap-ux/odata-service-writer 1.0.33 → 1.0.34
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/inquirer-common 1.0.62 → 1.0.63
- @sap-ux/system-access 1.0.26 → 1.0.26

## 1.4.2

### Patch Changes

#### Workspace Updates

- @sap-ux/i18n 1.0.8 → 1.0.9
- @sap-ux/project-access 2.3.7 → 2.3.8
- @sap-ux/axios-extension 2.1.12 → 2.1.12
- @sap-ux/inquirer-common 1.0.61 → 1.0.62
- @sap-ux/odata-service-writer 1.0.32 → 1.0.33
- @sap-ux/project-input-validator 1.0.31 → 1.0.32
- @sap-ux/system-access 1.0.26 → 1.0.26

## 1.4.1

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.11 → 2.1.12
- @sap-ux/project-input-validator 1.0.30 → 1.0.31
- @sap-ux/odata-service-writer 1.0.32 → 1.0.32
- @sap-ux/system-access 1.0.25 → 1.0.26
- @sap-ux/inquirer-common 1.0.60 → 1.0.61

## 1.4.0

### Minor Changes

#### Features

- Migrate TypeScript templates to v6 with bundler moduleResolution for future compatibility with TypeScript 7

    FIX: Enhanced cap-config-writer to also process the include array for CAP TypeScript projects [[e2fa8e1](https://github.com/SAP/open-ux-tools/commit/e2fa8e18cde5b8bc8146cf76460711a45a6b135f)]

## 1.3.3

### Patch Changes

#### Release Date

2026-12-02

#### Features

- Support adaptation editor RTA automation in an external browser tab through an HTTP relay in BAS.

    The relay supports CF and ABAP adaptation projects, with automatic opening through the matching Application Modeler launcher or manual opening of the returned editor URL. Login completes in the external tab, and RTA startup waits for editor readiness and outline synchronization. The relay is selected automatically in BAS and can be enabled locally with `SAP_FIORI_MCP_ADP_FORCE_AUTOOPEN=true`; normal desktop workflows continue to use Playwright.
    - Authenticate relay requests with a per-session token, track the owning browser document, and confirm a new document is ready after reload. Recover transient connections and lost result acknowledgements without replaying editor actions. Report result serialization failures as acknowledged errors so later actions remain available.
    - Bound UI5 action waits and track unresolved execution after timeouts or caller disconnections, blocking further editor actions while allowing shutdown.
    - Fetch OData metadata through the authenticated browser with bounded timeouts, sequential service requests, and per-service errors. Preserve file saving for large metadata and return structured errors for results exceeding the configurable transfer limit, which defaults to 10 MiB. Translate the registered local editor origin to its browser origin while rejecting unrelated origins.
    - Track editor processes throughout startup and shutdown, including pending launches and owned POSIX process groups after parent exit. Fail startup and attempt cleanup when BAS cannot expose a valid HTTPS editor URL.
    - Request browser-tab closure before independently stopping the editor server. Report unconfirmed server termination as an unsuccessful stop and provide manual-close guidance when browser closure is not acknowledged.
    - Resolve ABAP adaptation configuration from both `fiori-tools-preview` and `preview-middleware`, preserving the configured destination for merged manifests and base application resources.
    - Keep relay state scoped to each preview router through named request handlers, and document the browser-client helpers. [[2c5c8ac](https://github.com/SAP/open-ux-tools/commit/2c5c8ac40d75f1ade7345e743b85b810202f0a5b)]

## 1.3.2

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.9 → 2.0.10
- @sap-ux/axios-extension 2.1.10 → 2.1.11
- @sap-ux/inquirer-common 1.0.59 → 1.0.60
- @sap-ux/nodejs-utils 1.0.16 → 1.0.17
- @sap-ux/system-access 1.0.24 → 1.0.25
- @sap-ux/odata-service-writer 1.0.32 → 1.0.32

## 1.3.1

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.9 → 2.1.10
- @sap-ux/odata-service-writer 1.0.31 → 1.0.32
- @sap-ux/project-access 2.3.6 → 2.3.7
- @sap-ux/system-access 1.0.23 → 1.0.24
- @sap-ux/inquirer-common 1.0.58 → 1.0.59
- @sap-ux/project-input-validator 1.0.29 → 1.0.30

## 1.3.0

### Minor Changes

#### Features

- Support headless Cloud Foundry adaptation generation with shared validators, MCP preflight, and explicit service selection when discovery is incomplete [[183e9dd](https://github.com/SAP/open-ux-tools/commit/183e9ddff96dc793767b20541b2980c99affdc61)]

## 1.2.5

### Patch Changes

#### Release Date

2026-11-26

#### Features

- Enhanced loging in Adaptation project creation wizard [[9689a3a](https://github.com/SAP/open-ux-tools/commit/9689a3a6c5df2ef001b4dd16db188f7bcdc273b4)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.8 → 2.1.9
- @sap-ux/odata-service-writer 1.0.31 → 1.0.31
- @sap-ux/system-access 1.0.22 → 1.0.23
- @sap-ux/inquirer-common 1.0.57 → 1.0.58

## 1.2.4

### Patch Changes

#### Dependency Updates

- Upgrade dotenv 18.0.8→18.0.10, semver 7.8.5→7.8.6, sanitize-html 2.18.1→2.18.2, sanitize-filename 1.6.4→1.6.5, xml-formatter 3.7.0→3.7.1, fast-xml-validator 1.4.2→1.4.4, applicationinsights 3.17.0→3.17.1, @ui5/fs 4.0.6→4.0.7, @zowe/secrets-for-zowe-sdk 8.35.3→8.39.1, xpath 0.0.36→0.1.0 [[df4b038](https://github.com/SAP/open-ux-tools/commit/df4b038c7178d0e373aef0a7036b294c465eae8d)]

#### Dependency Updates

- Upgrade @ui5/task-adaptation 1.6.8→1.7.0, @ui5/manifest 1.89.0→1.92.0, ui5-tooling-modules 3.35.0→3.43.2, ui5-tooling-transpile 3.11.3→3.14.1 [[adfa16e](https://github.com/SAP/open-ux-tools/commit/adfa16e598c7a609fd5eeaca458fc02ad73a10c1)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.56 → 1.0.57
- @sap-ux/nodejs-utils 1.0.15 → 1.0.16
- @sap-ux/odata-service-writer 1.0.30 → 1.0.31
- @sap-ux/project-access 2.3.5 → 2.3.6
- @sap-ux/ui5-config 1.0.12 → 1.0.13
- @sap-ux/ui5-info 1.0.8 → 1.0.9
- @sap-ux/store 2.0.8 → 2.0.9
- @sap-ux/axios-extension 2.1.7 → 2.1.8
- @sap-ux/project-input-validator 1.0.28 → 1.0.29
- @sap-ux/system-access 1.0.21 → 1.0.22

## 1.2.3

### Patch Changes

#### Dependency Updates

- Upgrade axios 1.20.0 → 1.21.1 [[95b4f5a](https://github.com/SAP/open-ux-tools/commit/95b4f5aa4feea8210150d1144693ee36d2f289e3)]

#### Release Date

2026-11-24

#### Dependency Updates

- Upgrade uuid 11.1.1 → 14.0.3 [[0ade21d](https://github.com/SAP/open-ux-tools/commit/0ade21d80bbbe39fecb4681e4bd18cd3471a5264)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.6 → 2.1.7
- @sap-ux/i18n 1.0.7 → 1.0.8
- @sap-ux/btp-utils 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.55 → 1.0.56
- @sap-ux/ui5-config 1.0.11 → 1.0.12
- @sap-ux/ui5-info 1.0.7 → 1.0.8
- @sap-ux/odata-service-writer 1.0.29 → 1.0.30
- @sap-ux/system-access 1.0.20 → 1.0.21
- @sap-ux/project-access 2.3.4 → 2.3.5
- @sap-ux/nodejs-utils 1.0.14 → 1.0.15
- @sap-ux/project-input-validator 1.0.27 → 1.0.28

## 1.2.2

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.54 → 1.0.55

## 1.2.1

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.53 → 1.0.54

## 1.2.0

### Minor Changes

#### Release Date

2026-11-04

#### Features

- Expose adaptation-project manifest builder API (`getMergedManifest`, `downloadAppResources`) for building the merged app descriptor and downloading base app resources via the project's `@ui5/task-adaptation` build.

    FIX: Ignore `.context`, `.session`, and `.adp` in generated adaptation project gitignore templates (CF and onPremise), keeping both templates identical. [[a9c5247](https://github.com/SAP/open-ux-tools/commit/a9c524741838a50be7c24e1aeef36a55b5cb95b7)]

## 1.1.1

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.5 → 2.1.6
- @sap-ux/odata-service-writer 1.0.29 → 1.0.29
- @sap-ux/system-access 1.0.19 → 1.0.20
- @sap-ux/inquirer-common 1.0.52 → 1.0.53

## 1.1.0

### Minor Changes

#### Features

- Automate mta.yaml creation for Adaptation Project on CF [[808fc4e](https://github.com/SAP/open-ux-tools/commit/808fc4e872b1e67a27b9a1e045e59856707844f2)]

### Patch Changes

#### Release Date

2026-11-02

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.51 → 1.0.52
- @sap-ux/i18n 1.0.6 → 1.0.7
- @sap-ux/project-access 2.3.3 → 2.3.4
- @sap-ux/axios-extension 2.1.5 → 2.1.5
- @sap-ux/odata-service-writer 1.0.28 → 1.0.29
- @sap-ux/project-input-validator 1.0.26 → 1.0.27
- @sap-ux/system-access 1.0.19 → 1.0.19

## 1.0.71

### Patch Changes

#### Release Date

2026-11-01

#### Bug Fixes

- Remove now-unnecessary eslint-disable comments for sonarjs/no-implicit-dependencies rule after eslint-plugin-sonarjs upgrade [[8fba055](https://github.com/SAP/open-ux-tools/commit/8fba0553289b4a033674c5181e9da8cad11bbe9d)]

## 1.0.70

### Patch Changes

#### Dependency Updates

- Upgrade i18next 26.3.6 → 26.5.11 [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.50 → 1.0.51
- @sap-ux/nodejs-utils 1.0.13 → 1.0.14
- @sap-ux/odata-service-writer 1.0.27 → 1.0.28
- @sap-ux/project-input-validator 1.0.25 → 1.0.26
- @sap-ux/store 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.4 → 2.1.5
- @sap-ux/system-access 1.0.18 → 1.0.19
- @sap-ux/ui5-config 1.0.10 → 1.0.11
- @sap-ux/project-access 2.3.2 → 2.3.3

## 1.0.69

### Patch Changes

#### Bug Fixes

- [ADP][Auth] Add backend api probe call the generator to relay on when the authentication status is determined. [[b90b0b4](https://github.com/SAP/open-ux-tools/commit/b90b0b4a0e7dd672e06e9805d9421cd707339991)]

## 1.0.68

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.1.3 → 2.1.4
- @sap-ux/odata-service-writer 1.0.26 → 1.0.27
- @sap-ux/project-access 2.3.1 → 2.3.2
- @sap-ux/nodejs-utils 1.0.12 → 1.0.13
- @sap-ux/system-access 1.0.17 → 1.0.18
- @sap-ux/inquirer-common 1.0.49 → 1.0.50
- @sap-ux/project-input-validator 1.0.24 → 1.0.25

## 1.0.67

### Patch Changes

#### Release Date

2026-10-26

#### Features

- Enable UShell Sandbox 2.0 for ADP preview on UI5 >= 1.151 [[1977942](https://github.com/SAP/open-ux-tools/commit/1977942e4732c9c90285eaee9f987fa96d545c9b)]

## 1.0.66

### Patch Changes

#### Workspace Updates

- @sap-ux/btp-utils 2.0.7 → 2.0.8
- @sap-ux/axios-extension 2.1.2 → 2.1.3
- @sap-ux/inquirer-common 1.0.48 → 1.0.49
- @sap-ux/nodejs-utils 1.0.11 → 1.0.12
- @sap-ux/system-access 1.0.16 → 1.0.17
- @sap-ux/odata-service-writer 1.0.26 → 1.0.26

## 1.0.65

### Patch Changes

#### Dependency Updates

- Upgrade axios 1.18.1 → 1.20.0 [[192bae1](https://github.com/SAP/open-ux-tools/commit/192bae152640fb51741f16d77402719d0dde0979)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.1 → 2.1.2
- @sap-ux/btp-utils 2.0.6 → 2.0.7
- @sap-ux/inquirer-common 1.0.47 → 1.0.48
- @sap-ux/ui5-config 1.0.9 → 1.0.10
- @sap-ux/ui5-info 1.0.6 → 1.0.7
- @sap-ux/i18n 1.0.5 → 1.0.6
- @sap-ux/odata-service-writer 1.0.25 → 1.0.26
- @sap-ux/system-access 1.0.15 → 1.0.16
- @sap-ux/nodejs-utils 1.0.10 → 1.0.11
- @sap-ux/project-access 2.3.0 → 2.3.1
- @sap-ux/project-input-validator 1.0.23 → 1.0.24

## 1.0.64

### Patch Changes

#### Bug Fixes

- Resolve npm audit vulnerabilities — adm-zip 0.6.1, sanitize-html 2.17.7, @xmldom/xmldom 0.9.12, @sap/approuter 23.0.0, qs 6.16.0; add pnpm-workspace.yaml overrides for browserslist, hono, js-yaml, smol-toml, sharp, stream-json, csv-parse, pacote, and others; upgrade @modelcontextprotocol/sdk to 1.32.1 (GHSA-6qxp-vccf-f47h) [[33b98a5](https://github.com/SAP/open-ux-tools/commit/33b98a54ec2f1e2d937cdcd068017c76cc230080)]

#### Features

- Handle key-user changes with restricted views when importing them into an adaptation project — strip restrictions that cannot be represented in ADP, load the changes in the CLI (where the list prompt validation does not run) and warn in the terminal when imported changes have restricted views, and log in telemetry whether the user chose to import key-user changes [[fbee098](https://github.com/SAP/open-ux-tools/commit/fbee09852355f9c51820ccd4bfbc04553c78b308)]

#### Workspace Updates

- @sap-ux/axios-extension 2.1.0 → 2.1.1
- @sap-ux/odata-service-writer 1.0.25 → 1.0.25
- @sap-ux/system-access 1.0.14 → 1.0.15
- @sap-ux/inquirer-common 1.0.46 → 1.0.47

## 1.0.63

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.2.2 → 2.3.0
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/inquirer-common 1.0.45 → 1.0.46
- @sap-ux/odata-service-writer 1.0.24 → 1.0.25
- @sap-ux/project-input-validator 1.0.22 → 1.0.23
- @sap-ux/system-access 1.0.14 → 1.0.14

## 1.0.62

### Patch Changes

#### Release Date

2026-10-08

#### Bug Fixes

- [CF] Bundle @sap-ux/backend-proxy-middleware-cf and @sap-ux/create in @sap/ux-ui5-tooling.- #5241 [[9235c77](https://github.com/SAP/open-ux-tools/commit/9235c77eea1977bbc11ca54b6fd0f2e229f1920a)]

## 1.0.61

### Patch Changes

#### Workspace Updates

- @sap-ux/i18n 1.0.4 → 1.0.5
- @sap-ux/project-access 2.2.1 → 2.2.2
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/inquirer-common 1.0.44 → 1.0.45
- @sap-ux/odata-service-writer 1.0.23 → 1.0.24
- @sap-ux/project-input-validator 1.0.21 → 1.0.22
- @sap-ux/system-access 1.0.14 → 1.0.14

## 1.0.60

### Patch Changes

#### Release Date

2026-10-01

#### Features

- consolidate shared ADP utilities into @sap-ux/adp-tooling to eliminate duplicate implementations across packages [[27db0e7](https://github.com/SAP/open-ux-tools/commit/27db0e7339b8099513da5a42ad7fe8761d59302c)]

## 1.0.59

### Patch Changes

#### Workspace Updates

- @sap-ux/project-input-validator 1.0.20 → 1.0.21

## 1.0.58

### Patch Changes

#### Workspace Updates

- @sap-ux/i18n 1.0.3 → 1.0.4
- @sap-ux/project-access 2.2.0 → 2.2.1
- @sap-ux/axios-extension 2.1.0 → 2.1.0
- @sap-ux/inquirer-common 1.0.43 → 1.0.44
- @sap-ux/odata-service-writer 1.0.22 → 1.0.23
- @sap-ux/project-input-validator 1.0.19 → 1.0.20
- @sap-ux/system-access 1.0.14 → 1.0.14

## 1.0.57

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.42 → 1.0.43

## 1.0.56

### Patch Changes

#### Features

- Serve merged manifest.json via proxy in CF ADP preview mode [[3f822e1](https://github.com/SAP/open-ux-tools/commit/3f822e140aad6deb2df243295a25a917b7044929)]

## 1.0.55

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.41 → 1.0.42

## 1.0.54

### Patch Changes

#### Release Date

2026-09-16

#### Bug Fixes

- Route UI5 version validation and version-list requests through the proxy-aware HTTP layer so the Adaptation Project generator works behind a corporate proxy (no longer fails with HTTP 400 / "version not compatible") [[dfd321e](https://github.com/SAP/open-ux-tools/commit/dfd321ea484bdaffef0aa18cb5a48d1fc7045687)]

#### Release Date

2026-09-16

#### Workspace Updates

- @sap-ux/axios-extension 2.0.10 → 2.1.0
- @sap-ux/odata-service-writer 1.0.22 → 1.0.22
- @sap-ux/system-access 1.0.13 → 1.0.14
- @sap-ux/inquirer-common 1.0.40 → 1.0.41

## 1.0.53

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.13 → 2.2.0
- @sap-ux/axios-extension 2.0.10 → 2.0.10
- @sap-ux/inquirer-common 1.0.39 → 1.0.40
- @sap-ux/odata-service-writer 1.0.21 → 1.0.22
- @sap-ux/project-input-validator 1.0.18 → 1.0.19
- @sap-ux/system-access 1.0.13 → 1.0.13

## 1.0.52

### Patch Changes

#### Workspace Updates

- @sap-ux/axios-extension 2.0.9 → 2.0.10
- @sap-ux/odata-service-writer 1.0.21 → 1.0.21
- @sap-ux/system-access 1.0.12 → 1.0.13
- @sap-ux/inquirer-common 1.0.38 → 1.0.39

## 1.0.51

### Patch Changes

#### Workspace Updates

- @sap-ux/nodejs-utils 1.0.9 → 1.0.10
- @sap-ux/inquirer-common 1.0.37 → 1.0.38

## 1.0.50

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.36 → 1.0.37

## 1.0.49

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.6 → 2.0.7
- @sap-ux/system-access 1.0.11 → 1.0.12
- @sap-ux/ui5-config 1.0.9 → 1.0.9
- @sap-ux/inquirer-common 1.0.35 → 1.0.36

## 1.0.48

### Patch Changes

#### Release Date

2026-08-25

#### Bug Fixes

- Upgrade js-yaml 4.2.0 → 4.3.1 to address CVE (GHSA-pm4m-ph32-ghv5) [[4f93997](https://github.com/SAP/open-ux-tools/commit/4f9399792acd60f967908570fc8621ee4f8e62bb)]

#### Workspace Updates

- @sap-ux/ui5-config 1.0.8 → 1.0.9
- @sap-ux/odata-service-writer 1.0.20 → 1.0.21
- @sap-ux/project-access 2.1.12 → 2.1.13
- @sap-ux/inquirer-common 1.0.34 → 1.0.35
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/project-input-validator 1.0.17 → 1.0.18
- @sap-ux/system-access 1.0.11 → 1.0.11

## 1.0.47

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.7 → 1.0.8
- @sap-ux/project-access 2.1.11 → 2.1.12
- @sap-ux/odata-service-writer 1.0.19 → 1.0.20
- @sap-ux/axios-extension 2.0.9 → 2.0.9
- @sap-ux/inquirer-common 1.0.33 → 1.0.34
- @sap-ux/project-input-validator 1.0.16 → 1.0.17
- @sap-ux/system-access 1.0.11 → 1.0.11
- @sap-ux/i18n 1.0.2 → 1.0.3

## 1.0.46

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.32 → 1.0.33

## 1.0.45

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.18 → 1.0.19
- @sap-ux/axios-extension 2.0.8 → 2.0.9
- @sap-ux/inquirer-common 1.0.31 → 1.0.32
- @sap-ux/project-access 2.1.10 → 2.1.11
- @sap-ux/system-access 1.0.10 → 1.0.11
- @sap-ux/project-input-validator 1.0.15 → 1.0.16

## 1.0.44

### Patch Changes

#### Features

- Ability to create entity specific controller extensions [[57cb8f9](https://github.com/SAP/open-ux-tools/commit/57cb8f93bb625ca20a4a0096a4f7369bb1e3ec75)]

## 1.0.43

### Patch Changes

#### Release Date

2026-08-11

#### Bug Fixes

- Rewrite ui5:// manifest prefixes using the descriptor variant id instead of the base app name, so FLP Sandbox 2.0 resolves i18n enhanceWith bundles locally [[6fac8d4](https://github.com/SAP/open-ux-tools/commit/6fac8d45439a76e078fd6e6f6964b05d797e411e)]

## 1.0.42

### Patch Changes

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.17 → 1.0.18
- @sap-ux/inquirer-common 1.0.30 → 1.0.31

## 1.0.41

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.29 → 1.0.30

## 1.0.40

### Patch Changes

#### Workspace Updates

- @sap-ux/ui5-config 1.0.6 → 1.0.7
- @sap-ux/odata-service-writer 1.0.16 → 1.0.17
- @sap-ux/project-access 2.1.9 → 2.1.10
- @sap-ux/inquirer-common 1.0.28 → 1.0.29
- @sap-ux/axios-extension 2.0.8 → 2.0.8
- @sap-ux/project-input-validator 1.0.14 → 1.0.15
- @sap-ux/system-access 1.0.10 → 1.0.10

## 1.0.39

### Patch Changes

#### Workspace Updates

- @sap-ux/store 2.0.5 → 2.0.6
- @sap-ux/system-access 1.0.9 → 1.0.10
- @sap-ux/ui5-config 1.0.6 → 1.0.6
- @sap-ux/inquirer-common 1.0.27 → 1.0.28

## 1.0.38

### Patch Changes

#### Dependency Updates

- Upgrade @sap-devx/yeoman-ui-types 1.25.0 → 1.25.1 [[d0369f5](https://github.com/SAP/open-ux-tools/commit/d0369f5d61e5790453d39cb3119112b80d5cd006)]

#### Workspace Updates

- @sap-ux/btp-utils 2.0.5 → 2.0.6
- @sap-ux/axios-extension 2.0.7 → 2.0.8
- @sap-ux/inquirer-common 1.0.26 → 1.0.27
- @sap-ux/nodejs-utils 1.0.8 → 1.0.9
- @sap-ux/odata-service-writer 1.0.15 → 1.0.16
- @sap-ux/project-access 2.1.8 → 2.1.9
- @sap-ux/ui5-config 1.0.5 → 1.0.6
- @sap-ux/ui5-info 1.0.5 → 1.0.6
- @sap-ux/system-access 1.0.8 → 1.0.9
- @sap-ux/project-input-validator 1.0.13 → 1.0.14

## 1.0.37

### Patch Changes

#### Dependency Updates

- Upgrade i18next 25.10.10 → 26.3.6 [[28263d1](https://github.com/SAP/open-ux-tools/commit/28263d1cdcbb8599ee7b165c3482255b631604b8)]

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.25 → 1.0.26
- @sap-ux/nodejs-utils 1.0.7 → 1.0.8
- @sap-ux/odata-service-writer 1.0.14 → 1.0.15
- @sap-ux/project-input-validator 1.0.12 → 1.0.13
- @sap-ux/store 2.0.4 → 2.0.5
- @sap-ux/system-access 1.0.7 → 1.0.8
- @sap-ux/ui5-config 1.0.5 → 1.0.5

## 1.0.36

### Patch Changes

#### Release Date

2026-07-22

#### Dependency Updates

- Upgrade adm-zip 0.5.17 → 0.6.0 [[e07b300](https://github.com/SAP/open-ux-tools/commit/e07b3009552002d60344dbd46fee5b957b054f03)]

## 1.0.35

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.7 → 2.1.8
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/inquirer-common 1.0.24 → 1.0.25
- @sap-ux/odata-service-writer 1.0.13 → 1.0.14
- @sap-ux/project-input-validator 1.0.11 → 1.0.12
- @sap-ux/system-access 1.0.7 → 1.0.7

## 1.0.34

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.6 → 2.1.7
- @sap-ux/axios-extension 2.0.7 → 2.0.7
- @sap-ux/inquirer-common 1.0.23 → 1.0.24
- @sap-ux/odata-service-writer 1.0.12 → 1.0.13
- @sap-ux/project-input-validator 1.0.10 → 1.0.11
- @sap-ux/system-access 1.0.7 → 1.0.7

## 1.0.33

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.22 → 1.0.23

## 1.0.32

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.21 → 1.0.22

## 1.0.31

### Patch Changes

#### Release Date

2026-07-14

#### Bug Fixes

- Pass i18n .properties requests through to the base app proxy in ADP preview

    The ADP preview proxy used to 302-redirect any request whose path matched a file
    in the ADP webapp folder. For i18n .properties files this incorrectly substituted
    the partial ADP bundle for the base app's complete bundle, hiding all base
    translations and breaking annotation-side `{@i18n>...}` bindings (e.g. column
    header labels in `UI.LineItem`). The runtime descriptor merge
    (`appdescr_ui5_addNewModelEnhanceWith`) already handles ADP enhancement at the
    model layer; substituting the file at the proxy layer was wrong. Now i18n
    .properties requests fall through to the next middleware so the base app's
    complete bundle is loaded, and the ADP's customer-prefixed keys still merge in
    correctly via the manifest change. Covers default bundles, locale variants
    (`i18n_de.properties`), and per-page bundles
    (`/i18n/ListReport/<entity>/i18n.properties`). [[c469419](https://github.com/SAP/open-ux-tools/commit/c46941946b2faf60ac19af4ac76dafe34209ea82)]

## 1.0.30

### Patch Changes

#### Release Date

2026-07-08

#### Bug Fixes

- Use legacy inbound change types for ABAP systems on UI5 1.142 or lower; CF projects always use the new 'appdescr_app_setInbounds' change type [[56fe433](https://github.com/SAP/open-ux-tools/commit/56fe433aebc72d91f2ad5f702ed0125c590f226c)]

## 1.0.29

### Patch Changes

#### Workspace Updates

- @sap-ux/nodejs-utils 1.0.6 → 1.0.7
- @sap-ux/logger 1.0.2 → 1.0.3
- @sap-ux/inquirer-common 1.0.20 → 1.0.21
- @sap-ux/axios-extension 2.0.6 → 2.0.7
- @sap-ux/btp-utils 2.0.5 → 2.0.5
- @sap-ux/project-access 2.1.6 → 2.1.6
- @sap-ux/store 2.0.3 → 2.0.4
- @sap-ux/system-access 1.0.6 → 1.0.7
- @sap-ux/ui5-info 1.0.4 → 1.0.5
- @sap-ux/odata-service-writer 1.0.12 → 1.0.12
- @sap-ux/ui5-config 1.0.5 → 1.0.5

## 1.0.28

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.19 → 1.0.20

## 1.0.27

### Patch Changes

#### Dependency Updates

- upgrade axios dependency [[526d59b](https://github.com/SAP/open-ux-tools/commit/526d59b558a653635ab44ab10dbfedccb3c0dc43)]

#### Workspace Updates

- @sap-ux/axios-extension 2.0.5 → 2.0.6
- @sap-ux/inquirer-common 1.0.18 → 1.0.19
- @sap-ux/ui5-config 1.0.4 → 1.0.5
- @sap-ux/btp-utils 2.0.4 → 2.0.5
- @sap-ux/ui5-info 1.0.3 → 1.0.4
- @sap-ux/odata-service-writer 1.0.11 → 1.0.12
- @sap-ux/system-access 1.0.5 → 1.0.6
- @sap-ux/project-access 2.1.5 → 2.1.6
- @sap-ux/nodejs-utils 1.0.5 → 1.0.6
- @sap-ux/project-input-validator 1.0.9 → 1.0.10

## 1.0.26

### Patch Changes

#### Dependency Updates

- Bulk upgrade of minor dependencies and devDependencies [[5ce779c](https://github.com/SAP/open-ux-tools/commit/5ce779c43ae81d9a4ed85414bfb6f0ca8f882afc)]

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.10 → 1.0.11
- @sap-ux/project-input-validator 1.0.8 → 1.0.9
- @sap-ux/axios-extension 2.0.4 → 2.0.5
- @sap-ux/inquirer-common 1.0.17 → 1.0.18
- @sap-ux/project-access 2.1.4 → 2.1.5
- @sap-ux/system-access 1.0.4 → 1.0.5
- @sap-ux/nodejs-utils 1.0.4 → 1.0.5
- @sap-ux/ui5-config 1.0.3 → 1.0.4
- @sap-ux/btp-utils 2.0.3 → 2.0.4
- @sap-ux/ui5-info 1.0.2 → 1.0.3
- @sap-ux/logger 1.0.1 → 1.0.2
- @sap-ux/store 2.0.2 → 2.0.3
- @sap-ux/i18n 1.0.1 → 1.0.2

## 1.0.25

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.16 → 1.0.17

## 1.0.24

### Patch Changes

#### Workspace Updates

- @sap-ux/inquirer-common 1.0.15 → 1.0.16

## 1.0.23

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.3 → 2.1.4
- @sap-ux/axios-extension 2.0.4 → 2.0.4
- @sap-ux/inquirer-common 1.0.14 → 1.0.15
- @sap-ux/odata-service-writer 1.0.9 → 1.0.10
- @sap-ux/project-input-validator 1.0.7 → 1.0.8
- @sap-ux/system-access 1.0.4 → 1.0.4

## 1.0.22

### Patch Changes

#### Release Date

2026-06-29

#### Bug Fixes

- Revert the `/i18n/...properties` pass-through introduced in #4858.

    In adaptation projects built on top of Fiori Elements V2 ListReport/ObjectPage base apps, FEV2's `TemplateComponent` rebuilds the `i18n` model on every template view, which shadows the ADP's local `i18n.properties` once requests fall through to the base app. Customer-defined keys are no longer reachable from inside the editor's bindings.
    The proper fix requires moving customer keys to the FEV2-safe `@i18n` model (backend merger + generator changes) and cannot be safely downported in this release window. A corrected fix will be reapplied once that support is in place. [[e2ba3a4](https://github.com/SAP/open-ux-tools/commit/e2ba3a44eb8df65f16187b86a382e9eb34387054)]

## 1.0.21

### Patch Changes

#### Dependency Updates

- Upgrade patch-level dependencies [[aed328d](https://github.com/SAP/open-ux-tools/commit/aed328da8a5c93e226c58e4d7dc14c7c82756259)]

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.8 → 1.0.9
- @sap-ux/axios-extension 2.0.3 → 2.0.4
- @sap-ux/system-access 1.0.3 → 1.0.4
- @sap-ux/btp-utils 2.0.2 → 2.0.3
- @sap-ux/ui5-info 1.0.1 → 1.0.2
- @sap-ux/store 2.0.1 → 2.0.2
- @sap-ux/inquirer-common 1.0.13 → 1.0.14
- @sap-ux/nodejs-utils 1.0.3 → 1.0.4
- @sap-ux/ui5-config 1.0.3 → 1.0.3

## 1.0.20

### Patch Changes

#### Workspace Updates

- @sap-ux/project-access 2.1.2 → 2.1.3
- @sap-ux/axios-extension 2.0.3 → 2.0.3
- @sap-ux/inquirer-common 1.0.12 → 1.0.13
- @sap-ux/odata-service-writer 1.0.7 → 1.0.8
- @sap-ux/project-input-validator 1.0.6 → 1.0.7
- @sap-ux/system-access 1.0.3 → 1.0.3

## 1.0.19

### Patch Changes

#### Release Date

2026-06-24

#### Bug Fixes

- Pass i18n .properties requests through to the base app proxy in ADP preview

    The ADP preview proxy used to 302-redirect any request whose path matched a file
    in the ADP webapp folder. For i18n .properties files this incorrectly substituted
    the partial ADP bundle for the base app's complete bundle, hiding all base
    translations and breaking annotation-side `{@i18n>...}` bindings (e.g. column
    header labels in `UI.LineItem`). The runtime descriptor merge
    (`appdescr_ui5_addNewModelEnhanceWith`) already handles ADP enhancement at the
    model layer; substituting the file at the proxy layer was wrong. Now i18n
    .properties requests fall through to the next middleware so the base app's
    complete bundle is loaded, and the ADP's customer-prefixed keys still merge in
    correctly via the manifest change. Covers default bundles, locale variants
    (`i18n_de.properties`), and per-page bundles
    (`/i18n/ListReport/<entity>/i18n.properties`). [[662e3c3](https://github.com/SAP/open-ux-tools/commit/662e3c358e90a6d0a85c2f1840751301347894af)]

## 1.0.18

### Patch Changes

#### Release Date

2026-06-19

#### Bug Fixes

- Revert getPackageJSONInfo to previous approach, removing getTemplatePath dependency [[2020302](https://github.com/SAP/open-ux-tools/commit/2020302469fc97a6aa25eab85b59f9ff9d2d52f8)]

## 1.0.17

### Patch Changes

#### Release Date

2026-06-17

#### Features

- centralize template path resolution via getTemplatePath helper [[28730f7](https://github.com/SAP/open-ux-tools/commit/28730f7804c4f10cc5642248b54716a186c0046d)]

#### Bug Fixes

- write key-user changes with the file suffix matching their `fileType` (e.g. `.ctrl_variant`, `.annotation_change`) instead of a hardcoded `.change`. The UI5 Flex frontend routes change files by their suffix, so taking over annotation or control-variant key-user changes now reaches the correct handler. Falls back to `.change` when `fileType` is missing on a payload. [[0b1cab4](https://github.com/SAP/open-ux-tools/commit/0b1cab464d9b1b14c76517c4e6542f370ae9d99e)]

#### Release Date

2026-06-17

#### Workspace Updates

- @sap-ux/odata-service-writer 1.0.6 → 1.0.7
- @sap-ux/inquirer-common 1.0.11 → 1.0.12

## 1.0.16

_Released: 2026-06-14T10:40:09Z_

### Patch Changes

- adae40d: fix: restore LocalStorageConnector for non-ADP projects

    PR #4122 removed LocalStorageConnector globally but it should only be omitted for adaptation projects (ADP). Non-ADP Fiori projects still need the connector for local variant storage on CUSTOMER/USER layers.

## 1.0.15

_Released: 2026-06-12T10:49:08Z_

### Patch Changes

- 6e4a71a: fix: detect `appdescr_app_setInbounds` in `flpConfigurationExists` so the FLP configuration sub-generator shows the existing-FLP-config info text for cloud ADP projects (regression from #4633).

## 1.0.14

_Released: 2026-06-12T06:53:23Z_

### Patch Changes

- @sap-ux/axios-extension@2.0.3
- @sap-ux/inquirer-common@1.0.11
- @sap-ux/odata-service-writer@1.0.6
- @sap-ux/system-access@1.0.3

## 1.0.13

_Released: 2026-06-11T13:37:16Z_

### Patch Changes

- e66a8a9: fix: append builder.resources.excludes to generated ui5.yaml

## 1.0.12

_Released: 2026-06-11T10:54:17Z_

### Patch Changes

- @sap-ux/inquirer-common@1.0.10

## 1.0.11

_Released: 2026-06-10T09:57:42Z_

### Patch Changes

- c8e8f7e: fix: write builder.resources.excludes to base ui5.yaml as well as ui5-deploy.yaml
- Updated dependencies [c8e8f7e]
    - @sap-ux/ui5-config@1.0.3
    - @sap-ux/odata-service-writer@1.0.6
    - @sap-ux/project-access@2.1.2
    - @sap-ux/inquirer-common@1.0.9
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/project-input-validator@1.0.6
    - @sap-ux/system-access@1.0.2

## 1.0.10

_Released: 2026-06-09T14:35:01Z_

### Patch Changes

- Updated dependencies [0fa8305]
    - @sap-ux/btp-utils@2.0.2
    - @sap-ux/axios-extension@2.0.2
    - @sap-ux/inquirer-common@1.0.8
    - @sap-ux/nodejs-utils@1.0.3
    - @sap-ux/system-access@1.0.2
    - @sap-ux/odata-service-writer@1.0.5

## 1.0.9

_Released: 2026-06-09T13:18:16Z_

### Patch Changes

- @sap-ux/inquirer-common@1.0.7

## 1.0.8

_Released: 2026-06-04T13:54:21Z_

### Patch Changes

- Updated dependencies [fff7490]
    - @sap-ux/project-access@2.1.1
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/inquirer-common@1.0.6
    - @sap-ux/odata-service-writer@1.0.5
    - @sap-ux/project-input-validator@1.0.5
    - @sap-ux/system-access@1.0.1

## 1.0.7

_Released: 2026-06-04T12:10:05Z_

### Patch Changes

- fb84c0e: chore: enhance incomplete destination service key credentials error message

## 1.0.6

_Released: 2026-06-04T10:19:37Z_

### Patch Changes

- Updated dependencies [b326a9a]
    - @sap-ux/project-access@2.1.0
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/inquirer-common@1.0.5
    - @sap-ux/odata-service-writer@1.0.4
    - @sap-ux/project-input-validator@1.0.4
    - @sap-ux/system-access@1.0.1

## 1.0.5

_Released: 2026-06-03T14:58:37Z_

### Patch Changes

- 21a3de7: FIX: TypeScript type errors in test files (ESM migration follow-up)
- Updated dependencies [21a3de7]
    - @sap-ux/project-input-validator@1.0.3
    - @sap-ux/odata-service-writer@1.0.3
    - @sap-ux/axios-extension@2.0.1
    - @sap-ux/inquirer-common@1.0.4
    - @sap-ux/project-access@2.0.3
    - @sap-ux/system-access@1.0.1
    - @sap-ux/nodejs-utils@1.0.2
    - @sap-ux/ui5-config@1.0.2
    - @sap-ux/btp-utils@2.0.1
    - @sap-ux/ui5-info@1.0.1
    - @sap-ux/logger@1.0.1
    - @sap-ux/store@2.0.1
    - @sap-ux/i18n@1.0.1

## 1.0.4

_Released: 2026-06-03T13:52:44Z_

### Patch Changes

- Updated dependencies [9580241]
    - @sap-ux/ui5-config@1.0.1
    - @sap-ux/odata-service-writer@1.0.2
    - @sap-ux/project-access@2.0.2
    - @sap-ux/inquirer-common@1.0.3
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/project-input-validator@1.0.2
    - @sap-ux/system-access@1.0.0

## 1.0.3

_Released: 2026-06-02T11:35:17Z_

### Patch Changes

- Updated dependencies [41f327a]
    - @sap-ux/nodejs-utils@1.0.1
    - @sap-ux/inquirer-common@1.0.2

## 1.0.2

_Released: 2026-06-02T08:56:31Z_

### Patch Changes

- a8e4cf0: fix: handle both nested (`{ uaa: {...} }`) and flat destination-service credential shapes when fetching BTP destinations and when checking for OnPremise destinations during adaptation-project startup. A new `getDestinationServiceUaa` helper in `@sap-ux/adp-tooling` is reused by `@sap-ux/backend-proxy-middleware-cf` to avoid duplicate shape-handling logic.

## 1.0.1

_Released: 2026-06-01T15:15:26Z_

### Patch Changes

- Updated dependencies [aed799d]
    - @sap-ux/project-access@2.0.1
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/inquirer-common@1.0.1
    - @sap-ux/odata-service-writer@1.0.1
    - @sap-ux/project-input-validator@1.0.1
    - @sap-ux/system-access@1.0.0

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
    - @sap-ux/project-input-validator@1.0.0
    - @sap-ux/odata-service-writer@1.0.0
    - @sap-ux/axios-extension@2.0.0
    - @sap-ux/inquirer-common@1.0.0
    - @sap-ux/project-access@2.0.0
    - @sap-ux/system-access@1.0.0
    - @sap-ux/nodejs-utils@1.0.0
    - @sap-ux/ui5-config@1.0.0
    - @sap-ux/btp-utils@2.0.0
    - @sap-ux/ui5-info@1.0.0
    - @sap-ux/logger@1.0.0
    - @sap-ux/store@2.0.0
    - @sap-ux/i18n@1.0.0

## 0.19.11

_Released: 2026-05-29T12:50:34Z_

### Patch Changes

- @sap-ux/inquirer-common@0.13.6

## 0.19.10

_Released: 2026-05-29T06:59:27Z_

### Patch Changes

- 9a980a9: fix: Prioritize local workspace fragments over deployed versions in adaptation project editor

    When previewing an adaptation project connected to an ABAP system, locally created fragments and controllers are now correctly prioritized over their deployed counterparts. The LREP flex data response from the ABAP system includes inlined module content (fragment XMLs, controller JS) which prevented UI5 from requesting local workspace versions. The fix strips these inlined modules from the response so that UI5 falls back to HTTP requests, which the existing ADP proxy serves from the local workspace. Flex changes are left untouched as UI5 deduplicates them natively by fileName.

## 0.19.9

_Released: 2026-05-27T11:39:21Z_

### Patch Changes

- Updated dependencies [ea9cbb1]
    - @sap-ux/nodejs-utils@0.3.2
    - @sap-ux/inquirer-common@0.13.5

## 0.19.8

_Released: 2026-05-27T10:42:47Z_

### Patch Changes

- Updated dependencies [c12420a]
    - @sap-ux/store@1.6.1
    - @sap-ux/system-access@0.8.2
    - @sap-ux/ui5-config@0.31.1
    - @sap-ux/inquirer-common@0.13.4

## 0.19.7

_Released: 2026-05-26T16:40:21Z_

### Patch Changes

- 01b70ca: chore: upgrade @sap/bas-sdk 3.13.6 → 3.13.7, @sap/approuter ^21.5.0 → ^22.0.0 (security: ws vulnerability)
- Updated dependencies [01b70ca]
- Updated dependencies [01b70ca]
    - @sap-ux/axios-extension@1.26.1
    - @sap-ux/btp-utils@1.2.1
    - @sap-ux/odata-service-writer@0.32.2
    - @sap-ux/system-access@0.8.1
    - @sap-ux/inquirer-common@0.13.3
    - @sap-ux/nodejs-utils@0.3.1

## 0.19.6

_Released: 2026-05-22T13:30:05Z_

### Patch Changes

- 758b0d4: fix: show error message when fetching destination fails

## 0.19.5

_Released: 2026-05-21T16:21:11Z_

### Patch Changes

- Updated dependencies [9752c40]
    - @sap-ux/ui5-config@0.31.1
    - @sap-ux/odata-service-writer@0.32.2
    - @sap-ux/project-access@1.38.1
    - @sap-ux/inquirer-common@0.13.2
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/project-input-validator@0.7.2
    - @sap-ux/system-access@0.8.0

## 0.19.4

_Released: 2026-05-21T14:58:44Z_

### Patch Changes

- dab1aa2: fix: When we get the service uri from the ui5.yaml > adp > target object we use the context to determine whether to use the destination in the target or the url.

## 0.19.3

_Released: 2026-05-19T15:16:46Z_

### Patch Changes

- Updated dependencies [63e6846]
    - @sap-ux/project-access@1.38.0
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/inquirer-common@0.13.1
    - @sap-ux/odata-service-writer@0.32.1
    - @sap-ux/project-input-validator@0.7.1
    - @sap-ux/system-access@0.8.0

## 0.19.2

_Released: 2026-05-18T08:15:14Z_

### Patch Changes

- 342c544: chore: bump used versions in adaptation project for Cloud Foundry

## 0.19.1

_Released: 2026-05-15T13:12:06Z_

### Patch Changes

- 2c76f8f: chore: upgrade @sap-devx/yeoman-ui-types 1.23.0 → 1.25.0
- Updated dependencies [2c76f8f]
    - @sap-ux/inquirer-common@0.13.0

## 0.19.0

_Released: 2026-05-15T08:12:20Z_

### Minor Changes

- 72695e5: chore: drop Node 20 support as it is no longer maintained

### Patch Changes

- Updated dependencies [72695e5]
    - @sap-ux/axios-extension@1.26.0
    - @sap-ux/btp-utils@1.2.0
    - @sap-ux/i18n@0.4.0
    - @sap-ux/inquirer-common@0.12.0
    - @sap-ux/logger@0.9.0
    - @sap-ux/nodejs-utils@0.3.0
    - @sap-ux/odata-service-writer@0.32.0
    - @sap-ux/project-access@1.37.0
    - @sap-ux/project-input-validator@0.7.0
    - @sap-ux/store@1.6.0
    - @sap-ux/system-access@0.8.0
    - @sap-ux/ui5-config@0.31.0
    - @sap-ux/ui5-info@0.14.0

## 0.18.134

_Released: 2026-05-14T21:28:41Z_

### Patch Changes

- Updated dependencies [138246a]
    - @sap-ux/odata-service-writer@0.31.15
    - @sap-ux/inquirer-common@0.11.48

## 0.18.133

_Released: 2026-05-14T14:16:50Z_

### Patch Changes

- 8c4185a: fix: change used change type for inbounds

## 0.18.132

_Released: 2026-05-14T11:45:51Z_

### Patch Changes

- 50a8ba5: chore: fresh release after workflow updates
- Updated dependencies [50a8ba5]
    - @sap-ux/axios-extension@1.25.37
    - @sap-ux/btp-utils@1.1.16
    - @sap-ux/i18n@0.3.12
    - @sap-ux/inquirer-common@0.11.47
    - @sap-ux/logger@0.8.6
    - @sap-ux/nodejs-utils@0.2.23
    - @sap-ux/odata-service-writer@0.31.14
    - @sap-ux/project-access@1.36.5
    - @sap-ux/project-input-validator@0.6.84
    - @sap-ux/store@1.5.14
    - @sap-ux/system-access@0.7.13
    - @sap-ux/ui5-config@0.30.5
    - @sap-ux/ui5-info@0.13.22

## 0.18.131

_Released: 2026-05-13T09:36:59Z_

### Patch Changes

- Updated dependencies [21abda3]
    - @sap-ux/axios-extension@1.25.36
    - @sap-ux/odata-service-writer@0.31.13
    - @sap-ux/project-access@1.36.4
    - @sap-ux/system-access@0.7.12
    - @sap-ux/inquirer-common@0.11.46
    - @sap-ux/project-input-validator@0.6.83

## 0.18.130

_Released: 2026-05-12T18:00:39Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.45

## 0.18.129

_Released: 2026-05-06T23:02:00Z_

### Patch Changes

- 678a08e: chore: upgrade axios 1.15.0 → 1.16.0 (CVE-2025-62718, CVE prototype pollution fixes)
- 678a08e: chore: upgrade uuid 11.1.0 → 11.1.1 (GHSA-w5hq-g745-h8pq buffer bounds check fix)
- Updated dependencies [678a08e]
    - @sap-ux/axios-extension@1.25.35
    - @sap-ux/btp-utils@1.1.15
    - @sap-ux/inquirer-common@0.11.44
    - @sap-ux/ui5-config@0.30.4
    - @sap-ux/ui5-info@0.13.21
    - @sap-ux/odata-service-writer@0.31.12
    - @sap-ux/system-access@0.7.11
    - @sap-ux/nodejs-utils@0.2.22
    - @sap-ux/project-access@1.36.3
    - @sap-ux/project-input-validator@0.6.82

## 0.18.128

_Released: 2026-05-01T15:46:09Z_

### Patch Changes

- b2ffc7e: fix(mbt): bump mbt to ^1.2.49 to avoid suspicious 1.2.48 release (#4616)

## 0.18.127

_Released: 2026-04-30T19:47:20Z_

### Patch Changes

- fcaa70c: fix(adp-tooling): Improve logging for Cloud Foundry setup

## 0.18.126

_Released: 2026-04-30T14:23:24Z_

### Patch Changes

- Updated dependencies [c160401]
    - @sap-ux/system-access@0.7.10
    - @sap-ux/axios-extension@1.25.34
    - @sap-ux/i18n@0.3.11
    - @sap-ux/inquirer-common@0.11.43
    - @sap-ux/odata-service-writer@0.31.11
    - @sap-ux/project-access@1.36.2
    - @sap-ux/project-input-validator@0.6.81

## 0.18.125

_Released: 2026-04-30T13:10:33Z_

### Patch Changes

- Updated dependencies [a4b90ca]
    - @sap-ux/project-input-validator@0.6.80

## 0.18.124

_Released: 2026-04-29T15:24:37Z_

### Patch Changes

- Updated dependencies [3945459]
- Updated dependencies [3945459]
    - @sap-ux/axios-extension@1.25.33
    - @sap-ux/project-access@1.36.1
    - @sap-ux/odata-service-writer@0.31.10
    - @sap-ux/system-access@0.7.9
    - @sap-ux/inquirer-common@0.11.42
    - @sap-ux/project-input-validator@0.6.79

## 0.18.123

_Released: 2026-04-27T19:47:46Z_

### Patch Changes

- Updated dependencies [1d60871]
    - @sap-ux/project-access@1.36.0
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/inquirer-common@0.11.41
    - @sap-ux/odata-service-writer@0.31.9
    - @sap-ux/project-input-validator@0.6.78
    - @sap-ux/system-access@0.7.8

## 0.18.122

_Released: 2026-04-27T07:30:24Z_

### Patch Changes

- 10847a1: fix: Translation texts for Add Data Source and SAPUI5 Model title and subtitle

## 0.18.121

_Released: 2026-04-23T12:54:21Z_

### Patch Changes

- Updated dependencies [03d3ea1]
    - @sap-ux/project-access@1.35.21
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/inquirer-common@0.11.40
    - @sap-ux/odata-service-writer@0.31.8
    - @sap-ux/project-input-validator@0.6.77
    - @sap-ux/system-access@0.7.8

## 0.18.120

_Released: 2026-04-23T06:48:55Z_

### Patch Changes

- Updated dependencies [237371b]
    - @sap-ux/axios-extension@1.25.32
    - @sap-ux/odata-service-writer@0.31.7
    - @sap-ux/system-access@0.7.8
    - @sap-ux/inquirer-common@0.11.39

## 0.18.119

_Released: 2026-04-22T12:38:46Z_

### Patch Changes

- Updated dependencies [9a48e63]
    - @sap-ux/ui5-info@0.13.20
    - @sap-ux/inquirer-common@0.11.38

## 0.18.118

_Released: 2026-04-15T11:53:17Z_

### Patch Changes

- 67d1f8b: Bump dotenv and configure "quiet" option
    - @sap-ux/inquirer-common@0.11.37

## 0.18.117

_Released: 2026-04-15T08:11:32Z_

### Patch Changes

- 8fb08a2: feat: Extend add-new-model generator to support external services for CF projects

## 0.18.116

_Released: 2026-04-14T20:26:28Z_

### Patch Changes

- Updated dependencies [ee68603]
    - @sap-ux/btp-utils@1.1.14
    - @sap-ux/axios-extension@1.25.31
    - @sap-ux/inquirer-common@0.11.36
    - @sap-ux/nodejs-utils@0.2.21
    - @sap-ux/system-access@0.7.7
    - @sap-ux/odata-service-writer@0.31.7

## 0.18.115

_Released: 2026-04-14T12:35:35Z_

### Patch Changes

- cc4450c: chore: upgrade axios 1.13.6 → 1.15.0 (security fix GHSA-3p68-rc4w-qgx5, GHSA-fvcv-3m26-pcqx)
- Updated dependencies [cc4450c]
    - @sap-ux/axios-extension@1.25.30
    - @sap-ux/btp-utils@1.1.13
    - @sap-ux/inquirer-common@0.11.35
    - @sap-ux/ui5-config@0.30.3
    - @sap-ux/ui5-info@0.13.19
    - @sap-ux/odata-service-writer@0.31.7
    - @sap-ux/system-access@0.7.6
    - @sap-ux/nodejs-utils@0.2.20
    - @sap-ux/project-access@1.35.20
    - @sap-ux/project-input-validator@0.6.76

## 0.18.114

_Released: 2026-04-14T11:39:16Z_

### Patch Changes

- 497317c: feat: Adjust deployment wizard behavior for CF scenario

## 0.18.113

_Released: 2026-04-09T07:00:16Z_

### Patch Changes

- 7a8613b: feat: Enable SSH tunnel in CF backend middleware for OnPremise destinations

## 0.18.112

_Released: 2026-04-08T13:10:18Z_

### Patch Changes

- Updated dependencies [f1e4481]
- Updated dependencies [f1e4481]
    - @sap-ux/axios-extension@1.25.29
    - @sap-ux/inquirer-common@0.11.34
    - @sap-ux/logger@0.8.5
    - @sap-ux/ui5-config@0.30.2
    - @sap-ux/odata-service-writer@0.31.6
    - @sap-ux/system-access@0.7.5
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/nodejs-utils@0.2.19
    - @sap-ux/project-access@1.35.19
    - @sap-ux/store@1.5.13
    - @sap-ux/ui5-info@0.13.18
    - @sap-ux/project-input-validator@0.6.75

## 0.18.111

_Released: 2026-04-07T11:09:34Z_

### Patch Changes

- 1b10e9f: feat: Adapt CF ADP project structure to work with approuter backend middleware

## 0.18.110

_Released: 2026-04-01T14:51:40Z_

### Patch Changes

- 6b74074: feat: Change `backend-proxy-middleware-cf` to use `approuter` instead of token exchange

## 0.18.109

_Released: 2026-04-01T11:49:37Z_

### Patch Changes

- Updated dependencies [3291f6c]
    - @sap-ux/project-access@1.35.18
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/inquirer-common@0.11.33
    - @sap-ux/odata-service-writer@0.31.5
    - @sap-ux/project-input-validator@0.6.74
    - @sap-ux/system-access@0.7.4

## 0.18.108

_Released: 2026-04-01T06:34:51Z_

### Patch Changes

- 68b5523: feat: Adjust FLP configuration wizard for CF scenario

## 0.18.107

_Released: 2026-03-30T22:24:11Z_

### Patch Changes

- c53a4ba: chore(adp-tooling): upgrade @sap-devx/yeoman-ui-types 1.22.0 → 1.23.0 (runtime dep); upgrade devDependencies (jest 30, i18next 25)
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
- Updated dependencies [c53a4ba]
    - @sap-ux/axios-extension@1.25.28
    - @sap-ux/inquirer-common@0.11.32
    - @sap-ux/logger@0.8.4
    - @sap-ux/odata-service-writer@0.31.4
    - @sap-ux/project-input-validator@0.6.73
    - @sap-ux/store@1.5.12
    - @sap-ux/system-access@0.7.4
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/nodejs-utils@0.2.19
    - @sap-ux/project-access@1.35.17
    - @sap-ux/ui5-info@0.13.17
    - @sap-ux/ui5-config@0.30.1

## 0.18.106

_Released: 2026-03-27T15:37:24Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.31

## 0.18.105

_Released: 2026-03-27T11:58:49Z_

### Patch Changes

- Updated dependencies [2e17a6b]
    - @sap-ux/btp-utils@1.1.12
    - @sap-ux/axios-extension@1.25.27
    - @sap-ux/inquirer-common@0.11.30
    - @sap-ux/nodejs-utils@0.2.19
    - @sap-ux/system-access@0.7.3
    - @sap-ux/odata-service-writer@0.31.3

## 0.18.104

_Released: 2026-03-26T20:06:10Z_

### Patch Changes

- Updated dependencies [b66e827]
    - @sap-ux/project-access@1.35.17
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/inquirer-common@0.11.29
    - @sap-ux/odata-service-writer@0.31.3
    - @sap-ux/project-input-validator@0.6.72
    - @sap-ux/system-access@0.7.2

## 0.18.103

_Released: 2026-03-26T16:48:32Z_

### Patch Changes

- 96a689b: fix(ADP): Change prompt's order, first appear applications then projectType if applicable.

## 0.18.102

_Released: 2026-03-26T15:15:10Z_

### Patch Changes

- 3dcd3f7: Annotation changes are not generated from Replace OData

## 0.18.101

_Released: 2026-03-26T12:07:04Z_

### Patch Changes

- a41533f: chore(adp-tooling): upgrade runtime dependencies (adm-zip 0.5.16, axios 1.13.6, i18next 25.8.20, sanitize-filename 1.6.4)
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
- Updated dependencies [a41533f]
    - @sap-ux/axios-extension@1.25.26
    - @sap-ux/btp-utils@1.1.11
    - @sap-ux/i18n@0.3.10
    - @sap-ux/inquirer-common@0.11.28
    - @sap-ux/logger@0.8.3
    - @sap-ux/nodejs-utils@0.2.18
    - @sap-ux/odata-service-writer@0.31.2
    - @sap-ux/project-access@1.35.16
    - @sap-ux/project-input-validator@0.6.71
    - @sap-ux/store@1.5.11
    - @sap-ux/ui5-config@0.30.1
    - @sap-ux/ui5-info@0.13.16
    - @sap-ux/system-access@0.7.2

## 0.18.100

_Released: 2026-03-25T12:56:41Z_

### Patch Changes

- Updated dependencies [f384ace]
    - @sap-ux/project-access@1.35.15
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/inquirer-common@0.11.27
    - @sap-ux/odata-service-writer@0.31.1
    - @sap-ux/project-input-validator@0.6.70
    - @sap-ux/system-access@0.7.1

## 0.18.99

_Released: 2026-03-23T18:25:40Z_

### Patch Changes

- Updated dependencies [c0e05ab]
    - @sap-ux/axios-extension@1.25.25
    - @sap-ux/odata-service-writer@0.31.0
    - @sap-ux/system-access@0.7.1

## 0.18.98

_Released: 2026-03-23T10:51:10Z_

### Patch Changes

- 2cd2544: feat: Change the way business service credentials are retrieved in the ADP generator

## 0.18.97

_Released: 2026-03-20T16:07:49Z_

### Patch Changes

- Updated dependencies [25e5177]
    - @sap-ux/odata-service-writer@0.31.0
    - @sap-ux/system-access@0.7.0
    - @sap-ux/ui5-config@0.30.0
    - @sap-ux/inquirer-common@0.11.26
    - @sap-ux/project-access@1.35.14
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/project-input-validator@0.6.69

## 0.18.96

_Released: 2026-03-18T16:51:44Z_

### Patch Changes

- @sap-ux/inquirer-common@0.11.25

## 0.18.95

_Released: 2026-03-18T15:22:00Z_

### Patch Changes

- 4f86250: feat: Adjust mini wizard behavior for CF scenario

## 0.18.94

_Released: 2026-03-17T08:35:25Z_

### Patch Changes

- 3626b55: fix: Add New Card flow broken for OVP adaptation projects

## 0.18.93

_Released: 2026-03-17T07:55:04Z_

### Patch Changes

- a854433: feat: Handle i18n translations from key user changes in ADP generator
- Updated dependencies [a854433]
    - @sap-ux/axios-extension@1.25.24
    - @sap-ux/odata-service-writer@0.30.1
    - @sap-ux/system-access@0.6.66

## 0.18.92

_Released: 2026-03-17T01:04:22Z_

### Patch Changes

- 5d452e5: fix(deps): update dependency nock to v14
- 55417bb: fix(deps): update dependency i18next to v25.8.18
- Updated dependencies [5d452e5]
- Updated dependencies [55417bb]
    - @sap-ux/axios-extension@1.25.23
    - @sap-ux/btp-utils@1.1.10
    - @sap-ux/system-access@0.6.65
    - @sap-ux/ui5-info@0.13.15
    - @sap-ux/inquirer-common@0.11.24
    - @sap-ux/odata-service-writer@0.30.1
    - @sap-ux/project-input-validator@0.6.68
    - @sap-ux/store@1.5.10
    - @sap-ux/nodejs-utils@0.2.17
    - @sap-ux/ui5-config@0.29.21

## 0.18.91

_Released: 2026-03-13T07:45:50Z_

### Patch Changes

- 53af342: feat: Create service keys

## 0.18.90

_Released: 2026-03-10T13:28:49Z_

### Patch Changes

- 05f3f4c: fix: Various ADP Generator fixes for CF flow

## 0.18.89

_Released: 2026-03-06T13:19:33Z_

### Patch Changes

- Updated dependencies [3edf6d7]
    - @sap-ux/odata-service-writer@0.30.0
    - @sap-ux/inquirer-common@0.11.23

## 0.18.88

_Released: 2026-03-06T10:26:32Z_

### Patch Changes

- f14a3d1: fix: Use the cloudDevAdaptationStatus property in the app filter only for cloud apps.

## 0.18.87

_Released: 2026-03-05T23:21:37Z_

### Patch Changes

- Updated dependencies [2d21925]
    - @sap-ux/axios-extension@1.25.22
    - @sap-ux/odata-service-writer@0.29.34
    - @sap-ux/system-access@0.6.64

## 0.18.86

_Released: 2026-03-05T16:08:22Z_

### Patch Changes

- Updated dependencies [d834713]
    - @sap-ux/project-access@1.35.13
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/inquirer-common@0.11.22
    - @sap-ux/odata-service-writer@0.29.34
    - @sap-ux/project-input-validator@0.6.67
    - @sap-ux/system-access@0.6.63

## 0.18.85

_Released: 2026-03-05T15:09:36Z_

### Patch Changes

- 5d458c7: fix(deps): update dependency uuid to v13

## 0.18.84

_Released: 2026-03-05T12:30:25Z_

### Patch Changes

- 83ca0e9: fix(deps): update dependency cross-env to v10
- fdd57de: fix(deps): update dependency dotenv to v17
- Updated dependencies [7c06ef0]
    - @sap-ux/axios-extension@1.25.21
    - @sap-ux/inquirer-common@0.11.21
    - @sap-ux/odata-service-writer@0.29.33
    - @sap-ux/project-access@1.35.12
    - @sap-ux/ui5-config@0.29.21
    - @sap-ux/system-access@0.6.63
    - @sap-ux/project-input-validator@0.6.66

## 0.18.83

_Released: 2026-03-05T10:41:09Z_

### Patch Changes

- Updated dependencies [5aff25c]
    - @sap-ux/odata-service-writer@0.29.32
    - @sap-ux/inquirer-common@0.11.20

## 0.18.82

_Released: 2026-03-04T22:42:20Z_

### Patch Changes

- f5f9a78: fix(deps): update dependency @sap-devx/yeoman-ui-types to v1.22.0
- Updated dependencies [f5f9a78]
- Updated dependencies [ac58145]
- Updated dependencies [45d4797]
    - @sap-ux/inquirer-common@0.11.19
    - @sap-ux/odata-service-writer@0.29.31
    - @sap-ux/logger@0.8.2
    - @sap-ux/axios-extension@1.25.20
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/nodejs-utils@0.2.16
    - @sap-ux/project-access@1.35.11
    - @sap-ux/store@1.5.9
    - @sap-ux/system-access@0.6.62
    - @sap-ux/ui5-info@0.13.14
    - @sap-ux/ui5-config@0.29.20

## 0.18.81

_Released: 2026-03-04T15:52:08Z_

### Patch Changes

- Updated dependencies [2302698]
- Updated dependencies [96e9b9e]
    - @sap-ux/inquirer-common@0.11.18
    - @sap-ux/odata-service-writer@0.29.30
    - @sap-ux/axios-extension@1.25.19
    - @sap-ux/system-access@0.6.61

## 0.18.80

_Released: 2026-03-04T14:39:10Z_

### Patch Changes

- c09b843: (ADP) Add small refactoring to deployment validatiors and remove the redundant ui5 config hasBuilderKey() method.
- Updated dependencies [c09b843]
    - @sap-ux/ui5-config@0.29.20
    - @sap-ux/odata-service-writer@0.29.29
    - @sap-ux/project-access@1.35.11
    - @sap-ux/inquirer-common@0.11.17
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/project-input-validator@0.6.65
    - @sap-ux/system-access@0.6.60

## 0.18.79

_Released: 2026-03-04T11:03:29Z_

### Patch Changes

- 2d42592: fix: Various fixes for Adaptation Project for Cloud Foundry scenario

## 0.18.78

_Released: 2026-03-03T08:27:12Z_

### Patch Changes

- 4af92b5: add node: proto prefix to imports
- Updated dependencies [4af92b5]
    - @sap-ux/axios-extension@1.25.18
    - @sap-ux/odata-service-writer@0.29.28
    - @sap-ux/system-access@0.6.60

## 0.18.77

_Released: 2026-02-27T15:42:39Z_

### Patch Changes

- Updated dependencies [ca2566b]
    - @sap-ux/odata-service-writer@0.29.28
    - @sap-ux/axios-extension@1.25.17
    - @sap-ux/project-access@1.35.10
    - @sap-ux/inquirer-common@0.11.16
    - @sap-ux/system-access@0.6.59
    - @sap-ux/project-input-validator@0.6.64

## 0.18.76

_Released: 2026-02-26T10:46:59Z_

### Patch Changes

- 6c993f3: fix: turn off i18next support notice
- Updated dependencies [6c993f3]
    - @sap-ux/project-input-validator@0.6.63
    - @sap-ux/odata-service-writer@0.29.27
    - @sap-ux/inquirer-common@0.11.15
    - @sap-ux/store@1.5.8
    - @sap-ux/system-access@0.6.58
    - @sap-ux/ui5-config@0.29.19

## 0.18.75

_Released: 2026-02-25T14:21:41Z_

### Patch Changes

- ed1399d: Fix: Change custom column creation in v4 from addXML to appDescr change

## 0.18.74

_Released: 2026-02-23T22:35:31Z_

### Patch Changes

- c043712: fix(deps): update dependency supertest to v7.2.2
- Updated dependencies [fd8de2b]
- Updated dependencies [c043712]
- Updated dependencies [b96de78]
    - @sap-ux/i18n@0.3.9
    - @sap-ux/axios-extension@1.25.16
    - @sap-ux/project-input-validator@0.6.62
    - @sap-ux/project-access@1.35.9
    - @sap-ux/odata-service-writer@0.29.26
    - @sap-ux/system-access@0.6.57
    - @sap-ux/inquirer-common@0.11.14

## 0.18.73

_Released: 2026-02-23T19:07:48Z_

### Patch Changes

- Updated dependencies [0ecc5f1]
- Updated dependencies [cc1c422]
    - @sap-ux/project-access@1.35.8
    - @sap-ux/i18n@0.3.8
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/inquirer-common@0.11.13
    - @sap-ux/odata-service-writer@0.29.25
    - @sap-ux/project-input-validator@0.6.61
    - @sap-ux/system-access@0.6.56

## 0.18.72

_Released: 2026-02-23T15:13:48Z_

### Patch Changes

- ce9f074: chore: bump adaptation project for cf dependency versions

## 0.18.71

_Released: 2026-02-20T21:31:31Z_

### Patch Changes

- Updated dependencies [d92cd35]
    - @sap-ux/ui5-config@0.29.19
    - @sap-ux/odata-service-writer@0.29.24
    - @sap-ux/project-access@1.35.7
    - @sap-ux/inquirer-common@0.11.12
    - @sap-ux/axios-extension@1.25.15
    - @sap-ux/project-input-validator@0.6.60
    - @sap-ux/system-access@0.6.56

## 0.18.70

_Released: 2026-02-20T20:20:17Z_

### Patch Changes

- d588c26: fix(deps): update dependency rimraf to v6.1.3
- Updated dependencies [ff634b0]
- Updated dependencies [d588c26]
    - @sap-ux/inquirer-common@0.11.11
    - @sap-ux/odata-service-writer@0.29.23
    - @sap-ux/system-access@0.6.56
    - @sap-ux/axios-extension@1.25.15

## 0.18.69

_Released: 2026-02-20T16:17:11Z_

### Patch Changes

- cbd340a: fix(deps): update dependency i18next to v25.8.12
- Updated dependencies [cbd340a]
    - @sap-ux/inquirer-common@0.11.10
    - @sap-ux/odata-service-writer@0.29.22
    - @sap-ux/project-input-validator@0.6.59
    - @sap-ux/store@1.5.7
    - @sap-ux/system-access@0.6.55
    - @sap-ux/ui5-config@0.29.18

## 0.18.68

_Released: 2026-02-20T13:46:55Z_

### Patch Changes

- Updated dependencies [bb310dc]
- Updated dependencies [e5bc3ca]
    - @sap-ux/inquirer-common@0.11.9
    - @sap-ux/nodejs-utils@0.2.16
    - @sap-ux/odata-service-writer@0.29.21
    - @sap-ux/project-access@1.35.6
    - @sap-ux/ui5-config@0.29.18
    - @sap-ux/ui5-info@0.13.13
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/project-input-validator@0.6.58
    - @sap-ux/system-access@0.6.54

## 0.18.67

_Released: 2026-02-20T11:22:50Z_

### Patch Changes

- d1b13c4: fix: rewrite URLs based on xs-app.json in backend-proxy-middleware-cf

## 0.18.66

_Released: 2026-02-18T21:45:35Z_

### Patch Changes

- Updated dependencies [d57cc47]
    - @sap-ux/odata-service-writer@0.29.20
    - @sap-ux/axios-extension@1.25.14
    - @sap-ux/project-access@1.35.5
    - @sap-ux/inquirer-common@0.11.8
    - @sap-ux/system-access@0.6.54
    - @sap-ux/project-input-validator@0.6.57

## 0.18.65

_Released: 2026-02-16T18:48:13Z_

### Patch Changes

- dd2131c: Axios upgrade from bas-sdk
- Updated dependencies [dd2131c]
    - @sap-ux/btp-utils@1.1.9
    - @sap-ux/axios-extension@1.25.13
    - @sap-ux/inquirer-common@0.11.7
    - @sap-ux/nodejs-utils@0.2.15
    - @sap-ux/system-access@0.6.53
    - @sap-ux/odata-service-writer@0.29.19

## 0.18.64

_Released: 2026-02-16T16:08:11Z_

### Patch Changes

- e7f58d7: (ADP) Introduce Private Cloud feature
- Updated dependencies [bda7356]
- Updated dependencies [e7f58d7]
    - @sap-ux/axios-extension@1.25.12
    - @sap-ux/ui5-config@0.29.17
    - @sap-ux/odata-service-writer@0.29.19
    - @sap-ux/system-access@0.6.52
    - @sap-ux/project-access@1.35.4
    - @sap-ux/inquirer-common@0.11.6
    - @sap-ux/project-input-validator@0.6.56

## 0.18.63

_Released: 2026-02-13T16:18:58Z_

### Patch Changes

- Updated dependencies [9f94937]
    - @sap-ux/store@1.5.6
    - @sap-ux/system-access@0.6.51
    - @sap-ux/ui5-config@0.29.16
    - @sap-ux/inquirer-common@0.11.5

## 0.18.62

_Released: 2026-02-13T09:54:38Z_

### Patch Changes

- 346f09c: feat: support reuse libraries in adaptation project for CF
- Updated dependencies [346f09c]
    - @sap-ux/project-access@1.35.3
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/inquirer-common@0.11.4
    - @sap-ux/odata-service-writer@0.29.18
    - @sap-ux/project-input-validator@0.6.55
    - @sap-ux/system-access@0.6.50

## 0.18.61

_Released: 2026-02-12T10:29:41Z_

### Patch Changes

- Updated dependencies [d2b772d]
    - @sap-ux/project-access@1.35.2
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/inquirer-common@0.11.3
    - @sap-ux/odata-service-writer@0.29.17
    - @sap-ux/project-input-validator@0.6.54
    - @sap-ux/system-access@0.6.50

## 0.18.60

_Released: 2026-02-10T23:50:15Z_

### Patch Changes

- 2fc459c: Upgrade axios
- Updated dependencies [2fc459c]
    - @sap-ux/axios-extension@1.25.11
    - @sap-ux/inquirer-common@0.11.2
    - @sap-ux/ui5-config@0.29.16
    - @sap-ux/btp-utils@1.1.8
    - @sap-ux/ui5-info@0.13.12
    - @sap-ux/odata-service-writer@0.29.16
    - @sap-ux/system-access@0.6.50
    - @sap-ux/project-access@1.35.1
    - @sap-ux/nodejs-utils@0.2.14
    - @sap-ux/project-input-validator@0.6.53

## 0.18.59

_Released: 2026-02-09T15:13:41Z_

### Patch Changes

- Updated dependencies [1ad56d1]
    - @sap-ux/inquirer-common@0.11.1

## 0.18.58

_Released: 2026-02-09T11:21:43Z_

### Patch Changes

- Updated dependencies [a5ecd7f]
    - @sap-ux/inquirer-common@0.11.0
    - @sap-ux/project-access@1.35.0
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/odata-service-writer@0.29.15
    - @sap-ux/project-input-validator@0.6.52
    - @sap-ux/system-access@0.6.49

## 0.18.57

_Released: 2026-02-05T20:09:45Z_

### Patch Changes

- Updated dependencies [467e6aa]
    - @sap-ux/project-access@1.34.7
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/odata-service-writer@0.29.14
    - @sap-ux/project-input-validator@0.6.51
    - @sap-ux/system-access@0.6.49
    - @sap-ux/inquirer-common@0.10.26

## 0.18.56

_Released: 2026-02-05T13:53:56Z_

### Patch Changes

- Updated dependencies [38e215e]
    - @sap-ux/store@1.5.5
    - @sap-ux/system-access@0.6.49
    - @sap-ux/ui5-config@0.29.15
    - @sap-ux/inquirer-common@0.10.25

## 0.18.55

_Released: 2026-02-05T13:02:56Z_

### Patch Changes

- df61c3a: feat: Prompt for credentials when not available in VSCode for adp generator

## 0.18.54

_Released: 2026-02-05T11:39:04Z_

### Patch Changes

- Updated dependencies [83e3b70]
    - @sap-ux/store@1.5.4
    - @sap-ux/system-access@0.6.48
    - @sap-ux/ui5-config@0.29.15
    - @sap-ux/inquirer-common@0.10.24

## 0.18.53

_Released: 2026-02-05T09:48:57Z_

### Patch Changes

- 8a56942: update "@sap/approuter": "^20.8.0" in cf template

## 0.18.52

_Released: 2026-02-05T08:38:39Z_

### Patch Changes

- Updated dependencies [ad321ab]
    - @sap-ux/inquirer-common@0.10.23
    - @sap-ux/nodejs-utils@0.2.13
    - @sap-ux/odata-service-writer@0.29.13
    - @sap-ux/project-access@1.34.6
    - @sap-ux/ui5-config@0.29.15
    - @sap-ux/ui5-info@0.13.11
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/project-input-validator@0.6.50
    - @sap-ux/system-access@0.6.47

## 0.18.51

_Released: 2026-02-05T06:48:22Z_

### Patch Changes

- f1e6ed6: fix: Incorrect Adaptation Project configuration for Cloud Foundry projects

## 0.18.50

_Released: 2026-02-04T22:31:27Z_

### Patch Changes

- 9f11dd2: chore - address audit issues
- Updated dependencies [9f11dd2]
    - @sap-ux/inquirer-common@0.10.22
    - @sap-ux/system-access@0.6.47
    - @sap-ux/btp-utils@1.1.7
    - @sap-ux/axios-extension@1.25.10
    - @sap-ux/nodejs-utils@0.2.12
    - @sap-ux/odata-service-writer@0.29.12

## 0.18.49

_Released: 2026-02-03T15:42:23Z_

### Patch Changes

- Updated dependencies [89175fe]
    - @sap-ux/axios-extension@1.25.9
    - @sap-ux/odata-service-writer@0.29.12
    - @sap-ux/project-access@1.34.5
    - @sap-ux/system-access@0.6.46
    - @sap-ux/inquirer-common@0.10.21
    - @sap-ux/project-input-validator@0.6.49

## 0.18.48

_Released: 2026-01-30T16:59:27Z_

### Patch Changes

- Updated dependencies [ea7a16c]
    - @sap-ux/axios-extension@1.25.8
    - @sap-ux/inquirer-common@0.10.20
    - @sap-ux/logger@0.8.1
    - @sap-ux/odata-service-writer@0.29.11
    - @sap-ux/ui5-config@0.29.14
    - @sap-ux/system-access@0.6.45
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/nodejs-utils@0.2.11
    - @sap-ux/project-access@1.34.4
    - @sap-ux/store@1.5.3
    - @sap-ux/ui5-info@0.13.10
    - @sap-ux/project-input-validator@0.6.48

## 0.18.47

_Released: 2026-01-29T14:02:02Z_

### Patch Changes

- Updated dependencies [6d71400]
    - @sap-ux/odata-service-writer@0.29.10
    - @sap-ux/project-access@1.34.3
    - @sap-ux/ui5-info@0.13.9
    - @sap-ux/inquirer-common@0.10.19
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/project-input-validator@0.6.47
    - @sap-ux/system-access@0.6.44

## 0.18.46

_Released: 2026-01-28T00:19:05Z_

### Patch Changes

- Updated dependencies [be6ea11]
    - @sap-ux/store@1.5.2
    - @sap-ux/system-access@0.6.44
    - @sap-ux/ui5-config@0.29.13
    - @sap-ux/inquirer-common@0.10.18

## 0.18.45

_Released: 2026-01-26T09:14:13Z_

### Patch Changes

- 0492325: feat(generator-adp): Developer taking over Key-User changes
- Updated dependencies [0492325]
    - @sap-ux/axios-extension@1.25.7
    - @sap-ux/odata-service-writer@0.29.9
    - @sap-ux/system-access@0.6.43

## 0.18.44

_Released: 2026-01-23T23:57:30Z_

### Patch Changes

- c707af1: fix(deps): update dependency dotenv to v16.6.1
    - @sap-ux/inquirer-common@0.10.17

## 0.18.43

_Released: 2026-01-23T22:30:10Z_

### Patch Changes

- d11943d: fix(deps): update dependency i18next to v25.8.0
- Updated dependencies [d11943d]
    - @sap-ux/inquirer-common@0.10.16
    - @sap-ux/odata-service-writer@0.29.9
    - @sap-ux/project-input-validator@0.6.46

## 0.18.42

_Released: 2026-01-23T12:49:27Z_

### Patch Changes

- Updated dependencies [32f8644]
    - @sap-ux/store@1.5.1
    - @sap-ux/system-access@0.6.42
    - @sap-ux/ui5-config@0.29.13
    - @sap-ux/inquirer-common@0.10.15

## 0.18.41

_Released: 2026-01-19T12:47:48Z_

### Patch Changes

- Updated dependencies [9aad34c]
    - @sap-ux/ui5-info@0.13.8
    - @sap-ux/inquirer-common@0.10.14

## 0.18.40

_Released: 2026-01-16T13:57:39Z_

### Patch Changes

- Updated dependencies [be67fc4]
- Updated dependencies [be67fc4]
    - @sap-ux/ui5-config@0.29.13
    - @sap-ux/project-access@1.34.2
    - @sap-ux/odata-service-writer@0.29.8
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/project-input-validator@0.6.45
    - @sap-ux/system-access@0.6.41
    - @sap-ux/inquirer-common@0.10.13

## 0.18.39

_Released: 2026-01-16T12:32:24Z_

### Patch Changes

- Updated dependencies [c9fd939]
    - @sap-ux/store@1.5.0
    - @sap-ux/system-access@0.6.41
    - @sap-ux/ui5-config@0.29.12
    - @sap-ux/inquirer-common@0.10.12

## 0.18.38

_Released: 2026-01-15T14:14:39Z_

### Patch Changes

- Updated dependencies [55ac9f0]
    - @sap-ux/project-access@1.34.1
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/odata-service-writer@0.29.7
    - @sap-ux/project-input-validator@0.6.44
    - @sap-ux/system-access@0.6.40
    - @sap-ux/inquirer-common@0.10.11

## 0.18.37

_Released: 2026-01-14T17:56:49Z_

### Patch Changes

- Updated dependencies [b132944]
    - @sap-ux/project-access@1.34.0
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/odata-service-writer@0.29.6
    - @sap-ux/project-input-validator@0.6.43
    - @sap-ux/system-access@0.6.40
    - @sap-ux/inquirer-common@0.10.10

## 0.18.36

_Released: 2026-01-14T13:30:42Z_

### Patch Changes

- ce4b29c: Upgrade qs/body-parser/express

## 0.18.35

_Released: 2026-01-12T12:01:34Z_

### Patch Changes

- Updated dependencies [f13d1c2]
    - @sap-ux/project-access@1.33.2
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/odata-service-writer@0.29.5
    - @sap-ux/project-input-validator@0.6.42
    - @sap-ux/system-access@0.6.40
    - @sap-ux/inquirer-common@0.10.9

## 0.18.34

_Released: 2026-01-09T11:35:48Z_

### Patch Changes

- e111d0d: fix sonar issues
- Updated dependencies [e111d0d]
    - @sap-ux/axios-extension@1.25.6
    - @sap-ux/inquirer-common@0.10.8
    - @sap-ux/project-access@1.33.1
    - @sap-ux/odata-service-writer@0.29.4
    - @sap-ux/system-access@0.6.40
    - @sap-ux/project-input-validator@0.6.41

## 0.18.33

_Released: 2026-01-08T17:12:17Z_

### Patch Changes

- Updated dependencies [2204ad3]
    - @sap-ux/odata-service-writer@0.29.3
    - @sap-ux/axios-extension@1.25.5
    - @sap-ux/inquirer-common@0.10.7
    - @sap-ux/system-access@0.6.39

## 0.18.32

_Released: 2026-01-07T16:03:58Z_

### Patch Changes

- Updated dependencies [4e0f204]
    - @sap-ux/axios-extension@1.25.4
    - @sap-ux/odata-service-writer@0.29.2
    - @sap-ux/system-access@0.6.38

## 0.18.31

_Released: 2026-01-07T10:20:40Z_

### Patch Changes

- Updated dependencies [6382440]
    - @sap-ux/inquirer-common@0.10.6

## 0.18.30

_Released: 2026-01-06T14:37:31Z_

### Patch Changes

- Updated dependencies [03598eb]
    - @sap-ux/ui5-info@0.13.7
    - @sap-ux/inquirer-common@0.10.5

## 0.18.29

_Released: 2026-01-05T14:16:22Z_

### Patch Changes

- @sap-ux/inquirer-common@0.10.4

## 0.18.28

_Released: 2025-12-22T17:36:43Z_

### Patch Changes

- Updated dependencies [14a1bc2]
    - @sap-ux/axios-extension@1.25.3
    - @sap-ux/odata-service-writer@0.29.2
    - @sap-ux/system-access@0.6.37

## 0.18.27

_Released: 2025-12-19T11:36:13Z_

### Patch Changes

- Updated dependencies [c7f9a60]
- Updated dependencies [c7f9a60]
    - @sap-ux/logger@0.8.0
    - @sap-ux/project-access@1.33.0
    - @sap-ux/axios-extension@1.25.2
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/inquirer-common@0.10.3
    - @sap-ux/nodejs-utils@0.2.11
    - @sap-ux/store@1.4.2
    - @sap-ux/system-access@0.6.36
    - @sap-ux/ui5-info@0.13.6
    - @sap-ux/odata-service-writer@0.29.2
    - @sap-ux/project-input-validator@0.6.40
    - @sap-ux/ui5-config@0.29.12

## 0.18.26

_Released: 2025-12-18T21:05:02Z_

### Patch Changes

- a9471d0: fix sonar issues
- Updated dependencies [a9471d0]
    - @sap-ux/project-input-validator@0.6.39
    - @sap-ux/odata-service-writer@0.29.1
    - @sap-ux/axios-extension@1.25.1
    - @sap-ux/inquirer-common@0.10.2
    - @sap-ux/project-access@1.32.17
    - @sap-ux/system-access@0.6.35
    - @sap-ux/nodejs-utils@0.2.11
    - @sap-ux/ui5-config@0.29.12
    - @sap-ux/ui5-info@0.13.5
    - @sap-ux/logger@0.7.3
    - @sap-ux/store@1.4.1
    - @sap-ux/i18n@0.3.7
    - @sap-ux/btp-utils@1.1.6

## 0.18.25

_Released: 2025-12-18T13:13:52Z_

### Patch Changes

- Updated dependencies [691ab27]
    - @sap-ux/odata-service-writer@0.29.0
    - @sap-ux/inquirer-common@0.10.1

## 0.18.24

_Released: 2025-12-18T08:56:52Z_

### Patch Changes

- Updated dependencies [5287327]
    - @sap-ux/odata-service-writer@0.28.0
    - @sap-ux/axios-extension@1.25.0
    - @sap-ux/inquirer-common@0.10.0
    - @sap-ux/system-access@0.6.34

## 0.18.23

_Released: 2025-12-17T13:45:40Z_

### Patch Changes

- a79eb1b: feat: Adding points of telemetry data for ADP generator

## 0.18.22

_Released: 2025-12-16T11:43:52Z_

### Patch Changes

- Updated dependencies [ba58398]
    - @sap-ux/store@1.4.0
    - @sap-ux/system-access@0.6.33
    - @sap-ux/ui5-config@0.29.11
    - @sap-ux/inquirer-common@0.9.17

## 0.18.21

_Released: 2025-12-15T10:50:50Z_

### Patch Changes

- 4ecfbe2: Chore - upgrade eslint devDependenies, convert to flat config and fix lint issues.
- Updated dependencies [4ecfbe2]
    - @sap-ux/project-input-validator@0.6.38
    - @sap-ux/odata-service-writer@0.27.38
    - @sap-ux/axios-extension@1.24.6
    - @sap-ux/inquirer-common@0.9.16
    - @sap-ux/project-access@1.32.16
    - @sap-ux/system-access@0.6.32
    - @sap-ux/nodejs-utils@0.2.10
    - @sap-ux/ui5-config@0.29.11
    - @sap-ux/btp-utils@1.1.6
    - @sap-ux/ui5-info@0.13.4
    - @sap-ux/logger@0.7.2
    - @sap-ux/store@1.3.5
    - @sap-ux/i18n@0.3.6

## 0.18.20

_Released: 2025-12-12T12:38:21Z_

### Patch Changes

- Updated dependencies [7217d7d]
    - @sap-ux/project-access@1.32.15
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/odata-service-writer@0.27.37
    - @sap-ux/project-input-validator@0.6.37
    - @sap-ux/system-access@0.6.31
    - @sap-ux/inquirer-common@0.9.15

## 0.18.19

_Released: 2025-12-12T09:02:37Z_

### Patch Changes

- Updated dependencies [e1647fe]
    - @sap-ux/odata-service-writer@0.27.36
    - @sap-ux/inquirer-common@0.9.14

## 0.18.18

_Released: 2025-12-10T20:04:51Z_

### Patch Changes

- Updated dependencies [4bdced0]
    - @sap-ux/project-access@1.32.14
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/odata-service-writer@0.27.35
    - @sap-ux/project-input-validator@0.6.36
    - @sap-ux/system-access@0.6.31
    - @sap-ux/inquirer-common@0.9.13

## 0.18.17

_Released: 2025-12-10T09:08:56Z_

### Patch Changes

- Updated dependencies [985223a]
    - @sap-ux/project-access@1.32.13
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/odata-service-writer@0.27.34
    - @sap-ux/project-input-validator@0.6.35
    - @sap-ux/system-access@0.6.31
    - @sap-ux/inquirer-common@0.9.12

## 0.18.16

_Released: 2025-12-08T17:56:48Z_

### Patch Changes

- 037a430: fix high severity Sonar issues
- Updated dependencies [037a430]
    - @sap-ux/axios-extension@1.24.5
    - @sap-ux/system-access@0.6.31
    - @sap-ux/nodejs-utils@0.2.9
    - @sap-ux/store@1.3.4
    - @sap-ux/odata-service-writer@0.27.33
    - @sap-ux/inquirer-common@0.9.11
    - @sap-ux/ui5-config@0.29.10

## 0.18.15

_Released: 2025-12-08T11:51:00Z_

### Patch Changes

- Updated dependencies [f71a139]
    - @sap-ux/axios-extension@1.24.4
    - @sap-ux/odata-service-writer@0.27.33
    - @sap-ux/system-access@0.6.30

## 0.18.14

_Released: 2025-12-05T12:18:49Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.10

## 0.18.13

_Released: 2025-12-04T10:42:12Z_

### Patch Changes

- Updated dependencies [45fe64e]
    - @sap-ux/project-access@1.32.12
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/odata-service-writer@0.27.33
    - @sap-ux/project-input-validator@0.6.34
    - @sap-ux/system-access@0.6.29
    - @sap-ux/inquirer-common@0.9.9

## 0.18.12

_Released: 2025-12-04T07:10:48Z_

### Patch Changes

- 324d8ed: feat: Enable Adaptation Editor for CF projects

## 0.18.11

_Released: 2025-11-28T13:51:14Z_

### Patch Changes

- 9c66de4: fix: remove hard coded usage of webapp folder name

## 0.18.10

_Released: 2025-11-27T14:58:09Z_

### Patch Changes

- Updated dependencies [07725fe]
    - @sap-ux/project-access@1.32.11
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/odata-service-writer@0.27.32
    - @sap-ux/project-input-validator@0.6.33
    - @sap-ux/system-access@0.6.29
    - @sap-ux/inquirer-common@0.9.8

## 0.18.9

_Released: 2025-11-26T14:39:37Z_

### Patch Changes

- Updated dependencies [5d0598d]
    - @sap-ux/odata-service-writer@0.27.31
    - @sap-ux/axios-extension@1.24.3
    - @sap-ux/ui5-config@0.29.10
    - @sap-ux/inquirer-common@0.9.7
    - @sap-ux/system-access@0.6.29
    - @sap-ux/project-access@1.32.10
    - @sap-ux/project-input-validator@0.6.32

## 0.18.8

_Released: 2025-11-26T12:17:21Z_

### Patch Changes

- Updated dependencies [1c45a4d]
    - @sap-ux/ui5-info@0.13.3
    - @sap-ux/inquirer-common@0.9.6

## 0.18.7

_Released: 2025-11-26T00:12:42Z_

### Patch Changes

- Updated dependencies [597834f]
    - @sap-ux/inquirer-common@0.9.5

## 0.18.6

_Released: 2025-11-24T12:45:14Z_

### Patch Changes

- Updated dependencies [7c09c8e]
- Updated dependencies [1c13c9c]
    - @sap-ux/project-access@1.32.9
    - @sap-ux/axios-extension@1.24.2
    - @sap-ux/odata-service-writer@0.27.30
    - @sap-ux/project-input-validator@0.6.31
    - @sap-ux/system-access@0.6.28
    - @sap-ux/inquirer-common@0.9.4

## 0.18.5

_Released: 2025-11-21T15:52:30Z_

### Patch Changes

- 6872b31: fix: System SAPUI5 version not available for selection in ADP generator

## 0.18.4

_Released: 2025-11-18T12:29:09Z_

### Patch Changes

- 5475b5b: Store fragment parent control info in fragment body

## 0.18.3

_Released: 2025-11-12T16:47:06Z_

### Patch Changes

- 744fa93: Updating @ui5/cli references to v4 and align version

## 0.18.2

_Released: 2025-11-12T13:11:21Z_

### Patch Changes

- 92ec778: feat: Replace existing inbounds scenario now replaces all inbounds in FLP configuration generator for ADP

## 0.18.1

_Released: 2025-11-12T08:08:16Z_

### Patch Changes

- 3017ce7: chore: Update @sap/cf-tools version to latest to avoid security issues

## 0.18.0

_Released: 2025-11-10T14:56:50Z_

### Minor Changes

- aa2c7df: Bump specVersion

## 0.17.8

_Released: 2025-11-07T13:23:57Z_

### Patch Changes

- Updated dependencies [fef7496]
    - @sap-ux/ui5-info@0.13.2
    - @sap-ux/inquirer-common@0.9.3

## 0.17.7

_Released: 2025-11-06T15:12:51Z_

### Patch Changes

- @sap-ux/inquirer-common@0.9.2

## 0.17.6

_Released: 2025-11-05T06:53:42Z_

### Patch Changes

- cfe9c13: Add deep link to package and changelog to README.md
- Updated dependencies [cfe9c13]
    - @sap-ux/project-input-validator@0.6.30
    - @sap-ux/odata-service-writer@0.27.29
    - @sap-ux/inquirer-common@0.9.1
    - @sap-ux/project-access@1.32.8
    - @sap-ux/system-access@0.6.28
    - @sap-ux/nodejs-utils@0.2.8
    - @sap-ux/ui5-config@0.29.9
    - @sap-ux/btp-utils@1.1.5
    - @sap-ux/ui5-info@0.13.1
    - @sap-ux/logger@0.7.1
    - @sap-ux/store@1.3.3
    - @sap-ux/i18n@0.3.5
    - @sap-ux/axios-extension@1.24.2

## 0.17.5

_Released: 2025-11-03T10:50:00Z_

### Patch Changes

- Updated dependencies [4ddcff3]
    - @sap-ux/inquirer-common@0.9.0

## 0.17.4

_Released: 2025-10-31T13:35:34Z_

### Patch Changes

- Updated dependencies [cc65eec]
    - @sap-ux/store@1.3.2
    - @sap-ux/system-access@0.6.27
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.10

## 0.17.3

_Released: 2025-10-30T10:09:21Z_

### Patch Changes

- Updated dependencies [3253294]
    - @sap-ux/axios-extension@1.24.1
    - @sap-ux/system-access@0.6.26

## 0.17.2

_Released: 2025-10-29T17:02:38Z_

### Patch Changes

- Updated dependencies [ae8dbc6]
    - @sap-ux/store@1.3.1
    - @sap-ux/system-access@0.6.25
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.9

## 0.17.1

_Released: 2025-10-29T11:04:17Z_

### Patch Changes

- Updated dependencies [36b0f19]
    - @sap-ux/store@1.3.0
    - @sap-ux/system-access@0.6.24
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.8

## 0.17.0

_Released: 2025-10-28T13:36:39Z_

### Minor Changes

- cdeb18b: feat: Integrate a new ABAP api for retrieval of the UI5 framework version for a system in the ADP generator.

### Patch Changes

- Updated dependencies [cdeb18b]
    - @sap-ux/axios-extension@1.24.0
    - @sap-ux/system-access@0.6.23

## 0.16.14

_Released: 2025-10-28T09:08:24Z_

### Patch Changes

- 05ecba6: feat: Adapt CF projects' structure to work with preview-middleware

## 0.16.13

_Released: 2025-10-27T13:41:31Z_

### Patch Changes

- Updated dependencies [d895232]
    - @sap-ux/project-access@1.32.7
    - @sap-ux/axios-extension@1.23.1
    - @sap-ux/odata-service-writer@0.27.28
    - @sap-ux/project-input-validator@0.6.29
    - @sap-ux/system-access@0.6.22
    - @sap-ux/inquirer-common@0.8.7

## 0.16.12

_Released: 2025-10-22T18:56:41Z_

### Patch Changes

- fa9580c: chore - Rimraf upgrade
    - @sap-ux/axios-extension@1.23.1
    - @sap-ux/inquirer-common@0.8.6
    - @sap-ux/system-access@0.6.22

## 0.16.11

_Released: 2025-10-22T12:44:17Z_

### Patch Changes

- 27fb53e: fix: CF integration tests and sonar issues

## 0.16.10

_Released: 2025-10-22T09:32:12Z_

### Patch Changes

- Updated dependencies [ea0a942]
    - @sap-ux/project-access@1.32.6
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/odata-service-writer@0.27.27
    - @sap-ux/project-input-validator@0.6.28
    - @sap-ux/system-access@0.6.21
    - @sap-ux/inquirer-common@0.8.5

## 0.16.9

_Released: 2025-10-21T09:37:06Z_

### Patch Changes

- Updated dependencies [06bc541]
    - @sap-ux/inquirer-common@0.8.4

## 0.16.8

_Released: 2025-10-21T07:47:50Z_

### Patch Changes

- Updated dependencies [c5d7915]
    - @sap-ux/project-access@1.32.5
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/odata-service-writer@0.27.26
    - @sap-ux/project-input-validator@0.6.27
    - @sap-ux/system-access@0.6.21
    - @sap-ux/inquirer-common@0.8.3

## 0.16.7

_Released: 2025-10-17T14:58:57Z_

### Patch Changes

- 233259c: fix: Remove sap-appvar-id parameter from FLP configuration changes for ADP

## 0.16.6

_Released: 2025-10-17T11:37:38Z_

### Patch Changes

- Updated dependencies [f8c596d]
    - @sap-ux/store@1.2.1
    - @sap-ux/system-access@0.6.21
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.8.2

## 0.16.5

_Released: 2025-10-17T09:45:11Z_

### Patch Changes

- @sap-ux/inquirer-common@0.8.1

## 0.16.4

_Released: 2025-10-15T16:45:46Z_

### Patch Changes

- Updated dependencies [4053369]
    - @sap-ux/inquirer-common@0.8.0

## 0.16.3

_Released: 2025-10-15T14:30:03Z_

### Patch Changes

- 441be86: fix: Remove CF flow from the ADP Generator and fix template resolution problem

## 0.16.2

_Released: 2025-10-14T15:08:41Z_

### Patch Changes

- 3e4bf96: axios update 1.12.2

## 0.16.1

_Released: 2025-10-14T13:22:30Z_

### Patch Changes

- Updated dependencies [bacaf93]
    - @sap-ux/axios-extension@1.23.0
    - @sap-ux/store@1.2.0
    - @sap-ux/system-access@0.6.20
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/inquirer-common@0.7.51

## 0.16.0

_Released: 2025-10-13T14:40:48Z_

### Minor Changes

- 247a5a9: feat: Add ADP Generator Cloud Foundry prompting code

### Patch Changes

- Updated dependencies [247a5a9]
    - @sap-ux/project-input-validator@0.6.26

## 0.15.38

_Released: 2025-10-13T07:04:12Z_

### Patch Changes

- 1df9184: fix: Add SAPUI5 Component Usage wizard generates file with wrong property

## 0.15.37

_Released: 2025-10-10T13:53:56Z_

### Patch Changes

- Updated dependencies [bba16a6]
    - @sap-ux/ui5-info@0.13.0
    - @sap-ux/inquirer-common@0.7.50

## 0.15.36

_Released: 2025-10-10T12:22:06Z_

### Patch Changes

- Updated dependencies [9e94382]
    - @sap-ux/ui5-config@0.29.8
    - @sap-ux/odata-service-writer@0.27.25
    - @sap-ux/project-access@1.32.4
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/project-input-validator@0.6.25
    - @sap-ux/system-access@0.6.19
    - @sap-ux/inquirer-common@0.7.49

## 0.15.35

_Released: 2025-10-10T09:39:17Z_

### Patch Changes

- e015869: chore: patch inquirer dependency

## 0.15.34

_Released: 2025-10-07T13:15:25Z_

### Patch Changes

- Updated dependencies [b268021]
    - @sap-ux/nodejs-utils@0.2.7
    - @sap-ux/inquirer-common@0.7.48

## 0.15.33

_Released: 2025-10-06T17:09:01Z_

### Patch Changes

- 43a2446: chore: fix Sonar issues
- Updated dependencies [43a2446]
    - @sap-ux/project-input-validator@0.6.24
    - @sap-ux/odata-service-writer@0.27.24
    - @sap-ux/axios-extension@1.22.10
    - @sap-ux/inquirer-common@0.7.47
    - @sap-ux/project-access@1.32.3
    - @sap-ux/system-access@0.6.19
    - @sap-ux/nodejs-utils@0.2.6
    - @sap-ux/ui5-config@0.29.7
    - @sap-ux/btp-utils@1.1.4
    - @sap-ux/ui5-info@0.12.4
    - @sap-ux/store@1.1.5
    - @sap-ux/i18n@0.3.4

## 0.15.32

_Released: 2025-10-06T10:53:53Z_

### Patch Changes

- Updated dependencies [d866995]
    - @sap-ux/ui5-config@0.29.6
    - @sap-ux/odata-service-writer@0.27.23
    - @sap-ux/project-access@1.32.2
    - @sap-ux/axios-extension@1.22.9
    - @sap-ux/project-input-validator@0.6.23
    - @sap-ux/system-access@0.6.18
    - @sap-ux/inquirer-common@0.7.46

## 0.15.31

_Released: 2025-09-23T20:14:56Z_

### Patch Changes

- Updated dependencies [998954b]
    - @sap-ux/btp-utils@1.1.3
    - @sap-ux/axios-extension@1.22.9
    - @sap-ux/inquirer-common@0.7.45
    - @sap-ux/nodejs-utils@0.2.5
    - @sap-ux/system-access@0.6.18

## 0.15.30

_Released: 2025-09-19T16:36:41Z_

### Patch Changes

- Updated dependencies [9872384]
    - @sap-ux/axios-extension@1.22.8
    - @sap-ux/inquirer-common@0.7.44
    - @sap-ux/ui5-config@0.29.5
    - @sap-ux/btp-utils@1.1.2
    - @sap-ux/ui5-info@0.12.3
    - @sap-ux/system-access@0.6.17
    - @sap-ux/odata-service-writer@0.27.22
    - @sap-ux/project-access@1.32.1
    - @sap-ux/nodejs-utils@0.2.4
    - @sap-ux/project-input-validator@0.6.22

## 0.15.29

_Released: 2025-09-19T00:44:48Z_

### Patch Changes

- Updated dependencies [f9b4afe]
    - @sap-ux/project-access@1.32.0
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/odata-service-writer@0.27.21
    - @sap-ux/project-input-validator@0.6.21
    - @sap-ux/system-access@0.6.16
    - @sap-ux/inquirer-common@0.7.43

## 0.15.28

_Released: 2025-09-18T07:30:28Z_

### Patch Changes

- Updated dependencies [c385a76]
    - @sap-ux/project-access@1.31.0
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/odata-service-writer@0.27.20
    - @sap-ux/project-input-validator@0.6.20
    - @sap-ux/system-access@0.6.16
    - @sap-ux/inquirer-common@0.7.42

## 0.15.27

_Released: 2025-09-16T06:28:11Z_

### Patch Changes

- Updated dependencies [8ccc4da]
    - @sap-ux/ui5-config@0.29.4
    - @sap-ux/odata-service-writer@0.27.19
    - @sap-ux/project-access@1.30.14
    - @sap-ux/axios-extension@1.22.7
    - @sap-ux/project-input-validator@0.6.19
    - @sap-ux/system-access@0.6.16
    - @sap-ux/inquirer-common@0.7.41

## 0.15.26

_Released: 2025-09-11T11:04:24Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.40

## 0.15.25

_Released: 2025-09-03T14:26:25Z_

### Patch Changes

- f46dd02: fix: Deploy Config generator does not allow package with CloudReady and OnPremise project types

## 0.15.24

_Released: 2025-09-02T13:22:05Z_

### Patch Changes

- @sap-ux/axios-extension@1.22.7
- @sap-ux/inquirer-common@0.7.39
- @sap-ux/system-access@0.6.16

## 0.15.23

_Released: 2025-09-01T12:06:20Z_

### Patch Changes

- Updated dependencies [77c1459]
    - @sap-ux/store@1.1.4
    - @sap-ux/system-access@0.6.15
    - @sap-ux/ui5-config@0.29.3
    - @sap-ux/inquirer-common@0.7.38

## 0.15.22

_Released: 2025-08-28T13:37:07Z_

### Patch Changes

- Updated dependencies [4cfebaf]
    - @sap-ux/axios-extension@1.22.6
    - @sap-ux/inquirer-common@0.7.37
    - @sap-ux/ui5-config@0.29.3
    - @sap-ux/btp-utils@1.1.1
    - @sap-ux/ui5-info@0.12.2
    - @sap-ux/system-access@0.6.14
    - @sap-ux/odata-service-writer@0.27.18
    - @sap-ux/project-access@1.30.13
    - @sap-ux/nodejs-utils@0.2.3
    - @sap-ux/project-input-validator@0.6.18

## 0.15.21

_Released: 2025-08-25T12:19:51Z_

### Patch Changes

- 384bb40: fix: Deploy Config generator does not show cloud-specific prompts for ADP when login is required

## 0.15.20

_Released: 2025-08-21T14:27:46Z_

### Patch Changes

- Updated dependencies [c6a0062]
    - @sap-ux/store@1.1.3
    - @sap-ux/system-access@0.6.13
    - @sap-ux/ui5-config@0.29.2
    - @sap-ux/inquirer-common@0.7.36

## 0.15.19

_Released: 2025-08-20T12:18:39Z_

### Patch Changes

- 0729936: fix: ADP Generator templates / sub-generator resolution problem

## 0.15.18

_Released: 2025-08-20T06:12:11Z_

### Patch Changes

- 9f84298: fix: corrected path parameter to use project path instead of web app path

## 0.15.17

_Released: 2025-08-14T14:36:13Z_

### Patch Changes

- 178dbea: sanitize ignoreCertError (singular) configration option to ignoreCertErrors (plural)
- Updated dependencies [178dbea]
    - @sap-ux/odata-service-writer@0.27.17
    - @sap-ux/ui5-config@0.29.2
    - @sap-ux/project-access@1.30.12
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/project-input-validator@0.6.17
    - @sap-ux/system-access@0.6.12
    - @sap-ux/inquirer-common@0.7.35

## 0.15.16

_Released: 2025-08-13T10:00:10Z_

### Patch Changes

- @sap-ux/i18n@0.3.3
- @sap-ux/project-access@1.30.11
- @sap-ux/axios-extension@1.22.5
- @sap-ux/odata-service-writer@0.27.16
- @sap-ux/project-input-validator@0.6.16
- @sap-ux/system-access@0.6.12
- @sap-ux/inquirer-common@0.7.34

## 0.15.15

_Released: 2025-08-12T14:05:27Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.33

## 0.15.14

_Released: 2025-08-07T06:27:29Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.32

## 0.15.13

_Released: 2025-08-04T07:58:35Z_

### Patch Changes

- 98fbd93: Store fragment parent control info in fragment body

## 0.15.12

_Released: 2025-08-01T13:45:39Z_

### Patch Changes

- Updated dependencies [9f10a60]
    - @sap-ux/axios-extension@1.22.5
    - @sap-ux/system-access@0.6.12

## 0.15.11

_Released: 2025-08-01T09:39:39Z_

### Patch Changes

- Updated dependencies [43bc887]
    - @sap-ux/ui5-config@0.29.1
    - @sap-ux/odata-service-writer@0.27.15
    - @sap-ux/project-access@1.30.10
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/project-input-validator@0.6.15
    - @sap-ux/system-access@0.6.11
    - @sap-ux/inquirer-common@0.7.31

## 0.15.10

_Released: 2025-07-31T11:23:22Z_

### Patch Changes

- Updated dependencies [9fa7f0b]
    - @sap-ux/inquirer-common@0.7.30

## 0.15.9

_Released: 2025-07-30T19:33:46Z_

### Patch Changes

- Updated dependencies [009143e]
    - @sap-ux/i18n@0.3.2
    - @sap-ux/project-access@1.30.9
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/odata-service-writer@0.27.14
    - @sap-ux/project-input-validator@0.6.14
    - @sap-ux/system-access@0.6.11
    - @sap-ux/inquirer-common@0.7.29

## 0.15.8

_Released: 2025-07-28T22:57:52Z_

### Patch Changes

- Updated dependencies [4e0bd83]
    - @sap-ux/project-access@1.30.8
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/odata-service-writer@0.27.13
    - @sap-ux/project-input-validator@0.6.13
    - @sap-ux/system-access@0.6.11
    - @sap-ux/inquirer-common@0.7.28

## 0.15.7

_Released: 2025-07-28T08:36:50Z_

### Patch Changes

- Updated dependencies [ffac61c]
    - @sap-ux/axios-extension@1.22.4
    - @sap-ux/system-access@0.6.11

## 0.15.6

_Released: 2025-07-25T11:40:41Z_

### Patch Changes

- e25ee86: fix: remove filtering of parameters for inbounds

## 0.15.5

_Released: 2025-07-25T09:16:43Z_

### Patch Changes

- d4a45ae: fix: provide templates path parameter to handle different runtime context

## 0.15.4

_Released: 2025-07-22T13:05:35Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.27

## 0.15.3

_Released: 2025-07-21T13:01:41Z_

### Patch Changes

- Updated dependencies [07d4e25]
    - @sap-ux/ui5-info@0.12.1
    - @sap-ux/inquirer-common@0.7.26

## 0.15.2

_Released: 2025-07-17T13:47:26Z_

### Patch Changes

- Updated dependencies [84a8d56]
    - @sap-ux/nodejs-utils@0.2.2

## 0.15.1

_Released: 2025-07-17T08:59:54Z_

### Patch Changes

- 52ac1b0: feat: Add ADP manifest change wizard sub-generators

## 0.15.0

_Released: 2025-07-16T14:40:22Z_

### Minor Changes

- e53c1f8: Remove archive.zip from deploy script to allow passing any of the additional CLI params.

## 0.14.44

_Released: 2025-07-16T12:23:18Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.25

## 0.14.43

_Released: 2025-07-11T15:10:00Z_

### Patch Changes

- Updated dependencies [a1f282f]
    - @sap-ux/project-input-validator@0.6.12

## 0.14.42

_Released: 2025-07-10T11:49:34Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.24

## 0.14.41

_Released: 2025-07-08T12:06:04Z_

### Patch Changes

- Updated dependencies [58cdce6]
    - @sap-ux/project-access@1.30.7
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/odata-service-writer@0.27.12
    - @sap-ux/project-input-validator@0.6.11
    - @sap-ux/system-access@0.6.10
    - @sap-ux/inquirer-common@0.7.23

## 0.14.40

_Released: 2025-07-07T08:44:59Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.22

## 0.14.39

_Released: 2025-07-04T15:18:17Z_

### Patch Changes

- 69f62ec: i18next upgrade to 25.3.0
- Updated dependencies [69f62ec]
    - @sap-ux/project-input-validator@0.6.10
    - @sap-ux/odata-service-writer@0.27.11
    - @sap-ux/inquirer-common@0.7.21
    - @sap-ux/store@1.1.2
    - @sap-ux/system-access@0.6.10
    - @sap-ux/ui5-config@0.29.0

## 0.14.38

_Released: 2025-07-04T10:48:56Z_

### Patch Changes

- e9beeb4: fix: Various bugs in FLP config generator for Adaptation Project

## 0.14.37

_Released: 2025-07-04T09:34:59Z_

### Patch Changes

- Updated dependencies [c0fa1d1]
    - @sap-ux/ui5-config@0.29.0
    - @sap-ux/odata-service-writer@0.27.10
    - @sap-ux/project-access@1.30.6
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/project-input-validator@0.6.9
    - @sap-ux/system-access@0.6.9
    - @sap-ux/inquirer-common@0.7.20

## 0.14.36

_Released: 2025-07-03T12:14:55Z_

### Patch Changes

- Updated dependencies [7a4543e]
    - @sap-ux/project-access@1.30.5
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/odata-service-writer@0.27.9
    - @sap-ux/project-input-validator@0.6.8
    - @sap-ux/system-access@0.6.9
    - @sap-ux/inquirer-common@0.7.19

## 0.14.35

_Released: 2025-07-02T05:46:03Z_

### Patch Changes

- 6c2d08a: Create app descriptor changes for v4 add custom section quick action

## 0.14.34

_Released: 2025-06-30T08:46:50Z_

### Patch Changes

- b9675bb: Improve Fiori Tools UI Texts
- Updated dependencies [b9675bb]
    - @sap-ux/project-input-validator@0.6.7
    - @sap-ux/odata-service-writer@0.27.8
    - @sap-ux/inquirer-common@0.7.18

## 0.14.33

_Released: 2025-06-27T16:39:38Z_

### Patch Changes

- Updated dependencies [f75b89d]
    - @sap-ux/project-access@1.30.4
    - @sap-ux/ui5-config@0.28.3
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/odata-service-writer@0.27.7
    - @sap-ux/project-input-validator@0.6.6
    - @sap-ux/system-access@0.6.9
    - @sap-ux/inquirer-common@0.7.17

## 0.14.32

_Released: 2025-06-27T07:08:06Z_

### Patch Changes

- Updated dependencies [77b3b22]
    - @sap-ux/store@1.1.1
    - @sap-ux/system-access@0.6.9
    - @sap-ux/ui5-config@0.28.2
    - @sap-ux/inquirer-common@0.7.16

## 0.14.31

_Released: 2025-06-25T10:51:12Z_

### Patch Changes

- 83109eb: feat(generator-adp): Various bug fixes and improvements for ADP generator
- Updated dependencies [83109eb]
    - @sap-ux/project-input-validator@0.6.5

## 0.14.30

_Released: 2025-06-24T14:02:12Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.15

## 0.14.29

_Released: 2025-06-24T07:18:46Z_

### Patch Changes

- f9ea9e3: feat: Enhance ADP FLP configuration generator
- Updated dependencies [f9ea9e3]
    - @sap-ux/axios-extension@1.22.3
    - @sap-ux/i18n@0.3.1
    - @sap-ux/system-access@0.6.8
    - @sap-ux/project-access@1.30.3
    - @sap-ux/odata-service-writer@0.27.6
    - @sap-ux/project-input-validator@0.6.4
    - @sap-ux/inquirer-common@0.7.14

## 0.14.28

_Released: 2025-06-23T22:19:01Z_

### Patch Changes

- Updated dependencies [14214a3]
    - @sap-ux/axios-extension@1.22.2
    - @sap-ux/system-access@0.6.7

## 0.14.27

_Released: 2025-06-19T10:31:56Z_

### Patch Changes

- Updated dependencies [a9f1808]
    - @sap-ux/axios-extension@1.22.1
    - @sap-ux/system-access@0.6.6

## 0.14.26

_Released: 2025-06-19T04:44:24Z_

### Patch Changes

- Updated dependencies [aaf0c14]
    - @sap-ux/axios-extension@1.22.0
    - @sap-ux/system-access@0.6.5

## 0.14.25

_Released: 2025-06-17T13:40:19Z_

### Patch Changes

- Updated dependencies [c9f79c1]
    - @sap-ux/project-input-validator@0.6.3

## 0.14.24

_Released: 2025-06-17T07:58:40Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.13

## 0.14.23

_Released: 2025-06-16T09:52:52Z_

### Patch Changes

- Updated dependencies [20cc54f]
    - @sap-ux/ui5-info@0.12.0
    - @sap-ux/inquirer-common@0.7.12

## 0.14.22

_Released: 2025-06-16T05:54:38Z_

### Patch Changes

- 65edfba: feat(generator-adp): Align @ui5/cli with latest v4 release

## 0.14.21

_Released: 2025-06-13T14:12:57Z_

### Patch Changes

- Updated dependencies [7f35f6c]
    - @sap-ux/ui5-info@0.11.1
    - @sap-ux/inquirer-common@0.7.11

## 0.14.20

_Released: 2025-06-13T10:58:52Z_

### Patch Changes

- Updated dependencies [bf752f3]
    - @sap-ux/inquirer-common@0.7.10

## 0.14.19

_Released: 2025-06-11T12:23:45Z_

### Patch Changes

- Updated dependencies [b45093b]
    - @sap-ux/axios-extension@1.21.4
    - @sap-ux/system-access@0.6.4

## 0.14.18

_Released: 2025-06-10T17:08:16Z_

### Patch Changes

- Updated dependencies [4303f99]
    - @sap-ux/axios-extension@1.21.3
    - @sap-ux/system-access@0.6.3

## 0.14.17

_Released: 2025-06-10T09:28:31Z_

### Patch Changes

- f4439f1: feat(generator-adp): Consume FLP generator and Deployment generator

## 0.14.16

_Released: 2025-06-10T07:40:27Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.9

## 0.14.15

_Released: 2025-06-09T09:48:34Z_

### Patch Changes

- Updated dependencies [d6943aa]
    - @sap-ux/inquirer-common@0.7.8
    - @sap-ux/nodejs-utils@0.2.1

## 0.14.14

_Released: 2025-06-05T12:32:35Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.7

## 0.14.13

_Released: 2025-06-05T07:23:07Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.6

## 0.14.12

_Released: 2025-06-04T10:59:54Z_

### Patch Changes

- Updated dependencies [61d4060]
    - @sap-ux/axios-extension@1.21.2
    - @sap-ux/system-access@0.6.2

## 0.14.11

_Released: 2025-05-30T09:02:15Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.5

## 0.14.10

_Released: 2025-05-30T07:18:36Z_

### Patch Changes

- 61ea5c0: fix: Incorrect types package put during adaptation project generation
- Updated dependencies [61ea5c0]
    - @sap-ux/ui5-config@0.28.2
    - @sap-ux/odata-service-writer@0.27.5
    - @sap-ux/project-access@1.30.2
    - @sap-ux/axios-extension@1.21.1
    - @sap-ux/project-input-validator@0.6.2
    - @sap-ux/system-access@0.6.1
    - @sap-ux/inquirer-common@0.7.4

## 0.14.9

_Released: 2025-05-29T08:13:17Z_

### Patch Changes

- Updated dependencies [f9e4913]
    - @sap-ux/odata-service-writer@0.27.4

## 0.14.8

_Released: 2025-05-27T17:59:17Z_

### Patch Changes

- @sap-ux/inquirer-common@0.7.3

## 0.14.7

_Released: 2025-05-27T15:05:11Z_

### Patch Changes

- Updated dependencies [b3fe5b8]
    - @sap-ux/inquirer-common@0.7.2

## 0.14.6

_Released: 2025-05-26T11:57:48Z_

### Patch Changes

- Updated dependencies [6e2ef66]
    - @sap-ux/odata-service-writer@0.27.3

## 0.14.5

_Released: 2025-05-23T13:35:39Z_

### Patch Changes

- Updated dependencies [2224d63]
    - @sap-ux/axios-extension@1.21.1
    - @sap-ux/system-access@0.6.1

## 0.14.4

_Released: 2025-05-23T12:26:54Z_

### Patch Changes

- 8e44d02: fix: reuse ABAP service provider in create annotation file handler

## 0.14.3

_Released: 2025-05-22T16:20:10Z_

### Patch Changes

- Updated dependencies [07eaebf]
    - @sap-ux/odata-service-writer@0.27.2

## 0.14.2

_Released: 2025-05-15T14:05:09Z_

### Patch Changes

- 5f3aa03: feat: Integration of ExtendControllerPlugin in Adaptation Editor

## 0.14.1

_Released: 2025-05-15T13:36:04Z_

### Patch Changes

- Updated dependencies [5e0020b]
- Updated dependencies [66b88e1]
    - @sap-ux/odata-service-writer@0.27.1
    - @sap-ux/ui5-config@0.28.1
    - @sap-ux/inquirer-common@0.7.1
    - @sap-ux/project-access@1.30.1
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/project-input-validator@0.6.1
    - @sap-ux/system-access@0.6.0

## 0.14.0

_Released: 2025-05-14T22:35:53Z_

### Minor Changes

- a28357d: chore - drop node18 support as it is out of maintenance

### Patch Changes

- Updated dependencies [a28357d]
    - @sap-ux/project-input-validator@0.6.0
    - @sap-ux/odata-service-writer@0.27.0
    - @sap-ux/axios-extension@1.21.0
    - @sap-ux/inquirer-common@0.7.0
    - @sap-ux/project-access@1.30.0
    - @sap-ux/system-access@0.6.0
    - @sap-ux/nodejs-utils@0.2.0
    - @sap-ux/ui5-config@0.28.0
    - @sap-ux/btp-utils@1.1.0
    - @sap-ux/logger@0.7.0
    - @sap-ux/store@1.1.0
    - @sap-ux/i18n@0.3.0

## 0.13.45

_Released: 2025-05-14T12:10:48Z_

### Patch Changes

- 2ba9fe9: feat: Improve ADP generator writer by refactoring its logic

## 0.13.44

_Released: 2025-05-13T10:46:10Z_

### Patch Changes

- @sap-ux/axios-extension@1.20.3
- @sap-ux/inquirer-common@0.6.43
- @sap-ux/system-access@0.5.39

## 0.13.43

_Released: 2025-05-08T10:12:31Z_

### Patch Changes

- 6cb23c8: feat: Add the Extension Project functionality and internal support information
- Updated dependencies [6cb23c8]
    - @sap-ux/project-input-validator@0.5.6

## 0.13.42

_Released: 2025-05-05T13:48:20Z_

### Patch Changes

- Updated dependencies [ea0e2c0]
    - @sap-ux/project-access@1.29.22
    - @sap-ux/axios-extension@1.20.2
    - @sap-ux/odata-service-writer@0.26.18
    - @sap-ux/project-input-validator@0.5.5
    - @sap-ux/system-access@0.5.38
    - @sap-ux/inquirer-common@0.6.42

## 0.13.41

_Released: 2025-05-02T10:00:21Z_

### Patch Changes

- Updated dependencies [1a01c5e]
    - @sap-ux/axios-extension@1.20.2
    - @sap-ux/system-access@0.5.38

## 0.13.40

_Released: 2025-05-02T07:45:43Z_

### Patch Changes

- 9e7fa23: fix: Issues for Adaptation Projects using TypeScipt

## 0.13.39

_Released: 2025-05-01T13:52:16Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.41

## 0.13.38

_Released: 2025-04-30T10:38:47Z_

### Patch Changes

- Updated dependencies [8d4bca6]
    - @sap-ux/odata-service-writer@0.26.17

## 0.13.37

_Released: 2025-04-30T08:50:36Z_

### Patch Changes

- Updated dependencies [a3a43b2]
    - @sap-ux/axios-extension@1.20.1
    - @sap-ux/system-access@0.5.37

## 0.13.36

_Released: 2025-04-28T14:29:23Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.40

## 0.13.35

_Released: 2025-04-25T13:08:37Z_

### Patch Changes

- 258ecca: refactor: Enhance XML Fragment context menu control with addXMLPlugin Integration

## 0.13.34

_Released: 2025-04-24T15:01:01Z_

### Patch Changes

- Updated dependencies [7590bc3]
    - @sap-ux/ui5-config@0.27.2
    - @sap-ux/odata-service-writer@0.26.16
    - @sap-ux/project-access@1.29.21
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/project-input-validator@0.5.4
    - @sap-ux/system-access@0.5.36
    - @sap-ux/inquirer-common@0.6.39

## 0.13.33

_Released: 2025-04-23T15:22:38Z_

### Patch Changes

- Updated dependencies [294bbe3]
    - @sap-ux/project-access@1.29.20
    - @sap-ux/ui5-config@0.27.1
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/odata-service-writer@0.26.15
    - @sap-ux/project-input-validator@0.5.3
    - @sap-ux/system-access@0.5.36
    - @sap-ux/inquirer-common@0.6.38

## 0.13.32

_Released: 2025-04-23T13:59:14Z_

### Patch Changes

- Updated dependencies [1ca4004]
    - @sap-ux/ui5-config@0.27.0
    - @sap-ux/inquirer-common@0.6.37
    - @sap-ux/odata-service-writer@0.26.14
    - @sap-ux/project-access@1.29.19
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/project-input-validator@0.5.2
    - @sap-ux/system-access@0.5.36

## 0.13.31

_Released: 2025-04-17T12:52:13Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.36

## 0.13.30

_Released: 2025-04-17T09:03:34Z_

### Patch Changes

- 2db2c33: feat(generator-adp): Add Project Attributes page
- Updated dependencies [2db2c33]
    - @sap-ux/project-input-validator@0.5.1

## 0.13.29

_Released: 2025-04-15T14:18:17Z_

### Patch Changes

- Updated dependencies [28c6594]
    - @sap-ux/axios-extension@1.20.0
    - @sap-ux/system-access@0.5.36

## 0.13.28

_Released: 2025-04-15T10:10:52Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.35

## 0.13.27

_Released: 2025-04-14T22:24:07Z_

### Patch Changes

- Updated dependencies [d638daa]
    - @sap-ux/btp-utils@1.0.3
    - @sap-ux/axios-extension@1.19.3
    - @sap-ux/inquirer-common@0.6.34
    - @sap-ux/nodejs-utils@0.1.9
    - @sap-ux/system-access@0.5.35

## 0.13.26

_Released: 2025-04-11T08:09:06Z_

### Patch Changes

- c4278fb: Change build and deploy scripts for cloud ready adaptation projects

## 0.13.25

_Released: 2025-04-10T13:52:38Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.33

## 0.13.24

_Released: 2025-04-09T06:44:54Z_

### Patch Changes

- c81864a: fix: ADP Generator integration test mocking

## 0.13.23

_Released: 2025-04-08T13:20:49Z_

### Patch Changes

- 4f0eaae: feat: Enhance system and app prompt validations

## 0.13.22

_Released: 2025-03-30T09:30:38Z_

### Patch Changes

- fbdf2d0: fix(generator-adp): Generator running in the CLI context

## 0.13.21

_Released: 2025-03-26T12:15:41Z_

### Patch Changes

- ced5edf: feat(generator-adp): Create a yeoman package for Adaptation Project generator
- Updated dependencies [ced5edf]
    - @sap-ux/axios-extension@1.19.2
    - @sap-ux/inquirer-common@0.6.32
    - @sap-ux/system-access@0.5.34

## 0.13.20

_Released: 2025-03-26T09:06:26Z_

### Patch Changes

- Updated dependencies [ab81490]
    - @sap-ux/project-input-validator@0.5.0

## 0.13.19

_Released: 2025-03-25T15:09:56Z_

### Patch Changes

- 93f07bc: fix: Adaptation Editor opens multiple re-entrance ticket tabs for Cloud systems

## 0.13.18

_Released: 2025-03-22T09:43:02Z_

### Patch Changes

- Updated dependencies [c69752b]
    - @sap-ux/project-input-validator@0.4.0

## 0.13.17

_Released: 2025-03-19T11:14:07Z_

### Patch Changes

- e754cb0: fix: disable "Add New Annotation File" Quick Action with tooltip, when 'metadata' is not loaded

## 0.13.16

_Released: 2025-03-19T08:54:25Z_

### Patch Changes

- Updated dependencies [c3ebc82]
    - @sap-ux/project-access@1.29.18
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/odata-service-writer@0.26.13
    - @sap-ux/system-access@0.5.33
    - @sap-ux/inquirer-common@0.6.31

## 0.13.15

_Released: 2025-03-18T09:41:03Z_

### Patch Changes

- Updated dependencies [224494c]
    - @sap-ux/odata-service-writer@0.26.12
    - @sap-ux/ui5-config@0.26.5
    - @sap-ux/project-access@1.29.17
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/system-access@0.5.33
    - @sap-ux/inquirer-common@0.6.30

## 0.13.14

_Released: 2025-03-10T20:40:35Z_

### Patch Changes

- Updated dependencies [011c8c5]
    - @sap-ux/axios-extension@1.19.1
    - @sap-ux/btp-utils@1.0.2
    - @sap-ux/inquirer-common@0.6.29
    - @sap-ux/ui5-config@0.26.4
    - @sap-ux/system-access@0.5.33
    - @sap-ux/nodejs-utils@0.1.8
    - @sap-ux/odata-service-writer@0.26.11
    - @sap-ux/project-access@1.29.16

## 0.13.13

_Released: 2025-03-06T16:16:20Z_

### Patch Changes

- Updated dependencies [1ce7fe9]
    - @sap-ux/project-access@1.29.15
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/odata-service-writer@0.26.10
    - @sap-ux/system-access@0.5.32
    - @sap-ux/inquirer-common@0.6.28

## 0.13.12

_Released: 2025-03-06T08:13:39Z_

### Patch Changes

- 1c07ab9: Allow controller extensions for reuse components on OnPremise systems

## 0.13.11

_Released: 2025-03-05T11:16:53Z_

### Patch Changes

- Updated dependencies [3cc8f8a]
    - @sap-ux/project-access@1.29.14
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/odata-service-writer@0.26.9
    - @sap-ux/system-access@0.5.32
    - @sap-ux/inquirer-common@0.6.27

## 0.13.10

_Released: 2025-03-05T09:53:57Z_

### Patch Changes

- 14bec21: feat: Change "Add Local Annotation File" wizard dropdown option text in @sap-ux/adp-tooling

## 0.13.9

_Released: 2025-03-05T09:14:02Z_

### Patch Changes

- Updated dependencies [5817923]
    - @sap-ux/ui5-config@0.26.3
    - @sap-ux/odata-service-writer@0.26.8
    - @sap-ux/project-access@1.29.13
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/system-access@0.5.32
    - @sap-ux/inquirer-common@0.6.26

## 0.13.8

_Released: 2025-03-04T08:55:15Z_

### Patch Changes

- Updated dependencies [cf05ceb]
    - @sap-ux/i18n@0.2.3
    - @sap-ux/project-access@1.29.12
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/odata-service-writer@0.26.7
    - @sap-ux/system-access@0.5.32
    - @sap-ux/inquirer-common@0.6.25

## 0.13.7

_Released: 2025-03-03T11:06:12Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.24

## 0.13.6

_Released: 2025-03-03T08:50:39Z_

### Patch Changes

- Updated dependencies [aaa432a]
    - @sap-ux/axios-extension@1.19.0
    - @sap-ux/system-access@0.5.32

## 0.13.5

_Released: 2025-02-28T15:10:48Z_

### Patch Changes

- Updated dependencies [0f35b4b]
    - @sap-ux/project-access@1.29.11
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/odata-service-writer@0.26.6
    - @sap-ux/system-access@0.5.31
    - @sap-ux/inquirer-common@0.6.23

## 0.13.4

_Released: 2025-02-28T08:16:02Z_

### Patch Changes

- 78dd2c2: fix: TypeScript template causes the iframe to break when controller extension is loaded

## 0.13.3

_Released: 2025-02-27T19:24:50Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.22

## 0.13.2

_Released: 2025-02-27T14:15:03Z_

### Patch Changes

- 4b8577f: fix: usage of static webapp path
- Updated dependencies [4b8577f]
    - @sap-ux/odata-service-writer@0.26.5
    - @sap-ux/i18n@0.2.2
    - @sap-ux/inquirer-common@0.6.21
    - @sap-ux/project-access@1.29.10
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/system-access@0.5.31

## 0.13.1

_Released: 2025-02-27T08:22:17Z_

### Patch Changes

- Updated dependencies [c8c292c]
    - @sap-ux/project-access@1.29.9
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/odata-service-writer@0.26.4
    - @sap-ux/system-access@0.5.31
    - @sap-ux/inquirer-common@0.6.20

## 0.13.0

_Released: 2025-02-26T11:38:25Z_

### Minor Changes

- 127bd12: feat: Add Typescript support for Adaptation Project

## 0.12.138

_Released: 2025-02-24T09:17:17Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.19

## 0.12.137

_Released: 2025-02-20T16:17:08Z_

### Patch Changes

- df8d790: fix: 'Add Custom Table Column' CPE quick action is generating incorrect column fragment for Grid and Tree tables

## 0.12.136

_Released: 2025-02-19T07:51:13Z_

### Patch Changes

- bb38bef: fix: Change fileName for the manifest change editors writers differs from the actual real file name

## 0.12.135

_Released: 2025-02-18T18:24:37Z_

### Patch Changes

- Updated dependencies [dbd725a]
    - @sap-ux/odata-service-writer@0.26.3

## 0.12.134

_Released: 2025-02-18T13:48:13Z_

### Patch Changes

- 8930179: fix: New column created by "Add Table Custom Column" quick action not being displayed, due to incomplete column data in the fragment

## 0.12.133

_Released: 2025-02-17T16:12:15Z_

### Patch Changes

- @sap-ux/odata-service-writer@0.26.2

## 0.12.132

_Released: 2025-02-17T13:42:22Z_

### Patch Changes

- Updated dependencies [c50e09f]
    - @sap-ux/project-access@1.29.8
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/odata-service-writer@0.26.1
    - @sap-ux/system-access@0.5.31
    - @sap-ux/inquirer-common@0.6.18

## 0.12.131

_Released: 2025-02-17T11:44:22Z_

### Patch Changes

- Updated dependencies [4fd3029]
    - @sap-ux/axios-extension@1.18.6
    - @sap-ux/system-access@0.5.31

## 0.12.130

_Released: 2025-02-14T10:07:13Z_

### Patch Changes

- Updated dependencies [f1f9cbe]
    - @sap-ux/odata-service-writer@0.26.0

## 0.12.129

_Released: 2025-02-13T17:39:11Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.17

## 0.12.128

_Released: 2025-02-13T10:58:34Z_

### Patch Changes

- Updated dependencies [2c0d657]
    - @sap-ux/project-access@1.29.7
    - @sap-ux/axios-extension@1.18.5
    - @sap-ux/odata-service-writer@0.25.10
    - @sap-ux/system-access@0.5.30
    - @sap-ux/inquirer-common@0.6.16

## 0.12.127

_Released: 2025-02-07T19:58:32Z_

### Patch Changes

- Updated dependencies [ed8a9b9]
    - @sap-ux/odata-service-writer@0.25.9
    - @sap-ux/ui5-config@0.26.2
    - @sap-ux/project-access@1.29.6
    - @sap-ux/axios-extension@1.18.5
    - @sap-ux/system-access@0.5.30
    - @sap-ux/inquirer-common@0.6.15

## 0.12.126

_Released: 2025-02-06T22:08:41Z_

### Patch Changes

- 59453ba: fix(security): security findings from github

## 0.12.125

_Released: 2025-02-05T17:08:20Z_

### Patch Changes

- 78bc772: Introduce ADP FLP config generator
- Updated dependencies [78bc772]
    - @sap-ux/i18n@0.2.1
    - @sap-ux/project-access@1.29.5
    - @sap-ux/axios-extension@1.18.5
    - @sap-ux/odata-service-writer@0.25.8
    - @sap-ux/system-access@0.5.30
    - @sap-ux/inquirer-common@0.6.14

## 0.12.124

_Released: 2025-02-05T15:41:32Z_

### Patch Changes

- Updated dependencies [4a90030]
    - @sap-ux/odata-service-writer@0.25.7

## 0.12.123

_Released: 2025-02-05T14:44:29Z_

### Patch Changes

- Updated dependencies [65f15d9]
    - @sap-ux/btp-utils@1.0.1
    - @sap-ux/axios-extension@1.18.5
    - @sap-ux/inquirer-common@0.6.13
    - @sap-ux/system-access@0.5.30

## 0.12.122

_Released: 2025-02-05T09:24:10Z_

### Patch Changes

- Updated dependencies [f349f56]
    - @sap-ux/odata-service-writer@0.25.6

## 0.12.121

_Released: 2025-02-04T15:39:07Z_

### Patch Changes

- Updated dependencies [29abc73]
    - @sap-ux/project-access@1.29.4
    - @sap-ux/axios-extension@1.18.4
    - @sap-ux/odata-service-writer@0.25.5
    - @sap-ux/system-access@0.5.29
    - @sap-ux/inquirer-common@0.6.12

## 0.12.120

_Released: 2025-02-04T14:25:43Z_

### Patch Changes

- Updated dependencies [9980073]
    - @sap-ux/btp-utils@1.0.0
    - @sap-ux/axios-extension@1.18.4
    - @sap-ux/inquirer-common@0.6.11
    - @sap-ux/system-access@0.5.29

## 0.12.119

_Released: 2025-01-30T10:04:50Z_

### Patch Changes

- Updated dependencies [096b021]
    - @sap-ux/project-access@1.29.3
    - @sap-ux/axios-extension@1.18.3
    - @sap-ux/odata-service-writer@0.25.5
    - @sap-ux/system-access@0.5.28
    - @sap-ux/inquirer-common@0.6.10

## 0.12.118

_Released: 2025-01-29T17:41:08Z_

### Patch Changes

- Updated dependencies [5e3a5f8]
    - @sap-ux/inquirer-common@0.6.9

## 0.12.117

_Released: 2025-01-29T13:31:31Z_

### Patch Changes

- Updated dependencies [df2d965]
    - @sap-ux/btp-utils@0.18.0
    - @sap-ux/axios-extension@1.18.3
    - @sap-ux/inquirer-common@0.6.8
    - @sap-ux/system-access@0.5.28

## 0.12.116

_Released: 2025-01-28T17:41:21Z_

### Patch Changes

- Updated dependencies [9910e7f]
    - @sap-ux/odata-service-writer@0.25.5

## 0.12.115

_Released: 2025-01-28T10:44:06Z_

### Patch Changes

- Updated dependencies [e516306]
    - @sap-ux/axios-extension@1.18.2
    - @sap-ux/system-access@0.5.27

## 0.12.114

_Released: 2025-01-28T09:20:06Z_

### Patch Changes

- Updated dependencies [93ef8c1]
    - @sap-ux/project-access@1.29.2
    - @sap-ux/axios-extension@1.18.1
    - @sap-ux/odata-service-writer@0.25.4
    - @sap-ux/system-access@0.5.26
    - @sap-ux/inquirer-common@0.6.7

## 0.12.113

_Released: 2025-01-27T18:57:16Z_

### Patch Changes

- Updated dependencies [19aad96]
    - @sap-ux/ui5-config@0.26.1
    - @sap-ux/odata-service-writer@0.25.4
    - @sap-ux/project-access@1.29.1
    - @sap-ux/axios-extension@1.18.1
    - @sap-ux/system-access@0.5.26
    - @sap-ux/inquirer-common@0.6.6

## 0.12.112

_Released: 2025-01-22T17:11:37Z_

### Patch Changes

- Updated dependencies [080bda2]
    - @sap-ux/inquirer-common@0.6.5

## 0.12.111

_Released: 2025-01-17T09:30:45Z_

### Patch Changes

- Updated dependencies [625bca8]
    - @sap-ux/odata-service-writer@0.25.3

## 0.12.110

_Released: 2025-01-16T02:22:29Z_

### Patch Changes

- Updated dependencies [88bf030]
    - @sap-ux/project-access@1.29.0
    - @sap-ux/axios-extension@1.18.1
    - @sap-ux/odata-service-writer@0.25.2
    - @sap-ux/system-access@0.5.26
    - @sap-ux/inquirer-common@0.6.4

## 0.12.109

_Released: 2025-01-14T16:54:17Z_

### Patch Changes

- Updated dependencies [1559aee]
    - @sap-ux/axios-extension@1.18.1
    - @sap-ux/system-access@0.5.26

## 0.12.108

_Released: 2025-01-13T18:05:42Z_

### Patch Changes

- f115bfa: fix: remove unused api routes and implementation for annotation file creation

## 0.12.107

_Released: 2025-01-10T12:45:00Z_

### Patch Changes

- 030857d: fix: Hide semantic object & action FLP prompts when there are inbounds for an Adaptation Project

## 0.12.106

_Released: 2025-01-09T12:31:59Z_

### Patch Changes

- Updated dependencies [326cd59]
    - @sap-ux/odata-service-writer@0.25.2

## 0.12.105

_Released: 2025-01-08T17:16:17Z_

### Patch Changes

- 19d51f3: feat: Quick Action For Add New Annotation File

## 0.12.104

_Released: 2025-01-08T15:30:03Z_

### Patch Changes

- Updated dependencies [40ba546]
    - @sap-ux/inquirer-common@0.6.3

## 0.12.103

_Released: 2025-01-08T11:51:44Z_

### Patch Changes

- Updated dependencies [dac696a]
    - @sap-ux/inquirer-common@0.6.2

## 0.12.102

_Released: 2025-01-08T10:44:36Z_

### Patch Changes

- Updated dependencies [2e3c15e]
    - @sap-ux/axios-extension@1.18.0
    - @sap-ux/system-access@0.5.25

## 0.12.101

_Released: 2024-12-20T15:43:15Z_

### Patch Changes

- @sap-ux/inquirer-common@0.6.1

## 0.12.100

_Released: 2024-12-19T17:24:19Z_

### Patch Changes

- Updated dependencies [112d29a]
    - @sap-ux/inquirer-common@0.6.0

## 0.12.99

_Released: 2024-12-18T10:32:41Z_

### Patch Changes

- Updated dependencies [f8dda3b]
    - @sap-ux/inquirer-common@0.5.15

## 0.12.98

_Released: 2024-12-17T15:31:53Z_

### Patch Changes

- Updated dependencies [e1edcd7]
    - @sap-ux/project-access@1.28.10
    - @sap-ux/axios-extension@1.17.8
    - @sap-ux/system-access@0.5.24
    - @sap-ux/inquirer-common@0.5.14

## 0.12.97

_Released: 2024-12-17T13:32:02Z_

### Patch Changes

- Updated dependencies [cb54b44]
    - @sap-ux/btp-utils@0.17.2
    - @sap-ux/axios-extension@1.17.8
    - @sap-ux/inquirer-common@0.5.13
    - @sap-ux/system-access@0.5.24

## 0.12.96

_Released: 2024-12-10T16:04:29Z_

### Patch Changes

- 3ebd767: Replace keytar with @zowe/secrets-for-zowe-sdk
    - @sap-ux/system-access@0.5.23
    - @sap-ux/ui5-config@0.26.0
    - @sap-ux/inquirer-common@0.5.12

## 0.12.95

_Released: 2024-12-10T14:32:00Z_

### Patch Changes

- 0c64478: feat: Enhance extracted FLP prompts to support ADP scenario
- Updated dependencies [0c64478]
    - @sap-ux/inquirer-common@0.5.11

## 0.12.94

_Released: 2024-12-10T11:51:29Z_

### Patch Changes

- @sap-ux/inquirer-common@0.5.10

## 0.12.93

_Released: 2024-12-10T10:48:59Z_

### Patch Changes

- Updated dependencies [727fd86]
    - @sap-ux/axios-extension@1.17.7
    - @sap-ux/system-access@0.5.22

## 0.12.92

_Released: 2024-12-06T21:07:01Z_

### Patch Changes

- Updated dependencies [e93797a]
    - @sap-ux/project-access@1.28.9
    - @sap-ux/axios-extension@1.17.6
    - @sap-ux/system-access@0.5.21
    - @sap-ux/inquirer-common@0.5.9

## 0.12.91

_Released: 2024-12-04T15:30:32Z_

### Patch Changes

- Updated dependencies [307706e]
    - @sap-ux/inquirer-common@0.5.8

## 0.12.90

_Released: 2024-12-04T14:21:28Z_

### Patch Changes

- 3805f2e: add request options to manifest-service

## 0.12.89

_Released: 2024-12-04T12:27:41Z_

### Patch Changes

- Updated dependencies [2359524]
    - @sap-ux/inquirer-common@0.5.7
    - @sap-ux/btp-utils@0.17.1
    - @sap-ux/axios-extension@1.17.6
    - @sap-ux/system-access@0.5.21

## 0.12.88

_Released: 2024-12-04T11:05:53Z_

### Patch Changes

- @sap-ux/axios-extension@1.17.5
- @sap-ux/inquirer-common@0.5.6
- @sap-ux/system-access@0.5.20

## 0.12.87

_Released: 2024-12-02T20:00:53Z_

### Patch Changes

- 14163cd: Update deploy scripts and ui5.yaml with latest ui5 builder configurations

## 0.12.86

_Released: 2024-12-02T16:28:38Z_

### Patch Changes

- Updated dependencies [73475e5]
    - @sap-ux/ui5-config@0.26.0
    - @sap-ux/project-access@1.28.8
    - @sap-ux/axios-extension@1.17.4
    - @sap-ux/system-access@0.5.19
    - @sap-ux/inquirer-common@0.5.5

## 0.12.85

_Released: 2024-11-27T12:48:07Z_

### Patch Changes

- Updated dependencies [cfdd442]
    - @sap-ux/project-input-validator@0.3.4

## 0.12.84

_Released: 2024-11-27T11:23:07Z_

### Patch Changes

- 6e60bdf: Store manifest change files to /changes directory

## 0.12.83

_Released: 2024-11-25T12:18:22Z_

### Patch Changes

- 09a58bb: chore: upgrade vocabularies-types + pnpm updates

## 0.12.82

_Released: 2024-11-21T11:48:14Z_

### Patch Changes

- Updated dependencies [74dc5fe]
    - @sap-ux/inquirer-common@0.5.4

## 0.12.81

_Released: 2024-11-19T15:25:45Z_

### Patch Changes

- 2a72ad2: chore - Fix audit issues

## 0.12.80

_Released: 2024-11-19T13:21:01Z_

### Patch Changes

- @sap-ux/inquirer-common@0.5.3

## 0.12.79

_Released: 2024-11-18T22:28:16Z_

### Patch Changes

- Updated dependencies [a62ff25]
    - @sap-ux/btp-utils@0.17.0
    - @sap-ux/axios-extension@1.17.4
    - @sap-ux/inquirer-common@0.5.2
    - @sap-ux/system-access@0.5.19

## 0.12.78

_Released: 2024-11-18T20:38:37Z_

### Patch Changes

- Updated dependencies [1beac7e]
    - @sap-ux/ui5-config@0.25.2
    - @sap-ux/project-access@1.28.7
    - @sap-ux/axios-extension@1.17.3
    - @sap-ux/system-access@0.5.18
    - @sap-ux/inquirer-common@0.5.1

## 0.12.77

_Released: 2024-11-17T22:14:47Z_

### Patch Changes

- 8237f83: feat: add namespaces to annotation template
- Updated dependencies [8237f83]
    - @sap-ux/axios-extension@1.17.3
    - @sap-ux/system-access@0.5.18

## 0.12.76

_Released: 2024-11-14T17:04:56Z_

### Patch Changes

- Updated dependencies [2886db3]
    - @sap-ux/inquirer-common@0.5.0

## 0.12.75

_Released: 2024-11-11T17:55:13Z_

### Patch Changes

- Updated dependencies [3734fe8]
    - @sap-ux/btp-utils@0.16.0
    - @sap-ux/axios-extension@1.17.2
    - @sap-ux/system-access@0.5.17

## 0.12.74

_Released: 2024-11-11T16:15:22Z_

### Patch Changes

- 48dd15d: fix: refresh descriptor after manifest changes

## 0.12.73

_Released: 2024-11-08T15:21:08Z_

### Patch Changes

- Updated dependencies [7551316]
    - @sap-ux/axios-extension@1.17.1
    - @sap-ux/system-access@0.5.16

## 0.12.72

_Released: 2024-11-08T08:58:34Z_

### Patch Changes

- Updated dependencies [fb26f92]
    - @sap-ux/project-access@1.28.6
    - @sap-ux/axios-extension@1.17.0
    - @sap-ux/system-access@0.5.15

## 0.12.71

_Released: 2024-11-07T09:36:42Z_

### Patch Changes

- Updated dependencies [0120dda]
    - @sap-ux/axios-extension@1.17.0
    - @sap-ux/system-access@0.5.15

## 0.12.70

_Released: 2024-11-05T21:46:19Z_

### Patch Changes

- Updated dependencies [6275288]
    - @sap-ux/ui5-config@0.25.1
    - @sap-ux/project-access@1.28.5
    - @sap-ux/axios-extension@1.16.7
    - @sap-ux/system-access@0.5.14

## 0.12.69

_Released: 2024-11-05T13:50:29Z_

### Patch Changes

- Updated dependencies [5a68903]
    - @sap-ux/project-access@1.28.4
    - @sap-ux/axios-extension@1.16.7
    - @sap-ux/system-access@0.5.14

## 0.12.68

_Released: 2024-11-01T22:26:57Z_

### Patch Changes

- @sap-ux/system-access@0.5.14
- @sap-ux/ui5-config@0.25.0

## 0.12.67

_Released: 2024-11-01T07:47:25Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.10

## 0.12.66

_Released: 2024-10-31T07:40:48Z_

### Patch Changes

- Updated dependencies [42f13eb]
    - @sap-ux/project-access@1.28.3
    - @sap-ux/axios-extension@1.16.7
    - @sap-ux/system-access@0.5.13

## 0.12.65

_Released: 2024-10-30T16:46:53Z_

### Patch Changes

- df6fd7f: Quick action added to create custom table columns

## 0.12.64

_Released: 2024-10-30T13:01:12Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.9

## 0.12.63

_Released: 2024-10-30T10:01:08Z_

### Patch Changes

- 29a4ef6: feat: create page and table action quick actions for OData(v4) applications

## 0.12.62

_Released: 2024-10-24T14:04:35Z_

### Patch Changes

- Updated dependencies [02e4f29]
    - @sap-ux/inquirer-common@0.4.8

## 0.12.61

_Released: 2024-10-23T12:50:19Z_

### Patch Changes

- Updated dependencies [d29b1a3]
    - @sap-ux/inquirer-common@0.4.7

## 0.12.60

_Released: 2024-10-22T09:03:13Z_

### Patch Changes

- 9bda640: CPE loading changes from backend and not from workspace
- Updated dependencies [9bda640]
    - @sap-ux/axios-extension@1.16.7
    - @sap-ux/system-access@0.5.13

## 0.12.59

_Released: 2024-10-16T08:21:13Z_

### Patch Changes

- Updated dependencies [eb38e5b]
    - @sap-ux/project-access@1.28.2
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/system-access@0.5.12

## 0.12.58

_Released: 2024-10-14T21:48:37Z_

### Patch Changes

- Updated dependencies [64e037d]
    - @sap-ux/project-access@1.28.1
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/system-access@0.5.12

## 0.12.57

_Released: 2024-10-14T16:41:16Z_

### Patch Changes

- Updated dependencies [15e6959]
    - @sap-ux/project-access@1.28.0
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/system-access@0.5.12

## 0.12.56

_Released: 2024-10-08T10:16:01Z_

### Patch Changes

- Updated dependencies [eb74890]
    - @sap-ux/project-access@1.27.6
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/system-access@0.5.12

## 0.12.55

_Released: 2024-10-04T15:21:13Z_

### Patch Changes

- @sap-ux/system-access@0.5.12
- @sap-ux/ui5-config@0.25.0

## 0.12.54

_Released: 2024-10-02T14:28:15Z_

### Patch Changes

- Updated dependencies [a64a3a5]
    - @sap-ux/project-access@1.27.5
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/system-access@0.5.11

## 0.12.53

_Released: 2024-10-02T11:32:12Z_

### Patch Changes

- 7479bd3: fix: add page and table quick actions v2 app

## 0.12.52

_Released: 2024-09-25T13:19:11Z_

### Patch Changes

- 595bdea: feat: enhance "add-header-field" quick action with the template

## 0.12.51

_Released: 2024-09-23T10:02:33Z_

### Patch Changes

- Updated dependencies [484195d]
    - @sap-ux/ui5-config@0.25.0
    - @sap-ux/project-access@1.27.4
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/system-access@0.5.11

## 0.12.50

_Released: 2024-09-19T21:55:12Z_

### Patch Changes

- 00e1835: Fixed manifest changes not visible in preview after reload

## 0.12.49

_Released: 2024-09-18T14:01:49Z_

### Patch Changes

- Updated dependencies [070182d]
    - @sap-ux/project-access@1.27.3
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/system-access@0.5.11

## 0.12.48

_Released: 2024-09-17T10:23:36Z_

### Patch Changes

- 2fd82b1: Object Page Add Custom Section quick action support

## 0.12.47

_Released: 2024-09-12T09:42:45Z_

### Patch Changes

- Updated dependencies [09522df]
    - @sap-ux/project-access@1.27.2
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/system-access@0.5.11

## 0.12.46

_Released: 2024-09-11T10:59:39Z_

### Patch Changes

- aa72f3c: Fix preview adp project with component dependencies
- Updated dependencies [aa72f3c]
    - @sap-ux/axios-extension@1.16.6
    - @sap-ux/system-access@0.5.11

## 0.12.45

_Released: 2024-09-03T19:06:21Z_

### Patch Changes

- Updated dependencies [d962ce1]
    - @sap-ux/project-access@1.27.1
    - @sap-ux/axios-extension@1.16.5
    - @sap-ux/system-access@0.5.10

## 0.12.44

_Released: 2024-08-30T11:32:43Z_

### Patch Changes

- 1294b1c: fix: URI validation not executed for Replace OData prompting

## 0.12.43

_Released: 2024-08-30T06:05:30Z_

### Patch Changes

- Updated dependencies [df29368]
    - @sap-ux/project-access@1.27.0
    - @sap-ux/axios-extension@1.16.5
    - @sap-ux/system-access@0.5.10

## 0.12.42

_Released: 2024-08-28T11:16:50Z_

### Patch Changes

- Updated dependencies [1a99abc]
    - @sap-ux/ui5-config@0.24.1
    - @sap-ux/project-access@1.26.9
    - @sap-ux/axios-extension@1.16.5
    - @sap-ux/system-access@0.5.10

## 0.12.41

_Released: 2024-08-23T10:57:41Z_

### Patch Changes

- Updated dependencies [d3dafeb]
    - @sap-ux/btp-utils@0.15.2
    - @sap-ux/axios-extension@1.16.5
    - @sap-ux/system-access@0.5.10

## 0.12.40

_Released: 2024-08-21T08:00:39Z_

### Patch Changes

- 6419b2c: Clean separation between prompting and writing in adp-tooling

## 0.12.39

_Released: 2024-08-20T10:06:29Z_

### Patch Changes

- Updated dependencies [df6262e]
    - @sap-ux/project-access@1.26.8
    - @sap-ux/axios-extension@1.16.4
    - @sap-ux/system-access@0.5.9

## 0.12.38

_Released: 2024-08-19T11:34:45Z_

### Patch Changes

- Updated dependencies [61721f2]
    - @sap-ux/ui5-config@0.24.0
    - @sap-ux/project-access@1.26.7
    - @sap-ux/axios-extension@1.16.4
    - @sap-ux/system-access@0.5.9

## 0.12.37

_Released: 2024-08-19T09:48:14Z_

### Patch Changes

- Updated dependencies [9c8dc5c]
    - @sap-ux/axios-extension@1.16.4
    - @sap-ux/btp-utils@0.15.1
    - @sap-ux/system-access@0.5.9
    - @sap-ux/inquirer-common@0.4.6

## 0.12.36

_Released: 2024-08-16T14:27:07Z_

### Patch Changes

- @sap-ux/system-access@0.5.8
- @sap-ux/ui5-config@0.23.1

## 0.12.35

_Released: 2024-08-16T10:46:05Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.5

## 0.12.34

_Released: 2024-08-16T06:54:30Z_

### Patch Changes

- b813843: Fix validation in change-inbound prompts

## 0.12.33

_Released: 2024-08-14T12:04:43Z_

### Patch Changes

- @sap-ux/system-access@0.5.7
- @sap-ux/ui5-config@0.23.1

## 0.12.32

_Released: 2024-08-14T08:37:46Z_

### Patch Changes

- @sap-ux/system-access@0.5.6
- @sap-ux/ui5-config@0.23.1

## 0.12.31

_Released: 2024-08-12T10:50:52Z_

### Patch Changes

- Updated dependencies [82aaea3]
    - @sap-ux/project-access@1.26.6
    - @sap-ux/axios-extension@1.16.3
    - @sap-ux/system-access@0.5.5

## 0.12.30

_Released: 2024-08-08T13:01:35Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.4

## 0.12.29

_Released: 2024-08-08T07:33:51Z_

### Patch Changes

- Updated dependencies [cc16cbb]
    - @sap-ux/project-access@1.26.5
    - @sap-ux/axios-extension@1.16.3
    - @sap-ux/system-access@0.5.5

## 0.12.28

_Released: 2024-08-07T14:42:33Z_

### Patch Changes

- 593ad0f: Adp-tooling prompting validations
- Updated dependencies [593ad0f]
    - @sap-ux/project-input-validator@0.3.3

## 0.12.27

_Released: 2024-08-07T11:06:05Z_

### Patch Changes

- @sap-ux/project-access@1.26.4
- @sap-ux/axios-extension@1.16.3
- @sap-ux/system-access@0.5.5

## 0.12.26

_Released: 2024-08-07T08:31:04Z_

### Patch Changes

- Updated dependencies [0084205]
    - @sap-ux/axios-extension@1.16.3
    - @sap-ux/system-access@0.5.5

## 0.12.25

_Released: 2024-08-02T08:51:32Z_

### Patch Changes

- c473d24: feat: Add Adaptation Project's Component Usages prompting

## 0.12.24

_Released: 2024-08-01T18:27:11Z_

### Patch Changes

- Updated dependencies [88c8bf6]
    - @sap-ux/project-access@1.26.3
    - @sap-ux/axios-extension@1.16.2
    - @sap-ux/system-access@0.5.4

## 0.12.23

_Released: 2024-08-01T17:28:17Z_

### Patch Changes

- e69db46: Upgrade fast-xml-parser
- Updated dependencies [e69db46]
    - @sap-ux/axios-extension@1.16.2
    - @sap-ux/project-access@1.26.2
    - @sap-ux/system-access@0.5.4

## 0.12.22

_Released: 2024-08-01T16:21:31Z_

### Patch Changes

- Updated dependencies [a986655]
    - @sap-ux/project-access@1.26.1
    - @sap-ux/axios-extension@1.16.1
    - @sap-ux/system-access@0.5.3

## 0.12.21

_Released: 2024-08-01T14:53:05Z_

### Patch Changes

- Updated dependencies [518bf7e]
    - @sap-ux/project-access@1.26.0
    - @sap-ux/axios-extension@1.16.1
    - @sap-ux/system-access@0.5.3

## 0.12.20

_Released: 2024-08-01T12:24:50Z_

### Patch Changes

- Updated dependencies [99b7b5f]
    - @sap-ux/project-access@1.25.8
    - @sap-ux/axios-extension@1.16.1
    - @sap-ux/system-access@0.5.3

## 0.12.19

_Released: 2024-08-01T10:59:20Z_

### Patch Changes

- 7ae8207: Add Adaptation Project's OData Service and SAPUI5 Model prompting
- Updated dependencies [7ae8207]
    - @sap-ux/inquirer-common@0.4.3
    - @sap-ux/project-input-validator@0.3.2

## 0.12.18

_Released: 2024-07-29T11:52:46Z_

### Patch Changes

- 2a7d3c4: Add Change Inbound prompting and cli command

## 0.12.17

_Released: 2024-07-25T12:05:28Z_

### Patch Changes

- Updated dependencies [ad9b56d]
    - @sap-ux/axios-extension@1.16.1
    - @sap-ux/system-access@0.5.3

## 0.12.16

_Released: 2024-07-23T09:01:05Z_

### Patch Changes

- Updated dependencies [d549173]
    - @sap-ux/project-access@1.25.7
    - @sap-ux/axios-extension@1.16.0
    - @sap-ux/system-access@0.5.2

## 0.12.15

_Released: 2024-07-22T13:28:51Z_

### Patch Changes

- @sap-ux/inquirer-common@0.4.2

## 0.12.14

_Released: 2024-07-18T16:34:38Z_

### Patch Changes

- Updated dependencies [a9fac04]
    - @sap-ux/project-access@1.25.6
    - @sap-ux/axios-extension@1.16.0
    - @sap-ux/system-access@0.5.2

## 0.12.13

_Released: 2024-07-18T14:39:01Z_

### Patch Changes

- 4c06318: Add Adaptation Project's Add Annotations To OData generator prompting

## 0.12.12

_Released: 2024-07-18T11:50:01Z_

### Patch Changes

- Updated dependencies [108336f]
    - @sap-ux/inquirer-common@0.4.1

## 0.12.11

_Released: 2024-07-18T09:34:40Z_

### Patch Changes

- Updated dependencies [3a878f3]
    - @sap-ux/axios-extension@1.16.0
    - @sap-ux/system-access@0.5.2

## 0.12.10

_Released: 2024-07-17T10:08:55Z_

### Patch Changes

- Updated dependencies [421f3ca]
    - @sap-ux/project-access@1.25.5
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/system-access@0.5.1

## 0.12.9

_Released: 2024-07-12T15:28:30Z_

### Patch Changes

- Updated dependencies [173b5f2]
    - @sap-ux/project-access@1.25.4
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/system-access@0.5.1

## 0.12.8

_Released: 2024-07-12T11:17:30Z_

### Patch Changes

- 9e4ce4d: Remove safeMode from adp-tooling types and change order of ui5.yaml custom configuration

## 0.12.7

_Released: 2024-07-12T09:20:42Z_

### Patch Changes

- Updated dependencies [e7b9184]
    - @sap-ux/project-access@1.25.3
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/system-access@0.5.1

## 0.12.6

_Released: 2024-07-12T08:50:08Z_

### Patch Changes

- 22e4ad8: Generate correct ui5.yaml
- Updated dependencies [22e4ad8]
    - @sap-ux/ui5-config@0.23.1
    - @sap-ux/project-access@1.25.2
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/system-access@0.5.1

## 0.12.5

_Released: 2024-07-10T11:59:21Z_

### Patch Changes

- Updated dependencies [0f3cf6b]
    - @sap-ux/project-access@1.25.1
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/system-access@0.5.1

## 0.12.4

_Released: 2024-07-10T08:16:28Z_

### Patch Changes

- 5f074a7: Add toolsId in ui5.yaml for Adaptation Project writers and remove safeMode

## 0.12.3

_Released: 2024-07-09T12:14:56Z_

### Patch Changes

- Updated dependencies [f076dd3]
    - @sap-ux/project-access@1.25.0
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/system-access@0.5.1

## 0.12.2

_Released: 2024-07-09T08:05:42Z_

### Patch Changes

- Updated dependencies [0ae685e]
    - @sap-ux/project-access@1.24.0
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/system-access@0.5.1

## 0.12.1

_Released: 2024-07-05T16:16:30Z_

### Patch Changes

- Updated dependencies [abf491a7]
    - @sap-ux/axios-extension@1.15.1
    - @sap-ux/system-access@0.5.1

## 0.12.0

_Released: 2024-07-05T15:03:05Z_

### Minor Changes

- c2359077: [BREAKING CHANGE] Change TypeScript transpile target to ES2021 to align with NodeJS 18+

### Patch Changes

- Updated dependencies [c2359077]
    - @sap-ux/axios-extension@1.15.0
    - @sap-ux/btp-utils@0.15.0
    - @sap-ux/inquirer-common@0.4.0
    - @sap-ux/logger@0.6.0
    - @sap-ux/project-access@1.23.0
    - @sap-ux/system-access@0.5.0
    - @sap-ux/ui5-config@0.23.0

## 0.11.13

_Released: 2024-07-03T10:48:46Z_

### Patch Changes

- 9ea58ad4: fix: Release version of @sap-ux/project-access with filterDataSourcesByType
- Updated dependencies [9ea58ad4]
    - @sap-ux/project-access@1.22.4
    - @sap-ux/axios-extension@1.14.4
    - @sap-ux/system-access@0.4.7

## 0.11.12

_Released: 2024-07-03T08:02:05Z_

### Patch Changes

- fa4c088c: fix: Incorrect change mapping for 'reference' property for Adaptation Project's writers

## 0.11.11

_Released: 2024-07-02T09:14:08Z_

### Patch Changes

- 73c741ef: Add option to add description in i18n.properties

## 0.11.10

_Released: 2024-07-02T06:37:55Z_

### Patch Changes

- c442d2bc: fix: Duplicate i18n model in manifest.appdescr_variant for Adp Project

## 0.11.9

_Released: 2024-07-01T14:53:05Z_

### Patch Changes

- Updated dependencies [4492fe10]
    - @sap-ux/axios-extension@1.14.4
    - @sap-ux/system-access@0.4.7

## 0.11.8

_Released: 2024-07-01T13:51:23Z_

### Patch Changes

- Updated dependencies [d5d3626c]
    - @sap-ux/axios-extension@1.14.3
    - @sap-ux/system-access@0.4.6

## 0.11.7

_Released: 2024-06-27T07:14:34Z_

### Patch Changes

- 65bfb244: Add Adaptation Project's Change Data Source generator prompting
- Updated dependencies [65bfb244]
    - @sap-ux/axios-extension@1.14.2
    - @sap-ux/inquirer-common@0.3.1
    - @sap-ux/system-access@0.4.5

## 0.11.6

_Released: 2024-06-26T13:30:18Z_

### Patch Changes

- Updated dependencies [1a1baeb0]
    - @sap-ux/ui5-config@0.22.10
    - @sap-ux/project-access@1.22.3
    - @sap-ux/axios-extension@1.14.1
    - @sap-ux/system-access@0.4.4

## 0.11.5

_Released: 2024-06-26T11:28:03Z_

### Patch Changes

- Updated dependencies [844e79c4]
    - @sap-ux/axios-extension@1.14.1
    - @sap-ux/system-access@0.4.4

## 0.11.4

_Released: 2024-06-26T10:58:33Z_

### Patch Changes

- Updated dependencies [31cc53f8]
    - @sap-ux/axios-extension@1.14.0
    - @sap-ux/system-access@0.4.3

## 0.11.3

_Released: 2024-06-25T14:41:22Z_

### Patch Changes

- Updated dependencies [399d2ad8]
    - @sap-ux/project-access@1.22.2
    - @sap-ux/ui5-config@0.22.9
    - @sap-ux/axios-extension@1.13.1
    - @sap-ux/system-access@0.4.2

## 0.11.2

_Released: 2024-06-19T15:33:01Z_

### Patch Changes

- @sap-ux/system-access@0.4.2
- @sap-ux/ui5-config@0.22.8

## 0.11.1

_Released: 2024-06-18T15:06:09Z_

### Patch Changes

- a140cf8b: fix: incorrect fiori-tools-proxy config generated for adp
- Updated dependencies [a140cf8b]
    - @sap-ux/ui5-config@0.22.8
    - @sap-ux/project-access@1.22.1
    - @sap-ux/axios-extension@1.13.1
    - @sap-ux/system-access@0.4.1

## 0.11.0

_Released: 2024-06-17T14:16:04Z_

### Minor Changes

- 7f8bc980: Adds writer functionality for generation of OnPremise and Cloud Adaptation Projects

### Patch Changes

- Updated dependencies [7f8bc980]
    - @sap-ux/system-access@0.4.1

## 0.10.23

_Released: 2024-06-14T11:31:19Z_

### Patch Changes

- Updated dependencies [a48a8c0b]
    - @sap-ux/system-access@0.4.0

## 0.10.22

_Released: 2024-06-13T16:04:23Z_

### Patch Changes

- Updated dependencies [ad93a484]
    - @sap-ux/project-access@1.22.0
    - @sap-ux/axios-extension@1.13.1
    - @sap-ux/system-access@0.3.34

## 0.10.21

_Released: 2024-06-12T15:20:44Z_

### Patch Changes

- Updated dependencies [9188fe8b]
    - @sap-ux/ui5-config@0.22.7
    - @sap-ux/project-access@1.21.2
    - @sap-ux/axios-extension@1.13.1
    - @sap-ux/system-access@0.3.34

## 0.10.20

_Released: 2024-06-11T10:45:47Z_

### Patch Changes

- Updated dependencies [869c1c0d]
    - @sap-ux/axios-extension@1.13.1
    - @sap-ux/system-access@0.3.34

## 0.10.19

_Released: 2024-06-10T07:24:32Z_

### Patch Changes

- 98b5aaee: Add new model writer has misspelled property that breaks the validation of the change

## 0.10.18

_Released: 2024-06-07T14:16:07Z_

### Patch Changes

- @sap-ux/ui5-config@0.22.6
- @sap-ux/project-access@1.21.1
- @sap-ux/axios-extension@1.13.0
- @sap-ux/system-access@0.3.33

## 0.10.17

_Released: 2024-06-06T11:57:02Z_

### Patch Changes

- Updated dependencies [b2ee99fc]
    - @sap-ux/axios-extension@1.13.0
    - @sap-ux/system-access@0.3.33

## 0.10.16

_Released: 2024-06-04T12:43:36Z_

### Patch Changes

- Updated dependencies [69b8d6de]
    - @sap-ux/project-access@1.21.0
    - @sap-ux/axios-extension@1.12.6
    - @sap-ux/system-access@0.3.32

## 0.10.15

_Released: 2024-06-04T12:14:54Z_

### Patch Changes

- Updated dependencies [a7d78229]
    - @sap-ux/project-access@1.20.4
    - @sap-ux/axios-extension@1.12.6
    - @sap-ux/system-access@0.3.32

## 0.10.14

_Released: 2024-05-31T13:42:35Z_

### Patch Changes

- @sap-ux/project-access@1.20.3
- @sap-ux/axios-extension@1.12.6
- @sap-ux/system-access@0.3.32

## 0.10.13

_Released: 2024-05-29T14:07:16Z_

### Patch Changes

- Updated dependencies [54c91c6d]
    - @sap-ux/project-access@1.20.2
    - @sap-ux/axios-extension@1.12.6
    - @sap-ux/system-access@0.3.32

## 0.10.12

_Released: 2024-05-29T09:49:51Z_

### Patch Changes

- Updated dependencies [558891c2]
    - @sap-ux/axios-extension@1.12.6
    - @sap-ux/system-access@0.3.32

## 0.10.11

_Released: 2024-05-29T09:17:16Z_

### Patch Changes

- Updated dependencies [69282b7d]
    - @sap-ux/axios-extension@1.12.5
    - @sap-ux/system-access@0.3.31

## 0.10.10

_Released: 2024-05-27T13:04:53Z_

### Patch Changes

- Updated dependencies [3684195d]
    - @sap-ux/ui5-config@0.22.5
    - @sap-ux/project-access@1.20.1
    - @sap-ux/axios-extension@1.12.4
    - @sap-ux/system-access@0.3.30

## 0.10.9

_Released: 2024-05-27T09:27:40Z_

### Patch Changes

- Updated dependencies [96de8f25]
    - @sap-ux/system-access@0.3.30

## 0.10.8

_Released: 2024-05-24T10:00:10Z_

### Patch Changes

- Updated dependencies [895ee259]
    - @sap-ux/system-access@0.3.29

## 0.10.7

_Released: 2024-05-22T13:22:39Z_

### Patch Changes

- 6e3d4da4: Add config needed in BAS
- Updated dependencies [6e3d4da4]
    - @sap-ux/axios-extension@1.12.4
    - @sap-ux/system-access@0.3.28

## 0.10.6

_Released: 2024-05-21T08:32:40Z_

### Patch Changes

- da5d9f0b: Fragment files are not created together with an addXML change in onChangeRequest handler

## 0.10.5

_Released: 2024-05-15T07:25:15Z_

### Patch Changes

- c87fcc91: Fix project migration

## 0.10.4

_Released: 2024-05-14T08:36:35Z_

### Patch Changes

- Updated dependencies [e3d2324c]
    - @sap-ux/project-access@1.20.0
    - @sap-ux/ui5-config@0.22.4
    - @sap-ux/axios-extension@1.12.3
    - @sap-ux/system-access@0.3.27

## 0.10.3

_Released: 2024-05-14T06:33:50Z_

### Patch Changes

- Updated dependencies [19ec0f01]
    - @sap-ux/axios-extension@1.12.3
    - @sap-ux/system-access@0.3.27

## 0.10.2

_Released: 2024-05-14T05:14:21Z_

### Patch Changes

- Updated dependencies [a41bbd95]
    - @sap-ux/axios-extension@1.12.2
    - @sap-ux/system-access@0.3.26

## 0.10.1

_Released: 2024-05-13T14:57:08Z_

### Patch Changes

- f361f3b4: export migrate adt

## 0.10.0

_Released: 2024-05-13T11:37:03Z_

### Minor Changes

- 9ccbaded: add migration adp writer

## 0.9.28

_Released: 2024-05-10T13:30:56Z_

### Patch Changes

- Updated dependencies [1b5f7442]
    - @sap-ux/axios-extension@1.12.1
    - @sap-ux/system-access@0.3.25

## 0.9.27

_Released: 2024-05-08T23:06:17Z_

### Patch Changes

- Updated dependencies [312919ec]
    - @sap-ux/axios-extension@1.12.0
    - @sap-ux/system-access@0.3.24

## 0.9.26

_Released: 2024-05-07T14:01:29Z_

### Patch Changes

- 4e267684: chore - ejs upgrade

## 0.9.25

_Released: 2024-05-06T12:14:11Z_

### Patch Changes

- Updated dependencies [9a32e102]
    - @sap-ux/btp-utils@0.14.4
    - @sap-ux/axios-extension@1.11.9
    - @sap-ux/system-access@0.3.23

## 0.9.24

_Released: 2024-05-03T11:18:51Z_

### Patch Changes

- Updated dependencies [56b77fd9]
    - @sap-ux/axios-extension@1.11.8
    - @sap-ux/system-access@0.3.22

## 0.9.23

_Released: 2024-05-02T14:43:18Z_

### Patch Changes

- Updated dependencies [7f8105c7]
    - @sap-ux/ui5-config@0.22.3
    - @sap-ux/project-access@1.19.14
    - @sap-ux/axios-extension@1.11.7
    - @sap-ux/system-access@0.3.21

## 0.9.22

_Released: 2024-04-26T19:12:20Z_

### Patch Changes

- Updated dependencies [99bca62c]
    - @sap-ux/project-access@1.19.13
    - @sap-ux/axios-extension@1.11.7
    - @sap-ux/system-access@0.3.21

## 0.9.21

_Released: 2024-04-23T22:35:35Z_

### Patch Changes

- Updated dependencies [b7d95fb3]
    - @sap-ux/project-access@1.19.12
    - @sap-ux/ui5-config@0.22.2
    - @sap-ux/axios-extension@1.11.7
    - @sap-ux/system-access@0.3.21

## 0.9.20

_Released: 2024-04-23T12:10:47Z_

### Patch Changes

- 00cf3025: Alternative approach to have a consistent save for XML Fragments

## 0.9.19

_Released: 2024-04-23T07:22:50Z_

### Patch Changes

- Updated dependencies [4389c528]
    - @sap-ux/project-access@1.19.11
    - @sap-ux/axios-extension@1.11.7
    - @sap-ux/system-access@0.3.21

## 0.9.18

_Released: 2024-04-23T06:17:08Z_

### Patch Changes

- Updated dependencies [31f5027c]
    - @sap-ux/axios-extension@1.11.7
    - @sap-ux/system-access@0.3.21

## 0.9.17

_Released: 2024-04-18T11:40:00Z_

### Patch Changes

- fc55fd6b: Component Usages writer produces incorrect content of a change

## 0.9.16

_Released: 2024-04-18T07:12:06Z_

### Patch Changes

- Updated dependencies [f8e16120]
    - @sap-ux/project-access@1.19.10
    - @sap-ux/axios-extension@1.11.6
    - @sap-ux/system-access@0.3.20

## 0.9.15

_Released: 2024-04-17T07:44:37Z_

### Patch Changes

- Updated dependencies [ee76e47f]
    - @sap-ux/project-access@1.19.9
    - @sap-ux/axios-extension@1.11.6
    - @sap-ux/system-access@0.3.20

## 0.9.14

_Released: 2024-04-16T06:40:59Z_

### Patch Changes

- 6291bc37: chore - update dependencies to fix audit warnings

## 0.9.13

_Released: 2024-04-15T19:27:29Z_

### Patch Changes

- @sap-ux/project-access@1.19.8
- @sap-ux/axios-extension@1.11.6
- @sap-ux/system-access@0.3.20

## 0.9.12

_Released: 2024-04-15T16:20:25Z_

### Patch Changes

- Updated dependencies [98496d57]
- Updated dependencies [e3d2e003]
    - @sap-ux/project-access@1.19.7
    - @sap-ux/axios-extension@1.11.6
    - @sap-ux/system-access@0.3.20

## 0.9.11

_Released: 2024-04-12T08:47:33Z_

### Patch Changes

- Updated dependencies [080e7b06]
    - @sap-ux/axios-extension@1.11.6
    - @sap-ux/system-access@0.3.20

## 0.9.10

_Released: 2024-04-10T11:03:28Z_

### Patch Changes

- Updated dependencies [1db4c60c]
    - @sap-ux/axios-extension@1.11.5
    - @sap-ux/system-access@0.3.19

## 0.9.9

_Released: 2024-04-10T08:23:35Z_

### Patch Changes

- 4cbb1639: "Open in VS Code" button for Controller Extension dialog does not work in BAS

## 0.9.8

_Released: 2024-04-04T14:37:58Z_

### Patch Changes

- f0e3263a: Adds missing constants entries, refactor duplicate constants, use project-access const instead
- Updated dependencies [f0e3263a]
    - @sap-ux/project-access@1.19.6
    - @sap-ux/axios-extension@1.11.4
    - @sap-ux/system-access@0.3.18

## 0.9.7

_Released: 2024-04-04T13:19:16Z_

### Patch Changes

- Updated dependencies [efa35ddd]
    - @sap-ux/ui5-config@0.22.1
    - @sap-ux/axios-extension@1.11.4
    - @sap-ux/system-access@0.3.18

## 0.9.6

_Released: 2024-03-22T08:51:54Z_

### Patch Changes

- 61b46bc8: Security upgrade fixes
- Updated dependencies [61b46bc8]
    - @sap-ux/axios-extension@1.11.4
    - @sap-ux/system-access@0.3.18

## 0.9.5

_Released: 2024-03-21T16:21:01Z_

### Patch Changes

- Updated dependencies [ec509c40]
    - @sap-ux/ui5-config@0.22.0
    - @sap-ux/axios-extension@1.11.3
    - @sap-ux/system-access@0.3.17

## 0.9.4

_Released: 2024-03-15T14:41:45Z_

### Patch Changes

- 4b29ddcc: Update TypeScript templates, eslint config and ui5 devDependencies

## 0.9.3

_Released: 2024-03-13T08:53:45Z_

### Patch Changes

- 874187b9: Using inbound navigation writer to generate appropriate change files does not produce correct results

## 0.9.2

_Released: 2024-03-12T09:08:05Z_

### Patch Changes

- 212d54ed: Removed unnecessary peer dependency of the adp-tooling and corrected the integration into the preview-middleware

## 0.9.1

_Released: 2024-03-06T14:41:52Z_

### Patch Changes

- @sap-ux/system-access@0.3.17

## 0.9.0

_Released: 2024-03-06T12:49:42Z_

### Minor Changes

- cf842794: Adds writer functionality for Adaptation Project's manifest change editors

## 0.8.11

_Released: 2024-02-28T11:01:55Z_

### Patch Changes

- @sap-ux/axios-extension@1.11.3
- @sap-ux/system-access@0.3.16

## 0.8.10

_Released: 2024-02-27T22:07:50Z_

### Patch Changes

- c15435b6: fix: remove engines pnpm from package.json
- Updated dependencies [c15435b6]
    - @sap-ux/axios-extension@1.11.2
    - @sap-ux/system-access@0.3.15
    - @sap-ux/ui5-config@0.21.1
    - @sap-ux/logger@0.5.1

## 0.8.9

_Released: 2024-02-26T14:30:46Z_

### Patch Changes

- 05953a48: FIX: preview of controller extensions in typescript

## 0.8.8

_Released: 2024-02-23T08:01:15Z_

### Patch Changes

- Updated dependencies [efd2f6d4]
    - @sap-ux/axios-extension@1.11.1
    - @sap-ux/system-access@0.3.14

## 0.8.7

_Released: 2024-02-21T13:16:24Z_

### Patch Changes

- Updated dependencies [0f6e0e1b]
    - @sap-ux/axios-extension@1.11.0
    - @sap-ux/system-access@0.3.13

## 0.8.6

_Released: 2024-02-20T12:39:56Z_

### Patch Changes

- Updated dependencies [64f9c513]
    - @sap-ux/axios-extension@1.10.2
    - @sap-ux/system-access@0.3.12

## 0.8.5

_Released: 2024-02-08T13:37:06Z_

### Patch Changes

- Updated dependencies [2e0b1a6d]
    - @sap-ux/logger@0.5.0
    - @sap-ux/axios-extension@1.10.1
    - @sap-ux/system-access@0.3.11

## 0.8.4

_Released: 2024-02-07T14:23:48Z_

### Patch Changes

- 2bedc697: chore(deps): update dependency @types/adm-zip to v0.5.5

## 0.8.3

_Released: 2024-02-07T11:10:48Z_

### Patch Changes

- @sap-ux/system-access@0.3.10

## 0.8.2

_Released: 2024-02-06T22:32:34Z_

### Patch Changes

- Updated dependencies [ecd5275d]
    - @sap-ux/axios-extension@1.10.0
    - @sap-ux/system-access@0.3.9

## 0.8.1

_Released: 2024-02-06T09:17:39Z_

### Patch Changes

- Updated dependencies [de8a4878]
    - @sap-ux/axios-extension@1.9.0
    - @sap-ux/system-access@0.3.8

## 0.8.0

_Released: 2024-01-17T13:38:34Z_

### Minor Changes

- 349fff1a: Connect to the backend during prompting to determine the layer and offer available apps

## 0.7.4

_Released: 2024-01-16T14:33:35Z_

### Patch Changes

- Updated dependencies [3000e8f4]
    - @sap-ux/axios-extension@1.8.1
    - @sap-ux/system-access@0.3.7

## 0.7.3

_Released: 2024-01-16T12:59:00Z_

### Patch Changes

- Updated dependencies [62232236]
    - @sap-ux/axios-extension@1.8.0
    - @sap-ux/system-access@0.3.6

## 0.7.2

_Released: 2023-11-29T20:16:25Z_

### Patch Changes

- 5a1eb6ed: Correctly escape quote for windows support

## 0.7.1

_Released: 2023-11-24T08:39:41Z_

### Patch Changes

- de818954: Enhance the error message for the user when he tries to create a new controller extension

## 0.7.0

_Released: 2023-11-22T08:53:28Z_

### Minor Changes

- 3f977f21: Added generation of deployment configuration

### Patch Changes

- Updated dependencies [3f977f21]
    - @sap-ux/ui5-config@0.21.0
    - @sap-ux/axios-extension@1.7.3
    - @sap-ux/system-access@0.3.5

## 0.6.0

_Released: 2023-11-13T14:11:36Z_

### Minor Changes

- 793f846b: Open existing controller from project files instead of creating a new one

## 0.5.5

_Released: 2023-11-13T08:06:13Z_

### Patch Changes

- Updated dependencies [286883cb]
    - @sap-ux/axios-extension@1.7.3
    - @sap-ux/system-access@0.3.5

## 0.5.4

_Released: 2023-11-09T16:10:49Z_

### Patch Changes

- Updated dependencies [db918804]
    - @sap-ux/axios-extension@1.7.2
    - @sap-ux/system-access@0.3.4

## 0.5.3

_Released: 2023-10-25T10:10:33Z_

### Patch Changes

- Updated dependencies [fa4537b2]
    - @sap-ux/axios-extension@1.7.1
    - @sap-ux/system-access@0.3.3

## 0.5.2

_Released: 2023-10-20T09:47:31Z_

### Patch Changes

- aa2ff95b: Replaced yazl with adm-zip
- Updated dependencies [aa2ff95b]
    - @sap-ux/axios-extension@1.7.0
    - @sap-ux/system-access@0.3.2

## 0.5.1

_Released: 2023-10-19T14:36:06Z_

### Patch Changes

- Updated dependencies [3cfaba52]
    - @sap-ux/axios-extension@1.6.1
    - @sap-ux/system-access@0.3.1

## 0.5.0

_Released: 2023-10-19T12:06:19Z_

### Minor Changes

- 1aa0fc43: Drop NodeJS 16 support, current supported versions NodeJS 18 and 20.

### Patch Changes

- Updated dependencies [1aa0fc43]
    - @sap-ux/axios-extension@1.6.0
    - @sap-ux/system-access@0.3.0
    - @sap-ux/ui5-config@0.20.0
    - @sap-ux/logger@0.4.0

## 0.4.5

_Released: 2023-10-18T13:59:49Z_

### Patch Changes

- @sap-ux/system-access@0.2.11

## 0.4.4

_Released: 2023-10-17T08:28:48Z_

### Patch Changes

- Updated dependencies [4052822f]
    - @sap-ux/logger@0.3.9
    - @sap-ux/axios-extension@1.5.1
    - @sap-ux/system-access@0.2.10
    - @sap-ux/ui5-config@0.19.5

## 0.4.3

_Released: 2023-10-16T17:12:59Z_

### Patch Changes

- Updated dependencies [d7492b53]
    - @sap-ux/axios-extension@1.5.0
    - @sap-ux/system-access@0.2.9

## 0.4.2

_Released: 2023-10-09T17:37:13Z_

### Patch Changes

- Updated dependencies [65010b09]
    - @sap-ux/ui5-config@0.19.4
    - @sap-ux/axios-extension@1.4.8
    - @sap-ux/system-access@0.2.8

## 0.4.1

_Released: 2023-10-09T05:48:20Z_

### Patch Changes

- 5747ca18: Fix: build and editor script for generated projects

## 0.4.0

_Released: 2023-10-02T11:21:02Z_

### Minor Changes

- b023f4cb: Enhancing the preview-middleware with new functionality such as Controller Extension (creating "codeExt" change).

## 0.3.4

_Released: 2023-09-29T05:47:52Z_

### Patch Changes

- 9d0140fa: Make express peer dependency

## 0.3.3

_Released: 2023-09-25T15:52:06Z_

### Patch Changes

- 4f2d9ed8: Bump packages to release the dep fix

## 0.3.2

_Released: 2023-09-25T13:57:39Z_

### Patch Changes

- b3baa9a1: Fixes/removes the express dependency

## 0.3.1

_Released: 2023-09-20T15:32:03Z_

### Patch Changes

- Updated dependencies [0760c9f8]
    - @sap-ux/axios-extension@1.4.8
    - @sap-ux/system-access@0.2.8

## 0.3.0

_Released: 2023-09-20T14:21:57Z_

### Minor Changes

- ac0adb21: Enhancing the preview-middleware with new functionality such as adding an XML Fragment (creating "addXML" change).

## 0.2.5

_Released: 2023-09-20T13:13:51Z_

### Patch Changes

- 63c698a8: chore - fix publishing of modules missed in failed release build
- Updated dependencies [63c698a8]
    - @sap-ux/axios-extension@1.4.7
    - @sap-ux/logger@0.3.8
    - @sap-ux/system-access@0.2.7
    - @sap-ux/ui5-config@0.19.3

## 0.2.4

_Released: 2023-09-19T16:14:25Z_

### Patch Changes

- Updated dependencies [7b156515]
    - @sap-ux/axios-extension@1.4.6
    - @sap-ux/system-access@0.2.6

## 0.2.3

_Released: 2023-09-19T15:51:30Z_

### Patch Changes

- Updated dependencies [01fa690e]
- Updated dependencies [3137514f]
    - @sap-ux/axios-extension@1.4.5
    - @sap-ux/ui5-config@0.19.2
    - @sap-ux/system-access@0.2.5

## 0.2.2

_Released: 2023-09-19T15:06:34Z_

### Patch Changes

- @sap-ux/system-access@0.2.4

## 0.2.1

_Released: 2023-09-19T14:02:55Z_

### Patch Changes

- Updated dependencies [7c8a6946]
    - @sap-ux/ui5-config@0.19.1
    - @sap-ux/axios-extension@1.4.4
    - @sap-ux/system-access@0.2.3

## 0.2.0

_Released: 2023-09-12T13:07:12Z_

### Minor Changes

- 62148b07: Improving the generated ui5.yaml and package.json

## 0.1.8

_Released: 2023-09-08T14:35:37Z_

### Patch Changes

- Updated dependencies [676f8ba0]
    - @sap-ux/axios-extension@1.4.4
    - @sap-ux/system-access@0.2.3

## 0.1.7

_Released: 2023-09-01T07:49:28Z_

### Patch Changes

- Updated dependencies [6e403f27]
    - @sap-ux/axios-extension@1.4.3
    - @sap-ux/system-access@0.2.2

## 0.1.6

_Released: 2023-08-24T15:31:47Z_

### Patch Changes

- Updated dependencies [29e71f68]
    - @sap-ux/axios-extension@1.4.2
    - @sap-ux/system-access@0.2.1

## 0.1.5

_Released: 2023-08-11T10:26:43Z_

### Patch Changes

- Updated dependencies [290b6b59]
    - @sap-ux/system-access@0.2.0

## 0.1.4

_Released: 2023-08-11T09:14:46Z_

### Patch Changes

- Updated dependencies [375ca861]
    - @sap-ux/ui5-config@0.19.0
    - @sap-ux/axios-extension@1.4.1

## 0.1.3

_Released: 2023-08-10T12:54:14Z_

### Patch Changes

- Updated dependencies [24e45780]
    - @sap-ux/axios-extension@1.4.1
    - @sap-ux/btp-utils@0.11.8

## 0.1.2

_Released: 2023-08-08T09:21:00Z_

### Patch Changes

- a256cd54: FIX: 'Trying to copy from a source that does not exist' error

## 0.1.1

_Released: 2023-08-02T13:52:19Z_

### Patch Changes

- 68ef7224: FIX: local artifacts like controller extensions are not loaded

## 0.1.0

### Minor Changes

- d2fd9a58: Initial release of tooling for SAP UI5 adaptation projects

### Patch Changes

- Updated dependencies [d2fd9a58]
    - @sap-ux/axios-extension@1.4.0
