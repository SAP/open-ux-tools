import { jest } from '@jest/globals';

import { compileSemanticPlan, typesThatFit } from '../../src/generation/semantic-plan.js';
import { generateServiceForTesting } from '../../src/index.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { SchemaProperty } from '../../src/schema/graph.js';
import { CODE_TYPE } from '../../src/semantics/classifier.js';
import { numberedCode, unusedCodes } from '../../src/semantics/code-shape.js';
import { arbitrateSemanticClassifications } from '../../src/semantics/lexical-fallback.js';
import type { ConceptBank, ConceptMatch, MockDataRow, SemanticClassification, SftGenerator } from '../../src/types.js';

/** A set with a field too narrow for a description and one with room for it. The last domain has names without meaning. */
const DOMAINS = [
    { domain: 'hospital', set: 'Patients', narrow: 'Salute', wide: 'Greeting' },
    { domain: 'port', set: 'Berths', narrow: 'Mooring', wide: 'Signpost' },
    { domain: 'library', set: 'Loans', narrow: 'Binding', wide: 'Marking' },
    { domain: 'meaningless', set: 'Qxs', narrow: 'Qa', wide: 'Qb' }
];
type Domain = (typeof DOMAINS)[number];

/**
 * The service of a domain.
 *
 * @param names the names of the domain
 * @param names.set the entity set
 * @param names.narrow the field of six characters
 * @param names.wide the field of forty characters
 * @param properties further property elements of the entity type
 * @returns the EDMX document
 */
