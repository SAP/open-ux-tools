---
"@sap-ux-private/ui-prompting-examples": patch
"@sap-ux/abap-deploy-config-inquirer": minor
"@sap-ux/abap-deploy-config-sub-generator": patch
"@sap-ux/abap-deploy-config-writer": patch
"@sap-ux/adp-flp-config-sub-generator": patch
"@sap-ux/adp-tooling": minor
"@sap-ux/annotation-generator": patch
"@sap-ux/app-config-writer": patch
"@sap-ux/cap-config-writer": patch
"@sap-ux/cf-deploy-config-inquirer": minor
"@sap-ux/cf-deploy-config-sub-generator": patch
"@sap-ux/cf-deploy-config-writer": patch
"@sap-ux/create": patch
"@sap-ux/deploy-config-generator-shared": patch
"@sap-ux/deploy-config-sub-generator": minor
"@sap-ux/eslint-plugin-fiori-tools": patch
"@sap-ux/fe-fpm-cli": patch
"@sap-ux/fe-fpm-writer": minor
"@sap-ux/fiori-annotation-api": patch
"@sap-ux/fiori-app-sub-generator": patch
"@sap-ux/fiori-elements-writer": patch
"@sap-ux/fiori-freestyle-writer": patch
"@sap-ux/fiori-generator-shared": patch
"@sap-ux/fiori-mcp-server": patch
"@sap-ux/fiori-migration-writer": patch
"@sap-ux/fiori-tools-plugin": patch
"@sap-ux/fiori-tools-settings": patch
"@sap-ux/flp-config-inquirer": minor
"@sap-ux/flp-config-sub-generator": patch
"@sap-ux/generator-adp": minor
"@sap-ux/generator-odata-downloader": patch
"@sap-ux/generator-simple-fe": patch
"@sap-ux/i18n": patch
"@sap-ux/inquirer-common": minor
"@sap-ux/launch-config": patch
"@sap-ux/mockserver-config-writer": patch
"@sap-ux/odata-service-inquirer": minor
"@sap-ux/odata-service-writer": patch
"@sap-ux/preview-middleware": patch
"@sap-ux/project-access": patch
"@sap-ux/repo-app-import-sub-generator": minor
"@sap-ux/ui-prompting": minor
"@sap-ux/ui-service-inquirer": patch
"@sap-ux/ui-service-sub-generator": patch
"@sap-ux/ui5-application-inquirer": minor
"@sap-ux/ui5-application-writer": patch
"@sap-ux/ui5-library-inquirer": minor
"@sap-ux/ui5-library-reference-inquirer": minor
"@sap-ux/ui5-library-reference-sub-generator": patch
"@sap-ux/ui5-library-reference-writer": patch
"@sap-ux/ui5-library-sub-generator": patch
"@sap-ux/ui5-library-writer": patch
"@sap-ux/ui5-test-writer": patch
"sap-ux-sap-systems-ext": patch
---

FEAT: Upgrade the Yeoman stack to v8 ESM (yeoman-generator 5→8, yeoman-environment 3→6, mem-fs 2→4, mem-fs-editor 9→12) and migrate prompting to inquirer 13.

Generators, writers and inquirers are updated for the promise-based Yeoman and mem-fs-editor APIs and the reworked prompt types in `@sap-ux/inquirer-common`. Packages that bundle workspace code are re-released to pick up the new code.
