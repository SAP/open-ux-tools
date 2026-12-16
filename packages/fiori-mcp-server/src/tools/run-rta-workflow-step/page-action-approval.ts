import type { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { t } from '../../i18n.js';
import { APPROVAL_TIMEOUT_MS, requestApproval, type ApprovalOutcome } from '../../utils/elicitation.js';
import type { PageActionApprovalRequest } from './types.js';

const MAX_APPROVAL_LABEL_LENGTH = 120;

/**
 * Keeps app-supplied labels on one bounded, quoted line in the plain-text approval prompt.
 *
 * @param label Label from the app, or the control ID when no label is available.
 * @returns Quoted display text with control characters removed and long labels truncated.
 */
function formatApprovalLabel(label: string): string {
    const normalized = label
        .replace(/[\p{Cc}\p{Cf}]/gu, ' ')
        .replace(/\s+/gu, ' ')
        .trim();
    const characters = Array.from(normalized);
    const displayLabel =
        characters.length > MAX_APPROVAL_LABEL_LENGTH
            ? characters.slice(0, MAX_APPROVAL_LABEL_LENGTH - 1).join('') + '…'
            : normalized;
    return JSON.stringify(displayLabel);
}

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
                label: formatApprovalLabel(action.label ?? action.elementId),
                // MCP carries text, not HTML. The app label is normalized and quoted above.
                interpolation: { escapeValue: false }
            }),
            title: t('pageAction.approve')
        },
        signal
    );
}
