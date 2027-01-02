import { codeTexts, isNameForm, textFieldOf } from '../schema/code-texts.js';
import { relationshipEndNames, suppliersFirst } from '../schema/relationships.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import { valueLists } from '../schema/value-lists.js';
import type { ValueList, ValueListTupleMember } from '../schema/value-lists.js';
import type { ExistingMockData, JsonValue, MockDataRow, SyntheticCoherenceRule } from '../types.js';
import { generatedRowFlags } from './authored.js';
import { suppliedContainedRows } from './containment.js';
import { codeDomains, fittedText } from './code-texts.js';
import { coherencePropertyNames } from './coherence.js';
import { propertyValueIsValid } from './constraints.js';
import { protectedPropertyNames, sameValue } from './rows.js';
import { memberAgrees, memberValue, resolveValueListContext } from './value-list-context.js';
import { stringFacets } from '../spec/facets.js';
import { standardFallbackValue } from '../spec/standard-mockserver.js';
import { semanticPropertyKey } from '../semantics/classifier.js';
import { undoChangesBreakingFinalChecks } from './final-checks.js';
import { adoptCompatibleTuples } from './tuple-domain.js';
import { semanticValueIsValid } from './semantic-plan.js';
import { fieldCode } from '../semantics/code-shape.js';
import { sha256Uint32 } from '../hash.js';
import { semanticRules } from '../semantics/rule-store.js';
import { semanticRoleDefinition } from '../semantics/role-registry.js';

/** The rows after the fallback and how many cells it filled. */
export interface StandardFallbackResult {
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    filled: number;
    /** Filled cells by `EntitySet.Property`. */
    filledByField: ReadonlyMap<string, number>;
}

/** A value list of an owner property, with the owner fields its value-help rows determine. */
interface OwnedValueList {
    entity: SchemaEntity;
    collection: string;
    members: ReadonlyArray<ValueListTupleMember>;
    /** The members that are the owner's code and the text of that code; undefined when the value help names none. */
    named: Readonly<{ code: ValueListTupleMember; text: ValueListTupleMember }> | undefined;
    constants: ReadonlyArray<Readonly<{ valueListProperty: string; constant: JsonValue }>>;
    /** Owner fields another value list of the same entity set also determines. */
    shared: ReadonlySet<string>;
}

/** Whether a value fits a field: its constraints and its planned role's format. */
type FallbackFit = (entity: SchemaEntity, property: SchemaProperty, value: JsonValue) => boolean;

/** The texts of the codes of the service, which every entity shows alike; completed as cells are filled. */
interface ServiceTexts {
    /** The key of the code of a row, or undefined when the row holds none. */
    keyOf: (entity: SchemaEntity, code: string, row: MockDataRow) => string | undefined;
    byCode: Map<string, string>;
}

/** What filling the empty generated string cells of one entity reads, and the replacements it collects. */
interface EntityFallbackFill {
    entity: SchemaEntity;
    rows: ReadonlyArray<MockDataRow>;
    /** Whether each row was generated, not supplied. */
    generated: ReadonlyArray<boolean>;
    /** How many earlier rows of a contained entity the caller's containers hold; the new rows count on after them. */
    heldRows: number;
    /** The code field of each code text, by text field name. */
    codeOf: ReadonlyMap<string, string>;
    texts: ServiceTexts;
    fits: FallbackFit;
    /** The filled values by row index. */
    replacements: Map<number, Record<string, JsonValue>>;
}

/**
 * Fill a field's empty generated cells with the standard fallback. The text of a code is the one other generated rows
 * of the service give it, or else has the ordinal of the first row with the code. A field that identifies the row
 * (semantic key, alternate key) takes a value that makes the identifier the row's own, unless it is the text of a code
 * an earlier row holds.
 *
 * @param fill the entity being filled
 * @param property the fillable string field
 */
