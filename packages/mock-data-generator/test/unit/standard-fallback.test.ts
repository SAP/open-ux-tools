import { applyStandardFallback } from '../../src/generation/standard-fallback.js';
import { checkPlaceholders, checkSharedTexts } from '../../src/quality/realism-text.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../../src/schema/graph.js';
import {
    isStandardFallbackValue,
    standardFallbackTest,
    standardFallbackValue
} from '../../src/spec/standard-mockserver.js';
import type { ExistingMockData, MockDataRow } from '../../src/types.js';

const property = (name: string, options: Partial<SchemaProperty> = {}): SchemaProperty => ({
    name,
    primitiveType: 'string',
    nullable: true,
    isKey: false,
    annotations: [],
    ...options
});

const graphOf = (...entities: SchemaEntity[]): SchemaGraph => ({ namespace: 'Demo', entities, relationships: [] });

/** Carriers keyed by a code whose declared text is the carrier name, with a free note and a one-character flag. */
const carriers: SchemaEntity = {
    name: 'Carrier',
    entitySetName: 'Carriers',
    properties: [
        property('CarrierID', { isKey: true, nullable: false, maxLength: 3, links: { text: 'CarrierName' } }),
        property('CarrierName', { maxLength: 40 }),
        property('Note', { maxLength: 40 }),
        property('Flag', { maxLength: 1 })
    ]
};

/** Flights whose carrier comes from the carrier value list, which also supplies the carrier's display text. */
const flights: SchemaEntity = {
    name: 'Flight',
    entitySetName: 'Flights',
    properties: [
        property('FlightID', { primitiveType: 'int', isKey: true, nullable: false }),
        property('CarrierID', {
            maxLength: 3,
            links: {
                text: 'CarrierLabel',
                valueListCollection: 'Carriers',
                valueListParameters: [
                    { direction: 'InOut', localProperty: 'CarrierID', valueListProperty: 'CarrierID' }
                ]
            }
        }),
        property('CarrierLabel', { maxLength: 40 }),
        property('Remark', { maxLength: 40 })
    ]
};

