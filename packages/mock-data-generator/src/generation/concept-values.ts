import { codeTexts, isNameForm } from '../schema/code-texts.js';
import { nameLeakTest } from '../quality/realism-text.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import type { ConceptBank, JsonValue, SemanticClassification } from '../types.js';
import { sha256Uint32 } from '../hash.js';
import { fitsDescription } from '../semantics/code-shape.js';
import { semanticPropertyKey } from '../semantics/classifier.js';
import { passOrder } from '../semantics/pass-order.js';
import { distinctSample, entityRowDraw } from '../semantics/value-banks.js';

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
 * The banks without the values that name something in the service. A bank of field labels holds `Payment Terms`, but in
 * a service with a field of that name the value reads as a leaked label, which the realism guard would withhold.
 *
 * @param bankFor resolves a bank by its id
 * @param graph service schema
 * @returns the resolver of the reduced banks
 */
export function banksWithoutServiceNames(
    bankFor: (id: string) => ConceptBank | undefined,
    graph: SchemaGraph
): (id: string) => ConceptBank | undefined {
    const leaks = nameLeakTest(graph);
    const banks = new Map<string, ConceptBank | undefined>();
    return (id) => {
        if (!banks.has(id)) {
            const bank = bankFor(id);
            banks.set(id, bank?.values ? { ...bank, values: bank.values.filter((value) => !leaks(value)) } : bank);
        }
        return banks.get(id);
    };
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
    return (
        entity.properties.some((owner) => owner.links?.text === property.name) ||
        (property.maxLength !== undefined && fitsDescription(property))
    );
}

/**
 * The public code of each value, for a column that holds the code rather than the value: it is no text of a code, not
 * called after a text, and too narrow for a description as well as for some value of the bank.
 *
 * @param bank concept bank
 * @param entity owning entity
 * @param property field receiving the value
 * @returns the codes by value, or undefined when the column holds the values
 */
function codesFor(bank: ConceptBank, entity: SchemaEntity, property: SchemaProperty): ConceptBank['codes'] {
    const values = bank.values ?? [];
    return fitsDescription(property) ||
        isNameForm(property) ||
        fitting(values, property).length === values.length ||
        codeTexts(entity).some(({ text }) => text === property)
        ? undefined
        : bank.codes;
}

/**
 * How many rows a bank tells apart in a column.
 *
 * @param bank concept bank
 * @param entity owning entity
 * @param property field receiving the values
 * @returns the number of distinct values that fit; numbers are drawn from a range and tell no rows apart for certain
 */
export function distinctConceptValues(bank: ConceptBank, entity: SchemaEntity, property: SchemaProperty): number {
    const values =
        bank.valueKind === 'code-text'
            ? (bank.pairs ?? []).map(({ code, text }) => (holdsText(entity, property) ? text : code))
            : [...(codesFor(bank, entity, property)?.values() ?? bank.values ?? [])];
    return new Set(fitting(values, property)).size;
}

/** Which part of a bank a field reads first, when several fields of a service draw from the bank. */
export interface BankShare {
    /** The field's place among them, from 0. */
    readonly place: number;
    /** How many fields draw from the bank. */
    readonly of: number;
}

/** The share of a field that has its bank to itself. */
export const WHOLE_BANK: BankShare = { place: 0, of: 1 };

/**
 * The share of its bank every field reads first. Fields that shuffle one bank on their own meet by chance, so two
 * unrelated fields show the same texts though the bank has enough for both. The shares follow from the whole schema,
 * so a request for some of its sets changes none.
 *
 * @param graph service schema
 * @param classifications planned decisions by `EntitySet.Property`
 * @returns the shares by `EntitySet.Property`
 */
export function bankShares(
    graph: SchemaGraph,
    classifications: ReadonlyMap<string, SemanticClassification>
): ReadonlyMap<string, BankShare> {
    const fields = new Map<string, string[]>();
    for (const { entitySetName, properties } of graph.entities) {
        for (const { name } of properties) {
            const key = semanticPropertyKey(entitySetName, name);
            const decision = classifications.get(key);
            if (decision?.source === 'concept' && decision.concept) {
                const sharing = fields.get(decision.concept.id) ?? [];
                sharing.push(key);
                fields.set(decision.concept.id, sharing);
            }
        }
    }
    return new Map(
        [...fields.values()].flatMap((keys) =>
            keys.map((key, place): [string, BankShare] => [key, { place, of: keys.length }])
        )
    );
}

/** The order in which a field reads the values of a bank, by bank and by what decides the order. */
const readingOrders = new WeakMap<ConceptBank, Map<string, ReadonlyArray<string>>>();

/**
 * The values of a bank that fit a field, in the order the field reads them in one pass: its own share, then the shares
 * of the fields after it. All fields of a service cut their shares from one shuffle of the bank.
 *
 * @param bank the bank
 * @param property the field
 * @param share the field's share
 * @param key names the generation seed and the pass
 * @returns the values
 */
export function readingOrder(
    bank: ConceptBank,
    property: SchemaProperty,
    share: BankShare,
    key: string
): ReadonlyArray<string> {
    const orders = readingOrders.get(bank) ?? new Map<string, ReadonlyArray<string>>();
    readingOrders.set(bank, orders);
    const orderKey = `${key}:${share.place}/${share.of}:${property.maxLength ?? ''}`;
    const known = orders.get(orderKey);
    if (known) {
        return known;
    }
    const values = bank.values ?? [];
    const shuffled = passOrder(`${key}:concept:${bank.id}`, values.length).map((index) => values[index]);
    const shares = Array.from({ length: share.of }, (_unused, step) =>
        shuffled.filter((_value, index) => index % share.of === (share.place + step) % share.of)
    );
    const order = fitting(shares.flat(), property);
    orders.set(orderKey, order);
    return order;
}

/**
 * A value for a field whose decision names a bank. The rows of a set take distinct values of the bank until it is used
 * up, and the code and text columns of one concept share a pair in a row. Returns undefined when no bank value fits the column.
 *
 * @param bank concept bank
 * @param entity owning entity
 * @param property field
 * @param rowIndex row being generated
 * @param seed generation seed
 * @param share the part of the bank the field reads first
 * @returns a value for the cell, or undefined
 */
export function conceptValue(
    bank: ConceptBank,
    entity: SchemaEntity,
    property: SchemaProperty,
    rowIndex: number,
    seed: number,
    share: BankShare = WHOLE_BANK
): JsonValue | undefined {
    const draw = entityRowDraw(seed, entity.entitySetName, rowIndex);
    if (bank.valueKind === 'code-text') {
        const pair = distinctSample(bank.pairs ?? [], draw, `concept:${bank.id}`);
        if (pair === undefined) {
            return undefined;
        }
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
    const codes = codesFor(bank, entity, property);
    const column = codes ? { ...property, maxLength: undefined } : property;
    const size = readingOrder(bank, column, share, `${seed}:0`).length;
    if (size === 0) {
        return undefined;
    }
    const value = readingOrder(bank, column, share, `${seed}:${Math.floor(rowIndex / size)}`)[rowIndex % size];
    const code = codes?.get(value);
    return codes === undefined || (code !== undefined && fitting([code], property).length > 0)
        ? (code ?? value)
        : undefined;
}
