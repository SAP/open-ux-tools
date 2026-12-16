import { jest } from '@jest/globals';
import type { YUIQuestionBase } from '../../../src/types.js';

const mockInjectedSearch = jest.fn(async () => 'INJECTED');
jest.unstable_mockModule('@inquirer/search', () => ({ default: mockInjectedSearch }));

const { registerAutocompletePlugin } = await import('../../../src/prompts/autocomplete-prompt.js');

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
        // inquirer instantiates the registered prompt with `new`, so it must be a constructor exposing `run`
        const Registered = promptModule.registerPrompt.mock.calls[0][1] as new (...args: unknown[]) => {
            run: () => Promise<unknown>;
        };
        const instance = new Registered(autocompleteQuestion(), undefined, {});
        expect(typeof instance.run).toBe('function');
    });

    it('registers the injected @inquirer/search fallback when the module has no native search prompt', () => {
        const registerPrompt = jest.fn();
        // An inquirer 8 module (e.g. under yeoman-generator 5) exposes no `search` prompt; the injected
        // `@inquirer/search` fallback is registered instead so autocomplete still renders.
        registerAutocompletePlugin([autocompleteQuestion()], {
            registerPrompt,
            prompts: { select: jest.fn() }
        } as never);

        expect(registerPrompt).toHaveBeenCalledTimes(1);
        expect(registerPrompt).toHaveBeenCalledWith('autocomplete', expect.any(Function));
        // inquirer instantiates the registered prompt with `new`, so it must be a constructor exposing `run`
        const Registered = registerPrompt.mock.calls[0][1] as new (...args: unknown[]) => {
            run: () => Promise<unknown>;
        };
        const instance = new Registered(autocompleteQuestion(), undefined, {});
        expect(typeof instance.run).toBe('function');
    });

    it('does not register when no prompt module is supplied', () => {
        const search = jest.fn();
        registerAutocompletePlugin([autocompleteQuestion()], undefined);
        expect(search).not.toHaveBeenCalled();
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

    type SearchConfig = {
        message: string;
        default?: string;
        source: (term?: string) => Promise<unknown[]>;
        validate?: (value: string) => boolean | string | Promise<boolean | string>;
    };

    /**
     * Instantiates the registered search handler class and runs it, returning the config the module's
     * `search` function was called with. inquirer constructs the prompt as `new Prompt(question, rl,
     * answers)`; `rl` is passed through as `undefined` since the simplified prompt ignores it.
     */
    const runRegistered = async (
        search: jest.Mock,
        question: YUIQuestionBase,
        answers: Record<string, unknown>
    ): Promise<{ config: SearchConfig; result: unknown }> => {
        const promptModule = moduleWithSearch(search);
        registerAutocompletePlugin([question], promptModule);
        const Registered = promptModule.registerPrompt.mock.calls[0][1] as new (
            q: unknown,
            rl: unknown,
            a?: Record<string, unknown>
        ) => { run: () => Promise<unknown> };
        const result = await new Registered(question, undefined, answers).run();
        const call = search.mock.calls[0] as [SearchConfig];
        return { config: call[0], result };
    };

    it('adapts message/default and bridges the question source and validate into the search config', async () => {
        const search = jest.fn(async () => 'PKG_A');
        const source = jest.fn(async () => ['PKG_A', 'PKG_B']);
        const validate = jest.fn(async () => true);
        const question = autocompleteQuestion({ default: 'PKG_A', source, validate });
        const answers = { packageInputChoice: 'ListExistingPackages' };

        const { config, result } = await runRegistered(search, question, answers);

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

        const { config } = await runRegistered(search, question, { packageInputChoice: 'X' });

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

        const { config } = await runRegistered(search, question, {});
        const choices = (await config.source('s')) as Array<Record<string, unknown>>;

        expect(choices).toHaveLength(3);
        expect(choices[0]).toStrictEqual({ value: 'svc-a', name: 'Service A' });
        expect(choices[1]).toMatchObject({ type: 'separator', separator: '---' });
        expect(choices[2]).toStrictEqual({ value: 'svc-b', name: 'svc-b' });
    });

    it('carries short and disabled through and mirrors inquirer 8 name/value fallbacks', async () => {
        const search = jest.fn(async () => '');
        const question = autocompleteQuestion({
            source: jest.fn(async () => [
                { name: 'Locked', value: 'locked', disabled: 'not available', short: 'L' },
                { name: 'Off', value: 'off', disabled: true },
                { name: 'name-only' },
                { name: '', value: 'blank-name' }
            ])
        });

        const { config } = await runRegistered(search, question, {});
        const choices = (await config.source('')) as Array<Record<string, unknown>>;

        expect(choices).toStrictEqual([
            { value: 'locked', name: 'Locked', short: 'L', disabled: 'not available' },
            { value: 'off', name: 'Off', disabled: true },
            { value: 'name-only', name: 'name-only' },
            { value: 'blank-name', name: 'blank-name' }
        ]);
    });

    it('labels an object value lacking value/type via JSON rather than [object Object]', async () => {
        const search = jest.fn(async () => '');
        const item = { id: 42 };
        const question = autocompleteQuestion({ source: jest.fn(async () => [item]) });

        const { config } = await runRegistered(search, question, {});
        const choices = (await config.source('')) as Array<Record<string, unknown>>;

        expect(choices).toStrictEqual([{ value: item, name: '{"id":42}' }]);
    });
});

