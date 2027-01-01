import { generateServiceForTesting } from '../../src/index.js';
import { followListedDates } from '../../src/generation/temporal-plan.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import { DEFAULT_DATE_WINDOW } from '../../src/date-window.js';
import type { SchemaGraph } from '../../src/schema/graph.js';
import type {
    ExistingMockData,
    MockDataGeneratorResult,
    MockDataGeneratorRuntime,
    MockDataRow,
    MockDataServiceRequest,
    SemanticClassification
} from '../../src/types.js';

/** A person whose name comes from a value help, and a document whose date does. */
interface Domain {
    person: string;
    personKey: string;
    lastName: string;
    firstName: string;
    mail: string;
    document: string;
    slot: string;
    listedDate: string;
    ownDate: string;
}

/** Three domains and one service whose names mean nothing. */
const DOMAINS: ReadonlyArray<readonly [string, Domain]> = [
    [
        'finance',
        {
            person: 'Payer',
            personKey: 'PayerID',
            lastName: 'LastName',
            firstName: 'FirstName',
            mail: 'EMailAddress',
            document: 'Payment',
            slot: 'Run',
            listedDate: 'RunDate',
            ownDate: 'EntryDate'
        }
    ],
    [
        'health',
        {
            person: 'Patient',
            personKey: 'PatientID',
            lastName: 'Surname',
            firstName: 'GivenName',
            mail: 'Email',
            document: 'Appointment',
            slot: 'Clinic',
            listedDate: 'ClinicDate',
            ownDate: 'ReferralDate'
        }
    ],
    [
        'logistics',
        {
            person: 'Driver',
            personKey: 'DriverNumber',
            lastName: 'DriverSurname',
            firstName: 'DriverFirstName',
            mail: 'DriverMail',
            document: 'Shipment',
            slot: 'Tour',
            listedDate: 'TourDate',
            ownDate: 'OrderDate'
        }
    ],
    [
        'meaningless',
        {
            person: 'Qa',
            personKey: 'Qb',
            lastName: 'Qc',
            firstName: 'Qd',
            mail: 'Qe',
            document: 'Ra',
            slot: 'Rb',
            listedDate: 'Rc',
            ownDate: 'Rd'
        }
    ]
];

const COMMON = 'com.sap.vocabularies.Common.v1';
const PATH = '/srv/root/a/b/c/0001/';

/**
 * An EDMX document around the content of one schema.
 *
 * @param namespace the schema namespace
 * @param schema the schema content
 * @returns the document
 */
function edmx(namespace: string, schema: string): string {
    return `<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx">
<edmx:Reference Uri="parent"><edmx:Include Namespace="srv.main" Alias="Parent"/></edmx:Reference>
<edmx:DataServices><Schema Namespace="${namespace}" Alias="SAP__self" xmlns="http://docs.oasis-open.org/odata/ns/edm">${schema}</Schema></edmx:DataServices></edmx:Edmx>`;
}

/**
 * A value list that writes columns of a set into fields.
 *
 * @param term the vocabulary term that declares it
 * @param set the value help
 * @param pairs local fields with the columns they take
 * @returns the annotation
 */
function valueList(term: string, set: string, pairs: ReadonlyArray<readonly [string, string]>): string {
    const parameters = pairs.map(
        ([local, column]) => `<Record Type="${COMMON}.ValueListParameterInOut">
<PropertyValue Property="LocalDataProperty" PropertyPath="${local}"/><PropertyValue Property="ValueListProperty" String="${column}"/></Record>`
    );
    return `<Annotation Term="${COMMON}.${term}"><Record><PropertyValue Property="CollectionPath" String="${set}"/>
<PropertyValue Property="Parameters"><Collection>${parameters.join('')}</Collection></PropertyValue></Record></Annotation>`;
}

/**
 * Rows the caller supplies for an entity set.
 *
 * @param rows the rows
 * @returns the existing data of the set
 */
function supplied(rows: ReadonlyArray<MockDataRow>): ExistingMockData {
    return { contributor: { present: false }, initialRows: { source: 'json', present: true, rows: [...rows] } };
}

