import { finalizeSemanticServiceWorld } from '../../src/generation/service-world.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { MockDataRow } from '../../src/types.js';

const VALUE_LIST = 'com.sap.vocabularies.Common.v1.ValueList';

/** A record that takes a code, an amount and its currency from an offer, whose currency comes from a currency list. */
interface PricedService {
    record: string;
    offer: string;
    code: string;
    amount: string;
    currency: string;
}

/**
 * A value list annotation that maps fields of the same name.
 *
 * @param collection the entity set it reads
 * @param fields the owner's fields with the column each takes
 * @returns the annotation
 */
function valueList(collection: string, fields: Readonly<Record<string, string>>): string {
    const parameters = Object.entries(fields).map(
        ([local, column]) =>
            `<Record Type="${VALUE_LIST}ParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${local}"/><PropertyValue Property="ValueListProperty" String="${column}"/></Record>`
    );
    return `<Annotation Term="${VALUE_LIST}"><Record><PropertyValue Property="CollectionPath" String="${collection}"/><PropertyValue Property="Parameters"><Collection>${parameters.join('')}</Collection></PropertyValue></Record></Annotation>`;
}

/**
 * The metadata of a priced service.
 *
 * @param service names of the service
 * @returns the EDMX document
 */
function pricedService(service: PricedService): string {
    const { record, offer, code, amount, currency } = service;
    const priced = `<Property Name="${amount}" Type="Edm.Decimal" Precision="15" Scale="2"><Annotation Term="Org.OData.Measures.V1.ISOCurrency" Path="${currency}"/></Property>`;
    const offered = valueList('Offers', { [code]: code, [amount]: amount, [currency]: currency });
    return `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="${record}"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="${code}" Type="Edm.String" MaxLength="10">${offered}</Property>${priced}<Property Name="${currency}" Type="Edm.String" MaxLength="5"/></EntityType>
<EntityType Name="${offer}"><Key><PropertyRef Name="${code}"/></Key><Property Name="${code}" Type="Edm.String" MaxLength="10" Nullable="false"/>${priced}
<Property Name="${currency}" Type="Edm.String" MaxLength="5">${valueList('Moneys', { [currency]: 'Unit' })}</Property></EntityType>
<EntityType Name="Money"><Key><PropertyRef Name="Unit"/></Key><Property Name="Unit" Type="Edm.String" MaxLength="5" Nullable="false"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="Records" EntityType="Demo.${record}"/><EntitySet Name="Offers" EntityType="Demo.${offer}"/><EntitySet Name="Moneys" EntityType="Demo.Money"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
}

describe('rows that copy a value-help row', () => {
    it.each([
        { domain: 'travel', record: 'Trip', offer: 'Flight', code: 'FlightNo', amount: 'Price', currency: 'Curr' },
        { domain: 'health', record: 'Stay', offer: 'Ward', code: 'WardId', amount: 'DayFee', currency: 'FeeCurr' },
        { domain: 'utilities', record: 'Contract', offer: 'Tariff', code: 'Plan', amount: 'Rate', currency: 'Money' },
        { domain: 'meaningless', record: 'Qa', offer: 'Qb', code: 'Qc', amount: 'Qd', currency: 'Qe' }
    ])('take an amount in the decimals of the currency its own list gives ($domain)', (service) => {
        // Given offers with cents, whose currency the currency list replaces by one without
        const { code, amount, currency } = service;
        const offers = ['A1', 'A2', 'A3'].map((id, index) => ({
            [code]: id,
            [amount]: 286.53 + index,
            [currency]: 'EUR'
        }));
        const resources = {
            Records: offers.map((offer, index) => ({ ID: index + 1, ...offer })),
            Offers: offers,
            Moneys: [{ Unit: 'JPY' }]
        };
        // When the rows are linked
        const linked = finalizeSemanticServiceWorld({
            graph: parseEdmx(pricedService(service)),
            resources,
            existingData: {},
            seed: 1
        });
        // Then the offers hold whole yen, and every record shows its offer as it is
        const shown = (row: MockDataRow): string => JSON.stringify([row[code], row[amount], row[currency]]);
        expect(linked.Offers.map((row) => [row[amount], row[currency]])).toEqual([
            [287, 'JPY'],
            [288, 'JPY'],
            [289, 'JPY']
        ]);
        expect(linked.Offers.map(shown)).toEqual(expect.arrayContaining(linked.Records.map(shown)));
    });
});
