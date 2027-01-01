import type { SchemaGraph, SchemaProperty } from '../schema/graph.js';
import { valueLists } from '../schema/value-lists.js';
import type { ConceptMatch, SemanticClassification } from '../types.js';
import {
    isMeasuresUnitAnnotation,
    SAP_PROTOCOL_ENTITY_SET_PREFIX,
    SAP_V2_DISPLAY_FORMAT,
    SAP_V2_TERM,
    VOCABULARY_TERM_SUFFIX
} from '../spec/odata.js';
import { capCodeListField } from './cap-code-lists.js';
import { conceptDecision, semanticPropertyKey } from './classifier.js';
import {
    routedRoleCompatibility,
    semanticRoleDefinition,
    semanticRoleHasFormat,
    semanticRoleIsStandardCode
} from './role-registry.js';
import { semanticRules, type WordLexicalRule } from './rule-store.js';
import { identifierTokens } from '../naming.js';

/**
 * Whether any of the candidate words occurs in a set of words.
 *
 * @param words the words of a name
 * @param candidates the words to look for
 * @returns true when at least one candidate is in the set
 */
function has(words: ReadonlySet<string>, ...candidates: ReadonlyArray<string>): boolean {
    return candidates.some((candidate) => words.has(candidate));
}

// Framework bookkeeping (CAP draft administration, Fiori `*_ac` action-control flags), never routed to business roles.
const TECHNICAL_FIELD_PATTERN = /^(?:Is|Has)(?:Active|Draft)Entity$|^Draft(?:AdministrativeData|Entity|UUID)|_ac$/iu;

/**
 * Whether a property is framework bookkeeping rather than business data.
 *
 * @param propertyName the property name
 * @returns true for a draft-administration or action-control field
 */
function isTechnicalField(propertyName: string): boolean {
    return TECHNICAL_FIELD_PATTERN.test(propertyName);
}

/**
 * The words of a name for the lexical rules, with each applied SAP abbreviation of the rule store expanded.
 *
 * @param name field name, label or description
 * @returns the words in name order
 */
function lexicalWords(name: string): ReadonlyArray<string> {
    return identifierTokens(name).map((token) => semanticRules().lexicalAbbreviations.get(token) ?? token);
}

/**
 * Whether a word rule matches: its type and last word fit, every group has a word of the name (consecutive and in
 * order for an adjacent rule), and no excluded word occurs.
 *
 * @param rule lexical word rule
 * @param tokens the words of the name, in order
 * @param primitiveType the field's primitive type
 * @returns true when the rule applies
 */
function wordRuleMatches(
    rule: WordLexicalRule,
    tokens: ReadonlyArray<string>,
    primitiveType: SchemaProperty['primitiveType']
): boolean {
    const last = tokens.at(-1);
    const holdsOneOf = (words: ReadonlySet<string>): boolean => tokens.some((token) => words.has(token));
    return (
        (rule.primitiveTypes === undefined || rule.primitiveTypes.has(primitiveType)) &&
        (rule.lastWord === undefined || (last !== undefined && rule.lastWord.has(last))) &&
        (rule.adjacent
            ? tokens.some((_, start) => rule.all.every((group, offset) => group.has(tokens[start + offset] ?? '')))
            : rule.all.every(holdsOneOf)) &&
        !holdsOneOf(rule.none)
    );
}

/**
 * The role of the first lexical rule of the rule store that matches a name; rule order is behaviour.
 * Exported for the rule-engine equivalence test.
 *
 * @param text field name, label or description
 * @param primitiveType the field's primitive type
 * @returns the role, or undefined when no rule matches
 */
export function lexicalRoleForText(text: string, primitiveType: SchemaProperty['primitiveType']): string | undefined {
    const fieldTokens = lexicalWords(text);
    for (const rule of semanticRules().lexicalRules) {
        if (rule.kind === 'first-word') {
            const word = fieldTokens.find((token) => rule.words.has(token));
            if (word) {
                return word;
            }
        } else if (wordRuleMatches(rule, fieldTokens, primitiveType)) {
            return rule.role;
        }
    }
    return undefined;
}

/**
 * A conservative lexical role from a field's name, label and description.
 *
 * @param property - Canonical schema property.
 * @returns A conservative lexical role, when one is recognized.
 */
