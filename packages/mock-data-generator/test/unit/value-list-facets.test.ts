import { generateServiceForTesting, validateGeneratedResult } from '../../src/index.js';
import { parseServiceMetadata } from '../../src/schema/parse-metadata.js';
import { stringFacets } from '../../src/spec/facets.js';
import type { MockDataRow, MockDataServiceRequest } from '../../src/types.js';

// Invented, public-safe service models with meaningless names. A field declares a facet (digits or upper case) and
// takes its values from a value list whose column declares none. The list's codes are the only values the field may
// hold, so they must have the field's form; otherwise every value the field copies breaks its own facet.

const VALUE_LIST = 'com.sap.vocabularies.Common.v1.ValueList';
const IN_OUT = 'com.sap.vocabularies.Common.v1.ValueListParameterInOut';

function valueList(field: string, collection: string): string {
    return `<Annotations Target="Z.Qx/${field}" xmlns="http://docs.oasis-open.org/odata/ns/edm">
  <Annotation Term="${VALUE_LIST}">
    <Record>
      <PropertyValue Property="CollectionPath" String="${collection}"/>
      <PropertyValue Property="Parameters"><Collection>
        <Record Type="${IN_OUT}">
          <PropertyValue Property="LocalDataProperty" PropertyPath="${field}"/>
          <PropertyValue Property="ValueListProperty" String="Kv"/>
        </Record>
      </Collection></PropertyValue>
    </Record>
  </Annotation>
</Annotations>`;
}

function v2(localFacet: string): string {
    return `<edmx:Edmx Version="1.0" xmlns:edmx="http://schemas.microsoft.com/ado/2007/06/edmx" xmlns:m="http://schemas.microsoft.com/ado/2007/08/dataservices/metadata" xmlns:sap="http://www.sap.com/Protocols/SAPData"><edmx:DataServices m:DataServiceVersion="2.0">
<Schema Namespace="Z" xmlns="http://schemas.microsoft.com/ado/2008/09/edm">
<EntityType Name="Qx"><Key><PropertyRef Name="Qk"/></Key><Property Name="Qk" Type="Edm.String" Nullable="false" MaxLength="10"/><Property Name="Qa" Type="Edm.String" MaxLength="3" sap:display-format="${localFacet}"/><Property Name="Qb" Type="Edm.String" MaxLength="2" sap:display-format="${localFacet}"/></EntityType>
<EntityType Name="Va"><Key><PropertyRef Name="Kv"/></Key><Property Name="Kv" Type="Edm.String" Nullable="false" MaxLength="3" sap:text="Tv"/><Property Name="Tv" Type="Edm.String" MaxLength="60"/></EntityType>
<EntityType Name="Vb"><Key><PropertyRef Name="Kv"/></Key><Property Name="Kv" Type="Edm.String" Nullable="false" MaxLength="2" sap:text="Tv"/><Property Name="Tv" Type="Edm.String" MaxLength="60"/></EntityType>
<EntityContainer Name="C" m:IsDefaultEntityContainer="true"><EntitySet Name="Qxs" EntityType="Z.Qx"/><EntitySet Name="Vas" EntityType="Z.Va" sap:semantics="fixed-values"/><EntitySet Name="Vbs" EntityType="Z.Vb" sap:semantics="fixed-values"/></EntityContainer>
${valueList('Qa', 'Vas')}
${valueList('Qb', 'Vbs')}
</Schema></edmx:DataServices></edmx:Edmx>`;
}

function request(content: string): MockDataServiceRequest {
    return {
        metadata: { format: 'edmx', content },
        service: { urlPath: '/z/', odataVersion: '2.0' },
        targets: ['Qxs', 'Vas', 'Vbs'].map((name) => ({ name, kind: 'entity-set' as const })),
        existingData: {}
    };
}

function strings(rows: ReadonlyArray<MockDataRow> | undefined, name: string): string[] {
    return (rows ?? []).map((row) => row[name]).filter((value): value is string => typeof value === 'string');
}

const options = { mode: 'deterministic', seed: 11, rowsPerEntity: 12 } as const;

describe('value-list columns take the facets of the fields that draw from them', () => {
    it('gives a digit field digit codes from a list that declares no facet', async () => {
        // given two digit-sequence fields whose value lists' code columns declare no facet
        const content = v2('NonNegative');

        // when rows are generated
        const result = await generateServiceForTesting(request(content), options);

        // then the lists hold digit codes and the fields copy them
        for (const [set, name] of [
            ['Vas', 'Kv'],
            ['Vbs', 'Kv'],
            ['Qxs', 'Qa'],
            ['Qxs', 'Qb']
        ] as const) {
            const values = strings(result.resources[set], name);
            expect(values.length).toBeGreaterThan(0);
            expect(values.filter((value) => !/^\d+$/u.test(value))).toEqual([]);
        }
        expect(() => validateGeneratedResult(request(content), result, options)).not.toThrow();
    });

    it('gives an upper-case field upper-case codes', async () => {
        // given two upper-case fields whose value lists' code columns declare no facet
        const content = v2('UpperCase');

        // when rows are generated
        const result = await generateServiceForTesting(request(content), options);

        // then every code is upper case in the lists and the fields
        for (const [set, name] of [
            ['Vas', 'Kv'],
            ['Qxs', 'Qa']
        ] as const) {
            const values = strings(result.resources[set], name);
            expect(values.length).toBeGreaterThan(0);
            expect(values.filter((value) => value !== value.toUpperCase())).toEqual([]);
        }
    });

    it('derives the facet in the schema without adding annotations the classifier reads', () => {
        // given the digit-field model
        const graph = parseServiceMetadata({ format: 'edmx', content: v2('NonNegative') });

        // when the list's code column is read
        const code = graph.entities.find(({ entitySetName }) => entitySetName === 'Vas')?.properties[0];

        // then it holds digits, and its annotations are as declared
        expect(code && stringFacets(code)).toEqual({ digits: true, upperCase: false });
        expect(code?.annotations.some(({ term }) => /display-format|IsDigitSequence/iu.test(term))).toBe(false);
    });

    it('leaves a list that no faceted field draws from as declared', () => {
        // given fields without facets
        const graph = parseServiceMetadata({ format: 'edmx', content: v2('Date') });

        // when the list's code column is read
        const code = graph.entities.find(({ entitySetName }) => entitySetName === 'Vas')?.properties[0];

        // then it has no facet
        expect(code && stringFacets(code)).toEqual({ digits: false, upperCase: false });
    });
});
