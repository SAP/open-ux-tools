import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import { semanticPropertyKey } from '../semantics/classifier.js';
import { semanticRules } from '../semantics/rule-store.js';
import type { ExistingMockData, JsonValue, MockDataRow, SemanticClassification } from '../types.js';
import { generatedRowFlags } from './authored.js';
import { recordName, unitRecord } from './code-texts.js';
import { currencyFractionDigits } from './coherence.js';
import { propertyValueIsValid } from './constraints.js';
import { protectedPropertyNames } from './rows.js';
import { valueInFieldForm } from './facet-form.js';

/** The role whose value counts the minor-unit digits of a currency. */
const DECIMAL_PLACES_ROLE = 'decimal_places';

/** The role whose value says what a unit measures. */
const DIMENSION_ROLE = 'measurement_dimension';

/** What aligning record rows reads. */
export interface RecordRowAlignment {
    graph: SchemaGraph;
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    existingData: Readonly<Record<string, ExistingMockData>>;
    /** Planned roles by `EntitySet.Property`. */
    classifications: ReadonlyMap<string, SemanticClassification>;
    /** Properties another step fixed, by entity set: never written. */
    fixedProperties?: ReadonlyMap<string, ReadonlySet<string>>;
    /** Display locale of record names; English by default. */
    locale?: string;
}

/**
 * The single key of an entity when it is a code of a record the rule store names (a country, a currency, a language):
 * the entity's rows are then records of that kind, one per code.
 *
 * @param entity the entity
 * @param roleOf planned role of a property
 * @returns the key and its role, or undefined
 */
function recordKey(
    entity: SchemaEntity,
    roleOf: (property: SchemaProperty) => string | undefined
): { key: SchemaProperty; role: string } | undefined {
    const keys = entity.properties.filter(({ isKey }) => isKey);
    const key = keys.length === 1 ? keys[0] : undefined;
    const role = key ? roleOf(key) : undefined;
    return key && role && semanticRules().codeTexts.recordNames.has(role) ? { key, role } : undefined;
}

/**
 * The value a field of a record row takes from the row's code: the code itself for a field of the same role,
 * the record's name for the role that names it, the minor-unit digits of a currency for a decimal-places field, and what
 * a unit measures for a dimension field. Other fields are not the record's, and a code no record has says nothing about the row.
 *
 * @param fieldRole the field's planned role
 * @param keyRole the record key's role
 * @param code the row's code
 * @param locale display locale
 * @returns the value, or undefined when the field is not the record's or the record has no such value
 */
function recordValue(
    fieldRole: string | undefined,
    keyRole: string,
    code: string,
    locale: string
): JsonValue | undefined {
    const { nameRoleOf, recordNames } = semanticRules().codeTexts;
    const name = recordName(keyRole, code, locale);
    if (fieldRole === keyRole) {
        return name === undefined ? undefined : code;
    }
    if (fieldRole !== undefined && fieldRole === nameRoleOf.get(keyRole)) {
        return name;
    }
    if (fieldRole === DECIMAL_PLACES_ROLE && recordNames.get(keyRole) === 'currency') {
        return currencyFractionDigits(code);
    }
    if (fieldRole === DIMENSION_ROLE && recordNames.get(keyRole) === 'unit') {
        return unitRecord(code)?.dimension;
    }
    return undefined;
}

/**
 * Make each row of an entity keyed by the code of a named record (a country, a currency, a language) describe it: same-role fields hold the
 * code, the naming field its name, and a decimal-places field the minor-unit digits. Values the field does not accept,
 * supplied rows and protected or fixed properties are left as they are.
 *
 * @param input the rows, the plan and what is fixed
 * @returns the rows
 */
export function alignRecordRows(input: RecordRowAlignment): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const { graph, existingData, classifications, fixedProperties } = input;
    const locale = input.locale ?? 'en';
    const output: Record<string, ReadonlyArray<MockDataRow>> = { ...input.resources };
    for (const entity of graph.entities) {
        const roleOf = (property: SchemaProperty): string | undefined =>
            classifications.get(semanticPropertyKey(entity.entitySetName, property.name))?.role;
        const record = recordKey(entity, roleOf);
        const rows = output[entity.entitySetName];
        if (!record || !rows) {
            continue;
        }
        const fixed = protectedPropertyNames(graph, entity);
        fixedProperties?.get(entity.entitySetName)?.forEach((name) => fixed.add(name));
        const fields = entity.properties.filter((property) => !fixed.has(property.name));
        const generated = generatedRowFlags(entity, rows, existingData);
        output[entity.entitySetName] = Object.freeze(
            rows.map((row, index) => {
                const code = row[record.key.name];
                if (!generated[index] || typeof code !== 'string' || code === '') {
                    return row;
                }
                const updates = fields.flatMap((field) => {
                    const role = roleOf(field);
                    const recorded = recordValue(role, record.role, code, locale);
                    const value = typeof recorded === 'string' ? valueInFieldForm(field, role, recorded) : recorded;
                    return value !== undefined && value !== row[field.name] && propertyValueIsValid(field, value)
                        ? [[field.name, value] as const]
                        : [];
                });
                return updates.length > 0 ? Object.freeze({ ...row, ...Object.fromEntries(updates) }) : row;
            })
        );
    }
    return Object.freeze(output);
}
