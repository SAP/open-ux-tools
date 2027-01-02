import { sha256Uint32 } from '../hash.js';
import { lazy } from '../lazy.js';
import { sharesParty } from '../quality/field-words.js';
import type { SchemaEntity, SchemaGraph, SchemaProperty } from '../schema/graph.js';
import { isIbanCountry, packagedBanks, type PackagedBanks } from '../semantics/bank-store.js';
import { semanticPropertyKey } from '../semantics/classifier.js';
import { semanticRules } from '../semantics/rule-store.js';
import { entityRowDraw, semanticRowContext, semanticValue, type SemanticRowContext } from '../semantics/value-banks.js';
import type {
    ExistingMockData,
    JsonValue,
    MockDataRow,
    SemanticClassification,
    SyntheticSampleDataset
} from '../types.js';
import { generatedRowFlags } from './authored.js';
import { textFieldOf } from '../schema/code-texts.js';
import { DRAFT_KEY_PROPERTY_NAMES } from '../spec/draft.js';
import { displayName } from './code-list-metadata.js';
import { isCountryCodeField, matchingCountry, sharedContext } from './coherence.js';
import { propertyValueIsValid } from './constraints.js';
import { valueInFieldForm } from './facet-form.js';
import { protectedPropertyNames } from './rows.js';

type Location = PackagedBanks['locations'][number];

/** A field that follows the row's context and the role that fills it. */
interface ContextField {
    property: SchemaProperty;
    role: string;
}

/** A country field of an entity and the place fields that follow it. */
interface PlaceGroup {
    country: SchemaProperty;
    places: ReadonlyArray<ContextField>;
    /** The key country of the record (`OwnerCountry` of an `OwnerAddress`), which a free country follows. */
    keyCountry?: SchemaProperty;
}

/** The person a row describes: the field that names them and the fields that follow it. */
interface PersonGroup {
    name: ContextField;
    followers: ReadonlyArray<ContextField>;
}

/** The roles that hold the name of a person or a part of it. */
const PERSON_NAME_ROLES: ReadonlySet<string> = new Set(['person_first_name', 'person_last_name', 'person_full_name']);
/** The roles whose values a person's name decides. */
const PERSON_ROLES: ReadonlySet<string> = new Set([...PERSON_NAME_ROLES, 'email']);

/** The bank locations by upper-case country code and by upper-case city. */
const locationIndex = lazy(() => {
    const locations = packagedBanks().locations;
    return {
        byCountry: new Map(locations.map((location) => [location.country.toUpperCase(), location])),
        byCity: new Map(locations.map((location) => [location.city.toUpperCase(), location]))
    };
});

/**
 * The location a place value names: a city of the bank, or the country of an IBAN (its first two letters) or of a BIC
 * (its letters 5 and 6).
 *
 * @param role the place field's role
 * @param value its value
 * @returns the location, or undefined when the value names none
 */
function locationNamedBy(role: string, value: JsonValue | undefined): Location | undefined {
    if (typeof value !== 'string') {
        return undefined;
    }
    const { byCity, byCountry } = locationIndex();
    if (role === 'city') {
        return byCity.get(value.trim().toUpperCase());
    }
    if (role === 'iban') {
        return byCountry.get(value.slice(0, 2));
    }
    return role === 'bic' && /^[A-Z]{6}/u.test(value) ? byCountry.get(value.slice(4, 6)) : undefined;
}

/**
 * The country field a place field follows: for a place of the record itself the matching country field, for
 * a place of another party (a bank) only the country field of that party.
 *
 * @param entity the place field's entity
 * @param property the place field
 * @param role its planned role
 * @param countries the entity's country fields
 * @returns the country field, or undefined when the field follows none
 */
function countryOf(
    entity: SchemaEntity,
    property: SchemaProperty,
    role: string,
    countries: ReadonlyArray<SchemaProperty>
): SchemaProperty | undefined {
    const { leafRoles, contextLeafRoles } = semanticRules().geography;
    if (leafRoles.has(role)) {
        return matchingCountry(property, countries);
    }
    const shared = contextLeafRoles.has(role)
        ? countries.filter((country) => sharesParty(entity.name, property, country))
        : [];
    return shared.length > 0 ? matchingCountry(property, shared) : undefined;
}

