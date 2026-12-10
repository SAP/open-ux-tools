import { MigrationError } from '../../src/utils/migration-utils.js';
import { MigrationErrorCode, getNodeErrorCode } from '../../src/utils/error-codes.js';

describe('MigrationError with explicit error codes', () => {
    describe('MigrationError constructor', () => {
        it('should require explicit error code parameter', () => {
            const error = new Error('Test error');
            const migrationError = new MigrationError(error, 'test.ts', false, MigrationErrorCode.MIGRATION_FAILED);

            expect(migrationError.code).toBe(MigrationErrorCode.MIGRATION_FAILED);
            expect(migrationError.message).toBeDefined();
            expect(typeof migrationError.message).toBe('string');
        });

        it('should use UNKNOWN_ERROR as default when no code provided', () => {
            const error = new Error('Test error');
            const migrationError = new MigrationError(error, 'test.ts');

            expect(migrationError.code).toBe(MigrationErrorCode.UNKNOWN_ERROR);
        });

        it('should accept all valid MigrationErrorCode values', () => {
            const testCases = [
                MigrationErrorCode.ENOENT,
                MigrationErrorCode.MANIFEST_PARSE_ERROR,
                MigrationErrorCode.JSON_PARSE_ERROR,
                MigrationErrorCode.YAML_PARSE_ERROR,
                MigrationErrorCode.COPY_FILES_FAILED,
                MigrationErrorCode.COMMIT_FAILED,
                MigrationErrorCode.TYPESCRIPT_SETUP_FAILED,
                MigrationErrorCode.MIGRATION_FAILED,
                MigrationErrorCode.PROJECT_INFO_FAILED,
                MigrationErrorCode.NOT_SUITABLE_FOR_MIGRATION
            ];

            testCases.forEach((code) => {
                const error = new Error('Test error');
                const migrationError = new MigrationError(error, 'test.ts', false, code);
                expect(migrationError.code).toBe(code);
            });
        });

        it('should work with filesystem error codes', () => {
            const error = new Error('Test error');
            const migrationError = new MigrationError(error, 'test.ts', false, MigrationErrorCode.ENOENT);

            expect(migrationError.code).toBe(MigrationErrorCode.ENOENT);
        });

        it('should preserve error code through error chain', () => {
            const originalError = new Error('Original error');
            const migrationError = new MigrationError(
                originalError,
                'manifest.json',
                false,
                MigrationErrorCode.MANIFEST_PARSE_ERROR
            );

            expect(migrationError.code).toBe(MigrationErrorCode.MANIFEST_PARSE_ERROR);
            expect(migrationError.message).toBeDefined();
            expect(typeof migrationError.message).toBe('string');
        });
    });

    describe('getNodeErrorCode with fallback patterns', () => {
        it('should extract ENOENT from filesystem errors', () => {
            const enoentError = Object.assign(new Error('ENOENT: no such file'), { code: 'ENOENT' });
            const code = getNodeErrorCode(enoentError);
            expect(code).toBe(MigrationErrorCode.ENOENT);
        });

        it('should return null for non-filesystem errors', () => {
            const genericError = new Error('Generic error');
            const code = getNodeErrorCode(genericError);
            expect(code).toBeNull();
        });

        it('should handle EACCES permission errors', () => {
            const eaccesError = Object.assign(new Error('EACCES: permission denied'), { code: 'EACCES' });
            const code = getNodeErrorCode(eaccesError);
            expect(code).toBe(MigrationErrorCode.EACCES);
        });

        it('should handle EEXIST file exists errors', () => {
            const eexistError = Object.assign(new Error('EEXIST: file exists'), { code: 'EEXIST' });
            const code = getNodeErrorCode(eexistError);
            expect(code).toBe(MigrationErrorCode.EEXIST);
        });

        it('should return null for unknown error codes', () => {
            const unknownError = Object.assign(new Error('Unknown'), { code: 'UNKNOWN_CODE' });
            const code = getNodeErrorCode(unknownError);
            expect(code).toBeNull();
        });
    });

    describe('Error code usage patterns in catch blocks', () => {
        it('should demonstrate filesystem error with fallback pattern', () => {
            // Simulates: catch (e) { getNodeErrorCode(e) ?? MigrationErrorCode.COPY_FILES_FAILED }
            const fsError = Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
            const code = getNodeErrorCode(fsError) ?? MigrationErrorCode.COPY_FILES_FAILED;
            expect(code).toBe(MigrationErrorCode.ENOENT);
        });

        it('should demonstrate generic error with fallback pattern', () => {
            // Simulates: catch (e) { getNodeErrorCode(e) ?? MigrationErrorCode.COPY_FILES_FAILED }
            const genericError = new Error('Generic error');
            const code = getNodeErrorCode(genericError) ?? MigrationErrorCode.COPY_FILES_FAILED;
            expect(code).toBe(MigrationErrorCode.COPY_FILES_FAILED);
        });

        it('should demonstrate JSON parse error pattern', () => {
            // Simulates: catch (e) { getNodeErrorCode(e) ?? MigrationErrorCode.JSON_PARSE_ERROR }
            const parseError = new SyntaxError('Unexpected token');
            const code = getNodeErrorCode(parseError) ?? MigrationErrorCode.JSON_PARSE_ERROR;
            expect(code).toBe(MigrationErrorCode.JSON_PARSE_ERROR);
        });

        it('should demonstrate migration failed fallback', () => {
            // Simulates: catch (e) { getNodeErrorCode(e) ?? MigrationErrorCode.MIGRATION_FAILED }
            const unknownError = new Error('Unknown migration error');
            const code = getNodeErrorCode(unknownError) ?? MigrationErrorCode.MIGRATION_FAILED;
            expect(code).toBe(MigrationErrorCode.MIGRATION_FAILED);
        });

        it('should demonstrate commit failed fallback', () => {
            // Simulates: catch (error) { getNodeErrorCode(error) ?? MigrationErrorCode.COMMIT_FAILED }
            const commitError = new Error('Commit failed');
            const code = getNodeErrorCode(commitError) ?? MigrationErrorCode.COMMIT_FAILED;
            expect(code).toBe(MigrationErrorCode.COMMIT_FAILED);
        });

        it('should demonstrate TypeScript setup failed fallback', () => {
            // Simulates: catch (err) { getNodeErrorCode(err) ?? MigrationErrorCode.TYPESCRIPT_SETUP_FAILED }
            const tsError = new Error('TypeScript setup failed');
            const code = getNodeErrorCode(tsError) ?? MigrationErrorCode.TYPESCRIPT_SETUP_FAILED;
            expect(code).toBe(MigrationErrorCode.TYPESCRIPT_SETUP_FAILED);
        });

        it('should demonstrate project info failed fallback', () => {
            // Simulates: catch (error) { getNodeErrorCode(error) ?? MigrationErrorCode.PROJECT_INFO_FAILED }
            const projectError = new Error('Project info extraction failed');
            const code = getNodeErrorCode(projectError) ?? MigrationErrorCode.PROJECT_INFO_FAILED;
            expect(code).toBe(MigrationErrorCode.PROJECT_INFO_FAILED);
        });
    });

    describe('Error code validation', () => {
        it('should ensure all MigrationErrorCode values are strings', () => {
            const codes = Object.values(MigrationErrorCode);
            codes.forEach((code) => {
                expect(typeof code).toBe('string');
                expect(code.length).toBeGreaterThan(0);
            });
        });

        it('should ensure MigrationErrorCode enum has expected values', () => {
            expect(MigrationErrorCode.ENOENT).toBe('ENOENT');
            expect(MigrationErrorCode.MIGRATION_FAILED).toBe('MIGRATION_FAILED');
            expect(MigrationErrorCode.UNKNOWN_ERROR).toBe('UNKNOWN_ERROR');
        });

        it('should work with all filesystem error codes', () => {
            const fsCodes = ['ENOENT', 'EACCES', 'EEXIST', 'EBUSY', 'EISDIR', 'ENOTDIR', 'EPERM'];
            fsCodes.forEach((code) => {
                const error = Object.assign(new Error(`${code} error`), { code });
                const result = getNodeErrorCode(error);
                expect(result).toBe(code);
            });
        });
    });
});
