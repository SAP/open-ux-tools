import { ToolsLogger, type Logger } from '@sap-ux/logger';
import type {
    App,
    DefaultFlpPath,
    DefaultIntent,
    FlpConfig,
    Intent,
    CompleteTestConfig,
    MiddlewareConfig,
    RtaConfig,
    TestConfig,
    Ui5Version,
    CardGeneratorConfig
} from '../types/index.js';
import { render } from 'ejs';
import { dirname, resolve, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    createProjectAccess,
    getWebappPath,
    getWebappTestPath,
    readUi5Yaml,
    getMinimumUI5Version,
    getProjectType,
    type Manifest,
    type UI5FlexLayer,
    FileName
} from '@sap-ux/project-access';
import { extractDoubleCurlyBracketsKey } from '@sap-ux/i18n';
import { readFileSync } from 'node:fs';
import { mergeTestConfigDefaults } from './test.js';
import { getTestResourcesPathPrefix, adjustPathForSandbox, getResourcesPathPrefix } from './utils/project.js';
import { type Editor, create } from 'mem-fs-editor';
import { create as createStorage } from 'mem-fs';
import type { MergedAppDescriptor } from '@sap-ux/axios-extension';
// eslint-disable-next-line sonarjs/no-implicit-dependencies
import type { MiddlewareUtils } from '@ui5/server';

const __dirname = dirname(fileURLToPath(import.meta.url));

export interface CustomConnector {
    applyConnector: string;
    writeConnector: string;
    custom: boolean;
}

export interface SandboxAppConfig {
    tiles: { semanticObject: string; action: string; rootPath: string }[];
    rootIntent?: string;
    beforeFlpStart: string;
    afterFlpStart: string;
    restricted: {
        flexibilityServices: (CustomConnector | FlexConnector)[];
    };
}

export interface FlexConnector {
    connector: string;
    layers: string[];
    url?: string;
}

type TestTemplateConfig = {
    id: string;
    framework: TestConfig['framework'];
    appBasePath: string;
    rootBasePath: string;
    initPath: string;
    theme: string;
    testNamespace?: string;
    testResourcesPath?: string;
};

export type TestsuiteTemplateConfig = Pick<TestTemplateConfig, 'appBasePath' | 'rootBasePath' | 'initPath'>;

export type PreviewUrls = {
    path: string;
    type: 'preview' | 'editor' | 'test';
};

/**
 * Internal structure used to fill the sandbox.html template
 */
export interface TemplateConfig {
    /**
     * Base path to the app root. The value differs by project type:
     * - UI5 project type 'application': relative path (e.g. '..'), computed from the HTML page nesting depth
     * - UI5 project type 'component': absolute path (e.g. '/resources/the/app/id'), from `getResourcesPathPrefix()`
     * Used as the resourceroots value for the app namespace in `data-sap-ui-resourceroots` and as the `target`
     * when registering the app via `addApp()`. Unifying to absolute paths for both types is theoretically possible
     * (application type could use '/') but is out of scope — `remapResourcesForPath()` would need rethinking
     * and it could affect existing application type behavior.
     */
    appBasePath: string;
    /**
     * Base path to the server root. Path is relative depending on the nesting level of the HTML file when the project is served.
     * Example:
     * - http://localhost:8080/test/flp.html -> '..'
     * - http://localhost:8080/test-resources/my/app/id/flp.html -> '../../../../..'
     */
    rootBasePath: string;
    /**
     * Base URL provided by `ui5-patched-router` (e.g. from `cds-plugin-ui5`).
     * Rendered into `data-open-ux-preview-base-url` in the FLP templates so the preview client can construct correct URLs.
     * This is a per-request value derived from the incoming request — initialized to `''` and must be
     * computed locally in each request handler rather than stored on the shared template config.
     */
    baseUrl: string;
    apps: Record<
        string,
        {
            title: string;
            description: string;
            additionalInformation: string;
            applicationType: 'URL';
            url: string;
            applicationDependencies?: MergedAppDescriptor;
        }
    >;
    ui5: {
        /**
         * Comma-separated list of UI5 libraries to preload.
         *
         * @remarks Not rendered in sandbox2.ejs — the Sandbox 2.0 bootstrap manages its own library loading.
         */
        libs: string;
        theme: string;
        /**
         * Flexibility service connector configuration.
         *
         * @remarks Rendered in sandbox.ejs as `data-sap-ui-flexibilityServices` for sandbox 1.
         *          Not used by sandbox 2 — `generateSandboxAppConfig` calls `getFlexSettings()` independently
         *          to populate `restricted.flexibilityServices` in the fioriSandboxAppConfig.json endpoint.
         */
        flex: (CustomConnector | FlexConnector)[];
        bootstrapOptions: string;
        resources: Record<string, string>;
        /**
         * Major version of the UI5 framework being used.
         *
         * @remarks Mutated per request in flpGetHandler based on the resolved UI5 version.
         *          Used by sandbox2.ejs to conditionally include SandboxBootTask.js (major 1) or
         *          data-sap-ui-boot-manifest (major 2).
         */
        versionMajor: number;
    };
    init?: string;
    flexSettings?: {
        [key: string]: unknown;
        layer: UI5FlexLayer;
        developerMode: boolean;
        pluginScript?: string;
    };
    features?: { feature: string; isEnabled: boolean }[];
    locateReuseLibsScript?: boolean;
    enhancedHomePage?: boolean;
    enableCardGenerator?: boolean;
    /** Disables UI2 personalization writes to the ABAP backend during ADP preview (ushell uses wrong adapter in sandbox 1). */
    disableAppVariantStorage?: boolean;
}

