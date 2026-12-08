import { jest } from '@jest/globals';
import type { YUIQuestionBase } from '../../../src/types.js';

const mockAutocomplete = jest.fn<(config: unknown, context?: unknown) => Promise<string>>();

jest.unstable_mockModule('inquirer-autocomplete-standalone', () => ({
    default: mockAutocomplete,
    Separator: class {
        public type = 'separator';
        constructor(public line?: string) {}
    }
}));

const { registerAutocompletePlugin } = await import('../../../src/prompts/autocomplete-prompt.js');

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

    it('forwards the host readline input/output streams to the standalone as the prompt context', async () => {
        let Registered:
            (new (q: unknown, rl: unknown, a?: Record<string, unknown>) => { run: () => Promise<string> }) | undefined;
        const registerPrompt = jest.fn((_name: string, prompt: unknown) => {
            Registered = prompt as typeof Registered;
        });
        mockAutocomplete.mockResolvedValueOnce('PKG_A');

        const input = { read: () => null } as unknown as NodeJS.ReadableStream;
        const output = { write: () => true } as unknown as NodeJS.WritableStream;
        const question = {
            type: 'autocomplete',
            name: 'packageAutocomplete',
            message: 'Package',
            source: jest.fn(async () => ['PKG_A'])
        } as unknown as YUIQuestionBase;

        registerAutocompletePlugin([question], { registerPrompt });
        await new Registered!(question, { input, output }, {}).run();

        // The standalone's default export is `@inquirer/core`'s `(config, context) => ...`; forwarding the
        // host streams as that second argument keeps the standalone rendering through the host's terminal.
        expect(mockAutocomplete.mock.calls[0][1]).toStrictEqual({ input, output });
    });

    it('forwards the host output mute-stream underlying sink (_dest), not the mute-stream itself', async () => {
        let Registered:
            (new (q: unknown, rl: unknown, a?: Record<string, unknown>) => { run: () => Promise<string> }) | undefined;
        const registerPrompt = jest.fn((_name: string, prompt: unknown) => {
            Registered = prompt as typeof Registered;
        });
        mockAutocomplete.mockResolvedValueOnce('PKG_A');

        const input = { read: () => null } as unknown as NodeJS.ReadableStream;
        const sink = { write: () => true } as unknown as NodeJS.WritableStream;
        // The host output is a mute-stream; the standalone must render to its `_dest` sink so that muting
        // the mute-stream during the run suppresses only the host readline's stray echo, not the prompt.
        const output = { write: () => true, mute: () => {}, unmute: () => {}, muted: false, _dest: sink };
        const question = {
            type: 'autocomplete',
            name: 'packageAutocomplete',
            message: 'Package',
            source: jest.fn(async () => ['PKG_A'])
        } as unknown as YUIQuestionBase;

        registerAutocompletePlugin([question], { registerPrompt });
        await new Registered!(question, { input, output }, {}).run();

        expect(mockAutocomplete.mock.calls[0][1]).toStrictEqual({ input, output: sink });
    });

    it('mutes the host output while the standalone runs and restores its prior mute state afterwards', async () => {
        let Registered:
            (new (q: unknown, rl: unknown, a?: Record<string, unknown>) => { run: () => Promise<string> }) | undefined;
        const registerPrompt = jest.fn((_name: string, prompt: unknown) => {
            Registered = prompt as typeof Registered;
        });

        const muteOrder: string[] = [];
        const output = {
            write: () => true,
            muted: false,
            mute: jest.fn(() => muteOrder.push('mute')),
            unmute: jest.fn(() => muteOrder.push('unmute')),
            _dest: { write: () => true } as unknown as NodeJS.WritableStream
        };
        // The host readline echoes the committed Enter through its output mute-stream; muting it for the
        // duration swallows that stray row at its source so the standalone's teardown cursor math lines up.
        mockAutocomplete.mockImplementationOnce(async () => {
            muteOrder.push('run');
            return 'PKG_A';
        });

        const question = {
            type: 'autocomplete',
            name: 'packageAutocomplete',
            message: 'Package',
            source: jest.fn(async () => ['PKG_A'])
        } as unknown as YUIQuestionBase;

        registerAutocompletePlugin([question], { registerPrompt });
        await new Registered!(question, { input: { read: () => null }, output }, {}).run();

        // muted before the run, unmuted (restored to the prior `false`) after it
        expect(muteOrder).toStrictEqual(['mute', 'run', 'unmute']);
    });

    it('unmutes the host output on teardown even when its prior `muted` state is not a boolean', async () => {
        let Registered:
            (new (q: unknown, rl: unknown, a?: Record<string, unknown>) => { run: () => Promise<string> }) | undefined;
        const registerPrompt = jest.fn((_name: string, prompt: unknown) => {
            Registered = prompt as typeof Registered;
        });

        const muteOrder: string[] = [];
        // A mute-stream variant that exposes `mute`/`unmute` but no readable boolean `muted`; the teardown
        // must still undo the mute it applied rather than leaving the host output silenced for the rest of the run.
        const output = {
            write: () => true,
            muted: undefined,
            mute: jest.fn(() => muteOrder.push('mute')),
            unmute: jest.fn(() => muteOrder.push('unmute')),
            _dest: { write: () => true } as unknown as NodeJS.WritableStream
        };
        mockAutocomplete.mockImplementationOnce(async () => {
            muteOrder.push('run');
            return 'PKG_A';
        });

        const question = {
            type: 'autocomplete',
            name: 'packageAutocomplete',
            message: 'Package',
            source: jest.fn(async () => ['PKG_A'])
        } as unknown as YUIQuestionBase;

        registerAutocompletePlugin([question], { registerPrompt });
        await new Registered!(question, { input: { read: () => null }, output }, {}).run();

        expect(muteOrder).toStrictEqual(['mute', 'run', 'unmute']);
        expect(output.unmute).toHaveBeenCalledTimes(1);
    });

    it('restores the prior stdin raw-mode flag after the standalone closes its own readline', async () => {
        let Registered:
            (new (q: unknown, rl: unknown, a?: Record<string, unknown>) => { run: () => Promise<string> }) | undefined;
        const registerPrompt = jest.fn((_name: string, prompt: unknown) => {
            Registered = prompt as typeof Registered;
        });

        const stdin = process.stdin as NodeJS.ReadStream & { isRaw?: boolean };
        const originalIsTTY = stdin.isTTY;
        const originalIsRaw = stdin.isRaw;
        const originalSetRawMode = stdin.setRawMode;
        Object.defineProperty(stdin, 'isTTY', { value: true, configurable: true });
        stdin.isRaw = true;
        const setRawMode = jest.fn((mode: boolean) => {
            stdin.isRaw = mode;
            return stdin;
        });
        stdin.setRawMode = setRawMode as unknown as typeof stdin.setRawMode;
        // The standalone's own readline close sets stdin.isRaw to false; emulate that side effect.
        mockAutocomplete.mockImplementationOnce(async () => {
            stdin.isRaw = false;
            return 'PKG_A';
        });

        const question = {
            type: 'autocomplete',
            name: 'packageAutocomplete',
            message: 'Package',
            source: jest.fn(async () => ['PKG_A'])
        } as unknown as YUIQuestionBase;

        registerAutocompletePlugin([question], { registerPrompt });
        try {
            await new Registered!(question, undefined, {}).run();
            expect(setRawMode).toHaveBeenCalledWith(true);
            expect(stdin.isRaw).toBe(true);
        } finally {
            if (originalSetRawMode) {
                stdin.setRawMode = originalSetRawMode;
            }
            stdin.isRaw = originalIsRaw;
            Object.defineProperty(stdin, 'isTTY', { value: originalIsTTY, configurable: true });
        }
    });

    it('passes no context when the host supplies no readline streams', async () => {
        let Registered:
            (new (q: unknown, rl: unknown, a?: Record<string, unknown>) => { run: () => Promise<string> }) | undefined;
        const registerPrompt = jest.fn((_name: string, prompt: unknown) => {
            Registered = prompt as typeof Registered;
        });
        mockAutocomplete.mockResolvedValueOnce('PKG_A');

        const question = {
            type: 'autocomplete',
            name: 'packageAutocomplete',
            message: 'Package',
            source: jest.fn(async () => ['PKG_A'])
        } as unknown as YUIQuestionBase;

        registerAutocompletePlugin([question], { registerPrompt });
        await new Registered!(question, undefined, {}).run();

        expect(mockAutocomplete.mock.calls[0][1]).toBeUndefined();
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

describe('registerAutocompletePlugin - native search path', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    const autocompleteQuestion = (overrides: Record<string, unknown> = {}): YUIQuestionBase =>
        ({
            type: 'autocomplete',
            name: 'packageAutocomplete',
            message: 'Package',
            source: jest.fn(async () => ['PKG_A', 'PKG_B']),
            ...overrides
        }) as unknown as YUIQuestionBase;

    /** A prompt module exposing inquirer 13's built-in `search` (an inquirer-13-class module). */
    const moduleWithSearch = (search: jest.Mock) => ({
        registerPrompt: jest.fn(),
        prompts: { search, select: jest.fn() }
    });

    it('registers the native search handler when the module exposes a search prompt', () => {
        const search = jest.fn();
        const promptModule = moduleWithSearch(search);

        registerAutocompletePlugin([autocompleteQuestion()], promptModule);

        expect(promptModule.registerPrompt).toHaveBeenCalledTimes(1);
        expect(promptModule.registerPrompt).toHaveBeenCalledWith('autocomplete', expect.any(Function));
        // The standalone is never called on the search path
        expect(mockAutocomplete).not.toHaveBeenCalled();
    });

    it('falls back to the standalone class when the module has no search prompt', async () => {
        const registerPrompt = jest.fn();
        mockAutocomplete.mockResolvedValueOnce('PKG_A');
        // An inquirer 8 module (e.g. under yeoman-generator 5) exposes no `search` prompt
        registerAutocompletePlugin([autocompleteQuestion()], {
            registerPrompt,
            prompts: { select: jest.fn() }
        } as never);

        expect(registerPrompt).toHaveBeenCalledWith('autocomplete', expect.any(Function));
        const Registered = registerPrompt.mock.calls[0][1] as new (
            q: unknown,
            rl: unknown,
            a?: Record<string, unknown>
        ) => { run: () => Promise<unknown> };
        // The fallback is the standalone-backed class: running it drives the standalone, not `search`
        await new Registered(autocompleteQuestion(), undefined, {}).run();
        expect(mockAutocomplete).toHaveBeenCalledTimes(1);
    });

    it('does not register when no prompt module is supplied even if search would be available', () => {
        const search = jest.fn();
        registerAutocompletePlugin([autocompleteQuestion()], undefined);
        expect(search).not.toHaveBeenCalled();
        expect(mockAutocomplete).not.toHaveBeenCalled();
    });

    it('does not register when no question uses the autocomplete type', () => {
        const search = jest.fn();
        const promptModule = moduleWithSearch(search);
        registerAutocompletePlugin(
            [{ type: 'input', name: 'manual', message: 'Package' } as unknown as YUIQuestionBase],
            promptModule
        );
        expect(promptModule.registerPrompt).not.toHaveBeenCalled();
    });

    /**
     * Instantiates the registered search handler class and runs it, returning the config and context the
     * module's `search` function was called with.
     */
    const runRegistered = async (
        search: jest.Mock,
        question: YUIQuestionBase,
        rl: unknown,
        answers: Record<string, unknown>
    ): Promise<{ config: SearchConfig; context: unknown; result: unknown }> => {
        const promptModule = moduleWithSearch(search);
        registerAutocompletePlugin([question], promptModule);
        const Registered = promptModule.registerPrompt.mock.calls[0][1] as new (
            q: unknown,
            rl: unknown,
            a?: Record<string, unknown>
        ) => { run: () => Promise<unknown> };
        const result = await new Registered(question, rl, answers).run();
        const call = search.mock.calls[0] as [SearchConfig, unknown];
        return { config: call[0], context: call[1], result };
    };

    type SearchConfig = {
        message: string;
        default?: string;
        source: (term?: string) => Promise<unknown[]>;
        validate?: (value: string) => boolean | string | Promise<boolean | string>;
    };

    it('adapts message/default and bridges the question source and validate into the search config', async () => {
        const search = jest.fn(async () => 'PKG_A');
        const source = jest.fn(async () => ['PKG_A', 'PKG_B']);
        const validate = jest.fn(async () => true);
        const question = autocompleteQuestion({ default: 'PKG_A', source, validate });
        const answers = { packageInputChoice: 'ListExistingPackages' };

        const { config, result } = await runRegistered(search, question, undefined, answers);

        expect(result).toBe('PKG_A');
        expect(config.message).toBe('Package');
        expect(config.default).toBe('PKG_A');

        // `search` calls `source(term, { signal })`; the handler adapts it to `source(answers, term)`
        const choices = await config.source('PK');
        expect(choices).toStrictEqual([
            { value: 'PKG_A', name: 'PKG_A' },
            { value: 'PKG_B', name: 'PKG_B' }
        ]);
        expect(source).toHaveBeenCalledWith(answers, 'PK');

        await config.validate?.('PKG_A');
        expect(validate).toHaveBeenCalledWith('PKG_A', answers);
    });

    it('resolves a function message and tolerates an empty source result; omits validate when absent', async () => {
        const search = jest.fn(async () => '');
        const question = autocompleteQuestion({
            message: (a: Record<string, unknown>) => `Package for ${a.packageInputChoice as string}`,
            source: jest.fn(async () => undefined),
            validate: undefined
        });

        const { config } = await runRegistered(search, question, undefined, { packageInputChoice: 'X' });

        expect(config.message).toBe('Package for X');
        expect(await config.source(undefined)).toStrictEqual([]);
        expect(config.validate).toBeUndefined();
    });

    it('normalizes choice objects and passes separators through', async () => {
        const search = jest.fn(async () => 'svc-a');
        const question = autocompleteQuestion({
            source: jest.fn(async () => [
                { name: 'Service A', value: 'svc-a' },
                { type: 'separator', line: '---' },
                { value: 'svc-b' }
            ])
        });

        const { config } = await runRegistered(search, question, undefined, {});
        const choices = (await config.source('s')) as Array<Record<string, unknown>>;

        expect(choices).toHaveLength(3);
        expect(choices[0]).toStrictEqual({ value: 'svc-a', name: 'Service A' });
        expect(choices[1]).toMatchObject({ type: 'separator', line: '---' });
        expect(choices[2]).toStrictEqual({ value: 'svc-b', name: 'svc-b' });
    });

    it('forwards the host output mute-stream underlying sink (_dest), not the mute-stream itself', async () => {
        const search = jest.fn(async () => 'PKG_A');
        const input = { read: () => null } as unknown as NodeJS.ReadableStream;
        const sink = { write: () => true } as unknown as NodeJS.WritableStream;
        // The host output is a mute-stream; the search prompt renders to its `_dest` sink so that muting
        // the mute-stream during the run suppresses only the host readline's stray echo, not the prompt.
        const output = { write: () => true, mute: () => {}, unmute: () => {}, muted: false, _dest: sink };

        const { context } = await runRegistered(search, autocompleteQuestion(), { input, output }, {});

        expect(context).toStrictEqual({ input, output: sink });
    });

    it('passes no context when the host supplies no readline streams', async () => {
        const search = jest.fn(async () => 'PKG_A');
        const { context } = await runRegistered(search, autocompleteQuestion(), undefined, {});
        expect(context).toBeUndefined();
    });

    it('mutes the host output while search runs and restores its prior mute state afterwards', async () => {
        const search = jest.fn();
        const muteOrder: string[] = [];
        const output = {
            write: () => true,
            muted: false,
            mute: jest.fn(() => muteOrder.push('mute')),
            unmute: jest.fn(() => muteOrder.push('unmute')),
            _dest: { write: () => true } as unknown as NodeJS.WritableStream
        };
        // The host readline echoes the committed Enter through its output mute-stream; muting it for the
        // duration swallows that stray row at its source so inquirer's teardown cursor math lines up.
        search.mockImplementationOnce(async () => {
            muteOrder.push('run');
            return 'PKG_A';
        });

        await runRegistered(search, autocompleteQuestion(), { input: { read: () => null }, output }, {});

        // muted before the run, unmuted (restored to the prior `false`) after it
        expect(muteOrder).toStrictEqual(['mute', 'run', 'unmute']);
    });

    it('restores the prior stdin raw-mode flag after search runs', async () => {
        const search = jest.fn();
        const output = {
            write: () => true,
            muted: false,
            mute: jest.fn(),
            unmute: jest.fn(),
            _dest: { write: () => true } as unknown as NodeJS.WritableStream
        };
        const stdin = process.stdin as NodeJS.ReadStream & { isRaw?: boolean };
        const originalIsTTY = stdin.isTTY;
        const originalIsRaw = stdin.isRaw;
        const originalSetRawMode = stdin.setRawMode;
        Object.defineProperty(stdin, 'isTTY', { value: true, configurable: true });
        stdin.isRaw = true;
        const setRawMode = jest.fn((mode: boolean) => {
            stdin.isRaw = mode;
            return stdin;
        });
        stdin.setRawMode = setRawMode as unknown as typeof stdin.setRawMode;
        // Emulate a raw-mode side effect during the run; teardown must restore the prior flag.
        search.mockImplementationOnce(async () => {
            stdin.isRaw = false;
            return 'PKG_A';
        });

        try {
            await runRegistered(search, autocompleteQuestion(), { input: { read: () => null }, output }, {});
            expect(setRawMode).toHaveBeenCalledWith(true);
            expect(stdin.isRaw).toBe(true);
        } finally {
            if (originalSetRawMode) {
                stdin.setRawMode = originalSetRawMode;
            }
            stdin.isRaw = originalIsRaw;
            Object.defineProperty(stdin, 'isTTY', { value: originalIsTTY, configurable: true });
        }
    });
});
