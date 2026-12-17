import { join } from 'node:path';
import type { MemFsEditor as Editor } from 'mem-fs-editor';

/**
 * `mem-fs-editor@12` narrows `globOptions` to a subset of `tinyglobby`'s options that omits
 * `ignore`, even though `ignore` is still honoured at runtime. Re-add it for the call sites
 * that rely on it.
 */
export type GlobOptionsWithIgnore = NonNullable<NonNullable<Parameters<Editor['copyTpl']>[3]>['globOptions']> & {
    ignore?: string | readonly string[];
};

/**
 * `copyTpl` options with the `globOptions.ignore` gap re-added (see {@link GlobOptionsWithIgnore}).
 */
export type CopyOptionsWithIgnore = Omit<NonNullable<Parameters<Editor['copyTpl']>[3]>, 'globOptions'> & {
    globOptions?: GlobOptionsWithIgnore;
};

/**
 * Renames already-copied files in the mem-fs store.
 *
 * `mem-fs-editor@12` removed `copyTpl`'s `processDestinationPath` rename callback, so renaming is
 * done after the templates have been rendered. The rename works on the store directly instead of
 * using `fs.move()`, because `copy` and `delete` treat their source as a glob and therefore fail, or
 * silently match nothing, when the path contains characters such as `(`, `[` or `{`.
 *
 * Each renamed source is left in the store as a `state: 'deleted'` entry, as `fs.delete()` would, so
 * it remains visible in `fs.dump()`.
 *
 * @param fs - The `mem-fs-editor` instance used for file operations.
 * @param basePath - The base path the rename callback operates relative to.
 * @param rename - Maps a `basePath`-relative POSIX path to its renamed path.
 */
export function renameInStore(fs: Editor, basePath: string, rename: (relPath: string) => string): void {
    for (const [relPath, entry] of Object.entries(fs.dump(basePath))) {
        if (entry.state === 'deleted') {
            continue;
        }
        const renamedPath = rename(relPath);
        if (renamedPath === relPath) {
            continue;
        }
        const source = fs.store.get(join(basePath, relPath));
        if (source.contents === null) {
            continue;
        }
        fs.write(join(basePath, renamedPath), source.contents);
        source.state = 'deleted';
        source.contents = null;
        fs.store.add(source);
    }
}
