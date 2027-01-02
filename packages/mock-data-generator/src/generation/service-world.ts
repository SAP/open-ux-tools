import type {
    ExistingMockData,
    JsonValue,
    MockDataRow,
    SemanticClassification,
    MockDataGeneratorDiagnostic,
    SyntheticCoherenceRule,
    SyntheticSampleDataset
} from '../types.js';
import type {
    SchemaEntity,
    SchemaGraph,
    SchemaProperty,
    SchemaRelationship,
    SchemaValueListParameter
} from '../schema/graph.js';
import { codeTexts, isNameForm } from '../schema/code-texts.js';
import { valueListsOf, valueListsReading } from '../schema/value-lists.js';
import type { ValueListTupleMember } from '../schema/value-lists.js';
import { applySemanticCoherence } from './coherence.js';
import { codeNames } from './code-texts.js';
import type { CodeNames, DrawValue } from './code-texts.js';
import { anchorRowContext } from './row-context.js';
import { alignPeriods } from './period-alignment.js';
import { alignRecordRows } from './record-rows.js';
import { propertyValueIsValid } from './constraints.js';
import { generationRelationships, relationshipEndNames, suppliersFirst } from '../schema/relationships.js';
import { generatedRowFlags, mergedRows, restoreSuppliedRows } from './authored.js';
import { semanticPropertyKey } from '../semantics/classifier.js';
import { semanticRoleHasFormat, semanticRoleIsStandardCode } from '../semantics/role-registry.js';
import { semanticValueIsValid } from './semantic-plan.js';
import { repeatSemanticKeys } from './referenced-values.js';
import { valueListedProperties } from './tuple-domain.js';
import {
    holdsConstants,
    leavesTextOpen,
    memberAgrees,
    memberValue,
    readMembers,
    resolveValueListContext
} from './value-list-context.js';
import { sharingComponent, solveTupleChoice } from './tuple-solver.js';
import {
    followListedDates,
    inferredCoherenceRules,
    reconcileTemporalPlan,
    validateTemporalPlan
} from './temporal-plan.js';
import type { TemporalConstraint } from './temporal-plan.js';
import { DEFAULT_DATE_WINDOW, type DateWindow } from '../date-window.js';
import { compareCodePoints } from '../ordering.js';
import { DRAFT_KEY_PROPERTY_NAMES } from '../spec/draft.js';
import { keepsFacets } from '../spec/facets.js';
import { MAX_ROWS_PER_ENTITY } from '../limits.js';
import { identifierTokens } from '../naming.js';
import { identifierForm, lastDigitRun, renumbered } from './identifier-form.js';
import {
    freezeRows,
    keySignature,
    pushUniqueDiagnostic,
    refersToNothing,
    sameValue,
    tupleFixedPropertyNames
} from './rows.js';
import { coherenceFixedNames } from './key-identity.js';
import { siblingOffsets } from './sibling-references.js';

/** Recomputes format-provider companions (currency, country, code-list columns) from the codes; keeps row order. */
type CompanionRefresh = (
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>
) => Readonly<Record<string, ReadonlyArray<MockDataRow>>>;

/**
 * The singular of a plural token (`ies` to `y`, a trailing `s` dropped, `children` to `child`); `has` and `ss` words
 * are kept.
 *
 * @param token a lower-case word
 * @returns the singular form
 */
function singular(token: string): string {
    if (token === 'has') {
        return token;
    }
    if (token === 'children') {
        return 'child';
    }
    if (token.endsWith('ies') && token.length > 3) {
        return `${token.slice(0, -3)}y`;
    }
    return token.endsWith('s') && !token.endsWith('ss') && token.length > 1 ? token.slice(0, -1) : token;
}

/**
 * The words of an identifier or label, each in singular form.
 *
 * @param value the identifier or label
 * @returns the singular tokens in order
 */
function rawTokens(value: string): ReadonlyArray<string> {
    return identifierTokens(value).map(singular);
}

/**
 * The distinct singular words of an identifier or label, without the count and presence words `number`, `count`, `of`,
 * `has` and `is`.
 *
 * @param value the identifier or label
 * @returns the set of descriptive tokens
 */
function tokens(value: string): ReadonlySet<string> {
    return new Set(rawTokens(value).filter((token) => !['number', 'count', 'of', 'has', 'is'].includes(token)));
}

/** A generated value help that the protected tuples of its owner rows extend, and how. */
interface ValueListDomainExtension {
    /** The value-help rows, extended in place. */
    domain: Array<Record<string, JsonValue>>;
    targetEntity: SchemaEntity;
    /** The value list's parameters, whose constants an added row holds. */
    parameters: ReadonlyArray<SchemaValueListParameter>;
    /** The owner fields the value list determines. */
    members: ReadonlyArray<ValueListTupleMember>;
    /** Whether an owner field's value must be kept, so the value help must hold it. */
    isProtected: (property: SchemaProperty) => boolean;
    classifications: ReadonlyMap<string, SemanticClassification>;
    maxRows: number;
    /** Whether the domain's descriptive values were verified for their codes. */
    relevanceVerifiedDomain: boolean;
    keepsOwnLinks: OwnLinksCheck;
    /** Receives the fields each added row holds for its owner (see {@link ProjectionState.assignedFields}). */
    assignedFields: AssignedFields;
    names: CodeNames;
    reportConflict: () => void;
}

/** The fields of added value-help rows that hold an owner's or a constant's value, by row. */
type AssignedFields = WeakMap<object, ReadonlySet<string>>;

/** Whether the references and value lists of a new value-help row allow the values it holds for its owner. */
type OwnLinksCheck = (row: MockDataRow, held: ReadonlySet<string>) => boolean;

/** Tries at most this many numbers for a new semantic-key value of one form. */
const MAX_SEMANTIC_KEY_RENUMBERINGS = 10_000;

/**
 * Give a new value-help row a semantic key no row of the value help has: its last semantic-key member that no owner
 * fixes takes the next unused number in the form of its value (`S259` becomes `S269` after `S268`). A semantic key
 * identifies one row, so a copied row may not repeat it; one with a member not decided yet, as a text may be, identifies
 * none.
 *
 * @param targetEntity the value-help entity
 * @param clone the new value-help row, updated in place
 * @param domain the value-help rows
 * @param fixed the value-help fields whose value an owner or constant fixes
 * @returns false when the semantic key repeats and no member can take a new value
 */
function keepSemanticKeyUnique(
    targetEntity: SchemaEntity,
    clone: Record<string, JsonValue>,
    domain: ReadonlyArray<MockDataRow>,
    fixed: ReadonlySet<string>
): boolean {
    const semanticKey = targetEntity.semanticKey ?? [];
    if (semanticKey.length === 0) {
        return true;
    }
    const tuple = (row: MockDataRow): string => JSON.stringify(semanticKey.map((name) => row[name] ?? null));
    const used = new Set(domain.map(tuple));
    const undecided = semanticKey.some((name) => sameValue(clone[name] ?? '', ''));
    if (undecided || !used.has(tuple(clone))) {
        return true;
    }
    const member = [...semanticKey]
        .reverse()
        .map((name) => targetEntity.properties.find((property) => property.name === name))
        .find(
            (property): property is SchemaProperty =>
                property !== undefined &&
                !fixed.has(property.name) &&
                property.primitiveType === 'string' &&
                typeof clone[property.name] === 'string' &&
                lastDigitRun(String(clone[property.name])) !== undefined
        );
    if (!member) {
        return false;
    }
    const value = String(clone[member.name]);
    const form = identifierForm(value);
    const numbers = domain
        .map((row) => row[member.name])
        .filter((candidate): candidate is string => typeof candidate === 'string' && identifierForm(candidate) === form)
        .map((candidate) => {
            const run = lastDigitRun(candidate);
            return run ? BigInt(candidate.slice(run.start, run.end)) : 0n;
        });
    let next = numbers.reduce((maximum, number) => (number > maximum ? number : maximum), 0n);
    for (let attempt = 0; attempt < MAX_SEMANTIC_KEY_RENUMBERINGS; attempt += 1) {
        next += 1n;
        const candidate = renumbered(value, next);
        const row = { ...clone, [member.name]: candidate };
        if (propertyValueIsValid(member, candidate) && !used.has(tuple(row))) {
            clone[member.name] = candidate;
            return true;
        }
    }
    return false;
}

/**
 * Give a new value-help row a primary key no row of the value help has, when the key it copied repeats: its last
 * key member that no owner fixes takes the next unused number, an integer as it is and a string in the form of its
 * value (`M009` becomes `M011` after `M010`).
 *
 * @param targetEntity the value-help entity
 * @param clone the new value-help row, updated in place
 * @param fixed the value-help fields whose value an owner or constant fixes
 * @param keys the key signature of a row and the signatures the value help holds
 * @param keys.signature the key signature of a row
 * @param keys.signatures the signatures the value help holds
 * @param domain the value-help rows
 * @returns false when the key repeats and no member can take a new value
 */
function keepPrimaryKeyUnique(
    targetEntity: SchemaEntity,
    clone: Record<string, JsonValue>,
    fixed: ReadonlySet<string>,
    keys: { signature: (row: MockDataRow) => string; signatures: ReadonlySet<string> },
    domain: ReadonlyArray<MockDataRow>
): boolean {
    if (!keys.signatures.has(keys.signature(clone))) {
        return true;
    }
    const member = targetEntity.properties
        .filter(({ isKey, name }) => isKey && !fixed.has(name))
        .reverse()
        .find(
            (property) =>
                (property.primitiveType === 'int' && typeof clone[property.name] === 'number') ||
                (property.primitiveType === 'string' &&
                    typeof clone[property.name] === 'string' &&
                    lastDigitRun(String(clone[property.name])) !== undefined)
        );
    if (!member) {
        return false;
    }
    const value = clone[member.name];
    const form = typeof value === 'string' ? identifierForm(value) : undefined;
    const numbers = domain
        .map((row) => row[member.name])
        .flatMap((candidate) => {
            if (typeof candidate === 'number' && form === undefined) {
                return [BigInt(Math.trunc(candidate))];
            }
            const run =
                typeof candidate === 'string' && identifierForm(candidate) === form
                    ? lastDigitRun(candidate)
                    : undefined;
            return run && typeof candidate === 'string' ? [BigInt(candidate.slice(run.start, run.end))] : [];
        });
    let next = numbers.reduce((maximum, number) => (number > maximum ? number : maximum), 0n);
    for (let attempt = 0; attempt < MAX_SEMANTIC_KEY_RENUMBERINGS; attempt += 1) {
        next += 1n;
        const candidate = typeof value === 'string' ? renumbered(value, next) : Number(next);
        const row = { ...clone, [member.name]: candidate };
        if (propertyValueIsValid(member, candidate) && !keys.signatures.has(keys.signature(row))) {
            clone[member.name] = candidate;
            return true;
        }
    }
    return false;
}

/** One value-help field and the value an owner row assigns to it. */
interface AssignedValue {
    property: string;
    value: JsonValue | undefined;
}

