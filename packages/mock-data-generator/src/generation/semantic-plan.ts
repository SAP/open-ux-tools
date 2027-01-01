import { codeTexts, isNameForm } from '../schema/code-texts.js';
import { holdsTextByName } from '../quality/realism-codes.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import { holdsNames } from '../model/text-type-head.js';
import { valueLists, valueListsReading } from '../schema/value-lists.js';
import type { ValueList } from '../schema/value-lists.js';
import type {
    ConceptBank,
    ConceptMatch,
    ExistingMockData,
    MockDataGeneratorDiagnostic,
    MockDataRow,
    SemanticClassification,
    SyntheticSampleDataset,
    SyntheticScenario
} from '../types.js';
import { conceptValue } from './concept-values.js';
import { propertyValueIsValid } from './constraints.js';
import { authoredDomainValues } from './value-list-context.js';
import { generationRelationships } from '../schema/relationships.js';
import { CODE_TYPE, codeDecision, conceptDecision, semanticPropertyKey } from '../semantics/classifier.js';
import {
    OPEN_ROLES,
    routedRoleCompatibility,
    semanticRoleDefinition,
    semanticRoleHasFormat
} from '../semantics/role-registry.js';
import { URL_ORIGIN, providerCapableRoles, roleFillsKeys, roleWritesValues } from '../semantics/value-banks.js';
import { semanticRules } from '../semantics/rule-store.js';
import { fitsDescription } from '../semantics/code-shape.js';
import { packagedBanks, isIbanCountry } from '../semantics/bank-store.js';
import { textOfCodeProperties } from './code-texts.js';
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
 * @param isCode whether the role, though it cannot be served, says that the field holds a code
 * @returns the replacement decision
 */
