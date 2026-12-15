import { join } from 'node:path';
import Generator from 'yeoman-generator';
import FlpGenLogger from '../utils/logger.js';
import { AppWizard, Prompts, MessageType } from '@sap-devx/yeoman-ui-types';
import { handleErrorMessage, getExtensionGenPromptOpts } from '@sap-ux/deploy-config-generator-shared';
import { getPrompts, promptNames } from '@sap-ux/flp-config-inquirer';
import { generateInboundNavigationConfig } from '@sap-ux/app-config-writer';
import { FileName, getWebappPath, getI18nPropertiesPaths } from '@sap-ux/project-access';
import { createPropertiesI18nEntries, getPropertiesI18nBundle } from '@sap-ux/i18n';
import { isInternalFeaturesSettingEnabled } from '@sap-ux/feature-toggle';
import {
    sendTelemetry,
    TelemetryHelper,
    isExtensionInstalled,
    YUI_EXTENSION_ID,
    YUI_MIN_VER_FILES_GENERATED_MSG,
    setYeomanEnvConflicterForce
} from '@sap-ux/fiori-generator-shared';
import { extendWithOptions } from '@sap-ux/inquirer-common';
import { generatorTitle, i18nKeySubTitle, i18nKeyTitle } from '../utils/constants.js';
import { t, getPromptOptions, getYUIDetails } from '../utils/index.js';
import { EventName } from '../telemetryEvents/index.js';
import type { FLPConfigAnswers, FLPConfigPromptOptions } from '@sap-ux/flp-config-inquirer';
import type { VSCodeInstance } from '@sap-ux/fiori-generator-shared';
import type { Manifest, ManifestNamespace } from '@sap-ux/project-access';
import type { FlpConfigOptions } from './types.js';
import type { Question } from 'inquirer';
import type { CommonPromptOptions, YUIQuestion } from '@sap-ux/inquirer-common';

const flpConfigSubGenNamespace = '@sap-ux/flp-config-sub-generator';

/**
 * FLP config generator adds an inbound navigation config to an existing manifest.json.
 */
export default class extends Generator {
    private readonly appWizard: AppWizard;
    private readonly vscode?: VSCodeInstance;
    private readonly launchFlpConfigAsSubGenerator: boolean;
    private readonly existingApp: boolean;
    private readonly appRootPath: string;
    private readonly prompts: Prompts;
    private answers: FLPConfigAnswers;
    private abort = false;
    private manifest: Partial<Manifest>;
    private manifestPath: string;
    private promptOptions?: FLPConfigPromptOptions;
    public options: FlpConfigOptions;

    setPromptsCallback: (fn: object) => void;

    /**
     * Constructor for FLP config generator.
     *
     * @param args - arguments passed to the generator
     * @param opts - options passed to the generator
     */
    constructor(args: string | string[], opts: FlpConfigOptions) {
        super(args, opts);

        this.appWizard = opts.appWizard ?? AppWizard.create(opts);
        this.vscode = opts.vscode;
        this.launchFlpConfigAsSubGenerator = opts.launchFlpConfigAsSubGenerator ?? false;
        this.appRootPath = opts.data?.appRootPath ?? opts?.appRootPath ?? this.destinationRoot();
        this.promptOptions = this.options?.inquirerPromptOptions;
        this.options = opts;

        FlpGenLogger.configureLogging(
            this.rootGeneratorName(),
            this.log,
            this.options.logWrapper,
            this.options.logLevel,
            this.options.logger,
            this.vscode
        );

        // If launched standalone, set the header, title and description
        if (!this.launchFlpConfigAsSubGenerator) {
            this.appWizard.setHeaderTitle(generatorTitle);
            this.prompts = new Prompts(getYUIDetails(this.appRootPath));
            this.setPromptsCallback = (fn): void => {
                if (this.prompts) {
                    this.prompts.setCallback(fn);
                }
            };
            this.existingApp = true; // generator is launched standalone so app must exist
        }
    }

