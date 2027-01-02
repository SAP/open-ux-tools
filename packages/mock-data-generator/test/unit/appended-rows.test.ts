import { generationRelationships } from '../../src/schema/relationships.js';
import { readFileSync } from 'node:fs';
import { generateServiceForTesting } from '../../src/index.js';
import {
    appendedKeyIndex,
    indexedRelationshipDomain,
    keyPlan,
    keyPartsAtPosition,
    relationshipSearchStarts
} from '../../src/generation/deterministic.js';
import type { SchemaEntity, SchemaGraph, SchemaRelationship } from '../../src/schema/graph.js';
import { parseServiceMetadata } from '../../src/schema/parse-metadata.js';
import { roleSamples } from '../../src/semantics/bank-store.js';
import type { ExistingMockData, MockDataRow, MockDataServiceRequest, SemanticClassification } from '../../src/types.js';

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

/**
 * Generate a service several times, each run next to the rows the run before published, as the Data Editor does
 * when rows are added to the same files again.
 * @param content the service metadata
 * @param targets the entity sets generated
 * @param supplied the rows the app ships, by set
 * @param sizes the rows each run adds
 * @returns the published rows by set, per run
 */
async function addRuns(
    content: string,
    targets: ReadonlyArray<string>,
    supplied: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    sizes: ReadonlyArray<number>
): Promise<ReadonlyArray<Readonly<Record<string, ReadonlyArray<MockDataRow>>>>> {
    const runs: Array<Readonly<Record<string, ReadonlyArray<MockDataRow>>>> = [];
    let existing = supplied;
    for (const rowsPerEntity of sizes) {
        const existingData: Record<string, ExistingMockData> = Object.fromEntries(
            Object.entries(existing).map(([name, rows]) => [
                name,
                { contributor: { present: false }, initialRows: { source: 'json', present: true, rows: [...rows] } }
            ])
        );
        const result = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content },
                service: { urlPath: '/runs', odataVersion: '4.0' },
                targets: targets.map((name) => ({ name, kind: 'entity-set' as const })),
                existingData
            },
            { seed: 1, rowsPerEntity }
        );
        runs.push(result.resources);
        existing = { ...existing, ...result.resources };
    }
    return runs;
}

