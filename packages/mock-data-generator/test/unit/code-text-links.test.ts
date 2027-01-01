import { generateService } from '../../src/public.js';
import { codeNames, type CodeTextReconciliation, type CodeTextResult } from '../../src/generation/code-texts.js';
import { finalizeSemanticServiceWorld } from '../../src/generation/service-world.js';
import { generateServiceForTesting } from '../../src/index.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { ExistingMockData, MockDataRow } from '../../src/types.js';

const VALUE_LIST = 'com.sap.vocabularies.Common.v1.ValueList';

/**
 * Show the text of every code of the rows.
 *
 * @param input the rows, the plan and what is fixed
 * @returns the rows and the properties written, by entity set
 */
function reconcileCodeTexts(input: CodeTextReconciliation): CodeTextResult {
    return codeNames(input).show(input.resources, input.projectedProperties);
}

/**
 * A value list annotation that maps fields of the same name.
 *
 * @param collection the entity set it reads
 * @param fields the owner's fields with the column each takes
 * @param shown the columns the list only displays
 * @returns the annotation
 */
function valueList(
    collection: string,
    fields: Readonly<Record<string, string>>,
    shown: ReadonlyArray<string> = []
): string {
    const parameters = Object.entries(fields).map(
        ([local, column]) =>
            `<Record Type="${VALUE_LIST}ParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${local}"/><PropertyValue Property="ValueListProperty" String="${column}"/></Record>`
    );
    shown.forEach((column) =>
        parameters.push(
            `<Record Type="${VALUE_LIST}ParameterDisplayOnly"><PropertyValue Property="ValueListProperty" String="${column}"/></Record>`
        )
    );
    return `<Annotation Term="${VALUE_LIST}"><Record><PropertyValue Property="CollectionPath" String="${collection}"/><PropertyValue Property="Parameters"><Collection>${parameters.join('')}</Collection></PropertyValue></Record></Annotation>`;
}

/**
 * A string field.
 *
 * @param name the field
 * @param annotations its annotations
 * @param maxLength its length
 * @returns the property element
 */
function field(name: string, annotations = '', maxLength = 10): string {
    return `<Property Name="${name}" Type="Edm.String" MaxLength="${maxLength}" Nullable="false">${annotations}</Property>`;
}

/**
 * A field that holds a text.
 *
 * @param name the field
 * @returns the property element
 */
function textField(name: string): string {
    return field(name, '', 40);
}

/**
 * The `Common.Text` annotation of a code.
 *
 * @param path the text field
 * @returns the annotation
 */
function textOf(path: string): string {
    return `<Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="${path}"/>`;
}

/**
 * A schema of entity sets named like their types.
 *
 * @param types the keys and the property elements of each type
 * @returns the EDMX document
 */
