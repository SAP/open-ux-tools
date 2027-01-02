import { generateDeterministicResources } from '../../src/generation/deterministic.js';
import { semanticValueIsValid } from '../../src/generation/semantic-plan.js';
import type { SchemaGraph, SchemaProperty } from '../../src/schema/graph.js';
import { arbitrateSemanticClassifications } from '../../src/semantics/lexical-fallback.js';
import type { SemanticClassification } from '../../src/types.js';

const property = (name: string, options: Partial<SchemaProperty> = {}): SchemaProperty => ({
    name,
    primitiveType: 'string',
    nullable: false,
    isKey: false,
    maxLength: 10,
    annotations: [],
    ...options
});

/**
 * Two parents keyed by a code and a child whose reference points to the key of both, so both keys are
 * generated from one shared domain.
 * @returns the graph
 */
function sharedKeyGraph(): SchemaGraph {
    return {
        namespace: 'shared',
        entities: [
            { name: 'Va', entitySetName: 'Vas', properties: [property('Vk', { isKey: true })] },
            { name: 'Vb', entitySetName: 'Vbs', properties: [property('Vk', { isKey: true })] },
            {
                name: 'Vc',
                entitySetName: 'Vcs',
                properties: [
                    property('Vi', { isKey: true, primitiveType: 'int', maxLength: undefined }),
                    property('Vr')
                ]
            }
        ],
        relationships: [
            {
                name: 'toVa',
                fromEntitySet: 'Vcs',
                toEntitySet: 'Vas',
                mappings: [{ sourceProperty: 'Vr', targetProperty: 'Vk' }],
                provenance: 'explicit',
                confidence: 1
            },
            {
                name: 'toVb',
                fromEntitySet: 'Vcs',
                toEntitySet: 'Vbs',
                mappings: [{ sourceProperty: 'Vr', targetProperty: 'Vk' }],
                provenance: 'explicit',
                confidence: 1
            }
        ]
    };
}

const routed: SemanticClassification = { role: 'business_identifier', source: 'classifier', confidence: 0.99 };

test.each([['Vas.Vk'], ['Vbs.Vk']])(
    'generates the keys of a shared domain with one role when only %s is routed to it',
    (routedKey) => {
        // Given two keys a reference points to, only one of them routed to a role
        const classifications = new Map([[routedKey, routed]]);

        // When the rows are generated
        const { resources } = generateDeterministicResources(
            sharedKeyGraph(),
            ['Vas', 'Vbs', 'Vcs'].map((name) => ({ name, kind: 'entity-set' as const })),
            { rowsPerEntity: 10, seed: 1 },
            classifications
        );

        // Then both keys hold the same values, so every child references a row of each parent
        const values = (set: string): string[] => resources[set].map((row) => String(row.Vk)).sort();
        expect(values('Vas')).toEqual(values('Vbs'));
        expect(resources.Vcs).toHaveLength(10);
    }
);

test.each([
    ['country', 3, 'Vas'],
    ['country', 3, 'Vbs'],
    ['currency', 5, 'Vas'],
    ['currency', 5, 'Vbs'],
    ['bic', 11, 'Vas'],
    ['bic', 11, 'Vbs']
])(
    'generates a shared domain in the format of its %s key (length %d) in %s, not of a generic one',
    (role, length, set) => {
        // Given two keys a reference points to, one routed to a role with a format and one to a role without
        const graph = sharedKeyGraph();
        const keys = graph.entities.flatMap(({ properties }) => properties.filter(({ name }) => name !== 'Vi'));
        keys.forEach((key) => (key.maxLength = length));
        const other = set === 'Vas' ? 'Vbs' : 'Vas';
        const keysRoutedTo = (roles: Readonly<Record<string, string>>): unknown[][] => {
            const { resources } = generateDeterministicResources(
                graph,
                ['Vas', 'Vbs', 'Vcs'].map((name) => ({ name, kind: 'entity-set' as const })),
                { rowsPerEntity: 10, seed: 1 },
                new Map(
                    Object.entries(roles).map(([name, routedRole]) => [`${name}.Vk`, { ...routed, role: routedRole }])
                )
            );
            return ['Vas', 'Vbs'].map((name) => resources[name].map((row) => row.Vk));
        };

        // When the rows are generated
        const values = keysRoutedTo({ [set]: role, [other]: 'business_identifier' });

        // Then both keys hold the values they hold when both have that role, all of its format
        expect(values).toEqual(keysRoutedTo({ Vas: role, Vbs: role }));
        expect(values.flat().filter((value) => !semanticValueIsValid(role, keys[0], value))).toEqual([]);
    }
);

