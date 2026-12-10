import { propertyValueIsValid } from '../../src/generation/constraints.js';
import { generateServiceForTesting } from '../../src/index.js';
import type { SftGenerator } from '../../src/types.js';
import type { SchemaProperty } from '../../src/schema/graph.js';

const finiteCsn = JSON.stringify({
    definitions: {
        'Demo.Status': { kind: 'type', type: 'cds.String', enum: { Open: { val: 'O' }, Closed: { val: 'C' } } },
        'Demo.Finite': {
            kind: 'entity',
            elements: {
                status: { key: true, type: 'Demo.Status', notNull: true },
                active: { key: true, type: 'cds.Boolean', notNull: true },
                ratio: { type: 'cds.Decimal', precision: 3, scale: 2, notNull: true }
            }
        }
    }
});

describe('whole-service constraints', () => {
    test('reduces an unsatisfiable finite composite-key domain and emits only unique valid rows', async () => {
        const result = await generateServiceForTesting(
            {
                metadata: { format: 'csn', content: finiteCsn },
                service: { urlPath: '/finite', odataVersion: '4.0' },
                targets: [{ name: 'Finite', kind: 'entity-set' }],
                existingData: {}
            },
            { rowsPerEntity: 10, seed: 9 }
        );

        expect(result.resources.Finite).toHaveLength(4);
        expect(new Set(result.resources.Finite?.map((row) => `${row.status}:${row.active}`))).toHaveProperty('size', 4);
        expect(
            result.resources.Finite?.every((row) => typeof row.ratio === 'number' && Math.abs(row.ratio as number) < 10)
        ).toBe(true);
        expect(result.diagnostics).toContainEqual(
            expect.objectContaining({
                code: 'ROW_COUNT_REDUCED_UNSATISFIABLE_KEY_DOMAIN',
                target: 'Finite'
            })
        );
    });

    test('rejects off-enum SFT values through the shared constraint validation path', async () => {
        const sft: SftGenerator = {
            fingerprint: 'sft-test',
            generate: jest.fn(async () => ({
                rows: [{ opaqueState: 'NOT_ALLOWED' }, { opaqueState: 'ALSO_BAD' }]
            }))
        };
        const csn = JSON.stringify({
            definitions: {
                'Demo.Status': {
                    kind: 'type',
                    type: 'cds.String',
                    enum: { Open: { val: 'O' }, Closed: { val: 'C' } }
                },
                'Demo.Record': {
                    kind: 'entity',
                    elements: {
                        ID: { key: true, type: 'cds.Integer', notNull: true },
                        opaqueState: { type: 'Demo.Status', notNull: true }
                    }
                }
            }
        });

        const result = await generateServiceForTesting(
            {
                metadata: { format: 'csn', content: csn },
                service: { urlPath: '/records', odataVersion: '4.0' },
                targets: [{ name: 'Record', kind: 'entity-set' }],
                existingData: {}
            },
            { rowsPerEntity: 2 },
            { sft }
        );

        expect(result.resources.Record?.map((row) => row.opaqueState)).toEqual(['O', 'C']);
    });

    test('rejects calendar-invalid date and timestamp SFT values', async () => {
        const sft: SftGenerator = {
            fingerprint: 'sft-calendar-test',
            generate: jest.fn(async () => ({
                rows: [{ businessDate: '2024-02-31', changedAt: '2024-02-31T10:00:00Z' }]
            }))
        };
        const csn = JSON.stringify({
            definitions: {
                'Demo.Record': {
                    kind: 'entity',
                    elements: {
                        ID: { key: true, type: 'cds.Integer', notNull: true },
                        businessDate: { type: 'cds.Date', notNull: true },
                        changedAt: { type: 'cds.Timestamp', notNull: true }
                    }
                }
            }
        });

        const result = await generateServiceForTesting(
            {
                metadata: { format: 'csn', content: csn },
                service: { urlPath: '/records', odataVersion: '4.0' },
                targets: [{ name: 'Record', kind: 'entity-set' }],
                existingData: {}
            },
            { rowsPerEntity: 1 },
            { sft }
        );

        expect(result.resources.Record?.[0].businessDate).not.toBe('2024-02-31');
        expect(result.resources.Record?.[0].changedAt).not.toBe('2024-02-31T10:00:00Z');
    });

    test('requires an explicit timezone for DateTimeOffset but not DateTime', () => {
        const base: Omit<SchemaProperty, 'primitiveType'> = {
            name: 'ChangedAt',
            nullable: false,
            isKey: false,
            annotations: []
        };

        expect(propertyValueIsValid({ ...base, primitiveType: 'datetime' }, '2026-09-04T12:00:00')).toBe(true);
        expect(propertyValueIsValid({ ...base, primitiveType: 'datetimeoffset' }, '2026-09-04T12:00:00')).toBe(false);
        expect(propertyValueIsValid({ ...base, primitiveType: 'datetimeoffset' }, '2026-09-04T12:00:00Z')).toBe(true);
        expect(propertyValueIsValid({ ...base, primitiveType: 'datetimeoffset' }, '2026-09-04T12:00:00+05:30')).toBe(
            true
        );
    });

    test('preserves unsigned-byte bounds for validation, values, and key cardinality', async () => {
        const byteProperty: SchemaProperty = {
            name: 'ByteValue',
            primitiveType: 'int',
            nullable: false,
            isKey: false,
            numericMinimum: 0,
            numericMaximum: 255,
            annotations: []
        };
        expect(propertyValueIsValid(byteProperty, -1)).toBe(false);
        expect(propertyValueIsValid(byteProperty, 0)).toBe(true);
        expect(propertyValueIsValid(byteProperty, 255)).toBe(true);
        expect(propertyValueIsValid(byteProperty, 256)).toBe(false);

        const result = await generateServiceForTesting(
            {
                metadata: {
                    format: 'csn',
                    content: JSON.stringify({
                        definitions: {
                            'Demo.ByteRecord': {
                                kind: 'entity',
                                elements: {
                                    ID: { key: true, notNull: true, type: 'cds.UInt8' },
                                    OpaqueValue: { type: 'cds.UInt8' }
                                }
                            }
                        }
                    })
                },
                service: { urlPath: '/byte-records', odataVersion: '4.0' },
                targets: [{ name: 'ByteRecord', kind: 'entity-set' }],
                existingData: {}
            },
            { rowsPerEntity: 300, seed: 91 }
        );

        expect(result.resources.ByteRecord).toHaveLength(255);
        expect(result.resources.ByteRecord.every(({ ID }) => Number(ID) >= 1 && Number(ID) <= 255)).toBe(true);
        expect(result.resources.ByteRecord.every(({ OpaqueValue }) => Number(OpaqueValue) <= 255)).toBe(true);
        expect(result.diagnostics).toContainEqual(
            expect.objectContaining({ code: 'ROW_COUNT_REDUCED_UNSATISFIABLE_KEY_DOMAIN', target: 'ByteRecord' })
        );
    });

    test.each([
        ['date', { type: 'cds.Date' }],
        ['datetimeoffset', { type: 'cds.Timestamp' }],
        ['time', { type: 'cds.Time' }],
        ['decimal', { type: 'cds.Decimal', precision: 4, scale: 2 }],
        ['binary', { type: 'cds.Binary', length: 8 }],
        ['unbounded string', { type: 'cds.String' }]
    ])('emits 1000 unique valid %s keys', async (_label, keyDefinition) => {
        const result = await generateServiceForTesting(
            {
                metadata: {
                    format: 'csn',
                    content: JSON.stringify({
                        definitions: {
                            'Demo.Record': {
                                kind: 'entity',
                                elements: {
                                    ID: { key: true, notNull: true, ...keyDefinition },
                                    value: { type: 'cds.String', length: 20 }
                                }
                            }
                        }
                    })
                },
                service: { urlPath: '/records', odataVersion: '4.0' },
                targets: [{ name: 'Record', kind: 'entity-set' }],
                existingData: {}
            },
            { rowsPerEntity: 1_000, seed: 91 }
        );
        const keys = result.resources.Record.map(({ ID }) => JSON.stringify(ID));

        expect(keys).toHaveLength(1_000);
        expect(new Set(keys)).toHaveProperty('size', 1_000);
    });

    test.each([
        [1, 10, 11, true],
        [2, 100, 101, true],
        [3, 1_000, 1_000, false]
    ])(
        'uses the actual numeric SAP key capacity for a Customer key of length %i',
        async (length, capacity, requestedRows, isReduced) => {
            const result = await generateServiceForTesting(
                {
                    metadata: {
                        format: 'csn',
                        content: JSON.stringify({
                            definitions: {
                                'Demo.CustomerRecord': {
                                    kind: 'entity',
                                    elements: {
                                        Customer: { key: true, notNull: true, type: 'cds.String', length },
                                        value: { type: 'cds.String', length: 20 }
                                    }
                                }
                            }
                        })
                    },
                    service: { urlPath: '/customer-records', odataVersion: '4.0' },
                    targets: [{ name: 'CustomerRecord', kind: 'entity-set' }],
                    existingData: {}
                },
                { rowsPerEntity: requestedRows, seed: 91 }
            );
            const keys = result.resources.CustomerRecord.map(({ Customer }) => String(Customer));

            expect(keys).toHaveLength(capacity);
            expect(new Set(keys)).toHaveProperty('size', capacity);
            expect(keys.every((key) => key.length === length && /^\d+$/u.test(key))).toBe(true);
            const reduction = result.diagnostics.find(
                ({ code, target }) =>
                    code === 'ROW_COUNT_REDUCED_UNSATISFIABLE_KEY_DOMAIN' && target === 'CustomerRecord'
            );
            expect(Boolean(reduction)).toBe(isReduced);
        }
    );

    test.each([1, 2, 3])('keeps a Serial key unique at its governed length-%i boundary', async (length) => {
        const result = await generateServiceForTesting(
            {
                metadata: {
                    format: 'csn',
                    content: JSON.stringify({
                        definitions: {
                            'Demo.SerialRecord': {
                                kind: 'entity',
                                elements: {
                                    SerialNumber: { key: true, notNull: true, type: 'cds.String', length }
                                }
                            }
                        }
                    })
                },
                service: { urlPath: '/serial-records', odataVersion: '4.0' },
                targets: [{ name: 'SerialRecord', kind: 'entity-set' }],
                existingData: {}
            },
            { rowsPerEntity: 37, seed: 91 }
        );
        const keys = result.resources.SerialRecord.map(({ SerialNumber }) => String(SerialNumber));
        const expectedCapacity = 36;

        expect(keys).toHaveLength(expectedCapacity);
        expect(new Set(keys)).toHaveProperty('size', expectedCapacity);
        expect(keys.every((key) => key.length === length)).toBe(true);
        expect(result.diagnostics).toContainEqual(
            expect.objectContaining({ code: 'ROW_COUNT_REDUCED_UNSATISFIABLE_KEY_DOMAIN', target: 'SerialRecord' })
        );
    });
});

