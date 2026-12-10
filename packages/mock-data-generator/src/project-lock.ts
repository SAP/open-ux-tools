import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { hostname } from 'node:os';
import { join } from 'node:path';
import { errnoCode, errorMessage, isRecord } from './guards.js';
import { MOCKGEN_ERROR_CODE, MockGenError } from './errors.js';
import { t } from './i18n.js';

/** Name of the lock directory created in the parent of a project data directory. */
export const PROJECT_LOCK_NAME = '.mockgen-project.lock';

const OWNER_FILE = 'owner.json';
const FIRST_RETRY_MS = 50;
const LONGEST_RETRY_MS = 1_000;
const DEFAULT_TIMEOUT_MS = 30_000;
// A lock directory is renamed into place with its owner record, so it never lacks one; a lock directory
// without one (left by an earlier version between creating the directory and writing the record) is broken
// once it is this old.
const ORPHANED_LOCK_AGE_MS = 10_000;
// Breaking a stale lock is serialized by this sibling directory, so that a lock is only ever broken by a
// caller that has checked, while no other caller could break it, that it is still the stale one.
const RECLAIM_SUFFIX = '.reclaim';
// A directory that cannot be renamed onto the lock directory because that one exists.
const LOCK_EXISTS_CODES: ReadonlySet<string> = new Set(['EEXIST', 'ENOTEMPTY']);
// Windows refuses to rename a directory while another process has it or a file in it open, as a caller
// waiting for the lock briefly does when it reads the owner record.
export const RENAME_REFUSED_CODES: ReadonlySet<string> = new Set(['EPERM', 'EACCES', 'EBUSY']);
const FIRST_RENAME_RETRY_MS = 10;
const LONGEST_RENAME_RETRY_MS = 320;

interface ProjectLockOptions {
    /** How long to wait for a lock held by a live process before giving up; 30 seconds by default. */
    timeoutMs?: number;
}

/** A held project lock. */
interface ProjectLock {
    /** Release the lock; releasing twice is harmless. */
    release(): Promise<void>;
}

interface LockOwner {
    pid: number;
    hostname: string;
    createdAt: string;
    token: string;
}

/**
 * Whether a parsed owner record has the expected shape.
 *
 * @param value parsed owner record
 * @returns whether it is a lock owner
 */
function isLockOwner(value: unknown): value is LockOwner {
    if (!isRecord(value)) {
        return false;
    }
    const owner = value;
    return (
        typeof owner.pid === 'number' &&
        Number.isSafeInteger(owner.pid) &&
        // 0 and negative ids signal process groups, which would make the lock look held forever.
        owner.pid > 0 &&
        typeof owner.hostname === 'string' &&
        typeof owner.createdAt === 'string' &&
        typeof owner.token === 'string'
    );
}

/**
 * Read the owner record of a lock, or undefined when it is missing or unreadable.
 *
 * @param lockPath lock directory
 * @returns the owner
 */
async function readOwner(lockPath: string): Promise<LockOwner | undefined> {
    try {
        const value: unknown = JSON.parse(await readFile(join(lockPath, OWNER_FILE), 'utf8'));
        return isLockOwner(value) ? value : undefined;
    } catch (error) {
        // Written after the lock directory and removed by a concurrent release: missing or half-written
        // means "no known owner".
        if (errnoCode(error) === 'ENOENT' || error instanceof SyntaxError) {
            return undefined;
        }
        throw error;
    }
}

/**
 * Whether a process on this host has ended.
 *
 * @param pid process id
 * @returns whether no such process exists
 */
function processEnded(pid: number): boolean {
    try {
        process.kill(pid, 0);
        return false;
    } catch (error) {
        // EPERM: the process exists but belongs to another user.
        return errnoCode(error) === 'ESRCH';
    }
}

/**
 * Whether the lock is stale: its owner process on this host has ended, or it has no owner record and is old.
 *
 * @param lockPath lock directory
 * @param owner the owner record, when readable
 * @returns whether the lock is stale
 */
async function isStale(lockPath: string, owner: LockOwner | undefined): Promise<boolean> {
    if (owner) {
        return owner.hostname === hostname() && processEnded(owner.pid);
    }
    try {
        return Date.now() - (await stat(lockPath)).mtimeMs > ORPHANED_LOCK_AGE_MS;
    } catch (error) {
        // A lock released meanwhile is not stale; the caller retries acquiring it.
        if (errnoCode(error) === 'ENOENT') {
            return false;
        }
        throw error;
    }
}

