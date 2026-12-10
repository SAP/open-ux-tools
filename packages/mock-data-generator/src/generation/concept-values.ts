import type { SchemaEntity, SchemaProperty } from '../schema/graph.js';
import type { ConceptBank, JsonValue } from '../types.js';
import { sha256Uint32 } from '../hash.js';

/**
 * The values whose length in code points fits the field's maximum length; all values when the field has none.
 *
 * @param values candidate values
 * @param property field receiving the value
 * @returns the values that fit the field
 */
function fitting(values: ReadonlyArray<string>, property: SchemaProperty): ReadonlyArray<string> {
    return property.maxLength === undefined
        ? values
        : values.filter((value) => Array.from(value).length <= (property.maxLength ?? 0));
}

/**
 * Whether a code/text concept writes its text into a column: one that another column names as its text, or one wide
 * enough for a description. Any other column holds the code.
 *
 * @param entity owning entity
 * @param property field receiving the value
 * @returns true when the column holds the concept's text
 */
function holdsText(entity: SchemaEntity, property: SchemaProperty): boolean {
    return entity.properties.some((owner) => owner.links?.text === property.name) || (property.maxLength ?? 0) >= 20;
}

/**
 * A value for a field decided by the classifier's prototype head, cycled from its concept's bank so the code and text
 * columns of one concept share a pair in a row. Returns undefined when no bank value fits the column.
 *
 * @param bank concept bank
 * @param entity owning entity
 * @param property field
 * @param rowIndex row being generated
 * @param seed generation seed
 * @returns a value for the cell, or undefined
 */
export function conceptValue(
    bank: ConceptBank,
    entity: SchemaEntity,
    property: SchemaProperty,
    rowIndex: number,
    seed: number
): JsonValue | undefined {
    const rowHash = sha256Uint32(`${seed}:${entity.entitySetName}:${rowIndex}:concept:${bank.id}`);
    if (bank.valueKind === 'code-text') {
        const pairs = bank.pairs ?? [];
        if (pairs.length === 0) {
            return undefined;
        }
        const pair = pairs[rowHash % pairs.length];
        const value = holdsText(entity, property) ? pair.text : pair.code;
        return property.maxLength === undefined || value.length <= property.maxLength ? value : undefined;
    }
    if (bank.valueKind === 'number' || bank.valueKind === 'decimal') {
        const range = bank.range;
        if (!range) {
            return undefined;
        }
        const fraction = (sha256Uint32(`${seed}:${entity.entitySetName}:${property.name}:${rowIndex}`) % 10000) / 10000;
        const raw = range.min + fraction * (range.max - range.min);
        const scale = property.primitiveType === 'int' ? 0 : Math.min(range.scale, property.scale ?? range.scale);
        return Number(raw.toFixed(scale));
    }
    const values = fitting(bank.values ?? [], property);
    if (values.length === 0) {
        return undefined;
    }
    return values[sha256Uint32(`${seed}:${entity.entitySetName}:${property.name}:${rowIndex}`) % values.length];
}
