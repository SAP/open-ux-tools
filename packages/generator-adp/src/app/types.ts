import type { BaseOptions } from 'yeoman-generator';
import type { AppWizard, Prompts as YeomanUiSteps } from '@sap-devx/yeoman-ui-types';
import type { IVSCodeExtLogger, LogLevel } from '@vscode-logging/logger';

import type { YUIQuestionBase, YUIQuestion } from '@sap-ux/inquirer-common';
import type { Manifest } from '@sap-ux/project-access';
import type { LogWrapper, TelemetryData } from '@sap-ux/fiori-generator-shared';
import type { AdaptationDescriptor, AdaptationProjectType, KeyUserChangeContent } from '@sap-ux/axios-extension';
import type { AttributesAnswers, ConfigAnswers, FlexLayer, AppRouterType } from '@sap-ux/adp-tooling';

export type AdpGeneratorOptions = BaseOptions & {
    /**
     * VSCode instance
     */
    vscode?: unknown;
    /**
     * Option to force the conflicter property of the yeoman environment (prevents additional prompt for overwriting files)
     */
    force?: boolean;
    /**
     * AppWizard instance
     */
    appWizard?: AppWizard;
    /**
     * Telemetry data to be send after deployment configuration has been added
     */
    telemetryData?: TelemetryData;
    /**
     * A boolean flag indicating whether node_modules should be installed after project generation.
     */
    shouldInstallDeps?: boolean;
    /**
     * VSCode extension logger
     */
    logger?: IVSCodeExtLogger;
    /**
     * Log level used for CLI logging
     */
    logLevel?: LogLevel;
    /**
     * Shared log wrapper instance passed from a parent generator
     */
    logWrapper?: LogWrapper;
};

/**
 * Enumeration of prompt names used in the configuration.
 */
export enum configPromptNames {
    system = 'system',
    systemValidationCli = 'systemValidationCli',
    username = 'username',
    password = 'password',
    storeCredentials = 'storeCredentials',
    projectType = 'projectType',
    projectTypeCli = 'projectTypeCli',
    projectTypeClassicLabel = 'projectTypeClassicLabel',
    application = 'application',
    appValidationCli = 'appValidationCli',
    fioriId = 'fioriId',
    ach = 'ach',
    shouldCreateExtProject = 'shouldCreateExtProject'
}

/**
 * The question type specific to configuration prompts.
 */
/**
 * The configuration answers as the prompts see them. The CLI validation questions and the label do not
 * produce an answer; they are declared only so their names are keys of the answers.
 */
export interface ConfigPromptAnswers extends ConfigAnswers {
    [configPromptNames.systemValidationCli]?: never;
    [configPromptNames.projectTypeCli]?: never;
    [configPromptNames.projectTypeClassicLabel]?: never;
    [configPromptNames.appValidationCli]?: never;
}

export type ConfigQuestion = YUIQuestion<ConfigPromptAnswers> | YUIQuestionBase<ConfigPromptAnswers>;

/**
 * Options for individual prompts.
 */
export interface SystemPromptOptions {
    default?: string;
    hide?: boolean;
}

export interface CliValidationPromptOptions {
    hide?: boolean;
}

export interface UsernamePromptOptions {
    hide?: boolean;
}

export interface PasswordPromptOptions {
    hide?: boolean;
}

export interface StoreCredentialsPromptOptions {
    hide?: boolean;
}

export interface ProjectTypePromptOptions {
    default?: string;
    hide?: boolean;
}

export interface ProjectTypeClassicLabelPromptOptions {
    hide?: boolean;
}

export interface ApplicationPromptOptions {
    default?: string;
    hide?: boolean;
}

export interface FioriIdPromptOptions {
    hide?: boolean;
}

export interface AchPromptOptions {
    hide?: boolean;
}

export interface ShouldCreateExtProjectPromptOptions {
    hide?: boolean;
    isExtensibilityExtInstalled?: boolean;
}

/**
 * Options for the configuration inquirer & the prompts.
 */
