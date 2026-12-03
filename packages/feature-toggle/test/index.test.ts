import { jest } from '@jest/globals';
import { when } from 'jest-when';

// Create a shared mock workspace object that tests can configure
const mockWorkspace = {
    getConfiguration: jest.fn()
};

// Mock the internal vscode resolver before importing the source module.
// Mocking our own in-repo module is reliable under Jest's ESM mocker, unlike mocking
// the host-injected `vscode` module directly.
jest.unstable_mockModule('../src/vscode.js', () => ({
    getVSCodeInstance: () => ({ workspace: mockWorkspace })
}));

// Import source modules after mocking (dynamic import so mock is in place)
const {
    FeatureToggleAccess,
    FeatureToggleKey,
    isFeatureEnabled,
    isInternalFeaturesSettingEnabled,
    enableFeature,
    getFeatureDateToggle,
    isFeatureExpiredByDate
} = await import('../src/index.js');

describe('Feature Toggle Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        delete process.env.TOOLSUITE_FEATURES;
    });

    test('Feature Toggle Tests - getFeatureToggle - disabled', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'someFeature' ? false : undefined;
            }
        }) as any;
        const featureToggle = FeatureToggleAccess.getFeatureToggle(`dummy.test.${FeatureToggleKey}.someFeature`);
        expect(featureToggle).toBeDefined();
        expect(featureToggle.isEnabled).toBeFalsy();
    });
    test('Feature Toggle Tests - getFeatureToggle - enabled', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'someFeature' ? true : undefined;
            }
        }) as any;
        const featureToggle = FeatureToggleAccess.getFeatureToggle(`dummy.test.${FeatureToggleKey}.someFeature`);
        expect(featureToggle).toBeDefined();
        expect(featureToggle.isEnabled).toBeTruthy();
    });
    test('Feature Toggle Tests - getFeatureToggle - undefined getConfiguration', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce(undefined) as any;
        const featureToggle = FeatureToggleAccess.getFeatureToggle(`dummy.test.${FeatureToggleKey}.someFeature`);
        expect(featureToggle).toBeDefined();
        expect(featureToggle.isEnabled).toBeFalsy();
    });
    test('Feature Toggle Tests - getFeatureToggle of token type - enabled', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'enableAppStudioGDContribution'
                    ? 'c8c52f0b-0d7d-4697-997a-d6f29814f42e'
                    : undefined;
            }
        }) as any;
        const featureToggle = FeatureToggleAccess.getFeatureToggle(
            `sap.ux.help.${FeatureToggleKey}.enableAppStudioGDContribution`
        );
        expect(featureToggle).toBeDefined();
        expect(featureToggle.isEnabled).toBeTruthy();
    });

    test('Feature Toggle Tests - getAllFeatureToggles', () => {
        mockWorkspace.getConfiguration = jest.fn() as any;
        when(mockWorkspace.getConfiguration as any)
            .calledWith(`sap.ux.serviceModeler.${FeatureToggleKey}`)
            .mockReturnValueOnce({
                feature1: true,
                feature2: true,
                feature3: false,
                get: (toggleId: string) => {
                    return toggleId === 'feature1' ? true : undefined;
                }
            })
            .mockReturnValueOnce({
                feature1: true,
                feature2: true,
                feature3: false,
                get: (toggleId: string) => {
                    return toggleId === 'feature1' ? true : undefined;
                }
            })
            .mockReturnValueOnce({
                feature1: true,
                feature2: true,
                feature3: false,
                get: (toggleId: string) => {
                    return toggleId === 'feature2' ? false : undefined;
                }
            })
            .mockReturnValueOnce({
                feature1: true,
                feature2: true,
                feature3: false,
                get: (toggleId: string) => {
                    return toggleId === 'feature3' ? false : undefined;
                }
            })
            .mockReturnValue({
                feature1: true,
                feature2: true,
                feature3: false,
                get: (toggleId: string) => {
                    return toggleId === 'feature3' ? true : undefined;
                }
            });
        const featureToggles = FeatureToggleAccess.getAllFeatureToggles();
        expect(featureToggles).toBeDefined();
        expect(featureToggles[0].isEnabled).toBeTruthy();
        expect(featureToggles[1].isEnabled).toBeFalsy();
        expect(featureToggles[2].isEnabled).toBeFalsy();
        expect(featureToggles.length).toEqual(3);
    });

    test('Feature Toggle Tests - isInternalFeaturesSettingEnabled - enabled', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'sap.ux.internal.enableInternalFeatures' ? true : undefined;
            }
        }) as any;
        const isInternal = isInternalFeaturesSettingEnabled();
        expect(isInternal).toBeTruthy();
    });
});

