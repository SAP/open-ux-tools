import { codeTexts, textFieldOf } from '../schema/code-texts.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import { groupsOf } from '../schema/linked-groups.js';
import { generationRelationships } from '../schema/relationships.js';
import { ownValueSource } from '../schema/value-help-links.js';
import { valueListsReading } from '../schema/value-lists.js';
import { packagedBanks, packagedConceptBank, type PackagedBanks } from '../semantics/bank-store.js';
import { capCodeList } from '../semantics/cap-code-lists.js';
import { semanticPropertyKey } from '../semantics/classifier.js';
import { semanticRules } from '../semantics/rule-store.js';
import { writtenPeriod } from '../spec/calendar-periods.js';
import { keepsFacets, stringFacets } from '../spec/facets.js';
import { VOCABULARY_TERM_SUFFIX } from '../spec/odata.js';
import { standardFallbackTest } from '../spec/standard-mockserver.js';
import type { ExistingMockData, JsonValue, MockDataRow, SemanticClassification } from '../types.js';
import { authoredRows, generatedRowFlags, valueListDomains } from './authored.js';
import { displayName } from './code-list-metadata.js';
import { propertyValueIsValid } from './constraints.js';
import { protectedPropertyNames } from './rows.js';
import { fitDisplayText } from './value-list-context.js';

/** The terms that declare a value help on a field; its values are then codes of a list. */
const VALUE_HELP_TERM_SUFFIXES: ReadonlyArray<string> = [
    VOCABULARY_TERM_SUFFIX.valueList,
    VOCABULARY_TERM_SUFFIX.valueListReferences,
    VOCABULARY_TERM_SUFFIX.valueListWithFixedValues,
    VOCABULARY_TERM_SUFFIX.valueListMapping
];

const codeFormCache = new WeakMap<SchemaEntity, ReadonlySet<string>>();

/**
 * The fields of an entity whose values are codes by their metadata: a declared text, a value list or value
 * help in any form, or a text sibling.
 *
 * @param entity the entity
 * @returns the names of the code fields
 */
export function codeFormProperties(entity: SchemaEntity): ReadonlySet<string> {
    const cached = codeFormCache.get(entity);
    if (cached) {
        return cached;
    }
    const names = new Set<string>();
    for (const property of entity.properties) {
        if (
            textFieldOf(entity, property) !== undefined ||
            property.links?.valueListCollection !== undefined ||
            property.valueHelp === true ||
            property.annotations.some(({ term }) =>
                VALUE_HELP_TERM_SUFFIXES.some((suffix) => term.toLowerCase().endsWith(suffix))
            )
        ) {
            names.add(property.name);
        }
    }
    codeFormCache.set(entity, names);
    return names;
}

/**
 * Whether a field is the code of a value list: some field of the service takes its values from the
 * field's entity set through it.
 *
 * @param graph service schema
 * @param entity the field's entity
 * @param code the field
 * @returns true for a value-list code
 */
function isValueListCode(graph: SchemaGraph, entity: SchemaEntity, code: SchemaProperty): boolean {
    return valueListsReading(graph, entity.entitySetName).some(({ owner, parameters }) =>
        [...(owner.links?.valueListMappings ?? []), ...parameters].some(
            ({ valueListProperty }) => valueListProperty === code.name
        )
    );
}

/**
 * The fields of an entity holding the text of one of its codes. The text of a number or key describes the row
 * itself, so only string codes count, and a key only when the entity is a value list.
 *
 * @param graph service schema
 * @param entity the entity
 * @returns the text field names
 */
export function textOfCodeProperties(graph: SchemaGraph, entity: SchemaEntity): ReadonlySet<string> {
    return new Set(
        codeTexts(entity)
            .filter(({ codes }) =>
                codes.some(
                    (code) => code.primitiveType === 'string' && (!code.isKey || isValueListCode(graph, entity, code))
                )
            )
            .map(({ text }) => text.name)
    );
}

