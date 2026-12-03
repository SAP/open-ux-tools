import { jest } from '@jest/globals';

const mockGetOnPremReentranceTicket = jest.fn();
jest.unstable_mockModule('../../src/auth/reentrance-ticket/on-prem', () => ({
    getOnPremReentranceTicket: mockGetOnPremReentranceTicket,
    probeOnPremReentranceTicket: jest.fn()
}));

const { AbapServiceProvider } = await import('../../src/abap/index.js');
const { attachOnPremReentranceTicketAuthInterceptor } = await import('../../src/auth/index.js');

describe('attachOnPremReentranceTicketAuthInterceptor', () => {
    it('rejects with descriptive error when provider has no baseURL', async () => {
        const provider = new AbapServiceProvider({});
        attachOnPremReentranceTicketAuthInterceptor({ provider });
        await expect(provider.get('/test')).rejects.toThrow('provider baseURL is not configured');
    });
});
