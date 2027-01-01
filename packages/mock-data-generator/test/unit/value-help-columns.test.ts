import { generateServiceForTesting } from '../../src/index.js';
import type { MockDataRow } from '../../src/types.js';

const COMMON = 'com.sap.vocabularies.Common.v1';

/** A field that its value list maps to two columns of the value help. */
interface Names {
    domain: string;
    /** The set of the field. */
    reader: string;
    /** The field. */
    field: string;
    /** The value help. */
    help: string;
    /** The key column of the value help. */
    key: string;
    /** The other column the field maps to. */
    other: string;
}

const DOMAINS: ReadonlyArray<Names> = [
    { domain: 'finance', reader: 'Payments', field: 'Ledger', help: 'Ledgers', key: 'LedgerNo', other: 'OldLedgerNo' },
    { domain: 'health', reader: 'Visits', field: 'Ward', help: 'Wards', key: 'WardCode', other: 'FormerWard' },
    { domain: 'library', reader: 'Loans', field: 'Shelf', help: 'Shelves', key: 'ShelfMark', other: 'EarlierMark' },
    { domain: 'meaningless', reader: 'Qas', field: 'Qb', help: 'Wus', key: 'Wx', other: 'Wy' }
];

/**
 * Generate a service whose reader maps its field to two columns of the value help.
 *
 * @param names the names of the service
 * @param names.reader the set of the field
 * @param names.field the field
 * @param names.help the value help
 * @param names.key the key column of the value help
 * @param mapped the parameters, as direction and column
 * @param columns the columns of the value help
 * @returns the rows by entity set
 */
async function generated(
    { reader, field, help, key }: Names,
    mapped: ReadonlyArray<readonly ['In' | 'Out' | 'InOut', string]>,
    columns: ReadonlyArray<string>
): Promise<Readonly<Record<string, ReadonlyArray<MockDataRow>>>> {
    const property = (name: string, annotations = ''): string =>
        `<Property Name="${name}" Type="Edm.String" MaxLength="10" Nullable="${name === 'ID' || name === key ? 'false' : 'true'}">${annotations}</Property>`;
    const parameters = mapped.map(
        ([direction, column]) =>
            `<Record Type="${COMMON}.ValueListParameter${direction}"><PropertyValue Property="LocalDataProperty" PropertyPath="${field}"/><PropertyValue Property="ValueListProperty" String="${column}"/></Record>`
    );
    const list = `<Annotation Term="${COMMON}.ValueList"><Record><PropertyValue Property="CollectionPath" String="${help}"/><PropertyValue Property="Parameters"><Collection>${parameters.join('')}</Collection></PropertyValue></Record></Annotation>`;
    const type = (name: string, keyName: string, body: string): string =>
        `<EntityType Name="${name}Type"><Key><PropertyRef Name="${keyName}"/></Key>${body}</EntityType>`;
    const content = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
${type(reader, 'ID', property('ID') + property(field, list))}
${type(help, key, columns.map((name) => property(name)).join(''))}
<EntityContainer Name="C">${[reader, help].map((name) => `<EntitySet Name="${name}" EntityType="Demo.${name}Type"/>`).join('')}</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
    const { resources } = await generateServiceForTesting(
        {
            metadata: { format: 'edmx', content },
            service: { urlPath: '/demo', odataVersion: '4.0' },
            targets: [reader, help].map((name) => ({ name, kind: 'entity-set' as const })),
            existingData: {}
        },
        { seed: 1, rowsPerEntity: 8 }
    );
    return resources;
}

describe('a field its value list maps to two columns', () => {
    it.each(DOMAINS)(
        'finds the row it was chosen from when one filters and the other is returned ($domain)',
        async (names) => {
            // Given a value list that filters by one column (In) and returns another (Out)
            const { reader, field, help, key, other } = names;
            const mapped = [
                ['In', other],
                ['Out', key]
            ] as const;
            // When the service is generated
            const resources = await generated(names, mapped, [key, other]);
            // Then every value is in a row that holds it in both columns, no row was added for that, and values vary
            const values = resources[reader].map((row) => row[field]);
            values.forEach((value) =>
                expect(resources[help].some((row) => row[key] === value && row[other] === value)).toBe(true)
            );
            expect(resources[help]).toHaveLength(8);
            expect(new Set(values).size).toBeGreaterThan(4);
        }
    );

    it.each(DOMAINS)('takes the first when the list returns both ($domain)', async (names) => {
        // Given a value list that returns two columns into the field
        const { reader, field, help, key, other } = names;
        const mapped = [
            ['InOut', key],
            ['InOut', other]
        ] as const;
        // When the service is generated
        const resources = await generated(names, mapped, [key, other]);
        // Then the field holds values of the first column, no row was added, and values vary
        const values = resources[reader].map((row) => row[field]);
        const listed = resources[help].map((row) => row[key]);
        values.forEach((value) => expect(listed).toContain(value));
        expect(listed).toHaveLength(8);
        expect(new Set(values).size).toBeGreaterThan(4);
    });

    it.each(DOMAINS)('takes the one of its own name before another ($domain)', async (names) => {
        // Given a value help with a column named like the field, which the list returns second
        const { reader, field, help, key } = names;
        const mapped = [
            ['InOut', key],
            ['InOut', field]
        ] as const;
        // When the service is generated
        const resources = await generated(names, mapped, [key, field]);
        // Then the field holds values of that column
        const listed = resources[help].map((row) => row[field]);
        resources[reader].forEach((row) => expect(listed).toContain(row[field]));
        expect(resources[help]).toHaveLength(8);
        expect(new Set(resources[reader].map((row) => row[field])).size).toBeGreaterThan(4);
    });
});
