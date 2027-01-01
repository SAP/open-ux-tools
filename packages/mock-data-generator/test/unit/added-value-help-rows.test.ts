import { generateDeterministicResources } from '../../src/generation/deterministic.js';
import { finalizeSemanticServiceWorld } from '../../src/generation/service-world.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { SchemaEntity, SchemaProperty } from '../../src/schema/graph.js';
import type { MockDataGeneratorDiagnostic, MockDataRow, SemanticClassification } from '../../src/types.js';

const VALUE_LIST = 'com.sap.vocabularies.Common.v1.ValueList';

/** Records keyed by a code that a value help lists together with its text. */
interface ListedService {
    record: string;
    code: string;
    text: string;
}

/**
 * The metadata of a service whose value help `Codes` lists the code the set `Records` is keyed by.
 *
 * @param service names of the service
 * @param service.record the type of the records
 * @param service.code the code
 * @param service.text the text of the code
 * @returns the EDMX document
 */
function listedService({ record, code, text }: ListedService): string {
    const named = `<Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="${text}"/>`;
    const parameter = (kind: string, local: string, column: string): string =>
        `<Record Type="${VALUE_LIST}Parameter${kind}">${local}<PropertyValue Property="ValueListProperty" String="${column}"/></Record>`;
    const list = `<Annotation Term="${VALUE_LIST}"><Record><PropertyValue Property="CollectionPath" String="Codes"/><PropertyValue Property="Parameters"><Collection>${parameter('InOut', `<PropertyValue Property="LocalDataProperty" PropertyPath="${code}"/>`, code)}${parameter('DisplayOnly', '', text)}</Collection></PropertyValue></Record></Annotation>`;
    const field = `<Property Name="${text}" Type="Edm.String" MaxLength="40"/>`;
    return `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="${record}"><Key><PropertyRef Name="${code}"/></Key><Property Name="${code}" Type="Edm.String" MaxLength="10" Nullable="false">${named}${list}</Property>${field}</EntityType>
<EntityType Name="Code"><Key><PropertyRef Name="${code}"/></Key><Property Name="${code}" Type="Edm.String" MaxLength="10" Nullable="false">${named}</Property>${field}</EntityType>
<EntityContainer Name="C"><EntitySet Name="Records" EntityType="Demo.${record}"/><EntitySet Name="Codes" EntityType="Demo.Code"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
}

const NAMES = ['Northwind', 'Lakeside', 'Hillcrest', 'Stonebridge', 'Maplewood', 'Riverton', 'Fairview', 'Ashford'];

/**
 * The text of each code of a set.
 *
 * @param rows the rows
 * @param service names of the service
 * @param service.code the code
 * @param service.text the text of the code
 * @returns the texts by code
 */
function textsByCode(rows: ReadonlyArray<MockDataRow>, { code, text }: ListedService): Record<string, unknown> {
    return Object.fromEntries(rows.map((row) => [String(row[code]), row[text]]));
}

describe('rows added to a value help for the codes of other rows', () => {
    const services = [
        { domain: 'finance', record: 'Ledger', code: 'Branch', text: 'BranchName' },
        { domain: 'health', record: 'Rota', code: 'Clinic', text: 'ClinicTitle' },
        { domain: 'library', record: 'Loan', code: 'Shelf', text: 'ShelfDescription' },
        { domain: 'meaningless', record: 'Qa', code: 'Qb', text: 'Qc' }
    ];

    it.each(services)('get a text of their own ($domain)', (service) => {
        // Given records without texts whose codes the value help lacks
        const { code, text } = service;
        const resources = {
            Records: ['R1', 'R2', 'R3'].map((id) => ({ [code]: id, [text]: '' })),
            Codes: [
                { [code]: 'C1', [text]: 'Northwind' },
                { [code]: 'C2', [text]: 'Lakeside' }
            ]
        };
        // When the records are linked to their value help
        const linked = finalizeSemanticServiceWorld({
            graph: parseEdmx(listedService(service)),
            resources,
            existingData: {},
            seed: 1,
            drawValue: (_entitySet, _property, position) => NAMES[position % NAMES.length]
        });
        // Then every code has another text, and the records show the texts of their codes
        const listed = textsByCode(linked.Codes, service);
        expect(Object.keys(listed)).toEqual(['C1', 'C2', 'R1', 'R2', 'R3']);
        expect(new Set(Object.values(listed)).size).toBe(5);
        expect(listed).toEqual(expect.objectContaining(textsByCode(linked.Records, service)));
    });

    it.each(services)('get the text the records know them by ($domain)', (service) => {
        // Given a record that names its code
        const { code, text } = service;
        const resources = {
            Records: [{ [code]: 'R1', [text]: 'Hillcrest' }],
            Codes: [{ [code]: 'C1', [text]: 'Northwind' }]
        };
        // When it is linked to its value help
        const linked = finalizeSemanticServiceWorld({
            graph: parseEdmx(listedService(service)),
            resources,
            existingData: {},
            seed: 1,
            drawValue: () => 'Riverton'
        });
        // Then the value help takes over that name
        expect(textsByCode(linked.Codes, service)).toEqual({ C1: 'Northwind', R1: 'Hillcrest' });
        expect(linked.Records).toEqual(resources.Records);
    });

    it.each([
        { role: 'country', own: 'DE', ownName: 'Germany', added: 'FR', addedName: 'France' },
        { role: 'currency', own: 'EUR', ownName: 'Euro', added: 'JPY', addedName: 'Japanese Yen' },
        { role: 'language', own: 'EN', ownName: 'English', added: 'NL', addedName: 'Dutch' }
    ])('get the name of their record ($role)', ({ role, own, ownName, added, addedName }) => {
        // Given a value help of standard codes that lacks the code of a record
        const service = { record: 'Qa', code: 'Qb', text: 'Qc' };
        const planned: SemanticClassification = { role, confidence: 1, source: 'metadata' };
        const resources = { Records: [{ Qb: added, Qc: '' }], Codes: [{ Qb: own, Qc: ownName }] };
        // When the record is linked to its value help, and other names could be drawn
        const linked = finalizeSemanticServiceWorld({
            graph: parseEdmx(listedService(service)),
            resources,
            existingData: {},
            seed: 1,
            classifications: new Map([
                ['Records.Qb', planned],
                ['Codes.Qb', planned]
            ]),
            drawValue: () => 'Riverton'
        });
        // Then the added code has the name of its record
        expect(textsByCode(linked.Codes, service)).toEqual({ [own]: ownName, [added]: addedName });
    });

    it('keep the copied text when no other can be drawn', () => {
        // Given a value help whose texts cannot be drawn again
        const service = services[0];
        const { code, text } = service;
        const resources = { Records: [{ [code]: 'R1', [text]: '' }], Codes: [{ [code]: 'C1', [text]: 'Northwind' }] };
        // When a row is added to it
        const linked = finalizeSemanticServiceWorld({
            graph: parseEdmx(listedService(service)),
            resources,
            existingData: {},
            seed: 1
        });
        // Then the row has a text rather than none
        expect(textsByCode(linked.Codes, service)).toEqual({ C1: 'Northwind', R1: 'Northwind' });
    });
});

/** Records that take an offer with its class; a list of classes without texts decides which classes offers have. */
interface ClassifiedService {
    offer: string;
    kind: string;
    text: string;
}

/**
 * A property with its annotations.
 *
 * @param name the property
 * @param annotations the annotations
 * @returns the element
 */
function field(name: string, annotations = ''): string {
    return `<Property Name="${name}" Type="Edm.String" MaxLength="40">${annotations}</Property>`;
}

/**
 * A value list annotation whose parameters all go both ways.
 *
 * @param collection the entity set it reads
 * @param names the fields it maps to columns of the same name
 * @returns the annotation
 */
function listOf(collection: string, names: ReadonlyArray<string>): string {
    const parameters = names.map(
        (name) =>
            `<Record Type="${VALUE_LIST}ParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${name}"/><PropertyValue Property="ValueListProperty" String="${name}"/></Record>`
    );
    return `<Annotation Term="${VALUE_LIST}"><Record><PropertyValue Property="CollectionPath" String="${collection}"/><PropertyValue Property="Parameters"><Collection>${parameters.join('')}</Collection></PropertyValue></Record></Annotation>`;
}

/**
 * A `Common.Text` annotation.
 *
 * @param text the field that holds the text
 * @returns the annotation
 */
function textIn(text: string): string {
    return `<Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="${text}"/>`;
}

/**
 * A service of entity sets that are each keyed by their first field.
 *
 * @param sets the properties of each entity set, by name
 * @returns the EDMX document
 */
function keyedSets(sets: Readonly<Record<string, ReadonlyArray<readonly [string, string?]>>>): string {
    const types = Object.entries(sets).map(
        ([name, fields]) =>
            `<EntityType Name="${name}Type"><Key><PropertyRef Name="${fields[0][0]}"/></Key>${fields.map(([property, annotations]) => field(property, annotations)).join('')}</EntityType>`
    );
    const entitySets = Object.keys(sets).map((name) => `<EntitySet Name="${name}" EntityType="Demo.${name}Type"/>`);
    return `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">${types.join('')}<EntityContainer Name="C">${entitySets.join('')}</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
}

