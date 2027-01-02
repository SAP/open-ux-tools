import type { SchemaEntity, SchemaGraph, SchemaProperty, SchemaRelationship } from '../schema/graph.js';
import type {
    JsonValue,
    MockDataGeneratorDiagnostic,
    MockDataGeneratorDiagnosticCode,
    MockDataRow,
    SyntheticCoherenceRule
} from '../types.js';
import { semanticRules } from '../semantics/rule-store.js';
import { propertyValueIsValid } from './constraints.js';
import { identifierTokens } from '../naming.js';
import { freezeRows } from './rows.js';
import { coherenceFixedNames } from './key-identity.js';
import { instantJson, utcMilliseconds } from '../spec/odata.js';
import { sha256Uint32 } from '../hash.js';
import { lazy } from '../lazy.js';
import { cellText } from '../guards.js';
import type { DateWindow } from '../date-window.js';
import { CALENDAR_DATE_FORM, CALENDAR_YEAR_FORM, periodText } from '../spec/calendar-periods.js';
import { stringFacets } from '../spec/facets.js';
import type { DrawValue } from './code-texts.js';

export interface TemporalConstraint {
    resource: string;
    before: string;
    after: string;
}

interface PlannedConstraint extends TemporalConstraint {
    synthetic: boolean;
    /** Whether the pair bounds an interval (start and end) rather than records an administrative change. */
    interval: boolean;
}

/**
 * Disable competing inferred temporal rules when a resource has an explicit temporal plan.
 *
 * @param resource Resource whose coherence is being resolved.
 * @param rules Optional selected coherence rules; temporal is the existing default.
 * @param explicit Configured temporal ordering.
 * @returns Remaining inference rules, preserving all non-temporal selections.
 */
export function inferredCoherenceRules(
    resource: string,
    rules: readonly SyntheticCoherenceRule[] | undefined,
    explicit: readonly TemporalConstraint[] = []
): readonly SyntheticCoherenceRule[] | undefined {
    return explicit.some((constraint) => constraint.resource === resource)
        ? (rules ?? ['temporal']).filter((rule) => rule !== 'temporal')
        : rules;
}

const TEMPORAL_TYPES = new Set(['date', 'datetime', 'datetimeoffset', 'time']);

/** Every word of the temporal vocabulary that names an event or a bound of a period. */
const lifecycleWords = lazy(() => {
    const { created, changed, start, end } = semanticRules().temporalVocabulary;
    return new Set([created, changed, start, end].flatMap((markers) => [...markers]));
});

/**
 * A field's words for the temporal vocabulary: its label's, or its name's when the label names no event (a generic
 * `Time Stamp` label on `CreatedStamp` and `ChangedStamp`).
 *
 * @param property the field
 * @returns the words
 */
function words(property: SchemaProperty): string[] {
    const tokens = (text: string): string[] => identifierTokens(text, { splitAcronyms: false, lettersOnly: true });
    const label = property.label === undefined ? [] : tokens(property.label);
    return label.some((word) => lifecycleWords().has(word)) ? label : tokens(property.name);
}

/**
 * The words of a field's name, which tell fields apart that share a label (the end of a validity and its copy for
 * editing) or carry one copied from another field.
 *
 * @param property the field
 * @returns the words
 */
function nameWords(property: SchemaProperty): string[] {
    return identifierTokens(property.name, { lettersOnly: true });
}

/**
 * Whether any of a field's temporal words is in a marker set.
 *
 * @param property the field
 * @param markers the words to look for
 * @param read how the field's words are read
 * @returns true when a word of the field is a marker
 */
function has(property: SchemaProperty, markers: ReadonlySet<string>, read = words): boolean {
    return read(property).some((word) => markers.has(word));
}

/**
 * A diagnostic for a temporal constraint; the synthetic-assumption code is informational, every other code a warning.
 *
 * @param code the temporal diagnostic code
 * @param constraint the constraint the diagnostic reports
 * @param message what was found
 * @returns the diagnostic, targeted at the constraint's resource
 */
function diagnostic(
    code: Extract<MockDataGeneratorDiagnosticCode, `${string}TEMPORAL_${string}`>,
    constraint: TemporalConstraint,
    message: string
): MockDataGeneratorDiagnostic {
    return {
        code,
        severity: code === 'SYNTHETIC_TEMPORAL_ASSUMPTION' ? 'info' : 'warning',
        target: constraint.resource,
        message: `${constraint.before} <= ${constraint.after}: ${message}`
    };
}

/**
 * The one field that ends the pair a field starts: a field of its type with a later word and the same other words,
 * else one whose other words match once clock words are ignored (`creationTime` and `modifiedAt`).
 *
 * @param properties the entity's temporal fields
 * @param before the field with an earlier word
 * @param markers the earlier, the later and the clock words
 * @param read how the fields' words are read
 * @returns the later field, or undefined when none or several match
 */
function laterOfPair(
    properties: ReadonlyArray<SchemaProperty>,
    before: SchemaProperty,
    markers: Readonly<{ early: ReadonlySet<string>; late: ReadonlySet<string>; clock: ReadonlySet<string> }>,
    read: typeof words
): SchemaProperty | undefined {
    const { early, late, clock } = markers;
    const signature = (property: SchemaProperty, ignored: ReadonlySet<string> = new Set()): string =>
        read(property)
            .filter((word) => !early.has(word) && !late.has(word) && word !== 'last' && !ignored.has(word))
            .join(':');
    const candidates = properties.filter(
        (property) =>
            property !== before && property.primitiveType === before.primitiveType && has(property, late, read)
    );
    const exact = candidates.filter((property) => signature(property) === signature(before));
    return onlyOne(
        exact.length > 0
            ? exact
            : candidates.filter((property) => signature(property, clock) === signature(before, clock))
    );
}

