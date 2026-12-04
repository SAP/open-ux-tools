import isNil from 'lodash/isNil.js';

import type { ManifestNamespace } from '@sap-ux/project-access';
import type { InquirerAdapter, PromptDefaultValue, PromptModule } from '@sap-ux/inquirer-common';
import { registerListPrompt } from '@sap-ux/inquirer-common';

import { initI18n, addi18nResourceBundle } from './i18n.js';
import { promptNames } from './types.js';
import { getExistingFlpConfigInfoPrompt } from './prompts/questions/index.js';
import { getQuestions, getTileSettingsQuestions } from './prompts/index.js';
import type { FLPConfigAnswers, FLPConfigQuestion, FLPConfigPromptOptions, TileSettingsAnswers } from './types.js';
import { getAdpFlpConfigPromptOptions, getAdpFlpInboundsWriterConfig } from './utils.js';

/**
 * Retrieves the inquirer prompts for the FLP configuration.
 *
 * @param {ManifestNamespace.Inbound | undefined} inbounds - An object containing existing inbound keys to check for duplicates.
 * @param {FLPConfigPromptOptions | undefined} promptOptions - Options that control prompt behavior. See {@link FLPConfigPromptOptions} for details.
 * @returns {Promise<FLPConfigQuestion[]>} A promise that resolves to an array of FLP configuration questions.
 */
async function getPrompts(
    inbounds?: ManifestNamespace.Inbound,
    promptOptions?: FLPConfigPromptOptions
): Promise<FLPConfigQuestion[]> {
    await initI18n();

    return getQuestions(inbounds, promptOptions);
}

/**
 * Narrows a value to an inquirer prompt module when it exposes a `registerPrompt` method, as the
 * documented `{ prompt: inquirer.prompt }` adapter does.
 *
 * @param value - the candidate, typically an adapter's `prompt` function
 * @returns the value typed as a {@link PromptModule} when registrable, otherwise `undefined`
 */
function asPromptModule(value: unknown): PromptModule | undefined {
    return typeof value === 'function' && typeof (value as { registerPrompt?: unknown }).registerPrompt === 'function'
        ? (value as unknown as PromptModule)
        : undefined;
}

/**
 * Prompts the user for FLP configuration inputs.
 *
 * @param {InquirerAdapter} adapter - An instance of `InquirerAdapter` to handle prompting.
 * @param {ManifestNamespace.Inbound | undefined} inbounds - An object containing existing inbound keys to check for duplicates.
 * @param {FLPConfigPromptOptions | undefined} promptOptions - Options that control prompt behavior. See {@link FLPConfigPromptOptions} for details.
 * @returns {Promise<FLPConfigAnswers>} A promise that resolves to the user's answers for the FLP configuration.
 */
async function prompt(
    adapter: InquirerAdapter,
    inbounds?: ManifestNamespace.Inbound,
    promptOptions?: FLPConfigPromptOptions
): Promise<FLPConfigAnswers> {
    const flpPrompts = await getPrompts(inbounds, promptOptions);

    registerListPrompt(flpPrompts, adapter.promptModule ?? asPromptModule(adapter.prompt));
    const answers = await adapter.prompt<FLPConfigAnswers>(flpPrompts);

    // Apply default values to prompts in case they have not been executed
    if (promptOptions) {
        const defaultAnswers = applyPromptOptionDefaults(answers, promptOptions);
        Object.assign(answers, defaultAnswers);
    }

    return answers;
}

/**
 * Applies default values to unanswered prompts based on the provided options.
 * This function ensures that hidden or skipped prompts are assigned default values if specified in the options.
 *
 * @param {Partial<FLPConfigAnswers>} answers - The answers from previous prompting. Only unanswered prompts are considered.
 * @param {FLPConfigPromptOptions} promptOptions - Options for the prompts, which may include default values or functions.
 * @returns {Partial<FLPConfigAnswers>} A partial object containing the default values for unanswered prompts.
 */
function applyPromptOptionDefaults(
    answers: Partial<FLPConfigAnswers>,
    promptOptions: FLPConfigPromptOptions
): Partial<FLPConfigAnswers> {
    const defaultAnswers: Partial<FLPConfigAnswers> = {};
    Object.entries(promptOptions).forEach(([key, promptOpt]) => {
        const promptKey = key as keyof typeof promptNames;
        // Do we have an answer? If not, apply the default
        const defaultValueOrFunc = (promptOpt as PromptDefaultValue<string | boolean>).default;

        if (isNil(answers[promptKey]) && defaultValueOrFunc !== undefined) {
            const defaultValue = getDefaultValue(answers, defaultValueOrFunc);
            Object.assign(defaultAnswers, {
                [promptKey]: defaultValue
            });
        }
    });
    return defaultAnswers;
}

/**
 * Retrieves the default value for a prompt based on the provided default value or function.
 * If the default value is a function, it is executed with the current answers to determine the value.
 *
 * @param {Partial<FLPConfigAnswers>} answers - The current answers provided to default functions.
 * @param {PromptDefaultValue<string | boolean>['default'] | undefined} promptDefault - The default value or function to determine the default value.
 * @returns The default value for the prompt, or `undefined` if no default is provided.
 */
function getDefaultValue(
    answers: Partial<FLPConfigAnswers>,
    promptDefault?: PromptDefaultValue<string | boolean>['default']
): string | boolean | Promise<string | boolean> | undefined {
    if (typeof promptDefault === 'function') {
        return promptDefault(answers);
    }
    return promptDefault;
}

export {
    getPrompts,
    getExistingFlpConfigInfoPrompt,
    prompt,
    addi18nResourceBundle,
    promptNames,
    type InquirerAdapter,
    type PromptDefaultValue,
    type FLPConfigAnswers,
    type FLPConfigPromptOptions,
    type FLPConfigQuestion,
    type TileSettingsAnswers,
    getAdpFlpConfigPromptOptions,
    getAdpFlpInboundsWriterConfig,
    getTileSettingsQuestions
};

export { tileActions, tilePromptNames } from './types.js';
