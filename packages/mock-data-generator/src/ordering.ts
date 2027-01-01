/**
 * Compare two strings by UTF-16 code unit, independent of the host locale, for every order that reaches output.
 *
 * @param left first string
 * @param right second string
 * @returns a negative number, zero or a positive number, as `Array.prototype.sort` expects
 */
export function compareCodePoints(left: string, right: string): number {
    if (left < right) {
        return -1;
    }
    return left > right ? 1 : 0;
}

/** The golden ratio's fractional part: the fractional parts of its multiples never crowd one part of the unit interval. */
const GOLDEN_FRACTION = (Math.sqrt(5) - 1) / 2;

const spreadLists = new WeakMap<ReadonlyArray<unknown>, ReadonlyArray<unknown>>();

/**
 * The entries of a list in an order whose every beginning is spread over the whole list. A list a system returned is
 * sorted, so its first entries resemble each other: customers of one family name, or codes of one group.
 *
 * @param list the list; it is not changed
 * @returns every entry once; the same array for the same list
 */
export function inSpreadOrder<T>(list: ReadonlyArray<T>): ReadonlyArray<T> {
    const known = spreadLists.get(list);
    if (known) {
        // The map holds for each list the reordered entries of that list only.
        return known as ReadonlyArray<T>;
    }
    // The multiples of the golden ratio say which entry comes at which step: the one at the rank of the step's multiple.
    const ranks = new Array<number>(list.length);
    list.map((_, step) => ({ step, fraction: (step * GOLDEN_FRACTION) % 1 }))
        .sort((left, right) => left.fraction - right.fraction)
        .forEach(({ step }, rank) => {
            ranks[step] = rank;
        });
    const spread = Object.freeze(ranks.map((rank) => list[rank]));
    spreadLists.set(list, spread);
    return spread;
}
