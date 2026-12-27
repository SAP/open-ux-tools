import { jest } from '@jest/globals';
import type { ParseOptions } from 'commander';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Command } from 'commander';
import { ToolsLogger } from '@sap-ux/logger';
import ProcessEnv = NodeJS.ProcessEnv;

const __testdirname = dirname(fileURLToPath(import.meta.url));

// Import mock setup (this sets up jest.unstable_mockModule for @sap-ux/axios-extension and @sap-ux/store)
import {
    mockCreateForAbapOnCloud,
    mockedUi5RepoService,
    mockedLrepService,
    mockedProvider
} from '../../__mocks__/index.js';

// Mock node:fs writeFileSync
const mockWriteFileSync = jest.fn<typeof realFs.writeFileSync>();
const realFs = await import('node:fs');
jest.unstable_mockModule('node:fs', () => ({
    ...realFs,
    writeFileSync: mockWriteFileSync,
    default: { ...realFs, writeFileSync: mockWriteFileSync }
}));

// Mock the archive module to allow spying on getArchive
const mockGetArchive = jest.fn<any>();

// Get the real archive module to spread its exports
const realArchive = await import('../../../src/cli/archive.js');
jest.unstable_mockModule('../../../src/cli/archive', () => ({
    ...realArchive,
    getArchive: mockGetArchive
}));

// Dynamic imports AFTER mocks are set up
const { createCommand, runDeploy, runUndeploy } = await import('../../../src/cli/index.js');

