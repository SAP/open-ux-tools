import { generateServiceForTesting } from '../../src/index.js';
import { matchTextType, parseTextTypeHead } from '../../src/model/text-type-head.js';
import type { ConceptValueBank } from '../../src/semantics/bank-store.js';
import type { ConceptBank, ConceptMatch, MockDataRow, SftGenerator } from '../../src/types.js';

const contract = {
    dim: 2,
    encoderSha256: 'a'.repeat(64),
    tokenizerSha256: 'b'.repeat(64),
    serializerFingerprint: 'serializer-v3'
};

const texts = (prefix: string, count: number) =>
    Array.from({ length: count }, (_, index) => `${prefix} ${String.fromCodePoint(65 + index)}`);

const banks = new Map<string, ConceptBank>(
    [
        { id: 'stage', valueKind: 'name' as const, values: texts('Stage', 12) },
        { id: 'article', valueKind: 'text' as const, values: texts('Article', 12) },
        { id: 'letter', valueKind: 'code' as const, values: ['A', 'B'] },
        { id: 'empty', valueKind: 'name' as const }
    ].map((bank) => [bank.id, { ...bank, name: bank.id, types: ['string'] }])
);
const bankFor = (id: string) => banks.get(id) as ConceptValueBank | undefined;

/** A head that scores the first input for `stage`, the second for `article`, and constants for a code and no type. */
const document = {
    format: 'mockgen-text-type-head',
    version: 1,
    ...contract,
    certainty: 0.75,
    labels: ['stage', 'article', 'code', 'unknown'],
    roles: { stage: [], article: ['product_name'] },
    hidden: {
        weights: [
            [1, 0],
            [0, 1]
        ],
        bias: [0, 0]
    },
    coef: [
        [1, 0],
        [0, 1],
        [0, 0],
        [0, 0]
    ],
    intercept: [0, 0, -4, 3]
};

