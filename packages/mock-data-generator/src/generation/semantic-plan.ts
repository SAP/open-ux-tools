import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import type {
    ExistingMockData,
    MockDataGeneratorDiagnostic,
    MockDataRow,
    SemanticClassification,
    SyntheticScenario
} from '../types.js';
import { propertyValueIsValid } from './constraints.js';
import {
    authoredDomainValues,
    effectiveValueListParameters,
    valueListDisplayLinks,
    valueListOwners
} from './value-list-context.js';
import { generationRelationships } from './deterministic.js';
import { semanticPropertyKey } from '../semantics/classifier.js';
import { routedRoleCompatibility, semanticRoleDefinition, semanticRoleHasFormat } from '../semantics/role-registry.js';
import { URL_ORIGIN, providerCapableRoles } from '../semantics/value-banks.js';
import { semanticRules } from '../semantics/rule-store.js';
import { packagedBanks, isIbanCountry } from '../semantics/bank-store.js';
import { codeTextPairs, isNameForm, textOfCodeProperties } from './code-texts.js';
import { referencedValueLinks } from './referenced-values.js';
import { stringFacets } from '../spec/facets.js';
import { isCountryNumericCode } from '../spec/iso3166.js';
import { isImageDataUrl, isImageUrlField } from '../spec/image-url.js';

/**
 * Validate provider output independently of its catalog entries.
 *
 * @param role the planned role
 * @param property the field
 * @param value the value to check
 * @returns true when the value fits the field and the role's format validator
 */
export function semanticValueIsValid(role: string, property: SchemaProperty, value: unknown): boolean {
    if (!propertyValueIsValid(property, value)) {
        return false;
    }
    if (value === null) {
        return property.nullable;
    }
    const validator = semanticRoleDefinition(role)?.validator;
    if (validator === 'structural') {
        return true;
    }
    if (typeof value !== 'string') {
        return false;
    }
    switch (validator) {
        case 'email':
            return /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u.test(value);
        case 'phone':
            return /^\+?[\d ()-]{7,25}$/u.test(value);
        case 'url': {
            // A field shown as an image may hold the image itself.
            if (isImageUrlField(property) && isImageDataUrl(value)) {
                return true;
            }
            // Avoids constructing (and catching) an error for an invalid URL.
            if (!URL.canParse(value)) {
                return false;
            }
            const url = new URL(value);
            return ['http:', 'https:'].includes(url.protocol) && !!url.hostname;
        }
        case 'country':
            return /^[A-Z]{2,3}$/u.test(value) || (stringFacets(property).digits && isCountryNumericCode(value));
        case 'currency':
            return /^[A-Z]{3}$/u.test(value);
        case 'bic':
            return /^[A-Z]{6}[A-Z0-9]{2}(?:[A-Z0-9]{3})?$/u.test(value);
        case 'iban': {
            if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/u.test(value)) {
                return false;
            }
            const country = value.slice(0, 2);
            if (isIbanCountry(country) && value.length !== packagedBanks().ibanFormats[country].length) {
                return false;
            }
            const digits = (value.slice(4) + value.slice(0, 4)).replace(/[A-Z]/gu, (letter) =>
                String((letter.codePointAt(0) ?? 0) - 55)
            );
            return BigInt(digits) % 97n === 1n;
        }
        default:
            return false;
    }
}

/**
 * The decision for a field whose recognized role cannot be served: the classifier's accepted concept when
 * the field may take one, otherwise an abstention with the given reason.
 *
 * @param candidate the recognized decision being demoted
 * @param property the field
 * @param reason abstention reason when no concept applies
 * @returns the replacement decision
 */
function demotedDecision(
    candidate: SemanticClassification,
    property: SchemaProperty,
    reason: NonNullable<SemanticClassification['abstentionReason']>
): SemanticClassification {
    if (candidate.concept && !property.isKey && property.enumValues === undefined) {
        return Object.freeze({
            role: 'unknown',
            confidence: candidate.concept.similarity,
            source: 'concept',
            concept: candidate.concept
        });
    }
    return { role: 'unknown', source: 'unknown', confidence: 0, abstentionReason: reason };
}

/**
 * The status or narrative code/text fields of an entity whose linked meaning has no authored domain; a
 * generic role cannot validate them.
 *
 * @param graph the service schema
 * @param entity the entity whose code fields are checked
 * @param classifications the recognized roles by semantic key
 * @param existingData the caller's own rows by entity set
 * @returns the names of the code and text fields without domain evidence
 */