/**
 * The request for the documents and persons of a domain, whose value helps are part of the service or of another one.
 *
 * @param domain names of the domain
 * @param external whether another service holds the value helps
 * @param listed the stored dates of the value help
 * @returns the request
 */
function request(domain: Domain, external: boolean, listed: ReadonlyArray<string>): MockDataServiceRequest {
    const { person, personKey, lastName, firstName, mail, document, slot, listedDate, ownDate } = domain;
    const names = ['Nakamura', 'Okafor', 'Lindqvist', 'Moreau', 'Castillo', 'Brandt'];
    const people: MockDataRow[] = names.map((name, index) => ({ Code: `00${index + 1}`, Text: name }));
    const slots: MockDataRow[] = listed.map((day, index) => ({ Code: `S${index + 1}`, Day: day }));
    const helpTypes = `<EntityType Name="Person"><Key><PropertyRef Name="Code"/></Key>
<Property Name="Code" Type="Edm.String" MaxLength="6" Nullable="false"><Annotation Term="${COMMON}.Text" Path="Text"/></Property>
<Property Name="Text" Type="Edm.String" MaxLength="40"/></EntityType>
<EntityType Name="Slot"><Key><PropertyRef Name="Code"/><PropertyRef Name="Day"/></Key>
<Property Name="Code" Type="Edm.String" MaxLength="4" Nullable="false"/><Property Name="Day" Type="Edm.Date" Nullable="false"/></EntityType>`;
    const lists = {
        [`${person}/${personKey}`]: (term: string) => valueList(term, 'People', [[personKey, 'Code']]),
        [`${document}/${slot}`]: (term: string) =>
            valueList(term, 'Slots', [
                [slot, 'Code'],
                [listedDate, 'Day']
            ])
    };
    const reference = (index: number): string => `<Annotation Term="${COMMON}.ValueListReferences"><Collection>
<String>../../../../lists/f${index}/0001;ps='srv-main';va='srv.main.f${index}'/$metadata</String></Collection></Annotation>`;
    const annotations = Object.entries(lists).map(
        ([target, list], index) =>
            `<Annotations Target="SAP__self.${target}">${external ? reference(index) : list('ValueList')}</Annotations>`
    );
    const sets = (namespace: string): string =>
        `<EntitySet Name="People" EntityType="${namespace}.Person"/><EntitySet Name="Slots" EntityType="${namespace}.Slot"/>`;
    const content = edmx(
        'srv.main',
        `<EntityType Name="${person}"><Key><PropertyRef Name="${personKey}"/></Key>
<Property Name="${personKey}" Type="Edm.String" MaxLength="6" Nullable="false"><Annotation Term="${COMMON}.Text" Path="${lastName}"/></Property>
<Property Name="${firstName}" Type="Edm.String" MaxLength="40"/><Property Name="${lastName}" Type="Edm.String" MaxLength="40"/>
<Property Name="${mail}" Type="Edm.String" MaxLength="80"/></EntityType>
<EntityType Name="${document}"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="${slot}" Type="Edm.String" MaxLength="4"/><Property Name="${listedDate}" Type="Edm.Date"/>
<Property Name="${ownDate}" Type="Edm.Date"/></EntityType>${external ? '' : helpTypes}
<EntityContainer Name="C"><EntitySet Name="Persons" EntityType="srv.main.${person}"/>
<EntitySet Name="Documents" EntityType="srv.main.${document}"/>${external ? '' : sets('srv.main')}</EntityContainer>${annotations.join('')}`
    );
    const stored = { People: people, Slots: slots };
    const referencedServices = Object.entries(lists).map(([target, list], index) => ({
        folder: `lists/f${index}/0001`,
        metadataFiles: {
            [`${target}/metadata.xml`]: {
                format: 'edmx' as const,
                content: edmx(
                    'srv.list',
                    `${helpTypes}<EntityContainer Name="C">${sets('srv.list')}</EntityContainer>
<Annotations Target="Parent.${target}">${list('ValueListMapping')}</Annotations>`
                )
            }
        },
        existingRows: stored
    }));
    return {
        metadata: { format: 'edmx', content },
        service: { urlPath: PATH, odataVersion: '4.0' },
        targets: ['Persons', 'Documents'].map((name) => ({ name, kind: 'entity-set' as const })),
        existingData: external ? {} : { People: supplied(people), Slots: supplied(slots) },
        ...(external ? { referencedServices } : {})
    };
}

