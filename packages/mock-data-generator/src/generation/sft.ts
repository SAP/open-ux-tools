import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import { capCodeList } from '../semantics/cap-code-lists.js';
import { semanticPropertyKey } from '../semantics/classifier.js';
import { semanticRoleCandidate } from '../semantics/lexical-fallback.js';
import { semanticRoleDefinition } from '../semantics/role-registry.js';
import type {
    ExistingMockData,
    JsonValue,
    MockDataGeneratorDiagnostic,
    MockDataGeneratorOptions,
    MockDataGenerationProgress,
    MockDataRow,
    MockDataServiceIdentity,
    SemanticClassification,
    SftAssignmentStatistics,
    SftCandidateRelevancePair,
    SftCandidateRelevanceVerifier,
    SftFieldRequest,
    SftGenerationStatistics,
    SftGenerator,
    SftResourceOutcome,
    SftSkippedResource
} from '../types.js';
import { coherencePropertyNames } from './coherence.js';
import { propertyValueIsValid } from './constraints.js';
import { SAP_PROTOCOL_ENTITY_SET_PREFIX, SAP_V2_TERM, VOCABULARY_TERM_SUFFIX } from '../spec/odata.js';
import { semanticRules, fieldFilter } from '../semantics/rule-store.js';
import {
    DEFAULT_SFT_ENTITY_TIMEOUT_MS,
    DEFAULT_SFT_SERVICE_BUDGET_MS,
    MAX_SFT_STRING_LENGTH,
    MINIMUM_SFT_ATTEMPT_MS
} from '../limits.js';
import { descriptiveKeyNames } from './key-identity.js';
import { referencedValueLinks } from './referenced-values.js';
import { authoredRows, generatedRowFlags } from './authored.js';
import { contributorFillsUnreadably } from './rows.js';
import { semanticValueIsValid } from './semantic-plan.js';
import { cellText, errorMessage } from '../guards.js';
import { compareCodePoints } from '../ordering.js';
import { periodTextNames } from './code-texts.js';
import { withReservedHost } from '../spec/reserved-domains.js';
import { inFacetForm, stringFacets } from '../spec/facets.js';
import { phrase } from '../quality/field-words.js';
import { identifierForm, lastDigitRun, renumbered } from './identifier-form.js';

export { lastDigitRun } from './identifier-form.js';
import { nameLeakTest } from '../quality/realism-text.js';

const SFT_PRIMITIVE_TYPES = new Set<SchemaProperty['primitiveType']>(['string', 'int', 'decimal']);
// Grace past its budget for a generator to return completed rows: one native decode step on a loaded machine.
const GENERATOR_STOP_GRACE_MS = 1_500;
// `SAP__` entity sets are SAP Gateway protocol plumbing no application renders; the deterministic tier fills them.
const PROTOCOL_ARTIFACT_ENTITY_SET_PREFIX = SAP_PROTOCOL_ENTITY_SET_PREFIX;

/** Raised when the candidate relevance check is aborted or exceeds its time budget. */
class CandidateRelevanceError extends Error {
    constructor() {
        super('SFT_CANDIDATE_RELEVANCE_FAILED');
    }
}

const UNVERIFIED_KEPT_MESSAGE =
    'Model display values passed the field constraints but the relevance check did not confirm them; they are kept as the closest values available.';

const VERIFIER_UNAVAILABLE_MESSAGE =
    'No model or independent relevance check is available for this generated code/text domain; its deterministic values are kept and its meaning is unverified.';

interface SftRunResult {
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    diagnostics: ReadonlyArray<MockDataGeneratorDiagnostic>;
    degraded: boolean;
    statistics: SftGenerationStatistics;
    relevanceVerifiedResources: ReadonlySet<string>;
}

/**
 * Whether an entity set is a framework-provided protocol set rather than application data.
 *
 * @param entitySetName the entity set name as declared by the service
 * @returns true when the set belongs to the reserved SAP Gateway namespace
 */
export function isProtocolArtifactEntitySet(entitySetName: string): boolean {
    return entitySetName.startsWith(PROTOCOL_ARTIFACT_ENTITY_SET_PREFIX);
}

/**
 * Whether a value is a plain object, one whose prototype is `Object.prototype` or null.
 *
 * @param value the value to test
 * @returns true for a plain object
 */
function isPlainRecord(value: unknown): value is Record<string, unknown> {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        return false;
    }
    const prototype: unknown = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
}

/**
 * A text trimmed, with runs of whitespace collapsed to one space and lower-cased, for comparisons.
 *
 * @param value the text
 * @returns the normalized text
 */
function normalizedText(value: string): string {
    return value.trim().replace(/\s+/gu, ' ').toLocaleLowerCase('en-US');
}

/**
 * A text with its regular-expression special characters escaped, so it matches literally in a pattern.
 *
 * @param value the text
 * @returns the escaped text
 */
function escapedRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`);
}

/**
 * Whether a proposed value repeats the prompt's instructions instead of holding content; its whole row is
 * then distrusted.
 *
 * @param property the field
 * @param value proposed value
 * @returns true for an instruction echo
 */
export function isInstructionEcho(property: SchemaProperty, value: unknown): boolean {
    if (typeof value !== 'string') {
        return false;
    }
    const normalized = normalizedText(value);
    if (semanticRules().modelOutputFilters.instructionEcho.some((pattern) => pattern.test(normalized))) {
        return true;
    }
    const fieldPattern = [property.name, property.label, property.description]
        .filter((candidate): candidate is string => Boolean(candidate))
        .map((candidate) => escapedRegExp(normalizedText(candidate)))
        .join('|');
    return (
        fieldPattern.length > 0 &&
        fieldFilter(semanticRules().modelOutputFilters.fieldInstruction, fieldPattern).test(normalized)
    );
}

/**
 * Whether a proposed string is a placeholder: a field name, placeholder word, bare path or URL, echoed
 * instruction, or a field name with a placeholder word or ordinal.
 *
 * @param property the field
 * @param value proposed string
 * @returns true for a placeholder
 */
export function isNarrativePlaceholder(property: SchemaProperty, value: string): boolean {
    const normalized = normalizedText(value);
    const fieldNames = [property.name, property.label, property.description]
        .filter((candidate): candidate is string => Boolean(candidate))
        .map(normalizedText);
    if (fieldNames.includes(normalized)) {
        return true;
    }
    if (semanticRules().modelOutputFilters.placeholderValues.has(normalized)) {
        return true;
    }
    if (semanticRules().modelOutputFilters.pathOrUrl.test(normalized)) {
        return true;
    }
    if (semanticRules().modelOutputFilters.instructionEcho.some((pattern) => pattern.test(normalized))) {
        return true;
    }
    const fieldPattern = fieldNames.map(escapedRegExp).join('|');
    return (
        fieldPattern.length > 0 &&
        [
            semanticRules().modelOutputFilters.fieldPlaceholder,
            semanticRules().modelOutputFilters.fieldInstruction,
            semanticRules().modelOutputFilters.fieldOrdinal
        ].some((template) => fieldFilter(template, fieldPattern).test(normalized))
    );
}

/**
 * Whether a proposed string carries code or JSON fragments: leading closing punctuation, braces or backticks,
 * or a JSON key/value separator.
 *
 * @param value proposed string
 * @returns true for a structural fragment
 */
export function isStructuralFragment(value: string): boolean {
    return /^\s*[)\]};:,]/u.test(value) || /[{}`]/u.test(value) || /"\s*:\s*["\d[{]/u.test(value);
}

/**
 * Whether a proposed value is usable for a field: valid against the field's constraints and, for free text, holding a
 * letter or digit and neither a JSON/code fragment nor, when asked, a narrative placeholder.
 *
 * @param property the field
 * @param value proposed value
 * @param strictNarrative whether a narrative placeholder is rejected
 * @param checkFacets whether the value must have a form the field's facets accept
 * @returns true when the value can be used
 */
