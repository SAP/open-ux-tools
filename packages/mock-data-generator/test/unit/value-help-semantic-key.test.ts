import { generateServiceForTesting, validateGeneratedResult } from '../../src/index.js';
import type { MockDataServiceRequest } from '../../src/types.js';

// Invented, public-safe service model with meaningless names. An owner draws `Pb` from list VBs and the pair
// (`Sa`, `Pb`) from list VAs, whose key is the pair and whose semantic key is `Sa` alone. When the owner takes its
// `Pb` from VBs first, VAs has no row for that `Pb` and gains one; that row must not repeat an `Sa` already in VAs,
// since a semantic key identifies one row.

const vl = (
    field: string,
    collection: string,
    pairs: ReadonlyArray<readonly [string, string]>
): string => `<Annotations Target="Z.O/${field}"><Annotation Term="Common.ValueList"><Record>
<PropertyValue Property="CollectionPath" String="${collection}"/><PropertyValue Property="Parameters"><Collection>
${pairs.map(([l, v]) => `<Record Type="Common.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${l}"/><PropertyValue Property="ValueListProperty" String="${v}"/></Record>`).join('')}
</Collection></PropertyValue></Record></Annotation></Annotations>`;
const content = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Z">
<EntityType Name="O"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="Pb" Type="Edm.String" MaxLength="4"/><Property Name="Sa" Type="Edm.String" MaxLength="4"/><Property Name="Gc" Type="Edm.String" MaxLength="4"/></EntityType>
<EntityType Name="VA"><Key><PropertyRef Name="Sa"/><PropertyRef Name="Pb"/></Key><Property Name="Sa" Type="Edm.String" Nullable="false" MaxLength="4"/><Property Name="Pb" Type="Edm.String" Nullable="false" MaxLength="4"/><Property Name="St" Type="Edm.String" MaxLength="16"/></EntityType>
<EntityType Name="VB"><Key><PropertyRef Name="Pb"/></Key><Property Name="Pb" Type="Edm.String" Nullable="false" MaxLength="4"/><Property Name="Gc" Type="Edm.String" MaxLength="4"/><Property Name="Pt" Type="Edm.String" MaxLength="30"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="Os" EntityType="Z.O"/><EntitySet Name="VAs" EntityType="Z.VA"/><EntitySet Name="VBs" EntityType="Z.VB"/></EntityContainer>
<Annotations Target="Z.VA"><Annotation Term="Common.SemanticKey"><Collection><PropertyPath>Sa</PropertyPath></Collection></Annotation></Annotations>
${vl('Sa', 'VAs', [
    ['Sa', 'Sa'],
    ['Pb', 'Pb']
])}
${vl('Pb', 'VBs', [
    ['Pb', 'Pb'],
    ['Gc', 'Gc']
])}
</Schema></edmx:DataServices></edmx:Edmx>`;
const request: MockDataServiceRequest = {
    metadata: { format: 'edmx', content },
    service: { urlPath: '/z', odataVersion: '4.0' },
    targets: ['Os', 'VAs', 'VBs'].map((name) => ({ name, kind: 'entity-set' as const })),
    existingData: {}
};
const options = { mode: 'deterministic', seed: 1, rowsPerEntity: 10 } as const;

describe('value-help rows added for owner tuples', () => {
    it('take an unused semantic key in the form of the list', async () => {
        // given an owner whose shared field comes first from another list

        // when rows are generated
        const result = await generateServiceForTesting(request, options);

        // then the list's semantic key never repeats, its new codes keep the list's form,
        // and every owner tuple is a row of both lists
        const lists = result.resources;
        const codes = lists.VAs.map(({ Sa }) => String(Sa));
        expect(new Set(codes).size).toBe(codes.length);
        const form = codes[0].replace(/\d+$/u, '');
        expect(codes.every((code) => code.startsWith(form) && /\d$/u.test(code))).toBe(true);
        for (const owner of lists.Os) {
            expect(lists.VAs.some(({ Sa, Pb }) => Sa === owner.Sa && Pb === owner.Pb)).toBe(true);
            expect(lists.VBs.some(({ Pb, Gc }) => Pb === owner.Pb && Gc === owner.Gc)).toBe(true);
        }
        expect(() => validateGeneratedResult(request, result, options)).not.toThrow();
    });
});
