import type { ExistingMockData, JsonValue, MockDataRow } from '../types.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty, SchemaValueListParameter } from '../schema/graph.js';
import { valueListsOf } from '../schema/value-lists.js';
import type { ValueListTupleMember } from '../schema/value-lists.js';
import { authoredRows } from './authored.js';
import { propertyValueIsValid } from './constraints.js';
import { hasAuthoritativeRows, sameValue } from './rows.js';
import { inSpreadOrder } from '../ordering.js';
import { inFacetForm } from '../spec/facets.js';
import { standardFallbackTest } from '../spec/standard-mockserver.js';

type ValueListContextSource = 'authored' | 'generated' | 'unavailable';

interface ValueListContext {
    source: ValueListContextSource;
    rows: ReadonlyArray<MockDataRow>;
    targetEntity?: SchemaEntity;
}

/**
 * Resolve value-help rows while preserving authored-source precedence. An empty supplied file is no list: its set is
 * generated like one without a file. Supplied rows come in spread order, as few new rows cannot use all of them.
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
        return { source: 'authored', rows: inSpreadOrder(supplied), ...(targetEntity ? { targetEntity } : {}) };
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
    for (const { owner, collection, displayLinks } of valueListsOf(graph, entity.entitySetName)) {
        const context = resolveValueListContext(graph, collection, {}, existingData);
        if (context.source !== 'authored') {
            continue;
        }
        for (const mapping of owner.links?.valueListMappings ?? []) {
            if (mapping.localProperty === property.name) {
                context.rows.forEach((row) => add(row[mapping.valueListProperty]));
            }
        }
        for (const { localProperty, targetTextProperty } of displayLinks) {
            if (localProperty.name === property.name) {
                context.rows.forEach((row) => add(row[targetTextProperty.name]));
            }
        }
    }
    return Object.freeze(values);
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
 * Cut a value-help text in code points to the local text property's narrower length, in the form the property's facets
 * give; other values are unchanged. A numbered text (`PlantName_12`) keeps its number, which alone tells it from the
 * texts of other codes.
 *
 * @param localProperty local text property receiving the display value
 * @param value value-help text value
 * @returns the value as the local property can represent it
 */
export function fitDisplayText(localProperty: SchemaProperty, value: JsonValue | undefined): JsonValue | undefined {
    if (typeof value !== 'string' || localProperty.primitiveType !== 'string') {
        return value;
    }
    const { maxLength = Infinity } = localProperty;
    const characters = Array.from(value);
    const number = /_\d+$/u.exec(value)?.[0] ?? '';
    let cut = value;
    if (characters.length > maxLength) {
        const kept = number.length < maxLength ? number : '';
        cut = characters.slice(0, maxLength - kept.length).join('') + kept;
    }
    return inFacetForm(localProperty, cut) ?? cut;
}

/**
 * The members of a value list as the rows of its value help fill them. A supplied row may hold the value an earlier run
 * or the standard mock server wrote where it knew no text, which names nothing. A field the value help filters by keeps
 * it all the same, as the row is found through it.
 *
 * @param graph schema graph
 * @param collection entity set that serves as the value help
 * @param members the members of the value list
 * @param existingData authored data by resource
 * @returns the members
 */
export function readMembers(
    graph: SchemaGraph,
    collection: string,
    members: ReadonlyArray<ValueListTupleMember>,
    existingData: Readonly<Record<string, ExistingMockData>>
): ReadonlyArray<ValueListTupleMember> {
    if (authoredRows(existingData[collection]).length === 0) {
        return members;
    }
    const isNoText = standardFallbackTest(graph);
    return members.map((member) => (member.direction === 'Out' ? { ...member, isNoText } : member));
}

/**
 * Whether a value-help row holds no text for a tuple member that shows one. Such a row names nothing: the owner field
 * may hold any text and keeps its own.
 *
 * @param member tuple member
 * @param candidate value-help row
 * @returns true when the row leaves the member open
 */
export function leavesTextOpen(member: ValueListTupleMember, candidate: MockDataRow): boolean {
    const held = candidate[member.valueListProperty];
    const isEmpty = held === undefined || held === null || held === '';
    return member.text && (isEmpty || member.isNoText?.(held) === true);
}

/**
 * Whether an owner's value agrees with a value-help row: it is the value the owner takes from the row, or the row leaves
 * the text open.
 *
 * @param member tuple member
 * @param value the owner's value
 * @param candidate value-help row
 * @returns true when both agree
 */
export function memberAgrees(
    member: ValueListTupleMember,
    value: JsonValue | undefined,
    candidate: MockDataRow
): boolean {
    return leavesTextOpen(member, candidate) || sameValue(value, memberValue(member, candidate));
}

/**
 * The value an owner field takes when it adopts a value-help tuple, in the form the owner field's facets give. A field
 * that only receives a text holds its leading characters.
 *
 * @param member tuple member
 * @param candidate value-help row
 * @returns the owner-side value
 */
export function memberValue(member: ValueListTupleMember, candidate: MockDataRow): JsonValue | undefined {
    const { direction, localProperty, text, valueListProperty } = member;
    const received = direction === 'Out';
    // A supplied row may leave out a column, which is then empty.
    const value = candidate[valueListProperty] ?? null;
    // A text not decided yet is null, or the empty string in a mandatory column: it is no other value.
    const undecided = value === null && (received || text);
    if (undecided && localProperty.primitiveType === 'string' && !localProperty.nullable) {
        return '';
    }
    const fitted = received && text ? fitDisplayText(localProperty, value) : value;
    return typeof fitted === 'string' ? (inFacetForm(localProperty, fitted) ?? fitted) : fitted;
}