function validCandidate(
    property: SchemaProperty,
    value: unknown,
    strictNarrative = false,
    checkFacets = true
): value is JsonValue {
    if (!propertyValueIsValid(property, value)) {
        return false;
    }
    if (property.primitiveType !== 'string' || value === null || property.enumValues !== undefined) {
        return true;
    }
    return (
        typeof value === 'string' &&
        // The value takes its field's facet form at merge (upper case), so it only has to have one.
        (!checkFacets || inFacetForm(property, value) !== undefined) &&
        /[\p{L}\p{N}]/u.test(value) &&
        !/^\s*[[{]/u.test(value) &&
        !isStructuralFragment(value) &&
        (!strictNarrative || !isNarrativePlaceholder(property, value))
    );
}

/**
 * Whether a model code is valid except that it has no form its field's facets accept (letters in a digit field).
 * Such a code keeps its deterministic value, and the model's text for it is still accepted.
 *
 * @param property the code field
 * @param value the model value
 * @returns true when only the facets reject the value
 */
function breaksOnlyFacets(property: SchemaProperty, value: unknown): boolean {
    return !validCandidate(property, value) && validCandidate(property, value, false, false);
}

/**
 * Whether the model rows of a generated code/text domain hold at least one valid row whose lettered text
 * differs from its key; invalid rows are dropped at merge.
 *
 * @param entity the domain's entity
 * @param fields the requested fields
 * @param domainKey the key property of the domain
 * @param rows the model rows
 * @returns true when the domain has a usable row
 */
function usableSyntheticDomain(
    entity: SchemaEntity,
    fields: ReadonlyArray<SftFieldRequest>,
    domainKey: string,
    rows: ReadonlyArray<MockDataRow>
): boolean {
    const key = entity.properties.find(({ name }) => name === domainKey);
    const textName = key?.links?.text;
    const text = entity.properties.find(({ name }) => name === textName);
    if (
        !key ||
        !text ||
        !fields.some(({ name }) => name === key.name) ||
        !fields.some(({ name }) => name === text.name)
    ) {
        return false;
    }
    const properties = new Map(entity.properties.map((property) => [property.name, property]));
    return rows.some((row) => {
        if (!isPlainRecord(row)) {
            return false;
        }
        const keyValue = row[key.name];
        const textValue = row[text.name];
        return (
            fields.every(({ name }) => {
                const property = properties.get(name);
                return (
                    property !== undefined &&
                    (validCandidate(property, row[name], name === text.name) ||
                        (name === key.name && breaksOnlyFacets(property, row[name])))
                );
            }) &&
            typeof keyValue === 'string' &&
            typeof textValue === 'string' &&
            /\p{L}/u.test(textValue) &&
            normalizedText(keyValue) !== normalizedText(textValue)
        );
    });
}

/**
 * The fields of an entity whose text field the model is asked to propose, paired with the owner field that links to it.
 *
 * @param entity the resource's entity
 * @param fields the fields the model proposes
 * @returns the owner fields and their requested text fields
 */
function linkedTextOwners(
    entity: SchemaEntity,
    fields: ReadonlyArray<SftFieldRequest>
): ReadonlyArray<Readonly<{ owner: SchemaProperty; text: SftFieldRequest }>> {
    return entity.properties.flatMap((owner) => {
        const text = fields.find(({ name }) => name === owner.links?.text);
        return text ? [{ owner, text }] : [];
    });
}

/**
 * Fields the model must propose in one call and that are accepted together: a code and its text when both
 * are requested.
 *
 * @param entity the resource's entity
 * @param fields the fields the model proposes
 * @returns groups of field names
 */
function coupledFieldGroups(
    entity: SchemaEntity,
    fields: ReadonlyArray<SftFieldRequest>
): ReadonlyArray<ReadonlyArray<string>> {
    const names = new Set(fields.map(({ name }) => name));
    return Object.freeze(
        entity.properties.flatMap((owner) => {
            const text = owner.links?.text;
            return text && text !== owner.name && names.has(text) && names.has(owner.name)
                ? [Object.freeze([owner.name, text])]
                : [];
        })
    );
}

/**
 * The attempt counts reported by a model run, validated; a run that reports none counts as one attempt with one parsed
 * response.
 *
 * @param output the model's generation output
 * @returns the attempts and the parsed responses
 */
function completionStatistics(output: Awaited<ReturnType<SftGenerator['generate']>>): {
    attempts: number;
    parsedResponses: number;
} {
    if (output.statistics === undefined) {
        return { attempts: 1, parsedResponses: 1 };
    }
    const { attempts, parsedResponses } = output.statistics;
    if (
        !Number.isSafeInteger(attempts) ||
        attempts <= 0 ||
        !Number.isSafeInteger(parsedResponses) ||
        parsedResponses < 0 ||
        parsedResponses > attempts
    ) {
        throw new TypeError('Invalid SFT completion statistics');
    }
    return { attempts, parsedResponses };
}

/**
 * Whether a field's semantic decision is too weak to rely on, so the model may fill it: no classification, an unknown
 * role, or a confidence below its routing threshold. A concept decision is never residual.
 *
 * @param classification the field's classification, when it has one
 * @returns true when the field is left to the model
 */
function isResidual(classification: SemanticClassification | undefined): boolean {
    // A concept decision is filled from its concept's bank, not by the model.
    if (classification?.source === 'concept') {
        return false;
    }
    return (
        classification === undefined ||
        classification.role === 'unknown' ||
        classification.confidence < (classification.routeThreshold ?? semanticRules().thresholds.statistics)
    );
}

/**
 * Whether no deterministic tier gave a field a value in any row, so the field is the model's to write.
 *
 * @param property the field
 * @param fallbackRows the deterministic rows
 * @returns true when every row holds null or the empty string
 */
function isAbstained(property: SchemaProperty, fallbackRows: ReadonlyArray<MockDataRow>): boolean {
    return (
        fallbackRows.length > 0 && fallbackRows.every((row) => row[property.name] === null || row[property.name] === '')
    );
}

/**
 * The fields the model is asked to propose for an entity: non-enumerated fields of a supported type whose
 * classification is residual or that no deterministic tier filled. Keys, other than a generated domain key or a
 * descriptive key, structural fields, and declared periods and their texts are left out.
 *
 * @param graph the service schema
 * @param entity the resource's entity
 * @param classifications semantic classifications by `EntitySet.Property`
 * @param structuralProperties relationship fields by entity set, which the model must not overwrite
 * @param fallbackRows the deterministic rows
 * @param generatedDomainKey key of a generated code/text domain, when the entity has one
 * @returns the field requests for the model
 */
function residualFields(
    graph: SchemaGraph,
    entity: SchemaEntity,
    classifications: ReadonlyMap<string, SemanticClassification>,
    structuralProperties: ReadonlySet<string>,
    fallbackRows: ReadonlyArray<MockDataRow>,
    generatedDomainKey?: string
): ReadonlyArray<SftFieldRequest> {
    const descriptiveKeys = descriptiveKeyNames(graph, entity);
    const periodTexts = periodTextNames(entity);
    return Object.freeze(
        entity.properties
            .filter(
                (property) =>
                    (!property.isKey || property.name === generatedDomainKey || descriptiveKeys.has(property.name)) &&
                    property.enumValues === undefined &&
                    stringFacets(property).period === undefined &&
                    !periodTexts.has(property.name) &&
                    SFT_PRIMITIVE_TYPES.has(property.primitiveType) &&
                    !(property.primitiveType === 'string' && property.maxLength === 0) &&
                    !structuralProperties.has(property.name) &&
                    (isResidual(classifications.get(semanticPropertyKey(entity.entitySetName, property.name))) ||
                        isAbstained(property, fallbackRows))
            )
            .map((property) => {
                const maxLength =
                    property.primitiveType === 'string'
                        ? Math.min(property.maxLength ?? MAX_SFT_STRING_LENGTH, MAX_SFT_STRING_LENGTH)
                        : property.maxLength;
                return Object.freeze({
                    ...fieldRelationshipContext(graph, entity, property),
                    name: property.name,
                    primitiveType: property.primitiveType,
                    // A descriptive key column need not be unique; another key column distinguishes rows.
                    isKey: property.isKey && !descriptiveKeys.has(property.name),
                    ...(property.label === undefined ? {} : { label: property.label }),
                    ...(property.precision === undefined ? {} : { precision: property.precision }),
                    ...(property.scale === undefined ? {} : { scale: property.scale }),
                    description: property.description ?? property.label ?? property.name,
                    nullable: property.nullable,
                    ...(maxLength === undefined ? {} : { maxLength }),
                    ...(property.maxLength === undefined ? {} : { declaredMaxLength: property.maxLength }),
                    ...(property.primitiveType === 'int' && property.numericMinimum !== undefined
                        ? { minimum: property.numericMinimum }
                        : {}),
                    ...(property.primitiveType === 'int' && property.numericMaximum !== undefined
                        ? { maximum: property.numericMaximum }
                        : {}),
                    ...(property.enumValues ? { allowedDomain: property.enumValues } : {})
                });
            })
    );
}

/**
 * The fields of the service whose value lists read one of the related fields of an entity.
 *
 * @param graph the service schema
 * @param entity the value-help entity
 * @param relatedNames the field and the code fields whose text it is
 * @returns the referencing fields as `EntitySet.Property`
 */
function valueListReferences(graph: SchemaGraph, entity: SchemaEntity, relatedNames: ReadonlySet<string>): Set<string> {
    const referencedBy = new Set<string>();
    for (const owner of graph.entities) {
        for (const field of owner.properties) {
            if (
                field.links?.valueListCollection === entity.entitySetName &&
                field.links.valueListMappings?.some(({ valueListProperty }) => relatedNames.has(valueListProperty))
            ) {
                referencedBy.add(`${owner.entitySetName}.${field.name}`);
            }
        }
    }
    return referencedBy;
}

/**
 * Preserve graph evidence for the model, including the consumers of reference captions.
 *
 * @param graph the service schema
 * @param entity the field's entity
 * @param property the field
 * @returns the relationship context of the field request
 */
function fieldRelationshipContext(
    graph: SchemaGraph,
    entity: SchemaEntity,
    property: SchemaProperty
): Partial<SftFieldRequest> {
    const relatedNames = new Set([
        property.name,
        ...entity.properties.filter((owner) => owner.links?.text === property.name).map(({ name }) => name)
    ]);
    const referencedBy = valueListReferences(graph, entity, relatedNames);
    const foreignKeyTargets = new Set<string>();
    for (const relationship of graph.relationships) {
        for (const mapping of relationship.mappings) {
            if (relationship.fromEntitySet === entity.entitySetName && relatedNames.has(mapping.sourceProperty)) {
                foreignKeyTargets.add(`${relationship.toEntitySet}.${mapping.targetProperty}`);
            }
            if (relationship.toEntitySet === entity.entitySetName && relatedNames.has(mapping.targetProperty)) {
                referencedBy.add(`${relationship.fromEntitySet}.${mapping.sourceProperty}`);
            }
        }
    }
    return {
        ...(referencedBy.size ? { referencedBy: Object.freeze([...referencedBy].sort(compareCodePoints)) } : {}),
        ...(foreignKeyTargets.size
            ? { foreignKeyTargets: Object.freeze([...foreignKeyTargets].sort(compareCodePoints)) }
            : {}),
        ...(property.links?.valueListCollection
            ? { valueHelpTargets: Object.freeze([property.links.valueListCollection]) }
            : {}),
        ...(property.links?.currency || property.links?.unit
            ? { currencyOrUnitField: property.links.currency ?? property.links.unit }
            : {})
    };
}

/**
 * Only unbound, fully synthetic code/text reference domains may receive model-generated keys.
 *
 * @param graph the service schema
 * @param entity the candidate domain entity
 * @param existingData the caller's existing data, by entity set
 * @param structural the reserved properties of the entity
 * @param classifications the planned roles by semantic key
 * @returns the domain key name, or undefined when the entity is no synthetic domain
 */
function syntheticDomainKey(
    graph: SchemaGraph,
    entity: SchemaEntity,
    existingData: Readonly<Record<string, ExistingMockData>>,
    structural: ReadonlySet<string>,
    classifications: ReadonlyMap<string, SemanticClassification>
): string | undefined {
    const keys = entity.properties.filter(({ isKey }) => isKey);
    const key = keys.length === 1 ? keys[0] : undefined;
    const text = entity.properties.find(({ name }) => name === key?.links?.text);
    if (
        !key ||
        !text ||
        key.enumValues !== undefined ||
        text.enumValues !== undefined ||
        entity.properties.some(({ name }) => structural.has(name)) ||
        !isResidual(classifications.get(semanticPropertyKey(entity.entitySetName, key.name))) ||
        !isResidual(classifications.get(semanticPropertyKey(entity.entitySetName, text.name))) ||
        !graph.entities.some((owner) =>
            owner.properties.some(
                (property) =>
                    property.links?.valueListCollection === entity.entitySetName &&
                    property.links.valueListMappings?.some(({ valueListProperty }) => valueListProperty === key.name)
            )
        )
    ) {
        return undefined;
    }
    return key.name;
}

/**
 * The fields of an entity that the model must not write: relationship ends, coherence-planned and field-control
 * fields, value-list mapped fields and their texts, and the companions of a currency code list.
 *
 * @param entity the resource's entity
 * @param relationshipProperties fields on either end of a relationship
 * @param options generator options
 * @returns the reserved field names
 */
function reservedSftProperties(
    entity: SchemaEntity,
    relationshipProperties: ReadonlySet<string>,
    options: MockDataGeneratorOptions
): Set<string> {
    const reserved = new Set(relationshipProperties);
    coherencePropertyNames(
        entity,
        options.syntheticScenario?.coherence?.[entity.entitySetName] ?? ['temporal']
    ).forEach((name) => reserved.add(name));
    metadataControlPropertyNames(entity).forEach((name) => reserved.add(name));
    for (const property of entity.properties) {
        if (property.links?.valueListCollection) {
            property.links.valueListMappings?.forEach(({ localProperty }) => reserved.add(localProperty));
            if (property.links.text) {
                reserved.add(property.links.text);
            }
        }
        if (entity.codeList === 'currency') {
            for (const companion of [property.links?.scale, property.links?.standardCode]) {
                if (companion) {
                    reserved.add(companion);
                }
            }
        }
    }
    return reserved;
}

/**
 * Report the generated code/text domains whose display values need an unavailable model; they keep their
 * deterministic values and are marked unverified.
 *
 * @param graph the service schema
 * @param targets the entity sets to generate
 * @param existingData the caller's existing data, by entity set
 * @param classifications the planned roles by semantic key
 * @param sftAvailable whether a fine-tuned generator is available
 * @param options generation options
 * @returns one warning per affected entity set
 */
export function syntheticDomainReadinessDiagnostics(
    graph: SchemaGraph,
    targets: ReadonlySet<string>,
    existingData: Readonly<Record<string, ExistingMockData>>,
    classifications: ReadonlyMap<string, SemanticClassification>,
    sftAvailable: boolean,
    options: MockDataGeneratorOptions = {}
): ReadonlyArray<MockDataGeneratorDiagnostic> {
    const diagnostics: MockDataGeneratorDiagnostic[] = [];
    if (sftAvailable) {
        return diagnostics;
    }
    for (const entity of graph.entities) {
        if (!targets.has(entity.entitySetName)) {
            continue;
        }
        const structural = new Set<string>();
        for (const relationship of graph.relationships) {
            if (relationship.fromEntitySet === entity.entitySetName) {
                relationship.mappings.forEach(({ sourceProperty }) => structural.add(sourceProperty));
            }
            if (relationship.toEntitySet === entity.entitySetName) {
                relationship.mappings.forEach(({ targetProperty }) => structural.add(targetProperty));
            }
        }
        // A domain with supplied rows is owned by the caller; syntheticDomainKey declines it.
        const reserved = reservedSftProperties(entity, structural, options);
        if (syntheticDomainKey(graph, entity, existingData, reserved, classifications)) {
            diagnostics.push(
                Object.freeze({
                    code: 'SFT_CANDIDATE_VERIFIER_UNAVAILABLE',
                    severity: 'warning' as const,
                    target: entity.entitySetName,
                    message: VERIFIER_UNAVAILABLE_MESSAGE
                })
            );
        }
    }
    return Object.freeze(diagnostics);
}

/**
 * Report a progress event to an observer; an observer that throws is ignored, so observability never changes results.
 *
 * @param observer the progress observer, when one is registered
 * @param event the progress event
 */
function notifyProgress(
    observer: ((event: MockDataGenerationProgress) => void) | undefined,
    event: MockDataGenerationProgress
): void {
    try {
        observer?.(Object.freeze(event));
    } catch {
        // Observability must never change generation results.
    }
}

/**
 * Resolve metadata-referenced UI field-control properties that must stay deterministic.
 *
 * @param entity - Canonical schema entity.
 * @returns Referenced field-control property names owned by the deterministic tier.
 */
function metadataControlPropertyNames(entity: SchemaEntity): ReadonlySet<string> {
    const propertyNames = new Set(entity.properties.map(({ name }) => name));
    const controls = new Set<string>();
    for (const property of entity.properties) {
        for (const annotation of property.annotations) {
            const term = annotation.term.toLowerCase();
            const isV2PropertyReference = term === SAP_V2_TERM.fieldControl;
            const isV4PropertyReference =
                term.endsWith(VOCABULARY_TERM_SUFFIX.fieldControl) &&
                (annotation.expressionKind === 'PropertyPath' || annotation.expressionKind === 'Path');
            if (typeof annotation.value !== 'string' || !(isV2PropertyReference || isV4PropertyReference)) {
                continue;
            }
            const referencedProperty = annotation.value.split('/').at(-1);
            if (referencedProperty && propertyNames.has(referencedProperty)) {
                controls.add(referencedProperty);
            }
        }
    }
    return controls;
}

/**
 * Run the model's generation within a time budget, abandoning it on timeout or when the parent signal aborts.
 *
 * @param sft the model generator
 * @param input the generation request
 * @param parentSignal signal that cancels the run
 * @param timeoutMs the time budget in milliseconds
 * @returns the model's output
 * @throws {Error} with code `SFT_INFERENCE_TIMEOUT` when the budget is exceeded, or the abort reason when cancelled
 */
async function generateWithinBudget(
    sft: SftGenerator,
    input: Parameters<SftGenerator['generate']>[0],
    parentSignal: AbortSignal,
    timeoutMs: number
): Promise<Awaited<ReturnType<SftGenerator['generate']>>> {
    const controller = new AbortController();
    let rejectAborted!: (reason: unknown) => void;
    const aborted = new Promise<never>((_resolve, reject) => {
        rejectAborted = reject;
    });
    const rejectOnAbort = (): void => {
        rejectAborted(controller.signal.reason ?? new Error('SFT inference aborted'));
    };
    controller.signal.addEventListener('abort', rejectOnAbort, { once: true });
    const abortFromParent = (): void => controller.abort(parentSignal.reason);
    parentSignal.addEventListener('abort', abortFromParent, { once: true });
    if (parentSignal.aborted) {
        abortFromParent();
    }
    const timeout = setTimeout(() => {
        const error = Object.assign(new Error(`SFT inference timed out after ${timeoutMs} ms`), {
            code: 'SFT_INFERENCE_TIMEOUT' as const
        });
        controller.abort(error);
    }, timeoutMs);
    try {
        return await Promise.race([Promise.resolve().then(() => sft.generate(input, controller.signal)), aborted]);
    } finally {
        clearTimeout(timeout);
        parentSignal.removeEventListener('abort', abortFromParent);
        controller.signal.removeEventListener('abort', rejectOnAbort);
    }
}

/**
 * Run the candidate relevance check within a time budget, abandoning it on timeout or when the parent signal aborts.
 *
 * @param verifier the relevance verifier
 * @param pairs the candidate pairs to check
 * @param parentSignal signal that cancels the check
 * @param timeoutMs the time budget in milliseconds
 * @returns whether each pair is relevant, in order
 * @throws {CandidateRelevanceError} when the budget is exceeded, or the abort reason when cancelled
 */
async function verifyWithinBudget(
    verifier: SftCandidateRelevanceVerifier,
    pairs: ReadonlyArray<SftCandidateRelevancePair>,
    parentSignal: AbortSignal,
    timeoutMs: number
): Promise<ReadonlyArray<boolean>> {
    parentSignal.throwIfAborted();
    const controller = new AbortController();
    let rejectOnAbort: (reason: unknown) => void = () => undefined;
    const aborted = new Promise<never>((_resolve, reject) => {
        rejectOnAbort = reject;
    });
    const abort = (): void => rejectOnAbort(controller.signal.reason ?? new CandidateRelevanceError());
    const abortFromParent = (): void => controller.abort(parentSignal.reason);
    controller.signal.addEventListener('abort', abort, { once: true });
    parentSignal.addEventListener('abort', abortFromParent, { once: true });
    const timeout = setTimeout(() => controller.abort(new CandidateRelevanceError()), timeoutMs);
    try {
        return await Promise.race([verifier.verifyBatch(pairs, controller.signal), aborted]);
    } finally {
        clearTimeout(timeout);
        parentSignal.removeEventListener('abort', abortFromParent);
        controller.signal.removeEventListener('abort', abort);
    }
}

/**
 * The model rows proposing a usable caption (lettered, valid, differing from its code) for every linked text.
 *
 * @param entity the resource's entity
 * @param linkedTexts linked text fields and their code owners
 * @param rows candidate rows
 * @param fallbackRows deterministic rows, for codes the model did not propose
 * @returns indexes of the rows with usable captions
 */
function captionRows(
    entity: SchemaEntity,
    linkedTexts: ReturnType<typeof linkedTextOwners>,
    rows: ReadonlyArray<MockDataRow>,
    fallbackRows: ReadonlyArray<MockDataRow>
): ReadonlyArray<number> {
    const properties = new Map(entity.properties.map((property) => [property.name, property]));
    return rows.flatMap((row, rowIndex) => {
        const usable =
            isPlainRecord(row) &&
            linkedTexts.every(({ owner, text }) => {
                const caption = row[text.name];
                const code = row[owner.name] ?? fallbackRows[rowIndex]?.[owner.name];
                const property = properties.get(text.name);
                return (
                    typeof caption === 'string' &&
                    /\p{L}/u.test(caption) &&
                    property !== undefined &&
                    validCandidate(property, caption, true) &&
                    code !== undefined &&
                    normalizedText(cellText(code)) !== normalizedText(caption)
                );
            });
        return usable ? [rowIndex] : [];
    });
}

/**
 * The rows whose proposed linked texts the relevance check accepts; only rows with usable captions are sent,
 * and a check that fails or times out verifies none.
 *
 * @param entity the resource's entity
 * @param linkedTexts linked text fields and their code owners
 * @param rows candidate rows
 * @param fallbackRows deterministic rows, for codes the model did not propose
 * @param verify the budgeted relevance check
 * @param context service and resource of the pairs
 * @param context.service service identity
 * @param context.resource entity set
 * @returns indexes of verified rows
 */
async function verifiedLinkedTextRows(
    entity: SchemaEntity,
    linkedTexts: ReturnType<typeof linkedTextOwners>,
    rows: ReadonlyArray<MockDataRow>,
    fallbackRows: ReadonlyArray<MockDataRow>,
    verify: (pairs: ReadonlyArray<SftCandidateRelevancePair>) => Promise<ReadonlyArray<boolean>>,
    context: Readonly<{ service: MockDataServiceIdentity; resource: string }>
): Promise<ReadonlySet<number>> {
    const proposing = captionRows(entity, linkedTexts, rows, fallbackRows);
    const pairs = proposing.flatMap((rowIndex) =>
        linkedTexts.map(({ owner, text }) => ({
            service: context.service,
            resource: context.resource,
            entity: entity.name,
            field: text,
            value: cellText(rows[rowIndex]?.[text.name]),
            linkedCode: {
                property: owner.name,
                value: cellText(rows[rowIndex]?.[owner.name] ?? fallbackRows[rowIndex]?.[owner.name])
            },
            textLink: { codeProperty: owner.name, textProperty: text.name },
            relatedResources: Object.freeze(
                [...new Set((text.referencedBy ?? []).map((reference) => reference.split('.')[0]))].sort(
                    compareCodePoints
                )
            )
        }))
    );
    if (pairs.length === 0) {
        return new Set();
    }
    let decisions: ReadonlyArray<boolean>;
    try {
        decisions = await verify(pairs);
    } catch (error) {
        if (!(error instanceof CandidateRelevanceError)) {
            throw error;
        }
        return new Set();
    }
    if (!Array.isArray(decisions) || decisions.length !== pairs.length) {
        return new Set();
    }
    return new Set(
        proposing.filter((_rowIndex, position) =>
            decisions
                .slice(position * linkedTexts.length, (position + 1) * linkedTexts.length)
                .every((decision) => decision === true)
        )
    );
}

/** What the fine-tuned tier runs on. */
export interface SftGenerationRequest {
    /** The service schema. */
    graph: SchemaGraph;
    /** The deterministic rows, which the model refines and which remain the fallback. */
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    /** The service the rows belong to. */
    service: MockDataServiceIdentity;
    /** Generation options, with the SFT budget already cut to the generation deadline. */
    options: MockDataGeneratorOptions;
    /** Planned semantic roles by `EntitySet.Property`. */
    classifications: ReadonlyMap<string, SemanticClassification>;
    /** The fine-tuned generator. */
    sft: SftGenerator;
    /** Cancels the whole tier. */
    signal: AbortSignal;
    /** The caller's own rows by entity set; none by default. */
    existingData?: Readonly<Record<string, ExistingMockData>>;
    /** Receives progress events; failures of the observer never affect generation. */
    onProgress?: (event: MockDataGenerationProgress) => void;
    /** Verifies that proposed display values are relevant to their fields. */
    candidateVerifier?: SftCandidateRelevanceVerifier;
}

/** A resource in generation order, with the fields the model is asked to fill. */
interface PreparedSftResource {
    resourceName: string;
    fallbackRows: ReadonlyArray<MockDataRow>;
    entity: SchemaEntity | undefined;
    fields: ReadonlyArray<SftFieldRequest>;
    domainKey: string | undefined;
}

/** The outputs and running totals of one fine-tuned run, updated resource by resource. */
interface SftRunState {
    readonly generated: Record<string, ReadonlyArray<MockDataRow>>;
    readonly diagnostics: MockDataGeneratorDiagnostic[];
    readonly assignments: SftAssignmentStatistics[];
    readonly skippedResources: SftSkippedResource[];
    readonly relevanceVerifiedResources: Set<string>;
    attempts: number;
    parsedResponses: number;
    eligibleSlots: number;
    acceptedSlots: number;
    rejectedSlots: number;
}

/** How the service budget is shared among the resources still to generate. */
interface SftSchedule {
    readonly startedAt: number;
    readonly serviceBudgetMs: number;
    /** The shortest slice an attempt gets. */
    readonly minimumAttemptMs: number;
    attemptedResources: number;
    budgetSkipped: number;
}

/** One resource the model is asked to fill, with the budget of its attempt. */
interface SftResourceAttempt {
    readonly resourceName: string;
    readonly entity: SchemaEntity;
    readonly fallbackRows: ReadonlyArray<MockDataRow>;
    readonly fields: ReadonlyArray<SftFieldRequest>;
    readonly domainKey: string | undefined;
    readonly linkedTexts: ReturnType<typeof linkedTextOwners>;
    readonly coupledGroups: ReadonlyArray<ReadonlyArray<string>>;
    /** The best-effort role of each requested field that has one; a model value must fit it. */
    readonly bestEffortRoles: ReadonlyMap<string, string>;
    /** The likely role of each requested field that has one: planned, or the classifier's best below threshold. */
    readonly likelyRoles: ReadonlyMap<string, string>;
    /** Whether a value only names a field or entity of the service; such a value is no data. */
    readonly leaksName: (value: string) => boolean;
    /** How many leading rows the model writes; the others reuse its values. */
    readonly modelRowCount: number;
    readonly modelFallbackRows: ReadonlyArray<MockDataRow>;
    readonly budgetMs: number;
    readonly startedAt: number;
    readonly progress: Readonly<{ resource: string; fields: ReadonlyArray<string>; rowCount: number }>;
}

/** The model rows of one attempt that passed generation and the relevance check. */
interface SftCandidates {
    readonly rows: ReadonlyArray<MockDataRow>;
    /** Rows whose linked texts are kept; linked texts of other rows keep their fallback. */
    readonly verifiedTextRows: ReadonlySet<number>;
}

/** The rows of one resource as they are merged from model candidates and fallback rows. */
interface MergedSftRows {
    readonly generatedRows: MockDataRow[];
    readonly generatedDomainRows: MockDataRow[];
    readonly generatedKeys: Set<string>;
    /** The values each model row contributed, for the rows that reuse them. */
    readonly acceptedValues: Array<Record<string, JsonValue>>;
    /** Codes that kept their deterministic value because the model's had the wrong form; reusing rows keep their own. */
    readonly keptCodes: Set<string>;
    readonly acceptedByField: Map<string, number>;
    readonly invalidByField: Map<string, number>;
    rowsWithoutCandidate: number;
    duplicateDomainRows: number;
}

/** What merging one candidate row reads and updates. */
interface SftRowMerge {
    readonly attempt: SftResourceAttempt;
    readonly candidates: SftCandidates;
    readonly fieldByName: ReadonlyMap<string, SchemaProperty>;
    readonly merged: MergedSftRows;
    readonly state: SftRunState;
}

const SFT_FAILURES = {
    unverified: {
        code: 'SFT_CANDIDATE_RELEVANCE_UNVERIFIED',
        message: 'Generated display values were not verified as relevant; deterministic fallback remains active.'
    },
    timeout: {
        code: 'SFT_INFERENCE_TIMEOUT',
        message: 'Fine-tuned generation timed out; deterministic fallback remains active.'
    },
    failed: {
        code: 'SFT_INFERENCE_FAILED',
        message: 'Fine-tuned generation failed; deterministic fallback remains active.'
    }
} as const;

/**
 * The relationship properties of each entity set, which the model must not overwrite.
 *
 * @param graph the service schema
 * @returns the source and target properties of every relationship mapping, by entity set
 */
function structuralPropertiesByEntitySet(graph: SchemaGraph): Map<string, Set<string>> {
    const structuralProperties = new Map<string, Set<string>>();
    // One shared set per entity set, so a self-referencing relationship keeps both ends protected.
    const structuralPropertiesOf = (entitySetName: string): Set<string> => {
        const existing = structuralProperties.get(entitySetName);
        if (existing) {
            return existing;
        }
        const created = new Set<string>();
        structuralProperties.set(entitySetName, created);
        return created;
    };
    for (const relationship of graph.relationships) {
        const source = structuralPropertiesOf(relationship.fromEntitySet);
        const target = structuralPropertiesOf(relationship.toEntitySet);
        relationship.mappings.forEach(({ sourceProperty, targetProperty }) => {
            source.add(sourceProperty);
            target.add(targetProperty);
        });
    }
    // A value next to a reference is copied from the referenced row after generation, so the model skips it.
    for (const { relationship, sourceField } of referencedValueLinks(graph)) {
        structuralPropertiesOf(relationship.fromEntitySet).add(sourceField);
    }
    return structuralProperties;
}

/**
 * Plan the fields the model fills for each resource and order the resources for generation.
 *
 * @param request the run's schema, rows, roles and options
 * @param existingData the caller's own rows by entity set
 * @param diagnostics receives the notice about skipped protocol entity sets
 * @returns the resources in generation order
 */
function prepareSftResources(
    request: SftGenerationRequest,
    existingData: Readonly<Record<string, ExistingMockData>>,
    diagnostics: MockDataGeneratorDiagnostic[]
): PreparedSftResource[] {
    const { graph, resources, options, classifications } = request;
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const structuralProperties = structuralPropertiesByEntitySet(graph);
    let protocolArtifacts = 0;
    const prepared = Object.entries(resources).map(([resourceName, fallbackRows]): PreparedSftResource => {
        const entity = entities.get(resourceName);
        const reservedProperties = entity
            ? reservedSftProperties(entity, structuralProperties.get(resourceName) ?? new Set(), options)
            : new Set<string>();
        const domainKey = entity
            ? syntheticDomainKey(graph, entity, existingData, reservedProperties, classifications)
            : undefined;
        const contributed = contributorFillsUnreadably(existingData[resourceName]);
        const protocolArtifact = isProtocolArtifactEntitySet(resourceName);
        if (protocolArtifact) {
            protocolArtifacts += 1;
        }
        // CAP code lists are filled by the code-list provider.
        const codeList = entity !== undefined && capCodeList(entity) !== undefined;
        const fields =
            entity && !contributed && !protocolArtifact && !codeList
                ? residualFields(graph, entity, classifications, reservedProperties, fallbackRows, domainKey)
                : [];
        return { resourceName, fallbackRows, entity, fields, domainKey };
    });
    if (protocolArtifacts > 0) {
        diagnostics.push(
            Object.freeze({
                code: 'SFT_SKIPPED_PROTOCOL_ARTIFACTS',
                severity: 'info',
                message: `Fine-tuned generation was skipped for ${protocolArtifacts} SAP Gateway protocol entity set(s); deterministic values are used instead.`
            })
        );
    }
    // Priority targets first (caller's order), then referenced domains, then resources with fewer fields.
    const priority = new Map((options.sftPriorityTargets ?? []).map((target, index) => [target, index]));
    const priorityOf = (resourceName: string): number => priority.get(resourceName) ?? Number.MAX_SAFE_INTEGER;
    prepared.sort(
        (left, right) =>
            priorityOf(left.resourceName) - priorityOf(right.resourceName) ||
            Number(Boolean(right.domainKey)) - Number(Boolean(left.domainKey)) ||
            left.fields.length - right.fields.length
    );
    return prepared;
}

/**
 * The planned fields the model may fill given whether an independent relevance check is available.
 *
 * @param resource the prepared resource, with its entity
 * @param entity the resource's entity
 * @param candidateVerifier the relevance check, when one is available
 * @param diagnostics receives the warning when a domain or linked text cannot be verified
 * @returns the fields to ask the model for
 */
function verifiableFields(
    resource: PreparedSftResource,
    entity: SchemaEntity,
    candidateVerifier: SftCandidateRelevanceVerifier | undefined,
    diagnostics: MockDataGeneratorDiagnostic[]
): ReadonlyArray<SftFieldRequest> {
    const { resourceName, fields: plannedFields, domainKey } = resource;
    // Without a relevance check, a generated domain stays deterministic and linked texts keep their fallback.
    const plannedTexts = linkedTextOwners(entity, plannedFields);
    if ((domainKey !== undefined || plannedTexts.length > 0) && !candidateVerifier) {
        diagnostics.push(
            Object.freeze({
                code: 'SFT_CANDIDATE_VERIFIER_UNAVAILABLE',
                severity: 'warning',
                target: resourceName,
                message: VERIFIER_UNAVAILABLE_MESSAGE
            })
        );
    }
    if (!candidateVerifier && domainKey !== undefined) {
        return [];
    }
    if (!candidateVerifier) {
        return plannedFields.filter(({ name }) => !plannedTexts.some(({ text }) => text.name === name));
    }
    return plannedFields;
}

/**
 * The best-effort roles of the requested fields; a model value must fit the role to replace one.
 *
 * @param entity the resource's entity
 * @param fields the fields the model is asked for
 * @param classifications the planned roles by `EntitySet.Property`
 * @returns the role of each requested field planned as a best effort
 */
function bestEffortRoles(
    entity: SchemaEntity,
    fields: ReadonlyArray<SftFieldRequest>,
    classifications: ReadonlyMap<string, SemanticClassification>
): ReadonlyMap<string, string> {
    const roles = new Map<string, string>();
    for (const { name } of fields) {
        const decision = classifications.get(semanticPropertyKey(entity.entitySetName, name));
        if (decision?.bestEffort === true && decision.role !== 'unknown') {
            roles.set(name, decision.role);
        }
    }
    return roles;
}

/**
 * The likely role of each requested field: its planned role, else the classifier's best-ranked non-`unknown` role.
 *
 * @param entity the resource's entity
 * @param fields the fields the model is asked for
 * @param classifications the planned roles by `EntitySet.Property`
 * @returns the likely role of each requested field
 */
function likelyRoles(
    entity: SchemaEntity,
    fields: ReadonlyArray<SftFieldRequest>,
    classifications: ReadonlyMap<string, SemanticClassification>
): ReadonlyMap<string, string> {
    const roles = new Map<string, string>();
    for (const { name } of fields) {
        const decision = classifications.get(semanticPropertyKey(entity.entitySetName, name));
        const role = decision?.role === 'unknown' ? decision.top?.[0]?.role : decision?.role;
        if (role !== undefined && role !== 'unknown') {
            roles.set(name, role);
        }
    }
    return roles;
}

/**
 * Decide whether a resource is attempted and, if so, the budget of its attempt. A resource that is not
 * attempted keeps its fallback rows.
 *
 * @param resource the prepared resource
 * @param request the run's options and relevance check
 * @param state receives the fallback rows, skip records and eligible slots
 * @param schedule the service budget, updated with this resource
 * @returns the attempt, or undefined when the resource keeps its fallback rows
 */
function scheduleSftAttempt(
    resource: PreparedSftResource,
    request: SftGenerationRequest,
    state: SftRunState,
    schedule: SftSchedule
): SftResourceAttempt | undefined {
    const { resourceName, fallbackRows, entity, domainKey } = resource;
    const { options } = request;
    if (!entity || resource.fields.length === 0 || fallbackRows.length === 0) {
        state.generated[resourceName] = fallbackRows;
        return undefined;
    }
    const fields = verifiableFields(resource, entity, request.candidateVerifier, state.diagnostics);
    if (fields.length === 0) {
        state.generated[resourceName] = fallbackRows;
        return undefined;
    }
    const linkedTexts = linkedTextOwners(entity, fields);
    const coupledGroups = coupledFieldGroups(entity, fields);
    // The model writes the first rows and the rest reuse their values, except for a generated domain (each
    // row needs its own key) or a text whose code the model does not write.
    const names = new Set(fields.map(({ name }) => name));
    const unreusableText = linkedTexts.some(({ owner, text }) => names.has(text.name) && !names.has(owner.name));
    const modelRowCount =
        domainKey === undefined && !unreusableText
            ? Math.min(fallbackRows.length, options.sftModelRows ?? fallbackRows.length)
            : fallbackRows.length;
    // An attempt may use the remaining service budget up to the per-resource timeout (an even share starves
    // wide resources); below a minimum slice, the rest stay deterministic.
    const remainingServiceMs = schedule.serviceBudgetMs - (performance.now() - schedule.startedAt);
    if (schedule.attemptedResources > 0 && remainingServiceMs < schedule.minimumAttemptMs) {
        state.generated[resourceName] = fallbackRows;
        schedule.budgetSkipped += 1;
        state.skippedResources.push(
            Object.freeze({
                resource: resourceName,
                reason: 'budget' as const,
                rowCount: fallbackRows.length,
                fields: Object.freeze(fields.map(({ name }) => name))
            })
        );
        return undefined;
    }
    state.eligibleSlots += fallbackRows.length * fields.length;
    schedule.attemptedResources += 1;
    const budgetMs = Math.max(
        1,
        Math.floor(
            Math.min(
                options.sftTimeoutMs ?? DEFAULT_SFT_ENTITY_TIMEOUT_MS,
                Math.max(schedule.minimumAttemptMs, remainingServiceMs)
            )
        )
    );
    return {
        resourceName,
        entity,
        fallbackRows,
        fields,
        domainKey,
        linkedTexts,
        coupledGroups,
        bestEffortRoles: bestEffortRoles(entity, fields, request.classifications),
        likelyRoles: likelyRoles(entity, fields, request.classifications),
        leaksName: nameLeakTest(request.graph),
        modelRowCount,
        modelFallbackRows: fallbackRows.slice(0, modelRowCount),
        budgetMs,
        startedAt: performance.now(),
        progress: { resource: resourceName, fields: fields.map(({ name }) => name), rowCount: fallbackRows.length }
    };
}

/**
 * Check the linked texts of the model rows with the relevance check and report unconfirmed captions.
 *
 * @param attempt the resource attempt
 * @param rows the model rows
 * @param candidateVerifier the relevance check
 * @param request the run's service and cancellation signal
 * @param state receives the resource when any caption is verified
 * @returns the indexes of the rows whose linked texts are kept
 */
async function verifyLinkedTextRows(
    attempt: SftResourceAttempt,
    rows: ReadonlyArray<MockDataRow>,
    candidateVerifier: SftCandidateRelevanceVerifier,
    request: SftGenerationRequest,
    state: SftRunState
): Promise<ReadonlySet<number>> {
    const { service, signal } = request;
    const { resourceName, budgetMs, startedAt } = attempt;
    const verifiedTextRows = await verifiedLinkedTextRows(
        attempt.entity,
        attempt.linkedTexts,
        rows,
        attempt.modelFallbackRows,
        (pairs) => {
            const verifierBudgetMs = budgetMs - (performance.now() - startedAt);
            return verifierBudgetMs > 0
                ? verifyWithinBudget(candidateVerifier, pairs, signal, verifierBudgetMs)
                : Promise.resolve([]);
        },
        { service, resource: resourceName }
    );
    signal.throwIfAborted();
    // An unconfirmed caption is still closer than the fallback: keep every usable caption, report the rest.
    const usableRows = captionRows(attempt.entity, attempt.linkedTexts, rows, attempt.modelFallbackRows);
    if (usableRows.length > verifiedTextRows.size) {
        reportUnverifiedCandidates(state, resourceName);
    }
    // Any model caption protects the whole resource: finalization must not clone it onto another code.
    if (usableRows.length > 0) {
        state.relevanceVerifiedResources.add(resourceName);
    }
    return new Set(usableRows);
}

/**
 * Report that model values of a resource were kept although the relevance check did not confirm them.
 *
 * @param state receives the diagnostic
 * @param resourceName the resource
 */
function reportUnverifiedCandidates(state: SftRunState, resourceName: string): void {
    state.diagnostics.push(
        Object.freeze({
            code: 'SFT_CANDIDATE_RELEVANCE_UNVERIFIED',
            severity: 'warning',
            target: resourceName,
            message: UNVERIFIED_KEPT_MESSAGE
        })
    );
}

/**
 * Check a generated code/text domain, accepted whole or not at all; an unconfirmed but consistent domain is
 * kept and reported.
 *
 * @param attempt the resource attempt
 * @param rows the model rows
 * @param domainKey the key property of the generated domain
 * @param candidateVerifier the relevance check
 * @param request the run's service and cancellation signal
 * @param state receives the rejected slots or the resource
 * @throws {CandidateRelevanceError} when the domain is incomplete or inconsistent
 */
async function verifyGeneratedDomain(
    attempt: SftResourceAttempt,
    rows: ReadonlyArray<MockDataRow>,
    domainKey: string,
    candidateVerifier: SftCandidateRelevanceVerifier,
    request: SftGenerationRequest,
    state: SftRunState
): Promise<void> {
    const { service, signal } = request;
    const { resourceName, entity, fields, linkedTexts, fallbackRows } = attempt;
    if (!usableSyntheticDomain(entity, fields, domainKey, rows)) {
        state.rejectedSlots += rows.length * fields.length;
        throw new CandidateRelevanceError();
    }
    const pairs = rows.flatMap((row, rowIndex) => {
        if (!isPlainRecord(row)) {
            return [];
        }
        return linkedTexts.map(({ owner, text }) => ({
            service,
            resource: resourceName,
            entity: entity.name,
            field: text,
            value: cellText(row[text.name]),
            linkedCode: {
                property: owner.name,
                value: cellText(row[owner.name] ?? fallbackRows[rowIndex]?.[owner.name])
            },
            textLink: { codeProperty: owner.name, textProperty: text.name },
            relatedResources: Object.freeze(
                [...new Set((text.referencedBy ?? []).map((reference) => reference.split('.')[0]))].sort(
                    compareCodePoints
                )
            )
        }));
    });
    let accepted = false;
    const verifierBudgetMs = attempt.budgetMs - (performance.now() - attempt.startedAt);
    if (pairs.length > 0 && verifierBudgetMs > 0) {
        let decisions: ReadonlyArray<boolean> = [];
        try {
            decisions = await verifyWithinBudget(candidateVerifier, pairs, signal, verifierBudgetMs);
        } catch (error) {
            if (!(error instanceof CandidateRelevanceError)) {
                throw error;
            }
        }
        signal.throwIfAborted();
        accepted =
            Array.isArray(decisions) &&
            decisions.length === pairs.length &&
            decisions.every((decision) => decision === true);
    }
    // An unconfirmed, consistent domain is still closer than the fallback.
    if (!accepted) {
        reportUnverifiedCandidates(state, resourceName);
    }
    state.relevanceVerifiedResources.add(resourceName);
}

/**
 * Ask the model for the rows of one resource and check their relevance where display values need it.
 *
 * @param attempt the resource attempt
 * @param request the run's generator, service, options, relevance check and cancellation signal
 * @param state receives the completion statistics, rejected slots and verified resources
 * @returns the model rows and the rows whose linked texts are kept
 * @throws {CandidateRelevanceError} when the budget is spent or a generated domain is unusable
 */
async function requestSftCandidates(
    attempt: SftResourceAttempt,
    request: SftGenerationRequest,
    state: SftRunState
): Promise<SftCandidates> {
    const { sft, service, options, signal, candidateVerifier } = request;
    const { entity, fields, domainKey, coupledGroups, budgetMs, startedAt } = attempt;
    // One candidate per resource: a retry only reseeds the same prompt at the cost of a full model call,
    // and a declined resource keeps its deterministic rows anyway.
    signal.throwIfAborted();
    const remainingBudgetMs = budgetMs - (performance.now() - startedAt);
    if (remainingBudgetMs <= 0) {
        throw new CandidateRelevanceError();
    }
    const attemptBudgetMs = Math.max(1, Math.floor(remainingBudgetMs));
    const output = await generateWithinBudget(
        sft,
        Object.freeze({
            service,
            entityName: entity.name,
            fields,
            ...(coupledGroups.length > 0 ? { coupledFieldGroups: coupledGroups } : {}),
            budgetMs: attemptBudgetMs,
            ...(options.sftFieldsPerCall === undefined ? {} : { maxFieldsPerPrompt: options.sftFieldsPerCall }),
            rowCount: attempt.modelRowCount,
            seed: (options.seed ?? 1) % Number.MAX_SAFE_INTEGER,
            // The generated rows follow the caller's rows; their seeds continue after them.
            firstRowIndex: authoredRows(request.existingData?.[attempt.resourceName]).length
        }),
        signal,
        // The outer bound only catches a generator that ignores its own budget.
        attemptBudgetMs + GENERATOR_STOP_GRACE_MS
    );
    if (!output || !Array.isArray(output.rows)) {
        throw new TypeError('Invalid SFT generation result');
    }
    const completion = completionStatistics(output);
    state.attempts += completion.attempts;
    state.parsedResponses += completion.parsedResponses;
    const requiresRelevance = domainKey !== undefined || attempt.linkedTexts.length > 0;
    let verifiedTextRows: ReadonlySet<number> = new Set();
    if (requiresRelevance && candidateVerifier && !domainKey) {
        verifiedTextRows = await verifyLinkedTextRows(attempt, output.rows, candidateVerifier, request, state);
    } else if (requiresRelevance && candidateVerifier && domainKey) {
        await verifyGeneratedDomain(attempt, output.rows, domainKey, candidateVerifier, request, state);
    }
    return { rows: output.rows, verifiedTextRows };
}

/**
 * Keep the fallback rows of a resource whose attempt failed, and report why.
 *
 * @param attempt the resource attempt
 * @param error what the attempt threw
 * @param state receives the fallback rows, the assignment record and the diagnostic
 * @param onProgress receives the completion event
 */
function recordFailedAttempt(
    attempt: SftResourceAttempt,
    error: unknown,
    state: SftRunState,
    onProgress: SftGenerationRequest['onProgress']
): void {
    const { resourceName, entity, fallbackRows, fields } = attempt;
    const unverifiedCandidates = error instanceof CandidateRelevanceError;
    state.attempts += 1;
    const timedOut =
        typeof error === 'object' && error !== null && 'code' in error && error.code === 'SFT_INFERENCE_TIMEOUT';
    let failureKind: 'unverified' | 'timeout' | 'failed' = 'failed';
    if (unverifiedCandidates) {
        failureKind = 'unverified';
    } else if (timedOut) {
        failureKind = 'timeout';
    }
    state.assignments.push(
        Object.freeze({
            resource: resourceName,
            entity: entity.name,
            rowCount: fallbackRows.length,
            parsed: false,
            outcome: failureKind,
            rowsWithoutCandidate: fallbackRows.length,
            fields: Object.freeze(
                fields.map(({ name }) => Object.freeze({ name, eligibleSlots: fallbackRows.length, acceptedSlots: 0 }))
            )
        })
    );
    state.generated[resourceName] = fallbackRows;
    notifyProgress(onProgress, {
        ...attempt.progress,
        tier: 'T2',
        phase: 'complete',
        acceptedSlots: 0,
        durationMs: performance.now() - attempt.startedAt
    });
    // An unverified resource keeps its deterministic rows rather than rejecting the whole service.
    const failure = SFT_FAILURES[failureKind];
    // Only an unexpected failure carries its cause; the codes describe the others.
    const message = failureKind === 'failed' ? `${failure.message} Cause: ${errorMessage(error)}` : failure.message;
    state.diagnostics.push(Object.freeze({ code: failure.code, message, severity: 'warning', target: resourceName }));
}

/**
 * Whether a proposed value of one field passes its constraints; a linked text must also contain a
 * letter and differ from its code.
 *
 * @param entity the resource's entity
 * @param property the proposed field, when the entity declares it
 * @param name the field name
 * @param candidateRow the model row
 * @param fallbackRow the fallback row at the same index
 * @returns true when the value may be accepted
 */
function candidateFieldIsValid(
    entity: SchemaEntity,
    property: SchemaProperty | undefined,
    name: string,
    candidateRow: Record<string, unknown>,
    fallbackRow: MockDataRow
): boolean {
    const role = property ? semanticRoleCandidate(entity, property) : undefined;
    const narrative = role ? semanticRoleDefinition(role)?.sftEligible === true : false;
    const linkedText = entity.properties.some((owner) => owner.links?.text === name);
    const value = candidateRow[name];
    if (
        linkedText &&
        (typeof value !== 'string' ||
            !/\p{L}/u.test(value) ||
            entity.properties.some(
                (owner) =>
                    owner.links?.text === name &&
                    normalizedText(cellText(candidateRow[owner.name] ?? fallbackRow[owner.name])) ===
                        normalizedText(value)
            ))
    ) {
        return false;
    }
    return property !== undefined && validCandidate(property, value, narrative || linkedText);
}

/**
 * Whether a model value, as the model wrote it, is only a name: its own field's name, label or description in any
 * spelling (`QzPart`, `qz part`, `QZPART`), or the name of another field or entity of the service.
 *
 * @param attempt the resource attempt
 * @param property the field
 * @param value the model value
 * @returns true when the value only names something
 */
function onlyNames(attempt: SftResourceAttempt, property: SchemaProperty | undefined, value: unknown): boolean {
    if (property === undefined || typeof value !== 'string') {
        return false;
    }
    const compact = (text: string): string => phrase(text).replaceAll(' ', '');
    const written = compact(value);
    return (
        (written !== '' &&
            [property.name, property.label, property.description].some(
                (name) => name !== undefined && compact(name) === written
            )) ||
        attempt.leaksName(value)
    );
}

/**
 * Whether a complete, valid row of a generated domain introduces a new key; an identical repeat counts as
 * deduplication.
 *
 * @param merge the resource's merge state
 * @param domainKey the key property of the generated domain
 * @param candidateRow the model row
 * @param presentCount how many requested fields the row proposes
 * @param validCount how many of them are valid
 * @returns true when the row is accepted into the domain
 */
function acceptsDomainRow(
    merge: SftRowMerge,
    domainKey: string,
    candidateRow: Record<string, unknown>,
    presentCount: number,
    validCount: number
): boolean {
    const { fields } = merge.attempt;
    const { merged } = merge;
    // A domain row is one unit: every field valid, or the row stays deterministic.
    if (presentCount !== fields.length || validCount !== fields.length) {
        merge.state.rejectedSlots += fields.length;
        return false;
    }
    const signature = JSON.stringify(candidateRow[domainKey]);
    if (merged.generatedKeys.has(signature)) {
        const previous = merged.generatedDomainRows.find((row) => row[domainKey] === candidateRow[domainKey]);
        if (previous && fields.every(({ name }) => previous[name] === candidateRow[name])) {
            merged.duplicateDomainRows += 1;
        }
        return false;
    }
    merged.generatedKeys.add(signature);
    return true;
}

/**
 * Write the acceptable fields of a model row over its fallback row; coupled fields only together, and
 * linked texts only in rows listed in `verifiedTextRows`.
 *
 * @param merge the resource's merge state
 * @param rowIndex the row's index
 * @param fallbackRow the fallback row at the same index
 * @param candidateRow the model row
 * @param valid the names of the fields whose proposed values are valid
 * @param keptCodes the codes that keep their deterministic value; not counted as model values
 */
function acceptCandidateFields(
    merge: SftRowMerge,
    rowIndex: number,
    fallbackRow: MockDataRow,
    candidateRow: Record<string, unknown>,
    valid: ReadonlySet<string>,
    keptCodes: ReadonlySet<string> = new Set()
): void {
    const { attempt, merged, state } = merge;
    const { fields, linkedTexts, coupledGroups, domainKey } = attempt;
    const acceptable = (name: string): boolean =>
        valid.has(name) &&
        (!linkedTexts.some(({ text }) => text.name === name) ||
            merge.candidates.verifiedTextRows.has(rowIndex) ||
            !!domainKey);
    const accepted = fields.filter(
        ({ name }) =>
            !keptCodes.has(name) &&
            acceptable(name) &&
            coupledGroups.every((group) => !group.includes(name) || group.every(acceptable))
    );
    state.rejectedSlots += fields.length - accepted.length;
    const row: Record<string, JsonValue> = { ...fallbackRow };
    for (const { name } of accepted) {
        row[name] = candidateRow[name] as JsonValue;
        merged.acceptedByField.set(name, (merged.acceptedByField.get(name) ?? 0) + 1);
        state.acceptedSlots += 1;
    }
    merged.acceptedValues[rowIndex] = Object.fromEntries(
        accepted.map(({ name }) => [name, candidateRow[name] as JsonValue])
    );
    merged.generatedRows.push(Object.freeze(row));
    if (domainKey) {
        merged.generatedDomainRows.push(Object.freeze(row));
    }
}

/**
 * Merge one model row into the resource; a row with an instruction echo or no candidate keeps the fallback.
 * Hosts in model strings take reserved domains, since the model may name a registrable host.
 *
 * @param merge the resource's merge state
 * @param rowIndex the row's index
 * @param fallbackRow the fallback row at the same index
 */
function mergeCandidateRow(merge: SftRowMerge, rowIndex: number, fallbackRow: MockDataRow): void {
    const { attempt, merged, fieldByName } = merge;
    const { entity, fields, domainKey } = attempt;
    const received: unknown = merge.candidates.rows[rowIndex];
    if (!isPlainRecord(received)) {
        merged.rowsWithoutCandidate += 1;
        merged.generatedRows.push(fallbackRow);
        return;
    }
    // A model string takes its field's facet form (upper case) here: keys skip the later step that does it for
    // other generated strings, and a value help's key must already have the form of the fields that copy it.
    const candidateRow = Object.fromEntries(
        Object.entries(received).map(([name, value]) => {
            if (typeof value !== 'string') {
                return [name, value];
            }
            const hosted = withReservedHost(value);
            const property = fieldByName.get(name);
            return [name, property ? (inFacetForm(property, hosted) ?? hosted) : hosted];
        })
    );
    if (Object.keys(candidateRow).length === 0) {
        merged.rowsWithoutCandidate += 1;
    }
    // A code whose only fault is its form keeps the deterministic code, so its text can still be the model's.
    const codes = new Set([...(domainKey ? [domainKey] : []), ...attempt.linkedTexts.map(({ owner }) => owner.name)]);
    const keptCodes = new Set(
        [...codes].filter((name) => {
            const property = fieldByName.get(name);
            return (
                property !== undefined &&
                Object.hasOwn(candidateRow, name) &&
                Object.hasOwn(fallbackRow, name) &&
                breaksOnlyFacets(property, candidateRow[name])
            );
        })
    );
    keptCodes.forEach((name) => {
        candidateRow[name] = fallbackRow[name];
        merged.keptCodes.add(name);
    });
    const present = fields.filter(({ name }) => Object.hasOwn(candidateRow, name));
    // An instruction echo anywhere in the row means none of its values are trusted.
    if (
        present.some(({ name }) => {
            const property = fieldByName.get(name);
            return property !== undefined && isInstructionEcho(property, candidateRow[name]);
        })
    ) {
        present.forEach(({ name }) => merged.invalidByField.set(name, (merged.invalidByField.get(name) ?? 0) + 1));
        merge.state.rejectedSlots += fields.length;
        merged.generatedRows.push(fallbackRow);
        return;
    }
    const valid = new Set(
        present
            .filter(({ name }) => {
                const property = fieldByName.get(name);
                const role = attempt.bestEffortRoles.get(name);
                return (
                    candidateFieldIsValid(entity, property, name, candidateRow, fallbackRow) &&
                    !onlyNames(attempt, property, received[name]) &&
                    (role === undefined ||
                        (property !== undefined && semanticValueIsValid(role, property, candidateRow[name])))
                );
            })
            .map(({ name }) => name)
    );
    present.forEach(({ name }) => {
        if (!valid.has(name)) {
            merged.invalidByField.set(name, (merged.invalidByField.get(name) ?? 0) + 1);
        }
    });
    if (domainKey && !acceptsDomainRow(merge, domainKey, candidateRow, present.length, valid.size)) {
        merged.generatedRows.push(fallbackRow);
        return;
    }
    acceptCandidateFields(merge, rowIndex, fallbackRow, candidateRow, valid, keptCodes);
}

/**
 * Merge the model rows of a resource with its fallback rows.
 *
 * @param attempt the resource attempt
 * @param candidates the model rows that passed the relevance check
 * @param state receives the accepted and rejected slots
 * @returns the merged rows and per-field counts
 */
function mergeModelRows(attempt: SftResourceAttempt, candidates: SftCandidates, state: SftRunState): MergedSftRows {
    const { entity, fields } = attempt;
    const merged: MergedSftRows = {
        generatedRows: [],
        generatedDomainRows: [],
        generatedKeys: new Set<string>(),
        acceptedValues: [],
        keptCodes: new Set<string>(),
        acceptedByField: new Map(fields.map(({ name }) => [name, 0])),
        invalidByField: new Map(fields.map(({ name }) => [name, 0])),
        rowsWithoutCandidate: 0,
        duplicateDomainRows: 0
    };
    const fieldByName = new Map(
        entity.properties
            .filter((property) => fields.some((field) => field.name === property.name))
            .map((property) => [property.name, property])
    );
    const merge: SftRowMerge = { attempt, candidates, fieldByName, merged, state };
    for (const [rowIndex, fallbackRow] of attempt.modelFallbackRows.entries()) {
        mergeCandidateRow(merge, rowIndex, fallbackRow);
    }
    keepOneTextPerCode(attempt, merged);
    return merged;
}

/**
 * The text each code of a linked pair keeps: the first text accepted for it, else the text of its first row.
 *
 * @param merged the merged model rows
 * @param ownerName the code property
 * @param textName the text property
 * @returns the text by code
 */
function textPerCode(merged: MergedSftRows, ownerName: string, textName: string): Map<string, JsonValue> {
    const textByCode = new Map<string, JsonValue>();
    const acceptedCodes = new Set<string>();
    for (const [rowIndex, row] of merged.generatedRows.entries()) {
        const code = row[ownerName];
        if (code === null || code === undefined || acceptedCodes.has(cellText(code))) {
            continue;
        }
        const accepted = Object.hasOwn(merged.acceptedValues[rowIndex] ?? {}, textName);
        if (accepted || !textByCode.has(cellText(code))) {
            textByCode.set(cellText(code), row[textName] as JsonValue);
        }
        if (accepted) {
            acceptedCodes.add(cellText(code));
        }
    }
    return textByCode;
}

/**
 * Make each linked text a function of its code: every row of a code takes the text {@link textPerCode} keeps.
 *
 * @param attempt the resource attempt
 * @param merged the merged model rows, updated in place
 */
function keepOneTextPerCode(attempt: SftResourceAttempt, merged: MergedSftRows): void {
    for (const { owner, text } of attempt.linkedTexts) {
        const textByCode = textPerCode(merged, owner.name, text.name);
        for (const [rowIndex, row] of merged.generatedRows.entries()) {
            const code = row[owner.name];
            if (code === null || code === undefined) {
                continue;
            }
            const first = textByCode.get(cellText(code));
            if (first !== undefined && row[text.name] !== first) {
                merged.generatedRows[rowIndex] = Object.freeze({ ...row, [text.name]: first });
                const accepted = merged.acceptedValues[rowIndex];
                if (accepted && Object.hasOwn(accepted, text.name)) {
                    accepted[text.name] = first;
                }
            }
        }
    }
}

/**
 * Whether the model's values of a field are distinct identifiers: a string field with no or an identifier
 * role, and at least two distinct single-token values holding a digit.
 *
 * @param property the field
 * @param role the field's likely role, if any
 * @param values the model's values of the field
 * @returns true for an identifier column
 */
function distinctIdentifiers(
    property: SchemaProperty | undefined,
    role: string | undefined,
    values: ReadonlyArray<JsonValue>
): boolean {
    return (
        property?.primitiveType === 'string' &&
        (role === undefined || semanticRoleDefinition(role)?.family === 'identifier') &&
        values.length > 1 &&
        new Set(values).size === values.length &&
        values.every((value) => typeof value === 'string' && /^\S+$/u.test(value) && lastDigitRun(value) !== undefined)
    );
}

/**
 * Fill the rows beyond the model's by reusing its values unit by unit, each from a different model row.
 * Distinct identifiers are renumbered, and other semantic-key members keep the row's value.
 *
 * @param attempt the resource attempt
 * @param merged the merged model rows, extended with the reusing rows
 * @param state receives the accepted slots
 */
function reuseModelValues(attempt: SftResourceAttempt, merged: MergedSftRows, state: SftRunState): void {
    const { entity, coupledGroups, fallbackRows, modelRowCount } = attempt;
    if (modelRowCount >= fallbackRows.length) {
        return;
    }
    const grouped = new Set(coupledGroups.flat());
    const units = reuseUnits(attempt, grouped);
    // A kept code is no model value: a reusing row keeps its own code and takes the model's text with it.
    const sources = units.map((unit) =>
        merged.acceptedValues.filter(
            (values) =>
                values !== undefined &&
                unit.some((name) => Object.hasOwn(values, name)) &&
                unit.every((name) => Object.hasOwn(values, name) || merged.keptCodes.has(name))
        )
    );
    const properties = new Map(entity.properties.map((property) => [property.name, property]));
    const reuse: ModelValueReuse = {
        attempt,
        properties,
        nextNumber: identifierNumbering(attempt, merged, grouped, properties),
        semanticKey: new Set(entity.semanticKey ?? [])
    };
    for (const fallbackRow of fallbackRows.slice(modelRowCount)) {
        const rowIndex = merged.generatedRows.length;
        const row: Record<string, JsonValue> = { ...fallbackRow };
        for (const [unitIndex, unit] of units.entries()) {
            const pool = sources[unitIndex] ?? [];
            const source = pool[(rowIndex + unitIndex) % Math.max(1, pool.length)];
            if (source) {
                reuseUnitValues(reuse, unit, source, row, merged, state);
            }
        }
        merged.generatedRows.push(Object.freeze(row));
    }
}

/** What reusing the model's values in the rows beyond the model's reads and updates. */
interface ModelValueReuse {
    attempt: SftResourceAttempt;
    properties: ReadonlyMap<string, SchemaProperty>;
    /** The next number of each form of each distinct identifier column; advanced as numbers are taken. */
    nextNumber: ReadonlyMap<string, Map<string, bigint>>;
    semanticKey: ReadonlySet<string>;
}

/**
 * The units whose values are reused together: each coupled group and each other field; a unit with a code's
 * text but not the code is left out.
 *
 * @param attempt the resource attempt
 * @param grouped the fields of the coupled groups
 * @returns the units, coupled groups first
 */
function reuseUnits(attempt: SftResourceAttempt, grouped: ReadonlySet<string>): ReadonlyArray<ReadonlyArray<string>> {
    const { fields, coupledGroups, linkedTexts } = attempt;
    return [...coupledGroups, ...fields.filter(({ name }) => !grouped.has(name)).map(({ name }) => [name])].filter(
        (unit) => !linkedTexts.some(({ owner, text }) => unit.includes(text.name) && !unit.includes(owner.name))
    );
}

/**
 * The next number of each form of each ungrouped identifier column, above every number of that form.
 *
 * @param attempt the resource attempt
 * @param merged the merged model rows
 * @param grouped the fields of the coupled groups
 * @param properties the entity's properties by name
 * @returns the next numbers by form, by identifier column
 */
function identifierNumbering(
    attempt: SftResourceAttempt,
    merged: MergedSftRows,
    grouped: ReadonlySet<string>,
    properties: ReadonlyMap<string, SchemaProperty>
): Map<string, Map<string, bigint>> {
    const nextNumber = new Map<string, Map<string, bigint>>();
    for (const { name } of attempt.fields.filter((field) => !grouped.has(field.name))) {
        const values = merged.acceptedValues.flatMap((accepted) =>
            accepted !== undefined && Object.hasOwn(accepted, name) ? [accepted[name] as JsonValue] : []
        );
        if (distinctIdentifiers(properties.get(name), attempt.likelyRoles.get(name), values)) {
            nextNumber.set(name, nextNumbersByForm(values.map(String)));
        }
    }
    return nextNumber;
}

/**
 * The number above the highest of each identifier form.
 *
 * @param values the identifiers
 * @returns the next number by form
 */
function nextNumbersByForm(values: ReadonlyArray<string>): Map<string, bigint> {
    const next = new Map<string, bigint>();
    for (const value of values) {
        const run = lastDigitRun(value);
        const number = BigInt(run ? value.slice(run.start, run.end) : '0') + 1n;
        const form = identifierForm(value);
        next.set(form, number > (next.get(form) ?? 0n) ? number : (next.get(form) ?? 0n));
    }
    return next;
}

/**
 * The value a reusing row writes for a field: a renumbered distinct identifier, the model value, or
 * undefined to keep the row's own (semantic-key members, invalid renumbering).
 *
 * @param reuse the reuse state
 * @param name the field
 * @param source the model value
 * @returns the value
 */
function reusedValue(reuse: ModelValueReuse, name: string, source: JsonValue): JsonValue | undefined {
    const forms = reuse.nextNumber.get(name);
    if (forms === undefined) {
        return reuse.semanticKey.has(name) ? undefined : source;
    }
    const property = reuse.properties.get(name);
    const role = reuse.attempt.likelyRoles.get(name);
    const sourceText = cellText(source);
    const form = identifierForm(sourceText);
    const next = forms.get(form) ?? 1n;
    const value = renumbered(sourceText, next);
    forms.set(form, next + 1n);
    return property !== undefined &&
        propertyValueIsValid(property, value) &&
        (role === undefined || semanticValueIsValid(role, property, value))
        ? value
        : undefined;
}

/**
 * Write one unit's reused values from a model row into a reusing row, counting each as the model's.
 *
 * @param reuse the reuse state
 * @param unit the unit's fields
 * @param source the model row's accepted values
 * @param row the reusing row; written in place
 * @param merged receives the accepted counts
 * @param state receives the accepted slots
 */
function reuseUnitValues(
    reuse: ModelValueReuse,
    unit: ReadonlyArray<string>,
    source: Readonly<Record<string, JsonValue>>,
    row: Record<string, JsonValue>,
    merged: MergedSftRows,
    state: SftRunState
): void {
    for (const name of unit.filter((member) => Object.hasOwn(source, member))) {
        const value = reusedValue(reuse, name, source[name] as JsonValue);
        if (value === undefined) {
            continue;
        }
        row[name] = value;
        merged.acceptedByField.set(name, (merged.acceptedByField.get(name) ?? 0) + 1);
        state.acceptedSlots += 1;
    }
}

/**
 * Keep generated semantic keys unique: a repeated key takes its deterministic key values, which no longer
 * count as the model's. A key that still repeats is left for the realism check.
 *
 * @param attempt the resource attempt
 * @param merged the merged rows; rewritten in place
 * @param state receives the accepted slots
 */
function keepSemanticKeysUnique(attempt: SftResourceAttempt, merged: MergedSftRows, state: SftRunState): void {
    const semanticKey = attempt.entity.semanticKey ?? [];
    const written = new Set(attempt.fields.map(({ name }) => name));
    if (semanticKey.length === 0 || !semanticKey.some((name) => written.has(name))) {
        return;
    }
    const tuple = (row: MockDataRow): string => JSON.stringify(semanticKey.map((name) => row[name] ?? null));
    const seen = new Set<string>();
    merged.generatedRows.forEach((row, index) => {
        const fallbackRow = attempt.fallbackRows[index];
        if (seen.has(tuple(row)) && fallbackRow !== undefined) {
            const reverted = semanticKey.filter((name) => written.has(name) && row[name] !== fallbackRow[name]);
            const own = Object.freeze({
                ...row,
                ...Object.fromEntries(reverted.map((name) => [name, fallbackRow[name]]))
            });
            for (const name of reverted) {
                merged.acceptedByField.set(name, Math.max(0, (merged.acceptedByField.get(name) ?? 0) - 1));
                state.acceptedSlots -= 1;
            }
            merged.generatedRows[index] = own;
        }
        seen.add(tuple(merged.generatedRows[index]));
    });
}

/**
 * Publish the merged rows of a resource and report how many of its slots the model filled.
 *
 * @param attempt the resource attempt
 * @param merged the merged rows and per-field counts
 * @param state receives the rows, diagnostics and assignment record
 * @param onProgress receives the completion event
 */
function recordGeneratedResource(
    attempt: SftResourceAttempt,
    merged: MergedSftRows,
    state: SftRunState,
    onProgress: SftGenerationRequest['onProgress']
): void {
    const { resourceName, entity, fields, fallbackRows, domainKey } = attempt;
    const { generatedRows, generatedDomainRows, acceptedByField, invalidByField, rowsWithoutCandidate } = merged;
    state.generated[resourceName] = Object.freeze(generatedDomainRows.length ? generatedDomainRows : generatedRows);
    const publishedRowCount = state.generated[resourceName].length;
    // Only identical complete proposals count as deduplication; others stay visible as unresolved slots.
    const eligibleRowCount = fallbackRows.length - merged.duplicateDomainRows;
    state.eligibleSlots -= merged.duplicateDomainRows * fields.length;
    const entityAcceptedSlots = [...acceptedByField.values()].reduce((sum, count) => sum + count, 0);
    if (entityAcceptedSlots > 0) {
        state.diagnostics.push({
            code: 'SFT_SEMANTICS_UNVERIFIED',
            severity: 'info',
            target: resourceName,
            message:
                'Model proposals passed field constraints, not independent business-semantic validation. These assignments do not establish semantic coverage or realism.'
        });
    }
    notifyProgress(onProgress, {
        ...attempt.progress,
        tier: 'T2',
        phase: 'complete',
        rowCount: publishedRowCount,
        acceptedSlots: entityAcceptedSlots,
        durationMs: performance.now() - attempt.startedAt
    });
    if (domainKey && generatedDomainRows.length) {
        state.diagnostics.push({
            code: 'SYNTHETIC_REFERENCE_DOMAIN',
            severity: 'info',
            target: resourceName,
            message:
                'The local model generated this code/text domain. Its tuples are synthetic, not an authoritative application domain.'
        });
    }
    if (entityAcceptedSlots < eligibleRowCount * fields.length) {
        state.diagnostics.push({
            code: 'SFT_PARTIAL_FALLBACK',
            severity: 'warning',
            target: resourceName,
            message:
                'Not all unresolved slots received valid model output; fields retain structural fallback or incomplete synthetic reference rows are omitted.'
        });
    }
    let outcome: SftResourceOutcome = 'rejected';
    if (entityAcceptedSlots >= eligibleRowCount * fields.length) {
        outcome = 'accepted';
    } else if (entityAcceptedSlots > 0) {
        outcome = 'partial';
    } else if (rowsWithoutCandidate >= attempt.modelRowCount) {
        outcome = 'incomplete';
    }
    state.assignments.push(
        Object.freeze({
            resource: resourceName,
            entity: entity.name,
            rowCount: publishedRowCount,
            parsed: true,
            outcome,
            rowsWithoutCandidate,
            fields: Object.freeze(
                fields.map(({ name }) =>
                    Object.freeze({
                        name,
                        eligibleSlots: eligibleRowCount,
                        acceptedSlots: acceptedByField.get(name) ?? 0,
                        invalidSlots: invalidByField.get(name) ?? 0
                    })
                )
            )
        })
    );
}

/**
 * Run the model on one scheduled resource and record its rows, whether the attempt succeeds or not.
 *
 * @param attempt the resource attempt
 * @param request the run's generator, service, options, relevance check and observers
 * @param state receives the rows, statistics and diagnostics
 */
async function runSftAttempt(
    attempt: SftResourceAttempt,
    request: SftGenerationRequest,
    state: SftRunState
): Promise<void> {
    let candidates: SftCandidates;
    try {
        candidates = await requestSftCandidates(attempt, request, state);
    } catch (error) {
        request.signal.throwIfAborted();
        recordFailedAttempt(attempt, error, state, request.onProgress);
        return;
    }
    const merged = mergeModelRows(attempt, candidates, state);
    reuseModelValues(attempt, merged, state);
    keepSemanticKeysUnique(attempt, merged, state);
    recordGeneratedResource(attempt, merged, state, request.onProgress);
}

/**
 * The frozen result of a run, with the budget notice when resources were skipped.
 *
 * @param state the run's outputs and totals
 * @param budgetSkipped how many resources the service budget could not fund
 * @returns the run result
 */
function sftRunResult(state: SftRunState, budgetSkipped: number): SftRunResult {
    const { diagnostics, eligibleSlots, acceptedSlots, skippedResources } = state;
    if (budgetSkipped > 0) {
        const unfunded = skippedResources.filter(({ reason }) => reason === 'budget').map(({ resource }) => resource);
        diagnostics.push(
            Object.freeze({
                code: 'SFT_BUDGET_EXHAUSTED',
                severity: 'info',
                message: `Fine-tuned generation used its time budget; ${budgetSkipped} resource(s) keep their deterministic values: ${unfunded.join(', ')}.`
            })
        );
    }
    return Object.freeze({
        resources: Object.freeze(state.generated),
        relevanceVerifiedResources: state.relevanceVerifiedResources,
        diagnostics: Object.freeze(diagnostics),
        degraded: diagnostics.some(({ code }) =>
            ['SFT_INFERENCE_FAILED', 'SFT_INFERENCE_TIMEOUT', 'SFT_PARTIAL_FALLBACK'].includes(code)
        ),
        statistics: Object.freeze({
            attempts: state.attempts,
            parsedResponses: state.parsedResponses,
            eligibleSlots,
            acceptedSlots,
            rejectedSlots: state.rejectedSlots,
            fallbackSlots: Math.max(0, eligibleSlots - acceptedSlots),
            assignments: Object.freeze(state.assignments),
            ...(skippedResources.length > 0 ? { skippedResources: Object.freeze(skippedResources) } : {})
        })
    });
}

/**
 * Fill fields left unresolved by T1 from the injected fine-tuned generator.
 *
 * @param request the rows, schema, roles and generator to run
 * @returns the refined rows, the per-resource outcomes and the diagnostics
 */
export async function applySftGeneration(request: SftGenerationRequest): Promise<SftRunResult> {
    const existingData = request.existingData ?? {};
    // The model fills generated rows only; the caller's rows shape no prompt and are put back ahead of them.
    // A synthetic domain may leave fewer generated rows.
    const entities = new Map(request.graph.entities.map((entity) => [entity.entitySetName, entity]));
    const generatedFlags = new Map(
        Object.entries(request.resources).map(([name, rows]) => {
            const entity = entities.get(name);
            return [name, entity ? generatedRowFlags(entity, rows, existingData) : rows.map(() => true)];
        })
    );
    const generatedOnly = Object.fromEntries(
        Object.entries(request.resources).map(([name, rows]) => [
            name,
            rows.filter((_, index) => generatedFlags.get(name)?.[index] ?? true)
        ])
    );
    const result = await applySftToGeneratedRows({ ...request, resources: generatedOnly });
    const resources = Object.fromEntries(
        Object.entries(request.resources).map(([name, rows]) => {
            const refined = result.resources[name] ?? generatedOnly[name];
            const supplied = rows.filter((_, index) => !(generatedFlags.get(name)?.[index] ?? true));
            return [name, Object.freeze([...supplied, ...refined])];
        })
    );
    return Object.freeze({ ...result, resources: Object.freeze(resources) });
}

/**
 * Fill fields left unresolved by T1 from the injected fine-tuned generator, for rows generation wrote.
 *
 * @param request the generated rows, schema, roles and generator to run
 * @returns the refined rows, the per-resource outcomes and the diagnostics
 */
async function applySftToGeneratedRows(request: SftGenerationRequest): Promise<SftRunResult> {
    const { options, signal, existingData = {}, onProgress } = request;
    const state: SftRunState = {
        generated: {},
        diagnostics: [],
        assignments: [],
        skippedResources: [],
        relevanceVerifiedResources: new Set<string>(),
        attempts: 0,
        parsedResponses: 0,
        eligibleSlots: 0,
        acceptedSlots: 0,
        rejectedSlots: 0
    };
    const prepared = prepareSftResources(request, existingData, state.diagnostics);
    const serviceBudgetMs = options.sftBudgetMs ?? DEFAULT_SFT_SERVICE_BUDGET_MS;
    const schedule: SftSchedule = {
        startedAt: performance.now(),
        serviceBudgetMs,
        // A caller budget below the minimum slice goes to a single attempt rather than to none.
        minimumAttemptMs: Math.min(MINIMUM_SFT_ATTEMPT_MS, serviceBudgetMs),
        attemptedResources: 0,
        budgetSkipped: 0
    };
    for (const resource of prepared) {
        signal.throwIfAborted();
        const attempt = scheduleSftAttempt(resource, request, state, schedule);
        if (attempt) {
            notifyProgress(onProgress, { ...attempt.progress, tier: 'T2', phase: 'start' });
            await runSftAttempt(attempt, request, state); // NOSONAR: sequential, resources share one model and budget
        }
    }
    return sftRunResult(state, schedule.budgetSkipped);
}
