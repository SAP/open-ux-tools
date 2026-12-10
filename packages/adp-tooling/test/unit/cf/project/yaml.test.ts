import { jest } from '@jest/globals';
import { join } from 'node:path';
import type { MemFsEditor as Editor } from 'mem-fs-editor';
import { create } from 'mem-fs-editor';
import { create as createStorage } from 'mem-fs';
import { load as yamlLoad, dump as yamlDump } from 'js-yaml';

import type { ToolsLogger } from '@sap-ux/logger';

// Create mocks before any source modules are loaded
const mockExistsSync = jest.fn<typeof realFs.existsSync>();
const mockReaddirSync = jest.fn() as jest.Mock;
const mockCreateServices = jest.fn() as jest.Mock;
const mockCreateServiceInstance = jest.fn() as jest.Mock;
const mockGetOrCreateServiceInstanceKeys = jest.fn() as jest.Mock;
const mockGetYamlContent = jest.fn() as jest.Mock;
const mockGetProjectNameForXsSecurity = jest.fn() as jest.Mock;
const mockGetServiceKeyDestinations = jest.fn().mockImplementation((serviceKeys) => {
    const results: Array<{ name: string; url: string }> = [];
    for (const key of serviceKeys) {
        const endpoints = key.credentials?.endpoints;
        if (endpoints && typeof endpoints === 'object') {
            for (const endpointKey in endpoints) {
                const endpoint = endpoints[endpointKey];
                if (endpoint?.url && endpoint.destination) {
                    results.push({ name: endpoint.destination, url: endpoint.url });
                }
            }
        }
    }
    return results;
});

const realFs = await import('node:fs');
jest.unstable_mockModule('node:fs', () => ({
    ...realFs,
    existsSync: mockExistsSync,
    readdirSync: mockReaddirSync,
    default: { ...realFs.default, existsSync: mockExistsSync, readdirSync: mockReaddirSync }
}));

jest.unstable_mockModule('../../../../src/cf/services/api', () => ({
    createServices: mockCreateServices,
    createServiceInstance: mockCreateServiceInstance,
    getOrCreateServiceInstanceKeys: mockGetOrCreateServiceInstanceKeys
}));

jest.unstable_mockModule('../../../../src/cf/app/discovery', () => ({
    getServiceKeyDestinations: mockGetServiceKeyDestinations
}));

jest.unstable_mockModule('../../../../src/cf/project/yaml-loader', () => ({
    getProjectNameForXsSecurity: mockGetProjectNameForXsSecurity,
    getYamlContent: mockGetYamlContent
}));

const {
    isMtaProject,
    getSAPCloudService,
    getRouterType,
    getAppParamsFromUI5Yaml,
    getCfProjectSpaceGuid,
    adjustMtaYaml,
    addConnectivityServiceToMta,
    addExistingServiceToMta
} = await import('../../../../src/cf/project/yaml.js');
const { AppRouterType } = await import('../../../../src/types.js');
import type { MtaYaml, CfUI5Yaml, ServiceKeys, CfServiceInstanceChoice } from '../../../../src/types.js';

