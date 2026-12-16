import { Severity } from '@sap-devx/yeoman-ui-types';
import type { Destination } from '@sap-ux/btp-utils';
import { isAppStudio, isPartialUrlDestination } from '@sap-ux/btp-utils';
import { hostEnvironment } from '@sap-ux/fiori-generator-shared';
import {
    type AutocompleteSource,
    type ChoiceOptions,
    type ListQuestion,
    searchChoices,
    type Validator,
    type YUIQuestionBase,
    withCondition,
    type YUIQuestion
} from '@sap-ux/inquirer-common';
import type { OdataVersion } from '@sap-ux/odata-service-writer';
import { BackendSystemKey, type BackendSystem } from '@sap-ux/store';
import type { Answers } from 'inquirer';
import { t } from '../../../../i18n.js';
import { type ConnectedSystem, type OdataServicePromptOptions, promptNames } from '../../../../types.js';
import { getPromptHostEnvironment, PromptState } from '../../../../utils/index.js';
import { ConnectionValidator } from '../../../connectionValidator.js';
import LoggerHelper from '../../../logger-helper.js';
import type { ValidationResult } from '../../../types.js';
import { getCfAbapBASQuestions } from '../cf-abap/questions.js';
import { BasicCredentialsPromptNames, getCredentialsPrompts } from '../credentials/questions.js';
import { getNewSystemQuestions } from '../new-system/questions.js';
import type { NewSystemAnswers } from '../new-system/types.js';
import type { ServiceAnswer } from '../service-selection/index.js';
import { getSystemServiceQuestion } from '../service-selection/questions.js';
import { validateServiceUrl } from '../validators.js';
import {
    type SystemSelectionAnswerType,
    connectWithBackendSystem,
    connectWithDestination,
    createSystemChoices,
    findDefaultSystemSelectionIndex
} from './prompt-helpers.js';

const systemSelectionPromptNamespace = 'systemSelection';

const usernamePromptName = `${systemSelectionPromptNamespace}:${BasicCredentialsPromptNames.systemUsername}` as const;
const passwordPromptName = `${systemSelectionPromptNamespace}:${BasicCredentialsPromptNames.systemPassword}` as const;

const systemSelectionPromptNames = {
    systemSelectionCli: 'systemSelectionCli',
    destinationServicePath: 'destinationServicePath'
} as const;

interface SystemSelectionCredentialsAnswers {
    [usernamePromptName]?: string;
    [passwordPromptName]?: string;
}

export interface SystemSelectionAnswers extends SystemSelectionCredentialsAnswers, NewSystemAnswers {
    [promptNames.systemSelection]?: SystemSelectionAnswerType;
    [systemSelectionPromptNames.destinationServicePath]?: string;
    /** CLI-only validation question; it never produces an answer. */
    [systemSelectionPromptNames.systemSelectionCli]?: never;
}

/**
 * Validates the system selection, connecting to the selected system and validating the connection.
 *
 * @param systemSelection the selected system to validate
 * @param connectionValidator the active connection validator to use for the connection attempt
 * @param requiredOdataVersion the required OData version for the selected system, only the specified version will be used to request a service catalog
 * @param cachedConnectedSystem if available passing an already connected system connection will prevent re-authentication for re-entrance ticket and service keys connection types
 * @param connectPath if specified will be used as the connection endpoint instead of service catalogs
 * @returns the validation result of the selected system connection attempt
 */