/** The domains of the codes of each service schema, found once per schema. */
const codeDomainCache = new WeakMap<SchemaGraph, ReadonlyMap<string, string>>();

/**
 * The domain of every code that another field shares: a field, the value-help column it takes its codes from and the
 * field it refers to hold codes of one domain, which name the same things wherever they stand. A value list with a
 * constant shows the rows of one kind only, and another kind may use the same code for something else, so its codes stay
 * a domain of their own.
 *
 * @param graph service schema
 * @returns the domain by `EntitySet.Property`
 */
export function codeDomains(graph: SchemaGraph): ReadonlyMap<string, string> {
    const cached = codeDomainCache.get(graph);
    if (cached) {
        return cached;
    }
    const listed = graph.entities.flatMap(({ entitySetName, properties }) =>
        properties.flatMap((property) => {
            const source = ownValueSource(property);
            const field = semanticPropertyKey(entitySetName, property.name);
            const showsOneKind = property.links?.valueListParameters?.some(({ constant }) => constant !== undefined);
            return source && !showsOneKind
                ? [[field, semanticPropertyKey(source.collection, source.column)] as const]
                : [];
        })
    );
    const referred = generationRelationships(graph).flatMap(({ fromEntitySet, toEntitySet, mappings }) =>
        mappings.map(
            ({ sourceProperty, targetProperty }) =>
                [
                    semanticPropertyKey(fromEntitySet, sourceProperty),
                    semanticPropertyKey(toEntitySet, targetProperty)
                ] as const
        )
    );
    const domains = groupsOf([...listed, ...referred]);
    codeDomainCache.set(graph, domains);
    return domains;
}

/**
 * The record of a unit in the units bank.
 *
 * @param code the unit's code or ISO code
 * @returns the record, or undefined for a unit the bank does not know
 */
export function unitRecord(code: string): PackagedBanks['unitSamples'][number] | undefined {
    return packagedBanks().unitSamples.find((unit) => unit.code === code || unit.iso === code);
}

/**
 * The name the rule store's record-name source gives a code of a code role: the host's ICU display name
 * of a region, currency or language, or the text of a unit in the units bank.
 *
 * @param role the code's planned role
 * @param code the code
 * @param locale display locale
 * @returns the name, or undefined when the role has no source or the source does not know the code
 */
export function recordName(role: string | undefined, code: string, locale: string): string | undefined {
    const source = role === undefined ? undefined : semanticRules().codeTexts.recordNames.get(role);
    const name = source === 'unit' ? unitRecord(code)?.text : source && displayName(locale, source, code);
    return name && name.toUpperCase() !== code.toUpperCase() ? name : undefined;
}

/**
 * The fields of an entity that hold the text of a declared date or period, which follows from the period alone.
 *
 * @param entity the entity
 * @returns the text field names
 */
export function periodTextNames(entity: SchemaEntity): ReadonlySet<string> {
    return new Set(
        codeTexts(entity)
            .filter(({ codes }) => codes.some((code) => stringFacets(code).period !== undefined))
            .map(({ text }) => text.name)
    );
}

/**
 * The text of a code that is a declared date or period: the period as a reader sees it, or as an English one does where
 * the locale writes it longer than the field.
 *
 * @param property the code's field
 * @param text its text field
 * @param code the code
 * @param locale display locale
 * @returns the text, or undefined for any other code and for a field too short for both
 */
function periodName(property: SchemaProperty, text: SchemaProperty, code: string, locale: string): string | undefined {
    const { period } = stringFacets(property);
    const names = period === undefined ? [] : [locale, 'en'].map((language) => writtenPeriod(period, code, language));
    return names.find((name) => name !== undefined && name.length <= (text.maxLength ?? name.length));
}

/**
 * A code value as the key of its texts: a non-empty string, a finite number or a truth value, in its string form.
 *
 * @param value cell value
 * @returns the key, or undefined when the cell holds no code
 */
