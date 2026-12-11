# Cloud Foundry Deployment (MTA-based)

Deploy an SAP Fiori application to **SAP BTP Cloud Foundry**. The `add deploy-config` command's
interactive flow generates **ABAP** configuration (its `--target` option notes Cloud Foundry is
*not yet implemented for that command*), so CF uses a different packaging mechanism: the app is
built into a **Multi-Target Application (MTA)** archive and deployed to the **HTML5 Repository
service**, fronted by a managed or standalone approuter.

> Shared inputs (project path, deployment target) are confirmed in the main
> [SKILL.md](../SKILL.md). This file is the complete CF flow.

---

## Pull the current steps from the Fiori MCP

Before deploying to CF, run the Fiori MCP `search_docs` tool (query:
*"deploy SAP Fiori application to Cloud Foundry"*). It returns the authoritative, up-to-date CF
deployment guides (HTML5 Repository prerequisites, MTA build, approuter preview). Prefer those over
hardcoded steps, because CF tooling changes.

---

## Canonical CF flow

### 1. Prerequisites

A CF org/space, the CF CLI, and an instance of the **HTML5 Repository service** in your space. For
CAP + approuter projects, also update `xs-security.json` with the correct `oauth2-configuration` for
your CF API region.

### 2. Generate CF deploy configuration

The project needs CF deploy artifacts (an `mta.yaml`, an `xs-app.json`, and a `ui5-deploy.yaml`
whose builder uses `ui5-task-zipper` to produce the archive). These come from the CF
deployment-configuration generator, not from `add deploy-config`.

### 3. Build the MTA archive

From the folder containing `mta.yaml`:

```bash
npm install
npm run build          # or: mbt build
```

`mbt build` produces an `.mtar` under `mta_archives/` (the generated `build` script is typically
`rimraf resources mta_archives && mbt build --mtar archive`, giving `mta_archives/archive.mtar`).
`mbt` is commonly a **local devDependency** of the deploy project, so `npm run build` works without
a global install; only run `npm i -g @sap/mbt` if you need `mbt` directly on the PATH.

> In SAP Business Application Studio, do **not** right-click `mta.yaml` → "Build MTA Project" and
> then `npm run deploy` — that produces an incompatible artifact. Always build with
> `npm run build` / `mbt build`.

### 4. Log in to Cloud Foundry

Confirm the target with `cf target`; if it reports *No API endpoint set* or *Not logged in*, the
user must authenticate before deploy. **Never invent an API region, org, or space — ask the user.**

> **You must have the user run `cf login` themselves in the integrated terminal.** This applies to
> **both** authentication methods, not only SSO. Never run `cf login` from an agent/background shell
> and never ask the user for their password or passcode so you can type it — their credentials must
> go directly to the CF CLI in a live terminal, never through the agent. Your role is to prepare the
> endpoint and hand the exact command to the user, then wait.

The only part you may run non-interactively is setting the endpoint:

```bash
cf api https://api.<region>.hana.ondemand.com
```

Then have the **user** run one of the following in the integrated terminal and complete the prompts
(username/password, or the SSO passcode):

```bash
# Username/password
cf login -a https://api.<region>.hana.ondemand.com -o <org> -s <space>
# or SSO:
cf login --sso -o <org> -s <space>
```

After the user reports they are logged in, verify with `cf target` (which you may run) before
continuing.

> **SSO login cannot be automated.** `cf login --sso` prompts for a one-time passcode (from
> `https://login.<region>.hana.ondemand.com/passcode`) that must be typed into a live terminal. If
> you launch it from a non-interactive/background shell it will exit with *Unable to authenticate /
> FAILED*. Have the user run `cf login --sso -o <org> -s <space>` themselves in an integrated
> terminal, then verify with `cf target` before continuing. You can still set the endpoint for them
> non-interactively with `cf api https://api.<region>.hana.ondemand.com`.

> **Where to find the API endpoint:** in the SAP BTP Cockpit, open your **Global Account →
> Subaccounts →** the target subaccount; on its **Overview** page, the **Cloud Foundry Environment**
> section shows the **API Endpoint** to copy. (The org and space names are listed in the same
> section / under **Spaces**.)

### 5. Deploy

Once logged in, either `npm run deploy` (from the `mta.yaml` folder) or directly via the CF CLI. The
generated `deploy` script is usually `cf deploy mta_archives/archive.mtar --retries 1`:

```bash
npm run deploy
# or:
cf deploy mta_archives/<project>.mtar -f
```

A successful deploy ends with *Process finished.* and prints the approuter route, e.g.
`Application "<id>-router" started and available at "<...>.cfapps.<region>.hana.ondemand.com"`.

### 6. Open / find the deployed app

