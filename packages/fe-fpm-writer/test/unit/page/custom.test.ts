import { jest } from '@jest/globals';
import { create as createStorage } from 'mem-fs';
import type { MemFsEditor as Editor } from 'mem-fs-editor';
import { create } from 'mem-fs-editor';
import { join } from 'node:path';
import type { ManifestNamespace } from '@sap-ux/project-access';
import type { CustomPage } from '../../../src/index.js';
import { generateCustomPage, validateBasePath } from '../../../src/index.js';
import { FCL_ROUTER } from '../../../src/common/defaults.js';
import { detectTabSpacing } from '../../../src/common/file.js';
import { tabSizingTestCases } from '../../common/index.js';
import type { Logger } from '@sap-ux/logger';
import { i18nNamespaces, translate } from '../../../src/i18n.js';
import { findFilesByExtensionMock } from '../../__mocks__/project-access-file.mjs';
import {
    PageTemplateType,
    MIN_UI5_VERSION_PAGE_BUILDING_BLOCK,
    MIN_UI5_VERSION_PAGE_BUILDING_BLOCK_FULL_LAYOUT
} from '../../../src/building-block/types.js';

describe('CustomPage', () => {
    const testDir = '' + Date.now();
    let fs: Editor;
    findFilesByExtensionMock.mockResolvedValue([]);
    const testAppManifest = JSON.stringify(
        {
            'sap.app': {
                id: 'my.test.App'
            },
            'sap.ui5': {
                dependencies: {
                    libs: {}
                },
                routing: {
                    routes: [
                        {
                            pattern: ':?query:',
                            name: 'TestObjectPage',
                            target: 'TestObjectPage'
                        }
                    ] as ManifestNamespace.Route[],
                    targets: {
                        TestObjectPage: {}
                    }
                }
            }
        },
        null,
        2
    );

    beforeEach(() => {
        fs = create(createStorage());
        fs.delete(testDir);
    });

    test('validateBasePath - standard required lib `sap.fe.templates`', async () => {
        const target = join(testDir, 'validateBasePathRequired');
        fs.write(join(target, 'webapp/manifest.json'), testAppManifest);

        await expect(validateBasePath(target, fs)).rejects.toThrow('Dependency sap.fe.templates is missing');
    });

    test('validateBasePath - required libs `sap.fe.templates` or `sap.fe.core` missing', async () => {
        const target = join(testDir, 'validateBasePathRequired');
        fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
        await expect(validateBasePath(target, fs, ['sap.fe.templates', 'sap.fe.core'])).rejects.toThrow(
            'All of the dependencies sap.fe.templates, sap.fe.core are missing in the manifest.json. Fiori elements FPM requires the SAP FE libraries.'
        );
    });

    test('validateBasePath', async () => {
        const target = join(testDir, 'validateBasePath');
        fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
        expect(validateBasePath(target, fs, [])).toBeTruthy();

        await expect(validateBasePath(join(testDir, '' + Date.now()), fs, [])).rejects.toThrow();
        await expect(
            async () => await generateCustomPage(join(testDir, '' + Date.now()), {} as CustomPage)
        ).rejects.toThrow();

        const invalidManifest = JSON.parse(testAppManifest);
        delete invalidManifest['sap.ui5'].dependencies?.libs['sap.fe.templates'];
        fs.writeJSON(join(target, 'webapp/manifest.json'), invalidManifest);
        await expect(validateBasePath(target, fs, [])).resolves.not.toThrow();
    });

    describe('generateCustomPage: different versions or target folder', () => {
        const minimalInput: CustomPage = {
            name: 'CustomPage',
            entity: 'RootEntity'
        };

        test('latest version with minimal input', async () => {
            const target = join(testDir, 'minimal-input');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            //act
            await generateCustomPage(target, minimalInput, fs);
            //check
            expect(fs.readJSON(join(target, 'webapp/manifest.json'))).toMatchSnapshot();
            expect(fs.read(join(target, 'webapp/ext/view/CustomPage.view.xml'))).toMatchSnapshot();
            expect(fs.read(join(target, 'webapp/ext/view/CustomPage.controller.js'))).toMatchSnapshot();
        });

        test('latest version with minimal input, plus optional page id', async () => {
            const target = join(testDir, 'minimal-input');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            const minInput = {
                ...minimalInput,
                id: 'DummyPage'
            };
            const testApiData = JSON.parse(JSON.stringify(minInput));
            //act
            await generateCustomPage(target, testApiData, fs);
            //check
            expect(fs.readJSON(join(target, 'webapp/manifest.json'))).toMatchSnapshot();
        });

        test('latest version with entitySet and lower UI5 version', async () => {
            const target = join(testDir, 'ui5_1_71');
            const localManifest = JSON.parse(testAppManifest);
            localManifest['sap.ui5'].dependencies.minUI5Version = '1.84.62';
            fs.write(join(target, 'webapp/manifest.json'), JSON.stringify(localManifest));
            const testInput = JSON.parse(JSON.stringify(minimalInput));
            testInput.minUI5Version = '1.84.62';
            //act
            await generateCustomPage(target, testInput, fs);
            //check
            expect(fs.readJSON(join(target, 'webapp/manifest.json'))).toMatchSnapshot();
            expect(fs.read(join(target, 'webapp/ext/view/CustomPage.view.xml'))).toMatchSnapshot();
            expect(fs.read(join(target, 'webapp/ext/view/CustomPage.controller.js'))).toMatchSnapshot();
        });

        test('latest version with contextPath', async () => {
            const localInput = JSON.parse(JSON.stringify(minimalInput));
            localInput.contextPath = 'my/path';
            localInput.minUI5Version = '1.102';
            const target = join(testDir, 'minimal-input');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            await generateCustomPage(target, localInput, fs);

            expect(fs.readJSON(join(target, 'webapp/manifest.json'))).toMatchSnapshot();
            expect(fs.read(join(target, 'webapp/ext/view/CustomPage.view.xml'))).toMatchSnapshot();
            expect(fs.read(join(target, 'webapp/ext/view/CustomPage.controller.js'))).toMatchSnapshot();
        });

        test('with older but supported UI5 version', async () => {
            const target = join(testDir, 'version-1.84');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            await generateCustomPage(target, { ...minimalInput, minUI5Version: '1.84' }, fs);

            expect(fs.readJSON(join(target, 'webapp/manifest.json'))).toMatchSnapshot();
            expect(fs.read(join(target, 'webapp/ext/view/CustomPage.view.xml'))).toMatchSnapshot();
            expect(fs.read(join(target, 'webapp/ext/view/CustomPage.controller.js'))).toMatchSnapshot();
        });

        test('with older but supported UI5 version, plus optional page id', async () => {
            const target = join(testDir, 'version-1.84');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            const minInput = {
                ...minimalInput,
                id: 'DummyPage',
                minUI5Version: '1.84'
            };
            const testApiData = JSON.parse(JSON.stringify(minInput));
            await generateCustomPage(target, testApiData, fs);
            expect(fs.readJSON(join(target, 'webapp/manifest.json'))).toMatchSnapshot();
        });

        test('with not supported version', async () => {
            const target = join(testDir, 'version-not-supported');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            await expect(
                async () => await generateCustomPage(target, { ...minimalInput, minUI5Version: '1.83' }, fs)
            ).rejects.toThrow();
        });

        test('latest version with minimal input but different target folder', async () => {
            const target = join(testDir, 'different-folder');
            const folder = 'ext/different';
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            await generateCustomPage(target, { ...minimalInput, folder }, fs);

            expect(fs.readJSON(join(target, 'webapp/manifest.json'))).toMatchSnapshot();
            expect(fs.read(join(target, `webapp/${folder}/CustomPage.view.xml`))).toMatchSnapshot();
            expect(fs.read(join(target, `webapp/${folder}/CustomPage.controller.js`))).toMatchSnapshot();
        });
        test('with existing target files', async () => {
            const target = join(testDir, 'different-folder');
            const folder = 'ext/different';
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            const viewPath = join(target, `webapp/${folder}/CustomPage.view.xml`);
            fs.write(viewPath, 'viewContent');
            const controllerPath = join(target, `webapp/${folder}/CustomPage.controller.js`);
            fs.write(controllerPath, 'controllerContent');
            const i18nPropertiesPath = join(target, 'webapp/i18n/i18n.properties');
            fs.write(i18nPropertiesPath, '');
            //sut
            await generateCustomPage(target, { ...minimalInput, folder }, fs);
            expect(fs.readJSON(join(target, 'webapp/manifest.json'))).toMatchSnapshot();
            expect(fs.exists(controllerPath)).toBe(true);
            expect(fs.read(controllerPath)).toEqual('controllerContent');
            expect(fs.exists(viewPath)).toBe(true);
            expect(fs.read(viewPath)).toEqual('viewContent');
            expect(fs.read(i18nPropertiesPath)).toEqual('');
        });
    });

    describe('generateCustomPage: different navigations', () => {
        const inputWithNavigation: CustomPage = {
            name: 'CustomPage',
            entity: 'ChildEntity',
            navigation: {
                sourcePage: 'TestObjectPage',
                navEntity: 'navToChildEntity',
                navKey: true
            }
        };

        test('simple inbound navigation', async () => {
            const target = join(testDir, 'with-nav');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            await generateCustomPage(target, inputWithNavigation, fs);
            expect((fs.readJSON(join(target, 'webapp/manifest.json')) as any)?.['sap.ui5'].routing).toMatchSnapshot();
        });

        test('simple inbound navigation, plus optional page id', async () => {
            const target = join(testDir, 'with-nav');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            const minInput = {
                ...inputWithNavigation,
                id: 'DummyPage'
            };
            await generateCustomPage(target, minInput, fs);
            expect((fs.readJSON(join(target, 'webapp/manifest.json')) as any)?.['sap.ui5'].routing).toMatchSnapshot();
        });

        test('inbound navigation defined as array (for FCL)', async () => {
            const testManifestWithArray = JSON.parse(testAppManifest);
            testManifestWithArray['sap.ui5'].routing.config = {
                routerClass: FCL_ROUTER
            };
            testManifestWithArray['sap.ui5'].routing.routes = [
                {
                    pattern: 'RootEntity({key}):?query:',
                    name: 'TestObjectPage',
                    target: ['TestObjectPage']
                }
            ];
            const target = join(testDir, 'target-as-array');
            fs.writeJSON(join(target, 'webapp/manifest.json'), testManifestWithArray);
            await generateCustomPage(target, inputWithNavigation, fs);
            expect((fs.readJSON(join(target, 'webapp/manifest.json')) as any)?.['sap.ui5'].routing).toMatchSnapshot();
        });

        test('inbound navigation defined as array with max nesting for FCL', async () => {
            const testManifestWithArray = JSON.parse(testAppManifest);
            testManifestWithArray['sap.ui5'].routing.config = {
                routerClass: FCL_ROUTER
            };
            testManifestWithArray['sap.ui5'].routing.routes = [
                {
                    pattern: 'RootEntity({key})/NestedEntiry({nestedKey}):?query:',
                    name: 'TestObjectPage',
                    target: ['TestList', 'TestNestedList', 'TestObjectPage']
                }
            ];
            const target = join(testDir, 'target-as-nested-array');
            fs.writeJSON(join(target, 'webapp/manifest.json'), testManifestWithArray);
            await generateCustomPage(target, inputWithNavigation, fs);
            expect((fs.readJSON(join(target, 'webapp/manifest.json')) as any)?.['sap.ui5'].routing).toMatchSnapshot();
        });
    });

    describe('generateCustomPage: only page, no others', () => {
        const input: CustomPage = {
            name: 'CustomPage',
            entity: 'MainEntity'
        };
        const testManifestWithNoRouting = JSON.parse(testAppManifest);
        delete testManifestWithNoRouting['sap.ui5'].routing;

        test('FCL enabled single page app', async () => {
            testManifestWithNoRouting['sap.ui5'].routing = {
                config: {
                    routerClass: 'sap.f.routing.Router'
                }
            };
            const target = join(testDir, 'single-page-fcl');
            fs.writeJSON(join(target, 'webapp/manifest.json'), testManifestWithNoRouting);
            await generateCustomPage(target, { ...input }, fs);
            expect((fs.readJSON(join(target, 'webapp/manifest.json')) as any)?.['sap.ui5'].routing).toMatchSnapshot();
        });

        test('No FCL single page app', async () => {
            delete testManifestWithNoRouting['sap.ui5'].routing;
            const target = join(testDir, 'single-page-no-fcl');
            fs.writeJSON(join(target, 'webapp/manifest.json'), testManifestWithNoRouting);
            await generateCustomPage(target, input, fs);
            expect((fs.readJSON(join(target, 'webapp/manifest.json')) as any)?.['sap.ui5'].routing).toMatchSnapshot();
        });

        test('should generate a custom page with pageBuildingBlockTitle enabled', async () => {
            delete testManifestWithNoRouting['sap.ui5'].routing;
            const target = join(testDir, 'single-page-no-fcl');
            const inputWithPageBuildingBlockTitle = {
                ...input,
                pageBuildingBlockTitle: 'Test Page Title'
            };
            fs.writeJSON(join(target, 'webapp/manifest.json'), testManifestWithNoRouting);
            await generateCustomPage(target, inputWithPageBuildingBlockTitle, fs);

            const viewXmlPath = join(target, 'webapp/ext/view/CustomPage.view.xml');
            expect(fs.exists(viewXmlPath)).toBe(true);
            const viewXml = fs.read(viewXmlPath).toString();
            expect(viewXml).toContain('macros:Page');
            expect(viewXml).toContain('Test Page Title');

            expect(fs.read(join(target, 'webapp/ext/view/CustomPage.view.xml'))).toMatchSnapshot();
        });

        test('should log a warning when min ui5 version is not met for page building block feature', async () => {
            const target = join(testDir, 'single-page-no-fcl');
            const t = translate(i18nNamespaces.buildingBlock, 'pageBuildingBlock.');
            const inputWithPageBuildingBlockTitle = {
                ...input,
                minUI5Version: '1.120',
                pageBuildingBlockTitle: 'Test Page Title'
            };
            fs.writeJSON(join(target, 'webapp/manifest.json'), testManifestWithNoRouting);

            const log = { warn: jest.fn() } as unknown as Logger;

            await generateCustomPage(target, inputWithPageBuildingBlockTitle, fs, log);

            expect(log.warn).toHaveBeenCalledWith(
                t('minUi5VersionRequirement', {
                    minUI5Version: inputWithPageBuildingBlockTitle.minUI5Version,
                    minUi5VersionForPageBuildingBlock: MIN_UI5_VERSION_PAGE_BUILDING_BLOCK
                })
            );

            // page macros should not be added
            const viewXmlPath = join(target, 'webapp/ext/view/CustomPage.view.xml');
            expect(fs.exists(viewXmlPath)).toBe(true);
            const viewXml = fs.read(viewXmlPath).toString();
            expect(viewXml).not.toContain('macros:Page');
            expect(viewXml).not.toContain('Test Page Title');
            expect(viewXml).toContain('<Page');
        });

        test('should generate a custom page with full layout page building block', async () => {
            delete testManifestWithNoRouting['sap.ui5'].routing;
            const target = join(testDir, 'single-page-no-fcl');
            const inputWithFullLayout = {
                ...input,
                minUI5Version: '1.145',
                pageBuildingBlockTitle: 'Test Page Title',
                pageBuildingBlockTemplateType: PageTemplateType.Full
            };
            fs.writeJSON(join(target, 'webapp/manifest.json'), testManifestWithNoRouting);
            await generateCustomPage(target, inputWithFullLayout, fs);

            const viewXmlPath = join(target, 'webapp/ext/view/CustomPage.view.xml');
            expect(fs.read(viewXmlPath)).toMatchSnapshot();
        });

        test('should log a warning when min ui5 version is not met for full layout page building block', async () => {
            const target = join(testDir, 'single-page-no-fcl');
            const t = translate(i18nNamespaces.buildingBlock, 'pageBuildingBlock.');
            const inputWithFullLayout = {
                ...input,
                minUI5Version: '1.136',
                pageBuildingBlockTitle: 'Test Page Title',
                pageBuildingBlockTemplateType: PageTemplateType.Full
            };
            fs.writeJSON(join(target, 'webapp/manifest.json'), testManifestWithNoRouting);

            const log = { warn: jest.fn() } as unknown as Logger;
            await generateCustomPage(target, inputWithFullLayout, fs, log);

            expect(log.warn).toHaveBeenCalledWith(
                t('minUi5VersionRequirementFullLayout', {
                    minUI5Version: inputWithFullLayout.minUI5Version,
                    minUi5VersionForFullLayout: MIN_UI5_VERSION_PAGE_BUILDING_BLOCK_FULL_LAYOUT
                })
            );

            const viewXmlPath = join(target, 'webapp/ext/view/CustomPage.view.xml');
            expect(fs.read(viewXmlPath)).toMatchSnapshot();
        });

        test('should use full layout when no ui5 version is specified with full layout page building block', async () => {
            const target = join(testDir, 'single-page-no-fcl');
            const inputWithFullLayoutNoVersion = {
                ...input,
                minUI5Version: undefined,
                pageBuildingBlockTitle: 'Test Page Title',
                pageBuildingBlockTemplateType: PageTemplateType.Full
            };
            fs.writeJSON(join(target, 'webapp/manifest.json'), testManifestWithNoRouting);

            const log = { warn: jest.fn() } as unknown as Logger;
            await generateCustomPage(target, inputWithFullLayoutNoVersion, fs, log);

            expect(log.warn).not.toHaveBeenCalled();

            const viewXmlPath = join(target, 'webapp/ext/view/CustomPage.view.xml');
            expect(fs.read(viewXmlPath)).toMatchSnapshot();
        });

        test('should use full layout when latest ui5 version is specified with full layout page building block', async () => {
            delete testManifestWithNoRouting['sap.ui5'].routing;
            const target = join(testDir, 'single-page-no-fcl');
            const inputWithFullLayoutLatest = {
                ...input,
                minUI5Version: 'latest',
                pageBuildingBlockTitle: 'Test Page Title',
                pageBuildingBlockTemplateType: PageTemplateType.Full
            };
            fs.writeJSON(join(target, 'webapp/manifest.json'), testManifestWithNoRouting);

            const log = { warn: jest.fn() } as unknown as Logger;
            await generateCustomPage(target, inputWithFullLayoutLatest, fs, log);

            expect(log.warn).not.toHaveBeenCalled();

            const viewXmlPath = join(target, 'webapp/ext/view/CustomPage.view.xml');
            expect(fs.read(viewXmlPath)).toMatchSnapshot();
        });
    });

    describe('Test property custom "tabSizing"', () => {
        test.each(tabSizingTestCases)('$name', async ({ tabInfo, expectedAfterSave }) => {
            const target = join(testDir, 'tab-sizing');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            await generateCustomPage(
                target,
                {
                    name: 'CustomPage',
                    entity: 'RootEntity',
                    tabInfo
                },
                fs
            );

            let updatedManifest = fs.read(join(target, 'webapp/manifest.json'));
            let result = detectTabSpacing(updatedManifest);
            expect(result).toEqual(expectedAfterSave);

            const updatedI18nProperties = fs.read(join(target, 'webapp/i18n/i18n.properties'));
            expect(updatedI18nProperties).toMatchSnapshot();

            // Generate another page and check if new tab sizing recalculated correctly without passing tab size info
            await generateCustomPage(
                target,
                {
                    name: 'Second',
                    entity: 'RootEntity'
                },
                fs
            );
            updatedManifest = fs.read(join(target, 'webapp/manifest.json'));
            result = detectTabSpacing(updatedManifest);
            expect(result).toEqual(expectedAfterSave);
        });
    });

    describe('Typescript controller', () => {
        const minimalInput: CustomPage = {
            name: 'CustomPage',
            entity: 'RootEntity',
            typescript: true
        };
        test('latest version with minimal input', async () => {
            const target = join(testDir, 'minimal-input');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            //act
            await generateCustomPage(target, minimalInput, fs);
            //check
            expect(fs.read(join(target, 'webapp/ext/view/CustomPage.controller.ts'))).toMatchSnapshot();
        });

        test('lower UI5 version(1.84)', async () => {
            const target = join(testDir, 'minimal-input');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            const testInput = { ...minimalInput, minUI5Version: '1.84.62' };
            //act
            await generateCustomPage(target, testInput, fs);
            //check
            expect(fs.read(join(target, 'webapp/ext/view/CustomPage.controller.ts'))).toMatchSnapshot();
        });

        test('should generate files in ext/view folder with correct manifest viewName path', async () => {
            const target = join(testDir, 'typescript-ext-view');
            fs.write(join(target, 'webapp/manifest.json'), testAppManifest);
            //act
            await generateCustomPage(target, minimalInput, fs);
            //check
            const manifestPath = join(target, 'webapp/manifest.json');
            const targetName = 'RootEntityCustomPage'; // entity + page name

            // Verify viewName uses ext.view namespace (critical for OPA test compatibility)
            const manifest = fs.readJSON(manifestPath);
            expect((manifest as any)['sap.ui5'].routing.targets[targetName].options.settings.viewName).toBe(
                'my.test.App.ext.view.CustomPage'
            );

            // Verify files are in ext/view folder (not ext/main which breaks OPA tests)
            expect(fs.exists(join(target, 'webapp/ext/view/CustomPage.controller.ts'))).toBe(true);
            expect(fs.exists(join(target, 'webapp/ext/view/CustomPage.view.xml'))).toBe(true);

            // Verify view.xml has correct controllerName
            const viewXml = fs.read(join(target, 'webapp/ext/view/CustomPage.view.xml'));
            expect(viewXml).toContain('controllerName="my.test.App.ext.view.CustomPage"');

            // Snapshot the full manifest to catch any regressions
            expect(manifest).toMatchSnapshot();
        });
    });

    test('Add library dependency `sap.fe.core`', async () => {
        const expandedManifest = JSON.parse(testAppManifest);
        expandedManifest['sap.ui5'].dependencies.libs = { 'existing.library': {} };

        const minimalInput: CustomPage = {
            name: 'CustomPage',
            entity: 'RootEntity'
        };
        const target = join(testDir, 'libraryDependency');
        fs.write(join(target, 'webapp/manifest.json'), JSON.stringify(expandedManifest));
        //act
        await generateCustomPage(target, minimalInput, fs);
        //check
        expect((fs.readJSON(join(target, 'webapp/manifest.json')) as any)?.['sap.ui5'].dependencies).toMatchSnapshot();
    });

    test('Add when "sap.fe.ariba" dependency is listed', async () => {
        const testManifest = JSON.parse(testAppManifest);
        testManifest['sap.ui5'].dependencies.libs['sap.fe.ariba'] = {};
        const minimalInput: CustomPage = {
            name: 'CustomPage',
            entity: 'RootEntity'
        };
        const target = join(testDir, 'ariba');
        fs.write(join(target, 'webapp/manifest.json'), JSON.stringify(testManifest));
        //act
        await generateCustomPage(target, minimalInput, fs);
        //check
        expect(fs.readJSON(join(target, 'webapp/manifest.json'))).toMatchSnapshot();
    });

    describe('generateCustomPage reuseExisting', () => {
        const orphanedPageId = 'OrphanedCustomPage';
        const reuseInput: CustomPage = {
            name: orphanedPageId,
            entity: 'Products',
            id: orphanedPageId,
            navigation: { sourcePage: 'TestObjectPage', navEntity: 'Products', navKey: true },
            reuseExisting: true
        };

        const manifestWithOrphan = JSON.stringify(
            {
                'sap.app': { id: 'my.test.App' },
                'sap.ui5': {
                    dependencies: { libs: {} },
                    routing: {
                        routes: [{ pattern: ':?query:', name: 'TestObjectPage', target: 'TestObjectPage' }],
                        targets: {
                            TestObjectPage: {},
                            [orphanedPageId]: {}
                        }
                    }
                }
            },
            null,
            2
        );

        test('throws when id is not provided', async () => {
            const target = join(testDir, 'reuse-no-id');
            fs.write(join(target, 'webapp/manifest.json'), manifestWithOrphan);

            await expect(
                generateCustomPage(target, { name: 'SomePage', entity: 'Products', reuseExisting: true }, fs)
            ).rejects.toThrow('Invalid data. Navigation target page name is missing!');
        });

        test('throws when id is not found in manifest targets', async () => {
            const target = join(testDir, 'reuse-missing-page');
            fs.write(join(target, 'webapp/manifest.json'), manifestWithOrphan);

            await expect(
                generateCustomPage(target, { ...reuseInput, id: 'NonExistentPage', reuseExisting: true }, fs)
            ).rejects.toThrow('Could not find existing target page NonExistentPage!');
        });

        test('removes existing navigation entry for the entity and returns early', async () => {
            const manifestWithNav = JSON.parse(manifestWithOrphan);
            manifestWithNav['sap.ui5'].routing.targets.TestObjectPage = {
                options: {
                    settings: {
                        navigation: {
                            Products: { detail: { route: 'OldProductsRoute' } }
                        }
                    }
                }
            };
            const target = join(testDir, 'reuse-removes-nav');
            fs.write(join(target, 'webapp/manifest.json'), JSON.stringify(manifestWithNav, null, 2));

            await generateCustomPage(target, reuseInput, fs);

            const manifest = fs.readJSON(join(target, 'webapp/manifest.json')) as any;
            const navAfter = manifest['sap.ui5'].routing.targets.TestObjectPage.options.settings.navigation;
            // old entry removed; extendJSON re-adds the new route via template
            expect(navAfter.Products.detail.route).toBe(orphanedPageId);
        });

        test('does not write manifest for navigation deletion when no entry exists', async () => {
            const target = join(testDir, 'reuse-no-nav-entry');
            fs.write(join(target, 'webapp/manifest.json'), manifestWithOrphan);
            const writeJSONSpy = jest.spyOn(fs, 'writeJSON');

            await generateCustomPage(target, reuseInput, fs);

            // No extra writeJSON for the navigation deletion guard
            const guardWrites = writeJSONSpy.mock.calls.filter(
                ([, content]) => !(content as any)?.['sap.ui5']?.routing?.routes?.length
            );
            expect(guardWrites).toHaveLength(0);
            writeJSONSpy.mockRestore();
        });

        test('returns early without creating view or controller files', async () => {
            const target = join(testDir, 'reuse-no-view');
            fs.write(join(target, 'webapp/manifest.json'), manifestWithOrphan);

            await generateCustomPage(target, reuseInput, fs);

            const viewPath = join(target, `webapp/ext/view/${orphanedPageId}.view.xml`);
            const controllerPath = join(target, `webapp/ext/view/${orphanedPageId}.controller.js`);
            expect(fs.exists(viewPath)).toBe(false);
            expect(fs.exists(controllerPath)).toBe(false);
        });

        test('returns the mem-fs editor instance', async () => {
            const target = join(testDir, 'reuse-return');
            fs.write(join(target, 'webapp/manifest.json'), manifestWithOrphan);

            const result = await generateCustomPage(target, reuseInput, fs);

            expect(result).toBe(fs);
        });

        test('does not render main target settings when reuseExisting is true', async () => {
            const manifestWithCustomTarget = JSON.parse(manifestWithOrphan);
            manifestWithCustomTarget['sap.ui5'].routing.targets[orphanedPageId] = {
                type: 'Component',
                id: orphanedPageId,
                name: 'custom.Special.Page',
                options: { settings: { contextPath: '/Products' } }
            };
            const target = join(testDir, 'reuse-no-target-overwrite');
            fs.write(join(target, 'webapp/manifest.json'), JSON.stringify(manifestWithCustomTarget, null, 2));

            await generateCustomPage(target, reuseInput, fs);

            const manifest = fs.readJSON(join(target, 'webapp/manifest.json')) as any;
            expect(manifest['sap.ui5'].routing.targets[orphanedPageId].name).toBe('custom.Special.Page');
        });
    });
});
