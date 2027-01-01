import { generateService } from '../../src/public.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { MockDataGeneratorResult, MockDataRow, MockDataServiceRequest } from '../../src/types.js';

/** A V4 service whose actions, changes and fields depend on control fields of the row. */
interface Domain {
    type: string;
    set: string;
    key: string;
    action: string;
    binding: string;
    child: string;
    childSet: string;
    toParent: string;
    control: string;
    canAct: string;
    canEdit: string;
    canDelete: string;
    fieldState: string;
    note: string;
    flag: string;
    contradicted: string;
    hides: string;
}

const DOMAINS: ReadonlyArray<Domain> = [
    {
        type: 'RepairOrder',
        set: 'RepairOrders',
        key: 'RepairID',
        action: 'closeRepair',
        binding: '_it',
        child: 'SparePart',
        childSet: 'SpareParts',
        toParent: '_Repair',
        control: 'RowControl',
        canAct: 'CloseRepair',
        canEdit: 'Updatable',
        canDelete: 'Deletable',
        fieldState: 'NoteControl',
        note: 'Note',
        flag: 'approveEnabled',
        contradicted: 'isVerified',
        hides: 'Delivered'
    },
    {
        type: 'Admission',
        set: 'Admissions',
        key: 'AdmissionID',
        action: 'discharge',
        binding: 'in',
        child: 'Treatment',
        childSet: 'Treatments',
        toParent: 'to_Admission',
        control: 'Permissions',
        canAct: 'MayDischarge',
        canEdit: 'MayChange',
        canDelete: 'MayRemove',
        fieldState: 'RemarkState',
        note: 'Remark',
        flag: 'transferPossible',
        contradicted: 'IsLocked',
        hides: 'IsUrgent'
    },
    {
        type: 'Loan',
        set: 'Loans',
        key: 'LoanID',
        action: 'renew',
        binding: 'loan',
        child: 'Reminder',
        childSet: 'Reminders',
        toParent: 'ofLoan',
        control: 'Switches',
        canAct: 'Renewal',
        canEdit: 'Editing',
        canDelete: 'Removal',
        fieldState: 'CommentMode',
        note: 'Comment',
        flag: 'prolongable',
        contradicted: 'Overdue',
        hides: 'Reserved'
    },
    {
        type: 'Ab',
        set: 'Cd',
        key: 'Ef',
        action: 'gh',
        binding: 'ij',
        child: 'Kl',
        childSet: 'Mn',
        toParent: 'Op',
        control: 'Qr',
        canAct: 'St',
        canEdit: 'Uv',
        canDelete: 'Wx',
        fieldState: 'Yz',
        note: 'Ba',
        flag: 'Dc',
        contradicted: 'Fe',
        hides: 'Hg'
    }
];

const CAPABILITIES = 'Org.OData.Capabilities.V1';

/**
 * One restriction of a change to rows of an entity set.
 *
 * @param term the capability term without namespace
 * @param property the record property that holds the decision
 * @param path the field that holds it
 * @returns the annotation
 */
function restriction(term: string, property: string, path: string): string {
    return `<Annotation Term="${CAPABILITIES}.${term}"><Record>
              <PropertyValue Property="${property}" Path="${path}"/>
            </Record></Annotation>`;
}

/**
 * The service of a domain.
 *
 * @param domain the domain
 * @returns the EDMX document
 */
