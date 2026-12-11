import { mkdtempSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import {
    PathTraversalError,
    resolveWithinAppPath,
    writeExtractedFile
} from '../../../../../src/tools/adp-controller-extension/ai-response/writer.js';

describe('ai-response/writer', () => {
    let appPath: string;

    beforeEach(() => {
        appPath = mkdtempSync(join(tmpdir(), 'adp-writer-'));
    });

    afterEach(() => {
        rmSync(appPath, { recursive: true, force: true });
    });

    describe('resolveWithinAppPath', () => {
        test('accepts a relative path inside the project', () => {
            expect(resolveWithinAppPath(appPath, 'webapp/changes/coding/A.js')).toBe(
                ['webapp', 'changes', 'coding', 'A.js'].join(sep)
            );
        });

        test('accepts an absolute path inside the project', () => {
            const inside = join(appPath, 'webapp', 'changes', 'coding', 'A.js');
            expect(resolveWithinAppPath(appPath, inside)).toBe(['webapp', 'changes', 'coding', 'A.js'].join(sep));
        });

        test('normalises backslashes', () => {
            expect(resolveWithinAppPath(appPath, 'webapp\\changes\\coding\\A.js')).toBe(
                ['webapp', 'changes', 'coding', 'A.js'].join(sep)
            );
        });

        test('rejects an absolute path outside the project', () => {
            expect(() => resolveWithinAppPath(appPath, '/etc/passwd')).toThrow(PathTraversalError);
        });

        test('rejects a relative path that escapes via ..', () => {
            expect(() => resolveWithinAppPath(appPath, '../../etc/passwd')).toThrow(PathTraversalError);
        });

        test('rejects a sibling directory sharing the same prefix', () => {
            const sibling = `${appPath}-sibling/file.js`;
            expect(() => resolveWithinAppPath(appPath, sibling)).toThrow(PathTraversalError);
        });
    });

    describe('writeExtractedFile', () => {
        test('writes a file at the given relative path and creates parent directories', () => {
            const relativePath = ['webapp', 'changes', 'coding', 'MyExt.js'].join(sep);

            writeExtractedFile(appPath, { path: 'webapp/changes/coding/MyExt.js', code: '// hello' }, relativePath);

            const writtenPath = join(appPath, 'webapp', 'changes', 'coding', 'MyExt.js');
            expect(existsSync(writtenPath)).toBe(true);
            expect(readFileSync(writtenPath, 'utf-8')).toBe('// hello');
        });

        test('writes to the relative path, not to file.path', () => {
            const relativePath = ['webapp', 'changes', 'fragments', 'Resolved.fragment.xml'].join(sep);

            writeExtractedFile(
                appPath,
                { path: './webapp/changes/fragments/Raw.fragment.xml', code: '<x/>' },
                relativePath
            );

            expect(existsSync(join(appPath, 'webapp', 'changes', 'fragments', 'Resolved.fragment.xml'))).toBe(true);
            expect(existsSync(join(appPath, 'webapp', 'changes', 'fragments', 'Raw.fragment.xml'))).toBe(false);
        });

        test('overwrites an existing file', () => {
            const relativePath = ['webapp', 'changes', 'coding', 'MyExt.js'].join(sep);
            writeExtractedFile(appPath, { path: 'webapp/changes/coding/MyExt.js', code: '// v1' }, relativePath);

            writeExtractedFile(appPath, { path: 'webapp/changes/coding/MyExt.js', code: '// v2' }, relativePath);

            expect(readFileSync(join(appPath, relativePath), 'utf-8')).toBe('// v2');
        });
    });
});
