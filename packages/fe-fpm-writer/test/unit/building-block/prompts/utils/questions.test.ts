import { jest } from '@jest/globals';
import { UIAnnotationTerms } from '@sap-ux/vocabularies-types/vocabularies/UI';
import type { Answers, ChoiceOptions } from '@sap-ux/inquirer-common';
import { create as createStorage } from 'mem-fs';
import type { MemFsEditor as Editor } from 'mem-fs-editor';
import { create } from 'mem-fs-editor';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Project } from '@sap-ux/project-access';
import {
    bindingContextAbsolute,
    bindingContextRelative,
    BuildingBlockType
} from '../../../../../src/building-block/types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const mockGetCapModelAndServices = jest.fn().mockResolvedValue({
    model: {},
    services: [],
    cdsVersionInfo: { home: '', version: '', root: '' }
});
const mockGetCapServiceName = jest.fn().mockResolvedValue('mappedMainServiceName');

const actualProjectAccess = await import('@sap-ux/project-access');
jest.unstable_mockModule('@sap-ux/project-access', () => ({
    ...actualProjectAccess,
    getCapModelAndServices: mockGetCapModelAndServices,
    getCapServiceName: mockGetCapServiceName
}));

const mockGetEntitySetOptions = jest.fn<typeof actualPromptHelpers.getEntitySetOptions>();
const actualPromptHelpers = await import('../../../../../src/building-block/prompts/utils/prompt-helpers.js');
jest.unstable_mockModule('../../../../../src/building-block/prompts/utils/prompt-helpers', () => ({
    ...actualPromptHelpers,
    getEntitySetOptions: mockGetEntitySetOptions
}));

const actualService = await import('../../../../../src/building-block/prompts/utils/service.js');
const mockGetAnnotationPathQualifiers = jest.fn<typeof actualService.getAnnotationPathQualifiers>();
jest.unstable_mockModule('../../../../../src/building-block/prompts/utils/service', () => ({
    ...actualService,
    getAnnotationPathQualifiers: mockGetAnnotationPathQualifiers
}));

const { getProject } = await import('@sap-ux/project-access');
const {
    getAggregationPathPrompt,
    getAnnotationPathQualifierPrompt,
    getBindingContextTypePrompt,
    getBooleanPrompt,
    getBuildingBlockIdPrompt,
    getCAPServiceChoices,
    getCAPServicePrompt,
    transformChoices,
    getEntityPrompt,
    getTargetPropertiesPrompt,
    getFilterBarIdPrompt,
    getViewOrFragmentPathPrompt
} = await import('../../../../../src/building-block/prompts/utils/questions.js');
import type { ListPromptQuestion, PromptContext } from '../../../../../src/prompts/types.js';

const projectFolder = join(__dirname, '../../../sample/building-block/webapp-prompts');
const capProjectFolder = join(__dirname, '../../../sample/building-block/webapp-prompts-cap');
const capAppFolder = join('app/incidents');

const ENTITY_SET = 'C_CustomerOP';
// Minimal local shim for the former inquirer@8 `DistinctChoice<Answers, ListChoiceMap>`;
// the test only needs the choice element shape (a plain string or a `{ name, value }` choice).
type DistinctChoice = string | ChoiceOptions;
type Choices = (answers?: Answers) => Promise<readonly DistinctChoice[]>;

