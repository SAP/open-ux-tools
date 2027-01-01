import { createEmbeddingSemanticClassifier } from '../../src/model/embedding-classifier.js';
import type { EmbeddingClassifierHead } from '../../src/model/embedding-classifier.js';
import { parseTextTypeHead } from '../../src/model/text-type-head.js';
import type { ConceptValueBank } from '../../src/semantics/bank-store.js';
import { FIELD_CONTEXT_SERIALIZER_FINGERPRINT, serializeFieldContextV3 } from '../../src/semantics/field-context.js';
import { packagedRoleRegistry } from '../../src/semantics/role-registry.js';
import type { FieldContextV3, SemanticClassification, SemanticClassifier } from '../../src/types.js';

const contract = {
    dim: 3,
    encoderSha256: 'a'.repeat(64),
    tokenizerSha256: 'b'.repeat(64),
    serializerFingerprint: FIELD_CONTEXT_SERIALIZER_FINGERPRINT
};

/** Sure of a country from 0.9 on; the first number of a vector speaks for it. */
const roleHead: EmbeddingClassifierHead = {
    model: 'sentence-transformers/all-MiniLM-L6-v2',
    ...contract,
    labels: ['unknown', 'country'],
    coef: [
        [0, 0, 0],
        [1, 0, 0]
    ],
    intercept: [0, 0],
    inputFormat: 'v3',
    maxWordPieceTokens: 64,
    registryFingerprint: packagedRoleRegistry().fingerprint,
    abstentionLabels: ['unknown'],
    roleCalibration: { country: 0.9 },
    familyCalibration: { location: 0.9 },
    calibration: {
        temperature: 1,
        routeConfidenceThreshold: 0.9,
        annotationOverrideThreshold: 0.95,
        conformalQuantile: 0.1,
        coverage: 0.9,
        ece: { before: 0.1, after: 0.05 },
        source: 'calibration-test'
    }
};

/** The second number of a vector speaks for a country, the third for a stage. */
const typeHead = parseTextTypeHead(
    {
        format: 'mockgen-text-type-head',
        version: 1,
        ...contract,
        certainty: 0.75,
        labels: ['role:country', 'stage', 'code', 'unknown'],
        roles: { stage: [] },
        hidden: {
            weights: [
                [1, 0, 0],
                [0, 1, 0],
                [0, 0, 1]
            ],
            bias: [0, 0, 0]
        },
        coef: [
            [0, 1, 0],
            [0, 0, 1],
            [0, 0, 0],
            [0, 0, 0]
        ],
        intercept: [0, 0, 0, 0]
    },
    contract,
    (id): ConceptValueBank => ({
        kind: 'concept',
        id,
        name: id,
        label: id,
        valueKind: 'name',
        types: ['string'],
        values: ['Open', 'Closed']
    })
);

/**
 * A classifier of both heads.
 *
 * @param vectorOf the vector of a field text
 * @returns the classifier and the texts it embedded
 */
function classifierOf(vectorOf: (text: string) => number[]): { classifier: SemanticClassifier; embedded: string[] } {
    const embedded: string[] = [];
    const classifier = createEmbeddingSemanticClassifier({
        fingerprint: 'classifier-head-and-encoder-sha256',
        embedder: {
            embed: async (texts) => {
                embedded.push(...texts);
                return texts.map(vectorOf);
            }
        },
        head: roleHead,
        textTypeHead: typeHead,
        serializeV3Input: serializeFieldContextV3,
        v3Roles: packagedRoleRegistry().roles,
        v3SerializerFingerprint: FIELD_CONTEXT_SERIALIZER_FINGERPRINT,
        v3RegistryFingerprint: packagedRoleRegistry().fingerprint
    });
    return { classifier, embedded };
}

const classify = async (
    classifier: SemanticClassifier,
    propertyName: string,
    entityName: string
): Promise<SemanticClassification> => {
    const context: FieldContextV3 = {
        inputFormat: 'v3',
        entityName,
        propertyName,
        primitiveType: 'string',
        nullable: true,
        isKey: false,
        facets: {},
        annotations: [],
        linkedMetadataPaths: [],
        relationshipParticipation: [],
        neighbors: []
    };
    return classifier.classify(context, new AbortController().signal);
};

const isAccepted = ({ confidence, routeThreshold }: SemanticClassification): boolean =>
    confidence >= (routeThreshold ?? 1);

describe.each([
    ['logistics', 'Origin', 'Shipment'],
    ['health', 'Residence', 'Patient'],
    ['banking', 'Domicile', 'Account'],
    ['meaningless', 'Qx', 'Zr']
])('the role head and the text-type head together (%s)', (_domain, propertyName, entityName) => {
    it('settle a role that both name, though the role head alone is not certain enough', async () => {
        // Given a role head that finds a country likely, and a type head that agrees, doubts or says something else
        const roleOf = async (type: number[]): Promise<SemanticClassification> =>
            classify(classifierOf(() => [1, ...type]).classifier, propertyName, entityName);
        // Then only the certain agreement settles the role
        const agreed = await roleOf([9, 0]);
        expect(agreed.role).toBe('country');
        expect(isAccepted(agreed)).toBe(true);
        expect(isAccepted(await roleOf([0.5, 0]))).toBe(false);
        const other = await roleOf([0, 9]);
        expect(isAccepted(other)).toBe(false);
        expect(other.concept).toMatchObject({ id: 'stage' });
    });

    it('read a field with and without its entity, and embed a field name once', async () => {
        // Given an entity whose name alone suggests a stage
        const { classifier, embedded } = classifierOf((text) => (text.includes(' in ') ? [0, 0, 5] : [0, 5, 0]));
        // When the field is classified in two entities
        const [first, second] = [
            await classify(classifier, propertyName, entityName),
            await classify(classifier, propertyName, `${entityName}Archive`)
        ];
        // Then the entity's word does not make the type certain
        expect(first.concept).toMatchObject({ id: 'stage', uncertain: true });
        expect(second.concept).toEqual(first.concept);
        // And the field on its own is embedded once
        expect(embedded.filter((text) => !text.includes(' in '))).toHaveLength(1);
        expect(embedded).toHaveLength(3);
    });
});
