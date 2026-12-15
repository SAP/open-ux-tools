import { readFileSync } from 'node:fs';
import { generateServiceForTesting } from '../../src/index.js';
import { generationRelationships, relationshipSearchStarts } from '../../src/generation/deterministic.js';
import { parseServiceMetadata } from '../../src/schema/parse-metadata.js';
import type { ExistingMockData, MockDataRow, MockDataServiceRequest } from '../../src/types.js';

/**
 * A service whose names mean nothing: a record keyed by a country and a number, an address keyed by the same pair
 * (one per record) with a contact name, and notes that reference a record.
 */
const CONTENT = `<?xml version="1.0" encoding="utf-8"?>
<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx"><edmx:DataServices>
<Schema Namespace="Qv" xmlns="http://docs.oasis-open.org/odata/ns/edm">
<EntityContainer Name="C">
<EntitySet Name="Zos" EntityType="Qv.Zo"/>
<EntitySet Name="ZoAddresses" EntityType="Qv.ZoAddress"><NavigationPropertyBinding Path="toZo" Target="Zos"/></EntitySet>
<EntitySet Name="ZoNotes" EntityType="Qv.ZoNote"><NavigationPropertyBinding Path="toZo" Target="Zos"/></EntitySet>
</EntityContainer>
<EntityType Name="Zo"><Key><PropertyRef Name="ZoCountry"/><PropertyRef Name="ZoId"/></Key>
<Property Name="ZoCountry" Type="Edm.String" MaxLength="3" Nullable="false"/>
<Property Name="ZoId" Type="Edm.String" MaxLength="15" Nullable="false"/>
<Property Name="ZoName" Type="Edm.String" MaxLength="60"/>
</EntityType>
<EntityType Name="ZoAddress"><Key><PropertyRef Name="ZoCountry"/><PropertyRef Name="ZoId"/></Key>
<Property Name="ZoCountry" Type="Edm.String" MaxLength="3" Nullable="false"/>
<Property Name="ZoId" Type="Edm.String" MaxLength="15" Nullable="false"/>
<Property Name="FirstName" Type="Edm.String" MaxLength="40"/>
<Property Name="LastName" Type="Edm.String" MaxLength="40"/>
<Property Name="StreetName" Type="Edm.String" MaxLength="60"/>
<Property Name="HouseNumber" Type="Edm.String" MaxLength="10"/>
<Property Name="CityName" Type="Edm.String" MaxLength="40"/>
<Property Name="PostalCode" Type="Edm.String" MaxLength="10"/>
<Property Name="Country" Type="Edm.String" MaxLength="3"/>
<NavigationProperty Name="toZo" Type="Qv.Zo" Nullable="false">
<ReferentialConstraint Property="ZoCountry" ReferencedProperty="ZoCountry"/><ReferentialConstraint Property="ZoId" ReferencedProperty="ZoId"/>
</NavigationProperty>
</EntityType>
<EntityType Name="ZoNote"><Key><PropertyRef Name="NoteId"/></Key>
<Property Name="NoteId" Type="Edm.Int32" Nullable="false"/>
<Property Name="ZoCountry" Type="Edm.String" MaxLength="3"/>
<Property Name="ZoId" Type="Edm.String" MaxLength="15"/>
<Property Name="FirstName" Type="Edm.String" MaxLength="40"/>
<Property Name="LastName" Type="Edm.String" MaxLength="40"/>
<Property Name="CityName" Type="Edm.String" MaxLength="40"/>
<NavigationProperty Name="toZo" Type="Qv.Zo">
<ReferentialConstraint Property="ZoCountry" ReferencedProperty="ZoCountry"/><ReferentialConstraint Property="ZoId" ReferencedProperty="ZoId"/>
</NavigationProperty>
</EntityType>
</Schema></edmx:DataServices></edmx:Edmx>`;

const TARGETS = ['Zos', 'ZoAddresses', 'ZoNotes'] as const;
const ROWS_PER_RUN = 5;

