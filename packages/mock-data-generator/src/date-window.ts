import { DEFAULT_REFERENCE_DATE, DEFAULT_WINDOW_YEARS, MAX_WINDOW_YEARS } from './limits.js';
import { MOCKGEN_ERROR_CODE, MockGenError } from './errors.js';
import { t } from './i18n.js';

/** The calendar window deterministic dates are drawn from: `years` calendar years from the reference date (UTC). */
export interface DateWindow {
    /** The reference date as epoch milliseconds at UTC midnight. */
    readonly startMs: number;
    /** The UTC year of the reference date. */
    readonly startYear: number;
    /** Length of the window in calendar years. */
    readonly years: number;
    /** Length of the window in days, counting leap days. */
    readonly days: number;
}

/** The last year a date may fall in: OData dates have four-digit years. */
export const LAST_YEAR = 9999;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/u;
const MILLISECONDS_PER_DAY = 86_400_000;

/**
 * The year, zero-based month and day of an ISO 8601 calendar date, if it names a real date.
 *
 * @param value candidate `YYYY-MM-DD` date
 * @returns the date parts, or undefined
 */
function calendarDate(value: unknown): Readonly<{ year: number; month: number; day: number }> | undefined {
    const match = typeof value === 'string' ? ISO_DATE.exec(value) : null;
    if (!match) {
        return undefined;
    }
    const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
    const date = new Date(Date.UTC(year, month, day));
    // Date.UTC maps years 0-99 to 1900-1999, and rolls an impossible day into the next month.
    return date.getUTCFullYear() === year && date.getUTCMonth() === month && date.getUTCDate() === day
        ? { year, month, day }
        : undefined;
}

/**
 * Reject a date window option outside its documented domain.
 *
 * @param referenceDate the `referenceDate` option, if set
 * @param windowYears the `windowYears` option, if set
 */
export function validateDateWindowOptions(referenceDate: unknown, windowYears: unknown): void {
    const start = calendarDate(referenceDate === undefined ? DEFAULT_REFERENCE_DATE : referenceDate);
    if (!start) {
        throw new MockGenError(MOCKGEN_ERROR_CODE.REQUEST_INVALID, t('options.referenceDate'));
    }
    // Only an absent option takes the default: null is an invalid value.
    const years = windowYears === undefined ? DEFAULT_WINDOW_YEARS : windowYears;
    if (typeof years !== 'number' || !Number.isSafeInteger(years) || years < 1 || years > MAX_WINDOW_YEARS) {
        throw new MockGenError(
            MOCKGEN_ERROR_CODE.REQUEST_INVALID,
            t('options.windowYears', { maximum: MAX_WINDOW_YEARS })
        );
    }
    // The window's last day may be 9999-12-31 at the latest.
    const lastDay = new Date(Date.UTC(start.year + years, start.month, start.day) - MILLISECONDS_PER_DAY);
    if (lastDay.getUTCFullYear() > LAST_YEAR) {
        throw new MockGenError(MOCKGEN_ERROR_CODE.REQUEST_INVALID, t('options.dateWindowEnd'));
    }
}

/**
 * The date window of validated options; the defaults give 2020-01-01 to 2025-12-31.
 *
 * @param referenceDate first day of the window as `YYYY-MM-DD`; DEFAULT_REFERENCE_DATE when absent
 * @param windowYears length of the window in calendar years; DEFAULT_WINDOW_YEARS when absent
 * @returns the window
 */
export function createDateWindow(
    referenceDate: string = DEFAULT_REFERENCE_DATE,
    windowYears: number = DEFAULT_WINDOW_YEARS
): DateWindow {
    validateDateWindowOptions(referenceDate, windowYears);
    // Validated above.
    const { year, month, day } = calendarDate(referenceDate) as NonNullable<ReturnType<typeof calendarDate>>;
    const startMs = Date.UTC(year, month, day);
    const endMs = Date.UTC(year + windowYears, month, day);
    return Object.freeze({
        startMs,
        startYear: year,
        years: windowYears,
        days: Math.round((endMs - startMs) / MILLISECONDS_PER_DAY)
    });
}

/** The window of the default options. */
export const DEFAULT_DATE_WINDOW = createDateWindow();