/**
 * Whether one value-help row can hold the assigned values: each is valid for its field, and no field takes two
 * different ones (a value list may map two owner fields to one column).
 *
 * @param values the assigned values
 * @param properties the value-help properties by name
 * @returns true when a row can hold all of them
 */
function oneRowCanHold(values: ReadonlyArray<AssignedValue>, properties: ReadonlyMap<string, SchemaProperty>): boolean {
    const held = new Map(values.map(({ property, value }) => [property, value]));
    return values.every(({ property, value }) => {
        const target = properties.get(property);
        return (
            value !== undefined &&
            target !== undefined &&
            propertyValueIsValid(target, value) &&
            sameValue(held.get(property), value)
        );
    });
}

/**
 * Extend a generated value help with the protected owner tuples it lacks; a tuple that cannot be added is
 * reported as a conflict.
 *
 * @param ownerRows the generated owner rows
 * @param extension the value help and how it may grow
 * @returns true when a row was added
 */
function extendGeneratedValueListDomain(
    ownerRows: ReadonlyArray<MockDataRow>,
    extension: ValueListDomainExtension
): boolean {
    const { domain, targetEntity, members, isProtected } = extension;
    const targetProperties = new Map(targetEntity.properties.map((property) => [property.name, property]));
    const columns = members.flatMap(({ direction, localProperty, valueListProperty, display }) =>
        !display && targetProperties.has(valueListProperty)
            ? [{ direction, local: localProperty, property: valueListProperty }]
            : []
    );
    const kept = columns.filter(({ direction, local }) => direction !== 'Out' && isProtected(local));
    // A field holds one value, so a row added for it holds that value in every column the field maps to.
    const assignments = columns.filter(({ local }) => kept.some((column) => column.local === local));
    if (assignments.length === 0 || domain.length === 0) {
        return false;
    }
    const keys = targetEntity.properties.filter(({ isKey }) => isKey);
    const signature = (row: MockDataRow): string => keySignature(keys, row);
    const signatures = new Set(domain.map(signature));
    let changed = false;
    for (const [rowIndex, ownerRow] of ownerRows.entries()) {
        const values: AssignedValue[] = assignments.map(({ local, property }) => ({
            property,
            value: ownerRow[local.name]
        }));
        if (
            !oneRowCanHold(values, targetProperties) ||
            domain.some((candidate) => values.every(({ property, value }) => sameValue(candidate[property], value)))
        ) {
            continue;
        }
        // A verified text belongs to its original code; pairing it with a new code would be unverified,
        // so report a conflict (as for a full domain) instead of failing the service.
        if (
            (extension.relevanceVerifiedDomain &&
                values.some(({ property }) => targetProperties.get(property)?.links?.text)) ||
            domain.length >= extension.maxRows
        ) {
            extension.reportConflict();
            continue;
        }
        if (addAssignedTuple(extension, values, rowIndex, { signature, signatures })) {
            changed = true;
        } else {
            extension.reportConflict();
        }
    }
    return changed;
}

/**
 * Add a value-help row holding the assigned values: the first copy of an existing row, from the owner row's
 * position on, that is valid, takes a new key when the copied one repeats, and keeps its own links.
 *
 * @param extension the value help and how it may grow
 * @param values the values the owner row assigns
 * @param rowIndex the owner row, which picks the first row to copy
 * @param keys the key signature of a row and the signatures the value help holds, extended in place
 * @param keys.signature the key signature of a row
 * @param keys.signatures the signatures the value help holds
 * @returns true when a row was added
 */
function addAssignedTuple(
    extension: ValueListDomainExtension,
    values: ReadonlyArray<AssignedValue>,
    rowIndex: number,
    keys: { signature: (row: MockDataRow) => string; signatures: Set<string> }
): boolean {
    const { domain, targetEntity, classifications, parameters } = extension;
    // The list's constants restrict which of its rows an owner may hold, so a row added for an owner holds them.
    const constants = parameters.flatMap(({ valueListProperty, constant }) =>
        valueListProperty !== undefined && constant !== undefined
            ? [{ property: valueListProperty, value: constant }]
            : []
    );
    for (let offset = 0; offset < domain.length; offset += 1) {
        const base = domain[(rowIndex + offset) % domain.length];
        const clone: Record<string, JsonValue> = { ...base };
        [...constants, ...values].forEach(({ property, value }) => {
            clone[property] = value as JsonValue;
        });
        const fixed = new Set([...constants, ...values].map(({ property }) => property));
        if (
            !keepSemanticKeyUnique(targetEntity, clone, domain, fixed) ||
            !keepPrimaryKeyUnique(targetEntity, clone, fixed, keys, domain)
        ) {
            continue;
        }
        extension.names.nameAddedRow({
            entity: targetEntity,
            row: clone,
            copied: base,
            position: domain.length,
            fixed
        });
        const cloneSignature = keys.signature(clone);
        if (
            !keys.signatures.has(cloneSignature) &&
            valueHelpRowIsValid(targetEntity, clone, classifications) &&
            extension.keepsOwnLinks(clone, fixed)
        ) {
            domain.push(clone);
            keys.signatures.add(cloneSignature);
            extension.assignedFields.set(clone, fixed);
            return true;
        }
    }
    return false;
}

/**
 * A projected owner field: its tuple value and the value list that bound it. Only that list may change it;
 * other lists sharing the field must agree with it.
 */
interface ProjectedBinding {
    value: JsonValue;
    owner: string;
}

/**
 * Whether members that fill the same owner field carry the same value from a value-help row.
 *
 * @param members tuple members
 * @param candidate value-help row
 * @returns true when no owner field would receive two different values
 */
function membersAgree(members: ReadonlyArray<ValueListTupleMember>, candidate: MockDataRow): boolean {
    const values = new Map<string, JsonValue | undefined>();
    return members.every((member) => {
        if (leavesTextOpen(member, candidate)) {
            return true;
        }
        const value = memberValue(member, candidate);
        const name = member.localProperty.name;
        if (!values.has(name)) {
            values.set(name, value);
            return true;
        }
        return sameValue(values.get(name), value);
    });
}

/** Inputs for adding one value-help row that an owner row can be a member of. */
interface RowExtension {
    ownerRow: MockDataRow;
    rowIndex: number;
    domain: Array<Record<string, JsonValue>>;
    targetEntity: SchemaEntity;
    parameters: ReadonlyArray<SchemaValueListParameter>;
    members: ReadonlyArray<ValueListTupleMember>;
    fixedValue: (member: ValueListTupleMember) => JsonValue | undefined;
    /** Whether a value is valid for an owner field: facets and the field's planned semantic role. */
    fits: (local: SchemaProperty, value: JsonValue | undefined) => boolean;
    classifications: ReadonlyMap<string, SemanticClassification>;
    maxRows: number;
    keepsOwnLinks: OwnLinksCheck;
    /** Receives the fields the added row holds for its owner (see {@link ProjectionState.assignedFields}). */
    assignedFields: AssignedFields;
    names: CodeNames;
}

/**
 * Whether a new value-help row is valid for every property of the value-help entity, its facets and its planned role.
 *
 * @param targetEntity value-help entity
 * @param row the new value-help row
 * @param classifications planned semantic roles by `EntitySet.Property`
 * @returns true when every property is present and valid
 */
function valueHelpRowIsValid(
    targetEntity: SchemaEntity,
    row: MockDataRow,
    classifications: ReadonlyMap<string, SemanticClassification>
): boolean {
    return targetEntity.properties.every((property) => {
        const role = classifications.get(semanticPropertyKey(targetEntity.entitySetName, property.name))?.role;
        const value = row[property.name];
        return (
            Object.hasOwn(row, property.name) &&
            propertyValueIsValid(property, value) &&
            (typeof value !== 'string' || keepsFacets(property, value)) &&
            (!role || role === 'unknown' || semanticValueIsValid(role, property, value))
        );
    });
}

/**
 * Whether a new value-help row gives every owner field one value that fits it and keeps its fixed value.
 *
 * @param groups tuple members grouped by the owner field they fill
 * @param row the new value-help row
 * @param fixedValue the value an owner field must keep, if any
 * @param fits whether a value is valid for an owner field
 * @returns true when the owner row can adopt the value-help row unchanged
 */
function cloneFitsOwner(
    groups: ReadonlyArray<ReadonlyArray<ValueListTupleMember>>,
    row: MockDataRow,
    fixedValue: (member: ValueListTupleMember) => JsonValue | undefined,
    fits: (local: SchemaProperty, value: JsonValue | undefined) => boolean
): boolean {
    return groups.every((group) => {
        const value = memberValue(group[0], row);
        const fixed = fixedValue(group[0]);
        return (
            value !== undefined &&
            fits(group[0].localProperty, value) &&
            group.every((member) => sameValue(memberValue(member, row), value)) &&
            (fixed === undefined || sameValue(value, fixed))
        );
    });
}

/** The members of a value list grouped by owner field, and the values the owner row fixes or offers for them. */
interface OwnerTupleGroups {
    groups: ReadonlyArray<ReadonlyArray<ValueListTupleMember>>;
    /** The value an owner field must keep, if any. */
    fixedValue: (member: ValueListTupleMember) => JsonValue | undefined;
    /** Whether a value is valid for an owner field. */
    fits: (local: SchemaProperty, value: JsonValue | undefined) => boolean;
    /** The owner row's own value of a group's field, when it fits the field. */
    ownerValue: (group: ReadonlyArray<ValueListTupleMember>) => JsonValue | undefined;
}

/**
 * Write one value into every value-help field a group of members fills.
 *
 * @param clone the new value-help row
 * @param group members that fill one owner field
 * @param value the value
 */
function assignGroupValue(
    clone: Record<string, JsonValue>,
    group: ReadonlyArray<ValueListTupleMember>,
    value: JsonValue
): void {
    group.forEach(({ valueListProperty }) => {
        clone[valueListProperty] = value;
    });
}

/**
 * Give every owner field of a new value-help row one value: the fixed value, else the copied row's when it
 * fits, else the owner row's.
 *
 * @param clone the new value-help row, updated in place
 * @param tuple the member groups and their values
 * @returns false when a field can take none of them
 */
function completeOwnerGroups(clone: Record<string, JsonValue>, tuple: OwnerTupleGroups): boolean {
    const { groups, fixedValue, fits, ownerValue } = tuple;
    for (const group of groups) {
        const fixed = fixedValue(group[0]);
        const values = group.map((member) => memberValue(member, clone));
        const representable =
            values[0] !== undefined &&
            fits(group[0].localProperty, values[0]) &&
            values.every((value) => sameValue(value, values[0]));
        const value = fixed ?? (representable ? undefined : ownerValue(group));
        if (fixed === undefined && !representable && value === undefined) {
            return false;
        }
        if (value !== undefined) {
            assignGroupValue(clone, group, value);
        }
    }
    return true;
}

/**
 * Give a new value-help row whose key repeats an existing row the owner row's values for its unfixed key fields.
 *
 * @param clone the new value-help row, updated in place
 * @param tuple the member groups and their values
 * @param targetProperties the value-help fields by name
 */
