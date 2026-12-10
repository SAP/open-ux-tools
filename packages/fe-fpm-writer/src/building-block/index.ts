import { create as createStorage } from 'mem-fs';
import { create } from 'mem-fs-editor';
import { render } from 'ejs';
import { coerce, lt } from 'semver';
import { join, parse, relative } from 'node:path';
import {
    DOMParser,
    XMLSerializer,
    type Document as XmldomDocument,
    type Node as XmldomNode,
    type Element as XmldomElement
} from '@xmldom/xmldom';
import format from 'xml-formatter';
import * as xpath from 'xpath';
import type { MemFsEditor as Editor } from 'mem-fs-editor';

import { getMinimumUI5Version } from '@sap-ux/project-access';
import {
    BuildingBlockType,
    PageTemplateType,
    type BuildingBlock,
    type BuildingBlockConfig,
    type BuildingBlockMetaPath,
    type Page,
    bindingContextAbsolute,
    MIN_UI5_VERSION_TREE_TABLE,
    type TemplateConfig
} from './types.js';
import type { Manifest } from '../common/types.js';
import { getErrorMessage, validateBasePath, validateDependenciesLibs } from '../common/validate.js';
import { getTemplatePath } from '../templates.js';
import { CodeSnippetLanguage, type FilePathProps, type CodeSnippet } from '../prompts/types.js';
import {
    CONFIG,
    createIdGenerator,
    detectTabSpacing,
    extendJSON,
    getRelativeTemplateComponentPath,
    type TemplateContext
} from '../common/file.js';
import { getManifest, getManifestPath } from '../common/utils.js';
import { getDOMParserOptions, getOrAddNamespace, TEMPLATE_NAMESPACES } from './prompts/utils/xml.js';
import { i18nNamespaces, translate } from '../i18n.js';
import { processBuildingBlock, resolveAggregationPath } from './processor.js';
import {
    appendPageAggregations,
    ensureMissingAggregation,
    getPageAggregationNames,
    getUI5XmlDocument,
    validateFullPageTemplateVersion
} from './processAggregation.js';

export { generateBuildingBlockAggregation, getUI5XmlDocument } from './processAggregation.js';

const PLACEHOLDERS = {
    'id': 'REPLACE_WITH_BUILDING_BLOCK_ID',
    'entitySet': 'REPLACE_WITH_ENTITY',
    'qualifier': 'REPLACE_WITH_A_QUALIFIER'
};

interface MetadataPath {
    contextPath?: string;
    metaPath: string;
}

/**
 * Returns true if the building block data represents a Page building block with the full template type.
 *
 * @param data - the building block data
 * @returns true if full Page template
 */
function isFullPageTemplate(data: BuildingBlock): boolean {
    return data.buildingBlockType === BuildingBlockType.Page && (data as Page).templateType === PageTemplateType.Full;
}

/**
 * Generates a building block into the provided xml view file.
 *
 * @param {string} basePath - the base path
 * @param {BuildingBlockConfig} config - the building block configuration parameters
 * @param {Editor} [fs] - the memfs editor instance
 * @returns {Editor} the updated memfs editor instance
 */
