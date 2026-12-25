# @sap-ux/fiori-tools-plugin

## 1.17.31

### Patch Changes

#### Release Date

2026-12-25

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[9328f65](https://github.com/SAP/open-ux-tools/commit/9328f65e316928978d08fc77363433c4fe86d7e5)]

## 1.17.30

### Patch Changes

#### Release Date

2026-12-22

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[b0dd262](https://github.com/SAP/open-ux-tools/commit/b0dd2621e48b25fc1adaf54b4396ba9ea7e7ed04)]

## 1.17.29

### Patch Changes

#### Release Date

2026-12-21

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[5b60d77](https://github.com/SAP/open-ux-tools/commit/5b60d776d2fa2b51bce00758026271f977343fc2)]

## 1.17.28

### Patch Changes

#### Release Date

2026-12-18

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[5188269](https://github.com/SAP/open-ux-tools/commit/5188269e97c22a9b864a6f36de5b8d20a0ff7de7)]

## 1.17.27

### Patch Changes

#### Release Date

2026-12-18

#### Bug Fixes

- remove timeout field from MCP manifests and drop missing sap-fiori-building-blocks skill reference [[ad1ef3e](https://github.com/SAP/open-ux-tools/commit/ad1ef3e40f60154f8d7bbe69bb7751d06db87d8a)]

## 1.17.26

### Patch Changes

#### Release Date

2026-12-17

#### Bug Fixes

- replace symlinks with regular files, remove --ignore-scripts from .mcp.json [[7e8d60d](https://github.com/SAP/open-ux-tools/commit/7e8d60d30fcd99d3d0ee3e01a6a9734e79917a98)]

## 1.17.25

### Patch Changes

#### Release Date

2026-12-15

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[081f82b](https://github.com/SAP/open-ux-tools/commit/081f82b3f0f90b2b37a0526d7052a51002e61970)]

## 1.17.24

### Patch Changes

#### Features

- Migrate the prompting stack to inquirer 13 as part of the yeoman-generator 8 upgrade.

    The prompt type foundation in `@sap-ux/inquirer-common` is reworked onto inquirer 13: `YUIQuestion` and the concrete question types (`InputQuestion`, `PasswordQuestion`, `ListQuestion`, etc.) now derive from inquirer 13's `DistinctQuestion`, so they stay assignable to `yeoman-generator`'s `this.prompt(...)` without casting. The former inquirer 8 `ListChoiceOptions` is replaced by a locally defined `ChoiceOptions` type.
    Across the inquirer packages, list prompts are typed against inquirer 13's `select` arm but still emit `type: 'list'` — the spelling the App Wizard / YeomanUI renderer expects, which `@yeoman/adapter` aliases to `select` at runtime — and autocomplete prompts keep `type: 'autocomplete'`, registered on the CLI through the shared `registerPrompts` helper (which wraps `registerAutocompletePlugin` and `registerListPrompt`) in `@sap-ux/inquirer-common`. `registerAutocompletePlugin` picks its backend at runtime: when the host prompt module exposes inquirer 13's built-in `search` prompt it registers a `search`-backed handler, otherwise (a legacy inquirer 8 host such as yeoman-generator 5) it falls back to an injected `@inquirer/search`. Only the injected fallback needs a teardown: it runs on `@inquirer/core` while the host's readline stays open underneath it, and under yeoman's `QueuedAdapter` that readline echoes the committed Enter through its output mute-stream, stranding the interactive prompt frame above the answered line. The fallback therefore renders to the output's underlying sink and mutes the mute-stream for the duration of the run, restoring prior mute state, `stdin` raw-mode, and paused state on teardown. The fallback lives in a single file that can be deleted once inquirer 8 hosts are no longer supported. The autocomplete `source` mixin is centralized as `AutocompleteSource<A>` in `@sap-ux/inquirer-common` instead of being redeclared in each consumer. `default` values now resolve to a choice value rather than a list index, matching inquirer 13 `select`/`search` semantics. Validator and callback signatures are aligned with the inquirer 13 question types.
    Generator and consumer packages are updated to the new prompt APIs: the `promptModule` is still threaded through so the autocomplete handler can be registered on the CLI, `Answers`/`Question` and choice/validator types are sourced from `@sap-ux/inquirer-common` instead of the removed inquirer type exports, and `this.prompt(...)` call sites account for inquirer 13 returning all-optional answers (typed via the `prompt` generic or reconciled as partial answers). Example fixtures in `@sap-ux-private/ui-prompting-examples` are updated to the stricter `PromptQuestion` types. Bundled consumers (`@sap-ux/fiori-mcp-server`, `@sap-ux/generator-odata-downloader`) are rebuilt against the updated `@sap-ux/inquirer-common`, and `@sap-ux/fiori-tools-plugin` is version-synced with `@sap-ux/fiori-mcp-server`. [[4f7c940](https://github.com/SAP/open-ux-tools/commit/4f7c940856b25a1b6ebbd4c0d72c4cd6df59e990)]

## 1.17.23

### Patch Changes

#### Release Date

2026-12-10

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[0bfd3be](https://github.com/SAP/open-ux-tools/commit/0bfd3be80eb0cd31f0e4e655010c00683dfd7869)]

## 1.17.22

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/project-access [[900431c](https://github.com/SAP/open-ux-tools/commit/900431c2f685daa378f7f753038af29a4134eff1)]

## 1.17.21

### Patch Changes

#### Release Date

2026-12-09

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[b2e3fa9](https://github.com/SAP/open-ux-tools/commit/b2e3fa914a6f81f4faba20ea778cd9f878cedc0c)]

## 1.17.20

### Patch Changes

#### Release Date

2026-12-09

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[bd9235c](https://github.com/SAP/open-ux-tools/commit/bd9235cb20858408cd616a856267df313fab5498)]

## 1.17.19

### Patch Changes

#### Release Date

2026-12-08

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[34c031a](https://github.com/SAP/open-ux-tools/commit/34c031afc361746e32e3aef00bc21daae9676d43)]

## 1.17.18

### Patch Changes

#### Release Date

2026-12-07

#### Dependency Updates

- Sync release with the updated Fiori MCP server. [[b2070ef](https://github.com/SAP/open-ux-tools/commit/b2070ef5b7e164a45e2459ee1352b181d3d89a43)]

## 1.17.17

### Patch Changes

#### Release Date

2026-12-07

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[a2f69b4](https://github.com/SAP/open-ux-tools/commit/a2f69b49f7743350d3ae159895b69ed51c096a38)]

## 1.17.16

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/ui5-config and @sap-ux/adp-tooling (js-yaml 5) [[1db2adf](https://github.com/SAP/open-ux-tools/commit/1db2adf622425851bca6e067821ed910f3e1fed9)]

#### Release Date

2026-12-04

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[cc6c2c6](https://github.com/SAP/open-ux-tools/commit/cc6c2c6ed2b1b61008744e9083d841fa0338873a)]

## 1.17.15

### Patch Changes

#### Release Date

2026-12-04

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[868a818](https://github.com/SAP/open-ux-tools/commit/868a8182f5e2315570dd4c861417c2bd3db13d35)]

## 1.17.14

### Patch Changes

#### Release Date

2026-12-03

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[c7148d1](https://github.com/SAP/open-ux-tools/commit/c7148d170e3202bcc74e1d46119d8ee8183458bf)]

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[cc81d7f](https://github.com/SAP/open-ux-tools/commit/cc81d7fa306327afb4bcb828bd9ef465ccd91188)]

## 1.17.13

### Patch Changes

#### Release Date

2026-12-02

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[e2fa8e1](https://github.com/SAP/open-ux-tools/commit/e2fa8e18cde5b8bc8146cf76460711a45a6b135f)]

## 1.17.12

### Patch Changes

#### Release Date

2026-12-02

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[3485bd5](https://github.com/SAP/open-ux-tools/commit/3485bd5997140f020fda0f6c5b0324d6bfcd44c3)]

## 1.17.11

### Patch Changes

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

## 1.17.10

### Patch Changes

#### Dependency Updates

- Rebuild bundled consumers with the BAS proxy initialization fix. [[aeb8bd8](https://github.com/SAP/open-ux-tools/commit/aeb8bd8867c546b0d0dfd64e1c00b2a60eb56173)]

## 1.17.9

### Patch Changes

#### Release Date

2026-11-26

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[814f624](https://github.com/SAP/open-ux-tools/commit/814f624adf781f14a9af469d247a732439d92fc5)]

## 1.17.8

### Patch Changes

#### Features

- Support headless Cloud Foundry adaptation generation with shared validators, MCP preflight, and explicit service selection when discovery is incomplete [[183e9dd](https://github.com/SAP/open-ux-tools/commit/183e9ddff96dc793767b20541b2980c99affdc61)]

## 1.17.7

### Patch Changes

#### Release Date

2026-11-26

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[ffc9e92](https://github.com/SAP/open-ux-tools/commit/ffc9e92be08e5b92d33a9235d7ea5d2974ba995b)]

## 1.17.6

### Patch Changes

#### Release Date

2026-11-26

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[9689a3a](https://github.com/SAP/open-ux-tools/commit/9689a3a6c5df2ef001b4dd16db188f7bcdc273b4)]

## 1.17.5

### Patch Changes

#### Bug Fixes

- Add bb-sync.test.ts to catch unwired BuildingBlockType entries and developer skill for wiring new types [[5661178](https://github.com/SAP/open-ux-tools/commit/56611784c00520886bcc4faef21fbdfaf9a52a7c)]

## 1.17.4

### Patch Changes

#### Release Date

2026-11-25

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[c9cb1de](https://github.com/SAP/open-ux-tools/commit/c9cb1de93fd3859f95618b8041b033e8c12ca55f)]

#### Dependency Updates

- Rebuild bundles with updated @sap-ux/adp-tooling, @sap-ux/project-access, @sap-ux-private/preview-middleware-client [[adfa16e](https://github.com/SAP/open-ux-tools/commit/adfa16e598c7a609fd5eeaca458fc02ad73a10c1)]

#### Bug Fixes

- revert building block skill [[9f8cc39](https://github.com/SAP/open-ux-tools/commit/9f8cc39828986bc24589c84ae083d0fd42b49e32)]

## 1.17.3

### Patch Changes

#### Release Date

2026-11-24

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[07a23e3](https://github.com/SAP/open-ux-tools/commit/07a23e3a07e4116e54ad78c5ee4eb8543595ac5a)]

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[95b4f5a](https://github.com/SAP/open-ux-tools/commit/95b4f5aa4feea8210150d1144693ee36d2f289e3)]

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[0ade21d](https://github.com/SAP/open-ux-tools/commit/0ade21d80bbbe39fecb4681e4bd18cd3471a5264)]

## 1.17.2

### Patch Changes

#### Release Date

2026-11-20

#### Bug Fixes

- Streamline sap-fiori-text-and-id skill guidance [[29f121a](https://github.com/SAP/open-ux-tools/commit/29f121acf3b71313c767e4a342dcda2916bd246f)]

## 1.17.1

### Patch Changes

#### Release Date

2026-11-17

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[6ecb16c](https://github.com/SAP/open-ux-tools/commit/6ecb16c7f4a2b26742b36f80adc6a8d0e03cb0b4)]

## 1.17.0

### Minor Changes

#### Release Date

2026-11-16

#### Features

- add new skill to configure text and ID [[c1e6928](https://github.com/SAP/open-ux-tools/commit/c1e692854b953226eb33cfa7e05f017810b37d78)]

## 1.16.16

### Patch Changes

#### Release Date

2026-11-13

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[73fdfbf](https://github.com/SAP/open-ux-tools/commit/73fdfbfe2a371d5b9666d2a69b55d1ed977bb69e)]

## 1.16.15

### Patch Changes

#### Release Date

2026-11-11

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/eslint-plugin-fiori-tools [[6852d73](https://github.com/SAP/open-ux-tools/commit/6852d7345205fcfc1fa99976a21fed9bf89faedb)]

## 1.16.14

### Patch Changes

#### Release Date

2026-11-10

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[c0973dc](https://github.com/SAP/open-ux-tools/commit/c0973dc03a4f7bcd6376cbd50d04bfb45661bf1a)]

## 1.16.13

### Patch Changes

#### Release Date

2026-11-09

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[72ce32f](https://github.com/SAP/open-ux-tools/commit/72ce32fdd5cc4dc6731389940ed87c43015a6f2d)]

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/fiori-generator-shared [[5e9c948](https://github.com/SAP/open-ux-tools/commit/5e9c94868b38d60d0643ea14e60f44f481138a80)]

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[93a01bf](https://github.com/SAP/open-ux-tools/commit/93a01bf69097d71f49ac69bbd55abb1fbda47836)]

## 1.16.12

### Patch Changes

#### Release Date

2026-11-04

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[a9c5247](https://github.com/SAP/open-ux-tools/commit/a9c524741838a50be7c24e1aeef36a55b5cb95b7)]

## 1.16.11

### Patch Changes

#### Release Date

2026-11-03

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[da67944](https://github.com/SAP/open-ux-tools/commit/da6794455b7a46311c194dbe659fd6cd74344282)]

## 1.16.10

### Patch Changes

#### Release Date

2026-11-02

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[05b1a43](https://github.com/SAP/open-ux-tools/commit/05b1a4300f69662ae1806c79d98369d9b9324b02)]

#### Features

- Automate mta.yaml creation for Adaptation Project on CF [[808fc4e](https://github.com/SAP/open-ux-tools/commit/808fc4e872b1e67a27b9a1e045e59856707844f2)]

## 1.16.9

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/adp-tooling [[8fba055](https://github.com/SAP/open-ux-tools/commit/8fba0553289b4a033674c5181e9da8cad11bbe9d)]

## 1.16.8

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/axios-extension [[641aebd](https://github.com/SAP/open-ux-tools/commit/641aebd17bd88af4257d45bc89c675eee0d997ac)]

#### Release Date

2026-10-30

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/fiori-mcp-server [[d5e9708](https://github.com/SAP/open-ux-tools/commit/d5e9708d60338e575b72fa2dcd64af87120270ef)]

#### Dependency Updates

- Patch dependency updates (Oct 2026) — yaml 2.9.1, xpath 0.0.35, @xml-tools/ast 5.0.6, @xml-tools/parser 1.0.12, @sap-ux/annotation-converter 0.10.23, @sap-devx/feature-toggle-node 2.1.1, folder-hash 4.1.4, @fluentui/react 8.125.8 [[85d5e62](https://github.com/SAP/open-ux-tools/commit/85d5e62bcbc4f65601276277d028d340dc098eab)]

## 1.16.7

### Patch Changes

#### Bug Fixes

- [ADP][Auth] Add backend api probe call the generator to relay on when the authentication status is determined. [[b90b0b4](https://github.com/SAP/open-ux-tools/commit/b90b0b4a0e7dd672e06e9805d9421cd707339991)]

## 1.16.6

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated fast-xml-parser dependencies [[ede63f6](https://github.com/SAP/open-ux-tools/commit/ede63f6d7f5958476bc311b6779a711bfeed12ac)]

#### Release Date

2026-10-28

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/fiori-mcp-server [[bdccc10](https://github.com/SAP/open-ux-tools/commit/bdccc104a9d9e74975bae38254cd9108591c7cc0)]

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[3191804](https://github.com/SAP/open-ux-tools/commit/319180445190fffe5a43289fb5b389d34f6f1a34)]

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/fiori-mcp-server [[03be582](https://github.com/SAP/open-ux-tools/commit/03be5829af8d2736479336106be19b2162e9fa0c)]

## 1.16.5

### Patch Changes

#### Release Date

2026-10-28

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[af39811](https://github.com/SAP/open-ux-tools/commit/af39811669fb24d1b52231faff96eb131c337c6f)]

## 1.16.4

### Patch Changes

#### Features

- Enable UShell Sandbox 2.0 for ADP preview on UI5 >= 1.151 [[1977942](https://github.com/SAP/open-ux-tools/commit/1977942e4732c9c90285eaee9f987fa96d545c9b)]

## 1.16.3

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated dependencies (dotenv 18) [[c12e096](https://github.com/SAP/open-ux-tools/commit/c12e096b48bd3ebc18afc8bcae5f9825974bb55c)]

#### Release Date

2026-10-23

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[155f6f4](https://github.com/SAP/open-ux-tools/commit/155f6f435078bd30912b0a7ac715d69ad8fbbae2)]

## 1.16.2

### Patch Changes

#### Release Date

2026-10-20

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[1e9c957](https://github.com/SAP/open-ux-tools/commit/1e9c957b1ee7253c9ec7f6e85f5509dfc9dd501d)]

## 1.16.1

### Patch Changes

#### Release Date

2026-10-16

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[192bae1](https://github.com/SAP/open-ux-tools/commit/192bae152640fb51741f16d77402719d0dde0979)]

## 1.16.0

### Minor Changes

#### Release Date

2026-10-14

#### Features

- Split sap-fiori-create-cli into a thin root routing skill + 8 per-command-group sub-skills; add @microsoft/vally lint script to validate all skills on skill-size and valid-refs graders [[359bca8](https://github.com/SAP/open-ux-tools/commit/359bca80fa1f67d4be5a8475177802288eea1122)]

## 1.15.13

### Patch Changes

#### Release Date

2026-10-14

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[fbee098](https://github.com/SAP/open-ux-tools/commit/fbee09852355f9c51820ccd4bfbc04553c78b308)]

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[33b98a5](https://github.com/SAP/open-ux-tools/commit/33b98a54ec2f1e2d937cdcd068017c76cc230080)]

## 1.15.12

### Patch Changes

#### Features

- Adds a new create-skill-sap-fiori-tools agent skill for authoring, reviewing, and refactoring SAP Fiori tools skills [[9e2493c](https://github.com/SAP/open-ux-tools/commit/9e2493c5306eb41ec6452a4180fffb4e4e7df7f6)]

## 1.15.11

### Patch Changes

#### Release Date

2026-10-13

#### Dependency Updates

- Sync version with @sap-ux/fiori-mcp-server [[c22d46a](https://github.com/SAP/open-ux-tools/commit/c22d46a0f58a03ae21947c6d3e66261ce8e07dc5)]

## 1.15.10

### Patch Changes

#### Release Date

2026-10-13

#### Bug Fixes

- update visual filter skill to distinguish scalar dimensions from managed association foreign keys in CAP [[6d46423](https://github.com/SAP/open-ux-tools/commit/6d4642345e7cc4b7444e9564ceadbf2e4a805e76)]

## 1.15.9

### Patch Changes

#### Bug Fixes

- Update default UI5 version for application generation [[66fc1e1](https://github.com/SAP/open-ux-tools/commit/66fc1e159b926fb2c4b1b331fa4fa9b1c2592e12)]

## 1.15.8

### Patch Changes

#### Dependency Updates

- Rebuild bundle with updated @sap-ux/project-access [[c48a802](https://github.com/SAP/open-ux-tools/commit/c48a8025a353b00e8851bd5df6aa1ef6f1643fe3)]

## 1.15.7

### Patch Changes

#### Bug Fixes

- [CF] Bundle @sap-ux/backend-proxy-middleware-cf and @sap-ux/create in @sap/ux-ui5-tooling.- #5241 [[9235c77](https://github.com/SAP/open-ux-tools/commit/9235c77eea1977bbc11ca54b6fd0f2e229f1920a)]

## 1.15.6

### Patch Changes

#### Release Date

2026-10-07

#### Bug Fixes

- Align plugin version with @sap-ux/fiori-mcp-server and fix awesome-copilot vally lint. Server bumped to 1.15.6 independently; this re-aligns the plugin. Also replaces a cross-skill relative path with an absolute URL to pass the valid-refs gate. [[8af65a5](https://github.com/SAP/open-ux-tools/commit/8af65a58cfd1791e2c79ea40a0871910d48ad9c9)]

## 1.15.5

### Patch Changes

#### Release Date

2026-10-07

#### Features

- Introduce fiori-tools-plugin package for Claude Code and Awesome Copilot plugin assets [[0833831](https://github.com/SAP/open-ux-tools/commit/08338312549d3f67936cd5cc290ce56ca983fa51)]
