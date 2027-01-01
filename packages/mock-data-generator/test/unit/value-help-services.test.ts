import { describeReferencedServices, generateService } from '../../src/public.js';
import { isRandomRow } from '../../src/spec/standard-mockserver.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type {
    MockDataGeneratorResult,
    MockDataReferencedService,
    MockDataRow,
    MockDataServiceRequest
} from '../../src/types.js';

/** Path of the requested service; `../../../../` leads to `/srv/root`. */
const SERVICE_PATH = '/srv/root/a/b/c/0001/';
const FOLDER = 'lists/field/0001';

/** A requested service with one entity set whose field takes its codes from a value help in another service. */
interface Domain {
    owner: string;
    ownerSet: string;
    ownerKey: string;
    field: string;
    fieldText: string;
    list: string;
    code: string;
    text: string;
    /** Rows the system returned for the value help. */
    rows: ReadonlyArray<readonly [string, string]>;
}

const DOMAINS: ReadonlyArray<Domain> = [
    {
        owner: 'RepairType',
        ownerSet: 'Repairs',
        ownerKey: 'RepairID',
        field: 'Workshop',
        fieldText: 'WorkshopName',
        list: 'I_Workshop',
        code: 'Workshop',
        text: 'WorkshopName',
        rows: [
            ['W-77', 'Harbour Garage'],
            ['W-78', 'Mill Lane Motors']
        ]
    },
    {
        owner: 'AdmissionType',
        ownerSet: 'Admissions',
        ownerKey: 'AdmissionID',
        field: 'Ward',
        fieldText: 'WardDescription',
        list: 'I_HospitalWard',
        code: 'WardID',
        text: 'Description',
        rows: [
            ['ONC2', 'Oncology, second floor'],
            ['PED1', 'Paediatrics']
        ]
    },
    {
        owner: 'LoanType',
        ownerSet: 'Loans',
        ownerKey: 'LoanID',
        field: 'Branch',
        fieldText: 'BranchName',
        list: 'I_LibraryBranch',
        code: 'BranchCode',
        text: 'BranchTitle',
        rows: [
            ['NORTH', 'North Quay Library'],
            ['EAST', 'Eastfield Reading Room']
        ]
    },
    {
        owner: 'Aq',
        ownerSet: 'Aqs',
        ownerKey: 'Zk',
        field: 'Bx',
        fieldText: 'Cy',
        list: 'Dw',
        code: 'Ev',
        text: 'Fu',
        rows: [
            ['G1T', 'Hs Ir'],
            ['J2Q', 'Kp Lo']
        ]
    }
];

const MATCHING = 'com.sap.vocabularies.Common.v1';

/**
 * EDMX document around the content of one schema.
 *
 * @param namespace the schema namespace
 * @param schema the schema content
 * @returns the document
 */
function edmx(namespace: string, schema: string): string {
    return `<?xml version="1.0" encoding="utf-8"?>
<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx">
  <edmx:Reference Uri="parent"><edmx:Include Namespace="srv.main" Alias="Parent"/></edmx:Reference>
  <edmx:DataServices>
    <Schema Namespace="${namespace}" Alias="SAP__self" xmlns="http://docs.oasis-open.org/odata/ns/edm">${schema}</Schema>
  </edmx:DataServices>
</edmx:Edmx>`;
}

/**
 * The requested service of a domain.
 *
 * @param domain the domain
 * @param valueList the annotation that gives the field its value help
 * @param extra further schema content
 * @param extraSet further entity sets
 * @returns the EDMX document
 */
function mainService(domain: Domain, valueList: string, extra = '', extraSet = ''): string {
    return edmx(
        'srv.main',
        `<EntityType Name="${domain.owner}">
           <Key><PropertyRef Name="${domain.ownerKey}"/></Key>
           <Property Name="${domain.ownerKey}" Type="Edm.String" Nullable="false" MaxLength="10"/>
           <Property Name="${domain.field}" Type="Edm.String" MaxLength="10"/>
           <Property Name="${domain.fieldText}" Type="Edm.String" MaxLength="40"/>
         </EntityType>${extra}
         <EntityContainer Name="Container">
           <EntitySet Name="${domain.ownerSet}" EntityType="srv.main.${domain.owner}"/>${extraSet}
         </EntityContainer>
         <Annotations Target="SAP__self.${domain.owner}/${domain.field}">
           <Annotation Term="${MATCHING}.Text" Path="${domain.fieldText}"/>${valueList}
         </Annotations>`
    );
}

/**
 * The entity type of a domain's value help, with its text link.
 *
 * @param domain the domain
 * @returns the schema content
 */
function listType(domain: Domain): string {
    return `<EntityType Name="${domain.list}Type">
              <Key><PropertyRef Name="${domain.code}"/></Key>
              <Property Name="${domain.code}" Type="Edm.String" Nullable="false" MaxLength="10">
                <Annotation Term="${MATCHING}.Text" Path="${domain.text}"/>
              </Property>
              <Property Name="${domain.text}" Type="Edm.String" MaxLength="40"/>
            </EntityType>`;
}