describe('rows added under the new parents of a run', () => {
    it('take key parts of their own that the run before did not take', async () => {
        // Given parents, and children keyed by their parent and an identifier of their own
        const content = `<?xml version="1.0" encoding="utf-8"?>
<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx"><edmx:DataServices>
<Schema Namespace="Qk" xmlns="http://docs.oasis-open.org/odata/ns/edm">
<EntityContainer Name="C"><EntitySet Name="Kps" EntityType="Qk.Kp"/>
<EntitySet Name="Kcs" EntityType="Qk.Kc"><NavigationPropertyBinding Path="toKp" Target="Kps"/></EntitySet></EntityContainer>
<EntityType Name="Kp"><Key><PropertyRef Name="Kk"/></Key><Property Name="Kk" Type="Edm.String" MaxLength="10" Nullable="false"/></EntityType>
<EntityType Name="Kc"><Key><PropertyRef Name="Kk"/><PropertyRef Name="Kci"/></Key>
<Property Name="Kk" Type="Edm.String" MaxLength="10" Nullable="false"/>
<Property Name="Kci" Type="Edm.String" MaxLength="10" Nullable="false"/>
<NavigationProperty Name="toKp" Type="Qk.Kp" Nullable="false"><ReferentialConstraint Property="Kk" ReferencedProperty="Kk"/></NavigationProperty>
</EntityType>
</Schema></edmx:DataServices></edmx:Edmx>`;

        // When three runs of different sizes add parents and children
        const runs = await addRuns(content, ['Kps', 'Kcs'], {}, [10, 7, 7]);

        // Then every child is kept, and no run's children repeat the own key parts of the run before
        const children = runs.map(({ Kcs }) => Kcs);
        expect(children.map((rows) => rows.length)).toEqual([10, 17, 24]);
        const batches = children.map((rows, index) =>
            rows.slice(index === 0 ? 0 : children[index - 1].length).map(({ Kci }) => String(Kci))
        );
        expect(batches[1].filter((value) => batches[0].includes(value))).toEqual([]);
        expect(batches[2].filter((value) => batches[1].includes(value) || batches[0].includes(value))).toEqual([]);
    }, 60_000);

    it('reference the items of the new parents that the run added, down to the lines of their plans', async () => {
        // Given supplied orders and items, plans that reference an item and its order, and lines of a plan
        const content = `<?xml version="1.0" encoding="utf-8"?>
<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx"><edmx:DataServices>
<Schema Namespace="Qn" xmlns="http://docs.oasis-open.org/odata/ns/edm">
<EntityContainer Name="C"><EntitySet Name="Nos" EntityType="Qn.No"/>
<EntitySet Name="Nis" EntityType="Qn.Ni"><NavigationPropertyBinding Path="toNo" Target="Nos"/></EntitySet>
<EntitySet Name="Nps" EntityType="Qn.Np"><NavigationPropertyBinding Path="toNo" Target="Nos"/><NavigationPropertyBinding Path="toNi" Target="Nis"/></EntitySet>
<EntitySet Name="Nqs" EntityType="Qn.Nq"><NavigationPropertyBinding Path="toNp" Target="Nps"/><NavigationPropertyBinding Path="toNo" Target="Nos"/><NavigationPropertyBinding Path="toNi" Target="Nis"/></EntitySet></EntityContainer>
<EntityType Name="No"><Key><PropertyRef Name="Nk"/></Key><Property Name="Nk" Type="Edm.String" MaxLength="10" Nullable="false"/></EntityType>
<EntityType Name="Ni"><Key><PropertyRef Name="Nk"/><PropertyRef Name="Nn"/></Key>
<Property Name="Nk" Type="Edm.String" MaxLength="10" Nullable="false"/>
<Property Name="Nn" Type="Edm.String" MaxLength="5" Nullable="false"/>
<NavigationProperty Name="toNo" Type="Qn.No" Nullable="false"><ReferentialConstraint Property="Nk" ReferencedProperty="Nk"/></NavigationProperty>
</EntityType>
<EntityType Name="Np"><Key><PropertyRef Name="Npp"/><PropertyRef Name="Nk"/><PropertyRef Name="Nn"/></Key>
<Property Name="Npp" Type="Edm.String" MaxLength="10" Nullable="false"/>
<Property Name="Nk" Type="Edm.String" MaxLength="10" Nullable="false"/>
<Property Name="Nn" Type="Edm.String" MaxLength="5" Nullable="false"/>
<NavigationProperty Name="toNo" Type="Qn.No" Nullable="false"><ReferentialConstraint Property="Nk" ReferencedProperty="Nk"/></NavigationProperty>
<NavigationProperty Name="toNi" Type="Qn.Ni" Nullable="false"><ReferentialConstraint Property="Nk" ReferencedProperty="Nk"/><ReferentialConstraint Property="Nn" ReferencedProperty="Nn"/></NavigationProperty>
</EntityType>
<EntityType Name="Nq"><Key><PropertyRef Name="Npp"/><PropertyRef Name="Nk"/><PropertyRef Name="Nn"/><PropertyRef Name="Nqn"/></Key>
<Property Name="Npp" Type="Edm.String" MaxLength="10" Nullable="false"/>
<Property Name="Nk" Type="Edm.String" MaxLength="10" Nullable="false"/>
<Property Name="Nn" Type="Edm.String" MaxLength="5" Nullable="false"/>
<Property Name="Nqn" Type="Edm.String" MaxLength="6" Nullable="false"/>
<NavigationProperty Name="toNp" Type="Qn.Np" Nullable="false"><ReferentialConstraint Property="Npp" ReferencedProperty="Npp"/><ReferentialConstraint Property="Nk" ReferencedProperty="Nk"/><ReferentialConstraint Property="Nn" ReferencedProperty="Nn"/></NavigationProperty>
<NavigationProperty Name="toNo" Type="Qn.No" Nullable="false"><ReferentialConstraint Property="Nk" ReferencedProperty="Nk"/></NavigationProperty>
<NavigationProperty Name="toNi" Type="Qn.Ni" Nullable="false"><ReferentialConstraint Property="Nk" ReferencedProperty="Nk"/><ReferentialConstraint Property="Nn" ReferencedProperty="Nn"/></NavigationProperty>
</EntityType>
</Schema></edmx:DataServices></edmx:Edmx>`;
        const orders = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'];
        const supplied = {
            Nos: orders.map((Nk) => ({ Nk })),
            Nis: [...orders, 'A1', 'A2', 'A3'].map((Nk, index) => ({
                Nk,
                Nn: index < orders.length ? '00010' : '00020'
            }))
        };

        // When a run adds orders, items, plans and plan lines
        const [added] = await addRuns(content, ['Nos', 'Nis', 'Nps', 'Nqs'], supplied, [10]);

        // Then every plan and plan line the run asks for is kept, and each references an item that exists
        const items = new Set(added.Nis.map(({ Nk, Nn }) => `${String(Nk)}/${String(Nn)}`));
        expect(added.Nps).toHaveLength(10);
        expect(added.Nqs).toHaveLength(10);
        expect(added.Nps.filter(({ Nk, Nn }) => !items.has(`${String(Nk)}/${String(Nn)}`))).toEqual([]);
    }, 60_000);
});

