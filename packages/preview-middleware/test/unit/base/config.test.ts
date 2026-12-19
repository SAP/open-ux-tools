import type { Manifest } from '@sap-ux/project-access';
import {
    DEFAULT_INTENT,
    DEFAULT_PATH,
    createFlpTemplateConfig,
    createTestTemplateConfig,
    generatePreviewFiles,
    generateSandboxAppConfig,
    getFlpConfigWithDefaults,
    getPreviewPaths,
    qualifiesForNewSandbox,
    remapResourcesForPath
} from '../../../src/base/config.js';
import { mergeTestConfigDefaults } from '../../../src/base/test.js';
import type { MiddlewareConfig } from '../../../src/index.js';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ToolsLogger } from '@sap-ux/logger';
import { tmpdir } from 'node:os';

import type { MiddlewareUtils } from '@ui5/server';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('config', () => {
    const manifest = {
        'sap.app': {
            id: 'my.app'
        }
    } as Manifest;
    const mockUtils = {
        getProject() {
            return {
                getSourcePath: () => tmpdir(),
                getType: () => 'application'
            };
        }
    } as unknown as MiddlewareUtils;
    describe('getFlpConfigWithDefaults', () => {
        test('minimum settings', () => {
            const flpConfig = getFlpConfigWithDefaults({}, mockUtils);
            expect(flpConfig).toMatchObject({
                path: DEFAULT_PATH,
                intent: DEFAULT_INTENT
            });
        });
        test('user configured path', () => {
            const path = '/test/flpSandbox.html';
            const intent = { object: 'myapp', action: 'myaction' };
            const flpConfig = getFlpConfigWithDefaults({ path, intent }, mockUtils);
            expect(flpConfig).toMatchObject({ path, intent });
        });
        test('component type: user path already containing namespace prefix is not double-prefixed', () => {
            const componentUtils = {
                getProject() {
                    return { getType: () => 'component', getNamespace: () => 'my/ns' };
                }
            } as unknown as MiddlewareUtils;
            const path = '/test-resources/my/ns/custom.html';
            const flpConfig = getFlpConfigWithDefaults({ path }, componentUtils);
            expect(flpConfig.path).toBe('/test-resources/my/ns/custom.html');
        });
        test('useNewSandbox defaults to false when not set', () => {
            expect(getFlpConfigWithDefaults({}).useNewSandbox).toBe(false);
        });
        test('useNewSandbox:false is preserved', () => {
            expect(getFlpConfigWithDefaults({ useNewSandbox: false }).useNewSandbox).toBe(false);
        });
        test('useNewSandbox:true is preserved', () => {
            expect(getFlpConfigWithDefaults({ useNewSandbox: true }).useNewSandbox).toBe(true);
        });
    });

    describe('createFlpTemplateConfig', () => {
        test('minimum settings', () => {
            const flpConfig = getFlpConfigWithDefaults({}, mockUtils);
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest);
            expect(templateConfig).toMatchSnapshot();
        });

        test('minimum settings with one reuse lib', () => {
            const flpConfig = getFlpConfigWithDefaults({}, mockUtils);
            const resources = { 'my.reuse.lib': '/custom/path/my.reuse.lib' };
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest, resources);
            expect(templateConfig).toMatchSnapshot();
        });

        test('ADP project does not include LocalStorageConnector', () => {
            const flpConfig = getFlpConfigWithDefaults({});
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest, {}, true);
            const connectorNames = templateConfig.ui5.flex
                .filter((c): c is { connector: string; layers: string[] } => 'connector' in c)
                .map((c) => c.connector);
            expect(connectorNames).not.toContain('LocalStorageConnector');
        });

        test('non-ADP project includes LocalStorageConnector', () => {
            const flpConfig = getFlpConfigWithDefaults({});
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest, {});
            const connectorNames = templateConfig.ui5.flex
                .filter((c): c is { connector: string; layers: string[] } => 'connector' in c)
                .map((c) => c.connector);
            expect(connectorNames).toContain('LocalStorageConnector');
        });

        test('init is converted to UI5 module ID for application type', () => {
            const flpConfig = getFlpConfigWithDefaults({ init: 'custom-init' }, mockUtils);
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest);
            expect(templateConfig.init).toBe('my/app/custom-init');
        });

        test('init with leading slash is converted to UI5 module ID for application type', () => {
            const flpConfig = getFlpConfigWithDefaults({ init: '/custom-init' }, mockUtils);
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest);
            expect(templateConfig.init).toBe('my/app/custom-init');
        });

        test('init is converted to UI5 module ID for component type', () => {
            const mockComponentUtils = {
                getProject() {
                    return {
                        getType: () => 'component',
                        getNamespace: () => 'my/app'
                    };
                }
            } as unknown as MiddlewareUtils;
            const flpConfig = getFlpConfigWithDefaults({ init: 'custom-init' }, mockComponentUtils);
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest, {}, false, false, mockComponentUtils);
            expect(templateConfig.init).toBe('my/app/custom-init');
        });

        test('init is undefined when not configured', () => {
            const flpConfig = getFlpConfigWithDefaults({}, mockUtils);
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest);
            expect(templateConfig.init).toBeUndefined();
        });
    });

    describe('createTestTemplateConfig', () => {
        test('minimum settings', () => {
            const config = mergeTestConfigDefaults({ framework: 'OPA5' }, mockUtils);
            const templateConfig = createTestTemplateConfig(config, manifest['sap.app'].id, 'sap_horizon');
            expect(templateConfig).toMatchObject({
                appBasePath: '..',
                rootBasePath: '..',
                framework: 'OPA5',
                id: manifest['sap.app'].id,
                initPath: 'opaTests.qunit.js',
                theme: 'sap_horizon'
            });
        });

        test('component type uses absolute appBasePath for resourceroots', () => {
            const mockComponentUtils = {
                getProject() {
                    return {
                        getType: () => 'component',
                        getNamespace: () => 'my/fe/v2/app'
                    };
                }
            } as unknown as MiddlewareUtils;
            const config = mergeTestConfigDefaults({ framework: 'QUnit' }, mockComponentUtils);
            const templateConfig = createTestTemplateConfig(config, 'my.fe.v2.app', 'sap_horizon', mockComponentUtils);
            expect(templateConfig).toMatchObject({
                appBasePath: '/resources/my/fe/v2/app',
                rootBasePath: '../../../../..',
                framework: 'QUnit',
                id: 'my.fe.v2.app',
                theme: 'sap_horizon'
            });
        });
    });

    describe('getPreviewPaths', () => {
        test('minimum settings', async () => {
            const paths = getPreviewPaths({}, undefined, mockUtils);
            expect(paths).toHaveLength(1);
            expect(paths[0]).toMatchObject({
                path: `${DEFAULT_PATH}#${DEFAULT_INTENT.object}-${DEFAULT_INTENT.action}`,
                type: 'preview'
            });
        });

        test('tests included and a custom path', async () => {
            const consoleSpyError = jest.spyOn(ToolsLogger.prototype, 'error').mockImplementation(() => {});
            const consoleSpyWarning = jest.spyOn(ToolsLogger.prototype, 'warn').mockImplementation(() => {});
            const config = {
                flp: {
                    path: '/test/flpSandbox.html',
                    intent: { object: 'myapp', action: 'myaction' }
                },
                rta: {
                    layer: 'CUSTOMER_BASE',
                    editors: [
                        { path: '/local/editor.html', developerMode: false },
                        { path: '/local/developerEditor.html', developerMode: true }
                    ]
                },
                editors: {
                    cardGenerator: {
                        path: '/local/cardGenerator.html'
                    }
                },
                test: [{ framework: 'OPA5' }]
            } as MiddlewareConfig;
            const previews = getPreviewPaths(config, undefined, mockUtils);
            expect(previews).toHaveLength(5);
            expect(
                previews.find(
                    ({ path }) =>
                        path === `${config?.flp?.path}#${config?.flp?.intent?.object}-${config?.flp?.intent?.action}`
                )
            ).toBeDefined();
            expect(previews.find(({ path }) => path === config?.editors?.rta?.endpoints[0]?.path)).toBeDefined();
            expect(previews.find(({ path }) => path === config?.editors?.rta?.endpoints[1]?.path)).toBeDefined();
            expect(consoleSpyError).toHaveBeenCalledWith(
                'developerMode is ONLY supported for SAP UI5 adaptation projects.'
            );
            expect(previews.find(({ path }) => path === config?.editors?.cardGenerator?.path)).toBeDefined();
            expect(consoleSpyWarning).toHaveBeenCalledWith('developerMode for /local/developerEditor.html disabled');
            expect(previews.find(({ path }) => path === '/test/opaTests.qunit.html')).toBeDefined();
            consoleSpyError.mockRestore();
            consoleSpyWarning.mockRestore();
        });

        test('paths missing a leading slash are sanitized with a leading slash', async () => {
            const config = {
                flp: {
                    path: 'test/flpSandbox.html',
                    intent: { object: 'myapp', action: 'myaction' }
                },
                rta: {
                    layer: 'CUSTOMER_BASE',
                    editors: [{ path: 'local/editor.html', developerMode: false }]
                },
                editors: {
                    cardGenerator: {
                        path: 'local/cardGenerator.html'
                    }
                },
                test: [{ framework: 'OPA5', path: 'test/opaTests.qunit.html' }]
            } as MiddlewareConfig;
            const previews = getPreviewPaths(config, undefined, mockUtils);
            // FLP path is normalized by getFlpConfigWithDefaults
            expect(previews.find(({ path }) => path === '/test/flpSandbox.html#myapp-myaction')).toBeDefined();
            // editor endpoint path gets a leading slash added
            expect(previews.find(({ path }) => path === '/local/editor.html')).toBeDefined();
            // card generator path gets a leading slash added
            expect(previews.find(({ path }) => path === '/local/cardGenerator.html')).toBeDefined();
            // test path gets a leading slash added
            expect(previews.find(({ path }) => path === '/test/opaTests.qunit.html')).toBeDefined();
            // all returned paths start with /
            previews.forEach(({ path }) => {
                expect(path.startsWith('/')).toBe(true);
            });
        });

        test('editor and card generator paths are prefixed for component project type', async () => {
            const componentUtils = {
                getProject() {
                    return {
                        getSourcePath: () => tmpdir(),
                        getType: () => 'component',
                        getNamespace: () => 'my/app'
                    };
                }
            } as unknown as MiddlewareUtils;
            const config = {
                editors: {
                    rta: {
                        layer: 'CUSTOMER_BASE',
                        endpoints: [{ path: '/editor.html', developerMode: false }]
                    },
                    cardGenerator: {
                        path: '/cardGenerator.html'
                    }
                }
            } as MiddlewareConfig;
            const previews = getPreviewPaths(config, undefined, componentUtils);
            expect(previews.find(({ path }) => path === '/test-resources/my/app/editor.html')).toBeDefined();
            expect(previews.find(({ path }) => path === '/test-resources/my/app/cardGenerator.html')).toBeDefined();
        });
    });

    describe('sanitizeConfig', () => {
        test('developerMode is preserved and no warning logged for CPE scenario (FE_FROM_SCRATCH)', () => {
            const consoleSpyError = jest.spyOn(ToolsLogger.prototype, 'error').mockImplementation(() => {});
            const consoleSpyWarning = jest.spyOn(ToolsLogger.prototype, 'warn').mockImplementation(() => {});
            const config = {
                editors: {
                    rta: {
                        layer: 'CUSTOMER_BASE',
                        options: { scenario: 'FE_FROM_SCRATCH' },
                        endpoints: [{ path: '/editor.html', developerMode: true }]
                    }
                }
            } as unknown as MiddlewareConfig;
            getPreviewPaths(config, undefined, mockUtils);
            expect(consoleSpyError).not.toHaveBeenCalled();
            expect(consoleSpyWarning).not.toHaveBeenCalledWith('developerMode for /editor.html disabled');
            expect(config.editors!.rta!.endpoints[0].developerMode).toBe(true);
            consoleSpyError.mockRestore();
            consoleSpyWarning.mockRestore();
        });

        test('developerMode is preserved and no warning logged for ADAPTATION_PROJECT scenario', () => {
            const consoleSpyError = jest.spyOn(ToolsLogger.prototype, 'error').mockImplementation(() => {});
            const consoleSpyWarning = jest.spyOn(ToolsLogger.prototype, 'warn').mockImplementation(() => {});
            const config = {
                editors: {
                    rta: {
                        layer: 'CUSTOMER_BASE',
                        options: { scenario: 'ADAPTATION_PROJECT' },
                        endpoints: [{ path: '/test/adaptation-editor.html', developerMode: true }]
                    }
                }
            } as unknown as MiddlewareConfig;
            getPreviewPaths(config, undefined, mockUtils);
            expect(consoleSpyError).not.toHaveBeenCalled();
            expect(consoleSpyWarning).not.toHaveBeenCalledWith(
                'developerMode for /test/adaptation-editor.html disabled'
            );
            expect(config.editors!.rta!.endpoints[0].developerMode).toBe(true);
            consoleSpyError.mockRestore();
            consoleSpyWarning.mockRestore();
        });

        test('developerMode is stripped and warning logged when no recognized scenario', () => {
            const consoleSpyError = jest.spyOn(ToolsLogger.prototype, 'error').mockImplementation(() => {});
            const consoleSpyWarning = jest.spyOn(ToolsLogger.prototype, 'warn').mockImplementation(() => {});
            const config = {
                editors: {
                    rta: {
                        layer: 'CUSTOMER_BASE',
                        endpoints: [{ path: '/editor.html', developerMode: true }]
                    }
                }
            } as unknown as MiddlewareConfig;
            getPreviewPaths(config, undefined, mockUtils);
            expect(consoleSpyError).toHaveBeenCalledWith(
                'developerMode is ONLY supported for SAP UI5 adaptation projects.'
            );
            expect(consoleSpyWarning).toHaveBeenCalledWith('developerMode for /editor.html disabled');
            expect(config.editors!.rta!.endpoints[0].developerMode).toBe(false);
            consoleSpyError.mockRestore();
            consoleSpyWarning.mockRestore();
        });
    });

    describe('generatePreviewFiles', () => {
        test('minimum settings', async () => {
            const basePath = join(__dirname, '../../fixtures/simple-app');
            const fs = await generatePreviewFiles(basePath, {});
            const files = fs.dump(basePath);
            const paths = Object.keys(files);
            expect(paths).toHaveLength(1);
            expect(paths[0].endsWith(DEFAULT_PATH)).toBe(true);
            expect(files[paths[0]].contents).toMatchSnapshot();
        });

        test('tests included and a custom path', async () => {
            const basePath = join(__dirname, '../../fixtures/simple-app');
            const config = {
                flp: {
                    path: '/test/flpSandbox.html',
                    intent: { object: 'myapp', action: 'myaction' }
                },
                test: [{ framework: 'OPA5' }, { framework: 'Testsuite' }]
            } satisfies MiddlewareConfig;
            const fs = await generatePreviewFiles(basePath, config);
            expect(fs.dump(basePath)).toMatchSnapshot();
        });

        test('multi-app setup e.g. in CAP', async () => {
            const basePath = join(__dirname, '../../fixtures');
            const config = {
                flp: {
                    path: '/test/flpSandbox.thml',
                    apps: [
                        {
                            local: '/simple-app',
                            target: '/apps/simple-app',
                            intent: {
                                object: 'simpleApp',
                                action: 'preview'
                            }
                        },
                        {
                            local: '/multi-app',
                            target: '/apps/other-app'
                        }
                    ]
                }
            } satisfies MiddlewareConfig;
            const fs = await generatePreviewFiles(basePath, config);
            expect(fs.dump(basePath)).toMatchSnapshot();
        });

        test('test runners with custom test paths', async () => {
            const basePath = join(__dirname, '../../fixtures/simple-app');
            const config = {
                test: [
                    { framework: 'QUnit', path: '/test/unit/unitTests.html' },
                    { framework: 'OPA5', path: '/test/integration/opaTests.html' }
                ]
            } satisfies MiddlewareConfig;
            const fs = await generatePreviewFiles(basePath, config);
            expect(fs.dump(basePath)).toMatchSnapshot();
        });

        test('test runners with paths not starting with /test/', async () => {
            const basePath = join(__dirname, '../../fixtures/simple-app');
            const config = {
                test: [{ framework: 'QUnit', path: '/custom/path/unitTests.html' }]
            } satisfies MiddlewareConfig;
            const fs = await generatePreviewFiles(basePath, config);
            expect(fs.dump(basePath)).toMatchSnapshot();
        });

        describe('sandbox 2 selection', () => {
            const basePath = join(__dirname, '../../fixtures/simple-app');

            function manifestWithVersion(minUI5Version: string): string {
                return JSON.stringify({
                    'sap.app': { id: 'test.app' },
                    'sap.ui5': { dependencies: { minUI5Version } }
                });
            }

            test('minUI5Version 1.151.0 generates sandbox2 HTML and fioriSandboxAppConfig.json', async () => {
                const { create: createFs } = await import('mem-fs-editor');
                const { create: createStorage } = await import('mem-fs');
                const fs = createFs(createStorage());
                fs.write(join(basePath, 'webapp/manifest.json'), manifestWithVersion('1.151.0'));
                const result = await generatePreviewFiles(basePath, { flp: { useNewSandbox: true } }, fs);
                const files = result.dump(basePath);
                const paths = Object.keys(files);
                expect(paths.some((p) => p.endsWith(DEFAULT_PATH))).toBe(true);
                expect(paths.some((p) => p.endsWith('fioriSandboxAppConfig.json'))).toBe(true);
                expect(files[paths.find((p) => p.endsWith(DEFAULT_PATH))!].contents).toMatchSnapshot();
                expect(files[paths.find((p) => p.endsWith('fioriSandboxAppConfig.json'))!].contents).toMatchSnapshot();
            });

            test('minUI5Version 2.0.0 generates sandbox2 HTML and fioriSandboxAppConfig.json', async () => {
                const { create: createFs } = await import('mem-fs-editor');
                const { create: createStorage } = await import('mem-fs');
                const fs = createFs(createStorage());
                fs.write(join(basePath, 'webapp/manifest.json'), manifestWithVersion('2.0.0'));
                const result = await generatePreviewFiles(basePath, { flp: { useNewSandbox: true } }, fs);
                const files = result.dump(basePath);
                const paths = Object.keys(files);
                expect(paths.some((p) => p.endsWith('fioriSandboxAppConfig.json'))).toBe(true);
                const htmlPath = paths.find((p) => p.endsWith(DEFAULT_PATH))!;
                expect(files[htmlPath].contents).toMatchSnapshot();
            });

            test('minUI5Version 1.150.0 generates sandbox1 HTML, no fioriSandboxAppConfig.json', async () => {
                const { create: createFs } = await import('mem-fs-editor');
                const { create: createStorage } = await import('mem-fs');
                const fs = createFs(createStorage());
                fs.write(join(basePath, 'webapp/manifest.json'), manifestWithVersion('1.150.0'));
                const result = await generatePreviewFiles(basePath, {}, fs);
                const files = result.dump(basePath);
                const paths = Object.keys(files);
                expect(paths.some((p) => p.endsWith('fioriSandboxAppConfig.json'))).toBe(false);
                expect(paths.some((p) => p.endsWith(DEFAULT_PATH))).toBe(true);
            });

            test('no minUI5Version in manifest generates sandbox1 HTML, no fioriSandboxAppConfig.json', async () => {
                const { create: createFs } = await import('mem-fs-editor');
                const { create: createStorage } = await import('mem-fs');
                const fs = createFs(createStorage());
                fs.write(
                    join(basePath, 'webapp/manifest.json'),
                    JSON.stringify({ 'sap.app': { id: 'test.app' }, 'sap.ui5': { dependencies: {} } })
                );
                const result = await generatePreviewFiles(basePath, {}, fs);
                const files = result.dump(basePath);
                const paths = Object.keys(files);
                expect(paths.some((p) => p.endsWith('fioriSandboxAppConfig.json'))).toBe(false);
            });

            test('useNewSandbox:false with minUI5Version 1.151.0 generates sandbox1 HTML, no fioriSandboxAppConfig.json', async () => {
                const { create: createFs } = await import('mem-fs-editor');
                const { create: createStorage } = await import('mem-fs');
                const fs = createFs(createStorage());
                fs.write(join(basePath, 'webapp/manifest.json'), manifestWithVersion('1.151.0'));
                const result = await generatePreviewFiles(basePath, { flp: { useNewSandbox: false } }, fs);
                const files = result.dump(basePath);
                const paths = Object.keys(files);
                expect(paths.some((p) => p.endsWith('fioriSandboxAppConfig.json'))).toBe(false);
            });

            test('legacy fioriSandboxConfig.json present with minUI5Version 1.151.0 generates sandbox1 HTML', async () => {
                const { create: createFs } = await import('mem-fs-editor');
                const { create: createStorage } = await import('mem-fs');
                const fs = createFs(createStorage());
                fs.write(join(basePath, 'webapp/manifest.json'), manifestWithVersion('1.151.0'));
                fs.write(join(basePath, 'appconfig/fioriSandboxConfig.json'), '{}');
                const result = await generatePreviewFiles(basePath, {}, fs);
                const files = result.dump(basePath);
                const paths = Object.keys(files);
                expect(paths.some((p) => p.endsWith('fioriSandboxAppConfig.json'))).toBe(false);
            });
        });
    });

    describe('qualifiesForNewSandbox', () => {
        test.each([
            { major: 1, minor: 151, patch: 0, isCdn: false, expected: true },
            { major: 1, minor: 152, patch: 0, isCdn: false, expected: true },
            { major: 2, minor: 0, patch: 0, isCdn: false, expected: true },
            { major: 1, minor: 150, patch: 0, isCdn: false, expected: false },
            { major: 1, minor: 115, patch: 0, isCdn: false, expected: false },
            { major: 1, minor: 150, patch: 0, label: 'legacy-free', isCdn: true, expected: true }
        ])('major=$major minor=$minor label=$label => $expected', ({ expected, ...version }) => {
            expect(qualifiesForNewSandbox(version)).toBe(expected);
        });
    });

    describe('remapResourcesForPath', () => {
        const appId = 'my.app';

        /**
         * Helper: build a TemplateConfig based on a given FLP path so we have a realistic
         * starting point for each remapping scenario.
         */
        function buildConfig(flpPath: string) {
            const flpConfig = getFlpConfigWithDefaults({ path: flpPath });
            return createFlpTemplateConfig(flpConfig, manifest);
        }

        test('editor at root level when FLP is one level deep (test/flp.html → editor.html)', () => {
            // FLP at test/flp.html  → basePath ".."
            // Editor at editor.html → newBasePath should be "."
            const config = buildConfig('/test/flp.html');
            // Simulate addApp: primary app resource root is set to basePath ".."
            config.ui5.resources[appId] = config.appBasePath;

            remapResourcesForPath(config, '/editor.html', appId);

            expect(config.appBasePath).toBe('.');
            expect(config.ui5.resources[appId]).toBe('.');
            // posix.join('.', 'preview', 'client') normalises to 'preview/client' (no leading './')
            expect(config.ui5.resources['open.ux.preview.client']).toBe('preview/client');
        });

        test('editor at same depth as FLP (test/flp.html → test/editor.html)', () => {
            // FLP at test/flp.html    → basePath ".."
            // Editor at test/editor.html → newBasePath should still be ".."
            const config = buildConfig('/test/flp.html');
            config.ui5.resources[appId] = config.appBasePath;

            remapResourcesForPath(config, '/test/editor.html', appId);

            expect(config.appBasePath).toBe('..');
            expect(config.ui5.resources[appId]).toBe('..');
            expect(config.ui5.resources['open.ux.preview.client']).toBe('../preview/client');
        });

        test('editor two levels deep when FLP is one level deep (test/flp.html → a/b/editor.html)', () => {
            // FLP at test/flp.html  → basePath ".."
            // Editor at a/b/editor.html → newBasePath should be "../.."
            const config = buildConfig('/test/flp.html');
            config.ui5.resources[appId] = config.appBasePath;

            remapResourcesForPath(config, '/a/b/editor.html', appId);

            expect(config.appBasePath).toBe('../..');
            expect(config.ui5.resources[appId]).toBe('../..');
            expect(config.ui5.resources['open.ux.preview.client']).toBe('../../preview/client');
        });

        test('editor at root level when FLP is two levels deep (a/b/flp.html → editor.html)', () => {
            // FLP at a/b/flp.html   → basePath "../.."
            // Editor at editor.html → newBasePath should be "."
            const config = buildConfig('/a/b/flp.html');
            config.ui5.resources[appId] = config.appBasePath;

            remapResourcesForPath(config, '/editor.html', appId);

            expect(config.appBasePath).toBe('.');
            expect(config.ui5.resources[appId]).toBe('.');
            // posix.join('.', 'preview', 'client') normalises to 'preview/client' (no leading './')
            expect(config.ui5.resources['open.ux.preview.client']).toBe('preview/client');
        });

        test('additional app targets with absolute paths are not affected', () => {
            // Additional apps always have absolute target values and must not be remapped
            const config = buildConfig('/test/flp.html');
            config.ui5.resources[appId] = config.appBasePath;
            const absoluteTarget = '/apps/my-other-app';
            config.ui5.resources['other.app'] = absoluteTarget;

            remapResourcesForPath(config, '/editor.html', appId);

            // The additional app's absolute target must remain unchanged
            expect(config.ui5.resources['other.app']).toBe(absoluteTarget);
        });

        test('unknown appId does not throw and leaves other resources intact', () => {
            const config = buildConfig('/test/flp.html');
            config.ui5.resources[appId] = config.appBasePath;

            // Use an appId that is not in resources
            expect(() => remapResourcesForPath(config, '/editor.html', 'unknown.app')).not.toThrow();
            // The known appId entry is untouched because it was not matched
            expect(config.ui5.resources[appId]).toBe('..');
            // basePath and client ns are still updated
            expect(config.appBasePath).toBe('.');
            // posix.join('.', 'preview', 'client') normalises to 'preview/client' (no leading './')
            expect(config.ui5.resources['open.ux.preview.client']).toBe('preview/client');
        });

        test('component type: editor in test-resources uses relative paths to /resources/<ns>', () => {
            const componentAppId = 'my.fe.v2.app';
            const mockComponentUtils = {
                getProject() {
                    return {
                        getType: () => 'component',
                        getNamespace: () => 'my/fe/v2/app'
                    };
                }
            } as unknown as MiddlewareUtils;

            // Build config for component project - appBasePath will be /resources/my/fe/v2/app
            const flpConfig = getFlpConfigWithDefaults(
                { path: '/test-resources/my/fe/v2/app/flp.html' },
                mockComponentUtils
            );
            const config = createFlpTemplateConfig(
                flpConfig,
                { 'sap.app': { id: componentAppId } } as Manifest,
                {},
                false,
                false,
                mockComponentUtils
            );
            config.ui5.resources[componentAppId] = config.appBasePath;

            // Remap for editor at /test-resources/my/fe/v2/app/editor.html
            remapResourcesForPath(
                config,
                '/test-resources/my/fe/v2/app/editor.html',
                componentAppId,
                mockComponentUtils
            );

            // appBasePath should be relative from editor to /resources/my/fe/v2/app
            // /test-resources/my/fe/v2/app/ is 5 levels deep, so need 5 '../' to root
            expect(config.appBasePath).toBe('../../../../../resources/my/fe/v2/app');
            expect(config.ui5.resources[componentAppId]).toBe('../../../../../resources/my/fe/v2/app');
            // Preview client should be relative to /resources/my/fe/v2/app/preview/client
            expect(config.ui5.resources['open.ux.preview.client']).toBe(
                '../../../../../resources/my/fe/v2/app/preview/client'
            );
        });

        test('component type: editor at root uses relative paths to /resources/<ns>', () => {
            const componentAppId = 'my.app';
            const mockComponentUtils = {
                getProject() {
                    return {
                        getType: () => 'component',
                        getNamespace: () => 'my/app'
                    };
                }
            } as unknown as MiddlewareUtils;

            const flpConfig = getFlpConfigWithDefaults({ path: '/test-resources/my/app/flp.html' }, mockComponentUtils);
            const config = createFlpTemplateConfig(
                flpConfig,
                { 'sap.app': { id: componentAppId } } as Manifest,
                {},
                false,
                false,
                mockComponentUtils
            );
            config.ui5.resources[componentAppId] = config.appBasePath;

            // Remap for editor at root level
            remapResourcesForPath(config, '/editor.html', componentAppId, mockComponentUtils);

            // From root, relative path to /resources/my/app is just the path itself
            expect(config.appBasePath).toBe('resources/my/app');
            expect(config.ui5.resources[componentAppId]).toBe('resources/my/app');
            expect(config.ui5.resources['open.ux.preview.client']).toBe('resources/my/app/preview/client');
        });

        test('component type: non-absolute newPagePath is normalized before relative calculation', () => {
            const componentAppId = 'my.ns';
            const mockComponentUtils = {
                getProject() {
                    return {
                        getType: () => 'component',
                        getNamespace: () => 'my/ns'
                    };
                }
            } as unknown as MiddlewareUtils;

            const flpConfig = getFlpConfigWithDefaults({ path: '/test-resources/my/ns/flp.html' }, mockComponentUtils);
            const config = createFlpTemplateConfig(
                flpConfig,
                { 'sap.app': { id: componentAppId } } as Manifest,
                {},
                false,
                false,
                mockComponentUtils
            );
            config.ui5.resources[componentAppId] = config.appBasePath;

            // Pass non-absolute path (without leading slash) - should be normalized
            remapResourcesForPath(config, 'test/editor.html', componentAppId, mockComponentUtils);

            // Should still compute correct relative path (treated as /test/editor.html)
            expect(config.appBasePath).toBe('../resources/my/ns');
            expect(config.ui5.resources[componentAppId]).toBe('../resources/my/ns');
            expect(config.ui5.resources['open.ux.preview.client']).toBe('../resources/my/ns/preview/client');
        });
    });

    describe('generateSandboxAppConfig', () => {
        const workspaceConnector = 'open/ux/preview/client/flp/WorkspaceConnector';

        test('generates config with single app', () => {
            const flpConfig = getFlpConfigWithDefaults({ intent: { object: 'app', action: 'preview' } });
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest);
            templateConfig.apps['app-preview'] = {
                title: 'My App',
                description: '',
                additionalInformation: 'SAPUI5.Component=my.app',
                applicationType: 'URL',
                url: '..'
            };
            const result = generateSandboxAppConfig(templateConfig, flpConfig);
            expect(result.beforeFlpStart).toBe('module:open/ux/preview/client/flp/sandbox2BeforeInit');
            expect(result.afterFlpStart).toBe('module:open/ux/preview/client/flp/sandbox2AfterInit');
            expect(result.restricted.flexibilityServices).toHaveLength(3);
            expect(result.restricted.flexibilityServices[0]).toEqual({
                connector: 'LrepConnector',
                layers: [],
                url: '/sap/bc/lrep'
            });
            expect(result.restricted.flexibilityServices[1]).toEqual({
                applyConnector: workspaceConnector,
                writeConnector: workspaceConnector,
                custom: true
            });
            expect(result.tiles).toHaveLength(1);
            expect(result.tiles[0].rootPath).toBe('../');
        });

        test('generates config with multiple apps', () => {
            const flpConfig = getFlpConfigWithDefaults({
                intent: { object: 'myApp', action: 'start' },
                apps: [
                    { target: '/app2', intent: { object: 'otherApp', action: 'display' } },
                    { target: '/app3' }, // no intent — derived from sap.app.id 'myotherapp' → 'myotherapp-preview'
                    { target: '/app4' } // no intent — sap.app.id with dash 'my-app' → 'my-app-preview', lastIndexOf safe
                ]
            });
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest);
            templateConfig.apps['myApp-start'] = {
                title: 'App One',
                description: '',
                additionalInformation: '',
                applicationType: 'URL',
                url: '/app1'
            };
            templateConfig.apps['otherApp-display'] = {
                title: 'App Two',
                description: '',
                additionalInformation: '',
                applicationType: 'URL',
                url: '/app2'
            };
            templateConfig.apps['myotherapp-preview'] = {
                title: 'App Three',
                description: '',
                additionalInformation: 'SAPUI5.Component=my.other.app',
                applicationType: 'URL',
                url: '/app3'
            };
            // key derived from sap.app.id 'my-app' (dashed, no dots) → 'my-app-preview'
            // lastIndexOf('-') must split as semanticObject='my-app', action='preview'
            templateConfig.apps['my-app-preview'] = {
                title: 'App Four',
                description: '',
                additionalInformation: 'SAPUI5.Component=my-app',
                applicationType: 'URL',
                url: '/app4'
            };
            const result = generateSandboxAppConfig(templateConfig, flpConfig);
            expect(result.tiles).toHaveLength(4);
            expect(result.tiles.find((t) => t.semanticObject === 'myApp')).toEqual({
                semanticObject: 'myApp',
                action: 'start',
                rootPath: '/app1/'
            });
            expect(result.tiles.find((t) => t.semanticObject === 'otherApp')).toEqual({
                semanticObject: 'otherApp',
                action: 'display',
                rootPath: '/app2/'
            });
            expect(result.tiles.find((t) => t.semanticObject === 'myotherapp')).toEqual({
                semanticObject: 'myotherapp',
                action: 'preview',
                rootPath: '/app3/'
            });
            expect(result.tiles.find((t) => t.semanticObject === 'my-app')).toEqual({
                semanticObject: 'my-app',
                action: 'preview',
                rootPath: '/app4/'
            });
        });

        test('matches snapshot', () => {
            const flpConfig = getFlpConfigWithDefaults({ intent: { object: 'app', action: 'preview' } });
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest);
            templateConfig.apps['app-preview'] = {
                title: 'My App',
                description: '',
                additionalInformation: 'SAPUI5.Component=my.app',
                applicationType: 'URL',
                url: '..'
            };
            expect(generateSandboxAppConfig(templateConfig, flpConfig)).toMatchSnapshot();
        });

        test('navigateToApp: false does not set rootIntent', () => {
            const flpConfig = getFlpConfigWithDefaults({
                intent: { object: 'app', action: 'preview' },
                navigateToApp: false
            });
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest);
            const result = generateSandboxAppConfig(templateConfig, flpConfig);
            expect(result.rootIntent).toBeUndefined();
        });

        test('navigateToApp: true sets rootIntent from intent config', () => {
            const flpConfig = getFlpConfigWithDefaults({
                intent: { object: 'SalesOrder', action: 'manage' },
                navigateToApp: true
            });
            const templateConfig = createFlpTemplateConfig(flpConfig, manifest);
            const result = generateSandboxAppConfig(templateConfig, flpConfig);
            expect(result.rootIntent).toBe('SalesOrder-manage');
        });
    });
});
