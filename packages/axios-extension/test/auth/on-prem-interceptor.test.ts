import { jest } from '@jest/globals';
import nock from 'nock';

const mockGetOnPremReentranceTicket = jest.fn();
jest.unstable_mockModule('../../src/auth/reentrance-ticket/on-prem', () => ({
    getOnPremReentranceTicket: mockGetOnPremReentranceTicket,
    probeOnPremReentranceTicket: jest.fn()
}));

const { AbapServiceProvider } = await import('../../src/abap/index.js');
const { attachOnPremReentranceTicketAuthInterceptor } = await import('../../src/auth/index.js');

describe('attachOnPremReentranceTicketAuthInterceptor', () => {
    beforeEach(() => {
        nock.cleanAll();
        jest.clearAllMocks();
    });

    it('rejects with descriptive error when provider has no baseURL', async () => {
        const provider = new AbapServiceProvider({});
        attachOnPremReentranceTicketAuthInterceptor({ provider });
        await expect(provider.get('/test')).rejects.toThrow('provider baseURL is not configured');
    });

    it('attaches MYSAPSSO2 and x-sap-security-session headers to the request', async () => {
        const provider = new AbapServiceProvider({ baseURL: 'http://on-prem.example' });
        mockGetOnPremReentranceTicket.mockResolvedValue({ reentranceTicket: 'ticket-xyz' });
        nock('http://on-prem.example')
            .matchHeader('mysapsso2', 'ticket-xyz')
            .matchHeader('x-sap-security-session', 'create')
            .get('/test')
            .reply(200, {});

        attachOnPremReentranceTicketAuthInterceptor({ provider });
        await provider.get('/test');

        expect(mockGetOnPremReentranceTicket).toHaveBeenCalledWith(
            expect.objectContaining({ systemUrl: 'http://on-prem.example' })
        );
    });

    it('ejects the interceptor after a successful ticket fetch so subsequent requests do not re-open the browser', async () => {
        const provider = new AbapServiceProvider({ baseURL: 'http://on-prem.example' });
        mockGetOnPremReentranceTicket.mockResolvedValue({ reentranceTicket: 'test-ticket' });
        nock('http://on-prem.example').get('/test').twice().reply(200, {});

        attachOnPremReentranceTicketAuthInterceptor({ provider });

        await provider.get('/test'); // triggers interceptor — fetches ticket
        mockGetOnPremReentranceTicket.mockClear();

        await provider.get('/test'); // interceptor should be ejected — no second browser flow
        expect(mockGetOnPremReentranceTicket).not.toHaveBeenCalled();
    });

    it('ejects the interceptor after a failed ticket fetch so subsequent requests do not re-open the browser', async () => {
        const provider = new AbapServiceProvider({ baseURL: 'http://on-prem.example' });
        mockGetOnPremReentranceTicket.mockRejectedValue(new Error('SSO failed'));
        nock('http://on-prem.example').get('/test').twice().reply(200, {});

        attachOnPremReentranceTicketAuthInterceptor({ provider });

        await expect(provider.get('/test')).rejects.toThrow('SSO failed');
        mockGetOnPremReentranceTicket.mockClear();

        await provider.get('/test'); // interceptor should be ejected — no browser retry
        expect(mockGetOnPremReentranceTicket).not.toHaveBeenCalled();
    });
});
