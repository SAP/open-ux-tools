import { readFileSync } from 'node:fs';
import { serializeFieldContextV3 } from '../../training/common/runtime.mjs';
import {
    CODE,
    NO_TYPE,
    examplesOfCodes,
    examplesOfType,
    examplesWithoutType,
    textTypeBanks,
    textTypeHead,
    wordsOf
} from '../../training/text-types/text-types.mjs';

const source = JSON.parse(readFileSync(new URL('../../training/text-types/text-types.json', import.meta.url), 'utf8'));
const store = JSON.parse(readFileSync(new URL('../../resources/banks/value-banks.v2.json', import.meta.url), 'utf8'));
const packaged = JSON.parse(
    readFileSync(new URL('../../resources/models/classifier/text-type-head.json', import.meta.url), 'utf8')
);
const typeOf = (id) => source.types.find((type) => type.id === id);

describe('synthetic field contexts of a text type', () => {
    test('hold every authored field name once and then variations, the same on every run', () => {
        // Given a type with a wording of its own
        const type = typeOf('plant-name');
        // When its examples are expanded twice
        const examples = examplesOfType(source, type, 60);
        // Then they start with the authored names, vary after them and repeat exactly
        expect(examples).toHaveLength(60);
        expect(examples.slice(0, type.fields.length).map((context) => context.propertyName)).toEqual(type.fields);
        expect(new Set(examples.map((context) => serializeFieldContextV3(context))).size).toBeGreaterThan(50);
        expect(examplesOfType(source, type, 60)).toEqual(examples);
    });

    test('name many subjects when the wording is general', () => {
        // Given a type whose wording goes with any subject, when it is expanded
        const examples = examplesOfType(source, typeOf('status-name'), 60);
        // Then it gets more examples, most of them with a subject before the type's own words
        expect(examples).toHaveLength(120);
        expect(examples.filter((context) => wordsOf(context.propertyName).length > 2).length).toBeGreaterThan(60);
    });

    test('teach codes of no known kind apart from fields nothing fits', () => {
        // Given the endings of both, when their examples are expanded
        const endsWith = (examples, endings) => examples.some(({ label }) => endings.some((x) => label?.endsWith(x)));
        const codes = examplesOfCodes(source, 4);
        const others = examplesWithoutType(source, 4);
        // Then each set shows its own endings and never those of the other
        expect(endsWith(codes, source.codeEndings)).toBe(true);
        expect(endsWith(others, source.otherEndings)).toBe(true);
        expect(source.codeEndings.filter((ending) => source.otherEndings.includes(ending))).toEqual([]);
    });

    test('give some fields a description, a data element or a value that is required', () => {
        const examples = examplesOfType(source, typeOf('plant-name'), 120);
        for (const shown of ['description', 'dataElement']) {
            const share = examples.filter((context) => context[shown] !== undefined).length / examples.length;
            expect(share).toBeGreaterThan(0);
            expect(share).toBeLessThan(0.5);
        }
        expect(new Set(examples.map(({ nullable }) => nullable))).toEqual(new Set([true, false]));
    });
});

describe('packaged text types', () => {
    test('match the authored types, and their banks match the store', () => {
        // Given the authored types and what the package ships
        const authored = source.types.map(({ id }) => id);
        // Then the head knows exactly these types and each has its bank
        const kinds = source.roleKinds.map(({ role }) => `role:${role}`);
        expect(packaged.labels.filter((label) => ![NO_TYPE, CODE, ...kinds].includes(label)).sort()).toEqual(
            [...authored].sort()
        );
        for (const [key, bank] of Object.entries(textTypeBanks(source))) {
            expect(store.banks[key]).toEqual(bank);
        }
        expect(authored.filter((id) => store.banks[`concept:${id}`] === undefined)).toEqual([]);
    });

    test('refuse a type authored twice or a repeated value', () => {
        const type = { id: 'a', valueKind: 'name', fields: ['A'], labels: [], entities: [], values: ['x', 'y'] };
        expect(() => textTypeBanks({ types: [type, type] })).toThrow('authored twice');
        expect(() => textTypeBanks({ types: [{ ...type, values: ['x', 'x'] }] })).toThrow('repeats a value');
    });
});

describe('textTypeHead', () => {
    test('keeps the encoder contract and rounds the trained layers', () => {
        const trained = {
            labels: ['a', NO_TYPE],
            hidden: { weights: [[0.123456, -1]], bias: [0.00004] },
            coef: [[1.00005], [2]],
            intercept: [0, 0.5]
        };
        const source = { types: [{ id: 'a', roles: ['city'] }, { id: 'b' }, { id: 'c', generic: true }] };
        expect(textTypeHead(trained, source, { dim: 2 }, 0.75)).toEqual({
            format: 'mockgen-text-type-head',
            version: 1,
            dim: 2,
            certainty: 0.75,
            labels: ['a', NO_TYPE],
            roles: { a: ['city'], b: [] },
            hidden: { weights: [[0.1235, -1]], bias: [0] },
            coef: [[1.0001], [2]],
            intercept: [0, 0.5]
        });
    });
});
