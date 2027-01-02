import { generateServiceForTesting } from '../../src/index.js';
import { anchorRowContext } from '../../src/generation/row-context.js';
import { parseServiceMetadata } from '../../src/schema/parse-metadata.js';
import { packagedBanks } from '../../src/semantics/bank-store.js';
import type {
    MockDataGeneratorRuntime,
    MockDataRow,
    MockDataServiceRequest,
    SemanticClassification
} from '../../src/types.js';

/**
 * An OData V4 service from entity types and an entity container body.
 * @param entityTypes entity type elements
 * @param container entity container elements
 * @param targets requested entity sets
 * @returns the generation request
 */
function service(entityTypes: string, container: string, targets: ReadonlyArray<string>): MockDataServiceRequest {
    return {
        metadata: {
            format: 'edmx',
            content: `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
${entityTypes}
<EntityContainer Name="Container">${container}</EntityContainer>
</Schema></edmx:DataServices></edmx:Edmx>`
        },
        service: { urlPath: '/geography', odataVersion: '4.0' },
        targets: targets.map((name) => ({ name, kind: 'entity-set' as const })),
        existingData: {}
    };
}

/**
 * Planned roles for the named properties of one entity set.
 * @param entitySet entity set name
 * @param roles role per property name
 * @returns the classifications
 */
function plan(entitySet: string, roles: Readonly<Record<string, string>>): Map<string, SemanticClassification> {
    return new Map(
        Object.entries(roles).map(([name, role]) => [
            `${entitySet}.${name}`,
            { role, source: 'classifier' as const, confidence: 1 }
        ])
    );
}

/**
 * A classifier that routes properties by name to fixed roles and abstains on the rest.
 * @param roles role per property name
 * @returns the runtime
 */
function routing(roles: Readonly<Record<string, string>>): MockDataGeneratorRuntime {
    return {
        classifier: {
            fingerprint: 'row-context-test',
            classify: async (input): Promise<SemanticClassification> =>
                roles[input.propertyName]
                    ? { role: roles[input.propertyName], confidence: 1, source: 'classifier' }
                    : { role: 'unknown', confidence: 1, source: 'unknown', top: [{ role: 'unknown', confidence: 1 }] }
        }
    };
}

/**
 * The bank location of a country code.
 * @param country ISO 3166 alpha-2 code
 * @returns the location record
 */
function locationOf(country: unknown) {
    return packagedBanks().locations.find((location) => location.country === country);
}

const BRANCH = `<EntityType Name="Country"><Key><PropertyRef Name="Code"/></Key>
<Property Name="Code" Type="Edm.String" MaxLength="3" Nullable="false"/>
</EntityType>
<EntityType Name="Branch"><Key><PropertyRef Name="ID"/></Key>
<Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="CountryCode" Type="Edm.String" MaxLength="3"/>
<Property Name="City" Type="Edm.String" MaxLength="40"/>
<Property Name="PostalCode" Type="Edm.String" MaxLength="10"/>
<Property Name="PhoneNumber" Type="Edm.String" MaxLength="30"/>
<Property Name="SWIFTCode" Type="Edm.String" MaxLength="11"/>
<Property Name="BankName" Type="Edm.String" MaxLength="60"/>
<Property Name="TimeZone" Type="Edm.String" MaxLength="40"/>
<NavigationProperty Name="to_Country" Type="Demo.Country"><ReferentialConstraint Property="CountryCode" ReferencedProperty="Code"/></NavigationProperty>
</EntityType>`;
const BRANCH_CONTAINER = `<EntitySet Name="Countries" EntityType="Demo.Country"/>
<EntitySet Name="Branches" EntityType="Demo.Branch"><NavigationPropertyBinding Path="to_Country" Target="Countries"/></EntitySet>`;
const BRANCH_ROLES = {
    Code: 'country',
    CountryCode: 'country',
    City: 'city',
    PostalCode: 'postal_code',
    PhoneNumber: 'phone',
    SWIFTCode: 'bic',
    BankName: 'bank_name',
    TimeZone: 'timezone'
};

