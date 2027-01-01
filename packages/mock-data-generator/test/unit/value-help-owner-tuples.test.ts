import { readFileSync } from 'node:fs';
import { generateServiceForTesting } from '../../src/index.js';
import type { MockDataRow, MockDataServiceRequest } from '../../src/types.js';

const METADATA = readFileSync(new URL('fixtures/value-help-tuples.metadata.xml', import.meta.url), 'utf8');

const request: MockDataServiceRequest = {
    metadata: { format: 'edmx', content: METADATA },
    service: { urlPath: '/bookings', odataVersion: '2.0' },
    targets: ['Bookings', 'CostCenters', 'CompanyCodes', 'ProfitCenters', 'ControllingAreas', 'Segments'].map(
        (name) => ({ name, kind: 'entity-set' })
    ),
    existingData: {}
};

const TERM = 'com.sap.vocabularies.Common.v1';
const valueList = (collection: string, parameters: string): string =>
    `<Annotation Term="${TERM}.ValueList"><Record><PropertyValue Property="CollectionPath" String="${collection}"/><PropertyValue Property="Parameters"><Collection>${parameters}</Collection></PropertyValue></Record></Annotation>`;
const parameter = (direction: string, local: string, valueListProperty: string): string =>
    `<Record Type="${TERM}.ValueListParameter${direction}"><PropertyValue Property="LocalDataProperty" PropertyPath="${local}"/><PropertyValue Property="ValueListProperty" String="${valueListProperty}"/></Record>`;
const text = (name: string, annotation = ''): string =>
    `<Property Name="${name}" Type="Edm.String" MaxLength="10" Nullable="false">${annotation}</Property>`;
const keyReference = (key: string): string => `<PropertyRef Name="${key}"/>`;
const entity = (name: string, keys: ReadonlyArray<string>, properties: string): string =>
    `<EntityType Name="${name}Type"><Key>${keys.map(keyReference).join('')}</Key>${properties}</EntityType>`;

/**
 * Generate ten rows of every entity set of a service, each set named after its entity type.
 *
 * @param entities the entity types by entity set name
 * @param supplied the rows the caller supplies, by entity set name; no rows are generated for these sets
 * @returns the rows by entity set
 */
