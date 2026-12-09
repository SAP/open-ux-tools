---
"@sap-ux/fiori-migration-writer": minor
---

FEAT: Add error codes to Message interface for telemetry-safe error reporting. Exports MigrationErrorCode enum, getNodeErrorCode helper, and adds optional `code` field to Message interface. Error codes contain no PII or sensitive data.
