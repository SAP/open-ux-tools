import base from '../../jest.base.mjs';

export default {
    ...base,
    // The training tooling under training/ is plain ESM JavaScript; its tests are .mjs.
    testMatch: [...base.testMatch, '**/test/training/**/*.test.mjs'],
    // ES modules stay in memory for the life of a process: one process for all files ran out of heap on macOS runners,
    // so two workers share them and restart when they grow. --detectOpenHandles would force a single process.
    maxWorkers: 2,
    workerIdleMemoryLimit: '512MB',
    // Whole-service generation takes longer than the default 5 seconds on a busy runner.
    testTimeout: 15_000
};