async function generate(
    entities: Readonly<Record<string, string>>,
    supplied: Readonly<Record<string, readonly MockDataRow[]>> = {}
): Promise<Record<string, readonly MockDataRow[]>> {
    const sets = Object.keys(entities);
    const content = `<?xml version="1.0"?><edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="D">${Object.values(
        entities
    ).join('')}<EntityContainer Name="C">${sets
        .map((name) => `<EntitySet Name="${name}" EntityType="D.${name}Type"/>`)
        .join('')}</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
    const result = await generateServiceForTesting(
        {
            metadata: { format: 'edmx', content },
            service: { urlPath: '/service', odataVersion: '4.0' },
            targets: sets.filter((name) => !supplied[name]).map((name) => ({ name, kind: 'entity-set' })),
            existingData: Object.fromEntries(
                Object.entries(supplied).map(([name, rows]) => [
                    name,
                    { contributor: { present: false }, initialRows: { source: 'json', present: true, rows } }
                ])
            )
        },
        { mode: 'deterministic', seed: 1, rowsPerEntity: 10 }
    );
    return { ...result.resources };
}

describe('value-help rows added for the tuples of owner rows', () => {
    it('keep their tuple when the value help projects its own value lists', async () => {
        // Given bookings whose profit center, controlling area and segment a profit-center value help must hold,
        // and that value help reading its own segment from the segments
        // When ten rows of every entity set are generated
        const result = await generateServiceForTesting(request, { mode: 'deterministic', seed: 1, rowsPerEntity: 10 });

        // Then every booking finds its tuple in the value help
        const { Bookings: bookings, ProfitCenters: profitCenters } = result.resources;
        const tuple = (row: Record<string, unknown>, profitCenter: string): string =>
            JSON.stringify([row.ControllingArea, row[profitCenter], row.Segment]);
        const held = new Set(profitCenters.map((row) => tuple(row, 'ProfitCenter')));
        expect(bookings.filter((booking) => !held.has(tuple(booking, 'ProfitCenter')))).toEqual([]);

        // And the value help needs no row for them, as it has found its own segments before the bookings choose
        expect(profitCenters).toHaveLength(10);
    });

    it.each([
        { owner: 'Posting', scope: 'LedgerArea', code: 'InternalOrder', group: 'ControllingArea' },
        { owner: 'Admission', scope: 'Clinic', code: 'Ward', group: 'Building' },
        { owner: 'Enrolment', scope: 'Campus', code: 'Course', group: 'Faculty' },
        { owner: 'Qob', scope: 'Vat', code: 'Ruk', group: 'Zel' }
    ])('keep the $scope of the $owner although $code takes its $group from another list', async (names) => {
        // Given owners keyed by a scope that filters the codes, and codes whose scope has a value list of its own
        const { owner, scope, code, group } = names;
        const [owners, codes, groups] = [`${owner}s`, `${code}s`, `${group}s`];
        const service = {
            [owners]: entity(
                owners,
                ['No', scope],
                `<Property Name="No" Type="Edm.Int32" Nullable="false"/>${text(scope)}${text(
                    code,
                    valueList(codes, parameter('InOut', code, code) + parameter('In', scope, group))
                )}`
            ),
            [codes]: entity(
                codes,
                [code],
                text(code) + text(group, valueList(groups, parameter('InOut', group, group)))
            ),
            [groups]: entity(groups, [group], text(group))
        };

        // When ten rows of every entity set are generated
        const rows = await generate(service);

        // Then every owner finds its code and scope in the value help, and every code finds its group in its own
        const held = new Set(rows[codes].map((row) => JSON.stringify([row[code], row[group]])));
        expect(rows[owners].filter((row) => !held.has(JSON.stringify([row[code], row[scope]])))).toEqual([]);
        const listed = new Set(rows[groups].map((row) => row[group]));
        expect(rows[codes].filter((row) => !listed.has(row[group]))).toEqual([]);

        // And the value help holds its own rows and at most one more per owner, not again for a row whose tuple a
        // later pass rewrote
        // (it grows beyond its own rows, so the test exercises the rows added for owner tuples)
        expect(rows[codes].length).toBeGreaterThan(10);
        expect(rows[codes].length).toBeLessThanOrEqual(10 + rows[owners].length);
    });

    it.each([
        { owner: 'Job', first: 'Material', second: 'Product', code: 'Valuation', column: 'Item' },
        { owner: 'Visit', first: 'Nurse', second: 'Doctor', code: 'Shift', column: 'Person' },
        { owner: 'Match', first: 'Home', second: 'Guest', code: 'Kit', column: 'Team' },
        { owner: 'Qob', first: 'Vat', second: 'Zel', code: 'Ruk', column: 'Wom' }
    ])('are not added for a $owner whose $first and $second differ but share one column', async (names) => {
        // Given a value list that maps two fields to one column, each field with a value list of its own
        const { owner, first, second, code, column } = names;
        const [owners, codes, firsts, seconds] = [`${owner}s`, `${code}s`, `${first}s`, `${second}s`];
        const service = {
            [owners]: entity(
                owners,
                ['No'],
                `<Property Name="No" Type="Edm.Int32" Nullable="false"/>${text(
                    first,
                    valueList(firsts, parameter('InOut', first, first))
                )}${text(second, valueList(seconds, parameter('InOut', second, second)))}${text(
                    code,
                    valueList(
                        codes,
                        parameter('InOut', code, code) +
                            parameter('In', first, column) +
                            parameter('In', second, column)
                    )
                )}`
            ),
            [codes]: entity(codes, [code], text(code) + text(column)),
            [firsts]: entity(firsts, [first], text(first)),
            [seconds]: entity(seconds, [second], text(second))
        };

        // When ten rows of every entity set are generated
        const rows = await generate(service);

        // Then the value help, whose rows hold one value per column, keeps its own rows
        expect(rows[codes]).toHaveLength(10);
    });

    it.each([
        { listed: 'Account', short: 'ShortNumber', scope: 'Chart' },
        { listed: 'Patient', short: 'CardNumber', scope: 'Hospital' },
        { listed: 'Pupil', short: 'BadgeNumber', scope: 'School' },
        { listed: 'Qob', short: 'Vat', scope: 'Zel' }
    ])('hold the $listed in every column it maps to, so a $listed list that reads itself ends', async (names) => {
        // Given a value help that finds its key by a second column, and that reads its own rows for that key
        const { listed, short, scope } = names;
        const [helps, owners] = [`${listed}s`, `${listed}Texts`];
        const list = valueList(
            helps,
            parameter('In', listed, short) + parameter('Out', listed, listed) + parameter('InOut', scope, scope)
        );
        const service = {
            [helps]: entity(helps, [listed, scope], text(listed, list) + text(short) + text(scope)),
            [owners]: entity(owners, [listed, scope], text(listed, list) + text(scope))
        };

        // When ten rows of every entity set are generated
        const rows = await generate(service);

        // Then every other row finds its key and scope in both columns of the value help
        const held = new Set(rows[helps].map((row) => JSON.stringify([row[listed], row[short], row[scope]])));
        expect(rows[owners].filter((row) => !held.has(JSON.stringify([row[listed], row[listed], row[scope]])))).toEqual(
            []
        );

        // And the value help holds its own rows and one more per row that reads it
        expect(rows[helps].length).toBeLessThanOrEqual(10 + rows[owners].length);
    });
});

describe('owner rows of a value help whose texts are not decided yet', () => {
    const domains = [
        { owner: 'Dispute', code: 'Priority', label: 'PriorityName', column: 'Level', name: 'Remark' },
        { owner: 'Booking', code: 'FareClass', label: 'FareClassText', column: 'Class', name: 'ClassText' },
        { owner: 'Admission', code: 'Ward', label: 'WardName', column: 'WardKey', name: 'Title' },
        { owner: 'Qob', code: 'Ruk', label: 'Vat', column: 'Wom', name: 'Zel' }
    ];

    it.each([
        ...domains.map((names) => ({ ...names, by: 'text annotations' })),
        ...domains.map((names) => ({ ...names, by: 'an Out parameter' })),
        ...domains.map((names) => ({ ...names, by: 'an InOut parameter' }))
    ])('take different codes when the mandatory $label of a $owner comes with $code by $by', async (names) => {
        // Given a code whose value help lists it with a nullable text, and an owner whose own text is mandatory
        const { owner, code, label, column, name, by } = names;
        const [owners, codes] = [`${owner}s`, `${code}s`];
        const textOf = (path: string, declared: boolean): string =>
            declared ? `<Annotation Term="${TERM}.Text" Path="${path}"/>` : '';
        const direction = /\b(Out|InOut) parameter/u.exec(by)?.[1];
        const parameters = parameter('InOut', code, column) + (direction ? parameter(direction, label, name) : '');
        const service = {
            [owners]: entity(
                owners,
                ['No'],
                `<Property Name="No" Type="Edm.Int32" Nullable="false"/>${text(
                    code,
                    valueList(codes, parameters) + textOf(label, direction === undefined)
                )}<Property Name="${label}" Type="Edm.String" MaxLength="40" Nullable="false"/>`
            ),
            [codes]: entity(
                codes,
                [column],
                `${text(column, textOf(name, direction !== 'Out'))}<Property Name="${name}" Type="Edm.String" MaxLength="40"/>`
            )
        };

        // When ten rows of every entity set are generated
        const rows = await generate(service);

        // Then the owners spread over the listed codes, with the text listed for each, and no code is added for them
        const listed = new Map(rows[codes].map((row) => [row[column], row[name]]));
        expect(new Set(rows[owners].map((row) => row[code])).size).toBe(10);
        expect(rows[owners].filter((row) => !listed.has(row[code]) || listed.get(row[code]) !== row[label])).toEqual(
            []
        );
        expect(rows[codes]).toHaveLength(10);
    });
});

describe('a code whose value help lists it with a text of its own', () => {
    it.each([
        { owner: 'Allocation', code: 'ControllingArea', name: 'AreaName' },
        { owner: 'Transfer', code: 'Airport', name: 'City' },
        { owner: 'Referral', code: 'Clinic', name: 'Title' },
        { owner: 'Qob', code: 'Ruk', name: 'Zel' }
    ])('stays a listed $code although the $owner names the code as its own text', async ({ owner, code, name }) => {
        // Given an owner whose code declares itself as its text, where the value help declares another text
        const [owners, codes] = [`${owner}s`, `${code}s`];
        const textOf = (path: string): string => `<Annotation Term="${TERM}.Text" Path="${path}"/>`;
        const service = {
            [owners]: entity(
                owners,
                ['No'],
                `<Property Name="No" Type="Edm.Int32" Nullable="false"/>${text(
                    code,
                    valueList(codes, parameter('InOut', code, code)) + textOf(code)
                )}`
            ),
            [codes]: entity(
                codes,
                [code],
                `${text(code, textOf(name))}<Property Name="${name}" Type="Edm.String" MaxLength="40"/>`
            )
        };

        // When ten rows of every entity set are generated
        const rows = await generate(service);

        // Then the owners spread over the ten listed codes, and none holds the text of a code
        const listed = new Set(rows[codes].map((row) => row[code]));
        expect(new Set(rows[owners].map((row) => row[code])).size).toBe(10);
        expect(rows[owners].filter((row) => !listed.has(row[code]))).toEqual([]);
        expect(rows[codes]).toHaveLength(10);
    });

    it.each([
        { owner: 'Loan', code: 'Method', name: 'MethodName', description: 'MethodText' },
        { owner: 'Voyage', code: 'Vessel', name: 'VesselName', description: 'Title' },
        { owner: 'Diagnosis', code: 'Finding', name: 'FindingText', description: 'Meaning' },
        { owner: 'Qob', code: 'Ruk', name: 'Zel', description: 'Vim' }
    ])('gives a $owner the text of its $code although the value list names a missing column', async (names) => {
        // Given owners with a code and its text, and a value list that maps the text to a column the value help lacks
        const { owner, code, name, description } = names;
        const [owners, codes] = [`${owner}s`, `${code}s`];
        const letter = (annotation: string): string =>
            `<Property Name="${code}" Type="Edm.String" MaxLength="1" Nullable="false">${annotation}</Property>`;
        const nullableText = (field: string): string => `<Property Name="${field}" Type="Edm.String" MaxLength="40"/>`;
        const textOf = (path: string): string => `<Annotation Term="${TERM}.Text" Path="${path}"/>`;
        const service = {
            [owners]: entity(
                owners,
                ['No'],
                `<Property Name="No" Type="Edm.Int32" Nullable="false"/>${letter(
                    valueList(codes, parameter('InOut', code, code) + parameter('InOut', name, name)) + textOf(name)
                )}${nullableText(name)}`
            ),
            [codes]: entity(codes, [code], `${letter(textOf(description))}${nullableText(description)}`)
        };

        // When ten rows of every entity set are generated
        const rows = await generate(service);

        // Then every owner that holds a listed code holds the text the value help gives it
        const listed = new Map(rows[codes].map((row) => [row[code], row[description]]));
        const holders = rows[owners].filter((row) => listed.has(row[code]));
        expect(holders.length).toBeGreaterThan(0);
        expect(holders.map((row) => row[name])).toEqual(holders.map((row) => listed.get(row[code])));
        expect(holders.filter((row) => typeof row[name] !== 'string' || row[name] === '')).toEqual([]);
    });

    it.each([
        { owner: 'ChangeLog', code: 'ChangeType', scope: 'Locale', name: 'ChangeTypeText' },
        { owner: 'Voyage', code: 'Vessel', scope: 'Fleet', name: 'VesselName' },
        { owner: 'Diagnosis', code: 'Finding', scope: 'Catalog', name: 'Meaning' },
        { owner: 'Qob', code: 'Ruk', scope: 'Vat', name: 'Zel' }
    ])('lists every $code that keys a $owner although its semantic key is the text', async (names) => {
        // Given owners keyed by a code, and a value help whose semantic key is the text no tier has written yet
        const { owner, code, scope, name } = names;
        const [owners, codes] = [`${owner}s`, `${code}s`];
        const letter = (field: string, annotation = ''): string =>
            `<Property Name="${field}" Type="Edm.String" MaxLength="1" Nullable="false">${annotation}</Property>`;
        const service = {
            [owners]: entity(
                owners,
                ['No', code],
                `<Property Name="No" Type="Edm.Int32" Nullable="false"/>${letter(
                    code,
                    valueList(codes, parameter('InOut', code, code))
                )}`
            ),
            [codes]: entity(
                codes,
                [code, scope],
                `${letter(code, `<Annotation Term="${TERM}.Text" Path="${name}"/>`)}${letter(
                    scope
                )}<Property Name="${name}" Type="Edm.String" MaxLength="40"/><Annotation Term="${TERM}.SemanticKey"><Collection><PropertyPath>${name}</PropertyPath></Collection></Annotation>`
            )
        };

        // When ten rows of every entity set are generated
        const rows = await generate(service);

        // Then the value help lists the code of every owner, and no two of its codes share a text
        const listed = new Map(rows[codes].map((row) => [row[code], row[name]]));
        expect(rows[owners].filter((row) => !listed.has(row[code]))).toEqual([]);
        expect(new Set(listed.values()).size).toBe(listed.size);
        expect([...listed.values()].filter((value) => typeof value !== 'string' || value === '')).toEqual([]);
    });
});

describe('codes of a value help wider than the fields that read it', () => {
    const string = (name: string, length: number | undefined, annotation = ''): string =>
        `<Property Name="${name}" Type="Edm.String"${
            length === undefined ? '' : ` MaxLength="${length}"`
        } Nullable="false">${annotation}</Property>`;

    it.each([
        { owner: 'Job', code: 'StatusCode', width: 1, column: 'Status', columnWidth: 10 },
        { owner: 'Shipment', code: 'Carrier', width: 3, column: 'CarrierKey', columnWidth: undefined },
        { owner: 'Patient', code: 'Ward', width: 8, column: 'WardNumber', columnWidth: 10 },
        { owner: 'Qob', code: 'Ruk', width: 2, column: 'Wom', columnWidth: 12 }
    ])('fit the $width characters of the $code of a $owner', async ({ owner, code, width, column, columnWidth }) => {
        // Given a field whose value help declares a longer code than the field can hold
        const [owners, codes] = [`${owner}s`, `${column}Help`];
        const service = {
            [owners]: entity(
                owners,
                ['No'],
                `<Property Name="No" Type="Edm.Int32" Nullable="false"/>${string(
                    code,
                    width,
                    valueList(codes, parameter('InOut', code, column))
                )}`
            ),
            [codes]: entity(codes, [column], string(column, columnWidth))
        };

        // When ten rows of every entity set are generated
        const rows = await generate(service);

        // Then the owners spread over ten listed codes, and no code is added for them
        const listed = new Set(rows[codes].map((row) => row[column]));
        expect(new Set(rows[owners].map((row) => row[code])).size).toBe(10);
        expect(rows[owners].filter((row) => !listed.has(row[code]))).toEqual([]);
        expect(rows[codes]).toHaveLength(10);
    });
});

describe('a value help that takes one of its columns from another value help', () => {
    it.each([
        { owner: 'Order', code: 'WorkCenter', area: 'Plant' },
        { owner: 'Stay', code: 'Bed', area: 'Floor' },
        { owner: 'Lecture', code: 'Room', area: 'Site' },
        { owner: 'Qob', code: 'Ruk', area: 'Vat' }
    ])('offers every $owner a $code of its own, whichever set the metadata names first', async (names) => {
        // Given owners that choose a code with its area, and an area that has a value list of its own in both sets
        const { owner, code, area } = names;
        const [owners, codes, areas] = [`${owner}s`, `${code}s`, `${area}s`];
        const letter = (name: string, annotation = ''): string =>
            `<Property Name="${name}" Type="Edm.String" MaxLength="1" Nullable="false">${annotation}</Property>`;
        const listedArea = letter(area, valueList(areas, parameter('InOut', area, area)));
        const service = {
            [owners]: entity(
                owners,
                ['No'],
                `<Property Name="No" Type="Edm.Int32" Nullable="false"/>${text(
                    code,
                    valueList(codes, parameter('InOut', code, code) + parameter('InOut', area, area))
                )}${listedArea}`
            ),
            [codes]: entity(codes, [code], text(code) + listedArea),
            [areas]: entity(areas, [area], letter(area))
        };

        for (const sets of [Object.entries(service), Object.entries(service).reverse()]) {
            // When ten rows of every entity set are generated
            const rows = await generate(Object.fromEntries(sets));

            // Then no two owners share a code, and each finds its code with its area in the value help
            const listed = new Set(rows[codes].map((row) => JSON.stringify([row[code], row[area]])));
            expect(new Set(rows[owners].map((row) => row[code])).size).toBe(10);
            expect(rows[owners].filter((row) => !listed.has(JSON.stringify([row[code], row[area]])))).toEqual([]);
        }
    });
});

describe('value helps whose rows the caller supplies', () => {
    it.each([
        { owner: 'Posting', code: 'Company', group: 'Area', other: 'Center' },
        { owner: 'Admission', code: 'Ward', group: 'Building', other: 'Bed' },
        { owner: 'Enrolment', code: 'Course', group: 'Faculty', other: 'Tutor' },
        { owner: 'Qob', code: 'Ruk', group: 'Vat', other: 'Zel' }
    ])('give a $owner its $code, $group and $other from rows that belong together', async (names) => {
        // Given owners whose code and other code each belong to a group they share, with supplied rows for all lists
        const { owner, code, group, other } = names;
        const [owners, codes, groups, others] = [`${owner}s`, `${code}s`, `${group}s`, `${other}s`];
        const service = {
            [owners]: entity(
                owners,
                ['No'],
                `<Property Name="No" Type="Edm.Int32" Nullable="false"/>${text(
                    code,
                    valueList(
                        codes,
                        parameter('InOut', code, code) +
                            parameter('InOut', group, group) +
                            parameter('Out', `${code}Text`, `${code}Text`)
                    )
                )}${text(`${code}Text`)}${text(group, valueList(groups, parameter('InOut', group, group)))}${text(
                    other,
                    valueList(others, parameter('InOut', other, other) + parameter('In', group, group))
                )}`
            ),
            [codes]: entity(codes, [code], text(code) + text(group) + text(`${code}Text`)),
            [groups]: entity(groups, [group], text(group)),
            [others]: entity(others, [other], text(other) + text(group))
        };
        const groupIds = ['G1', 'G2', 'G3'];
        const supplied = {
            [codes]: [1, 2, 3, 4, 5, 6].map((no) => ({
                [code]: `C${no}`,
                [group]: groupIds[no % 3],
                [`${code}Text`]: `Name ${no}`
            })),
            [groups]: groupIds.map((id) => ({ [group]: id })),
            [others]: [1, 2, 3, 4, 5, 6].map((no) => ({ [other]: `O${no}`, [group]: groupIds[(no + 1) % 3] }))
        };

        // When ten owner rows are generated next to them
        const rows = (await generate(service, supplied))[owners];

        // Then each owner row holds one row of every value help as a whole
        const tuples = (list: readonly MockDataRow[], fields: readonly string[]): string[] =>
            list.map((row) => JSON.stringify(fields.map((field) => row[field])));
        const listedCodes = tuples(supplied[codes], [code, group, `${code}Text`]);
        const listedOthers = tuples(supplied[others], [other, group]);
        expect(rows).toHaveLength(10);
        expect(tuples(rows, [code, group, `${code}Text`]).filter((tuple) => !listedCodes.includes(tuple))).toEqual([]);
        expect(tuples(rows, [other, group]).filter((tuple) => !listedOthers.includes(tuple))).toEqual([]);

        // And the owner rows take different codes and groups
        expect(new Set(rows.map((row) => row[group])).size).toBe(3);
        expect(new Set(rows.map((row) => row[code])).size).toBeGreaterThan(3);
    });
});

describe('a value list that names a column its value help does not have', () => {
    it.each([
        { owner: 'Settlement', code: 'OrderNo', area: 'ControllingArea', direction: 'In' },
        { owner: 'Admission', code: 'Ward', area: 'Clinic', direction: 'InOut' },
        { owner: 'Loan', code: 'Shelf', area: 'Branch', direction: 'In' },
        { owner: 'Qob', code: 'Ruk', area: 'Vat', direction: 'InOut' }
    ])('still offers every $code of a $owner', async ({ owner, code, area, direction }) => {
        // Given a code chosen from a value help that is also to be filtered by an area it does not hold
        const [owners, codes] = [`${owner}s`, `${code}s`];
        const parameters = parameter('InOut', code, code) + parameter(direction, area, area);
        const service = {
            [owners]: entity(
                owners,
                ['No'],
                `<Property Name="No" Type="Edm.Int32" Nullable="false"/>${text(code, valueList(codes, parameters))}${text(area)}`
            ),
            [codes]: entity(codes, [code], text(code))
        };

        // When ten rows of every entity set are generated
        const rows = await generate(service);

        // Then every owner shows a code of the value help, which needs no further rows, and keeps an area
        const listed = rows[codes].map((row) => row[code]);
        expect(rows[owners]).toHaveLength(10);
        expect(rows[owners].filter((row) => !listed.includes(row[code]))).toEqual([]);
        expect(rows[codes]).toHaveLength(10);
        expect(rows[owners].filter((row) => !row[area])).toEqual([]);
    });

    it.each([
        { owner: 'Settlement', code: 'OrderNo', label: 'OrderName', column: 'Order', name: 'Title' },
        { owner: 'Admission', code: 'Ward', label: 'WardName', column: 'Unit', name: 'Name' },
        { owner: 'Loan', code: 'Shelf', label: 'ShelfText', column: 'Place', name: 'Text' },
        { owner: 'Qob', code: 'Ruk', label: 'Vat', column: 'Wom', name: 'Zel' }
    ])('gives a $code of a $owner one $label although it lacks the code', async (names) => {
        // Given a value help without the column of the code, and few codes, so that several owners share one
        const { owner, code, label, column, name } = names;
        const [owners, codes] = [`${owner}s`, `${code}s`];
        const parameters = parameter('InOut', code, code) + parameter('Out', label, name);
        const service = {
            [owners]: entity(
                owners,
                ['No'],
                `<Property Name="No" Type="Edm.Int32" Nullable="false"/><Property Name="${code}" Type="Edm.Boolean" Nullable="false">${valueList(codes, parameters)}<Annotation Term="${TERM}.Text" Path="${label}"/></Property><Property Name="${label}" Type="Edm.String" MaxLength="40"/>`
            ),
            [codes]: entity(
                codes,
                [column],
                `${text(column, `<Annotation Term="${TERM}.Text" Path="${name}"/>`)}<Property Name="${name}" Type="Edm.String" MaxLength="40"/>`
            )
        };

        // When ten rows of every entity set are generated
        const rows = await generate(service);

        // Then no code shows the texts of several value-help rows
        const listed = new Set(rows[codes].map((row) => row[name]));
        expect(rows[owners].filter((row) => listed.has(row[label]))).toEqual([]);
    });
});