function service(domain: Domain): string {
    return `<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx"><edmx:DataServices>
      <Schema Namespace="srv.main" Alias="Self" xmlns="http://docs.oasis-open.org/odata/ns/edm">
        <ComplexType Name="ControlType">
          <Property Name="${domain.canAct}" Type="Edm.Boolean" Nullable="false"/>
          <Property Name="${domain.canEdit}" Type="Edm.Boolean" Nullable="false"/>
          <Property Name="${domain.canDelete}" Type="Edm.Boolean" Nullable="false"/>
          <Property Name="${domain.fieldState}" Type="Edm.Byte" Nullable="false"/>
          <Property Name="Unread" Type="Edm.Boolean"/>
        </ComplexType>
        <EntityType Name="${domain.type}">
          <Key><PropertyRef Name="${domain.key}"/></Key>
          <Property Name="${domain.key}" Type="Edm.String" Nullable="false" MaxLength="10"/>
          <Property Name="${domain.note}" Type="Edm.String" MaxLength="40"/>
          <Property Name="${domain.flag}" Type="Edm.Boolean" Nullable="false"/>
          <Property Name="${domain.contradicted}" Type="Edm.Boolean" Nullable="false"/>
          <Property Name="${domain.hides}" Type="Edm.Boolean" Nullable="false"/>
          <Property Name="${domain.control}" Type="Self.ControlType"/>
          <Property Name="Plain" Type="Self.ControlType"/>
        </EntityType>
        <EntityType Name="${domain.child}">
          <Key><PropertyRef Name="ID"/></Key>
          <Property Name="ID" Type="Edm.String" Nullable="false" MaxLength="10"/>
          <Property Name="${domain.key}" Type="Edm.String" Nullable="false" MaxLength="10"/>
          <NavigationProperty Name="${domain.toParent}" Type="srv.main.${domain.type}" Nullable="false">
            <ReferentialConstraint Property="${domain.key}" ReferencedProperty="${domain.key}"/>
          </NavigationProperty>
        </EntityType>
        <Action Name="${domain.action}" IsBound="true"><Parameter Name="${domain.binding}" Type="srv.main.${domain.type}"/></Action>
        <Action Name="${domain.action}All" IsBound="true"><Parameter Name="rows" Type="Collection(srv.main.${domain.type})"/></Action>
        <EntityContainer Name="Container">
          <EntitySet Name="${domain.set}" EntityType="srv.main.${domain.type}"/>
          <EntitySet Name="${domain.childSet}" EntityType="srv.main.${domain.child}">
            <NavigationPropertyBinding Path="${domain.toParent}" Target="${domain.set}"/>
          </EntitySet>
        </EntityContainer>
        <Annotations Target="Self.${domain.action}(Self.${domain.type})">
          <Annotation Term="Org.OData.Core.V1.OperationAvailable" Path="${domain.binding}/${domain.control}/${domain.canAct}"/>
        </Annotations>
        <Annotations Target="Self.${domain.action}All(Collection(Self.${domain.type}))">
          <Annotation Term="Org.OData.Core.V1.OperationAvailable" Path="rows/${domain.flag}"/>
        </Annotations>
        <Annotations Target="Self.Container/${domain.set}">
          ${restriction('UpdateRestrictions', 'Updatable', `${domain.control}/${domain.canEdit}`)}
          ${restriction('InsertRestrictions', 'Insertable', domain.contradicted)}
        </Annotations>
        <Annotations Target="Self.Container/${domain.childSet}">
          ${restriction('DeleteRestrictions', 'Deletable', `${domain.toParent}/${domain.control}/${domain.canDelete}`)}
        </Annotations>
        <Annotations Target="Self.${domain.type}/${domain.note}">
          <Annotation Term="com.sap.vocabularies.Common.v1.FieldControl" Path="${domain.control}/${domain.fieldState}"/>
          <Annotation Term="com.sap.vocabularies.UI.v1.Hidden" Path="${domain.hides}"/>
        </Annotations>
        <Annotations Target="Self.${domain.type}/${domain.key}">
          <Annotation Term="com.sap.vocabularies.UI.v1.Hidden" Path="${domain.contradicted}"/>
        </Annotations>
      </Schema></edmx:DataServices></edmx:Edmx>`;
}

/**
 * Generate the rows of a service.
 *
 * @param content the EDMX document
 * @param existing the caller's rows by entity set
 * @returns the result
 */
function generate(
    content: string,
    existing: Readonly<Record<string, ReadonlyArray<MockDataRow>>> = {}
): Promise<MockDataGeneratorResult> {
    const metadata: MockDataServiceRequest['metadata'] = { format: 'edmx', content };
    return generateService(
        {
            metadata,
            service: { urlPath: '/srv/', odataVersion: content.includes('Version="4.0"') ? '4.0' : '2.0' },
            targets: parseEdmx(content).entities.map(({ entitySetName }) => ({
                name: entitySetName,
                kind: 'entity-set'
            })),
            existingData: Object.fromEntries(
                Object.entries(existing).map(([name, rows]) => [
                    name,
                    { contributor: { present: false }, initialRows: { source: 'json', present: true, rows } }
                ])
            )
        },
        { mode: 'deterministic', rowsPerEntity: 12, seed: 1 }
    );
}

