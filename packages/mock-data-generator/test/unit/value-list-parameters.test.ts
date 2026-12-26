import { readFileSync } from 'node:fs';
import { parseCsn } from '../../src/schema/csn.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { SchemaGraph } from '../../src/schema/graph.js';
import { effectiveValueListParameters, valueListTupleMembers } from '../../src/generation/value-list-context.js';

/**
 * The mappings every value-list property should carry if they derive from its parameters.
 * @param graph parsed schema
 * @returns per value-list property, the declared and the derived mappings
 */
function mappingPairs(graph: SchemaGraph): ReadonlyArray<{ declared: unknown; derived: unknown }> {
    return graph.entities.flatMap((entity) =>
        entity.properties
            .filter(({ links }) => links?.valueListCollection !== undefined)
            .map((property) => {
                const derived = effectiveValueListParameters(property).flatMap(
                    ({ localProperty, valueListProperty }) =>
                        localProperty && valueListProperty ? [{ localProperty, valueListProperty }] : []
                );
                return { declared: property.links?.valueListMappings ?? [], derived };
            })
    );
}

describe('value-list parameters as the single source of value-list mappings', () => {
    it('derives every EDMX value-list mapping from the declared parameters', () => {
        // Given an EDMX service with value lists
        const graph = parseEdmx(readFileSync(new URL('./travel-v2.metadata.xml', import.meta.url), 'utf8'));
        // When its value-list properties are read
        const pairs = mappingPairs(graph);
        // Then each property's mappings are exactly the parameters with a local and a value-list property
        expect(pairs.length).toBeGreaterThan(0);
        pairs.forEach(({ declared, derived }) => expect(declared).toEqual(derived));
    });

    it('derives every CSN value-list mapping from the declared parameters', () => {
        // Given a CSN service with a value list
        const graph = parseCsn(
            JSON.stringify({
                definitions: {
                    S: { kind: 'service' },
                    'S.Orders': {
                        kind: 'entity',
                        elements: {
                            ID: { key: true, type: 'cds.String' },
                            Status: {
                                type: 'cds.String',
                                '@Common.ValueList': {
                                    CollectionPath: 'Statuses',
                                    Parameters: [
                                        {
                                            $Type: 'Common.ValueListParameterInOut',
                                            LocalDataProperty: { '=': 'Status' },
                                            ValueListProperty: 'Code'
                                        },
                                        { $Type: 'Common.ValueListParameterDisplayOnly', ValueListProperty: 'Name' }
                                    ]
                                }
                            }
                        }
                    },
                    'S.Statuses': {
                        kind: 'entity',
                        elements: { Code: { key: true, type: 'cds.String' }, Name: { type: 'cds.String' } }
                    }
                }
            })
        );
        // When its value-list properties are read
        const pairs = mappingPairs(graph);
        // Then the mappings are the parameters with both properties, and the display-only one is omitted
        expect(pairs).toEqual([
            {
                declared: [{ localProperty: 'Status', valueListProperty: 'Code' }],
                derived: [{ localProperty: 'Status', valueListProperty: 'Code' }]
            }
        ]);
    });
});

/** A parameter of a value list: its direction, the local field, if any, and the column of the value help. */
type Parameter = readonly [direction: string, localProperty: string | undefined, valueListProperty: string];

/**
 * A service with one record type whose code field declares a value list, as EDMX or CSN.
 * @param format metadata format
 * @param code the code field
 * @param text the other field of the record
 * @param parameters the parameters of the value list
 * @returns the parsed graph
 */
