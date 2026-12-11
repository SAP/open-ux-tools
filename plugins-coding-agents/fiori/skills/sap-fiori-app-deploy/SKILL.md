---
name: sap-fiori-app-deploy
description: >
  Add deployment configuration to an existing SAP Fiori application and deploy it, using the
  @sap-ux/create CLI (`add deploy-config`) followed by `npm run deploy`. Use when a user asks to
  "deploy my Fiori app", "add deploy config", "deploy to ABAP", "create ui5-deploy.yaml",
  "set up deployment for my SAP Fiori app", or "push my app to the ABAP backend / SAPUI5 ABAP
  Repository". Covers
  ABAP (on-premise and ABAP environment / Steampunk) targets via the CLI, plus the MTA-based SAP BTP
  Cloud Foundry deployment path (`mbt build` + `cf deploy` / `npm run deploy`). Works for standalone
  SAP Fiori elements and freestyle apps on OData V4.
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
  configuration. Cloud Foundry deployment is fully supported in SAP Fiori Tools but uses a different
  mechanism (an MTA archive deployed to the HTML5 Repository service) — see
  [references/cloud-foundry.md](./references/cloud-foundry.md).
- **MCP servers:** None required for the ABAP flow (runs the public `@sap-ux/create` CLI via the
  terminal). For Cloud Foundry, the **Fiori MCP** `search_docs` tool is recommended to pull the
  current, authoritative CF deployment steps (see [references/cloud-foundry.md](./references/cloud-foundry.md)).
- **Hosts:** Works in all environments (Github Copilot in VS Code/BAS, Claude). The command is
  **interactive** — it prompts in the terminal — so the host must let the user type answers into a
  running terminal process. See *Interactive terminal* below.
- **Scope:** draft — writes `ui5-deploy.yaml`, updates `package.json`, and deploys to a live system.

**Project requirement:** An existing SAP Fiori application (a folder containing `package.json` and
`ui5.yaml`). If the user has not generated an app yet, generate one first (see the
`sap-fiori-app-development` skill); deployment configuration cannot be added to an empty folder.

**Backend access:** Deploying requires valid credentials and network access to the target ABAP
system, plus an ABAP package and (for transportable packages) a transport request. The user must
supply these — never invent a system URL, package, or transport.

If any prerequisite is missing, tell the user how to satisfy it before proceeding. Do not silently
degrade (for example, do not deploy to a guessed system).

---

## Mandatory Inputs

**Keep user prompts short.** When confirming inputs (e.g. via an `ask_user` form), use a terse
message — one or two lines. Do not restate rationale, repeat constraints already shown in field
titles, or re-explain what is selected interactively. State only what the user must decide.

Before running anything, confirm these with the user. Ask if they are missing:

1. **Project path** — the root folder of the SAP Fiori app (where `package.json` and `ui5.yaml`
   live). Defaults to the current working directory if omitted.
2. **Deployment target** — ABAP (the target generated by `add deploy-config`) or Cloud Foundry. If
   the user asks for Cloud Foundry, use [references/cloud-foundry.md](./references/cloud-foundry.md)
   (MTA-based) rather than `add deploy-config`.

**Target system, ABAP package, transport, and SAPUI5 ABAP Repository name — do not ask the user.**
All four are entered **interactively inside the CLI**: `add deploy-config` presents the configured
systems/destinations, and then (via *Choose from Existing* or direct entry) the ABAP package, the
transport request (for transportable packages), and the SAPUI5 ABAP Repository name. Do not ask the
user for the system URL, package, transport, or repository name upfront and do not pass them as
flags — let the user select or enter them at the terminal prompts. **Do not raise an `ask_user`
form (or any other prompt) to collect these four values** — asking for them, even "for reference",
is redundant friction; the only confirmation you need before starting is the project path and
deployment target (see *Mandatory Inputs*).

> **SAPUI5 ABAP Repository name is capped at 15 characters.** It is the name/ID of the UI5
> application in the SAPUI5 ABAP Repository (a BSP application of this name is created on the
> backend) — it is **not** the project folder name, and the folder name is often longer than the
> 15-character limit (e.g. the folder `steampunk-vin-abap` is 18 chars). Never reuse or derive the
> repository name from the folder name without checking the length. The SAPUI5 ABAP Repository
> rejects longer names (e.g. `ztravel` ✅, but `ztravel_steampunk` ❌ at 17 chars). If the prompt
> rejects the name, the user must enter a shorter one (≤ 15) — do not auto-truncate on their behalf.

The CLI prompts for the target system, ABAP package, transport, and SAPUI5 ABAP Repository name
interactively, so you do not have to pass them as flags. But confirm the user has them to hand
before starting, because the prompt will block waiting for answers.

