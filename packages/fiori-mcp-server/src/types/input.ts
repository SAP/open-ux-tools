import * as zod from 'zod';
import { FunctionalityIdSchema } from './basic.js';
import { STEPS } from '../tools/run-rta-workflow-step/types.js';

/**
 * Input interface for the 'list_fiori_apps' functionality
 */
export const ListFioriAppsInputSchema = zod.object({
    /** Array of paths to search for Fiori applications */
    searchPath: zod
        .array(zod.string())
        .describe(
            'Path to search for Fiori applications (defaults to current directory). If VSCode - list of VS Code workspace folder paths(`workspace.workspaceFolders`)'
        )
});

/**
 * Input interface for the 'list_functionality' functionality
 */
export const ListFunctionalitiesInputSchema = zod.object({
    /** Path to the Fiori application */
    appPath: zod
        .string()
        .min(1)
        .describe(
            'Path to the root folder of the Fiori application (where package.json and ui5.yaml reside) if one exists or to the current directory. Path should be an absolute path.'
        )
});

/**
 * Input interface for the 'get_functionality_details' functionality
 */
export const GetFunctionalityDetailsInputSchema = zod.object({
    /** Path to the Fiori application */
    appPath: zod
        .string()
        .describe(
            'Path to the Fiori application if one exists or to the current directory. Path should be an absolute path.'
        ),
    /** ID or array of IDs of the functionality(ies) */
    functionalityId: FunctionalityIdSchema.describe('The ID of the functionality to get details for')
});

/**
 * Input interface for the 'execute_functionality' functionality
 */
export const ExecuteFunctionalityInputSchema = zod
    .object({
        /** ID or array of IDs of the functionality(ies) to execute */
        functionalityId: FunctionalityIdSchema.describe('The ID of the functionality to execute'),
        /** Parameters for the functionality execution */
        parameters: zod.record(zod.string(), zod.unknown()).describe('Parameters for the functionality execution'),
        /** Path to the Fiori application */
        appPath: zod
            .string()
            .describe(
                'Path to the Fiori application if one exists or to the current directory. Path should be an absolute path.'
            )
    })
    .describe(
        'Input object for executing a functionality. ' +
            'Only three top-level properties are allowed: "functionalityId", "parameters", and "appPath". ' +
            'All other dynamic or functionality-specific inputs must be included inside the "parameters" object. ' +
            'Do not place any additional fields at the root level.'
    );

export const DownloadODataServiceMetadataInputSchema = zod.object({
    sapSystemQuery: zod
        .string()
        .optional()
        .describe('The name, host or a URL of the SAP system to fetch service metadata from.'),
    servicePath: zod
        .string()
        .optional()
        .describe(
            'The path to the SAP service to fetch metadata for. ' +
                'ONLY use this if the user provides an EXACT path (e.g., "/sap/opu/odata/sap/ZUI_TRAVEL_O4/"). ' +
                'DO NOT construct paths from service names. This parameter is required.'
        ),
    /* serviceName: zod
        .string()
        .optional()
        .describe(
            '✅ USE THIS for service names! ' +
                'The technical name of the OData service.' +
                'If the user provides just a service name (not a full path containing forward slashes), pass it here. ' +
                'A catalog lookup will be performed to resolve the service path automatically. ' +
                'DO NOT try to construct servicePath yourself - let the tool do the lookup.'
        ), */
    appPath: zod
        .string()
        .describe(
            'Absolute path to an existing folder where metadata.xml will be written. ' +
                'The folder MUST exist before this tool is invoked — this tool does not create directories. ' +
                'If the caller is about to scaffold a new Fiori project, create the target folder first (e.g. mkdir -p <appPath>) ' +
                'and only then call this tool. Typically this is the same folder that will later be passed as ' +
                'the project target to generate_fiori_app_odata.'
        )
});

export const DocSearchInputSchema = zod.object({
    query: zod
        .string()
        .min(2)
        .describe('The search query for fiori elements, annotations, sapui5, fiori tools documentation')
});

/**
 * Adaptation project types the caller may explicitly request. Mirrors the
 * `AdaptationProjectType` values from `@sap-ux/axios-extension`.
 */
export const ADAPTATION_PROJECT_TYPES = ['cloudReady', 'onPremise'] as const;

/** The target environment the caller must choose for an adaptation project. */
export const TARGET_ENVIRONMENTS = ['ABAP', 'CF'] as const;

/** Cloud Foundry MTA modes the caller may request for a CF adaptation project. */
export const CF_MTA_MODES = ['new', 'existing'] as const;

/** Friendly Cloud Foundry approuter types the caller may request for a CF adaptation project. */
export const CF_APPROUTER_TYPES = ['managed', 'standalone'] as const;

