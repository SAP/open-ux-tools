import { jest } from '@jest/globals';
import type { AbapDeployConfigAnswersInternal, BackendTarget } from '../../src/types.js';
import { mockDestinations } from '../fixtures/destinations.js';
import { mockTargetSystems } from '../fixtures/targets.js';
import { encodeUniqueSystemChoice } from '../../src/utils.js';

const mockQueryPackages = jest.fn<typeof actualUtils.queryPackages>();
const actualUtils = await import('../../src/utils.js');
jest.unstable_mockModule('../../src/utils', () => ({
    ...actualUtils,
    queryPackages: mockQueryPackages,
    findBackendSystemByUrl: jest.fn(),
    findDestination: jest.fn(),
    getAbapSystems: jest.fn(),
    isSameSystem: jest.fn(),
    initTransportConfig: jest.fn(),
    getPackageAnswer: jest.fn(),
    useCreateTrDuringDeploy: jest.fn(),
    reconcileAnswers: jest.fn(),
    getTransportAnswer: jest.fn()
}));

const { initI18n, t } = await import('../../src/i18n.js');
const { PromptState } = await import('../../src/prompts/prompt-state.js');
const { getAbapSystemChoices, getPackageChoices, shouldRunValidation, updatePromptStateUrl } =
    await import('../../src/prompts/helpers.js');
const { AdaptationProjectType } = await import('@sap-ux/axios-extension');

