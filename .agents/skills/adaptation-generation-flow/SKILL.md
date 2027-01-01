---
name: adaptation-generation-flow
description: >
  Generate a SAP Fiori adaptation project for an existing application on ABAP or
  Cloud Foundry. Use for "create an adaptation project", "adapt an ABAP app", or
  "generate a CF app variant". Discover prerequisites and base applications,
  collect configuration, handle tool choices, and return the generated project path.
metadata:
  author: sap-fiori-tools
  version: "0.0.1"
  internal: true
---

# SAP Fiori Adaptation Project Generation

Create an adaptation project with `generate_adaptation_project`. Guide the user through environment selection and configuration, then report the generated application root. Validation belongs to the tool and standalone generator; use their reported errors rather than maintaining validation algorithms in this skill.

## Example User Prompts

- "Create an adaptation project for this ABAP application."
- "Generate a Cloud Foundry adaptation project in a new MTA."
- "Adapt this application inside my existing MTA."
- "Create an adaptation project for this application in the selected folder."

## Prerequisites

- SAP Fiori MCP server exposing the `generate_adaptation_project` tool.
- **Backend:** an existing adaptable ABAP application (including RAP applications), or a CF application exposed by a live service instance. This skill does not create CAP or RAP services.
- **OData:** V2 or V4 as supported by the base application. Preserve its service contract; the generator validates application compatibility.
- **Hosts:** Any coding agent with access to the required MCP tools. Use available system discovery tools; a host-specific extension is optional for CLI generation.
- Without MCP, use the installed standalone `yo @sap-ux/adp` generator. Its interactive wizard collects the configuration and enforces validation independently.
- **Scope:** create local project files and update a selected existing MTA when applicable. CF preflight may create service keys or provision the HTML5 repository runtime service while downloading base application metadata. Generation does not deploy the application.

## Mandatory Inputs

For a new adaptation project request, use the supplied `targetEnvironment`, including an explicit ABAP or Cloud Foundry (CF) selection stated in natural language in that request and mapped to `targetEnvironment`. If no environment is specified, a `system` supplied for that request identifies ABAP, and a supplied `serviceInstanceName` identifies CF. When neither an explicit environment nor these backend inputs is supplied, always ask the user to choose ABAP or CF and wait for the answer, regardless of earlier session context. Also ask when the supplied backend inputs do not establish a clear target.

When continuing the same project, retrying generation, or reusing a project configuration at the user's request, retain the relevant environment, backend, and application choices without asking again. This context applies to that work only; it does not supply missing inputs for a subsequent new project request. Newly supplied values take precedence over retained choices.

Always pass the resolved value as `targetEnvironment` to the tool. Obtain missing backend and base application inputs for the current request, and obtain the absolute generation folder from that request or workspace. Do not infer the environment from the workspace or current backend login alone.

Consult only the selected environment's guidance:

- [ABAP system and base application selection, and configuration](references/abap.md)
- [CF prerequisites, application discovery, and MTA configuration](references/cf.md)

Exact supported values, defaults, and conditional requirements are defined by the tool input schema. Obtain missing conditional inputs before generation, including the MTA name when creating a new MTA.

## User-facing wording

Use the following text verbatim in the matching case. Do not paraphrase it or append descriptions in parentheses to the MTA choice labels. Present commands and project paths separately, on the next line.

| Case | Exact text |
| --- | --- |
| ABAP environment choice, mapped to `targetEnvironment: "ABAP"` | Adapt an application deployed on an ABAP system (OnPremise or CloudReady). |
| Existing MTA choice | Use existing MTA |
| New MTA choice when recovering from a conflicting name | Create and use a new MTA project with a different name |
| Cloud Foundry login is required | You need to log in to Cloud Foundry first. Please run the following command in a separate terminal |
| Generation succeeded and the generated files were verified | The project was generated successfully: |