function lexicalRole(property: SchemaProperty): string | undefined {
    if (property.primitiveType === 'bool') {
        return 'boolean_flag';
    }
    const propertyTokens = identifierTokens(property.name);
    const propertyWords = new Set(propertyTokens);
    const technicalRole = lexicalRoleForText(property.name, property.primitiveType);
    if (property.name.toLowerCase().endsWith('_fc') || (has(propertyWords, 'field') && has(propertyWords, 'control'))) {
        return property.primitiveType === 'string' ? 'control_code' : 'field_control';
    }
    if (
        technicalRole &&
        (semanticRules().rolePolicy.authoritative.has(technicalRole) ||
            (propertyTokens.includes('text') && ['country_name', 'region_name'].includes(technicalRole)))
    ) {
        return technicalRole;
    }
    if (
        property.primitiveType === 'string' &&
        (property.maxLength ?? Number.POSITIVE_INFINITY) <= 2 &&
        propertyTokens.at(-1) === 'control'
    ) {
        return 'control_code';
    }
    if (
        has(propertyWords, 'created', 'changed', 'modified', 'updated') &&
        has(propertyWords, 'by', 'user') &&
        !has(propertyWords, 'name', 'description', 'fullname')
    ) {
        return 'audit_user';
    }
    if (property.primitiveType === 'string' && has(propertyWords, 'error') && has(propertyWords, 'has')) {
        return 'indicator';
    }
    const roles = new Set(
        [property.name, property.label, property.description]
            .filter((evidence): evidence is string => Boolean(evidence))
            .map((evidence) => lexicalRoleForText(evidence, property.primitiveType))
            .filter((role): role is string => role !== undefined)
    );
    return roles.size === 1 ? roles.values().next().value : undefined;
}

/**
 * The lexical role of a field from its label, then its description, then its name; the first that names one wins.
 *
 * @param property the field
 * @returns the role, or undefined
 */
function preferredLexicalRole(property: SchemaProperty): string | undefined {
    for (const evidence of [property.label, property.description, property.name]) {
        if (evidence) {
            const role = lexicalRoleForText(evidence, property.primitiveType);
            if (role) {
                return role;
            }
        }
    }
    return undefined;
}

/**
 * The dimension-specific unit role a field's name, label and description name, when they agree on one.
 *
 * @param property the unit field
 * @returns the specific unit role, or undefined when none or several are named
 */
function specializedUnitRole(
    property: SchemaProperty
): 'duration_unit' | 'length_unit' | 'temperature_unit' | 'pressure_unit' | undefined {
    const roles = new Set(
        [property.name, property.label, property.description]
            .filter((evidence): evidence is string => Boolean(evidence))
            .map((evidence) => lexicalRoleForText(evidence, property.primitiveType))
            .map((role) => {
                if (role === 'duration_unit' || role === 'length_unit') {
                    return role;
                }
                if (role === 'temperature' || role === 'temperature_unit') {
                    return 'temperature_unit';
                }
                if (role === 'pressure' || role === 'pressure_unit') {
                    return 'pressure_unit';
                }
                return undefined;
            })
            .filter(
                (role): role is 'duration_unit' | 'length_unit' | 'temperature_unit' | 'pressure_unit' =>
                    role !== undefined
            )
    );
    return roles.size === 1 ? roles.values().next().value : undefined;
}

/**
 * The role of a field that is the text of another field naming a currency or a country.
 *
 * @param property the field
 * @param entity the owning entity
 * @returns `currency_name`, `country_name`, or undefined
 */
function textOwnerRole(property: SchemaProperty, entity: SchemaGraph['entities'][number]): string | undefined {
    const textOwner = entity.properties.find((candidate) => candidate.links?.text === property.name);
    if (!textOwner) {
        return undefined;
    }
    const ownerWords = new Set(identifierTokens(textOwner.name));
    if (entity.codeList === 'currency' || has(ownerWords, 'currency', 'waers')) {
        return 'currency_name';
    }
    return has(ownerWords, 'country', 'nation') ? 'country_name' : undefined;
}

/**
 * The role an annotation states without ambiguity: a non-negative display format, a vocabulary term with a role,
 * `Measures.Unit` on a measured field, or a V2 `sap:semantics` value with a role. A disabled annotation states none.
 *
 * @param annotation the annotation
 * @returns the role, or undefined
 */
function annotationRole(annotation: SchemaProperty['annotations'][number]): string | undefined {
    if (annotation.value === false || annotation.value === 'false') {
        return undefined;
    }
    const term = annotation.term.toLowerCase();
    if (
        (term === SAP_V2_TERM.displayFormat || term.endsWith(VOCABULARY_TERM_SUFFIX.displayFormat)) &&
        typeof annotation.value === 'string' &&
        annotation.value.toLowerCase() === SAP_V2_DISPLAY_FORMAT.nonNegative
    ) {
        return 'numeric_identifier';
    }
    const termRole = semanticRules().metadataRoles.vocabularyTerms.find(({ termSuffix }) =>
        term.endsWith(termSuffix)
    )?.role;
    if (termRole) {
        return termRole;
    }
    if (isMeasuresUnitAnnotation(annotation)) {
        return 'quantity';
    }
    if (term === SAP_V2_TERM.semantics && typeof annotation.value === 'string') {
        const sapSemanticRole = semanticRules().metadataRoles.sapSemantics.get(annotation.value.toLowerCase());
        if (sapSemanticRole) {
            return sapSemanticRole;
        }
    }
    return undefined;
}