describe('geography anchored on the row country', () => {
    it('draws the place, phone and time zone of a row from the country its reference supplies', async () => {
        // Given agencies whose country comes from a referenced country and whose place fields have roles
        const request = service(BRANCH, BRANCH_CONTAINER, ['Countries', 'Branches']);

        // When the service is generated
        const result = await generateServiceForTesting(request, { seed: 7, rowsPerEntity: 12 }, routing(BRANCH_ROLES));

        // Then every place field of the record belongs to that row's country
        expect(result.semanticRoles?.['Branches.BankName']).toBe('bank_name');
        const rows = result.resources.Branches;
        expect(rows.length).toBeGreaterThan(0);
        for (const row of rows) {
            const location = locationOf(row.CountryCode);
            expect(location).toBeDefined();
            expect(row.City).toBe(location?.city);
            expect(row.PostalCode).toBe(location?.postalCode);
            expect(String(row.PhoneNumber).startsWith(`${location?.phonePrefix} `)).toBe(true);
            expect(row.TimeZone).toBe(location?.timeZone);
            // And the bank, another party, is not assumed to be in the row's country: its name and BIC
            // name one bank
            expect(locationOf(String(row.SWIFTCode).slice(4, 6))?.bankName).toBe(row.BankName);
        }
    });
});

describe('bank details anchored on the bank country', () => {
    const roles = { BANKS: 'country', BankCountry: 'country', SWIFT: 'bic', IBAN: 'iban' };
    const field = (name: string, maxLength: number, label = name): string =>
        `<Property Name="${name}" Type="Edm.String" MaxLength="${maxLength}"><Annotation Term="com.sap.vocabularies.Common.v1.Label" String="${label}"/></Property>`;
    const bank = (fields: string): MockDataServiceRequest =>
        service(
            `<EntityType Name="Account"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>${fields}</EntityType>`,
            '<EntitySet Name="Banks" EntityType="Demo.Account"/>',
            ['Banks']
        );

    it('writes the BIC of a country field that only its label ties to the bank', async () => {
        // Given the ABAP name of the bank country, which shares no word with the bank
        const request = bank(field('BANKS', 3, 'Bank Country') + field('SWIFT', 11, 'SWIFT/BIC'));
        // When the service is generated, Then each BIC is of the bank's country
        const { resources } = await generateServiceForTesting(request, { rowsPerEntity: 20 }, routing(roles));
        expect(resources.Banks).toHaveLength(20);
        for (const row of resources.Banks) {
            expect(String(row.SWIFT).slice(4, 6)).toBe(row.BANKS);
        }
    });

    it('follows the bank country, not the payee country beside it, with a field just called IBAN', async () => {
        // Given a payment with the country of a payee and that of a bank, neither named by the IBAN
        const request = bank(field('PayeeCountry', 3) + field('BankCountry', 3) + field('IBAN', 34));
        const planned = { ...roles, PayeeCountry: 'country' };
        // When the service is generated, Then every IBAN is of the bank's country
        const { resources } = await generateServiceForTesting(request, { rowsPerEntity: 20 }, routing(planned));
        for (const row of resources.Banks) {
            expect(String(row.IBAN).slice(0, 2)).toBe(row.BankCountry);
        }
        expect(resources.Banks.some((row) => row.PayeeCountry !== row.BankCountry)).toBe(true);
    });

    it.each([1, 7, 71])('keeps IBAN, BIC and bank country of a row in one country (seed %i)', async (seed) => {
        // Given a bank with a country, which may be one without IBANs, a BIC and an IBAN
        const request = bank(field('BankCountry', 3) + field('SWIFT', 11) + field('IBAN', 34));
        // When the service is generated, Then all three name one country and no IBAN repeats
        const { resources } = await generateServiceForTesting(request, { rowsPerEntity: 30, seed }, routing(roles));
        for (const row of resources.Banks) {
            expect([String(row.IBAN).slice(0, 2), String(row.SWIFT).slice(4, 6)]).toEqual([
                row.BankCountry,
                row.BankCountry
            ]);
        }
        expect(new Set(resources.Banks.map(({ IBAN }) => IBAN)).size).toBe(30);
    });
});

