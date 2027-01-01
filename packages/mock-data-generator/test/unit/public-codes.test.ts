import { generateServiceForTesting } from '../../src/index.js';
import { packagedConceptBank } from '../../src/semantics/bank-store.js';
import type { JsonValue, MockDataRow, SemanticClassification, SemanticClassifier } from '../../src/types.js';

/**
 * A code list, a set that refers to it by association, and a set that shows a code and its text without a reference. The
 * last domain has names without meaning.
 */
const DOMAINS = [
    { domain: 'air travel', type: 'airport-name', list: 'Airports', code: 'AirportID', width: 3, rows: 10 },
    { domain: 'shipping', type: 'incoterms-name', list: 'Terms', code: 'Incoterms', width: 3, rows: 10 },
    { domain: 'personnel', type: 'gender-name', list: 'Genders', code: 'GenderCode', width: 1, rows: 4 },
    { domain: 'without meaning', type: 'weekday-name', list: 'Qxs', code: 'Qa', width: 2, rows: 7 }
];
type Domain = (typeof DOMAINS)[number];

const document = ({ list, code, width }: Domain, facets = '', textWidth = 60): string => {
    const codeField = (name: string): string =>
        `<Property Name="${name}" Type="Edm.String" Nullable="false" MaxLength="${width}"${facets}><Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="Label"/></Property>`;
    const text = `<Property Name="Label" Type="Edm.String" MaxLength="${textWidth}"/>`;
    return `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="Code"><Key><PropertyRef Name="${code}"/></Key>${codeField(code)}${text}</EntityType>
<EntityType Name="User"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/><Property Name="Ref" Type="Edm.String" MaxLength="${width}"/><NavigationProperty Name="_Code" Type="Demo.Code"><ReferentialConstraint Property="Ref" ReferencedProperty="${code}"/></NavigationProperty></EntityType>
<EntityType Name="Plain"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>${codeField('Own')}${text}</EntityType>
<EntityContainer Name="C"><EntitySet Name="${list}" EntityType="Demo.Code"/><EntitySet Name="Users" EntityType="Demo.User"><NavigationPropertyBinding Path="_Code" Target="${list}"/></EntitySet><EntitySet Name="Plains" EntityType="Demo.Plain"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
};

/**
 * A classifier that finds the type of every text field and nothing else, unless told the role of the codes.
 *
 * @param type the type
 * @param told what else it finds
 * @param told.uncertain the type is only likely
 * @param told.codeRole the role of the codes
 * @returns the classifier, which reads the packaged banks
 */
const classifierOf = (type: string, told: { uncertain?: true; codeRole?: string } = {}): SemanticClassifier => ({
    fingerprint: 'public-codes',
    conceptBank: packagedConceptBank,
    classify: async ({ propertyName }): Promise<SemanticClassification> => {
        const nothing = { role: 'unknown', confidence: 1, top: [{ role: 'unknown', confidence: 1 }] };
        if (propertyName === 'Label') {
            const { uncertain } = told;
            const concept = { id: type, similarity: 0.9, margin: 0.2, ...(uncertain ? { uncertain } : {}) };
            return { ...nothing, source: 'concept', concept };
        }
        return propertyName === 'Own' && told.codeRole
            ? { role: told.codeRole, confidence: 1, source: 'classifier', routeThreshold: 0, confirmed: true }
            : { ...nothing, source: 'unknown' };
    }
});

const generate = async (
    domain: Domain,
    {
        rows = 10,
        supplied,
        facets,
        textWidth,
        told
    }: {
        rows?: number;
        supplied?: Record<string, MockDataRow[]>;
        facets?: string;
        textWidth?: number;
        told?: Parameters<typeof classifierOf>[1];
    } = {}
): Promise<Readonly<Record<string, ReadonlyArray<MockDataRow>>>> => {
    const { resources } = await generateServiceForTesting(
        {
            metadata: { format: 'edmx', content: document(domain, facets, textWidth) },
            service: { urlPath: '/demo/', odataVersion: '4.0' },
            targets: [domain.list, 'Users', 'Plains'].map((name) => ({ name, kind: 'entity-set' as const })),
            existingData: Object.fromEntries(
                Object.entries(supplied ?? {}).map(([name, given]) => [
                    name,
                    {
                        contributor: { present: false as const },
                        initialRows: { source: 'json' as const, present: true as const, rows: given }
                    }
                ])
            )
        },
        { rowsPerEntity: rows, seed: 1 },
        { classifier: classifierOf(domain.type, told) }
    );
    return resources;
};

const publicCodesOf = ({ type }: Domain): ReadonlyMap<string, string> =>
    packagedConceptBank(type)?.codes ?? new Map<string, string>();
const column = (rows: ReadonlyArray<MockDataRow>, name: string): JsonValue[] => rows.map((row) => row[name]);

describe.each(DOMAINS)('codes that are public ($domain)', (domain) => {
    const { list, code, rows } = domain;

    it('fill a code list with real codes and their own texts, no more rows than there are codes', async () => {
        // Given a list whose texts have a type with public codes, when ten rows are asked for
        const generated = (await generate(domain))[list];
        // Then every row holds a public code once, with its text
        const codes = publicCodesOf(domain);
        expect(generated).toHaveLength(rows);
        expect(new Set(column(generated, code)).size).toBe(rows);
        generated.forEach((row) => expect(codes.get(String(row.Label))).toBe(row[code]));
    });

    it('reach the rows that refer to the list, and a code beside its text elsewhere', async () => {
        // Given a set that refers to the list and one that shows a code with its text, when they are generated
        const resources = await generate(domain);
        // Then the references resolve
        const listed = new Set(column(resources[list], code));
        expect(column(resources.Users, 'Ref').every((value) => listed.has(value))).toBe(true);
        // And the other code belongs to its text
        const codes = publicCodesOf(domain);
        resources.Plains.forEach((row) => expect(codes.get(String(row.Label))).toBe(row.Own));
    });

    it('do not repeat a code the caller supplied', async () => {
        // Given a list that already holds a public code under a text of the caller
        const [first] = publicCodesOf(domain).values();
        const given = [{ [code]: first, Label: 'My own text' }];
        // When rows are added
        const generated = (await generate(domain, { supplied: { [list]: given } }))[list];
        // Then the supplied row stays as it is and its code occurs once
        expect(generated).toContainEqual(expect.objectContaining(given[0]));
        expect(new Set(column(generated, code)).size).toBe(generated.length);
    });
});

describe('the text of a public code', () => {
    it('is cut to a narrow column, and no code is left out for it', async () => {
        // Given a list of months whose text column holds three characters only
        const domain = { ...DOMAINS[3], type: 'period-name' };
        // When it is generated
        const generated = (await generate(domain, { rows: 20, textWidth: 3 }))[domain.list];
        // Then it holds every code, each with the start of its own text
        const textOf = new Map([...publicCodesOf(domain)].map(([text, code]) => [code, text]));
        expect(generated).toHaveLength(12);
        generated.forEach((row) => expect(textOf.get(String(row[domain.code]))?.slice(0, 3)).toBe(row.Label));
    });

    it.each(DOMAINS)('of a type that is only likely gives its code nothing ($domain)', async (domain) => {
        // Given a text that only may have the type, when the list is generated
        const generated = (await generate(domain, { told: { uncertain: true } }))[domain.list];
        // Then the list does not end after the public codes
        expect(generated).toHaveLength(10);
    });

    it('does not replace a code that says itself what it is', async () => {
        // Given a code the classifier knows as a business partner beside an address form
        const domain = { ...DOMAINS[0], type: 'form-of-address-name', width: 10 };
        // When rows are generated
        const generated = (await generate(domain, { told: { codeRole: 'business_partner_id' } })).Plains;
        // Then it keeps the number of a partner
        const codes = new Set(publicCodesOf(domain).values());
        expect(column(generated, 'Own').some((value) => codes.has(String(value)))).toBe(false);
    });
});

describe('a column that holds the code instead of the text', () => {
    it.each([
        ['airport-name', 'Departure', 3],
        ['gender-name', 'Sex', 1],
        ['period-name', 'Zq', 2]
    ])('is filled with public codes (%s)', async (type, field, width) => {
        // Given a column of the type, too narrow for its texts and without a text beside it
        const content = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo"><EntityType Name="Row"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/><Property Name="${field}" Type="Edm.String" MaxLength="${width}"/></EntityType><EntityContainer Name="C"><EntitySet Name="Rows" EntityType="Demo.Row"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
        const concept = { id: type, similarity: 0.9, margin: 0.2 };
        const classifier: SemanticClassifier = {
            fingerprint: 'public-codes-column',
            conceptBank: packagedConceptBank,
            classify: async ({ propertyName }): Promise<SemanticClassification> =>
                propertyName === field
                    ? { role: 'unknown', confidence: 1, source: 'concept', concept }
                    : { role: 'unknown', confidence: 1, source: 'unknown' }
        };
        // When rows are generated
        const { resources } = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content },
                service: { urlPath: '/demo/', odataVersion: '4.0' },
                targets: [{ name: 'Rows', kind: 'entity-set' }],
                existingData: {}
            },
            { rowsPerEntity: 10, seed: 1 },
            { classifier }
        );
        // Then every value is a public code of the type
        const codes = new Set(packagedConceptBank(type)?.codes?.values());
        expect(column(resources.Rows, field).filter((value) => !codes.has(String(value)))).toEqual([]);
    });
});

describe('codes a column has no room for', () => {
    it('are left out, all of them', async () => {
        // Given a code column too narrow for airport codes
        const domain = { ...DOMAINS[0], width: 2 };
        // When the list is generated
        const generated = (await generate(domain))[domain.list];
        // Then it holds codes of its own, one per row
        const codes = new Set(publicCodesOf(domain).values());
        expect(generated).toHaveLength(10);
        expect(column(generated, domain.code).some((value) => codes.has(String(value)))).toBe(false);
    });
});
