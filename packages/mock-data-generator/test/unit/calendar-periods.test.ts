import { generateServiceForTesting } from '../../src/index.js';
import {
    declaredPeriodForm,
    periodDate,
    periodText,
    successivePeriods,
    writtenPeriod
} from '../../src/spec/calendar-periods.js';
import type { JsonValue, MockDataGeneratorResult, MockDataRow, SftGenerator } from '../../src/types.js';

const COMMON = 'com.sap.vocabularies.Common.v1';
const MAY = new Date('2024-05-17T10:00:00Z');

describe('the declared form of a period', () => {
    it.each([
        ['IsCalendarYear', '2024'],
        ['IsCalendarHalfyear', '1'],
        ['IsCalendarQuarter', '2'],
        ['IsCalendarMonth', '05'],
        ['IsCalendarWeek', '20'],
        ['IsCalendarYearHalfyear', '20241'],
        ['IsCalendarYearQuarter', '20242'],
        ['IsCalendarYearMonth', '202405'],
        ['IsCalendarYearWeek', '202420'],
        ['IsCalendarDate', '20240517'],
        ['IsFiscalYear', '2024'],
        ['IsFiscalPeriod', '005'],
        ['IsFiscalYearPeriod', '2024005'],
        ['IsFiscalQuarter', '2'],
        ['IsFiscalYearQuarter', '20242'],
        ['IsFiscalWeek', '20'],
        ['IsFiscalYearWeek', '202420']
    ])('writes 17 May 2024 of a field with Common.%s as %s', (term, expected) => {
        // Given the form of the vocabulary term
        const form = declaredPeriodForm({ term: `${COMMON}.${term}` }) ?? '';
        // When a date is written in it
        const text = periodText(form, MAY);
        // Then it is the period the date falls in, and reading it gives a date of the same period
        const read = periodDate(form, text, MAY);
        expect(text).toBe(expected);
        expect(read && periodText(form, read)).toBe(expected);
    });

    it.each([
        ['year', '2024'],
        ['yearmonth', '202405'],
        ['yearmonthday', '20240517'],
        ['yearquarter', '20242'],
        ['yearweek', '202420'],
        ['fiscalyear', '2024'],
        ['fiscalyearperiod', '2024005']
    ])('writes 17 May 2024 of a field with sap:semantics="%s" as %s', (value, expected) => {
        // Given the form of the V2 attribute, When a date is written in it, Then it is the period it falls in
        expect(periodText(declaredPeriodForm({ term: 'sap:semantics', value }) ?? '', MAY)).toBe(expected);
    });

    it('declares nothing for a disabled term, another term or another V2 meaning', () => {
        // Given annotations that name no period, Then there is no form
        expect(declaredPeriodForm({ term: `${COMMON}.IsFiscalYear`, value: false })).toBeUndefined();
        expect(declaredPeriodForm({ term: `${COMMON}.IsCurrency` })).toBeUndefined();
        expect(declaredPeriodForm({ term: 'sap:semantics', value: 'currency-code' })).toBeUndefined();
        expect(declaredPeriodForm({ term: 'sap:semantics' })).toBeUndefined();
    });

    it.each([
        ['2021-01-01', '202053'],
        ['2024-12-30', '202501'],
        ['2026-12-31', '202653']
    ])('counts %s in the ISO week %s', (day, expected) => {
        // Given a day around New Year, Then its week belongs to the year of the week's Thursday
        expect(periodText('YYYYWW', new Date(day))).toBe(expected);
    });

    it('takes what a period leaves open from a known date', () => {
        // Given a month without a year, a year without a month, a special period and a text that is no period
        // Then the known date completes them, a special period closes the year, and other texts name no date
        expect(periodDate('PPP', '008', MAY)).toEqual(new Date('2024-08-01'));
        expect(periodDate('YYYY', '2021', MAY)).toEqual(new Date('2021-05-01'));
        expect(periodDate('YYYYPPP', '2021016', MAY)).toEqual(new Date('2021-12-01'));
        expect(periodDate('YYYYPPP', '2021017', MAY)).toBeUndefined();
    });

    it.each([
        ['YYYYMMDD', '20240517', '05/17/2024', '17.05.2024'],
        ['YYYYMM', '202405', '05/2024', '05/2024'],
        ['MM', '05', 'May', 'Mai'],
        ['YYYYPPP', '2024005', '005/2024', '005/2024'],
        ['YYYYQ', '20242', '2/2024', '2/2024'],
        ['YYYYWW', '202420', '20/2024', '20/2024'],
        ['YYYYH', '20241', '1/2024', '1/2024'],
        ['YYYY', '2024', '2024', '2024']
    ])('writes the %s %s for a reader as %s in English and %s in German', (form, text, english, german) => {
        // Given a period, When it is written for a reader, Then it has the form of the locale
        expect(writtenPeriod(form, text, 'en')).toBe(english);
        expect(writtenPeriod(form, text, 'de')).toBe(german);
    });

    it('has no written form for a quarter without its year and for a text that is no period', () => {
        // Given values a reader learns nothing more about, Then there is no written form
        expect(writtenPeriod('Q', '2', 'en')).toBeUndefined();
        expect(writtenPeriod('YYYYPPP', '2024017', 'en')).toBeUndefined();
    });

    it.each([
        ['YYYY', 3, ['2024', '2025', '2026']],
        ['YYYYH', 6, ['20242', '20251', '20252']],
        ['YYYYQ', 12, ['20243', '20244', '20251']],
        ['YYYYPPP', 36, ['2024008', '2024009', '2024010']],
        ['YYYYWW', 156, ['202435', '202436', '202437']],
        ['YYYYMMDD', 1095, ['20240831', '20240901', '20240902']],
        ['MM', 12, ['08', '09', '10']],
        ['Q', 4, ['3', '4', '1']]
    ])('steps through the periods of %s', (form, count, first) => {
        // Given the periods of three years from the last day of a month
        const periods = successivePeriods(form, new Date('2024-08-31'), 3);
        // Then each differs from the others, and they follow each other
        expect(periods.count).toBe(count);
        expect([0, 1, 2].map(periods.period)).toEqual(first);
        expect(new Set(Array.from({ length: count }, (_unused, index) => periods.period(index))).size).toBe(count);
    });
});