function codeKey(value: JsonValue | undefined): string | undefined {
    if (typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) {
        return String(value);
    }
    return typeof value === 'string' && value !== '' ? value : undefined;
}

/**
 * Whether a cell holds the text of a code: words, not the code itself.
 *
 * @param value the cell
 * @param code the code
 * @returns true for a text
 */
function isTextOf(value: JsonValue | undefined, code: string): value is string {
    return holdsWords(value) && value.trim().toUpperCase() !== code.toUpperCase();
}

/**
 * Whether a value holds a word: a run of at least `codeTexts.minimumTextLetters` letters (`CAM-CENTER-001`,
 * not `0004` or `B1`).
 *
 * @param value candidate text
 * @returns true when the value holds a word
 */
export function holdsWords(value: JsonValue | undefined): value is string {
    const letters = semanticRules().codeTexts.minimumTextLetters;
    return typeof value === 'string' && new RegExp(String.raw`\p{L}{${letters},}`, 'u').test(value);
}

/** What reconciling the texts of codes reads. */
export interface CodeTextReconciliation {
    graph: SchemaGraph;
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    existingData: Readonly<Record<string, ExistingMockData>>;
    /** Planned roles by `EntitySet.Property`. */
    classifications: ReadonlyMap<string, SemanticClassification>;
    /** Display locale of record names; English by default. */
    locale?: string;
    /** Properties whose values another entity supplied, by entity set: never written, read as given. */
    projectedProperties?: ReadonlyMap<string, ReadonlySet<string>>;
}

/** The rows after reconciliation and the properties whose values were written. */
export interface CodeTextResult {
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    written: ReadonlyMap<string, ReadonlySet<string>>;
    /** The written properties that took a text a supplied row, a fixed cell or a record names, by entity set. */
    named: ReadonlyMap<string, ReadonlySet<string>>;
}

/** The texts of codes by domain and code. */
interface KnownTexts {
    texts: Map<string, string>;
    /** The domain-and-code keys a fixed text or a record named. */
    named: Set<string>;
    /** The domain-and-code keys whose text a cell that stays as it is decided. */
    settled: Set<string>;
    /** The texts that name a code, by domain. */
    taken: Map<string, Set<string>>;
    /** Whether a cell holds the value written where no text is known. */
    isFallback: (cell: JsonValue | undefined) => boolean;
}

/** A code of an entity and the domain its values belong to. */
interface SiteCode {
    property: SchemaProperty;
    domain: string;
    /** The rows of the entity define the code rather than taking it from a value help or a referenced row. */
    defined: boolean;
}

/** A text field of an entity with the codes it names, and the rows that hold them. */
interface TextSite {
    entity: SchemaEntity;
    text: SchemaProperty;
    codes: ReadonlyArray<SiteCode>;
    rows: ReadonlyArray<MockDataRow>;
    /** Per row, whether generation may write its text. */
    writable: ReadonlyArray<boolean>;
    /** Per row, whether generation wrote it rather than the caller. */
    generated: ReadonlyArray<boolean>;
}

/** A code a row holds: its field, its value and its key in `KnownTexts`. */
interface HeldCode extends SiteCode {
    code: string;
    key: string;
}

/**
 * The codes a row holds that a text field names, the best source of the text first.
 *
 * @param site the text field and its codes
 * @param row the row
 * @returns the codes; an empty cell holds none
 */
function heldCodes(site: Pick<TextSite, 'codes'>, row: MockDataRow): ReadonlyArray<HeldCode> {
    return site.codes.flatMap((held) => {
        const code = codeKey(row[held.property.name]);
        return code === undefined ? [] : [{ ...held, code, key: `${held.domain}\u0000${code}` }];
    });
}

/**
 * The codes of a text field with the domain of each.
 *
 * @param graph service schema
 * @param entity the entity
 * @param codes the codes
 * @returns the codes with their domains
 */