function keepOwnerKeyValues(
    clone: Record<string, JsonValue>,
    tuple: OwnerTupleGroups,
    targetProperties: ReadonlyMap<string, SchemaProperty>
): void {
    for (const group of tuple.groups) {
        const value = tuple.ownerValue(group);
        if (
            value !== undefined &&
            tuple.fixedValue(group[0]) === undefined &&
            group.some(({ display, valueListProperty }) => !display && targetProperties.get(valueListProperty)?.isKey)
        ) {
            assignGroupValue(clone, group, value);
        }
    }
}

/**
 * Add a generated value-help row carrying an owner row's fixed context, so the owner can be a tuple member
 * without rewriting it. The clone is added only when valid, uniquely keyed and within capacity.
 *
 * @param extension owner row, domain and constraints
 * @returns the added value-help row, or undefined when no valid row can be added
 */
function extendValueListForRow(extension: RowExtension): Record<string, JsonValue> | undefined {
    const { ownerRow, rowIndex, domain, targetEntity, parameters, members, fixedValue, fits } = extension;
    if (domain.length === 0 || domain.length >= extension.maxRows) {
        return undefined;
    }
    const targetProperties = new Map(targetEntity.properties.map((property) => [property.name, property]));
    // Only columns the value-help entity declares can be carried by a new row.
    if (
        members.some(({ valueListProperty }) => !targetProperties.has(valueListProperty)) ||
        parameters.some(
            ({ constant, valueListProperty }) =>
                constant !== undefined && (!valueListProperty || !targetProperties.has(valueListProperty))
        )
    ) {
        return undefined;
    }
    const keys = targetEntity.properties.filter(({ isKey }) => isKey);
    const signature = (row: MockDataRow): string => keySignature(keys, row);
    const signatures = new Set(domain.map(signature));
    // Members that fill the same owner field are set together.
    const groups = [...new Set(members.map(({ localProperty }) => localProperty.name))].map((name) =>
        members.filter(({ localProperty }) => localProperty.name === name)
    );
    const ownerValue = (group: ReadonlyArray<ValueListTupleMember>): JsonValue | undefined => {
        const local = group[0].localProperty;
        const value = ownerRow[local.name];
        return value !== undefined && fits(local, value) ? value : undefined;
    };
    const tuple: OwnerTupleGroups = { groups, fixedValue, fits, ownerValue };
    for (let offset = 0; offset < domain.length; offset += 1) {
        const copied = domain[(rowIndex + offset) % domain.length];
        const clone: Record<string, JsonValue> = { ...copied };
        parameters.forEach(({ constant, valueListProperty }) => {
            if (constant !== undefined && valueListProperty) {
                clone[valueListProperty] = constant;
            }
        });
        if (!completeOwnerGroups(clone, tuple)) {
            continue;
        }
        if (signatures.has(signature(clone))) {
            keepOwnerKeyValues(clone, tuple, targetProperties);
        }
        const fixedFields = new Set([
            ...parameters.flatMap(({ constant, valueListProperty }) =>
                constant !== undefined && valueListProperty ? [valueListProperty] : []
            ),
            ...groups.flatMap((group) =>
                fixedValue(group[0]) === undefined ? [] : group.map(({ valueListProperty }) => valueListProperty)
            )
        ]);
        if (!keepSemanticKeyUnique(targetEntity, clone, domain, fixedFields)) {
            continue;
        }
        extension.names.nameAddedRow({
            entity: targetEntity,
            row: clone,
            copied,
            position: domain.length,
            fixed: fixedFields,
            accepts: (field, value) =>
                members.every(
                    ({ valueListProperty, localProperty }) =>
                        valueListProperty !== field.name || fits(localProperty, value)
                )
        });
        if (
            valueHelpRowIsValid(targetEntity, clone, extension.classifications) &&
            cloneFitsOwner(groups, clone, fixedValue, fits) &&
            !signatures.has(signature(clone)) &&
            extension.keepsOwnLinks(clone, fixedFields)
        ) {
            domain.push(clone);
            extension.assignedFields.set(clone, fixedFields);
            return clone;
        }
    }
    return undefined;
}

/** A value list of an owner entity as projection sees it. */
interface ProjectionList {
    collection: string;
    parameters: ReadonlyArray<SchemaValueListParameter>;
    /** `EntitySet.Property` of the owner property. */
    target: string;
    members: ReadonlyArray<ValueListTupleMember>;
    /** How far the owner rows start into the value-help rows (see {@link siblingOffsets}). */
    offset: number;
}

/** Owner-row operations that joint solving needs from projection. */
interface JointSolvingContext {
    /** Current value-help rows of a list, or undefined when its context is unavailable. */
    domain: (list: ProjectionList) => ReadonlyArray<MockDataRow> | undefined;
    /** Whether the owner row could adopt the value-help row on its own. */
    adoptable: (list: ProjectionList, row: MockDataRow, candidate: MockDataRow) => boolean;
    /** Write a chosen tuple into the owner row; returns true when the row changed. */
    adopt: (
        rowIndex: number,
        row: Record<string, JsonValue>,
        list: ProjectionList,
        selected: MockDataRow,
        jointOwners: ReadonlyMap<string, string>
    ) => boolean;
}

/**
 * Solve rows whose value lists failed individually by choosing one tuple per connected list at once (see
 * solveTupleChoice); each field is then owned by the first connected list that determines it.
 *
 * @param failedRows failure message per value list, by owner row index
 * @param rows owner rows (mutated)
 * @param lists value lists of the owner entity
 * @param context domain lookup, adoptability and adoption
 * @returns whether any row changed, and the failures that remain
 */
function solveFailedRowsJointly(
    failedRows: ReadonlyMap<number, ReadonlyMap<string, string>>,
    rows: Array<Record<string, JsonValue>>,
    lists: ReadonlyArray<ProjectionList>,
    context: JointSolvingContext
): { changed: boolean; unresolved: ReadonlyArray<readonly [string, string]> } {
    let changed = false;
    const unresolvedFailures: Array<readonly [string, string]> = [];
    for (const [rowIndex, failures] of failedRows) {
        const outcome = solveRowJointly(rowIndex, rows[rowIndex], failures, lists, context);
        if (outcome.changed) {
            changed = true;
        }
        outcome.unresolved.forEach((message, target) => unresolvedFailures.push([target, message]));
    }
    return { changed, unresolved: unresolvedFailures };
}

/**
 * The value list that first determines each owner field of a connected component.
 *
 * @param component connected value lists
 * @returns the owning list's target by owner field name
 */
function firstFieldOwners(component: ReadonlyArray<ProjectionList>): Map<string, string> {
    const owners = new Map<string, string>();
    for (const list of component) {
        for (const { localProperty } of list.members) {
            if (!owners.has(localProperty.name)) {
                owners.set(localProperty.name, list.target);
            }
        }
    }
    return owners;
}

/**
 * Solve the failed value lists of one owner row jointly with the lists connected to them (see
 * solveFailedRowsJointly).
 *
 * @param rowIndex the owner row index
 * @param row the owner row (mutated)
 * @param failures failure message per failed value list of the row
 * @param lists value lists of the owner entity
 * @param context domain lookup, adoptability and adoption
 * @returns whether the row changed, and the failures that remain
 */
function solveRowJointly(
    rowIndex: number,
    row: Record<string, JsonValue>,
    failures: ReadonlyMap<string, string>,
    lists: ReadonlyArray<ProjectionList>,
    context: JointSolvingContext
): { changed: boolean; unresolved: ReadonlyMap<string, string> } {
    let changed = false;
    const unresolved = new Map(failures);
    for (const target of failures.keys()) {
        const failed = lists.find((list) => list.target === target);
        if (!failed || !unresolved.has(target)) {
            continue;
        }
        const component = sharingComponent(failed, lists).filter((list) => context.domain(list) !== undefined);
        const outcome = solveTupleChoice(
            component.map((list) => ({
                id: list.target,
                members: list.members,
                candidates: (context.domain(list) ?? []).filter((candidate) => context.adoptable(list, row, candidate))
            })),
            rowIndex
        );
        if (outcome.status !== 'solved') {
            continue;
        }
        const owners = firstFieldOwners(component);
        for (const list of component) {
            const chosen = outcome.choices.get(list.target);
            if (chosen && context.adopt(rowIndex, row, list, chosen, owners)) {
                changed = true;
            }
            unresolved.delete(list.target);
        }
    }
    return { changed, unresolved };
}

/**
 * Copy refreshed companion values into the working rows. A field an added value-help row holds for its owner stays, or
 * the owner's tuple would be missing again and be added on every pass.
 *
 * @param generated working rows by resource (mutated)
 * @param refreshed the same rows with recomputed companions, in the same order
 * @param assignedFields the fields added value-help rows hold for their owners
 * @returns true when any value changed
 */
function applyCompanions(
    generated: Record<string, Array<Record<string, JsonValue>>>,
    refreshed: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    assignedFields: AssignedFields
): boolean {
    let changed = false;
    for (const [resource, rows] of Object.entries(generated)) {
        const refreshedRows = refreshed[resource] ?? [];
        for (const [rowIndex, row] of rows.entries()) {
            for (const [name, value] of Object.entries(refreshedRows[rowIndex] ?? {})) {
                if (!sameValue(row[name], value) && !assignedFields.get(row)?.has(name)) {
                    row[name] = value;
                    changed = true;
                }
            }
        }
    }
    return changed;
}

/** What value-list projection reads, and where it reports. */
interface ValueListProjectionOptions {
    /** The service schema. */
    graph: SchemaGraph;
    /** The rows to project; they are copied, never mutated. */
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    /** The caller's own rows by entity set. */
    existingData: Readonly<Record<string, ExistingMockData>>;
    /** Receives the unavailable-context and domain-conflict diagnostics. */
    diagnostics: MockDataGeneratorDiagnostic[];
    /** Planned semantic roles by `EntitySet.Property`. */
    classifications: ReadonlyMap<string, SemanticClassification>;
    /** Resource cardinality constraints. */
    targetKinds: ReadonlyMap<string, 'entity-set' | 'singleton'>;
    /** Receives the owner properties whose values were projected, by entity set. */
    projectedProperties: Map<string, Set<string>>;
    /** Value-help resources whose display values the relevance verifier accepted; never extended per owner row. */
    relevanceVerifiedResources: ReadonlySet<string>;
    /** Recomputes format-provider companions of codes after each projection pass. */
    refreshCompanions?: CompanionRefresh;
    names: CodeNames;
}

/** Working rows and bindings shared by all passes of one value-list projection. */
interface ProjectionState {
    readonly options: ValueListProjectionOptions;
    /** Mutable copies of the rows, by entity set. */
    readonly generated: Record<string, Array<Record<string, JsonValue>>>;
    /** Projected owner fields by owner row (see bindingKey). */
    readonly projectedBindings: Map<string, Map<string, ProjectedBinding>>;
    /** Which value lists projected each owner field, so a list is not constrained by its own choice. */
    readonly projectedBy: Map<string, Map<string, Set<string>>>;
    /** Conflicts of the current fixed-point pass; only the final pass's are reported. */
    pendingConflicts: Map<string, string>;
    /** Owner-side values each value list can supply per shared field set, sampled per pass. */
    supportCache: Map<string, ReadonlySet<string>>;
    /**
     * The fields of value-help rows added to hold an owner row's tuple that carry it. The row keeps them when its own
     * value lists are projected, or the owner's tuple would be missing again and be added on every pass.
     */
    readonly assignedFields: AssignedFields;
}

