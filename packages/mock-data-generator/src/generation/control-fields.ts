import type { SchemaEntity, SchemaGraph } from '../schema/graph.js';
import type { ExistingMockData, MockDataRow } from '../types.js';
import { generatedRowFlags } from './authored.js';

/**
 * The complex properties of an entity that generated rows hold.
 *
 * @param entity the entity
 * @returns the names of its complex control fields
 */
export function complexControlFields(entity: SchemaEntity | undefined): ReadonlySet<string> {
    return new Set(
        Object.entries(entity?.controls ?? {}).flatMap(([name, value]) => (typeof value === 'object' ? [name] : []))
    );
}

/**
 * Give the control fields of every generated row the values that offer what they control, so that a user interface shows
 * its fields and enables its operations. Supplied rows stay as written.
 *
 * @param graph service schema
 * @param resources the final rows by entity set
 * @param existingData the caller's own rows by entity set
 * @returns the rows by entity set
 */
export function withControlValues(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>
): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const controlled = graph.entities.flatMap((entity) => {
        const rows = resources[entity.entitySetName];
        if (!entity.controls || !rows) {
            return [];
        }
        const generated = generatedRowFlags(entity, rows, existingData);
        const offered = rows.map((row, index) =>
            generated[index] ? Object.freeze({ ...row, ...structuredClone(entity.controls) }) : row
        );
        return [[entity.entitySetName, Object.freeze(offered)] as const];
    });
    return controlled.length > 0 ? Object.freeze({ ...resources, ...Object.fromEntries(controlled) }) : resources;
}
