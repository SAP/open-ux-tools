import { identifierTokens } from '../naming.js';
import { semanticRules } from '../semantics/rule-store.js';
import type { PrimitiveType, SchemaEntity, SchemaProperty } from './graph.js';

/** A field that holds the text of codes, and the codes of the row it names. */
export interface CodeText {
    text: SchemaProperty;
    /** At least one; the code with the best source for the text comes first. */
    codes: ReadonlyArray<SchemaProperty>;
}

/** The types a code is written in. */
const CODE_TYPES: ReadonlySet<PrimitiveType> = new Set<PrimitiveType>(['string', 'int', 'guid', 'bool']);

/** The compact name of each field, found once per field: every code is compared with every string of its entity. */
const compactNames = new WeakMap<SchemaProperty, string>();

/**
 * A field name as one lower-case run of letters and digits, so `Payment_Group` and `PaymentGroup` compare equal.
 *
 * @param property the field
 * @returns the compact name
 */
function compactName(property: SchemaProperty): string {
    const known = compactNames.get(property);
    const name = known ?? property.name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    if (known === undefined) {
        compactNames.set(property, name);
    }
    return name;
}

/**
 * Whether a field is a name form: its name has several words and the last is a text word (`ShelfName`,
 * `PaymentGroupText`), so it never holds a code. A one-word name (`Context`) is not.
 *
 * @param property the field
 * @returns true for a name form
 */
export function isNameForm(property: SchemaProperty): boolean {
    const words = identifierTokens(property.name, { lettersOnly: true });
    return words.length > 1 && semanticRules().codeTexts.textSuffixes.has(words.at(-1) ?? '');
}

/**
 * Whether a string sibling holds a code's text by name: the code's name followed by one text word, with room
 * for more than the code.
 *
 * @param code candidate code
 * @param text candidate text
 * @returns true when the sibling is the code's text
 */
function isTextSibling(code: SchemaProperty, text: SchemaProperty): boolean {
    const codeName = compactName(code);
    const textName = compactName(text);
    return (
        textName.startsWith(codeName) &&
        semanticRules().codeTexts.textSuffixes.has(textName.slice(codeName.length)) &&
        (text.maxLength === undefined || code.maxLength === undefined || text.maxLength > code.maxLength)
    );
}

/** The texts of the codes of an entity, and the text field each code shows. */
interface EntityTexts {
    texts: ReadonlyArray<CodeText>;
    shown: ReadonlyMap<SchemaProperty, SchemaProperty>;
}

const textsOf = new WeakMap<SchemaEntity, EntityTexts>();

/**
 * How good a source a code is for the text it shows: its value list may name it, and a text is named after its code.
 *
 * @param code the code
 * @param text the text field it shows
 * @returns the rank, higher for a better source
 */
function sourceRank(code: SchemaProperty, text: SchemaProperty): number {
    return (code.links?.valueListCollection === undefined ? 0 : 2) + (isTextSibling(code, text) ? 1 : 0);
}

/**
 * Resolve the texts of an entity's codes, once per entity.
 *
 * @param entity the entity
 * @returns the texts with their codes, and the text field by code
 */
function entityTexts(entity: SchemaEntity): EntityTexts {
    const known = textsOf.get(entity);
    if (known) {
        return known;
    }
    const strings = entity.properties.filter(({ primitiveType }) => primitiveType === 'string');
    const byName = new Map(strings.map((property) => [property.name, property]));
    const shown = new Map<SchemaProperty, SchemaProperty>();
    const codesOf = new Map<SchemaProperty, SchemaProperty[]>();
    for (const code of entity.properties) {
        const linked = code.links?.text === undefined ? undefined : byName.get(code.links.text);
        const sibling =
            code.primitiveType !== 'string' || isNameForm(code)
                ? undefined
                : strings.find((candidate) => candidate !== code && isTextSibling(code, candidate));
        const text = CODE_TYPES.has(code.primitiveType) ? (linked ?? sibling) : undefined;
        if (text && text !== code && !text.isKey) {
            shown.set(code, text);
            codesOf.set(text, [...(codesOf.get(text) ?? []), code]);
        }
    }
    const texts = [...codesOf].map(([text, codes]) => ({
        text,
        codes: codes.toSorted((left, right) => sourceRank(right, text) - sourceRank(left, text))
    }));
    const resolved = Object.freeze({ texts: Object.freeze(texts), shown });
    textsOf.set(entity, resolved);
    return resolved;
}

/**
 * The fields of an entity that hold the text of a code: the string field a `Common.Text` or `sap:text` annotation of the
 * code names, or else a string sibling named as the string code followed by a text word. This is the only place that says
 * so. Several codes may show one text, which then names all of them.
 *
 * @param entity the entity
 * @returns the texts with their codes, in the order of the first codes
 */
export function codeTexts(entity: SchemaEntity): ReadonlyArray<CodeText> {
    return entityTexts(entity).texts;
}

/**
 * The field that shows the text of a code.
 *
 * @param entity the code's entity
 * @param code the code
 * @returns the text field, or undefined when the code shows none
 */
export function textFieldOf(entity: SchemaEntity, code: SchemaProperty): SchemaProperty | undefined {
    return entityTexts(entity).shown.get(code);
}
