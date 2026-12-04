---
"@sap-ux/fiori-migration-writer": patch
---

FIX: Error codes now set explicitly at each catch block near error sources (ejs, fs calls). Removed extractErrorCode regex matching - error codes must be provided when creating MigrationError instances.
