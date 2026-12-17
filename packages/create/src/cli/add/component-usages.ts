import type { Command } from 'commander';
import {
    generateChange,
    getVariant,
    ChangeType,
    getPromptsForAddComponentUsages,
    isCFEnvironment,
    type ComponentUsagesData,
    type AddComponentUsageAnswers,
    type DescriptorVariant
} from '@sap-ux/adp-tooling';
import { getLogger, traceChanges } from '../../tracing/index.js';
import { validateAdpAppType } from '../../validation/index.js';
import { promptYUIQuestions } from '../../common/index.js';

/**
 * Add a new sub-command to add component usages of an adaptation project to the given command.
 *
 * @param {Command} cmd - The command to add the add component-usages sub-command to.
 */
export function addComponentUsagesCommand(cmd: Command): void {
    cmd.command('component-usages [path]')
        .description(
            `Add the component usages to an adaptation project.\n
Example:
    \`npx --yes @sap-ux/create@latest add component-usages\``
        )
        .option('-s, --simulate', 'Simulate only. Do not write or install.')
        .action(async (path, options) => {
            await addComponentUsages(path, !!options.simulate);
        });
}

/**
 * Adds component usages to the adaptation project.
 *
 * @param {string} basePath - The path to the adaptation project.
 * @param {boolean} simulate - If set to true, then no files will be written to the filesystem.
 */
export async function addComponentUsages(basePath: string, simulate: boolean): Promise<void> {
    const logger = getLogger();
    try {
        if (!basePath) {
            basePath = process.cwd();
        }
        await validateAdpAppType(basePath);
        if (await isCFEnvironment(basePath)) {
            throw new Error('This command is not supported for CF projects.');
        }

        const variant = await getVariant(basePath);

        const answers = await promptYUIQuestions(getPromptsForAddComponentUsages(basePath, variant.layer), false);

        const fs = await generateChange<ChangeType.ADD_COMPONENT_USAGES>(
            basePath,
            ChangeType.ADD_COMPONENT_USAGES,
            // The library answers are always given when `shouldAddLibrary` is true, as their prompts depend on it
            createComponentUsageData(variant, answers as AddComponentUsageAnswers)
        );

        if (!simulate) {
            await fs.commit();
        } else {
            await traceChanges(fs);
        }
    } catch (error) {
        logger.error(error.message);
        logger.debug(error);
    }
}

/**
 * Returns the writer data for the component usages change.
 *
 * @param {string} variant - The variant of the adaptation project.
 * @param {AddComponentUsageAnswers} answers - The answers object containing the information needed to construct the writer data.
 * @returns {ComponentUsagesData} The writer data for the component usages change.
 */
function createComponentUsageData(variant: DescriptorVariant, answers: AddComponentUsageAnswers): ComponentUsagesData {
    const { usageId, data, settings, isLazy, name, shouldAddLibrary } = answers;

    return {
        variant,
        component: {
            data,
            usageId,
            settings,
            isLazy,
            name
        },
        ...(shouldAddLibrary && {
            library: {
                reference: answers.library,
                referenceIsLazy: answers.libraryIsLazy
            }
        })
    };
}
