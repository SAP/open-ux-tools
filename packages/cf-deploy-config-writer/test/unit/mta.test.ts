import { jest } from '@jest/globals';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as realFs from 'node:fs';
import * as memfs from 'memfs';
import { Union } from 'unionfs';
import type { mta } from '@sap/mta-lib';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Create the union filesystem
const ufs = new Union();
ufs.use(realFs as any).use(memfs.vol as any);
(ufs as any).realpath = realFs.realpath;
(ufs as any).realpathSync = realFs.realpathSync;

jest.unstable_mockModule('node:fs', () => ({
    ...ufs,
    default: ufs
}));

const { MockMta } = await import('./mockMta.js');
jest.unstable_mockModule('@sap/mta-lib', () => ({
    Mta: MockMta
}));

const realWaitForMta = await import('../../src/mta-config/wait-for-mta.js');
const mockWaitForMtaFile = jest.fn().mockImplementation(realWaitForMta.waitForMtaFile);
jest.unstable_mockModule('../../src/mta-config/wait-for-mta', () => ({
    ...realWaitForMta,
    waitForMtaFile: mockWaitForMtaFile
}));

const fs = await import('node:fs');
const { NullTransport, ToolsLogger } = await import('@sap-ux/logger');
const { isMTAFound, useAbapDirectServiceBinding, MtaConfig, getMtaConfig, addRoutingConfig } =
    await import('../../src//index.js');
const { RouterModuleType } = await import('../../src/types/index.js');
const { create: createEditor } = await import('mem-fs-editor');
const { create: createStore } = await import('mem-fs');
const { load: jsYamlLoad } = await import('js-yaml');
const { deployMode, SRV_API } = await import('../../src/constants.js');

import type { CFBaseConfig } from '../../src/index.js';

describe('Validate common functionality', () => {
    const nullLogger = new ToolsLogger({ transports: [new NullTransport()] });
    const OUTPUT_DIR_PREFIX = '/abap-service';
    const abapServiceMta = fs.readFileSync(join(__dirname, 'fixtures/mta-types/abap-service/mta.yaml'), 'utf-8');

    beforeEach(() => {
        memfs.vol.reset();
    });

    beforeAll(() => {
        jest.clearAllMocks();
    });

    afterAll(() => {
        jest.resetAllMocks();
    });

    it('returns true when there is an mta.yaml in the current directory', () => {
        const dirName = 'somedir';
        memfs.vol.fromNestedJSON({
            [`./${dirName}/mta.yaml`]: ''
        });
        expect(isMTAFound(dirName)).toBeTruthy();
    });

    it('returns false when there is no isMTAFound.yaml in the current directory', () => {
        const dirName = 'somedir';
        memfs.vol.fromNestedJSON({});
        expect(isMTAFound(dirName)).toBeFalsy();
    });

    it('Validate isAbapDirectServiceBinding', async () => {
        memfs.vol.fromNestedJSON(
            {
                './mta.yaml': ''
            },
            '/'
        );
        expect(await useAbapDirectServiceBinding('/testpath', true)).toBeFalsy();
        expect(await useAbapDirectServiceBinding('/testpath', false, '/testpath')).toBeFalsy();
    });

    it('Validate isAbapDirectServiceBinding is true', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app1/mta.yaml`]: abapServiceMta
            },
            '/'
        );
        expect(await useAbapDirectServiceBinding(`${OUTPUT_DIR_PREFIX}/app1/`, true)).toBeTruthy();
    });

    it('Validate isAbapDirectServiceBinding handles exception', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app1/mta.yaml`]: ''
            },
            '/'
        );
        expect(await useAbapDirectServiceBinding(`/`, false, OUTPUT_DIR_PREFIX, nullLogger)).toBeFalsy();
    });
});

