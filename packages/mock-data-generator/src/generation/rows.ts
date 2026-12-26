import type { SchemaEntity, SchemaGraph, SchemaProperty, SchemaRelationship } from '../schema/graph.js';
import type {
    ExistingInitialRows,
    ExistingMockData,
    JsonValue,
    MockDataGeneratorDiagnostic,
    MockDataRow
} from '../types.js';

/** Row helpers shared by the generation stages. */

/**
 * Whether every published reference resolves, including references in supplied rows.
 *
 * @param diagnostics generation diagnostics
 * @returns false when a supplied reference does not resolve
 */
export function relationshipsResolve(diagnostics: ReadonlyArray<MockDataGeneratorDiagnostic>): boolean {
    return !diagnostics.some(({ code }) => code === 'SUPPLIED_REFERENCE_UNRESOLVED');
}

/**
 * Whether two field values are the same JSON value; objects compare by JSON text, so key order matters.
 *
 * @param left first value
 * @param right second value
 * @returns true when both are the same value
 */
export function sameValue(left: JsonValue | undefined, right: JsonValue | undefined): boolean {
    if (Object.is(left, right)) {
        return true;
    }
    // A string has the JSON text of no other value, so only the remaining types need the comparison.
    return typeof left !== 'string' && typeof right !== 'string' && JSON.stringify(left) === JSON.stringify(right);
}

/**
 * A row's key identity: the JSON text of its key values in key order (a missing value renders as `null`).
 *
 * @param keys the key properties, in declaration order
 * @param row the row
 * @returns the key signature
 */
export function keySignature(
    keys: ReadonlyArray<Pick<SchemaProperty, 'name'>>,
    row: Readonly<Record<string, JsonValue | undefined>>
): string {
    return JSON.stringify(keys.map(({ name }) => row[name]));
}

/**
 * Whether a row refers to nothing through a relationship: every field of the reference is empty, or, in a reference to
 * the row's own set, one of them is. A root keeps the key part it shares with the rows below it, such as the hierarchy
 * they belong to.
 *
 * @param relationship the relationship
 * @param row a row of its source
 * @returns true when the row refers to no row
 */
export function refersToNothing(
    relationship: SchemaRelationship,
    row: Readonly<Record<string, JsonValue | undefined>>
): boolean {
    const empty = relationship.mappings.map(({ sourceProperty }) => (row[sourceProperty] ?? null) === null);
    return relationship.fromEntitySet === relationship.toEntitySet ? empty.includes(true) : empty.every(Boolean);
}

/** Initial rows the caller supplied in full: a JSON file, or a contributor that can enumerate its rows. */
export type AuthoritativeInitialRows = Extract<ExistingInitialRows, { rows: ReadonlyArray<MockDataRow> }>;

/**
 * Whether the caller's initial rows for an entity set are authoritative (present and enumerable): references
 * resolve against them and generation never rewrites them.
 *
 * @param initialRows the caller's initial rows for one entity set
 * @returns true when the rows are present and enumerable
 */
export function hasAuthoritativeRows(
    initialRows: ExistingInitialRows | undefined
): initialRows is AuthoritativeInitialRows {
    return initialRows?.present === true && (initialRows.source === 'json' || initialRows.enumerable);
}

/**
 * Whether the application's mock data contributor fills an entity set with rows that cannot be read; the
 * model tier then leaves the set to the deterministic tier.
 *
 * @param existing the caller's existing data for one entity set
 * @returns true when a contributor declares initial data whose rows cannot be read
 */
export function contributorFillsUnreadably(existing: ExistingMockData | undefined): boolean {
    return (
        existing?.contributor.present === true &&
        existing.contributor.hasInitialData &&
        !(existing.initialRows.present && 'rows' in existing.initialRows)
    );
}

/**
 * Whether a property is a key or declares an enumeration (even an empty one); see {@link isProtectedProperty}.
 *
 * @param property the property
 * @returns true for a key or an enumeration-typed property
 */
function isKeyOrDeclaredEnumeration(property: SchemaProperty): boolean {
    return property.isKey || property.enumValues !== undefined;
}

/**
 * Whether a property is a key or has a non-empty enumeration: the fields coherence rules and temporal repair
 * keep. Unlike {@link isProtectedProperty}, an empty enumeration does not count, as it imposes no domain.
 *
 * @param property the property
 * @returns true for a key or a property with enumeration members
 */
