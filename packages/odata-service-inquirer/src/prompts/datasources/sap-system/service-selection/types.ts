import type { ODataVersion } from '@sap-ux/axios-extension';
/**
 * Sap System service answer
 */
export type ServiceAnswer = {
    servicePath: string;
    serviceODataVersion: ODataVersion;
    toString: () => string;
    serviceType?: string;
    serviceId?: string;
    /** CLI-only service validation question, named with the prompt namespace; it never produces an answer. */
    [cliQuestionName: `${string}:cliServiceSelection`]: never;
};