/**
 * Static settings
 */
export const PREVIEW_URL = {
    client: {
        path: '/preview/client',
        getUrl: (basePath: string) => posix.join(basePath, 'preview', 'client'),
        local: join(__dirname, '../../dist/client'),
        ns: 'open.ux.preview.client'
    },
    api: '/preview/api'
} as const;

export const CARD_GENERATOR_DEFAULT = {
    previewGeneratorSandbox: '/test/flpCardGeneratorSandbox.html',
    cardsStore: '/cards/store',
    i18nStore: '/editor/i18n'
} as const;

/**
 * Default theme
 */
export const DEFAULT_THEME = 'sap_horizon';

/**
 * Default path for mounting the local FLP.
 */
export const DEFAULT_PATH: DefaultFlpPath = '/test/flp.html';

/**
 * Default intent
 */
export const DEFAULT_INTENT = {
    object: 'app',
    action: 'preview'
} as Readonly<DefaultIntent>;

/**
 * SAPUI5 delivered namespaces from https://ui5.sap.com/#/api/sap
 */
const UI5_LIBS = [
    'sap.apf',
    'sap.base',
    'sap.chart',
    'sap.collaboration',
    'sap.f',
    'sap.fe',
    'sap.fileviewer',
    'sap.gantt',
    'sap.landvisz',
    'sap.m',
    'sap.ndc',
    'sap.ovp',
    'sap.rules',
    'sap.suite',
    'sap.tnt',
    'sap.ui',
    'sap.uiext',
    'sap.ushell',
    'sap.uxap',
    'sap.viz',
    'sap.webanalytics',
    'sap.zen'
] as const;

/**
 * Type guard for FlexConnector.
 *
 * @param connector - the connector to check
 * @returns true if the connector is a FlexConnector, false otherwise
 */
export function isFlexConnector(connector: FlexConnector | CustomConnector): connector is FlexConnector {
    return 'connector' in connector;
}

/**
 * Gets the UI5 libs dependencies from manifest.json.
 *
 * @param manifest application manifest
 * @returns UI5 libs that should preloaded
 */
function getUI5Libs(manifest: Partial<Manifest>): string {
    const libs = manifest['sap.ui5']?.dependencies?.libs ?? {};
    // add libs that should always be preloaded
    libs['sap.m'] = {};
    libs['sap.ui.core'] = {};
    libs['sap.ushell'] = {};

    return Object.keys(libs)
        .filter((key) => {
            return UI5_LIBS.some((substring) => {
                return key === substring || key.startsWith(substring + '.');
            });
        })
        .join(',');
}

/**
 * Default configuration for the FLP.
 *
 * @param config partial configuration
 * @param utils middleware utils
 * @returns a full configuration with default values
 */
export function getFlpConfigWithDefaults(config: Partial<FlpConfig> = {}, utils?: MiddlewareUtils): FlpConfig {
    const sandboxPathPrefix = getTestResourcesPathPrefix(utils);
    const defaultPath = adjustPathForSandbox(DEFAULT_PATH, sandboxPathPrefix);

    return {
        path: posix.join(sandboxPathPrefix ?? '/', config.path ?? defaultPath),
        intent: config.intent ?? DEFAULT_INTENT,
        apps: config.apps ?? [],
        libs: config.libs,
        theme: config.theme,
        init: config.init,
        enhancedHomePage: config.enhancedHomePage === true,
        useNewSandbox: config.useNewSandbox === true,
        navigateToApp: config.navigateToApp === true
    } satisfies FlpConfig;
}

