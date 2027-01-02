import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateServiceForTesting } from '../../src/index.js';
import { assessRealism, REALISM_CHECK } from '../../src/quality/realism.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import { packagedBanks } from '../../src/semantics/bank-store.js';
import type { MockDataGeneratorRuntime, SemanticClassification } from '../../src/types.js';

const UNIT = fileURLToPath(new URL('.', import.meta.url));

/**
 * Generate every entity set of an EDMX fixture and return its rows with the record-consistency findings.
 * @param file fixture path below test/unit
 * @param version OData version
 * @returns rows and failing fields
 */
async function generated(file: string, version: '2.0' | '4.0') {
    const content = readFileSync(join(UNIT, file), 'utf8');
    const graph = parseEdmx(content);
    const result = await generateServiceForTesting(
        {
            metadata: { format: 'edmx', content },
            service: { urlPath: '/fixture', odataVersion: version },
            targets: graph.entities.map(({ entitySetName }) => ({ name: entitySetName, kind: 'entity-set' as const })),
            existingData: {}
        },
        { seed: 1, rowsPerEntity: 6 }
    );
    const findings = assessRealism({
        graph,
        resources: result.resources,
        checks: new Set([REALISM_CHECK.recordConsistency])
    }).findings.map(({ entitySet, property, examples }) => `${entitySet}.${property} ${examples.join(',')}`);
    return { resources: result.resources, findings };
}

describe('record rows', () => {
    it("gives a country row's other code and name fields the key's country", async () => {
        // Given a retail service whose country value help has a key, a second code and a name
        const { resources } = await generated(join('fixtures', 'store-overview.metadata.xml'), '2.0');
        // Then the second code is the key and the name is the key country's name
        const names = new Intl.DisplayNames('en', { type: 'region' });
        for (const row of resources.VH_CountrySet) {
            expect(row.Landx).toBe(row.CountryCode);
            expect(row.CountryName).toBe(names.of(String(row.CountryCode)));
        }
    });

    it.each([
        { role: 'country', key: 'Country', second: 'CountryIso' },
        { role: 'currency', key: 'Currency', second: 'CurrencyIso' },
        { role: 'language', key: 'Language', second: 'LanguageIso' },
        { role: 'unit_of_measure', key: 'Unit', second: 'UnitCode' },
        { role: 'country', key: 'Qa', second: 'Qb' },
        { role: 'currency', key: 'Qa', second: 'Qb' },
        { role: 'language', key: 'Qa', second: 'Qb' },
        { role: 'unit_of_measure', key: 'Qa', second: 'Qb' }
    ])('gives the second code of a $role row the code of its key ($key)', async ({ role, key, second }) => {
        // Given an entity keyed by the code of a named record, with a second code of the same kind
        const property = (name: string): string =>
            `<Property Name="${name}" Type="Edm.String" MaxLength="3" Nullable="false"/>`;
        const content = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo"><EntityType Name="Record"><Key><PropertyRef Name="${key}"/></Key>${property(key)}${property(second)}</EntityType><EntityContainer Name="C"><EntitySet Name="Records" EntityType="Demo.Record"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
        const runtime: MockDataGeneratorRuntime = {
            classifier: {
                fingerprint: 'record-rows-test',
                classify: async (): Promise<SemanticClassification> => ({ role, confidence: 1, source: 'classifier' })
            }
        };
        // When its rows are generated
        const { resources } = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content },
                service: { urlPath: '/records', odataVersion: '4.0' },
                targets: [{ name: 'Records', kind: 'entity-set' }],
                existingData: {}
            },
            { seed: 1, rowsPerEntity: 6 },
            runtime
        );
        // Then each row describes one record
        expect(new Set(resources.Records.map((row) => row[key])).size).toBe(6);
        expect(resources.Records.map((row) => row[second])).toEqual(resources.Records.map((row) => row[key]));
    });

    it.each([
        ['warehouse', 'Unit', 'Dimension'],
        ['laboratory', 'MeasuredIn', 'Measures'],
        ['without meaning', 'Qa', 'Qb']
    ])('says what the unit of a row measures (%s)', async (_domain, key, field) => {
        // Given an entity keyed by a unit, with a field for its dimension
        const property = (name: string, width: number): string =>
            `<Property Name="${name}" Type="Edm.String" MaxLength="${width}" Nullable="false"/>`;
        const content = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo"><EntityType Name="Record"><Key><PropertyRef Name="${key}"/></Key>${property(key, 3)}${property(field, 6)}</EntityType><EntityContainer Name="C"><EntitySet Name="Records" EntityType="Demo.Record"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
        const runtime: MockDataGeneratorRuntime = {
            classifier: {
                fingerprint: 'record-rows-dimension',
                classify: async ({ propertyName }): Promise<SemanticClassification> => ({
                    role: propertyName === key ? 'unit_of_measure' : 'measurement_dimension',
                    confidence: 1,
                    source: 'classifier'
                })
            }
        };
        // When its rows are generated
        const { resources } = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content },
                service: { urlPath: '/records', odataVersion: '4.0' },
                targets: [{ name: 'Records', kind: 'entity-set' }],
                existingData: {}
            },
            { seed: 1, rowsPerEntity: 6 },
            runtime
        );
        // Then each row holds the dimension of its own unit
        const dimensionOf = new Map(packagedBanks().unitSamples.map(({ code, dimension }) => [code, dimension]));
        resources.Records.forEach((row) => expect(row[field]).toBe(dimensionOf.get(String(row[key]))));
    });
});