describe('time-of-day values', () => {
    const time: SchemaProperty = {
        name: 'StartTime',
        primitiveType: 'time',
        nullable: true,
        isKey: false,
        annotations: []
    };

    it.each(['08:15:30', '23:59:59.5', '00:00:00.123456789012'])('accepts the Edm.TimeOfDay value %s', (value) => {
        // Given a time-of-day value, with or without fractional seconds (OData CSDL 4.01, Edm.TimeOfDay)
        // When it is checked against a time property
        // Then it is valid
        expect(propertyValueIsValid(time, value)).toBe(true);
    });

    it.each(['24:00:00', '08:15', '08:15:30.', '08:15:30.1234567890123'])('rejects the malformed value %s', (value) => {
        // Given a malformed time-of-day value
        // When it is checked
        // Then it is invalid
        expect(propertyValueIsValid(time, value)).toBe(false);
    });
});

describe('decimal precision and scale', () => {
    const decimal = (precision: number, scale: number | undefined): SchemaProperty => ({
        name: 'Md',
        primitiveType: 'decimal',
        nullable: false,
        isKey: false,
        precision,
        scale,
        annotations: []
    });

    test('rejects a number too large for its integer digits, also in exponent notation', () => {
        // given a Decimal(10,2), which holds at most eight integer digits
        const property = decimal(10, 2);

        // when numbers of growing size are checked, then only those with eight integer digits or fewer pass
        expect(propertyValueIsValid(property, 12_345_678.99)).toBe(true);
        expect(propertyValueIsValid(property, 123_456_789)).toBe(false);
        expect(propertyValueIsValid(property, 1e25)).toBe(false);
        expect(propertyValueIsValid(property, 1e300)).toBe(false);
    });

    test('accepts fractions below one when the scale exceeds the precision', () => {
        // given a Decimal(2,5), which declares more fraction digits than digits
        const property = decimal(2, 5);

        // when a fraction and a whole number are checked, then only the fraction passes
        expect(propertyValueIsValid(property, 0.99)).toBe(true);
        expect(propertyValueIsValid(property, 1)).toBe(false);
    });

    test('generates a key and a field whose scale exceeds the precision', async () => {
        // given a key and a field typed Decimal(2,5)
        const content = JSON.stringify({
            definitions: {
                'Ms.Mz': {
                    kind: 'entity',
                    elements: {
                        Mk: { key: true, type: 'cds.Decimal', precision: 2, scale: 5 },
                        Mv: { type: 'cds.Decimal', precision: 2, scale: 5, notNull: true }
                    }
                }
            }
        });

        // when the set is generated
        const result = await generateServiceForTesting(
            {
                metadata: { format: 'csn', content },
                service: { urlPath: '/decimals', odataVersion: '4.0' },
                targets: [{ name: 'Mz', kind: 'entity-set' }],
                existingData: {}
            },
            { rowsPerEntity: 5, seed: 3 }
        );

        // then every row is generated, with fractions below one
        expect(result.resources.Mz).toHaveLength(5);
        for (const row of result.resources.Mz ?? []) {
            expect(Math.abs(Number(row.Mk))).toBeLessThan(1);
            expect(Math.abs(Number(row.Mv))).toBeLessThan(1);
        }
    });
});
