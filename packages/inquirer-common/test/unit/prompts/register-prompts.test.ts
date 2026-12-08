import { jest } from '@jest/globals';

const mockRegisterAutocompletePlugin = jest.fn();
const mockRegisterListPrompt = jest.fn();

jest.unstable_mockModule('../../../src/prompts/autocomplete-prompt.js', () => ({
    registerAutocompletePlugin: mockRegisterAutocompletePlugin
}));
jest.unstable_mockModule('../../../src/prompts/list-prompt.js', () => ({
    registerListPrompt: mockRegisterListPrompt
}));

const { registerPrompts } = await import('../../../src/prompts/register-prompts.js');

describe('registerPrompts', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    const questions = [{ type: 'autocomplete', name: 'q' }] as never;
    const promptModule = { registerPrompt: jest.fn() } as never;

    it('registers both the autocomplete and list handlers by default', () => {
        registerPrompts(questions, promptModule);

        expect(mockRegisterAutocompletePlugin).toHaveBeenCalledTimes(1);
        expect(mockRegisterAutocompletePlugin).toHaveBeenCalledWith(questions, promptModule);
        expect(mockRegisterListPrompt).toHaveBeenCalledTimes(1);
        expect(mockRegisterListPrompt).toHaveBeenCalledWith(questions, promptModule);
    });

    it('skips autocomplete when the option is false but still registers list', () => {
        registerPrompts(questions, promptModule, { autocomplete: false });

        expect(mockRegisterAutocompletePlugin).not.toHaveBeenCalled();
        expect(mockRegisterListPrompt).toHaveBeenCalledTimes(1);
    });

    it('registers autocomplete when the option is explicitly true', () => {
        registerPrompts(questions, promptModule, { autocomplete: true });

        expect(mockRegisterAutocompletePlugin).toHaveBeenCalledTimes(1);
        expect(mockRegisterListPrompt).toHaveBeenCalledTimes(1);
    });

    it('skips list when the option is false but still registers autocomplete', () => {
        registerPrompts(questions, promptModule, { list: false });

        expect(mockRegisterListPrompt).not.toHaveBeenCalled();
        expect(mockRegisterAutocompletePlugin).toHaveBeenCalledTimes(1);
    });

    it('forwards an undefined prompt module to both handlers (YUI no-op path)', () => {
        registerPrompts(questions, undefined);

        expect(mockRegisterAutocompletePlugin).toHaveBeenCalledWith(questions, undefined);
        expect(mockRegisterListPrompt).toHaveBeenCalledWith(questions, undefined);
    });
});
