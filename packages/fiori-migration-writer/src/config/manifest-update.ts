/**
 * Helper functions for updating manifest.json during migration
 */

import { join } from 'node:path';
import type { MemFsEditor as Editor } from 'mem-fs-editor';
import { readJSON, updateJSON, fileExists } from '../utils/index.js';
import type { Manifest, SapAppSourceTemplate } from '../project-spec-types.js';
import { TemplateFileName } from '../index.js';
import { getSourceTemplate, MigrationError } from '../utils/common.js';
import { MigrationErrorCode, getNodeErrorCode } from '../utils/error-codes.js';
import { adaptMinUI5Version } from './manifest.js';
import type { TemplateData, Message } from '../types.js';
import { i18nText } from '../i18n.js';
import { processDataSource } from './manifest-update-helpers.js';
import { getMessageType } from '../utils/validation-severity.js';

/**
 * Update manifest.json file with migration-specific changes
 *
 * @param fs - mem-fs editor
 * @param rootPath - Root path of the project
 * @param webappPath - Webapp path relative to root
 * @param templateData - Template data containing project configuration
 * @param floorplan - Floor plan type
 * @param messages - Array to collect warning messages
 * @param sourceTemplateTest - Test-only source template values
 * @param strict - Enable strict validation mode (WARNING becomes ERROR)
 */
/**
 * Options for updateManifestForMigration
 */
export interface UpdateManifestForMigrationOptions {
    fs: Editor;
    rootPath: string;
    webappPath: string;
    templateData: TemplateData;
    floorplan: string;
    messages: Message[];
    sourceTemplateTest?: SapAppSourceTemplate;
    strict?: boolean;
}

/**
 * Update manifest.json for migration.
 *
 * @param options - Manifest update options
 */
export async function updateManifestForMigration(options: UpdateManifestForMigrationOptions): Promise<void> {
    const { fs, rootPath, webappPath, templateData, floorplan, messages, sourceTemplateTest, strict = false } = options;
    const manifestPath = join(webappPath, TemplateFileName.ManifestJson);
    if (!fileExists(fs, join(rootPath, manifestPath))) {
        return;
    }

    let manifestJson: Manifest;
    try {
        manifestJson = await readJSON<Manifest>(fs, join(rootPath, manifestPath));
    } catch (e) {
        throw new MigrationError(
            e,
            TemplateFileName.ManifestJson,
            false,
            getNodeErrorCode(e) ?? MigrationErrorCode.MANIFEST_PARSE_ERROR
        );
    }

    let saveFile = false;

    // Update sap.app section
    if (manifestJson?.['sap.app']) {
        saveFile = (await updateSapAppSection(manifestJson, templateData, floorplan, sourceTemplateTest)) || saveFile;
    }

    // Update sap.ui5 section
    if (manifestJson['sap.ui5']) {
        // Pass the UI5 version to replace placeholder variables in minUI5Version
        // Use ui5Version which has already been processed by checkManifestUI5Version
        // (manifestUI5Version may still contain the placeholder)
        const ui5Version = templateData.project.ui5Version;
        const manifestModified = adaptMinUI5Version(manifestJson, ui5Version);
        if (manifestModified) {
            saveFile = true;
        }
    } else {
        messages.push({
            type: getMessageType('WARNING', strict, true),
            description: i18nText('MISSING_MANIFEST_UI5_SECTION'),
            code: MigrationErrorCode.INVALID_PROJECT_STRUCTURE
        });
    }

    if (saveFile === true) {
        updateJSON(fs, join(rootPath, manifestPath), manifestJson);
    }
}

/**
 * Update sap.app section of manifest
 *
 * @param manifestJson - Manifest object to update
 * @param templateData - Template data containing project configuration
 * @param floorplan - Floor plan type
 * @param sourceTemplateTest - Test-only source template values
 * @returns true if changes were made
 */
async function updateSapAppSection(
    manifestJson: Manifest,
    templateData: TemplateData,
    floorplan: string,
    sourceTemplateTest?: SapAppSourceTemplate
): Promise<boolean> {
    let modified = false;

    // Update application ID if it's a placeholder
    if (manifestJson['sap.app'].id === '${project.artifactId}') {
        manifestJson['sap.app'].id = templateData.project.name || '';
        modified = true;
    }

    // Update data sources
    if (manifestJson['sap.app'].dataSources) {
        modified = updateDataSources(manifestJson, templateData) || modified;
    }

    // Update source template info for tracking
    manifestJson['sap.app'].sourceTemplate = await getSourceTemplate(
        floorplan,
        Object.assign(sourceTemplateTest || {}, manifestJson['sap.app'].sourceTemplate)
    );
    modified = true; // Always save since we always add the toolsId for tracking

    return modified;
}

/**
 * Update data sources in manifest with local service paths
 *
 * @param manifestJson - Manifest object to update
 * @param templateData - Template data containing project configuration
 * @returns true if changes were made
 */
function updateDataSources(manifestJson: Manifest, templateData: TemplateData): boolean {
    let modified = false;

    if (!manifestJson['sap.app'].dataSources) {
        return false;
    }

    for (const dataSourceKey of Object.keys(manifestJson['sap.app'].dataSources)) {
        const dataSource = manifestJson['sap.app'].dataSources[dataSourceKey];

        // Process data source using extracted helper
        const wasModified = processDataSource(dataSource, dataSourceKey, templateData);
        modified = modified || wasModified;

        // Update manifest with processed data source
        manifestJson['sap.app'].dataSources[dataSourceKey] = dataSource;
    }

    return modified;
}