export const GenerateAdaptationProjectInputSchema = zod.strictObject({
    targetEnvironment: zod
        .enum(TARGET_ENVIRONMENTS)
        .optional()
        .describe('Explicit generation target. No target is inferred; omission returns InputRequired.'),
    system: zod
        .string()
        .trim()
        .min(1, 'system must not be empty.')
        .optional()
        .describe('SAP system name. Required when targetEnvironment is ABAP.'),
    application: zod
        .string({ error: 'application is required and must be a string.' })
        .trim()
        .min(1, 'application is required.')
        .describe('Base application ID: the ABAP application ID or the CF app ID exposed by a service instance.'),
    projectType: zod
        .enum(ADAPTATION_PROJECT_TYPES)
        .optional()
        .describe(
            'ABAP only. cloudReady (Cloud Ready) or onPremise (Classic). A single supported type resolves ' +
                'automatically; omission when both types are supported returns InputRequired with choices. ' +
                'Unsupported requests return Error. Ignored for CF.'
        ),
    serviceInstanceName: zod
        .string()
        .trim()
        .min(1, 'serviceInstanceName must not be empty.')
        .optional()
        .describe(
            'CF only. Validated live service instance in the current space exposing application. Explicit names are checked before creation. If omitted, only complete discovery with one match resolves automatically; ' +
                'multiple matches or incomplete discovery return InputRequired with choices and probe diagnostics; complete discovery with no matches returns Error.'
        ),
    mtaMode: zod
        .enum(CF_MTA_MODES)
        .optional()
        .describe(
            'Cloud Foundry only. "existing" (default) adapts into the MTA at targetFolder; "new" scaffolds a new ' +
                'MTA folder named mtaId inside targetFolder.'
        ),
    mtaId: zod
        .string()
        .trim()
        .min(1, 'mtaId must not be empty.')
        .optional()
        .describe(
            'Cloud Foundry only. Required when mtaMode is "new": the MTA project id/name of the folder to create. ' +
                'Use at most 20 characters, starting with a letter or number, followed by letters, numbers, dots, ' +
                'underscores or hyphens. The name must be unused inside the parent folder.'
        ),
    businessSolutionName: zod
        .string()
        .trim()
        .min(1, 'businessSolutionName must not be empty.')
        .optional()
        .describe(
            'Cloud Foundry only. Optional business solution (reuse library) name; auto-generated for a managed ' +
                'approuter when omitted. When creating a managed router, start with a lowercase letter or number ' +
                'and use lowercase letters, numbers, dots, underscores or hyphens.'
        ),
    approuter: zod
        .enum(CF_APPROUTER_TYPES)
        .optional()
        .describe(
            'Cloud Foundry only. Approuter type to configure. Defaults to the existing MTA router, or managed for ' +
                'a new MTA.'
        ),
    appPath: zod
        .string()
        .trim()
        .min(1, 'appPath must not be empty.')
        .describe(
            'Absolute generation folder. ABAP: parent of the app folder. CF: existing MTA root, or an existing parent folder for the new MTA when mtaMode is new.'
        ),
    targetFolder: zod
        .string()
        .trim()
        .min(1, 'targetFolder must not be empty.')
        .optional()
        .describe(
            'Optional override: absolute path to a different folder where the project will be generated. Defaults to appPath if not provided.'
        ),
    projectName: zod
        .string()
        .trim()
        .min(1, 'projectName must not be empty.')
        .optional()
        .describe(
            'Adaptation app folder name. Defaults to the first available app.variant, app.variant2, etc. inside the destination.'
        ),
    namespace: zod
        .string()
        .trim()
        .min(1, 'namespace must not be empty.')
        .optional()
        .describe(
            'Namespace. Defaults to customer.<projectName> for the customer layer, or projectName for the vendor layer.'
        ),
    applicationTitle: zod
        .string()
        .trim()
        .min(1, 'applicationTitle must not be empty.')
        .optional()
        .describe(
            'Application title. ABAP defaults to the base title with a variant suffix; CF uses the base manifest title or the generator fallback.'
        ),
    client: zod.string().trim().optional().describe('ABAP only. Optional SAP client number. Ignored for CF.'),
    enableTypeScript: zod
        .boolean({ error: 'enableTypeScript must be a boolean (true or false).' })
        .default(false)
        .optional()
        .describe(
            'Enable TypeScript configuration and transpilation for ABAP Cloud Ready or Classic adaptation projects. ' +
                'Optional, defaults to false. Pass true for an explicit TypeScript request. ' +
                'Cloud Foundry supports only false or omission. Invalid values return a validation Error.'
        ),
    importKeyUserChanges: zod
        .boolean()
        .optional()
        .describe(
            "ABAP only. When true, fetches the DEFAULT adaptation's key user changes from LREP using the same system " +
                'and includes them in the generated project. Aborts generation if the fetch ' +
                'fails or no DEFAULT adaptation exists. Defaults to false. Ignored for Cloud Foundry projects.'
        )
});

export const OpenAdaptationEditorInputSchema = zod.object({
    appPath: zod
        .string()
        .describe('Absolute path to the adaptation project root directory (where package.json resides).')
});

