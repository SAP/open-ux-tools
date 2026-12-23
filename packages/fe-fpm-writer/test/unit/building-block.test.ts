import { jest } from '@jest/globals';
import { create as createStorage } from 'mem-fs';
import { promises as fsPromises } from 'node:fs';
import { create, type Editor } from 'mem-fs-editor';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Document as XmldomDocument, Element as XmldomElement } from '@xmldom/xmldom';
import type {
    BuildingBlockConfig,
    Chart,
    Field,
    FilterBar,
    Form,
    KPITag,
    Table,
    TreeTable,
    CustomColumn,
    CustomFilterField,
    CustomFormField,
    Action
} from '../../src/index.js';

import {
    BuildingBlockType,
    generateBuildingBlock,
    getSerializedFileContent,
    generateBuildingBlockAggregation
} from '../../src/index.js';
import { BUILDING_BLOCK_CONFIG, resolveAggregationPath } from '../../src/building-block/processor.js';
import {
    AGGREGATION_ID_KEYS,
    buildAggregationIds,
    getPageAggregationNames,
    sortPageAggregationChildren,
    ensureMissingAggregation
} from '../../src/building-block/processAggregation.js';
import testManifestContent from './sample/building-block/webapp/manifest.json';
import { clearTestOutput, writeFilesForDebugging } from '../common/index.js';
import {
    bindingContextAbsolute,
    MIN_UI5_VERSION_TREE_TABLE,
    type BindingContextType
} from '../../src/building-block/types.js';
import { i18nNamespaces, translate } from '../../src/i18n.js';
import { Placement } from '../../src/common/types.js';
import type { IdGeneratorFunction } from '../../src/common/file.js';
import { findFilesByExtensionMock } from '../__mocks__/project-access-file.mjs';