/**
 * Adjust RTA editor paths for component projects.
 *
 * @param rta RTA configuration
 * @param utils middleware utils
 * @returns RTA configuration with adjusted paths
 */
export function adjustRtaConfigPaths(rta: RtaConfig | undefined, utils?: MiddlewareUtils): RtaConfig | undefined {
    if (!rta) {
        return undefined;
    }
    return structuredClone({
        ...rta,
        endpoints: rta.endpoints.map((endpoint) => {
            return {
                ...endpoint,
                path: posix.join(getTestResourcesPathPrefix(utils) ?? '/', endpoint.path)
            };
        })
    });
}

/**
 * Adjust card generator path for component projects and set default if needed.
 *
 * @param cardGenerator card generator configuration
 * @param utils middleware utils
 * @returns card generator configuration with adjusted path
 */
export function adjustCardGeneratorPath(
    cardGenerator: CardGeneratorConfig | undefined,
    utils?: MiddlewareUtils
): { path: string } | undefined {
    if (!cardGenerator) {
        return undefined;
    }
    const sandboxPathPrefix = getTestResourcesPathPrefix(utils);
    const basePath = cardGenerator.path ?? CARD_GENERATOR_DEFAULT.previewGeneratorSandbox;

    return {
        path: sandboxPathPrefix
            ? posix.join(sandboxPathPrefix, adjustPathForSandbox(basePath, sandboxPathPrefix))
            : posix.join('/', basePath)
    };
}

/**
 * The developer mode is only supported for adaptation projects, therefore, notify the user if it is wrongly configured and then disable it.
 *
 * @param config configurations from the ui5.yaml
 * @param logger logger instance
 */
export function sanitizeConfig(config: MiddlewareConfig, logger: ToolsLogger = new ToolsLogger()): void {
    //prettier-ignore
    if (config.rta) { //NOSONAR
        config.editors ??= {};
        config.editors.rta = sanitizeRtaConfig(config.rta, logger); //NOSONAR
        delete config.rta; //NOSONAR
    }
    if (config.editors?.rta && config.adp === undefined) {
        const scenario = config.editors.rta.options?.scenario;
        const developerModeSupported = scenario === 'FE_FROM_SCRATCH' || scenario === 'ADAPTATION_PROJECT';
        config.editors.rta.endpoints = config.editors.rta.endpoints.map((editor) => {
            if (editor.developerMode && !developerModeSupported) {
                logger.error('developerMode is ONLY supported for SAP UI5 adaptation projects.');
                logger.warn(`developerMode for ${editor.path} disabled`);
                editor.developerMode = false;
            }
            return editor;
        });
    }
}

/**
 * Sanitize the deprecated RTA configuration.
 *
 * @param deprecatedRtaConfig deprecated RTA configuration
 * @param logger logger instance
 * @returns sanitized RTA configuration
 */
//prettier-ignore
export function sanitizeRtaConfig(deprecatedRtaConfig: MiddlewareConfig['rta'], logger?: Logger): RtaConfig | undefined { //NOSONAR
    let rtaConfig: RtaConfig | undefined;
    if (deprecatedRtaConfig) {
        const { editors, ...rta } = deprecatedRtaConfig;
        rtaConfig = { ...rta, endpoints: [...editors] };
        logger?.warn(`The configuration option 'rta' is deprecated. Please use 'editors.rta' instead.`);
    }
    return rtaConfig;
}

/**
 * Retrieves the configuration settings for UI5 flexibility services.
 *
 * @param isAdp whether this is an adaptation project - LocalStorageConnector is omitted for ADP
 * @param isCap whether this is a CAP project - LrepConnector is omitted for CAP
 * @param logger optional logger instance
 * @returns An array of flexibility service configurations, each specifying a connector
 *          and its options, such as the layers it applies to and its service URL, if applicable.
 */
