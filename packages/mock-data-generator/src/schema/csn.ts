import type {
    PrimitiveType,
    SchemaAnnotation,
    SchemaEntity,
    SchemaGraph,
    SchemaOmittedProperty,
    SchemaProperty,
    SchemaRelationship,
    SchemaValueListParameter
} from './graph.js';
import { inheritedNameSkipReason, valueListParameterDirection, withMappedDisplayColumns } from './graph.js';
import { compareCodePoints } from '../ordering.js';
import { errorMessage, isRecord } from '../guards.js';
import { MOCKGEN_ERROR_CODE, MockGenError } from '../errors.js';

type CsnRecord = Record<string, unknown>;

/**
 * The name a CSN type reference points at.
 *
 * @param value a type name or a `{ ref: [...] }` reference
 * @returns the type name, or the last segment of the reference; empty when there is none
 */
function typeName(value: unknown): string {
    if (typeof value === 'string') {
        return value;
    }
    if (isRecord(value) && Array.isArray(value.ref)) {
        const reference: unknown[] = value.ref;
        const last = reference.at(-1);
        return typeof last === 'string' ? last : '';
    }
    return '';
}

/**
 * Map a CDS type to the generator's primitive type.
 *
 * @param value the CSN type of an element
 * @returns the primitive type; an unrecognised type is a string
 */
function primitiveType(value: unknown): PrimitiveType {
    switch (typeName(value)) {
        case 'cds.Integer':
        case 'cds.Integer16':
        case 'cds.Integer32':
        case 'cds.Integer64':
        case 'cds.Int16':
        case 'cds.Int32':
        case 'cds.Int64':
        case 'cds.UInt8':
        case 'cds.hana.TINYINT':
        case 'cds.hana.SMALLINT':
            return 'int';
        case 'cds.Decimal':
        case 'cds.DecimalFloat':
        case 'cds.Double':
        case 'cds.hana.SMALLDECIMAL':
        case 'cds.hana.REAL':
            return 'decimal';
        case 'cds.Boolean':
            return 'bool';
        case 'cds.UUID':
            return 'guid';
        case 'cds.Date':
            return 'date';
        case 'cds.DateTime':
            return 'datetime';
        case 'cds.Timestamp':
            return 'datetimeoffset';
        case 'cds.Time':
            return 'time';
        case 'cds.Binary':
        case 'cds.LargeBinary':
            return 'binary';
        default:
            return 'string';
    }
}

/**
 * The value range a CDS integer type declares.
 *
 * @param value the CSN type of an element
 * @returns the numeric bounds, or undefined for a type that is not a bounded integer
 */
function integerBounds(value: unknown): Readonly<{ numericMinimum: number; numericMaximum: number }> | undefined {
    switch (typeName(value)) {
        case 'cds.UInt8':
        case 'cds.hana.TINYINT':
            return { numericMinimum: 0, numericMaximum: 255 };
        case 'cds.Integer16':
        case 'cds.Int16':
        case 'cds.hana.SMALLINT':
            return { numericMinimum: -32_768, numericMaximum: 32_767 };
        case 'cds.Integer':
        case 'cds.Integer32':
        case 'cds.Int32':
            return { numericMinimum: -2_147_483_648, numericMaximum: 2_147_483_647 };
        case 'cds.Integer64':
        case 'cds.Int64':
            return { numericMinimum: Number.MIN_SAFE_INTEGER, numericMaximum: Number.MAX_SAFE_INTEGER };
        default:
            return undefined;
    }
}

/**
 * A length-like facet when it is a non-negative safe integer.
 *
 * @param value the declared facet
 * @returns the integer, or undefined
 */
