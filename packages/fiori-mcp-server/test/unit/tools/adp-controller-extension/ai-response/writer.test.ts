import { jest } from '@jest/globals';
import { isAbsolute, join, resolve, sep } from 'node:path';

const mockLstatSync = jest.fn<(path: string) => { isSymbolicLink(): boolean; isFile(): boolean; nlink: number }>();
const mockRealpathSync = jest.fn<(path: string) => string>();
const mockMkdirSync = jest.fn<(path: string, options: { recursive: boolean }) => void>();
const mockWriteFileSync = jest.fn<(path: string, data: string, encoding: string) => void>();
jest.unstable_mockModule('node:fs', () => ({
    lstatSync: mockLstatSync,
    realpathSync: mockRealpathSync,
    mkdirSync: mockMkdirSync,
    writeFileSync: mockWriteFileSync
}));

jest.unstable_mockModule('../../../../../src/utils/logger.js', () => ({
    logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
}));

const { PathTraversalError, resolveWithinAppPath, writeExtractedFile } =
    await import('../../../../../src/tools/adp-controller-extension/ai-response/writer.js');

const APP_PATH = resolve(sep, 'project');
const OUTSIDE = resolve(sep, 'outside');
const inApp = (...parts: string[]): string => join(APP_PATH, ...parts);

/**
 * Fake filesystem state for one test.
 * - `existing`: paths that have a directory entry
 * - `links`: directory links (path → real target); also applied to everything below the link
 * - `dangling`: links whose target does not exist
 * - `fileLinks`: paths that are symlinks to files
 * - `hardLinks`: regular files with a second hard link
 */
interface FakeFs {
    existing?: string[];
    links?: Record<string, string>;
    dangling?: string[];
    fileLinks?: string[];
    hardLinks?: string[];
}

const enoent = (path: string): Error => Object.assign(new Error(`ENOENT: ${path}`), { code: 'ENOENT' });

function setupFs({ existing = [], links = {}, dangling = [], fileLinks = [], hardLinks = [] }: FakeFs): void {
    const present = new Set([...existing, ...Object.keys(links), ...dangling, ...fileLinks, ...hardLinks]);
    mockLstatSync.mockImplementation((path) => {
        if (!present.has(path)) {
            throw enoent(path);
        }
        const isLink = fileLinks.includes(path) || path in links || dangling.includes(path);
        return { isSymbolicLink: () => isLink, isFile: () => !isLink, nlink: hardLinks.includes(path) ? 2 : 1 };
    });
    mockRealpathSync.mockImplementation((path) => {
        if (dangling.includes(path)) {
            throw enoent(path);
        }
        const link = Object.keys(links).find((l) => path === l || path.startsWith(l + sep));
        return link ? links[link] + path.slice(link.length) : path;
    });
}