/**
 * Whether an explicit constraint names two distinct fields of its resource with the same temporal type.
 *
 * @param graph Service schema.
 * @param constraint The configured ordering.
 * @returns True for a usable constraint.
 */
function explicitConstraintIsValid(graph: SchemaGraph, constraint: TemporalConstraint): boolean {
    const entity = graph.entities.find(({ entitySetName }) => entitySetName === constraint.resource);
    const before = entity?.properties.find(({ name }) => name === constraint.before);
    const after = entity?.properties.find(({ name }) => name === constraint.after);
    return (
        before !== undefined &&
        after !== undefined &&
        before !== after &&
        TEMPORAL_TYPES.has(before.primitiveType) &&
        before.primitiveType === after.primitiveType
    );
}

/**
 * Whether the orderings of a resource lead from a constraint's later field back to its earlier one.
 *
 * @param constraints Every planned ordering.
 * @param constraint The ordering checked.
 * @returns True when the constraint is part of a cycle.
 */
function closesCycle(constraints: readonly PlannedConstraint[], constraint: PlannedConstraint): boolean {
    const seen = new Set<string>();
    const reaches = (field: string): boolean => {
        if (field === constraint.before) {
            return true;
        }
        if (seen.has(field)) {
            return false;
        }
        seen.add(field);
        return constraints.some(
            (edge) => edge.resource === constraint.resource && edge.before === field && reaches(edge.after)
        );
    };
    return reaches(constraint.after);
}

/**
 * The synthetic orderings an entity's lifecycle words imply: created before changed, and an interval's start
 * before its end, each between fields of the same temporal type. Labels and names are read apart, as either may
 * tell a pair the other hides.
 *
 * @param entity The entity.
 * @param vocabulary The lifecycle words of the semantic rule store.
 * @returns The inferred orderings, in inference order.
 */
function lifecycleConstraints(
    entity: SchemaEntity,
    vocabulary: ReturnType<typeof semanticRules>['temporalVocabulary']
): PlannedConstraint[] {
    const { created, changed, start, end, clock } = vocabulary;
    const properties = entity.properties.filter(({ primitiveType }) => TEMPORAL_TYPES.has(primitiveType));
    const events = [
        { early: created, late: changed, interval: false },
        { early: start, late: end, interval: true }
    ];
    const pairsBy = (read: typeof words): PlannedConstraint[] =>
        events.flatMap(({ early, late, interval }) =>
            properties
                .filter((property) => has(property, early, read))
                .flatMap((before): PlannedConstraint[] => {
                    const after = laterOfPair(properties, before, { early, late, clock }, read);
                    const pair = { resource: entity.entitySetName, before: before.name, synthetic: true, interval };
                    return after ? [{ ...pair, after: after.name }] : [];
                })
        );
    const named = pairsBy(nameWords);
    // Where a label contradicts the names, the names hold: value lists bind by them.
    const labelled = pairsBy(words).filter(
        ({ before, after }) => !named.some((pair) => pair.before === after && pair.after === before)
    );
    // Both readings usually tell the same pairs; each is planned once.
    return [
        ...new Map([...labelled, ...named].map((pair) => [`${pair.before}|${pair.after}`, pair] as const)).values()
    ];
}

/**
 * Compile explicit constraints or conservative, reported synthetic lifecycle assumptions.
 *
 * @param graph Service schema.
 * @param explicit Configured field ordering, overriding inference for the named resource.
 * @param coherence Per-resource inference controls.
 * @returns Executable constraints and invalid-configuration diagnostics.
 */
export function compileTemporalPlan(
    graph: SchemaGraph,
    explicit: readonly TemporalConstraint[] = [],
    coherence: Readonly<Record<string, readonly SyntheticCoherenceRule[]>> = {}
): {
    constraints: readonly PlannedConstraint[];
    diagnostics: MockDataGeneratorDiagnostic[];
} {
    const constraints: PlannedConstraint[] = [];
    const diagnostics: MockDataGeneratorDiagnostic[] = [];
    for (const constraint of explicit) {
        if (explicitConstraintIsValid(graph, constraint)) {
            constraints.push({ ...constraint, synthetic: false, interval: false });
        } else {
            diagnostics.push(
                diagnostic('TEMPORAL_CONSTRAINT_INVALID', constraint, 'Unknown or incompatible temporal fields.')
            );
        }
    }
    // Only created/changed and start/end are inferred; words do not tell which business event comes first.
    const vocabulary = semanticRules().temporalVocabulary;
    for (const entity of graph.entities) {
        if (
            explicit.some(({ resource }) => resource === entity.entitySetName) ||
            !(coherence[entity.entitySetName] ?? ['temporal']).includes('temporal')
        ) {
            continue;
        }
        constraints.push(...lifecycleConstraints(entity, vocabulary));
    }
    const cyclic = constraints.filter((constraint) => closesCycle(constraints, constraint));
    cyclic.forEach((constraint) =>
        diagnostics.push(
            diagnostic(
                'TEMPORAL_CONSTRAINT_INVALID',
                constraint,
                'Cyclic ordering is ambiguous; no automatic repair is permitted.'
            )
        )
    );
    return { constraints: constraints.filter((constraint) => !cyclic.includes(constraint)), diagnostics };
}

/**
 * Whether an earlier time comes no later than a later one. An unparsable time (NaN) is never in order.
 *
 * @param earlier the comparable earlier time
 * @param later the comparable later time
 * @returns true when the pair is in order
 */
function inOrder(earlier: number, later: number): boolean {
    return earlier <= later;
}

/**
 * The comparable number of a time value: seconds since midnight for a `time` field, UTC milliseconds otherwise.
 *
 * @param value the field value
 * @param property the field
 * @returns the number, or NaN when the value is not a string or cannot be parsed
 */
