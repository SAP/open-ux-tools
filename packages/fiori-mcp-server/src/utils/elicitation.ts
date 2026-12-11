import type { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { ErrorCode, McpError } from '@modelcontextprotocol/sdk/types.js';

export const APPROVAL_TIMEOUT_MS = 5 * 60_000;

/** Tool-specific text for an explicit approval form. */
export interface ApprovalRequest {
    message: string;
    title: string;
}

/** Only approved authorizes execution; every other outcome must leave the action blocked. */
export type ApprovalOutcome =
    'approved' | 'unsupported' | 'declined' | 'canceled' | 'not_approved' | 'timed_out' | 'error';

/**
 * Requests explicit approval through MCP form elicitation. Does not execute the action.
 * Callers supply localized text and remain responsible for validating the pending action.
 * The client owns the approval UI and can apply its own automation policy.
 *
 * @param server Initialized MCP server, including negotiated client capabilities.
 * @param request Action description and approval field title.
 * @param signal Cancellation signal of the originating tool call.
 * @returns Explicit approval or the reason approval did not complete.
 */
export async function requestApproval(
    server: Pick<Server, 'getClientCapabilities' | 'elicitInput'>,
    request: ApprovalRequest,
    signal?: AbortSignal
): Promise<ApprovalOutcome> {
    if (signal?.aborted) {
        return 'canceled';
    }
    // The SDK normalizes legacy elicitation: {} to { form: {} } during initialization.
    if (!server.getClientCapabilities()?.elicitation?.form) {
        return 'unsupported';
    }
    try {
        const response = await server.elicitInput(
            {
                mode: 'form',
                message: request.message,
                requestedSchema: {
                    type: 'object',
                    properties: {
                        approve: { type: 'boolean', title: request.title, default: false }
                    },
                    required: ['approve']
                }
            },
            { signal, timeout: APPROVAL_TIMEOUT_MS }
        );
        if (signal?.aborted || response.action === 'cancel') {
            return 'canceled';
        }
        if (response.action === 'decline') {
            return 'declined';
        }
        return response.action === 'accept' && response.content?.approve === true ? 'approved' : 'not_approved';
    } catch (error) {
        if (signal?.aborted) {
            return 'canceled';
        }
        return error instanceof McpError && error.code === ErrorCode.RequestTimeout ? 'timed_out' : 'error';
    }
}