describe('Feature Toggle Tests - ENV', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('Feature Toggle Tests - getFeatureToggle - enabled', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'someFeature' ? false : undefined;
            }
        }) as any;
        process.env.TOOLSUITE_FEATURES = 'dummy.testToggle,otherToggle';
        const featureToggle = isFeatureEnabled('otherToggle');
        expect(featureToggle).toBeTruthy();
    });
    test('Feature Toggle Tests - getFeatureToggle - enabled', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'someFeature' ? false : undefined;
            }
        }) as any;
        process.env.TOOLSUITE_FEATURES = 'dummy.testToggle';
        const featureToggle = isFeatureEnabled('dummy.testToggle');
        expect(featureToggle).toBeTruthy();
    });
    test('Feature Toggle Tests - getFeatureToggle - enabled', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'someFeature' ? false : undefined;
            }
        }) as any;
        process.env.TOOLSUITE_FEATURES = undefined;
        const featureToggle = isFeatureEnabled('dummy.testToggle');
        expect(featureToggle).toBeFalsy();
    });
});

describe('Feature Toggle Tests - ENV - Negative', () => {
    test('Feature Toggle Tests - getFeatureToggle - notEnabled', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'someFeature' ? false : undefined;
            }
        }) as any;
        process.env.TOOLSUITE_FEATURES = 'dummy.testToggle,otherToggle';
        const featureToggle = isFeatureEnabled('otherToggleNotDefined');
        expect(featureToggle).toBeFalsy();
    });
});
describe('Feature Toggle Tests - Negative', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        delete process.env.TOOLSUITE_FEATURES;
    });

    test('Feature Toggle Tests - getFeatureToggle - true', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'annotationView' ? true : undefined;
            }
        }) as any;
        const featureToggle = isFeatureEnabled(`dummy.test.${FeatureToggleKey}.annotationView`);
        expect(featureToggle).toBeTruthy();
    });
    test('Feature Toggle Tests - getFeatureToggle - not defined', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'annotationView' ? false : undefined;
            }
        }) as any;
        const featureToggle = FeatureToggleAccess.getFeatureToggle(`dummy.test.${FeatureToggleKey}.someFeature`);
        expect(featureToggle).toBeDefined();
        expect(featureToggle.isEnabled).toBeFalsy();
    });
    test('Feature Toggle Tests - getFeatureToggle - not valid FeatureToggleKey', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'annotationView' ? false : undefined;
            }
        }) as any;
        const featureToggle = FeatureToggleAccess.getFeatureToggle('dummy.test.NOTAFeatureToggleKey.someFeature');
        expect(featureToggle).toBeDefined();
        expect(featureToggle.isEnabled).toBeFalsy();
    });
    test('Feature Toggle Tests - getFeatureToggle of token type - disabled - bad token', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'enableAppStudioGDContribution' ? 'cmoz123-0d7d-4697-997a-d6f29814f42e' : undefined;
            }
        }) as any;
        const featureToggle = FeatureToggleAccess.getFeatureToggle(
            `sap.ux.help.${FeatureToggleKey}.enableAppStudioGDContribution`
        );
        expect(featureToggle).toBeDefined();
        expect(featureToggle.isEnabled).toBeFalsy();
    });
    test('Feature Toggle Tests - getFeatureToggle of token type - disabled - bad value', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValueOnce({
            get: (toggleId: string) => {
                return toggleId === 'enableAppStudioGDContribution' ? true : undefined;
            }
        }) as any;
        const featureToggle = FeatureToggleAccess.getFeatureToggle(
            `sap.ux.help.${FeatureToggleKey}.enableAppStudioGDContribution`
        );
        expect(featureToggle).toBeDefined();
        expect(featureToggle.isEnabled).toBeFalsy();
    });
});
describe('Feature Toggle Tests - enableFeature', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        delete process.env.TOOLSUITE_FEATURES;
    });

    test('Feature Toggle Tests - enableFeature - enabled', () => {
        mockWorkspace.getConfiguration = jest.fn().mockReturnValue({
            get: (toggleId: string) => {
                return toggleId === 'someFeature' ? true : false;
            }
        }) as any;
        process.env.TOOLSUITE_FEATURES = 'dummy.testToggle';
        expect(isFeatureEnabled('dummy.testToggle')).toBe(true);
        expect(isFeatureEnabled(`someModule.${FeatureToggleKey}.someFeature`)).toBe(true);
        expect(isFeatureEnabled('dummy.anotherTestToggle')).toBe(false);
        enableFeature('dummy.anotherTestToggle');
        expect(isFeatureEnabled('dummy.anotherTestToggle')).toBe(true);
        // Add again
        enableFeature('dummy.anotherTestToggle');
        expect(isFeatureEnabled('dummy.anotherTestToggle')).toBe(true);
        expect(process.env.TOOLSUITE_FEATURES).toEqual('dummy.testToggle,dummy.anotherTestToggle');
        delete process.env.TOOLSUITE_FEATURES;
        expect(isFeatureEnabled('dummy.anotherTestToggle')).toBe(false);
        enableFeature('dummy.anotherTestToggle');
        expect(isFeatureEnabled('dummy.anotherTestToggle')).toBe(true);
    });
});

