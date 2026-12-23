import { jest } from '@jest/globals';
import { sep } from 'node:path';

// Mock writer so we can simulate write failures without touching the filesystem.
const mockWriteExtractedFile = jest.fn<any>();
const mockResolveWithinAppPath = jest.fn<any>();
jest.unstable_mockModule('../../../../../src/tools/adp-controller-extension/ai-response/writer.js', () => ({
    PathTraversalError: class PathTraversalError extends Error {
        constructor(appPath: string, requestedPath: string) {
            super(`File path ${requestedPath} is outside the application path ${appPath}`);
            this.name = 'PathTraversalError';
        }
    },
    resolveWithinAppPath: mockResolveWithinAppPath,
    writeExtractedFile: mockWriteExtractedFile
}));

jest.unstable_mockModule('../../../../../src/utils/logger.js', () => ({
    logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
}));

const { processAiResponse } =
    await import('../../../../../src/tools/adp-controller-extension/ai-response/processor.js');
const { PathTraversalError } = await import('../../../../../src/tools/adp-controller-extension/ai-response/writer.js');

const APP_PATH = '/tmp/adp-app';

const singleFileResponse = ['**Path:** webapp/changes/coding/MyExt.js', '```javascript', '// ext', '```'].join('\n');

const disallowedMessage = (...files: string[]): string =>
    `These files were not written because only webapp/changes/coding/<name>.js|ts and webapp/changes/fragments/<name>.fragment.xml are allowed: ${files.join(', ')}`;

