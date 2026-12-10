import { jest } from '@jest/globals';
import { t } from '../../src/utils/i18n.js';
import { PromptNames, type QuickDeployedAppConfig } from '../../src/app/types.js';
import type { AbapServiceProvider, AppIndex } from '@sap-ux/axios-extension';
import type { AppWizard } from '@sap-devx/yeoman-ui-types';
import type { Question } from 'yeoman-generator';

// Pre-import actual modules
const actualOdataServiceInq = await import('@sap-ux/odata-service-inquirer');

const mockGetSystemSelectionQuestions = jest.fn<typeof actualOdataServiceInq.getSystemSelectionQuestions>();
const mockFetchAppList = jest.fn() as jest.Mock;
const mockFormatAppChoices = jest.fn() as jest.Mock;
const mockDownloadApp = jest.fn() as jest.Mock;
const mockHasQfaJson = jest.fn() as jest.Mock;
const mockValidateAppSelection = jest.fn() as jest.Mock;
const mockValidateFioriAppTargetFolder = jest.fn().mockResolvedValue(true);

jest.unstable_mockModule('@sap-ux/odata-service-inquirer', () => ({
    ...actualOdataServiceInq,
    getSystemSelectionQuestions: mockGetSystemSelectionQuestions
}));

jest.unstable_mockModule('../../src/prompts/prompt-helpers', () => ({
    fetchAppListForSelectedSystem: mockFetchAppList,
    formatAppChoices: mockFormatAppChoices
}));

jest.unstable_mockModule('../../src/utils/download-utils', () => ({
    downloadApp: mockDownloadApp,
    hasQfaJson: mockHasQfaJson
}));

jest.unstable_mockModule('@sap-ux/project-input-validator', () => ({
    validateFioriAppTargetFolder: mockValidateFioriAppTargetFolder
}));

// Import real validators BEFORE mocking the validators module,
// but AFTER download-utils mock, so the real implementation uses mocked download-utils
const actualValidators = await import('../../src/utils/validators.js');

jest.unstable_mockModule('../../src/utils/validators', () => ({
    validateAppSelection: mockValidateAppSelection
}));

const { getPrompts } = await import('../../src/prompts/prompts.js');
const { PromptState } = await import('../../src/prompts/prompt-state.js');
const { ErrorHandler } = await import('@sap-ux/inquirer-common');
const { formatAppChoices } = await import('../../src/prompts/prompt-helpers.js');
const { validateAppSelection } = await import('../../src/utils/validators.js');

ErrorHandler.getHelpLink = jest.fn() as any;