describe('getFeatureDateToggle', () => {
    // Feature registered in tokenToggleDates with a date value
    const REGISTERED_FEATURE = `sap.ux.help.${FeatureToggleKey}.retireProjectAccelerator`;
    // Feature NOT in tokenToggleDates (used to exercise env-var fallback path)
    const UNREGISTERED_FEATURE = `sap.ux.help.${FeatureToggleKey}.retireX`;

    beforeEach(() => {
        jest.clearAllMocks();
        delete process.env.FIORI_TOOLS_FEATURES_DATES;
    });

    test('returns epoch ms from tokenToggleDates for a registered date toggle', () => {
        expect(getFeatureDateToggle(REGISTERED_FEATURE)).toBe(Date.UTC(2027, 0, 1));
    });

    test('tokenToggleDates takes priority over env var', () => {
        process.env.FIORI_TOOLS_FEATURES_DATES = `${REGISTERED_FEATURE}=2000-01-01T00:00:00Z`;
        // tokenToggleDates value (Jan 2027) should win over the env var override (Jan 2000)
        expect(getFeatureDateToggle(REGISTERED_FEATURE)).toBe(Date.UTC(2027, 0, 1));
    });

    test('returns undefined for a feature not in tokenToggleDates and no env var', () => {
        expect(getFeatureDateToggle(UNREGISTERED_FEATURE)).toBeUndefined();
    });

    test('returns epoch ms from FIORI_TOOLS_FEATURES_DATES env var when feature is not in tokenToggleDates', () => {
        process.env.FIORI_TOOLS_FEATURES_DATES = `${UNREGISTERED_FEATURE}=2000-06-15T12:00:00Z,other.feature=2025-01-01`;
        expect(getFeatureDateToggle(UNREGISTERED_FEATURE)).toBe(Date.parse('2000-06-15T12:00:00Z'));
    });

    test('returns undefined when env var entry has unparseable date', () => {
        process.env.FIORI_TOOLS_FEATURES_DATES = `${UNREGISTERED_FEATURE}=not-a-date`;
        expect(getFeatureDateToggle(UNREGISTERED_FEATURE)).toBeUndefined();
    });

    test('returns undefined when env var does not contain the feature', () => {
        process.env.FIORI_TOOLS_FEATURES_DATES = 'other.feature=2027-01-01T00:00:00Z';
        expect(getFeatureDateToggle(UNREGISTERED_FEATURE)).toBeUndefined();
    });
});

describe('isFeatureExpiredByDate', () => {
    // Registered in tokenToggleDates with '2027-01-01T00:00:00Z'
    const REGISTERED_FEATURE = `sap.ux.help.${FeatureToggleKey}.retireProjectAccelerator`;
    const UNREGISTERED_FEATURE = `sap.ux.help.${FeatureToggleKey}.retireX`;
    const DEFAULT_CUTOFF = Date.UTC(2027, 0, 1);

    beforeEach(() => {
        jest.clearAllMocks();
        delete process.env.FIORI_TOOLS_FEATURES_DATES;
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    test('returns false when current time is before the tokenToggleDates cutoff', () => {
        jest.useFakeTimers().setSystemTime(DEFAULT_CUTOFF - 1);
        expect(isFeatureExpiredByDate(REGISTERED_FEATURE, DEFAULT_CUTOFF)).toBe(false);
    });

    test('returns true when current time equals the tokenToggleDates cutoff', () => {
        jest.useFakeTimers().setSystemTime(DEFAULT_CUTOFF);
        expect(isFeatureExpiredByDate(REGISTERED_FEATURE, DEFAULT_CUTOFF)).toBe(true);
    });

    test('returns true when current time is past the tokenToggleDates cutoff', () => {
        jest.useFakeTimers().setSystemTime(DEFAULT_CUTOFF + 1000);
        expect(isFeatureExpiredByDate(REGISTERED_FEATURE, DEFAULT_CUTOFF)).toBe(true);
    });

    test('returns false before the default cutoff when feature is not registered and no env var', () => {
        jest.useFakeTimers().setSystemTime(DEFAULT_CUTOFF - 1);
        expect(isFeatureExpiredByDate(UNREGISTERED_FEATURE, DEFAULT_CUTOFF)).toBe(false);
    });

    test('a past date in FIORI_TOOLS_FEATURES_DATES env var retires an unregistered feature early', () => {
        jest.useFakeTimers().setSystemTime(Date.UTC(2026, 5, 1));
        process.env.FIORI_TOOLS_FEATURES_DATES = `${UNREGISTERED_FEATURE}=2026-01-01T00:00:00Z`;
        expect(isFeatureExpiredByDate(UNREGISTERED_FEATURE, DEFAULT_CUTOFF)).toBe(true);
    });

    test('a future date in FIORI_TOOLS_FEATURES_DATES env var defers an unregistered feature cutoff', () => {
        jest.useFakeTimers().setSystemTime(DEFAULT_CUTOFF + 1000);
        process.env.FIORI_TOOLS_FEATURES_DATES = `${UNREGISTERED_FEATURE}=2028-01-01T00:00:00Z`;
        expect(isFeatureExpiredByDate(UNREGISTERED_FEATURE, DEFAULT_CUTOFF)).toBe(false);
    });
});