describe('the order relationship planning tries parents in', () => {
    const supplied = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'].map((Pk) => ({ Pk }));
    const added = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6'].map((Pk) => ({ Pk }));
    const existingRows = supplied.map(({ Pk }, index) => ({ Ci: index, Pk }));

    it('keeps new parents that give a key part in their planned order, which their children numbered per parent follow', () => {
        // Given new parents next to supplied parents each referenced once
        const { candidates } = indexedRelationshipDomain([...supplied, ...added], existingRows, supplied, true);
        const { candidates: references } = indexedRelationshipDomain(
            [...supplied, ...added],
            existingRows,
            supplied,
            false
        );

        // Then the new parents come first: in the order planned when they give their children a key part, and in
        // an order of their own when the children only reference them
        expect(candidates.slice(0, added.length)).toEqual(added);
        expect(references.slice(0, added.length)).not.toEqual(added);
        expect(
            [...references.slice(0, added.length)].sort((left, right) =>
                String(left.Pk).localeCompare(String(right.Pk))
            )
        ).toEqual(added);
    });

    it('takes the supplied parents equally referenced in an order of their own for each count of rows', () => {
        // Given supplied parents each referenced once, then each referenced once more by another run's rows
        const first = indexedRelationshipDomain(supplied, existingRows, supplied).candidates;
        const second = indexedRelationshipDomain(
            supplied,
            [...existingRows, ...existingRows.map((row) => ({ ...row, Ci: row.Ci + supplied.length }))],
            supplied
        ).candidates;

        // Then both orders hold every parent, and they differ
        expect([...first].sort((left, right) => String(left.Pk).localeCompare(String(right.Pk)))).toEqual(supplied);
        expect(second).not.toEqual(first);
    });
});

describe('the key parts rows added to earlier rows draw at their position', () => {
    /**
     * An entity of string keys and properties.
     * @param entitySetName the entity set
     * @param keys the key parts
     * @returns the entity
     */
    function entity(entitySetName: string, keys: ReadonlyArray<string>): SchemaEntity {
        return {
            name: entitySetName,
            entitySetName,
            properties: keys.map((name) => ({
                name,
                primitiveType: 'string',
                nullable: false,
                isKey: true,
                annotations: []
            }))
        };
    }

    /**
     * A relationship that maps each property onto the same name.
     * @param fromEntitySet the set that takes the values
     * @param toEntitySet the set that offers them
     * @param names the mapped properties
     * @param targetCardinality how many rows the reference reaches
     * @returns the relationship
     */
    function reference(
        fromEntitySet: string,
        toEntitySet: string,
        names: ReadonlyArray<string>,
        targetCardinality: SchemaRelationship['targetCardinality'] = 'one'
    ): SchemaRelationship {
        return {
            name: `${fromEntitySet}_${toEntitySet}`,
            fromEntitySet,
            toEntitySet,
            provenance: 'explicit',
            targetCardinality,
            mappings: names.map((name) => ({ sourceProperty: name, targetProperty: name }))
        };
    }

    const banks = entity('Ubs', ['Ub']);
    const contacts = entity('Ucs', ['Ub', 'Uc', 'Ud']);
    const graphOf = (...relationships: SchemaRelationship[]): SchemaGraph => ({
        namespace: 'Qu',
        entities: [banks, contacts, entity('Uls', ['Ub', 'Uc', 'Ul'])],
        relationships
    });

    it('moves the key parts of a child of its own, but not those it takes from its parent or others reference', () => {
        // Given contacts under a bank, whose contact number lines reference
        const graph = graphOf(reference('Ucs', 'Ubs', ['Ub']), reference('Uls', 'Ucs', ['Ub', 'Uc']));

        // Then only the part no reference maps moves
        expect([...keyPartsAtPosition(graph, contacts)]).toEqual(['Ud']);
    });

    it('moves none of a set that takes no key part from a parent', () => {
        expect([...keyPartsAtPosition(graphOf(), contacts)]).toEqual([]);
        expect([...keyPartsAtPosition(graphOf(reference('Ucs', 'Ubs', ['Ub'])), banks)]).toEqual([]);
    });

    it('moves none of a set whose key part a reference to many rows maps, from the set or to it', () => {
        // Given contacts whose key comes through a reference to many banks, and contacts lines take through one
        const fromSet = graphOf(reference('Ucs', 'Ubs', ['Ub'], 'many'));
        const toSet = graphOf(reference('Ucs', 'Ubs', ['Ub']), reference('Uls', 'Ucs', ['Ub', 'Uc'], 'many'));

        // Then no key part moves: which set is the parent was not stated
        expect([...keyPartsAtPosition(fromSet, contacts)]).toEqual([]);
        expect([...keyPartsAtPosition(toSet, contacts)]).toEqual([]);
    });
});

