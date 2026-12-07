import { jest } from '@jest/globals';
import type { AddressInfo } from 'node:net';
import type http from 'node:http';
import { NullTransport, ToolsLogger } from '@sap-ux/logger';
import nock from 'nock';

const mockOpen = jest.fn<any>();
jest.unstable_mockModule('open', () => ({
    __esModule: true,
    default: mockOpen
}));

const actualRedirect = await import('../../../src/auth/reentrance-ticket/redirect.js');
const mockSetupRedirectHandling = jest.fn<any>();
jest.unstable_mockModule('../../../src/auth/reentrance-ticket/redirect', () => ({
    ...actualRedirect,
    setupRedirectHandling: mockSetupRedirectHandling
}));

const { getReentranceTicket } = await import('../../../src/auth/reentrance-ticket/index.js');

describe('getReentranceTicket()', () => {
    const serverOrigin = 'http://some_url.example';
    const REDIRECT_URL = 'http://redirect_url.example';
    const serverListenSpy = jest.fn();

    beforeEach(() => {
        jest.resetAllMocks();
        let started = false;
        serverListenSpy.mockImplementation((...args: any[]) => {
            const cb = args.find((a: unknown) => typeof a === 'function') as (() => void) | undefined;
            started = true;
            cb?.();
        });
        mockSetupRedirectHandling.mockImplementation(({ resolve, backend }: any) => {
            resolve({ reentranceTicket: 'some_ticket', backend });
            return {
                server: {
                    listen: serverListenSpy,
                    address: () => (started ? ({ port: 42 } as AddressInfo) : null)
                } as unknown as http.Server,
                redirectUrl: () => REDIRECT_URL
            };
        });
        nock(serverOrigin)
            .get('/sap/public/bc/icf/virtualhost')
            .reply(200, { relatedUrls: { API: serverOrigin, UI: serverOrigin } });
    });

    it('sets up a server to listen for the redirect', async () => {
        await getReentranceTicket({
            backendUrl: serverOrigin,
            logger: new ToolsLogger({ transports: [new NullTransport()] })
        });
        expect(serverListenSpy).toHaveBeenCalledTimes(1);
    });

    it("attempts to open URL in user's default browser for SAML login", async () => {
        const result = await getReentranceTicket({
            backendUrl: serverOrigin,
            logger: new ToolsLogger({ transports: [new NullTransport()] })
        });
        expect(mockOpen).toHaveBeenCalledWith(expect.stringContaining(encodeURIComponent(REDIRECT_URL)));
        // default SCENARIO is FTO1 if none provided via env variable
        expect(mockOpen).toHaveBeenCalledWith(expect.stringContaining('FTO1'));
        expect(result).toEqual({ reentranceTicket: 'some_ticket', backend: expect.any(Object) });
    });

    it('Sets scenario from env variable', async () => {
        process.env.FIORI_TOOLS_SCENARIO = 'MYSCENARIO';
        await getReentranceTicket({
            backendUrl: serverOrigin,
            logger: new ToolsLogger({ transports: [new NullTransport()] })
        });
        expect(mockOpen).toHaveBeenCalledWith(expect.stringContaining('MYSCENARIO'));
        delete process.env.FIORI_TOOLS_SCENARIO;
    });
});
