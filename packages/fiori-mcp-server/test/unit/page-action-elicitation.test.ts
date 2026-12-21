import { jest } from '@jest/globals';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import type { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import {
    ElicitRequestSchema,
    SUPPORTED_PROTOCOL_VERSIONS,
    type ClientCapabilities,
    type ElicitResult,
    type Result,
    type JSONRPCMessage
} from '@modelcontextprotocol/sdk/types.js';
import { TELEMETRY_MCP_SERVER_INITIALIZED, TELEMETRY_MCP_LIST_TOOLS } from '../../src/constant.js';
import type { FrontendActionTransport } from '../../src/tools/run-rta-workflow-step/browser/types.js';

// Keep the SDK Server, Client, and transports real; mock only application I/O and telemetry.
const callFrontendAction = jest.fn<FrontendActionTransport['callFrontendAction']>();
const sendTelemetry = jest.fn();
jest.unstable_mockModule('../../src/tools/run-rta-workflow-step/browser/index.js', () => ({
    UFA_PREFIX: 'com.sap.ui.unified.frontend.actions.',
    isNeedsUserAction: () => false,
    defaultTransport: { callFrontendAction },
    httpTransport: {},
    isRegistryEmpty: () => true,
    registerSite: jest.fn(),
    stopBrowser: jest.fn()
}));
jest.unstable_mockModule('../../src/telemetry/index.js', () => ({
    TelemetryHelper: { markToolStartTime: jest.fn(), sendTelemetry },
    unknownTool: 'unknown-tool'
}));
const { runRtaWorkflowStep } = await import('../../src/tools/run-rta-workflow-step/index.js');
jest.unstable_mockModule('../../src/tools/index.js', () => ({
    ...Object.fromEntries(
        [
            'docSearch',
            'listFioriApps',
            'listFunctionalities',
            'getFunctionalityDetails',
            'executeFunctionality',
            'listSapSystems',
            'downloadODataServiceMetadata',
            'generateFioriAppOData',
            'generateFioriAppCap',
            'generateAdaptationProject',
            'openAdaptationEditor',
            'adpControllerExtension',
            'readODataMetadataAdp',
            'lookupUi5Documentation',
            'downloadBaseApp'
        ].map((name) => [name, jest.fn()])
    ),
    tools: [],
    adpToolNames: new Set(['run_rta_workflow_step']),
    runRtaWorkflowStep
}));
const { FioriFunctionalityServer } = await import('../../src/server.js');

describe('MCP page-action approval handshake', () => {
    const previousAdpTools = process.env.SAP_FIORI_MCP_ADP_TOOLS;
    beforeEach(() => {
        process.env.SAP_FIORI_MCP_ADP_TOOLS = 'true';
        sendTelemetry.mockClear();
        callFrontendAction.mockReset().mockImplementation(async (_site, name) => ({
            isSuccess: true,
            payload: name.endsWith('describeUI') ? [{ id: 'delete', type: 'sap.m.Button', label: 'Delete' }] : null
        }));
    });
    afterEach(() => {
        jest.useRealTimers();
        if (previousAdpTools === undefined) {
            delete process.env.SAP_FIORI_MCP_ADP_TOOLS;
        } else {
            process.env.SAP_FIORI_MCP_ADP_TOOLS = previousAdpTools;
        }
    });

    test.each([
        ...SUPPORTED_PROTOCOL_VERSIONS.map((version) => [version, version]),
        ['1999-01-01', '2024-11-05'],
        ['9999-01-01', '2024-11-05']
    ])('preserves the initialization contract and telemetry timing for %s', async (requested, negotiated) => {
        const onSpy = jest.spyOn(process, 'on').mockReturnValue(process);
        const functionalityServer = new FioriFunctionalityServer();
        onSpy.mockRestore();
        const server = Reflect.get(functionalityServer, 'server') as Server;
        const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
        const response = new Promise<JSONRPCMessage>((resolve) => {
            clientTransport.onmessage = resolve;
        });
        try {
            await server.connect(serverTransport);
            await clientTransport.start();
            await clientTransport.send({
                jsonrpc: '2.0',
                id: 1,
                method: 'initialize',
                params: {
                    protocolVersion: requested,
                    clientInfo: { name: 'approval-test', version: '1.0.0' },
                    capabilities: { elicitation: { form: {} } }
                }
            });
            expect(await response).toEqual({
                jsonrpc: '2.0',
                id: 1,
                result: {
                    protocolVersion: negotiated,
                    capabilities: { tools: {} },
                    serverInfo: { name: 'fiori-mcp', version: expect.any(String) },
                    instructions: expect.stringContaining('Call tools/list FIRST')
                }
            });
            expect(server.getClientCapabilities()).toEqual({ elicitation: { form: {} } });
            expect(server.getClientVersion()).toEqual({ name: 'approval-test', version: '1.0.0' });
            expect(sendTelemetry).toHaveBeenCalledWith(TELEMETRY_MCP_SERVER_INITIALIZED, {
                mcpClientName: 'approval-test',
                mcpClientVersion: '1.0.0'
            });

            // Client identity must be available even before notifications/initialized.
            const toolsResponse = new Promise<JSONRPCMessage>((resolve) => {
                clientTransport.onmessage = resolve;
            });
            await clientTransport.send({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
            expect(await toolsResponse).toMatchObject({ id: 2, result: { tools: [] } });
            expect(sendTelemetry).toHaveBeenCalledWith(TELEMETRY_MCP_LIST_TOOLS, {
                mcpClientName: 'approval-test',
                mcpClientVersion: '1.0.0'
            });

            sendTelemetry.mockClear();
            await clientTransport.send({ jsonrpc: '2.0', method: 'notifications/initialized' });
            expect(sendTelemetry).not.toHaveBeenCalled();
        } finally {
            await clientTransport.close();
            await server.close();
        }
    });

    test.each([false, true])(
        'waits for human input and rejects answers after expiration (expires=%s)',
        async (expires) => {
            const onSpy = jest.spyOn(process, 'on').mockReturnValue(process);
            const functionalityServer = new FioriFunctionalityServer();
            onSpy.mockRestore();
            const server = Reflect.get(functionalityServer, 'server') as Server;
            const client = new Client(
                { name: 'delayed-approval-test', version: '1.0.0' },
                { capabilities: { elicitation: { form: {} } } }
            );
            let answer: ((response: ElicitResult) => void) | undefined;
            client.setRequestHandler(
                ElicitRequestSchema,
                () =>
                    new Promise((resolve) => {
                        answer = resolve;
                    })
            );
            const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
            try {
                await server.connect(serverTransport);
                await client.connect(clientTransport);
                jest.useFakeTimers();
                let settled = false;
                const pending = client
                    .callTool(
                        {
                            name: 'run_rta_workflow_step',
                            arguments: {
                                step: 'execute_page_action',
                                site: 'http://localhost:8080/test/adaptation-editor.html',
                                payload: { actionName: 'press', elementId: 'delete' }
                            }
                        },
                        undefined,
                        { timeout: 360_000 }
                    )
                    .then((result) => {
                        settled = true;
                        return result;
                    });
                await jest.advanceTimersByTimeAsync(70_000);
                expect(settled).toBe(false);
                expect(callFrontendAction.mock.calls.some(([, name]) => name.endsWith('executeAction'))).toBe(false);
                if (expires) {
                    await jest.advanceTimersByTimeAsync(230_000);
                    expect((await pending).structuredContent).toMatchObject({
                        isSuccess: false,
                        approvalStatus: 'timed_out'
                    });
                }
                if (!answer) {
                    throw new Error('The client did not receive the approval form');
                }
                answer({ action: 'accept', content: { approve: true } });
                await jest.advanceTimersByTimeAsync(0);
                expect((await pending).structuredContent).toMatchObject({ isSuccess: !expires });
                expect(callFrontendAction.mock.calls.filter(([, name]) => name.endsWith('executeAction'))).toHaveLength(
                    expires ? 0 : 1
                );
            } finally {
                await client.close();
                await server.close();
            }
        }
    );

    test('cancels pending approval with the tool call and ignores a late acceptance', async () => {
        const onSpy = jest.spyOn(process, 'on').mockReturnValue(process);
        const functionalityServer = new FioriFunctionalityServer();
        onSpy.mockRestore();
        const server = Reflect.get(functionalityServer, 'server') as Server;
        const client = new Client(
            { name: 'cancellation-test', version: '1.0.0' },
            { capabilities: { elicitation: { form: {} } } }
        );
        let answer: ((response: ElicitResult) => void) | undefined;
        client.setRequestHandler(
            ElicitRequestSchema,
            () =>
                new Promise<ElicitResult>((resolve) => {
                    answer = resolve;
                })
        );
        const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
        const send = jest.spyOn(serverTransport, 'send');
        try {
            await server.connect(serverTransport);
            await client.connect(clientTransport);
            jest.useFakeTimers();
            const controller = new AbortController();
            const pending = client.callTool(
                {
                    name: 'run_rta_workflow_step',
                    arguments: {
                        step: 'execute_page_action',
                        site: 'http://localhost:8080/test/adaptation-editor.html',
                        payload: { actionName: 'press', elementId: 'delete' }
                    }
                },
                undefined,
                { signal: controller.signal }
            );
            await jest.advanceTimersByTimeAsync(0);
            if (!answer) {
                throw new Error('The client did not receive the approval form');
            }
            const rejection = expect(pending).rejects.toThrow('Canceled by user');
            controller.abort(new Error('Canceled by user'));
            await rejection;
            await jest.advanceTimersByTimeAsync(0);
            expect(send).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'notifications/cancelled',
                    params: expect.objectContaining({ requestId: expect.any(Number) })
                }),
                expect.any(Object)
            );
            answer({ action: 'accept', content: { approve: true } });
            await jest.advanceTimersByTimeAsync(0);
            expect(callFrontendAction.mock.calls.some(([, name]) => name.endsWith('executeAction'))).toBe(false);
        } finally {
            await client.close();
            await server.close();
        }
    });

    test.each<[ClientCapabilities, Result, boolean, number]>([
        [{ elicitation: { form: {} } }, { action: 'accept', content: { approve: true } }, true, 1],
        [{ elicitation: {} }, { action: 'accept', content: { approve: true } }, true, 1],
        [{ elicitation: { form: {} } }, { action: 'decline' }, false, 1],
        [{ elicitation: { form: {} } }, { action: 'cancel' }, false, 1],
        [{ elicitation: { form: {} } }, { action: 'accept', content: { approve: false } }, false, 1],
        [{ elicitation: { form: {} } }, { action: 'accept', content: { approve: 'true' } }, false, 1],
        [{ elicitation: { form: {} } }, { action: 'accept', content: { approve: 1 } }, false, 1],
        [{ elicitation: { form: {} } }, { action: 'accept', content: {} }, false, 1],
        [{ elicitation: { form: {} } }, { action: 'accept' }, false, 1],
        [{ elicitation: { form: {} } }, { action: 'invalid', content: { approve: true } }, false, 1],
        [{ elicitation: { form: {} } }, { action: 'accept', content: { approve: { value: true } } }, false, 1],
        [{ elicitation: { url: {} } }, { action: 'accept', content: { approve: true } }, false, 0],
        [{}, { action: 'accept', content: { approve: true } }, false, 0]
    ])(
        'negotiates %j and handles %j without an unauthorized press',
        async (capabilities, response, permitted, requestCount) => {
            const onSpy = jest.spyOn(process, 'on').mockReturnValue(process);
            const functionalityServer = new FioriFunctionalityServer();
            onSpy.mockRestore();
            // Connect the actual SDK server without starting the public stdio entry point.
            const server = Reflect.get(functionalityServer, 'server') as Server;
            const client = new Client({ name: 'approval-test', version: '1.0.0' }, { capabilities });
            const elicitation = jest.fn(async () => {
                expect(callFrontendAction.mock.calls.some(([, name]) => name.endsWith('executeAction'))).toBe(false);
                return response;
            });
            if (capabilities.elicitation) {
                client.setRequestHandler(ElicitRequestSchema, elicitation);
            }
            const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
            try {
                await server.connect(serverTransport);
                await client.connect(clientTransport);
                const result = await client.callTool({
                    name: 'run_rta_workflow_step',
                    arguments: {
                        step: 'execute_page_action',
                        site: 'http://localhost:8080/test/adaptation-editor.html',
                        payload: { actionName: 'press', elementId: 'delete' }
                    }
                });
                expect(result.isError).not.toBe(true);
                expect(result.structuredContent).toMatchObject({ isSuccess: permitted });
                expect(callFrontendAction.mock.calls.filter(([, name]) => name.endsWith('executeAction'))).toHaveLength(
                    permitted ? 1 : 0
                );
                expect(elicitation).toHaveBeenCalledTimes(requestCount);
            } finally {
                await client.close();
                await server.close();
            }
        }
    );
});
