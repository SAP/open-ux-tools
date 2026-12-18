import { UIAnnotationTerms } from '@sap-ux/vocabularies-types/vocabularies/UI';
import type { Answers } from '@sap-ux/inquirer-common';
import { i18nNamespaces, translate } from '../../../i18n.js';
import {
    getAggregationPathPrompt,
    getAnnotationPathQualifierPrompt,
    getBindingContextTypePrompt,
    getBuildingBlockIdPrompt,
    getCAPServicePrompt,
    getEntityPrompt,
    getFilterBarIdPrompt,
    getViewOrFragmentPathPrompt,
    isCapProject
} from '../utils/index.js';
import type { PromptContext, Prompts, PromptsGroup } from '../../../prompts/types.js';
import { BuildingBlockType } from '../../types.js';
import type { BuildingBlockConfig, TreeTable } from '../../types.js';
import { getManifestPromptsGroup } from './building-blocks.js';
import { SapShortTextType } from '@sap-ux/i18n';

const MANIFEST_LIBRARIES_GROUP = getManifestPromptsGroup();

export type TreeTablePromptsAnswer = BuildingBlockConfig<TreeTable> & Answers;

const groupIds = {
    commonTreeTableBuildingBlockProperties: 'treeTableBuildingBlockProperties'
};

const defaultAnswers = {
    id: 'TreeTable',
    bindingContextType: 'absolute'
};

/**
 * Returns a list of prompts required to generate a tree table building block.
 *
 * @param context - prompt context including data about project
 * @returns Prompt with questions for tree table.
 */
export async function getTreeTableBuildingBlockPrompts(
    context: PromptContext
): Promise<Prompts<TreeTablePromptsAnswer>> {
    const { project } = context;
    const t = translate(i18nNamespaces.buildingBlock, 'prompts.treeTable.');
    const groups: PromptsGroup[] = [
        {
            id: groupIds.commonTreeTableBuildingBlockProperties,
            title: t('treeTableBuildingBlockPropertiesTitle') as string,
            description: t('treeTableBuildingBlockPropertiesDescription', { returnObjects: true }) as string[]
        },
        MANIFEST_LIBRARIES_GROUP
    ];

    return {
        groups,
        questions: [
            getViewOrFragmentPathPrompt(context, t('viewOrFragmentPath.validation') as string, {
                message: t('viewOrFragmentPath.message') as string,
                guiOptions: {
                    groupId: groupIds.commonTreeTableBuildingBlockProperties,
                    mandatory: true,
                    dependantPromptNames: ['aggregationPath', 'buildingBlockData.filterBar']
                }
            }),
            getBuildingBlockIdPrompt(context, t('id.validation') as string, {
                message: t('id.message') as string,
                default: defaultAnswers.id,
                guiOptions: {
                    groupId: groupIds.commonTreeTableBuildingBlockProperties,
                    mandatory: true
                }
            }),
            getBindingContextTypePrompt({
                message: t('bindingContextType') as string,
                default: defaultAnswers.bindingContextType,
                guiOptions: {
                    groupId: groupIds.commonTreeTableBuildingBlockProperties,
                    mandatory: true,
                    dependantPromptNames: ['buildingBlockData.metaPath.qualifier']
                }
            }),
            ...(project && isCapProject(project)
                ? [
                      await getCAPServicePrompt(context, {
                          message: t('service') as string,
                          guiOptions: {
                              groupId: groupIds.commonTreeTableBuildingBlockProperties,
                              mandatory: true,
                              dependantPromptNames: []
                          }
                      })
                  ]
                : []),
            getEntityPrompt(context, {
                message: t('entity') as string,
                guiOptions: {
                    groupId: groupIds.commonTreeTableBuildingBlockProperties,
                    mandatory: true,
                    dependantPromptNames: ['buildingBlockData.metaPath.qualifier']
                }
            }),
            getAnnotationPathQualifierPrompt(
                context,
                {
                    message: t('qualifier') as string,
                    guiOptions: {
                        hint: t('valuesDependentOnEntityTypeInfo') as string,
                        groupId: groupIds.commonTreeTableBuildingBlockProperties,
                        mandatory: true,
                        placeholder: t('qualifierPlaceholder') as string
                    }
                },
                [UIAnnotationTerms.LineItem]
            ),
            getAggregationPathPrompt(
                context,
                {
                    message: t('aggregation') as string,
                    guiOptions: {
                        groupId: groupIds.commonTreeTableBuildingBlockProperties,
                        mandatory: true
                    }
                },
                { defaultTarget: 'items' }
            ),
            getFilterBarIdPrompt(context, {
                message: t('filterBar.message') as string,
                type: 'list',
                guiOptions: {
                    groupId: groupIds.commonTreeTableBuildingBlockProperties,
                    placeholder: t('filterBar.placeholder') as string,
                    creation: { placeholder: t('filterBar.inputPlaceholder') as string }
                }
            }),
            {
                type: 'input',
                name: 'buildingBlockData.header',
                message: t('header.message') as string,
                guiOptions: {
                    groupId: groupIds.commonTreeTableBuildingBlockProperties,
                    translationProperties: {
                        type: SapShortTextType.TableTitle,
                        annotation: t('header.translationAnnotation') as string
                    }
                }
            },
            {
                type: 'input',
                name: 'buildingBlockData.hierarchyQualifier',
                message: t('hierarchyQualifier.message') as string,
                // Required by sap.fe.macros.TreeTable; Inquirer does not enforce `guiOptions.mandatory` on its own
                validate: (value: string) => (value?.trim() ? true : (t('hierarchyQualifier.validation') as string)),
                guiOptions: {
                    groupId: groupIds.commonTreeTableBuildingBlockProperties,
                    mandatory: true,
                    placeholder: t('hierarchyQualifier.placeholder') as string
                }
            }
        ],
        initialAnswers: {
            buildingBlockData: {
                buildingBlockType: BuildingBlockType.TreeTable
            }
        }
    };
}
