import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMockDataGenerator } from '../../src/standalone.js';

// This file runs in its own module registry, so its first session is the first of the process.

const PACKAGE_RESOURCES = fileURLToPath(new URL('../../resources', import.meta.url));

const METADATA = `<?xml version="1.0" encoding="utf-8"?><edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx"><edmx:DataServices><Schema Namespace="Demo" xmlns="http://docs.oasis-open.org/odata/ns/edm">
<EntityType Name="Order"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/></EntityType>
<EntityContainer Name="Container"><EntitySet Name="Orders" EntityType="Demo.Order"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;

describe('a first session on a resource root whose manifest leaves a domain resource undeclared', () => {
    let undeclared: string;

    beforeAll(async () => {
        // A copy whose value banks differ by one byte, declared with their digest, and whose manifest does not
        // declare the role registry
        undeclared = await mkdtemp(join(tmpdir(), 'mockgen-undeclared-root-'));
        await mkdir(join(undeclared, 'models'));
        await cp(join(PACKAGE_RESOURCES, 'rules'), join(undeclared, 'rules'), { recursive: true });
        await cp(join(PACKAGE_RESOURCES, 'banks'), join(undeclared, 'banks'), { recursive: true });
        const banksFile = join(undeclared, 'banks/value-banks.v2.json');
        const banks = `${await readFile(banksFile, 'utf8')}\n`;
        await writeFile(banksFile, banks);
        const manifest = JSON.parse(await readFile(join(PACKAGE_RESOURCES, 'models/manifest.json'), 'utf8'));
        manifest.datasets = manifest.datasets
            .filter(({ id }: { id: string }) => id !== 'mockgen-role-registry')
            .map((dataset: { id: string; sha256: string; bytes: number }) =>
                dataset.id === 'mockgen-value-banks'
                    ? {
                          ...dataset,
                          bytes: Buffer.byteLength(banks),
                          sha256: createHash('sha256').update(banks).digest('hex')
                      }
                    : dataset
            );
        await writeFile(join(undeclared, 'models/manifest.json'), JSON.stringify(manifest, null, 4));
    });

    afterAll(async () => {
        await rm(undeclared, { recursive: true, force: true });
    });

    it('is rejected without keeping later sessions on the package resources from generating', async () => {
        // Given a rejected first session on the copy
        await expect(createMockDataGenerator({ resourceRoot: undeclared })).rejects.toMatchObject({
            code: 'RESOURCE_INTEGRITY'
        });

        // When a later session uses the package's own resources
        const generator = await createMockDataGenerator();
        const result = await generator.generateService(
            {
                metadata: { format: 'edmx', content: METADATA },
                service: { urlPath: '/demo', odataVersion: '4.0' },
                targets: [{ name: 'Orders', kind: 'entity-set' }],
                existingData: {}
            },
            { mode: 'deterministic', seed: 1, rowsPerEntity: 2 }
        );
        await generator.dispose();

        // Then it generates
        expect(result.resources.Orders).toHaveLength(2);
    });
});
