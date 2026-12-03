---
'@sap-ux/feature-toggle': minor
---

FEAT: Add `getFeatureDateToggle` and `isFeatureExpiredByDate` for date-based feature retirement.

`getFeatureDateToggle(feature)` reads a cutoff date from the new `tokenToggleDates` registry
(canonical source) and falls back to the `FIORI_TOOLS_FEATURES_DATES` env var for CI/local
overrides. `isFeatureExpiredByDate(feature, defaultCutoffMs)` returns `true` once `Date.now()`
reaches or passes the resolved cutoff.

Registers `sap.ux.help.testBetaFeatures.retireProjectAccelerator` with a cutoff of
`2027-01-01T00:00:00Z` in `tokenToggleDates`.
