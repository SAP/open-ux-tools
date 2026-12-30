export type { CustomPage, ObjectPage, ListReport, OutboundNavigation } from './page/types.js';
export {
    generateCustomPage,
    generateObjectPage,
    generateListReport,
    generateOutboundNavigation,
    deleteOutboundNavigation
} from './page/index.js';

export type { CustomAction } from './action/types.js';
export { TargetControl } from './action/types.js';
export { generateCustomAction } from './action/index.js';

export type { ActionMenu } from './action-menu/types.js';
export { TargetControl as ActionMenuTargetControl } from './action-menu/types.js';
export { generateActionMenu } from './action-menu/index.js';

export type { CustomTableColumn } from './column/types.js';
export { generateCustomColumn } from './column/index.js';

export type { Fragment } from './fragment/types.js';
export { generateFragment } from './fragment/index.js';

export type { CustomHeaderSection, CustomSection, CustomSubSection } from './section/types.js';
export { RequestGroupId, DesignTime } from './section/types.js';
export { generateCustomSection, generateCustomSubSection, generateCustomHeaderSection } from './section/index.js';

export type { CustomFilter } from './filter/types.js';
export { generateCustomFilter } from './filter/index.js';

export type { CustomView } from './view/types.js';
export { generateCustomView } from './view/index.js';

export { enableFPM } from './app/index.js';
export type { FPMConfig } from './app/index.js';

export { validateBasePath, validateVersion } from './common/validate.js';
export {
    createIdGenerator,
    type IdGeneratorFunction,
    getRelativeTemplateComponentPath,
    getFragmentAndViewFiles
} from './common/file.js';
export { getXPathStringsForXmlFile } from './building-block/prompts/utils/xml.js';

export {
    BuildingBlockType,
    PageTemplateType,
    PAGE_AGGREGATIONS,
    MIN_UI5_VERSION_PAGE_BUILDING_BLOCK,
    MIN_UI5_VERSION_PAGE_BUILDING_BLOCK_FULL_LAYOUT,
    MIN_UI5_VERSION_RICH_TEXT_EDITOR,
    MIN_UI5_VERSION_TREE_TABLE
} from './building-block/types.js';
export type {
    BuildingBlock,
    FilterBar,
    Form,
    Chart,
    Field,
    FieldFormatOptions,
    Table,
    TreeTable,
    KPITag,
    BuildingBlockConfig,
    Page,
    CustomColumn,
    CustomFilterField,
    CustomFormField,
    RichTextEditor,
    ButtonGroupConfig,
    Action
} from './building-block/types.js';
export type { PageAggregationName, GenerateBuildingBlockAggregationConfig } from './building-block/types.js';
export {
    generateBuildingBlock,
    getSerializedFileContent,
    generateBuildingBlockAggregation
} from './building-block/index.js';
export type {
    ChartPromptsAnswer,
    FilterBarPromptsAnswer,
    FormPromptsAnswer,
    KPITagPromptsAnswer,
    TablePromptsAnswer,
    TreeTablePromptsAnswer,
    PagePromptsAnswer,
    RichTextEditorPromptsAnswer,
    RichTextEditorButtonGroupsPromptsAnswer,
    BuildingBlockTypePromptsAnswer
} from './building-block/prompts/questions/index.js';
export { PromptsType, PromptsAPI } from './prompts/index.js';
export type {
    SupportedGeneratorAnswers,
    PromptsGroup,
    Prompts,
    ValidationResults,
    Answers,
    Subset,
    CodeSnippet
} from './prompts/index.js';

export type { ControllerExtension } from './controller-extension/types.js';
export { ControllerExtensionPageType } from './controller-extension/types.js';
export { generateControllerExtension } from './controller-extension/index.js';

export type { CustomField } from './field/types.js';
export { generateCustomField } from './field/index.js';

export { initI18n } from './i18n.js';
