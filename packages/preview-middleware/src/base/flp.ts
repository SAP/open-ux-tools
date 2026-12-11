import type { ReaderCollection } from '@ui5/fs';
import { create as createStorage } from 'mem-fs';
import { create } from 'mem-fs-editor';
import type { Editor as MemFsEditor } from 'mem-fs-editor';
import { render } from 'ejs';
import type http from 'node:http';
import type { Request, Response, Router, NextFunction } from 'express';
import { Router as createRouter, static as serveStatic, json } from 'express';
import type connect from 'connect';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Logger, ToolsLogger } from '@sap-ux/logger';
import { createRequire } from 'node:module';

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

import type { MiddlewareUtils } from '@ui5/server';
import {
    getWebappPath,
    getProjectType,
    type ProjectType,
    findProjectRoot,
    findCapProjectRoot,
    type Manifest,
    FileName,
    type ManifestNamespace,
    createApplicationAccess,
    type UI5FlexLayer
} from '@sap-ux/project-access';
import {
    AdpPreview,
    type AdpPreviewConfig,
    type CommonChangeProperties,
    type OperationType,
    type CommonAdditionalChangeInfoProperties,
    loadAppVariant,
    readManifestFromBuildPath
} from '@sap-ux/adp-tooling';
import { isAppStudio, exposePort } from '@sap-ux/btp-utils';
import { FeatureToggleAccess } from '@sap-ux/feature-toggle';
import {
    deleteChange,
    readChanges,
    readLocalModulePaths,
    stripLocalModulesFromLrepResponse,
    writeChange,
    type LocalModuleState
} from './flex.js';
import { generateImportList, mergeTestConfigDefaults } from './test.js';
import type {
    RtaEditor,
    FlpConfig,
    CompleteTestConfig,
    MiddlewareConfig,
    RtaConfig,
    CardGeneratorConfig,
    MultiCardsPayload,
    I18nEntry,
    Ui5Version
} from '../types/index.js';
import {
    getFlpConfigWithDefaults,
    createFlpTemplateConfig,
    PREVIEW_URL,
    type TemplateConfig,
    type TestsuiteTemplateConfig,
    isFlexConnector,
    createTestTemplateConfig,
    addApp,
    getAppName,
    sanitizeRtaConfig,
    adjustRtaConfigPaths,
    adjustCardGeneratorPath,
    CARD_GENERATOR_DEFAULT,
    remapResourcesForPath,
    generateSandboxAppConfig,
    qualifiesForNewSandbox
} from './config.js';
import { generateCdm } from './cdm.js';
import { readFileSync } from 'node:fs';
import { getIntegrationCard } from './utils/cards.js';
import { createPropertiesI18nEntries } from '@sap-ux/i18n';
import { AdaptationProjectType, type AbapServiceProvider } from '@sap-ux/axios-extension';
import { getResourcesPathPrefix } from './utils/project.js';
import { addRtaRelayApis } from './rta-relay.js';

const DEFAULT_LIVERELOAD_PORT = 35729;

/**
 * Convert an application id to its namespace by replacing dots with slashes.
 *
 * @param id application id from manifest (e.g. 'test.fe.v2.app')
 * @returns namespace string (e.g. 'test/fe/v2/app')
 */
function toNamespace(id: string): string {
    return id.replaceAll('.', '/');
}

/**
 * Enhanced request handler that exposes a list of endpoints for the cds-plugin-ui5.
 */
export type EnhancedRouter = Router & {
    getAppPages?: () => string[];
};

/**
 * Enhanced request object that contains additional properties from cds-plugin-ui5.
 */
export type EnhancedRequest = Request & { 'ui5-patched-router'?: { baseUrl?: string } };

type OnChangeRequestHandler = (
    type: OperationType,
    change: CommonChangeProperties,
    fs: MemFsEditor,
    logger: Logger,
    extendedChange?: CommonAdditionalChangeInfoProperties
) => Promise<void>;

type RtaDeveloperModeTemplateConfig = {
    previewUrl: string;
    telemetry: boolean;
    appName: string | undefined;
    scenario?: string;
    livereloadPort: number;
    livereloadUrl?: string;
    features: string;
    baseUrl: string;
};

/**
 * Class handling preview of a sandbox FLP.
 */
export class FlpSandbox {
    private adp?: AdpPreview;
    private rtaRelay?: ReturnType<typeof addRtaRelayApis>;
    private manifest: Manifest;
    protected onChangeRequest: OnChangeRequestHandler | undefined;
    protected templateConfig: TemplateConfig;
    public readonly flpConfig: FlpConfig;
    public readonly rta?: RtaConfig;
    public readonly test?: CompleteTestConfig[];
    public readonly router: EnhancedRouter;
    private readonly fs: MemFsEditor;
    private readonly logger: Logger;
    private readonly utils: MiddlewareUtils;
    private readonly project: ReaderCollection;
    private readonly cardGenerator?: Required<CardGeneratorConfig>;
    private projectType: ProjectType;

    /**
     * Constructor setting defaults and keeping reference to workspace resources.
     *
     * @param config configuration from the ui5.yaml
     * @param project reference to the project provided by the UI5 CLI
     * @param utils middleware utilities provided by the UI5 CLI
     * @param logger logger instance
     */
    constructor(config: Partial<MiddlewareConfig>, project: ReaderCollection, utils: MiddlewareUtils, logger: Logger) {
        this.fs = create(createStorage());
        this.logger = logger;
        this.project = project;
        this.utils = utils;

        // Do path adjustments for all configs
        this.flpConfig = getFlpConfigWithDefaults(config.flp, this.utils);
        this.test = config.test?.map((testConfig) => mergeTestConfigDefaults(testConfig, this.utils));
        this.rta = adjustRtaConfigPaths(
            config.editors?.rta ?? sanitizeRtaConfig(config.rta, logger), //NOSONAR
            this.utils
        );
        this.cardGenerator = adjustCardGeneratorPath(config.editors?.cardGenerator, this.utils);

        logger.debug(`Config: ${JSON.stringify({ flp: this.flpConfig, rta: this.rta, test: this.test })}`);
        this.router = createRouter();
    }

    /**
     * Registers a handler function to be called when a change request occurs.
     *
     * @param {OnChangeRequestHandler} handler - The function to be executed when a change request occurs.
     */
    public addOnChangeRequestHandler(handler: OnChangeRequestHandler): void {
        this.onChangeRequest = handler;
    }

    /**
     * Initialize the FLP sandbox router.
     *
     * @param manifest application manifest
     * @param componentId optional componentId e.g. for adaptation projects
     * @param resources optional additional resource mappings
     * @param adp optional reference to the ADP tooling
     */
    async init(
        manifest: Manifest,
        componentId?: string,
        resources: Record<string, string> = {},
        adp?: AdpPreview
    ): Promise<void> {
        const projectRoot =
            (await findCapProjectRoot(process.cwd(), false)) ?? (await findProjectRoot(process.cwd(), false, true));
        this.projectType = await getProjectType(projectRoot);
        this.createFlexHandler();
        this.flpConfig.libs ??= await this.hasLocateReuseLibsScript();
        const id = manifest['sap.app']?.id ?? '';
        this.templateConfig = createFlpTemplateConfig(
            this.flpConfig,
            manifest,
            resources,
            adp !== undefined,
            this.projectType !== 'EDMXBackend',
            this.utils,
            this.logger
        );
        this.adp = adp;
        if (adp) {
            this.rtaRelay ??= addRtaRelayApis(this.router, process.env.SAP_FIORI_MCP_ADP_RELAY_TOKEN ?? '');
        }
        this.manifest = manifest;

        await addApp(
            this.templateConfig,
            manifest,
            {
                componentId,
                target: resources[componentId ?? id] ?? this.templateConfig.appBasePath,
                local: '.',
                intent: this.flpConfig.intent
            },
            this.logger
        );
        this.addStandardRoutes();

        if (this.cardGenerator?.path) {
            await this.addCardGeneratorMiddlewareRoute();
            await this.addStoreCardManifestRoute();
            await this.addStoreI18nKeysRoute();
        }

        if (this.rta) {
            this.rta.options ??= {};
            this.rta.options.baseId = componentId ?? id;
            this.rta.options.appName = id;
            this.addEditorRoutes(this.rta);
        }
        if (this.test) {
            this.addTestRoutes(
                this.test.filter((config) => config.framework !== 'Testsuite'),
                id
            );
            await this.createTestSuite(this.test, id);
        }

        if (this.flpConfig.enhancedHomePage) {
            this.addCDMRoute();
        }
        await this.addRoutesForAdditionalApps();

        this.logger.info(`Initialized for app ${id}`);
        this.logger.debug(`Configured apps: ${JSON.stringify(this.templateConfig.apps)}`);
    }

