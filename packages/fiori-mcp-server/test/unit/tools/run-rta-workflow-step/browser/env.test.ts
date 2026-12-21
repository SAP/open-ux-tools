import { appLoadedWaitMs, startupTimeoutMs } from '../../../../../src/tools/run-rta-workflow-step/browser/env.js';

const originalEnv = { ...process.env };
const originalPlatform = process.platform;

beforeEach(() => {
    delete process.env.PLAYWRIGHT_STARTUP_TIMEOUT_MS;
    delete process.env.PLAYWRIGHT_APP_LOADED_WAIT_MS;
});

afterEach(() => {
    process.env = { ...originalEnv };
    Object.defineProperty(process, 'platform', { value: originalPlatform });
});

describe('Playwright startup timeouts', () => {
    test.each<[NodeJS.Platform, number]>([
        ['win32', 120000],
        ['darwin', 60000],
        ['linux', 60000],
        ['freebsd', 60000]
    ])('%s defaults to %i ms', (platform, expected) => {
        Object.defineProperty(process, 'platform', { value: platform });

        expect(startupTimeoutMs()).toBe(expected);
        expect(appLoadedWaitMs()).toBe(expected);
    });

    test.each<NodeJS.Platform>(['win32', 'darwin', 'linux'])('honors the override on %s', (platform) => {
        Object.defineProperty(process, 'platform', { value: platform });
        process.env.PLAYWRIGHT_STARTUP_TIMEOUT_MS = '180000';

        expect(startupTimeoutMs()).toBe(180000);
        expect(appLoadedWaitMs()).toBe(180000);
    });

    test.each(['', ' ', '0', '-1', 'NaN', 'Infinity', 'invalid', '0.5', '2147483648'])(
        'falls back to the OS default for invalid startup timeout %j',
        (value) => {
            Object.defineProperty(process, 'platform', { value: 'win32' });
            process.env.PLAYWRIGHT_STARTUP_TIMEOUT_MS = value;

            expect(startupTimeoutMs()).toBe(120000);
        }
    );

    test('keeps the app-loaded override more specific than the startup override', () => {
        process.env.PLAYWRIGHT_STARTUP_TIMEOUT_MS = '180000';
        process.env.PLAYWRIGHT_APP_LOADED_WAIT_MS = '240000';

        expect(startupTimeoutMs()).toBe(180000);
        expect(appLoadedWaitMs()).toBe(240000);
    });

    test.each(['', ' ', '0', '-1', 'invalid', 'Infinity', '0.5', '2147483648'])(
        'falls back to the startup timeout for invalid app-loaded timeout %j',
        (value) => {
            process.env.PLAYWRIGHT_STARTUP_TIMEOUT_MS = '180000';
            process.env.PLAYWRIGHT_APP_LOADED_WAIT_MS = value;

            expect(appLoadedWaitMs()).toBe(180000);
        }
    );
});
