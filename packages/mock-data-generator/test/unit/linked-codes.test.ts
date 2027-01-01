import { codeNames } from '../../src/generation/code-texts.js';
import { repeatSemanticKeys } from '../../src/generation/referenced-values.js';
import { applyStandardFallback } from '../../src/generation/standard-fallback.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { SchemaGraph } from '../../src/schema/graph.js';
import { groupsOf } from '../../src/schema/linked-groups.js';
import type { MockDataRow } from '../../src/types.js';

const COMMON = 'com.sap.vocabularies.Common.v1';

/** Items that refer to a party by its code, parties, and a value help other rows choose that code from. */
interface Names {
    domain: string;
    item: string;
    code: string;
    text: string;
}

const DOMAINS: ReadonlyArray<Names> = [
    { domain: 'procurement', item: 'Order', code: 'Supplier', text: 'SupplierName' },
    { domain: 'health', item: 'Visit', code: 'Clinic', text: 'ClinicTitle' },
    { domain: 'library', item: 'Loan', code: 'Branch', text: 'BranchDescription' },
    { domain: 'meaningless', item: 'Qa', code: 'Qb', text: 'Qc' }
];

/**
 * A service of three sets that show one code with its text: `Items` refer to `Parties` by it, and the same field of
 * `Items` reads the value help `Choices`.
 *
 * @param names the names of the service
 * @param names.item the key of an item
 * @param names.code the code
 * @param names.text the text of the code
 * @returns the schema
 */
function linkedGraph({ item, code, text }: Names): SchemaGraph {
    const property = (name: string, annotations = ''): string =>
        `<Property Name="${name}" Type="Edm.String" MaxLength="40">${annotations}</Property>`;
    const key = (name: string): string => `<Key><PropertyRef Name="${name}"/></Key>`;
    const named = `<Annotation Term="${COMMON}.Text" Path="${text}"/>`;
    const list = `<Annotation Term="${COMMON}.ValueList"><Record><PropertyValue Property="CollectionPath" String="Choices"/><PropertyValue Property="Parameters"><Collection><Record Type="${COMMON}.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${code}"/><PropertyValue Property="ValueListProperty" String="${code}"/></Record></Collection></PropertyValue></Record></Annotation>`;
    const toParty = `<NavigationProperty Name="to${code}" Type="Demo.Party"><ReferentialConstraint Property="${code}" ReferencedProperty="${code}"/></NavigationProperty>`;
    return parseEdmx(`<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="Item">${key(item)}${property(item)}${property(code, named + list)}${property(text)}${toParty}</EntityType>
<EntityType Name="Party">${key(code)}${property(code, named)}${property(text)}</EntityType>
<EntityType Name="Choice">${key(code)}${property(code, named)}${property(text)}</EntityType>
<EntityContainer Name="C"><EntitySet Name="Items" EntityType="Demo.Item"><NavigationPropertyBinding Path="to${code}" Target="Parties"/></EntitySet><EntitySet Name="Parties" EntityType="Demo.Party"/><EntitySet Name="Choices" EntityType="Demo.Choice"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`);
}

/**
 * One row of every set, all with the same code.
 *
 * @param names the names of the service
 * @param names.item the key of an item
 * @param names.code the code
 * @param names.text the text of the code
 * @param texts the text beside the code in each set
 * @returns the rows by entity set
 */
function rowsOf(
    { item, code, text }: Names,
    texts: Readonly<Record<'Items' | 'Parties' | 'Choices', string | null>>
): Record<string, ReadonlyArray<MockDataRow>> {
    return Object.fromEntries(
        Object.entries(texts).map(([set, held]) => [
            set,
            [{ ...(set === 'Items' ? { [item]: 'I1' } : {}), [code]: 'C100', [text]: held }]
        ])
    );
}

