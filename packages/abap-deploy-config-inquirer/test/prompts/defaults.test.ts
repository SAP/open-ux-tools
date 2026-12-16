import { jest } from '@jest/globals';
import {
    defaultPackage,
    defaultPackageChoice,
    defaultTargetSystem,
    defaultUrl,
    defaultTransportRequestChoice
} from '../../src/prompts/defaults.js';
import { getAbapSystemChoices } from '../../src/prompts/helpers.js';
import { mockTargetSystems } from '../fixtures/targets.js';
import { PromptState } from '../../src/prompts/prompt-state.js';
import { PackageInputChoices, TargetSystemType, TransportChoices, type TransportConfig } from '../../src/types.js';

describe('defaults', () => {
    beforeEach(() => {
        PromptState.resetAbapDeployConfig();
    });

    it('should return default target system', async () => {
        const abapSystemChoices = await getAbapSystemChoices(
            undefined,
            {
                systemName: 'mockDefaultTarget',
                abapTarget: mockTargetSystems[0]
            },
            mockTargetSystems
        );

        const defaultTarget = defaultTargetSystem(abapSystemChoices);
        expect(defaultTarget).toEqual('https://mock.url.target1.com{client=100}');
    });

    it('should return default url', () => {
        PromptState.abapDeployConfig.url = 'https://mock.url.target1.com';
        let url = defaultUrl(TargetSystemType.Url);
        expect(url).toBe('');

        url = defaultUrl('');
        expect(url).toBe('https://mock.url.target1.com');

        PromptState.abapDeployConfig.url = undefined;
        url = defaultUrl('');
        expect(url).toBe('');
    });

    it('should return default package choice', () => {
        expect(defaultPackageChoice(PackageInputChoices.ListExistingChoice)).toBe(
            PackageInputChoices.ListExistingChoice
        );
        expect(defaultPackageChoice()).toBe(PackageInputChoices.EnterManualChoice);
    });

    it('should return default package', () => {
        PromptState.abapDeployConfig.scp = true;

        let defaultPkg = defaultPackage('PKGDEFAULT');
        expect(defaultPkg).toBe('PKGDEFAULT');

        defaultPkg = defaultPackage();
        expect(defaultPkg).toBe('');

        PromptState.abapDeployConfig.scp = false;
        PromptState.transportAnswers.transportConfig = {
            getOperationsType: jest.fn().mockReturnValue('P')
        } as unknown as TransportConfig;

        defaultPkg = defaultPackage();
        expect(defaultPkg).toBe('$TMP');

        defaultPkg = defaultPackage('', { additionalValidation: { shouldValidatePackageType: true } });
        expect(defaultPkg).toBe('');
    });

    it('should return default transport request choice', () => {
        let defaultTrChoice = defaultTransportRequestChoice(TransportChoices.EnterManualChoice);
        expect(defaultTrChoice).toBe(TransportChoices.EnterManualChoice);

        defaultTrChoice = defaultTransportRequestChoice(undefined, true);
        expect(defaultTrChoice).toBe(TransportChoices.CreateDuringDeployChoice);
    });
});
