import { sha256 } from '../common/io.mjs';

/** The label of examples that hold a code or number no bank has values for. */
export const CODE = 'code';
/** The label of examples no type fits: technical values, dates and names without meaning. */
export const NO_TYPE = 'unknown';

/** How many times more examples a type of general wording needs than one with a wording of its own. */
const GENERAL_FACTOR = 2;
/** Examples of codes, and examples without a type, for every example count of one type. */
const CODE_FACTOR = 30;
const NO_TYPE_FACTOR = 20;

/** How many times more examples a kind of value a role writes needs than a type: it goes with every subject. */
const ROLE_KIND_FACTOR = 3;

/**
 * A repeatable random source (mulberry32) for one purpose.
 * @param {string} purpose what the numbers are drawn for; seeds the source
 * @returns {{ chance: (share: number) => boolean, pick: <T>(items: T[]) => T }} draws
 */
export function randomSource(purpose) {
    let state = Number.parseInt(sha256(purpose).slice(0, 8), 16);
    const next = () => {
        state = (state + 0x6d2b79f5) | 0;
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
    return {
        chance: (share) => next() < share,
        pick: (items) => items[Math.floor(next() * items.length)]
    };
}

/**
 * The words of a technical name.
 * @param {string} name camel case or underscored name
 * @returns {string[]} its words
 */
export function wordsOf(name) {
    return name
        .replaceAll('_', ' ')
        .replaceAll(/([a-z0-9])([A-Z])/gu, '$1 $2')
        .split(' ')
        .filter(Boolean);
}

/**
 * Write words as a technical name in one of the styles services use, mostly camel case.
 * @param {string[]} words words
 * @param {ReturnType<typeof randomSource>} random draws
 * @returns {string} the name
 */
function technicalName(words, random) {
    if (words.length === 1) {
        return words[0];
    }
    const camel = words.join('');
    return random.pick([
        ...Array(5).fill(camel),
        `${words.slice(0, -1).join('')}_${words.at(-1)}`,
        words.join('_'),
        `${words[0].toLowerCase()}${words.slice(1).join('')}`,
        words.join('_').toUpperCase()
    ]);
}

/**
 * Shorten some of the words the way SAP names do.
 * @param {string[]} words words
 * @param {Record<string, string>} abbreviations short form by word
 * @param {ReturnType<typeof randomSource>} random draws
 * @returns {string[]} the words, some of them abbreviated
 */
function shortened(words, abbreviations, random) {
    return words.map((word) => (random.chance(0.6) ? (abbreviations[word] ?? word) : word));
}

/** Words the names of views combine with their subject. */
const VIEW_NAME_PARTS = [
    'Item',
    'Header',
    'Assignment',
    'Overview',
    'Monitor',
    'Management',
    'Central',
    'Analytics',
    'Details',
    'Worklist',
    'Active',
    'Planning',
    'Market',
    'Object',
    'Distribution',
    'Version',
    'Simulation',
    'Procurement',
    'Settlement',
    'Compliance'
];

/**
 * An entity name in one of the forms services use: plain, with a layer prefix, a search help name or shortened.
 * @param {string} name plain entity name
 * @param {Record<string, string>} abbreviations short form by word
 * @param {ReturnType<typeof randomSource>} random draws
 * @returns {string} the entity name
 */
function entityName(name, abbreviations, random) {
    const words = wordsOf(name);
    const short = (length) => words.map((word) => abbreviations[word] ?? word.slice(0, length));
    const ending = random.pick(['Type', 'VH', 'ValueHelp', 'UIType', 'Result', '', '', 'List', 'Query', 'TP', 'Set']);
    const plain = `${name}${ending}`;
    const layer = random.pick(['I_', 'C_', 'P_', 'R_', 'A_']);
    // View names run several shortened subjects together.
    const joined = Array.from({ length: random.pick([1, 2, 3]) }, () =>
        random.pick(VIEW_NAME_PARTS).slice(0, random.pick([2, 3, 4, 8]))
    );
    return random.pick([
        ...Array(9).fill(plain),
        ...Array(3).fill(`${layer}${plain}`),
        ...Array(4).fill(`${layer}${short(random.pick([2, 4, 5])).join('')}${joined.join('')}${ending}`),
        `${layer}${joined.join('')}${name}`.toUpperCase(),
        `VH_SH_${short(3).join('').toUpperCase()}`,
        `${short(4).join('')}Type`
    ]);
}

/**
 * The entities examples are drawn from: the subjects and the entities of every type, so that the words of the field and
 * not its entity decide the type.
 * @param {object} source parsed `text-types.json`
 * @returns {string[]} plain entity names
 */
function entityPool(source) {
    const subjects = [...source.subjects, ...source.describedSubjects, ...source.codedSubjects];
    return [
        ...subjects.map((subject) => subject.replaceAll(' ', '')),
        ...source.types.flatMap((type) => type.entities)
    ];
}

/**
 * The field context of one example. As in real metadata, some fields are required, and some have a description besides
 * their label or name the data element they are based on.
 * @param {string} entity entity name
 * @param {string} property property name
 * @param {string | undefined} label field label
 * @param {ReturnType<typeof randomSource>} random draws
 * @param {string[]} descriptions wordings the description is drawn from
 * @returns {object} v3 field context
 */
function fieldContext(entity, property, label, random, descriptions) {
    const description = random.chance(0.2) ? random.pick(descriptions) : undefined;
    const dataElement = wordsOf(property)
        .map((word) => word.slice(0, 4))
        .join('_')
        .toUpperCase();
    return {
        inputFormat: 'v3',
        entityName: entity,
        propertyName: property,
        primitiveType: 'string',
        nullable: random.chance(0.75),
        isKey: false,
        facets: {},
        annotations: [],
        linkedMetadataPaths: [],
        relationshipParticipation: [],
        neighbors: [],
        ...(label ? { label } : {}),
        ...(description && description !== label ? { description } : {}),
        ...(random.chance(0.08) ? { dataElement } : {})
    };
}

/**
 * The words of one example's field name beyond the authored ones: another ending, a subject or a qualifier.
 * @param {object} source parsed `text-types.json`
 * @param {object} type authored type
 * @param {string} subject what the entity is about
 * @param {ReturnType<typeof randomSource>} random draws
 * @returns {string[]} words of the field name
 */
function variedWords(source, type, subject, random) {
    let words = wordsOf(random.pick(type.fields));
    const ending = words.length > 1 && source.textEndings.includes(words.at(-1));
    if (random.chance(ending ? 0.55 : 0.2) && type.naming !== 'bare' && type.naming !== 'code') {
        words = [...(ending ? words.slice(0, -1) : words), ...wordsOf(random.pick(source.textEndings))];
    }
    if (type.naming === 'general' && random.chance(0.85)) {
        words = [...subject.split(' '), ...words];
    } else if ((type.naming === undefined || type.naming === 'code') && random.chance(0.4)) {
        words = [random.pick(source.qualifiers), ...words];
    }
    return random.chance(0.35) ? shortened(words, source.abbreviations, random) : words;
}

/**
 * The label of one example, or undefined for a field without one.
 * @param {object} source parsed `text-types.json`
 * @param {object} type authored type
 * @param {string} subject what the entity is about
 * @param {ReturnType<typeof randomSource>} random draws
 * @returns {string | undefined} the label
 */
function variedLabel(source, type, subject, random) {
    if (!random.chance(0.78)) {
        return undefined;
    }
    if (random.chance(0.35)) {
        return random.pick(source.blandLabels);
    }
    const label = random.pick(type.labels);
    const prefixed = random.chance(type.naming === 'general' ? 0.5 : 0.25) ? `${subject} ${label}` : label;
    return random.chance(0.1) ? shortened(prefixed.split(' '), source.abbreviations, random).join(' ') : prefixed;
}

/**
 * Synthetic field contexts of one type: every authored field name once, then variations of them.
 * @param {object} source parsed `text-types.json`
 * @param {object} type authored type
 * @param {number} count examples per type
 * @returns {object[]} v3 field contexts
 */
export function examplesOfType(source, type, count) {
    const random = randomSource(`text-type:${type.id}`);
    const general = type.naming === 'general';
    const entities = entityPool(source);
    return Array.from({ length: general ? count * GENERAL_FACTOR : count }, (_, index) => {
        const described = general && random.chance(0.55);
        const subject = random.pick(described ? source.describedSubjects : source.subjects);
        const entity = random.pick(random.chance(general ? 0.2 : 0.35) ? type.entities : entities);
        // A field called just `Name` or `Description` holds what its entity is about.
        if (index >= type.fields.length && type.naming === undefined && index % 12 === 0) {
            const label = random.chance(0.4) ? random.pick(source.blandLabels) : undefined;
            return fieldContext(
                entityName(type.entities[0], source.abbreviations, random),
                random.pick(source.bareNames),
                label,
                random,
                type.labels
            );
        }
        const property =
            index < type.fields.length
                ? type.fields[index]
                : technicalName(variedWords(source, type, subject, random), random);
        return fieldContext(
            entityName(entity, source.abbreviations, random),
            property,
            variedLabel(source, type, subject, random),
            random,
            type.labels
        );
    });
}

/**
 * The subjects of fields that no type is named after.
 * @param {object} source parsed `text-types.json`
 * @returns {string[]} subjects
 */
function subjectPool(source) {
    return [...source.subjects, ...source.describedSubjects, ...source.codedSubjects];
}

/**
 * Synthetic field contexts named by a subject and an ending, as codes and technical values are.
 * @param {object} source parsed `text-types.json`
 * @param {string[]} endings the endings of the names
 * @param {number} count number of examples
 * @param {ReturnType<typeof randomSource>} random draws
 * @param {string[]} [subjects] the subjects of the names
 * @returns {object[]} v3 field contexts
 */
function examplesByEnding(source, endings, count, random, subjects = subjectPool(source)) {
    const entities = entityPool(source);
    return Array.from({ length: count }, () => {
        const subject = random.pick(subjects);
        const ending = random.pick(endings);
        const words = [...(random.chance(0.7) ? subject.split(' ') : []), ...ending.split(' ')];
        const label = random.pick([
            undefined,
            ending,
            `${subject} ${ending}`,
            subject,
            'Code',
            'ID',
            'Short Descript.'
        ]);
        const named = random.chance(0.3) ? shortened(words, source.abbreviations, random) : words;
        return fieldContext(
            entityName(random.pick(entities), source.abbreviations, random),
            technicalName(named, random),
            label,
            random,
            [`${subject} ${ending}`, ending]
        );
    });
}

/**
 * Synthetic field contexts of codes and numbers of any subject, a field called just by its subject (`Division`) among
 * them.
 * @param {object} source parsed `text-types.json`
 * @param {number} count examples per type
 * @returns {object[]} v3 field contexts
 */
export function examplesOfCodes(source, count) {
    const random = randomSource('text-type:code');
    const subjects = subjectPool(source);
    const typed = new Set(source.types.flatMap(({ fields }) => fields));
    const entities = entityPool(source);
    const bare = Array.from({ length: count * 3 }, () => random.pick(subjects))
        .filter((subject) => !typed.has(subject.replaceAll(' ', '')))
        .map((subject) =>
            fieldContext(
                entityName(random.pick(entities), source.abbreviations, random),
                technicalName(subject.split(' '), random),
                random.pick([undefined, subject]),
                random,
                [subject]
            )
        );
    return [...examplesByEnding(source, source.codeEndings, count * CODE_FACTOR, random), ...bare];
}

/**
 * Synthetic field contexts of a kind of value a role writes, such as a country key: every authored name once, then the
 * names after subjects of any kind.
 * @param {object} source parsed `text-types.json`
 * @param {{ role: string, fields: string[], labels: string[] }} kind authored kind
 * @param {number} count examples per type
 * @returns {object[]} v3 field contexts
 */
export function examplesOfRoleKind(source, { role, fields, labels }, count) {
    const random = randomSource(`role-kind:${role}`);
    const subjects = [...subjectPool(source), ...typeSubjects(source)];
    const entities = entityPool(source);
    return Array.from({ length: count * ROLE_KIND_FACTOR }, (_, index) => {
        const field = index < fields.length ? fields[index] : random.pick(fields);
        const subject = random.pick(subjects);
        const words = index < fields.length || random.chance(0.35) ? [] : subject.split(' ');
        const label = random.pick(labels);
        return fieldContext(
            entityName(random.pick(entities), source.abbreviations, random),
            index < fields.length ? field : technicalName([...words, ...wordsOf(field)], random),
            random.pick([undefined, label, label, label, `${subject} ${label}`, 'Name']),
            random,
            labels
        );
    });
}

/**
 * The subjects the fields of types are named after (`Bank` of `BankKey`). A subject says nothing about the kind of
 * value: a bank's country is no bank.
 * @param {object} source parsed `text-types.json`
 * @returns {string[]} subjects
 */
function typeSubjects(source) {
    return source.types
        .flatMap(({ fields }) => fields.map((field) => wordsOf(field).slice(0, -1).join(' ')))
        .filter((subject) => subject !== '');
}

/**
 * Synthetic field contexts no type fits: technical values, dates and names without meaning.
 * @param {object} source parsed `text-types.json`
 * @param {number} count examples per type
 * @returns {object[]} v3 field contexts
 */
export function examplesWithoutType(source, count) {
    const random = randomSource('text-type:none');
    const entities = entityPool(source);
    const letters = [...'ABCDEFGHJKLMNPQRSTUVWXYZ'];
    const meaningless = Array.from({ length: count * 5 }, () => {
        const length = random.pick([2, 3, 4, 5, 6]);
        const name = `${Array.from({ length }, () => random.pick(letters)).join('')}${random.pick(['', '1', '2', '_3', '_X', '07'])}`;
        return fieldContext(
            entityName(random.pick(entities), source.abbreviations, random),
            name,
            random.pick([undefined, undefined, name]),
            random,
            [name]
        );
    });
    return [
        ...examplesByEnding(source, source.otherEndings, count * NO_TYPE_FACTOR, random),
        ...examplesByEnding(source, source.otherEndings, count * NO_TYPE_FACTOR, random, typeSubjects(source)),
        ...meaningless
    ];
}

/**
 * The value banks of the types that bring their own values; the others use a bank the store already has.
 * @param {object} source parsed `text-types.json`
 * @returns {Record<string, object>} `concept:<id>` banks
 * @throws {TypeError} when a type repeats a value or an id
 */
export function textTypeBanks(source) {
    const banks = {};
    const ids = new Set();
    for (const { id, valueKind, values, codes } of source.types) {
        if (ids.has(id)) {
            throw new TypeError(`text type ${id} is authored twice`);
        }
        ids.add(id);
        if (values === undefined) {
            continue;
        }
        if (new Set(values).size !== values.length) {
            throw new TypeError(`text type ${id} repeats a value`);
        }
        banks[`concept:${id}`] = {
            kind: 'concept',
            id,
            name: id.replaceAll('-', ' '),
            valueKind,
            types: ['string'],
            values,
            ...(codes ? { codes } : {})
        };
    }
    return banks;
}

/**
 * The packaged text-type head from a trained layer pair, with weights rounded to `digits` decimals.
 * @param {object} trained output of `ensemble_mlp_heads.py`
 * @param {object} source parsed `text-types.json`, which names the roles that write the same kind of value as a type
 * @param {object} contract encoder contract of the classifier head
 * @param {number} certainty probability from which a type decides a field
 * @param {number} [digits] decimals kept per weight
 * @returns {object} the head document
 */
export function textTypeHead(trained, source, contract, certainty, digits = 4) {
    const rounded = (values) => values.map((value) => Number(value.toFixed(digits)));
    return {
        format: 'mockgen-text-type-head',
        version: 1,
        ...contract,
        certainty,
        labels: trained.labels,
        roles: Object.fromEntries(
            source.types.filter(({ generic }) => !generic).map(({ id, roles = [] }) => [id, roles])
        ),
        hidden: { weights: trained.hidden.weights.map(rounded), bias: rounded(trained.hidden.bias) },
        coef: trained.coef.map(rounded),
        intercept: rounded(trained.intercept)
    };
}