/**
 * Resolve only authoritative semantic markers whose meaning is unambiguous.
 *
 * @param property - Canonical schema property.
 * @param entity - Owning entity, when code-list metadata is available.
 * @returns The explicit metadata role, when one is present.
 */
function explicitMetadataRole(property: SchemaProperty, entity?: SchemaGraph['entities'][number]): string | undefined {
    const codeListField = entity ? capCodeListField(entity, property) : undefined;
    if (codeListField && 'role' in codeListField) {
        return codeListField.role;
    }
    const textRole = entity ? textOwnerRole(property, entity) : undefined;
    if (textRole) {
        return textRole;
    }
    const links = property.links;
    if (links?.currency && (property.primitiveType === 'decimal' || property.primitiveType === 'int')) {
        return 'monetary_amount';
    }
    if (entity?.codeList === 'currency' && (links?.scale || links?.standardCode)) {
        return 'currency';
    }
    for (const annotation of property.annotations) {
        const role = annotationRole(annotation);
        if (role) {
            return role;
        }
    }
    const dataElementRole = property.dataElement
        ? semanticRules().roleByDataElement.get(property.dataElement.toUpperCase())
        : undefined;
    return dataElementRole ?? (entity && measuredBy(entity, property).length > 0 ? 'unit_of_measure' : undefined);
}

/**
 * The fields of an entity that a string field is the `Measures.Unit` of, unless one of them also names it as
 * its currency.
 *
 * @param entity the entity
 * @param property the string field
 * @returns the measured fields
 */
function measuredBy(entity: SchemaGraph['entities'][number], property: SchemaProperty): SchemaProperty[] {
    const owners = entity.properties.filter(
        (owner) => owner.links?.unit === property.name && owner.annotations.some(isMeasuresUnitAnnotation)
    );
    return property.primitiveType === 'string' &&
        !entity.properties.some(({ links }) => links?.currency === property.name)
        ? owners
        : [];
}

/**
 * Narrow a role declared by metadata to a more specific one the rule store allows, such as a generic unit to a length
 * unit, or digits to the year they stand for. The classifier names it when it is sure, else the words of the field.
 *
 * @param property the field
 * @param explicitRole the role the metadata declares
 * @param classifier the classifier's decision, when it classified the field
 * @returns the refined role, or the declared role when no allowed refinement applies
 */
function refinedMetadataRole(
    property: SchemaProperty,
    explicitRole: string,
    classifier: SemanticClassification | undefined
): string {
    if (explicitRole === 'unit_of_measure') {
        return specializedUnitRole(property) ?? explicitRole;
    }
    const allowed = semanticRules().rolePolicy.refinableTo.get(explicitRole);
    const isSure =
        classifier !== undefined &&
        classifier.confidence >= (classifier.routeThreshold ?? semanticRules().thresholds.route);
    return (
        [isSure ? classifier.role : undefined, preferredLexicalRole(property)].find(
            (role) => role !== undefined && allowed?.has(role) === true
        ) ?? explicitRole
    );
}

/**
 * Build the classification of an accepted role.
 *
 * @param role the accepted role
 * @param source what decided the role
 * @param candidate the classifier's decision, when it supplied the role
 * @returns the frozen classification; confidence is that of the candidate, 1 for metadata or the lexical confidence otherwise
 */
function acceptedClassification(
    role: string,
    source: SemanticClassification['source'],
    candidate?: SemanticClassification
): SemanticClassification {
    return Object.freeze({
        ...(candidate ?? { confidence: source === 'metadata' ? 1 : semanticRules().thresholds.lexicalConfidence }),
        role,
        source,
        routeThreshold: source === 'classifier' ? (candidate?.routeThreshold ?? semanticRules().thresholds.route) : 0,
        abstentionReason: undefined
    });
}

/**
 * Build the classification of a field no role is accepted for, keeping the candidate's scores for inspection.
 *
 * @param candidate the classifier's decision, if any
 * @param reason why no role is accepted
 * @returns the frozen `unknown` classification
 */
function abstention(
    candidate: SemanticClassification | undefined,
    reason: NonNullable<SemanticClassification['abstentionReason']>
): SemanticClassification {
    return Object.freeze({
        role: 'unknown',
        confidence: candidate?.confidence ?? 0,
        source: 'unknown',
        ...(candidate?.routeThreshold === undefined ? {} : { routeThreshold: candidate.routeThreshold }),
        ...(candidate?.predictionSetSize === undefined ? {} : { predictionSetSize: candidate.predictionSetSize }),
        ...(candidate?.top === undefined ? {} : { top: candidate.top }),
        abstentionReason: reason
    });
}

