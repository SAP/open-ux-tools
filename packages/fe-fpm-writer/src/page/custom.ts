import { join, relative, dirname } from 'node:path';
import { create as createStorage } from 'mem-fs';
import type { MemFsEditor as Editor } from 'mem-fs-editor';
import { create } from 'mem-fs-editor';
import { render } from 'ejs';
import type { CustomPage, InternalCustomPage } from './types.js';
import { PageType } from './types.js';
import {
    initializeTargetSettings,
    getFclConfig,
    getManifestJsonExtensionHelper,
    validatePageConfig,
    getLibraryDependencies,
    deleteOutboundNavigationDetail,
    prepareToReuseExistingPage
} from './common.js';
import { setCommonDefaults } from '../common/defaults.js';
import type { Manifest } from '../common/types.js';
import { validateVersion } from '../common/validate.js';
import { getTemplatePath } from '../templates.js';
import { coerce, gte, lt } from 'semver';
import { addExtensionTypes, getManifest } from '../common/utils.js';
import { copyTpl, extendJSON, createIdGenerator, type IdGeneratorFunction } from '../common/file.js';
import { generateBuildingBlock } from '../building-block/index.js';
import {
    BuildingBlockType,
    PageTemplateType,
    MIN_UI5_VERSION_PAGE_BUILDING_BLOCK,
    MIN_UI5_VERSION_PAGE_BUILDING_BLOCK_FULL_LAYOUT
} from '../building-block/types.js';
import { augmentXpathWithLocalNames } from '../building-block/prompts/utils/index.js';
import type { Logger } from '@sap-ux/logger';
import { i18nNamespaces, translate } from '../i18n.js';

/**
 * Enhances the provided custom page configuration with default data.
 *
 * @param data - a custom page configuration object
 * @param manifestPath - path to the application manifest
 * @param fs - mem-fs reference to be used for file access
 * @returns enhanced configuration
 */
export function enhanceData(data: CustomPage, manifestPath: string, fs: Editor): InternalCustomPage {
    const manifest = fs.readJSON(manifestPath) as Manifest;

    // Check if folder was explicitly provided before setCommonDefaults modifies the data object
    const folderWasProvided = !!data.folder;

    // set common defaults
    const config = setCommonDefaults(data, manifestPath, manifest) as InternalCustomPage;

    // Override folder to use ext/view for custom pages (consistency with Page Map)
    // Only override if no custom folder was explicitly provided
    if (!folderWasProvided) {
        config.folder = 'ext/view';
        config.ns = `${manifest['sap.app'].id}.ext.view`;
        config.path = join(dirname(manifestPath), 'ext/view');
    }

    // currently the custom page template is always the same
    config.template = 'sap.fe.core.fpm';
    config.settings = initializeTargetSettings(data);

    // set library dependencies
    config.libraries = getLibraryDependencies(PageType.CustomPage);

    // set FCL configuration
    const fclConfig = getFclConfig(manifest, config.navigation);
    config.fcl = fclConfig.fcl;
    config.controlAggregation = fclConfig.controlAggregation;

    if (config.view === undefined) {
        config.view = {
            title: config.name
        };
    }
    return config;
}

/**
 * Validate the UI5 version and if valid return the root folder for the templates to be used.
 *
 * @param ui5Version - optional minimum required UI5 version
 * @returns root folder  containg the templates if the version is supported otherwise throws an error
 */
export function getTemplateRoot(ui5Version?: string): string {
    const minVersion = coerce(ui5Version);
    if (!minVersion || gte(minVersion, '1.94.0')) {
        return getTemplatePath('/page/custom/1.94');
    } else {
        return getTemplatePath('/page/custom/1.84');
    }
}

/**
 * Handles the creation of a page building block for a custom page.
 *
 * @param {string} basePath - The base path of the UI5 application.
 * @param data - Object containing the building block configuration.
 * @param {string} data.pageBuildingBlockTitle - The title for the page building block.
 * @param {PageTemplateType} [data.pageBuildingBlockTemplateType] - The layout template type ('full' or 'basic'). Defaults to 'basic' if the UI5 version does not meet the full layout requirement.
 * @param {string} [data.minUI5Version] - The minimum UI5 version of the application. Used to validate layout compatibility.
 * @param {string} viewPath - The path to the view XML file.
 * @param {Editor} fs - The memfs editor instance.
 * @param {(baseId: string) => Promise<string>} generateId - Function to generate unique IDs for the building block elements.
 * @param {Logger} [log] - Logger instance.
 * @returns {Promise<void>} Resolves when the building block is handled or skipped due to version constraints.
 */