For these cases, the fixed text controls presentation while tool values and diagnostics remain authoritative. Keep returned choice values unchanged. Use the returned labels for choices not covered by this table, such as service instances and ABAP project types. Show the actual login command from the tool diagnostic in a shell code block; resolve any placeholder endpoint before presenting it as runnable. After the success text, show the verified `projectPath`. Show a CF `mtaRoot` separately when useful.

## Workflow

### Step 1 — Select the environment

Resolve ABAP or CF using Mandatory Inputs. When an environment selection is needed, present those two choices using the user-facing wording above and wait for the answer. Resolve the target before environment-specific discovery, configuration, or generation tool calls, then read the corresponding reference above.

### Step 2 — Resolve prerequisites and the base application

Follow the selected environment reference. Use system names, base application IDs, and backend choices belonging to the current request or retained for continued work on the same configuration. For a new project, ask for missing inputs even if earlier projects used the same environment. Use only tools actually available in the host.

Leave backend access and application compatibility checks to `generate_adaptation_project`. Recover missing prerequisites according to tool diagnostics; CF login is performed by the user.

### Step 3 — Collect configuration

Collect the destination and environment-specific choices described in the reference. Reuse values belonging to the current task. Offer optional project name, namespace, and application title; let the generator supply defaults when the user has no preference. Explain that an existing MTA will be updated, or a new project created, using the selected destination.

Map an explicit request for TypeScript, including TypeScript controller extensions, to `enableTypeScript: true`. Map an explicit JavaScript preference to `false`. When the user supplies no language preference, omit the optional flag and use its `false` default without asking a language question. Preserve the preference through configuration changes and retries.

### Step 4 — Generate and handle structured results

Call `generate_adaptation_project` with the collected inputs. The tool performs preflight on every call, including the first, and invokes the creation command only after all applicable checks pass. Keep the same configuration through recovery and adjust only the requested fields.

Before calling the tool, collect the required values and use the exact schema parameter names, including `serviceInstanceName`. Omit optional values when no preference was supplied; do not send blank strings or unknown parameters. Do not invoke Yeoman directly to test whether a configuration is valid.

Preflight covers:

- Schema types, supported values, nonempty supplied strings, and unknown or misspelled fields.
- Absolute paths, destination directory/write access, project name, namespace, and resolved defaults.
- ABAP system access, SAP client, base application availability and manifest access, supported project type, and requested key user changes.
- CF login/org/space, MTA mode/name/path and space consistency, and applicable approuter/business solution configuration.
- The selected CF service instance's presence in the current space, service credentials, and whether it exposes the requested application. Explicit service names receive the same checks as discovered names.
- CF application manifest compatibility and OData route/endpoint consistency using the standalone generator's validators.

The input schema and shared code remain authoritative; do not copy their naming patterns or eligibility algorithms into this skill. Backend checks require access to the selected backend.

| Status | Action |
| --- | --- |
| `InputRequired` | Read `missingFields` and `choices`. Supply retained values for fields already resolved within the current task. For unresolved fields, present each relevant choice using the fixed wording above when applicable, otherwise its returned label; collect the answer, then retry with its unchanged value. For incomplete CF discovery, explain the returned probe diagnostics and ask for an explicit service selection, even with one confirmed match. Do not claim that unresolved choices expose the application. No project files have been generated. |
| `Error` with `phase: "validation"` | Creation was not invoked. Use each `issues[].field`, `code`, and `message` to identify corrections or prerequisite recovery. If `choices` are supplied, present them. Correct all reported independent fields together and retry with the retained configuration. |
| `Error` with `phase: "generation"` | Preflight passed, but creation failed. Inspect the diagnostic and destination for partial output before retrying. Do not relabel this as an input validation failure or repeatedly invoke creation with unchanged inputs. |
| `Success` | Store `projectPath` as the adaptation application root and `mtaRoot` separately for CF. Verify the generated files before reporting completion. |

The tool remains usable without this skill. Do not implement a second set of validation rules or override a tool validation error based on this document.