/**
 * Whether a string field displays an organisation name: the word before its display word (else its entity's name)
 * is a subject word of the rule store, or it is the text of a code so named.
 *
 * @param entity the field's entity
 * @param property the field
 * @returns true when the field displays an organisation name
 */
function hasOrganizationDisplayEvidence(entity: SchemaGraph['entities'][number], property: SchemaProperty): boolean {
    if (property.primitiveType !== 'string') {
        return false;
    }
    const { subjectWords, displayWords } = semanticRules().rolePolicy.organizationNameEvidence;
    const hasSubject = (words: ReadonlyArray<string>): boolean => words.some((word) => subjectWords.has(word));
    const owner = entity.properties.find((candidate) => candidate.links?.text === property.name);
    if (owner !== undefined && hasSubject(identifierTokens(owner.name))) {
        return true;
    }
    const propertyWords = identifierTokens(property.name).filter((word) => !/^\d+$/u.test(word));
    const entityWords = identifierTokens(`${entity.name} ${entity.entitySetName}`);
    const display = propertyWords.findLastIndex((word) => displayWords.has(word));
    if (display < 0) {
        return false;
    }
    const head = propertyWords[display - 1];
    return head === undefined ? hasSubject(entityWords) : subjectWords.has(head);
}

/**
 * Whether a role found only from names may be accepted without classifier support.
 *
 * @param entity the field's entity
 * @param property the field
 * @param role the lexical role
 * @returns true when the role is not blocked and is precise enough, or backed by type, convention or display evidence
 */
function lexicalFallbackIsSafe(
    entity: SchemaGraph['entities'][number],
    property: SchemaProperty,
    role: string
): boolean {
    if (semanticRules().rolePolicy.lexicalBlocked.has(role)) {
        return false;
    }
    if (semanticRoleDefinition(role)?.lexicalPrecisionGate === true) {
        return true;
    }
    // A declared time-of-day column is not name-only evidence for `time`: type and name agree independently.
    // Decided here, not in the registry, since a registry change would invalidate the packaged classifier head.
    if (role === 'time' && property.primitiveType === 'time') {
        return true;
    }
    // RAP generates `<field>_fc` field-control properties: the suffix is a framework convention, not a naming guess.
    if (role === 'field_control' && property.primitiveType === 'int' && property.name.toLowerCase().endsWith('_fc')) {
        return true;
    }
    return role === 'org_name' && hasOrganizationDisplayEvidence(entity, property);
}

/**
 * The role a field's names and structure suggest, in order of specificity: bank identifiers, country names, text-owner roles, identifiers, organisation names, then the lexical rules.
 *
 * @param entity the field's entity
 * @param property the field
 * @returns the role, or undefined
 */
export function semanticRoleCandidate(
    entity: SchemaGraph['entities'][number],
    property: SchemaProperty
): string | undefined {
    const words = new Set(identifierTokens(property.name));
    if (has(words, 'iban')) {
        return 'iban';
    }
    if (has(words, 'bic', 'swift')) {
        return 'bic';
    }
    if (has(words, 'bank') && has(words, 'internal') && has(words, 'id')) {
        return 'bank_account_internal_id';
    }
    if (has(words, 'country') && has(words, 'name', 'text', 'description')) {
        return 'country_name';
    }
    const textRole = textOwnerRole(property, entity);
    if (textRole) {
        return textRole;
    }
    if (property.primitiveType === 'string' && lexicalRole(property) === 'numeric_identifier') {
        return 'numeric_identifier';
    }
    if (
        property.primitiveType === 'string' &&
        has(words, 'id', 'identifier', 'key', 'reference', 'ref') &&
        !has(words, 'name', 'text', 'description', 'status')
    ) {
        return 'business_identifier';
    }
    if (hasOrganizationDisplayEvidence(entity, property)) {
        return 'org_name';
    }
    return technicalNameRole(property) ?? lexicalRole(property) ?? preferredLexicalRole(property);
}

/**
 * The person or region name role of a field's technical name when its label is only a generic display label.
 *
 * @param property the field
 * @returns the role, or undefined
 */
function technicalNameRole(property: SchemaProperty): string | undefined {
    if (!/^(?:description|text|name)$/iu.test(property.label ?? '')) {
        return undefined;
    }
    const technical = lexicalRoleForText(property.name, property.primitiveType);
    return technical && ['person_full_name', 'person_first_name', 'person_last_name', 'region_name'].includes(technical)
        ? technical
        : undefined;
}