async function handlePageBuildingBlock(
    basePath: string,
    data: { pageBuildingBlockTitle: string; pageBuildingBlockTemplateType?: PageTemplateType; minUI5Version?: string },
    viewPath: string,
    fs: Editor,
    generateId: IdGeneratorFunction,
    log?: Logger
): Promise<void> {
    const minVersion = coerce(data.minUI5Version);
    const t = translate(i18nNamespaces.buildingBlock, 'pageBuildingBlock.');
    if (minVersion && lt(minVersion.version, MIN_UI5_VERSION_PAGE_BUILDING_BLOCK)) {
        log?.warn(
            t('minUi5VersionRequirement', {
                minUI5Version: data.minUI5Version,
                minUi5VersionForPageBuildingBlock: MIN_UI5_VERSION_PAGE_BUILDING_BLOCK
            })
        );
        return;
    }

    let templateType = data.pageBuildingBlockTemplateType;
    if (
        templateType === PageTemplateType.Full &&
        minVersion &&
        lt(minVersion.version, MIN_UI5_VERSION_PAGE_BUILDING_BLOCK_FULL_LAYOUT)
    ) {
        log?.warn(
            t('minUi5VersionRequirementFullLayout', {
                minUI5Version: data.minUI5Version,
                minUi5VersionForFullLayout: MIN_UI5_VERSION_PAGE_BUILDING_BLOCK_FULL_LAYOUT
            })
        );
        templateType = PageTemplateType.Basic;
    }

    const pageId = generateId('Page');
    await generateBuildingBlock(
        basePath,
        {
            viewOrFragmentPath: relative(basePath, viewPath),
            aggregationPath: augmentXpathWithLocalNames(`/mvc:View/Page`),
            replace: true,
            buildingBlockData: {
                id: pageId,
                buildingBlockType: BuildingBlockType.Page,
                generateId,
                title: data.pageBuildingBlockTitle,
                templateType: templateType
            }
        },
        fs
    );
}

/**
 * Add a custom page to an existing UI5 application.
 *
 * @param {string} basePath - the base path
 * @param {CustomPage} data - the custom page configuration
 * @param {Editor} [fs] - the memfs editor instance
 * @param {Logger} [log] - Logger instance
 * @returns {Promise<Editor>} the updated memfs editor instance
 */
export async function generate(basePath: string, data: CustomPage, fs?: Editor, log?: Logger): Promise<Editor> {
    fs ??= create(createStorage());
    validateVersion(data.minUI5Version);
    await validatePageConfig(basePath, data, fs, []);

    const { path: manifestPath, content: manifest } = await getManifest(basePath, fs);

    const fnGenerateId = await createIdGenerator({ basePath, fsEditor: fs });
    const config = enhanceData(data, manifestPath, fs);

    // clean up outbound detail in the navigation settings if outbound link is already defined
    deleteOutboundNavigationDetail(manifestPath, manifest, data, fs);

    if (data.reuseExisting) {
        prepareToReuseExistingPage(manifestPath, manifest, data, fs);
    }

    // merge content into existing files
    const root = getTemplateRoot(data.minUI5Version);

    // enhance manifest.json
    extendJSON(fs, {
        filepath: manifestPath,
        content: render(fs.read(join(root, `manifest.json`)), config, {}),
        replacer: getManifestJsonExtensionHelper(config),
        tabInfo: data.tabInfo
    });

    if (data.reuseExisting) {
        return fs;
    }

    // add extension content
    const viewPath = join(config.path, `${config.name}.view.xml`);
    if (!fs.exists(viewPath)) {
        copyTpl(fs, join(root, 'ext/View.xml'), viewPath, config, fnGenerateId);
        // i18n.properties
        const manifest = fs.readJSON(manifestPath) as Manifest;
        const defaultI18nPath = 'i18n/i18n.properties';
        const customI18nPath = manifest?.['sap.ui5']?.models?.i18n?.uri;
        const i18nPath = join(basePath, 'webapp', customI18nPath ?? defaultI18nPath);
        const i18TemplatePath = join(root, 'i18n', 'i18n.properties');
        if (fs.exists(i18nPath)) {
            fs.append(i18nPath, render(fs.read(i18TemplatePath), config, {}));
        } else {
            copyTpl(fs, i18TemplatePath, i18nPath, config);
        }
    }
    if (data.pageBuildingBlockTitle) {
        await handlePageBuildingBlock(
            basePath,
            {
                pageBuildingBlockTitle: data.pageBuildingBlockTitle,
                pageBuildingBlockTemplateType: data.pageBuildingBlockTemplateType,
                minUI5Version: data.minUI5Version
            },
            viewPath,
            fs,
            fnGenerateId,
            log
        );
    }

    const ext = data.typescript ? 'ts' : 'js';
    const controllerPath = join(config.path, `${config.name}.controller.${ext}`);
    if (!fs.exists(controllerPath)) {
        copyTpl(fs, join(root, `ext/Controller.${ext}`), controllerPath, config);
    }

    if (data.typescript) {
        addExtensionTypes(basePath, data.minUI5Version, fs);
    }

    return fs;
}