For an invalid or misspelled TypeScript property, use the schema name `enableTypeScript` and a JSON boolean. Correct the tool arguments from the user's clear language preference. If the intended value is ambiguous, ask whether to enable TypeScript before retrying. If the selected environment rejects TypeScript, explain the diagnostic and ask whether the user wants JavaScript or a supported target before changing either preference.

### Step 5 — Verify and hand off

Verify `webapp/manifest.appdescr_variant` and `package.json` inside the returned `projectPath`. For CF, also verify `mta.yaml` at `mtaRoot`. After verification, use the fixed success text above and show the application path on the next line. Include the selected environment separately when useful.

When TypeScript was requested, also verify `tsconfig.json`, the TypeScript and `ui5-tooling-transpile` development dependencies, and the transpile task and middleware in `ui5.yaml` before reporting that TypeScript is configured.

If the user requested UI changes, continue with [adp-controller-extension](../adp-controller-extension/SKILL.md), passing `projectPath` as `appPath`. Generation alone does not require opening the editor.

## Verification Checklist

- [ ] Explicit ABAP or Cloud Foundry selections in the current request, including natural language, are mapped to `targetEnvironment` without asking again.
- [ ] New project requests without an explicit environment or clear `system` / `serviceInstanceName` inputs ask for ABAP or CF, regardless of earlier session context.
- [ ] Continuations and requested configuration reuse preserve the relevant choices without asking again; those choices do not become defaults for subsequent new project requests.
- [ ] Applicable choices, login guidance, and success messages use the exact user-facing wording above; MTA labels have no parenthesized descriptions.
- [ ] Backend prerequisites and the base application are resolved.
- [ ] Required configuration is collected; schema defaults remain authoritative.
- [ ] All supplied parameters pass tool preflight before the creation command is invoked.
- [ ] Missing inputs, choices, and validation/generation phases are handled using structured tool results.
- [ ] Success points to the adaptation application root and generated files exist.
- [ ] Any requested editor work receives the verified application path.

## Common Errors and Solutions

| Diagnostic | Recovery |
| --- | --- |
| `service_instance_not_found` | Correct `serviceInstanceName` using a live instance in the current org/space; present returned choices. |
| `application_not_found` | Verify the ABAP system or selected CF service exposes the requested application; use returned application choices when supplied. |
| `service_credentials_unavailable` | Resolve service key/credential access for the selected live instance before retrying. |
| `unsupported_application` / `inconsistent_odata_endpoints` | Select an adaptable base application or correct its manifest/routes/endpoints according to the shared validator diagnostic. |
| `unrecognized_keys` | Correct misspelled parameter names using the input schema. |
| `generation_failed` | Inspect the creation diagnostic and any partial output, resolve the cause, then retry. |
| `targetEnvironment is required before generation.` | Resolve the target using Mandatory Inputs and pass it when retrying. Ask for ABAP or CF when those rules require a selection; earlier projects do not supply the target for an unrelated new request. |
| `system is required for an ABAP project.` | Resolve the user's system using available system discovery and pass its stored name. |
| `mtaId is required when mtaMode is new.` | Collect the new MTA name and retry; let the tool validate it. |
| `Multiple Cloud Foundry service instances expose application ...` | Present `choices.serviceInstanceName` and retry with the selected value. |
| `The Cloud Foundry CLI ("cf") is not installed.` | Install the CF CLI in the environment running the MCP server. |
| `cf_login_required` | Use the fixed login text above, then show the actual login command from the diagnostic in a separate shell code block. Have the user authenticate in a separate terminal and target the intended org/space. |
| `No Cloud Foundry service instance ... exposes application ...` | Verify the target org/space, application ID, and service instance using the CF reference. |

## References

- [Adaptation project generator and CLI usage](https://github.com/SAP/open-ux-tools/tree/main/packages/generator-adp)
- [SAP Fiori MCP server](https://www.npmjs.com/package/@sap-ux/fiori-mcp-server)
- [Cloud Foundry CLI documentation](https://docs.cloudfoundry.org/cf-cli/)
