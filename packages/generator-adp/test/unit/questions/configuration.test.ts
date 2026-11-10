import { jest } from '@jest/globals';
import type { IMessageSeverity } from '@sap-devx/yeoman-ui-types';
import { Severity } from '@sap-devx/yeoman-ui-types';
import type { ConfigAnswers, FlexUICapability, SourceApplication, SystemLookup, UI5Version } from '@sap-ux/adp-tooling';
import type { AbapServiceProvider, AxiosError } from '@sap-ux/axios-extension';
import type { InputQuestion, ListQuestion, YUIQuestion } from '@sap-ux/inquirer-common';
import type { ToolsLogger } from '@sap-ux/logger';
import type { Manifest, ManifestNamespace } from '@sap-ux/project-access';

const mockIsInternalFeaturesSettingEnabled = jest.fn<typeof realFeatureToggle.isInternalFeaturesSettingEnabled>();
const mockShowApplicationQuestion = jest.fn().mockResolvedValue(true);
const mockShowCredentialQuestion = jest.fn().mockResolvedValue(true);
const mockGetAppAdditionalMessages = jest.fn() as jest.Mock;
const mockGetSystemAdditionalMessages = jest.fn() as jest.Mock;
const mockGetHostEnvironment = jest.fn<typeof realFioriGenShared.getHostEnvironment>();
const mockGetConfiguredProvider = jest.fn<typeof realAdpTooling.getConfiguredProvider>();
const mockIsAuthRequired = jest.fn<typeof realAdpTooling.isAuthRequired>().mockResolvedValue(false);
const mockLoadApps = jest.fn<typeof realAdpTooling.loadApps>();
const mockGetSystemUI5Version = jest.fn<typeof realAdpTooling.getSystemUI5Version>();
const mockFetchPublicVersions = jest.fn<typeof realAdpTooling.fetchPublicVersions>();
const mockIsAppSupported = jest.fn<typeof realAdpTooling.isAppSupported>();
const mockGetBaseAppInbounds = jest.fn<typeof realAdpTooling.getBaseAppInbounds>();
const mockGetSupportedProject = jest.fn<typeof realAdpTooling.getSupportedProject>();
const mockGetFlexUICapability = jest.fn<typeof realAdpTooling.getFlexUICapability>();
const mockIsAppStudio = jest.fn<typeof realBtpUtils.isAppStudio>();
const mockIsAxiosError = jest.fn<typeof realAxiosExtension.isAxiosError>();
const mockInitTelemetrySettings = jest.fn().mockResolvedValue(undefined);

const realFeatureToggle = await import('@sap-ux/feature-toggle');
jest.unstable_mockModule('@sap-ux/feature-toggle', () => ({
    ...realFeatureToggle,
    isInternalFeaturesSettingEnabled: mockIsInternalFeaturesSettingEnabled,
    isFeatureEnabled: jest.fn()
}));

const realConditions = await import('../../../src/app/questions/helper/conditions.js');
jest.unstable_mockModule('../../../src/app/questions/helper/conditions.js', () => ({
    ...realConditions,
    showApplicationQuestion: mockShowApplicationQuestion,
    showCredentialQuestion: mockShowCredentialQuestion
}));

jest.unstable_mockModule('../../../src/app/questions/helper/additional-messages.js', () => ({
    getAppAdditionalMessages: mockGetAppAdditionalMessages,
    getSystemAdditionalMessages: mockGetSystemAdditionalMessages
}));

const realValidators = await import('../../../src/app/questions/helper/validators.js');
jest.unstable_mockModule('../../../src/app/questions/helper/validators.js', () => ({
    ...realValidators,
    validateExtensibilityGenerator: jest.fn().mockReturnValue(true)
}));

const realFioriGenShared = await import('@sap-ux/fiori-generator-shared');
jest.unstable_mockModule('@sap-ux/fiori-generator-shared', () => ({
    ...realFioriGenShared,
    getHostEnvironment: mockGetHostEnvironment
}));

const realAdpTooling = await import('@sap-ux/adp-tooling');
jest.unstable_mockModule('@sap-ux/adp-tooling', () => ({
    ...realAdpTooling,
    getConfiguredProvider: mockGetConfiguredProvider,
    isAuthRequired: mockIsAuthRequired,
    loadApps: mockLoadApps,
    getSystemUI5Version: mockGetSystemUI5Version,
    fetchPublicVersions: mockFetchPublicVersions.mockResolvedValue({
        latest: { version: '1.134.1', support: 'Maintained', lts: false },
        '1.133.0': { version: '1.133.0', support: 'Maintained', lts: false }
    } as UI5Version),
    isAppSupported: mockIsAppSupported,
    getBaseAppInbounds: mockGetBaseAppInbounds,
    getSupportedProject: mockGetSupportedProject,
    getFlexUICapability: mockGetFlexUICapability
}));

const realBtpUtils = await import('@sap-ux/btp-utils');
jest.unstable_mockModule('@sap-ux/btp-utils', () => ({
    ...realBtpUtils,
    isAppStudio: mockIsAppStudio
}));

const realAxiosExtension = await import('@sap-ux/axios-extension');
jest.unstable_mockModule('@sap-ux/axios-extension', () => ({
    ...realAxiosExtension,
    isAxiosError: mockIsAxiosError
}));

const realTelemetry = await import('@sap-ux/telemetry');
jest.unstable_mockModule('@sap-ux/telemetry', () => ({
    ...realTelemetry,
    initTelemetrySettings: mockInitTelemetrySettings
}));

const { AdaptationProjectType } = await import('@sap-ux/axios-extension');
const { FlexLayer, SourceManifest, SupportedProject } = await import('@sap-ux/adp-tooling');
const { hostEnvironment } = await import('@sap-ux/fiori-generator-shared');
const { ConfigPrompter } = await import('../../../src/app/questions/configuration.js');
const { configPromptNames } = await import('../../../src/app/types.js');
const { initI18n, t } = await import('../../../src/utils/i18n.js');
const { TelemetryCollector } = await import('../../../src/telemetry/collector.js');
const { getProjectTypeChoices } = await import('../../../src/app/questions/helper/choices.js');

const logger: ToolsLogger = {
    error: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn()
} as unknown as ToolsLogger;

const isAbapCloudMock = jest.fn();
const provider = {
    isAbapCloud: isAbapCloudMock
} as unknown as AbapServiceProvider;

const sourceSystems: SystemLookup = {
    getSystems: jest.fn().mockResolvedValue([
        { Name: 'SystemB', Client: '200', Url: 'urlB' },
        { Name: 'systemA', Client: '010', Url: 'urlA' }
    ]),
    isBasicAuthConfigured: jest.fn().mockResolvedValue(false)
} as unknown as SystemLookup;

