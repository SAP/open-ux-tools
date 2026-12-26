import type { ExistingMockData, JsonValue, MockDataRow } from '../types.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty, SchemaValueListParameter } from '../schema/graph.js';
import { propertyValueIsValid } from './constraints.js';
import { hasAuthoritativeRows, sameValue } from './rows.js';
import { inFacetForm } from '../spec/facets.js';

type ValueListContextSource = 'authored' | 'generated' | 'unavailable';

interface ValueListContext {
    source: ValueListContextSource;
    rows: ReadonlyArray<MockDataRow>;
    targetEntity?: SchemaEntity;
}

interface ValueListDisplayLink {
    localProperty: SchemaProperty;
    valueListProperty: SchemaProperty;
    targetTextProperty: SchemaProperty;
}

/** The value-list owners of each service schema, found once per schema. */
const ownersOf = new WeakMap<SchemaGraph, ReadonlyMap<string, ReadonlyArray<SchemaProperty>>>();

/**
 * The fields that read each entity set through a value list, in schema order.
 *
 * @param graph schema graph
 * @returns the fields by the name of the entity set they read
 */
export function valueListOwners(graph: SchemaGraph): ReadonlyMap<string, ReadonlyArray<SchemaProperty>> {
    const known = ownersOf.get(graph);
    if (known) {
        return known;
    }
    const owners = new Map<string, SchemaProperty[]>();
    for (const property of graph.entities.flatMap(({ properties }) => properties)) {
        const collection = property.links?.valueListCollection;
        if (collection) {
            owners.set(collection, [...(owners.get(collection) ?? []), property]);
        }
    }
    ownersOf.set(graph, owners);
    return owners;
}

/**
 * Resolve value-help rows while preserving authored-source precedence. An empty supplied file is no list: its set is
 * generated like one without a file.
 *
 * @param graph schema graph
 * @param collection entity set that serves as the value help
 * @param resources generated rows by resource
 * @param existingData authored data by resource
 * @returns the rows with their source, and the target entity when the collection is part of the graph
 */
export function resolveValueListContext(
    graph: SchemaGraph,
    collection: string,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>
): ValueListContext {
    const targetEntity = graph.entities.find(({ entitySetName }) => entitySetName === collection);
    const initial = existingData[collection]?.initialRows;
    const supplied = hasAuthoritativeRows(initial) ? initial.rows : undefined;
    if (supplied !== undefined && supplied.length > 0) {
        return { source: 'authored', rows: supplied, ...(targetEntity ? { targetEntity } : {}) };
    }
    if (initial?.present && supplied === undefined) {
        return { source: 'unavailable', rows: [], ...(targetEntity ? { targetEntity } : {}) };
    }
    const generatedRows = resources[collection];
    if (generatedRows !== undefined) {
        return { source: 'generated', rows: generatedRows, ...(targetEntity ? { targetEntity } : {}) };
    }
    return { source: 'unavailable', rows: [], ...(targetEntity ? { targetEntity } : {}) };
}

/**
 * The values in the supplied rows of the field's value helps, the domain the field chooses from. Supplied rows of the
 * field's own entity set are not evidence for new rows, since they may be placeholders.
 *
 * @param graph schema graph
 * @param entity owner entity
 * @param property owner field
 * @param existingData authored data by resource
 * @returns the valid values the supplied value-help rows hold for the field
 */
export function authoredDomainValues(
    graph: SchemaGraph,
    entity: SchemaEntity,
    property: SchemaProperty,
    existingData: Readonly<Record<string, ExistingMockData>>
): ReadonlyArray<MockDataRow[string]> {
    const values: MockDataRow[string][] = [];
    const add = (value: MockDataRow[string] | undefined): void => {
        if (value !== undefined && propertyValueIsValid(property, value)) {
            values.push(value);
        }
    };
    for (const owner of entity.properties) {
        const collection = owner.links?.valueListCollection;
        if (!collection) {
            continue;
        }
        const context = resolveValueListContext(graph, collection, {}, existingData);
        if (context.source !== 'authored') {
            continue;
        }
        for (const mapping of owner.links?.valueListMappings ?? []) {
            if (mapping.localProperty === property.name) {
                context.rows.forEach((row) => add(row[mapping.valueListProperty]));
            }
        }
        if (owner.links?.text === property.name) {
            const ownerProperties = new Map(entity.properties.map((candidate) => [candidate.name, candidate]));
            for (const link of valueListDisplayLinks(
                owner,
                effectiveValueListParameters(owner),
                ownerProperties,
                context.targetEntity
            )) {
                context.rows.forEach((row) => add(row[link.targetTextProperty.name]));
            }
        }
    }
    return Object.freeze(values);
}

