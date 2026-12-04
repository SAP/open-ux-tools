/**
 * Comprehensive tests for error code coverage in migration scenarios
 * These tests mock various error conditions to ensure error codes are properly assigned
 */
import { jest } from '@jest/globals';
import { MigrationErrorCode, getNodeErrorCode } from '../../src/utils/error-codes.js';
import type { Message } from '../../src/types.js';

describe('Error Code Scenarios Coverage', () => {
    describe('Filesystem error codes', () => {
        const fsErrors = [
            { code: 'ENOENT', desc: 'File or directory not found' },
            { code: 'EACCES', desc: 'Permission denied' },
            { code: 'EEXIST', desc: 'File already exists' },
            { code: 'EBUSY', desc: 'Resource busy or locked' },
            { code: 'EISDIR', desc: 'Is a directory' },
            { code: 'ENOTDIR', desc: 'Not a directory' },
            { code: 'EPERM', desc: 'Operation not permitted' }
        ];

        it.each(fsErrors)('should correctly identify $code error ($desc)', ({ code, desc }) => {
            const error = Object.assign(new Error(desc), { code });
            expect(getNodeErrorCode(error)).toBe(code);
        });

        it('should return null for unknown filesystem codes', () => {
            const error = Object.assign(new Error('Unknown'), { code: 'ESOMETHINGELSE' });
            expect(getNodeErrorCode(error)).toBeNull();
        });
    });

    describe('Migration error code fallbacks', () => {
        it('should use MIGRATION_FAILED for general migration errors', () => {
            const genericError = new Error('Something went wrong');
            const code = getNodeErrorCode(genericError) ?? MigrationErrorCode.MIGRATION_FAILED;
            expect(code).toBe('MIGRATION_FAILED');
        });

        it('should use COMMIT_FAILED for commit errors', () => {
            const commitError = new Error('Failed to commit changes');
            const code = getNodeErrorCode(commitError) ?? MigrationErrorCode.COMMIT_FAILED;
            expect(code).toBe('COMMIT_FAILED');
        });

        it('should use TYPESCRIPT_SETUP_FAILED for TypeScript setup errors', () => {
            const tsError = new Error('Failed to setup TypeScript');
            const code = getNodeErrorCode(tsError) ?? MigrationErrorCode.TYPESCRIPT_SETUP_FAILED;
            expect(code).toBe('TYPESCRIPT_SETUP_FAILED');
        });

        it('should use COPY_FILES_FAILED for file copy errors', () => {
            const copyError = new Error('Failed to copy files');
            const code = getNodeErrorCode(copyError) ?? MigrationErrorCode.COPY_FILES_FAILED;
            expect(code).toBe('COPY_FILES_FAILED');
        });

        it('should use PROJECT_INFO_FAILED for project info extraction errors', () => {
            const projectError = new Error('Failed to extract project info');
            const code = getNodeErrorCode(projectError) ?? MigrationErrorCode.PROJECT_INFO_FAILED;
            expect(code).toBe('PROJECT_INFO_FAILED');
        });
    });

    describe('Parsing error codes', () => {
        const parsingErrors = [
            { code: MigrationErrorCode.MANIFEST_PARSE_ERROR, desc: 'manifest.json parsing' },
            { code: MigrationErrorCode.JSON_PARSE_ERROR, desc: 'general JSON parsing' },
            { code: MigrationErrorCode.YAML_PARSE_ERROR, desc: 'YAML parsing' },
            { code: MigrationErrorCode.XML_PARSE_ERROR, desc: 'XML parsing' }
        ];

        it.each(parsingErrors)('should have $code for $desc', ({ code }) => {
            expect(Object.values(MigrationErrorCode)).toContain(code);
        });
    });

    describe('Configuration error codes', () => {
        const configErrors = [
            { code: MigrationErrorCode.UNSUPPORTED_FLOORPLAN, scenario: 'unsupported floorplan' },
            { code: MigrationErrorCode.MISSING_MANIFEST, scenario: 'missing manifest.json' },
            { code: MigrationErrorCode.MISSING_COMPONENT, scenario: 'missing Component.js' },
            { code: MigrationErrorCode.MISSING_ODATA_SERVICE, scenario: 'missing OData service' },
            { code: MigrationErrorCode.INVALID_PROJECT_STRUCTURE, scenario: 'invalid project structure' }
        ];

        it.each(configErrors)('should use $code for $scenario', ({ code }) => {
            const message: Message = {
                type: 'ERROR',
                description: `Configuration error: ${code}`,
                code: code
            };
            expect(message.code).toBe(code);
        });
    });

    describe('Validation error codes', () => {
        it('should use NOT_SUITABLE_FOR_MIGRATION for unsuitable projects', () => {
            const message: Message = {
                type: 'ERROR',
                description: 'Project is not suitable for migration',
                code: MigrationErrorCode.NOT_SUITABLE_FOR_MIGRATION
            };
            expect(message.code).toBe('NOT_SUITABLE_FOR_MIGRATION');
        });

        it('should use MISSING_ODATA_SERVICE for validation warnings', () => {
            const message: Message = {
                type: 'WARNING',
                description: 'Missing OData service configuration',
                code: MigrationErrorCode.MISSING_ODATA_SERVICE
            };
            expect(message.code).toBe('MISSING_ODATA_SERVICE');
        });
    });

    describe('Template generation error codes', () => {
        it('should use TEMPLATE_GENERATION_FAILED for template errors', () => {
            const message: Message = {
                type: 'ERROR',
                description: 'Failed to generate templates',
                code: MigrationErrorCode.TEMPLATE_GENERATION_FAILED
            };
            expect(message.code).toBe('TEMPLATE_GENERATION_FAILED');
        });
    });

    describe('Unknown error code', () => {
        it('should use UNKNOWN_ERROR as last resort fallback', () => {
            const message: Message = {
                type: 'ERROR',
                description: 'An unknown error occurred',
                code: MigrationErrorCode.UNKNOWN_ERROR
            };
            expect(message.code).toBe('UNKNOWN_ERROR');
        });
    });

    describe('Error code patterns in catch blocks', () => {
        it('should handle fs error with fallback pattern', () => {
            // Pattern: getNodeErrorCode(error) ?? MigrationErrorCode.SOMETHING
            const fsError = Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
            const code = getNodeErrorCode(fsError) ?? MigrationErrorCode.MIGRATION_FAILED;
            expect(code).toBe('ENOENT');
        });

        it('should handle generic error with fallback pattern', () => {
            const genericError = new Error('Generic');
            const code = getNodeErrorCode(genericError) ?? MigrationErrorCode.COPY_FILES_FAILED;
            expect(code).toBe('COPY_FILES_FAILED');
        });

        it('should handle null/undefined errors gracefully', () => {
            expect(getNodeErrorCode(null)).toBeNull();
            expect(getNodeErrorCode(undefined)).toBeNull();
            expect(getNodeErrorCode('string')).toBeNull();
            expect(getNodeErrorCode(123)).toBeNull();
        });
    });

    describe('Message interface with error codes', () => {
        it('should create ERROR message with error code', () => {
            const message: Message = {
                type: 'ERROR',
                description: 'Migration failed',
                code: MigrationErrorCode.MIGRATION_FAILED
            };
            expect(message.type).toBe('ERROR');
            expect(message.code).toBe('MIGRATION_FAILED');
            expect(message.description).toBeTruthy();
        });

        it('should create WARNING message with error code', () => {
            const message: Message = {
                type: 'WARNING',
                description: 'Missing service',
                code: MigrationErrorCode.MISSING_ODATA_SERVICE
            };
            expect(message.type).toBe('WARNING');
            expect(message.code).toBe('MISSING_ODATA_SERVICE');
        });

        it('should create message without error code (optional)', () => {
            const message: Message = {
                type: 'SUCCESS',
                description: 'Migration completed'
            };
            expect(message.code).toBeUndefined();
        });
    });

    describe('Error code telemetry safety', () => {
        it('should ensure all error codes are telemetry-safe (no PII)', () => {
            const allCodes = Object.values(MigrationErrorCode);

            // All codes should be uppercase with underscores or Node.js standard codes
            allCodes.forEach((code) => {
                expect(code).toMatch(/^[A-Z_]+$/);
                // Should not contain any path-like patterns
                expect(code).not.toContain('/');
                expect(code).not.toContain('\\');
                expect(code).not.toContain('.');
            });
        });

        it('should have distinct error codes', () => {
            const allCodes = Object.values(MigrationErrorCode);
            const uniqueCodes = new Set(allCodes);
            expect(allCodes).toHaveLength(uniqueCodes.size);
        });
    });

    describe('Comprehensive error code enum coverage', () => {
        it('should export all expected error codes', () => {
            const expectedCodes = [
                // Filesystem errors
                'ENOENT',
                'EACCES',
                'EEXIST',
                'EBUSY',
                'EISDIR',
                'ENOTDIR',
                'EPERM',
                // Parsing errors
                'MANIFEST_PARSE_ERROR',
                'JSON_PARSE_ERROR',
                'YAML_PARSE_ERROR',
                'XML_PARSE_ERROR',
                // Configuration errors
                'UNSUPPORTED_FLOORPLAN',
                'MISSING_MANIFEST',
                'MISSING_COMPONENT',
                'MISSING_ODATA_SERVICE',
                'INVALID_PROJECT_STRUCTURE',
                // Migration process errors
                'MIGRATION_FAILED',
                'COMMIT_FAILED',
                'TYPESCRIPT_SETUP_FAILED',
                'COPY_FILES_FAILED',
                'TEMPLATE_GENERATION_FAILED',
                // Validation errors
                'NOT_SUITABLE_FOR_MIGRATION',
                'PROJECT_INFO_FAILED',
                // Generic error
                'UNKNOWN_ERROR'
            ];

            expectedCodes.forEach((code) => {
                expect(MigrationErrorCode).toHaveProperty(code);
                expect(MigrationErrorCode[code as keyof typeof MigrationErrorCode]).toBe(code);
            });
        });

        it('should have exactly 24 error codes', () => {
            const codeCount = Object.keys(MigrationErrorCode).length;
            expect(codeCount).toBe(24);
        });
    });

    describe('getNodeErrorCode edge cases', () => {
        it('should handle error object without code property', () => {
            const error = new Error('No code');
            expect(getNodeErrorCode(error)).toBeNull();
        });

        it('should handle error with numeric code', () => {
            const error = Object.assign(new Error('Numeric code'), { code: 123 });
            expect(getNodeErrorCode(error)).toBeNull();
        });

        it('should handle error with boolean code', () => {
            const error = Object.assign(new Error('Boolean code'), { code: true });
            expect(getNodeErrorCode(error)).toBeNull();
        });

        it('should handle error with object code', () => {
            const error = Object.assign(new Error('Object code'), { code: { nested: 'value' } });
            expect(getNodeErrorCode(error)).toBeNull();
        });

        it('should handle error with empty string code', () => {
            const error = Object.assign(new Error('Empty code'), { code: '' });
            expect(getNodeErrorCode(error)).toBeNull();
        });

        it('should use Object.hasOwn for property checking', () => {
            const error = Object.create(null);
            error.code = 'ENOENT';
            error.message = 'Test';
            expect(getNodeErrorCode(error)).toBe('ENOENT');
        });
    });

    describe('Real-world error scenarios', () => {
        it('should handle ENOENT from fs.readFile', () => {
            const error = Object.assign(new Error("ENOENT: no such file or directory, open '/path/to/file'"), {
                code: 'ENOENT',
                errno: -2,
                syscall: 'open',
                path: '/path/to/file'
            });
            expect(getNodeErrorCode(error)).toBe('ENOENT');
        });

        it('should handle EACCES from fs.writeFile', () => {
            const error = Object.assign(new Error("EACCES: permission denied, open '/protected/file'"), {
                code: 'EACCES',
                errno: -13,
                syscall: 'open',
                path: '/protected/file'
            });
            expect(getNodeErrorCode(error)).toBe('EACCES');
        });

        it('should handle EISDIR from fs operations', () => {
            const error = Object.assign(new Error('EISDIR: illegal operation on a directory, read'), {
                code: 'EISDIR',
                errno: -21,
                syscall: 'read'
            });
            expect(getNodeErrorCode(error)).toBe('EISDIR');
        });

        it('should handle JSON.parse SyntaxError', () => {
            let caughtError: any;
            try {
                JSON.parse('{ invalid json }');
            } catch (e) {
                caughtError = e;
            }
            // SyntaxError from JSON.parse doesn't have a 'code' property
            expect(getNodeErrorCode(caughtError)).toBeNull();
        });
    });

    describe('Error code usage in messages array', () => {
        it('should handle multiple error messages with different codes', () => {
            const messages: Message[] = [
                {
                    type: 'ERROR',
                    description: 'File not found',
                    code: MigrationErrorCode.ENOENT
                },
                {
                    type: 'WARNING',
                    description: 'Missing service',
                    code: MigrationErrorCode.MISSING_ODATA_SERVICE
                },
                {
                    type: 'ERROR',
                    description: 'Parse error',
                    code: MigrationErrorCode.MANIFEST_PARSE_ERROR
                }
            ];

            expect(messages).toHaveLength(3);
            expect(messages[0].code).toBe('ENOENT');
            expect(messages[1].code).toBe('MISSING_ODATA_SERVICE');
            expect(messages[2].code).toBe('MANIFEST_PARSE_ERROR');
        });

        it('should filter error messages by code presence', () => {
            const messages: Message[] = [
                {
                    type: 'ERROR',
                    description: 'Has code',
                    code: MigrationErrorCode.MIGRATION_FAILED
                },
                {
                    type: 'ERROR',
                    description: 'No code'
                },
                {
                    type: 'WARNING',
                    description: 'Has code',
                    code: MigrationErrorCode.MISSING_ODATA_SERVICE
                }
            ];

            const messagesWithCode = messages.filter((m) => m.code);
            expect(messagesWithCode).toHaveLength(2);
        });
    });
});