function fillPropertyFallbacks(fill: EntityFallbackFill, property: SchemaProperty): void {
    const { entity, rows, generated, fits, replacements, texts } = fill;
    const code = fill.codeOf.get(property.name);
    const identifiers = [entity.semanticKey ?? [], ...(entity.alternateKeys ?? [])].filter((names) =>
        names.includes(property.name)
    );
    // What identifies a row as filled so far, or with a candidate for the field.
    const identity = (index: number, candidate?: string): string[] =>
        identifiers.map((names) => {
            const row = { ...rows[index], ...replacements.get(index) };
            return JSON.stringify(
                names.map((name) => (name === property.name && candidate ? candidate : (row[name] ?? null)))
            );
        });
    const taken = new Set(rows.flatMap((_, index) => identity(index)));
    const keys = rows.map((row) => (code === undefined ? undefined : texts.keyOf(entity, code, row)));
    const firstRowOfCode = new Map<string | undefined, number>();
    keys.forEach((key, index) => firstRowOfCode.set(key, firstRowOfCode.get(key) ?? index));
    for (const [index, row] of rows.entries()) {
        if (!generated[index] || !isEmpty(row[property.name])) {
            continue;
        }
        const key = keys[index];
        const known = key === undefined ? undefined : texts.byCode.get(key);
        const first = code === undefined ? index : (firstRowOfCode.get(key) ?? index);
        const value =
            (known === undefined ? undefined : fittedText(property, known)) ??
            freeFallbackValue(
                entity,
                property,
                fill.heldRows + first,
                (candidate) => first === index && identity(index, candidate).some((identifier) => taken.has(identifier))
            );
        if (value !== undefined && fits(entity, property, value)) {
            replacements.set(index, { ...replacements.get(index), [property.name]: value });
            identity(index).forEach((identifier) => taken.add(identifier));
            if (key !== undefined && known === undefined) {
                texts.byCode.set(key, value);
            }
        }
    }
}

/**
 * The texts the generated rows of the service give its codes.
 *
 * @param graph service schema
 * @param resources the rows by resource
 * @param existingData the caller's existing rows
 * @returns the texts by code
 */
function serviceTexts(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>
): ServiceTexts {
    const domains = codeDomains(graph);
    const keyOf: ServiceTexts['keyOf'] = (entity, code, row) => {
        const field = semanticPropertyKey(entity.entitySetName, code);
        return isEmpty(row[code]) ? undefined : `${domains.get(field) ?? field}\u0000${JSON.stringify(row[code])}`;
    };
    const byCode = new Map<string, string>();
    for (const entity of graph.entities) {
        const rows = resources[entity.entitySetName] ?? [];
        const generated = generatedRowFlags(entity, rows, existingData);
        for (const {
            codes: [code],
            text
        } of codeTexts(entity)) {
            rows.forEach((row, index) => {
                const [key, value] = [keyOf(entity, code.name, row), row[text.name]];
                if (generated[index] && key !== undefined && typeof value === 'string' && !isEmpty(value)) {
                    byCode.set(key, byCode.get(key) ?? value);
                }
            });
        }
    }
    return { keyOf, byCode };
}

/**
 * Copy value-help values into owner rows until nothing changes. A value-help row may itself receive a copy, so
 * copying repeats; each pass only fills empty cells, so at most as many passes as lists are productive.
 *
 * @param graph service schema
 * @param lists the owned value lists
 * @param output the rows by resource, updated in place
 * @param existingData the caller's existing rows
 * @param fits whether a value fits a field
 */
function copyValueHelpFallbacks(
    graph: SchemaGraph,
    lists: ReadonlyArray<OwnedValueList>,
    output: Record<string, ReadonlyArray<MockDataRow>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    fits: FallbackFit
): void {
    for (let pass = 0; pass <= lists.length; pass++) {
        let copiedInPass = 0;
        for (const list of lists) {
            const rows = output[list.entity.entitySetName];
            if (rows === undefined) {
                continue;
            }
            const copied = copyFromValueHelp(graph, list, rows, output, existingData, fits);
            output[list.entity.entitySetName] = copied.rows;
            copiedInPass += copied.filled;
        }
        if (copiedInPass === 0) {
            break;
        }
    }
}

