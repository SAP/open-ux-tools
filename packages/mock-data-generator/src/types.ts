export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | ReadonlyArray<JsonValue> | { readonly [key: string]: JsonValue };
export type MockDataRow = Readonly<Record<string, JsonValue>>;

export interface MockDataMetadata {
    format: 'edmx' | 'csn';
    content: string;
}

export interface MockDataServiceIdentity {
    urlPath: string;
    alias?: string;
    odataVersion: '2.0' | '4.0';
}

export interface MockDataTarget {
    name: string;
    kind: 'entity-set' | 'singleton';
}

export type ExistingInitialRows =
    | { source: 'none'; present: false }
    | { source: 'json'; present: true; rows: ReadonlyArray<MockDataRow> }
    | { source: 'contributor'; present: true; enumerable: false }
    | { source: 'contributor'; present: true; enumerable: true; rows: ReadonlyArray<MockDataRow> };

export interface ExistingMockData {
    contributor: { present: false } | { present: true; hasInitialData: boolean };
    initialRows: ExistingInitialRows;
}

/**
 * A service the requested service references, such as one that holds its currency and unit code lists or a value help,
 * as the host stores it locally. `describeReferencedServices` names the folders to read.
 */
export interface MockDataReferencedService {
    /** Folder of the referenced service, relative to the folder of the requested service's metadata. */
    folder: string;
    /** The metadata; without it, the host stores none and the generator supplies the metadata of a code list. */
    metadata?: MockDataMetadata;
    /**
     * The metadata files of a value-help service by their path below the folder, as `describeReferencedServices` names
     * them. Fields of the requested service then take their codes from its value helps.
     */
    metadataFiles?: Readonly<Record<string, MockDataMetadata>>;
    /** Rows already in the referenced service's data files, by entity set. They are kept as written. */
    existingRows?: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
}

/** A referenced service the host should read: its folder and the entity sets whose data files matter. */
export interface MockDataReferencedServiceDescriptor {
    /** Folder of the referenced service, relative to the folder of the requested service's metadata. */
    folder: string;
    /** The code lists to read, from `<folder>/metadata.xml` and `<folder>/<entity set>.json`. */
    entitySets: ReadonlyArray<string>;
    /**
     * The metadata files of a value-help service, below the folder. Read those that exist, and the rows of every data
     * file `<folder>/<entity set>.json`: only the metadata files say which entity sets the service has. Empty for a
     * service that holds code lists only.
     */
    metadataFiles: ReadonlyArray<string>;
}

/** The complete rows of one data file of a referenced service: existing rows first, then the added ones. */
export interface MockDataReferencedResource {
    folder: string;
    entitySet: string;
    rows: ReadonlyArray<MockDataRow>;
    /** The EDMX to write to `<folder>/metadata.xml`, when the host stores none: a mock server serves no list without. */
    metadata?: string;
}

export interface MockDataServiceRequest {
    metadata: MockDataMetadata;
    service: MockDataServiceIdentity;
    targets: ReadonlyArray<MockDataTarget>;
    existingData: Readonly<Record<string, ExistingMockData>>;
    /** Locally stored services the requested service references; their data is completed to match the rows. */
    referencedServices?: ReadonlyArray<MockDataReferencedService>;
    signal?: AbortSignal;
}

/** Replaceable synthetic text samples; these are not authoritative business data. */
export interface SyntheticSampleDataset {
    id: string;
    version: string;
    firstNames: readonly string[];
    lastNames: readonly string[];
    organizations: readonly string[];
    descriptions: readonly string[];
    /** Optional replacements for descriptive sample roles, not business-code domains. */
    roleSamples?: Readonly<Record<string, readonly string[]>>;
}

/** Explicit fictional domains, addressed by EntitySet.Property. */
export type SyntheticCoherenceRule =
    | 'temporal'
    | 'status'
    | 'units'
    | 'monetary'
    | 'balance'
    | 'conversion'
    | 'lifecycle'
    | 'processing-status'
    | 'country-phone';

export interface SyntheticScenario {
    id: string;
    version: string;
    domains: Readonly<Record<string, ReadonlyArray<string | number | boolean>>>;
    /** Optional, explicitly selected simulation rules for named resources. */
    coherence?: Readonly<Record<string, readonly SyntheticCoherenceRule[]>>;
    /** Explicit before/after constraints override inferred temporal assumptions for each named resource. */
    temporalConstraints?: ReadonlyArray<Readonly<{ resource: string; before: string; after: string }>>;
    /** Country of every synthetic IBAN; without it an IBAN follows the country field of its bank, else varies by row. */
    ibanCountry?: string;
}

