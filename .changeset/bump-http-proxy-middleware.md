---
"@sap-ux/ui5-proxy-middleware": minor
"@sap-ux/backend-proxy-middleware": minor
"@sap-ux/backend-proxy-middleware-cf": minor
---

BUMP: Upgrade http-proxy-middleware 3.0.7 → 4.2.2 (Node >=22.22.2 required, breaking)

BREAKING CHANGE: This upgrade tightens the Node.js engine requirement from `>=22.x` to `>=22.22.2` (the floor imposed by http-proxy-middleware v4). Consumers on Node 22.0.0 – 22.22.1 or Node 24.x must upgrade their Node.js runtime before consuming this release.

The embedded BSP router callback return type also changed from `string | undefined` to `string`; unmatched routes now return `''` instead of `undefined`.
