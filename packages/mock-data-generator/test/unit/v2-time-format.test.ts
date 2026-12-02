import { generateServiceForTesting, validateGeneratedResult } from '../../src/index.js';
import { propertyValueIsValid } from '../../src/generation/constraints.js';
import type { SchemaProperty } from '../../src/schema/graph.js';

// The UI5 OData V2 model reads Edm.Time only as an ISO 8601 duration; any other form fails the whole read with
// "Invalid duration value.", so a V2 entity set with a generated time would show no rows at all.
const V2_DURATION = /^PT\d{2}H\d{2}M\d{2}S$/u;

const v2Metadata = `<edmx:Edmx Version="1.0" xmlns:edmx="http://schemas.microsoft.com/ado/2007/06/edmx" xmlns:m="http://schemas.microsoft.com/ado/2007/08/dataservices/metadata"><edmx:DataServices m:DataServiceVersion="2.0">
<Schema Namespace="Z" xmlns="http://schemas.microsoft.com/ado/2008/09/edm">
<EntityType Name="Slot"><Key><PropertyRef Name="Kt"/></Key><Property Name="Kt" Type="Edm.Time" Nullable="false" Precision="0"/><Property Name="Zq" Type="Edm.Time" Nullable="false" Precision="0"/><Property Name="StartTime" Type="Edm.Time" Precision="0"/><Property Name="Ta" Type="Edm.Time" Nullable="false" Precision="0"/><Property Name="Tb" Type="Edm.Time" Nullable="false" Precision="0"/></EntityType>
<EntityContainer Name="C" m:IsDefaultEntityContainer="true"><EntitySet Name="Slots" EntityType="Z.Slot"/></EntityContainer>
</Schema></edmx:DataServices></edmx:Edmx>`;

const request = {
    metadata: { format: 'edmx', content: v2Metadata },
    service: { urlPath: '/slots', odataVersion: '2.0' },
    targets: [{ name: 'Slots', kind: 'entity-set' }],
    existingData: {}
} as const;

const options = {
    mode: 'deterministic',
    seed: 7,
    rowsPerEntity: 10,
    syntheticScenario: {
        id: 'v2-time-format',
        version: '1',
        domains: {},
        temporalConstraints: [{ resource: 'Slots', before: 'Ta', after: 'Tb' }]
    }
} as const;

describe('OData V2 Edm.Time values', () => {
    it('are written as ISO 8601 durations in keys, typed values, role values and ordered pairs', async () => {
        // given a V2 entity set whose key, plain fields, a time-named field and an ordered pair are Edm.Time

        // when rows are generated
        const result = await generateServiceForTesting(request, options);

        // then every time is a duration the V2 model reads, keys stay unique and the pair stays ordered
        const rows = result.resources.Slots;
        expect(rows).toHaveLength(10);
        for (const name of ['Kt', 'Zq', 'StartTime', 'Ta', 'Tb']) {
            const values = rows.map((row) => row[name]).filter((value) => value !== null);
            expect(values.length).toBeGreaterThan(0);
            expect(values.every((value) => typeof value === 'string' && V2_DURATION.test(value))).toBe(true);
        }
        expect(new Set(rows.map(({ Kt }) => Kt)).size).toBe(rows.length);
        expect(result.diagnostics.map(({ code }) => code)).not.toContain('TEMPORAL_CONSTRAINT_VIOLATION');
        expect(() => validateGeneratedResult(request, result, options)).not.toThrow();
    });
});

describe('time value validation', () => {
    const time = (declaredType: string): SchemaProperty => ({
        name: 'T',
        declaredType,
        primitiveType: 'time',
        nullable: false,
        isKey: false,
        annotations: []
    });

    it.each(['PT08H15M30S', 'PT8H5M0S', 'PT23H59M59.5S'])('accepts the OData V2 Edm.Time value %s', (value) => {
        expect(propertyValueIsValid(time('Edm.Time'), value)).toBe(true);
    });

    it.each(['08:15:30', 'PT', 'PT24H00M00S', 'P1DT08H00M00S'])('rejects the OData V2 Edm.Time value %s', (value) => {
        expect(propertyValueIsValid(time('Edm.Time'), value)).toBe(false);
    });

    it('keeps time of day for OData V4 and CAP times', () => {
        expect(propertyValueIsValid(time('Edm.TimeOfDay'), '08:15:30')).toBe(true);
        expect(propertyValueIsValid(time('Edm.TimeOfDay'), 'PT08H15M30S')).toBe(false);
        expect(propertyValueIsValid(time('cds.Time'), '08:15:30')).toBe(true);
    });
});
