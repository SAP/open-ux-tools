import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const packageJson = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8')) as {
    name: string;
    exports: Record<string, Record<string, string>>;
};

describe('package exports', () => {
    test('resolves the public entry for import and for require.resolve, as module caches load it', () => {
        expect(packageJson.exports['.']).toEqual({
            types: './dist/public.d.ts',
            import: './dist/public.js',
            default: './dist/public.js'
        });
        // `@sap-ux/project-access` loadModuleFromProject resolves the entry with require.resolve before importing it.
        const resolved = createRequire(join(packageRoot, 'package.json')).resolve(packageJson.name);
        expect(resolved).toBe(join(packageRoot, 'dist', 'public.js'));
    });
});