describe('a row that takes another code from a value help', () => {
    it.each([
        { domain: 'travel', offer: 'Flight', kind: 'Cabin', text: 'CabinName' },
        { domain: 'health', offer: 'Ward', kind: 'Care', text: 'CareText' },
        { domain: 'utilities', offer: 'Tariff', kind: 'Meter', text: 'MeterDescription' },
        { domain: 'meaningless', offer: 'Qa', kind: 'Qb', text: 'Qc' }
    ])('takes its text before other rows copy it ($domain)', ({ offer, kind, text }: ClassifiedService) => {
        // Given offers whose classes the list of classes does not know, and records that show an offer
        const graph = parseEdmx(
            keyedSets({
                Records: [['ID'], [offer, listOf('Offers', [offer, kind, text])], [kind, textIn(text)], [text]],
                Offers: [[offer], [kind, textIn(text) + listOf('Classes', [kind])], [text]],
                Classes: [[kind]]
            })
        );
        const offers = [
            { [offer]: 'O1', [kind]: 'K1', [text]: 'Northwind' },
            { [offer]: 'O2', [kind]: 'K2', [text]: 'Lakeside' }
        ];
        // When the rows are linked
        const linked = finalizeSemanticServiceWorld({
            graph,
            resources: {
                Records: offers.map((row, index) => ({ ID: `R${index}`, ...row })),
                Offers: offers,
                Classes: [{ [kind]: 'K8' }]
            },
            existingData: {},
            seed: 1,
            drawValue: () => 'Hillcrest'
        });
        // Then the class they all take has one text, and it is not that of the class they had
        const shown = [...linked.Offers, ...linked.Records].map((row) => [row[kind], row[text]]);
        expect(shown).toEqual(shown.map(() => ['K8', 'Hillcrest']));
    });
});

