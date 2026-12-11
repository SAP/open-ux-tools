import { jest } from '@jest/globals';
import { TELEMETRY_MCP_SERVER_INITIALIZED, TELEMETRY_MCP_LIST_TOOLS } from '../../src/constant.js';

const setRequestHandlerMock = jest.fn();
const connectMock = jest.fn();

const sdkServer = {
    setRequestHandler: setRequestHandlerMock,
    connect: connectMock,
    getClientVersion: jest.fn<() => { name?: string; version?: string } | undefined>(),
    getClientCapabilities: jest.fn<() => object>(),
    elicitInput: jest.fn<() => Promise<object>>(),
    oninitialized: undefined as (() => void | Promise<void>) | undefined
};

jest.unstable_mockModule('@modelcontextprotocol/sdk/server/index.js', () => ({
    Server: jest.fn().mockImplementation(() => sdkServer)
}));

// Mock StdioServerTransport to prevent open handles
jest.unstable_mockModule('@modelcontextprotocol/sdk/server/stdio.js', () => ({
    StdioServerTransport: jest.fn().mockImplementation(() => ({
        start: jest.fn()
    }))
}));

jest.unstable_mockModule('../../src/telemetry', () => ({
    TelemetryHelper: {
        initTelemetrySettings: jest.fn(),
        initSessionId: jest.fn(),
        markToolStartTime: jest.fn(),
        sendTelemetry: jest.fn()
    },
    unknownTool: 'unknown-tool'
}));

// Mock tools module so we can spy on individual functions
const mockListFioriApps = jest.fn<any>();
const mockListFunctionalities = jest.fn<any>();
const mockGetFunctionalityDetails = jest.fn<any>();
const mockExecuteFunctionality = jest.fn<any>();
const mockDocSearch = jest.fn<any>();
const mockListSapSystems = jest.fn<any>();
const mockDownloadODataServiceMetadata = jest.fn<any>();
const mockGenerateFioriAppOData = jest.fn<any>();
const mockGenerateFioriAppCap = jest.fn<any>();
const mockGenerateAdaptationProject = jest.fn<any>();
const mockOpenAdaptationEditor = jest.fn<any>();
const mockAdpControllerExtension = jest.fn<any>();
const mockRunRtaWorkflowStep = jest.fn<any>();
const mockReadODataMetadataAdp = jest.fn<any>();
const mockDownloadBaseApp = jest.fn<() => Promise<object>>();
const mockLookupUi5Documentation = jest.fn<any>();
// Build the static tool list with ADP tools off, independent of the ambient env.
const savedAdpTools = process.env.SAP_FIORI_MCP_ADP_TOOLS;
delete process.env.SAP_FIORI_MCP_ADP_TOOLS;
const actualTools = await import('../../src/tools/index.js');
jest.unstable_mockModule('../../src/tools', () => ({
    ...actualTools,
    listFioriApps: mockListFioriApps,
    listFunctionalities: mockListFunctionalities,
    getFunctionalityDetails: mockGetFunctionalityDetails,
    executeFunctionality: mockExecuteFunctionality,
    docSearch: mockDocSearch,
    listSapSystems: mockListSapSystems,
    downloadODataServiceMetadata: mockDownloadODataServiceMetadata,
    generateFioriAppOData: mockGenerateFioriAppOData,
    generateFioriAppCap: mockGenerateFioriAppCap,
    generateAdaptationProject: mockGenerateAdaptationProject,
    openAdaptationEditor: mockOpenAdaptationEditor,
    adpControllerExtension: mockAdpControllerExtension,
    runRtaWorkflowStep: mockRunRtaWorkflowStep,
    readODataMetadataAdp: mockReadODataMetadataAdp,
    downloadBaseApp: mockDownloadBaseApp,
    lookupUi5Documentation: mockLookupUi5Documentation
}));

// Dynamic imports after mocks
const { Server } = await import('@modelcontextprotocol/sdk/server/index.js');
const { FioriFunctionalityServer } = await import('../../src/server.js');
const { TelemetryHelper, unknownTool } = await import('../../src/telemetry/index.js');
const tools = await import('../../src/tools/index.js');
if (savedAdpTools === undefined) {
    delete process.env.SAP_FIORI_MCP_ADP_TOOLS;
} else {
    process.env.SAP_FIORI_MCP_ADP_TOOLS = savedAdpTools;
}

