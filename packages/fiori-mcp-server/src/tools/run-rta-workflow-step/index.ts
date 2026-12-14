import {
    cleanup,
    describeUi,
    executeAction,
    executeUfaAction,
    FrontendActionError,
    getElementContext,
    getODataMetadata,
    getOverlays,
    saveChanges,
    startRta
} from './rta/index.js';
import { logger } from '../../utils/logger.js';
import { validateAdpUi5Version } from '../../utils/utils.js';
import { defaultTransport, httpTransport, isRegistryEmpty, registerSite } from './browser/index.js';
import {
    STEPS,
    type ExecutePageActionStepResult,
    type RunRtaWorkflowStepInput,
    type RunRtaWorkflowStepResult,
    type RtaWorkflowContext
} from './types.js';
import {
    optionalString,
    requireAppPath,
    requireObject,
    requireSite as requireLoopbackSite,
    requireString,
    requireStringArray
} from './assertions.js';
import { requireEditorSession } from '../../adaptation-editor/editor-session.js';
import { isHttpRelayEnabled } from '../../adaptation-editor/http-relay.js';
import { t } from '../../i18n.js';

// External-browser HTTP relay when enabled (BAS / FORCE_AUTOOPEN), else Playwright.
const activeTransport = isHttpRelayEnabled() ? httpTransport : defaultTransport;

/**
 * Validates the site URL. Over the HTTP relay the exact owned editor URL must be a
 * registered editor session; browser transports use the shared loopback validation.
 *
 * @param site Value of `input.site`.
 * @returns The validated site URL.
 */
function requireSite(site: string | undefined): string {
    if (activeTransport === httpTransport) {
        if (typeof site !== 'string' || site.length === 0) {
            throw new Error(
                'site is required for this step. Pass the exact editor URL returned by open_adaptation_editor.'
            );
        }
        requireEditorSession(site);
        return site;
    }
    return requireLoopbackSite(site);
}

/**
 * Explains unconfirmed server shutdown separately from browser tab closure.
 *
 * @param editorServerStopped Whether server shutdown was confirmed.
 * @returns Manual closure guidance and, on failure, bounded retry instructions.
 */
function getStopMessage(editorServerStopped: boolean): string {
    const failure = editorServerStopped
        ? ''
        : 'Editor server shutdown was not confirmed. Retry step "stop" once with the same site. ' +
          'If the session is no longer registered or the retry fails, inspect the MCP logs and ' +
          'report cleanup as incomplete. ';
    return failure + 'If the editor tab remains open, close it manually; your browser may block automatic tab closure.';
}

/**
 * Explains why a press was blocked, including whether its approval request expired.
 *
 * @param approvalStatus Reason the approval gate blocked execution.
 * @returns Failure status and manual-navigation guidance.
 */
function blockedPageAction(
    approvalStatus: NonNullable<ExecutePageActionStepResult['approvalStatus']>
): ExecutePageActionStepResult {
    const reasonPrefix =
        approvalStatus === 'target_missing' || approvalStatus === 'target_changed'
            ? 'pageAction.reasons.'
            : 'approval.reasons.';
    const reason = t(reasonPrefix + approvalStatus, { approvalTitle: t('pageAction.approve') });
    return {
        isSuccess: false,
        approvalStatus,
        result: reason + ' ' + t('pageAction.blocked')
    };
}

/**
 * Validates and approves one live-app press before sending it to the transport.
 *
 * @param payload Tool-supplied action name and target ID.
 * @param page Validated editor site and frame.
 * @param page.site Validated editor URL.
 * @param page.frameId Target application frame.
 * @param context Server-owned approval callback and cancellation signal.
 * @returns The execution result, or manual-navigation guidance when blocked.
 */
async function executeApprovedPageAction(
    payload: RunRtaWorkflowStepInput['payload'],
    page: { site: string; frameId: string },
    context: RtaWorkflowContext
): Promise<ExecutePageActionStepResult> {
    const actionName = requireString(payload, 'actionName');
    const elementId = requireString(payload, 'elementId');
    if (
        actionName !== 'press' ||
        Object.keys(payload ?? {}).some((key) => !['actionName', 'elementId'].includes(key))
    ) {
        throw new Error('execute_page_action accepts only actionName: "press" and a required elementId.');
    }
    if (context.signal?.aborted) {
        return blockedPageAction('canceled');
    }
    if (!context.approvePageAction) {
        return blockedPageAction('unsupported');
    }
    const target = (await describeUi(activeTransport, page, elementId)).find((node) => node.id === elementId);
    if (!target) {
        return blockedPageAction('target_missing');
    }
    // Snapshot only the identity shown in the approval form, not live descendant content.
    // Labels are optional, for example on table row navigation controls.
    const targetSnapshot = { id: target.id, type: target.type, label: target.label };
    try {
        const approval = await context.approvePageAction({
            ...page,
            elementId,
            controlType: targetSnapshot.type,
            label: targetSnapshot.label
        });
        if (context.signal?.aborted) {
            return blockedPageAction('canceled');
        }
        if (approval !== 'approved') {
            return blockedPageAction(approval);
        }
    } catch {
        return blockedPageAction('error');
    }
    // Best-effort recheck of session ownership and UI control identity after approval.
    // A reused row control can keep the same ID, type, and label after its bound record changes.
    // This is separate from execution and does not lock the app or its bound data.
    requireSite(page.site);
    const currentTarget = (await describeUi(activeTransport, page, elementId)).find((node) => node.id === elementId);
    if (context.signal?.aborted) {
        return blockedPageAction('canceled');
    }
    if (
        currentTarget?.id !== targetSnapshot.id ||
        currentTarget.type !== targetSnapshot.type ||
        currentTarget.label !== targetSnapshot.label
    ) {
        return blockedPageAction('target_changed');
    }
    const ufaResult = await executeUfaAction(activeTransport, page, 'press', elementId);
    return { isSuccess: ufaResult.isSuccess, result: ufaResult.result };
}

