import { jest } from '@jest/globals';

const mockCreateService = jest.fn<any>();
const mockGetServiceName = jest.fn<any>().mockResolvedValue('mainService');
const mockConvert = jest.fn<any>();

jest.unstable_mockModule('@sap-ux/fiori-annotation-api', () => ({
    FioriAnnotationService: { createService: mockCreateService },
    ChangeType: { InsertAnnotation: 'insert-annotation' }
}));

jest.unstable_mockModule('@sap-ux/annotation-converter', () => ({
    convert: mockConvert
}));

jest.unstable_mockModule('../../../../../src/page-editor-api/index.js', () => ({
    getServiceName: mockGetServiceName
}));

const { writeAnnotationShell } = await import('../../../../../src/tools/functionalities/building-block/annotations.js');
const { ANNOTATION_SHELL_TERMS } = await import('../../../../../src/tools/functionalities/building-block/utils.js');

const applicationAccess = { project: { root: '/app', projectType: 'EDMXBackend' } } as any;
const fs = {} as any;

/** Builds a fake FioriAnnotationService whose schema/files the tests control. */
function fakeService(options: {
    entitySets?: Array<{ name: string; entityTypeName?: string; fullyQualifiedName?: string }>;
    annotations?: Record<string, unknown>;
    writable?: boolean;
    edit?: jest.Mock;
    save?: jest.Mock;
}) {
    const files = options.writable === false ? [] : [{ uri: 'file:///ann.xml', isReadOnly: false }];
    return {
        sync: jest.fn<any>().mockResolvedValue(undefined),
        getAllFiles: () => files,
        getSchema: () => ({ schema: { entitySets: options.entitySets ?? [], annotations: options.annotations ?? {} } }),
        edit: options.edit ?? jest.fn(),
        save: options.save ?? jest.fn<any>().mockResolvedValue(undefined)
    };
}

describe('ANNOTATION_SHELL_TERMS', () => {
    test('maps Table, TreeTable, FilterBar, Form and Chart to their UI terms', () => {
        expect(ANNOTATION_SHELL_TERMS['table']).toBe('com.sap.vocabularies.UI.v1.LineItem');
        expect(ANNOTATION_SHELL_TERMS['tree-table']).toBe('com.sap.vocabularies.UI.v1.LineItem');
        expect(ANNOTATION_SHELL_TERMS['filter-bar']).toBe('com.sap.vocabularies.UI.v1.SelectionFields');
        expect(ANNOTATION_SHELL_TERMS['form']).toBe('com.sap.vocabularies.UI.v1.FieldGroup');
        expect(ANNOTATION_SHELL_TERMS['chart']).toBe('com.sap.vocabularies.UI.v1.Chart');
        expect(ANNOTATION_SHELL_TERMS['action']).toBeUndefined();
    });
});

