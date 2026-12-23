import type { UIAnnotationTerms } from '@sap-ux/vocabularies-types/vocabularies/UI';
import type { Answers } from '@sap-ux/inquirer-common';
import { join, relative } from 'node:path';
import { getAnnotationPathQualifiers } from './service.js';
import { getCapServiceName } from '@sap-ux/project-access';
import type { Project } from '@sap-ux/project-access';
import type {
    InputPromptQuestion,
    ListPromptQuestion,
    CheckboxPromptQuestion,
    PromptListChoices,
    WithRequired,
    PromptContext
} from '../../../prompts/types.js';
import { bindingContextAbsolute, BuildingBlockType } from '../../types.js';
import type { BindingContextType } from '../../types.js';
import { getFilterBarIdsInFile, getXPathStringsForXmlFile } from './xml.js';
import { i18nNamespaces, initI18n, translate } from '../../../i18n.js';
import { getEntitySetOptions, resolveEntitySetTargets, loadEntitySets } from './prompt-helpers.js';
import { getFragmentAndViewFiles } from '../../../common/file.js';
import { isElementIdAvailable } from '../../../common/utils.js';

/* eslint-disable @typescript-eslint/no-floating-promises */
initI18n();
const t = translate(i18nNamespaces.buildingBlock, 'prompts.common.');

/**
 * Returns a Prompt to choose a boolean value.
 *
 * @param properties - object with additional properties of question
 * @returns a boolean prompt.
 */
export function getBooleanPrompt(properties: WithRequired<Partial<ListPromptQuestion>, 'name'>): ListPromptQuestion {
    const { guiOptions } = properties;
    return {
        ...properties,
        type: 'list',
        choices: [
            { name: 'False', value: false },
            { name: 'True', value: true }
        ],
        guiOptions: {
            ...guiOptions,
            selectType: 'static'
        }
    };
}

/**
 * Returns a static-choice prompt (single-select list or multi-select checkbox) with a fixed set of choices.
 *
 * @param properties - question properties; must include `name` and `choices`, optionally `type` ('list' default or 'checkbox')
 * @returns a static list or checkbox prompt.
 */
export function getStaticChoicePrompt(
    properties: WithRequired<Partial<ListPromptQuestion | CheckboxPromptQuestion>, 'name' | 'choices'>
): ListPromptQuestion | CheckboxPromptQuestion {
    const { guiOptions, type, ...rest } = properties;
    return {
        ...rest,
        type: type ?? 'list',
        guiOptions: {
            ...guiOptions,
            selectType: 'static'
        }
    } as ListPromptQuestion | CheckboxPromptQuestion;
}

/**
 * Returns the prompt for choosing the existing annotation term.
 *
 * @param context - prompt context including data about project
 * @param properties - object with additional properties of question
 * @param annotationTerm - the annotation term
 * @returns prompt for choosing the annotation term.
 */
export function getAnnotationPathQualifierPrompt(
    context: PromptContext,
    properties: Partial<ListPromptQuestion> = {},
    annotationTerm: UIAnnotationTerms[] = []
): ListPromptQuestion {
    const { project, appId } = context;
    const { guiOptions } = properties;
    return {
        ...properties,
        type: 'list',
        name: 'buildingBlockData.metaPath.qualifier',
        choices: project
            ? async (answers: Answers) => {
                  const { entitySet, bindingContextType } = answers.buildingBlockData?.metaPath ?? {};
                  if (!entitySet) {
                      return [];
                  }
                  const bindingContext: { type: BindingContextType; isCollection?: boolean } = bindingContextType
                      ? {
                            type: bindingContextType,
                            // Table and Tree Table are both collection-based (their LineItem must come
                            // from a to-many path), so restrict qualifier choices to collection-valued paths.
                            isCollection: [BuildingBlockType.Table, BuildingBlockType.TreeTable].includes(
                                answers.buildingBlockData.buildingBlockType
                            )
                        }
                      : { type: 'absolute' };
                  const choices = transformChoices(
                      await getAnnotationPathQualifiers(project, appId, entitySet, annotationTerm, bindingContext, true)
                  );
                  if (entitySet && !choices.length) {
                      throw new Error(
                          `Couldn't find any existing annotations for term ${annotationTerm.join(
                              ','
                          )}. Please add ${annotationTerm.join(',')} annotation/s`
                      );
                  }
                  return choices;
              }
            : [],
        guiOptions: {
            ...guiOptions,
            selectType: 'dynamic'
        }
    };
}

/**
 * Returns the prompt for choosing a View or a Fragment file.
 *
 * @param context - prompt context including data about project
 * @param validationErrorMessage - the error message to show if validation fails
 * @param properties - object with additional properties of question
 * @returns prompt for choosing the fragment file.
 */
