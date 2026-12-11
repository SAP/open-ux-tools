import { jest } from '@jest/globals';
import { Prompts as YeomanUiSteps } from '@sap-devx/yeoman-ui-types';

const mockValidateProjectName = jest.fn<typeof realProjectInputValidator.validateProjectName>();
const mockValidateNamespaceAdp = jest.fn<typeof realProjectInputValidator.validateNamespaceAdp>();
const mockValidateEmptyString = jest.fn<typeof realProjectInputValidator.validateEmptyString>();
const mockValidateProjectFolder = jest.fn<typeof realProjectInputValidator.validateProjectFolder>();
const mockValidateUI5VersionExists = jest.fn<typeof realAdpTooling.validateUI5VersionExists>();
const mockGetDefaultProjectName = jest.fn() as jest.Mock;
const mockGetDefaultNamespace = jest.fn() as jest.Mock;
const mockGetDefaultVersion = jest.fn() as jest.Mock;
const mockGetProjectNameTooltip = jest.fn() as jest.Mock;
const mockGetVersionAdditionalMessages = jest.fn() as jest.Mock;

const realProjectInputValidator = await import('@sap-ux/project-input-validator');
jest.unstable_mockModule('@sap-ux/project-input-validator', () => ({
    ...realProjectInputValidator,
    validateProjectName: mockValidateProjectName,
    validateNamespaceAdp: mockValidateNamespaceAdp,
    validateEmptyString: mockValidateEmptyString,
    validateProjectFolder: mockValidateProjectFolder
}));

const realAdpTooling = await import('@sap-ux/adp-tooling');
jest.unstable_mockModule('@sap-ux/adp-tooling', () => ({
    ...realAdpTooling,
    validateUI5VersionExists: mockValidateUI5VersionExists,
    getDefaultProjectName: mockGetDefaultProjectName
}));

jest.unstable_mockModule('../../../src/app/questions/helper/default-values', () => ({
    getDefaultNamespace: mockGetDefaultNamespace,
    getDefaultVersion: mockGetDefaultVersion
}));

jest.unstable_mockModule('../../../src/app/questions/helper/tooltip', () => ({
    getProjectNameTooltip: mockGetProjectNameTooltip
}));
jest.unstable_mockModule('../../../src/app/questions/helper/additional-messages', () => ({
    getVersionAdditionalMessages: mockGetVersionAdditionalMessages
}));

const { FlexLayer } = await import('@sap-ux/adp-tooling');
const { attributePromptNames } = await import('../../../src/app/types.js');
const { getPrompts } = await import('../../../src/app/questions/attributes.js');
const { getWizardPages } = await import('../../../src/utils/steps.js');
const { t } = await import('../../../src/utils/i18n.js');

const mockPath = '/project';
const mockConfig = {
    isCloudProject: false,
    layer: FlexLayer.CUSTOMER_BASE,
    ui5Versions: ['1.118.0', '1.119.0'],
    isVersionDetected: true,
    prompts: new YeomanUiSteps(getWizardPages(false)),
    isApplicationSupported: false,
    shouldCreateExtProject: false
};