/** The columns each set's own values fill: neither its keys nor its references. */
const OWN_COLUMNS: Readonly<Record<(typeof TARGETS)[number], ReadonlyArray<string>>> = {
    Zos: ['ZoName'],
    ZoAddresses: ['FirstName', 'LastName', 'StreetName', 'HouseNumber', 'CityName', 'PostalCode', 'Country'],
    ZoNotes: ['FirstName', 'LastName', 'CityName']
};

/**
 * Generate the service next to the rows an earlier run published, as the Data Editor does when rows are added to
 * the same files again.
 * @param existing the rows of every set from the earlier run, or none
 * @returns the published rows by set
 */
async function run(
    existing: Readonly<Record<string, ReadonlyArray<MockDataRow>>>
): Promise<Readonly<Record<string, ReadonlyArray<MockDataRow>>>> {
    const existingData: Record<string, ExistingMockData> = Object.fromEntries(
        Object.entries(existing).map(([name, rows]) => [
            name,
            { contributor: { present: false }, initialRows: { source: 'json', present: true, rows: [...rows] } }
        ])
    );
    const request: MockDataServiceRequest = {
        metadata: { format: 'edmx', content: CONTENT },
        service: { urlPath: '/appended', odataVersion: '4.0' },
        targets: TARGETS.map((name) => ({ name, kind: 'entity-set' as const })),
        existingData
    };
    const result = await generateServiceForTesting(request, { seed: 1, rowsPerEntity: ROWS_PER_RUN });
    return result.resources;
}

describe('rows added to the rows of an earlier run', () => {
    it('are new rows, not the rows the earlier run added again', async () => {
        // Given three runs, each next to everything the run before it published
        const first = await run({});
        const second = await run(first);
        const third = await run(second);

        for (const name of TARGETS) {
            // Then each run keeps the earlier rows as written and adds its own rows after them
            expect(second[name].slice(0, first[name].length)).toEqual(first[name]);
            expect(third[name].slice(0, second[name].length)).toEqual(second[name]);
            const batches = [
                first[name],
                second[name].slice(first[name].length),
                third[name].slice(second[name].length)
            ];
            expect(batches.map((rows) => rows.length)).toEqual([ROWS_PER_RUN, ROWS_PER_RUN, ROWS_PER_RUN]);
            // And no column of the added rows repeats, in order, the values the run before added
            for (const column of OWN_COLUMNS[name]) {
                const [firstValues, secondValues, thirdValues] = batches.map((rows) =>
                    rows.map((row) => row[column] ?? null)
                );
                expect({ name, column, values: secondValues }).not.toEqual({ name, column, values: firstValues });
                expect({ name, column, values: thirdValues }).not.toEqual({ name, column, values: secondValues });
            }
        }
    }, 60_000);

    it('reference the records the same run added', async () => {
        // Given three runs, each next to everything the run before it published
        const first = await run({});
        const second = await run(first);
        const third = await run(second);

        // Then the notes each run adds reference the records that run added, not the records an earlier run added
        const record = (row: MockDataRow): string => `${String(row.ZoCountry)}/${String(row.ZoId)}`;
        for (const [before, after] of [
            [first, second],
            [second, third]
        ] as const) {
            const addedRecords = new Set(after.Zos.slice(before.Zos.length).map(record));
            const addedNotes = after.ZoNotes.slice(before.ZoNotes.length).filter((row) => row.ZoId != null);
            expect(addedNotes.length).toBeGreaterThan(0);
            expect(addedNotes.map(record).filter((reference) => !addedRecords.has(reference))).toEqual([]);
        }
    }, 60_000);
});