/**
 * The country fields of an entity and the place fields each one anchors. A country field is planned with
 * the geography anchor role, or is named as a country code and has no other role; a place field is
 * planned with a geography leaf role. A group's key country is another country field in the entity's key
 * that shares a context word with the group's country or the entity (`OwnerCountry` of `OwnerAddress`): the
 * country the record belongs to.
 *
 * @param entity the entity
 * @param classifications planned roles by `EntitySet.Property`
 * @returns the groups, one per country field with place fields
 */
function placeGroups(
    entity: SchemaEntity,
    classifications: ReadonlyMap<string, SemanticClassification>
): ReadonlyArray<PlaceGroup> {
    const { anchorRole } = semanticRules().geography;
    const roleOf = (property: SchemaProperty): string | undefined =>
        classifications.get(semanticPropertyKey(entity.entitySetName, property.name))?.role;
    const countries = entity.properties.filter((property) => {
        const role = roleOf(property);
        return (
            property.primitiveType === 'string' &&
            (role === anchorRole || ((role === undefined || role === 'unknown') && isCountryCodeField(property)))
        );
    });
    const places = new Map<SchemaProperty, ContextField[]>();
    for (const property of entity.properties) {
        const role = roleOf(property);
        const country = role === undefined ? undefined : countryOf(entity, property, role, countries);
        if (country && role !== undefined && !countries.includes(property)) {
            places.set(country, [...(places.get(country) ?? []), { property, role }]);
        }
    }
    return [...places].map(([country, fields]) => {
        const keyCountry = countries.find(
            (candidate) =>
                candidate !== country && candidate.isKey && sharedContext(country, candidate, entity.name) > 0
        );
        return { country, places: fields, ...(keyCountry ? { keyCountry } : {}) };
    });
}

/**
 * The person a row describes, as its metadata tells: the text of the row's only key names a person. The text of any
 * other code names somebody else (the customer of an order), so nothing of the row follows it. A field follows when it
 * is the only one of its role and not the text of another code.
 *
 * @param entity the entity
 * @param classifications planned roles by `EntitySet.Property`
 * @returns the name and its followers, or undefined when the rows describe no person
 */
function personGroup(
    entity: SchemaEntity,
    classifications: ReadonlyMap<string, SemanticClassification>
): PersonGroup | undefined {
    const keys = entity.properties.filter(
        ({ isKey, name }) => isKey && !DRAFT_KEY_PROPERTY_NAMES.has(name.toLowerCase())
    );
    const text = keys.length === 1 ? textFieldOf(entity, keys[0]) : undefined;
    const fields = entity.properties.flatMap((property): ContextField[] => {
        const role = classifications.get(semanticPropertyKey(entity.entitySetName, property.name))?.role;
        return role !== undefined && PERSON_ROLES.has(role) ? [{ property, role }] : [];
    });
    const name = fields.find(({ property, role }) => property === text && PERSON_NAME_ROLES.has(role));
    if (!name) {
        return undefined;
    }
    const texts = new Set(entity.properties.map((code) => textFieldOf(entity, code)));
    const followers = fields.filter(
        ({ property, role }) =>
            !texts.has(property) && !property.isKey && fields.filter((other) => other.role === role).length === 1
    );
    return followers.length > 0 ? { name, followers } : undefined;
}

/** What anchoring the context of rows reads. */
export interface RowContextAnchoring {
    graph: SchemaGraph;
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    existingData: Readonly<Record<string, ExistingMockData>>;
    /** Planned roles by `EntitySet.Property`. */
    classifications: ReadonlyMap<string, SemanticClassification>;
    seed: number;
    /** Properties whose values another entity supplied, by entity set: never written, read as given. */
    projectedProperties?: ReadonlyMap<string, ReadonlySet<string>>;
    /** The host's sample dataset, whose role samples take precedence as in generation. */
    sampleDataset?: SyntheticSampleDataset;
}

/** The rows after anchoring and the properties whose values were written, by entity set. */
export interface RowContextResult {
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    written: ReadonlyMap<string, ReadonlySet<string>>;
}