test.each([
    ['country', 1, 'a foreign key'],
    ['country', 1, 'a value list'],
    ['currency', 2, 'a foreign key'],
    ['currency', 2, 'a value list'],
    ['bic', 4, 'a foreign key'],
    ['bic', 4, 'a value list']
])('keeps the %s format of a key although a field of length %d copies it by %s', (role, length, link) => {
    // Given a key with a checked format and a field too short for any of its values
    const { namespace, entities, relationships } = sharedKeyGraph();
    const [parent, , child] = entities;
    const byValueList = link === 'a value list';
    const mapping = { localProperty: 'Vr', valueListProperty: 'Vk' };
    const links = {
        valueListCollection: 'Vas',
        valueListMappings: [mapping],
        valueListParameters: [{ direction: 'InOut' as const, ...mapping }]
    };
    const graph: SchemaGraph = {
        namespace,
        entities: [
            { ...parent, properties: parent.properties.map((key) => ({ ...key, maxLength: 11 })) },
            {
                ...child,
                properties: child.properties.map((field) =>
                    field.isKey ? field : { ...field, maxLength: length, ...(byValueList ? { links } : {}) }
                )
            }
        ],
        relationships: byValueList ? [] : relationships.slice(0, 1)
    };

    // When the rows are generated
    const { resources } = generateDeterministicResources(
        graph,
        ['Vas', 'Vcs'].map((name) => ({ name, kind: 'entity-set' as const })),
        { rowsPerEntity: 10, seed: 1 },
        new Map([['Vas.Vk', { ...routed, role }]])
    );

    // Then every key keeps the format, which a service is rejected without
    const keys = resources.Vas.map((row) => row.Vk);
    expect(new Set(keys).size).toBe(10);
    expect(keys.filter((value) => !semanticValueIsValid(role, parent.properties[0], value))).toEqual([]);
});

test('keeps the format of a country key that declares a digit sequence', () => {
    // Given a country key with a digit facet, which no country code can keep
    const graph = sharedKeyGraph();
    const parent = graph.entities[0];
    const key = property('Vk', { isKey: true, annotations: [{ term: 'Common.IsDigitSequence', value: true }] });

    // When the rows are generated
    const { resources } = generateDeterministicResources(
        { ...graph, entities: [{ ...parent, properties: [key] }], relationships: [] },
        [{ name: 'Vas', kind: 'entity-set' }],
        { rowsPerEntity: 10, seed: 1 },
        new Map([['Vas.Vk', { ...routed, role: 'country' }]])
    );

    // Then the keys are country codes, not numbers that fail the role
    expect(resources.Vas.filter((row) => !semanticValueIsValid('country', key, row.Vk))).toEqual([]);
});

/**
 * A key and the fields that refer to it through a foreign key or a value list, in turn.
 * @param key the referenced key
 * @param fields the referring fields, each of an entity of its own
 * @returns the graph
 */
function referencedKeyGraph(key: SchemaProperty, fields: ReadonlyArray<string>): SchemaGraph {
    const parent = { name: 'Parent', entitySetName: 'Parents', properties: [key] };
    const children = fields.map((name, index) => {
        const mapping = { localProperty: name, valueListProperty: key.name };
        const valueList = {
            valueListCollection: 'Parents',
            valueListMappings: [mapping],
            valueListParameters: [{ direction: 'InOut' as const, ...mapping }]
        };
        return {
            name: `Child${index}`,
            entitySetName: `Children${index}`,
            properties: [
                property('ID', { isKey: true, primitiveType: 'int', maxLength: undefined }),
                property(name, index % 2 === 0 ? {} : { links: valueList })
            ]
        };
    });
    return {
        namespace: 'referenced',
        entities: [parent, ...children],
        relationships: children
            .filter((_, index) => index % 2 === 0)
            .map(({ entitySetName, properties }) => ({
                name: 'toParent',
                fromEntitySet: entitySetName,
                toEntitySet: 'Parents',
                mappings: [{ sourceProperty: properties[1].name, targetProperty: key.name }],
                provenance: 'explicit' as const,
                confidence: 1
            }))
    };
}

test.each([
    { role: 'country', key: 'Entry', fields: ['ShipToCountry'] },
    { role: 'country', key: 'Territory', fields: ['BirthCountry', 'Origin'] },
    { role: 'currency', key: 'Money', fields: ['InvoiceCurrency', 'PaymentCurrency', 'Settled'] },
    { role: 'currency', key: 'Vk', fields: ['Vc', 'Vd'], learned: 'Children0.Vc' }
])('gives the key $key the $role role of the fields $fields that refer to it', ({ role, key, fields, learned }) => {
    // Given a key whose name says nothing, at least half of whose referring fields hold such codes by their name or, in
    // the last case, by the classifier
    const graph = referencedKeyGraph(property(key, { isKey: true, maxLength: 5 }), fields);

    // When the roles are decided
    const roles = arbitrateSemanticClassifications(graph, new Map(learned ? [[learned, { ...routed, role }]] : []));

    // Then the key holds the same codes
    expect(roles.get(`Parents.${key}`)?.role).toBe(role);
});

test.each([
    { reason: 'one of three referring fields is read as one', fields: ['CountryProfile', 'Profile', 'Setup'] },
    { reason: 'the fields disagree', fields: ['HomeCountry', 'HomeCurrency'] }
])('leaves a key without a role when $reason', ({ fields }) => {
    // Given a key most of whose referring fields hold no country, or as many hold a currency
    const graph = referencedKeyGraph(property('Entry', { isKey: true, maxLength: 5 }), fields);

    // When the roles are decided from the metadata alone
    const roles = arbitrateSemanticClassifications(graph, new Map());

    // Then no field decides for the others
    expect(roles.get('Parents.Entry')?.role).toBe('unknown');
});
