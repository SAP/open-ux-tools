---
"@sap-ux/fiori-mcp-server": patch
---

FIX: Use OS-specific Playwright startup timeouts with a PLAYWRIGHT_STARTUP_TIMEOUT_MS environment override for adaptation editor waits.

Fail RTA automation startup when the editor does not report app-loaded within the configured wait. Preserve other readiness errors and close the failed browser context so startup can be retried.