describe('the parent view of its children', () => {
    /**
     * An entity of string properties, the first `keyCount` of them keys.
     * @param entitySetName the entity set
     * @param names the properties
     * @param keyCount how many of them, from the first, are keys
     * @returns the entity
     */
    function entity(entitySetName: string, names: ReadonlyArray<string>, keyCount: number): SchemaEntity {
        return {
            name: entitySetName,
            entitySetName,
            properties: names.map((name, index) => ({
                name,
                primitiveType: 'string',
                nullable: false,
                isKey: index < keyCount,
                annotations: []
            }))
        };
    }

    /**
     * An inferred relationship that maps each property onto the same name.
     * @param fromEntitySet the set that takes the values
     * @param toEntitySet the set that offers them
     * @param names the mapped properties
     * @param targetCardinality how many rows the reference reaches
     * @returns the relationship
     */
    function inferred(
        fromEntitySet: string,
        toEntitySet: string,
        names: ReadonlyArray<string>,
        targetCardinality: SchemaRelationship['targetCardinality']
    ): SchemaRelationship {
        return {
            name: `${fromEntitySet}_${toEntitySet}`,
            fromEntitySet,
            toEntitySet,
            provenance: 'inferred',
            targetCardinality,
            mappings: names.map((name) => ({ sourceProperty: name, targetProperty: name }))
        };
    }

    const signatures = (graph: SchemaGraph): string[] =>
        generationRelationships(graph).map(({ fromEntitySet, toEntitySet }) => `${fromEntitySet}>${toEntitySet}`);

    it('does not give an order the key of one of its items, which take it from the order instead', () => {
        // Given orders listing items by the order number, and items referencing their order, with draft keys
        // the draft-key names do not cover
        const graph: SchemaGraph = {
            namespace: 'Qy',
            entities: [entity('Yos', ['Yo', 'Yod'], 2), entity('Yis', ['Yo', 'Yi', 'Yid', 'Yod'], 3)],
            relationships: [inferred('Yos', 'Yis', ['Yo'], 'many'), inferred('Yis', 'Yos', ['Yo', 'Yod'], 'many')]
        };

        // Then the items reference their order, and the order takes nothing from its items
        expect(signatures(graph)).toEqual(['Yis>Yos']);
    });

    it('keeps a parent column that is not a key picking a child, and a reference that maps the whole key', () => {
        // Given parents whose own columns name a child's key parts, and children listing a whole-key target
        const graph: SchemaGraph = {
            namespace: 'Qy',
            entities: [entity('Yps', ['Yp', 'Ym'], 1), entity('Ycs', ['Ym', 'Yz'], 2), entity('Yts', ['Ym'], 1)],
            relationships: [inferred('Yps', 'Ycs', ['Ym'], 'many'), inferred('Ycs', 'Yts', ['Ym'], 'many')]
        };

        // Then both stay
        expect(signatures(graph).sort()).toEqual(['Ycs>Yts', 'Yps>Ycs']);
    });
});