function optionalInteger(value: unknown): number | undefined {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

/**
 * Whether an element is an association or composition.
 *
 * @param element the CSN element
 * @returns true for an element with a target or a `cds.Association` or `cds.Composition` type
 */
function isAssociation(element: CsnRecord): boolean {
    const name = typeName(element.type);
    return typeof element.target === 'string' || name === 'cds.Association' || name === 'cds.Composition';
}

/**
 * How an element that is not scalar is declared, following its custom type aliases: structured (own or a type's
 * `elements`) or an array (`items`). Each alias is followed once, so a cyclic or long chain ends.
 *
 * @param element the element
 * @param definitions the record definitions, by qualified name
 * @returns the declared type to report, or undefined for a scalar element
 */
function nonScalarDeclaredType(
    element: CsnRecord,
    definitions: Readonly<Record<string, CsnRecord>>
): string | undefined {
    const visited = new Set<string>();
    let current: CsnRecord | undefined = element;
    while (current) {
        if (isRecord(current.items)) {
            const itemType = typeName(current.items.type);
            return `Array of ${itemType || 'structured element'}`;
        }
        if (isRecord(current.elements)) {
            return typeName(element.type) || 'Structured element';
        }
        const name = typeName(current.type);
        if (!name || name.startsWith('cds.') || visited.has(name)) {
            return undefined;
        }
        visited.add(name);
        current = definitions[name];
    }
    return undefined;
}

/**
 * Why no rows can be generated for an entity because of its key, if they cannot: a key that is structured or an
 * array has no generatable value.
 *
 * @param definition the entity definition
 * @param definitions the record definitions, by qualified name
 * @returns the reason, or undefined when every key is scalar
 */
function ungeneratableCsnKeyReason(
    definition: CsnRecord,
    definitions: Readonly<Record<string, CsnRecord>>
): string | undefined {
    const elements = isRecord(definition.elements) ? definition.elements : {};
    for (const [name, element] of Object.entries(elements)) {
        if (isRecord(element) && element.key === true && !isAssociation(element)) {
            const declaredType = nonScalarDeclaredType(element, definitions);
            if (declaredType !== undefined) {
                return `key ${name} has type ${declaredType}, which has no generatable value`;
            }
        }
    }
    return undefined;
}

/**
 * The entity set name CAP serves for a qualified definition: the service namespace is dropped and the rest joined with underscores.
 *
 * @param qualifiedName the qualified definition name
 * @returns the entity set name
 */
function localEntityName(qualifiedName: string): string {
    const parts = qualifiedName.split('.');
    return parts.length > 1 ? parts.slice(1).join('_') : qualifiedName;
}

/** Selects the CAP service a CSN document is read for when it defines more than one. */
interface CsnServiceSelection {
    /** Service name, either fully qualified or without its namespace. */
    alias?: string;
    /** Request URL path; matched against the service's `@path` or CAP's default path. */
    urlPath?: string;
}

/**
 * @param path URL or service path
 * @returns its non-empty segments
 */
function pathSegments(path: string): ReadonlyArray<string> {
    return path.split('/').filter((segment) => segment.length > 0);
}

/**
 * @param serviceName qualified service name
 * @returns the name without its namespace
 */
function shortServiceName(serviceName: string): string {
    return serviceName.split('.').at(-1) ?? serviceName;
}

/**
 * CAP serves a service at its `@path`, or by default at its name without the `Service` suffix in kebab case.
 *
 * @param serviceName qualified service name
 * @param definition service definition
 * @returns path segments the service is served under
 */
function servicePath(serviceName: string, definition: CsnRecord): ReadonlyArray<string> {
    const declared = definition['@path'];
    if (typeof declared === 'string') {
        return pathSegments(declared);
    }
    const name = shortServiceName(serviceName).replace(/Service$/u, '') || shortServiceName(serviceName);
    return [name.replaceAll(/([a-z0-9])([A-Z])/gu, '$1-$2').toLowerCase()];
}

/**
 * @param urlPath request URL path
 * @param path segments a service is served under
 * @returns true when the URL path ends with the service path
 */
function servedAt(urlPath: string, path: ReadonlyArray<string>): boolean {
    const url = pathSegments(urlPath);
    return (
        path.length > 0 &&
        path.length <= url.length &&
        path.every((segment, index) => url[url.length - path.length + index] === segment)
    );
}

/**
 * Pick the service to read: by alias, then by URL path, then the only service.
 *
 * @param definitions CSN definitions
 * @param selection alias and URL path from the request
 * @returns the qualified service name, or undefined when the document defines no service
 */
function selectService(
    definitions: Readonly<Record<string, CsnRecord>>,
    selection: CsnServiceSelection
): string | undefined {
    const services = Object.keys(definitions)
        .filter((name) => definitions[name].kind === 'service')
        .sort((left, right) => compareCodePoints(left, right));
    if (services.length === 0) {
        return undefined;
    }
    const available = services.join(', ');
    if (selection.alias !== undefined) {
        const named = services.filter((name) => name === selection.alias || shortServiceName(name) === selection.alias);
        if (named.length !== 1) {
            throw new MockGenError(
                MOCKGEN_ERROR_CODE.METADATA_INVALID,
                `CAP CSN ${named.length === 0 ? 'has no service' : 'has several services'} named ${
                    selection.alias
                }; available services: ${available}`
            );
        }
        return named[0];
    }
    const { urlPath } = selection;
    const served =
        urlPath === undefined ? [] : services.filter((name) => servedAt(urlPath, servicePath(name, definitions[name])));
    if (served.length === 1) {
        return served[0];
    }
    if (services.length === 1) {
        return services[0];
    }
    throw new MockGenError(
        MOCKGEN_ERROR_CODE.METADATA_INVALID,
        `CAP CSN defines several services (${available}); set service.alias to the service to generate data for`
    );
}

/**
 * @param qualifiedNames qualified names of the entities to emit
 * @param service selected service, if any
 * @returns the entity set name of each qualified name
 */
function entitySetNames(
    qualifiedNames: ReadonlyArray<string>,
    service: string | undefined
): ReadonlyMap<string, string> {
    const names = new Map<string, string>();
    const owners = new Map<string, string>();
    for (const qualifiedName of qualifiedNames) {
        // Inside a service CAP names the entity set after the service-local name, joining nested parts with '_'.
        const name =
            service === undefined
                ? localEntityName(qualifiedName)
                : qualifiedName.slice(service.length + 1).replaceAll('.', '_');
        const owner = owners.get(name);
        if (owner !== undefined) {
            throw new MockGenError(
                MOCKGEN_ERROR_CODE.METADATA_INVALID,
                `CAP CSN definitions ${owner} and ${qualifiedName} both resolve to the entity set name ${name}; ` +
                    'expose them through a service or rename one of them'
            );
        }
        owners.set(name, qualifiedName);
        names.set(qualifiedName, name);
    }
    return names;
}

/**
 * An element with its custom type aliases followed down to a built-in type: facets of nearer declarations win,
 * the type is the innermost one, and an enum is the nearest declared. The chain is followed iteratively and each
 * alias once, so a long or cyclic chain neither exhausts the stack nor loops.
 *
 * @param element the element
 * @param definitions the record definitions, by qualified name
 * @returns the resolved element
 */
function resolveElement(element: CsnRecord, definitions: Readonly<Record<string, CsnRecord>>): CsnRecord {
    const chain: CsnRecord[] = [element];
    const visited = new Set<string>();
    for (let current = element; ;) {
        const name = typeName(current.type);
        if (!name || name.startsWith('cds.') || visited.has(name)) {
            break;
        }
        const definition = definitions[name];
        if (definition?.type === undefined) {
            break;
        }
        visited.add(name);
        chain.push(definition);
        current = definition;
    }
    let resolved = chain[chain.length - 1];
    for (let index = chain.length - 2; index >= 0; index--) {
        const declared = chain[index];
        resolved = { ...resolved, ...declared, type: resolved.type, enum: declared.enum ?? resolved.enum };
    }
    return resolved;
}

/**
 * The `@` annotations of an element, with their scalar values.
 *
 * @param element the CSN element
 * @returns each annotation term without its `@`, with its value when it is a string, number or boolean
 */
function annotations(element: CsnRecord): ReadonlyArray<SchemaAnnotation> {
    return Object.entries(element)
        .filter(([name]) => name.startsWith('@'))
        .map(([name, value]) => ({
            term: name.slice(1),
            ...(typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? { value } : {})
        }));
}

/**
 * The declared `@Common.SemanticKey`, kept only when every entry names a scalar element.
 *
 * @param definition the entity definition
 * @param scalarNames the names of its scalar elements
 * @returns the property names, or undefined when none is declared
 */
function csnSemanticKey(definition: CsnRecord, scalarNames: ReadonlySet<string>): string[] | undefined {
    const declared = definition['@Common.SemanticKey'] ?? definition['@Common.v1.SemanticKey'];
    const names = (Array.isArray(declared) ? declared : []).map((item: unknown) =>
        isRecord(item) && typeof item['='] === 'string' ? item['='] : item
    );
    const keyNames = names.filter((name): name is string => typeof name === 'string' && scalarNames.has(name));
    return keyNames.length > 0 && keyNames.length === names.length ? keyNames : undefined;
}

/**
 * The first of the given annotations that holds a string.
 *
 * @param element the CSN element
 * @param names annotation names without the `@`, in order of preference
 * @returns the string value, or undefined
 */
function stringAnnotation(element: CsnRecord, ...names: ReadonlyArray<string>): string | undefined {
    for (const name of names) {
        const value = element[`@${name}`];
        if (typeof value === 'string') {
            return value;
        }
    }
    return undefined;
}

/**
 * The values of an element's enum.
 *
 * @param element the CSN element
 * @returns each member's `val`, or its name when it has none; undefined for an element without an enum
 */
function enumValues(element: CsnRecord): ReadonlyArray<string | number | boolean> | undefined {
    if (!isRecord(element.enum)) {
        return undefined;
    }
    return Object.entries(element.enum).map(([name, definition]) => {
        if (isRecord(definition)) {
            const value = definition.val;
            if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
                return value;
            }
        }
        return name;
    });
}