describe('places a value help lists', () => {
    const list = (
        field: string,
        collection: string,
        parameters: ReadonlyArray<readonly [string, string, string]>
    ): string =>
        `<Property Name="${field}" Type="Edm.String" MaxLength="3"><Annotation Term="Common.ValueList"><Record><PropertyValue Property="CollectionPath" String="${collection}"/><PropertyValue Property="Parameters"><Collection>${parameters
            .map(
                ([direction, local, column]) =>
                    `<Record Type="Common.ValueListParameter${direction}"><PropertyValue Property="LocalDataProperty" PropertyPath="${local}"/><PropertyValue Property="ValueListProperty" String="${column}"/></Record>`
            )
            .join('')}</Collection></PropertyValue></Record></Annotation></Property>`;

    it.each([
        { type: 'Contact', country: 'Country', region: 'Region', name: 'RegionName' },
        { type: 'Warehouse', country: 'SiteCountry', region: 'SiteArea', name: 'SiteAreaName' },
        { type: 'Vessel', country: 'FlagCountry', region: 'Vr', name: 'Vn' }
    ])('name a region of the country beside it in a $type', async ({ type, country, region, name }) => {
        // Given regions whose country comes from a country list, and records that choose a region of their country
        const request = service(
            `<EntityType Name="Land"><Key><PropertyRef Name="Code"/></Key><Property Name="Code" Type="Edm.String" MaxLength="3" Nullable="false"/></EntityType>
<EntityType Name="Region"><Key><PropertyRef Name="Code"/><PropertyRef Name="RegionCountry"/></Key>
<Property Name="Code" Type="Edm.String" MaxLength="3" Nullable="false"/>
${list('RegionCountry', 'Lands', [['InOut', 'RegionCountry', 'Code']]).replace('MaxLength="3"', 'MaxLength="3" Nullable="false"')}
<Property Name="Name" Type="Edm.String" MaxLength="40"/></EntityType>
<EntityType Name="${type}"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>
${list(country, 'Lands', [['InOut', country, 'Code']])}
${list(region, 'Regions', [
    ['In', country, 'RegionCountry'],
    ['InOut', region, 'Code'],
    ['Out', name, 'Name']
])}
<Property Name="${name}" Type="Edm.String" MaxLength="40"/></EntityType>`,
            `<EntitySet Name="Lands" EntityType="Demo.Land"/><EntitySet Name="Regions" EntityType="Demo.Region"/><EntitySet Name="Records" EntityType="Demo.${type}"/>`,
            ['Lands', 'Regions', 'Records']
        );

        // When the service is generated
        const { resources } = await generateServiceForTesting(
            request,
            { mode: 'auto', seed: 1, rowsPerEntity: 10 },
            routing({
                Code: 'unknown',
                RegionCountry: 'country',
                [country]: 'country',
                Name: 'region_name',
                [name]: 'region_name'
            })
        );

        // Then the value help and the records name a region of the country each row holds
        expect(resources.Regions.map((row) => row.Name)).toEqual(
            resources.Regions.map((row) => locationOf(row.RegionCountry)?.regionName)
        );
        expect(resources.Records.map((row) => row[name])).toEqual(
            resources.Records.map((row) => locationOf(row[country])?.regionName)
        );
    });
});

