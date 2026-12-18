import { jest } from '@jest/globals';
import type { AbapServiceProvider, LayeredRepositoryService } from '@sap-ux/axios-extension';
import { AdaptationProjectType } from '@sap-ux/axios-extension';
import type { Destination } from '@sap-ux/btp-utils';
import type { ToolsLogger } from '@sap-ux/logger';
import type { BackendSystem } from '@sap-ux/store';
import { type AxiosResponseHeaders, AxiosError } from 'axios';
import type { Endpoint } from '../../../src/index.js';

const mockGetService = jest.fn<typeof realStore.getService>();
const mockIsAppStudio = jest.fn<typeof realBtpUtils.isAppStudio>();
const mockListDestinations = jest.fn<typeof realBtpUtils.listDestinations>();
const mockGetCredentialsFromStore = jest.fn<typeof realSystemAccess.getCredentialsFromStore>();

const realSystemAccess = await import('@sap-ux/system-access');
const realStore = await import('@sap-ux/store');
const realBtpUtils = await import('@sap-ux/btp-utils');

jest.unstable_mockModule('@sap-ux/system-access', () => ({
    ...realSystemAccess,
    getCredentialsFromStore: mockGetCredentialsFromStore
}));

jest.unstable_mockModule('@sap-ux/btp-utils', () => ({
    ...realBtpUtils,
    isAppStudio: mockIsAppStudio,
    listDestinations: mockListDestinations
}));

jest.unstable_mockModule('@sap-ux/store', () => ({
    ...realStore,
    getService: mockGetService
}));

const { getEndpointNames, getSupportedProject, SupportedProject, SystemLookup, transformBackendSystem } =
    await import('../../../src/index.js');
const { t } = await import('../../../src/i18n.js');

const logger: ToolsLogger = {
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    info: jest.fn()
} as unknown as ToolsLogger;

const backendSystems: BackendSystem[] = [
    {
        client: '010',
        name: 'SYS_010',
        password: 'some-pw',
        url: 'some-url',
        userDisplayName: 'some-name',
        username: 'some-user',
        connectionType: 'abap_catalog',
        systemType: 'OnPrem'
    },
    {
        client: '100',
        name: undefined as any,
        password: 'some-pw',
        url: 'undefined-name-url',
        userDisplayName: 'No Name User',
        username: 'no-name-user',
        connectionType: 'abap_catalog',
        systemType: 'AbapCloud'
    }
];

const mappedBackendSystems: Endpoint[] = [transformBackendSystem(backendSystems[0])];

const destinations: { [name: string]: Destination } = {
    SystemA: {
        Name: 'SystemA',
        'sap-client': '010',
        Host: 'urlA',
        Authentication: 'Basic',
        WebIDEUsage: 'dev_abap'
    } as Destination,
    SystemB: {
        Name: 'SystemB',
        'sap-client': '200',
        Host: 'urlB',
        Authentication: 'NoAuthentication',
        WebIDEUsage: 'dev_abap'
    } as Destination
};

const endpoints = Object.values(destinations);

// Helper functions

function getAxiosError(status: number, message?: string): AxiosError {
    return new AxiosError(message, status.toString(10), undefined, undefined, {
        status,
        statusText: message ?? 'error',
        headers: {},
        config: { headers: {} as unknown as AxiosResponseHeaders },
        data: {}
    });
}

