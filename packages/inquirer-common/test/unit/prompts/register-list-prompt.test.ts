import { jest } from '@jest/globals';
import { registerListPrompt } from '../../../src/prompts/register-list-prompt.js';

describe('registerListPrompt', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    const listQuestion = (): { type: string; name: string } => ({ type: 'list', name: 'inboundId' });

    const select = (): void => undefined;

    it("aliases the module's own `select` prompt to `list` when a list question is present", () => {
        const registerPrompt = jest.fn();
        const promptModule = { registerPrompt, prompts: { select } } as never;

        registerListPrompt([listQuestion()], promptModule);

        expect(registerPrompt).toHaveBeenCalledTimes(1);
        expect(registerPrompt).toHaveBeenCalledWith('list', select);
    });

    it('does not register when no prompt module is supplied', () => {
        expect(() => registerListPrompt([listQuestion()], undefined)).not.toThrow();
    });

    it('does not register when the prompt module has no `registerPrompt` method', () => {
        expect(() => registerListPrompt([listQuestion()], { prompts: { select } } as never)).not.toThrow();
    });

    it('does not register when the module exposes no `select` prompt to alias', () => {
        const registerPrompt = jest.fn();

        registerListPrompt([listQuestion()], { registerPrompt } as never);

        expect(registerPrompt).not.toHaveBeenCalled();
    });

    it('does not register when no question uses the list type', () => {
        const registerPrompt = jest.fn();
        const promptModule = { registerPrompt, prompts: { select } } as never;

        registerListPrompt([{ type: 'input', name: 'manual' }], promptModule);

        expect(registerPrompt).not.toHaveBeenCalled();
    });
});
