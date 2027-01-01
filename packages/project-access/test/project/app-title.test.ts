import { jest } from '@jest/globals';
import type * as fileIndexType from '../../src/file/index.js';
import type * as uxI18nType from '@sap-ux/i18n';
import type * as i18nType from '../../src/project/i18n/i18n.js';
import type { Manifest } from '../../src/types/index.js';

const mockReadJSON = jest.fn<typeof fileIndexType.readJSON>();
jest.unstable_mockModule('../../src/file/index.js', () => ({
    readJSON: mockReadJSON
}));

const mockGetPropertiesI18nBundle = jest.fn<typeof uxI18nType.getPropertiesI18nBundle>();
const realUxI18n = await import('@sap-ux/i18n');
jest.unstable_mockModule('@sap-ux/i18n', () => ({
    ...realUxI18n,
    getPropertiesI18nBundle: mockGetPropertiesI18nBundle
}));

const mockGetI18nPropertiesPaths = jest.fn<typeof i18nType.getI18nPropertiesPaths>();
jest.unstable_mockModule('../../src/project/i18n/i18n.js', () => ({
    getI18nPropertiesPaths: mockGetI18nPropertiesPaths
}));

const { resolveApplicationTitle } = await import('../../src/project/app-title.js');

const WEBAPP_PATH = '/project/webapp';
const I18N_PATH = '/project/webapp/i18n/i18n.properties';

function makeManifest(title?: string): Manifest {
    return {
        'sap.app': { id: 'app', type: 'application', title, applicationVersion: { version: '1.0.0' } }
    } as unknown as Manifest;
}

function makeBundle(key: string, value: string): uxI18nType.I18nBundle {
    return {
        [key]: [{ filePath: I18N_PATH, key: { value: key }, value: { value } } as uxI18nType.I18nEntry]
    };
}

