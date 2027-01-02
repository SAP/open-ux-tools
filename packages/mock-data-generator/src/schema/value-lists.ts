import { textFieldOf } from './code-texts.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty, SchemaValueListParameter } from './graph.js';
import type { JsonValue } from '../types.js';

/** The text a value help gives the code of an owner field, and the owner's field that shows it. */
export interface ValueListDisplayLink {
    localProperty: SchemaProperty;
    targetTextProperty: SchemaProperty;
}

/**
 * A value list a field declares, resolved against the service schema. This is the only place that says which fields a
 * row of a value help determines: every step that plans, writes or checks them reads it from here.
 */
export interface ValueList {
    /** The entity whose field declares the value list. */
    entity: SchemaEntity;
    /** The declaring field. */
    owner: SchemaProperty;
    /** The entity set that serves as the value help. */
    collection: string;
    /** Whether the collection is the list a user picks from, rather than only the place the values come from. */
    isPicked: boolean;
    /** The entity of the value help; undefined when the service does not declare its entity set. */
    valueHelp: SchemaEntity | undefined;
    /** The declared parameters; without any, the value list determines no field. */
    parameters: ReadonlyArray<SchemaValueListParameter>;
    /** The owner fields that must agree with the chosen value-help row. */
    members: ReadonlyArray<ValueListTupleMember>;
    /** The owner's text field and the value-help text it shows (at most one). */
    displayLinks: ReadonlyArray<ValueListDisplayLink>;
}

/** The value lists of a service by the entity set of their owner, and by the entity set they read. */
interface ValueListIndex {
    all: ReadonlyArray<ValueList>;
    byOwner: ReadonlyMap<string, ReadonlyArray<ValueList>>;
    byCollection: ReadonlyMap<string, ReadonlyArray<ValueList>>;
}

const indexOf = new WeakMap<SchemaGraph, ValueListIndex>();

/**
 * Resolve the value lists of a service, once per schema.
 *
 * @param graph service schema
 * @returns the indexed value lists
 */
function valueListIndex(graph: SchemaGraph): ValueListIndex {
    const known = indexOf.get(graph);
    if (known) {
        return known;
    }
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const all = graph.entities.flatMap((entity) => {
        const properties = new Map(entity.properties.map((property) => [property.name, property]));
        return entity.properties.flatMap((owner): ValueList[] => {
            const collection = owner.links?.valueListCollection;
            if (!collection) {
                return [];
            }
            const parameters = owner.links?.valueListParameters ?? [];
            const valueHelp = entities.get(collection);
            const givesCode = !valueHelp || declaresOwnColumn(owner, parameters, valueHelp);
            const displayLinks = givesCode ? valueListDisplayLinks(entity, owner, parameters, valueHelp) : [];
            const members = givesCode ? valueListTupleMembers(parameters, displayLinks, properties, valueHelp) : [];
            const isPicked = owner.links?.valueListIsMapping !== true;
            return [{ entity, owner, collection, isPicked, valueHelp, parameters, members, displayLinks }];
        });
    });
    const byOwner = new Map<string, ValueList[]>();
    const byCollection = new Map<string, ValueList[]>();
    for (const list of all) {
        const { entitySetName } = list.entity;
        byOwner.set(entitySetName, [...(byOwner.get(entitySetName) ?? []), list]);
        byCollection.set(list.collection, [...(byCollection.get(list.collection) ?? []), list]);
    }
    const index = { all, byOwner, byCollection };
    indexOf.set(graph, index);
    return index;
}

/**
 * Whether a value help declares the column its reader takes the code from. Without that column no row stands for the
 * reader's code, so none can fill the fields beside it either.
 *
 * @param owner the field that declares the value list
 * @param parameters the owner's value-list parameters
 * @param valueHelp the value-help entity
 * @returns false when the parameters of the field name only columns the value help does not declare
 */