/**
 * Dispatches one RTA step to the active transport. No error handling — the caller owns that.
 *
 * @param input Step + site + frameId + step-specific payload.
 * @param context Server-owned approval callback and cancellation signal.
 * @returns Step-specific result.
 */
async function dispatchStep(
    input: RunRtaWorkflowStepInput,
    context: RtaWorkflowContext
): Promise<RunRtaWorkflowStepResult> {
    const site = requireSite(input.site);
    const frameId = input.frameId ?? 'preview';
    switch (input.step) {
        case 'start': {
            const agentName = optionalString(input.payload, 'agentName');
            if (activeTransport === httpTransport) {
                // The owned editor session was version-validated at launch; skip Playwright seeding.
                await activeTransport.disconnectSite(site);
            } else {
                // Validate appPath before disconnecting, so a bad path can't tear down a working page.
                const appPath = requireAppPath(input.appPath);
                await validateAdpUi5Version(appPath);
                await activeTransport.disconnectSite(site);
                // Key session seeding by project (and CF-ness); ABAP projects skip it.
                await registerSite(site, appPath);
            }
            const result = await startRta(activeTransport, { site, frameId }, agentName);
            return { site, frameId, ...result };
        }
        case 'get_overlays': {
            const { overlays, actionsCatalog } = await getOverlays(activeTransport, { site, frameId });
            return { overlays, actionsCatalog };
        }
        case 'get_context': {
            const controlId = requireString(input.payload, 'controlId');
            const actionId = requireString(input.payload, 'actionId');
            const context = await getElementContext(activeTransport, { site, frameId }, controlId, actionId);
            return { context };
        }
        case 'call_action': {
            const controlId = requireString(input.payload, 'controlId');
            const actionId = requireString(input.payload, 'actionId');
            const actionPayload = requireObject(input.payload, 'actionPayload');
            const ok = await executeAction(activeTransport, { site, frameId }, controlId, actionId, actionPayload);
            return { success: ok };
        }
        case 'save': {
            const ok = await saveChanges(activeTransport, { site, frameId });
            return { saved: ok };
        }
        case 'cleanup': {
            const reason = optionalString(input.payload, 'reason');
            const { cleaned } = await cleanup(activeTransport, { site, frameId }, reason);
            return { cleaned };
        }
        case 'stop': {
            await activeTransport.disconnectSite(site);
            // The relay session owns both the automatic tab signal and server handle.
            if (activeTransport.stopEditor) {
                const browserCloseRequested = await activeTransport.requestEditorClose?.(site);
                const editorServerStopped = await activeTransport.stopEditor(site);
                return {
                    stopped: editorServerStopped,
                    editorServerStopped,
                    browserCloseRequested,
                    message: getStopMessage(editorServerStopped)
                };
            }
            // Transports that own the browser close it directly.
            if (isRegistryEmpty()) {
                await activeTransport.stopBrowser();
            }
            return { stopped: true };
        }
        case 'restart': {
            const page = { site, frameId };
            if (activeTransport === httpTransport) {
                await activeTransport.disconnectSite(site);
                // Relay: reload the editor page so it re-reads on-disk webapp/changes.
                if (activeTransport.reloadPage) {
                    await activeTransport.reloadPage(site);
                }
            } else {
                // Validate appPath before disconnecting, so a bad path can't tear down the running page.
                const appPath = requireAppPath(input.appPath);
                await validateAdpUi5Version(appPath);
                await activeTransport.disconnectSite(site);
                // disconnectSite dropped the site meta; re-register to keep project identity / CF keying.
                await registerSite(site, appPath);
            }
            const result = await startRta(activeTransport, page);
            return { site, frameId, ...result };
        }
        case 'describe_ui': {
            const rootElementId = optionalString(input.payload, 'rootElementId');
            const uiTree = await describeUi(activeTransport, { site, frameId }, rootElementId);
            return { uiTree };
        }
        case 'execute_page_action':
            return executeApprovedPageAction(input.payload, { site, frameId }, context);
        case 'get_odata_metadata': {
            const uris = requireStringArray(input.payload, 'uris');
            const appPath = requireAppPath(input.appPath);
            return getODataMetadata(activeTransport, site, uris, appPath);
        }
        default:
            throw new Error(`Unknown step: ${String(input.step)}. Valid steps: ${STEPS.join(', ')}`);
    }
}

/**
 * Runs one step of the RTA workflow. Dispatches by `input.step` and forwards
 * to the corresponding `rta` command wrapper. `site` and `frameId` are passed
 * directly on every call. HTTP relay lifecycle and credentials belong to the
 * editor-session registry; browser transports retain their own connections.
 *
 * @param input Step + site + frameId + step-specific payload.
 * @param context Server-owned approval callback and cancellation signal.
 * @returns Step-specific result. The `start` step echoes `site` and `frameId` back.
 */
export async function runRtaWorkflowStep(
    input: RunRtaWorkflowStepInput,
    context: RtaWorkflowContext = {}
): Promise<RunRtaWorkflowStepResult> {
    try {
        return await dispatchStep(input, context);
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (error instanceof FrontendActionError) {
            logger.warn(`Frontend action failed in step ${input.step}: ${message}`);
        } else {
            logger.error(`run_rta_workflow_step "${input.step}" failed: ${message}`);
        }
        throw error;
    }
}
