/**
 * Targeted coverage for the defensive catch blocks in legacy.ts and files/project-files.ts.
 *
 * Unlike a blanket `fs.read` spy (which throws on the first read and aborts the pipeline
 * before the target function is reached), each test here:
 *   1. builds a real legacy fixture on disk so the function's `fileExists` guard passes and
 *      control flow actually enters the function that owns the catch block, and
 *   2. makes the read throw ONLY for that function's specific file (other reads succeed), then
 *   3. asserts the rejection carries the exact MigrationErrorCode thrown at that catch site.
 *
 * This proves the named line executed, instead of passing on an error raised anywhere upstream.
 *
 * Target lines: legacy.ts 97, 223, 292, 319, 346 · files/project-files.ts 95-101, 159-168
 */
import { describe, it, expect, beforeAll, afterEach, jest } from '@jest/globals';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { migrateLegacyFolderStructure } from '../../../src/migration-process/legacy.js';
import { copyAdaptationFiles, copyLibraryFiles } from '../../../src/files/project-files.js';
import { initI18n, MigrationErrorCode, ProjectMigrator } from '../../../src/index.js';
import { loadProjectIntoMemFs } from '../../helpers/mem-fs-helper.js';
import type { Editor } from 'mem-fs-editor';
import type { ImportProjectInfo } from '../../../src/types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Make the editor's `fs.read` throw only when the path ends with `targetSuffix`;
 * every other read falls through to the real implementation so the migration
 * reaches the function under test instead of aborting at the first read.
 *
 * `readFile` and `readJSON` both delegate to `fs.read`, so a path-conditional spy
 * on the editor method exercises the specific catch block without needing to spy
 * on the (read-only) ESM module exports.
 * @param fs - the mem-fs editor to patch
 * @param targetSuffix - path suffix that should trigger the thrown error
 * @param error - the error to throw for the matching read
 */
function throwOnReadOf(fs: Editor, targetSuffix: string, error: Error): void {
    const realRead = fs.read.bind(fs);
    const match = (path: string): boolean => path.replace(/\\/g, '/').endsWith(targetSuffix);

    jest.spyOn(fs, 'read').mockImplementation(((path: string, ...rest: unknown[]) => {
        if (match(path)) {
            throw error;
        }
        return (realRead as (p: string, ...r: unknown[]) => unknown)(path, ...rest);
    }) as typeof fs.read);
}