function comparable(value: JsonValue | undefined, property: SchemaProperty): number {
    if (typeof value !== 'string') {
        return Number.NaN;
    }
    return property.primitiveType === 'time' ? timeOfDaySeconds(value) : utcMilliseconds(value);
}

/**
 * The seconds since midnight of a time value in either accepted form: a time of day (`14:05:09`, optionally with
 * fractional seconds) or an ISO 8601 duration (`PT14H05M09S`, the OData V2 `Edm.Time` form).
 *
 * @param value the time
 * @returns the seconds since midnight, or NaN when the value is neither form
 */
function timeOfDaySeconds(value: string): number {
    const timeOfDay = /^(\d{2}):(\d{2})(?::(\d{2}(?:\.\d+)?))?$/u.exec(value);
    const duration = timeOfDay ? null : /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/u.exec(value);
    const parts = timeOfDay ?? duration;
    if (!parts || value === 'PT') {
        return Number.NaN;
    }
    const [hours, minutes, seconds] = [parts[1], parts[2], parts[3]].map((part) => Number(part ?? 0));
    return (hours * 60 + minutes) * 60 + seconds;
}

/**
 * Independently check final rows, including cache-loaded rows, against the temporal plan.
 *
 * @param graph Service schema.
 * @param resources Final row values.
 * @param explicit Configured field ordering.
 * @param coherence Per-resource inference controls.
 * @returns Constraint violations without generated values in diagnostic messages.
 */
export function validateTemporalPlan(
    graph: SchemaGraph,
    resources: Readonly<Record<string, readonly MockDataRow[]>>,
    explicit: readonly TemporalConstraint[] = [],
    coherence: Readonly<Record<string, readonly SyntheticCoherenceRule[]>> = {}
): MockDataGeneratorDiagnostic[] {
    const plan = compileTemporalPlan(graph, explicit, coherence);
    for (const constraint of plan.constraints) {
        const property = graph.entities
            .find(({ entitySetName }) => entitySetName === constraint.resource)
            ?.properties.find(({ name }) => name === constraint.before);
        if (!property) {
            continue;
        }
        const violations = (resources[constraint.resource] ?? []).filter(
            (row) =>
                row[constraint.before] != null &&
                row[constraint.after] != null &&
                !inOrder(comparable(row[constraint.before], property), comparable(row[constraint.after], property))
        ).length;
        if (violations > 0) {
            plan.diagnostics.push(
                diagnostic(
                    'TEMPORAL_CONSTRAINT_VIOLATION',
                    constraint,
                    `${violations} row(s) violate ordering; protected values are not overwritten.`
                )
            );
        }
    }
    return plan.diagnostics;
}

const MILLISECONDS_PER_DAY = 86_400_000;
const SECONDS_PER_DAY = 86_400;
const EVENT_PART_TYPES = new Set(['date', 'time']);
const TIMESTAMP_TYPES = new Set(['datetime', 'datetimeoffset']);

/**
 * An instant apart from a row's other event by the rule store's temporal spread: in most rows an exponentially
 * distributed number of days plus some minutes later or earlier, in the others the same instant.
 *
 * @param value the other event's value
 * @param property the field that takes the instant
 * @param hash stable hash of the cell
 * @param mayStay whether the field may keep the other event's instant in some rows
 * @param direction 1 for a later instant, -1 for an earlier one
 * @returns the value, or undefined to keep the instant
 */
function eventApart(
    value: JsonValue | undefined,
    property: SchemaProperty,
    hash: number,
    mayStay = true,
    direction: 1 | -1 = 1
): string | undefined {
    const { unchangedOneIn, meanGapDays, maximumGapDays } = semanticRules().temporalSpread;
    if (mayStay && hash % unchangedOneIn === 0) {
        return undefined;
    }
    const minutes = direction * gapMinutes(hash);
    if (property.primitiveType === 'time') {
        return timeApart(value, minutes);
    }
    const time = instantOf(value);
    if (time === undefined || !(property.primitiveType === 'date' || TIMESTAMP_TYPES.has(property.primitiveType))) {
        return undefined;
    }
    const uniform = (Math.floor(hash / unchangedOneIn) % 1_000_000) / 1_000_000;
    const days = direction * Math.min(maximumGapDays, 1 + Math.floor(-Math.log(1 - uniform) * meanGapDays));
    return instantJson(property, new Date(time + days * MILLISECONDS_PER_DAY + minutes * 60_000));
}

/**
 * The minutes a time moves by, uniform in the rule store's range and independent of the days from the same hash.
 *
 * @param hash stable hash of the cell
 * @returns the minutes
 */
function gapMinutes(hash: number): number {
    const { minimum, maximum } = semanticRules().temporalSpread.gapMinutes;
    return minimum + (sha256Uint32(`${hash}:minutes`) % (maximum - minimum + 1));
}

/**
 * Another time of the same day, in the format of the given one.
 *
 * @param value the time, `14:05:09` or `PT14H05M09S`
 * @param minutes how many minutes later, or earlier when negative
 * @returns the time, kept within the day, or undefined when the value is not a time or its day leaves no room
 */
function timeApart(value: JsonValue | undefined, minutes: number): string | undefined {
    const seconds = typeof value === 'string' ? timeOfDaySeconds(value) : Number.NaN;
    if (Number.isNaN(seconds)) {
        return undefined;
    }
    const given = Math.floor(seconds);
    const apart = Math.max(0, Math.min(given + minutes * 60, SECONDS_PER_DAY - 1));
    return apart === given ? undefined : timeLike(value, new Date(apart * 1_000));
}

/**
 * Whether an ordered pair may hold one instant in some rows: a change may keep its creation's instant, but an interval
 * finer than a day always has a length.
 *
 * @param constraint the ordered pair
 * @param after the later field of the pair
 * @returns true when it may
 */
