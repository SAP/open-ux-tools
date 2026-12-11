const CONTINUATION_PREFIX = '##';
const MAX_WORD_CHARACTERS = 100;
const ASCII_PUNCTUATION = /[!-/:-@[-`{-~]/;

interface MiniLmTokenizer {
    /** Encode text into the input ids, attention mask and token type ids of the model, with boundary tokens. */
    encodeForModel(text: string): {
        inputIds: ReadonlyArray<number>;
        attentionMask: ReadonlyArray<number>;
        tokenTypeIds: ReadonlyArray<number>;
    };
}

/**
 * Lowercase text and split it into words and punctuation marks.
 *
 * @param text input text
 * @returns the basic tokens
 */
function basicTokens(text: string): string[] {
    const result: string[] = [];
    let current = '';
    for (const character of text.toLowerCase()) {
        if (/\s/u.test(character)) {
            if (current) {
                result.push(current);
            }
            current = '';
        } else if (ASCII_PUNCTUATION.test(character)) {
            if (current) {
                result.push(current);
            }
            current = '';
            result.push(character);
        } else {
            current += character;
        }
    }
    if (current) {
        result.push(current);
    }
    return result;
}

/**
 * Split a word greedily into the longest vocabulary word pieces.
 *
 * @param word one basic token
 * @param vocabulary token ids by piece
 * @returns the pieces, or a single unknown token when the word cannot be covered
 */
function wordPieces(word: string, vocabulary: ReadonlyMap<string, number>): string[] {
    if (word.length > MAX_WORD_CHARACTERS) {
        return ['[UNK]'];
    }
    if (vocabulary.has(word)) {
        return [word];
    }
    const result: string[] = [];
    let start = 0;
    while (start < word.length) {
        let end = word.length;
        let match: string | undefined;
        while (end > start) {
            const candidate = `${start === 0 ? '' : CONTINUATION_PREFIX}${word.slice(start, end)}`;
            if (vocabulary.has(candidate)) {
                match = candidate;
                break;
            }
            end -= 1;
        }
        if (!match) {
            return ['[UNK]'];
        }
        result.push(match);
        start = end;
    }
    return result;
}

/**
 * Minimal uncased WordPiece tokenizer matching the MiniLM encoder.
 *
 * @param vocabularyText vocabulary file content, one token per line
 * @param maxWordPieceTokens longest encoded sequence including boundary tokens; unbounded when absent
 * @returns the tokenizer
 * @throws {TypeError} when the token budget is below two
 */
export function createMiniLmTokenizer(vocabularyText: string, maxWordPieceTokens?: number): MiniLmTokenizer {
    if (maxWordPieceTokens !== undefined && (!Number.isSafeInteger(maxWordPieceTokens) || maxWordPieceTokens < 2)) {
        throw new TypeError('MiniLM token budget must include at least two boundary tokens');
    }
    const vocabulary = new Map(
        vocabularyText
            .split('\n')
            .map((token) => token.trimEnd())
            .filter(Boolean)
            .map((token, index) => [token, index])
    );
    for (const required of ['[UNK]', '[CLS]', '[SEP]']) {
        if (!vocabulary.has(required)) {
            throw new TypeError(`MiniLM vocabulary is missing ${required}`);
        }
    }
    return Object.freeze({
        encodeForModel: (text: string) => {
            const pieces = basicTokens(text).flatMap((word) => wordPieces(word, vocabulary));
            const bounded = maxWordPieceTokens === undefined ? pieces : pieces.slice(0, maxWordPieceTokens - 2);
            // Word pieces are vocabulary entries or `[UNK]`, and the special tokens were checked above.
            const inputIds = ['[CLS]', ...bounded, '[SEP]'].map((token) => vocabulary.get(token) as number);
            return Object.freeze({
                inputIds: Object.freeze(inputIds),
                attentionMask: Object.freeze(new Array<number>(inputIds.length).fill(1)),
                tokenTypeIds: Object.freeze(new Array<number>(inputIds.length).fill(0))
            });
        }
    });
}