/**
 * As the last step, fill generated string cells no tier filled the way the standard mock server does
 * ({@link standardFallbackValue}). Code texts, value-list tuples, supplied rows, keys, enumerations and relationship
 * ends stay intact; a change that breaks a final check is undone ({@link undoChangesBreakingFinalChecks}).
 *
 * @param graph service schema
 * @param resources the final rows
 * @param existingData the caller's existing rows
 * @param roles planned semantic roles by field
 * @param coherence the coherence rules by entity set; the fields they govern keep the values the rules chose
 * @returns the rows and the number of filled cells
 */
export function applyStandardFallback(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    roles: Readonly<Record<string, string>>,
    coherence: Readonly<Record<string, readonly SyntheticCoherenceRule[]>> = {}
): StandardFallbackResult {
    const lists = ownedValueLists(graph);
    // Each round is checked on its own, so it undoes no value filled before: first the lists agree, then a text several
    // lists determine follows one of them, and what no value-help row determines gets a value of its own.
    const rounds = [lists, lists.map((list) => ({ ...list, shared: new Set<string>() })), []];
    const output = rounds.reduce(
        (rows, held) => fillRound(graph, held, rows, existingData, roles, coherence),
        resources
    );
    const filledByField = filledCells(resources, output);
    return {
        resources: output,
        filled: [...filledByField.values()].reduce((total, count) => total + count, 0),
        filledByField
    };
}

/**
 * Fill the empty generated string cells the value lists do not hold back, copy the values into the fields that read
 * them, and undo what breaks a final check.
 *
 * @param graph service schema
 * @param lists the owned value lists
 * @param resources the rows by resource
 * @param existingData the caller's existing rows
 * @param roles planned semantic roles by field
 * @param coherence the coherence rules by entity set
 * @returns the rows by resource
 */
function fillRound(
    graph: SchemaGraph,
    lists: ReadonlyArray<OwnedValueList>,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    roles: Readonly<Record<string, string>>,
    coherence: Readonly<Record<string, readonly SyntheticCoherenceRule[]>>
): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const held = heldPropertyNames(graph, lists);
    const fits = (entity: SchemaEntity, property: SchemaProperty, value: JsonValue): boolean => {
        const role = roles[semanticPropertyKey(entity.entitySetName, property.name)];
        return propertyValueIsValid(property, value) && (!role || semanticValueIsValid(role, property, value));
    };
    const output: Record<string, ReadonlyArray<MockDataRow>> = { ...resources };
    const texts = serviceTexts(graph, resources, existingData);
    for (const entity of suppliersFirst(graph)) {
        const rows = resources[entity.entitySetName];
        if (rows === undefined) {
            continue;
        }
        const excluded = held.get(entity.entitySetName) ?? new Set<string>();
        const governed = coherencePropertyNames(entity, coherence[entity.entitySetName] ?? ['temporal']);
        const entityFill: EntityFallbackFill = {
            entity,
            rows,
            generated: generatedRowFlags(entity, rows, existingData),
            heldRows: suppliedContainedRows(graph, entity.entitySetName, existingData).length,
            codeOf: new Map(codeTexts(entity).map(({ codes: [code], text }) => [text.name, code.name])),
            texts,
            fits,
            replacements: new Map<number, Record<string, JsonValue>>()
        };
        // An empty indicator already means "no"; a coherence-governed field keeps the rule's value.
        const fillable = entity.properties.filter(
            (property) =>
                property.primitiveType === 'string' &&
                !excluded.has(property.name) &&
                !governed.has(property.name) &&
                !holdsTruthValue(roles[semanticPropertyKey(entity.entitySetName, property.name)])
        );
        for (const property of fillable) {
            fillPropertyFallbacks(entityFill, property);
        }
        output[entity.entitySetName] = withReplacements(rows, entityFill.replacements);
    }
    copyValueHelpFallbacks(graph, lists, output, existingData, fits);
    // A filled text may take a row out of its value list, and value-list projection may end with a row outside of one, so
    // rows rejoin a tuple, also when nothing was filled, before what still fails is undone.
    const rejoined = adoptCompatibleTuples(graph, output, existingData, roles).resources;
    if (Object.entries(rejoined).every(([name, rows]) => rows === resources[name])) {
        return resources;
    }
    return undoChangesBreakingFinalChecks(graph, resources, rejoined, existingData, roles).resources;
}

