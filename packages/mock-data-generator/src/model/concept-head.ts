import type { ConceptBank, ConceptMatch } from '../types.js';
import type { ConceptValueBank } from '../semantics/bank-store.js';
import { isRecord, isSha256Hex } from '../guards.js';

/**
 * The classifier's prototype head (head B): shares the role head's encoder and assigns the nearest concept prototype
 * when similarity and margin clear its thresholds. Concept values come from the value-bank store (`concept:<id>`).
 */
export interface ConceptHead {
    readonly format: 'mockgen-concept-head';
    readonly version: 2;
    readonly dim: number;
    readonly encoderSha256: string;
    readonly tokenizerSha256: string;
    readonly serializerFingerprint: string;
    readonly thresholds: Readonly<{ similarity: number; margin: number }>;
    readonly concepts: ReadonlyArray<ConceptBank>;
    /** Row-major unit vectors, one per concept, `concepts.length * dim` values. */
    readonly prototypes: Float32Array;
}

export interface ConceptHeadContract {
    dim: number;
    encoderSha256: string;
    tokenizerSha256: string;
    serializerFingerprint: string;
}

/**
 * Require a value to be a plain object.
 *
 * @param value value to check
 * @param label name used in the error message
 * @returns the value as a record
 * @throws {TypeError} when the value is not an object
 */
export function record(value: unknown, label: string): Record<string, unknown> {
    if (!isRecord(value)) {
        throw new TypeError(`${label} must be an object`);
    }
    return value;
}

// `cohesion` is training provenance from the head builder; accepted but unused at runtime.
const CONCEPT_KEYS = new Set(['id', 'minimumSimilarity', 'cohesion']);

/**
 * Parse one concept entry and attach its value bank.
 *
 * @param value raw concept entry
 * @param index position of the entry, used in error messages
 * @param bankFor looks up the value bank of a concept id
 * @returns the frozen concept bank
 * @throws {TypeError} when the entry is malformed, carries values itself, has no value bank or has an invalid minimum similarity
 */
function parseConcept(
    value: unknown,
    index: number,
    bankFor: (id: string) => ConceptValueBank | undefined
): ConceptBank {
    const input = record(value, `concept ${index}`);
    const { id } = input;
    if (typeof id !== 'string' || id.length === 0) {
        throw new TypeError(`concept ${index} needs an id`);
    }
    const unexpected = Object.keys(input).filter((key) => !CONCEPT_KEYS.has(key));
    if (unexpected.length > 0) {
        throw new TypeError(
            `concept ${id} carries ${unexpected.join(', ')}; concept values belong in the value-bank store`
        );
    }
    const bank = bankFor(id);
    if (!bank) {
        throw new TypeError(`concept ${id} has no value bank concept:${id} in the value-bank store`);
    }
    const minimum = input.minimumSimilarity;
    if (minimum !== undefined && (typeof minimum !== 'number' || !(minimum > 0 && minimum <= 1))) {
        throw new TypeError(`concept ${id} has an invalid minimum similarity`);
    }
    return Object.freeze({
        id,
        name: bank.name,
        valueKind: bank.valueKind,
        types: bank.types,
        ...(bank.values ? { values: bank.values } : {}),
        ...(bank.pairs ? { pairs: bank.pairs } : {}),
        ...(bank.range ? { range: bank.range } : {}),
        ...(minimum === undefined ? {} : { minimumSimilarity: minimum })
    });
}

/**
 * Validate the similarity and margin thresholds of a concept head.
 *
 * @param value the parsed `thresholds` member
 * @returns a similarity in (0, 1] and a margin in [0, 1)
 */
function parseThresholds(value: unknown): { similarity: number; margin: number } {
    const { similarity, margin } = record(value, 'concept head thresholds');
    if (
        typeof similarity !== 'number' ||
        typeof margin !== 'number' ||
        !(similarity > 0 && similarity <= 1) ||
        !(margin >= 0 && margin < 1)
    ) {
        throw new TypeError('concept head thresholds are invalid');
    }
    return { similarity, margin };
}

/**
 * Decode the base64 little-endian float32 prototypes of a concept head.
 *
 * @param value the parsed `prototypes` member
 * @param length number of floats the concepts and dimension require
 * @returns the finite prototype values
 */
function parsePrototypes(value: unknown, length: number): Float32Array {
    if (typeof value !== 'string') {
        throw new TypeError('concept head prototypes must be base64 float32 data');
    }
    const bytes = Buffer.from(value, 'base64');
    if (bytes.length !== length * 4) {
        throw new TypeError('concept head prototypes do not match the concept count and dimension');
    }
    const prototypes = new Float32Array(length);
    for (let index = 0; index < prototypes.length; index++) {
        prototypes[index] = bytes.readFloatLE(index * 4);
    }
    if (prototypes.some((entry) => !Number.isFinite(entry))) {
        throw new TypeError('concept head prototypes contain non-finite values');
    }
    return prototypes;
}

/**
 * Require a head to be built for the classifier's encoder, tokenizer and serializer.
 *
 * @param input the parsed head
 * @param contract the classifier contract
 * @param label name of the head used in error messages
 * @throws {TypeError} when the head was built for another contract
 */