/** One owner entity during a projection pass. */
interface OwnerProjection {
    readonly entity: SchemaEntity;
    /** The owner rows (mutated). */
    readonly rows: Array<Record<string, JsonValue>>;
    readonly properties: ReadonlyMap<string, SchemaProperty>;
    /** Per owner row, whether generation wrote it; projection leaves the caller's rows. */
    readonly generated: ReadonlyArray<boolean>;
    /** Owner properties that take part in a relationship. */
    readonly relationshipProtected: ReadonlySet<string>;
    /** Whether a field of an owner row keeps its own value. */
    readonly isProtected: (local: SchemaProperty, row: MockDataRow) => boolean;
    /** Whether a value is valid for an owner field: facets and the field's planned semantic role. */
    readonly fits: (local: SchemaProperty, value: JsonValue | undefined) => boolean;
    readonly lists: ReadonlyArray<ProjectionList>;
    /** Failure message per value list, by owner row index, for joint solving. */
    readonly failedRows: Map<number, Map<string, string>>;
}

/** Another value list of the owner entity that determines some of a list's non-key fields. */
interface SharingList {
    other: ProjectionList;
    shared: ReadonlyArray<string>;
}

/** One value list of an owner entity during a projection pass, with what does not depend on the owner row. */
interface ListProjection {
    readonly list: ProjectionList;
    /** Current value-help rows; a generated domain grows as rows are added. */
    readonly domain: ReadonlyArray<MockDataRow>;
    readonly sharing: ReadonlyArray<SharingList>;
    /** Owner fields of the InOut parameters. */
    readonly inOutProperties: ReadonlyArray<string>;
    /** The value-help entity a missing tuple may be added to, or undefined when the domain is closed to this list. */
    readonly extensionEntity: SchemaEntity | undefined;
    /** Capacity of the value-help domain. */
    readonly maxRows: number;
    readonly keepsOwnLinks: OwnLinksCheck;
}

/**
 * The key of an owner row in the projected bindings.
 *
 * @param entitySet owner entity set
 * @param rowIndex owner row index
 * @returns the binding key
 */
function bindingKey(entitySet: string, rowIndex: number): string {
    return `${entitySet}\u0000${rowIndex}`;
}

/**
 * Record a conflict of the current pass; the first message per target wins.
 *
 * @param state projection state
 * @param target `EntitySet.Property` of the owner property
 * @param message conflict description
 */
function reportConflict(state: ProjectionState, target: string, message: string): void {
    if (!state.pendingConflicts.has(target)) {
        state.pendingConflicts.set(target, message);
    }
}

/**
 * Record that a value list projected an owner field.
 *
 * @param state projection state
 * @param entitySet owner entity set
 * @param localProperty owner field
 * @param target `EntitySet.Property` of the value list's owner property
 */
function markProjected(state: ProjectionState, entitySet: string, localProperty: string, target: string): void {
    const { projectedProperties } = state.options;
    const projected = projectedProperties.get(entitySet) ?? new Set<string>();
    projected.add(localProperty);
    projectedProperties.set(entitySet, projected);
    const byProperty = state.projectedBy.get(entitySet) ?? new Map<string, Set<string>>();
    const sources = byProperty.get(localProperty) ?? new Set<string>();
    sources.add(target);
    byProperty.set(localProperty, sources);
    state.projectedBy.set(entitySet, byProperty);
}

/**
 * Whether a value list other than `target` projected an owner field.
 *
 * @param state projection state
 * @param entitySet owner entity set
 * @param localProperty owner field
 * @param target `EntitySet.Property` of the value list asking
 * @returns true when another value list projected the field
 */
function projectedByOther(state: ProjectionState, entitySet: string, localProperty: string, target: string): boolean {
    return [...(state.projectedBy.get(entitySet)?.get(localProperty) ?? [])].some((source) => source !== target);
}

/**
 * A check that a row of a collection keeps its outgoing relationships against the current rows.
 *
 * @param state projection state
 * @param collection the entity set of the row
 * @returns true for a row whose foreign keys are null or reference an existing target row
 */
function outgoingRelationshipCheck(state: ProjectionState, collection: string): (candidate: MockDataRow) => boolean {
    const { graph, existingData } = state.options;
    const source = graph.entities.find(({ entitySetName }) => entitySetName === collection);
    const outgoing = generationRelationships(graph).filter(({ fromEntitySet }) => fromEntitySet === collection);
    return (candidate) =>
        outgoing.every((relationship) => {
            const targetRows = mergedRows(relationship.toEntitySet, state.generated, existingData);
            return (
                refersToNothing(relationship, source, candidate) ||
                targetRows.some((targetRow) =>
                    relationship.mappings.every(({ sourceProperty, targetProperty }) =>
                        sameValue(candidate[sourceProperty], targetRow[targetProperty])
                    )
                )
            );
        });
}

/**
 * A check that a row added to a collection can hold tuples of its own value lists: where its keys name a value-help
 * row, that row has the other values the added row must keep. A row whose code names another text would be corrected
 * back in the next pass, and its owner would lose the tuple again.
 *
 * @param state projection state
 * @param collection the entity set of the row
 * @returns the check of a row and the fields it holds for its owner
 */
function ownValueListCheck(state: ProjectionState, collection: string): OwnLinksCheck {
    const { graph, existingData } = state.options;
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const entity = entities.get(collection);
    const kept = entity ? tupleFixedPropertyNames(graph, entity) : new Set<string>();
    const lists = valueListsOf(graph, collection).map(({ collection: valueHelp, members }) => ({
        rows: mergedRows(valueHelp, state.generated, existingData),
        keys: (entities.get(valueHelp)?.properties ?? []).filter(({ isKey }) => isKey).map(({ name }) => name),
        members
    }));
    return (row, held) =>
        lists.every(({ rows, keys, members }) => {
            const fixed = members.filter(({ localProperty: { name } }) => kept.has(name) || held.has(name));
            const agrees = (member: ValueListTupleMember, candidate: MockDataRow): boolean =>
                memberAgrees(member, row[member.localProperty.name], candidate);
            const naming = fixed.filter(({ valueListProperty }) => keys.includes(valueListProperty));
            if (
                keys.length === 0 ||
                new Set(naming.map(({ valueListProperty }) => valueListProperty)).size < keys.length
            ) {
                return true;
            }
            const named = rows.find((candidate) => naming.every((member) => agrees(member, candidate)));
            return named === undefined || fixed.every((member) => agrees(member, named));
        });
}

/**
 * Project value-help tuples into owner rows until a fixed point, extending generated domains that lack an
 * owner's fixed context. Conflicts left after the final pass are reported.
 *
 * @param options rows, schema and constraints to project, and where to report
 * @returns the projected rows by entity set, frozen
 */
function projectValueLists(options: ValueListProjectionOptions): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const { graph, resources, diagnostics, refreshCompanions } = options;
    const state: ProjectionState = {
        options,
        generated: Object.fromEntries(
            Object.entries(resources).map(([resource, rows]) => [resource, rows.map((row) => ({ ...row }))])
        ),
        projectedBindings: new Map<string, Map<string, ProjectedBinding>>(),
        projectedBy: new Map<string, Map<string, Set<string>>>(),
        pendingConflicts: new Map<string, string>(),
        supportCache: new Map<string, ReadonlySet<string>>(),
        assignedFields: new WeakMap<object, ReadonlySet<string>>()
    };
    const maxPasses = Math.max(1, graph.entities.length + 1);
    const ordered = suppliersFirst(graph);
    for (let pass = 0; pass < maxPasses; pass += 1) {
        let changed = false;
        state.pendingConflicts = new Map<string, string>();
        state.supportCache = new Map<string, ReadonlySet<string>>();
        for (const entity of ordered) {
            const rows = state.generated[entity.entitySetName];
            if (rows && projectEntityValueLists(state, entity, rows)) {
                changed = true;
            }
        }
        // A projected or cloned code must carry its format-provider values before owners copy them, so
        // providers take part in the fixed point rather than rewriting value-help rows afterwards.
        if (
            refreshCompanions &&
            applyCompanions(state.generated, refreshCompanions(state.generated), state.assignedFields)
        ) {
            changed = true;
        }
        if (!changed) {
            break;
        }
    }
    for (const [target, message] of state.pendingConflicts) {
        pushUniqueDiagnostic(diagnostics, { code: 'SEMANTIC_DOMAIN_CONFLICT', severity: 'warning', target, message });
    }
    return Object.freeze(
        Object.fromEntries(Object.entries(state.generated).map(([resource, rows]) => [resource, freezeRows(rows)]))
    );
}

/**
 * Project the value lists of one owner entity for one pass, then solve its failed rows jointly.
 *
 * @param state projection state
 * @param entity owner entity
 * @param rows owner rows (mutated)
 * @returns true when any owner or value-help row changed
 */
function projectEntityValueLists(
    state: ProjectionState,
    entity: SchemaEntity,
    rows: Array<Record<string, JsonValue>>
): boolean {
    const { graph, existingData } = state.options;
    const owner = ownerProjection(state, entity, rows);
    let changed = false;
    for (const list of owner.lists) {
        if (projectList(state, owner, list)) {
            changed = true;
        }
    }
    // Lists that share fields may need a tuple choice no single list finds; solve those rows jointly.
    const joint = solveFailedRowsJointly(owner.failedRows, rows, owner.lists, {
        domain: (list) => {
            const context = resolveValueListContext(graph, list.collection, state.generated, existingData);
            return context.source === 'unavailable' ? undefined : context.rows;
        },
        adoptable: (list, row, candidate) => tupleIsAdoptable(owner, list, row, candidate),
        adopt: (rowIndex, row, list, selected, jointOwners) =>
            adoptTuple(state, owner, { rowIndex, row, list, selected, jointOwners })
    });
    if (joint.changed) {
        changed = true;
    }
    joint.unresolved.forEach(([target, message]) => reportConflict(state, target, message));
    return changed;
}

/**
 * Describe an owner entity for one projection pass: fields, protection, value checks and value lists.
 *
 * @param state projection state
 * @param entity owner entity
 * @param rows owner rows
 * @returns the owner entity as projection sees it
 */