    public async initializing(): Promise<void> {
        setYeomanEnvConflicterForce(this.env, this.options.force);

        const extensionPromptOpts = await getExtensionGenPromptOpts(
            this.env.create.bind(this.env),
            flpConfigSubGenNamespace,
            this.vscode
        );

        this.promptOptions = {
            ...extensionPromptOpts,
            ...this.promptOptions
        };

        await TelemetryHelper.initTelemetrySettings({
            consumerModule: {
                name: flpConfigSubGenNamespace,
                version: this.rootGeneratorVersion()
            },
            internalFeature: isInternalFeaturesSettingEnabled(),
            watchTelemetrySettingStore: false
        });

        if (this.existingApp) {
            this.manifestPath = join(await getWebappPath(this.appRootPath), FileName.Manifest);
            this.manifest = this.fs.readJSON(this.manifestPath) as Partial<Manifest> as Manifest;

            if (!this.manifest) {
                handleErrorMessage(this.appWizard, { errorMsg: t('error.noManifest', { path: this.manifestPath }) });
            }
            if (!this.manifest['sap.app']) {
                handleErrorMessage(this.appWizard, { errorMsg: t('error.sapNotDefined') });
            }
        }
    }

    public async prompting(): Promise<void> {
        // FLP answers may already be provided. e.g. headless or LCAP flow.
        if (
            this.launchFlpConfigAsSubGenerator &&
            this.options.inboundConfig?.semanticObject !== undefined &&
            this.options.inboundConfig?.action !== undefined &&
            this.options.skipPrompt
        ) {
            this.answers = {
                overwrite: true,
                semanticObject: this.options.inboundConfig.semanticObject,
                action: this.options.inboundConfig.action,
                // blank title/subTitle must be omitted so the manifest falls back to `sap.app/title`
                title: this.options.inboundConfig.title === '' ? undefined : this.options.inboundConfig.title,
                subTitle: this.options.inboundConfig.subTitle === '' ? undefined : this.options.inboundConfig.subTitle
            };
            return;
        }

        // Get existing inbounds
        let inbounds: ManifestNamespace.Inbound = {};

        if (this.manifest?.['sap.app']?.crossNavigation?.inbounds) {
            inbounds = this.manifest?.['sap.app']?.crossNavigation?.inbounds;
        }

        const silentOverwrite = this.options.overwrite;
        const prefillTitle = await this._getPrefillTitle();
        const promptOptions = getPromptOptions(this.promptOptions);
        let questions: Question[] = (await getPrompts(inbounds, {
            silentOverwrite,
            ...promptOptions,
            ...(prefillTitle && { title: { ...promptOptions.title, default: prefillTitle } })
        })) as Question[];

        if (this.promptOptions) {
            questions = extendWithOptions(
                questions as YUIQuestion[],
                this.promptOptions as Record<string, CommonPromptOptions>
            );
        }

        this.answers = {} as FLPConfigAnswers;

        const answers = await this.prompt(questions);
        if (answers.s4Continue === false || (answers.overwrite === false && !silentOverwrite)) {
            this.abort = true;
            process.exit(0); // only relevant for CLI
        }

        // '' (empty string) and an unchanged prefill are set as undefined, so the manifest falls back to `sap.app/title`
        if (answers.title === '' || (prefillTitle && answers.title?.trim() === prefillTitle.trim())) {
            answers.title = undefined;
        }

        if (answers.subTitle === '') {
            // '' (empty string) should be set as undefined
            answers.subTitle = undefined;
        }

        Object.assign(this.answers, answers);
    }

    /**
     * Determines the value to prefill the Title prompt with.
     * Wizard (sub-generator): the application title passed by the caller, as the manifest does not exist yet.
     * Standalone: `sap.app/title` of the existing manifest, resolved from i18n.properties if it is a `{{key}}` binding.
     *
     * @returns the title to prefill, or undefined if there is none
     */
    private async _getPrefillTitle(): Promise<string | undefined> {
        if (!this.existingApp) {
            return this.options.prefillTitle || undefined;
        }
        const title = this.manifest?.['sap.app']?.title;
        const key = /^\{\{(.+)\}\}$/.exec(title ?? '')?.[1];
        if (!key) {
            return title || undefined;
        }
        try {
            const { 'sap.app': i18nPath } = await getI18nPropertiesPaths(this.manifestPath, this.manifest as Manifest);
            const bundle = await getPropertiesI18nBundle(i18nPath, this.fs);
            return bundle[key]?.[0]?.value.value || undefined;
        } catch {
            // title cannot be resolved, do not prefill
            return undefined;
        }
    }

