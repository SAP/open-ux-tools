import {
    isFeatureEnabled,
    isInternalFeaturesSettingEnabled,
    getFeatureDateToggle,
    isFeatureExpiredByDate
} from '../src/index.js';

describe('Feature Toggle Tests - ENV', () => {
    const originalEnv = { ...process.env };

    beforeEach(() => {
        jest.resetModules();
        jest.doMock('vscode', () => undefined);
    });

    afterEach(() => {
        process.env = originalEnv;
    });

    test('Feature Toggle Tests - getFeatureToggle - enabled', () => {
        process.env.TOOLSUITE_FEATURES = 'dummy.testToggle,otherToggle';
        const featureToggle = isFeatureEnabled(`otherToggle`);
        expect(featureToggle).toBeTruthy();
    });
    test('Feature Toggle Tests - getFeatureToggle - enabled', () => {
        process.env.TOOLSUITE_FEATURES = 'dummy.testToggle';
        const featureToggle = isFeatureEnabled(`dummy.testToggle`);
        expect(featureToggle).toBeTruthy();
    });

    test('Feature Toggle Tests - isInternalFeaturesSettingEnabled - enabled', () => {
        process.env.TOOLSUITE_INTERNAL = 'true';
        const isInternal = isInternalFeaturesSettingEnabled();
        expect(isInternal).toBeTruthy();
    });
    test('Feature Toggle Tests - getAllFeatureToggles', async () => {
        process.env.TOOLSUITE_FEATURES = 'dummy.testToggle,otherToggle';
        const { FeatureToggleAccess } = await import('../src/index.js');
        const featureToggles = FeatureToggleAccess.getAllFeatureToggles();
        expect(featureToggles).toStrictEqual([
            {
                feature: 'dummy.testToggle',
                isEnabled: true
            },
            {
                feature: 'otherToggle',
                isEnabled: true
            }
        ]);
    });
});

describe('Feature Toggle Tests - ENV - Negative', () => {
    beforeEach(() => {
        jest.dontMock('vscode');
        jest.resetModules();
    });
    test('Feature Toggle Tests - getFeatureToggle - notEnabled', () => {
        process.env.TOOLSUITE_FEATURES = 'dummy.testToggle,otherToggle';
        const featureToggle = isFeatureEnabled(`otherToggleNotDefined`);
        expect(featureToggle).toBeFalsy();
    });
    test('Feature Toggle Tests - isInternalFeaturesSettingEnabled - notEnabled', () => {
        process.env.TOOLSUITE_INTERNAL = 'false';
        const isInternal = isInternalFeaturesSettingEnabled();
        expect(isInternal).toBeFalsy();
    });
    test('Feature Toggle Tests - isInternalFeaturesSettingEnabled - notEnabled', () => {
        const isInternal = isInternalFeaturesSettingEnabled();
        expect(isInternal).toBeFalsy();
    });
});

describe('getFeatureDateToggle and isFeatureExpiredByDate - no vscode', () => {
    const originalEnv = { ...process.env };

    afterEach(() => {
        process.env = { ...originalEnv };
        jest.useRealTimers();
    });

    test('getFeatureDateToggle reads from FIORI_TOOLS_FEATURES_DATES when vscode is absent', () => {
        process.env.FIORI_TOOLS_FEATURES_DATES = 'some.toggle=2027-01-01T00:00:00Z';
        expect(getFeatureDateToggle('some.toggle')).toBe(Date.UTC(2027, 0, 1));
    });

    test('getFeatureDateToggle returns undefined when feature not in env var', () => {
        process.env.FIORI_TOOLS_FEATURES_DATES = 'other.toggle=2027-01-01T00:00:00Z';
        expect(getFeatureDateToggle('some.toggle')).toBeUndefined();
    });

    test('isFeatureExpiredByDate uses FIORI_TOOLS_FEATURES_DATES override when vscode is absent', () => {
        jest.useFakeTimers().setSystemTime(Date.UTC(2026, 5, 1));
        process.env.FIORI_TOOLS_FEATURES_DATES = 'some.toggle=2026-01-01T00:00:00Z';
        expect(isFeatureExpiredByDate('some.toggle', Date.UTC(2027, 0, 1))).toBe(true);
    });

    test('isFeatureExpiredByDate falls back to default cutoff when env var absent', () => {
        const cutoff = Date.UTC(2027, 0, 1);
        jest.useFakeTimers().setSystemTime(cutoff - 1);
        expect(isFeatureExpiredByDate('some.toggle', cutoff)).toBe(false);
        jest.useFakeTimers().setSystemTime(cutoff);
        expect(isFeatureExpiredByDate('some.toggle', cutoff)).toBe(true);
    });
});
