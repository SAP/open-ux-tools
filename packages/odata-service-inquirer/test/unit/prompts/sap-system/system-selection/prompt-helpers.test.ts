import { jest } from '@jest/globals';
import type { Destination, Destinations } from '@sap-ux/btp-utils';
import type { AxiosError } from '@sap-ux/axios-extension';
import type { BackendSystem } from '@sap-ux/store';
import { BackendSystemKey } from '@sap-ux/store';
import type { ConnectionValidator } from '../../../../../src/prompts/connectionValidator.js';
import LoggerHelper from '../../../../../src/prompts/logger-helper.js';

const backendSystemBasic: BackendSystem = {
    name: 'http://abap.on.prem:1234',
    url: 'http://abap.on.prem:1234',
    username: 'user1',
    password: 'password1',
    systemType: 'OnPrem',
    connectionType: 'abap_catalog'
};

const backendSystemReentrance: BackendSystem = {
    name: 'http://s4hc:1234',
    url: 'http:/s4hc:1234',
    authenticationType: 'reentranceTicket',
    systemType: 'AbapCloud',
    connectionType: 'abap_catalog'
};

const backendSystems: BackendSystem[] = [backendSystemBasic, backendSystemReentrance];
const destination1 = { Name: 'dest1', Host: 'http://dest1.com' } as Destination;
const destination2 = { Name: 'dest2', Host: 'https://dest2.com:12345' } as Destination;
const baseTestDestinations: Destinations = { 'dest1': destination1, 'dest2': destination2 };

const mockAxiosError403 = {
    response: {
        status: 403,
        statusText: 'Forbidden'
    },
    message: 'Request failed with status code 403'
} as AxiosError;

const mockGetService = jest.fn().mockImplementation(() => ({
    getAll: jest.fn().mockResolvedValue(backendSystems),
    read: jest.fn().mockImplementation((key) => {
        const system = backendSystems.find((s) => s.url === key.url);
        return Promise.resolve(system);
    }),
    partialUpdate: jest.fn().mockImplementation((system) => {
        return Promise.resolve(system);
    })
}));
const actualStore = await import('@sap-ux/store');
jest.unstable_mockModule('@sap-ux/store', () => ({
    ...actualStore,
    getService: mockGetService
}));

let mockIsAppStudio = false;
const actualBtpUtils = await import('@sap-ux/btp-utils');
const mockListDestinations = jest.fn<any>().mockImplementation(() => jest.fn());
jest.unstable_mockModule('@sap-ux/btp-utils', () => ({
    ...actualBtpUtils,
    isAppStudio: jest.fn().mockImplementation(() => mockIsAppStudio),
    listDestinations: mockListDestinations
}));

const { initI18nOdataServiceInquirer } = await import('../../../../../src/i18n.js');
const {
    CfAbapEnvServiceChoice,
    connectWithBackendSystem,
    createSystemChoices,
    findDefaultSystemSelectionIndex,
    NewSystemChoice
} = await import('../../../../../src/prompts/datasources/sap-system/system-selection/prompt-helpers.js');

