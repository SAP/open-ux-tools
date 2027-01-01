import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { jest } from '@jest/globals';
import type { File, LanguageContext, ParseResult } from '@eslint/core';

import { FioriLanguage } from '../../src/language/fiori-language.js';
import type { FioriLanguageOptions, FioriParseResultAst } from '../../src/language/fiori-language.js';
import { ProjectContext } from '../../src/project-context/project-context.js';
import { V4_MANIFEST, V4_MANIFEST_PATH, V4_PROJECT_PATH } from '../test-helper.js';

const VALID_MANIFEST = JSON.stringify(V4_MANIFEST);

describe('FioriLanguage', () => {
    const language = new FioriLanguage();
    const context = {} as LanguageContext<FioriLanguageOptions>;

    const parse = (path: string, body: string): ParseResult<FioriParseResultAst> =>
        language.parse({ path, physicalPath: path, body, bom: false } as File, context);

    beforeEach(() => {
        jest.spyOn(process, 'cwd').mockReturnValue(V4_PROJECT_PATH);
        ProjectContext.resetForTesting();
    });

    afterEach(() => {
        jest.restoreAllMocks();
        ProjectContext.resetForTesting();
    });

    describe('manifest.json', () => {
        test('reports a parsing error when a previously valid file becomes invalid', () => {
            expect(parse(V4_MANIFEST_PATH, VALID_MANIFEST).ok).toBe(true);

            expect(parse(V4_MANIFEST_PATH, '{')).toEqual({
                ok: false,
                errors: [
                    {
                        line: 0,
                        column: 0,
                        message: expect.stringMatching(/^Failed to parse file .*manifest\.json: /)
                    }
                ]
            });
        });

        test('reports the same error as for a file that was never valid', () => {
            const invalidFromStart = parse(V4_MANIFEST_PATH, '{');
            ProjectContext.resetForTesting();
            parse(V4_MANIFEST_PATH, VALID_MANIFEST);

            expect(invalidFromStart.ok).toBe(false);
            expect(parse(V4_MANIFEST_PATH, '{')).toEqual(invalidFromStart);
        });

        test('parses the file again once it is fixed', () => {
            parse(V4_MANIFEST_PATH, VALID_MANIFEST);
            parse(V4_MANIFEST_PATH, '{');

            expect(parse(V4_MANIFEST_PATH, VALID_MANIFEST).ok).toBe(true);
        });
    });

    test('parses a .cds file in a project that is not a CAP project', () => {
        const path = join(V4_PROJECT_PATH, 'annotations.cds');

        expect(parse(path, '')).toMatchObject({
            ok: true,
            ast: {
                document: {
                    type: 'annotation',
                    root: { type: 'annotation-file', targets: [], uri: pathToFileURL(path).toString() }
                }
            }
        });
    });
});