describe('a value-help row whose two codes show one text', () => {
    it.each([
        { domain: 'sales', code: 'Customer', other: 'Partner', text: 'PartnerName' },
        { domain: 'education', code: 'Student', other: 'Person', text: 'PersonName' },
        { domain: 'meaningless', code: 'Qa', other: 'Qb', text: 'Qc' }
    ])('is added once for each owner ($domain)', ({ code, other, text }) => {
        // Given owners whose code the value help lacks, and whose text another list fixes
        const graph = parseEdmx(
            keyedSets({
                Owners: [
                    [code, textIn(text) + listOf('Codes', [code, text])],
                    ['Area', listOf('Areas', ['Area', text])],
                    [text]
                ],
                Areas: [['Area'], [text]],
                Codes: [['Entry'], [other, textIn(text)], [code, textIn(text)], [text]]
            })
        );
        const areas = ['N1', 'N2', 'N3'].map((id, index) => ({ Area: id, [text]: NAMES[index] }));
        const resources = {
            Owners: areas.map((area, index) => ({ [code]: `A${index}`, ...area })),
            Areas: areas,
            Codes: [{ Entry: 'E001', [code]: 'C1', [other]: 'P1', [text]: 'Ashford' }]
        };
        // When the owners are linked to it
        const linked = finalizeSemanticServiceWorld({
            graph,
            resources,
            existingData: {},
            seed: 1,
            drawValue: (_entitySet, { name }, position) => (name === text ? NAMES[position] : `P${position + 1}`)
        });
        // Then it has one row more for each, with another second code, and the owners keep what they hold
        expect(linked.Codes).toHaveLength(4);
        expect(new Set(linked.Codes.map((row) => row[other])).size).toBe(4);
        expect(linked.Owners).toEqual(resources.Owners);
    });
});