describe('text-type head', () => {
    const head = parseTextTypeHead(document, contract, bankFor);

    it('names a likely type, marks a less likely one uncertain and leaves other fields alone', () => {
        // Given vectors that speak clearly for a type, for a type or none, and clearly for none, then only the first is
        // certain and only the last names nothing
        expect(matchTextType(head, Float64Array.of(5, 0))).toMatchObject({ id: 'stage', roles: [] });
        expect(matchTextType(head, Float64Array.of(5, 0))?.uncertain).toBeUndefined();
        expect(matchTextType(head, Float64Array.of(0, 3))).toMatchObject({ id: 'article', uncertain: true });
        expect(matchTextType(head, Float64Array.of(0, 0))).toBeUndefined();
        expect(matchTextType(head, Float64Array.of(0, 2.5))).toMatchObject({ id: 'article', uncertain: true });
        expect(matchTextType(head, Float64Array.of(Number.NaN, 0))).toBeUndefined();
        expect(matchTextType(head, Float64Array.of(1))).toBeUndefined();
    });

    it('names the likeliest types of the field in its entity, unless it is certain of them', () => {
        // Given a field that its name alone gives one type, and its entity leaves open
        const open = matchTextType(head, Float64Array.of(4, 3.8), undefined, Float64Array.of(12, 0));
        // Then the type is certain, and the others come from the field in its entity, the likeliest first
        expect(open).toMatchObject({ id: 'stage' });
        expect(open?.uncertain).toBeUndefined();
        expect(open?.alternatives?.map(({ id }) => id)).toEqual(['stage', 'article', 'code']);
        expect(open?.alternatives?.[1].roles).toEqual(['product_name']);
        // And a field certain in its entity has no other types
        expect(
            matchTextType(head, Float64Array.of(9, 0), undefined, Float64Array.of(9, 0))?.alternatives
        ).toBeUndefined();
    });

    it('leaves the kinds of values a role writes to the roles, and marks a generic type as one', () => {
        // Given a head with a role kind and a type without an entry for its roles
        const kinds = parseTextTypeHead(
            { ...document, labels: ['role:country', 'article', 'code', 'unknown'], roles: {} },
            contract,
            bankFor
        );
        // Then the role kind names no bank, and the generic type cannot outrank a role
        expect(matchTextType(kinds, Float64Array.of(9, 0))).toBeUndefined();
        expect(matchTextType(kinds, Float64Array.of(0, 9))).toMatchObject({ id: 'article' });
        expect(matchTextType(kinds, Float64Array.of(0, 9))?.roles).toBeUndefined();
    });

    it('names a code of no known kind, and the best name or text for a narrative field', () => {
        // Given a head of a code type, a name type and codes of no known kind
        const codes = parseTextTypeHead(
            { ...document, labels: ['letter', 'article', 'code', 'unknown'], roles: {}, intercept: [0, 0, 1, -4] },
            contract,
            bankFor
        );
        const narrative = { role: 'description', confidence: 0.9 };
        // Then a clear code is one, a code type is a type, and a narrative field never takes either
        expect(matchTextType(codes, Float64Array.of(0, -9))).toMatchObject({ id: 'code' });
        expect(matchTextType(codes, Float64Array.of(9, 0))).toMatchObject({ id: 'letter' });
        expect(matchTextType(codes, Float64Array.of(9, 0), narrative)).toMatchObject({
            id: 'article',
            uncertain: true
        });
    });

    it('lets a specific type it is certain of overrule an uncertain narrative role', () => {
        // Given a head certain of a type of codes, for a field another head takes for a description
        const typeOf = (roles: object, confidence: number): string | undefined =>
            matchTextType(
                parseTextTypeHead(
                    { ...document, labels: ['letter', 'article', 'code', 'unknown'], roles },
                    contract,
                    bankFor
                ),
                Float64Array.of(9, 0),
                { role: 'description', confidence }
            )?.id;
        // Then the type decides while the role is uncertain, unless the type says nothing specific
        expect(typeOf({ letter: [] }, 0.74)).toBe('letter');
        expect(typeOf({ letter: [] }, 0.75)).toBe('article');
        expect(typeOf({}, 0.74)).toBe('article');
    });

    it('hands a role no text field can have to the type that writes the same kind of value', () => {
        // Given a head of a type that writes truth values as text
        const flags = parseTextTypeHead(
            { ...document, labels: ['letter', 'article', 'code', 'unknown'], roles: { letter: ['boolean_flag'] } },
            contract,
            bankFor
        );
        const typeOf = (role: string, confidence: number): unknown =>
            matchTextType(flags, Float64Array.of(-3, 0), { role, confidence });
        // When the role head finds a truth value where the text-type head finds nothing
        // Then the field takes that type when the role head is certain
        expect(typeOf('boolean_flag', 0.9)).toMatchObject({ id: 'letter' });
        expect(typeOf('boolean_flag', 0.9)).not.toHaveProperty('uncertain');
        expect(typeOf('boolean_flag', 0.5)).toBeUndefined();
        // And a role a text field can have changes nothing
        expect(typeOf('indicator', 0.9)).toBeUndefined();
        expect(typeOf('quantity', 0.9)).toBeUndefined();
    });

    it('weighs the field on its own as much as the field in its entity', () => {
        // Given a head that reads another type from the entity than from the field alone
        const head = parseTextTypeHead(document, contract, bankFor);
        const inEntity = Float64Array.of(5, 0);
        // Then the surer view decides, and a type one view alone suggests is no longer certain
        expect(matchTextType(head, inEntity)?.uncertain).toBeUndefined();
        expect(matchTextType(head, inEntity, undefined, Float64Array.of(0, 9))).toMatchObject({ id: 'article' });
        expect(matchTextType(head, inEntity, undefined, Float64Array.of(0, 5))?.uncertain).toBe(true);
        expect(matchTextType(head, inEntity, undefined, inEntity)).toEqual(matchTextType(head, inEntity));
        expect(matchTextType(head, inEntity, undefined, Float64Array.of(1))).toBeUndefined();
    });

    it.each([
        ['another format', { format: 'other' }, 'unsupported text-type head format'],
        ['another encoder', { encoderSha256: 'c'.repeat(64) }, 'encoderSha256 does not match'],
        ['another dimension', { dim: 3 }, 'dimension does not match'],
        ['repeated labels', { labels: ['stage', 'stage', 'code', 'unknown'] }, 'distinct names'],
        ['no label for fields without a type', { labels: ['stage', 'article', 'code', 'letter'] }, 'distinct names'],
        ['no label for codes', { labels: ['stage', 'article', 'letter', 'unknown'] }, 'distinct names'],
        ['a type without a bank', { labels: ['stage', 'missing', 'code', 'unknown'] }, 'text type missing has no bank'],
        [
            'a type whose bank is empty',
            { labels: ['stage', 'empty', 'code', 'unknown'] },
            'text type empty has no bank'
        ],
        ['a role the registry does not know', { roles: { stage: ['no_such_role'] } }, 'roles of stage are invalid'],
        ['roles of a type it does not name', { roles: { missing: ['city'] } }, 'roles of missing are invalid'],
        ['a certainty that is no probability', { certainty: 2 }, 'certainty is invalid'],
        ['weights of another size', { hidden: { weights: [[1]], bias: [0] } }, 'hidden layer is invalid'],
        ['weights that are no numbers', { coef: [['1', 0], [0, 1], [0, 0], [0, 0]] }, 'output layer is invalid'], // prettier-ignore
        ['too few outputs', { coef: [[1, 0]], intercept: [0] }, 'does not match its labels']
    ])('refuses %s', (_, change, message) => {
        expect(() => parseTextTypeHead({ ...document, ...change }, contract, bankFor)).toThrow(message);
    });
});

