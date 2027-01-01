import type { ConceptBank, ConceptMatch, SemanticClassification } from '../types.js';
import type { ConceptValueBank } from '../semantics/bank-store.js';
import { CODE_TYPE } from '../semantics/classifier.js';
import { semanticRoleDefinition } from '../semantics/role-registry.js';
import { assertEncoderContract, record, type ConceptHeadContract } from './concept-head.js';
import { denseLayer, headScores, probabilities, type DenseLayer, type HeadLayers } from './dense-layer.js';

/**
 * The classifier's text-type head: shares the role head's encoder and names the bank a text field takes its values
 * from. Trained on synthetic field contexts of every type, of codes no bank has values for (label `code`), and of
 * technical values and names without meaning (label `unknown`). Kinds of values a role writes have labels of their own.
 */
export interface TextTypeHead {
    readonly dim: number;
    /** Probability from which the head is certain. */
    readonly certainty: number;
    /** The bank types the head names, one per label other than `code` and `unknown`. */
    readonly types: ReadonlyArray<ConceptBank>;
    readonly labels: ReadonlyArray<string>;
    /** The roles that write the same kind of value as a type, by type. A generic type (any name, any text) has no entry. */
    readonly roles: ReadonlyMap<string, ReadonlyArray<string>>;
    readonly layers: HeadLayers;
}

/** What the role head says of a field. */
type RoleDecision = Pick<SemanticClassification, 'role' | 'confidence'>;

const NO_TYPE = 'unknown';

/** Start of the labels for kinds of values a role writes, such as `role:country`: they are left to the roles. */
const ROLE_LABEL_PREFIX = 'role:';
/** How many types a match names for a field that its best one cannot fill. */
const MAX_ALTERNATIVES = 4;

/**
 * Whether a label says where a field's values come from: a bank, or the code shape.
 *
 * @param label a label of the head
 * @returns false for fields no type fits and for kinds of values a role writes
 */
function namesBank(label: string): boolean {
    return label !== NO_TYPE && !label.startsWith(ROLE_LABEL_PREFIX);
}

/**
 * Validate one layer of the head.
 *
 * @param weights the parsed weights, one row per output
 * @param bias the parsed biases, one per output
 * @param inputs number of inputs each row must cover
 * @param label name of the layer used in error messages
 * @returns the layer
 * @throws {TypeError} when a dimension does not fit or a number is not finite
 */
function parseLayer(weights: unknown, bias: unknown, inputs: number, label: string): DenseLayer {
    const numbers = (value: unknown): value is number[] => Array.isArray(value) && value.every(Number.isFinite);
    if (
        !numbers(bias) ||
        bias.length === 0 ||
        !Array.isArray(weights) ||
        weights.length !== bias.length ||
        !weights.every((row): row is number[] => numbers(row) && row.length === inputs)
    ) {
        throw new TypeError(`text-type head ${label} layer is invalid`);
    }
    return denseLayer(weights, bias);
}

/**
 * Validate the roles that write the same kind of value as a type.
 *
 * @param value the parsed `roles` member
 * @param labels the labels of the head
 * @returns the roles by type
 * @throws {TypeError} when a key is no label or a role is not in the registry
 */
function parseRoles(value: unknown, labels: ReadonlyArray<string>): TextTypeHead['roles'] {
    const isRole = (role: unknown): role is string =>
        typeof role === 'string' && semanticRoleDefinition(role) !== undefined;
    return new Map(
        Object.entries(record(value, 'text-type head roles')).map(([type, roles]) => {
            if (!labels.includes(type) || !Array.isArray(roles) || !roles.every(isRole)) {
                throw new TypeError(`text-type head roles of ${type} are invalid`);
            }
            return [type, Object.freeze([...roles])];
        })
    );
}

/**
 * Validate a packaged text-type head against the encoder contract it must share with the role head.
 *
 * @param value parsed JSON document
 * @param contract encoder, tokenizer and serializer the head was trained with
 * @param bankFor the value bank of a type id; every type must have one with values
 * @returns the validated head with each type joined to its value bank
 * @throws {TypeError} when the document, its contract or a bank does not fit
 */
