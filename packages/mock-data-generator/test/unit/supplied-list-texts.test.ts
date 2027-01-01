import { finalizeSemanticServiceWorld } from '../../src/generation/service-world.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { SchemaGraph } from '../../src/schema/graph.js';
import type { MockDataRow } from '../../src/types.js';

const COMMON = 'com.sap.vocabularies.Common.v1';

/** A record that takes a code and its text from a value help, which names the text in its own way. */
interface Names {
    domain: string;
    code: string;
    text: string;
    listedText: string;
}

const DOMAINS: ReadonlyArray<Names> = [
    { domain: 'procurement', code: 'Supplier', text: 'SupplierName', listedText: 'BusinessPartnerName' },
    { domain: 'health', code: 'Clinic', text: 'ClinicTitle', listedText: 'FacilityDescription' },
    { domain: 'library', code: 'Branch', text: 'BranchName', listedText: 'SiteName' },
    { domain: 'meaningless', code: 'Qa', text: 'Qb', listedText: 'Qcdef' }
];

/**
 * The service of the record and its value help.
 *
 * @param names the names of the service
 * @param names.code the code
 * @param names.text the text of the record
 * @param names.listedText the text of the value help
 * @param direction how the value list maps the text: `Out` returns it, `InOut` filters by it too
 * @returns the schema
 */
function listedGraph({ code, text, listedText }: Names, direction: 'Out' | 'InOut'): SchemaGraph {
    const parameter = (kind: string, local: string, column: string): string =>
        `<Record Type="${COMMON}.ValueListParameter${kind}"><PropertyValue Property="LocalDataProperty" PropertyPath="${local}"/><PropertyValue Property="ValueListProperty" String="${column}"/></Record>`;
    const list = `<Annotation Term="${COMMON}.ValueList"><Record><PropertyValue Property="CollectionPath" String="Choices"/><PropertyValue Property="Parameters"><Collection>${parameter('InOut', code, code)}${parameter(direction, text, listedText)}</Collection></PropertyValue></Record></Annotation>`;
    const named = (name: string): string => `<Annotation Term="${COMMON}.Text" Path="${name}"/>`;
    const property = (name: string, content = ''): string =>
        `<Property Name="${name}" Type="Edm.String" MaxLength="40">${content}</Property>`;
    return parseEdmx(`<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="Record"><Key><PropertyRef Name="ID"/></Key>${property('ID')}${property(code, list)}${property(text)}</EntityType>
<EntityType Name="Choice"><Key><PropertyRef Name="${code}"/></Key>${property(code, named(listedText))}${property(listedText)}</EntityType>
<EntityContainer Name="C"><EntitySet Name="Records" EntityType="Demo.Record"/><EntitySet Name="Choices" EntityType="Demo.Choice"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`);
}

/**
 * The record after its value list was applied, over a value help with one row the caller supplied.
 *
 * @param names the names of the service
 * @param direction how the value list maps the text
 * @param held the text the row of the value help holds
 * @returns the record
 */
function linkedRecord(names: Names, direction: 'Out' | 'InOut', held: string): MockDataRow {
    const choices = [{ [names.code]: 'C100', [names.listedText]: held }];
    return finalizeSemanticServiceWorld({
        graph: listedGraph(names, direction),
        resources: { Records: [{ ID: 'R1', [names.code]: 'C100', [names.text]: 'Lakeside' }], Choices: choices },
        existingData: {
            Choices: { contributor: { present: false }, initialRows: { source: 'json', present: true, rows: choices } }
        },
        seed: 1
    }).Records[0];
}

describe('the text of a code in a supplied value help', () => {
    it.each(DOMAINS)('replaces no text when it is the value written where none is known ($domain)', (names) => {
        // Given a supplied row with such a value, When the record takes the text, Then it keeps its own
        const record = linkedRecord(names, 'Out', `${names.listedText}_0`);
        expect(record).toEqual({ ID: 'R1', [names.code]: 'C100', [names.text]: 'Lakeside' });
    });

    it.each(DOMAINS)('is shown by the record when it is a text ($domain)', (names) => {
        // Given a supplied row with a text, When the record takes it, Then it shows that text
        const record = linkedRecord(names, 'Out', 'Riverton');
        expect(record[names.text]).toBe('Riverton');
    });

    it.each(DOMAINS)('is shown by the record when the value help filters by it ($domain)', (names) => {
        // Given a text the value help finds the row through, When the record takes it, Then both hold the same
        const held = `${names.listedText}_0`;
        expect(linkedRecord(names, 'InOut', held)[names.text]).toBe(held);
    });
});
