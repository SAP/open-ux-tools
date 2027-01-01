import { isRecord } from '../guards.js';

/** An element of a parsed XML document: its attributes and children by name. */
export type XmlRecord = Record<string, unknown>;

/**
 * Normalize an XML child that may occur once or repeat.
 *
 * @param value - A node, an array of nodes or nothing.
 * @returns The nodes, as an array; empty for anything else.
 */
export function asArray(value: unknown): XmlRecord[] {
    if (Array.isArray(value)) {
        return value.filter(isRecord);
    }
    return isRecord(value) ? [value] : [];
}
