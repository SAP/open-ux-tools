import { referencedFirst } from '../../src/schema/reference-order.js';

/**
 * Order names by the names they refer to.
 *
 * @param references the names each name refers to
 * @returns the names in order
 */
function orderOf(references: Readonly<Record<string, ReadonlyArray<string>>>): string[] {
    return referencedFirst(Object.keys(references), (name) => references[name] ?? []);
}

describe('referencedFirst', () => {
    it('puts what an item refers to before the item, over several steps', () => {
        expect(orderOf({ Item: ['Order'], Order: ['Customer'], Customer: [] })).toEqual(['Customer', 'Order', 'Item']);
    });

    it('keeps the given order of items without references', () => {
        expect(orderOf({ C: [], A: [], B: [] })).toEqual(['C', 'A', 'B']);
    });

    it('keeps the given order of items that refer to each other', () => {
        // C refers to A over B, and A back to C
        expect(orderOf({ A: ['C'], B: ['A'], C: ['B'] })).toEqual(['A', 'B', 'C']);
    });

    it('puts a group before the items that refer to it and after the items it refers to', () => {
        const ordered = orderOf({ Reader: ['A'], A: ['B'], B: ['A', 'Source'], Source: [] });
        expect(ordered).toEqual(['Source', 'A', 'B', 'Reader']);
    });

    it('tells two groups apart where one refers to the other', () => {
        const ordered = orderOf({ A: ['B', 'C'], B: ['A'], C: ['D'], D: ['C'] });
        expect(ordered).toEqual(['C', 'D', 'A', 'B']);
    });

    it('passes over an item that refers to itself or to an unknown one', () => {
        expect(orderOf({ Node: ['Node', 'Unknown'], Leaf: ['Node'] })).toEqual(['Node', 'Leaf']);
    });
});