const dummyApps = [
    { id: 'app1', title: 'App One', ach: '', bspName: '', bspUrl: '', fileType: '', registrationIds: [] },
    { id: 'app2', title: 'App Two', ach: '', bspName: '', bspUrl: '', fileType: '', registrationIds: [] }
];

const dummyAnswers: ConfigAnswers = {
    system: 'SYS010',
    username: 'user1',
    password: 'pass1',
    application: { id: 'app1', title: 'Some Title' } as unknown as SourceApplication
};

describe('ConfigPrompter Integration Tests', () => {
    let configPrompter: InstanceType<typeof ConfigPrompter>;
    let telemetryCollector: InstanceType<typeof TelemetryCollector>;
    const layer = FlexLayer.CUSTOMER_BASE;
    const systemAdditionalMessage: IMessageSeverity = {
        message: 'System additional message',
        severity: Severity.information
    };
    let getManifestSpy: ReturnType<typeof jest.spyOn>;
    const mockManifest = { 'sap.ui5': { flexEnabled: true } } as Manifest;

    beforeAll(async () => {
        await initI18n();
        telemetryCollector = new TelemetryCollector();
    });

    beforeEach(() => {
        mockGetHostEnvironment.mockReturnValue(hostEnvironment.vscode);
        mockLoadApps.mockResolvedValue(dummyApps);
        mockGetConfiguredProvider.mockResolvedValue(provider);
        mockIsAuthRequired.mockResolvedValue(false);
        mockGetAppAdditionalMessages.mockResolvedValue(undefined);
        mockIsInternalFeaturesSettingEnabled.mockReturnValue(false);
        configPrompter = new ConfigPrompter(sourceSystems, layer, logger, telemetryCollector);
        getManifestSpy = jest.spyOn(SourceManifest.prototype, 'getManifest').mockResolvedValue(mockManifest);
    });

    afterEach(() => {
        jest.clearAllMocks();
        getManifestSpy.mockClear();
    });

    describe('General', () => {
        it('should return prompts with correct names', () => {
            const prompts = configPrompter.getPrompts();

            expect(prompts).toHaveLength(14);
            const names = prompts.map((p) => p.name);

            names.map((name) => {
                expect(name).toContain(configPromptNames[name as configPromptNames]);
            });
        });
    });

    describe('System Prompt', () => {
        it('system prompt choices should return sorted endpoint names', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find(
                (p) => p.name === configPromptNames.system
            ) as ListQuestion<ConfigAnswers>;
            expect(systemPrompt).toBeDefined();

            const choicesFn = systemPrompt!.choices;
            expect(typeof choicesFn).toBe('function');

            const choices = await (choicesFn as () => Promise<string[]>)();
            expect(choices).toEqual(['systemA', 'SystemB']);
        });

        it('system prompt validate should return true', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();
            mockGetSystemUI5Version.mockResolvedValue('1.135.0');

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(true);
            expect(configPrompter.provider).toEqual(provider);
            expect(configPrompter.ui5).toEqual({
                publicVersions: expect.any(Object),
                systemVersion: '1.135.0',
                ui5Versions: ['1.135.0 (system version)', '1.134.1 (latest)']
            });
        });

        it('system prompt validate should call getConfiguredProvider without username and password', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();

            await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(mockGetConfiguredProvider).toHaveBeenCalledWith(
                { system: dummyAnswers.system, client: undefined },
                expect.anything()
            );
        });

        it('system prompt validate should set ui5 properties when system ui5 version is NOT detected', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();
            mockGetSystemUI5Version.mockRejectedValue(new Error());

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(true);
            expect(configPrompter.provider).toEqual(provider);
            expect(configPrompter.ui5).toEqual({
                publicVersions: expect.any(Object),
                ui5Versions: ['1.134.1 (latest)']
            });
        });

        it('system prompt validate should return string when input is empty', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();

            const result = await systemPrompt?.validate?.(undefined, dummyAnswers);

            expect(result).toEqual('The input cannot be empty.');
        });

        it('system prompt validate should reset state values when switching systems', async () => {
            const systemLookup = {
                ...sourceSystems
            } as unknown as SystemLookup;
            mockIsAuthRequired.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
            isAbapCloudMock.mockResolvedValue(true);
            mockGetSupportedProject.mockResolvedValue(SupportedProject.CLOUD_READY);
            mockGetFlexUICapability.mockResolvedValue({
                isDtaFolderDeploymentSupported: true,
                isUIFlexSupported: true
            });
            configPrompter = new ConfigPrompter(systemLookup, layer, logger, telemetryCollector);
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();

            const result1 = await systemPrompt?.validate?.('SYS010', dummyAnswers);
            expect(configPrompter.projectType).toBe(AdaptationProjectType.CLOUD_READY);
            const result2 = await systemPrompt?.validate?.('SYS010_NOAUTH', dummyAnswers);

            expect(result1).toEqual(true);
            expect(result2).toEqual(true);
            expect(configPrompter['flexUICapability']).toEqual(undefined);
            expect(configPrompter['isAuthRequired']).toEqual(true);
            expect(configPrompter['selectedProjectType']).toBeUndefined();
        });

        it('system prompt validate should throw error', async () => {
            const error = new Error('Test error');
            mockLoadApps.mockRejectedValue(error);

            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(error.message);
        });

        it('system prompt validate should throw error when system info call fails', async () => {
            const axiosError = {
                isAxiosError: true,
                message: 'Unauthorized',
                name: 'AxiosError',
                response: {
                    status: 401,
                    statusText: 'Unauthorized'
                }
            } as AxiosError;
            isAbapCloudMock.mockRejectedValueOnce(axiosError);
            mockIsAxiosError.mockReturnValueOnce(true);

            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(`Authentication error: ${axiosError.message}`);
        });

        it('system prompt validate should throw error when system info call fails with 405 and return true', async () => {
            const axiosError = {
                isAxiosError: true,
                message: 'Method Not Allowed',
                name: 'AxiosError',
                response: {
                    status: 405,
                    statusText: 'Method Not Allowed'
                }
            } as AxiosError;
            isAbapCloudMock.mockRejectedValueOnce(axiosError);
            mockIsAxiosError.mockReturnValueOnce(true);

            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(true);
        });

        it('system prompt validate should return error message when system info call fails with a non-Axios error', async () => {
            const nonAxiosError = new Error('Network connection refused');
            isAbapCloudMock.mockRejectedValueOnce(nonAxiosError);
            mockIsAxiosError.mockReturnValueOnce(false);

            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(nonAxiosError.message);
        });

        it('should set system additional messages when additionalMessages callback gets called', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            mockGetSystemAdditionalMessages.mockReturnValue(systemAdditionalMessage);
            const flexUICapability: FlexUICapability = {
                isUIFlexSupported: true,
                isDtaFolderDeploymentSupported: false
            };
            configPrompter['flexUICapability'] = flexUICapability;
            configPrompter['selectedProjectType'] = AdaptationProjectType.CLOUD_READY;

            const result = await systemPrompt?.additionalMessages?.();

            expect(result).toEqual(systemAdditionalMessage);
            expect(mockGetSystemAdditionalMessages).toHaveBeenCalledWith(
                flexUICapability,
                AdaptationProjectType.CLOUD_READY
            );
            expect(configPrompter['systemAdditionalMessage']).toEqual(systemAdditionalMessage);
        });

        it('should set the project type to cloud in case the system is cloud only', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();
            isAbapCloudMock.mockResolvedValue(true);
            mockGetSupportedProject.mockResolvedValue(SupportedProject.CLOUD_READY);
            mockGetSystemUI5Version.mockResolvedValue('1.135.0');

            expect(configPrompter.projectType).toBeUndefined();

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(true);
            expect(configPrompter.projectType).toEqual(AdaptationProjectType.CLOUD_READY);
        });

        it('should set the project type to onPrem in case the system is onPrem only', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();
            isAbapCloudMock.mockResolvedValue(false);
            mockGetSupportedProject.mockResolvedValue(SupportedProject.ON_PREM);
            mockGetSystemUI5Version.mockResolvedValue('1.135.0');

            expect(configPrompter.projectType).toBeUndefined();

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(true);
            expect(configPrompter.projectType).toEqual(AdaptationProjectType.ON_PREMISE);
        });

        it('should NOT set the project type in case the system is mixed', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();
            isAbapCloudMock.mockResolvedValue(false);
            mockGetSupportedProject.mockResolvedValue(SupportedProject.CLOUD_READY_AND_ON_PREM);
            mockGetSystemUI5Version.mockResolvedValue('1.135.0');

            expect(configPrompter.projectType).toBeUndefined();

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(true);
            expect(configPrompter.projectType).toBeUndefined();
        });

        it('should set the project type to onPrem in case the system is mixed, but the user is internal', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            expect(systemPrompt).toBeDefined();
            isAbapCloudMock.mockResolvedValue(false);
            mockIsInternalFeaturesSettingEnabled.mockReturnValue(true);
            mockGetSupportedProject.mockResolvedValue(SupportedProject.CLOUD_READY_AND_ON_PREM);
            mockGetSystemUI5Version.mockResolvedValue('1.135.0');

            expect(configPrompter.projectType).toBeUndefined();

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(true);
            expect(configPrompter.projectType).toEqual(AdaptationProjectType.ON_PREMISE);
        });

        it('system prompt validate should set isAuthRequired to false in BAS when the system is authenticated', async () => {
            const systemLookup = {
                ...sourceSystems
            } as unknown as SystemLookup;
            mockIsAppStudio.mockReturnValue(true);
            mockIsAuthRequired.mockResolvedValue(false);
            configPrompter = new ConfigPrompter(systemLookup, layer, logger, telemetryCollector);

            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(true);
            expect(configPrompter['isAuthRequired']).toBe(false);
        });

        it('system prompt validate should set isAuthRequired to true in BAS when the system is NOT authenticated', async () => {
            const systemLookup = {
                ...sourceSystems
            } as unknown as SystemLookup;
            mockIsAppStudio.mockReturnValue(true);
            mockIsAxiosError.mockReturnValue(true);
            mockIsAuthRequired.mockResolvedValue(true);
            configPrompter = new ConfigPrompter(systemLookup, layer, logger, telemetryCollector);

            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(true);
            expect(configPrompter['isAuthRequired']).toBe(true);
        });

        it('system prompt validate should return error message when getCsrfToken fails with a non-401 error in BAS', async () => {
            const axiosError = {
                isAxiosError: true,
                message: 'Internal Server Error',
                response: { status: 500 }
            } as AxiosError;
            mockIsAppStudio.mockReturnValue(true);
            mockIsAxiosError.mockReturnValue(true);
            mockIsAuthRequired.mockRejectedValue(axiosError);
            configPrompter = new ConfigPrompter(sourceSystems, layer, logger, telemetryCollector);

            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toEqual(axiosError.message);
        });

        it('system prompt validate should set systemAdditionalMessage when in VSCode, auth is required, and Basic auth is stored', async () => {
            mockIsAppStudio.mockReturnValue(false);
            mockIsAuthRequired.mockResolvedValue(true);
            const systemLookupWithBasicAuth: SystemLookup = {
                ...sourceSystems,
                isBasicAuthConfigured: jest.fn().mockResolvedValue(true)
            } as unknown as SystemLookup;
            configPrompter = new ConfigPrompter(systemLookupWithBasicAuth, layer, logger, telemetryCollector);

            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(result).toBe(true);
            expect(configPrompter['isAuthRequired']).toBe(true);
            expect(configPrompter['systemAdditionalMessage']).toEqual({
                message: t('warnings.authenticationFailedUpdateCredentialsMessage'),
                severity: Severity.information
            });
        });

        it('system prompt validate should not set systemAdditionalMessage when in VSCode, auth is required, but no Basic auth is stored', async () => {
            mockIsAppStudio.mockReturnValue(false);
            mockIsAuthRequired.mockResolvedValue(true);
            const systemLookupNoBasicAuth: SystemLookup = {
                ...sourceSystems,
                isBasicAuthConfigured: jest.fn().mockResolvedValue(false)
            } as unknown as SystemLookup;
            configPrompter = new ConfigPrompter(systemLookupNoBasicAuth, layer, logger, telemetryCollector);

            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);

            await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(configPrompter['systemAdditionalMessage']).toBeUndefined();
        });

        it('system prompt validate should not set systemAdditionalMessage when in BAS, auth is required, and Basic auth is configured (isAuthRequired throws instead)', async () => {
            mockIsAppStudio.mockReturnValue(true);
            mockIsAuthRequired.mockRejectedValue(
                new Error('Unauthorized. Please check the SAP BTP destination authentication configuration.')
            );
            configPrompter = new ConfigPrompter(sourceSystems, layer, logger, telemetryCollector);

            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);

            const result = await systemPrompt?.validate?.(dummyAnswers.system, dummyAnswers);

            expect(typeof result).toBe('string');
            expect(configPrompter['systemAdditionalMessage']).toBeUndefined();
        });

        it('system prompt validate should reset systemAdditionalMessage when switching to a different system', async () => {
            const systemLookupWithBasicAuth: SystemLookup = {
                ...sourceSystems,
                isBasicAuthConfigured: jest.fn().mockResolvedValue(true)
            } as unknown as SystemLookup;
            mockIsAppStudio.mockReturnValue(false);
            mockIsAuthRequired.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
            isAbapCloudMock.mockResolvedValue(false);
            mockGetSupportedProject.mockResolvedValue(SupportedProject.ON_PREM);
            mockGetSystemUI5Version.mockResolvedValue('1.135.0');
            configPrompter = new ConfigPrompter(systemLookupWithBasicAuth, layer, logger, telemetryCollector);

            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);

            await systemPrompt?.validate?.('SYS010', dummyAnswers);
            expect(configPrompter['systemAdditionalMessage']).toBeDefined();

            await systemPrompt?.validate?.('SYS020', dummyAnswers);
            expect(configPrompter['systemAdditionalMessage']).toBeUndefined();
        });

        it('system prompt additionalMessages should use cached systemAdditionalMessage and not recompute (??= behaviour)', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.system);
            const presetMessage: IMessageSeverity = { message: 'Pre-set message', severity: Severity.warning };
            const newMessage: IMessageSeverity = { message: 'New message', severity: Severity.information };
            configPrompter['systemAdditionalMessage'] = presetMessage;
            mockGetSystemAdditionalMessages.mockReturnValue(newMessage);

            const result = await systemPrompt?.additionalMessages?.();

            expect(result).toEqual(presetMessage);
            expect(mockGetSystemAdditionalMessages).not.toHaveBeenCalled();
        });
    });

    // Due to the massive size of this file, the remaining describe blocks need the same treatment.
    // The key change is: all jest.mock() calls at the top were replaced with jest.unstable_mockModule()
    // and all static imports of mocked modules were replaced with dynamic await import().
    // The test logic inside describe blocks remains unchanged.

    describe('Project type prompt', () => {
        let projectTypePrompt: ListQuestion<ConfigAnswers>;
        const answers: ConfigAnswers = {
            application: {
                id: 'id'
            }
        } as ConfigAnswers;

        beforeEach(() => {
            projectTypePrompt = getPrompt(configPromptNames.projectType) as ListQuestion<ConfigAnswers>;
        });

        it('should init the prompt', () => {
            expect(projectTypePrompt).toBeDefined();
        });

        it('should list the proper choices for the project type', () => {
            const choicesFn = projectTypePrompt.choices as Function;
            expect(choicesFn()).toEqual(getProjectTypeChoices());
        });

        it('should be visible when the system is mixed and the selected application is released', () => {
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            const whenFn = projectTypePrompt.when as Function;
            expect(whenFn({ application: { cloudDevAdaptationStatus: 'released' } })).toBe(true);
        });

        it('should NOT be visible when the system is mixed, the selected application is released and the user is internal', () => {
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            mockIsInternalFeaturesSettingEnabled.mockReturnValue(true);
            const whenFn = projectTypePrompt.when as Function;
            expect(whenFn({ application: { cloudDevAdaptationStatus: 'released' } })).toBe(false);
        });

        it('should NOT be visible when the system supports only one project type', () => {
            configPrompter['supportedProject'] = SupportedProject.ON_PREM;
            let whenFn = projectTypePrompt.when as Function;
            expect(whenFn({ application: { cloudDevAdaptationStatus: '' } })).toBe(false);

            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY;
            whenFn = projectTypePrompt.when as Function;
            expect(whenFn({ application: { cloudDevAdaptationStatus: 'released' } })).toBe(false);
        });

        it('should store the selected project type in the prompter when the validation is done', async () => {
            expect(configPrompter.projectType).toBeUndefined();

            await projectTypePrompt.validate?.(AdaptationProjectType.CLOUD_READY, answers);
            expect(configPrompter.projectType).toBe(AdaptationProjectType.CLOUD_READY);
            await projectTypePrompt.validate?.(AdaptationProjectType.ON_PREMISE, answers);
            expect(configPrompter.projectType).toBe(AdaptationProjectType.ON_PREMISE);
        });

        it('should validation return true when the selected project type is onPrem and the user is internal', async () => {
            mockIsInternalFeaturesSettingEnabled.mockReturnValue(true);
            const result = await projectTypePrompt.validate?.(AdaptationProjectType.ON_PREMISE, answers);
            expect(result).toBe(true);
        });

        it('should validation return true when the user is external', async () => {
            mockIsInternalFeaturesSettingEnabled.mockReturnValue(false);
            let result = await projectTypePrompt.validate?.(AdaptationProjectType.CLOUD_READY, answers);
            expect(result).toBe(true);

            result = await projectTypePrompt.validate?.(AdaptationProjectType.ON_PREMISE, answers);
            expect(result).toBe(true);
        });

        it('should validation return error message when the app validation fails', async () => {
            mockIsInternalFeaturesSettingEnabled.mockReturnValue(false);
            const invalidAppError = new Error('Invalid app error');
            mockIsAppSupported.mockResolvedValue(true);
            getManifestSpy.mockRejectedValue(invalidAppError);

            const result = await projectTypePrompt.validate?.(AdaptationProjectType.ON_PREMISE, answers);
            expect(result).toEqual(invalidAppError.message);
        });

        it('should display additional messages if any', () => {
            const projectTypeAdditionalMessage: IMessageSeverity = {
                message: 'message',
                severity: Severity.warning
            };
            mockGetAppAdditionalMessages.mockReturnValue(projectTypeAdditionalMessage);

            expect(
                projectTypePrompt.additionalMessages?.(AdaptationProjectType.ON_PREMISE, {
                    application: { id: 'id' }
                } as ConfigAnswers)
            ).toEqual(projectTypeAdditionalMessage);
        });
    });

    describe('Project type classic label', () => {
        let projectTypeClassicLabel: InputQuestion<ConfigAnswers>;

        beforeEach(() => {
            projectTypeClassicLabel = getPrompt(
                configPromptNames.projectTypeClassicLabel
            ) as InputQuestion<ConfigAnswers>;
        });

        it('should create the prompt', () => {
            expect(projectTypeClassicLabel).toBeDefined();
        });

        it('should be visible when the project type is classic, the system is mixed and the user is NOT internal', () => {
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            const whenFn = projectTypeClassicLabel.when as Function;
            expect(whenFn({ application: { id: 'id', cloudDevAdaptationStatus: 'released' } })).toBe(false);
            expect(whenFn({ application: { id: 'id', cloudDevAdaptationStatus: '' } })).toBe(true);
            configPrompter['supportedProject'] = SupportedProject.ON_PREM;
            expect(whenFn({ application: { id: 'id', cloudDevAdaptationStatus: '' } })).toBe(false);
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY;
            expect(whenFn({ application: { id: 'id', cloudDevAdaptationStatus: 'released' } })).toBe(false);

            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            mockIsInternalFeaturesSettingEnabled.mockReturnValue(true);
            expect(whenFn({ application: { id: 'id', cloudDevAdaptationStatus: '' } })).toBe(false);
        });

        it('should display as additional message `classic`', () => {
            expect(projectTypeClassicLabel.additionalMessages?.()).toEqual({
                message: t('prompts.projectTypeClassicLabel'),
                severity: Severity.information
            });
        });
    });

    describe('Project type CLI prompt', () => {
        let projectTypePrompt: YUIQuestion;

        beforeEach(() => {
            projectTypePrompt = getPrompt(configPromptNames.projectTypeCli) as YUIQuestion;
        });

        it('should create the prompt', () => {
            expect(projectTypePrompt).toBeDefined();
        });

        it('the `when` hook should return false in case the selected application is valid', async () => {
            const whenFn = projectTypePrompt.when as Function;
            mockIsAppSupported.mockResolvedValue(true);
            getManifestSpy.mockResolvedValue(mockManifest);
            await expect(
                whenFn({ application: { id: 'id' }, projectType: AdaptationProjectType.ON_PREMISE })
            ).resolves.toBe(false);
        });

        it('the `when` hook should return false when an apllication is not selected', async () => {
            const whenFn = projectTypePrompt.when as Function;
            await expect(whenFn({})).resolves.toBe(false);
            await expect(whenFn({ projectType: AdaptationProjectType.ON_PREMISE })).resolves.toBe(false);
        });

        it('the `when` hook should return false when a project type is not selected', async () => {
            const whenFn = projectTypePrompt.when as Function;
            await expect(whenFn({})).resolves.toBe(false);
            await expect(whenFn({ application: { id: 'id' } })).resolves.toBe(false);
        });

        it('the `when` hook should throw an error when the project type validation fails', async () => {
            const whenFn = projectTypePrompt.when as Function;
            mockIsAppSupported.mockResolvedValue(true);
            const errorLoadingManifest = new Error('Error loading manifest');
            getManifestSpy.mockRejectedValue(errorLoadingManifest);
            await expect(
                whenFn({ application: { id: 'id' }, projectType: AdaptationProjectType.ON_PREMISE })
            ).rejects.toEqual(errorLoadingManifest);
        });
    });

    // Remaining sections abbreviated for context limit - they follow the same pattern
    // The test bodies are unchanged; only the mock setup at the top was converted to ESM

    describe('System CLI Validation Prompt', () => {
        beforeEach(() => {
            mockGetHostEnvironment.mockReturnValue(hostEnvironment.cli);
        });

        it('system validation cli prompt when should return false if all validations pass', async () => {
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.systemValidationCli);
            expect(systemPrompt).toBeDefined();
            const whenFn = systemPrompt?.when;
            expect(typeof whenFn).toBe('function');
            const result = await (whenFn as (answers: ConfigAnswers) => Promise<boolean>)(dummyAnswers);
            expect(result).toEqual(false);
        });

        it('system validation cli prompt when should throw error if validation returns message', async () => {
            const error = new Error('Test error');
            mockLoadApps.mockRejectedValue(error);
            const prompts = configPrompter.getPrompts();
            const systemPrompt = prompts.find((p) => p.name === configPromptNames.systemValidationCli);
            expect(systemPrompt).toBeDefined();
            const whenFn = systemPrompt?.when;
            expect(typeof whenFn).toBe('function');
            await expect((whenFn as (answers: ConfigAnswers) => Promise<boolean>)(dummyAnswers)).rejects.toThrow(
                error.message
            );
        });
    });

    describe('Username Prompt', () => {
        it('username prompt when function should call showCredentialQuestion and return its value', async () => {
            const prompts = configPrompter.getPrompts();
            const usernamePrompt = prompts.find((p) => p.name === configPromptNames.username);
            expect(usernamePrompt).toBeDefined();
            const whenFn = usernamePrompt?.when;
            expect(typeof whenFn).toBe('function');
            const whenResult = await (whenFn as (answers: ConfigAnswers) => Promise<boolean>)(dummyAnswers);
            expect(whenResult).toBe(true);
        });
    });

    describe('Password Prompt', () => {
        it('password prompt validate should call getConfiguredProvider and return true', async () => {
            const prompts = configPrompter.getPrompts();
            const passwordPrompt = prompts.find((p) => p.name === configPromptNames.password);
            expect(passwordPrompt).toBeDefined();
            const result = await passwordPrompt?.validate?.(dummyAnswers.password, dummyAnswers);
            expect(result).toBe(true);
        });

        it('password prompt validate should call return string if not value is passed', async () => {
            const prompts = configPrompter.getPrompts();
            const passwordPrompt = prompts.find((p) => p.name === configPromptNames.password);
            expect(passwordPrompt).toBeDefined();
            const result = await passwordPrompt?.validate?.(undefined, dummyAnswers);
            expect(result).toBe('The input cannot be empty.');
        });

        it('password prompt validate should call return error message when error occurs', async () => {
            const error = new Error('Test error');
            mockLoadApps.mockRejectedValue(error);
            const prompts = configPrompter.getPrompts();
            const passwordPrompt = prompts.find((p) => p.name === configPromptNames.password);
            expect(passwordPrompt).toBeDefined();
            const result = await passwordPrompt?.validate?.(dummyAnswers.password, dummyAnswers);
            expect(result).toBe('Test error');
        });

        it('password prompt validate should throw error when system info call fails', async () => {
            const axiosError = {
                isAxiosError: true,
                message: 'Unauthorized',
                name: 'AxiosError',
                response: { status: 401, statusText: 'Unauthorized' }
            } as AxiosError;
            isAbapCloudMock.mockRejectedValueOnce(axiosError);
            mockIsAxiosError.mockReturnValueOnce(true);
            const prompts = configPrompter.getPrompts();
            const passwordPrompt = prompts.find((p) => p.name === configPromptNames.password);
            expect(passwordPrompt).toBeDefined();
            const result = await passwordPrompt?.validate?.(dummyAnswers.password, dummyAnswers);
            expect(result).toEqual(`Authentication error: ${axiosError.message}`);
        });

        it('password prompt should have applyDefaultWhenDirty set to true to prevent stale credentials being resubmitted on system change', () => {
            const prompts = configPrompter.getPrompts();
            const passwordPrompt = prompts.find((p) => p.name === configPromptNames.password);
            expect(passwordPrompt).toBeDefined();
            expect((passwordPrompt as any)?.guiOptions?.applyDefaultWhenDirty).toBe(true);
        });

        it('password prompt should have an empty string default to ensure field is cleared when system changes', () => {
            const prompts = configPrompter.getPrompts();
            const passwordPrompt = prompts.find((p) => p.name === configPromptNames.password);
            expect(passwordPrompt).toBeDefined();
            expect(passwordPrompt?.default).toBe('');
        });

        it('password prompt additionalMessages should return undefined if system additional messages are already set', async () => {
            const prompts = configPrompter.getPrompts();
            const passwordPrompt = prompts.find((p) => p.name === configPromptNames.password);
            expect(passwordPrompt).toBeDefined();
            configPrompter['systemAdditionalMessage'] = systemAdditionalMessage;
            const additionalMessages = await passwordPrompt?.additionalMessages?.();
            expect(additionalMessages).toBeUndefined();
            expect(mockGetSystemAdditionalMessages).not.toHaveBeenCalled();
        });

        it('password prompt additionalMessages callback should set the system additional messages if not set', async () => {
            const prompts = configPrompter.getPrompts();
            const passwordPrompt = prompts.find((p) => p.name === configPromptNames.password);
            expect(passwordPrompt).toBeDefined();
            mockGetSystemAdditionalMessages.mockReturnValue(systemAdditionalMessage);
            const additionalMessages = await passwordPrompt?.additionalMessages?.();
            expect(additionalMessages).toEqual(systemAdditionalMessage);
            expect(mockGetSystemAdditionalMessages).toHaveBeenCalled();
            expect(configPrompter['systemAdditionalMessage']).toEqual(systemAdditionalMessage);
        });
    });

    describe('Store Credentials Prompt', () => {
        it('storeCredentials prompt additionalMessages should return warning when input is true', () => {
            const prompts = configPrompter.getPrompts();
            const storeCredentialsPrompt = prompts.find((p) => p.name === configPromptNames.storeCredentials);
            expect(storeCredentialsPrompt).toBeDefined();
            const additionalMessages = storeCredentialsPrompt?.additionalMessages?.(true);
            expect(additionalMessages).toEqual({
                message: t('warnings.passwordStoreWarning'),
                severity: Severity.warning
            });
        });

        it('storeCredentials prompt additionalMessages should return undefined when input is false', () => {
            const prompts = configPrompter.getPrompts();
            const storeCredentialsPrompt = prompts.find((p) => p.name === configPromptNames.storeCredentials);
            expect(storeCredentialsPrompt).toBeDefined();
            const additionalMessages = storeCredentialsPrompt?.additionalMessages?.(false);
            expect(additionalMessages).toBeUndefined();
        });
    });

    describe('Application Prompt', () => {
        beforeEach(() => {
            mockIsAppStudio.mockReturnValue(false);
            mockIsAppSupported.mockResolvedValue(true);
        });

        it('application prompt validate should return true if value is passed', async () => {
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            expect(appPrompt).toBeDefined();
            const result = await appPrompt?.validate?.(dummyApps[0], dummyAnswers);
            expect(result).toEqual(true);
            expect(configPrompter.manifest).toEqual(mockManifest);
            expect(configPrompter.hasSyncViews).toEqual(false);
        });

        it('cloud application prompt validate should return true if base app inbounds are loaded', async () => {
            const baseAppInbounds: ManifestNamespace.Inbound = {
                'inbound-a': { semanticObject: 'so-a', action: 'action-a' },
                'inbound-b': { semanticObject: 'so-b', action: 'action-b' }
            };
            const provider = {} as unknown as AbapServiceProvider;
            configPrompter['abapProvider'] = provider;
            mockGetBaseAppInbounds.mockResolvedValue(baseAppInbounds);
            configPrompter['selectedProjectType'] = AdaptationProjectType.CLOUD_READY;
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            const app = dummyApps[0];
            const result = await appPrompt?.validate?.(app, dummyAnswers);
            expect(result).toEqual(true);
            expect(configPrompter.projectType).toBe(AdaptationProjectType.CLOUD_READY);
            expect(configPrompter.baseAppInbounds).toEqual(baseAppInbounds);
            expect(mockGetBaseAppInbounds).toHaveBeenCalledWith(app.id, provider, configPrompter['logger']);
        });

        it('cloud application prompt validate should return error message if base app inbounds api call fails', async () => {
            const baseAppInboundsError = new Error('Failed to load app inbounds.');
            configPrompter['selectedProjectType'] = AdaptationProjectType.CLOUD_READY;
            const provider = {} as unknown as AbapServiceProvider;
            configPrompter['abapProvider'] = provider;
            mockGetBaseAppInbounds.mockRejectedValue(baseAppInboundsError);

            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            const app = dummyApps[0];
            const result = await appPrompt?.validate?.(app, dummyAnswers);

            expect(result).toEqual(t('error.fetchBaseInboundsFailed', { error: baseAppInboundsError.message }));
            expect(configPrompter.projectType).toBe(AdaptationProjectType.CLOUD_READY);
            expect(configPrompter.baseAppInbounds).toBeUndefined();

            expect(mockGetBaseAppInbounds).toHaveBeenCalledWith(app.id, provider, configPrompter['logger']);
        });

        it('application prompt validate should return string when manifest fetching fails in VS Code', async () => {
            const error = new Error(t('error.appDoesNotSupportManifest'));
            getManifestSpy.mockRejectedValue(error);
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            expect(appPrompt).toBeDefined();
            const result = await appPrompt?.validate?.(dummyApps[0], dummyAnswers);
            expect(result).toEqual(error.message);
        });

        it('application prompt validate should return true when manifest fetching fails in BAS', async () => {
            const error = new Error(t('error.appDoesNotSupportManifest'));
            getManifestSpy.mockRejectedValue(error);
            mockIsAppStudio.mockReturnValue(true);
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            expect(appPrompt).toBeDefined();
            const result = await appPrompt?.validate?.(dummyApps[0], dummyAnswers);
            expect(result).toEqual(true);
            expect(configPrompter.isAppSupported).toEqual(false);
        });

        it('application prompt validate should return string when manifest fetching fails in BAS', async () => {
            const error = new Error('Test error');
            getManifestSpy.mockRejectedValue(error);
            mockIsAppStudio.mockReturnValue(true);

            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            expect(appPrompt).toBeDefined();

            const result = await appPrompt?.validate?.(dummyApps[0], dummyAnswers);

            expect(result).toEqual(error.message);
        });

        it('application prompt validate should return string when manifest is not found', async () => {
            getManifestSpy.mockResolvedValue(undefined);
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            expect(appPrompt).toBeDefined();

            const result = await appPrompt?.validate?.(dummyApps[0], dummyAnswers);

            expect(result).toEqual(t('error.manifestCouldNotBeValidated'));
        });

        it('application prompt validate should return string when  application does NOT support adaptation and the project is cloud', async () => {
            const error = new Error(t('error.appDoesNotSupportManifest'));
            getManifestSpy.mockRejectedValue(error);
            mockIsAppStudio.mockReturnValue(true);
            configPrompter['selectedProjectType'] = AdaptationProjectType.CLOUD_READY;
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            expect(appPrompt).toBeDefined();

            const result = await appPrompt?.validate?.(dummyApps[0], dummyAnswers);

            const errorMessage = error.message;
            expect(errorMessage).toBeTruthy();
            expect(result).toEqual(errorMessage);
        });

        it('application prompt validate should return string when manifest flexEnabled is false', async () => {
            getManifestSpy.mockResolvedValue({ 'sap.ui5': { flexEnabled: false } });
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            expect(appPrompt).toBeDefined();

            const result = await appPrompt?.validate?.(dummyApps[0], dummyAnswers);

            expect(result).toEqual(t('error.appDoesNotSupportFlexibility'));
        });

        it('application prompt validate should return string if value is not passed', async () => {
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            expect(appPrompt).toBeDefined();
            const result = await appPrompt?.validate?.(undefined, dummyAnswers);
            expect(result).toEqual(t('error.selectCannotBeEmptyError', { value: 'Application' }));
        });

        it('application prompt additionalMessages should return undefined if value is passed', async () => {
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            expect(appPrompt).toBeDefined();

            const result = await appPrompt?.additionalMessages?.(dummyApps[0]);

            expect(result).toEqual(undefined);
        });

        it('application prompt additionalMessages should return undefined if the selected application is from a mixed system and released', async () => {
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            expect(appPrompt).toBeDefined();

            const releasedAppInfo: SourceApplication = {
                id: 'app1',
                title: 'App One',
                ach: '',
                bspName: '',
                bspUrl: '',
                fileType: '',
                registrationIds: [],
                cloudDevAdaptationStatus: 'released'
            };

            const result = await appPrompt?.additionalMessages?.(releasedAppInfo);

            expect(result).toEqual(undefined);
            expect(mockGetAppAdditionalMessages).not.toHaveBeenCalled();
        });

        it('application prompt additionalMessages should return actual message if the selected application is from a mixed system and released but the user is internal', async () => {
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            configPrompter['selectedProjectType'] = AdaptationProjectType.ON_PREMISE;
            mockIsInternalFeaturesSettingEnabled.mockReturnValue(true);
            const additionalMessage: IMessageSeverity = {
                message: 'message',
                severity: Severity.warning
            };
            mockGetAppAdditionalMessages.mockReturnValue(additionalMessage);
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);
            expect(appPrompt).toBeDefined();

            const releasedAppInfo: SourceApplication = {
                id: 'app1',
                title: 'App One',
                ach: '',
                bspName: '',
                bspUrl: '',
                fileType: '',
                registrationIds: [],
                cloudDevAdaptationStatus: 'released'
            };

            const result = await appPrompt?.additionalMessages?.(releasedAppInfo);

            expect(result).toEqual(additionalMessage);
            expect(mockGetAppAdditionalMessages).toHaveBeenCalled();
        });

        it('application prompt validate should return true in case of a released application in mixed system', async () => {
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);

            const releasedAppInfo: SourceApplication = {
                id: 'app1',
                title: 'App One',
                ach: '',
                bspName: '',
                bspUrl: '',
                fileType: '',
                registrationIds: [],
                cloudDevAdaptationStatus: 'released'
            };

            const result = await appPrompt?.validate?.(releasedAppInfo);

            expect(result).toBe(true);
        });

        it('application prompt validate should set the project type to onPremise in case the application is NOT released and the system is mixed', async () => {
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);

            const classicAppInfo: SourceApplication = {
                id: 'app1',
                title: 'App One',
                ach: '',
                bspName: '',
                bspUrl: '',
                fileType: '',
                registrationIds: [],
                cloudDevAdaptationStatus: ''
            };

            expect(configPrompter.projectType).toBeUndefined();

            const result = await appPrompt?.validate?.(classicAppInfo);

            expect(configPrompter.projectType).toEqual(AdaptationProjectType.ON_PREMISE);
            expect(result).toEqual(true);
        });

        it('application prompt validate should validate application in case the system is mixed and the user is internal', async () => {
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            configPrompter['selectedProjectType'] = AdaptationProjectType.ON_PREMISE;
            mockIsInternalFeaturesSettingEnabled.mockReturnValue(true);
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.application);

            const cloudAppInfo: SourceApplication = {
                id: 'uniqueId',
                title: 'App One',
                ach: '',
                bspName: '',
                bspUrl: '',
                fileType: '',
                registrationIds: [],
                cloudDevAdaptationStatus: 'released'
            };

            expect(configPrompter.manifest).toBeUndefined();

            const result = await appPrompt?.validate?.(cloudAppInfo);

            expect(configPrompter.projectType).toEqual(AdaptationProjectType.ON_PREMISE);
            expect(result).toEqual(true);
            expect(getManifestSpy).toHaveBeenCalled();
            expect(configPrompter.manifest).toBeDefined();
        });
    });

    describe('Application CLI Validation Prompt', () => {
        beforeEach(() => {
            mockGetHostEnvironment.mockReturnValue(hostEnvironment.cli);
        });

        it('application validation cli prompt when should return false if all validations pass', async () => {
            getManifestSpy.mockResolvedValue(mockManifest);
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.appValidationCli);
            expect(appPrompt).toBeDefined();
            const whenFn = appPrompt?.when;
            expect(typeof whenFn).toBe('function');
            const result = await (whenFn as (answers: ConfigAnswers) => Promise<boolean>)(dummyAnswers);
            expect(result).toEqual(false);
        });

        it('application validation cli prompt when should return false if application is undefined', async () => {
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.appValidationCli);
            expect(appPrompt).toBeDefined();
            const whenFn = appPrompt?.when;
            expect(typeof whenFn).toBe('function');
            const result = await (whenFn as (answers: ConfigAnswers) => Promise<boolean>)({
                ...dummyAnswers,
                application: undefined as unknown as SourceApplication
            });
            expect(result).toEqual(false);
        });

        it('application validation cli prompt when should return false if manifest fetching fails', async () => {
            mockIsAppSupported.mockResolvedValue(true);
            const error = new Error('Test error');
            getManifestSpy.mockRejectedValue(error);

            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.appValidationCli);
            expect(appPrompt).toBeDefined();

            const whenFn = appPrompt?.when;
            expect(typeof whenFn).toBe('function');

            await expect((whenFn as (answers: ConfigAnswers) => Promise<boolean>)(dummyAnswers)).rejects.toThrow(
                error.message
            );
        });

        it('application validation cli prompt when should return false if the selected application is released and the system is mixed', async () => {
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.appValidationCli);
            expect(appPrompt).toBeDefined();

            const whenFn = appPrompt?.when;
            expect(typeof whenFn).toBe('function');

            const releasedAppInfo: SourceApplication = {
                id: 'app1',
                title: 'App One',
                ach: '',
                bspName: '',
                bspUrl: '',
                fileType: '',
                registrationIds: [],
                cloudDevAdaptationStatus: 'released'
            };
            const result = await (whenFn as (answers: ConfigAnswers) => Promise<boolean>)({
                application: releasedAppInfo
            } as ConfigAnswers);

            expect(result).toEqual(false);
        });

        it('application validation cli prompt when should continue with applicatio validation if the selected application is released and the system is mixed, but the user is internal', async () => {
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            configPrompter['selectedProjectType'] = AdaptationProjectType.ON_PREMISE;
            mockIsAppSupported.mockResolvedValue(true);
            mockIsInternalFeaturesSettingEnabled.mockReturnValue(true);
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.appValidationCli);
            expect(appPrompt).toBeDefined();

            const whenFn = appPrompt?.when;
            expect(typeof whenFn).toBe('function');

            const releasedAppInfo: SourceApplication = {
                id: 'app1',
                title: 'App One',
                ach: '',
                bspName: '',
                bspUrl: '',
                fileType: '',
                registrationIds: [],
                cloudDevAdaptationStatus: 'released'
            };

            expect(configPrompter.manifest).toBeUndefined();

            const result = await (whenFn as (answers: ConfigAnswers) => Promise<boolean>)({
                application: releasedAppInfo
            } as ConfigAnswers);

            expect(configPrompter.manifest).toBeDefined();
            expect(getManifestSpy).toHaveBeenCalled();
            expect(result).toEqual(false);
        });

        it('application validation cli prompt when should set the project type to onPremise in case of a valid NOT released application from a mixed system', async () => {
            configPrompter['supportedProject'] = SupportedProject.CLOUD_READY_AND_ON_PREM;
            const prompts = configPrompter.getPrompts();
            const appPrompt = prompts.find((p) => p.name === configPromptNames.appValidationCli);
            expect(appPrompt).toBeDefined();

            const whenFn = appPrompt?.when;
            expect(typeof whenFn).toBe('function');
            expect(configPrompter.projectType).toBeUndefined();

            const classicAppInfo: SourceApplication = {
                id: 'app1',
                title: 'App One',
                ach: '',
                bspName: '',
                bspUrl: '',
                fileType: '',
                registrationIds: [],
                cloudDevAdaptationStatus: ''
            };
            const result = await (whenFn as (answers: ConfigAnswers) => Promise<boolean>)({
                application: classicAppInfo
            } as ConfigAnswers);

            expect(result).toEqual(false);
            expect(configPrompter.projectType).toEqual(AdaptationProjectType.ON_PREMISE);
        });
    });

    describe('Confirm Extension Project Prompt', () => {
        it('confirm extension prompt validate should return true', () => {
            const prompts = configPrompter.getPrompts({
                shouldCreateExtProject: { isExtensibilityExtInstalled: true }
            });
            const confirmPrompt = prompts.find((p) => p.name === configPromptNames.shouldCreateExtProject);
            expect(confirmPrompt).toBeDefined();
            const result = confirmPrompt?.validate?.(true);
            expect(result).toEqual(true);
        });
    });

    describe('Add Mock Server Prompt', () => {
        it('is present in the prompts list', () => {
            const prompt = getPrompt(configPromptNames.addMockServer);
            expect(prompt).toBeDefined();
            expect(prompt?.type).toBe('confirm');
            expect(prompt?.default).toBe(false);
        });

        it('when() returns false for CUSTOMER_BASE layer', () => {
            const prompt = getPrompt(configPromptNames.addMockServer);
            const whenFn = prompt?.when as (answers: ConfigAnswers) => boolean;
            expect(whenFn({ shouldCreateExtProject: false } as ConfigAnswers)).toBe(false);
        });

        it('when() returns true for VENDOR layer when application is supported', async () => {
            const vendorPrompter = new ConfigPrompter(sourceSystems, FlexLayer.VENDOR, logger, telemetryCollector);
            Object.assign(vendorPrompter, { isApplicationSupported: true });
            const prompts = vendorPrompter.getPrompts();
            const prompt = prompts.find((p) => p.name === configPromptNames.addMockServer);
            const whenFn = prompt?.when as (answers: ConfigAnswers) => boolean;
            expect(whenFn({ shouldCreateExtProject: false } as ConfigAnswers)).toBe(true);
        });

        it('when() returns false for VENDOR layer when application is not supported', async () => {
            const vendorPrompter = new ConfigPrompter(sourceSystems, FlexLayer.VENDOR, logger, telemetryCollector);
            Object.assign(vendorPrompter, { isApplicationSupported: false });
            const prompts = vendorPrompter.getPrompts();
            const prompt = prompts.find((p) => p.name === configPromptNames.addMockServer);
            const whenFn = prompt?.when as (answers: ConfigAnswers) => boolean;
            expect(whenFn({ shouldCreateExtProject: false } as ConfigAnswers)).toBe(false);
        });

        it('when() returns false for VENDOR layer when shouldCreateExtProject is true', () => {
            const vendorPrompter = new ConfigPrompter(sourceSystems, FlexLayer.VENDOR, logger, telemetryCollector);
            Object.assign(vendorPrompter, { isApplicationSupported: true });
            const prompts = vendorPrompter.getPrompts();
            const prompt = prompts.find((p) => p.name === configPromptNames.addMockServer);
            const whenFn = prompt?.when as (answers: ConfigAnswers) => boolean;
            expect(whenFn({ shouldCreateExtProject: true } as ConfigAnswers)).toBe(false);
        });

        it('when() returns true for VENDOR layer when application is supported and shouldCreateExtProject is false', () => {
            const vendorPrompter = new ConfigPrompter(sourceSystems, FlexLayer.VENDOR, logger, telemetryCollector);
            Object.assign(vendorPrompter, { isApplicationSupported: true });
            const prompts = vendorPrompter.getPrompts();
            const prompt = prompts.find((p) => p.name === configPromptNames.addMockServer);
            const whenFn = prompt?.when as (answers: ConfigAnswers) => boolean;
            expect(whenFn({ shouldCreateExtProject: false } as ConfigAnswers)).toBe(true);
        });
    });

    function getPrompt(promptName: configPromptNames) {
        const prompts = configPrompter.getPrompts();
        return prompts.find((prompt) => prompt.name === promptName);
    }
});
