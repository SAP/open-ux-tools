import { randomBytes } from 'node:crypto';
import type { Stats } from 'node:fs';
import {
    appendFileSync,
    closeSync,
    constants,
    fstatSync,
    lstatSync,
    mkdirSync,
    openSync,
    readFileSync,
    readSync,
    renameSync,
    rmSync,
    writeFileSync
} from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { rememberLatest } from './bounded-entries.js';
import { errnoCode, errorMessage, isRecord, isSha256Hex } from '../guards.js';
import { sha256 } from '../hash.js';
import { DEFAULT_COMPLETION_STORE_ENTRIES } from '../limits.js';
import type { SftCompletionStore } from './sft-runtime.js';

/** Model answers kept on disk between processes. */
export interface FileCompletionStore extends SftCompletionStore {
    /** Why the file could not be read or written, if it could not; the store then keeps answers in memory only. */
    readonly failure: string | undefined;
}

interface OpenFileCompletionStoreOptions {
    /** Absolute directory the caller owns; created if missing. */
    directory: string;
    /** Separates model revisions: answers of one model never serve another. */
    namespace: string;
    /** Entries kept; the oldest leave first. */
    maximumEntries?: number;
    /** File size cap; past it the file is rewritten with the newest entries that fit in half, so rewrites stay rare. */
    maximumBytes?: number;
}

// A completion is one JSON object of bounded fields.
const MAXIMUM_ANSWER_LENGTH = 8_192;

/**
 * Parse one stored line into a key and answer, or undefined when it is not a well-formed entry.
 *
 * @param line one line of the store file
 * @returns the entry
 */
function parseEntry(line: string): [string, string] | undefined {
    try {
        const entry: unknown = JSON.parse(line);
        if (!isRecord(entry)) {
            return undefined;
        }
        const { k, v } = entry;
        return isSha256Hex(k) && typeof v === 'string' && v.length <= MAXIMUM_ANSWER_LENGTH ? [k, v] : undefined;
    } catch (error) {
        // A torn or corrupt line (JSON.parse's SyntaxError) is skipped; the store stays usable.
        if (error instanceof SyntaxError) {
            return undefined;
        }
        throw error;
    }
}

/**
 * The store file's details, if it exists.
 *
 * @param path the store file
 * @returns its `lstat` details, or undefined when there is no file yet
 */
function existingStoreFile(path: string): Stats | undefined {
    try {
        return lstatSync(path);
    } catch (error) {
        // No file yet: the store starts empty. Other failures become the store's failure.
        if (errnoCode(error) !== 'ENOENT') {
            throw error;
        }
        return undefined;
    }
}

/**
 * Read the answers of a store file, without following a link, skipping torn or corrupt lines. Of a file over
 * `maximumBytes` only the newest answers within that many bytes are read, so an oversized file never loads whole.
 *
 * @param path the store file
 * @param maximumBytes the most bytes read
 * @param remember receives each answer in file order
 */
function readStoreEntries(path: string, maximumBytes: number, remember: (key: string, answer: string) => void): void {
    const descriptor = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW);
    let content: string;
    try {
        const size = fstatSync(descriptor).size;
        if (size <= maximumBytes) {
            content = readFileSync(descriptor, 'utf8');
        } else {
            const tail = Buffer.alloc(maximumBytes);
            const read = readSync(descriptor, tail, 0, maximumBytes, size - maximumBytes);
            // The first line read is cut by the offset; whole answers start after its newline.
            const text = tail.subarray(0, read).toString('utf8');
            content = text.slice(text.indexOf('\n') + 1);
        }
    } finally {
        closeSync(descriptor);
    }
    for (const line of content.split('\n')) {
        const entry = line ? parseEntry(line) : undefined;
        if (entry) {
            remember(entry[0], entry[1]);
        }
    }
}

/**
 * Append one answer line to the store file, creating it if needed and never following a link.
 *
 * @param path the store file
 * @param line the serialized answer, with its newline
 */
function appendStoreLine(path: string, line: string): void {
    const descriptor = openSync(
        path,
        constants.O_WRONLY | constants.O_APPEND | constants.O_CREAT | constants.O_NOFOLLOW,
        0o600
    );
    try {
        if (!fstatSync(descriptor).isFile()) {
            throw new TypeError('the answer cache file is not a regular file');
        }
        appendFileSync(descriptor, line);
    } finally {
        closeSync(descriptor);
    }
}

/**
 * Open (or create) a bounded, append-only answer store, one `{"k": <sha256 key>, "v": <completion>}` line per answer.
 * An oversized file is rewritten atomically; any file error leaves an in-memory store and records `failure`.
 *
 * @param options directory, namespace and bounds
 * @returns the store
 */
export function openFileCompletionStore(options: OpenFileCompletionStoreOptions): FileCompletionStore {
    const maximumEntries = options.maximumEntries ?? DEFAULT_COMPLETION_STORE_ENTRIES;
    const maximumBytes = options.maximumBytes ?? 16 * 1024 * 1024;
    const entries = new Map<string, string>();
    let failure: string | undefined;
    let bytes = 0;
    const path = join(options.directory, `answers-${sha256(options.namespace).slice(0, 16)}.jsonl`);
    const remember = (key: string, answer: string): void => rememberLatest(entries, key, answer, maximumEntries);
    const rewrite = (): void => {
        const kept: string[] = [];
        let keptBytes = 0;
        for (const [k, v] of [...entries].reverse()) {
            const line = `${JSON.stringify({ k, v })}\n`;
            const lineBytes = Buffer.byteLength(line);
            if (keptBytes + lineBytes > Math.floor(maximumBytes / 2)) {
                break;
            }
            kept.push(line);
            keptBytes += lineBytes;
        }
        const temporary = `${path}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`;
        kept.reverse();
        writeFileSync(temporary, kept.join(''), { mode: 0o600, flag: 'wx' });
        try {
            renameSync(temporary, path);
        } catch (error) {
            rmSync(temporary, { force: true });
            throw error;
        }
        bytes = keptBytes;
    };
    try {
        if (!isAbsolute(options.directory)) {
            throw new TypeError('the answer cache directory must be absolute');
        }
        mkdirSync(options.directory, { recursive: true, mode: 0o700 });
        const existing = existingStoreFile(path);
        if (existing) {
            if (!existing.isFile() || existing.isSymbolicLink()) {
                throw new TypeError('the answer cache file is not a regular file');
            }
            readStoreEntries(path, maximumBytes, remember);
            if (existing.size <= maximumBytes) {
                bytes = existing.size;
            } else {
                rewrite();
            }
        }
    } catch (error) {
        failure = errorMessage(error);
    }
    return Object.freeze({
        get failure() {
            return failure;
        },
        get: (key: string) => entries.get(key),
        set: (key: string, answer: string) => {
            if (!isSha256Hex(key) || answer.length > MAXIMUM_ANSWER_LENGTH) {
                return;
            }
            const known = entries.get(key) === answer;
            remember(key, answer);
            if (failure !== undefined || known) {
                return;
            }
            try {
                const line = `${JSON.stringify({ k: key, v: answer })}\n`;
                if (bytes + Buffer.byteLength(line) > maximumBytes) {
                    rewrite();
                } else {
                    appendStoreLine(path, line);
                    bytes += Buffer.byteLength(line);
                }
            } catch (error) {
                failure = errorMessage(error);
            }
        }
    });
}
