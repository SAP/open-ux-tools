import { shareLinkedRoles } from '../../src/generation/semantic-plan.js';
import { generateServiceForTesting } from '../../src/index.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { SchemaProperty } from '../../src/schema/graph.js';
import { numberedCode } from '../../src/semantics/code-shape.js';
import { arbitrateSemanticClassifications } from '../../src/semantics/lexical-fallback.js';
import type {
    ConceptBank,
    ConceptMatch,
    ExistingMockData,
    JsonValue,
    MockDataRow,
    SemanticClassification
} from '../../src/types.js';

const COMMON = 'com.sap.vocabularies.Common.v1';

/** A record with a caption, and an order line that refers to a record. The last domain has names without meaning. */
const DOMAINS = [
    { domain: 'hospital', record: 'Ward', caption: 'Caption', line: 'Transfer', reference: 'WardID' },
    { domain: 'library', record: 'Shelf', caption: 'Marking', line: 'Loan', reference: 'ShelfID' },
    { domain: 'port', record: 'Berth', caption: 'Signpost', line: 'Mooring', reference: 'BerthID' },
    { domain: 'meaningless', record: 'Qa', caption: 'Qb', line: 'Qc', reference: 'Qd' }
];
type Domain = (typeof DOMAINS)[number];

/**
 * An EDMX document of one schema.
 *
 * @param content the elements of the schema
 * @returns the document
 */
const edmx = (content: string): string =>
    `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">${content}</Schema></edmx:DataServices></edmx:Edmx>`;

/**
 * The value list of a field.
 *
 * @param term the vocabulary term that declares it
 * @param field the field
 * @param collection the entity set it reads
 * @param key the key of that entity set
 * @returns the annotation
 */
const valueList = (term: 'ValueList' | 'ValueListMapping', field: string, collection: string, key: string): string =>
    `<Annotation Term="${COMMON}.${term}"><Record><PropertyValue Property="CollectionPath" String="${collection}"/><PropertyValue Property="Parameters"><Collection><Record Type="${COMMON}.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${field}"/><PropertyValue Property="ValueListProperty" String="${key}"/></Record></Collection></PropertyValue></Record></Annotation>`;

/**
 * The service of a domain.
 *
 * @param names the names of the domain
 * @param term the vocabulary term that declares the value list of the reference
 * @param identifies whether the caption is the semantic key of the record
 * @returns the EDMX document
 */
function serviceOf(
    names: Domain,
    term: 'ValueList' | 'ValueListMapping' = 'ValueListMapping',
    identifies = false
): string {
    const { record, caption, line, reference } = names;
    return edmx(`<EntityType Name="${record}"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Guid" Nullable="false"/>
<Property Name="${caption}" Type="Edm.String" MaxLength="20"/></EntityType>
<EntityType Name="${line}"><Key><PropertyRef Name="Number"/></Key><Property Name="Number" Type="Edm.Int32" Nullable="false"/>
<Property Name="${reference}" Type="Edm.Guid">${valueList(term, reference, `${record}Set`, 'ID')}</Property></EntityType>
<EntityContainer Name="C"><EntitySet Name="${record}Set" EntityType="Demo.${record}"/><EntitySet Name="${line}Set" EntityType="Demo.${line}"/></EntityContainer>
${identifies ? `<Annotations Target="Demo.${record}"><Annotation Term="${COMMON}.SemanticKey"><Collection><PropertyPath>${caption}</PropertyPath></Collection></Annotation></Annotations>` : ''}`);
}

const bank = (size: number): ConceptBank => ({
    id: 'stage',
    name: 'Stage',
    valueKind: 'name',
    types: ['string'],
    values: Array.from({ length: size }, (_, index) => `Stage ${index}`)
});

/**
 * Generate the sets of a service, whose caption the classifier gives a bank.
 *
 * @param content the EDMX document
 * @param caption the field with the bank
 * @param size how many values the bank has
 * @param existing rows of an earlier run by entity set
 * @returns the rows by entity set
 */
async function generated(
    content: string,
    caption: string,
    size: number,
    existing: Readonly<Record<string, ReadonlyArray<MockDataRow>>> = {}
): Promise<Readonly<Record<string, ReadonlyArray<MockDataRow>>>> {
    const existingData = Object.fromEntries(
        Object.entries(existing).map(([name, rows]): [string, ExistingMockData] => [
            name,
            { contributor: { present: false }, initialRows: { source: 'json', present: true, rows } }
        ])
    );
    const { resources } = await generateServiceForTesting(
        {
            metadata: { format: 'edmx', content },
            service: { urlPath: '/demo', odataVersion: '4.0' },
            targets: parseEdmx(content).entities.map(({ entitySetName }) => ({
                name: entitySetName,
                kind: 'entity-set'
            })),
            existingData
        },
        { seed: 1, rowsPerEntity: 10 },
        {
            classifier: {
                fingerprint: 'banks',
                inputFormat: 'v3',
                classify: async ({ propertyName }) => ({
                    role: 'unknown',
                    confidence: 0.9,
                    source: 'classifier',
                    ...(propertyName === caption ? { concept: { id: 'stage', similarity: 0.9, margin: 0.8 } } : {})
                }),
                conceptBank: () => bank(size)
            }
        }
    );
    return resources;
}