function getFlexSettings(isAdp = false, isCap = false, logger?: Logger): TemplateConfig['ui5']['flex'] {
    const localConnectorPath = 'open/ux/preview/client/flp/WorkspaceConnector';

    if (isCap) {
        logger?.debug(`The ABAP connector is not being used because this is a CAP project.`);
    } else {
        logger?.debug(`The ABAP connector is being used.`);
    }

    const connectors: TemplateConfig['ui5']['flex'] = [
        ...(!isCap ? [{ connector: 'LrepConnector', layers: [] as string[], url: '/sap/bc/lrep' }] : []),
        {
            applyConnector: localConnectorPath,
            writeConnector: localConnectorPath,
            custom: true
        }
    ];
    if (isAdp) {
        logger?.debug(`The local storage connector is not being used because this is an ADP project.`);
    } else {
        logger?.debug(`The local storage connector is being used.`);
        connectors.push({ connector: 'LocalStorageConnector', layers: ['CUSTOMER', 'USER'] });
    }
    return connectors;
}

/**
 * Add an application to the local FLP preview.
 *
 * @param templateConfig configuration for the preview
 * @param manifest manifest of the additional target app
 * @param app configuration for the preview
 * @param logger logger instance
 */
export async function addApp(
    templateConfig: TemplateConfig,
    manifest: Partial<Manifest>,
    app: App,
    logger: Logger
): Promise<void> {
    const id = manifest['sap.app']?.id ?? '';

    if (manifest['sap.app']?.type === 'component') {
        logger.debug(`No application added for id '${id}' because its type is 'component'`);
        templateConfig.apps = templateConfig.apps ?? {};
        return;
    }

    const appName = getAppName(manifest, app.intent);
    templateConfig.ui5.resources[id] = app.target;
    templateConfig.apps[appName] = {
        title:
            (await getI18nTextFromProperty(app.local, manifest['sap.app']?.title, manifest['sap.app']?.id, logger)) ??
            id,
        description:
            (await getI18nTextFromProperty(
                app.local,
                manifest['sap.app']?.description,
                manifest['sap.app']?.id,
                logger
            )) ?? '',
        additionalInformation: `SAPUI5.Component=${app.componentId ?? id}`,
        applicationType: 'URL',
        url: app.target
    };
}

/**
 * Get the application name based on the manifest and app configuration.
 *
 * @param manifest - The application manifest.
 * @param intent - The app configuration.
 * @returns The application name.
 */
export function getAppName(manifest: Partial<Manifest>, intent?: Intent): string {
    const id = manifest['sap.app']?.id ?? '';

    intent ??= {
        object: id.replace(/\./g, ''),
        action: 'preview'
    };

    return `${intent?.object}-${intent?.action}`;
}

/**
 * Get the i18n text of the given property.
 *
 * @param projectRoot absolute path to the project root
 * @param propertyValue value of the property
 * @param appId application id
 * @param logger logger instance
 * @returns i18n text of the property
 */
async function getI18nTextFromProperty(
    projectRoot: string | undefined,
    propertyValue: string | undefined,
    appId: string | undefined,
    logger: Logger
): Promise<string | undefined> {
    const propertyI18nKey = extractDoubleCurlyBracketsKey(propertyValue ?? '');
    if (!projectRoot || !propertyI18nKey) {
        return propertyValue;
    }
    const absolutePath = resolve(process.cwd(), projectRoot);
    try {
        const projectAccess = await createProjectAccess(absolutePath);
        const appPath = await projectAccess.getApplicationIdByManifestAppId(appId ?? '');
        const applicationAccess = projectAccess.getApplication(appPath ?? '');
        const bundle = (await applicationAccess.getI18nBundles())['sap.app'];
        return bundle[propertyI18nKey]?.[0]?.value?.value ?? propertyI18nKey;
    } catch (e) {
        logger.warn('Failed to load i18n properties bundle');
    }
    return propertyI18nKey;
}

/**
 * Remaps all relative resource-root URLs in a TemplateConfig so they are correct
 * relative to a different HTML page path (e.g. an editor path vs the FLP path).
 *
 * Only the entries that are derived from `basePath` are updated:
 * - the preview-client namespace (`open.ux.preview.client`)
 * - the primary application namespace (keyed by `appId`)
 *
 * Additional applications configured via `flpConfig.apps` use absolute `target`
 * values and therefore do not need remapping.
 *
 * @param config - cloned TemplateConfig already built for the FLP path
 * @param newPagePath - the path of the HTML page that will serve the resources (e.g. `editor.path`)
 * @param appId - the `sap.app.id` used as resource-root key for the primary application
 * @param utils - middleware utils to determine project type (application vs component)
 */