/**
 * The cells that were empty before the fallback and hold a value after it, counted by field.
 *
 * @param before the rows before the fallback
 * @param after the rows after it
 * @returns the filled cells by `EntitySet.Property`
 */
function filledCells(
    before: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    after: Readonly<Record<string, ReadonlyArray<MockDataRow>>>
): ReadonlyMap<string, number> {
    const counts = new Map<string, number>();
    for (const [entitySetName, rows] of Object.entries(after)) {
        const previous = before[entitySetName];
        if (previous === undefined || previous === rows) {
            continue;
        }
        rows.forEach((row, index) => {
            for (const [name, value] of Object.entries(row)) {
                if (!isEmpty(value) && isEmpty(previous[index]?.[name])) {
                    const key = semanticPropertyKey(entitySetName, name);
                    counts.set(key, (counts.get(key) ?? 0) + 1);
                }
            }
        });
    }
    return counts;
}

/**
 * The value-help row an owner row copies its empty fields from: one that matches every member the row already holds.
 * When no row does, the text of the owner's code is still the one a row with that code shows.
 *
 * @param list the value list
 * @param rows the owner rows
 * @param index the owner row's position; rows start their search at successive value-help rows, so empty fields spread
 * over the list
 * @param empty the empty members of the row
 * @param candidates the value-help rows with the list's constants
 * @returns the row and the members it fills, or undefined when no row fills any
 */
function fillingRow(
    list: OwnedValueList,
    rows: ReadonlyArray<MockDataRow>,
    index: number,
    empty: ReadonlyArray<ValueListTupleMember>,
    candidates: ReadonlyArray<MockDataRow>
): { source: MockDataRow; fills: ReadonlyArray<ValueListTupleMember> } | undefined {
    const { members, named } = list;
    const row = rows[index];
    const holds = (member: ValueListTupleMember, candidate: MockDataRow): boolean =>
        memberAgrees(member, row[member.localProperty.name], candidate);
    const start = candidates.length === 0 ? 0 : index % candidates.length;
    const match = [...candidates.slice(start), ...candidates.slice(0, start)].find((candidate) =>
        members.every((member) => empty.includes(member) || holds(member, candidate))
    );
    if (match) {
        return { source: match, fills: empty };
    }
    if (!named || !empty.includes(named.text) || empty.includes(named.code)) {
        return undefined;
    }
    const namesake = candidates.find((candidate) => holds(named.code, candidate));
    return namesake && { source: namesake, fills: [named.text] };
}

/**
 * Copy empty owner string fields of a value list from the value-help row {@link fillingRow} finds for each row.
 *
 * @param graph service schema
 * @param list the value list
 * @param rows the owner rows
 * @param resources the rows so far, which include the value-help rows
 * @param existingData the caller's existing rows
 * @param fits whether a value fits a field's facets and planned role
 * @returns the owner rows and the number of copied cells
 */
