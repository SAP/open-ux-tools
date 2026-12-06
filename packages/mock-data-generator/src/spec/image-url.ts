import type { SchemaProperty } from '../schema/graph.js';

/** `UI.IsImageURL`: the field holds the address of an image, which a Fiori app shows as one. */
const IS_IMAGE_URL_SUFFIX = '.isimageurl';

/** A self-contained raster or SVG image address (RFC 2397 `data:` URL, base64). */
const IMAGE_DATA_URL = /^data:image\/(?:svg\+xml|png|jpeg|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/u;

/**
 * Whether a field is annotated as an image address (`UI.IsImageURL`, enabled).
 *
 * @param property the field
 * @returns true for an image address field of string type
 * @see https://github.com/SAP/odata-vocabularies/blob/main/vocabularies/UI.md
 */
export function isImageUrlField(property: SchemaProperty): boolean {
    return (
        property.primitiveType === 'string' &&
        property.annotations.some(
            ({ term, value }) =>
                term.toLowerCase().endsWith(IS_IMAGE_URL_SUFFIX) && value !== false && value !== 'false'
        )
    );
}

/**
 * Whether a value is a self-contained image address.
 *
 * @param value the value
 * @returns true for a base64 `data:image/...` URL
 */
export function isImageDataUrl(value: string): boolean {
    return IMAGE_DATA_URL.test(value);
}