function unevidencedLinkedFields(
    graph: SchemaGraph,
    entity: SchemaEntity,
    classifications: ReadonlyMap<string, SemanticClassification>,
    existingData: Readonly<Record<string, ExistingMockData>>
): ReadonlySet<string> {
    const unevidenced = new Set<string>();
    if (entity.codeList !== undefined) {
        return unevidenced;
    }
    for (const code of entity.properties) {
        if (!code.links?.text || !linkedMeaningNeedsDomain(graph, entity, code, classifications)) {
            continue;
        }
        if (authoredDomainValues(graph, entity, code, existingData).length === 0) {
            unevidenced.add(code.name);
        }
        const text = entity.properties.find(({ name }) => name === code.links?.text);
        if (text && authoredDomainValues(graph, entity, text, existingData).length === 0) {
            unevidenced.add(text.name);
        }
    }
    return unevidenced;
}

/**
 * Whether a field is a value-help code: it declares a value list, or another entity's value list maps to it.
 *
 * @param graph the service schema
 * @param entity the code's entity
 * @param code the code field
 * @returns true for a value-help code
 */
function isValueHelpDomainCode(graph: SchemaGraph, entity: SchemaEntity, code: SchemaProperty): boolean {
    const owners = valueListOwners(graph).get(entity.entitySetName) ?? [];
    return (
        code.links?.valueListCollection !== undefined ||
        owners.some(({ links }) =>
            links?.valueListMappings?.some(({ valueListProperty }) => valueListProperty === code.name)
        )
    );
}

/**
 * Whether a texted code needs an authored domain: a status code, or a value-help code with a narrative
 * text, whose role has no format validator. A role that writes its keys from a closed bank (units, currencies,
 * countries) is its own domain.
 *
 * @param graph the service schema
 * @param entity the code's entity
 * @param code the code field, which links a text
 * @param classifications the recognized roles by semantic key
 * @returns true when the code and its text need domain evidence
 */
function linkedMeaningNeedsDomain(
    graph: SchemaGraph,
    entity: SchemaEntity,
    code: SchemaProperty,
    classifications: ReadonlyMap<string, SemanticClassification>
): boolean {
    const definitionOf = (name: string | undefined): ReturnType<typeof semanticRoleDefinition> => {
        const decision =
            name === undefined ? undefined : classifications.get(semanticPropertyKey(entity.entitySetName, name));
        return decision && semanticRoleDefinition(decision.role);
    };
    const codeDefinition = definitionOf(code.name);
    const textDefinition = definitionOf(code.links?.text);
    const isStatus = codeDefinition?.family === 'status';
    if (!isStatus && !isValueHelpDomainCode(graph, entity, code)) {
        return false;
    }
    if (!isStatus && textDefinition?.family !== 'narrative') {
        return false;
    }
    const validator = codeDefinition?.validator;
    return codeDefinition?.keyDomain === undefined && (validator === undefined || validator === 'structural');
}

/** What reviewing the planned roles of one entity reads, and the plan and diagnostics it updates. */
interface EntityPlanReview {
    graph: SchemaGraph;
    entity: SchemaEntity;
    /** The plan being compiled; demoted roles are replaced in it. */
    plan: Map<string, SemanticClassification>;
    /** Receives a warning for each demoted role. */
    diagnostics: MockDataGeneratorDiagnostic[];
    scenario: SyntheticScenario | undefined;
    existingData: Readonly<Record<string, ExistingMockData>>;
    /** The shortest value each format validator can produce. */
    minimumLengths: Readonly<Record<string, number>>;
    /** The linked code/text fields of the entity without domain evidence. */
    unevidencedLinkedFields: ReadonlySet<string>;
    /** The fields of the entity that hold the text naming one of its codes. */
    textsOfCodes: ReadonlySet<string>;
}

/**
 * Withdraw the code's own role from the text of a code, which would repeat the code's kind of value (a year in the
 * text of a year). The text names its code; the code-text pass then names it from a record, a supplied row or a
 * generated text.
 *
 * @param review the entity being reviewed and the plan and diagnostics to update
 */
