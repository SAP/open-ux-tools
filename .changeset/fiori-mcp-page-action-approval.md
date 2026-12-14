---
"@sap-ux/fiori-mcp-server": patch
---

FIX: Require MCP form elicitation approval before each adaptation editor page press and reject unsupported page actions.

App labels in approval prompts are normalized, quoted, and capped at 120 Unicode characters. Control, editor, and frame details appear before the app label.

After approval, revalidation checks that the target still exists and its ID, type, and label match the approved target. Descendant changes do not invalidate approval. This check is separate from execution: it does not lock the app or verify enabled state or business-record identity.

Initialization retains the SDK's client capability tracking while preserving the existing response, protocol-version fallback, and telemetry timing. Approval uses the SDK's elicitation API.
