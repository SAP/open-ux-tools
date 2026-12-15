import { generateServiceForTesting } from '../../src/index.js';
import { generationRelationships } from '../../src/generation/deterministic.js';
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
