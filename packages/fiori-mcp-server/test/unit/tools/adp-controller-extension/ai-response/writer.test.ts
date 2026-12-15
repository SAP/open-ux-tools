import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    rmSync,
    symlinkSync,
    writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, sep } from 'node:path';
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

        test('returns a path outside the project for an absolute path outside the project', () => {
            const result = resolveWithinAppPath(appPath, '/etc/passwd');
            expect(result.startsWith('..') || isAbsolute(result)).toBe(true);
        });

        test('returns a path starting with .. for a relative path that escapes via ..', () => {
            expect(resolveWithinAppPath(appPath, '../../etc/passwd')).toMatch(/^\.\./);
        });

        test('returns a path starting with .. for a sibling directory sharing the same prefix', () => {
            const sibling = `${appPath}-sibling/file.js`;
            expect(resolveWithinAppPath(appPath, sibling)).toMatch(/^\.\./);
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

        describe('symlinks', () => {
            const relativePath = ['webapp', 'changes', 'coding', 'MyExt.js'].join(sep);
            const file = { path: 'webapp/changes/coding/MyExt.js', code: '// not allowed' };
            let outside: string;

            beforeEach(() => {
                outside = mkdtempSync(join(tmpdir(), 'adp-writer-outside-'));
                mkdirSync(join(appPath, 'webapp', 'changes'), { recursive: true });
            });

            afterEach(() => {
                rmSync(outside, { recursive: true, force: true });
            });

            test('rejects a parent directory that links outside the project', () => {
                symlinkSync(outside, join(appPath, 'webapp', 'changes', 'coding'), 'junction');

                expect(() => writeExtractedFile(appPath, file, relativePath)).toThrow(PathTraversalError);
                expect(readdirSync(outside)).toEqual([]);
            });

            test('rejects a dangling parent directory link', () => {
                const missing = join(outside, 'missing');
                symlinkSync(missing, join(appPath, 'webapp', 'changes', 'coding'), 'junction');

                expect(() => writeExtractedFile(appPath, file, relativePath)).toThrow();
                expect(existsSync(missing)).toBe(false);
            });

            test('rejects a target file that is a symlink', () => {
                const victim = join(outside, 'victim.txt');
                writeFileSync(victim, 'original');
                mkdirSync(join(appPath, 'webapp', 'changes', 'coding'));
                try {
                    symlinkSync(victim, join(appPath, relativePath), 'file');
                } catch (error) {
                    if ((error as NodeJS.ErrnoException).code === 'EPERM') {
                        return; // Windows without symlink privilege
                    }
                    throw error;
                }

                expect(() => writeExtractedFile(appPath, file, relativePath)).toThrow(PathTraversalError);
                expect(readFileSync(victim, 'utf-8')).toBe('original');
            });

            test('allows a parent directory that links inside the project', () => {
                const realCoding = join(appPath, 'real-coding');
                mkdirSync(realCoding);
                symlinkSync(realCoding, join(appPath, 'webapp', 'changes', 'coding'), 'junction');

                writeExtractedFile(appPath, file, relativePath);

                expect(readFileSync(join(realCoding, 'MyExt.js'), 'utf-8')).toBe('// not allowed');
            });

            test('allows appPath itself to be a symlink', () => {
                const linkedAppPath = join(outside, 'linked-app');
                symlinkSync(appPath, linkedAppPath, 'junction');

                writeExtractedFile(linkedAppPath, file, relativePath);

                expect(readFileSync(join(appPath, relativePath), 'utf-8')).toBe('// not allowed');
            });
        });
    });
});
