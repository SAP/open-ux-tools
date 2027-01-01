import type { SchemaControlValue } from './graph.js';
import { isRecord } from '../guards.js';
import { EDM_PRIMITIVE_TYPES, FIELD_CONTROL_OFFER, OPERATION_CONTROL_OFFER } from '../spec/odata.js';
import { asArray, type XmlRecord } from './xml.js';

/** An entity type of a hierarchy, with its canonical name. */
interface NamedEntityType {
    qualifiedType: string;
    entityType: XmlRecord;
}

/** What resolving the paths of control expressions reads from a document. */
interface ControlSource {
    /** The schemas, in document order. */
    schemas: ReadonlyArray<XmlRecord>;
    /** A qualified name with its namespace instead of an alias. */
    canonicalName: (name: string) => string;
    /** An entity type and its base types; empty when the document does not declare them. */
    hierarchy: (qualifiedType: string) => ReadonlyArray<NamedEntityType>;
}

/** What the control expressions that read one field want of it. */
interface ControlRead {
    property: string;
    /** The member, for a field of a complex property. */
    member?: string;
    /** The values that offer what the expressions control. More than one means they contradict each other. */
    offers: Set<boolean | number>;
    /** Whether an expression that controls an operation reads the field. */
    operation: boolean;
}

/** The fields control expressions read, by the canonical name of the entity type that declares them. */
export type ControlReads = ReadonlyMap<string, ReadonlyMap<string, ControlRead>>;

/** Where the paths of a group of annotations start: an entity type, and the parameter an action binds it to. */
interface PathStart {
    type: string;
    binding?: string;
}

/** The attributes that name a property or type; all of them are read as text. */
type NameAttribute = 'Name' | 'Type' | 'EntityType' | 'Target' | 'action-for';

/**
 * A name an element gives in an attribute.
 *
 * @param node - The element.
 * @param attribute - The attribute.
 * @returns The name; empty when absent.
 */
function nameOf(node: XmlRecord | undefined, attribute: NameAttribute): string {
    const value = node?.[attribute];
    return typeof value === 'string' ? value : '';
}

/**
 * A type name without `Collection(...)`.
 *
 * @param type - The declared type.
 * @returns The element type.
 */
function elementType(type: string): string {
    return type.startsWith('Collection(') && type.endsWith(')') ? type.slice('Collection('.length, -1) : type;
}

/**
 * The entity type and binding parameter of every action and function overload.
 *
 * @param source - The document.
 * @returns The starts of the overloads by canonical action name.
 */
function operationStarts(source: ControlSource): Map<string, PathStart[]> {
    const starts = new Map<string, PathStart[]>();
    for (const schema of source.schemas) {
        for (const operation of [...asArray(schema.Action), ...asArray(schema.Function)]) {
            const [binding] = asArray(operation.Parameter);
            const name = `${String(schema.Namespace)}.${nameOf(operation, 'Name')}`;
            const type = source.canonicalName(elementType(nameOf(binding, 'Type')));
            starts.set(name, [...(starts.get(name) ?? []), { type, binding: nameOf(binding, 'Name') }]);
        }
    }
    return starts;
}

/**
 * Every element that may hold control expressions, with where their paths start: the declarations themselves, and the
 * groups that annotate them from outside.
 *
 * @param source - The document.
 * @returns The elements and starts, in document order.
 */
function annotatedElements(source: ControlSource): Array<{ node: XmlRecord; starts: ReadonlyArray<PathStart> }> {
    const { schemas, canonicalName } = source;
    const operations = operationStarts(source);
    const setTypes = new Map<string, string>();
    const elements: Array<{ node: XmlRecord; starts: ReadonlyArray<PathStart> }> = [];
    for (const schema of schemas) {
        const qualified = (node: XmlRecord): string => `${String(schema.Namespace)}.${nameOf(node, 'Name')}`;
        for (const node of asArray(schema.EntityType)) {
            elements.push({ node, starts: [{ type: qualified(node) }] });
        }
        for (const node of [...asArray(schema.Action), ...asArray(schema.Function)]) {
            const [binding] = asArray(node.Parameter);
            const type = canonicalName(elementType(nameOf(binding, 'Type')));
            elements.push({ node, starts: [{ type, binding: nameOf(binding, 'Name') }] });
        }
        for (const container of asArray(schema.EntityContainer)) {
            for (const node of [...asArray(container.EntitySet), ...asArray(container.Singleton)]) {
                const type = canonicalName(nameOf(node, 'EntityType') || nameOf(node, 'Type'));
                setTypes.set(`${qualified(container)}/${nameOf(node, 'Name')}`, type);
                elements.push({ node, starts: [{ type }] });
            }
            for (const node of asArray(container.FunctionImport)) {
                elements.push({ node, starts: [{ type: canonicalName(nameOf(node, 'action-for')) }] });
            }
        }
    }
    for (const group of schemas.flatMap((schema) => asArray(schema.Annotations))) {
        const target = nameOf(group, 'Target');
        // `Namespace.action(Binding,Parameter)` names one overload, `Namespace.action` all of them.
        const [operation, signature] = target.split('(', 2);
        const [binding] = target.slice(operation.length + 1, target.lastIndexOf(')')).split(',');
        const bound = signature === undefined ? undefined : canonicalName(elementType(binding));
        const [owner, member] = operation.split('/');
        const starts = operations
            .get(canonicalName(owner))
            ?.filter(({ type }) => bound === undefined || type === bound);
        const type = setTypes.get(`${canonicalName(owner)}/${member}`) ?? canonicalName(owner);
        elements.push({ node: group, starts: starts ?? [{ type }] });
    }
    return elements;
}

