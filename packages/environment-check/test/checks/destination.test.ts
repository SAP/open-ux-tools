import { jest } from '@jest/globals';
import type { Destinations } from '@sap-ux/btp-utils';
import type { Endpoint, CatalogServiceResult } from '../../src/types.js';
import { Severity, UrlServiceType } from '../../src/types.js';
import { t } from '../../src/i18n.js';

const mockCreateForDestination = jest.fn() as jest.Mock;
jest.unstable_mockModule('@sap-ux/axios-extension', () => ({
    createForDestination: mockCreateForDestination,
    createForAbap: jest.fn(),
    createForAbapOnCloud: jest.fn(),
    AtoService: {},
    TransportChecksService: {},
    ODataVersion: { v2: 'v2', v4: 'v4' },
    AbapCloudEnvironment: { Standalone: 'Standalone', EmbeddedSteampunk: 'EmbeddedSteampunk' }
}));

const realBasSdk = await import('@sap/bas-sdk');
jest.unstable_mockModule('@sap/bas-sdk', () => ({
    ...realBasSdk
}));

const mockIsAppStudio = jest.fn<typeof realBtpUtils.isAppStudio>();
const mockGetAppStudioProxyURL = jest.fn<typeof realBtpUtils.getAppStudioProxyURL>();
const mockListDestinations = jest.fn<typeof realBtpUtils.listDestinations>();
const realBtpUtils = await import('@sap-ux/btp-utils');
jest.unstable_mockModule('@sap-ux/btp-utils', () => ({
    ...realBtpUtils,
    isAppStudio: mockIsAppStudio,
    getAppStudioProxyURL: mockGetAppStudioProxyURL,
    listDestinations: mockListDestinations
}));

const mockAxiosGet = jest.fn() as jest.Mock;
jest.unstable_mockModule('axios', () => ({
    __esModule: true,
    default: { get: mockAxiosGet }
}));

const mockCheckCatalogServices = jest.fn() as jest.Mock;
const mockGetServiceProvider = jest.fn() as jest.Mock;
jest.unstable_mockModule('../../src/checks/service-checks', () => ({
    checkCatalogServices: mockCheckCatalogServices,
    checkAtoCatalog: jest.fn(),
    checkUi5AbapRepository: jest.fn(),
    checkTransportRequests: jest.fn(),
    getServiceProvider: mockGetServiceProvider
}));

const { checkBASDestination, checkBASDestinations, needsUsernamePassword } =
    await import('../../src/checks/destination.js');

describe('Destination tests, function checkBASDestination()', () => {
    const checkCatalogServicesResult = {
        messages: [],
        result: {
            v2: {},
            v4: {}
        } as CatalogServiceResult
    };
    test('HTML5.DynamicDestination missing', async () => {
        const destination: Partial<Endpoint> = {
            Name: 'DEST',
            Host: 'https://one.dest:123'
        };

        mockCheckCatalogServices.mockResolvedValueOnce(checkCatalogServicesResult);

        // Test execution
        const result = await checkBASDestination(destination as Endpoint);

        // Result check
        expect(result.destinationResults.HTML5DynamicDestination).toEqual(false);
        expect(result.messages.filter((m) => m.severity === Severity.Error).length).toBe(1);
    });

    test('HTML5.DynamicDestination set to false', async () => {
        const destination: Partial<Endpoint> = {
            Name: 'DEST',
            Host: 'https://one.dest:123',
            'HTML5.DynamicDestination': 'false'
        };
        mockCheckCatalogServices.mockResolvedValueOnce(checkCatalogServicesResult);

        // Test execution
        const result = await checkBASDestination(destination as Endpoint);

        // Result check
        expect(result.destinationResults.HTML5DynamicDestination).toEqual(false);
        const errors = result.messages.filter((m) => m.severity === Severity.Error);
        expect(errors.length).toBe(1);
        expect(errors[0].text).toBe(t('error.missingDynamicDestProperty', { destination: 'DEST' }));
    });

    test('HTML5.DynamicDestination set to true', async () => {
        const destination: Partial<Endpoint> = {
            Name: 'DEST',
            Host: 'https://one.dest:123',
            'HTML5.DynamicDestination': 'true'
        };
        mockCheckCatalogServices.mockResolvedValueOnce(checkCatalogServicesResult);

        // Test execution
        const result = await checkBASDestination(destination as Endpoint);

        // Result check
        expect(result.destinationResults.HTML5DynamicDestination).toEqual(true);
        expect(result.messages.filter((m) => m.severity >= Severity.Warning).length).toBe(1); // Missing timeout property
    });
});