function siteCodes(graph: SchemaGraph, entity: SchemaEntity, codes: ReadonlyArray<SchemaProperty>): SiteCode[] {
    const domains = codeDomains(graph);
    const referring = new Set(
        generationRelationships(graph).flatMap(({ fromEntitySet, mappings }) =>
            fromEntitySet === entity.entitySetName ? mappings.map(({ sourceProperty }) => sourceProperty) : []
        )
    );
    return codes.map((property) => {
        const field = semanticPropertyKey(entity.entitySetName, property.name);
        const defined = ownValueSource(property) === undefined && !referring.has(property.name);
        return { property, domain: domains.get(field) ?? field, defined };
    });
}

/**
 * Whether the texts of an entity are functions of its codes alone. The code-list provider writes the translations of a
 * code list, which depend on the locale too.
 *
 * @param entity the entity
 * @returns true when they are
 */
function hasCodeTexts(entity: SchemaEntity): boolean {
    return capCodeList(entity)?.texts !== true;
}

/**
 * Every text field of the service with its codes and the rows whose text may be written.
 *
 * @param input the reconciliation
 * @returns the text fields
 */
function textSites(input: CodeTextReconciliation): TextSite[] {
    const { graph, resources, existingData, projectedProperties } = input;
    const sites: TextSite[] = [];
    for (const entity of graph.entities) {
        const rows = resources[entity.entitySetName];
        if (!rows || !hasCodeTexts(entity)) {
            continue;
        }
        const fixed = protectedPropertyNames(graph, entity);
        projectedProperties?.get(entity.entitySetName)?.forEach((name) => fixed.add(name));
        const generated = generatedRowFlags(entity, rows, existingData);
        for (const { text, codes } of codeTexts(entity)) {
            sites.push({
                entity,
                text,
                codes: siteCodes(graph, entity, codes),
                rows,
                writable: generated.map((isGenerated) => isGenerated && !fixed.has(text.name)),
                generated
            });
        }
    }
    // The rows that define a code name it before those that only refer to it.
    const defining = ({ codes }: TextSite): boolean => codes.some(({ defined }) => defined);
    return [...sites.filter(defining), ...sites.filter((site) => !defining(site))];
}

/**
 * Name the codes no text names yet.
 *
 * @param known texts by code; completed in place
 * @param codes the codes
 * @param text their text
 * @param names whether the text names codes (a supplied or fixed text, a record) rather than being a generated one
 */
function rememberText(known: KnownTexts, codes: ReadonlyArray<HeldCode>, text: string, names: boolean): void {
    for (const { key, domain } of codes) {
        if (!known.texts.has(key)) {
            known.texts.set(key, text);
            known.taken.set(domain, (known.taken.get(domain) ?? new Set()).add(text));
            if (names) {
                known.named.add(key);
            }
        }
    }
}

/**
 * Name the codes beside a text that stays as it is. Such a text also replaces, once, the one a code took from a cell
 * that can be written, unless the cell already shows the text of a code beside it in the form its field gives. The value
 * an earlier run wrote where it knew no text names nothing.
 *
 * @param site the text field
 * @param row the row
 * @param known texts by code; completed in place
 * @param names whether the text names the codes rather than being a copy (see `rememberText`)
 */
function nameFromFixedCell(site: TextSite, row: MockDataRow, known: KnownTexts, names: boolean): void {
    const cell = row[site.text.name];
    const codes = heldCodes(site, row).filter(({ code }) => isTextOf(cell, code));
    const isShown = codes.some(({ key }) => fittedText(site.text, known.texts.get(key) ?? '') === cell);
    if (typeof cell !== 'string' || known.isFallback(cell)) {
        return;
    }
    for (const held of codes) {
        if (!isShown && !known.settled.has(held.key) && !known.named.has(held.key)) {
            known.texts.delete(held.key);
        }
        rememberText(known, [held], cell, names);
        known.settled.add(held.key);
    }
}

/**
 * Name the codes beside the generated cells that may not be written.
 *
 * @param sites the text fields
 * @param known texts by code; completed in place
 * @param names whether the texts name the codes rather than being copies (see `rememberText`)
 */
