import { lstatSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { logger } from '../../../utils/logger.js';
import type { ExtractedFile } from '../types.js';

/**
 * Raised when an extracted file path resolves outside the adaptation project
 * root. Callers convert it into an `error` tool response.
 */
export class PathTraversalError extends Error {
    /**
     * @param appPath Adaptation project root.
     * @param requestedPath Path supplied by the AI response.
     */
    constructor(appPath: string, requestedPath: string) {
        super(`File path ${requestedPath} is outside the application path ${appPath}`);
        this.name = 'PathTraversalError';
    }
}

/**
 * Checks whether `target` is `root` or inside it. Both must be absolute.
 *
 * @param root Absolute root directory.
 * @param target Absolute path to check.
 * @returns True if `target` is `root` or a descendant of it.
 */
function isInside(root: string, target: string): boolean {
    const rootWithSep = root.endsWith(sep) ? root : root + sep;
    return target === root || target.startsWith(rootWithSep);
}

/**
 * Resolves a path supplied by the model against `appPath`. Accepts absolute
 * and relative inputs. Paths outside `appPath` come back starting with `..`
 * (or absolute on a different Windows drive); the allowlist rejects them.
 *
 * @param appPath Adaptation project root directory.
 * @param requestedPath Path supplied by the AI response (slash- or
 *   backslash-separated, absolute or relative).
 * @returns The resolved path, expressed relative to `appPath`.
 */
export function resolveWithinAppPath(appPath: string, requestedPath: string): string {
    const normalizedInput = requestedPath.replaceAll('\\', '/');
    const resolvedAppPath = resolve(appPath);
    const resolvedFilePath = isAbsolute(normalizedInput)
        ? resolve(normalizedInput)
        : resolve(resolvedAppPath, normalizedInput);

    return relative(resolvedAppPath, resolvedFilePath);
}

/**
 * Returns the closest ancestor of `path` (or `path` itself) that has a
 * directory entry. Uses `lstat` so dangling symlinks count as existing.
 *
 * @param path Absolute path to start from.
 * @returns The nearest existing ancestor path.
 */
function getNearestExistingAncestor(path: string): string {
    let current = path;
    while (true) {
        try {
            lstatSync(current);
            return current;
        } catch {
            const parent = dirname(current);
            if (parent === current) {
                return current;
            }
            current = parent;
        }
    }
}

/**
 * Checks whether `path` is a symlink or a hard-linked file. Missing paths return false.
 *
 * @param path Absolute path to check.
 * @returns True if `path` is a symbolic link or a file with more than one hard link.
 */
function isLinkedFile(path: string): boolean {
    try {
        const stats = lstatSync(path);
        return stats.isSymbolicLink() || (stats.isFile() && stats.nlink > 1);
    } catch {
        return false;
    }
}

/**
 * Writes a single extracted file under `appPath`, creating parent
 * directories as needed.
 *
 * @param appPath Adaptation project root directory.
 * @param file Extracted file produced by the parser.
 * @param relativePath Path relative to `appPath` where the file should be written.
 * @throws {PathTraversalError} If an existing parent resolves outside `appPath` via a symlink,
 *   or the target file is a symlink or hard link.
 */
export function writeExtractedFile(appPath: string, file: ExtractedFile, relativePath: string): void {
    const fullPath = join(appPath, relativePath);
    const realRoot = realpathSync(appPath);
    const realAncestor = realpathSync(getNearestExistingAncestor(dirname(fullPath)));
    if (!isInside(realRoot, realAncestor) || isLinkedFile(fullPath)) {
        throw new PathTraversalError(appPath, relativePath);
    }
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, file.code, 'utf-8');
    logger.info(`Created file: ${relativePath}`);
}
