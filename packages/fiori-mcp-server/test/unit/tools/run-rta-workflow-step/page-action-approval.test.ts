import { jest } from '@jest/globals';
import type { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { initI18n } from '../../../../src/i18n.js';
import { requestPageActionApproval } from '../../../../src/tools/run-rta-workflow-step/page-action-approval.js';

describe('page action elicitation', () => {
    const getClientCapabilities = jest.fn<Server['getClientCapabilities']>();
    const elicitInput = jest.fn<Server['elicitInput']>();
    const server = { getClientCapabilities, elicitInput };
    const action = {
        site: 'http://user:password@localhost:8080/test/adaptation-editor.html?secret=hidden#private',
        frameId: 'preview',
        elementId: 'delete-button',
        controlType: 'sap.m.Button',
        label: 'Delete'
    };

    beforeAll(async () => initI18n());
    beforeEach(() => {
        jest.resetAllMocks();
        getClientCapabilities.mockReturnValue({ elicitation: { form: {} } });
        elicitInput.mockResolvedValue({ action: 'accept', content: { approve: true } });
    });

    test('requests explicit approval with the target identity and cancellation signal', async () => {
        const controller = new AbortController();
        await expect(requestPageActionApproval(server, action, controller.signal)).resolves.toBe('approved');
        expect(elicitInput).toHaveBeenCalledWith(
            expect.objectContaining({
                mode: 'form',
                message: expect.stringContaining('Delete'),
                requestedSchema: expect.objectContaining({
                    properties: { approve: expect.objectContaining({ type: 'boolean', default: false }) }
                })
            }),
            expect.objectContaining({ signal: controller.signal, timeout: 300000 })
        );
        const message = elicitInput.mock.calls[0][0].message;
        expect(message).toContain('delete-button');
        expect(message).toContain('preview');
        expect(message).toContain('sap.m.Button');
        expect(message).toContain('5 minutes');
        expect(message).toContain('http://localhost:8080/test/adaptation-editor.html');
        expect(message).not.toContain('secret=hidden');
        expect(message).not.toContain('user:password');
        expect(message).not.toContain('#private');
    });

    test('uses the control ID when the target has no label', async () => {
        await requestPageActionApproval(server, { ...action, label: undefined });
        expect(elicitInput.mock.calls[0][0].message).toContain('Allow one press on delete-button?');
    });
});
