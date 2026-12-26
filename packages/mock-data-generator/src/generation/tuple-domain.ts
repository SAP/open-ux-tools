import type { ExistingMockData, JsonValue, MockDataGeneratorDiagnostic, MockDataRow } from '../types.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty, SchemaValueListParameter } from '../schema/graph.js';
import { propertyValueIsValid } from './constraints.js';
import { semanticValueIsValid } from './semantic-plan.js';
import {
    memberValue,
    resolveValueListContext,
    valueListDisplayLinks,
    valueListTupleMembers
} from './value-list-context.js';
import type { ValueListTupleMember } from './value-list-context.js';
import { sharingComponent, solveTupleChoice } from './tuple-solver.js';
import { protectedPropertyNames, pushUniqueDiagnostic, sameValue, tupleFixedPropertyNames } from './rows.js';
import { generatedRowFlags } from './authored.js';

/**
 * Whether a value-help row carries every constant a value-list parameter fixes.
 *
 * @param parameters value-list parameters
 * @param candidate value-help row
 * @returns true when each constant parameter equals the row's value of its value-list property
 */
function satisfiesConstants(parameters: ReadonlyArray<SchemaValueListParameter>, candidate: MockDataRow): boolean {
    return parameters.every(
        ({ constant, valueListProperty }) =>
            constant === undefined || sameValue(valueListProperty ? candidate[valueListProperty] : undefined, constant)
    );
}

/**
 * A resolved value list of one owner property whose tuple membership can be checked.
 */
interface CheckedValueList {
    target: string;
    collection: string;
    parameters: ReadonlyArray<SchemaValueListParameter>;
    members: ReadonlyArray<ValueListTupleMember>;
    domain: ReadonlyArray<MockDataRow>;
}

/**
 * Whether the owner row is a member of a value-list tuple: the value-help row satisfies the list's constants and
 * carries the owner's valid value for every member field.
 *
 * @param list value list
 * @param row owner row
 * @param candidate value-help row
 * @returns true when the candidate matches the owner row
 */
function isMember(list: CheckedValueList, row: MockDataRow, candidate: MockDataRow): boolean {
    return (
        satisfiesConstants(list.parameters, candidate) &&
        list.members.every(
            (member) =>
                propertyValueIsValid(member.localProperty, row[member.localProperty.name]) &&
                sameValue(row[member.localProperty.name], memberValue(member, candidate))
        )
    );
}

/** Whether a value fits an owner field (see `fieldFit`). */
type FieldFit = (local: SchemaProperty, value: JsonValue | undefined) => boolean;

/**
 * Whether the owner row could adopt a value-help tuple: it satisfies the list's constants, every carried value fits
 * its local field, members filling the same field agree, and protected fields keep their values.
 *
 * @param list value list
 * @param row owner row
 * @param candidate value-help row
 * @param protectedProperties protected owner fields
 * @param fits whether a value fits an owner field
 * @returns true when the tuple can be adopted
 */
function isAdoptable(
    list: CheckedValueList,
    row: MockDataRow,
    candidate: MockDataRow,
    protectedProperties: ReadonlySet<string>,
    fits: FieldFit
): boolean {
    const carried = new Map<string, JsonValue>();
    return (
        satisfiesConstants(list.parameters, candidate) &&
        list.members.every((member) => {
            const value = memberValue(member, candidate);
            const name = member.localProperty.name;
            if (value === undefined || !fits(member.localProperty, value)) {
                return false;
            }
            if (carried.has(name) && !sameValue(carried.get(name), value)) {
                return false;
            }
            carried.set(name, value);
            return !protectedProperties.has(name) || sameValue(row[name], value);
        })
    );
}

/**
 * Whether the owner row can be a member of `list` and every connected value list at once, the tuples agreeing on
 * shared fields. An exhausted search counts as satisfiable, so the row is reported as a membership failure, not a
 * conflict.
 *
 * @param list value list whose membership failed
 * @param lists every value list of the owner entity whose value-help rows are available
 * @param row owner row
 * @param protectedProperties protected owner fields
 * @param fits whether a value fits an owner field
 * @returns true when a jointly compatible choice exists (or could not be ruled out)
 */