/** One row being anchored and what may be written in it. */
interface RowAnchoring {
    input: RowContextAnchoring;
    entity: SchemaEntity;
    row: Record<string, JsonValue>;
    rowIndex: number;
    /** Whether a field of this row may be written. */
    writable: (property: SchemaProperty) => boolean;
    written: Set<string>;
}

/**
 * Write a value in the form of its field when the field accepts it and it differs from the current one.
 *
 * @param anchoring the row
 * @param property the field
 * @param role the field's planned role
 * @param value the value
 */
function write(anchoring: RowAnchoring, property: SchemaProperty, role: string | undefined, value: JsonValue): void {
    const formed = typeof value === 'string' ? valueInFieldForm(property, role, value) : value;
    if (formed !== undefined && formed !== anchoring.row[property.name] && propertyValueIsValid(property, formed)) {
        anchoring.row[property.name] = formed;
        anchoring.written.add(property.name);
    }
}

/**
 * The location of a country value, when the location bank knows it.
 *
 * @param value the country value
 * @returns the location, or undefined
 */
function locationOfCountry(value: JsonValue | undefined): Location | undefined {
    return typeof value === 'string' ? locationIndex().byCountry.get(value.trim().toUpperCase()) : undefined;
}

/**
 * Anchor the place fields of one country field in one row. A free country follows a fixed place value
 * that names a location, else the record's key country when a location knows it, else the country of its IBAN when its
 * own has none; every free place field is then drawn from the location of the row's country, or left empty when no
 * location knows that country. A code that names no country contradicts no place, so the place fields keep their values.
 *
 * @param anchoring the row
 * @param group the country field and its place fields
 */
function anchorGroup(anchoring: RowAnchoring, group: PlaceGroup): void {
    const { input, entity, row, rowIndex, writable } = anchoring;
    if (writable(group.country)) {
        const named = group.places
            .filter(({ property }) => !writable(property))
            .map(({ property, role }) => locationNamedBy(role, row[property.name]))
            .find((location) => location !== undefined);
        const iban = isIbanCountry(row[group.country.name])
            ? undefined
            : group.places.find(({ role }) => role === 'iban');
        const anchor =
            named ??
            (group.keyCountry && locationOfCountry(row[group.keyCountry.name])) ??
            (iban && locationNamedBy('iban', row[iban.property.name]));
        if (anchor) {
            const countryKey = semanticPropertyKey(entity.entitySetName, group.country.name);
            write(anchoring, group.country, input.classifications.get(countryKey)?.role, anchor.country);
        }
    }
    const country = row[group.country.name];
    if (typeof country !== 'string' || country.trim() === '') {
        return;
    }
    const location = locationOfCountry(country);
    if (!location && displayName('en', 'region', country.trim().toUpperCase()) === undefined) {
        return;
    }
    const context = location && { ...drawnContext(anchoring), location };
    for (const { property, role } of group.places.filter((place) => writable(place.property))) {
        const hash = sha256Uint32(`${input.seed}:${entity.entitySetName}:${property.name}:${rowIndex}`);
        const value = context ? semanticValue(role, property, context, hash, rowIndex) : undefined;
        // A required field keeps the valid value it was generated with: an empty one would fail its role.
        if (value !== undefined) {
            write(anchoring, property, role, value);
        } else if (property.nullable) {
            write(anchoring, property, role, null);
        }
    }
}

/**
 * The context a row was drawn in.
 *
 * @param anchoring the row
 * @returns the context
 */
function drawnContext(anchoring: RowAnchoring): SemanticRowContext {
    const { input, entity, rowIndex } = anchoring;
    return semanticRowContext(
        sha256Uint32(`${input.seed}:${entity.entitySetName}:${rowIndex}`),
        input.sampleDataset,
        undefined,
        undefined,
        entityRowDraw(input.seed, entity.entitySetName, rowIndex)
    );
}

/**
 * A person whose names are written as a mail address can hold them: `Zoë van D'Arcy` becomes `Zoe van DArcy`.
 *
 * @param person the row's context
 * @returns the context, or undefined when a name has no letters an address can hold
 */
