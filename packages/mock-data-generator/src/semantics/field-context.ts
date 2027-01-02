import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import type { FieldContextV3, SemanticClassifierInput } from '../types.js';
import { compareCodePoints } from '../ordering.js';
import { VOCABULARY_TERM_SUFFIX } from '../spec/odata.js';
import { canonicalJson, sha256 } from '../hash.js';
import { ACRONYM_BOUNDARY } from '../naming.js';

const FIELD_CONTEXT_SERIALIZER_VERSION = 'field-context-v3-priority-text-v4' as const;
export const FIELD_CONTEXT_SERIALIZER_FINGERPRINT = sha256(FIELD_CONTEXT_SERIALIZER_VERSION);

/**
 * A property's annotations as classifier input, in a stable order independent of declaration order.
 *
 * @param property the property
 * @returns the annotation terms with their values, sorted
 */
function normalizedAnnotations(property: SchemaProperty): SemanticClassifierInput['annotations'] {
    return Object.freeze(
        property.annotations
            .map((annotation) =>
                Object.freeze({
                    term: annotation.term,
                    ...(annotation.value === undefined ? {} : { value: annotation.value })
                })
            )
            .sort((left, right) =>
                compareCodePoints(
                    `${left.term}:${canonicalJson(left.value)}`,
                    `${right.term}:${canonicalJson(right.value)}`
                )
            )
    );
}

/**
 * The paths a property links to for text, unit, currency and value help, from its links and its annotations.
 *
 * @param property the property
 * @returns the distinct paths, sorted
 */
function linkedMetadataPaths(property: SchemaProperty): string[] {
    return [
        ...new Set(
            [
                property.links?.text,
                property.links?.unit,
                property.links?.currency,
                property.links?.valueListCollection,
                ...property.annotations.flatMap((annotation) => {
                    const term = annotation.term.toLowerCase();
                    return typeof annotation.value === 'string' &&
                        (term.endsWith(VOCABULARY_TERM_SUFFIX.text) ||
                            term.endsWith(VOCABULARY_TERM_SUFFIX.unit) ||
                            term.endsWith(VOCABULARY_TERM_SUFFIX.currency))
                        ? [annotation.value]
                        : [];
                })
            ].filter((path): path is string => path !== undefined)
        )
    ].sort(compareCodePoints);
}

/**
 * Build the classifier context from the same canonical graph used for generation.
 *
 * @param graph the schema graph
 * @param entity the field's entity
 * @param property the field
 * @returns the classifier input of the field
 */
export function createFieldContextV3(
    graph: SchemaGraph,
    entity: SchemaEntity,
    property: SchemaProperty
): FieldContextV3 {
    const relationshipParticipation = graph.relationships
        .flatMap((relationship) => [
            ...relationship.mappings.flatMap((mapping) =>
                relationship.fromEntitySet === entity.entitySetName && mapping.sourceProperty === property.name
                    ? [
                          {
                              relationship: relationship.name,
                              direction: 'source' as const,
                              property: mapping.targetProperty
                          }
                      ]
                    : []
            ),
            ...relationship.mappings.flatMap((mapping) =>
                relationship.toEntitySet === entity.entitySetName && mapping.targetProperty === property.name
                    ? [
                          {
                              relationship: relationship.name,
                              direction: 'target' as const,
                              property: mapping.sourceProperty
                          }
                      ]
                    : []
            )
        ])
        .sort((left, right) =>
            compareCodePoints(
                `${left.relationship}:${left.direction}:${left.property}`,
                `${right.relationship}:${right.direction}:${right.property}`
            )
        );
    return Object.freeze({
        inputFormat: 'v3',
        entityName: entity.name,
        propertyName: property.name,
        primitiveType: property.primitiveType,
        nullable: property.nullable,
        isKey: property.isKey,
        facets: Object.freeze({
            ...(property.maxLength === undefined ? {} : { maxLength: property.maxLength }),
            ...(property.precision === undefined ? {} : { precision: property.precision }),
            ...(property.scale === undefined ? {} : { scale: property.scale }),
            ...(property.numericMinimum === undefined ? {} : { numericMinimum: property.numericMinimum }),
            ...(property.numericMaximum === undefined ? {} : { numericMaximum: property.numericMaximum })
        }),
        ...(property.label ? { label: property.label } : {}),
        ...(property.description ? { description: property.description } : {}),
        annotations: normalizedAnnotations(property),
        ...(property.dataElement ? { dataElement: property.dataElement } : {}),
        linkedMetadataPaths: Object.freeze(linkedMetadataPaths(property)),
        relationshipParticipation: Object.freeze(relationshipParticipation),
        neighbors: Object.freeze(
            entity.properties
                .map((candidate) => candidate.name)
                .filter((name) => name !== property.name)
                .sort(compareCodePoints)
                .slice(0, 8)
        )
    });
}

/**
 * Split a technical identifier into the words a sentence encoder was trained on:
 * `ShipmentStatus_code` becomes `Shipment Status code`, `ORDER_ID` becomes `ORDER ID`.
 *
 * @param identifier the technical identifier
 * @returns the identifier split into words
 */
function identifierWords(identifier: string): string {
    return identifier
        .replace(/[_\-./]+/gu, ' ')
        .replace(/([a-z0-9])([A-Z])/gu, '$1 $2')
        .replace(ACRONYM_BOUNDARY, ' ')
        .replace(/\s+/gu, ' ')
        .trim();
}

/**
 * Serialize classifier input identically for training data and runtime inference, as a short natural-language rendering
 * of the field. Neighbours, facets, links and annotations are not rendered, to keep within the encoder's 64-WordPiece
 * budget. A context with an empty entity name is rendered as the field alone.
 *
 * @param context the field context
 * @returns the text the classifier encodes
 * @throws {TypeError} when the context is not in format v3
 */
export function serializeFieldContextV3(context: FieldContextV3): string {
    if (context.inputFormat !== 'v3') {
        throw new TypeError('FieldContextV3 inputFormat must be v3');
    }
    const compact = (value: string, length: number): string =>
        value
            .replace(/[|;\s]+/gu, ' ')
            .trim()
            .slice(0, length);
    const structure = [
        context.primitiveType,
        ...(context.isKey ? ['key'] : []),
        ...(context.nullable ? [] : ['required'])
    ].join(', ');
    // The head noun (last word) carries a name's meaning; mean pooling cannot weigh one token, so it is
    // repeated as a short clause.
    const propertyWords = identifierWords(context.propertyName);
    const headNoun = propertyWords.split(' ').at(-1)?.toLowerCase();
    const entity = compact(identifierWords(context.entityName), 64);
    return [
        `${compact(propertyWords, 64)} (${structure})${entity ? ` in ${entity}` : ''}`,
        ...(context.label ? [`label ${compact(context.label, 48)}`] : []),
        ...(context.dataElement ? [`data element ${compact(identifierWords(context.dataElement), 32)}`] : []),
        ...(context.description ? [compact(context.description, 80)] : []),
        ...(headNoun ? [`a ${headNoun} field`] : [])
    ].join('; ');
}
