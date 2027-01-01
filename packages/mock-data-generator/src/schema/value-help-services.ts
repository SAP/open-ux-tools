import type {
    SchemaEntity,
    SchemaGraph,
    SchemaParentValueList,
    SchemaProperty,
    SchemaRelationship,
    SchemaValueListReference
} from './graph.js';

/** A service that holds value helps of another service, as read from the metadata files of its folder. */
export interface ValueHelpService {
    /** Folder of the service, relative to the folder of the requested service's metadata. */
    readonly folder: string;
    /** The schemas of its metadata files. Each describes the value help of one field of the requested service. */
    readonly schemas: ReadonlyArray<SchemaGraph>;
}

/**
 * The metadata file a mock server reads for the value help of a field, relative to the folder of the value-help service.
 *
 * @param reference - the field that names the service (`Common.ValueListReferences`)
 * @param reference.entityType - the entity type that declares the field
 * @param reference.property - the field
 * @returns the path, as `@sap-ux/fe-mockserver-core` resolves it
 */
export function valueHelpMetadataFile({ entityType, property }: SchemaValueListReference): string {
    return `${entityType}/${property}/metadata.xml`;
}

/**
 * The name an entity set of a value-help service has in the schema of the requested service. Two services may declare the
 * same set with different rows, so the folder is part of the name; no set of the requested service holds a `/`.
 *
 * @param folder - folder of the value-help service
 * @param entitySetName - the entity set as its own service names it
 * @returns the name
 */
function joinedName(folder: string, entitySetName: string): string {
    return `${folder}/${entitySetName}`;
}

/**
 * The links of a field to a joined value help: the list a user picks from, also where the value-help service declares it
 * as a `Common.ValueListMapping`.
 *
 * @param links - the links as the value-help service declares them
 * @param valueListCollection - the joined name of the value help
 * @returns the links to add to the requested service's schema
 */
function listLinks(
    links: NonNullable<SchemaProperty['links']>,
    valueListCollection: string
): SchemaParentValueList['links'] {
    const { valueListIsMapping: _isMapping, ...declared } = links;
    return { ...declared, valueListCollection };
}

/**
 * An entity of a value-help service under its joined name, with the value helps it reads itself.
 *
 * @param folder - folder of the value-help service
 * @param entity - the entity
 * @returns the entity to add to the requested service's schema
 */
function joinedEntity(folder: string, entity: SchemaEntity): SchemaEntity {
    return {
        ...entity,
        entitySetName: joinedName(folder, entity.entitySetName),
        ...(entity.containedBy
            ? {
                  containedBy: {
                      ...entity.containedBy,
                      entitySetName: joinedName(folder, entity.containedBy.entitySetName)
                  }
              }
            : {}),
        properties: entity.properties.map((property) =>
            property.links?.valueListCollection === undefined
                ? property
                : {
                      ...property,
                      links: listLinks(property.links, joinedName(folder, property.links.valueListCollection))
                  }
        )
    };
}

/**
 * The entity sets and relationships of a value-help service, each once: its metadata files repeat them.
 *
 * @param service - the value-help service
 * @param service.folder - its folder
 * @param service.schemas - the schemas of its metadata files
 * @returns the entities and relationships under their joined names
 */
function joinedSchema({ folder, schemas }: ValueHelpService): Pick<SchemaGraph, 'entities' | 'relationships'> {
    const entities = new Map<string, SchemaEntity>();
    const relationships = new Map<string, SchemaRelationship>();
    for (const schema of schemas) {
        const added = schema.entities.filter(({ entitySetName }) => !entities.has(joinedName(folder, entitySetName)));
        for (const entity of added) {
            entities.set(joinedName(folder, entity.entitySetName), joinedEntity(folder, entity));
        }
        for (const relationship of schema.relationships) {
            const fromEntitySet = joinedName(folder, relationship.fromEntitySet);
            const key = JSON.stringify([fromEntitySet, relationship.name]);
            if (!relationships.has(key)) {
                const toEntitySet = joinedName(folder, relationship.toEntitySet);
                relationships.set(key, { ...relationship, fromEntitySet, toEntitySet });
            }
        }
    }
    return { entities: [...entities.values()], relationships: [...relationships.values()] };
}

/**
 * Join the value helps a service reads from other services to its schema, so that every step treats them like value
 * helps of the service itself: the entity sets of the value-help services follow its own, and each field links to the
 * one its value list reads. A field with a value list of its own keeps it.
 *
 * @param graph - schema of the requested service
 * @param services - the value-help services
 * @returns the joined schema; the schema unchanged without value-help services
 */
export function withValueHelpServices(graph: SchemaGraph, services: ReadonlyArray<ValueHelpService>): SchemaGraph {
    if (services.length === 0) {
        return graph;
    }
    const lists = new Map<string, SchemaParentValueList['links']>();
    for (const { folder, schemas } of services) {
        for (const { entityType, property, links } of schemas.flatMap(
            ({ parentValueLists }) => parentValueLists ?? []
        )) {
            const collection = joinedName(folder, links.valueListCollection);
            lists.set(JSON.stringify([entityType, property]), listLinks(links, collection));
        }
    }
    const linked = (entity: SchemaEntity, property: SchemaProperty): SchemaProperty => {
        const links = lists.get(JSON.stringify([entity.name, property.name]));
        return links && property.links?.valueListCollection === undefined
            ? { ...property, links: { ...property.links, ...links } }
            : property;
    };
    const joined = services.map(joinedSchema);
    return {
        ...graph,
        entities: [
            ...graph.entities.map((entity) => ({
                ...entity,
                properties: entity.properties.map((property) => linked(entity, property))
            })),
            ...joined.flatMap(({ entities }) => entities)
        ],
        relationships: [...graph.relationships, ...joined.flatMap(({ relationships }) => relationships)]
    };
}

/**
 * The entity sets of a value-help service that the fields of some entity sets read, directly or through the value helps
 * of those value helps.
 *
 * @param graph - the joined schema
 * @param services - the value-help services
 * @param entitySets - the entity sets whose fields read value helps
 * @returns the joined name of each such set, with its folder, its own name and its entity
 */
export function readValueHelps(
    graph: SchemaGraph,
    services: ReadonlyArray<ValueHelpService>,
    entitySets: ReadonlyArray<string>
): ReadonlyArray<{ folder: string; entitySet: string; entity: SchemaEntity }> {
    const own = new Map(
        services.flatMap(({ folder, schemas }) =>
            schemas.flatMap(({ entities }) =>
                entities
                    .filter(({ containedBy }) => !containedBy)
                    .map(({ entitySetName }) => [
                        joinedName(folder, entitySetName),
                        { folder, entitySet: entitySetName }
                    ])
            )
        )
    );
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    // A set grows while it is read, so the value helps of added value helps are visited too.
    const visited = new Set(entitySets);
    for (const name of visited) {
        for (const { links } of entities.get(name)?.properties ?? []) {
            if (links?.valueListCollection !== undefined && own.has(links.valueListCollection)) {
                visited.add(links.valueListCollection);
            }
        }
    }
    return [...visited].flatMap((name) => {
        const origin = own.get(name);
        const entity = entities.get(name);
        return origin && entity ? [{ ...origin, entity }] : [];
    });
}