export interface MockDataGeneratorOptions {
    sampleDataset?: SyntheticSampleDataset;
    syntheticScenario?: SyntheticScenario;
    rowsPerEntity?: number | Readonly<Record<string, number>>;
    seed?: number;
    locale?: string;
    mode?: 'auto' | 'deterministic' | 'learned';
    /** Maximum duration of one entity-level SFT inference. */
    sftTimeoutMs?: number;
    /** Total local-LLM budget shared across service entities (`0` skips SFT inference); defaults to 20 seconds. */
    sftBudgetMs?: number;
    /**
     * Rows per entity the fine-tuned model writes; the remaining rows reuse those values field by
     * field (coupled fields together). Every row when absent.
     */
    sftModelRows?: number;
    /** Entity sets the fine-tuned tier fills first, in this order, such as those an app displays. */
    sftPriorityTargets?: ReadonlyArray<string>;
    /**
     * Fields the fine-tuned model writes per call (coupled fields always share a call). Fewer fields per
     * call finish sooner, so a slow machine keeps more of the model's values within its time budget.
     * `DEFAULT_SFT_FIELDS_PER_CALL` of `src/limits.ts` when absent.
     */
    sftFieldsPerCall?: number;
    /**
     * Wall time for the whole generation: the fine-tuned tier gets at most what remains of it after the
     * earlier tiers (and at most `sftBudgetMs`), less a short reserve for finalization. No deadline when absent.
     */
    sftDeadlineMs?: number;
    /**
     * First day of the calendar window deterministic dates are drawn from, as an ISO 8601 date
     * (`YYYY-MM-DD`, UTC). `2020-01-01` when absent.
     */
    referenceDate?: string;
    /** Length of that window in calendar years, from 1 to 100. Six (to 2025-12-31 by default) when absent. */
    windowYears?: number;
}

export interface SemanticClassifierInput {
    entityName: string;
    propertyName: string;
    primitiveType: string;
    label?: string;
    description?: string;
    annotations: ReadonlyArray<Readonly<{ term: string; value?: JsonValue }>>;
    dataElement?: string;
}

export interface FieldContextV3 extends SemanticClassifierInput {
    inputFormat: 'v3';
    nullable: boolean;
    isKey: boolean;
    facets: Readonly<{
        maxLength?: number;
        precision?: number;
        scale?: number;
        numericMinimum?: number;
        numericMaximum?: number;
    }>;
    linkedMetadataPaths: ReadonlyArray<string>;
    relationshipParticipation: ReadonlyArray<
        Readonly<{
            relationship: string;
            direction: 'source' | 'target';
            property: string;
        }>
    >;
    neighbors: ReadonlyArray<string>;
}

/**
 * A field concept of the classifier's prototype head (head B) and its value bank. Concepts cover the
 * many business meanings that have no semantic role, such as a purchasing group or a controlling area.
 */
export interface ConceptBank {
    readonly id: string;
    readonly name: string;
    readonly valueKind: 'code' | 'code-text' | 'name' | 'text' | 'identifier' | 'number' | 'decimal';
    /** Primitive types the concept was observed with; only these can take its values. */
    readonly types: ReadonlyArray<string>;
    readonly values?: ReadonlyArray<string>;
    /** The public code of each value, such as `FRA` of an airport, by value; for a bank whose values have one. */
    readonly codes?: ReadonlyMap<string, string>;
    readonly pairs?: ReadonlyArray<Readonly<{ code: string; text: string }>>;
    readonly range?: Readonly<{ min: number; max: number; scale: number }>;
    /**
     * Minimum similarity for this concept: how close its own real examples sit to its prototype, so a
     * diffuse concept demands a closer match than a tight one.
     */
    readonly minimumSimilarity?: number;
}

