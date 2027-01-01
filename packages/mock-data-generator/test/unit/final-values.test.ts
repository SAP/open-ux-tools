import { fittedText } from '../../src/generation/code-texts.js';
import { generateServiceForTesting } from '../../src/index.js';
import type { SchemaProperty } from '../../src/schema/graph.js';
import type { MockDataRow } from '../../src/types.js';

const COMMON = 'com.sap.vocabularies.Common.v1';

/**
 * An OData V4 document with one entity set `<Name>s` per entity type.
 *
 * @param types entity type name to its properties; the first property is the key
 * @returns the EDMX document
 */
function edmx(types: Readonly<Record<string, ReadonlyArray<string>>>): string {
    const entityTypes = Object.entries(types).map(([name, properties]) => {
        const key = /Name="([^"]+)"/u.exec(properties[0])?.[1];
        return `<EntityType Name="${name}"><Key><PropertyRef Name="${key}"/></Key>${properties.join('')}</EntityType>`;
    });
    const sets = Object.keys(types).map((name) => `<EntitySet Name="${name}s" EntityType="Demo.${name}"/>`);
    return `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">${entityTypes.join('')}<EntityContainer Name="C">${sets.join('')}</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
}

/**
 * A string property.
 *
 * @param name the property name
 * @param maxLength its maximum length
 * @param annotations its annotations
 * @returns the element
 */
function text(name: string, maxLength: number, annotations = ''): string {
    return `<Property Name="${name}" Type="Edm.String" MaxLength="${maxLength}" Nullable="false">${annotations}</Property>`;
}

/**
 * A value list on the set `Helps` that shows only the rows of one kind.
 *
 * @param local the field the list belongs to
 * @param column the value-help column with its values
 * @param kindColumn the value-help column that holds the kind
 * @param kind the constant the list compares the kind with
 * @returns the annotation
 */
function listOfKind(local: string, column: string, kindColumn: string, kind: string): string {
    return `<Annotation Term="${COMMON}.ValueList"><Record><PropertyValue Property="CollectionPath" String="Helps"/><PropertyValue Property="Parameters"><Collection>
<Record Type="${COMMON}.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${local}"/><PropertyValue Property="ValueListProperty" String="${column}"/></Record>
<Record Type="${COMMON}.ValueListParameterConstant"><PropertyValue Property="ValueListProperty" String="${kindColumn}"/><PropertyValue Property="Constant" String="${kind}"/></Record>
</Collection></PropertyValue></Record></Annotation>`;
}

/**
 * The rows generated for every entity set of a document.
 *
 * @param content the EDMX document
 * @returns the rows by entity set
 */
async function generate(content: string): Promise<Readonly<Record<string, ReadonlyArray<MockDataRow>>>> {
    const targets = [...content.matchAll(/<EntitySet Name="([^"]+)"/gu)].map(([, name]) => ({
        name,
        kind: 'entity-set' as const
    }));
    const request = {
        metadata: { format: 'edmx' as const, content },
        service: { urlPath: '/demo/', odataVersion: '4.0' as const },
        targets,
        existingData: {}
    };
    return (await generateServiceForTesting(request, { mode: 'deterministic', seed: 1, rowsPerEntity: 6 })).resources;
}

describe('values that later steps copy or compare', () => {
    it.each([
        { domain: 'finance', record: 'Ledger', fields: ['Segment01Value', 'Segment02Value'], kind: 'SegmentField' },
        { domain: 'health', record: 'Patient', fields: ['Finding01Code', 'Finding02Code'], kind: 'FindingField' },
        { domain: 'logistics', record: 'Parcel', fields: ['Trait01Value', 'Trait02Value'], kind: 'TraitField' },
        { domain: 'meaningless', record: 'Qa', fields: ['Qb01Zz', 'Qb02Zz'], kind: 'Qc' }
    ])('keep the constant a value list filters by ($domain)', async ({ record, fields, kind }) => {
        // Given one value help for several fields, each of which shows the rows that name the field
        const content = edmx({
            [record]: [
                '<Property Name="ID" Type="Edm.Int32" Nullable="false"/>',
                ...fields.map((field) => text(field, 20, listOfKind(field, 'Entry', kind, field)))
            ],
            Help: [text('Entry', 20), text(kind, 40)]
        });
        // When the service is generated
        const resources = await generate(content);
        // Then each field finds its values among the rows its list shows
        for (const field of fields) {
            const shown = new Set(resources.Helps.filter((row) => row[kind] === field).map(({ Entry }) => Entry));
            expect(shown.size).toBeGreaterThan(0);
            expect(resources[`${record}s`].every((row) => shown.has(row[field]))).toBe(true);
        }
    });

    it.each([
        { domain: 'finance', name: 'AuditCountText', count: 'AuditCount' },
        { domain: 'health', name: 'BedCountUserName', count: 'BedCount' },
        { domain: 'logistics', name: 'StockCountDescription', count: 'StockCount' }
    ])('hold no count in a name that mentions one ($domain)', async ({ name, count }) => {
        // Given a text named after a count, and a count kept in a string
        const content = edmx({
            Record: ['<Property Name="ID" Type="Edm.Int32" Nullable="false"/>', text(name, 60), text(count, 10)]
        });
        // When the service is generated
        const { Records } = await generate(content);
        // Then only the count is a number
        expect(Records.every((row) => !/^\d+$/u.test(String(row[name])))).toBe(true);
        expect(Records.every((row) => /^\d+$/u.test(String(row[count])))).toBe(true);
    });

    it('have the form of the field when the country of the row places them', async () => {
        // Given a city kept in upper case for searching, next to the country of the row
        const upperCase = `<Annotation Term="${COMMON}.IsUpperCase" Bool="true"/>`;
        const content = edmx({
            Address: [
                '<Property Name="ID" Type="Edm.Int32" Nullable="false"/>',
                text('Country', 3),
                text('CityName', 40, upperCase)
            ]
        });
        // When the service is generated
        const cities = (await generate(content)).Addresss.map(({ CityName }) => String(CityName));
        // Then every city is written in upper case
        expect(cities.every((city) => city !== '' && city === city.toUpperCase())).toBe(true);
    });

    it.each([
        { form: 'as it is', annotations: [], maxLength: 20, expected: 'PlantName_12' },
        { form: 'with its number when cut', annotations: [], maxLength: 8, expected: 'Plant_12' },
        {
            form: 'in upper case',
            annotations: [{ term: `${COMMON}.IsUpperCase`, value: true }],
            maxLength: 8,
            expected: 'PLANT_12'
        },
        {
            form: 'not at all in a field of digits',
            annotations: [{ term: `${COMMON}.IsDigitSequence`, value: true }],
            maxLength: 20,
            expected: undefined
        }
    ])('are copied $form', ({ annotations, maxLength, expected }) => {
        // Given a text field of some width and form
        const field: SchemaProperty = {
            name: 'Label',
            primitiveType: 'string',
            nullable: true,
            isKey: false,
            annotations,
            maxLength
        };
        // When a numbered text is fitted to it
        // Then it holds the text in its own form, and the number that tells the text from others
        expect(fittedText(field, 'PlantName_12')).toBe(expected);
    });
});
