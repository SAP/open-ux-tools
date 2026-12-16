import { jest } from '@jest/globals';
import prompts from 'prompts';
import AdmZip from 'adm-zip';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LogLevel, NullTransport, ToolsLogger } from '@sap-ux/logger';
import type { AbapServiceProvider } from '@sap-ux/axios-extension';
import type { AbapTarget } from '@sap-ux/system-access';
import type { AbapDeployConfig } from '../../../src/types/index.js';
import { AxiosError } from 'axios';

const __testdirname = dirname(fileURLToPath(import.meta.url));

// Import mock setup (this sets up jest.unstable_mockModule for @sap-ux/axios-extension and @sap-ux/store)
import {
    mockedStoreService,
    mockedUi5RepoService,
    mockCreateForAbap,
    mockedAdtService,
    mockedLrepService,
    mockPrettyPrintMessage
} from '../../__mocks__/index.js';

// Mock validate module to allow spying on ESM exports
const validateBeforeDeployMock = jest.fn<any>().mockResolvedValue({ result: true, summary: [] });
const showAdditionalInfoForOnPremMock = jest.fn<any>().mockResolvedValue(false);
const formatSummaryMock = jest.fn<any>().mockReturnValue('');
const checkForCredentialsMock = jest.fn<any>().mockResolvedValue(true);

// Import the real validate module first to get the real SummaryStatus enum and other exports
const realValidate = await import('../../../src/base/validate.js');

jest.unstable_mockModule('../../../src/base/validate', () => ({
    ...realValidate,
    validateBeforeDeploy: validateBeforeDeployMock,
    showAdditionalInfoForOnPrem: showAdditionalInfoForOnPremMock,
    formatSummary: formatSummaryMock,
    checkForCredentials: checkForCredentialsMock
}));

const { SummaryStatus } = realValidate;

// Dynamic imports AFTER all mocks are set up
const { createTransportRequest, deploy, undeploy } = await import('../../../src/base/deploy.js');