/** The concept whose bank fits a field: the closest one of the prototype head, else the type the text-type head names. */
export interface ConceptMatch {
    readonly id: string;
    /** Cosine similarity between the field vector and the concept prototype, or the probability of the text type. */
    readonly similarity: number;
    /** Gap to the runner-up. */
    readonly margin: number;
    /** The type is likely but not certain: its values are a best effort the fine-tuned tier may replace. */
    readonly uncertain?: true;
    /**
     * For a match of the text-type head: the roles that write the same kind of value, coherent with the rest of the
     * row. A certain type outranks every other role the classifier or a word of the name suggests; a generic type has
     * no roles and outranks none.
     */
    readonly roles?: ReadonlyArray<string>;
    /**
     * For a match of the text-type head: the likeliest types of the field in its entity, for a field the best type
     * cannot fill. Absent when the head is certain of the field in its entity.
     */
    readonly alternatives?: ReadonlyArray<Pick<ConceptMatch, 'id' | 'similarity' | 'roles'>>;
}

export interface SemanticClassification {
    role: string;
    confidence: number;
    source: 'classifier' | 'metadata' | 'lexical-fallback' | 'concept' | 'unknown';
    /** Prototype-head match; decides the field only when no role is accepted. */
    concept?: ConceptMatch;
    routeThreshold?: number;
    predictionSetSize?: number;
    predictionSet?: ReadonlyArray<string>;
    /** Both heads of the classifier name the role, so it needs no further proof. */
    confirmed?: true;
    top?: ReadonlyArray<Readonly<{ role: string; confidence: number }>>;
    abstentionReason?: MockDataGeneratorAbstentionReason;
    /**
     * The role was not certain but is the best-ranked one that fits the field: its values fill the field, and
     * the fine-tuned tier may still replace them.
     */
    bestEffort?: boolean;
}

export interface SemanticClassifier {
    readonly fingerprint: string;
    readonly inputFormat?: 'v3';
    /**
     * Classify one field.
     *
     * @param input the field context
     * @param signal cancels the classification
     * @returns the role, confidence and source
     */
    classify(input: SemanticClassifierInput, signal: AbortSignal): Promise<SemanticClassification>;
    /**
     * Classify several fields in one call; optional, used to run inference in batches.
     *
     * @param inputs the field contexts
     * @param signal cancels the classification
     * @returns one classification per input, in input order
     */
    classifyBatch?(
        inputs: ReadonlyArray<SemanticClassifierInput>,
        signal: AbortSignal
    ): Promise<ReadonlyArray<SemanticClassification>>;
    /** The value bank of a prototype-head concept, when the classifier carries one. */
    conceptBank?(id: string): ConceptBank | undefined;
}

export interface SftFieldRequest {
    name: string;
    primitiveType: string;
    isKey?: boolean;
    label?: string;
    precision?: number;
    scale?: number;
    semanticRole?: string;
    description?: string;
    nullable: boolean;
    maxLength?: number;
    /** Original schema facet, independent of the bounded generation grammar. */
    declaredMaxLength?: number;
    allowedDomain?: ReadonlyArray<JsonValue>;
    /** Schema-declared value-help property targets; not generated value pools. */
    valueHelpTargets?: ReadonlyArray<string>;
    /** Explicit relationship targets expressed as entity.property. */
    foreignKeyTargets?: ReadonlyArray<string>;
    /** Schema properties that reference this field. */
    referencedBy?: ReadonlyArray<string>;
    /** Schema-declared currency or unit companion field. */
    currencyOrUnitField?: string;
    /** Inclusive range of an integer type (for example Edm.Byte 0..255). */
    minimum?: number;
    maximum?: number;
}

/** A proposed descriptive value and its schema context for independent relevance checking. */
export interface SftCandidateRelevancePair {
    service: MockDataServiceIdentity;
    resource: string;
    entity: string;
    field: SftFieldRequest;
    value: string;
    linkedCode: Readonly<{ property: string; value: string }>;
    textLink: Readonly<{ codeProperty: string; textProperty: string }>;
    relatedResources: ReadonlyArray<string>;
}

export interface SftCandidateRelevanceVerifier {
    readonly fingerprint: string;
    /**
     * Judge whether each candidate value fits the field it was proposed for.
     *
     * @param pairs the candidate and field pairs
     * @param signal cancels the verification
     * @returns one verdict per pair, in input order; true when the candidate fits
     */
    verifyBatch(pairs: ReadonlyArray<SftCandidateRelevancePair>, signal: AbortSignal): Promise<ReadonlyArray<boolean>>;
}

