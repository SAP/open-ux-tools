import { generateServiceForTesting } from '../../src/index.js';
import type { JsonValue, MockDataRow } from '../../src/types.js';

type Rows = Readonly<Record<string, ReadonlyArray<MockDataRow>>>;

const TERM = 'com.sap.vocabularies.Common.v1';
const ROWS_PER_RUN = 5;
const CONTAINED = 'Contained';

const guidKey = (name: string): string =>
    `<Key><PropertyRef Name="${name}"/></Key><Property Name="${name}" Type="Edm.Guid" Nullable="false"/>`;
const code = (name: string, length: number, annotations = ''): string =>
    `<Property Name="${name}" Type="Edm.String" MaxLength="${length}">${annotations}</Property>`;
const semanticKey = (name: string): string =>
    `<Annotation Term="${TERM}.SemanticKey"><Collection><PropertyPath>${name}</PropertyPath></Collection></Annotation>`;
const textOf = (name: string): string => `<Annotation Term="${TERM}.Text" Path="${name}"/>`;
const listedIn = (collection: string, local: string, listed: string): string =>
    `<Annotation Term="${TERM}.ValueList"><Record><PropertyValue Property="CollectionPath" String="${collection}"/><PropertyValue Property="Parameters"><Collection><Record Type="${TERM}.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${local}"/><PropertyValue Property="ValueListProperty" String="${listed}"/></Record></Collection></PropertyValue></Record></Annotation>`;
const stringKey = (...names: string[]): string =>
    `<Key>${names.map((name) => `<PropertyRef Name="${name}"/>`).join('')}</Key>${names.map((name) => `<Property Name="${name}" Type="Edm.String" MaxLength="8" Nullable="false"/>`).join('')}`;
const constraint = (property: string, referenced: string): string =>
    `<ReferentialConstraint Property="${property}" ReferencedProperty="${referenced}"/>`;
const referenceTo = (name: string, target: string, property: string, referenced: string, more = ''): string =>
    `<NavigationProperty Name="${name}" Type="D.${target}Type">${constraint(property, referenced)}${more}</NavigationProperty>`;

/**
 * Generate rows of every entity set of a service next to the rows it already has, each set named after its type; a
 * type whose name starts with `CONTAINED` has no entity set.
 *
 * @param entities the content of the entity types by entity set name
 * @param existing the rows the service already has
 * @param rowsPerEntity the new rows of each set
 * @param seed the generation seed
 * @returns the generation result
 */
async function generate(
    entities: Readonly<Record<string, string>>,
    existing: Rows = {},
    rowsPerEntity: number | Readonly<Record<string, number>> = ROWS_PER_RUN,
    seed = 1
): ReturnType<typeof generateServiceForTesting> {
    const types = Object.entries(entities)
        .map(([name, content]) => `<EntityType Name="${name}Type">${content}</EntityType>`)
        .join('');
    const names = Object.keys(entities).filter((name) => !name.startsWith(CONTAINED));
    const sets = names.map((name) => `<EntitySet Name="${name}" EntityType="D.${name}Type"/>`).join('');
    return generateServiceForTesting(
        {
            metadata: {
                format: 'edmx',
                content: `<?xml version="1.0"?><edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="D">${types}<EntityContainer Name="C">${sets}</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`
            },
            service: { urlPath: '/service', odataVersion: '4.0' },
            targets: names.map((name) => ({ name, kind: 'entity-set' })),
            existingData: Object.fromEntries(
                Object.entries(existing).map(([name, rows]) => [
                    name,
                    { contributor: { present: false }, initialRows: { source: 'json', present: true, rows } } as const
                ])
            )
        },
        { mode: 'deterministic', seed, rowsPerEntity }
    );
}

/**
 * The rows of a generation run.
 *
 * @param request the parameters of `generate`
 * @returns the rows by entity set
 */
async function run(...request: Parameters<typeof generate>): Promise<Rows> {
    return (await generate(...request)).resources;
}

