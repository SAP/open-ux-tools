# ABAP On-Premise Deployment

Deploy an SAP Fiori application to the **SAPUI5 ABAP Repository** on an **on-premise ABAP** system
(creating/updating a BSP application). This is the default target produced by `add deploy-config`.

> Shared steps (adding the deploy config via `add deploy-config`, the interactive-terminal rules,
> the 15-character repository-name limit) live in the main
> [SKILL.md](../SKILL.md). This file covers only the on-premise ABAP specifics for **Step 2 (review)**
> and **Step 3 (deploy)**.

---

## Step 2 — Review the generated configuration (on-premise)

Open `ui5-deploy.yaml` and verify the ABAP deploy task:

1. The `target` block points at the correct system (`url` / `destination` and `client`).
2. The `app` block has the expected `name` (SAPUI5 ABAP Repository name), `package`, and `transport`.
3. On-premise ABAP targets do **not** use `scp: true` or `authenticationType: reentranceTicket` —
   those two settings are Steampunk-only (see [abap-steampunk.md](./abap-steampunk.md)). If your
   `ui5-deploy.yaml` carries them, the config was generated for a Steampunk target by mistake.

```yaml
# ui5-deploy.yaml (illustrative — on-premise ABAP; values come from the CLI prompts)
builder:
  resources:
    excludes:
      - /test/**
      - /localService/**
  customTasks:
    - name: deploy-to-abap
      afterTask: replaceVersion
      configuration:
        target:
          url: https://my-abap-system.example.com
          client: '100'
        app:
          name: ZMY_FIORI_APP
          package: ZFIORI
          transport: MY_TRANSPORT
          description: My Fiori App
```

**Verification cue:** The `package`, `transport`, and `app.name` (SAPUI5 ABAP Repository name) match
what the user provided, and the `target` block has the correct `url` and `client` (no `scp` /
`reentranceTicket`). If a value is wrong, re-run Step 1 (optionally with `-s` to preview) rather
than hand-editing blindly.

---

## Step 3 — Deploy the application (on-premise)

**Precondition:** `ui5-deploy.yaml` is reviewed and the user has valid credentials for the target.

```bash
npm run deploy
```

This runs the `fiori deploy` task defined by the generated script, which builds the app and uploads
it to the SAPUI5 ABAP Repository described in `ui5-deploy.yaml`. The task will prompt for credentials
if they are not already stored, so let the user interact with the terminal.

**Verification cue:** The command finishes with a success message and the SAPUI5 ABAP Repository
application is created or updated in the target system. To remove a deployment later, run
`npm run undeploy`.

---

## Verification Checklist (on-premise)

**After Step 2 — Review config**
- [ ] `target.url` / `destination` (and `client`) point at the intended ABAP system.
- [ ] `app.name`, `app.package`, and `app.transport` match the user-supplied values.
- [ ] The `target` block has **no** `scp` / `authenticationType: reentranceTicket` (those are Steampunk-only).

**After Step 3 — Deploy**
- [ ] `npm run deploy` completed without errors.
- [ ] The SAPUI5 ABAP Repository application is visible/updated in the target ABAP system.

---

## Common errors (on-premise)

**Deployment fails with 401 / authentication error**
- Cause: Missing or invalid credentials for the target ABAP system.
- Fix: Provide valid user/credentials when the deploy task prompts. For stored systems, add the
  system first with `add system` (see the `sap-fiori-create-cli` skill). Never hardcode credentials
  in `ui5-deploy.yaml`.

**Deployment rejected: transport / package required**
- Cause: The package is transportable but no transport request was supplied, or the package name is
  wrong.
- Fix: Supply a valid transport request for transportable packages; use `$TMP` only for local,
  non-transportable test deployments. Correct the `app.package` / `app.transport` values in
  `ui5-deploy.yaml` (regenerate via Step 1 if unsure).
