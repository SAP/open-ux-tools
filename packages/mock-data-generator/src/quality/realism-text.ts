import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import { semanticRules } from '../semantics/rule-store.js';
import { standardFallbackTest } from '../spec/standard-mockserver.js';
import type { JsonValue, MockDataRow } from '../types.js';
import { phrase, serviceIdentifiers, serviceNamePhrases, subjectWords, textWords } from './field-words.js';
import { isCountryKey } from './realism-geography.js';
import { generatedRows, OutcomeCollector, REALISM_CHECK } from './realism-types.js';
import type { CheckOutcome, RealismInput } from './realism-types.js';

/** A text that ends in a separate number: the stem and the number. */
const NUMBERED = /^(.*\S)\s+(\d+)$/u;
/**
 * The checks' vocabulary and thresholds.
 *
 * @returns the rule store's `realismChecks`
 */
const rules = (): ReturnType<typeof semanticRules>['realismChecks'] => semanticRules().realismChecks;

/**
 * The non-empty string values the generator chose. Enumeration members (the service's own domain) and standard
 * mock server fallback values (nothing knew the field) are skipped; the fallback is counted on its own.
 *
 * @param graph service schema
 * @param property schema property
 * @param values the column
 * @returns the strings to check
 */
function chosenStrings(
    graph: SchemaGraph,
    property: SchemaProperty,
    values: ReadonlyArray<JsonValue | undefined>
): string[] {
    const members = new Set((property.enumValues ?? []).map(String));
    const isFallback = standardFallbackTest(graph);
    return values.filter(
        (value): value is string =>
            typeof value === 'string' && value !== '' && !members.has(value) && !isFallback(value)
    );
}

/**
 * The prefixes a column follows with the years of editions (`Incoterms 2010`, `Incoterms 2020`): four-digit years that
 * do not follow one another as a counter's numbers do (`Order 2001`, `Order 2002`, `Order 2003`).
 *
 * @param numbered the column's values split into prefix and number
 * @returns the prefixes whose numbers are years
 */
export function editionStems(numbered: ReadonlyArray<RegExpExecArray | null>): Set<string> {
    const years = new Map<string, Set<number>>();
    for (const match of numbered) {
        if (match) {
            years.set(
                match[1],
                (years.get(match[1]) ?? new Set()).add(/^(?:19|20)\d{2}$/u.test(match[2]) ? +match[2] : NaN)
            );
        }
    }
    const counts = (found: ReadonlySet<number>): boolean =>
        found.size >= rules().minimumCountedNumbers && Math.max(...found) - Math.min(...found) === found.size - 1;
    return new Set([...years].filter(([, found]) => !found.has(NaN) && !counts(found)).map(([stem]) => stem));
}

/**
 * The prefixes a column follows with several different numbers (`No 1`, `No 2`, `No 3`).
 *
 * @param numbered the column's values split into prefix and number
 * @returns the counted prefixes
 */
function countedStems(numbered: ReadonlyArray<RegExpExecArray | null>): Set<string> {
    const numbers = new Map<string, Set<string>>();
    for (const match of numbered) {
        if (match && /\p{L}/u.test(match[1])) {
            numbers.set(match[1], (numbers.get(match[1]) ?? new Set()).add(match[2]));
        }
    }
    return new Set(
        [...numbers].filter(([, found]) => found.size >= rules().minimumCountedNumbers).map(([stem]) => stem)
    );
}

/**
 * Which values are placeholders: a multi-word service name plus a number (`Unit Price 1`), or a service name the
 * column counts up (`Remark 1`, `Remark 2`). A counted prefix that names nothing in the service is data, and so is the
 * year of an edition ({@link editionStems}).
 *
 * @param names the service's name phrases ({@link serviceNamePhrases})
 * @param values the column's string values
 * @returns per value, whether it is a placeholder
 */
export function placeholderFlags(names: ReadonlySet<string>, values: ReadonlyArray<string>): boolean[] {
    const numbered = values.map((value) => NUMBERED.exec(value));
    const counted = countedStems(numbered);
    const editions = editionStems(numbered);
    return numbered.map((match) => {
        const stem = match?.[1] ?? '';
        return (
            names.has(phrase(stem)) &&
            !editions.has(stem) &&
            (counted.has(stem) || textWords(stem).length >= rules().minimumEchoedWords)
        );
    });
}

/**
 * Text values that are placeholders ({@link placeholderFlags}).
 *
 * @param input check input
 * @returns findings per field
 */