function hasJointlyCompatibleTuple(
    list: CheckedValueList,
    lists: ReadonlyArray<CheckedValueList>,
    row: MockDataRow,
    protectedProperties: ReadonlySet<string>,
    fits: FieldFit
): boolean {
    const component = sharingComponent(list, lists);
    const outcome = solveTupleChoice(
        component.map((member) => ({
            id: member.target,
            members: member.members,
            candidates: member.domain.filter((candidate) =>
                isAdoptable(member, row, candidate, protectedProperties, fits)
            )
        }))
    );
    return outcome.status !== 'unsatisfiable';
}

/**
 * Why a value-list parameter prevents validating tuple membership: a missing local property, no value-list property,
 * or value-help rows without that property.
 *
 * @param parameter the value-list parameter
 * @param properties the owner entity's properties by name
 * @param domain the value-help rows
 * @returns the messages of the gaps found, in check order
 */
function parameterContextGaps(
    parameter: SchemaValueListParameter,
    properties: ReadonlyMap<string, SchemaProperty>,
    domain: ReadonlyArray<MockDataRow>
): string[] {
    const gaps: string[] = [];
    if (parameter.localProperty && !properties.has(parameter.localProperty)) {
        gaps.push(
            `Value-list parameter references missing local property ${parameter.localProperty}; tuple membership was not validated.`
        );
    }
    if (
        parameter.localProperty &&
        parameter.direction !== 'DisplayOnly' &&
        parameter.valueListProperty === undefined &&
        parameter.constant === undefined
    ) {
        gaps.push(
            `Value-list parameter for local property ${parameter.localProperty} names no value-list property; tuple membership was not validated.`
        );
    }
    const valueListProperty = parameter.valueListProperty;
    if (valueListProperty && domain.some((row) => !(valueListProperty in row))) {
        gaps.push(
            `Authored value-list rows do not expose ${parameter.valueListProperty}; tuple membership was not validated.`
        );
    }
    return gaps;
}

/**
 * Why a value list's display texts prevent validating tuple membership: an unresolved key text link, or value-help
 * rows without a linked text.
 *
 * @param owner the field that declares the value list
 * @param displayLinks the resolved display links of the list
 * @param domain the value-help rows
 * @returns the messages of the gaps found, in check order
 */
function displayContextGaps(
    owner: SchemaProperty,
    displayLinks: ReturnType<typeof valueListDisplayLinks>,
    domain: ReadonlyArray<MockDataRow>
): string[] {
    const gaps: string[] = [];
    if (owner.links?.text && displayLinks.length === 0) {
        gaps.push(
            `Value-list key text link for ${owner.links.text} could not be resolved; tuple membership was not validated.`
        );
    }
    for (const link of displayLinks) {
        if (domain.some((row) => !(link.targetTextProperty.name in row))) {
            gaps.push(
                `Value-list rows do not expose ${link.targetTextProperty.name}; tuple membership was not validated.`
            );
        }
    }
    return gaps;
}

/**
 * Resolve the value lists of an entity, reporting unavailable context. `checked` holds the lists whose membership can
 * be validated, `constraints` every list whose value-help rows are available.
 *
 * @param graph schema graph
 * @param entity owner entity
 * @param resources generated rows by resource
 * @param existingData authored data by resource
 * @param add diagnostic sink
 * @returns the checkable value lists and the lists that constrain shared fields
 */
