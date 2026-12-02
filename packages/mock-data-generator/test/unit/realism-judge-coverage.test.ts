import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const scriptUrl = pathToFileURL(resolve(process.cwd(), 'scripts', 'realism-judge-coverage.mjs')).href;

interface JudgeCoverage {
    corpusRowFiles(
        corpus: ReadonlyArray<{ id: string }>,
        rowsDirectory: string,
        exists?: (path: string) => boolean
    ): { present: Array<{ service: { id: string }; path: string }>; missingServices: string[] };
    judgeRunPassed(outcome: {
        missingServices: ReadonlyArray<string>;
        failedItems: number;
        regressions: number;
        passingShare: number;
        floor: number;
    }): boolean;
}

const load = async (): Promise<JudgeCoverage> => (await import(scriptUrl)) as JudgeCoverage;
const passingOutcome = { missingServices: [], failedItems: 0, regressions: 0, passingShare: 0.95, floor: 0.9 };

describe('realism judge corpus coverage', () => {
    it('reports corpus services whose rows were not saved', async () => {
        // given a corpus of two services where only A's rows exist
        const { corpusRowFiles } = await load();
        const rows = resolve('rows');
        const saved = new Set([join(rows, 'A.rows.json')]);
        // when the rows files are collected
        const coverage = corpusRowFiles([{ id: 'A' }, { id: 'B' }], rows, (path) => saved.has(path));
        // then A is judged and B is reported missing
        expect(coverage.present.map(({ service }) => service.id)).toEqual(['A']);
        expect(coverage.missingServices).toEqual(['B']);
    });

    it('fails a run with a missing service even when every judged field passes', async () => {
        const { judgeRunPassed } = await load();
        expect(judgeRunPassed(passingOutcome)).toBe(true);
        expect(judgeRunPassed({ ...passingOutcome, missingServices: ['B'] })).toBe(false);
    });

    it.each([
        ['failed items', { failedItems: 1 }],
        ['regressions', { regressions: 1 }],
        ['a passing share below the floor', { passingShare: 0.89 }]
    ])('fails a run with %s', async (_reason, change) => {
        const { judgeRunPassed } = await load();
        expect(judgeRunPassed({ ...passingOutcome, ...change })).toBe(false);
    });
});