export function remapResourcesForPath(
    config: TemplateConfig,
    newPagePath: string,
    appId: string,
    utils?: MiddlewareUtils
): void {
    const normalizedPagePath = posix.isAbsolute(newPagePath) ? newPagePath : posix.join('/', newPagePath);
    const resourcesPrefix = getResourcesPathPrefix(utils);
    const base = resourcesPrefix ?? '/';
    const newBasePath = posix.relative(posix.dirname(normalizedPagePath), base) || '.';

    // Update the well-known client namespace to be relative to the new page path
    config.ui5.resources[PREVIEW_URL.client.ns] = PREVIEW_URL.client.getUrl(newBasePath);

    // Update the primary app's resource root (was set to appBasePath for the main app)
    if (appId && appId in config.ui5.resources) {
        config.ui5.resources[appId] = newBasePath;
    }

    // Keep appBasePath in sync for any other template usage
    config.appBasePath = newBasePath;
}

/**
 * Creates the configuration object for the sandbox.html template.
 *
 * @param config FLP configuration
 * @param manifest application manifest
 * @param resources additional resources
 * @param isAdp whether this is an adaptation project
 * @param isCap whether this is a CAP project
 * @param utils optional middleware utils
 * @param logger optional logger instance
 * @returns configuration object for the sandbox.html template
 */
export function createFlpTemplateConfig(
    config: FlpConfig,
    manifest: Partial<Manifest>,
    resources: Record<string, string> = {},
    isAdp = false,
    isCap = false,
    utils?: MiddlewareUtils,
    logger?: Logger
): TemplateConfig {
    const flex = getFlexSettings(isAdp, isCap, logger);
    const supportedThemes: string[] = (manifest['sap.ui5']?.supportedThemes as []) ?? [DEFAULT_THEME];
    const ui5Theme = config.theme ?? (supportedThemes.includes(DEFAULT_THEME) ? DEFAULT_THEME : supportedThemes[0]);
    const namespace = utils?.getProject?.()?.getNamespace?.() ?? manifest['sap.app']?.id?.replaceAll('.', '/');
    const rootBasePath = posix.relative(posix.dirname(config.path), '/') || '.';
    const appBasePath = getResourcesPathPrefix(utils) ?? rootBasePath;
    // init must be converted to a UI5 module ID here because this is the first point where both
    // the raw user value (config.init, relative to app root) and the manifest app id are available.
    // getFlpConfigWithDefaults runs in the constructor before the manifest is loaded.
    let initPath: string | undefined;
    if (config.init && namespace) {
        initPath = posix.join(namespace, config.init);
    } else if (config.init) {
        logger?.warn(
            `The 'init' option requires a namespace (sap.app.id in manifest.json). The init module '${config.init}' will not be loaded.`
        );
    }
    return {
        appBasePath: appBasePath,
        rootBasePath: rootBasePath,
        baseUrl: '',
        apps: {},
        init: initPath,
        ui5: {
            libs: getUI5Libs(manifest),
            theme: ui5Theme,
            flex,
            resources: {
                ...resources,
                [PREVIEW_URL.client.ns]: PREVIEW_URL.client.getUrl(getResourcesPathPrefix(utils) ?? appBasePath)
            },
            bootstrapOptions: '',
            versionMajor: 1
        },
        locateReuseLibsScript: config.libs,
        enhancedHomePage: config.enhancedHomePage,
        enableCardGenerator: false
    } satisfies TemplateConfig;
}

/**
 * Creates the configuration object for the test template.
 *
 * @param config test configuration
 * @param id application id
 * @param theme theme to be used
 * @param utils middleware utils
 * @param namespace application namespace (required for component type projects)
 * @returns configuration object for the test template
 */
export function createTestTemplateConfig(
    config: CompleteTestConfig,
    id: string,
    theme: string,
    utils?: MiddlewareUtils,
    namespace?: string
): TestTemplateConfig {
    const rootBasePath = posix.relative(posix.dirname(config.path), '/') || '.';
    const testResourcesPath = getTestResourcesPathPrefix(utils);
    return {
        id,
        framework: config.framework,
        rootBasePath,
        appBasePath: getResourcesPathPrefix(utils) ?? rootBasePath,
        initPath: posix.relative(posix.dirname(config.path), config.init),
        theme,
        testNamespace: testResourcesPath && namespace ? posix.join(namespace, 'test') : undefined,
        testResourcesPath: testResourcesPath && namespace ? testResourcesPath : undefined
    } satisfies TestTemplateConfig;
}