function nameFromFixedCells(sites: ReadonlyArray<TextSite>, known: KnownTexts, names: boolean): void {
    for (const site of sites) {
        site.rows
            .filter((_row, index) => site.generated[index] && !site.writable[index])
            .forEach((row) => nameFromFixedCell(site, row, known, names));
    }
}

/**
 * Texts fixed by the caller or another entity, by code: a value help's supplied rows first (its whole code list), then
 * generated cells that may not be written. Other supplied rows name no generated code.
 *
 * @param input the reconciliation
 * @param sites the text fields
 * @returns the texts
 */
function fixedTexts(input: CodeTextReconciliation, sites: ReadonlyArray<TextSite>): KnownTexts {
    const known: KnownTexts = {
        texts: new Map(),
        named: new Set(),
        settled: new Set(),
        taken: new Map(),
        isFallback: standardFallbackTest(input.graph)
    };
    const valueHelps = valueListDomains(input.graph);
    for (const site of sites.filter(({ entity }) => valueHelps.has(entity.entitySetName))) {
        authoredRows(input.existingData[site.entity.entitySetName]).forEach((row) =>
            nameFromFixedCell(site, row, known, true)
        );
    }
    nameFromFixedCells(sites, known, true);
    return known;
}

/**
 * Visit the codes of every generated row of the text fields. The caller's rows name no code here.
 *
 * @param sites the text fields
 * @param visit receives the text field, the row and its codes
 */
function forGeneratedCodes(
    sites: ReadonlyArray<TextSite>,
    visit: (site: TextSite, row: MockDataRow, codes: ReadonlyArray<HeldCode>) => void
): void {
    for (const site of sites) {
        site.rows.forEach((row, index) => {
            if (site.generated[index]) {
                visit(site, row, heldCodes(site, row));
            }
        });
    }
}

/**
 * The code whose text a row shows: the first one a record or a fixed text names, or else the first with a text.
 *
 * @param known texts by code
 * @param codes the codes of the row
 * @returns the code, or undefined when none has a text
 */
function namerOf(known: KnownTexts, codes: ReadonlyArray<HeldCode>): HeldCode | undefined {
    return codes.find(({ key }) => known.named.has(key)) ?? codes.find(({ key }) => known.texts.has(key));
}

/**
 * Name the codes of a row that shows a text: its first code and every code the row defines, which are names of the same
 * thing. A further code the row takes from a value help or a reference is named where it is defined.
 *
 * @param known texts by code; completed in place
 * @param codes the codes of the row
 * @param text the text the row shows
 * @returns whether a record or a fixed text gave the row its text
 */
function nameRow(known: KnownTexts, codes: ReadonlyArray<HeldCode>, text: string): boolean {
    const namer = namerOf(known, codes);
    const named = namer !== undefined && known.named.has(namer.key);
    const same = codes.filter(({ defined }, index) => index === 0 || defined);
    rememberText(known, same, text, named);
    return named;
}

/**
 * Name the codes no record names from the texts of their rows, in row order, so the first row of a code decides. A row
 * has one text: that of a code with one, or else what its cell holds. The rows of one field may share a text, as they
 * were generated together; a text that names a code elsewhere is left to that code.
 *
 * @param sites the text fields
 * @param known texts by code; completed in place
 */
function nameFromRows(sites: ReadonlyArray<TextSite>, known: KnownTexts): void {
    for (const site of sites) {
        const taken = new Map(site.codes.map(({ domain }) => [domain, new Set(known.taken.get(domain))]));
        forGeneratedCodes([site], ({ text }, row, codes) => {
            const cell = row[text.name];
            const namer = namerOf(known, codes);
            const shown = namer
                ? known.texts.get(namer.key)
                : codes.flatMap(({ code, domain }) =>
                      isTextOf(cell, code) && !taken.get(domain)?.has(cell) ? cell : []
                  )[0];
            if (shown !== undefined) {
                nameRow(known, codes, shown);
            }
        });
    }
}