export interface SftGenerationInput {
    /** Cooperative local budget. Parent cancellation always takes precedence. */
    budgetMs?: number;
    service: MockDataServiceIdentity;
    entityName: string;
    fields: ReadonlyArray<SftFieldRequest>;
    rowCount: number;
    seed: number;
    /**
     * Where the first requested row stands in its entity set: after the rows already there. Row seeds continue from
     * it, so rows added to earlier ones do not repeat the rows an earlier run wrote; 0 when absent.
     */
    firstRowIndex?: number;
    /**
     * Fields that must be proposed in one call and accepted together (a generated code with its
     * text, a linked text with its code). The remaining fields may be split across calls.
     */
    coupledFieldGroups?: ReadonlyArray<ReadonlyArray<string>>;
    /** Fields per model call for this request; the generator's own setting when absent. */
    maxFieldsPerPrompt?: number;
}

export interface SftGenerationOutput {
    rows: ReadonlyArray<MockDataRow>;
    diagnostics?: ReadonlyArray<MockDataGeneratorDiagnostic>;
    statistics?: Readonly<{
        attempts: number;
        parsedResponses: number;
    }>;
}

export interface SftGenerator {
    readonly fingerprint: string;
    /**
     * Produce candidate values for a set of fields.
     *
     * @param input the fields and context to generate for
     * @param signal cancels the generation
     * @returns the generated values with diagnostics and statistics
     */
    generate(input: SftGenerationInput, signal: AbortSignal): Promise<SftGenerationOutput>;
    /**
     * Release the model; optional.
     */
    dispose?(): Promise<void> | void;
}

export type MockDataGenerationTier = 'T0' | 'T1' | 'T2' | 'T3';

export type MockDataGenerationProgressPhase = 'start' | 'complete';

export interface MockDataGenerationProgress {
    tier: MockDataGenerationTier;
    phase: MockDataGenerationProgressPhase;
    resource?: string;
    fields?: ReadonlyArray<string>;
    rowCount?: number;
    acceptedSlots?: number;
    /** Unfilled candidate slots retained by deterministic T3 fallback. */
    fallbackSlots?: number;
    durationMs?: number;
}

export interface MockDataGeneratorRuntime {
    classifier?: SemanticClassifier;
    sft?: SftGenerator;
    candidateVerifier?: SftCandidateRelevanceVerifier;
    /**
     * Receive progress of a generation; a failing observer never affects generation.
     *
     * @param event the progress event
     */
    onProgress?(event: MockDataGenerationProgress): void;
}

/**
 * Stable code of a generation diagnostic, the contract callers match on; its message is English technical text. Codes
 * starting with `TEMPORAL_CONSTRAINT_` fail temporal validation.
 */
export type MockDataGeneratorDiagnosticCode =
    | 'CHILD_ROWS_FEWER_THAN_PARENTS'
    | 'CLASSIFIER_INFERENCE_FAILED'
    | 'CLASSIFIER_RUNTIME_UNAVAILABLE'
    | 'CONTAINED_ROWS_FEWER_THAN_CONTAINERS'
    | 'CURRENCY_METADATA_UNSUPPORTED'
    | 'MODEL_CACHE_UNAVAILABLE'
    | 'OPTION_LOCALE_UNSUPPORTED'
    | 'PROJECT_FILE_NAME_COLLISION'
    | 'ROW_COUNT_REDUCED_AUTHORED_DOMAIN'
    | 'ROW_COUNT_REDUCED_CONTAINER_LIMIT'
    | 'ROW_COUNT_REDUCED_RELATIONSHIP_SEARCH_LIMIT'
    | 'ROW_COUNT_REDUCED_ROW_LIMIT'
    | 'ROW_COUNT_REDUCED_UNSATISFIABLE_KEY_DOMAIN'
    | 'ROW_COUNT_REDUCED_UNSATISFIABLE_REFERENCE_DOMAIN'
    | 'ROW_COUNT_REDUCED_UNSATISFIABLE_RELATIONSHIP_CONSTRAINTS'
    | 'REALISM_VALUE_WITHHELD'
    | 'REFERENCED_CODE_LIST_UNSUPPORTED'
    | 'REFERENCED_VALUE_HELP_UNSUPPORTED'
    | 'REFERENCED_SERVICE_UNAVAILABLE'
    | 'SCHEMA_ENTITY_SET_SKIPPED'
    | 'SCHEMA_PROPERTY_OMITTED'
    | 'SEMANTIC_DERIVATION_UNAVAILABLE'
    | 'SEMANTIC_DOMAIN_CONFLICT'
    | 'SEMANTIC_DOMAIN_UNAVAILABLE'
    | 'SEMANTIC_PROVIDER_UNAVAILABLE'
    | 'SEMANTIC_ROLE_BEST_EFFORT'
    | 'SEMANTIC_ROLE_DOMAIN_CONFLICT'
    | 'SEMANTIC_TUPLE_CONTEXT_UNAVAILABLE'
    | 'SEMANTIC_TUPLE_MEMBERSHIP_INVALID'
    | 'SFT_ANSWER_CACHE_UNAVAILABLE'
    | 'SFT_BUDGET_EXHAUSTED'
    | 'SFT_CANDIDATE_RELEVANCE_UNVERIFIED'
    | 'SFT_CANDIDATE_VERIFIER_UNAVAILABLE'
    | 'SFT_INFERENCE_FAILED'
    | 'SFT_INFERENCE_TIMEOUT'
    | 'SFT_PARTIAL_FALLBACK'
    | 'SFT_RUNTIME_UNAVAILABLE'
    | 'SFT_SEMANTICS_UNVERIFIED'
    | 'SFT_SKIPPED_PROTOCOL_ARTIFACTS'
    | 'SUPPLIED_KEY_DUPLICATED'
    | 'SUPPLIED_REFERENCE_UNRESOLVED'
    | 'SYNTHETIC_COHERENCE_RULE_CONFIGURED'
    | 'SYNTHETIC_DATASET_USED'
    | 'SYNTHETIC_IBAN_JURISDICTION'
    | 'SYNTHETIC_REFERENCE_DOMAIN'
    | 'SYNTHETIC_SCENARIO_APPLIED'
    | 'SYNTHETIC_SCENARIO_SHADOWED'
    | 'SYNTHETIC_TEMPORAL_ASSUMPTION'
    | 'SYNTHETIC_TEMPORAL_ORDERING'
    | 'TEMPORAL_CONSTRAINT_INVALID'
    | 'TEMPORAL_CONSTRAINT_VIOLATION';