describe('registerAutocompletePlugin - injected @inquirer/search fallback path', () => {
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

    /** An inquirer 8 module (yeoman-generator 5): no native `search`, so the injected fallback is used. */
    const moduleWithoutSearch = () => ({
        registerPrompt: jest.fn(),
        prompts: { select: jest.fn() }
    });

    type InjectedConfig = {
        message: string;
        default?: string;
        source: (input?: string) => Promise<unknown[]>;
        validate?: (value: string) => boolean | string | Promise<boolean | string>;
    };

    /** A fake host readline whose muted output sink and paused stdin let the base teardown be observed. */
    const hostReadline = () => {
        const output = { muted: false, mute: jest.fn(), unmute: jest.fn(), _dest: {} } as Record<string, unknown>;
        return {
            input: { resume: jest.fn() },
            output,
            pause: jest.fn(),
            resume: jest.fn()
        };
    };

    const runFallback = async (
        question: YUIQuestionBase,
        answers: Record<string, unknown>
    ): Promise<{ config: InjectedConfig; context: unknown; result: unknown }> => {
        const promptModule = moduleWithoutSearch();
        registerAutocompletePlugin([question], promptModule as never);
        const Registered = promptModule.registerPrompt.mock.calls[0][1] as new (
            q: unknown,
            rl: unknown,
            a?: Record<string, unknown>
        ) => { run: () => Promise<unknown> };
        const result = await new Registered(question, hostReadline(), answers).run();
        const call = mockInjectedSearch.mock.calls[0] as unknown as [InjectedConfig, unknown];
        return { config: call[0], context: call[1], result };
    };

    it('registers a constructor whose run() drives the injected @inquirer/search', async () => {
        const result = await runFallback(autocompleteQuestion(), {});
        expect(mockInjectedSearch).toHaveBeenCalledTimes(1);
        expect(result.result).toBe('INJECTED');
    });

    it('adapts message/default, bridges source via normalizeChoice, and binds validate to the answers', async () => {
        const source = jest.fn(async () => ['PKG_A', 'PKG_B']);
        const validate = jest.fn(async () => true);
        const question = autocompleteQuestion({ default: 'PKG_A', source, validate });
        const answers = { packageInputChoice: 'ListExistingPackages' };

        const { config } = await runFallback(question, answers);

        expect(config.message).toBe('Package');
        expect(config.default).toBe('PKG_A');

        // The injected search calls `source(input)`; the handler adapts it to `source(answers, input)`.
        const choices = await config.source('PK');
        expect(choices).toStrictEqual([
            { value: 'PKG_A', name: 'PKG_A' },
            { value: 'PKG_B', name: 'PKG_B' }
        ]);
        expect(source).toHaveBeenCalledWith(answers, 'PK');

        await config.validate?.('PKG_A');
        expect(validate).toHaveBeenCalledWith('PKG_A', answers);
    });

    it('resolves a function message, tolerates an empty source, and omits validate when absent', async () => {
        const question = autocompleteQuestion({
            message: (a: Record<string, unknown>) => `Package for ${a.packageInputChoice as string}`,
            source: jest.fn(async () => undefined),
            validate: undefined
        });

        const { config } = await runFallback(question, { packageInputChoice: 'X' });

        expect(config.message).toBe('Package for X');
        expect(await config.source(undefined)).toStrictEqual([]);
        expect(config.validate).toBeUndefined();
    });

    it('forwards the host output sink as the prompt context so it renders through the host terminal', async () => {
        const { context } = await runFallback(autocompleteQuestion(), {});
        // The base builds the context from the host readline: input stream + the output sink (`_dest`).
        expect(context).toMatchObject({ input: expect.any(Object), output: expect.any(Object) });
    });

    it('runs the shared teardown: resumes a paused stdin and restores the host output after resolve', async () => {
        const stdin = process.stdin as unknown as {
            isTTY?: boolean;
            isRaw?: boolean;
            setRawMode?: (v: boolean) => void;
            isPaused: () => boolean;
            resume: () => void;
        };
        const originalIsPaused = stdin.isPaused;
        const originalResume = stdin.resume;
        const resume = jest.fn();
        stdin.isPaused = () => true;
        stdin.resume = resume as never;
        try {
            const promptModule = moduleWithoutSearch();
            registerAutocompletePlugin([autocompleteQuestion()], promptModule as never);
            const Registered = promptModule.registerPrompt.mock.calls[0][1] as new (
                q: unknown,
                rl: unknown,
                a?: Record<string, unknown>
            ) => { run: () => Promise<unknown> };
            const rl = hostReadline();
            await new Registered(autocompleteQuestion(), rl, {}).run();

            const output = rl.output as unknown as { mute: jest.Mock; unmute: jest.Mock };
            expect(output.mute).toHaveBeenCalled();
            // Muted state was `false` at capture, so teardown unmutes (hands a live output back to the host).
            expect(output.unmute).toHaveBeenCalled();
            expect(resume).toHaveBeenCalled();
        } finally {
            stdin.isPaused = originalIsPaused;
            stdin.resume = originalResume;
        }
    });
});