function copyFromValueHelp(
    graph: SchemaGraph,
    list: OwnedValueList,
    rows: ReadonlyArray<MockDataRow>,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    fits: (entity: SchemaEntity, property: SchemaProperty, value: JsonValue) => boolean
): { rows: ReadonlyArray<MockDataRow>; filled: number } {
    const context = resolveValueListContext(graph, list.collection, resources, existingData);
    if (context.source === 'unavailable') {
        return { rows, filled: 0 };
    }
    const candidates = context.rows.filter((candidate) =>
        list.constants.every(({ valueListProperty, constant }) => sameValue(candidate[valueListProperty], constant))
    );
    const generated = generatedRowFlags(list.entity, rows, existingData);
    // A relationship end keeps the value relationship assignment chose, an empty reference included.
    const relationshipEnds = relationshipEndNames(graph, list.entity);
    const replacements = new Map<number, Record<string, JsonValue>>();
    let filled = 0;
    rows.forEach((row, index) => {
        const empty = list.members.filter(
            ({ localProperty }) =>
                localProperty.primitiveType === 'string' &&
                !list.shared.has(localProperty.name) &&
                !relationshipEnds.has(localProperty.name) &&
                isEmpty(row[localProperty.name])
        );
        const found = generated[index] && empty.length > 0 && fillingRow(list, rows, index, empty, candidates);
        if (!found) {
            return;
        }
        for (const member of found.fills) {
            const value = memberValue(member, found.source);
            if (value !== undefined && !isEmpty(value) && fits(list.entity, member.localProperty, value)) {
                replacements.set(index, { ...replacements.get(index), [member.localProperty.name]: value });
                filled += 1;
            }
        }
    });
    return { rows: withReplacements(rows, replacements), filled };
}

/**
 * The members of a value list that are the owner's code and the text of that code.
 *
 * @param list the value list
 * @param list.owner the owner field
 * @param list.members the members of its value list
 * @param list.valueHelp the value-help entity
 * @returns the two members, or undefined when the value help gives the code no text the owner's entity shows
 */
function namedCode({ owner, members, valueHelp }: ValueList): OwnedValueList['named'] {
    const code = members.find(({ localProperty }) => localProperty.name === owner.name);
    const column = valueHelp?.properties.find(({ name }) => name === code?.valueListProperty);
    const naming = valueHelp && column && textFieldOf(valueHelp, column);
    const text = naming && members.find(({ valueListProperty }) => valueListProperty === naming.name);
    return code && text && { code, text };
}

/**
 * The value lists of the service whose value-help rows determine owner fields.
 *
 * @param graph service schema
 * @returns the value lists
 */
function ownedValueLists(graph: SchemaGraph): ReadonlyArray<OwnedValueList> {
    const lists = valueLists(graph)
        .filter(({ parameters, members }) => parameters.length > 0 && members.length > 0)
        .map((list) => ({
            entity: list.entity,
            collection: list.collection,
            members: list.members,
            named: namedCode(list),
            constants: list.parameters.flatMap(({ valueListProperty, constant }) =>
                valueListProperty !== undefined && constant !== undefined ? [{ valueListProperty, constant }] : []
            )
        }));
    const listsPerMember = new Map<string, number>();
    for (const { entity, members } of lists) {
        for (const name of new Set(members.map(({ localProperty }) => localProperty.name))) {
            const key = `${entity.entitySetName}.${name}`;
            listsPerMember.set(key, (listsPerMember.get(key) ?? 0) + 1);
        }
    }
    return lists.map((list) => ({
        ...list,
        shared: new Set(
            list.members
                .map(({ localProperty }) => localProperty.name)
                .filter((name) => (listsPerMember.get(`${list.entity.entitySetName}.${name}`) ?? 0) > 1)
        )
    }));
}

/**
 * The properties per entity set the first fallback pass leaves alone: keys, enumerations, relationship ends,
 * value-list owner fields (copied by the second pass) and value-help columns an owner field cannot follow.
 *
 * @param graph service schema
 * @param lists the value lists of the service
 * @returns the held property names by entity set
 */