/** The compatibility of a candidate role with a field. */
type RoleCompatibility = ReturnType<typeof routedRoleCompatibility>;

/** The classifier and lexical candidates of one field without a metadata role, and how each fits it. */
interface FieldCandidates {
    /** The classifier's decision, when it classified the field. */
    classifier: SemanticClassification | undefined;
    classifierCompatibility: RoleCompatibility | undefined;
    /** The classifier's role when it is compatible with the field. */
    classifierRole: string | undefined;
    /** The role the field name suggests. */
    lexicalRole: string | undefined;
    lexicalCompatibility: RoleCompatibility | undefined;
    /** The lexical role when it is compatible with the field. */
    compatibleLexicalRole: string | undefined;
    /** The compatible lexical role when it may also be accepted on its own, as a fallback. */
    lexicalFallback: string | undefined;
}

/**
 * Accept the lexical fallback when it is allowed, or abstain for the given reason.
 *
 * @param candidates the field's candidates
 * @param reason the abstention reason when no fallback is allowed
 * @returns the decision
 */
function lexicalFallbackOr(
    candidates: FieldCandidates,
    reason: NonNullable<SemanticClassification['abstentionReason']>
): SemanticClassification {
    return candidates.lexicalFallback !== undefined
        ? acceptedClassification(candidates.lexicalFallback, 'lexical-fallback')
        : abstention(candidates.classifier, reason);
}

/**
 * The decision for a classifier role that fails its gates: confidence below the decision's own route threshold
 * (else the registry's), or a prediction set other than the role alone.
 *
 * @param candidates the field's candidates
 * @param classifier the classifier's decision
 * @param classifierRole the classifier's compatible role
 * @returns the lexical fallback or abstention, or undefined when the role passes its gates
 */
function classifierGateFailure(
    candidates: FieldCandidates,
    classifier: SemanticClassification,
    classifierRole: string
): SemanticClassification | undefined {
    const threshold =
        classifier.routeThreshold ??
        semanticRoleDefinition(classifierRole)?.routeThreshold ??
        semanticRules().thresholds.route;
    const outsideSet = classifier.predictionSetSize !== undefined && classifier.predictionSetSize !== 1;
    const contradictsSet =
        classifier.predictionSet !== undefined &&
        (classifier.predictionSet.length !== 1 || classifier.predictionSet[0] !== classifierRole);
    if (classifier.confidence < threshold || outsideSet || contradictsSet) {
        return lexicalFallbackOr(
            candidates,
            classifier.confidence < threshold ? 'below-threshold' : 'conflicting-candidates'
        );
    }
    return undefined;
}

/**
 * The decision for a classifier role that passed its gates: accepted unless a compatible lexical role disagrees
 * and the role does not reach its conflict threshold.
 *
 * @param candidates the field's candidates
 * @param classifier the classifier's decision
 * @param classifierRole the classifier's compatible role
 * @returns the decision
 */
function classifierAgainstLexical(
    candidates: FieldCandidates,
    classifier: SemanticClassification,
    classifierRole: string
): SemanticClassification {
    const { compatibleLexicalRole } = candidates;
    if (!compatibleLexicalRole || classifierRole === compatibleLexicalRole) {
        return acceptedClassification(classifierRole, 'classifier', classifier);
    }
    const definition = semanticRoleDefinition(classifierRole);
    const conflictThreshold = Math.max(
        classifier.routeThreshold ?? definition?.routeThreshold ?? semanticRules().thresholds.route,
        definition?.conflictThreshold ?? semanticRules().thresholds.conflict
    );
    if (classifier.predictionSetSize === 1 && classifier.confidence >= conflictThreshold) {
        return acceptedClassification(classifierRole, 'classifier', classifier);
    }
    return lexicalFallbackOr(candidates, 'conflicting-candidates');
}

/**
 * Decide between the classifier and lexical candidates of a field the classifier did not abstain on.
 *
 * @param candidates the field's candidates
 * @returns the decision
 */
