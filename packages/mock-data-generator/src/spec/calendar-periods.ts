import { SAP_V2_TERM } from './odata.js';

/**
 * The form of a string date, the one declared form that names a day rather than a period. A form writes the year
 * `YYYY`, the month `MM`, the day `DD`, the fiscal period `PPP`, the ISO week `WW`, the quarter `Q` and the half-year
 * `H`.
 */
export const CALENDAR_DATE_FORM = 'YYYYMMDD';

/** The form of a year, the one period whose text is the period itself. */
export const CALENDAR_YEAR_FORM = 'YYYY';

/**
 * The form of a string field that a term of the SAP `Common` vocabulary declares a calendar or fiscal period, by the
 * lower-case last segment of the term.
 *
 * @see https://github.com/SAP/odata-vocabularies/blob/main/vocabularies/Common.md
 */
const TERM_FORM: ReadonlyMap<string, string> = new Map([
    ['iscalendaryear', CALENDAR_YEAR_FORM],
    ['iscalendarhalfyear', 'H'],
    ['iscalendarquarter', 'Q'],
    ['iscalendarmonth', 'MM'],
    ['iscalendarweek', 'WW'],
    ['iscalendaryearhalfyear', 'YYYYH'],
    ['iscalendaryearquarter', 'YYYYQ'],
    ['iscalendaryearmonth', 'YYYYMM'],
    ['iscalendaryearweek', 'YYYYWW'],
    ['iscalendardate', CALENDAR_DATE_FORM],
    ['isfiscalyear', CALENDAR_YEAR_FORM],
    ['isfiscalperiod', 'PPP'],
    ['isfiscalyearperiod', 'YYYYPPP'],
    ['isfiscalquarter', 'Q'],
    ['isfiscalyearquarter', 'YYYYQ'],
    ['isfiscalweek', 'WW'],
    ['isfiscalyearweek', 'YYYYWW']
]);

/**
 * The same by the lower-case value of the V2 attribute `sap:semantics`.
 *
 * @see https://github.com/SAP/odata-vocabularies/blob/main/docs/v2-annotations.md
 */
const V2_SEMANTICS_FORM: ReadonlyMap<string, string> = new Map([
    ['year', CALENDAR_YEAR_FORM],
    ['yearmonth', 'YYYYMM'],
    ['yearmonthday', CALENDAR_DATE_FORM],
    ['yearquarter', 'YYYYQ'],
    ['yearweek', 'YYYYWW'],
    ['fiscalyear', CALENDAR_YEAR_FORM],
    ['fiscalyearperiod', 'YYYYPPP']
]);

/** The parts of a form, longest first. */
const FORM_PART = /YYYY|PPP|MM|DD|WW|Q|H/gu;

/** What each part of a form may hold. Fiscal periods 013 to 016 are the special periods that close a year. */
const PART_PATTERN: Readonly<Record<string, string>> = {
    YYYY: String.raw`(?<year>\d{4})`,
    PPP: '(?<period>00[1-9]|01[0-6])',
    MM: '(?<month>0[1-9]|1[0-2])',
    DD: String.raw`(?<day>0[1-9]|[12]\d|3[01])`,
    WW: String.raw`(?<week>0[1-9]|[1-4]\d|5[0-3])`,
    Q: '(?<quarter>[1-4])',
    H: '(?<half>[12])'
};

const MONTHS_PER_YEAR = 12;
const MONTHS_PER_QUARTER = 3;
const MONTHS_PER_HALF_YEAR = 6;
const DAYS_PER_WEEK = 7;
const MILLISECONDS_PER_DAY = 86_400_000;

/**
 * The form an annotation declares for a string field.
 *
 * @param annotation the annotation
 * @param annotation.term its qualified term
 * @param annotation.value its value; a disabled term declares nothing
 * @returns the form, or undefined for an annotation that declares no date or period
 * @example declaredPeriodForm({ term: 'com.sap.vocabularies.Common.v1.IsFiscalYearPeriod' }); // 'YYYYPPP'
 */
export function declaredPeriodForm({ term, value }: Readonly<{ term: string; value?: unknown }>): string | undefined {
    if (value === false || value === 'false') {
        return undefined;
    }
    const name = term.toLowerCase();
    if (name === SAP_V2_TERM.semantics) {
        return typeof value === 'string' ? V2_SEMANTICS_FORM.get(value.toLowerCase()) : undefined;
    }
    return TERM_FORM.get(name.slice(name.lastIndexOf('.') + 1));
}

/**
 * The ISO 8601 week of a date and the year the week belongs to, which is the year of its Thursday.
 *
 * @param date the date, read in UTC
 * @returns the year and the week number, from 1
 */
function isoWeek(date: Date): { year: number; week: number } {
    const weekday = date.getUTCDay() || DAYS_PER_WEEK;
    const thursday = new Date(date.getTime() + (4 - weekday) * MILLISECONDS_PER_DAY);
    const year = thursday.getUTCFullYear();
    const dayOfYear = Math.floor((thursday.getTime() - Date.UTC(year, 0, 1)) / MILLISECONDS_PER_DAY);
    return { year, week: Math.floor(dayOfYear / DAYS_PER_WEEK) + 1 };
}

/**
 * The period of a form that a date falls in. Fiscal years are calendar years, so a fiscal period is the month.
 *
 * @param form the form
 * @param date the date, read in UTC
 * @returns the period
 * @example periodText('YYYYPPP', new Date('2024-05-17')); // '2024005'
 */
