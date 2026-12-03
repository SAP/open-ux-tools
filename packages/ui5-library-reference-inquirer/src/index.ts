import {
    type InquirerAdapter,
    type PromptFunction,
    type PromptModule,
    registerListPrompt
} from '@sap-ux/inquirer-common';
import inquirer from 'inquirer';
import { getQuestions } from './prompts/index.js';
import type {
    UI5LibraryReferenceAnswers,
    UI5LibraryReferencePromptOptions,
    UI5LibraryReferenceQuestion
} from './types.js';
import {
    getReuseLibs,
    findFioriArtifacts,
    type FioriArtifactTypes,
    type WorkspaceFolder
} from '@sap-ux/project-access';
import { getProjectChoices, getLibraryChoices } from './choices.js';

/**
 * Get the inquirer prompts for ui5 library inquirer.
 *
 * @param wsFolders - workspace folders to search for fiori artifacts
 * @param promptOptions - options that can control some of the prompt behaviour
 * @returns the prompts used to provide input for ui5 library generation
 */
async function getPrompts(
    wsFolders: readonly WorkspaceFolder[] | string[],
    promptOptions?: UI5LibraryReferencePromptOptions
): Promise<UI5LibraryReferenceQuestion[]> {
    const options = {
        wsFolders: wsFolders,
        artifacts: ['applications', 'libraries'] as FioriArtifactTypes[]
    };
    const fioriArtifacts = await findFioriArtifacts(options);
    const reuseLibs = await getReuseLibs(fioriArtifacts?.libraries);

    const projectChoices = await getProjectChoices(fioriArtifacts?.applications);
    const libraryChoices = await getLibraryChoices(reuseLibs);

    return getQuestions(projectChoices, libraryChoices, promptOptions);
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
 * Prompt for ui5 library generation inputs.
 *
 * @param wsFolders - workspace folders to search for fiori artifacts
 * @param adapter - optionally provide references to a calling inquirer instance, this supports integration to Yeoman generators, for example
 * @param promptOptions - options that can control some of the prompt behaviour
 * @returns the prompt answers
 */
async function prompt(
    wsFolders?: readonly WorkspaceFolder[] | string[],
    adapter?: InquirerAdapter,
    promptOptions?: UI5LibraryReferencePromptOptions
): Promise<UI5LibraryReferenceAnswers> {
    const ui5LibPrompts = await getPrompts(wsFolders ?? [], promptOptions);

    const promptFn: PromptFunction = adapter?.prompt ?? inquirer.prompt;
    registerListPrompt(ui5LibPrompts, adapter?.promptModule ?? asPromptModule(promptFn));
    return promptFn(ui5LibPrompts);
}

export {
    getPrompts,
    prompt,
    type UI5LibraryReferencePromptOptions,
    type UI5LibraryReferenceAnswers,
    type InquirerAdapter
};
