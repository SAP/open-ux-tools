import { jest } from '@jest/globals';
import { Severity } from '@sap-devx/yeoman-ui-types';
import { ErrorHandler, type InquirerAdapter } from '@sap-ux/inquirer-common';
import { BackendSystemKey, type BackendSystem } from '@sap-ux/store';
import type { OdataServicePromptOptions, OdataServiceAnswers } from '../../src/index.js';
import LoggerHelper from '../../src/prompts/logger-helper.js';
import { PromptState } from '../../src/utils/prompt-state.js';

/***
 * NOTE: Unlike non-esm jest mocking, the order that mocks are declared is relevant
 *
 */
const actualStore = await import('@sap-ux/store');
jest.unstable_mockModule('@sap-ux/store', () => ({
    ...actualStore,
    getService: jest.fn().mockImplementation(() => ({
        getAll: jest.fn<() => Promise<BackendSystem[]>>().mockResolvedValue([
            {
                name: 'storedSystem1',
                url: 'http://url1',
                systemType: 'OnPrem'
            },
            {
                name: 'storedSystem2',
                url: 'http://url2',
                systemType: 'BTP'
            }
        ] as BackendSystem[]),
        read: jest.fn().mockImplementation((key) => {
            // Mock read to return systems with credentials
            const systems = [
                {
                    name: 'storedSystem1',
                    url: 'http://url1',
                    systemType: 'OnPrem',
                    username: 'user1',
                    password: 'pass1'
                },
                {
                    name: 'storedSystem2',
                    url: 'http://url2',
                    systemType: 'BTP'
                }
            ];

            return Promise.resolve(systems.find((s) => s.url === (key as any).url));
        })
    }))
}));

const actualPrompts = await import('../../src/prompts/index.js');
const mockGetQuestions = jest.fn<any>(actualPrompts.getQuestions);
jest.unstable_mockModule('../../src/prompts/index.js', () => ({
    ...actualPrompts,
    getQuestions: mockGetQuestions
}));

const actualSystemSelection = await import('../../src/prompts/datasources/sap-system/system-selection/index.js');
const mockGetSystemSelectionQuestions = jest.fn<any>(actualSystemSelection.getSystemSelectionQuestions);
jest.unstable_mockModule('../../src/prompts/datasources/sap-system/system-selection', () => ({
    ...actualSystemSelection,
    getSystemSelectionQuestions: mockGetSystemSelectionQuestions
}));

const { DatasourceType, getPrompts, getSystemSelectionQuestions, OdataVersion, promptNames, prompt } =
    await import('../../src/index.js');

describe('API tests', () => {
    interface MockInquirerAdapter {
        prompt: jest.MockedFunction<InquirerAdapter['prompt']>;
        promptModule?: {
            registerPrompt: jest.MockedFunction<any>;
        };
    }

    let mockAdapter: MockInquirerAdapter;
    beforeEach(() => {
        jest.clearAllMocks();
        mockAdapter = {
            prompt: jest.fn() as any,
            promptModule: {
                registerPrompt: jest.fn() as any
            }
        };
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('getPrompts', async () => {
        mockGetQuestions.mockResolvedValueOnce([
            {
                name: 'prompt1',
                validate: () => (PromptState.odataService.metadata = 'metadata contents')
            }
        ]);

        const prompOptions: OdataServicePromptOptions = {
            [promptNames.serviceUrl]: {
                requiredOdataVersion: OdataVersion.v4,
                showCollaborativeDraftWarning: false,
                additionalMessages: (input: any) => {
                    if (input === 'X') {
                        return {
                            message: 'X may mark the spot',
                            severity: Severity.information
                        };
                    }
                }
            }
        };

        const { prompts: questions, answers } = await getPrompts(prompOptions);

        expect(questions).toHaveLength(1);
        // execute the validate function as it would be done by inquirer
        (questions[0].validate as Function)();
        expect(answers.metadata).toBe('metadata contents');

        // Ensure stateful properties are set correctly
        expect(PromptState.isYUI).toBe(false);
        expect(PromptState.odataService).toBe(answers);
        // Default logger created
        expect(LoggerHelper.logger).toBeDefined();
        expect(ErrorHandler.logger).toBeDefined();
        expect(ErrorHandler.guidedAnswersEnabled).toBe(false);
    });

    test('getSystemSelectionQuestions', async () => {
        PromptState.isYUI = false;
        mockGetSystemSelectionQuestions.mockResolvedValueOnce([
            {
                name: 'prompt1',
                validate: () => (PromptState.odataService.servicePath = '/path/to/service')
            }
        ]);

        const { prompts: questions, answers } = await getSystemSelectionQuestions();
        expect(PromptState.isYUI).toBe(false);
        expect(questions).toHaveLength(1);
        (questions[0].validate as Function)();
        expect(answers.servicePath).toBe('/path/to/service');

        await getSystemSelectionQuestions(undefined, true);
        expect(PromptState.isYUI).toBe(true);
    });

    test('getPrompts, i18n is loaded', async () => {
        const { prompts: questions } = await getPrompts(undefined, undefined, true, undefined, true);
        expect(questions).toMatchSnapshot();
    });

    test('prompt - basic flow with autocomplete and answer merging', async () => {
        const userAnswers: Partial<OdataServiceAnswers> = {
            datasourceType: DatasourceType.sapSystem,
            servicePath: '/user/service'
        };
        mockAdapter.prompt.mockResolvedValue(userAnswers as any);
        mockGetQuestions.mockResolvedValueOnce([{ name: 'test', message: 'Test?' }]);

        PromptState.odataService = { metadata: 'some metadata' };

        const promptOptions: OdataServicePromptOptions = {
            serviceSelection: { useAutoComplete: true }
        };

        const result = await prompt(mockAdapter as unknown as InquirerAdapter, promptOptions);

        // inquirer 13's `search` arm is built-in; no plugin is registered
        expect(mockAdapter.promptModule?.registerPrompt).not.toHaveBeenCalled();
        expect(result).toEqual({ ...userAnswers, metadata: 'some metadata' });
    });

    test('prompt - registers the list alias on `adapter.prompt` when the adapter has no promptModule', async () => {
        const registerPrompt = jest.fn();
        const selectPrompt = jest.fn();
        const adapterNoModule = {
            prompt: Object.assign(jest.fn().mockResolvedValue({}), {
                registerPrompt,
                prompts: { select: selectPrompt }
            })
        };
        mockGetQuestions.mockResolvedValueOnce([{ name: 'test', type: 'list' }]);
        PromptState.odataService = {};

        await prompt(adapterNoModule as unknown as InquirerAdapter);

        expect(registerPrompt).toHaveBeenCalledWith('list', selectPrompt);
    });

    test('prompt - no autocomplete when disabled or missing promptModule', async () => {
        mockAdapter.prompt.mockResolvedValue({} as any);
        mockGetQuestions.mockResolvedValueOnce([]);
        PromptState.odataService = {};

        // Test with useAutoComplete false
        await prompt(mockAdapter as unknown as InquirerAdapter, { serviceSelection: { useAutoComplete: false } });
        expect(mockAdapter.promptModule?.registerPrompt).not.toHaveBeenCalled();

        // Test with missing promptModule
        const adapterNoModule = {
            prompt: jest.fn().mockResolvedValue({}) as any
        };
        await prompt(adapterNoModule as unknown as InquirerAdapter, { serviceSelection: { useAutoComplete: true } });
        expect(adapterNoModule.prompt).toHaveBeenCalled();
    });
});