export interface MockDataGeneratorDiagnostic {
    code: MockDataGeneratorDiagnosticCode;
    severity: 'info' | 'warning' | 'error';
    message: string;
    target?: string;
}

export interface MockDataGeneratorCapabilities {
    mode: 'deterministic' | 'semantic' | 'hybrid';
    classifier: 'ready' | 'unavailable' | 'degraded';
    sft: 'ready' | 'unavailable' | 'degraded';
}

export interface MockDataGeneratorFingerprints {
    request: string;
    classifier?: string;
    sft?: string;
    relevance?: string;
}

export interface SftFieldStatistics {
    name: string;
    eligibleSlots: number;
    acceptedSlots: number;
    /** Rows whose candidate for this field failed its constraints or the placeholder checks. */
    invalidSlots?: number;
}

/**
 * How one resource's model attempt ended: `accepted` (every eligible slot has a model value, its own or one reused from
 * another row), `partial` (some do), `incomplete` (no row completed in time), `rejected` (no candidate passed
 * validation), `unverified` (the relevance check declined a candidate), or `timeout` / `failed`.
 */
export type SftResourceOutcome =
    'accepted' | 'partial' | 'incomplete' | 'rejected' | 'unverified' | 'timeout' | 'failed';

export interface SftAssignmentStatistics {
    resource: string;
    entity: string;
    rowCount: number;
    parsed: boolean;
    fields: ReadonlyArray<SftFieldStatistics>;
    outcome?: SftResourceOutcome;
    /** Rows for which the model returned no complete candidate. */
    rowsWithoutCandidate?: number;
}

/** A resource with fields for the model that was not attempted. */
export interface SftSkippedResource {
    resource: string;
    /** `budget`: the service budget could not fund another attempt; `circuit-open`: skipped after a runtime failure. */
    reason: 'budget' | 'circuit-open';
    rowCount: number;
    fields: ReadonlyArray<string>;
}

export interface SftGenerationStatistics {
    attempts: number;
    parsedResponses: number;
    eligibleSlots: number;
    acceptedSlots: number;
    /** Candidate value slots rejected across attempts; retries can make this exceed eligibleSlots. */
    rejectedSlots: number;
    /** Final eligible slots not filled by an accepted model value. */
    fallbackSlots: number;
    assignments: ReadonlyArray<SftAssignmentStatistics>;
    /** Resources with fields for the model that were left to the deterministic tiers without an attempt. */
    skippedResources?: ReadonlyArray<SftSkippedResource>;
}

