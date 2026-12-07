import { DirName } from '../project-spec-types.js';
import type { TemplateData } from '../types.js';

/**
 * Data source types from manifest.
 */
const DATA_SOURCE_TYPES = {
    OData: 'OData',
    ODataAnnotation: 'ODataAnnotation'
} as const;

/**
 * Check if a data source should be processed.
 *
 * @param dataSource - The data source object from the manifest
 * @returns True if the data source should be processed
 */
function shouldProcessDataSource(dataSource: any): boolean {
    return (
        dataSource.type === DATA_SOURCE_TYPES.OData ||
        dataSource.type === undefined ||
        dataSource.type === DATA_SOURCE_TYPES.ODataAnnotation
    );
}

/**
 * Determine the local file system path for a data source.
 *
 * @param dataSource - The data source object from the manifest
 * @param dataSourceKey - The key of the data source in the manifest
 * @param templateData - Template data containing the main service path
 * @returns The local file system path, or undefined if not applicable
 */
function determineLocalFsPath(dataSource: any, dataSourceKey: string, templateData: TemplateData): string | undefined {
    let localFsPath: string | undefined;

    if (dataSource.type === DATA_SOURCE_TYPES.OData || dataSource.type === undefined) {
        localFsPath = templateData.mainServiceFsPath;
    } else {
        localFsPath =
            (dataSource.settings?.localUri as string | undefined) ?? `${DirName.LocalService}/${dataSourceKey}.xml`;
    }

    // Fix case for 'localservice' -> 'localService'
    return localFsPath?.replace('localservice', DirName.LocalService);
}

/**
 * Check if localUri needs updating.
 *
 * @param settings - The data source settings object
 * @returns True if the localUri property is missing, empty, or uses incorrect casing
 */
function needsLocalUriUpdate(settings: any): boolean {
    return !settings.localUri || settings.localUri.length === 0 || settings.localUri.includes('localservice');
}

/**
 * Update settings with local URI.
 *
 * @param dataSource - The data source object to update
 * @param localFsPath - The local file system path to set
 * @returns True if the settings were modified
 */
function updateLocalUri(dataSource: any, localFsPath: string): boolean {
    if (dataSource.settings) {
        if (needsLocalUriUpdate(dataSource.settings)) {
            dataSource.settings.localUri = localFsPath;
            return true;
        }
    } else {
        dataSource.settings = { localUri: localFsPath };
        return true;
    }
    return false;
}

/**
 * Process a single data source entry.
 *
 * @param dataSource - The data source object from the manifest
 * @param dataSourceKey - The key of the data source in the manifest
 * @param templateData - Template data for path resolution
 * @returns True if the data source was modified
 */
export function processDataSource(dataSource: any, dataSourceKey: string, templateData: TemplateData): boolean {
    let modified = false;

    if (!shouldProcessDataSource(dataSource)) {
        return false;
    }

    // Set type if undefined
    if (dataSource.type === undefined) {
        dataSource.type = DATA_SOURCE_TYPES.OData;
        modified = true;
    }

    // Determine and update local file system path
    const localFsPath = determineLocalFsPath(dataSource, dataSourceKey, templateData);
    if (localFsPath) {
        modified = updateLocalUri(dataSource, localFsPath) || modified;
    }

    return modified;
}