describe('getSupportedProject', () => {
    let mockProvider: AbapServiceProvider;
    let mockLrepService: LayeredRepositoryService;
    let getSystemInfoSpy: jest.Mock;

    beforeEach(() => {
        getSystemInfoSpy = jest.fn();
        mockLrepService = {
            getSystemInfo: getSystemInfoSpy
        } as unknown as LayeredRepositoryService;

        mockProvider = {
            getLayeredRepository: jest.fn().mockReturnValue(mockLrepService)
        } as unknown as AbapServiceProvider;
    });

    it('should return CLOUD_READY_AND_ON_PREM when both types are supported', async () => {
        getSystemInfoSpy.mockResolvedValue({
            adaptationProjectTypes: [AdaptationProjectType.CLOUD_READY, AdaptationProjectType.ON_PREMISE]
        });

        const result = await getSupportedProject(mockProvider);

        expect(result).toBe(SupportedProject.CLOUD_READY_AND_ON_PREM);
        expect(mockProvider.getLayeredRepository).toHaveBeenCalled();
        expect(getSystemInfoSpy).toHaveBeenCalled();
    });

    it('should return CLOUD_READY when only cloud ready is supported', async () => {
        getSystemInfoSpy.mockResolvedValue({
            adaptationProjectTypes: [AdaptationProjectType.CLOUD_READY]
        });

        const result = await getSupportedProject(mockProvider);

        expect(result).toBe(SupportedProject.CLOUD_READY);
    });

    it('should return ON_PREM when only on-premise is supported', async () => {
        getSystemInfoSpy.mockResolvedValue({
            adaptationProjectTypes: [AdaptationProjectType.ON_PREMISE]
        });

        const result = await getSupportedProject(mockProvider);

        expect(result).toBe(SupportedProject.ON_PREM);
    });

    it('should return ON_PREM when API returns 404 error', async () => {
        const error = getAxiosError(404);
        getSystemInfoSpy.mockRejectedValue(error);

        const result = await getSupportedProject(mockProvider);

        expect(result).toBe(SupportedProject.ON_PREM);
    });

    it('should return ON_PREM when API returns 405 error', async () => {
        const error = getAxiosError(405);
        getSystemInfoSpy.mockRejectedValue(error);

        const result = await getSupportedProject(mockProvider);

        expect(result).toBe(SupportedProject.ON_PREM);
    });

    it('should throw error when API returns other errors', async () => {
        const error = getAxiosError(500, 'Internal Server Error');
        getSystemInfoSpy.mockRejectedValue(error);

        await expect(getSupportedProject(mockProvider)).rejects.toThrow(error);
    });

    it('should throw error when adaptationProjectTypes is empty', async () => {
        getSystemInfoSpy.mockResolvedValue({
            adaptationProjectTypes: []
        });

        await expect(getSupportedProject(mockProvider)).rejects.toThrow(t('error.projectTypeNotProvided'));
    });

    it('should throw error when adaptationProjectTypes is undefined', async () => {
        getSystemInfoSpy.mockResolvedValue({});

        await expect(getSupportedProject(mockProvider)).rejects.toThrow(t('error.projectTypeNotProvided'));
    });

    it('should throw error for non-axios errors', async () => {
        const error = new Error('Generic error');
        getSystemInfoSpy.mockRejectedValue(error);

        await expect(getSupportedProject(mockProvider)).rejects.toThrow(error);
    });
});

describe('getEndpointNames', () => {
    test('should return endpoint names sorted alphabetically (case-insensitive)', () => {
        const endpoints: Endpoint[] = [
            { Name: 'Zeta', Client: '001', Url: 'url1', Authentication: 'Basic' },
            { Name: 'alpha', Client: '002', Url: 'url2', Authentication: 'NoAuthentication' },
            { Name: 'Beta', Client: '003', Url: 'url3', Authentication: 'Basic' }
        ];
        const sortedNames = getEndpointNames(endpoints);
        expect(sortedNames).toEqual(['alpha', 'Beta', 'Zeta']);
    });
});