    /**
     * Get the configuration for the developer mode.
     *
     * @param ui5MajorVersion - the major version of UI5
     * @returns the configuration for the developer mode
     * @private
     */
    private getDeveloperModeConfig(ui5MajorVersion: number): Map<string, string> {
        if (ui5MajorVersion < 2) {
            return new Map([
                // Run application in design time mode
                // Adds bindingString to BindingInfo objects. Required to create and read PropertyBinding changes
                ['data-sap-ui-xx-designMode', 'true'],
                // In design mode, the controller code will not be executed by default, which is not desired in our case, so we suppress the deactivation
                ['data-sap-ui-xx-suppressDeactivationOfControllerCode', 'true'],
                // Make sure that XML preprocessing results are correctly invalidated
                ['data-sap-ui-xx-viewCache', 'false']
            ]);
        } else {
            return new Map([
                // Run application in design time mode
                // Adds bindingString to BindingInfo objects. Required to create and read PropertyBinding changes
                ['data-sap-ui-xx-design-mode', 'true'],
                // In design mode, the controller code will not be executed by default, which is not desired in our case, so we suppress the deactivation
                ['data-sap-ui-xx-suppress-deactivation-of-controller-code', 'true'],
                // Make sure that XML preprocessing results are correctly invalidated
                ['data-sap-ui-xx-view-cache', 'false']
            ]);
        }
    }

    /**
     * Deletes the Fiori Tools local connector (WorkspaceConnector) in case of a not supported UI5 versions.
     * As an alternative the Fiori Tools fake connector (FakeLrepConnector) will be used as defined in preview-middleware-client/src/flp/initConnectors.ts.
     * Also deletes the ABAP connector in case of a CAP project.
     * Deletes all connectors if UI5 version is < 1.84 and served from npmjs.
     *
     * @param config - the template config to mutate
     * @param ui5VersionMajor - the major version of UI5
     * @param ui5VersionMinor - the minor version of UI5
     * @param isCDN - whether the UI5 sources are served from CDN
     * @private
     */
    private checkDeleteConnectors(
        config: TemplateConfig,
        ui5VersionMajor: number,
        ui5VersionMinor: number,
        isCDN: boolean
    ): void {
        if (ui5VersionMajor === 1 && ui5VersionMinor < 84) {
            config.ui5.flex = config.ui5?.flex?.filter((connector) => isFlexConnector(connector));
            this.logger.debug(
                `The Fiori Tools local connector (WorkspaceConnector) is not being used because the current UI5 version does not support it.${
                    isCDN ? 'The Fiori Tools fake connector (FakeLrepConnector) will be used instead.' : ''
                } `
            );
            if (!isCDN) {
                this.logger.warn(
                    `The preview with virtual endpoints does not support flex changes for the current UI5 version ${ui5VersionMajor}.${ui5VersionMinor} from npmjs. Consider using a proxy to load UI5 resources from the CDN (e.g., https://ui5.sap.com), or upgrade the UI5 version in the yaml configuration to at least 1.84.`
                );
            }
        } else {
            this.logger.debug(`The Fiori Tools local connector (WorkspaceConnector) is being used.`);
        }
    }

    /**
     * Computes the fully-resolved base URL for template rendering, combining the patched router
     * mount prefix with the resources namespace prefix for component-type projects.
     *
     * @param patchedRouterBaseUrl - The router mount prefix from ui5-patched-router (e.g. /app/myapp)
     * @returns The combined base URL written into data-open-ux-preview-base-url on the HTML
     */
    private getTemplateBaseUrl(patchedRouterBaseUrl: string): string {
        const resourcesPrefix = getResourcesPathPrefix(this.utils);
        return resourcesPrefix ? posix.join(patchedRouterBaseUrl, resourcesPrefix) : patchedRouterBaseUrl;
    }

    /**
     * Generates the FLP sandbox for an editor.
     *
     * @param req the request
     * @param rta runtime authoring configuration
     * @param editor editor configuration
     * @returns FLP sandbox html
     */
    private async generateSandboxForEditor(req: EnhancedRequest, rta: RtaConfig, editor: RtaEditor): Promise<string> {
        const defaultGenerator = editor.developerMode
            ? '@sap-ux/control-property-editor'
            : '@sap-ux/preview-middleware';

        await this.setApplicationDependencies();
        const patchedRouterBaseUrl = (this.templateConfig.baseUrl = req['ui5-patched-router']?.baseUrl ?? '');
        const baseUrl = this.getTemplateBaseUrl(patchedRouterBaseUrl);
        const ui5Version = await this.getUi5Version(req.protocol, req.headers.host, patchedRouterBaseUrl);
        if (ui5Version.major === 1 && ui5Version.minor <= 71) {
            this.removeAsyncHintsRequests();
        }
        if (ui5Version.major === 1 && ui5Version.minor < 120) {
            this.removeFlexExtensionPointEnabled();
        }

        const config = { ...structuredClone(this.templateConfig), baseUrl };
        config.ui5.versionMajor = ui5Version.major;
        this.checkDeleteConnectors(config, ui5Version.major, ui5Version.minor, ui5Version.isCdn);
        config.disableAppVariantStorage = this.adp !== undefined;
        if (!config.ui5.libs.includes('sap.ui.rta')) {
            // sap.ui.rta needs to be added to the list of preload libs for variants management and adaptation projects
            config.ui5.libs += ',sap.ui.rta';
        }
        if (editor.developerMode) {
            config.ui5.bootstrapOptions = serializeUi5Configuration(this.getDeveloperModeConfig(ui5Version.major));
        }
        config.flexSettings = {
            layer: rta.layer ?? 'CUSTOMER_BASE',
            ...rta.options,
            generator: editor.generator ?? defaultGenerator,
            developerMode: editor.developerMode === true,
            pluginScript: editor.pluginScript
        };
        config.features = FeatureToggleAccess.getAllFeatureToggles();
        const appId = this.manifest['sap.app']?.id ?? '';
        remapResourcesForPath(config, editor.path, appId, this.utils);

        return render(await this.getSandboxTemplate(ui5Version), config);
    }

    /**
     * Sets application dependencies in the template configuration.
     * The descriptor is refreshed if the global flag is set.
     *
     * @returns Promise that resolves when the application dependencies are set
     */
    private async setApplicationDependencies(): Promise<void> {
        if (this.adp && !this.adp.isCloudFoundry) {
            await this.adp.sync();
            const appName = getAppName(this.manifest, this.flpConfig.intent);
            this.templateConfig.apps[appName].applicationDependencies = this.adp.descriptor;
        }
    }

