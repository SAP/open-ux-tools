import { jest } from '@jest/globals';
import nock from 'nock';
import type { AbapServiceProvider } from '../../src/index.js';
import type { ServiceInfo } from '../../src/auth/index.js';
import { WebIDEUsage as WebIDEUsageType, type Destination } from '@sap-ux/btp-utils';
import type { ABAPVirtualHostProvider } from '../../src/auth/reentrance-ticket/abap-virtual-host-provider.js';

const mockGetReentranceTicket = jest.fn<any>();
jest.unstable_mockModule('../../src/auth/reentrance-ticket', () => ({
    getReentranceTicket: mockGetReentranceTicket
}));

const { ServiceProvider } = await import('../../src/base/service-provider.js');
const { createForDestination } = await import('../../src/index.js');
const { attachUaaAuthInterceptor, attachReentranceTicketAuthInterceptor, getReentranceTicketAuthInterceptor } =
    await import('../../src/auth/index.js');

describe('attachReentranceTicketAuthInterceptor', () => {
    beforeEach(() => {
        nock.cleanAll();
        jest.resetAllMocks();
    });

    it('adds reentrance ticket to request headers', async () => {
        mockGetReentranceTicket.mockResolvedValue({ reentranceTicket: 'ticket-abc', backend: undefined });
        nock('http://base-url.example')
            .matchHeader('mysapsso2', 'ticket-abc')
            .matchHeader('x-sap-security-session', 'create')
            .get('/resource')
            .reply(200, {});
        const provider = new ServiceProvider({ baseURL: 'http://base-url.example' });

        attachReentranceTicketAuthInterceptor({ provider });
        await provider.get('/resource');

        expect(mockGetReentranceTicket).toHaveBeenCalledWith(
            expect.objectContaining({ backendUrl: 'http://base-url.example' })
        );
    });

    it('updates provider baseURL to api host after ticket fetch', async () => {
        const API_ORIGIN = 'http://api-host.example';
        const ORIGINAL_ORIGIN = 'http://base-url.example';
        const backendMock = {
            apiHostname: jest.fn().mockResolvedValue(API_ORIGIN)
        } as unknown as ABAPVirtualHostProvider;
        mockGetReentranceTicket.mockResolvedValue({ reentranceTicket: 'foo', backend: backendMock });
        nock(ORIGINAL_ORIGIN).get('/resource').reply(200, {});
        const provider = new ServiceProvider({ baseURL: ORIGINAL_ORIGIN });

        attachReentranceTicketAuthInterceptor({ provider });
        await provider.get('/resource');

        expect(provider.defaults.baseURL).toBe(API_ORIGIN);
    });

    it('ejects the interceptor after a successful ticket fetch so subsequent requests do not re-open the browser', async () => {
        mockGetReentranceTicket.mockResolvedValue({ reentranceTicket: 'ticket' });
        nock('http://base-url.example').get('/resource').twice().reply(200, {});
        const provider = new ServiceProvider({ baseURL: 'http://base-url.example' });

        attachReentranceTicketAuthInterceptor({ provider });
        await provider.get('/resource');
        mockGetReentranceTicket.mockClear();

        await provider.get('/resource');
        expect(mockGetReentranceTicket).not.toHaveBeenCalled();
    });

    it('ejects the interceptor after a failed ticket fetch so subsequent requests do not re-open the browser', async () => {
        mockGetReentranceTicket.mockRejectedValue(new Error('auth failed'));
        nock('http://base-url.example').get('/resource').twice().reply(200, {});
        const provider = new ServiceProvider({ baseURL: 'http://base-url.example' });

        attachReentranceTicketAuthInterceptor({ provider });
        await expect(provider.get('/resource')).rejects.toThrow('auth failed');
        mockGetReentranceTicket.mockClear();

        await provider.get('/resource');
        expect(mockGetReentranceTicket).not.toHaveBeenCalled();
    });
});

describe('getReentranceTicketAuthInterceptor (deprecated)', () => {
    beforeEach(() => {
        jest.resetAllMocks();
    });

    it('sets MYSAPSSO2 header and calls ejectCallback', async () => {
        mockGetReentranceTicket.mockResolvedValue({ reentranceTicket: 'dep-ticket', backend: undefined });
        const provider = new ServiceProvider({ baseURL: 'http://base-url.example' });
        const ejectCallback = jest.fn();
        const interceptor = getReentranceTicketAuthInterceptor({ provider, ejectCallback });
        const request: any = { headers: {} };
        const result = await interceptor(request);
        expect(result.headers.MYSAPSSO2).toBe('dep-ticket');
        expect(ejectCallback).toHaveBeenCalledTimes(1);
    });
});

describe('attachUaaAuthInterceptor', () => {
    const destination: Destination = {
        Name: 'name',
        Type: 'HTTP',
        Authentication: 'NoAuthentication',
        ProxyType: 'OnPremise',
        Host: 'https://sap.example',
        Description: 'description'
    };
    const WebIDEUsage = WebIDEUsageType.ODATA_ABAP;
    const provider = createForDestination({}, { ...destination, WebIDEUsage }) as AbapServiceProvider;
    const uaa = {
        clientid: '~client',
        clientsecret: '~clientsecret',
        url: 'http://abap.example'
    };
    const service: ServiceInfo = {
        uaa,
        url: 'http://abap.example',
        catalogs: { abap: { path: 'abap_path', type: 'some_type' } }
    };
    const refreshToken = '~token';
    const callback = jest.fn();

    it('check interceptor request handlers length', () => {
        expect(Object.keys((provider.interceptors.request as any)['handlers']).length).toEqual(3);
        attachUaaAuthInterceptor(provider, service, refreshToken, callback);
        expect(Object.keys((provider.interceptors.request as any)['handlers']).length).toEqual(4);
    });
});
