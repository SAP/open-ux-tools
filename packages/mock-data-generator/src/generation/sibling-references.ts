import type { SchemaProperty } from '../schema/graph.js';
import { identifierTokens } from '../naming.js';
import { compareCodePoints } from '../ordering.js';

/** A reference of an entity to rows of a set: a foreign key, or a field with a value list. */
export interface SiblingReference {
    /** The fields that hold the reference. */
    fields: ReadonlyArray<SchemaProperty>;
    /** What it refers to: the set, or the value-help column. */
    target: string;
    /** Whether its rows are taken in their planned order, whatever its siblings refer to: a key, or a standard code. */
    fixed: boolean;
}

/**
 * Whether metadata makes one of two references a copy or variant of the other, such as a field and its copy for
 * editing: the name of one holds every word of the other's, or both carry one label.
 *
 * @param left the fields of the first reference
 * @param right the fields of the second reference
 * @returns true when both references should name the same row
 */
function areVariants(left: ReadonlyArray<SchemaProperty>, right: ReadonlyArray<SchemaProperty>): boolean {
    const wordsOf = (fields: ReadonlyArray<SchemaProperty>): string[] =>
        fields.flatMap(({ name }) => identifierTokens(name));
    const holds = (words: ReadonlyArray<string>, others: ReadonlyArray<string>): boolean =>
        others.every((word) => words.includes(word));
    const [first, second] = [wordsOf(left), wordsOf(right)];
    const sameLabels = left.length === right.length && left.every(({ label }, index) => label === right[index].label);
    return holds(first, second) || holds(second, first) || (sameLabels && left.some(({ label }) => Boolean(label)));
}

/**
 * How far each reference of an entity starts into the rows it refers to, so that several references to one set (a
 * departure and a destination, a creator and a changer) do not name the same row in every record. Variants of one
 * reference ({@link areVariants}) share an offset and so keep naming the same row, and so do fixed references: the
 * countries of the phone and the fax of one address agree.
 *
 * @param references the references of one entity
 * @returns the offset of each reference, in the order given; 0 for a fixed reference and for the first to a target
 */
export function siblingOffsets(references: ReadonlyArray<SiblingReference>): number[] {
    const nameOf = ({ fields }: SiblingReference): string => fields.map(({ name }) => name).join('\u0000');
    const ordered = [...references].sort(
        (left, right) => Number(right.fixed) - Number(left.fixed) || compareCodePoints(nameOf(left), nameOf(right))
    );
    const offsets = new Map<SiblingReference, number>();
    // The first of each group of variants, by target.
    const groups = new Map<string, SiblingReference[]>();
    for (const reference of ordered) {
        const known = groups.get(reference.target) ?? [];
        groups.set(reference.target, known);
        const variant = known.findIndex((other) => areVariants(other.fields, reference.fields));
        const position = variant === -1 ? known.push(reference) - 1 : variant;
        offsets.set(reference, reference.fixed ? 0 : position);
    }
    return references.map((reference) => offsets.get(reference) ?? 0);
}
