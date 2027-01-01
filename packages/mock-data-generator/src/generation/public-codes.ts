import { codeTexts } from '../schema/code-texts.js';
import type { SchemaGraph } from '../schema/graph.js';
import { semanticPropertyKey } from '../semantics/classifier.js';
import type { ConceptBank, SemanticClassification } from '../types.js';
import { readingOrder, WHOLE_BANK, type BankShare } from './concept-values.js';
import { propertyValueIsValid } from './constraints.js';
import { OPEN_ROLES } from '../semantics/role-registry.js';

/** The roles that leave open which code a field holds: the open ones, and a number of some kind. */
const UNSPECIFIC_ROLES: ReadonlySet<string> = new Set([...OPEN_ROLES, 'numeric_identifier']);

/**
 * The public codes every code of a service takes: a code whose text has a type with public codes, such as the airports,
 * is one of them. They come in the order the text reads its bank, also those whose text the text's column has to cut. A
 * code that says itself what it is (a business partner), or whose column rejects one of the codes, takes none, and
 * neither does a code whose text only may have the type.
 *
 * @param graph service schema
 * @param classifications planned decisions by `EntitySet.Property`
 * @param bankFor resolves a bank by its id
 * @param shares the share of its bank every field reads first
 * @param seed generation seed
 * @returns the codes, each once, by the `EntitySet.Property` of the code
 */
export function publicCodes(
    graph: SchemaGraph,
    classifications: ReadonlyMap<string, SemanticClassification>,
    bankFor: (id: string) => ConceptBank | undefined,
    shares: ReadonlyMap<string, BankShare>,
    seed: number
): ReadonlyMap<string, ReadonlyArray<string>> {
    const found = new Map<string, ReadonlyArray<string>>();
    for (const entity of graph.entities) {
        for (const { text, codes } of codeTexts(entity)) {
            const textKey = semanticPropertyKey(entity.entitySetName, text.name);
            const decision = classifications.get(textKey);
            const type = decision?.source === 'concept' && !decision.concept?.uncertain ? decision.concept : undefined;
            const bank = type && bankFor(type.id);
            const codeOf = bank?.codes;
            if (!bank || !codeOf) {
                continue;
            }
            const anyLength = { ...text, maxLength: undefined };
            const values = readingOrder(bank, anyLength, shares.get(textKey) ?? WHOLE_BANK, `${seed}:0`).flatMap(
                (value) => codeOf.get(value) ?? []
            );
            for (const code of codes) {
                const key = semanticPropertyKey(entity.entitySetName, code.name);
                const role = classifications.get(key)?.role ?? 'unknown';
                if (
                    UNSPECIFIC_ROLES.has(role) &&
                    code.primitiveType === 'string' &&
                    !code.enumValues &&
                    values.length > 0 &&
                    values.every((value) => propertyValueIsValid(code, value))
                ) {
                    found.set(key, values);
                }
            }
        }
    }
    return found;
}
