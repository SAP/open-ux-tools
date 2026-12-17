import type {
    FileBrowserQuestion,
    ListQuestion,
    YUIQuestionBase,
    YUIQuestion,
    ChoiceOptions
} from '@sap-ux/inquirer-common';
import { searchChoices } from '@sap-ux/inquirer-common';
import { OdataVersion } from '@sap-ux/odata-service-writer';
import { getCapCustomPaths } from '@sap-ux/project-access';
import { hostEnvironment } from '@sap-ux/fiori-generator-shared';
import { t } from '../../../i18n.js';
import type { CapServiceChoice, OdataServicePromptOptions } from '../../../types.js';
import { promptNames } from '../../../types.js';
import { PromptState, getPromptHostEnvironment } from '../../../utils/index.js';
import { errorHandler } from '../../prompt-helpers.js';
import { enterCapPathChoiceValue, getCapEdmx, getCapProjectChoices, getCapServiceChoices } from './cap-helpers.js';
import {
    capInternalPromptNames,
    type CapProjectChoice,
    type CapProjectPaths,
    type CapProjectRootPath,
    type CapServiceAnswers
} from './types.js';
import { validateCapPath } from './validators.js';
import { realpath } from 'node:fs/promises';
import { isAbsolute, resolve } from 'node:path';

/**
 * Find the specified choice in the list of CAP project choices and return its value.
 *
 * inquirer 13's `select`/`search` `default` is a choice value (not the inquirer 8 list index),
 * so this resolves the matching choice and returns its value, or `undefined` when none matches.
 *
 * @param capChoices The list of CAP project choices
 * @param defaultChoicePath The path of the default choice
 * @returns The value of the default choice, or undefined if there is no default
 */
function getDefaultCapChoice(
    capChoices: CapProjectChoice[],
    defaultChoicePath?: string
): CapProjectChoice['value'] | undefined {
    if (defaultChoicePath) {
        return capChoices.find((choice) => {
            if (typeof choice.value === 'string') {
                return choice.value === defaultChoicePath;
            }
            return choice.value.path === defaultChoicePath;
        })?.value;
    } else if (capChoices.length === 2) {
        return capChoices[0]?.value;
    }
    return undefined;
}

/**
 * Get the prompts for selecting a CAP project from local path discovery.
 * Two prompts are returned, one for selecting a CAP project from a list of discovered projects and
 * one for entering a custom path to a CAP project.
 *
 * @param promptOptions - The prompt options which control CAP project search paths and default value
 * @returns the prompt used to provide input for selecting a CAP project
 */