    /**
     * Handler for the GET requests to the runtime adaptation editor in developer mode.
     *
     * @param req the request
     * @param res the response
     * @param rta runtime adaptation configuration
     * @param previewUrl the url of the preview
     * @private
     */
    private async editorGetHandlerDeveloperMode(
        req: EnhancedRequest,
        res: Response,
        rta: RtaConfig,
        previewUrl: string
    ): Promise<void> {
        const scenario = rta.options?.scenario;
        let templatePreviewUrl = `${previewUrl}?sap-ui-xx-viewCache=false&fiori-tools-rta-mode=forAdaptation&sap-ui-rta-skip-flex-validation=true&sap-ui-xx-condense-changes=true#${this.flpConfig.intent.object}-${this.flpConfig.intent.action}`;
        if (scenario === 'ADAPTATION_PROJECT') {
            templatePreviewUrl = templatePreviewUrl.replace('?', `?sap-ui-layer=${rta.layer}&`);
        }
        const template = readFileSync(join(__dirname, '../../templates/flp/editor.ejs'), 'utf-8');
        const features = FeatureToggleAccess.getAllFeatureToggles();
        const envPort = process.env.FIORI_TOOLS_LIVERELOAD_PORT;
        let livereloadPort: number = envPort ? Number.parseInt(envPort, 10) : DEFAULT_LIVERELOAD_PORT;
        livereloadPort = Number.isNaN(livereloadPort) ? DEFAULT_LIVERELOAD_PORT : livereloadPort;
        const envLivereloadUrl = isAppStudio() ? await exposePort(livereloadPort) : undefined;
        // For component projects, baseUrl must include the resources prefix for correct API paths
        const patchedRouterBaseUrl = req['ui5-patched-router']?.baseUrl ?? '';
        const baseUrl = this.getTemplateBaseUrl(patchedRouterBaseUrl);
        const html = render(template, {
            previewUrl: templatePreviewUrl,
            telemetry: !!rta.options?.telemetry,
            appName: rta.options?.appName,
            scenario,
            livereloadPort,
            livereloadUrl: envLivereloadUrl,
            features: JSON.stringify(features),
            baseUrl
        } satisfies RtaDeveloperModeTemplateConfig);
        this.sendResponse(res, 'text/html', 200, html);
    }

    /**
     * Handler for the GET requests to the runtime adaptation editor.
     *
     * @param req the request
     * @param res the response
     * @param rta runtime adaptation configuration
     * @param previewUrl the url of the preview
     * @param editor editor configuration
     * @private
     */
    private async editorGetHandler(
        req: EnhancedRequest,
        res: Response,
        rta: RtaConfig,
        previewUrl: string,
        editor: RtaEditor
    ): Promise<void> {
        if (!req.query['fiori-tools-rta-mode']) {
            this.logger.debug(`Adjusting URL parameters for runtime adaptation mode. Redirecting to correct URL.`);
            const url =
                'ui5-patched-router' in req
                    ? posix.join(req['ui5-patched-router']?.baseUrl ?? '', previewUrl)
                    : previewUrl;
            const params = structuredClone(req.query);
            params['sap-ui-xx-viewCache'] = 'false';
            params['fiori-tools-rta-mode'] = 'true';
            params['sap-ui-rta-skip-flex-validation'] = 'true';
            params['sap-ui-xx-condense-changes'] = 'true';
            const redirectUrl = new URL(
                `${url}?${new URLSearchParams(params as Record<string, string>)}`,
                'http://localhost'
            );
            res.redirect(302, `${redirectUrl.pathname}${redirectUrl.search}`);
            return;
        }
        const rtaRelayTag = this.rtaRelay?.clientTag(req['ui5-patched-router']?.baseUrl ?? req.baseUrl) ?? '';
        const html = (await this.generateSandboxForEditor(req, rta, editor)).replace(
            '</body>',
            `${rtaRelayTag}</body>\n<!-- livereload disabled for editor </body>-->`
        );
        if (this.rtaRelay) {
            res.set('Cache-Control', 'no-store');
        }
        this.sendResponse(res, 'text/html', 200, html);
    }

    /**
     * Add additional routes for configured editors.
     *
     * @param rta runtime authoring configuration
     */
    private addEditorRoutes(rta: RtaConfig): void {
        // For UI5 project type 'component', multiple apps can run in parallel, each with a different namespace.
        // Each app's FLP page has its own UI5 bootstrap with a 'data-sap-ui-resourceroots' entry mapping
        // 'open.ux.preview.client' to its own app-specific path, e.g.:
        //   app1: { "open.ux.preview.client": "/resources/my/first/app/preview/client" }
        //   app2: { "open.ux.preview.client": "/resources/my/second/app/preview/client" }
        // Both URL paths serve the same physical files from dist/client via separate static routes.
        // UI5's AMD loader uses the resourceroots from the current page's bootstrap only, so there is
        // no cross-contamination between apps. The resourceroots mapping is sufficient — no disjunct
        // namespace or path per app is needed.
        const cpe = dirname(require.resolve('@sap-ux/control-property-editor-sources'));
        for (const editor of rta.endpoints) {
            let previewUrl = editor.path;
            if (editor.developerMode) {
                previewUrl = `${previewUrl}.inner.html`;
                editor.pluginScript ??= 'open/ux/preview/client/cpe/init';
                this.logger.debug(`Add route for ${editor.path}`);
                this.router.get(editor.path, async (req: EnhancedRequest, res: Response) => {
                    await this.editorGetHandlerDeveloperMode(req, res, rta, previewUrl);
                });
                let path = dirname(editor.path);
                if (!path.endsWith('/')) {
                    path = `${path}/`;
                }
                this.router.use(`${path}editor`, serveStatic(cpe));
            }
            this.logger.debug(`Add route for ${previewUrl}`);
            this.router.get(previewUrl, async (req: Request, res: Response) => {
                await this.editorGetHandler(req, res, rta, previewUrl, editor);
            });
        }
    }

    /**
     * Handler for the GET requests to the FLP.
     *
     * @param req the request
     * @param res the response
     * @param next the next function
     * @private
     */
    private async flpGetHandler(
        req: EnhancedRequest | connect.IncomingMessage,
        res: Response | http.ServerResponse,
        next: NextFunction
    ): Promise<void> {
        // connect API (karma test runner) has no request query property
        if ('query' in req && 'redirect' in res && !req.query['sap-ui-xx-viewCache']) {
            this.logger.debug(`Adjusting URL parameters for preview. Redirecting to correct URL.`);
            const url =
                'ui5-patched-router' in req ? posix.join(req['ui5-patched-router']?.baseUrl ?? '', req.path) : req.path;
            const params = structuredClone(req.query);
            params['sap-ui-xx-viewCache'] = 'false';
            const redirectUrl = new URL(
                `${url}?${new URLSearchParams(params as Record<string, string>)}`,
                'http://localhost'
            );
            res.redirect(302, `${redirectUrl.pathname}${redirectUrl.search}`);
            return;
        }
        await this.setApplicationDependencies();
        // get filepath from request. Use dummy url to extract it from originalUrl if needed
        const filePath = 'query' in req ? req.path : new URL('http://dummyHost' + req.originalUrl!).pathname; //NOSONAR

        const file = await this.project.byPath(filePath);
        if (file) {
            this.logger.info(`HTML file returned at ${filePath} is loaded from the file system.`);
            next();
        } else {
            const patchedRouterBaseUrl = (this.templateConfig.baseUrl =
                // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
                ('ui5-patched-router' in req && req['ui5-patched-router']?.baseUrl) || '');
            const baseUrl = this.getTemplateBaseUrl(patchedRouterBaseUrl);
            const ui5Version = await this.getUi5VersionFromRequest(req, patchedRouterBaseUrl);
            this.templateConfig.ui5.versionMajor = ui5Version.major;
            this.checkDeleteConnectors(this.templateConfig, ui5Version.major, ui5Version.minor, ui5Version.isCdn);
            if (ui5Version.major === 1 && ui5Version.minor < 120) {
                this.removeFlexExtensionPointEnabled();
            }
            this.templateConfig.disableAppVariantStorage = this.adp !== undefined;
            //for consistency reasons, we also add the baseUrl to the HTML here, although it is only used in editor mode
            const html = render(await this.getSandboxTemplate(ui5Version), { ...this.templateConfig, baseUrl }); //NOSONAR
            this.sendResponse(res, 'text/html', 200, html);
        }
    }