describe('a code that references and value helps share', () => {
    it.each(DOMAINS)('has one name in every set, the one of the row it refers to ($domain)', (names) => {
        // Given an item and its party with two names for one code, which the value help does not name
        const resources = rowsOf(names, { Items: 'Northwind', Parties: 'Lakeside', Choices: null });
        // When its name is shown
        const shown = codeNames({
            graph: linkedGraph(names),
            resources,
            existingData: {},
            classifications: new Map()
        }).show(resources).resources;
        // Then the party names the code everywhere
        expect(shown).toEqual(rowsOf(names, { Items: 'Lakeside', Parties: 'Lakeside', Choices: 'Lakeside' }));
    });

    it.each(DOMAINS)('has one name in every set when no tier wrote one ($domain)', (names) => {
        // Given a code without a name, whose number differs between the sets
        const resources = rowsOf(names, { Items: null, Parties: null, Choices: null });
        const other = { [names.code]: 'C200', [names.text]: null };
        // When the last resort fills the names
        const filled = applyStandardFallback(
            linkedGraph(names),
            { ...resources, Parties: [other, ...resources.Parties] },
            {},
            {}
        ).resources;
        // Then every set shows the same one, and the other code has its own
        const shown = [...filled.Items, ...filled.Parties, ...filled.Choices].map((row) =>
            [row[names.code], row[names.text]].join(' ')
        );
        expect(shown.every((name) => !name.endsWith(' '))).toBe(true);
        expect(new Set(shown).size).toBe(2);
    });

    it.each(DOMAINS)('has a name of its own where two sets gave two codes the same one ($domain)', (names) => {
        // Given a choice and a party with one name for two codes
        const resources = {
            Items: [],
            Parties: [{ [names.code]: 'C100', [names.text]: 'Lakeside' }],
            Choices: [{ [names.code]: 'C200', [names.text]: 'Lakeside' }]
        };
        const input = { graph: linkedGraph(names), resources, existingData: {}, classifications: new Map() };
        // When the names are shown, with and without further ones to draw
        const drawn = codeNames(input, () => 'Riverton').show(resources).resources;
        const none = codeNames(input, () => 'Lakeside').show(resources).resources;
        // Then one of them takes a further name, or else keeps the one it has
        const shown = [...drawn.Choices, ...drawn.Parties].map((row) => row[names.text]);
        expect(new Set(shown)).toEqual(new Set(['Lakeside', 'Riverton']));
        expect(none).toEqual(resources);
    });

    const unnamed = DOMAINS.flatMap((names) => [
        { names, domain: names.domain, held: 'the field', name: names.text },
        { names, domain: names.domain, held: 'another field', name: names.item }
    ]);
    it.each(unnamed)(
        'is not named by the last-resort value of $held in a supplied row ($domain)',
        ({ names, name }) => {
            // Given a value help the caller supplied with such a value, and a party with a name for the same code
            const resources = rowsOf(names, { Items: null, Parties: 'Lakeside', Choices: `${name}_0` });
            const input = {
                graph: linkedGraph(names),
                resources,
                existingData: {
                    Choices: {
                        contributor: { present: false } as const,
                        initialRows: { source: 'json' as const, present: true as const, rows: resources.Choices }
                    }
                },
                classifications: new Map()
            };
            // When the names are shown
            const shown = codeNames(input).show(resources).resources;
            // Then the party names the code, and the supplied row stays as it is
            expect(shown).toEqual(rowsOf(names, { Items: 'Lakeside', Parties: 'Lakeside', Choices: `${name}_0` }));
        }
    );

    it.each(DOMAINS)('gives a row without the code no name ($domain)', (names) => {
        // Given an item that refers to nothing
        const resources = {
            ...rowsOf(names, { Items: 'Northwind', Parties: 'Lakeside', Choices: 'Lakeside' }),
            Items: [{ [names.item]: 'I1', [names.code]: null, [names.text]: null }]
        };
        // When the names are shown
        const { show } = codeNames({
            graph: linkedGraph(names),
            resources,
            existingData: {},
            classifications: new Map()
        });
        // Then the item keeps its empty name
        expect(show(resources).resources.Items).toEqual(resources.Items);
    });
});

describe('a semantic key repeated beside a reference', () => {
    const graph =
        parseEdmx(`<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="Owb"><Key><PropertyRef Name="Okb"/></Key><Property Name="Okb" Type="Edm.Int32" Nullable="false"/><Property Name="Pkc" Type="Edm.Int32"/><Property Name="Rnf" Type="Edm.String" MaxLength="30"/>
<NavigationProperty Name="toRoe" Type="Demo.Roe"><ReferentialConstraint Property="Pkc" ReferencedProperty="Alt"/></NavigationProperty></EntityType>
<EntityType Name="Roe"><Key><PropertyRef Name="Rid"/></Key><Property Name="Rid" Type="Edm.Int32" Nullable="false"/><Property Name="Alt" Type="Edm.Int32"/><Property Name="Rnf" Type="Edm.String" MaxLength="30"/>
<Annotation Term="${COMMON}.SemanticKey"><Collection><PropertyPath>Rnf</PropertyPath></Collection></Annotation></EntityType>
<EntityContainer Name="C"><EntitySet Name="Owbs" EntityType="Demo.Owb"><NavigationPropertyBinding Path="toRoe" Target="Roes"/></EntitySet><EntitySet Name="Roes" EntityType="Demo.Roe"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`);

    it.each([
        { reason: 'the row it refers to', reference: 7, targets: [7, 8], kept: false, expected: 'R7' },
        { reason: 'its own without a reference', reference: null, targets: [null, 8], kept: false, expected: 'Own' },
        { reason: 'its own when several rows match', reference: 7, targets: [7, 7], kept: false, expected: 'Own' },
        { reason: 'its own when a value list decides it', reference: 7, targets: [7, 8], kept: true, expected: 'Own' }
    ])('is $reason', ({ reference, targets, kept, expected }) => {
        // Given a row beside the rows it may refer to
        const resources = {
            Owbs: [{ Okb: 1, Pkc: reference, Rnf: 'Own' }],
            Roes: targets.map((Alt, index) => ({ Rid: index, Alt, Rnf: `R${Alt ?? 'none'}` }))
        };
        const listedProperties = new Map(kept ? [['Owbs', new Set(['Rnf'])]] : []);
        // When semantic keys are repeated
        const repeated = repeatSemanticKeys({ graph, resources, existingData: {}, listedProperties });
        // Then the row holds the key it may take
        expect(repeated.Owbs[0].Rnf).toBe(expected);
        expect(repeated.Roes).toEqual(resources.Roes);
    });
});

describe('groups of linked references', () => {
    it('join references over any number of links, whatever their order', () => {
        // Given two chains, one of which its last link closes
        const links = [
            ['d', 'c'],
            ['b', 'a'],
            ['y', 'x'],
            ['c', 'b'],
            ['a', 'd']
        ] as const;
        // When they are grouped
        const groups = groupsOf(links);
        // Then every reference has the smallest one of its group
        expect(Object.fromEntries(groups)).toEqual({ a: 'a', b: 'a', c: 'a', d: 'a', x: 'x', y: 'x' });
    });
});