describe('a row that a value help cannot take', () => {
    it.each([
        { domain: 'procurement', hub: 'Office', system: 'System', name: 'SystemName', record: 'Order' },
        { domain: 'health', hub: 'Ward', system: 'Clinic', name: 'ClinicTitle', record: 'Visit' },
        { domain: 'library', hub: 'Desk', system: 'Branch', name: 'BranchText', record: 'Loan' },
        { domain: 'meaningless', hub: 'Qa', system: 'Qb', name: 'Qc', record: 'Qd' }
    ])('is not added when its own value help names its code otherwise ($domain)', ({ hub, system, name, record }) => {
        // Given records keyed by a value that their value list reads from the names of a second value help's codes
        const contradicting = listOf('Hubs', [name]);
        const named = `${textIn(name)}${listOf('Systems', [system, name])}`;
        const content = keyedSets({
            Records: [[name, contradicting], [record]],
            Hubs: [[system, named], [name], [hub]],
            Systems: [[system, textIn(name)], [name]]
        });
        const resources = {
            Records: [{ [name]: 'S700', [record]: 'R1' }],
            Hubs: [{ [system]: 'S1', [name]: 'Northwind', [hub]: 'H1' }],
            Systems: [
                { [system]: 'S1', [name]: 'Northwind' },
                { [system]: 'S2', [name]: 'Lakeside' }
            ]
        };
        const diagnostics: MockDataGeneratorDiagnostic[] = [];
        // When the sets are linked
        const linked = finalizeSemanticServiceWorld({
            graph: parseEdmx(content),
            resources,
            existingData: {},
            seed: 1,
            diagnostics
        });
        // Then no value-help row carries a name its code does not have, and the contradiction is reported
        expect(linked).toEqual(resources);
        expect(diagnostics).toContainEqual(
            expect.objectContaining({ code: 'SEMANTIC_DOMAIN_CONFLICT', target: `Records.${name}` })
        );
    });
});

describe('a further value of a field', () => {
    it('is the one the row at that position would hold', () => {
        // Given the metadata of a value help, and the rows generated for four and for six positions
        const graph = parseEdmx(listedService({ record: 'Ledger', code: 'CompanyCode', text: 'CompanyCodeName' }));
        const planned = new Map<string, SemanticClassification>([
            ['Codes.CompanyCodeName', { role: 'organization', confidence: 1, source: 'metadata' }]
        ]);
        const generate = (rowsPerEntity: number): ReturnType<typeof generateDeterministicResources> =>
            generateDeterministicResources(
                graph,
                [{ name: 'Codes', kind: 'entity-set' }],
                { rowsPerEntity, seed: 1, mode: 'deterministic' },
                planned
            );
        const text = graph.entities
            .find(({ entitySetName }: SchemaEntity) => entitySetName === 'Codes')
            ?.properties.find(({ name }: SchemaProperty) => name === 'CompanyCodeName');
        const four = generate(4);
        // When the texts of the next two positions are drawn
        const further = text ? [4, 5].map((position) => four.drawValue('Codes', text, position)) : [];
        // Then they are those of the longer run, and a set without rows has none
        expect(further).toEqual(
            generate(6)
                .resources.Codes.slice(4)
                .map((row) => row.CompanyCodeName)
        );
        expect(text && four.drawValue('Records', text, 0)).toBeUndefined();
    });
});
