import type { ConfigAnswers, FlexUICapability, SourceApplication, SystemLookup, UI5Version } from '@sap-ux/adp-tooling';
import {
    checkSystemVersionPattern,
    fetchPublicVersions,
    FlexLayer,
    getAch,
    getBaseAppInbounds,
    getConfiguredProvider,
    getEndpointNames,
    getFioriId,
    getFlexUICapability,
    getRelevantVersions,
    getSupportedProject,
    getSystemUI5Version,
    isAppSupported,
    isAuthRequired,
    isFeatureSupportedVersion,
    isSyncLoadedView,
    isV4Application,
    loadApps,
    SourceManifest,
    SupportedProject
} from '@sap-ux/adp-tooling';
import { AdaptationProjectType, isAxiosError, type AbapServiceProvider } from '@sap-ux/axios-extension';
import { isAppStudio } from '@sap-ux/btp-utils';
import type {
    ConfirmQuestion,
    InputQuestion,
    ListQuestion,
    PasswordQuestion,
    YUIQuestion
} from '@sap-ux/inquirer-common';
import type { ToolsLogger } from '@sap-ux/logger';
import type { Manifest, ManifestNamespace } from '@sap-ux/project-access';
import { validateAch, validateEmptyString } from '@sap-ux/project-input-validator';

import type { IMessageSeverity } from '@sap-devx/yeoman-ui-types';
import { Severity } from '@sap-devx/yeoman-ui-types';
import { isInternalFeaturesSettingEnabled } from '@sap-ux/feature-toggle';
import type { Answers } from 'inquirer';
import type { TelemetryCollector } from '../../telemetry/index.js';
import { t } from '../../utils/i18n.js';
import type {
    AchPromptOptions,
    AddMockServerPromptOptions,
    ApplicationPromptOptions,
    ConfigPromptOptions,
    ConfigQuestion,
    FioriIdPromptOptions,
    PasswordPromptOptions,
    ProjectTypeClassicLabelPromptOptions,
    ShouldCreateExtProjectPromptOptions,
    StoreCredentialsPromptOptions,
    SystemPromptOptions,
    UsernamePromptOptions
} from '../types.js';
import { configPromptNames, SystemType } from '../types.js';
import { getAppAdditionalMessages, getSystemAdditionalMessages } from './helper/additional-messages.js';
import { getApplicationChoices, getProjectTypeChoices } from './helper/choices.js';
import {
    showApplicationQuestion,
    showCredentialQuestion,
    showExtensionProjectQuestion,
    showInternalQuestions,
    showStoreCredentialsQuestion
} from './helper/conditions.js';
import { getExtProjectMessage } from './helper/message.js';
import { validateExtensibilityExtension } from './helper/validators.js';

/**
 * A stateful prompter class that creates configuration questions.
 * It exposes a single public method {@link getPrompts} to retrieve the configuration questions.
 */
export class ConfigPrompter {
    private readonly CLOUD_DEV_ADP_STATUS_RELEASED = 'released';
    /**
     * Indicates if the current layer is based on a customer base.
     */
    private readonly isCustomerBase: boolean;
    /**
     * Instance of AbapServiceProvider.
     */
    private abapProvider: AbapServiceProvider;
    /**
     * Application manifest.
     */
    private appManifest: Manifest | undefined;
    /**
     * Loaded target applications for a system.
     */
    private targetApps: SourceApplication[];
    /**
     * Flag indicating that system login is successful.
     */
    private isLoginSuccessful: boolean;
    /**
     * Flag indicating that system requires authentication in BAS or it does not exist in VS Code.
     */
    private isAuthRequired: boolean;
    /**
     * Cached UI flexibility information from the system.
     */
    private flexUICapability?: FlexUICapability;

    /**
     * The supported project type for the system.
     */
    private supportedProject?: SupportedProject;

    /**
     * The selected project type by the user. For a mixed system only
     * the user may select from a cloudReady or an OnPremise project types.
     */
    private selectedProjectType?: AdaptationProjectType;

    /**
     * The system type for the selected system.
     */
    private selectedSystemType?: SystemType;

    /**
     * Flag indicating whether the selected application is supported.
     */
    private isApplicationSupported: boolean;
    /**
     * Error message to be shown in the confirm extension project prompt.
     */
    private appValidationErrorMessage: string | undefined;
    /**
     * System additional message.
     */
    private systemAdditionalMessage?: IMessageSeverity;
    /**
     * Indicates whether views are loaded synchronously.
     */
    private containsSyncViews = false;
    /**
     * Flag indicating if the application is an internal V4 application.
     */
    private isV4AppInternalMode = false;
    /**
     * Flag indicating that full adaptation-over-adaptation is supported.
     */
    private isSupported = false;
    /**
     * Flag indicating that only partial adaptation-over-adaptation is supported.
     */
    private isPartiallySupported = false;
    /**
     * UI5 versions in string format.
     */
    private ui5Versions: string[];
    /**
     * Publicly available UI5 versions.
     */
    private publicVersions: UI5Version;
    /**
     * System UI5 version.
     */
    private systemVersion: string | undefined;
    /**
     * Base application inbounds, if the base application is an FLP app.
     */
    private baseApplicationInbounds?: ManifestNamespace.Inbound;