const enoent = (): Error => Object.assign(new Error('ENOENT: no such file'), { code: 'ENOENT' });
const eperm = (): Error => Object.assign(new Error('EPERM: operation not permitted'), { code: 'EPERM' });
describe('Legacy catch-block coverage via targeted spy-throw', () => {
    const testOutputDir = join(__dirname, '../../../test-output', 'legacy-spy-error');

    beforeAll(async () => {
        await initI18n();
        if (existsSync(testOutputDir)) {
            rmSync(testOutputDir, { recursive: true, force: true });
        }
        mkdirSync(testOutputDir, { recursive: true });
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    /**
     * Build a minimal legacy project (src/main/webapp present) plus any extra files the
     * individual test needs, then load it into a mem-fs editor.
     * @param name - unique sub-directory for this test's fixture
     * @param files - extra files to create, keyed by project-relative path
     * @returns the fixture root path, the loaded editor, and the projectInfo
     */
    function makeLegacyFixture(name: string, files: Record<string, string>) {
        const rootPath = join(testOutputDir, name);
        mkdirSync(join(rootPath, 'src', 'main', 'webapp'), { recursive: true });
        for (const [rel, content] of Object.entries(files)) {
            const full = join(rootPath, rel);
            mkdirSync(dirname(full), { recursive: true });
            writeFileSync(full, content);
        }
        const fs = loadProjectIntoMemFs(rootPath);
        const projectInfo: Partial<ImportProjectInfo> = {
            webappPath: 'src/main/webapp',
            rootPath,
            moduleName: 'test.module'
        };
        return { rootPath, fs, projectInfo };
    }

    it('covers legacy.ts:97 - qunit runner read failure → ENOENT', async () => {
        // processLegacyQunitRunner reads from the POST-move test path (webapp/test), so the
        // runner is placed there directly. No src/test/qunit source, so the folder-move step
        // never reads this file first (an unwrapped throw) - the only read is the wrapped one
        // at line 95.
        const { fs, rootPath, projectInfo } = makeLegacyFixture('qunit-read-error', {
            'webapp/test/qunit.runner.testsuite.html': '<html><body></body></html>'
        });
        throwOnReadOf(fs, 'webapp/test/qunit.runner.testsuite.html', enoent());

        await expect(
            migrateLegacyFolderStructure(fs, projectInfo as ImportProjectInfo, rootPath)
        ).rejects.toMatchObject({
            name: 'MigrationError',
            // ENOENT is a known MigrationErrorCode, so getNodeErrorCode wins over the fallback
            code: MigrationErrorCode.ENOENT
        });
    });

    it('covers legacy.ts:97 - qunit runner generic read failure falls back to COPY_FILES_FAILED', async () => {
        const { fs, rootPath, projectInfo } = makeLegacyFixture('qunit-generic-error', {
            'webapp/test/qunit.runner.testsuite.html': '<html><body></body></html>'
        });
        throwOnReadOf(fs, 'webapp/test/qunit.runner.testsuite.html', new Error('disk gone'));

        await expect(
            migrateLegacyFolderStructure(fs, projectInfo as ImportProjectInfo, rootPath)
        ).rejects.toMatchObject({
            name: 'MigrationError',
            code: MigrationErrorCode.COPY_FILES_FAILED
        });
    });

    it('covers legacy.ts:292 - neo-app.json read failure → JSON_PARSE_ERROR fallback', async () => {
        const { fs, rootPath, projectInfo } = makeLegacyFixture('neoapp-read-error', {
            'neo-app.json': JSON.stringify({ routes: [{ path: '/src/main' }] })
        });
        throwOnReadOf(fs, 'neo-app.json', new Error('boom'));

        await expect(
            migrateLegacyFolderStructure(fs, projectInfo as ImportProjectInfo, rootPath)
        ).rejects.toMatchObject({
            name: 'MigrationError',
            code: MigrationErrorCode.JSON_PARSE_ERROR
        });
    });

    it('covers legacy.ts:319 - .che/project.json read failure → JSON_PARSE_ERROR fallback', async () => {
        const { fs, rootPath, projectInfo } = makeLegacyFixture('project-json-read-error', {
            '.che/project.json': JSON.stringify({ contentRoot: 'src/main', path: 'src/main' })
        });
        throwOnReadOf(fs, 'project.json', new Error('boom'));

        await expect(
            migrateLegacyFolderStructure(fs, projectInfo as ImportProjectInfo, rootPath)
        ).rejects.toMatchObject({
            name: 'MigrationError',
            code: MigrationErrorCode.JSON_PARSE_ERROR
        });
    });

    it('covers legacy.ts:346 - index.html read failure → COPY_FILES_FAILED fallback', async () => {
        // index.html is read via the migrated webapp path (webapp/index.html). A generic
        // error (no .code) exercises the `?? COPY_FILES_FAILED` fallback at line 350.
        const { fs, rootPath, projectInfo } = makeLegacyFixture('index-html-read-error', {
            'webapp/index.html': '<html><body>mockserver</body></html>'
        });
        throwOnReadOf(fs, 'webapp/index.html', new Error('read blew up'));

        await expect(
            migrateLegacyFolderStructure(fs, projectInfo as ImportProjectInfo, rootPath)
        ).rejects.toMatchObject({
            name: 'MigrationError',
            code: MigrationErrorCode.COPY_FILES_FAILED
        });
    });

    it('covers legacy.ts:223 - test html read failure → COPY_FILES_FAILED', async () => {
        // A .html file directly under the POST-move test path (webapp/test) triggers
        // updateTestFilePaths, which reads each html file and wraps a failure at line 223.
        const { fs, rootPath, projectInfo } = makeLegacyFixture('test-html-read-error', {
            'webapp/test/sample.html': '<html><body></body></html>'
        });
        throwOnReadOf(fs, 'webapp/test/sample.html', new Error('read failed'));

        await expect(
            migrateLegacyFolderStructure(fs, projectInfo as ImportProjectInfo, rootPath)
        ).rejects.toMatchObject({
            name: 'MigrationError',
            code: MigrationErrorCode.COPY_FILES_FAILED
        });
    });
});

describe('project-files.ts catch-block coverage', () => {
    beforeAll(async () => {
        await initI18n();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('covers project-files.ts:95-101 - copyAdaptationFiles failure → COPY_FILES_FAILED', async () => {
        const fs = loadProjectIntoMemFs(join(__dirname, '../../fixtures/input/adaptation_project_wde'));
        // Omitting uiAdaptation makes the config assembly inside the try block throw,
        // which is caught at lines 95-101 and reported as COPY_FILES_FAILED.
        const brokenAdpInfo: Partial<ImportProjectInfo> = {
            moduleName: 'my.adp',
            moduleDescription: 'desc',
            appTitle: 'My ADP',
            ui5Version: '',
            rootPath: '/virtual/adp',
            destination: 'MY_DEST',
            sapClient: '100',
            hostname: 'https://host.example.com',
            appVersion: '1.0.0'
            // uiAdaptation intentionally missing → throws on projectInfo.uiAdaptation.reference
        };

        const { result, messages } = await copyAdaptationFiles(fs, brokenAdpInfo as ImportProjectInfo);

        expect(result).toBe(false);
        expect(messages).toEqual([
            expect.objectContaining({ type: 'ERROR', code: MigrationErrorCode.COPY_FILES_FAILED })
        ]);
    });

    it('covers project-files.ts:159-168 - copyLibraryFiles read failure → COPY_FILES_FAILED', async () => {
        const fs = loadProjectIntoMemFs(join(__dirname, '../../fixtures/input/coverage_reuse_libs_multiple'));
        const libProjectInfo: Partial<ImportProjectInfo> = {
            moduleName: 'my.lib',
            rootPath: '/virtual/lib'
        };

        // The library flow reads the ui5.yaml template via fs.read inside the try block;
        // throwing for that read drives execution into the catch at lines 159-168.
        throwOnReadOf(fs, 'ui5.yaml', eperm());

        const { result, messages } = await copyLibraryFiles(fs, libProjectInfo as ImportProjectInfo);

        expect(result).toBe(false);
        expect(messages).toEqual([
            expect.objectContaining({ type: 'ERROR', code: MigrationErrorCode.COPY_FILES_FAILED })
        ]);
    });
});

describe('config/manifest-update.ts catch-block coverage', () => {
    beforeAll(async () => {
        await initI18n();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('covers manifest-update.ts:60 - manifest readJSON failure → MANIFEST_PARSE_ERROR', async () => {
        // updateManifestForMigration reads manifest.json via readJSON (→ fs.read) inside a try;
        // a failing read is wrapped as MANIFEST_PARSE_ERROR at line 60.
        const rootPath = join(__dirname, '../../fixtures/input/openui5-sample-app');
        const fs = loadProjectIntoMemFs(rootPath);
        throwOnReadOf(fs, 'manifest.json', new Error('corrupt'));

        const { updateManifestForMigration } = await import('../../../src/config/manifest-update.js');

        await expect(
            updateManifestForMigration({
                fs,
                rootPath,
                webappPath: 'webapp',
                templateData: {} as never,
                floorplan: '',
                messages: []
            })
        ).rejects.toMatchObject({
            name: 'MigrationError',
            code: MigrationErrorCode.MANIFEST_PARSE_ERROR
        });
    });
});

describe('ProjectMigrator / project-readers error-path coverage', () => {
    beforeAll(async () => {
        await initI18n();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('covers regular-project.ts:226-227 - migration failure surfaces PROJECT_INFO_FAILED', async () => {
        // Throwing from fs.read makes processRegularProject's catch run and report
        // PROJECT_INFO_FAILED (regular-project.ts:226-227).
        const root = join(__dirname, '../../fixtures/input/openui5-sample-app');
        const fs = loadProjectIntoMemFs(root);
        jest.spyOn(fs, 'read').mockImplementation((() => {
            throw new Error('read failure');
        }) as typeof fs.read);

        const result = await ProjectMigrator.migrate({ projectRoot: root, baseUri: 'https://example.com', fs });

        expect(result.result).toBe(false);
        const codes = result.messages.filter((m) => m.type === 'ERROR').map((m) => m.code);
        expect(codes).toContain(MigrationErrorCode.PROJECT_INFO_FAILED);
    });

    it('covers project-detection.ts:43 - Fiori app nested in a CAP project is rejected', async () => {
        // A Fiori app whose own package.json has no `sapux` sits inside a CAP (Nodejs) root
        // that does. findProjectRoot climbs to the CAP root (≠ the app root) and getProjectType
        // returns CAPNodejs, so validateProjectForMigration throws NOT_SUITABLE_FOR_MIGRATION
        // at project-detection.ts:43.
        const { validateProjectForMigration } = await import('../../../src/project/project-detection.js');
        const appRoot = join(__dirname, '../../fixtures/input/coverage_fiori_in_cap/app/myapp');
        const fs = loadProjectIntoMemFs(appRoot);

        await expect(validateProjectForMigration(fs, appRoot)).rejects.toMatchObject({
            name: 'MigrationError',
            code: MigrationErrorCode.NOT_SUITABLE_FOR_MIGRATION
        });
    });

    it('covers BulkProjectMigrator.ts:47 - non-Error thrown per project (String(error) branch)', async () => {
        // addProjectToWorkspace is called inside migrateProject and consults the supplied vscode
        // mock. Making getWorkspaceFolder throw a non-Error (string) propagates up to the per-project
        // catch in migrate(), exercising the `error instanceof Error ? ... : String(error)` FALSE
        // branch at BulkProjectMigrator.ts:47.
        const { BulkProjectMigrator } = await import('../../../src/BulkProjectMigrator.js');
        const migrator = new BulkProjectMigrator();

        const vscode = {
            workspace: {
                workspaceFile: '/tmp/ws.code-workspace',
                getWorkspaceFolder: (): never => {
                    throw 'non-error workspace failure';
                },
                workspaceFolders: []
            }
        };

        const projects = [
            { name: 'P1', rootPath: join(__dirname, '../../fixtures/input/openui5-sample-app'), hostname: '' }
        ];

        const results = await migrator.migrate(projects as never, undefined, vscode);

        expect(results).toHaveLength(1);
        expect(results[0].status).toBe('ERROR');
        const err = results[0].messages?.find((m) => m.type === 'ERROR');
        expect(err?.description).toContain('non-error workspace failure');
        expect(err?.code).toBe(MigrationErrorCode.MIGRATION_FAILED);
    });

    it('covers ProjectMigrator.ts:147-151 - commit failure → COMMIT_FAILED', async () => {
        // The commit catch only runs when ProjectMigrator owns the editor (no fs passed) and the
        // migration succeeded. A test subclass overrides the commitChanges seam to throw, so the
        // catch at lines 147-153 runs and reports COMMIT_FAILED.
        class CommitFailingMigrator extends ProjectMigrator {
            protected static async commitChanges(): Promise<void> {
                throw Object.assign(new Error('EACCES: commit denied'), { code: 'EACCES' });
            }
        }

        const result = await CommitFailingMigrator.migrate({
            projectRoot: join(__dirname, '../../fixtures/input/openui5-sample-app'),
            baseUri: 'https://example.com'
            // no fs → ownsEditor === true → commit path is exercised
        });

        expect(result.result).toBe(false);
        const codes = result.messages.filter((m) => m.type === 'ERROR').map((m) => m.code);
        // EACCES is a known MigrationErrorCode, so getNodeErrorCode wins over the COMMIT_FAILED fallback
        expect(codes).toContain(MigrationErrorCode.EACCES);
    });

    it('covers ProjectMigrator.ts:130-136 - non-Error in the top-level try → MIGRATION_FAILED', async () => {
        // A test subclass makes the initial project load throw a non-Error (string). It propagates
        // to the top-level catch at lines 130-138, exercising the
        // `e instanceof Error ? e : new Error(String(e))` FALSE branch (131) and the
        // getNodeErrorCode(error) ?? MIGRATION_FAILED fallback (136).
        class LoadFailingMigrator extends ProjectMigrator {
            protected static async loadProject(): Promise<void> {
                throw 'non-error load failure';
            }
        }

        const result = await LoadFailingMigrator.migrate({
            projectRoot: join(__dirname, '../../fixtures/input/openui5-sample-app'),
            baseUri: 'https://example.com'
        });

        expect(result.result).toBe(false);
        const err = result.messages.find((m) => m.type === 'ERROR');
        expect(err?.code).toBe(MigrationErrorCode.MIGRATION_FAILED);
        expect(err?.description).toContain('non-error load failure');
    });
});
