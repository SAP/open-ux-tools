import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { generateServiceForTesting } from '../../src/index.js';
import { parseServiceMetadata } from '../../src/schema/parse-metadata.js';
import type { SchemaGraph } from '../../src/schema/graph.js';
import type { MockDataGeneratorResult } from '../../src/types.js';

const require = createRequire(import.meta.url);
const rec20: { codes: string[]; symbols: string[] } = require('../references/unece-rec20-units.json');
const UNITS = new Set([...rec20.codes, ...rec20.symbols].map((unit) => unit.toUpperCase()));

/**
 * Generate every entity set of a fixture deterministically.
 * @param format metadata format
 * @param file fixture path below test/unit
 * @param alias CSN service
 * @returns the parsed graph and the result
 */
async function generated(
    format: 'edmx' | 'csn',
    file: string,
    alias?: string
): Promise<{ graph: SchemaGraph; result: MockDataGeneratorResult }> {
    const content = readFileSync(new URL(file, import.meta.url), 'utf8');
    const service = { urlPath: '/units', odataVersion: '4.0' as const, ...(alias ? { alias } : {}) };
    const graph = parseServiceMetadata({ format, content }, service);
    const result = await generateServiceForTesting(
        {
            metadata: { format, content },
            service,
            targets: [...new Set(graph.entities.map(({ entitySetName }) => entitySetName))].map((name) => ({
                name,
                kind: 'entity-set' as const
            })),
            existingData: {}
        },
        { mode: 'deterministic', rowsPerEntity: 10, seed: 1 }
    );
    return { graph, result };
}

describe('unit fields', () => {
    it.each([
        ['edmx', './fixtures/structural-synthetic.metadata.xml', undefined, 'Kors', 'Khi'],
        ['csn', './fixtures/feature-showcase.csn.json', 'LROPODataService', 'RootEntities', 'uom_code'],
        ['csn', './fixtures/feature-showcase.csn.json', 'LROPODataService', 'UnitOfMeasures', 'code']
    ] as const)(
        'routes the Measures.Unit field %s %s %s.%s to a unit of measure',
        async (format, file, alias, set, field) => {
            // Given a field that a Measures.Unit annotation names, or the key a unit field references
            const { result } = await generated(format, file, alias);
            // Then its role is a unit of measure and every value is a UN/ECE Rec 20 code or symbol
            expect(result.semanticRoles?.[`${set}.${field}`]).toBe('unit_of_measure');
            const values = result.resources[set].map((row) => row[field]);
            expect(values.filter((value) => !UNITS.has(String(value).toUpperCase()))).toEqual([]);
        }
    );

    it('keeps a currency target that a Measures.ISOCurrency annotation names a currency', async () => {
        // Given a CSN amount whose currency path runs through a managed association
        const { graph, result } = await generated('csn', './fixtures/feature-showcase.csn.json', 'LROPODataService');
        const amount = graph.entities
            .find(({ entitySetName }) => entitySetName === 'RootEntities')
            ?.properties.find(({ links }) => links?.currency !== undefined);
        // Then the link names the flattened foreign key, and that field holds currency codes
        expect(amount?.links?.currency).toBeDefined();
        const currencies = new Set(Intl.supportedValuesOf('currency'));
        const values = result.resources.RootEntities.map((row) => row[amount?.links?.currency ?? '']);
        expect(values.filter((value) => !currencies.has(String(value)))).toEqual([]);
    });

    it('gives the unit field of a measured distance a length unit', async () => {
        // Given a measured field whose own role is a distance, named by a meaningless field
        const content = readFileSync(
            new URL('./fixtures/structural-synthetic.metadata.xml', import.meta.url),
            'utf8'
        ).replace(
            '<Property Name="Kgh" Type="Edm.Decimal" Precision="10" Scale="2"/>',
            '<Property Name="Kgh" Type="Edm.Decimal" Precision="10" Scale="2"><Annotation Term="Common.Label" String="Distance"/></Property>'
        );
        const graph = parseServiceMetadata({ format: 'edmx', content }, { urlPath: '/units', odataVersion: '4.0' });
        const result = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content },
                service: { urlPath: '/units', odataVersion: '4.0' },
                targets: graph.entities.map(({ entitySetName }) => ({
                    name: entitySetName,
                    kind: 'entity-set' as const
                })),
                existingData: {}
            },
            { mode: 'deterministic', rowsPerEntity: 10, seed: 1 }
        );
        // Then its unit field is routed to a length unit
        expect(result.semanticRoles?.['Kors.Khi']).toBe('length_unit');
    });

    it.each([
        { set: 'Deliveries', quantity: 'Weight', unit: 'WeightCode', help: 'MeasureGroups', key: 'GroupCode' },
        { set: 'Infusions', quantity: 'Dose', unit: 'DoseMeasure', help: 'Measures', key: 'Entry' },
        { set: 'Meters', quantity: 'Reading', unit: 'ReadIn', help: 'Scales', key: 'ScaleCode' },
        { set: 'Kor', quantity: 'Qy', unit: 'Qx', help: 'Vus', key: 'Vk' }
    ])('takes the $unit of the $quantity of $set from a value help of units', async (names) => {
        // Given a unit field that chooses from a value help whose key says nothing about units
        const { set, quantity, unit, help, key } = names;
        const content = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
<edmx:Reference Uri="https://example.invalid/m.xml"><edmx:Include Namespace="Org.OData.Measures.V1" Alias="Measures"/></edmx:Reference>
<edmx:Reference Uri="https://example.invalid/c.xml"><edmx:Include Namespace="com.sap.vocabularies.Common.v1" Alias="Common"/></edmx:Reference>
<edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="T"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="${quantity}" Type="Edm.Decimal" Precision="13" Scale="3"><Annotation Term="Measures.Unit" Path="${unit}"/></Property>
<Property Name="${unit}" Type="Edm.String" MaxLength="3"><Annotation Term="Common.ValueList"><Record>
<PropertyValue Property="CollectionPath" String="${help}"/><PropertyValue Property="Parameters"><Collection>
<Record Type="Common.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${unit}"/><PropertyValue Property="ValueListProperty" String="${key}"/></Record>
</Collection></PropertyValue></Record></Annotation></Property></EntityType>
<EntityType Name="H"><Key><PropertyRef Name="${key}"/></Key><Property Name="${key}" Type="Edm.String" MaxLength="4" Nullable="false"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="${set}" EntityType="Demo.T"/><EntitySet Name="${help}" EntityType="Demo.H"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
        // When both sets are generated
        const { resources } = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content },
                service: { urlPath: '/units', odataVersion: '4.0' },
                targets: [set, help].map((name) => ({ name, kind: 'entity-set' as const })),
                existingData: {}
            },
            { mode: 'deterministic', rowsPerEntity: 5, seed: 1 }
        );
        // Then the value help lists units, and the records hold different ones of them
        const listed = new Set(resources[help].map((row) => row[key]));
        const held = resources[set].map((row) => row[unit]);
        expect([...listed].filter((value) => !UNITS.has(String(value).toUpperCase()))).toEqual([]);
        expect(held.filter((value) => !listed.has(value))).toEqual([]);
        expect(new Set(held).size).toBeGreaterThan(1);
    });
});

