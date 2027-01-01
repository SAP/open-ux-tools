/** Where the walk of `referencedFirst` met an item, and the first item met that it leads back to. */
interface Visit {
    met: number;
    leadsTo: number;
    grouped: boolean;
}

/**
 * Items with everything an item refers to before the item itself, so each is handled once what it takes its values from
 * is known. Items that refer to each other, directly or through others, form a group and keep their given order in it
 * (the strongly connected components of the references, by Tarjan's algorithm).
 *
 * @param items the items
 * @param referencesOf the items an item refers to; itself and unknown items may be among them
 * @returns the given items, the referenced ones first
 * @example
 * referencedFirst(['Bookings', 'Customers'], (name) => (name === 'Bookings' ? ['Customers'] : []));
 * // ['Customers', 'Bookings']
 */
export function referencedFirst<T>(items: ReadonlyArray<T>, referencesOf: (item: T) => ReadonlyArray<T>): T[] {
    const positions = new Map(items.map((item, index) => [item, index]));
    const visits = new Map<T, Visit>();
    const open: T[] = [];
    const ordered: T[] = [];
    const visit = (item: T): Visit => {
        const known = visits.get(item);
        if (known) {
            return known;
        }
        const own: Visit = { met: visits.size, leadsTo: visits.size, grouped: false };
        visits.set(item, own);
        open.push(item);
        for (const reference of referencesOf(item).filter((candidate) => positions.has(candidate))) {
            const { leadsTo, grouped } = visit(reference);
            if (!grouped) {
                own.leadsTo = Math.min(own.leadsTo, leadsTo);
            }
        }
        if (own.leadsTo === own.met) {
            const group = open.splice(open.indexOf(item));
            group.forEach((member) => visits.set(member, { ...own, grouped: true }));
            ordered.push(...group.sort((left, right) => (positions.get(left) ?? 0) - (positions.get(right) ?? 0)));
        }
        return visits.get(item) ?? own;
    };
    items.forEach(visit);
    return ordered;
}