function listed(format: string, code: string, text: string, parameters: ReadonlyArray<Parameter>): SchemaGraph {
    if (format === 'csn') {
        const annotation = {
            CollectionPath: 'Helps',
            Parameters: parameters.map(([direction, localProperty, column]) => ({
                $Type: `Common.ValueListParameter${direction}`,
                ...(localProperty ? { LocalDataProperty: { '=': localProperty } } : {}),
                ValueListProperty: column
            }))
        };
        const elements = {
            ID: { key: true, type: 'cds.String' },
            [code]: { type: 'cds.String', '@Common.ValueList': annotation },
            [text]: { type: 'cds.String' }
        };
        return parseCsn(
            JSON.stringify({ definitions: { S: { kind: 'service' }, 'S.Records': { kind: 'entity', elements } } })
        );
    }
    const records = parameters.map(
        ([direction, localProperty, column]) =>
            `<Record Type="Common.ValueListParameter${direction}">${
                localProperty ? `<PropertyValue Property="LocalDataProperty" PropertyPath="${localProperty}"/>` : ''
            }<PropertyValue Property="ValueListProperty" String="${column}"/></Record>`
    );
    return parseEdmx(`<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="Record"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.String" Nullable="false"/>
<Property Name="${code}" Type="Edm.String"><Annotation Term="Common.ValueList"><Record><PropertyValue Property="CollectionPath" String="Helps"/>
<PropertyValue Property="Parameters"><Collection>${records.join('')}</Collection></PropertyValue></Record></Annotation></Property>
<Property Name="${text}" Type="Edm.String"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="Records" EntityType="Demo.Record"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`);
}

describe('display-only parameters that name a local field', () => {
    const directions = (graph: SchemaGraph, code: string): ReadonlyArray<string> => {
        const property = graph.entities[0].properties.find(({ name }) => name === code);
        return property ? effectiveValueListParameters(property).map(({ direction }) => direction) : [];
    };

    it.each([
        ['edmx', 'Country', 'CountryName'],
        ['edmx', 'WardCode', 'WardTitle'],
        ['csn', 'ProfileId', 'ReplyAddress'],
        ['csn', 'Vk', 'Vt']
    ])('fill the field, as an output parameter does, in %s for %s and %s', (format, code, text) => {
        // Given a value list whose display-only column names the field that shows it
        const graph = listed(format, code, text, [
            ['InOut', code, 'Code'],
            ['DisplayOnly', text, 'Name'],
            ['DisplayOnly', undefined, 'Note']
        ]);
        // When its parameters are read
        // Then that column fills the field, and one without a field stays display-only
        expect(directions(graph, code)).toEqual(['InOut', 'Out', 'DisplayOnly']);
    });

    it.each(['edmx', 'csn'])('stay display-only in %s when another parameter maps the field', (format) => {
        // Given a value list that shows two columns for the code itself
        const graph = listed(format, 'Reason', 'Remark', [
            ['InOut', 'Reason', 'Code'],
            ['DisplayOnly', 'Reason', 'Description']
        ]);
        // When its parameters are read
        // Then the code is the first column only
        expect(directions(graph, 'Reason')).toEqual(['InOut', 'DisplayOnly']);
    });
});

describe('output parameters', () => {
    it.each([
        ['Out', 'string', ['Code', 'Sequence']],
        ['Out', 'int', ['Code']],
        ['InOut', 'int', ['Code', 'Sequence']]
    ] as const)('%s copies a %s column into a text field: members %j', (direction, primitiveType, columns) => {
        // Given a code with a value list that fills a second text field from a column of some type
        const base = { nullable: true, isKey: false, annotations: [] };
        const text = { ...base, primitiveType: 'string' as const };
        const owner = {
            ...text,
            name: 'Kind',
            links: {
                valueListCollection: 'Kinds',
                valueListParameters: [
                    { direction: 'InOut' as const, localProperty: 'Kind', valueListProperty: 'Code' },
                    { direction, localProperty: 'Place', valueListProperty: 'Sequence' }
                ]
            }
        };
        const place = { ...text, name: 'Place' };
        const help = {
            name: 'Kind',
            entitySetName: 'Kinds',
            properties: [
                { ...text, name: 'Code', isKey: true },
                { ...base, name: 'Sequence', primitiveType }
            ]
        };

        // When the fields a value-help row determines are read
        const members = valueListTupleMembers(
            owner,
            effectiveValueListParameters(owner),
            new Map([owner, place].map((property) => [property.name, property])),
            help
        );

        // Then an output column of another type determines none, as nothing could be copied
        expect(members.map(({ valueListProperty }) => valueListProperty)).toEqual(columns);
    });
});