describe('Destinaton tests, function checkBASDestinations()', () => {
    jest.setTimeout(10000);

    beforeEach(() => {
        jest.resetAllMocks();
    });

    test('Valid call should return destinations', async () => {
        // Mock setup
        mockAxiosGet.mockResolvedValueOnce('');
        const data = {
            'ONE': {
                Name: 'ONE',
                Type: 'HTTP',
                Authentication: 'NoAuthentication',
                ProxyType: 'Internet',
                Description: 'ONE_DESC',
                WebIDEEnabled: 'true',
                WebIDEUsage: 'odata_abap',
                'HTML5.DynamicDestination': 'true',
                Host: 'https://one.dest:123'
            },
            'TWO': {
                Name: 'TWO',
                Type: 'HTTP',
                Authentication: 'NoAuthentication',
                ProxyType: 'OnPremise',
                Description: 'TWO_DESC',
                WebIDEEnabled: 'true',
                WebIDEUsage: 'odata_abap,dev_abap',
                'sap-client': '111',
                Host: 'http://two.dest:234',
                'HTML5.Timeout': '60000'
            }
        } as Destinations;
        mockListDestinations.mockResolvedValueOnce(data);

        // Test execution
        const destResult = await checkBASDestinations();

        // Result check

        const expectedData = [
            {
                Name: 'ONE',
                Type: 'HTTP',
                Authentication: 'NoAuthentication',
                ProxyType: 'Internet',
                Description: 'ONE_DESC',
                'HTML5.DynamicDestination': 'true',
                WebIDEEnabled: 'true',
                WebIDEUsage: 'odata_abap',
                UrlServiceType: 'Catalog Service',
                Host: 'https://one.dest:123'
            },
            {
                Name: 'TWO',
                Type: 'HTTP',
                Authentication: 'NoAuthentication',
                ProxyType: 'OnPremise',
                Description: 'TWO_DESC',
                'sap-client': '111',
                WebIDEEnabled: 'true',
                WebIDEUsage: 'odata_abap,dev_abap',
                UrlServiceType: 'Catalog Service',
                Host: 'http://two.dest:234',
                'HTML5.Timeout': '60000'
            }
        ];

        expect(destResult.destinations).toEqual(expectedData);
        expect(destResult.messages).toBeDefined();
    });

    test('No destinations and calling checkBASDestinations', async () => {
        // Mock setup
        mockAxiosGet.mockResolvedValueOnce('');
        const data = [];
        mockListDestinations.mockResolvedValueOnce(data);

        // Test execution
        const destResult = await checkBASDestinations();

        // Result check
        expect(destResult.destinations).toEqual(data);
        expect(destResult.messages).toBeDefined();
    });

    test('should log error thrown by getAppStudioProxyURL failure', async () => {
        // Mock setup
        mockGetAppStudioProxyURL.mockImplementationOnce(() => {
            throw new Error('HTTP ERROR');
        });
        mockListDestinations.mockResolvedValueOnce(undefined);

        // Test execution
        const destResult = await checkBASDestinations();

        // Result check
        expect(destResult.messages.find((e) => e.text.includes(t('warning.reloadFailure')))).toBeDefined();
    });

    test('HTTP call returns error for all requests, should be in result messages', async () => {
        // Mock setup
        mockAxiosGet.mockResolvedValueOnce('');
        mockListDestinations.mockImplementationOnce(() => Promise.reject(new Error('HTTP ERROR')));

        // Test execution
        const destResult = await checkBASDestinations();

        // Result check
        expect(destResult.messages.find((e) => e.text.includes('HTTP ERROR'))).toBeDefined();
    });
});

describe('Destinaton tests, needsUsernamePassword()', () => {
    test('Password required, should return true', () => {
        const result = needsUsernamePassword({
            Authentication: 'NoAuthentication'
        } as Endpoint);
        expect(result).toBeTruthy();
    });

    test('No password required, should return false', () => {
        const result = needsUsernamePassword({} as unknown as Endpoint);
        expect(result).toBeFalsy();
    });
});

