import { stringFacets, type StringFacets } from '../spec/facets.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty } from './graph.js';

/** Where a field takes its values from: a collection and the column of it that holds them. */
interface ValueSource {
    collection: string;
    column: string;
}

/**
 * The collection and column a field takes its values from through its own value list's InOut or Out parameter.
 *
 * @param field the field
 * @returns the collection and its column, or undefined when the field has no such value list
 */
export function ownValueSource(field: SchemaProperty): ValueSource | undefined {
    const collection = field.links?.valueListCollection;
    const parameter = field.links?.valueListParameters?.find(
        ({ direction, localProperty, valueListProperty }) =>
            (direction === 'InOut' || direction === 'Out') &&
            localProperty === field.name &&
            valueListProperty !== undefined
    );
    return collection !== undefined && parameter?.valueListProperty !== undefined
        ? { collection, column: parameter.valueListProperty }
        : undefined;
}

/**
 * The value-help columns another value list of the entity writes into a field that draws from a different collection
 * through its own value list, each with that field's source.
 *
 * @param entity the owner entity
 * @returns per value-help collection and column, the sources found for it
 */
function feedingColumns(entity: SchemaEntity): Array<{ collection: string; column: string; source: ValueSource }> {
    const sources = new Map(
        entity.properties.flatMap((field) => {
            const source = ownValueSource(field);
            return source ? [[field.name, source] as const] : [];
        })
    );
    return entity.properties.flatMap((owner) => {
        const collection = owner.links?.valueListCollection;
        return (owner.links?.valueListParameters ?? []).flatMap(({ direction, localProperty, valueListProperty }) => {
            const source = localProperty === undefined ? undefined : sources.get(localProperty);
            return collection !== undefined &&
                (direction === 'InOut' || direction === 'Out') &&
                localProperty !== owner.name &&
                valueListProperty !== undefined &&
                source !== undefined &&
                source.collection !== collection
                ? [{ collection, column: valueListProperty, source }]
                : [];
        });
    });
}

/**
 * Give a value-help column the value list of the field it feeds when that field draws from another collection;
 * otherwise no value-help row can agree with both lists.
 * A column with a value list of its own, of another type, or that two sources claim differently is left as declared.
 *
 * @param graph the parsed schema
 * @returns the schema, with the derived value lists
 */
export function withDerivedValueHelpLinks(graph: SchemaGraph): SchemaGraph {
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const derived = new Map<string, ValueSource | null>();
    for (const { collection, column, source } of graph.entities.flatMap(feedingColumns)) {
        const key = `${collection}\u0000${column}`;
        const known = derived.get(key);
        const conflicting =
            known === null ||
            (known !== undefined && (known.collection !== source.collection || known.column !== source.column));
        derived.set(key, conflicting ? null : source);
    }
    let changed = false;
    const linked = graph.entities.map((entity) => {
        const properties = entity.properties.map((column) => {
            const source = derived.get(`${entity.entitySetName}\u0000${column.name}`);
            const sourceColumn = source
                ? entities.get(source.collection)?.properties.find(({ name }) => name === source.column)
                : undefined;
            if (
                !source ||
                !sourceColumn ||
                source.collection === entity.entitySetName ||
                column.links?.valueListCollection !== undefined ||
                column.primitiveType !== sourceColumn.primitiveType
            ) {
                return column;
            }
            changed = true;
            return {
                ...column,
                links: {
                    ...column.links,
                    valueListCollection: source.collection,
                    valueListParameters: [
                        { direction: 'InOut' as const, localProperty: column.name, valueListProperty: source.column }
                    ],
                    valueListMappings: [{ localProperty: column.name, valueListProperty: source.column }]
                }
            };
        });
        return properties.some((property, index) => property !== entity.properties[index])
            ? { ...entity, properties }
            : entity;
    });
    return changed ? { ...graph, entities: linked } : graph;
}

/**
 * Give a value-list column the facets of the fields that take their values from it: digits when one of them holds
 * digits, upper case when one holds upper case, and the period the first that declares one holds. The column's codes
 * are the only values those fields may hold, so a code outside their form breaks every field that copies it. A column
 * of another type keeps its declaration.
 *
 * @param graph the parsed schema, with its derived value lists
 * @returns the schema, with the inherited facets
 * @example
 * // `Algorithm` (sap:display-format="NonNegative") draws from `Algorithms.Code`, which declares no facet:
 * stringFacets(codeColumnOf(withInheritedValueListFacets(graph))); // { digits: true, upperCase: false }
 */
export function withInheritedValueListFacets(graph: SchemaGraph): SchemaGraph {
    const inherited = new Map<string, StringFacets>();
    for (const field of graph.entities.flatMap(({ properties }) => properties)) {
        const source = ownValueSource(field);
        const { digits, upperCase, period } = stringFacets(field);
        if (source && (digits || upperCase || period)) {
            const key = `${source.collection}\u0000${source.column}`;
            const known = inherited.get(key) ?? { digits: false, upperCase: false };
            inherited.set(key, {
                digits: known.digits || digits,
                upperCase: known.upperCase || upperCase,
                period: known.period ?? period
            });
        }
    }
    if (inherited.size === 0) {
        return graph;
    }
    let changed = false;
    const entities = graph.entities.map((entity) => {
        const properties = entity.properties.map((column) => {
            const facets = inherited.get(`${entity.entitySetName}\u0000${column.name}`);
            const declared = stringFacets(column);
            const merged = {
                digits: declared.digits || (facets?.digits ?? false),
                upperCase: declared.upperCase || (facets?.upperCase ?? false),
                period: declared.period ?? facets?.period
            };
            if (
                column.primitiveType !== 'string' ||
                (merged.digits === declared.digits &&
                    merged.upperCase === declared.upperCase &&
                    merged.period === declared.period)
            ) {
                return column;
            }
            changed = true;
            return { ...column, inheritedFacets: merged };
        });
        return properties.some((property, index) => property !== entity.properties[index])
            ? { ...entity, properties }
            : entity;
    });
    return changed ? { ...graph, entities } : graph;
}