const serviceOf = (
    { set, narrow, wide }: Domain,
    properties = ''
): string => `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="${set}Type"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="${narrow}" Type="Edm.String" MaxLength="6"/><Property Name="${wide}" Type="Edm.String" MaxLength="40"/>${properties}</EntityType>
<EntityContainer Name="C"><EntitySet Name="${set}" EntityType="Demo.${set}Type"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;

const BANKS = new Map<string, ConceptBank>(
    [
        { id: 'heading', values: ['Annual Report', 'Site Survey'] },
        { id: 'short', values: ['One', 'Two', 'Three'] },
        { id: 'long', values: ['A long description', 'Another description'] }
    ].map((bank) => [bank.id, { ...bank, name: bank.id, valueKind: 'name', types: ['string'] }])
);
const bankOf = (id: string): ConceptBank | undefined => BANKS.get(id);

const stringField = (name: string, maxLength: number): SchemaProperty => ({
    name,
    primitiveType: 'string',
    nullable: true,
    isKey: false,
    annotations: [],
    maxLength
});

describe.each(DOMAINS)('a column with no room for a description ($domain)', (names) => {
    const { set, narrow, wide } = names;
    const graph = parseEdmx(serviceOf(names));

    /**
     * The type a field takes when its likeliest type is `heading`, whose values have more than six characters.
     *
     * @param field the field
     * @param alternatives the likeliest types of the field in its entity
     * @returns the id of the type
     */
    const typeOf = (field: string, alternatives?: ConceptMatch['alternatives']): string | undefined => {
        const concept: ConceptMatch = {
            id: 'heading',
            similarity: 0.9,
            margin: 0.8,
            ...(alternatives && { alternatives })
        };
        const decision: SemanticClassification = { role: 'unknown', confidence: 0.9, source: 'concept', concept };
        return typesThatFit(graph, new Map([[`${set}.${field}`, decision]]), bankOf).get(`${set}.${field}`)?.concept
            ?.id;
    };

    it('takes the next likely type that has values short enough, when one is likely', () => {
        // Given a type that cannot fill the narrow field, then the next likely type that can fills it
        const likely = [
            { id: 'heading', similarity: 0.5 },
            { id: 'short', similarity: 0.45 }
        ];
        expect(typeOf(narrow, likely)).toBe('short');
        // And types that cannot fill it either are passed over
        const later = [
            { id: 'heading', similarity: 0.5 },
            { id: 'long', similarity: 0.2 },
            { id: 'short', similarity: 0.25 }
        ];
        expect(typeOf(narrow, later)).toBe('short');
        // And a code fits every field
        const code = [
            { id: 'heading', similarity: 0.5 },
            { id: CODE_TYPE, similarity: 0.45 }
        ];
        expect(typeOf(narrow, code)).toBe(CODE_TYPE);
        // But an unlikely type does not, nor any when the classifier names none: the field holds a code
        const unlikely = [
            { id: 'heading', similarity: 0.6 },
            { id: 'short', similarity: 0.1 }
        ];
        expect(typeOf(narrow, unlikely)).toBe(CODE_TYPE);
        expect(typeOf(narrow)).toBe(CODE_TYPE);
        // And a field with room keeps its type
        expect(typeOf(wide, likely)).toBe('heading');
    });

    it('holds a code when neither a role nor a type is known', async () => {
        // Given a service without a decision for its fields, when it is planned
        const plan = compileSemanticPlan(graph, new Map(), []);
        // Then the narrow field holds a code and the wide one stays open
        expect(plan.get(`${set}.${narrow}`)?.concept?.id).toBe(CODE_TYPE);
        expect(plan.get(`${set}.${wide}`)).toBeUndefined();
    });

    it('is not left to the text model', async () => {
        // Given a text model
        const asked: string[] = [];
        const generate = jest.fn<SftGenerator['generate']>(async ({ fields, rowCount }) => {
            asked.push(...fields.map(({ name }) => name));
            const row = (index: number): MockDataRow =>
                Object.fromEntries(fields.map(({ name }) => [name, `Some words ${index}`]));
            return { rows: Array.from({ length: rowCount }, (_, index) => row(index)) };
        });
        // When the service is generated
        const { resources } = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content: serviceOf(names) },
                service: { urlPath: '/s', odataVersion: '4.0' },
                targets: [{ name: set, kind: 'entity-set' }],
                existingData: {}
            },
            { mode: 'auto', seed: 1, rowsPerEntity: 5 },
            { sft: { fingerprint: 'words', generate } }
        );
        // Then the model writes the wide field only, and the narrow one holds codes of its own form
        expect(asked).toContain(wide);
        expect(asked).not.toContain(narrow);
        for (const row of resources[set]) {
            expect(row[narrow]).toMatch(/^[A-Z]+\d+$/u);
        }
    });

    it('takes numbered codes that no supplied row holds, and repeats them only when they are used up', () => {
        // Given a field and the codes its next rows would take
        const field = stringField(narrow, 6);
        const next = Array.from({ length: 3 }, (_, index) => numberedCode(field, 5 + index));
        // When supplied rows hold two of them, then the rows take others
        const codes = unusedCodes(field, 5, 3, new Set(next.slice(0, 2)));
        expect(codes[0]).toBe(next[2]);
        expect(new Set([...codes, ...next.slice(0, 2)]).size).toBe(5);
        // And a field of four different codes still fills every row
        const letters = stringField(narrow, 1);
        expect(unusedCodes(letters, 0, 6, new Set(['A']))).toHaveLength(6);
    });
});

describe('a role both heads of the classifier name', () => {
    it.each([
        ['purchasing', 'SupplierID'],
        ['health', 'HospitalID'],
        ['library', 'BranchID']
    ])('stands against a role that a word of the name suggests (%s)', (_domain, name) => {
        // Given a field whose name suggests an identifier, and a classifier that finds a country
        const graph = parseEdmx(
            serviceOf(
                { domain: '', set: 'Rows', narrow: 'Qa', wide: 'Qb' },
                `<Property Name="${name}" Type="Edm.String" MaxLength="3"/>`
            )
        );
        const detected: SemanticClassification = {
            role: 'country',
            confidence: 0.95,
            source: 'classifier',
            routeThreshold: 0,
            predictionSetSize: 1
        };
        const roleOf = (decision: SemanticClassification): string | undefined =>
            arbitrateSemanticClassifications(graph, new Map([[`Rows.${name}`, decision]])).get(`Rows.${name}`)?.role;
        // Then one head alone yields to the name, and both together do not
        expect(roleOf(detected)).not.toBe('country');
        expect(roleOf({ ...detected, confirmed: true })).toBe('country');
    });

    it.each([
        ['a warehouse', 'UnitOfMeasureDimension', 'unit_of_measure', 'measurement_dimension'],
        ['a clinic', 'MobilePhoneNumber', 'phone', 'mobile_phone'],
        ['a lease', 'ValidityEndDate', 'date', 'end_date']
    ])('yields to a finer role of the same family that the name says (%s)', (_domain, name, general, finer) => {
        // Given a field whose name says a finer role than the general one both heads name
        const graph = parseEdmx(
            serviceOf(
                { domain: '', set: 'Rows', narrow: 'Qa', wide: 'Qb' },
                `<Property Name="${name}" Type="Edm.String" MaxLength="20"/>`
            )
        );
        const roleOf = (role: string): string | undefined =>
            arbitrateSemanticClassifications(
                graph,
                new Map([
                    [
                        `Rows.${name}`,
                        {
                            role,
                            confidence: 0.8,
                            source: 'classifier' as const,
                            routeThreshold: 0,
                            predictionSetSize: 1,
                            confirmed: true as const
                        }
                    ]
                ])
            ).get(`Rows.${name}`)?.role;
        // Then the finer role is kept
        expect(roleOf(general)).toBe(finer);
    });
});
