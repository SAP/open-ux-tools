import { jest } from '@jest/globals';
import nock from 'nock';
import type { AppInfo, AbapServiceProvider, ErrorMessage, FileStoreService } from '../../src/index.js';
import mockErrorDetails from './mockResponses/errordetails.json';
import type { ToolsLogger } from '@sap-ux/logger';
import { WebIDEUsage as WebIDEUsageType, type Destination } from '@sap-ux/btp-utils';
import { type AxiosRequestConfig, type AxiosResponse } from 'axios';
import { info } from 'node:console';

const loggerMock: ToolsLogger = {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn()
} as Partial<ToolsLogger> as ToolsLogger;

const actualLogger = await import('@sap-ux/logger');
jest.unstable_mockModule('@sap-ux/logger', () => ({
    ...actualLogger,
    ToolsLogger: jest.fn().mockImplementation(() => loggerMock)
}));

const { Ui5AbapRepositoryService, createForAbap, createForDestination } = await import('../../src/index.js');

describe('Ui5AbapRepositoryService', () => {
    const server = 'http://sap.example';
    const validApp = 'VALID_APP';
    const validAppNs = '/NS/VALID_APP';
    const notExistingApp = 'NOT_EXISTING_APP';
    const restrictedApp = 'RESTRICTED_APP';
    const serverErrorApp = 'SERVER_ERROR_APP';
    const serverErrorBody = JSON.stringify({ error: { code: '500', message: { value: 'Internal Server Error' } } });
    const validAppInfo: AppInfo = {
        Name: validApp,
        Package: 'my_package',
        ZipArchive: 'EncodeZippedDataHere@!#'
    };
    const updateParams = `CodePage='UTF8'&CondenseMessagesInHttpResponseHeader=X&format=json`;
    const sapMessageHeader = JSON.stringify({
        code: '200',
        message: '~message',
        longtext_url: '~LongText',
        details: [{ code: '200', message: '~message', severity: 'info' }]
    });
    const service = createForAbap({ baseURL: server }).getUi5AbapRepository();
    const destination: Destination = {
        Name: 'name',
        Type: 'HTTP',
        Authentication: 'NoAuthentication',
        ProxyType: 'OnPremise',
        Host: 'https://destination.example',
        Description: 'description',
        WebIDEUsage: WebIDEUsageType.ODATA_ABAP
    };
    const destinationService = (createForDestination({}, destination) as AbapServiceProvider).getUi5AbapRepository();

    beforeAll(() => {
        nock.disableNetConnect();
        // mock an existing and not existing app
        // Note: encodeURIComponent encodes single quotes as %27, so we need to match the encoded URL
        nock(server)
            .get(
                (url) =>
                    url.includes(`/Repositories(%27${validApp}%27)`) || url.includes(`/Repositories('${validApp}')`)
            )
            .reply(200, { d: validAppInfo })
            .persist();
        nock(`https://${destination.Name}.dest`)
            .get(
                (url) =>
                    url.includes(`/Repositories(%27NOT_EXISTING_APP%27)`) ||
                    url.includes(`/Repositories('NOT_EXISTING_APP')`)
            )
            .reply(200, { d: validAppInfo })
            .persist();
        nock(server)
            .get(
                (url) =>
                    url.includes(`/Repositories(%27${notExistingApp}%27)`) ||
                    url.includes(`/Repositories('${notExistingApp}')`)
            )
            .reply(404, 'the app does not exist')
            .persist();
        nock(server)
            .get(
                (url) =>
                    url.includes(`/Repositories(%27${restrictedApp}%27)`) ||
                    url.includes(`/Repositories('${restrictedApp}')`)
            )
            .reply(401, { d: validAppInfo })
            .persist();
        nock(server)
            .get(
                (url) =>
                    url.includes(`/Repositories(%27${serverErrorApp}%27)`) ||
                    url.includes(`/Repositories('${serverErrorApp}')`)
            )
            .reply(500, serverErrorBody)
            .persist();
    });

    afterAll(() => {
        nock.abortPendingRequests();
        nock.cleanAll();
        nock.enableNetConnect();
    });

    beforeEach(() => {
        jest.resetModules();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('getInfo', () => {
        test('Existing app', async () => {
            const info = await service.getInfo(validApp);
            expect(info).toBeDefined();
            expect(info).toEqual(validAppInfo);
        });

        test('Non-existing app returning 404', async () => {
            const info = await service.getInfo(notExistingApp);
            expect(info).toBeUndefined();
        });

        test('Not authorized to access app', async () => {
            await expect(service.getInfo(restrictedApp)).rejects.toThrow();
        });

        test('Server error (500) logs the response body at debug level and re-throws', async () => {
            await expect(service.getInfo(serverErrorApp)).rejects.toThrow('Request failed with status code 500');
            expect(loggerMock.debug).toHaveBeenCalledWith(serverErrorBody);
        });
    });

    describe('downloadFiles', () => {
        test('Existing app', async () => {
            const data = await service.downloadFiles(validApp);
            expect(data).toBeDefined();
            expect(data.toString()).toEqual(validAppInfo.ZipArchive);
        });

        test('Non-existing app returning 404', async () => {
            const data = await service.downloadFiles(notExistingApp);
            expect(data).toBeUndefined();
        });

        test('Server error (500) logs the response body at debug level and re-throws', async () => {
            await expect(service.downloadFiles(serverErrorApp)).rejects.toThrow('Request failed with status code 500');
            expect(loggerMock.debug).toHaveBeenCalledWith(serverErrorBody);
        });
    });

    describe('downloadFilesViaAdt', () => {
        test('should recursively collect files and return a ZIP buffer', async () => {
            const mockFileStoreService = {
                getAppArchiveContent: jest
                    .fn()
                    .mockResolvedValueOnce([
                        { path: '/webapp', type: 'folder' },
                        { path: '/Component.js', type: 'file' }
                    ])
                    .mockResolvedValueOnce([{ path: '/webapp/index.html', type: 'file' }])
                    .mockResolvedValueOnce(Buffer.from('<html/>'))
                    .mockResolvedValueOnce(Buffer.from('Component content'))
            } as unknown as FileStoreService;

            const result = await service.downloadFilesViaAdt(validApp, mockFileStoreService);
            expect(result).toBeInstanceOf(Buffer);
            expect(result).toBeDefined();
            expect(result?.length).toBeGreaterThan(0);
        });

        test('should return undefined when no files are found', async () => {
            const mockFileStoreService = {
                getAppArchiveContent: jest.fn().mockResolvedValue([])
            } as unknown as FileStoreService;

            const result = await service.downloadFilesViaAdt(validApp, mockFileStoreService);
            expect(result).toBeUndefined();
        });
    });

    describe('getFileMetadataList', () => {
        test('should return immediate children when recursive is false (default)', async () => {
            const mockFileStoreService = {
                getAppArchiveContent: jest.fn().mockResolvedValue([
                    { path: '/webapp', type: 'folder' },
                    { path: '/Component.js', type: 'file' }
                ])
            } as unknown as FileStoreService;

            const result = await service.getFileMetadataList({
                appName: validApp,
                fileStoreService: mockFileStoreService
            });

            expect(mockFileStoreService.getAppArchiveContent).toHaveBeenCalledTimes(1);
            expect(mockFileStoreService.getAppArchiveContent).toHaveBeenCalledWith('folder', validApp, '');
            expect(result).toEqual([
                { path: '/webapp', type: 'folder' },
                { path: '/Component.js', type: 'file' }
            ]);
        });

        test('should traverse sub-folders when recursive is true', async () => {
            const mockFileStoreService = {
                getAppArchiveContent: jest
                    .fn()
                    .mockResolvedValueOnce([
                        { path: '/webapp', type: 'folder' },
                        { path: '/Component.js', type: 'file' }
                    ])
                    .mockResolvedValueOnce([{ path: '/webapp/index.html', type: 'file' }])
            } as unknown as FileStoreService;

            const result = await service.getFileMetadataList({
                appName: validApp,
                fileStoreService: mockFileStoreService,
                recursive: true
            });

            expect(mockFileStoreService.getAppArchiveContent).toHaveBeenCalledTimes(2);
            expect(mockFileStoreService.getAppArchiveContent).toHaveBeenCalledWith('folder', validApp, '');
            expect(mockFileStoreService.getAppArchiveContent).toHaveBeenCalledWith('folder', validApp, '/webapp');
            expect(result).toEqual([
                { path: '/webapp/index.html', type: 'file' },
                { path: '/Component.js', type: 'file' }
            ]);
        });

        test('should use provided rootPath as the starting point', async () => {
            const mockFileStoreService = {
                getAppArchiveContent: jest.fn().mockResolvedValue([{ path: '/test/mockdata.json', type: 'file' }])
            } as unknown as FileStoreService;

            const result = await service.getFileMetadataList({
                appName: validApp,
                fileStoreService: mockFileStoreService,
                rootPath: '/test'
            });

            expect(mockFileStoreService.getAppArchiveContent).toHaveBeenCalledWith('folder', validApp, '/test');
            expect(result).toEqual([{ path: '/test/mockdata.json', type: 'file' }]);
        });

        test('should return empty array when folder has no entries', async () => {
            const mockFileStoreService = {
                getAppArchiveContent: jest.fn().mockResolvedValue([])
            } as unknown as FileStoreService;

            const result = await service.getFileMetadataList({
                appName: validApp,
                fileStoreService: mockFileStoreService
            });

            expect(result).toEqual([]);
        });
    });

    describe('deploy', () => {
        const archive = Buffer.from('TestData');
        test('deploy new app with destination', async () => {
            nock(`https://${destination.Name}.dest`)
                .defaultReplyHeaders({
                    'sap-message': sapMessageHeader
                })
                .put(
                    `${Ui5AbapRepositoryService.PATH}/Repositories('${notExistingApp}')?saml2=disabled&${updateParams}`,
                    (body) => body.indexOf(archive.toString('base64')) !== -1
                )
                .reply(200);
            const response = await destinationService.deploy({
                archive,
                bsp: { name: notExistingApp }
            });
            expect(response.data).toBeDefined();
            expect(loggerMock.info).toHaveBeenCalledTimes(7); // Ensures the logFullURL method is called to support destinations
            expect(loggerMock.warn).toHaveBeenCalledTimes(1);
            expect(loggerMock.error).toHaveBeenCalledTimes(0);
        });

        test('deploy new app with destination with 400 error', async () => {
            const error: ErrorMessage = {
                code: '400',
                message: {
                    value: '~message'
                },
                innererror: {
                    transactionid: '~id',
                    timestamp: '~time',
                    'Error_Resolution': {
                        abc: '~message'
                    },
                    errordetails: [
                        {
                            code: '1',
                            message: '~message',
                            severity: 'error',
                            longtext_url: '~longtext_url'
                        }
                    ]
                }
            };
            nock(`https://${destination.Name}.dest`)
                .defaultReplyHeaders({
                    'sap-message': sapMessageHeader
                })
                .put(
                    `${Ui5AbapRepositoryService.PATH}/Repositories('${notExistingApp}')?saml2=disabled&${updateParams}`,
                    (body) => body.indexOf(archive.toString('base64')) !== -1
                )
                .reply(400, JSON.stringify({ error }));
            await expect(destinationService.deploy({ archive, bsp: { name: notExistingApp } })).rejects.toThrow();
            expect(loggerMock.info).toHaveBeenCalledTimes(4); // Ensures the logError flow is handled
        });

        test('deploy new app', async () => {
            nock(server)
                .defaultReplyHeaders({
                    'sap-message': sapMessageHeader
                })
                .post(
                    `${Ui5AbapRepositoryService.PATH}/Repositories?${updateParams}`,
                    (body) => body.indexOf(archive.toString('base64')) !== -1
                )
                .reply(200);

            const response = await service.deploy({ archive, bsp: { name: notExistingApp } });
            expect(response.data).toBeDefined();
        });

        test('deploy new app with additional parameter and info message', async () => {
            const transport = 'XYZ';
            nock(server)
                .defaultReplyHeaders({
                    'sap-message': sapMessageHeader
                })
                .post(
                    `${Ui5AbapRepositoryService.PATH}/Repositories?${updateParams}&TransportRequest=${transport}`,
                    (body) => body.indexOf(archive.toString('base64')) !== -1
                )
                .reply(200);

            const response = await service.deploy({ archive, bsp: { name: notExistingApp, transport } });
            expect(response.data).toBeDefined();
        });

        test('update existing app', async () => {
            nock(server)
                .put(
                    `${Ui5AbapRepositoryService.PATH}/Repositories('${validApp}')?${updateParams}`,
                    (body) => body.indexOf(archive.toString('base64')) !== -1
                )
                .reply(200);

            const response = await service.deploy({ archive, bsp: { name: validApp } });
            expect(response.data).toBeDefined();
        });

        test('deployment failed', async () => {
            nock(server)
                .put(
                    `${Ui5AbapRepositoryService.PATH}/Repositories('${validApp}')?${updateParams}`,
                    (body) => body.indexOf(archive.toString('base64')) !== -1
                )
                .reply(401, 'Deployment failed');
            await expect(service.deploy({ archive, bsp: { name: validApp } })).rejects.toThrow();
        });
        it.each([{ code: 408 }, { code: 504 }])('retry deployment based on error codes', async ({ code }) => {
            const badService = createForAbap({ baseURL: server }).getUi5AbapRepository();
            const mockPut = jest.fn().mockRejectedValue({
                response: {
                    status: code
                }
            });
            badService.put = mockPut;
            try {
                await badService.deploy({ archive, bsp: { name: validApp } });
                fail('Function should have thrown an error');
            } catch (error) {
                expect(error.response?.status).toBe(code);
                // in case of 504 we retry 2 times
                expect(mockPut).toHaveBeenCalledTimes(3);
            }
        });

        test('retry deployment on 504 and 408', async () => {
            const badService = createForAbap({ baseURL: server }).getUi5AbapRepository();
            const mockPut = jest.fn().mockRejectedValue({
                response: {
                    status: 504
                }
            });
            badService.put = mockPut;
            try {
                await badService.deploy({ archive, bsp: { name: validApp } });
                fail('Function should have thrown an error');
            } catch (error) {
                expect(error.response?.status).toBe(504);
                // in case of 504 we retry 2 times
                expect(mockPut).toHaveBeenCalledTimes(3);
            }
        });

        test('should retry to update repo on timeout with partial data from getInfo on second attempt', async () => {
            // Create a subclass that exposes the protected updateRepoRequest method for testing only
            class TestableUi5AbapRepositoryService extends Ui5AbapRepositoryService {
                public async testUpdateRepoRequest(
                    isExisting: boolean,
                    appName: string,
                    payload: string,
                    config: AxiosRequestConfig,
                    tryCount: number
                ): Promise<AxiosResponse | undefined> {
                    return this.updateRepoRequest(isExisting, appName, payload, config, tryCount);
                }
            }

            const service = new Ui5AbapRepositoryService();
            service.log = { warn: jest.fn(), info: jest.fn() } as any;
            const testUi5AbapRepositoryService = new TestableUi5AbapRepositoryService();
            const appName = 'test ';
            const payload = '{ "some" : "data" }';
            const config = {};
            testUi5AbapRepositoryService.getInfo = jest.fn().mockResolvedValue({});
            testUi5AbapRepositoryService.put = jest.fn().mockResolvedValue({ status: 200 });
            testUi5AbapRepositoryService.log = {
                warn: jest.fn(),
                info: jest.fn()
            } as any;

            // Call the testUpdateRepoRequest method with tryCount = 2 to simulate the second attempt
            const response = await testUi5AbapRepositoryService.testUpdateRepoRequest(
                false,
                appName,
                payload,
                config,
                2
            );
            expect(response).toBeDefined();
            // Test if the put method was called to update the existing repo
            expect(testUi5AbapRepositoryService.put).toHaveBeenCalledWith(
                `/Repositories('${encodeURIComponent(appName)}')`,
                payload,
                config
            );
            // Check that the warning message was logged
            expect(testUi5AbapRepositoryService.log.warn).toHaveBeenCalledWith(
                'Warning: The BSP application deployment timed out while waiting for a response from the backend. This may indicate the deployment was not finished. To resolve this, consider increasing the value of the HTML5.Timeout property for the destination.'
            );
            expect(testUi5AbapRepositoryService.log.info).toHaveBeenCalledWith(
                `${appName} found on target system: true`
            );
        });

        test('testMode enabled', async () => {
            nock(server)
                .put(
                    `${Ui5AbapRepositoryService.PATH}/Repositories('${validApp}')?${updateParams}&TestMode=true&SafeMode=true`
                )
                .reply(200);
            const response = await service.deploy({
                archive,
                bsp: { name: validApp },
                testMode: true,
                safeMode: true
            });
            expect(response.data).toBeDefined();
        });

        test('testMode enabled with error', async () => {
            nock(server)
                .put(
                    `${Ui5AbapRepositoryService.PATH}/Repositories('${validApp}')?${updateParams}&TestMode=true&SafeMode=true`
                )
                .reply(403, JSON.stringify(mockErrorDetails));
            const response = await service.deploy({
                archive,
                bsp: { name: validApp },
                testMode: true,
                safeMode: true
            });
            expect(response.data).toContain('CA-UI5-ABA-SAR');
        });
    });

    describe('undeploy', () => {
        beforeEach(() => {
            jest.resetAllMocks();
        });

        test('successful removal', async () => {
            nock(server)
                .delete(
                    `${Ui5AbapRepositoryService.PATH}/Repositories('${encodeURIComponent(validApp)}')?${updateParams}`
                )
                .reply(200);
            const response = await service.undeploy({ bsp: { name: validApp } });
            expect(response?.status).toBe(200);
        });

        test('successful removal - app name with namespace', async () => {
            nock(server)
                .get((url) =>
                    url.startsWith(`${Ui5AbapRepositoryService.PATH}/Repositories('${encodeURIComponent(validAppNs)}')`)
                )
                .reply(200, { d: validAppInfo })
                .persist();
            nock(server)
                .delete((url) =>
                    url.startsWith(`${Ui5AbapRepositoryService.PATH}/Repositories('${encodeURIComponent(validAppNs)}')`)
                )
                .reply(200);
            const response = await service.undeploy({ bsp: { name: validAppNs } });
            expect(response?.status).toBe(200);
        });

        test('successful with additional message', async () => {
            nock(server)
                .defaultReplyHeaders({
                    'sap-message': sapMessageHeader
                })
                .delete(`${Ui5AbapRepositoryService.PATH}/Repositories('${validApp}')?${updateParams}`)
                .reply(200);
            const response = await service.undeploy({ bsp: { name: validApp } });
            expect(response?.status).toBe(200);
            expect(loggerMock.info).toHaveBeenCalledTimes(4);
            expect(loggerMock.warn).toHaveBeenCalledTimes(0);
            expect(loggerMock.error).toHaveBeenCalledTimes(0);
        });

        test('successful undeploy with additional message using destination', async () => {
            nock(`https://${destination.Name}.dest`)
                .defaultReplyHeaders({
                    'sap-message': sapMessageHeader
                })
                .delete(
                    `${Ui5AbapRepositoryService.PATH}/Repositories('${notExistingApp}')?saml2=disabled&${updateParams}`
                )
                .reply(202);
            const response = await destinationService.undeploy({ bsp: { name: notExistingApp } });
            expect(response?.status).toBe(202);
            expect(loggerMock.debug).toHaveBeenCalledTimes(0);
            expect(loggerMock.info).toHaveBeenCalledTimes(5);
            expect(loggerMock.error).toHaveBeenCalledTimes(0);
        });

        test('failed removal', async () => {
            nock(server)
                .delete(`${Ui5AbapRepositoryService.PATH}/Repositories('${validApp}')?${updateParams}`)
                .reply(500, 'Internal Server Error');
            await expect(service.undeploy({ bsp: { name: validApp } })).rejects.toThrow();
        });

        test('failed removal, not authorised', async () => {
            const appName = 'TestApp';
            nock(server).get(`${Ui5AbapRepositoryService.PATH}/Repositories(%27${appName}%27)?$format=json`).reply(401);
            await expect(service.undeploy({ bsp: { name: appName } })).rejects.toThrow();
            expect(loggerMock.debug).toHaveBeenCalledTimes(2);
            expect(loggerMock.info).toHaveBeenCalledTimes(0);
            expect(loggerMock.error).toHaveBeenCalledTimes(0);
        });

        test('failed removal, application not found', async () => {
            const appName = 'TestApp';
            nock(server).get(`${Ui5AbapRepositoryService.PATH}/Repositories('${appName}')?$format=json`).reply(404);
            const response = await service.undeploy({ bsp: { name: appName } });
            expect(response).toBeUndefined();
        });

        test('failed removal but handle repeat request', async () => {
            const appName = 'TestAppRecursive';
            nock(server)
                .get(`${Ui5AbapRepositoryService.PATH}/Repositories('${appName}')?$format=json`)
                .reply(200, { d: { ...validAppInfo, Name: appName } });
            nock(server)
                .delete(`${Ui5AbapRepositoryService.PATH}/Repositories('${appName}')?${updateParams}`)
                .reply(400);
            nock(server)
                .delete(`${Ui5AbapRepositoryService.PATH}/Repositories('${appName}')?${updateParams}`)
                .reply(200);
            const response = await service.undeploy({ bsp: { name: appName } });
            expect(response?.status).toBe(200);
        });
    });

    describe('Validate Ui5AbapRepositoryService private methods', () => {
        test('Validate private methods', async () => {
            /**
             * Extension of Ui5AbapRepository class to make `createPayload` and `getAbapFrontendUrl` public and available for testing.
             */
            class ServiceForTesting extends Ui5AbapRepositoryService {
                public createPayload = super.createPayload;
                public getAbapFrontendUrl = super.getAbapFrontendUrl;
            }
            const publicUrl = 'http://sap.server';
            const service = new ServiceForTesting({ publicUrl });
            const inputDescription = `<my&special"'description>`;
            const xmlPayload = service.createPayload(Buffer.from('TestData'), 'special&name', inputDescription, '');
            // Ensure special characters are encoded
            expect(xmlPayload).not.toContain('special&name');
            expect(xmlPayload).toContain('special&amp;name');
            expect(xmlPayload).not.toContain(inputDescription);
            expect(xmlPayload).toContain('&lt;my&amp;special&quot;&apos;description&gt;');
            expect(xmlPayload).toContain(` xml:base="${publicUrl}"`);
            expect(xmlPayload).toContain(`<id>${publicUrl}/Repositories('special&amp;name')</id>`);
            // ABAP frontend reflects
            expect(service.getAbapFrontendUrl()).toEqual(publicUrl);

            const publicS4HanaCloudUrl = 'https://my12345-api.lab.s4hana.cloud.sap';
            const s4HanaCloudService = new ServiceForTesting({ publicUrl: publicS4HanaCloudUrl });
            expect(s4HanaCloudService.getAbapFrontendUrl()).toEqual('https://my12345.lab.s4hana.cloud.sap');
        });
    });
});