describe('FioriFunctionalityServer', () => {
    afterEach(() => {
        jest.restoreAllMocks();
        setRequestHandlerMock.mockReset();
        sdkServer.getClientVersion.mockReset();
        sdkServer.getClientCapabilities.mockReset();
        sdkServer.elicitInput.mockReset();
        mockListFioriApps.mockReset();
        mockListFunctionalities.mockReset();
        mockGetFunctionalityDetails.mockReset();
        mockExecuteFunctionality.mockReset();
        mockDocSearch.mockReset();
        mockListSapSystems.mockReset();
        mockDownloadODataServiceMetadata.mockReset();
        mockGenerateFioriAppOData.mockReset();
        mockGenerateFioriAppCap.mockReset();
        mockGenerateAdaptationProject.mockReset();
        mockOpenAdaptationEditor.mockReset();
        mockAdpControllerExtension.mockReset();
        mockRunRtaWorkflowStep.mockReset();
        mockReadODataMetadataAdp.mockReset();
        mockDownloadBaseApp.mockReset();
        mockLookupUi5Documentation.mockReset();
    });

    // version cannot be hard coded as it will update on each new patch update
    test('Constructor', () => {
        // eslint-disable-next-line no-new
        new FioriFunctionalityServer();
        // Check initialization
        expect(Server).toHaveBeenCalledWith(
            { name: 'fiori-mcp', version: expect.any(String), title: expect.any(String), icons: expect.any(Array) },
            { capabilities: { tools: {} }, instructions: expect.any(String) }
        );
        expect(setRequestHandlerMock).toHaveBeenCalledTimes(2);
    });

    test('setup tools', async () => {
        // eslint-disable-next-line no-new
        new FioriFunctionalityServer();
        const setRequestHandlerCall = setRequestHandlerMock.mock.calls[0];
        const onRequestCB = setRequestHandlerCall[1];
        const result = await onRequestCB();
        expect(result.tools.map((tool: { name: string }) => tool.name)).toEqual([
            'search_docs',
            'list_fiori_apps',
            'list_sap_systems',
            'download_odata_service_metadata',
            'generate_fiori_app_odata',
            'generate_fiori_app_cap',
            'list_functionality',
            'get_functionality_details',
            'execute_functionality'
            // ADP tools are omitted — they require SAP_FIORI_MCP_ADP_TOOLS=true
        ]);
    });

    describe('SDK initialization observer', () => {
        test('preserves server instructions', () => {
            new FioriFunctionalityServer();
            const options = (Server as jest.Mock).mock.calls.at(-1)?.[1] as { instructions: string };
            expect(options.instructions).toMatchSnapshot();
        });

        test.each([
            [{ name: 'test-client', version: '1.2.3' }, 'test-client', '1.2.3'],
            [undefined, 'unknown-client', 'unknown-version'],
            [{ version: '1.2.3' }, 'unknown-client', '1.2.3'],
            [{ name: 'test-client' }, 'test-client', 'unknown-version']
        ])('records initialized client information: %j', async (client, name, version) => {
            sdkServer.getClientVersion.mockReturnValue(client as { name?: string; version?: string } | undefined);
            new FioriFunctionalityServer();
            await sdkServer.oninitialized?.();
            expect(TelemetryHelper.sendTelemetry).toHaveBeenCalledWith(TELEMETRY_MCP_SERVER_INITIALIZED, {
                mcpClientName: name,
                mcpClientVersion: version
            });
        });

        test('leaves protocol negotiation and capability registration to the SDK', () => {
            new FioriFunctionalityServer();
            const methods = setRequestHandlerMock.mock.calls.map(([schema]) => schema.shape.method.value);
            expect(methods).toEqual(['tools/list', 'tools/call']);
            const options = (Server as jest.Mock).mock.calls.at(-1)?.[1] as { instructions: string };
            expect(options.instructions).toContain('Call tools/list FIRST');
        });

        test('preserves client information in subsequent tool telemetry', async () => {
            sdkServer.getClientVersion.mockReturnValue({ name: 'my-custom-client', version: '2.0.0' });
            mockListFioriApps.mockResolvedValue({ applications: [] });
            new FioriFunctionalityServer();
            await sdkServer.oninitialized?.();
            const callback = setRequestHandlerMock.mock.calls[1][1];
            await callback({ params: { name: 'list_fiori_apps', arguments: { projectPath: '/test/path' } } });
            expect(TelemetryHelper.sendTelemetry).toHaveBeenCalledWith(
                'list_fiori_apps',
                expect.objectContaining({
                    mcpClientName: 'my-custom-client',
                    mcpClientVersion: '2.0.0'
                }),
                undefined
            );
        });
    });

    describe('ListToolsRequestSchema handler', () => {
        test('should return list of tools', async () => {
            const server = new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[0];
            const onRequestCB = setRequestHandlerCall[1];
            const result = await onRequestCB();

            expect(result).toHaveProperty('tools');
            expect(Array.isArray(result.tools)).toBe(true);
            expect(result.tools.length).toBeGreaterThan(0);
            expect(result.tools.map((tool: { name: string }) => tool.name)).toEqual([
                'search_docs',
                'list_fiori_apps',
                'list_sap_systems',
                'download_odata_service_metadata',
                'generate_fiori_app_odata',
                'generate_fiori_app_cap',
                'list_functionality',
                'get_functionality_details',
                'execute_functionality'
                // ADP tools are omitted — they require SAP_FIORI_MCP_ADP_TOOLS=true
            ]);
        });

        test('should send telemetry when ListTools is called', async () => {
            const sendTelemetryMock = jest.spyOn(TelemetryHelper, 'sendTelemetry').mockImplementation(jest.fn() as any);

            const server = new FioriFunctionalityServer();

            sdkServer.getClientVersion.mockReturnValue({ name: 'test-client', version: '1.0.0' });
            await sdkServer.oninitialized?.();

            sendTelemetryMock.mockClear();

            const listToolsHandlerCall = setRequestHandlerMock.mock.calls[0];
            const listToolsCallback = listToolsHandlerCall[1];
            await listToolsCallback();

            expect(sendTelemetryMock).toHaveBeenCalledWith(TELEMETRY_MCP_LIST_TOOLS, {
                mcpClientName: 'test-client',
                mcpClientVersion: '1.0.0'
            });

            sendTelemetryMock.mockRestore();
        });

        test('should use default client info when ListTools is called before initialization', async () => {
            const sendTelemetryMock = jest.spyOn(TelemetryHelper, 'sendTelemetry').mockImplementation(jest.fn() as any);

            const server = new FioriFunctionalityServer();

            const listToolsHandlerCall = setRequestHandlerMock.mock.calls[0];
            const listToolsCallback = listToolsHandlerCall[1];
            await listToolsCallback();

            expect(sendTelemetryMock).toHaveBeenCalledWith(TELEMETRY_MCP_LIST_TOOLS, {
                mcpClientName: 'unknown-client',
                mcpClientVersion: 'unknown-version'
            });

            sendTelemetryMock.mockRestore();
        });
    });

    describe('FioriFunctionalityServer', () => {
        const sendTelemetryMock = jest.spyOn(TelemetryHelper, 'sendTelemetry').mockImplementation(jest.fn() as any);

        test('list_fiori_apps', async () => {
            mockListFioriApps.mockResolvedValue({
                applications: [
                    {
                        name: 'app1',
                        appPath: 'appPath1',
                        projectType: 'EDMXBackend',
                        projectPath: 'appPath1',
                        odataVersion: '4.0'
                    },
                    {
                        name: 'app2',
                        appPath: 'appPath2',
                        projectType: 'EDMXBackend',
                        projectPath: 'appPath2',
                        odataVersion: '4.0'
                    }
                ]
            });
            // eslint-disable-next-line no-new
            new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[1];
            const onRequestCB = setRequestHandlerCall[1];
            const result = await onRequestCB({
                params: {
                    name: 'list_fiori_apps',
                    arguments: {
                        searchPath: []
                    }
                }
            });
            expect(mockListFioriApps).toHaveBeenCalledTimes(1);
            const structuredContent = result.structuredContent;
            expect(structuredContent).toEqual({
                applications: [
                    {
                        name: 'app1',
                        appPath: 'appPath1',
                        projectType: 'EDMXBackend',
                        projectPath: 'appPath1',
                        odataVersion: '4.0'
                    },
                    {
                        name: 'app2',
                        appPath: 'appPath2',
                        projectType: 'EDMXBackend',
                        projectPath: 'appPath2',
                        odataVersion: '4.0'
                    }
                ]
            });
            expect(result.content).toEqual([
                {
                    text: JSON.stringify(structuredContent),
                    type: 'text'
                }
            ]);

            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'list_fiori_apps',
                {
                    tool: 'list_fiori_apps',
                    mcpClientName: 'unknown-client',
                    mcpClientVersion: 'unknown-version'
                },
                undefined
            );
        });

        test('list_sap_systems', async () => {
            mockListSapSystems.mockResolvedValue({
                systems: [{ name: 'SysA', url: 'https://sys-a.example.com', client: '100' }]
            });
            new FioriFunctionalityServer();
            const onRequestCB = setRequestHandlerMock.mock.calls[1][1];
            const result = await onRequestCB({ params: { name: 'list_sap_systems', arguments: {} } });
            expect(mockListSapSystems).toHaveBeenCalledTimes(1);
            expect(result.structuredContent).toEqual({
                systems: [{ name: 'SysA', url: 'https://sys-a.example.com', client: '100' }]
            });
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'list_sap_systems',
                { tool: 'list_sap_systems', mcpClientName: 'unknown-client', mcpClientVersion: 'unknown-version' },
                undefined
            );
        });

        test('download_odata_service_metadata', async () => {
            const mockResult = {
                status: 'Success',
                message: 'Service metadata downloaded successfully.',
                changes: [],
                parameters: {
                    host: 'https://example.com',
                    servicePath: '/sap/opu/',
                    client: '100',
                    metadataFilePath: '/project/metadata.xml'
                },
                appPath: '/project',
                timestamp: '2024-01-01T00:00:00.000Z'
            };
            mockDownloadODataServiceMetadata.mockResolvedValue(mockResult);
            new FioriFunctionalityServer();
            const onRequestCB = setRequestHandlerMock.mock.calls[1][1];
            const result = await onRequestCB({
                params: {
                    name: 'download_odata_service_metadata',
                    arguments: { sapSystemQuery: 'SysA', servicePath: '/sap/opu/', appPath: '/project' }
                }
            });
            expect(mockDownloadODataServiceMetadata).toHaveBeenCalledTimes(1);
            expect(result.structuredContent).toEqual(mockResult);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'download_odata_service_metadata',
                {
                    tool: 'download_odata_service_metadata',
                    mcpClientName: 'unknown-client',
                    mcpClientVersion: 'unknown-version'
                },
                '/project'
            );
        });

        test('generate_fiori_app_odata', async () => {
            const mockResult = {
                status: 'Success',
                message: 'Generation completed successfully.',
                parameters: {},
                appPath: '/project/myapp',
                changes: [],
                timestamp: '2024-01-01T00:00:00.000Z'
            };
            mockGenerateFioriAppOData.mockResolvedValue(mockResult);
            new FioriFunctionalityServer();
            const onRequestCB = setRequestHandlerMock.mock.calls[1][1];
            const result = await onRequestCB({
                params: {
                    name: 'generate_fiori_app_odata',
                    arguments: {
                        floorplan: 'FE_LROP',
                        project: { name: 'myapp', description: 'Test', targetFolder: '/project' }
                    }
                }
            });
            expect(mockGenerateFioriAppOData).toHaveBeenCalledTimes(1);
            expect(result.structuredContent).toEqual(mockResult);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'generate_fiori_app_odata',
                {
                    tool: 'generate_fiori_app_odata',
                    mcpClientName: 'unknown-client',
                    mcpClientVersion: 'unknown-version'
                },
                undefined
            );
        });

        test('generate_fiori_app_cap', async () => {
            const mockResult = {
                status: 'Success',
                message: 'Generation completed successfully.',
                parameters: {},
                appPath: '/cap-project/app/myapp',
                changes: [],
                timestamp: '2024-01-01T00:00:00.000Z'
            };
            mockGenerateFioriAppCap.mockResolvedValue(mockResult);
            new FioriFunctionalityServer();
            const onRequestCB = setRequestHandlerMock.mock.calls[1][1];
            const result = await onRequestCB({
                params: {
                    name: 'generate_fiori_app_cap',
                    arguments: {
                        floorplan: 'FE_LROP',
                        project: { name: 'myapp', description: 'Test', targetFolder: '/cap-project' }
                    }
                }
            });
            expect(mockGenerateFioriAppCap).toHaveBeenCalledTimes(1);
            expect(result.structuredContent).toEqual(mockResult);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'generate_fiori_app_cap',
                {
                    tool: 'generate_fiori_app_cap',
                    mcpClientName: 'unknown-client',
                    mcpClientVersion: 'unknown-version'
                },
                undefined
            );
        });

        describe('ADP tools disabled (SAP_FIORI_MCP_ADP_TOOLS unset)', () => {
            beforeEach(() => {
                delete process.env.SAP_FIORI_MCP_ADP_TOOLS;
            });

            test.each([
                'generate_adaptation_project',
                'open_adaptation_editor',
                'adp_controller_extension',
                'run_rta_workflow_step',
                'read_odata_metadata_adp',
                'download_base_app_adp',
                'lookup_ui5_documentation'
            ])('%s throws when ADP tools are disabled', async (toolName) => {
                new FioriFunctionalityServer();
                const onRequestCB = setRequestHandlerMock.mock.calls[1][1];
                const response = await onRequestCB({ params: { name: toolName, arguments: {} } });
                expect(response.content[0].text).toContain('disabled');
                expect(response.content[0].text).toContain('SAP_FIORI_MCP_ADP_TOOLS=true');
            });
        });

        describe('ADP tools (SAP_FIORI_MCP_ADP_TOOLS=true)', () => {
            let originalEnv: string | undefined;

            test.each([
                ['run_rta_workflow_step', mockRunRtaWorkflowStep],
                ['read_odata_metadata_adp', mockReadODataMetadataAdp]
            ] as const)('marks validation failures from %s as MCP tool errors', async (name, tool) => {
                tool.mockRejectedValueOnce(new Error('Unsupported SAPUI5 version'));
                new FioriFunctionalityServer();
                const onRequestCB = setRequestHandlerMock.mock.calls[1][1];

                const result = await onRequestCB(
                    { params: { name, arguments: { appPath: '/proj' } } },
                    { signal: new AbortController().signal }
                );

                expect(result).toEqual({
                    isError: true,
                    content: [{ type: 'text', text: 'Error: Unsupported SAPUI5 version' }]
                });
            });

            beforeEach(() => {
                originalEnv = process.env.SAP_FIORI_MCP_ADP_TOOLS;
                process.env.SAP_FIORI_MCP_ADP_TOOLS = 'true';
            });

            afterEach(() => {
                if (originalEnv === undefined) {
                    delete process.env.SAP_FIORI_MCP_ADP_TOOLS;
                } else {
                    process.env.SAP_FIORI_MCP_ADP_TOOLS = originalEnv;
                }
            });

            test('generate_adaptation_project dispatches to generateAdaptationProject', async () => {
                const mockResult = {
                    status: 'Success',
                    message: 'Done',
                    appPath: '/proj',
                    changes: [],
                    parameters: {},
                    timestamp: ''
                };
                mockGenerateAdaptationProject.mockResolvedValue(mockResult);
                new FioriFunctionalityServer();
                const onRequestCB = setRequestHandlerMock.mock.calls[1][1];
                const result = await onRequestCB({
                    params: {
                        name: 'generate_adaptation_project',
                        arguments: { system: 'sys', application: 'app', appPath: '/proj' }
                    }
                });
                expect(mockGenerateAdaptationProject).toHaveBeenCalledTimes(1);
                expect(result.structuredContent).toEqual(mockResult);
            });

            test('open_adaptation_editor dispatches to openAdaptationEditor', async () => {
                const mockResult = {
                    status: 'Success',
                    message: 'Done',
                    editorUrl: 'http://localhost:8080',
                    processId: 42
                };
                mockOpenAdaptationEditor.mockResolvedValue(mockResult);
                new FioriFunctionalityServer();
                const onRequestCB = setRequestHandlerMock.mock.calls[1][1];
                const result = await onRequestCB({
                    params: { name: 'open_adaptation_editor', arguments: { appPath: '/proj' } }
                });
                expect(mockOpenAdaptationEditor).toHaveBeenCalledTimes(1);
                expect(result.structuredContent).toEqual(mockResult);
            });

            test('adp_controller_extension dispatches to adpControllerExtension', async () => {
                const mockResult = { status: 'Success', message: 'Done', changes: [] };
                mockAdpControllerExtension.mockResolvedValue(mockResult);
                new FioriFunctionalityServer();
                const onRequestCB = setRequestHandlerMock.mock.calls[1][1];
                const result = await onRequestCB({
                    params: { name: 'adp_controller_extension', arguments: { appPath: '/proj', prompt: 'add button' } }
                });
                expect(mockAdpControllerExtension).toHaveBeenCalledTimes(1);
                expect(result.structuredContent).toEqual(mockResult);
            });

            test('run_rta_workflow_step receives server-owned elicitation and cancellation context', async () => {
                const mockResult = { rtaStarted: true };
                mockRunRtaWorkflowStep.mockResolvedValue(mockResult);
                sdkServer.getClientCapabilities.mockReturnValue({ elicitation: { form: {} } });
                sdkServer.elicitInput.mockResolvedValue({ action: 'accept', content: { approve: true } });
                new FioriFunctionalityServer();
                const onRequestCB = setRequestHandlerMock.mock.calls[1][1];
                const signal = new AbortController().signal;
                const args = { step: 'start', site: 'http://localhost:8080' };
                const result = await onRequestCB(
                    { params: { name: 'run_rta_workflow_step', arguments: args } },
                    { signal }
                );
                expect(mockRunRtaWorkflowStep).toHaveBeenCalledWith(args, {
                    signal,
                    approvePageAction: expect.any(Function)
                });
                const context = mockRunRtaWorkflowStep.mock.calls[0][1];
                await expect(
                    context.approvePageAction({
                        site: args.site,
                        frameId: 'preview',
                        elementId: 'go',
                        controlType: 'sap.m.Button'
                    })
                ).resolves.toBe('approved');
                expect(sdkServer.elicitInput).toHaveBeenCalledTimes(1);
                expect(result.structuredContent).toEqual(mockResult);
            });

            test('read_odata_metadata_adp dispatches to readODataMetadataAdp', async () => {
                const mockResult = { status: 'Success', message: 'Done', metadata: '' };
                mockReadODataMetadataAdp.mockResolvedValue(mockResult);
                new FioriFunctionalityServer();
                const onRequestCB = setRequestHandlerMock.mock.calls[1][1];
                const result = await onRequestCB({
                    params: { name: 'read_odata_metadata_adp', arguments: { appPath: '/proj' } }
                });
                expect(mockReadODataMetadataAdp).toHaveBeenCalledTimes(1);
                expect(result.structuredContent).toEqual(mockResult);
            });

            test('download_base_app_adp dispatches to downloadBaseApp', async () => {
                const mockResult = { status: 'success', message: 'Downloaded', appPath: '/proj' };
                mockDownloadBaseApp.mockResolvedValue(mockResult);
                new FioriFunctionalityServer();
                const onRequestCB = setRequestHandlerMock.mock.calls[1][1];

                const result = await onRequestCB({
                    params: { name: 'download_base_app_adp', arguments: { appPath: '/proj' } }
                });

                expect(mockDownloadBaseApp).toHaveBeenCalledTimes(1);
                expect(mockDownloadBaseApp).toHaveBeenCalledWith({ appPath: '/proj' });
                expect(result.structuredContent).toEqual(mockResult);
            });

            test('lookup_ui5_documentation dispatches to lookupUi5Documentation', async () => {
                const mockResult = { status: 'Success', message: 'Done', documentation: '' };
                mockLookupUi5Documentation.mockResolvedValue(mockResult);
                new FioriFunctionalityServer();
                const onRequestCB = setRequestHandlerMock.mock.calls[1][1];
                const result = await onRequestCB({
                    params: {
                        name: 'lookup_ui5_documentation',
                        arguments: {
                            appPath: '/proj',
                            lookupType: 'property',
                            library: 'sap.m',
                            control: 'sap.m.Button',
                            member: 'text'
                        }
                    }
                });
                expect(mockLookupUi5Documentation).toHaveBeenCalledTimes(1);
                expect(result.structuredContent).toEqual(mockResult);
            });
        });

        test('list_functionality', async () => {
            mockListFunctionalities.mockResolvedValue({
                applicationPath: 'app1',
                functionalities: [
                    {
                        functionalityId: 'add-page',
                        description: 'Add page...'
                    },
                    {
                        functionalityId: 'delete-page',
                        description: 'Delete page...'
                    }
                ]
            });
            new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[1];
            const onRequestCB = setRequestHandlerCall[1];
            const result = await onRequestCB({
                params: {
                    name: 'list_functionality',
                    arguments: {
                        appPath: 'app1'
                    }
                }
            });
            expect(mockListFunctionalities).toHaveBeenCalledTimes(1);
            const structuredContent = result.structuredContent;
            expect(structuredContent).toEqual({
                applicationPath: 'app1',
                functionalities: [
                    {
                        description: 'Add page...',
                        functionalityId: 'add-page'
                    },
                    {
                        description: 'Delete page...',
                        functionalityId: 'delete-page'
                    }
                ]
            });
            expect(result.content).toEqual([
                {
                    text: JSON.stringify(structuredContent),
                    type: 'text'
                }
            ]);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'list_functionality',
                {
                    tool: 'list_functionality',
                    mcpClientName: 'unknown-client',
                    mcpClientVersion: 'unknown-version'
                },
                'app1'
            );
        });

        test('get_functionality_details', async () => {
            mockGetFunctionalityDetails.mockResolvedValue({
                functionalityId: 'add-page',
                description: 'Add page...',
                name: 'add-page',
                parameters: {}
            });
            // eslint-disable-next-line no-new
            new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[1];
            const onRequestCB = setRequestHandlerCall[1];
            const result = await onRequestCB({
                params: {
                    name: 'get_functionality_details',
                    arguments: {
                        appPath: 'app1',
                        functionalityId: 'add-page'
                    }
                }
            });
            expect(mockGetFunctionalityDetails).toHaveBeenCalledTimes(1);
            const structuredContent = result.structuredContent;
            expect(structuredContent).toEqual({
                description: 'Add page...',
                functionalityId: 'add-page',
                name: 'add-page',
                parameters: {}
            });
            expect(result.content).toEqual([
                {
                    text: JSON.stringify(structuredContent),
                    type: 'text'
                }
            ]);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'get_functionality_details',
                {
                    tool: 'get_functionality_details',
                    functionalityId: 'add-page',
                    mcpClientName: 'unknown-client',
                    mcpClientVersion: 'unknown-version'
                },
                'app1'
            );
        });

        test('execute_functionality', async () => {
            mockExecuteFunctionality.mockResolvedValue({
                functionalityId: 'add-page',
                status: 'ok',
                message: 'Page is added',
                appPath: 'app1',
                changes: [],
                parameters: [],
                timestamp: ''
            });
            // eslint-disable-next-line no-new
            new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[1];
            const onRequestCB = setRequestHandlerCall[1];
            const result = await onRequestCB({
                params: {
                    name: 'execute_functionality',
                    arguments: {
                        appPath: 'app1',
                        functionalityId: 'add-page',
                        parameters: {
                            name: 'dummy'
                        }
                    }
                }
            });
            expect(mockExecuteFunctionality).toHaveBeenCalledTimes(1);
            const structuredContent = result.structuredContent;
            expect(structuredContent).toEqual({
                appPath: 'app1',
                changes: [],
                functionalityId: 'add-page',
                message: 'Page is added',
                parameters: [],
                status: 'ok',
                timestamp: ''
            });
            expect(result.content).toEqual([
                {
                    text: JSON.stringify(structuredContent),
                    type: 'text'
                }
            ]);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'execute_functionality',
                {
                    tool: 'execute_functionality',
                    functionalityId: 'add-page',
                    mcpClientName: 'unknown-client',
                    mcpClientVersion: 'unknown-version'
                },
                'app1'
            );
        });

        test('Unknown tool', async () => {
            // eslint-disable-next-line no-new
            new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[1];
            const onRequestCB = setRequestHandlerCall[1];
            const result = await onRequestCB({
                params: {
                    name: 'unknown-tool-id',
                    arguments: {
                        searchPath: []
                    }
                }
            });
            expect(result.content).toHaveLength(1);
            expect(result.content[0].type).toBe('text');
            expect(result.content[0].text).toMatch(/^Error: Unknown tool: unknown-tool-id\. Try one of: search_docs/);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(unknownTool, {}, undefined);
        });
        test('Unknown tool - valid characters in functionalityId', async () => {
            // eslint-disable-next-line no-new
            new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[1];
            const onRequestCB = setRequestHandlerCall[1];
            const result = await onRequestCB({
                params: {
                    name: 'unknown-tool-id2',
                    arguments: {
                        functionalityId: 'f1'
                    }
                }
            });
            expect(result.content).toHaveLength(1);
            expect(result.content[0].type).toBe('text');
            expect(result.content[0].text).toMatch(/^Error: Unknown tool: unknown-tool-id2\. Try one of: search_docs/);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(unknownTool, {}, undefined);
        });

        test('Unknown tool - invalid characters in functionalityId', async () => {
            // eslint-disable-next-line no-new
            new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[1];
            const onRequestCB = setRequestHandlerCall[1];
            const result = await onRequestCB({
                params: {
                    name: 'unknown-tool-id2',
                    arguments: {
                        functionalityId: '<script>alert(1)</script>'
                    }
                }
            });
            expect(result.content).toHaveLength(1);
            expect(result.content[0].type).toBe('text');
            expect(result.content[0].text).toMatch(/^Error: Unknown tool: unknown-tool-id2\. Try one of: search_docs/);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(unknownTool, {}, undefined);
        });
    });

    describe('functionalityId telemetry', () => {
        const sendTelemetryMock = jest.spyOn(TelemetryHelper, 'sendTelemetry').mockImplementation(jest.fn() as any);

        afterEach(() => {
            sendTelemetryMock.mockClear();
        });

        test('functionalityId as string - should use value as-is', async () => {
            mockExecuteFunctionality.mockResolvedValue({
                functionalityId: 'add-page',
                status: 'ok',
                message: 'Page added',
                appPath: 'app1',
                changes: [],
                parameters: [],
                timestamp: ''
            });
            // eslint-disable-next-line no-new
            new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[1];
            const onRequestCB = setRequestHandlerCall[1];
            await onRequestCB({
                params: {
                    name: 'execute_functionality',
                    arguments: {
                        appPath: 'app1',
                        functionalityId: 'add-page',
                        parameters: {
                            name: 'TestPage'
                        }
                    }
                }
            });
            expect(mockExecuteFunctionality).toHaveBeenCalledTimes(1);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'execute_functionality',
                {
                    tool: 'execute_functionality',
                    functionalityId: 'add-page',
                    mcpClientName: 'unknown-client',
                    mcpClientVersion: 'unknown-version'
                },
                'app1'
            );
            mockExecuteFunctionality.mockReset();
        });

        test('functionalityId as array with single element - should use property-change prefix', async () => {
            mockExecuteFunctionality.mockResolvedValue({
                functionalityId: ['useIconTabBar'],
                status: 'ok',
                message: 'Property changed',
                appPath: 'app1',
                changes: [],
                parameters: [],
                timestamp: ''
            });
            // eslint-disable-next-line no-new
            new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[1];
            const onRequestCB = setRequestHandlerCall[1];
            await onRequestCB({
                params: {
                    name: 'execute_functionality',
                    arguments: {
                        appPath: 'app1',
                        functionalityId: ['useIconTabBar'],
                        parameters: {
                            value: true
                        }
                    }
                }
            });
            expect(mockExecuteFunctionality).toHaveBeenCalledTimes(1);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'execute_functionality',
                {
                    tool: 'execute_functionality',
                    functionalityId: 'property-change:useIconTabBar',
                    mcpClientName: 'unknown-client',
                    mcpClientVersion: 'unknown-version'
                },
                'app1'
            );
            mockExecuteFunctionality.mockReset();
        });

        test('functionalityId as array with multiple elements - should use last element with property-change prefix', async () => {
            mockExecuteFunctionality.mockResolvedValue({
                functionalityId: [
                    'TravelObjectPage',
                    'sections',
                    '_Booking::@com.sap.vocabularies.UI.v1.LineItem',
                    'table',
                    'creationMode'
                ],
                status: 'ok',
                message: 'Property changed',
                appPath: 'app1',
                changes: [],
                parameters: [],
                timestamp: ''
            });
            // eslint-disable-next-line no-new
            new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[1];
            const onRequestCB = setRequestHandlerCall[1];
            await onRequestCB({
                params: {
                    name: 'execute_functionality',
                    arguments: {
                        appPath: 'app1',
                        functionalityId: [
                            'TravelObjectPage',
                            'sections',
                            '_Booking::@com.sap.vocabularies.UI.v1.LineItem',
                            'table',
                            'creationMode'
                        ],
                        parameters: {
                            value: 'NewRow'
                        }
                    }
                }
            });
            expect(mockExecuteFunctionality).toHaveBeenCalledTimes(1);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'execute_functionality',
                {
                    tool: 'execute_functionality',
                    functionalityId: 'property-change:creationMode',
                    mcpClientName: 'unknown-client',
                    mcpClientVersion: 'unknown-version'
                },
                'app1'
            );
            mockExecuteFunctionality.mockReset();
        });

        test('functionalityId as empty array - should not set functionalityId', async () => {
            mockExecuteFunctionality.mockResolvedValue({
                functionalityId: [],
                status: 'ok',
                message: 'Done',
                appPath: 'app1',
                changes: [],
                parameters: [],
                timestamp: ''
            });
            // eslint-disable-next-line no-new
            new FioriFunctionalityServer();
            const setRequestHandlerCall = setRequestHandlerMock.mock.calls[1];
            const onRequestCB = setRequestHandlerCall[1];
            await onRequestCB({
                params: {
                    name: 'execute_functionality',
                    arguments: {
                        appPath: 'app1',
                        functionalityId: [],
                        parameters: {}
                    }
                }
            });
            expect(mockExecuteFunctionality).toHaveBeenCalledTimes(1);
            expect(sendTelemetryMock).toHaveBeenLastCalledWith(
                'execute_functionality',
                {
                    tool: 'execute_functionality',
                    functionalityId: [],
                    mcpClientName: 'unknown-client',
                    mcpClientVersion: 'unknown-version'
                },
                'app1'
            );
            mockExecuteFunctionality.mockReset();
        });
    });

    describe('Run', () => {
        test('execute_functionality', async () => {
            const server = new FioriFunctionalityServer();
            await server.run();
            expect(connectMock).toHaveBeenCalledTimes(1);
        });

        test('should call initSessionId before transport.connect', async () => {
            const callOrder: string[] = [];
            jest.spyOn(TelemetryHelper, 'initSessionId').mockImplementation(() => {
                callOrder.push('initSessionId');
            });
            connectMock.mockImplementation(() => {
                callOrder.push('connect');
                return Promise.resolve();
            });

            const server = new FioriFunctionalityServer();
            await server.run();

            expect(callOrder).toEqual(['initSessionId', 'connect']);
        });

        test('should log error message when setupTelemetry rejects with an Error instance', async () => {
            const loggerModule = await import('../../src/utils/logger.js');
            const loggerErrorSpy = jest.spyOn(loggerModule.logger, 'error').mockImplementation(jest.fn());
            jest.spyOn(TelemetryHelper, 'initTelemetrySettings').mockRejectedValue(new Error('telemetry failed'));

            const server = new FioriFunctionalityServer();
            await server.run();
            await Promise.resolve();

            expect(loggerErrorSpy).toHaveBeenCalledWith('Telemetry init error: telemetry failed');
            loggerErrorSpy.mockRestore();
        });

        test('should log error message when setupTelemetry rejects with a non-Error value', async () => {
            const loggerModule = await import('../../src/utils/logger.js');
            const loggerErrorSpy = jest.spyOn(loggerModule.logger, 'error').mockImplementation(jest.fn());
            jest.spyOn(TelemetryHelper, 'initTelemetrySettings').mockRejectedValue('string error');

            const server = new FioriFunctionalityServer();
            await server.run();
            await Promise.resolve();

            expect(loggerErrorSpy).toHaveBeenCalledWith('Telemetry init error: string error');
            loggerErrorSpy.mockRestore();
        });
    });
});
