import type { SchemaGraph } from '../schema/graph.js';
import type {
    ConceptMatch,
    FieldContextV3,
    MockDataGeneratorDiagnostic,
    SemanticClassification,
    SemanticClassifier
} from '../types.js';
import { createFieldContextV3 } from './field-context.js';
import { DEFAULT_CLASSIFIER_BATCH_SIZE, MAX_CLASSIFIER_BATCH_SIZE } from '../limits.js';
import { errorMessage } from '../guards.js';

interface ClassifierRunResult {
    classifications: ReadonlyMap<string, SemanticClassification>;
    diagnostics: ReadonlyArray<MockDataGeneratorDiagnostic>;
    degraded: boolean;
}

interface ClassifierRunOptions {
    batchSize?: number;
}

/**
 * Stable key used to join a semantic decision to a schema property.
 *
 * @param entitySetName the entity set name
 * @param propertyName the property name
 * @returns the key `<entity set>.<property>`
 */
export function semanticPropertyKey(entitySetName: string, propertyName: string): string {
    return `${entitySetName}.${propertyName}`;
}

/** The text type of fields that hold a code or number no bank has values for; they get a code in the form of the field. */
export const CODE_TYPE = 'code';

/**
 * The decision of a field that takes its values from the bank of a concept instead of a role.
 *
 * @param concept the concept the classifier matched
 * @param abstentionReason why the field has no role
 * @returns the decision; a best effort when the concept is uncertain
 */
export function conceptDecision(
    concept: ConceptMatch,
    abstentionReason?: SemanticClassification['abstentionReason']
): SemanticClassification {
    return Object.freeze({
        role: 'unknown',
        confidence: concept.similarity,
        source: 'concept',
        concept,
        ...(concept.uncertain ? { bestEffort: true, ...(abstentionReason ? { abstentionReason } : {}) } : {})
    });
}

/**
 * The decision of a string field known to hold a code, though not of which kind.
 *
 * @param confidence how sure the evidence is
 * @param abstentionReason why the field has no role
 * @returns the decision
 */
export function codeDecision(
    confidence: number,
    abstentionReason: NonNullable<SemanticClassification['abstentionReason']>
): SemanticClassification {
    return Object.freeze({
        ...conceptDecision({ id: CODE_TYPE, similarity: confidence, margin: 0 }),
        abstentionReason
    });
}

/**
 * Whether a decision says that the field holds a code, though not of which kind.
 *
 * @param decision the field's decision
 * @returns true for a code without a bank
 */
export function decidesCode(decision: SemanticClassification | undefined): boolean {
    return decision?.source === 'concept' && decision.concept?.id === CODE_TYPE;
}

/**
 * Whether a classifier result has a role, a confidence in [0, 1], a finite route threshold if any and a known source.
 *
 * @param result the classifier's result
 * @returns true for a well-formed result
 */
function validClassification(result: SemanticClassification): boolean {
    return (
        typeof result.role === 'string' &&
        result.role.length > 0 &&
        Number.isFinite(result.confidence) &&
        result.confidence >= 0 &&
        result.confidence <= 1 &&
        (result.routeThreshold === undefined || Number.isFinite(result.routeThreshold)) &&
        ['classifier', 'metadata', 'lexical-fallback', 'concept', 'unknown'].includes(result.source)
    );
}

/**
 * The warning for a field the classifier could not classify, carrying the classifier's error as its cause.
 *
 * @param target the field, as `EntitySet.Property`
 * @param error the classifier's failure
 * @returns the diagnostic
 */
function failureDiagnostic(target: string, error: unknown): MockDataGeneratorDiagnostic {
    return Object.freeze({
        code: 'CLASSIFIER_INFERENCE_FAILED',
        severity: 'warning' as const,
        message: `Semantic classification failed; lower generation tiers remain active. Cause: ${errorMessage(error)}`,
        target
    });
}

/** One property to classify, keyed as `EntitySet.Property`. */
interface ClassifierEntry {
    target: string;
    input: FieldContextV3;
}

