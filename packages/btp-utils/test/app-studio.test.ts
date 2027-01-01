import { jest } from '@jest/globals';
import nock from 'nock';
import axios from 'axios';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import tls from 'node:tls';
import type { bootstrap as bootstrapGlobalAgent } from 'global-agent';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Destination, ServiceInfo } from '../src/index.js';
import { ENV } from '../src/app-studio.env.js';
import destinationList from './mockResponses/destinations.json';
import type { ServiceInstanceInfo } from '@sap/cf-tools';
import { ToolsLogger } from '@sap-ux/logger';

const __dirname = dirname(fileURLToPath(import.meta.url));

const destinations: { [key: string]: Destination } = {};
destinationList.forEach((dest) => {
    destinations[dest.Name] = dest;
});

const mockInstanceSettings = {
    clientid: 'CLIENT_ID/WITH/STH/TO/ENCODE',
    clientsecret: 'CLIENT_SECRET'
};

const cfDiscoveredAbapEnvsMock: ServiceInstanceInfo[] = [
    { label: 'system1', serviceName: 'service1' },
    { label: 'system2', serviceName: 'service2' }
];

const credentials = {
    uaa: {
        clientid: 'CLIENT_ID/WITH/STH/TO/ENCODE',
        clientsecret: 'CLIENT_SECRET',
        url: 'http://my-server'
    } as ServiceInfo['uaa'],
    url: 'http://123abcd-fully-resolved-host-url.abap.somewhereaws.hanavlab.ondemand.com'
};
let uaaCredentialsMock = {
    credentials
};

const cfTarget = { org: 'testOrg', space: 'testSpace' };
let cfTargetMock = cfTarget;

// Mock functions for @sap/cf-tools
const mockCfGetInstanceKeyParameters = jest.fn((name?: string) => {
    if (name === 'invalid') {
        throw new Error();
    } else if (name === 'noinstance') {
        return undefined;
    } else if (name === 'nocredentials') {
        return {};
    } else {
        return name!.includes('uaa')
            ? { credentials: { uaa: mockInstanceSettings } }
            : { credentials: mockInstanceSettings };
    }
});
const mockCfGetTarget = jest.fn(() => Promise.resolve(cfTargetMock));
const mockApiGetServicesInstancesFilteredByType = jest.fn().mockImplementation(() => cfDiscoveredAbapEnvsMock);
const mockApiCreateServiceInstance = jest.fn().mockImplementation(() => {});
const mockApiGetInstanceCredentials = jest.fn(() => Promise.resolve(uaaCredentialsMock));

// Mock function for @sap/bas-sdk destinations.createDestination
const mockCreateDestination = jest.fn() as jest.Mock;

jest.unstable_mockModule('@sap/cf-tools', () => ({
    cfGetInstanceKeyParameters: mockCfGetInstanceKeyParameters,
    cfGetTarget: mockCfGetTarget,
    apiGetServicesInstancesFilteredByType: mockApiGetServicesInstancesFilteredByType,
    apiCreateServiceInstance: mockApiCreateServiceInstance,
    apiGetInstanceCredentials: mockApiGetInstanceCredentials
}));

jest.unstable_mockModule('@sap/bas-sdk', () => ({
    destinations: {
        createDestination: mockCreateDestination
    }
}));

const {
    getAppStudioProxyURL,
    getAppStudioBaseURL,
    isAppStudio,
    getDestinationUrlForAppStudio,
    listDestinations,
    patchGlobalAgentProxySettings,
    getCredentialsForDestinationService,
    exposePort,
    createOAuth2UserTokenExchangeDest
} = await import('../src/index.js');

