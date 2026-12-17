import { t } from '../../../i18n.js';
import { transportName } from '../../../service-provider-utils/transport-list.js';
import {
    promptNames,
    type AbapDeployConfigAnswersInternal,
    type AbapDeployConfigPromptOptions,
    type TransportChoices,
    type AbapDeployConfigQuestion
} from '../../../types.js';
import type { InputQuestion, ListQuestion } from '@sap-ux/inquirer-common';
import type { IValidationLink } from '@sap-devx/yeoman-ui-types';
import { isAdaptationProjectType, useCreateTrDuringDeploy } from '../../../utils.js';
import {
    defaultOrShowManualTransportQuestion,
    defaultOrShowTransportCreatedQuestion,
    defaultOrShowTransportListQuestion,
    showTransportInputChoice
} from '../../conditions.js';
import { defaultTransportListChoice, defaultTransportRequestChoice } from '../../defaults.js';
import { getTransportChoices, shouldRunValidation } from '../../helpers.js';
import { PromptState } from '../../prompt-state.js';
import { validateTransportChoiceInput, validateTransportQuestion } from '../../validators.js';

/**
 * Returns the transport prompts.
 *
 * @param options - abap deploy config prompt options
 * @param useStandalone - whether the prompts are used standalone, defaults to true
 * @param isYUI - if true, the prompt is being called from the Yeoman UI extension host
 * @returns list of questions for transport prompting
 */
export function getTransportRequestPrompts(
    options: AbapDeployConfigPromptOptions,
    useStandalone = true,
    isYUI = false
): AbapDeployConfigQuestion[] {
    let transportInputChoice: TransportChoices;
    let prevAnswers = {};
    let validateTransportChoiceResult: string | boolean | IValidationLink = false;
    const isAdpWorkflow = isAdaptationProjectType(options.adpProjectType);

    PromptState.isYUI = isYUI;

    const questions: AbapDeployConfigQuestion[] = [
        {
            when: (): boolean => showTransportInputChoice(isAdpWorkflow, options.transportInputChoice),
            type: 'list',
            name: promptNames.transportInputChoice,
            message: t('prompts.config.transport.transportInputChoice.message'),
            guiOptions: {
                applyDefaultWhenDirty: true
            },
            choices: () => getTransportChoices(options.transportInputChoice?.showCreateDuringDeploy),
            default: (previousAnswers: AbapDeployConfigAnswersInternal): string =>
                defaultTransportRequestChoice(
                    previousAnswers.transportInputChoice,
                    useCreateTrDuringDeploy(options.transportManual?.default)
                ),
            validate: async (
                input: TransportChoices,
                answers: AbapDeployConfigAnswersInternal
            ): Promise<boolean | string | IValidationLink> => {
                if (shouldRunValidation(prevAnswers as AbapDeployConfigAnswersInternal, answers)) {
                    validateTransportChoiceResult = await validateTransportChoiceInput({
                        useStandalone,
                        input,
                        previousAnswers: answers,
                        validateInputChanged: true,
                        prevTransportInputChoice: transportInputChoice,
                        backendTarget: options.backendTarget,
                        ui5AbapRepoName: options.ui5AbapRepo?.default,
                        transportDescription: options.transportCreated?.description
                    });
                }
                transportInputChoice = input;
                prevAnswers = answers;
                return validateTransportChoiceResult;
            }
        } as ListQuestion<AbapDeployConfigAnswersInternal>,
        {
            // Validate is not triggered in CLI mode for transportInputChoice.
            // Use this hidden question for calling ADT services.
            when: async (previousAnswers: Partial<AbapDeployConfigAnswersInternal>): Promise<boolean> => {
                if (!PromptState.isYUI) {
                    const result = await validateTransportChoiceInput({
                        useStandalone,
                        input: previousAnswers.transportInputChoice,
                        previousAnswers,
                        validateInputChanged: false,
                        backendTarget: options.backendTarget,
                        ui5AbapRepoName: options.ui5AbapRepo?.default
                    });
                    if (result !== true) {
                        throw new Error(result as string);
                    }
                }
                return false;
            },
            type: 'input',
            message: '',
            name: promptNames.transportCliExecution
        },
        {
            when: (previousAnswers: Partial<AbapDeployConfigAnswersInternal>): boolean =>
                defaultOrShowTransportCreatedQuestion(previousAnswers.transportInputChoice),
            name: promptNames.transportCreated,
            type: 'input',
            default: () => PromptState.transportAnswers.newTransportNumber,
            message: t('prompts.config.transport.transportCreated.message')
        } as InputQuestion<AbapDeployConfigAnswersInternal>,
        {
            when: (previousAnswers: Partial<AbapDeployConfigAnswersInternal>): boolean =>
                defaultOrShowTransportListQuestion(previousAnswers.transportInputChoice, options.transportInputChoice),
            type: 'list',
            name: promptNames.transportFromList,
            message: t('prompts.config.transport.common.transportRequest'),
            guiOptions: {
                hint: t('prompts.config.transport.common.provideTransportRequest'),
                breadcrumb: t('prompts.config.transport.common.transportRequest')
            },
            choices: () => PromptState.transportAnswers.transportList?.map(transportName),
            default: () => defaultTransportListChoice(PromptState?.transportAnswers.transportList?.length)
        } as ListQuestion<AbapDeployConfigAnswersInternal>,
        {
            when: (previousAnswers: Partial<AbapDeployConfigAnswersInternal>): boolean =>
                defaultOrShowManualTransportQuestion(
                    previousAnswers.transportInputChoice,
                    options.transportInputChoice
                ),
            type: 'input',
            name: promptNames.transportManual,
            message: t('prompts.config.transport.common.transportRequest'),
            guiOptions: {
                hint: t('prompts.config.transport.common.provideTransportRequest'),
                breadcrumb: t('prompts.config.transport.common.transportRequest'),
                mandatory: true
            },
            default: (previousAnswers: AbapDeployConfigAnswersInternal) =>
                previousAnswers.transportManual || options.transportManual?.default,
            validate: (input: string): boolean | string => validateTransportQuestion(input),
            filter: (input: string): string => input?.trim()?.toUpperCase()
        } as InputQuestion<AbapDeployConfigAnswersInternal>
    ];

    return questions;
}
