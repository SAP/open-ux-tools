import { generateServiceForTesting, inspectService, validateGeneratedResult } from '../../src/index.js';

const metadata = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Test">
<EntityType Name="Transaction"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/><Property Name="RequestedOn" Type="Edm.Date"/><Property Name="ExecutedOn" Type="Edm.Date"/></EntityType>
<EntityContainer Name="Service"><EntitySet Name="Transactions" EntityType="Test.Transaction"/></EntityContainer>
</Schema></edmx:DataServices></edmx:Edmx>`;
const request = {
    metadata: { format: 'edmx', content: metadata },
    service: { urlPath: '/transactions', odataVersion: '4.0' },
    targets: [{ name: 'Transactions', kind: 'entity-set' }],
    existingData: {}
} as const;
const options = {
    seed: 42,
    rowsPerEntity: 3,
    syntheticScenario: {
        id: 'test-lifecycle',
        version: '1',
        domains: {},
        temporalConstraints: [{ resource: 'Transactions', before: 'RequestedOn', after: 'ExecutedOn' }]
    }
} as const;

describe('public temporal plan validation', () => {
    it('lets explicit scenario ordering override inferred name-based ordering', async () => {
        const overriddenRequest = {
            ...request,
            metadata: {
                ...request.metadata,
                content: metadata.replaceAll('RequestedOn', 'EndDate').replaceAll('ExecutedOn', 'StartDate')
            }
        };
        const report = await inspectService(
            overriddenRequest,
            {
                ...options,
                syntheticScenario: {
                    ...options.syntheticScenario,
                    temporalConstraints: [{ resource: 'Transactions', before: 'EndDate', after: 'StartDate' }]
                }
            },
            {},
            { includeGeneratedValues: true }
        );
        expect(report.generatedValues?.Transactions.every((row) => String(row.EndDate) <= String(row.StartDate))).toBe(
            true
        );
    });
    it('executes explicit lifecycle constraints through generation and inspection', async () => {
        const report = await inspectService(request, options, {}, { includeGeneratedValues: true });
        for (const row of report.generatedValues?.Transactions ?? []) {
            expect(String(row.RequestedOn) <= String(row.ExecutedOn)).toBe(true);
        }
        expect(report.invariants.find(({ name }) => name === 'temporal-ordering')).toMatchObject({ passed: true });
    });

    it('rejects a cached result with a newly reversed lifecycle', async () => {
        const result = await generateServiceForTesting(request, options);
        const invalid = {
            ...result,
            resources: {
                Transactions: result.resources.Transactions.map((row) => ({
                    ...row,
                    RequestedOn: '2025-01-02',
                    ExecutedOn: '2025-01-01'
                }))
            }
        };
        expect(() => validateGeneratedResult(request, invalid, options)).toThrow(/temporal/i);
    });

    it('reports protected conflicting domains without overwriting their assignments', async () => {
        const report = await inspectService(
            request,
            {
                ...options,
                syntheticScenario: {
                    ...options.syntheticScenario,
                    domains: {
                        'Transactions.RequestedOn': ['2025-01-02'],
                        'Transactions.ExecutedOn': ['2025-01-01']
                    }
                }
            },
            {},
            { includeGeneratedValues: true }
        );
        expect(report.generatedValues?.Transactions[0]).toMatchObject({
            RequestedOn: '2025-01-02',
            ExecutedOn: '2025-01-01'
        });
        expect(report.invariants.find(({ name }) => name === 'temporal-ordering')).toMatchObject({
            passed: false,
            status: 'failed'
        });
    });
});

describe('OData V2 time values in temporal validation', () => {
    const v2Metadata = `<edmx:Edmx Version="1.0" xmlns:edmx="http://schemas.microsoft.com/ado/2007/06/edmx" xmlns:m="http://schemas.microsoft.com/ado/2007/08/dataservices/metadata"><edmx:DataServices m:DataServiceVersion="2.0">
<Schema Namespace="Z" xmlns="http://schemas.microsoft.com/ado/2008/09/edm">
<EntityType Name="Slot"><Key><PropertyRef Name="Id"/></Key><Property Name="Id" Type="Edm.String" Nullable="false" MaxLength="10"/><Property Name="Ta" Type="Edm.Time" Precision="0"/><Property Name="Tb" Type="Edm.Time" Precision="0"/></EntityType>
<EntityContainer Name="C" m:IsDefaultEntityContainer="true"><EntitySet Name="Slots" EntityType="Z.Slot"/></EntityContainer>
</Schema></edmx:DataServices></edmx:Edmx>`;
    const generateWithSuppliedTimes = (earlier: string, later: string) =>
        generateServiceForTesting(
            {
                metadata: { format: 'edmx', content: v2Metadata },
                service: { urlPath: '/slots', odataVersion: '2.0' },
                targets: [{ name: 'Slots', kind: 'entity-set' }],
                existingData: {
                    Slots: {
                        contributor: { present: false },
                        initialRows: { source: 'json', present: true, rows: [{ Id: 'S1', Ta: earlier, Tb: later }] }
                    }
                }
            },
            {
                mode: 'deterministic',
                rowsPerEntity: 3,
                syntheticScenario: {
                    id: 'v2-times',
                    version: '1',
                    domains: {},
                    temporalConstraints: [{ resource: 'Slots', before: 'Ta', after: 'Tb' }]
                }
            }
        );
    const temporalViolations = (diagnostics: ReadonlyArray<{ code: string }>) =>
        diagnostics.filter(({ code }) => code === 'TEMPORAL_CONSTRAINT_VIOLATION');

    it.each([
        ['ISO 8601 duration', 'PT08H00M00S', 'PT17H30M00S'],
        ['time of day', '08:00:00', '17:30:00']
    ])('accepts correctly ordered supplied %s values', async (_format, earlier, later) => {
        // given supplied rows whose times are in order, when generating, then no ordering violation is reported
        const result = await generateWithSuppliedTimes(earlier, later);
        expect(temporalViolations(result.diagnostics)).toEqual([]);
    });

    it.each([
        ['ISO 8601 duration', 'PT17H30M00S', 'PT08H00M00S'],
        ['time of day', '17:30:00', '08:00:00']
    ])('reports reversed supplied %s values without overwriting them', async (_format, earlier, later) => {
        const result = await generateWithSuppliedTimes(earlier, later);
        expect(temporalViolations(result.diagnostics)).toHaveLength(1);
        expect(result.resources.Slots[0]).toMatchObject({ Id: 'S1', Ta: earlier, Tb: later });
    });
});