function schemaOf(types: Readonly<Record<string, { keys: ReadonlyArray<string>; fields: string }>>): string {
    const entityTypes = Object.entries(types).map(
        ([name, { keys, fields }]) =>
            `<EntityType Name="${name}"><Key>${keys.map((key) => `<PropertyRef Name="${key}"/>`).join('')}</Key>${fields}</EntityType>`
    );
    const sets = Object.keys(types).map((name) => `<EntitySet Name="${name}" EntityType="Demo.${name}"/>`);
    return `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">${entityTypes.join('')}<EntityContainer Name="C">${sets.join('')}</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
}

/**
 * The rows after linking.
 *
 * @param metadata the EDMX document
 * @param resources the rows as the tiers wrote them
 * @param supplied the rows the caller supplied
 * @returns the linked rows by entity set
 */
function link(
    metadata: string,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    supplied: Readonly<Record<string, ReadonlyArray<MockDataRow>>> = {}
): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const existingData = Object.fromEntries(
        Object.entries(supplied).map(([name, rows]): [string, ExistingMockData] => [
            name,
            { contributor: { present: false }, initialRows: { source: 'json', present: true, rows } }
        ])
    );
    return finalizeSemanticServiceWorld({ graph: parseEdmx(metadata), resources, existingData, seed: 1 });
}

const TITLES = ['Alder', 'Birch', 'Cedar'];

/** A record that takes an item from a list whose rows an area and an item identify. */
const DOMAINS = [
    { domain: 'library', area: 'Branch', areaName: 'BranchTitle', item: 'Shelf', itemName: 'ShelfName' },
    { domain: 'farming', area: 'Herd', areaName: 'HerdLabel', item: 'Stall', itemName: 'StallText' },
    { domain: 'port', area: 'Harbour', areaName: 'HarbourTitle', item: 'Berth', itemName: 'BerthDescription' },
    { domain: 'meaningless', area: 'Qa', areaName: 'Qb', item: 'Qc', itemName: 'QcText' }
];

describe('the text of a code that a value help names', () => {
    it.each(DOMAINS)('comes from the column of the code, not from another key ($domain)', (names) => {
        // Given a list with a declared text for its first key, while the second key's text is named after it
        const { area, areaName, item, itemName } = names;
        const metadata = schemaOf({
            Records: {
                keys: ['ID'],
                fields: `${field('ID')}${field(area)}${field(item, textOf(itemName) + valueList('Items', { [area]: area, [item]: item }))}${textField(itemName)}`
            },
            Items: {
                keys: [area, item],
                fields: `${field(area, textOf(areaName))}${textField(areaName)}${field(item)}${textField(itemName)}`
            }
        });
        const items = TITLES.map((title, index) => ({
            [area]: `A${index}`,
            [areaName]: `Area ${title}`,
            [item]: `I${index}`,
            [itemName]: `Item ${title}`
        }));
        const records = items.map((row, index) => ({
            ID: `R${index}`,
            [area]: row[area],
            [item]: row[item],
            [itemName]: `Draft ${index}`
        }));
        // When the rows are linked
        const linked = link(metadata, { Records: records, Items: items });
        // Then each record names its item as the list does, and never after the area
        const shown = (row: MockDataRow): string => JSON.stringify([row[area], row[item], row[itemName]]);
        expect(linked.Items.map(shown)).toEqual(expect.arrayContaining(linked.Records.map(shown)));
        expect(linked.Records.filter((row) => String(row[itemName]).startsWith('Area'))).toEqual([]);
    });

    it.each(DOMAINS)('is not borrowed from another key when the code has none ($domain)', (names) => {
        // Given a list that names its first key only, and a record that takes the second key
        const { area, areaName, item, itemName } = names;
        const metadata = schemaOf({
            Records: {
                keys: ['ID'],
                fields: `${field('ID')}${field(area)}${field(item, textOf(itemName) + valueList('Items', { [area]: area, [item]: item }))}${textField(itemName)}`
            },
            Items: {
                keys: [area, item],
                fields: `${field(area, textOf(areaName))}${textField(areaName)}${field(item)}`
            }
        });
        const items = TITLES.map((title, index) => ({
            [area]: `A${index}`,
            [areaName]: `Area ${title}`,
            [item]: `I${index}`
        }));
        const records = items.map((row, index) => ({
            ID: `R${index}`,
            [area]: row[area],
            [item]: row[item],
            [itemName]: `Draft ${index}`
        }));
        // When the rows are linked
        const linked = link(metadata, { Records: records, Items: items });
        // Then the records keep names of their own
        expect(linked.Records.map((row) => row[itemName])).toEqual(['Draft 0', 'Draft 1', 'Draft 2']);
    });

    it.each(DOMAINS)('is the text of the row when the code identifies it beside the key ($domain)', (names) => {
        // Given a list keyed by one code, with its text, whose other column a record takes (a refactor regression test)
        const { area, areaName, item, itemName } = names;
        const metadata = schemaOf({
            Records: {
                keys: ['ID'],
                fields: `${field('ID')}${field(area)}${field(item, textOf(itemName) + valueList('Items', { [item]: item, [area]: area }))}${textField(itemName)}`
            },
            Items: { keys: [area], fields: `${field(area, textOf(areaName))}${textField(areaName)}${field(item)}` }
        });
        const items = TITLES.map((title, index) => ({
            [area]: `A${index}`,
            [areaName]: `Area ${title}`,
            [item]: `I${index}`
        }));
        const records = items.map((row, index) => ({
            ID: `R${index}`,
            [area]: row[area],
            [item]: row[item],
            [itemName]: `Draft ${index}`
        }));
        // When the rows are linked
        const linked = link(metadata, { Records: records, Items: items });
        // Then each record shows the text of the row it takes
        const listed = new Map(linked.Items.map((row) => [row[item], row[areaName]]));
        expect(linked.Records.map((row) => row[itemName])).toEqual(linked.Records.map((row) => listed.get(row[item])));
    });

    it.each(DOMAINS)('is left to the record when the row of the list has no text ($domain)', async (names) => {
        // Given a supplied list that has no text for its second item
        const { item, itemName } = names;
        const content = schemaOf({
            Records: {
                keys: ['ID'],
                fields: `${field('ID')}${field(item, textOf(itemName) + valueList('Items', { [item]: item }))}${textField(itemName)}`
            },
            Items: { keys: [item], fields: `${field(item, textOf(itemName))}${textField(itemName)}` }
        });
        const items = TITLES.map((title, index) => ({
            [item]: `I${index}`,
            [itemName]: index === 1 ? null : `Item ${title}`
        }));
        // When records are generated
        const { resources } = await generateService(
            {
                metadata: { format: 'edmx', content },
                service: { urlPath: '/srv/', odataVersion: '4.0' },
                targets: [{ name: 'Records', kind: 'entity-set' }],
                existingData: {
                    Items: {
                        contributor: { present: false },
                        initialRows: { source: 'json', present: true, rows: items }
                    }
                }
            },
            { mode: 'deterministic', rowsPerEntity: 9, seed: 1 }
        );
        // Then every item is used, and a record shows the text of the list or, without one, a text of its own
        const listed = new Map<unknown, string | null>(items.map((row) => [row[item], row[itemName]]));
        expect(new Set(resources.Records.map((row) => row[item]))).toEqual(new Set(listed.keys()));
        for (const row of resources.Records) {
            const text = listed.get(row[item]);
            if (text === null) {
                expect(row[itemName]).toBeTruthy();
                expect([...listed.values()]).not.toContain(row[itemName]);
            } else {
                expect(row[itemName]).toBe(text);
            }
        }
    });

    it.each(DOMAINS)('is one text through value helps that read each other ($domain)', (names) => {
        // Given a record that takes a code from a list which takes its codes from a second list, each with a text
        const { item, itemName } = names;
        const listed = (collection: string): string => field(item, valueList(collection, { [item]: item }));
        const metadata = schemaOf({
            Records: { keys: ['ID'], fields: `${field('ID')}${listed('Items')}${textField(itemName)}` },
            Items: { keys: [item], fields: `${listed('Origins')}${textField(itemName)}` },
            Origins: { keys: [item], fields: `${field(item)}${textField(itemName)}` }
        });
        const rows = (prefix: string): MockDataRow[] =>
            TITLES.map((title, index) => ({ [item]: `I${index}`, [itemName]: `${prefix} ${title}` }));
        // When the rows are linked
        const linked = link(metadata, {
            Records: rows('Draft').map((row, index) => ({ ID: `R${index}`, ...row })),
            Items: rows('Item'),
            Origins: rows('Origin')
        });
        // Then a code has the same text in all three
        const texts = new Map<unknown, Set<unknown>>();
        for (const row of [...linked.Records, ...linked.Items, ...linked.Origins]) {
            texts.set(row[item], (texts.get(row[item]) ?? new Set()).add(row[itemName]));
        }
        expect([...texts.values()].map(({ size }) => size)).toEqual([...texts].map(() => 1));
    });
});

describe('a text of a value help that names something else', () => {
    it.each(DOMAINS)('is not shown for a column with a value help of its own ($domain)', (names) => {
        // Given a list of items, each with the area it belongs to, and a record that picks an area from it
        const { area, areaName, item, itemName } = names;
        const metadata = schemaOf({
            Records: {
                keys: ['ID'],
                fields: `${field('ID')}${field(area, textOf(areaName) + valueList('Items', { [area]: area }, [item, itemName]))}${textField(areaName)}`
            },
            Items: {
                keys: [item],
                fields: `${field(item, textOf(itemName))}${textField(itemName)}${field(area, valueList('Areas', { [area]: area }))}`
            },
            Areas: { keys: [area], fields: `${field(area, textOf(areaName))}${textField(areaName)}` }
        });
        const areas = TITLES.map((title, index) => ({ [area]: `A${index}`, [areaName]: `Area ${title}` }));
        const items = TITLES.map((title, index) => ({
            [item]: `I${index}`,
            [itemName]: `Item ${title}`,
            [area]: `A${index}`
        }));
        const records = areas.map((row, index) => ({ ...row, ID: `R${index}`, [areaName]: `Draft ${index}` }));
        // When the rows are linked
        const linked = link(metadata, { Records: records, Items: items, Areas: areas });
        // Then each record shows the name of its area, and every item keeps its own
        expect(linked.Records.map((row) => row[areaName])).toEqual(areas.map((row) => row[areaName]));
        expect(linked.Items.map((row) => row[itemName])).toEqual(items.map((row) => row[itemName]));
    });

    it.each(DOMAINS)('is not shown for a code when it is the text of another code of the row ($domain)', (names) => {
        // Given a list whose key fills the item of a record, and a record that picks a person's area through it
        const { area, areaName, item, itemName } = names;
        const metadata = schemaOf({
            Records: {
                keys: ['ID'],
                fields: `${field('ID')}${field(item, textOf(itemName))}${textField(itemName)}${field(area, textOf(areaName) + valueList('Items', { [area]: area, [item]: item }))}${textField(areaName)}`
            },
            Items: { keys: [item], fields: `${field(item, textOf(itemName))}${textField(itemName)}${field(area)}` }
        });
        const items = TITLES.map((title, index) => ({
            [item]: `I${index}`,
            [itemName]: `Item ${title}`,
            [area]: `A${index}`
        }));
        const records = items.map((row, index) => ({
            ID: `R${index}`,
            ...row,
            [areaName]: `Area ${TITLES[index]}`
        }));
        // When the rows are linked
        const linked = link(metadata, { Records: records, Items: items });
        // Then the area keeps its own text and never shows the one of the item
        expect(linked.Records).toEqual(records);
    });
});

describe('a text that several codes show', () => {
    it.each([
        { domain: 'plants', first: 'Plant', second: 'RepairPlant', text: 'PlantName' },
        { domain: 'crews', first: 'Pilot', second: 'Standby', text: 'CrewText' },
        { domain: 'meaningless', first: 'Qa', second: 'Qb', text: 'Qc' }
    ])('names each of them in every row ($domain)', ({ first, second, text }) => {
        // Given two codes that declare the same text, in rows that share one code or the other
        const metadata = schemaOf({
            Records: {
                keys: ['ID'],
                fields: `${field('ID')}${field(first, textOf(text))}${field(second, textOf(text))}${textField(text)}`
            }
        });
        const rows = [
            { ID: 'R0', [first]: 'F1', [second]: 'S1', [text]: 'Alder' },
            { ID: 'R1', [first]: 'F2', [second]: 'S1', [text]: 'Birch' },
            { ID: 'R2', [first]: 'F2', [second]: 'S2', [text]: 'Cedar' },
            { ID: 'R3', [first]: 'F3', [second]: 'S3', [text]: 'Damson' }
        ];
        // When the texts are reconciled
        const { resources } = reconcileCodeTexts({
            graph: parseEdmx(metadata),
            resources: { Records: rows },
            existingData: {},
            classifications: new Map()
        });
        // Then the rows that share a code share the text, and the other row keeps its own
        expect(resources.Records.map((row) => row[text])).toEqual(['Alder', 'Alder', 'Alder', 'Damson']);
    });

    it.each([
        { domain: 'languages', role: 'language', codes: ['DE', 'ES', 'FR'], texts: ['German', 'Spanish', 'French'] },
        { domain: 'countries', role: 'country', codes: ['DE', 'ES', 'FR'], texts: ['Germany', 'Spain', 'France'] },
        {
            domain: 'currencies',
            role: 'currency',
            codes: ['EUR', 'USD', 'JPY'],
            texts: ['Euro', 'US Dollar', 'Japanese Yen']
        }
    ])('leaves each code its own record name ($domain)', ({ role, codes, texts }) => {
        // Given records, read before their list, that hold two codes with a record name each and show one text
        const metadata = schemaOf({
            Acts: {
                keys: ['ID'],
                fields: `${field('ID')}${field('Qa', textOf('Qc') + valueList('Items', { Qa: 'Code' }))}${field('Qb', textOf('Qc') + valueList('Items', { Qb: 'Code' }))}${textField('Qc')}`
            },
            Items: { keys: ['Code'], fields: `${field('Code', textOf('Title'))}${textField('Title')}` }
        });
        const rows = codes.map((code, index) => ({
            ID: `R${index}`,
            Qa: code,
            Qb: codes[(index + 1) % codes.length],
            Qc: `Draft ${index}`
        }));
        const items = codes.map((code, index) => ({ Code: code, Title: `Title ${index}` }));
        const classification = { role, tier: 'T1' as const, confidence: 1, source: 'metadata' as const };
        // When the texts are reconciled
        const { resources } = reconcileCodeTexts({
            graph: parseEdmx(metadata),
            resources: { Acts: rows, Items: items },
            existingData: {},
            classifications: new Map(['Acts.Qa', 'Acts.Qb', 'Items.Code'].map((key) => [key, classification]))
        });
        // Then the list names every code as its record does, and each row shows the name of a code it holds
        expect(resources.Items.map((row) => row.Title)).toEqual(texts);
        resources.Acts.forEach((row, index) => {
            expect([texts[index], texts[(index + 1) % texts.length]]).toContain(row.Qc);
        });
    });

    it.each(DOMAINS)('does not name a code that another value help defines ($domain)', (names) => {
        // Given records before their lists, each with an area and an item from two lists, that show one text
        const { area, item, itemName } = names;
        const metadata = schemaOf({
            Acts: {
                keys: ['ID'],
                fields: `${field('ID')}${field(area, textOf('Shown') + valueList('Areas', { [area]: 'Code' }))}${field(item, textOf('Shown') + valueList('Items', { [item]: 'Code' }))}${textField('Shown')}`
            },
            Areas: { keys: ['Code'], fields: `${field('Code', textOf('Title'))}${textField('Title')}` },
            Items: { keys: ['Code'], fields: `${field('Code', textOf(itemName))}${textField(itemName)}` }
        });
        const areas = TITLES.map((title, index) => ({ Code: `A${index}`, Title: `Area ${title}` }));
        const items = TITLES.map((title, index) => ({ Code: `I${index}`, [itemName]: `Item ${title}` }));
        const records = areas.map((row, index) => ({
            ID: `R${index}`,
            [area]: row.Code,
            [item]: `I${index}`,
            Shown: row.Title
        }));
        // When the texts are reconciled
        const { resources } = reconcileCodeTexts({
            graph: parseEdmx(metadata),
            resources: { Acts: records, Areas: areas, Items: items },
            existingData: {},
            classifications: new Map()
        });
        // Then both lists keep the names of their own codes, and the records show the first one
        expect(resources.Areas).toEqual(areas);
        expect(resources.Items).toEqual(items);
        expect(resources.Acts.map((row) => row.Shown)).toEqual(areas.map((row) => row.Title));
    });
});

describe('a text that a relationship refers to', () => {
    it.each(DOMAINS)('has a value in every row, which its readers show ($domain)', async (names) => {
        // Given a list of codes and texts, and a record that refers to a row of it by the text
        const { item, itemName } = names;
        const reference = `<NavigationProperty Name="to_Item" Type="Demo.Items"><ReferentialConstraint Property="ItemRef" ReferencedProperty="${itemName}"/></NavigationProperty>`;
        const metadata = schemaOf({
            Records: {
                keys: ['ID'],
                fields: `${field('ID')}${field(item, textOf(itemName) + valueList('Items', { [item]: item }))}${textField(itemName)}${textField('ItemRef')}${reference}`
            },
            Items: { keys: [item], fields: `${field(item, textOf(itemName))}${textField(itemName)}` }
        });
        // When rows are generated
        const { resources } = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content: metadata },
                service: { urlPath: '/x', odataVersion: '4.0' },
                targets: ['Records', 'Items'].map((name) => ({ name, kind: 'entity-set' as const })),
                existingData: {}
            },
            { rowsPerEntity: 5, seed: 1 }
        );
        // Then no text is empty, each record shows the text of its code, and each reference names a row
        const listed = new Map(resources.Items.map((row) => [row[item], row[itemName]]));
        expect(resources.Items.filter((row) => !row[itemName])).toEqual([]);
        expect(resources.Records.map((row) => row[itemName])).toEqual(
            resources.Records.map((row) => listed.get(row[item]))
        );
        expect([...listed.values()]).toEqual(expect.arrayContaining(resources.Records.map((row) => row.ItemRef)));
    });
});
