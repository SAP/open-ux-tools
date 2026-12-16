import { PromptState } from '../../prompt-state.js';
import {
    defaultOrShowManualPackageQuestion,
    defaultOrShowSearchPackageQuestion,
    showPackageInputChoiceQuestion
} from '../../conditions.js';
import { t } from '../../../i18n.js';
import { getSystemConfig } from '../../../utils.js';
import { getPackageChoices, getPackageInputChoices, shouldRunValidation } from '../../helpers.js';
import { defaultPackage, defaultPackageChoice } from '../../defaults.js';
import { validatePackageChoiceInput, validatePackageChoiceInputForCli, validatePackage } from '../../validators.js';
import {
    promptNames,
    type AutoCompleteQuestion,
    type PackageInputChoices,
    type AbapDeployConfigAnswersInternal,
    type AbapDeployConfigPromptOptions,
    type AbapDeployConfigQuestion
} from '../../../types.js';
import type { ChoiceOptions, InputQuestion, ListQuestion } from '@sap-ux/inquirer-common';
import type { IValidationLink, IMessageSeverity } from '@sap-devx/yeoman-ui-types';
import { Severity } from '@sap-devx/yeoman-ui-types';
import { DEFAULT_PACKAGE_ABAP } from '../../../constants.js';

/**
 * Returns the package prompts.
 *
 * @param options - abap deploy config prompt options
 * @param useStandalone - whether the prompts are used standalone, defaults to true
 * @param isYUI - if true, the prompt is being called from the Yeoman UI extension host
 * @returns list of list of questions for package prompting
 */
