import { isNameForm } from '../schema/code-texts.js';
import type { PrimitiveType, SchemaEntity, SchemaGraph } from '../schema/graph.js';
import { relationshipEndNames } from '../schema/relationships.js';
import { DRAFT_KEY_PROPERTY_NAMES } from '../spec/draft.js';
import { isKeyOrEnumerated } from './rows.js';

/** Key types whose allocated values identify a row by themselves: a running integer or a UUID. */
const IDENTIFYING_KEY_TYPES: ReadonlySet<PrimitiveType> = new Set(['int', 'guid']);

/** Key types that hold a point in time. */
const TEMPORAL_KEY_TYPES: ReadonlySet<PrimitiveType> = new Set(['date', 'datetime', 'datetimeoffset', 'time']);

/** Key types that hold a measure, a flag or a point in time rather than an identifier. */
const DESCRIPTIVE_KEY_TYPES: ReadonlySet<PrimitiveType> = new Set(['decimal', 'bool', ...TEMPORAL_KEY_TYPES]);

/**
 * The key properties that describe a row rather than identify it, such as the name and price columns of a view keyed
 * by every column. With an integer or UUID key column present, decimal, boolean, date, time and name-form key columns
 * are descriptive; draft keys never are.
 *
 * @param graph the schema graph, whose relationships fix the columns they map
 * @param entity the entity
 * @returns the names of the descriptive key properties, empty when the key has no identifying column
 */
export function descriptiveKeyNames(graph: SchemaGraph, entity: SchemaEntity): ReadonlySet<string> {
    const keys = entity.properties.filter((property) => property.isKey);
    if (keys.length < 2) {
        return new Set();
    }
    const relationshipEnds = relationshipEndNames(graph, entity);
    // Draft keys follow the draft protocol, so they keep their own values.
    const free = keys.filter(
        (property) =>
            property.enumValues === undefined &&
            !relationshipEnds.has(property.name) &&
            !DRAFT_KEY_PROPERTY_NAMES.has(property.name.toLowerCase())
    );
    if (!free.some((property) => IDENTIFYING_KEY_TYPES.has(property.primitiveType))) {
        return new Set();
    }
    return new Set(
        free
            .filter(
                (property) =>
                    DESCRIPTIVE_KEY_TYPES.has(property.primitiveType) ||
                    (property.primitiveType === 'string' && isNameForm(property))
            )
            .map(({ name }) => name)
    );
}

/**
 * The fields of an entity that coherence rules and temporal repair keep: enumerated fields and keys, except the dates
 * and times among its descriptive keys ({@link descriptiveKeyNames}), which nothing refers to.
 *
 * @param graph the schema graph
 * @param entity the entity
 * @returns the names of the fields
 */
export function coherenceFixedNames(graph: SchemaGraph, entity: SchemaEntity): Set<string> {
    const descriptive = descriptiveKeyNames(graph, entity);
    return new Set(
        entity.properties
            .filter(isKeyOrEnumerated)
            .filter(({ name, primitiveType }) => !(descriptive.has(name) && TEMPORAL_KEY_TYPES.has(primitiveType)))
            .map(({ name }) => name)
    );
}