function withdrawCodeRolesFromTexts(review: EntityPlanReview): void {
    const { entity, plan, diagnostics } = review;
    for (const { code, text } of codeTextPairs(entity)) {
        if (!review.textsOfCodes.has(text.name)) {
            continue;
        }
        const key = semanticPropertyKey(entity.entitySetName, text.name);
        const decision = plan.get(key);
        const codeRole = plan.get(semanticPropertyKey(entity.entitySetName, code.name))?.role;
        if (decision === undefined || decision.role === 'unknown' || decision.role !== codeRole) {
            continue;
        }
        plan.set(key, { role: 'unknown', source: 'unknown', confidence: 0, abstentionReason: 'unsupported-domain' });
        diagnostics.push({
            code: 'SEMANTIC_DOMAIN_UNAVAILABLE',
            severity: 'warning',
            target: key,
            message: "The field holds the text of a code; its role is the code's own, so it is not claimed."
        });
    }
}

/**
 * The role a field keeps given its form. A narrative role never fills the text of a code, nor a role made for date
 * and time fields one in a name form (`DeliveryDateTypeText` names a type, while a year is a text of its own); a code
 * role on a name form (`ShelfName`) or a code's text becomes the role naming those codes, or is withdrawn.
 *
 * @param review the entity being reviewed
 * @param property the field
 * @param role its planned role
 * @returns the role to keep, or undefined when the field's form withdraws it
 */
function roleForForm(review: EntityPlanReview, property: SchemaProperty, role: string): string | undefined {
    const nameForm = isNameForm(property);
    const textOfCode = review.textsOfCodes.has(property.name);
    const { family, compatiblePrimitiveTypes } = semanticRoleDefinition(role) ?? {};
    const writesDates = family === 'temporal' && !compatiblePrimitiveTypes?.includes('string');
    if (textOfCode && (family === 'narrative' || (writesDates && nameForm))) {
        return undefined;
    }
    const { codeRoles, nameRoleOf } = semanticRules().codeTexts;
    const holdsWords = nameForm || textOfCode;
    return holdsWords && codeRoles.has(role) ? nameRoleOf.get(role) : role;
}

/**
 * Whether metadata gives a field a value its role rejects: a member of its enumeration, or a constant that a value list
 * reading the field restricts it to.
 *
 * @param review the entity being reviewed
 * @param property the field
 * @param role its planned role
 * @returns true when the declared values contradict the role
 */
function declaredValuesContradict(review: EntityPlanReview, property: SchemaProperty, role: string): boolean {
    const constants = (valueListOwners(review.graph).get(review.entity.entitySetName) ?? []).flatMap((owner) =>
        effectiveValueListParameters(owner).flatMap(({ valueListProperty, constant }) =>
            valueListProperty === property.name && constant !== undefined ? [constant] : []
        )
    );
    return [...(property.enumValues ?? []), ...constants].some((value) => !semanticValueIsValid(role, property, value));
}

/**
 * Demote the planned role of one field when no provider can serve it: a conflicting declared domain, no
 * authored values for a linked meaning or application domain, or facets too narrow for the role.
 *
 * @param review the entity being reviewed and the plan and diagnostics to update
 * @param property the field
 */
