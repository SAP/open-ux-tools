import { jest } from '@jest/globals';
import type { EditorSession } from '../../../../src/adaptation-editor/editor-session.js';
import type { FrontendActionTransport } from '../../../../src/tools/run-rta-workflow-step/browser/types.js';
import type { RtaWorkflowContext } from '../../../../src/tools/run-rta-workflow-step/types.js';
import type * as rta from '../../../../src/tools/run-rta-workflow-step/rta/index.js';

const SITE = 'https://editor-workspaces-test.eu10.applicationstudio.cloud.sap/test/adaptation-editor.html';
const LOCAL_SITE = 'http://127.0.0.1:49152/test/adaptation-editor.html';
const FRAME = 'preview';

const mockHttpTransport = {
    callFrontendAction: jest.fn<FrontendActionTransport['callFrontendAction']>(),
    disconnectSite: jest.fn<FrontendActionTransport['disconnectSite']>(),
    stopBrowser: jest.fn<FrontendActionTransport['stopBrowser']>(),
    reloadPage: jest.fn<(site: string) => Promise<void>>(),
    requestEditorClose: jest.fn<(site: string) => Promise<boolean>>(),
    stopEditor: jest.fn<(site: string) => Promise<boolean>>()
};
const mockDefaultTransport = {
    callFrontendAction: jest.fn<FrontendActionTransport['callFrontendAction']>(),
    disconnectSite: jest.fn<FrontendActionTransport['disconnectSite']>(),
    stopBrowser: jest.fn<FrontendActionTransport['stopBrowser']>()
};
const mockIsRegistryEmpty = jest.fn<() => boolean>();
jest.unstable_mockModule('../../../../src/tools/run-rta-workflow-step/browser/index.js', () => ({
    defaultTransport: mockDefaultTransport,
    httpTransport: mockHttpTransport,
    isRegistryEmpty: mockIsRegistryEmpty,
    registerSite: jest.fn()
}));

const mockStartRta = jest.fn<typeof rta.startRta>();
const mockGetOverlays = jest.fn<typeof rta.getOverlays>();
const mockDescribeUi = jest.fn<typeof rta.describeUi>();
const mockExecuteUfaAction = jest.fn<typeof rta.executeUfaAction>();
jest.unstable_mockModule('../../../../src/tools/run-rta-workflow-step/rta/index.js', () => ({
    startRta: mockStartRta,
    getOverlays: mockGetOverlays,
    getElementContext: jest.fn(),
    executeAction: jest.fn(),
    saveChanges: jest.fn(),
    cleanup: jest.fn(),
    describeUi: mockDescribeUi,
    executeUfaAction: mockExecuteUfaAction,
    getODataMetadata: jest.fn(),
    FrontendActionError: class FrontendActionError extends Error {}
}));

const mockRequireEditorSession =
    jest.fn<(site: string) => Pick<EditorSession, 'localUrl' | 'browserUrl' | 'relayToken'>>();
jest.unstable_mockModule('../../../../src/adaptation-editor/editor-session.js', () => ({
    requireEditorSession: mockRequireEditorSession
}));
jest.unstable_mockModule('../../../../src/utils/logger.js', () => ({
    logger: { error: jest.fn(), warn: jest.fn() }
}));

// Transport selection happens at import time. Keep this suite independent of
// both the caller's environment and the default browser dispatcher tests.
// Outside BAS the relay transport is selected via SAP_FIORI_MCP_ADP_FORCE_AUTOOPEN.
const savedForceAutoOpen = process.env.SAP_FIORI_MCP_ADP_FORCE_AUTOOPEN;
process.env.SAP_FIORI_MCP_ADP_FORCE_AUTOOPEN = 'true';
const { runRtaWorkflowStep } = await import('../../../../src/tools/run-rta-workflow-step/index.js');
if (savedForceAutoOpen === undefined) {
    delete process.env.SAP_FIORI_MCP_ADP_FORCE_AUTOOPEN;
} else {
    process.env.SAP_FIORI_MCP_ADP_FORCE_AUTOOPEN = savedForceAutoOpen;
}