describe('YAML Project Functions', () => {
    const mockLogger = {
        debug: jest.fn(),
        log: jest.fn()
    } as unknown as ToolsLogger;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('isMtaProject', () => {
        const selectedPath = '/test/project';
        const mtaYamlPath = join(selectedPath, 'mta.yaml');

        test('should return true when mta.yaml exists', () => {
            mockExistsSync.mockReturnValue(true);

            const result = isMtaProject(selectedPath);

            expect(mockExistsSync).toHaveBeenCalledWith(mtaYamlPath);
            expect(result).toBe(true);
        });
    });

    describe('addExistingServiceToMta', () => {
        const projectPath = '/test/project';
        const mtaYamlPath = join(projectPath, 'mta.yaml');
        const instance: CfServiceInstanceChoice = {
            name: 'my-service',
            service: 'abap',
            servicePlan: 'standard'
        };

        const createMemFs = (content?: MtaYaml): Editor => {
            const memFs = create(createStorage());
            if (content) {
                memFs.write(mtaYamlPath, yamlDump(content));
            }
            return memFs;
        };

        const readResources = (memFs: Editor): MtaYaml['resources'] =>
            (yamlLoad(memFs.read(mtaYamlPath)) as MtaYaml).resources;

        test('appends an existing-service resource for the selected instance', () => {
            const memFs = createMemFs({ '_schema-version': '3.2', ID: 'proj', version: '0.0.1', resources: [] });

            addExistingServiceToMta(projectPath, instance, memFs, mockLogger);

            expect(readResources(memFs)).toEqual([
                {
                    name: 'my-service',
                    type: 'org.cloudfoundry.existing-service',
                    parameters: {
                        service: 'abap',
                        'service-plan': 'standard',
                        'service-name': 'my-service'
                    }
                }
            ]);
        });

        test('creates the resources array when the yaml has none', () => {
            const memFs = createMemFs({ '_schema-version': '3.2', ID: 'proj', version: '0.0.1' });

            addExistingServiceToMta(projectPath, instance, memFs, mockLogger);

            expect(readResources(memFs)).toHaveLength(1);
        });

        test('is idempotent when the instance is already bound', () => {
            const memFs = createMemFs({
                '_schema-version': '3.2',
                ID: 'proj',
                version: '0.0.1',
                resources: [
                    {
                        name: 'my-service',
                        type: 'org.cloudfoundry.existing-service',
                        parameters: { service: 'abap', 'service-plan': 'standard', 'service-name': 'my-service' }
                    }
                ]
            });

            addExistingServiceToMta(projectPath, instance, memFs, mockLogger);

            expect(readResources(memFs)).toHaveLength(1);
        });

        test('appends a unique numeric suffix when the resource name collides', () => {
            const memFs = createMemFs({
                '_schema-version': '3.2',
                ID: 'proj',
                version: '0.0.1',
                resources: [
                    { name: 'my-service', type: 'org.cloudfoundry.managed-service', parameters: {} },
                    { name: 'my-service-1', type: 'org.cloudfoundry.managed-service', parameters: {} }
                ]
            });

            addExistingServiceToMta(projectPath, instance, memFs, mockLogger);

            const resources = readResources(memFs) ?? [];
            const added = resources.find((resource) => resource.type === 'org.cloudfoundry.existing-service');
            expect(added?.name).toBe('my-service-2');
            expect(added?.parameters?.['service-name']).toBe('my-service');
        });

        test('does nothing when mta.yaml does not exist', () => {
            const memFs = createMemFs();

            addExistingServiceToMta(projectPath, instance, memFs, mockLogger);

            expect(memFs.exists(mtaYamlPath)).toBe(false);
        });
    });

    describe('getSAPCloudService', () => {
        test('should return SAP cloud service from destination', () => {
            const yamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [
                    {
                        name: 'test-destination-content',
                        type: 'com.sap.application.content',
                        parameters: {
                            content: {
                                instance: {
                                    destinations: [
                                        {
                                            Name: 'test-html_repo_host',
                                            ServiceInstanceName: 'test-instance',
                                            ServiceKeyName: 'test-key',
                                            'sap.cloud.service': 'my_service_name'
                                        }
                                    ]
                                }
                            }
                        }
                    }
                ]
            };

            const result = getSAPCloudService(yamlContent);

            expect(result).toBe('my.service.name');
        });

        test('should return empty string when no destination found', () => {
            const yamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: []
            };

            const result = getSAPCloudService(yamlContent);

            expect(result).toBe('');
        });

        test('should return empty string when no html_repo_host destination', () => {
            const yamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [
                    {
                        name: 'test-destination-content',
                        type: 'com.sap.application.content',
                        parameters: {
                            content: {
                                instance: {
                                    destinations: [
                                        {
                                            Name: 'other-destination',
                                            ServiceInstanceName: 'other-instance',
                                            ServiceKeyName: 'other-key',
                                            'sap.cloud.service': 'other_service'
                                        }
                                    ]
                                }
                            }
                        }
                    }
                ]
            };

            const result = getSAPCloudService(yamlContent);

            expect(result).toBe('');
        });
    });

    describe('getRouterType', () => {
        test('should return STANDALONE when approuter module exists', () => {
            const yamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [
                    {
                        name: 'test-approuter',
                        type: 'some.approuter'
                    }
                ]
            };

            const result = getRouterType(yamlContent);

            expect(result).toBe(AppRouterType.STANDALONE);
        });

        test('should return MANAGED when destination-content module exists', () => {
            const yamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [
                    {
                        name: 'test-destination-content',
                        type: 'some.sap.application.content'
                    }
                ]
            };

            const result = getRouterType(yamlContent);

            expect(result).toBe(AppRouterType.MANAGED);
        });

        test('should return MANAGED when no approuter modules exist', () => {
            const yamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [
                    {
                        name: 'other-module',
                        type: 'html5'
                    }
                ]
            };

            const result = getRouterType(yamlContent);

            expect(result).toBe(AppRouterType.MANAGED);
        });
    });

    describe('getAppParamsFromUI5Yaml', () => {
        const projectPath = '/test/project';
        const ui5YamlPath = join(projectPath, 'ui5.yaml');

        test('should return app params from UI5 YAML', () => {
            const mockUI5Yaml: CfUI5Yaml = {
                specVersion: '3.0',
                type: 'application',
                metadata: {
                    name: 'test-app'
                },
                builder: {
                    customTasks: [
                        {
                            name: 'test-task',
                            configuration: {
                                appHostId: 'test-app-host-id',
                                appName: 'test-app',
                                appVersion: '1.0.0',
                                moduleName: 'test-module',
                                org: 'test-org',
                                space: 'test-space-guid',
                                html5RepoRuntime: 'test-runtime',
                                sapCloudService: 'test-service',
                                serviceInstanceName: 'test-service-instance-name',
                                serviceInstanceGuid: 'test-service-instance-guid'
                            }
                        }
                    ]
                }
            };

            mockGetYamlContent.mockReturnValue(mockUI5Yaml);

            const result = getAppParamsFromUI5Yaml(projectPath);

            expect(mockGetYamlContent).toHaveBeenCalledWith(ui5YamlPath);
            expect(result).toEqual({
                appHostId: 'test-app-host-id',
                appName: 'test-app',
                appVersion: '1.0.0',
                spaceGuid: 'test-space-guid'
            });
        });

        test('should return empty strings when configuration is missing', () => {
            const mockUI5Yaml: CfUI5Yaml = {
                specVersion: '3.0',
                type: 'application',
                metadata: {
                    name: 'test-app'
                },
                builder: {
                    customTasks: []
                }
            };

            mockGetYamlContent.mockReturnValue(mockUI5Yaml);

            const result = getAppParamsFromUI5Yaml(projectPath);

            expect(mockGetYamlContent).toHaveBeenCalledWith(ui5YamlPath);
            expect(result).toEqual({
                appHostId: '',
                appName: '',
                appVersion: '',
                spaceGuid: ''
            });
        });
    });

    describe('getCfProjectSpaceGuid', () => {
        const projectPath = '/test/project';

        const ui5WithSpace = (space?: string): CfUI5Yaml => ({
            specVersion: '3.0',
            type: 'application',
            metadata: { name: 'test-app' },
            builder: {
                customTasks: [
                    {
                        name: 'app-variant-bundler-build',
                        configuration: space === undefined ? {} : { space }
                    }
                ]
            }
        });

        const dirent = (name: string, isDir = true) => ({ name, isDirectory: () => isDir });

        test('should return the space GUID from an app subfolder (MTA layout)', () => {
            mockReaddirSync.mockReturnValue([dirent('app1'), dirent('mta.yaml', false)]);
            // root ui5.yaml absent, subfolder app1/ui5.yaml present
            mockExistsSync.mockImplementation((p) => String(p) === join(projectPath, 'app1', 'ui5.yaml'));
            mockGetYamlContent.mockReturnValue(ui5WithSpace('space-guid-1'));

            expect(getCfProjectSpaceGuid(projectPath)).toBe('space-guid-1');
            expect(mockGetYamlContent).toHaveBeenCalledWith(join(projectPath, 'app1', 'ui5.yaml'));
        });

        test('should return the space GUID from the root (standalone ADP layout)', () => {
            mockReaddirSync.mockReturnValue([]);
            mockExistsSync.mockImplementation((p) => String(p) === join(projectPath, 'ui5.yaml'));
            mockGetYamlContent.mockReturnValue(ui5WithSpace('space-guid-root'));

            expect(getCfProjectSpaceGuid(projectPath)).toBe('space-guid-root');
        });

        test('should return undefined when no ui5.yaml is found', () => {
            mockReaddirSync.mockReturnValue([dirent('app1')]);
            mockExistsSync.mockReturnValue(false);

            expect(getCfProjectSpaceGuid(projectPath)).toBeUndefined();
            expect(mockGetYamlContent).not.toHaveBeenCalled();
        });

        test('should return undefined when the found ui5.yaml has no space', () => {
            mockReaddirSync.mockReturnValue([dirent('app1')]);
            mockExistsSync.mockImplementation((p) => String(p) === join(projectPath, 'app1', 'ui5.yaml'));
            mockGetYamlContent.mockReturnValue(ui5WithSpace(undefined));

            expect(getCfProjectSpaceGuid(projectPath)).toBeUndefined();
        });

        test('should fall back to the root check and log when the directory scan fails', () => {
            mockReaddirSync.mockImplementation(() => {
                throw new Error('scan error');
            });
            mockExistsSync.mockImplementation((p) => String(p) === join(projectPath, 'ui5.yaml'));
            mockGetYamlContent.mockReturnValue(ui5WithSpace('space-guid-root'));

            expect(getCfProjectSpaceGuid(projectPath, mockLogger)).toBe('space-guid-root');
            expect(mockLogger.log).toHaveBeenCalled();
        });
    });

    describe('adjustMtaYaml', () => {
        const projectPath = '/test/project';
        const moduleName = 'test-module';
        const businessSolutionName = 'test.solution';
        const businessService = 'test-service';
        const spaceGuid = 'test-space-guid';

        // Mock mem-fs editor
        let mockMemFs: jest.MockedObject<Editor>;

        beforeEach(() => {
            jest.spyOn(Date, 'now').mockReturnValue(1234567890);
            mockMemFs = {
                write: jest.fn(),
                // adjustMtaYaml guards its disk read with memFs.exists; existing MTA projects have a yaml.
                exists: jest.fn().mockReturnValue(true)
            } as unknown as jest.MockedObject<Editor>;
        });

        afterEach(() => {
            jest.restoreAllMocks();
        });

        test('should adjust MTA YAML for standalone approuter', async () => {
            const mtaYamlPath = join(projectPath, 'mta.yaml');
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [],
                resources: []
            };

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);

            await adjustMtaYaml(
                {
                    projectPath,
                    adpProjectName: 'test-adp-project',
                    appRouterType: AppRouterType.STANDALONE,
                    spaceGuid,
                    businessSolutionName,
                    businessService
                },
                mockMemFs,
                '1234567890',
                undefined,
                mockLogger
            );

            expect(mockGetYamlContent).toHaveBeenCalledWith(mtaYamlPath);
            expect(mockCreateServices).toHaveBeenCalled();
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.any(String));
        });

        test('should adjust MTA YAML for managed approuter', async () => {
            const mtaYamlPath = join(projectPath, 'mta.yaml');
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [],
                resources: []
            };

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);

            await adjustMtaYaml(
                {
                    projectPath,
                    adpProjectName: 'test-adp-project',
                    appRouterType: AppRouterType.MANAGED,
                    businessSolutionName,
                    spaceGuid,
                    businessService
                },
                mockMemFs,
                '1234567890',
                undefined,
                mockLogger
            );

            expect(mockGetYamlContent).toHaveBeenCalledWith(mtaYamlPath);
            expect(mockCreateServices).toHaveBeenCalled();
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.any(String));
        });

        test('should auto-detect approuter type when not provided', async () => {
            const mtaYamlPath = join(projectPath, 'mta.yaml');
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [
                    {
                        name: 'test-approuter',
                        type: 'some.approuter'
                    }
                ],
                resources: []
            };

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);

            await adjustMtaYaml(
                {
                    projectPath,
                    adpProjectName: 'test-adp-project',
                    appRouterType: null as unknown as AppRouterType,
                    businessSolutionName,
                    spaceGuid,
                    businessService
                },
                mockMemFs,
                '1234567890',
                undefined,
                mockLogger
            );

            expect(mockGetYamlContent).toHaveBeenCalledWith(mtaYamlPath);
            expect(mockCreateServices).toHaveBeenCalled();
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.any(String));
        });

        test('should throw error when file write fails', async () => {
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [],
                resources: []
            };

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);
            mockMemFs.write.mockImplementation(() => {
                throw new Error('Write failed');
            });

            await expect(
                adjustMtaYaml(
                    {
                        projectPath,
                        adpProjectName: 'test-adp-project',
                        appRouterType: AppRouterType.STANDALONE,
                        businessSolutionName,
                        spaceGuid,
                        businessService
                    },
                    mockMemFs,
                    '1234567890',
                    undefined,
                    mockLogger
                )
            ).rejects.toThrow('Write failed');
        });

        test('should handle existing approuter module for managed approuter', async () => {
            const mtaYamlPath = join(projectPath, 'mta.yaml');
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [
                    {
                        name: 'test-project-destination-content',
                        type: 'com.sap.application.content',
                        parameters: {
                            content: {
                                instance: {
                                    destinations: [
                                        {
                                            Name: 'existing-destination',
                                            ServiceInstanceName: 'existing-instance',
                                            ServiceKeyName: 'existing-key',
                                            'sap.cloud.service': 'existing.service'
                                        }
                                    ]
                                }
                            }
                        }
                    }
                ],
                resources: []
            };

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);

            await adjustMtaYaml(
                {
                    projectPath,
                    adpProjectName: 'test-adp-project',
                    appRouterType: AppRouterType.MANAGED,
                    businessSolutionName,
                    spaceGuid,
                    businessService
                },
                mockMemFs,
                '1234567890',
                undefined,
                mockLogger
            );

            expect(mockGetYamlContent).toHaveBeenCalledWith(mtaYamlPath);
            expect(mockCreateServices).toHaveBeenCalled();
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.any(String));
        });

        test('should adjust MTA YAML with service keys for managed approuter', async () => {
            const mtaYamlPath = join(projectPath, 'mta.yaml');
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [],
                resources: []
            };
            const mockServiceKeys = [
                {
                    credentials: {
                        uaa: { url: 'https://uaa.example.com' },
                        uri: 'https://service.example.com',
                        endpoints: {
                            endpoint1: {
                                url: 'https://endpoint1.example.com',
                                destination: 'endpoint1-dest'
                            },
                            endpoint2: {
                                url: 'https://endpoint2.example.com',
                                destination: 'endpoint2-dest'
                            }
                        }
                    }
                }
            ];

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);

            await adjustMtaYaml(
                {
                    projectPath,
                    adpProjectName: 'test-adp-project',
                    appRouterType: AppRouterType.MANAGED,
                    businessSolutionName,
                    businessService,
                    spaceGuid,
                    serviceKeys: mockServiceKeys as unknown as ServiceKeys[]
                },
                mockMemFs,
                '1234567890',
                undefined,
                mockLogger
            );

            expect(mockGetYamlContent).toHaveBeenCalledWith(mtaYamlPath);
            expect(mockCreateServices).toHaveBeenCalled();
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.any(String));
            const writtenContent = mockMemFs.write.mock.calls[0][1] as string;
            expect(writtenContent).toContain('endpoint1-dest');
            expect(writtenContent).toContain('https://endpoint1.example.com');
            expect(writtenContent).toContain('endpoint2-dest');
            expect(writtenContent).toContain('https://endpoint2.example.com');
        });

        test('should handle service keys with no endpoints', async () => {
            const mtaYamlPath = join(projectPath, 'mta.yaml');
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [],
                resources: []
            };
            const mockServiceKeys = [
                {
                    credentials: {
                        uaa: { url: 'https://uaa.example.com' },
                        uri: 'https://service.example.com',
                        endpoints: {}
                    }
                }
            ];

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);

            await adjustMtaYaml(
                {
                    projectPath,
                    adpProjectName: 'test-adp-project',
                    appRouterType: AppRouterType.MANAGED,
                    businessSolutionName,
                    businessService,
                    spaceGuid,
                    serviceKeys: mockServiceKeys as unknown as ServiceKeys[]
                },
                mockMemFs,
                '1234567890',
                undefined,
                mockLogger
            );

            expect(mockGetYamlContent).toHaveBeenCalledWith(mtaYamlPath);
            expect(mockCreateServices).toHaveBeenCalled();
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.any(String));
            const writtenContent = mockMemFs.write.mock.calls[0][1] as string;
            expect(writtenContent).toContain('test-service-service_instance_name');
            expect(writtenContent).not.toContain('endpoint');
        });

        test('should handle service keys with endpoints missing destination', async () => {
            const mtaYamlPath = join(projectPath, 'mta.yaml');
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [],
                resources: []
            };
            const mockServiceKeys = [
                {
                    credentials: {
                        uaa: { url: 'https://uaa.example.com' },
                        uri: 'https://service.example.com',
                        endpoints: {
                            endpoint1: {
                                url: 'https://endpoint1.example.com'
                            }
                        }
                    }
                }
            ];

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);

            await adjustMtaYaml(
                {
                    projectPath,
                    adpProjectName: 'test-adp-project',
                    appRouterType: AppRouterType.MANAGED,
                    businessSolutionName,
                    businessService,
                    spaceGuid,
                    serviceKeys: mockServiceKeys as unknown as ServiceKeys[]
                },
                mockMemFs,
                '1234567890',
                undefined,
                mockLogger
            );

            expect(mockGetYamlContent).toHaveBeenCalledWith(mtaYamlPath);
            expect(mockCreateServices).toHaveBeenCalled();
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.any(String));
            const writtenContent = mockMemFs.write.mock.calls[0][1] as string;
            expect(writtenContent).toContain('test-service-service_instance_name');
            expect(writtenContent).not.toContain('https://endpoint1.example.com');
        });

        test('should handle service keys without credentials', async () => {
            const mtaYamlPath = join(projectPath, 'mta.yaml');
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [],
                resources: []
            };
            const mockServiceKeys = [
                {
                    credentials: null as any
                }
            ];

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);

            await adjustMtaYaml(
                {
                    projectPath,
                    adpProjectName: 'test-adp-project',
                    appRouterType: AppRouterType.MANAGED,
                    businessSolutionName,
                    businessService,
                    spaceGuid,
                    serviceKeys: mockServiceKeys
                },
                mockMemFs,
                '1234567890',
                undefined,
                mockLogger
            );

            expect(mockGetYamlContent).toHaveBeenCalledWith(mtaYamlPath);
            expect(mockCreateServices).toHaveBeenCalled();
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.any(String));
            const writtenContent = mockMemFs.write.mock.calls[0][1] as string;
            expect(writtenContent).toContain('test-service-service_instance_name');
            expect(writtenContent).not.toContain('endpoint');
        });

        test('should add required modules and move FLP module to last position', async () => {
            const mtaYamlPath = join(projectPath, 'mta.yaml');
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [
                    {
                        name: 'other-module',
                        type: 'html5'
                    },
                    {
                        name: 'test-flp-module',
                        type: 'com.sap.application.content',
                        requires: [
                            {
                                name: 'portal_resources_test-project',
                                parameters: {
                                    'service-key': {
                                        name: 'content-deploy-key'
                                    }
                                }
                            }
                        ]
                    },
                    {
                        name: 'another-module',
                        type: 'html5'
                    }
                ],
                resources: []
            };

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);

            await adjustMtaYaml(
                {
                    projectPath,
                    adpProjectName: 'test-adp-project',
                    appRouterType: AppRouterType.MANAGED,
                    businessSolutionName,
                    spaceGuid,
                    businessService
                },
                mockMemFs,
                '1234567890',
                undefined,
                mockLogger
            );

            // Verify the FLP module was moved to the last position
            const lastModule = mockYamlContent.modules![mockYamlContent.modules!.length - 1];
            expect(lastModule.name).toBe('test-flp-module');

            // Verify required modules were added to the FLP module
            const flpModule = mockYamlContent.modules!.find((m) => m.name === 'test-flp-module');
            expect(flpModule?.requires).toHaveLength(4);
            expect(flpModule?.requires?.map((r) => r.name)).toContain('portal_resources_test-project');
            expect(flpModule?.requires?.map((r) => r.name)).toContain('test-project_html_repo_host');
            expect(flpModule?.requires?.map((r) => r.name)).toContain('test-project_ui_deployer');
            expect(flpModule?.requires?.map((r) => r.name)).toContain('test-service');

            expect(mockGetYamlContent).toHaveBeenCalledWith(mtaYamlPath);
            expect(mockCreateServices).toHaveBeenCalled();
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.any(String));
        });

        test('should not modify FLP modules with wrong service-key name', async () => {
            const mtaYamlPath = join(projectPath, 'mta.yaml');
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [
                    {
                        name: 'test-flp-module',
                        type: 'com.sap.application.content',
                        requires: [
                            {
                                name: 'portal_resources_test-project',
                                parameters: {
                                    'service-key': {
                                        name: 'wrong-key' // Wrong key name
                                    }
                                }
                            }
                        ]
                    }
                ],
                resources: []
            };

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);

            await adjustMtaYaml(
                {
                    projectPath,
                    adpProjectName: 'test-adp-project',
                    appRouterType: AppRouterType.MANAGED,
                    businessSolutionName,
                    spaceGuid,
                    businessService
                },
                mockMemFs,
                '1234567890',
                undefined,
                mockLogger
            );

            // Verify the FLP module was not modified (no additional requires added)
            const flpModule = mockYamlContent.modules!.find((m) => m.name === 'test-flp-module');
            expect(flpModule?.requires).toHaveLength(1); // Only the original portal_resources
            expect(flpModule?.requires?.map((r) => r.name)).toContain('portal_resources_test-project');
            expect(flpModule?.requires?.map((r) => r.name)).not.toContain('test-project_html_repo_host');
            expect(flpModule?.requires?.map((r) => r.name)).not.toContain('test-project_ui_deployer');
            expect(flpModule?.requires?.map((r) => r.name)).not.toContain('test-service');

            // But managed approuter modules should still be added
            expect(mockYamlContent.modules).toHaveLength(4); // original + destination-content + ui-deployer + html5 module

            expect(mockGetYamlContent).toHaveBeenCalledWith(mtaYamlPath);
            expect(mockCreateServices).toHaveBeenCalled();
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.any(String));
        });

        test('should not add duplicate modules when they already exist', async () => {
            const mtaYamlPath = join(projectPath, 'mta.yaml');
            const mockYamlContent: MtaYaml = {
                '_schema-version': '3.2.0',
                ID: 'test-project',
                version: '1.0.0',
                modules: [
                    {
                        name: 'test-flp-module',
                        type: 'com.sap.application.content',
                        requires: [
                            {
                                name: 'portal_resources_test-project',
                                parameters: {
                                    'service-key': {
                                        name: 'content-deploy-key'
                                    }
                                }
                            },
                            { name: 'test-project_html_repo_host' } // Already exists
                        ]
                    }
                ],
                resources: []
            };

            mockGetYamlContent.mockReturnValue(mockYamlContent);
            mockGetProjectNameForXsSecurity.mockReturnValue('test_project_1234567890');
            mockCreateServices.mockResolvedValue(undefined);

            await adjustMtaYaml(
                {
                    projectPath,
                    adpProjectName: 'test-adp-project',
                    appRouterType: AppRouterType.MANAGED,
                    businessSolutionName,
                    spaceGuid,
                    businessService
                },
                mockMemFs,
                '1234567890',
                undefined,
                mockLogger
            );

            // Verify required modules were added but no duplicates
            const flpModule = mockYamlContent.modules!.find((m) => m.name === 'test-flp-module');
            expect(flpModule?.requires).toHaveLength(4); // original 2 + 2 new (no duplicate)
            expect(flpModule?.requires?.map((r) => r.name)).toContain('portal_resources_test-project');
            expect(flpModule?.requires?.map((r) => r.name)).toContain('test-project_html_repo_host');
            expect(flpModule?.requires?.map((r) => r.name)).toContain('test-project_ui_deployer');
            expect(flpModule?.requires?.map((r) => r.name)).toContain('test-service');

            // Verify no duplicate html_repo_host was added
            const htmlRepoHostCount = flpModule?.requires?.filter(
                (r) => r.name === 'test-project_html_repo_host'
            ).length;
            expect(htmlRepoHostCount).toBe(1);

            expect(mockGetYamlContent).toHaveBeenCalledWith(mtaYamlPath);
            expect(mockCreateServices).toHaveBeenCalled();
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.any(String));
        });
    });

    describe('addConnectivityServiceToMta', () => {
        const projectPath = '/test/project';
        const mtaYamlPath = join(projectPath, 'mta.yaml');
        const mockMtaYaml: MtaYaml = {
            '_schema-version': '3.2.0',
            ID: 'MyProject',
            version: '1.0.0',
            modules: [],
            resources: []
        };

        let mockMemFs: { write: jest.Mock };

        beforeEach(() => {
            mockMemFs = { write: jest.fn() };
        });

        test('should add connectivity resource when mta.yaml exists and resource is not yet present', async () => {
            mockExistsSync.mockReturnValue(true);
            mockGetYamlContent.mockReturnValue({ ...mockMtaYaml, resources: [] });

            await addConnectivityServiceToMta(projectPath, mockMemFs as unknown as Editor);

            expect(mockMemFs.write).toHaveBeenCalledWith(
                mtaYamlPath,
                expect.stringContaining('myproject-connectivity')
            );
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.stringContaining('connectivity'));
            expect(mockMemFs.write).toHaveBeenCalledWith(mtaYamlPath, expect.stringContaining('lite'));
            expect(mockMemFs.write).toHaveBeenCalledWith(
                mtaYamlPath,
                expect.stringContaining('service-name: myproject-connectivity')
            );
            expect(mockCreateServiceInstance).toHaveBeenCalledWith(
                'lite',
                'myproject-connectivity',
                'connectivity',
                expect.any(Object)
            );
            expect(mockGetOrCreateServiceInstanceKeys).toHaveBeenCalledWith(
                { names: ['myproject-connectivity'] },
                undefined
            );
        });

        test('should not create service when project has no mta.yaml', async () => {
            mockExistsSync.mockReturnValue(false);

            await addConnectivityServiceToMta(projectPath, mockMemFs as unknown as Editor);

            expect(mockMemFs.write).not.toHaveBeenCalled();
            expect(mockCreateServiceInstance).not.toHaveBeenCalled();
            expect(mockGetOrCreateServiceInstanceKeys).not.toHaveBeenCalled();
        });

        test('should not create service when yaml content cannot be read', async () => {
            mockExistsSync.mockReturnValue(true);
            mockGetYamlContent.mockReturnValue(null);

            await addConnectivityServiceToMta(projectPath, mockMemFs as unknown as Editor);

            expect(mockMemFs.write).not.toHaveBeenCalled();
            expect(mockCreateServiceInstance).not.toHaveBeenCalled();
            expect(mockGetOrCreateServiceInstanceKeys).not.toHaveBeenCalled();
        });

        test('should not create service when connectivity resource already exists (idempotent)', async () => {
            mockExistsSync.mockReturnValue(true);
            mockGetYamlContent.mockReturnValue({
                ...mockMtaYaml,
                resources: [
                    {
                        name: 'myproject-connectivity',
                        type: 'org.cloudfoundry.managed-service',
                        parameters: { service: 'connectivity', 'service-plan': 'lite' }
                    }
                ]
            });

            await addConnectivityServiceToMta(projectPath, mockMemFs as unknown as Editor);

            expect(mockMemFs.write).not.toHaveBeenCalled();
            expect(mockCreateServiceInstance).not.toHaveBeenCalled();
            expect(mockGetOrCreateServiceInstanceKeys).not.toHaveBeenCalled();
        });

        test('should not modify mta.yaml when createServiceInstance fails', async () => {
            mockExistsSync.mockReturnValue(true);
            mockGetYamlContent.mockReturnValue({ ...mockMtaYaml, resources: [] });
            mockCreateServiceInstance.mockRejectedValueOnce(new Error('CF error'));

            await expect(addConnectivityServiceToMta(projectPath, mockMemFs as unknown as Editor)).rejects.toThrow(
                'CF error'
            );

            expect(mockMemFs.write).not.toHaveBeenCalled();
        });
    });
});
