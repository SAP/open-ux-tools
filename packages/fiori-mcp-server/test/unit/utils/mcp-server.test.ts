import { jest } from '@jest/globals';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { ElicitRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { McpServerWithInitialization } from '../../../src/utils/mcp-server.js';

describe('MCP initialization adapter', () => {
    test('populates SDK client state before awaiting the custom initialization response', async () => {
        const server = new McpServerWithInitialization(
            { name: 'test-server', version: '1.0.0' },
            { instructions: 'SDK instructions' }
        );
        const client = new Client(
            { name: 'test-client', version: '2.0.0' },
            { capabilities: { elicitation: { form: {} } } }
        );
        const initialize = jest.fn<NonNullable<McpServerWithInitialization['oninitialize']>>(
            async (request, result) => {
                expect(server.getClientVersion()).toEqual(request.params.clientInfo);
                expect(server.getClientCapabilities()).toEqual({ elicitation: { form: {} } });
                expect(result.instructions).toBe('SDK instructions');
                await Promise.resolve();
                return { ...result, instructions: 'Custom instructions' };
            }
        );
        server.oninitialize = initialize;
        const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
        try {
            await server.connect(serverTransport);
            await client.connect(clientTransport);
            expect(initialize).toHaveBeenCalledTimes(1);
            expect(client.getInstructions()).toBe('Custom instructions');
        } finally {
            await client.close();
            await server.close();
        }
    });

    test('retains SDK initialization, tool handlers, and strict capability checks without a custom hook', async () => {
        const server = new McpServerWithInitialization(
            { name: 'test-server', version: '1.0.0' },
            { capabilities: { tools: {} }, enforceStrictCapabilities: true }
        );
        const client = new Client({ name: 'test-client', version: '2.0.0' }, { capabilities: { elicitation: {} } });
        const listTools = jest.fn(async () => ({ tools: [] }));
        server.setRequestHandler(ListToolsRequestSchema, listTools);
        client.setRequestHandler(ElicitRequestSchema, async () => ({
            action: 'accept',
            content: { approve: true }
        }));
        const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
        try {
            await server.connect(serverTransport);
            await client.connect(clientTransport);
            expect(server.getClientCapabilities()).toEqual({ elicitation: { form: {} } });
            expect(server.getClientVersion()).toEqual({ name: 'test-client', version: '2.0.0' });
            expect(client.getServerVersion()).toEqual({ name: 'test-server', version: '1.0.0' });
            await expect(client.listTools()).resolves.toEqual({ tools: [] });
            expect(listTools).toHaveBeenCalledTimes(1);
            await expect(
                server.elicitInput({
                    mode: 'form',
                    message: 'Approve this test?',
                    requestedSchema: {
                        type: 'object',
                        properties: { approve: { type: 'boolean' } },
                        required: ['approve']
                    }
                })
            ).resolves.toEqual({ action: 'accept', content: { approve: true } });
        } finally {
            await client.close();
            await server.close();
        }
    });
});
