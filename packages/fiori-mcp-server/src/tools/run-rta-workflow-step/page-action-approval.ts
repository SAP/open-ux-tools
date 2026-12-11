import type { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { t } from '../../i18n.js';
import { APPROVAL_TIMEOUT_MS, requestApproval, type ApprovalOutcome } from '../../utils/elicitation.js';
import type { PageActionApprovalRequest } from './types.js';

/**
 * Describes one live-app press for the shared MCP approval form.
 *
 * @param server Initialized MCP server, including negotiated client capabilities.
 * @param action Target of the pending press.
 * @param signal Cancellation signal of the originating tool call.
 * @returns Explicit approval or the reason approval did not complete.
 */
export function requestPageActionApproval(
    server: Pick<Server, 'getClientCapabilities' | 'elicitInput'>,
    action: PageActionApprovalRequest,
    signal?: AbortSignal
): Promise<ApprovalOutcome> {
    const url = new URL(action.site);
    return requestApproval(
        server,
        {
            message: t('pageAction.approvalMessage', {
                ...action,
                timeoutMinutes: APPROVAL_TIMEOUT_MS / 60_000,
                site: url.origin + url.pathname,
                label: action.label ?? action.elementId,
                interpolation: { escapeValue: false }
            }),
            title: t('pageAction.approve')
        },
        signal
    );
}
