import { jest } from '@jest/globals';
import { spawnSync } from 'node:child_process';
import * as actualFs from 'node:fs/promises';
import { hostname, tmpdir } from 'node:os';
import { join } from 'node:path';

// Runs when the lock's owner record is read; it returns true once it has done its part.
let onLockOwnerRead: (() => Promise<boolean>) | undefined;

jest.unstable_mockModule('node:fs/promises', () => ({
    ...actualFs,
    readFile: async (...args: Parameters<typeof actualFs.readFile>) => {
        const step = onLockOwnerRead;
        if (step && String(args[0]).endsWith(join('.mockgen-project.lock', 'owner.json')) && (await step())) {
            onLockOwnerRead = undefined;
        }
        return actualFs.readFile(...args);
    }
}));

const { acquireProjectLock, PROJECT_LOCK_NAME } = await import('../../src/project-lock.js');

describe('breaking a stale project lock', () => {
    it('leaves a reclaim directory another caller holds by the time this one is done', async () => {
        // Given a lock left by a process that has ended
        const parent = await actualFs.mkdtemp(join(tmpdir(), 'mockgen-lock-reclaim-'));
        const lockPath = join(parent, PROJECT_LOCK_NAME);
        const reclaimOwner = join(`${lockPath}.reclaim`, 'owner.json');
        const other = { pid: process.pid, hostname: hostname(), createdAt: new Date().toISOString(), token: 'other' };
        try {
            await actualFs.mkdir(lockPath);
            await actualFs.writeFile(
                join(lockPath, 'owner.json'),
                JSON.stringify({
                    pid: spawnSync(process.execPath, ['-e', '']).pid,
                    hostname: hostname(),
                    createdAt: new Date().toISOString(),
                    token: 'crashed'
                })
            );
            // and another caller that takes the reclaim directory over while this one breaks the lock
            onLockOwnerRead = async () => {
                const reclaiming = await actualFs.stat(reclaimOwner).then(
                    () => true,
                    () => false
                );
                if (reclaiming) {
                    await actualFs.writeFile(reclaimOwner, JSON.stringify(other));
                }
                return reclaiming;
            };

            // When this caller takes the lock
            const lock = await acquireProjectLock(parent, { timeoutMs: 2_000 });

            // Then the other caller's reclaim directory is still there
            expect(JSON.parse(await actualFs.readFile(reclaimOwner, 'utf8'))).toEqual(other);
            await lock.release();
        } finally {
            await actualFs.rm(parent, { recursive: true, force: true });
        }
    });
});
