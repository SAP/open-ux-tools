import type {
    Answers,
    CommonPromptOptions,
    PromptDefaultValue,
    PromptModule,
    PromptSeverityMessage,
    QueuedAdapterLike,
    Validator,
    YUIQuestionBase
} from '../types.js';
import cloneDeep from 'lodash/cloneDeep.js';

/**
 * Extends an additionalMessages function.
 *
 * @param question - the question to which the validate function will be applied
 * @param addMsgFunc - the additional messages function which will be applied to the question
 * @param promptState - the runtime state of the prompts, this can be used to provide additional answers not defined by the prompt answers object
 * @returns the extended additional messages function
 */
export function extendAdditionalMessages<A extends Answers = Answers>(
    question: YUIQuestionBase<A>,
    addMsgFunc: PromptSeverityMessage,
    promptState?: Answers
): PromptSeverityMessage {
    const addMsgs = question.additionalMessages;
    return (value: unknown, previousAnswers?: Answers | undefined): ReturnType<PromptSeverityMessage> => {
        // Allow non-prompt answer (derived answers) values to be passed to the additional messages function
        // We clone as answers should never be mutatable in prompt functions
        const combinedAnswers = { ...cloneDeep(previousAnswers), ...cloneDeep(promptState) };
        const extMsg = addMsgFunc(value, combinedAnswers);
        if (extMsg) {
            return extMsg; // Extended prompt message is returned first
        }
        // Defer to the original function if a valid message was not returned from the extended version
        return typeof addMsgs === 'function' ? addMsgs(value, previousAnswers) : undefined;
    };
}

/**
 * Extends a validate function. The extended function will be called first.
 *
 * @param question - the question to which the validate function will be applied
 * @param validateFunc - the validate function which will be applied to the question
 * @param promptState - the runtime state of the prompts, this can be used to provide additional answers not defined by the prompt answers object
 * @returns the extended validate function
 */
export function extendValidate<T extends Answers = Answers>(
    question: YUIQuestionBase<T>,
    validateFunc: NonNullable<Validator<T>>,
    promptState?: Answers
): NonNullable<Validator<T>> {
    const validate = question.validate;
    return (value: unknown, previousAnswers?: Partial<T>): ReturnType<NonNullable<Validator<T>>> => {
        // Allow non-prompt answer (derived answers) values to be passed to the validate function
        const combinedAnswers = { ...cloneDeep(previousAnswers), ...cloneDeep(promptState) } as T;
        const extVal = validateFunc?.(value, combinedAnswers);
        if (extVal !== true) {
            return extVal;
        }
        return typeof validate === 'function' ? validate(value, previousAnswers) : true;
    };
}

/**
 * Extend the existing prompt property function with the one specified in prompt options or add as new.
 *
 * @param question - the question to which the extending function will be applied
 * @param promptOption - prompt options, containing extending functions
 * @param funcName - the question property (function) name to extend
 * @param promptState - the runtime state of the prompts, this can be used to provide additional answers not defined by the prompt answers object
 * @returns the extended question
 */
export function applyExtensionFunction<T extends Answers = Answers>(
    question: YUIQuestionBase<T>,
    promptOption: CommonPromptOptions<T>,
    funcName: 'validate' | 'additionalMessages',
    promptState?: Answers
): YUIQuestionBase<T> {
    let extendedFunc;

    if (funcName === 'validate' && promptOption.validate) {
        extendedFunc = extendValidate(question, promptOption.validate, promptState);
    }

    if (funcName === 'additionalMessages' && promptOption.additionalMessages) {
        extendedFunc = extendAdditionalMessages(question, promptOption.additionalMessages, promptState);
    }

    question = Object.assign(question, { [funcName]: extendedFunc });
    return question;
}

/**
 * Adds additional conditions to the provided questions.
 *
 * @param questions the questions to which the condition will be added
 * @param condition function which returns true or false
 * @returns the passed questions reference
 */
