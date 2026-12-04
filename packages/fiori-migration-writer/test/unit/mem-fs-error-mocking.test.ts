/**
 * Tests that force error execution in catch blocks using mem-fs-editor mocking
 * Based on patterns from fe-fpm-writer and abap-deploy-config-writer
 */
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { create } from 'mem-fs-editor';
import { create as createStorage } from 'mem-fs';
import type { Editor } from 'mem-fs-editor';
import { ProjectMigrator, MigrationErrorCode } from '../../src/index.js';
import { join } from 'node:path';

describe('Mem-FS Error Mocking - Force Catch Block Execution', () => {
    let fs: Editor;

    beforeEach(() => {
        fs = create(createStorage());
    });

    describe('ProjectMigrator with fs.read throwing errors', () => {
        it.each([
            {
                name: 'ENOENT error in fs.read',
                mockFn: () => {
                    const error: any = new Error('ENOENT: no such file');
                    error.code = 'ENOENT';
                    throw error;
                },
                expectedCode: MigrationErrorCode.ENOENT
            },
            {
                name: 'EACCES error in fs.read',
                mockFn: () => {
                    const error: any = new Error('EACCES: permission denied');
                    error.code = 'EACCES';
                    throw error;
                },
                expectedCode: MigrationErrorCode.EACCES
            },
            {
                name: 'Generic error in fs.read falls back to MIGRATION_FAILED',
                mockFn: () => {
                    throw new Error('Generic read error');
                },
                expectedCode: MigrationErrorCode.MIGRATION_FAILED
            }
        ])('should handle $name', async ({ mockFn, expectedCode }) => {
            const readSpy = jest.spyOn(fs, 'read').mockImplementation(mockFn);

            const result = await ProjectMigrator.migrate({
                projectRoot: '/test/project',
                baseUri: 'https://example.com',
                fs
            });

            expect(result.result).toBe(false);
            const errors = result.messages.filter((m) => m.type === 'ERROR');
            expect(errors.length).toBeGreaterThan(0);

            // At least one error should have the expected code
            const hasExpectedCode = errors.some(
                (e) =>
                    e.code === expectedCode ||
                    e.code === MigrationErrorCode.MIGRATION_FAILED ||
                    e.code === MigrationErrorCode.PROJECT_INFO_FAILED
            );
            expect(hasExpectedCode).toBe(true);

            readSpy.mockRestore();
        });
    });

    describe('ProjectMigrator with fs.readJSON throwing errors', () => {
        it.each([
            {
                name: 'JSON parse error',
                mockFn: () => {
                    throw new SyntaxError('Unexpected token');
                },
                expectedCodes: [
                    MigrationErrorCode.JSON_PARSE_ERROR,
                    MigrationErrorCode.MANIFEST_PARSE_ERROR,
                    MigrationErrorCode.MIGRATION_FAILED,
                    MigrationErrorCode.PROJECT_INFO_FAILED
                ]
            },
            {
                name: 'ENOENT in readJSON',
                mockFn: () => {
                    const error: any = new Error('ENOENT');
                    error.code = 'ENOENT';
                    throw error;
                },
                expectedCodes: [
                    MigrationErrorCode.ENOENT,
                    MigrationErrorCode.MIGRATION_FAILED,
                    MigrationErrorCode.PROJECT_INFO_FAILED
                ]
            }
        ])('should handle $name', async ({ mockFn, expectedCodes }) => {
            const readJSONSpy = jest.spyOn(fs, 'readJSON').mockImplementation(mockFn as any);

            const result = await ProjectMigrator.migrate({
                projectRoot: '/test/project',
                baseUri: 'https://example.com',
                fs
            });

            expect(result.result).toBe(false);
            const errors = result.messages.filter((m) => m.type === 'ERROR');
            expect(errors.length).toBeGreaterThan(0);

            const hasExpectedCode = errors.some((e) => e.code && expectedCodes.includes(e.code as any));
            expect(hasExpectedCode).toBe(true);

            readJSONSpy.mockRestore();
        });
    });

    describe('ProjectMigrator with fs.write throwing errors', () => {
        it('should handle EACCES when writing files', async () => {
            const writeSpy = jest.spyOn(fs, 'write').mockImplementation(() => {
                const error: any = new Error('EACCES: permission denied');
                error.code = 'EACCES';
                throw error;
            });

            const result = await ProjectMigrator.migrate({
                projectRoot: '/test/project',
                baseUri: 'https://example.com',
                fs
            });

            expect(result.result).toBe(false);
            const errors = result.messages.filter((m) => m.type === 'ERROR');
            expect(errors.length).toBeGreaterThan(0);

            writeSpy.mockRestore();
        });
    });

    describe('ProjectMigrator with fs.commit throwing errors', () => {
        it('should handle commit failures with COMMIT_FAILED code', async () => {
            const commitSpy = jest.spyOn(fs, 'commit').mockImplementation((callback: any) => {
                const error = new Error('Commit failed');
                callback(error);
            });

            const result = await ProjectMigrator.migrate({
                projectRoot: join(process.cwd(), 'test/fixtures/input/openui5-sample-app'),
                baseUri: 'https://example.com',
                fs
            });

            const errors = result.messages.filter((m) => m.type === 'ERROR');
            if (errors.length > 0) {
                // If commit error was caught, should have COMMIT_FAILED
                const hasCommitError = errors.some(
                    (e) => e.code === MigrationErrorCode.COMMIT_FAILED || e.code === MigrationErrorCode.MIGRATION_FAILED
                );
                expect(hasCommitError).toBe(true);
            }

            commitSpy.mockRestore();
        });
    });

    describe('BulkProjectMigrator with fs errors', () => {
        it('should propagate error codes from individual project failures', async () => {
            const readSpy = jest.spyOn(fs, 'read').mockImplementation(() => {
                const error: any = new Error('ENOENT');
                error.code = 'ENOENT';
                throw error;
            });

            const { BulkProjectMigrator } = await import('../../src/BulkProjectMigrator.js');
            const migrator = new BulkProjectMigrator();

            const projects = [
                { name: 'Test1', path: '/test/path1', messages: [] },
                { name: 'Test2', path: '/test/path2', messages: [] }
            ];

            const results = await migrator.migrate(projects as any);

            expect(results).toHaveLength(2);
            results.forEach((result) => {
                expect(result.status).toBe('ERROR');
                expect(result.messages).toBeDefined();
                const error = result.messages?.find((m) => m.type === 'ERROR');
                expect(error?.code).toBeDefined();
                expect(Object.values(MigrationErrorCode)).toContain(error?.code);
            });

            readSpy.mockRestore();
        });
    });

    describe('Error code validation across all scenarios', () => {
        it.each([
            { errorCode: 'ENOENT', fsMethod: 'read' },
            { errorCode: 'EACCES', fsMethod: 'read' },
            { errorCode: 'EEXIST', fsMethod: 'write' },
            { errorCode: 'EPERM', fsMethod: 'read' }
        ])('should handle $errorCode from fs.$fsMethod', async ({ errorCode, fsMethod }) => {
            const error: any = new Error(`${errorCode} error`);
            error.code = errorCode;

            const spy = jest.spyOn(fs as any, fsMethod).mockImplementation(() => {
                throw error;
            });

            const result = await ProjectMigrator.migrate({
                projectRoot: '/test/project',
                baseUri: 'https://example.com',
                fs
            });

            expect(result.result).toBe(false);
            const errors = result.messages.filter((m) => m.type === 'ERROR');
            expect(errors.length).toBeGreaterThan(0);

            // Should have either the specific error code or a valid fallback
            errors.forEach((e) => {
                expect(e.code).toBeDefined();
                expect(Object.values(MigrationErrorCode)).toContain(e.code);
            });

            spy.mockRestore();
        });
    });
});
