import type { ClientRequest, IncomingMessage, ServerResponse } from 'node:http';
import type { Filter, Options } from 'http-proxy-middleware';
import type { ToolsLogger } from '@sap-ux/logger';
import { getMinimumUI5Version, type Manifest } from '@sap-ux/project-access';
import type { RequestHandler, NextFunction, Request, Response } from 'express';
import type http from 'node:http';
import type { ProxyConfig } from './types.js';
import {
    BOOTSTRAP_LINK,
    BOOTSTRAP_REPLACE_REGEX,
    SANDBOX_LINK,
    SANDBOX_REPLACE_REGEX,
    SANDBOX2_LINK,
    SANDBOX2_REPLACE_REGEX
} from './constants.js';
import type { Url } from 'node:url';
import { t } from '../i18n.js';
import type { Socket } from 'node:net';
import type { UI5ProxyConfig } from '@sap-ux/ui5-config';
import { posix } from 'node:path';
import type { ReaderCollection } from '@ui5/fs';
//eslint-disable-next-line sonarjs/no-implicit-dependencies
import type { MiddlewareParameters } from '@ui5/server';

/**
 * Handler for the proxy response event.
 * Sets an Etag which will be used for re-validation of the cached UI5 sources.
 *
 * @param proxyRes - proxy response object
 * @param etag - ETag for the cached sources, normally the UI5 version
 */
export const proxyResponseHandler = (proxyRes: IncomingMessage, etag: string): void => {
    proxyRes.headers['Etag'] = etag;
    proxyRes.headers['cache-control'] = 'no-cache';
};

/**
 * Handler for the proxy request event.
 * Re-validates the cached UI5 sources based on the ETag.
 * Logs the requests made by the proxy.
 *
 * @param proxyReq - proxy request object
 * @param res - server response object
 * @param etag - Etag of the cached UI5 sources, normally the UI5 version
 */
export const proxyRequestHandler = (proxyReq: ClientRequest, res: ServerResponse, etag: string): void => {
    if (proxyReq.getHeader('if-none-match') === etag) {
        res.statusCode = 304;
        res.end();
    }
};

/**
 * Get user's proxy configuration.
 *
 * @param yamlProxyServer - proxy server config from yaml file
 * @returns User's proxy configuration or undefined
 */
export const getCorporateProxyServer = (yamlProxyServer: string | undefined): string | undefined => {
    let proxyFromArgs: string | undefined;
    process.argv.forEach((arg) => {
        if (arg.match(/proxy=/g)) {
            proxyFromArgs = arg.split('=')[1];
        }
    });

    return (
        proxyFromArgs ||
        process.env.FIORI_TOOLS_PROXY ||
        process.env.http_proxy ||
        process.env.HTTP_PROXY ||
        process.env.https_proxy ||
        process.env.HTTPS_PROXY ||
        process.env.all_proxy ||
        process.env.ALL_PROXY ||
        process.env.npm_config_proxy ||
        process.env.npm_config_https_proxy ||
        yamlProxyServer
    );
};

/**
 * Hides the proxy credentials for displaying the proxy configuration in the console.
 *
 * @param proxy - user's proxy server
 * @returns proxy with hidden credentials for displaying in the console
 */
export const hideProxyCredentials = (proxy: string | undefined): string | undefined => {
    if (proxy) {
        const forwardSlashIndex = proxy.indexOf('//');
        const atIndex = proxy.indexOf('@');

        if (forwardSlashIndex !== -1 && atIndex !== -1) {
            proxy = proxy.replace(proxy.slice(forwardSlashIndex + 2, atIndex), '***:***');
        }
    }

    return proxy;
};

/**
 * Updates the proxy configuration with values from runtime args (highest priority), environment variables or given config value.
 *
 * @param proxyFromConfig - optional proxy string from configuration
 */
export function updateProxyEnv(proxyFromConfig?: string): void {
    let proxyFromArgs: string | undefined;
    process.argv.forEach((arg) => {
        if (arg.match(/proxy=/g)) {
            proxyFromArgs = arg.split('=')[1];
        }
    });

    if (proxyFromArgs || process.env.FIORI_TOOLS_PROXY) {
        process.env['http_proxy'] = proxyFromArgs || process.env.FIORI_TOOLS_PROXY;
        process.env['https_proxy'] = proxyFromArgs || process.env.FIORI_TOOLS_PROXY;
    } else {
        const proxyFromEnv =
            process.env.http_proxy ||
            process.env.HTTP_PROXY ||
            process.env.https_proxy ||
            process.env.HTTPS_PROXY ||
            process.env.all_proxy ||
            process.env.ALL_PROXY;

        // proxy-from-env@2 no longer reads npm_config_*; promote legacy .npmrc proxy into standard vars.
        const legacyNpmProxy = process.env.npm_config_proxy || process.env.npm_config_https_proxy;
        const fallback = proxyFromEnv ? undefined : legacyNpmProxy || proxyFromConfig;
        if (fallback) {
            process.env['http_proxy'] = fallback;
            process.env['https_proxy'] = fallback;
        }
    }
}