    /**
     * Returns the needed ui5 properties from calling the CDN.
     *
     * @returns Object with properties related to ui5.
     */
    public get ui5(): { ui5Versions: string[]; systemVersion: string | undefined; publicVersions: UI5Version } {
        return {
            ui5Versions: this.ui5Versions,
            systemVersion: this.systemVersion,
            publicVersions: this.publicVersions
        };
    }

    /**
     * @returns {AdaptationProjectType | undefined} The project type.
     */
    public get projectType(): AdaptationProjectType | undefined {
        return this.selectedProjectType;
    }

    /**
     * @returns {SystemType | undefined} The system type.
     */
    public get systemType(): SystemType | undefined {
        return this.selectedSystemType;
    }

    /**
     * Returns the configured abap provider instance.
     *
     * @returns Configured instance of AbapServiceProvider.
     */
    public get provider(): AbapServiceProvider {
        return this.abapProvider;
    }

    /**
     * Returns the loaded application manifest.
     *
     * @returns Application manifest.
     */
    public get manifest(): Manifest | undefined {
        return this.appManifest;
    }

    /**
     * Indicates whether the application loads views synchronously.
     *
     * @returns {boolean} True if views are sync-loaded.
     */
    public get hasSyncViews(): boolean {
        return this.containsSyncViews;
    }

    /**
     * Indicates whether the application is supported by Adaptation Project.
     *
     * @returns {boolean} True if the application is supported.
     */
    public get isAppSupported(): boolean {
        return this.isApplicationSupported;
    }

    /**
     * Base application inbounds, if the base application is an FLP app.
     *
     * @returns {ManifestNamespace.Inbound|undefined} Returns the base application inbounds.
     */
    public get baseAppInbounds(): ManifestNamespace.Inbound | undefined {
        return this.baseApplicationInbounds;
    }

    /**
     * Creates an instance of ConfigPrompter.
     *
     * @param {SystemLookup} systemLookup - The source system class to retrieve system endpoints.
     * @param {FlexLayer} layer - The FlexLayer used to determine the base (customer or otherwise).
     * @param {ToolsLogger} logger - Instance of the logger.
     * @param {TelemetryCollector} telemetryCollector - Instance of the telemetry collector.
     */
    constructor(
        private readonly systemLookup: SystemLookup,
        layer: FlexLayer,
        private readonly logger: ToolsLogger,
        private readonly telemetryCollector: TelemetryCollector
    ) {
        this.isCustomerBase = layer === FlexLayer.CUSTOMER_BASE;
    }

    /**
     * Retrieves an array of configuration questions based on provided options.
     * This is the only public method for retrieving prompts.
     *
     * @param {ConfigPromptOptions} promptOptions - Optional configuration to control prompt behavior and defaults.
     * @returns An array of configuration questions.
     */
    public getPrompts(promptOptions?: ConfigPromptOptions): ConfigQuestion[] {
        const keyedPrompts: Record<configPromptNames, ConfigQuestion> = {
            [configPromptNames.system]: this.getSystemListPrompt(promptOptions?.[configPromptNames.system]),
            [configPromptNames.systemValidationCli]: this.getSystemValidationPromptForCli(),
            [configPromptNames.username]: this.getUsernamePrompt(promptOptions?.[configPromptNames.username]),
            [configPromptNames.password]: this.getPasswordPrompt(promptOptions?.[configPromptNames.password]),
            [configPromptNames.storeCredentials]: this.getStoreCredentialsPrompt(
                promptOptions?.[configPromptNames.storeCredentials]
            ),
            [configPromptNames.application]: this.getApplicationListPrompt(
                promptOptions?.[configPromptNames.application]
            ),
            [configPromptNames.appValidationCli]: this.getApplicationValidationPromptForCli(),
            [configPromptNames.projectType]: this.getProjectTypeListPrompt(
                promptOptions?.[configPromptNames.projectType]
            ),
            [configPromptNames.projectTypeCli]: this.getProjectTypeListPromptForCli(),
            [configPromptNames.projectTypeClassicLabel]: this.getProjectTypeClassicLabelPrompt(
                promptOptions?.[configPromptNames.projectTypeClassicLabel]
            ),
            [configPromptNames.fioriId]: this.getFioriIdPrompt(),
            [configPromptNames.ach]: this.getAchPrompt(),
            [configPromptNames.shouldCreateExtProject]: this.getShouldCreateExtProjectPrompt(
                promptOptions?.[configPromptNames.shouldCreateExtProject]
            ),
            [configPromptNames.addMockServer]: this.getAddMockServerPrompt(
                promptOptions?.[configPromptNames.addMockServer]
            )
        };

        const questions: ConfigQuestion[] = Object.entries(keyedPrompts)
            .filter(([promptName, _]) => {
                const options = promptOptions?.[promptName as configPromptNames];
                return !(options && 'hide' in options && options.hide);
            })
            .map(([_, question]) => question);

        return questions;
    }

