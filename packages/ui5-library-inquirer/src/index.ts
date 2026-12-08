import { getUI5Versions, type UI5VersionFilterOptions } from '@sap-ux/ui5-info';
import {
    getPromptModule,
    registerPrompts,
    type Answers,
    type InquirerAdapter,
    type PromptModule,
    type YUIQuestion,
    type YUIQuestionBase
} from '@sap-ux/inquirer-common';
import inquirer from 'inquirer';
import { getQuestions } from './prompts/index.js';
import type { UI5LibraryAnswers, UI5LibraryPromptOptions } from './types.js';

/**
 * Get the inquirer prompts for ui5 library inquirer.
 *
 * @param promptOptions See {@link UI5LibraryPromptOptions} for details
 * @param promptModule - optional inquirer prompt module on which the `autocomplete` plugin is registered when any prompt uses that type
 * @returns the prompts used to provide input for ui5 library generation
 */
async function getPrompts(
    promptOptions?: UI5LibraryPromptOptions,
    promptModule?: PromptModule
): Promise<YUIQuestion<UI5LibraryAnswers>[]> {
    const filterOptions: UI5VersionFilterOptions = {
        useCache: true,
        includeMaintained: true,
        onlyNpmVersion: true
    };
    // Get only npm-available UI5 versions to avoid post-selection resolution
    const allUI5Versions = await getUI5Versions(filterOptions);

    // Filter for maintained versions only
    const ui5Versions = allUI5Versions.filter((version) => version.maintained === true);

    const ui5LibPromptInputs: UI5LibraryPromptOptions = {
        targetFolder: promptOptions?.targetFolder,
        includeSeparators: promptOptions?.includeSeparators,
        useAutocomplete: promptOptions?.useAutocomplete
    };
    const questions = getQuestions(ui5Versions, ui5LibPromptInputs);
    registerPrompts(questions as YUIQuestionBase<Answers>[], promptModule, {
        autocomplete: promptOptions?.useAutocomplete === true
    });
    return questions;
}

/**
 * Prompt for ui5 library generation inputs.
 *
 * @param promptOptions - options that can control some of the prompt behavior. See {@link UI5LibraryPromptOptions} for details
 * @param adapter - optionally provide references to a calling inquirer instance, this supports integration to Yeoman generators, for example
 * @returns the prompt answers
 */
async function prompt(promptOptions?: UI5LibraryPromptOptions, adapter?: InquirerAdapter): Promise<UI5LibraryAnswers> {
    if (adapter) {
        const ui5LibPrompts = await getPrompts(promptOptions, getPromptModule(adapter));
        return adapter.prompt(ui5LibPrompts);
    }
    // Without an adapter, fall back to inquirer's own prompt module so the CLI `autocomplete` plugin can
    // be registered on it. inquirer's prompt module is a callable with a `registerPrompt` method — a
    // structural superset of inquirer-common's `PromptModule` (registration only).
    const inquirerModule = inquirer.createPromptModule();
    const ui5LibPrompts = await getPrompts(promptOptions, inquirerModule as unknown as PromptModule);
    return inquirerModule(ui5LibPrompts);
}

export { getPrompts, prompt };

export type { UI5LibraryAnswers, UI5LibraryPromptOptions } from './types.js';
export type { InquirerAdapter } from '@sap-ux/inquirer-common';
