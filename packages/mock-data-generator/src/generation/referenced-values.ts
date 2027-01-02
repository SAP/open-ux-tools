import { identifiesReferencingRow } from '../schema/graph.js';
import type { SchemaEntity, SchemaGraph, SchemaRelationship } from '../schema/graph.js';
import type { ExistingMockData, MockDataRow } from '../types.js';
import { generatedRowFlags } from './authored.js';
import { propertyValueIsValid } from './constraints.js';
import { inFacetForm } from '../spec/facets.js';

/**
 * A field of a referencing entity whose value is a value of the row it references: the text of the referenced
 * thing (`text`), or a property of the referenced row's semantic key repeated beside the reference
 * (`semantic-key`).
 */
export interface ReferencedValueLink {
    relationship: SchemaRelationship;
    kind: 'text' | 'semantic-key';
    /** The field of the referencing (source) entity. */
    sourceField: string;
    /** The field of the referenced (target) entity. */
    targetField: string;
}

/**
 * The name of the local text field of a property: its text link when that names a property of the same
 * entity, not a navigation path.
 *
 * @param entity schema entity
 * @param propertyName property name
 * @returns the text field name, or undefined
 */
function localText(entity: SchemaEntity, propertyName: string): string | undefined {
    const text = entity.properties.find(({ name }) => name === propertyName)?.links?.text;
    return text && text !== propertyName && entity.properties.some(({ name }) => name === text) ? text : undefined;
}

const linkCache = new WeakMap<SchemaGraph, ReadonlyArray<ReferencedValueLink>>();

/**
 * Whether a text field is the text of another key of its own entity: it then names the row itself, not a reference
 * (CAP gives a foreign key the text annotation of the key it references, which in a self-reference is the row's own).
 *
 * @param entity schema entity
 * @param text the text field name
 * @param propertyName the referencing property
 * @returns true when another key of the entity has this text
 */
function namesOwnRow(entity: SchemaEntity, text: string, propertyName: string): boolean {
    return entity.properties.some(({ isKey, name, links }) => isKey && name !== propertyName && links?.text === text);
}

/**
 * The text links of one relationship: it maps a property that has a text field (`Common.Text`, `sap:text`)
 * to a property of the target that has one too, so both texts name the same referenced thing. A text field
 * that names the referencing row itself is no link.
 *
 * @param relationship the relationship
 * @param source the referencing entity
 * @param target the referenced entity
 * @returns the links
 */
function textLinks(
    relationship: SchemaRelationship,
    source: SchemaEntity,
    target: SchemaEntity
): ReferencedValueLink[] {
    return relationship.mappings.flatMap(({ sourceProperty, targetProperty }) => {
        const sourceField = localText(source, sourceProperty);
        const targetField = localText(target, targetProperty);
        return sourceField && targetField && !namesOwnRow(source, sourceField, sourceProperty)
            ? [{ relationship, kind: 'text' as const, sourceField, targetField }]
            : [];
    });
}

/**
 * The semantic-key links of one relationship: the referenced entity declares a semantic key, and the
 * referencing entity repeats a property of it under the same name and type without the relationship mapping
 * it (a business identifier beside a technical reference).
 *
 * @param relationship the relationship
 * @param source the referencing entity
 * @param target the referenced entity
 * @param mappedEnds the properties of the referencing entity some relationship maps
 * @returns the links
 */
function semanticKeyLinks(
    relationship: SchemaRelationship,
    source: SchemaEntity,
    target: SchemaEntity,
    mappedEnds: ReadonlySet<string>
): ReferencedValueLink[] {
    return (target.semanticKey ?? []).flatMap((name) => {
        const repeated = source.properties.find((property) => property.name === name);
        const declared = target.properties.find((property) => property.name === name);
        return repeated &&
            declared &&
            !repeated.isKey &&
            !identifiesReferencingRow(source, target, name) &&
            !mappedEnds.has(name) &&
            repeated.primitiveType === declared.primitiveType
            ? [{ relationship, kind: 'semantic-key' as const, sourceField: name, targetField: name }]
            : [];
    });
}

/**
 * The fields whose value is a value of the row a relationship references: texts naming the referenced thing and
 * repeated semantic-key properties. The most direct reference wins when several reach one field.
 *
 * @param graph service schema
 * @returns one link per referencing field
 */