function reviewPlannedRole(review: EntityPlanReview, property: SchemaProperty): void {
    const { graph, entity, plan, diagnostics, scenario, existingData } = review;
    const key = semanticPropertyKey(entity.entitySetName, property.name);
    const candidate = plan.get(key);
    if (!candidate || candidate.role === 'unknown') {
        return;
    }
    const definition = semanticRoleDefinition(candidate.role);
    if (definition && declaredValuesContradict(review, property, candidate.role)) {
        plan.set(key, { role: 'unknown', source: 'unknown', confidence: 0, abstentionReason: 'unsupported-domain' });
        diagnostics.push({
            code: 'SEMANTIC_ROLE_DOMAIN_CONFLICT',
            severity: 'warning',
            target: key,
            message:
                'The declared domain conflicts with the inferred format. Preserve its values without claiming semantic coverage.'
        });
        return;
    }
    if (definition && property.enumValues?.length) {
        return;
    }
    const formRole = roleForForm(review, property, candidate.role);
    if (formRole === undefined) {
        plan.set(key, demotedDecision(candidate, property, 'unsupported-domain'));
        diagnostics.push({
            code: 'SEMANTIC_DOMAIN_UNAVAILABLE',
            severity: 'warning',
            target: key,
            message:
                'The field holds the text or name of a code; the inferred role writes sentences, dates or codes, so it is not claimed.'
        });
        return;
    }
    if (formRole !== candidate.role) {
        // The name role is no code role, so this recursion runs once.
        plan.set(key, Object.freeze({ ...candidate, role: formRole }));
        reviewPlannedRole(review, property);
        return;
    }
    if (review.unevidencedLinkedFields.has(property.name)) {
        plan.set(key, demotedDecision(candidate, property, 'unsupported-domain'));
        diagnostics.push({
            code: 'SEMANTIC_DOMAIN_UNAVAILABLE',
            severity: 'warning',
            target: key,
            message:
                'A linked code/text meaning has no application domain or independent format provider; a generic role cannot validate it.'
        });
        return;
    }
    if (
        (semanticRules().rolePolicy.applicationDomain.has(candidate.role) ||
            (candidate.role === 'iban' && !scenario?.ibanCountry)) &&
        !property.enumValues?.length &&
        authoredDomainValues(graph, entity, property, existingData).length === 0
    ) {
        plan.set(key, demotedDecision(candidate, property, 'unsupported-domain'));
        diagnostics.push({
            code: 'SEMANTIC_DOMAIN_UNAVAILABLE',
            severity: 'warning',
            target: key,
            message:
                'Application-specific semantics require a declared domain; generated placeholders are not semantic coverage.'
        });
        return;
    }
    const minimum = definition ? review.minimumLengths[definition.validator] : undefined;
    // A role without a value bank would claim coverage for a cell that falls through to the typed floor,
    // unless a declared or authored domain supplies the values.
    const producesNothing =
        !providerCapableRoles().has(candidate.role) &&
        !property.enumValues?.length &&
        authoredDomainValues(graph, entity, property, existingData).length === 0;
    if (
        !definition ||
        producesNothing ||
        (minimum !== undefined && property.maxLength !== undefined && property.maxLength < minimum)
    ) {
        plan.set(key, demotedDecision(candidate, property, 'incompatible-facets'));
        diagnostics.push({
            code: 'SEMANTIC_PROVIDER_UNAVAILABLE',
            severity: 'warning',
            target: key,
            message:
                'No semantic provider can satisfy the field constraints; structural fallback is not semantic coverage.'
        });
    }
}

/**
 * Compile routing into fields with feasible providers and validators.
 *
 * @param graph the schema graph
 * @param classifications the recognized roles by semantic key
 * @param diagnostics receives a warning per demoted role
 * @param scenario the synthetic scenario, if any
 * @param existingData the caller's existing data, by entity set
 * @returns the compiled plan by semantic key
 */
export function compileSemanticPlan(
    graph: SchemaGraph,
    classifications: ReadonlyMap<string, SemanticClassification>,
    diagnostics: MockDataGeneratorDiagnostic[],
    scenario?: SyntheticScenario,
    existingData: Readonly<Record<string, ExistingMockData>> = {}
): ReadonlyMap<string, SemanticClassification> {
    const plan = new Map(classifications);
    const minimumLengths: Readonly<Record<string, number>> = {
        email: 8,
        iban: packagedBanks().ibanFormats[scenario?.ibanCountry ?? 'DE'].length,
        bic: 8,
        country: 2,
        currency: 3,
        url: URL_ORIGIN.length,
        phone: 16
    };
    for (const entity of graph.entities) {
        const review: EntityPlanReview = {
            graph,
            entity,
            plan,
            diagnostics,
            scenario,
            existingData,
            minimumLengths,
            unevidencedLinkedFields: unevidencedLinkedFields(graph, entity, classifications, existingData),
            textsOfCodes: textOfCodeProperties(graph, entity)
        };
        for (const property of entity.properties) {
            reviewPlannedRole(review, property);
        }
        withdrawCodeRolesFromTexts(review);
        // A role another field holds would repeat that field's value in the same row.
        const taken = new Set(
            entity.properties
                .map(({ name }) => plan.get(semanticPropertyKey(entity.entitySetName, name))?.role)
                .filter((role): role is string => role !== undefined && role !== 'unknown')
        );
        for (const property of entity.properties) {
            adoptBestEffortRole(
                review,
                property,
                classifications.get(semanticPropertyKey(entity.entitySetName, property.name)),
                taken
            );
        }
    }
    return plan;
}

/** Abstention reasons that still allow a lower-ranked classifier role. */
const BEST_EFFORT_REASONS = new Set<SemanticClassification['abstentionReason']>([
    'below-threshold',
    'conflicting-candidates',
    'unsupported-domain',
    'incompatible-facets'
]);

/**
 * Give a field left without a role the best-ranked classifier role that passes the same review and that no
 * other field holds, rather than the standard fallback.
 *
 * @param review the entity being reviewed and the plan and diagnostics to update
 * @param property the field
 * @param detected the field's arbitrated decision, which carries the classifier's ranked candidates
 * @param taken the roles fields of the entity already hold; the adopted role is added
 */
