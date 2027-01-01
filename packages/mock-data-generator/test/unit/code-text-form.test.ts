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

describe('the text of a code about dates', () => {
    it.each([
        { code: 'DueDateRule', text: 'DueDateRuleName', other: 'ChangedOnText' },
        { code: 'ArrivalDateType', text: 'ArrivalDateTypeText', other: 'BoardingDayText' },
        { code: 'DischargeDateStatus', text: 'DischargeDateStatusDescription', other: 'VisitDayText' },
        { code: 'Zq', text: 'ZqText', other: 'WomRukText' }
    ])('names the $code, while the text $other of no code still holds a date', async ({ code, text, other }) => {
        // given a code whose text the classifier takes for a date, as it does another field in the form of a text
        const { dated, runtime } = serviceWithTexts({ code, text, other, role: 'date' });

        // when rows are generated
        const { resources } = await generateServiceForTesting(dated, options, runtime);

        // then the text of the code holds no date and is not empty, and the other text holds dates
        const isDate = (value: unknown): boolean => /^\d{4}-\d{2}-\d{2}/u.test(String(value));
        expect(resources.Qxs.filter((row) => isDate(row[text]) || !row[text])).toEqual([]);
        expect(resources.Qxs.filter((row) => !isDate(row[other]))).toEqual([]);
    });

    it.each([
        { code: 'CropYear_ID', text: 'CropYearText' },
        { code: 'SeasonYear_ID', text: 'SeasonYearName' },
        { code: 'VintageYear_ID', text: 'VintageYearText' },
        { code: 'Zq', text: 'ZqText' }
    ])('keeps the year in the text of the $code, as a year is a text of its own', async ({ code, text }) => {
        // given a code whose text the classifier takes for a year
        const { dated, runtime } = serviceWithTexts({ code, text, other: 'WomRuk', role: 'year' });

        // when rows are generated
        const { resources } = await generateServiceForTesting(dated, options, runtime);

        // then every text is a year
        expect(resources.Qxs.filter((row) => !/^\d{4}$/u.test(String(row[text])))).toEqual([]);
    });
});

/**
 * A service with one code, its text and another text, and a classifier that gives both texts one role.
 *
 * @param names the names of the fields and the role
 * @param names.code the code
 * @param names.text the text of the code
 * @param names.other the text of no code
 * @param names.role the role
 * @returns the request and the runtime
 */
function serviceWithTexts({ code, text, other, role }: Record<'code' | 'text' | 'other' | 'role', string>): {
    dated: MockDataServiceRequest;
    runtime: MockDataGeneratorRuntime;
} {
    return {
        dated: {
            ...request,
            metadata: {
                format: 'edmx',
                content: `<edmx:Edmx Version="1.0" xmlns:edmx="http://schemas.microsoft.com/ado/2007/06/edmx" xmlns:m="http://schemas.microsoft.com/ado/2007/08/dataservices/metadata" xmlns:sap="http://www.sap.com/Protocols/SAPData"><edmx:DataServices m:DataServiceVersion="2.0">
<Schema Namespace="Z" xmlns="http://schemas.microsoft.com/ado/2008/09/edm">
<EntityType Name="Qx"><Key><PropertyRef Name="Qk"/></Key>
<Property Name="Qk" Type="Edm.String" Nullable="false" MaxLength="10"/>
<Property Name="${code}" Type="Edm.String" MaxLength="4" sap:text="${text}"/>
<Property Name="${text}" Type="Edm.String" MaxLength="60"/>
<Property Name="${other}" Type="Edm.String" MaxLength="60"/>
</EntityType>
<EntityContainer Name="C" m:IsDefaultEntityContainer="true"><EntitySet Name="Qxs" EntityType="Z.Qx"/></EntityContainer>
</Schema></edmx:DataServices></edmx:Edmx>`
            }
        },
        runtime: {
            classifier: {
                fingerprint: `code-text-${role}`,
                classify: async ({ propertyName }): Promise<SemanticClassification> =>
                    propertyName === text || propertyName === other
                        ? { role, confidence: 1, source: 'classifier' }
                        : unknown
            }
        }
    };
}

describe('a field called a text', () => {
    it.each([
        ['banking', 'Currencies', 'text', 'currency'],
        ['travel', 'Destinations', 'name', 'country'],
        ['measuring', 'Dimensions', 'text', 'measurement_dimension'],
        ['meaningless', 'Zqs', 'Description', 'language']
    ])('holds no code its role would write (%s)', async (_domain, set, field, role) => {
        // Given a mandatory field whose one word says it is a text, and a classifier that takes it for a code
        const service: MockDataServiceRequest = {
            ...request,
            metadata: {
                format: 'edmx',
                content: `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Z"><EntityType Name="Row"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/><Property Name="${field}" Type="Edm.String" Nullable="false" MaxLength="40"/></EntityType><EntityContainer Name="C"><EntitySet Name="${set}" EntityType="Z.Row"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`
            },
            service: { urlPath: '/z/', odataVersion: '4.0' },
            targets: [{ name: set, kind: 'entity-set' }]
        };
        const classifier = {
            fingerprint: 'text-field',
            classify: async ({ propertyName }: { propertyName: string }): Promise<SemanticClassification> =>
                propertyName === field
                    ? { role, confidence: 0.95, source: 'classifier', routeThreshold: 0, confirmed: true }
                    : unknown
        };
        // When rows are generated, then the service does not fail and every row has a text that is no bare code
        const { resources } = await generateServiceForTesting(service, options, { classifier });
        expect(resources[set]).toHaveLength(10);
        resources[set].forEach((row) => expect(String(row[field])).toMatch(/[a-z]/u));
    });
});