    public async writing(): Promise<void> {
        if (this.abort === false && this.existingApp) {
            await this._updateFiles(this.answers);
        }
    }

    /**
     * Updates the manifest and i18n files with the inbound config.
     *
     * @param inboundConfig - the inbound config
     * @param inboundConfig.semanticObject - the semantic object
     * @param inboundConfig.action - the action
     * @param inboundConfig.title - the title
     * @param inboundConfig.subTitle - the subtitle
     * @returns a promise that resolves when the files have been updated
     */
    private async _updateFiles({ semanticObject, action, title, subTitle }: FLPConfigAnswers): Promise<void> {
        let keysAdded = false;
        if (title) {
            keysAdded = await this._updateI18n(this.manifestPath, this.manifest as Manifest, {
                semanticObject,
                action,
                title,
                subTitle
            });
        }
        await generateInboundNavigationConfig(
            this.appRootPath,
            {
                semanticObject,
                action,
                title: keysAdded ? `{{${semanticObject}-${action}.${i18nKeyTitle}}}` : title,
                subTitle: keysAdded && subTitle ? `{{${semanticObject}-${action}.${i18nKeySubTitle}}}` : subTitle
            },
            true,
            this.fs
        );
    }

    /**
     * Update the i18n file. If a i18n.properties file does not exits, it tries to create.
     *
     * @param manifestPath - path to manifest.json
     * @param manifest - parsed content of manifest.json
     * @param titles - the titles to be added to the i18n file
     * @param titles.title - the title to be added to the i18n file
     * @param titles.subTitle - the subtitle to be added to the i18n file
     * @param titles.semanticObject - the semantic object to be used as a prefix to the title and subtitle
     * @param titles.action - action to be used as a prefix to the title and subtitle
     * @returns true if the i18n file was updated with the key/values
     */
    private async _updateI18n(
        manifestPath: string,
        manifest: Manifest,
        {
            semanticObject,
            action,
            title,
            subTitle
        }: { semanticObject: string; action: string; title: string; subTitle?: string }
    ): Promise<boolean> {
        let createProps = false;
        const { 'sap.app': i18nPath } = await getI18nPropertiesPaths(manifestPath, manifest);
        try {
            const i18nEntries = [{ key: `${semanticObject}-${action}.${i18nKeyTitle}`, value: title }];
            if (subTitle) {
                i18nEntries.push({
                    key: `${semanticObject}-${action}.${i18nKeySubTitle}`,
                    value: subTitle
                });
            }
            createProps = await createPropertiesI18nEntries(i18nPath, i18nEntries, this.appRootPath, this.fs);
        } catch (error) {
            const errorMsg = t('warning.updatei18n', { path: i18nPath });
            this.appWizard.showWarning(errorMsg, MessageType.notification);
            FlpGenLogger.logger?.error(errorMsg);
        }
        return createProps;
    }

    public async end(): Promise<void> {
        if (this.abort || this.answers.overwrite === false) {
            return;
        }
        // The app would not have been generated until after the writing phase due to the current ordering of the composeWith from Fiori generators
        if (this.abort === false && !this.existingApp) {
            this.manifestPath = join(await getWebappPath(this.appRootPath), FileName.Manifest);
            this.manifest = this.fs.readJSON(this.manifestPath) as Partial<Manifest>;
            await this._updateFiles(this.answers);
        }

        try {
            if (
                !this.options.launchFlpConfigAsSubGenerator &&
                isExtensionInstalled(this.vscode, YUI_EXTENSION_ID, YUI_MIN_VER_FILES_GENERATED_MSG)
            ) {
                this.appWizard?.showInformation(t('info.filesGenerated'), MessageType.notification);
            }
            sendTelemetry(
                EventName.GENERATION_SUCCESS,
                TelemetryHelper.createTelemetryData({
                    appType: 'flp-config',
                    ...this.options.telemetryData
                }) ?? {}
            ).catch((error) => {
                FlpGenLogger.logger.error(t('error.telemetry', { error }));
            });
        } catch (error) {
            FlpGenLogger.logger?.error(t('error.endPhase', { error }));
        }
    }
}

export { promptNames };
export type { FlpConfigOptions, FLPConfigPromptOptions };