    /**
     * Creates the system list prompt configuration.
     *
     * @param {SystemPromptOptions} _ - Optional configuration for the system prompt.
     * @returns The system list prompt as a {@link ConfigQuestion}.
     */
    private getSystemListPrompt(_?: SystemPromptOptions): ListQuestion<ConfigAnswers> {
        return {
            type: 'list',
            name: configPromptNames.system,
            message: t('prompts.systemLabel'),
            choices: async () => {
                const systems = await this.systemLookup.getSystems();
                return getEndpointNames(systems);
            },
            guiOptions: {
                mandatory: true,
                breadcrumb: true,
                hint: t('prompts.systemTooltip')
            },
            default: '',
            validate: (value: string) => this.validateSystem(value),
            additionalMessages: () => {
                this.systemAdditionalMessage ??= getSystemAdditionalMessages(
                    this.flexUICapability,
                    this.selectedProjectType
                );
                return this.systemAdditionalMessage;
            }
        };
    }

    /**
     * Only used in the CLI context when prompt is of type `list` because the validation does not run on CLI for the system list prompt.
     *
     * @returns Dummy prompt that runs in the CLI only.
     */
    private getSystemValidationPromptForCli() {
        return {
            name: configPromptNames.systemValidationCli,
            when: async ({ system }: ConfigAnswers): Promise<boolean> => {
                if (!system) {
                    return false;
                }

                const result = await this.validateSystem(system);
                if (typeof result === 'string') {
                    throw new Error(result);
                }

                return false;
            }
        } as YUIQuestion;
    }

    /**
     * Creates the username prompt configuration.
     *
     * @param {UsernamePromptOptions} _ - Optional configuration for the username prompt.
     * @returns The username prompt as a {@link ConfigQuestion}.
     */
    private getUsernamePrompt(_?: UsernamePromptOptions): InputQuestion<ConfigAnswers> {
        return {
            type: 'input',
            name: configPromptNames.username,
            message: t('prompts.usernameLabel'),
            guiOptions: {
                mandatory: true,
                breadcrumb: true,
                hint: t('prompts.usernameTooltip')
            },
            filter: (val: string): string => val.trim(),
            validate: (val: string) => validateEmptyString(val),
            when: (answers: ConfigAnswers) => showCredentialQuestion(answers, this.isAuthRequired)
        };
    }

    /**
     * Creates the password prompt configuration.
     *
     * @param {PasswordPromptOptions} _ - Optional configuration for the password prompt.
     * @returns The password prompt as a {@link ConfigQuestion}.
     */
    private getPasswordPrompt(_?: PasswordPromptOptions): PasswordQuestion<ConfigAnswers> {
        return {
            type: 'password',
            name: configPromptNames.password,
            message: t('prompts.passwordLabel'),
            mask: '*',
            guiOptions: {
                type: 'login',
                mandatory: true,
                hint: t('prompts.passwordTooltip'),
                applyDefaultWhenDirty: true
            },
            validate: async (value: string, answers: ConfigAnswers) => await this.validatePassword(value, answers),
            default: '',
            when: (answers: ConfigAnswers) => showCredentialQuestion(answers, this.isAuthRequired),
            additionalMessages: () => {
                if (!this.systemAdditionalMessage) {
                    this.systemAdditionalMessage = getSystemAdditionalMessages(
                        this.flexUICapability,
                        this.selectedProjectType
                    );
                    return this.systemAdditionalMessage;
                }
                return undefined;
            }
        };
    }

    /**
     * Creates the store credentials prompt configuration.
     *
     * @param {StoreCredentialsPromptOptions} _ - Optional configuration for the store credentials prompt.
     * @returns The store credentials prompt as a {@link ConfigQuestion}.
     */
    private getStoreCredentialsPrompt(_?: StoreCredentialsPromptOptions): ConfirmQuestion<ConfigAnswers> {
        return {
            type: 'confirm',
            name: configPromptNames.storeCredentials,
            message: t('prompts.storeCredentialsLabelBreadcrumb'),
            default: false,
            guiOptions: {
                breadcrumb: t('prompts.storeCredentialsLabelBreadcrumb'),
                hint: t('prompts.storeCredentialsTooltip')
            },
            when: (answers: ConfigAnswers) =>
                showStoreCredentialsQuestion(answers, this.isLoginSuccessful, this.isAuthRequired),
            additionalMessages: (input?: unknown) => {
                if (input === true) {
                    return {
                        message: t('warnings.passwordStoreWarning'),
                        severity: Severity.warning
                    };
                }
            }
        };
    }