describe('Validate MtaConfig Instance', () => {
    const OUTPUT_DIR_PREFIX = '/managed-cap';
    const managedRouterConfigCapMissingDestinations = fs.readFileSync(
        join(__dirname, 'fixtures/mta-types/managed-cap-missing-destinations/mta.yaml'),
        'utf-8'
    );
    const managedRouterConfigCap = fs.readFileSync(join(__dirname, 'fixtures/mta-types/managed-cap/mta.yaml'), 'utf-8');
    const managedRouterConfig = fs.readFileSync(join(__dirname, 'fixtures/mta-types/managed-apps/mta.yaml'), 'utf-8');
    const managedRouterConfigCapSrvApi = fs.readFileSync(
        join(__dirname, 'fixtures/mta-types/appfront-cap/mta.yaml'),
        'utf-8'
    );
    const appDir = `${OUTPUT_DIR_PREFIX}/app1`;

    beforeEach(() => {
        jest.restoreAllMocks();
        memfs.vol.reset();
    });

    beforeAll(() => {
        jest.clearAllMocks();
    });

    afterAll(() => {
        jest.resetAllMocks();
    });

    it('Validate destinations are retrieved for a compliant mta config', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app1/mta.yaml`]: managedRouterConfigCap
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(appDir);
        expect(mtaConfig.getExposedDestinations()).toMatchInlineSnapshot(`Array []`);
        expect(mtaConfig.isABAPServiceFound).toBeFalsy();
        expect(await mtaConfig.getParameters()).toMatchInlineSnapshot(`
            Object {
              "enable-parallel-deployments": true,
            }
        `);
    });

    it('hasResource returns true for existing resource and false for missing resource', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app1/mta.yaml`]: managedRouterConfig
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(appDir);
        expect(mtaConfig.hasResource('destination')).toBeTruthy();
        expect(mtaConfig.hasResource('nonexistent')).toBeFalsy();
    });

    it('Validate destinations are retrieved for an mta config missing destinations', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app1/mta.yaml`]: managedRouterConfigCapMissingDestinations
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(appDir);
        expect(mtaConfig.getExposedDestinations()).toMatchInlineSnapshot(`
            Array [
              "myTestApp_managedApp_repo_host",
              "myTestApp_uaa_managedApp",
            ]
        `);
    });

    it('(Non-CAP) Validate destinations are retrieved for an mta config', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app1/mta.yaml`]: managedRouterConfig
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(appDir);
        expect(mtaConfig.getExposedDestinations(true)).toMatchInlineSnapshot(`
            Array [
              "northwind",
            ]
        `);
    });

    it('(CAP frontend) Validate srv-api destination is not exposed without WebIDEUsage (html5-repo + app-front deployer)', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app1/mta.yaml`]: managedRouterConfigCapSrvApi
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(appDir);
        expect(mtaConfig.getExposedDestinations()).toMatchInlineSnapshot(`Array []`);
    });

    it.each([
        ['%s.-srv-api', 'managedApp_-srv-api'],
        ['%s-srv-api', 'managedApp-srv-api'],
        ['%s123!@#&-srv-api', 'managedApp123____-srv-api']
    ])('Format when destination name is %s', async (destinationName, correctDest) => {
        memfs.vol.fromNestedJSON({ [`${appDir}/mta.yaml`]: managedRouterConfig }, '/');
        const mtaConfig = await MtaConfig.newInstance(appDir);
        const formattedDestinationName = mtaConfig.getFormattedPrefix(destinationName);
        expect(formattedDestinationName).toEqual(correctDest);
    });

    it('Validate mta config is loaded when file is ready', async () => {
        // Given: mta.yaml exists and has content with an ID (via memfs + MockMta)
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app1/mta.yaml`]: managedRouterConfig
            },
            '/'
        );
        // When: getMtaConfig is called
        const mtaConfig = await getMtaConfig(appDir);
        // Then: returns a valid config with a prefix
        expect(mtaConfig?.prefix).toBeDefined();
    });

    it('Validate mta config returns undefined when file is not ready', async () => {
        // Given: waitForMtaFile times out (file not present)
        mockWaitForMtaFile.mockRejectedValueOnce(new Error('not ready'));
        // When
        const mtaConfig = await getMtaConfig(appDir);
        // Then: returns undefined
        expect(mtaConfig).toBeUndefined();
    });
});