describe('rows added to a set whose key takes its values from a value help', () => {
    it('take key parts of their own that the run before did not take', async () => {
        // Given a set keyed by a code from a value help keyed by more than the code, and two parts of its own,
        // generated together with the value help, so the second run binds the code to the codes the first run wrote
        // to the value help, which the first run did not draw from
        const content = `<?xml version="1.0"?>
<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices>
<Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Qw">
<EntityType Name="Wv"><Key><PropertyRef Name="Wc"/><PropertyRef Name="Wl"/></Key><Property Name="Wc" Type="Edm.String" Nullable="false" MaxLength="10"/><Property Name="Wl" Type="Edm.String" Nullable="false" MaxLength="2"/></EntityType>
<EntityType Name="Wo"><Key><PropertyRef Name="Wc"/><PropertyRef Name="Wa"/><PropertyRef Name="Wb"/></Key>
<Property Name="Wc" Type="Edm.String" Nullable="false" MaxLength="10">
<Annotation Term="com.sap.vocabularies.Common.v1.ValueList"><Record>
<PropertyValue Property="CollectionPath" String="Wvs"/>
<PropertyValue Property="Parameters"><Collection>
<Record Type="com.sap.vocabularies.Common.v1.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="Wc"/><PropertyValue Property="ValueListProperty" String="Wc"/></Record>
</Collection></PropertyValue></Record></Annotation>
</Property>
<Property Name="Wa" Type="Edm.String" Nullable="false" MaxLength="10"/>
<Property Name="Wb" Type="Edm.String" Nullable="false" MaxLength="10"/>
</EntityType>
<EntityContainer Name="C"><EntitySet Name="Wvs" EntityType="Qw.Wv"/><EntitySet Name="Wos" EntityType="Qw.Wo"/></EntityContainer>
</Schema></edmx:DataServices></edmx:Edmx>`;

        // When three runs add ten rows each
        const runs = await addRuns(content, ['Wvs', 'Wos'], {}, [10, 10, 10]);

        // Then every run adds its rows, and no run's rows take the own key parts of the rows before them
        const added = runs.map((resources, index) => resources.Wos.slice(index === 0 ? 0 : runs[index - 1].Wos.length));
        expect(added.map((rows) => rows.length)).toEqual([10, 10, 10]);
        for (const part of ['Wa', 'Wb']) {
            const taken = new Set<unknown>();
            for (const rows of added) {
                const values = rows.map((row) => row[part]);
                expect(values.filter((value) => taken.has(value))).toEqual([]);
                values.forEach((value) => taken.add(value));
            }
        }
    }, 60_000);
});

describe('the key index of rows added to supplied rows', () => {
    it('gives the new rows the indexes after the supplied ones, and the stand-ins the indexes before', () => {
        // Given five rows, three of which stand in for supplied rows
        const keyIndex = appendedKeyIndex(5, 3);

        // Then the two new rows come first, and every index is taken once
        expect([0, 1, 2, 3, 4].map(keyIndex)).toEqual([3, 4, 0, 1, 2]);
    });

    it('keeps each row at its own index without stand-ins, or when only stand-ins fit', () => {
        expect([0, 1, 2].map(appendedKeyIndex(3, 0))).toEqual([0, 1, 2]);
        expect([0, 1, 2].map(appendedKeyIndex(3, 5))).toEqual([0, 1, 2]);
    });
});

