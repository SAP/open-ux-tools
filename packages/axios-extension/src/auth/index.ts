import { AxiosHeaders } from 'axios';
import type { Axios, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import type { ServiceProvider } from '../base/service-provider.js';
import { getReentranceTicket } from './reentrance-ticket/index.js';
import { getOnPremReentranceTicket } from './reentrance-ticket/on-prem.js';
import type { AbapServiceProvider } from '../abap/abap-service-provider.js';
import type { ServiceInfo } from '@sap-ux/btp-utils';
import type { RefreshTokenChanged } from './uaa.js';
import { Uaa } from './uaa.js';

export * from './connection.js';
export * from './error.js';

export type { ServiceInfo } from '@sap-ux/btp-utils';
export type { RefreshTokenChanged } from './uaa.js';
export { Uaa } from './uaa.js';

/**
 * @param provider Basic Auth Provider
 */
export function attachBasicAuthInterceptor(provider: Axios): void {
    const oneTimeInterceptorId = provider.interceptors.response.use((response: AxiosResponse) => {
        delete provider.defaults.auth;
        provider.interceptors.response.eject(oneTimeInterceptorId);
        return response;
    });
}

/**
 * @param provider  Abap Service Provider
 * @param service Service Information
 * @param refreshToken refreshToken
 * @param refreshTokenUpdateCb refreshTokenUpdate callback function
 */
export function attachUaaAuthInterceptor(
    provider: AbapServiceProvider,
    service: ServiceInfo,
    refreshToken?: string,
    refreshTokenUpdateCb?: RefreshTokenChanged
): void {
    const uaa = new Uaa(service, provider.log);
    let token: string;
    const getToken = async (): Promise<string> => {
        return service.uaa?.username
            ? await uaa.getAccessTokenWithClientCredentials()
            : await uaa.getAccessToken(refreshToken, refreshTokenUpdateCb);
    };

    // provide function to fetch user info from UAA if needed
    provider.user = async () => {
        token = token ?? (await getToken());
        return uaa.getUserInfo(token);
    };

    provider.interceptors.request.use(async (request: InternalAxiosRequestConfig) => {
        token = token ?? (await getToken());
        // add token as auth header
        request.headers = request.headers ?? new AxiosHeaders();
        request.headers.authorization = `bearer ${token}`;

        return request;
    });
}

/**
 * Get the reentrace ticket from the backend and add it to the header.
 *
 * @param options options
 * @param options.provider an instance of an ABAP service provider
 */
export function attachReentranceTicketAuthInterceptor({ provider }: { provider: ServiceProvider }): void {
    /* This cannot be a const like eslint claims */
    /* eslint-disable prefer-const */
    let oneTimeInterceptorId: number;
    const ejectCallback = () => provider.interceptors.request.eject(oneTimeInterceptorId);
    oneTimeInterceptorId = provider.interceptors.request.use(
        getReentranceTicketAuthInterceptor({ provider, ejectCallback })
    );
}

/**
 * Get the interceptor that fetches and uses reentrance tickets from the backend.
 *
 * @param options options
 * @param options.provider an instance of an ABAP service provider
 * @param options.ejectCallback  eject Callback Function
 * @returns the interceptor function to fetch and use reentrace tickets
 */
export function getReentranceTicketAuthInterceptor({
    provider,
    ejectCallback
}: {
    provider: ServiceProvider;
    ejectCallback: () => void;
}): (request: InternalAxiosRequestConfig) => Promise<InternalAxiosRequestConfig<any>> {
    return async (request: InternalAxiosRequestConfig) => {
        const { reentranceTicket, backend } = await getReentranceTicket({
            backendUrl: provider.defaults.baseURL,
            logger: provider.log
        });
        // Update the base host (provided system url) to the API host for subsequent calls as only this should be used with re-entrance tickets to generate a secure session
        provider.defaults.baseURL = (await backend?.apiHostname()) ?? provider.defaults.baseURL;
        request.headers = request.headers ?? new AxiosHeaders();
        request.headers.MYSAPSSO2 = reentranceTicket;
        // Request a secure session using the reentrance token
        request.headers['x-sap-security-session'] = 'create';
        // remove this interceptor since it is not needed anymore
        ejectCallback();
        return request;
    };
}

/**
 * Get the reentrance ticket from an on-premise ABAP system and add it to the request headers.
 *
 * @param options options
 * @param options.provider an instance of an ABAP service provider
 * @param options.client optional SAP client
 */
export function attachOnPremReentranceTicketAuthInterceptor({
    provider,
    client
}: {
    provider: AbapServiceProvider;
    client?: string;
}): void {
    /* This cannot be a const like eslint claims */

    let oneTimeInterceptorId: number;
    const ejectCallback = () => provider.interceptors.request.eject(oneTimeInterceptorId);
    oneTimeInterceptorId = provider.interceptors.request.use(async (request: InternalAxiosRequestConfig) => {
        const baseURL = provider.defaults.baseURL;
        if (!baseURL) {
            throw new Error('provider baseURL is not configured');
        }
        const { reentranceTicket } = await getOnPremReentranceTicket({
            systemUrl: baseURL,
            client,
            logger: provider.log,
            httpsAgent: provider.defaults.httpsAgent
        });
        request.headers = request.headers ?? new AxiosHeaders();
        request.headers.MYSAPSSO2 = reentranceTicket;
        request.headers['x-sap-security-session'] = 'create';
        ejectCallback();
        return request;
    });
}