const domains = [
    { domain: 'hospital', set: 'Wards', stage: 'TreatmentPhaseName', code: 'TreatmentPhase', item: 'ProductName' },
    { domain: 'library', set: 'Loans', stage: 'ReturnProgressText', code: 'ReturnShelf', item: 'ProductName' },
    { domain: 'port', set: 'Berths', stage: 'ClearanceStepDescription', code: 'ClearanceStep', item: 'ProductName' },
    { domain: 'meaningless', set: 'Zq', stage: 'Xw1', code: 'Xw1', item: 'Yb2' }
];

/** The rows of a set whose two text columns the classifier decides as given. */
async function rowsOf(
    { set, stage, item }: Pick<(typeof domains)[number], 'set' | 'stage' | 'item'>,
    match: ConceptMatch,
    generate: SftGenerator['generate'] = async () => ({ rows: [] })
): Promise<ReadonlyArray<MockDataRow>> {
    const metadata = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="${set}Type"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="${stage}" Type="Edm.String" MaxLength="40"/><Property Name="${item}" Type="Edm.String" MaxLength="40"/></EntityType>
<EntityContainer Name="Container"><EntitySet Name="${set}" EntityType="Demo.${set}Type"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
    const result = await generateServiceForTesting(
        {
            metadata: { format: 'edmx', content: metadata },
            service: { urlPath: '/demo', odataVersion: '4.0' },
            targets: [{ name: set, kind: 'entity-set' }],
            existingData: {}
        },
        { seed: 3, rowsPerEntity: 10 },
        {
            classifier: {
                fingerprint: 'text-types',
                inputFormat: 'v3',
                classify: async ({ propertyName }) => {
                    if (propertyName === stage) {
                        return { role: 'unknown', confidence: 0.9, source: 'classifier', concept: match };
                    }
                    return propertyName === item
                        ? {
                              role: 'product_name',
                              confidence: 0.99,
                              source: 'classifier',
                              concept: { id: 'article', similarity: 0.9, margin: 0.8, roles: ['product_name'] }
                          }
                        : { role: 'unknown', confidence: 0.9, source: 'classifier' };
                },
                conceptBank: (id) => banks.get(id)
            },
            sft: { fingerprint: 'text-types-model', generate }
        }
    );
    return result.resources[set];
}

