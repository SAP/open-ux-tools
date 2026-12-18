import { jest } from '@jest/globals';
import type { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { ErrorCode, McpError } from '@modelcontextprotocol/sdk/types.js';
import { requestApproval } from '../../../src/utils/elicitation.js';

describe('approval elicitation', () => {
    const getClientCapabilities = jest.fn<Server['getClientCapabilities']>();
    const elicitInput = jest.fn<Server['elicitInput']>();
    const server = { getClientCapabilities, elicitInput };
    const request = {
        message: 'Overwrite the generated files in this test project?',
        title: 'Approve overwriting these files'
    };

    beforeEach(() => {
        jest.resetAllMocks();
        getClientCapabilities.mockReturnValue({ elicitation: { form: {} } });
        elicitInput.mockResolvedValue({ action: 'accept', content: { approve: true } });
    });

    test('uses the caller prompt and requires explicit approval with cancellation and a bounded wait', async () => {
        const controller = new AbortController();
        await expect(requestApproval(server, request, controller.signal)).resolves.toBe('approved');
        expect(elicitInput).toHaveBeenCalledWith(
            {
                mode: 'form',
                message: request.message,
                requestedSchema: {
                    type: 'object',
                    properties: { approve: { type: 'boolean', title: request.title, default: false } },
                    required: ['approve']
                }
            },
            { signal: controller.signal, timeout: 300000 }
        );
    });

    test.each([undefined, {}, { elicitation: { url: {} } }])(
        'does not request unsupported form elicitation: %j',
        async (capabilities) => {
            getClientCapabilities.mockReturnValue(capabilities);
            await expect(requestApproval(server, request)).resolves.toBe('unsupported');
            expect(elicitInput).not.toHaveBeenCalled();
        }
    );

    test.each([
        [{ action: 'decline' as const }, 'declined'],
        [{ action: 'cancel' as const }, 'canceled'],
        [{ action: 'accept' as const }, 'not_approved'],
        [{ action: 'accept' as const, content: {} }, 'not_approved'],
        [{ action: 'accept' as const, content: { approve: false } }, 'not_approved'],
        [{ action: 'accept' as const, content: { approve: 'true' } }, 'not_approved']
    ] as const)('reports the approval response accurately: %j', async (response, status) => {
        elicitInput.mockResolvedValue(response);
        await expect(requestApproval(server, request)).resolves.toBe(status);
    });

    test.each([
        [new McpError(ErrorCode.RequestTimeout, 'Request timed out'), 'timed_out'],
        [new Error('Client disconnected'), 'error']
    ])('distinguishes a timeout from other errors: %j', async (error, status) => {
        elicitInput.mockRejectedValue(error);
        await expect(requestApproval(server, request)).resolves.toBe(status);
    });

    test('reports tool cancellation even when the SDK represents it as a timeout error', async () => {
        const controller = new AbortController();
        elicitInput.mockImplementation(async () => {
            controller.abort();
            throw new McpError(ErrorCode.RequestTimeout, 'Request canceled');
        });
        await expect(requestApproval(server, request, controller.signal)).resolves.toBe('canceled');
    });

    test('does not request approval for an already canceled call', async () => {
        const controller = new AbortController();
        controller.abort();
        await expect(requestApproval(server, request, controller.signal)).resolves.toBe('canceled');
        expect(elicitInput).not.toHaveBeenCalled();
    });

    test('does not accept a late answer after cancellation', async () => {
        const controller = new AbortController();
        elicitInput.mockImplementation(async () => {
            controller.abort();
            return { action: 'accept', content: { approve: true } };
        });
        await expect(requestApproval(server, request, controller.signal)).resolves.toBe('canceled');
    });
});
