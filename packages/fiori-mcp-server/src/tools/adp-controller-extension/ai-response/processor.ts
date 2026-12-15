import type { AdpControllerExtensionOutput } from '../../../types/index.js';
import { logger } from '../../../utils/logger.js';
import { extractFilesFromResponse, isAllowedTarget } from './parser.js';
import { PathTraversalError, writeExtractedFile, resolveWithinAppPath } from './writer.js';

/**
 * Builds the `disallowed` message for the model from the skipped file paths.
 *
 * @param files File paths that were skipped by the allowlist.
 * @returns The message, or `undefined` when no files were skipped.
 */
function formatDisallowed(files: string[]): string | undefined {
    if (files.length === 0) {
        return undefined;
    }
    return `These files were not written because only webapp/changes/coding/<name>.js|ts and webapp/changes/fragments/<name>.fragment.xml are allowed: ${files.join(', ')}`;
}

/**
 * Persists every file extracted from `aiResponse`. Checks
 * whether each file is an allowed target and skips disallowed files.
 * Stops at the first error, returning whatever changes succeeded so far
 * in the response envelope.
 *
 * @param appPath Adaptation project root directory.
 * @param aiResponse Raw AI response with `**Path:**` markers and code fences.
 * @returns Tool output envelope with `success`, `error`, or `skipped` status.
 */
export function processAiResponse(appPath: string, aiResponse: string): AdpControllerExtensionOutput {
    logger.info('Processing AI response to extract files');
    const extractedFiles = extractFilesFromResponse(aiResponse);
    if (extractedFiles.length === 0) {
        logger.warn(
            'No code blocks with **Path:** markers found in aiResponse — response may be malformed or contain no files'
        );
    } else {
        logger.info(`Extracted ${extractedFiles.length} files from AI response`);
    }

    const changes: string[] = [];
    const disallowed: string[] = [];

    for (const file of extractedFiles) {
        try {
            const relativePath = resolveWithinAppPath(appPath, file.path);
            if (!isAllowedTarget(relativePath)) {
                logger.warn(`Skipping non-allowed target file: ${file.path}`);
                disallowed.push(file.path);
                continue;
            }
            writeExtractedFile(appPath, file, relativePath);
            changes.push(`Created ${relativePath}`);
        } catch (error) {
            if (error instanceof PathTraversalError) {
                logger.error(error.message);
                return {
                    status: 'Error',
                    message: error.message,
                    appPath,
                    changes,
                    disallowed: formatDisallowed(disallowed)
                };
            }
            const message = `Failed to write file ${file.path}: ${
                error instanceof Error ? error.message : String(error)
            }`;
            logger.error(message);
            return { status: 'Error', message, appPath, changes, disallowed: formatDisallowed(disallowed) };
        }
    }

    if (changes.length > 0) {
        return {
            status: 'Success',
            message: `Successfully processed ${changes.length} file(s) for ADP controller extension`,
            appPath,
            changes,
            disallowed: formatDisallowed(disallowed)
        };
    }

    return {
        status: 'Skipped',
        message: 'No files were processed. Provide aiResponse parameter with code blocks to generate files.',
        appPath,
        changes,
        disallowed: formatDisallowed(disallowed)
    };
}