    /**
     * Creates the project type prompt configuration.
     *
     * @param {ApplicationPromptOptions | undefined} options - The prompt options.
     * @returns {ListQuestion<ConfigAnswers>} The project type prompt configuration.
     */
    private getProjectTypeListPrompt(options?: ApplicationPromptOptions): ListQuestion<ConfigAnswers> {
        return {
            type: 'list',
            name: configPromptNames.projectType,
            message: t('prompts.projectTypeListLabel'),
            guiOptions: {
                mandatory: true,
                breadcrumb: true,
                applyDefaultWhenDirty: true
            },
            choices: getProjectTypeChoices,
            default: options?.default,
            when: ({ application }: ConfigAnswers) => this.shouldDisplayProjectTypePrompt(application),
            validate: async (projectType: AdaptationProjectType, { application }: ConfigAnswers) =>
                this.validateProjectTypePrompt(projectType, application),
            additionalMessages: (_, answers: Answers | undefined) =>
                getAppAdditionalMessages(
                    answers?.application as SourceApplication,
                    {
                        hasSyncViews: this.containsSyncViews,
                        isV4AppInternalMode: this.isV4AppInternalMode,
                        isSupported: this.isSupported && !this.isPartiallySupported,
                        isPartiallySupported: this.isPartiallySupported
                    },
                    this.isApplicationSupported
                )
        };
    }

    /**
     * Prompt with `when` hook only, which runs the project type propmt validation in a CLI context only.
     * This overcomes yeoman limitation for prompts of type `list` for which the validation hook is not
     * triggered by design in a CLI context.
     *
     * @returns {YUIQuestion} The project type for cli prompt configuration.
     */
    private getProjectTypeListPromptForCli(): YUIQuestion {
        return {
            name: configPromptNames.projectTypeCli,
            when: async ({ application, projectType }: ConfigAnswers): Promise<boolean> => {
                if (!application || !projectType) {
                    return false;
                }

                const projectTypeValidationResult = await this.validateProjectTypePrompt(projectType, application);
                if (typeof projectTypeValidationResult === 'string') {
                    throw new Error(projectTypeValidationResult);
                }

                return false;
            }
        } as YUIQuestion;
    }

    /**
     * Creates a label for the project type `classic`.
     *
     * @param {ProjectTypeClassicLabelPromptOptions} options - The project type `classic` label options.
     * @returns {InputQuestion<ConfigAnswers>} The project type `classic` label configurations.
     */
    private getProjectTypeClassicLabelPrompt(
        options?: ProjectTypeClassicLabelPromptOptions
    ): InputQuestion<ConfigAnswers> {
        return {
            type: 'input',
            name: configPromptNames.projectTypeClassicLabel,
            message: '',
            guiOptions: {
                type: 'label',
                mandatory: false
            },
            when: ({ application }: ConfigAnswers) =>
                !options?.hide && this.shouldDisplayProjectTypeClassicLabel(application),
            additionalMessages: () => ({
                message: t('prompts.projectTypeClassicLabel'),
                severity: Severity.information
            })
        };
    }

    /**
     * Creates the application list prompt configuration.
     *
     * @param {ApplicationPromptOptions} options - Optional configuration for the application prompt.
     * @returns The application list prompt as a {@link ConfigQuestion}.
     */
    private getApplicationListPrompt(options?: ApplicationPromptOptions): ListQuestion<ConfigAnswers> {
        return {
            type: 'list',
            name: configPromptNames.application,
            message: t('prompts.applicationListLabel'),
            guiOptions: {
                mandatory: true,
                breadcrumb: true,
                hint: t('prompts.applicationListTooltip'),
                applyDefaultWhenDirty: true
            },
            choices: () => getApplicationChoices(this.targetApps),
            default: options?.default,
            validate: (application: SourceApplication) => {
                if (this.shouldDisplayProjectTypePrompt(application)) {
                    // Move the app validation into the projectType prompt.
                    return true;
                }

                if (this.isClassicAppOnMixedSystem(application)) {
                    this.selectedProjectType = AdaptationProjectType.ON_PREMISE;
                }

                return this.validateAppPrompt(application);
            },
            when: (answers: ConfigAnswers) =>
                showApplicationQuestion(
                    answers,
                    !!this.targetApps?.length,
                    this.isAuthRequired,
                    this.isLoginSuccessful
                ),
            additionalMessages: (input) => {
                const application = input as SourceApplication;
                if (this.shouldDisplayProjectTypePrompt(application)) {
                    return undefined;
                }
                return getAppAdditionalMessages(
                    application,
                    {
                        hasSyncViews: this.containsSyncViews,
                        isV4AppInternalMode: this.isV4AppInternalMode,
                        isSupported: this.isSupported && !this.isPartiallySupported,
                        isPartiallySupported: this.isPartiallySupported
                    },
                    this.isApplicationSupported
                );
            }
        };
    }

