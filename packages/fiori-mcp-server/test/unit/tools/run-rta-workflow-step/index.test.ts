import { jest } from '@jest/globals';
import type { ApprovalOutcome } from '../../../../src/utils/elicitation.js';
import type { FrontendActionTransport } from '../../../../src/tools/run-rta-workflow-step/browser/types.js';
import type { RtaWorkflowContext } from '../../../../src/tools/run-rta-workflow-step/types.js';

// --- mock browser/index ---------------------------------------------------

const mockDisconnectSite = jest.fn<() => Promise<void>>().mockResolvedValue(undefined);
const mockStopBrowser = jest.fn<() => Promise<void>>().mockResolvedValue(undefined);
const mockCallFrontendAction = jest.fn<FrontendActionTransport['callFrontendAction']>();
const mockFetchViaContext = jest.fn<FrontendActionTransport['fetchViaContext']>();
const mockRegisterSite = jest.fn<(site: string, appPath: string) => Promise<void>>().mockResolvedValue(undefined);
const mockValidateAdpUi5Version = jest.fn<(appPath: string) => Promise<void>>().mockResolvedValue(undefined);

jest.unstable_mockModule('../../../../src/utils/utils.js', () => ({
    validateAdpUi5Version: mockValidateAdpUi5Version
}));
let registryEmpty = true;

jest.unstable_mockModule('../../../../src/tools/run-rta-workflow-step/browser/index.js', () => ({
    defaultTransport: {
        callFrontendAction: mockCallFrontendAction,
        fetchViaContext: mockFetchViaContext,
        disconnectSite: mockDisconnectSite,
        stopBrowser: mockStopBrowser
    },
    httpTransport: {
        callFrontendAction: mockCallFrontendAction,
        disconnectSite: mockDisconnectSite,
        stopBrowser: mockStopBrowser
    },
    isRegistryEmpty: () => registryEmpty,
    registerSite: mockRegisterSite,
    stopBrowser: mockStopBrowser
}));

// --- mock rta/index -------------------------------------------------------

const mockStartRta = jest.fn<any>();
const mockGetOverlays = jest.fn<any>();
const mockGetElementContext = jest.fn<any>();
const mockExecuteAction = jest.fn<any>();
const mockSaveChanges = jest.fn<any>();
const mockCleanup = jest.fn<any>();
const mockDescribeUi = jest.fn<any>();
const mockExecuteUfaAction = jest.fn<any>();
const mockGetODataMetadata = jest.fn<any>();

jest.unstable_mockModule('../../../../src/tools/run-rta-workflow-step/rta/index.js', () => ({
    startRta: mockStartRta,
    getOverlays: mockGetOverlays,
    getElementContext: mockGetElementContext,
    executeAction: mockExecuteAction,
    saveChanges: mockSaveChanges,
    cleanup: mockCleanup,
    describeUi: mockDescribeUi,
    executeUfaAction: mockExecuteUfaAction,
    getODataMetadata: mockGetODataMetadata,
    FrontendActionError: class FrontendActionError extends Error {
        code: string;
        constructor(name: string, code: string, msg: string) {
            super(msg);
            this.name = 'FrontendActionError';
            this.code = code;
        }
    }
}));

jest.unstable_mockModule('../../../../src/utils/index.js', () => ({
    logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
}));

const { runRtaWorkflowStep } = await import('../../../../src/tools/run-rta-workflow-step/index.js');

const SITE = 'http://localhost:8080/test/adaptation-editor.html';
const FRAME = 'preview';