describe('fields that decide what a user interface offers', () => {
    test.each(DOMAINS)('offer every action, change and field of $set', async (domain) => {
        const { resources } = await generate(service(domain));

        expect(resources[domain.set]).toHaveLength(12);
        for (const row of resources[domain.set]) {
            expect(row[domain.control]).toEqual({
                [domain.canAct]: true,
                [domain.canEdit]: true,
                [domain.canDelete]: true,
                [domain.fieldState]: 3
            });
            expect(row[domain.flag]).toBe(true);
        }
    });

    test.each(DOMAINS)('leave the data of $set alone that only hides a field or is contradicted', async (domain) => {
        const { resources } = await generate(service(domain));

        for (const property of [domain.hides, domain.contradicted]) {
            expect(new Set(resources[domain.set].map((row) => row[property]))).toEqual(new Set([true, false]));
        }
        // No annotation reads the other complex property, which stays out of the rows.
        expect(resources[domain.set].some((row) => 'Plain' in row)).toBe(false);
    });

    test.each(DOMAINS)('keep the supplied rows of $set as written', async (domain) => {
        const supplied = [
            { [domain.key]: 'K1', [domain.flag]: false, [domain.control]: { [domain.canEdit]: false } },
            { [domain.key]: 'K2', [domain.flag]: false }
        ];
        const { resources } = await generate(service(domain), { [domain.set]: supplied });

        expect(resources[domain.set]).toEqual(expect.arrayContaining(supplied));
    });

    test('are no fields of the record in the statistics', async () => {
        const [domain] = DOMAINS;
        const result = await generate(service(domain));

        expect(Object.keys(result.semanticRoles ?? {}).filter((name) => name.includes(domain.control))).toEqual([]);
        expect(result.diagnostics.filter(({ target }) => target?.includes(domain.control))).toEqual([]);
    });

    test.each([
        { type: 'Delivery', set: 'Deliveries', key: 'DeliveryID', edit: 'Update_mc', act: 'Release_ac' },
        { type: 'Contract', set: 'Contracts', key: 'ContractID', edit: 'MayChange', act: 'MaySign' },
        { type: 'Lesson', set: 'Lessons', key: 'LessonID', edit: 'Editable', act: 'Bookable' },
        { type: 'Qa', set: 'Qas', key: 'Rb', edit: 'Sc', act: 'Td' }
    ])('offer the changes and function imports of the V2 set $set', async ({ type, set, key, edit, act }) => {
        const { resources } =
            await generate(`<edmx:Edmx Version="1.0" xmlns:edmx="http://schemas.microsoft.com/ado/2007/06/edmx"
          xmlns:m="http://schemas.microsoft.com/ado/2007/08/dataservices/metadata" xmlns:sap="http://www.sap.com/Protocols/SAPData">
          <edmx:DataServices m:DataServiceVersion="2.0"><Schema Namespace="V2" xmlns="http://schemas.microsoft.com/ado/2008/09/edm">
            <EntityType Name="${type}"><Key><PropertyRef Name="${key}"/></Key>
              <Property Name="${key}" Type="Edm.String" Nullable="false" MaxLength="10"/>
              <Property Name="${edit}" Type="Edm.Boolean" Nullable="false"/>
              <Property Name="${act}" Type="Edm.Boolean" Nullable="false"/>
              <Property Name="Unread" Type="Edm.Boolean" Nullable="false"/></EntityType>
            <EntityContainer Name="C" m:IsDefaultEntityContainer="true">
              <EntitySet Name="${set}" EntityType="V2.${type}" sap:updatable-path="${edit}"/>
              <FunctionImport Name="Do" ReturnType="V2.${type}" EntitySet="${set}" m:HttpMethod="POST"
                sap:action-for="V2.${type}" sap:applicable-path="${act}"/>
            </EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`);

        expect(resources[set].map((row) => [row[edit], row[act]])).toEqual(resources[set].map(() => [true, true]));
        expect(new Set(resources[set].map((row) => row.Unread)).size).toBe(2);
    });

    test('are read from paths that lead to a field of the right type only', () => {
        const [domain] = DOMAINS;
        const content = service(domain)
            .replace(
                `Path="${domain.binding}/${domain.control}/${domain.canAct}"`,
                `Path="${domain.binding}/None/Such"`
            )
            .replace(`Path="rows/${domain.flag}"`, `Path="${domain.note}"`)
            .replace(`Path="${domain.control}/${domain.canEdit}"`, `Path="${domain.control}/${domain.canEdit}/Deeper"`);
        const entity = parseEdmx(content).entities.find(({ entitySetName }) => entitySetName === domain.set);

        expect(entity?.controls).toEqual({ [domain.control]: { [domain.canDelete]: true, [domain.fieldState]: 3 } });
    });

    test('of a base type apply to the sets of its derived types', () => {
        const [domain] = DOMAINS;
        const content = service(domain)
            .replace('<Action ', '<EntityType Name="Special" BaseType="Self.RepairOrder"/><Action ')
            .replace('<EntitySet ', '<EntitySet Name="Specials" EntityType="Self.Special"/><EntitySet ');
        const controls = new Map(parseEdmx(content).entities.map((entity) => [entity.entitySetName, entity.controls]));

        expect(controls.get('Specials')).toBeDefined();
        expect(controls.get('Specials')).toEqual(controls.get(domain.set));
    });
});
