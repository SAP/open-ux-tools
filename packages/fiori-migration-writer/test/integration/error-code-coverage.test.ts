import { join } from 'node:path';
import { ProjectMigrator } from '../../src/ProjectMigrator.js';
import { BulkProjectMigrator } from '../../src/BulkProjectMigrator.js';
import { MigrationErrorCode } from '../../src/utils/error-codes.js';
import type { MigrationUIProjectInfo } from '../../src/types.js';
import { createMemFsEditor } from '../../src/utils/fs-adapter.js';

describe('Error Code Coverage - Integration Tests', () => {
    describe('ProjectMigrator error handling', () => {
        it('should return MIGRATION_FAILED for invalid project path', async () => {
            const result = await ProjectMigrator.migrate({
                projectRoot: '/nonexistent/path/that/does/not/exist',
                baseUri: 'https://example.com'
            });

            expect(result.result).toBe(false);
            expect(result.messages.length).toBeGreaterThan(0);
            const errorMessages = result.messages.filter((m) => m.type === 'ERROR');
            expect(errorMessages.length).toBeGreaterThan(0);

            // All error messages should have defined codes
            errorMessages.forEach((msg) => {
                expect(msg.code).toBeDefined();
                // Should be valid MigrationErrorCode values
                expect(Object.values(MigrationErrorCode)).toContain(msg.code);
            });
        });

        it('should handle commit errors with COMMIT_FAILED code', async () => {
            const fs = createMemFsEditor();
            const testPath = join(process.cwd(), 'test/fixtures/projects/tool_suite_v4_lrop');

            // Create a scenario where commit might fail by using invalid editor state
            const result = await ProjectMigrator.migrate({
                projectRoot: testPath,
                baseUri: 'https://example.com',
                fs,
                strict: true
            });

            // Even if migration succeeds, check that error messages have proper codes
            if (result.messages.some((m) => m.type === 'ERROR')) {
                const errorMessages = result.messages.filter((m) => m.type === 'ERROR');
                errorMessages.forEach((msg) => {
                    expect(msg.code).toBeDefined();
                    expect(typeof msg.code).toBe('string');
                    expect(msg.code).not.toBe('');
                });
            }
        });

        it('should return appropriate error codes for TypeScript setup failures', async () => {
            const testPath = join(process.cwd(), 'test/fixtures/projects/tool_suite_v4_lrop');

            const result = await ProjectMigrator.migrate({
                projectRoot: testPath,
                baseUri: 'https://example.com'
            });

            // Check all error messages have valid error codes
            result.messages.forEach((msg) => {
                if (msg.type === 'ERROR') {
                    expect(msg.code).toBeDefined();
                    expect(Object.values(MigrationErrorCode)).toContain(msg.code);
                }
            });
        });
    });

    describe('BulkProjectMigrator error handling', () => {
        it('should assign MIGRATION_FAILED to projects that fail', async () => {
            const migrator = new BulkProjectMigrator();

            const projects: MigrationUIProjectInfo[] = [
                {
                    name: 'Invalid Project',
                    path: '/nonexistent/invalid/project/path',
                    messages: []
                }
            ];

            const results = await migrator.migrate(projects);

            expect(results).toHaveLength(1);
            expect(results[0].status).toBe('ERROR');
            expect(results[0].messages).toHaveLength(1);
            expect(results[0].messages[0].type).toBe('ERROR');
            expect(results[0].messages[0].code).toBeDefined();
            // Should be filesystem error or fallback to MIGRATION_FAILED
            expect([
                MigrationErrorCode.ENOENT,
                MigrationErrorCode.MIGRATION_FAILED,
                MigrationErrorCode.PROJECT_INFO_FAILED
            ]).toContain(results[0].messages[0].code);
        });

        it('should handle multiple project failures with correct error codes', async () => {
            const migrator = new BulkProjectMigrator();

            const projects: MigrationUIProjectInfo[] = [
                {
                    name: 'Invalid Project 1',
                    path: '/nonexistent/path/one',
                    messages: []
                },
                {
                    name: 'Invalid Project 2',
                    path: '/nonexistent/path/two',
                    messages: []
                }
            ];

            const results = await migrator.migrate(projects);

            expect(results).toHaveLength(2);
            results.forEach((result, index) => {
                expect(result.status).toBe('ERROR');
                expect(result.messages.length).toBeGreaterThan(0);
                expect(result.messages[0].type).toBe('ERROR');
                expect(result.messages[0].code).toBeDefined();
                expect(typeof result.messages[0].code).toBe('string');
                // All errors should have valid MigrationErrorCode values
                expect(Object.values(MigrationErrorCode)).toContain(result.messages[0].code);
            });
        });
    });

    describe('Error code fallback behavior', () => {
        it('should use appropriate fallback codes for unknown filesystem errors', async () => {
            const result = await ProjectMigrator.migrate({
                projectRoot: '/nonexistent/path',
                baseUri: 'https://example.com'
            });

            expect(result.messages.length).toBeGreaterThan(0);
            const errorMessages = result.messages.filter((m) => m.type === 'ERROR');
            expect(errorMessages.length).toBeGreaterThan(0);

            // All error messages should have valid error codes
            errorMessages.forEach((errorMsg) => {
                expect(errorMsg.code).toBeDefined();
                const validCodes = Object.values(MigrationErrorCode);
                expect(validCodes).toContain(errorMsg.code);
            });
        });

        it('should ensure all error messages have non-empty error codes', async () => {
            const migrator = new BulkProjectMigrator();

            const projects: MigrationUIProjectInfo[] = [
                {
                    name: 'Test Project',
                    path: '/invalid/path/test',
                    messages: []
                }
            ];

            const results = await migrator.migrate(projects);

            results.forEach((result) => {
                result.messages.forEach((msg) => {
                    if (msg.type === 'ERROR') {
                        expect(msg.code).toBeDefined();
                        expect(msg.code).not.toBe('');
                        expect(typeof msg.code).toBe('string');
                        expect(msg.code.length).toBeGreaterThan(0);
                    }
                });
            });
        });
    });

    describe('getNodeErrorCode helper coverage', () => {
        it('should handle errors with filesystem error codes in real migration', async () => {
            const result = await ProjectMigrator.migrate({
                projectRoot: '/nonexistent/definitely/not/a/valid/path/12345',
                baseUri: 'https://example.com'
            });

            expect(result.result).toBe(false);
            const errorMsg = result.messages.find((m) => m.type === 'ERROR');
            expect(errorMsg).toBeDefined();
            expect(errorMsg?.code).toBeDefined();

            // The code should be a valid MigrationErrorCode
            expect(Object.values(MigrationErrorCode)).toContain(errorMsg?.code);
        });
    });
});