    /**
     * Only used in the CLI context when prompt is of type `list` because the validation does not run on CLI for the application list prompt.
     *
     * @returns Dummy prompt that runs in the CLI only.
     */
    private getApplicationValidationPromptForCli() {
        return {
            name: configPromptNames.appValidationCli,
            when: async ({ application }: ConfigAnswers): Promise<boolean> => {
                if (!application || this.shouldDisplayProjectTypePrompt(application)) {
                    return false;
                }

                if (this.isClassicAppOnMixedSystem(application)) {
                    this.selectedProjectType = AdaptationProjectType.ON_PREMISE;
                }

                const result = await this.validateAppPrompt(application);
                if (typeof result === 'string') {
                    throw new Error(result);
                }

                return false;
            }
        } as YUIQuestion;
    }

    /**
     * Creates an input prompt for entering the Fiori ID.
     *
     * @param {FioriIdPromptOptions} _ - Optional configuration for Fiori ID prompt.
     * @returns {InputQuestion<ConfigAnswers>} An input prompt for the Fiori ID.
     */
    private getFioriIdPrompt(_?: FioriIdPromptOptions): InputQuestion<ConfigAnswers> {
        return {
            type: 'input',
            name: 'fioriId',
            message: t('prompts.fioriIdLabel'),
            guiOptions: {
                hint: t('prompts.fioriIdHint'),
                breadcrumb: true
            },
            when: (answers) => showInternalQuestions(answers, this.isCustomerBase, this.isApplicationSupported),
            default: () => getFioriId(this.appManifest),
            store: false
        } as InputQuestion<ConfigAnswers>;
    }

    /**
     * Generates an input prompt for entering the Application Component Hierarchy code for a project.
     *
     * @param {AchPromptOptions} _ - Optional configuration for ACH prompt.
     * @returns {InputQuestion<ConfigAnswers>} An input prompt for Application Component Hierarchy code.
     */
    private getAchPrompt(_?: AchPromptOptions): InputQuestion<ConfigAnswers> {
        return {
            type: 'input',
            name: 'ach',
            message: t('prompts.achLabel'),
            guiOptions: {
                hint: t('prompts.achHint'),
                breadcrumb: true,
                mandatory: true
            },
            when: (answers) => showInternalQuestions(answers, this.isCustomerBase, this.isApplicationSupported),
            default: () => getAch(this.appManifest),
            validate: (value: string) => validateAch(value, this.isCustomerBase),
            store: false
        } as InputQuestion<ConfigAnswers>;
    }

    /**
     * Generates a confirmation prompt to decide whether to create an extension project based on the application's
     * sync capabilities and support status.
     *
     * @param {ShouldCreateExtProjectPromptOptions} options - Optional configuration for the confirm extension project prompt.
     * @returns The confirm extension project prompt as a {@link ConfigQuestion}.
     */
    private getShouldCreateExtProjectPrompt(
        options?: ShouldCreateExtProjectPromptOptions
    ): ConfirmQuestion<ConfigAnswers> {
        return {
            type: 'confirm',
            name: configPromptNames.shouldCreateExtProject,
            message: () =>
                getExtProjectMessage(
                    this.isApplicationSupported,
                    this.containsSyncViews,
                    this.appValidationErrorMessage
                ),
            default: false,
            guiOptions: {
                applyDefaultWhenDirty: true
            },
            when: (answers: ConfigAnswers) =>
                showExtensionProjectQuestion({
                    projectType: this.selectedProjectType,
                    isApplicationSelected: !!answers.application,
                    isApplicationSupported: this.isApplicationSupported,
                    hasSyncViews: this.containsSyncViews,
                    flexUICapability: this.flexUICapability
                }),
            validate: (value: boolean) =>
                validateExtensibilityExtension({
                    value,
                    isApplicationSupported: this.isApplicationSupported,
                    hasSyncViews: this.containsSyncViews,
                    isExtensibilityExtInstalled: !!options?.isExtensibilityExtInstalled
                })
        };
    }

    /**
     * Returns a yes/no confirmation prompt asking whether to add mock server support to the project.
     *
     * The prompt is only shown when all three conditions hold: the project is a VENDOR-layer project
     * (not CUSTOMER_BASE), the selected application is supported, and the project is not an extension
     * project. Defaults to `false`.
     *
     * @param {AddMockServerPromptOptions} [_] - Reserved for future prompt options (e.g. `hide`). Currently unused.
     * @returns {ConfirmQuestion<ConfigAnswers>} The Inquirer confirm question for the mock server toggle.
     */
    private getAddMockServerPrompt(_?: AddMockServerPromptOptions): ConfirmQuestion<ConfigAnswers> {
        return {
            type: 'confirm',
            name: configPromptNames.addMockServer,
            message: t('prompts.addMockServerLabel'),
            default: false,
            guiOptions: {
                applyDefaultWhenDirty: true
            },
            when: ({ shouldCreateExtProject }: ConfigAnswers) =>
                !this.isCustomerBase && this.isApplicationSupported && !shouldCreateExtProject
        };
    }