function ownerProjection(
    state: ProjectionState,
    entity: SchemaEntity,
    rows: Array<Record<string, JsonValue>>
): OwnerProjection {
    const { graph, existingData, classifications } = state.options;
    const properties = new Map(entity.properties.map((candidate) => [candidate.name, candidate]));
    const protectedProperties = tupleFixedPropertyNames(graph, entity);
    const generated = generatedRowFlags(entity, rows, existingData);
    // A projected value must fit the owner field's facets and planned role; the value-help column may
    // have been generated under a different role.
    const fits = (local: SchemaProperty, value: JsonValue | undefined): boolean => {
        if (value === undefined || !propertyValueIsValid(local, value)) {
            return false;
        }
        const role = classifications.get(semanticPropertyKey(entity.entitySetName, local.name))?.role;
        return !role || role === 'unknown' || semanticValueIsValid(role, local, value);
    };
    const listed = valueListsOf(graph, entity.entitySetName).filter(({ parameters }) => parameters.length > 0);
    const offsets = siblingOffsets(
        listed.map(({ owner, collection, parameters }) => {
            const own = parameters.find(({ localProperty }) => localProperty === owner.name)?.valueListProperty;
            const ownRole = classifications.get(semanticPropertyKey(collection, own ?? ''))?.role;
            return {
                fields: [owner],
                target: `${collection}\u0000${own ?? ''}`,
                fixed: protectedProperties.has(owner.name) || semanticRoleIsStandardCode(ownRole)
            };
        })
    );
    const lists = listed.map(({ owner, collection, parameters, members }, index): ProjectionList => ({
        collection,
        parameters,
        target: `${entity.entitySetName}.${owner.name}`,
        members: readMembers(graph, collection, members, existingData),
        offset: offsets[index]
    }));
    return {
        entity,
        rows,
        properties,
        generated,
        relationshipProtected: relationshipEndNames(graph, entity),
        isProtected: (local, row) =>
            protectedProperties.has(local.name) || state.assignedFields.get(row)?.has(local.name) === true,
        fits,
        lists,
        failedRows: new Map<number, Map<string, string>>()
    };
}

/**
 * Whether an owner row could adopt a value-help row on its own: constants match, values fit, protected
 * fields keep their values and members filling one field agree.
 *
 * @param owner owner entity
 * @param list the value list
 * @param row owner row
 * @param candidate value-help row
 * @returns true when the tuple is compatible with the owner row
 */
function tupleIsAdoptable(
    owner: OwnerProjection,
    list: ProjectionList,
    row: MockDataRow,
    candidate: MockDataRow
): boolean {
    return (
        list.parameters.every(
            ({ constant, valueListProperty }) =>
                constant === undefined || sameValue(candidate[valueListProperty ?? ''], constant)
        ) &&
        list.members.every((member) => {
            const value = memberValue(member, candidate);
            return (
                leavesTextOpen(member, candidate) ||
                (owner.fits(member.localProperty, value) &&
                    (!owner.isProtected(member.localProperty, row) || sameValue(row[member.localProperty.name], value)))
            );
        }) &&
        membersAgree(list.members, candidate)
    );
}

/** A tuple chosen for an owner row. */
interface TupleAdoption {
    rowIndex: number;
    /** Owner row (mutated). */
    row: Record<string, JsonValue>;
    /** The value list whose tuple is adopted. */
    list: ProjectionList;
    /** The value-help row. */
    selected: MockDataRow;
    /** For a joint choice, the list owning each field's binding; without it, fields bound elsewhere are kept. */
    jointOwners?: ReadonlyMap<string, string>;
}

/**
 * Write one member value of a selected tuple into an owner row, unless protected or bound by another list,
 * and record the binding.
 *
 * @param state projection state
 * @param owner owner entity
 * @param adoption the owner row and the tuple chosen for it
 * @param write the member, its value in the tuple (which fits the owner field) and the row's bindings
 * @param write.member the tuple member
 * @param write.value the member's value in the tuple
 * @param write.bindings the projected fields of the owner row, updated in place
 * @returns true when the row changed
 */
function adoptMember(
    state: ProjectionState,
    owner: OwnerProjection,
    adoption: TupleAdoption,
    write: { member: ValueListTupleMember; value: JsonValue; bindings: Map<string, ProjectedBinding> }
): boolean {
    const { row, list, jointOwners } = adoption;
    const { member, value, bindings } = write;
    const entitySet = owner.entity.entitySetName;
    const local = member.localProperty;
    let rowChanged = false;
    const binding = bindings.get(local.name);
    const ownedElsewhere = jointOwners === undefined && binding !== undefined && binding.owner !== list.target;
    if (!owner.isProtected(local, row) && !ownedElsewhere && !sameValue(row[local.name], value)) {
        row[local.name] = value;
        rowChanged = true;
        if (member.direction === 'In' || member.display) {
            markProjected(state, entitySet, local.name, list.target);
        }
    }
    if (!member.display && member.direction !== 'In') {
        markProjected(state, entitySet, local.name, list.target);
    }
    if (!ownedElsewhere) {
        bindings.set(local.name, {
            value: row[local.name],
            owner: jointOwners?.get(local.name) ?? list.target
        });
    }
    return rowChanged;
}

/**
 * Write a selected tuple into an owner row and record the bindings it establishes.
 *
 * @param state projection state
 * @param owner owner entity
 * @param adoption the owner row and the tuple chosen for it
 * @returns true when the row changed
 */
function adoptTuple(state: ProjectionState, owner: OwnerProjection, adoption: TupleAdoption): boolean {
    const { rowIndex, list, selected } = adoption;
    const entitySet = owner.entity.entitySetName;
    let rowChanged = false;
    const key = bindingKey(entitySet, rowIndex);
    const bindings = state.projectedBindings.get(key) ?? new Map<string, ProjectedBinding>();
    for (const member of list.members) {
        const value = memberValue(member, selected);
        if (
            value !== undefined &&
            !leavesTextOpen(member, selected) &&
            owner.fits(member.localProperty, value) &&
            adoptMember(state, owner, adoption, { member, value, bindings })
        ) {
            rowChanged = true;
        }
    }
    if (bindings.size > 0) {
        state.projectedBindings.set(key, bindings);
    }
    return rowChanged;
}

/**
 * The owner-side values a value list can supply for a set of shared fields, sampled once per pass.
 *
 * @param state projection state
 * @param owner owner entity
 * @param list the value list
 * @param shared owner fields the list shares with another list
 * @returns JSON-encoded value tuples, or undefined when the list's context is unavailable
 */
function supportFor(
    state: ProjectionState,
    owner: OwnerProjection,
    list: ProjectionList,
    shared: ReadonlyArray<string>
): ReadonlySet<string> | undefined {
    const cacheKey = `${list.target}\u0000${shared.join('\u0000')}`;
    const cached = state.supportCache.get(cacheKey);
    if (cached) {
        return cached;
    }
    const { graph, existingData } = state.options;
    const context = resolveValueListContext(graph, list.collection, state.generated, existingData);
    if (context.source === 'unavailable') {
        return undefined;
    }
    const keys = new Set<string>();
    for (const candidate of context.rows) {
        if (
            list.parameters.some(
                ({ constant, valueListProperty }) =>
                    constant !== undefined && !sameValue(candidate[valueListProperty ?? ''], constant)
            )
        ) {
            continue;
        }
        const values = shared.map((name) => {
            const member = list.members.find(({ localProperty }) => localProperty.name === name);
            return member ? memberValue(member, candidate) : undefined;
        });
        if (
            values.every((value, index) => {
                const local = owner.properties.get(shared[index]);
                return local !== undefined && owner.fits(local, value);
            })
        ) {
            keys.add(JSON.stringify(values));
        }
    }
    state.supportCache.set(cacheKey, keys);
    return keys;
}

/**
 * Project one value list into every owner row: extend a generated domain with the protected tuples
 * first, then choose a tuple per row.
 *
 * @param state projection state
 * @param owner owner entity (its rows and failed rows are updated)
 * @param list the value list
 * @returns true when any owner or value-help row changed
 */
function projectList(state: ProjectionState, owner: OwnerProjection, list: ProjectionList): boolean {
    const { graph, existingData, classifications, targetKinds, relevanceVerifiedResources, diagnostics } =
        state.options;
    const { collection, parameters, target, members } = list;
    const context = resolveValueListContext(graph, collection, state.generated, existingData);
    if (context.source === 'unavailable') {
        pushUniqueDiagnostic(diagnostics, {
            code: 'SEMANTIC_TUPLE_CONTEXT_UNAVAILABLE',
            severity: 'warning',
            target,
            message: `Value-list collection ${collection} is unavailable; tuple projection was skipped.`
        });
        return false;
    }
    let changed = false;
    const entitySet = owner.entity.entitySetName;
    const extensible = context.source === 'generated' && context.targetEntity !== undefined;
    const maxRows = targetKinds.get(collection) === 'singleton' ? 1 : MAX_ROWS_PER_ENTITY;
    const keepsRelationships = outgoingRelationshipCheck(state, collection);
    const keepsValueLists = ownValueListCheck(state, collection);
    const keepsOwnLinks: OwnLinksCheck = (row, held) => keepsRelationships(row) && keepsValueLists(row, held);
    if (extensible && context.targetEntity) {
        // Only generated owner rows extend the value help; the caller's rows shape no generated row.
        changed = extendGeneratedValueListDomain(
            owner.rows.filter((_, index) => owner.generated[index]),
            {
                domain: state.generated[collection] ?? [],
                targetEntity: context.targetEntity,
                parameters,
                members,
                isProtected: (local) =>
                    local.isKey ||
                    owner.relationshipProtected.has(local.name) ||
                    projectedByOther(state, entitySet, local.name, target),
                classifications,
                maxRows,
                relevanceVerifiedDomain: relevanceVerifiedResources.has(collection),
                keepsOwnLinks,
                assignedFields: state.assignedFields,
                names: state.options.names,
                reportConflict: () =>
                    reportConflict(
                        state,
                        target,
                        'Generated value-list domain capacity or constraints prevent preserving all protected tuples.'
                    )
            }
        );
    }
    // A declared enumeration is a closed domain: a value help lacking its value is a conflict, not a gap.
    const enumerationPinned = members.some(({ localProperty }) => localProperty.enumValues !== undefined);
    const projection: ListProjection = {
        list,
        domain: context.rows,
        sharing: sharingLists(owner, list),
        inOutProperties: parameters.flatMap(({ direction, localProperty }) =>
            direction === 'InOut' && localProperty ? [localProperty] : []
        ),
        extensionEntity:
            extensible && !enumerationPinned && !relevanceVerifiedResources.has(collection)
                ? context.targetEntity
                : undefined,
        maxRows,
        keepsOwnLinks
    };
    return projectOwnerRows(state, owner, projection) || changed;
}

/**
 * Choose a tuple of a value list for every generated owner row; an unlisted tuple in a caller's row is
 * only reported.
 *
 * @param state projection state
 * @param owner owner entity (its rows and failed rows are updated)
 * @param projection the value list and its domain
 * @returns true when any owner or value-help row changed
 */
function projectOwnerRows(state: ProjectionState, owner: OwnerProjection, projection: ListProjection): boolean {
    const { list } = projection;
    let changed = false;
    for (const [rowIndex, row] of owner.rows.entries()) {
        if (!owner.generated[rowIndex]) {
            if (!suppliedTupleIsListed(list, row, projection.domain)) {
                reportConflict(
                    state,
                    list.target,
                    'Supplied rows hold value-help tuples the value help does not list; they are published as written.'
                );
            }
        } else if (projectRow(state, owner, projection, rowIndex, row)) {
            changed = true;
        }
    }
    return changed;
}