/**
 * The control expressions below an element: annotations, record properties and V2 attributes.
 *
 * @param element - The element.
 * @returns The path and the offering value of each, and whether it controls an operation
 */
function* controlExpressions(
    element: unknown
): Generator<{ path: string; offer: boolean | number; operation: boolean }, void, undefined> {
    if (Array.isArray(element)) {
        for (const item of element) {
            yield* controlExpressions(item);
        }
        return;
    }
    if (!isRecord(element)) {
        return;
    }
    const term = typeof element.Term === 'string' ? element.Term.split('.').at(-1) : element.Property;
    if (typeof term === 'string' && typeof element.Path === 'string') {
        const operationOffer = OPERATION_CONTROL_OFFER.get(term);
        const offer = operationOffer ?? FIELD_CONTROL_OFFER.get(term);
        if (offer !== undefined) {
            yield { path: element.Path, offer, operation: operationOffer !== undefined };
        }
    }
    for (const [name, value] of Object.entries(element)) {
        const offer = typeof value === 'string' ? OPERATION_CONTROL_OFFER.get(name) : undefined;
        if (typeof value === 'string' && offer !== undefined) {
            yield { path: value, offer, operation: true };
        } else if (typeof value === 'object') {
            yield* controlExpressions(value);
        }
    }
}

/**
 * The fields that the control expressions of a document read. Each path is followed from what its annotation targets:
 * over navigations to a scalar field of an entity, or to a member of one of its complex properties. A path that leads
 * elsewhere, or to a field that cannot hold the offering value, is left out.
 *
 * @param source - The document.
 * @returns The fields by declaring entity type
 */
export function readControls(source: ControlSource): ControlReads {
    const { schemas, canonicalName, hierarchy } = source;
    const complexTypes = new Map(
        schemas.flatMap((schema) =>
            asArray(schema.ComplexType).map((type) => [`${String(schema.Namespace)}.${nameOf(type, 'Name')}`, type])
        )
    );
    const named = (nodes: unknown, name: string): XmlRecord | undefined =>
        asArray(nodes).find((node) => node.Name === name);
    const reads = new Map<string, Map<string, ControlRead>>();
    const read = (start: PathStart, path: string, offer: boolean | number, operation: boolean): void => {
        const segments = path.split('/');
        if (start.binding && segments[0] === start.binding) {
            segments.shift();
        }
        let types = hierarchy(start.type);
        for (const [index, segment] of segments.entries()) {
            const declaring = types.find(({ entityType }) => named(entityType.Property, segment));
            if (!declaring) {
                const navigation = types
                    .map(({ entityType }) => named(entityType.NavigationProperty, segment))
                    .find((node) => node !== undefined);
                types = hierarchy(canonicalName(elementType(nameOf(navigation, 'Type'))));
                continue;
            }
            const declared = nameOf(named(declaring.entityType.Property, segment), 'Type');
            const member = segments[index + 1];
            const field = member ? named(complexTypes.get(canonicalName(declared))?.Property, member) : undefined;
            const primitive = EDM_PRIMITIVE_TYPES[member ? nameOf(field, 'Type') : declared];
            if (
                index + (member ? 2 : 1) === segments.length &&
                primitive === (typeof offer === 'number' ? 'int' : 'bool')
            ) {
                const fields = reads.get(declaring.qualifiedType) ?? new Map<string, ControlRead>();
                const key = segments.slice(index).join('/');
                const known = fields.get(key) ?? { property: segment, member, offers: new Set(), operation: false };
                known.offers.add(offer);
                known.operation ||= operation;
                reads.set(declaring.qualifiedType, fields.set(key, known));
            }
            return;
        }
    };
    for (const { node, starts } of annotatedElements(source)) {
        for (const { path, offer, operation } of controlExpressions(node)) {
            starts.forEach((start) => read(start, path, offer, operation));
        }
    }
    return reads;
}

/**
 * The control fields of an entity with the values that offer everything they control. A field that expressions want to
 * have contradicting values is no control field, and neither is a scalar one that only decides about the display of
 * fields: it often is data of the record itself, such as a completion flag that hides an input.
 *
 * @param reads - The fields control expressions read.
 * @param hierarchy - The entity type and its base types.
 * @param keyNames - The key property names.
 * @returns The values by property; undefined when the entity has none
 */
export function controlValues(
    reads: ControlReads,
    hierarchy: ReadonlyArray<NamedEntityType>,
    keyNames: ReadonlySet<string>
): Readonly<Record<string, SchemaControlValue>> | undefined {
    const values = new Map<string, SchemaControlValue>();
    for (const { property, member, offers, operation } of hierarchy.flatMap(({ qualifiedType }) => [
        ...(reads.get(qualifiedType)?.values() ?? [])
    ])) {
        const [offer] = offers;
        if (offers.size > 1 || (member === undefined && (!operation || keyNames.has(property)))) {
            continue;
        }
        const known = values.get(property);
        const members = typeof known === 'object' ? known : {};
        values.set(property, member === undefined ? offer : { ...members, [member]: offer });
    }
    return values.size > 0 ? Object.freeze(Object.fromEntries(values)) : undefined;
}