async function validateSystemSelection(
    systemSelection: SystemSelectionAnswerType,
    connectionValidator: ConnectionValidator,
    requiredOdataVersion?: OdataVersion,
    cachedConnectedSystem?: ConnectedSystem,
    connectPath?: string
): Promise<ValidationResult> {
    PromptState.reset();
    if (systemSelection.type === 'newSystemChoice' || systemSelection.type === 'cfAbapEnvService') {
        // Reset the connection state
        connectionValidator.resetConnectionState(true);
        return true;
    }
    let connectValResult: ValidationResult = false;

    if (systemSelection.type === 'backendSystem') {
        if ((systemSelection.system as BackendSystem).connectionType === 'odata_service') {
            connectPath = (systemSelection.system as BackendSystem).url;
        }
        const backendKey = BackendSystemKey.from(systemSelection.system as BackendSystem) as BackendSystemKey;
        connectValResult = await connectWithBackendSystem(
            backendKey,
            connectionValidator,
            requiredOdataVersion,
            cachedConnectedSystem,
            connectPath
        );
    } else if (systemSelection.type === 'destination') {
        // Partial URL destinations will require additional service path prompt input, so we skip the connection validation here by returning true
        // The service URL connection will need to be validated by the service path prompt
        if (isPartialUrlDestination(systemSelection.system as Destination)) {
            // Reset the connection state as we are deferring the connection validation to the service path prompt, any existing connection state should be cleared
            // connectionValidator.resetConnectionState(true);
            return true;
        }
        connectValResult = await connectWithDestination(
            systemSelection.system as Destination,
            connectionValidator,
            requiredOdataVersion,
            connectPath
        );
    }
    return connectValResult;
}

/**
 * Returns a list of questions for creating a new system configuration or selecting an existing stored system.
 *
 * @param promptOptions prompt options that may be used to customize the questions
 * @param connectedSystem - if available passing an already connected system connection will prevent re-authentication for re-entrance ticket and service keys connection types
 * @returns a list of questions for creating a new system configuration or selecting an existing stored system
 */
export async function getSystemSelectionQuestions(
    promptOptions?: OdataServicePromptOptions,
    connectedSystem?: ConnectedSystem
): Promise<YUIQuestion<SystemSelectionAnswers & ServiceAnswer>[]> {
    PromptState.reset();
    const connectValidator = new ConnectionValidator();

    // `getSystemConnectionQuestions` includes CLI-only hooks; bridge to the page's
    // combined answer-typed array at the common base.
    const questions = (await getSystemConnectionQuestions(
        connectValidator,
        promptOptions,
        connectedSystem
    )) as YUIQuestion<SystemSelectionAnswers & ServiceAnswer>[];

    // Existing system (BackendSystem or Destination) selected,
    if (!promptOptions?.serviceSelection?.hide) {
        // Each sub-prompt set is typed to its own answers shape; `YUIQuestion`'s answer-typed
        // `when`/`validate` prevent a concrete-answers array from unifying with the combined
        // `SystemSelectionAnswers & ServiceAnswer` shape, so bridge at the common base.
        questions.push(
            ...(withCondition(
                getSystemServiceQuestion(
                    connectValidator,
                    systemSelectionPromptNamespace,
                    promptOptions?.serviceSelection,
                    promptOptions?.valueHelpDownload?.hide
                ),
                (answers: Answers) => (answers as SystemSelectionAnswers).systemSelection?.type !== 'newSystemChoice'
            ) as YUIQuestion<SystemSelectionAnswers & ServiceAnswer>[])
        );
    }

    // Create new system connection for storage only supported on non-App Studio environments
    if (!isAppStudio()) {
        questions.push(
            ...(withCondition(
                getNewSystemQuestions(promptOptions, connectedSystem),
                (answers: Answers) => (answers as SystemSelectionAnswers).systemSelection?.type === 'newSystemChoice'
            ) as YUIQuestion<SystemSelectionAnswers & ServiceAnswer>[])
        );
    } else {
        questions.push(
            ...(withCondition(
                getCfAbapBASQuestions(promptOptions),
                (answers: Answers) => (answers as SystemSelectionAnswers).systemSelection?.type === 'cfAbapEnvService'
            ) as YUIQuestion<SystemSelectionAnswers & ServiceAnswer>[])
        );
    }

    return questions;
}

/**
 * Returns a list of existing systems, either destinations or backend systems from persistent store, depending on the environment.
 * Note that destinations are only available in BAS environment and must include the destination attribute `WebIDEEnabled` to be listed.
 * Additional destination attribute filters may be provided.
 *
 * @param connectionValidator A reference to the active connection validator, used to validate the service selection and retrieve service details.
 * @param promptOptions prompt options that may be used to customize the questions
 * @param cachedConnectedSystem - if available passing an already connected system connection will prevent re-authentication for re-entrance ticket and service keys connection types
 * @returns a list of existing systems
 */