export function withCondition<Q extends YUIQuestionBase<any>>(
    questions: Q[],
    condition: (answers: Answers) => boolean
): Q[] {
    questions.forEach((question) => {
        if (question.when !== undefined) {
            if (typeof question.when === 'function') {
                const when = question.when as (answers: Answers) => boolean | Promise<boolean>;
                question.when = (answers: Answers): boolean | Promise<boolean> => {
                    if (condition(answers)) {
                        return when(answers);
                    } else {
                        return false;
                    }
                };
            } else {
                const whenValue = question.when as boolean;
                question.when = (answers: Answers): boolean => {
                    return condition(answers) && whenValue;
                };
            }
        } else {
            question.when = condition;
        }
    });
    return questions;
}

/**
 * Updates questions with extensions for specific properties. Only `validate`, `default` and `additionalMessages` are currently supported.
 *
 * @param questions - array of prompts to be extended
 * @param promptOptions - the prompt options possibly containing function extensions
 * @param promptState - the runtime state of the prompts, this can be used to provide additional answers not defined by the prompt answers object
 * @returns - the extended questions
 */
export function extendWithOptions<T extends YUIQuestionBase<any> = YUIQuestionBase>(
    questions: T[],
    promptOptions: Record<string, Omit<CommonPromptOptions, 'hide'> & PromptDefaultValue<string | boolean>>,
    promptState?: Answers
): T[] {
    questions.forEach((question: YUIQuestionBase) => {
        const promptOptKey = question.name;
        const promptOpt = promptOptions[question.name];
        if (promptOpt) {
            const propsToExtend = Object.keys(promptOpt);

            for (const extProp of propsToExtend) {
                if (extProp === 'validate' || extProp === 'additionalMessages') {
                    question = applyExtensionFunction(question, promptOpt as CommonPromptOptions, extProp, promptState);
                }
                // Provided defaults will override built in defaults
                const defaultOverride = (promptOptions[promptOptKey] as PromptDefaultValue<string | boolean>).default;
                if (defaultOverride) {
                    question.default = defaultOverride;
                }
            }
        }
    });
    return questions;
}

/**
 * Type guard for an inquirer prompt module, i.e. a callable exposing `registerPrompt`, as the documented
 * `{ prompt: inquirer.prompt }` adapter shape does.
 *
 * @param value - the candidate, typically an adapter's `prompt` function
 * @returns `true` when the value can have prompt types registered on it
 */
function isPromptModule(value: unknown): value is PromptModule {
    return typeof value === 'function' && 'registerPrompt' in value && typeof value.registerPrompt === 'function';
}

/**
 * Resolves the inquirer prompt module from a yeoman environment adapter.
 *
 * Yeoman environment wraps the real terminal adapter in a `QueuedAdapter`, which exposes the
 * prompt module on `actualAdapter.promptModule` rather than directly on itself. Reading
 * `adapter.promptModule` alone therefore returns `undefined` for a `QueuedAdapter`, which silently
 * disables CLI prompt plugins such as autocomplete. This helper unwraps both shapes. When neither exposes a
 * prompt module, it falls back to the adapter's `prompt` if that is itself a registrable module, so that
 * prompt types such as `list` are still registered for a bare `{ prompt: inquirer.prompt }` adapter.
 *
 * The parameter is typed `unknown` because yeoman generators expose `this.env.adapter` with varying
 * concrete adapter types (`QueuedAdapter`, `TerminalAdapter`); the relevant shape is extracted safely here.
 *
 * @param adapter - the environment adapter (e.g. `this.env.adapter` in a yeoman generator)
 * @returns the prompt module if available, otherwise undefined
 */
export function getPromptModule(adapter?: unknown): PromptModule | undefined {
    const queuedAdapter = adapter as (QueuedAdapterLike & { prompt?: unknown }) | undefined;
    const adapterPrompt = queuedAdapter?.prompt;
    return (
        queuedAdapter?.promptModule ??
        queuedAdapter?.actualAdapter?.promptModule ??
        (isPromptModule(adapterPrompt) ? adapterPrompt : undefined)
    );
}