describe('Validate common flows', () => {
    const nullLogger = new ToolsLogger({ transports: [new NullTransport()] });
    const OUTPUT_DIR_PREFIX = '/managed-cap';
    const managedBasicMTA = fs.readFileSync(join(__dirname, 'fixtures/mta-types/managed-basic/mta.yaml'), 'utf-8');
    const standaloneBasicMTA = fs.readFileSync(
        join(__dirname, 'fixtures/mta-types/standalone-basic/mta.yaml'),
        'utf-8'
    );
    const standaloneMTA = fs.readFileSync(join(__dirname, 'fixtures/mta-types/standalone/mta.yaml'), 'utf-8');
    const standaloneCdsApprouterMTA = fs.readFileSync(
        join(__dirname, 'fixtures/mta-types/standalone-cds-approuter/mta.yaml'),
        'utf-8'
    );
    const standaloneCdsApprouterNoDestMTA = fs.readFileSync(
        join(__dirname, 'fixtures/mta-types/standalone-cds-approuter-no-dest-require/mta.yaml'),
        'utf-8'
    );
    const capBasicMTA = fs.readFileSync(join(__dirname, 'fixtures/mta-types/managed-cap/mta.yaml'), 'utf-8');
    const managedMissingDestinationMTA = fs.readFileSync(
        join(__dirname, 'fixtures/mta-types/managed-missing-dest/mta.yaml'),
        'utf-8'
    );

    beforeEach(() => {
        jest.restoreAllMocks();
        memfs.vol.reset();
    });

    beforeAll(() => {
        jest.clearAllMocks();
    });

    afterAll(() => {
        jest.resetAllMocks();
    });

    it('Validate adding managed approuter', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app1/mta.yaml`]: managedBasicMTA
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(`${OUTPUT_DIR_PREFIX}/app1`, nullLogger);
        await mtaConfig.addRoutingModules({ isManagedApp: true });
        await mtaConfig.addApp('myhtml5app', './');
        await mtaConfig.addConnectivityResource(); //typical for onpremise destinations
        await mtaConfig.save();
        expect(mtaConfig.standaloneRouterPath).toBeUndefined();
        expect(await mtaConfig.getParameters()).toMatchInlineSnapshot(`
            Object {
              "deploy_mode": "html5-repo",
              "enable-parallel-deployments": true,
            }
        `);
        const expectAfterYaml = fs.readFileSync(`${OUTPUT_DIR_PREFIX}/app1/mta.yaml`, 'utf-8');
        expect(expectAfterYaml).toMatchSnapshot();
    });

    it('Validate destination service is correctly updated if missing instances', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app2/mta.yaml`]: managedMissingDestinationMTA
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(`${OUTPUT_DIR_PREFIX}/app2`);
        await mtaConfig.addRoutingModules({ isManagedApp: true });
        await mtaConfig.save();
        const expectAfterYaml = fs.readFileSync(`${OUTPUT_DIR_PREFIX}/app2/mta.yaml`, 'utf-8');
        expect(expectAfterYaml).toMatchSnapshot();
    });

    it('Validate adding standalone approuter', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app3/mta.yaml`]: standaloneBasicMTA
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(`${OUTPUT_DIR_PREFIX}/app3`);
        await mtaConfig.addStandaloneRouter(true);
        await mtaConfig.addRoutingModules();
        await mtaConfig.addApp('myhtml5app', './');
        await mtaConfig.addAbapService('abapservice', 'abapservice');
        await mtaConfig.addConnectivityResource(); //typical for onpremise destinations
        await mtaConfig.save();
        expect(mtaConfig.standaloneRouterPath).toEqual('router');
        expect(await mtaConfig.getParameters()).toMatchInlineSnapshot(`
            Object {
              "deploy_mode": "html5-repo",
              "enable-parallel-deployments": true,
            }
        `);
        const expectAfterYaml = fs.readFileSync(`${OUTPUT_DIR_PREFIX}/app3/mta.yaml`, 'utf-8');
        expect(expectAfterYaml).toMatchSnapshot();
    });

    it('Does not add a second standalone approuter when the CDS .deploy/app-router module already exists', async () => {
        // Given: an mta.yaml that already contains a cds-generated standalone approuter at .deploy/app-router
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/appcds/mta.yaml`]: standaloneCdsApprouterMTA
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(`${OUTPUT_DIR_PREFIX}/appcds`, nullLogger);
        // When: a standalone router is requested
        const wasAdded = await mtaConfig.addStandaloneRouter(true);
        await mtaConfig.save();
        // Then: the existing approuter is reported as not added and left untouched
        expect(wasAdded).toBe(false);
        expect(mtaConfig.standaloneRouterPath).toEqual('.deploy/app-router');
        // And: no second approuter.nodejs module was appended
        const savedYaml = fs.readFileSync(`${OUTPUT_DIR_PREFIX}/appcds/mta.yaml`, 'utf-8');
        expect(savedYaml.match(/type: approuter\.nodejs/g) ?? []).toHaveLength(1);
    });

    it('Reports the standalone approuter as added when no approuter exists yet (backward compatible)', async () => {
        // Given: an mta.yaml without any approuter module (pre-.deploy CDS behaviour)
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/appnorouter/mta.yaml`]: standaloneBasicMTA
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(`${OUTPUT_DIR_PREFIX}/appnorouter`, nullLogger);
        // When: a standalone router is requested
        const wasAdded = await mtaConfig.addStandaloneRouter(true);
        await mtaConfig.save();
        // Then: the router is added at the default `router` path
        expect(wasAdded).toBe(true);
        expect(mtaConfig.standaloneRouterPath).toEqual('router');
        const savedYaml = fs.readFileSync(`${OUTPUT_DIR_PREFIX}/appnorouter/mta.yaml`, 'utf-8');
        expect(savedYaml.match(/type: approuter\.nodejs/g) ?? []).toHaveLength(1);
    });

    it('Reports the standalone approuter as not added when a required resource cannot be resolved', async () => {
        // Given: an mta.yaml without any approuter or resources
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/appmissingres/mta.yaml`]: standaloneBasicMTA
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(`${OUTPUT_DIR_PREFIX}/appmissingres`, nullLogger);
        // And: the destination resource fails to be provisioned, so a required module name stays unresolved
        jest.spyOn(
            mtaConfig as unknown as { addDestinationResource: () => Promise<void> },
            'addDestinationResource'
        ).mockResolvedValue();
        // When: a standalone router is requested
        const wasAdded = await mtaConfig.addStandaloneRouter(true);
        // Then: no router module is added because the required resources are incomplete
        expect(wasAdded).toBe(false);
        const savedYaml = fs.readFileSync(`${OUTPUT_DIR_PREFIX}/appmissingres/mta.yaml`, 'utf-8');
        expect(savedYaml.match(/type: approuter\.nodejs/g) ?? []).toHaveLength(0);
    });

    it('addRouterType Standard reuses an existing approuter and still wires missing destination via cleanup', async () => {
        // Given: a project with a CDS approuter whose requires do not yet include the destination service
        const appDir = `${OUTPUT_DIR_PREFIX}/appcdsroutertype`;
        memfs.vol.fromNestedJSON({ [`.${appDir}/mta.yaml`]: standaloneCdsApprouterNoDestMTA }, '/');
        const mtaConfig = await MtaConfig.newInstance(appDir, nullLogger);
        // When: the public addRouterType API is called for a standalone router
        await mtaConfig.addRouterType({ routerType: RouterModuleType.Standard });
        await mtaConfig.save();
        // Then: no second approuter is added (the existing one is reused, not duplicated)
        const savedYaml = fs.readFileSync(`${appDir}/mta.yaml`, 'utf-8');
        expect(savedYaml.match(/type: approuter\.nodejs/g) ?? []).toHaveLength(1);
        // And: cleanup still runs, wiring the missing destination service onto the reused approuter
        const doc = jsYamlLoad(savedYaml) as { modules: { type: string; requires?: { name: string }[] }[] };
        const router = doc.modules.find((module) => module.type === 'approuter.nodejs');
        expect(router?.requires?.some((require) => require.name.endsWith('-destination'))).toBe(true);
    });

    it('addRoutingConfig does not scaffold a router project when a CDS approuter already exists', async () => {
        // Given: a project whose mta.yaml already declares the CDS .deploy/app-router module
        const appDir = `${OUTPUT_DIR_PREFIX}/addroutingcds`;
        memfs.vol.fromNestedJSON({ [`.${appDir}/mta.yaml`]: standaloneCdsApprouterMTA }, '/');
        const editor = createEditor(createStore());
        const config: CFBaseConfig = { mtaId: 'addroutingcds', mtaPath: appDir, routerType: RouterModuleType.Standard };
        // When: standalone routing config is applied
        await addRoutingConfig(config, editor);
        // Then: no router project files are written
        expect(editor.exists(`${appDir}/router/package.json`)).toBe(false);
        expect(editor.exists(`${appDir}/router/xs-app.json`)).toBe(false);
        // And: the existing approuter is still the only one
        const savedYaml = fs.readFileSync(`${appDir}/mta.yaml`, 'utf-8');
        expect(savedYaml.match(/type: approuter\.nodejs/g) ?? []).toHaveLength(1);
    });

    it('addRoutingConfig still wires a requested connectivity service when reusing an existing approuter', async () => {
        // Given: a project with a CDS approuter and a requested connectivity service
        const appDir = `${OUTPUT_DIR_PREFIX}/addroutingcdsconn`;
        memfs.vol.fromNestedJSON({ [`.${appDir}/mta.yaml`]: standaloneCdsApprouterMTA }, '/');
        const editor = createEditor(createStore());
        const config: CFBaseConfig = {
            mtaId: 'addroutingcdsconn',
            mtaPath: appDir,
            routerType: RouterModuleType.Standard,
            addConnectivityService: true
        };
        // When: standalone routing config is applied
        await addRoutingConfig(config, editor);
        // Then: no duplicate router project is scaffolded
        expect(editor.exists(`${appDir}/router/package.json`)).toBe(false);
        const savedYaml = fs.readFileSync(`${appDir}/mta.yaml`, 'utf-8');
        expect(savedYaml.match(/type: approuter\.nodejs/g) ?? []).toHaveLength(1);
        // But: the requested connectivity service is still added rather than silently dropped
        expect(savedYaml).toMatch(/service: connectivity/);
    });

    it('addRoutingConfig scaffolds a router project when no approuter exists (backward compatible)', async () => {
        // Given: a project whose mta.yaml has no approuter module (pre-.deploy CDS behaviour)
        const appDir = `${OUTPUT_DIR_PREFIX}/addroutingnorouter`;
        memfs.vol.fromNestedJSON({ [`.${appDir}/mta.yaml`]: standaloneBasicMTA }, '/');
        const editor = createEditor(createStore());
        const config: CFBaseConfig = {
            mtaId: 'addroutingnorouter',
            mtaPath: appDir,
            routerType: RouterModuleType.Standard
        };
        // When: standalone routing config is applied
        await addRoutingConfig(config, editor);
        // Then: the router project is scaffolded
        expect(editor.exists(`${appDir}/router/package.json`)).toBe(true);
        expect(editor.exists(`${appDir}/router/xs-app.json`)).toBe(true);
    });

    it('Validate adding standalone approuter with missing module destination', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app4/mta.yaml`]: standaloneMTA
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(`${OUTPUT_DIR_PREFIX}/app4`);
        await mtaConfig.addRoutingModules();
        await mtaConfig.save();
        const expectAfterYaml = fs.readFileSync(`${OUTPUT_DIR_PREFIX}/app4/mta.yaml`, 'utf-8');
        expect(expectAfterYaml).toMatchSnapshot();
    });

    it('Validate adding managed approuter and destinations to cds generated mta.yaml', async () => {
        memfs.vol.fromNestedJSON(
            {
                [`.${OUTPUT_DIR_PREFIX}/app5/mta.yaml`]: capBasicMTA
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(`${OUTPUT_DIR_PREFIX}/app5`);
        await mtaConfig.addRoutingModules({ isManagedApp: true });
        await mtaConfig.addApp('myhtml5app', './');
        const parameters = await mtaConfig.getParameters();
        const params = { ...parameters, ...{} } as mta.Parameters;
        params[deployMode] = 'html5-repo';
        await mtaConfig.updateParameters(params);
        await mtaConfig.addDestinationToAppRouter(SRV_API);
        expect(mtaConfig.cloudServiceName).toEqual('managedAppCAPProject');
        expect(mtaConfig.hasManagedXsuaaResource()).toBeTruthy();
        await mtaConfig.save();
        expect(await mtaConfig.getParameters()).toMatchInlineSnapshot(`
            Object {
              "deploy_mode": "html5-repo",
              "enable-parallel-deployments": true,
            }
        `);
        const expectAfterYaml = fs.readFileSync(`${OUTPUT_DIR_PREFIX}/app5/mta.yaml`, 'utf-8');
        expect(expectAfterYaml).toMatchSnapshot();
    });

    it('Should align ServiceInstanceName with service-name when present', async () => {
        const mtaWithServiceName = `_schema-version: '3.2'
ID: testApp
version: 0.0.1
modules: []
resources:
  - name: testApp-repo-host
    type: org.cloudfoundry.managed-service
    parameters:
      service: html5-apps-repo
      service-name: testApp-html5-service
      service-plan: app-host
  - name: testApp-uaa
    type: org.cloudfoundry.managed-service
    parameters:
      path: ./xs-security.json
      service: xsuaa
      service-name: testApp-xsuaa-service
      service-plan: application
parameters:
  enable-parallel-deployments: true`;

        memfs.vol.fromNestedJSON(
            {
                [`${OUTPUT_DIR_PREFIX}/app6/mta.yaml`]: mtaWithServiceName
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(`${OUTPUT_DIR_PREFIX}/app6`);
        await mtaConfig.addManagedAppRouter();
        await mtaConfig.save();
        const expectAfterYaml = fs.readFileSync(`${OUTPUT_DIR_PREFIX}/app6/mta.yaml`, 'utf-8');

        // Verify ServiceInstanceName uses the explicit service-name values
        expect(expectAfterYaml).toContain('ServiceInstanceName: testApp-html5-service');
        expect(expectAfterYaml).toContain('ServiceInstanceName: testApp-xsuaa-service');
    });

    it('Should use resource name for ServiceInstanceName when service-name is missing', async () => {
        const mtaWithoutServiceName = `_schema-version: '3.2'
ID: testApp
version: 0.0.1
modules: []
resources:
  - name: testApp-repo-host
    type: org.cloudfoundry.managed-service
    parameters:
      service: html5-apps-repo
      service-plan: app-host
  - name: testApp-uaa
    type: org.cloudfoundry.managed-service
    parameters:
      path: ./xs-security.json
      service: xsuaa
      service-plan: application
parameters:
  enable-parallel-deployments: true`;

        memfs.vol.fromNestedJSON(
            {
                [`${OUTPUT_DIR_PREFIX}/app7/mta.yaml`]: mtaWithoutServiceName
            },
            '/'
        );
        const mtaConfig = await MtaConfig.newInstance(`${OUTPUT_DIR_PREFIX}/app7`);
        await mtaConfig.addManagedAppRouter();
        await mtaConfig.save();
        const expectAfterYaml = fs.readFileSync(`${OUTPUT_DIR_PREFIX}/app7/mta.yaml`, 'utf-8');

        // The updateServiceName() method adds service-names if missing, so they will be present
        // Verify ServiceInstanceName is correctly set (either using added service-name or resource name)
        expect(expectAfterYaml).toContain('ServiceInstanceName: testApp-html5-service');
        expect(expectAfterYaml).toContain('ServiceInstanceName: testApp-xsuaa-service');
        // Verify no undefined values
        expect(expectAfterYaml).not.toContain('ServiceInstanceName: undefined');
    });

    it('Should cap generated service-names at 50 characters for a long MTA ID (issue #5257)', async () => {
        // Given: a long (but valid, <128) MTA ID whose derived service-names would otherwise exceed
        // the Cloud Foundry 50-character service instance name limit
        const longMtaId = 'commigrosinvoiceapprovalinvoiceapproval'; // 39 chars
        const mtaWithLongId = `_schema-version: '3.2'
ID: ${longMtaId}
version: 0.0.1
modules: []
resources:
  - name: ${longMtaId}-repo-host
    type: org.cloudfoundry.managed-service
    parameters:
      service: html5-apps-repo
      service-plan: app-host
  - name: ${longMtaId}-uaa
    type: org.cloudfoundry.managed-service
    parameters:
      path: ./xs-security.json
      service: xsuaa
      service-plan: application
parameters:
  enable-parallel-deployments: true`;

        memfs.vol.fromNestedJSON(
            {
                [`${OUTPUT_DIR_PREFIX}/app8/mta.yaml`]: mtaWithLongId
            },
            '/'
        );

        // When: a managed app router is added (generates destination + content and aligns service-names)
        const mtaConfig = await MtaConfig.newInstance(`${OUTPUT_DIR_PREFIX}/app8`);
        await mtaConfig.addManagedAppRouter();
        await mtaConfig.save();
        const expectAfterYaml = fs.readFileSync(`${OUTPUT_DIR_PREFIX}/app8/mta.yaml`, 'utf-8');

        // Then: every generated service-name and ServiceInstanceName stays within the 50-char CF limit
        const serviceNames = [...expectAfterYaml.matchAll(/service-name:\s*(\S+)/g)].map((match) => match[1]);
        const serviceInstanceNames = [...expectAfterYaml.matchAll(/ServiceInstanceName:\s*(\S+)/g)].map(
            (match) => match[1]
        );
        expect(serviceNames.length).toBeGreaterThan(0);
        expect(serviceInstanceNames.length).toBeGreaterThan(0);
        for (const name of [...serviceNames, ...serviceInstanceNames]) {
            expect(name.length).toBeLessThanOrEqual(50);
        }

        // And: the capped names are present and the untruncated (53-char) names are not, so the
        // destination-content references stay consistent with the created service instances
        expect(expectAfterYaml).toContain('ServiceInstanceName: commigrosinvoiceapprovalinvoiceappro-html5-service');
        expect(expectAfterYaml).toContain('ServiceInstanceName: commigrosinvoiceapprovalinvoiceappro-xsuaa-service');
        expect(expectAfterYaml).not.toContain(`${longMtaId}-html5-service`);
        expect(expectAfterYaml).not.toContain(`${longMtaId}-xsuaa-service`);

        // And: each destination ServiceInstanceName matches an actual resource service-name
        for (const instanceName of serviceInstanceNames) {
            expect(serviceNames).toContain(instanceName);
        }
    });
});