function mayShareInstant(constraint: PlannedConstraint, after: SchemaProperty): boolean {
    return !constraint.interval || after.primitiveType === 'date';
}

/**
 * Move the later event of an ordered pair past the earlier one where generation wrote both at the same instant, or the
 * earlier one before the later one where that one is fixed. A field that holds a part of a timestamp's event takes that part in the end ({@link alignEventParts}), so the timestamp moves.
 *
 * @param entity the entity
 * @param rows the entity's rows; written in place
 * @param constraint the ordered pair
 * @param parts the timestamp of each event part of the entity
 * @param fixed whether a field may not be written
 */
function spreadLaterEvents(
    entity: SchemaEntity,
    rows: ReadonlyArray<Record<string, JsonValue>>,
    constraint: PlannedConstraint,
    parts: ReadonlyMap<SchemaProperty, SchemaProperty>,
    fixed: (property: SchemaProperty) => boolean
): void {
    const before = entity.properties.find(({ name }) => name === constraint.before);
    const after = entity.properties.find(({ name }) => name === constraint.after);
    if (!before || !after || (fixed(after) && (fixed(before) || parts.has(before)))) {
        return;
    }
    const timestamp = fixed(after) ? undefined : parts.get(after);
    rows.forEach((row, rowIndex) => {
        if (timestamp) {
            writeEventPart(row, timestamp, after);
        }
        if (
            row[before.name] !== row[after.name] &&
            comparable(row[before.name], before) !== comparable(row[after.name], after)
        ) {
            return;
        }
        const movable = timestamp && !fixed(timestamp) && instantOf(row[timestamp.name]) !== undefined;
        const pair = fixed(after) ? [after, before] : [before, after];
        const [from, moved] = movable ? [timestamp, timestamp] : pair;
        const apart = eventApart(
            row[from.name],
            moved,
            sha256Uint32(`${constraint.resource}:${after.name}:${rowIndex}:${drawText(row[before.name])}`),
            mayShareInstant(constraint, after),
            moved === before ? -1 : 1
        );
        if (apart !== undefined && propertyValueIsValid(moved, apart)) {
            row[moved.name] = apart;
        }
    });
}

/**
 * Move a temporal field later than an earlier-declared field of the same type that holds the same instant and that no
 * ordered pair relates to it; where the later-declared field is fixed, the other one moves earlier. CSN elements arrive sorted by name, so there the declaration order carries no meaning.
 * A field that holds a part of a timestamp's event takes that part later ({@link alignEventParts}), so the other
 * field of the twin moves instead.
 *
 * @param entity the entity
 * @param rows the entity's rows; written in place
 * @param ordered the ordered pairs of the entity, as `before|after`
 * @param parts the timestamp of each event part of the entity
 * @param fixed whether a field may not be written
 */
function spreadDeclaredEvents(
    entity: SchemaEntity,
    rows: ReadonlyArray<Record<string, JsonValue>>,
    ordered: ReadonlySet<string>,
    parts: ReadonlyMap<SchemaProperty, SchemaProperty>,
    fixed: (property: SchemaProperty) => boolean
): void {
    const temporal = entity.properties.filter(({ primitiveType }) => TEMPORAL_TYPES.has(primitiveType));
    const movable = (property: SchemaProperty): boolean => !fixed(property) && !parts.has(property);
    const related = (earlier: SchemaProperty, later: SchemaProperty): boolean =>
        ordered.has(`${earlier.name}|${later.name}`) || ordered.has(`${later.name}|${earlier.name}`);
    rows.forEach((row, rowIndex) => {
        temporal.forEach((field, index) => {
            const twin = temporal
                .slice(0, index)
                .find(
                    (earlier) =>
                        earlier.primitiveType === field.primitiveType &&
                        !related(earlier, field) &&
                        row[earlier.name] != null &&
                        comparable(row[earlier.name], earlier) === comparable(row[field.name], field)
                );
            if (!twin) {
                return;
            }
            const laterMoves = !parts.has(field) && movable(field);
            const [anchor, moved] = laterMoves ? [twin, field] : [field, twin];
            if (!movable(moved)) {
                return;
            }
            // Two business events of a row may fall on one day, but not at one time.
            const apart = eventApart(
                row[anchor.name],
                moved,
                sha256Uint32(`${entity.entitySetName}:${moved.name}:${rowIndex}:${drawText(row[anchor.name])}`),
                moved.primitiveType === 'date',
                fixed(anchor) ? -1 : 1
            );
            if (apart !== undefined && propertyValueIsValid(moved, apart)) {
                row[moved.name] = apart;
            }
        });
    });
}

/**
 * The event a temporal field names: its name words without clock words (`ReceiptDateTime` and `ReceiptDate` name the
 * receipt).
 *
 * @param property the field
 * @returns the event's words
 */
function eventOf(property: SchemaProperty): string {
    const clock = semanticRules().temporalVocabulary.clock;
    return identifierTokens(property.name, { lettersOnly: true })
        .filter((token) => !clock.has(token))
        .join(' ');
}

/**
 * Write a timestamp's date and time parts into the free date field and time field naming the same event, when each
 * is the only one of its type for that event and no other timestamp names it.
 *
 * @param properties the entity's properties
 * @param rows the entity's rows; written in place
 * @param fixed whether a field may not be written
 */
function alignEventParts(
    properties: ReadonlyArray<SchemaProperty>,
    rows: ReadonlyArray<Record<string, JsonValue>>,
    fixed: (property: SchemaProperty) => boolean
): void {
    for (const [part, timestamp] of eventParts(properties, fixed)) {
        rows.forEach((row) => writeEventPart(row, timestamp, part));
    }
}

/**
 * The free date and time fields that hold a part of a timestamp's event ({@link alignEventParts}), each with its
 * timestamp.
 *
 * @param properties the entity's properties
 * @param fixed whether a field may not be written
 * @returns the timestamp of each event part
 */