/**
 * A classifier that knows the fields of persons and dates, so names carry no meaning in any domain.
 *
 * @param domain names of the domain
 * @returns the runtime
 */
function runtimeOf(domain: Domain): MockDataGeneratorRuntime {
    const roles: Record<string, string> = {
        [domain.lastName]: 'person_last_name',
        [domain.firstName]: 'person_first_name',
        [domain.mail]: 'email',
        [domain.listedDate]: 'date',
        [domain.ownDate]: 'date'
    };
    return {
        classifier: {
            fingerprint: 'listed-row-context-test',
            classify: async ({ propertyName }): Promise<SemanticClassification> => {
                const role = roles[propertyName];
                return role
                    ? { role, confidence: 1, source: 'classifier' }
                    : { role: 'unknown', confidence: 1, source: 'unknown', top: [{ role: 'unknown', confidence: 1 }] };
            }
        }
    };
}

/**
 * Generate the rows of a domain.
 *
 * @param domain names of the domain
 * @param external whether another service holds the value helps
 * @param listed the stored dates of the value help
 * @returns the result
 */
function generate(domain: Domain, external: boolean, listed: ReadonlyArray<string>): Promise<MockDataGeneratorResult> {
    return generateServiceForTesting(
        request(domain, external, listed),
        { rowsPerEntity: 6, seed: 1 },
        runtimeOf(domain)
    );
}

const DAY = 86_400_000;
const LISTED = ['2023-03-01', '2023-03-02', '2023-03-03', '2023-03-04', '2023-03-05', '2023-03-06'];
const CASES = DOMAINS.flatMap(([name, domain]) =>
    [false, true].map((external) => [name, external ? 'another service' : 'the service', domain, external] as const)
);

