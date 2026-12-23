/**
 * CLI entry for the `prepack` script: fails (exit code 1) if the built `lib` is not self-contained.
 * Kept separate from verify-bundle.mjs so that module has no import-time side effects and the check
 * cannot be skipped by an entry-point detection quirk (e.g. when invoked through a symlink).
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyBundle } from './verify-bundle.mjs';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
try {
    await verifyBundle(packageRoot);
    console.log('[verify-bundle] lib is self-contained.');
} catch (error) {
    console.error(`[verify-bundle] ${error.message}`);
    process.exit(1);
}