export interface MockDataGeneratorStatistics {
    sft: SftGenerationStatistics;
}

/** Field decisions are counted once by detection source; provider binding is a separate subset. */
export interface MockDataGeneratorRoutingStatistics {
    totalFields: number;
    metadataAccepted: number;
    classifierAccepted: number;
    lexicalAccepted: number;
    /** Fields decided by the classifier's prototype head and filled from a concept bank. */
    conceptAccepted: number;
    abstained: number;
    providerBound: number;
    detectedButUnbound: number;
}

/**
 * Which tier wrote a generated cell. Counted per value slot (row times property), so the totals
 * answer how much of the published dataset each tier is responsible for.
 */
export const VALUE_TIER = {
    /** T0: rows the caller supplied, kept as they were. */
    authored: 'authored',
    /** T0: a value the schema itself enumerates: a declared enumeration, or either value of a boolean. */
    declared: 'declared',
    /** T1: a value bank selected by a recognised semantic role. */
    recognised: 'recognised',
    /** T2: a value proposed by the local language model and accepted. */
    model: 'model',
    /** T3: the typed floor, which respects the declared shape and cannot decline. */
    typed: 'typed',
    /** Foreign keys written by relational assignment rather than by a tier. */
    structural: 'structural'
} as const;

export type ValueTier = (typeof VALUE_TIER)[keyof typeof VALUE_TIER];

/**
 * Why cells ended on the typed floor; only `addressable` measures missing coverage, since generated `keys` have nothing
 * to recognise. `booleans` is kept for the API version 2 result shape and is always zero.
 */
export type MockDataGeneratorTypedFloorCauses = Readonly<{
    keys: number;
    booleans: number;
    protocol: number;
    addressable: number;
}>;

/** Generated value slots by writing tier; `slots` is the sum of all six counts. */
export type MockDataGeneratorTierStatistics = Readonly<Record<ValueTier, number>> & Readonly<{ slots: number }>;

export interface MockDataGeneratorResult {
    semanticRoles?: Readonly<Record<string, string>>;
    semanticPlanFingerprint?: string;
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    diagnostics: ReadonlyArray<MockDataGeneratorDiagnostic>;
    capabilities: MockDataGeneratorCapabilities;
    fingerprints: MockDataGeneratorFingerprints;
    statistics: MockDataGeneratorStatistics;
    routing?: MockDataGeneratorRoutingStatistics;
    tiers?: MockDataGeneratorTierStatistics;
    typedFloor?: MockDataGeneratorTypedFloorCauses;
    /**
     * Generated cells left empty because nothing could give them a meaningful value. `typedFloor` counts the cells the
     * typed floor abstained on, `realismGuard` the values it withheld, and `standardFallback` the empty string cells
     * filled last with the standard mock server's value or the matching value-help value.
     */
    abstentions?: Readonly<{ typedFloor: number; realismGuard: number; standardFallback: number }>;
    /**
     * The hard realism checks over the generated rows: their version, how many generated fields fail one, and whether
     * none does. Unlike `MockDataGeneratorInfo.realismReady`, this says whether this run's values passed.
     */
    realism?: Readonly<{ checksVersion: number; failingFields: number; passed: boolean }>;
    /**
     * Data files of referenced services that changed, such as a currency code list completed with the codes the
     * rows use. Each holds the existing rows first, unchanged, then the added ones.
     */
    referencedResources?: ReadonlyArray<MockDataReferencedResource>;
}

export interface MockDataGeneratorInspectionOptions {
    /** Include generated rows in the explicitly requested local report. */
    includeGeneratedValues?: boolean;
}

export interface MockDataSourceOwnershipInspection {
    resource: string;
    targetKind?: MockDataTarget['kind'];
    eligible: boolean;
    eligibilityReason: 'requested' | 'context-only';
    contributor: ExistingMockData['contributor'];
    initialRows: Readonly<{
        source: ExistingInitialRows['source'];
        present: boolean;
        rowCount: number;
        sha256?: string;
    }>;
}

export type MockDataGeneratorAbstentionReason =
    | 'no-candidate'
    | 'classifier-unknown'
    | 'below-threshold'
    | 'conflicting-candidates'
    | 'unsupported-role'
    | 'incompatible-type'
    | 'key-policy'
    | 'lexical-gate'
    | 'technical-field'
    | 'incompatible-facets'
    | 'unsupported-domain';

