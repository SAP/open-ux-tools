import { join } from 'node:path';
import type { Editor } from 'mem-fs-editor';
import { updateJSON, fileExists, deleteFile } from '../utils/index.js';
import { FileName } from '../project-spec-types.js';
import type { ImportProjectInfo } from '../types.js';

/**
 * Updates the .extconfig.json file for extension projects.
 * Handles WebIDE Personal Edition migration and destination updates.
 *
 * @param fs - mem-fs editor
 * @param rootPath - Root path of the project
 * @param projectInfo - Project information containing extension settings
 */
export function updateExtConfigJson(fs: Editor, rootPath: string, projectInfo: ImportProjectInfo): void {
    type ExtSettings = Record<string, Record<string, unknown>>;
    let extensionProjectSettingsJSON: ExtSettings | undefined;
    let deleteProjectJson = false;
    try {
        // Migration of WebIDE Personal Edition created projects
        let extensionProjectSettingsStr = JSON.stringify(projectInfo.extensionProjectSettings);
        const webDepStr = '/webidedispatcher/destinations/';
        deleteProjectJson = extensionProjectSettingsStr.includes(webDepStr);
        extensionProjectSettingsStr = extensionProjectSettingsStr.replaceAll(webDepStr, '/destinations/');
        extensionProjectSettingsJSON = JSON.parse(extensionProjectSettingsStr) as ExtSettings;
    } catch {
        // Expected: JSON stringify/parse may fail if extensionProjectSettings contains circular references
        // or invalid data. Safe to fallback to original content - migration will proceed with unmodified settings.
        extensionProjectSettingsJSON = projectInfo.extensionProjectSettings as ExtSettings;
    }
    // apply Destination in extensionProjectSettings
    if (
        extensionProjectSettingsJSON?.system &&
        projectInfo.destination &&
        extensionProjectSettingsJSON?.system?.name !== projectInfo.destination
    ) {
        const originalDest = extensionProjectSettingsJSON.system.name;
        extensionProjectSettingsJSON.system.name = projectInfo.destination;

        extensionProjectSettingsJSON.system.sapClient = projectInfo.sapClient ?? '';
        extensionProjectSettingsJSON.system.description = `${projectInfo.destination} connection`;
        if (extensionProjectSettingsJSON.discoveryStatus) {
            extensionProjectSettingsJSON.discoveryStatus.description = `${projectInfo.destination} connection`;
        }
        // Remove optional systemId property
        if (extensionProjectSettingsJSON.system.systemId) {
            delete extensionProjectSettingsJSON.system.systemId;
        }

        try {
            // Update destination in other strings
            let extensionProjectSettingsStr = JSON.stringify(extensionProjectSettingsJSON);
            extensionProjectSettingsStr = extensionProjectSettingsStr.replaceAll(
                `/destinations/${originalDest}`,
                `/destinations/${projectInfo.destination}`
            );
            extensionProjectSettingsJSON = JSON.parse(extensionProjectSettingsStr) as ExtSettings;
        } catch {
            // Expected: JSON stringify/parse may fail if destination replacement creates invalid JSON.
            // Safe to fallback to original content - migration will proceed with unmodified settings.
            extensionProjectSettingsJSON = projectInfo.extensionProjectSettings as ExtSettings;
        }
    }
    // write .extconfig.json for extension project
    updateJSON(fs, join(rootPath, FileName.ExtConfigJson), extensionProjectSettingsJSON);
    const projectJsonPath = join(rootPath, '.project.json');
    if (deleteProjectJson && fileExists(fs, projectJsonPath)) {
        deleteFile(fs, projectJsonPath);
    }
}
