import { create as createStorage } from 'mem-fs';
import { create } from 'mem-fs-editor';
import { join, basename } from 'node:path';
import { DirName } from '@sap-ux/project-access';
import { LAUNCH_JSON_FILE } from '../types/index.js';
import type {
    FioriOptions,
    LaunchJSON,
    UpdateWorkspaceFolderOptions,
    DebugOptions,
    LaunchConfig
} from '../types/index.js';
import type { MemFsEditor as Editor } from 'mem-fs-editor';
import { generateNewFioriLaunchConfig } from './utils.js';
import { updateLaunchJSON } from './writer.js';
import { applyEdits, modify, parse, stripComments } from 'jsonc-parser';
import type { ParseError } from 'jsonc-parser';
import { handleWorkspaceConfig } from '../debug-config/workspaceManager.js';
import { configureLaunchJsonFile } from '../debug-config/config.js';
import type { Logger } from '@sap-ux/logger';
import { t } from '../i18n.js';

const LAUNCH_JSON_VERSION = '0.2.0';

/**
 * Writes the `launch.json` file with the specified configurations. If the file already exists, it will be overwritten.
 *
 * @param {Editor} fs - The file system editor used to write the `launch.json` file.
 * @param {string} launchJSONPath - The full path to the `launch.json` file.
 * @param {LaunchConfig[]} configurations - An array of launch configurations to be included in the `launch.json` file.
 * @returns {void}
 */
function writeLaunchJsonFile(fs: Editor, launchJSONPath: string, configurations: LaunchConfig[]): void {
    const newLaunchJSONContent = { version: LAUNCH_JSON_VERSION, configurations };
    fs.write(launchJSONPath, JSON.stringify(newLaunchJSONContent, null, 4));
}

/**
 * Makes sure that an existing `launch.json` has a `configurations` array, so new configurations can be added to it.
 * A file that is empty, contains only comments or has no `configurations` (for example `{}`) is completed, its
 * existing content and comments are kept.
 *
 * @param fs - The file system editor used to read and write the `launch.json` file.
 * @param launchJSONPath - The full path to the `launch.json` file.
 * @returns The number of launch configurations the file contains.
 * @throws If the file has a `configurations` property that is not an array or if the file is malformed.
 */
function ensureConfigurationsArray(fs: Editor, launchJSONPath: string): number {
    const content = fs.read(launchJSONPath);
    const errors: ParseError[] = [];
    // Allow trailing commas since .vscode/launch.json is a JSONC file
    const launchJson: unknown = parse(content, errors, { allowTrailingComma: true });

    // Check if the file is truly empty (only whitespace and/or comments)
    // Strip BOM (U+FEFF) before checking if content is empty
    const strippedContent = stripComments(content)
        .replace(/^\uFEFF/, '')
        .trim();
    const isEmptyOrCommentsOnly = strippedContent.length === 0;

    // Filter out BOM error (error code 1 at offset 0) - it's recoverable
    const nonRecoverableErrors = errors.filter((e) => !(e.error === 1 && e.offset === 0));

    // If there are non-recoverable parse errors and the file is not empty/comments-only, throw an error
    if (nonRecoverableErrors.length > 0 && !isEmptyOrCommentsOnly) {
        throw new Error(
            t('error.malformedLaunchJson', { file: launchJSONPath, interpolation: { escapeValue: false } })
        );
    }

    const formattingOptions = { tabSize: 4, insertSpaces: true };
    if (typeof launchJson !== 'object' || launchJson === null || Array.isArray(launchJson)) {
        const completed = { version: LAUNCH_JSON_VERSION, configurations: [] };
        fs.write(launchJSONPath, applyEdits(content, modify(content, [], completed, { formattingOptions })));
        return 0;
    }
    const { version, configurations } = launchJson as Partial<LaunchJSON>;
    if (configurations !== undefined && configurations !== null && !Array.isArray(configurations)) {
        throw new Error(
            t('error.invalidConfigurations', { file: launchJSONPath, interpolation: { escapeValue: false } })
        );
    }
    if (Array.isArray(configurations) && version !== undefined) {
        return configurations.length;
    }
    let updated = content;
    if (version === undefined) {
        updated = applyEdits(updated, modify(updated, ['version'], LAUNCH_JSON_VERSION, { formattingOptions }));
    }
    if (!Array.isArray(configurations)) {
        updated = applyEdits(updated, modify(updated, ['configurations'], [], { formattingOptions }));
    }
    fs.write(launchJSONPath, updated);
    return Array.isArray(configurations) ? configurations.length : 0;
}

