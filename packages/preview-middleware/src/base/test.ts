import type { Resource } from '@ui5/fs';
import type { CompleteTestConfig, TestConfig, TestConfigDefaults } from '../types/index.js';

import type { MiddlewareUtils } from '@ui5/server';
import { posix } from 'node:path';
import { getTestResourcesPathPrefix, adjustPathForSandbox } from './utils/project.js';

const DEFAULTS: Record<string, Readonly<Required<TestConfig>>> = {
    qunit: {
        path: '/test/unitTests.qunit.html',
        init: '/test/unitTests.qunit.js',
        pattern: '/test/**/*Test.{js,ts}',
        framework: 'QUnit',
        isolateJourneys: false
    },
    opa5: {
        path: '/test/opaTests.qunit.html',
        init: '/test/opaTests.qunit.js',
        pattern: '/test/**/*Journey{,.gen}.{js,ts}',
        framework: 'OPA5',
        isolateJourneys: false
    },
    testsuite: {
        path: '/test/testsuite.qunit.html',
        init: '/test/testsuite.qunit.js',
        pattern: '',
        framework: 'Testsuite',
        isolateJourneys: false
    }
} as const satisfies TestConfigDefaults;

/**
 * Merge the given test configuration with the default values.
 *
 * @param config test configuration
 * @param utils middleware utils
 * @returns merged test configuration
 */
export function mergeTestConfigDefaults(config: TestConfig, utils?: MiddlewareUtils): CompleteTestConfig {
    const isCustomInit = config.init !== undefined;
    const testPathPrefix = getTestResourcesPathPrefix(utils);
    const defaults: Required<TestConfig> = structuredClone(DEFAULTS[config.framework.toLowerCase()] ?? {});

    if (testPathPrefix) {
        // remove leading /test from defaults if sandboxPathPrefix is set
        defaults.path = adjustPathForSandbox(defaults.path, testPathPrefix);
        defaults.init = adjustPathForSandbox(defaults.init, testPathPrefix);
        defaults.pattern = adjustPathForSandbox(defaults.pattern, testPathPrefix);
    }

    const merged: CompleteTestConfig = { ...defaults, ...config, isCustomInit };

    if (testPathPrefix) {
        // Prepend testPathPrefix
        merged.path = posix.join(testPathPrefix, merged.path);
        merged.init = posix.join(testPathPrefix, merged.init);
        merged.pattern = posix.join(testPathPrefix, merged.pattern);
    }

    // Ensure path and init start with leading slash when no prefix exists
    merged.path = posix.join('/', merged.path);
    merged.init = posix.join('/', merged.init);

    return merged;
}

/**
 * Generate a list of imports from a list of resources.
 *
 * @param namespace application namespace
 * @param resourceList list of resources representing test files
 * @param utils middleware utils
 * @returns array of strings representing the tests
 */
export function generateImportList(namespace: string, resourceList: Resource[], utils?: MiddlewareUtils): string[] {
    const testPathPrefix = getTestResourcesPathPrefix(utils);
    return resourceList
        ? resourceList.map((file) => {
              const filePath = file.getPath();
              if (testPathPrefix) {
                  // For component type: strip /test-resources/<namespace>/ prefix, then prepend namespace
                  const strippedPath = filePath.replace(`${testPathPrefix}/`, '');
                  const strippedPathNoExt = strippedPath.substring(0, strippedPath.lastIndexOf('.'));
                  return `${namespace}/test/${strippedPathNoExt}`;
              }
              return `${namespace}${filePath.substring(0, filePath.lastIndexOf('.'))}`;
          })
        : [];
}