/**
 * The path an annotation value names.
 *
 * @param value a string, a `{ "=": path }` expression or a `{ ref: [...] }` reference
 * @returns the path, or the last segment of the reference; undefined for anything else
 */
function pathValue(value: unknown): string | undefined {
    if (typeof value === 'string') {
        return value;
    }
    if (isRecord(value) && typeof value['='] === 'string') {
        return value['='];
    }
    if (isRecord(value) && Array.isArray(value.ref)) {
        const reference: unknown[] = value.ref;
        const last = reference.at(-1);
        return typeof last === 'string' ? last : undefined;
    }
    return undefined;
}

/**
 * The value help links declared by a `Common.ValueList` annotation.
 *
 * @param element the CSN element
 * @returns the collection, parameters and local-to-value-list mappings; undefined without a usable annotation
 */
function valueListParameters(element: CsnRecord): SchemaProperty['links'] | undefined {
    const annotation = element['@Common.ValueList'] ?? element['@Common.v1.ValueList'];
    if (!isRecord(annotation) || typeof annotation.CollectionPath !== 'string') {
        return undefined;
    }
    const records = Array.isArray(annotation.Parameters) ? annotation.Parameters.filter(isRecord) : [];
    const declared: SchemaValueListParameter[] = records.flatMap((record) => {
        const type = typeof record.$Type === 'string' ? record.$Type : '';
        const direction = valueListParameterDirection(type);
        if (!direction) {
            return [];
        }
        const constant = record.Constant;
        return [
            {
                direction,
                ...(pathValue(record.LocalDataProperty) ? { localProperty: pathValue(record.LocalDataProperty) } : {}),
                ...(typeof record.ValueListProperty === 'string'
                    ? { valueListProperty: record.ValueListProperty }
                    : {}),
                ...(typeof constant === 'string' || typeof constant === 'number' || typeof constant === 'boolean'
                    ? { constant }
                    : {})
            }
        ];
    });
    const parameters = withMappedDisplayColumns(declared);
    const mappings = parameters.flatMap(({ localProperty, valueListProperty }) =>
        localProperty && valueListProperty ? [{ localProperty, valueListProperty }] : []
    );
    return {
        valueListCollection: annotation.CollectionPath,
        ...(parameters.length > 0 ? { valueListParameters: parameters } : {}),
        ...(mappings.length > 0 ? { valueListMappings: mappings } : {})
    };
}

