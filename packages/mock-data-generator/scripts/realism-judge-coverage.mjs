// Corpus coverage and the pass decision of the realism judge (realism-judge.mjs), kept free of side effects so
// that they can be tested: a service whose rows the sweep did not save must fail the run, never drop out of it.

import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * The saved rows file of every corpus service, and the services that have none.
 *
 * @param {ReadonlyArray<{ id: string }>} corpus the corpus services
 * @param {string} rowsDirectory directory holding `<id>.rows.json` as realism-sweep.mjs saves them
 * @param {(path: string) => boolean} [exists] whether a file exists; `existsSync` by default
 * @returns {{ present: Array<{ service: { id: string }, path: string }>, missingServices: string[] }} the rows
 * files to judge, and the ids of the services without one
 * @example
 * const { present, missingServices } = corpusRowFiles(corpus, 'out/rows');
 */
export function corpusRowFiles(corpus, rowsDirectory, exists = existsSync) {
    const present = [];
    const missingServices = [];
    for (const service of corpus) {
        const path = join(resolve(rowsDirectory), `${service.id}.rows.json`);
        if (exists(path)) {
            present.push({ service, path });
        } else {
            missingServices.push(service.id);
        }
    }
    return { present, missingServices };
}

/**
 * Whether a judge run passes: every corpus service had rows, every item was judged, no field regressed against
 * the baseline, and the share of passing fields reaches the floor.
 *
 * @param {{ missingServices: ReadonlyArray<string>, failedItems: number, regressions: number, passingShare: number, floor: number }} outcome
 * the run's counts
 * @returns {boolean} true when the run passes
 * @example
 * judgeRunPassed({ missingServices: [], failedItems: 0, regressions: 0, passingShare: 0.95, floor: 0.9 }); // true
 */
export function judgeRunPassed({ missingServices, failedItems, regressions, passingShare, floor }) {
    return missingServices.length === 0 && failedItems === 0 && regressions === 0 && passingShare >= floor;
}