/**
 * Generates the fioriSandboxAppConfig.json content for Sandbox 2.0.
 *
 * @param templateConfig the current template configuration containing apps
 * @param flpConfig the FLP configuration containing the intent
 * @param isAdp whether this is an adaptation project - LocalStorageConnector is omitted for ADP
 * @param isCap whether this is a CAP project
 * @param logger optional logger instance
 * @returns the sandbox app config object
 */
export function generateSandboxAppConfig(
    templateConfig: TemplateConfig,
    flpConfig: FlpConfig,
    isAdp = false,
    isCap = false,
    logger?: Logger
): SandboxAppConfig {
    // Build a url→intent map: primary app + additional apps with explicit intent
    const intentByUrl = new Map<string, Intent>();
    intentByUrl.set(
        templateConfig.apps[`${flpConfig.intent.object}-${flpConfig.intent.action}`]?.url ?? '',
        flpConfig.intent
    );
    for (const app of flpConfig.apps) {
        if (app.intent) {
            intentByUrl.set(app.target, app.intent);
        }
    }

    const tiles = Object.entries(templateConfig.apps).map(([appName, app]) => {
        const rootPath = app.url.endsWith('/') ? app.url : `${app.url}/`;
        const knownIntent = intentByUrl.get(app.url);
        if (knownIntent) {
            return { semanticObject: knownIntent.object, action: knownIntent.action, rootPath };
        }
        // Fallback for additional apps without explicit intent: appName is built by getAppName() as
        // "<semanticObject>-<action>" where the fallback action is hardcoded to 'preview' (no dashes).
        // lastIndexOf('-') is therefore safe — the last dash is always the object/action separator.
        // If the fallback action ever contained a dash (e.g. 'my-preview'), this split would be wrong.
        const dashIndex = appName.lastIndexOf('-');
        const semanticObject = dashIndex === -1 ? appName : appName.substring(0, dashIndex);
        const action = dashIndex === -1 ? '' : appName.substring(dashIndex + 1);
        return { semanticObject, action, rootPath };
    });
    return {
        tiles,
        ...(flpConfig.navigateToApp && {
            rootIntent: `${flpConfig.intent.object}-${flpConfig.intent.action}`
        }),
        beforeFlpStart: 'module:open/ux/preview/client/flp/sandbox2BeforeInit',
        afterFlpStart: 'module:open/ux/preview/client/flp/sandbox2AfterInit',
        restricted: {
            flexibilityServices: getFlexSettings(isAdp, isCap, logger)
        }
    };
}

/**
 * Returns the preview paths.
 *
 * @param config configuration from the ui5.yaml
 * @param logger logger instance
 * @param utils middleware utils
 * @returns an array of preview paths
 */
export function getPreviewPaths(
    config: MiddlewareConfig,
    logger?: ToolsLogger,
    utils?: MiddlewareUtils
): PreviewUrls[] {
    const urls: PreviewUrls[] = [];
    // remove incorrect configurations
    sanitizeConfig(config, logger);
    // add flp preview url
    const flpConfig = getFlpConfigWithDefaults(config.flp, utils);
    urls.push({ path: `${flpConfig.path}#${flpConfig.intent.object}-${flpConfig.intent.action}`, type: 'preview' });
    // add editor urls
    if (config.editors) {
        const rta = adjustRtaConfigPaths(config.editors.rta, utils);
        rta?.endpoints.forEach((endpoint) => {
            urls.push({ path: endpoint.path.startsWith('/') ? endpoint.path : `/${endpoint.path}`, type: 'editor' });
        });
        const cardGenerator = adjustCardGeneratorPath(config.editors.cardGenerator, utils);
        if (cardGenerator?.path) {
            urls.push({
                path: cardGenerator.path.startsWith('/') ? cardGenerator.path : `/${cardGenerator.path}`,
                type: 'editor'
            });
        }
    }
    // add test urls if configured
    if (config.test) {
        config.test.forEach((test) => {
            const testConfig = mergeTestConfigDefaults(test, utils);
            urls.push({ path: testConfig.path, type: 'test' });
        });
    }
    return urls;
}

const TEMPLATE_PATH = join(__dirname, '../../templates');

/**
 * Generate test runners.
 *
 * @param configs array of test configurations
 * @param manifest application manifest
 * @param fs mem fs editor instance
 * @param webappTestPath webapp test path
 * @param flpTemplConfig FLP configuration
 * @param isComponentType indicator for UI5 type component
 * @param logger logger instance
 */