export interface MockDataGeneratorFieldDecisionInspection {
    resource: string;
    entity: string;
    property: string;
    primitiveType: string;
    isKey: boolean;
    rawTop: ReadonlyArray<Readonly<{ role: string; confidence: number }>>;
    /** Raw model decision, including abstentions, before metadata arbitration and provider binding. */
    classifierPrediction?: Readonly<{
        role: string;
        confidence: number;
        routeThreshold?: number;
        predictionSetSize?: number;
        predictionSet?: ReadonlyArray<string>;
    }>;
    /** Role accepted by arbitration, independent of whether a value provider can serve it. */
    detectedRole?: string;
    detectionSource?: SemanticClassification['source'];
    acceptedRole?: string;
    abstentionReason?: MockDataGeneratorAbstentionReason;
    providerState: 'available' | 'not-selected';
    providerRejectionReason?: MockDataGeneratorAbstentionReason;
    rejectedCandidates: ReadonlyArray<Readonly<{ role: string; confidence: number }>>;
    /**
     * Published cells of this property by the tier that wrote them: `modelCells` came from the
     * fine-tuned tier and the remaining cells from `tier`. Absent for resources that were not generated.
     */
    valueTier?: Readonly<{ tier: ValueTier; cells: number; modelCells: number }>;
    evidence: Readonly<{
        label?: string;
        description?: string;
        dataElement?: string;
        links?: Readonly<{
            text?: string;
            valueListCollection?: string;
            valueListMappings?: ReadonlyArray<Readonly<{ localProperty: string; valueListProperty: string }>>;
        }>;
        annotations: SemanticClassifierInput['annotations'];
        rawCandidate?: SemanticClassification;
        finalCandidate?: SemanticClassification;
    }>;
}

export interface MockDataGeneratorRelationshipInspection {
    name: string;
    fromResource: string;
    toResource: string;
    mappings: ReadonlyArray<Readonly<{ sourceProperty: string; targetProperty: string }>>;
    provenance: 'explicit' | 'inferred';
    confidence: number;
}

export interface MockDataGeneratorInvariantInspection {
    name: 'generated-result' | 'relationships' | 'semantic-formats' | 'semantic-domains' | 'temporal-ordering';
    passed: boolean;
    status?: 'passed' | 'failed' | 'unverified' | 'not-applicable';
}

export interface MockDataGeneratorInspectionV1 {
    version: 1;
    locale?: string;
    artifactIdentity?: Readonly<{
        classifier?: Readonly<{ fingerprint: string; inputFormat: 'v3' | 'unspecified' }>;
        sft?: Readonly<{ fingerprint: string }>;
    }>;
    syntheticInputs: Readonly<{
        dataset: Readonly<{ id: string; version: string; sha256: string }>;
        scenario?: Readonly<{ id: string; version: string; sha256: string }>;
    }>;
    executionMode: 'deterministic-inspection' | 'learned-inspection';
    coverage: Readonly<{
        eligibleFields: number;
        routedFields: number;
        formatValidatedFields: number;
        structuralOnlyFields: number;
        unsupportedFields: number;
    }>;
    pipeline: 'semantic-v2';
    hashes: Readonly<{ request: string; metadata: string }>;
    fingerprints: Readonly<Record<string, string>>;
    sourceOwnership: ReadonlyArray<MockDataSourceOwnershipInspection>;
    unsupportedSchemaElements: ReadonlyArray<Readonly<{ kind: string; path: string; reason: string }>>;
    fieldDecisions: ReadonlyArray<MockDataGeneratorFieldDecisionInspection>;
    relationships: ReadonlyArray<MockDataGeneratorRelationshipInspection>;
    generatorsUsed: ReadonlyArray<string>;
    generatedSummary: ReadonlyArray<Readonly<{ resource: string; rowCount: number; sha256: string }>>;
    generatedValues?: MockDataGeneratorResult['resources'];
    invariants: ReadonlyArray<MockDataGeneratorInvariantInspection>;
    diagnostics: MockDataGeneratorResult['diagnostics'];
    /** The generation's fine-tuned tier statistics, value slots by writing tier and typed-floor causes. */
    statistics?: MockDataGeneratorStatistics;
    tiers?: MockDataGeneratorTierStatistics;
    typedFloor?: MockDataGeneratorTypedFloorCauses;
    metrics: Readonly<{
        timingsMs: Readonly<Record<string, number>>;
        rssBytes: Readonly<{ before: number; after: number }>;
    }>;
}
