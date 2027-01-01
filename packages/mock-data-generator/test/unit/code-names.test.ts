import { codeNames, type CodeNames, type DrawValue } from '../../src/generation/code-texts.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { SchemaGraph } from '../../src/schema/graph.js';
import type { MockDataRow } from '../../src/types.js';

const COMMON = 'com.sap.vocabularies.Common.v1';

/** The names of a code, its text and the sets that show them; readers are declared before and after the value help. */
interface Names {
    domain: string;
    reader: string;
    code: string;
    text: string;
}

const DOMAINS: ReadonlyArray<Names> = [
    { domain: 'procurement', reader: 'Approvals', code: 'Buyer', text: 'BuyerName' },
    { domain: 'health', reader: 'Visits', code: 'Clinic', text: 'ClinicTitle' },
    { domain: 'library', reader: 'Borrowings', code: 'Shelf', text: 'ShelfDescription' },
    { domain: 'meaningless', reader: 'Qa', code: 'Qb', text: 'Qc' }
];

/**
 * A service whose readers take a code from the value help `Codes` and show its text.
 *
 * @param names the names of the service
 * @param names.reader the reading set
 * @param names.code the code
 * @param names.text the text of the code
 * @returns the schema
 */
function readerGraph({ reader, code, text }: Names): SchemaGraph {
    const property = (name: string, annotations = ''): string =>
        `<Property Name="${name}" Type="Edm.String" MaxLength="40">${annotations}</Property>`;
    const named = `<Annotation Term="${COMMON}.Text" Path="${text}"/>`;
    const parameter = (local: string, column: string): string =>
        `<Record Type="${COMMON}.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${local}"/><PropertyValue Property="ValueListProperty" String="${column}"/></Record>`;
    const list = (parameters: string): string =>
        `<Annotation Term="${COMMON}.ValueList"><Record><PropertyValue Property="CollectionPath" String="Codes"/><PropertyValue Property="Parameters"><Collection>${parameters}</Collection></PropertyValue></Record></Annotation>`;
    const key = (name: string): string => `<Key><PropertyRef Name="${name}"/></Key>`;
    const type = (name: string, body: string): string => `<EntityType Name="${name}Type">${body}</EntityType>`;
    const sets = [reader, 'Codes'];
    return parseEdmx(`<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
${type(reader, `${key('ID')}${property('ID')}${property(code, named + list(parameter(code, code)))}${property(text)}`)}
${type('Codes', `${key(code)}${property(code, named)}${property(text)}`)}
<EntityContainer Name="C">${sets.map((name) => `<EntitySet Name="${name}" EntityType="Demo.${name}Type"/>`).join('')}</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`);
}

/**
 * The names collected from a value help that knows one code, before any reader has rows.
 *
 * @param names the names of the service
 * @param drawValue draws further texts
 * @returns the names
 */
function namesOf(names: Names, drawValue?: DrawValue): CodeNames {
    const resources = { [names.reader]: [], Codes: [{ [names.code]: 'C1', [names.text]: 'Northwind' }] };
    return codeNames({ graph: readerGraph(names), resources, existingData: {}, classifications: new Map() }, drawValue);
}