function generateTestRunners(
    configs: TestConfig[] | undefined,
    manifest: Manifest,
    fs: Editor,
    webappTestPath: string,
    flpTemplConfig: TemplateConfig,
    isComponentType: boolean,
    logger?: ToolsLogger
): void {
    if (!configs?.length) {
        return;
    }
    // Strip trailing 'test' or '/test' from webappTestPath to avoid duplication
    // since testConfig.path typically starts with '/test/'
    const basePath = webappTestPath.replace(/[/\\]test$/, '');
    // mergeTestConfigDefaults is called without MiddlewareUtils because generatePreviewFiles is a
    // design-time function with no access to the runtime middleware context. Default paths are
    // therefore computed for project type 'application'. For project type 'component', the generated
    // test runner paths will need to be adjusted manually after generation.
    if (isComponentType) {
        logger?.warn(
            `Test runner generation uses default paths for project type 'application'. For project type 'component', adjust the generated file paths manually.`
        );
    }

    for (const test of configs) {
        const testConfig = mergeTestConfigDefaults(test);
        if (['QUnit', 'OPA5'].includes(test.framework)) {
            const testTemplate = readFileSync(join(TEMPLATE_PATH, 'test/qunit.ejs'), 'utf-8');
            const testTemplateConfig = createTestTemplateConfig(
                testConfig,
                manifest['sap.app'].id,
                flpTemplConfig.ui5.theme
            );
            fs.write(join(basePath, testConfig.path), render(testTemplate, testTemplateConfig));
        } else if (test.framework === 'Testsuite') {
            const testTemplate = readFileSync(join(TEMPLATE_PATH, 'test/testsuite.qunit.ejs'), 'utf-8');
            const testTemplateConfig = createTestTemplateConfig(
                testConfig,
                manifest['sap.app'].id,
                flpTemplConfig.ui5.theme
            );
            fs.write(join(basePath, testConfig.path), render(testTemplate, testTemplateConfig));
        }
    }
}

/**
 * Generates the sandbox 2 HTML file and the companion fioriSandboxAppConfig.json.
 * Also sets versionMajor on the template config based on the manifest minUI5Version.
 *
 * @param flpPath - absolute path of the FLP HTML file to write
 * @param flpTemplConfig - the template configuration (mutated: versionMajor is set)
 * @param flpConfig - the resolved FLP configuration
 * @param manifest - the app manifest (must contain a valid minUI5Version)
 * @param isAdp - whether this is an adaptation project
 * @param isCap - whether this is a CAP project
 * @param logger - optional logger instance
 * @param fs - file system editor
 */
function generateSandbox2Files(
    flpPath: string,
    flpTemplConfig: TemplateConfig,
    flpConfig: FlpConfig,
    manifest: Manifest,
    isAdp: boolean,
    isCap: boolean,
    logger: Logger | undefined,
    fs: Editor
): void {
    const [major] = getMinimumUI5Version(manifest)!.split('.').map(Number);
    flpTemplConfig.ui5.versionMajor = major;
    fs.write(
        join(dirname(flpPath), 'fioriSandboxAppConfig.json'),
        JSON.stringify(generateSandboxAppConfig(flpTemplConfig, flpConfig, isAdp, isCap, logger), null, 4)
    );
    fs.write(flpPath, render(readFileSync(join(TEMPLATE_PATH, 'flp/sandbox2.ejs'), 'utf-8'), flpTemplConfig));
}

/**
 * Returns true if sandbox 2 should be used for static file generation.
 * Requires: useNewSandbox opted in, no legacy fioriSandboxConfig.json, enhancedHomePage not set, and manifest minUI5Version >= 1.150.
 *
 * @param manifest - the app manifest, if available
 * @param flpConfig - the resolved FLP configuration
 * @param basePath - path to the application root
 * @param fs - file system editor
 * @returns true if sandbox 2 files should be generated
 */
function shouldUseSandbox2(
    manifest: Manifest | undefined,
    flpConfig: FlpConfig,
    basePath: string,
    fs: Editor
): boolean {
    if (flpConfig.useNewSandbox !== true || flpConfig.enhancedHomePage || !manifest) {
        return false;
    }
    if (fs.exists(join(basePath, 'appconfig/fioriSandboxConfig.json'))) {
        return false;
    }
    const minVersion = getMinimumUI5Version(manifest);
    if (!minVersion) {
        return false;
    }
    const [major, minor] = minVersion.split('.').map(Number);
    return qualifiesForNewSandbox({ major, minor, patch: 0, isCdn: false });
}

