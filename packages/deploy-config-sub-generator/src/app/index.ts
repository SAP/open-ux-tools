import dotenv from 'dotenv';
import { basename, dirname, join } from 'node:path';
import { getMtaPath, findCapProjectRoot, getAppType } from '@sap-ux/project-access';
import {
    bail,
    DeploymentGenerator,
    ErrorHandler,
    TargetName,
    getExtensionGenPromptOpts
} from '@sap-ux/deploy-config-generator-shared';
import { parseTarget, getYUIDetails } from './utils.js';
import {
    getApiHubOptions,
    getEnvApiHubConfig,
    t,
    generatorNamespace,
    getBackendConfig,
    getSupportedTargets,
    generatorTitle,
    promptNames
} from '../utils/index.js';
import { AppWizard, Prompts } from '@sap-devx/yeoman-ui-types';
import type { AppWizard as AppWizardType, Prompts as PromptsType } from '@sap-devx/yeoman-ui-types';
import { promptDeployConfigQuestions } from './prompting.js';
import { getPromptModule } from '@sap-ux/inquirer-common';
import type { Answers } from '@sap-ux/inquirer-common';
import type { AbapDeployConfigAnswersInternal } from '@sap-ux/abap-deploy-config-sub-generator';
import type { DeployConfigGenerator, DeployConfigOptions, DeployConfigSubGenPromptOptions } from '../types/index.js';
import type { FioriToolsProxyConfigBackend } from '@sap-ux/ui5-config';
import type { VSCodeInstance } from '@sap-ux/fiori-generator-shared';
import type {
    CfDeployConfigAnswers,
    CfDeployConfigOptions,
    ApiHubConfig
} from '@sap-ux/cf-deploy-config-sub-generator';

const deployConfigSubGenNamespace = '@sap-ux/deploy-config-sub-generator';
/**
 * The main deployment configuration generator.
 */
export default class extends DeploymentGenerator implements DeployConfigGenerator {
    declare options: DeployConfigOptions;
    readonly appWizard: AppWizardType;
    readonly prompts: PromptsType;
    readonly genNamespace: string;
    readonly launchStandaloneFromYui: boolean;
    readonly apiHubConfig: ApiHubConfig;
    launchDeployConfigAsSubGenerator: boolean;
    promptOptions?: DeployConfigSubGenPromptOptions;
    vscode: VSCodeInstance;
    cfDestination: string;
    mtaPath?: string;
    backendConfig: FioriToolsProxyConfigBackend;
    isLibrary = false;
    isCap = false;

    target: string | undefined;
    answers?: Answers;

    setPromptsCallback: (fn: object) => void;

    /**
     * Constructor for the deployment config generator.
     *
     * @param args - the arguments passed in
     * @param opts - the options passed in
     */
    constructor(args: string[], opts: DeployConfigOptions) {
        super(args, opts);
        this.appWizard = opts.appWizard ?? AppWizard.create(opts);
        this.genNamespace = opts.namespace;
        this.launchDeployConfigAsSubGenerator = opts.launchDeployConfigAsSubGenerator ?? false;
        this.promptOptions = opts?.subGenPromptOptions;
        this.target = parseTarget(args, opts);
        this.vscode = opts.vscode as VSCodeInstance;

        // Extensions use options.data to pass in the options
        if (this.options.data?.destinationRoot) {
            this.launchStandaloneFromYui = true;
            this.launchDeployConfigAsSubGenerator ||= this.options.data.launchDeployConfigAsSubGenerator ?? false;
            this.options.appRootPath = join(
                dirname(this.options.data.destinationRoot),
                basename(this.options.data.destinationRoot)
            );
            this.options.projectRoot = this.options.data.destinationRoot;
            dotenv.config({ path: join(this.options.data.destinationRoot, '.env'), quiet: true });
        } else {
            if (this.options.projectPath && this.options.projectName) {
                this.options.appRootPath = join(this.options.projectPath, this.options.projectName);
            } else {
                this.options.appRootPath = this.destinationRoot(); // probably in a CLI context
            }
            // Load .env file for api hub config
            dotenv.config({ quiet: true });
            this.apiHubConfig = (this.options.apiHubConfig ?? getEnvApiHubConfig()) as ApiHubConfig;
            this.launchStandaloneFromYui = false;
        }

        // If launched standalone, set the header, title and description
        if (this.launchStandaloneFromYui) {
            this.appWizard.setHeaderTitle(generatorTitle);
            this.prompts = new Prompts(getYUIDetails(this.options.projectRoot));
            this.setPromptsCallback = (fn): void => {
                if (this.prompts) {
                    this.prompts.setCallback(fn);
                }
            };
        }
    }

