import { generateDeterministicResources } from '../../src/generation/deterministic.js';
import { finalizeSemanticServiceWorld } from '../../src/generation/service-world.js';
import type { SchemaGraph, SchemaProperty } from '../../src/schema/graph.js';
import type { ExistingMockData, SemanticClassification } from '../../src/types.js';

/** A record with several references to one set: the reference fields with their labels, and the set. */
interface Referencing {
    record: string;
    fields: Readonly<Record<string, string | undefined>>;
    parent: string;
    /** The planned role of the code that keys the set. */
    role?: string;
}

/**
 * The planned roles of a service: that of the code that keys the referenced set, when the example gives one.
 *
 * @param example the record, its reference fields and the set
 * @returns the classifications by field
 */
function rolesOf(example: Referencing): ReadonlyMap<string, SemanticClassification> {
    const { parent, role } = example;
    return new Map(role ? [[`${parent}.Code`, { role, confidence: 1, source: 'classifier' }]] : []);
}

const property = (name: string, options: Partial<SchemaProperty> = {}): SchemaProperty => ({
    name,
    primitiveType: 'string',
    nullable: false,
    isKey: false,
    maxLength: 10,
    annotations: [],
    ...options
});

/**
 * A service of one record type whose fields all reference the same set.
 *
 * @param example the record, its reference fields and the set
 * @returns the graph
 */
function graphOf(example: Referencing): SchemaGraph {
    const { record, fields, parent } = example;
    const names = Object.keys(fields);
    return {
        namespace: 'references',
        entities: [
            {
                name: record,
                entitySetName: record,
                properties: [
                    property('Number', { isKey: true, primitiveType: 'int', maxLength: undefined }),
                    ...names.map((name) => property(name, { label: fields[name] }))
                ]
            },
            { name: parent, entitySetName: parent, properties: [property('Code', { isKey: true })] }
        ],
        relationships: names.map((name) => ({
            name: `to_${name}`,
            fromEntitySet: record,
            toEntitySet: parent,
            targetCardinality: 'zero-or-one',
            mappings: [{ sourceProperty: name, targetProperty: 'Code' }]
        }))
    };
}

/**
 * Generate ten rows of each set.
 *
 * @param example the record, its reference fields and the set
 * @param seed the generation seed
 * @param existingData rows supplied by the caller
 * @returns the rows by entity set
 */
function generate(
    example: Referencing,
    seed: number,
    existingData: Readonly<Record<string, ExistingMockData>> = {}
): ReturnType<typeof generateDeterministicResources>['resources'] {
    const graph = graphOf(example);
    const targets = graph.entities.map(({ entitySetName }) => ({ name: entitySetName, kind: 'entity-set' as const }));
    return generateDeterministicResources(graph, targets, { rowsPerEntity: 10, seed }, rolesOf(example), existingData)
        .resources;
}

describe('several references of one record to the same set', () => {
    it.each([
        {
            record: 'Flights',
            fields: { DepartureAirport: undefined, DestinationAirport: undefined },
            parent: 'Airports'
        },
        { record: 'Transfers', fields: { IssuingPlant: 'Issuing Plant', ReceivingPlant: 'Plant' }, parent: 'Plants' },
        {
            record: 'Cases',
            fields: { CreatedBy: 'Created By', ChangedBy: 'Changed By', Processor: 'Processor' },
            parent: 'Users'
        },
        { record: 'Zub', fields: { Rk: undefined, Vm: undefined, Qo: undefined }, parent: 'Wom' }
    ])('of $record name different rows, each row once per reference', (example) => {
        for (const seed of [1, 2, 3]) {
            // Given a record type whose fields reference one set of ten rows
            const names = Object.keys(example.fields);
            // When ten records are generated
            const resources = generate(example, seed);
            // Then no record names one row twice, and every reference reaches all rows
            const rows = resources[example.record];
            expect(rows.filter((row) => new Set(names.map((name) => row[name])).size < names.length)).toEqual([]);
            const codes = resources[example.parent].map((row) => row.Code).sort();
            names.forEach((name) => expect(rows.map((row) => row[name]).sort()).toEqual(codes));
        }
    });

    it.each([
        { record: 'Orders', fields: { CostCenter: undefined, CostCenterForEdit: undefined }, parent: 'CostCenters' },
        { record: 'Assets', fields: { Plant: 'Plant', MaintPlant: 'Plant' }, parent: 'Plants' },
        { record: 'Zub', fields: { Rk_ID: undefined, SmallRk_ID: undefined }, parent: 'Wom' }
    ])('of $record name the same row where metadata makes one a copy of the other', (example) => {
        // Given two reference fields with one label, or whose names differ only by an addition
        const [field, copy] = Object.keys(example.fields);
        // When ten records are generated
        const rows = generate(example, 1)[example.record];
        // Then both hold one value
        expect(rows.map((row) => row[copy])).toEqual(rows.map((row) => row[field]));
    });
});