function arbitrateCandidates(candidates: FieldCandidates): SemanticClassification {
    const { classifier, classifierCompatibility, classifierRole, lexicalRole, lexicalCompatibility } = candidates;
    const { compatibleLexicalRole, lexicalFallback } = candidates;
    if (classifierRole && classifier?.confirmed) {
        // The second head names kinds of values by their general role only, so a role of the same family that the
        // field's own name says tells more: a dimension rather than a unit, a mobile phone rather than a phone.
        const isRefined =
            lexicalFallback !== undefined &&
            semanticRoleDefinition(lexicalFallback)?.family === semanticRoleDefinition(classifierRole)?.family;
        return isRefined
            ? classifierAgainstLexical(candidates, classifier, classifierRole)
            : acceptedClassification(classifierRole, 'classifier', classifier);
    }
    if (classifierRole && classifier) {
        return (
            classifierGateFailure(candidates, classifier, classifierRole) ??
            classifierAgainstLexical(candidates, classifier, classifierRole)
        );
    }

    if (compatibleLexicalRole) {
        return lexicalFallbackOr(candidates, 'lexical-gate');
    }

    if (classifier && classifierCompatibility && classifierCompatibility !== 'compatible') {
        return abstention(classifier, classifierCompatibility);
    }
    if (lexicalRole && lexicalCompatibility && lexicalCompatibility !== 'compatible') {
        return abstention(classifier, lexicalCompatibility);
    }
    return abstention(classifier, 'no-candidate');
}

/**
 * Decide the role of one field: metadata first, no role for technical and code-list companion fields, then the
 * classifier and lexical candidates.
 *
 * @param entity the field's entity
 * @param property the field
 * @param learned the classifier's decisions by semantic key
 * @returns the decision
 */
function arbitrateField(
    entity: SchemaGraph['entities'][number],
    property: SchemaProperty,
    learned: ReadonlyMap<string, SemanticClassification>
): SemanticClassification {
    const key = semanticPropertyKey(entity.entitySetName, property.name);
    const classifier = learned.get(key);
    const metadataRole = explicitMetadataRole(property, entity);
    if (metadataRole) {
        const refinedRole = refinedMetadataRole(property, metadataRole, classifier);
        const compatibility = routedRoleCompatibility(refinedRole, property);
        return compatibility === 'compatible'
            ? acceptedClassification(refinedRole, 'metadata')
            : abstention(undefined, compatibility);
    }

    // Code-list companions have no semantic role; the code-list provider fills them from the row's code.
    if (isTechnicalField(property.name) || capCodeListField(entity, property) !== undefined) {
        return abstention(classifier, 'technical-field');
    }
    const lexicalRole = semanticRoleCandidate(entity, property);
    const classifierCompatibility = classifier ? routedRoleCompatibility(classifier.role, property) : undefined;
    const lexicalCompatibility = lexicalRole ? routedRoleCompatibility(lexicalRole, property) : undefined;
    const classifierRole = classifierCompatibility === 'compatible' ? classifier?.role : undefined;
    const compatibleLexicalRole = lexicalCompatibility === 'compatible' ? lexicalRole : undefined;
    const lexicalFallback =
        compatibleLexicalRole !== undefined && lexicalFallbackIsSafe(entity, property, compatibleLexicalRole)
            ? compatibleLexicalRole
            : undefined;
    const candidates: FieldCandidates = {
        classifier,
        classifierCompatibility,
        classifierRole,
        lexicalRole,
        lexicalCompatibility,
        compatibleLexicalRole,
        lexicalFallback
    };
    const classifierAbstained = classifier?.role === 'unknown' || classifier?.top?.[0]?.role === 'unknown';
    if (classifierAbstained) {
        return lexicalFallbackOr(candidates, 'classifier-unknown');
    }
    return arbitrateCandidates(candidates);
}

/**
 * Arbitrate classifier, metadata, and lexical candidates conservatively.
 *
 * @param graph the schema graph
 * @param learned the classifier's decisions by field key
 * @returns the final decision of every field by field key
 */
export function arbitrateSemanticClassifications(
    graph: SchemaGraph,
    learned: ReadonlyMap<string, SemanticClassification>
): ReadonlyMap<string, SemanticClassification> {
    const resolved = new Map<string, SemanticClassification>();
    for (const entity of graph.entities) {
        for (const property of entity.properties) {
            resolved.set(
                semanticPropertyKey(entity.entitySetName, property.name),
                arbitrateField(entity, property, learned)
            );
        }
    }
    acceptConcepts(graph, learned, resolved);
    alignUnitDimensions(graph, learned, resolved);
    alignReferencedCodeKeys(graph, resolved);
    return resolved;
}

/** The unit role of the dimension a measured field's role measures. */
const UNIT_ROLE_OF_MEASURE: Readonly<Record<string, string>> = {
    distance: 'length_unit',
    duration: 'duration_unit',
    temperature: 'temperature_unit',
    pressure: 'pressure_unit'
};

/**
 * The unit role of the dimension a measured field measures, when its decided, classifier and lexical roles that
 * name a dimension agree.
 *
 * @param entitySet the field's entity set
 * @param property the measured field
 * @param learned the classifier's decisions
 * @param resolved the arbitrated decisions
 * @returns the unit role, or undefined when no evidence or conflicting evidence names a dimension
 */