    /**
     * Handler for GET requests to fioriSandboxAppConfig.json (Sandbox 2.0).
     * Serves a virtual config, optionally merged with a user-provided file.
     * If a real HTML file exists at the FLP path, no virtual config is served.
     *
     * @param req incoming request
     * @param res server response
     * @param next next middleware function
     * @param configJsonPath project-relative path to fioriSandboxAppConfig.json
     */
    private async sandboxAppConfigGetHandler(
        req: EnhancedRequest | connect.IncomingMessage,
        res: Response | http.ServerResponse,
        next: NextFunction,
        configJsonPath: string
    ): Promise<void> {
        const baseUrl = (this.templateConfig.baseUrl =
            // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
            ('ui5-patched-router' in req && req['ui5-patched-router']?.baseUrl) || '');

        const file = await this.project.byPath(`${baseUrl}${this.flpConfig.path}`);
        if (file) {
            this.logger.info(
                `HTML file returned at '${this.flpConfig.path}'. No virtual 'fioriSandboxAppConfig.json' will be served.`
            );
            next();
            return;
        }
        // If the legacy fioriSandboxConfig.json exists, sandbox 2 is disabled — no config to serve.
        const legacyFile = await this.project.byPath(`${baseUrl}/appconfig/fioriSandboxConfig.json`);
        if (legacyFile) {
            next();
            return;
        }
        // check for user-provided fioriSandboxAppConfig.json and merge if present
        const userConfigFile = await this.project.byPath(`${baseUrl}${configJsonPath}`);
        let config = generateSandboxAppConfig(
            this.templateConfig,
            this.flpConfig,
            this.adp !== undefined,
            this.projectType !== 'EDMXBackend',
            this.logger
        );
        if (userConfigFile) {
            const userConfig = JSON.parse(await userConfigFile.getString()) as Record<string, unknown>;
            config = {
                ...config,
                ...userConfig,
                // beforeFlpStart and afterFlpStart must always point to our hooks
                beforeFlpStart: config.beforeFlpStart,
                afterFlpStart: config.afterFlpStart
            };
        }
        this.sendResponse(res, 'application/json', 200, JSON.stringify(config));
    }

    /**
     * Add routes for html and scripts required for a local FLP.
     */
    private addStandardRoutes(): void {
        // register static client sources
        this.router.use(
            posix.join(getResourcesPathPrefix(this.utils) ?? '/', PREVIEW_URL.client.path),
            serveStatic(PREVIEW_URL.client.local)
        );

        this.logger.debug(`Add route for ${this.flpConfig.path}`);

        // add route for the sandbox html
        this.router.get(
            this.flpConfig.path,
            async (
                req: EnhancedRequest | connect.IncomingMessage,
                res: Response | http.ServerResponse,
                next: NextFunction
            ) => {
                await this.flpGetHandler(req, res, next);
            }
        );

        // add routes for fioriSandboxAppConfig.json (Sandbox 2.0) — only when sandbox 2 is not explicitly disabled.
        // The config must be served at the directory of every sandbox HTML endpoint,
        // since each endpoint fetches fioriSandboxAppConfig.json relative to its own location.
        if (this.flpConfig.useNewSandbox === true) {
            const sandboxDirs = new Set<string>();
            sandboxDirs.add(dirname(this.flpConfig.path));
            if (this.cardGenerator?.path) {
                const cardGeneratorPath = this.cardGenerator.path.startsWith('/')
                    ? this.cardGenerator.path
                    : `/${this.cardGenerator.path}`;
                sandboxDirs.add(dirname(cardGeneratorPath));
            }
            if (this.rta) {
                for (const editor of this.rta.endpoints) {
                    sandboxDirs.add(dirname(editor.path));
                }
            }
            // Register one route per directory rather than passing an array to router.get()
            // sandboxAppConfigGetHandler needs the concrete configJsonPath to look up the user-provided
            // file via project.byPath(), and connect.IncomingMessage does not expose req.path,
            // so we cannot derive the path from the request inside the handler.
            for (const dir of sandboxDirs) {
                const configJsonPath = `${dir}/fioriSandboxAppConfig.json`;
                this.logger.debug(`Add route for ${configJsonPath}`);
                this.router.get(
                    configJsonPath,
                    async (
                        req: EnhancedRequest | connect.IncomingMessage,
                        res: Response | http.ServerResponse,
                        next: NextFunction
                    ) => {
                        await this.sandboxAppConfigGetHandler(req, res, next, configJsonPath);
                    }
                );
            }
        }
    }

    /**
     * Adds a middleware route for the Card Generator in the FLP sandbox.
     *
     * This route dynamically updates the `templateConfig` with the Card Generator application details
     * and serves the FLP sandbox HTML using the `flpGetHandler`.
     *
     * @private
     */
    private async addCardGeneratorMiddlewareRoute(): Promise<void> {
        if (!this.cardGenerator) {
            return;
        }
        this.logger.debug(`Add route for ${this.cardGenerator.path}`);
        this.router.get(
            this.cardGenerator.path,
            async (
                req: EnhancedRequest | connect.IncomingMessage,
                res: Response | http.ServerResponse,
                next: NextFunction
            ) => {
                this.templateConfig.enableCardGenerator = !!this.cardGenerator?.path;
                if (this.templateConfig.enableCardGenerator) {
                    // check for min ui5 version of card generator feature
                    const baseUrl = 'ui5-patched-router' in req ? (req['ui5-patched-router']?.baseUrl ?? '') : '';
                    const ui5Version = await this.getUi5VersionFromRequest(req, baseUrl);
                    const minMinor = this.projectType === 'CAPNodejs' || this.projectType === 'CAPJava' ? 149 : 121;
                    if (
                        (ui5Version.major === 1 && ui5Version.minor < minMinor) ||
                        ui5Version.major >= 2 ||
                        ui5Version.label?.includes('legacy-free')
                    ) {
                        this.templateConfig.enableCardGenerator = false;
                        this.logger.warn(
                            `Feature cardGenerator disabled: UI5 version ${ui5Version.major}.${ui5Version.minor}.${ui5Version.patch} does not meet the minimum required version 1.${minMinor}.0 for project type '${this.projectType}'.`
                        );
                    }
                }
                await this.flpGetHandler(req, res, next);
            }
        );
    }

    /**
     * Extracts protocol and baseUrl from a request and calls getUi5Version.
     * Handles both express Request and connect IncomingMessage (karma test runner).
     *
     * @param req - the incoming request
     * @param baseUrl - the base path to include when fetching the UI5 version
     * @returns the parsed UI5 version
     * @private
     */
    private async getUi5VersionFromRequest(
        req: EnhancedRequest | connect.IncomingMessage,
        baseUrl: string = ''
    ): Promise<Ui5Version> {
        // use protocol from request header referer as fallback for connect API (karma test runner)
        const protocol =
            'protocol' in req
                ? req.protocol
                : (req.headers.referer?.substring(0, req.headers.referer.indexOf(':')) ?? 'http');
        return this.getUi5Version(protocol, req.headers.host, baseUrl);
    }

    /**
     * Read the UI5 version.
     * In case of an error, the default UI5 version '1.121.0' is returned.
     *
     * @param protocol - the protocol that should be used to request the UI5 version ('http' or 'https')
     * @param host - the host that should be used to request the UI5 version
     * @param baseUrl - the base path of the request that should be added to the host
     * @returns the template for the sandbox HTML file
     * @private
     */
    private async getUi5Version(
        protocol: Request['protocol'],
        host: Request['headers']['host'],
        baseUrl: string = ''
    ): Promise<Ui5Version> {
        let version: string | undefined;
        let isCdn = false;
        if (!host) {
            this.logger.error('Unable to fetch UI5 version: No host found in request header.');
        } else {
            try {
                const versionUrl = `${protocol}://${host}${baseUrl}/resources/sap-ui-version.json`;
                const responseJson = (await fetch(versionUrl).then((res) => res.json())) as
                    { name: string; libraries: { name: string; version: string }[] } | undefined;
                version = responseJson?.libraries?.find((lib) => lib.name === 'sap.ui.core')?.version;
                isCdn = responseJson?.name === 'SAPUI5 Distribution';
            } catch (error) {
                this.logger.debug(error);
            }
        }
        if (!version) {
            this.logger.error('Could not get UI5 version of application. Using version: 1.130.9 as fallback.');
            version = '1.130.9';
            isCdn = false;
        }
        const [major, minor, patch] = version.split('.').map((versionPart) => Number.parseInt(versionPart, 10));
        const label = version.split(/-(.*)/s)?.[1];

        // check for min ui5 version of flp.enhancedHomePage feature
        if (
            this.flpConfig.enhancedHomePage &&
            ((major < 2 && minor < 123) || major >= 2 || label?.includes('legacy-free'))
        ) {
            this.flpConfig.enhancedHomePage = this.templateConfig.enhancedHomePage = false;
            this.logger.warn(`Feature enhancedHomePage disabled: UI5 version: ${version} not supported.`);
        }

        // enhancedHomePage (CDM) is not supported with Sandbox 2 — fall back to sandbox 1
        if (this.flpConfig.enhancedHomePage && qualifiesForNewSandbox({ major, minor, patch, label, isCdn })) {
            this.flpConfig.useNewSandbox = false;
            this.logger.warn(`New FLP Sandbox disabled: enhancedHomePage is not supported with Sandbox 2.`);
        }

        return {
            major,
            minor,
            patch,
            label,
            isCdn
        };
    }