function checkedValueLists(
    graph: SchemaGraph,
    entity: SchemaEntity,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    add: (diagnostic: MockDataGeneratorDiagnostic) => void
): { checked: ReadonlyArray<CheckedValueList>; constraints: ReadonlyArray<CheckedValueList> } {
    const properties = new Map(entity.properties.map((property) => [property.name, property]));
    const lists: CheckedValueList[] = [];
    const constraints: CheckedValueList[] = [];
    for (const owner of entity.properties) {
        const collection = owner.links?.valueListCollection;
        const parameters = owner.links?.valueListParameters ?? [];
        if (!collection || parameters.length === 0) {
            continue;
        }
        const target = `${entity.entitySetName}.${owner.name}`;
        const context = resolveValueListContext(graph, collection, resources, existingData);
        if (context.source === 'unavailable') {
            add({
                code: 'SEMANTIC_TUPLE_CONTEXT_UNAVAILABLE',
                severity: 'warning',
                target,
                message: `Value-list context ${collection} is unavailable; tuple membership was not validated.`
            });
            continue;
        }
        const domain = context.rows;
        const displayLinks = valueListDisplayLinks(owner, parameters, properties, context.targetEntity);
        const gaps = [
            ...parameters.flatMap((parameter) => parameterContextGaps(parameter, properties, domain)),
            ...displayContextGaps(owner, displayLinks, domain)
        ];
        for (const message of gaps) {
            add({ code: 'SEMANTIC_TUPLE_CONTEXT_UNAVAILABLE', severity: 'warning', target, message });
        }
        const completeContext = gaps.length === 0;
        const list: CheckedValueList = {
            target,
            collection,
            parameters,
            members: valueListTupleMembers(owner, parameters, properties, context.targetEntity),
            domain
        };
        constraints.push(list);
        if (completeContext) {
            lists.push(list);
        }
    }
    return { checked: lists, constraints };
}

/**
 * The owner fields and value-help columns each validated value list pairs (codes, filters, code texts); rewriting
 * one of them breaks the tuple.
 *
 * @param graph schema graph
 * @param resources rows by resource
 * @param existingData authored data by resource
 * @returns the property names by entity set
 */
export function valueListedProperties(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>
): ReadonlyMap<string, ReadonlySet<string>> {
    const listed = new Map<string, Set<string>>();
    const add = (entitySet: string, property: string): void => {
        listed.set(entitySet, (listed.get(entitySet) ?? new Set()).add(property));
    };
    for (const entity of graph.entities) {
        const { checked } = checkedValueLists(graph, entity, resources, existingData, () => {
            // Unavailable context is reported by the validator.
        });
        for (const { collection, members } of checked) {
            for (const { localProperty, valueListProperty } of members) {
                add(entity.entitySetName, localProperty.name);
                add(collection, valueListProperty);
            }
        }
    }
    return listed;
}

/**
 * Validate final/cache rows against value-list tuples; unavailable context is reported. A non-member row is a
 * `SEMANTIC_DOMAIN_CONFLICT` when no tuple can be adopted without breaking a protected field, a constant, a facet, a
 * role format or another list, and `SEMANTIC_TUPLE_MEMBERSHIP_INVALID` otherwise.
 *
 * @param graph schema graph
 * @param resources final rows by resource
 * @param existingData authored data by resource
 * @param semanticRoles planned semantic role by `EntitySet.Property`, when known
 * @returns tuple diagnostics, at most one per code and target
 */
export function validateTupleDomains(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    semanticRoles: Readonly<Record<string, string>> = {}
): ReadonlyArray<MockDataGeneratorDiagnostic> {
    const diagnostics: MockDataGeneratorDiagnostic[] = [];
    const add = (diagnostic: MockDataGeneratorDiagnostic): void => pushUniqueDiagnostic(diagnostics, diagnostic);
    for (const entity of graph.entities) {
        const rows = resources[entity.entitySetName] ?? [];
        if (rows.length === 0) {
            continue;
        }
        const { checked: lists, constraints } = checkedValueLists(graph, entity, resources, existingData, add);
        if (lists.length === 0) {
            continue;
        }
        const check: TupleRowCheck = {
            entity,
            constraints,
            protectedProperties: tupleFixedPropertyNames(graph, entity),
            fits: fieldFit(entity, semanticRoles)
        };
        // A supplied row adopts no tuple; it is published as written.
        const suppliedCheck: TupleRowCheck = { ...check, protectedProperties: protectedPropertyNames(graph, entity) };
        const generated = generatedRowFlags(entity, rows, existingData);
        lists
            .flatMap((list) =>
                rows.map((row, index) => tupleRowDiagnostic(generated[index] ? check : suppliedCheck, list, row))
            )
            .forEach((diagnostic) => diagnostic && add(diagnostic));
    }
    return diagnostics;
}

