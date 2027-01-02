import type { ExistingMockData, JsonValue } from '../types.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import { semanticPropertyKey } from '../semantics/classifier.js';
import { standardFallbackTest } from '../spec/standard-mockserver.js';
import { inSpreadOrder } from '../ordering.js';
import { authoredRows, completeValueListDomains } from './authored.js';
import { codeDomains } from './code-texts.js';
import { propertyValueIsValid } from './constraints.js';

/** A key property together with its entity. */
export interface EntityKey {
    entity: SchemaEntity;
    key: SchemaProperty;
}

/**
 * The codes each value help the caller supplied rows for holds, by the domain of the code (see `codeDomains`). An empty
 * cell and a last-resort value (`Supplier_0`) are no codes. They come in spread order (see `inSpreadOrder`).
 *
 * @param graph service schema
 * @param existingData the caller's own rows by entity set
 * @returns for every such value help, the codes of each domain it has a column of
 */
function suppliedValueHelps(
    graph: SchemaGraph,
    existingData: Readonly<Record<string, ExistingMockData>>
): ReadonlyArray<ReadonlyMap<string, ReadonlySet<JsonValue>>> {
    const domains = codeDomains(graph);
    const isFallback = standardFallbackTest(graph);
    return [...completeValueListDomains(graph)].flatMap((collection) => {
        const codes = new Map<string, Set<JsonValue>>();
        for (const row of inSpreadOrder(authoredRows(existingData[collection]))) {
            for (const [name, value] of Object.entries(row)) {
                const domain = domains.get(semanticPropertyKey(collection, name));
                if (domain !== undefined && (value ?? null) !== null && !isFallback(value)) {
                    codes.set(domain, (codes.get(domain) ?? new Set<JsonValue>()).add(value));
                }
            }
        }
        return codes.size > 0 ? [codes] : [];
    });
}

/**
 * Finds the codes new keys take from the value helps the caller supplied rows for. Those rows are the whole list of a
 * value help, so a field that chooses from it and refers to a record by the same code needs a record with such a code.
 *
 * Keys that relationships generate from one domain take the same codes or none, as a row may refer to several of them
 * at once. They take none where
 * - a set of them has rows of its own, which the new ones go on after;
 * - a value help holds several parts of a compound key, as codes taken part by part would not belong together.
 *
 * A code that one of the value helps lacks is left out, because a field may choose from all of them.
 *
 * @param graph service schema
 * @param existingData the caller's own rows by entity set
 * @returns the codes that some keys generated from one domain take first, each once
 */
export function listedKeyCodes(
    graph: SchemaGraph,
    existingData: Readonly<Record<string, ExistingMockData>>
): (keys: ReadonlyArray<EntityKey>) => JsonValue[] {
    const domains = codeDomains(graph);
    const valueHelps = suppliedValueHelps(graph, existingData);
    const complete = completeValueListDomains(graph);
    const domainOf = ({ entitySetName }: SchemaEntity, { name }: SchemaProperty): string =>
        domains.get(semanticPropertyKey(entitySetName, name)) ?? '';
    const hasRows = ({ entitySetName }: SchemaEntity): boolean => authoredRows(existingData[entitySetName]).length > 0;
    const hasPartsTogether = (entity: SchemaEntity): boolean => {
        const parts = entity.properties.filter(({ isKey }) => isKey).map((key) => domainOf(entity, key));
        return valueHelps.some((codes) => parts.filter((part) => codes.has(part)).length > 1);
    };
    return (keys) => {
        // A supplied value help gains no rows, so its own key takes no new value.
        const growing = keys.filter(({ entity }) => !(complete.has(entity.entitySetName) && hasRows(entity)));
        if (valueHelps.length === 0 || growing.some(({ entity }) => hasRows(entity) || hasPartsTogether(entity))) {
            return [];
        }
        const wanted = new Set(growing.map(({ entity, key }) => domainOf(entity, key)));
        const [first, ...others] = valueHelps.flatMap((codes) =>
            [...wanted].flatMap((domain) => codes.get(domain) ?? [])
        );
        return [...(first ?? [])].filter(
            (code) =>
                others.every((codes) => codes.has(code)) && growing.every(({ key }) => propertyValueIsValid(key, code))
        );
    };
}
