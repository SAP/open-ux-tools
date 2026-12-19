import { jest } from '@jest/globals';
import { spawnSync } from 'node:child_process';
import * as actualFs from 'node:fs/promises';
import { hostname, tmpdir } from 'node:os';
import { join } from 'node:path';

// Competing callers interleave at every file system step; a seeded jitter on each step makes the
// interleavings vary between rounds while staying reproducible.
let jitterState = 1;
const jitter = async (): Promise<void> => {
    jitterState = (jitterState * 1_103_515_245 + 12_345) % 2_147_483_648;
    await new Promise((resolveDelay) => setTimeout(resolveDelay, (jitterState >>> 16) % 3));
};
const delayed =
    <Args extends unknown[], Result>(operation: (...args: Args) => Promise<Result>) =>
    async (...args: Args): Promise<Result> => {
        await jitter();
        return operation(...args);
    };

jest.unstable_mockModule('node:fs/promises', () => ({
    ...actualFs,
    mkdir: delayed(actualFs.mkdir),
    readFile: delayed(actualFs.readFile),
    rename: delayed(actualFs.rename),
    rm: delayed(actualFs.rm),
    stat: delayed(actualFs.stat),
    writeFile: delayed(actualFs.writeFile)
}));

const { acquireProjectLock, PROJECT_LOCK_NAME } = await import('../../src/project-lock.js');

describe('project lock under competing stale-lock takeovers', () => {
    const endedPid = spawnSync(process.execPath, ['-e', '']).pid;

    it.each(Array.from({ length: 25 }, (_round, index) => index + 1))(
        'admits one holder at a time after a crashed holder (round %i)',
        async (round) => {
            // given a lock left by a process that has ended, and several callers that all find it stale
            jitterState = round;
            const parent = await actualFs.mkdtemp(join(tmpdir(), 'mockgen-lock-contention-'));
            try {
                await actualFs.mkdir(join(parent, PROJECT_LOCK_NAME));
                await actualFs.writeFile(
                    join(parent, PROJECT_LOCK_NAME, 'owner.json'),
                    JSON.stringify({
                        pid: endedPid,
                        hostname: hostname(),
                        createdAt: new Date().toISOString(),
                        token: 'crashed'
                    })
                );
                let holders = 0;
                let mostHolders = 0;

                // when they all take the lock, hold it briefly and release it
                await Promise.all(
                    Array.from({ length: 8 }, async () => {
                        const lock = await acquireProjectLock(parent, { timeoutMs: 20_000 });
                        holders++;
                        mostHolders = Math.max(mostHolders, holders);
                        await jitter();
                        holders--;
                        await lock.release();
                    })
                );

                // then no two of them ever held it together, and nothing is left behind
                expect(mostHolders).toBe(1);
                expect(await actualFs.readdir(parent)).toEqual([]);
            } finally {
                await actualFs.rm(parent, { recursive: true, force: true });
            }
        },
        30_000
    );
});