describe('a code that turns up after the texts were collected', () => {
    /**
     * Rows that all hold the new code, the reader without its text.
     *
     * @param names the names of the service
     * @param held the text beside the code in the value help
     * @returns the rows by entity set
     */
    const withNewCode = (names: Names, held: string): Record<string, ReadonlyArray<MockDataRow>> => ({
        [names.reader]: [{ ID: 'R1', [names.code]: 'C2', [names.text]: '' }],
        Codes: [
            { [names.code]: 'C1', [names.text]: 'Northwind' },
            { [names.code]: 'C2', [names.text]: held }
        ]
    });

    it.each(DOMAINS)(
        'is named by the row that holds its text, not by an earlier row without one ($domain)',
        (names) => {
            // Given a new code whose text stands in the value help, after the reader in the service
            const rows = withNewCode(names, 'Hillcrest');
            // When the texts are shown
            const { resources } = namesOf(names).show(rows);
            // Then the reader shows it at once
            expect(resources[names.reader][0][names.text]).toBe('Hillcrest');
            expect(resources.Codes).toEqual(rows.Codes);
        }
    );

    it.each(DOMAINS)('is named by a text that may not be written ($domain)', (names) => {
        // Given a new code whose text the reader takes from another entity, and a value help without it
        const rows = {
            ...withNewCode(names, ''),
            [names.reader]: [{ ID: 'R1', [names.code]: 'C2', [names.text]: 'Hillcrest' }]
        };
        // When the texts are shown
        const { resources } = namesOf(names, () => 'Riverton').show(
            rows,
            new Map([[names.reader, new Set([names.text])]])
        );
        // Then the value help takes that text over
        expect(resources.Codes.map((row) => row[names.text])).toEqual(['Northwind', 'Hillcrest']);
        expect(resources[names.reader]).toEqual(rows[names.reader]);
    });

    it.each(DOMAINS)('shares a text rather than showing none when no further one can be drawn ($domain)', (names) => {
        // Given a new code that holds the text of another one
        const rows = withNewCode(names, 'Northwind');
        // When the texts are shown and nothing else can be drawn
        const { resources } = namesOf(names).show(rows);
        // Then its reader shows that text
        expect(resources[names.reader][0][names.text]).toBe('Northwind');
    });
});

describe('a code that took its text from a cell that can be written', () => {
    /**
     * Rows whose value help and reader hold a generated text of the one code.
     *
     * @param names the names of the service
     * @param held the texts the reader rows hold
     * @returns the rows by entity set
     */
    const withReaders = (names: Names, ...held: string[]): Record<string, ReadonlyArray<MockDataRow>> => ({
        [names.reader]: held.map((text, index) => ({ ID: `R${index}`, [names.code]: 'C1', [names.text]: text })),
        Codes: [{ [names.code]: 'C1', [names.text]: 'Northwind' }]
    });
    /**
     * The texts of the code after the reader's were fixed.
     *
     * @param names the names of the service
     * @param shown the names of the codes
     * @param held the texts the reader rows hold
     * @returns the text in the value help
     */
    const inValueHelp = (names: Names, shown: CodeNames, ...held: string[]): unknown =>
        shown.show(withReaders(names, ...held), new Map([[names.reader, new Set([names.text])]])).resources.Codes[0][
            names.text
        ];

    it.each(DOMAINS)('takes one that may not be written instead, once ($domain)', (names) => {
        // Given a reader whose text another entity fixes
        const shown = namesOf(names);
        // When the texts are shown
        // Then the value help takes that text over, and keeps it when a later one differs
        expect(inValueHelp(names, shown, 'Hillcrest')).toBe('Hillcrest');
        expect(inValueHelp(names, shown, 'Riverton')).toBe('Hillcrest');
    });

    it.each(DOMAINS)('keeps it where the fixed cell already shows it ($domain)', (names) => {
        // Given two readers of the code, the first with its text and the second with another
        // When the texts are shown
        // Then the code keeps its text
        expect(inValueHelp(names, namesOf(names), 'Northwind', 'Riverton')).toBe('Northwind');
    });
});

describe('a row added to a value help with the text its owner fixes', () => {
    it.each(DOMAINS)('names its code by that text, also when another code has it ($domain)', (names) => {
        // Given a row added for an owner that calls the new code what the value help calls another one
        const { reader, code, text } = names;
        const collected = namesOf(names, () => 'Riverton');
        const entity = readerGraph(names).entities.find(({ entitySetName }) => entitySetName === 'Codes');
        const row = { [code]: 'C2', [text]: 'Northwind' };
        const copied = { [code]: 'C1', [text]: 'Northwind' };
        if (entity) {
            collected.nameAddedRow({ entity, row, copied, position: 1, fixed: new Set([code, text]) });
        }
        // When a reader of the code is shown its text
        const { resources } = collected.show({
            [reader]: [{ ID: 'R1', [code]: 'C2', [text]: '' }],
            Codes: [copied, row]
        });
        // Then the row keeps the text of its owner and the reader shows it
        expect(row).toEqual({ [code]: 'C2', [text]: 'Northwind' });
        expect(resources[reader][0][text]).toBe('Northwind');
    });
});