const column = (rows: ReadonlyArray<MockDataRow>, name: string): JsonValue[] => rows.map((row) => row[name]);

describe.each(DOMAINS)('values of a bank in the rows of a set ($domain)', (domain) => {
    const { record, caption } = domain;
    const set = `${record}Set`;

    it('come in another order when a later run uses the bank again', async () => {
        // Given a run that used every value of a bank, when a second run adds as many rows
        const content = serviceOf(domain);
        const first = await generated(content, caption, 10);
        const second = await generated(content, caption, 10, first);
        // Then the new rows hold each value once more, not in the order of the rows before
        const [before, added] = [column(first[set], caption), column(second[set].slice(10), caption)];
        expect(new Set(added)).toEqual(new Set(before));
        expect(added).not.toEqual(before);
    });

    it('do not identify more rows than the bank has values', async () => {
        // Given a semantic key and a bank of three values, when ten rows are generated twice
        const content = serviceOf(domain, 'ValueListMapping', true);
        const first = await generated(content, caption, 3);
        const second = await generated(content, caption, 3, first);
        // Then every row has an identifier of its own and the second run adds all its rows
        expect(new Set(column(first[set], caption)).size).toBe(10);
        expect(new Set(column(second[set], caption)).size).toBe(20);
        expect(column(first[set], caption).every((value) => typeof value === 'string' && value !== '')).toBe(true);
    });

    it('identify the rows of a set the bank has enough values for', async () => {
        const rows = (await generated(serviceOf(domain, 'ValueListMapping', true), caption, 40))[set];
        expect(new Set(column(rows, caption)).size).toBe(10);
        expect(column(rows, caption).every((value) => String(value).startsWith('Stage '))).toBe(true);
    });

    it.each([
        ['gains rows when a mapping only names it as the source of a field', 'ValueListMapping', 20],
        ['stays as supplied when it is the list a user picks from', 'ValueList', 10]
    ] as const)('belong to a set that %s', async (_, term, rowCount) => {
        // Given the rows of a first run, when a second run asks for more
        const content = serviceOf(domain, term);
        const second = await generated(content, caption, 40, await generated(content, caption, 40));
        expect(second[set]).toHaveLength(rowCount);
    });
});

/** A field with a role and a value help whose key has a role, and a second party of the record. */
const LISTED = [
    { domain: 'payments', field: 'BankCountry', key: 'LAND1' },
    { domain: 'shipping', field: 'PortCountry', key: 'Code' },
    { domain: 'events', field: 'VenueCountry', key: 'Zz' }
];
/** A type the classifier wrongly names: its values are no countries. */
const OTHER_TYPE: ConceptMatch = { id: 'stage', similarity: 0.95, margin: 0.9, roles: [] };

describe.each(LISTED)('a role and a bank type that disagree ($domain)', ({ field, key }) => {
    const graph = parseEdmx(
        edmx(`<EntityType Name="Entry"><Key><PropertyRef Name="Number"/></Key><Property Name="Number" Type="Edm.Int32" Nullable="false"/>
<Property Name="${field}" Type="Edm.String" MaxLength="3">${valueList('ValueList', field, 'Places', key)}</Property></EntityType>
<EntityType Name="Place"><Key><PropertyRef Name="${key}"/></Key><Property Name="${key}" Type="Edm.String" MaxLength="3" Nullable="false"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="Entries" EntityType="Demo.Entry"/><EntitySet Name="Places" EntityType="Demo.Place"/></EntityContainer>`)
    );
    const unsure: SemanticClassification = {
        role: 'unknown',
        confidence: 0.4,
        source: 'classifier',
        concept: OTHER_TYPE
    };
    const country: SemanticClassification = {
        role: 'country',
        confidence: 0.97,
        source: 'classifier',
        routeThreshold: 0.6,
        predictionSetSize: 1
    };

    it('leave the role when the field the values come from has it too', () => {
        const decisions = arbitrateSemanticClassifications(
            graph,
            new Map([
                [`Entries.${field}`, unsure],
                [`Places.${key}`, country]
            ])
        );
        expect(decisions.get(`Entries.${field}`)?.role).toBe('country');
    });

    it('leave the type the classifier is certain of when nothing confirms the role', () => {
        const decisions = arbitrateSemanticClassifications(graph, new Map([[`Entries.${field}`, unsure]]));
        expect(decisions.get(`Entries.${field}`)).toMatchObject({ source: 'concept', concept: { id: 'stage' } });
    });
});