/**
 * Whether a supplied row holds a tuple its value help lists, comparing only the member fields it holds.
 *
 * @param list the value list
 * @param row the supplied owner row
 * @param domain the value-help rows
 * @returns true when a value-help row matches
 */
function suppliedTupleIsListed(
    list: ProjectionList,
    row: Readonly<Record<string, JsonValue>>,
    domain: ReadonlyArray<MockDataRow>
): boolean {
    return domain.some(
        (candidate) =>
            holdsConstants(list.parameters, candidate) &&
            list.members.every(
                (member) =>
                    !Object.hasOwn(row, member.localProperty.name) ||
                    memberAgrees(member, row[member.localProperty.name], candidate)
            )
    );
}

/**
 * The other value lists of the owner entity that determine one of a list's non-key fields.
 *
 * @param owner owner entity
 * @param list the value list
 * @returns each sharing list with the owner fields it shares
 */
function sharingLists(owner: OwnerProjection, list: ProjectionList): SharingList[] {
    const locals = new Set(list.members.map(({ localProperty }) => localProperty.name));
    return owner.lists.flatMap((other) => {
        if (other === list) {
            return [];
        }
        const shared = [...new Set(other.members.map(({ localProperty }) => localProperty.name))].filter(
            (name) => locals.has(name) && !owner.properties.get(name)?.isKey
        );
        return shared.length > 0 ? [{ other, shared }] : [];
    });
}

/**
 * Choose and adopt a tuple for one owner row; when none fits, extend an open generated domain or record the
 * failure for joint solving.
 *
 * @param state projection state
 * @param owner owner entity
 * @param projection the value list and what does not depend on the row
 * @param rowIndex owner row index
 * @param row owner row (mutated)
 * @returns true when the owner row or the value-help domain changed
 */
function projectRow(
    state: ProjectionState,
    owner: OwnerProjection,
    projection: ListProjection,
    rowIndex: number,
    row: Record<string, JsonValue>
): boolean {
    const { list } = projection;
    const rowBindings = state.projectedBindings.get(bindingKey(owner.entity.entitySetName, rowIndex));
    const foreignBinding = (member: ValueListTupleMember): ProjectedBinding | undefined => {
        const binding = rowBindings?.get(member.localProperty.name);
        return binding !== undefined && binding.owner !== list.target ? binding : undefined;
    };
    const compatible = projection.domain.filter((candidate) => tupleIsAdoptable(owner, list, row, candidate));
    const boundMembers = list.members.filter(
        (member) => !owner.isProtected(member.localProperty, row) && foreignBinding(member) !== undefined
    );
    const agreesWithBindings = (candidate: MockDataRow): boolean =>
        boundMembers.every((member) => memberAgrees(member, foreignBinding(member)?.value, candidate));
    const base = boundMembers.length > 0 ? compatible.filter(agreesWithBindings) : compatible;
    const candidatePool = rowCandidatePool(state, owner, projection, row, rowBindings, base);
    let changed = false;
    let selected: MockDataRow | undefined = candidatePool[(rowIndex + list.offset) % candidatePool.length];
    if (!selected && projection.extensionEntity) {
        selected = extendValueListForRow({
            ownerRow: row,
            rowIndex,
            domain: state.generated[list.collection] ?? [],
            targetEntity: projection.extensionEntity,
            parameters: list.parameters,
            members: list.members,
            fixedValue: (member) =>
                owner.isProtected(member.localProperty, row)
                    ? row[member.localProperty.name]
                    : foreignBinding(member)?.value,
            fits: owner.fits,
            classifications: state.options.classifications,
            maxRows: projection.maxRows,
            keepsOwnLinks: projection.keepsOwnLinks,
            assignedFields: state.assignedFields,
            names: state.options.names
        });
        changed = selected !== undefined;
    }
    if (!selected) {
        const failures = owner.failedRows.get(rowIndex) ?? new Map<string, string>();
        failures.set(
            list.target,
            boundMembers.length > 0 && compatible.length > 0
                ? 'Value-help tuples conflict with an earlier projected application binding; the earlier binding was preserved.'
                : 'Value-help and relationship constraints have no compatible row; authoritative assignments were preserved.'
        );
        owner.failedRows.set(rowIndex, failures);
        return changed;
    }
    return adoptTuple(state, owner, { rowIndex, row, list, selected }) || changed;
}

/**
 * Narrow an owner row's compatible tuples to those keeping a current InOut binding and those every sharing
 * value list can agree with.
 *
 * @param state projection state
 * @param owner owner entity
 * @param projection the value list and what does not depend on the row
 * @param row owner row
 * @param rowBindings projected bindings of the row
 * @param base tuples compatible with the row and its foreign bindings
 * @returns the tuples to choose from
 */
function rowCandidatePool(
    state: ProjectionState,
    owner: OwnerProjection,
    projection: ListProjection,
    row: MockDataRow,
    rowBindings: ReadonlyMap<string, ProjectedBinding> | undefined,
    base: ReadonlyArray<MockDataRow>
): ReadonlyArray<MockDataRow> {
    const { list, inOutProperties, sharing } = projection;
    const generatedBindingIsCurrent =
        inOutProperties.length > 0 &&
        (state.assignedFields.has(row) ||
            (rowBindings !== undefined &&
                inOutProperties.every((localProperty) => {
                    const binding = rowBindings.get(localProperty);
                    return binding !== undefined && sameValue(row[localProperty], binding.value);
                })));
    // A code drawn from the supplied rows of its value help stays where a tuple allows it: each run draws them in
    // another order.
    const keepsDrawnCode = (candidate: MockDataRow): boolean =>
        list.members.some(
            (member) =>
                member.localProperty.enumFromValueHelp === true &&
                list.target === `${owner.entity.entitySetName}.${member.localProperty.name}` &&
                sameValue(row[member.localProperty.name], memberValue(member, candidate))
        );
    // A generated scalar equal to a target value is no prior binding; only an earlier projected tuple or an
    // added row constrains selection.
    const preferred = generatedBindingIsCurrent
        ? base.filter((candidate) =>
              list.parameters.every(
                  ({ direction, localProperty, valueListProperty }) =>
                      direction !== 'InOut' ||
                      !localProperty ||
                      !valueListProperty ||
                      sameValue(row[localProperty], candidate[valueListProperty])
              )
          )
        : base.filter(keepsDrawnCode);
    // Prefer tuples that every other value list sharing a field of this row can agree with.
    const supported = (candidate: MockDataRow): boolean =>
        sharing.every(({ other, shared }) => {
            const support = supportFor(state, owner, other, shared);
            if (!support) {
                return true;
            }
            const values = shared.map((name) => {
                const member = list.members.find(({ localProperty }) => localProperty.name === name);
                if (member && owner.isProtected(member.localProperty, row)) {
                    return row[name];
                }
                return member ? memberValue(member, candidate) : undefined;
            });
            return support.has(JSON.stringify(values));
        });
    let candidatePool = preferred.length > 0 ? preferred : base;
    if (sharing.length > 0) {
        const supportedPool = candidatePool.filter(supported);
        const supportedBase = supportedPool.length > 0 ? supportedPool : base.filter(supported);
        if (supportedBase.length > 0) {
            candidatePool = supportedBase;
        }
    }
    return candidatePool;
}

/**
 * The words that name what a relationship's source side is about: its partner, else its source entity set, else its
 * source resource name.
 *
 * @param relationship the relationship
 * @param sourceEntity the entity at the source end, when known
 * @returns the descriptor tokens
 */
function descriptorTokens(
    relationship: SchemaRelationship,
    sourceEntity: SchemaEntity | undefined
): ReadonlySet<string> {
    return tokens(relationship.partner ?? sourceEntity?.entitySetName ?? relationship.fromEntitySet);
}

/**
 * The relationship whose descriptor words all occur in a field's name, preferring the longest descriptor and then the
 * first source entity set in code-point order.
 *
 * @param property the field, such as a count or presence field
 * @param relationships candidate relationships
 * @param entities entities by entity set name
 * @returns the best matching relationship, or undefined when none matches
 */
function matchingRelationship(
    property: SchemaProperty,
    relationships: ReadonlyArray<SchemaRelationship>,
    entities: ReadonlyMap<string, SchemaEntity>
): SchemaRelationship | undefined {
    const propertyTokens = tokens(property.name);
    return relationships
        .map((relationship) => ({
            relationship,
            descriptor: descriptorTokens(relationship, entities.get(relationship.fromEntitySet))
        }))
        .filter(({ descriptor }) => descriptor.size > 0 && [...descriptor].every((token) => propertyTokens.has(token)))
        .sort(
            (left, right) =>
                right.descriptor.size - left.descriptor.size ||
                compareCodePoints(left.relationship.fromEntitySet, right.relationship.fromEntitySet)
        )[0]?.relationship;
}

/**
 * Whether a field is governed by a value list: annotated itself, or mapped as a non-DisplayOnly parameter.
 *
 * @param graph schema graph
 * @param entity owning entity
 * @param property candidate field
 * @returns true when a value list determines the field's value
 */
function isValueListField(graph: SchemaGraph, entity: SchemaEntity, property: SchemaProperty): boolean {
    return valueListsOf(graph, entity.entitySetName).some(
        ({ owner, parameters }) =>
            owner.name === property.name ||
            parameters.some(
                ({ direction, localProperty }) => direction !== 'DisplayOnly' && localProperty === property.name
            )
    );
}

/**
 * Whether some value list copies a value-help column into owners, as a tuple member.
 *
 * @param graph schema graph
 * @param entity value-help entity
 * @param property candidate column
 * @returns true when changing the column would invalidate owners' tuples
 */
function isValueListDomainColumn(graph: SchemaGraph, entity: SchemaEntity, property: SchemaProperty): boolean {
    return valueListsReading(graph, entity.entitySetName).some(({ members }) =>
        members.some(({ valueListProperty }) => valueListProperty === property.name)
    );
}

/**
 * The relationship an unnamed count or presence field of a parent entity implies: a child entity, named by words the
 * field name contains, that carries every non-draft parent key with the same type and no value-list rule. No
 * relationship is returned when none or several candidates tie for the longest descriptor.
 *
 * @param graph schema graph
 * @param parent the entity holding the field
 * @param property the count or presence field
 * @returns an inferred relationship from the child to the parent, or undefined
 */