describe('utils - questions', () => {
    let project: Project;
    let capProject: Project;
    let fs: Editor;
    let context: PromptContext;

    beforeAll(async () => {
        project = await getProject(projectFolder);
        capProject = await getProject(capProjectFolder);
        fs = create(createStorage());
        context = {
            fs,
            appId: '',
            appPath: projectFolder,
            project
        };
    });

    beforeEach(() => {
        mockGetEntitySetOptions.mockImplementation(actualPromptHelpers.getEntitySetOptions);
        mockGetAnnotationPathQualifiers.mockImplementation(actualService.getAnnotationPathQualifiers);
    });

    test('entityPrompt', async () => {
        let entityPrompt = getEntityPrompt(context, {
            message: 'entity'
        });
        expect(entityPrompt).toMatchSnapshot();
        expect(entityPrompt.choices).toBeDefined();
        const choices = await (entityPrompt.choices as Choices)();
        expect(choices).toMatchSnapshot();

        entityPrompt = getEntityPrompt({
            ...context,
            project: {} as unknown as Project
        });
        await expect(async () => await (entityPrompt.choices as Choices)()).rejects.toThrow();
    });

    test('entityPrompt returns page context entity set for absolute binding', async () => {
        const contextWithPageContextEntitySet = {
            ...context,
            options: {
                pageContextEntitySet: 'I_CustomerContactOP'
            }
        };
        const entityPrompt = getEntityPrompt(contextWithPageContextEntitySet, { message: 'entity' });
        const answers = {
            buildingBlockData: {
                metaPath: {
                    bindingContextType: bindingContextAbsolute
                }
            }
        };
        const choices = await (entityPrompt.choices as Choices)(answers);
        expect(choices).toEqual(['I_CustomerContactOP']);
    });

    test('entityPrompt returns navigation properties for relative binding', async () => {
        const contextWithPageContextEntitySet = {
            ...context,
            options: {
                pageContextEntitySet: 'I_CustomerContactOP'
            }
        };
        const entityPrompt = getEntityPrompt(contextWithPageContextEntitySet, { message: 'entity' });
        const answers = {
            buildingBlockData: {
                metaPath: {
                    bindingContextType: bindingContextRelative
                }
            }
        };
        const choices = await (entityPrompt.choices as Choices)(answers);
        expect(choices).toEqual([
            'to_CntctPersnDeptValueHelp',
            'to_CntctPersnFuncValueHelp',
            'to_CustomerToBusinessPartner'
        ]);
    });

    test('getBindingContextTypePrompt uses choices passed in properties and overwrites default choices', async () => {
        mockGetEntitySetOptions.mockReturnValueOnce([]);

        const bindingContextPrompt = getBindingContextTypePrompt({
            message: 'bindingContext',
            choices: async () => {
                return [
                    { name: 'Absolute', value: bindingContextAbsolute },
                    { name: 'Relative', value: bindingContextRelative, disabled: true }
                ];
            }
        });

        const choicesFn = bindingContextPrompt.choices as Choices;
        expect(choicesFn).toBeDefined();

        const choices = await choicesFn();
        expect(choices).toEqual([
            { name: 'Absolute', value: bindingContextAbsolute },
            { name: 'Relative', value: bindingContextRelative, disabled: true }
        ]);
    });

    test('entityPrompt fallback to empty array when no options returned', async () => {
        const contextWithPageContextEntitySet = {
            ...context,
            options: {
                pageContextEntitySet: 'I_CustomerContactOP'
            }
        };

        // return empty array
        mockGetEntitySetOptions.mockReturnValueOnce([]);
        const entityPrompt = getEntityPrompt(contextWithPageContextEntitySet, { message: 'entity' });
        const answers = {
            buildingBlockData: {
                metaPath: {
                    bindingContextType: bindingContextRelative
                }
            }
        };
        const choices = await (entityPrompt.choices as Choices)(answers);
        expect(choices).toEqual([]);
    });

    test('getTargetPropertiesPrompt returns all properties for absolute binding', async () => {
        const contextWithPageContextEntitySet = {
            ...context,
            options: {
                pageContextEntitySet: 'I_CustomerContactOP'
            }
        };
        const entityPrompt = getTargetPropertiesPrompt(contextWithPageContextEntitySet, { message: 'entity' });
        const answers = {
            buildingBlockData: {
                metaPath: {
                    bindingContextType: bindingContextAbsolute,
                    entitySet: 'I_CustomerContactOP'
                }
            }
        };
        const choices = await (entityPrompt.choices as Choices)(answers);
        expect(choices).toEqual([
            'BusinessPartnerCompany',
            'BusinessPartnerPerson',
            'ContactPersonDepartment',
            'ContactPersonDepartmentName',
            'ContactPersonFunction',
            'ContactPersonFunctionName',
            'Customer',
            'EmailAddress',
            'FirstName',
            'FullName',
            'LastName',
            'MobilePhoneNumber',
            'PartnerUUID',
            'PhoneNumber',
            'RelationshipNumber'
        ]);
    });

    test('getTargetPropertiesPrompt returns properties for navigation entity set with relative binding', async () => {
        const contextWithPageContextEntitySet = {
            ...context,
            options: {
                pageContextEntitySet: 'I_CustomerContactOP'
            }
        };
        const entityPrompt = getTargetPropertiesPrompt(contextWithPageContextEntitySet, { message: 'entity' });
        const answers = {
            buildingBlockData: {
                metaPath: {
                    bindingContextType: bindingContextRelative,
                    entitySet: 'to_CntctPersnDeptValueHelp'
                }
            }
        };
        const choices = await (entityPrompt.choices as Choices)(answers);
        expect(choices).toEqual(['ContactPersonDepartment', 'ContactPersonDepartmentName', 'Language']);
    });

    test('transformChoices', async () => {
        let choices = transformChoices(['test']);
        expect(choices).toMatchInlineSnapshot(`
                Array [
                  "test",
                ]
            `);

        choices = transformChoices({ 'test': 'test' });
        expect(choices).toMatchInlineSnapshot(`
                Array [
                  Object {
                    "name": "test",
                    "value": "test",
                  },
                ]
            `);

        choices = transformChoices(['b', 'a'], false); // preserve order
        expect(choices).toMatchInlineSnapshot(`
                Array [
                  "b",
                  "a",
                ]
            `);

        choices = transformChoices({ 'b': 'b', 'a': 'a' }, false); // preserve order
        expect(choices).toMatchInlineSnapshot(`
                Array [
                  Object {
                    "name": "b",
                    "value": "b",
                  },
                  Object {
                    "name": "a",
                    "value": "a",
                  },
                ]
            `);

        choices = transformChoices(['a', 'a'], false); // filter duplicates
        expect(choices).toMatchInlineSnapshot(`
                Array [
                  "a",
                ]
            `);
    });

    test('getAnnotationPathQualifierPrompt', async () => {
        let annotationPathPrompt = getAnnotationPathQualifierPrompt(
            context,
            {
                message: 'testMessage'
            },
            [UIAnnotationTerms.LineItem]
        );
        expect(annotationPathPrompt).toMatchSnapshot();
        const choicesProp = annotationPathPrompt.choices as Choices;
        expect(choicesProp).toBeDefined();
        let choices = await choicesProp({
            buildingBlockData: {
                metaPath: {
                    entitySet: ENTITY_SET
                }
            }
        });
        expect(choices).toMatchSnapshot();

        // throws error
        await expect(
            async () =>
                await choicesProp({
                    buildingBlockData: {
                        metaPath: {
                            entitySet: 'error'
                        }
                    }
                })
        ).rejects.toThrow();

        // no entity set in answers
        choices = await choicesProp({
            buildingBlockData: {
                metaPath: {}
            }
        });
        expect(choices).toStrictEqual([]);

        // prompt has no properties or annotation terms
        annotationPathPrompt = getAnnotationPathQualifierPrompt(context);
        expect(annotationPathPrompt).toMatchSnapshot();
    });

    test('getAnnotationPathQualifierPrompt - tree table filters to collections like table', async () => {
        const annotationPathPrompt = getAnnotationPathQualifierPrompt(context, {}, [UIAnnotationTerms.LineItem]);
        const choicesProp = annotationPathPrompt.choices as Choices;

        // Tree Table is collection-based like Table: its LineItem must come from a to-many path,
        // so qualifier choices must be resolved with isCollection=true (single-valued nav paths excluded).
        mockGetAnnotationPathQualifiers.mockResolvedValueOnce({
            LineItem: '@com.sap.vocabularies.UI.v1.LineItem'
        });
        await choicesProp({
            buildingBlockData: {
                buildingBlockType: BuildingBlockType.TreeTable,
                metaPath: { entitySet: ENTITY_SET, bindingContextType: bindingContextRelative }
            }
        });
        expect(mockGetAnnotationPathQualifiers).toHaveBeenLastCalledWith(
            expect.anything(),
            expect.anything(),
            ENTITY_SET,
            [UIAnnotationTerms.LineItem],
            expect.objectContaining({ type: bindingContextRelative, isCollection: true }),
            true
        );
    });

    test('getAggregationPathPrompt', async () => {
        let aggregationPathPrompt = getAggregationPathPrompt(context, {
            message: 'AggregationPathMessage'
        });
        expect(aggregationPathPrompt).toMatchSnapshot();
        const choicesProp = aggregationPathPrompt.choices as Choices;
        expect(choicesProp).toBeDefined();
        let choices = await choicesProp({
            viewOrFragmentPath: join('webapp/ext/main/Main.view.xml')
        });
        expect(choices).toMatchSnapshot();

        choices = await choicesProp({
            viewOrFragmentPath: join('webapp/ext/main/Main.view.xml')
        });
        await expect(
            async () =>
                await choicesProp({
                    viewOrFragmentPath: join('non-existing-file.xml')
                })
        ).rejects.toThrow();

        // no properties
        aggregationPathPrompt = getAggregationPathPrompt(context);
        expect(aggregationPathPrompt).toMatchSnapshot();
    });

    test('getAggregationPathPrompt with page macro', async () => {
        const contextWithPageMacro = {
            ...context,
            appPath: projectFolder
        };
        const aggregationPathPrompt = getAggregationPathPrompt(contextWithPageMacro, {
            message: 'AggregationPathMessage'
        });
        expect(aggregationPathPrompt).toMatchSnapshot();
        const choicesProp = aggregationPathPrompt.choices as Choices;
        expect(choicesProp).toBeDefined();
        let choices = await choicesProp({
            viewOrFragmentPath: join('webapp/ext/view/Page.view.xml')
        });
        expect(choices).toMatchSnapshot();

        choices = await choicesProp({
            viewOrFragmentPath: join('webapp/ext/view/Page.view.xml')
        });
    });

    describe('getAggregationPathPrompt with defaultTarget: "items"', () => {
        // Use an isolated in-memory app path so these fixtures don't affect the shared sample folder
        // (e.g. the getViewOrFragmentPathPrompt view-count assertion).
        const itemsAppPath = join(__dirname, '../../../sample/building-block/items-default-virtual');
        const viewPath = 'webapp/ext/view/Page.view.xml';
        const pageOpen =
            '<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m" xmlns:macros="sap.fe.macros">';
        const writeView = (inner: string) => {
            fs.write(join(itemsAppPath, viewPath), `${pageOpen}\n${inner}\n</mvc:View>`);
        };
        const getChoices = async () => {
            const prompt = getAggregationPathPrompt(
                { ...context, appPath: itemsAppPath },
                { message: 'AggregationPathMessage' },
                { defaultTarget: 'items' }
            );
            return (await (prompt.choices as Choices)({
                viewOrFragmentPath: join(viewPath)
            })) as { name: string; value: string; checked?: boolean }[];
        };
        const getChecked = (choices: { name: string; checked?: boolean }[]) => choices.find((c) => c.checked)?.name;

        test('defaults to the first tab (IconTabFilter) when an IconTabBar is present', async () => {
            writeView(
                '<macros:Page id="Page"><macros:items><IconTabBar id="itb"><items>' +
                    '<IconTabFilter id="itf" text="Tab 1"/></items></IconTabBar></macros:items></macros:Page>'
            );
            const choices = await getChoices();
            expect(getChecked(choices)).toBe('/mvc:View/macros:Page/macros:items/IconTabBar/items/IconTabFilter');
        });

        test('defaults to macros:items when items exists without an IconTabBar', async () => {
            writeView('<macros:Page id="Page"><macros:items><Text text="content"/></macros:items></macros:Page>');
            const choices = await getChoices();
            expect(getChecked(choices)).toBe('/mvc:View/macros:Page/macros:items');
        });

        test('defaults to synthesized macros:items when the page has no items child', async () => {
            writeView('<macros:Page id="Page"><macros:Table id="Table"/></macros:Page>');
            const choices = await getChoices();
            expect(getChecked(choices)).toBe('/mvc:View/macros:Page/macros:items');
        });

        test('ignores a deeply nested IconTabFilter and defaults to the first direct tab', async () => {
            writeView(
                '<macros:Page id="Page"><macros:items><IconTabBar id="itb"><items>' +
                    '<IconTabFilter id="itf1" text="Tab 1">' +
                    '<content><IconTabBar id="inner"><items>' +
                    '<IconTabFilter id="itf2" text="Inner Tab"/>' +
                    '</items></IconTabBar></content>' +
                    '</IconTabFilter>' +
                    '</items></IconTabBar></macros:items></macros:Page>'
            );
            const choices = await getChoices();
            expect(getChecked(choices)).toBe('/mvc:View/macros:Page/macros:items/IconTabBar/items/IconTabFilter');
        });

        test('leaves the default unchanged (no items/tab preselection) when the view has no macros:Page', async () => {
            writeView('<Page title="Main"><content/></Page>');
            const choices = await getChoices();
            // No page macro => no key contains the page segment => falls through to historic behavior.
            expect(getChecked(choices)).toBeUndefined();
        });

        test('defaults to first tab when sap.m controls use a non-default namespace prefix (e.g. xmlns:m="sap.m")', async () => {
            // The view declares sap.m as "m:" instead of the default namespace — IconTabBar/IconTabFilter
            // nodes appear as "m:IconTabBar" / "m:IconTabFilter" in the XPath keys.
            fs.write(
                join(itemsAppPath, viewPath),
                '<mvc:View xmlns:core="sap.ui.core" xmlns:mvc="sap.ui.core.mvc" xmlns:m="sap.m" xmlns:macros="sap.fe.macros">' +
                    '\n<macros:Page id="Page"><macros:items><m:IconTabBar id="itb"><m:items>' +
                    '<m:IconTabFilter id="itf" text="Tab 1"/></m:items></m:IconTabBar></macros:items></macros:Page>' +
                    '\n</mvc:View>'
            );
            const choices = await getChoices();
            expect(getChecked(choices)).toBe('/mvc:View/macros:Page/macros:items/m:IconTabBar/m:items/m:IconTabFilter');
        });
    });

    test('getViewOrFragmentPathPrompt', async () => {
        let viewOrFragmentPathPrompt = getViewOrFragmentPathPrompt(context, 'validationError', {
            message: 'testMessage',
            guiOptions: {
                dependantPromptNames: ['aggregationPath']
            }
        });
        expect(viewOrFragmentPathPrompt).toMatchSnapshot();
        const choicesProp = viewOrFragmentPathPrompt.choices as Choices;
        expect(choicesProp).toBeDefined();
        const choices = await choicesProp();
        expect(choices.length).toBe(2);

        const validateFn = viewOrFragmentPathPrompt.validate;
        expect(typeof validateFn).toBe('function');
        expect(validateFn?.('')).toBe('validationError');
        expect(validateFn?.('valid')).toBe(true);

        // no properties
        viewOrFragmentPathPrompt = getViewOrFragmentPathPrompt(context, 'validationError');
        expect(viewOrFragmentPathPrompt).toMatchSnapshot();
    });

    test('getBindingContextType', async () => {
        let bindingContextPrompt = getBindingContextTypePrompt({
            message: 'bindingContext',
            guiOptions: {
                dependantPromptNames: ['buildingBlockData.metaPath.qualifier']
            }
        });
        expect(bindingContextPrompt).toMatchSnapshot();

        // no properties
        bindingContextPrompt = getBindingContextTypePrompt();
        expect(bindingContextPrompt).toMatchSnapshot();
    });
    test('getBooleanPrompt', async () => {
        const booleanPrompt = getBooleanPrompt({ name: 'name', message: 'message' });
        expect(booleanPrompt).toMatchInlineSnapshot(`
            Object {
              "choices": Array [
                Object {
                  "name": "False",
                  "value": false,
                },
                Object {
                  "name": "True",
                  "value": true,
                },
              ],
              "guiOptions": Object {
                "selectType": "static",
              },
              "message": "message",
              "name": "name",
              "type": "list",
            }
        `);
    });
    test('getFilterBarIdPrompt - input type', async () => {
        const prompt = getFilterBarIdPrompt(context, { message: 'message', type: 'input' });
        expect(prompt).toMatchInlineSnapshot(`
            Object {
              "guiOptions": Object {
                "placeholder": "Enter a new filter bar ID",
              },
              "message": "message",
              "name": "buildingBlockData.filterBar",
              "type": "input",
            }
        `);
    });

    test('getBuildingBlockIdPrompt', async () => {
        let prompt = getBuildingBlockIdPrompt(context, 'error', {
            message: 'message'
        });
        expect(prompt).toMatchInlineSnapshot(`
            Object {
              "guiOptions": Object {
                "placeholder": "Enter a building block ID",
              },
              "message": "message",
              "name": "buildingBlockData.id",
              "type": "input",
              "validate": [Function],
            }
        `);

        const validateFn = prompt.validate;
        expect(typeof validateFn).toBe('function');
        expect(await validateFn?.('')).toBe('error');

        // no properties
        prompt = getBuildingBlockIdPrompt(context, 'error');
        expect(prompt).toMatchInlineSnapshot(`
            Object {
              "guiOptions": Object {
                "placeholder": "Enter a building block ID",
              },
              "name": "buildingBlockData.id",
              "type": "input",
              "validate": [Function],
            }
        `);
    });

    test('getFilterBarIdPrompt - list type', async () => {
        const prompt = getFilterBarIdPrompt(context, {
            message: 'message',
            type: 'list',
            guiOptions: {
                placeholder: 'Select or enter a filter bar ID',
                creation: { placeholder: 'Enter a new filter bar ID' }
            }
        }) as ListPromptQuestion;
        expect(prompt).toMatchInlineSnapshot(`
            Object {
              "choices": [Function],
              "guiOptions": Object {
                "creation": Object {
                  "placeholder": "Enter a new filter bar ID",
                },
                "placeholder": "Select or enter a filter bar ID",
                "selectType": "dynamic",
              },
              "message": "message",
              "name": "buildingBlockData.filterBar",
              "type": "list",
            }
        `);

        const choicesProp = prompt.choices as Choices;
        expect(choicesProp).toBeDefined();
        let choices = await choicesProp({});
        expect(choices).toStrictEqual([]);

        choices = await choicesProp({ viewOrFragmentPath: join('webapp/ext/main/Main.view.xml') });
        expect(choices).toStrictEqual([]);
    });

    test('getCAPServiceChoices', async () => {
        const choices = await getCAPServiceChoices(capProject, capAppFolder);
        expect(choices).toMatchInlineSnapshot(`
                Array [
                  Object {
                    "name": "mappedMainServiceName",
                    "value": "mainService",
                  },
                ]
            `);
    });

    test('getCAPServicePrompt', async () => {
        let prompt = await getCAPServicePrompt(context, {
            message: 'message'
        });
        expect(prompt).toMatchInlineSnapshot(`
            Object {
              "choices": [Function],
              "default": "mainService",
              "guiOptions": Object {
                "placeholder": "Select a service",
                "selectType": "dynamic",
              },
              "message": "message",
              "name": "service",
              "type": "list",
            }
        `);

        // no properties
        prompt = await getCAPServicePrompt(context);
        expect(prompt).toMatchInlineSnapshot(`
            Object {
              "choices": [Function],
              "default": "mainService",
              "guiOptions": Object {
                "placeholder": "Select a service",
                "selectType": "dynamic",
              },
              "name": "service",
              "type": "list",
            }
        `);
    });
});