    /**
     * Read the sandbox template file based on the given UI5 version.
     * Also checks for a legacy 'appconfig/fioriSandboxConfig.json' and falls back to Sandbox 1 if found.
     *
     * @param ui5Version - the UI5 version
     * @returns the template for the sandbox HTML file
     */
    private async getSandboxTemplate(ui5Version: Ui5Version): Promise<string> {
        const qualifies = qualifiesForNewSandbox(ui5Version);
        const legacyConfigPresent = qualifies
            ? await this.hasLegacySandboxConfig(ui5Version, this.templateConfig.baseUrl)
            : false;
        const useNewSandbox = qualifies && this.flpConfig.useNewSandbox === true && !legacyConfigPresent;
        this.logger.info(
            `Using ${useNewSandbox ? 'new' : 'legacy'} sandbox template for UI5 version: ${ui5Version.major}.${ui5Version.minor}.${ui5Version.patch}${
                ui5Version.label ? `-${ui5Version.label}` : ''
            }.`
        );
        if (qualifies && !useNewSandbox && !this.flpConfig.enhancedHomePage) {
            this.logger.info('New FLP Sandbox disabled in configuration.');
        }
        const filePrefix = useNewSandbox ? '2' : '';
        const template = this.flpConfig.enhancedHomePage ? 'cdm' : 'sandbox';
        return readFileSync(join(__dirname, `../../templates/flp/${template}${filePrefix}.ejs`), 'utf-8');
    }

    /**
     * For UI5 version 1.71 and below, the asyncHints.requests need to be removed from the template configuration
     * to load the changes in an Adaptation project.
     */
    private removeAsyncHintsRequests(): void {
        for (const app in this.templateConfig.apps) {
            const appDependencies = this.templateConfig.apps[app].applicationDependencies;
            if (appDependencies?.asyncHints.requests) {
                appDependencies.asyncHints.requests = [];
            }
        }
    }

    /**
     * Checks if a legacy 'appconfig/fioriSandboxConfig.json' file is present when using the new FLP Sandbox.
     * If found, warns the user to migrate and returns true so the caller can fall back to the classic Sandbox
     * for this request.
     *
     * @param ui5Version - the resolved UI5 version
     * @param baseUrl - the base URL of the current request
     * @returns true if the legacy file is present and sandbox 2 should be suppressed
     * @private
     */
    private async hasLegacySandboxConfig(ui5Version: Ui5Version, baseUrl: string): Promise<boolean> {
        if (qualifiesForNewSandbox(ui5Version) && this.flpConfig.useNewSandbox === true) {
            const legacyFile = await this.project.byPath(`${baseUrl}/appconfig/fioriSandboxConfig.json`);
            if (legacyFile) {
                this.logger.warn(
                    `Found legacy file at 'appconfig/fioriSandboxConfig.json'. Falling back to the classic Sandbox. Please migrate your application configuration first.`
                );
                return true;
            }
        }
        return false;
    }

    /**
     * For UI5 versions below 1.120, flexExtensionPointEnabled must be removed from the application
     * dependencies manifest. Older UI5 versions cannot handle this property at bootstrap time.
     */
    private removeFlexExtensionPointEnabled(): void {
        for (const app in this.templateConfig.apps) {
            const manifest = this.templateConfig.apps[app].applicationDependencies?.manifest;
            if (manifest?.['sap.ui5']?.flexExtensionPointEnabled !== undefined) {
                delete manifest['sap.ui5'].flexExtensionPointEnabled;
            }
        }
    }

    /**
     * Try finding a locate-reuse-libs script in the project.
     *
     * @returns the location of the locate-reuse-libs script or undefined.
     */
    private async hasLocateReuseLibsScript(): Promise<boolean | undefined> {
        const prefix = getResourcesPathPrefix(this.utils);
        const globPattern = prefix ? posix.join(prefix, '**', 'locate-reuse-libs.js') : '**/locate-reuse-libs.js';
        const files = await this.project.byGlob(globPattern);
        return files.length > 0;
    }

    /**
     * Add additional routes for apps also to be shown in the local FLP.
     */
    private async addRoutesForAdditionalApps(): Promise<void> {
        for (const app of this.flpConfig.apps) {
            let manifest: Manifest | undefined;
            if (app.local) {
                const webappPath = await getWebappPath(app.local, this.fs);
                manifest = JSON.parse(readFileSync(join(webappPath, 'manifest.json'), 'utf-8')) as Manifest | undefined;
                this.router.use(app.target, serveStatic(webappPath));
                this.logger.info(`Serving additional application at ${app.target} from ${app.local}`);
            } else if (app.componentId) {
                manifest = {
                    'sap.app': {
                        id: app.componentId,
                        title: app.intent ? `${app.intent.object}-${app.intent.action}` : app.componentId
                    }
                } as Manifest;
            }
            if (manifest) {
                await addApp(this.templateConfig, manifest, app, this.logger);
                this.logger.info(`Adding additional intent: ${app.intent?.object}-${app.intent?.action}`);
            } else {
                this.logger.info(
                    `Invalid application config for route ${app.target} because neither componentId nor local folder provided.`
                );
            }
        }
    }

    /**
     * Add routes for cdm.json required by FLP during bootstrapping via cdm.
     *
     */
    private addCDMRoute(): void {
        this.router.get(
            '/cdm.json',
            async (_req: EnhancedRequest | connect.IncomingMessage, res: Response | http.ServerResponse) => {
                const json = generateCdm(this.templateConfig.apps);
                this.sendResponse(res, 'application/json', 200, JSON.stringify(json));
            }
        );
    }

    /**
     * Handler for flex changes GET requests.
     *
     * @param res the response
     * @private
     */
    private async flexGetHandler(res: Response): Promise<void> {
        const changes = await readChanges(this.project, this.logger);
        if (this.onChangeRequest) {
            for (const change of Object.values(changes)) {
                await this.onChangeRequest('read', change, this.fs, this.logger);
            }
        }
        this.sendResponse(res, 'application/json', 200, JSON.stringify(changes));
    }

    /**
     * Handler for flex changes POST requests.
     *
     * @param req the request
     * @param res the response
     * @private
     */
    private async flexPostHandler(req: Request, res: Response): Promise<void> {
        try {
            const body = req.body;
            if (this.onChangeRequest) {
                await this.onChangeRequest('write', body.change, this.fs, this.logger, body.additionalChangeInfo);
            }
            const { success, message } = writeChange(
                body.change,
                this.utils.getProject().getSourcePath(),
                this.fs,
                this.logger
            );
            if (success) {
                this.fs.commit(() => this.sendResponse(res, 'text/plain', 200, message ?? ''));
            } else {
                this.sendResponse(res, 'text/plain', 400, 'INVALID_DATA');
            }
        } catch (error) {
            this.sendResponse(res, 'text/plain', 500, error.message);
        }
    }

