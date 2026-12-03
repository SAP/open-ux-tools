import type { Logger } from '@sap-ux/logger';
import type { AddressInfo } from 'node:net';
import axios from 'axios';
import open from 'open';
import { defaultTimeout } from '../connection.js';
import { setupRedirectHandling } from './redirect.js';

const ADT_REENTRANCE_ENDPOINT = '/sap/bc/adt/core/http/reentranceticket';

/**
 * Probes the on-premise ADT reentrance ticket endpoint to verify it is activated in SICF.
 * Throws on 404 (not activated) or any network/timeout error.
 *
 * @param systemUrl base URL of the on-premise ABAP system
 * @param client optional SAP client — appended as ?sap-client=### when provided and non-empty
 * @param httpsAgent optional HTTPS agent — pass the provider's agent to honour its TLS settings
 */
export async function probeOnPremReentranceTicket(
    systemUrl: string,
    client?: string,
    httpsAgent?: object
): Promise<void> {
    const url = new URL(ADT_REENTRANCE_ENDPOINT, systemUrl);
    if (client) {
        url.searchParams.set('sap-client', client);
    }
    await axios.get(url.href, { timeout: 5000, validateStatus: (s) => s !== 404, httpsAgent });
}

/**
 * Obtains a reentrance ticket from an on-premise ABAP system via browser-based SSO.
 * Uses the ADT endpoint directly — no virtual host resolution, no scenario param.
 *
 * @param root0 options
 * @param root0.systemUrl base URL of the on-premise ABAP system
 * @param root0.client optional SAP client — forwarded in browser URL and session request
 * @param root0.logger logger instance
 * @param root0.timeout timeout in milliseconds for the browser redirect flow
 * @param root0.httpsAgent optional HTTPS agent — pass the provider's agent to honour its TLS settings
 */
export async function getOnPremReentranceTicket({
    systemUrl,
    client,
    logger,
    timeout = defaultTimeout,
    httpsAgent
}: {
    systemUrl: string;
    client?: string;
    logger: Logger;
    timeout?: number;
    httpsAgent?: object;
}): Promise<{ reentranceTicket: string }> {
    await probeOnPremReentranceTicket(systemUrl, client, httpsAgent);

    return new Promise((resolve, reject) => {
        const logoffUrl = `${systemUrl}/sap/public/bc/icf/logoff`;
        const { server, redirectUrl } = setupRedirectHandling({ resolve, reject, timeout, logoffUrl, logger });
        server.listen(0, '127.0.0.1', () => {
            const redirectPort = (server.address() as AddressInfo).port;

            const browserUrl = new URL(ADT_REENTRANCE_ENDPOINT, systemUrl);
            browserUrl.searchParams.set('redirect-url', redirectUrl(redirectPort));
            if (client) {
                browserUrl.searchParams.set('sap-client', client);
            }

            open(browserUrl.href)?.catch((error) => logger.error(error));
        });
    });
}