export async function generateBuildingBlock<T extends BuildingBlock>(
    basePath: string,
    config: BuildingBlockConfig<T>,
    fs?: Editor
): Promise<Editor> {
    const { viewOrFragmentPath, aggregationPath, buildingBlockData, allowAutoAddDependencyLib = true } = config;
    // Validate the base and view paths
    fs ??= create(createStorage());
    await validateBasePath(basePath, fs, []);
    const fnGenerateId = config.buildingBlockData.generateId ?? (await createIdGenerator({ basePath, fsEditor: fs }));

    if (!fs.exists(join(basePath, viewOrFragmentPath))) {
        throw new Error(`Invalid view path ${viewOrFragmentPath}.`);
    }

    const { path: manifestPath, content: manifest } = await getManifest(basePath, fs);

    // Read the view xml and template files and update contents of the view xml file
    const xmlDocument = getUI5XmlDocument(basePath, viewOrFragmentPath, fs);
    if (aggregationPath) {
        ensureMissingAggregation(xmlDocument, aggregationPath);
    }
    const { updatedAggregationPath, processedBuildingBlockData, hasAggregation, aggregationNamespace } =
        processBuildingBlock(
            { ...buildingBlockData, generateId: fnGenerateId },
            xmlDocument,
            manifestPath,
            manifest,
            aggregationPath,
            fs
        );

    const templateConfig: TemplateConfig = {
        hasAggregation,
        aggregationNamespace
    };

    const fullPageTemplate = isFullPageTemplate(buildingBlockData);
    const pageAggregationNames = getPageAggregationNames(buildingBlockData);

    // The full page template renders a default IconTabBar that acts as the page's sticky subheader
    // (removing the empty gap between header and tab bar). Generate its id once so the Page's
    // stickySubheaderProvider and the IconTabBar share the same collision-safe id.
    const stickySubheaderId = fullPageTemplate ? fnGenerateId('stickySubheaderBar') : undefined;

    const templateDocument = getTemplateDocument(
        { ...processedBuildingBlockData, stickySubheaderId, generateId: fnGenerateId },
        xmlDocument,
        fs,
        manifest,
        templateConfig
    );

    if (fullPageTemplate) {
        validateFullPageTemplateVersion(manifest);
    }

    if (pageAggregationNames) {
        appendPageAggregations(
            fs,
            xmlDocument,
            templateDocument,
            fnGenerateId,
            pageAggregationNames,
            fullPageTemplate,
            stickySubheaderId
        );
    }

    if (
        buildingBlockData.buildingBlockType === BuildingBlockType.RichTextEditor ||
        buildingBlockData.buildingBlockType === BuildingBlockType.RichTextEditorButtonGroups
    ) {
        const minUI5Version = manifest ? coerce(getMinimumUI5Version(manifest)) : undefined;
        if (minUI5Version && lt(minUI5Version, '1.117.0')) {
            const t = translate(i18nNamespaces.buildingBlock, 'richTextEditorBuildingBlock.');
            throw new Error(`${t('minUi5VersionRequirement', { minUI5Version: minUI5Version })}`);
        }
        getOrAddNamespace(xmlDocument, 'sap.fe.macros.richtexteditor', 'richtexteditor');
    }

    if (buildingBlockData.buildingBlockType === BuildingBlockType.TreeTable) {
        const minUI5Version = manifest ? coerce(getMinimumUI5Version(manifest)) : undefined;
        if (minUI5Version && lt(minUI5Version, MIN_UI5_VERSION_TREE_TABLE)) {
            const t = translate(i18nNamespaces.buildingBlock, 'treeTableBuildingBlock.');
            throw new Error(
                `${t('minUi5VersionRequirement', {
                    minUI5Version: minUI5Version,
                    minUi5VersionForTreeTable: MIN_UI5_VERSION_TREE_TABLE
                })}`
            );
        }
    }

    fs = updateViewFile(
        basePath,
        viewOrFragmentPath,
        updatedAggregationPath,
        xmlDocument,
        templateDocument,
        fs,
        config.replace
    );

    if (allowAutoAddDependencyLib && manifest && !validateDependenciesLibs(manifest, ['sap.fe.macros'])) {
        // "sap.fe.macros" is missing - enhance manifest.json for missing "sap.fe.macros"
        const manifestPath = await getManifestPath(basePath, fs);
        const manifestContent = await getManifestContent(fs);
        const content = fs.read(manifestPath);
        const tabInfo = detectTabSpacing(content);
        extendJSON(fs, {
            filepath: manifestPath,
            content: manifestContent,
            tabInfo: tabInfo
        });
    }

    return fs;
}

/**
 * Method returns default values for metadata path.
 *
 * @param {boolean} applyContextPath - whether to apply contextPath.
 * @param {boolean} usePlaceholders - apply placeholder values if value for attribute/property is not provided
 * @returns {MetadataPath} Default values for metadata path.
 */
function getDefaultMetaPath(applyContextPath: boolean, usePlaceholders?: boolean): MetadataPath {
    if (applyContextPath) {
        return {
            metaPath: usePlaceholders ? `/${PLACEHOLDERS.qualifier}` : '',
            contextPath: usePlaceholders ? PLACEHOLDERS.entitySet : ''
        };
    }
    return {
        metaPath: usePlaceholders ? `/${PLACEHOLDERS.entitySet}/${PLACEHOLDERS.qualifier}` : ''
    };
}

/**
 * Method converts object based metaPath to metadata path.
 *
 * @param {boolean} applyContextPath - whether to apply contextPath.
 * @param {BuildingBlockMetaPath} metaPath - object based metaPath.
 * @param {boolean} usePlaceholders - apply placeholder values if value for attribute/property is not provided
 * @param {boolean} targetProperty - Whether to construct metaPath using targetProperty.
 * @returns {MetadataPath} Resolved metadata path information.
 */