/**
 * Rename a file or directory, retrying with exponential backoff while the file system refuses for a reason
 * that passes, such as a virus scanner or indexer holding it on Windows.
 *
 * @param from current path
 * @param to new path
 */
export async function renameWithRetry(from: string, to: string): Promise<void> {
    for (let delay = FIRST_RENAME_RETRY_MS; ; delay *= 2) {
        try {
            await rename(from, to); // NOSONAR: sequential, retry with backoff
            return;
        } catch (error) {
            if (delay > LONGEST_RENAME_RETRY_MS || !RENAME_REFUSED_CODES.has(errnoCode(error) ?? '')) {
                throw error;
            }
        }
        await sleep(delay); // NOSONAR: sequential, retry with backoff
    }
}

/**
 * Move a directory aside and delete it, so that a removal that stops half-way never leaves a lock that looks held.
 *
 * @param path the directory
 * @returns true when this call moved the directory away, false when it was already gone
 */
async function discardDirectory(path: string): Promise<boolean> {
    const removed = `${path}-removed-${randomBytes(6).toString('hex')}`;
    try {
        await renameWithRetry(path, removed);
    } catch (error) {
        if (errnoCode(error) === 'ENOENT') {
            return false;
        }
        throw error;
    }
    await rm(removed, { recursive: true, force: true });
    return true;
}

/**
 * Release a lock directory this caller holds.
 *
 * @param lockPath lock directory
 * @param expectedToken the token of the holder's owner record
 */
async function removeLock(lockPath: string, expectedToken: string): Promise<void> {
    if ((await readOwner(lockPath))?.token !== expectedToken) {
        // Not this holder's lock (it was broken as stale while the holder ran, or is gone): leave it alone.
        return;
    }
    const removed = `${lockPath}-removed-${randomBytes(6).toString('hex')}`;
    try {
        await renameWithRetry(lockPath, removed);
    } catch (error) {
        if (errnoCode(error) === 'ENOENT') {
            return;
        }
        throw error;
    }
    if ((await readOwner(removed))?.token !== expectedToken) {
        // Taken over between the check and the move: hand it back.
        await renameWithRetry(removed, lockPath);
        return;
    }
    await rm(removed, { recursive: true, force: true });
}

/**
 * Create a directory holding an owner record, atomically: the record is written into a private staging
 * directory that is then renamed into place, so the directory is never seen without its owner.
 *
 * @param path the directory to create
 * @param owner the owner record
 * @returns true when this call created the directory; false when it exists or the rename was refused for a
 * reason that passes, so the caller looks again
 */
async function createOwnedDirectory(path: string, owner: LockOwner): Promise<boolean> {
    const staging = `${path}-staging-${randomBytes(6).toString('hex')}`;
    await mkdir(staging);
    try {
        await writeFile(join(staging, OWNER_FILE), JSON.stringify(owner), { flag: 'wx' });
        await rename(staging, path);
        return true;
    } catch (error) {
        const code = errnoCode(error) ?? '';
        // POSIX refuses with EEXIST or ENOTEMPTY when the target exists; Windows with EPERM or EACCES, which also
        // stand for a passing refusal: either way the caller reads the lock again.
        if (LOCK_EXISTS_CODES.has(code) || RENAME_REFUSED_CODES.has(code)) {
            return false;
        }
        throw error;
    } finally {
        await rm(staging, { recursive: true, force: true });
    }
}

/**
 * A new owner record of this process.
 *
 * @returns the owner record, with a fresh token
 */
function ownerOfThisProcess(): LockOwner {
    return { pid: process.pid, hostname: hostname(), createdAt: new Date().toISOString(), token: randomUUID() };
}

/**
 * Break a stale lock, serialized with every other caller that breaks it: the lock is read again while this caller
 * holds the reclaim directory and is removed only if it is still the stale lock the caller found. A reclaim
 * directory whose owner has ended is broken in turn.
 *
 * @param lockPath lock directory
 * @param staleToken token of the owner record the caller found stale; undefined for a lock without one
 * @returns true when this call removed the stale lock; false when another caller is breaking it or it changed
 */