/**
 * The same-entity element `@Common.Text` names (`{"=": "name"}`); paths through associations are not followed.
 *
 * @param element the element
 * @returns the text element's name
 */
function textPath(element: CsnRecord): string | undefined {
    const annotation = element['@Common.Text'] ?? element['@Common.v1.Text'];
    const path = isRecord(annotation) ? pathValue(annotation) : undefined;
    return path && !path.includes('/') && !path.includes('.') ? path : undefined;
}

/**
 * The path a `@Measures.Unit` or `@Measures.ISOCurrency` annotation names; a literal unit (`'%'`) names none.
 *
 * @param element the element
 * @param term the annotation term without its vocabulary (`Unit`, `ISOCurrency`)
 * @returns the path, possibly through a managed association (`toUnit.code`)
 */
function measurePath(element: CsnRecord, term: string): string | undefined {
    const annotation = element[`@Measures.${term}`] ?? element[`@Measures.v1.${term}`];
    return isRecord(annotation) ? pathValue(annotation) : undefined;
}

/**
 * Keep only unit and currency links that name a scalar element of the entity. A path through a managed
 * association (`toUnit.code`) names the foreign key CAP flattens it to (`toUnit_code`).
 *
 * @param properties the entity's scalar elements
 * @returns the elements with their resolved links
 */