describe('SystemLookup', () => {
    let sourceSystems: SystemLookup;

    beforeEach(() => {
        jest.clearAllMocks();
        sourceSystems = new SystemLookup(logger);
    });

    describe('getSystems', () => {
        test('should fetch systems via loadSystems and cache the result in BAS', async () => {
            mockIsAppStudio.mockReturnValue(true);
            mockListDestinations.mockResolvedValue(destinations);
            const systemsFirstCall = await sourceSystems.getSystems();
            expect(systemsFirstCall).toEqual(endpoints);

            // A second call should return the cached endpoints (checkEndpoints called only once)
            const systemsSecondCall = await sourceSystems.getSystems();
            expect(mockListDestinations).toHaveBeenCalledTimes(1);
            expect(systemsSecondCall).toEqual(endpoints);
        });

        test('should fetch systems via loadSystems and cache the result in VS Code', async () => {
            mockIsAppStudio.mockReturnValue(false);
            mockGetService.mockResolvedValue({
                getAll: jest.fn().mockResolvedValue(backendSystems)
            });
            const systemsFirstCall = await sourceSystems.getSystems();
            expect(systemsFirstCall).toEqual(mappedBackendSystems);
        });

        test('should filter out systems with undefined names in VS Code', async () => {
            mockIsAppStudio.mockReturnValue(false);
            mockGetService.mockResolvedValue({
                getAll: jest.fn().mockResolvedValue(backendSystems)
            });

            const systems = await sourceSystems.getSystems();

            expect(systems).toHaveLength(1);
            expect(systems[0].Name).toBe('SYS_010');
            expect(systems.every((s) => s.Name !== undefined)).toBe(true);
        });

        test('should filter out on-premise systems with reentranceTicket auth in VS Code', async () => {
            mockIsAppStudio.mockReturnValue(false);
            const mixedSystems: BackendSystem[] = [
                ...backendSystems,
                {
                    client: '200',
                    name: 'OnPremRTSys',
                    url: 'https://on-prem.example.com',
                    connectionType: 'abap_catalog',
                    systemType: 'OnPrem',
                    authenticationType: 'reentranceTicket'
                } as unknown as BackendSystem
            ];
            mockGetService.mockResolvedValue({
                getAll: jest.fn().mockResolvedValue(mixedSystems)
            });

            const systems = await sourceSystems.getSystems();

            expect(systems.every((s) => s.Name !== 'OnPremRTSys')).toBe(true);
        });

        test('should throw an error if loadSystems fails', async () => {
            const error = new Error('Fetch failed');
            mockIsAppStudio.mockReturnValue(true);
            mockListDestinations.mockRejectedValue(error);

            await expect(sourceSystems.getSystems()).rejects.toThrow('Fetch failed');

            expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('Failed to fetch systems list. Reason:'));
        });
    });

    describe('getSystemByName', () => {
        beforeEach(() => {
            mockIsAppStudio.mockReturnValue(true);
            mockListDestinations.mockResolvedValue(destinations);
        });

        test('should return undefined and warn if no matching system is found', async () => {
            const nonExistingSystem = 'NonExistingSystem';

            const system = await sourceSystems.getSystemByName(nonExistingSystem);

            expect(system).toBeUndefined();
            expect(logger.warn).toHaveBeenCalledWith(`No endpoint found for system: ${nonExistingSystem}`);
        });

        test('should return system details', async () => {
            mockGetCredentialsFromStore.mockResolvedValue(null);

            const system = await sourceSystems.getSystemByName('SystemA');

            expect(system).toEqual({
                Authentication: 'Basic',
                Host: 'urlA',
                Name: 'SystemA',
                WebIDEUsage: 'dev_abap',
                'sap-client': '010'
            });
        });
    });

    describe('isBasicAuthConfigured', () => {
        describe('in BAS', () => {
            beforeEach(() => {
                mockIsAppStudio.mockReturnValue(true);
                mockListDestinations.mockResolvedValue(destinations);
            });

            test('should return true when destination Authentication is BasicAuthentication', async () => {
                const basicAuthDestinations = {
                    SystemC: {
                        Name: 'SystemC',
                        Host: 'urlC',
                        Authentication: 'BasicAuthentication',
                        WebIDEUsage: 'dev_abap'
                    }
                } as unknown as { [name: string]: Destination };
                mockListDestinations.mockResolvedValue(basicAuthDestinations);

                const result = await sourceSystems.isBasicAuthConfigured('SystemC');

                expect(result).toBe(true);
            });

            test('should return false when destination Authentication is not BasicAuthentication', async () => {
                const result = await sourceSystems.isBasicAuthConfigured('SystemA');

                expect(result).toBe(false);
            });

            test('should return false when the system is not found', async () => {
                const result = await sourceSystems.isBasicAuthConfigured('UnknownSystem');

                expect(result).toBe(false);
            });
        });

        describe('outside BAS (VSCode)', () => {
            const onPremSystemWithCreds: BackendSystem = {
                client: '010',
                name: 'OnPremSys',
                username: 'user',
                password: 'pass',
                url: 'url-onprem',
                systemType: 'OnPrem',
                connectionType: 'abap_catalog'
            } as unknown as BackendSystem;

            const onPremSystemNoCreds: BackendSystem = {
                client: '010',
                name: 'OnPremNoCreds',
                username: '',
                password: '',
                url: 'url-onprem-nocreds',
                systemType: 'OnPrem',
                connectionType: 'abap_catalog'
            } as unknown as BackendSystem;

            const cloudSystem: BackendSystem = {
                client: '001',
                name: 'CloudSys',
                username: 'user',
                password: 'pass',
                url: 'url-cloud',
                systemType: 'SapCloud',
                connectionType: 'abap_catalog'
            } as unknown as BackendSystem;

            beforeEach(() => {
                mockIsAppStudio.mockReturnValue(false);
            });

            test('should return true for AbapOnPrem system with stored credentials', async () => {
                mockGetService.mockResolvedValue({ getAll: jest.fn().mockResolvedValue([onPremSystemWithCreds]) });

                const result = await sourceSystems.isBasicAuthConfigured('OnPremSys');

                expect(result).toBe(true);
            });

            test('should return false for AbapOnPrem system without stored credentials', async () => {
                mockGetService.mockResolvedValue({ getAll: jest.fn().mockResolvedValue([onPremSystemNoCreds]) });

                const result = await sourceSystems.isBasicAuthConfigured('OnPremNoCreds');

                expect(result).toBe(false);
            });

            test('should return false for a non-OnPrem system even with credentials', async () => {
                mockGetService.mockResolvedValue({ getAll: jest.fn().mockResolvedValue([cloudSystem]) });

                const result = await sourceSystems.isBasicAuthConfigured('CloudSys');

                expect(result).toBe(false);
            });

            test('should return false when the system is not found', async () => {
                mockGetService.mockResolvedValue({ getAll: jest.fn().mockResolvedValue([onPremSystemWithCreds]) });

                const result = await sourceSystems.isBasicAuthConfigured('UnknownSystem');

                expect(result).toBe(false);
            });
        });
    });
});