function measuredUnitRole(
    entitySet: string,
    property: SchemaProperty,
    learned: ReadonlyMap<string, SemanticClassification>,
    resolved: ReadonlyMap<string, SemanticClassification>
): string | undefined {
    const key = semanticPropertyKey(entitySet, property.name);
    const evidence = [
        resolved.get(key)?.role,
        learned.get(key)?.role,
        ...[property.name, property.label].map((text) =>
            text ? lexicalRoleForText(text, property.primitiveType) : undefined
        )
    ];
    const units = new Set(
        evidence.flatMap((role) => (role && UNIT_ROLE_OF_MEASURE[role] ? [UNIT_ROLE_OF_MEASURE[role]] : []))
    );
    return units.size === 1 ? [...units][0] : undefined;
}

/**
 * Give a generic unit field the unit role of the one dimension measured by the fields whose unit link names it
 * (a distance's unit is a length unit).
 *
 * @param graph schema graph
 * @param learned the classifier's decisions
 * @param resolved arbitrated decisions, updated in place
 */
function alignUnitDimensions(
    graph: SchemaGraph,
    learned: ReadonlyMap<string, SemanticClassification>,
    resolved: Map<string, SemanticClassification>
): void {
    for (const entity of graph.entities) {
        for (const property of entity.properties) {
            const key = semanticPropertyKey(entity.entitySetName, property.name);
            const decision = resolved.get(key);
            const owners = entity.properties.filter(({ links }) => links?.unit === property.name);
            if (decision?.role !== 'unit_of_measure' || owners.length === 0) {
                continue;
            }
            const dimensions = new Set(
                owners.map((owner) => measuredUnitRole(entity.entitySetName, owner, learned, resolved))
            );
            const [unitRole] = dimensions;
            if (dimensions.size === 1 && unitRole && routedRoleCompatibility(unitRole, property) === 'compatible') {
                resolved.set(key, Object.freeze({ ...decision, role: unitRole }));
            }
        }
    }
}

// Only these abstentions mean "no role fits"; metadata conflicts, key policy, framework fields and
// domain gates keep their decision.
const CONCEPT_ELIGIBLE_ABSTENTIONS = new Set<SemanticClassification['abstentionReason']>([
    'no-candidate',
    'classifier-unknown',
    'below-threshold',
    'conflicting-candidates',
    'incompatible-type',
    'lexical-gate'
]);

/**
 * Whether the classifier is certain that a text field holds another kind of value than the role chosen for it. Metadata
 * always keeps its role, and so does a role that writes the same kind of value as the type.
 *
 * @param decision the arbitrated decision of the field
 * @param type the bank type the classifier names, if any
 * @returns true when the type decides the field
 */
function typeOutranksRole(decision: SemanticClassification, type: ConceptMatch): boolean {
    return (
        decision.source !== 'metadata' &&
        type.uncertain !== true &&
        type.roles !== undefined &&
        !type.roles.includes(decision.role)
    );
}

/** A guess with a higher probability is more likely right than wrong. */
const EVEN_CHANCE = 0.5;

/**
 * The role of a field when the classifier is certain of neither its role nor its bank type, but the role is more likely
 * right than wrong and the type is not. A role that says only that a field holds a text names no values, so the type
 * decides; a guessed code reads no better than any code of the field's form; and a guess claims no format that values
 * are checked against.
 *
 * @param property the field
 * @param decision the arbitrated decision of the field, without a role
 * @param classifier the classifier's decision
 * @param type the bank type the classifier names
 * @returns the decision for the role, or undefined when the type is the better guess
 */
function likelierRole(
    property: SchemaProperty,
    decision: SemanticClassification,
    classifier: SemanticClassification | undefined,
    type: ConceptMatch
): SemanticClassification | undefined {
    if (classifier === undefined || decision.abstentionReason !== 'below-threshold' || type.uncertain !== true) {
        return undefined;
    }
    const { role, confidence } = classifier;
    const definition = semanticRoleDefinition(role);
    const isLikelier = confidence > EVEN_CHANCE && type.similarity <= EVEN_CHANCE;
    const namesValues = definition?.family !== 'narrative' && definition?.keyPolicy === 'forbidden';
    return isLikelier &&
        namesValues &&
        !semanticRoleHasFormat(role) &&
        routedRoleCompatibility(role, property) === 'compatible'
        ? acceptedClassification(role, 'classifier', { ...classifier, routeThreshold: 0 })
        : undefined;
}

/**
 * Give a field the bank type the classifier names when no role was accepted, or the role writes another kind of value
 * than a type the classifier is certain of. A role that the field a value comes from has too is confirmed, and of two
 * uncertain guesses the likelier one decides. The field must be an ordinary value column of an application entity set:
 * not a key, flag, UUID, framework field or SAP Gateway protocol set column.
 *
 * @param graph schema graph
 * @param learned classifier decisions, which carry the prototype-head match
 * @param resolved arbitrated decisions, updated in place
 */