describe('runRtaWorkflowStep HTTP dispatcher', () => {
    let context: RtaWorkflowContext;

    beforeEach(() => {
        jest.resetAllMocks();
        context = {
            approvePageAction: async () => 'unsupported',
            signal: new AbortController().signal
        };
        mockHttpTransport.disconnectSite.mockResolvedValue(undefined);
        mockHttpTransport.reloadPage.mockResolvedValue(undefined);
        mockHttpTransport.stopEditor.mockResolvedValue(true);
        mockHttpTransport.requestEditorClose.mockResolvedValue(true);
        mockStartRta.mockResolvedValue({ rtaStarted: true });
        mockIsRegistryEmpty.mockReturnValue(true);
        mockRequireEditorSession.mockImplementation((site) => {
            if (site !== SITE && site !== LOCAL_SITE) {
                throw new Error('Unknown editor session. Use its exact returned editor URL.');
            }
            return { localUrl: LOCAL_SITE, browserUrl: SITE, relayToken: 'a'.repeat(64) };
        });
    });

    test.each([SITE, LOCAL_SITE])(
        'starts RTA only for the exact registered URL %s using the HTTP transport',
        async (site) => {
            await expect(runRtaWorkflowStep({ step: 'start', site, frameId: FRAME }, context)).resolves.toEqual({
                site,
                frameId: FRAME,
                rtaStarted: true
            });
            expect(mockRequireEditorSession).toHaveBeenCalledTimes(1);
            expect(mockRequireEditorSession).toHaveBeenCalledWith(site);
            expect(mockHttpTransport.disconnectSite).toHaveBeenCalledWith(site);
            expect(mockStartRta).toHaveBeenCalledWith(mockHttpTransport, { site, frameId: FRAME }, undefined);
            expect(mockRequireEditorSession.mock.invocationCallOrder[0]).toBeLessThan(
                mockHttpTransport.disconnectSite.mock.invocationCallOrder[0]
            );
            expect(mockDefaultTransport.disconnectSite).not.toHaveBeenCalled();
        }
    );

    test('validates the exact session on subsequent steps and defaults the frameId', async () => {
        mockGetOverlays.mockResolvedValue({ overlays: [], actionsCatalog: {} });
        await expect(runRtaWorkflowStep({ step: 'get_overlays', site: SITE }, context)).resolves.toEqual({
            overlays: [],
            actionsCatalog: {}
        });
        expect(mockRequireEditorSession).toHaveBeenCalledWith(SITE);
        expect(mockGetOverlays).toHaveBeenCalledWith(mockHttpTransport, { site: SITE, frameId: FRAME });
    });

    test.each([
        `${SITE}/`,
        `${SITE}?unregistered=true`,
        `${SITE}#unregistered`,
        SITE.replace('/test/adaptation-editor.html', '/other-editor.html'),
        'https://port49152-workspaces-test.eu10.applicationstudio.cloud.sap/test/adaptation-editor.html',
        'http://localhost:49152/test/adaptation-editor.html',
        'https://attacker.example.com/test/adaptation-editor.html'
    ])('rejects an unregistered URL %s without dispatching', async (site) => {
        await expect(runRtaWorkflowStep({ step: 'start', site }, context)).rejects.toThrow('Unknown editor session');
        expect(mockRequireEditorSession).toHaveBeenCalledWith(site);
        expect(mockHttpTransport.disconnectSite).not.toHaveBeenCalled();
        expect(mockStartRta).not.toHaveBeenCalled();
        expect(mockDefaultTransport.disconnectSite).not.toHaveBeenCalled();
    });

    test.each(['stop', 'restart', 'get_overlays'] as const)(
        'rejects an unknown session for %s before side effects',
        async (step) => {
            await expect(runRtaWorkflowStep({ step, site: `${SITE}?unknown` }, context)).rejects.toThrow(
                'Unknown editor session'
            );
            expect(mockHttpTransport.disconnectSite).not.toHaveBeenCalled();
            expect(mockHttpTransport.stopEditor).not.toHaveBeenCalled();
            expect(mockHttpTransport.reloadPage).not.toHaveBeenCalled();
            expect(mockStartRta).not.toHaveBeenCalled();
            expect(mockGetOverlays).not.toHaveBeenCalled();
        }
    );

    test.each([
        [true, true],
        [true, false],
        [false, true],
        [false, false]
    ])(
        'stop reports server shutdown=%s independently of browser acknowledgement=%s',
        async (stopped, browserCloseRequested) => {
            mockHttpTransport.stopEditor.mockResolvedValueOnce(stopped);
            mockHttpTransport.requestEditorClose.mockResolvedValueOnce(browserCloseRequested);
            const result = await runRtaWorkflowStep({ step: 'stop', site: SITE }, context);
            expect(result).toEqual({
                stopped,
                editorServerStopped: stopped,
                browserCloseRequested,
                message: expect.stringContaining('close it manually')
            });
            if (!stopped) {
                expect(result).toHaveProperty('message', expect.stringContaining('shutdown was not confirmed'));
                expect(result).toHaveProperty(
                    'message',
                    expect.stringContaining('Retry step "stop" once with the same site')
                );
            }
            expect(mockRequireEditorSession).toHaveBeenCalledWith(SITE);
            expect(mockHttpTransport.disconnectSite).toHaveBeenCalledWith(SITE);
            expect(mockHttpTransport.stopEditor).toHaveBeenCalledTimes(1);
            expect(mockHttpTransport.stopEditor).toHaveBeenCalledWith(SITE);
            expect(mockHttpTransport.requestEditorClose).toHaveBeenCalledWith(SITE);
            expect(mockHttpTransport.requestEditorClose.mock.invocationCallOrder[0]).toBeLessThan(
                mockHttpTransport.stopEditor.mock.invocationCallOrder[0]
            );
            expect(mockHttpTransport.disconnectSite.mock.invocationCallOrder[0]).toBeLessThan(
                mockHttpTransport.stopEditor.mock.invocationCallOrder[0]
            );
            expect(mockHttpTransport.stopBrowser).not.toHaveBeenCalled();
            expect(mockDefaultTransport.stopBrowser).not.toHaveBeenCalled();
            expect(mockIsRegistryEmpty).not.toHaveBeenCalled();
        }
    );

    test('a failed stop can be retried explicitly on the same registered session', async () => {
        mockHttpTransport.stopEditor.mockResolvedValueOnce(false);
        await expect(runRtaWorkflowStep({ step: 'stop', site: SITE }, context)).resolves.toMatchObject({
            stopped: false,
            editorServerStopped: false
        });
        expect(mockHttpTransport.stopEditor).toHaveBeenCalledTimes(1);
        await expect(runRtaWorkflowStep({ step: 'stop', site: SITE }, context)).resolves.toMatchObject({
            stopped: true,
            editorServerStopped: true
        });
        expect(mockHttpTransport.stopEditor).toHaveBeenCalledTimes(2);
    });

    test('failure guidance covers a session that disappears before a stop retry', async () => {
        mockHttpTransport.stopEditor.mockImplementationOnce(async () => {
            mockRequireEditorSession.mockImplementation(() => {
                throw new Error('Unknown editor session');
            });
            return false;
        });
        const result = await runRtaWorkflowStep({ step: 'stop', site: SITE }, context);
        expect(result).toMatchObject({ stopped: false, editorServerStopped: false });
        expect(result).toHaveProperty('message', expect.stringContaining('session is no longer registered'));
        expect(result).toHaveProperty('message', expect.stringContaining('report cleanup as incomplete'));
        await expect(runRtaWorkflowStep({ step: 'stop', site: SITE }, context)).rejects.toThrow(
            'Unknown editor session'
        );
        expect(mockHttpTransport.stopEditor).toHaveBeenCalledTimes(1);
    });

    test('stops the server even when the browser does not acknowledge closure', async () => {
        mockHttpTransport.requestEditorClose.mockResolvedValue(false);
        await expect(runRtaWorkflowStep({ step: 'stop', site: SITE }, context)).resolves.toMatchObject({
            editorServerStopped: true,
            browserCloseRequested: false
        });
        expect(mockHttpTransport.stopEditor).toHaveBeenCalledWith(SITE);
    });

    test('keeps the server running until the bounded browser close attempt finishes', async () => {
        let finishClose: (acknowledged: boolean) => void = () => {};
        mockHttpTransport.requestEditorClose.mockImplementation(
            () =>
                new Promise((resolve) => {
                    finishClose = resolve;
                })
        );
        const pending = runRtaWorkflowStep({ step: 'stop', site: SITE }, context);
        await Promise.resolve();
        expect(mockHttpTransport.requestEditorClose).toHaveBeenCalledWith(SITE);
        expect(mockHttpTransport.stopEditor).not.toHaveBeenCalled();
        finishClose(true);
        await expect(pending).resolves.toMatchObject({ editorServerStopped: true, browserCloseRequested: true });
    });

    test('restart waits for reload before starting RTA', async () => {
        let finishReload: () => void = () => {};
        mockHttpTransport.reloadPage.mockReturnValueOnce(
            new Promise<void>((resolve) => {
                finishReload = resolve;
            })
        );
        const result = runRtaWorkflowStep({ step: 'restart', site: SITE, frameId: 'custom-frame' }, context);
        await Promise.resolve();
        expect(mockHttpTransport.reloadPage).toHaveBeenCalledWith(SITE);
        expect(mockStartRta).not.toHaveBeenCalled();
        finishReload();
        await expect(result).resolves.toEqual({ site: SITE, frameId: 'custom-frame', rtaStarted: true });
        expect(mockHttpTransport.disconnectSite.mock.invocationCallOrder[0]).toBeLessThan(
            mockHttpTransport.reloadPage.mock.invocationCallOrder[0]
        );
        expect(mockHttpTransport.reloadPage.mock.invocationCallOrder[0]).toBeLessThan(
            mockStartRta.mock.invocationCallOrder[0]
        );
        expect(mockStartRta).toHaveBeenCalledWith(mockHttpTransport, { site: SITE, frameId: 'custom-frame' });
    });

    test('restart surfaces readiness failure without starting RTA', async () => {
        const error = new Error('Reloaded editor did not become ready');
        mockHttpTransport.reloadPage.mockRejectedValueOnce(error);
        await expect(runRtaWorkflowStep({ step: 'restart', site: SITE }, context)).rejects.toBe(error);
        expect(mockHttpTransport.reloadPage).toHaveBeenCalledTimes(1);
        expect(mockStartRta).not.toHaveBeenCalled();
    });

    test('describe_ui is dispatched through the HTTP transport', async () => {
        const uiTree = [{ id: 'root', type: 'sap.m.Page' }];
        mockDescribeUi.mockResolvedValue(uiTree);
        await expect(
            runRtaWorkflowStep({ step: 'describe_ui', site: SITE, payload: { rootElementId: 'root' } }, context)
        ).resolves.toEqual({ uiTree });
        expect(mockRequireEditorSession).toHaveBeenCalledWith(SITE);
        expect(mockDescribeUi).toHaveBeenCalledWith(mockHttpTransport, { site: SITE, frameId: FRAME }, 'root');
    });

    test('execute_page_action is blocked when approval is unsupported through the HTTP transport', async () => {
        mockDescribeUi.mockResolvedValue([{ id: 'btn-1', type: 'sap.m.Button', label: 'Go' }]);
        await expect(
            runRtaWorkflowStep(
                {
                    step: 'execute_page_action',
                    site: SITE,
                    payload: { actionName: 'press', elementId: 'btn-1' }
                },
                context
            )
        ).resolves.toMatchObject({ isSuccess: false, approvalStatus: 'unsupported' });
        expect(mockExecuteUfaAction).not.toHaveBeenCalled();
    });

    test('execute_page_action is dispatched through the HTTP transport only after approval', async () => {
        mockExecuteUfaAction.mockResolvedValue({ isSuccess: true, result: null });
        mockDescribeUi.mockResolvedValue([{ id: 'btn-1', type: 'sap.m.Button', label: 'Go' }]);
        await expect(
            runRtaWorkflowStep(
                {
                    step: 'execute_page_action',
                    site: SITE,
                    payload: { actionName: 'press', elementId: 'btn-1' }
                },
                { ...context, approvePageAction: async () => 'approved' }
            )
        ).resolves.toEqual({ isSuccess: true, result: null });
        expect(mockExecuteUfaAction).toHaveBeenCalledWith(
            mockHttpTransport,
            { site: SITE, frameId: FRAME },
            'press',
            'btn-1'
        );
    });
});