describe('the key plan', () => {
    /**
     * An entity keyed by integer parts of the given value ranges, each from 1.
     * @param sizes how many values each key part takes
     * @returns the entity
     */
    function entityKeyedBy(sizes: ReadonlyArray<number>): SchemaEntity {
        return {
            name: 'Zs',
            entitySetName: 'Zs',
            properties: sizes.map((size, index) => ({
                name: `Z${index}`,
                primitiveType: 'int',
                nullable: false,
                isKey: true,
                numericMinimum: 1,
                numericMaximum: size,
                annotations: []
            }))
        };
    }

    const tuples = (sizes: ReadonlyArray<number>, rows: ReadonlyArray<number>): number[][] => {
        const plan = keyPlan(entityKeyedBy(sizes), 1_000, new Map(), new Map(), new Set(), 1);
        return rows.map((row) => sizes.map((_size, index) => plan.ordinals.get(`Z${index}`)?.(row) ?? -1));
    };
    const range = (from: number, to: number): number[] => Array.from({ length: to - from }, (_unused, i) => from + i);

    it('gives every row of the capacity a key of its own', () => {
        // Given key parts of 4, 6 and 9 values, which share factors
        const keys = tuples([4, 6, 9], range(0, 4 * 6 * 9)).map((tuple) => tuple.join());

        // Then all 216 rows take distinct keys
        expect(new Set(keys).size).toBe(216);
    });

    it('keeps the first block in order, and takes each later block of the first part in an order of its own', () => {
        // Given a first key part of ten values
        const blocks = [0, 10, 20].map((from) => tuples([10, 1000], range(from, from + 10)));

        // Then the first block counts up, and each block takes the ten values in another order
        expect(blocks[0].map(([first]) => first)).toEqual(range(0, 10));
        const orders = blocks.map((block) => block.map(([first]) => first).join());
        expect(new Set(orders).size).toBe(3);
        blocks.forEach((block) =>
            expect([...block.map(([first]) => first)].sort((a, b) => a - b)).toEqual(range(0, 10))
        );
    });

    it('bounds a key drawn from the packaged samples of its role by their number', () => {
        // Given a set keyed by a language column wide enough for any code, routed to the language role
        const entity: SchemaEntity = {
            name: 'Ls',
            entitySetName: 'Ls',
            properties: [
                { name: 'Ll', primitiveType: 'string', nullable: false, isKey: true, maxLength: 14, annotations: [] }
            ]
        };
        const classifications = new Map([
            ['Ls.Ll', { role: 'language', confidence: 1, source: 'metadata' } as SemanticClassification]
        ]);

        // Then it plans as many rows as there are packaged languages, each with its own ordinal
        const plan = keyPlan(entity, 1_000, new Map(), classifications, new Set(), 1);
        const languages = roleSamples('language') ?? [];
        expect(plan.rowCount).toBe(languages.length);
        expect(new Set(range(0, plan.rowCount).map((row) => plan.ordinals.get('Ll')?.(row))).size).toBe(
            languages.length
        );
    });

    it('steps a part by one over a role whose provider may write fewer values than the column holds', () => {
        // Given a set keyed by a currency, whose twenty values the plan knows, and a period routed to a role whose
        // key domain is not declared, written by a provider that wraps after five values
        const entity: SchemaEntity = {
            name: 'Ys',
            entitySetName: 'Ys',
            properties: ['Yc', 'Yp'].map((name) => ({
                name,
                primitiveType: 'string',
                nullable: false,
                isKey: true,
                maxLength: 7,
                annotations: []
            }))
        };
        const classifications = new Map([
            ['Ys.Yc', { role: 'currency', confidence: 1, source: 'metadata' } as SemanticClassification],
            ['Ys.Yp', { role: 'year', confidence: 1, source: 'metadata' } as SemanticClassification]
        ]);
        const plan = keyPlan(entity, 1_000, new Map(), classifications, new Set(), 1);

        // Then five blocks of twenty rows keep distinct keys after the provider wraps the period
        const written = range(0, 100).map(
            (row) => `${plan.ordinals.get('Yc')?.(row)}/${(plan.ordinals.get('Yp')?.(row) ?? 0) % 5}`
        );
        expect(new Set(written).size).toBe(100);
    });

    it('steps a later part by a whole block, so the next block takes none of its values again', () => {
        // Given a first key part of ten values and a second of a thousand
        const second = (from: number): Set<number> =>
            new Set(tuples([10, 1000], range(from, from + 10)).map(([, value]) => value));

        // Then consecutive blocks share no value of the second part
        const [first, next] = [second(0), second(10)];
        expect([...next].filter((value) => first.has(value))).toEqual([]);
    });
});