/** A property of a test service: its type and length, and what it declares. */
interface Field {
    name: string;
    length: number;
    term?: string;
    key?: boolean;
    /** The value help that lists its values, as entity set and property. */
    list?: readonly [string, string];
    /** The property that holds its text. */
    text?: string;
}

/**
 * Generate ten rows (or as many as asked) of every entity set of a V4 service.
 *
 * @param entities the string properties by entity set name
 * @param rowsPerEntity the rows of each set
 * @param sft the model, if any; a classifier that knows no field leaves them all to it
 * @param locale the display locale
 * @returns the result
 */
async function generateResult(
    entities: Readonly<Record<string, readonly Field[]>>,
    rowsPerEntity = 10,
    sft?: SftGenerator,
    locale?: string
): Promise<MockDataGeneratorResult> {
    const valueList = (name: string, [collection, property]: readonly [string, string]): string =>
        `<Annotation Term="${COMMON}.ValueList"><Record><PropertyValue Property="CollectionPath" String="${collection}"/><PropertyValue Property="Parameters"><Collection><Record Type="${COMMON}.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${name}"/><PropertyValue Property="ValueListProperty" String="${property}"/></Record></Collection></PropertyValue></Record></Annotation>`;
    const types = Object.entries(entities).map(([set, fields]) => {
        const keys = fields.filter(({ key }) => key).map(({ name }) => `<PropertyRef Name="${name}"/>`);
        const properties = fields.map(
            ({ name, length, term, key, list, text }) =>
                `<Property Name="${name}" Type="Edm.String" MaxLength="${length}"${key ? ' Nullable="false"' : ''}>${term ? `<Annotation Term="${COMMON}.${term}"/>` : ''}${text ? `<Annotation Term="${COMMON}.Text" Path="${text}"/>` : ''}${list ? valueList(name, list) : ''}</Property>`
        );
        return `<EntityType Name="${set}Type"><Key>${keys.join('')}</Key>${properties.join('')}</EntityType>`;
    });
    const sets = Object.keys(entities).map((set) => `<EntitySet Name="${set}" EntityType="D.${set}Type"/>`);
    return generateServiceForTesting(
        {
            metadata: {
                format: 'edmx',
                content: `<?xml version="1.0"?><edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="D">${types.join('')}<EntityContainer Name="C">${sets.join('')}</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`
            },
            service: { urlPath: '/service', odataVersion: '4.0' },
            targets: Object.keys(entities).map((name) => ({ name, kind: 'entity-set' })),
            existingData: {}
        },
        { mode: sft ? 'auto' : 'deterministic', seed: 1, rowsPerEntity, locale },
        sft
            ? {
                  sft,
                  classifier: {
                      fingerprint: 'calendar-periods-test',
                      classify: async () => ({
                          role: 'unknown',
                          confidence: 1,
                          source: 'unknown',
                          top: [{ role: 'unknown', confidence: 1 }]
                      })
                  },
                  // Without one, the model is asked for no text of a code.
                  candidateVerifier: { fingerprint: 'accepts', verifyBatch: async (pairs) => pairs.map(() => true) }
              }
            : {}
    );
}