function eventParts(
    properties: ReadonlyArray<SchemaProperty>,
    fixed: (property: SchemaProperty) => boolean
): Map<SchemaProperty, SchemaProperty> {
    const parts = new Map<SchemaProperty, SchemaProperty>();
    const temporal = properties.filter(({ primitiveType }) => TEMPORAL_TYPES.has(primitiveType));
    const events = new Map(temporal.map((property) => [property, eventOf(property)]));
    for (const timestamp of temporal.filter(({ primitiveType }) => TIMESTAMP_TYPES.has(primitiveType))) {
        const event = events.get(timestamp);
        const sameEvent = temporal.filter((property) => property !== timestamp && events.get(property) === event);
        if (event === '' || sameEvent.some(({ primitiveType }) => TIMESTAMP_TYPES.has(primitiveType))) {
            continue;
        }
        sameEvent
            .filter(
                (part) =>
                    EVENT_PART_TYPES.has(part.primitiveType) &&
                    !fixed(part) &&
                    sameEvent.filter((other) => other.primitiveType === part.primitiveType).length === 1
            )
            .forEach((part) => parts.set(part, timestamp));
    }
    return parts;
}

/**
 * Write the date or the time of a row's timestamp into the field that holds that part of the event.
 *
 * @param row the row; written in place
 * @param timestamp the timestamp field
 * @param part the date or time field
 */
function writeEventPart(row: Record<string, JsonValue>, timestamp: SchemaProperty, part: SchemaProperty): void {
    const time = instantOf(row[timestamp.name]);
    if (time === undefined) {
        return;
    }
    const instant = new Date(time);
    const value = part.primitiveType === 'date' ? instantJson(part, instant) : timeLike(row[part.name], instant);
    if (propertyValueIsValid(part, value)) {
        row[part.name] = value;
    }
}

/**
 * The time of an instant in the format a time value already has: an ISO 8601 duration (`PT14H05M09S`, the
 * OData V2 `Edm.Time` form) or a time of day (`14:05:09`).
 *
 * @param current the time field's current value
 * @param instant the instant
 * @returns the time
 */
function timeLike(current: JsonValue | undefined, instant: Date): string {
    const [hours, minutes, seconds] = instant.toISOString().slice(11, 19).split(':');
    return typeof current === 'string' && current.startsWith('PT')
        ? `PT${hours}H${minutes}M${seconds}S`
        : `${hours}:${minutes}:${seconds}`;
}

/**
 * The instant of a date or timestamp value.
 *
 * @param value the value
 * @returns milliseconds since the epoch, or undefined when the value is not a date
 */
function instantOf(value: JsonValue | undefined): number | undefined {
    const time = typeof value === 'string' ? utcMilliseconds(value) : Number.NaN;
    return Number.isNaN(time) ? undefined : time;
}

/**
 * The text a date, timestamp or time gives to a random draw: one text per instant, so the fractional digits a field
 * declares do not change what is drawn from it.
 *
 * @param value the value
 * @returns the text
 */
function drawText(value: JsonValue | undefined): string {
    const time = typeof value === 'string' && value.includes('T') ? instantOf(value) : undefined;
    return time === undefined ? cellText(value) : new Date(time).toISOString();
}

/**
 * The one field of a list, or undefined when there is none or several.
 *
 * @param fields the fields
 * @returns the field
 */
function onlyOne(fields: ReadonlyArray<SchemaProperty>): SchemaProperty | undefined {
    return fields.length === 1 ? fields[0] : undefined;
}

/**
 * The one creation date or timestamp of an entity.
 *
 * @param properties the entity's properties
 * @returns the field, or undefined when the entity has none or several
 */
function creationField(properties: ReadonlyArray<SchemaProperty>): SchemaProperty | undefined {
    const { created } = semanticRules().temporalVocabulary;
    return onlyOne(
        properties.filter(
            (property) =>
                TEMPORAL_TYPES.has(property.primitiveType) &&
                property.primitiveType !== 'time' &&
                has(property, created)
        )
    );
}

/**
 * The relationships from a record to its parent, by metadata alone: a single-valued reference whose fields are part
 * of the record's key, or the reference back from a contained record (`ContainsTarget`).
 *
 * @param graph the service schema
 * @returns the relationships, from the dependent record to its parent
 */
function dependenceRelationships(graph: SchemaGraph): ReadonlyArray<SchemaRelationship> {
    const keysOf = new Map(
        graph.entities.map((entity) => [
            entity.entitySetName,
            new Set(entity.properties.filter(({ isKey }) => isKey).map(({ name }) => name))
        ])
    );
    const contains = (parent: string, child: string): boolean =>
        graph.relationships.some(
            ({ fromEntitySet, toEntitySet, containsTarget }) =>
                containsTarget === true && fromEntitySet === parent && toEntitySet === child
        );
    return graph.relationships.filter(({ mappings, targetCardinality, fromEntitySet, toEntitySet }) => {
        if (mappings.length === 0 || targetCardinality === 'many' || fromEntitySet === toEntitySet) {
            return false;
        }
        const keys = keysOf.get(fromEntitySet) ?? new Set<string>();
        const keyedByParent =
            mappings.every(({ sourceProperty }) => keys.has(sourceProperty)) && keys.size > mappings.length;
        return keyedByParent || contains(toEntitySet, fromEntitySet);
    });
}

/**
 * A field and the fields the plan orders after it in its entity, directly or through other fields.
 *
 * @param entity the entity
 * @param first the first field
 * @param constraints the ordered pairs
 * @returns the fields, the first one included
 */