describe('cli', () => {
    const appFixture = join(__testdirname, '../../fixtures/simple-app/');
    const adpFixture = join(__testdirname, '../../fixtures/adp/');
    const target = 'https://target.example';
    let env: ProcessEnv;

    beforeAll(() => {
        env = process.env;
    });

    beforeEach(() => {
        mockedLrepService.deploy.mockReset();
        mockedUi5RepoService.deploy.mockReset();
        jest.clearAllMocks();
        // Restore getArchive default after clearAllMocks
        mockGetArchive.mockImplementation(realArchive.getArchive);
    });

    afterAll(() => {
        process.env = env;
    });

    test.each([
        { command: 'deploy', run: runDeploy, expectedWarnings: 1 },
        { command: 'undeploy', run: runUndeploy, expectedWarnings: 0 }
    ])(
        'logs $expectedWarnings S/4HANA Cloud API host warnings on $command',
        async ({ command, run, expectedWarnings }) => {
            const warn = jest.spyOn(ToolsLogger.prototype, 'warn');
            const originalArgv = process.argv;
            try {
                process.argv = [
                    'node',
                    'test',
                    '--url',
                    'https://my22222.s4hana.ondemand.com',
                    '--authentication-type',
                    'reentranceTicket',
                    '--name',
                    'Z_TEST',
                    '--yes',
                    ...(command === 'deploy' ? ['--archive-folder', join(appFixture, 'webapp')] : [])
                ];

                await run();

                expect(warn).toHaveBeenCalledTimes(expectedWarnings);
                if (command === 'deploy') {
                    expect(warn).toHaveBeenCalledWith(expect.stringContaining('my22222-api.s4hana.ondemand.com'));
                    expect(warn.mock.invocationCallOrder[0]).toBeLessThan(
                        mockCreateForAbapOnCloud.mock.invocationCallOrder[0]
                    );
                    expect(mockedUi5RepoService.deploy).toHaveBeenCalled();
                }
            } finally {
                warn.mockRestore();
                process.argv = originalArgv;
            }
        }
    );

    describe('runDeploy', () => {
        // Command for deploying with a configuration file, assumes 'dist' is the target archive folder if no archive-folder or archive-path is specified;
        // npx deploy -c ui5-deploy.yaml --archive-folder webapp
        const minimumConfigCmd = [
            'node',
            'test',
            '-c',
            join(appFixture, 'ui5-deploy.yaml'),
            '--archive-folder',
            'webapp'
        ];

        const minimumAdpConfigCmd = [
            'node',
            'test',
            '-c',
            join(adpFixture, 'ui5-deploy.yaml'),
            '--archive-folder',
            'webapp'
        ];

        // Command for deploying with a configuration file but overwriting parts of the configuration file
        // npx deploy -c ui5-deploy.yaml --archive-folder webapp --test --yes --url https://target.example
        const overwriteConfigCmds = [...minimumConfigCmd, '--test', '--yes', '--url', target];

        // cli command(s), without a configuration file
        // npx deploy --name Z_TEST --description 'Travel App' --package $TMP --transport SAP20230433 --archive-folder webapp --yes --destination ABAP-Target
        // npx deploy --url https://target.example --name Z_TEST --description 'Travel App' --package $TMP --transport SAP20230433 --archive-folder webapp --yes
        const cliCmd = [
            'node',
            'test',
            '--url',
            target,
            '--name',
            'Z_TEST',
            '--description',
            'Test App',
            '--package',
            '$TMP',
            '--transport',
            'SAP20230433',
            '--archive-folder',
            join(appFixture, 'webapp'),
            '--yes',
            '--no-retry',
            '--no-strict-ssl'
        ];

        const cliCmdWithUaa = [...cliCmd, '--cloud-service-env', '--service', '/bc/my/uaa/deploy/service'];
        const cliCmdWithAuthType = [...cliCmd, '--authentication-type', 'reentranceTicket'];
        const cliCmdWithConnectPath = [...cliCmd, '--connect-path', '/my/connect/path'];

        test.each([
            {
                params: minimumConfigCmd,
                writeFileSyncCalled: 1,
                deployFn: mockedUi5RepoService.deploy,
                object: { retry: true, strictSsl: true },
                provider: '/bc/my/deploy/service'
            },
            {
                params: minimumAdpConfigCmd,
                writeFileSyncCalled: 0,
                deployFn: mockedLrepService.deploy,
                object: { retry: true, strictSsl: true }
            },
            {
                params: overwriteConfigCmds,
                writeFileSyncCalled: 1,
                deployFn: mockedUi5RepoService.deploy,
                object: { retry: true, strictSsl: true },
                provider: '/bc/my/deploy/service'
            },
            {
                params: cliCmd,
                writeFileSyncCalled: 0,
                deployFn: mockedUi5RepoService.deploy,
                object: { retry: false, strictSsl: false }
            },
            {
                params: cliCmdWithUaa,
                writeFileSyncCalled: 0,
                deployFn: mockedUi5RepoService.deploy,
                object: { retry: false, strictSsl: false },
                provider: '/bc/my/uaa/deploy/service'
            },
            {
                params: cliCmdWithAuthType,
                writeFileSyncCalled: 0,
                deployFn: mockedUi5RepoService.deploy,
                object: { authenticationType: 'reentranceTicket' }
            },
            {
                params: cliCmdWithConnectPath,
                writeFileSyncCalled: 0,
                deployFn: mockedUi5RepoService.deploy,
                object: { connectPath: '/my/connect/path' }
            }
        ])(
            'successful deploy with different options %s',
            async ({ params, writeFileSyncCalled, object, provider, deployFn }) => {
                process.argv = params;
                await runDeploy();
                expect(deployFn).toHaveBeenCalled();
                if (provider) {
                    expect(mockedProvider.getUi5AbapRepository).toHaveBeenCalledWith(provider);
                }
                expect(mockWriteFileSync).toHaveBeenCalledTimes(writeFileSyncCalled);
                if (writeFileSyncCalled > 0) {
                    expect(mockWriteFileSync.mock.calls[0][0]).toBe('archive.zip');
                }
                expect(mockGetArchive).toHaveBeenCalled();
                expect(mockGetArchive).toHaveBeenCalledWith(expect.any(ToolsLogger), expect.objectContaining(object));
            }
        );
    });

    describe('runUndeploy', () => {
        test('successful undeploy with configuration file', async () => {
            const target = 'https://target.example';
            process.argv = [
                'node',
                'test',
                '-c',
                join(appFixture, 'ui5-deploy.yaml'),
                '--test',
                '--yes',
                '--url',
                target
            ];
            await runUndeploy();
            expect(mockedUi5RepoService.undeploy).toHaveBeenCalled();
        });

        test('successful undeploy from lrep', async () => {
            process.argv = [
                'node',
                'test',
                '-c',
                join(adpFixture, 'ui5-deploy.yaml'),
                '--lrep',
                'apps/sap.ui.demoapps.rta.fiorielements/appVariants/adp.example/'
            ];
            await runUndeploy();
            expect(mockedLrepService.undeploy).toHaveBeenCalled();
        });

        test('successful undeploy with environment variable and no config file', async () => {
            process.argv = [
                'node',
                'test',
                '--test',
                '--yes',
                '--url',
                'https://target.example',
                '--name',
                'MyAppName',
                '--cloud-service-env',
                '--no-retry',
                '--service',
                '/bc/my/service'
            ];
            await runUndeploy();
            expect(mockedUi5RepoService.undeploy).toHaveBeenCalled();
        });
    });

    describe('deploy | undeploy should handle exception', () => {
        afterAll(() => {
            jest.resetAllMocks();
        });

        test.each([runDeploy, runUndeploy])(
            'unsuccessful deploy | undeploy, help options is shown if no parameters are passed in $param',
            async (method) => {
                // Don't exit the jest process
                const mockExit = jest.spyOn(process, 'exit').mockImplementation((number) => {
                    throw new Error('process.exit: ' + number);
                });
                const errorMock = jest
                    .spyOn(Command.prototype, 'error')
                    .mockImplementation((() => {}) as unknown as () => never);
                const helpMock = jest.spyOn(Command.prototype, 'help');
                process.argv = ['node', 'test'];
                await method();
                expect(helpMock).toHaveBeenCalled();
                expect(errorMock).toHaveBeenCalled();
                expect(mockExit).toHaveBeenCalledWith(0);
                mockExit.mockRestore();
                errorMock.mockReset();
            }
        );
    });

    describe('createCommand', () => {
        beforeEach(() => {
            jest.clearAllMocks();
            jest.restoreAllMocks();
        });
        function makeCommand(cmdString?: 'deploy' | 'undeploy') {
            const actionMock = jest.fn();
            const cmd = createCommand(cmdString ?? 'deploy');
            cmd.exitOverride()
                .configureOutput({
                    writeErr: jest.fn(),
                    writeOut: jest.fn()
                })
                .action(actionMock as (...args: unknown[]) => void);

            return { cmd, actionMock };
        }
        // parse options for testing
        const opts: ParseOptions = { from: 'user' };

        test('minimum parameters', () => {
            const { cmd } = makeCommand();
            const config = join(appFixture, 'ui5-deploy.yaml');
            cmd.parse(['-c', config], opts);
            expect(cmd.opts().config).toBe(config);
        });

        test.each([
            {
                params: ['--url', '~url', '--destination', '~dest'],
                error: /'--destination <destination>' cannot be used with option '--url <target-url>/
            },
            {
                params: ['--client', '001', '--destination', '~dest'],
                error: /'--client <sap-client>' cannot be used with option '--destination <destination>/
            },
            {
                params: ['--cloud', '--destination', '~dest'],
                error: /'--cloud' cannot be used with option '--destination <destination>/
            },
            {
                params: ['--transport', '~transport', '--create-transport', 'true'],
                error: /'--create-transport' cannot be used with option '--transport <transport-request>/
            },
            {
                params: ['--username', '~username', '--cloud-service-env'],
                error: /'--username <username>' cannot be used with option '--cloud-service-env'/
            },
            {
                params: ['--username', '~username', '--cloud-service-key', '~path'],
                error: /'--username <username>' cannot be used with option '--cloud-service-key <file-location>'/
            },
            {
                cmdString: 'undeploy' as 'undeploy' | 'deploy',
                params: ['--lrep', '~namespace', '--name', '~name'],
                error: /'--lrep <namespace>' cannot be used with option '--name <bsp-name>'/
            },
            {
                cmdString: 'undeploy' as 'undeploy' | 'deploy',
                params: ['--lrep', '~namespace', '--test'],
                error: /'--lrep <namespace>' cannot be used with option '--test'/
            }
        ])('conflicting options $params', ({ cmdString, params, error }) => {
            const { cmd } = makeCommand(cmdString);
            expect(() => {
                cmd.parse(params, opts);
            }).toThrow(error);
        });

        test.each([
            { params: ['--username', '~username', '--destination', '~dest'] },
            { params: ['--username', '~username', '--password', '~password', '--destination', '~dest'] }
        ])('Supporting options $params', ({ params }) => {
            const { cmd, actionMock } = makeCommand();
            cmd.parse(params, opts);
            expect(actionMock).toHaveBeenCalledTimes(1);
        });
    });
});