/**
 * The name a code has whatever rows hold it: the date or period it is, its record name, or the value of its text's bank
 * that has this public code. The code's role names its records; a code without one is named as its text's name role says.
 *
 * @param input the planned roles and the display locale
 * @param entity the entity that holds the code
 * @param text the field that shows its text
 * @param held the code
 * @param held.property the code's field
 * @param held.code the code
 * @returns the name, or undefined for a code only rows name
 */
function ownName(
    input: Pick<CodeTextReconciliation, 'classifications' | 'locale'>,
    entity: SchemaEntity,
    text: SchemaProperty,
    { property, code }: Pick<HeldCode, 'property' | 'code'>
): string | undefined {
    const locale = input.locale ?? 'en';
    const roleOf = ({ name }: SchemaProperty): string | undefined =>
        input.classifications.get(semanticPropertyKey(entity.entitySetName, name))?.role;
    const textDecision = input.classifications.get(semanticPropertyKey(entity.entitySetName, text.name));
    const textRole = textDecision?.role;
    const textBank =
        textDecision?.source === 'concept' && textDecision.concept
            ? packagedConceptBank(textDecision.concept.id)
            : undefined;
    const namedRole = [...semanticRules().codeTexts.nameRoleOf].find(([, nameRole]) => nameRole === textRole)?.[0];
    return (
        periodName(property, text, code, locale) ??
        recordName(roleOf(property), code, locale) ??
        recordName(namedRole, code, locale) ??
        [...(textBank?.codes ?? [])].find(([, publicCode]) => publicCode === code.toUpperCase())?.[0]
    );
}

/**
 * Give the codes without a text the name they have whatever rows hold them.
 *
 * @param input the planned roles and the display locale
 * @param entity the entity that holds the codes
 * @param text the field that shows their text
 * @param codes the codes
 * @param known texts by code; completed in place
 */
function nameFromRecords(
    input: Pick<CodeTextReconciliation, 'classifications' | 'locale'>,
    entity: SchemaEntity,
    text: SchemaProperty,
    codes: ReadonlyArray<HeldCode>,
    known: KnownTexts
): void {
    for (const held of codes.filter(({ key }) => !known.texts.has(key))) {
        const name = ownName(input, entity, text, held);
        if (name !== undefined) {
            rememberText(known, [held], name, true);
        }
    }
}

/**
 * Name every code of the rows that has no text yet: the date or period it is, its record name or the first text of its
 * rows. A code with none of them stays without a text.
 *
 * @param input the reconciliation
 * @param sites the text fields
 * @param known fixed texts by code; completed in place
 */
function completeTexts(input: CodeTextReconciliation, sites: ReadonlyArray<TextSite>, known: KnownTexts): void {
    // Each code has its own record, also beside another code that shows the same text.
    forGeneratedCodes(sites, ({ entity, text }, _row, codes) => nameFromRecords(input, entity, text, codes, known));
    nameFromRows(sites, known);
}

/**
 * The text a field can hold: cut to its maximum length, in the form its facets give.
 *
 * @param property the text field
 * @param text the text
 * @returns the value, or undefined when the field has no room for a text or rejects it
 */
export function fittedText(property: SchemaProperty, text: string): string | undefined {
    if (property.maxLength !== undefined && property.maxLength < semanticRules().codeTexts.minimumTextLetters) {
        return undefined;
    }
    const fitted = fitDisplayText(property, text);
    const value = typeof fitted === 'string' ? fitted.trimEnd() : undefined;
    return value !== undefined && keepsFacets(property, value) && propertyValueIsValid(property, value)
        ? value
        : undefined;
}

/**
 * Draws the value the deterministic tier would give a field in the row at a position of its entity set; undefined for
 * an entity set it generated no rows for.
 */
export type DrawValue = (entitySetName: string, property: SchemaProperty, position: number) => JsonValue | undefined;

