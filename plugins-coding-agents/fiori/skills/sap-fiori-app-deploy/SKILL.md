---
name: sap-fiori-app-deploy
description: >
  Add deployment configuration to an existing SAP Fiori application and deploy it. Use when a user
  asks to "deploy my Fiori app", "add deploy config", "deploy to ABAP", "create ui5-deploy.yaml", or
  "push my app to the SAPUI5 ABAP Repository". Covers ABAP (on-premise and Steampunk) targets via the
  @sap-ux/create CLI, and the MTA-based SAP BTP Cloud Foundry path. Works for standalone SAP Fiori
  elements and freestyle apps on OData V4.
argument-hint: "Deployment target (ABAP or Cloud Foundry), project path"
metadata:
  author: sap-fiori-tools
  version: "0.0.1"
---

# Deploy an SAP Fiori Application

## Purpose
Add deployment configuration to an existing SAP Fiori application and deploy it to a backend. The
skill drives the `@sap-ux/create` CLI to generate a `ui5-deploy.yaml` (and the matching `deploy` /
`undeploy` scripts in `package.json`), then runs the deployment. The CLI's `add deploy-config`
command currently produces **ABAP** deployment configuration, which uploads the app to the SAPUI5
ABAP Repository (creating a BSP application) on an
ABAP on-premise system or an SAP BTP ABAP environment (Steampunk).

---

## Target-specific guides

The shared flow below (prerequisites, mandatory inputs, and Step 1 — adding the deploy config) is
the same for every target. Once the deploy config is generated (or when deploying to Cloud Foundry),
follow the reference for your chosen target:

| Target | When to use | Guide |
|---|---|---|
| **ABAP on-premise** | Deploy to the SAPUI5 ABAP Repository on an on-premise ABAP system | [references/abap-on-premise.md](./references/abap-on-premise.md) |
| **ABAP environment (Steampunk)** | Deploy to the SAPUI5 ABAP Repository on an SAP BTP ABAP environment (cue: `ui5.yaml` backend has `authenticationType: reentranceTicket`) | [references/abap-steampunk.md](./references/abap-steampunk.md) |
| **Cloud Foundry** | Deploy to SAP BTP Cloud Foundry via an MTA archive + HTML5 Repository service | [references/cloud-foundry.md](./references/cloud-foundry.md) |

---

## Example User Prompts

This skill is invoked when users ask questions like:

- "Add deploy configuration to my Fiori app and deploy it to our ABAP system."
- "Create a ui5-deploy.yaml for this project so I can deploy to the SAPUI5 ABAP Repository."
- "Set up deployment for my SAP Fiori elements app and push it to the backend."
- "How do I deploy my standalone Fiori app to ABAP?"

---

## Prerequisites

- **OData version:** V4 (the deploy flow itself is independent of the OData version, but this skill targets OData V4 SAP Fiori applications).
- **Backend / target:** ABAP (on-premise or SAP BTP ABAP environment) and SAP BTP Cloud Foundry.
  The `add deploy-config` CLI command currently prompts for and generates **ABAP** deployment
  configuration. Cloud Foundry deployment is fully supported in SAP Fiori Tools but uses a different mechanism (an MTA archive deployed to the HTML5 Repository service) — see
  [references/cloud-foundry.md](./references/cloud-foundry.md).
- **MCP servers:** the **SAP Fiori MCP Server** doc search tool is recommended to pull the
  current, authoritative CF deployment steps (see [references/cloud-foundry.md](./references/cloud-foundry.md)).
- **Hosts:** Works in all environments (GitHub Copilot in VS Code/BAS, Claude).

**Project requirement:** An existing SAP Fiori application (a folder containing `package.json` and
`ui5.yaml`). If the user has not generated an app yet, generate one first (see the
`sap-fiori-app-development` skill); deployment configuration cannot be added to an empty folder.

**Backend access:** Deploying requires valid credentials and network access to the target ABAP
system, plus an ABAP package and (for transportable packages) a transport request. The user must
supply these — never invent a system URL, package, or transport.

**Never ask the user for a username, password, or passcode — for any target.** Credentials are
entered only at the live CLI prompt by the user (the ABAP deploy task prompt, or `cf login` for Cloud Foundry).

If any prerequisite is missing, tell the user how to satisfy it before proceeding. Do not silently
degrade (for example, do not deploy to a guessed system).

---

## Mandatory Inputs

Before running anything, confirm these with the user. Ask if they are missing:

1. **Project path** — the root folder of the SAP Fiori app (where `package.json` and `ui5.yaml`
   live). Defaults to the current working directory if omitted.
2. **Deployment target** — ABAP System or Cloud Foundry.

Do not proceed until the project path and target are confirmed.

---

## Implementation

The flow is: **(1) add deploy config → (2) review the generated files → (3) deploy**.

Step 1 is shared and documented here.
Steps 2 and 3 are target-specific.

### Step 1 — Add the deployment configuration

**Objective:** Generate `ui5-deploy.yaml` and the `deploy` / `undeploy` scripts.

