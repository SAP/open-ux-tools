import { sha256Uint32 } from '../hash.js';
import type { SchemaGraph } from '../schema/graph.js';
import type { ExistingMockData, MockDataRow } from '../types.js';
import { generatedRowFlags } from './authored.js';
import { propertyValueIsValid } from './constraints.js';
import { protectedPropertyNames } from './rows.js';
import { isImageUrlField } from '../spec/image-url.js';

/** Background colours of the placeholder images; one is chosen per row, so rows do not all look the same. */
const BACKGROUNDS: ReadonlyArray<string> = Object.freeze([
    '#5b738b',
    '#7c5d9e',
    '#2f7d6b',
    '#a6653a',
    '#3f6fb5',
    '#9a4a5c',
    '#5d7f2f',
    '#6b6b6b'
]);

/**
 * A placeholder picture as a self-contained `data:` URL, so it renders without a request to any host.
 *
 * @param seed what chooses the picture's colour
 * @returns the image address
 */
export function placeholderImage(seed: string): string {
    const background = BACKGROUNDS[sha256Uint32(seed) % BACKGROUNDS.length];
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">` +
        `<rect width="96" height="96" fill="${background}"/>` +
        `<circle cx="34" cy="34" r="10" fill="#ffffff" fill-opacity="0.7"/>` +
        `<path d="M12 80 L40 50 L56 66 L66 56 L84 80 Z" fill="#ffffff" fill-opacity="0.7"/></svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
}

/** What writing image addresses reads. */
export interface ImageUrlInput {
    graph: SchemaGraph;
    resources: Readonly<Record<string, ReadonlyArray<MockDataRow>>>;
    existingData: Readonly<Record<string, ExistingMockData>>;
}

/**
 * Write a placeholder image into every generated cell of a field annotated `UI.IsImageURL`, over whatever the
 * model or the deterministic generator wrote there: no other value renders as an image. Supplied rows, keys and
 * relationship ends keep their values, and so does a field too short to hold the image.
 *
 * @param input the rows and the service
 * @returns the rows
 */
export function writeImageUrls(input: ImageUrlInput): Readonly<Record<string, ReadonlyArray<MockDataRow>>> {
    const { graph, existingData } = input;
    const output: Record<string, ReadonlyArray<MockDataRow>> = { ...input.resources };
    for (const entity of graph.entities) {
        const rows = output[entity.entitySetName];
        const fixed = protectedPropertyNames(graph, entity);
        const fields = entity.properties.filter((property) => isImageUrlField(property) && !fixed.has(property.name));
        if (!rows || fields.length === 0) {
            continue;
        }
        const generated = generatedRowFlags(entity, rows, existingData);
        output[entity.entitySetName] = Object.freeze(
            rows.map((row, index) => {
                if (!generated[index]) {
                    return row;
                }
                const updates = fields.flatMap((field): Array<[string, string]> => {
                    const image = placeholderImage(`${entity.entitySetName}:${field.name}:${index}`);
                    return propertyValueIsValid(field, image) ? [[field.name, image]] : [];
                });
                return updates.length === 0 ? row : Object.freeze({ ...row, ...Object.fromEntries(updates) });
            })
        );
    }
    return output;
}