describe('a child of two parents keyed alike', () => {
    it('keeps its rows when the parents take their keys from their own parents only in a later pass', async () => {
        // Given orders, versions of the orders and items of the orders with supplied rows, item nodes of the
        // versions, and requests that reference an item and its node, assigned before either takes its order
        const content = `<?xml version="1.0" encoding="utf-8"?>
<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx"><edmx:DataServices>
<Schema Namespace="Qt" xmlns="http://docs.oasis-open.org/odata/ns/edm">
<EntityType Name="Tp"><Key><PropertyRef Name="To"/></Key><Property Name="To" Type="Edm.String" MaxLength="10" Nullable="false"/></EntityType>
<EntityType Name="Tv"><Key><PropertyRef Name="To"/></Key><Property Name="To" Type="Edm.String" MaxLength="10" Nullable="false"/>
<NavigationProperty Name="toTp" Type="Qt.Tp" Nullable="false"><ReferentialConstraint Property="To" ReferencedProperty="To"/></NavigationProperty></EntityType>
<EntityType Name="Ti"><Key><PropertyRef Name="To"/><PropertyRef Name="Tn"/></Key>
<Property Name="To" Type="Edm.String" MaxLength="10" Nullable="false"/><Property Name="Tn" Type="Edm.String" MaxLength="5" Nullable="false"/>
<NavigationProperty Name="toTp" Type="Qt.Tp" Nullable="false"><ReferentialConstraint Property="To" ReferencedProperty="To"/></NavigationProperty></EntityType>
<EntityType Name="Th"><Key><PropertyRef Name="To"/><PropertyRef Name="Tn"/></Key>
<Property Name="To" Type="Edm.String" MaxLength="10" Nullable="false"/><Property Name="Tn" Type="Edm.String" MaxLength="5" Nullable="false"/>
<NavigationProperty Name="toTv" Type="Qt.Tv" Nullable="false"><ReferentialConstraint Property="To" ReferencedProperty="To"/></NavigationProperty></EntityType>
<EntityType Name="Ta"><Key><PropertyRef Name="To"/><PropertyRef Name="Tn"/><PropertyRef Name="Tr"/></Key>
<Property Name="To" Type="Edm.String" MaxLength="10" Nullable="false"/><Property Name="Tn" Type="Edm.String" MaxLength="5" Nullable="false"/>
<Property Name="Tr" Type="Edm.String" MaxLength="10" Nullable="false"/>
<NavigationProperty Name="toTi" Type="Qt.Ti" Nullable="false"><ReferentialConstraint Property="To" ReferencedProperty="To"/><ReferentialConstraint Property="Tn" ReferencedProperty="Tn"/></NavigationProperty>
<NavigationProperty Name="toTh" Type="Qt.Th" Nullable="false"><ReferentialConstraint Property="To" ReferencedProperty="To"/><ReferentialConstraint Property="Tn" ReferencedProperty="Tn"/></NavigationProperty></EntityType>
<EntityContainer Name="C"><EntitySet Name="Tps" EntityType="Qt.Tp"/><EntitySet Name="Tvs" EntityType="Qt.Tv"><NavigationPropertyBinding Path="toTp" Target="Tps"/></EntitySet>
<EntitySet Name="Tis" EntityType="Qt.Ti"><NavigationPropertyBinding Path="toTp" Target="Tps"/></EntitySet>
<EntitySet Name="Ths" EntityType="Qt.Th"><NavigationPropertyBinding Path="toTv" Target="Tvs"/></EntitySet>
<EntitySet Name="Tas" EntityType="Qt.Ta"><NavigationPropertyBinding Path="toTi" Target="Tis"/><NavigationPropertyBinding Path="toTh" Target="Ths"/></EntitySet>
</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
        const supplied = {
            Tps: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'].map((To) => ({ To })),
            Tvs: ['P1', 'P2', 'P3', 'P4'].map((To) => ({ To })),
            Tis: ['10', '20', '30'].map((Tn) => ({ To: 'P1', Tn }))
        };

        // When a run adds ten rows to each set
        const [run] = await addRuns(content, ['Tps', 'Tvs', 'Tis', 'Ths', 'Tas'], supplied, [10]);

        // Then the requests keep their ten rows, each referencing an item and a node of the same order
        expect(run.Tas).toHaveLength(10);
        const pairs = (rows: ReadonlyArray<MockDataRow>): Set<string> =>
            new Set(rows.map(({ To, Tn }) => `${To}/${Tn}`));
        const [items, nodes] = [pairs(run.Tis), pairs(run.Ths)];
        expect(run.Tas.filter(({ To, Tn }) => !items.has(`${To}/${Tn}`) || !nodes.has(`${To}/${Tn}`))).toEqual([]);
    }, 60_000);
});