describe('processAiResponse', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockResolveWithinAppPath.mockImplementation((_appPath: string, requestedPath: string) =>
            requestedPath.split('/').join(sep)
        );
    });

    test('returns Success with changes list when files are written', () => {
        const result = processAiResponse(APP_PATH, singleFileResponse);
        expect(result.status).toBe('Success');
        expect(result.changes).toEqual([`Created ${['webapp', 'changes', 'coding', 'MyExt.js'].join(sep)}`]);
        expect(result.disallowed).toBeUndefined();
        expect(result.appPath).toBe(APP_PATH);
    });

    test('passes the resolved relative path to writeExtractedFile', () => {
        processAiResponse(APP_PATH, singleFileResponse);
        expect(mockResolveWithinAppPath).toHaveBeenCalledWith(APP_PATH, 'webapp/changes/coding/MyExt.js');
        expect(mockWriteExtractedFile).toHaveBeenCalledWith(
            APP_PATH,
            expect.objectContaining({ path: 'webapp/changes/coding/MyExt.js', code: '// ext' }),
            ['webapp', 'changes', 'coding', 'MyExt.js'].join(sep)
        );
    });

    test.each([
        'ui5.yaml',
        'ui5-local.yaml',
        'package.json',
        '.npmrc',
        '.vscode/tasks.json',
        'node_modules/x/index.js',
        'webapp/manifest.appdescr_variant',
        'webapp/changes/coding/MyExt.json',
        'webapp/changes/coding/.hidden.js',
        'webapp/changes/coding/sub/MyExt.js',
        'webapp/changes/fragments/MyFragment.xml',
        'webapp/changes/MyExt.js'
    ])('does not write disallowed target %s and reports it', (target) => {
        const response = [`**Path:** ${target}`, '```text', 'payload', '```'].join('\n');

        const result = processAiResponse(APP_PATH, response);

        expect(mockWriteExtractedFile).not.toHaveBeenCalled();
        expect(result.status).toBe('Skipped');
        expect(result.changes).toEqual([]);
        expect(result.disallowed).toBe(disallowedMessage(target));
    });

    test('writes allowed files and reports disallowed ones in a mixed response', () => {
        const mixedResponse = [
            '**Path:** webapp/changes/coding/MyExt.js',
            '```javascript',
            '// ext',
            '```',
            '',
            '**Path:** ui5.yaml',
            '```yaml',
            'server: {}',
            '```',
            '',
            '**Path:** webapp/changes/fragments/MyFragment.fragment.xml',
            '```xml',
            '<core:FragmentDefinition />',
            '```'
        ].join('\n');

        const result = processAiResponse(APP_PATH, mixedResponse);

        expect(result.status).toBe('Success');
        expect(mockWriteExtractedFile).toHaveBeenCalledTimes(2);
        expect(result.changes).toEqual([
            `Created ${['webapp', 'changes', 'coding', 'MyExt.js'].join(sep)}`,
            `Created ${['webapp', 'changes', 'fragments', 'MyFragment.fragment.xml'].join(sep)}`
        ]);
        expect(result.disallowed).toBe(disallowedMessage('ui5.yaml'));
    });

    test('checks the resolved path, not the raw path', () => {
        // Raw path looks allowed, but resolves to the project root.
        mockResolveWithinAppPath.mockReturnValueOnce('notAllowed.js');
        const response = [
            '**Path:** webapp/changes/coding/../../../notAllowed.js',
            '```javascript',
            '// x',
            '```'
        ].join('\n');

        const result = processAiResponse(APP_PATH, response);

        expect(mockWriteExtractedFile).not.toHaveBeenCalled();
        expect(result.disallowed).toBe(disallowedMessage('webapp/changes/coding/../../../notAllowed.js'));
    });

    test('returns Skipped when aiResponse contains no extractable files', () => {
        const result = processAiResponse(APP_PATH, 'just prose');
        expect(result.status).toBe('Skipped');
        expect(result.changes).toEqual([]);
    });

    test('returns Error with empty changes when PathTraversalError is thrown on first file', () => {
        mockWriteExtractedFile.mockImplementationOnce(() => {
            throw new PathTraversalError(APP_PATH, 'webapp/changes/coding/MyExt.js');
        });
        const result = processAiResponse(APP_PATH, singleFileResponse);
        expect(result.status).toBe('Error');
        expect(result.message).toContain('outside the application path');
        expect(result.changes).toEqual([]);
    });

    test('returns Error with partial changes when PathTraversalError is thrown after earlier writes', () => {
        const twoFilesResponse = [
            '**Path:** webapp/changes/coding/FileA.js',
            '```javascript',
            '// a',
            '```',
            '',
            '**Path:** webapp/changes/coding/FileB.js',
            '```javascript',
            '// not allowed',
            '```'
        ].join('\n');

        mockWriteExtractedFile
            .mockImplementationOnce(() => undefined)
            .mockImplementationOnce(() => {
                throw new PathTraversalError(APP_PATH, 'webapp/changes/coding/FileB.js');
            });

        const result = processAiResponse(APP_PATH, twoFilesResponse);
        expect(result.status).toBe('Error');
        expect(result.message).toContain('outside the application path');
        expect(mockWriteExtractedFile).toHaveBeenCalledTimes(2);
        expect(result.changes).toHaveLength(1);
        expect(result.changes[0]).toContain('FileA.js');
    });

    test('returns Error with partial changes on generic write failure', () => {
        // First file succeeds, second fails with a generic error.
        const twoFilesResponse = [
            '**Path:** webapp/changes/coding/FileA.js',
            '```javascript',
            '// a',
            '```',
            '',
            '**Path:** webapp/changes/coding/FileB.js',
            '```javascript',
            '// b',
            '```'
        ].join('\n');

        mockWriteExtractedFile
            .mockImplementationOnce(() => undefined)
            .mockImplementationOnce(() => {
                throw new Error('disk full');
            });

        const result = processAiResponse(APP_PATH, twoFilesResponse);
        expect(result.status).toBe('Error');
        expect(result.message).toContain('disk full');
        expect(result.changes).toHaveLength(1);
        expect(result.changes[0]).toContain('FileA.js');
    });

    test('skips .change files and does not call writeExtractedFile for them', () => {
        const mixedResponse = [
            '**Path:** webapp/changes/coding/MyExt.js',
            '```javascript',
            '// real',
            '```',
            '',
            '**Path:** webapp/changes/foo.change',
            '```json',
            '{}',
            '```'
        ].join('\n');

        const result = processAiResponse(APP_PATH, mixedResponse);
        expect(result.status).toBe('Success');
        expect(mockWriteExtractedFile).toHaveBeenCalledTimes(1);
        expect(result.changes).toHaveLength(1);
    });
});
