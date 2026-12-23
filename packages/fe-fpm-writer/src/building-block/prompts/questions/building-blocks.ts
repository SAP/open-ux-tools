import { i18nNamespaces, translate } from '../../../i18n.js';
import { BuildingBlockType, bindingContextAbsolute } from '../../types.js';
import type {
    Answers,
    Prompts,
    PromptsGroup,
    PromptsType,
    PromptContext,
    ListPromptQuestion,
    InputPromptQuestion
} from '../../../prompts/types.js';
import {
    getBindingContextTypePrompt,
    getBuildingBlockIdPrompt,
    getEntityPrompt,
    getViewOrFragmentPathPrompt
} from '../utils/index.js';
import { resolveBindingContextTypeChoices } from '../utils/prompt-helpers.js';

export interface BuildingBlockTypePromptsAnswer extends Answers {
    buildingBlockType: PromptsType;
}

/**
 * Builds the metaPath prompt scaffold (id, view/fragment, binding context, entity) shared by the
 * KPITag and Rich Text Editor building blocks. The entity prompt's label and dependant prompts vary
 * per block; everything else is identical.
 *
 * @param context - prompt context including data about project
 * @param t - translate function scoped to the block's i18n namespace
 * @param entity - entity prompt overrides that differ per block
 * @param entity.messageKey - i18n key for the entity prompt label
 * @param entity.dependantPromptNames - prompts to refresh when the entity changes
 * @returns The shared metaPath prompts in display order.
 */
export function getMetaPathScaffoldPrompts(
    context: PromptContext,
    t: (key: string) => string,
    entity: { messageKey: string; dependantPromptNames: string[] }
): [InputPromptQuestion, ListPromptQuestion, ListPromptQuestion, ListPromptQuestion] {
    return [
        getBuildingBlockIdPrompt(context, t('id.validation'), {
            message: t('id.message'),
            guiOptions: { mandatory: true }
        }),
        getViewOrFragmentPathPrompt(context, t('viewOrFragmentPath.validate'), {
            message: t('viewOrFragmentPath.message'),
            guiOptions: { mandatory: true, dependantPromptNames: ['aggregationPath'] }
        }),
        getBindingContextTypePrompt({
            name: 'buildingBlockData.metaPath.bindingContextType',
            message: t('bindingContextType'),
            default: bindingContextAbsolute,
            guiOptions: {
                mandatory: true,
                dependantPromptNames: ['buildingBlockData.metaPath.entitySet']
            },
            choices: resolveBindingContextTypeChoices(context)
        }),
        getEntityPrompt(context, {
            name: 'buildingBlockData.metaPath.entitySet',
            default: context.options?.pageContextEntitySet,
            message: t(entity.messageKey),
            guiOptions: {
                mandatory: true,
                dependantPromptNames: entity.dependantPromptNames
            }
        })
    ];
}

/**
 * Returns the manifest prompts group, the same for all available building blocks.
 *
 * @returns The manifest prompts group.
 */
export const getManifestPromptsGroup = (): PromptsGroup => {
    const t = translate(i18nNamespaces.buildingBlock, 'prompts.super.manifestGroup.');
    return {
        id: 'manifestLibraries',
        title: t('manifestLibrariesTitle') as string,
        description: t('manifestLibrariesDescription', { returnObjects: true }) as string[]
    };
};

/**
 * Returns a list of prompts required to generate building blocks.
 *
 * @returns The list of prompts for building block types selection.
 */
export async function getBuildingBlockTypePrompts(): Promise<Prompts<BuildingBlockTypePromptsAnswer>> {
    const t = translate(i18nNamespaces.buildingBlock, 'prompts.super.');
    return {
        questions: [
            {
                type: 'list',
                name: 'buildingBlockType',
                message: t('buildingBlockType.message') as string,
                choices: [
                    { name: t('buildingBlockType.choices.chart') as string, value: BuildingBlockType.Chart },
                    { name: t('buildingBlockType.choices.filterBar') as string, value: BuildingBlockType.FilterBar },
                    { name: t('buildingBlockType.choices.kpiTag') as string, value: BuildingBlockType.KPITag },
                    { name: t('buildingBlockType.choices.table') as string, value: BuildingBlockType.Table },
                    { name: t('buildingBlockType.choices.treeTable') as string, value: BuildingBlockType.TreeTable }
                ]
            }
        ]
    };
}
