import { create as createStorage } from 'mem-fs';
import type { MemFsEditor as Editor } from 'mem-fs-editor';
import { create } from 'mem-fs-editor';
import {
    getFclConfig,
    extendPageJSON,
    initializeTargetSettings,
    getLibraryDependencies,
    getTemplateNamePrefix,
    prepareToReuseExistingPage
} from './common.js';
import type { Manifest } from '../common/types.js';
import type { ObjectPage, InternalObjectPage } from './types.js';
import { PageType } from './types.js';
import { getManifest } from '../common/utils.js';

/**
 * Enhances the provided list report configuration with default data.
 *
 * @param data - a list report configuration object
 * @param manifest - application manifest
 * @returns enhanced configuration
 */
function enhanceData(data: ObjectPage, manifest: Manifest): InternalObjectPage {
    const config: InternalObjectPage = {
        ...data,
        settings: initializeTargetSettings(data, data.settings),
        name: PageType.ObjectPage,
        template: `${getTemplateNamePrefix(manifest)}.ObjectPage`
    };

    // set FCL configuration
    const fclConfig = getFclConfig(manifest, config.navigation);
    config.fcl = fclConfig.fcl;
    config.controlAggregation = fclConfig.controlAggregation;

    // set library dependencies
    config.libraries = getLibraryDependencies(PageType.ObjectPage);

    // use standard file name if i18n enhancement required
    if (config.settings.enhanceI18n === true) {
        config.settings.enhanceI18n = `i18n/custom${config.entity}${config.name}.properties`;
    }
    return config;
}

/**
 * Add an object page to an existing UI5 application.
 *
 * @param basePath - the base path
 * @param data - the object page configuration
 * @param fs - the memfs editor instance
 * @returns the updated memfs editor instance
 */
export async function generate(basePath: string, data: ObjectPage, fs?: Editor): Promise<Editor> {
    if (data.reuseExisting) {
        fs ??= create(createStorage());
        const { path: manifestPath, content: manifest } = await getManifest(basePath, fs);
        prepareToReuseExistingPage(manifestPath, manifest, data, fs);
    }
    return extendPageJSON(basePath, data, enhanceData, '/page/object/manifest.json', fs);
}