function addressablePerson(person: SemanticRowContext): SemanticRowContext | undefined {
    const [givenName, familyName] = [person.givenName, person.familyName].map((name) =>
        name
            .normalize('NFKD')
            .replaceAll(/[^a-z0-9 -]/giu, '')
            .trim()
    );
    return givenName && familyName ? { ...person, givenName, familyName } : undefined;
}

/**
 * Let the other names and the e-mail of the person a row describes follow the name beside its key, which a value help
 * or another row may have given. Fields that agree with that name already get the value they hold.
 *
 * @param anchoring the row
 * @param group the name and its followers
 */
function anchorPerson(anchoring: RowAnchoring, group: PersonGroup): void {
    const { name, followers } = group;
    const { input, entity, row, rowIndex, writable } = anchoring;
    const words = String(row[name.property.name] ?? '')
        .split(/\s+/u)
        .filter(Boolean);
    if (words.length === 0 || (name.role === 'person_full_name' && words.length === 1)) {
        return;
    }
    const drawn = drawnContext(anchoring);
    const held = (role: string): string | undefined => {
        const field = followers.find((follower) => follower.role === role);
        const value = field && row[field.property.name];
        return typeof value === 'string' && value !== '' ? value : undefined;
    };
    const names = {
        person_first_name: [words.join(' '), held('person_last_name') ?? drawn.familyName],
        person_last_name: [held('person_first_name') ?? drawn.givenName, words.join(' ')],
        person_full_name: [words[0], words.slice(1).join(' ')]
    }[name.role] ?? [drawn.givenName, drawn.familyName];
    // A name written in capitals is still the name the row was drawn with.
    const isDrawn = names.join(' ').toLowerCase() === `${drawn.givenName} ${drawn.familyName}`.toLowerCase();
    const context = isDrawn ? drawn : { ...drawn, givenName: names[0], familyName: names[1] };
    for (const { property, role } of followers.filter((follower) => writable(follower.property))) {
        const hash = sha256Uint32(`${input.seed}:${entity.entitySetName}:${property.name}:${rowIndex}`);
        const person = role === 'email' ? addressablePerson(context) : context;
        const value = person && semanticValue(role, property, person, hash, rowIndex);
        if (value !== undefined) {
            write(anchoring, property, role, value);
        }
    }
}

/**
 * Make the fields of every generated row follow what is settled about it: its place fields the row's country through
 * the country's location record, and the names and e-mail of the person it describes the name beside its key. A fixed
 * country decides, optional place fields of a country no location knows stay empty while required ones keep their
 * value, and supplied rows, keys, enumerations, relationship ends and projected cells are never written.
 *
 * @param input the rows, the plan and what is fixed
 * @returns the rows and the properties written, by entity set
 */
export function anchorRowContext(input: RowContextAnchoring): RowContextResult {
    const output: Record<string, ReadonlyArray<MockDataRow>> = { ...input.resources };
    const written = new Map<string, Set<string>>();
    for (const entity of input.graph.entities) {
        const rows = input.resources[entity.entitySetName];
        const groups = rows ? placeGroups(entity, input.classifications) : [];
        const person = rows ? personGroup(entity, input.classifications) : undefined;
        if (!rows || (groups.length === 0 && !person)) {
            continue;
        }
        const fixed = protectedPropertyNames(input.graph, entity);
        input.projectedProperties?.get(entity.entitySetName)?.forEach((name) => fixed.add(name));
        const generated = generatedRowFlags(entity, rows, input.existingData);
        const entityWritten = new Set<string>();
        output[entity.entitySetName] = Object.freeze(
            rows.map((source, rowIndex) => {
                const anchoring: RowAnchoring = {
                    input,
                    entity,
                    row: { ...source },
                    rowIndex,
                    writable: (property) => generated[rowIndex] && !fixed.has(property.name),
                    written: new Set()
                };
                groups.forEach((group) => anchorGroup(anchoring, group));
                if (person && generated[rowIndex]) {
                    anchorPerson(anchoring, person);
                }
                anchoring.written.forEach((name) => entityWritten.add(name));
                return anchoring.written.size > 0 ? Object.freeze(anchoring.row) : source;
            })
        );
        if (entityWritten.size > 0) {
            written.set(entity.entitySetName, entityWritten);
        }
    }
    return { resources: Object.freeze(output), written };
}
