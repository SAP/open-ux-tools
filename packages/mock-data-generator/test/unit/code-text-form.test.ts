import { generateServiceForTesting, validateGeneratedResult } from '../../src/index.js';
import type {
    ConceptBank,
    MockDataGeneratorRuntime,
    MockDataServiceRequest,
    SemanticClassification
} from '../../src/types.js';

// Invented, public-safe service model with meaningless names. Two codes name their texts with `sap:text`. The
// classifier gives one code and its text the same role, and matches two other texts to concepts: one of bare codes,
// one of codes that hold words. The text of a code names the code: it never holds the code's own kind of value nor a
// bare code; a code that holds a word still reads as a name. Without a text that names it, a code's text takes the
// standard fallback, as a text field filled with codes does.

const content = `<edmx:Edmx Version="1.0" xmlns:edmx="http://schemas.microsoft.com/ado/2007/06/edmx" xmlns:m="http://schemas.microsoft.com/ado/2007/08/dataservices/metadata" xmlns:sap="http://www.sap.com/Protocols/SAPData"><edmx:DataServices m:DataServiceVersion="2.0">
<Schema Namespace="Z" xmlns="http://schemas.microsoft.com/ado/2008/09/edm">
<EntityType Name="Qx"><Key><PropertyRef Name="Qk"/></Key>
<Property Name="Qk" Type="Edm.String" Nullable="false" MaxLength="10"/>
<Property Name="Qc" Type="Edm.String" MaxLength="6" sap:text="Qt"/>
<Property Name="Qt" Type="Edm.String" MaxLength="10"/>
<Property Name="Qd" Type="Edm.String" MaxLength="10" sap:text="Qe"/>
<Property Name="Qe" Type="Edm.String" MaxLength="40"/>
<Property Name="Qf" Type="Edm.String" MaxLength="10" sap:text="Qg"/>
<Property Name="Qg" Type="Edm.String" MaxLength="40"/>
</EntityType>
<EntityContainer Name="C" m:IsDefaultEntityContainer="true"><EntitySet Name="Qxs" EntityType="Z.Qx"/></EntityContainer>
</Schema></edmx:DataServices></edmx:Edmx>`;

const request: MockDataServiceRequest = {
    metadata: { format: 'edmx', content },
    service: { urlPath: '/z/', odataVersion: '2.0' },
    targets: [{ name: 'Qxs', kind: 'entity-set' }],
    existingData: {}
};

const bankCodes = ['1000000000', '1000100000', '1000200000', '2000000000'];
const wordyCodes = ['ZORB-UNIT-001', 'VEMP-UNIT-002', 'LUNE-UNIT-003'];
const banks: ReadonlyArray<ConceptBank> = [
    { id: 'zq', name: 'zq', valueKind: 'identifier', types: ['string'], values: bankCodes },
    { id: 'zw', name: 'zw', valueKind: 'code', types: ['string'], values: wordyCodes }
];
const unknown: SemanticClassification = {
    role: 'unknown',
    confidence: 1,
    source: 'unknown',
    top: [{ role: 'unknown', confidence: 1 }]
};

const runtime: MockDataGeneratorRuntime = {
    classifier: {
        fingerprint: 'code-text-form',
        classify: async ({ propertyName }): Promise<SemanticClassification> => {
            if (propertyName === 'Qc' || propertyName === 'Qt') {
                return { role: 'year', confidence: 1, source: 'classifier' };
            }
            if (propertyName === 'Qd' || propertyName === 'Qe') {
                return { ...unknown, source: 'concept', concept: { id: 'zq', similarity: 0.9, margin: 0.2 } };
            }
            if (propertyName === 'Qg') {
                return { ...unknown, source: 'concept', concept: { id: 'zw', similarity: 0.9, margin: 0.2 } };
            }
            return unknown;
        },
        conceptBank: (id) => banks.find((bank) => bank.id === id)
    }
};

const options = { seed: 2, rowsPerEntity: 10 } as const;

describe('the text of a code', () => {
    it('holds neither the code nor bare codes of a concept, but keeps concept codes that hold words', async () => {
        // given a code and its text with one role, and a text matched to a concept of codes

        // when rows are generated
        const result = await generateServiceForTesting(request, options, runtime);

        // then no text is its code, a code-shaped value or a code of the concept
        const rows = result.resources.Qxs;
        for (const row of rows) {
            expect(row.Qt).not.toBe(row.Qc);
            expect(String(row.Qt)).not.toMatch(/^[A-Z\d_-]+$/u);
            expect(bankCodes).not.toContain(row.Qe);
            expect(String(row.Qe)).not.toMatch(/^[A-Z\d_-]+$/u);
        }
        // and the code still takes the concept's codes, and a text takes the concept's codes that hold words
        expect(rows.some((row) => bankCodes.includes(String(row.Qd)))).toBe(true);
        expect(rows.filter((row) => !wordyCodes.includes(String(row.Qg)))).toEqual([]);
        expect(() => validateGeneratedResult(request, result, options)).not.toThrow();
    });
});
