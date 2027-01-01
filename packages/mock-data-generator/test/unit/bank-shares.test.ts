import { bankShares, conceptValue } from '../../src/generation/concept-values.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../../src/schema/graph.js';
import type { ConceptBank, SemanticClassification } from '../../src/types.js';

const field = (name: string, maxLength?: number): SchemaProperty => ({
    name,
    declaredType: 'Edm.String',
    primitiveType: 'string',
    nullable: true,
    isKey: false,
    annotations: [],
    ...(maxLength === undefined ? {} : { maxLength })
});

const entity = (name: string, properties: SchemaProperty[]): SchemaEntity => ({
    name,
    entitySetName: name,
    properties
});

const bankOf = (size: number): ConceptBank => ({
    id: 'bank',
    name: 'Bank',
    valueKind: 'text',
    types: ['string'],
    values: Array.from({ length: size }, (_unused, index) => `Value ${index} ${'x'.repeat(index % 7)}`)
});

/** Fields of three domains and one whose names mean nothing, all filled from one bank. */
const GRAPH: SchemaGraph = {
    namespace: 'srv',
    relationships: [],
    entities: [
        entity('Invoices', [field('CostNote'), field('Amount')]),
        entity('Wards', [field('WardText')]),
        entity('Tours', [field('TourText', 14)]),
        entity('Qx', [field('Qy')])
    ]
};
const FIELDS = ['Invoices.CostNote', 'Wards.WardText', 'Tours.TourText', 'Qx.Qy'];
const DECISIONS = new Map<string, SemanticClassification>(
    FIELDS.map((key) => [
        key,
        { role: 'unknown', confidence: 1, source: 'concept', concept: { id: 'bank', similarity: 1, margin: 1 } }
    ])
);

/**
 * The values of every field of the bank.
 *
 * @param size the size of the bank
 * @param rows how many rows
 * @param seed the generation seed
 * @returns the values by field
 */
function columns(size: number, rows: number, seed = 1): Map<string, unknown[]> {
    const shares = bankShares(GRAPH, DECISIONS);
    const bank = bankOf(size);
    return new Map(
        FIELDS.map((key) => {
            const [set, name] = key.split('.');
            const owner = GRAPH.entities.find(({ entitySetName }) => entitySetName === set) as SchemaEntity;
            const property = owner.properties.find((candidate) => candidate.name === name) as SchemaProperty;
            return [
                key,
                Array.from({ length: rows }, (_unused, row) =>
                    conceptValue(bank, owner, property, row, seed, shares.get(key))
                )
            ];
        })
    );
}

describe('bank shares', () => {
    it.each([1, 2, 3, 100])('gives no two fields the same text while the bank has enough for all (seed %i)', (seed) => {
        // Given four fields with ten rows each and a bank of eighty values, half of which fit the short field
        // When their columns are drawn
        const all = [...columns(80, 10, seed).values()].flat();
        // Then no value occurs twice
        expect(all).not.toContain(undefined);
        expect(new Set(all).size).toBe(40);
    });

    it('keeps the rows of a field distinct until every value that fits is used', () => {
        // Given a bank with fewer values than the fields need together
        // When as many rows are drawn as the bank has values
        const drawn = columns(12, 12);
        // Then the fields share values, but no field repeats one
        expect(new Set(drawn.get('Invoices.CostNote')).size).toBe(12);
        expect(new Set(drawn.get('Qx.Qy')).size).toBe(12);
    });

    it('keeps the rows of an earlier run when more are drawn', () => {
        // Given ten rows, when twenty are drawn, then the first ten are the same
        const [few, many] = [columns(80, 10), columns(80, 20)];
        FIELDS.forEach((key) => expect(many.get(key)?.slice(0, 10)).toEqual(few.get(key)));
    });

    it('counts only the fields that draw from the bank', () => {
        // Given a field without a bank beside the four, when the shares are cut, then it has none
        const shares = bankShares(GRAPH, DECISIONS);
        expect(shares.get('Invoices.Amount')).toBeUndefined();
        expect(FIELDS.map((key) => shares.get(key))).toEqual([0, 1, 2, 3].map((place) => ({ place, of: 4 })));
    });

    it('draws nothing from a bank no value of which fits', () => {
        // Given a field too short for every value, when a value is drawn, then there is none
        expect(conceptValue(bankOf(5), GRAPH.entities[3], field('Qy', 2), 0, 1)).toBeUndefined();
    });
});