    /**
     * Handler for flex changes DELETE requests.
     *
     * @param req the request
     * @param res the response
     * @private
     */
    private async flexDeleteHandler(req: Request, res: Response): Promise<void> {
        try {
            const { success, message } = deleteChange(req.body, this.utils.getProject().getSourcePath(), this.logger);
            if (success) {
                this.sendResponse(res, 'text/plain', 200, message ?? '');
            } else {
                this.sendResponse(res, 'text/plain', 400, 'INVALID_DATA');
            }
        } catch (error) {
            this.sendResponse(res, 'text/plain', 500, error.message);
        }
    }

    /**
     * Create required routes for flex.
     */
    private createFlexHandler(): void {
        const api = posix.join(getResourcesPathPrefix(this.utils) ?? '/', PREVIEW_URL.api, 'changes');
        this.router.use(api, json());
        this.router.get(api, async (_req: Request, res: Response) => {
            await this.flexGetHandler(res);
        });
        this.router.post(api, async (req: Request, res: Response) => {
            await this.flexPostHandler(req, res);
        });
        this.router.delete(api, async (req: Request, res: Response) => {
            await this.flexDeleteHandler(req, res);
        });
    }

    /**
     * Handler for the GET requests to the HTML of the test suite.
     *
     * @param res the response
     * @param testsuite the test suite template
     * @param config the test configuration
     * @private
     */
    private async testSuiteHtmlGetHandler(
        res: Response | http.ServerResponse,
        testsuite: string,
        config: CompleteTestConfig
    ): Promise<void> {
        this.logger.debug(`Serving test route: ${config.path}`);
        const templateConfig = {
            appBasePath: this.templateConfig.appBasePath,
            rootBasePath: this.templateConfig.rootBasePath,
            initPath: config.init
        } satisfies TestsuiteTemplateConfig;
        const html = render(testsuite, templateConfig);
        this.sendResponse(res, 'text/html', 200, html);
    }

    /**
     * Handler for the GET requests to the JS of the test suite.
     *
     * @param res the response
     * @param next the next function
     * @param config the test configuration
     * @param initTemplate the test runner template
     * @param testPaths the paths to the test files
     * @param opa5Path optional relative path from testsuite to OPA5 HTML page
     * @param journeyNamesForIsolation optional list of journey module paths for isolated runs
     * @private
     */
    private async testSuiteJsGetHandler(
        res: Response | http.ServerResponse,
        next: NextFunction,
        config: CompleteTestConfig,
        initTemplate: string,
        testPaths: string[],
        opa5Path?: string,
        journeyNamesForIsolation?: string[]
    ): Promise<void> {
        const files = await this.project.byGlob(config.init.replace('.js', '.[jt]s'));
        if (files?.length > 0) {
            this.logger.warn(`Script returned at ${config.path} is loaded from the file system.`);
            next();
        } else {
            this.logger.debug(`Serving test route: ${config.init}`);
            const templateConfig: Record<string, unknown> =
                opa5Path && journeyNamesForIsolation?.length
                    ? { testPaths, opa5Path, journeyNames: journeyNamesForIsolation }
                    : { testPaths };
            const js = render(initTemplate, templateConfig);
            this.sendResponse(res, 'application/javascript', 200, js);
        }
    }

    /**
     * If it is part of TestConfig, create a test suite for the test configurations.
     *
     * @param configs test configurations
     * @param id application id from manifest
     * @private
     */
    private async createTestSuite(configs: CompleteTestConfig[], id: string): Promise<void> {
        const testsuiteConfig = configs.find((config) => config.framework === 'Testsuite');
        if (!testsuiteConfig) {
            //silent skip: create a testsuite only if it is explicitly part of the test configuration
            return;
        }
        if (configs.length <= 1) {
            this.logger.warn('Skip testsuite generation. No test frameworks configured.');
            return;
        }
        const testsuite = readFileSync(join(__dirname, '../../templates/test/testsuite.qunit.ejs'), 'utf-8');
        this.logger.debug(`Add route for ${testsuiteConfig.path}`);
        this.router.get(
            testsuiteConfig.path,
            async (_req: EnhancedRequest | connect.IncomingMessage, res: Response | http.ServerResponse) => {
                await this.testSuiteHtmlGetHandler(res, testsuite, testsuiteConfig);
            }
        );

        // Skip generating init route if user provided a custom init script
        if (testsuiteConfig.isCustomInit) {
            this.logger.debug(
                `Skip serving testsuite init script in favor of provided script: ${testsuiteConfig.init}`
            );
            return;
        }

        const qunitConfig = configs.find((c) => c.framework === 'QUnit');
        const opa5Config = configs.find((c) => c.framework === 'OPA5');
        const mergedOpa5Config = opa5Config ? mergeTestConfigDefaults(opa5Config) : undefined;

        const testPaths: string[] = [];
        let opa5Path: string | undefined;
        let journeyNamesForIsolation: string[] | undefined;

        if (qunitConfig) {
            testPaths.push(
                posix.relative(posix.dirname(testsuiteConfig.path), mergeTestConfigDefaults(qunitConfig).path)
            );
        }
        if (mergedOpa5Config) {
            if (mergedOpa5Config.isolateJourneys) {
                try {
                    const journeyFiles = await this.project.byGlob(mergedOpa5Config.pattern);
                    journeyNamesForIsolation = generateImportList(toNamespace(id), journeyFiles, this.utils);
                    opa5Path = posix.relative(posix.dirname(testsuiteConfig.path), mergedOpa5Config.path);
                } catch (e) {
                    this.logger.error(
                        `Failed to discover journey files: ${(e as Error).message}. OPA5 page will be added to testsuite without isolated journeys.`
                    );
                    testPaths.push(posix.relative(posix.dirname(testsuiteConfig.path), mergedOpa5Config.path));
                }
            } else {
                testPaths.push(posix.relative(posix.dirname(testsuiteConfig.path), mergedOpa5Config.path));
            }
        }

        const initTemplate = readFileSync(join(__dirname, '../../templates/test/testsuite.qunit-init.ejs'), 'utf-8');
        this.logger.debug(`Add route for ${testsuiteConfig.init}`);
        this.router.get(
            testsuiteConfig.init,
            async (
                _req: EnhancedRequest | connect.IncomingMessage,
                res: Response | http.ServerResponse,
                next: NextFunction
            ) => {
                await this.testSuiteJsGetHandler(
                    res,
                    next,
                    testsuiteConfig,
                    initTemplate,
                    testPaths,
                    opa5Path,
                    journeyNamesForIsolation
                );
            }
        );
    }

    /**
     * Send a response with the given content type, status and body.
     * Ensure compliance with common APIs in express and connect.
     *
     * @param res the response object
     * @param contentType the content type
     * @param status the response status
     * @param body the response body
     * @private
     */
    private sendResponse(res: Response | http.ServerResponse, contentType: string, status: number, body: string): void {
        res.writeHead(status, {
            'Content-Type': contentType
        });
        res.write(body);
        res.end();
    }

    /**
     * Handler for the GET requests to the HTML of the test runner.
     *
     * @param res the response
     * @param next the next function
     * @param config test configuration
     * @param htmlTemplate the test runner template
     * @param id application id from manifest
     * @param namespace application namespace
     */
    private async testRunnerHtmlGetHandler(
        res: Response | http.ServerResponse,
        next: NextFunction,
        config: CompleteTestConfig,
        htmlTemplate: string,
        id: string,
        namespace: string
    ): Promise<void> {
        this.logger.debug(`Serving test route: ${config.path}`);

        const file = await this.project.byPath(config.path);
        if (file) {
            this.logger.warn(`HTML file returned at ${config.path} is loaded from the file system.`);
            next();
        } else {
            const templateConfig = createTestTemplateConfig(
                config,
                id,
                this.templateConfig.ui5.theme,
                this.utils,
                namespace
            );
            const html = render(htmlTemplate, templateConfig);
            this.sendResponse(res, 'text/html', 200, html);
        }
    }

