import { jest } from '@jest/globals';
import { setImmediate } from 'node:timers/promises';
import type AdmZip from 'adm-zip';
import type { ToolsLogger } from '@sap-ux/logger';

const mockGetFDCApps = jest.fn() as jest.Mock;
const mockGetAdpServiceInstances = jest.fn() as jest.Mock;
const mockGetSapCloudServiceName = jest.fn() as jest.Mock;
const mockGetAdaptableBusinessServices = jest.fn() as jest.Mock;
const mockGetBusinessServiceInfo = jest.fn() as jest.Mock;
const mockExtractXSApp = jest.fn() as jest.Mock;
const mockIsAppStudio = jest.fn<typeof realBtpUtils.isAppStudio>();
const mockCreate = jest.fn() as jest.Mock;

jest.unstable_mockModule('mem-fs-editor', () => ({
    create: mockCreate
}));

const realBtpUtils = await import('@sap-ux/btp-utils');
jest.unstable_mockModule('@sap-ux/btp-utils', () => ({
    ...realBtpUtils,
    isAppStudio: mockIsAppStudio
}));

jest.unstable_mockModule('../../../../src/cf/services/api', () => ({
    getFDCApps: mockGetFDCApps,
    getAdpServiceInstances: mockGetAdpServiceInstances,
    getSapCloudServiceName: mockGetSapCloudServiceName,
    getAdaptableBusinessServices: mockGetAdaptableBusinessServices,
    getBusinessServiceInfo: mockGetBusinessServiceInfo
}));

jest.unstable_mockModule('../../../../src/cf/utils/validation', () => ({
    extractXSApp: mockExtractXSApp,
    validateSmartTemplateApplication: jest.fn(),
    validateODataEndpoints: jest.fn()
}));

const {
    getAppHostIds,
    getCfApps,
    getOAuthPathsFromXsApp,
    getBackendUrlsFromServiceKeys,
    getServiceKeyDestinations,
    findServiceInstancesForApp
} = await import('../../../../src/cf/app/discovery.js');
const { initI18n, t } = await import('../../../../src/i18n.js');
import type { CFApp, CfConfig, ServiceKeys, Organization, Space, Uaa, XsApp } from '../../../../src/types.js';

const mockApps: CFApp[] = [
    {
        appId: 'app-1',
        appName: 'App 1',
        appVersion: '1.0.0',
        serviceName: 'service-1',
        title: 'Test App 1',
        appHostId: 'host-123'
    },
    {
        appId: 'app-2',
        appName: 'App 2',
        appVersion: '2.0.0',
        serviceName: 'service-2',
        title: 'Test App 2',
        appHostId: 'host-456'
    }
];