export function checkPlaceholders(input: RealismInput): CheckOutcome {
    const collector = new OutcomeCollector(REALISM_CHECK.placeholder);
    const names = serviceNamePhrases(input.graph);
    for (const entity of input.graph.entities) {
        const rows = generatedRows(input, entity.entitySetName);
        for (const property of entity.properties.filter(({ primitiveType }) => primitiveType === 'string')) {
            const values = chosenStrings(
                input.graph,
                property,
                rows.map((row) => row[property.name])
            );
            const flags = placeholderFlags(names, values);
            collector.field({
                entitySet: entity.entitySetName,
                property: property.name,
                checked: values.length,
                failing: values.filter((_value, index) => flags[index])
            });
        }
    }
    return collector.outcome();
}

/**
 * Whether a multi-word value is the exact name of something in the service or the name or label of a property.
 *
 * @param graph service schema
 * @returns the test
 */
export function nameLeakTest(graph: SchemaGraph): (value: string) => boolean {
    const identifiers = serviceIdentifiers(graph);
    const labels = new Set(
        graph.entities.flatMap((entity) =>
            entity.properties.flatMap(({ name, label }) => [phrase(name), label ? phrase(label) : ''])
        )
    );
    return (value) =>
        textWords(value).length >= rules().minimumSharedWords && (identifiers.has(value) || labels.has(phrase(value)));
}

/**
 * Values that leak a service name ({@link nameLeakTest}).
 *
 * @param input check input
 * @returns findings per field
 */
export function checkNameLeaks(input: RealismInput): CheckOutcome {
    const collector = new OutcomeCollector(REALISM_CHECK.nameLeak);
    const leaks = nameLeakTest(input.graph);
    for (const entity of input.graph.entities) {
        const rows = generatedRows(input, entity.entitySetName);
        for (const property of entity.properties.filter(({ primitiveType }) => primitiveType === 'string')) {
            const values = chosenStrings(
                input.graph,
                property,
                rows.map((row) => row[property.name])
            );
            collector.field({
                entitySet: entity.entitySetName,
                property: property.name,
                checked: values.length,
                failing: values.filter(leaks)
            });
        }
    }
    return collector.outcome();
}

interface TextField {
    entitySet: string;
    property: SchemaProperty;
    subject: Set<string>;
    rows: ReadonlyArray<MockDataRow>;
    anchors: ReadonlyArray<TextAnchor>;
    values: string[];
    texts: Set<string>;
}

/** A column of a row that says which record a text field of the row describes. */
interface TextAnchor {
    column: string;
    /** The key columns it stands for, as `entitySet.property`, or {@link COUNTRY}. */
    standsFor: ReadonlySet<string>;
}

/** What a country column stands for: a country is the same record in every entity set. */
const COUNTRY = 'country';

/**
 * The columns that say which record a text field describes: the code whose declared text it is, the code whose value
 * list writes it, and the country of the row, which a place name or postal code belongs to.
 *
 * @param input check input
 * @param entity the field's entity
 * @param field the text field
 * @returns the columns with what they stand for
 */
function textAnchors(input: RealismInput, entity: SchemaEntity, field: SchemaProperty): TextAnchor[] {
    const { graph, geography } = input;
    const others = entity.properties.filter(({ name }) => name !== field.name);
    const codes = others.filter(
        ({ links }) =>
            links?.text === field.name ||
            links?.valueListMappings?.some(({ localProperty }) => localProperty === field.name)
    );
    const anchors = codes.map(({ name, links }) => {
        const listed = (links?.valueListMappings ?? [])
            .filter(({ localProperty }) => localProperty === name)
            .map(({ valueListProperty }) => `${links?.valueListCollection}.${valueListProperty}`);
        const referenced = graph.relationships
            .filter(({ fromEntitySet }) => fromEntitySet === entity.entitySetName)
            .flatMap(({ toEntitySet, mappings }) =>
                mappings
                    .filter(({ sourceProperty }) => sourceProperty === name)
                    .map(({ targetProperty }) => `${toEntitySet}.${targetProperty}`)
            );
        return { column: name, standsFor: new Set([`${entity.entitySetName}.${name}`, ...listed, ...referenced]) };
    });
    const rows = generatedRows(input, entity.entitySetName);
    const countries = geography
        ? others.filter((property) =>
              isCountryKey(
                  geography,
                  property,
                  rows.map((row) => row[property.name]).filter((value) => typeof value === 'string')
              )
          )
        : [];
    return [...anchors, ...countries.map(({ name }) => ({ column: name, standsFor: new Set([COUNTRY]) }))];
}