function eventsFrom(
    entity: SchemaEntity,
    first: SchemaProperty,
    constraints: readonly PlannedConstraint[]
): SchemaProperty[] {
    const names = new Set([first.name]);
    for (let added = true; added;) {
        added = false;
        for (const { resource, before, after } of constraints) {
            if (resource === entity.entitySetName && names.has(before) && !names.has(after)) {
                names.add(after);
                added = true;
            }
        }
    }
    return entity.properties.filter(({ name }) => names.has(name));
}

/** One dependent entity set, its parent and their creation fields. */
interface Dependence {
    relationship: SchemaRelationship;
    child: SchemaEntity;
    childCreated: SchemaProperty;
    parentCreated: SchemaProperty;
    /** The child's creation and the free events the plan orders after it. */
    events: ReadonlyArray<SchemaProperty>;
}

/**
 * Move every child row created before its parent to or after the parent's creation.
 *
 * @param dependence the child and its parent
 * @param rows the rows by entity set; written in place
 * @returns whether a row moved
 */
function followParent(
    dependence: Dependence,
    rows: Readonly<Record<string, ReadonlyArray<Record<string, JsonValue>>>>
): boolean {
    const { relationship, child, childCreated, parentCreated, events } = dependence;
    const keyOf = (row: Record<string, JsonValue>, side: 'sourceProperty' | 'targetProperty'): string =>
        JSON.stringify(relationship.mappings.map((mapping) => row[mapping[side]] ?? null));
    const parents = new Map((rows[relationship.toEntitySet] ?? []).map((row) => [keyOf(row, 'targetProperty'), row]));
    let moved = false;
    (rows[child.entitySetName] ?? []).forEach((row, rowIndex) => {
        const parentValue = parents.get(keyOf(row, 'sourceProperty'))?.[parentCreated.name];
        const parentAt = instantOf(parentValue);
        const childAt = instantOf(row[childCreated.name]);
        if (parentAt === undefined || childAt === undefined || childAt >= parentAt) {
            return;
        }
        const later =
            eventApart(
                parentValue,
                childCreated,
                sha256Uint32(`${child.entitySetName}:${childCreated.name}:${rowIndex}:parent`)
            ) ?? instantJson(childCreated, new Date(parentAt));
        const laterAt = instantOf(later);
        if (laterAt !== undefined && propertyValueIsValid(childCreated, later)) {
            shiftTimeline(row, events, laterAt - childAt);
            moved = true;
        }
    });
    return moved;
}

/**
 * Move a dependent record's creation, and the events the plan orders after it, to or after its parent's creation
 * (see `dependenceRelationships`) when both have one creation field. Other dates are left alone.
 *
 * @param graph the service schema
 * @param constraints the ordered pairs
 * @param rows the rows by entity set; written in place
 * @param fixedIn whether a field of an entity set may not be written
 * @param diagnostics receives one assumption per relationship applied
 */
function followParentCreation(
    graph: SchemaGraph,
    constraints: readonly PlannedConstraint[],
    rows: Readonly<Record<string, ReadonlyArray<Record<string, JsonValue>>>>,
    fixedIn: (entitySet: string, property: SchemaProperty) => boolean,
    diagnostics: MockDataGeneratorDiagnostic[]
): void {
    const entities = new Map(graph.entities.map((entity) => [entity.entitySetName, entity]));
    const dependences = dependenceRelationships(graph).flatMap((relationship): Dependence[] => {
        const child = entities.get(relationship.fromEntitySet);
        const childCreated = creationField(child?.properties ?? []);
        const parentCreated = creationField(entities.get(relationship.toEntitySet)?.properties ?? []);
        if (!child || !childCreated || !parentCreated || fixedIn(child.entitySetName, childCreated)) {
            return [];
        }
        const events = eventsFrom(child, childCreated, constraints).filter(
            (property) => !fixedIn(child.entitySetName, property)
        );
        return [{ relationship, child, childCreated, parentCreated, events }];
    });
    const applied = new Set<Dependence>();
    // One pass per dependence settles chains (a grandchild following a child that just moved).
    for (let remainingPasses = dependences.length; remainingPasses > 0; remainingPasses--) {
        const moved = dependences.filter((dependence) => followParent(dependence, rows));
        moved.forEach((dependence) => applied.add(dependence));
        if (moved.length === 0) {
            break;
        }
    }
    for (const { relationship, child, childCreated, parentCreated } of applied) {
        diagnostics.push(
            diagnostic(
                'SYNTHETIC_TEMPORAL_ASSUMPTION',
                {
                    resource: child.entitySetName,
                    before: `${relationship.toEntitySet}.${parentCreated.name}`,
                    after: childCreated.name
                },
                'A record keyed by or contained in its parent is created no earlier than the parent.'
            )
        );
    }
}

/**
 * Move a row's events later by one offset, keeping their order and gaps; dates move by whole days, at least the offset.
 *
 * @param row the row; written in place
 * @param fields the date and timestamp fields of its timeline
 * @param offset milliseconds
 */
function shiftTimeline(row: Record<string, JsonValue>, fields: ReadonlyArray<SchemaProperty>, offset: number): void {
    for (const field of fields) {
        const time = instantOf(row[field.name]);
        const shift =
            field.primitiveType === 'date' ? Math.ceil(offset / MILLISECONDS_PER_DAY) * MILLISECONDS_PER_DAY : offset;
        const value = time === undefined ? undefined : instantJson(field, new Date(time + shift));
        if (value !== undefined && propertyValueIsValid(field, value)) {
            row[field.name] = value;
        }
    }
}

/** What moving the dates of rows to a date they were given reads. */
export interface ListedDateAlignment {
    graph: SchemaGraph;
    /** The rows with the values of the lists. */
    resources: Readonly<Record<string, readonly MockDataRow[]>>;
    /** The fields a value list wrote, by entity set. */
    listedProperties: ReadonlyMap<string, ReadonlySet<string>>;
    /** The value a row was drawn with, before a value list or a reference wrote into it. */
    drawnValueOf: DrawValue;
    /** Whether a field of an entity set may not be written. */
    isFixed: (entity: SchemaEntity, property: SchemaProperty) => boolean;
    /** Whether a field holds a year. */
    isYear: (entity: SchemaEntity, property: SchemaProperty) => boolean;
    dateWindow: DateWindow;
}