describe('runRtaWorkflowStep dispatcher', () => {
    let context: RtaWorkflowContext;

    beforeEach(() => {
        jest.clearAllMocks();
        registryEmpty = true;
        context = {
            approvePageAction: async () => 'unsupported',
            signal: new AbortController().signal
        };
    });

    test.each(['start', 'restart'] as const)(
        'rejects an unsupported UI5 version before the %s step has side effects',
        async (step) => {
            mockValidateAdpUi5Version.mockRejectedValueOnce(new Error('Unsupported SAPUI5 version'));

            await expect(runRtaWorkflowStep({ step, site: SITE, appPath: '/tmp/app' }, context)).rejects.toThrow(
                'Unsupported SAPUI5 version'
            );

            expect(mockValidateAdpUi5Version).toHaveBeenCalledWith('/tmp/app');
            for (const action of [
                mockDisconnectSite,
                mockStopBrowser,
                mockRegisterSite,
                mockStartRta,
                mockGetOverlays,
                mockGetElementContext,
                mockExecuteAction,
                mockSaveChanges,
                mockCleanup,
                mockDescribeUi,
                mockExecuteUfaAction,
                mockGetODataMetadata
            ]) {
                expect(action).not.toHaveBeenCalled();
            }
        }
    );

    test('subsequent steps keep working without appPath or repeating version validation', async () => {
        mockSaveChanges.mockResolvedValue(true);

        await expect(runRtaWorkflowStep({ step: 'save', site: SITE }, context)).resolves.toEqual({ saved: true });

        expect(mockValidateAdpUi5Version).not.toHaveBeenCalled();
    });

    describe('start step', () => {
        test('disconnects existing page then starts RTA, echoes site and frameId', async () => {
            mockStartRta.mockResolvedValue({ rtaStarted: true });
            const result = await runRtaWorkflowStep(
                {
                    step: 'start',
                    site: SITE,
                    frameId: FRAME,
                    appPath: '/tmp/app'
                },
                context
            );
            expect(mockDisconnectSite).toHaveBeenCalledWith(SITE);
            expect(mockStartRta).toHaveBeenCalledWith(expect.anything(), { site: SITE, frameId: FRAME }, undefined);
            expect(result).toMatchObject({ site: SITE, frameId: FRAME, rtaStarted: true });
        });

        test('forwards agentName from payload to startRta', async () => {
            mockStartRta.mockResolvedValue({ rtaStarted: true });
            await runRtaWorkflowStep(
                {
                    step: 'start',
                    site: SITE,
                    frameId: FRAME,
                    appPath: '/tmp/app',
                    payload: { agentName: 'Joule' }
                },
                context
            );
            expect(mockStartRta).toHaveBeenCalledWith(expect.anything(), { site: SITE, frameId: FRAME }, 'Joule');
        });

        test('throws when payload.agentName is present but empty, without disconnecting the existing session', async () => {
            await expect(
                runRtaWorkflowStep(
                    { step: 'start', site: SITE, appPath: '/tmp/app', payload: { agentName: '' } },
                    context
                )
            ).rejects.toThrow('payload.agentName must be a non-empty string when provided');
            expect(mockDisconnectSite).not.toHaveBeenCalled();
        });

        test('registers the site with appPath before starting', async () => {
            mockStartRta.mockResolvedValue({ rtaStarted: true });
            await runRtaWorkflowStep({ step: 'start', site: SITE, appPath: '/tmp/app' }, context);
            expect(mockRegisterSite).toHaveBeenCalledWith(SITE, '/tmp/app');
        });

        test('throws when appPath is omitted', async () => {
            mockStartRta.mockResolvedValue({ rtaStarted: true });
            await expect(runRtaWorkflowStep({ step: 'start', site: SITE }, context)).rejects.toThrow(/appPath/i);
            expect(mockRegisterSite).not.toHaveBeenCalled();
        });

        test('throws when site is missing', async () => {
            await expect(runRtaWorkflowStep({ step: 'start', site: '' }, context)).rejects.toThrow('site is required');
        });

        test('throws when site is not an http/https URL', async () => {
            await expect(runRtaWorkflowStep({ step: 'start', site: 'file:///etc/passwd' }, context)).rejects.toThrow(
                'http:// or https://'
            );
        });

        test('throws when site points to an external host', async () => {
            await expect(
                runRtaWorkflowStep({ step: 'start', site: 'https://attacker.example.com/editor' }, context)
            ).rejects.toThrow('site must point to localhost, 127.0.0.1 or ::1');
        });

        test('accepts 127.0.0.1 as a valid site host', async () => {
            mockStartRta.mockResolvedValue({ rtaStarted: true });
            const result = await runRtaWorkflowStep(
                {
                    step: 'start',
                    site: 'http://127.0.0.1:8080/test/adaptation-editor.html',
                    appPath: '/tmp/app'
                },
                context
            );
            expect(result).toMatchObject({ rtaStarted: true });
        });

        test('passes backend_login_required through to the result', async () => {
            mockStartRta.mockResolvedValue({
                rtaStarted: false,
                needsUserAction: 'backend_login_required',
                message: 'log in'
            });
            const result = await runRtaWorkflowStep(
                {
                    step: 'start',
                    site: SITE,
                    frameId: FRAME,
                    appPath: '/tmp/app'
                },
                context
            );
            expect(result).toMatchObject({
                site: SITE,
                frameId: FRAME,
                rtaStarted: false,
                needsUserAction: 'backend_login_required',
                message: 'log in'
            });
        });
    });

    describe('get_overlays step', () => {
        test('calls getOverlays and returns result', async () => {
            mockGetOverlays.mockResolvedValue({ overlays: [], actionsCatalog: {} });
            const result = await runRtaWorkflowStep({ step: 'get_overlays', site: SITE }, context);
            expect(mockGetOverlays).toHaveBeenCalled();
            expect(result).toMatchObject({ overlays: [], actionsCatalog: {} });
        });

        test('throws when site is empty', async () => {
            await expect(runRtaWorkflowStep({ step: 'get_overlays', site: '' }, context)).rejects.toThrow(
                'site is required'
            );
        });
    });

    describe('restart step', () => {
        test('disconnects site, starts RTA, echoes site and frameId', async () => {
            mockStartRta.mockResolvedValue({ rtaStarted: true });
            const result = await runRtaWorkflowStep(
                {
                    step: 'restart',
                    site: SITE,
                    frameId: FRAME,
                    appPath: '/tmp/app'
                },
                context
            );
            expect(mockDisconnectSite).toHaveBeenCalledWith(SITE);
            expect(mockStartRta).toHaveBeenCalled();
            expect(result).toMatchObject({ site: SITE, frameId: FRAME, rtaStarted: true });
        });

        test('passes backend_login_required through to the result', async () => {
            mockStartRta.mockResolvedValue({
                rtaStarted: false,
                needsUserAction: 'backend_login_required',
                message: 'log in'
            });
            const result = await runRtaWorkflowStep(
                {
                    step: 'restart',
                    site: SITE,
                    frameId: FRAME,
                    appPath: '/tmp/app'
                },
                context
            );
            expect(result).toMatchObject({
                rtaStarted: false,
                needsUserAction: 'backend_login_required'
            });
        });
    });

    describe('stop step', () => {
        test('disconnects site; stops browser when registry is empty', async () => {
            registryEmpty = true;
            const result = await runRtaWorkflowStep({ step: 'stop', site: SITE }, context);
            expect(mockDisconnectSite).toHaveBeenCalledWith(SITE);
            expect(mockStopBrowser).toHaveBeenCalled();
            expect(result).toEqual({ stopped: true });
        });

        test('disconnects site but does not stop browser when other pages remain', async () => {
            registryEmpty = false;
            await runRtaWorkflowStep({ step: 'stop', site: SITE }, context);
            expect(mockDisconnectSite).toHaveBeenCalledWith(SITE);
            expect(mockStopBrowser).not.toHaveBeenCalled();
        });
    });

    describe('save step', () => {
        test('calls saveChanges and returns saved flag', async () => {
            mockSaveChanges.mockResolvedValue(true);
            const result = await runRtaWorkflowStep({ step: 'save', site: SITE }, context);
            expect(result).toEqual({ saved: true });
        });
    });

    describe('cleanup step', () => {
        test('calls cleanup without a reason and returns cleaned flag', async () => {
            mockCleanup.mockResolvedValue({ cleaned: true });
            const result = await runRtaWorkflowStep({ step: 'cleanup', site: SITE }, context);
            expect(mockCleanup).toHaveBeenCalledWith(expect.anything(), expect.anything(), undefined);
            expect(result).toEqual({ cleaned: true });
        });

        test('forwards reason from payload', async () => {
            mockCleanup.mockResolvedValue({ cleaned: true });
            await runRtaWorkflowStep({ step: 'cleanup', site: SITE, payload: { reason: 'done' } }, context);
            expect(mockCleanup).toHaveBeenCalledWith(expect.anything(), expect.anything(), 'done');
        });
    });

    describe('get_context step', () => {
        test('calls getElementContext with controlId and actionId', async () => {
            const ctx = { elementType: 'sap.m.Button', actionParameters: [] };
            mockGetElementContext.mockResolvedValue(ctx);
            const result = (await runRtaWorkflowStep(
                {
                    step: 'get_context',
                    site: SITE,
                    payload: { controlId: 'ctrl1', actionId: 'rename' }
                },
                context
            )) as any;
            expect(result.context).toEqual(ctx);
        });
    });

    describe('call_action step', () => {
        test('calls executeAction and returns success flag', async () => {
            mockExecuteAction.mockResolvedValue(true);
            const result = (await runRtaWorkflowStep(
                {
                    step: 'call_action',
                    site: SITE,
                    payload: { controlId: 'ctrl1', actionId: 'rename', actionPayload: { newLabel: 'Hi' } }
                },
                context
            )) as any;
            expect(result.success).toBe(true);
        });
    });

    describe('describe_ui step', () => {
        test('calls describeUi without rootElementId and returns uiTree', async () => {
            const tree = [{ id: 'root', type: 'sap.ui.core.mvc.XMLView', children: [] }];
            mockDescribeUi.mockResolvedValue(tree);
            const result = (await runRtaWorkflowStep({ step: 'describe_ui', site: SITE }, context)) as any;
            expect(mockDescribeUi).toHaveBeenCalledWith(
                expect.anything(),
                expect.objectContaining({ site: SITE }),
                undefined
            );
            expect(result.uiTree).toEqual(tree);
        });

        test('passes rootElementId to describeUi when provided', async () => {
            mockDescribeUi.mockResolvedValue([{ id: 'tbl', type: 'sap.m.Table', children: [] }]);
            await runRtaWorkflowStep({ step: 'describe_ui', site: SITE, payload: { rootElementId: 'tbl' } }, context);
            expect(mockDescribeUi).toHaveBeenCalledWith(expect.anything(), expect.anything(), 'tbl');
        });

        test('throws instead of coercing a non-string rootElementId to [object Object]', async () => {
            await expect(
                runRtaWorkflowStep(
                    { step: 'describe_ui', site: SITE, payload: { rootElementId: { nested: 'x' } } },
                    context
                )
            ).rejects.toThrow('payload.rootElementId must be a non-empty string when provided');
            expect(mockDescribeUi).not.toHaveBeenCalled();
        });
    });

    describe('execute_page_action step', () => {
        const target = { id: 'btn1', type: 'sap.m.Button', label: 'Delete' };
        const input = {
            step: 'execute_page_action' as const,
            site: SITE,
            payload: { actionName: 'press', elementId: 'btn1' }
        };
        const approvePageAction = jest.fn<() => Promise<ApprovalOutcome>>();

        beforeEach(() => {
            approvePageAction.mockReset().mockResolvedValue('approved');
            mockDescribeUi.mockReset().mockResolvedValue([target]);
            mockExecuteUfaAction.mockReset().mockResolvedValue({ isSuccess: true, result: null });
        });

        test('blocks a runtime caller that omits the required approval callback', async () => {
            // @ts-expect-error Simulate a caller that bypasses the required TypeScript field.
            const result = await runRtaWorkflowStep(input, { signal: context.signal });
            expect(result).toMatchObject({ isSuccess: false, approvalStatus: 'unsupported' });
            expect(mockDescribeUi).not.toHaveBeenCalled();
            expect(mockExecuteUfaAction).not.toHaveBeenCalled();
        });

        test('does not inspect the target or request approval for an already canceled tool call', async () => {
            const controller = new AbortController();
            controller.abort();
            await expect(
                runRtaWorkflowStep(input, { approvePageAction, signal: controller.signal })
            ).resolves.toMatchObject({ isSuccess: false, approvalStatus: 'canceled' });
            expect(mockDescribeUi).not.toHaveBeenCalled();
            expect(approvePageAction).not.toHaveBeenCalled();
            expect(mockExecuteUfaAction).not.toHaveBeenCalled();
        });

        test.each(['Delete', undefined, ''])('waits for approval before pressing once with label %p', async (label) => {
            mockDescribeUi.mockResolvedValue([{ ...target, label }]);
            let accept: (value: ApprovalOutcome) => void = () => undefined;
            let requested: () => void = () => undefined;
            const requestStarted = new Promise<void>((resolve) => {
                requested = resolve;
            });
            approvePageAction.mockImplementation(() => {
                requested();
                return new Promise<ApprovalOutcome>((resolve) => {
                    accept = resolve;
                });
            });
            const pending = runRtaWorkflowStep(input, { ...context, approvePageAction });
            await requestStarted;
            expect(mockExecuteUfaAction).not.toHaveBeenCalled();
            expect(approvePageAction).toHaveBeenCalledWith({
                site: SITE,
                frameId: FRAME,
                elementId: 'btn1',
                controlType: 'sap.m.Button',
                label
            });
            accept('approved');
            await expect(pending).resolves.toEqual({ isSuccess: true, result: null });
            expect(mockExecuteUfaAction).toHaveBeenCalledTimes(1);
            expect(mockExecuteUfaAction).toHaveBeenCalledWith(
                expect.anything(),
                { site: SITE, frameId: FRAME },
                'press',
                'btn1'
            );
        });

        test.each(['declined', 'canceled', 'timed_out', 'unsupported', 'not_approved', 'error'] as const)(
            'reports %s without pressing',
            async (approvalStatus) => {
                approvePageAction.mockResolvedValue(approvalStatus);
                await expect(runRtaWorkflowStep(input, { ...context, approvePageAction })).resolves.toMatchObject({
                    isSuccess: false,
                    approvalStatus
                });
                expect(mockExecuteUfaAction).not.toHaveBeenCalled();
            }
        );

        test('does not reuse approval for a subsequent press', async () => {
            approvePageAction.mockResolvedValueOnce('approved').mockResolvedValueOnce('declined');
            await runRtaWorkflowStep(input, { ...context, approvePageAction });
            await runRtaWorkflowStep(input, { ...context, approvePageAction });
            expect(approvePageAction).toHaveBeenCalledTimes(2);
            expect(mockExecuteUfaAction).toHaveBeenCalledTimes(1);
        });

        test('also requires approval for an innocuously named custom control', async () => {
            mockDescribeUi.mockResolvedValue([{ ...target, label: 'Continue' }]);
            approvePageAction.mockResolvedValue('declined');
            await runRtaWorkflowStep(input, { ...context, approvePageAction });
            expect(approvePageAction).toHaveBeenCalledWith(expect.objectContaining({ label: 'Continue' }));
            expect(mockExecuteUfaAction).not.toHaveBeenCalled();
        });

        test.each([undefined, ''])(
            'does not press an unlabeled control when approval is declined: %p',
            async (label) => {
                mockDescribeUi.mockResolvedValue([{ ...target, label }]);
                approvePageAction.mockResolvedValue('declined');
                await expect(runRtaWorkflowStep(input, { ...context, approvePageAction })).resolves.toMatchObject({
                    isSuccess: false,
                    approvalStatus: 'declined'
                });
                expect(approvePageAction).toHaveBeenCalledTimes(1);
                expect(mockExecuteUfaAction).not.toHaveBeenCalled();
            }
        );

        test.each([
            { actionName: 'setValue', elementId: 'btn1' },
            { actionName: 'press' },
            { actionName: 'press', elementId: { nested: 'x' } },
            { actionName: 'press', elementId: 'btn1', actionParameters: { value: 'X' } },
            { actionName: 'press', elementId: 'btn1', actionParameters: {} },
            { actionName: 'press', elementId: 'btn1', confirmed: true }
        ])('rejects unsupported payload before approval: %j', async (payload) => {
            await expect(
                runRtaWorkflowStep({ ...input, payload }, { ...context, approvePageAction })
            ).rejects.toThrow();
            expect(approvePageAction).not.toHaveBeenCalled();
            expect(mockExecuteUfaAction).not.toHaveBeenCalled();
        });

        test('does not press when the target is missing', async () => {
            mockDescribeUi.mockResolvedValue([]);
            await expect(runRtaWorkflowStep(input, { ...context, approvePageAction })).resolves.toMatchObject({
                isSuccess: false
            });
            expect(approvePageAction).not.toHaveBeenCalled();
            expect(mockExecuteUfaAction).not.toHaveBeenCalled();
        });

        test.each([
            { currentTarget: [{ ...target, id: 'replacement' }] },
            { currentTarget: [{ ...target, type: 'sap.m.Link' }] },
            { currentTarget: [{ ...target, label: 'Submit' }] },
            { currentTarget: [] }
        ])('does not press when the target identity changes or disappears: %j', async ({ currentTarget }) => {
            mockDescribeUi.mockResolvedValueOnce([target]).mockResolvedValueOnce(currentTarget);
            await expect(runRtaWorkflowStep(input, { ...context, approvePageAction })).resolves.toMatchObject({
                isSuccess: false,
                approvalStatus: 'target_changed'
            });
            expect(mockExecuteUfaAction).not.toHaveBeenCalled();
        });

        test.each([
            { id: 'replacement', type: 'sap.m.Button' },
            { id: 'btn1', type: 'sap.m.Link' }
        ])('still rejects ID or type changes when both controls have no label: %j', async (currentTarget) => {
            mockDescribeUi
                .mockResolvedValueOnce([{ id: target.id, type: target.type }])
                .mockResolvedValueOnce([currentTarget]);
            await expect(runRtaWorkflowStep(input, { ...context, approvePageAction })).resolves.toMatchObject({
                isSuccess: false,
                approvalStatus: 'target_changed'
            });
            expect(approvePageAction).toHaveBeenCalledTimes(1);
            expect(mockExecuteUfaAction).not.toHaveBeenCalled();
        });

        test('allows an approved container press when only descendant content changes', async () => {
            const container = { ...target, type: 'sap.m.Toolbar', label: 'Actions' };
            mockDescribeUi
                .mockResolvedValueOnce([
                    { ...container, children: [{ id: 'counter', type: 'sap.m.Text', label: '1 item' }] }
                ])
                .mockResolvedValueOnce([
                    {
                        ...container,
                        children: [
                            { id: 'counter', type: 'sap.m.Text', label: '2 items' },
                            { id: 'refresh', type: 'sap.m.Button', label: 'Refresh' }
                        ]
                    }
                ]);
            await expect(runRtaWorkflowStep(input, { ...context, approvePageAction })).resolves.toEqual({
                isSuccess: true,
                result: null
            });
            expect(mockExecuteUfaAction).toHaveBeenCalledTimes(1);
        });

        test('does not treat a different property order as a target change', async () => {
            mockDescribeUi
                .mockResolvedValueOnce([target])
                .mockResolvedValueOnce([{ label: target.label, type: target.type, id: target.id }]);
            await expect(runRtaWorkflowStep(input, { ...context, approvePageAction })).resolves.toEqual({
                isSuccess: true,
                result: null
            });
            expect(mockExecuteUfaAction).toHaveBeenCalledTimes(1);
        });

        test('keeps a snapshot of the target identity while approval is pending', async () => {
            const mutableTarget = { ...target };
            mockDescribeUi.mockResolvedValue([mutableTarget]);
            approvePageAction.mockImplementation(async () => {
                mutableTarget.label = 'Submit';
                return 'approved';
            });
            await expect(runRtaWorkflowStep(input, { ...context, approvePageAction })).resolves.toMatchObject({
                isSuccess: false,
                approvalStatus: 'target_changed'
            });
            expect(mockExecuteUfaAction).not.toHaveBeenCalled();
        });

        test('does not press after a canceled tool request, even if approval arrives', async () => {
            const controller = new AbortController();
            approvePageAction.mockImplementation(async () => {
                controller.abort();
                return 'approved';
            });
            await expect(
                runRtaWorkflowStep(input, { approvePageAction, signal: controller.signal })
            ).resolves.toMatchObject({ isSuccess: false });
            expect(mockExecuteUfaAction).not.toHaveBeenCalled();
        });

        test('does not press when the approval request fails', async () => {
            approvePageAction.mockRejectedValue(new Error('Client disconnected'));
            await expect(runRtaWorkflowStep(input, { ...context, approvePageAction })).resolves.toMatchObject({
                isSuccess: false
            });
            expect(mockExecuteUfaAction).not.toHaveBeenCalled();
        });
    });

    describe('get_odata_metadata step', () => {
        test('passes uris and appPath to getODataMetadata and returns its entries', async () => {
            mockGetODataMetadata.mockResolvedValue({ entries: [{ url: 'api/svc/', metadata: '<edmx/>' }] });
            const result = (await runRtaWorkflowStep(
                {
                    step: 'get_odata_metadata',
                    site: SITE,
                    appPath: '/tmp/app',
                    payload: { uris: ['api/svc/'] }
                },
                context
            )) as any;
            expect(mockGetODataMetadata).toHaveBeenCalledWith(expect.anything(), SITE, ['api/svc/'], '/tmp/app');
            expect(result).toEqual({ entries: [{ url: 'api/svc/', metadata: '<edmx/>' }] });
        });

        test('throws when appPath is omitted', async () => {
            await expect(
                runRtaWorkflowStep({ step: 'get_odata_metadata', site: SITE, payload: { uris: ['api/svc/'] } }, context)
            ).rejects.toThrow(/appPath/i);
        });

        test('rejects when payload.uris is missing', async () => {
            await expect(
                runRtaWorkflowStep({ step: 'get_odata_metadata', site: SITE, payload: {} }, context)
            ).rejects.toThrow(/uris/i);
        });

        test('rejects when payload.uris is not a string array', async () => {
            await expect(
                runRtaWorkflowStep({ step: 'get_odata_metadata', site: SITE, payload: { uris: 'x' } }, context)
            ).rejects.toThrow(/uris/i);
        });

        test('rejects when payload.uris is an empty array (fail fast, no silent no-op)', async () => {
            await expect(
                runRtaWorkflowStep(
                    {
                        step: 'get_odata_metadata',
                        site: SITE,
                        appPath: '/tmp/app',
                        payload: { uris: [] }
                    },
                    context
                )
            ).rejects.toThrow(/uris/i);
            expect(mockGetODataMetadata).not.toHaveBeenCalled();
        });
    });
});