describe('ai-response/writer', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('resolveWithinAppPath', () => {
        test('accepts a relative path inside the project', () => {
            expect(resolveWithinAppPath(APP_PATH, 'webapp/changes/coding/A.js')).toBe(
                ['webapp', 'changes', 'coding', 'A.js'].join(sep)
            );
        });

        test('accepts an absolute path inside the project', () => {
            const inside = inApp('webapp', 'changes', 'coding', 'A.js');
            expect(resolveWithinAppPath(APP_PATH, inside)).toBe(['webapp', 'changes', 'coding', 'A.js'].join(sep));
        });

        test('normalises backslashes', () => {
            expect(resolveWithinAppPath(APP_PATH, 'webapp\\changes\\coding\\A.js')).toBe(
                ['webapp', 'changes', 'coding', 'A.js'].join(sep)
            );
        });

        test('returns a path outside the project for an absolute path outside the project', () => {
            const result = resolveWithinAppPath(APP_PATH, '/etc/passwd');
            expect(result.startsWith('..') || isAbsolute(result)).toBe(true);
        });

        test('returns a path starting with .. for a relative path that escapes via ..', () => {
            expect(resolveWithinAppPath(APP_PATH, '../../etc/passwd')).toMatch(/^\.\./);
        });

        test('returns a path starting with .. for a sibling directory sharing the same prefix', () => {
            const sibling = `${APP_PATH}-sibling/file.js`;
            expect(resolveWithinAppPath(APP_PATH, sibling)).toMatch(/^\.\./);
        });
    });

    describe('writeExtractedFile', () => {
        const relativePath = ['webapp', 'changes', 'coding', 'MyExt.js'].join(sep);
        const fullPath = inApp('webapp', 'changes', 'coding', 'MyExt.js');
        const file = { path: 'webapp/changes/coding/MyExt.js', code: '// hello' };

        test('creates parent directories and writes the file', () => {
            setupFs({ existing: [APP_PATH] });

            writeExtractedFile(APP_PATH, file, relativePath);

            expect(mockMkdirSync).toHaveBeenCalledWith(inApp('webapp', 'changes', 'coding'), { recursive: true });
            expect(mockWriteFileSync).toHaveBeenCalledWith(fullPath, '// hello', 'utf-8');
        });

        test('writes to the relative path, not to file.path', () => {
            setupFs({ existing: [APP_PATH] });
            const resolved = ['webapp', 'changes', 'fragments', 'Resolved.fragment.xml'].join(sep);

            writeExtractedFile(
                APP_PATH,
                { path: './webapp/changes/fragments/Raw.fragment.xml', code: '<x/>' },
                resolved
            );

            expect(mockWriteFileSync).toHaveBeenCalledWith(
                inApp('webapp', 'changes', 'fragments', 'Resolved.fragment.xml'),
                '<x/>',
                'utf-8'
            );
        });

        test('writes when the target already exists as a regular file', () => {
            setupFs({
                existing: [
                    APP_PATH,
                    inApp('webapp'),
                    inApp('webapp', 'changes'),
                    inApp('webapp', 'changes', 'coding'),
                    fullPath
                ]
            });

            writeExtractedFile(APP_PATH, file, relativePath);

            expect(mockWriteFileSync).toHaveBeenCalledWith(fullPath, '// hello', 'utf-8');
        });

        test('checks the realpath of the nearest existing parent directory', () => {
            setupFs({ existing: [APP_PATH, inApp('webapp')] });

            writeExtractedFile(APP_PATH, file, relativePath);

            expect(mockRealpathSync).toHaveBeenCalledWith(APP_PATH);
            expect(mockRealpathSync).toHaveBeenCalledWith(inApp('webapp'));
        });

        describe('symlinks', () => {
            const projectDirs = [APP_PATH, inApp('webapp'), inApp('webapp', 'changes')];
            const coding = inApp('webapp', 'changes', 'coding');

            test('rejects a parent directory that links outside the project', () => {
                setupFs({ existing: projectDirs, links: { [coding]: OUTSIDE } });

                expect(() => writeExtractedFile(APP_PATH, file, relativePath)).toThrow(PathTraversalError);
                expect(mockMkdirSync).not.toHaveBeenCalled();
                expect(mockWriteFileSync).not.toHaveBeenCalled();
            });

            test('rejects a dangling parent directory link', () => {
                setupFs({ existing: projectDirs, dangling: [coding] });

                expect(() => writeExtractedFile(APP_PATH, file, relativePath)).toThrow('ENOENT');
                expect(mockMkdirSync).not.toHaveBeenCalled();
                expect(mockWriteFileSync).not.toHaveBeenCalled();
            });

            test('rejects a target file that is a symlink', () => {
                setupFs({ existing: [...projectDirs, coding], fileLinks: [fullPath] });

                expect(() => writeExtractedFile(APP_PATH, file, relativePath)).toThrow(PathTraversalError);
                expect(mockMkdirSync).not.toHaveBeenCalled();
                expect(mockWriteFileSync).not.toHaveBeenCalled();
            });

            test('rejects a target file that is a hard link', () => {
                setupFs({ existing: [...projectDirs, coding], hardLinks: [fullPath] });

                expect(() => writeExtractedFile(APP_PATH, file, relativePath)).toThrow(PathTraversalError);
                expect(mockMkdirSync).not.toHaveBeenCalled();
                expect(mockWriteFileSync).not.toHaveBeenCalled();
            });

            test('allows a parent directory that links inside the project', () => {
                setupFs({ existing: projectDirs, links: { [coding]: inApp('real-coding') } });

                writeExtractedFile(APP_PATH, file, relativePath);

                expect(mockWriteFileSync).toHaveBeenCalledWith(fullPath, '// hello', 'utf-8');
            });

            test('allows appPath itself to be a symlink', () => {
                const realProject = resolve(sep, 'real', 'project');
                setupFs({ existing: projectDirs, links: { [APP_PATH]: realProject } });

                writeExtractedFile(APP_PATH, file, relativePath);

                expect(mockWriteFileSync).toHaveBeenCalledWith(fullPath, '// hello', 'utf-8');
            });
        });
    });
});