function getMetaPath(
    applyContextPath: boolean,
    metaPath?: BuildingBlockMetaPath,
    usePlaceholders?: boolean,
    targetProperty?: string
): MetadataPath {
    if (!metaPath) {
        return getDefaultMetaPath(applyContextPath, usePlaceholders);
    }
    const { bindingContextType = bindingContextAbsolute, alwaysAbsolutePath = true } = metaPath;
    let { entitySet, qualifier } = metaPath;
    entitySet = entitySet || (usePlaceholders ? PLACEHOLDERS.entitySet : '');
    const qualifierOrPlaceholder = qualifier || (usePlaceholders ? PLACEHOLDERS.qualifier : '');
    if (applyContextPath) {
        const qualifierParts: string[] = qualifierOrPlaceholder.split('/');
        qualifier = qualifierParts.pop() as string;
        return {
            metaPath: qualifier,
            contextPath: qualifierParts.length ? `/${entitySet}/${qualifierParts.join('/')}` : `/${entitySet}`
        };
    }

    if (targetProperty) {
        const isAbsolute = bindingContextType === bindingContextAbsolute;
        // Example usage:
        // Absolute: entitySet = "Travel", targetProperty = "Status" => "/Travel/Status"
        // Relative: entitySet = "_Agency", targetProperty = "AgencyType" => "_Agency/AgencyType"
        const prefix = isAbsolute ? '/' : '';
        return { metaPath: `${prefix}${entitySet}/${targetProperty}` };
    }

    return {
        metaPath:
            bindingContextType === bindingContextAbsolute || alwaysAbsolutePath
                ? `/${entitySet}/${qualifierOrPlaceholder}`
                : qualifierOrPlaceholder
    };
}

/**
 * Returns the content of the xml file document.
 *
 * @param {BuildingBlock} buildingBlockData - the building block data
 * @param {Document} viewDocument - the view xml file document
 * @param {Manifest} manifest - the manifest content
 * @param {Editor} fs - the memfs editor instance
 * @param {boolean} usePlaceholders - apply placeholder values if value for attribute/property is not provided
 * @param {Record<string, unknown>} templateConfig - additional template configuration
 * @returns {string} the template xml file content
 */
function getTemplateContent<T extends BuildingBlock>(
    buildingBlockData: T,
    viewDocument: XmldomDocument | undefined,
    manifest: Manifest | undefined,
    fs: Editor,
    usePlaceholders?: boolean,
    templateConfig?: TemplateConfig
): string {
    const templateFolderName = buildingBlockData.buildingBlockType;
    const templateFilePath = getTemplatePath(`/building-block/${templateFolderName}/View.xml`);
    if (typeof buildingBlockData.metaPath === 'object' || buildingBlockData.metaPath === undefined) {
        // Special handling for chart - while runtime does not support approach without contextPath
        // or for equal or below UI5 v1.96.0 contextPath is applied
        const minUI5Version = manifest ? coerce(getMinimumUI5Version(manifest)) : undefined;
        let targetProperty: string | undefined;
        if (
            (buildingBlockData.buildingBlockType === BuildingBlockType.RichTextEditor ||
                buildingBlockData.buildingBlockType === BuildingBlockType.CustomFormField) &&
            'targetProperty' in buildingBlockData &&
            typeof buildingBlockData.targetProperty === 'string'
        ) {
            targetProperty = buildingBlockData.targetProperty;
        }

        const applyContextPath =
            buildingBlockData.buildingBlockType === BuildingBlockType.Chart ||
            !!(minUI5Version && lt(minUI5Version, '1.97.0'));
        // Convert object based metapath to string
        const metadataPath = getMetaPath(applyContextPath, buildingBlockData.metaPath, usePlaceholders, targetProperty);
        buildingBlockData = { ...buildingBlockData, metaPath: metadataPath.metaPath };
        if (!buildingBlockData.contextPath && metadataPath.contextPath) {
            buildingBlockData.contextPath = metadataPath.contextPath;
        }
    }
    // Apply placeholders
    if (!buildingBlockData.id) {
        buildingBlockData.id = PLACEHOLDERS.id;
    }
    const configKey = getRelativeTemplateComponentPath(templateFilePath);
    const config = CONFIG[configKey as keyof typeof CONFIG];
    let context = {
        macrosNamespace: viewDocument ? getOrAddNamespace(viewDocument, 'sap.fe.macros', 'macros') : 'macros',
        data: buildingBlockData,
        config: templateConfig
    };
    if (config?.getData) {
        const additionalContext = config.getData(
            buildingBlockData.generateId,
            buildingBlockData as Partial<TemplateContext>
        );
        context = { ...context, ...additionalContext };
    }
    return render(fs.read(templateFilePath), context, {});
}

