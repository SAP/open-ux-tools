---
'@sap-ux/eslint-plugin-fiori-tools': patch
---

fix: report a parsing error instead of stopping ESLint when a manifest.json becomes invalid, and skip the CDS compiler for .cds files outside CAP projects