**Do not propose or guess the package or transport values.** The ABAP package and transport request
depend on the target system's object directory and the user's authorizations, which you cannot see.
Let the user enter the package and transport directly at the interactive prompt (the CLI offers a
*Choose from Existing* option that lists packages available on the system). You may remind the user
that `$TMP` is non-transportable and that a transportable package requires a transport, but do not
pre-fill, recommend, or select a specific package or transport on their behalf.

Do not proceed until the project path and target are confirmed.

---

## Implementation

The flow is: **(1) add deploy config → (2) review the generated files → (3) deploy**. Step 1 is
shared and documented here. Steps 2 and 3 are target-specific — follow the matching reference:

- **ABAP on-premise** → [references/abap-on-premise.md](./references/abap-on-premise.md)
- **ABAP environment (Steampunk)** → [references/abap-steampunk.md](./references/abap-steampunk.md)
- **Cloud Foundry** (does not use `add deploy-config`) → [references/cloud-foundry.md](./references/cloud-foundry.md)

### Step 1 — Add the deployment configuration

**Objective:** Generate `ui5-deploy.yaml` and the `deploy` / `undeploy` scripts.

**Precondition:** The project folder contains `package.json` and `ui5.yaml`.

Run the CLI from the project root (or pass the path as the last argument):

```bash
npx -y @sap-ux/create@latest add deploy-config
```

Useful options (see the `sap-fiori-create-cli` skill for the full option list):

- `-t, --target <string>` — deployment target: `ABAP` or Cloud Foundry (*not yet implemented*).
- `-b, --base-file <string>` — base config file to read from (default `ui5.yaml`).
- `-d, --deploy-file <string>` — name of the deploy config file to write (default `ui5-deploy.yaml`).
- `-s, --simulate` — dry run: print what would be written without changing files. Use this first if
  you want to preview the result.
- `-v, --verbose` — show verbose output.

**Interactive terminal (important):** This command prompts for the target system, ABAP package,
transport, and SAPUI5 ABAP Repository name. Agent/background shells generally **cannot** forward keystrokes
to it — they exit without accepting input — so the **default is to have the user run the command
themselves in their IDE integrated terminal**. Do not drive the prompts from a background shell and
do not try to answer them on the user's behalf. Hand the user the exact command, tell them to run it
in the integrated terminal, and wait for them to report back before continuing with Step 2. In
particular, **leave the package and transport for the user to type in the terminal** — do not
propose, recommend, or select specific values for them (the object directory and authorizations are
not visible to you).

> **SAPUI5 ABAP Repository name is capped at 15 characters.** If the prompt rejects the name with
> *"The application name cannot exceed 15 characters"*, the user entered a name that is too long —
> ask them for a shorter one (≤ 15) and re-run.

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

**Steps 2 & 3 (review + deploy)** are verified per target — see the checklist in the matching reference:
- [references/abap-on-premise.md](./references/abap-on-premise.md) — *Verification Checklist (on-premise)*
- [references/abap-steampunk.md](./references/abap-steampunk.md) — *Verification Checklist (Steampunk)*, including the `scp: true` / `authenticationType: reentranceTicket` check
- [references/cloud-foundry.md](./references/cloud-foundry.md) — *Verification Checklist (Cloud Foundry)*

---

## Testing

To preview the app locally before or after deployment (CAP `watch-<app>` / `cds watch`, standalone
`npm start` vs `npm run start-mock`), and for Node/npm workspace setup, consult the
**`sap-fiori-app-development`** skill (section *Application Preview Guidelines*). For the complete
`@sap-ux/create` command and option reference, consult the **`sap-fiori-create-cli`** skill. Do not
restate those here.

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
  characters (e.g. `ZTRAVEL_STEAMPUNK` = 17). A common trigger is reusing the project folder name,
  which is frequently longer than 15 chars (e.g. `steampunk-vin-abap` = 18).
- Fix: Enter a name of 15 characters or fewer (e.g. `ZTRAVEL_SPUNK`) and re-run the prompt. The
  repository name is independent of the folder name — do not derive it from the folder name, and do
  not auto-truncate on the user's behalf; let the user type a valid shorter name at the prompt.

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
- Fix: Have the user run the command directly in an integrated terminal and answer the prompts, then
  return to continue. Alternatively run with `-s` (simulate) first to preview without prompting for
  live deployment.

---

## References

- [SAP Fiori Tools — Deploying an Application](https://help.sap.com/docs/SAP_FIORI_tools/17d50220bcd848aa854c9c182d65b699/1c859274b511435ab6bd45f70e7f9af2.html?locale=en-US)
- [@sap-ux/create CLI reference (npm)](https://www.npmjs.com/package/@sap-ux/create) — the `add deploy-config` command and options.