export async function getSystemConnectionQuestions(
    connectionValidator: ConnectionValidator,
    promptOptions?: OdataServicePromptOptions,
    cachedConnectedSystem?: ConnectedSystem
): Promise<(YUIQuestion<SystemSelectionAnswers> | YUIQuestionBase<SystemSelectionAnswers>)[]> {
    const requiredOdataVersion = promptOptions?.serviceSelection?.requiredOdataVersion;
    const destinationFilters = promptOptions?.systemSelection?.destinationFilters;
    const systemChoices = await createSystemChoices(
        destinationFilters,
        promptOptions?.systemSelection?.includeCloudFoundryAbapEnvChoice,
        promptOptions?.systemSelection?.hideNewSystem,
        promptOptions?.systemSelection?.backendSystemFilter
    );
    let defaultChoiceIndex = findDefaultSystemSelectionIndex(
        systemChoices,
        promptOptions?.systemSelection?.defaultChoice
    );
    // Alternative connection path, will override default authentication path (catalog endpoints)
    let connectPath = promptOptions?.systemSelection?.connectPath;

    const shouldOnlyShowDefaultChoice =
        promptOptions?.systemSelection?.onlyShowDefaultChoice && promptOptions?.systemSelection?.defaultChoice;

    const effectiveSystemChoices = shouldOnlyShowDefaultChoice ? [systemChoices[defaultChoiceIndex]] : systemChoices;

    // inquirer 13's `select`/`search` default is a choice value (not the inquirer 8 list index); the
    // former index-returning default logic is retained but mapped to the choice value at that index.
    const getSystemSelectionDefault = (): SystemSelectionAnswerType | undefined => {
        let defaultIndex: number;
        if (shouldOnlyShowDefaultChoice) {
            defaultIndex = 0;
        } else {
            defaultChoiceIndex = findDefaultSystemSelectionIndex(
                systemChoices,
                promptOptions?.systemSelection?.defaultChoice
            ); // Recalc to allow default choice to be bound to ref from another prompt

            // Regardless of finding a match the provided connect path is applied
            if (typeof promptOptions?.systemSelection?.connectPath === 'object') {
                connectPath = promptOptions?.systemSelection.connectPath;
            }
            defaultIndex = defaultChoiceIndex;
        }
        return effectiveSystemChoices[defaultIndex]?.value;
    };

    const systemSelectionBase = {
        name: promptNames.systemSelection,
        message: t('prompts.systemSelection.message'),
        guiOptions: {
            breadcrumb: true,
            hint: t('prompts.systemSelection.hint')
        },
        default: getSystemSelectionDefault,
        validate: async (selectedSystem?: SystemSelectionAnswerType): Promise<ValidationResult> => {
            if (!selectedSystem) {
                return false;
            }
            return (
                validateSystemSelection(
                    selectedSystem,
                    connectionValidator,
                    requiredOdataVersion,
                    cachedConnectedSystem,
                    connectPath?.value
                ) ?? false
            );
        },
        additionalMessages: async (selectedSystem?: unknown) => {
            const system = selectedSystem as SystemSelectionAnswerType;
            if (
                system.type === 'backendSystem' &&
                connectionValidator.systemAuthType === 'basic' &&
                (await connectionValidator.isAuthRequired())
            ) {
                return {
                    message: t('prompts.systemSelection.authenticationFailedUpdateCredentials'),
                    severity: Severity.information
                };
            }
            if (connectionValidator.ignoreCertError) {
                return {
                    message: t('warnings.certErrorIgnoredByNodeSetting'),
                    severity: Severity.warning
                };
            }
        }
    };

    const systemSelectionQuestion: YUIQuestion<SystemSelectionAnswers> = promptOptions?.systemSelection?.useAutoComplete
        ? // `type: 'autocomplete'` is intentionally not a member of the `YUIQuestion` union (which has
          // no autocomplete arm); widen through `unknown` to attach the CLI `source` the standalone
          // handler consumes.
          ({
              ...systemSelectionBase,
              type: 'autocomplete',
              choices: effectiveSystemChoices,
              source: (_prevAnswers: SystemSelectionAnswers, input: string): ChoiceOptions[] =>
                  searchChoices(input ?? '', effectiveSystemChoices as ChoiceOptions[])
          } as unknown as YUIQuestion<SystemSelectionAnswers> & AutocompleteSource<SystemSelectionAnswers>)
        : ({
              ...systemSelectionBase,
              type: 'list',
              choices: effectiveSystemChoices
          } as ListQuestion<SystemSelectionAnswers>);

    const questions: (YUIQuestion<SystemSelectionAnswers> | YUIQuestionBase<SystemSelectionAnswers>)[] = [
        systemSelectionQuestion
    ];

    if (isAppStudio()) {
        // Additional service path prompt for partial URL destinations
        // Renderable input prompt whose `name` is a synthetic CLI id (not a key of the answers type),
        // so it is typed at the base `YUIQuestion` union (bare-string `name`) rather than the input arm.
        const servicePathPrompt: YUIQuestion<SystemSelectionAnswers> = {
            when: (answers: SystemSelectionAnswers): boolean => {
                const selectedSystem = answers?.[promptNames.systemSelection];
                if (selectedSystem?.type === 'destination') {
                    return isPartialUrlDestination(selectedSystem.system as Destination);
                }
                return false;
            },
            type: 'input',
            name: systemSelectionPromptNames.destinationServicePath,
            message: t('prompts.destinationServicePath.message'),
            guiOptions: {
                hint: t('prompts.destinationServicePath.hint'),
                mandatory: true,
                breadcrumb: true,
                applyDefaultWhenDirty: true
            },
            default: '',
            // `validate` can resolve to a rich `ValidationLink`; cast to `Validator` whose narrow
            // `boolean | string` return keeps the question assignable to `this.prompt` (the link's
            // `toString()` serializes for CLI, YUI renders the link itself).
            validate: (async (servicePath: string, answers: SystemSelectionAnswers) => {
                // @sap-ux/btp-utils getDestinationUrlForAppStudio() enforces a path length of > 1, even though it could be a valid path
                // Double slashes are not allowed at the start of the path as they break URL construction
                if (!servicePath || servicePath.trim().length < 2 || servicePath.startsWith('//')) {
                    connectionValidator.resetConnectionState(true);
                    return t('prompts.destinationServicePath.invalidServicePathWarning');
                }
                // Validate format of the service path, note this relies on the assumption that the destination is correctly configured with a valid URL
                const selectedDestination = answers?.[promptNames.systemSelection]?.system as Destination;
                const valUrlResult = validateServiceUrl(selectedDestination.Host, servicePath);
                if (valUrlResult !== true) {
                    connectionValidator.resetConnectionState(true);
                    return valUrlResult;
                }

                const connectValResult = await connectWithDestination(
                    selectedDestination,
                    connectionValidator,
                    requiredOdataVersion,
                    servicePath
                );
                return connectValResult;
            }) as Validator<SystemSelectionAnswers>
        };
        questions.push(servicePathPrompt);
    }

    // Only for CLI use as `list` prompt validation does not run on CLI unless autocomplete plugin is used
    if (getPromptHostEnvironment() === hostEnvironment.cli && !promptOptions?.systemSelection?.useAutoComplete) {
        questions.push({
            when: async (answers: Answers): Promise<boolean> => {
                const selectedSystem = answers?.[promptNames.systemSelection];
                if (!selectedSystem) {
                    return false;
                }
                const connectValResult = await validateSystemSelection(
                    selectedSystem,
                    connectionValidator,
                    requiredOdataVersion,
                    undefined,
                    connectPath?.value
                );
                // An issue occurred with the selected system, there is no need to continue on the CLI, log and exit
                // Note that for connection authentication errors, the result will be true, the user will be prompted to update their credentials in the next prompt
                if (connectValResult !== true) {
                    LoggerHelper.logger.error(connectValResult.toString);
                    throw new Error(connectValResult.toString());
                }
                return false;
            },
            name: `${systemSelectionPromptNames.systemSelectionCli}`
        });
    }
    questions.push(
        ...getCredentialsPrompts<SystemSelectionAnswers>(
            connectionValidator,
            systemSelectionPromptNamespace,
            undefined,
            requiredOdataVersion
        )
    );

    return questions;
}
