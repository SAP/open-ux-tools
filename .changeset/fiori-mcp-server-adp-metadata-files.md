---
"@sap-ux/fiori-mcp-server": patch
---

FIX: Always save fetched OData metadata for adaptation projects to `.context` and return `metadataFile` and `sizeBytes`, allowing agents to inspect metadata from disk without loading the full EDMX into tool responses.