describe('rows added to sets that reference rows of their own set', () => {
    it('keep every reference resolvable when a run adds fewer rows than the one before', async () => {
        // Given hierarchies whose rows may or must reference a parent row of the same set
        const content = readFileSync(new URL('fixtures/hierarchy-synthetic.metadata.xml', import.meta.url), 'utf8');
        const names = ['Xas', 'Xbs', 'Xcs', 'Xvs'];
        const { createMockDataGenerator } = await import('../../src/public.js');
        const generator = await createMockDataGenerator({ executionMode: 'data-editor' });
        const generate = async (
            existing: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
            count: number
        ): Promise<Readonly<Record<string, ReadonlyArray<MockDataRow>>>> =>
            (
                await generator.generateService(
                    {
                        metadata: { format: 'edmx', content },
                        service: { urlPath: '/hierarchy', odataVersion: '4.0' },
                        targets: names.map((name) => ({ name, kind: 'entity-set' as const })),
                        existingData: Object.fromEntries(
                            Object.entries(existing).map(([name, rows]) => [
                                name,
                                {
                                    contributor: { present: false },
                                    initialRows: { source: 'json', present: true, rows: [...rows] }
                                }
                            ])
                        )
                    },
                    { mode: 'deterministic', seed: 1, rowsPerEntity: count }
                )
            ).resources;

        // When a run adds ten rows and the next two add seven each
        const first = await generate({}, 10);
        const second = await generate(first, 7);
        const third = await generate(second, 7);

        // Then each run keeps the rows there and adds its rows after them
        for (const name of ['Xas', 'Xbs', 'Xcs']) {
            expect(second[name].slice(0, first[name].length)).toEqual(first[name]);
            expect(third[name].slice(0, second[name].length)).toEqual(second[name]);
            expect(third[name].length).toBe(24);
        }
    }, 60_000);
});

describe('rows added next to parents that do not grow', () => {
    it('reference the parents in another order than the run before', async () => {
        // Given five supplied parents that are not generated, and children that reference them
        const content = `<?xml version="1.0" encoding="utf-8"?>
<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx"><edmx:DataServices>
<Schema Namespace="Qt" xmlns="http://docs.oasis-open.org/odata/ns/edm">
<EntityContainer Name="C"><EntitySet Name="Tps" EntityType="Qt.Tp"/>
<EntitySet Name="Tcs" EntityType="Qt.Tc"><NavigationPropertyBinding Path="toTp" Target="Tps"/></EntitySet></EntityContainer>
<EntityType Name="Tp"><Key><PropertyRef Name="Tk"/></Key><Property Name="Tk" Type="Edm.String" MaxLength="4" Nullable="false"/></EntityType>
<EntityType Name="Tc"><Key><PropertyRef Name="Ti"/></Key><Property Name="Ti" Type="Edm.String" MaxLength="10" Nullable="false"/>
<Property Name="Tk" Type="Edm.String" MaxLength="4" Nullable="false"/>
<NavigationProperty Name="toTp" Type="Qt.Tp" Nullable="false"><ReferentialConstraint Property="Tk" ReferencedProperty="Tk"/></NavigationProperty>
</EntityType>
</Schema></edmx:DataServices></edmx:Edmx>`;
        const parents = ['P1', 'P2', 'P3', 'P4', 'P5'].map((Tk) => ({ Tk }));
        const generate = async (children: ReadonlyArray<MockDataRow>): Promise<ReadonlyArray<MockDataRow>> =>
            (
                await generateServiceForTesting(
                    {
                        metadata: { format: 'edmx', content },
                        service: { urlPath: '/fixed', odataVersion: '4.0' },
                        targets: [{ name: 'Tcs', kind: 'entity-set' }],
                        existingData: {
                            Tps: {
                                contributor: { present: false },
                                initialRows: { source: 'json', present: true, rows: parents }
                            },
                            ...(children.length > 0
                                ? {
                                      Tcs: {
                                          contributor: { present: false },
                                          initialRows: { source: 'json', present: true, rows: [...children] }
                                      }
                                  }
                                : {})
                        }
                    },
                    { seed: 1, rowsPerEntity: 5 }
                )
            ).resources.Tcs;

        // When three runs add five children each
        const first = await generate([]);
        const second = await generate(first);
        const third = await generate(second);

        // Then each run references every parent once, in an order the run before did not take
        const batches = [first, second.slice(first.length), third.slice(second.length)].map((rows) =>
            rows.map(({ Tk }) => String(Tk))
        );
        for (const batch of batches) {
            expect([...batch].sort()).toEqual(['P1', 'P2', 'P3', 'P4', 'P5']);
        }
        expect(batches[1]).not.toEqual(batches[0]);
        expect(batches[2]).not.toEqual(batches[1]);
    }, 60_000);
});