export function parseTextTypeHead(
    value: unknown,
    contract: ConceptHeadContract,
    bankFor: (id: string) => ConceptValueBank | undefined
): TextTypeHead {
    const input = record(value, 'text-type head');
    if (input.format !== 'mockgen-text-type-head' || input.version !== 1) {
        throw new TypeError('unsupported text-type head format');
    }
    assertEncoderContract(input, contract, 'text-type head');
    const { labels, certainty } = input;
    if (typeof certainty !== 'number' || !(certainty > 0 && certainty <= 1)) {
        throw new TypeError('text-type head certainty is invalid');
    }
    if (
        !Array.isArray(labels) ||
        !labels.every((label): label is string => typeof label === 'string') ||
        new Set(labels).size !== labels.length ||
        !labels.includes(NO_TYPE) ||
        !labels.includes(CODE_TYPE)
    ) {
        throw new TypeError(`text-type head labels must be distinct names with ${NO_TYPE} and ${CODE_TYPE}`);
    }
    const types = labels
        .filter((label) => namesBank(label) && label !== CODE_TYPE)
        .map((id) => {
            const bank = bankFor(id);
            if (!bank?.values?.length) {
                throw new TypeError(`text type ${id} has no bank with values`);
            }
            return Object.freeze({
                id,
                name: bank.name,
                valueKind: bank.valueKind,
                types: bank.types,
                values: bank.values,
                ...(bank.codes ? { codes: bank.codes } : {})
            });
        });
    const hiddenInput = record(input.hidden, 'text-type head hidden layer');
    const hidden = parseLayer(hiddenInput.weights, hiddenInput.bias, contract.dim, 'hidden');
    const output = parseLayer(input.coef, input.intercept, hidden.bias.length, 'output');
    if (output.bias.length !== labels.length) {
        throw new TypeError('text-type head output layer does not match its labels');
    }
    return Object.freeze({
        dim: contract.dim,
        certainty,
        types: Object.freeze(types),
        labels: Object.freeze([...labels]),
        roles: parseRoles(input.roles, labels),
        layers: { hidden, output }
    });
}

/**
 * Whether a bank holds names or texts rather than codes, identifiers or numbers.
 *
 * @param bank the bank
 * @param bank.valueKind what its values are
 * @returns true for a bank of words
 */
export function holdsNames({ valueKind }: Pick<ConceptBank, 'valueKind'>): boolean {
    return valueKind === 'name' || valueKind === 'text';
}

/**
 * The types the role head leaves a text field to: any type; types of names or texts for a role that says the field holds
 * a text without saying of what; and for a certain role no text field can have, such as a truth value, the types that
 * write the same kind of value as text.
 *
 * @param head text-type head
 * @param decision the role the role head decided, if any, and how sure it is
 * @returns the ids of the types, or undefined when any type is suitable
 */
function typesOfRole(head: TextTypeHead, decision: RoleDecision | undefined): ReadonlySet<string> | undefined {
    const definition = decision && semanticRoleDefinition(decision.role);
    if (decision === undefined || definition === undefined) {
        return undefined;
    }
    if (definition.family === 'narrative') {
        return new Set(head.types.filter(holdsNames).map(({ id }) => id));
    }
    if (definition.compatiblePrimitiveTypes.includes('string') || decision.confidence < head.certainty) {
        return undefined;
    }
    const sameKind = [...head.roles].filter(([, roles]) => roles.includes(decision.role)).map(([id]) => id);
    return sameKind.length === 0 ? undefined : new Set(sameKind);
}

/**
 * The bank type of a text field: the likeliest one, unless the head is certain that the field holds nothing a bank has.
 * A likely value beats a placeholder, so a type below the certainty is a best effort.
 *
 * @param head text-type head
 * @param vector encoder vector of the field (the same vector the role head classifies)
 * @param decision the role the role head decided and how sure it is; it can limit the types (see {@link typesOfRole}),
 * unless it is uncertain and the head is certain of a specific type
 * @param nameVector encoder vector of the field without its entity, which weighs as much: a word of the entity name that
 * suggests a type then needs the support of the field's own words
 * @returns the type, marked uncertain below the certainty, or undefined when the field is left to the roles or the model
 */
