import type { MockDataMetadata, MockDataServiceIdentity } from '../types.js';
import { parseCsn } from './csn.js';
import { parseEdmx } from './edmx.js';
import type { SchemaGraph } from './graph.js';
import { withValueHelpServices, type ValueHelpService } from './value-help-services.js';
import { withDerivedValueHelpLinks, withInheritedValueListFacets } from './value-help-links.js';
import { MOCKGEN_ERROR_CODE, MockGenError } from '../errors.js';

/** Metadata formats the generator accepts, in the order they are reported to callers. */
export const METADATA_FORMATS: ReadonlyArray<MockDataMetadata['format']> = ['edmx', 'csn'];

/**
 * Parse service metadata of the declared format into the schema graph, with the value lists it implies
 * ({@link withDerivedValueHelpLinks}) and the facets value lists take from the fields that draw from them
 * ({@link withInheritedValueListFacets}). An unknown format is rejected.
 *
 * @param metadata the request metadata
 * @param service the requested service; selects the CAP service when a CSN document defines several
 * @param valueHelpServices the services that hold value helps of the requested one
 * @returns the parsed schema graph, joined with the value-help services
 */
export function parseServiceMetadata(
    metadata: MockDataMetadata,
    service?: MockDataServiceIdentity,
    valueHelpServices: ReadonlyArray<ValueHelpService> = []
): SchemaGraph {
    const linked = (graph: SchemaGraph): SchemaGraph =>
        withInheritedValueListFacets(withDerivedValueHelpLinks(withValueHelpServices(graph, valueHelpServices)));
    switch (metadata.format) {
        case 'edmx':
            return linked(parseEdmx(metadata.content));
        case 'csn':
            return linked(parseCsn(metadata.content, { alias: service?.alias, urlPath: service?.urlPath }));
        default:
            throw new MockGenError(
                MOCKGEN_ERROR_CODE.METADATA_INVALID,
                `MockGen metadata format must be one of ${METADATA_FORMATS.join(', ')}; received ${JSON.stringify(
                    // The switch is exhaustive for typed callers; untyped hosts can still pass any format.
                    (metadata as { format?: unknown }).format
                )}`
            );
    }
}