export function getLocalCapProjectPrompts(
    promptOptions?: OdataServicePromptOptions
): (YUIQuestion<CapServiceAnswers> | YUIQuestionBase<CapServiceAnswers>)[] {
    let capChoices: Awaited<CapProjectChoice[]> = [];
    const defaultCapPath = promptOptions?.[promptNames.capProject]?.defaultChoice;
    const defaultCapService = promptOptions?.[promptNames.capService]?.defaultChoice;
    let selectedCapProject: CapProjectPaths | undefined;
    let capServiceChoices: CapServiceChoice[];
    let defaultServiceIndex = 0;
    let validCapPath: string | boolean = false;
    PromptState.reset();

    const prompts: (
        YUIQuestion<CapServiceAnswers> | FileBrowserQuestion<CapServiceAnswers> | YUIQuestionBase<CapServiceAnswers>
    )[] = [
        {
            when: async (): Promise<boolean> => {
                capChoices = await getCapProjectChoices(promptOptions?.[promptNames.capProject]?.capSearchPaths ?? []);
                return capChoices?.length > 1;
            },
            name: promptNames.capProject,
            type: promptOptions?.[promptNames.capProject]?.useAutoComplete ? 'autocomplete' : 'list',
            message: t('prompts.capProject.message'),
            default: () => getDefaultCapChoice(capChoices, defaultCapPath),
            guiOptions: {
                applyDefaultWhenDirty: true,
                mandatory: true,
                breadcrumb: t('prompts.capProject.breadcrumb')
            },
            choices: () => capChoices,
            ...((promptOptions?.[promptNames.capProject]?.useAutoComplete ?? false)
                ? {
                      source: (_prevAnswers: CapServiceAnswers, input: string) =>
                          searchChoices(input, capChoices as ChoiceOptions[])
                  }
                : {})
        } as YUIQuestion<CapServiceAnswers>,
        {
            when: (answers): boolean => capChoices.length === 1 || answers?.capProject === enterCapPathChoiceValue,
            type: 'input',
            guiType: 'folder-browser',
            name: capInternalPromptNames.capProjectPath,
            message: t('prompts.capProjectPath.message'),
            default: () => {
                if (defaultCapPath) {
                    return defaultCapPath;
                }
            },
            guiOptions: { mandatory: true, breadcrumb: t('prompts.capProject.breadcrumb') },
            filter: (input: string) => {
                if (PromptState.isYUI) {
                    return input;
                }
                return input && !isAbsolute(input) ? resolve(input) : input;
            },
            validate: async (projectPath: string): Promise<string | boolean> => {
                validCapPath = await validateCapPath(projectPath);
                // Load the cap paths if the path is valid
                if (validCapPath === true) {
                    // On Windows the path my have been returned with a different casing.
                    // Use `realPath` to generate the same casing as used by cds compiler facade.
                    if (process.platform === 'win32') {
                        projectPath = await realpath(projectPath);
                    }
                    selectedCapProject = Object.assign(
                        { path: projectPath } as CapProjectRootPath,
                        await getCapCustomPaths(projectPath)
                    );
                    return true;
                }
                selectedCapProject = undefined;
                return validCapPath;
            }
        } as FileBrowserQuestion<CapServiceAnswers>,
        {
            when: async (answers) => {
                if (typeof answers?.capProject === 'object') {
                    selectedCapProject = answers.capProject;
                }

                if (selectedCapProject) {
                    capServiceChoices = await getCapServiceChoices(selectedCapProject);
                    return true;
                }
                return false;
            },
            type: 'list',
            name: promptNames.capService,
            message: t('prompts.capService.message'),
            choices: () => {
                if (defaultCapService) {
                    // Find the cap service, qualified by the provided project path
                    defaultServiceIndex = capServiceChoices?.findIndex(
                        (choice) =>
                            // project path is an extra validation that the prompt options for each
                            // of `defaultCapProject` and `defaultCapService` are compatible
                            choice.value?.projectPath === defaultCapService?.projectPath &&
                            choice.value?.serviceName === defaultCapService?.serviceName
                    );
                }
                return capServiceChoices;
            },
            guiOptions: {
                applyDefaultWhenDirty: true,
                mandatory: true,
                breadcrumb: true
            },
            showOutputTabLink: 'validationMessageOverflow',
            default: () => {
                // inquirer 13's `select` default is a choice value, not an index
                const defaultIndex = capServiceChoices?.length > 1 ? defaultServiceIndex : 0;
                return capServiceChoices?.[defaultIndex]?.value;
            },
            validate: async (capService: CapServiceChoice['value']): Promise<string | boolean> => {
                const errMsg = errorHandler.getErrorMsg(undefined, true);
                if (errMsg) {
                    return errMsg;
                }
                if (capService) {
                    PromptState.odataService.metadata = await getCapEdmx(capService);
                    PromptState.odataService.servicePath = capService.urlPath;
                    PromptState.odataService.odataVersion = OdataVersion.v4;
                    return PromptState.odataService.metadata !== undefined
                        ? true
                        : t('prompts.validationMessages.metadataInvalid');
                }
                return false;
            }
        } as ListQuestion<CapServiceAnswers>
    ];

    if (getPromptHostEnvironment() === hostEnvironment.cli) {
        prompts.push({
            when: async (answers: Partial<CapServiceAnswers>): Promise<boolean> => {
                if (answers?.capService) {
                    PromptState.odataService.metadata = await getCapEdmx(answers?.capService);
                    PromptState.odataService.servicePath = answers?.capService.urlPath;
                    PromptState.odataService.odataVersion = OdataVersion.v4;
                }
                return false;
            },
            name: capInternalPromptNames.capCliStateSetter
        });
    }

    return prompts;
}