/**
 * Whether a text two fields share describes one record: every row of either set that holds it names the same record.
 *
 * @param text the shared text
 * @param left one field
 * @param right the other field
 * @returns true when the fields rightly hold the same text
 */
function describesOneRecord(text: string, left: TextField, right: TextField): boolean {
    const holding = ({ rows, property }: TextField): MockDataRow[] => rows.filter((row) => row[property.name] === text);
    return left.anchors.some((own) =>
        right.anchors
            .filter(({ standsFor }) => [...own.standsFor].some((key) => standsFor.has(key)))
            .some((other) => {
                const records = new Set([
                    ...holding(left).map((row) => row[own.column]),
                    ...holding(right).map((row) => row[other.column])
                ]);
                return records.size === 1 && ![...records].some((code) => code == null || code === '');
            })
    );
}

/**
 * Field pairs the schema connects: by a relationship mapping, or as a field and its declared text.
 *
 * @param graph service schema
 * @returns `entitySet.property` keys of connected fields, both directions
 */
function connectedFields(graph: SchemaGraph): Set<string> {
    const connected = new Set<string>();
    const connect = (left: string, right: string): void => {
        connected.add(`${left}|${right}`);
        connected.add(`${right}|${left}`);
    };
    for (const relationship of graph.relationships) {
        for (const { sourceProperty, targetProperty } of relationship.mappings) {
            connect(`${relationship.fromEntitySet}.${sourceProperty}`, `${relationship.toEntitySet}.${targetProperty}`);
        }
    }
    for (const entity of graph.entities) {
        for (const property of entity.properties) {
            if (property.links?.text) {
                connect(`${entity.entitySetName}.${property.name}`, `${entity.entitySetName}.${property.links.text}`);
            }
        }
    }
    return connected;
}

/**
 * Fields about unrelated subjects that share several multi-word values, so one generic list filled both. Fields
 * whose subject words overlap, or that the schema connects, may share values, and so may rows that name one record.
 *
 * @param input check input
 * @returns findings per field, naming one unrelated field it shares values with
 */
export function checkSharedTexts(input: RealismInput): CheckOutcome {
    const collector = new OutcomeCollector(REALISM_CHECK.sharedText);
    const connected = connectedFields(input.graph);
    const fields: TextField[] = input.graph.entities.flatMap((entity) => {
        const rows = generatedRows(input, entity.entitySetName);
        return entity.properties
            .filter(({ primitiveType, isKey }) => primitiveType === 'string' && !isKey)
            .map((property) => {
                const values = chosenStrings(
                    input.graph,
                    property,
                    rows.map((row) => row[property.name])
                );
                return {
                    entitySet: entity.entitySetName,
                    property,
                    rows,
                    anchors: textAnchors(input, entity, property),
                    subject: subjectWords(property),
                    values,
                    texts: new Set(values.filter((value) => textWords(value).length >= rules().minimumSharedWords))
                };
            });
    });
    // A field named only by form words (`name`, `descr`) is about its entity, like every such field of it.
    const sameEntityWithoutSubject = (left: TextField, right: TextField): boolean =>
        left.entitySet === right.entitySet && (left.subject.size === 0 || right.subject.size === 0);
    const unrelated = (left: TextField, right: TextField): boolean =>
        left.property.name !== right.property.name &&
        !sameEntityWithoutSubject(left, right) &&
        [...left.subject].every((word) => !right.subject.has(word)) &&
        !connected.has(`${left.entitySet}.${left.property.name}|${right.entitySet}.${right.property.name}`);
    const repeated = (field: TextField, other: TextField): Set<string> =>
        new Set([...field.texts].filter((text) => other.texts.has(text) && !describesOneRecord(text, field, other)));
    for (const field of fields) {
        const partner = fields.find(
            (other) =>
                other !== field && unrelated(field, other) && repeated(field, other).size >= rules().minimumSharedValues
        );
        const faults = partner ? repeated(field, partner) : new Set<string>();
        const shared = field.values.filter((value) => faults.has(value));
        collector.field({
            entitySet: field.entitySet,
            property: field.property.name,
            checked: field.values.length,
            failing: shared,
            related: partner ? `${partner.entitySet}.${partner.property.name}` : undefined
        });
    }
    return collector.outcome();
}