describe('anchorRowContext', () => {
    // The country is an ordinary field here, not the end of a reference, so the pass may set it.
    const graph = parseServiceMetadata(
        service(
            BRANCH.replace(/<NavigationProperty[^]*?<\/NavigationProperty>/u, ''),
            '<EntitySet Name="Branches" EntityType="Demo.Branch"/>',
            ['Branches']
        ).metadata
    );
    const classifications = plan('Branches', BRANCH_ROLES);
    const row = (values: MockDataRow): MockDataRow => ({
        ID: 1,
        CountryCode: 'DE',
        City: 'Berlin',
        PostalCode: '10115',
        PhoneNumber: '+49 30 1234567',
        SWIFTCode: 'DEUTDEFF',
        BankName: 'Deutsche Bank',
        TimeZone: 'Europe/Berlin',
        ...values
    });

    it('keeps the rows the caller supplied as written', () => {
        // Given a supplied row whose city is not in its country
        const supplied = row({ ID: 5, CountryCode: 'US', City: 'Paris' });

        // When geography is anchored
        const { resources } = anchorRowContext({
            graph,
            resources: { Branches: [supplied] },
            existingData: {
                Branches: {
                    contributor: { present: false },
                    initialRows: { source: 'json', present: true, rows: [supplied] }
                }
            },
            classifications,
            seed: 1
        });

        // Then the supplied row is unchanged
        expect(resources.Branches).toEqual([supplied]);
    });

    it('writes the offset of the row country when its zone name does not fit the field', () => {
        // Given a time zone field shorter than any IANA zone of the location bank
        const short = parseServiceMetadata(
            service(
                BRANCH.replace(/<NavigationProperty[^]*?<\/NavigationProperty>/u, '').replace(
                    '<Property Name="TimeZone" Type="Edm.String" MaxLength="40"/>',
                    '<Property Name="TimeZone" Type="Edm.String" MaxLength="6"/>'
                ),
                '<EntitySet Name="Branches" EntityType="Demo.Branch"/>',
                ['Branches']
            ).metadata
        );

        // When geography is anchored on a fixed country
        const { resources } = anchorRowContext({
            graph: short,
            resources: { Branches: [row({ CountryCode: 'NO', TimeZone: 'CET' })] },
            existingData: {},
            classifications,
            seed: 1,
            projectedProperties: new Map([['Branches', new Set(['CountryCode'])]])
        });

        // Then the zone of the row's own place is written as its standard offset, not a zone of another place
        expect(resources.Branches[0].TimeZone).toBe('UTC+1');
    });

    it('sets a free country from a city another entity fixed', () => {
        // Given a generated row whose city was projected from another entity
        const { resources } = anchorRowContext({
            graph,
            resources: { Branches: [row({ CountryCode: 'DE', City: 'Oslo' })] },
            existingData: {},
            classifications,
            seed: 1,
            projectedProperties: new Map([['Branches', new Set(['City'])]])
        });

        // Then the country and the other place fields follow the city
        const [anchored] = resources.Branches;
        expect(anchored.City).toBe('Oslo');
        expect(anchored.CountryCode).toBe('NO');
        expect(String(anchored.PhoneNumber).startsWith(`${locationOf('NO')?.phonePrefix} `)).toBe(true);
    });

    it('leaves place fields empty for a fixed country no location knows', () => {
        // Given a projected country outside the location bank
        const { resources } = anchorRowContext({
            graph,
            resources: { Branches: [row({ CountryCode: 'BR' })] },
            existingData: {},
            classifications,
            seed: 1,
            projectedProperties: new Map([['Branches', new Set(['CountryCode'])]])
        });

        // Then no place field claims another country
        const [anchored] = resources.Branches;
        expect(anchored.CountryCode).toBe('BR');
        for (const name of ['City', 'PostalCode', 'PhoneNumber', 'TimeZone']) {
            expect(anchored[name]).toBeNull();
        }
    });

    it.each(['PWX', 'COUNTRY_0', '7'])('keeps place fields beside a fixed code that names no country (%s)', (code) => {
        // Given a projected code of a country field that is no country
        const branch = row({ CountryCode: code });
        const { resources } = anchorRowContext({
            graph,
            resources: { Branches: [branch] },
            existingData: {},
            classifications,
            seed: 1,
            projectedProperties: new Map([['Branches', new Set(['CountryCode'])]])
        });

        // Then the place fields contradict nothing and keep their values
        expect(resources.Branches).toEqual([branch]);
    });

    it('keeps the generated value of a required place field for a fixed country no location knows', () => {
        // Given required place fields and a projected country outside the location bank
        const required = {
            ...graph,
            entities: graph.entities.map((entity) => ({
                ...entity,
                properties: entity.properties.map((property) =>
                    ['City', 'PhoneNumber'].includes(property.name) ? { ...property, nullable: false } : property
                )
            }))
        };
        const { resources } = anchorRowContext({
            graph: required,
            resources: { Branches: [row({ CountryCode: 'BR' })] },
            existingData: {},
            classifications,
            seed: 1,
            projectedProperties: new Map([['Branches', new Set(['CountryCode'])]])
        });

        // Then a required field keeps its valid value instead of becoming empty, and an optional one is cleared
        const [anchored] = resources.Branches;
        expect(anchored.City).toBe('Berlin');
        expect(anchored.PhoneNumber).toBe('+49 30 1234567');
        expect(anchored.PostalCode).toBeNull();
    });

    it('anchors each place field on the country field that shares its context', () => {
        // Given an entity with a bank country and an address country
        const twoCountries = parseServiceMetadata(
            service(
                `<EntityType Name="Partner"><Key><PropertyRef Name="ID"/></Key>
<Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="Country" Type="Edm.String" MaxLength="3"/>
<Property Name="City" Type="Edm.String" MaxLength="40"/>
<Property Name="BankCountry" Type="Edm.String" MaxLength="3"/>
<Property Name="BankSWIFTCode" Type="Edm.String" MaxLength="11"/>
</EntityType>`,
                '<EntitySet Name="Partners" EntityType="Demo.Partner"/>',
                ['Partners']
            ).metadata
        );

        // When geography is anchored on fixed countries
        const { resources } = anchorRowContext({
            graph: twoCountries,
            resources: {
                Partners: [{ ID: 1, Country: 'FR', City: 'Berlin', BankCountry: 'CH', BankSWIFTCode: 'DEUTDEFF' }]
            },
            existingData: {},
            classifications: plan('Partners', {
                Country: 'country',
                City: 'city',
                BankCountry: 'country',
                BankSWIFTCode: 'bic'
            }),
            seed: 1,
            projectedProperties: new Map([['Partners', new Set(['Country', 'BankCountry'])]])
        });

        // Then the city follows the address country and the bank code the bank country it shares a word with
        const [anchored] = resources.Partners;
        expect(anchored.City).toBe(locationOf('FR')?.city);
        expect(String(anchored.BankSWIFTCode).slice(4, 6)).toBe('CH');
    });
});