/**
 * The value list of a domain's field.
 *
 * @param domain the domain
 * @param term the vocabulary term that declares it
 * @returns the annotation
 */
function valueList(domain: Domain, term: 'ValueList' | 'ValueListMapping'): string {
    return `<Annotation Term="${MATCHING}.${term}"><Record>
              <PropertyValue Property="CollectionPath" String="${domain.list}"/>
              <PropertyValue Property="Parameters"><Collection>
                <Record Type="${MATCHING}.ValueListParameterInOut">
                  <PropertyValue Property="LocalDataProperty" PropertyPath="${domain.field}"/>
                  <PropertyValue Property="ValueListProperty" String="${domain.code}"/>
                </Record>
                <Record Type="${MATCHING}.ValueListParameterDisplayOnly">
                  <PropertyValue Property="ValueListProperty" String="${domain.text}"/>
                </Record>
              </Collection></PropertyValue>
            </Record></Annotation>`;
}

const reference = `<Annotation Term="${MATCHING}.ValueListReferences"><Collection>
    <String>../../../../lists/field/0001;ps='srv-main';va='srv.main.field'/$metadata</String>
  </Collection></Annotation>`;

/**
 * The request for a domain whose value help another service holds.
 *
 * @param domain the domain
 * @param existingRows the stored rows of the value help, when the host passes the service
 * @returns the request
 */
function referencingRequest(domain: Domain, existingRows?: ReadonlyArray<MockDataRow>): MockDataServiceRequest {
    const listService = edmx(
        'srv.list',
        `${listType(domain)}
         <EntityContainer Name="Container"><EntitySet Name="${domain.list}" EntityType="srv.list.${domain.list}Type"/></EntityContainer>
         <Annotations Target="Parent.${domain.owner}/${domain.field}">${valueList(domain, 'ValueListMapping')}</Annotations>`
    );
    const service: MockDataReferencedService = {
        folder: FOLDER,
        metadataFiles: { [`${domain.owner}/${domain.field}/metadata.xml`]: { format: 'edmx', content: listService } },
        existingRows: { [domain.list]: existingRows ?? [] }
    };
    return {
        metadata: { format: 'edmx', content: mainService(domain, reference) },
        service: { urlPath: SERVICE_PATH, odataVersion: '4.0' },
        targets: [{ name: domain.ownerSet, kind: 'entity-set' }],
        existingData: {},
        ...(existingRows ? { referencedServices: [service] } : {})
    };
}

/**
 * The stored rows of a domain's value help.
 *
 * @param domain the domain
 * @returns the rows as the system returned them
 */
function storedRows(domain: Domain): MockDataRow[] {
    return domain.rows.map(([code, text]) => ({ [domain.code]: code, [domain.text]: text }));
}

const options = { mode: 'deterministic', rowsPerEntity: 6, seed: 1 } as const;

