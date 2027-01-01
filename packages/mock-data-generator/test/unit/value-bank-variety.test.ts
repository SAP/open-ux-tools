import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MockGenError } from '../../src/errors.js';
import { sha256Uint32 } from '../../src/hash.js';
import { packagedBanks, roleSamples } from '../../src/semantics/bank-store.js';
import { generateServiceForTesting } from '../../src/index.js';
import type { SchemaProperty } from '../../src/schema/graph.js';
import { entityRowDraw, sampleDomainSize, semanticRowContext, semanticValue } from '../../src/semantics/value-banks.js';

const metadata =
    `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="Order"><Key><PropertyRef Name="ID"/></Key>
<Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="Description" Type="Edm.String" MaxLength="60"/>
<Property Name="City" Type="Edm.String" MaxLength="40"/>
</EntityType>
<EntityType Name="CountryCode"><Key><PropertyRef Name="Country"/></Key>
<Property Name="Country" Type="Edm.String" MaxLength="3" Nullable="false"/>
</EntityType>
<EntityType Name="CurrencyCode"><Key><PropertyRef Name="Currency"/></Key>
<Property Name="Currency" Type="Edm.String" MaxLength="5" Nullable="false"/>
</EntityType>
<EntityContainer Name="Container">
<EntitySet Name="Orders" EntityType="Demo.Order"/>
<EntitySet Name="Countries" EntityType="Demo.CountryCode"/>
<EntitySet Name="Currencies" EntityType="Demo.CurrencyCode"/>
</EntityContainer>
</Schema></edmx:Dataservices></edmx:Edmx>`.replace('</edmx:Dataservices>', '</edmx:DataServices>');

async function generate(target: string) {
    return generateServiceForTesting(
        {
            metadata: { format: 'edmx', content: metadata },
            service: { urlPath: '/orders', odataVersion: '4.0' },
            targets: [{ name: target, kind: 'entity-set' }],
            existingData: {}
        },
        { mode: 'deterministic', seed: 5, rowsPerEntity: 10 }
    );
}

describe('value bank variety', () => {
    it('varies the descriptions a host supplies across rows instead of repeating the first one', () => {
        // Given a host sample set with its own descriptions
        const property = {
            name: 'Description',
            primitiveType: 'string',
            isKey: false,
            nullable: true,
            maxLength: 60
        } as SchemaProperty;
        const hostDataset = {
            ...packagedBanks().defaultSampleDataset,
            id: 'host-samples',
            descriptions: Array.from(
                { length: 12 },
                (_unused, index) => `Host description ${String.fromCodePoint(65 + index)}`
            )
        };

        // When ten rows draw a description
        const values = new Set(
            Array.from({ length: 10 }, (_unused, row) => {
                const hash = 1_000 + row * 7_919;
                return semanticValue('description', property, semanticRowContext(hash, hostDataset), hash, row);
            })
        );

        // Then they vary
        expect(values.size).toBeGreaterThanOrEqual(5);
    });

    it('writes no free text from the packaged sample set, whose texts fit no particular service', () => {
        // Given a description field and the packaged sample set
        const property = {
            name: 'Description',
            primitiveType: 'string',
            isKey: false,
            nullable: true,
            annotations: []
        } as SchemaProperty;

        // Then no narrative role takes a packaged text
        for (const role of ['description', 'long_text', 'notes', 'comment', 'remark']) {
            expect(semanticValue(role, property, semanticRowContext(1), 1, 0)).toBeUndefined();
        }
    });

    it('names products, equipment, sources and accounts only from the role samples a host supplies', () => {
        // Given a name field, the packaged sample set and a host sample set with product names
        const property = {
            name: 'Name',
            primitiveType: 'string',
            isKey: false,
            nullable: true,
            annotations: []
        } as SchemaProperty;
        const hostDataset = {
            ...packagedBanks().defaultSampleDataset,
            id: 'host-samples',
            roleSamples: { product_name: ['Host product'] }
        };

        // Then the packaged set names none of them: which ones a service has depends on its domain
        for (const role of ['product_name', 'equipment_name', 'source_name', 'account_description']) {
            expect(semanticValue(role, property, semanticRowContext(1), 1, 0)).toBeUndefined();
        }
        // And the host's samples are written
        expect(semanticValue('product_name', property, semanticRowContext(1, hostDataset), 1, 0)).toBe('Host product');
    });

    it('writes no value cut to the length of a field, since a cut value is another value', () => {
        // Given a one-character language field and a three-character organization field
        const field = (name: string, maxLength: number) =>
            ({
                name,
                primitiveType: 'string',
                isKey: false,
                nullable: true,
                maxLength,
                annotations: []
            }) as SchemaProperty;

        // Then no row writes a language code or an organization name cut to fit
        for (let row = 0; row < 20; row++) {
            const hash = 1_000 + row * 7_919;
            const context = semanticRowContext(hash);
            expect(semanticValue('language', field('Language', 1), context, hash, row)).toBeUndefined();
            expect(semanticValue('org_name', field('Company', 3), context, hash, row)).toBeUndefined();
        }
    });

    it('writes a GUID text of at most 32 hex digits into a wide field', () => {
        // Given a GUID text field declared far wider than a GUID
        const property = {
            name: 'Ref',
            primitiveType: 'string',
            isKey: false,
            nullable: true,
            maxLength: 1_000,
            annotations: []
        } as SchemaProperty;

        // When it is filled, then the value is one GUID's worth of hex digits
        expect(semanticValue('guid_text', property, semanticRowContext(1), 1, 0)).toMatch(/^[0-9A-F]{32}$/u);
    });

    it('fills ten rows of a country or currency code list without running out of codes', async () => {
        for (const target of ['Countries', 'Currencies']) {
            const result = await generate(target);
            expect(result.resources[target]).toHaveLength(10);
            expect(result.diagnostics.map(({ code }) => code)).not.toContain(
                'ROW_COUNT_REDUCED_UNSATISFIABLE_KEY_DOMAIN'
            );
        }
    });
});