    /**
     * Validates the selected application.
     *
     * Checks if the application is provided and then evaluates support based on its manifest.
     *
     * @param {SourceApplication} app - The selected application.
     * @returns A promise that resolves to true if valid, or an error message string if validation fails.
     */
    private async validateAppPrompt(app: SourceApplication): Promise<string | boolean> {
        if (!app) {
            return t('error.selectCannotBeEmptyError', { value: 'Application' });
        }

        const validationResult = await this.validateAppData(app);

        const isKnownUnsupported =
            validationResult === t('error.appDoesNotSupportManifest') ||
            validationResult === t('error.appDoesNotSupportFlexibility');

        if (isAppStudio() && isKnownUnsupported && this.selectedProjectType !== AdaptationProjectType.CLOUD_READY) {
            this.logger.error(validationResult);
            this.appValidationErrorMessage = validationResult;
            this.isApplicationSupported = false;
            // Continue to the next prompt for extension project.
            return true;
        }

        if (typeof validationResult === 'string') {
            return validationResult;
        }

        if (this.selectedProjectType === AdaptationProjectType.CLOUD_READY) {
            try {
                this.baseApplicationInbounds = await getBaseAppInbounds(app.id, this.provider, this.logger);
            } catch (error) {
                return t('error.fetchBaseInboundsFailed', { error: error.message });
            }
        }

        return true;
    }

    /**
     * Validates the password by setting up the provider and, if necessary,
     * loading the available applications.
     *
     * @param {string} password - The inputted password.
     * @param {ConfigAnswers} answers - The configuration answers provided by the user.
     * @returns An error message if validation fails, or true if the system selection is valid.
     */
    private async validatePassword(password: string, answers?: ConfigAnswers): Promise<string | boolean> {
        const validationResult = validateEmptyString(password);
        if (typeof validationResult === 'string') {
            return validationResult;
        }

        if (!answers) {
            return true;
        }

        if (!answers.system || !answers.username) {
            return t('error.pleaseProvideAllRequiredData');
        }

        const options = {
            system: answers.system,
            client: undefined,
            username: answers.username,
            password
        };

        try {
            this.abapProvider = await getConfiguredProvider(options, this.logger);
            const validationResult = await this.handleSystemDataValidation();

            if (typeof validationResult === 'string') {
                return validationResult;
            }

            this.telemetryCollector.startTiming('applicationListLoadingTime');
            this.targetApps = await loadApps(
                this.abapProvider,
                this.isCustomerBase,
                this.supportedProject,
                this.logger
            );
            this.telemetryCollector.setBatch({ numberOfApplications: this.targetApps.length });
            this.telemetryCollector.endTiming('applicationListLoadingTime');
            this.isLoginSuccessful = true;
            return true;
        } catch (e) {
            this.isLoginSuccessful = false;
            return e.message;
        }
    }

    /**
     * Validates the system selection by setting up the provider and, if necessary,
     * loading the available applications.
     *
     * @param {string} system - The selected system.
     * @returns An error message if validation fails, or true if the system selection is valid.
     */
    private async validateSystem(system: string): Promise<string | boolean> {
        const validationResult = validateEmptyString(system);
        if (typeof validationResult === 'string') {
            return validationResult;
        }

        try {
            this.targetApps = [];
            this.flexUICapability = undefined;
            this.selectedProjectType = undefined;
            this.selectedSystemType = undefined;
            this.supportedProject = undefined;
            this.systemAdditionalMessage = undefined;
            const options = {
                system,
                client: undefined
            };
            this.abapProvider = await getConfiguredProvider(options, this.logger);
            this.isAuthRequired = await isAuthRequired(system, this.logger);

            if (this.isAuthRequired && !isAppStudio() && (await this.systemLookup.isBasicAuthConfigured(system))) {
                // In VSCode we display the credentials prompts in case the system is configured with
                // invalid credentials + a warning suggesting the user to check the credentials. In BAS
                // we do to show the prompts for credentials, the generator stop with a validation error
                // suggesting to check the destination configuration in BTP. This will make the ADP generator
                // consistent with the Fiori generator in this use case.
                this.systemAdditionalMessage = {
                    message: t('warnings.authenticationFailedUpdateCredentialsMessage'),
                    severity: Severity.information
                };
            }

            if (this.isAuthRequired) {
                return true;
            }

            const validationResult = await this.handleSystemDataValidation();

            if (typeof validationResult === 'string') {
                return validationResult;
            }

            this.telemetryCollector.startTiming('applicationListLoadingTime');
            this.targetApps = await loadApps(
                this.abapProvider,
                this.isCustomerBase,
                this.supportedProject,
                this.logger
            );
            this.telemetryCollector.setBatch({ numberOfApplications: this.targetApps.length });
            this.telemetryCollector.endTiming('applicationListLoadingTime');

            return true;
        } catch (e) {
            return e.message;
        }
    }

