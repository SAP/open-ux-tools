import type { FeatureToggle } from './types.js';
import {
    extensionConfigKeys,
    tokenToggleGuid,
    tokenToggleDates,
    FeatureToggleKey,
    ExperimentalFeatures
} from './constants.js';
import { getVSCodeInstance, type VSCodeApi } from './vscode.js';

// Module-level vscode instance cache, resolved synchronously at module evaluation time.
const _vscodeInstance: VSCodeApi | undefined = getVSCodeInstance();

/**
 * Utility class for accessing and managing feature toggles.
 */
export class FeatureToggleAccess {
    /**
     * Returns the vscode instance if available.
     *
     * @returns instance of vscode or undefined
     */
    public static get vscode(): VSCodeApi | undefined {
        return _vscodeInstance;
    }

    /**
     * Retrieves the toggle state of the specified feature.
     *
     * @param feature the feature to retrieve the toggle state for.
     * @returns the toggle state of the feature.
     */
    public static getFeatureToggle(feature: string): FeatureToggle {
        let toggleConfigValue: boolean | string | undefined;

        const vscode = FeatureToggleAccess.vscode;
        if ((feature.includes(FeatureToggleKey) || feature === ExperimentalFeatures) && vscode) {
            const toggleKey = feature.slice(0, feature.lastIndexOf('.'));
            const toggleId = feature.slice(feature.lastIndexOf('.') + 1, feature.length);
            toggleConfigValue = vscode.workspace.getConfiguration(toggleKey)?.get<boolean | string>(toggleId);
        } else {
            toggleConfigValue = false;
        }

        // if TOOLSUITE_FEATURES env is set check if the feature is enabled there.
        if (process.env.TOOLSUITE_FEATURES) {
            const envFeatures = process.env.TOOLSUITE_FEATURES.split(',');
            toggleConfigValue = envFeatures.includes(feature) ? true : toggleConfigValue;
        }

        // toggle token matches so set to true
        if (tokenToggleGuid[feature]) {
            if (tokenToggleGuid[feature] === toggleConfigValue) {
                toggleConfigValue = true;
            } else {
                // it is a token toggle, but the token does not match
                toggleConfigValue = false;
            }
        }

        const featureToggle: FeatureToggle = {
            feature: feature,
            isEnabled: toggleConfigValue === true ? toggleConfigValue : false
        };

        return featureToggle;
    }

    /**
     * Retrieves all feature toggles.
     *
     * @returns an array of defined feature toggles.
     */
    public static getAllFeatureToggles(): Array<FeatureToggle> {
        const definedToggles: Array<FeatureToggle> = [];
        const vscode = FeatureToggleAccess.vscode;
        if (vscode) {
            Object.keys(extensionConfigKeys).forEach((toggleConfigKey: string) => {
                const toggleKey = `${extensionConfigKeys[toggleConfigKey]}.${FeatureToggleKey}`;
                let config: ReturnType<typeof vscode.workspace.getConfiguration> | undefined;
                let toggleIds: string[] = [];
                try {
                    // Read enumerable keys off the WorkspaceConfiguration proxy and drop
                    // function-valued ones (mirrors the old `JSON.stringify` behavior).
                    config = vscode.workspace.getConfiguration(toggleKey);
                    toggleIds = Object.keys(config).filter((key) => typeof config?.[key] !== 'function');
                } catch {
                    // Not valid toggles. Skip.
                }

                if (!config) {
                    return;
                }

                toggleIds.forEach((toggleId: string) => {
                    // get full toggle value
                    const toggleConfigValue = config.get(toggleId);
                    const toggle: FeatureToggle = {
                        feature: `${toggleKey}.${toggleId}`,
                        isEnabled: toggleConfigValue ? (toggleConfigValue as boolean) : false
                    };
                    definedToggles.push(toggle);
                });
            });
        }
        // if TOOLSUITE_FEATURES env is set check if the feature is enabled there.
        else if (process.env.TOOLSUITE_FEATURES) {
            const envFeatures = process.env.TOOLSUITE_FEATURES.split(',');
            for (const feature of envFeatures) {
                const toggle: FeatureToggle = {
                    feature,
                    isEnabled: true
                };
                definedToggles.push(toggle);
            }
        }
        return definedToggles;
    }
}