/** A row added to a value help as a copy of another of its rows. */
export interface AddedRow {
    entity: SchemaEntity;
    /** The new row, updated in place. */
    row: Record<string, JsonValue>;
    /** The row it copies. */
    copied: MockDataRow;
    /** How many rows the value help holds. */
    position: number;
    /** The fields whose value an owner or a constant fixes. */
    fixed: ReadonlySet<string>;
    /** Whether the row may hold a value in a field; any that fits the field when absent. */
    accepts?: (field: SchemaProperty, value: JsonValue) => boolean;
}

/**
 * The texts of the codes of a service. A code keeps the first text it gets, so showing the texts again after codes have
 * moved changes only the rows whose code changed.
 */
export interface CodeNames {
    /**
     * Give every text field the text of the code beside it. Supplied rows, keys, enumerations, relationship ends and
     * projected cells are never written.
     *
     * @param resources the rows
     * @param projectedProperties properties whose values another entity supplied, by entity set
     * @returns the rows and the properties written, by entity set
     */
    show(
        resources: CodeTextReconciliation['resources'],
        projectedProperties?: CodeTextReconciliation['projectedProperties']
    ): CodeTextResult;
    /**
     * Give a copied row that takes another code the text of that code, and further values for the other codes of that
     * text. Without a text it keeps the copied one.
     *
     * @param added the row
     */
    nameAddedRow(added: AddedRow): void;
}

/** The codes of a row that show one text. */
interface TextRequest {
    entity: SchemaEntity;
    text: SchemaProperty;
    /** The best source of the text first. */
    codes: ReadonlyArray<HeldCode>;
    /** The text the row holds; absent in a copied row. */
    cell?: JsonValue;
    /** The first position of the entity set no row was generated for. */
    position: number;
    accepts: (text: string) => boolean;
}

/**
 * Collect the texts of the codes of a service, taken from supplied or fixed rows, a record bank or ICU name, or the first
 * generated text, and name the codes that turn up later in the same way.
 *
 * @param input the rows, the plan and what is fixed
 * @param drawValue draws a further value of a field, for a code no row names
 * @returns the texts, to show in rows
 */