    /**
     * Validates the selected application to ensure it is supported.
     *
     * @param {SourceApplication} app - The application to validate.
     * @returns {Promise<boolean | string>} True if the application is valid, otherwise an error message.
     */
    private async validateAppData(app: SourceApplication): Promise<boolean | string> {
        this.logger.debug(`Validating application data for app with id: ${app.id}`);
        try {
            // Reset the flag when we are selecting a new application from the list.
            this.isApplicationSupported = false;
            const sourceManifest = new SourceManifest(this.abapProvider, app.id, this.logger);
            const isSupported = await isAppSupported(this.abapProvider, app.id, this.logger);

            if (isSupported) {
                this.appManifest = await sourceManifest.getManifest();
                this.validateManifest();
                this.evaluateAppSupport(app);
            }
            this.isApplicationSupported = true;
        } catch (e) {
            this.logger.debug(`Application validation failed. Reason: ${e.message}`);
            return e.message;
        }

        return true;
    }

    /**
     * Evaluate if the application version supports certain features.
     *
     * @param {SourceApplication} application - The application data.
     */
    private evaluateAppSupport(application: SourceApplication): void {
        const isFullSupport = !!this.systemVersion && !isFeatureSupportedVersion('1.96.0', this.systemVersion);
        const isPartialSupport =
            !!this.systemVersion && isFullSupport && isFeatureSupportedVersion('1.90.0', this.systemVersion);

        this.setSupportFlags(application, isFullSupport, isPartialSupport);
    }

    /**
     * Fetches the system type, supported project type and the UI flexibility information.
     *
     * @returns A promise that resolves when system data is fetched.
     */
    private async loadSystemData(): Promise<void> {
        this.logger.info(`Try to load system data.`);
        try {
            // Do not include the ato settings retreival in the parallel calls because we need to first login
            // before executing any other call. A provider works like this - with the first api call it authenticates the user.
            this.logger.info(`Try to determine system type.`);
            this.selectedSystemType = (await this.provider.isAbapCloud()) ? SystemType.CLOUD_READY : SystemType.ON_PREM;
            this.logger.info(`selectedSystemType: ${this.selectedSystemType}`);
            const [supportedProject, flexUICapability] = await Promise.all([
                getSupportedProject(this.abapProvider, this.logger),
                getFlexUICapability(this.abapProvider, this.isCustomerBase, this.logger)
            ]);

            this.supportedProject = supportedProject;
            this.flexUICapability = flexUICapability;

            // Set selected project type based on the supported project.
            if (this.supportedProject === SupportedProject.CLOUD_READY) {
                this.selectedProjectType = AdaptationProjectType.CLOUD_READY;
            } else if (this.supportedProject === SupportedProject.ON_PREM) {
                this.selectedProjectType = AdaptationProjectType.ON_PREMISE;
            } else if (
                this.supportedProject === SupportedProject.CLOUD_READY_AND_ON_PREM &&
                isInternalFeaturesSettingEnabled()
            ) {
                this.selectedProjectType = AdaptationProjectType.ON_PREMISE;
            }
        } catch (error) {
            this.handleSystemError(error);
        }
    }

    /**
     * Fetches and processes SAPUI5 version data from the system and public sources.
     *
     * @returns {Promise<void>} A promise that resolves once all version data is loaded and assigned.
     */
    private async loadUI5Versions(): Promise<void> {
        let version: string | undefined;
        this.logger.info(`Try to loadUI5Versions.`);
        try {
            version = await getSystemUI5Version(this.abapProvider, this.logger);
            this.logger.info(`version: ${version}`);
        } catch (error) {
            this.logger.debug(`Could not fetch the system UI5 version: ${error.message}.`);
        }

        this.systemVersion = checkSystemVersionPattern(version);
        this.publicVersions = await fetchPublicVersions(this.logger);
        this.ui5Versions = await getRelevantVersions(version, this.isCustomerBase, this.publicVersions, this.logger);
    }

    /**
     * Handles the fetching and validation of system data.
     *
     * @returns {Promise<boolean | string>} True if successful, or an error message if an error occurs.
     */
    private async handleSystemDataValidation(): Promise<boolean | string> {
        this.logger.info(`Starting system validation.`);
        try {
            await this.loadSystemData();
            await this.loadUI5Versions();

            if (!this.isCustomerBase && this.selectedProjectType === AdaptationProjectType.CLOUD_READY) {
                return t('error.cloudSystemsForInternalUsers');
            }

            return true;
        } catch (e) {
            if (isAxiosError(e) && e.config) {
                this.logger.error(`Failed for request URL: ${e.config.url}`);
            }
            this.logger.error(`Validating system failed. Reason: ${e.message}`);
            return e.message;
        }
    }