/**
 * Value-list parameters of an owner property, the single source of its value-list tuple (both metadata parsers
 * derive `valueListMappings` from them).
 *
 * @param owner property carrying the value-list annotation
 * @returns the parameters that govern the owner's value-list tuple
 */
export function effectiveValueListParameters(owner: SchemaProperty): ReadonlyArray<SchemaValueListParameter> {
    return owner.links?.valueListParameters ?? [];
}

/**
 * Whether a value-help row holds every constant its value list declares.
 *
 * @param parameters the value list's parameters
 * @param row the value-help row
 * @returns true when the row satisfies every constant parameter
 */
export function holdsConstants(parameters: ReadonlyArray<SchemaValueListParameter>, row: MockDataRow): boolean {
    return parameters.every(
        ({ constant, valueListProperty }) =>
            constant === undefined || !valueListProperty || sameValue(row[valueListProperty], constant)
    );
}

/**
 * Cut a value-help text in code points to the local text property's narrower length; other values are unchanged. A
 * numbered text (`PlantName_12`) keeps its number, which alone tells it from the texts of other codes.
 *
 * @param localProperty local text property receiving the display value
 * @param value value-help text value
 * @returns the value as the local property can represent it
 */
export function fitDisplayText(localProperty: SchemaProperty, value: JsonValue | undefined): JsonValue | undefined {
    if (
        typeof value !== 'string' ||
        localProperty.primitiveType !== 'string' ||
        localProperty.maxLength === undefined
    ) {
        return value;
    }
    const { maxLength } = localProperty;
    const characters = Array.from(value);
    if (characters.length <= maxLength) {
        return value;
    }
    const number = /_\d+$/u.exec(value)?.[0] ?? '';
    return number.length < maxLength
        ? characters.slice(0, maxLength - number.length).join('') + number
        : characters.slice(0, maxLength).join('');
}

/**
 * Find the display link given by a mapped value-help key's explicit text link. With several such keys and no
 * single owner mapping the source is ambiguous, and no link is returned.
 *
 * @param owner property carrying the value-list annotation
 * @param parameters the owner's value-list parameters
 * @param ownerProperties owner entity properties by name
 * @param targetEntity value-help entity
 * @returns the display links for the owner's text property (at most one)
 */
export function valueListDisplayLinks(
    owner: SchemaProperty,
    parameters: ReadonlyArray<SchemaValueListParameter>,
    ownerProperties: ReadonlyMap<string, SchemaProperty>,
    targetEntity: SchemaEntity | undefined
): ReadonlyArray<ValueListDisplayLink> {
    const localTextName = owner.links?.text;
    if (!localTextName || !targetEntity) {
        return [];
    }
    const localProperty = ownerProperties.get(localTextName);
    if (!localProperty) {
        return [];
    }
    const candidates = targetEntity.properties.flatMap((targetProperty) => {
        const targetTextName = targetProperty.links?.text;
        if (!targetProperty.isKey || !targetTextName) {
            return [];
        }
        const targetTextProperty = targetEntity.properties.find(({ name }) => name === targetTextName);
        if (!targetTextProperty) {
            return [];
        }
        const mapped = parameters.some(({ valueListProperty }) => valueListProperty === targetProperty.name);
        return mapped ? [{ localProperty, valueListProperty: targetProperty, targetTextProperty }] : [];
    });
    const ownerMapped = candidates.filter(({ valueListProperty }) =>
        parameters.some(
            (parameter) =>
                parameter.direction !== 'DisplayOnly' &&
                parameter.localProperty === owner.name &&
                parameter.valueListProperty === valueListProperty.name
        )
    );
    if (ownerMapped.length > 0) {
        return ownerMapped.length === 1 ? ownerMapped : [];
    }
    return candidates.length === 1 ? candidates : [];
}