describe('helpers', () => {
    beforeAll(async () => {
        await initI18n();
    });

    describe('getBackendTargetChoices', () => {
        it('should return backend target choices and default to the target passed in', async () => {
            const mockServiceProvider = {
                user: () => 'mockUser2'
            } as any;
            const backendTarget: BackendTarget = {
                serviceProvider: mockServiceProvider,
                abapTarget: mockTargetSystems[1]
            };
            const systemChoices = await getAbapSystemChoices(undefined, backendTarget, mockTargetSystems);
            expect(systemChoices).toMatchInlineSnapshot(`
                Array [
                  Object {
                    "name": "Enter Target System URL",
                    "value": "Url",
                  },
                  Object {
                    "authenticationType": "basic",
                    "client": "100",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target1 [mockUser]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target1.com{client=100}",
                  },
                  Object {
                    "authenticationType": "reentranceTicket",
                    "client": "102",
                    "isAbapCloud": true,
                    "isDefault": true,
                    "name": "target2 (ABAP Cloud) [mockUser2] (Source system)",
                    "scp": false,
                    "systemType": "AbapCloud",
                    "value": "https://mock.url.target2.com{client=102}",
                  },
                  Object {
                    "authenticationType": "basic",
                    "client": "103",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target3 [mockUser3]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target3.com{client=103}",
                  },
                  Object {
                    "authenticationType": "basic",
                    "client": "104",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target4 [mockUser4]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target4.com{client=104}",
                  },
                  Object {
                    "authenticationType": "reentranceTicket",
                    "client": "105",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target5 [mockUser5]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target5.com{client=105}",
                  },
                ]
            `);
            const defaultSystemChoice = systemChoices.find((choice) => choice.isDefault);
            expect(defaultSystemChoice?.value).toEqual(
                encodeUniqueSystemChoice(mockTargetSystems[1].url, mockTargetSystems[1].client)
            );
        });

        it('should return backend target choices with new target not saved in store at the top', async () => {
            const mockServiceProvider = {
                user: () => 'mockUser'
            } as any;
            const backendTarget = {
                systemName: 'New System',
                serviceProvider: mockServiceProvider,
                abapTarget: {
                    name: 'New Target',
                    url: 'https://mock.url.new.target.com',
                    client: '100',
                    userDisplayName: 'mockUser'
                }
            };
            const systemChoices = await getAbapSystemChoices(undefined, backendTarget, mockTargetSystems);
            expect(systemChoices).toMatchInlineSnapshot(`
                Array [
                  Object {
                    "name": "Enter Target System URL",
                    "value": "Url",
                  },
                  Object {
                    "authenticationType": undefined,
                    "client": "100",
                    "isAbapCloud": false,
                    "isDefault": true,
                    "name": "New System [mockUser] (Source system)",
                    "scp": undefined,
                    "systemType": undefined,
                    "value": "https://mock.url.new.target.com{client=100}",
                  },
                  Object {
                    "authenticationType": "basic",
                    "client": "100",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target1 [mockUser]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target1.com{client=100}",
                  },
                  Object {
                    "authenticationType": "reentranceTicket",
                    "client": "102",
                    "isAbapCloud": true,
                    "isDefault": false,
                    "name": "target2 (ABAP Cloud) [mockUser2]",
                    "scp": false,
                    "systemType": "AbapCloud",
                    "value": "https://mock.url.target2.com{client=102}",
                  },
                  Object {
                    "authenticationType": "basic",
                    "client": "103",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target3 [mockUser3]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target3.com{client=103}",
                  },
                  Object {
                    "authenticationType": "basic",
                    "client": "104",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target4 [mockUser4]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target4.com{client=104}",
                  },
                  Object {
                    "authenticationType": "reentranceTicket",
                    "client": "105",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target5 [mockUser5]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target5.com{client=105}",
                  },
                ]
            `);
        });

        it('should return backend target choices (no backend target / default)', async () => {
            const systemChoices = await getAbapSystemChoices(undefined, undefined, mockTargetSystems);
            expect(systemChoices).toMatchInlineSnapshot(`
                Array [
                  Object {
                    "name": "Enter Target System URL",
                    "value": "Url",
                  },
                  Object {
                    "authenticationType": "basic",
                    "client": "100",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target1 [mockUser]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target1.com{client=100}",
                  },
                  Object {
                    "authenticationType": "reentranceTicket",
                    "client": "102",
                    "isAbapCloud": true,
                    "isDefault": false,
                    "name": "target2 (ABAP Cloud) [mockUser2]",
                    "scp": false,
                    "systemType": "AbapCloud",
                    "value": "https://mock.url.target2.com{client=102}",
                  },
                  Object {
                    "authenticationType": "basic",
                    "client": "103",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target3 [mockUser3]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target3.com{client=103}",
                  },
                  Object {
                    "authenticationType": "basic",
                    "client": "104",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target4 [mockUser4]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target4.com{client=104}",
                  },
                  Object {
                    "authenticationType": "reentranceTicket",
                    "client": "105",
                    "isAbapCloud": false,
                    "isDefault": false,
                    "name": "target5 [mockUser5]",
                    "scp": false,
                    "systemType": "OnPrem",
                    "value": "https://mock.url.target5.com{client=105}",
                  },
                ]
            `);
        });

        it('should exclude on-premise reentrance-ticket systems when adpProjectType is set', async () => {
            for (const adpProjectType of [AdaptationProjectType.ON_PREMISE, AdaptationProjectType.CLOUD_READY]) {
                const systemChoices = await getAbapSystemChoices(
                    undefined,
                    undefined,
                    mockTargetSystems,
                    adpProjectType
                );
                const onPremReentChoice = systemChoices.find(
                    (c) => c.systemType === 'OnPrem' && c.authenticationType === 'reentranceTicket'
                );
                expect(onPremReentChoice).toBeUndefined();
                // Other on-premise systems should remain
                const onPremBasicChoices = systemChoices.filter(
                    (c) => c.systemType === 'OnPrem' && c.authenticationType === 'basic'
                );
                expect(onPremBasicChoices.length).toBeGreaterThan(0);
            }
        });

        it('should include all systems when adpProjectType is not set', async () => {
            const systemChoices = await getAbapSystemChoices(undefined, undefined, mockTargetSystems);
            const onPremReentChoice = systemChoices.find(
                (c) => c.systemType === 'OnPrem' && c.authenticationType === 'reentranceTicket'
            );
            expect(onPremReentChoice).toBeDefined();
        });
    });

    describe('updatePromptStateUrl', () => {
        beforeEach(() => {
            PromptState.resetAbapDeployConfig();
        });

        it('should update prompt state url (destination)', () => {
            updatePromptStateUrl({ url: '', package: '', destination: 'Dest1' }, mockDestinations);
            expect(PromptState.abapDeployConfig.url).toBe('https://mock.url.dest1.com');
        });
    });

    describe('getPackageChoices', () => {
        it('should return package choices and empty message', async () => {
            mockQueryPackages.mockResolvedValueOnce(['package1', 'package2']);
            const result = await getPackageChoices(true, 'pack', {}, { url: '', package: '' });
            expect(result).toEqual({
                packages: ['package1', 'package2'],
                morePackageResultsMsg: ''
            });
        });

        it('should return package choices and number of packages message', async () => {
            const packages = ['package1'];

            for (let i = 2; i <= 50; i++) {
                packages.push(`package${i}`);
            }

            mockQueryPackages.mockResolvedValueOnce(packages);
            const result = await getPackageChoices(true, 'pack', {}, { url: '', package: '' });
            expect(result).toEqual({
                packages,
                morePackageResultsMsg: t('prompts.config.package.packageAutocomplete.sourceMessage', {
                    numResults: packages.length
                })
            });
        });

        it('should return package choices and have previous answer to the top', async () => {
            mockQueryPackages.mockResolvedValueOnce(['package1', 'package2', 'package3']);

            const result = await getPackageChoices(
                true,
                'pack',
                {},
                {
                    url: '',
                    package: '',
                    packageAutocomplete: 'package3'
                }
            );
            expect(result).toEqual({
                packages: ['package3', 'package1', 'package2'],
                morePackageResultsMsg: ''
            });
        });
    });

    describe('shouldRunValidation', () => {
        it('should return true if prev answers object is empty', () => {
            const newAnswers = {
                url: 'https://mock.url.com',
                package: 'package1',
                description: 'desc1'
            };
            const result = shouldRunValidation({} as AbapDeployConfigAnswersInternal, newAnswers);
            expect(result).toBe(true);
        });

        it('should return false if no changes', () => {
            const prevAnswers = {
                url: 'https://mock.url.com',
                package: 'package1',
                description: 'desc1'
            };
            const newAnswers = {
                url: 'https://mock.url.com',
                package: 'package1',
                description: 'desc1'
            };
            const result = shouldRunValidation(prevAnswers, newAnswers);
            expect(result).toBe(false);
        });

        it('should return false if only description changed', () => {
            const prevAnswers = {
                url: 'https://mock.url.com',
                package: 'package1',
                description: 'desc1'
            };
            const newAnswers = {
                url: 'https://mock.url.com',
                package: 'package1',
                description: 'desc2'
            };
            const result = shouldRunValidation(prevAnswers, newAnswers);
            expect(result).toBe(false);
        });

        it('should return true if url changed', () => {
            const prevAnswers = {
                url: 'https://mock.url.com',
                package: 'package1',
                description: 'desc1'
            };
            const newAnswers = {
                url: 'https://mock.url2.com',
                package: 'package1',
                description: 'desc1'
            };
            const result = shouldRunValidation(prevAnswers, newAnswers);
            expect(result).toBe(true);
        });
    });
});
