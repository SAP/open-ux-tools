import { type CdsUi5PluginInfo } from '@sap-ux/project-access';
import { registerAutocompletePlugin, registerListPrompt } from '@sap-ux/inquirer-common';
import type {
    Answers,
    InquirerAdapter,
    PromptDefaultValue,
    PromptModule,
    YUIQuestionBase
} from '@sap-ux/inquirer-common';
import { getDefaultUI5Theme, getUI5Versions, type UI5VersionFilterOptions } from '@sap-ux/ui5-info';
import isNil from 'lodash/isNil.js';
import { getQuestions } from './prompts/index.js';
import type { UI5ApplicationAnswers, UI5ApplicationPromptOptions, UI5ApplicationQuestion } from './types.js';
import { promptNames } from './types.js';
import { initI18nUi5AppInquirer } from './i18n.js';
/**
 * Get the inquirer prompts for ui5 library inquirer.
 *
 * @param promptOptions See {@link UI5ApplicationPromptOptions} for details
 * @param [capCdsInfo] - optional, additional information about CAP projects which if provided will be used instead of detecting and parsing CAP projects from the file system
 * @param [isYUI] - optional, default is `false`. Changes the behaviour of some validation since YUI does not re-validate prompts that may be inter-dependant.
 * @param promptModule - optional inquirer prompt module on which the `autocomplete` plugin is registered when any prompt uses that type
 * @returns the prompts used to provide input for ui5 library generation
 */
async function getPrompts(
    promptOptions?: UI5ApplicationPromptOptions,
    capCdsInfo?: CdsUi5PluginInfo,
    isYUI = false,
    promptModule?: PromptModule
): Promise<UI5ApplicationQuestion[]> {
    // prompt texts must be loaded before the prompts are created, wait for the i18n bundle to be initialized
    await initI18nUi5AppInquirer();
    const filterOptions: UI5VersionFilterOptions = {
        useCache: true,
        includeMaintained: true,
        includeDefault: true,
        minSupportedUI5Version: promptOptions?.ui5Version?.minUI5Version ?? undefined
    };
    const ui5Versions = await getUI5Versions(filterOptions);

    const questions = await getQuestions(ui5Versions, promptOptions, capCdsInfo, isYUI);
    if (promptOptions?.ui5Version?.useAutocomplete) {
        registerAutocompletePlugin(questions as YUIQuestionBase<Answers>[], promptModule);
    }
    registerListPrompt(questions, promptModule);
    return questions;
}

/**
 * Prompt for ui5 application writer inputs.
 *
 * @param adapter - optionally provide references to a calling inquirer instance, this supports integration to Yeoman generators, for example
 * @param promptOptions - options that can control some of the prompt behavior. See {@link UI5ApplicationPromptOptions} for details
 * @param [capCdsInfo] - the CAP CDS info for the project, if this prompting will add a UI% app to an existing CAP project
 * @param [isYUI] - optional, default is `false`. Changes the behaviour of some validation since YUI does not re-validate prompts that may be inter-dependant.
 * @returns the prompt answers
 */
async function prompt(
    adapter: InquirerAdapter,
    promptOptions?: UI5ApplicationPromptOptions,
    capCdsInfo?: CdsUi5PluginInfo,
    isYUI = false
): Promise<UI5ApplicationAnswers> {
    const ui5AppPrompts = await getPrompts(promptOptions, capCdsInfo, isYUI, adapter?.promptModule);

    const answers = await adapter.prompt<UI5ApplicationAnswers>(ui5AppPrompts);
    // Apply default values to prompts in case they have not been executed
    if (promptOptions) {
        const defaultAnswers = applyPromptOptionDefaults(answers, ui5AppPrompts, promptOptions);
        Object.assign(answers, defaultAnswers);
    }

    return answers;
}

/**
 * Apply prompt option default values to prompt answers in case they have not been executed by the user selections.
 * This can occur where some prompts are hidden by advanced option selections.
 *
 * @param answers the answers from previous prompting, only answers without a value will be considered for defaulting
 * @param ui5AppPrompts the prompts that were used to prompt the user, will be used to apply default values if not answered or no default provided
 * @param promptOptions the prompt options which may provide default values or functions
 * @returns the default values for the unanswered prompts, based on the prompt options
 */
function applyPromptOptionDefaults(
    answers: Partial<UI5ApplicationAnswers>,
    ui5AppPrompts: UI5ApplicationQuestion[],
    promptOptions: UI5ApplicationPromptOptions
): Partial<UI5ApplicationAnswers> {
    const defaultAnswers: Partial<UI5ApplicationAnswers> = {};
    Object.entries(promptOptions).forEach(([key, promptOpt]) => {
        const promptKey = key as keyof typeof promptNames;
        // Do we have an answer, if not apply the default
        const defaultValueOrFunc = (promptOpt as PromptDefaultValue<string | boolean>).default;

        // A prompt option for ui5Theme is not supported (as its dependant on the ui5Version) and is special cased
        // `enableTypeScript` is dependent on the CdsUi5PluginInfo and is special cased
        if (
            isNil(answers[promptKey]) &&
            ((defaultValueOrFunc ?? promptKey === promptNames.ui5Theme) || promptOpt.advancedOption === true)
        ) {
            let defaultValue;
            if (promptKey === promptNames.ui5Theme) {
                defaultValue = getDefaultUI5Theme(answers.ui5Version);
            } else if (defaultValueOrFunc !== undefined) {
                defaultValue = getDefaultValue(answers, defaultValueOrFunc);
            } else if (promptOpt.advancedOption) {
                // Apply the original default value if it was not answered
                const originalPrompt = ui5AppPrompts.find((prompt) => prompt.name === promptKey);
                const originalDefault =
                    originalPrompt && 'default' in originalPrompt ? originalPrompt.default : undefined;
                defaultValue = getDefaultValue(answers, originalDefault);
            }
            Object.assign(defaultAnswers, {
                [promptKey]: defaultValue
            });
        }
    });
    return defaultAnswers;
}

/**
 * Get the default value for a prompt based on the provided default value or function.
 * If a function is provided, it will be called with the current answers to determine the default value.
 *
 * @param answers the current answers provided to default functions
 * @param promptDefault the default value or function to determine the default value
 * @returns the default value for the prompt or undefined if no default value is provided
 */
function getDefaultValue(answers: Partial<UI5ApplicationAnswers>, promptDefault?: unknown) {
    if (typeof promptDefault === 'function') {
        return (promptDefault as Function)(answers);
    }
    if (promptDefault !== undefined) {
        return promptDefault;
    }
    return undefined;
}

export {
    getPrompts,
    prompt,
    promptNames,
    type CdsUi5PluginInfo,
    type InquirerAdapter,
    type PromptDefaultValue,
    type UI5ApplicationAnswers,
    type UI5ApplicationPromptOptions
};
export type { UI5ApplicationCommonPromptOptions } from './types.js';
export { defaultAppName } from './prompts/prompt-helpers.js';
