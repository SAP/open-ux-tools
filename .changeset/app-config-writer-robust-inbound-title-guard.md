---
"@sap-ux/app-config-writer": patch
---

FIX: Omit inbound title/subTitle for any falsy value (`''`, `null`, `undefined`) so the public `generateInboundNavigationConfig` does not require callers to pre-coerce and the manifest reliably falls back to `sap.app/title`