describe('rows added next to a value help the caller supplied', () => {
    it('take its codes in another order than the run before', async () => {
        // Given five supplied codes of a value help that owner rows pick a code from
        const content = `<?xml version="1.0"?>
<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices>
<Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Qh">
<EntityType Name="Hv"><Key><PropertyRef Name="Hc"/></Key><Property Name="Hc" Type="Edm.String" Nullable="false" MaxLength="2"/></EntityType>
<EntityType Name="Ho"><Key><PropertyRef Name="Hi"/></Key><Property Name="Hi" Type="Edm.Int32" Nullable="false"/>
<Property Name="Hcode" Type="Edm.String" Nullable="false" MaxLength="2">
<Annotation Term="com.sap.vocabularies.Common.v1.ValueList"><Record>
<PropertyValue Property="CollectionPath" String="Hvs"/>
<PropertyValue Property="Parameters"><Collection>
<Record Type="com.sap.vocabularies.Common.v1.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="Hcode"/><PropertyValue Property="ValueListProperty" String="Hc"/></Record>
</Collection></PropertyValue></Record></Annotation>
</Property>
</EntityType>
<EntityContainer Name="C"><EntitySet Name="Hvs" EntityType="Qh.Hv"/><EntitySet Name="Hos" EntityType="Qh.Ho"/></EntityContainer>
</Schema></edmx:DataServices></edmx:Edmx>`;
        const codes = ['H1', 'H2', 'H3', 'H4', 'H5'].map((Hc) => ({ Hc }));
        const generate = async (owners: ReadonlyArray<MockDataRow>): Promise<ReadonlyArray<MockDataRow>> =>
            (
                await generateServiceForTesting(
                    {
                        metadata: { format: 'edmx', content },
                        service: { urlPath: '/codes', odataVersion: '4.0' },
                        targets: [{ name: 'Hos', kind: 'entity-set' }],
                        existingData: {
                            Hvs: {
                                contributor: { present: false },
                                initialRows: { source: 'json', present: true, rows: codes }
                            },
                            ...(owners.length > 0
                                ? {
                                      Hos: {
                                          contributor: { present: false },
                                          initialRows: { source: 'json', present: true, rows: [...owners] }
                                      }
                                  }
                                : {})
                        }
                    },
                    { seed: 1, rowsPerEntity: 5 }
                )
            ).resources.Hos;

        // When three runs add five owner rows each
        const first = await generate([]);
        const second = await generate(first);
        const third = await generate(second);

        // Then each run takes every code once, in an order the run before did not take
        const batches = [first, second.slice(first.length), third.slice(second.length)].map((rows) =>
            rows.map(({ Hcode }) => String(Hcode))
        );
        for (const batch of batches) {
            expect([...batch].sort()).toEqual(['H1', 'H2', 'H3', 'H4', 'H5']);
        }
        expect(batches[1]).not.toEqual(batches[0]);
        expect(batches[2]).not.toEqual(batches[1]);
    }, 60_000);
});

describe('relationship search starts', () => {
    const entity = {
        name: 'Wc',
        entitySetName: 'Wcs',
        properties: [
            { name: 'Wid', isKey: true, nullable: false, primitiveType: 'string' },
            { name: 'Wk', isKey: false, nullable: true, primitiveType: 'string' }
        ]
    } as unknown as Parameters<typeof relationshipSearchStarts>[0];
    const toParent = [{ mappings: [{ sourceProperty: 'Wk', targetProperty: 'Wk' }] }] as unknown as Parameters<
        typeof relationshipSearchStarts
    >[1];
    const rows = ['c1', 'c2', 'c3', 'c4'].map((Wid) => ({ Wid }));

    it('lets the rows that repeat a supplied key search after the rows that are published', () => {
        // Given rows whose first two keys are the caller's
        const existing = [{ Wid: 'c1' }, { Wid: 'c2' }];

        // When their search starts are chosen, then the published rows start at the first candidates
        expect(relationshipSearchStarts(entity, toParent, existing, rows)).toEqual([2, 3, 0, 1]);
    });

    it('keeps each row at its own index without supplied keys among them', () => {
        expect(relationshipSearchStarts(entity, toParent, [{ Wid: 'other' }], rows)).toEqual([0, 1, 2, 3]);
        expect(relationshipSearchStarts(entity, toParent, [], rows)).toEqual([0, 1, 2, 3]);
    });

    it('keeps each row at its own index when a relationship assigns part of the key', () => {
        // Given a key a relationship assigns, so whether a row repeats a supplied key is not known yet
        const keyedByParent = [
            { mappings: [{ sourceProperty: 'Wid', targetProperty: 'Wk' }] }
        ] as unknown as Parameters<typeof relationshipSearchStarts>[1];

        // When their search starts are chosen, then each row keeps its index
        expect(relationshipSearchStarts(entity, keyedByParent, [{ Wid: 'c1' }], rows)).toEqual([0, 1, 2, 3]);
    });
});