describe('anchorRowContext on a record keyed by a country', () => {
    // A record keyed by its country, with an address country of its own that generation set freely.
    const graph = parseServiceMetadata(
        service(
            `<EntityType Name="ZoAddress"><Key><PropertyRef Name="ZoCountry"/><PropertyRef Name="ZoId"/></Key>
<Property Name="ZoCountry" Type="Edm.String" MaxLength="3" Nullable="false"/>
<Property Name="ZoId" Type="Edm.Int32" Nullable="false"/>
<Property Name="Country" Type="Edm.String" MaxLength="3"/>
<Property Name="City" Type="Edm.String" MaxLength="40"/>
<Property Name="PostalCode" Type="Edm.String" MaxLength="10"/>
</EntityType>`,
            '<EntitySet Name="ZoAddresses" EntityType="Demo.ZoAddress"/>',
            ['ZoAddresses']
        ).metadata
    );
    const classifications = plan('ZoAddresses', {
        ZoCountry: 'country',
        Country: 'country',
        City: 'city',
        PostalCode: 'postal_code'
    });

    it('places the address in the country the record is keyed by', () => {
        // Given a generated row whose address country differs from its key country
        const { resources } = anchorRowContext({
            graph,
            resources: {
                ZoAddresses: [{ ZoCountry: 'NO', ZoId: 1, Country: 'FR', City: 'Paris', PostalCode: '75001' }]
            },
            existingData: {},
            classifications,
            seed: 1
        });

        // Then the address country follows the key, and the place fields follow the address country
        const [anchored] = resources.ZoAddresses;
        expect(anchored.ZoCountry).toBe('NO');
        expect(anchored.Country).toBe('NO');
        expect(anchored.City).toBe(locationOf('NO')?.city);
        expect(anchored.PostalCode).toBe(locationOf('NO')?.postalCode);
    });

    it('keeps the address country when no location knows the key country', () => {
        // Given a key country outside the location bank
        const { resources } = anchorRowContext({
            graph,
            resources: {
                ZoAddresses: [{ ZoCountry: 'BR', ZoId: 1, Country: 'FR', City: 'Paris', PostalCode: '75001' }]
            },
            existingData: {},
            classifications,
            seed: 1
        });

        // Then the address keeps a country whose places are known rather than losing them
        const [anchored] = resources.ZoAddresses;
        expect(anchored.Country).toBe('FR');
        expect(anchored.City).toBe(locationOf('FR')?.city);
    });
});

describe('geography and code texts together', () => {
    it('keeps a bank name the text of a bank key and in one bank with its BIC', async () => {
        // Given a bank entity whose name is the text of its bank key, with a country and a BIC
        const request = service(
            `<EntityType Name="Account"><Key><PropertyRef Name="ID"/></Key>
<Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="BankCountry" Type="Edm.String" MaxLength="3"/>
<Property Name="BankKey" Type="Edm.String" MaxLength="15"><Annotation Term="Common.Text" Path="BankName"/></Property>
<Property Name="BankName" Type="Edm.String" MaxLength="60"/>
<Property Name="BankSWIFTCode" Type="Edm.String" MaxLength="11"/>
</EntityType>`,
            '<EntitySet Name="Banks" EntityType="Demo.Account"/>',
            ['Banks']
        );

        // When the service is generated
        const result = await generateServiceForTesting(
            request,
            { seed: 5, rowsPerEntity: 20 },
            routing({ BankCountry: 'country', BankName: 'bank_name', BankSWIFTCode: 'bic' })
        );

        // Then each bank key has one name, and each name and BIC name one bank of the row's country
        const rows = result.resources.Banks;
        const names = new Map<unknown, Set<unknown>>();
        rows.forEach((row) => names.set(row.BankKey, (names.get(row.BankKey) ?? new Set()).add(row.BankName)));
        expect([...names.values()].every((set) => set.size === 1)).toBe(true);
        const named = rows.filter((candidate) => typeof candidate.BankName === 'string' && candidate.BankName !== '');
        expect(named.length).toBeGreaterThan(0);
        expect(result.semanticRoles?.['Banks.BankName']).toBe('bank_name');
        for (const row of named) {
            expect(locationOf(String(row.BankSWIFTCode).slice(4, 6))?.bankName).toBe(row.BankName);
            expect(locationOf(row.BankCountry)?.bankName).toBe(row.BankName);
        }
    });
});

