import { jest } from '@jest/globals';
import type { YUIQuestionBase } from '../../../src/types.js';

const mockAutocomplete = jest.fn<(config: unknown) => Promise<string>>();

jest.unstable_mockModule('inquirer-autocomplete-standalone', () => ({
    default: mockAutocomplete,
    Separator: class {
        public type = 'separator';
        constructor(public line?: string) {}
    }
}));

const { registerAutocompletePlugin } = await import('../../../src/prompts/register-autocomplete-prompt.js');

type AutocompleteConfig = {
    message: string;
    default?: string;
    source: (input?: string) => Promise<{ value: string; name?: string }[]>;
    validate?: (value: string) => boolean | string | Promise<boolean | string>;
};

describe('registerAutocompletePlugin', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    const autocompleteQuestion = (): YUIQuestionBase =>
        ({
            type: 'autocomplete',
            name: 'packageAutocomplete',
            message: 'Package',
            source: jest.fn(async () => ['PKG_A', 'PKG_B']),
            validate: jest.fn(async () => true)
        }) as unknown as YUIQuestionBase;

    it('registers the autocomplete prompt class when a prompt module and an autocomplete question are present', () => {
        const registerPrompt = jest.fn();

        registerAutocompletePlugin([autocompleteQuestion()], { registerPrompt });

        expect(registerPrompt).toHaveBeenCalledTimes(1);
        expect(registerPrompt).toHaveBeenCalledWith('autocomplete', expect.any(Function));
        // inquirer 8 instantiates the registered prompt with `new`, so it must be a constructor
        const Registered = registerPrompt.mock.calls[0][1] as new (...args: unknown[]) => {
            run: () => Promise<unknown>;
        };
        const instance = new Registered(autocompleteQuestion(), undefined, {});
        expect(typeof instance.run).toBe('function');
    });

    it('does not register when no prompt module is supplied', () => {
        registerAutocompletePlugin([autocompleteQuestion()], undefined);
        // No throw and nothing to assert beyond the absence of a prompt module
        expect(mockAutocomplete).not.toHaveBeenCalled();
    });

    it('does not register when no question uses the autocomplete type', () => {
        const registerPrompt = jest.fn();

        registerAutocompletePlugin(
            [{ type: 'input', name: 'packageManual', message: 'Package' } as unknown as YUIQuestionBase],
            { registerPrompt }
        );

        expect(registerPrompt).not.toHaveBeenCalled();
    });

    it('bridges the question source and validate into the standalone autocomplete call', async () => {
        let Registered:
            (new (q: unknown, rl: unknown, a?: Record<string, unknown>) => { run: () => Promise<string> }) | undefined;
        const registerPrompt = jest.fn((_name: string, prompt: unknown) => {
            Registered = prompt as typeof Registered;
        });
        mockAutocomplete.mockResolvedValueOnce('PKG_A');

        const source = jest.fn(async () => ['PKG_A', 'PKG_B']);
        const validate = jest.fn(async () => true);
        const question = {
            type: 'autocomplete',
            name: 'packageAutocomplete',
            message: 'Package',
            source,
            validate
        } as unknown as YUIQuestionBase;

        registerAutocompletePlugin([question], { registerPrompt });
        expect(Registered).toBeDefined();

        const answers = { packageInputChoice: 'ListExistingPackages' };
        const result = await new Registered!(question, undefined, answers).run();

        expect(result).toBe('PKG_A');
        expect(mockAutocomplete).toHaveBeenCalledTimes(1);

        const config = mockAutocomplete.mock.calls[0][0] as AutocompleteConfig;
        expect(config.message).toBe('Package');

        const choices = await config.source('PK');
        expect(choices).toStrictEqual([
            { value: 'PKG_A', name: 'PKG_A' },
            { value: 'PKG_B', name: 'PKG_B' }
        ]);
        expect(source).toHaveBeenCalledWith(answers, 'PK');

        await config.validate?.('PKG_A');
        expect(validate).toHaveBeenCalledWith('PKG_A', answers);
    });

    it('resolves a function message and tolerates an empty source result', async () => {
        let Registered:
            (new (q: unknown, rl: unknown, a?: Record<string, unknown>) => { run: () => Promise<string> }) | undefined;
        const registerPrompt = jest.fn((_name: string, prompt: unknown) => {
            Registered = prompt as typeof Registered;
        });
        mockAutocomplete.mockResolvedValueOnce('');

        const question = {
            type: 'autocomplete',
            name: 'packageAutocomplete',
            message: (answers: Record<string, unknown>) => `Package for ${answers.packageInputChoice as string}`,
            source: jest.fn(async () => undefined)
        } as unknown as YUIQuestionBase;

        registerAutocompletePlugin([question], { registerPrompt });
        await new Registered!(question, undefined, { packageInputChoice: 'X' }).run();

        const config = mockAutocomplete.mock.calls[0][0] as AutocompleteConfig;
        expect(config.message).toBe('Package for X');
        expect(await config.source(undefined)).toStrictEqual([]);
        expect(config.validate).toBeUndefined();
    });

    it('normalizes choice objects and passes separators through', async () => {
        let Registered:
            (new (q: unknown, rl: unknown, a?: Record<string, unknown>) => { run: () => Promise<string> }) | undefined;
        const registerPrompt = jest.fn((_name: string, prompt: unknown) => {
            Registered = prompt as typeof Registered;
        });
        mockAutocomplete.mockResolvedValueOnce('svc-a');

        const question = {
            type: 'autocomplete',
            name: 'serviceAutocomplete',
            message: 'Service',
            source: jest.fn(async () => [
                { name: 'Service A', value: 'svc-a' },
                { type: 'separator', line: '---' },
                { value: 'svc-b' }
            ])
        } as unknown as YUIQuestionBase;

        registerAutocompletePlugin([question], { registerPrompt });
        await new Registered!(question, undefined, {}).run();

        const config = mockAutocomplete.mock.calls[0][0] as { source: (input?: string) => Promise<unknown[]> };
        const choices = (await config.source('s')) as Array<Record<string, unknown>>;
        expect(choices).toHaveLength(3);
        expect(choices[0]).toStrictEqual({ value: 'svc-a', name: 'Service A' });
        expect(choices[1]).toMatchObject({ type: 'separator', line: '---' });
        expect(choices[2]).toStrictEqual({ value: 'svc-b', name: 'svc-b' });
    });

    it('labels an object value lacking value/type via JSON rather than [object Object]', async () => {
        let Registered:
            (new (q: unknown, rl: unknown, a?: Record<string, unknown>) => { run: () => Promise<string> }) | undefined;
        const registerPrompt = jest.fn((_name: string, prompt: unknown) => {
            Registered = prompt as typeof Registered;
        });
        mockAutocomplete.mockResolvedValueOnce('');

        const item = { id: 42 };
        const question = {
            type: 'autocomplete',
            name: 'objectAutocomplete',
            message: 'Pick',
            source: jest.fn(async () => [item])
        } as unknown as YUIQuestionBase;

        registerAutocompletePlugin([question], { registerPrompt });
        await new Registered!(question, undefined, {}).run();

        const config = mockAutocomplete.mock.calls[0][0] as { source: (input?: string) => Promise<unknown[]> };
        const choices = (await config.source('')) as Array<Record<string, unknown>>;
        expect(choices).toStrictEqual([{ value: item, name: '{"id":42}' }]);
    });

    it('resumes a paused process.stdin after the standalone resolves so the next prompt receives input', async () => {
        let Registered:
            (new (q: unknown, rl: unknown, a?: Record<string, unknown>) => { run: () => Promise<string> }) | undefined;
        const registerPrompt = jest.fn((_name: string, prompt: unknown) => {
            Registered = prompt as typeof Registered;
        });
        // `inquirer-autocomplete-standalone` leaves process.stdin paused when it resolves; the handler must
        // resume it so a prompt following the autocomplete in the same `prompt([...])` call is not starved.
        mockAutocomplete.mockImplementationOnce(async () => {
            process.stdin.pause();
            return 'PKG_A';
        });
        const resumeSpy = jest.spyOn(process.stdin, 'resume');

        const question = {
            type: 'autocomplete',
            name: 'packageAutocomplete',
            message: 'Package',
            source: jest.fn(async () => ['PKG_A'])
        } as unknown as YUIQuestionBase;

        registerAutocompletePlugin([question], { registerPrompt });
        try {
            await new Registered!(question, undefined, {}).run();

            expect(resumeSpy).toHaveBeenCalled();
            expect(process.stdin.isPaused()).toBe(false);
        } finally {
            resumeSpy.mockRestore();
        }
    });
});