export const AdpControllerExtensionInputSchema = zod.object({
    appPath: zod
        .string()
        .describe(
            'Absolute path to the adaptation project root directory (where webapp/manifest.appdescr_variant resides).'
        ),
    prompt: zod
        .string()
        .optional()
        .describe('Natural language prompt describing what controller extension or fragment to create'),
    aiResponse: zod
        .string()
        .optional()
        .describe(
            'AI-generated response containing code blocks with **Path:** markers preceding each code block. Omit to receive generation rules and project context.'
        ),
    controllerName: zod.string().optional().describe('Desired controller extension name (without .js/.ts extension)'),
    viewId: zod.string().optional().describe('Optional target view identifier for the controller extension')
});

export const RunRtaWorkflowStepInputSchema = zod.object({
    step: zod
        .enum(STEPS)
        .describe(
            'Which RTA workflow step to run. The RTA workflow steps (start, get_overlays, get_context, ' +
                'call_action, save, cleanup, stop) map 1:1 to the Flex frontend actions. ' +
                'describe_ui returns the current UI element tree; execute_page_action requires explicit MCP client approval ' +
                'before each press on a UI5 control. Use these for ' +
                'in-app navigation (pressing "Go", pressing a row to open an Object Page, pressing back). ' +
                'restart is a mid-workflow step that reloads the editor to pick up files written to disk. ' +
                'get_odata_metadata fetches real OData $metadata (EDMX) for CF projects via the authenticated session.'
        ),
    site: zod
        .string()
        .describe(
            'Editor URL from the open_adaptation_editor result (e.g. "http://localhost:8081/test/adaptation-editor.html"). ' +
                'Required for every step. Pass on every call so the server can locate the browser page.'
        ),
    frameId: zod
        .string()
        .optional()
        .describe(
            'iframe element id containing the editor. The SAP Fiori adaptation editor always renders inside ' +
                'an iframe with id "preview". Defaults to "preview" if omitted — always pass the value ' +
                'echoed back by the "start" step to every subsequent step.'
        ),
    appPath: zod
        .string()
        .optional()
        .describe(
            'Absolute path to the adaptation project root (the same appPath used to open the editor). ' +
                'Required for the "start", "restart" and "get_odata_metadata" steps — it identifies the project ' +
                'so an authenticated Cloud Foundry session is reused per project (ABAP projects skip session ' +
                'handling), and large OData metadata is saved under <appPath>/webapp/.context instead of overflowing ' +
                'the response. Ignored by the other steps.'
        ),
    payload: zod
        .record(zod.string(), zod.unknown())
        .optional()
        .describe(
            'Step-specific arguments. ' +
                'start: { agentName?: string } (optional driver name). ' +
                'get_context: { controlId: string, actionId: string }. ' +
                'call_action: { controlId: string, actionId: string, actionPayload: object }. ' +
                'cleanup: { reason?: string } (optional informational reason). ' +
                'describe_ui: { rootElementId?: string } (optional subtree root). ' +
                'execute_page_action: { actionName: "press", elementId: string }; no other payload fields. ' +
                'Requires MCP form elicitation approval for every press; otherwise navigate manually. ' +
                'get_odata_metadata: { uris: string[] } (the entries[].url values from read_odata_metadata_adp). ' +
                'get_overlays / save / stop / restart: omit.'
        )
});

export const ReadODataMetadataInputSchema = zod.object({
    appPath: zod
        .string()
        .describe(
            'Absolute path to the adaptation project root directory (where webapp/manifest.appdescr_variant resides).'
        )
});

export const DownloadAppResourcesInputSchema = zod.object({
    appPath: zod
        .string()
        .describe(
            'Absolute path to the adaptation project root directory (where webapp/manifest.appdescr_variant resides).'
        )
});

/**
 * Supported UI5 documentation lookup types.
 */
export const UI5_LOOKUP_TYPES = ['aggregation', 'property', 'event'] as const;

export const LookupUi5DocumentationInputSchema = zod.object({
    lookupType: zod
        .enum(UI5_LOOKUP_TYPES)
        .describe(
            'Which kind of UI5 control member to look up: "aggregation" (type, cardinality, visibility, ' +
                'since, description), "property" (type, defaultValue, group, bindable, visibility, since, ' +
                'description), or "event" (parameters, visibility, since, description). Inherited members are ' +
                "resolved by walking the control's inheritance chain across libraries."
        ),
    library: zod.string().describe('The UI5 library the control belongs to (e.g. "sap.ui.comp").'),
    control: zod.string().describe('Fully-qualified control name (e.g. "sap.ui.comp.smarttable.SmartTable").'),
    member: zod
        .string()
        .describe(
            'Name of the aggregation, property or event to look up (e.g. "customToolbar", "busy", "press"). ' +
                'Required for every lookupType.'
        ),
    appPath: zod
        .string()
        .optional()
        .describe(
            'Absolute path to the project (or any folder within it) used to discover ui5.yaml and resolve the ' +
                'configured UI5 base URL and version. Falls back to the public https://ui5.sap.com when omitted or not found.'
        )
});
