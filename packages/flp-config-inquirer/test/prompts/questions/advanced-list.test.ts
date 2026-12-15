import { PassThrough } from 'node:stream';
import inquirer from 'inquirer';
import { registerListPrompt } from '@sap-ux/inquirer-common';
import type { YUIQuestionBase, Answers } from '@sap-ux/inquirer-common';
import { getInboundIdsPrompt } from '../../../src/prompts/questions/advanced.js';
import { initI18n } from '../../../src/i18n.js';

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
const DOWN = '\x1B[B';
const ENTER = '\r';

const inbounds = {
    'Inbound-A': { semanticObject: 'SO_A', action: 'actionA', additionalParameters: {} },
    'Inbound-B': { semanticObject: 'SO_B', action: 'actionB', additionalParameters: {} }
};

/**
 * Drives a single question through a real inquirer 13 prompt module over scripted streams, with the
 * `list` alias registered, and returns the resolved answers.
 * @param question - the question to run
 * @param keystrokes - the keystrokes to write once the prompt has rendered
 * @returns the resolved answers object
 */
async function runList(question: unknown, keystrokes: string[]): Promise<Record<string, unknown>> {
    const input = new PassThrough();
    const output = new PassThrough();
    const promptModule = inquirer.createPromptModule({ input, output });
    registerListPrompt([question] as unknown as YUIQuestionBase<Answers>[], promptModule as never);
    const answersPromise = promptModule([question] as never) as unknown as Promise<Record<string, unknown>>;
    await sleep(250);
    for (const key of keystrokes) {
        input.write(key);
        await sleep(150);
    }
    return answersPromise;
}

describe('getInboundIdsPrompt (real inquirer 13 engine)', () => {
    beforeAll(async () => {
        await initI18n();
    });

    it('renders the list as a selectable prompt (not coerced to input) and returns the selected inbound', async () => {
        const question = getInboundIdsPrompt(inbounds);
        // The question type stays `list` so the App Wizard (YUI) renderer keeps working.
        expect(question.type).toBe('list');

        const answers = await runList(question, [DOWN, ENTER]);
        // A selectable list returns the choice `value` object; a coerced text input would return a string.
        expect(typeof answers.inboundId).toBe('object');
        expect(answers.inboundId).toStrictEqual(inbounds['Inbound-B']);
    });

    it('selects the first inbound on ENTER', async () => {
        const answers = await runList(getInboundIdsPrompt(inbounds), [ENTER]);
        expect(answers.inboundId).toStrictEqual(inbounds['Inbound-A']);
    });

    it('coerces a list question to a text input without the alias (documents the bug the alias fixes)', async () => {
        const input = new PassThrough();
        const output = new PassThrough();
        const promptModule = inquirer.createPromptModule({ input, output });
        // A bare `list` question with no validate: raw inquirer 13 has no `list` prompt, so it falls back
        // to a free-text input and resolves to whatever is typed instead of a selected choice value.
        const bareListQuestion = {
            type: 'list',
            name: 'inboundId',
            message: 'Select inbound',
            choices: [{ name: 'Inbound-A', value: inbounds['Inbound-A'] }]
        };
        const answersPromise = promptModule([bareListQuestion] as never) as unknown as Promise<Record<string, unknown>>;
        await sleep(250);
        input.write('hello');
        await sleep(150);
        input.write(ENTER);
        const answers = await answersPromise;
        expect(answers.inboundId).toBe('hello');
    });
});