/**
 * Handles the case where there are no debug options provided. It either enhances an existing `launch.json`
 * file with a new launch configuration or creates a new `launch.json` file with the initial configuration.
 *
 * @param {string} rootFolder - The root directory where the `launch.json` file is located or will be created.
 * @param {FioriOptions} fioriOptions - The options used to generate the new launch configuration for the `launch.json` file.
 * @param {Editor} fs - The file system editor used to read and write the `launch.json` file.
 * @returns {Promise<Editor>} - A promise that resolves with the file system editor after the `launch.json` file has been
 *     updated or created.
 */
async function handleNoDebugOptions(rootFolder: string, fioriOptions: FioriOptions, fs: Editor): Promise<Editor> {
    const launchJsonWritePath = join(rootFolder, DirName.VSCode, LAUNCH_JSON_FILE);
    if (fs.exists(launchJsonWritePath)) {
        // launch.json exists, enhance existing file with new config
        const launchConfig = generateNewFioriLaunchConfig(rootFolder, fioriOptions);
        const configurationCount = ensureConfigurationsArray(fs, launchJsonWritePath);
        await updateLaunchJSON(
            launchConfig,
            launchJsonWritePath,
            ['configurations', configurationCount + 1],
            {
                isArrayInsertion: true
            },
            fs
        );
        return fs;
    }
    // launch.json is missing, new file with new config
    const configurations = [generateNewFioriLaunchConfig(rootFolder, fioriOptions)];
    writeLaunchJsonFile(fs, launchJsonWritePath, configurations);
    return fs;
}

/**
 * Adds launch configurations to an existing `launch.json` file. Existing configurations are kept.
 *
 * @param {Editor} fs - The file system editor to read and write the `launch.json` file.
 * @param {string} launchJSONPath - The path to the existing `launch.json` file.
 * @param {LaunchConfig[]} configurations - An array of new launch configurations to be added.
 * @returns {Promise<void>} - A promise that resolves once the configurations have been added to the file.
 */
async function addConfigurationsToLaunchJson(
    fs: Editor,
    launchJSONPath: string,
    configurations: LaunchConfig[]
): Promise<void> {
    const configurationCount = ensureConfigurationsArray(fs, launchJSONPath);
    for (const config of configurations) {
        await updateLaunchJSON(
            config,
            launchJSONPath,
            ['configurations', configurationCount + 1],
            {
                isArrayInsertion: true
            },
            fs
        );
    }
}

/**
 * Updates the workspace folders in VS Code if update options are provided.
 *
 * This function checks if updateWorkspaceFolders is defined and contains valid data.
 * If a valid uri and vscode instance are provided, it adds the specified workspace folder to VS Code.
 *
 * @param {UpdateWorkspaceFolderOptions} [updateWorkspaceFolders] - The options for updating workspace folders.
 * @param {Uri} updateWorkspaceFolders.uri - The URI of the workspace folder to be added.
 * @param {typeof vscode} updateWorkspaceFolders.vscode - The VS Code instance used for updating the workspace.
 * @param {string} updateWorkspaceFolders.projectName - The name of the workspace folder to be added.
 */
export function updateWorkspaceFoldersIfNeeded(updateWorkspaceFolders?: UpdateWorkspaceFolderOptions): void {
    if (updateWorkspaceFolders) {
        const { uri, vscode, projectName } = updateWorkspaceFolders;
        if (uri && vscode) {
            const currentWorkspaceFolders = vscode.workspace.workspaceFolders || [];
            vscode.workspace.updateWorkspaceFolders(currentWorkspaceFolders.length, undefined, {
                name: projectName,
                uri
            });
        }
    }
}