/** What checking the rows of one entity against its value-list tuples reads. */
interface TupleRowCheck {
    entity: SchemaEntity;
    /** Every value list of the entity whose value-help rows are available. */
    constraints: ReadonlyArray<CheckedValueList>;
    protectedProperties: ReadonlySet<string>;
    fits: FieldFit;
}

/**
 * Whether a value fits an owner field: its structural constraints and, when a role is planned for the field,
 * that role's format.
 *
 * @param entity the owner entity
 * @param semanticRoles planned semantic role by `EntitySet.Property`
 * @returns the field-fit check
 */
function fieldFit(entity: SchemaEntity, semanticRoles: Readonly<Record<string, string>>): FieldFit {
    return (local, value) => {
        if (!propertyValueIsValid(local, value)) {
            return false;
        }
        const role = semanticRoles[`${entity.entitySetName}.${local.name}`];
        return !role || role === 'unknown' || semanticValueIsValid(role, local, value);
    };
}

/**
 * The diagnostic for a row that is no member of a value-list tuple: a domain conflict when no tuple can be adopted
 * alone or together with the lists sharing its fields, an invalid membership otherwise.
 *
 * @param check the entity being checked
 * @param list the value list
 * @param row the row
 * @returns the diagnostic, or undefined for a member row
 */
function tupleRowDiagnostic(
    check: TupleRowCheck,
    list: CheckedValueList,
    row: MockDataRow
): MockDataGeneratorDiagnostic | undefined {
    const { entity, constraints, protectedProperties, fits } = check;
    if (list.domain.some((candidate) => isMember(list, row, candidate))) {
        return undefined;
    }
    const adoptable = list.domain.some((candidate) => isAdoptable(list, row, candidate, protectedProperties, fits));
    if (!adoptable) {
        const protectedMembers = list.members.some(({ localProperty }) => protectedProperties.has(localProperty.name));
        return {
            code: 'SEMANTIC_DOMAIN_CONFLICT',
            severity: 'warning',
            target: list.target,
            message: protectedMembers
                ? `Protected assignments in final row ${entity.entitySetName} have no compatible value-list tuple ${list.collection}.`
                : `Value-list tuple ${list.collection} has no row that satisfies its constants and fits the fields of ${entity.entitySetName}.`
        };
    }
    if (!hasJointlyCompatibleTuple(list, constraints, row, protectedProperties, fits)) {
        return {
            code: 'SEMANTIC_DOMAIN_CONFLICT',
            severity: 'warning',
            target: list.target,
            message: `Value-list tuple ${list.collection} has no row that agrees with the other value lists sharing fields of ${entity.entitySetName}.`
        };
    }
    return {
        code: 'SEMANTIC_TUPLE_MEMBERSHIP_INVALID',
        severity: 'warning',
        target: list.target,
        message: `Final row ${entity.entitySetName} is not a member of value-list tuple ${list.collection}.`
    };
}

/**
 * Before the final checks, make every generated row a member of the value-list tuples it can join, choosing tuples of
 * lists sharing a field together ({@link solveTupleChoice}). Repeats until no row changes; supplied rows and
 * protected fields keep their values.
 *
 * @param graph schema graph
 * @param resources final rows by resource
 * @param existingData authored data by resource
 * @param semanticRoles planned semantic role by `EntitySet.Property`
 * @returns the rows and the number of rows that adopted a tuple
 */
export function adoptCompatibleTuples(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    semanticRoles: Readonly<Record<string, string>> = {}
): { resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>; adopted: number } {
    const output: Record<string, ReadonlyArray<MockDataRow>> = { ...resources };
    let adopted = 0;
    for (let pass = 0; pass <= graph.entities.length; pass++) {
        let adoptedInPass = 0;
        for (const entity of graph.entities) {
            adoptedInPass += adoptEntityTuples(graph, entity, output, existingData, semanticRoles);
        }
        adopted += adoptedInPass;
        if (adoptedInPass === 0) {
            break;
        }
    }
    return { resources: output, adopted };
}

