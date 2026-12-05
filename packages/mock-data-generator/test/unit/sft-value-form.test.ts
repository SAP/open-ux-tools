import { generateServiceForTesting, validateGeneratedResult } from '../../src/index.js';
import type { SftGenerator } from '../../src/types.js';

// Invented, public-safe service model with meaningless names. A value help, whose upper-case key and text the model
// writes as a code/text domain, and an owner field that draws from it. Keys skip the steps that later put generated
// strings in their facet form or withhold a field name, so a model value has to have the field's form when it is
// accepted; a field name is no value at all, and its row keeps the deterministic one.

const metadata = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Z">
<EntityType Name="Qo"><Key><PropertyRef Name="ID"/></Key>
<Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="QzPart" Type="Edm.String" MaxLength="24"/>
<Property Name="Wn" Type="Edm.String" MaxLength="4"/>
</EntityType>
<EntityType Name="Vh"><Key><PropertyRef Name="QzPart"/></Key>
<Property Name="QzPart" Type="Edm.String" Nullable="false" MaxLength="24"/>
<Property Name="Vt" Type="Edm.String" MaxLength="60"/>
</EntityType>
<EntityContainer Name="C"><EntitySet Name="Qos" EntityType="Z.Qo"/><EntitySet Name="Vhs" EntityType="Z.Vh"/></EntityContainer>
<Annotations Target="Z.Vh/QzPart">
  <Annotation Term="Common.Text" Path="Vt"/>
  <Annotation Term="Common.IsUpperCase"/>
</Annotations>
<Annotations Target="Z.Qo/QzPart">
  <Annotation Term="Common.IsUpperCase"/>
  <Annotation Term="Common.ValueList"><Record>
    <PropertyValue Property="CollectionPath" String="Vhs"/>
    <PropertyValue Property="Parameters"><Collection>
      <Record Type="Common.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="QzPart"/><PropertyValue Property="ValueListProperty" String="QzPart"/></Record>
    </Collection></PropertyValue>
  </Record></Annotation>
</Annotations>
<Annotations Target="Z.Qo/Wn"><Annotation Term="Common.IsDigitSequence"/></Annotations>
</Schema></edmx:DataServices></edmx:Edmx>`;

const request = {
    metadata: { format: 'edmx', content: metadata },
    service: { urlPath: '/z', odataVersion: '4.0' },
    targets: [
        { name: 'Qos', kind: 'entity-set' },
        { name: 'Vhs', kind: 'entity-set' }
    ],
    existingData: {}
} as const;

const keys = ['QzPart', 'temp-run', 'Mixed/Form', 'RX-4', 'qz part', 'BL-6'];
const owners = ['QzPart', 'abc', 'k-9', 'QZ-1', 'Qz Part', 'zz'];

const sft: SftGenerator = {
    fingerprint: 'value-form',
    generate: async (input) => ({
        rows: Array.from({ length: input.rowCount }, (_unused, row) =>
            Object.fromEntries(
                input.fields.map(({ name }) => {
                    if (input.entityName === 'Vh') {
                        return [name, name === 'QzPart' ? keys[row % keys.length] : `Caption ${row}`];
                    }
                    return [name, name === 'Wn' ? `x${row}` : owners[row % owners.length]];
                })
            )
        )
    })
};

const options = { seed: 5, rowsPerEntity: 6, sftModelRows: 6 } as const;

describe('model values in the form of their field', () => {
    it('puts accepted values in their facet form and keeps the deterministic value for a field name', async () => {
        // given a model that writes field names, lower-case codes into upper-case fields and letters into digits

        // when rows are generated
        const result = await generateServiceForTesting(request, options, {
            sft,
            candidateVerifier: { fingerprint: 'accepts', verifyBatch: async (pairs) => pairs.map(() => true) }
        });

        // then no cell holds the field's own name, upper-case fields hold upper case, digits hold digits
        const helps = result.resources.Vhs.map(({ QzPart }) => String(QzPart));
        const owned = result.resources.Qos.map(({ QzPart }) => String(QzPart));
        for (const value of [...helps, ...owned]) {
            expect(value.toLowerCase().replace(/\W/gu, '')).not.toBe('qzpart');
            expect(value).toBe(value.toUpperCase());
        }
        expect(result.resources.Qos.every(({ Wn }) => Wn === null || /^\d+$/u.test(String(Wn)))).toBe(true);
        // and the model still contributed its usable codes, in upper case
        expect(helps).toEqual(expect.arrayContaining(['TEMP-RUN', 'MIXED/FORM', 'RX-4', 'BL-6']));
        expect(new Set(helps).size).toBe(helps.length);
        expect(() => validateGeneratedResult(request, result, options)).not.toThrow();
    });

    it('accepts model texts of codes that the model writes in another case', async () => {
        // given a value help whose code and text are both upper case, and a model that writes them in mixed case
        const content = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Z">
<EntityType Name="Vu"><Key><PropertyRef Name="Ku"/></Key>
<Property Name="Ku" Type="Edm.String" Nullable="false" MaxLength="10"/>
<Property Name="Tu" Type="Edm.String" MaxLength="50"/>
</EntityType>
<EntityContainer Name="C"><EntitySet Name="Vus" EntityType="Z.Vu"/></EntityContainer>
<Annotations Target="Z.Vu/Ku"><Annotation Term="Common.Text" Path="Tu"/><Annotation Term="Common.IsUpperCase"/></Annotations>
<Annotations Target="Z.Vu/Tu"><Annotation Term="Common.IsUpperCase"/></Annotations>
</Schema></edmx:DataServices></edmx:Edmx>`;
        const upperRequest = {
            metadata: { format: 'edmx', content },
            service: { urlPath: '/z', odataVersion: '4.0' },
            targets: [{ name: 'Vus', kind: 'entity-set' }],
            existingData: {}
        } as const;
        const texts = ['Monthly Sales Zone', 'Partner Market Belt', 'Central Goods Ring', 'Northern Service Arc'];
        const mixedCase: SftGenerator = {
            fingerprint: 'mixed-case',
            generate: async (input) => ({
                rows: Array.from({ length: input.rowCount }, (_unused, row) => ({
                    Ku: `seg-${row + 1}`,
                    Tu: texts[row % texts.length]
                }))
            })
        };

        // when rows are generated
        const result = await generateServiceForTesting(upperRequest, options, {
            sft: mixedCase,
            candidateVerifier: { fingerprint: 'accepts', verifyBatch: async (pairs) => pairs.map(() => true) }
        });

        // then the model's texts are kept, in upper case
        expect(result.resources.Vus.map(({ Tu }) => Tu)).toEqual(
            expect.arrayContaining(['MONTHLY SALES ZONE', 'PARTNER MARKET BELT'])
        );
    });
});