export function matchTextType(
    head: TextTypeHead,
    vector: Float64Array,
    decision?: RoleDecision,
    nameVector?: Float64Array
): ConceptMatch | undefined {
    if (vector.length !== head.dim || (nameVector && nameVector.length !== head.dim)) {
        return undefined;
    }
    const ranked = rankedLabels(head, vector, nameVector);
    // An uncertain role does not overrule a specific type the head is certain of.
    const isOutweighed =
        decision !== undefined &&
        decision.confidence < head.certainty &&
        head.roles.has(ranked[0].id) &&
        isCertain(head, ranked[0]);
    const limited = isOutweighed ? undefined : typesOfRole(head, decision);
    const isSuitable = ({ id }: { id: string }): boolean => (limited ? limited.has(id) : namesBank(id));
    // A vector holding NaN has NaN probabilities, which pass no comparison.
    if (!(ranked[0].probability >= 0) || (!limited && !isSuitable(ranked[0]) && isCertain(head, ranked[0]))) {
        return undefined;
    }
    const [best, second] = ranked.filter(isSuitable);
    if (best === undefined) {
        return undefined;
    }
    const roles = head.roles.get(best.id);
    const isRoleCertain =
        decision !== undefined && roles?.includes(decision.role) === true && decision.confidence >= head.certainty;
    const inContext = rankedLabels(head, vector).filter(isSuitable);
    const alternatives = isCertain(head, inContext[0])
        ? []
        : inContext.slice(0, MAX_ALTERNATIVES).map(({ id, probability }) => {
              const others = head.roles.get(id);
              return Object.freeze({ id, similarity: probability, ...(others ? { roles: others } : {}) });
          });
    return Object.freeze({
        id: best.id,
        similarity: best.probability,
        margin: best.probability - (second?.probability ?? 0),
        ...(roles ? { roles } : {}),
        ...(isRoleCertain || isCertain(head, best) ? {} : { uncertain: true as const }),
        ...(alternatives.length > 0 ? { alternatives: Object.freeze(alternatives) } : {})
    });
}

/**
 * The labels of the head for a field, the likeliest first.
 *
 * @param head text-type head
 * @param vector encoder vector of the field
 * @param nameVector encoder vector of the field without its entity, which weighs as much
 * @returns the labels with their probabilities
 */
function rankedLabels(
    head: TextTypeHead,
    vector: Float64Array,
    nameVector: Float64Array = vector
): Array<{ id: string; probability: number }> {
    const scores = headScores(head.layers, vector);
    const nameScores = nameVector === vector ? scores : headScores(head.layers, nameVector);
    return probabilities(Array.from(scores, (score, label) => (score + nameScores[label]) / 2))
        .map((probability, index) => ({ id: head.labels[index], probability }))
        .sort((left, right) => right.probability - left.probability);
}

/**
 * Whether the head is certain that a field holds the kind of values its role writes, such as a region. Two heads that
 * name the same role settle a field the role head alone is not certain enough about.
 *
 * @param head text-type head
 * @param vector encoder vector of the field
 * @param decision the role the role head decided
 * @param nameVector encoder vector of the field without its entity
 * @returns true when both heads name the role
 */
export function confirmsRole(
    head: TextTypeHead,
    vector: Float64Array,
    decision: RoleDecision,
    nameVector?: Float64Array
): boolean {
    if (vector.length !== head.dim || (nameVector && nameVector.length !== head.dim)) {
        return false;
    }
    const [best] = rankedLabels(head, vector, nameVector);
    return best.id === `${ROLE_LABEL_PREFIX}${decision.role}` && isCertain(head, best);
}

/**
 * Whether the head is certain of a label.
 *
 * @param head text-type head
 * @param ranked the label with its probability
 * @param ranked.probability the probability
 * @returns true from the head's certainty on
 */
function isCertain(head: TextTypeHead, { probability }: { probability: number }): boolean {
    return probability >= head.certainty;
}