function acceptConcepts(
    graph: SchemaGraph,
    learned: ReadonlyMap<string, SemanticClassification>,
    resolved: Map<string, SemanticClassification>
): void {
    const confirmed = new Set(
        fieldReferences(graph).flatMap(({ source, target }) =>
            source !== target && resolved.get(source)?.role === resolved.get(target)?.role ? [source] : []
        )
    );
    for (const entity of graph.entities) {
        if (entity.entitySetName.startsWith(SAP_PROTOCOL_ENTITY_SET_PREFIX)) {
            continue;
        }
        for (const property of entity.properties) {
            const key = semanticPropertyKey(entity.entitySetName, property.name);
            const decision = resolved.get(key);
            const concept = learned.get(key)?.concept;
            if (concept === undefined || decision === undefined) {
                continue;
            }
            const isValueColumn =
                !property.isKey &&
                property.enumValues === undefined &&
                ['string', 'int', 'decimal'].includes(property.primitiveType);
            const isRecognized = decision.role !== 'unknown';
            // A recognized role keeps its decision and carries the concept as a fallback for when no provider
            // can serve the role.
            if (isRecognized && !(isValueColumn && !confirmed.has(key) && typeOutranksRole(decision, concept))) {
                resolved.set(key, Object.freeze({ ...decision, concept }));
            } else if (isValueColumn && (isRecognized || CONCEPT_ELIGIBLE_ABSTENTIONS.has(decision.abstentionReason))) {
                const role = isRecognized ? undefined : likelierRole(property, decision, learned.get(key), concept);
                resolved.set(
                    key,
                    role ? Object.freeze({ ...role, concept }) : conceptDecision(concept, decision.abstentionReason)
                );
            }
        }
    }
}

/** The roles of fields that hold a unit of measure. */
const UNIT_ROLES: ReadonlySet<string> = new Set(['unit_of_measure', ...Object.values(UNIT_ROLE_OF_MEASURE)]);

/**
 * Every field a relationship or a value list lets refer to another field, with the field it refers to.
 *
 * @param graph schema graph
 * @returns the pairs of semantic keys
 */
function fieldReferences(graph: SchemaGraph): Array<{ source: string; target: string }> {
    const related = graph.relationships.flatMap(({ fromEntitySet, toEntitySet, mappings }) =>
        mappings.map(({ sourceProperty, targetProperty }) => ({
            source: semanticPropertyKey(fromEntitySet, sourceProperty),
            target: semanticPropertyKey(toEntitySet, targetProperty)
        }))
    );
    const listed = valueLists(graph).flatMap(({ entity, collection, parameters }) =>
        parameters.flatMap(({ direction, localProperty, valueListProperty }) =>
            direction !== 'DisplayOnly' && localProperty && valueListProperty
                ? [
                      {
                          source: semanticPropertyKey(entity.entitySetName, localProperty),
                          target: semanticPropertyKey(collection, valueListProperty)
                      }
                  ]
                : []
        )
    );
    return [...related, ...listed];
}

/**
 * Give a key without a role the role of the fields that refer to it when those agree on one unit or other standard
 * code. A unit needs one such field; a country or a currency, whose word also names what belongs to it (a country's
 * chart of accounts), needs half of the referring fields.
 *
 * @param graph schema graph
 * @param resolved arbitrated decisions, updated in place
 */
function alignReferencedCodeKeys(graph: SchemaGraph, resolved: Map<string, SemanticClassification>): void {
    const referencing = new Map<string, Set<string>>();
    for (const { source, target } of fieldReferences(graph)) {
        referencing.set(target, (referencing.get(target) ?? new Set()).add(source));
    }
    const codeRole = (source: string): string[] => {
        const role = resolved.get(source)?.role;
        return role !== undefined && (UNIT_ROLES.has(role) || semanticRoleIsStandardCode(role)) ? [role] : [];
    };
    for (const entity of graph.entities) {
        for (const key of entity.properties.filter(({ isKey }) => isKey)) {
            const target = semanticPropertyKey(entity.entitySetName, key.name);
            const sources = [...(referencing.get(target) ?? [])];
            const held = sources.flatMap(codeRole);
            const [role] = held;
            if (
                role &&
                new Set(held).size === 1 &&
                (UNIT_ROLES.has(role) || held.length * 2 >= sources.length) &&
                resolved.get(target)?.role === 'unknown' &&
                routedRoleCompatibility(role, key) === 'compatible'
            ) {
                resolved.set(target, acceptedClassification(role, 'metadata'));
            }
        }
    }
}