describe('writeAnnotationShell', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockGetServiceName.mockResolvedValue('mainService');
    });

    test('skips (no term) for a building block type without an annotation shell', async () => {
        const result = await writeAnnotationShell({ buildingBlockType: 'field' } as any, applicationAccess, 'app', fs);

        expect(result).toEqual({ written: 0 });
        expect(mockCreateService).not.toHaveBeenCalled();
    });

    test('skips when no entity set can be derived', async () => {
        const result = await writeAnnotationShell(
            { buildingBlockType: 'table', metaPath: '@com.sap.vocabularies.UI.v1.LineItem' } as any,
            applicationAccess,
            'app',
            fs
        );

        expect(result).toEqual({ written: 0 });
        expect(mockCreateService).not.toHaveBeenCalled();
    });

    test('writes a LineItem shell for a Table using contextPath', async () => {
        const edit = jest.fn();
        mockCreateService.mockResolvedValue(
            fakeService({ entitySets: [{ name: 'SalesOrder', entityTypeName: 'ns.SalesOrder' }], edit })
        );

        const result = await writeAnnotationShell(
            { buildingBlockType: 'table', contextPath: '/SalesOrder' } as any,
            applicationAccess,
            'app',
            fs
        );

        expect(result).toEqual({ written: 1 });
        expect(edit).toHaveBeenCalledWith(
            expect.objectContaining({
                kind: 'insert-annotation',
                content: expect.objectContaining({
                    target: 'ns.SalesOrder',
                    value: expect.objectContaining({ term: 'com.sap.vocabularies.UI.v1.LineItem', collection: [] })
                })
            })
        );
    });

    test('prefers the metaPath navigation target over a root contextPath', async () => {
        const edit = jest.fn();
        // Root context + relative navigation annotation: the shell must land on the navigation target type
        // (ns.Item), not on the context entity (ns.SalesOrder).
        mockConvert.mockReturnValue({
            entitySets: [
                {
                    name: 'SalesOrder',
                    entityTypeName: 'ns.SalesOrder',
                    entityType: {
                        navigationProperties: [
                            { name: 'to_Items', targetType: { name: 'Item', fullyQualifiedName: 'ns.Item' } }
                        ]
                    }
                }
            ]
        });
        mockCreateService.mockResolvedValue(
            fakeService({ entitySets: [{ name: 'SalesOrder', entityTypeName: 'ns.SalesOrder' }], edit })
        );

        const result = await writeAnnotationShell(
            {
                buildingBlockType: 'table',
                contextPath: '/SalesOrder',
                metaPath: 'to_Items/@com.sap.vocabularies.UI.v1.LineItem'
            } as any,
            applicationAccess,
            'app',
            fs
        );

        expect(result).toEqual({ written: 1 });
        expect(edit).toHaveBeenCalledWith(
            expect.objectContaining({
                content: expect.objectContaining({ target: 'ns.Item' })
            })
        );
    });

    test('builds a record wrapper for a Form FieldGroup shell', async () => {
        const edit = jest.fn();
        mockCreateService.mockResolvedValue(
            fakeService({ entitySets: [{ name: 'SalesOrder', entityTypeName: 'ns.SalesOrder' }], edit })
        );

        await writeAnnotationShell(
            { buildingBlockType: 'form', metaPath: 'SalesOrder/@com.sap.vocabularies.UI.v1.FieldGroup' } as any,
            applicationAccess,
            'app',
            fs
        );

        const value = edit.mock.calls[0][0].content.value;
        expect(value.term).toBe('com.sap.vocabularies.UI.v1.FieldGroup');
        expect(value.record).toEqual({
            type: 'com.sap.vocabularies.UI.v1.FieldGroupType',
            propertyValues: [{ name: 'Data', value: { type: 'Collection', Collection: [] } }]
        });
    });

    test('builds a record wrapper for a Chart shell', async () => {
        const edit = jest.fn();
        mockCreateService.mockResolvedValue(
            fakeService({ entitySets: [{ name: 'SalesOrder', entityTypeName: 'ns.SalesOrder' }], edit })
        );

        await writeAnnotationShell(
            { buildingBlockType: 'chart', metaPath: '/SalesOrder/@com.sap.vocabularies.UI.v1.Chart#chartMacro' } as any,
            applicationAccess,
            'app',
            fs
        );

        const value = edit.mock.calls[0][0].content.value;
        expect(value.term).toBe('com.sap.vocabularies.UI.v1.Chart');
        expect(value.qualifier).toBe('chartMacro');
        expect(value.record).toEqual({
            type: 'com.sap.vocabularies.UI.v1.ChartDefinitionType',
            propertyValues: [
                {
                    name: 'ChartType',
                    value: { type: 'EnumMember', EnumMember: 'com.sap.vocabularies.UI.v1.ChartType/Column' }
                },
                { name: 'Dimensions', value: { type: 'Collection', Collection: [] } },
                { name: 'Measures', value: { type: 'Collection', Collection: [] } }
            ]
        });
    });

    test('does not write a duplicate shell when the annotation already exists', async () => {
        const edit = jest.fn();
        mockCreateService.mockResolvedValue(
            fakeService({
                entitySets: [{ name: 'SalesOrder', entityTypeName: 'ns.SalesOrder' }],
                annotations: {
                    'file:///ann.xml': [
                        {
                            target: 'ns.SalesOrder',
                            annotations: [{ term: 'com.sap.vocabularies.UI.v1.LineItem', qualifier: '' }]
                        }
                    ]
                },
                edit
            })
        );

        const result = await writeAnnotationShell(
            { buildingBlockType: 'table', contextPath: '/SalesOrder' } as any,
            applicationAccess,
            'app',
            fs
        );

        expect(result).toEqual({ written: 0 });
        expect(edit).not.toHaveBeenCalled();
    });

    test('does not write a duplicate shell when the annotation exists only in a read-only source', async () => {
        const edit = jest.fn();
        mockCreateService.mockResolvedValue(
            fakeService({
                entitySets: [{ name: 'SalesOrder', entityTypeName: 'ns.SalesOrder' }],
                // The writable file is file:///ann.xml (from the helper); the LineItem lives in a different,
                // read-only backend-metadata source. The dedup check must still find it.
                annotations: {
                    'file:///backend-metadata.xml': [
                        {
                            target: 'ns.SalesOrder',
                            annotations: [{ term: 'com.sap.vocabularies.UI.v1.LineItem', qualifier: '' }]
                        }
                    ]
                },
                edit
            })
        );

        const result = await writeAnnotationShell(
            { buildingBlockType: 'table', contextPath: '/SalesOrder' } as any,
            applicationAccess,
            'app',
            fs
        );

        expect(result).toEqual({ written: 0 });
        expect(edit).not.toHaveBeenCalled();
    });

    test('resolves a navigation-property target by its FQN even when the target type has no own entity set', async () => {
        const edit = jest.fn();
        // Containment/composition case: "to_Items" resolves to type ns.Item, which is NOT exposed as a top-level
        // entity set. The target must still come from the nav property's target type FQN, not a bare nav name.
        mockConvert.mockReturnValue({
            entitySets: [
                {
                    name: 'SalesOrder',
                    entityTypeName: 'ns.SalesOrder',
                    entityType: {
                        navigationProperties: [
                            { name: 'to_Items', targetType: { name: 'Item', fullyQualifiedName: 'ns.Item' } }
                        ]
                    }
                }
            ]
        });
        mockCreateService.mockResolvedValue(
            fakeService({ entitySets: [{ name: 'SalesOrder', entityTypeName: 'ns.SalesOrder' }], edit })
        );

        const result = await writeAnnotationShell(
            { buildingBlockType: 'table', metaPath: 'to_Items/@com.sap.vocabularies.UI.v1.LineItem' } as any,
            applicationAccess,
            'app',
            fs
        );

        expect(result).toEqual({ written: 1 });
        expect(edit).toHaveBeenCalledWith(
            expect.objectContaining({
                content: expect.objectContaining({ target: 'ns.Item' })
            })
        );
    });

    test('reports failure when the shell is needed but no writable annotation file is available', async () => {
        mockCreateService.mockResolvedValue(
            fakeService({ entitySets: [{ name: 'SalesOrder', entityTypeName: 'ns.SalesOrder' }], writable: false })
        );

        const result = await writeAnnotationShell(
            { buildingBlockType: 'table', contextPath: '/SalesOrder' } as any,
            applicationAccess,
            'app',
            fs
        );

        expect(result).toEqual({ written: 0, failed: true });
    });

    test('does not report failure when the annotation already exists even with no writable file', async () => {
        mockCreateService.mockResolvedValue(
            fakeService({
                entitySets: [{ name: 'SalesOrder', entityTypeName: 'ns.SalesOrder' }],
                writable: false,
                annotations: {
                    'file:///backend-metadata.xml': [
                        {
                            target: 'ns.SalesOrder',
                            annotations: [{ term: 'com.sap.vocabularies.UI.v1.LineItem', qualifier: '' }]
                        }
                    ]
                }
            })
        );

        const result = await writeAnnotationShell(
            { buildingBlockType: 'table', contextPath: '/SalesOrder' } as any,
            applicationAccess,
            'app',
            fs
        );

        expect(result).toEqual({ written: 0 });
    });

    test('reports a non-fatal failure when a nav name is ambiguous across entity types (no contextPath)', async () => {
        const edit = jest.fn();
        // Both SalesOrder and PurchaseOrder expose a "to_Items" nav pointing at different target types.
        // With no contextPath to scope the lookup, picking one arbitrarily would annotate the wrong type —
        // the writer must skip and surface a warning instead.
        mockConvert.mockReturnValue({
            entitySets: [
                {
                    name: 'SalesOrder',
                    entityType: {
                        navigationProperties: [
                            { name: 'to_Items', targetType: { fullyQualifiedName: 'ns.SalesOrderItem' } }
                        ]
                    }
                },
                {
                    name: 'PurchaseOrder',
                    entityType: {
                        navigationProperties: [
                            { name: 'to_Items', targetType: { fullyQualifiedName: 'ns.PurchaseOrderItem' } }
                        ]
                    }
                }
            ]
        });
        mockCreateService.mockResolvedValue(
            fakeService({ entitySets: [{ name: 'SalesOrder' }, { name: 'PurchaseOrder' }], edit })
        );

        const result = await writeAnnotationShell(
            { buildingBlockType: 'table', metaPath: 'to_Items/@com.sap.vocabularies.UI.v1.LineItem' } as any,
            applicationAccess,
            'app',
            fs
        );

        expect(result).toEqual({ written: 0, failed: true });
        expect(edit).not.toHaveBeenCalled();
    });

    test('still writes when a nav name repeats across entity sets but resolves to the same target type', async () => {
        const edit = jest.fn();
        mockConvert.mockReturnValue({
            entitySets: [
                {
                    name: 'SalesOrder',
                    entityType: {
                        navigationProperties: [{ name: 'to_Root', targetType: { fullyQualifiedName: 'ns.Root' } }]
                    }
                },
                {
                    name: 'PurchaseOrder',
                    entityType: {
                        navigationProperties: [{ name: 'to_Root', targetType: { fullyQualifiedName: 'ns.Root' } }]
                    }
                }
            ]
        });
        mockCreateService.mockResolvedValue(
            fakeService({ entitySets: [{ name: 'SalesOrder' }, { name: 'PurchaseOrder' }], edit })
        );

        const result = await writeAnnotationShell(
            { buildingBlockType: 'table', metaPath: 'to_Root/@com.sap.vocabularies.UI.v1.LineItem' } as any,
            applicationAccess,
            'app',
            fs
        );

        expect(result).toEqual({ written: 1 });
        expect(edit).toHaveBeenCalledWith(
            expect.objectContaining({ content: expect.objectContaining({ target: 'ns.Root' }) })
        );
    });

    test('reports a non-fatal failure when the annotation service throws', async () => {
        mockCreateService.mockRejectedValue(new Error('service boom'));

        const result = await writeAnnotationShell(
            { buildingBlockType: 'table', contextPath: '/SalesOrder' } as any,
            applicationAccess,
            'app',
            fs
        );

        expect(result).toEqual({ written: 0, failed: true });
    });
});