describe('Attribute Prompts', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('Project Name Prompt', () => {
        it('should include projectName prompt with correct config', () => {
            mockGetDefaultProjectName.mockReturnValue('default-name');
            mockGetProjectNameTooltip.mockReturnValue('tooltip');

            const prompts = getPrompts(mockPath, mockConfig);
            const prompt = prompts.find((p) => p.name === attributePromptNames.projectName)!;

            expect(prompt.type).toBe('input');
            expect(prompt.message).toBe(t('prompts.projectNameLabel'));
            expect(prompt.guiOptions).toMatchObject({ mandatory: true, breadcrumb: true, hint: 'tooltip' });

            const defaultVal = (prompt as any).default({ targetFolder: '' });
            expect(defaultVal).toBe('default-name');

            const validateFn = (prompt as any).validate;
            validateFn('project1', { targetFolder: '' });
            expect(mockValidateProjectName).toHaveBeenCalledWith('project1', mockPath, true, false);
        });
    });

    describe('Application Title Prompt', () => {
        it('should include title prompt with correct config', () => {
            const prompts = getPrompts(mockPath, mockConfig);
            const prompt = prompts.find((p) => p.name === attributePromptNames.title)!;

            expect(prompt.type).toBe('input');
            expect(prompt.message).toBe(t('prompts.appTitleLabel'));
            expect(prompt.guiOptions).toMatchObject({
                mandatory: true,
                breadcrumb: true,
                hint: t('prompts.appTitleTooltip')
            });
            expect((prompt as any).default).toBe(t('prompts.appTitleDefault'));

            (prompt as any).validate('title');
            expect(mockValidateEmptyString).toHaveBeenCalledWith('title');
        });
    });

    describe('Namespace Prompt', () => {
        it('should include namespace prompt with validation when CUSTOMER_BASE', () => {
            mockGetDefaultNamespace.mockReturnValue('customer.project');

            const prompts = getPrompts(mockPath, mockConfig);
            const prompt = prompts.find((p) => p.name === attributePromptNames.namespace)!;

            const defaultVal = (prompt as any).default({ projectName: 'project' });
            expect(defaultVal).toBe('customer.project');

            expect((prompt.guiOptions as any).mandatory).toBe(true);
            expect((prompt.guiOptions as any).breadcrumb).toBe(true);

            const validateFn = (prompt as any).validate;
            validateFn('ns', { projectName: 'project' });
            expect(mockValidateNamespaceAdp).toHaveBeenCalledWith('ns', 'project', true);
        });

        it('should not show namespace when not CUSTOMER_BASE', async () => {
            const nonCustomerConfig = { ...mockConfig, layer: FlexLayer.VENDOR };
            const prompts = getPrompts(mockPath, nonCustomerConfig);
            const prompt = prompts.find((p) => p.name === attributePromptNames.namespace)!;

            const result = await (prompt as any).when({ projectName: 'foo' });
            expect(result).toBe(true);
            expect(prompt.guiOptions!.type).toBe('label');
        });
    });

    describe('Target Folder Prompt', () => {
        it('should include targetFolder prompt with default and validate', () => {
            const prompts = getPrompts(mockPath, mockConfig);
            const prompt = prompts.find((p) => p.name === 'targetFolder')!;

            expect(prompt.type).toBe('input');
            expect(prompt.guiOptions!.type).toBe('folder-browser');

            const defaultVal = (prompt as any).default({ targetFolder: undefined });
            expect(defaultVal).toBeUndefined();

            (prompt as any).validate('path/to/project', { projectName: 'proj' });
            expect(mockValidateProjectFolder).toHaveBeenCalledWith('path/to/project', 'proj');
        });
    });

    describe('UI5 Version Prompt', () => {
        it('should include ui5Version prompt with async props', async () => {
            mockGetDefaultVersion.mockResolvedValue('1.119.0');
            mockGetVersionAdditionalMessages.mockReturnValue(['info']);
            mockValidateUI5VersionExists.mockResolvedValue(true);

            const prompts = getPrompts(mockPath, mockConfig);
            const prompt = prompts.find((p) => p.name === attributePromptNames.ui5Version)!;

            const shouldShow = await (prompt as any).when;
            expect(shouldShow).toBe(true);

            const choices = await (prompt as any).choices;
            expect(choices).toEqual(mockConfig.ui5Versions);

            const defaultVal = await (prompt as any).default();
            expect(defaultVal).toBe('1.119.0');

            const additional = (prompt as any).additionalMessages();
            expect(additional).toEqual(['info']);

            const valid = await (prompt as any).validate('1.119.0');
            expect(valid).toBe(true);
            expect(mockValidateUI5VersionExists).toHaveBeenCalledWith('1.119.0');
        });
    });

    describe('UI5 Version CLI Validation Prompt', () => {
        const prompts = getPrompts(mockPath, mockConfig);
        const prompt = prompts.find((p) => p.name === attributePromptNames.ui5ValidationCli)!;

        it('should return false if no UI5 version is provided', async () => {
            const result = await (prompt as any).when({ ui5Version: undefined });
            expect(result).toBe(false);
        });

        it('should throw an error if version validation returns a string', async () => {
            mockValidateUI5VersionExists.mockResolvedValue('Invalid version error');

            await expect((prompt as any).when({ ui5Version: '1.118.0' })).rejects.toThrow('Invalid version error');

            expect(mockValidateUI5VersionExists).toHaveBeenCalledWith('1.118.0');
        });

        it('should return false if version validation passes', async () => {
            mockValidateUI5VersionExists.mockResolvedValue(true);

            const result = await (prompt as any).when({ ui5Version: '1.119.0' });
            expect(result).toBe(false);
            expect(mockValidateUI5VersionExists).toHaveBeenCalledWith('1.119.0');
        });
    });

    describe('Enable TypeScript Prompt', () => {
        it('should include enableTypeScript confirm prompt', () => {
            const prompts = getPrompts(mockPath, mockConfig);
            const prompt = prompts.find((p) => p.name === attributePromptNames.enableTypeScript)!;

            expect(prompt.type).toBe('confirm');
            expect(prompt.message).toBe('Enable TypeScript');
            expect(prompt.default).toBe(false);
        });
    });

    describe('Add Mock Server Prompt', () => {
        it('should have correct type, message, and default', () => {
            const prompts = getPrompts(mockPath, mockConfig);
            const prompt = prompts.find((p) => p.name === attributePromptNames.importMockServer)!;

            expect(prompt.type).toBe('confirm');
            expect(prompt.message).toBe(t('prompts.importMockServerLabel'));
            expect(prompt.default).toBe(false);
        });

        it('is shown when isCfEnv is false', () => {
            const prompts = getPrompts(mockPath, { ...mockConfig, isCfEnv: false });
            const prompt = prompts.find((p) => p.name === attributePromptNames.importMockServer)!;

            expect((prompt as any).when()).toBe(true);
        });

        it('is hidden when isCfEnv is true', () => {
            const prompts = getPrompts(mockPath, { ...mockConfig, isCfEnv: true });
            const prompt = prompts.find((p) => p.name === attributePromptNames.importMockServer)!;

            expect((prompt as any).when()).toBe(false);
        });

        it('respects hide option from promptOptions', () => {
            const prompts = getPrompts(mockPath, mockConfig, {
                [attributePromptNames.importMockServer]: { hide: true }
            });
            const prompt = prompts.find((p) => p.name === attributePromptNames.importMockServer);

            expect(prompt).toBeUndefined();
        });

        it('respects default override from promptOptions', () => {
            const prompts = getPrompts(mockPath, mockConfig, {
                [attributePromptNames.importMockServer]: { default: true }
            });
            const prompt = prompts.find((p) => p.name === attributePromptNames.importMockServer)!;

            expect(prompt.default).toBe(true);
        });
    });

    describe('Import OPA Tests Prompt', () => {
        it('should have correct type, message, and default', () => {
            const prompts = getPrompts(mockPath, mockConfig);
            const prompt = prompts.find((p) => p.name === attributePromptNames.importOpaTests)!;

            expect(prompt.type).toBe('confirm');
            expect(prompt.message).toBe(t('prompts.importOpaTestsLabel'));
            expect(prompt.default).toBe(false);
        });

        it('is shown when isCfEnv is false', () => {
            const prompts = getPrompts(mockPath, { ...mockConfig, isCfEnv: false });
            const prompt = prompts.find((p) => p.name === attributePromptNames.importOpaTests)!;

            expect((prompt as any).when()).toBe(true);
        });

        it('is hidden when isCfEnv is true', () => {
            const prompts = getPrompts(mockPath, { ...mockConfig, isCfEnv: true });
            const prompt = prompts.find((p) => p.name === attributePromptNames.importOpaTests)!;

            expect((prompt as any).when()).toBe(false);
        });

        it('respects hide option from promptOptions', () => {
            const prompts = getPrompts(mockPath, mockConfig, {
                [attributePromptNames.importOpaTests]: { hide: true }
            });
            const prompt = prompts.find((p) => p.name === attributePromptNames.importOpaTests);

            expect(prompt).toBeUndefined();
        });

        it('respects default override from promptOptions', () => {
            const prompts = getPrompts(mockPath, mockConfig, {
                [attributePromptNames.importOpaTests]: { default: true }
            });
            const prompt = prompts.find((p) => p.name === attributePromptNames.importOpaTests)!;

            expect(prompt.default).toBe(true);
        });
    });
});