**Prefer the SAP BTP Cockpit** and propose it to the user as the primary way to open the app. The
`html5-list` CLI is a fallback (it requires installing a community plugin and does not always
resolve a launchpad URL). After a successful deploy, propose the following (fill in the user's
actual org/space from `cf target`):

> ## Open the app from BTP Cockpit
>
> 1. Log in to the **SAP BTP Cockpit**.
> 2. Navigate to the **Global Account → Subaccount** that contains your target **org** and
>    **space** (from `cf target`).
> 3. **Managed approuter / HTML5 Repository deploy** (the default produced by this skill's MTA — an
>    `html5-apps-repo` `app-host` with no standalone approuter module): open the **HTML5
>    Applications** tab, find the app by its MTA id (e.g. `<mta-id>`), and click it to launch the
>    Fiori UI.
> 4. **Standalone approuter deploy** (the MTA includes an approuter `html5` / `approuter.nodejs`
>    module): open the **Applications** tab in the target space, select the approuter app (e.g.
>    `<mta-id>-router` / `<mta-id>-approuter`), and open its route under **Application Routes**.

> **How to tell which approuter you have:** inspect `mta.yaml`. If it only defines
> `com.sap.application.content` / `html5-apps-repo` modules and resources (no `approuter.nodejs` or
> standalone router module), it is a **managed** approuter → use the **HTML5 Applications** tab. The
> deploy log for a standalone approuter additionally prints a route like
> `Application "<id>-router" ... available at "<...>.cfapps.<region>.hana.ondemand.com"`.

CLI fallback (only if the user prefers the terminal or cannot access the cockpit):

```bash
cf install-plugin -r CF-Community "html5-plugin"
cf html5-list -u -di <mta-id>-destination-service -u --runtime launchpad
```

---

## Undeploy (Cloud Foundry)

To remove a CF deployment, use the generated `undeploy` script (typically
`cf undeploy <mta-id> --delete-services --delete-service-keys --delete-service-brokers`), which
deletes the app **and all its services** (xsuaa, destination, html5-apps-repo app-host/runtime).

> **`cf undeploy` prompts `Really undeploy ...? (y/n)` and cancels (printing *Undeploy cancelled*,
> exit code 0) if the confirmation isn't answered.** A background/non-interactive run will therefore
> silently do nothing. Either let the user confirm in a live terminal, or append `-f` to force it:
>
> ```bash
> cf undeploy <mta-id> --delete-services --delete-service-keys --delete-service-brokers -f
> ```
>
> After undeploy, remove any app-URL artifact/reference you registered — the route no longer exists.

For the end-to-end CAP + approuter CF walkthrough, also see the `cap-developer` skill and the Fiori
MCP CF guides.

---

## Verification Checklist (Cloud Foundry)

- [ ] The **user** ran `cf login` themselves in the integrated terminal (agent did not run it or handle credentials).
- [ ] `cf target` shows the intended org/space before deploying (user is logged in).
- [ ] `npm run build` / `mbt build` produced `mta_archives/*.mtar`.
- [ ] Deploy ended with *Process finished.* (and, for a standalone approuter, printed the approuter route).
- [ ] Proposed opening the app from the **BTP Cockpit** (HTML5 Applications tab for a managed approuter; Applications tab for a standalone approuter), with the `html5-list` CLI only as a fallback.
- [ ] Undeploy was forced (`-f`) or confirmed interactively — not silently *cancelled*.

---

## Common errors (Cloud Foundry)

**User asked to deploy to Cloud Foundry but `add deploy-config` only configured ABAP**
- Cause: `add deploy-config` generates ABAP configuration; CF uses the MTA-based flow instead.
- Fix: Follow this flow — query the Fiori MCP `search_docs` for the current steps, then build the
  MTA (`npm run build` / `mbt build`) and deploy (`npm run deploy` or `cf deploy`).

**`cf undeploy` / `npm run undeploy` did nothing (printed "Undeploy cancelled")**
- Cause: `cf undeploy` prompts `Really undeploy ...? (y/n)`; a background or non-interactive run
  can't answer it, so it cancels with exit code 0 (no error).
- Fix: Append `-f` to force it, or have the user confirm in a live terminal:
  `cf undeploy <mta-id> --delete-services --delete-service-keys --delete-service-brokers -f`.
  Afterwards, remove any app-URL artifact/reference you registered, since the route is gone.

**`cf login --sso` exits with "Unable to authenticate / FAILED"**
- Cause: SSO needs a one-time passcode typed into a live terminal; a background/non-interactive
  shell returns before the user can paste it.
- Fix: Set only the endpoint non-interactively (`cf api https://api.<region>.hana.ondemand.com`),
  then have the user run `cf login --sso -o <org> -s <space>` in an integrated terminal (passcode
  from `https://login.<region>.hana.ondemand.com/passcode`). Confirm with `cf target` before deploy.