describe('Destination test for classification', () => {
    beforeEach(() => {
        // Mock setup
        mockAxiosGet.mockResolvedValueOnce('');
    });

    test('FullServiceUrl', async () => {
        const data = {
            'FUL': {
                Name: 'FUL',
                Type: 'HTTP',
                Authentication: 'NoAuthentication',
                ProxyType: 'Internet',
                Description: 'ONE_DESC',
                WebIDEEnabled: 'true',
                WebIDEUsage: 'USELESS, odata_gen',
                WebIDEAdditionalData: 'full_url',
                Host: 'https://one.dest:123'
            }
        } as Destinations;

        mockListDestinations.mockResolvedValueOnce(data);

        // Test execution
        const destResult = await checkBASDestinations();

        // Result check
        expect(destResult.destinations.find((d) => d.Name === 'FUL')?.UrlServiceType).toEqual(
            UrlServiceType.FullServiceUrl
        );
    });

    test('CatalogServiceUrl', async () => {
        const data = {
            'CAT': {
                Name: 'CAT',
                Type: 'HTTP',
                Authentication: 'NoAuthentication',
                ProxyType: 'Internet',
                Description: 'ONE_DESC',
                WebIDEEnabled: 'true',
                WebIDEUsage: 'USELESS, odata_abap',
                Host: 'https://one.dest:123'
            }
        } as Destinations;
        mockListDestinations.mockResolvedValueOnce(data);

        // Test execution
        const destResult = await checkBASDestinations();

        // Result check
        expect(destResult.destinations.find((d) => d.Name === 'CAT').UrlServiceType).toEqual(
            UrlServiceType.CatalogServiceUrl
        );
    });

    test('PartialUrl', async () => {
        const data = {
            'PAR': {
                Name: 'PAR',
                Type: 'HTTP',
                Authentication: 'NoAuthentication',
                ProxyType: 'Internet',
                Description: 'ONE_DESC',
                WebIDEEnabled: 'true',
                WebIDEUsage: 'odata_gen',
                Host: 'https://one.dest:123'
            }
        } as Destinations;
        mockListDestinations.mockResolvedValueOnce(data);

        // Test execution
        const destResult = await checkBASDestinations();

        // Result check
        expect(destResult.destinations.find((d) => d.Name === 'PAR').UrlServiceType).toEqual(UrlServiceType.PartialUrl);
    });

    test('InvalidUrl', async () => {
        const data = {
            'INV': {
                Name: 'INV',
                Type: 'HTTP',
                Authentication: 'NoAuthentication',
                ProxyType: 'Internet',
                Description: 'ONE_DESC',
                WebIDEEnabled: 'true',
                WebIDEUsage: 'odata_gen, odata_abap',
                WebIDEAdditionalData: 'full_url',
                Host: 'https://one.dest:123'
            }
        } as Destinations;
        mockListDestinations.mockResolvedValueOnce(data);

        // Test execution
        const destResult = await checkBASDestinations();

        // Result check
        expect(destResult.destinations.find((d) => d.Name === 'INV').UrlServiceType).toEqual(UrlServiceType.InvalidUrl);
    });
    test('InvalidUrl, no WebIDEUsage', async () => {
        const data = {
            'INV': {
                Name: 'INV',
                Type: 'HTTP',
                Authentication: 'NoAuthentication',
                ProxyType: 'Internet',
                Description: 'ONE_DESC',
                WebIDEEnabled: 'true',
                WebIDEAdditionalData: 'full_url',
                Host: 'https://one.dest:123'
            }
        } as Destinations;
        mockListDestinations.mockResolvedValueOnce(data);

        // Test execution
        const destResult = await checkBASDestinations();

        // Result check
        expect(destResult.destinations.find((d) => d.Name === 'INV').UrlServiceType).toEqual(UrlServiceType.InvalidUrl);
    });
    test('InvalidUrl, no WebIDEEnabled', async () => {
        const data = {
            'INV': {
                Name: 'INV',
                Type: 'HTTP',
                Authentication: 'NoAuthentication',
                ProxyType: 'Internet',
                Description: 'ONE_DESC',
                WebIDEAdditionalData: 'full_url',
                Host: 'https://one.dest:123'
            }
        } as Destinations;

        mockListDestinations.mockResolvedValueOnce(data);

        // Test execution
        const destResult = await checkBASDestinations();

        // Result check
        expect(destResult.destinations.find((d) => d.Name === 'INV').UrlServiceType).toEqual(UrlServiceType.InvalidUrl);
    });
});
