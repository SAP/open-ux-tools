/**
 * Tests to cover catch blocks using spy-throw pattern (like mem-fs-error-mocking.test.ts)
 * Target lines: legacy.ts 97, 292, 319, 346 · project-files.ts 95-101, 159-168
 */
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { create } from 'mem-fs-editor';
import { create as createStorage } from 'mem-fs';
import type { Editor } from 'mem-fs-editor';
import { ProjectMigrator, MigrationErrorCode } from '../../../src/index.js';
import { loadProjectIntoMemFs } from '../../helpers/mem-fs-helper.js';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('Catch Block Coverage via Spy-Throw', () => {
    describe('Legacy.ts catch blocks with real fixtures', () => {
        it('should cover line 97 & 346 - fs.read errors with ENOENT', async () => {
            // Load a legacy project that will trigger legacy migration
            const projectPath = join(__dirname, '../../fixtures/input/legacy_fin_ar_lineitems');
            const fs = loadProjectIntoMemFs(projectPath);

            // Spy unconditionally throws ENOENT
            const readSpy = jest.spyOn(fs, 'read').mockImplementation(() => {
                const error: any = new Error('ENOENT: no such file');
                error.code = 'ENOENT';
                throw error;
            });

            const result = await ProjectMigrator.migrate({
                projectRoot: projectPath,
                baseUri: 'https://example.com',
                fs
            });

            const errors = result.messages.filter((m: any) => m.type === 'ERROR');
            expect(errors.length).toBeGreaterThan(0);

            // Should have ENOENT or fallback code
            const hasExpectedCode = errors.some(
                (e: any) =>
                    e.code === MigrationErrorCode.ENOENT ||
                    e.code === MigrationErrorCode.COPY_FILES_FAILED ||
                    e.code === MigrationErrorCode.MIGRATION_FAILED
            );
            expect(hasExpectedCode).toBe(true);

            readSpy.mockRestore();
        });

        it('should cover line 97 & 346 - fs.read errors with EACCES', async () => {
            const projectPath = join(__dirname, '../../fixtures/input/legacy_fin_ar_lineitems');
            const fs = loadProjectIntoMemFs(projectPath);

            const readSpy = jest.spyOn(fs, 'read').mockImplementation(() => {
                const error: any = new Error('EACCES: permission denied');
                error.code = 'EACCES';
                throw error;
            });

            const result = await ProjectMigrator.migrate({
                projectRoot: projectPath,
                baseUri: 'https://example.com',
                fs
            });

            const errors = result.messages.filter((m: any) => m.type === 'ERROR');
            expect(errors.length).toBeGreaterThan(0);

            const hasExpectedCode = errors.some(
                (e: any) =>
                    e.code === MigrationErrorCode.EACCES ||
                    e.code === MigrationErrorCode.COPY_FILES_FAILED ||
                    e.code === MigrationErrorCode.MIGRATION_FAILED
            );
            expect(hasExpectedCode).toBe(true);

            readSpy.mockRestore();
        });

        it('should cover catch blocks with generic error (no .code property)', async () => {
            const projectPath = join(__dirname, '../../fixtures/input/legacy_fin_ar_lineitems');
            const fs = loadProjectIntoMemFs(projectPath);

            const readSpy = jest.spyOn(fs, 'read').mockImplementation(() => {
                throw new Error('Generic error');
            });

            const result = await ProjectMigrator.migrate({
                projectRoot: projectPath,
                baseUri: 'https://example.com',
                fs
            });

            const errors = result.messages.filter((m: any) => m.type === 'ERROR');
            expect(errors.length).toBeGreaterThan(0);

            // Should fall back to MIGRATION_FAILED or COPY_FILES_FAILED
            const hasFallbackCode = errors.some(
                (e: any) =>
                    e.code === MigrationErrorCode.MIGRATION_FAILED ||
                    e.code === MigrationErrorCode.COPY_FILES_FAILED ||
                    e.code === MigrationErrorCode.PROJECT_INFO_FAILED
            );
            expect(hasFallbackCode).toBe(true);

            readSpy.mockRestore();
        });

        it('should cover lines 292, 319 - readJSON errors', async () => {
            const projectPath = join(__dirname, '../../fixtures/input/legacy_fin_ar_lineitems');
            const fs = loadProjectIntoMemFs(projectPath);

            const readJSONSpy = jest.spyOn(fs, 'readJSON').mockImplementation(() => {
                throw new Error('JSON parse error');
            });

            const result = await ProjectMigrator.migrate({
                projectRoot: projectPath,
                baseUri: 'https://example.com',
                fs
            });

            const errors = result.messages.filter((m: any) => m.type === 'ERROR');
            expect(errors.length).toBeGreaterThan(0);

            const hasJSONError = errors.some(
                (e: any) =>
                    e.code === MigrationErrorCode.JSON_PARSE_ERROR ||
                    e.code === MigrationErrorCode.MANIFEST_PARSE_ERROR ||
                    e.code === MigrationErrorCode.MIGRATION_FAILED
            );
            expect(hasJSONError).toBe(true);

            readJSONSpy.mockRestore();
        });
    });

    describe('Project-files.ts catch blocks', () => {
        it('should cover lines 95-101, 159-168 - file copy errors', async () => {
            const projectPath = join(__dirname, '../../fixtures/input/CA_FIORI_INBOXExtension');
            const fs = loadProjectIntoMemFs(projectPath);

            const readSpy = jest.spyOn(fs, 'read').mockImplementation(() => {
                const error: any = new Error('EPERM: operation not permitted');
                error.code = 'EPERM';
                throw error;
            });

            const result = await ProjectMigrator.migrate({
                projectRoot: projectPath,
                baseUri: 'https://example.com',
                fs
            });

            const errors = result.messages.filter((m: any) => m.type === 'ERROR');
            expect(errors.length).toBeGreaterThan(0);

            const hasCopyError = errors.some(
                (e: any) =>
                    e.code === MigrationErrorCode.COPY_FILES_FAILED ||
                    e.code === MigrationErrorCode.EPERM ||
                    e.code === MigrationErrorCode.MIGRATION_FAILED
            );
            expect(hasCopyError).toBe(true);

            readSpy.mockRestore();
        });

        it('should cover library file errors', async () => {
            const projectPath = join(__dirname, '../../fixtures/input/coverage_reuse_libs_multiple');
            const fs = loadProjectIntoMemFs(projectPath);

            const readSpy = jest.spyOn(fs, 'read').mockImplementation(() => {
                throw new Error('Library read failed');
            });

            const result = await ProjectMigrator.migrate({
                projectRoot: projectPath,
                baseUri: 'https://example.com',
                fs
            });

            const errors = result.messages.filter((m: any) => m.type === 'ERROR');
            expect(errors.length).toBeGreaterThan(0);

            const hasLibError = errors.some(
                (e: any) =>
                    e.code === MigrationErrorCode.COPY_FILES_FAILED || e.code === MigrationErrorCode.MIGRATION_FAILED
            );
            expect(hasLibError).toBe(true);

            readSpy.mockRestore();
        });
    });
});
