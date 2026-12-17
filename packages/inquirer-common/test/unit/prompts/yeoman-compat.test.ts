import { toYeomanQuestions } from '../../../src/prompts/yeoman-compat';

describe('toYeomanQuestions', () => {
    test('returns the questions unchanged at runtime', () => {
        const questions = [
            { type: 'list', name: 'a', message: 'a', choices: ['x'] },
            { type: 'autocomplete', name: 'b', message: 'b' },
            { type: 'input', name: 'c', message: 'c' }
        ];

        const result = toYeomanQuestions(questions);

        expect(result).toBe(questions);
        expect(result.map((question) => question.type)).toEqual(['list', 'autocomplete', 'input']);
    });
});
