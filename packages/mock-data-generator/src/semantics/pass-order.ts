import { sha256Uint32 } from '../hash.js';

/** Shuffled bank positions by scope, column and bank size; cleared when full, since rows of one set come together. */
const shuffledPositions = new Map<string, ReadonlyArray<number>>();
const SHUFFLED_POSITIONS_LIMIT = 256;

/**
 * The positions 0..size-1 in an order fixed by a seed: a Fisher-Yates shuffle driven by mulberry32.
 *
 * @param size how many positions
 * @param seed the 32-bit seed of the order
 * @returns the shuffled positions
 */
function shuffled(size: number, seed: number): ReadonlyArray<number> {
    const positions = Array.from({ length: size }, (_unused, index) => index);
    let state = seed >>> 0;
    const next = (): number => {
        state = (state + 0x6d2b79f5) >>> 0;
        let mixed = Math.imul(state ^ (state >>> 15), state | 1);
        mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
    };
    for (let index = size - 1; index > 0; index--) {
        const other = Math.floor(next() * (index + 1));
        [positions[index], positions[other]] = [positions[other], positions[index]];
    }
    return positions;
}

/**
 * The index the row at a position takes in a pool of a given size. Each pass over the pool visits every index once;
 * the first pass reads the pool in order, and each later pass in an order of its own, fixed by the salt and the pass.
 * Rows that wrap around the pool thus do not repeat the pass before in the same order, which they would whenever a
 * run adds as many rows as the pool holds (or a multiple of it) to the rows an earlier run added.
 *
 * @param position the row's position, from 0
 * @param size the pool size
 * @param salt names the pool, so pools of one size follow different orders
 * @returns the index in the pool, 0 for an empty pool
 * @example
 * cyclicIndex(3, 10, 'Owners:Codes'); // 3, the first pass is in order
 */
export function cyclicIndex(position: number, size: number, salt: string): number {
    if (size <= 1) {
        return 0;
    }
    const index = ((position % size) + size) % size;
    const pass = Math.floor(position / size);
    return pass <= 0 ? index : passOrder(`${salt}:${pass}`, size)[index];
}

/**
 * The order of one pass over a pool, cached by pass and size.
 *
 * @param key names the pool and pass
 * @param size the pool size
 * @returns the shuffled positions
 */
export function passOrder(key: string, size: number): ReadonlyArray<number> {
    const cacheKey = `${key}:${size}`;
    let order = shuffledPositions.get(cacheKey);
    if (order === undefined) {
        if (shuffledPositions.size >= SHUFFLED_POSITIONS_LIMIT) {
            shuffledPositions.clear();
        }
        order = shuffled(size, sha256Uint32(cacheKey));
        shuffledPositions.set(cacheKey, order);
    }
    return order;
}
