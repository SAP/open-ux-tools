---
"@sap-ux/fiori-mcp-server": patch
---

FIX: Require explicit approval through an MCP form before each adaptation editor page press and reject unsupported page actions.

Page presses are blocked when approval is unavailable, declined, canceled, or times out, or when the target changes while approval is pending. Late approval cannot resume a canceled or expired action. Existing MCP initialization and protocol-version negotiation remain unchanged.
