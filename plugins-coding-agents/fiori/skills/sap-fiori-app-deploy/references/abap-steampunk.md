# ABAP Environment (Steampunk) Deployment

Deploy an SAP Fiori application to the **SAPUI5 ABAP Repository** on an **SAP BTP ABAP environment
(Steampunk)** target. This uses the same `add deploy-config` CLI as on-premise, but the generated
`ui5-deploy.yaml` must carry two extra `target` settings.

> Shared steps (adding the deploy config via `add deploy-config`, the interactive-terminal rules,
> the 15-character repository-name limit) live in the main
> [SKILL.md](../SKILL.md). This file covers only the Steampunk specifics for **Step 2 (review)**,
> **Step 3 (deploy)**, and the post-deploy preview.

---

## How to tell whether the target is Steampunk

Open the project's `ui5.yaml` and look at the `fiori-tools-proxy` middleware `backend` entry. If
that backend has `authenticationType: reentranceTicket` (and the `url` is an SAP BTP ABAP
environment host, e.g. `https://<guid>.abap.<region>.hana.ondemand.com` /
`...hanavlab.ondemand.com`), the target is a Steampunk system. The generated `ui5-deploy.yaml`
**must** then carry `scp: true` and `authenticationType: reentranceTicket` in its `target` block to
match. If `ui5.yaml` shows that cue but `ui5-deploy.yaml` is missing either setting, the deploy
config is wrong — regenerate it via Step 1 (do not hand-patch blindly).

---

## Step 2 — Review the generated configuration (Steampunk)

Open `ui5-deploy.yaml` and verify the ABAP deploy task:

1. The `target` block points at the correct system (`url` / `destination`).
2. The `app` block has the expected `name` (SAPUI5 ABAP Repository name), `package`, and `transport`.
3. **The `target` block also has `scp: true` and `authenticationType: reentranceTicket`.** These two
   settings are mandatory for Steampunk — `scp: true` tells the tooling the target is a
   Cloud/Steampunk system (not on-premise ABAP), and `authenticationType: reentranceTicket` enables
   the SAML/reentrance-ticket browser login that Steampunk requires. Without them, deployment to a
   Steampunk URL fails to authenticate (it falls back to basic auth, which Steampunk rejects).

```yaml
# ui5-deploy.yaml (illustrative — SAP BTP ABAP environment / Steampunk)
builder:
  customTasks:
    - name: deploy-to-abap
      afterTask: generateCachebusterInfo
      configuration:
        target:
          url: https://<guid>.abap.<region>.hana.ondemand.com
          scp: true                              # required for Steampunk
          authenticationType: reentranceTicket   # SAML/reentrance-ticket login — required for Steampunk
        app:
          name: ZMY_FIORI_APP
          package: Z_MY_PACKAGE
          transport: ''
          description: My Fiori App
```

**Verification cue:** The `package`, `transport`, and `app.name` match what the user provided, and
the `target` block includes `scp: true` and `authenticationType: reentranceTicket`. If a value is
wrong or a Steampunk setting is missing, re-run Step 1 (optionally with `-s` to preview) rather than
hand-editing blindly.

---

## Step 3 — Deploy the application (Steampunk)

**Precondition:** `ui5-deploy.yaml` is reviewed (with `scp: true` and `reentranceTicket`) and the
user has valid credentials for the target.

```bash
npm run deploy
```

This builds the app and uploads it to the SAPUI5 ABAP Repository described in `ui5-deploy.yaml`. The
reentrance-ticket login opens a browser for SAML authentication, so let the user interact with the
terminal/browser.

**Verification cue:** The command finishes with a success message and the SAPUI5 ABAP Repository
application is created or updated in the target system. To remove a deployment later, run
`npm run undeploy`.

> **Steampunk preview returns 403 after a successful deploy — expected.** On a Steampunk target, the
> app uploads successfully but the browser preview often shows **403 Forbidden** until the app is
> exposed via **IAM** and a **Business Catalog** in **Eclipse ADT**. This is post-deployment
> exposure, not a deploy failure — do **not** re-run or re-patch `ui5-deploy.yaml` for it. Hand the
> user the ordered Eclipse/ADT steps in
> [steampunk-post-deployment-preview.md](./steampunk-post-deployment-preview.md).

---

## Verification Checklist (Steampunk)

**After Step 2 — Review config**
- [ ] `target.url` / `destination` point at the intended SAP BTP ABAP environment.
- [ ] `app.name`, `app.package`, and `app.transport` match the user-supplied values.
- [ ] The `target` block includes `scp: true` **and** `authenticationType: reentranceTicket`
      (cue: `ui5.yaml` backend has `authenticationType: reentranceTicket`).

**After Step 3 — Deploy**
- [ ] `npm run deploy` completed without errors.
- [ ] The SAPUI5 ABAP Repository application is visible/updated in the target system.
- [ ] A 403 preview afterwards is handled via IAM + Business Catalog in Eclipse ADT — not treated as
      a deploy failure.

---

## Common errors (Steampunk)

**Deployment to Steampunk fails to authenticate / `scp` / `authenticationType` missing**
- Cause: The target is an SAP BTP ABAP environment (Steampunk), but the `ui5-deploy.yaml` `target`
  block is missing `scp: true` and/or `authenticationType: reentranceTicket` (for example a
  hand-written or AI-generated config that omitted them). The tooling then treats the target as
  on-premise ABAP and falls back to basic auth, which Steampunk rejects.
- Cue: The project's `ui5.yaml` `fiori-tools-proxy` backend has
  `authenticationType: reentranceTicket` and the `url` is an SAP BTP ABAP host (e.g.
  `https://<guid>.abap.<region>.hana.ondemand.com`). Whenever that cue is present, the deploy config
  must mirror `scp: true` and `authenticationType: reentranceTicket`.
- Fix: Add both `scp: true` and `authenticationType: reentranceTicket` under
  `configuration.target`, or simply regenerate the config via Step 1 (`add deploy-config`), which
  writes them for a Steampunk system. Do not hand-patch blindly — prefer regeneration.

**403 Forbidden on preview after a successful deploy**
- Cause: The app is uploaded but not yet exposed via IAM + Business Catalog in Eclipse ADT.
- Fix: Follow [steampunk-post-deployment-preview.md](./steampunk-post-deployment-preview.md). Do not
  re-deploy or re-patch `ui5-deploy.yaml`.