/**
 * Returns true if the given UI5 version qualifies for the new FLP Sandbox (2.0).
 *
 * @param ui5Version - the UI5 version to check
 * @returns true if the version qualifies for the new sandbox
 */
export function qualifiesForNewSandbox(ui5Version: Ui5Version): boolean {
    return (
        ui5Version.major > 1 ||
        ui5Version.label?.includes('legacy-free') === true ||
        (ui5Version.major === 1 && ui5Version.minor >= 151)
    );
}

/**
 * Adds additional apps from flpConfig.apps to the template configuration.
 *
 * @param flpConfig - the resolved FLP configuration
 * @param basePath - path to the application root
 * @param flpTemplConfig - the template configuration to extend
 * @param fs - file system editor
 * @param logger - logger instance
 */
async function addAdditionalApps(
    flpConfig: FlpConfig,
    basePath: string,
    flpTemplConfig: TemplateConfig,
    fs: Editor,
    logger: Logger
): Promise<void> {
    for (const app of flpConfig.apps) {
        if (app.local) {
            const appPath = await getWebappPath(join(basePath, app.local), fs);
            if (fs.exists(join(appPath, 'manifest.json'))) {
                const appManifest = (await fs.readJSON(join(appPath, 'manifest.json'))) as unknown as Manifest;
                await addApp(flpTemplConfig, appManifest, app, logger);
            } else {
                logger.warn(`Could not add route for ${app}`);
            }
        }
    }
}

/**
 * Generates the preview files.
 *
 * @param basePath path to the application root
 * @param config configuration from the ui5.yaml
 * @param fs file system editor
 * @param logger logger instance
 * @returns a mem-fs editor with the preview files
 */
export async function generatePreviewFiles(
    basePath: string,
    config: MiddlewareConfig,
    fs?: Editor,
    logger: ToolsLogger = new ToolsLogger()
): Promise<Editor> {
    // remove incorrect configurations
    sanitizeConfig(config, logger);

    // create file system if not provided
    fs ??= create(createStorage());

    const flpConfig = getFlpConfigWithDefaults(config.flp);
    const isCap = (await getProjectType(basePath)) !== 'EDMXBackend';

    const webappPath = await getWebappPath(basePath, fs);
    const webappTestPath = await getWebappTestPath(basePath, fs);
    const ui5Yaml = await readUi5Yaml(basePath, FileName.Ui5Yaml, fs).catch(() => undefined);
    let isComponentType = false;
    try {
        isComponentType = ui5Yaml?.getType() === 'component';
    } catch {
        // ui5.yaml exists but has no 'type' field — treat as application (legacy YAML)
    }
    let manifest: Manifest | undefined;
    if (fs.exists(join(webappPath, 'manifest.json'))) {
        manifest = (await fs.readJSON(join(webappPath, 'manifest.json'))) as unknown as Manifest;
    }
    let flpTemplConfig: TemplateConfig;
    let flpPath: string;

    if (manifest) {
        flpTemplConfig = createFlpTemplateConfig(flpConfig, manifest, {}, false, isCap, undefined, logger);
        flpPath = join(webappPath, flpConfig.path);
        await addApp(
            flpTemplConfig,
            manifest,
            {
                target: flpTemplConfig.appBasePath,
                local: '.',
                intent: flpConfig.intent
            },
            logger
        );
        generateTestRunners(config.test, manifest, fs, webappTestPath, flpTemplConfig, isComponentType, logger);
    } else {
        flpTemplConfig = createFlpTemplateConfig(flpConfig, {}, {}, false, isCap, undefined, logger);
        flpPath = join(basePath, flpConfig.path);
    }

    await addAdditionalApps(flpConfig, basePath, flpTemplConfig, fs, logger);

    if (shouldUseSandbox2(manifest, flpConfig, basePath, fs)) {
        // manifest is guaranteed non-undefined here: shouldUseSandbox2 returns false when manifest is undefined
        generateSandbox2Files(
            flpPath,
            flpTemplConfig,
            flpConfig,
            manifest!,
            config.adp !== undefined,
            isCap,
            logger,
            fs
        );
    } else {
        fs.write(flpPath, render(readFileSync(join(TEMPLATE_PATH, 'flp/sandbox.ejs'), 'utf-8'), flpTemplConfig));
    }

    return fs;
}