export function getViewOrFragmentPathPrompt(
    context: PromptContext,
    validationErrorMessage: string,
    properties: Partial<ListPromptQuestion> = {}
): ListPromptQuestion {
    const { fs, project, appPath } = context;
    const { guiOptions } = properties;
    return {
        ...properties,
        type: 'list',
        name: 'viewOrFragmentPath',
        choices: project
            ? async () => {
                  const fragmentAndViewFiles = await getFragmentAndViewFiles(appPath, fs);
                  return transformChoices(fragmentAndViewFiles.map((file) => relative(appPath, file)));
              }
            : [],
        validate: (value: string) => (!project || value ? true : validationErrorMessage),
        guiOptions: {
            ...guiOptions,
            selectType: 'dynamic',
            placeholder: guiOptions?.placeholder ?? (t('viewOrFragmentPath.defaultPlaceholder') as string)
        }
    };
}

/**
 * Returns the prompt for choosing CAP service.
 *
 * @param context - prompt context including data about project
 * @param properties - object with additional properties of question
 * @returns prompt for choosing CAP service.
 */
export async function getCAPServicePrompt(
    context: PromptContext,
    properties: Partial<ListPromptQuestion> = {}
): Promise<ListPromptQuestion> {
    const { project, appId } = context;
    const { guiOptions } = properties;
    const services = project ? await getCAPServiceChoices(project, appId) : [];
    const defaultValue: string | undefined =
        services.length === 1 ? (services[0] as { name: string; value: string }).value : undefined;
    return {
        ...properties,
        type: 'list',
        name: 'service',
        choices: project ? getCAPServiceChoices.bind(null, project, appId) : [],
        default: defaultValue,
        guiOptions: {
            ...guiOptions,
            selectType: 'dynamic',
            placeholder: guiOptions?.placeholder ?? (t('service.defaultPlaceholder') as string)
        }
    };
}

/**
 * Returns a Prompt for choosing an entity.
 *
 * @param context - prompt context including data about project
 * @param properties - object with additional properties of question
 * @returns prompt for choosing entity.
 */
export function getEntityPrompt(
    context: PromptContext,
    properties: Partial<ListPromptQuestion> = {}
): ListPromptQuestion {
    const { project } = context;
    const { pageContextEntitySet } = context.options ?? {};
    const { guiOptions } = properties;
    return {
        ...properties,
        type: 'list',
        name: 'buildingBlockData.metaPath.entitySet',
        choices: project
            ? async (answers?: Answers) => {
                  const entitySets = await loadEntitySets(context);
                  // List all entity sets when no page context is defined
                  if (!pageContextEntitySet) {
                      return transformChoices(entitySets.map((entitySet) => entitySet.name));
                  }

                  const bindingContextType =
                      answers?.buildingBlockData?.metaPath.bindingContextType ?? bindingContextAbsolute;

                  const options = getEntitySetOptions(entitySets, pageContextEntitySet, bindingContextType);
                  // If no options, fallback to all entity sets
                  const resolvedOptions = options.length > 0 ? options : [];
                  return transformChoices(resolvedOptions.map((opt) => opt.name));
              }
            : [],
        guiOptions: {
            ...guiOptions,
            selectType: 'dynamic',
            placeholder: guiOptions?.placeholder ?? (t('entity.defaultPlaceholder') as string)
        }
    };
}

/**
 * Returns a Prompt for choosing a property of an entity.
 *
 * @param context - prompt context including data about project
 * @param properties - object with additional properties of question
 * @returns prompt for choosing an entity property.
 */
export function getTargetPropertiesPrompt(
    context: PromptContext,
    properties: Partial<ListPromptQuestion> = {}
): ListPromptQuestion {
    const { project } = context;
    const pageContextEntitySet = context.options?.pageContextEntitySet ?? '';
    const { guiOptions } = properties;
    return {
        ...properties,
        type: 'list',
        name: properties.name ?? 'buildingBlockData.targetProperty',
        choices: project
            ? async (answers?: Answers) => {
                  const entitySets = await loadEntitySets(context);

                  const { bindingContextType, entitySet: selectedNavProp } = answers?.buildingBlockData?.metaPath ?? {};

                  if (!selectedNavProp) {
                      // clear choices if no entity set is selected
                      return [];
                  }

                  const propertyChoices = resolveEntitySetTargets(
                      entitySets,
                      pageContextEntitySet,
                      bindingContextType,
                      selectedNavProp
                  );
                  const transformedChoices = transformChoices(propertyChoices.map((p) => p.name));

                  return transformedChoices;
              }
            : [],
        guiOptions: {
            ...guiOptions,
            selectType: 'dynamic',
            placeholder: guiOptions?.placeholder ?? (t('targetProperty.defaultPlaceholder') as string)
        }
    };
}