function demotedDecision(
    candidate: SemanticClassification,
    property: SchemaProperty,
    reason: NonNullable<SemanticClassification['abstentionReason']>,
    isCode = false
): SemanticClassification {
    if (!property.isKey && property.enumValues === undefined) {
        if (candidate.concept) {
            return conceptDecision(candidate.concept, reason);
        }
        if (isCode && property.primitiveType === 'string') {
            return codeDecision(candidate.confidence, reason);
        }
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
    return (
        code.links?.valueListCollection !== undefined ||
        valueListsReading(graph, entity.entitySetName).some(({ owner }) =>
            owner.links?.valueListMappings?.some(({ valueListProperty }) => valueListProperty === code.name)
        )
    );
}

/**
 * Whether a texted code needs an authored domain: a status code, or a value-help code with a narrative
 * text, whose role has no format validator. A role that writes its keys from a closed bank (units, currencies,
 * countries) is its own domain, and a role of persons (a user) names no code of the application.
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
    if (codeDefinition?.family === 'identity' || (!isStatus && !isValueHelpDomainCode(graph, entity, code))) {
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
    /** The host's sample values, when it passes any. */
    sampleDataset: SyntheticSampleDataset | undefined;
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
    for (const { codes, text } of codeTexts(entity)) {
        if (!review.textsOfCodes.has(text.name)) {
            continue;
        }
        const key = semanticPropertyKey(entity.entitySetName, text.name);
        const decision = plan.get(key);
        const isRoleOfCode = codes.some(
            ({ name }) => plan.get(semanticPropertyKey(entity.entitySetName, name))?.role === decision?.role
        );
        if (decision === undefined || decision.role === 'unknown' || !isRoleOfCode) {
            continue;
        }
        plan.set(key, demotedDecision(decision, text, 'unsupported-domain'));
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
    // The realism guard empties a field named as a text (`text`) that holds codes, so no code role fills one.
    const nameForm = isNameForm(property) || holdsTextByName(property);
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
    const constants = valueListsReading(review.graph, review.entity.entitySetName).flatMap(({ parameters }) =>
        parameters.flatMap(({ valueListProperty, constant }) =>
            valueListProperty === property.name && constant !== undefined ? [constant] : []
        )
    );
    return [...(property.enumValues ?? []), ...constants].some((value) => !semanticValueIsValid(role, property, value));
}

/** The formats whose every value holds letters, so none fits a digit sequence. A country also has a numeric code. */
const LETTER_FORMATS: ReadonlySet<string> = new Set(['email', 'url', 'currency', 'bic', 'iban']);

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
    if (candidate.concept && !roleWritesValues(candidate.role, property, review.sampleDataset)) {
        plan.set(key, demotedDecision(candidate, property, 'unsupported-domain'));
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
    const isApplicationCode = semanticRules().rolePolicy.applicationDomain.has(candidate.role);
    if (
        (isApplicationCode || (candidate.role === 'iban' && !scenario?.ibanCountry)) &&
        !property.enumValues?.length &&
        authoredDomainValues(graph, entity, property, existingData).length === 0
    ) {
        plan.set(key, demotedDecision(candidate, property, 'unsupported-domain', isApplicationCode));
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
    const tooShort = minimum !== undefined && property.maxLength !== undefined && property.maxLength < minimum;
    const needsLetters =
        definition !== undefined && LETTER_FORMATS.has(definition.validator) && stringFacets(property).digits;
    if (!definition || producesNothing || tooShort || needsLetters) {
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
 * @param sampleDataset the host's sample values, when it passes any
 * @returns the compiled plan by semantic key
 */
export function compileSemanticPlan(
    graph: SchemaGraph,
    classifications: ReadonlyMap<string, SemanticClassification>,
    diagnostics: MockDataGeneratorDiagnostic[],
    scenario?: SyntheticScenario,
    existingData: Readonly<Record<string, ExistingMockData>> = {},
    sampleDataset?: SyntheticSampleDataset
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
            sampleDataset,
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
            decideNarrowCode(review, property);
        }
    }
    return plan;
}

/**
 * Decide that a field without a role or a bank holds a code when its column has no room for a description. The text of
 * a code and a field called after a text keep their words, and a declared period is written from the row's dates.
 *
 * @param review the entity being reviewed and the plan to update
 * @param property the field
 */
function decideNarrowCode(review: EntityPlanReview, property: SchemaProperty): void {
    const key = semanticPropertyKey(review.entity.entitySetName, property.name);
    const decision = review.plan.get(key);
    if (
        property.primitiveType === 'string' &&
        !property.isKey &&
        property.enumValues === undefined &&
        !fitsDescription(property) &&
        stringFacets(property).period === undefined &&
        !review.textsOfCodes.has(property.name) &&
        !isNameForm(property) &&
        (decision === undefined || (decision.role === 'unknown' && decision.source !== 'concept'))
    ) {
        review.plan.set(key, codeDecision(decision?.confidence ?? 0, decision?.abstentionReason ?? 'no-candidate'));
    }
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
        (reviewed.source === 'concept' && !reviewed.bestEffort) ||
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
 * @param list - The value list; one whose value help the service does not declare supplies nothing.
 */
function bindValueList(bindings: SupplierBindings, list: ValueList): void {
    const { entity, valueHelp, parameters, displayLinks } = list;
    if (!valueHelp) {
        return;
    }
    const properties = new Map(entity.properties.map((property) => [property.name, property]));
    for (const { direction, localProperty, valueListProperty } of parameters) {
        const written = direction === 'InOut' || direction === 'Out';
        if (written && localProperty && valueHelp.properties.some(({ name }) => name === valueListProperty)) {
            bindSupplier(
                bindings,
                entity.entitySetName,
                properties.get(localProperty),
                `${valueHelp.entitySetName}.${valueListProperty}`
            );
        }
    }
    for (const link of displayLinks) {
        bindSupplier(
            bindings,
            entity.entitySetName,
            link.localProperty,
            `${valueHelp.entitySetName}.${link.targetTextProperty.name}`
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
    valueLists(graph).forEach((list) => bindValueList(bindings, list));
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
 * Whether a role holds words: it is made for strings, and the registry lets no key have it, as it does a number, a
 * plant or a year.
 *
 * @param role the role
 * @returns true for a role that holds words
 */
function isWordRole(role: string): boolean {
    const { keyPolicy, compatiblePrimitiveTypes } = semanticRoleDefinition(role) ?? {};
    return keyPolicy === 'forbidden' && compatiblePrimitiveTypes?.includes('string') === true;
}

const UNDECIDED: ReadonlySet<string> = new Set(['unknown']);

/**
 * The role the fields linked to a field agree on.
 *
 * @param linked - Semantic keys of the linked fields.
 * @param roles - Roles by semantic key.
 * @param open - Roles that are no evidence, neither for nor against the role of the others.
 * @returns The decision, or undefined when none has a role or they disagree.
 */
function agreedRole(
    linked: ReadonlySet<string>,
    roles: ReadonlyMap<string, SemanticClassification>,
    open: ReadonlySet<string>
): SemanticClassification | undefined {
    const [decision, ...others] = [...linked]
        .flatMap((key) => roles.get(key) ?? [])
        .filter(({ role }) => !open.has(role));
    return others.every(({ role }) => role === decision.role) ? decision : undefined;
}

/** A guess that is more likely right than wrong. */
const EVEN_CHANCE = 0.5;

/**
 * The likeliest type of a field in its entity that can fill it, when it is more likely right than wrong once the types
 * that cannot are left out.
 *
 * @param alternatives - The likeliest types of the field in its entity.
 * @param fits - Whether a type can fill the field.
 * @returns The type, or undefined when none is likely.
 */
function likelyTypeThatFits(
    alternatives: NonNullable<ConceptMatch['alternatives']>,
    fits: (type: Pick<ConceptMatch, 'id'>) => boolean
): ConceptMatch | undefined {
    let left = 1;
    for (const type of alternatives) {
        if (fits(type)) {
            return type.similarity > EVEN_CHANCE * left ? { ...type, margin: 0, uncertain: true } : undefined;
        }
        left -= type.similarity;
    }
    return undefined;
}

/**
 * Give a text field whose likeliest bank type has no value short enough for it the next likely type of the field in its
 * entity. When none is likely, the field holds the code of what the type names, such as a sales office of four
 * characters; only the text of a code keeps its type, as it holds words.
 *
 * @param graph - Service schema.
 * @param classifications - Decisions by semantic key.
 * @param conceptBank - Resolves the value bank of a type; without one nothing changes.
 * @returns The decisions, with the types that fit.
 */
export function typesThatFit(
    graph: SchemaGraph,
    classifications: ReadonlyMap<string, SemanticClassification>,
    conceptBank: ((id: string) => ConceptBank | undefined) | undefined
): ReadonlyMap<string, SemanticClassification> {
    const result = new Map(classifications);
    for (const entity of graph.entities) {
        for (const property of entity.properties) {
            const key = semanticPropertyKey(entity.entitySetName, property.name);
            const decision = classifications.get(key);
            const concept = decision?.concept;
            const fits = ({ id }: Pick<ConceptMatch, 'id'>): boolean => {
                const bank = conceptBank?.(id);
                return id === CODE_TYPE || (bank && conceptValue(bank, entity, property, 0, 1)) !== undefined;
            };
            if (
                !conceptBank ||
                !concept ||
                property.primitiveType !== 'string' ||
                isNameForm(property) ||
                fits(concept)
            ) {
                continue;
            }
            const type = likelyTypeThatFits(concept.alternatives ?? [], fits) ?? {
                id: CODE_TYPE,
                similarity: concept.similarity,
                margin: 0
            };
            result.set(
                key,
                decision.source === 'concept'
                    ? conceptDecision(type, decision.abstentionReason)
                    : Object.freeze({ ...decision, concept: type })
            );
        }
    }
    return result;
}

/**
 * Whether the classifier is certain which kind of names a field holds: its bank type is specific, as a generic one says
 * nothing about the words, and the bank holds no codes.
 *
 * @param decision - The field's decision.
 * @param conceptBank - Resolves the value bank of a type.
 * @returns True for a field whose type is certain.
 */
function hasCertainType(
    decision: SemanticClassification | undefined,
    conceptBank: ((id: string) => ConceptBank | undefined) | undefined
): decision is SemanticClassification {
    const { role, concept } = decision ?? {};
    const isSpecific = role === 'unknown' && concept?.roles !== undefined && concept.uncertain !== true;
    const bank = isSpecific ? conceptBank?.(concept.id) : undefined;
    return bank !== undefined && holdsNames(bank);
}

/**
 * Give linked fields without a role the bank type the classifier is most certain of for any of them. A value help often
 * calls its text no more than `Text`, while the field that shows it says what the text is about.
 *
 * @param fields - Semantic keys of the fields that may take another type.
 * @param linked - Semantic keys of the linked fields by semantic key.
 * @param result - Decisions by semantic key, updated in place.
 * @param isCertain - Whether a decision names a certain type.
 */
function shareLinkedTypes(
    fields: ReadonlyArray<string>,
    linked: ReadonlyMap<string, ReadonlySet<string>>,
    result: Map<string, SemanticClassification>,
    isCertain: (decision: SemanticClassification | undefined) => decision is SemanticClassification
): void {
    let shared: Array<readonly [string, SemanticClassification]>;
    do {
        // Every change makes a field more certain, so the rounds end.
        shared = fields.flatMap((key) => {
            const own = result.get(key);
            const others = [...(linked.get(key) ?? [])].map((other) => result.get(other)).filter(isCertain);
            const [best] = others.sort((left, right) => right.confidence - left.confidence);
            return best && (!isCertain(own) || best.confidence > own.confidence) ? [[key, best] as const] : [];
        });
        shared.forEach(([key, decision]) => result.set(key, decision));
    } while (shared.length > 0);
}

/**
 * Give a field without a role the word role of the fields it is linked to, when those with a role agree: linked fields
 * hold the same words, so what is known about one of them holds for the others. The role passes on from field to field,
 * and the nearest one decides. Roles of codes are not shared: a source owns the codes its readers take. Only a key known
 * as no more than some identifier takes the role its readers agree on, such as a user. Linked fields that stay without a
 * role, or with one that says only that they hold a text, share a bank type of names instead.
 *
 * @param graph - Service schema.
 * @param classifications - Detected roles by semantic key.
 * @param conceptBank - Resolves the value bank of a type; without it no types are shared.
 * @returns The roles, with those of the linked fields added.
 */
export function shareLinkedRoles(
    graph: SchemaGraph,
    classifications: ReadonlyMap<string, SemanticClassification>,
    conceptBank?: (id: string) => ConceptBank | undefined
): ReadonlyMap<string, SemanticClassification> {
    const linked = new Map<string, Set<string>>();
    const link = (from: string, to: string): void => {
        linked.set(from, (linked.get(from) ?? new Set()).add(to));
    };
    for (const [reader, { sources }] of supplierBindings(graph)) {
        for (const source of sources) {
            link(source, reader);
            link(reader, source);
        }
    }
    const result = new Map(classifications);
    const roleOf = (key: string): string => result.get(key)?.role ?? 'unknown';
    const fits = (decision: SemanticClassification | undefined, property: SchemaProperty): boolean =>
        decision !== undefined && routedRoleCompatibility(decision.role, property) === 'compatible';
    const isCertain = (decision: SemanticClassification | undefined): decision is SemanticClassification =>
        hasCertainType(decision, conceptBank);
    const isOpen = (key: string): boolean => roleOf(key) === 'unknown' && !isCertain(result.get(key));
    const candidates = graph.entities.flatMap(({ entitySetName, properties }) =>
        properties.flatMap((property) => {
            const key = semanticPropertyKey(entitySetName, property.name);
            const fields = linked.get(key);
            return fields && !property.isKey && isOpen(key) ? [{ key, property, fields }] : [];
        })
    );
    let agreed: Array<readonly [string, SemanticClassification]>;
    do {
        // A round reads the roles of the round before, so the order of the schema does not decide.
        agreed = candidates.flatMap(({ key, property, fields }) => {
            const decision = isOpen(key) ? agreedRole(fields, result, UNDECIDED) : undefined;
            return decision && isWordRole(decision.role) && fits(decision, property) ? [[key, decision] as const] : [];
        });
        agreed.forEach(([key, decision]) => result.set(key, decision));
    } while (agreed.length > 0);
    const saysNothing = (role: string): boolean =>
        role === 'unknown' || semanticRoleDefinition(role)?.family === 'narrative';
    const texts = graph.entities.flatMap(({ entitySetName, properties }) =>
        properties
            .filter(({ isKey, primitiveType, enumValues }) => !isKey && primitiveType === 'string' && !enumValues)
            .map(({ name }) => semanticPropertyKey(entitySetName, name))
    );
    shareLinkedTypes(
        texts.filter((key) => linked.has(key) && saysNothing(roleOf(key))),
        linked,
        result,
        isCertain
    );
    for (const { entitySetName, properties } of graph.entities) {
        for (const property of properties.filter(({ isKey }) => isKey)) {
            const key = semanticPropertyKey(entitySetName, property.name);
            const decision = agreedRole(linked.get(key) ?? new Set(), result, OPEN_ROLES);
            const fillsKey = decision !== undefined && roleFillsKeys(decision.role);
            if (fillsKey && roleOf(key) === 'business_identifier' && fits(decision, { ...property, isKey: false })) {
                result.set(key, decision);
            }
        }
    }
    return result;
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
