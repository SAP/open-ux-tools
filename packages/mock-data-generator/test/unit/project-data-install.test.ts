import { jest } from '@jest/globals';
import { mkdtemp, mkdir, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import * as actualFs from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// What happens when the staged data is moved into the data directory: the test sets it per case.
let dataDirectory = '';
let onInstall: () => void = () => undefined;

jest.unstable_mockModule('node:fs/promises', () => ({
    ...actualFs,
    rename: async (from: string, to: string): Promise<void> => {
        if (to === dataDirectory && from.endsWith('staged')) {
            onInstall();
        }
        return actualFs.rename(from, to);
    }
}));
jest.unstable_mockModule(new URL('../../src/standalone.ts', import.meta.url).pathname, () => ({
    createMockDataGenerator: async () => ({
        generateService: async () => ({
            validation: { passed: true, semantic: true, relationships: true },
            resources: { Records: [{ ID: 3 }] }
        }),
        dispose: async () => undefined
    })
}));

const { generateProjectData } = await import('../../src/project-data.js');

/**
 * Generate into a fresh project that already holds one record, and return the records written.
 *
 * @param signal the abort signal of the request
 * @returns the records in the data directory afterwards
 */
async function generate(signal?: AbortSignal): Promise<unknown> {
    // The real path, because the project root is resolved before any file is moved (macOS links /var).
    const root = await realpath(await mkdtemp(join(tmpdir(), 'mockgen-project-install-')));
    dataDirectory = join(root, 'webapp', 'localService', 'mockdata');
    try {
        await mkdir(dataDirectory, { recursive: true });
        await writeFile(join(dataDirectory, 'Records.json'), '[{"ID":1}]');
        await generateProjectData({
            projectRoot: root,
            dataDirectory: 'webapp/localService/mockdata',
            request: {
                metadata: { format: 'edmx', content: '<edmx/>' },
                service: { urlPath: '/records', odataVersion: '4.0' },
                targets: [{ name: 'Records', kind: 'entity-set' }],
                existingData: {},
                signal
            }
        });
        return JSON.parse(await readFile(join(dataDirectory, 'Records.json'), 'utf8'));
    } finally {
        await rm(root, { recursive: true, force: true });
    }
}

describe('installing project data', () => {
    afterEach(() => {
        onInstall = () => undefined;
    });

    it('keeps the installed data when the request is aborted once it is installed', async () => {
        // Given a request that is aborted while its data is moved into place
        const controller = new AbortController();
        onInstall = () => controller.abort();

        // When the data is generated, then the run completes and the new data stays installed
        await expect(generate(controller.signal)).resolves.toEqual([{ ID: 3 }]);
    });

    it('retries an install the file system refuses for a moment', async () => {
        // Given a file system that refuses the first move into the data directory, as a virus scanner does on Windows
        let refusals = 1;
        onInstall = () => {
            if (refusals > 0) {
                refusals -= 1;
                throw Object.assign(new Error('resource busy'), { code: 'EBUSY' });
            }
        };

        // When the data is generated, then the move is retried and the new data is installed
        await expect(generate()).resolves.toEqual([{ ID: 3 }]);
    });
});