/**
 * Method returns the manifest content for the required dependency library.
 *
 * @param {Editor} fs - the memfs editor instance
 * @param {string} library - the dependency library
 * @returns {Promise<string>} Manifest content for the required dependency library.
 */
export async function getManifestContent(fs: Editor, library = 'sap.fe.macros'): Promise<string> {
    // "sap.fe.macros" is missing - enhance manifest.json for missing "sap.fe.macros"
    const templatePath = getTemplatePath('/building-block/common/manifest.json');
    return render(fs.read(templatePath), { libraries: { [library]: {} } });
}

/**
 * Returns the template xml file document.
 *
 * @param {BuildingBlock} buildingBlockData - the building block data
 * @param {Document} viewDocument - the view xml file document
 * @param {Editor} fs - the memfs editor instance
 * @param  {Manifest} manifest - the manifest content
 * @param {Record<string, unknown>} templateConfig - additional template configuration
 * @returns {Document} the template xml file document
 */
function getTemplateDocument<T extends BuildingBlock>(
    buildingBlockData: T,
    viewDocument: XmldomDocument | undefined,
    fs: Editor,
    manifest: Manifest | undefined,
    templateConfig: TemplateConfig
): XmldomDocument {
    const templateContent = getTemplateContent(
        buildingBlockData,
        viewDocument,
        manifest,
        fs,
        undefined,
        templateConfig
    );

    // Parse the rendered template content
    let templateDocument: XmldomDocument;
    try {
        templateDocument = new DOMParser(getDOMParserOptions(TEMPLATE_NAMESPACES)).parseFromString(
            templateContent,
            'text/xml'
        );
    } catch (error) {
        throw new Error(`Unable to parse template file with building block data. Details: ${getErrorMessage(error)}`);
    }

    return templateDocument;
}

/**
 * Updates the view file by inserting the template as a child of the element specified in the aggregated xpath.
 *
 * @param {string} basePath - the base path
 * @param {string} viewPath - the path of the xml view relative to the base path
 * @param {string} aggregationPath - the aggregation xpath
 * @param {Document} viewDocument - the view xml document
 * @param {Document} templateDocument - the template xml document
 * @param {Editor} [fs] - the memfs editor instance
 * @param {boolean} [replace] - If true, replaces the target element with the template xml document;
 * if false, appends the source node.
 * @returns {Editor} the updated memfs editor instance
 */
function updateViewFile(
    basePath: string,
    viewPath: string,
    aggregationPath: string,
    viewDocument: XmldomDocument,
    templateDocument: XmldomDocument,
    fs: Editor,
    replace: boolean = false
): Editor {
    const root = viewDocument.documentElement ?? viewDocument.firstChild;
    if (!root) {
        throw new Error(`Unable to read namespace map from view ${viewPath}.`);
    }
    const nsMap: Record<string, string> = (root as XmldomElement & { _nsMap?: Record<string, string> })?._nsMap ?? {};
    const xpathSelect = xpath.useNamespaces(nsMap);

    // XPath 1.0 does not support default namespaces: unprefixed names match only no-namespace
    // elements. Rewrite each unprefixed step to a *[local-name()='X'] predicate.
    const resolvedPath = resolveAggregationPath(aggregationPath);

    // Find target aggregated element and append template as child
    const targetNodes = xpathSelect(resolvedPath, viewDocument as unknown as Node);
    if (targetNodes && Array.isArray(targetNodes) && targetNodes.length > 0) {
        const targetNode = targetNodes[0] as unknown as XmldomNode;
        const docElement = templateDocument.documentElement;
        if (!docElement) {
            throw new Error(`Template document has no root element.`);
        }
        const sourceNode = viewDocument.importNode(docElement, true);
        if (replace) {
            targetNode.parentNode?.replaceChild(sourceNode, targetNode);
        } else {
            targetNode.appendChild(sourceNode);
        }
        // Serialize and format new view xml document
        const newXmlContent = new XMLSerializer().serializeToString(viewDocument);
        fs.write(join(basePath, viewPath), format(newXmlContent));
    } else {
        throw new Error(`Aggregation control not found ${aggregationPath}.`);
    }
    return fs;
}

