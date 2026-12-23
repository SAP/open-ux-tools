import { generateServiceForTesting, validateGeneratedResult } from '../../src/index.js';
import { packagedBanks } from '../../src/semantics/bank-store.js';
import type { MockDataGeneratorRuntime, MockDataServiceRequest, SemanticClassification } from '../../src/types.js';

// Invented, public-safe service model with meaningless names. A value help of units of measure whose code names a
// free-text field, and an owner whose quantity is measured in a unit drawn from that list. A role that writes codes
// from a closed bank is its own domain, so its code keeps that role even when the code's text reads as narrative.

const content = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Z">
<EntityType Name="Qp"><Key><PropertyRef Name="ID"/></Key>
<Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="Qw" Type="Edm.Decimal" Precision="13" Scale="3"/>
<Property Name="Qz" Type="Edm.String" MaxLength="100"/>
<NavigationProperty Name="Qy" Type="Z.Qm"><ReferentialConstraint Property="Qz" ReferencedProperty="Kc"/></NavigationProperty>
</EntityType>
<EntityType Name="Qm"><Key><PropertyRef Name="Kc"/></Key>
<Property Name="Kc" Type="Edm.String" Nullable="false" MaxLength="100"/>
<Property Name="Qn" Type="Edm.String" MaxLength="255"/>
</EntityType>
<EntityContainer Name="C"><EntitySet Name="Qps" EntityType="Z.Qp"><NavigationPropertyBinding Path="Qy" Target="Qms"/></EntitySet><EntitySet Name="Qms" EntityType="Z.Qm"/></EntityContainer>
<Annotations Target="Z.Qm/Kc"><Annotation Term="Common.Text" Path="Qn"/></Annotations>
<Annotations Target="Z.Qp/Qw"><Annotation Term="Measures.Unit" Path="Qz"/></Annotations>
<Annotations Target="Z.Qp/Qz">
  <Annotation Term="Common.ValueList"><Record>
    <PropertyValue Property="CollectionPath" String="Qms"/>
    <PropertyValue Property="Parameters"><Collection>
      <Record Type="Common.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="Qz"/><PropertyValue Property="ValueListProperty" String="Kc"/></Record>
      <Record Type="Common.ValueListParameterDisplayOnly"><PropertyValue Property="ValueListProperty" String="Qn"/></Record>
    </Collection></PropertyValue>
  </Record></Annotation>
</Annotations>
</Schema></edmx:DataServices></edmx:Edmx>`;

const request: MockDataServiceRequest = {
    metadata: { format: 'edmx', content },
    service: { urlPath: '/z', odataVersion: '4.0' },
    targets: ['Qps', 'Qms'].map((name) => ({ name, kind: 'entity-set' as const })),
    existingData: {}
};

const roles: Readonly<Record<string, string>> = { Kc: 'unit_of_measure', Qz: 'unit_of_measure', Qn: 'description' };

const runtime: MockDataGeneratorRuntime = {
    classifier: {
        fingerprint: 'unit-code-list-text',
        classify: async (input): Promise<SemanticClassification> =>
            roles[input.propertyName]
                ? { role: roles[input.propertyName], confidence: 1, source: 'classifier' }
                : { role: 'unknown', confidence: 1, source: 'unknown', top: [{ role: 'unknown', confidence: 1 }] }
    }
};

const options = { seed: 3, rowsPerEntity: 8 } as const;

describe('a unit code list whose code names a free text', () => {
    it('keeps unit codes in the list and in the fields measured by it', async () => {
        // given a unit value help whose code text the classifier reads as a description

        // when rows are generated
        const result = await generateServiceForTesting(request, options, runtime);

        // then the list's codes and the owner's units are units of measure
        const units = new Set(packagedBanks().units.map((code) => code.toUpperCase()));
        const codes = result.resources.Qms.map(({ Kc }) => String(Kc));
        const owned = result.resources.Qps.map(({ Qz }) => Qz).filter(
            (value): value is string => typeof value === 'string'
        );
        expect(codes.length).toBeGreaterThan(0);
        expect(codes.filter((code) => !units.has(code.toUpperCase()))).toEqual([]);
        expect(owned.length).toBeGreaterThan(0);
        expect(owned.filter((code) => !units.has(code.toUpperCase()))).toEqual([]);
        expect(() => validateGeneratedResult(request, result, options)).not.toThrow();
    });
});