describe('Test system selection prompt helpers', () => {
    beforeAll(async () => {
        // Initialize i18n before running tests
        await initI18nOdataServiceInquirer();
    });

    describe('Test creating backend system choices', () => {
        beforeEach(() => {
            mockIsAppStudio = false;
        });

        test('Should create backend system selection choices', async () => {
            expect(await createSystemChoices()).toEqual([
                {
                    name: 'New System',
                    value: {
                        system: '!@£*&937newSystem*X~qy^',
                        type: 'newSystemChoice'
                    }
                },
                {
                    name: backendSystemBasic.name,
                    value: {
                        system: backendSystemBasic,
                        type: 'backendSystem'
                    }
                },
                {
                    name: `${backendSystemReentrance.name} (ABAP Cloud)`,
                    value: {
                        system: backendSystemReentrance,
                        type: 'backendSystem'
                    }
                }
            ]);

            // hideNewSystem set to true
            expect(await createSystemChoices(undefined, false, true)).toEqual([
                {
                    name: backendSystemBasic.name,
                    value: {
                        system: backendSystemBasic,
                        type: 'backendSystem'
                    }
                },
                {
                    name: `${backendSystemReentrance.name} (ABAP Cloud)`,
                    value: {
                        system: backendSystemReentrance,
                        type: 'backendSystem'
                    }
                }
            ]);
        });

        test('Should call getAll with backendSystemFilter', async () => {
            const mockGetAll = jest.fn().mockResolvedValue(backendSystems);
            mockGetService.mockImplementationOnce(() => ({ getAll: mockGetAll }));

            await createSystemChoices(undefined, false, true, { connectionType: ['abap_catalog'] });

            expect(mockGetAll).toHaveBeenCalledWith(
                expect.objectContaining({
                    backendSystemFilter: { connectionType: ['abap_catalog'] }
                })
            );
        });

        test('Should return index of default', async () => {
            const nonBasChoices = await createSystemChoices();
            expect(findDefaultSystemSelectionIndex(nonBasChoices, 'no such system')).toEqual(-1);
            expect(findDefaultSystemSelectionIndex(nonBasChoices, NewSystemChoice)).toEqual(0);
            expect(findDefaultSystemSelectionIndex(nonBasChoices, backendSystemBasic.name)).toEqual(1);
            expect(findDefaultSystemSelectionIndex(nonBasChoices, backendSystemReentrance.name)).toEqual(2);
        });
    });

    describe('Test creating BAS destination system choices', () => {
        beforeEach(() => {
            mockIsAppStudio = true;
            jest.clearAllMocks();
        });

        test('should create system choices for BAS destinations', async () => {
            mockListDestinations.mockImplementation(() => {
                return baseTestDestinations;
            });
            expect(await createSystemChoices()).toEqual([
                {
                    name: 'dest1',
                    value: {
                        system: destination1,
                        type: 'destination'
                    }
                },
                {
                    name: 'dest2',
                    value: {
                        system: destination2,
                        type: 'destination'
                    }
                }
            ]);

            // Filter choices based on destination type
            const destFull1 = {
                Name: 'destFull1',
                Host: 'http://dest1.com/full/service/path',
                WebIDEAdditionalData: `full_url`,
                WebIDEUsage: 'odata_gen'
            } as Destination;
            const destPartial1 = {
                Name: 'destPartial1',
                Host: 'http://dest1.com/',
                WebIDEUsage: 'odata_gen'
            } as Destination;
            const destOnPrem = {
                Name: 'destOnPrem1',
                Host: 'http://dest1.com/',
                ProxyType: 'OnPremise',
                WebIDEUsage: 'odata_abap'
            } as Destination;
            const destInternet = {
                Name: 'destInternet1',
                Host: 'http://dest1.com/',
                ProxyType: 'Internet',
                WebIDEUsage: 'odata_abap'
            } as Destination;

            mockListDestinations.mockImplementation(() => {
                return { destFull1, destPartial1, destOnPrem, destInternet };
            });
            expect(
                await createSystemChoices({
                    full_service_url: true,
                    partial_service_url: true
                })
            ).toEqual(
                expect.arrayContaining([
                    { name: destFull1.Name, value: { system: destFull1, type: 'destination' } },
                    { name: destPartial1.Name, value: { system: destPartial1, type: 'destination' } }
                ])
            );

            expect(
                await createSystemChoices({
                    odata_abap: true
                })
            ).toEqual(
                expect.arrayContaining([
                    { name: destOnPrem.Name, value: { system: destOnPrem, type: 'destination' } },
                    { name: destInternet.Name, value: { system: destInternet, type: 'destination' } }
                ])
            );

            expect(
                await createSystemChoices({
                    odata_generic: true,
                    odata_abap: true
                })
            ).toEqual(
                expect.arrayContaining([
                    { name: destOnPrem.Name, value: { system: destOnPrem, type: 'destination' } },
                    { name: destInternet.Name, value: { system: destInternet, type: 'destination' } },
                    { name: destFull1.Name, value: { system: destFull1, type: 'destination' } },
                    { name: destPartial1.Name, value: { system: destPartial1, type: 'destination' } }
                ])
            );
        });

        test('Should handle 403 error from listDestinations', async () => {
            mockListDestinations.mockRejectedValue(mockAxiosError403);
            expect(await createSystemChoices()).toEqual([]);

            // Include CF ABAP env choice
            const systemChoices = await createSystemChoices(undefined, true);
            expect(systemChoices.length).toEqual(1);
            expect(systemChoices[0].name).toEqual('Cloud Foundry ABAP environment on SAP Business Technology Platform');
            expect(systemChoices[0].value).toEqual({
                system: CfAbapEnvServiceChoice,
                type: CfAbapEnvServiceChoice
            });
        });

        test('Should return index of default', async () => {
            mockListDestinations.mockImplementation(() => {
                return baseTestDestinations;
            });
            let basChoices = await createSystemChoices();
            expect(findDefaultSystemSelectionIndex(basChoices, NewSystemChoice)).toEqual(-1);
            expect(findDefaultSystemSelectionIndex(basChoices, CfAbapEnvServiceChoice)).toEqual(-1);
            expect(findDefaultSystemSelectionIndex(basChoices, destination1.Name)).toEqual(0);
            expect(findDefaultSystemSelectionIndex(basChoices, destination2.Name)).toEqual(1);

            // Include CF ABAP env choice
            basChoices = await createSystemChoices(undefined, true);
            expect(findDefaultSystemSelectionIndex(basChoices, CfAbapEnvServiceChoice)).toEqual(0);
            expect(findDefaultSystemSelectionIndex(basChoices, destination1.Name)).toEqual(1);
            expect(findDefaultSystemSelectionIndex(basChoices, destination2.Name)).toEqual(2);
        });
    });
});

