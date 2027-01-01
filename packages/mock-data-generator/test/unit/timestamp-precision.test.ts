import { generateServiceForTesting } from '../../src/index.js';
import { instantJson } from '../../src/spec/odata.js';
import type { MockDataRow } from '../../src/types.js';

/** An OData V4 timestamp of precision 0, the only form the UI5 V4 model reads for a field without a precision. */
const WHOLE_SECONDS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/u;

/**
 * Rows of one entity set with a created and a changed timestamp.
 *
 * @param type the entity type, also the entity set
 * @param fields the names of the two timestamps
 * @param precision the `Precision` attribute of both, if any
 * @returns the generated rows
 */
async function timestampRows(
    type: string,
    fields: readonly [string, string],
    precision = ''
): Promise<ReadonlyArray<MockDataRow>> {
    const properties = fields
        .map((name) => `<Property Name="${name}" Type="Edm.DateTimeOffset" ${precision}/>`)
        .join('');
    const content = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="${type}"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>${properties}</EntityType>
<EntityContainer Name="Container"><EntitySet Name="${type}" EntityType="Demo.${type}"/></EntityContainer>
</Schema></edmx:DataServices></edmx:Edmx>`;
    const result = await generateServiceForTesting(
        {
            metadata: { format: 'edmx', content },
            service: { urlPath: '/demo', odataVersion: '4.0' },
            targets: [{ name: type, kind: 'entity-set' }],
            existingData: {}
        },
        { seed: 4, rowsPerEntity: 8 }
    );
    return result.resources[type];
}

const DOMAINS = [
    ['a clinic', 'Visit', ['CreatedAt', 'LastChangedAt']],
    ['a library', 'Loan', ['CreationDateTime', 'LastChangeDateTime']],
    ['a harbour', 'Berth', ['ArrivalDateTime', 'DepartureDateTime']],
    ['meaningless names', 'Xa', ['Qv', 'Rw']]
] as const;

describe('fractional seconds of timestamps', () => {
    it.each(DOMAINS)('are left out where the field declares no precision, in %s', async (_domain, type, fields) => {
        // Given two timestamps without a precision, which OData V4 reads as precision 0
        // When rows are generated
        const rows = await timestampRows(type, fields);

        // Then every timestamp holds whole seconds
        const values = rows.flatMap((row) => fields.map((name) => String(row[name])));
        expect(values.filter((value) => !WHOLE_SECONDS.test(value))).toEqual([]);
    });

    it.each(DOMAINS)('do not change which instants are drawn, in %s', async (_domain, type, fields) => {
        // Given the same timestamps without and with a precision
        const instants = (rows: ReadonlyArray<MockDataRow>): number[] =>
            rows.flatMap((row) => fields.map((name) => Date.parse(String(row[name]))));

        // Then both hold the same instants
        expect(instants(await timestampRows(type, fields))).toEqual(
            instants(await timestampRows(type, fields, 'Precision="7"'))
        );
    });

    it('are left out of cds.DateTime and kept in cds.Timestamp', async () => {
        const content = JSON.stringify({
            definitions: {
                Demo: { kind: 'service' },
                'Demo.Loan': {
                    kind: 'entity',
                    elements: {
                        ID: { type: 'cds.Integer', key: true },
                        createdAt: { type: 'cds.DateTime' },
                        modifiedAt: { type: 'cds.Timestamp' }
                    }
                }
            }
        });
        const result = await generateServiceForTesting(
            {
                metadata: { format: 'csn', content },
                service: { urlPath: '/demo', odataVersion: '4.0' },
                targets: [{ name: 'Loan', kind: 'entity-set' }],
                existingData: {}
            },
            { seed: 4, rowsPerEntity: 4 }
        );
        for (const row of result.resources.Loan) {
            expect(row.createdAt).toMatch(WHOLE_SECONDS);
            expect(row.modifiedAt).toMatch(/T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u);
        }
    });
});

describe('instantJson', () => {
    const instant = new Date('2024-03-01T10:20:30.456Z');

    it.each([
        ['a date', { primitiveType: 'date', declaredType: 'Edm.Date' }, '2024-03-01'],
        [
            'no precision',
            { primitiveType: 'datetimeoffset', declaredType: 'Edm.DateTimeOffset' },
            '2024-03-01T10:20:30Z'
        ],
        [
            'precision 2',
            { primitiveType: 'datetimeoffset', declaredType: 'Edm.DateTimeOffset', precision: 2 },
            '2024-03-01T10:20:30.45Z'
        ],
        [
            'precision 7',
            { primitiveType: 'datetimeoffset', declaredType: 'Edm.DateTimeOffset', precision: 7 },
            '2024-03-01T10:20:30.456Z'
        ],
        [
            'a V2 date-time',
            { primitiveType: 'datetime', declaredType: 'Edm.DateTime', precision: 0 },
            '2024-03-01T10:20:30.456Z'
        ],
        ['a CAP date-time', { primitiveType: 'datetime' }, '2024-03-01T10:20:30Z'],
        ['a CAP timestamp', { primitiveType: 'datetimeoffset' }, '2024-03-01T10:20:30.456Z']
    ] as const)('writes %s', (_form, property, expected) => {
        expect(instantJson(property, instant)).toBe(expected);
    });
});