/**
 * The values of a property that no row of the referenced set holds.
 *
 * @param rows the referencing rows
 * @param property the referencing property
 * @param targets the referenced rows
 * @param referenced the referenced property
 * @returns the values that reference nothing
 */
function dangling(
    rows: ReadonlyArray<MockDataRow>,
    property: string,
    targets: ReadonlyArray<MockDataRow>,
    referenced: string
): JsonValue[] {
    const held = new Set(targets.map((row) => row[referenced]));
    return rows.map((row) => row[property]).filter((value) => value !== null && !held.has(value));
}

/**
 * Whether a value is a row.
 *
 * @param value the value
 * @returns true for a JSON object
 */
function isRow(value: JsonValue): value is MockDataRow {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

describe('rows added to a set whose semantic key only the last step can fill', () => {
    it.each([
        { parent: 'Budgets', key: 'BudgetUUID', semantic: 'BudgetForEdit', child: 'BudgetLines' },
        { parent: 'Voyages', key: 'VoyageUUID', semantic: 'VoyageForEdit', child: 'PortCalls' },
        { parent: 'Wards', key: 'WardUUID', semantic: 'WardForEdit', child: 'Beds' },
        { parent: 'Qabs', key: 'Zek', semantic: 'Wux', child: 'Rofs' }
    ])('keep every new row of $parent, with a semantic key of its own', async ({ parent, key, semantic, child }) => {
        // Given parents whose semantic keys are the ones a run would write next, under other keys
        const entities = {
            [parent]: `${guidKey(key)}${code(semantic, 10)}${semanticKey(semantic)}`,
            [child]: `${guidKey(`${child}ID`)}<Property Name="${key}" Type="Edm.Guid" Nullable="false"/>${referenceTo('Owner', parent, key, key)}`
        };
        const first = await run(entities);
        const second = await run(entities, first);
        const taken = second[parent].slice(ROWS_PER_RUN).map((row) => row[semantic]);
        const supplied = first[parent].map((row, index) => ({ ...row, [semantic]: taken[index] }));

        // When a run adds rows to them
        const result = await run(entities, { [parent]: supplied });

        // Then the set gains the requested rows, no two rows share a semantic key and every child has a parent
        expect(result[parent].slice(0, ROWS_PER_RUN)).toEqual(supplied);
        expect(result[parent]).toHaveLength(2 * ROWS_PER_RUN);
        expect(new Set(result[parent].map((row) => row[semantic])).size).toBe(2 * ROWS_PER_RUN);
        expect(result[child]).toHaveLength(ROWS_PER_RUN);
        expect(dangling(result[child], key, result[parent], key)).toEqual([]);
    });
});

describe('rows added to a set whose semantic key is the text of a listed code', () => {
    it.each([
        { parent: 'Shipments', member: 'Port', name: 'PortName', list: 'Ports', child: 'Containers' },
        { parent: 'Samples', member: 'Species', name: 'SpeciesName', list: 'SpeciesList', child: 'Readings' },
        { parent: 'Lessons', member: 'Room', name: 'RoomName', list: 'Rooms', child: 'Attendances' },
        { parent: 'Qabs', member: 'Wux', name: 'Vom', list: 'Tisks', child: 'Rofs' }
    ])('keep every new row of $parent, although the list has no unused text', async (names) => {
        // Given the rows of an earlier run, whose value help gains no more codes
        const { parent, member, name, list, child } = names;
        const entities = {
            [parent]: `${guidKey('ID')}${code(member, 6, textOf(name) + listedIn(list, member, 'Code'))}${code(name, 40)}${semanticKey(name)}`,
            [list]: `<Key><PropertyRef Name="Code"/></Key><Property Name="Code" Type="Edm.String" MaxLength="6" Nullable="false">${textOf('Text')}</Property>${code('Text', 40)}`,
            [child]: `${guidKey('ChildID')}<Property Name="OwnerID" Type="Edm.Guid" Nullable="false"/>${referenceTo('Owner', parent, 'OwnerID', 'ID')}`
        };
        const first = await run(entities);

        // When a run adds rows to them
        const result = await run(entities, first);

        // Then the new rows hold listed codes with their texts, and every child has a parent
        const texts = new Map(result[list].map((row) => [row.Code, row.Text]));
        expect(result[list]).toEqual(first[list]);
        expect(result[parent]).toHaveLength(2 * ROWS_PER_RUN);
        expect(result[parent].filter((row) => row[name] !== texts.get(row[member]))).toEqual([]);
        expect(result[child]).toHaveLength(2 * ROWS_PER_RUN);
        expect(dangling(result[child], 'OwnerID', result[parent], 'ID')).toEqual([]);
    });
});

describe('rows added to a hierarchy whose rows hold a semantic key a new row would take', () => {
    const mailbox = '<Annotation Term="com.sap.vocabularies.Communication.v1.IsEmailAddress"/>';

    it.each([
        { nodes: 'SalesOffices', semantic: 'OfficeMailbox', reference: 'HeadOfficeID' },
        { nodes: 'Laboratories', semantic: 'LaboratoryMailbox', reference: 'MainLaboratoryID' },
        { nodes: 'Associations', semantic: 'AssociationMailbox', reference: 'UmbrellaAssociationID' },
        { nodes: 'Qabs', semantic: 'Wux', reference: 'Zek' }
    ])('link the new $nodes to each other', async ({ nodes, semantic, reference }) => {
        // Given supplied rows under keys of their own, with the semantic keys a run gives two rows that have children
        const entities = {
            [nodes]: `${guidKey('ID')}${code(semantic, 80, mailbox)}<Property Name="${reference}" Type="Edm.Guid"/>${referenceTo('Superior', nodes, reference, 'ID')}${semanticKey(semantic)}`
        };
        const supplied = [
            { ID: '00000000-0000-4000-a000-000000000001', [reference]: null, [semantic]: 'first@example.com' },
            { ID: '00000000-0000-4000-a000-000000000002', [reference]: null, [semantic]: 'second@example.com' }
        ];
        const planned = (await run(entities, { [nodes]: supplied }))[nodes].slice(supplied.length);
        const taken = supplied.map((row, index) => ({ ...row, [semantic]: planned[index][semantic] }));

        // When a run adds rows to them
        const rows = (await run(entities, { [nodes]: taken }))[nodes];

        // Then the set gains the requested rows, and each but the first has another new row above it
        const added = rows.slice(taken.length);
        expect(rows.slice(0, taken.length)).toEqual(taken);
        expect(added).toHaveLength(ROWS_PER_RUN);
        expect(new Set(rows.map((row) => row[semantic])).size).toBe(rows.length);
        expect(dangling(added, reference, added, 'ID')).toEqual([]);
        expect(added.filter((row) => row[reference] === null)).toHaveLength(1);
    });
});

describe('a value help whose rows reference each other', () => {
    it.each([
        { list: 'Genres', reference: 'ParentGenreID', owner: 'Books', field: 'GenreID' },
        { list: 'CostCenterGroups', reference: 'SuperiorGroupID', owner: 'CostCenters', field: 'GroupID' },
        { list: 'Regions', reference: 'PartOfID', owner: 'Stations', field: 'RegionID' },
        { list: 'Qabs', reference: 'Wux', owner: 'Rofs', field: 'Zek' }
    ])('keeps its $list as supplied when a run adds $owner', async ({ list, reference, owner, field }) => {
        // Given the rows of an earlier run, with a hierarchy in a value help whose rows have translated texts
        const entities = {
            [list]: `<Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/><Property Name="${reference}" Type="Edm.Int32"/>${referenceTo('Superior', list, reference, 'ID')}${referenceTo('localized', `${list}_texts`, 'ID', 'ID')}`,
            [`${list}_texts`]: `<Key><PropertyRef Name="locale"/><PropertyRef Name="ID"/></Key><Property Name="locale" Type="Edm.String" MaxLength="14" Nullable="false"/><Property Name="ID" Type="Edm.Int32" Nullable="false"/>${code('name', 40)}`,
            [owner]: `${guidKey('Key')}<Property Name="${field}" Type="Edm.Int32">${listedIn(list, field, 'ID')}</Property>`
        };
        const first = await run(entities);

        // When a run adds rows to them
        const result = await run(entities, first);

        // Then the value help is as supplied and the other set gains rows that hold its values
        expect(result[list]).toEqual(first[list]);
        expect(result[owner]).toHaveLength(2 * ROWS_PER_RUN);
        expect(dangling(result[owner], field, result[list], 'ID')).toEqual([]);
    });
});

describe('rows added to sets that contain rows', () => {
    const containing = (type: string): string =>
        `<NavigationProperty Name="Set" Type="Collection(D.${type}Type)" ContainsTarget="true"/>`;
    const heldRows = (containers: ReadonlyArray<MockDataRow>): MockDataRow[] =>
        containers.flatMap(({ Set: held }) => (Array.isArray(held) ? held.filter(isRow) : []));

    it.each([
        { container: 'InvoicesInCurrency', contained: 'Invoice', member: 'Reference' },
        { container: 'BedsOnWard', contained: 'Bed', member: 'Note' },
        { container: 'RoutesInSeason', contained: 'Route', member: 'Remark' },
        { container: 'Qabs', contained: 'Zek', member: 'Wux' }
    ])('add new rows to the new $container, not those of the run before again', async (names) => {
        // Given the rows of an earlier run
        const { container, contained, member } = names;
        const type = `${CONTAINED}${contained}`;
        const entities = {
            [container]: `${guidKey('ContainerID')}${containing(type)}`,
            [type]: `${guidKey(`${contained}ID`)}${code(member, 40)}`
        };
        const first = await run(entities);

        // When a run adds rows to them
        const result = await run(entities, first);

        // Then no contained row has the key or the text of another one
        const rows = heldRows(result[container]);
        expect(rows).toHaveLength(2 * ROWS_PER_RUN);
        expect(new Set(rows.map((row) => row[`${contained}ID`])).size).toBe(2 * ROWS_PER_RUN);
        expect(new Set(rows.map((row) => row[member])).size).toBe(2 * ROWS_PER_RUN);
    });

    it.each([
        { container: 'InvoicesIncludingTax', contained: 'Invoice', owner: 'Reminders' },
        { container: 'BedsInUse', contained: 'Bed', owner: 'Admissions' },
        { container: 'RoutesOnSundays', contained: 'Route', owner: 'Departures' },
        { container: 'Qabs', contained: 'Zek', owner: 'Rofs' }
    ])('reference the rows $container hold when it can take no more', async ({ container, contained, owner }) => {
        // Given the rows of an earlier run, whose container set holds a row for each value of its key
        const type = `${CONTAINED}${contained}`;
        const entities = {
            [container]: `<Key><PropertyRef Name="Flag"/></Key><Property Name="Flag" Type="Edm.Boolean" Nullable="false"/>${containing(type)}`,
            [type]: guidKey(`${contained}ID`),
            [owner]: `${guidKey('OwnerID')}<Property Name="${contained}ID" Type="Edm.Guid" Nullable="false"/>${referenceTo('Target', `${type}`, `${contained}ID`, `${contained}ID`)}`
        };
        const first = await run(entities);

        // When a run adds rows to them
        const result = await run(entities, first);

        // Then the container set is as it was, and every new row references a row it holds
        expect(result[container]).toEqual(first[container]);
        expect(result[owner]).toHaveLength(2 * ROWS_PER_RUN);
        expect(dangling(result[owner], `${contained}ID`, heldRows(result[container]), `${contained}ID`)).toEqual([]);
    });

    it.each([
        { container: 'InvoicesIncludingTax', contained: 'Invoice', owner: 'Reminders' },
        { container: 'BedsInUse', contained: 'Bed', owner: 'Admissions' },
        { container: 'RoutesOnSundays', contained: 'Route', owner: 'Departures' },
        { container: 'Qabs', contained: 'Zek', owner: 'Rofs' }
    ])('reference nothing when $container hold no rows and take no more', async ({ container, contained, owner }) => {
        // Given a container set that holds a row for each value of its key, all without contained rows
        const type = `${CONTAINED}${contained}`;
        const entities = {
            [container]: `<Key><PropertyRef Name="Flag"/></Key><Property Name="Flag" Type="Edm.Boolean" Nullable="false"/>${containing(type)}`,
            [type]: guidKey(`${contained}ID`),
            [owner]: `${guidKey('OwnerID')}<Property Name="${contained}ID" Type="Edm.Guid"/>${referenceTo('Target', `${type}`, `${contained}ID`, `${contained}ID`)}`
        };
        const emptied = [
            { Flag: false, Set: [] },
            { Flag: true, Set: [] }
        ];

        // When a run adds rows that reference them
        const result = await run(entities, { [container]: emptied });

        // Then the container set is as it was, and the new rows reference no row
        expect(result[container]).toEqual(emptied);
        expect(result[owner].map((row) => row[`${contained}ID`])).toEqual(Array(ROWS_PER_RUN).fill(null));
    });
});

describe('rows added next to a value list that holds none of the new parents', () => {
    const REFERENCES = [
        { parent: 'Contracts', key: 'ContractID', child: 'Invoices', list: 'ContractHelps' },
        { parent: 'Wards', key: 'WardID', child: 'Patients', list: 'WardHelps' },
        { parent: 'Vessels', key: 'VesselID', child: 'Voyages', list: 'VesselHelps' },
        { parent: 'Qabs', key: 'Zek', child: 'Rofs', list: 'Wuxes' }
    ];
    const entitiesOf = ({ parent, key, child, list }: (typeof REFERENCES)[number]): Record<string, string> => ({
        [parent]: stringKey(key),
        [child]: `${guidKey('ID')}${code(key, 8, listedIn(list, key, 'Code'))}${referenceTo('Owner', parent, key, key)}`,
        [list]: stringKey('Code')
    });

    it.each(REFERENCES)('reference the $parent the list holds', async (names) => {
        // Given parents of an earlier run and a list that holds three of them
        const { parent, key, child, list } = names;
        const parents = (await run(entitiesOf(names)))[parent];
        const listed = parents.slice(0, 3).map((row) => ({ Code: row[key] }));

        // When a run adds parents and children
        const result = await run(entitiesOf(names), { [parent]: parents, [list]: listed });

        // Then both sets gain rows, and the children are spread over the listed parents
        expect(result[parent]).toHaveLength(2 * ROWS_PER_RUN);
        expect(result[child]).toHaveLength(ROWS_PER_RUN);
        expect(new Set(result[child].map((row) => row[key]))).toEqual(new Set(listed.map((row) => row.Code)));

        // And a further run spreads its children over them again
        const further = await run(entitiesOf(names), result);
        expect(further[child]).toHaveLength(2 * ROWS_PER_RUN);
        expect(new Set(further[child].slice(ROWS_PER_RUN).map((row) => row[key]))).toEqual(
            new Set(listed.map((row) => row.Code))
        );
    });

    it.each(REFERENCES)('keep every $child where the reference is their semantic key', async (names) => {
        // Given an earlier run and a list that holds three of its parents
        const { parent, key, child, list } = names;
        const entities = entitiesOf(names);
        entities[child] += semanticKey(key);
        const first = await run(entities);
        const listed = first[parent].slice(0, 3).map((row) => ({ Code: row[key] }));

        // When a run adds parents and children
        const result = await run(entities, { ...first, [list]: listed });

        // Then the children gain the requested rows, each with a semantic key of its own
        expect(result[child]).toHaveLength(2 * ROWS_PER_RUN);
        expect(new Set(result[child].map((row) => row[key])).size).toBe(2 * ROWS_PER_RUN);
    });

    it.each(REFERENCES)('reference new $parent where the list holds no parent at all', async (names) => {
        // Given parents of an earlier run and a list of other codes
        const { parent, key, child, list } = names;
        const parents = (await run(entitiesOf(names)))[parent];

        // When a run adds parents and children
        const result = await run(entitiesOf(names), { [parent]: parents, [list]: [{ Code: 'A1' }, { Code: 'B2' }] });

        // Then every child references a parent of its own, all of them new
        const added = result[parent].slice(ROWS_PER_RUN).map((row) => row[key]);
        expect(added).toHaveLength(ROWS_PER_RUN);
        expect(new Set(result[child].map((row) => row[key]))).toEqual(new Set(added));
    });
});

describe('rows added next to a value list that is asked for rows too', () => {
    it.each([
        { parent: 'Contracts', key: 'ContractID', child: 'Invoices', list: 'ContractHelps' },
        { parent: 'Wards', key: 'WardID', child: 'Patients', list: 'WardHelps' },
        { parent: 'Vessels', key: 'VesselID', child: 'Voyages', list: 'VesselHelps' },
        { parent: 'Qabs', key: 'Zek', child: 'Rofs', list: 'Wuxes' }
    ])('reference new $parent', async ({ parent, key, child, list }) => {
        // Given parents of an earlier run and a list that holds three of them
        const entities = {
            [parent]: stringKey(key),
            [child]: `${guidKey('ID')}${code(key, 8, listedIn(list, key, 'Code'))}${referenceTo('Owner', parent, key, key)}`,
            [list]: stringKey('Code')
        };
        const parents = (await run(entities))[parent];
        const listed = parents.slice(0, 3).map((row) => ({ Code: row[key] }));

        // When a run adds rows to every set, the list included
        const request = { [parent]: ROWS_PER_RUN, [child]: ROWS_PER_RUN, [list]: ROWS_PER_RUN };
        const result = await run(entities, { [parent]: parents, [list]: listed }, request);

        // Then the list gains rows, and every child references a new parent
        expect(result[list].length).toBeGreaterThan(listed.length);
        const added = result[parent].slice(ROWS_PER_RUN).map((row) => row[key]);
        expect(result[child]).toHaveLength(ROWS_PER_RUN);
        expect(result[child].map((row) => row[key]).filter((value) => !added.includes(value))).toEqual([]);
    });
});

describe('rows added to a set whose semantic key is the text of its key', () => {
    it.each([
        { set: 'Memos', key: 'MemoID', name: 'Memo' },
        { set: 'Moorings', key: 'MooringID', name: 'Mooring' },
        { set: 'Syllabuses', key: 'SyllabusID', name: 'Syllabus' },
        { set: 'Qabs', key: 'Zek', name: 'Wux' }
    ])('never repeat that of a row left in $set after others were deleted', async ({ set, key, name }) => {
        // Given the second and the fourth row of an earlier run
        const entities = {
            [set]: `<Key><PropertyRef Name="${key}"/></Key><Property Name="${key}" Type="Edm.String" MaxLength="10" Nullable="false">${textOf(name)}</Property>${code(name, 40)}${semanticKey(name)}`
        };
        const left = (await run(entities))[set].filter((_row, index) => index % 2 === 1);

        // When a run adds rows to them
        const rows = (await run(entities, { [set]: left }))[set];

        // Then the set gains the requested rows, and no two rows share a semantic key
        expect(rows.slice(0, left.length)).toEqual(left);
        expect(rows).toHaveLength(left.length + ROWS_PER_RUN);
        expect(new Set(rows.map((row) => row[name])).size).toBe(rows.length);
    });
});

describe('rows of a hierarchy, over three runs', () => {
    const HIERARCHIES = [
        { owners: 'CostCenterTrees', owner: 'TreeID', nodes: 'CostCenters', node: 'CenterID' },
        { owners: 'Buildings', owner: 'BuildingID', nodes: 'Rooms', node: 'RoomID' },
        { owners: 'Courses', owner: 'CourseID', nodes: 'Chapters', node: 'ChapterID' },
        { owners: 'Qabs', owner: 'Zek', nodes: 'Rofs', node: 'Wux' }
    ];
    // Nodes keyed by their owner and a number, whose parent is a node of the same owner
    const nodesOfOwners = ({ owners, owner, nodes, node }: (typeof HIERARCHIES)[number]): Record<string, string> => ({
        [owners]: stringKey(owner),
        [nodes]: `${stringKey(owner, node)}${code(`Parent${node}`, 8)}${referenceTo('Owner', owners, owner, owner)}${referenceTo('Superior', nodes, owner, owner, constraint(`Parent${node}`, node))}`
    });

    it.each(HIERARCHIES)('have a parent of the same $owner in $nodes, never themselves', async (names) => {
        // Given nodes of owners
        const { owners, owner, nodes, node } = names;
        const entities = nodesOfOwners(names);
        let rows: Rows = {};
        for (const turn of [1, 2, 3]) {
            // When a run adds an owner and more nodes than there are owners
            rows = await run(entities, rows, { [owners]: 1, [nodes]: ROWS_PER_RUN });

            // Then all are kept, each below an earlier node of its owner or at the top, and some have a parent
            const identity = rows[nodes].map((row) => JSON.stringify([row[owner], row[node]]));
            const above = rows[nodes].map((row) => row[`Parent${node}`]);
            const misplaced = rows[nodes].filter((row, index) => {
                const position = identity.indexOf(JSON.stringify([row[owner], above[index]]));
                return above[index] !== null && (position === -1 || position >= index);
            });
            expect(rows[nodes]).toHaveLength(turn * ROWS_PER_RUN);
            expect(misplaced).toEqual([]);
            expect(above.slice(-ROWS_PER_RUN).some((parent) => parent !== null)).toBe(true);
        }
    });

    it.each(HIERARCHIES)('are at the top of $nodes where each has a $owner of its own', async (names) => {
        // Given nodes of owners
        const { owner, nodes, node } = names;
        const entities = nodesOfOwners(names);

        // When two runs add as many owners as nodes
        const rows = (await run(entities, await run(entities)))[nodes];

        // Then no two nodes share an owner, so none has a parent, itself included
        expect(new Set(rows.map((row) => row[owner])).size).toBe(2 * ROWS_PER_RUN);
        expect(rows.map((row) => row[`Parent${node}`])).toEqual(Array(2 * ROWS_PER_RUN).fill(null));
    });

    it.each(HIERARCHIES)('have a parent in $nodes although the set has no key', async ({ nodes, node }) => {
        // Given nodes without a key that name their parent
        const entities = {
            [nodes]: `<Property Name="${node}" Type="Edm.String" MaxLength="8" Nullable="false"/>${code(`Parent${node}`, 8)}${referenceTo('Superior', nodes, `Parent${node}`, node)}`
        };
        let rows: Rows = {};
        for (const turn of [1, 2, 3]) {
            // When a run adds nodes
            rows = await run(entities, rows);

            // Then all are kept, and every parent is a node of the set
            expect(rows[nodes]).toHaveLength(turn * ROWS_PER_RUN);
            expect(dangling(rows[nodes], `Parent${node}`, rows[nodes], node)).toEqual([]);
            expect(rows[nodes].filter((row) => row[`Parent${node}`] === row[node])).toEqual([]);
        }
    });

    it.each([
        { set: 'Tariffs', id: 'TariffID', from: 'ValidityStartDate', to: 'ValidityEndDate' },
        { set: 'Prescriptions', id: 'PrescriptionID', from: 'StartDate', to: 'EndDate' },
        { set: 'Timetables', id: 'TimetableID', from: 'BeginDate', to: 'EndDate' },
        { set: 'Qabs', id: 'Zek', from: 'WuxStartDate', to: 'WuxEndDate' }
    ])('keep the dates that identify the parent of a row of $set', async ({ set, id, from, to }) => {
        // Given versions keyed by an identifier and their last day, which name the version before by both and its first day
        const day = (name: string): string => `<Property Name="${name}" Type="Edm.Date"/>`;
        const entities = {
            [set]: `<Key><PropertyRef Name="${id}"/><PropertyRef Name="${to}"/></Key><Property Name="${id}" Type="Edm.String" MaxLength="8" Nullable="false"/><Property Name="${to}" Type="Edm.Date" Nullable="false"/>${day(from)}${code(`Parent${id}`, 8)}${day(`Parent${to}`)}${day(`Parent${from}`)}${referenceTo('Superior', set, `Parent${id}`, id, constraint(`Parent${to}`, to))}`
        };
        for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
            // When versions are generated
            const rows = (await run(entities, {}, 10, seed))[set];

            // Then every version that names another one names a row of the set
            const held = new Set(rows.map((row) => JSON.stringify([row[id], row[to]])));
            const named = rows.filter((row) => row[`Parent${id}`] !== null);
            expect(rows).toHaveLength(10);
            expect(named.length).toBeGreaterThan(0);
            expect(named.filter((row) => !held.has(JSON.stringify([row[`Parent${id}`], row[`Parent${to}`]])))).toEqual(
                []
            );
        }
    });
});

