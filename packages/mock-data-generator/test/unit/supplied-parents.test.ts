import { generateServiceForTesting } from '../../src/index.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { ExistingMockData, MockDataRow } from '../../src/types.js';

/** A set of the test service: its keys, its other fields and its references by target set. */
interface TestSet {
    keys: ReadonlyArray<string>;
    fields?: ReadonlyArray<string>;
    references?: Readonly<Record<string, Readonly<Record<string, string>>>>;
    /** The longest value of a field, 12 characters if not given. */
    lengths?: Readonly<Record<string, number>>;
    /** Sets this one names without saying which fields belong together. */
    collections?: ReadonlyArray<string>;
    /** Fields that take their value from the same field of another set through a value list. */
    lists?: Readonly<Record<string, string>>;
    /** Whether the metadata does not say that the key is never empty, which services may leave out. */
    undeclaredKey?: boolean;
}

/**
 * The metadata of entity sets named like their types.
 *
 * @param sets the sets; a field ending in `No` is a number, any other a string
 * @returns the EDMX document
 */
function metadataOf(sets: Readonly<Record<string, TestSet>>): string {
    const types = Object.entries(sets).map(
        ([name, { keys, fields = [], references = {}, collections = [], lists = {}, lengths = {}, undeclaredKey }]) => {
            const property = (field: string): string => {
                const type = field.endsWith('No')
                    ? 'Type="Edm.Int32"'
                    : `Type="Edm.String" MaxLength="${lengths[field] ?? 12}"`;
                const list = lists[field];
                const annotation = list
                    ? `<Annotation Term="com.sap.vocabularies.Common.v1.ValueList"><Record><PropertyValue Property="CollectionPath" String="${list}"/><PropertyValue Property="Parameters"><Collection><Record Type="com.sap.vocabularies.Common.v1.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${field}"/><PropertyValue Property="ValueListProperty" String="${field}"/></Record></Collection></PropertyValue></Record></Annotation>`
                    : '';
                return `<Property Name="${field}" ${type} Nullable="${undeclaredKey === true || !keys.includes(field)}">${annotation}</Property>`;
            };
            const navigations = Object.entries(references).map(
                ([target, mappings]) =>
                    `<NavigationProperty Name="to_${target}" Type="Demo.${target}">${Object.entries(mappings)
                        .map(([from, to]) => `<ReferentialConstraint Property="${from}" ReferencedProperty="${to}"/>`)
                        .join('')}</NavigationProperty>`
            );
            navigations.push(
                ...collections.map(
                    (target) => `<NavigationProperty Name="to_${target}" Type="Collection(Demo.${target})"/>`
                )
            );
            return `<EntityType Name="${name}"><Key>${keys.map((key) => `<PropertyRef Name="${key}"/>`).join('')}</Key>${[...keys, ...fields].map(property).join('')}${navigations.join('')}</EntityType>`;
        }
    );
    const entitySets = Object.entries(sets).map(
        ([name, { references = {}, collections = [] }]) =>
            `<EntitySet Name="${name}" EntityType="Demo.${name}">${[...Object.keys(references), ...collections]
                .map((target) => `<NavigationPropertyBinding Path="to_${target}" Target="${target}"/>`)
                .join('')}</EntitySet>`
    );
    return `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">${types.join('')}<EntityContainer Name="C">${entitySets.join('')}</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
}

/**
 * Generate rows for every set of a service beside the rows the caller supplied.
 *
 * @param sets the sets of the service
 * @param supplied the supplied rows by entity set
 * @param seed the generation seed
 * @returns all rows by entity set
 */
async function generate(
    sets: Readonly<Record<string, TestSet>>,
    supplied: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    seed = 1
): Promise<Readonly<Record<string, ReadonlyArray<MockDataRow>>>> {
    const content = metadataOf(sets);
    const existingData = Object.fromEntries(
        Object.entries(supplied).map(([name, rows]): [string, ExistingMockData] => [
            name,
            { contributor: { present: false }, initialRows: { source: 'json', present: true, rows } }
        ])
    );
    const { resources } = await generateServiceForTesting(
        {
            metadata: { format: 'edmx', content },
            service: { urlPath: '/x', odataVersion: '4.0' },
            targets: parseEdmx(content).entities.map(({ entitySetName }) => ({
                name: entitySetName,
                kind: 'entity-set' as const
            })),
            existingData
        },
        { rowsPerEntity: 8, seed }
    );
    return resources;
}

/**
 * The values of some fields of rows, one text per row.
 *
 * @param rows the rows
 * @param fields the fields
 * @returns the texts
 */
function tuples(rows: ReadonlyArray<MockDataRow>, fields: ReadonlyArray<string>): string[] {
    return rows.map((row) => JSON.stringify(fields.map((field) => row[field])));
}

describe('rows whose parents the caller supplied in part', () => {
    it.each([
        { domain: 'travel', top: 'Trip', middle: 'Booking', bottom: 'Extra' },
        { domain: 'hospital', top: 'Ward', middle: 'Bed', bottom: 'Monitor' },
        { domain: 'warehouse', top: 'Aisle', middle: 'Rack', bottom: 'Pallet' },
        { domain: 'meaningless', top: 'Qa', middle: 'Qb', bottom: 'Qc' }
    ])('take a supplied parent where no new one fits ($domain)', async ({ top, middle, bottom }) => {
        // Given a list of middle rows the caller supplied, which gains no rows, and top rows, which do
        const [topKey, middleKey, bottomKey] = [`${top}ID`, `${middle}ID`, `${bottom}ID`];
        const sets = {
            [`${top}s`]: { keys: [topKey], fields: ['Note'] },
            [`${middle}s`]: { keys: [topKey, middleKey], references: { [`${top}s`]: { [topKey]: topKey } } },
            [`${bottom}s`]: {
                keys: [topKey, middleKey, bottomKey],
                references: {
                    [`${top}s`]: { [topKey]: topKey },
                    [`${middle}s`]: { [topKey]: topKey, [middleKey]: middleKey }
                }
            },
            Usages: { keys: ['UsageID'], fields: [middleKey], lists: { [middleKey]: `${middle}s` } }
        };
        const topRows = ['T1', 'T2', 'T3'].map((id) => ({ [topKey]: id, Note: null }));
        const middleRows = topRows.map((row, index) => ({ [topKey]: row[topKey], [middleKey]: `M${index}` }));
        // When rows are added
        const resources = await generate(sets, { [`${top}s`]: topRows, [`${middle}s`]: middleRows });
        // Then the bottom rows exist, and each belongs to a middle and a top row
        const rows = resources[`${bottom}s`];
        expect(rows).toHaveLength(8);
        const parents = tuples(resources[`${middle}s`], [topKey, middleKey]);
        expect(tuples(rows, [topKey, middleKey]).filter((parent) => !parents.includes(parent))).toEqual([]);
    });

    it.each([
        { domain: 'publishing', first: 'Articles', second: 'Layouts', site: 'Websites', other: 'Adverts' },
        { domain: 'automotive', first: 'Engines', second: 'Gearboxes', site: 'Vehicles', other: 'Chassis' },
        { domain: 'teaching', first: 'Courses', second: 'Exams', site: 'Schools', other: 'Clubs' },
        { domain: 'meaningless', first: 'Qb', second: 'Qc', site: 'Qz', other: 'Qa' },
        { domain: 'meaningless, other order', first: 'Qc', second: 'Qb', site: 'Qa', other: 'Qz' }
    ])('settle when two sets give each other a key part ($domain)', async ({ first, second, site, other }) => {
        // Given two sets that refer to each other by ID and revision, and a supplied row that shares the ID of the first
        const reference = { PartnerID: 'ID', RevisionNo: 'RevisionNo' };
        const sets = {
            [first]: {
                keys: ['ID', 'RevisionNo'],
                fields: ['PartnerID'],
                references: { [second]: reference },
                collections: [site]
            },
            [second]: { keys: ['ID', 'RevisionNo'], fields: ['PartnerID'], references: { [first]: reference } },
            [other]: { keys: ['ID'], collections: [site] },
            [site]: { keys: ['ID'] }
        };
        // When rows are added
        const resources = await generate(sets, { [site]: [{ ID: 'S1' }] });
        // Then every reference resolves in both directions
        for (const [from, to] of [
            [first, second],
            [second, first]
        ]) {
            const targets = tuples(resources[to], ['ID', 'RevisionNo']);
            const taken = tuples(resources[from], ['PartnerID', 'RevisionNo']);
            expect(taken.length).toBeGreaterThan(0);
            expect(taken.filter((target) => !targets.includes(target))).toEqual([]);
        }
    });
});

describe('rows whose parents have parents of their own', () => {
    // The key the parents share is a standard code, which each set draws in an order of its own.
    it.each([
        { domain: 'postal', child: 'Addresses', top: 'Country', middle: 'Region', part: 'County', sibling: 'City' },
        { domain: 'treasury', child: 'Accounts', top: 'Currency', middle: 'Market', part: 'Tariff', sibling: 'Bond' },
        { domain: 'publishing', child: 'Articles', top: 'Language', middle: 'Edition', part: 'Issue', sibling: 'Book' }
    ])('do not all take the parent that fits first ($domain)', async ({ child, top, middle, part, sibling }) => {
        // Given a set that comes before its parents by name, one of which takes its key from the other
        const lengths = { [top]: 3, [middle]: 3, [part]: 3 };
        const toMiddle = { [`Z${middle}s`]: { [top]: top, [middle]: middle } };
        const sets = {
            [child]: {
                keys: ['ID'],
                fields: [top, middle, part],
                references: { [`Y${part}s`]: { [top]: top, [middle]: middle, [part]: part }, ...toMiddle },
                lengths
            },
            [`${sibling}s`]: { keys: [top, middle], references: toMiddle, lengths },
            [`X${top}s`]: { keys: [top], lengths },
            [`Y${part}s`]: { keys: [top, middle, part], references: toMiddle, lengths: { ...lengths, [part]: 8 } },
            [`Z${middle}s`]: { keys: [top, middle], references: { [`X${top}s`]: { [top]: top } }, lengths }
        };
        // When rows are generated, with codes that come in another order for each seed
        const parentsTaken = await Promise.all(
            [1, 2, 3, 4, 5, 6].map(async (seed) => {
                const resources = await generate(sets, {}, seed);
                return new Set(tuples(resources[child], [top, middle, part])).size;
            })
        );
        // Then the rows spread over the parents
        expect(parentsTaken).toEqual([8, 8, 8, 8, 8, 8]);
    });
});

describe('rows whose optional references have no parent they agree on', () => {
    // Two lists the caller supplied, which gain no rows: a field that reads both finds no value they share.
    const usages = (lists: Readonly<Record<string, string>>): TestSet => ({
        keys: ['UsageID'],
        fields: Object.keys(lists),
        lists
    });
    const NAMES = [
        { domain: 'marketing', rows: 'Contacts', part: 'Product', owner: 'Brand', agent: 'Agents' },
        { domain: 'hospital', rows: 'Patients', part: 'Insurance', owner: 'Clinic', agent: 'Doctors' },
        { domain: 'library', rows: 'Loans', part: 'Shelf', owner: 'Branch', agent: 'Clerks' },
        { domain: 'meaningless', rows: 'Qr', part: 'Qp', owner: 'Qo', agent: 'Qg' }
    ];

    it.each(NAMES)('leave out only the reference that fits none ($domain)', async ({ rows, part, agent }) => {
        // Given a field that refers to two unrelated lists, and another reference whose parents are new rows
        const sets = {
            First: { keys: [part] },
            Second: { keys: [part] },
            [agent]: { keys: ['AgentID'] },
            [rows]: {
                keys: ['RowID'],
                fields: [part, 'AgentID'],
                references: {
                    First: { [part]: part },
                    Second: { [part]: part },
                    [agent]: { AgentID: 'AgentID' }
                }
            },
            FirstUsages: usages({ [part]: 'First' }),
            SecondUsages: usages({ [part]: 'Second' })
        };
        // When rows are generated beside both lists
        const resources = await generate(sets, {
            First: [{ [part]: 'A1' }, { [part]: 'A2' }],
            Second: [{ [part]: 'B1' }, { [part]: 'B2' }]
        });
        // Then every row asked for exists, refers to neither list, and keeps its other parent
        expect(resources[rows]).toHaveLength(8);
        expect(resources[rows].map((row) => row[part])).toEqual(Array.from({ length: 8 }, () => null));
        const agents = tuples(resources[agent], ['AgentID']);
        expect(tuples(resources[rows], ['AgentID']).filter((parent) => !agents.includes(parent))).toEqual([]);
    });

    it.each(NAMES)('keep the key part the reference shares with their owner ($domain)', async (names) => {
        // Given rows of an owner, and an optional parent kept by owner, whose list knows none of these owners
        const { rows, part, owner } = names;
        const sets = {
            Owners: { keys: [owner] },
            Parts: { keys: [owner, part] },
            [rows]: {
                keys: [owner, 'RowID'],
                fields: [part],
                references: { Owners: { [owner]: owner }, Parts: { [owner]: owner, [part]: part } }
            },
            OwnerUsages: usages({ [owner]: 'Owners' }),
            PartUsages: usages({ [part]: 'Parts' })
        };
        // When rows are generated beside both lists
        const resources = await generate(sets, {
            Owners: [{ [owner]: 'A1' }, { [owner]: 'A2' }],
            Parts: [
                { [owner]: 'B1', [part]: 'P1' },
                { [owner]: 'B2', [part]: 'P2' }
            ]
        });
        // Then every row asked for exists and has an owner, without the other parent
        expect(resources[rows]).toHaveLength(8);
        expect(new Set(resources[rows].map((row) => row[owner]))).toEqual(new Set(['A1', 'A2']));
        expect(resources[rows].map((row) => row[part])).toEqual(Array.from({ length: 8 }, () => null));
    });
});

describe('rows named by the codes of a value help the caller supplied', () => {
    const NAMES = [
        { domain: 'procurement', item: 'Order', party: 'Supplier' },
        { domain: 'hospital', item: 'Visit', party: 'Clinic' },
        { domain: 'library', item: 'Loan', party: 'Branch' },
        { domain: 'meaningless', item: 'Qa', party: 'Qb' }
    ];
    /**
     * Items that refer to a party by its code, which they choose from the value help `Choices`.
     *
     * @param names the names of the service
     * @param names.item the name of an item
     * @param names.party the name of a party
     * @returns the sets and the code
     */
    const partySets = ({ item, party }: (typeof NAMES)[number]): { sets: Record<string, TestSet>; code: string } => {
        const code = `${party}Code`;
        return {
            code,
            sets: {
                [`${item}s`]: {
                    keys: [`${item}ID`],
                    fields: [code],
                    references: { [`${party}s`]: { [code]: code } },
                    lists: { [code]: 'Choices' }
                },
                [`${party}s`]: { keys: [code], fields: ['Note'] },
                Choices: { keys: [code] }
            }
        };
    };

    it.each(NAMES)('exist for every code, and are the ones other rows refer to ($domain)', async (names) => {
        // Given a value help with codes no generator would draw
        const { sets, code } = partySets(names);
        const listed = ['Alpha1', 'Beta2', 'Gamma3'];
        // When the other sets are generated
        const resources = await generate(sets, { Choices: listed.map((value) => ({ [code]: value })) });
        // Then the parties hold those codes and further ones, and every item shows a code its value help offers
        const parties = resources[`${names.party}s`].map((row) => row[code]);
        expect(parties).toHaveLength(8);
        expect(new Set(parties).size).toBe(8);
        expect(parties).toEqual(expect.arrayContaining(listed));
        const chosen = resources[`${names.item}s`].map((row) => row[code]);
        expect(chosen).toHaveLength(8);
        expect(chosen.filter((value) => !listed.includes(String(value)))).toEqual([]);
        expect(new Set(chosen)).toEqual(new Set(listed));
    });

    it.each(NAMES)(
        'keep their keys apart where the value help holds codes of an earlier run ($domain)',
        async (names) => {
            // Given a value help that holds, in another order, some of the codes the parties would be given anyway
            const { sets, code } = partySets(names);
            const drawn = (await generate(sets, {}))[`${names.party}s`].map((row) => ({ [code]: row[code] }));
            const listed = [drawn[6], drawn[2], drawn[7], drawn[0]];
            // When the other sets are generated
            const resources = await generate(sets, { Choices: listed });
            // Then the parties are the same as before, those the value help offers first
            const parties = resources[`${names.party}s`].map((row) => row[code]);
            expect(new Set(parties.slice(0, 4))).toEqual(new Set(listed.map((row) => row[code])));
            expect(new Set(parties)).toEqual(new Set(drawn.map((row) => row[code])));
        }
    );

    describe.each(NAMES)('keep keys of their own ($domain)', (names) => {
        const { sets, code } = partySets(names);
        const [items, parties] = [`${names.item}s`, `${names.party}s`];
        const listOf = (...codes: ReadonlyArray<string | null>): MockDataRow[] =>
            codes.map((value) => ({ [code]: value }));
        const codesOf = (rows: ReadonlyArray<MockDataRow>): unknown[] => rows.map((row) => row[code]);

        it('for codes another value help of the same code lacks', async () => {
            // Given two value helps of the code that have one code in common
            const twice = {
                ...sets,
                Usages: { keys: ['UsageID'], fields: [code], lists: { [code]: 'Options' } },
                Options: { keys: [code] },
                [parties]: { ...sets[parties], lists: { [code]: 'Options' } }
            };
            const supplied = { Choices: listOf('Alpha1', 'Beta2'), Options: listOf('Delta4', 'Beta2') };
            // When the other sets are generated
            const resources = await generate(twice, supplied);
            // Then the parties hold the common code only, and no item is lost
            const held = codesOf(resources[parties]);
            expect(held).toContain('Beta2');
            expect(held).not.toContain('Alpha1');
            expect(held).not.toContain('Delta4');
            expect(resources[items]).toHaveLength(8);
        });

        it('for a code that does not fit, an empty cell and a last-resort value', async () => {
            // Given a value help whose codes are too long for a party, missing or the name of the field with a number
            const long = { ...sets, Choices: { ...sets.Choices, lengths: { [code]: 40 } } };
            const supplied = { Choices: listOf('A code longer than the key', `${code}_0`, null, 'Beta2') };
            // When the other sets are generated
            const resources = await generate(long, supplied);
            // Then the parties hold the one usable code first and codes of their own after it
            const held = codesOf(resources[parties]);
            expect(held).toHaveLength(8);
            expect(held.filter((value) => supplied.Choices.some((row) => row[code] === value))).toEqual(['Beta2']);
        });

        it('where they are added to supplied rows', async () => {
            // Given a party of the caller, and a value help that does not list it
            const supplied = { [parties]: [{ [code]: 'Own1', Note: null }], Choices: listOf('Alpha1', 'Beta2') };
            // When rows are added
            const resources = await generate(sets, supplied);
            // Then the supplied party stays first and every key is held once
            const held = codesOf(resources[parties]);
            expect(held[0]).toBe('Own1');
            expect(new Set(held).size).toBe(held.length);
            expect(resources[items]).toHaveLength(8);
        });

        it('where a value help holds several parts of their key together', async () => {
            // Given parties told apart by region and code, and a value help of whole keys
            const compound = {
                [items]: {
                    keys: [`${names.item}ID`],
                    fields: ['Region', code],
                    references: { [parties]: { Region: 'Region', [code]: code } },
                    lists: { [code]: 'Choices', Region: 'Regions' }
                },
                [parties]: { keys: ['Region', code], lists: { Region: 'Regions' } },
                Choices: { keys: ['Region', code], lists: { Region: 'Regions' } },
                Regions: { keys: ['Region'] }
            };
            const supplied = {
                Regions: ['North', 'South'].map((Region) => ({ Region })),
                Choices: [
                    { Region: 'South', [code]: 'Alpha1' },
                    { Region: 'North', [code]: 'Beta2' }
                ]
            };
            // When the other sets are generated
            const resources = await generate(compound, supplied);
            // Then no party holds a listed code in another region than the value help does, and no item is lost
            const listed = supplied.Choices.map((row) => row[code]);
            const parts = tuples(
                resources[parties].filter((row) => listed.includes(String(row[code]))),
                ['Region', code]
            );
            const choices = tuples(supplied.Choices, ['Region', code]);
            expect(parts.filter((part) => !choices.includes(part))).toEqual([]);
            expect(resources[items]).toHaveLength(8);
        });
    });

    it.each(NAMES)('exist where a listed row refers to no other one ($domain)', async ({ item, party }) => {
        // Given a value help whose rows refer to each other, the first to none
        const [code, above] = [`${party}Code`, `Upper${party}Code`];
        const sets = {
            [`${party}s`]: { keys: [code], fields: [above], references: { [`${party}s`]: { [above]: code } } },
            [`${item}s`]: { keys: [`${item}ID`], fields: [code], lists: { [code]: `${party}s` } },
            Details: { keys: [code], undeclaredKey: true, references: { [`${party}s`]: { [code]: code } } }
        };
        const listed = [
            { [code]: 'Alpha1', [above]: null },
            { [code]: 'Beta2', [above]: 'Alpha1' }
        ];
        // When the other sets are generated
        const resources = await generate(sets, { [`${party}s`]: listed });
        // Then no key is empty, and the supplied rows are unchanged
        expect(resources.Details.length).toBeGreaterThan(0);
        expect(resources.Details.map((row) => row[code]).filter((value) => value === null)).toEqual([]);
        expect(resources[`${party}s`]).toEqual(listed);
    });
});
