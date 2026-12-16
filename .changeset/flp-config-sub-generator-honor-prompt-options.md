---
'@sap-ux/flp-config-sub-generator': patch
---

FIX: Apply `inquirerPromptOptions` passed by the caller. They were silently ignored because `this.options` is reset by the class field declaration before the constructor reads it