/** What classifying a batch of properties needs from its run. */
interface BatchClassificationContext {
    classifyBatch: NonNullable<SemanticClassifier['classifyBatch']>;
    /** Classifies one property, recording its classification or failure diagnostic. */
    classifyOne: (entry: ClassifierEntry) => Promise<void>;
    classifications: Map<string, SemanticClassification>;
    signal: AbortSignal;
}

/**
 * Classify a batch of properties in one call; a failed or invalid batch falls back to classifying each field alone.
 *
 * @param batch the properties
 * @param context the batch classifier and the run's results
 */
async function classifyEntryBatch(
    batch: ReadonlyArray<ClassifierEntry>,
    context: BatchClassificationContext
): Promise<void> {
    const { signal, classifications } = context;
    try {
        const results = await context.classifyBatch(
            batch.map(({ input }) => input),
            signal
        );
        signal.throwIfAborted();
        if (results.length !== batch.length || results.some((result) => !validClassification(result))) {
            throw new TypeError('Invalid semantic classification batch');
        }
        results.forEach((result, index) => classifications.set(batch[index].target, Object.freeze({ ...result })));
    } catch {
        signal.throwIfAborted();
        for (const entry of batch) {
            await context.classifyOne(entry); // NOSONAR: sequential, one inference session
        }
    }
}

/**
 * Classify every property exactly once for one immutable schema snapshot.
 *
 * @param graph the schema graph
 * @param classifier the classifier to ask for each field
 * @param signal cancels the run
 * @param options classification options, such as the batch size
 * @returns the classifications by field key, the diagnostics of failed fields and whether any field failed
 */
export async function classifySchema(
    graph: SchemaGraph,
    classifier: SemanticClassifier,
    signal: AbortSignal,
    options: ClassifierRunOptions = {}
): Promise<ClassifierRunResult> {
    const classifications = new Map<string, SemanticClassification>();
    const diagnostics: MockDataGeneratorDiagnostic[] = [];
    const entries = graph.entities.flatMap((entity) =>
        entity.properties.map((property) => ({
            target: semanticPropertyKey(entity.entitySetName, property.name),
            input: createFieldContextV3(graph, entity, property)
        }))
    );
    const classifyOne = async ({ target, input }: ClassifierEntry): Promise<void> => {
        signal.throwIfAborted();
        try {
            const result = await classifier.classify(input, signal);
            signal.throwIfAborted();
            if (!validClassification(result)) {
                throw new TypeError('Invalid semantic classification');
            }
            classifications.set(target, Object.freeze({ ...result }));
        } catch (error) {
            signal.throwIfAborted();
            diagnostics.push(failureDiagnostic(target, error));
        }
    };
    const batchSize = options.batchSize ?? DEFAULT_CLASSIFIER_BATCH_SIZE;
    if (!Number.isSafeInteger(batchSize) || batchSize < 1 || batchSize > MAX_CLASSIFIER_BATCH_SIZE) {
        throw new TypeError(`Classifier batch size must be an integer between 1 and ${MAX_CLASSIFIER_BATCH_SIZE}`);
    }
    const classifyBatch = classifier.classifyBatch;
    if (classifyBatch) {
        const context: BatchClassificationContext = {
            classifyBatch: (inputs, batchSignal) => classifyBatch.call(classifier, inputs, batchSignal),
            classifyOne,
            classifications,
            signal
        };
        for (let offset = 0; offset < entries.length; offset += batchSize) {
            signal.throwIfAborted();
            // One inference session classifies the batches in order, checking for cancellation between them.
            await classifyEntryBatch(entries.slice(offset, offset + batchSize), context); // NOSONAR
        }
    } else {
        for (const entry of entries) {
            await classifyOne(entry); // NOSONAR: sequential, one inference session
        }
    }
    return Object.freeze({
        classifications,
        diagnostics: Object.freeze(diagnostics),
        degraded: diagnostics.length > 0
    });
}
