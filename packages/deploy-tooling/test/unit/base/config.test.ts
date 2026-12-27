import { jest } from '@jest/globals';
import { type UrlAbapTarget, isUrlTarget } from '@sap-ux/system-access';
import type { AbapDeployConfig } from '../../../src/types/index.js';

const mockIsAppStudio = jest.fn<() => boolean>().mockReturnValue(false);

const realBtpUtils = await import('@sap-ux/btp-utils');
jest.unstable_mockModule('@sap-ux/btp-utils', () => ({
    ...realBtpUtils,
    isAppStudio: mockIsAppStudio
}));

const { getConfigForLogging, validateConfig } = await import('../../../src/base/config.js');

describe('base/config', () => {
    test('isUrlTarget', () => {
        expect(isUrlTarget({ url: '~url' })).toBe(true);
        expect(isUrlTarget({ destination: '~destination' })).toBe(false);
    });

    describe('getConfigForLogging', () => {
        test('no credentials included', () => {
            const config = {
                app: {
                    name: 'world'
                }
            } as AbapDeployConfig;
            const configForLogging = getConfigForLogging(config);
            expect(configForLogging).toBe(config);
        });
        test('credentials are being removed', () => {
            const config = {
                app: {
                    name: 'world'
                },
                credentials: {
                    username: '~user',
                    password: '~password'
                }
            } as AbapDeployConfig;
            const configForLogging = getConfigForLogging(config);
            expect(configForLogging.credentials).toBe('hidden');
            expect(configForLogging.app).toEqual(config.app);
        });
    });

    describe('validateConfig', () => {
        const validConfig = {
            app: {
                name: '~name',
                desription: '~description',
                package: '~package',
                transport: '~transport'
            },
            target: {
                url: 'http://target.example'
            } as UrlAbapTarget
        };

        const mockLogger = { warn: jest.fn() } as any;

        beforeEach(() => {
            mockIsAppStudio.mockReset().mockReturnValue(false);
            mockLogger.warn.mockClear();
        });

        test('valid config', () => {
            mockIsAppStudio.mockReturnValueOnce(false);
            expect(() => validateConfig(validConfig)).not.toThrow();
            mockIsAppStudio.mockReturnValueOnce(true);
            expect(() => validateConfig({ app: validConfig.app, target: { destination: '~dest' } })).not.toThrow();
        });

        test('config missing', () => {
            expect(() => validateConfig(undefined)).toThrow();
        });

        test('incorrect app', () => {
            const config = { app: { ...validConfig.app }, target: validConfig.target };
            delete (config as any).app;
            expect(() => validateConfig(config)).toThrow();
        });

        test('incorrect target', () => {
            const config = { app: validConfig.app, target: { ...validConfig.target } };
            delete (config.target as any).url;
            mockIsAppStudio.mockReturnValueOnce(false);
            expect(() => validateConfig(config)).toThrow('target-url');
            mockIsAppStudio.mockReturnValueOnce(true);
            expect(() => validateConfig(config)).toThrow('target-destination');
            delete (config as any).target;
            expect(() => validateConfig(config)).toThrow('target');
        });

        test('zeros added to client', () => {
            const config = { app: validConfig.app, target: { ...validConfig.target } };
            config.target.client = '1';
            validateConfig(config);
            expect(config.target.client).toBe('001');
        });

        test('warns once about the S/4HANA Cloud API host without changing the URL or logging query data', () => {
            const url = 'https://my11111.s4hana.ondemand.com:8443/sap?client=private-value';
            const config: AbapDeployConfig = {
                app: { ...validConfig.app, package: '$TMP' },
                target: { url, authenticationType: 'reentranceTicket' }
            };

            validateConfig(config, mockLogger);

            expect(mockLogger.warn).toHaveBeenCalledTimes(1);
            expect(mockLogger.warn).toHaveBeenCalledWith(
                expect.stringContaining(
                    "change the host in 'target.url' from 'my11111.s4hana.ondemand.com' to 'my11111-api.s4hana.ondemand.com'"
                )
            );
            expect(mockLogger.warn).not.toHaveBeenCalledWith(expect.stringContaining('private-value'));
            expect(config.target.url).toBe(url);
            expect(() => validateConfig(config)).not.toThrow();
        });

        test.each<AbapDeployConfig['target']>([
            { url: 'https://my11111-api.s4hana.ondemand.com', authenticationType: 'reentranceTicket' },
            { url: 'https://my11111.s4hana.ondemand.com', authenticationType: 'basic' },
            { url: 'https://my11111.s4hana.ondemand.com' },
            { destination: '~dest', authenticationType: 'reentranceTicket' },
            { url: 'https://other.s4hana.ondemand.com', authenticationType: 'reentranceTicket' },
            { url: 'https://my11111.test.s4hana.ondemand.com', authenticationType: 'reentranceTicket' },
            { url: 'not a URL', authenticationType: 'reentranceTicket' },
            { url: 'https://erp.example', authenticationType: 'reentranceTicket' },
            { url: 'https://my11111.s4hana.ondemand.com.example', authenticationType: 'reentranceTicket' },
            { url: 'env:SAP_UX_UNSET_DEPLOY_TEST_URL', authenticationType: 'reentranceTicket' },
            { url: 'https://my11111.s4hana.ondemand.com', authenticationType: 'reentranceTicket', systemType: 'OnPrem' }
        ])('does not warn for target %o', (target) => {
            const config = { app: { ...validConfig.app, package: '$TMP' }, target };

            validateConfig(config, mockLogger);

            expect(mockLogger.warn).not.toHaveBeenCalled();
        });

        test('checks the host of an environment URL without replacing the reference', () => {
            const env = jest.replaceProperty(process, 'env', {
                ...process.env,
                SAP_UX_DEPLOY_TEST_URL: 'https://my33333.s4hana.ondemand.com'
            });
            try {
                const config: AbapDeployConfig = {
                    app: { ...validConfig.app, package: '$TMP' },
                    target: { url: 'env:SAP_UX_DEPLOY_TEST_URL', authenticationType: 'reentranceTicket' }
                };

                validateConfig(config, mockLogger);

                expect(mockLogger.warn).toHaveBeenCalledWith(
                    expect.stringContaining('my33333-api.s4hana.ondemand.com')
                );
                expect(config.target.url).toBe('env:SAP_UX_DEPLOY_TEST_URL');
            } finally {
                env.restore();
            }
        });

        test('does not warn when Business Application Studio uses the destination instead of the URL', () => {
            mockIsAppStudio.mockReturnValueOnce(true);
            const config: AbapDeployConfig = {
                app: { ...validConfig.app, package: '$TMP' },
                target: {
                    destination: '~dest',
                    url: 'https://my11111.s4hana.ondemand.com',
                    authenticationType: 'reentranceTicket'
                }
            };

            validateConfig(config, mockLogger);

            expect(mockLogger.warn).not.toHaveBeenCalled();
        });

        test('lowercase package is normalized to uppercase and warning is logged', () => {
            const config = {
                app: { ...validConfig.app, package: '$tmp' },
                target: { ...validConfig.target }
            };
            validateConfig(config, mockLogger);
            expect(config.app.package).toBe('$TMP');
            expect(mockLogger.warn).toHaveBeenCalledWith(expect.stringContaining("'$tmp' was normalized to '$TMP'"));
        });

        test('mixed-case package is normalized to uppercase and warning is logged', () => {
            const config = {
                app: { ...validConfig.app, package: 'MyPackage' },
                target: { ...validConfig.target }
            };
            validateConfig(config, mockLogger);
            expect(config.app.package).toBe('MYPACKAGE');
            expect(mockLogger.warn).toHaveBeenCalledTimes(1);
        });

        test('already-uppercase package is left unchanged and no warning is logged', () => {
            const config = {
                app: { ...validConfig.app, package: '$TMP' },
                target: { ...validConfig.target }
            };
            validateConfig(config, mockLogger);
            expect(config.app.package).toBe('$TMP');
            expect(mockLogger.warn).not.toHaveBeenCalled();
        });

        test('normalization works without a logger (no crash)', () => {
            const config = {
                app: { ...validConfig.app, package: '$tmp' },
                target: { ...validConfig.target }
            };
            expect(() => validateConfig(config)).not.toThrow();
            expect(config.app.package).toBe('$TMP');
        });
    });
});
