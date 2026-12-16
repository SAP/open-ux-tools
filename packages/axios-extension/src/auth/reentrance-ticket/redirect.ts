import type { Logger } from '@sap-ux/logger';
import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { ConnectionError, TimeoutError } from '../error.js';
import { prettyPrintTimeInMs } from '../../abap/message.js';
import { redirectErrorHtml, redirectSuccessHtml } from '../static.js';
import type { ABAPVirtualHostProvider } from './abap-virtual-host-provider.js';

interface Redirect {
    server: http.Server;
    /**
     * Redirect URL.
     *
     * @param port Port number.
     * @returns Redirect URL.
     */
    redirectUrl(port: number): string;
}

export interface SetupRedirectOptions {
    resolve;
    reject;
    timeout: number;
    backend?: ABAPVirtualHostProvider;
    logoffUrl?: string;
    logger: Logger;
}

/**
 *
 * @param options options object
 * @param options.resolve Callback for when redirect is successful
 * @param options.reject Callback for when redirect fails
 * @param options.timeout timeout in milliseconds
 * @param options.backend backend ABAP System
 * @param options.logoffUrl fallback logoff URL rendered in the success page when no `backend` is provided
 * @param options.logger logger
 * @returns a `Redirect` object
 */
export function setupRedirectHandling({
    resolve,
    reject,
    timeout,
    backend,
    logoffUrl,
    logger
}: SetupRedirectOptions): Redirect {
    const REDIRECT_PATH = `/redirect/${randomBytes(16).toString('hex')}`;

    // eslint-disable-next-line prefer-const
    let server: http.Server;

    const handleTimeout = (): void => {
        server?.close();
        reject(new TimeoutError(`Timeout. Did not get a response within ${prettyPrintTimeInMs(timeout)}`));
    };

    const timer = setTimeout(handleTimeout, timeout);
    server = http.createServer((req, res): void => {
        const reqUrl = new URL(req.url, `http://${req.headers.host}`);
        if (reqUrl.pathname === REDIRECT_PATH) {
            if (timer) {
                clearTimeout(timer);
            }
            const reentranceTicket = reqUrl.searchParams.get('reentrance-ticket')?.toString();
            if (reentranceTicket) {
                logger.debug(`Got reentrance ticket [length: ${reentranceTicket.length}]`);
                const logoffUrlPromise = backend ? backend.logoffUrl() : Promise.resolve(logoffUrl ?? '');
                logoffUrlPromise
                    .then((url) => {
                        res.writeHead(200, { 'Content-Type': 'text/html' });
                        res.end(Buffer.from(redirectSuccessHtml(url)));
                    })
                    .catch(() => {});
                server.close();
                // return the backend for convienience
                resolve({ reentranceTicket, backend });
            } else {
                logger.error('Error getting reentrance ticket');
                logger.debug(req);
                res.writeHead(500, { 'Content-Type': 'text/html' });
                res.end(Buffer.from(redirectErrorHtml()));
                server.close();
                reject(new ConnectionError('Error getting reentrance ticket'));
            }
        }
    });
    // Port 0 (random assignment) makes bind failures nearly impossible, but guard
    // against OS-level errors so they reject immediately rather than hanging to timeout.
    server.on('error', (err) => {
        clearTimeout(timer);
        reject(err);
    });

    return {
        server,
        redirectUrl: (port: number) => `http://localhost:${port}${REDIRECT_PATH}`
    };
}
