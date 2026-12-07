/**
 * Helper functions for FLP (Fiori Launchpad) sandbox and app intent generation
 */

import { fileExists } from '../../utils/index.js';
import { join } from 'node:path';
import type { Editor } from 'mem-fs-editor';
import { FioriElementsVersion } from '../../project-spec-types.js';
import type { ImportProjectInfo } from '../../types.js';
import { MigrationTypes } from '../../utils/constants.js';

/**
 * Check if FLP sandbox is available.
 *
 * FLP sandbox is available when at least one of the following is true:
 * the sandbox HTML file already exists in the project, the project uses
 * Fiori Elements V2 or V4 (sandbox will be generated), or the project
 * is a SAP app.
 *
 * @param fs - mem-fs editor
 * @param rootPath - Root path of the project
 * @param webappPath - Relative path to the webapp folder
 * @param FEVersion - Fiori Elements version
 * @param isSAPApp - Whether this is a SAP application
 * @returns True if FLP sandbox is available
 */
export function checkFlpSandboxAvailability(
    fs: Editor,
    rootPath: string,
    webappPath: string,
    FEVersion: string | undefined,
    isSAPApp: boolean
): boolean {
    const testFlpSandboxHtml = 'test/flpSandbox.html';
    const flpSandboxPath = join(rootPath, webappPath, testFlpSandboxHtml);

    return (
        fileExists(fs, flpSandboxPath) ||
        FEVersion === FioriElementsVersion.v2 ||
        FEVersion === FioriElementsVersion.v4 ||
        isSAPApp
    );
}

/**
 * Generate app intent based on project configuration and semantic object.
 * App intent format depends on FE version and whether FLP sandbox is available.
 *
 * @param projectInfo - Project information
 * @param semanticObject - Semantic object for the app intent
 * @param flpSandboxAvailable - Whether FLP sandbox is available
 * @param flpSandboxFlpIntent - FLP intent from the sandbox configuration
 * @returns App intent string
 */
export function generateAppIntent(
    projectInfo: ImportProjectInfo,
    semanticObject: string,
    flpSandboxAvailable: boolean,
    flpSandboxFlpIntent: string | undefined
): string {
    const { FEVersion, type, flpSandboxFlpIntent: projectFlpIntent } = projectInfo;

    // Extension projects use their own FLP intent if specified
    if (type === MigrationTypes.projectExtension && projectFlpIntent) {
        return projectFlpIntent;
    }

    // V4 projects use semantic object directly
    if (FEVersion === FioriElementsVersion.v4) {
        return `#${flpSandboxFlpIntent ?? semanticObject}`;
    }

    // Other projects use semantic object with FLP sandbox availability check
    return `#${semanticObject && flpSandboxAvailable ? (flpSandboxFlpIntent ?? semanticObject) : ''}`;
}

/**
 * Generate mock app intent for FLP sandbox testing.
 * Uses the most specific intent available, falling back to semantic object.
 *
 * @param semanticObject - Semantic object for the app
 * @param flpSandboxAvailable - Whether FLP sandbox is available
 * @param flpSandboxMockFlpIntent - Mock FLP intent override
 * @param flpSandboxFlpIntent - Standard FLP intent
 * @returns Mock app intent string
 */
export function generateAppMockIntent(
    semanticObject: string,
    flpSandboxAvailable: boolean,
    flpSandboxMockFlpIntent: string | undefined,
    flpSandboxFlpIntent: string | undefined
): string {
    return `#${
        semanticObject && flpSandboxAvailable ? (flpSandboxMockFlpIntent ?? flpSandboxFlpIntent ?? semanticObject) : ''
    }`;
}

/**
 * Generate all FLP-related intents and availability flags.
 * Consolidates FLP sandbox checking and intent generation.
 *
 * @param fs - mem-fs editor
 * @param projectInfo - Project information
 * @param semanticObject - Semantic object for the app
 * @returns FLP sandbox availability and computed intents
 */
export function prepareFlpConfiguration(
    fs: Editor,
    projectInfo: ImportProjectInfo,
    semanticObject: string
): {
    flpSandboxAvailable: boolean;
    appIntent: string;
    appMockIntent: string;
} {
    const {
        rootPath,
        webappPath,

        FEVersion,
        isSAPApp = false,
        flpSandboxFlpIntent,
        flpSandboxMockFlpIntent
    } = projectInfo;

    // Check FLP sandbox availability
    const flpSandboxAvailable = checkFlpSandboxAvailability(fs, rootPath, webappPath, FEVersion, isSAPApp);

    // Generate app intents
    const appIntent = generateAppIntent(projectInfo, semanticObject, flpSandboxAvailable, flpSandboxFlpIntent);
    const appMockIntent = generateAppMockIntent(
        semanticObject,
        flpSandboxAvailable,
        flpSandboxMockFlpIntent,
        flpSandboxFlpIntent
    );

    return {
        flpSandboxAvailable,
        appIntent,
        appMockIntent
    };
}
