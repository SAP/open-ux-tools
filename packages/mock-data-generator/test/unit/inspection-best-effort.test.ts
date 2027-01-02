import { generateServiceForTesting } from '../../src/index.js';
import { buildServiceInspection } from '../../src/inspection.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { MockDataServiceRequest, SemanticClassification } from '../../src/types.js';

const metadata = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="Carrier"><Key><PropertyRef Name="CarrierID"/></Key><Property Name="CarrierID" Type="Edm.String" Nullable="false" MaxLength="3"/><Property Name="CarrierName" Type="Edm.String" MaxLength="40"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="Carriers" EntityType="Demo.Carrier"/></EntityContainer>
</Schema></edmx:DataServices></edmx:Edmx>`;
const request: MockDataServiceRequest = {
    metadata: { format: 'edmx', content: metadata },
    service: { urlPath: '/carriers', odataVersion: '4.0' },
    targets: [{ name: 'Carriers', kind: 'entity-set' }],
    existingData: {}
};
const top = [
    { role: 'org_name', confidence: 0.9 },
    { role: 'unknown', confidence: 0.05 }
];
/** What arbitration decided before planning: the classifier was not certain. */
const detected: SemanticClassification = {
    role: 'unknown',
    confidence: 0.9,
    source: 'unknown',
    routeThreshold: 0.95,
    top,
    abstentionReason: 'below-threshold'
};
/** What the plan adopted as a best effort. */
const bestEffort: SemanticClassification = {
    role: 'org_name',
    confidence: 0.9,
    source: 'classifier',
    routeThreshold: 0.95,
    top,
    bestEffort: true
};

describe('inspection of best-effort roles', () => {
    it('counts a best-effort role as abstained, as standalone coverage and routing do', async () => {
        // given a field whose role the plan adopted only as a best effort
        const result = await generateServiceForTesting(request, { mode: 'deterministic', rowsPerEntity: 2 });
        const key = 'Carriers.CarrierName';
        // when the inspection is built
        const report = buildServiceInspection(
            request,
            {
                syntheticInputs: { dataset: { id: 'test-dataset', version: '1', sha256: '0'.repeat(64) } },
                result,
                graph: parseEdmx(metadata),
                rawClassifications: new Map([[key, { ...detected, source: 'classifier' as const }]]),
                detectedClassifications: new Map([[key, detected]]),
                classifications: new Map([[key, bestEffort]]),
                pipeline: 'semantic-v2',
                timingsMs: {},
                rssBytes: { before: 0, after: 0 }
            },
            {}
        );
        // then the field is not routed, abstains for the classifier's reason, and keeps the guess as evidence
        const field = report.fieldDecisions.find(({ property }) => property === 'CarrierName');
        expect(field?.acceptedRole).toBeUndefined();
        expect(field?.abstentionReason).toBe('below-threshold');
        expect(field?.evidence.finalCandidate).toMatchObject({ role: 'org_name', bestEffort: true });
        expect(report.coverage.routedFields).toBe(0);
    });
});
