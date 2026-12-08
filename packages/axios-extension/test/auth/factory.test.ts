import { jest } from '@jest/globals';

const actualAuth = await import('../../src/auth/index.js');
const mockAttachReentranceTicketAuthInterceptor = jest.fn(actualAuth.attachReentranceTicketAuthInterceptor);
const mockAttachOnPremReentranceTicketAuthInterceptor = jest.fn();
jest.unstable_mockModule('../../src/auth', () => ({
    ...actualAuth,
    attachReentranceTicketAuthInterceptor: mockAttachReentranceTicketAuthInterceptor,
    attachOnPremReentranceTicketAuthInterceptor: mockAttachOnPremReentranceTicketAuthInterceptor
}));

const { AbapServiceProvider } = await import('../../src/abap/index.js');
const { AbapCloudEnvironment, createForAbapOnCloud, createForAbapOnPremWithReentranceTicket } =
    await import('../../src/factory.js');

describe('createForAbapCloud', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('returns an AbapServiceProvider instance', () => {
        expect(
            createForAbapOnCloud({ environment: AbapCloudEnvironment.EmbeddedSteampunk, url: 'someUrl' })
        ).toBeInstanceOf(AbapServiceProvider);
    });

    it('adds reentrace ticket interceptor', () => {
        const reentraceTicketInterceptorSpy = mockAttachReentranceTicketAuthInterceptor;
        expect(
            createForAbapOnCloud({ environment: AbapCloudEnvironment.EmbeddedSteampunk, url: 'someUrl.example' })
        ).toBeInstanceOf(AbapServiceProvider);
        expect(reentraceTicketInterceptorSpy).toHaveBeenCalledTimes(1);
    });
});

describe('createForAbapOnPremWithReentranceTicket', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('returns an AbapServiceProvider instance', () => {
        expect(createForAbapOnPremWithReentranceTicket({ url: 'http://on-prem.example' })).toBeInstanceOf(
            AbapServiceProvider
        );
    });

    it('attaches the on-prem reentrance ticket interceptor', () => {
        createForAbapOnPremWithReentranceTicket({ url: 'http://on-prem.example', client: '100' });
        expect(mockAttachOnPremReentranceTicketAuthInterceptor).toHaveBeenCalledTimes(1);
        expect(mockAttachOnPremReentranceTicketAuthInterceptor).toHaveBeenCalledWith(
            expect.objectContaining({ client: '100' })
        );
    });

    it('does not call the cloud reentrance ticket interceptor', () => {
        createForAbapOnPremWithReentranceTicket({ url: 'http://on-prem.example' });
        expect(mockAttachReentranceTicketAuthInterceptor).not.toHaveBeenCalled();
    });

    it('sets sap-client param when client provided', () => {
        const provider = createForAbapOnPremWithReentranceTicket({ url: 'http://on-prem.example', client: '200' });
        expect(provider.defaults.params?.['sap-client']).toBe('200');
    });

    it('does not set sap-client param when client absent', () => {
        const provider = createForAbapOnPremWithReentranceTicket({ url: 'http://on-prem.example' });
        expect(provider.defaults.params?.['sap-client']).toBeUndefined();
    });
});
