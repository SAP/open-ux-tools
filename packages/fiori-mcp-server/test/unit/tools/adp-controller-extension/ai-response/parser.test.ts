import { sep } from 'node:path';
import {
    extractFilesFromResponse,
    isAllowedTarget,
    isChangeFile
} from '../../../../../src/tools/adp-controller-extension/ai-response/parser.js';

describe('ai-response/parser', () => {
    describe('extractFilesFromResponse', () => {
        test('extracts a single file with a path marker and code fence', () => {
            const content = [
                '**Path:** webapp/changes/coding/MyExt.js',
                '```javascript',
                'sap.ui.define([], function () {});',
                '```'
            ].join('\n');

            const result = extractFilesFromResponse(content);

            expect(result).toEqual([
                { path: 'webapp/changes/coding/MyExt.js', code: 'sap.ui.define([], function () {});' }
            ]);
        });

        test('extracts multiple files separated by paragraphs', () => {
            const content = [
                '**Path:** webapp/changes/coding/A.js',
                '```javascript',
                'console.log("a");',
                '```',
                '',
                'Some explanation.',
                '',
                '**Path:** webapp/changes/fragment/B.fragment.xml',
                '```xml',
                '<core:FragmentDefinition/>',
                '```'
            ].join('\n');

            const result = extractFilesFromResponse(content);

            expect(result).toHaveLength(2);
            expect(result[0].path).toBe('webapp/changes/coding/A.js');
            expect(result[1].path).toBe('webapp/changes/fragment/B.fragment.xml');
        });

        test('drops a code block without a preceding path marker', () => {
            const content = ['```javascript', 'orphan();', '```'].join('\n');

            expect(extractFilesFromResponse(content)).toEqual([]);
        });

        test('drops empty code blocks', () => {
            const content = ['**Path:** webapp/empty.js', '```javascript', '   ', '```'].join('\n');

            expect(extractFilesFromResponse(content)).toEqual([]);
        });

        test('handles fences without language hints', () => {
            const content = ['**Path:** webapp/changes/coding/X.js', '```', 'code();', '```'].join('\n');

            expect(extractFilesFromResponse(content)).toEqual([
                { path: 'webapp/changes/coding/X.js', code: 'code();' }
            ]);
        });

        test('returns an empty array for prose-only input', () => {
            expect(extractFilesFromResponse('Just some explanation, no code.')).toEqual([]);
        });

        test('ignores path marker that appears inside a code block', () => {
            const content = [
                '**Path:** webapp/changes/coding/Real.js',
                '```js',
                '// **Path:** webapp/changes/coding/Fake.js',
                'const x = 1;',
                '```'
            ].join('\n');

            expect(extractFilesFromResponse(content)).toEqual([
                {
                    path: 'webapp/changes/coding/Real.js',
                    code: '// **Path:** webapp/changes/coding/Fake.js\nconst x = 1;'
                }
            ]);
        });
    });

    describe('isChangeFile', () => {
        test.each([
            ['id_addCustomItem.change', true],
            ['nested/path/foo.change', true],
            ['CASE.CHANGE', true],
            ['MyExt.js', false],
            ['fragment.xml', false],
            ['', false]
        ])('isChangeFile(%s) === %s', (input, expected) => {
            expect(isChangeFile(input)).toBe(expected);
        });
    });

    describe('isAllowedTarget', () => {
        const toNative = (posixPath: string): string => posixPath.split('/').join(sep);

        test.each([
            'webapp/changes/coding/MyExt.js',
            'webapp/changes/coding/MyExt.ts',
            'webapp/changes/coding/My_Ext-v2.js',
            'webapp/changes/coding/my.ext.js',
            'webapp/changes/fragments/MyFragment.fragment.xml',
            'webapp/changes/fragments/My_Fragment-v2.fragment.xml'
        ])('allows %s', (target) => {
            expect(isAllowedTarget(toNative(target))).toBe(true);
        });

        test.each([
            // project config and tooling files
            'ui5.yaml',
            'ui5-local.yaml',
            'package.json',
            '.npmrc',
            '.env',
            '.vscode/tasks.json',
            'node_modules/pkg/index.js',
            'webapp/manifest.appdescr_variant',
            // wrong folder
            'webapp/changes/MyExt.js',
            'webapp/coding/MyExt.js',
            'changes/coding/MyExt.js',
            'webapp/changes/fragments/MyExt.js',
            'webapp/changes/coding/MyFragment.fragment.xml',
            // nested folders
            'webapp/changes/coding/sub/MyExt.js',
            'webapp/changes/fragments/sub/MyFragment.fragment.xml',
            // wrong or extra extension
            'webapp/changes/coding/MyExt.json',
            'webapp/changes/coding/MyExt.js.sh',
            'webapp/changes/coding/MyExt.mjs',
            'webapp/changes/fragments/MyFragment.xml',
            'webapp/changes/fragments/MyFragment.fragment.xml.bak',
            'webapp/changes/id_123_addXML.change',
            // hidden files and dot names
            'webapp/changes/coding/.hidden.js',
            'webapp/changes/coding/..js',
            // case variants
            'WEBAPP/changes/coding/MyExt.js',
            'webapp/changes/coding/MyExt.JS',
            // degenerate input
            'webapp/changes/coding/',
            'webapp/changes/coding/.js',
            ''
        ])('rejects %s', (target) => {
            expect(isAllowedTarget(toNative(target))).toBe(false);
        });

        test('rejects unresolved traversal segments', () => {
            expect(isAllowedTarget(toNative('webapp/changes/coding/../../../notAllowed.js'))).toBe(false);
        });

        test('accepts native separators on the current platform', () => {
            expect(isAllowedTarget(['webapp', 'changes', 'coding', 'MyExt.js'].join(sep))).toBe(true);
        });
    });
});
