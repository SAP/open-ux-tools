import { generateDeterministicResources } from '../../src/generation/deterministic.js';
import { roleSamples } from '../../src/semantics/bank-store.js';

const LANGUAGES = roleSamples('language') ?? [];
import type { SchemaGraph, SchemaProperty } from '../../src/schema/graph.js';

function generateKeys(properties: SchemaProperty[], rowsPerEntity: number) {
    const graph: SchemaGraph = {
        namespace: 'Composite',
        entities: [{ name: 'Record', entitySetName: 'Records', properties }],
        relationships: []
    };
    return generateDeterministicResources(graph, [{ name: 'Records', kind: 'entity-set' }], {
        seed: 42,
        rowsPerEntity
    }).resources.Records;
}

const key = (name: string, options: Partial<SchemaProperty> = {}): SchemaProperty => ({
    name,
    primitiveType: 'string',
    nullable: false,
    isKey: true,
    annotations: [],
    maxLength: 4,
    ...options
});

describe('composite key sampling', () => {
    test('does not collapse a keyless resource while checking routed key collisions', () => {
        const graph: SchemaGraph = {
            namespace: 'Keyless',
            entities: [
                {
                    name: 'Observation',
                    entitySetName: 'Observations',
                    properties: [key('description', { isKey: false, maxLength: 40 })]
                }
            ],
            relationships: []
        };

        const result = generateDeterministicResources(graph, [{ name: 'Observations', kind: 'entity-set' }], {
            seed: 42,
            rowsPerEntity: 3
        });

        expect(result.resources.Observations).toHaveLength(3);
        expect(result.diagnostics.map(({ code }) => code)).not.toContain('ROW_COUNT_REDUCED_UNSATISFIABLE_KEY_DOMAIN');
    });

    test('keeps every row of a keyless resource whose rows reference a parent', () => {
        // given a keyless resource with a foreign key to a keyed parent
        const graph: SchemaGraph = {
            namespace: 'Keyless',
            entities: [
                { name: 'Parent', entitySetName: 'Parents', properties: [key('ID')] },
                {
                    name: 'Observation',
                    entitySetName: 'Observations',
                    properties: [key('ParentID', { isKey: false }), key('Zq', { isKey: false, maxLength: 40 })]
                }
            ],
            relationships: [
                {
                    name: 'parent',
                    fromEntitySet: 'Observations',
                    toEntitySet: 'Parents',
                    mappings: [{ sourceProperty: 'ParentID', targetProperty: 'ID' }],
                    provenance: 'explicit',
                    confidence: 1
                }
            ]
        };

        // when five of each are generated
        const result = generateDeterministicResources(
            graph,
            [
                { name: 'Parents', kind: 'entity-set' },
                { name: 'Observations', kind: 'entity-set' }
            ],
            { seed: 42, rowsPerEntity: 5 }
        );

        // then no observation is dropped, and each references a parent
        const parents = new Set(result.resources.Parents.map(({ ID }) => ID));
        expect(result.resources.Observations).toHaveLength(5);
        expect(result.resources.Observations.every(({ ParentID }) => parents.has(ParentID))).toBe(true);
    });

    test('caps a one-byte binary key at its 256 values, each one byte long', () => {
        // given a binary key declared one byte long, and more rows requested than it can tell apart
        const keys = generateKeys([key('K', { primitiveType: 'binary', maxLength: 1 })], 1_000).map(({ K }) => K);

        // then every possible byte is used once, and none is longer than the declared byte
        expect(keys).toHaveLength(256);
        expect(new Set(keys).size).toBe(256);
        expect(keys.every((value) => typeof value === 'string' && Buffer.from(value, 'base64').length === 1)).toBe(
            true
        );
    });

    test('does not claim ten unique rows from a smaller routed finite provider domain', () => {
        const graph: SchemaGraph = {
            namespace: 'Locale',
            entities: [{ name: 'Language', entitySetName: 'Languages', properties: [key('code', { maxLength: 14 })] }],
            relationships: []
        };
        const result = generateDeterministicResources(
            graph,
            [{ name: 'Languages', kind: 'entity-set' }],
            { seed: 42, rowsPerEntity: LANGUAGES.length + 5 },
            new Map([['Languages.code', { role: 'language', confidence: 0.99, source: 'classifier' as const }]])
        );

        expect(result.resources.Languages).toHaveLength(LANGUAGES.length);
        expect(new Set(result.resources.Languages.map((row) => row.code)).size).toBe(LANGUAGES.length);
        expect(result.diagnostics.map(({ code }) => code)).toContain('ROW_COUNT_REDUCED_UNSATISFIABLE_KEY_DOMAIN');
    });

    test('retains complete rows when another key dimension makes finite provider values unique', () => {
        const graph: SchemaGraph = {
            namespace: 'Locale',
            entities: [
                {
                    name: 'Translation',
                    entitySetName: 'Translations',
                    properties: [key('code', { maxLength: 14 }), key('sequence', { primitiveType: 'int' })]
                }
            ],
            relationships: []
        };
        const result = generateDeterministicResources(
            graph,
            [{ name: 'Translations', kind: 'entity-set' }],
            { seed: 42, rowsPerEntity: 10 },
            new Map([['Translations.code', { role: 'language', confidence: 0.99, source: 'classifier' as const }]])
        );

        expect(result.resources.Translations).toHaveLength(10);
        expect(new Set(result.resources.Translations.map((row) => JSON.stringify([row.code, row.sequence]))).size).toBe(
            10
        );
    });

    test('varies each finite component before exhausting a preceding component', () => {
        const properties = [key('DimensionA'), key('DimensionB'), key('EffectiveOn', { primitiveType: 'date' })];
        const rows = generateKeys(properties, 10);
        expect(rows).toHaveLength(10);
        expect(new Set(rows.map((row) => row.DimensionA)).size).toBe(10);
        expect(new Set(rows.map((row) => row.DimensionB)).size).toBe(10);
        expect(new Set(rows.map((row) => JSON.stringify(row))).size).toBe(10);
        expect(generateKeys(properties, 10)).toEqual(rows);
    });

    test.each([
        [2, 3],
        [2, 3, 4],
        [1, 2, 2],
        [3, 3, 3]
    ])('retains every distinct tuple in finite domain %j', (...cardinalities) => {
        const properties = cardinalities.map((cardinality, index) =>
            key(`Axis${index}`, {
                primitiveType: 'int',
                enumValues: Array.from({ length: cardinality }, (_, value) => value)
            })
        );
        const capacity = cardinalities.reduce((product, value) => product * value, 1);
        const rows = generateKeys(properties, capacity + 1);
        expect(rows).toHaveLength(capacity);
        expect(new Set(rows.map((row) => JSON.stringify(row))).size).toBe(capacity);
    });
});
