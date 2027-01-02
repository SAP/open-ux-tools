import type { SchemaGraph, SchemaProperty } from '../schema/graph.js';
import { CALENDAR_DATE_FORM, periodDate, periodText } from '../spec/calendar-periods.js';
import { stringFacets } from '../spec/facets.js';
import type { ExistingMockData, JsonValue, MockDataRow } from '../types.js';
import { generatedRowFlags } from './authored.js';
import { protectedPropertyNames } from './rows.js';

/** A field that declares a period, and whether another step fixed its values. */
interface PeriodField {
    name: string;
    form: string;
    fixed: boolean;
}

/**
 * What a form ends with, from the longest period to the shortest. A date takes its periods in this order, as a longer
 * one read after a shorter one would lose it: the first day of a year lies in no week of its middle.
 */
const COARSE_TO_FINE = 'YHQPMW';

/**
 * The fields of an entity that declare a period, when some of them are fixed and others are not, the fixed ones last
 * and both from the longest period to the shortest. A declared date is not one of them: it is a day of its own.
 *
 * @param properties the fields of the entity
 * @param fixed the names of the fixed fields
 * @returns the fields; none when every period of a row follows the same date already
 */
function periodFields(properties: ReadonlyArray<SchemaProperty>, fixed: ReadonlySet<string>): PeriodField[] {
    const fields = properties.flatMap((property) => {
        const { period } = stringFacets(property);
        return period === undefined || period === CALENDAR_DATE_FORM
            ? []
            : [{ name: property.name, form: period, fixed: fixed.has(property.name) }];
    });
    const rank = ({ form }: PeriodField): number => COARSE_TO_FINE.indexOf(form.slice(-1));
    fields.sort((left, right) => rank(left) - rank(right));
    const [free, bound] = [fields.filter((field) => !field.fixed), fields.filter((field) => field.fixed)];
    return free.length > 0 && bound.length > 0 ? [...free, ...bound] : [];
}

/**
 * The periods of a row that no step fixed, taken from the date its fixed periods name: a row of the fiscal year 2024
 * and period 005 lies in the year and period 2024005. A field that holds no period keeps its value.
 *
 * @param fields the period fields of the row's entity, the fixed ones last (see `periodFields`)
 * @param row the row
 * @returns the values of the free fields that change
 */
function periodUpdates(fields: ReadonlyArray<PeriodField>, row: MockDataRow): Array<readonly [string, JsonValue]> {
    let date = new Date(0);
    const free: PeriodField[] = [];
    for (const field of fields) {
        const named = periodDate(field.form, String(row[field.name]), date);
        if (named !== undefined) {
            date = named;
            if (!field.fixed) {
                free.push(field);
            }
        }
    }
    return free.flatMap(({ name, form }) => {
        const value = periodText(form, date);
        return row[name] === value ? [] : [[name, value] as const];
    });
}

/**
 * Let the periods of every generated row follow the ones that a key, a reference, an enumeration or a value list
 * fixed. The periods of a row without such a field agree already, as all come from the row's date.
 *
 * @param graph the service schema
 * @param resources the rows by entity set
 * @param existingData rows the caller supplied, by entity set
 * @param fixedProperties properties another step fixed, by entity set
 * @returns the rows by entity set
 */
export function alignPeriods(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    fixedProperties: ReadonlyMap<string, ReadonlySet<string>>
): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const output: Record<string, ReadonlyArray<MockDataRow>> = { ...resources };
    for (const entity of graph.entities) {
        const rows = output[entity.entitySetName];
        const projected = fixedProperties.get(entity.entitySetName) ?? [];
        const fields = periodFields(
            entity.properties,
            new Set([...protectedPropertyNames(graph, entity), ...projected])
        );
        if (!rows || fields.length === 0) {
            continue;
        }
        const generated = generatedRowFlags(entity, rows, existingData);
        output[entity.entitySetName] = Object.freeze(
            rows.map((row, index) => {
                const updates = generated[index] ? periodUpdates(fields, row) : [];
                return updates.length > 0 ? Object.freeze({ ...row, ...Object.fromEntries(updates) }) : row;
            })
        );
    }
    return Object.freeze(output);
}
