import type { SchemaProperty } from '../../src/schema/graph.js';
import { fieldCode } from '../../src/semantics/code-shape.js';
import { semanticRowContext, semanticValue } from '../../src/semantics/value-banks.js';

const field = (name: string, more: Partial<SchemaProperty> = {}): SchemaProperty => ({
    name,
    primitiveType: 'string',
    nullable: true,
    isKey: false,
    annotations: [],
    ...more
});

describe('the code of a field', () => {
    it.each([
        { name: 'WardRoundID', maxLength: 10, form: /^WR\d{4}$/u },
        { name: 'BerthNumber', maxLength: 4, form: /^B\d{3}$/u },
        { name: 'ReturnDeskKey', maxLength: 1, form: /^[A-D]$/u },
        { name: 'Xw1', maxLength: undefined, form: /^X\d{5}$/u }
    ])('has the initials of $name and fits its length', ({ name, maxLength, form }) => {
        expect(fieldCode(field(name, { maxLength }), 41)).toMatch(form);
    });

    it.each(['WardRoundID', 'BerthNumber', 'ReturnDeskKey', 'Xw1'])(
        'gives every row its own identifier in %s, though nothing says what it identifies',
        (name) => {
            // Given a field that only is some identifier, when thirty rows are written
            const values = Array.from({ length: 30 }, (_, row) =>
                semanticValue('business_identifier', field(name, { maxLength: 10 }), semanticRowContext(row), row, row)
            );
            // Then each is a code of the field and none repeats
            expect(new Set(values).size).toBe(30);
            expect(values.every((value) => /^[A-Z]+\d+$/u.test(String(value)))).toBe(true);
        }
    );

    it('is a full digit sequence where the field holds one', () => {
        const digits = field('ArticleNumber', {
            maxLength: 10,
            annotations: [{ term: 'Common.IsDigitSequence', value: true }]
        });
        expect(semanticValue('business_identifier', digits, semanticRowContext(1), 1)).toMatch(/^\d{10}$/u);
    });
});

describe('the user name of a key', () => {
    it.each([12, 8, 4])('is numbered and fits %i characters, so no two rows share one', (maxLength) => {
        // Given a key that holds users, when more rows are written than there are names
        const key = field('Kx', { isKey: true, maxLength });
        const values = Array.from({ length: 90 }, (_, row) =>
            semanticValue('audit_user', key, semanticRowContext(row), row, row)
        );
        // Then every row has its own user
        expect(new Set(values).size).toBe(90);
        expect(values.every((value) => /^[A-Z]+\d\d$/u.test(String(value)) && String(value).length <= maxLength)).toBe(
            true
        );
        // And a field that only refers to a user keeps the plain name
        expect(semanticValue('audit_user', field('Kx'), semanticRowContext(1), 1, 1)).toMatch(/^[A-Z]+$/u);
    });
});