export function periodText(form: string, date: Date): string {
    const month = date.getUTCMonth() + 1;
    const { year: weekYear, week } = isoWeek(date);
    const digits = (value: number, length: number): string => String(value).padStart(length, '0');
    const parts: Readonly<Record<string, string>> = {
        YYYY: digits(form.endsWith('WW') ? weekYear : date.getUTCFullYear(), 4),
        PPP: digits(month, 3),
        MM: digits(month, 2),
        DD: digits(date.getUTCDate(), 2),
        WW: digits(week, 2),
        Q: String(Math.ceil(month / MONTHS_PER_QUARTER)),
        H: String(Math.ceil(month / MONTHS_PER_HALF_YEAR))
    };
    return form.replace(FORM_PART, (part) => parts[part]);
}

/**
 * The first day of a period, or a day of the ISO week it names. What the period leaves open, such as the year of a
 * month, comes from a known date.
 *
 * @param form the form of the period
 * @param text the text that may be a period
 * @param known the known date
 * @returns the date, or undefined when the text is no period of the form
 * @example periodDate('PPP', '005', new Date('2024-01-01')); // 2024-05-01
 */
export function periodDate(form: string, text: string, known: Date): Date | undefined {
    const pattern = form.replace(FORM_PART, (part) => PART_PATTERN[part]);
    const parts = new RegExp(`^${pattern}$`, 'u').exec(text)?.groups;
    if (!parts) {
        return undefined;
    }
    const year = Number(parts.year ?? known.getUTCFullYear());
    if (parts.week !== undefined) {
        // 4 January always lies in the first ISO week of its year.
        return new Date(Date.UTC(year, 0, 4 + (Number(parts.week) - 1) * DAYS_PER_WEEK));
    }
    let month = known.getUTCMonth() + 1;
    if (parts.month !== undefined || parts.period !== undefined) {
        month = Math.min(Number(parts.month ?? parts.period), MONTHS_PER_YEAR);
    } else if (parts.quarter !== undefined) {
        month = (Number(parts.quarter) - 1) * MONTHS_PER_QUARTER + 1;
    } else if (parts.half !== undefined) {
        month = (Number(parts.half) - 1) * MONTHS_PER_HALF_YEAR + 1;
    }
    return new Date(Date.UTC(year, month - 1, Number(parts.day ?? 1)));
}

/** How the forms are written that a locale has a form of its own for. */
const WRITTEN_FORM: ReadonlyMap<string, Intl.DateTimeFormatOptions> = new Map([
    [CALENDAR_DATE_FORM, { year: 'numeric', month: '2-digit', day: '2-digit' }],
    ['YYYYMM', { year: 'numeric', month: '2-digit' }],
    ['MM', { month: 'long' }]
]);

/**
 * A date or period as a reader sees it: a date and a month as the locale writes them, any other period of a year
 * before the year, as SAP systems write it, and a year as it is.
 *
 * @param form the form of the period
 * @param text the period
 * @param locale the display locale
 * @returns the written period, or undefined for a text that is no period of the form and for a quarter, week, half-year
 * or fiscal period without its year
 * @example writtenPeriod('YYYYQ', '20242', 'en'); // '2/2024'
 */
export function writtenPeriod(form: string, text: string, locale: string): string | undefined {
    const date = periodDate(form, text, new Date(0));
    if (date === undefined) {
        return undefined;
    }
    const options = WRITTEN_FORM.get(form);
    if (options) {
        return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(date);
    }
    const [year, part] = [text.slice(0, 4), text.slice(4)];
    return form.startsWith('YYYY') ? [part, year].filter(Boolean).join('/') : undefined;
}

/** The successive periods of a form from a date on. */
export interface PeriodSequence {
    /** How many of them differ: those of the given years, or of one year for a form without a year. */
    count: number;
    /** The period at a position; those of a form with a year go on after the given years. */
    period: (position: number) => string;
}

/**
 * The successive periods of a form from a date on.
 *
 * @param form the form
 * @param start the first day, read in UTC
 * @param years the years to count the periods of
 * @returns the periods
 * @example successivePeriods('YYYYQ', new Date('2024-07-01'), 1).period(2); // '20251'
 */
export function successivePeriods(form: string, start: Date, years: number): PeriodSequence {
    const steps: Readonly<Record<string, { months: number; days: number; perYear: number }>> = {
        D: { months: 0, days: 1, perYear: 365 },
        W: { months: 0, days: DAYS_PER_WEEK, perYear: 52 },
        M: { months: 1, days: 0, perYear: MONTHS_PER_YEAR },
        P: { months: 1, days: 0, perYear: MONTHS_PER_YEAR },
        Q: { months: MONTHS_PER_QUARTER, days: 0, perYear: 4 },
        H: { months: MONTHS_PER_HALF_YEAR, days: 0, perYear: 2 },
        Y: { months: MONTHS_PER_YEAR, days: 0, perYear: 1 }
    };
    const { months, days, perYear } = steps[form.slice(-1)];
    return {
        count: form.startsWith('YYYY') ? years * perYear : perYear,
        period: (position): string => {
            const month = start.getUTCMonth() + position * months;
            const day = days === 0 ? 1 : start.getUTCDate() + position * days;
            return periodText(form, new Date(Date.UTC(start.getUTCFullYear(), month, day)));
        }
    };
}
