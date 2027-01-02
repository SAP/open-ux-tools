/**
 * The group of every reference that links connect, directly or through other references.
 *
 * @param links pairs of references that belong together
 * @returns the smallest reference of the group by reference, in the order the links name them
 * @example
 * groupsOf([['b', 'a'], ['c', 'b']]); // Map { 'b' => 'a', 'a' => 'a', 'c' => 'a' }
 */
export function groupsOf(links: Iterable<readonly [string, string]>): ReadonlyMap<string, string> {
    const parents = new Map<string, string>();
    const find = (reference: string): string => {
        const parent = parents.get(reference) ?? reference;
        const root = parent === reference ? reference : find(parent);
        parents.set(reference, root);
        return root;
    };
    for (const [left, right] of links) {
        const [leftRoot, rightRoot] = [find(left), find(right)];
        const root = leftRoot < rightRoot ? leftRoot : rightRoot;
        parents.set(leftRoot, root);
        parents.set(rightRoot, root);
    }
    return new Map([...parents.keys()].map((reference) => [reference, find(reference)]));
}
