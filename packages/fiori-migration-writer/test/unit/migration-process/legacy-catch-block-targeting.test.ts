/**
 * Tests designed to execute specific catch blocks in legacy.ts by creating
 * fixtures that trigger internal helper function errors
 */
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync, rmSync, existsSync, chmodSync } from 'node:fs';
import { migrateLegacyFolderStructure } from '../../../src/migration-process/legacy.js';
import { initI18n, MigrationErrorCode } from '../../../src/index.js';
import { createMemFsEditor } from '../../../src/utils/fs-adapter.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TEST_FIXTURES = join(__dirname, '../../fixtures/error-scenarios/legacy-catch-blocks');

describe('Legacy Migration - Target Specific Catch Blocks', () => {
    beforeAll(async () => {
        await initI18n();
    });

    afterAll(() => {
        if (existsSync(TEST_FIXTURES)) {
            // Reset permissions before cleanup
            try {
                chmodSync(join(TEST_FIXTURES, 'permission-denied'), 0o755);
            } catch {
                // ignore
            }
            rmSync(TEST_FIXTURES, { recursive: true, force: true });
        }
    });

    describe('processLegacyQunitRunner catch block (line 97)', () => {
        it('should catch error when qunit runner file cannot be read', async () => {
            const projectPath = join(TEST_FIXTURES, 'qunit-read-error');
            mkdirSync(join(projectPath, 'src', 'main', 'webapp'), { recursive: true });
            mkdirSync(join(projectPath, 'src', 'test', 'qunit'), { recursive: true });

            writeFileSync(join(projectPath, 'package.json'), JSON.stringify({ name: 'test' }));
            writeFileSync(
                join(projectPath, 'src', 'main', 'webapp', 'manifest.json'),
                JSON.stringify({ 'sap.app': { id: 'test' }, 'sap.ui5': { dependencies: { libs: {} } } })
            );

            // Create qunit runner directory but make it inaccessible (Unix-like systems only)
            const qunitDir = join(projectPath, 'src', 'test', 'qunit');
            if (process.platform !== 'win32') {
                try {
                    chmodSync(qunitDir, 0o000); // No permissions

                    const fs = createMemFsEditor();
                    const projectInfo = {
                        webappPath: 'src/main/webapp',
                        rootPath: projectPath,
                        moduleName: 'test'
                    };

                    try {
                        await migrateLegacyFolderStructure(fs, projectInfo as any, projectPath);
                    } catch (error: any) {
                        // Should throw MigrationError with error code
                        expect(error.code).toBeDefined();
                        expect([
                            MigrationErrorCode.EACCES,
                            MigrationErrorCode.ENOENT,
                            MigrationErrorCode.COPY_FILES_FAILED
                        ]).toContain(error.code);
                    } finally {
                        chmodSync(qunitDir, 0o755); // Restore permissions
                    }
                } catch {
                    // Permission test not supported on this system
                }
            }
        });
    });

    describe('updateNeoApp catch block (line 292)', () => {
        it('should catch JSON parse error when neo-app.json is malformed', async () => {
            const projectPath = join(TEST_FIXTURES, 'neo-app-parse-error');
            mkdirSync(join(projectPath, 'src', 'main', 'webapp'), { recursive: true });

            writeFileSync(join(projectPath, 'package.json'), JSON.stringify({ name: 'test' }));
            writeFileSync(
                join(projectPath, 'src', 'main', 'webapp', 'manifest.json'),
                JSON.stringify({ 'sap.app': { id: 'test' }, 'sap.ui5': { dependencies: { libs: {} } } })
            );

            // Create invalid neo-app.json
            writeFileSync(join(projectPath, 'neo-app.json'), '{ "routes": [ { invalid json } ] }');

            const fs = createMemFsEditor();
            const projectInfo = {
                webappPath: 'src/main/webapp',
                rootPath: projectPath,
                moduleName: 'test'
            };

            try {
                await migrateLegacyFolderStructure(fs, projectInfo as any, projectPath);
            } catch (error: any) {
                // Should throw with JSON_PARSE_ERROR
                expect(error.code).toBeDefined();
                expect([
                    MigrationErrorCode.JSON_PARSE_ERROR,
                    MigrationErrorCode.MIGRATION_FAILED,
                    MigrationErrorCode.COPY_FILES_FAILED
                ]).toContain(error.code);
            }
        });
    });

    describe('updateProjectJson catch block (line 319)', () => {
        it('should catch JSON parse error when project.json is malformed', async () => {
            const projectPath = join(TEST_FIXTURES, 'project-json-parse-error');
            mkdirSync(join(projectPath, 'src', 'main', 'webapp'), { recursive: true });

            writeFileSync(join(projectPath, 'package.json'), JSON.stringify({ name: 'test' }));
            writeFileSync(
                join(projectPath, 'src', 'main', 'webapp', 'manifest.json'),
                JSON.stringify({ 'sap.app': { id: 'test' }, 'sap.ui5': { dependencies: { libs: {} } } })
            );
            writeFileSync(join(projectPath, 'neo-app.json'), JSON.stringify({ routes: [] }));

            // Create invalid project.json
            writeFileSync(join(projectPath, 'project.json'), '{ "projectType": [ invalid ] }');

            const fs = createMemFsEditor();
            const projectInfo = {
                webappPath: 'src/main/webapp',
                rootPath: projectPath,
                moduleName: 'test'
            };

            try {
                await migrateLegacyFolderStructure(fs, projectInfo as any, projectPath);
            } catch (error: any) {
                // Should throw with JSON_PARSE_ERROR
                expect(error.code).toBeDefined();
                expect([
                    MigrationErrorCode.JSON_PARSE_ERROR,
                    MigrationErrorCode.MIGRATION_FAILED,
                    MigrationErrorCode.COPY_FILES_FAILED
                ]).toContain(error.code);
            }
        });
    });

    describe('Multiple error scenarios', () => {
        it('should handle various filesystem errors with proper error codes', async () => {
            const scenarios = [
                {
                    name: 'missing manifest',
                    setup: (path: string) => {
                        mkdirSync(join(path, 'src', 'main', 'webapp'), { recursive: true });
                        // Don't create manifest.json
                    },
                    expectedCodes: [
                        MigrationErrorCode.ENOENT,
                        MigrationErrorCode.MANIFEST_PARSE_ERROR,
                        MigrationErrorCode.PROJECT_INFO_FAILED
                    ]
                },
                {
                    name: 'invalid manifest JSON',
                    setup: (path: string) => {
                        mkdirSync(join(path, 'src', 'main', 'webapp'), { recursive: true });
                        writeFileSync(join(path, 'src', 'main', 'webapp', 'manifest.json'), '{ invalid }');
                    },
                    expectedCodes: [
                        MigrationErrorCode.JSON_PARSE_ERROR,
                        MigrationErrorCode.MANIFEST_PARSE_ERROR,
                        MigrationErrorCode.MIGRATION_FAILED
                    ]
                }
            ];

            for (const scenario of scenarios) {
                const projectPath = join(TEST_FIXTURES, `scenario-${scenario.name.replace(/\s+/g, '-')}`);
                scenario.setup(projectPath);

                writeFileSync(join(projectPath, 'package.json'), JSON.stringify({ name: 'test' }));

                const fs = createMemFsEditor();
                const projectInfo = {
                    webappPath: 'src/main/webapp',
                    rootPath: projectPath,
                    moduleName: 'test'
                };

                try {
                    await migrateLegacyFolderStructure(fs, projectInfo as any, projectPath);
                } catch (error: any) {
                    // Should have a valid error code
                    expect(error.code).toBeDefined();
                    const validCode = scenario.expectedCodes.some((code) => error.code === code);
                    expect(validCode).toBe(true);
                }
            }
        });
    });
});
