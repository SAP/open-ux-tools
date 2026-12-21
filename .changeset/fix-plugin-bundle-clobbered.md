---
"@sap-ux/eslint-plugin-fiori-tools": patch
---

FIX: Published bundle was overwritten by unbundled tsc output (`tsc --build` in dependent packages emitted into `lib`), causing "Cannot find package '@babel/eslint-parser'" for consumers. Dependent packages no longer reference the plugin as a tsc project reference, and `prepack` now verifies that `lib` only imports declared dependencies