describe('a row whose values a value list supplies', () => {
    it.each(CASES)('writes the e-mail of the listed person (%s, list of %s)', async (_n, _w, domain, external) => {
        // Given persons whose last names come from a value help
        // When rows are generated
        const { resources } = await generate(domain, external, LISTED);
        // Then every e-mail names the person of its row
        expect(resources.Persons).toHaveLength(6);
        for (const row of resources.Persons) {
            const name = `${String(row[domain.firstName])}.${String(row[domain.lastName])}`;
            expect(String(row[domain.mail])).toBe(`${name.toLowerCase().replaceAll(' ', '.')}@example.com`);
        }
        expect(resources.Persons.map((row) => row[domain.lastName])).toContain('Nakamura');
    });

    it.each(CASES)('keeps its dates around the listed one (%s, list of %s)', async (_n, _w, domain, external) => {
        // Given documents of which one date comes from a value help
        // When rows are generated
        const { resources } = await generate(domain, external, LISTED);
        // Then the other date of each row lies near it
        expect(resources.Documents).toHaveLength(6);
        for (const row of resources.Documents) {
            expect(LISTED).toContain(row[domain.listedDate]);
            const apart = Date.parse(String(row[domain.ownDate])) - Date.parse(String(row[domain.listedDate]));
            expect(Math.abs(apart)).toBeLessThanOrEqual(365 * DAY);
        }
        // And two unrelated events do not share their day in every row
        expect(resources.Documents.some((row) => row[domain.ownDate] !== row[domain.listedDate])).toBe(true);
    });

    it.each(DOMAINS)(
        'keeps the dates of rows added to an earlier run around the listed one (%s)',
        async (_n, domain) => {
            // Given documents of an earlier run
            const base = request(domain, false, LISTED);
            const earlier = Array.from({ length: 3 }, (_unused, index) => ({
                ID: index + 1,
                [domain.slot]: 'S1',
                [domain.listedDate]: LISTED[0],
                [domain.ownDate]: '2020-01-01'
            }));
            // When further rows are generated
            const { resources } = await generateServiceForTesting(
                { ...base, existingData: { ...base.existingData, Documents: supplied(earlier) } },
                { rowsPerEntity: 6, seed: 1 },
                runtimeOf(domain)
            );
            // Then the earlier rows stay as they are, and the dates of every new row lie together
            const added = resources.Documents.filter(({ ID }) => Number(ID) > 3);
            expect(resources.Documents).toEqual(expect.arrayContaining(earlier));
            expect(added.length).toBeGreaterThan(0);
            for (const row of added) {
                const apart = Date.parse(String(row[domain.ownDate])) - Date.parse(String(row[domain.listedDate]));
                expect(Math.abs(apart)).toBeLessThanOrEqual(365 * DAY);
            }
        }
    );

    it.each(
        DOMAINS.flatMap(([name, domain]) => [
            [name, 'a value list', domain] as const,
            [name, 'a reference', domain] as const
        ])
    )('does so for added rows (%s) whose date comes from %s generated in the same run', async (_n, source, domain) => {
        // Given documents of an earlier run, and slots that are generated with the documents
        const base = request(domain, false, []);
        const { content } = base.metadata;
        const reference = `<NavigationProperty Name="toSlot" Type="srv.main.Slot">
<ReferentialConstraint Property="${domain.slot}" ReferencedProperty="Code"/>
<ReferentialConstraint Property="${domain.listedDate}" ReferencedProperty="Day"/></NavigationProperty></EntityType>`;
        const ownDate = `<Property Name="${domain.ownDate}" Type="Edm.Date"/></EntityType>`;
        expect(content).toContain(ownDate);
        const metadata =
            source === 'a reference'
                ? {
                      ...base.metadata,
                      content: content
                          .replace(ownDate, ownDate.replace('</EntityType>', reference))
                          .replace(
                              /<Annotations Target="SAP__self\.[^"]*\/[^"]*">(?:(?!<\/Annotations>).)*Slots.*?<\/Annotations>/su,
                              ''
                          )
                          .replace(
                              `EntityType="srv.main.${domain.document}"/>`,
                              `EntityType="srv.main.${domain.document}"><NavigationPropertyBinding Path="toSlot" Target="Slots"/></EntitySet>`
                          )
                  }
                : base.metadata;
        const targets = ['Persons', 'Documents', 'People', 'Slots'].map((name) => ({
            name,
            kind: 'entity-set' as const
        }));
        const run = (existingData: MockDataServiceRequest['existingData']): Promise<MockDataGeneratorResult> =>
            generateServiceForTesting(
                { ...base, metadata, targets, existingData },
                { rowsPerEntity: 6, seed: 1 },
                runtimeOf(domain)
            );
        const first = await run({});
        // When further rows are generated
        const { resources } = await run({ Documents: supplied(first.resources.Documents) });
        // Then every row of both runs has a slot's date, and its own date lies near it
        expect(resources.Documents).toHaveLength(12);
        const days = new Set(resources.Slots.map(({ Day }) => Day));
        for (const row of resources.Documents) {
            expect(days).toContain(row[domain.listedDate]);
            const apart = Date.parse(String(row[domain.ownDate])) - Date.parse(String(row[domain.listedDate]));
            expect(Math.abs(apart)).toBeLessThanOrEqual(365 * DAY);
        }
    });

    it.each(DOMAINS)(
        'generates the requested sets only, beside a set with a date in its key (%s)',
        async (_n, domain) => {
            // Given a set outside the request whose key holds a date and which has another date beside it
            const base = request(domain, false, []);
            const day = '<Property Name="Day" Type="Edm.Date" Nullable="false"/>';
            expect(base.metadata.content).toContain(day);
            const content = base.metadata.content.replace(day, `${day}<Property Name="Until" Type="Edm.Date"/>`);
            // When only the documents are requested
            const { resources } = await generateServiceForTesting(
                {
                    ...base,
                    metadata: { ...base.metadata, content },
                    targets: [{ name: 'Documents', kind: 'entity-set' }],
                    existingData: {}
                },
                { rowsPerEntity: 6, seed: 1 },
                runtimeOf(domain)
            );
            // Then no other set is returned
            expect(Object.keys(resources)).toEqual(['Documents']);
            expect(resources.Documents).toHaveLength(6);
        }
    );

    it('keeps its dates beside a listed date that stands for no end', async () => {
        // Given a value help whose only date is an open end
        const [, [, domain]] = DOMAINS;
        // When rows are generated
        const { resources } = await generate(domain, false, ['9999-12-31']);
        // Then the other date stays in the calendar window
        for (const row of resources.Documents) {
            expect(row[domain.listedDate]).toBe('9999-12-31');
            expect(Number(String(row[domain.ownDate]).slice(0, 4))).toBeLessThanOrEqual(2026);
        }
    });
});

