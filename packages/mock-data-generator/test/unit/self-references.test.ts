import { readFileSync } from 'node:fs';
import { parseCsn } from '../../src/schema/csn.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import { generateServiceForTesting } from '../../src/index.js';
import type { MockDataRow } from '../../src/types.js';

const FIXTURES = new URL('./fixtures/', import.meta.url);

/**
 * The rows of a parent chain that leads back to a row already on it, for every row of a self-referencing set.
 * @param rows the generated rows
 * @param key the referenced key property
 * @param reference the referencing property
 * @returns the keys of the rows whose parent chain is a cycle
 */
function rowsOnCycles(rows: ReadonlyArray<MockDataRow>, key: string, reference: string): string[] {
    const parentOf = new Map(rows.map((row) => [String(row[key]), row[reference]]));
    return rows
        .map((row) => String(row[key]))
        .filter((start) => {
            const seen = new Set<string>();
            let current: unknown = start;
            while (current !== null && current !== undefined && parentOf.has(String(current))) {
                if (seen.has(String(current))) {
                    return true;
                }
                seen.add(String(current));
                const parent = parentOf.get(String(current));
                // A root may reference itself when its reference is required.
                current = String(parent) === String(current) ? null : parent;
            }
            return false;
        });
}

describe('self-referencing entity sets', () => {
    it.each([
        [
            'csn',
            'feature-showcase.csn.json',
            'LROPODataService',
            'OrganizationalUnits',
            'ID',
            'superOrdinateOrgUnit_ID'
        ],
        ['edmx', 'hierarchy-synthetic.metadata.xml', undefined, 'Xas', 'Xk', 'Xu_Xk'],
        ['edmx', 'hierarchy-synthetic.metadata.xml', undefined, 'Xbs', 'Xj', 'Xp'],
        ['edmx', 'hierarchy-synthetic.metadata.xml', undefined, 'Xcs', 'Xi', 'Xr']
    ] as const)(
        'form a hierarchy without cycles in %s %s %s',
        async (format, file, alias, entitySet, key, reference) => {
            // Given a set whose rows reference a parent row of the same set
            const content = readFileSync(new URL(file, FIXTURES), 'utf8');
            const graph = format === 'csn' ? parseCsn(content, { alias }) : parseEdmx(content);
            const nullable =
                graph.entities
                    .find(({ entitySetName }) => entitySetName === entitySet)
                    ?.properties.find(({ name }) => name === reference)?.nullable === true;
            // When its rows are generated
            const result = await generateServiceForTesting(
                {
                    metadata: { format, content },
                    service: { urlPath: '/hierarchy', odataVersion: '4.0', ...(alias ? { alias } : {}) },
                    targets: graph.entities.map(({ entitySetName }) => ({
                        name: entitySetName,
                        kind: 'entity-set' as const
                    })),
                    existingData: {}
                },
                { seed: 1, rowsPerEntity: 10 }
            );
            const rows = result.resources[entitySet] ?? [];
            const keys = new Set(rows.map((row) => String(row[key])));
            const roots = rows.filter((row) => row[reference] === null || String(row[reference]) === String(row[key]));
            // Then the rows form trees: no parent chain is a cycle, every parent is a row of the set,
            // and the hierarchy has a root, without a parent when the reference may be empty
            expect(rows).toHaveLength(10);
            expect(rowsOnCycles(rows, key, reference)).toEqual([]);
            expect(rows.filter((row) => row[reference] !== null && !keys.has(String(row[reference])))).toEqual([]);
            expect(roots.length).toBeGreaterThan(0);
            expect(roots.every((row) => (nullable ? row[reference] === null : row[reference] !== null))).toBe(true);
            expect(roots.length).toBeLessThan(rows.length);
        }
    );
});

describe('supplied rows of a hierarchy whose key has a part its parent reference shares', () => {
    it.each([
        { tree: 'CostCenterTree', node: 'CostCenter' },
        { tree: 'Building', node: 'Room' },
        { tree: 'Course', node: 'Chapter' },
        { tree: 'Zek', node: 'Wux' }
    ])('may hold a $node without a parent in its $tree', async ({ tree, node }) => {
        // Given nodes keyed by their tree and a name, whose parent is a node of the same tree, and a supplied tree
        const text = (name: string, nullable: boolean): string =>
            `<Property Name="${name}" Type="Edm.String" MaxLength="10" Nullable="${nullable}"/>`;
        const content = `<?xml version="1.0"?><edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="D"><EntityType Name="Node"><Key><PropertyRef Name="${tree}"/><PropertyRef Name="${node}"/></Key>${text(tree, false)}${text(node, false)}${text(`Parent${node}`, true)}<NavigationProperty Name="Superior" Type="D.Node"><ReferentialConstraint Property="${tree}" ReferencedProperty="${tree}"/><ReferentialConstraint Property="Parent${node}" ReferencedProperty="${node}"/></NavigationProperty></EntityType><EntityContainer Name="C"><EntitySet Name="Nodes" EntityType="D.Node"><NavigationPropertyBinding Path="Superior" Target="Nodes"/></EntitySet></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
        const rows = [
            { [tree]: 'T1', [node]: 'ROOT', [`Parent${node}`]: null },
            { [tree]: 'T1', [node]: 'LEAF', [`Parent${node}`]: 'ROOT' }
        ];

        // When rows are added to them
        const result = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content },
                service: { urlPath: '/hierarchy', odataVersion: '4.0' },
                targets: [{ name: 'Nodes', kind: 'entity-set' }],
                existingData: {
                    Nodes: { contributor: { present: false }, initialRows: { source: 'json', present: true, rows } }
                }
            },
            { seed: 1, rowsPerEntity: 5 }
        );

        // Then the supplied tree is kept, no reference is reported, and no new row is its own parent
        expect(result.resources.Nodes.slice(0, rows.length)).toEqual(rows);
        expect(result.resources.Nodes).toHaveLength(rows.length + 5);
        expect(result.diagnostics.map(({ code }) => code)).not.toContain('SUPPLIED_REFERENCE_UNRESOLVED');
        expect(result.resources.Nodes.filter((row) => row[`Parent${node}`] === row[node])).toEqual([]);
    });
});
