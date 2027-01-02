import { DRAFT_KEY_PROPERTY_NAMES } from '../spec/draft.js';
import { compareCodePoints } from '../ordering.js';
import type { SchemaEntity, SchemaGraph, SchemaRelationship } from './graph.js';
import { referencedFirst } from './reference-order.js';

/**
 * A signature of a relationship from its entity sets and its sorted property mappings, for detecting duplicates.
 *
 * @param relationship the relationship
 * @returns the signature
 */
function relationshipSignature(relationship: SchemaRelationship): string {
    return `${relationship.fromEntitySet}->${relationship.toEntitySet}:${relationship.mappings
        .map(({ sourceProperty, targetProperty }) => `${sourceProperty}->${targetProperty}`)
        .sort(compareCodePoints)
        .join('|')}`;
}

/** The oriented relationships of each service schema, found once per schema. */
const orientedRelationships = new WeakMap<SchemaGraph, ReadonlyArray<SchemaRelationship>>();

/**
 * Orient navigation edges as child-to-parent dependencies for generation and validation.
 *
 * @param graph service schema
 * @returns the oriented relationships, one per distinct source, target and mapping
 */
export function generationRelationships(graph: SchemaGraph): ReadonlyArray<SchemaRelationship> {
    const known = orientedRelationships.get(graph);
    if (known) {
        return known;
    }
    const relationships = orientRelationships(graph);
    orientedRelationships.set(graph, relationships);
    return relationships;
}

/**
 * Find the oriented relationships of a service schema (see {@link generationRelationships}).
 *
 * @param graph service schema
 * @returns the oriented relationships
 */
function orientRelationships(graph: SchemaGraph): ReadonlyArray<SchemaRelationship> {
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const oriented = graph.relationships.map((relationship) => {
        if (relationship.provenance !== 'inferred') {
            return relationship;
        }
        const sourceKeys =
            entities
                .get(relationship.fromEntitySet)
                ?.properties.filter(({ isKey, name }) => isKey && !DRAFT_KEY_PROPERTY_NAMES.has(name.toLowerCase()))
                .map(({ name }) => name) ?? [];
        const mappedSourceProperties = new Set(relationship.mappings.map(({ sourceProperty }) => sourceProperty));
        const usesCompleteSourceKey =
            sourceKeys.length > 0 &&
            sourceKeys.length === mappedSourceProperties.size &&
            sourceKeys.every((name) => mappedSourceProperties.has(name));
        if (!usesCompleteSourceKey) {
            return relationship;
        }
        return {
            ...relationship,
            fromEntitySet: relationship.toEntitySet,
            toEntitySet: relationship.fromEntitySet,
            // The mappings cover the new target's whole key, so each new source row references one target row.
            targetCardinality: 'one' as const,
            mappings: relationship.mappings.map(({ sourceProperty, targetProperty }) => ({
                sourceProperty: targetProperty,
                targetProperty: sourceProperty
            }))
        };
    });
    const selected = new Map<string, SchemaRelationship>();
    // A reference of a set to itself that maps every property onto the same property (a `_Parent` constrained on
    // the row's own key) resolves to the row itself; assigning it would overwrite the row's key with another row's.
    const identities = oriented.filter(
        ({ fromEntitySet, toEntitySet, mappings }) =>
            fromEntitySet === toEntitySet &&
            mappings.length > 0 &&
            mappings.every(({ sourceProperty, targetProperty }) => sourceProperty === targetProperty)
    );
    // An inferred reference to many rows that maps a key part of its source but not the target's whole key is the
    // parent's view of its children (`to_Items`): a parent does not take its identity from one of its children, whose
    // own reference to the parent assigns the shared key instead. A parent's non-key column that picks its children
    // stays, and declared references keep their constraints.
    const coversTargetKey = ({ toEntitySet, mappings }: SchemaRelationship): boolean => {
        const targetKeys =
            entities
                .get(toEntitySet)
                ?.properties.filter(({ isKey, name }) => isKey && !DRAFT_KEY_PROPERTY_NAMES.has(name.toLowerCase())) ??
            [];
        return (
            targetKeys.length > 0 &&
            targetKeys.every(({ name }) => mappings.some(({ targetProperty }) => targetProperty === name))
        );
    };
    const mapsSourceKey = ({ fromEntitySet, mappings }: SchemaRelationship): boolean =>
        entities
            .get(fromEntitySet)
            ?.properties.some(
                ({ isKey, name }) => isKey && mappings.some(({ sourceProperty }) => sourceProperty === name)
            ) ?? false;
    const childViews = oriented.filter(
        (relationship) =>
            relationship.provenance === 'inferred' &&
            relationship.targetCardinality === 'many' &&
            mapsSourceKey(relationship) &&
            !coversTargetKey(relationship)
    );
    for (const relationship of oriented.filter(
        (candidate) => !identities.includes(candidate) && !childViews.includes(candidate)
    )) {
        const signature = relationshipSignature(relationship);
        const current = selected.get(signature);
        if (!current || (current.provenance === 'inferred' && relationship.provenance !== 'inferred')) {
            selected.set(signature, relationship);
        }
    }
    return Object.freeze([...selected.values()]);
}

/** The relationship ends of each service schema, found once per schema. */
const relationshipEnds = new WeakMap<SchemaGraph, ReadonlyMap<string, ReadonlySet<string>>>();

/**
 * The names of an entity's properties on either end of a relationship that generation assigns. The relationship decides
 * their values, so no other step may write them.
 *
 * @param graph the schema graph
 * @param entity the entity
 * @returns the names of the source and target properties
 */
export function relationshipEndNames(graph: SchemaGraph, entity: SchemaEntity): ReadonlySet<string> {
    let ends = relationshipEnds.get(graph);
    if (!ends) {
        const names = new Map(graph.entities.map(({ entitySetName }) => [entitySetName, new Set<string>()]));
        for (const { fromEntitySet, toEntitySet, mappings } of generationRelationships(graph)) {
            for (const { sourceProperty, targetProperty } of mappings) {
                names.get(fromEntitySet)?.add(sourceProperty);
                names.get(toEntitySet)?.add(targetProperty);
            }
        }
        ends = names;
        relationshipEnds.set(graph, ends);
    }
    return ends.get(entity.entitySetName) ?? new Set();
}

/**
 * The entity sets with every value help and every referenced set before the sets that take values from it. Sets that
 * take values from each other keep their order in the schema.
 *
 * @param graph service schema
 * @returns the entity sets, suppliers first
 */
export function suppliersFirst(graph: SchemaGraph): ReadonlyArray<SchemaEntity> {
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const relationships = generationRelationships(graph);
    return referencedFirst(graph.entities, ({ entitySetName, properties }) =>
        [
            ...properties.map(({ links }) => links?.valueListCollection ?? ''),
            ...relationships.filter((link) => link.fromEntitySet === entitySetName).map((link) => link.toEntitySet)
        ].flatMap((name) => entities.get(name) ?? [])
    );
}