/**
 * Method returns choices for cap service selection.
 *
 * @param project = project
 * @param appId - application id
 * @returns choices for cap service selection.
 */
export async function getCAPServiceChoices(project: Project, appId: string): Promise<PromptListChoices> {
    const services = project.apps[appId]?.services;
    const servicesMap: { [key: string]: string } = {};
    for (const serviceKey of Object.keys(services)) {
        const mappedServiceName = await getCapServiceName(
            project.root,
            project.apps[appId].services[serviceKey]?.uri ?? ''
        );
        servicesMap[mappedServiceName] = serviceKey;
    }
    return transformChoices(servicesMap);
}

/**
 * Resolves the default (pre-selected) aggregation-path choice key.
 *
 * By default the pre-selected choice is the page macro node itself (`macros:Page`), matching the historic
 * behavior. When `defaultTarget` is `'items'`, the default is the `macros:items` slot under the page macro,
 * or the first tab's content (`IconTabFilter`) directly inside that slot when one exists.
 *
 * The lookup is anchored to the `macros:items` slot under the page macro, so this only applies to a Custom Page
 * building block layout. For views without a `macros:Page` (e.g. object-page sections or plain FPM views) no key
 * matches, so it falls through to the historic fallback and the default is unchanged.
 *
 * @param inputChoices - map of available aggregation XPath choices
 * @param pageMacroDefinition - the page macro node name (e.g. `macros:Page`)
 * @param defaultTarget - preferred default target: `'page'` (default) or `'items'`
 * @returns the choice key to mark as checked, or undefined when none applies
 */
function resolveDefaultKey(
    inputChoices: Record<string, string>,
    pageMacroDefinition: string | undefined,
    defaultTarget: 'page' | 'items'
): string | undefined {
    const keys = Object.keys(inputChoices);
    if (defaultTarget === 'items' && pageMacroDefinition) {
        // Use local-name matching throughout to handle non-default namespace prefixes (e.g. xmlns:m="sap.m").
        const localName = (path: string) => path.split('/').pop()?.split(':').pop();
        // Find the items slot as the direct child of the page macro node with local-name 'items'.
        const pageKey = keys.find((k) => k.endsWith(`/${pageMacroDefinition}`));
        const itemsKey = pageKey
            ? keys.find(
                  (k) =>
                      k.startsWith(`${pageKey}/`) &&
                      k.slice(pageKey.length + 1).split('/').length === 1 &&
                      localName(k) === 'items'
              )
            : undefined;
        if (itemsKey) {
            // Prefer the first tab's content (IconTabFilter) directly under the items slot.
            // Depth check: exactly 3 segments after itemsKey (e.g. IconTabBar/items/IconTabFilter).
            const tabKey = keys.find(
                (k) =>
                    k.startsWith(`${itemsKey}/`) &&
                    localName(k) === 'IconTabFilter' &&
                    k.slice(itemsKey.length + 1).split('/').length === 3
            );
            return tabKey ?? itemsKey;
        }
    }
    // Default / fallback: the page macro node itself (undefined when no page macro node exists).
    return keys.find((k) => k.endsWith(`/${pageMacroDefinition}`));
}

/**
 * Return a Prompt for choosing the aggregation path.
 *
 * @param context - prompt context including data about project
 * @param properties - object with additional properties of question
 * @param options - additional options
 * @param options.defaultTarget - preferred aggregation to pre-select by default: `'page'` (default) or `'items'`
 * @returns prompt for choosing aggregation path of selected xml file.
 */
export function getAggregationPathPrompt(
    context: PromptContext,
    properties: Partial<ListPromptQuestion> = {},
    options: { defaultTarget?: 'page' | 'items' } = {}
): ListPromptQuestion {
    const { fs, project, appPath } = context;
    const { guiOptions } = properties;
    const { defaultTarget = 'page' } = options;

    return {
        ...properties,
        type: 'list',
        name: 'aggregationPath',
        choices: project
            ? (answers: Answers) => {
                  const { viewOrFragmentPath } = answers;
                  if (viewOrFragmentPath) {
                      const { inputChoices, pageMacroDefinition } = getXPathStringsForXmlFile(
                          join(appPath, viewOrFragmentPath),
                          fs
                      );
                      const key = resolveDefaultKey(inputChoices, pageMacroDefinition, defaultTarget);
                      const choices = transformChoices(inputChoices, false, key);
                      if (!choices.length) {
                          throw new Error('Failed while fetching the aggregation path.');
                      }
                      return choices;
                  }
                  return [];
              }
            : [],
        guiOptions: {
            ...guiOptions,
            selectType: 'dynamic',
            placeholder: guiOptions?.placeholder ?? (t('aggregationPath.defaultPlaceholder') as string)
        }
    };
}