describe('value helps other services hold', () => {
    test.each(DOMAINS)('describes the files to read for $ownerSet.$field', (domain) => {
        expect(describeReferencedServices(referencingRequest(domain))).toEqual([
            { folder: FOLDER, entitySets: [], metadataFiles: [`${domain.owner}/${domain.field}/metadata.xml`] }
        ]);
    });

    test.each(DOMAINS)('give $ownerSet.$field the codes and texts they list', async (domain) => {
        const { resources, referencedResources } = await generateService(
            referencingRequest(domain, storedRows(domain)),
            options
        );

        const texts = new Map(domain.rows);
        const rows = resources[domain.ownerSet];
        expect(rows).toHaveLength(6);
        expect(rows.map((row) => row[domain.fieldText])).toEqual(
            rows.map((row) => texts.get(String(row[domain.field])))
        );
        expect(new Set(rows.map((row) => row[domain.field])).size).toBe(domain.rows.length);
        // The list is complete, so its file does not change.
        expect(referencedResources).toBeUndefined();
        expect(Object.keys(resources)).toEqual([domain.ownerSet]);
    });

    test.each(DOMAINS)('gain a row for every code $ownerSet.$field uses when they are empty', async (domain) => {
        const { resources, referencedResources } = await generateService(referencingRequest(domain, []), options);

        const [changed] = referencedResources ?? [];
        expect(changed).toMatchObject({ folder: FOLDER, entitySet: domain.list });
        const texts = new Map(changed.rows.map((row) => [row[domain.code], row[domain.text]]));
        for (const row of resources[domain.ownerSet]) {
            expect(texts.has(row[domain.field])).toBe(true);
            expect(row[domain.fieldText]).toBe(texts.get(row[domain.field]));
        }
    });

    test.each(DOMAINS)('do not hand random rows to $ownerSet.$field, but keep them', async (domain) => {
        const random = [1, 2].map((number) => ({
            [domain.code]: `x${number}Zq`,
            [domain.text]: `${domain.text}${number}`
        }));
        const { resources, referencedResources } = await generateService(referencingRequest(domain, random), options);

        const codes = resources[domain.ownerSet].map((row) => row[domain.field]);
        expect(codes).not.toContain('x1Zq');
        expect(codes).not.toContain('x2Zq');
        const rows = referencedResources?.[0].rows ?? [];
        expect(rows.slice(0, 2)).toEqual(random);
        expect(new Set(rows.map((row) => row[domain.code]))).toEqual(
            new Set([...rows.map((row) => row[domain.code]), ...codes])
        );
    });

    test.each(DOMAINS)('give $ownerSet the rows a list of its own service gives it', async (domain) => {
        const inside: MockDataServiceRequest = {
            metadata: {
                format: 'edmx',
                content: mainService(
                    domain,
                    valueList(domain, 'ValueList'),
                    listType(domain),
                    `<EntitySet Name="${domain.list}" EntityType="srv.main.${domain.list}Type"/>`
                )
            },
            service: { urlPath: SERVICE_PATH, odataVersion: '4.0' },
            targets: [{ name: domain.ownerSet, kind: 'entity-set' }],
            existingData: {
                [domain.list]: {
                    contributor: { present: false },
                    initialRows: { source: 'json', present: true, rows: storedRows(domain) }
                }
            }
        };
        const own = await generateService(inside, options);
        const other = await generateService(referencingRequest(domain, storedRows(domain)), options);

        expect(other.resources[domain.ownerSet]).toEqual(own.resources[domain.ownerSet]);
    });

    test('are left alone when the host does not pass them', async () => {
        const result = await generateService(referencingRequest(DOMAINS[0]), options);

        expect(result.referencedResources).toBeUndefined();
        expect(result.resources[DOMAINS[0].ownerSet]).toHaveLength(6);
    });

    test('are reported, not fatal, when their metadata cannot be read', async () => {
        const request = referencingRequest(DOMAINS[0], []);
        const file = `${DOMAINS[0].owner}/${DOMAINS[0].field}/metadata.xml`;
        const broken = (content: string, format: 'edmx' | 'csn'): Promise<MockDataGeneratorResult> =>
            generateService(
                {
                    ...request,
                    referencedServices: [{ folder: FOLDER, metadataFiles: { [file]: { format, content } } }]
                },
                options
            );

        for (const result of [await broken('<html/>', 'edmx'), await broken('{}', 'csn')]) {
            expect(result.resources[DOMAINS[0].ownerSet]).toHaveLength(6);
            expect(result.diagnostics).toContainEqual(
                expect.objectContaining({ code: 'REFERENCED_VALUE_HELP_UNSUPPORTED', target: `${FOLDER}/${file}` })
            );
        }
    });

    test('keep roles and rows of the requested service only', async () => {
        const [domain] = DOMAINS;
        const result = await generateService(referencingRequest(domain, []), options);

        expect(Object.keys(result.semanticRoles ?? {}).filter((field) => field.includes('/'))).toEqual([]);
        expect(Object.keys(result.resources)).toEqual([domain.ownerSet]);
    });

    test('are described only for paths below the service root', () => {
        const [domain] = DOMAINS;
        const escaping = mainService(domain, reference).replace(`Name="${domain.owner}"`, 'Name=".."');

        expect(
            describeReferencedServices({
                metadata: {
                    format: 'edmx',
                    content: escaping.replace(`SAP__self.${domain.owner}/`, 'SAP__self.../')
                },
                service: { urlPath: SERVICE_PATH, odataVersion: '4.0' }
            })
        ).toEqual([]);
    });
});

describe('isRandomRow', () => {
    const [entity] = parseEdmx(
        edmx(
            'srv.t',
            `<EntityType Name="T"><Key><PropertyRef Name="Id"/></Key>
               <Property Name="Id" Type="Edm.String" Nullable="false"/>
               <Property Name="Title" Type="Edm.String" MaxLength="30"/>
               <Property Name="Region" Type="Edm.String" MaxLength="3"/>
               <Property Name="Size" Type="Edm.Int32"/></EntityType>
             <EntityContainer Name="C"><EntitySet Name="Ts" EntityType="srv.t.T"/></EntityContainer>`
        )
    ).entities;

    test.each([
        ['the names of its columns with one number', { Id: 'q', Title: 'Title4', Region: 'Re4', Size: 77 }, true],
        ['a text', { Id: 'q', Title: 'Harbour', Region: 'Re4', Size: 77 }, false],
        ['the fallback of the mock server', { Id: 'q', Title: 'Title_4', Region: 'NO', Size: 77 }, false],
        ['only a short code beside the key', { Id: 'q', Region: 'R4' }, false],
        ['nothing beside the key', { Id: 'q' }, false]
    ])('for a row with %s', (_, row, expected) => {
        expect(isRandomRow(entity.properties, row)).toBe(expected);
    });
});
