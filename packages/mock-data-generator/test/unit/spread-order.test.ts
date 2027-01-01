import { generateService } from '../../src/public.js';
import { inSpreadOrder } from '../../src/ordering.js';
import type { MockDataRow } from '../../src/types.js';

describe('inSpreadOrder', () => {
    test.each([0, 1, 2, 3, 10, 89, 110, 1000])('keeps every entry of a list of %d once', (length) => {
        const list = Array.from({ length }, (_, index) => index);

        expect([...inSpreadOrder(list)].sort((left, right) => left - right)).toEqual(list);
        expect(inSpreadOrder(list)).toBe(inSpreadOrder(list));
    });

    test.each([40, 110, 999])('reaches every quarter of a list of %d with its first eight entries', (length) => {
        const list = Array.from({ length }, (_, index) => index);

        const quarters = inSpreadOrder(list)
            .slice(0, 8)
            .map((entry) => Math.floor((entry * 4) / length));
        expect(new Set(quarters)).toEqual(new Set([0, 1, 2, 3]));
    });
});

describe('new rows that choose from a long supplied value help', () => {
    test.each([
        { set: 'Trips', field: 'Guest', fieldText: 'GuestName', list: 'Guests', code: 'Number', text: 'FamilyName' },
        { set: 'Orders', field: 'Plant', fieldText: 'PlantRegion', list: 'Plants', code: 'Plant', text: 'Region' },
        { set: 'Exams', field: 'Room', fieldText: 'Building', list: 'Rooms', code: 'Room', text: 'BuildingName' },
        { set: 'Aa', field: 'Bb', fieldText: 'Cc', list: 'Dd', code: 'Ee', text: 'Ff' }
    ])('use the whole list for $set.$field', async ({ set, field, fieldText, list, code, text }) => {
        // A system returns a list sorted, with neighbours that share a text.
        const rows: MockDataRow[] = Array.from({ length: 100 }, (_, index) => ({
            [code]: String(1000 + index),
            [text]: `Group ${'ABCDEFGHIJ'[Math.floor(index / 10)]}`
        }));
        const { resources } = await generateService(
            {
                metadata: {
                    format: 'edmx',
                    content: `<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx"><edmx:DataServices>
                      <Schema Namespace="s" xmlns="http://docs.oasis-open.org/odata/ns/edm">
                        <EntityType Name="Owner"><Key><PropertyRef Name="ID"/></Key>
                          <Property Name="ID" Type="Edm.String" Nullable="false" MaxLength="10"/>
                          <Property Name="${field}" Type="Edm.String" MaxLength="4"/>
                          <Property Name="${fieldText}" Type="Edm.String" MaxLength="40"/></EntityType>
                        <EntityType Name="Entry"><Key><PropertyRef Name="${code}"/></Key>
                          <Property Name="${code}" Type="Edm.String" Nullable="false" MaxLength="4"/>
                          <Property Name="${text}" Type="Edm.String" MaxLength="40"/></EntityType>
                        <EntityContainer Name="C"><EntitySet Name="${set}" EntityType="s.Owner"/>
                          <EntitySet Name="${list}" EntityType="s.Entry"/></EntityContainer>
                        <Annotations Target="s.Owner/${field}">
                          <Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="${fieldText}"/>
                          <Annotation Term="com.sap.vocabularies.Common.v1.ValueList"><Record>
                            <PropertyValue Property="CollectionPath" String="${list}"/>
                            <PropertyValue Property="Parameters"><Collection>
                              <Record Type="com.sap.vocabularies.Common.v1.ValueListParameterInOut">
                                <PropertyValue Property="LocalDataProperty" PropertyPath="${field}"/>
                                <PropertyValue Property="ValueListProperty" String="${code}"/></Record>
                              <Record Type="com.sap.vocabularies.Common.v1.ValueListParameterOut">
                                <PropertyValue Property="LocalDataProperty" PropertyPath="${fieldText}"/>
                                <PropertyValue Property="ValueListProperty" String="${text}"/></Record>
                            </Collection></PropertyValue></Record></Annotation></Annotations>
                      </Schema></edmx:DataServices></edmx:Edmx>`
                },
                service: { urlPath: '/s/', odataVersion: '4.0' },
                targets: [{ name: set, kind: 'entity-set' }],
                existingData: {
                    [list]: {
                        contributor: { present: false },
                        initialRows: { source: 'json', present: true, rows }
                    }
                }
            },
            { mode: 'deterministic', rowsPerEntity: 10, seed: 1 }
        );

        const textOf = new Map(rows.map((row) => [row[code], row[text]]));
        expect(resources[set].map((row) => row[fieldText])).toEqual(
            resources[set].map((row) => textOf.get(row[field]))
        );
        expect(new Set(resources[set].map((row) => row[fieldText])).size).toBeGreaterThanOrEqual(6);
    });
});
