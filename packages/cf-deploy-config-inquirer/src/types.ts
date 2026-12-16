import type { AutocompleteSource, CommonPromptOptions, YUIQuestion } from '@sap-ux/inquirer-common';

/**
 * Enum defining prompt names for Cloud Foundry (CF) deployment configuration.
 *
 * N.B. as these prompts are merged with ABAP prompts (see `promptNames` in packages/abap-deploy-config-inquirer/src/types.ts),
 * ensure that the names are unique across both files.
 */
export enum promptNames {
    /** The prompt to specify the destination name for CF deployment. */
    destinationName = 'destinationName',
    /** The prompt to specify if a managed app router should be added to the deployment. */
    addManagedAppRouter = 'addManagedAppRouter',
    /** The prompt for confirming cf config overwrite. */
    overwriteCfConfig = 'overwriteCfConfig',
    /** The prompt for confirming the router type. */
    routerType = 'routerType'
}

/**
 * Enum defining prompt names for Application Router configuration.
 */
export enum appRouterPromptNames {
    /* The prompt to specify the MTA path to the MTA folder. */
    mtaPath = 'mtaPath',
    /* The prompt to specify the MTA ID. */
    mtaId = 'mtaId',
    /* The prompt to specify the MTA description. */
    mtaDescription = 'mtaDescription',
    /* The prompt to specify the MTA version. */
    mtaVersion = 'mtaVersion',
    /* Prompt for selecting the type of Application Router (standard or managed) */
    routerType = 'routerType',
    /* Prompt for selecting the Connectivity service */
    addConnectivityService = 'addConnectivityService',
    /* Prompt for selecting abap service binding*/
    addABAPServiceBinding = 'addABAPServiceBinding',
    /* Prompt for selecting the ABAP environments */
    abapServiceProvider = 'abapServiceProvider'
}

/**
 * Configuration options for the 'destinationName' prompt used in deployment settings.
 */
export type DestinationNamePromptOptions = {
    /** Default value to suggest for the destination name. */
    defaultValue: string;
    /** Flag to indicate if a hint message should be shown to indicate the app router is configured.*/
    hint?: boolean;
    /**
     * List of additional destination choices available for the prompt.
     * - In BAS environments, this list will be appended to BTP destination options.
     * - If `additionalChoiceList` is provided and the environment is VS Code,
     *   the prompt will render as a list, allowing users to select from the provided choices instead of input.
     */
    additionalChoiceList?: CfSystemChoice[];
    /**
     * Indicates BTP destination list choices should be available for the prompt.
     * If `addBTPDestinationList` is set to true, the prompt will include BTP destination choices else it will not.
     * By default, this is set to true.
     */
    addBTPDestinationList?: boolean;
    /**
     * Flag to indicate if the destination prompt should use auto completion
     */
    useAutocomplete?: boolean;
};

/**
 * Configuration options for the 'destinationName' prompt used in deployment settings.
 */
export type DestinationRouterPromptOptions = {
    /** Default value */
    defaultValue: string;
    /** Flag to indicate if a hint message should be shown to indicate the app router is configured.*/
    hint?: boolean;
    routerType?: RouterModuleType[];
};

type cfDeployConfigPromptOptions = {
    [promptNames.destinationName]: DestinationNamePromptOptions & CommonPromptOptions;
    [promptNames.addManagedAppRouter]: CommonPromptOptions;
    [promptNames.overwriteCfConfig]: CommonPromptOptions;
    [promptNames.routerType]: CommonPromptOptions;
};

/**
 * Configuration options for CF deployment prompts.
 */
export type CfDeployConfigPromptOptions = Partial<cfDeployConfigPromptOptions>;

/**
 * Used to determine if a prompt should be shown for the CF App Router generator.
 */
type appRouterPromptsHide = Partial<
    Record<
        | appRouterPromptNames.mtaId
        | appRouterPromptNames.mtaDescription
        | appRouterPromptNames.mtaVersion
        | appRouterPromptNames.routerType
        | appRouterPromptNames.addABAPServiceBinding
        | appRouterPromptNames.addConnectivityService,
        boolean
    >
>;

/**
 * Configuration options for CF App Router deployment prompts.
 */
export type CfAppRouterDeployConfigPromptOptions = Record<appRouterPromptNames.mtaPath, string> &
    Partial<appRouterPromptsHide>;

/**
 * Represents a question in the CF deployment configuration.
 * Extends `YUIQuestion` with an optional type-ahead `source` for the `autocomplete` arm.
 */
export type CfDeployConfigQuestions = YUIQuestion<CfDeployConfigAnswers> & AutocompleteSource<CfDeployConfigAnswers>;

/**
 * Represents a question in the CF deployment configuration.
 * Extends `YUIQuestion` with an optional type-ahead `source` for the `autocomplete` arm.
 */
export type CfDeployConfigRouterQuestions = YUIQuestion<CfDeployConfigRouterAnswers> &
    AutocompleteSource<CfDeployConfigRouterAnswers>;

export type CfAppRouterDeployConfigQuestions = YUIQuestion<CfAppRouterDeployConfigAnswers>;

/**
 * User responses for CF deployment configuration.
 */
export interface CfDeployConfigAnswers {
    /** The selected Cloud Foundry destination. */
    destinationName?: string;
    /** Indicates whether the user opted to include a managed application router. */
    addManagedAppRouter?: boolean;
    /** Indicates whether the user opted to overwrite the destination. */
    overwrite?: boolean;
    /** The answer to the overwrite prompt, which is named `overwriteCfConfig`. */
    overwriteCfConfig?: boolean;
    /** Indicates whether the user opted to include the router type. */
    routerType?: RouterModuleType;
}

/**
 * User responses for CF deployment configuration with Router type.
 */
export interface CfDeployConfigRouterAnswers extends Omit<CfDeployConfigAnswers, 'addManagedAppRouter'> {
    routerType?: RouterModuleType;
}

/**
 * Defines the types of router modules for the Application Router configuration.
 */
export const RouterModuleType = {
    Standard: 'standard',
    Managed: 'managed',
    AppFront: 'appFront'
} as const;

export type RouterModuleType = (typeof RouterModuleType)[keyof typeof RouterModuleType];

/**
 * Interface representing the configuration for MTA.
 * Includes properties for identifying and describing the MTA.
 */
export interface MtaConfig {
    /* The MTA ID. */
    mtaId: string;
    /* The path to the MTA project. */
    mtaPath: string;
    /* The MTA description. */
    mtaDescription?: string;
    /* The MTA version. */
    mtaVersion?: string;
}

/*
 * Interface representing the answers provided during the application router deployment configuration.
 */
export interface CfAppRouterDeployConfigAnswers extends MtaConfig {
    /* The type of router to be used for the application. */
    routerType: RouterModuleType;
    /* The selected connectivity service for the application router. */
    addConnectivityService?: boolean;
    /* Option to use abap Service Binding for the application router. */
    addABAPServiceBinding?: boolean;
    /* The selected abap environment for the application router. */
    abapServiceProvider?: {
        label?: string;
        service?: string;
    };
}

/**
 * Interface for selectable system choices within prompts.
 */
export interface CfSystemChoice {
    /** Display name of the system choice. */
    name: string;
    /** Value associated with the system choice. */
    value: string;
    /** Flag indicating if the system choice is an SCP destination. */
    scp?: boolean;
    /** URL associated with the system choice. */
    url?: string;
    /** Flag indicating if the destination is a full URL destination. */
    isFullUrl?: boolean;
}
