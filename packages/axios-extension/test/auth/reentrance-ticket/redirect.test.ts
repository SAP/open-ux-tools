import http from 'node:http';
import type { SetupRedirectOptions } from '../../../src/auth/reentrance-ticket/redirect.js';
import { setupRedirectHandling } from '../../../src/auth/reentrance-ticket/redirect.js';
import { ABAPVirtualHostProvider } from '../../../src/auth/reentrance-ticket/abap-virtual-host-provider.js';
import { NullTransport, ToolsLogger } from '@sap-ux/logger';
import { ConnectionError, TimeoutError } from '../../../src/auth/index.js';
import request from 'supertest';
import nock from 'nock';

describe('setupRedirectHandling()', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        jest.resetAllMocks();
        // nock 15 uses @mswjs/interceptors which intercepts socket-level connections,
        // including connections to locally-started test servers. Deactivate to allow
        // supertest to connect to the redirect handler server without interference.
        if (nock.isActive()) {
            nock.restore();
        }
    });

    afterEach(() => {
        if (!nock.isActive()) {
            nock.activate();
        }
    });

    afterAll(() => {
        jest.useRealTimers();
    });

    // Convenience function to call setupRedirectHandling with defaults
    const setup = (options: Partial<SetupRedirectOptions> = {}) =>
        setupRedirectHandling({
            resolve: jest.fn(),
            reject: jest.fn(),
            timeout: 1,
            backend: options.backend !== undefined ? options.backend : new ABAPVirtualHostProvider('http://backend'),
            logger: new ToolsLogger({
                transports: [new NullTransport()]
            }),
            ...options
        });

    it('calls reject with a timeout error if no response within configured time', () => {
        const TIMEOUT = 42;
        const rejectCallback = jest.fn();
        const resolveCallback = jest.fn();

        setup({
            timeout: TIMEOUT,
            reject: rejectCallback,
            resolve: rejectCallback
        });

        jest.advanceTimersByTime(TIMEOUT);
        expect(resolveCallback).not.toHaveBeenCalled();
        expect(rejectCallback).toHaveBeenCalledTimes(1);
        expect(rejectCallback).toHaveBeenCalledWith(expect.any(TimeoutError));
    });

    // Convenience function to extract the redirect path from the full redirect url
    const redirectPath = (redirectUrlGenerator: (port: number) => string): string => {
        return new URL(redirectUrlGenerator(42)).pathname;
    };

    it('returns an HTML page on successful redirection', async () => {
        const { server, redirectUrl } = setup();
        const response = await request(server).get(redirectPath(redirectUrl));
        expect(response.headers['content-type']).toContain('text/html');
    });

    it('calls resolve() with the reentrance ticket', async () => {
        const uiHostNameSpy = jest
            .spyOn(ABAPVirtualHostProvider.prototype, `uiHostname`)
            .mockResolvedValue('http://backend');
        const rejectCallback = jest.fn();
        const resolveCallback = jest.fn();
        const REENTRANCE_TICKET = 'reentrance_ticket';

        const { server, redirectUrl } = setup({ resolve: resolveCallback, reject: rejectCallback });
        await request(server).get(`${redirectPath(redirectUrl)}?reentrance-ticket=${REENTRANCE_TICKET}`);
        expect(rejectCallback).not.toHaveBeenCalled();
        expect(resolveCallback).toHaveBeenCalledTimes(1);
        expect(resolveCallback).toHaveBeenCalledWith(expect.objectContaining({ reentranceTicket: REENTRANCE_TICKET }));
    });

    it('calls resolve() with the with backend (virtual host provider)', async () => {
        const backedUrl = 'https://backend';
        const backendUiHost = 'https://backend-ui-host';
        const rejectCallback = jest.fn();
        const resolveCallback = jest.fn();
        const uiHostNameSpy = jest
            .spyOn(ABAPVirtualHostProvider.prototype, `uiHostname`)
            .mockResolvedValue(backendUiHost);

        const REENTRANCE_TICKET = 'reentrance_ticket';

        const { server, redirectUrl } = setup({
            resolve: resolveCallback,
            reject: rejectCallback,
            backend: new ABAPVirtualHostProvider(backedUrl)
        });
        await request(server).get(`${redirectPath(redirectUrl)}?reentrance-ticket=${REENTRANCE_TICKET}`);

        expect(rejectCallback).not.toHaveBeenCalled();
        expect(resolveCallback).toHaveBeenCalledTimes(1);
        expect(uiHostNameSpy).toHaveBeenCalled();
    });

    it('calls reject() when reentrance ticket is missing', async () => {
        const rejectCallback = jest.fn();
        const resolveCallback = jest.fn();
        const backedUrl = 'https://backend';

        const { server, redirectUrl } = setup({
            resolve: resolveCallback,
            reject: rejectCallback,
            backend: new ABAPVirtualHostProvider(backedUrl)
        });
        await request(server).get(redirectPath(redirectUrl));

        expect(resolveCallback).not.toHaveBeenCalled();
        expect(rejectCallback).toHaveBeenCalledTimes(1);
        expect(rejectCallback).toHaveBeenCalledWith(expect.any(ConnectionError));
    });

    it('returns an HTTP Server', () => {
        const { server } = setup();

        expect(server).toBeInstanceOf(http.Server);
    });

    it('redirectUrl() returns a valid URL', () => {
        const isValidUrl = (url: string): boolean => {
            try {
                const result = new URL(url);
                expect(result).toBeDefined();
            } catch (e) {
                if (e?.code === 'ERR_INVALID_URL') {
                    return false;
                }
            }
            return true;
        };

        const { redirectUrl } = setup();
        expect(isValidUrl(redirectUrl(42))).toBeTruthy();
    });

    it('resolves with undefined backend and uses logoffUrl when no backend provided', async () => {
        const resolveCallback = jest.fn();
        const REENTRANCE_TICKET = 'ticket_no_backend';
        const LOGOFF_URL = 'http://on-prem.example/sap/public/bc/icf/logoff';

        const { server, redirectUrl } = setupRedirectHandling({
            resolve: resolveCallback,
            reject: jest.fn(),
            timeout: 1000,
            logoffUrl: LOGOFF_URL,
            logger: new ToolsLogger({ transports: [new NullTransport()] })
        });
        await request(server).get(`${new URL(redirectUrl(42)).pathname}?reentrance-ticket=${REENTRANCE_TICKET}`);

        expect(resolveCallback).toHaveBeenCalledTimes(1);
        expect(resolveCallback).toHaveBeenCalledWith(
            expect.objectContaining({ reentranceTicket: REENTRANCE_TICKET, backend: undefined })
        );
    });
});
