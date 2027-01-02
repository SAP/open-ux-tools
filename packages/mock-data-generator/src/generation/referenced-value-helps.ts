import { parseEdmx } from '../schema/edmx.js';
import type { SchemaEntity, SchemaGraph } from '../schema/graph.js';
import { readValueHelps, type ValueHelpService } from '../schema/value-help-services.js';
import type {
    MockDataGeneratorDiagnostic,
    MockDataReferencedResource,
    MockDataRow,
    MockDataServiceRequest
} from '../types.js';
import { MockGenError } from '../errors.js';
import { assertMetadataInputWithinLimit } from '../metadata-limit.js';
import { compareCodePoints } from '../ordering.js';
import { isRandomRow } from '../spec/standard-mockserver.js';
import { pushUniqueDiagnostic, keySignature } from './rows.js';

/** An entity set of a value-help service that takes part in a generation. */
export interface ReferencedValueHelp {
    /** Folder of the service, relative to the folder of the requested service's metadata. */
    readonly folder: string;
    /** The entity set as its own service names it, which is also the name of its data file. */
    readonly entitySet: string;
    /** The entity in the joined schema, under its joined name. */
    readonly entity: SchemaEntity;
    /** The rows its data file holds. */
    readonly stored: ReadonlyArray<MockDataRow>;
}

/**
 * Read the schemas of the value-help services the host passed. A file that cannot be read is reported, and the fields it
 * describes are generated without their value help.
 *
 * @param request - the generation request
 * @param diagnostics - diagnostics to extend
 * @returns the services with at least one readable metadata file
 * @throws {MockGenError} when a metadata file exceeds the input limit
 */
export function valueHelpServicesOf(
    request: MockDataServiceRequest,
    diagnostics: MockDataGeneratorDiagnostic[]
): ReadonlyArray<ValueHelpService> {
    return (request.referencedServices ?? []).flatMap(({ folder, metadataFiles }) => {
        const files = Object.entries(metadataFiles ?? {}).sort(([left], [right]) => compareCodePoints(left, right));
        const schemas = files.flatMap(([file, metadata]) => {
            assertMetadataInputWithinLimit(metadata);
            try {
                if (metadata.format === 'edmx') {
                    return [parseEdmx(metadata.content)];
                }
            } catch (error) {
                if (!(error instanceof MockGenError)) {
                    throw error;
                }
            }
            pushUniqueDiagnostic(diagnostics, {
                code: 'REFERENCED_VALUE_HELP_UNSUPPORTED',
                severity: 'warning',
                target: `${folder}/${file}`,
                message: 'The value-help metadata is not readable EDMX; its field is generated without this value help.'
            });
            return [];
        });
        return schemas.length > 0 ? [{ folder, schemas }] : [];
    });
}

/**
 * The value helps of other services that the requested entity sets read, with their stored rows.
 *
 * @param request - the generation request
 * @param graph - schema of the requested service, joined with the value-help services
 * @param services - the value-help services
 * @returns the value helps to generate along with the requested entity sets
 */
export function referencedValueHelps(
    request: MockDataServiceRequest,
    graph: SchemaGraph,
    services: ReadonlyArray<ValueHelpService>
): ReadonlyArray<ReferencedValueHelp> {
    const requested = request.targets.map(({ name }) => name);
    return readValueHelps(graph, services, requested).map(({ folder, entitySet, entity }) => {
        const service = request.referencedServices?.find((candidate) => candidate.folder === folder);
        return { folder, entitySet, entity, stored: service?.existingRows?.[entitySet] ?? [] };
    });
}

/**
 * The request with the value helps of other services among its entity sets. Their stored rows are supplied rows like
 * those of the service itself, except the ones a random generator wrote: these list no code a system knows.
 *
 * @param request - the generation request
 * @param valueHelps - the value helps of other services
 * @returns the request to generate
 */
export function withReferencedValueHelps(
    request: MockDataServiceRequest,
    valueHelps: ReadonlyArray<ReferencedValueHelp>
): MockDataServiceRequest {
    if (valueHelps.length === 0) {
        return request;
    }
    const supplied = valueHelps.flatMap(({ entity, stored }) => {
        const rows = stored.filter((row) => !isRandomRow(entity.properties, row));
        return rows.length > 0
            ? [
                  [
                      entity.entitySetName,
                      { contributor: { present: false }, initialRows: { source: 'json', present: true, rows } }
                  ] as const
              ]
            : [];
    });
    return {
        ...request,
        targets: [
            ...request.targets,
            ...valueHelps.map(({ entity }) => ({ name: entity.entitySetName, kind: 'entity-set' as const }))
        ],
        existingData: { ...request.existingData, ...Object.fromEntries(supplied) }
    };
}

/**
 * The data files of value helps that gained rows: the stored rows as written, then the new ones. A new row whose key a
 * stored row holds is left out, as the list offers that code already.
 *
 * @param valueHelps - the value helps of other services
 * @param resources - all generated rows, by entity set of the joined schema
 * @returns the changed data files
 */
export function referencedValueHelpResources(
    valueHelps: ReadonlyArray<ReferencedValueHelp>,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>
): ReadonlyArray<MockDataReferencedResource> {
    return valueHelps.flatMap(({ folder, entitySet, entity, stored }) => {
        const keys = entity.properties.filter(({ isKey }) => isKey);
        const known = new Set(stored.map((row) => keySignature(keys, row)));
        const added = (resources[entity.entitySetName] ?? []).filter((row) => !known.has(keySignature(keys, row)));
        return added.length > 0
            ? [Object.freeze({ folder, entitySet, rows: Object.freeze([...stored, ...added]) })]
            : [];
    });
}
