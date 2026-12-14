---
"@sap-ux/fiori-mcp-server": patch
---

FIX: Require MCP form elicitation approval before each adaptation editor page press and reject unsupported page actions.

After approval, revalidation checks that the target still exists and its ID, type, and label match the approved target. Descendant changes do not invalidate approval. This check is separate from execution: it does not lock the app or verify enabled state or business-record identity.

SDK-managed initialization also changes protocol negotiation: supported client versions are preserved, while unsupported versions now receive the SDK's latest supported version (currently 2025-11-25) instead of the previous 2024-11-05 fallback. Clients must support the returned version to complete negotiation.