async function reclaimStaleLock(lockPath: string, staleToken: string | undefined): Promise<boolean> {
    const reclaimPath = `${lockPath}${RECLAIM_SUFFIX}`;
    const reclaimer = ownerOfThisProcess();
    if (!(await createOwnedDirectory(reclaimPath, reclaimer))) {
        const otherReclaimer = await readOwner(reclaimPath);
        if (await isStale(reclaimPath, otherReclaimer)) {
            await discardDirectory(reclaimPath);
        }
        return false;
    }
    try {
        const current = await readOwner(lockPath);
        if (current?.token !== staleToken || !(await isStale(lockPath, current))) {
            return false;
        }
        return await discardDirectory(lockPath);
    } finally {
        // Only this caller's reclaim directory: another caller may have broken it as stale and taken it since.
        if ((await readOwner(reclaimPath))?.token === reclaimer.token) {
            await discardDirectory(reclaimPath);
        }
    }
}

/**
 * The error for a lock that stayed held by a live process.
 *
 * @param lockPath lock directory
 * @param owner the owner record, when readable
 * @param timeoutMs how long the caller waited
 * @returns the error, with code `PROJECT_LOCKED`
 */
function heldError(lockPath: string, owner: LockOwner | undefined, timeoutMs: number): MockGenError {
    const holder = owner
        ? t('lock.holderProcess', { pid: owner.pid, hostname: owner.hostname, createdAt: owner.createdAt })
        : t('lock.holderUnknown');
    return new MockGenError(MOCKGEN_ERROR_CODE.PROJECT_LOCKED, t('lock.held', { holder, lockPath, timeoutMs }));
}

/**
 * Wait for a number of milliseconds.
 *
 * @param milliseconds how long to wait
 * @returns when the time has passed
 */
function sleep(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/**
 * Take the lock that serializes project data transactions in one parent directory: an atomically created
 * directory with an owner record. A stale lock is broken; a live one is waited for with exponential backoff.
 *
 * @param parent existing directory that holds the project data directories
 * @param options how long to wait
 * @returns the held lock
 */
export async function acquireProjectLock(parent: string, options: ProjectLockOptions = {}): Promise<ProjectLock> {
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const lockPath = join(parent, PROJECT_LOCK_NAME);
    const deadline = Date.now() + timeoutMs;
    const owner = ownerOfThisProcess();
    let delay = FIRST_RETRY_MS;
    for (;;) {
        const created = await createOwnedDirectory(lockPath, owner); // NOSONAR: sequential, lock retry with backoff
        if (created) {
            break;
        }
        const current = await readOwner(lockPath); // NOSONAR: sequential, lock retry with backoff
        const stale = await isStale(lockPath, current); // NOSONAR: sequential, lock retry with backoff
        const reclaimed = stale && (await reclaimStaleLock(lockPath, current?.token)); // NOSONAR: sequential, lock retry with backoff
        if (reclaimed) {
            continue;
        }
        const remaining = deadline - Date.now();
        if (remaining <= 0) {
            throw heldError(lockPath, current, timeoutMs);
        }
        await sleep(Math.min(delay, remaining)); // NOSONAR: sequential, lock retry with backoff
        delay = Math.min(delay * 2, LONGEST_RETRY_MS);
    }
    let released = false;
    return Object.freeze({
        release: async (): Promise<void> => {
            if (released) {
                return;
            }
            released = true;
            await removeLock(lockPath, owner.token);
        }
    });
}

/**
 * Run an action while holding the project lock of a parent directory, and release the lock afterwards.
 *
 * @param parent existing directory that holds the project data directories
 * @param action the work to serialize
 * @param options how long to wait for the lock
 * @returns the action's result
 */
export async function withProjectLock<T>(
    parent: string,
    action: () => Promise<T>,
    options: ProjectLockOptions = {}
): Promise<T> {
    const lock = await acquireProjectLock(parent, options);
    let result: T;
    try {
        result = await action();
    } catch (error) {
        try {
            await lock.release();
        } catch (releaseError) {
            throw new AggregateError([error, releaseError], t('lock.releaseFailed', { reason: errorMessage(error) }));
        }
        throw error;
    }
    await lock.release();
    return result;
}