describe('relationships generation assigns', () => {
    it('leaves out a reference of a set to itself that maps its own key onto itself', () => {
        // Given items keyed by their order and number, whose `_Parent` maps that key onto itself
        const content = `<?xml version="1.0" encoding="utf-8"?>
<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx"><edmx:DataServices>
<Schema Namespace="Qw" xmlns="http://docs.oasis-open.org/odata/ns/edm">
<EntityContainer Name="C">
<EntitySet Name="Wos" EntityType="Qw.Wo"/>
<EntitySet Name="Wis" EntityType="Qw.Wi"><NavigationPropertyBinding Path="_Wo" Target="Wos"/><NavigationPropertyBinding Path="_Parent" Target="Wis"/><NavigationPropertyBinding Path="_Prior" Target="Wis"/></EntitySet>
</EntityContainer>
<EntityType Name="Wo"><Key><PropertyRef Name="Wk"/></Key><Property Name="Wk" Type="Edm.String" MaxLength="10" Nullable="false"/></EntityType>
<EntityType Name="Wi"><Key><PropertyRef Name="Wk"/><PropertyRef Name="Wn"/></Key>
<Property Name="Wk" Type="Edm.String" MaxLength="10" Nullable="false"/><Property Name="Wn" Type="Edm.String" MaxLength="5" Nullable="false"/>
<Property Name="Wp" Type="Edm.String" MaxLength="5"/>
<NavigationProperty Name="_Wo" Type="Qw.Wo" Nullable="false"><ReferentialConstraint Property="Wk" ReferencedProperty="Wk"/></NavigationProperty>
<NavigationProperty Name="_Parent" Type="Qw.Wi"><ReferentialConstraint Property="Wk" ReferencedProperty="Wk"/><ReferentialConstraint Property="Wn" ReferencedProperty="Wn"/></NavigationProperty>
<NavigationProperty Name="_Prior" Type="Qw.Wi"><ReferentialConstraint Property="Wk" ReferencedProperty="Wk"/><ReferentialConstraint Property="Wp" ReferencedProperty="Wn"/></NavigationProperty>
</EntityType>
</Schema></edmx:DataServices></edmx:Edmx>`;
        const graph = parseServiceMetadata({ format: 'edmx', content }, { urlPath: '/self', odataVersion: '4.0' });

        // When the relationships generation assigns are chosen
        const assigned = generationRelationships(graph).map(({ fromEntitySet, toEntitySet, mappings }) => ({
            fromEntitySet,
            toEntitySet,
            mappings: mappings.map(({ sourceProperty, targetProperty }) => `${sourceProperty}>${targetProperty}`)
        }));

        // Then the reference to the row itself is left out, and the order and a real self-reference are kept
        expect(assigned).not.toContainEqual({ fromEntitySet: 'Wis', toEntitySet: 'Wis', mappings: ['Wk>Wk', 'Wn>Wn'] });
        expect(assigned).toContainEqual({ fromEntitySet: 'Wis', toEntitySet: 'Wos', mappings: ['Wk>Wk'] });
        expect(assigned).toContainEqual(
            expect.objectContaining({
                fromEntitySet: 'Wis',
                toEntitySet: 'Wis',
                mappings: expect.arrayContaining(['Wp>Wn'])
            })
        );
    });
});