function withMeasureLinks(properties: ReadonlyArray<SchemaProperty>): SchemaProperty[] {
    const names = new Set(properties.map(({ name }) => name));
    const resolve = (path: string | undefined): string | undefined => {
        const flattened = path?.replaceAll('.', '_');
        return flattened !== undefined && !flattened.includes('/') && names.has(flattened) ? flattened : undefined;
    };
    return properties.map((candidate) => {
        if (candidate.links?.unit === undefined && candidate.links?.currency === undefined) {
            return candidate;
        }
        const { unit, currency, ...others } = candidate.links;
        const unitName = resolve(unit);
        const currencyName = resolve(currency);
        const links = {
            ...others,
            ...(unitName ? { unit: unitName } : {}),
            ...(currencyName ? { currency: currencyName } : {})
        };
        const { links: _unresolved, ...rest } = candidate;
        return Object.keys(links).length > 0 ? { ...rest, links } : rest;
    });
}

/**
 * Build the schema property of a CSN element.
 *
 * @param name the element name
 * @param declared the element as declared
 * @param resolved the element after its type aliases are followed
 * @returns the schema property with its facets, labels, links and annotations
 */
function property(name: string, declared: CsnRecord, resolved: CsnRecord): SchemaProperty {
    const label = stringAnnotation(resolved, 'Common.Label', 'title');
    const description = stringAnnotation(resolved, 'Core.Description', 'description');
    const dataElement = stringAnnotation(resolved, 'sap.dataElement', 'SAP.Common.DataElement');
    const values = enumValues(resolved);
    const text = textPath(resolved);
    const unit = measurePath(resolved, 'Unit');
    const currency = measurePath(resolved, 'ISOCurrency');
    const valueList = valueListParameters(resolved);
    const links =
        valueList || text || unit || currency
            ? { ...valueList, ...(text ? { text } : {}), ...(unit ? { unit } : {}), ...(currency ? { currency } : {}) }
            : undefined;
    const bounds = integerBounds(resolved.type);
    return {
        name,
        primitiveType: primitiveType(resolved.type),
        // A key is never null in OData or CAP, though the compiled CSN of a key rarely declares notNull.
        nullable: declared.key !== true && resolved.notNull !== true,
        isKey: declared.key === true,
        maxLength: optionalInteger(resolved.length),
        precision: optionalInteger(resolved.precision),
        scale: optionalInteger(resolved.scale),
        ...bounds,
        ...(label ? { label } : {}),
        ...(description ? { description } : {}),
        ...(dataElement ? { dataElement } : {}),
        ...(values ? { enumValues: values } : {}),
        ...(links ? { links } : {}),
        annotations: annotations(resolved)
    };
}

/**
 * Parse a JSON CAP CSN document into the schema graph. With services, only the selected service's entities are
 * read, named as CAP serves them (`CatalogService.Shelves.texts` becomes `Shelves_texts`).
 *
 * @param content the CSN document
 * @param selection picks the service when the document defines more than one
 * @returns the schema graph
 * @throws {MockGenError} `METADATA_INVALID` when the document is not CSN JSON, several services match, or two
 *   definitions resolve to the same entity set name
 */