/**
 * Generate ten rows of each set of a service whose fields refer to the set by value lists rather than relationships.
 *
 * @param example the record, its reference fields and the set
 * @param seed the generation seed
 * @returns the rows by entity set
 */
function generateWithValueLists(example: Referencing, seed: number): ReturnType<typeof finalizeSemanticServiceWorld> {
    const related = graphOf(example);
    const [record, parent] = related.entities;
    const properties = record.properties.map((field): SchemaProperty => {
        const mapping = { localProperty: field.name, valueListProperty: 'Code' };
        return field.isKey
            ? field
            : {
                  ...field,
                  links: {
                      valueListCollection: parent.entitySetName,
                      valueListMappings: [mapping],
                      valueListParameters: [{ direction: 'InOut', ...mapping }]
                  }
              };
    });
    const graph: SchemaGraph = { ...related, entities: [{ ...record, properties }, parent], relationships: [] };
    const targets = graph.entities.map(({ entitySetName }) => ({ name: entitySetName, kind: 'entity-set' as const }));
    const classifications = rolesOf(example);
    const { resources } = generateDeterministicResources(graph, targets, { rowsPerEntity: 10, seed }, classifications);
    return finalizeSemanticServiceWorld({ graph, resources, existingData: {}, seed, classifications });
}

describe('several value lists of one record that read the same value help', () => {
    it.each([
        {
            record: 'Orders',
            fields: { SoldToParty: 'Sold-To Party', ShipToParty: 'Ship-To Party' },
            parent: 'Partners'
        },
        { record: 'Tasks', fields: { ResponsibleUser: undefined, ProcessingClerk: undefined }, parent: 'Users' },
        {
            record: 'Checks',
            fields: { EmbargoStatus: 'Embargo', ScreeningResult: 'Screening', LegalControl: 'Legal' },
            parent: 'Statuses'
        },
        { record: 'Zub', fields: { Rk: undefined, Vm: undefined }, parent: 'Wom' }
    ])('of $record take different rows, all from the value help', (example) => {
        for (const seed of [1, 2, 3]) {
            // Given a record type with several fields whose value lists read one value help
            const names = Object.keys(example.fields);
            // When the service is generated
            const resources = generateWithValueLists(example, seed);
            // Then no record holds one value twice, and every value is listed
            const rows = resources[example.record];
            const codes = new Set(resources[example.parent].map((row) => row.Code));
            expect(rows.filter((row) => new Set(names.map((name) => row[name])).size < names.length)).toEqual([]);
            expect(rows.flatMap((row) => names.filter((name) => !codes.has(row[name])))).toEqual([]);
        }
    });

    it('take the same row where one field is the copy of the other for editing', () => {
        // Given a field and its copy for editing
        const example = {
            record: 'Orders',
            fields: { Plant: 'Plant', PlantForEdit: 'Plant (Edit)' },
            parent: 'Plants'
        };
        // When the service is generated
        const rows = generateWithValueLists(example, 1).Orders;
        // Then both hold one value
        expect(rows.map((row) => row.PlantForEdit)).toEqual(rows.map((row) => row.Plant));
    });
});

describe('several fields of one record that hold standard codes from one set', () => {
    const examples: Referencing[] = [
        {
            record: 'Invoices',
            fields: { DocumentMoney: 'Document', CompanyMoney: 'Company' },
            parent: 'Moneys',
            role: 'currency'
        },
        {
            record: 'Addresses',
            fields: { PhoneOrigin: 'Phone', FaxOrigin: 'Fax', PostOrigin: 'Post' },
            parent: 'Origins',
            role: 'country'
        },
        {
            record: 'Parcels',
            fields: { GrossMeasure: 'Gross', NetMeasure: 'Net' },
            parent: 'Measures',
            role: 'unit_of_measure'
        },
        { record: 'Zub', fields: { Rk: undefined, Vm: undefined }, parent: 'Wom', role: 'currency' }
    ];

    it.each([
        ...examples.map((example) => ({ ...example, by: 'references', rowsOf: generate })),
        ...examples.map((example) => ({ ...example, by: 'value lists', rowsOf: generateWithValueLists }))
    ])('agree within each of the $record by $by to a $role', ({ rowsOf, ...example }) => {
        for (const seed of [1, 2, 3]) {
            // Given a record type whose fields take a currency, a country or a unit from one set
            const names = Object.keys(example.fields);
            // When ten records are generated
            const rows = rowsOf(example, seed)[example.record];
            // Then the codes describe one record: they are the same within it, and differ between records
            expect(rows.filter((row) => new Set(names.map((name) => row[name])).size > 1)).toEqual([]);
            expect(new Set(rows.map((row) => row[names[0]])).size).toBeGreaterThan(5);
        }
    });
});
