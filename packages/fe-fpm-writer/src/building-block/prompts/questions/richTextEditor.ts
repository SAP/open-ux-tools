import type { Answers } from '@sap-ux/inquirer-common';
import { i18nNamespaces, translate } from '../../../i18n.js';
import { getTargetPropertiesPrompt, getAggregationPathPrompt } from '../utils/index.js';
import type { PromptContext, Prompts } from '../../../prompts/types.js';
import { BuildingBlockType } from '../../types.js';
import type { BuildingBlockConfig, RichTextEditor } from '../../types.js';
import { getMetaPathScaffoldPrompts } from './building-blocks.js';

export type RichTextEditorPromptsAnswer = BuildingBlockConfig<RichTextEditor> & Answers;

/**
 * Returns a list of prompts required to generate a rich text editor building block.
 *
 * @param context - prompt context including data about project
 * @returns Prompt with questions for rich text editor.
 */
export async function getRichTextEditorBuildingBlockPrompts(
    context: PromptContext
): Promise<Prompts<RichTextEditorPromptsAnswer>> {
    const t = translate(i18nNamespaces.buildingBlock, 'prompts.richTextEditor.');

    return {
        questions: [
            ...getMetaPathScaffoldPrompts(context, (key: string) => t(key) as string, {
                messageKey: 'entitySet',
                dependantPromptNames: ['buildingBlockData.targetProperty']
            }),
            getTargetPropertiesPrompt(context, {
                name: 'buildingBlockData.targetProperty',
                message: t('targetProperty') as string,
                guiOptions: {
                    mandatory: true
                }
            }),
            getAggregationPathPrompt(context, {
                message: t('aggregation') as string,
                guiOptions: {
                    mandatory: true
                }
            })
        ],
        initialAnswers: {
            buildingBlockData: {
                buildingBlockType: BuildingBlockType.RichTextEditor
            }
        }
    };
}