export function codeNames(input: CodeTextReconciliation, drawValue?: DrawValue): CodeNames {
    const { graph } = input;
    const initial = textSites(input);
    const known = fixedTexts(input, initial);
    completeTexts(input, initial, known);
    // The codes of a field look for a text from the same position on, so each value is drawn once.
    const drawnTexts = new Map<string, JsonValue | undefined>();
    const drawText = (entitySetName: string, text: SchemaProperty, position: number): JsonValue | undefined => {
        const key = `${semanticPropertyKey(entitySetName, text.name)}:${position}`;
        if (!drawnTexts.has(key)) {
            drawnTexts.set(key, drawValue?.(entitySetName, text, position));
        }
        return drawnTexts.get(key);
    };

    // The first text the field would be given in a further row that names no other code; when all do, the one its cell
    // holds, or else the first.
    const furtherText = ({ entity, text, codes: [held], cell, position, accepts }: TextRequest): string | undefined => {
        const taken = known.taken.get(held.domain) ?? new Set();
        let first: string | undefined;
        // One draw more than there are texts finds a free one wherever the field has that many.
        for (let offset = 0; drawValue && offset <= taken.size; offset += 1) {
            const drawn = drawText(entity.entitySetName, text, position + offset);
            if (!isTextOf(drawn, held.code) || !accepts(drawn)) {
                continue;
            }
            if (!taken.has(drawn)) {
                return drawn;
            }
            first ??= drawn;
        }
        return isTextOf(cell, held.code) ? cell : first;
    };
    // The text of a row: that of a code with one, or else a further one.
    const textOf = (request: TextRequest): { text: string; named: boolean } | undefined => {
        const { entity, text, codes } = request;
        nameFromRecords(input, entity, text, codes, known);
        const namer = namerOf(known, codes);
        if (codes.length === 0) {
            return undefined;
        }
        const shown = namer ? known.texts.get(namer.key) : furtherText(request);
        return shown === undefined ? undefined : { text: shown, named: nameRow(known, codes, shown) };
    };

    return {
        show: (resources, projectedProperties): CodeTextResult => {
            const output: Record<string, ReadonlyArray<MockDataRow>> = { ...resources };
            const written = new Map<string, Set<string>>();
            const named = new Map<string, Set<string>>();
            const add = (target: Map<string, Set<string>>, entity: SchemaEntity, name: string): void => {
                target.set(entity.entitySetName, (target.get(entity.entitySetName) ?? new Set()).add(name));
            };
            const sites = textSites({ ...input, resources, projectedProperties });
            const shownIn = (site: TextSite, row: MockDataRow, index: number): ReturnType<typeof textOf> =>
                textOf({
                    entity: site.entity,
                    text: site.text,
                    codes: heldCodes(site, row),
                    cell: row[site.text.name],
                    position: site.rows.length,
                    accepts: () => site.writable[index]
                });
            // Any row may name a code, so every code has its text before the first is shown.
            nameFromFixedCells(sites, known, false);
            completeTexts(input, sites, known);
            for (const site of sites) {
                site.rows.forEach((row, index) => site.generated[index] && shownIn(site, row, index));
            }
            for (const site of sites) {
                const { entity, text, writable } = site;
                let changed = false;
                const next = (output[entity.entitySetName] ?? []).map((row, index) => {
                    const shown = writable[index] ? shownIn(site, row, index) : undefined;
                    const value = shown?.text === undefined ? undefined : fittedText(text, shown.text);
                    if (value === undefined || value === row[text.name]) {
                        return row;
                    }
                    changed = true;
                    if (shown?.named) {
                        add(named, entity, text.name);
                    }
                    return Object.freeze({ ...row, [text.name]: value });
                });
                if (changed) {
                    output[entity.entitySetName] = Object.freeze(next);
                    add(written, entity, text.name);
                }
            }
            return { resources: Object.freeze(output), written, named };
        },
        nameAddedRow: (added): void => {
            const { entity, row, copied, position, fixed, accepts } = added;
            const keptFields = protectedPropertyNames(graph, entity);
            const isOpen = ({ name }: SchemaProperty): boolean => !fixed.has(name) && !keptFields.has(name);
            for (const { text, codes } of hasCodeTexts(entity) ? codeTexts(entity) : []) {
                const isNew = ({ name }: SchemaProperty): boolean => codeKey(row[name]) !== codeKey(copied[name]);
                if (!codes.some(isNew)) {
                    continue;
                }
                // The codes of one text name one record, so a copied code gives way to a further one of its field.
                for (const code of codes.filter((candidate) => !isNew(candidate) && isOpen(candidate))) {
                    const further = ownValueSource(code)
                        ? undefined
                        : drawValue?.(entity.entitySetName, code, position);
                    const isCode = codeKey(further) !== undefined && codeKey(copied[code.name]) !== undefined;
                    if (further !== undefined && isCode && (accepts?.(code, further) ?? true)) {
                        row[code.name] = further;
                    }
                }
                const fits = (name: string): boolean => {
                    const value = fittedText(text, name);
                    return value !== undefined && (accepts?.(text, value) ?? true);
                };
                const held = heldCodes({ codes: siteCodes(graph, entity, codes) }, row);
                if (!isOpen(text)) {
                    // The text the owner fixes names the codes that are new.
                    const given = fixed.has(text.name) ? row[text.name] : undefined;
                    held.filter(({ property, code }) => isNew(property) && isTextOf(given, code)).forEach((code) =>
                        rememberText(known, [code], String(given), false)
                    );
                    continue;
                }
                const shown = textOf({ entity, text, codes: held, position, accepts: fits });
                const value = shown && fits(shown.text) ? fittedText(text, shown.text) : undefined;
                if (value !== undefined) {
                    row[text.name] = value;
                }
            }
        }
    };
}
