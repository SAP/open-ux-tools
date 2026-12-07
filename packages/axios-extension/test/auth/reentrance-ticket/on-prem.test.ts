import { jest } from '@jest/globals';
import { NullTransport, ToolsLogger } from '@sap-ux/logger';
import nock from 'nock';

const mockOpen = jest.fn<any>();
jest.unstable_mockModule('open', () => ({
    __esModule: true,
    default: mockOpen
}));

const mockSetupRedirectHandling = jest.fn<any>();
const actualRedirect = await import('../../../src/auth/reentrance-ticket/redirect.js');
jest.unstable_mockModule('../../../src/auth/reentrance-ticket/redirect', () => ({
    ...actualRedirect,
    setupRedirectHandling: mockSetupRedirectHandling
}));

const { probeOnPremReentranceTicket, getOnPremReentranceTicket } =
    await import('../../../src/auth/reentrance-ticket/on-prem.js');

const SYSTEM = 'http://on-prem.example';
const ADT_PATH = '/sap/bc/adt/core/http/reentranceticket';
const logger = new ToolsLogger({ transports: [new NullTransport()] });

describe('probeOnPremReentranceTicket()', () => {
    beforeEach(() => {
        nock.cleanAll();
        jest.resetAllMocks();
    });

    it('throws on 404', async () => {
        nock(SYSTEM).get(ADT_PATH).reply(404);
        await expect(probeOnPremReentranceTicket(SYSTEM)).rejects.toThrow('404');
    });

    it('does not throw on 401', async () => {
        nock(SYSTEM).get(ADT_PATH).reply(401);
        await expect(probeOnPremReentranceTicket(SYSTEM)).resolves.toBeUndefined();
    });

    it('throws on network error', async () => {
        nock(SYSTEM).get(ADT_PATH).replyWithError('connection refused');
        await expect(probeOnPremReentranceTicket(SYSTEM)).rejects.toThrow('connection refused');
    });

    it('does not throw on 200', async () => {
        nock(SYSTEM).get(ADT_PATH).reply(200);
        await expect(probeOnPremReentranceTicket(SYSTEM)).resolves.toBeUndefined();
    });

    it('appends sap-client to probe URL when client provided', async () => {
        nock(SYSTEM).get(`${ADT_PATH}?sap-client=100`).reply(200);
        await expect(probeOnPremReentranceTicket(SYSTEM, '100')).resolves.toBeUndefined();
    });

    it('does not append sap-client when client is empty string', async () => {
        nock(SYSTEM).get(ADT_PATH).reply(200);
        await expect(probeOnPremReentranceTicket(SYSTEM, '')).resolves.toBeUndefined();
    });

    it('throws on 500 (unexpected server error)', async () => {
        nock(SYSTEM).get(ADT_PATH).reply(500);
        await expect(probeOnPremReentranceTicket(SYSTEM)).rejects.toThrow();
    });

    it('throws on 503', async () => {
        nock(SYSTEM).get(ADT_PATH).reply(503);
        await expect(probeOnPremReentranceTicket(SYSTEM)).rejects.toThrow();
    });

    it('respects caller-supplied timeout parameter', async () => {
        nock(SYSTEM).get(ADT_PATH).reply(200);
        await expect(probeOnPremReentranceTicket(SYSTEM, undefined, undefined, 1000)).resolves.toBeUndefined();
    });
});

describe('getOnPremReentranceTicket()', () => {
    const REDIRECT_URL = 'http://localhost:42/redirect';

    beforeEach(() => {
        nock.cleanAll();
        jest.resetAllMocks();
        nock(SYSTEM).get(ADT_PATH).reply(200);
        mockSetupRedirectHandling.mockImplementation(({ resolve }: any) => {
            resolve({ reentranceTicket: 'ticket123', backend: undefined });
            return {
                server: (() => {
                    let started = false;
                    return {
                        listen: jest.fn((...args: any[]) => {
                            const cb = args.find((a: unknown) => typeof a === 'function') as (() => void) | undefined;
                            started = true;
                            cb?.();
                        }),
                        address: jest.fn(() => (started ? { port: 42 } : null))
                    };
                })(),
                redirectUrl: () => REDIRECT_URL
            };
        });
    });

    it('opens browser URL containing the ADT endpoint', async () => {
        await getOnPremReentranceTicket({ systemUrl: SYSTEM, logger });
        expect(mockOpen).toHaveBeenCalledWith(expect.stringContaining(ADT_PATH));
    });

    it('does not include scenario param in browser URL', async () => {
        await getOnPremReentranceTicket({ systemUrl: SYSTEM, logger });
        expect(mockOpen).not.toHaveBeenCalledWith(expect.stringContaining('scenario'));
    });

    it('appends sap-client to browser URL when client provided', async () => {
        nock.cleanAll();
        nock(SYSTEM).get(`${ADT_PATH}?sap-client=100`).reply(200);
        await getOnPremReentranceTicket({ systemUrl: SYSTEM, client: '100', logger });
        expect(mockOpen).toHaveBeenCalledWith(expect.stringContaining('sap-client=100'));
    });

    it('does not append sap-client to browser URL when client absent', async () => {
        await getOnPremReentranceTicket({ systemUrl: SYSTEM, logger });
        expect(mockOpen).not.toHaveBeenCalledWith(expect.stringContaining('sap-client'));
    });

    it('returns the reentrance ticket', async () => {
        const result = await getOnPremReentranceTicket({ systemUrl: SYSTEM, logger });
        expect(result).toEqual({ reentranceTicket: 'ticket123' });
    });

    it('throws when probe returns 404', async () => {
        nock.cleanAll();
        nock(SYSTEM).get(ADT_PATH).reply(404);
        await expect(getOnPremReentranceTicket({ systemUrl: SYSTEM, logger })).rejects.toThrow('404');
        expect(mockOpen).not.toHaveBeenCalled();
    });

    it('URL-encodes redirect-url in browser URL', async () => {
        await getOnPremReentranceTicket({ systemUrl: SYSTEM, logger });
        expect(mockOpen).toHaveBeenCalledWith(
            expect.stringContaining(`redirect-url=${encodeURIComponent(REDIRECT_URL)}`)
        );
    });

    it('passes caller timeout to setupRedirectHandling', async () => {
        await getOnPremReentranceTicket({ systemUrl: SYSTEM, logger, timeout: 12000 });
        expect(mockSetupRedirectHandling).toHaveBeenCalledWith(expect.objectContaining({ timeout: 12000 }));
    });

    it('logoffUrl passed to redirect handler has no double-slash when systemUrl has trailing slash', async () => {
        nock.cleanAll();
        nock(SYSTEM).get(ADT_PATH).reply(200);
        await getOnPremReentranceTicket({ systemUrl: `${SYSTEM}/`, logger });
        expect(mockSetupRedirectHandling).toHaveBeenCalledWith(
            expect.objectContaining({ logoffUrl: `${SYSTEM}/sap/public/bc/icf/logoff` })
        );
    });
});