/**
 * Method converts choices to "PromptListChoices" type.
 *
 * @param obj - object to be converted to choices
 * @param sort - apply alphabetical sort(default is "true")
 * @param defaultKey - default key to be checked in choices
 * @returns the list of choices.
 */
export function transformChoices(
    obj: Record<string, string> | string[],
    sort = true,
    defaultKey?: string
): PromptListChoices {
    let choices: PromptListChoices = [];
    if (!Array.isArray(obj)) {
        choices = Object.entries(obj).map(([key, value]) => {
            // Add checked if value matches defaultKey example: `/mvc:View/macro:Page/`
            if (key === defaultKey) {
                return { name: key, value, checked: true };
            }
            return { name: key, value };
        });
        if (sort) {
            choices = (choices as { name: string; value: string }[]).sort((a, b) => a.name.localeCompare(b.name));
        }
    } else {
        obj = [...new Set(obj)];
        return sort ? [...obj].sort((a, b) => a.localeCompare(b)) : obj;
    }
    return choices;
}

/**
 * Returns a Prompt for selecting existing filter bar ID or entering a new one.
 *
 * @param context - prompt context including data about project
 * @param properties - Object with additional properties of question
 * @returns an Input or List Prompt
 */
export function getFilterBarIdPrompt(
    context: PromptContext,
    properties: WithRequired<Partial<ListPromptQuestion | InputPromptQuestion>, 'type'>
): ListPromptQuestion | InputPromptQuestion {
    const { fs, project, appPath } = context;
    const { guiOptions } = properties;
    // `properties` is a List|Input union, so spreading it cannot resolve to a single arm (the
    // select-only `choices`/`filter`/`theme` fields leak). A single assertion to the input arm is
    // irreducible here; the object is otherwise input-shaped (type/name/guiOptions set below).
    const prompt = {
        ...properties,
        type: 'input',
        name: 'buildingBlockData.filterBar',
        guiOptions: {
            ...guiOptions,
            placeholder: guiOptions?.placeholder ?? (t('filterBar.defaultPlaceholder') as string)
        }
    } as InputPromptQuestion;
    if (properties.type === 'input') {
        return prompt;
    }
    return {
        ...prompt,
        type: 'list',
        choices: project
            ? async (answers: Answers) => {
                  if (!answers.viewOrFragmentPath) {
                      return [];
                  }
                  return transformChoices(await getFilterBarIdsInFile(join(appPath, answers.viewOrFragmentPath), fs));
              }
            : [],
        guiOptions: {
            ...prompt.guiOptions,
            selectType: 'dynamic'
        }
    };
}

/**
 * Returns the Binding Context Type Prompt.
 *
 * @param properties - object with additional properties of question
 * @returns prompt for choosing binding context type.
 */
export function getBindingContextTypePrompt(properties: Partial<ListPromptQuestion> = {}): ListPromptQuestion {
    const { guiOptions } = properties;
    return {
        ...properties,
        type: 'list',
        name: 'buildingBlockData.metaPath.bindingContextType',
        choices: properties.choices ?? [
            { name: t('bindingContextType.option.absolute') as string, value: 'absolute' },
            { name: t('bindingContextType.option.relative') as string, value: 'relative' }
        ],
        guiOptions: {
            ...guiOptions,
            selectType: typeof properties.choices === 'function' ? 'dynamic' : 'static'
        }
    };
}

/**
 * Returns a Prompt for entering a Building block ID.
 *
 * @param context - prompt context including data about project
 * @param validationErrorMessage - The error message to show if ID validation fails
 * @param properties - object with additional properties of question
 * @returns an InputPrompt object for getting the building block ID
 */
export function getBuildingBlockIdPrompt(
    context: PromptContext,
    validationErrorMessage: string,
    properties: Partial<InputPromptQuestion> = {}
): InputPromptQuestion {
    const { fs, project, appPath } = context;
    const { guiOptions } = properties;
    return {
        ...properties,
        type: 'input',
        name: 'buildingBlockData.id',
        validate: (value: string, answers?: Answers) => {
            if (!project) {
                return true;
            }
            if (!value) {
                return validationErrorMessage;
            } else {
                return answers?.viewOrFragmentPath &&
                    !isElementIdAvailable(fs, join(appPath, answers.viewOrFragmentPath), value)
                    ? (t('id.existingIdValidation') as string)
                    : true;
            }
        },
        guiOptions: {
            ...guiOptions,
            placeholder: guiOptions?.placeholder ?? (t('id.defaultPlaceholder') as string)
        }
    };
}