describe('getPrompts', () => {
    const mockServiceProvider = {
        defaults: {
            baseURL: 'https://mock.sap-system.com',
            params: {
                'sap-client': '100'
            }
        },
        name: 'System 1'
    } as unknown as AbapServiceProvider;

    const appRootPath = '/app/path';
    const appValue = { appId: 'app1', repoName: 'repo1' };
    const appList = [{ name: 'App 1', value: appValue }];

    beforeEach(() => {
        jest.clearAllMocks();
        jest.resetAllMocks();
        PromptState.reset();

        mockGetSystemSelectionQuestions.mockResolvedValue({
            prompts: [
                {
                    name: PromptNames.systemSelection,
                    type: 'list',
                    choices: [{ name: 'System 1', value: { system: { name: 'MockSystem' } } }],
                    default: 0
                }
            ] as Question[],
            answers: { connectedSystem: { serviceProvider: mockServiceProvider } }
        });
    });

    it('should return system, app, and target folder prompts without Quick Deployed App config', async () => {
        mockFormatAppChoices.mockReturnValue(appList);

        mockValidateAppSelection.mockResolvedValue(true);
        mockValidateFioriAppTargetFolder.mockResolvedValue(true);

        mockFetchAppList.mockResolvedValue([{ appId: 'app1', repoName: 'repo1' }]);
        mockDownloadApp.mockResolvedValue({ success: true });

        const prompts = await getPrompts(appRootPath, undefined, undefined, true); // run as CLI

        expect(mockGetSystemSelectionQuestions).toHaveBeenCalledWith(
            {
                serviceSelection: { hide: true, useAutoComplete: true },
                systemSelection: {
                    defaultChoice: undefined,
                    hideNewSystem: true,
                    destinationFilters: { odata_abap: true },
                    backendSystemFilter: { connectionType: ['abap_catalog'] }
                }
            },
            false
        );
        // system selection prompt
        const systemSelectionPrompt = prompts.find((p) => p.name === PromptNames.systemSelection);

        expect(systemSelectionPrompt).toBeDefined();
        expect(systemSelectionPrompt).toHaveProperty('type', 'list');
        expect(systemSelectionPrompt).toHaveProperty('choices', [
            { name: 'System 1', value: { system: { name: 'MockSystem' } } }
        ]);
        expect(systemSelectionPrompt).toHaveProperty('name', PromptNames.systemSelection);

        // app selection prompt
        const appSelectionPrompt = prompts.find((p) => p.name === PromptNames.selectedApp);
        expect(appSelectionPrompt).toBeDefined();
        expect(appSelectionPrompt).toHaveProperty('type', 'list');
        expect(await (appSelectionPrompt as any)?.when({ [PromptNames.systemSelection]: mockServiceProvider })).toBe(
            true
        );
        expect((appSelectionPrompt as any)?.choices()).toEqual(appList);
        expect(appSelectionPrompt).toHaveProperty('when');
        expect(appSelectionPrompt).toHaveProperty('message', t('prompts.appSelection.message'));
        expect(appSelectionPrompt).toHaveProperty('guiOptions', {
            mandatory: false,
            breadcrumb: t('prompts.appSelection.breadcrumb'),
            applyDefaultWhenDirty: true
        });
        expect(await (appSelectionPrompt as any)?.validate(appValue)).toBe(true);
        expect((appSelectionPrompt as any)?.default()).toBe(undefined);
        expect(appSelectionPrompt).toHaveProperty('name', PromptNames.selectedApp);

        // target folder prompt
        const targetFolderPrompt = prompts.find((p) => p.name === PromptNames.targetFolder);
        expect(targetFolderPrompt).toBeDefined();
        expect(targetFolderPrompt).toHaveProperty('type', 'input');
        expect(targetFolderPrompt).toHaveProperty('message', t('prompts.targetPath.message'));
        expect(targetFolderPrompt).toHaveProperty('guiOptions', {
            mandatory: true,
            applyDefaultWhenDirty: true,
            breadcrumb: t('prompts.targetPath.breadcrumb')
        });
        expect(await (targetFolderPrompt as any)?.validate(appRootPath, appValue)).toBe(true);
        expect(targetFolderPrompt?.default()).toBe(appRootPath);
    });

    it('should return system, app, and target folder prompts with Quick Deployed App config', async () => {
        mockFormatAppChoices.mockReturnValue(appList);

        mockValidateAppSelection.mockResolvedValue(true);
        mockValidateFioriAppTargetFolder.mockResolvedValue(true);

        mockFetchAppList.mockResolvedValue([{ appId: 'app1', repoName: 'repo1' }]);
        mockDownloadApp.mockResolvedValue({ success: true });

        const quickDeployedAppConfig = {
            appId: 'app1',
            serviceProviderInfo: mockServiceProvider
        } as unknown as QuickDeployedAppConfig;
        const prompts = await getPrompts(appRootPath, quickDeployedAppConfig);

        // system selection prompt
        const systemSelectionPrompt = prompts.find((p) => p.name === PromptNames.systemSelection);
        expect(systemSelectionPrompt).toBeDefined();
        expect(systemSelectionPrompt).toHaveProperty('type', 'list');
        expect(systemSelectionPrompt).toHaveProperty('choices', [
            { name: 'System 1', value: { system: { name: 'MockSystem' } } }
        ]);
        expect((systemSelectionPrompt as any)?.default).toBe(0);
        expect(systemSelectionPrompt).toHaveProperty('name', PromptNames.systemSelection);

        // app selection prompt
        const appSelectionPrompt = prompts.find((p) => p.name === PromptNames.selectedApp);
        expect(appSelectionPrompt).toBeDefined();
        expect(appSelectionPrompt).toHaveProperty('type', 'list');
        expect(await (appSelectionPrompt as any)?.when({ [PromptNames.systemSelection]: mockServiceProvider })).toBe(
            true
        );
        expect((appSelectionPrompt as any)?.choices()).toEqual(appList);
        expect(appSelectionPrompt).toHaveProperty('when');
        expect(appSelectionPrompt).toHaveProperty('message', t('prompts.appSelection.message'));
        expect(appSelectionPrompt).toHaveProperty('guiOptions', {
            mandatory: false,
            breadcrumb: t('prompts.appSelection.breadcrumb'),
            applyDefaultWhenDirty: true
        });
        expect(await (appSelectionPrompt as any)?.validate(appValue)).toBe(true);
        expect((appSelectionPrompt as any)?.default()).toEqual(appValue);
        expect(appSelectionPrompt).toHaveProperty('name', PromptNames.selectedApp);

        // target folder prompt
        const targetFolderPrompt = prompts.find((p) => p.name === PromptNames.targetFolder);
        expect(targetFolderPrompt).toBeDefined();
        expect(targetFolderPrompt).toHaveProperty('type', 'input');
        expect(targetFolderPrompt).toHaveProperty('message', t('prompts.targetPath.message'));
        expect(targetFolderPrompt).toHaveProperty('guiOptions', {
            mandatory: true,
            applyDefaultWhenDirty: true,
            breadcrumb: t('prompts.targetPath.breadcrumb')
        });
        expect(await (targetFolderPrompt as any)?.when({ [PromptNames.targetFolder]: appRootPath })).toBe(true);
        expect(await (targetFolderPrompt as any)?.validate(appRootPath, appValue)).toBe(true);
    });

    it('should default the app selection to the same object instance as the first choice', async () => {
        mockFormatAppChoices.mockImplementation(() =>
            appList.map((choice: { name: string; value: object }) => ({ ...choice, value: { ...choice.value } }))
        );
        mockFetchAppList.mockResolvedValue([{ appId: 'app1', repoName: 'repo1' }]);

        const quickDeployedAppConfig = {
            appId: 'app1',
            serviceProviderInfo: mockServiceProvider
        } as unknown as QuickDeployedAppConfig;
        const prompts = await getPrompts(appRootPath, quickDeployedAppConfig);
        const appSelectionPrompt = prompts.find((p) => p.name === PromptNames.selectedApp) as any;
        await appSelectionPrompt.when({ [PromptNames.systemSelection]: mockServiceProvider });

        expect(appSelectionPrompt.default()).toBe(appSelectionPrompt.choices()[0].value);
    });

    it('should return prompts allowing the user to override the default path and app selection when Quick Deployed App config is provided', async () => {
        const appListWithMoreOptions = [
            ...appList,
            { name: 'App 2', value: { appId: 'app2', repoName: 'repo2' } },
            { name: 'App 3', value: { appId: 'app3', repoName: 'repo3' } }
        ];

        mockFormatAppChoices.mockReturnValue(appListWithMoreOptions);

        mockValidateAppSelection.mockResolvedValue(true);
        mockValidateFioriAppTargetFolder.mockResolvedValue(true);

        mockFetchAppList.mockResolvedValue([{ appId: 'app1', repoName: 'repo1' }]);
        mockDownloadApp.mockResolvedValue({ success: true });

        const quickDeployedAppConfig = {
            serviceProviderInfo: mockServiceProvider
        } as unknown as QuickDeployedAppConfig;
        const prompts = await getPrompts(appRootPath, quickDeployedAppConfig);

        // system selection prompt
        const systemSelectionPrompt = prompts.find((p) => p.name === PromptNames.systemSelection);
        expect(systemSelectionPrompt).toBeDefined();

        // app selection prompt
        const selectedAnswer = {
            [PromptNames.systemSelection]: mockServiceProvider,
            [PromptNames.selectedApp]: { appId: 'app3', repoName: 'repo3' },
            [PromptNames.targetFolder]: 'someother/path'
        };
        const appSelectionPrompt = prompts.find((p) => p.name === PromptNames.selectedApp);
        expect(await (appSelectionPrompt as any)?.when(selectedAnswer)).toBe(true);
        expect(await (appSelectionPrompt as any)?.validate(appValue)).toBe(true);
        //expect((appSelectionPrompt as any)?.default()).toBe(0);
        expect(appSelectionPrompt).toHaveProperty('name', PromptNames.selectedApp);

        // target folder prompt
        const targetFolderPrompt = prompts.find((p) => p.name === PromptNames.targetFolder);
        expect(targetFolderPrompt).toBeDefined();
        expect(targetFolderPrompt).toHaveProperty('type', 'input');
        expect(targetFolderPrompt).toHaveProperty('message', t('prompts.targetPath.message'));
        expect(targetFolderPrompt).toHaveProperty('guiOptions', {
            mandatory: true,
            applyDefaultWhenDirty: true,
            breadcrumb: t('prompts.targetPath.breadcrumb')
        });
        // Simulate a successful download so the target folder prompt becomes visible
        (PromptState as any)._admZipInstance = {} as any;
        expect(await (targetFolderPrompt as any)?.when(selectedAnswer)).toBe(true);
        expect(await (targetFolderPrompt as any)?.validate('someother/path', appValue)).toBe(true);
    });

    it('should not display project folder path prompt when download fails', async () => {
        mockValidateAppSelection.mockResolvedValue(true);
        mockFetchAppList.mockResolvedValue(appList);
        mockFormatAppChoices.mockReturnValue(appList);

        const prompts = await getPrompts(appRootPath);

        const selectedAnswer = {
            [PromptNames.selectedApp]: { appId: 'app1', repoName: 'repo1' }
        };

        // admZip is not set — simulates a failed download
        PromptState.reset();
        const targetFolderPrompt = prompts.find((p) => p.name === PromptNames.targetFolder);
        expect(await (targetFolderPrompt as any)?.when(selectedAnswer)).toBe(false);
    });

    it('should display GA link when no app is chosen and app list is empty', async () => {
        // Use the real validateAppSelection for this test
        mockValidateAppSelection.mockImplementation(actualValidators.validateAppSelection);

        const gaLinkObject = {
            link: {
                text: 'Need help with this error?',
                icon: 'data:image/ABC',
                url: 'https://ga.support.sap.com/dtp/viewer/index.html#/tree/3046/actions/63911'
            },
            icon: 'icon/ABC',
            text: 'Need help with this error?',
            url: 'https://ga.support.sap.com/dtp/viewer/index.html#/tree/3046/actions/63911',
            message: 'No applications deployed to this system can be downloaded.'
        };

        const mockGetHelpLink = ErrorHandler.getHelpLink as ReturnType<typeof jest.fn>;
        mockGetHelpLink.mockResolvedValue(gaLinkObject);

        const emptyAppList = [] as unknown as AppIndex;

        mockFormatAppChoices.mockReturnValue(emptyAppList);
        mockValidateFioriAppTargetFolder.mockResolvedValue(true);
        mockFetchAppList.mockResolvedValue(emptyAppList);
        mockDownloadApp.mockResolvedValue({ success: true });

        const prompts = await getPrompts(appRootPath);

        const appSelectionPrompt = prompts.find((p) => p.name === PromptNames.selectedApp);
        expect(appSelectionPrompt).toBeDefined();
        expect(await (appSelectionPrompt as any)?.validate()).toBe(gaLinkObject);
    });

    it('should validate app selection as false when no answers and app list are available', async () => {
        mockValidateAppSelection.mockImplementation(actualValidators.validateAppSelection);
        mockFormatAppChoices.mockReturnValue(appList);
        mockValidateFioriAppTargetFolder.mockResolvedValue(true);

        mockFetchAppList.mockResolvedValue(appList);
        mockDownloadApp.mockResolvedValue({ success: true });

        const prompts = await getPrompts(appRootPath);

        // app selection prompt
        const appSelectionPrompt = prompts.find((p) => p.name === PromptNames.selectedApp);
        expect(await (appSelectionPrompt as any)?.when({ [PromptNames.systemSelection]: mockServiceProvider })).toBe(
            true
        );
        expect(await (appSelectionPrompt as any)?.validate()).toBe(false);
    });

    it('should validate app selection as true when app list is available and chosen app includes QFA JSON', async () => {
        mockValidateAppSelection.mockImplementation(actualValidators.validateAppSelection);
        mockFormatAppChoices.mockReturnValue(appList);
        mockValidateFioriAppTargetFolder.mockResolvedValue(true);
        mockFetchAppList.mockResolvedValue(appList);
        mockDownloadApp.mockResolvedValue({ success: true });
        mockHasQfaJson.mockReturnValue(true);

        const prompts = await getPrompts(appRootPath);

        const appSelectionPrompt = prompts.find((p) => p.name === PromptNames.selectedApp);
        expect(appSelectionPrompt).toBeDefined();
        expect(await (appSelectionPrompt as any)?.validate(appList[0].value)).toBe(true);
    });

    it('should return error string when downloadApp fails during app validation', async () => {
        mockValidateAppSelection.mockImplementation(actualValidators.validateAppSelection);

        mockFormatAppChoices.mockReturnValue(appList);
        mockValidateFioriAppTargetFolder.mockResolvedValue(true);
        mockFetchAppList.mockResolvedValue(appList);

        const error = { message: 'Mocked download error' };
        mockDownloadApp.mockRejectedValue(new Error(error.message));
        mockHasQfaJson.mockReturnValue(false);

        const mockAppWizard = { showError: jest.fn() } as unknown as AppWizard;
        const prompts = await getPrompts(appRootPath, undefined, mockAppWizard);

        const appSelectionPrompt = prompts.find((p) => p.name === PromptNames.selectedApp);
        expect(appSelectionPrompt).toBeDefined();
        expect(await (appSelectionPrompt as any)?.validate(appList[0].value)).toBe(
            t('error.appDownloadErrors.appDownloadFailure', { error: error.message })
        );
    });

    it('should log error from getCliValidatePrompts when validateAppSelection throws with Error instance', async () => {
        (formatAppChoices as jest.Mock).mockReturnValue(appList);
        mockFetchAppList.mockResolvedValue(appList);
        const errorMsg = 'Validation failed';
        (validateAppSelection as jest.Mock).mockRejectedValue(new Error(errorMsg));

        const prompts = await getPrompts(appRootPath, undefined, undefined, true); // CLI mode

        const validationPrompt = prompts.find((p) => p.name === `${PromptNames.selectedApp}-validation`);
        expect(validationPrompt).toBeDefined();
        const result = await (validationPrompt as any)?.when({ [PromptNames.selectedApp]: appList[0].value });
        expect(result).toBe(false);
    });

    it('should log generic error from getCliValidatePrompts when validateAppSelection throws non-Error', async () => {
        (formatAppChoices as jest.Mock).mockReturnValue(appList);
        mockFetchAppList.mockResolvedValue(appList);
        (validateAppSelection as jest.Mock).mockRejectedValue('string error');

        const prompts = await getPrompts(appRootPath, undefined, undefined, true); // CLI mode

        const validationPrompt = prompts.find((p) => p.name === `${PromptNames.selectedApp}-validation`);
        expect(validationPrompt).toBeDefined();
        const result = await (validationPrompt as any)?.when({ [PromptNames.selectedApp]: appList[0].value });
        expect(result).toBe(false);
    });

    it('should throw when getSystemSelectionQuestions fails', async () => {
        mockGetSystemSelectionQuestions.mockRejectedValue(new Error('System questions failed'));
        await expect(getPrompts(appRootPath)).rejects.toThrow('Failed to generate prompts: System questions failed');
    });
});