/** The fields of an entity that a given date concerns. */
interface ListedDateFields {
    /** The dates that may not move, such as those a value list or a reference to another row gives. */
    given: ReadonlyArray<SchemaProperty>;
    /** The dates that may follow one of them. */
    free: ReadonlyArray<SchemaProperty>;
    /** The periods and years that may follow, with their forms. */
    periods: ReadonlyArray<Readonly<{ property: SchemaProperty; form: string }>>;
}

/**
 * The fields of an entity that a given date concerns.
 *
 * @param input what moving the dates reads
 * @param entity the entity
 * @returns the fields, or undefined when no given date has a field beside it that may follow
 */
function listedDateFields(input: ListedDateAlignment, entity: SchemaEntity): ListedDateFields | undefined {
    const written = input.listedProperties.get(entity.entitySetName);
    const isFree = (property: SchemaProperty): boolean =>
        !written?.has(property.name) && !input.isFixed(entity, property);
    const dates = entity.properties.filter(
        ({ primitiveType }) => TEMPORAL_TYPES.has(primitiveType) && primitiveType !== 'time'
    );
    // Whichever step gave a date that may not move, the others follow it.
    const given = dates.filter((property) => !isFree(property));
    const free = dates.filter(isFree);
    const periods = entity.properties.filter(isFree).flatMap((property) => {
        const form = stringFacets(property).period ?? (input.isYear(entity, property) ? CALENDAR_YEAR_FORM : undefined);
        return form === undefined || form === CALENDAR_DATE_FORM ? [] : [{ property, form }];
    });
    return given.length > 0 && free.length + periods.length > 0 ? { given, free, periods } : undefined;
}

/**
 * Move the dates of one row by the distance between a date it was given and the date it was drawn with, so the
 * row keeps its order and gaps. The first given date that differs decides. Two dates stay as they are: one drawn
 * farther from the given one than two events of a row lie apart, which was drawn on its own, and every date beside a
 * given one outside the calendar window, which is no event of the row but an open end such as 9999-12-31. A period or
 * year that named one of the moved dates names it after the move.
 *
 * @param source the row
 * @param fields the fields the given date concerns
 * @param drawnAt the instant a given field was drawn with
 * @param dateWindow the calendar window dates are drawn in
 * @returns the row; the same one when nothing moves
 */
function followListedDate(
    source: MockDataRow,
    fields: ListedDateFields,
    drawnAt: (property: SchemaProperty) => number | undefined,
    dateWindow: DateWindow
): MockDataRow {
    const moved = fields.given
        .map((property) => ({ from: drawnAt(property) ?? NaN, to: instantOf(source[property.name]) ?? NaN }))
        .find(({ from, to }) => to !== from && Math.abs(to - from) <= dateWindow.days * MILLISECONDS_PER_DAY);
    if (!moved) {
        return source;
    }
    const row = { ...source };
    const reach = semanticRules().temporalSpread.maximumGapDays * MILLISECONDS_PER_DAY;
    const events = fields.free.filter(({ name }) => Math.abs((instantOf(source[name]) ?? NaN) - moved.from) <= reach);
    shiftTimeline(row, events, moved.to - moved.from);
    const instants = [
        moved,
        ...events.map(({ name }) => ({ from: instantOf(source[name]) ?? NaN, to: instantOf(row[name]) ?? NaN }))
    ];
    for (const { property, form } of fields.periods) {
        const named = instants.find(({ from }) => periodText(form, new Date(from)) === String(source[property.name]));
        if (named) {
            const period = periodText(form, new Date(named.to));
            row[property.name] = property.primitiveType === 'string' ? period : Number(period);
        }
    }
    return row;
}

/**
 * Let the dates of a row follow a date it was given after it was drawn: by a value list, by a reference to another row,
 * or because the field identifies the row or is read by other rows. A row is drawn around one date; a given date has
 * another, so the row's other dates move with it instead of staying years away.
 *
 * @param input the rows, the fields value lists wrote and what is fixed
 * @returns the rows by entity set
 */
export function followListedDates(input: ListedDateAlignment): Readonly<Record<string, readonly MockDataRow[]>> {
    const output: Record<string, readonly MockDataRow[]> = { ...input.resources };
    for (const entity of input.graph.entities) {
        const { entitySetName } = entity;
        const rows = input.resources[entitySetName];
        const fields = listedDateFields(input, entity);
        // A set outside the request has no rows and gets no entry.
        if (rows && fields) {
            output[entitySetName] = rows.map((row, index) =>
                followListedDate(
                    row,
                    fields,
                    (property) => instantOf(input.drawnValueOf(entitySetName, property, index)),
                    input.dateWindow
                )
            );
        }
    }
    return output;
}

/**
 * Put every ordered pair that generation wrote in the wrong order back in order (see `repairRowOrder`).
 *
 * @param graph the service schema
 * @param constraints the ordered pairs
 * @param generated the rows by entity set; written in place
 * @param fixedIn whether a field of an entity set may not be written
 */
