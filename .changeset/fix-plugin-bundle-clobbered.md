---
"@sap-ux/eslint-plugin-fiori-tools": patch
---

FIX: Published bundle was overwritten by unbundled tsc output (`tsc --build` in dependent packages emitted into `lib`), causing "Cannot find package '@babel/eslint-parser'" for consumers. tsc output now goes to `dist` instead of the esbuild output folder `lib`, and `prepack` verifies that `lib` only imports declared dependencies