/**
 * One owner field that must agree with the selected value-help tuple: a non-DisplayOnly parameter
 * with a local property, or the owner's display text.
 */
export interface ValueListTupleMember {
    direction: 'In' | 'InOut' | 'Out';
    localProperty: SchemaProperty;
    valueListProperty: string;
    /** The value-help column is the text of a key. */
    text: boolean;
    /** The member is the owner's display text rather than a declared parameter. */
    display: boolean;
    /** The value help declares the column, so a row without it leaves it empty. */
    declared: boolean;
}

/**
 * The owner fields a value-list tuple determines. An Out parameter copying a key's text may be cut to the local facet;
 * InOut and In parameters stay exact. A field that a parameter fills from a column of the value help is not the owner's
 * display text too: the text link of an owner may name the owner itself. An Out parameter copies nothing from a column
 * of another type.
 *
 * @param owner property carrying the value-list annotation
 * @param parameters the owner's effective value-list parameters
 * @param ownerProperties owner entity properties by name
 * @param targetEntity value-help entity
 * @returns tuple members; parameters whose local property is not declared are omitted
 */
export function valueListTupleMembers(
    owner: SchemaProperty,
    parameters: ReadonlyArray<SchemaValueListParameter>,
    ownerProperties: ReadonlyMap<string, SchemaProperty>,
    targetEntity: SchemaEntity | undefined
): ReadonlyArray<ValueListTupleMember> {
    const textColumns = new Set(
        (targetEntity?.properties ?? []).flatMap(({ isKey, links }) => (isKey && links?.text ? [links.text] : []))
    );
    const columns = new Map((targetEntity?.properties ?? []).map((column) => [column.name, column]));
    const members: ValueListTupleMember[] = [];
    for (const { direction, localProperty, valueListProperty } of parameters) {
        const local = localProperty ? ownerProperties.get(localProperty) : undefined;
        if (direction === 'DisplayOnly' || !local || !valueListProperty) {
            continue;
        }
        const type = columns.get(valueListProperty)?.primitiveType ?? local.primitiveType;
        if (direction === 'Out' && type !== local.primitiveType) {
            continue;
        }
        members.push({
            direction,
            localProperty: local,
            valueListProperty,
            text: textColumns.has(valueListProperty),
            display: false,
            declared: columns.has(valueListProperty)
        });
    }
    const determined = new Set(
        members.flatMap(({ localProperty, valueListProperty }) =>
            columns.has(valueListProperty) ? [localProperty.name] : []
        )
    );
    for (const link of valueListDisplayLinks(owner, parameters, ownerProperties, targetEntity)) {
        if (determined.has(link.localProperty.name)) {
            continue;
        }
        members.push({
            direction: 'Out',
            localProperty: link.localProperty,
            valueListProperty: link.targetTextProperty.name,
            text: true,
            display: true,
            declared: true
        });
    }
    return members;
}

/**
 * The value an owner field takes when it adopts a value-help tuple, in the form the owner field's facets give. A field
 * that only receives a text holds its leading characters.
 *
 * @param member tuple member
 * @param candidate value-help row
 * @returns the owner-side value, or undefined when the row holds no such column and the value help declares none
 */
export function memberValue(member: ValueListTupleMember, candidate: MockDataRow): JsonValue | undefined {
    const { direction, localProperty, text, valueListProperty, declared } = member;
    const received = direction === 'Out';
    const held = candidate[valueListProperty];
    // A supplied row may leave out a declared column, which is then empty.
    const value = held === undefined && declared ? null : held;
    // A text not decided yet is null, or the empty string in a mandatory column: it is no other value.
    const undecided = value === null && (received || text);
    if (undecided && localProperty.primitiveType === 'string' && !localProperty.nullable) {
        return '';
    }
    const fitted = received && text ? fitDisplayText(localProperty, value) : value;
    return typeof fitted === 'string' ? (inFacetForm(localProperty, fitted) ?? fitted) : fitted;
}
