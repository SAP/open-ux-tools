import { parseServiceMetadata } from '../../src/schema/parse-metadata.js';

/**
 * A value list with two parameters: `Mo.Pk` reads `Mps`, which also returns `Mk`; `Mo.Mk` itself reads `Mas`.
 * So the value-help column `Mps.Mk` feeds a field that draws from `Mas`. Names are meaningless on purpose.
 *
 * @returns the metadata
 */
function metadata(): string {
    const parameter = (local: string, remote: string): string =>
        `<Record Type="Common.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${local}"/><PropertyValue Property="ValueListProperty" String="${remote}"/></Record>`;
    const valueList = (target: string, collection: string, parameters: string): string =>
        `<Annotations Target="Ms.Mo/${target}"><Annotation Term="Common.ValueList"><Record><PropertyValue Property="CollectionPath" String="${collection}"/><PropertyValue Property="Parameters"><Collection>${parameters}</Collection></PropertyValue></Record></Annotation></Annotations>`;
    return `<?xml version="1.0" encoding="utf-8"?>
<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx">
  <edmx:DataServices>
    <Schema Namespace="Ms" xmlns="http://docs.oasis-open.org/odata/ns/edm">
      <EntityContainer Name="EntityContainer">
        <EntitySet Name="Mas" EntityType="Ms.Ma"/>
        <EntitySet Name="Mps" EntityType="Ms.Mp"/>
        <EntitySet Name="Mos" EntityType="Ms.Mo"/>
      </EntityContainer>
      <EntityType Name="Ma"><Key><PropertyRef Name="Mk"/></Key><Property Name="Mk" Type="Edm.String" Nullable="false" MaxLength="8"/></EntityType>
      <EntityType Name="Mp"><Key><PropertyRef Name="Pk"/></Key><Property Name="Pk" Type="Edm.String" Nullable="false" MaxLength="8"/><Property Name="Mk" Type="Edm.String" MaxLength="8"/></EntityType>
      <EntityType Name="Mo"><Key><PropertyRef Name="Ok"/></Key><Property Name="Ok" Type="Edm.String" Nullable="false" MaxLength="8"/><Property Name="Mk" Type="Edm.String" MaxLength="8"/><Property Name="Pk" Type="Edm.String" MaxLength="8"/></EntityType>
      ${valueList('Mk', 'Mas', parameter('Mk', 'Mk'))}
      ${valueList('Pk', 'Mps', parameter('Pk', 'Pk') + parameter('Mk', 'Mk'))}
    </Schema>
  </edmx:DataServices>
</edmx:Edmx>`;
}

describe('derived value-help links', () => {
    it('declares the mapping of a derived value list as a parsed one does', () => {
        // given a value-help column that feeds a field drawing from another collection
        const graph = parseServiceMetadata(
            { format: 'edmx', content: metadata() },
            { urlPath: '/links', odataVersion: '4.0' }
        );

        // when the column's derived value list is read
        const column = graph.entities
            .find(({ entitySetName }) => entitySetName === 'Mps')
            ?.properties.find(({ name }) => name === 'Mk');

        // then it names the collection, the parameter and the mapping, like a value list declared in the metadata
        expect(column?.links).toMatchObject({
            valueListCollection: 'Mas',
            valueListParameters: [{ direction: 'InOut', localProperty: 'Mk', valueListProperty: 'Mk' }],
            valueListMappings: [{ localProperty: 'Mk', valueListProperty: 'Mk' }]
        });
    });
});