    /**
     * Handler for the GET requests to the JS of the test runner.
     *
     * @param res the response
     * @param next the next function
     * @param config test configuration
     * @param initTemplate the test runner template
     * @param namespace application namespace
     * @private
     */
    private async testRunnerJsGetHandler(
        res: Response | http.ServerResponse,
        next: NextFunction,
        config: CompleteTestConfig,
        initTemplate: string,
        namespace: string
    ): Promise<void> {
        this.logger.debug(`Serving test init script: ${config.init}`);

        const files = await this.project.byGlob(config.init.replace('.js', '.[jt]s'));
        if (files?.length > 0) {
            this.logger.warn(`Script returned at ${config.path} is loaded from the file system.`);
            next();
        } else {
            const testFiles = await this.project.byGlob(config.pattern);
            if (testFiles.length === 0) {
                this.logger.warn(`No test files found for pattern '${config.pattern}'.`);
            }
            const templateConfig = {
                tests: generateImportList(namespace, testFiles, this.utils),
                isolateJourneys: config.isolateJourneys === true
            };
            const js = render(initTemplate, templateConfig);
            this.sendResponse(res, 'application/javascript', 200, js);
        }
    }

    /**
     * Add routes for html and scripts required for a local test FLP.
     *
     * @param configs test configurations
     * @param id application id from manifest
     */
    private addTestRoutes(configs: CompleteTestConfig[], id: string): void {
        const namespace = this.utils.getProject().getNamespace() ?? toNamespace(id);
        const htmlTemplate = readFileSync(join(__dirname, '../../templates/test/qunit.ejs'), 'utf-8');
        for (const config of configs) {
            // Config is already merged with defaults in constructor
            this.logger.debug(`Add route for ${config.path}`);
            // add route for the *.qunit.html
            this.router.get(
                config.path,
                async (
                    _req: EnhancedRequest | connect.IncomingMessage,
                    res: Response | http.ServerResponse,
                    next: NextFunction
                ) => {
                    await this.testRunnerHtmlGetHandler(res, next, config, htmlTemplate, id, namespace);
                }
            );

            // Skip generating init route if user provided a custom init script
            if (config.isCustomInit) {
                this.logger.debug(`Skip serving test init script in favor of provided script: ${config.init}`);
                continue;
            }

            // add route for the init file
            const initTemplate = readFileSync(join(__dirname, '../../templates/test/qunit-init.ejs'), 'utf-8');
            this.logger.debug(`Add route for ${config.init}`);
            this.router.get(
                config.init,
                async (
                    _req: EnhancedRequest | connect.IncomingMessage,
                    res: Response | http.ServerResponse,
                    next: NextFunction
                ) => {
                    await this.testRunnerJsGetHandler(res, next, config, initTemplate, namespace);
                }
            );
        }
    }

    /**
     * Stores the card manifest files in the webapp folder of the project and updates the application manifest.
     *
     * @param {Request} req - The HTTP request object containing the card manifest data in the body.
     * @param {Response} res - The HTTP response object used to send the response back to the client.
     * @returns {Promise<void>} A promise that resolves when the operation is complete.
     */
    private async storeCardManifestHandler(req: Request, res: Response): Promise<void> {
        try {
            const {
                floorplan,
                localPath,
                fileName = FileName.Manifest,
                manifests
            } = req.body as {
                floorplan: string;
                localPath: string;
                fileName?: string;
                manifests: MultiCardsPayload[];
            };

            // getSourcePath() returns the webapp path directly for all project types
            const webappPath = this.utils.getProject().getSourcePath();
            const projectRoot = dirname(webappPath);

            const fullPath = join(webappPath, localPath);
            const filePath = fileName.endsWith('.json') ? join(fullPath, fileName) : `${join(fullPath, fileName)}.json`;
            const integrationCard = getIntegrationCard(manifests);
            this.fs.write(filePath, JSON.stringify(integrationCard.manifest, null, 2));

            const entitySet = integrationCard.entitySet;
            const sapCardsAp = (this.manifest['sap.cards.ap'] ??= {});
            sapCardsAp.embeds ??= {};
            sapCardsAp.embeds[floorplan] = {
                default: entitySet,
                manifests: {
                    [entitySet]: [
                        {
                            localUri: localPath
                        }
                    ]
                }
            } satisfies ManifestNamespace.EmbedsSettings;

            const appAccess = await createApplicationAccess(projectRoot, this.fs);
            await appAccess.updateManifestJSON(this.manifest, this.fs);
            this.fs.commit(() => this.sendResponse(res, 'text/plain', 201, `Files were updated/created`));
        } catch (error) {
            this.logger.error(`Files could not be created/updated. Error: ${error}`);
            this.sendResponse(res, 'text/plain', 500, 'Files could not be created/updated.');
        }
    }

    /**
     * Adds a route to store card manifest files, the files are stored in the webapp folder of the project.
     * The application manifest.json file is updated with the new card manifests information within the sap.cards.ap.embeds.
     *
     * @returns {Promise<void>} A promise that resolves when the route is added.
     */
    async addStoreCardManifestRoute(): Promise<void> {
        const storeCardManifestPath = posix.join(
            getResourcesPathPrefix(this.utils) ?? '/',
            CARD_GENERATOR_DEFAULT.cardsStore
        );
        this.router.use(storeCardManifestPath, json());
        this.logger.debug(`Add route for ${storeCardManifestPath}`);

        this.router.post(storeCardManifestPath, async (req: Request, res: Response) => {
            await this.storeCardManifestHandler(req, res);
        });
    }

    /**
     * Handles the storage of i18n keys in the i18n file.
     *
     * @param {Request} req - The HTTP request object containing the i18n key-value pairs in the body.
     * @param {Response} res - The HTTP response object used to send the response back to the client.
     * @returns {Promise<void>} A promise that resolves when the operation is complete.
     */
    private async storeI18nKeysHandler(req: Request, res: Response): Promise<void> {
        try {
            const webappPath = this.utils.getProject().getSourcePath();
            const { i18nPath, supportedLocales, fallbackLocale } = this.parseI18nConfig();

            let requestedLocale = (req.query.locale as string) ?? fallbackLocale ?? '';
            if (!requestedLocale && supportedLocales.length > 0) {
                requestedLocale = supportedLocales[0];
            }

            if (requestedLocale && supportedLocales.length > 0 && !supportedLocales.includes(requestedLocale)) {
                this.sendResponse(
                    res,
                    'text/plain',
                    400,
                    `Locale "${requestedLocale}" is not supported. Supported: ${supportedLocales.join(', ')}`
                );
                return;
            }

            const baseFilePath = join(webappPath, i18nPath);
            const filePath = requestedLocale
                ? baseFilePath.replace('.properties', `_${requestedLocale}.properties`)
                : baseFilePath;

            const entries = ((req.body as Array<I18nEntry>) || []).map((entry) => ({
                ...entry,
                annotation: entry.comment ?? entry.annotation
            }));
            await createPropertiesI18nEntries(filePath, entries);
            this.fs.commit(() => this.sendResponse(res, 'text/plain', 201, `i18n file updated.`));
        } catch (error) {
            this.logger.error(`File could not be updated. Error: ${error}`);
            this.sendResponse(res, 'text/plain', 500, 'File could not be updated.');
        }
    }

    /**
     * Parses i18n configuration from manifest and returns path and locale settings.
     *
     * @returns i18n path, supported locales, and fallback locale
     */
    private parseI18nConfig(): { i18nPath: string; supportedLocales: string[]; fallbackLocale: string | undefined } {
        const i18nConfig = this.manifest['sap.app'].i18n;
        let i18nPath = 'i18n/i18n.properties';
        let fallbackLocale: string | undefined;
        let supportedLocales: string[] = [];

        if (typeof i18nConfig === 'string') {
            i18nPath = i18nConfig;
        } else if (typeof i18nConfig === 'object' && i18nConfig !== null) {
            i18nPath = this.getI18nPathFromConfig(i18nConfig);
            supportedLocales = (i18nConfig.supportedLocales as string[]) ?? [];
            fallbackLocale = i18nConfig.fallbackLocale;
        }

        return { i18nPath, supportedLocales, fallbackLocale };
    }