function adoptBestEffortRole(
    review: EntityPlanReview,
    property: SchemaProperty,
    detected: SemanticClassification | undefined,
    taken: Set<string>
): void {
    const key = semanticPropertyKey(review.entity.entitySetName, property.name);
    const reviewed = review.plan.get(key);
    if (
        !detected?.top ||
        reviewed?.role !== 'unknown' ||
        reviewed.source === 'concept' ||
        !BEST_EFFORT_REASONS.has(reviewed.abstentionReason)
    ) {
        return;
    }
    const silent: EntityPlanReview = { ...review, diagnostics: [] };
    // A role ranked below `unknown` is less likely than no role at all.
    const unknownRank = detected.top.findIndex(({ role }) => role === 'unknown');
    const ranked = unknownRank === -1 ? detected.top : detected.top.slice(0, unknownRank);
    for (const { role, confidence } of ranked) {
        if (
            confidence < semanticRules().thresholds.bestEffort ||
            role === detected.role ||
            taken.has(role) ||
            routedRoleCompatibility(role, property) !== 'compatible'
        ) {
            continue;
        }
        review.plan.set(
            key,
            Object.freeze({
                role,
                confidence,
                source: 'classifier',
                routeThreshold: detected.routeThreshold ?? semanticRules().thresholds.route,
                top: detected.top,
                bestEffort: true
            })
        );
        reviewPlannedRole(silent, property);
        const adopted = review.plan.get(key)?.role;
        if (adopted !== undefined && adopted !== 'unknown') {
            taken.add(adopted);
            review.diagnostics.push({
                code: 'SEMANTIC_ROLE_BEST_EFFORT',
                severity: 'info',
                target: key,
                message: 'No role was certain for the field; the best-ranked role that fits it fills its values.'
            });
            return;
        }
    }
    review.plan.set(key, reviewed);
}

/** The fields whose values supply a bound field, keyed by the bound field's semantic key. */
type SupplierBindings = Map<string, Readonly<{ property: SchemaProperty; sources: string[] }>>;

/**
 * Record that another field supplies the value of a bound field.
 *
 * @param bindings - Receives the binding.
 * @param entitySetName - Entity set of the bound field.
 * @param property - Bound field, when declared.
 * @param source - Semantic key of the supplying field.
 */
function bindSupplier(
    bindings: SupplierBindings,
    entitySetName: string,
    property: SchemaProperty | undefined,
    source: string
): void {
    if (!property) {
        return;
    }
    const key = semanticPropertyKey(entitySetName, property.name);
    const binding = bindings.get(key) ?? { property, sources: [] };
    binding.sources.push(source);
    bindings.set(key, binding);
}

/**
 * Bind the local fields a value list writes, and their display texts, to the value-help fields.
 *
 * @param bindings - Receives the bindings.
 * @param entity - Entity that owns the value-list field.
 * @param owner - Field that carries the value list.
 * @param valueList - Value-help entity.
 */
function bindValueList(
    bindings: SupplierBindings,
    entity: SchemaEntity,
    owner: SchemaProperty,
    valueList: SchemaEntity
): void {
    const properties = new Map(entity.properties.map((property) => [property.name, property]));
    const parameters = effectiveValueListParameters(owner);
    for (const { direction, localProperty, valueListProperty } of parameters) {
        const written = direction === 'InOut' || direction === 'Out';
        if (written && localProperty && valueList.properties.some(({ name }) => name === valueListProperty)) {
            bindSupplier(
                bindings,
                entity.entitySetName,
                properties.get(localProperty),
                `${valueList.entitySetName}.${valueListProperty}`
            );
        }
    }
    for (const link of valueListDisplayLinks(owner, parameters, properties, valueList)) {
        bindSupplier(
            bindings,
            entity.entitySetName,
            link.localProperty,
            `${valueList.entitySetName}.${link.targetTextProperty.name}`
        );
    }
}

/**
 * Collect every field whose value another field supplies: foreign keys, copies of a referenced row's values, value-list
 * parameters, their display texts, and declared text companions.
 *
 * @param graph - Service schema.
 * @returns The bound fields with the semantic keys of their suppliers.
 */