function repairOrder(
    graph: SchemaGraph,
    constraints: readonly PlannedConstraint[],
    generated: Readonly<Record<string, ReadonlyArray<Record<string, JsonValue>>>>,
    fixedIn: (entitySet: string, property: SchemaProperty) => boolean
): void {
    // Only the first pass leaves gaps, as a gap may pass the next event of a chain. After it, one pass of exact moves
    // per constraint settles chained pairs.
    let repaired = true;
    for (let pass = 0; repaired && pass <= constraints.length; pass++) {
        repaired = false;
        for (const constraint of constraints) {
            const entity = graph.entities.find(({ entitySetName }) => entitySetName === constraint.resource);
            const before = entity?.properties.find(({ name }) => name === constraint.before);
            const after = entity?.properties.find(({ name }) => name === constraint.after);
            if (!before || !after) {
                continue;
            }
            const fixed = (property: SchemaProperty): boolean => fixedIn(constraint.resource, property);
            const mayStay = mayShareInstant(constraint, after);
            for (const [rowIndex, row] of (generated[constraint.resource] ?? []).entries()) {
                const gap = pass === 0 ? { cell: `${constraint.resource}:${rowIndex}`, mayStay } : undefined;
                repaired = repairRowOrder(row, { before, after }, fixed, gap) || repaired;
            }
        }
    }
}

/**
 * Put one row's pair in order when its earlier field holds the later value: swap them, or, where one of them is fixed,
 * move the other beside it.
 *
 * @param row the row; written in place
 * @param pair the field that comes first and the field that comes later
 * @param pair.before the field that comes first
 * @param pair.after the field that comes later
 * @param fixed whether a field may not be written
 * @param gap how a moved field keeps the usual distance from a fixed one; without it, it takes the same instant
 * @param gap.cell what tells the row's hash apart
 * @param gap.mayStay whether the pair may share an instant in some rows
 * @returns whether the row changed
 */
function repairRowOrder(
    row: Record<string, JsonValue>,
    { before, after }: Readonly<{ before: SchemaProperty; after: SchemaProperty }>,
    fixed: (property: SchemaProperty) => boolean,
    gap: Readonly<{ cell: string; mayStay: boolean }> | undefined
): boolean {
    const first = row[before.name];
    const last = row[after.name];
    // An unparsable value compares as NaN, which is never out of order.
    const outOfOrder = comparable(first, before) > comparable(last, after);
    if (!outOfOrder) {
        return false;
    }
    const beside = (value: JsonValue, moved: SchemaProperty, direction: 1 | -1): JsonValue => {
        const hash = sha256Uint32(`${gap?.cell}:${moved.name}:${drawText(value)}`);
        const apart = gap && eventApart(value, moved, hash, gap.mayStay, direction);
        return apart !== undefined && propertyValueIsValid(moved, apart) ? apart : value;
    };
    const earlierMoves = !fixed(before) && propertyValueIsValid(before, last);
    const laterMoves = !fixed(after) && propertyValueIsValid(after, first);
    if (earlierMoves) {
        row[before.name] = laterMoves ? last : beside(last, before, -1);
    }
    if (laterMoves) {
        row[after.name] = earlierMoves ? first : beside(first, after, 1);
    }
    return earlierMoves || laterMoves;
}

/**
 * Repair only unconstrained generated fields; retain and report conflicting authoritative values.
 *
 * @param graph Service schema.
 * @param resources Rows to reconcile without mutation.
 * @param protectedProperties Authored, relationship and projected properties that cannot change.
 * @param diagnostics Receives synthetic assumptions and unresolved conflicts.
 * @param explicit Configured field ordering.
 * @param coherence Per-resource inference controls.
 * @returns Immutable reconciled rows, preserving key and enum values.
 */
export function reconcileTemporalPlan(
    graph: SchemaGraph,
    resources: Readonly<Record<string, readonly MockDataRow[]>>,
    protectedProperties: ReadonlyMap<string, ReadonlySet<string>>,
    diagnostics: MockDataGeneratorDiagnostic[],
    explicit: readonly TemporalConstraint[] = [],
    coherence: Readonly<Record<string, readonly SyntheticCoherenceRule[]>> = {}
): Readonly<Record<string, readonly MockDataRow[]>> {
    const plan = compileTemporalPlan(graph, explicit, coherence);
    const generated = Object.fromEntries(
        Object.entries(resources).map(([resource, rows]) => [resource, rows.map((row) => ({ ...row }))])
    );
    for (const constraint of plan.constraints.filter(({ synthetic }) => synthetic)) {
        diagnostics.push(
            diagnostic(
                'SYNTHETIC_TEMPORAL_ASSUMPTION',
                constraint,
                'Inferred lifecycle ordering from field metadata; configure explicit temporal constraints to override.'
            )
        );
    }
    const kept = new Map(graph.entities.map((entity) => [entity.entitySetName, coherenceFixedNames(graph, entity)]));
    const fixedIn = (entitySet: string, property: SchemaProperty): boolean =>
        [kept, protectedProperties].some((names) => names.get(entitySet)?.has(property.name) === true);
    followParentCreation(graph, plan.constraints, generated, fixedIn, diagnostics);
    for (const entity of graph.entities) {
        const rows = generated[entity.entitySetName] ?? [];
        const fixed = (property: SchemaProperty): boolean => fixedIn(entity.entitySetName, property);
        const parts = eventParts(entity.properties, fixed);
        const constraints = plan.constraints.filter(({ resource }) => resource === entity.entitySetName);
        const ordered = new Set(constraints.map(({ before, after }) => `${before}|${after}`));
        spreadDeclaredEvents(entity, rows, ordered, parts, fixed);
        constraints.forEach((constraint) => spreadLaterEvents(entity, rows, constraint, parts, fixed));
    }
    repairOrder(graph, plan.constraints, generated, fixedIn);
    for (const entity of graph.entities) {
        const fixed = (property: SchemaProperty): boolean => fixedIn(entity.entitySetName, property);
        alignEventParts(entity.properties, generated[entity.entitySetName] ?? [], fixed);
    }
    diagnostics.push(...validateTemporalPlan(graph, generated, explicit, coherence));
    return Object.freeze(
        Object.fromEntries(Object.entries(generated).map(([resource, rows]) => [resource, freezeRows(rows)]))
    );
}