function heldPropertyNames(graph: SchemaGraph, lists: ReadonlyArray<OwnedValueList>): Map<string, Set<string>> {
    const held = new Map(graph.entities.map((entity) => [entity.entitySetName, protectedPropertyNames(graph, entity)]));
    const add = (entitySetName: string, name: string): void => {
        const names = held.get(entitySetName) ?? new Set<string>();
        names.add(name);
        held.set(entitySetName, names);
    };
    for (const { entity, collection, members, shared } of lists) {
        // A fixed owner field keeps its value, so a value-help column it reads must stay as it is.
        const ownerProtected = protectedPropertyNames(graph, entity);
        for (const member of members) {
            if (shared.has(member.localProperty.name)) {
                add(entity.entitySetName, member.localProperty.name);
                add(collection, member.valueListProperty);
            } else if (ownerProtected.has(member.localProperty.name)) {
                add(collection, member.valueListProperty);
            } else {
                add(entity.entitySetName, member.localProperty.name);
            }
        }
    }
    return held;
}

/**
 * The fallback value of one cell, or the next one in order that is not taken; its own value when all are, as in a
 * field of a few characters.
 *
 * @param entity the field's entity
 * @param property the string field
 * @param ordinal the zero-based ordinal of the value
 * @param isTaken whether another row holds what the value would make of this one
 * @returns the value, or undefined when not even a code fits
 */
function freeFallbackValue(
    entity: SchemaEntity,
    property: SchemaProperty,
    ordinal: number,
    isTaken: (candidate: string) => boolean
): string | undefined {
    const own = fallbackValue(entity, property, ordinal, 0);
    let value = own;
    // The codes start over after as many steps, those of a few characters sooner.
    for (let step = 1; value !== undefined && isTaken(value); step++) {
        value = fallbackValue(entity, property, ordinal, step);
        if (value === own || step === semanticRules().typedFloor.codeOrdinals) {
            return own;
        }
    }
    return value ?? own;
}

/**
 * The fallback value of one cell: the standard mock server's value when the whole field name fits, else a code of the
 * field's initials, which suits a short field better than a cut-off name (`Addr_0`). A field declared a digit
 * sequence or upper case holds such a code too, unless it is a text: a system keeps codes in that form, not words.
 *
 * @param entity the field's entity
 * @param property the string field
 * @param ordinal the zero-based ordinal of the value
 * @param step how many values after the ordinal's own
 * @returns the value, or undefined when not even a code fits
 */
function fallbackValue(
    entity: SchemaEntity,
    property: SchemaProperty,
    ordinal: number,
    step: number
): string | undefined {
    const { digits, upperCase } = stringFacets(property);
    const isText = isNameForm(property) || codeTexts(entity).some(({ text }) => text === property);
    const holdsCode = digits || (upperCase && !isText);
    const value = standardFallbackValue(property, ordinal + step);
    if (value?.startsWith(`${property.name}_`) && !holdsCode) {
        return upperCase ? value.toUpperCase() : value;
    }
    const hash = sha256Uint32(`${entity.entitySetName}:${property.name}:${ordinal}`);
    const code = fieldCode(property, hash + step);
    return code === '' ? undefined : code;
}

/**
 * Whether a planned role makes a string field a truth value, whose empty value means false.
 *
 * @param role the planned role, if any
 * @returns true for a role of the boolean family
 */
function holdsTruthValue(role: string | undefined): boolean {
    return role !== undefined && semanticRoleDefinition(role)?.family === 'boolean';
}

/**
 * Whether a cell holds no value.
 *
 * @param value the cell value
 * @returns true for null, undefined and the empty string
 */
function isEmpty(value: JsonValue | undefined): boolean {
    return value === null || value === undefined || value === '';
}

/**
 * The rows with the replaced cells, each changed row a new frozen object.
 *
 * @param rows the rows
 * @param replacements replaced cells by row index
 * @returns the same array when nothing changed
 */
function withReplacements(
    rows: ReadonlyArray<MockDataRow>,
    replacements: ReadonlyMap<number, Record<string, JsonValue>>
): ReadonlyArray<MockDataRow> {
    if (replacements.size === 0) {
        return rows;
    }
    return rows.map((row, index) => {
        const replacement = replacements.get(index);
        return replacement ? Object.freeze({ ...row, ...replacement }) : row;
    });
}