    /**
     * Extracts i18n path from object configuration (bundleName or bundleUrl).
     *
     * @param i18nConfig - The i18n configuration object
     * @returns The resolved i18n path
     */
    private getI18nPathFromConfig(i18nConfig: NonNullable<Exclude<Manifest['sap.app']['i18n'], string>>): string {
        if ('bundleName' in i18nConfig && i18nConfig.bundleName) {
            const appId = this.manifest['sap.app'].id;
            const bundlePath = i18nConfig.bundleName.startsWith(`${appId}.`)
                ? i18nConfig.bundleName.substring(appId.length + 1)
                : i18nConfig.bundleName;
            if ('bundleUrl' in i18nConfig && i18nConfig.bundleUrl) {
                this.logger.info(
                    `Both bundleName and bundleUrl are provided in i18n config. Using bundleName: ${i18nConfig.bundleName}`
                );
            }
            return `${bundlePath.replaceAll('.', '/')}.properties`;
        }
        if ('bundleUrl' in i18nConfig && i18nConfig.bundleUrl) {
            return i18nConfig.bundleUrl;
        }
        return 'i18n/i18n.properties';
    }

    /**
     * Adds a route to store i18n properties in the i18n file.
     * This function updates the i18n file with new properties provided in the request body.
     *
     * @returns {Promise<void>} A promise that resolves when the route is added.
     */
    async addStoreI18nKeysRoute(): Promise<void> {
        const storeI18nKeysPath = posix.join(
            getResourcesPathPrefix(this.utils) ?? '/',
            CARD_GENERATOR_DEFAULT.i18nStore
        );
        this.router.use(storeI18nKeysPath, json());
        this.logger.debug(`Add route for ${storeI18nKeysPath}`);

        this.router.post(storeI18nKeysPath, async (req: Request, res: Response) => {
            await this.storeI18nKeysHandler(req, res);
        });
    }

    /**
     * Initialize the preview for an adaptation project.
     *
     * @param config configuration from the ui5.yaml
     * @param utils middleware utils
     * @throws {Error} in case no manifest.appdescr_variant found
     */
    async initAdp(config: AdpPreviewConfig, utils?: MiddlewareUtils): Promise<void> {
        const variant = await loadAppVariant(this.project, utils);
        const adp = new AdpPreview(config, this.project, this.utils, this.logger as ToolsLogger);
        const layer = await adp.init(variant);

        // CF ADP build path mode: serve built resources directly from build output
        if ('cfBuildPath' in config) {
            const manifest = this.setupCfBuildMode(config.cfBuildPath, adp);
            configureRta(this.rta, layer, variant.id, false, true);
            await this.init(manifest, variant.reference, {}, adp);
            await this.setupAdpCommonHandlers(adp);
            return;
        }

        configureRta(this.rta, layer, variant.id, adp.projectType === AdaptationProjectType.CLOUD_READY);
        const descriptor = adp.descriptor;
        const { name, manifest } = descriptor;
        await this.init(manifest, name, adp.resources, adp);
        const localModuleState = await readLocalModulePaths(this.project, this.logger);
        this.registerLrepFlexDataFilter(adp, localModuleState);
        this.router.use(adp.descriptor.url, adp.proxy.bind(adp));
        await this.setupAdpCommonHandlers(adp);
    }

    /**
     * Setup common ADP middleware and handlers.
     *
     * @param adp AdpPreview instance
     */
    private async setupAdpCommonHandlers(adp: AdpPreview): Promise<void> {
        this.addOnChangeRequestHandler(adp.onChangeRequest.bind(adp));
        this.router.use(json());
        adp.addApis(this.router);
        // Register i18n store route for ADP projects (used by OVP bridge functions)
        await this.addStoreI18nKeysRoute();
    }

    /**
     * Registers a middleware that intercepts LREP flex data responses to apply
     * local workspace overrides: stripping inlined modules for active local files,
     * removing the loadModules pre-fetch flag, injecting correct moduleNames, and
     * suppressing deployed changes for orphaned local files (change record deleted).
     *
     * The local module state is captured once at server startup by `readLocalModulePaths`
     * and is not refreshed during the preview session. If a developer adds, renames, or deletes
     * a local fragment, controller, or change file while the preview is running, the filter will
     * be stale until the server is restarted. This is an intentional trade-off — re-scanning the
     * VFS on every flex-data request would add latency to every preview round-trip.
     *
     * @param adp AdpPreview instance with access to the ABAP service provider
     * @param localModuleState pre-scanned local module state
     */
    private registerLrepFlexDataFilter(adp: AdpPreview, localModuleState: LocalModuleState): void {
        const provider = adp.serviceProvider;
        if (!provider) {
            return;
        }

        if (localModuleState.active.size === 0 && localModuleState.orphaned.size === 0) {
            this.logger.debug('No local module files found — LREP flex data filter not registered');
            return;
        }

        const lrepFlexDataPath = '/sap/bc/lrep/flex/data/';
        this.router.get(`${lrepFlexDataPath}*`, async (req: Request, res: Response, next: NextFunction) => {
            await this.lrepFlexDataFilterHandler(req, res, next, provider, localModuleState);
        });
        this.logger.info(
            `Registered LREP flex data filter for ${localModuleState.active.size} active and ${localModuleState.orphaned.size} orphaned local module(s)`
        );
    }

    /**
     * Handler for LREP flex data requests. Strips inlined modules that exist locally
     * so that UI5 fetches them via HTTP from the local workspace instead.
     *
     * @param req the request
     * @param res the response
     * @param next the next middleware
     * @param provider the ABAP service provider for backend calls
     * @param localModuleState pre-scanned local module state
     */
    private async lrepFlexDataFilterHandler(
        req: Request,
        res: Response,
        next: NextFunction,
        provider: AbapServiceProvider,
        localModuleState: LocalModuleState
    ): Promise<void> {
        try {
            const response = await provider.get(req.url);
            const responseData = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;

            const filtered = stripLocalModulesFromLrepResponse(
                responseData as Record<string, unknown>,
                localModuleState,
                this.logger
            );

            res.status(200).json(filtered);
        } catch (error) {
            this.logger.error(
                `LREP flex data filter failed for '${req.url}' — falling back to unfiltered backend response. Local workspace files may not take effect. Error: ${error?.message ?? error}`
            );
            // Fall through to the next middleware (e.g. backend-proxy-middleware)
            // so that preview remains functional even if filtering fails.
            next();
        }
    }

    /**
     * Setup the CF build path mode for the ADP project.
     *
     * @param cfBuildPath path to the build output folder
     * @param adp AdpPreview instance for proxying manifest requests
     * @returns the manifest
     */
    private setupCfBuildMode(cfBuildPath: string, adp: AdpPreview): Manifest {
        const manifest = readManifestFromBuildPath(cfBuildPath);
        this.router.use(adp.descriptor.url, adp.cfProxy.bind(adp));
        this.router.use('/', serveStatic(cfBuildPath));
        this.logger.info(`Initialized CF ADP with cfBuildPath, serving from ${cfBuildPath}`);
        return manifest;
    }
}

/**
 * Creates an attribute string that can be added to the UI5 bootstrap script of an HTML file.
 *
 * @param config ui5 configuration options
 * @returns attribute string
 */
function serializeUi5Configuration(config: Map<string, string>): string {
    return '\n' + [...config.entries()].map(([name, value]) => `        ${name}="${value}"`).join('\n');
}

/**
 * Configure RTA (Runtime Adaptation) for the FLP sandbox.
 *
 * @param rta RtaConfig instance
 * @param layer UI5 flex layer
 * @param variantId variant identifier
 * @param isCloud whether this is a cloud project
 * @param isCloudFoundry whether this is a Cloud Foundry ADP scenario
 */
function configureRta(
    rta: RtaConfig | undefined,
    layer: UI5FlexLayer,
    variantId: string,
    isCloud: boolean,
    isCloudFoundry?: boolean
): void {
    if (!rta) {
        return;
    }

    rta.layer = layer;
    rta.options = {
        ...rta.options,
        projectId: variantId,
        scenario: 'ADAPTATION_PROJECT',
        isCloud,
        ...(isCloudFoundry !== undefined && { isCloudFoundry })
    };

    for (const editor of rta.endpoints) {
        editor.pluginScript ??= 'open/ux/preview/client/adp/init';
    }
}