export function isKeyOrEnumerated(property: SchemaProperty): boolean {
    return property.isKey || Boolean(property.enumValues?.length);
}

/**
 * Whether a property is either end of a relationship mapping of its entity.
 *
 * @param graph the schema graph
 * @param entity the entity owning the property
 * @param propertyName the property name
 * @returns true when a relationship maps the property
 */
function isRelationshipEnd(graph: SchemaGraph, entity: SchemaEntity, propertyName: string): boolean {
    return graph.relationships.some((relationship) =>
        relationship.mappings.some(
            ({ sourceProperty, targetProperty }) =>
                (relationship.fromEntitySet === entity.entitySetName && sourceProperty === propertyName) ||
                (relationship.toEntitySet === entity.entitySetName && targetProperty === propertyName)
        )
    );
}

/**
 * Whether a field is protected from rewriting by format providers and value-list projection: a key, a
 * declared enumeration, or either end of a relationship mapping.
 *
 * @param graph the schema graph
 * @param entity the entity owning the field
 * @param property the field
 * @returns true when the field must keep its value
 */
export function isProtectedProperty(graph: SchemaGraph, entity: SchemaEntity, property: SchemaProperty): boolean {
    return isKeyOrDeclaredEnumeration(property) || isRelationshipEnd(graph, entity, property.name);
}

/**
 * The names of an entity's protected fields ({@link isProtectedProperty}), in one pass over the relationships.
 *
 * @param graph the schema graph
 * @param entity the entity
 * @returns the protected property names, including every relationship mapping end of the entity
 */
export function protectedPropertyNames(graph: SchemaGraph, entity: SchemaEntity): Set<string> {
    const names = relationshipEndNames(graph, entity);
    entity.properties.filter(isKeyOrDeclaredEnumeration).forEach(({ name }) => names.add(name));
    return names;
}

/**
 * The names of an entity's fields that adopting a value-help row must not change: its protected fields
 * ({@link protectedPropertyNames}) but those closed only by the supplied rows of their value help. These hold no
 * assignment of their own: each value was drawn alone, and only a whole value-help row makes them belong together.
 *
 * @param graph the schema graph
 * @param entity the entity
 * @returns the property names a value-list tuple keeps
 */
export function tupleFixedPropertyNames(graph: SchemaGraph, entity: SchemaEntity): Set<string> {
    const names = relationshipEndNames(graph, entity);
    entity.properties
        .filter((property) => property.isKey || (property.enumValues !== undefined && !property.enumFromValueHelp))
        .forEach(({ name }) => names.add(name));
    return names;
}

/**
 * The names of an entity's properties that either end of a relationship mapping names.
 *
 * @param graph the schema graph
 * @param entity the entity
 * @returns the relationship mapping ends of the entity
 */
export function relationshipEndNames(graph: SchemaGraph, entity: SchemaEntity): Set<string> {
    const names = new Set<string>();
    for (const relationship of graph.relationships) {
        if (relationship.fromEntitySet === entity.entitySetName) {
            relationship.mappings.forEach(({ sourceProperty }) => names.add(sourceProperty));
        }
        if (relationship.toEntitySet === entity.entitySetName) {
            relationship.mappings.forEach(({ targetProperty }) => names.add(targetProperty));
        }
    }
    return names;
}

/**
 * Freeze a list of rows and each row. Two levels deep on purpose: field values are never mutated after
 * generation, and a deeper freeze would cost a full walk.
 *
 * @param rows the rows
 * @returns the same rows, frozen, in a frozen array
 */
export function freezeRows<Row extends object>(rows: ReadonlyArray<Row>): ReadonlyArray<Readonly<Row>> {
    return Object.freeze(rows.map((row) => Object.freeze(row)));
}

/**
 * Append a diagnostic unless one with the same code and target was already reported.
 *
 * @param diagnostics the diagnostics so far, in report order
 * @param diagnostic the diagnostic to report
 */
export function pushUniqueDiagnostic(
    diagnostics: MockDataGeneratorDiagnostic[],
    diagnostic: MockDataGeneratorDiagnostic
): void {
    if (!diagnostics.some(({ code, target }) => code === diagnostic.code && target === diagnostic.target)) {
        diagnostics.push(diagnostic);
    }
}
