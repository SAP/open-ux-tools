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
        ]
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
