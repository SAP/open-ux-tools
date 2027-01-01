import { readFile } from 'node:fs/promises';
import type { MockDataServiceRequest } from '../../src/types.js';
import { mockStandaloneModelResources } from './synthetic-standalone-models.js';

const modelResources = await mockStandaloneModelResources();
const { createMockDataGenerator } = await import('../../src/public.js');
afterAll(modelResources.dispose);

/**
 * Keep the standalone coverage figures consistent with routing statistics before callers write data.
 */
const ambiguous = `<?xml version="1.0"?>
<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
  <edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Mix">
    <EntityType Name="Case"><Key><PropertyRef Name="CaseUUID"/></Key>
      <Property Name="CaseUUID" Type="Edm.Guid" Nullable="false"/>
      <Property Name="LifecycleStatus" Type="Edm.String" MaxLength="2"/>
      <Property Name="ContactEmail" Type="Edm.String" MaxLength="241"/>
      <Property Name="CountryCode" Type="Edm.String" MaxLength="3"/>
      <Property Name="Amount" Type="Edm.Decimal" Precision="15" Scale="2"/>
      <Property Name="Currency" Type="Edm.String" MaxLength="5"/>
      <Property Name="Remark" Type="Edm.String" MaxLength="200"/>
      <Property Name="OpenedOn" Type="Edm.Date"/>
      <Property Name="ClosedOn" Type="Edm.Date"/>
      <Property Name="Priority" Type="Edm.Byte"/>
      <Property Name="Name" Type="Edm.String" MaxLength="40"/>
    </EntityType>
    <EntityContainer Name="C"><EntitySet Name="Cases" EntityType="Mix.Case"/></EntityContainer>
  </Schema></edmx:DataServices>
</edmx:Edmx>`;

/**
 * EDMX document around the content of one schema.
 *
 * @param namespace the schema namespace
 * @param schema the schema content
 * @returns the document
 */
function edmx(namespace: string, schema: string): string {
    return `<?xml version="1.0"?>
<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
  <edmx:Reference Uri="parent"><edmx:Include Namespace="srv.main" Alias="Parent"/></edmx:Reference>
  <edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="${namespace}">${schema}</Schema></edmx:DataServices>
</edmx:Edmx>`;
}

/** A service with a text whose own name says nothing, linked by a value list to a text that holds person names. */
const linkedText = edmx(
    'Mix',
    `<EntityType Name="Case"><Key><PropertyRef Name="CaseID"/></Key>
       <Property Name="CaseID" Type="Edm.String" Nullable="false" MaxLength="10"/>
       <Property Name="Bx" Type="Edm.String" MaxLength="10"/>
       <Property Name="Cy" Type="Edm.String" MaxLength="80"/>
     </EntityType>
     <EntityType Name="Clerk"><Key><PropertyRef Name="ClerkID"/></Key>
       <Property Name="ClerkID" Type="Edm.String" Nullable="false" MaxLength="10"/>
       <Property Name="FullName" Type="Edm.String" MaxLength="80"/>
     </EntityType>
     <EntityContainer Name="C">
       <EntitySet Name="Cases" EntityType="Mix.Case"/><EntitySet Name="Clerks" EntityType="Mix.Clerk"/>
     </EntityContainer>
     <Annotations Target="Mix.Clerk/ClerkID">
       <Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="FullName"/>
     </Annotations>
     <Annotations Target="Mix.Case/Bx">
       <Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="Cy"/>
       <Annotation Term="com.sap.vocabularies.Common.v1.ValueList"><Record>
         <PropertyValue Property="CollectionPath" String="Clerks"/>
         <PropertyValue Property="Parameters"><Collection>
           <Record Type="com.sap.vocabularies.Common.v1.ValueListParameterInOut">
             <PropertyValue Property="LocalDataProperty" PropertyPath="Bx"/>
             <PropertyValue Property="ValueListProperty" String="ClerkID"/>
           </Record>
           <Record Type="com.sap.vocabularies.Common.v1.ValueListParameterDisplayOnly">
             <PropertyValue Property="ValueListProperty" String="FullName"/>
           </Record>
         </Collection></PropertyValue>
       </Record></Annotation>
     </Annotations>`
);

/**
 * A service whose field takes its codes from an entity set of another service, which the host passes along.
 *
 * @returns the request
 */
async function requestWithValueHelpOfAnotherService(): Promise<MockDataServiceRequest> {
    const common = 'com.sap.vocabularies.Common.v1';
    const main = edmx(
        'srv.main',
        `<EntityType Name="Repair"><Key><PropertyRef Name="RepairID"/></Key>
           <Property Name="RepairID" Type="Edm.String" Nullable="false" MaxLength="10"/>
           <Property Name="Workshop" Type="Edm.String" MaxLength="10"/>
           <Property Name="ContactEmail" Type="Edm.String" MaxLength="241"/>
         </EntityType>
         <EntityContainer Name="C"><EntitySet Name="Repairs" EntityType="srv.main.Repair"/></EntityContainer>
         <Annotations Target="srv.main.Repair/Workshop"><Annotation Term="${common}.ValueListReferences"><Collection>
           <String>../../../../lists/field/0001;ps='srv-main';va='srv.main.field'/$metadata</String>
         </Collection></Annotation></Annotations>`
    );
    const list = edmx(
        'srv.list',
        `<EntityType Name="WorkshopType"><Key><PropertyRef Name="Workshop"/></Key>
           <Property Name="Workshop" Type="Edm.String" Nullable="false" MaxLength="10"/>
           <Property Name="CityName" Type="Edm.String" MaxLength="40"/>
           <Property Name="CountryCode" Type="Edm.String" MaxLength="3"/>
         </EntityType>
         <EntityContainer Name="C"><EntitySet Name="Workshops" EntityType="srv.list.WorkshopType"/></EntityContainer>
         <Annotations Target="Parent.Repair/Workshop"><Annotation Term="${common}.ValueListMapping"><Record>
           <PropertyValue Property="CollectionPath" String="Workshops"/>
           <PropertyValue Property="Parameters"><Collection><Record Type="${common}.ValueListParameterInOut">
             <PropertyValue Property="LocalDataProperty" PropertyPath="Workshop"/>
             <PropertyValue Property="ValueListProperty" String="Workshop"/>
           </Record></Collection></PropertyValue>
         </Record></Annotation></Annotations>`
    );
    return {
        ...(await request(main, '4.0')),
        service: { urlPath: '/srv/root/a/b/c/0001/', odataVersion: '4.0' },
        referencedServices: [
            {
                folder: 'lists/field/0001',
                metadataFiles: { 'Repair/Workshop/metadata.xml': { format: 'edmx', content: list } },
                existingRows: { Workshops: [] }
            }
        ]
    };
}