/**
 * Enables a feature without a vscode reference by adding it to the TOOLSUITE_FEATURES environment variables.
 *
 * @param feature name of feature
 */
export function enableFeature(feature: string): void {
    let envFeatures: string[] = [];
    if (process.env.TOOLSUITE_FEATURES) {
        envFeatures = process.env.TOOLSUITE_FEATURES.split(',');
        if (!envFeatures.includes(feature)) {
            envFeatures.push(feature);
        }
    } else {
        envFeatures.push(feature);
    }
    process.env.TOOLSUITE_FEATURES = envFeatures.join();
}

/**
 * Checks if the provided feature toggle is enabled.
 *
 * @param feature name of feature
 * @returns {boolean} true if feature is enabled
 */
export function isFeatureEnabled(feature: string): boolean {
    return FeatureToggleAccess.getFeatureToggle(feature).isEnabled;
}

/**
 * Reads a date-valued feature toggle and returns epoch milliseconds, or `undefined` if no
 * parseable date is found. Sources checked in priority order:
 * 1. `tokenToggleDates` — the canonical date registered for the feature (e.g. `"2027-01-01T00:00:00Z"`).
 * 2. `FIORI_TOOLS_FEATURES_DATES` env var — `featureName=dateString` comma-separated pairs (fallback for CI / local override).
 *
 * @param feature fully-qualified toggle name (e.g. `"sap.ux.help.testBetaFeatures.retireX"`)
 * @returns epoch milliseconds, or `undefined` if no parseable date is found.
 */
export function getFeatureDateToggle(feature: string): number | undefined {
    // 1. tokenToggleDates (canonical date registry — separate from boolean token toggles)
    const registeredDate = tokenToggleDates[feature];
    if (typeof registeredDate === 'string') {
        const fromRegistry = Date.parse(registeredDate);
        if (!Number.isNaN(fromRegistry)) {
            return fromRegistry;
        }
    }

    // 2. FIORI_TOOLS_FEATURES_DATES env var (featureName=dateString pairs)
    if (process.env.FIORI_TOOLS_FEATURES_DATES) {
        for (const entry of process.env.FIORI_TOOLS_FEATURES_DATES.split(',')) {
            const eq = entry.indexOf('=');
            if (eq !== -1 && entry.slice(0, eq).trim() === feature) {
                const fromEnv = Date.parse(entry.slice(eq + 1).trim());
                if (!Number.isNaN(fromEnv)) {
                    return fromEnv;
                }
                break;
            }
        }
    }

    return undefined;
}

/**
 * Returns `true` once `Date.now()` is at or past the effective cutoff. The cutoff is resolved
 * from `tokenToggleDates` or the `FIORI_TOOLS_FEATURES_DATES` env var via {@link getFeatureDateToggle},
 * falling back to `defaultCutoffMs`.
 *
 * @param feature fully-qualified toggle name used to look up an override date.
 * @param defaultCutoffMs built-in cutoff in epoch milliseconds (e.g. `Date.UTC(2027, 0, 1)`).
 * @returns `true` if the current time is at or past the effective cutoff.
 */
export function isFeatureExpiredByDate(feature: string, defaultCutoffMs: number): boolean {
    const cutoff = getFeatureDateToggle(feature) ?? defaultCutoffMs;
    return Date.now() >= cutoff;
}

/**
 * Checks the internal enablement extension's `sap.ux.internal.enableInternalFeatures` config setting.
 *
 * @returns {boolean} true if the internal enablement is active
 */
export function isInternalFeaturesSettingEnabled(): boolean {
    const enableInternalFeaturesSetting = 'sap.ux.internal.enableInternalFeatures';
    let internalEnabled = false;
    const vscode = FeatureToggleAccess.vscode;
    if (vscode) {
        const internalSetting = vscode.workspace
            ? vscode.workspace.getConfiguration().get<boolean>(enableInternalFeaturesSetting)
            : false;
        internalEnabled = internalSetting ?? false;
    }
    if (process.env.TOOLSUITE_INTERNAL && process.env.TOOLSUITE_INTERNAL === 'true') {
        internalEnabled = true;
    }
    return internalEnabled;
}