export type ConfigPromptOptions = Partial<{
    [configPromptNames.system]: SystemPromptOptions;
    [configPromptNames.systemValidationCli]: CliValidationPromptOptions;
    [configPromptNames.username]: UsernamePromptOptions;
    [configPromptNames.password]: PasswordPromptOptions;
    [configPromptNames.storeCredentials]: StoreCredentialsPromptOptions;
    [configPromptNames.projectType]: ProjectTypePromptOptions;
    [configPromptNames.projectTypeCli]: CliValidationPromptOptions;
    [configPromptNames.projectTypeClassicLabel]: ProjectTypeClassicLabelPromptOptions;
    [configPromptNames.application]: ApplicationPromptOptions;
    [configPromptNames.appValidationCli]: CliValidationPromptOptions;
    [configPromptNames.fioriId]: FioriIdPromptOptions;
    [configPromptNames.ach]: AchPromptOptions;
    [configPromptNames.shouldCreateExtProject]: ShouldCreateExtProjectPromptOptions;
}>;

export enum attributePromptNames {
    projectName = 'projectName',
    title = 'title',
    namespace = 'namespace',
    targetFolder = 'targetFolder',
    ui5Version = 'ui5Version',
    ui5ValidationCli = 'ui5ValidationCli',
    enableTypeScript = 'enableTypeScript',
    addDeployConfig = 'addDeployConfig',
    addFlpConfig = 'addFlpConfig',
    importKeyUserChanges = 'importKeyUserChanges'
}

/**
 * The attributes answers as the prompts see them. The CLI validation question does not produce an
 * answer; it is declared only so its name is a key of the answers.
 */
export interface AttributesPromptAnswers extends AttributesAnswers {
    [attributePromptNames.ui5ValidationCli]?: never;
}

export type AttributesQuestion = YUIQuestion<AttributesPromptAnswers> | YUIQuestionBase<AttributesPromptAnswers>;

export interface ProjectNamePromptOptions {
    hide?: boolean;
}

export interface ApplicationTitlePromptOptions {
    default?: string;
    hide?: boolean;
}

export interface NamespacePromptOptions {
    default?: string;
    hide?: boolean;
}

export interface TargetFolderPromptOptions {
    default?: string;
    hide?: boolean;
}

export interface UI5VersionPromptOptions {
    default?: string;
    hide?: boolean;
}

export interface EnableTypeScriptPromptOptions {
    hide?: boolean;
}

export interface AddDeployConfigPromptOptions {
    hide?: boolean;
}

export interface AddFlpConfigPromptOptions {
    hide?: boolean;
    hasBaseAppInbounds?: boolean;
}

export interface ImportKeyUserChangesPromptOptions {
    hide?: boolean;
    default?: boolean;
}

export type AttributePromptOptions = Partial<{
    [attributePromptNames.projectName]: ProjectNamePromptOptions;
    [attributePromptNames.title]: ApplicationTitlePromptOptions;
    [attributePromptNames.namespace]: NamespacePromptOptions;
    [attributePromptNames.targetFolder]: TargetFolderPromptOptions;
    [attributePromptNames.ui5Version]: UI5VersionPromptOptions;
    [attributePromptNames.ui5ValidationCli]: CliValidationPromptOptions;
    [attributePromptNames.enableTypeScript]: EnableTypeScriptPromptOptions;
    [attributePromptNames.addDeployConfig]: AddDeployConfigPromptOptions;
    [attributePromptNames.addFlpConfig]: AddFlpConfigPromptOptions;
    [attributePromptNames.importKeyUserChanges]: ImportKeyUserChangesPromptOptions;
}>;

export type KeyUserImportQuestion = YUIQuestion<KeyUserImportAnswers> | YUIQuestionBase<KeyUserImportAnswers>;

/**
 * Enumeration of prompt names used in the key-user import.
 */
export enum keyUserPromptNames {
    keyUserSystem = 'keyUserSystem',
    keyUserSystemValidationCli = 'keyUserSystemValidationCli',
    keyUserUsername = 'keyUserUsername',
    keyUserPassword = 'keyUserPassword',
    keyUserAdaptation = 'keyUserAdaptation',
    keyUserAdaptationValidationCli = 'keyUserAdaptationValidationCli',
    keyUserRestrictedViewsLabel = 'keyUserRestrictedViewsLabel'
}