async function request(content: string, odataVersion: '2.0' | '4.0'): Promise<MockDataServiceRequest> {
    return {
        metadata: { format: 'edmx', content },
        service: { urlPath: '/invariant', odataVersion },
        targets: [...content.matchAll(/<EntitySet\s+Name="([^"]+)"/gu)].map((match) => ({
            name: match[1],
            kind: 'entity-set' as const
        })),
        existingData: {}
    };
}

describe('routing and semantic coverage invariants', () => {
    test.each([
        ['ambiguous names', async () => request(ambiguous, '4.0')],
        [
            'synthetic finance metadata',
            async () =>
                request(await readFile(new URL('./synthetic-finance.metadata.xml', import.meta.url), 'utf8'), '4.0')
        ],
        [
            'contained entities',
            async () =>
                request(
                    await readFile(new URL('./fixtures/contained-children.metadata.xml', import.meta.url), 'utf8'),
                    '4.0'
                )
        ],
        ['a text that takes its role from a linked field', async () => request(linkedText, '4.0')],
        ['a value help of another service', requestWithValueHelpOfAnotherService]
    ])('keeps unsupported coverage equal to unbound routing for %s', async (_name, build) => {
        const generator = await createMockDataGenerator({ executionMode: 'api' });
        try {
            const result = await generator.generateService(await build(), {
                mode: 'deterministic',
                seed: 11,
                rowsPerEntity: 2
            });
            const routing = result.routing;
            if (!routing) {
                throw new Error('routing statistics are required');
            }
            expect(result.semanticCoverage.eligibleFields).toBe(routing.totalFields);
            expect(result.semanticCoverage.unsupportedFields).toBe(routing.totalFields - routing.providerBound);
            expect(result.semanticCoverage.formatValidatedFields).toBeLessThanOrEqual(routing.providerBound);
            expect(
                routing.metadataAccepted +
                    routing.classifierAccepted +
                    routing.lexicalAccepted +
                    routing.conceptAccepted +
                    routing.abstained
            ).toBe(routing.totalFields);
        } finally {
            await generator.dispose();
        }
    });

    it('counts the format-checked fields of contained entities', async () => {
        // Given a service whose only checkable field belongs to an entity contained in another
        const contained = `<?xml version="1.0"?>
<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
  <edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Mix">
    <EntityType Name="Case"><Key><PropertyRef Name="CaseUUID"/></Key>
      <Property Name="CaseUUID" Type="Edm.Guid" Nullable="false"/>
      <NavigationProperty Name="Contacts" Type="Collection(Mix.Contact)" ContainsTarget="true"/>
    </EntityType>
    <EntityType Name="Contact"><Key><PropertyRef Name="ContactID"/></Key>
      <Property Name="ContactID" Type="Edm.Int32" Nullable="false"/>
      <Property Name="ContactEmail" Type="Edm.String" MaxLength="241"/>
    </EntityType>
    <EntityContainer Name="C"><EntitySet Name="Cases" EntityType="Mix.Case"/></EntityContainer>
  </Schema></edmx:DataServices>
</edmx:Edmx>`;
        const generator = await createMockDataGenerator({ executionMode: 'api' });
        try {
            // When it is generated
            const result = await generator.generateService(await request(contained, '4.0'), {
                mode: 'deterministic',
                seed: 11,
                rowsPerEntity: 2
            });

            // Then the e-mail field of the contained rows counts as format-checked, in the result and the inspection
            expect(result.semanticRoles?.['Cases/Contacts.ContactEmail']).toBe('email');
            expect(result.semanticCoverage.formatValidatedFields).toBeGreaterThan(0);
            const inspection = await generator.inspectService(await request(contained, '4.0'), {
                mode: 'deterministic',
                seed: 11,
                rowsPerEntity: 2
            });
            expect(inspection.coverage.routedFields).toBe(result.semanticCoverage.routedFields);
            expect(inspection.coverage.formatValidatedFields).toBe(result.semanticCoverage.formatValidatedFields);
        } finally {
            await generator.dispose();
        }
    });

    it('fingerprints the deadline the caller asked for, not what remained after the models loaded', async () => {
        // Given a data editor generator whose first request waits for its models to load
        const generator = await createMockDataGenerator({ executionMode: 'data-editor' });
        try {
            const service = await request(ambiguous, '4.0');
            // When the same request is generated before and after the models are loaded
            const first = await generator.generateService(service, { seed: 11, rowsPerEntity: 1 });
            const second = await generator.generateService(service, { seed: 11, rowsPerEntity: 1 });

            // Then both carry the same request fingerprint
            expect(second.fingerprints.request).toBe(first.fingerprints.request);
        } finally {
            await generator.dispose();
        }
    });
});
