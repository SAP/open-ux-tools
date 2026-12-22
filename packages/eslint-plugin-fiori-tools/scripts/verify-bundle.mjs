/**
 * Verifies that the shipped `lib` folder is self-contained: every bare (non-relative) import
 * must be a Node.js builtin or a package declared in `dependencies`, `peerDependencies` or
 * `optionalDependencies`. Everything else is expected to have been bundled by esbuild.
 *
 * Why: `lib` is produced by `esbuild.mjs`, but the package's tsconfig is also consumed via
 * project references (`tsc --build` in dependent packages). If tsc ever emits into `lib`, it
 * overwrites the bundle with unbundled output that imports devDependencies (e.g.
 * `@babel/eslint-parser`), which are not installed for consumers.
 *
 * Limitation: only static `import`/`export ... from`/`import()` and literal `require('x')` calls are seen. A
 * `require('x')` through a `createRequire` result (as the bundle banner defines) is not detected, and scanning
 * the text for it would also match `require(...)` inside generated-code strings and block valid publishes.
 *
 * Used by `verify-bundle-cli.mjs` (the `prepack` script, blocks publishing a broken package) and by the unit tests.
 */
import { build } from 'esbuild';
import { builtinModules } from 'node:module';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * @param {string} dir - directory to scan
 * @returns {string[]} absolute paths of all .js files below dir
 */
function findJsFiles(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const entryPath = join(dir, entry.name);
        if (entry.isDirectory()) {
            return findJsFiles(entryPath);
        }
        return entryPath.endsWith('.js') ? [entryPath] : [];
    });
}

/**
 * @param {string} specifier - import specifier, e.g. `@scope/name/sub/path` or `name/sub`
 * @returns {string} the package name
 */
function toPackageName(specifier) {
    const parts = specifier.split('/');
    return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

/**
 * Finds imports in the built `lib` folder that are not available to consumers of the package.
 *
 * @param {string} packageRoot - absolute path of the package folder (contains package.json and lib)
 * @returns {Promise<Map<string, string[]>>} undeclared package name -> files (relative to lib) importing it
 */
export async function findUndeclaredImports(packageRoot) {
    const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
    const declared = new Set([
        ...Object.keys(pkg.dependencies ?? {}),
        ...Object.keys(pkg.peerDependencies ?? {}),
        ...Object.keys(pkg.optionalDependencies ?? {})
    ]);
    const libDir = join(packageRoot, 'lib');
    const entryPoints = existsSync(libDir) ? findJsFiles(libDir) : [];
    if (entryPoints.length === 0) {
        throw new Error(`No JavaScript files found in ${libDir}. Run the build first.`);
    }

    // Let esbuild parse the files: it follows relative imports and reports every bare import as external.
    const { metafile } = await build({
        entryPoints,
        absWorkingDir: packageRoot, // makes metafile paths relative to the package
        bundle: true,
        packages: 'external',
        platform: 'node',
        format: 'esm',
        write: false,
        outdir: join(packageRoot, '.verify-bundle-out'),
        metafile: true,
        logLevel: 'silent'
    });

    const undeclared = new Map();
    for (const [file, input] of Object.entries(metafile.inputs)) {
        for (const imported of input.imports) {
            if (!imported.external) {
                continue;
            }
            const specifier = imported.path;
            const isBuiltin = specifier.startsWith('node:') || builtinModules.includes(specifier);
            const name = toPackageName(specifier);
            if (isBuiltin || declared.has(name)) {
                continue;
            }
            const importers = undeclared.get(name) ?? [];
            if (!importers.includes(file)) {
                importers.push(file);
            }
            undeclared.set(name, importers);
        }
    }
    return undeclared;
}

/**
 * Runs the verification and throws if `lib` imports packages that consumers will not have.
 *
 * @param {string} packageRoot - absolute path of the package folder
 */
export async function verifyBundle(packageRoot) {
    const undeclared = await findUndeclaredImports(packageRoot);
    if (undeclared.size > 0) {
        const details = [...undeclared].map(([name, files]) => `  - ${name} (imported by ${files.join(', ')})`);
        throw new Error(
            `lib is not self-contained. These packages are imported but not declared in dependencies/peerDependencies:\n` +
                `${details.join('\n')}\n` +
                `This usually means lib/ was overwritten by tsc output instead of the esbuild bundle ` +
                `(check for 'tsc --build' in dependent packages emitting into lib), or a dependency ` +
                `needs to be bundled/declared.`
        );
    }
}