describe.each(DOMAINS)('two uncertain guesses for a field ($domain)', (domain) => {
    const key = `${domain.record}Set.${domain.caption}`;
    const decided = (role: string, confidence: number, similarity: number): SemanticClassification | undefined =>
        arbitrateSemanticClassifications(
            parseEdmx(serviceOf(domain)),
            new Map([
                [
                    key,
                    {
                        role,
                        confidence,
                        source: 'classifier',
                        routeThreshold: 0.84,
                        predictionSetSize: 1,
                        concept: { id: 'stage', similarity, margin: 0.1, uncertain: true }
                    }
                ]
            ])
        ).get(key);

    it('leave the role that is more likely right than wrong when the type is not', () => {
        expect(decided('person_full_name', 0.68, 0.35)).toMatchObject({ role: 'person_full_name', routeThreshold: 0 });
    });

    it.each([
        ['a type more likely right than wrong', 'person_full_name', 0.68, 0.55],
        ['any type when the role is no better', 'person_full_name', 0.45, 0.35],
        ['any type when the role only says that the field holds a text', 'description', 0.68, 0.35],
        ['any type when the role is a code', 'sales_doc_no', 0.68, 0.35],
        ['any type when the role has a format to keep', 'email', 0.68, 0.35]
    ])('leave %s', (_, role, confidence, similarity) => {
        expect(decided(role, confidence, similarity)).toMatchObject({ source: 'concept', concept: { id: 'stage' } });
    });
});

describe('the role of a key that its readers agree on', () => {
    it.each(DOMAINS)('is not one that every row of a place shares ($domain)', (domain) => {
        // Given a key that is some identifier, and a reader that holds time zones or countries
        const { line, reference, record } = domain;
        const graph = parseEdmx(serviceOf(domain).replaceAll('Type="Edm.Guid"', 'Type="Edm.String" MaxLength="6"'));
        const roleOfKey = (role: string): string | undefined =>
            shareLinkedRoles(
                graph,
                new Map([
                    [`${line}Set.${reference}`, { role, confidence: 1, source: 'classifier' as const }],
                    [
                        `${record}Set.ID`,
                        { role: 'business_identifier', confidence: 1, source: 'lexical-fallback' as const }
                    ]
                ])
            ).get(`${record}Set.ID`)?.role;
        // Then the key takes countries, which number its rows, but no time zones
        expect(roleOfKey('country')).toBe('country');
        expect(roleOfKey('timezone')).toBe('business_identifier');
    });
});

describe.each([
    { domain: 'banking', master: 'CashBank', branch: 'Branch' },
    { domain: 'payroll', master: 'SalaryBank', branch: 'Payout' },
    { domain: 'donations', master: 'GiftBank', branch: 'Pledge' }
])('the name of a bank ($domain)', ({ master, branch }) => {
    it('is one of its country, also in a record that names a second country', async () => {
        // Given a record listed before the bank it refers to, with the country of another bank beside
        const text = (path: string): string => `<Annotation Term="${COMMON}.Text" Path="${path}"/>`;
        const content =
            edmx(`<EntityType Name="${branch}"><Key><PropertyRef Name="BankCountry"/><PropertyRef Name="BankKey"/></Key>
<Property Name="BankCountry" Type="Edm.String" MaxLength="3" Nullable="false"/><Property Name="BankKey" Type="Edm.String" MaxLength="15" Nullable="false">${text('BankName')}</Property>
<Property Name="BankName" Type="Edm.String" MaxLength="80"/><Property Name="RelatedBankCountry" Type="Edm.String" MaxLength="3"/>
<NavigationProperty Name="toBank" Type="Demo.${master}" Nullable="false"><ReferentialConstraint Property="BankCountry" ReferencedProperty="BankCountry"/><ReferentialConstraint Property="BankKey" ReferencedProperty="BankKey"/></NavigationProperty></EntityType>
<EntityType Name="${master}"><Key><PropertyRef Name="BankCountry"/><PropertyRef Name="BankKey"/></Key>
<Property Name="BankCountry" Type="Edm.String" MaxLength="3" Nullable="false"/><Property Name="BankKey" Type="Edm.String" MaxLength="15" Nullable="false">${text('LongBankName')}</Property>
<Property Name="LongBankName" Type="Edm.String" MaxLength="80"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="${branch}Set" EntityType="Demo.${branch}"><NavigationPropertyBinding Path="toBank" Target="${master}Set"/></EntitySet><EntitySet Name="${master}Set" EntityType="Demo.${master}"/></EntityContainer>`);
        // When the rows are generated
        const resources = await generated(content, 'none', 1);
        // Then both records give a bank one name
        const names = new Map(resources[`${master}Set`].map((row) => [row.BankKey, row.LongBankName]));
        for (const row of resources[`${branch}Set`]) {
            expect(row.BankName).toBe(names.get(row.BankKey));
        }
        expect(names.size).toBe(10);
    });
});