describe('base/deploy', () => {
    const nullLogger = new ToolsLogger({ transports: [new NullTransport()] });
    const app: AbapDeployConfig['app'] = {
        name: '~name',
        description: '~description',
        package: '~package',
        transport: '~transport'
    };
    const target = {
        url: 'http://target.example',
        client: '001'
    };
    const credentials = { username: '~username', password: '~password' };

    describe('deploy', () => {
        const archive = Buffer.from('TestData');
        const axiosError = (status: 401 | 412, headers?: Record<string, string>) => {
            return {
                isAxiosError: true,
                response: { status, headers }
            };
        };

        beforeEach(() => {
            mockedUi5RepoService.deploy.mockReset();
            mockedLrepService.deploy.mockReset();
            mockedAdtService.createTransportRequest.mockReset();
            jest.clearAllMocks();
            jest.restoreAllMocks();
            // Restore default mock implementations after clearAllMocks
            validateBeforeDeployMock.mockResolvedValue({ result: true, summary: [] });
            showAdditionalInfoForOnPremMock.mockResolvedValue(false);
            formatSummaryMock.mockReturnValue('');
            checkForCredentialsMock.mockResolvedValue(true);
        });

        test('No errors locally with url', async () => {
            mockedStoreService.read.mockResolvedValueOnce(credentials);
            mockedUi5RepoService.deploy.mockResolvedValue(undefined);

            await deploy(archive, { app, target }, nullLogger);
            expect(mockedUi5RepoService.deploy).toHaveBeenCalledWith({
                archive,
                bsp: app,
                testMode: undefined,
                safeMode: undefined
            });
            mockedUi5RepoService.deploy.mockClear();

            await deploy(archive, { app, target, test: true, safe: false, credentials }, nullLogger);
            expect(mockedUi5RepoService.deploy).toHaveBeenCalledWith({
                archive,
                bsp: app,
                testMode: true,
                safeMode: false
            });
            mockedUi5RepoService.deploy.mockClear();
            mockCreateForAbap.mockClear();

            const params = { hello: 'world' };
            await deploy(
                archive,
                { app, target: { ...target, params }, test: true, safe: false, credentials },
                nullLogger
            );
            expect(mockedUi5RepoService.deploy).toHaveBeenCalledWith({
                archive,
                bsp: app,
                testMode: true,
                safeMode: false
            });
            expect(mockCreateForAbap).toHaveBeenCalledWith(expect.objectContaining({ params }));
        });

        test('Log validation summaries regardless of validation result', async () => {
            mockedStoreService.read.mockResolvedValueOnce(credentials);
            mockedUi5RepoService.deploy.mockResolvedValue(undefined);
            validateBeforeDeployMock.mockResolvedValueOnce({
                result: true,
                summary: [{ message: 'Test', status: SummaryStatus.Valid }]
            });

            await deploy(archive, { app, target }, nullLogger);
            expect(mockedUi5RepoService.deploy).toHaveBeenCalledWith({
                archive,
                bsp: app,
                testMode: undefined,
                safeMode: undefined
            });
            mockedUi5RepoService.deploy.mockClear();

            await deploy(archive, { app, target, test: true, safe: false, credentials }, nullLogger);
            expect(mockedUi5RepoService.deploy).toHaveBeenCalledWith({
                archive,
                bsp: app,
                testMode: true,
                safeMode: false
            });
            mockedUi5RepoService.deploy.mockClear();
            mockCreateForAbap.mockClear();

            const params = { hello: 'world' };
            await deploy(
                archive,
                { app, target: { ...target, params }, test: true, safe: false, credentials },
                nullLogger
            );
            expect(mockedUi5RepoService.deploy).toHaveBeenCalledWith({
                archive,
                bsp: app,
                testMode: true,
                safeMode: false
            });
            expect(mockCreateForAbap).toHaveBeenCalledWith(expect.objectContaining({ params }));
            expect(formatSummaryMock).toHaveBeenCalled();
        });

        test('Successful retry after known axios error', async () => {
            mockCreateForAbap.mockClear();
            mockedUi5RepoService.deploy.mockResolvedValue(undefined);
            mockedUi5RepoService.deploy.mockRejectedValueOnce(axiosError(412));
            await deploy(archive, { app, target, yes: true }, nullLogger);
            mockedUi5RepoService.deploy.mockRejectedValueOnce(axiosError(401));
            prompts.inject(['~username', '~password']);
            const warnSpy = jest.spyOn(nullLogger, 'warn');
            const infoSpy = jest.spyOn(nullLogger, 'info');
            await deploy(archive, { app, target, yes: true }, nullLogger);
            expect(mockCreateForAbap).toHaveBeenCalledWith(
                expect.objectContaining({ auth: { password: '~password', username: '~username' } })
            );
            expect(mockCreateForAbap).toHaveBeenCalledTimes(3);
            expect(warnSpy).toHaveBeenCalledTimes(3);
            expect(infoSpy).toHaveBeenCalledTimes(4);
        });

        test('Successful retry after known axios error (cloud target)', async () => {
            const configCloud = {
                app,
                target: {
                    scp: true,
                    serviceKey: {
                        uaa: {
                            username: '~username',
                            password: '~password',
                            clientid: '~client',
                            clientsecret: '~clientsecret',
                            url: '~url'
                        }
                    },
                    url: '~targetUrl'
                } as AbapTarget,
                yes: true
            };
            mockedUi5RepoService.deploy.mockRejectedValueOnce(axiosError(401));
            prompts.inject(['~uaa-username', '~uaa-password']);

            await deploy(archive, configCloud, nullLogger);

            expect(configCloud.target.serviceKey?.uaa).toEqual({
                username: '~uaa-username',
                password: '~uaa-password',
                clientid: '~client',
                clientsecret: '~clientsecret',
                url: '~url'
            });

            expect(mockedUi5RepoService.deploy).toHaveBeenCalledWith({
                archive,
                bsp: app,
                testMode: undefined,
                safeMode: undefined
            });
        });

        test('Handle 401 error with unsupported authentication type', async () => {
            checkForCredentialsMock.mockResolvedValue(true);
            const sameIdError = axiosError(401);
            mockedUi5RepoService.deploy.mockRejectedValueOnce(sameIdError);
            checkForCredentialsMock.mockResolvedValue(false);
            const warnSpy = jest.spyOn(nullLogger, 'warn');
            const infoSpy = jest.spyOn(nullLogger, 'info');
            try {
                await deploy(
                    archive,
                    { app, target: { ...target, destination: '~SAMLAssertionDestination' }, yes: true, retry: true },
                    nullLogger
                );
                fail('Should have thrown an error');
            } catch (error) {
                expect(error).toBe(sameIdError);
            }
            expect(warnSpy).toHaveBeenCalledTimes(2);
            expect(infoSpy).toHaveBeenCalledTimes(1);
            expect(checkForCredentialsMock).toHaveBeenCalledTimes(1);
        });

        test('Axios Error and no retry', async () => {
            const sameIdError = axiosError(412);
            mockedUi5RepoService.deploy.mockRejectedValueOnce(sameIdError);
            try {
                await deploy(archive, { app, target, retry: false }, nullLogger);
                fail('Should have thrown an error');
            } catch (error) {
                expect(error).toBe(sameIdError);
            }
        });

        test('Fail fast on 412 with no retry: no safe-mode messages and no second request', async () => {
            const sapMessage = JSON.stringify({ message: 'Safe mode violation detected' });
            const safeModeError = axiosError(412, { 'sap-message': sapMessage });
            mockedUi5RepoService.deploy.mockRejectedValueOnce(safeModeError);
            const warnSpy = jest.spyOn(nullLogger, 'warn');

            await expect(deploy(archive, { app, target, retry: false }, nullLogger)).rejects.toBe(safeModeError);

            expect(mockedUi5RepoService.deploy).toHaveBeenCalledTimes(1);
            expect(mockPrettyPrintMessage).not.toHaveBeenCalled();
            expect(warnSpy).not.toHaveBeenCalledWith(expect.stringContaining('Safe-mode protection'));
        });

        test('Throw error after retries', async () => {
            const sameIdError = axiosError(412);
            mockedUi5RepoService.deploy.mockRejectedValue(sameIdError);
            try {
                await deploy(archive, { app, target, yes: true }, nullLogger);
                fail('Should have thrown an error');
            } catch (error) {
                expect(error).toBe(sameIdError);
            }
        });

        test('Delegates sap-message header logging to prettyPrintMessage before safe-mode prompt on 412', async () => {
            const sapMessage = JSON.stringify({
                message: 'Safe mode violation detected',
                details: [{ severity: 'error', message: 'Object ZTEST is locked' }]
            });
            mockedUi5RepoService.deploy.mockRejectedValueOnce(axiosError(412, { 'sap-message': sapMessage }));
            mockedUi5RepoService.deploy.mockResolvedValue(undefined);
            const warnSpy = jest.spyOn(nullLogger, 'warn');

            await deploy(archive, { app, target, yes: true }, nullLogger);

            expect(mockPrettyPrintMessage).toHaveBeenCalledWith({ msg: sapMessage, log: nullLogger });
            expect(warnSpy).toHaveBeenCalledWith(
                'Safe-mode protection may have found potential problems and prevented the deployment.\nPlease check the messages above.'
            );
        });

        test('Does not call prettyPrintMessage nor refer to messages above when 412 response has no sap-message header', async () => {
            mockedUi5RepoService.deploy.mockRejectedValueOnce(axiosError(412));
            mockedUi5RepoService.deploy.mockResolvedValue(undefined);
            const warnSpy = jest.spyOn(nullLogger, 'warn');

            await deploy(archive, { app, target, yes: true }, nullLogger);

            expect(mockPrettyPrintMessage).not.toHaveBeenCalled();
            expect(warnSpy).toHaveBeenCalledWith(
                'Safe-mode protection may have found potential problems and prevented the deployment.'
            );
        });

        test.each([
            ['with', { 'sap-message': JSON.stringify({ message: 'Safe mode violation detected' }) }],
            ['without', undefined]
        ])(
            'Retries with safe mode disabled when confirmed at the prompt %s a sap-message header',
            async (_, headers) => {
                mockedUi5RepoService.deploy.mockRejectedValueOnce(axiosError(412, headers));
                mockedUi5RepoService.deploy.mockResolvedValue(undefined);
                prompts.inject([true]);

                await deploy(archive, { app, target }, nullLogger);

                expect(mockedUi5RepoService.deploy).toHaveBeenCalledTimes(2);
                expect(mockedUi5RepoService.deploy).toHaveBeenLastCalledWith(
                    expect.objectContaining({ safeMode: false })
                );
            }
        );

        test.each([
            [undefined, 'Safe mode is not set, the backend default applies.'],
            [true, 'Safe mode is enabled.']
        ])(
            'Logs safe mode state %s at debug level before the safe-mode warning on 412',
            async (safe, expectedMessage) => {
                mockedUi5RepoService.deploy.mockRejectedValueOnce(axiosError(412));
                mockedUi5RepoService.deploy.mockResolvedValue(undefined);
                const debugSpy = jest.spyOn(nullLogger, 'debug');

                await deploy(archive, { app, target, yes: true, safe }, nullLogger);

                expect(debugSpy).toHaveBeenCalledWith(expectedMessage);
            }
        );

        test('Does not offer safe-mode retry on 412 when safe mode is already disabled', async () => {
            const error = axiosError(412);
            mockedUi5RepoService.deploy.mockRejectedValue(error);
            const warnSpy = jest.spyOn(nullLogger, 'warn');
            const infoSpy = jest.spyOn(nullLogger, 'info');

            await expect(deploy(archive, { app, target, yes: true, safe: false }, nullLogger)).rejects.toBe(error);

            expect(mockedUi5RepoService.deploy).toHaveBeenCalledTimes(1);
            expect(infoSpy).toHaveBeenCalledWith(
                'Safe mode is already disabled in the configuration, the deployment is not retried.'
            );
            expect(warnSpy).not.toHaveBeenCalledWith(expect.stringContaining('Safe-mode protection'));
        });

        test('Throw unknown error', async () => {
            const unknownError = new Error();
            mockedUi5RepoService.deploy.mockRejectedValue(unknownError);
            try {
                await deploy(archive, { app, target }, nullLogger);
                fail('Should have thrown an error');
            } catch (error) {
                expect(error).toBe(unknownError);
            }
        });

        test('Certificate error with GA help link', async () => {
            // ErrorHandler will only work with fully formed AxiosErrors
            const certError = new AxiosError('Unable to verify signature in chain', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE');
            mockedUi5RepoService.deploy.mockRejectedValueOnce(certError);
            const logInfoSpy = jest.spyOn(nullLogger, 'info');
            try {
                await deploy(archive, { app, target, retry: false }, nullLogger);
                fail('Should have thrown an error');
            } catch (error) {
                expect(error).toBe(certError);
                expect(logInfoSpy).toHaveBeenNthCalledWith(2, expect.stringContaining('https://ga.support.sap.com/'));
            }
        });

        test('Does not show debug hint when config.log is at Debug level', async () => {
            const unknownError = new Error('~error');
            mockedUi5RepoService.deploy.mockRejectedValue(unknownError);
            const logErrorSpy = jest.spyOn(nullLogger, 'error');
            try {
                await deploy(archive, { app, target, log: LogLevel.Debug }, nullLogger);
                fail('Should have thrown an error');
            } catch (error) {
                expect(error).toBe(unknownError);
            }
            expect(logErrorSpy).not.toHaveBeenCalledWith(expect.stringContaining('Change logging level'));
        });

        test('Does not show debug hint when config.log is above Debug level', async () => {
            const unknownError = new Error('~error');
            mockedUi5RepoService.deploy.mockRejectedValue(unknownError);
            const logErrorSpy = jest.spyOn(nullLogger, 'error');
            try {
                await deploy(archive, { app, target, log: LogLevel.Silly }, nullLogger);
                fail('Should have thrown an error');
            } catch (error) {
                expect(error).toBe(unknownError);
            }
            expect(logErrorSpy).not.toHaveBeenCalledWith(expect.stringContaining('Change logging level'));
        });

        test('Shows debug hint when config.log is below Debug level', async () => {
            const unknownError = new Error('~error');
            mockedUi5RepoService.deploy.mockRejectedValue(unknownError);
            const logErrorSpy = jest.spyOn(nullLogger, 'error');
            try {
                await deploy(archive, { app, target, log: LogLevel.Info }, nullLogger);
                fail('Should have thrown an error');
            } catch (error) {
                expect(error).toBe(unknownError);
            }
            expect(logErrorSpy).toHaveBeenCalledWith(expect.stringContaining('Change logging level'));
        });

        test('Does not show debug hint when config.verbose is true', async () => {
            const unknownError = new Error('~error');
            mockedUi5RepoService.deploy.mockRejectedValue(unknownError);
            const logErrorSpy = jest.spyOn(nullLogger, 'error');
            try {
                await deploy(archive, { app, target, verbose: true }, nullLogger);
                fail('Should have thrown an error');
            } catch (error) {
                expect(error).toBe(unknownError);
            }
            expect(logErrorSpy).not.toHaveBeenCalledWith(expect.stringContaining('Change logging level'));
        });

        test('Creates new transport request during deployment and reset createTransport param', async () => {
            mockedStoreService.read.mockResolvedValueOnce(credentials);
            mockedUi5RepoService.deploy.mockResolvedValue(undefined);
            mockedAdtService.createTransportRequest.mockResolvedValueOnce('~transport123');
            const config = { app, target, test: true, safe: false, credentials, createTransport: true };
            await deploy(archive, config, nullLogger);
            expect(mockedUi5RepoService.deploy).toHaveBeenCalledWith({
                archive,
                bsp: { ...app, transport: '~transport123' },
                testMode: true,
                safeMode: false
            });
            expect(config.createTransport).toBe(false);
            expect(mockedAdtService.createTransportRequest).toHaveBeenCalledTimes(1);
            expect(mockedAdtService.createTransportRequest).toHaveBeenCalledWith(
                expect.objectContaining({ description: 'For ABAP repository ~name, created by SAP Open UX Tools' })
            );
        });

        test('should truncate transport request description', async () => {
            const createTransportRequestMock = jest.fn();
            createTransportRequestMock.mockResolvedValueOnce('~transport123');
            const mockProvider = {
                getAdtService: () => {
                    return {
                        createTransportRequest: createTransportRequestMock
                    };
                }
            };

            const tr = await createTransportRequest(
                {
                    app: {
                        name: 'app-name-with-extra-chars',
                        package: 'package1'
                    }
                } as AbapDeployConfig,
                nullLogger,
                mockProvider as unknown as AbapServiceProvider
            );

            expect(tr).toBe('~transport123');
            expect(createTransportRequestMock).toHaveBeenCalledWith(
                expect.objectContaining({
                    description: 'For ABAP repository app-name-with-extra-chars, created by...'
                })
            );
        });

        test('Throws error if transport is not returned from ADT service', async () => {
            mockedAdtService.createTransportRequest.mockResolvedValueOnce(undefined);

            try {
                await deploy(
                    archive,
                    { app, target, test: true, safe: false, credentials, createTransport: true },
                    nullLogger
                );
                fail('Should have thrown an error');
            } catch (error) {
                expect(error.message).toBe('Transport request could not be created for application ~name.');
            }
            expect(mockedAdtService.createTransportRequest).toHaveBeenCalledTimes(1);
        });

        test('Throws error creating new transport request during deployment', async () => {
            mockedStoreService.read.mockResolvedValueOnce(credentials);
            mockedUi5RepoService.deploy.mockResolvedValue(undefined);
            mockedAdtService.createTransportRequest.mockRejectedValueOnce(new Error('ADT Service Not Found'));

            try {
                await deploy(
                    archive,
                    { app, target, test: true, safe: false, credentials, createTransport: true },
                    nullLogger
                );
                fail('Should have thrown an error');
            } catch (error) {
                expect(error.message).toBe('ADT Service Not Found');
            }
            expect(mockedAdtService.createTransportRequest).toHaveBeenCalledTimes(1);
        });
        test('additional info logged', async () => {
            jest.spyOn(nullLogger, 'info');
            showAdditionalInfoForOnPremMock.mockResolvedValue(true);
            await deploy(archive, { app, target }, nullLogger);
            expect(nullLogger.info).toHaveBeenCalledTimes(3);
        });

        describe('adaptation projects', () => {
            const adpArchive = new AdmZip();
            adpArchive.addLocalFolder(join(__testdirname, '../../fixtures/adp/webapp'));

            test('No errors deploying to LREP', async () => {
                mockedStoreService.read.mockResolvedValueOnce(credentials);
                mockedLrepService.deploy.mockResolvedValue(undefined);

                await deploy(adpArchive.toBuffer(), { app: {}, target }, nullLogger);
                expect(mockedLrepService.deploy).toHaveBeenCalledWith(expect.any(Buffer), {
                    layer: 'VENDOR',
                    namespace: 'apps/sap.ui.demoapps.rta.fiorielements/appVariants/adp.example/'
                });
            });

            test('Does not offer safe-mode retry on 412 when deploying to LREP', async () => {
                const error = axiosError(412);
                mockedLrepService.deploy.mockRejectedValue(error);
                const warnSpy = jest.spyOn(nullLogger, 'warn');

                await expect(deploy(adpArchive.toBuffer(), { app: {}, target, yes: true }, nullLogger)).rejects.toBe(
                    error
                );

                expect(mockedLrepService.deploy).toHaveBeenCalledTimes(1);
                expect(warnSpy).not.toHaveBeenCalledWith(expect.stringContaining('Safe-mode protection'));
            });

            test('Test mode not supporterd in LREP', async () => {
                try {
                    await deploy(adpArchive.toBuffer(), { app: {}, target, test: true }, nullLogger);
                    fail('Should have thrown an error');
                } catch (error) {
                    expect(error.message).toMatch(/test mode not supported/);
                }
            });

            test('Not an adaptation project but no app name provided', async () => {
                try {
                    await deploy(archive, { app: {}, target }, nullLogger);
                    fail('Should have thrown an error');
                } catch (error) {
                    expect(error.message).toMatch(/Invalid deployment configuration/);
                }
            });
        });

        test('throws actionable error when provider is not an AbapServiceProvider', async () => {
            // Simulate a destination where isAbapSystem returned false, resulting in a plain
            // ServiceProvider without getUi5AbapRepository (e.g. WebIDEUsage=odata_gen only)
            const nonAbapProvider = { defaults: {} } as unknown as AbapServiceProvider;
            mockCreateForAbap.mockReturnValueOnce(nonAbapProvider);
            try {
                await deploy(archive, { app, target: { ...target, destination: 'MYTESTDEST' } }, nullLogger);
                fail('Should have thrown an error');
            } catch (error) {
                expect(error).toBeInstanceOf(TypeError);
                expect(error.message).toContain('MYTESTDEST');
                expect(error.message).toContain('not recognized as an ABAP system');
            }
        });
    });

    describe('undeploy', () => {
        beforeEach(() => {
            mockedUi5RepoService.undeploy.mockReset();
            mockedAdtService.createTransportRequest.mockReset();
        });
        test('Does not offer safe-mode retry on 412 during undeploy', async () => {
            const error = { isAxiosError: true, response: { status: 412 } };
            mockedUi5RepoService.undeploy.mockRejectedValue(error);
            const warnSpy = jest.spyOn(nullLogger, 'warn');

            await expect(undeploy({ app, target, yes: true }, nullLogger)).rejects.toBe(error);

            expect(mockedUi5RepoService.undeploy).toHaveBeenCalledTimes(1);
            expect(warnSpy).not.toHaveBeenCalledWith(expect.stringContaining('Safe-mode protection'));
        });

        test('No errors', async () => {
            mockedUi5RepoService.undeploy.mockResolvedValue({});
            await undeploy({ app, target }, nullLogger);
            expect(mockedUi5RepoService.undeploy).toHaveBeenCalledWith({ bsp: app, testMode: undefined });
            await undeploy({ app, target, test: true }, nullLogger);
            expect(mockedUi5RepoService.undeploy).toHaveBeenCalledWith({ bsp: app, testMode: true });
        });

        test('Creates new transport request during undeployment and reset createTransport param', async () => {
            mockedStoreService.read.mockResolvedValueOnce(credentials);
            mockedUi5RepoService.undeploy.mockResolvedValue(undefined);
            mockedAdtService.createTransportRequest.mockResolvedValueOnce('~transport123');
            const config = { app, target, createTransport: true };
            await undeploy(config, nullLogger);
            expect(mockedUi5RepoService.undeploy).toHaveBeenCalledWith({
                bsp: { ...app, transport: '~transport123' },
                testMode: undefined
            });
            expect(config.createTransport).toBe(false);
            expect(mockedAdtService.createTransportRequest).toHaveBeenCalledTimes(1);
        });

        describe('adaptation projects', () => {
            const adpArchive = new AdmZip();
            adpArchive.addLocalFolder(join(__testdirname, '../../fixtures/adp/webapp'));

            test('should undeploy successfully from LREP', async () => {
                mockedStoreService.read.mockResolvedValueOnce(credentials);
                mockedLrepService.undeploy.mockResolvedValue(undefined);
                mockedAdtService.createTransportRequest.mockResolvedValueOnce('~transport123');

                const lrep = 'apps/sap.ui.demoapps.rta.fiorielements/appVariants/adp.example/';
                const config = {
                    app: { package: '~package', transport: '~transport' },
                    target,
                    createTransport: true,
                    lrep
                };

                await undeploy(config, nullLogger);
                expect(mockedLrepService.undeploy).toHaveBeenCalledWith({
                    namespace: lrep,
                    transport: '~transport123'
                });
            });
        });
    });

    describe('createTransportRequest', () => {
        test('Returns a new transport request during deployment', async () => {
            mockedAdtService.createTransportRequest.mockResolvedValueOnce('~transport123');
            const transportRequest = await createTransportRequest({ app, target }, nullLogger);
            expect(transportRequest).toBe('~transport123');
        });
    });
});