export function referencedValueLinks(graph: SchemaGraph): ReadonlyArray<ReferencedValueLink> {
    const cached = linkCache.get(graph);
    if (cached) {
        return cached;
    }
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const mappedEnds = new Map<string, Set<string>>();
    for (const relationship of graph.relationships) {
        const ends = mappedEnds.get(relationship.fromEntitySet) ?? new Set<string>();
        relationship.mappings.forEach(({ sourceProperty }) => ends.add(sourceProperty));
        mappedEnds.set(relationship.fromEntitySet, ends);
    }
    const byField = new Map<string, ReferencedValueLink>();
    for (const relationship of graph.relationships) {
        const source = entities.get(relationship.fromEntitySet);
        const target = entities.get(relationship.toEntitySet);
        if (!source || !target) {
            continue;
        }
        const candidates = [
            ...textLinks(relationship, source, target),
            ...semanticKeyLinks(relationship, source, target, mappedEnds.get(relationship.fromEntitySet) ?? new Set())
        ];
        for (const link of candidates) {
            const key = `${relationship.fromEntitySet}.${link.sourceField}`;
            const kept = byField.get(key);
            if (kept === undefined || relationship.mappings.length < kept.relationship.mappings.length) {
                byField.set(key, link);
            }
        }
    }
    const links = Object.freeze([...byField.values()]);
    linkCache.set(graph, links);
    return links;
}

/**
 * Whether a row holds a value in any of the given reference properties.
 *
 * @param row the row
 * @param properties the reference properties
 * @returns true when at least one holds a value
 */
function holdsReference(row: MockDataRow, properties: ReadonlyArray<string>): boolean {
    return properties.some((property) => row[property] !== null && row[property] !== undefined);
}

/**
 * The JSON of a row's values for the given properties, as a lookup key; an absent value counts as null.
 *
 * @param row the row
 * @param properties the properties
 * @returns the key
 */
function tupleKey(row: MockDataRow, properties: ReadonlyArray<string>): string {
    return JSON.stringify(properties.map((property) => row[property] ?? null));
}

/** What repeating the semantic keys of referenced rows reads. */
export interface SemanticKeyRepetition {
    graph: SchemaGraph;
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    existingData: Readonly<Record<string, ExistingMockData>>;
    /** Properties that another step fixed, by entity set: never written. */
    fixedProperties?: ReadonlyMap<string, ReadonlySet<string>>;
    /** Properties on either side of a value list, by entity set: the value list decides them. */
    listedProperties?: ReadonlyMap<string, ReadonlySet<string>>;
}

/**
 * Give every field that repeats a semantic key beside a reference the value of the referenced row, repeated until
 * nothing changes so chains end at the owner. Supplied rows, fixed properties, fields a value list decides and
 * references that select no single row keep their values. The texts beside a reference are those of its code
 * (`codeNames`).
 *
 * @param input the rows and what is fixed
 * @returns the rows by entity set
 */
export function repeatSemanticKeys(input: SemanticKeyRepetition): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const { graph, existingData, fixedProperties, listedProperties } = input;
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const output: Record<string, ReadonlyArray<MockDataRow>> = { ...input.resources };
    const repeat = ({ relationship, sourceField, targetField }: ReferencedValueLink): boolean => {
        const { fromEntitySet, toEntitySet, mappings } = relationship;
        const entity = entities.get(fromEntitySet);
        const property = entity?.properties.find(({ name }) => name === sourceField);
        const rows = output[fromEntitySet] ?? [];
        if (
            !entity ||
            !property ||
            [fixedProperties, listedProperties].some((names) => names?.get(fromEntitySet)?.has(sourceField))
        ) {
            return false;
        }
        const sourceKeys = mappings.map(({ sourceProperty }) => sourceProperty);
        const targetKeys = mappings.map(({ targetProperty }) => targetProperty);
        // The rows a reference can select; keys that several rows share select none.
        const referenced = new Map<string, MockDataRow | undefined>();
        for (const row of output[toEntitySet] ?? []) {
            const key = tupleKey(row, targetKeys);
            referenced.set(key, referenced.has(key) ? undefined : row);
        }
        const generated = generatedRowFlags(entity, rows, existingData);
        const repeated = rows.map((row, index) => {
            // A reference without values references no row, even one whose referenced columns are empty too.
            const selected =
                generated[index] && holdsReference(row, sourceKeys)
                    ? referenced.get(tupleKey(row, sourceKeys))
                    : undefined;
            const value = selected?.[targetField];
            const formed = typeof value === 'string' ? inFacetForm(property, value) : value;
            return formed === undefined ||
                formed === null ||
                formed === row[sourceField] ||
                !propertyValueIsValid(property, formed)
                ? row
                : Object.freeze({ ...row, [sourceField]: formed });
        });
        const changed = repeated.some((row, index) => row !== rows[index]);
        if (changed) {
            output[fromEntitySet] = Object.freeze(repeated);
        }
        return changed;
    };
    const links = referencedValueLinks(graph).filter(({ kind }) => kind === 'semantic-key');
    for (let pass = 0; pass <= links.length; pass++) {
        if (!links.map(repeat).some(Boolean)) {
            break;
        }
    }
    return Object.freeze(output);
}