export interface KeyUserSystemPromptOptions {
    default?: string;
    hide?: boolean;
}

export interface KeyUserUsernamePromptOptions {
    default?: string;
    hide?: boolean;
}

export interface KeyUserPasswordPromptOptions {
    default?: string;
    hide?: boolean;
}

export interface KeyUserAdaptationPromptOptions {
    default?: string;
    hide?: boolean;
}

export interface KeyUserRestrictedViewsLabelPromptOptions {
    hide?: boolean;
}

/**
 * Options for the key-user import inquirer & the prompts.
 */
export type KeyUserImportPromptOptions = Partial<{
    [keyUserPromptNames.keyUserSystem]: KeyUserSystemPromptOptions;
    [keyUserPromptNames.keyUserSystemValidationCli]: CliValidationPromptOptions;
    [keyUserPromptNames.keyUserUsername]: KeyUserUsernamePromptOptions;
    [keyUserPromptNames.keyUserPassword]: KeyUserPasswordPromptOptions;
    [keyUserPromptNames.keyUserAdaptation]: KeyUserAdaptationPromptOptions;
    [keyUserPromptNames.keyUserAdaptationValidationCli]: CliValidationPromptOptions;
    [keyUserPromptNames.keyUserRestrictedViewsLabel]: KeyUserRestrictedViewsLabelPromptOptions;
}>;

export interface KeyUserImportAnswers {
    keyUserSystem: string;
    keyUserUsername?: string;
    keyUserPassword?: string;
    keyUserAdaptation: AdaptationDescriptor;
    /** The CLI validation questions and the label do not produce an answer; they are declared only so their names are keys. */
    [keyUserPromptNames.keyUserSystemValidationCli]?: never;
    [keyUserPromptNames.keyUserAdaptationValidationCli]?: never;
    [keyUserPromptNames.keyUserRestrictedViewsLabel]?: never;
}

export enum targetEnvPromptNames {
    targetEnv = 'targetEnv'
}

export const TargetEnv = { ABAP: 'ABAP', CF: 'CF' } as const;

export type TargetEnv = (typeof TargetEnv)[keyof typeof TargetEnv];

export type TargetEnvAnswers = { targetEnv: TargetEnv };

export type TargetEnvQuestion = YUIQuestion<TargetEnvAnswers>;

/**
 * MTA project mode selected on the CF Project Path page.
 * `New` scaffolds a new MTA project folder; `Existing` reuses an existing MTA project.
 */
export const MtaMode = { New: 'new', Existing: 'existing' } as const;

export type MtaMode = (typeof MtaMode)[keyof typeof MtaMode];

export type ProjectLocationAnswers = {
    /**
     * Whether to create a new MTA project or use an existing one.
     */
    mtaMode?: MtaMode;
    /**
     * The MTA project ID/name to create (new-MTA mode only).
     */
    mtaId?: string;
    /**
     * The selected folder: the parent dir (new mode) or the MTA root (existing mode).
     */
    projectLocation: string;
};

export enum cfLoginPromptNames {
    cfLoggedInMainMessage = 'cfLoggedInMainMessage',
    cfLoggedApiEndpointMessage = 'cfLoggedApiEndpointMessage',
    cfLoggedInOrganizationMessage = 'cfLoggedInOrganizationMessage',
    cfLoggedInSpaceMessage = 'cfLoggedInSpaceMessage',
    cfLoggedInEndingMessage = 'cfLoggedInEndingMessage',
    cfExternalLogin = 'cfExternalLogin',
    cfExternalLoginSuccessMessage = 'cfExternalLoginSuccessMessage'
}

export type CFLoginAnswers = {
    [K in cfLoginPromptNames]?: string;
};

export type CFLoginQuestion = YUIQuestion<CFLoginAnswers>;

export interface ExtensionProjectData {
    destination: {
        name: string;
        basUsage: string | undefined;
        host: string | undefined;
        sapClient: string | undefined;
    };
    username: string;
    password: string;
    applicationNS: string;
    applicationName: string;
    userUI5Ver: string;
    BSPUrl: string;
    namespace: string;
}