/**
 * Handles the creation and configuration of the `launch.json` file based on debug options.
 * This function processes workspace configuration, updates the `launch.json` file if it exists,
 * and creates it if it does not. Additionally, it updates workspace folders if applicable.
 *
 * @param rootFolder - root folder.
 * @param {Editor} fs - The file system editor to read and write the `launch.json` file.
 * @param {DebugOptions} debugOptions - Debug configuration options that dictate how the `launch.json`
 *     should be generated and what commands should be logged.
 * @param {FioriOptions} fioriOptions - Options for the Fiori application - the html file for start commands and whether to enable reload.
 * @param {Logger} logger - Logger instance for logging information or warnings.
 * @returns {Promise<Editor>} - Returns the file system editor after potentially modifying the workspace
 *     and updating or creating the `launch.json` file.
 */
async function handleDebugOptions(
    rootFolder: string,
    fs: Editor,
    debugOptions: DebugOptions,
    { startFile, enableVSCodeReload = true }: FioriOptions,
    logger?: Logger
): Promise<Editor> {
    const { launchJsonPath, workspaceFolderUri, cwd, appNotInWorkspace } = handleWorkspaceConfig(
        rootFolder,
        debugOptions
    );
    const configurations = configureLaunchJsonFile(rootFolder, cwd, debugOptions, startFile).configurations;

    // If the `addStartCmd` option is set to `true`, the `npm start` command is used to start the server.
    const npmCommand = debugOptions.addStartCmd ? 'start' : 'run start-mock';
    logger?.info(
        t('info.startServerMessage', {
            folder: basename(rootFolder),
            npmCommand
        })
    );
    const launchJsonWritePath = join(launchJsonPath, DirName.VSCode, LAUNCH_JSON_FILE);
    if (!fs.exists(launchJsonWritePath) || appNotInWorkspace) {
        // An existing `launch.json` is replaced if it is in `.vscode` but the app is not added to the workspace,
        // since the launch config is then generated in the app folder.
        writeLaunchJsonFile(fs, launchJsonWritePath, configurations);
    } else {
        await addConfigurationsToLaunchJson(fs, launchJsonWritePath, configurations);
    }

    // Conditionally update workspace folders based on the enableVSCodeReload flag
    if (enableVSCodeReload) {
        // The `workspaceFolderUri` is a URI obtained from VS Code that specifies the path to the workspace folder.
        // This URI is populated when a reload of the workspace is required. It allows us to identify and update
        // the workspace folder correctly within VS Code.
        const updateWorkspaceFolders = workspaceFolderUri
            ? ({
                  uri: workspaceFolderUri,
                  projectName: basename(rootFolder),
                  vscode: debugOptions.vscode
              } as UpdateWorkspaceFolderOptions)
            : undefined;
        updateWorkspaceFoldersIfNeeded(updateWorkspaceFolders);
    }
    return fs;
}

/**
 * Enhance or create the launch.json file with new launch config.
 *
 * @param rootFolder - workspace root folder.
 * @param fioriOptions - options for the new launch config.
 * @param fs - optional, the memfs editor instance.
 * @param logger - optional, the logger instance.
 * @returns memfs editor instance.
 */
export async function createLaunchConfig(
    rootFolder: string,
    fioriOptions: FioriOptions,
    fs?: Editor,
    logger?: Logger
): Promise<Editor> {
    fs = fs ?? create(createStorage());
    const debugOptions = fioriOptions.debugOptions;
    if (!debugOptions) {
        return await handleNoDebugOptions(rootFolder, fioriOptions, fs);
    }
    if (!debugOptions.vscode) {
        return fs;
    }
    return await handleDebugOptions(rootFolder, fs, debugOptions, fioriOptions, logger);
}