    /**
     * Initialization phase for deployment configuration.
     */
    public async initializing(): Promise<void> {
        await super.initializing();

        // yeoman-environment v6 `env.lookup` is async; register the root generator before
        // the prompting phase composes its sub generators.
        if (this.rootGeneratorName()) {
            await this.env.lookup({ packagePatterns: [this.rootGeneratorName()] });
        }

        const promptOptions = await getExtensionGenPromptOpts(
            // yeoman-environment v6 `env.create` is async; getExtensionGenPromptOpts only needs its
            // (namespace) => Promise<instance> shape, so narrow the richer v6 signature here.
            this.env.create.bind(this.env) as (namespaceOrPath: string) => Promise<unknown>,
            deployConfigSubGenNamespace,
            this.vscode
        );

        this.promptOptions = {
            ...promptOptions,
            ...this.promptOptions
        };

        const capRoot = await findCapProjectRoot(this.options.appRootPath);
        this.isCap = !!capRoot;
        this.mtaPath = (await getMtaPath(this.options.appRootPath))?.mtaPath;
        if (this.isCap && !this.mtaPath) {
            this.target = TargetName.CF; // when CAP project and no mta.yaml, default to Cloud Foundry
        }
        const appType = await getAppType(this.options.appRootPath);
        const isAdp = appType === 'Fiori Adaptation';
        if (isAdp) {
            this.target = TargetName.ABAP; // Adp projects support only ABAP deployment
            this.launchDeployConfigAsSubGenerator = false;
        }
        this.options.projectRoot = capRoot ?? (this.mtaPath && dirname(this.mtaPath)) ?? this.options.appRootPath;
        ({ backendConfig: this.backendConfig, isLibrary: this.isLibrary } = await getBackendConfig(
            this.fs,
            this.options as DeployConfigOptions,
            this.launchStandaloneFromYui,
            this.options.appRootPath
        ));
        const { destinationName, servicePath } = await getApiHubOptions(this.fs, {
            appPath: this.options.appRootPath,
            servicePath: this.options.appGenServicePath
        });
        this.options.appGenServicePath ||= servicePath ?? '';
        this.cfDestination = destinationName ?? this.options.appGenDestination ?? this.backendConfig?.destination ?? '';
    }

    /**
     * Prompting phase for deployment configuration.
     */
    public async prompting(): Promise<void> {
        const supportedTargets = await getSupportedTargets(
            this.fs,
            this.options.appRootPath,
            this.isCap,
            !!this.mtaPath,
            this.apiHubConfig
        );

        // target may have been passed in from the cli or determined in the init phase
        if (this.target) {
            const checkTarget = supportedTargets.find((t) => t.name === this.target);
            if (!checkTarget) {
                bail(ErrorHandler.unrecognizedTarget(this.target));
            }
        }

        if (!this.target || this.launchDeployConfigAsSubGenerator) {
            // if there is no specified target then prompting will occur
            const { target, answers } = await promptDeployConfigQuestions(
                this.fs,
                this.options as DeployConfigOptions,
                this.prompt.bind(this),
                {
                    launchDeployConfigAsSubGenerator: this.launchDeployConfigAsSubGenerator,
                    launchStandaloneFromYui: this.launchStandaloneFromYui,
                    promptOptions: this.promptOptions,
                    supportedTargets,
                    backendConfig: this.backendConfig,
                    cfDestination: this.cfDestination,
                    isCap: this.isCap,
                    apiHubConfig: this.apiHubConfig,
                    isLibrary: this.isLibrary
                },
                this.target,
                getPromptModule(this.env?.adapter)
            );
            this.target = target;
            this.answers = answers;
        }

        if (this.target) {
            await this._composeWithSubGenerator(this.target, this.answers);
        } else {
            DeploymentGenerator.logger?.debug(t('debug.exit'));
            process.exit(0); // only relevant for CLI
        }
    }

    /**
     * Runs the subgenerator for the chosen target deployment (CF or ABAP).
     * When run as a subgenerator, the answers are passed to the subgenerator as options.
     * Otherwise, the prompting will occur in the subgenerator.
     *
     * @param target - the target deployment
     * @param answers - the answers from the prompting
     */
    private async _composeWithSubGenerator(
        target: string,
        answers?: AbapDeployConfigAnswersInternal | CfDeployConfigAnswers
    ): Promise<void> {
        try {
            const generatorName = target;
            const subGenOpts = this.launchDeployConfigAsSubGenerator
                ? {
                      ...this.options,
                      launchStandaloneFromYui: this.launchStandaloneFromYui,
                      launchDeployConfigAsSubGenerator: true,
                      ...(answers as Answers)
                  }
                : { ...this.options, launchDeployConfigAsSubGenerator: false };

            if (this.apiHubConfig) {
                (subGenOpts as unknown as CfDeployConfigOptions).apiHubConfig = this.apiHubConfig;
            }
            // `composeWith` types its options against the base generator, but the sub-generator is resolved by name, so its own option type is not known here.
            await this.composeWith(
                generatorNamespace(this.genNamespace, generatorName),
                subGenOpts as unknown as Parameters<typeof this.composeWith>[1]
            );
        } catch (error) {
            DeploymentGenerator.logger?.error(error.message);
        }
    }
}

export { promptNames };
export type { DeployConfigOptions, DeployConfigSubGenPromptOptions };