/**
 * Returns the name of html file, which is used to preview the application, from the URL.
 *
 * @param url - html request url
 * @returns Name of the html file
 */
export const getHtmlFile = (url: string): string => {
    let html = url;
    if (html.indexOf('?') !== -1) {
        html = html.split('?')[0].replace(/["']/g, '');
    } else if (html.indexOf('#') !== -1) {
        html = html.split('#')[0].replace(/["']/g, '');
    } else {
        html = html.replace(/["']/g, '');
    }

    return html;
};

/**
 * Returns the name of the yaml file, which is used to for the server configuration, from the runtime arguments.
 *
 * @param args - runtime arguments
 * @returns Name of the YAML file
 */
export const getYamlFile = (args: string[]): string => {
    let yaml = 'ui5.yaml';
    const index = args.indexOf('--config') !== -1 ? args.indexOf('--config') : args.indexOf('-c');

    if (index !== -1) {
        yaml = args[index + 1];
    }

    return yaml;
};

/**
 * Sends HTML content as a response.
 * Ensure compliance with common APIs in express and connect.
 *
 * @param res - The http response object
 * @param html - The HTML content
 */
export const sendResponse = (res: (Response | http.ServerResponse) & { _livereload?: boolean }, html: string): void => {
    if (res['_livereload']) {
        res.write(html);
        res.end();
    } else {
        res.writeHead(200, {
            'Content-Type': 'text/html'
        });
        res.write(html);
        res.end();
    }
};

/**
 * Determines which UI5 version to use when previewing the application.
 *
 * @param version ui5 version as defined in the yaml or via cli argument
 * @param log logger for outputing information from where ui5 version config is coming
 * @param manifest optional already loaded manifest.json
 * @returns The UI5 version with which the application will be started
 */
export async function resolveUI5Version(version?: string, log?: ToolsLogger, manifest?: Manifest): Promise<string> {
    let ui5Version: string;
    let ui5VersionInfo: string;
    let ui5VersionLocation: string;

    if (process.env.FIORI_TOOLS_UI5_VERSION || process.env.FIORI_TOOLS_UI5_VERSION === '') {
        ui5Version = process.env.FIORI_TOOLS_UI5_VERSION;
        ui5VersionLocation = 'CLI arguments / Run configuration';
    } else if (version !== undefined) {
        ui5Version = version ? version : '';
        ui5VersionLocation = getYamlFile(process.argv);
    } else {
        ui5Version = (manifest && getMinimumUI5Version(manifest)) || '';
        ui5VersionLocation = 'manifest.json';
    }

    if (log) {
        ui5VersionInfo = ui5Version ? ui5Version : 'latest';
        log.info(t('info.ui5VersionSource', { version: ui5VersionInfo, source: ui5VersionLocation }));
    }

    return ui5Version;
}

/**
 * Injects the absolute UI5 urls into the html file, which is used to preview the application.
 *
 * @param originalHtml - the content of the html file
 * @param ui5Configs - the configuration of the ui5-proxy-middleware
 * @returns The modified html file content
 */
export function injectUI5Url(originalHtml: string, ui5Configs: ProxyConfig[]): string {
    let html = originalHtml;
    for (const ui5Config of ui5Configs) {
        const ui5Host = ui5Config.url.replace(/\/$/, '');
        const ui5Url = ui5Config.version ? `${ui5Host}/${ui5Config.version}` : ui5Host;

        if (ui5Config.path === '/resources') {
            const resourcesUrl = `src="${ui5Url}/${BOOTSTRAP_LINK}"`;
            html = html.replace(BOOTSTRAP_REPLACE_REGEX, resourcesUrl);
            //replace sandbox2 url as this is now part of /resources
            const flpSandbox2Url = `src="${ui5Url}/${SANDBOX2_LINK}"`;
            html = html.replace(SANDBOX2_REPLACE_REGEX, flpSandbox2Url);
        }

        if (ui5Config.path === '/test-resources') {
            const flpSandboxUrl = `src="${ui5Url}/${SANDBOX_LINK}"`;
            html = html.replace(SANDBOX_REPLACE_REGEX, flpSandboxUrl);
            //replace sandbox2 url here as well although this is no longer part of /test-resources to be backwards compatible
            const flpSandbox2Url = `src="${ui5Url}/${SANDBOX2_LINK}"`;
            html = html.replace(SANDBOX2_REPLACE_REGEX, flpSandbox2Url);
        }
    }
    return html;
}

/**
 * Injects scripts into the html file, which is used to preview the application.
 *
 * @param req - the http request object
 * @param res - the http response object
 * @param next - the next function, used to forward the request to the next available handler
 * @param ui5Configs - the UI5 configuration of the ui5-proxy-middleware
 * @param rootProject - the root project
 * @param logger - logger to be used
 */
export const injectScripts = async (
    req: Request,
    res: Response,
    next: NextFunction,
    ui5Configs: ProxyConfig[],
    rootProject: ReaderCollection,
    logger?: ToolsLogger
): Promise<void> => {
    try {
        const htmlFileName = getHtmlFile(req.url);
        const files = await rootProject.byGlob(`**/${htmlFileName}`);
        if (files.length === 0) {
            logger?.warn('No HTML file found for direct load injection.');
            next();
        } else {
            const originalHtml = await files[0].getString();
            const html = injectUI5Url(originalHtml, ui5Configs);
            sendResponse(res, html);
        }
    } catch (error) {
        next(error);
    }
};

/**
 * Filters comressed html files from UI5 CDN.
 * Avoid ERR_CONTENT_DECODING_FAILED on http request for gzip'd html files.
 * e.g. /test-resources/sap/ui/qunit/testrunner.html?testpage=%2Ftest%2Ftestsuite.qunit.html&autostart=true.
 *
 * @param _pathname - the request path
 * @param req - the http request object
 * @returns True, indicating that the request should be proxied
 */
export const filterCompressedHtmlFiles = (_pathname: string, req: IncomingMessage): boolean => {
    const acceptHeader = req.headers['accept'] || '';
    if (
        req.headers['accept-encoding'] &&
        (acceptHeader.includes('text/html') || acceptHeader.includes('application/xhtml+xml'))
    ) {
        delete req.headers['accept-encoding']; // Don't accept compressed html files from ui5 CDN
    }
    return true;
};

/**
 * Filter to exclude internal paths from being proxied.
 *
 * @param utils middleware utilities
 * @returns true if the path should be proxied, false otherwise
 */
export function filterExcludeComponentNamespace(
    utils?: MiddlewareParameters<UI5ProxyConfig>['middlewareUtil']
): Extract<Filter<IncomingMessage>, Function> | undefined {
    if (typeof utils !== 'object' || utils.getProject?.()?.getType?.() !== 'component') {
        return undefined;
    }
    const namespace = utils.getProject().getNamespace();
    if (!namespace) {
        return undefined;
    }
    const prefixTypes = ['/test-resources', '/resources'] as const;
    const excludedPaths: string[] = [];
    for (const prefixType of prefixTypes) {
        excludedPaths.push(posix.join(`${prefixType}`, namespace));
    }

    return (pathname: string, _req: IncomingMessage): boolean => {
        return !excludedPaths.some((excluded) => pathname === excluded || pathname.startsWith(excluded + '/'));
    };
}

/**
 * Specifically handling errors due to undefined and empty errors.
 *
 * @param err the error thrown when proxying the request or processing the response
 * @param req request causing the error
 * @param logger logger instance
 * @param _res (not used)
 * @param _target (not used)
 */
export function proxyErrorHandler(
    err: Error & { code?: string },
    req: IncomingMessage & { next?: Function; originalUrl?: string },
    logger: ToolsLogger,
    _res?: ServerResponse | Socket,
    _target?: string | Partial<Url>
): void {
    if (err && err.stack?.toLowerCase() !== 'error') {
        if (typeof req.next === 'function') {
            req.next(err);
        } else {
            throw err;
        }
    } else {
        logger.debug(t('error.noCodeError', { error: JSON.stringify(err, null, 2), request: req.originalUrl }));
    }
}

/**
 * Adjust UI5 bootstrap URLs to load directly from UI5 CDN.
 *
 * @param ui5Configs the UI5 configuration of the ui5-proxy-middleware
 * @param rootProject the project root
 * @param logger logger to be used when running the middleware
 * @returns RequestHandler to adjust bootstraps
 */
export function directLoadProxy(
    ui5Configs: ProxyConfig[],
    rootProject: ReaderCollection,
    logger: ToolsLogger
): RequestHandler {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            await injectScripts(req, res, next, ui5Configs, rootProject, logger);
        } catch (error) {
            logger.error(error);
            next(error);
        }
    };
}

/**
 * Create a rewrite based on the provided configuration.
 * This will either replace the configured path with the provided pathReplace value or
 * will prepend the UI5 version to the path.
 * It also ensures that the path from the http-proxy-middleware starts with the
 * config path in case of nested router instances.
 *
 * @param config proxy configuration
 * @param ui5Ver UI5 version string
 * @returns a path rewrite
 */
export function getPathRewrite(config: ProxyConfig, ui5Ver: string): Options['pathRewrite'] {
    if (config.pathReplace) {
        // Remove trailing slash from pathReplace if present
        const sanitizedPathReplace = config.pathReplace?.replace(/\/$/, '');
        return (path: string) =>
            path.startsWith(config.path)
                ? path.replace(config.path, sanitizedPathReplace)
                : sanitizedPathReplace + path;
    }
    return (path: string) => (path.startsWith(config.path) ? ui5Ver + path : ui5Ver + config.path + path);
}