describe('rows added next to a value-list file that is not complete', () => {
    const LISTS = [
        { owner: 'Repairs', field: 'Reason', list: 'Reasons' },
        { owner: 'Admissions', field: 'Triage', list: 'Triages' },
        { owner: 'Rentals', field: 'Damage', list: 'Damages' },
        { owner: 'Qabs', field: 'Zek', list: 'Rofs' }
    ];
    const listedEntities = (names: { owner: string; field: string; list: string }): Record<string, string> => ({
        [names.owner]: `${guidKey('ID')}${code(names.field, 4, textOf(`${names.field}Text`) + listedIn(names.list, names.field, 'Code'))}${code(`${names.field}Text`, 40)}`,
        [names.list]: `<Key><PropertyRef Name="Code"/></Key><Property Name="Code" Type="Edm.String" MaxLength="4" Nullable="false">${textOf('Name')}</Property>${code('Name', 40)}${code('Remark', 40)}`
    });

    it.each(LISTS)('give $owner the listed $field although rows leave out a column', async (names) => {
        // Given listed codes without a remark, one of them without a name
        const { owner, field, list } = names;
        const listed: MockDataRow[] = [{ Code: 'A1', Name: 'First' }, { Code: 'B2' }, { Code: 'C3', Name: 'Third' }];

        // When rows are generated next to them
        const result = await run(listedEntities(names), { [list]: listed });

        // Then the list is as supplied, and every row has a listed code, with its name where it has one
        const nameOf = new Map(listed.map((row) => [row.Code, row.Name]));
        expect(result[list]).toEqual(listed);
        expect(result[owner]).toHaveLength(ROWS_PER_RUN);
        expect(dangling(result[owner], field, listed, 'Code')).toEqual([]);
        expect(
            result[owner].filter(
                (row) => (nameOf.get(String(row[field])) ?? row[`${field}Text`]) !== row[`${field}Text`]
            )
        ).toEqual([]);
    });

    it.each(LISTS)('give $owner the generated $field when the file holds no rows', async (names) => {
        // Given a value list whose file is empty
        const { owner, field, list } = names;

        // When rows are generated
        const { resources, diagnostics } = await generate(listedEntities(names), { [list]: [] });

        // Then the list has rows, every row has one of their codes, and no conflict is reported
        expect(resources[list]).toHaveLength(ROWS_PER_RUN);
        expect(resources[owner]).toHaveLength(ROWS_PER_RUN);
        expect(dangling(resources[owner], field, resources[list], 'Code')).toEqual([]);
        expect(diagnostics.map(({ code }) => code)).not.toContain('SEMANTIC_DOMAIN_CONFLICT');
    });
});
