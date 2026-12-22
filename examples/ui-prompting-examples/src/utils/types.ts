import {
    type FilterBarPromptsAnswer,
    type ChartPromptsAnswer,
    type FormPromptsAnswer,
    type KPITagPromptsAnswer,
    type TablePromptsAnswer,
    type TreeTablePromptsAnswer,
    type PagePromptsAnswer,
    type Prompts,
    type RichTextEditorPromptsAnswer,
    type RichTextEditorButtonGroupsPromptsAnswer,
    type SupportedGeneratorAnswers,
    type Answers,
    type CodeSnippet
} from '@sap-ux/fe-fpm-writer';
import { PromptsType } from '@sap-ux/fe-fpm-writer/dist/prompts/types.js';
import type { AddonActions } from '../addons/types.js';
import type { DynamicChoices, TranslationProperties } from '@sap-ux/ui-prompting';
import type { I18nBundle } from '@sap-ux/i18n';

export type Actions =
    | GetQuestions
    | SetTableQuestions
    | SetTreeTableQuestions
    | SetKPITagQuestions
    | SetPageQuestions
    | SetChartQuestions
    | SetFilterBarQuestions
    | SetFormQuestions
    | SetRichTextEditorQuestions
    | SetRichTextEditorButtonGroupsQuestions
    | GetChoices
    | SetChoices
    | ApplyAnswers
    | ResetAnswers
    | AddonActions
    | GetCodeSnippet
    | UpdateCodeSnippet
    | SetValidationResults
    | RequestI18n
    | ResponseI18n
    | CreateI18n;

export const GET_QUESTIONS = 'GET_QUESTIONS';
export const SET_TABLE_QUESTIONS = 'SET_TABLE_QUESTIONS';
export const SET_TREE_TABLE_QUESTIONS = 'SET_TREE_TABLE_QUESTIONS';
export const SET_KPI_TAG_QUESTIONS = 'SET_KPI_TAG_QUESTIONS';
export const SET_PAGE_QUESTIONS = 'SET_PAGE_QUESTIONS';
export const SET_CHART_QUESTIONS = 'SET_CHART_QUESTIONS';
export const SET_RICH_TEXT_EDITOR_QUESTIONS = 'SET_RICH_TEXT_EDITOR_QUESTIONS';
export const SET_RICH_TEXT_EDITOR_BUTTON_GROUPS_QUESTIONS = 'SET_RICH_TEXT_EDITOR_BUTTON_GROUPS_QUESTIONS';
export const SET_FILTERBAR_QUESTIONS = 'SET_FILTERBAR_QUESTIONS';
export const SET_FORM_QUESTIONS = 'SET_FORM_QUESTIONS';
export const GET_CHOICES = 'GET_CHOICES';
export const SET_CHOICES = 'SET_CHOICES';
export const APPLY_ANSWERS = 'APPLY_ANSWERS';
export const RESET_ANSWERS = 'RESET_ANSWERS';
export const SET_VALIDATION_RESULTS = 'SET_VALIDATION_RESULTS';
export const REQUEST_I18N = 'REQUEST_I18N';
export const RESPONSE_I18N = 'RESPONSE_I18N';
export const CREATE_I18N_ENTRY = 'CREATE_I18N_ENTRY';

export { PromptsType };

export interface ApplyAnswers {
    type: typeof APPLY_ANSWERS;
    answers: SupportedGeneratorAnswers;
    buildingBlockType: PromptsType;
}

export interface ResetAnswers {
    type: typeof RESET_ANSWERS;
    buildingBlockType: PromptsType;
}

export interface GetChoices {
    type: typeof GET_CHOICES;
    names: string[];
    answers: Answers;
    buildingBlockType: PromptsType;
}

export interface SetChoices {
    type: typeof SET_CHOICES;
    choices: DynamicChoices;
}
export interface GetQuestions {
    type: typeof GET_QUESTIONS;
    value: PromptsType;
}

export interface SetTableQuestions extends Prompts<TablePromptsAnswer> {
    type: typeof SET_TABLE_QUESTIONS;
}

export interface SetTreeTableQuestions extends Prompts<TreeTablePromptsAnswer> {
    type: typeof SET_TREE_TABLE_QUESTIONS;
}

export interface SetKPITagQuestions extends Prompts<KPITagPromptsAnswer> {
    type: typeof SET_KPI_TAG_QUESTIONS;
}

export interface SetPageQuestions extends Prompts<PagePromptsAnswer> {
    type: typeof SET_PAGE_QUESTIONS;
}

export interface SetChartQuestions extends Prompts<ChartPromptsAnswer> {
    type: typeof SET_CHART_QUESTIONS;
}

export interface SetRichTextEditorQuestions extends Prompts<RichTextEditorPromptsAnswer> {
    type: typeof SET_RICH_TEXT_EDITOR_QUESTIONS;
}

export interface SetRichTextEditorButtonGroupsQuestions extends Prompts<RichTextEditorButtonGroupsPromptsAnswer> {
    type: typeof SET_RICH_TEXT_EDITOR_BUTTON_GROUPS_QUESTIONS;
}

export interface SetFilterBarQuestions extends Prompts<FilterBarPromptsAnswer> {
    type: typeof SET_FILTERBAR_QUESTIONS;
}

export interface SetFormQuestions extends Prompts<FormPromptsAnswer> {
    type: typeof SET_FORM_QUESTIONS;
}

export interface SetValidationResults {
    type: typeof SET_VALIDATION_RESULTS;
    validationResults: { [questionName: string]: { isValid: boolean; errorMessage?: string } };
}

// Move to addon?
export const GET_CODE_SNIPPET = 'GET_CODE_SNIPPET';
export const UPDATE_CODE_SNIPPET = 'UPDATE_CODE_SNIPPET';
export interface GetCodeSnippet {
    type: typeof GET_CODE_SNIPPET;
    buildingBlockType: PromptsType;
    answers: SupportedGeneratorAnswers;
}

export interface UpdateCodeSnippetPayload {
    buildingBlockType: PromptsType;
    codeSnippets: { [questionName: string]: CodeSnippet };
    answers: SupportedGeneratorAnswers;
}
export interface UpdateCodeSnippet extends UpdateCodeSnippetPayload {
    type: typeof UPDATE_CODE_SNIPPET;
}

export interface RequestI18n {
    type: typeof REQUEST_I18N;
}

export interface ResponseI18n {
    type: typeof RESPONSE_I18N;
    bundle: I18nBundle;
}

export interface CreateI18n {
    type: typeof CREATE_I18N_ENTRY;
    key: string;
    value: string;
    properties?: TranslationProperties;
}
