// Identifier forms: an identifier is a value with a last run of digits; values that differ only in that run share a
// form (`AC02`, `AC17`), and a new identifier of the form takes another number in the run.

/** Characters that end a line, as for `.` in a regular expression. */
const LINE_TERMINATORS = new Set(['\n', '\r', '\u2028', '\u2029']);

/**
 * The last run of ASCII digits of a value, as offsets `[start, end)`, within the first line holding a digit.
 * A linear scan, so long values cannot cause backtracking.
 *
 * @param value the value
 * @returns the run's offsets, or undefined when the value holds no digit
 */
export function lastDigitRun(value: string): { start: number; end: number } | undefined {
    let start = -1;
    let end = -1;
    for (let index = 0; index < value.length; index++) {
        const character = value.charAt(index);
        if (start >= 0 && LINE_TERMINATORS.has(character)) {
            break;
        }
        if (character >= '0' && character <= '9') {
            if (end !== index) {
                start = index;
            }
            end = index + 1;
        }
    }
    return start >= 0 ? { start, end } : undefined;
}

/**
 * Replace the last run of digits of a value (see `lastDigitRun`).
 *
 * @param value the value
 * @param replacement the replacement for the run's digits
 * @returns the value with its run replaced, or the value itself when it holds no digit
 */
function replaceLastDigitRun(value: string, replacement: (run: string) => string): string {
    const run = lastDigitRun(value);
    return run
        ? `${value.slice(0, run.start)}${replacement(value.slice(run.start, run.end))}${value.slice(run.end)}`
        : value;
}

/**
 * The form of an identifier: the value with its last digit run marked, so `AC02` and `AC17` share a form.
 *
 * @param value the identifier
 * @returns its form
 */
export function identifierForm(value: string): string {
    return replaceLastDigitRun(value, () => '#');
}

/**
 * A new identifier in the form of a model value: its last digit run takes the given number, zero-padded to
 * the run's width.
 *
 * @param value the model value whose form the identifier keeps
 * @param next the number to write
 * @returns the identifier
 */
export function renumbered(value: string, next: bigint): string {
    return replaceLastDigitRun(value, (run) => next.toString().padStart(run.length, '0'));
}