/** A record of four dates, a year and a period, none of whose names mean anything. */
const TIMELINE: SchemaGraph = parseEdmx(
    edmx(
        'srv.main',
        `<EntityType Name="Ta"><Key><PropertyRef Name="Tb"/></Key><Property Name="Tb" Type="Edm.Int32" Nullable="false"/>
<Property Name="Tc" Type="Edm.Date"/><Property Name="Td" Type="Edm.Date"/><Property Name="Te" Type="Edm.DateTimeOffset"/>
<Property Name="Tf" Type="Edm.Date"/><Property Name="Tg" Type="Edm.String" MaxLength="4"/>
<Property Name="Th" Type="Edm.String" MaxLength="7"><Annotation Term="${COMMON}.IsFiscalYearPeriod"/></Property></EntityType>
<EntityContainer Name="C"><EntitySet Name="Ts" EntityType="srv.main.Ta"/></EntityContainer>`
    )
);
const DRAWN: MockDataRow = {
    Tb: 1,
    Tc: '2021-05-10',
    Td: '2021-05-20',
    Te: '2021-05-12T08:30:00Z',
    Tf: '2024-11-02',
    Tg: '2021',
    Th: '2021005'
};

/**
 * The drawn row after value lists wrote into it.
 *
 * @param values the listed values
 * @param fixed fields that may not be written
 * @returns the row
 */
function follow(values: MockDataRow, fixed: ReadonlyArray<string> = []): MockDataRow {
    const [row] = followListedDates({
        graph: TIMELINE,
        resources: { Ts: [{ ...DRAWN, ...values }] },
        drawnValueOf: (_entitySet, { name }) => DRAWN[name],
        listedProperties: new Map([['Ts', new Set(Object.keys(values))]]),
        isFixed: (_entity, { name, isKey }) => isKey || fixed.includes(name),
        isYear: (_entity, { name }) => name === 'Tg',
        dateWindow: DEFAULT_DATE_WINDOW
    }).Ts;
    return row;
}

describe('followListedDates', () => {
    it('moves the timeline of the row, its year and its period by the distance of the listed date', () => {
        // Given a listed date 366 days after the drawn one
        // When the row follows it
        const row = follow({ Tc: '2022-05-11' });
        // Then order and gaps stay, and a date drawn on its own stays where it is
        expect(row).toMatchObject({ Tc: '2022-05-11', Td: '2022-05-21', Tf: '2024-11-02', Tg: '2022', Th: '2022005' });
        expect(Date.parse(String(row.Te))).toBe(Date.parse('2022-05-13T08:30:00Z'));
    });

    it.each(['9999-12-31', '1900-01-01'])('moves nothing for the open end %s', (Tc) => {
        // Given a listed date no event of the row can have, when the row follows it, then its own dates stay
        expect(follow({ Tc })).toEqual({ ...DRAWN, Tc });
    });

    it('follows the first listed date that moved when two disagree', () => {
        // Given two listed dates, the first of which kept its value
        // When the row follows them
        const row = follow({ Tc: DRAWN.Tc, Td: '2022-05-20' });
        // Then the free timestamp follows the second one, and no listed date changes
        expect(row).toMatchObject({ Tc: '2021-05-10', Td: '2022-05-20' });
        expect(String(row.Te).slice(0, 10)).toBe('2022-05-12');
    });

    it('writes no fixed field', () => {
        // Given a date and a year another step fixed, when the row follows a listed date, then both stay
        expect(follow({ Tc: '2022-05-11' }, ['Td', 'Tg'])).toMatchObject({ Td: '2021-05-20', Tg: '2021' });
    });
});