    /**
     * Handles errors that occur while fetching system information, setting default values and rethrowing if necessary.
     *
     * @param {Error} error - The error encountered during the system info fetch.
     */
    private handleSystemError(error: Error): void {
        this.logger.debug(`Failed to fetch system information. Reason: ${error.message}`);
        if (isAxiosError(error)) {
            if (error.response?.status === 401 || error.response?.status === 403) {
                throw new Error(`Authentication error: ${error.message}`);
            }

            if (error.response?.status === 405 || error.response?.status === 404) {
                // Handle the case where the API is not available and continue to standard onPremise flow
                this.selectedProjectType = AdaptationProjectType.ON_PREMISE;
                return;
            }
        }
        throw error;
    }

    /**
     * Validates the selected application for adaptation projects, checking for specific support flags
     * and validating the application manifest.
     *
     * @returns {void} Returns when validation is complete.
     */
    private validateManifest(): void {
        if (!this.appManifest) {
            throw new Error(t('error.manifestCouldNotBeValidated'));
        }

        const ui5 = this.appManifest?.['sap.ui5'];
        if (ui5?.flexEnabled === false) {
            throw new Error(t('error.appDoesNotSupportFlexibility'));
        }
    }

    /**
     * Validates the project type prompt.
     *
     * @param {AdaptationProjectType} projectType - The selected project type.
     * @param {SourceApplication} application - The selected application.
     * @returns {Promise<string|boolean>} A promise that resolves to true if valid, or an error message string if validation fails.
     */
    private async validateProjectTypePrompt(
        projectType: AdaptationProjectType,
        application: SourceApplication
    ): Promise<boolean | string> {
        this.selectedProjectType = projectType;

        const appValidationResult = await this.validateAppPrompt(application);
        if (typeof appValidationResult === 'string') {
            return appValidationResult;
        }

        return true;
    }

    /**
     * Sets the support flags for given application.
     *
     * @param {SourceApplication} application - The application to validate.
     * @param {boolean} isFullSupport - Flag to check for full AdpOverAdp support.
     * @param {boolean} isPartialSupport - Flag to check for partial AdpOverAdp support.
     * @returns {void} Returns when flags are set.
     */
    private setSupportFlags(application: SourceApplication, isFullSupport: boolean, isPartialSupport: boolean): void {
        this.isSupported = !(isFullSupport && application.fileType === 'appdescr_variant');
        this.isPartiallySupported = isPartialSupport && application.fileType === 'appdescr_variant';
        this.isV4AppInternalMode = isV4Application(this.appManifest) && !this.isCustomerBase;
        this.containsSyncViews = isSyncLoadedView(this.appManifest?.['sap.ui5']);
    }

    /**
     * Checks if the application is a released app on a mixed system that requires
     * explicit project type selection by the user.
     *
     * @param {SourceApplication} application - The selected application.
     * @returns {boolean} True if the application is released on a mixed system.
     */
    private isReleasedAppOnMixedSystem(application: SourceApplication | undefined): boolean {
        return (
            application?.cloudDevAdaptationStatus === this.CLOUD_DEV_ADP_STATUS_RELEASED &&
            this.supportedProject === SupportedProject.CLOUD_READY_AND_ON_PREM
        );
    }

    /**
     * Checks if the application is a classic (non-released) app on a mixed system
     * that should default to on-premise project type.
     *
     * @param {SourceApplication} application - The selected application.
     * @returns {boolean} True if the application is classic on a mixed system.
     */
    private isClassicAppOnMixedSystem(application: SourceApplication | undefined): boolean {
        return (
            this.supportedProject === SupportedProject.CLOUD_READY_AND_ON_PREM &&
            application?.cloudDevAdaptationStatus === ''
        );
    }

    /**
     * Determines the project type prompt visibility. In case the user is external,
     * the selected application is released and the system is mixed the prompt need to be visible.
     *
     * @param {SourceApplication} application - The selected application.
     * @returns {boolean} True if the project type must be displayed.
     */
    private shouldDisplayProjectTypePrompt(application: SourceApplication | undefined): boolean {
        return !isInternalFeaturesSettingEnabled() && this.isReleasedAppOnMixedSystem(application);
    }

    /**
     * Determines the project type classic label visibility. In case the user is external,
     * the selected application is NOT released and the system is mixed the label need to be visible.
     *
     * @param {SourceApplication} application - The selected application.
     * @returns {boolean} True if the project type classic label must be displayed.
     */
    private shouldDisplayProjectTypeClassicLabel(application: SourceApplication | undefined): boolean {
        return !isInternalFeaturesSettingEnabled() && this.isClassicAppOnMixedSystem(application);
    }
}