function declaresOwnColumn(
    owner: SchemaProperty,
    parameters: ReadonlyArray<SchemaValueListParameter>,
    valueHelp: SchemaEntity
): boolean {
    const own = parameters.filter(({ localProperty }) => localProperty === owner.name);
    return (
        own.length === 0 ||
        own.some(({ valueListProperty }) => valueHelp.properties.some(({ name }) => name === valueListProperty))
    );
}

/**
 * The value lists of a service.
 *
 * @param graph service schema
 * @returns the value lists, in schema order
 */
export function valueLists(graph: SchemaGraph): ReadonlyArray<ValueList> {
    return valueListIndex(graph).all;
}

/**
 * The value lists the fields of an entity set declare.
 *
 * @param graph service schema
 * @param entitySetName the entity set of the declaring fields
 * @returns the value lists, in schema order
 */
export function valueListsOf(graph: SchemaGraph, entitySetName: string): ReadonlyArray<ValueList> {
    return valueListIndex(graph).byOwner.get(entitySetName) ?? [];
}

/**
 * The value lists an entity set serves as the value help.
 *
 * @param graph service schema
 * @param collection the entity set that is read
 * @returns the value lists, in schema order
 */
export function valueListsReading(graph: SchemaGraph, collection: string): ReadonlyArray<ValueList> {
    return valueListIndex(graph).byCollection.get(collection) ?? [];
}

/**
 * The column of a value help that names the codes an owner field takes from it: the text of the code's own column. A key
 * column without one is only part of what identifies the row, so the text of another key does not name it. A column with
 * a value help of its own holds the codes of that one, which names them. Any other column (an external number, a user
 * ID) identifies the row as a whole, which the one text of its mapped keys names, unless a key fills another code of the
 * owner's row that shows a text of its own.
 *
 * @param entity the owner's entity
 * @param owner the field that declares the value list
 * @param parameters the owner's value-list parameters
 * @param valueHelp the value-help entity
 * @returns the text column, or undefined when the value help does not name the codes or names them ambiguously
 */
function namingColumn(
    entity: SchemaEntity,
    owner: SchemaProperty,
    parameters: ReadonlyArray<SchemaValueListParameter>,
    valueHelp: SchemaEntity
): SchemaProperty | undefined {
    const columns = valueHelp.properties.filter(({ name }) =>
        parameters.some(
            ({ direction, localProperty, valueListProperty }) =>
                direction !== 'DisplayOnly' && localProperty === owner.name && valueListProperty === name
        )
    );
    const own = columns.flatMap((column) => textFieldOf(valueHelp, column) ?? []);
    if (own.length > 0 || columns.some(({ isKey }) => isKey)) {
        return own.length === 1 ? own[0] : undefined;
    }
    const readsAnother = ({ links }: SchemaProperty): boolean =>
        links?.valueListCollection !== undefined && links.valueListCollection !== valueHelp.entitySetName;
    if (columns.some(readsAnother)) {
        return undefined;
    }
    const shown = textFieldOf(entity, owner);
    const namesAnotherCode = (localName: string | undefined): boolean => {
        const code = entity.properties.find(({ name }) => name === localName);
        const text = code && textFieldOf(entity, code);
        return text !== undefined && text !== shown;
    };
    const ofKeys = valueHelp.properties.flatMap((key) => {
        const mapped = parameters.filter(({ valueListProperty }) => valueListProperty === key.name);
        const names = mapped.length > 0 && !mapped.some(({ localProperty }) => namesAnotherCode(localProperty));
        return key.isKey && names ? (textFieldOf(valueHelp, key) ?? []) : [];
    });
    return ofKeys.length === 1 ? ofKeys[0] : undefined;
}

/**
 * The display link of a value list: the owner's text field and the column naming its codes. Several codes of a row may
 * show the same text; the row then takes codes whose value helps agree on it.
 *
 * @param entity the owner's entity
 * @param owner the field that declares the value list
 * @param parameters the owner's value-list parameters
 * @param valueHelp the value-help entity
 * @returns the display links for the owner's text property (at most one)
 */