describe('resolveApplicationTitle()', () => {
    beforeEach(() => {
        mockReadJSON.mockReset();
        mockGetPropertiesI18nBundle.mockReset();
        mockGetI18nPropertiesPaths.mockReset();
    });

    test('when webappPath provided and title is a plain string, returns the plain string without i18n lookup', async () => {
        mockReadJSON.mockResolvedValue(makeManifest('My App'));

        const result = await resolveApplicationTitle({ webappPath: WEBAPP_PATH });

        expect(result).toBe('My App');
        expect(mockGetI18nPropertiesPaths).not.toHaveBeenCalled();
    });

    test('when webappPath provided and title is an i18n key, returns value resolved from bundle', async () => {
        mockReadJSON.mockResolvedValue(makeManifest('{{appTitle}}'));
        mockGetI18nPropertiesPaths.mockResolvedValue({ 'sap.app': I18N_PATH, models: {} });
        mockGetPropertiesI18nBundle.mockResolvedValue(makeBundle('appTitle', 'My Resolved App'));

        const result = await resolveApplicationTitle({ webappPath: WEBAPP_PATH });

        expect(result).toBe('My Resolved App');
    });

    test('when i18n key is absent from bundle, returns undefined', async () => {
        mockReadJSON.mockResolvedValue(makeManifest('{{missingKey}}'));
        mockGetI18nPropertiesPaths.mockResolvedValue({ 'sap.app': I18N_PATH, models: {} });
        mockGetPropertiesI18nBundle.mockResolvedValue({});

        const result = await resolveApplicationTitle({ webappPath: WEBAPP_PATH });

        expect(result).toBeUndefined();
    });

    test('when manifest is pre-parsed and title is a plain string, returns plain string without re-reading manifest', async () => {
        const manifest = makeManifest('Direct Title');

        const result = await resolveApplicationTitle({ manifest, webappPath: WEBAPP_PATH });

        expect(mockReadJSON).not.toHaveBeenCalled();
        expect(result).toBe('Direct Title');
    });

    test('when manifest is pre-parsed and title is an i18n key, resolves without re-reading manifest', async () => {
        const manifest = makeManifest('{{appTitle}}');
        mockGetI18nPropertiesPaths.mockResolvedValue({ 'sap.app': I18N_PATH, models: {} });
        mockGetPropertiesI18nBundle.mockResolvedValue(makeBundle('appTitle', 'Resolved'));

        const result = await resolveApplicationTitle({ manifest, webappPath: WEBAPP_PATH });

        expect(mockReadJSON).not.toHaveBeenCalled();
        expect(result).toBe('Resolved');
    });

    test('when sap.app.title is absent, returns undefined', async () => {
        mockReadJSON.mockResolvedValue(makeManifest(undefined));

        const result = await resolveApplicationTitle({ webappPath: WEBAPP_PATH });

        expect(result).toBeUndefined();
    });

    test('when i18n properties file cannot be read, returns undefined', async () => {
        mockReadJSON.mockResolvedValue(makeManifest('{{appTitle}}'));
        mockGetI18nPropertiesPaths.mockResolvedValue({ 'sap.app': I18N_PATH, models: {} });
        mockGetPropertiesI18nBundle.mockRejectedValue(new Error('ENOENT: file not found'));

        const result = await resolveApplicationTitle({ webappPath: WEBAPP_PATH });

        expect(result).toBeUndefined();
    });

    test('when title has embedded i18n token, returns token resolved within the string', async () => {
        mockReadJSON.mockResolvedValue(makeManifest('44 {{appTitle}}'));
        mockGetI18nPropertiesPaths.mockResolvedValue({ 'sap.app': I18N_PATH, models: {} });
        mockGetPropertiesI18nBundle.mockResolvedValue(makeBundle('appTitle', 'My App'));

        const result = await resolveApplicationTitle({ webappPath: WEBAPP_PATH });

        expect(result).toBe('44 My App');
    });

    test('when title has embedded i18n token that is absent from bundle, returns undefined', async () => {
        mockReadJSON.mockResolvedValue(makeManifest('44 {{missingKey}}'));
        mockGetI18nPropertiesPaths.mockResolvedValue({ 'sap.app': I18N_PATH, models: {} });
        mockGetPropertiesI18nBundle.mockResolvedValue({});

        const result = await resolveApplicationTitle({ webappPath: WEBAPP_PATH });

        expect(result).toBeUndefined();
    });

    test('when title has multiple embedded i18n tokens, returns all resolved', async () => {
        mockReadJSON.mockResolvedValue(makeManifest('App {{prefix}} and {{suffix}}'));
        mockGetI18nPropertiesPaths.mockResolvedValue({ 'sap.app': I18N_PATH, models: {} });
        mockGetPropertiesI18nBundle.mockResolvedValue({
            ...makeBundle('prefix', 'Hello'),
            ...makeBundle('suffix', 'World')
        });

        const result = await resolveApplicationTitle({ webappPath: WEBAPP_PATH });

        expect(result).toBe('App Hello and World');
    });

    test('when title has multiple embedded tokens and one is missing, returns undefined', async () => {
        mockReadJSON.mockResolvedValue(makeManifest('{{resolved}} and {{missing}}'));
        mockGetI18nPropertiesPaths.mockResolvedValue({ 'sap.app': I18N_PATH, models: {} });
        mockGetPropertiesI18nBundle.mockResolvedValue(makeBundle('resolved', 'OK'));

        const result = await resolveApplicationTitle({ webappPath: WEBAPP_PATH });

        expect(result).toBeUndefined();
    });

    describe('token syntax edge cases', () => {
        const edgeCaseBundle: uxI18nType.I18nBundle = {
            ...makeBundle('prefix', 'My'),
            ...makeBundle('appTitle', 'Travel'),
            ...makeBundle('app.title', 'Dotted'),
            ...makeBundle('special', 'a$&b{{}}$1')
        };

        beforeEach(() => {
            mockGetI18nPropertiesPaths.mockResolvedValue({ 'sap.app': I18N_PATH, models: {} });
            mockGetPropertiesI18nBundle.mockResolvedValue(edgeCaseBundle);
        });

        test.each([
            {
                name: 'two tokens only (starts and ends with a token)',
                title: '{{prefix}} {{appTitle}}',
                expected: 'My Travel'
            },
            { name: 'two tokens with a separator', title: '{{prefix}} - {{appTitle}}', expected: 'My - Travel' },
            { name: 'spaces inside braces', title: '{{ prefix }} {{ appTitle }}', expected: 'My Travel' },
            { name: 'spaces inside braces in a whole-string token', title: '{{ appTitle }}', expected: 'Travel' },
            { name: 'dotted keys', title: '{{prefix}} {{app.title}}', expected: 'My Dotted' },
            { name: 'special characters in the value', title: '{{special}} {{prefix}}', expected: 'a$&b{{}}$1 My' }
        ])('when title has $name, returns the resolved title', async ({ title, expected }) => {
            mockReadJSON.mockResolvedValue(makeManifest(title));

            const result = await resolveApplicationTitle({ webappPath: WEBAPP_PATH });

            expect(result).toBe(expected);
        });

        test.each([
            { name: 'empty braces', title: '{{}}' },
            { name: 'unclosed opening braces', title: '{{ foo' },
            { name: 'stray closing braces', title: 'foo }}' }
        ])('when title has $name, returns the raw title without i18n lookup', async ({ title }) => {
            mockReadJSON.mockResolvedValue(makeManifest(title));

            const result = await resolveApplicationTitle({ webappPath: WEBAPP_PATH });

            expect(result).toBe(title);
            expect(mockGetI18nPropertiesPaths).not.toHaveBeenCalled();
        });
    });
});