describe('standard mock server values', () => {
    it('writes the property name and the row index, cut to the column', () => {
        // Given string properties without a length, with room for part of the name, and without room for any
        // When their standard values are computed
        // Then they hold the name and the index the way the standard mock server writes them, and nothing
        // where no part of the name fits
        expect(standardFallbackValue(property('BankNumber'), 3)).toBe('BankNumber_3');
        expect(standardFallbackValue(property('BankNumber', { maxLength: 8 }), 3)).toBe('BankNu_3');
        expect(standardFallbackValue(property('BankNumber', { maxLength: 8 }), 12)).toBe('BankN_12');
        expect(standardFallbackValue(property('Flag', { maxLength: 2 }), 3)).toBeUndefined();
    });

    it('recognises its own values and nothing else', () => {
        // Given a property cut to eight characters
        const bankNumber = property('BankNumber', { maxLength: 8 });

        // When values are tested
        // Then only a leading part of the name with an underscore and a number is a standard value
        expect(isStandardFallbackValue(bankNumber, 'BankNu_3')).toBe(true);
        expect(isStandardFallbackValue(bankNumber, 'BankNumber_17')).toBe(true);
        expect(isStandardFallbackValue(bankNumber, 'Bank Number 3')).toBe(false);
        expect(isStandardFallbackValue(bankNumber, 'Other_3')).toBe(false);
        expect(isStandardFallbackValue(bankNumber, '_3')).toBe(false);
        expect(isStandardFallbackValue(bankNumber, '3')).toBe(false);
        expect(isStandardFallbackValue(bankNumber, 3)).toBe(false);
    });

    it('is not counted as a placeholder, while a counted-up label still is', () => {
        // Given a column of standard values and a column that counts up the label of a field
        const remarks: SchemaEntity = {
            name: 'Remark',
            entitySetName: 'Remarks',
            properties: [property('ID', { isKey: true, primitiveType: 'int' }), property('Remark'), property('Memo')]
        };
        const resources = {
            Remarks: [0, 1, 2].map((index) => ({ ID: index, Remark: `Remark_${index}`, Memo: `Remark ${index + 1}` }))
        };

        // When the placeholder check runs
        const outcome = checkPlaceholders({ graph: graphOf(remarks), resources });

        // Then only the counted-up label is a finding
        expect(outcome.findings.map(({ property: name }) => name)).toEqual(['Memo']);
    });

    it('is recognised under any property name of the service, as a value list copies it', () => {
        // Given the carrier and flight schema, where a flight's carrier text is copied from the carrier name
        const isFallback = standardFallbackTest(graphOf(carriers, flights));

        // When values are tested
        // Then a leading part of any property name with an underscore and a number is a fallback value
        expect(isFallback('CarrierName_1')).toBe(true);
        expect(isFallback('Rem_4')).toBe(true);
        expect(isFallback('Unknown_1')).toBe(false);
        expect(isFallback('CarrierName 1')).toBe(false);
        expect(isFallback(null)).toBe(false);
    });

    it('is not counted as a text two unrelated fields share', () => {
        // Given two unrelated fields that hold the same fallback values copied from the name of a value help
        const places: SchemaEntity = {
            name: 'Place',
            entitySetName: 'Places',
            properties: [
                property('ID', { isKey: true, primitiveType: 'int' }),
                property('AirlineName'),
                property('AirportName')
            ]
        };
        const helps: SchemaEntity = {
            name: 'Help',
            entitySetName: 'Helps',
            properties: [property('ID', { isKey: true, primitiveType: 'int' }), property('Name')]
        };
        const resources = {
            Places: [0, 1, 2].map((index) => ({
                ID: index,
                AirlineName: `Name_${index}`,
                AirportName: `Name_${index}`
            }))
        };

        // When the shared-text check runs
        const outcome = checkSharedTexts({ graph: graphOf(places, helps), resources });

        // Then the fallback values are no finding
        expect(outcome.findings).toEqual([]);
    });
});

