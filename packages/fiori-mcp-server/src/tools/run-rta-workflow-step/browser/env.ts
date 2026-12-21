// Environment-variable configuration surface for the Playwright browser driver.
// Kept in one place so the knobs the driver reads (headless mode, cross-restart
// session directory) are discoverable together rather than scattered.

/**
 * Reads a boolean-ish environment value. Treats `"true"`/`"1"` as true.
 *
 * @param value Raw environment variable value.
 * @returns `true` when the value opts in.
 */
function truthyEnv(value: string | undefined): boolean {
    return value === 'true' || value === '1';
}

/**
 * Whether the browser should launch headless. Default is headed (`false`);
 * `PLAYWRIGHT_HEADLESS=true|1` opts in.
 *
 * @returns `true` when headless mode is requested.
 */
export function isHeadless(): boolean {
    return truthyEnv(process.env.PLAYWRIGHT_HEADLESS);
}

/**
 * Optional directory for cross-restart session persistence. When set, each
 * origin's storage state is also written to / read from a file here. Unset ⇒
 * in-memory only.
 *
 * @returns The configured directory, or `undefined`.
 */
export function sessionDir(): string | undefined {
    const dir = process.env.PLAYWRIGHT_SESSION_STATE_PATH;
    return dir && dir.length > 0 ? dir : undefined;
}

/** Default budget to wait for a human to complete an interactive backend login. */
const DEFAULT_LOGIN_WAIT_MS = 120_000;

/**
 * How long `start` keeps the window open and polls for the webclient bridge while
 * a human completes an interactive backend login. `PLAYWRIGHT_LOGIN_WAIT_MS`
 * overrides the default; a non-positive or unparseable value falls back to it.
 *
 * @returns The login wait budget in milliseconds.
 */
export function loginWaitMs(): number {
    const raw = Number(process.env.PLAYWRIGHT_LOGIN_WAIT_MS);
    return Number.isFinite(raw) && raw >= 0 ? raw : DEFAULT_LOGIN_WAIT_MS;
}

/**
 * Reads a positive integer timeout within the supported JavaScript timer range.
 *
 * @param value Raw environment variable value.
 * @param fallback Timeout used when the value is missing or invalid.
 * @returns The timeout in milliseconds.
 */
function timeoutMs(value: string | undefined, fallback: number): number {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 && parsed <= 2_147_483_647 ? parsed : fallback;
}

/**
 * Budget for each editor navigation, document readiness and UI5 loader wait.
 * Defaults to 120 seconds on Windows and 60 seconds elsewhere;
 * `PLAYWRIGHT_STARTUP_TIMEOUT_MS` overrides it.
 *
 * @returns The startup timeout in milliseconds.
 */
export function startupTimeoutMs(): number {
    return timeoutMs(process.env.PLAYWRIGHT_STARTUP_TIMEOUT_MS, process.platform === 'win32' ? 120_000 : 60_000);
}

/**
 * How long `start` waits for the editor's `app-loaded` signal (preview iframe
 * booted) before `startRTA`. `PLAYWRIGHT_APP_LOADED_WAIT_MS` overrides the
 * startup timeout; an invalid value falls back to that timeout.
 *
 * @returns The app-loaded wait budget in milliseconds.
 */
export function appLoadedWaitMs(): number {
    return timeoutMs(process.env.PLAYWRIGHT_APP_LOADED_WAIT_MS, startupTimeoutMs());
}
