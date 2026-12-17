---
"@sap-ux/flp-config-inquirer": patch
---

FIX: Return an empty string from the title/subTitle prompt filters when the input is `null`/`undefined` so the declared `string` return type holds and downstream consumers cannot receive `undefined`