function derivedRelationshipForProperty(
    graph: SchemaGraph,
    parent: SchemaEntity,
    property: SchemaProperty
): SchemaRelationship | undefined {
    const propertyTokens = tokens(property.name);
    const parentTokens = tokens(parent.entitySetName);
    const candidates = graph.entities
        .filter((entity) => entity.entitySetName !== parent.entitySetName)
        .flatMap((child) => {
            const childTokens = tokens(child.entitySetName);
            const descriptor = new Set(
                [...childTokens].filter((token) => !parentTokens.has(token) && token !== 'code')
            );
            if (descriptor.size === 0 || ![...descriptor].every((token) => propertyTokens.has(token))) {
                return [];
            }
            const childProperties = new Map(child.properties.map((candidate) => [candidate.name, candidate]));
            const parentKeys = parent.properties.filter(
                ({ isKey, name }) => isKey && !DRAFT_KEY_PROPERTY_NAMES.has(name.toLowerCase())
            );
            // A value-list field takes its values from the list, so a name match is no enforceable link.
            const mappings = parentKeys.flatMap((parentKey) => {
                const childProperty = childProperties.get(parentKey.name);
                return childProperty?.primitiveType === parentKey.primitiveType &&
                    !isValueListField(graph, child, childProperty)
                    ? [{ sourceProperty: childProperty.name, targetProperty: parentKey.name }]
                    : [];
            });
            return parentKeys.length > 0 && mappings.length === parentKeys.length
                ? [{ child, descriptor, mappings }]
                : [];
        })
        .sort(
            (left, right) =>
                right.descriptor.size - left.descriptor.size ||
                compareCodePoints(left.child.entitySetName, right.child.entitySetName)
        );
    const selected = candidates[0];
    if (!selected || selected.descriptor.size === (candidates[1]?.descriptor.size ?? -1)) {
        return undefined;
    }
    return Object.freeze({
        name: `derived:${selected.child.entitySetName}`,
        partner: [...selected.descriptor].join(' '),
        fromEntitySet: selected.child.entitySetName,
        toEntitySet: parent.entitySetName,
        mappings: Object.freeze(selected.mappings),
        provenance: 'inferred',
        confidence: 0.8,
        targetCardinality: 'one'
    });
}

/**
 * The relationships implied by count and presence fields (`has`, `count`, `number of`) that no declared or generated
 * relationship already backs, one per distinct source, target and key mapping.
 *
 * @param graph schema graph
 * @returns the derived relationships
 */
function derivedRelationships(graph: SchemaGraph): ReadonlyArray<SchemaRelationship> {
    const existing = generationRelationships(graph);
    const signatures = new Set(
        existing.map(
            (relationship) =>
                `${relationship.fromEntitySet}->${relationship.toEntitySet}:${relationship.mappings
                    .map(({ sourceProperty, targetProperty }) => `${sourceProperty}:${targetProperty}`)
                    .sort(compareCodePoints)
                    .join('|')}`
        )
    );
    const derived: SchemaRelationship[] = [];
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    for (const parent of graph.entities) {
        const incoming = existing.filter((relationship) => relationship.toEntitySet === parent.entitySetName);
        for (const property of parent.properties) {
            const propertyTokens = new Set(rawTokens(property.name));
            // Draft flags are set by the draft framework.
            const isDerivedField =
                !DRAFT_KEY_PROPERTY_NAMES.has(property.name.toLowerCase()) &&
                (propertyTokens.has('has') ||
                    propertyTokens.has('count') ||
                    (propertyTokens.has('number') && propertyTokens.has('of')));
            if (!isDerivedField || matchingRelationship(property, incoming, entities)) {
                continue;
            }
            const relationship = derivedRelationshipForProperty(graph, parent, property);
            if (!relationship) {
                continue;
            }
            const signature = `${relationship.fromEntitySet}->${relationship.toEntitySet}:${relationship.mappings
                .map(({ sourceProperty, targetProperty }) => `${sourceProperty}:${targetProperty}`)
                .sort(compareCodePoints)
                .join('|')}`;
            if (!signatures.has(signature)) {
                signatures.add(signature);
                derived.push(relationship);
            }
        }
    }
    return Object.freeze(derived);
}

/**
 * Link the generated rows of derived child domains to parent rows, copying parent key values into the child's key
 * fields. A child entity whose keys would stop being unique is left as it was; supplied rows and relationship-bound
 * fields are not changed.
 *
 * @param graph schema graph
 * @param resources generated rows by resource
 * @param existingData authored data by resource
 * @param linked receives the fields of the linked child rows that hold parent key values, by entity set
 * @returns the rows by resource with aligned child rows
 */
function alignDerivedChildDomains(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    linked: Map<string, Set<string>>
): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const generated = Object.fromEntries(
        Object.entries(resources).map(([resource, rows]) => [resource, rows.map((row) => ({ ...row }))])
    );
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    for (const relationship of derivedRelationships(graph)) {
        const childRows = generated[relationship.fromEntitySet];
        const parentRows = mergedRows(relationship.toEntitySet, resources, existingData);
        const childEntity = entities.get(relationship.fromEntitySet);
        if (!childRows || parentRows.length === 0 || !childEntity) {
            continue;
        }
        const ends = relationshipEndNames(graph, childEntity);
        const original = childRows.map((row) => ({ ...row }));
        // Supplied child rows are published as written; only generated ones are linked.
        const generatedFlags = generatedRowFlags(childEntity, childRows, existingData);
        childRows.forEach((childRow, rowIndex) => {
            if (!generatedFlags[rowIndex]) {
                return;
            }
            const parentRow = parentRows[rowIndex % parentRows.length];
            relationship.mappings.forEach(({ sourceProperty, targetProperty }) => {
                const property = childEntity.properties.find(({ name }) => name === sourceProperty);
                const value = parentRow?.[targetProperty];
                if (
                    property &&
                    value !== undefined &&
                    !ends.has(sourceProperty) &&
                    propertyValueIsValid(property, value)
                ) {
                    childRow[sourceProperty] = value;
                }
            });
        });
        const keys = childEntity.properties.filter(({ isKey }) => isKey);
        const signatures = new Set(childRows.map((row) => keySignature(keys, row)));
        if (signatures.size !== childRows.length) {
            generated[relationship.fromEntitySet] = original;
            continue;
        }
        const names = linked.get(relationship.fromEntitySet) ?? new Set<string>();
        relationship.mappings.forEach(({ sourceProperty }) => names.add(sourceProperty));
        linked.set(relationship.fromEntitySet, names);
    }
    return Object.freeze(
        Object.fromEntries(Object.entries(generated).map(([resource, rows]) => [resource, freezeRows(rows)]))
    );
}

/**
 * A count as a value of the field's type: a string for a string field, a number otherwise.
 *
 * @param property the count field
 * @param count the count
 * @returns the value, or undefined when it is invalid for the field
 */
function countValue(property: SchemaProperty, count: number): JsonValue | undefined {
    const value: JsonValue = property.primitiveType === 'string' ? String(count) : count;
    return propertyValueIsValid(property, value) ? value : undefined;
}

/** What deriving count and presence fields from related rows reads. */
interface FieldDerivation {
    graph: SchemaGraph;
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    existingData: Readonly<Record<string, ExistingMockData>>;
    classifications: ReadonlyMap<string, SemanticClassification>;
}

/**
 * Whether a field holds a derivable count or presence flag of related rows. Value-list fields, keys, name fields, string
 * codes with a declared text, texts of codes, relationship ends, draft keys, format-validated fields and copied value-help columns
 * are never derived.
 *
 * @param derivation the schema, rows and planned roles
 * @param parent the entity of the field
 * @param property the field
 * @returns the kind of derived field, or undefined when the field is not derived
 */
function derivedFieldKind(
    derivation: FieldDerivation,
    parent: SchemaEntity,
    property: SchemaProperty
): { isCount: boolean; isPresence: boolean } | undefined {
    const isCodeOrText =
        property.primitiveType === 'string' &&
        (property.links?.text !== undefined || codeTexts(parent).some(({ text }) => text === property));
    // A derived count would replace a projected tuple value with one outside the domain, or a code and its text.
    if (isCodeOrText || isValueListField(derivation.graph, parent, property)) {
        return undefined;
    }
    const propertyTokens = new Set(rawTokens(property.name));
    const isCount =
        (property.primitiveType === 'int' ||
            property.primitiveType === 'decimal' ||
            (property.primitiveType === 'string' && !isNameForm(property))) &&
        (propertyTokens.has('count') || (propertyTokens.has('number') && propertyTokens.has('of')));
    const isPresence = property.primitiveType === 'bool' && propertyTokens.has('has');
    // Keys and relationship ends identify rows, format-validated fields cannot hold a count, and copied
    // value-help columns are tuple members.
    const role = derivation.classifications.get(semanticPropertyKey(parent.entitySetName, property.name))?.role;
    if (
        (!isCount && !isPresence) ||
        property.isKey ||
        DRAFT_KEY_PROPERTY_NAMES.has(property.name.toLowerCase()) ||
        relationshipEndNames(derivation.graph, parent).has(property.name) ||
        (role !== undefined && semanticRoleHasFormat(role)) ||
        isValueListDomainColumn(derivation.graph, parent, property)
    ) {
        return undefined;
    }
    return { isCount, isPresence };
}

/**
 * Set an unbacked count to zero in every row, and its matching presence flags to false.
 *
 * @param parent the entity of the count
 * @param property the count field
 * @param parentRows the entity's rows (mutated)
 */
function zeroUnbackedCount(
    parent: SchemaEntity,
    property: SchemaProperty,
    parentRows: Array<Record<string, JsonValue>>
): void {
    const zero = countValue(property, 0);
    const descriptor = tokens(property.name);
    const presence = parent.properties.filter(
        (candidate) =>
            candidate.primitiveType === 'bool' &&
            rawTokens(candidate.name).includes('has') &&
            [...descriptor].every((token) => tokens(candidate.name).has(token))
    );
    if (zero !== undefined) {
        parentRows.forEach((row) => {
            row[property.name] = zero;
            presence.forEach(({ name }) => {
                row[name] = false;
            });
        });
    }
}

/**
 * Write into every parent row the number of related child rows, or whether there are any.
 *
 * @param derivation the schema and rows
 * @param relationship the relationship from the children to the parent
 * @param parentRows the parent rows (mutated)
 * @param field the derived field and whether it is a presence flag
 * @param field.property the derived field
 * @param field.isPresence whether it holds presence rather than a count
 */
function deriveFromChildren(
    derivation: FieldDerivation,
    relationship: SchemaRelationship,
    parentRows: Array<Record<string, JsonValue>>,
    field: { property: SchemaProperty; isPresence: boolean }
): void {
    const { property, isPresence } = field;
    const childRows = mergedRows(relationship.fromEntitySet, derivation.resources, derivation.existingData);
    for (const parentRow of parentRows) {
        const count = childRows.filter((childRow) =>
            relationship.mappings.every(({ sourceProperty, targetProperty }) =>
                sameValue(childRow[sourceProperty], parentRow[targetProperty])
            )
        ).length;
        const derived = isPresence ? count > 0 : countValue(property, count);
        if (derived !== undefined && propertyValueIsValid(property, derived)) {
            parentRow[property.name] = derived;
        }
    }
}

/**
 * Derive count and presence fields of parent rows from the related child rows. A count with no unambiguous child
 * domain is set to zero and reported.
 *
 * @param graph schema graph
 * @param resources generated rows by resource
 * @param existingData authored data by resource
 * @param diagnostics sink for counts without a backing child domain
 * @param classifications semantic classifications by `EntitySet.Property`
 * @returns the rows by resource with derived fields
 */
