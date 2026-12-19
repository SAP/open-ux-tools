---
'@sap-ux/preview-middleware': patch
'@sap-ux/ui5-proxy-middleware': patch
'@sap-ux/app-config-writer': patch
---

FIX: Address review findings for UI5 project type 'component' support: guard getType() in generatePreviewFiles, warn on ignored init module, fix locate-reuse-libs glob, pass utils to generateImportList for OPA5 isolated journeys, make initAdp utils optional, fix proxy namespace exclusion path boundary, fix renameSandbox non-test path fallback; change route registration from router.get to router.all so POST requests (OData $batch) are proxied alongside GET