describe('standard fallback', () => {
    const fill = (
        resources: Record<string, ReadonlyArray<MockDataRow>>,
        existingData: Record<string, ExistingMockData> = {}
    ): ReturnType<typeof applyStandardFallback> =>
        applyStandardFallback(graphOf(carriers, flights), resources, existingData, {});

    it('fills empty generated strings, keeps every value and key, and gives a column too short for the name a code', () => {
        // Given generated carriers with empty names, notes and flags, one note set
        const resources = {
            Carriers: [
                { CarrierID: 'AA', CarrierName: null, Note: null, Flag: null },
                { CarrierID: 'BB', CarrierName: '', Note: 'kept', Flag: null }
            ]
        };

        // When the fallback runs
        const result = fill(resources);

        // Then each empty string holds its standard value, the set note and the keys stay, and the one-character
        // flag, which cannot hold its name, holds a one-character code
        const code = expect.stringMatching(/^[A-Z0-9]$/u);
        expect(result.resources.Carriers).toEqual([
            { CarrierID: 'AA', CarrierName: 'CarrierName_0', Note: 'Note_0', Flag: code },
            { CarrierID: 'BB', CarrierName: 'CarrierName_1', Note: 'kept', Flag: code }
        ]);
        expect(result.filled).toBe(5);
    });

    it.each([
        ['banking', 'BankNumber', 20, { term: 'com.sap.vocabularies.Common.v1.IsUpperCase', value: true }, /^B\d{5}$/u],
        ['logistics', 'StorageBin', undefined, { term: 'sap:display-format', value: 'UpperCase' }, /^SB\d{4}$/u],
        ['personnel', 'PayScaleArea', 40, { term: 'sap:display-format', value: 'UpperCase' }, /^PSA\d{3}$/u],
        ['without meaning', 'Qxz', 30, { term: 'sap:display-format', value: 'UpperCase' }, /^Q\d{5}$/u]
    ])('writes codes into a field declared upper case (%s)', (_domain, name, maxLength, annotation, code) => {
        // Given an undecided field declared upper case beside the same field without the declaration
        const plainName = `${name}Plain`;
        const entity: SchemaEntity = {
            name: 'Record',
            entitySetName: 'Records',
            properties: [
                property('ID', { isKey: true, primitiveType: 'int' }),
                property(name, { maxLength, annotations: [annotation] }),
                property(plainName, { maxLength })
            ]
        };
        const rows = [0, 1, 2].map((ID) => ({ ID, [name]: null, [plainName]: null }));

        // When the fallback runs
        const { Records } = applyStandardFallback(graphOf(entity), { Records: rows }, {}, {}).resources;

        // Then the declared field holds codes and the other one keeps the standard mock server's value
        Records.forEach((row, index) => {
            expect(row[name]).toMatch(code);
            expect(row[plainName]).toBe(`${plainName}_${index}`);
        });
    });

    it.each([
        ['a name form', 'BankName', undefined],
        ['the text of a code', 'Label', 'Label']
    ])('writes no code into %s declared upper case', (_form, name, text) => {
        // Given an undecided upper-case field that holds a text by its name or by the annotation of a code
        const entity: SchemaEntity = {
            name: 'Bank',
            entitySetName: 'Banks',
            properties: [
                property('Bank', { isKey: true, nullable: false, maxLength: 4, links: { text } }),
                property(name, { maxLength: 40, annotations: [{ term: 'sap:display-format', value: 'UpperCase' }] })
            ]
        };

        // When the fallback runs
        const rows = [{ Bank: 'A1', [name]: null }];
        const { Banks } = applyStandardFallback(graphOf(entity), { Banks: rows }, {}, {}).resources;

        // Then the field keeps the standard mock server's value in its form
        expect(Banks[0][name]).toBe(`${name.toUpperCase()}_0`);
    });

    it('gives each code one text', () => {
        // Given generated flights whose carrier code repeats and whose carrier text is declared on the code,
        // without a carrier value help to copy from
        const ownText: SchemaEntity = {
            ...flights,
            properties: flights.properties.map((field) =>
                field.name === 'CarrierID' ? { ...field, links: { text: 'CarrierLabel' } } : field
            )
        };
        const resources = {
            Flights: [
                { FlightID: 1, CarrierID: 'AA', CarrierLabel: null, Remark: null },
                { FlightID: 2, CarrierID: 'BB', CarrierLabel: null, Remark: null },
                { FlightID: 3, CarrierID: 'AA', CarrierLabel: null, Remark: null }
            ]
        };

        // When the fallback runs
        const result = applyStandardFallback(graphOf(ownText), resources, {}, {});

        // Then a repeated code repeats its text, while a free field counts the rows
        expect(result.resources.Flights.map((row) => row.CarrierLabel)).toEqual([
            'CarrierLabel_0',
            'CarrierLabel_1',
            'CarrierLabel_0'
        ]);
        expect(result.resources.Flights.map((row) => row.Remark)).toEqual(['Remark_0', 'Remark_1', 'Remark_2']);
    });

    it('copies a field a value list determines from the matching value-help row instead of inventing it', () => {
        // Given generated carriers and flights whose carrier text comes from the carrier value list
        const resources = {
            Carriers: [
                { CarrierID: 'AA', CarrierName: null, Note: 'x', Flag: null },
                { CarrierID: 'BB', CarrierName: 'Blue Bird', Note: 'y', Flag: null }
            ],
            Flights: [
                { FlightID: 1, CarrierID: 'BB', CarrierLabel: null, Remark: 'a' },
                { FlightID: 2, CarrierID: 'AA', CarrierLabel: '', Remark: 'b' },
                { FlightID: 3, CarrierID: 'ZZ', CarrierLabel: null, Remark: 'c' }
            ]
        };

        // When the fallback runs
        const result = fill(resources);

        // Then each flight shows its carrier's text, filled or not, and a flight whose carrier has no value-help
        // row takes a listed carrier together with its text
        expect(result.resources.Flights.map((row) => [row.CarrierID, row.CarrierLabel])).toEqual([
            ['BB', 'Blue Bird'],
            ['AA', 'CarrierName_0'],
            ['AA', 'CarrierName_0']
        ]);
        expect(result.resources.Carriers.map((row) => row.CarrierName)).toEqual(['CarrierName_0', 'Blue Bird']);
    });

    it.each([
        {
            reason: 'the service lacks the value help',
            code: 'CarrierID',
            text: 'CarrierLabel',
            help: undefined
        },
        {
            reason: 'the value help lacks the column of the text',
            code: 'DocumentType',
            text: 'DocumentTypeName',
            help: { columns: ['DocumentType'], rows: [{ DocumentType: 'KR' }] }
        },
        {
            reason: 'no row lists the code',
            code: 'WardCode',
            text: 'WardName',
            help: { columns: ['WardCode', 'WardName'], rows: [{ WardCode: 'W9', WardName: 'Maternity' }] }
        },
        {
            reason: 'no row lists the code, under names without a meaning',
            code: 'Vk',
            text: 'Vt',
            help: { columns: ['Vk', 'Vt'], rows: [{ Vk: 'Q9', Vt: 'Zor' }] }
        }
    ])('gives each code a text of its own when $reason', ({ code, text, help }) => {
        // Given rows whose key names a code of a value list that cannot tell its text
        const reader: SchemaEntity = {
            name: 'Reader',
            entitySetName: 'Readers',
            properties: [
                property('Position', { primitiveType: 'int', isKey: true, nullable: false }),
                property(code, {
                    isKey: true,
                    nullable: false,
                    links: {
                        text,
                        valueListCollection: 'Helps',
                        valueListParameters: [
                            { direction: 'InOut', localProperty: code, valueListProperty: code },
                            { direction: 'Out', localProperty: text, valueListProperty: text }
                        ]
                    }
                }),
                property(text, { maxLength: 40 })
            ]
        };
        const helps: SchemaEntity[] = help
            ? [
                  {
                      name: 'Help',
                      entitySetName: 'Helps',
                      properties: help.columns.map((name) =>
                          property(name, name === code ? { isKey: true, nullable: false } : {})
                      )
                  }
              ]
            : [];
        const rows = ['A1', 'B2', 'A1'].map((value, Position) => ({ Position, [code]: value, [text]: null }));

        // When the fallback runs
        const result = applyStandardFallback(
            graphOf(reader, ...helps),
            { Readers: rows, ...(help ? { Helps: help.rows } : {}) },
            {},
            {}
        );

        // Then no text is empty, and rows of one code share it
        expect(result.resources.Readers.map((row) => [row[code], row[text]])).toEqual([
            ['A1', `${text}_0`],
            ['B2', `${text}_1`],
            ['A1', `${text}_0`]
        ]);
    });

    it('takes the text the value help gives the code when another field of the list disagrees', () => {
        // Given flights keyed by a system the carrier value help does not list, whose carrier it does
        const systemField = property('System', { isKey: true, nullable: false, maxLength: 3 });
        const bySystem: SchemaEntity = {
            ...flights,
            properties: [
                systemField,
                ...flights.properties.map((field) =>
                    field.name === 'CarrierID'
                        ? {
                              ...field,
                              isKey: true,
                              links: {
                                  ...field.links,
                                  valueListParameters: [
                                      ...(field.links?.valueListParameters ?? []),
                                      {
                                          direction: 'In' as const,
                                          localProperty: 'System',
                                          valueListProperty: 'System'
                                      }
                                  ]
                              }
                          }
                        : field
                )
            ]
        };
        const systems: SchemaEntity = { ...carriers, properties: [systemField, ...carriers.properties] };
        const resources = {
            Carriers: [
                { System: 'S1', CarrierID: 'AA', CarrierName: 'Ash Air', Note: 'x', Flag: 'X' },
                { System: 'S1', CarrierID: 'BB', CarrierName: 'Blue Bird', Note: 'y', Flag: 'X' }
            ],
            Flights: [
                { System: 'S9', FlightID: 1, CarrierID: 'BB', CarrierLabel: null, Remark: 'a' },
                { System: 'S9', FlightID: 2, CarrierID: 'AA', CarrierLabel: null, Remark: 'b' }
            ]
        };

        // When the fallback runs
        const result = applyStandardFallback(graphOf(systems, bySystem), resources, {}, {});

        // Then each flight shows the name of its carrier, though not from a row of its system
        expect(result.resources.Flights.map((row) => row.CarrierLabel)).toEqual(['Blue Bird', 'Ash Air']);
    });

    it.each([
        { reason: 'its own kind lists it too', listed: 'BB', expected: 'Blue Bird' },
        { reason: 'only the other kind lists it', listed: 'AA', expected: 'CarrierLabel_0' }
    ])('never takes a text from a row of another constant when $reason', ({ listed, expected }) => {
        // Given carriers of two kinds in one table, and a flight that reads those of one kind
        const kind = property('Kind', { nullable: false, maxLength: 4 });
        const byKind: SchemaEntity = { ...carriers, properties: [kind, ...carriers.properties] };
        const airOnly: SchemaEntity = {
            ...flights,
            properties: flights.properties.map((field) =>
                field.name === 'CarrierID'
                    ? {
                          ...field,
                          isKey: true,
                          links: {
                              ...field.links,
                              valueListParameters: [
                                  ...(field.links?.valueListParameters ?? []),
                                  { direction: 'In' as const, valueListProperty: 'Kind', constant: 'AIR' }
                              ]
                          }
                      }
                    : field
            )
        };
        const resources = {
            Carriers: [
                { Kind: 'RAIL', CarrierID: 'BB', CarrierName: 'Blue Rail', Note: 'x', Flag: 'X' },
                { Kind: 'AIR', CarrierID: listed, CarrierName: 'Blue Bird', Note: 'y', Flag: 'X' }
            ],
            Flights: [{ FlightID: 1, CarrierID: 'BB', CarrierLabel: null, Remark: 'a' }]
        };

        // When the fallback runs
        const result = applyStandardFallback(graphOf(byKind, airOnly), resources, {}, {});

        // Then the flight shows the text of that kind, or one of its own
        expect(result.resources.Flights[0].CarrierLabel).toBe(expected);
    });

    it('repeats the text another generated row gives a code, and never one of a supplied row', () => {
        // Given flights without a carrier value help, one supplied and one generated with a carrier text
        const ownText: SchemaEntity = {
            ...flights,
            properties: flights.properties.map((field) =>
                field.name === 'CarrierID' ? { ...field, links: { text: 'CarrierLabel' } } : field
            )
        };
        const supplied = { FlightID: 1, CarrierID: 'BB', CarrierLabel: 'As supplied', Remark: 'a' };
        const existingData: Record<string, ExistingMockData> = {
            Flights: {
                contributor: { present: false },
                initialRows: { source: 'json', present: true, rows: [supplied] }
            }
        };
        const resources = {
            Flights: [
                supplied,
                { FlightID: 2, CarrierID: 'AA', CarrierLabel: null, Remark: 'b' },
                { FlightID: 3, CarrierID: 'BB', CarrierLabel: null, Remark: 'c' },
                { FlightID: 4, CarrierID: 'AA', CarrierLabel: 'Ash Air', Remark: 'd' }
            ]
        };

        // When the fallback runs
        const result = applyStandardFallback(graphOf(ownText), resources, existingData, {});

        // Then the code named by a generated row has that text, and the other one a text of its own
        expect(result.resources.Flights.map((row) => row.CarrierLabel)).toEqual([
            'As supplied',
            'Ash Air',
            'CarrierLabel_0',
            'Ash Air'
        ]);
    });

    it('spreads empty value-list fields over the value-help rows instead of copying the first into every row', () => {
        // Given generated carriers and flights whose carrier was left empty
        const resources = {
            Carriers: [
                { CarrierID: 'AA', CarrierName: 'Ash Air', Note: 'x', Flag: null },
                { CarrierID: 'BB', CarrierName: 'Blue Bird', Note: 'y', Flag: null },
                { CarrierID: 'CC', CarrierName: 'Cedar', Note: 'z', Flag: null }
            ],
            Flights: [1, 2, 3, 4].map((FlightID) => ({ FlightID, CarrierID: null, CarrierLabel: null, Remark: 'a' }))
        };

        // When the fallback runs
        const result = fill(resources);

        // Then the flights take every carrier in turn, each with its own text
        expect(result.resources.Flights.map((row) => row.CarrierID)).toEqual(['AA', 'BB', 'CC', 'AA']);
        expect(result.resources.Flights.map((row) => row.CarrierLabel)).toEqual([
            'Ash Air',
            'Blue Bird',
            'Cedar',
            'Ash Air'
        ]);
    });

    it('leaves a field empty whose planned role rejects the standard value', () => {
        // Given generated carriers whose note is planned as a URL
        const resources = { Carriers: [{ CarrierID: 'AA', CarrierName: null, Note: null, Flag: null }] };

        // When the fallback runs with that role
        const result = applyStandardFallback(graphOf(carriers, flights), resources, {}, { 'Carriers.Note': 'url' });

        // Then the URL stays empty instead of holding a name and a number, and the name and the flag are filled
        expect(result.resources.Carriers).toEqual([
            { CarrierID: 'AA', CarrierName: 'CarrierName_0', Note: null, Flag: expect.stringMatching(/^[A-Z0-9]$/u) }
        ]);
        expect(result.filled).toBe(2);
    });

    it('gives a field several value lists determine the text of the first of them', () => {
        // Given flights whose carrier text is the display text of the carrier list and an output of a second list
        const labels: SchemaEntity = {
            name: 'Label',
            entitySetName: 'Labels',
            properties: [
                property('Code', { isKey: true, nullable: false, maxLength: 3 }),
                property('Caption', { maxLength: 40 })
            ]
        };
        const twoLists: SchemaEntity = {
            ...flights,
            properties: [
                ...flights.properties,
                property('LabelCode', {
                    maxLength: 3,
                    links: {
                        valueListCollection: 'Labels',
                        valueListParameters: [
                            { direction: 'InOut', localProperty: 'LabelCode', valueListProperty: 'Code' },
                            { direction: 'Out', localProperty: 'CarrierLabel', valueListProperty: 'Caption' }
                        ]
                    }
                })
            ]
        };
        const resources = {
            Carriers: [{ CarrierID: 'AA', CarrierName: null, Note: 'x', Flag: null }],
            Labels: [{ Code: 'L1', Caption: null }],
            Flights: [{ FlightID: 1, CarrierID: 'AA', CarrierLabel: null, Remark: 'a', LabelCode: 'L1' }]
        };

        // When the fallback runs
        const result = applyStandardFallback(graphOf(carriers, labels, twoLists), resources, {}, {});

        // Then both value helps show a text, and the shared field the one its own code has
        expect(result.resources.Carriers[0].CarrierName).toBe('CarrierName_0');
        expect(result.resources.Labels[0].Caption).toBe('Caption_0');
        expect(result.resources.Flights[0].CarrierLabel).toBe('CarrierName_0');
    });

    it('moves a row to one value-help row when two of its codes determine the same text', () => {
        // Given flights whose carrier text is the text of the carrier and an output of the partner carrier's list
        const partnered: SchemaEntity = {
            ...flights,
            properties: [
                ...flights.properties,
                property('PartnerID', {
                    maxLength: 3,
                    links: {
                        valueListCollection: 'Carriers',
                        valueListParameters: [
                            { direction: 'InOut', localProperty: 'PartnerID', valueListProperty: 'CarrierID' },
                            { direction: 'Out', localProperty: 'CarrierLabel', valueListProperty: 'CarrierName' }
                        ]
                    }
                })
            ]
        };
        const resources = {
            Carriers: ['AA', 'BB'].map((CarrierID) => ({ CarrierID, CarrierName: null, Note: null, Flag: 'X' })),
            Flights: [{ FlightID: 1, CarrierID: 'AA', CarrierLabel: null, Remark: null, PartnerID: 'BB' }]
        };

        // When the fallback runs
        const result = applyStandardFallback(graphOf(carriers, partnered), resources, {}, {});

        // Then the partner is the carrier, as one text cannot name two of them, and nothing stays empty
        expect(result.resources.Flights).toEqual([
            { FlightID: 1, CarrierID: 'AA', CarrierLabel: 'CarrierName_0', Remark: 'Remark_0', PartnerID: 'AA' }
        ]);
        expect(result.resources.Carriers.map((row) => [row.CarrierName, row.Note])).toEqual([
            ['CarrierName_0', 'Note_0'],
            ['CarrierName_1', 'Note_1']
        ]);
        expect(result.filled).toBe(6);
        expect(Object.fromEntries(result.filledByField)).toEqual({
            'Carriers.CarrierName': 2,
            'Carriers.Note': 2,
            'Flights.CarrierLabel': 1,
            'Flights.Remark': 1
        });
    });

    it.each([
        { domain: 'fleet', help: 'Depots', owner: 'Trucks', kind: 'Region', code: 'Depot' },
        { domain: 'clinic', help: 'Wards', owner: 'Stays', kind: 'Floor', code: 'Ward' },
        { domain: 'archive', help: 'Shelves', owner: 'Volumes', kind: 'Hall', code: 'Shelf' },
        { domain: 'meaningless', help: 'Q1', owner: 'Q2', kind: 'Xa', code: 'Xb' }
    ])('puts a row back into its value list when no cell is empty ($domain)', ({ help, owner, kind, code }) => {
        // Given complete rows, one of which holds a code its value list does not have
        const mapped = [kind, code].map((name) => ({
            direction: 'InOut' as const,
            localProperty: name,
            valueListProperty: name
        }));
        const listed: SchemaEntity = {
            name: `${help}Type`,
            entitySetName: help,
            properties: [
                property(kind, { isKey: true, nullable: false, maxLength: 8 }),
                property(code, { isKey: true, nullable: false, maxLength: 8 })
            ]
        };
        const reader: SchemaEntity = {
            name: `${owner}Type`,
            entitySetName: owner,
            properties: [
                property('ID', { primitiveType: 'int', isKey: true, nullable: false }),
                property(kind, { maxLength: 8 }),
                property(code, { maxLength: 8, links: { valueListCollection: help, valueListParameters: mapped } })
            ]
        };
        const rows = [
            { [kind]: 'N', [code]: 'N1' },
            { [kind]: 'S', [code]: 'S1' }
        ];
        const resources = {
            [help]: rows,
            [owner]: [
                { ID: 1, ...rows[0] },
                { ID: 2, [kind]: 'S', [code]: 'GONE' }
            ]
        };

        // When the fallback runs
        const result = applyStandardFallback(graphOf(listed, reader), resources, {}, {});

        // Then every row is a member of its value list and no cell counts as filled
        expect(rows).toEqual(
            expect.arrayContaining(result.resources[owner].map((row) => ({ [kind]: row[kind], [code]: row[code] })))
        );
        expect(result.filled).toBe(0);
    });

    it('never changes a supplied row', () => {
        // Given a supplied carrier with an empty name next to a generated one
        const supplied = { CarrierID: 'AA', CarrierName: null, Note: null, Flag: null };
        const existingData: Record<string, ExistingMockData> = {
            Carriers: {
                contributor: { present: false },
                initialRows: { source: 'json', present: true, rows: [supplied] }
            }
        };
        const resources = { Carriers: [supplied, { CarrierID: 'BB', CarrierName: null, Note: null, Flag: null }] };

        // When the fallback runs
        const result = fill(resources, existingData);

        // Then the supplied row stays as given, and only the generated row is filled
        expect(result.resources.Carriers).toEqual([
            supplied,
            {
                CarrierID: 'BB',
                CarrierName: 'CarrierName_1',
                Note: 'Note_1',
                Flag: expect.stringMatching(/^[A-Z0-9]$/u)
            }
        ]);
    });
});
