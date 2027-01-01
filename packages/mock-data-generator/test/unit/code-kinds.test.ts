import { codeNames } from '../../src/generation/code-texts.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../../src/schema/graph.js';

/** Two sets that read one value help, whose key is a kind and a code. */
interface Names {
    domain: string;
    kind: string;
    code: string;
    text: string;
}

const DOMAINS: ReadonlyArray<Names> = [
    { domain: 'credit', kind: 'InformationCategory', code: 'InformationType', text: 'InformationTypeName' },
    { domain: 'treasury', kind: 'StructureType', code: 'StructureAssignment', text: 'StructureAssignmentText' },
    { domain: 'library', kind: 'MediaClass', code: 'ShelfMark', text: 'ShelfTitle' },
    { domain: 'meaningless', kind: 'Qa', code: 'Qb', text: 'Qc' }
];

/**
 * A nullable string field.
 *
 * @param name field name
 * @param overrides what differs
 * @returns the field
 */
function field(name: string, overrides: Partial<SchemaProperty> = {}): SchemaProperty {
    return {
        name,
        declaredType: 'Edm.String',
        primitiveType: 'string',
        nullable: true,
        isKey: false,
        maxLength: 40,
        annotations: [],
        ...overrides
    };
}

/**
 * The value help `Choices`, and two sets that read it: `Firsts` the codes of kind 1 and `Seconds` those of kind 2.
 *
 * @param names the names of the service
 * @param names.kind the kind of a code
 * @param names.code the code
 * @param names.text the text of the code
 * @returns the schema
 */
function kindGraph({ kind, code, text }: Names): SchemaGraph {
    const entity = (name: string, properties: ReadonlyArray<SchemaProperty>): SchemaEntity => ({
        name,
        entitySetName: `${name}s`,
        properties
    });
    const reader = (name: string, constant: string): SchemaEntity => {
        const links = {
            text,
            valueListCollection: 'Choices',
            valueListMappings: [{ localProperty: code, valueListProperty: code }],
            valueListParameters: [
                { direction: 'InOut' as const, localProperty: code, valueListProperty: code },
                { direction: 'In' as const, valueListProperty: kind, constant }
            ]
        };
        return entity(name, [field('ID', { isKey: true, nullable: false }), field(code, { links }), field(text)]);
    };
    const key = { isKey: true, nullable: false };
    return {
        namespace: 'Demo',
        entities: [
            entity('Choice', [field(kind, key), field(code, { ...key, links: { text } }), field(text)]),
            reader('First', '1'),
            reader('Second', '2')
        ],
        relationships: []
    };
}

describe('codes of several kinds in one value help', () => {
    it.each(DOMAINS)('never take the text of another kind ($domain)', (names) => {
        // Given one code with a text of each kind, and rows that read one kind and show its text
        const { kind, code, text } = names;
        const resources = {
            Choices: [
                { [kind]: '1', [code]: 'C100', [text]: 'Lakeside' },
                { [kind]: '2', [code]: 'C100', [text]: 'Riverton' }
            ],
            Firsts: [{ ID: 'F1', [code]: 'C100', [text]: 'Lakeside' }],
            Seconds: [{ ID: 'S1', [code]: 'C100', [text]: 'Riverton' }]
        };
        const input = { graph: kindGraph(names), resources, existingData: {}, classifications: new Map() };
        // When the texts are shown
        const { resources: shown } = codeNames(input).show(resources);
        // Then each reader keeps the text of its kind
        expect(shown.Firsts).toEqual(resources.Firsts);
        expect(shown.Seconds).toEqual(resources.Seconds);
    });
});
