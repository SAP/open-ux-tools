/**
 * Standard error codes for migration errors, safe to send in telemetry.
 * These codes contain no PII, paths, or sensitive data.
 */
export const MigrationErrorCode = {
    // File system errors (Node.js error codes)
    ENOENT: 'ENOENT',
    EACCES: 'EACCES',
    EEXIST: 'EEXIST',
    EBUSY: 'EBUSY',
    EISDIR: 'EISDIR',
    ENOTDIR: 'ENOTDIR',
    EPERM: 'EPERM',

    // Parsing errors
    MANIFEST_PARSE_ERROR: 'MANIFEST_PARSE_ERROR',
    JSON_PARSE_ERROR: 'JSON_PARSE_ERROR',
    YAML_PARSE_ERROR: 'YAML_PARSE_ERROR',
    XML_PARSE_ERROR: 'XML_PARSE_ERROR',

    // Configuration errors
    UNSUPPORTED_FLOORPLAN: 'UNSUPPORTED_FLOORPLAN',
    MISSING_MANIFEST: 'MISSING_MANIFEST',
    MISSING_COMPONENT: 'MISSING_COMPONENT',
    MISSING_ODATA_SERVICE: 'MISSING_ODATA_SERVICE',
    INVALID_PROJECT_STRUCTURE: 'INVALID_PROJECT_STRUCTURE',

    // Migration process errors
    MIGRATION_FAILED: 'MIGRATION_FAILED',
    COMMIT_FAILED: 'COMMIT_FAILED',
    TYPESCRIPT_SETUP_FAILED: 'TYPESCRIPT_SETUP_FAILED',
    COPY_FILES_FAILED: 'COPY_FILES_FAILED',
    TEMPLATE_GENERATION_FAILED: 'TEMPLATE_GENERATION_FAILED',

    // Validation errors
    NOT_SUITABLE_FOR_MIGRATION: 'NOT_SUITABLE_FOR_MIGRATION',
    PROJECT_INFO_FAILED: 'PROJECT_INFO_FAILED',

    // Unknown/generic error
    UNKNOWN_ERROR: 'UNKNOWN_ERROR'
} as const;

// eslint-disable-next-line no-redeclare -- Intentional: type and const share name (common TS pattern)
export type MigrationErrorCode = (typeof MigrationErrorCode)[keyof typeof MigrationErrorCode];

// Pre-computed set of valid error code values for efficient lookup
const VALID_ERROR_CODES = new Set<string>(Object.values(MigrationErrorCode));

/**
 * Extracts a known MigrationErrorCode from an error object's code property.
 * Preserves both Node.js filesystem error codes (ENOENT, EACCES, etc.) and
 * application error codes (MANIFEST_PARSE_ERROR, etc.) if they are recognized.
 *
 * @param error - Error object that may have a code property
 * @returns The error code if it matches a known MigrationErrorCode, null otherwise
 */
export function getNodeErrorCode(error: unknown): MigrationErrorCode | null {
    if (error && typeof error === 'object' && 'code' in error && typeof error.code === 'string') {
        const code = error.code;
        if (VALID_ERROR_CODES.has(code)) {
            return code as MigrationErrorCode;
        }
    }
    return null;
}