function deriveRelationshipFields(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    diagnostics: MockDataGeneratorDiagnostic[],
    classifications: ReadonlyMap<string, SemanticClassification>
): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const generated = Object.fromEntries(
        Object.entries(resources).map(([resource, rows]) => [resource, rows.map((row) => ({ ...row }))])
    );
    const derivation: FieldDerivation = {
        graph,
        resources,
        existingData,
        classifications
    };
    const relationships = [...generationRelationships(graph), ...derivedRelationships(graph)];
    for (const parent of graph.entities) {
        const parentRows = generated[parent.entitySetName];
        if (!parentRows) {
            continue;
        }
        const incoming = relationships.filter(
            (relationship) =>
                relationship.toEntitySet === parent.entitySetName && relationship.targetCardinality !== 'many'
        );
        for (const property of parent.properties) {
            const kind = derivedFieldKind(derivation, parent, property);
            if (!kind) {
                continue;
            }
            const relationship = matchingRelationship(property, incoming, entities);
            if (relationship) {
                deriveFromChildren(derivation, relationship, parentRows, { property, isPresence: kind.isPresence });
            } else if (kind.isCount) {
                diagnostics.push({
                    code: 'SEMANTIC_DERIVATION_UNAVAILABLE',
                    severity: 'warning',
                    target: `${parent.entitySetName}.${property.name}`,
                    message:
                        'No unambiguous modeled child domain backs this count; an empty synthetic domain is used, not validated business coverage.'
                });
                zeroUnbackedCount(parent, property, parentRows);
            }
        }
    }
    return Object.freeze(
        Object.fromEntries(Object.entries(generated).map(([resource, rows]) => [resource, freezeRows(rows)]))
    );
}

/**
 * The properties coherence rules must not change, by entity set: relationship ends, enumerated properties and the
 * keys that {@link coherenceFixedNames} keeps.
 *
 * @param graph the service schema
 * @returns new sets of protected property names by entity set
 */
function coherenceProtectedProperties(graph: SchemaGraph): Map<string, Set<string>> {
    return new Map(
        graph.entities.map((entity) => [
            entity.entitySetName,
            new Set([...relationshipEndNames(graph, entity), ...coherenceFixedNames(graph, entity)])
        ])
    );
}

/**
 * Apply the coherence rules to the generated rows only; the caller's rows stay unchanged, ahead of them.
 *
 * @param entity the entity
 * @param rows its rows, the caller's first
 * @param existingData the caller's own rows by entity set
 * @param apply the coherence rules over a list of rows
 * @returns the caller's rows followed by the coherent generated rows
 */
function coherentGeneratedRows(
    entity: SchemaEntity,
    rows: ReadonlyArray<MockDataRow>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    apply: (generated: ReadonlyArray<MockDataRow>) => ReadonlyArray<MockDataRow>
): ReadonlyArray<MockDataRow> {
    const generated = generatedRowFlags(entity, rows, existingData);
    if (generated.every(Boolean)) {
        return apply(rows);
    }
    return [...rows.filter((_, index) => !generated[index]), ...apply(rows.filter((_, index) => generated[index]))];
}

/** The generated world to finalize, and what finalization reads and reports. */
export interface SemanticServiceWorldFinalization {
    /** The service schema. */
    graph: SchemaGraph;
    /** The rows after the deterministic and SFT tiers. */
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    /** The caller's own rows by entity set. */
    existingData: Readonly<Record<string, ExistingMockData>>;
    /** Seed of the coherence rules. */
    seed: number;
    /** Planned semantic roles by `EntitySet.Property`; none by default. */
    classifications?: ReadonlyMap<string, SemanticClassification>;
    /** Receives the diagnostics of finalization. */
    diagnostics?: MockDataGeneratorDiagnostic[];
    /** Explicit coherence rules by entity set. */
    coherence?: Readonly<Record<string, readonly SyntheticCoherenceRule[]>>;
    /** Resource cardinality constraints. */
    targetKinds?: ReadonlyMap<string, 'entity-set' | 'singleton'>;
    /** Explicit field ordering overrides. */
    temporalConstraints?: readonly TemporalConstraint[];
    /** Resources whose display values the relevance verifier accepted. */
    relevanceVerifiedResources?: ReadonlySet<string>;
    /** Receives the properties projected from a related entity or a same-row code, for tier attribution. */
    projectedProperties?: Map<string, Set<string>>;
    /** Recomputes format-provider companions of codes after every value-list projection pass. */
    refreshCompanions?: CompanionRefresh;
    /** Display locale of the record names of codes; English by default. */
    locale?: string;
    /** Receives the properties rewritten with texts that a record, a supplied row or a fixed cell names. */
    codeTextProperties?: Map<string, Set<string>>;
    /** The host's sample dataset, whose role samples take precedence when place fields are redrawn. */
    sampleDataset?: SyntheticSampleDataset;
    /** Draws a further value of a field, for the texts of value-help rows added during projection. */
    drawValue?: DrawValue;
    /** The value a row was drawn with; the row's dates follow a list by it. Without it they stay as they are. */
    drawnValueOf?: DrawValue;
    /** The calendar window the dates were drawn in; the default window by default. */
    dateWindow?: DateWindow;
}

/**
 * Re-run deterministic invariants after SFT and derive fields from the final relationship world.
 *
 * @param world the rows to finalize and what finalization reads and reports
 * @returns the final, frozen rows by entity set
 */
export function finalizeSemanticServiceWorld(
    world: SemanticServiceWorldFinalization
): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const {
        graph,
        resources,
        existingData,
        seed,
        classifications = new Map<string, SemanticClassification>(),
        diagnostics = [],
        coherence = {},
        targetKinds = new Map<string, 'entity-set' | 'singleton'>(),
        temporalConstraints = [],
        relevanceVerifiedResources = new Set<string>(),
        projectedProperties = new Map<string, Set<string>>(),
        refreshCompanions,
        locale,
        codeTextProperties = new Map<string, Set<string>>(),
        sampleDataset,
        drawValue,
        drawnValueOf,
        dateWindow = DEFAULT_DATE_WINDOW
    } = world;
    const protectedProperties = coherenceProtectedProperties(graph);
    // A child takes its codes from its parent, and a parent its counts from its children, before anything follows them;
    // the child's copies then stay as they are, like the ends of a relationship.
    const related = deriveRelationshipFields(
        graph,
        alignDerivedChildDomains(graph, resources, existingData, protectedProperties),
        existingData,
        diagnostics,
        classifications
    );
    // Owners copy value-help dates, so order value-help rows before projection; the later pass reports
    // the final state.
    const temporallyOrdered = restoreSuppliedRows(
        reconcileTemporalPlan(graph, related, protectedProperties, [], temporalConstraints, coherence),
        existingData
    );
    // Child rows repeat the semantic keys of their parents, whose codes then have one text across the service.
    const listedProperties = valueListedProperties(graph, temporallyOrdered, existingData);
    const withSemanticKeys: CompanionRefresh = (rows) =>
        repeatSemanticKeys({
            graph,
            resources: rows,
            existingData,
            fixedProperties: projectedProperties,
            listedProperties
        });
    // Countries and names arrive through references and value lists after the row was drawn; its places follow the
    // country, and the person it describes the name.
    const anchorContext: CompanionRefresh = (rows) =>
        anchorRowContext({
            graph,
            resources: rows,
            existingData,
            classifications,
            seed,
            projectedProperties,
            sampleDataset
        }).resources;
    // A code is named by the first row that shows it, so the names are read after the places follow their country: the
    // bank of a bank code is one of the bank's country.
    const keyed = anchorContext(withSemanticKeys(temporallyOrdered));
    // Owners copy the texts of value-help codes, so every code carries one text before projection.
    const names = codeNames({ graph, resources: keyed, existingData, classifications, locale }, drawValue);
    // The periods of a row follow its fixed ones, a row of a country or currency entity describes the record its key
    // names, and a text follows the code beside it.
    const withCodeNames = (rows: Readonly<Record<string, ReadonlyArray<MockDataRow>>>): typeof rows => {
        const records = alignRecordRows({
            graph,
            resources: alignPeriods(graph, rows, existingData, projectedProperties),
            existingData,
            classifications,
            fixedProperties: projectedProperties,
            locale
        });
        const shown = names.show(records, projectedProperties);
        for (const [resource, properties] of shown.named) {
            const received = codeTextProperties.get(resource) ?? new Set<string>();
            properties.forEach((property) => received.add(property));
            codeTextProperties.set(resource, received);
        }
        return shown.resources;
    };
    // A projected value belongs to its value help; the other fields of the row follow it.
    const coherenceFixed = (entitySetName: string): Set<string> =>
        new Set([...(protectedProperties.get(entitySetName) ?? []), ...(projectedProperties.get(entitySetName) ?? [])]);
    // The fields of a row agree (an amount has the decimals of its currency) before other rows copy them.
    const withRowAgreement: CompanionRefresh = (rowsBySet) =>
        Object.fromEntries(
            Object.entries(rowsBySet).map(([resource, rows]) => {
                const entity = graph.entities.find((candidate) => candidate.entitySetName === resource);
                const agreeing = (generated: ReadonlyArray<MockDataRow>): ReadonlyArray<MockDataRow> =>
                    entity
                        ? applySemanticCoherence(
                              entity,
                              generated,
                              seed,
                              coherenceFixed(resource),
                              inferredCoherenceRules(resource, coherence[resource], temporalConstraints)
                          )
                        : generated;
                return [resource, entity ? coherentGeneratedRows(entity, rows, existingData, agreeing) : rows];
            })
        );
    // What a row shows beside a code follows the code: the semantic key of the row it refers to, its text, the columns
    // a format provider knows, its place and person.
    const followCodes: CompanionRefresh = (rows) => {
        const named = withCodeNames(withSemanticKeys(rows));
        return anchorContext(refreshCompanions ? refreshCompanions(named) : named);
    };
    const projected = projectValueLists({
        graph,
        resources: withCodeNames(keyed),
        existingData,
        diagnostics,
        classifications,
        targetKinds,
        projectedProperties,
        relevanceVerifiedResources,
        names,
        refreshCompanions: (rows) => withRowAgreement(followCodes(rows))
    });
    for (const { entitySetName } of graph.entities) {
        protectedProperties.set(entitySetName, coherenceFixed(entitySetName));
    }
    // A column that others copy keeps the value they copied.
    const dated = drawnValueOf
        ? followListedDates({
              graph,
              resources: projected,
              listedProperties: projectedProperties,
              drawnValueOf,
              isFixed: (entity, property) =>
                  protectedProperties.get(entity.entitySetName)?.has(property.name) === true ||
                  isValueListDomainColumn(graph, entity, property),
              isYear: (entity, property) =>
                  classifications.get(semanticPropertyKey(entity.entitySetName, property.name))?.role === 'year',
              dateWindow
          })
        : projected;
    const orderingDiagnostics: MockDataGeneratorDiagnostic[] = [];
    const ordered = restoreSuppliedRows(
        reconcileTemporalPlan(graph, dated, protectedProperties, orderingDiagnostics, temporalConstraints, coherence),
        existingData
    );
    // The violations are those of the rows as published, the caller's rows as supplied included.
    diagnostics.push(
        ...orderingDiagnostics.filter(({ code }) => code !== 'TEMPORAL_CONSTRAINT_VIOLATION'),
        ...validateTemporalPlan(graph, ordered, temporalConstraints, coherence)
    );
    return ordered;
}