describe('anchorRowContext on the person of a row', () => {
    const PERSON_ROLES = {
        Na: 'person_full_name',
        Nb: 'person_first_name',
        Nc: 'person_last_name',
        Nd: 'email',
        Ne: 'audit_user'
    };

    /**
     * Anchor one generated row whose code shows a full name.
     * @param options the row's values, whether the code is its key, and further property elements
     * @param options.values values that differ from the drawn row
     * @param options.own whether the code is the key of the row
     * @param options.extra further property elements
     * @param options.roles further roles
     * @returns the anchored row
     */
    function anchored(options: {
        values?: MockDataRow;
        own?: boolean;
        extra?: string;
        roles?: Readonly<Record<string, string>>;
    }): MockDataRow {
        const { values = {}, own = true, extra = '', roles = {} } = options;
        const { metadata } = service(
            `<EntityType Name="Record"><Key><PropertyRef Name="${own ? 'Code' : 'ID'}"/></Key>
<Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="Code" Type="Edm.String" MaxLength="10" Nullable="false"><Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="Na"/></Property>
<Property Name="Na" Type="Edm.String" MaxLength="80"/><Property Name="Nb" Type="Edm.String" MaxLength="40"/>
<Property Name="Nc" Type="Edm.String" MaxLength="40"/><Property Name="Nd" Type="Edm.String" MaxLength="80"/>
<Property Name="Ne" Type="Edm.String" MaxLength="12"/>${extra}</EntityType>`,
            '<EntitySet Name="Records" EntityType="Demo.Record"/>',
            ['Records']
        );
        const row = {
            ID: 1,
            Code: 'C1',
            Na: 'Ida Holm',
            Nb: 'Ada',
            Nc: 'Berg',
            Nd: 'ada.berg@example.com',
            Ne: 'BERGA',
            ...values
        };
        return anchorRowContext({
            graph: parseServiceMetadata(metadata),
            resources: { Records: [row] },
            existingData: {},
            classifications: plan('Records', { ...PERSON_ROLES, ...roles }),
            seed: 1
        }).resources.Records[0];
    }

    it('writes the names and the e-mail of the person beside its key, and no user', () => {
        // Given a row keyed by a person whose name is not the one it was drawn with, when its context is anchored
        // Then the row describes one person, and who changed it stays somebody else
        expect(anchored({})).toMatchObject({ Nb: 'Ida', Nc: 'Holm', Nd: 'ida.holm@example.com', Ne: 'BERGA' });
    });

    it('writes an address of letters for a name with accents, spaces and apostrophes', () => {
        expect(anchored({ values: { Na: "Zoë van D'Arcy" } }).Nd).toBe('zoe.van.darcy@example.com');
    });

    it('keeps the contact of a record that only refers to a person', () => {
        // Given a document that shows the name of its customer, when its context is anchored, then its contact stays
        expect(anchored({ own: false })).toMatchObject({ Nb: 'Ada', Nc: 'Berg', Nd: 'ada.berg@example.com' });
    });

    it.each([null, '', 'Holm'])('keeps the other fields beside the name %p, which tells no person', (Na) => {
        expect(anchored({ values: { Na } })).toMatchObject({ Nb: 'Ada', Nc: 'Berg', Nd: 'ada.berg@example.com' });
    });

    it('keeps the fields of a second person', () => {
        // Given a row with two e-mails, when its context is anchored
        const row = anchored({
            values: { Nf: 'mara.lund@example.com' },
            extra: '<Property Name="Nf" Type="Edm.String" MaxLength="80"/>',
            roles: { Nf: 'email' }
        });
        // Then neither is taken for the person's own
        expect(row).toMatchObject({ Nd: 'ada.berg@example.com', Nf: 'mara.lund@example.com' });
    });
});