export function assertEncoderContract(
    input: Record<string, unknown>,
    contract: ConceptHeadContract,
    label: string
): void {
    if (input.dim !== contract.dim) {
        throw new TypeError(`${label} dimension does not match the classifier encoder`);
    }
    for (const [key, expected] of [
        ['encoderSha256', contract.encoderSha256],
        ['tokenizerSha256', contract.tokenizerSha256],
        ['serializerFingerprint', contract.serializerFingerprint]
    ] as const) {
        if (input[key] !== expected || (key !== 'serializerFingerprint' && !isSha256Hex(input[key]))) {
            throw new TypeError(`${label} ${key} does not match the classifier contract`);
        }
    }
}

/**
 * Validate a packaged prototype head against the encoder contract it must share with head A.
 *
 * @param value parsed JSON document
 * @param contract encoder, tokenizer and serializer the prototypes were computed with
 * @param bankFor the value bank of a concept id; every concept of the head must have one
 * @returns the validated head with each concept joined to its value bank
 */
export function parseConceptHead(
    value: unknown,
    contract: ConceptHeadContract,
    bankFor: (id: string) => ConceptValueBank | undefined
): ConceptHead {
    const input = record(value, 'concept head');
    if (input.format !== 'mockgen-concept-head') {
        throw new TypeError('unsupported concept head format');
    }
    if (input.version !== 2) {
        throw new TypeError('unsupported concept head version');
    }
    assertEncoderContract(input, contract, 'concept head');
    const { similarity, margin } = parseThresholds(input.thresholds);
    if (!Array.isArray(input.concepts) || input.concepts.length === 0) {
        throw new TypeError('concept head has no concepts');
    }
    const concepts = input.concepts.map((concept, index) => parseConcept(concept, index, bankFor));
    if (new Set(concepts.map((concept) => concept.id)).size !== concepts.length) {
        throw new TypeError('concept head contains duplicate concept ids');
    }
    const prototypes = parsePrototypes(input.prototypes, concepts.length * contract.dim);
    return Object.freeze({
        format: 'mockgen-concept-head',
        version: 2,
        dim: contract.dim,
        encoderSha256: contract.encoderSha256,
        tokenizerSha256: contract.tokenizerSha256,
        serializerFingerprint: contract.serializerFingerprint,
        thresholds: Object.freeze({ similarity, margin }),
        concepts: Object.freeze(concepts),
        prototypes
    });
}

const NUMERIC_TYPES = new Set(['int', 'decimal']);

/**
 * Whether a concept can fill a column of the given primitive type.
 *
 * @param concept concept to test
 * @param primitiveType the column primitive type
 * @returns true for a numeric concept on a numeric column or a text concept on a string column
 */
function typeCompatible(concept: ConceptBank, primitiveType: string): boolean {
    // Numeric ranges only fill numeric columns; string banks only fill text columns of a concept observed as text.
    if (concept.valueKind === 'number' || concept.valueKind === 'decimal') {
        return NUMERIC_TYPES.has(primitiveType);
    }
    return primitiveType === 'string' && concept.types.includes('string');
}

/**
 * The nearest type-compatible concept for a field vector, only when it clears the head's thresholds.
 *
 * @param head prototype head
 * @param vector encoder vector of the field (the same vector head A classifies)
 * @param primitiveType the field's primitive type
 * @returns the match, or undefined when the field is not confidently one concept
 */
export function matchConcept(
    head: ConceptHead,
    vector: ArrayLike<number>,
    primitiveType: string
): ConceptMatch | undefined {
    if (vector.length !== head.dim) {
        return undefined;
    }
    let norm = 0;
    for (let index = 0; index < vector.length; index++) {
        norm += vector[index] * vector[index];
    }
    norm = Math.sqrt(norm);
    // A vector holding NaN has a NaN norm and is rejected as well.
    if (norm <= 0 || Number.isNaN(norm)) {
        return undefined;
    }
    let best = -Infinity;
    let second = -Infinity;
    let bestIndex = -1;
    for (let concept = 0; concept < head.concepts.length; concept++) {
        if (!typeCompatible(head.concepts[concept], primitiveType)) {
            continue;
        }
        const offset = concept * head.dim;
        let dot = 0;
        for (let index = 0; index < head.dim; index++) {
            dot += head.prototypes[offset + index] * vector[index];
        }
        const similarity = dot / norm;
        if (similarity > best) {
            second = best;
            best = similarity;
            bestIndex = concept;
        } else if (similarity > second) {
            second = similarity;
        }
    }
    if (bestIndex < 0) {
        return undefined;
    }
    const margin = Number.isFinite(second) ? best - second : best;
    const concept = head.concepts[bestIndex];
    if (best < head.thresholds.similarity || margin < head.thresholds.margin) {
        return undefined;
    }
    if (best < (concept.minimumSimilarity ?? 0)) {
        return undefined;
    }
    return Object.freeze({ id: concept.id, similarity: Math.min(1, best), margin });
}