/**
 * Make the generated rows of one entity members of the value-list tuples they can join, replacing them in the output.
 *
 * @param graph schema graph
 * @param entity the entity
 * @param output rows by resource; the entity's rows are replaced when a row adopts a tuple
 * @param existingData authored data by resource
 * @param semanticRoles planned semantic role by `EntitySet.Property`
 * @returns the number of tuples adopted
 */
function adoptEntityTuples(
    graph: SchemaGraph,
    entity: SchemaEntity,
    output: Record<string, ReadonlyArray<MockDataRow>>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    semanticRoles: Readonly<Record<string, string>>
): number {
    const rows = output[entity.entitySetName] ?? [];
    if (rows.length === 0) {
        return 0;
    }
    const { checked: lists, constraints } = checkedValueLists(graph, entity, output, existingData, () => {
        // Unavailable context is reported by the validator.
    });
    if (lists.length === 0) {
        return 0;
    }
    const protectedProperties = tupleFixedPropertyNames(graph, entity);
    const fits = fieldFit(entity, semanticRoles);
    const generated = generatedRowFlags(entity, rows, existingData);
    const adoptions = rows.map((row, index) =>
        generated[index] ? adoptRowTuples(row, index, lists, constraints, protectedProperties, fits) : undefined
    );
    const count = adoptions.reduce((sum, adoption) => sum + (adoption?.adopted ?? 0), 0);
    if (count > 0) {
        output[entity.entitySetName] = rows.map((row, index) => adoptions[index]?.row ?? row);
    }
    return count;
}

/**
 * The owner field values of the chosen tuples of value lists.
 *
 * @param component the value lists chosen together
 * @param choices the chosen value-help row per list target
 * @returns the values by owner field name
 */
function tupleAssignment(
    component: ReadonlyArray<CheckedValueList>,
    choices: ReadonlyMap<string, MockDataRow>
): Record<string, JsonValue> {
    const assignment: Record<string, JsonValue> = {};
    for (const member of component) {
        const choice = choices.get(member.target);
        for (const tupleMember of member.members) {
            const value = choice === undefined ? undefined : memberValue(tupleMember, choice);
            if (value !== undefined) {
                assignment[tupleMember.localProperty.name] = value;
            }
        }
    }
    return assignment;
}

/**
 * The owner row after adopting, for each list it is no member of, a tuple chosen jointly with the lists sharing a field.
 *
 * @param row the owner row
 * @param index the row's position, which rotates the candidate order
 * @param lists the value lists whose membership is checked
 * @param constraints every value list of the entity whose value-help rows are available
 * @param protectedProperties protected owner fields
 * @param fits whether a value fits an owner field
 * @returns the row and the number of tuples it adopted
 */
function adoptRowTuples(
    row: MockDataRow,
    index: number,
    lists: ReadonlyArray<CheckedValueList>,
    constraints: ReadonlyArray<CheckedValueList>,
    protectedProperties: ReadonlySet<string>,
    fits: FieldFit
): { row: MockDataRow; adopted: number } {
    let current = row;
    let adopted = 0;
    for (const list of lists) {
        const owner = current;
        if (list.domain.some((candidate) => isMember(list, owner, candidate))) {
            continue;
        }
        const component = sharingComponent(list, constraints);
        const outcome = solveTupleChoice(
            component.map((member) => ({
                id: member.target,
                members: member.members,
                candidates: member.domain.filter((candidate) =>
                    isAdoptable(member, owner, candidate, protectedProperties, fits)
                )
            })),
            index
        );
        if (outcome.status !== 'solved') {
            continue;
        }
        current = Object.freeze({ ...current, ...tupleAssignment(component, outcome.choices) });
        adopted += 1;
    }
    return { row: current, adopted };
}