describe('samples within one entity set', () => {
    const streetProperty = { name: 'Street', primitiveType: 'string', isKey: false, nullable: true } as SchemaProperty;

    function rowContexts(entitySetName: string, rowCount: number, seed = 1) {
        return Array.from({ length: rowCount }, (_unused, rowIndex) =>
            semanticRowContext(
                1_000 + rowIndex,
                undefined,
                undefined,
                undefined,
                entityRowDraw(seed, entitySetName, rowIndex)
            )
        );
    }

    it('takes every sample of a bank once before any repeats', () => {
        // Given as many rows of one entity set as each bank holds
        const dataset = packagedBanks().defaultSampleDataset;
        const banks = [
            ['first names', dataset.firstNames.length, (row: ReturnType<typeof semanticRowContext>) => row.givenName],
            ['last names', dataset.lastNames.length, (row: ReturnType<typeof semanticRowContext>) => row.familyName],
            [
                'organizations',
                dataset.organizations.length,
                (row: ReturnType<typeof semanticRowContext>) => row.organization
            ],
            [
                'locations',
                packagedBanks().locations.length,
                (row: ReturnType<typeof semanticRowContext>) => row.location.city
            ],
            [
                'streets',
                roleSamples('street_name')?.length ?? 0,
                (row: ReturnType<typeof semanticRowContext>) => row.streetName
            ]
        ] as const;

        for (const [bank, size, sample] of banks) {
            // When the rows draw their samples
            const values = rowContexts('Customers', size).map(sample);

            // Then no sample repeats
            expect({ bank, distinct: new Set(values).size }).toEqual({ bank, distinct: size });
        }
    });

    it('keeps full names distinct after the first names run out', () => {
        // Given many times as many rows as there are first names
        const rowCount = 20 * packagedBanks().defaultSampleDataset.firstNames.length;

        // When the rows draw their names
        const names = rowContexts('Customers', rowCount).map(
            ({ givenName, familyName }) => `${givenName} ${familyName}`
        );

        // Then every full name is new
        expect(new Set(names).size).toBe(rowCount);
    });

    it('draws a house number independently of the street', () => {
        // Given more rows than there are house numbers
        const rowCount = 600;
        const rows = rowContexts('Customers', rowCount);

        // When each row writes a street address from its own cell hash
        const addresses = rows.map((row, rowIndex) =>
            semanticValue(
                'street_address',
                streetProperty,
                row,
                sha256Uint32(`1:Customers:Street:${rowIndex}`),
                rowIndex
            )
        );

        // Then each address is on its row's street, and addresses are not limited to one street per house number
        expect(addresses.every((address, rowIndex) => String(address).endsWith(` ${rows[rowIndex].streetName}`))).toBe(
            true
        );
        expect(new Set(addresses).size).toBeGreaterThan(500);
    });

    it('orders the samples of each entity set and seed differently', () => {
        // Given two entity sets and two seeds
        const firstNames = (entitySetName: string, seed: number) =>
            rowContexts(entitySetName, 10, seed).map(({ givenName }) => givenName);

        // Then each draws its own sequence
        expect(firstNames('Customers', 1)).not.toEqual(firstNames('Suppliers', 1));
        expect(firstNames('Customers', 1)).not.toEqual(firstNames('Customers', 2));
        expect(firstNames('Customers', 1)).toEqual(firstNames('Customers', 1));
    });

    it('does not walk the bank in its stored order', () => {
        // Given ten rows of many entity sets
        const sortedColumns = Array.from({ length: 300 }, (_unused, set) =>
            rowContexts(`Set${set}`, 10).map(({ organization }) => organization)
        ).filter((names) => names.every((name, row) => row === 0 || names[row - 1] < name));

        // Then no set lists its organizations in sorted order
        expect(sortedColumns).toEqual([]);
    });

    it('draws a sample for a position below zero', () => {
        // Given a draw at a negative position
        const row = semanticRowContext(1, undefined, undefined, undefined, { scope: 7, position: -3 });

        // Then the row still has a name from the bank
        expect(packagedBanks().defaultSampleDataset.firstNames).toContain(row.givenName);
    });

    it('refuses a sample dataset whose names are empty', () => {
        // Given a dataset that skipped validation and holds no first names
        const dataset = { ...packagedBanks().defaultSampleDataset, firstNames: [] };

        // Then the row context cannot be built
        const build = () => semanticRowContext(1, dataset);
        expect(build).toThrow(MockGenError);
        expect(build).toThrow('The first-name samples are empty.');
    });

    it('repeats no name in ten generated rows of a service', async () => {
        // Given the travel service with its passengers and agencies
        const content = readFileSync(fileURLToPath(new URL('./travel-v2.metadata.xml', import.meta.url)), 'utf8');

        for (const seed of [1, 2, 3, 4, 5]) {
            // When ten rows of each are generated
            const result = await generateServiceForTesting(
                {
                    metadata: { format: 'edmx', content },
                    service: { urlPath: '/travel', odataVersion: '2.0' },
                    targets: [
                        { name: 'Passenger', kind: 'entity-set' },
                        { name: 'TravelAgency', kind: 'entity-set' }
                    ],
                    existingData: {}
                },
                { mode: 'deterministic', seed, rowsPerEntity: 10 }
            );

            // Then no column of a name repeats a value
            const columns = {
                Passenger: ['FirstName', 'LastName', 'EMailAddress'],
                TravelAgency: ['Name']
            };
            for (const [entitySet, names] of Object.entries(columns)) {
                const rows = result.resources[entitySet];
                expect(rows).toHaveLength(10);
                for (const name of names) {
                    const values = rows.map((row) => row[name]);
                    expect({ seed, entitySet, name, distinct: new Set(values).size }).toEqual({
                        seed,
                        entitySet,
                        name,
                        distinct: 10
                    });
                }
            }
        }
    });
});

describe('the sample domain of a role', () => {
    it('counts the packaged samples of a catalog role that fit the column', () => {
        // Given the packaged languages, each two letters long
        const languages = roleSamples('language') ?? [];

        // Then a column that holds them has as many values, and one too short for them has no sample domain
        expect(sampleDomainSize('language', { maxLength: 14 })).toBe(languages.length);
        expect(sampleDomainSize('language', { maxLength: 1 })).toBeUndefined();
    });

    it("counts a host dataset's samples of a role, and none for a role that does not draw samples", () => {
        // Given a host dataset with three samples of a role
        const dataset = { ...packagedBanks().defaultSampleDataset, roleSamples: { comment: ['Qa', 'Qb', 'Qc'] } };

        // Then the role has three values, and a role without samples has no sample domain
        expect(sampleDomainSize('comment', {}, dataset)).toBe(3);
        expect(sampleDomainSize('comment', {})).toBeUndefined();
        expect(sampleDomainSize(undefined, {})).toBeUndefined();
    });
});