describe.each(domains)('text columns the classifier gives a bank type ($domain)', (domain) => {
    const certain = { id: 'stage', similarity: 0.9, margin: 0.8, roles: [] };
    const uncertain = { id: 'stage', similarity: 0.5, margin: 0.2, uncertain: true as const };

    it('take distinct values of the bank, also when a role without values was recognised', async () => {
        // Given ten rows and banks of twelve values, when the classifier is certain
        const rows = await rowsOf(domain, certain);
        // Then no row repeats a value, and the column with a role takes the bank of its type
        expect(new Set(rows.map((row) => row[domain.stage])).size).toBe(10);
        expect(rows.every((row) => String(row[domain.stage]).startsWith('Stage '))).toBe(true);
        expect(new Set(rows.map((row) => row[domain.item])).size).toBe(10);
        expect(rows.every((row) => String(row[domain.item]).startsWith('Article '))).toBe(true);
    });

    it('hold a code, not a placeholder, when the classifier says the field is one of no known kind', async () => {
        // Given a column that is a code no bank has values for, when rows are generated without asking the model for it
        const requested: string[] = [];
        const column = { ...domain, stage: domain.code };
        const rows = await rowsOf(column, { id: 'code', similarity: 0.9, margin: 0 }, async ({ fields }) => {
            requested.push(...fields.map(({ name }) => name));
            return { rows: [] };
        });
        // Then each value has the shape of a code and none repeats the name of the column
        expect(requested).not.toContain(domain.code);
        for (const row of rows) {
            expect(row[domain.code]).toMatch(/^[A-Z]+\d+$/u);
            expect(String(row[domain.code]).toUpperCase()).not.toContain(domain.code.toUpperCase());
        }
    });

    it('keep a value of the likeliest type, which the model is not asked to replace', async () => {
        const requested: string[] = [];
        // Given an uncertain type and a model that would answer, when rows are generated
        const rows = await rowsOf(domain, uncertain, async ({ fields }) => {
            requested.push(...fields.map(({ name }) => name));
            return { rows: [] };
        });
        // Then the column holds values of the type
        expect(requested).not.toContain(domain.stage);
        expect(rows.every((row) => String(row[domain.stage]).startsWith('Stage '))).toBe(true);
    });
});

describe.each([
    { domain: 'library', set: 'Loans', stage: 'ReturnStateText', item: 'ProductName', role: 'region_name' },
    { domain: 'hospital', set: 'Wards', stage: 'MobileUnitUsageName', item: 'ProductName', role: 'mobile_phone' },
    { domain: 'port', set: 'Berths', stage: 'TimeZoneModeText', item: 'ProductName', role: 'timezone' }
])('a word of the name that suggests another kind of value ($domain)', ({ role, ...domain }) => {
    const type = { id: 'stage', similarity: 0.9, margin: 0.8 };
    const areOfTheType = (rows: ReadonlyArray<MockDataRow>) =>
        rows.every((row) => String(row[domain.stage]).startsWith('Stage '));

    it('gives way to a type the classifier is certain of', async () => {
        expect(areOfTheType(await rowsOf(domain, { ...type, roles: [] }))).toBe(true);
    });

    it('decides when the type holds the same kind of value, or the classifier is not certain', async () => {
        // Given a type whose values the role writes too, and a type that is only likely
        const sameKind = await rowsOf(domain, { ...type, roles: [role] });
        const likely = await rowsOf(domain, { ...type, similarity: 0.5, uncertain: true, roles: [] });
        // Then the role keeps the column, with values that fit the rest of the row
        expect(areOfTheType(sameKind)).toBe(false);
        expect(areOfTheType(likely)).toBe(false);
    });
});