const testManifestV145 = {
    ...testManifestContent,
    'sap.ui5': {
        ...testManifestContent['sap.ui5'],
        dependencies: { ...testManifestContent['sap.ui5']?.dependencies, minUI5Version: '1.145.0' }
    }
};

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('Building Blocks', () => {
    let fs: Editor;
    let testAppPath: string;
    let testXmlViewContent: string;
    let testXmlFragmentContent: string;
    const manifestFilePath = 'webapp/manifest.json';
    const xmlViewFilePath = 'webapp/ext/main/Main.view.xml';
    const xmlFragmentFilePath = 'webapp/ext/fragment/custom.fragment.xml';
    const testOutputRoot = join(__dirname, '../test-output/unit/building-block');
    let generateId: IdGeneratorFunction;
    beforeAll(() => {
        clearTestOutput(testOutputRoot);
    });

    beforeEach(async () => {
        jest.requireActual('mem-fs-editor');
        fs = create(createStorage());
        findFilesByExtensionMock.mockResolvedValue([]);
        generateId = jest.fn((baseId: string, validatedIds: string[] = []) => {
            if (!validatedIds.includes(baseId)) {
                return baseId;
            }
            let counter = 1;
            while (validatedIds.includes(`${baseId}${counter}`)) {
                counter++;
            }
            return `${baseId}${counter}`;
        });
        testAppPath = join(testOutputRoot, `${Date.now()}`);
        fs.delete(testAppPath);
        if (!testXmlViewContent) {
            testXmlViewContent = (
                await fsPromises.readFile(
                    join('test/unit/sample/building-block/webapp/ext/main/Main.view.xml'),
                    'utf-8'
                )
            ).toLocaleString();
        }
        if (!testXmlFragmentContent) {
            testXmlFragmentContent = (
                await fsPromises.readFile(
                    join('test/unit/sample/building-block/webapp/ext/fragment/custom.fragment.xml'),
                    'utf-8'
                )
            ).toLocaleString();
        }
    });

    test('validate base and view paths', async () => {
        const basePath = join(testAppPath, 'validate-paths');
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));

        // Test generator with an invalid base path
        await expect(
            async () =>
                await generateBuildingBlock<FilterBar>(
                    'invalidBasePath',
                    {
                        viewOrFragmentPath: 'testViewPath',
                        aggregationPath: 'testAggregation',
                        buildingBlockData: {
                            id: 'testFilterBar',
                            generateId,
                            buildingBlockType: BuildingBlockType.FilterBar
                        }
                    },
                    fs
                )
        ).rejects.toThrow(/Invalid project folder/);

        // Test generator with an invalid view path
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
        await expect(
            async () =>
                await generateBuildingBlock<FilterBar>(
                    basePath,
                    {
                        viewOrFragmentPath: 'invalidXmlViewFilePath',
                        aggregationPath: 'testAggregation',
                        buildingBlockData: {
                            generateId,
                            id: 'testFilterBar',
                            buildingBlockType: BuildingBlockType.FilterBar
                        }
                    },
                    fs
                )
        ).rejects.toThrow(/Invalid view path/);
    });

    test('validate view path', async () => {
        const basePath = join(testAppPath, 'validate-manifest-dep');
        // Test generator without sap.fe.core or sap.fe.templates as dependency in manifest.json
        fs.write(join(basePath, manifestFilePath), JSON.stringify({ ...testManifestContent, 'sap.ui5': {} }));
        await expect(
            async () =>
                await generateBuildingBlock<FilterBar>(
                    basePath,
                    {
                        viewOrFragmentPath: 'testViewPath',
                        aggregationPath: 'testAggregation',
                        buildingBlockData: {
                            id: 'testFilterBar',
                            generateId,
                            buildingBlockType: BuildingBlockType.FilterBar
                        }
                    },
                    fs
                )
        ).rejects.toThrow(/Invalid view path testViewPath./);
    });

    const dependenciesInput = [
        {
            name: 'generate building block with `sap.fe.templates` dependency',
            dependencies: {
                libs: {
                    'sap.fe.templates': {}
                }
            }
        },
        {
            name: 'generate building block without dependencies',
            dependencies: undefined
        }
    ];
    test.each(dependenciesInput)('$name', async ({ dependencies }) => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
        const basePath = join(__dirname, 'sample/building-block/webapp-prompts');
        fs.write(
            join(basePath, manifestFilePath),
            JSON.stringify({
                ...testManifestContent,
                'sap.ui5': {
                    dependencies
                }
            })
        );
        await generateBuildingBlock<FilterBar>(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath: aggregationPath,
                buildingBlockData: {
                    id: 'testFilterBar',
                    generateId,
                    buildingBlockType: BuildingBlockType.FilterBar
                }
            },
            fs
        );
        expect(fs.dump(testAppPath)).toMatchSnapshot('generate-filter-bar-templates-library-only');
        await writeFilesForDebugging(fs);
    });

    test('validate aggregation path', async () => {
        const basePath = join(testAppPath, 'validate-aggregation-path');
        const aggregationPath = `/InvalidView/InvalidPage`;
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
        fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

        // Test generator with an invalid aggregation path
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
        await expect(
            async () =>
                await generateBuildingBlock<FilterBar>(
                    basePath,
                    {
                        viewOrFragmentPath: xmlViewFilePath,
                        aggregationPath: aggregationPath,
                        buildingBlockData: {
                            id: 'testFilterBar',
                            generateId,
                            buildingBlockType: BuildingBlockType.FilterBar
                        }
                    },
                    fs
                )
        ).rejects.toThrow(/Aggregation control not found/);
    });

    test('validate xml view file', async () => {
        const basePath = join(testAppPath, 'validate-aggregation-path');
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));

        // Test generator with a xml file that doesn't exist
        await expect(
            async () =>
                await generateBuildingBlock<FilterBar>(
                    basePath,
                    {
                        viewOrFragmentPath: 'invalidXmlViewFilePath',
                        aggregationPath: 'testAggregationPath',
                        buildingBlockData: {
                            id: 'testFilterBar',
                            generateId,
                            buildingBlockType: BuildingBlockType.FilterBar
                        }
                    },
                    fs
                )
        ).rejects.toThrow(/Invalid view path/);
    });

    test('validate xml view content', async () => {
        const basePath = join(testAppPath, 'validate-aggregation-path');
        const invalidXmlViewContent = (
            await fsPromises.readFile(
                join('test/unit/sample/building-block/webapp-with-invalid-xml-view/ext/main/Main.view.xml'),
                'utf-8'
            )
        ).toLocaleString();
        const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
        fs.write(join(basePath, xmlViewFilePath), invalidXmlViewContent);

        // Test generator with invalid xml file contents
        await expect(
            async () =>
                await generateBuildingBlock<FilterBar>(
                    basePath,
                    {
                        viewOrFragmentPath: xmlViewFilePath,
                        aggregationPath: aggregationPath,
                        buildingBlockData: {
                            id: 'testFilterBar',
                            generateId,
                            buildingBlockType: BuildingBlockType.FilterBar
                        }
                    },
                    fs
                )
        ).rejects.toThrow(/Unable to parse xml view file/);
    });

    test('fails to read view content', async () => {
        const basePath = join(testAppPath, 'validate-aggregation-path');
        // Test code snippet with unexisting xml file
        await expect(
            async () =>
                await getSerializedFileContent<FilterBar>(basePath, {
                    viewOrFragmentPath: 'invalidXmlViewFilePath',
                    aggregationPath: 'testAggregationPath',
                    buildingBlockData: {
                        id: 'testFilterBar',
                        generateId,
                        buildingBlockType: BuildingBlockType.FilterBar
                    }
                })
        ).rejects.toThrow(/Unable to read xml view file/);
    });

    const testInput = [
        {
            name: 'Empty config',
            config: {} as BuildingBlockConfig<FilterBar>
        },
        {
            name: 'Unknown buildingBlockType',
            config: { buildingBlockData: {} } as BuildingBlockConfig<FilterBar>
        }
    ];
    test.each(testInput)('Unsuficient data for snippet. $name', async ({ config }) => {
        const basePath = join(testAppPath, 'test');
        // Test code snippet with unexisting xml file
        const codeSnippet = await getSerializedFileContent<FilterBar>(basePath, config);
        expect(codeSnippet).toEqual({});
    });

    test('generate building block, no fs', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
        const basePath = join(__dirname, 'sample/building-block/webapp-prompts');
        const testFS = await generateBuildingBlock<FilterBar>(basePath, {
            viewOrFragmentPath: xmlViewFilePath,
            aggregationPath: aggregationPath,
            buildingBlockData: {
                id: 'testFilterBar',
                generateId,
                buildingBlockType: BuildingBlockType.FilterBar
            }
        });
        expect(testFS.read(join(basePath, xmlViewFilePath))).toMatchSnapshot();
    });

    test('FilterBar properties', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
        const basePath = join(__dirname, 'sample/building-block/filterbar-properties');
        const testXmlViewFilePath = join(basePath, xmlViewFilePath);
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
        fs.write(testXmlViewFilePath, testXmlViewContent);

        await generateBuildingBlock<FilterBar>(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath: aggregationPath,
                buildingBlockData: {
                    id: 'testFilterBar',
                    generateId,
                    buildingBlockType: BuildingBlockType.FilterBar,
                    filterChanged: 'onFilterChanged',
                    search: 'onSearch',
                    liveMode: true,
                    showClearButton: false,
                    showMessages: true
                }
            },
            fs
        );
        expect(fs.read(testXmlViewFilePath)).toMatchSnapshot('filterbar-properties');
        await writeFilesForDebugging(fs);
    });

    describe('Generate with just ID and xml view without macros namespace', () => {
        const testInput = [
            {
                buildingBlockData: {
                    id: 'testFilterBar',
                    buildingBlockType: BuildingBlockType.FilterBar
                } as FilterBar
            },
            {
                buildingBlockData: {
                    id: 'testChart',
                    buildingBlockType: BuildingBlockType.Chart
                } as Chart
            },
            {
                buildingBlockData: {
                    id: 'testField',
                    buildingBlockType: BuildingBlockType.Field
                } as Field
            },
            {
                buildingBlockData: {
                    id: 'testTable',
                    buildingBlockType: BuildingBlockType.Table
                } as Table
            },
            {
                buildingBlockData: {
                    id: 'testTreeTable',
                    buildingBlockType: BuildingBlockType.TreeTable
                } as TreeTable
            }
        ];

        test.each(testInput)('generate $buildingBlockData.buildingBlockType building block', async (testData) => {
            const basePath = join(
                testAppPath,
                `generate-${testData.buildingBlockData.buildingBlockType}-with-id-no-macros-ns`
            );
            const xmlViewContentWithoutMacrosNs = (
                await fsPromises.readFile(
                    join('test/unit/sample/building-block/webapp-without-macros-ns-xml-view/ext/main/Main.view.xml'),
                    'utf-8'
                )
            ).toLocaleString();
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            // Tree Table requires SAPUI5 1.145.0 or higher
            const manifest =
                testData.buildingBlockData.buildingBlockType === BuildingBlockType.TreeTable
                    ? testManifestV145
                    : testManifestContent;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(manifest));
            fs.write(join(basePath, xmlViewFilePath), xmlViewContentWithoutMacrosNs);

            // Test generator with valid manifest.json, view.xml files and build block data with just id
            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: testData.buildingBlockData
                },
                fs
            );
            expect(fs.dump(testAppPath)).toMatchSnapshot(
                `generate-${testData.buildingBlockData.buildingBlockType}-with-id-no-macros-ns`
            );
            await writeFilesForDebugging(fs);
        });
    });

    describe('Generate tree table building block', () => {
        test('generates <macros:TreeTable> with metaPath, hierarchyQualifier, filterBar and header', async () => {
            const basePath = join(testAppPath, 'generate-tree-table');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<TreeTable>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: {
                        id: 'treeTable',
                        buildingBlockType: BuildingBlockType.TreeTable,
                        hierarchyQualifier: 'ProductsHierarchy',
                        filterBar: 'FilterBar',
                        header: 'Products',
                        metaPath: {
                            entitySet: 'Products',
                            qualifier: '@com.sap.vocabularies.UI.v1.LineItem',
                            bindingContextType: bindingContextAbsolute
                        }
                    }
                },
                fs
            );

            const content = fs.read(join(basePath, xmlViewFilePath));
            expect(content).toContain('<macros:TreeTable');
            expect(content).toContain('id="treeTable"');
            expect(content).toContain('metaPath="/Products/@com.sap.vocabularies.UI.v1.LineItem"');
            expect(content).toContain('hierarchyQualifier="ProductsHierarchy"');
            expect(content).toContain('filterBar="FilterBar"');
            expect(content).toContain('header="Products"');
            // tree table has no own contextPath when an absolute metaPath is used
            expect(content).not.toContain('contextPath=');
        });

        test('throws when the minimum UI5 version is lower than 1.145.0', async () => {
            const basePath = join(testAppPath, 'generate-tree-table-low-ui5');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            // sample manifest has minUI5Version 1.127.0
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);
            const t = translate(i18nNamespaces.buildingBlock, 'treeTableBuildingBlock.');

            await expect(
                generateBuildingBlock<TreeTable>(
                    basePath,
                    {
                        viewOrFragmentPath: xmlViewFilePath,
                        aggregationPath,
                        buildingBlockData: {
                            id: 'treeTable',
                            buildingBlockType: BuildingBlockType.TreeTable,
                            hierarchyQualifier: 'ProductsHierarchy'
                        }
                    },
                    fs
                )
            ).rejects.toThrow(
                t('minUi5VersionRequirement', {
                    minUI5Version: testManifestContent['sap.ui5'].dependencies.minUI5Version,
                    minUi5VersionForTreeTable: MIN_UI5_VERSION_TREE_TABLE
                }) as string
            );
            expect(fs.read(join(basePath, xmlViewFilePath))).not.toContain('TreeTable');
        });
    });

    describe('Generate with just ID', () => {
        const testInput = [
            {
                buildingBlockData: {
                    id: 'testFilterBar',
                    buildingBlockType: BuildingBlockType.FilterBar,
                    generateId
                } as FilterBar
            },
            {
                buildingBlockData: {
                    id: 'testChart',
                    buildingBlockType: BuildingBlockType.Chart,
                    generateId
                } as Chart
            },
            {
                buildingBlockData: {
                    id: 'testField',
                    buildingBlockType: BuildingBlockType.Field,
                    generateId
                } as Field
            },
            {
                buildingBlockData: {
                    id: 'testTable',
                    buildingBlockType: BuildingBlockType.Table,
                    generateId
                } as Field
            }
        ];

        test.each(testInput)('generate $buildingBlockData.buildingBlockType building block', async (testData) => {
            const basePath = join(testAppPath, `generate-${testData.buildingBlockData.buildingBlockType}-with-id`);
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            // Test generator with valid manifest.json, view.xml files and build block data with just id
            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: testData.buildingBlockData
                },
                fs
            );
            expect(fs.dump(testAppPath)).toMatchSnapshot(
                `generate-${testData.buildingBlockData.buildingBlockType}-with-id`
            );
            await writeFilesForDebugging(fs);
        });
    });

    describe('Generate with optional parameters', () => {
        const filterbarBuiildingBlock: FilterBar = {
            id: 'testFilterBar',
            buildingBlockType: BuildingBlockType.FilterBar,
            contextPath: 'testContextPath',
            metaPath: 'testMetaPath',
            generateId,
            filterChanged: 'testOnFilterChanged',
            search: 'testOnSearch'
        };
        const chartBuiildingBlock: Chart = {
            id: 'testChart',
            buildingBlockType: BuildingBlockType.Chart,
            contextPath: 'testContextPath',
            metaPath: 'testMetaPath',
            filterBar: 'testFilterBar',
            generateId,
            personalization: 'testPersonalization',
            selectionMode: 'MULTIPLE',
            selectionChange: 'testOnSelectionChange'
        };
        const fieldBuiildingBlock: Field = {
            id: 'testField',
            buildingBlockType: BuildingBlockType.Field,
            contextPath: 'testContextPath',
            metaPath: 'testMetaPath',
            generateId,
            formatOptions: JSON.stringify({ displayMode: 'Value' }).replace(/\"/g, `'`),
            readOnly: true,
            semanticObject: 'testSemanticObject'
        } as Field;
        const tableBuildingBlock: Table = {
            id: 'testTable',
            buildingBlockType: BuildingBlockType.Table,
            contextPath: 'testContextPath',
            metaPath: 'testMetaPath',
            busy: true,
            generateId,
            enableAutoColumnWidth: true,
            enableExport: true,
            enableFullScreen: true,
            enablePaste: true,
            filterBar: 'testFilterBar',
            header: 'Test Header',
            headerVisible: true,
            isSearchable: true,
            personalization: 'Column',
            readOnly: true,
            type: 'ResponsiveTable',
            variantManagement: 'None'
        };
        const testInput = [
            {
                buildingBlockData: filterbarBuiildingBlock
            },
            {
                buildingBlockData: chartBuiildingBlock
            },
            {
                buildingBlockData: fieldBuiildingBlock
            },
            {
                buildingBlockData: tableBuildingBlock
            }
        ];

        test.each(testInput)('generate $buildingBlockData.buildingBlockType building block', async (testData) => {
            const basePath = join(
                testAppPath,
                `generate-${testData.buildingBlockData.buildingBlockType}-with-optional-params`
            );
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            // Test generator with valid manifest.json, view.xml files and building block data with optional parameters
            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: testData.buildingBlockData
                },
                fs
            );
            expect(fs.dump(testAppPath)).toMatchSnapshot(
                `generate-${testData.buildingBlockData.buildingBlockType}-with-optional-params`
            );
            await writeFilesForDebugging(fs);
        });

        const metaPathInput = [
            {
                name: 'generate filter-bar building block with metaPath as object',
                buildingBlockData: { ...filterbarBuiildingBlock, contextPath: undefined },
                metaPath: {
                    entitySet: 'testEntitySet',
                    qualifier: 'testQualifier',
                    bindingContextType: 'relative' as BindingContextType
                }
            },
            {
                name: 'generate chart building block with metaPath as object',
                buildingBlockData: { ...chartBuiildingBlock, contextPath: undefined },
                metaPath: {
                    entitySet: 'testEntitySet',
                    qualifier: 'testQualifier',
                    bindingContextType: 'relative' as BindingContextType
                }
            },
            {
                name: 'generate field building block with metaPath as object',
                buildingBlockData: { ...fieldBuiildingBlock, contextPath: undefined },
                metaPath: {
                    entitySet: 'testEntitySet',
                    qualifier: 'testQualifier',
                    bindingContextType: 'relative' as BindingContextType
                }
            },
            {
                name: 'generate table building block with metaPath as object',
                buildingBlockData: { ...tableBuildingBlock, contextPath: undefined },
                metaPath: {
                    entitySet: 'testEntitySet',
                    qualifier: 'testQualifier',
                    bindingContextType: 'relative' as BindingContextType
                }
            },
            {
                name: 'generate filter-bar building block with metaPath as object. Relative',
                buildingBlockData: { ...filterbarBuiildingBlock, contextPath: undefined },
                metaPath: {
                    entitySet: 'testEntitySet',
                    qualifier: 'testQualifier',
                    bindingContextType: 'relative' as BindingContextType,
                    alwaysAbsolutePath: false
                }
            },
            {
                name: 'generate chart building block with metaPath as object. Relative',
                buildingBlockData: { ...chartBuiildingBlock, contextPath: undefined },
                metaPath: {
                    entitySet: 'testEntitySet',
                    qualifier: 'testQualifier',
                    bindingContextType: 'relative' as BindingContextType,
                    alwaysAbsolutePath: false
                }
            }
        ];
        test.each(metaPathInput)('$name', async (testData) => {
            const basePath = join(
                testAppPath,
                `generate-${testData.buildingBlockData.buildingBlockType}-with-optional-params`
            );
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: {
                        ...testData.buildingBlockData,
                        metaPath: testData.metaPath
                    }
                },
                fs
            );
            expect(fs.dump(testAppPath)).toMatchSnapshot(
                `generate-${testData.buildingBlockData.buildingBlockType}-with-optional-params`
            );
            await writeFilesForDebugging(fs);
        });

        test.each(testInput)(
            'getSerializedFileContent for $buildingBlockData.buildingBlockType building block',
            async (testData) => {
                const basePath = join(
                    testAppPath,
                    `generate-${testData.buildingBlockData.buildingBlockType}-with-optional-params`
                );
                const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
                fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

                const codeSnippet = await getSerializedFileContent(
                    basePath,
                    {
                        viewOrFragmentPath: xmlViewFilePath,
                        aggregationPath,
                        buildingBlockData: testData.buildingBlockData
                    },
                    fs
                );

                expect(codeSnippet.viewOrFragmentPath.content).toMatchSnapshot();
                expect(codeSnippet.viewOrFragmentPath.filePathProps?.fileName).toBe('Main.view.xml');
                // Check inline snapshot as content is static
                expect(codeSnippet.manifest.content).toMatchSnapshot();
                expect(codeSnippet.manifest.filePathProps?.fileName).toBe('manifest.json');
            }
        );

        test.each(testInput)(
            'getSerializedFileContent for $buildingBlockData.buildingBlockType building block',
            async (testData) => {
                const basePath = join(
                    testAppPath,
                    `generate-${testData.buildingBlockData.buildingBlockType}-with-optional-params`
                );
                const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
                fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);
                fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
                const codeSnippet = await getSerializedFileContent(
                    basePath,
                    {
                        viewOrFragmentPath: '',
                        aggregationPath,
                        buildingBlockData: {
                            buildingBlockType: testData.buildingBlockData.buildingBlockType,
                            generateId,
                            id: testData.buildingBlockData.id
                        }
                    },
                    fs
                );

                expect(codeSnippet.viewOrFragmentPath.content).toMatchSnapshot();
                expect(codeSnippet.viewOrFragmentPath.filePathProps?.fileName).toBeUndefined();
            }
        );

        test('getSerializedFileContent - "allowAutoAddDependencyLib=false"', async () => {
            const basePath = join(testAppPath, `get-snippet-without-manifest-snippet`);
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            const codeSnippet = await getSerializedFileContent(
                basePath,
                {
                    viewOrFragmentPath: '',
                    aggregationPath,
                    buildingBlockData: {
                        buildingBlockType: BuildingBlockType.Table,
                        generateId,
                        id: 'Test'
                    },
                    allowAutoAddDependencyLib: false
                },
                fs
            );

            expect(codeSnippet.viewOrFragmentPath.content).toBeDefined();
            expect(codeSnippet.manifest).toBeUndefined();
        });

        // While runtime does not support approach without contextPath - special test for Chart
        const chartInput = [
            {
                name: 'Simple absolute path',
                metaPath: {
                    entitySet: 'testEntitySet',
                    qualifier: 'testQualifier',
                    bindingContextType: 'absolute'
                }
            },
            {
                name: 'Complex absolute path',
                metaPath: {
                    entitySet: 'SessionMetrics',
                    qualifier: '@com.sap.vocabularies.UI.v1.Chart#chartMacro5',
                    bindingContextType: 'absolute'
                }
            },
            {
                name: 'Absolute path without qualifier',
                metaPath: {
                    entitySet: 'testEntitySet',
                    bindingContextType: 'absolute'
                }
            },
            {
                name: 'Absolute path without entity',
                metaPath: {
                    qualifier: 'testQualifier',
                    bindingContextType: 'absolute'
                }
            },
            {
                name: 'Simple relative path',
                metaPath: {
                    entitySet: 'testEntitySet',
                    qualifier: 'testQualifier',
                    bindingContextType: 'relative'
                }
            },
            {
                name: 'Complex relative path',
                metaPath: {
                    entitySet: 'Sessions',
                    qualifier: 'Speed/@com.sap.vocabularies.UI.v1.Chart#chartMacro4',
                    bindingContextType: 'relative'
                }
            },
            {
                name: 'Relative path without qualifier',
                metaPath: {
                    entitySet: 'testEntitySet',
                    bindingContextType: 'absolute'
                }
            },
            {
                name: 'Relative path without entity',
                metaPath: {
                    qualifier: 'testQualifier',
                    bindingContextType: 'absolute'
                }
            }
        ];
        test.each(chartInput)('Generate Chart from object metaPath. $name', async ({ metaPath }) => {
            const basePath = join(testAppPath, `generate-${BuildingBlockType.Chart}-with-optional-params`);
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            const codeSnippet = await getSerializedFileContent(
                basePath,
                {
                    viewOrFragmentPath: '',
                    aggregationPath,
                    buildingBlockData: {
                        buildingBlockType: BuildingBlockType.Chart,
                        metaPath
                    } as Chart
                },
                fs
            );

            expect(codeSnippet.viewOrFragmentPath.content).toMatchSnapshot();
            expect(codeSnippet.viewOrFragmentPath.filePathProps?.fileName).toBeUndefined();
        });
    });

    describe('Form building block', () => {
        test('generate Form building block with just ID', async () => {
            const basePath = join(testAppPath, 'generate-form-with-id');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            const buildingBlockData: Form = {
                id: 'testForm',
                generateId,
                buildingBlockType: BuildingBlockType.Form
            };

            await generateBuildingBlock<Form>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-form-with-id');
            await writeFilesForDebugging(fs);
        });

        test('generate Form building block with title property', async () => {
            const basePath = join(testAppPath, 'generate-form-with-title');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            const buildingBlockData: Form = {
                id: 'testForm',
                buildingBlockType: BuildingBlockType.Form,
                generateId,
                title: 'Test Form Title'
            };

            await generateBuildingBlock<Form>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-form-with-title');
            await writeFilesForDebugging(fs);
        });

        test('generate Form building block with contextPath and metaPath', async () => {
            const basePath = join(testAppPath, 'generate-form-with-context-meta-path');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            const buildingBlockData: Form = {
                id: 'testForm',
                buildingBlockType: BuildingBlockType.Form,
                generateId,
                contextPath: '/TestEntity',
                metaPath: '@com.sap.vocabularies.UI.v1.FieldGroup#GeneralInformation',
                title: 'General Information'
            };

            await generateBuildingBlock<Form>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-form-with-context-meta-path');
            await writeFilesForDebugging(fs);
        });

        test('generate Form building block with metaPath as object', async () => {
            const basePath = join(testAppPath, 'generate-form-with-metapath-object');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            const buildingBlockData: Form = {
                id: 'testForm',
                buildingBlockType: BuildingBlockType.Form,
                generateId,
                title: 'Form with MetaPath Object',
                metaPath: {
                    entitySet: 'TestEntitySet',
                    qualifier: '@com.sap.vocabularies.UI.v1.FieldGroup#Details',
                    bindingContextType: 'absolute' as BindingContextType
                }
            };

            await generateBuildingBlock<Form>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-form-with-metapath-object');
            await writeFilesForDebugging(fs);
        });

        test('generate Form building block with ReferenceFacet annotation', async () => {
            const basePath = join(testAppPath, 'generate-form-with-reference-facet');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            const buildingBlockData: Form = {
                id: 'testForm',
                buildingBlockType: BuildingBlockType.Form,
                generateId,
                contextPath: '/TestEntity',
                metaPath: '@com.sap.vocabularies.UI.v1.ReferenceFacet#FormDetails',
                title: 'Form Details'
            };

            await generateBuildingBlock<Form>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-form-with-reference-facet');
            await writeFilesForDebugging(fs);
        });

        test('generate Form building block in xml fragment', async () => {
            const basePath = join(testAppPath, 'generate-form-in-fragment');
            const aggregationPath = `/core:FragmentDefinition/*[local-name()='VBox']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlFragmentFilePath), testXmlFragmentContent);

            const buildingBlockData: Form = {
                id: 'testFormInFragment',
                buildingBlockType: BuildingBlockType.Form,
                generateId,
                contextPath: '/TestEntity',
                metaPath: '@com.sap.vocabularies.UI.v1.FieldGroup#Info',
                title: 'Fragment Form'
            };

            await generateBuildingBlock<Form>(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath,
                    buildingBlockData
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-form-in-fragment');
            await writeFilesForDebugging(fs);
        });

        test('getSerializedFileContent for Form building block', async () => {
            const basePath = join(testAppPath, 'get-form-snippet');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));

            const buildingBlockData: Form = {
                id: 'testForm',
                buildingBlockType: BuildingBlockType.Form,
                generateId,
                contextPath: '/TestEntity',
                metaPath: '@com.sap.vocabularies.UI.v1.FieldGroup#GeneralInformation',
                title: 'Test Form'
            };

            const codeSnippet = await getSerializedFileContent<Form>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData
                },
                fs
            );

            expect(codeSnippet.viewOrFragmentPath.content).toBeDefined();
            expect(codeSnippet.viewOrFragmentPath.content).toMatchSnapshot();
            expect(codeSnippet.manifest).toBeDefined();
        });

        test('generate Form building block without macros namespace', async () => {
            const basePath = join(testAppPath, 'generate-form-without-macros-ns');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const xmlViewContentWithoutMacrosNs = (
                await fsPromises.readFile(
                    join('test/unit/sample/building-block/webapp-without-macros-ns-xml-view/ext/main/Main.view.xml'),
                    'utf-8'
                )
            ).toLocaleString();
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), xmlViewContentWithoutMacrosNs);

            const buildingBlockData: Form = {
                id: 'testForm',
                buildingBlockType: BuildingBlockType.Form,
                generateId,
                title: 'Test Form'
            };

            await generateBuildingBlock<Form>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-form-without-macros-ns');
            await writeFilesForDebugging(fs);
        });
    });

    test('Do not update "manifest.json" with missing dependency when "allowAutoAddDependencyLib=false"', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
        const basePath = join(__dirname, 'sample/building-block/webapp-prompts');
        fs.write(
            join(basePath, manifestFilePath),
            JSON.stringify({
                ...testManifestContent,
                'sap.ui5': {
                    dependencies: {
                        libs: {
                            'sap.fe.templates': {}
                        }
                    }
                }
            })
        );
        await generateBuildingBlock<FilterBar>(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath: aggregationPath,
                allowAutoAddDependencyLib: false,
                buildingBlockData: {
                    id: 'testFilterBar',
                    generateId,
                    buildingBlockType: BuildingBlockType.FilterBar
                }
            },
            fs
        );
        expect(fs.readJSON(join(basePath, manifestFilePath))).toMatchSnapshot();
    });

    test('generate Page building block with replace target locator set', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']`;
        const basePath = join(testAppPath, 'generate-page-block');
        const pageBlockData = {
            id: 'testPage',
            buildingBlockType: BuildingBlockType.Page,
            title: 'Test Page Title',
            description: 'Test Page Description',
            generateId
        };
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
        fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

        await generateBuildingBlock(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath,
                buildingBlockData: pageBlockData,
                replace: true
            },
            fs
        );
        expect(fs.read(join(basePath, xmlViewFilePath))).toMatchSnapshot('generate-page-block');
        await writeFilesForDebugging(fs);
    });

    test('generate Page building block with full template inserts all 7 aggregations', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']`;
        const basePath = join(testAppPath, 'generate-page-block-full');
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
        fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

        await generateBuildingBlock(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath,
                buildingBlockData: {
                    id: 'testPage',
                    buildingBlockType: BuildingBlockType.Page,
                    title: 'Test Page',
                    templateType: 'full',
                    generateId,
                    aggregations: {
                        breadcrumbs:
                            '<m:Breadcrumbs>\n    <m:Link text="Home" press=".onBreadcrumbsPressHome" />\n    <m:Link text="Page 1" press=".onBreadcrumbsPressPage1" />\n    <m:Link text="Page 2" press=".onBreadcrumbsPressPage2" />\n</m:Breadcrumbs>',
                        navigationActions:
                            '<m:Button icon="sap-icon://full-screen" press=".onNavigationActionsFullScreen" type="Transparent" />',
                        actions:
                            '<m:Button text="Action 1" press=".onActionsClickAction1" type="Ghost" />\n    <m:Button text="Action 2" press=".onActionsClickAction2" type="Ghost" />'
                    }
                },
                replace: true
            },
            fs
        );

        expect(fs.read(join(basePath, xmlViewFilePath))).toMatchSnapshot('generate-page-block-full');
    });

    test('generate Page building block with full template uses default content with IDs', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']`;
        const basePath = join(testAppPath, 'generate-page-block-full-defaults');
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
        fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

        await generateBuildingBlock(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath,
                buildingBlockData: {
                    id: 'testPage',
                    buildingBlockType: BuildingBlockType.Page,
                    title: 'Test Page',
                    templateType: 'full',
                    generateId
                },
                replace: true
            },
            fs
        );

        expect(fs.read(join(basePath, xmlViewFilePath))).toMatchSnapshot('generate-page-block-full-defaults');
    });

    test('generate Page building block with full template generates default content with IDs for all aggregations', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']`;
        const basePath = join(testAppPath, 'generate-page-block-full-override');
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
        fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

        await generateBuildingBlock(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath,
                buildingBlockData: {
                    id: 'testPage',
                    buildingBlockType: BuildingBlockType.Page,
                    title: 'Test Page',
                    templateType: 'full',
                    generateId
                },
                replace: true
            },
            fs
        );

        const viewContent = fs.read(join(basePath, xmlViewFilePath));
        expect(viewContent).toContain('onBreadcrumbsPressHome');
        expect(viewContent).toContain('onActionsClickAction1');
    });

    test('generate Page building block with basic template generates a minimal Page element and no controller', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']`;
        const basePath = join(testAppPath, 'generate-page-block-blank');
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
        fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

        await generateBuildingBlock(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath,
                buildingBlockData: {
                    id: 'testPage',
                    buildingBlockType: BuildingBlockType.Page,
                    templateType: 'basic',
                    generateId
                },
                replace: true
            },
            fs
        );

        const viewContent = fs.read(join(basePath, xmlViewFilePath));
        expect(viewContent).not.toContain('showFooter');
        expect(viewContent).not.toContain('macros:breadcrumbs');
        expect(viewContent).not.toContain('macros:footer');
        expect(viewContent).not.toContain('macros:items');
        expect(viewContent).not.toContain('IconTabBar');
        expect(viewContent).not.toContain('IconTabFilter');
        expect(fs.exists(join(basePath, 'webapp/ext/main/Main.controller.js'))).toBe(false);
        expect(fs.exists(join(basePath, 'webapp/ext/main/Main.controller.ts'))).toBe(false);
        expect(viewContent).toMatchSnapshot('generate-page-block-basic');
    });

    test('generate Page building block with full template throws if UI5 version is below 1.145.0', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']`;
        const basePath = join(testAppPath, 'generate-page-block-full-version-gate');
        const manifestWithLowerUi5Version = {
            ...testManifestContent,
            'sap.ui5': {
                ...testManifestContent['sap.ui5'],
                dependencies: {
                    ...testManifestContent['sap.ui5']?.dependencies,
                    minUI5Version: '1.144.0'
                }
            }
        };
        fs.write(join(basePath, manifestFilePath), JSON.stringify(manifestWithLowerUi5Version));
        fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);
        const t = translate(i18nNamespaces.buildingBlock, 'pageBuildingBlock.');

        await expect(
            generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: {
                        id: 'testPage',
                        buildingBlockType: BuildingBlockType.Page,
                        templateType: 'full',
                        generateId
                    },
                    replace: true
                },
                fs
            )
        ).rejects.toThrow(String(t('fullTemplateMinUi5VersionRequirement', { minUI5Version: '1.144.0' })));
    });

    test('generate Page building block with full template succeeds if UI5 version is missing (treated as latest)', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']`;
        const basePath = join(testAppPath, 'generate-page-block-full-no-version');
        const manifestWithNoUi5Version = {
            ...testManifestContent,
            'sap.ui5': { dependencies: { libs: { 'sap.fe.core': {} } } }
        };
        fs.write(join(basePath, manifestFilePath), JSON.stringify(manifestWithNoUi5Version));
        fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

        await expect(
            generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: {
                        id: 'testPage',
                        buildingBlockType: BuildingBlockType.Page,
                        templateType: 'full',
                        generateId
                    },
                    replace: true
                },
                fs
            )
        ).resolves.not.toThrow();
    });

    // Covers the snippet/preview path (getSerializedFileContent), which is separate from
    // generateBuildingBlock and was the only full-Page code path left uncovered.
    test('getSerializedFileContent for full Page building block includes sticky subheader IconTabBar', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']`;
        const basePath = join(testAppPath, 'serialize-page-block-full');
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
        fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

        const codeSnippet = await getSerializedFileContent(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath,
                buildingBlockData: {
                    id: 'testPage',
                    buildingBlockType: BuildingBlockType.Page,
                    title: 'Test Page',
                    templateType: 'full',
                    generateId
                }
            },
            fs
        );

        const content = codeSnippet.viewOrFragmentPath.content;
        expect(content).toContain('stickySubheaderProvider="stickySubheaderBar"');
        expect(content).toContain('<IconTabBar id="stickySubheaderBar"');
        expect(codeSnippet.viewOrFragmentPath.filePathProps?.fileName).toBe('Main.view.xml');
    });

    test('full Page building block shares one collision-safe id between provider and IconTabBar', async () => {
        const aggregationPath = `/mvc:View/*[local-name()='Page']`;
        const basePath = join(testAppPath, 'generate-page-block-full-collision');
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
        fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);
        // Simulate a view that already contains a 'stickySubheaderBar' id so the generator suffixes it
        const collisionGenerateId: IdGeneratorFunction = jest.fn((baseId: string) =>
            baseId === 'stickySubheaderBar' ? 'stickySubheaderBar1' : baseId
        );

        await generateBuildingBlock(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath,
                buildingBlockData: {
                    id: 'testPage',
                    buildingBlockType: BuildingBlockType.Page,
                    title: 'Test Page',
                    templateType: 'full',
                    generateId: collisionGenerateId
                },
                replace: true
            },
            fs
        );

        const view = fs.read(join(basePath, xmlViewFilePath));
        expect(view).toContain('stickySubheaderProvider="stickySubheaderBar1"');
        expect(view).toContain('<IconTabBar id="stickySubheaderBar1"');
        expect(view).not.toContain('"stickySubheaderBar"');
    });

    test('generateBuildingBlock creates missing macros:items aggregation before inserting content', async () => {
        // View has <macros:Page> but no <macros:items> — ensureMissingAggregation must create it
        const viewWithPageNoItems = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:html="http://www.w3.org/1999/xhtml" controllerName="com.test.myApp.ext.main.Main"
    xmlns:macros="sap.fe.macros">
    <Page title="Main">
        <content>
            <macros:Page id="Page" title="cp" description="cp">
            </macros:Page>
        </content>
    </Page>
</mvc:View>`;
        const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Page/macros:items`;
        const basePath = join(testAppPath, 'generate-bb-creates-missing-items');
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
        fs.write(join(basePath, xmlViewFilePath), viewWithPageNoItems);

        await generateBuildingBlock<FilterBar>(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath,
                buildingBlockData: {
                    id: 'FilterBar1',
                    generateId,
                    buildingBlockType: BuildingBlockType.FilterBar
                }
            },
            fs
        );

        const viewContent = fs.read(join(basePath, xmlViewFilePath));
        expect(viewContent).toMatchSnapshot('generate-bb-creates-missing-items');
    });

    test('throws error if aggregationPath not found', async () => {
        const aggregationPath = `/mvc:Test`;
        const basePath = join(testAppPath, 'generate-page-block-error');
        const pageBlockData = {
            id: 'testPage',
            buildingBlockType: BuildingBlockType.Page,
            title: 'Test Page Title',
            description: 'Test Page Description',
            generateId
        };
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
        fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

        await expect(
            async () =>
                await generateBuildingBlock(
                    basePath,
                    {
                        viewOrFragmentPath: xmlViewFilePath,
                        aggregationPath,
                        buildingBlockData: pageBlockData,
                        replace: true
                    },
                    fs
                )
        ).rejects.toThrow(`Aggregation control not found /mvc:Test.`);
    });

    describe('CustomColumn building block', () => {
        const testXmlViewContentWithoutMacrosColumns = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:html="http://www.w3.org/1999/xhtml" controllerName="com.test.myApp.ext.main.Main"
    xmlns:macros="sap.fe.macros">
    <Page title="Main">
        <content>
            <macros:Table>
            </macros:Table>
        </content>
    </Page>
</mvc:View>`;

        test('CustomColumn detects macros:columns elements correctly', async () => {
            // Create mock XMLDocument with macros:columns
            const xmlViewWithColumns = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:html="http://www.w3.org/1999/xhtml" controllerName="com.test.myApp.ext.main.Main"
    xmlns:macros="sap.fe.macros">
    <Page title="Main">
        <content>
            <macros:Table>
                <macros:columns>
                    <macros:Column />
                </macros:columns>
            </macros:Table>
        </content>
    </Page>
</mvc:View>`;

            const basePath = join(testAppPath, 'test-custom-column-detection');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Table`;
            const customColumnData: CustomColumn = {
                id: 'testCustomColumn2',
                buildingBlockType: BuildingBlockType.CustomColumn,
                generateId,
                title: 'CustomColumnTitle2',
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Text text="Sample Text"/></core:FragmentDefinition>',
                    name: 'CustomColumnTitle2'
                },
                position: {
                    placement: Placement.After
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), xmlViewWithColumns);

            // Since the test above may fail due to aggregation path issues, let's test the detection separately
            // by mocking or using the internal functions directly
            const { DOMParser } = await import('@xmldom/xmldom');
            const xmlDocument = new DOMParser().parseFromString(xmlViewWithColumns, 'text/xml');

            // Test the getElementsByTagName functionality directly - this is what the code checks
            const hasTableColumn = xmlDocument.getElementsByTagName('macros:columns').length > 0;
            expect(hasTableColumn).toBe(true);

            await generateBuildingBlock<CustomColumn>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customColumnData
                },
                fs
            );

            // Check that fragment file was created
            const expectedFragmentPath = join(basePath, 'webapp/ext/fragment/CustomColumnTitle2.fragment.xml');
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            expect(fs.read(join(basePath, xmlViewFilePath))).toMatchSnapshot(
                'generate-custom-column-without-macros-columns'
            );

            // Test that content property gets set
            await writeFilesForDebugging(fs);
        });

        test('generate CustomColumn without macros:columns - should not update aggregation path', async () => {
            const basePath = join(testAppPath, 'generate-custom-column-without-macros-columns');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Table`;
            const customColumnData: CustomColumn = {
                id: 'testCustomColumn2',
                buildingBlockType: BuildingBlockType.CustomColumn,
                title: 'CustomColumnTitle2',
                generateId,
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Text text="Sample Text"/></core:FragmentDefinition>',
                    name: 'CustomColumnTitle2'
                },
                position: {
                    placement: Placement.After
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithoutMacrosColumns);

            await generateBuildingBlock<CustomColumn>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customColumnData
                },
                fs
            );

            // Check that fragment file was created
            const expectedFragmentPath = join(basePath, 'webapp/ext/fragment/CustomColumnTitle2.fragment.xml');
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-custom-column-without-macros-columns');
            await writeFilesForDebugging(fs);
        });

        test('generate CustomColumn with existing fragment file - should not overwrite', async () => {
            const basePath = join(testAppPath, 'generate-custom-column-existing-fragment');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customColumnData: CustomColumn = {
                id: 'testCustomColumn3',
                buildingBlockType: BuildingBlockType.CustomColumn,
                title: 'ExistingFragment',
                generateId,
                position: {
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Text text="Sample Text"/></core:FragmentDefinition>',
                    name: 'CustomColumnTitle'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            // Pre-create the fragment file with custom content
            const existingFragmentPath = join(basePath, 'webapp/ext/fragments/ExistingFragment.fragment.xml');
            const existingContent =
                '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Text text="Existing Content" /></core:FragmentDefinition>';
            fs.write(existingFragmentPath, existingContent);

            await generateBuildingBlock<CustomColumn>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customColumnData
                },
                fs
            );

            // Check that existing fragment file was not overwritten
            const fragmentContent = fs.read(existingFragmentPath);
            expect(fragmentContent).toBe(existingContent);
            expect(fragmentContent).toContain('Existing Content');
            // check original xml view
            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toContain('my.test.App.ext.fragment.CustomColumnTitle');

            await writeFilesForDebugging(fs);
        });

        test('generate CustomColumn with folder option', async () => {
            const basePath = join(testAppPath, 'generate-custom-column-with-folder');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customColumnData: CustomColumn = {
                id: 'testCustomColumnWithFolder',
                buildingBlockType: BuildingBlockType.CustomColumn,
                generateId,
                title: 'CustomColumnWithFolder',
                position: {
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/customfolder',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Text text="Sample Text"/></core:FragmentDefinition>',
                    name: 'CustomColumnWithFolder'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<CustomColumn>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customColumnData
                },
                fs
            );

            // Check that fragment file was created in correct folder
            const expectedFragmentPath = join(basePath, 'webapp/ext/customfolder/CustomColumnWithFolder.fragment.xml');
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            const fragmentContent = fs.read(expectedFragmentPath);
            expect(fragmentContent).toContain('Sample Text');

            // check original xml view
            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toContain('my.test.App.ext.customfolder.CustomColumnWithFolder');

            await writeFilesForDebugging(fs);
        });

        test('generate CustomColumn without folder - defaults to ext/name path dirname', async () => {
            const basePath = join(testAppPath, 'generate-custom-column-no-folder');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customColumnData: CustomColumn = {
                id: 'testCustomColumnNoFolder',
                buildingBlockType: BuildingBlockType.CustomColumn,
                title: 'CustomColumnNoFolder',
                generateId,
                position: {
                    placement: Placement.After
                },
                embededFragment: {
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Text text="Sample Text"/></core:FragmentDefinition>',
                    name: 'CustomColumnNoFolder'
                }
                // Note: no folder property
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<CustomColumn>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customColumnData
                },
                fs
            );

            // Check that fragment file was created in webapp folder (manifest dirname)
            const expectedFragmentPath = join(
                basePath,
                'webapp/ext/customColumnNoFolder/CustomColumnNoFolder.fragment.xml'
            );
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            const fragmentContent = fs.read(expectedFragmentPath);
            expect(fragmentContent).toContain('Sample Text');
            // check original xml view
            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toContain('my.test.App.ext.customColumnNoFolder.CustomColumnNoFolder');

            await writeFilesForDebugging(fs);
        });

        test('CustomColumn should set content from getDefaultFragmentContent', async () => {
            const basePath = join(testAppPath, 'test-custom-column-content');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customColumnData: CustomColumn = {
                id: 'testCustomColumnContent',
                buildingBlockType: BuildingBlockType.CustomColumn,
                generateId,
                title: 'CustomColumnContent',
                position: {
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Text text="Sample Text"/></core:FragmentDefinition>',
                    name: 'CustomColumnContent'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<CustomColumn>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customColumnData
                },
                fs
            );

            // Verify that buildingBlockData.content was set
            expect(customColumnData.embededFragment?.content).toBeDefined();
            expect(customColumnData.embededFragment?.content).toContain('Sample Text');

            // check original xml view
            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toContain('my.test.App.ext.fragment.CustomColumnContent');

            await writeFilesForDebugging(fs);
        });

        test('CustomColumn fragments are created with proper content', async () => {
            const basePath = join(testAppPath, 'test-custom-column-fragment-content');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customColumnData: CustomColumn = {
                id: 'testCustomColumnFragmentContent',
                buildingBlockType: BuildingBlockType.CustomColumn,
                title: 'CustomColumnFragmentContent',
                generateId,
                position: {
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Text text="Sample Text"/></core:FragmentDefinition>',
                    name: 'CustomColumnFragmentContent'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<CustomColumn>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customColumnData
                },
                fs
            );

            // Check that fragment file was created
            const expectedFragmentPath = join(basePath, 'webapp/ext/fragment/CustomColumnFragmentContent.fragment.xml');
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            // Verify content was set from getDefaultFragmentContent
            expect(customColumnData.embededFragment?.content).toBeDefined();
            expect(customColumnData.embededFragment?.content).toContain('Sample Text');

            // Check fragment file content
            const fragmentContent = fs.read(expectedFragmentPath);
            expect(fragmentContent).toContain('Sample Text');
            expect(fragmentContent).toContain('<core:FragmentDefinition');
            expect(fragmentContent).toContain('<Text id="Text" text="Sample Text"');

            await writeFilesForDebugging(fs);
        });
    });

    describe('Custom Action building block', () => {
        const testXmlViewContentWithTable = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:html="http://www.w3.org/1999/xhtml" controllerName="com.test.myApp.ext.main.Main"
    xmlns:macros="sap.fe.macros">
    <Page title="Main">
        <content>
            <macros:Table id="testTable" metaPath="@com.sap.vocabularies.UI.v1.LineItem">
            </macros:Table>
        </content>
    </Page>
</mvc:View>`;

        test('generate CustomAction Building blocks', async () => {
            const basePath = join(testAppPath, 'generate-custom-action-basic');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Table`;
            const customActionData: Action = {
                id: 'testAction1',
                buildingBlockType: BuildingBlockType.Action,
                actionKey: 'approveAction',
                text: 'Approve',
                anchor: 'approveAction',
                placement: Placement.After,
                requiresSelection: true,
                generateId,
                embeddedAction: {
                    eventHandler: {
                        fnName: 'onApprove',
                        fileName: 'ApproveHandlerFile'
                    },
                    name: 'approveAction',
                    folder: 'ext/fragment'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithTable);

            await generateBuildingBlock<Action>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: customActionData
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-custom-action-basic');
            await writeFilesForDebugging(fs);
        });

        test('generate multiple CustomActions building blocks', async () => {
            const basePath = join(testAppPath, 'generate-multiple-custom-actions');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Table`;

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithTable);

            // Add first action
            const firstAction: Action = {
                id: 'testAction5',
                buildingBlockType: BuildingBlockType.Action,
                actionKey: 'firstAction',
                text: 'First Action',
                requiresSelection: false,
                generateId,
                embeddedAction: {
                    eventHandler: {
                        fnName: 'onFirst',
                        fileName: 'my/test/App/ext/handlers/FirstHandler'
                    },
                    name: 'firstAction',
                    folder: 'ext/fragment'
                }
            };

            await generateBuildingBlock<Action>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: firstAction
                },
                fs
            );

            // Add second action
            const secondAction: Action = {
                id: 'testAction6',
                buildingBlockType: BuildingBlockType.Action,
                actionKey: 'secondAction',
                text: 'Second Action',
                anchor: 'firstAction',
                placement: Placement.After,
                requiresSelection: true,
                generateId,
                embeddedAction: {
                    eventHandler: {
                        fnName: 'onSecond',
                        fileName: 'my/test/App/ext/handlers/SecondHandler'
                    },
                    name: 'secondAction',
                    folder: 'ext/fragment'
                }
            };

            await generateBuildingBlock<Action>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: secondAction
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-custom-action-basic');
        });

        test('generate typescript CustomAction Building blocks', async () => {
            const basePath = join(testAppPath, 'generate-custom-action-basic-ts');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Table`;
            const customActionData: Action = {
                id: 'testAction1',
                buildingBlockType: BuildingBlockType.Action,
                actionKey: 'approveAction',
                text: 'Approve',
                anchor: 'approveAction',
                placement: Placement.After,
                requiresSelection: true,
                generateId,
                embeddedAction: {
                    eventHandler: {
                        fnName: 'onApprove',
                        fileName: 'ApproveHandlerFile'
                    },
                    name: 'approveAction',
                    folder: 'ext/fragment',
                    typescript: true
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithTable);

            await generateBuildingBlock<Action>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: customActionData
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-custom-action-basic-ts');
            await writeFilesForDebugging(fs);
        });

        test('append new function to existing file', async () => {
            const handlerFileName = 'HandlerFile';
            const folder = join('ext', 'fragment');
            const basePath = join(testAppPath, 'generate-multiple-custom-actions');
            const handlerPath = join(basePath, 'webapp', folder, `${handlerFileName}.js`);

            // Create existing HandlerFile.js file with initial method
            fs.copyTpl(join(__dirname, '../../templates', 'common/EventHandler.js'), handlerPath, {
                eventHandlerFnName: 'onFirst',
                ns: 'my.test.App.ext.fragment',
                parameters: []
            });

            const initialContent = fs.read(handlerPath);

            // Find position to insert new method (before closing brace of return object)
            const closingBraceIndex = initialContent.lastIndexOf('}');
            const insertPosition = initialContent.lastIndexOf('}', closingBraceIndex - 1);

            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Table`;

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithTable);

            // Add action that appends to existing HandlerFile.js
            const customAction: Action = {
                id: 'testAction',
                buildingBlockType: BuildingBlockType.Action,
                actionKey: 'newAction',
                text: 'New Action',
                generateId,
                embeddedAction: {
                    eventHandler: {
                        fnName: 'newFunction',
                        fileName: 'HandlerFile',
                        insertScript: {
                            fragment:
                                ',\n        newFunction: function() {\n            MessageToast.show("New action invoked.");\n        }',
                            position: insertPosition
                        }
                    },
                    name: 'customAction',
                    folder: 'ext/fragment'
                }
            };

            await generateBuildingBlock<Action>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: customAction
                },
                fs
            );
            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-custom-action-basic');
        });

        test('append new function to existing TypeScript file', async () => {
            const handlerFileName = 'HandlerFile';
            const folder = join('ext', 'fragment');
            const basePath = join(testAppPath, 'generate-multiple-custom-actions-ts');
            const handlerPath = join(basePath, 'webapp', folder, `${handlerFileName}.ts`);

            // Create existing HandlerFile.ts file with initial method
            fs.copyTpl(join(__dirname, '../../templates', 'common/EventHandler.ts'), handlerPath, {
                eventHandlerFnName: 'onFirst',
                ns: 'my.test.App.ext.fragment',
                parameters: []
            });

            const initialContent = fs.read(handlerPath);

            // Find position to insert new method (after the closing brace of first function)
            const firstFunctionEnd = initialContent.lastIndexOf('}');
            const insertPosition = firstFunctionEnd + 1;

            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Table`;

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithTable);

            const customAction: Action = {
                id: 'testAction',
                buildingBlockType: BuildingBlockType.Action,
                actionKey: 'newAction',
                text: 'New Action',
                generateId,
                embeddedAction: {
                    eventHandler: {
                        fnName: 'newFunction',
                        fileName: 'HandlerFile',
                        insertScript: {
                            fragment:
                                '\n\n/**\n * new action handler.\n */\nexport function onNewAction(this: ExtensionAPI) {\n    MessageToast.show("new action invoked.");\n}',
                            position: insertPosition
                        }
                    },
                    name: 'customAction',
                    folder: 'ext/fragment',
                    typescript: true
                }
            };

            await generateBuildingBlock<Action>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: customAction
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-multiple-custom-actions-ts');
        });

        test('correctly indexes new handlers when parent already has existing handlers', async () => {
            const basePath = join(testAppPath, 'generate-actions-with-existing-handlers');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Table`;

            // Create XML with existing handlers already in core:require
            const testXmlViewWithExistingHandlers = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:html="http://www.w3.org/1999/xhtml" controllerName="com.test.myApp.ext.main.Main"
    xmlns:macros="sap.fe.macros" xmlns:macrosTable="sap.fe.macros.table">
    <Page title="Main">
        <content>
            <macros:Table id="testTable" metaPath="@com.sap.vocabularies.UI.v1.LineItem"
                core:require="{Existing: 'my/test/App/ext/handlers/Existing', Helper: 'my/test/App/ext/utils/Helper'}">
                <macros:actions>
                    <macrosTable:Action id="existingAction" key="existingAction" text="Existing" press="Existing.onExisting"/>
                </macros:actions>
            </macros:Table>
        </content>
    </Page>
</mvc:View>`;

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewWithExistingHandlers);

            // Add new action with handler name "Helper" (already exists with different path)
            const action1: Action = {
                id: 'testAction1',
                buildingBlockType: BuildingBlockType.Action,
                actionKey: 'action1',
                text: 'Action 1',
                generateId,
                embeddedAction: {
                    eventHandler: {
                        fnName: 'onAction1',
                        fileName: 'Helper'
                    },
                    name: 'action1',
                    folder: 'ext/actions'
                }
            };

            await generateBuildingBlock<Action>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: action1
                },
                fs
            );

            // Add another action with handler name "Existing" (already exists)
            const action2: Action = {
                id: 'testAction2',
                buildingBlockType: BuildingBlockType.Action,
                actionKey: 'action2',
                text: 'Action 2',
                generateId,
                embeddedAction: {
                    eventHandler: {
                        fnName: 'onAction2',
                        fileName: 'Existing'
                    },
                    name: 'action2',
                    folder: 'ext/other'
                }
            };

            await generateBuildingBlock<Action>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: action2
                },
                fs
            );
            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-actions-with-existing-handlers');
        });

        test('generate CustomAction with controller file', async () => {
            const basePath = join(testAppPath, 'generate-custom-action-controller');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Table`;
            const customActionData: Action = {
                id: 'testActionController',
                buildingBlockType: BuildingBlockType.Action,
                actionKey: 'controllerAction',
                generateId,
                text: 'Controller Action',
                requiresSelection: false,
                embeddedAction: {
                    eventHandler: {
                        fnName: 'controllerAction',
                        fileName: 'customView.controller'
                    },
                    name: 'controllerAction',
                    folder: 'ext/fragment'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithTable);

            await generateBuildingBlock<Action>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath,
                    buildingBlockData: customActionData
                },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-custom-action-controller');
        });
    });

    test('generates Rich Text Editor building block with absolute binding context', async () => {
        const aggregationPath = `/core:FragmentDefinition/*[local-name()='VBox']`;
        const basePath = join(testAppPath, 'generate-rich-text-editor-block');
        const richTextEditorData = {
            id: 'testRichTextEditor',
            buildingBlockType: BuildingBlockType.RichTextEditor,
            metaPath: {
                bindingContextType: bindingContextAbsolute,
                entitySet: 'testEntitySet'
            },
            generateId,
            targetProperty: 'testProperty'
        };

        fs.write(join(basePath, xmlFragmentFilePath), testXmlFragmentContent);
        fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));

        await generateBuildingBlock(
            basePath,
            {
                viewOrFragmentPath: xmlFragmentFilePath,
                aggregationPath,
                buildingBlockData: richTextEditorData
            },
            fs
        );
        expect(fs.read(join(basePath, xmlFragmentFilePath))).toMatchSnapshot('generate-rich-text-editor-block');
        await writeFilesForDebugging(fs);
    });

    // test('throws error for Rich Text Editor building block if UI5 version is below 1.117.0', async () => {
    //     const aggregationPath = `/core:FragmentDefinition/*[local-name()='VBox']`;
    //     const basePath = join(testAppPath, 'generate-rich-text-editor-block');
    //     const richTextEditorData = {
    //         id: 'testRichTextEditor',
    //         buildingBlockType: BuildingBlockType.RichTextEditor,
    //         metaPath: {
    //             bindingContextType: bindingContextRelative,
    //             entitySet: '_testNavigation'
    //         },
    //         targetProperty: 'testProperty'
    //     };

    //     fs.write(join(basePath, xmlFragmentFilePath), testXmlFragmentContent);
    //     fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));

    //     await generateBuildingBlock(
    //         basePath,
    //         {
    //             viewOrFragmentPath: xmlFragmentFilePath,
    //             aggregationPath,
    //             buildingBlockData: richTextEditorData
    //         },
    //         fs
    //     );
    //     expect(fs.read(join(basePath, xmlFragmentFilePath))).toMatchSnapshot('generate-rich-text-editor-block');
    //     await writeFilesForDebugging(fs);
    // });

    describe('RichTextEditorButtonGroups building block', () => {
        const testXmlFragmentWithoutButtonGroups = `<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m" 
        xmlns:macros="sap.fe.macros" xmlns:richtexteditor="sap.fe.macros.richtexteditor">
        <VBox>
            <macros:RichTextEditorWithMetadata metaPath="/Travel/AgencyID" id="RichTextEditor"/>
        </VBox>
    </core:FragmentDefinition>`;

        test('RichTextEditorButtonGroups detects richtexteditor:buttonGroups elements correctly', async () => {
            const xmlFragmentWithButtonGroups = `<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m"
        xmlns:macros="sap.fe.macros" xmlns:richtexteditor="sap.fe.macros.richtexteditor">
        <VBox>
            <macros:RichTextEditorWithMetadata metaPath="/Travel/AgencyID" id="RichTextEditor">
                <macros:buttonGroups>
                    <richtexteditor:ButtonGroup name="font-style" visible="true" priority="10" buttons="bold,italic"/>
                </macros:buttonGroups>
            </macros:RichTextEditorWithMetadata>
        </VBox>
    </core:FragmentDefinition>`;
            const basePath = join(testAppPath, 'test-rte-button-groups');
            const aggregationPath = `/core:FragmentDefinition/*[local-name()='VBox']/macros:RichTextEditorWithMetadata`;
            const buttonGroupsData = {
                id: 'RichTextButtonGroups',
                generateId,
                buildingBlockType: BuildingBlockType.RichTextEditorButtonGroups,
                buttonGroups: [{ name: 'clipboard', buttons: 'cut,copy,paste' }, { name: 'undo' }]
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlFragmentFilePath), xmlFragmentWithButtonGroups);

            const { DOMParser } = await import('@xmldom/xmldom');
            const xmlDocument = new DOMParser().parseFromString(xmlFragmentWithButtonGroups, 'text/xml');

            const hasButtonGroups = xmlDocument.getElementsByTagName('macros:buttonGroups').length > 0;
            expect(hasButtonGroups).toBe(true);

            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: buttonGroupsData
                },
                fs
            );

            const fragmentContent = fs.read(join(basePath, xmlFragmentFilePath));
            expect(fragmentContent).toMatchSnapshot('generate-rte-button-groups-with-existing-button-groups');
            await writeFilesForDebugging(fs);
        });

        test('generate RichTextEditorButtonGroups without richtexteditor:buttonGroups wrapper', async () => {
            const aggregationPath = `/core:FragmentDefinition/*[local-name()='VBox']/macros:RichTextEditorWithMetadata`;
            const basePath = join(testAppPath, 'test-rte-button-groups');
            const buttonGroupsData = {
                id: 'RichTextButtonGroups',
                buildingBlockType: BuildingBlockType.RichTextEditorButtonGroups,
                generateId,
                buttonGroups: [
                    { name: 'font-style', buttons: 'bold,italic,underline' },
                    { name: 'clipboard' },
                    { name: 'undo' }
                ]
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlFragmentFilePath), testXmlFragmentWithoutButtonGroups);

            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: buttonGroupsData
                },
                fs
            );

            const fragmentContent = fs.read(join(basePath, xmlFragmentFilePath));
            expect(fragmentContent).toMatchSnapshot('generate-rte-button-groups-without-wrapper');
            await writeFilesForDebugging(fs);
        });

        test('generate RichTextEditorButtonGroups with existing button groups', async () => {
            const xmlFragmentWithExisting = `<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m"
        xmlns:macros="sap.fe.macros" xmlns:richtexteditor="sap.fe.macros.richtexteditor">
        <VBox>
            <macros:RichTextEditorWithMetadata metaPath="/Travel/AgencyID" id="RichTextEditor">
                <macros:buttonGroups>
                    <richtexteditor:ButtonGroup name="font-style" visible="true" priority="10" buttons="bold,italic"/>
                    <richtexteditor:ButtonGroup name="link" visible="true" priority="4" buttons="link,unlink"/>
                </macros:buttonGroups>
            </macros:RichTextEditorWithMetadata>
        </VBox>
    </core:FragmentDefinition>`;
            const basePath = join(testAppPath, 'test-rte-button-groups');
            const aggregationPath = `/core:FragmentDefinition/*[local-name()='VBox']/macros:RichTextEditorWithMetadata`;
            const buttonGroupsData = {
                id: 'RichTextButtonGroups',
                generateId,
                buildingBlockType: BuildingBlockType.RichTextEditorButtonGroups,
                buttonGroups: [{ name: 'clipboard', visible: true, priority: 10 }, { name: 'undo' }]
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlFragmentFilePath), xmlFragmentWithExisting);

            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: buttonGroupsData
                },
                fs
            );

            const fragmentContent = fs.read(join(basePath, xmlFragmentFilePath));
            expect(fragmentContent).toMatchSnapshot('generate-rte-button-groups-replace-existing');
        });

        test("generate RichTextEditorButtonGroups - preserve existing element's attributes when no new attributes provided", async () => {
            const xmlFragmentWithExistingAttributes = `<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m"
                xmlns:macros="sap.fe.macros" xmlns:richtexteditor="sap.fe.macros.richtexteditor">
                <VBox>
                    <macros:RichTextEditorWithMetadata metaPath="/Travel/AgencyID" id="RichTextEditor">
                        <macros:buttonGroups>
                            <richtexteditor:ButtonGroup name="clipboard" visible="false" priority="15" buttons="cut,copy,paste" id="existingClipboard"/>
                            <richtexteditor:ButtonGroup name="undo" visible="true" priority="12" buttons="undo,redo" customToolbarPriority="50" row="3"/>
                            <richtexteditor:ButtonGroup name="font-style" visible="true" priority="10" buttons="bold,italic"/>
                            <richtexteditor:ButtonGroup name="link" visible="false" priority="8" buttons="link,unlink" customToolbarPriority="25"/>
                        </macros:buttonGroups>
                    </macros:RichTextEditorWithMetadata>
                </VBox>
            </core:FragmentDefinition>`;

            const basePath = join(testAppPath, 'test-rte-button-groups-preserve-attributes');
            const aggregationPath = `/core:FragmentDefinition/*[local-name()='VBox']/macros:RichTextEditorWithMetadata`;

            const buttonGroupsData = {
                id: 'RichTextButtonGroupsPreserve',
                generateId,
                buildingBlockType: BuildingBlockType.RichTextEditorButtonGroups,
                buttonGroups: [
                    // User keeps 'clipboard' - no new attributes provided
                    // Should preserve: visible="false", priority="15", buttons="cut,copy,paste", id="existingClipboard"
                    { name: 'clipboard' },

                    // User keeps 'undo' - no new attributes provided
                    // Should preserve: visible="true", priority="12", buttons="undo,redo", customToolbarPriority="50", row="3"
                    { name: 'undo' },

                    // User unselected 'font-style' and 'link' - they should be removed

                    // User adds new 'structure' - no existing attributes to preserve, use defaults
                    { name: 'structure' }
                ]
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlFragmentFilePath), xmlFragmentWithExistingAttributes);

            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: buttonGroupsData
                },
                fs
            );

            const fragmentContent = fs.read(join(basePath, xmlFragmentFilePath));
            expect(fragmentContent).toMatchSnapshot('generate-rte-button-groups-preserve-existing-attributes');
        });

        test("generate RichTextEditorButtonGroups - override existing element's attributes when new attributes provided", async () => {
            const xmlFragmentWithComplexExisting = `<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m"
                xmlns:macros="sap.fe.macros" xmlns:richtexteditor="sap.fe.macros.richtexteditor">
                <VBox>
                    <macros:RichTextEditorWithMetadata metaPath="/Travel/AgencyID" id="RichTextEditor">
                        <macros:buttonGroups>
                            <richtexteditor:ButtonGroup name="font-style" visible="true" priority="10" buttons="bold,italic"/>
                            <richtexteditor:ButtonGroup name="link" visible="true" priority="4" buttons="link,unlink" customToolbarPriority="33" row="3"/>
                            <richtexteditor:ButtonGroup name="clipboard" visible="false" priority="15" buttons="cut,copy,paste" id="existingClipboard"/>
                            <richtexteditor:ButtonGroup name="undo" visible="true" priority="10" buttons="undo,redo"/>
                            <richtexteditor:ButtonGroup name="table" visible="true" priority="8" buttons="table" customToolbarPriority="20"/>
                        </macros:buttonGroups>
                    </macros:RichTextEditorWithMetadata>
                </VBox>
            </core:FragmentDefinition>`;

            const basePath = join(testAppPath, 'test-rte-button-groups-complex');
            const aggregationPath = `/core:FragmentDefinition/*[local-name()='VBox']/macros:RichTextEditorWithMetadata`;

            // Complex scenario: User modifies some existing button groups and adds new ones
            const complexButtonGroupsData = {
                id: 'RichTextButtonGroupsComplex',
                buildingBlockType: BuildingBlockType.RichTextEditorButtonGroups,
                generateId,
                buttonGroups: [
                    // Keep 'clipboard' but with modified properties (was visible=false, now true; was priority=15, now 10; remove id)
                    { name: 'clipboard', visible: true, priority: 10 },
                    // Keep 'undo' but with custom buttons (was undo,redo, now only undo)
                    { name: 'undo', buttons: 'undo', visible: true, priority: 12 },
                    // Add new 'font-style' with completely different config than before
                    {
                        name: 'font-style',
                        buttons: 'bold,italic,underline,strikethrough',
                        visible: false,
                        priority: 20,
                        id: 'newFontStyle'
                    },
                    // Add new 'structure' that wasn't in existing
                    { name: 'structure', visible: true, priority: 5, buttons: 'formatselect' },
                    // Add new 'insert' with all optional properties
                    {
                        name: 'insert',
                        buttons: 'image',
                        visible: true,
                        priority: 18,
                        customToolbarPriority: '40',
                        row: 2,
                        id: 'customInsert'
                    },
                    // Add new 'text-align' with defaults
                    { name: 'text-align' }
                ]
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlFragmentFilePath), xmlFragmentWithComplexExisting);

            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: complexButtonGroupsData
                },
                fs
            );

            const fragmentContent = fs.read(join(basePath, xmlFragmentFilePath));
            expect(fragmentContent).toMatchSnapshot('generate-rte-button-groups-complex-replace');
        });

        test('throws error for unknown button group name', async () => {
            const aggregationPath = `/core:FragmentDefinition/*[local-name()='VBox']/macros:RichTextEditorWithMetadata`;
            const buttonGroupsData = {
                id: 'RichTextButtonGroupsUnknown',
                buildingBlockType: BuildingBlockType.RichTextEditorButtonGroups,
                generateId,
                buttonGroups: [{ name: 'invalid-button-group' }]
            };
            const basePath = join(testAppPath, 'test-rte-button-groups');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlFragmentFilePath), testXmlFragmentWithoutButtonGroups);

            await expect(
                generateBuildingBlock(
                    basePath,
                    {
                        viewOrFragmentPath: xmlFragmentFilePath,
                        aggregationPath: aggregationPath,
                        buildingBlockData: buttonGroupsData
                    },
                    fs
                )
            ).rejects.toThrow('Unknown button group: invalid-button-group');
        });

        test('RichTextEditorButtonGroups with all available button groups', async () => {
            const aggregationPath = `/core:FragmentDefinition/*[local-name()='VBox']/macros:RichTextEditorWithMetadata`;
            const buttonGroupsData = {
                id: 'RichTextAllButtonGroups',
                buildingBlockType: BuildingBlockType.RichTextEditorButtonGroups,
                generateId,
                buttonGroups: [
                    { name: 'font-style' },
                    { name: 'font' },
                    { name: 'clipboard' },
                    { name: 'structure' },
                    { name: 'undo' },
                    { name: 'insert' },
                    { name: 'link' },
                    { name: 'text-align' },
                    { name: 'table' },
                    { name: 'styleselect' }
                ]
            };
            const basePath = join(testAppPath, 'test-rte-button-groups');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlFragmentFilePath), testXmlFragmentWithoutButtonGroups);

            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: buttonGroupsData
                },
                fs
            );

            const fragmentContent = fs.read(join(basePath, xmlFragmentFilePath));
            expect(fragmentContent).toMatchSnapshot('generate-rte-all-button-groups');
        });

        test('multiple RichTextEditors with complex button group scenarios', async () => {
            const xmlFragmentWithMultipleRTEs = `<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m"
            xmlns:macros="sap.fe.macros" xmlns:richtexteditor="sap.fe.macros.richtexteditor">
            <VBox>
                <macros:RichTextEditorWithMetadata metaPath="/Travel/AgencyID" id="RichTextEditor1">
                    <macros:buttonGroups>
                        <richtexteditor:ButtonGroup name="font-style" visible="true" priority="10" buttons="bold,italic"/>
                        <richtexteditor:ButtonGroup name="clipboard" visible="true" priority="5" buttons="cut,copy,paste"/>
                    </macros:buttonGroups>
                </macros:RichTextEditorWithMetadata>
                
                <macros:RichTextEditorWithMetadata metaPath="/Travel/Description" id="RichTextEditor2">
                    <macros:buttonGroups>
                        <richtexteditor:ButtonGroup name="link" visible="false" priority="3" buttons="link,unlink"/>
                        <richtexteditor:ButtonGroup name="undo" visible="true" priority="10" buttons="undo,redo"/>
                    </macros:buttonGroups>
                </macros:RichTextEditorWithMetadata>
                
                <macros:RichTextEditorWithMetadata metaPath="/Travel/Notes" id="RichTextEditor3"/>
            </VBox>
        </core:FragmentDefinition>`;

            const basePath = join(testAppPath, 'test-multiple-rtes-complex');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlFragmentFilePath), xmlFragmentWithMultipleRTEs);

            // Test Case 1: Replace existing button groups in RichTextEditor1 with new selection
            // User unselects 'clipboard' and adds 'table' and 'insert'
            const buttonGroupsDataRTE1 = {
                id: 'RichTextButtonGroups1',
                buildingBlockType: BuildingBlockType.RichTextEditorButtonGroups,
                generateId,
                buttonGroups: [
                    { name: 'font-style', visible: true, priority: 15, buttons: 'bold,italic,underline' },
                    { name: 'table', visible: true, priority: 8 },
                    { name: 'insert', visible: false, priority: 7, customToolbarPriority: '25', row: 2 }
                ]
            };

            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath: `/core:FragmentDefinition/*[local-name()='VBox']/macros:RichTextEditorWithMetadata[@id='RichTextEditor1']`,
                    buildingBlockData: buttonGroupsDataRTE1
                },
                fs
            );

            let fragmentContent = fs.read(join(basePath, xmlFragmentFilePath));
            expect(fragmentContent).toMatchSnapshot('multiple-rtes-step1-update-rte1');

            // Test Case 2: Update RichTextEditor2 - replace all button groups
            const buttonGroupsDataRTE2 = {
                id: 'RichTextButtonGroups2',
                buildingBlockType: BuildingBlockType.RichTextEditorButtonGroups,
                generateId,
                buttonGroups: [
                    { name: 'clipboard' },
                    { name: 'text-align', buttons: 'alignleft,aligncenter,alignright,alignjustify' },
                    { name: 'structure', visible: false, priority: 12 }
                ]
            };

            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath: `/core:FragmentDefinition/*[local-name()='VBox']/macros:RichTextEditorWithMetadata[@id='RichTextEditor2']`,
                    buildingBlockData: buttonGroupsDataRTE2
                },
                fs
            );

            fragmentContent = fs.read(join(basePath, xmlFragmentFilePath));
            expect(fragmentContent).toMatchSnapshot('multiple-rtes-step2-update-rte2');

            // Test Case 3: Add button groups to RichTextEditor3 (initially empty)
            const buttonGroupsDataRTE3 = {
                id: 'RichTextButtonGroups3',
                buildingBlockType: BuildingBlockType.RichTextEditorButtonGroups,
                generateId,
                buttonGroups: [
                    { name: 'font', buttons: 'fontselect,fontsizeselect' },
                    { name: 'styleselect', visible: true, priority: 20 },
                    { name: 'undo' },
                    { name: 'link', buttons: 'link', customToolbarPriority: '40', id: 'customLinkButton' }
                ]
            };

            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath: `/core:FragmentDefinition/*[local-name()='VBox']/macros:RichTextEditorWithMetadata[@id='RichTextEditor3']`,
                    buildingBlockData: buttonGroupsDataRTE3
                },
                fs
            );

            fragmentContent = fs.read(join(basePath, xmlFragmentFilePath));
            expect(fragmentContent).toMatchSnapshot('multiple-rtes-step3-add-to-rte3');
        });

        test('generate RichTextEditor button groups with empty array', async () => {
            const testXmlFragmentForEdgeCases = `<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m" 
            xmlns:macros="sap.fe.macros" xmlns:richtexteditor="sap.fe.macros.richtexteditor">
            <VBox>
                <macros:RichTextEditorWithMetadata metaPath="/Travel/AgencyID" id="EdgeCaseRTE"/>
            </VBox>
        </core:FragmentDefinition>`;

            const basePath = join(testAppPath, 'test-rte-empty-button-groups');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlFragmentFilePath), testXmlFragmentForEdgeCases);

            // Test: Empty button groups array (should remove existing buttonGroups)
            const emptyButtonGroups = {
                id: 'EmptyButtonGroups',
                buildingBlockType: BuildingBlockType.RichTextEditorButtonGroups,
                generateId,
                buttonGroups: []
            };

            await generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath: `/core:FragmentDefinition/*[local-name()='VBox']/macros:RichTextEditorWithMetadata[@id='EdgeCaseRTE']`,
                    buildingBlockData: emptyButtonGroups
                },
                fs
            );

            const fragmentContent = fs.read(join(basePath, xmlFragmentFilePath));
            expect(fragmentContent).toMatchSnapshot('rte-empty-button-groups');
        });
    });

    test('generate Rich Text Editor building block with error if UI5 version is below 1.117.0', async () => {
        const aggregationPath = `/core:FragmentDefinition/*[local-name()='VBox']`;
        const basePath = join(testAppPath, 'generate-rich-text-editor-block');
        const richTextEditorData = {
            id: 'testRichTextEditor',
            buildingBlockType: BuildingBlockType.RichTextEditor,
            generateId,
            metaPath: {
                bindingContextType: bindingContextAbsolute,
                entitySet: 'testEntitySet'
            },
            targetProperty: 'testProperty'
        };

        const manifestWithLowerUi5Version = {
            ...testManifestContent,
            'sap.ui5': {
                ...testManifestContent['sap.ui5'],
                dependencies: {
                    ...testManifestContent['sap.ui5']?.dependencies,
                    minUI5Version: '1.116.0'
                }
            }
        };
        fs.write(join(basePath, manifestFilePath), JSON.stringify(manifestWithLowerUi5Version));
        fs.write(join(basePath, xmlFragmentFilePath), testXmlFragmentContent);
        const t = translate(i18nNamespaces.buildingBlock, 'richTextEditorBuildingBlock.');

        await expect(
            generateBuildingBlock(
                basePath,
                {
                    viewOrFragmentPath: xmlFragmentFilePath,
                    aggregationPath,
                    buildingBlockData: richTextEditorData
                },
                fs
            )
        ).rejects.toThrow(
            `${t('minUi5VersionRequirement', {
                minUI5Version: manifestWithLowerUi5Version['sap.ui5'].dependencies.minUI5Version
            })}`
        );
    });

    describe('CustomFilterField building block', () => {
        const testXmlViewContentWithoutMacrosFilterFields = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:html="http://www.w3.org/1999/xhtml" controllerName="com.test.myApp.ext.main.Main"
    xmlns:macros="sap.fe.macros">
    <Page title="Main">
        <content>
            <macros:FilterBar>
            </macros:FilterBar>
        </content>
    </Page>
</mvc:View>`;

        test('CustomFilterField detects macros:filterFields elements correctly', async () => {
            // Create mock XMLDocument with macros:filterFields
            const xmlViewWithFilterFields = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:html="http://www.w3.org/1999/xhtml" controllerName="com.test.myApp.ext.main.Main"
    xmlns:macros="sap.fe.macros">
    <Page title="Main">
        <content>
            <macros:FilterBar>
                <macros:filterFields>
                    <macros:FilterField />
                </macros:filterFields>
            </macros:FilterBar>
        </content>
    </Page>
</mvc:View>`;

            const basePath = join(testAppPath, 'test-custom-filter-field-detection');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:FilterBar`;
            const customFilterFieldData: CustomFilterField = {
                id: 'testCustomFilterField2',
                buildingBlockType: BuildingBlockType.CustomFilterField,
                generateId,
                label: 'Custom Filter Field 2',
                anchor: 'testAnchor',
                property: 'testProperty',
                required: true,
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Input value="{testProperty}"/></core:FragmentDefinition>',
                    name: 'CustomFilterField2'
                },
                position: {
                    placement: Placement.After
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), xmlViewWithFilterFields);

            // Test the getElementsByTagName functionality directly - this is what the code checks
            const { DOMParser } = await import('@xmldom/xmldom');
            const xmlDocument = new DOMParser().parseFromString(xmlViewWithFilterFields, 'text/xml');

            // Test the getElementsByTagName functionality directly - this is what the code checks
            const hasFilterFields = xmlDocument.getElementsByTagName('macros:filterFields').length > 0;
            expect(hasFilterFields).toBe(true);

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFilterFieldData
                },
                fs
            );

            // Check that fragment file was created
            const expectedFragmentPath = join(basePath, 'webapp/ext/fragment/CustomFilterField2.fragment.xml');
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            expect(fs.read(join(basePath, xmlViewFilePath))).toMatchSnapshot(
                'generate-custom-filter-field-with-macros-filter-fields'
            );

            await writeFilesForDebugging(fs);
        });

        test('generate CustomFilterField without macros:filterFields - should not update aggregation path', async () => {
            const basePath = join(testAppPath, 'generate-custom-filter-field-without-macros-filter-fields');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:FilterBar`;
            const customFilterFieldData: CustomFilterField = {
                id: 'testCustomFilterField2',
                generateId,
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'Custom Filter Field 2',
                anchor: 'testAnchor',
                property: 'testProperty',
                required: true,
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Input value="{testProperty}"/></core:FragmentDefinition>',
                    name: 'CustomFilterField2'
                },
                position: {
                    placement: Placement.After
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithoutMacrosFilterFields);

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFilterFieldData
                },
                fs
            );

            // Check that fragment file was created
            const expectedFragmentPath = join(basePath, 'webapp/ext/fragment/CustomFilterField2.fragment.xml');
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-custom-filter-field-without-macros-filter-fields');
            await writeFilesForDebugging(fs);
        });

        test('generate CustomFilterField with existing fragment file - should not overwrite', async () => {
            const basePath = join(testAppPath, 'generate-custom-filter-field-existing-fragment');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customFilterFieldData: CustomFilterField = {
                id: 'testCustomFilterField3',
                generateId,
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'Existing Filter Field Fragment',
                anchor: 'testAnchor',
                property: 'testProperty',
                required: false,
                position: {
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Input value="{testProperty}"/></core:FragmentDefinition>',
                    name: 'CustomFilterFieldFragment'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            // Pre-create the fragment file with custom content
            const existingFragmentPath = join(
                basePath,
                'webapp/ext/fragments/ExistingFilterFieldFragment.fragment.xml'
            );
            const existingContent =
                '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><ComboBox value="{testProperty}" /></core:FragmentDefinition>';
            fs.write(existingFragmentPath, existingContent);

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFilterFieldData
                },
                fs
            );

            // Check that existing fragment file was not overwritten
            const fragmentContent = fs.read(existingFragmentPath);
            expect(fragmentContent).toBe(existingContent);
            expect(fragmentContent).toContain('ComboBox');
            // check original xml view
            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toContain('my.test.App.ext.fragment.CustomFilterFieldFragment');

            await writeFilesForDebugging(fs);
        });

        test('generate CustomFilterField with folder option', async () => {
            const basePath = join(testAppPath, 'generate-custom-filter-field-with-folder');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customFilterFieldData: CustomFilterField = {
                id: 'testCustomFilterFieldWithFolder',
                generateId,
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'Custom Filter Field With Folder',
                anchor: 'testAnchor',
                property: 'testProperty',
                required: true,
                position: {
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/customfilterfolder',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><DatePicker value="{testProperty}"/></core:FragmentDefinition>',
                    name: 'CustomFilterFieldWithFolder'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFilterFieldData
                },
                fs
            );

            // Check that fragment file was created in correct folder
            const expectedFragmentPath = join(
                basePath,
                'webapp/ext/customfilterfolder/CustomFilterFieldWithFolder.fragment.xml'
            );
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            const fragmentContent = fs.read(expectedFragmentPath);
            expect(fragmentContent).toContain('ComboBox'); // The template uses ComboBox by default

            // check original xml view
            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toContain('my.test.App.ext.customfilterfolder.CustomFilterFieldWithFolder');

            await writeFilesForDebugging(fs);
        });

        test('generate CustomFilterField without folder - defaults to ext/name path dirname', async () => {
            const basePath = join(testAppPath, 'generate-custom-filter-field-no-folder');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customFilterFieldData: CustomFilterField = {
                id: 'testCustomFilterFieldNoFolder',
                generateId,
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'Custom Filter Field No Folder',
                anchor: 'testAnchor',
                property: 'testProperty',
                required: false,
                position: {
                    placement: Placement.Before
                },
                embededFragment: {
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><CheckBox selected="{testProperty}"/></core:FragmentDefinition>',
                    name: 'CustomFilterFieldNoFolder'
                }
                // Note: no folder property
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFilterFieldData
                },
                fs
            );

            // Check that fragment file was created in webapp folder (manifest dirname)
            const expectedFragmentPath = join(
                basePath,
                'webapp/ext/customFilterFieldNoFolder/CustomFilterFieldNoFolder.fragment.xml'
            );
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            const fragmentContent = fs.read(expectedFragmentPath);
            expect(fragmentContent).toContain('ComboBox');
            // check original xml view
            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toContain('my.test.App.ext.customFilterFieldNoFolder.CustomFilterFieldNoFolder');

            await writeFilesForDebugging(fs);
        });

        test('CustomFilterField should generate fragment from template', async () => {
            const basePath = join(testAppPath, 'test-custom-filter-field-content');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customFilterFieldData: CustomFilterField = {
                id: 'testCustomFilterFieldContent',
                generateId,
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'Custom Filter Field Content',
                anchor: 'testAnchor',
                property: 'testProperty',
                required: true,
                position: {
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><MultiInput value="{testProperty}"/></core:FragmentDefinition>',
                    name: 'CustomFilterFieldContent'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFilterFieldData
                },
                fs
            );

            // For CustomFilterField, the template is used, not the content property
            expect(customFilterFieldData.embededFragment?.content).toBeDefined();

            // check original xml view
            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toContain('my.test.App.ext.fragment.CustomFilterFieldContent');

            await writeFilesForDebugging(fs);
        });

        test('CustomFilterField fragments are created with template content', async () => {
            const basePath = join(testAppPath, 'test-custom-filter-field-fragment-content');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customFilterFieldData: CustomFilterField = {
                id: 'testCustomFilterFieldFragmentContent',
                generateId,
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'Custom Filter Field Fragment Content',
                anchor: 'testAnchor',
                property: 'testProperty',
                required: false,
                position: {
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Select selectedKey="{testProperty}"/></core:FragmentDefinition>',
                    name: 'CustomFilterFieldFragmentContent'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFilterFieldData
                },
                fs
            );

            // Check that fragment file was created
            const expectedFragmentPath = join(
                basePath,
                'webapp/ext/fragment/CustomFilterFieldFragmentContent.fragment.xml'
            );
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            // For CustomFilterField, the template is used, not the content property
            expect(customFilterFieldData.embededFragment?.content).toBeDefined();

            // Check fragment file content
            const fragmentContent = fs.read(expectedFragmentPath);
            expect(fragmentContent).toContain('ComboBox');
            expect(fragmentContent).toContain('<core:FragmentDefinition');
            expect(fragmentContent).toContain('Item1'); // Template has Item1, Item2, Item3

            await writeFilesForDebugging(fs);
        });

        test('generate CustomFilterField with all optional properties', async () => {
            const basePath = join(testAppPath, 'generate-custom-filter-field-all-properties');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customFilterFieldData: CustomFilterField = {
                id: 'testCustomFilterFieldAllProps',
                generateId,
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'Custom Filter Field All Properties',
                anchor: 'existingFilterField',
                property: 'MyEntity/MyProperty',
                required: true,
                filterFieldKey: 'customKey123',
                position: {
                    placement: Placement.Before
                },
                embededFragment: {
                    folder: 'ext/customfilter',
                    typescript: true,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><RangeSlider value="{MyEntity/MyProperty}"/></core:FragmentDefinition>',
                    name: 'AllPropertiesFilterField'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFilterFieldData
                },
                fs
            );

            // Check that fragment file was created
            const expectedFragmentPath = join(
                basePath,
                'webapp/ext/customfilter/AllPropertiesFilterField.fragment.xml'
            );
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            // Check fragment file content
            const fragmentContent = fs.read(expectedFragmentPath);
            expect(fragmentContent).toContain('ComboBox');
            expect(fragmentContent).toContain('Item1'); // Template has Item1, Item2, Item3

            // check original xml view contains the proper reference
            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toContain('my.test.App.ext.customfilter.AllPropertiesFilterField');

            // Check that the generated view.xml contains the filterFieldKey
            expect(viewContent).toContain('customKey123');

            await writeFilesForDebugging(fs);
        });

        test('generate CustomFilterField with minimal required properties', async () => {
            const basePath = join(testAppPath, 'generate-custom-filter-field-minimal');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customFilterFieldData: CustomFilterField = {
                id: 'minimalCustomFilterField',
                generateId,
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'Minimal Filter Field',
                anchor: 'someAnchor',
                property: 'SimpleProperty',
                required: false,
                position: {
                    placement: Placement.After
                },
                embededFragment: {
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Input/></core:FragmentDefinition>',
                    name: 'MinimalFilterField'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFilterFieldData
                },
                fs
            );

            // Check that fragment file was created in default location
            const expectedFragmentPath = join(
                basePath,
                'webapp/ext/minimalFilterField/MinimalFilterField.fragment.xml'
            );
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            // Check fragment file content
            const fragmentContent = fs.read(expectedFragmentPath);
            expect(fragmentContent).toContain('ComboBox');

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-custom-filter-field-minimal');
            await writeFilesForDebugging(fs);
        });

        test('generate CustomFilterField with eventHandler set to true', async () => {
            const basePath = join(testAppPath, 'generate-custom-filter-field-with-event-handler');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            const customFilterFieldData: CustomFilterField = {
                id: 'customFilterFieldWithEventHandler',
                generateId,
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'Filter Field With Event Handler',
                anchor: 'someAnchor',
                property: 'TestProperty',
                required: true,
                filterFieldKey: 'eventHandlerKey',
                position: {
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Input/></core:FragmentDefinition>',
                    name: 'EventHandlerFilterField',
                    eventHandler: true // This will create a new event handler
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFilterFieldData
                },
                fs
            );

            // Check that fragment file was created
            const expectedFragmentPath = join(basePath, 'webapp/ext/fragment/EventHandlerFilterField.fragment.xml');
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            // Check that a controller extension was created
            const expectedControllerPath = join(basePath, 'webapp/ext/fragment/EventHandlerFilterField.js');
            expect(fs.exists(expectedControllerPath)).toBe(true);

            // Check controller file content contains the event handler function
            const controllerContent = fs.read(expectedControllerPath);
            expect(controllerContent).toContain('onPress');
            expect(controllerContent).toContain('function(sValue)');
            expect(controllerContent).toContain('Filter');
            expect(controllerContent).toContain('TestProperty');

            // Check fragment file content
            const fragmentContent = fs.read(expectedFragmentPath);
            expect(fragmentContent).toContain('ComboBox');

            // Check that the view contains the generated filter field
            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toContain('my.test.App.ext.fragment.EventHandlerFilterField');
            expect(viewContent).toContain('eventHandlerKey');

            await writeFilesForDebugging(fs);
        });
    });

    describe('CustomFormField building block', () => {
        const testXmlViewContentWithForm = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:html="http://www.w3.org/1999/xhtml" controllerName="com.test.myApp.ext.main.Main"
    xmlns:macros="sap.fe.macros">
    <Page title="Main">
        <content>
            <macros:Form id="myForm" metaPath="@com.sap.vocabularies.UI.v1.FieldGroup#General">
            </macros:Form>
        </content>
    </Page>
</mvc:View>`;

        const testXmlViewContentWithFormFields = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:html="http://www.w3.org/1999/xhtml" controllerName="com.test.myApp.ext.main.Main"
    xmlns:macros="sap.fe.macros">
    <Page title="Main">
        <content>
            <macros:Form id="myForm" metaPath="@com.sap.vocabularies.UI.v1.FieldGroup#General">
                <macros:fields>
                    <macros:FormElement label="Existing Field" />
                </macros:fields>
            </macros:Form>
        </content>
    </Page>
</mvc:View>`;

        test('generate CustomFormField with macros:fields aggregation', async () => {
            const basePath = join(testAppPath, 'generate-custom-form-field-with-fields');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Form`;
            const customFormFieldData: CustomFormField = {
                id: 'testCustomFormField',
                buildingBlockType: BuildingBlockType.CustomFormField,
                generateId,
                label: 'Custom Form Field',
                position: {
                    anchor: 'DataField::TestProperty',
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Input value="{testProperty}"/></core:FragmentDefinition>',
                    name: 'CustomFormField1'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithFormFields);

            await generateBuildingBlock<CustomFormField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFormFieldData
                },
                fs
            );

            // Check that fragment file was created
            const expectedFragmentPath = join(basePath, 'webapp/ext/fragment/CustomFormField1.fragment.xml');
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toMatchSnapshot('generate-custom-form-field-with-fields');
            expect(viewContent).toContain('FormElement');
            expect(viewContent).toContain('Custom Form Field');
            expect(viewContent).toContain('my.test.App.ext.fragment.CustomFormField1');
            expect(viewContent).toContain('anchor="DataField::TestProperty"');
            expect(viewContent).toContain('placement="After"');

            await writeFilesForDebugging(fs);
        });

        test('generate CustomFormField without macros:fields - inserts FormElement directly into Form', async () => {
            const basePath = join(testAppPath, 'generate-custom-form-field-without-fields');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Form`;
            const customFormFieldData: CustomFormField = {
                id: 'testCustomFormField2',
                buildingBlockType: BuildingBlockType.CustomFormField,
                generateId,
                label: 'Custom Form Field 2',
                position: {
                    anchor: 'DataField::AnotherProperty',
                    placement: Placement.Before
                },
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Text text="Custom"/></core:FragmentDefinition>',
                    name: 'CustomFormField2'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithForm);

            await generateBuildingBlock<CustomFormField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFormFieldData
                },
                fs
            );

            // Check that fragment file was created
            const expectedFragmentPath = join(basePath, 'webapp/ext/fragment/CustomFormField2.fragment.xml');
            expect(fs.exists(expectedFragmentPath)).toBe(true);

            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toMatchSnapshot('generate-custom-form-field-without-fields');
            expect(viewContent).not.toMatch(/<macros:fields>[\s\S]*<macros:FormElement/);
            expect(viewContent).toContain('<macros:FormElement');
            expect(viewContent).toContain('Custom Form Field 2');
            expect(viewContent).toContain('anchor="DataField::AnotherProperty"');
            expect(viewContent).toContain('placement="Before"');

            await writeFilesForDebugging(fs);
        });

        test('CustomFormField processor with wrong type throws error', () => {
            const mockFs = create(createStorage());

            const customFormFieldProcessor = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomFormField]!.processor;

            const wrongTypeBuildingBlock = {
                id: 'wrongType',
                buildingBlockType: BuildingBlockType.Chart,
                generateId,
                title: 'Wrong Type'
            };

            expect(() => {
                const context = {
                    fs: mockFs,
                    viewPath: '/mock/path'
                };
                customFormFieldProcessor(wrongTypeBuildingBlock, context);
            }).toThrow('Expected CustomFormField building block data');
        });

        test('CustomFormField processor throws when embededFragment is missing', () => {
            const mockFs = create(createStorage());
            const customFormFieldProcessor = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomFormField]!.processor;

            const buildingBlock = {
                id: 'noFragment',
                buildingBlockType: BuildingBlockType.CustomFormField,
                generateId,
                label: 'Missing Fragment'
            } as unknown as CustomFormField;

            expect(() => {
                customFormFieldProcessor(buildingBlock, { fs: mockFs, viewPath: '/mock/path' });
            }).toThrow('EmbeddedFragment is required for CustomFormField');
        });

        test('CustomFormField with eventHandler creates handler file', async () => {
            const basePath = join(testAppPath, 'generate-custom-form-field-event-handler');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Form`;
            const customFormFieldData: CustomFormField = {
                id: 'testCustomFormFieldEH',
                buildingBlockType: BuildingBlockType.CustomFormField,
                generateId,
                label: 'Form Field With Handler',
                position: {
                    anchor: 'DataField::TestProperty',
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content: '',
                    name: 'CustomFormFieldEH',
                    eventHandler: true
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithFormFields);

            await generateBuildingBlock<CustomFormField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFormFieldData
                },
                fs
            );

            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toContain('FormElement');
            expect(viewContent).toContain('Form Field With Handler');

            const handlerFilePath = join(
                basePath,
                'webapp',
                customFormFieldData.embededFragment.folder!,
                `${customFormFieldData.embededFragment.name}.js`
            );
            expect(fs.exists(handlerFilePath)).toBe(true);
            expect(fs.read(handlerFilePath)).toContain('onPress');

            await writeFilesForDebugging(fs);
        });

        test('CustomFormField preserves existing fragment content', async () => {
            const basePath = join(testAppPath, 'generate-custom-form-field-preserve-content');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']/macros:Form`;
            const existingContent =
                '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Input value="{myProp}"/></core:FragmentDefinition>';
            const customFormFieldData: CustomFormField = {
                id: 'testCustomFormFieldContent',
                buildingBlockType: BuildingBlockType.CustomFormField,
                generateId,
                label: 'Form Field Preserve Content',
                position: {
                    anchor: 'DataField::TestProperty',
                    placement: Placement.After
                },
                embededFragment: {
                    folder: 'ext/fragment',
                    typescript: false,
                    content: existingContent,
                    name: 'CustomFormFieldContent'
                }
            };

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContentWithFormFields);

            await generateBuildingBlock<CustomFormField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: aggregationPath,
                    buildingBlockData: customFormFieldData
                },
                fs
            );

            // Verify fragment file was created with original content, not overwritten with default
            const expectedFragmentPath = join(basePath, 'webapp/ext/fragment/CustomFormFieldContent.fragment.xml');
            expect(fs.exists(expectedFragmentPath)).toBe(true);
            const fragmentContent = fs.read(expectedFragmentPath);
            expect(fragmentContent).toContain('<Input value="{myProp}"');

            await writeFilesForDebugging(fs);
        });
    });

    describe('Building Block Configuration and Type Safety', () => {
        test('BUILDING_BLOCK_CONFIG export contains correct configuration', () => {
            // Test CustomColumn configuration
            const customColumnConfig = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomColumn]!;
            expect(customColumnConfig).toBeDefined();
            expect(customColumnConfig.aggregationConfig.aggregationName).toBe('columns');
            expect(customColumnConfig.aggregationConfig.elementName).toBe('Column');
            expect(customColumnConfig.templateFile).toBe('common/Fragment.xml');
            expect(customColumnConfig.namespace.uri).toBe('sap.fe.macros.table');
            expect(customColumnConfig.namespace.prefix).toBe('macrosTable');
            // expect(customColumnConfig.resultPropertyName).toBe('hasTableColumns');
            expect(typeof customColumnConfig.processor).toBe('function');

            // Test CustomFilterField configuration
            const customFilterFieldConfig = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomFilterField]!;
            expect(customFilterFieldConfig).toBeDefined();
            expect(customFilterFieldConfig.aggregationConfig.aggregationName).toBe('filterFields');
            expect(customFilterFieldConfig.aggregationConfig.elementName).toBe('FilterField');
            expect(customFilterFieldConfig.templateFile).toBe('filter/fragment.xml');
            expect(customFilterFieldConfig.namespace.uri).toBe('sap.fe.macros.filterBar');
            expect(customFilterFieldConfig.namespace.prefix).toBe('macros');
            expect(typeof customFilterFieldConfig.processor).toBe('function');

            // Test CustomFormField configuration
            const customFormFieldConfig = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomFormField]!;
            expect(customFormFieldConfig).toBeDefined();
            expect(customFormFieldConfig.aggregationConfig.aggregationName).toBe('fields');
            expect(customFormFieldConfig.aggregationConfig.elementName).toBe('FormElement');
            expect(customFormFieldConfig.templateFile).toBe('common/Fragment.xml');
            expect(customFormFieldConfig.namespace.uri).toBe('sap.fe.macros');
            expect(customFormFieldConfig.namespace.prefix).toBe('macros');
            expect(typeof customFormFieldConfig.processor).toBe('function');
        });

        test('processor function type validation - CustomColumn with wrong type throws error', async () => {
            const mockFs = create(createStorage());

            const customColumnProcessor = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomColumn]!.processor;
            const mockConfig = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomColumn]!;

            // Create a building block with wrong type
            const wrongTypeBuildingBlock = {
                id: 'wrongType',
                buildingBlockType: BuildingBlockType.FilterBar, // Wrong type for CustomColumn processor
                generateId,
                label: 'Wrong Type'
            };

            // Should throw error when processor is called with wrong type
            expect(() => {
                const context = {
                    fs: mockFs,
                    viewPath: '/mock/path'
                };
                customColumnProcessor(wrongTypeBuildingBlock, context);
                //customColumnProcessor(wrongTypeBuildingBlock, mockFs, '/mock/path', mockConfig);
            }).toThrow('Expected CustomColumn building block data');
        });

        test('processor function type validation - CustomFilterField with wrong type throws error', async () => {
            const mockFs = create(createStorage());

            const customFilterFieldProcessor = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomFilterField]!.processor;
            const mockConfig = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomFilterField]!;

            // Create a building block with wrong type
            const wrongTypeBuildingBlock = {
                id: 'wrongType',
                buildingBlockType: BuildingBlockType.Chart, // Wrong type for CustomFilterField processor
                generateId,
                title: 'Wrong Type'
            };

            // Should throw error when processor is called with wrong type
            expect(() => {
                const context = {
                    fs: mockFs,
                    viewPath: '/mock/path'
                };
                customFilterFieldProcessor(wrongTypeBuildingBlock, context);
            }).toThrow('Expected CustomFilterField building block data');
        });

        test('CustomFilterField processor throws error when embededFragment is missing', async () => {
            const mockFs = create(createStorage());

            const customFilterFieldProcessor = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomFilterField]!.processor;
            const mockConfig = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomFilterField]!;

            // Create a valid CustomFilterField building block
            const customFilterFieldData = {
                id: 'testCustomFilterField',
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'Test Filter Field',
                anchor: 'testAnchor',
                generateId,
                property: 'testProperty',
                required: false
            };

            // Should throw error when processor is called without embededFragment
            expect(() => {
                const context = {
                    fs: mockFs,
                    viewPath: '/mock/path'
                };
                customFilterFieldProcessor(customFilterFieldData, context);
            }).toThrow('EmbeddedFragment is required for CustomFilterField');
        });

        test('CustomColumn processor works correctly with valid CustomColumn data', async () => {
            const mockFs = create(createStorage());

            const customColumnProcessor = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomColumn]!.processor;
            const mockConfig = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomColumn]!;

            // Create a valid CustomColumn building block
            const customColumnData: CustomColumn = {
                id: 'testCustomColumn',
                buildingBlockType: BuildingBlockType.CustomColumn,
                title: 'Test Column',
                generateId,
                embededFragment: {
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Text text="Test"/></core:FragmentDefinition>',
                    name: 'TestColumn'
                }
            };

            // Mock the template file
            const templatePath = join(__dirname, '../../src/templates/common/Fragment.xml');
            mockFs.write(templatePath, '<core:FragmentDefinition><Text text="Template"/></core:FragmentDefinition>');

            // Should not throw error and should process correctly
            expect(() => {
                const context = {
                    fs: mockFs,
                    viewPath: '/mock/path/fragment.xml'
                };
                customColumnProcessor(customColumnData, context);
            }).not.toThrow();

            // Verify that content was set
            expect(customColumnData.embededFragment?.content).toBeDefined();
        });

        test('CustomFilterField processor works correctly with valid data and embeddedFragment', async () => {
            const mockFs = create(createStorage());

            const customFilterFieldProcessor = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomFilterField]!.processor;
            const mockConfig = BUILDING_BLOCK_CONFIG[BuildingBlockType.CustomFilterField]!;

            // Create a valid CustomFilterField building block
            const customFilterFieldData: CustomFilterField = {
                id: 'testCustomFilterField',
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'Test Filter Field',
                anchor: 'testAnchor',
                generateId,
                property: 'testProperty',
                required: false,
                filterFieldKey: 'testKey',
                position: { placement: Placement.After },
                embededFragment: {
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Input/></core:FragmentDefinition>',
                    name: 'TestFilterField'
                }
            };

            // Create mock embedded fragment data
            const mockEmbeddedFragment = {
                ns: 'test.namespace',
                name: 'TestFilterField',
                path: 'ext/fragment',
                typescript: false,
                content:
                    '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core"><Input/></core:FragmentDefinition>'
            };

            // Mock the template file
            const templatePath = join(__dirname, '../../src/templates/filter/fragment.xml');
            mockFs.write(templatePath, '<core:FragmentDefinition><Input/></core:FragmentDefinition>');

            // Should not throw error and should process correctly
            expect(() => {
                const context = {
                    fs: mockFs,
                    viewPath: '/mock/path/fragment.xml',
                    embeddedFragment: mockEmbeddedFragment
                };
                customFilterFieldProcessor(customFilterFieldData, context);
            }).not.toThrow();
        });

        test('BuildingBlockTemplateConfig interface ensures type safety', () => {
            // Verify that all configurations have the correct structure
            Object.values(BUILDING_BLOCK_CONFIG).forEach((config) => {
                if (config) {
                    expect(config).toHaveProperty('aggregationConfig');
                    expect(config.aggregationConfig).toHaveProperty('aggregationName');
                    expect(config.aggregationConfig).toHaveProperty('elementName');
                    expect(config).toHaveProperty('namespace');
                    expect(config.namespace).toHaveProperty('uri');
                    expect(config.namespace).toHaveProperty('prefix');
                    expect(config).toHaveProperty('processor');
                    expect(typeof config.processor).toBe('function');

                    // Verify processor function signature by checking its length (parameter count)
                    // processor(buildingBlockData, fs, viewPath, config, embeddedFragment?)
                    expect(config.processor.length).toBe(2);
                }
            });
        });
    });

    describe('updateAggregationPath', () => {
        test('detects explicit aggregation (filterFields) in target FilterBar', async () => {
            const basePath = join(testAppPath, 'update-aggregation-explicit');
            const xmlContent = `<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns:macros="sap.fe.macros" xmlns:core="sap.ui.core">
    <macros:FilterBar id="FilterBar1">
        <macros:filterFields>
            <macros:FilterField id="existingField"/>
        </macros:filterFields>
    </macros:FilterBar>
    <macros:FilterBar id="FilterBar2"/>
</mvc:View>`;

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), xmlContent);

            const buildingBlockData: CustomFilterField = {
                id: 'newField',
                buildingBlockType: BuildingBlockType.CustomFilterField,
                generateId,
                label: 'New Field',
                anchor: 'existingField',
                property: 'testProperty',
                required: false,
                filterFieldKey: 'newFieldKey',
                position: { placement: Placement.After },
                embededFragment: {
                    name: 'TestFragment',
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m"><Input /></core:FragmentDefinition>'
                }
            };

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: "//*[@id='FilterBar1']",
                    buildingBlockData
                },
                fs
            );

            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toMatchSnapshot();
            await writeFilesForDebugging(fs);
        });

        test('detects default aggregation when no explicit filterFields element exists', async () => {
            const basePath = join(testAppPath, 'update-aggregation-default');
            const xmlContent = `<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns:macros="sap.fe.macros" xmlns:core="sap.ui.core">
    <macros:FilterBar id="FilterBar1">
        <macros:FilterField id="existingField"/>
    </macros:FilterBar>
    <macros:FilterBar id="FilterBar2"/>
</mvc:View>`;

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), xmlContent);

            const buildingBlockData: CustomFilterField = {
                id: 'newField',
                generateId,
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'New Field',
                anchor: 'existingField',
                property: 'testProperty',
                required: false,
                filterFieldKey: 'newFieldKey',
                position: { placement: Placement.After },
                embededFragment: {
                    name: 'TestFragment',
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m"><Input /></core:FragmentDefinition>'
                }
            };

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: "//*[@id='FilterBar1']",
                    buildingBlockData
                },
                fs
            );

            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toMatchSnapshot();
            await writeFilesForDebugging(fs);
        });

        test('scopes aggregation search to target FilterBar when multiple FilterBars exist', async () => {
            const basePath = join(testAppPath, 'multiple-filterbars');
            const xmlContent = `<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns:macros="sap.fe.macros" xmlns:core="sap.ui.core">
    <macros:FilterBar id="FilterBar1">
        <macros:filterFields>
            <macros:FilterField id="field1"/>
        </macros:filterFields>
    </macros:FilterBar>
    <macros:FilterBar id="FilterBar2">
        <macros:filterFields>
            <macros:FilterField id="field2"/>
        </macros:filterFields>
    </macros:FilterBar>
</mvc:View>`;

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), xmlContent);

            const buildingBlockDataForFilterBar2: CustomFilterField = {
                id: 'newFieldInBar2',
                generateId,
                buildingBlockType: BuildingBlockType.CustomFilterField,
                label: 'New Field in Bar 2',
                anchor: 'field2',
                property: 'testProperty',
                required: false,
                filterFieldKey: 'newFieldKey',
                position: { placement: Placement.After },
                embededFragment: {
                    name: 'TestFragment',
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m"><Input /></core:FragmentDefinition>'
                }
            };

            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: "//*[@id='FilterBar2']",
                    buildingBlockData: buildingBlockDataForFilterBar2
                },
                fs
            );

            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toMatchSnapshot();
            await writeFilesForDebugging(fs);
        });

        test('scopes aggregation search to target Table when multiple Tables exist', async () => {
            const basePath = join(testAppPath, 'multiple-tables');
            const xmlContent = `<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns:macros="sap.fe.macros" xmlns:core="sap.ui.core">
    <macros:Table id="Table1">
        <macros:Column id="column1"/>
    </macros:Table>
    <macros:Table id="Table2">
        <macros:Column id="column2"/>
    </macros:Table>
</mvc:View>`;

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), xmlContent);

            const buildingBlockDataForTable2: CustomColumn = {
                id: 'newColumnInTable2',
                buildingBlockType: BuildingBlockType.CustomColumn,
                generateId,
                title: 'New Column in Table 2',
                position: { placement: Placement.After },
                embededFragment: {
                    name: 'TestColumnFragment',
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m"><Text text="Sample" /></core:FragmentDefinition>'
                }
            };

            await generateBuildingBlock<CustomColumn>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: "//*[@id='Table2']",
                    buildingBlockData: buildingBlockDataForTable2
                },
                fs
            );

            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toMatchSnapshot();
            await writeFilesForDebugging(fs);
        });

        test('does not incorrectly detect filterFields from other FilterBar', async () => {
            const basePath = join(testAppPath, 'filterbar-scoping-bug');

            // FilterBar1 has explicit filterFields, FilterBar2 does not
            const xmlContent = `<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns:macros="sap.fe.macros" xmlns:core="sap.ui.core">
    <macros:FilterBar id="FilterBar1">
        <macros:filterFields>
            <macros:FilterField id="field1"/>
        </macros:filterFields>
    </macros:FilterBar>
    <macros:FilterBar id="FilterBar2">
        <macros:FilterField id="field2"/>
    </macros:FilterBar>
</mvc:View>`;

            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), xmlContent);

            const buildingBlockData: CustomFilterField = {
                id: 'newFieldInBar2',
                buildingBlockType: BuildingBlockType.CustomFilterField,
                generateId,
                label: 'New Field',
                anchor: 'field2',
                property: 'testProperty',
                required: false,
                filterFieldKey: 'newFieldKey',
                position: { placement: Placement.After },
                embededFragment: {
                    name: 'TestFragment',
                    folder: 'ext/fragment',
                    typescript: false,
                    content:
                        '<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m"><Input /></core:FragmentDefinition>'
                }
            };

            // Targeting FilterBar2 which uses default aggregation
            await generateBuildingBlock<CustomFilterField>(
                basePath,
                {
                    viewOrFragmentPath: xmlViewFilePath,
                    aggregationPath: "//*[@id='FilterBar2']",
                    buildingBlockData
                },
                fs
            );

            const viewContent = fs.read(join(basePath, xmlViewFilePath));
            expect(viewContent).toMatchSnapshot();
            await writeFilesForDebugging(fs);
        });
    });

    describe('generateBuildingBlockAggregation', () => {
        const pageViewContent = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="pageTitle">
    </macros:Page>
</mvc:View>`;

        it('appends aggregation without id attribute on wrapper element', async () => {
            const basePath = join(testAppPath, 'page-bb-agg');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
            fs.write(join(basePath, xmlViewFilePath), pageViewContent);

            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'footer'
                },
                fs
            );

            const output = result.read(join(basePath, xmlViewFilePath));
            expect(output).toContain('<macros:footer>');
            expect(output).not.toContain('id="footer"');
        });

        it('does not append duplicate aggregation when it already exists in view', async () => {
            const basePath = join(testAppPath, 'page-bb-agg-dup');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
            const viewWithExistingId = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="pageTitle">
        <macros:footer id="footer"><OverflowToolbar /></macros:footer>
    </macros:Page>
</mvc:View>`;
            fs.write(join(basePath, xmlViewFilePath), viewWithExistingId);
            findFilesByExtensionMock.mockResolvedValue([join(basePath, xmlViewFilePath)]);

            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'footer'
                },
                fs
            );

            const output = result.read(join(basePath, xmlViewFilePath));
            expect(output).toMatchSnapshot();
            expect(output).not.toContain('id="footer1"');
        });

        it('does not append duplicate breadcrumbs aggregation when it already exists in view', async () => {
            const basePath = join(testAppPath, 'page-bb-agg-dup-breadcrumbs');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
            const viewWithBreadcrumbs = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="pageTitle">
        <macros:breadcrumbs><Breadcrumbs /></macros:breadcrumbs>
    </macros:Page>
</mvc:View>`;
            fs.write(join(basePath, xmlViewFilePath), viewWithBreadcrumbs);
            findFilesByExtensionMock.mockResolvedValue([join(basePath, xmlViewFilePath)]);

            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'breadcrumbs'
                },
                fs
            );

            const output = result.read(join(basePath, xmlViewFilePath));
            expect(output).toMatchSnapshot();
        });

        it('appends children inside existing navigationActions container on second add', async () => {
            const basePath = join(testAppPath, 'page-bb-agg-multi-nav');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
            const viewWithNav = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="pageTitle">
        <macros:navigationActions><Button id="navigationActions_button" icon="sap-icon://full-screen" type="Transparent" /></macros:navigationActions>
    </macros:Page>
</mvc:View>`;
            fs.write(join(basePath, xmlViewFilePath), viewWithNav);
            findFilesByExtensionMock.mockResolvedValue([join(basePath, xmlViewFilePath)]);

            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'navigationActions'
                },
                fs
            );

            const output = result.read(join(basePath, xmlViewFilePath));
            // ONE container only — children are appended inside
            expect(output).toMatchSnapshot();
        });

        it('appends children inside existing titleContent container on second add', async () => {
            const basePath = join(testAppPath, 'page-bb-agg-multi-title');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
            const viewWithTitle = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="pageTitle">
        <macros:titleContent><GenericTag id="titleContent_genericTag" text="Status" /></macros:titleContent>
    </macros:Page>
</mvc:View>`;
            fs.write(join(basePath, xmlViewFilePath), viewWithTitle);
            findFilesByExtensionMock.mockResolvedValue([join(basePath, xmlViewFilePath)]);

            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'titleContent'
                },
                fs
            );

            const output = result.read(join(basePath, xmlViewFilePath));
            expect(output).toMatchSnapshot();
        });

        it('appends children inside existing actions container on second add', async () => {
            const basePath = join(testAppPath, 'page-bb-agg-multi-actions');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
            const viewWithActions = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="pageTitle">
        <macros:actions>
            <Button id="actions_button" text="Action 1" press=".onActionsClickAction1" type="Ghost"/>
            <Button id="actions_button1" text="Action 2" press=".onActionsClickAction2" type="Ghost"/>
        </macros:actions>
    </macros:Page>
</mvc:View>`;
            fs.write(join(basePath, xmlViewFilePath), viewWithActions);
            findFilesByExtensionMock.mockResolvedValue([join(basePath, xmlViewFilePath)]);

            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'actions'
                },
                fs
            );

            const output = result.read(join(basePath, xmlViewFilePath));
            expect(output).toMatchSnapshot();
        });

        it('appends children inside existing headerContent container on second add', async () => {
            const basePath = join(testAppPath, 'page-bb-agg-multi-header');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
            const viewWithHeader = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="pageTitle">
        <macros:headerContent><VBox id="headerContent_vbox"><Title id="headerContent_title" text="Page Title" /></VBox></macros:headerContent>
    </macros:Page>
</mvc:View>`;
            fs.write(join(basePath, xmlViewFilePath), viewWithHeader);
            findFilesByExtensionMock.mockResolvedValue([join(basePath, xmlViewFilePath)]);

            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'headerContent'
                },
                fs
            );

            const output = result.read(join(basePath, xmlViewFilePath));
            expect(output).toMatchSnapshot();
        });

        it('reorders existing aggregations into canonical PAGE_AGGREGATIONS order', async () => {
            // Start with aggregations in wrong order: footer, actions, navigationActions
            const basePath = join(testAppPath, 'page-bb-agg-sort');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
            const viewOutOfOrder = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="pageTitle">
        <macros:footer id="footer"><OverflowToolbar /></macros:footer>
        <macros:actions id="actions"><Button text="Act" /></macros:actions>
    </macros:Page>
</mvc:View>`;
            fs.write(join(basePath, xmlViewFilePath), viewOutOfOrder);

            // Adding navigationActions (index 1) should trigger a full sort
            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'navigationActions'
                },
                fs
            );

            const output = result.read(join(basePath, xmlViewFilePath));
            const navPos = output.indexOf('macros:navigationActions');
            const actPos = output.indexOf('macros:actions');
            const footPos = output.indexOf('macros:footer');
            expect(navPos).toBeLessThan(actPos);
            expect(actPos).toBeLessThan(footPos);
        });

        it('adds template comment as first child when Page has no existing aggregations', async () => {
            const basePath = join(testAppPath, 'page-bb-agg-comment');
            fs.write(join(basePath, xmlViewFilePath), pageViewContent);

            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'items'
                },
                fs
            );

            const output = result.read(join(basePath, xmlViewFilePath));
            expect(output).toContain('This is a sample template, event handlers should be added for implementation');
            // Comment should appear before the aggregation element
            const commentPos = output.indexOf('This is a sample template');
            const itemsPos = output.indexOf('macros:items');
            expect(commentPos).toBeLessThan(itemsPos);
        });

        it('does not add template comment when Page already has aggregation children', async () => {
            const basePath = join(testAppPath, 'page-bb-agg-no-comment');
            const viewWithExisting = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="pageTitle">
        <macros:footer id="footer"><OverflowToolbar /></macros:footer>
    </macros:Page>
</mvc:View>`;
            fs.write(join(basePath, xmlViewFilePath), viewWithExisting);

            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'items'
                },
                fs
            );

            const output = result.read(join(basePath, xmlViewFilePath));
            // Comment should not be added again if children already exist
            expect(output.split('This is a sample template').length - 1).toBeLessThanOrEqual(1);
        });

        it('preserves template comment when reordering aggregations', async () => {
            const basePath = join(testAppPath, 'page-bb-agg-sort-comment');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
            const viewWithComment = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="pageTitle">
        <!--This is a sample template, event handlers should be added for implementation-->
        <macros:footer id="footer"><OverflowToolbar /></macros:footer>
        <macros:actions id="actions"><Button text="Act" /></macros:actions>
    </macros:Page>
</mvc:View>`;
            fs.write(join(basePath, xmlViewFilePath), viewWithComment);

            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'navigationActions'
                },
                fs
            );

            const output = result.read(join(basePath, xmlViewFilePath));
            expect(output).toContain('This is a sample template, event handlers should be added for implementation');
            // Comment should remain before all aggregation elements
            const commentPos = output.indexOf('This is a sample template');
            const navPos = output.indexOf('macros:navigationActions');
            expect(commentPos).toBeLessThan(navPos);
        });

        it('wraps loose building blocks into macros:items when adding a named aggregation', async () => {
            const basePath = join(testAppPath, 'page-bb-agg-wrap-loose');
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145));
            // View has a bare macros:Form under macros:Page — no macros:items wrapper yet
            fs.write(
                join(basePath, xmlViewFilePath),
                `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="cp" description="cp">
        <macros:Form id="Form" metaPath="@com.sap.vocabularies.UI.v1.FieldGroup#formMacro" title="ff"/>
    </macros:Page>
</mvc:View>`
            );

            const result = await generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.Page,
                    aggregationName: 'breadcrumbs'
                },
                fs
            );

            expect(result.read(join(basePath, xmlViewFilePath))).toMatchSnapshot('page-bb-agg-wraps-loose-into-items');
        });
    });

    describe('KPITag building block', () => {
        test('generate KPITag building block with number only', async () => {
            const basePath = join(testAppPath, 'generate-kpitag-number-only');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            const buildingBlockData: KPITag = {
                id: 'testKPITag',
                generateId,
                buildingBlockType: BuildingBlockType.KPITag,
                number: '{TotalPrice}'
            };

            await generateBuildingBlock<KPITag>(
                basePath,
                { viewOrFragmentPath: xmlViewFilePath, aggregationPath, buildingBlockData },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-kpitag-number-only');
            await writeFilesForDebugging(fs);
        });

        test('generate KPITag building block with number and unit', async () => {
            const basePath = join(testAppPath, 'generate-kpitag-number-unit');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            const buildingBlockData: KPITag = {
                id: 'testKPITag',
                generateId,
                buildingBlockType: BuildingBlockType.KPITag,
                number: '{TotalPrice}',
                unit: '{CurrencyCode_code}'
            };

            await generateBuildingBlock<KPITag>(
                basePath,
                { viewOrFragmentPath: xmlViewFilePath, aggregationPath, buildingBlockData },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-kpitag-number-unit');
            await writeFilesForDebugging(fs);
        });

        test('generate KPITag building block with all properties', async () => {
            const basePath = join(testAppPath, 'generate-kpitag-all-properties');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            const buildingBlockData: KPITag = {
                id: 'testKPITag',
                generateId,
                buildingBlockType: BuildingBlockType.KPITag,
                number: '{TotalPrice}',
                unit: '{CurrencyCode_code}',
                status: 'Success'
            };

            await generateBuildingBlock<KPITag>(
                basePath,
                { viewOrFragmentPath: xmlViewFilePath, aggregationPath, buildingBlockData },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-kpitag-all-properties');
            await writeFilesForDebugging(fs);
        });

        test('generate KPITag building block with status None omitted from XML', async () => {
            const basePath = join(testAppPath, 'generate-kpitag-status-none');
            const aggregationPath = `/mvc:View/*[local-name()='Page']/*[local-name()='content']`;
            fs.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
            fs.write(join(basePath, xmlViewFilePath), testXmlViewContent);

            const buildingBlockData: KPITag = {
                id: 'testKPITag',
                generateId,
                buildingBlockType: BuildingBlockType.KPITag,
                number: '{TotalPrice}',
                status: 'None'
            };

            await generateBuildingBlock<KPITag>(
                basePath,
                { viewOrFragmentPath: xmlViewFilePath, aggregationPath, buildingBlockData },
                fs
            );

            expect(fs.dump(testAppPath)).toMatchSnapshot('generate-kpitag-status-none');
            await writeFilesForDebugging(fs);
        });
    });
});

describe('resolveAggregationPath', () => {
    test('leaves prefixed steps unchanged', () => {
        expect(resolveAggregationPath('/mvc:View/macros:Page/macros:items')).toBe('/mvc:View/macros:Page/macros:items');
    });

    test('rewrites unprefixed steps to local-name() predicates', () => {
        expect(resolveAggregationPath('/mvc:View/macros:Page/macros:items/IconTabBar/items/IconTabFilter')).toBe(
            "/mvc:View/macros:Page/macros:items/*[local-name()='IconTabBar']/*[local-name()='items']/*[local-name()='IconTabFilter']"
        );
    });

    test('handles mixed prefixed and unprefixed steps', () => {
        expect(resolveAggregationPath('/mvc:View/Toolbar/macros:Table')).toBe(
            "/mvc:View/*[local-name()='Toolbar']/macros:Table"
        );
    });

    test('handles a single unprefixed step', () => {
        expect(resolveAggregationPath('/View')).toBe("/*[local-name()='View']");
    });

    test('returns empty string unchanged', () => {
        expect(resolveAggregationPath('')).toBe('');
    });

    test('is idempotent on already-rewritten paths', () => {
        const path = "/mvc:View/*[local-name()='IconTabBar']";
        expect(resolveAggregationPath(path)).toBe(path);
    });

    test('handles steps with hyphens and dots (valid XPath names)', () => {
        expect(resolveAggregationPath('/mvc:View/my-element.1')).toBe("/mvc:View/*[local-name()='my-element.1']");
    });
});

describe('getPageAggregationNames', () => {
    test('returns undefined for non-Page building block types', () => {
        expect(getPageAggregationNames({ buildingBlockType: BuildingBlockType.FilterBar } as never)).toBeUndefined();
        expect(getPageAggregationNames({ buildingBlockType: BuildingBlockType.Chart } as never)).toBeUndefined();
        expect(getPageAggregationNames({ buildingBlockType: BuildingBlockType.Table } as never)).toBeUndefined();
    });

    test('returns undefined for Page building block without full template type', () => {
        expect(getPageAggregationNames({ buildingBlockType: BuildingBlockType.Page } as never)).toBeUndefined();
    });

    test('returns aggregation names array for Page building block with full template type', () => {
        const result = getPageAggregationNames({
            buildingBlockType: BuildingBlockType.Page,
            templateType: 'full'
        } as never);
        expect(Array.isArray(result)).toBe(true);
        expect(result!.length).toBeGreaterThan(0);
    });
});

describe('sortPageAggregationChildren', () => {
    async function makePageElement(innerXml: string): Promise<{ pageElement: XmldomElement }> {
        const { DOMParser } = await import('@xmldom/xmldom');
        const doc = new DOMParser().parseFromString(
            `<macros:Page xmlns:macros="sap.fe.macros" xmlns="sap.m">${innerXml}</macros:Page>`,
            'text/xml'
        );
        return { pageElement: doc.documentElement! };
    }

    test('preserves trailing comments (comments after last element)', async () => {
        const { pageElement } = await makePageElement(
            `<macros:items xmlns:macros="sap.fe.macros" /><macros:actions xmlns:macros="sap.fe.macros" /><!--trailing comment-->`
        );
        sortPageAggregationChildren(pageElement as never);
        const serialized = pageElement.toString();
        expect(serialized).toContain('trailing comment');
    });

    test('keeps inline comments attached to their following element after reordering', async () => {
        const { pageElement } = await makePageElement(
            `<macros:items xmlns:macros="sap.fe.macros" /><!--before actions--><macros:actions xmlns:macros="sap.fe.macros" />`
        );
        sortPageAggregationChildren(pageElement as never);
        const serialized = pageElement.toString();
        // Comment should still be present; actions appears before items after sort (actions index=3, items index=5)
        expect(serialized).toContain('before actions');
        const itemsPos = serialized.indexOf('macros:items');
        const actionsPos = serialized.indexOf('macros:actions');
        expect(actionsPos).toBeLessThan(itemsPos);
    });

    test('preserves non-whitespace text nodes in the ordering', async () => {
        const { pageElement } = await makePageElement(
            `<macros:items xmlns:macros="sap.fe.macros" />someText<macros:actions xmlns:macros="sap.fe.macros" />`
        );
        sortPageAggregationChildren(pageElement as never);
        const serialized = pageElement.toString();
        expect(serialized).toContain('someText');
    });
});

describe('ensureMissingAggregation', () => {
    async function makeDocument(xml: string): Promise<XmldomDocument> {
        const { DOMParser } = await import('@xmldom/xmldom');
        return new DOMParser().parseFromString(xml, 'text/xml');
    }

    test('returns early when parent path does not resolve to any node', async () => {
        const doc = await makeDocument(
            `<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns:macros="sap.fe.macros"><macros:Page /></mvc:View>`
        );
        // Parent path /mvc:View/macros:Page/macros:NonExistent does not exist, so parent path
        // /mvc:View/macros:Page/macros:NonExistent/macros:missing has no resolvable parent.
        // ensureMissingAggregation should return without throwing.
        expect(() =>
            ensureMissingAggregation(doc as never, '/mvc:View/macros:Page/macros:nonExistent/macros:missing')
        ).not.toThrow();
        // macros:missing should NOT have been created since parent doesn't exist
        const result = doc.getElementsByTagNameNS('sap.fe.macros', 'missing');
        expect(result.length).toBe(0);
    });

    test('does not create element when aggregation path already exists', async () => {
        const doc = await makeDocument(
            `<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns:macros="sap.fe.macros"><macros:Page><macros:items /></macros:Page></mvc:View>`
        );
        // The element already exists — ensureMissingAggregation should be a no-op
        const countBefore = doc.getElementsByTagNameNS('sap.fe.macros', 'items').length;
        ensureMissingAggregation(doc as never, '/mvc:View/macros:Page/macros:items');
        expect(doc.getElementsByTagNameNS('sap.fe.macros', 'items').length).toBe(countBefore);
    });
});

describe('getSerializedFileContent with Page building block', () => {
    let fsLocal: Editor;
    let testAppPathLocal: string;
    let generateIdLocal: IdGeneratorFunction;
    const manifestFilePath = 'webapp/manifest.json';
    const xmlViewFilePath = 'webapp/ext/main/Main.view.xml';
    const __dirnameLocal = dirname(fileURLToPath(import.meta.url));

    const pageViewContent = `<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m"
    xmlns:macros="sap.fe.macros" controllerName="com.test.myApp.ext.main.Main">
    <macros:Page id="Page" title="pageTitle">
    </macros:Page>
</mvc:View>`;

    const testManifestV145Local = {
        ...testManifestContent,
        'sap.ui5': {
            ...testManifestContent['sap.ui5'],
            dependencies: {
                ...(testManifestContent['sap.ui5'] as Record<string, unknown>)?.['dependencies'],
                minUI5Version: '1.145.0'
            }
        }
    };

    beforeEach(() => {
        fsLocal = create(createStorage());
        generateIdLocal = jest.fn((baseId: string, validatedIds: string[] = []) => {
            if (!validatedIds.includes(baseId)) {
                return baseId;
            }
            let counter = 1;
            while (validatedIds.includes(`${baseId}${counter}`)) {
                counter++;
            }
            return `${baseId}${counter}`;
        });
        testAppPathLocal = join(__dirnameLocal, `../test-output/unit/building-block/page-serial-${Date.now()}`);
    });

    test('generates serialized content for Page building block with full template type', async () => {
        const basePath = join(testAppPathLocal, 'page-full-serial');
        fsLocal.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145Local));
        fsLocal.write(join(basePath, xmlViewFilePath), pageViewContent);

        const result = await getSerializedFileContent(
            basePath,
            {
                viewOrFragmentPath: xmlViewFilePath,
                aggregationPath: `/mvc:View/*[local-name()='Page']`,
                buildingBlockData: {
                    id: 'testPage',
                    buildingBlockType: BuildingBlockType.Page,
                    title: 'Test Page',
                    templateType: 'full',
                    generateId: generateIdLocal
                }
            },
            fsLocal
        );

        expect(result.viewOrFragmentPath).toBeDefined();
        expect(result.viewOrFragmentPath.content).toContain('macros:Page');
        expect(result.viewOrFragmentPath.filePathProps?.fileName).toBe('Main.view.xml');
    });

    test('generates serialized content for Page building block with full template type without viewOrFragmentPath', async () => {
        const basePath = join(testAppPathLocal, 'page-full-serial-no-view');
        fsLocal.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145Local));

        const result = await getSerializedFileContent(
            basePath,
            {
                viewOrFragmentPath: '',
                aggregationPath: `/mvc:View/*[local-name()='Page']`,
                buildingBlockData: {
                    id: 'testPage',
                    buildingBlockType: BuildingBlockType.Page,
                    title: 'Test Page',
                    templateType: 'full',
                    generateId: generateIdLocal
                }
            },
            fsLocal
        );

        expect(result.viewOrFragmentPath).toBeDefined();
        expect(result.viewOrFragmentPath.content).toContain('macros:Page');
        expect(result.viewOrFragmentPath.filePathProps?.fileName).toBeUndefined();
    });
});

describe('generateBuildingBlockAggregation error cases', () => {
    let fsLocal: Editor;
    let testAppPathLocal: string;
    const manifestFilePath = 'webapp/manifest.json';
    const xmlViewFilePath = 'webapp/ext/main/Main.view.xml';
    const __dirnameLocal = dirname(fileURLToPath(import.meta.url));

    const testManifestV145Local = {
        ...testManifestContent,
        'sap.ui5': {
            ...testManifestContent['sap.ui5'],
            dependencies: {
                ...(testManifestContent['sap.ui5'] as Record<string, unknown>)?.['dependencies'],
                minUI5Version: '1.145.0'
            }
        }
    };

    beforeEach(() => {
        fsLocal = create(createStorage());
        testAppPathLocal = join(__dirnameLocal, `../test-output/unit/building-block/agg-errors-${Date.now()}`);
    });

    test('throws when buildingBlockType is not Page', async () => {
        const basePath = join(testAppPathLocal, 'non-page-type');
        fsLocal.write(join(basePath, manifestFilePath), JSON.stringify(testManifestContent));
        fsLocal.write(join(basePath, xmlViewFilePath), `<mvc:View xmlns:mvc="sap.ui.core.mvc" />`);

        await expect(
            generateBuildingBlockAggregation(
                basePath,
                {
                    viewPath: xmlViewFilePath,
                    buildingBlockType: BuildingBlockType.FilterBar as never,
                    aggregationName: 'items'
                },
                fsLocal
            )
        ).rejects.toThrow(/unsupported building block type/);
    });

    test('throws when view does not contain a Page element', async () => {
        const basePath = join(testAppPathLocal, 'no-page-element');
        fsLocal.write(join(basePath, manifestFilePath), JSON.stringify(testManifestV145Local));
        // View without macros:Page
        fsLocal.write(
            join(basePath, xmlViewFilePath),
            `<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns:macros="sap.fe.macros"><Content /></mvc:View>`
        );

        await expect(
            generateBuildingBlockAggregation(
                basePath,
                { viewPath: xmlViewFilePath, buildingBlockType: BuildingBlockType.Page, aggregationName: 'items' },
                fsLocal
            )
        ).rejects.toThrow(/Page element.*not found/);
    });
});
