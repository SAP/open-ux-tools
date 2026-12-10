---
"@sap-ux/flp-config-sub-generator": patch
---

FIX: Prefill FLP Title with `sap.app/title` for better UX. When left blank, the inbound omits its own title and the manifest falls back to `sap.app/title`. In headless mode, `title` defaults to `sap.app/title` when not provided.
