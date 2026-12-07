import { MigrationErrorCode, getNodeErrorCode } from '../../src/utils/error-codes.js';

describe('error-codes', () => {
    describe('MigrationErrorCode', () => {
        it('should export all standard error codes', () => {
            expect(MigrationErrorCode.ENOENT).toBe('ENOENT');
            expect(MigrationErrorCode.EACCES).toBe('EACCES');
            expect(MigrationErrorCode.EEXIST).toBe('EEXIST');
            expect(MigrationErrorCode.EBUSY).toBe('EBUSY');
            expect(MigrationErrorCode.EISDIR).toBe('EISDIR');
            expect(MigrationErrorCode.ENOTDIR).toBe('ENOTDIR');
            expect(MigrationErrorCode.EPERM).toBe('EPERM');
            expect(MigrationErrorCode.MANIFEST_PARSE_ERROR).toBe('MANIFEST_PARSE_ERROR');
            expect(MigrationErrorCode.JSON_PARSE_ERROR).toBe('JSON_PARSE_ERROR');
            expect(MigrationErrorCode.YAML_PARSE_ERROR).toBe('YAML_PARSE_ERROR');
            expect(MigrationErrorCode.XML_PARSE_ERROR).toBe('XML_PARSE_ERROR');
            expect(MigrationErrorCode.UNSUPPORTED_FLOORPLAN).toBe('UNSUPPORTED_FLOORPLAN');
            expect(MigrationErrorCode.MISSING_MANIFEST).toBe('MISSING_MANIFEST');
            expect(MigrationErrorCode.MISSING_COMPONENT).toBe('MISSING_COMPONENT');
            expect(MigrationErrorCode.MISSING_ODATA_SERVICE).toBe('MISSING_ODATA_SERVICE');
            expect(MigrationErrorCode.INVALID_PROJECT_STRUCTURE).toBe('INVALID_PROJECT_STRUCTURE');
            expect(MigrationErrorCode.MIGRATION_FAILED).toBe('MIGRATION_FAILED');
            expect(MigrationErrorCode.COMMIT_FAILED).toBe('COMMIT_FAILED');
            expect(MigrationErrorCode.TYPESCRIPT_SETUP_FAILED).toBe('TYPESCRIPT_SETUP_FAILED');
            expect(MigrationErrorCode.COPY_FILES_FAILED).toBe('COPY_FILES_FAILED');
            expect(MigrationErrorCode.TEMPLATE_GENERATION_FAILED).toBe('TEMPLATE_GENERATION_FAILED');
            expect(MigrationErrorCode.NOT_SUITABLE_FOR_MIGRATION).toBe('NOT_SUITABLE_FOR_MIGRATION');
            expect(MigrationErrorCode.PROJECT_INFO_FAILED).toBe('PROJECT_INFO_FAILED');
            expect(MigrationErrorCode.UNKNOWN_ERROR).toBe('UNKNOWN_ERROR');
        });
    });

    describe('getNodeErrorCode', () => {
        it('should extract Node.js filesystem error codes', () => {
            const enoentError = Object.assign(new Error('file not found'), { code: 'ENOENT' });
            expect(getNodeErrorCode(enoentError)).toBe('ENOENT');

            const eaccesError = Object.assign(new Error('permission denied'), { code: 'EACCES' });
            expect(getNodeErrorCode(eaccesError)).toBe('EACCES');

            const eexistError = Object.assign(new Error('file exists'), { code: 'EEXIST' });
            expect(getNodeErrorCode(eexistError)).toBe('EEXIST');
        });

        it('should extract application error codes from wrapped errors', () => {
            // Test that application error codes like MANIFEST_PARSE_ERROR are preserved
            const manifestError = Object.assign(new Error('Manifest parsing failed'), {
                code: 'MANIFEST_PARSE_ERROR'
            });
            expect(getNodeErrorCode(manifestError)).toBe('MANIFEST_PARSE_ERROR');

            const migrationError = Object.assign(new Error('Migration failed'), { code: 'MIGRATION_FAILED' });
            expect(getNodeErrorCode(migrationError)).toBe('MIGRATION_FAILED');

            const validationError = Object.assign(new Error('Not suitable'), {
                code: 'NOT_SUITABLE_FOR_MIGRATION'
            });
            expect(getNodeErrorCode(validationError)).toBe('NOT_SUITABLE_FOR_MIGRATION');
        });

        it('should return null for non-filesystem errors', () => {
            const genericError = new Error('generic error');
            expect(getNodeErrorCode(genericError)).toBeNull();

            const unknownCodeError = Object.assign(new Error('unknown'), { code: 'UNKNOWN_CODE' });
            expect(getNodeErrorCode(unknownCodeError)).toBeNull();
        });

        it('should return null for non-error values', () => {
            expect(getNodeErrorCode('string error')).toBeNull();
            expect(getNodeErrorCode(null)).toBeNull();
            expect(getNodeErrorCode(undefined)).toBeNull();
            expect(getNodeErrorCode(123)).toBeNull();
        });

        it('should handle errors with non-string code property', () => {
            const badCodeError = Object.assign(new Error('bad code'), { code: 123 });
            expect(getNodeErrorCode(badCodeError)).toBeNull();
        });
    });
});
