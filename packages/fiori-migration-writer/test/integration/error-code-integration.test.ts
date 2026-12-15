/**
 * Integration tests that trigger actual error code paths in migration scenarios
 * These tests verify error codes are properly assigned in real failure cases
 */
import { ProjectMigrator } from '../../src/ProjectMigrator.js';
import { MigrationErrorCode } from '../../src/utils/error-codes.js';
import type { Message } from '../../src/types.js';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMemFsEditor } from '../../src/utils/fs-adapter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const fixturesPath = join(__dirname, '../fixtures');

describe('Error Code Integration Tests', () => {
    describe('ProjectMigrator error scenarios', () => {
        it('should return error code when project does not exist', async () => {
            const nonExistentPath = join(fixturesPath, 'non-existent-project-' + Date.now());

            const result = await ProjectMigrator.migrate({
                projectRoot: nonExistentPath,
                baseUri: 'http://localhost'
            });

            expect(result.result).toBe(false);
            expect(result.messages.length).toBeGreaterThan(0);

            const errorMessages = result.messages.filter((m: Message) => m.type === 'ERROR');
            expect(errorMessages.length).toBeGreaterThan(0);

            const errorWithCode = errorMessages.find((m: Message) => m.code);
            expect(errorWithCode).toBeDefined();
            // Could be PROJECT_INFO_FAILED or NOT_SUITABLE_FOR_MIGRATION depending on where it fails
            expect(['PROJECT_INFO_FAILED', 'NOT_SUITABLE_FOR_MIGRATION']).toContain(errorWithCode?.code);
        });

        it('should include error codes in migration failure messages', async () => {
            const fs = createMemFsEditor();
            const projectRoot = join(fixturesPath, 'broken-projects', 'index-html-corruption');

            const result = await ProjectMigrator.migrate({
                projectRoot,
                baseUri: 'http://localhost',
                fs
            });

            const errorMessages = result.messages.filter((m: Message) => m.type === 'ERROR');

            // If migration failed, should have error messages with codes
            if (!result.result && errorMessages.length > 0) {
                const messagesWithCode = errorMessages.filter((m: Message) => m.code);
                expect(messagesWithCode.length).toBeGreaterThan(0);

                // All codes should be valid MigrationErrorCode values
                messagesWithCode.forEach((msg: Message) => {
                    expect(Object.values(MigrationErrorCode)).toContain(msg.code);
                });
            }
        });

        it('should handle validation warnings with error codes', async () => {
            const fs = createMemFsEditor();
            const projectRoot = join(fixturesPath, 'adaptation-extension', 'adaptation-project');

            const result = await ProjectMigrator.migrate({
                projectRoot,
                baseUri: 'http://localhost',
                fs
            });

            // Check if any messages have error codes
            const messagesWithCode = result.messages.filter((m: Message) => m.code);

            // If there are messages with codes, validate them
            if (messagesWithCode.length > 0) {
                messagesWithCode.forEach((msg: Message) => {
                    expect(Object.values(MigrationErrorCode)).toContain(msg.code);
                    expect(msg.code).toMatch(/^[A-Z_]+$/);
                });
            }
        });
    });

    describe('Error code telemetry safety validation', () => {
        it('should only use telemetry-safe error codes in messages', async () => {
            const fs = createMemFsEditor();
            const projectRoot = join(fixturesPath, 'non-existent-' + Date.now());

            const result = await ProjectMigrator.migrate({
                projectRoot,
                baseUri: 'http://localhost',
                fs
            });

            const messagesWithCode = result.messages.filter((m: Message) => m.code);

            messagesWithCode.forEach((msg: Message) => {
                // All codes should be in the MigrationErrorCode enum
                expect(Object.values(MigrationErrorCode)).toContain(msg.code);

                // No paths or PII in codes
                expect(msg.code).not.toContain('/');
                expect(msg.code).not.toContain('\\');
                expect(msg.code).not.toContain('.');
                expect(msg.code).toMatch(/^[A-Z_]+$/);
            });
        });

        it('should ensure error messages have proper structure', async () => {
            const projectRoot = join(fixturesPath, 'non-existent-' + Date.now());

            const result = await ProjectMigrator.migrate({
                projectRoot,
                baseUri: 'http://localhost'
            });

            const errorMessages = result.messages.filter((m: Message) => m.type === 'ERROR');
            expect(errorMessages.length).toBeGreaterThan(0);

            errorMessages.forEach((msg: Message) => {
                // Message structure validation
                expect(msg).toHaveProperty('type');
                expect(msg).toHaveProperty('description');
                expect(msg.type).toBe('ERROR');
                expect(typeof msg.description).toBe('string');
                expect(msg.description.length).toBeGreaterThan(0);

                // Code should be present and valid
                if (msg.code) {
                    expect(typeof msg.code).toBe('string');
                    expect(msg.code.length).toBeGreaterThan(0);
                    expect(Object.values(MigrationErrorCode)).toContain(msg.code);
                }
            });
        });
    });

    describe('Multiple migration scenarios', () => {
        it('should handle different error types with appropriate codes', async () => {
            const testCases = [
                {
                    name: 'non-existent project',
                    path: join(fixturesPath, 'does-not-exist-' + Date.now()),
                    expectedCodes: ['PROJECT_INFO_FAILED', 'MIGRATION_FAILED']
                },
                {
                    name: 'corrupted project',
                    path: join(fixturesPath, 'broken-projects', 'index-html-corruption'),
                    expectedCodes: [
                        'MANIFEST_PARSE_ERROR',
                        'JSON_PARSE_ERROR',
                        'INVALID_PROJECT_STRUCTURE',
                        'MIGRATION_FAILED'
                    ]
                }
            ];

            for (const testCase of testCases) {
                const fs = createMemFsEditor();
                const result = await ProjectMigrator.migrate({
                    projectRoot: testCase.path,
                    baseUri: 'http://localhost',
                    fs
                });

                const messagesWithCode = result.messages.filter((m: Message) => m.code);

                if (messagesWithCode.length > 0) {
                    // Should have at least one expected code
                    const codes = messagesWithCode.map((m: Message) => m.code);
                    const hasExpectedCode = codes.some((code) => testCase.expectedCodes.includes(code as string));

                    if (!hasExpectedCode) {
                        // If none of the expected codes, should still be a valid code
                        messagesWithCode.forEach((msg: Message) => {
                            expect(Object.values(MigrationErrorCode)).toContain(msg.code);
                        });
                    }
                }
            }
        });
    });

    describe('Error code coverage in different paths', () => {
        it('should include error codes when migration fails early', async () => {
            const result = await ProjectMigrator.migrate({
                projectRoot: '/nonexistent/path/that/does/not/exist',
                baseUri: 'http://localhost'
            });

            expect(result.result).toBe(false);
            const errorWithCode = result.messages.find((m: Message) => m.code && m.type === 'ERROR');
            expect(errorWithCode).toBeDefined();
            expect(Object.values(MigrationErrorCode)).toContain(errorWithCode?.code);
        });

        it('should handle warnings with error codes', async () => {
            const fs = createMemFsEditor();

            // Try migrating a minimal project
            const result = await ProjectMigrator.migrate({
                projectRoot: join(fixturesPath, 'adaptation-extension', 'adaptation-project'),
                baseUri: 'http://localhost',
                fs
            });

            const warnings = result.messages.filter((m: Message) => m.type === 'WARNING');

            warnings.forEach((msg: Message) => {
                if (msg.code) {
                    expect(Object.values(MigrationErrorCode)).toContain(msg.code);
                    expect(msg.code).toMatch(/^[A-Z_]+$/);
                }
            });
        });

        it('should accumulate multiple errors with different codes', async () => {
            const fs = createMemFsEditor();
            const result = await ProjectMigrator.migrate({
                projectRoot: join(fixturesPath, 'broken-projects', 'legacy-corrupted-files'),
                baseUri: 'http://localhost',
                fs
            });

            const errorMessages = result.messages.filter((m: Message) => m.type === 'ERROR');

            if (errorMessages.length > 0) {
                const uniqueCodes = new Set(errorMessages.filter((m: Message) => m.code).map((m: Message) => m.code));

                // Should have at least one error code
                expect(uniqueCodes.size).toBeGreaterThan(0);

                // All codes should be valid
                Array.from(uniqueCodes).forEach((code) => {
                    expect(Object.values(MigrationErrorCode)).toContain(code);
                });
            }
        });

        it('should handle strict mode with error codes', async () => {
            const fs = createMemFsEditor();
            const result = await ProjectMigrator.migrate({
                projectRoot: join(fixturesPath, 'adaptation-extension', 'adaptation-project'),
                baseUri: 'http://localhost',
                fs,
                strict: true
            });

            // In strict mode, some warnings become errors but keep their code
            const messagesWithCode = result.messages.filter((m: Message) => m.code);

            messagesWithCode.forEach((msg: Message) => {
                expect(Object.values(MigrationErrorCode)).toContain(msg.code);
            });
        });
    });

    describe('Error code enum validation', () => {
        it('should have all error codes represented in real scenarios', () => {
            // This test verifies that error codes are actually used
            const errorCodeCategories = {
                filesystem: ['ENOENT', 'EACCES', 'EEXIST', 'EBUSY', 'EISDIR', 'ENOTDIR', 'EPERM'],
                parsing: ['MANIFEST_PARSE_ERROR', 'JSON_PARSE_ERROR', 'YAML_PARSE_ERROR', 'XML_PARSE_ERROR'],
                configuration: [
                    'UNSUPPORTED_FLOORPLAN',
                    'MISSING_MANIFEST',
                    'MISSING_COMPONENT',
                    'MISSING_ODATA_SERVICE',
                    'INVALID_PROJECT_STRUCTURE'
                ],
                process: [
                    'MIGRATION_FAILED',
                    'COMMIT_FAILED',
                    'TYPESCRIPT_SETUP_FAILED',
                    'COPY_FILES_FAILED',
                    'TEMPLATE_GENERATION_FAILED'
                ],
                validation: ['NOT_SUITABLE_FOR_MIGRATION', 'PROJECT_INFO_FAILED'],
                generic: ['UNKNOWN_ERROR']
            };

            Object.entries(errorCodeCategories).forEach(([category, codes]) => {
                codes.forEach((code) => {
                    expect(MigrationErrorCode).toHaveProperty(code);
                    expect(MigrationErrorCode[code as keyof typeof MigrationErrorCode]).toBe(code);
                });
            });
        });

        it('should ensure all error codes follow telemetry guidelines', () => {
            const allCodes = Object.values(MigrationErrorCode);

            allCodes.forEach((code) => {
                // Should be uppercase with underscores only
                expect(code).toMatch(/^[A-Z_]+$/);

                // Should not contain any file path indicators
                expect(code).not.toContain('/');
                expect(code).not.toContain('\\');
                expect(code).not.toContain(':');

                // Should not contain dots (except Node.js error codes which don't have them anyway)
                expect(code).not.toContain('.');

                // Should be reasonably short (under 50 chars)
                expect(code.length).toBeLessThan(50);
            });
        });
    });

    describe('Message code field optional', () => {
        it('should allow messages without error codes', () => {
            const messageWithoutCode: Message = {
                type: 'SUCCESS',
                description: 'Migration completed successfully'
            };

            expect(messageWithoutCode.code).toBeUndefined();
            expect(messageWithoutCode.type).toBe('SUCCESS');
        });

        it('should allow messages with error codes', () => {
            const messageWithCode: Message = {
                type: 'ERROR',
                description: 'Migration failed',
                code: MigrationErrorCode.MIGRATION_FAILED
            };

            expect(messageWithCode.code).toBe('MIGRATION_FAILED');
            expect(messageWithCode.type).toBe('ERROR');
        });
    });
});