describe('connectWithBackendSystem', () => {
    beforeAll(async () => {
        await initI18nOdataServiceInquirer();
    });

    test('should strip path from URL and log warning for reentrance ticket systems with path in URL', async () => {
        const backendSystemReentranceWithPath: BackendSystem = {
            name: 'Cloud System With Path',
            url: 'https://cloud.system.com/some/path',
            authenticationType: 'reentranceTicket',
            systemType: 'AbapCloud',
            connectionType: 'abap_catalog'
        };

        // Mock getService to return our test system with path
        mockGetService.mockImplementationOnce(() => ({
            read: jest.fn().mockResolvedValue(backendSystemReentranceWithPath)
        }));

        const validateUrlMock = jest.fn().mockResolvedValue(true);
        const mockConnectionValidator = {
            validateUrl: validateUrlMock,
            serviceProvider: { name: 'mockProvider' },
            setConnectedSystem: jest.fn()
        } as unknown as ConnectionValidator;

        const loggerWarnSpy = jest.spyOn(LoggerHelper.logger, 'warn');

        await connectWithBackendSystem(BackendSystemKey.from(backendSystemReentranceWithPath), mockConnectionValidator);

        // Should log a warning about the path
        expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringContaining(backendSystemReentranceWithPath.url));

        // Should call validateUrl with origin only (path stripped)
        expect(validateUrlMock).toHaveBeenCalledWith(
            'https://cloud.system.com',
            expect.objectContaining({
                isSystem: true,
                systemAuthType: 'reentranceTicket'
            })
        );

        loggerWarnSpy.mockRestore();
    });

    test('should pass connectType abap_catalog when no connectPath is given and odata_path when connectPath is given', async () => {
        // Given a reentrance ticket backend system
        const backendSystem: BackendSystem = {
            name: 'Cloud System',
            url: 'https://cloud.system.com',
            authenticationType: 'reentranceTicket',
            systemType: 'AbapCloud',
            connectionType: 'abap_catalog'
        };
        mockGetService.mockImplementation(() => ({
            read: jest.fn().mockResolvedValue(backendSystem)
        }));

        const validateUrlMock = jest.fn().mockResolvedValue(true);
        const mockConnectionValidator = {
            validateUrl: validateUrlMock,
            serviceProvider: { name: 'mockProvider' },
            setConnectedSystem: jest.fn()
        } as unknown as ConnectionValidator;

        const backendKey = BackendSystemKey.from(backendSystem);

        // When connectWithBackendSystem is called without a connectPath
        await connectWithBackendSystem(backendKey, mockConnectionValidator);

        // Then connectType should be abap_catalog
        expect(validateUrlMock).toHaveBeenCalledWith(
            'https://cloud.system.com',
            expect.objectContaining({ connectType: 'abap_catalog' })
        );

        validateUrlMock.mockClear();

        // When connectWithBackendSystem is called with a connectPath
        await connectWithBackendSystem(
            backendKey,
            mockConnectionValidator,
            undefined,
            undefined,
            '/sap/opu/odata/sap/MY_SERVICE'
        );

        // Then connectType should be odata_path
        expect(validateUrlMock).toHaveBeenCalledWith(
            'https://cloud.system.com/sap/opu/odata/sap/MY_SERVICE',
            expect.objectContaining({ connectType: 'odata_path' })
        );
    });

    test('should pass systemType and sapClient to validateUrl for on-prem reentrance ticket systems', async () => {
        // Given an on-prem reentrance ticket backend system with a client
        const backendSystem: BackendSystem = {
            name: 'OnPrem System',
            url: 'https://onprem.system.com',
            client: '100',
            authenticationType: 'reentranceTicket',
            systemType: 'OnPrem',
            connectionType: 'abap_catalog'
        };
        mockGetService.mockImplementation(() => ({
            read: jest.fn().mockResolvedValue(backendSystem)
        }));

        const validateUrlMock = jest.fn().mockResolvedValue(true);
        const mockConnectionValidator = {
            validateUrl: validateUrlMock,
            serviceProvider: { name: 'mockProvider' },
            setConnectedSystem: jest.fn()
        } as unknown as ConnectionValidator;

        // When connectWithBackendSystem is called
        await connectWithBackendSystem(BackendSystemKey.from(backendSystem), mockConnectionValidator);

        // Then systemType and sapClient must be forwarded so the validator can route to createForAbapOnPremWithReentranceTicket
        expect(validateUrlMock).toHaveBeenCalledWith(
            'https://onprem.system.com',
            expect.objectContaining({
                systemAuthType: 'reentranceTicket',
                systemType: 'OnPrem',
                sapClient: '100'
            })
        );
    });
});