describe('Measures.Unit through any vocabulary alias', () => {
    /**
     * A quantity whose unit field has a meaningless name, annotated through the given alias of a vocabulary.
     * @param namespace the referenced vocabulary namespace
     * @param alias the alias the document gives it
     * @returns the metadata
     */
    const metadata = (
        namespace: string,
        alias: string
    ): string => `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
<edmx:Reference Uri="https://example.invalid/vocabulary.xml"><edmx:Include Namespace="${namespace}" Alias="${alias}"/></edmx:Reference>
<edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="T"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="Qy" Type="Edm.Decimal" Precision="13" Scale="3"><Annotation Term="${alias}.Unit" Path="Qx"/></Property>
<Property Name="Qx" Type="Edm.String" MaxLength="3"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="Ts" EntityType="Demo.T"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
    const unitValues = async (content: string): Promise<unknown[]> => {
        const result = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content },
                service: { urlPath: '/units', odataVersion: '4.0' },
                targets: [{ name: 'Ts', kind: 'entity-set' }],
                existingData: {}
            },
            { mode: 'deterministic', rowsPerEntity: 5, seed: 1 }
        );
        return result.resources.Ts.map(({ Qx }) => Qx);
    };

    /** The values the field gets when nothing names it a unit. */
    const unannotatedValues = (): Promise<unknown[]> =>
        unitValues(metadata('Org.OData.Measures.V1', 'Measures').replace(/<Annotation [^>]*\/>/u, ''));

    it.each(['Measures', 'M', 'SAP__measures'])('writes unit codes when the vocabulary alias is %s', async (alias) => {
        // given a unit field named only by its Measures.Unit annotation, when generating, then it holds units
        const values = await unitValues(metadata('Org.OData.Measures.V1', alias));
        expect(values).not.toEqual(await unannotatedValues());
        expect(values.every((value) => typeof value === 'string' && UNITS.has(value.toUpperCase()))).toBe(true);
    });

    it('does not read the Unit term of another vocabulary as Measures.Unit', async () => {
        // given an alias that merely contains "Measures" but names another vocabulary
        const values = await unitValues(metadata('Example.Custom.V1', 'Measures2'));
        // then the field is treated as if nothing named it a unit
        expect(values).toEqual(await unannotatedValues());
    });
});
