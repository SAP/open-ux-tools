import type Generator from 'yeoman-generator';
import type { AppWizard } from '@sap-devx/yeoman-ui-types';
import type { VSCodeInstance, TelemetryData, LogWrapper } from '@sap-ux/fiori-generator-shared';
import type { ManifestNamespace } from '@sap-ux/project-access';
import type { FLPConfigPromptOptions } from '@sap-ux/flp-config-inquirer';

export interface FlpConfigOptions extends Generator.GeneratorOptions {
    /**
     * VSCode instance
     */
    vscode?: VSCodeInstance;
    /**
     * AppWizard instance
     */
    appWizard?: AppWizard;
    /**
     * Whether the generator is launched as a subgenerator
     */
    launchFlpConfigAsSubGenerator?: boolean;
    /**
     * Path to the application root where the Fiori launchpad configuration will be added.
     */
    appRootPath?: string;
    /**
     * Skips the prompting phase
     */
    skipPrompt?: boolean;
    /**
     * FLP configuration answers
     */
    inboundConfig: Partial<ManifestNamespace.Inbound[string]>;
    /**
     * Value to prefill the Title prompt with, e.g. the application title when the manifest does not exist yet.
     * If the answer is left unchanged, no inbound title is written and the launchpad falls back to `sap.app/title`.
     * Not used when `skipPrompt` is set.
     */
    prefillTitle?: string;
    /**
     * Option to force the conflicter property of the yeoman environment (prevents additional prompt for overwriting files)
     */
    force?: boolean;
    /**
     * Telemetry data to be send after deployment configuration has been added
     */
    telemetryData?: TelemetryData;
    /**
     * Option to overwrite existing configuration without prompting
     */
    overwrite?: boolean;
    /**
     * Data which may be passed from external sources e.g extensions like Application modeler
     */
    data?: {
        /**
         * Path to the application root where the Fiori launchpad configuration will be added.
         */
        appRootPath?: string;
    };
    /**
     * Logger instance
     */
    logWrapper?: LogWrapper;
    /**
     * FLP configuration inqurier prompt options
     */
    inquirerPromptOptions?: FLPConfigPromptOptions;
}