export function parseCsn(content: string, selection: CsnServiceSelection = {}): SchemaGraph {
    const definitions = csnDefinitions(content);
    const service = selectService(definitions, selection);
    const entityDefinitions = Object.entries(definitions).filter(
        ([qualifiedName, definition]) =>
            definition.kind === 'entity' &&
            // CAP serves no abstract entity.
            definition.abstract !== true &&
            (service === undefined || qualifiedName.startsWith(`${service}.`))
    );
    const allNames = entitySetNames(
        entityDefinitions.map(([qualifiedName]) => qualifiedName),
        service
    );
    // An entity whose name cannot key a row object, or whose key has no generatable value, is skipped;
    // associations to it then lead nowhere.
    const skipReasons = new Map(
        [...allNames].flatMap(([qualifiedName, entitySetName]) => {
            const reason =
                inheritedNameSkipReason(entitySetName) ??
                ungeneratableCsnKeyReason(definitions[qualifiedName], definitions);
            return reason === undefined ? [] : [[qualifiedName, reason] as const];
        })
    );
    const skippedEntitySets = [...allNames].flatMap(([qualifiedName, entitySetName]) => {
        const reason = skipReasons.get(qualifiedName);
        return reason === undefined ? [] : [{ entitySetName, reason }];
    });
    const names = new Map([...allNames].filter(([qualifiedName]) => !skipReasons.has(qualifiedName)));
    const entities: SchemaEntity[] = [];
    const relationships: SchemaRelationship[] = [];
    for (const [qualifiedName, definition] of entityDefinitions) {
        const entitySetName = names.get(qualifiedName);
        if (entitySetName) {
            entities.push(csnEntity({ definitions, names, relationships }, entitySetName, definition));
        }
    }

    return Object.freeze({
        namespace: 'CAPService',
        ...(skippedEntitySets.length > 0 ? { skippedEntitySets: Object.freeze(skippedEntitySets) } : {}),
        entities: Object.freeze(
            entities.toSorted((left, right) => compareCodePoints(left.entitySetName, right.entitySetName))
        ),
        relationships: Object.freeze(
            relationships.toSorted((left, right) =>
                compareCodePoints(`${left.fromEntitySet}.${left.name}`, `${right.fromEntitySet}.${right.name}`)
            )
        )
    });
}

/**
 * The record definitions of a JSON-serialized CAP CSN document.
 *
 * @param content the CSN document
 * @returns the definitions that are records, by qualified name
 * @throws {MockGenError} `METADATA_INVALID` when the document is not JSON or has no definitions object
 */
function csnDefinitions(content: string): Record<string, CsnRecord> {
    let parsed: unknown;
    try {
        parsed = JSON.parse(content);
    } catch (error) {
        throw new MockGenError(
            MOCKGEN_ERROR_CODE.METADATA_INVALID,
            `CAP CSN is not valid JSON: ${errorMessage(error)}`,
            {
                cause: error
            }
        );
    }
    if (!isRecord(parsed) || !isRecord(parsed.definitions)) {
        throw new MockGenError(MOCKGEN_ERROR_CODE.METADATA_INVALID, 'CAP CSN must contain a definitions object');
    }
    return Object.fromEntries(
        Object.entries(parsed.definitions).filter((entry): entry is [string, CsnRecord] => isRecord(entry[1]))
    );
}

/** What reading the entities of a CSN document shares. */
interface CsnEntityContext {
    /** The record definitions, by qualified name. */
    definitions: Record<string, CsnRecord>;
    /** The entity set name of each entity of the selected service, by qualified name. */
    names: ReadonlyMap<string, string>;
    /** Receives the relationships of the entities read. */
    relationships: SchemaRelationship[];
}

/**
 * Read one CSN entity: its scalar elements, then the foreign keys and relationships of its managed associations.
 *
 * @param context the definitions, entity set names and relationships being collected
 * @param entitySetName the entity set name of the entity
 * @param definition the entity definition
 * @returns the schema entity
 */
function csnEntity(context: CsnEntityContext, entitySetName: string, definition: CsnRecord): SchemaEntity {
    const elements = isRecord(definition.elements) ? definition.elements : {};
    const { scalarProperties, omittedProperties } = csnElementProperties(elements, context.definitions);

    for (const [associationName, candidate] of Object.entries(elements)) {
        if (!isRecord(candidate) || !isAssociation(candidate)) {
            continue;
        }
        const { target, keys } = candidate;
        // A target outside the selected service is not navigable, but its foreign key is still a column.
        if (typeof target !== 'string' || !Array.isArray(keys)) {
            continue;
        }
        const targetEntitySet = context.names.get(target);
        const mappings = associationMappings(
            context,
            { name: associationName, target, keys, element: candidate },
            scalarProperties
        );
        if (targetEntitySet && mappings.length > 0) {
            context.relationships.push({
                name: associationName,
                fromEntitySet: entitySetName,
                toEntitySet: targetEntitySet,
                mappings: Object.freeze(mappings),
                provenance: 'explicit',
                confidence: 1
            });
        }
    }

    const semanticKey = csnSemanticKey(definition, new Set(scalarProperties.map(({ name }) => name)));
    return {
        name: entitySetName,
        entitySetName,
        ...(semanticKey ? { semanticKey } : {}),
        properties: Object.freeze(
            withMeasureLinks(scalarProperties).toSorted((left, right) => compareCodePoints(left.name, right.name))
        ),
        ...(omittedProperties.length > 0
            ? {
                  omittedProperties: Object.freeze(
                      omittedProperties.toSorted((left, right) => compareCodePoints(left.name, right.name))
                  )
              }
            : {})
    };
}

