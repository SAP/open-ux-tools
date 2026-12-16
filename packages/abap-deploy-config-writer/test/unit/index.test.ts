import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate } from '../../src/index.js';
import fsExtra from 'fs-extra';
import type { AbapDeployConfig, BspApp } from '@sap-ux/ui5-config';

import type { DeployConfigOptions } from '../../src/types.js';

const __testDirname = dirname(fileURLToPath(import.meta.url));

describe('generate', () => {
    const outputDir = join(__testDirname, '../test-output');
    const debug = !!process.env['UX_DEBUG'];

    beforeAll(async () => {
        fsExtra.removeSync(outputDir);
    });

    const config: AbapDeployConfig = {
        target: { url: 'https://example.com', client: '000', scp: false },
        app: { name: '', package: 'TESTPKG12', description: 'Mock deployment description', transport: 'TR123' }
    };

    const testConfigs: Array<{
        name: string;
        config: AbapDeployConfig;
        options?: DeployConfigOptions;
        isAppStudio: boolean;
    }> = [
        {
            name: 'test-js-app',
            config: {
                ...config,
                target: {
                    ...config.target,
                    connectPath: '/sap/bc/test',
                    authenticationType: 'reentranceTicket'
                }
            },
            isAppStudio: false
        },
        {
            name: 'test-ts-app',
            config: {
                ...config,
                target: {
                    ...config.target,
                    destination: 'MOCK_DESTINATION',
                    scp: true
                }
            },
            isAppStudio: true
        },
        {
            name: 'test-js-adp-variant',
            config: {
                ...config,
                target: {
                    ...config.target,
                    destination: 'MOCK_DESTINATION'
                },
                lrep: 'MOCK_LREP'
            },
            options: {
                addBuildToUndeployScript: false
            },
            isAppStudio: false
        },
        {
            name: 'test-ts-adp-variant',
            config: {
                ...config,
                target: {
                    ...config.target,
                    destination: 'MOCK_DESTINATION'
                }
            },
            options: {
                addBuildToUndeployScript: false
            },
            isAppStudio: false
        },
        {
            name: 'test.ui5.lib',
            config,
            options: {
                baseFile: 'base-config.yaml',
                deployFile: 'deploy-config.yaml'
            },
            isAppStudio: false
        },
        {
            name: 'test.ui5.typescript.library1',
            config,
            isAppStudio: false
        }
    ];

    test.each(testConfigs)('Generate deployment configs: $name', async ({ name, options, config }) => {
        (config.app as BspApp).name = name;
        const testPath = join(outputDir, name);
        fsExtra.mkdirSync(outputDir, { recursive: true });
        fsExtra.mkdirSync(testPath);
        fsExtra.copySync(join(__testDirname, `../sample/${name}`), testPath);

        const fs = await generate(testPath, config, options);
        expect(fs.dump(testPath)).toMatchSnapshot();

        return new Promise((resolve, reject) => {
            if (debug) {
                fs.commit().then(resolve, reject);
            } else {
                fsExtra.removeSync(testPath);
                resolve(true);
            }
        });
    });
});
