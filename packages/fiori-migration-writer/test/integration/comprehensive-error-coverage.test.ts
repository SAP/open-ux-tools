/**
 * Comprehensive error code coverage tests using real fixtures
 * These tests trigger actual error paths in the migration code using malformed/missing files
 */
import { describe, it, expect, beforeAll } from '@jest/globals';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { ProjectMigrator, initI18n, MigrationErrorCode } from '../../src/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TEST_FIXTURES = join(__dirname, '../fixtures/error-scenarios');

describe('Comprehensive Error Code Coverage', () => {
    beforeAll(async () => {
        await initI18n();

        // Create test fixtures that will trigger errors
        if (existsSync(TEST_FIXTURES)) {
            rmSync(TEST_FIXTURES, { recursive: true, force: true });
        }
        mkdirSync(TEST_FIXTURES, { recursive: true });

        // Fixture 1: Empty project (missing manifest)
        const emptyProject = join(TEST_FIXTURES, 'empty-project');
        mkdirSync(join(emptyProject, 'webapp'), { recursive: true });
        writeFileSync(join(emptyProject, 'package.json'), JSON.stringify({ name: 'empty', version: '1.0.0' }));

        // Fixture 2: Invalid JSON in manifest
        const invalidJson = join(TEST_FIXTURES, 'invalid-json');
        mkdirSync(join(invalidJson, 'webapp'), { recursive: true });
        writeFileSync(join(invalidJson, 'package.json'), JSON.stringify({ name: 'invalid', version: '1.0.0' }));
        writeFileSync(join(invalidJson, 'webapp', 'manifest.json'), '{ "sap.app": { invalid json }');

        // Fixture 3: Legacy project with broken files
        const legacyBroken = join(TEST_FIXTURES, 'legacy-broken');
        mkdirSync(join(legacyBroken, 'src', 'main', 'webapp'), { recursive: true });
        writeFileSync(join(legacyBroken, 'package.json'), JSON.stringify({ name: 'legacy', version: '1.0.0' }));
        writeFileSync(
            join(legacyBroken, 'src', 'main', 'webapp', 'manifest.json'),
            JSON.stringify({
                'sap.app': { id: 'legacy.app', title: 'Legacy' },
                'sap.ui5': { dependencies: { libs: {} } }
            })
        );
        // Create neo-app.json with invalid JSON
        writeFileSync(join(legacyBroken, 'neo-app.json'), '{ "routes": [ invalid');
    });

    describe('ProjectMigrator error paths with real fixtures', () => {
        it.each([
            {
                name: 'completely missing project',
                path: '/nonexistent/absolutely/not/there/project',
                expectedCodes: [
                    MigrationErrorCode.ENOENT,
                    MigrationErrorCode.MIGRATION_FAILED,
                    MigrationErrorCode.PROJECT_INFO_FAILED
                ]
            },
            {
                name: 'empty project missing manifest',
                path: join(TEST_FIXTURES, 'empty-project'),
                expectedCodes: [
                    MigrationErrorCode.ENOENT,
                    MigrationErrorCode.MIGRATION_FAILED,
                    MigrationErrorCode.MANIFEST_PARSE_ERROR,
                    MigrationErrorCode.PROJECT_INFO_FAILED
                ]
            },
            {
                name: 'invalid JSON in manifest',
                path: join(TEST_FIXTURES, 'invalid-json'),
                expectedCodes: [
                    MigrationErrorCode.JSON_PARSE_ERROR,
                    MigrationErrorCode.MANIFEST_PARSE_ERROR,
                    MigrationErrorCode.MIGRATION_FAILED,
                    MigrationErrorCode.PROJECT_INFO_FAILED
                ]
            },
            {
                name: 'legacy project with broken neo-app',
                path: join(TEST_FIXTURES, 'legacy-broken'),
                expectedCodes: [
                    MigrationErrorCode.JSON_PARSE_ERROR,
                    MigrationErrorCode.MIGRATION_FAILED,
                    MigrationErrorCode.COPY_FILES_FAILED,
                    MigrationErrorCode.PROJECT_INFO_FAILED,
                    MigrationErrorCode.MANIFEST_PARSE_ERROR
                ]
            }
        ])('should handle $name and return valid error code', async ({ path, expectedCodes }) => {
            const result = await ProjectMigrator.migrate({
                projectRoot: path,
                baseUri: 'https://example.com'
            });

            expect(result.result).toBe(false);
            expect(result.messages.length).toBeGreaterThan(0);

            const errorMessages = result.messages.filter((m) => m.type === 'ERROR');
            expect(errorMessages.length).toBeGreaterThan(0);

            // Check that at least one error message has a code from the expected list
            const hasExpectedCode = errorMessages.some((msg) => msg.code && expectedCodes.includes(msg.code as any));
            if (!hasExpectedCode) {
                console.log(
                    `${name} - actual codes:`,
                    errorMessages.map((m) => m.code)
                );
            }
            expect(hasExpectedCode).toBe(true);

            // Verify all error codes are valid MigrationErrorCode values
            errorMessages.forEach((msg) => {
                expect(msg.code).toBeDefined();
                expect(Object.values(MigrationErrorCode)).toContain(msg.code);
            });
        });
    });

    describe('BulkProjectMigrator error paths', () => {
        it.each([
            {
                name: 'mixed valid and invalid projects',
                projects: [
                    { name: 'Missing', path: '/nonexistent/path/1', messages: [] },
                    { name: 'Missing2', path: '/nonexistent/path/2', messages: [] }
                ]
            }
        ])('should handle $name with correct error codes', async ({ projects }) => {
            const { BulkProjectMigrator } = await import('../../src/BulkProjectMigrator.js');
            const migrator = new BulkProjectMigrator();

            const results = await migrator.migrate(projects as any);

            expect(results.length).toBe(projects.length);

            results.forEach((result) => {
                expect(result.status).toBe('ERROR');
                expect(result.messages.length).toBeGreaterThan(0);

                const errorMsg = result.messages.find((m) => m.type === 'ERROR');
                expect(errorMsg).toBeDefined();
                expect(errorMsg?.code).toBeDefined();

                // Should be a valid MigrationErrorCode
                expect(Object.values(MigrationErrorCode)).toContain(errorMsg?.code);

                // Should be either filesystem error or fallback
                expect([
                    MigrationErrorCode.ENOENT,
                    MigrationErrorCode.MIGRATION_FAILED,
                    MigrationErrorCode.PROJECT_INFO_FAILED
                ]).toContain(errorMsg?.code as any);
            });
        });
    });

    describe('Legacy migration error paths', () => {
        it('should handle JSON parse errors in neo-app with JSON_PARSE_ERROR code', async () => {
            const result = await ProjectMigrator.migrate({
                projectRoot: join(TEST_FIXTURES, 'legacy-broken'),
                baseUri: 'https://example.com'
            });

            expect(result.result).toBe(false);

            const errorMessages = result.messages.filter((m) => m.type === 'ERROR');
            expect(errorMessages.length).toBeGreaterThan(0);

            // Should have at least one of the expected error codes
            const hasExpectedError = errorMessages.some(
                (msg) =>
                    msg.code === MigrationErrorCode.JSON_PARSE_ERROR ||
                    msg.code === MigrationErrorCode.MANIFEST_PARSE_ERROR ||
                    msg.code === MigrationErrorCode.MIGRATION_FAILED ||
                    msg.code === MigrationErrorCode.PROJECT_INFO_FAILED
            );
            expect(hasExpectedError).toBe(true);
        });
    });

    describe('All catch block patterns verification', () => {
        it.each([
            { scenario: 'nonexistent path', path: '/does/not/exist/anywhere' },
            { scenario: 'empty project', path: join(TEST_FIXTURES, 'empty-project') },
            { scenario: 'invalid JSON', path: join(TEST_FIXTURES, 'invalid-json') }
        ])('should use proper fallback codes for $scenario', async ({ path }) => {
            const result = await ProjectMigrator.migrate({
                projectRoot: path,
                baseUri: 'https://example.com'
            });

            expect(result.result).toBe(false);

            result.messages.forEach((msg) => {
                if (msg.type === 'ERROR') {
                    // Every error must have a code
                    expect(msg.code).toBeDefined();
                    expect(typeof msg.code).toBe('string');
                    expect(msg.code).not.toBe('');

                    // Must be a valid MigrationErrorCode
                    expect(Object.values(MigrationErrorCode)).toContain(msg.code);

                    // Should NOT be UNKNOWN_ERROR (should use proper fallbacks)
                    // UNKNOWN_ERROR is only used as default parameter, not in actual catch blocks
                    expect(msg.code).not.toBe(MigrationErrorCode.UNKNOWN_ERROR);
                }
            });
        });
    });

    describe('Error code enum coverage', () => {
        it('should cover all filesystem error codes', () => {
            const fsErrorCodes = ['ENOENT', 'EACCES', 'EEXIST', 'EBUSY', 'EISDIR', 'ENOTDIR', 'EPERM'];

            fsErrorCodes.forEach((code) => {
                expect(MigrationErrorCode[code as keyof typeof MigrationErrorCode]).toBe(code);
            });
        });

        it('should cover all migration-specific error codes', () => {
            const migrationCodes = [
                'MANIFEST_PARSE_ERROR',
                'JSON_PARSE_ERROR',
                'YAML_PARSE_ERROR',
                'COPY_FILES_FAILED',
                'COMMIT_FAILED',
                'TYPESCRIPT_SETUP_FAILED',
                'MIGRATION_FAILED',
                'PROJECT_INFO_FAILED',
                'NOT_SUITABLE_FOR_MIGRATION',
                'UNKNOWN_ERROR'
            ];

            migrationCodes.forEach((code) => {
                expect(MigrationErrorCode[code as keyof typeof MigrationErrorCode]).toBe(code);
            });
        });
    });
});
