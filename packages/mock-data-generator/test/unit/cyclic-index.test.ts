import { cyclicIndex } from '../../src/semantics/value-banks.js';

describe('cyclicIndex', () => {
    it('reads the first pass over a pool in order', () => {
        expect([0, 1, 2, 3, 4].map((position) => cyclicIndex(position, 5, 'pool'))).toEqual([0, 1, 2, 3, 4]);
    });

    it('visits every index once in each later pass, in an order of its own', () => {
        // Given three later passes over a pool of ten
        const passes = [1, 2, 3].map((pass) =>
            Array.from({ length: 10 }, (_unused, index) => cyclicIndex(pass * 10 + index, 10, 'pool'))
        );

        // Then each pass is a permutation, and no two passes take the same order
        for (const pass of passes) {
            expect([...pass].sort((left, right) => left - right)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
        }
        expect(new Set(passes.map((pass) => pass.join(','))).size).toBe(3);
    });

    it('is the same for the same position, size and salt', () => {
        expect(cyclicIndex(37, 10, 'pool')).toBe(cyclicIndex(37, 10, 'pool'));
    });

    it('takes index 0 of a pool of one or none', () => {
        expect(cyclicIndex(7, 1, 'pool')).toBe(0);
        expect(cyclicIndex(7, 0, 'pool')).toBe(0);
    });
});