/**
 * Gets the properties for the file if the relative path is defined.
 *
 * @param {string} basePath - The base path
 * @param {string} relativePath - The relative path to the file in the config
 * @returns {FilePathProps} An object with file properties
 */
function getFilePathProps(basePath: string, relativePath?: string): FilePathProps {
    if (relativePath) {
        return {
            fileName: parse(relativePath).base,
            relativePath,
            fullPath: join(basePath, relativePath)
        };
    }
    return {};
}

/**
 * Gets the serialized content of the updated view file.
 *
 * @param {string} basePath - The base path
 * @param {BuildingBlockConfig} config - The building block configuration
 * @param {Editor} [fs] - The memfs editor instance
 * @returns {{ [questionName: string]: CodeSnippet }} An object with serialized code snippet content and file props
 */
export async function getSerializedFileContent<T extends BuildingBlock>(
    basePath: string,
    config: BuildingBlockConfig<T>,
    fs?: Editor
): Promise<{ [questionName: string]: CodeSnippet }> {
    const snippets: { [questionName: string]: CodeSnippet } = {};
    const { buildingBlockData, viewOrFragmentPath, allowAutoAddDependencyLib = true } = config;
    if (!buildingBlockData?.buildingBlockType) {
        return {};
    }
    // Validate the base and view paths
    fs = fs ?? create(createStorage());
    // Read the view xml and template files and get content of the view xml file
    const xmlDocument = viewOrFragmentPath ? getUI5XmlDocument(basePath, viewOrFragmentPath, fs) : undefined;
    const { content: manifest, path: manifestPath } = await getManifest(basePath, fs, false);
    const fnGenerateId = buildingBlockData.generateId ?? (await createIdGenerator({ basePath, fsEditor: fs }));
    const stickySubheaderId = isFullPageTemplate(buildingBlockData) ? fnGenerateId('stickySubheaderBar') : undefined;
    const content = getTemplateContent(
        { ...buildingBlockData, stickySubheaderId, generateId: fnGenerateId },
        xmlDocument,
        manifest,
        fs,
        true
    );

    // For full Page templates, augment the snippet with all PAGE_AGGREGATIONS
    let viewOrFragmentContent = content;
    const pageAggNames = getPageAggregationNames(buildingBlockData);
    if (pageAggNames) {
        if (isFullPageTemplate(buildingBlockData)) {
            validateFullPageTemplateVersion(manifest);
        }
        // Use the real view document for namespace resolution if available, otherwise create a minimal fallback
        const nsDoc =
            xmlDocument ??
            new DOMParser().parseFromString(
                '<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns:macros="sap.fe.macros" xmlns="sap.m"/>',
                'text/xml'
            );
        // Parse content directly so documentElement IS the <macros:Page> element,
        // matching what appendPageAggregations expects as templateDocument.documentElement.
        const snippetMacrosNS = getOrAddNamespace(nsDoc, 'sap.fe.macros', 'macros') || 'macros';
        const snippetContent = `${content}`.replace(
            new RegExp(`^<(${snippetMacrosNS}:Page)`),
            `<$1 xmlns:${snippetMacrosNS}="sap.fe.macros"`
        );
        const snippetDoc = new DOMParser(
            getDOMParserOptions(TEMPLATE_NAMESPACES, (level, message) => {
                if (level !== 'warning') {
                    throw new Error(`Unable to parse Page building block snippet. Details: [${level}] - ${message}`);
                }
            })
        ).parseFromString(snippetContent, 'text/xml');
        appendPageAggregations(
            fs,
            nsDoc,
            snippetDoc,
            fnGenerateId,
            pageAggNames,
            isFullPageTemplate(buildingBlockData),
            stickySubheaderId
        );
        const resultNode = snippetDoc.documentElement;
        viewOrFragmentContent = resultNode ? format(new XMLSerializer().serializeToString(resultNode)) : content;
    }
    const filePathProps = getFilePathProps(basePath, viewOrFragmentPath);
    // Snippet for fragment xml
    snippets['viewOrFragmentPath'] = {
        content: viewOrFragmentContent,
        language: CodeSnippetLanguage.XML,
        filePathProps
    };
    // Snippet for manifest.json
    if (allowAutoAddDependencyLib) {
        const manifestContent = await getManifestContent(fs);
        snippets['manifest'] = {
            content: manifestContent,
            language: CodeSnippetLanguage.JSON,
            filePathProps: {
                fileName: parse(manifestPath).base,
                relativePath: relative(basePath, manifestPath),
                fullPath: manifestPath
            }
        };
    }

    return snippets;
}