function valueListDisplayLinks(
    entity: SchemaEntity,
    owner: SchemaProperty,
    parameters: ReadonlyArray<SchemaValueListParameter>,
    valueHelp: SchemaEntity | undefined
): ReadonlyArray<ValueListDisplayLink> {
    const localProperty = textFieldOf(entity, owner);
    const targetTextProperty = valueHelp && namingColumn(entity, owner, parameters, valueHelp);
    return localProperty && targetTextProperty ? [{ localProperty, targetTextProperty }] : [];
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
    /** Whether a value of the column is no text, although the row holds one (see `readMembers`). */
    isNoText?: (value: JsonValue | undefined) => boolean;
}

/**
 * The members that can hold together. A field takes its value from one column, so of several columns a list returns into
 * a field one counts: a code before a text, the column of the same name before another, and else the first. A column
 * that only filters by the field (In) counts beside a returned one that does not filter (Out), because the reader finds
 * the row again through it.
 *
 * @param members the members of a value list, in declared order
 * @returns the members that count, in the same order
 */
function agreeingMembers(members: ReadonlyArray<ValueListTupleMember>): ValueListTupleMember[] {
    const rank = ({ text, localProperty, valueListProperty }: ValueListTupleMember): number =>
        (text ? 2 : 0) + (valueListProperty === localProperty.name ? 0 : 1);
    const best = (candidates: ReadonlyArray<ValueListTupleMember>): ValueListTupleMember | undefined =>
        candidates.toSorted((left, right) => rank(left) - rank(right))[0];
    return members.filter((member) => {
        const ofField = members.filter(({ localProperty }) => localProperty === member.localProperty);
        const returned = best(ofField.filter(({ direction }) => direction !== 'In'));
        const filter =
            returned?.direction === 'InOut' ? undefined : best(ofField.filter(({ direction }) => direction === 'In'));
        return member === returned || member === filter;
    });
}

/**
 * The owner fields a value-list tuple determines. An Out parameter copying a text of the value help may be cut to the
 * local facet; InOut and In parameters stay exact. A field that a parameter fills is not the owner's display text too:
 * the text link of an owner may name the owner itself. An Out parameter copies nothing from a column of another type,
 * and a column the value help does not declare determines nothing, because no row holds a value there to agree with.
 *
 * @param parameters the owner's value-list parameters
 * @param displayLinks the display link of the owner's text property
 * @param ownerProperties owner entity properties by name
 * @param targetEntity value-help entity
 * @returns tuple members; parameters that name a property neither side declares are omitted
 */
function valueListTupleMembers(
    parameters: ReadonlyArray<SchemaValueListParameter>,
    displayLinks: ReadonlyArray<ValueListDisplayLink>,
    ownerProperties: ReadonlyMap<string, SchemaProperty>,
    targetEntity: SchemaEntity | undefined
): ReadonlyArray<ValueListTupleMember> {
    const textColumns = new Set(
        targetEntity?.properties.flatMap((code) => textFieldOf(targetEntity, code)?.name ?? [])
    );
    const columns = new Map((targetEntity?.properties ?? []).map((column) => [column.name, column]));
    const mapped: ValueListTupleMember[] = [];
    for (const { direction, localProperty, valueListProperty } of parameters) {
        const local = localProperty ? ownerProperties.get(localProperty) : undefined;
        if (direction === 'DisplayOnly' || !local || !valueListProperty) {
            continue;
        }
        const column = columns.get(valueListProperty);
        const copiesOtherType = direction === 'Out' && column?.primitiveType !== local.primitiveType;
        if (targetEntity && (!column || copiesOtherType)) {
            continue;
        }
        mapped.push({
            direction,
            localProperty: local,
            valueListProperty,
            text: textColumns.has(valueListProperty),
            display: false
        });
    }
    const members = agreeingMembers(mapped);
    const determined = new Set(members.map(({ localProperty }) => localProperty.name));
    for (const link of displayLinks) {
        if (determined.has(link.localProperty.name)) {
            continue;
        }
        members.push({
            direction: 'Out',
            localProperty: link.localProperty,
            valueListProperty: link.targetTextProperty.name,
            text: true,
            display: true
        });
    }
    return members;
}