describe('App Studio', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // Re-assign default mock implementations that may get cleared
        mockCfGetInstanceKeyParameters.mockImplementation((name) => {
            if (name === 'invalid') {
                throw new Error();
            } else if (name === 'noinstance') {
                return undefined;
            } else if (name === 'nocredentials') {
                return {};
            } else {
                return name!.includes('uaa')
                    ? { credentials: { uaa: mockInstanceSettings } }
                    : { credentials: mockInstanceSettings };
            }
        });
        mockCfGetTarget.mockImplementation(() => Promise.resolve(cfTargetMock));
        mockApiGetServicesInstancesFilteredByType.mockImplementation(() => cfDiscoveredAbapEnvsMock);
        mockApiCreateServiceInstance.mockImplementation(() => {});
        mockApiGetInstanceCredentials.mockImplementation(() => Promise.resolve(uaaCredentialsMock));
    });

    describe('isAppStudio', () => {
        it('returns true when env variable is truthy', () => {
            process.env[ENV.H2O_URL] = '1';
            expect(isAppStudio()).toBeTruthy();
        });

        it('returns true when env variable is undefined', () => {
            delete process.env[ENV.H2O_URL];
            expect(isAppStudio()).toBeFalsy();
        });

        it('returns true when env variable is ', () => {
            process.env[ENV.H2O_URL] = '';
            expect(isAppStudio()).toBeFalsy();
        });
    });

    describe('getAppStudioProxyURL', () => {
        it('returns the url from the correct env var when set', () => {
            const PROXY_URL = 'http://proxy';
            process.env[ENV.HTTP_PROXY] = PROXY_URL;
            expect(getAppStudioProxyURL()).toBe(PROXY_URL);
        });

        it('returns undefined when env var is not set', () => {
            delete process.env[ENV.HTTP_PROXY];
            expect(getAppStudioProxyURL()).toBeUndefined();
        });
    });

    describe('getAppStudioBaseURL', () => {
        it('returns the url from the correct env var when set', () => {
            const H2O_URL = 'http://someurl';
            process.env[ENV.H2O_URL] = H2O_URL;
            expect(getAppStudioBaseURL()).toBe(H2O_URL);
        });

        it('returns undefined when env var is not set', () => {
            delete process.env[ENV.H2O_URL];
            expect(getAppStudioBaseURL()).toBeUndefined();
        });
    });

    describe('patchGlobalAgentProxySettings', () => {
        let bootstrap: typeof bootstrapGlobalAgent;
        let originalHttp: Pick<typeof http, 'request' | 'get' | 'globalAgent'>;
        let originalHttps: Pick<typeof https, 'request' | 'get' | 'globalAgent'>;
        const originalGlobalAgent = globalThis.GLOBAL_AGENT;

        beforeAll(async () => {
            // global-agent captures HTTP methods on import; exercise the real transport without Nock.
            nock.restore();
            originalHttp = { request: http.request, get: http.get, globalAgent: http.globalAgent };
            originalHttps = { request: https.request, get: https.get, globalAgent: https.globalAgent };
            ({ bootstrap } = await import('global-agent'));
        });

        beforeEach(() => {
            jest.replaceProperty(process, 'env', {
                H2O_URL: 'https://bas.example',
                HTTP_PROXY: 'http://bas-http.example:8887',
                HTTPS_PROXY: 'http://bas-https.example:8888'
            });
            globalThis.GLOBAL_AGENT = { HTTP_PROXY: null, HTTPS_PROXY: null };
        });

        afterEach(() => {
            jest.restoreAllMocks();
            Object.assign(http, originalHttp);
            Object.assign(https, originalHttps);
            globalThis.GLOBAL_AGENT = originalGlobalAgent;
        });

        afterAll(() => {
            nock.activate();
        });

        it('configures BAS proxies without listing destinations', () => {
            patchGlobalAgentProxySettings();

            expect(globalThis.GLOBAL_AGENT).toEqual({
                HTTP_PROXY: 'http://bas-http.example:8887',
                HTTPS_PROXY: 'http://bas-https.example:8888'
            });
        });

        it.each(['HTTP_PROXY', 'HTTPS_PROXY'] as const)('preserves an explicitly configured %s', (key) => {
            const settings = {
                HTTP_PROXY: null,
                HTTPS_PROXY: null,
                NO_PROXY: 'localhost',
                [key]: 'http://custom.example'
            };
            globalThis.GLOBAL_AGENT = settings;

            patchGlobalAgentProxySettings();
            patchGlobalAgentProxySettings();

            expect(settings).toEqual({
                HTTP_PROXY: 'http://bas-http.example:8887',
                HTTPS_PROXY: 'http://bas-https.example:8888',
                NO_PROXY: 'localhost',
                [key]: 'http://custom.example'
            });
        });

        it('does not initialize a global agent when none exists', () => {
            delete globalThis.GLOBAL_AGENT;

            patchGlobalAgentProxySettings();

            expect(globalThis.GLOBAL_AGENT).toBeUndefined();
        });

        it('does not change proxy settings outside BAS', () => {
            delete process.env[ENV.H2O_URL];

            patchGlobalAgentProxySettings();

            expect(globalThis.GLOBAL_AGENT).toEqual({ HTTP_PROXY: null, HTTPS_PROXY: null });
        });

        it('leaves proxies unset when BAS proxy variables are absent', () => {
            delete process.env[ENV.HTTP_PROXY];
            delete process.env[ENV.HTTPS_PROXY];

            patchGlobalAgentProxySettings();

            expect(globalThis.GLOBAL_AGENT).toEqual({ HTTP_PROXY: null, HTTPS_PROXY: null });
        });

        test.each([
            {
                name: 'BAS HTTPS proxy',
                proxyEnv: { HTTP_PROXY: 'http://bas-http.example:8887', HTTPS_PROXY: 'http://bas-https.example:8888' },
                expectedHost: 'bas-https.example',
                expectedPort: 8888
            },
            {
                name: 'BAS HTTP proxy fallback',
                proxyEnv: { HTTP_PROXY: 'http://bas-http.example:8887' },
                expectedHost: 'bas-http.example',
                expectedPort: 8887
            },
            {
                name: 'explicit global-agent HTTPS proxy',
                proxyEnv: {
                    HTTPS_PROXY: 'http://bas-https.example:8888',
                    GLOBAL_AGENT_HTTPS_PROXY: 'http://explicit-proxy.example:8889'
                },
                expectedHost: 'explicit-proxy.example',
                expectedPort: 8889
            }
        ])(
            'routes HTTPS requests through the $name without listing destinations first',
            async ({ proxyEnv, expectedHost, expectedPort }) => {
                jest.replaceProperty(process, 'env', { H2O_URL: 'https://bas.example', ...proxyEnv });
                delete globalThis.GLOBAL_AGENT;
                expect(bootstrap()).toBe(true);

                // Stop at socket creation: exercise Axios and the real overriding agent without network I/O.
                const proxyConnect = jest.spyOn(net, 'connect').mockImplementation(() => {
                    throw new Error('Socket creation intercepted');
                });
                const directConnect = jest.spyOn(tls, 'connect').mockImplementation(() => {
                    throw new Error('Socket creation intercepted');
                });
                patchGlobalAgentProxySettings();

                await expect(axios.get('https://service.example/api')).rejects.toThrow('Socket creation intercepted');

                expect(proxyConnect).toHaveBeenCalledWith(expectedPort, expectedHost);
                expect(directConnect).not.toHaveBeenCalled();
            }
        );
    });

    describe('getCredentialsForDestinationService', () => {
        const encodedInstanceSettings = Buffer.from(
            `${encodeURIComponent(mockInstanceSettings.clientid)}:${encodeURIComponent(
                mockInstanceSettings.clientsecret
            )}`
        ).toString('base64');

        it('Service has uaa config', async () => {
            const user = await getCredentialsForDestinationService('instance_has_uaa');
            expect(user).toBe(encodedInstanceSettings);
        });

        it('Service has no uaa but its own id/secret', async () => {
            const user = await getCredentialsForDestinationService('instance');
            expect(user).toBe(encodedInstanceSettings);
        });

        it('Invalid instance', async () => {
            await expect(getCredentialsForDestinationService('invalid')).rejects.toThrow();
        });

        it('Instance does not exist', async () => {
            await expect(getCredentialsForDestinationService('noinstance')).rejects.toThrow();
        });

        it('Instance does not have credentials', async () => {
            await expect(getCredentialsForDestinationService('nocredentials')).rejects.toThrow();
        });
    });

    describe('getDestinationUrlForAppStudio', () => {
        const destination: Destination = destinations['ON_PREM_WITH_PATH'];
        const path = new URL(destination.Host).pathname;

        it('Host changes', async () => {
            const newUrl = await getDestinationUrlForAppStudio(destination.Name);
            expect(new URL(newUrl).origin).toBe(`https://${destination.Name.toLocaleLowerCase()}.dest`);
            expect(new URL(newUrl).pathname).toBe('/');
        });

        it('Host changes, path stays unchanged', async () => {
            const newUrl = await getDestinationUrlForAppStudio(destination.Name, path);
            expect(new URL(newUrl).origin).toBe(`https://${destination.Name.toLocaleLowerCase()}.dest`);
            expect(new URL(newUrl).pathname).toBe(path);
        });
    });

    describe('listDestinations', () => {
        const server = 'https://destinations.example';

        beforeAll(() => {
            nock(server).get('/reload').reply(200).persist();
            process.env[ENV.H2O_URL] = server;
            process.env[ENV.HTTP_PROXY] = server;
            process.env[ENV.HTTPS_PROXY] = server;
        });

        afterAll(() => {
            delete process.env[ENV.H2O_URL];
            delete process.env[ENV.HTTP_PROXY];
            delete process.env[ENV.HTTPS_PROXY];
            delete globalThis.GLOBAL_AGENT;
        });

        test('only destinations for development returned', async () => {
            nock(server)
                .get('/api/listDestinations')
                .replyWithFile(200, join(__dirname, 'mockResponses/destinations.json'));
            const actualDestinations = await listDestinations();
            destinationList.forEach((destination) => {
                expect(!!actualDestinations[destination.Name]).toBe(
                    destination.WebIDEEnabled?.toLowerCase() === 'true'
                );
            });
            // test host remains unchanged when no opts passed to api
            expect(actualDestinations['S4HC'].Host).toBe('https://s4hc-example-api.sap.example');
        });

        const devDestination = {
            Name: 'DEV',
            Type: 'HTTP',
            Authentication: 'NoAuthentication',
            ProxyType: 'Internet',
            Description: '',
            Host: 'https://dev.example'
        };

        test.each(['true', 'TRUE', 'True', ' true ', true])(
            'returns the destination when WebIDEEnabled is %p',
            async (WebIDEEnabled) => {
                nock(server)
                    .get('/api/listDestinations')
                    .reply(200, [{ ...devDestination, WebIDEEnabled }]);
                const actualDestinations = await listDestinations();
                expect(Object.keys(actualDestinations)).toEqual(['DEV']);
            }
        );

        test.each(['false', 'False', 'FALSE', '', 'yes', false, undefined])(
            'does not return the destination when WebIDEEnabled is %p',
            async (WebIDEEnabled) => {
                nock(server)
                    .get('/api/listDestinations')
                    .reply(200, [{ ...devDestination, WebIDEEnabled }]);
                const actualDestinations = await listDestinations();
                expect(Object.keys(actualDestinations)).toEqual([]);
            }
        );

        test('nothing returned', async () => {
            nock(server).get('/api/listDestinations').reply(200);
            const actualDestinations = await listDestinations();
            expect(Object.values(actualDestinations).length).toBe(0);
        });

        test('test stripping -api from s4hc destination', async () => {
            nock(server)
                .get('/api/listDestinations')
                .replyWithFile(200, join(__dirname, 'mockResponses/destinations.json'));
            const destinationsWithOpts = await listDestinations({ stripS4HCApiHosts: true });
            expect(destinationsWithOpts['S4HC'].Host).toBe('https://s4hc-example.sap.example');
        });

        test('patches global agent proxy settings when running in BAS', async () => {
            globalThis.GLOBAL_AGENT = { HTTP_PROXY: null, HTTPS_PROXY: null };

            nock(server)
                .get('/api/listDestinations')
                .replyWithFile(200, join(__dirname, 'mockResponses/destinations.json'));

            await listDestinations();

            expect(globalThis.GLOBAL_AGENT?.HTTP_PROXY).toBe(server);
            expect(globalThis.GLOBAL_AGENT?.HTTPS_PROXY).toBe(server);
        });

        test('does not patch GLOBAL_AGENT when there is no global agent being used', async () => {
            delete globalThis.GLOBAL_AGENT;

            nock(server)
                .get('/api/listDestinations')
                .replyWithFile(200, join(__dirname, 'mockResponses/destinations.json'));

            await expect(listDestinations()).resolves.not.toThrow();
            expect(globalThis.GLOBAL_AGENT).toBeUndefined();
        });

        test('does not patch GLOBAL_AGENT when in VSCode', async () => {
            const h2oUrl = process.env[ENV.H2O_URL];
            delete globalThis.GLOBAL_AGENT;
            delete process.env[ENV.H2O_URL];
            await expect(listDestinations()).rejects.toThrow();
            expect(globalThis.GLOBAL_AGENT).toBeUndefined();
            process.env[ENV.H2O_URL] = h2oUrl;
        });
    });

    describe('exposePort', () => {
        const server = 'http://localhost:3001/';

        test('calls app studio api with correct port', async () => {
            nock(server).get('/AppStudio/api/getHostByPort?port=1234').reply(200, { result: 'https://abcd.com' });
            const url = await exposePort(1234);
            expect(url).toStrictEqual('https://abcd.com');
        });
        test('catches error returned by app studio', async () => {
            nock(server).get('/AppStudio/api/getHostByPort?port=1234').reply(500);
            const url = await exposePort(1234);
            expect(url).toStrictEqual('');
        });
    });

    describe('createOAuth2UserTokenExchangeDest', () => {
        let envH20Settings: string | undefined;
        let envWSBaseURLSettings: string | undefined;
        const logger = new ToolsLogger();
        const infoMock = (logger.info = jest.fn());
        const debugMock = (logger.debug = jest.fn());

        const serviceInstanceName = 'my-abap-env';
        const server = 'https://destinations.example';

        beforeAll(() => {
            nock(server).get('/reload').reply(200).persist();
            envH20Settings = process.env[ENV.H2O_URL];
            envWSBaseURLSettings = process.env['WS_BASE_URL'];
            process.env[ENV.H2O_URL] = server;
            process.env[ENV.HTTP_PROXY] = server;
        });

        afterAll(() => {
            process.env[ENV.H2O_URL] = envH20Settings;
            process.env['WS_BASE_URL'] = envWSBaseURLSettings;
            jest.resetAllMocks();
        });

        beforeEach(() => {
            // test isolation, reset mock state between tests
            uaaCredentialsMock.credentials = credentials;
            cfTargetMock = cfTarget;
            process.env[ENV.H2O_URL] = server;
        });

        test('creation is only supported on BAS', async () => {
            delete process.env[ENV.H2O_URL];
            await expect(
                createOAuth2UserTokenExchangeDest(serviceInstanceName, {
                    uaaCredentials: uaaCredentialsMock.credentials.uaa,
                    hostUrl: uaaCredentialsMock.credentials.url
                })
            ).rejects.toThrow(/SAP Business Application Studio/);
        });

        test('generate new OAuth2UserTokenExchange SAP BTP destination', async () => {
            process.env['WS_BASE_URL'] = server; // Required for bas-sdk to ensure isAppStudio is true
            nock(server)
                .get('/api/listDestinations')
                .replyWithFile(200, join(__dirname, 'mockResponses/destinations.json'));
            await expect(
                createOAuth2UserTokenExchangeDest(
                    serviceInstanceName,
                    {
                        uaaCredentials: uaaCredentialsMock.credentials.uaa,
                        hostUrl: uaaCredentialsMock.credentials.url
                    },
                    logger
                )
            ).resolves.toMatchObject(destinations['abap-cloud-my-abap-env-testorg-testspace']);
            expect(mockCreateDestination).toHaveBeenCalledTimes(1);
            expect(mockCreateDestination.mock.calls[0][0]).toMatchObject({
                name: 'abap-cloud-my-abap-env-testorg-testspace',
                description:
                    "Destination generated by App Studio for Cloud Foundry Abap service instance: 'my-abap-env', Do not remove.",
                type: 'HTTP',
                proxyType: 'Internet',
                basProperties: {
                    html5DynamicDestination: 'true',
                    html5Timeout: '60000',
                    usage: 'odata_abap,dev_abap,abap_cloud'
                },
                credentials: {
                    authentication: 'OAuth2UserTokenExchange',
                    oauth2UserTokenExchange: {
                        clientId: 'CLIENT_ID/WITH/STH/TO/ENCODE',
                        clientSecret: 'CLIENT_SECRET',
                        tokenServiceURL: 'http://my-server/oauth/token',
                        tokenServiceURLType: 'Dedicated'
                    }
                }
            });
            expect(infoMock).toHaveBeenCalledTimes(1);
            expect(debugMock).toHaveBeenCalledTimes(1);
        });

        test('throw exception if no destination found in SAP BTP', async () => {
            process.env['WS_BASE_URL'] = server;
            nock(server).post('/api/createDestination').reply(200);
            nock(server).get('/api/listDestinations').reply(200);
            await expect(
                createOAuth2UserTokenExchangeDest(serviceInstanceName, {
                    uaaCredentials: uaaCredentialsMock.credentials.uaa,
                    hostUrl: uaaCredentialsMock.credentials.url
                })
            ).rejects.toThrow(/Destination not found on SAP BTP./);
        });

        test('throw exception if the existing destination has WebIDEEnabled set to false', async () => {
            process.env['WS_BASE_URL'] = server;
            nock(server).post('/api/createDestination').reply(200);
            nock(server)
                .get('/api/listDestinations')
                .reply(200, [
                    {
                        ...destinations['abap-cloud-my-abap-env-testorg-testspace'],
                        WebIDEEnabled: 'false'
                    }
                ]);
            await expect(
                createOAuth2UserTokenExchangeDest(serviceInstanceName, {
                    uaaCredentials: uaaCredentialsMock.credentials.uaa,
                    hostUrl: uaaCredentialsMock.credentials.url
                })
            ).rejects.toThrow(/Destination not found on SAP BTP./);
        });

        test('throw exception if no UAA credentials found', async () => {
            uaaCredentialsMock = {} as any;
            await expect(createOAuth2UserTokenExchangeDest(serviceInstanceName)).rejects.toThrow(
                /Could not retrieve SAP BTP credentials./
            );
        });

        test('retrieve credentials if optionally not provided', async () => {
            nock(server).post('/api/createDestination').reply(200);
            nock(server)
                .get('/api/listDestinations')
                .replyWithFile(200, join(__dirname, 'mockResponses/destinations.json'));
            const dest = await createOAuth2UserTokenExchangeDest(serviceInstanceName);
            expect(dest.Name).toBe('abap-cloud-my-abap-env-testorg-testspace');
            expect(mockApiGetInstanceCredentials).toHaveBeenCalledWith(serviceInstanceName);
            expect(mockCreateDestination).toHaveBeenCalledWith({
                basProperties: {
                    html5DynamicDestination: 'true',
                    html5Timeout: '60000',
                    usage: 'odata_abap,dev_abap,abap_cloud'
                },
                credentials: {
                    authentication: 'OAuth2UserTokenExchange',
                    oauth2UserTokenExchange: {
                        clientId: 'CLIENT_ID/WITH/STH/TO/ENCODE',
                        clientSecret: 'CLIENT_SECRET',
                        tokenServiceURL: 'http://my-server/oauth/token',
                        tokenServiceURLType: 'Dedicated'
                    }
                },
                description:
                    "Destination generated by App Studio for Cloud Foundry Abap service instance: 'my-abap-env', Do not remove.",
                name: 'abap-cloud-my-abap-env-testorg-testspace',
                proxyType: 'Internet',
                type: 'HTTP',
                url: new URL('http://123abcd-fully-resolved-host-url.abap.somewhereaws.hanavlab.ondemand.com/')
            });
        });

        test('throw exception if no dev space is created for the respective subaccount', async () => {
            cfTargetMock = {} as any;
            await expect(
                createOAuth2UserTokenExchangeDest(serviceInstanceName, {
                    uaaCredentials: uaaCredentialsMock.credentials.uaa,
                    hostUrl: uaaCredentialsMock.credentials.url
                })
            ).rejects.toThrow(/No Dev Space has been created for the subaccount./);
        });
    });
});