/** A code with its text, and the value help that offers the codes and calls their texts by a word that says nothing. */
const SHOWN = [
    { domain: 'treasury', record: 'Statement', code: 'Progress', text: 'ProgressName', helpText: 'Text' },
    { domain: 'clinic', record: 'Visit', code: 'Outcome', text: 'OutcomeDescription', helpText: 'Description' },
    { domain: 'freight', record: 'Leg', code: 'Carriage', text: 'CarriageText', helpText: 'LongText' },
    { domain: 'meaningless', record: 'Qe', code: 'Qf', text: 'Qg', helpText: 'Qh' }
];

describe.each(SHOWN)('the bank type of linked texts ($domain)', ({ record, code, text, helpText }) => {
    const graph = parseEdmx(
        edmx(`<EntityType Name="${record}"><Key><PropertyRef Name="Number"/></Key><Property Name="Number" Type="Edm.Int32" Nullable="false"/>
<Property Name="${code}" Type="Edm.String" MaxLength="2"><Annotation Term="${COMMON}.Text" Path="${text}"/>${valueList('ValueList', code, 'Helps', 'Code')}</Property>
<Property Name="${text}" Type="Edm.String" MaxLength="40"/></EntityType>
<EntityType Name="Help"><Key><PropertyRef Name="Code"/></Key><Property Name="Code" Type="Edm.String" MaxLength="2" Nullable="false"><Annotation Term="${COMMON}.Text" Path="${helpText}"/></Property>
<Property Name="${helpText}" Type="Edm.String" MaxLength="40"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="${record}Set" EntityType="Demo.${record}"/><EntitySet Name="Helps" EntityType="Demo.Help"/></EntityContainer>`)
    );
    const reader = `${record}Set.${text}`;
    const source = `Helps.${helpText}`;
    const typed = (id: string, similarity: number, match: Partial<ConceptMatch> = {}): SemanticClassification => ({
        role: 'unknown',
        confidence: similarity,
        source: 'concept',
        concept: { id, similarity, margin: 0.5, roles: [], ...match }
    });
    const shared = (
        own: SemanticClassification,
        help: SemanticClassification,
        valueKind: ConceptBank['valueKind'] = 'name'
    ): Array<string | undefined> => {
        const decisions = shareLinkedRoles(
            graph,
            new Map([
                [reader, own],
                [source, help]
            ]),
            (id) => ({ ...bank(5), id, valueKind })
        );
        return [reader, source].map((key) => decisions.get(key)?.concept?.id);
    };

    it('is the one the classifier is most certain of', () => {
        expect(shared(typed('stage', 0.97), typed('label', 0.7, { uncertain: true }))).toEqual(['stage', 'stage']);
        expect(shared(typed('stage', 0.97), typed('label', 0.8))).toEqual(['stage', 'stage']);
        expect(shared(typed('stage', 0.8), typed('label', 0.97))).toEqual(['label', 'label']);
    });

    it('is not lost to a role that says only that a field holds a text', () => {
        const someText: SemanticClassification = {
            ...typed('label', 0.7, { uncertain: true }),
            role: 'description',
            source: 'classifier'
        };
        expect(shared(typed('stage', 0.97), someText)).toEqual(['stage', 'stage']);
    });

    it('stays as it is when no type is certain, specific and one of names', () => {
        const label = typed('label', 0.4, { uncertain: true });
        expect(shared(typed('stage', 0.6, { uncertain: true }), label)).toEqual(['stage', 'label']);
        expect(shared(typed('stage', 0.97, { roles: undefined }), label)).toEqual(['stage', 'label']);
        expect(shared(typed('stage', 0.97), label, 'code')).toEqual(['stage', 'label']);
    });
});

describe('a code in the form of a field', () => {
    it.each([
        ['letters and digits', 'WardZone', 4, 100],
        ['a single character', 'Berth', 1, 4],
        ['two characters', 'Qa', 2, 10]
    ])('is numbered through before one repeats, then in another order (%s)', (_, name, maxLength, codes) => {
        const property: SchemaProperty = {
            ...parseEdmx(serviceOf(DOMAINS[0])).entities[0].properties[1],
            name,
            maxLength
        };
        const pass = (index: number): string[] =>
            Array.from({ length: codes }, (__, position) => numberedCode(property, index * codes + position));
        expect(new Set(pass(0)).size).toBe(codes);
        expect(new Set(pass(1))).toEqual(new Set(pass(0)));
        expect(pass(1)).not.toEqual(pass(0));
    });
});