export function getPackagePrompts(
    options: AbapDeployConfigPromptOptions,
    useStandalone = true,
    isYUI = false
): AbapDeployConfigQuestion[] {
    let packageInputChoiceValid: boolean | string | IValidationLink;
    let morePackageResultsMsg = '';
    let prevAnswers = {};
    let prevValidationResult: boolean | string = false;

    PromptState.isYUI = isYUI;

    const questions: AbapDeployConfigQuestion[] = [
        {
            when: (): boolean => showPackageInputChoiceQuestion(options?.packageAutocomplete?.useAutocomplete),
            type: 'list',
            name: promptNames.packageInputChoice,
            message: t('prompts.config.package.packageInputChoice.message'),
            guiOptions: {
                applyDefaultWhenDirty: true
            },
            choices: () => getPackageInputChoices(),
            default: (previousAnswers: AbapDeployConfigAnswersInternal): string =>
                defaultPackageChoice(previousAnswers.packageInputChoice),
            validate: async (input: PackageInputChoices): Promise<boolean | string | IValidationLink> => {
                packageInputChoiceValid = await validatePackageChoiceInput(
                    input,
                    getSystemConfig(useStandalone, PromptState.abapDeployConfig, options.backendTarget),
                    options.backendTarget
                );
                return packageInputChoiceValid;
            }
        } as ListQuestion<AbapDeployConfigAnswersInternal>,
        {
            when: async (previousAnswers: Partial<AbapDeployConfigAnswersInternal>): Promise<boolean> => {
                if (!PromptState.isYUI) {
                    await validatePackageChoiceInputForCli(
                        getSystemConfig(useStandalone, PromptState.abapDeployConfig, options.backendTarget),
                        previousAnswers.packageInputChoice,
                        options.backendTarget
                    );

                    packageInputChoiceValid = true;
                }
                return false;
            },
            type: 'input',
            message: '',
            name: promptNames.packageCliExecution
        },
        {
            when: (previousAnswers: Partial<AbapDeployConfigAnswersInternal>): boolean =>
                defaultOrShowManualPackageQuestion(
                    previousAnswers.packageInputChoice,
                    options?.packageAutocomplete?.useAutocomplete
                ),
            type: 'input',
            name: promptNames.packageManual,
            message: t('prompts.config.package.packageManual.message'),
            guiOptions: {
                hint: t('prompts.config.package.packageManual.hint'),
                mandatory: true,
                breadcrumb: true
            },
            default: (previousAnswers: AbapDeployConfigAnswersInternal): string =>
                defaultPackage(previousAnswers.packageManual || options.packageManual?.default, options?.packageManual),
            validate: async (input: string, answers: AbapDeployConfigAnswersInternal): Promise<boolean | string> => {
                if (shouldRunValidation(prevAnswers as AbapDeployConfigAnswersInternal, answers)) {
                    prevValidationResult = await validatePackage(
                        input,
                        answers,
                        options.packageManual,
                        options.ui5AbapRepo,
                        options.backendTarget,
                        undefined,
                        options.adpProjectType
                    );
                }
                prevAnswers = answers;
                return prevValidationResult;
            },
            additionalMessages: (input: string): IMessageSeverity | undefined => {
                if (input === DEFAULT_PACKAGE_ABAP.toLowerCase()) {
                    return {
                        message: t('warnings.packageTmpLowercase'),
                        severity: Severity.warning
                    };
                }
                return undefined;
            }
        } as InputQuestion<AbapDeployConfigAnswersInternal>,
        packageAutocompleteQuestion()
    ];

    /**
     * Builds the package autocomplete prompt. The question carries `type: 'autocomplete'`: the App
     * Wizard (YUI) renders it as a type-ahead box that calls `source` on each keystroke, and on the
     * CLI the `autocomplete` prompt registered in `getPrompts` (via `registerAutocompletePlugin` from
     * `@sap-ux/inquirer-common`) renders it. Both share the same choice lookup and validation.
     *
     * @returns the package autocomplete prompt
     */
    function packageAutocompleteQuestion(): AutoCompleteQuestion<AbapDeployConfigAnswersInternal> {
        const when = (previousAnswers: Partial<AbapDeployConfigAnswersInternal>): boolean =>
            packageInputChoiceValid === true &&
            defaultOrShowSearchPackageQuestion(
                previousAnswers.packageInputChoice,
                options?.packageAutocomplete?.useAutocomplete
            );
        const getChoices = async (
            previousAnswers: AbapDeployConfigAnswersInternal,
            input: string
        ): Promise<string[]> => {
            const results = await getPackageChoices(
                !PromptState.isYUI,
                input,
                getSystemConfig(useStandalone, PromptState.abapDeployConfig, options.backendTarget),
                previousAnswers,
                options.backendTarget
            );
            morePackageResultsMsg = results.morePackageResultsMsg;
            return results.packages;
        };
        const validate = async (
            input: unknown,
            answers: Partial<AbapDeployConfigAnswersInternal> = {}
        ): Promise<boolean | string> => {
            // Autocomplete can return the entire choice object as the answer, so we need to extract the value
            const pkgValue =
                typeof input === 'string' ? input : String((input as ChoiceOptions | undefined)?.value ?? '');
            if (shouldRunValidation(prevAnswers as AbapDeployConfigAnswersInternal, answers)) {
                prevValidationResult = await validatePackage(
                    pkgValue,
                    answers,
                    options.packageAutocomplete,
                    options.ui5AbapRepo,
                    options.backendTarget,
                    undefined,
                    options.adpProjectType
                );
            }
            prevAnswers = answers;
            return prevValidationResult;
        };

        return {
            when,
            type: 'autocomplete',
            name: promptNames.packageAutocomplete,
            message: `${t('prompts.config.package.packageAutocomplete.message')}${
                !PromptState.isYUI ? t('prompts.config.package.packageAutocomplete.messageTypeFilter') : ''
            }`,
            guiOptions: {
                hint: t('prompts.config.package.packageAutocomplete.hint'),
                mandatory: true,
                breadcrumb: true
            },
            source: (previousAnswers: AbapDeployConfigAnswersInternal, input: string): Promise<string[]> =>
                getChoices(previousAnswers, input ?? ''),
            additionalInfo: (): string => morePackageResultsMsg,
            validate
        };
    }

    return questions;
}