**Precondition:** The project folder contains `package.json` and `ui5.yaml`.

Run the CLI from the project root (or pass the path as the last argument):

```bash
npx -y @sap-ux/create@latest add deploy-config
```

Useful options (see the `sap-fiori-create-cli` skill for the full option list):

**Interactive terminal (important):** This command prompts for the target system, ABAP package,
transport, and SAPUI5 ABAP Repository name. Agent/background shells generally **cannot** forward keystrokes to it — they exit without accepting input — so the **default is to have the user run the command themselves in their IDE integrated terminal**. Do not drive the prompts from a background shell and do not try to answer them on the user's behalf. Hand the user the exact command, tell them to run it in the integrated terminal, and wait for them to report back before continuing with Step 2. In particular, **leave the package and transport for the user to type in the terminal** — do not propose, recommend, or select specific values for them (the object directory and authorizations are
not visible to you).

**Verification cue:** A `ui5-deploy.yaml` file now exists in the project root, and `package.json`
has `deploy` (and usually `undeploy`) scripts under `scripts`.

### Steps 2 & 3 — Review and deploy (target-specific)

Continue in the reference for your target. Each one documents **Step 2 (review the generated
`ui5-deploy.yaml`)** and **Step 3 (deploy)**, including target-specific settings and post-deploy
notes:

- [references/abap-on-premise.md](./references/abap-on-premise.md)
- [references/abap-steampunk.md](./references/abap-steampunk.md) — adds `scp: true` /
  `authenticationType: reentranceTicket`, plus the expected 403 preview behaviour.
- [references/cloud-foundry.md](./references/cloud-foundry.md) — full MTA build + `cf deploy` flow.

---

## Verification Checklist

**After Step 1 — Add deploy config** (shared, all targets)
- [ ] `ui5-deploy.yaml` exists in the project root.
- [ ] `package.json` has a `deploy` script (and usually `undeploy`).

**Steps 2 & 3 (review + deploy)** are verified per target — see the checklist in the references.

---

## Testing

To preview the app locally before or after deployment (CAP `watch-<app>` / `cds watch`, standalone
`npm start` vs `npm run start-mock`), and for Node/npm workspace setup, consult the
**`sap-fiori-app-development`** skill (section *Application Preview Guidelines*).

For the complete `@sap-ux/create` command and option reference, consult the **`sap-fiori-create-cli`** skill. Do not restate those here.

---

## Common Errors and Solutions

Target-specific errors (ABAP auth, Steampunk `scp`/`reentranceTicket`, transport/package, Cloud
Foundry login/undeploy) are documented in the per-target references:

- [references/abap-on-premise.md](./references/abap-on-premise.md) — 401 auth, transport/package.
- [references/abap-steampunk.md](./references/abap-steampunk.md) — missing `scp` /
  `reentranceTicket`, 403 preview.
- [references/cloud-foundry.md](./references/cloud-foundry.md) — ABAP-only config when CF was asked,
  `cf undeploy` cancelled, `cf login --sso` failure.

The following errors apply to the shared Step 1 flow regardless of target:

**"The application name cannot exceed 15 characters" during `add deploy-config`**
- Cause: The SAPUI5 ABAP Repository application name entered at the prompt is longer than 15
  characters (e.g. `ZTRAVEL_STEAMPUNK` = 17).
- Fix: Enter a name of 15 characters or fewer (e.g. `ZTRAVEL_SPUNK`) and re-run the prompt. The
  repository name is independent of the folder name — do not derive it from the folder name, and do not auto-truncate on the user's behalf; let the user type a valid shorter name at the prompt.

**"No ui5.yaml found" / the command cannot locate the project**
- Cause: The command was run outside the SAP Fiori app folder, or the app has no `ui5.yaml`.
- Fix: Run it from the project root, or pass the path as the last argument, or use
  `-b <base-file>` to point at the correct base config.

```bash
# ❌ Wrong — run from an unrelated folder
npx -y @sap-ux/create@latest add deploy-config

# ✅ Correct — target the app folder explicitly
npx -y @sap-ux/create@latest add deploy-config /path/to/my-fiori-app
```

**"npm run deploy" fails with `script not found`**
- Cause: `add deploy-config` did not complete, so the `deploy` script was never written to
  `package.json`.
- Fix: Re-run Step 1 and confirm it finishes; verify the `scripts.deploy` entry exists.

**The interactive prompts appear to hang**
- Cause: The command is waiting for user input in the terminal, but the host did not forward input.
- Fix: Have the user run the command directly in an integrated terminal and answer the prompts, then return to continue.

---

## References

- [SAP Fiori Tools — Deploying an Application](https://help.sap.com/docs/SAP_FIORI_tools/17d50220bcd848aa854c9c182d65b699/1c859274b511435ab6bd45f70e7f9af2.html?locale=en-US)
- [@sap-ux/create CLI reference (npm)](https://www.npmjs.com/package/@sap-ux/create) — the `add deploy-config` command and options.
