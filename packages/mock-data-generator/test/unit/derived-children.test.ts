import { finalizeSemanticServiceWorld } from '../../src/generation/service-world.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { SemanticClassification } from '../../src/types.js';

/** A set of runs that say whether they have entries, and the entries, which no navigation links to them. */
interface UnlinkedService {
    run: string;
    entries: string;
    currency: string;
    amount: string;
}

/**
 * The metadata of a service whose entries repeat the keys of their run, an amount next to them.
 *
 * @param service names of the service
 * @param service.run the key of a run
 * @param service.entries the entity set of the entries
 * @param service.currency the currency, a key of the run
 * @param service.amount the amount of an entry
 * @returns the EDMX document
 */
function unlinkedService({ run, entries, currency, amount }: UnlinkedService): string {
    const text = (name: string, maxLength: number): string =>
        `<Property Name="${name}" Type="Edm.String" MaxLength="${maxLength}" Nullable="false"/>`;
    const inCurrency = `<Annotation Term="Org.OData.Measures.V1.ISOCurrency" Path="${currency}"/>`;
    return `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="RunType"><Key><PropertyRef Name="${run}"/><PropertyRef Name="${currency}"/></Key>${text(run, 10)}${text(currency, 3)}<Property Name="Has${entries}" Type="Edm.Boolean"/></EntityType>
<EntityType Name="EntryType"><Key><PropertyRef Name="Position"/></Key>${text('Position', 10)}${text(run, 10)}${text(currency, 3)}<Property Name="${amount}" Type="Edm.Decimal" Precision="13" Scale="3">${inCurrency}</Property></EntityType>
<EntityContainer Name="C"><EntitySet Name="Runs" EntityType="Demo.RunType"/><EntitySet Name="${entries}" EntityType="Demo.EntryType"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
}

describe('entries that take their codes from the set that counts them', () => {
    it.each([
        { domain: 'finance', run: 'Batch', entries: 'Payments', currency: 'Currency', amount: 'PaidAmount' },
        { domain: 'health', run: 'Clinic', entries: 'Treatments', currency: 'BillingUnit', amount: 'Fee' },
        { domain: 'travel', run: 'Tour', entries: 'Tickets', currency: 'Money', amount: 'Price' },
        { domain: 'meaningless', run: 'Qa', entries: 'Qb', currency: 'Qc', amount: 'Qd' }
    ])('hold amounts with the decimals of that currency ($domain)', (service) => {
        // Given entries drawn in another currency than their run, which keeps no decimals
        const { run, entries, currency, amount } = service;
        const planned: SemanticClassification = { role: 'currency', confidence: 1, source: 'metadata' };
        const resources = {
            Runs: [{ [run]: 'R1', [currency]: 'JPY', [`Has${entries}`]: false }],
            [entries]: ['1', '2', '3'].map((Position) => ({
                Position,
                [run]: 'X',
                [currency]: 'EUR',
                [amount]: Number(`${Position}2.34`)
            }))
        };
        // When the sets are linked
        const linked = finalizeSemanticServiceWorld({
            graph: parseEdmx(unlinkedService(service)),
            resources,
            existingData: {},
            seed: 1,
            classifications: new Map([
                [`Runs.${currency}`, planned],
                [`${entries}.${currency}`, planned]
            ])
        });
        // Then the run knows its entries, and their amounts fit the currency they took over
        expect(linked.Runs[0][`Has${entries}`]).toBe(true);
        for (const entry of linked[entries]) {
            expect(entry).toMatchObject({ [run]: 'R1', [currency]: 'JPY' });
            expect(Number.isInteger(entry[amount])).toBe(true);
        }
    });
});

describe('a code with a text whose name reads as a count', () => {
    it.each([
        { domain: 'logistics', code: 'NumberOfBinsCheck' },
        { domain: 'health', code: 'CountOfVisitsRule' },
        { domain: 'travel', code: 'NumberOfStopsType' }
    ])('is not a number of children, which no code decides ($domain)', ({ code }) => {
        // Given a code and its text named as the count of something, next to a field that does count it
        const text = `${code}_T`;
        const graph =
            parseEdmx(`<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="RuleType"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/><Property Name="EntryCount" Type="Edm.Int32"/><Property Name="${code}" Type="Edm.String" MaxLength="4"><Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="${text}"/></Property><Property Name="${text}" Type="Edm.String" MaxLength="40"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="Rules" EntityType="Demo.RuleType"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`);
        const rows = [
            { ID: 1, EntryCount: 7, [code]: 'A', [text]: 'Checked daily' },
            { ID: 2, EntryCount: 7, [code]: 'B', [text]: 'Checked weekly' }
        ];
        // When the sets are linked
        const linked = finalizeSemanticServiceWorld({
            graph,
            resources: { Rules: rows },
            existingData: {},
            seed: 1,
            classifications: new Map()
        });
        // Then the count without anything to count is zero, and the codes and their texts stay
        expect(linked.Rules).toEqual(rows.map((row) => ({ ...row, EntryCount: 0 })));
    });
});
