import { jest } from '@jest/globals';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findUndeclaredImports, verifyBundle } from '../scripts/verify-bundle.mjs';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

// Every test starts an esbuild process; on loaded CI runners this can exceed jest's default 5s.
jest.setTimeout(60_000);

/**
 * Creates a fake package folder with the given package.json content and lib files.
 * @param packageJson - content of package.json
 * @param libFiles - map of file path (relative to lib) to file content
 * @returns path of the created package folder
 */
function createFakePackage(packageJson: object, libFiles: Record<string, string>): string {
    const root = mkdtempSync(join(tmpdir(), 'verify-bundle-'));
    writeFileSync(join(root, 'package.json'), JSON.stringify(packageJson));
    for (const [file, content] of Object.entries(libFiles)) {
        const target = join(root, 'lib', file);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, content);
    }
    return root;
}

describe('verify-bundle', () => {
    const created: string[] = [];
    const fakePackage = (packageJson: object, libFiles: Record<string, string>): string => {
        const root = createFakePackage(packageJson, libFiles);
        created.push(root);
        return root;
    };

    afterAll(() => {
        created.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
    });

    test('accepts builtins, declared dependencies, peer dependencies and relative imports', async () => {
        const root = fakePackage(
            { dependencies: { dep: '1.0.0', '@scope/dep': '1.0.0' }, peerDependencies: { peer: '^1' } },
            {
                'index.js': [
                    "import { readFileSync } from 'node:fs';",
                    "import { join } from 'path';",
                    "import { promises } from 'fs/promises';",
                    "import dep from 'dep';",
                    "import sub from 'dep/sub/path.js';",
                    "import scoped from '@scope/dep/sub';",
                    "import peer from 'peer';",
                    "import { helper } from './helper.js';",
                    'export { readFileSync, join, promises, dep, sub, scoped, peer, helper };'
                ].join('\n'),
                'helper.js': 'export const helper = 1;'
            }
        );

        await expect(findUndeclaredImports(root)).resolves.toEqual(new Map());
        await expect(verifyBundle(root)).resolves.toBeUndefined();
    });

    test('reports undeclared imports, e.g. unbundled tsc output importing devDependencies', async () => {
        const root = fakePackage(
            { dependencies: { dep: '1.0.0' }, devDependencies: { '@babel/eslint-parser': '8.0.7', globals: '17' } },
            {
                'index.js': [
                    "import babelParser from '@babel/eslint-parser';",
                    "import globals from 'globals';",
                    "import { rules } from './rules/index.js';",
                    'export { babelParser, globals, rules };'
                ].join('\n'),
                'rules/index.js':
                    "import dep from 'dep';\nimport { createSyncFn } from 'synckit';\nexport const rules = [dep, createSyncFn];"
            }
        );

        const undeclared = await findUndeclaredImports(root);

        expect([...undeclared.keys()].sort()).toEqual(['@babel/eslint-parser', 'globals', 'synckit']);
        expect(undeclared.get('synckit')).toEqual(['lib/rules/index.js']);
        await expect(verifyBundle(root)).rejects.toThrow(/lib is not self-contained[\s\S]*@babel\/eslint-parser/);
    });

    test('fails when lib is empty because the build did not run', async () => {
        const root = fakePackage({}, {});

        await expect(findUndeclaredImports(root)).rejects.toThrow(/No JavaScript files found/);
    });

    // Guards against lib/ being overwritten by tsc output (e.g. `tsc --build` in a dependent package)
    // which published an unusable 10.18.x release. Requires `pnpm build` to have run.
    const describeIfBuilt = existsSync(join(packageRoot, 'lib', 'index.js')) ? describe : describe.skip;
    describeIfBuilt('built lib', () => {
        test('is self-contained: only imports builtins and declared dependencies', async () => {
            await expect(verifyBundle(packageRoot)).resolves.toBeUndefined();
        });
    });
});