/**
 * Generate the rows of every entity set of a V4 service (see `generateResult`).
 *
 * @param entities the string properties by entity set name
 * @param rowsPerEntity the rows of each set
 * @returns the rows by entity set
 */
async function generate(
    entities: Readonly<Record<string, readonly Field[]>>,
    rowsPerEntity?: number
): Promise<Readonly<Record<string, readonly MockDataRow[]>>> {
    return (await generateResult(entities, rowsPerEntity)).resources;
}

const DOMAINS = [
    { set: 'JournalEntries', id: 'EntryNo', year: 'LedgerYear', period: 'PostingPeriod', both: 'LedgerYearPeriod' },
    { set: 'Admissions', id: 'CaseNo', year: 'BillingYear', period: 'BillingPeriod', both: 'BillingYearPeriod' },
    { set: 'Harvests', id: 'FieldNo', year: 'SeasonYear', period: 'SeasonPeriod', both: 'SeasonYearPeriod' },
    { set: 'Qabs', id: 'Zek', year: 'Wux', period: 'Rof', both: 'Tisk' }
];

describe('rows with declared periods', () => {
    it.each(DOMAINS)('describe one date in each row of $set', async ({ set, id, year, period, both }) => {
        // Given an entity that declares the year, the period and both together, and the quarter
        const fields: Field[] = [
            { name: id, length: 10, key: true },
            { name: both, length: 7, term: 'IsFiscalYearPeriod' },
            { name: year, length: 4, term: 'IsFiscalYear' },
            { name: period, length: 3, term: 'IsFiscalPeriod' },
            { name: `${both}Q`, length: 5, term: 'IsFiscalYearQuarter' }
        ];
        // When rows are generated
        const rows = (await generate({ [set]: fields }))[set];
        // Then the fields of a row agree, and the rows are spread over several periods
        const quarter = (value: JsonValue): string => String(Math.ceil(Number(value) / 3));
        expect(rows.map((row) => row[both])).toEqual(rows.map((row) => `${row[year]}${row[period]}`));
        expect(rows.map((row) => row[`${both}Q`])).toEqual(rows.map((row) => `${row[year]}${quarter(row[period])}`));
        expect(rows.every((row) => /^20\d{2}0(?:0[1-9]|1[0-2])$/u.test(String(row[both])))).toBe(true);
        expect(new Set(rows.map((row) => row[both])).size).toBeGreaterThan(5);
    });

    it.each(DOMAINS)('follow the periods in the key of $set', async ({ set, year, period, both }) => {
        // Given an entity keyed by a year and a period, with a field that holds both together
        const fields: Field[] = [
            { name: both, length: 7, term: 'IsFiscalYearPeriod' },
            { name: year, length: 4, term: 'IsFiscalYear', key: true },
            { name: period, length: 3, term: 'IsFiscalPeriod', key: true }
        ];
        // When thirty rows are generated
        const rows = (await generate({ [set]: fields }, 30))[set];
        // Then the keys differ, stay within the years of the date window, and the other field agrees with them
        expect(rows).toHaveLength(30);
        expect(new Set(rows.map((row) => `${row[year]}${row[period]}`)).size).toBe(30);
        expect(rows.map((row) => row[both])).toEqual(rows.map((row) => `${row[year]}${row[period]}`));
        expect(rows.every((row) => Number(row[year]) >= 2020 && Number(row[year]) <= 2025)).toBe(true);
    });

    it.each(DOMAINS)('follow all periods in the key of $set, whichever is declared first', async (names) => {
        // Given an entity keyed by a week and a year, the week declared first, with a field that holds both together
        const { set, year, period, both } = names;
        const fields: Field[] = [
            { name: period, length: 2, term: 'IsCalendarWeek', key: true },
            { name: year, length: 4, term: 'IsCalendarYear', key: true },
            { name: both, length: 6, term: 'IsCalendarYearWeek' }
        ];
        // When thirty rows are generated
        const rows = (await generate({ [set]: fields }, 30))[set];
        // Then the other field agrees with both key parts
        expect(rows).toHaveLength(30);
        expect(rows.map((row) => row[both])).toEqual(rows.map((row) => `${row[year]}${row[period]}`));
    });

    it.each(DOMAINS)('keep every requested row of $set when a year is the only key', async ({ set, year }) => {
        // Given an entity keyed by a year alone, When more rows are asked for than the date window has years
        const rows = (await generate({ [set]: [{ name: year, length: 4, term: 'IsCalendarYear', key: true }] }))[set];
        // Then the years go on after the window
        expect(rows.map((row) => row[year])).toEqual(Array.from({ length: 10 }, (_unused, index) => `${2020 + index}`));
    });

    it.each(DOMAINS)('of $set take their period from the value help that lists it', async ({ set, id, both }) => {
        // Given a declared period whose value help declares nothing about its own column
        const list = `${set}Periods`;
        const rows = await generate({
            [set]: [
                { name: id, length: 10, key: true },
                { name: both, length: 7, term: 'IsFiscalYearPeriod', list: [list, 'Code'] }
            ],
            [list]: [
                { name: 'Code', length: 7, key: true, text: 'Text' },
                { name: 'Text', length: 40 }
            ]
        });
        // Then the value help lists periods and describes them, and the rows hold listed ones
        const listed = rows[list].map(({ Code }) => String(Code));
        expect(listed.every((code) => /^20\d{2}0(?:0[1-9]|1[0-2])$/u.test(code))).toBe(true);
        expect(rows[list].map(({ Text }) => Text)).toEqual(
            listed.map((code) => `${code.slice(4)}/${code.slice(0, 4)}`)
        );
        expect(rows[set].filter((row) => !listed.includes(String(row[both])))).toEqual([]);
    });

    it.each(DOMAINS)('of $set have the period itself as their text', async ({ set, id, year, period, both }) => {
        // Given a year in the key, a date and two periods, each with a text, a remark, and a model that writes any field
        const fields: Field[] = [
            { name: id, length: 10, key: true },
            { name: year, length: 4, term: 'IsFiscalYear', key: true, text: `${year}T` },
            { name: `${year}T`, length: 20 },
            { name: `${year}Date`, length: 8, term: 'IsCalendarDate', text: `${year}DateT` },
            { name: `${year}DateT`, length: 10 },
            { name: both, length: 7, term: 'IsFiscalYearPeriod', text: `${both}T` },
            { name: `${both}T`, length: 8 },
            { name: period, length: 2, term: 'IsCalendarMonth', text: `${period}T` },
            { name: `${period}T`, length: 10 },
            { name: `${id}Remark`, length: 80 }
        ];
        const asked: string[] = [];
        const sft: SftGenerator = {
            fingerprint: 'calendar-periods-test',
            generate: async (input) => {
                asked.push(...input.fields.map(({ name }) => name));
                return {
                    rows: Array.from({ length: input.rowCount }, (_unused, row) =>
                        Object.fromEntries(
                            input.fields.map(({ name }) => [name, `Agreed with the office in week ${row}`])
                        )
                    )
                };
            }
        };
        // When rows are generated
        const { resources, realism } = await generateResult({ [set]: fields }, 10, sft);
        // Then each text is the period beside it as a reader sees it, the model is asked for the remark alone, and all
        // checks pass
        expect(resources[set]).toHaveLength(10);
        for (const row of resources[set]) {
            const [day, yearPeriod] = [String(row[`${year}Date`]), String(row[both])];
            expect(yearPeriod.slice(0, 4)).toBe(row[year]);
            expect(row[`${year}T`]).toBe(row[year]);
            expect(row[`${year}DateT`]).toBe(`${day.slice(4, 6)}/${day.slice(6)}/${day.slice(0, 4)}`);
            expect(row[`${both}T`]).toBe(`${yearPeriod.slice(4)}/${yearPeriod.slice(0, 4)}`);
            expect(row[`${period}T`]).toBe(writtenPeriod('MM', String(row[period]), 'en'));
        }
        expect([...new Set(asked)]).toEqual([`${id}Remark`]);
        expect(realism).toMatchObject({ failingFields: 0, passed: true });
    });

    it.each(DOMAINS)('of $set hold a declared date as digits, whatever the length', async ({ set, id, year }) => {
        // Given string dates in fields of ten and of any length, one of them named as a date
        const fields: Field[] = [
            { name: id, length: 10, key: true },
            { name: `${year}Date`, length: 10, term: 'IsCalendarDate' },
            { name: year, length: 50, term: 'IsCalendarDate' }
        ];
        // When rows are generated, Then both hold YYYYMMDD
        const rows = (await generate({ [set]: fields }))[set];
        const dates = rows.flatMap((row) => [row[`${year}Date`], row[year]]);
        expect(
            dates.filter((date) => !/^20\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])$/u.test(String(date)))
        ).toEqual([]);
    });

    it('never cuts a period to a field too short for it', async () => {
        // Given a field that declares seven digits and holds two
        const rows = (
            await generate({
                Qabs: [
                    { name: 'Zek', length: 10, key: true },
                    { name: 'Tisk', length: 2, term: 'IsFiscalYearPeriod' }
                ]
            })
        ).Qabs;
        // Then its values fit the field and are no part of a year
        expect(rows.filter(({ Tisk }) => String(Tisk).length > 2 || String(Tisk).startsWith('20'))).toEqual([]);
    });

    it.each([
        ['de', 10, /^\d{2}\.\d{2}\.\d{4}$/u],
        ['cs', 12, /^\d{2}\. \d{2}\. \d{4}$/u],
        ['cs', 10, /^\d{2}\/\d{2}\/\d{4}$/u]
    ])('have dates as the locale %s writes them, or in English beyond %i characters', async (locale, length, form) => {
        // Given a date whose text field may be too short for the form of the display locale
        const fields: Field[] = [
            { name: 'Zek', length: 10, key: true },
            { name: 'Tisk', length: 8, term: 'IsCalendarDate', text: 'Tiskt' },
            { name: 'Tiskt', length }
        ];
        // When rows are generated, Then every text is a whole date
        const { resources } = await generateResult({ Qabs: fields }, 10, undefined, locale);
        expect(resources.Qabs.filter(({ Tiskt }) => !form.test(String(Tiskt)))).toEqual([]);
    });

    it('never cuts the text of a period to a field too short for it', async () => {
        // Given a year and period whose text field has room for the period without its year only
        const rows = (
            await generate({
                Qabs: [
                    { name: 'Zek', length: 10, key: true },
                    { name: 'Tisk', length: 7, term: 'IsFiscalYearPeriod', text: 'Tiskt' },
                    { name: 'Tiskt', length: 6 }
                ]
            })
        ).Qabs;
        // Then no text is a part of the written period
        expect(rows.filter(({ Tiskt }) => String(Tiskt).includes('/'))).toEqual([]);
    });
});