/**
 * The scalar properties of an entity's elements other than associations, and the structured and array elements,
 * which have no generatable inline value and are left out.
 *
 * @param elements the entity's elements
 * @param definitions the record definitions, by qualified name
 * @returns the scalar properties, in element order, and the omitted elements
 */
function csnElementProperties(
    elements: CsnRecord,
    definitions: Readonly<Record<string, CsnRecord>>
): { scalarProperties: SchemaProperty[]; omittedProperties: SchemaOmittedProperty[] } {
    const scalarProperties: SchemaProperty[] = [];
    const omittedProperties: SchemaOmittedProperty[] = [];
    for (const [name, candidate] of Object.entries(elements)) {
        if (!isRecord(candidate) || isAssociation(candidate)) {
            continue;
        }
        const declaredType = nonScalarDeclaredType(candidate, definitions);
        if (declaredType === undefined) {
            scalarProperties.push(property(name, candidate, resolveElement(candidate, definitions)));
        } else {
            omittedProperties.push({ name, declaredType });
        }
    }
    return { scalarProperties, omittedProperties };
}

/**
 * An undeclared foreign key, typed like its target element without its links; key and nullable follow the association.
 *
 * @param context the parsed CSN
 * @param name the foreign key's name
 * @param targetElement the target element it references
 * @param association the association element
 * @returns the foreign key property
 */
function foreignKeyProperty(
    context: CsnEntityContext,
    name: string,
    targetElement: CsnRecord,
    association: CsnRecord
): SchemaProperty {
    const { links: _targetLinks, ...inherited } = property(
        name,
        {},
        resolveElement(targetElement, context.definitions)
    );
    const isKey = association.key === true;
    return { ...inherited, nullable: !isKey && association.notNull !== true, isKey };
}

/**
 * The foreign-key mappings of a managed association; undeclared foreign keys are added to the scalar properties.
 *
 * @param context the definitions being read
 * @param association the association element with its name, target and keys
 * @param association.name the association element's name
 * @param association.target the qualified name of the target entity
 * @param association.keys the association's foreign keys
 * @param association.element the association element
 * @param scalarProperties the entity's scalar properties; receives the undeclared foreign keys
 * @returns the mappings from foreign key to target element, in key order
 */
function associationMappings(
    context: CsnEntityContext,
    association: Readonly<{ name: string; target: string; keys: ReadonlyArray<unknown>; element: CsnRecord }>,
    scalarProperties: SchemaProperty[]
): Array<{ sourceProperty: string; targetProperty: string }> {
    const associationName = association.name;
    const targetDefinition = context.definitions[association.target];
    const targetElements = targetDefinition && isRecord(targetDefinition.elements) ? targetDefinition.elements : {};
    const mappings: Array<{ sourceProperty: string; targetProperty: string }> = [];
    for (const key of association.keys) {
        if (!isRecord(key) || !Array.isArray(key.ref)) {
            continue;
        }
        const reference: unknown[] = key.ref;
        const targetProperty = reference.at(-1);
        if (typeof targetProperty !== 'string') {
            continue;
        }
        const sourceProperty = typeof key.as === 'string' ? key.as : `${associationName}_${targetProperty}`;
        const targetElement = Object.hasOwn(targetElements, targetProperty)
            ? targetElements[targetProperty]
            : undefined;
        if (!isRecord(targetElement) || isAssociation(targetElement)) {
            continue;
        }
        if (!scalarProperties.some((candidateProperty) => candidateProperty.name === sourceProperty)) {
            scalarProperties.push(foreignKeyProperty(context, sourceProperty, targetElement, association.element));
        }
        mappings.push({ sourceProperty, targetProperty });
    }
    return mappings;
}