describe('CF App Discovery', () => {
    beforeAll(async () => {
        await initI18n();
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getAppHostIds', () => {
        test('should extract single app host id from credentials', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {},
                        'html5-apps-repo': {
                            app_host_id: 'host-123'
                        }
                    }
                }
            ];

            const result = getAppHostIds(serviceKeys);

            expect(result).toEqual(['host-123']);
        });

        test('should extract multiple app host ids from single credential', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {},
                        'html5-apps-repo': {
                            app_host_id: 'host-123, host-456, host-789'
                        }
                    }
                }
            ];

            const result = getAppHostIds(serviceKeys);

            expect(result).toEqual(['host-123', 'host-456', 'host-789']);
        });

        test('should extract app host ids from multiple credentials', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri-1',
                        endpoints: {},
                        'html5-apps-repo': {
                            app_host_id: 'host-123, host-456'
                        }
                    }
                },
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri-2',
                        endpoints: {},
                        'html5-apps-repo': {
                            app_host_id: 'host-789'
                        }
                    }
                }
            ];

            const result = getAppHostIds(serviceKeys);

            expect(result).toEqual(['host-123', 'host-456', 'host-789']);
        });

        test('should handle credentials with spaces around app host ids', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {},
                        'html5-apps-repo': {
                            app_host_id: ' host-123 , host-456 , host-789 '
                        }
                    }
                }
            ];

            const result = getAppHostIds(serviceKeys);

            expect(result).toEqual(['host-123', 'host-456', 'host-789']);
        });

        test('should remove duplicate app host ids', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri-1',
                        endpoints: {},
                        'html5-apps-repo': {
                            app_host_id: 'host-123, host-456'
                        }
                    }
                },
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri-2',
                        endpoints: {},
                        'html5-apps-repo': {
                            app_host_id: 'host-123, host-789'
                        }
                    }
                }
            ];

            const result = getAppHostIds(serviceKeys);

            expect(result).toEqual(['host-123', 'host-456', 'host-789']);
        });

        test('should handle credentials without html5-apps-repo', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {}
                    }
                }
            ];

            const result = getAppHostIds(serviceKeys);

            expect(result).toEqual([]);
        });

        test('should handle credentials with empty html5-apps-repo', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {},
                        'html5-apps-repo': {}
                    }
                }
            ];

            const result = getAppHostIds(serviceKeys);

            expect(result).toEqual([]);
        });

        test('should handle empty credentials array', () => {
            const serviceKeys: ServiceKeys[] = [];

            const result = getAppHostIds(serviceKeys);

            expect(result).toEqual([]);
        });

        test('should handle mixed credentials with and without app host ids', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri-1',
                        endpoints: {},
                        'html5-apps-repo': {
                            app_host_id: 'host-123'
                        }
                    }
                },
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri-2',
                        endpoints: {}
                    }
                },
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri-3',
                        endpoints: {},
                        'html5-apps-repo': {
                            app_host_id: 'host-456, host-789'
                        }
                    }
                }
            ];

            const result = getAppHostIds(serviceKeys);

            expect(result).toEqual(['host-123', 'host-456', 'host-789']);
        });
    });

    describe('getCfApps', () => {
        const mockLogger = {
            log: jest.fn()
        } as unknown as ToolsLogger;

        const mockCfConfig: CfConfig = {
            org: {} as Organization,
            space: {} as Space,
            token: 'test-token',
            url: 'https://test.cf.com'
        };

        test('should successfully discover apps with valid credentials', async () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {},
                        'html5-apps-repo': {
                            app_host_id: 'host-123, host-456'
                        }
                    }
                }
            ];

            mockGetFDCApps.mockResolvedValue(mockApps);

            const result = await getCfApps(serviceKeys, mockCfConfig, mockLogger);

            expect(result).toEqual(mockApps);
            expect(mockGetFDCApps).toHaveBeenCalledWith(['host-123', 'host-456'], mockCfConfig, mockLogger);
            expect(mockLogger.log).toHaveBeenCalledWith('App Host Ids: ["host-123","host-456"]');
        });

        test('should throw error when app host ids exceed 100', async () => {
            const serviceKeys: ServiceKeys[] = Array.from({ length: 101 }, (_, i) => ({
                credentials: {
                    uaa: {} as Uaa,
                    uri: `test-uri-${i}`,
                    endpoints: {},
                    'html5-apps-repo': {
                        app_host_id: `host-${i}`
                    }
                }
            }));

            await expect(getCfApps(serviceKeys, mockCfConfig, mockLogger)).rejects.toThrow(
                t('error.tooManyAppHostIds', { appHostIdsLength: 101 })
            );
            expect(mockGetFDCApps).not.toHaveBeenCalled();
        });

        test('should handle empty credentials array', async () => {
            const serviceKeys: ServiceKeys[] = [];

            mockGetFDCApps.mockResolvedValue([]);

            await expect(getCfApps(serviceKeys, mockCfConfig, mockLogger)).rejects.toThrow(
                'No `appHostIds` were provided. At least one `appHostId` is required.'
            );
            expect(mockLogger.log).toHaveBeenCalledWith('App Host Ids: []');
        });

        test('should propagate errors from getFDCApps', async () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as Uaa,
                        uri: 'test-uri',
                        endpoints: {},
                        'html5-apps-repo': {
                            app_host_id: 'host-123'
                        }
                    }
                }
            ];

            const error = new Error('API Error');
            mockGetFDCApps.mockRejectedValue(error);

            await expect(getCfApps(serviceKeys, mockCfConfig, mockLogger)).rejects.toThrow('API Error');
        });
    });

    describe('getBackendUrlsFromServiceKeys', () => {
        test('should extract URLs from endpoints', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {
                            'backend-service': { url: 'https://backend.example.com/api' },
                            'odata-service': { url: 'https://odata.example.com/odata' }
                        },
                        'html5-apps-repo': {}
                    }
                }
            ];

            const result = getBackendUrlsFromServiceKeys(serviceKeys);

            expect(result).toEqual(['https://backend.example.com/api', 'https://odata.example.com/odata']);
        });

        test('should return empty array when no service keys', () => {
            expect(getBackendUrlsFromServiceKeys([])).toEqual([]);
        });

        test('should return empty array when service keys is undefined', () => {
            expect(getBackendUrlsFromServiceKeys(undefined as any)).toEqual([]);
        });

        test('should return empty array when endpoints is missing', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {},
                        'html5-apps-repo': {}
                    }
                }
            ];

            const result = getBackendUrlsFromServiceKeys(serviceKeys);

            expect(result).toEqual([]);
        });

        test('should skip endpoints without url property', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {
                            'backend-service': { url: 'https://backend.example.com/api' },
                            'invalid-service': {}
                        },
                        'html5-apps-repo': {}
                    }
                }
            ];

            const result = getBackendUrlsFromServiceKeys(serviceKeys);

            expect(result).toEqual(['https://backend.example.com/api']);
        });

        test('should handle empty endpoints object', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {},
                        'html5-apps-repo': {}
                    }
                }
            ];

            const result = getBackendUrlsFromServiceKeys(serviceKeys);

            expect(result).toEqual([]);
        });
    });

    describe('getOAuthPathsFromXsApp', () => {
        const mockZipEntries = [] as AdmZip.IZipEntry[];

        beforeEach(() => {
            mockExtractXSApp.mockReturnValue(undefined);
        });

        test('should return empty array when xs-app or routes are missing', () => {
            mockExtractXSApp.mockReturnValue(undefined);
            expect(getOAuthPathsFromXsApp(mockZipEntries)).toEqual([]);

            mockExtractXSApp.mockReturnValue({} as XsApp);
            expect(getOAuthPathsFromXsApp(mockZipEntries)).toEqual([]);

            mockExtractXSApp.mockReturnValue({ routes: [] } as XsApp);
            expect(getOAuthPathsFromXsApp(mockZipEntries)).toEqual([]);
        });

        test('should extract paths from routes', () => {
            mockExtractXSApp.mockReturnValue({
                routes: [
                    { source: '/sap/opu/odata', service: 'odata-service' },
                    { source: '/api/v1', service: 'api-service' },
                    { source: '/static', service: 'html5-apps-repo-rt' },
                    { service: 'api-service' }
                ]
            } as XsApp);

            const result = getOAuthPathsFromXsApp(mockZipEntries);

            expect(result).toEqual(['/sap/opu/odata', '/api/v1']);
        });

        test('should clean regex patterns from paths', () => {
            // Test removing leading ^ and trailing $
            mockExtractXSApp.mockReturnValue({
                routes: [{ source: '^/sap/opu/odata$', service: 'odata-service' }]
            } as XsApp);
            expect(getOAuthPathsFromXsApp(mockZipEntries)).toEqual(['/sap/opu/odata']);

            // Test removing capture groups (note: /api/(.*)/v1 becomes /api/v1 after normalization)
            mockExtractXSApp.mockReturnValue({
                routes: [
                    { source: '/sap/opu/odata(.*)', service: 'odata-service' },
                    { source: '/api/(.*)/v1', service: 'api-service' }
                ]
            } as XsApp);
            expect(getOAuthPathsFromXsApp(mockZipEntries)).toEqual(['/sap/opu/odata', '/api/v1']);

            // Test removing regex quantifiers
            mockExtractXSApp.mockReturnValue({
                routes: [
                    { source: '/sap/opu/odata$1', service: 'odata-service' },
                    { source: '/api/v1$2', service: 'api-service' }
                ]
            } as XsApp);
            expect(getOAuthPathsFromXsApp(mockZipEntries)).toEqual(['/sap/opu/odata', '/api/v1']);

            // Test removing trailing * and optional /
            mockExtractXSApp.mockReturnValue({
                routes: [
                    { source: '/sap/opu/odata/*', service: 'odata-service' },
                    { source: '/api/v1*', service: 'api-service' }
                ]
            } as XsApp);
            expect(getOAuthPathsFromXsApp(mockZipEntries)).toEqual(['/sap/opu/odata', '/api/v1']);

            // Test complex regex pattern
            mockExtractXSApp.mockReturnValue({
                routes: [{ source: '^/sap/opu/odata(.*)$1/*', service: 'odata-service' }]
            } as XsApp);
            expect(getOAuthPathsFromXsApp(mockZipEntries)).toEqual(['/sap/opu/odata']);
        });

        test('should remove duplicate paths', () => {
            mockExtractXSApp.mockReturnValue({
                routes: [
                    { source: '/sap/opu/odata', service: 'odata-service' },
                    { source: '/sap/opu/odata', service: 'another-service' },
                    { source: '/api/v1', service: 'api-service' }
                ]
            } as XsApp);

            const result = getOAuthPathsFromXsApp(mockZipEntries);

            expect(result).toEqual(['/sap/opu/odata', '/api/v1']);
        });

        test('should handle edge cases', () => {
            mockExtractXSApp.mockReturnValue({
                routes: [
                    { source: '/sap/opu/odata', service: 'odata-service' },
                    { source: '^$', service: 'api-service' },
                    { source: '(.*)', service: 'another-service' }
                ]
            } as XsApp);
            expect(getOAuthPathsFromXsApp(mockZipEntries)).toEqual(['/sap/opu/odata']);

            mockExtractXSApp.mockReturnValue({
                routes: [{ source: '/sap/opu/odata(.*)(.*)', service: 'odata-service' }]
            } as XsApp);
            expect(getOAuthPathsFromXsApp(mockZipEntries)).toEqual(['/sap/opu/odata']);
        });
    });

    describe('getServiceKeyDestinations', () => {
        test('should extract endpoint destinations from service keys with valid endpoints', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {
                            backend: {
                                url: '/backend-url',
                                destination: 'backend-destination'
                            },
                            odata: {
                                url: '/odata-url',
                                destination: 'odata-destination'
                            }
                        }
                    }
                },
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri-2',
                        endpoints: {
                            api: {
                                url: '/api-url',
                                destination: 'api-destination'
                            }
                        }
                    }
                }
            ];

            const result = getServiceKeyDestinations(serviceKeys);

            expect(result).toEqual([
                { name: 'backend-destination', url: '/backend-url' },
                { name: 'odata-destination', url: '/odata-url' },
                { name: 'api-destination', url: '/api-url' }
            ]);
        });

        test('should return empty array when service keys are empty or endpoints are missing/invalid', () => {
            expect(getServiceKeyDestinations([])).toEqual([]);

            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {}
                    }
                },
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri-2'
                        // endpoints missing
                    } as ServiceKeys['credentials']
                },
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri-3',
                        endpoints: null as any
                    }
                }
            ];

            expect(getServiceKeyDestinations(serviceKeys)).toEqual([]);
        });

        test('should skip endpoints missing url or destination', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {
                            valid: {
                                url: '/valid-url',
                                destination: 'valid-destination'
                            },
                            missingUrl: {
                                destination: 'missing-url-destination'
                            },
                            missingDestination: {
                                url: '/missing-dest-url'
                            },
                            missingBoth: {}
                        }
                    }
                }
            ];

            const result = getServiceKeyDestinations(serviceKeys);

            expect(result).toEqual([{ name: 'valid-destination', url: '/valid-url' }]);
        });

        test('should deduplicate destinations exposed by multiple service keys of the same instance', () => {
            const sharedEndpoints = {
                controller: { url: '/controller-url', destination: 'apm-controller-api' },
                recommendation: { url: '/recommendation-url', destination: 'recommendation-srv' }
            };
            const serviceKeys: ServiceKeys[] = [
                { credentials: { uaa: {} as any, uri: 'uri-1', endpoints: { ...sharedEndpoints } } },
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'uri-2',
                        endpoints: { controller: sharedEndpoints.controller }
                    }
                },
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'uri-3',
                        endpoints: {
                            ...sharedEndpoints,
                            caseManagement: { url: '/case-url', destination: 'case-management-srv' }
                        }
                    }
                }
            ];

            const result = getServiceKeyDestinations(serviceKeys);

            expect(result).toEqual([
                { name: 'apm-controller-api', url: '/controller-url' },
                { name: 'recommendation-srv', url: '/recommendation-url' },
                { name: 'case-management-srv', url: '/case-url' }
            ]);
        });

        test('should keep only the first endpoint when several endpoints in one key share a destination name', () => {
            const serviceKeys: ServiceKeys[] = [
                {
                    credentials: {
                        uaa: {} as any,
                        uri: 'test-uri',
                        endpoints: {
                            first: { url: '/first-url', destination: 'shared-destination' },
                            second: { url: '/second-url', destination: 'shared-destination' }
                        }
                    }
                }
            ];

            const result = getServiceKeyDestinations(serviceKeys);

            expect(result).toEqual([{ name: 'shared-destination', url: '/first-url' }]);
        });
    });

    describe('findServiceInstancesForApp', () => {
        const mockLogger = {
            log: jest.fn(),
            warn: jest.fn(),
            error: jest.fn(),
            info: jest.fn(),
            debug: jest.fn()
        } as unknown as ToolsLogger;
        const cfConfig = {
            org: { Name: 'org', GUID: 'org-guid' },
            space: { Name: 'space', GUID: 'space-guid' },
            token: 'token',
            url: 'eu10.hana.ondemand.com'
        } as CfConfig;

        const instance = (name: string, guid: string) => ({ name, guid, service: 'svc', servicePlan: 'plan' });
        const serviceInfo = {
            serviceKeys: [
                {
                    credentials: {
                        uaa: { clientid: 'id', clientsecret: 'secret', url: 'https://auth.example' },
                        uri: 'https://repo.example',
                        endpoints: {},
                        'html5-apps-repo': { app_host_id: 'host' }
                    }
                }
            ],
            serviceInstance: { name: 'instance', guid: 'si-guid' }
        };

        test('reports complete empty discovery without probing when there are no instances', async () => {
            mockGetAdpServiceInstances.mockResolvedValue([]);

            const result = await findServiceInstancesForApp('target-app', cfConfig, mockLogger);

            expect(result.matches).toEqual([]);
            expect(mockGetSapCloudServiceName).not.toHaveBeenCalled();
            expect(mockGetAdaptableBusinessServices).not.toHaveBeenCalled();
            expect(mockGetBusinessServiceInfo).not.toHaveBeenCalled();
        });

        test('excludes non-adaptable instances without creating a service key', async () => {
            mockGetAdpServiceInstances.mockResolvedValue([instance('inst-1', 'guid-1')]);
            mockGetSapCloudServiceName.mockResolvedValue('cloud-a');
            mockGetAdaptableBusinessServices.mockResolvedValue(new Set<string>());

            const result = await findServiceInstancesForApp('target-app', cfConfig, mockLogger);

            expect(result.matches).toEqual([]);
            // getBusinessServiceInfo creates a key as a side effect — it must not run for excluded instances.
            expect(mockGetBusinessServiceInfo).not.toHaveBeenCalled();
        });

        test('returns the single adaptable instance that exposes the app', async () => {
            const inst = instance('inst-1', 'guid-1');
            mockGetAdpServiceInstances.mockResolvedValue([inst]);
            mockGetSapCloudServiceName.mockResolvedValue('cloud-a');
            mockGetAdaptableBusinessServices.mockResolvedValue(new Set(['cloud-a']));
            mockGetBusinessServiceInfo.mockResolvedValue(serviceInfo);
            mockGetFDCApps.mockResolvedValue([{ appId: 'target-app' } as CFApp]);

            const result = await findServiceInstancesForApp('target-app', cfConfig, mockLogger);

            expect(result).toEqual({ matches: [inst], incompleteInstances: [] });
            expect(mockGetBusinessServiceInfo).toHaveBeenCalledWith('inst-1', cfConfig, mockLogger);
        });

        test('excludes an adaptable instance whose apps do not include the app', async () => {
            mockGetAdpServiceInstances.mockResolvedValue([instance('inst-1', 'guid-1')]);
            mockGetSapCloudServiceName.mockResolvedValue('cloud-a');
            mockGetAdaptableBusinessServices.mockResolvedValue(new Set(['cloud-a']));
            mockGetBusinessServiceInfo.mockResolvedValue(serviceInfo);
            mockGetFDCApps.mockResolvedValue([{ appId: 'other-app' } as CFApp]);

            const result = await findServiceInstancesForApp('target-app', cfConfig, mockLogger);

            expect(result.matches).toEqual([]);
        });

        test('returns every instance that exposes the app', async () => {
            const inst1 = instance('inst-1', 'guid-1');
            const inst2 = instance('inst-2', 'guid-2');
            mockGetAdpServiceInstances.mockResolvedValue([inst1, inst2]);
            mockGetSapCloudServiceName.mockImplementation((guid) =>
                Promise.resolve(guid === 'guid-1' ? 'cloud-a' : 'cloud-b')
            );
            mockGetAdaptableBusinessServices.mockResolvedValue(new Set(['cloud-a', 'cloud-b']));
            mockGetBusinessServiceInfo.mockResolvedValue(serviceInfo);
            mockGetFDCApps.mockResolvedValue([{ appId: 'target-app' } as CFApp]);

            const result = await findServiceInstancesForApp('target-app', cfConfig, mockLogger);

            expect(result).toEqual({ matches: [inst1, inst2], incompleteInstances: [] });
        });

        test('preserves candidate order when probes finish in reverse order', async () => {
            const inst1 = instance('inst-1', 'guid-1');
            const inst2 = instance('inst-2', 'guid-2');
            const completedProbes: string[] = [];
            mockGetAdpServiceInstances.mockResolvedValue([inst1, inst2]);
            mockGetSapCloudServiceName.mockResolvedValue('cloud-a');
            mockGetAdaptableBusinessServices.mockResolvedValue(new Set(['cloud-a']));
            mockGetBusinessServiceInfo.mockResolvedValue(serviceInfo);
            mockGetFDCApps
                .mockImplementationOnce(async () => {
                    await setImmediate();
                    completedProbes.push(inst1.name);
                    return mockApps;
                })
                .mockImplementationOnce(async () => {
                    completedProbes.push(inst2.name);
                    return mockApps;
                });

            const result = await findServiceInstancesForApp('app-1', cfConfig, mockLogger);

            expect(completedProbes).toEqual([inst2.name, inst1.name]);
            expect(result).toEqual({ matches: [inst1, inst2], incompleteInstances: [] });
        });

        test('skips an instance whose business-service name lookup fails, keeping the others', async () => {
            const inst2 = instance('inst-2', 'guid-2');
            mockGetAdpServiceInstances.mockResolvedValue([instance('inst-1', 'guid-1'), inst2]);
            mockGetSapCloudServiceName.mockImplementation((guid) =>
                guid === 'guid-1' ? Promise.reject(new Error('boom')) : Promise.resolve('cloud-b')
            );
            mockGetAdaptableBusinessServices.mockResolvedValue(new Set(['cloud-b']));
            mockGetBusinessServiceInfo.mockResolvedValue(serviceInfo);
            mockGetFDCApps.mockResolvedValue([{ appId: 'target-app' } as CFApp]);

            const result = await findServiceInstancesForApp('target-app', cfConfig, mockLogger);

            expect(result.matches).toEqual([inst2]);
            expect(result.incompleteInstances).toEqual([
                expect.objectContaining({
                    instance: instance('inst-1', 'guid-1'),
                    code: 'service_instance_probe_failed'
                })
            ]);
        });

        test('reports a failed app inspection without throwing', async () => {
            mockGetAdpServiceInstances.mockResolvedValue([instance('inst-1', 'guid-1')]);
            mockGetSapCloudServiceName.mockResolvedValue('cloud-a');
            mockGetAdaptableBusinessServices.mockResolvedValue(new Set(['cloud-a']));
            mockGetBusinessServiceInfo.mockRejectedValue(new Error('boom'));

            const result = await findServiceInstancesForApp('target-app', cfConfig, mockLogger);

            expect(result.matches).toEqual([]);
        });

        test('reports an instance without business-service metadata as unresolved', async () => {
            mockGetAdpServiceInstances.mockResolvedValue([instance('inst-1', 'guid-1')]);
            mockGetSapCloudServiceName.mockResolvedValue(undefined);
            mockGetAdaptableBusinessServices.mockResolvedValue(new Set<string>());

            const result = await findServiceInstancesForApp('target-app', cfConfig, mockLogger);

            expect(result.matches).toEqual([]);
            expect(result.incompleteInstances).toEqual([
                expect.objectContaining({
                    instance: instance('inst-1', 'guid-1'),
                    code: 'service_metadata_unavailable'
                })
            ]);
            expect(mockGetAdaptableBusinessServices).toHaveBeenCalledWith([], cfConfig, mockLogger);
            expect(mockGetBusinessServiceInfo).not.toHaveBeenCalled();
        });

        test('returns one match and the failed candidate instead of claiming discovery is complete', async () => {
            const good = instance('inst-1', 'guid-1');
            const failed = instance('inst-2', 'guid-2');
            mockGetAdpServiceInstances.mockResolvedValue([good, failed]);
            mockGetSapCloudServiceName.mockResolvedValue('cloud-a');
            mockGetAdaptableBusinessServices.mockResolvedValue(new Set(['cloud-a']));
            mockGetBusinessServiceInfo.mockImplementation((name) =>
                name === 'inst-2' ? Promise.reject(new Error('unreachable')) : Promise.resolve(serviceInfo)
            );
            mockGetFDCApps.mockResolvedValue([{ appId: 'target-app' } as CFApp]);

            const result = await findServiceInstancesForApp('target-app', cfConfig, mockLogger);

            expect(result.matches).toEqual([good]);
            expect(result.incompleteInstances).toEqual([
                expect.objectContaining({ instance: failed, code: 'service_instance_probe_failed' })
            ]);
        });

        test('reports missing credentials as incomplete discovery', async () => {
            const unresolved = instance('inst-1', 'guid-1');
            mockGetAdpServiceInstances.mockResolvedValue([unresolved]);
            mockGetSapCloudServiceName.mockResolvedValue('cloud-a');
            mockGetAdaptableBusinessServices.mockResolvedValue(new Set(['cloud-a']));
            mockGetBusinessServiceInfo.mockResolvedValue(null);

            const result = await findServiceInstancesForApp('target-app', cfConfig, mockLogger);

            expect(result.matches).toEqual([]);
            expect(result.incompleteInstances).toEqual([
                expect.objectContaining({ instance: unresolved, code: 'service_credentials_unavailable' })
            ]);
        });
    });
});