function supplierBindings(graph: SchemaGraph): SupplierBindings {
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const bindings: SupplierBindings = new Map();
    for (const relationship of generationRelationships(graph)) {
        const source = entities.get(relationship.fromEntitySet);
        for (const { sourceProperty, targetProperty } of relationship.mappings) {
            bindSupplier(
                bindings,
                relationship.fromEntitySet,
                source?.properties.find(({ name }) => name === sourceProperty),
                semanticPropertyKey(relationship.toEntitySet, targetProperty)
            );
        }
    }
    for (const { relationship, sourceField, targetField } of referencedValueLinks(graph)) {
        bindSupplier(
            bindings,
            relationship.fromEntitySet,
            entities.get(relationship.fromEntitySet)?.properties.find(({ name }) => name === sourceField),
            semanticPropertyKey(relationship.toEntitySet, targetField)
        );
    }
    for (const entity of graph.entities) {
        for (const property of entity.properties) {
            const valueList = entities.get(property.links?.valueListCollection ?? '');
            if (valueList) {
                bindValueList(bindings, entity, property, valueList);
            }
        }
    }
    bindTextCompanions(bindings, graph);
    return bindings;
}

/**
 * Bind every declared text companion that no value list supplies, with no supplying field. A key is no text: a code list
 * may declare its key and its name as each other's text.
 *
 * @param bindings - Receives the bindings; existing value-list bindings are kept.
 * @param graph - Service schema.
 */
function bindTextCompanions(bindings: SupplierBindings, graph: SchemaGraph): void {
    for (const entity of graph.entities) {
        for (const code of entity.properties) {
            const text = entity.properties.find(({ name }) => name === code.links?.text);
            const key = text ? semanticPropertyKey(entity.entitySetName, text.name) : undefined;
            if (text && !text.isKey && key && !bindings.has(key)) {
                bindings.set(key, { property: text, sources: [] });
            }
        }
    }
}

/**
 * Withdraw a format-validated role from a field whose values another field supplies, unless every supplier
 * has the same role; the supplied values would otherwise fail the format check.
 *
 * @param graph - Service schema.
 * @param plan - Compiled semantic plan.
 * @param diagnostics - Receives one warning per withdrawn role.
 * @returns The plan with bound roles withdrawn where the supplying field disagrees.
 */
export function demoteBoundSemanticRoles(
    graph: SchemaGraph,
    plan: ReadonlyMap<string, SemanticClassification>,
    diagnostics: MockDataGeneratorDiagnostic[]
): ReadonlyMap<string, SemanticClassification> {
    const bindings = supplierBindings(graph);
    const result = new Map(plan);
    const holds = (role: string, sources: ReadonlyArray<string>): boolean =>
        !semanticRoleHasFormat(role) ||
        (sources.length > 0 && sources.every((source) => result.get(source)?.role === role));
    // A withdrawn role can invalidate a field it supplies, so repeat until no role changes.
    let changed = true;
    while (changed) {
        changed = false;
        for (const [key, { property, sources }] of bindings) {
            const candidate = result.get(key);
            if (!candidate || holds(candidate.role, sources)) {
                continue;
            }
            result.set(key, demotedDecision(candidate, property, 'unsupported-domain'));
            diagnostics.push({
                code: 'SEMANTIC_DOMAIN_UNAVAILABLE',
                severity: 'warning',
                target: key,
                message:
                    'A related field supplies this value without the same format; the inferred format is not claimed.'
            });
            changed = true;
        }
    }
    return result;
}

/**
 * Check selected provider values after generation, repair or cache loading.
 *
 * @param graph the schema graph
 * @param resources the rows by entity set
 * @param roles planned roles by field
 * @throws {TypeError} when a value fails its role
 */
export function assertSemanticValues(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    roles: Readonly<Record<string, string>>
): void {
    const [failure] = semanticValueFailures(graph, resources, roles);
    if (failure !== undefined) {
        throw new TypeError(`Semantic validation failed for ${failure}`);
    }
}

/**
 * The fields (`EntitySet.Property`) holding a value their planned role rejects, in schema order.
 *
 * @param graph service schema
 * @param resources the rows
 * @param roles planned roles by field
 * @returns the failing fields
 */
export function semanticValueFailures(
    graph: SchemaGraph,
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>,
    roles: Readonly<Record<string, string>>
): ReadonlyArray<string> {
    const failures: string[] = [];
    for (const entity of graph.entities) {
        for (const property of entity.properties) {
            const role = roles[semanticPropertyKey(entity.entitySetName, property.name)];
            if (
                role &&
                (resources[entity.entitySetName] ?? []).some(
                    // A supplied row may leave a field out; it is published that way.
                    (row) => property.name in row && !semanticValueIsValid(role, property, row[property.name])
                )
            ) {
                failures.push(`${entity.entitySetName}.${property.name}`);
            }
        }
    }
    return failures;
}