/**
 * CLI JSON for the adaptation project generator (ABAP target).
 *
 * When `id` is set, `{tmpdir}/{id}.txt` may also be loaded (see `readJsonInputFile`).
 */
export interface JsonInput {
    /**
     * Orchestrator correlation id. Keys the result file and `{tmpdir}/{id}.txt`.
     */
    id?: string;
    /**
     * Target environment. Absent is treated as `ABAP` for backwards compatibility.
     */
    targetEnv?: typeof TargetEnv.ABAP;
    system: string;
    client?: string;
    username?: string;
    password?: string;
    application: string;
    applicationTitle?: string;
    targetFolder?: string;
    projectName?: string;
    namespace?: string;
    projectType?: AdaptationProjectType;
}

/**
 * CLI JSON for the adaptation project generator (Cloud Foundry target).
 *
 * Selected by `targetEnv: 'CF'`. The `application` field carries the CF base-app id, matched within
 * the apps discovered for the given service instance. A `serviceInstanceName` is always required.
 */
export interface CfJsonInput {
    /**
     * Orchestrator correlation id. Keys the result file.
     */
    id?: string;
    /**
     * Target environment discriminator. Always `CF` for this shape.
     */
    targetEnv: typeof TargetEnv.CF;
    /**
     * CF base-app id to adapt. Matched against the apps discovered for the business service.
     */
    application: string;
    /**
     * Title for the generated adaptation project.
     */
    applicationTitle?: string;
    /**
     * Name of the live CF service instance to connect to and extend. Always required; identifies the
     * service whose apps are discovered and that is bound into the generated project.
     */
    serviceInstanceName: string;
    /**
     * Approuter type to configure. When omitted, inherits the existing MTA router type or defaults
     * to the managed HTML5 application runtime for a new MTA.
     */
    approuter?: AppRouterType;
    /**
     * Optional business solution name (reuse library prefix).
     */
    businessSolutionName?: string;
    /**
     * Whether to scaffold a new MTA (`new`) or reuse an existing one (`existing`). Defaults to `existing`.
     */
    mtaMode?: MtaMode;
    /**
     * The MTA project id/name to create (new-MTA mode only).
     */
    mtaId?: string;
    /**
     * For `existing` MTA mode, the absolute path to the MTA root (the folder containing `mta.yaml`).
     * For `new` MTA mode, the parent folder the new MTA folder is created in.
     */
    targetFolder?: string;
    /**
     * Name of the generated adaptation project (sub-module) folder.
     */
    projectName?: string;
    /**
     * Namespace for the generated adaptation project.
     */
    namespace?: string;
}

/**
 * Base-app values required to build the CF writer config, sourced either from the interactive
 * `CFServicesPrompter` or from the headless JSON discovery.
 */
export interface CfArtifactInputs {
    /**
     * The base app manifest.
     */
    manifest?: Manifest;
    /**
     * HTML5 repo runtime service instance GUID.
     */
    html5RepoRuntimeGuid?: string;
    /**
     * Business service instance GUID.
     */
    serviceInstanceGuid?: string;
    /**
     * Backend URLs derived from the service keys.
     */
    backendUrls?: string[];
    /**
     * OAuth paths extracted from the base app's xs-app.json.
     */
    oauthPaths?: string[];
}

/**
 * Extra JSON from `{tmpdir}/{id}.txt`. BAS writes a `.txt` file whose contents are JSON.
 * Currently `keyUserChanges` only; extra fields are allowed.
 */
export interface JsonInputFile {
    keyUserChanges?: KeyUserChangeContent[];
}

export enum SystemType {
    CLOUD_READY = 'cloudReady',
    ON_PREM = 'onPremise'
}
export interface OptionalPromptsConfig {
    projectType?: AdaptationProjectType;
    systemType?: SystemType;
    layer: FlexLayer;
    ui5Versions: string[];
    isVersionDetected: boolean;
    prompts: YeomanUiSteps;
    isCfEnv?: boolean;
}
