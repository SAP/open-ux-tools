import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type {
    MockDataGeneratorRuntime,
    SemanticClassifier,
    SftCandidateRelevanceVerifier,
    SftGenerator
} from '../types.js';
import { createCausalOnnxBackend, createCausalOnnxSession } from './causal-onnx-session.js';
import { parseConceptHead, type ConceptHead, type ConceptHeadContract } from './concept-head.js';
import { parseTextTypeHead, type TextTypeHead } from './text-type-head.js';
import type { ConceptValueBank } from '../semantics/bank-store.js';
import { createCausalTextGenerator } from './causal-text-runtime.js';
import {
    assertCandidateRelevanceHead,
    createEmbeddingCandidateRelevanceVerifier,
    type CandidateRelevanceHead
} from './candidate-relevance.js';
import {
    createEmbeddingSemanticClassifier,
    assertEmbeddingHead,
    type EmbeddingClassifierHead,
    type EmbeddingSemanticClassifierOptions
} from './embedding-classifier.js';
import { createMiniLmTextEmbedder, createOnnxBackend } from './minilm-runtime.js';
import type { PackagedModelComponent, PackagedModelManifest } from './packaged-models.js';
import type { VerifiedModelArtifacts } from './runtime-artifacts.js';
import {
    createRowGenerator,
    parseSftPromptTemplate,
    processCompletionStore,
    type SamplingOptions,
    type SftCompletionStore,
    type SftPromptTemplate
} from './sft-runtime.js';
import { createSmolLm2Tokenizer } from './smollm-tokenizer.js';
import { errorMessage, isRecord } from '../guards.js';

interface LoadedLearnedComponent<T> {
    value: T;
    candidateVerifier?: SftCandidateRelevanceVerifier;
    /** Release the native resources of the component. */
    dispose?(): Promise<void> | void;
}

type LearnedComponentFactory<T> = (
    component: PackagedModelComponent,
    files: ReadonlyMap<string, string>,
    runtime: LearnedRuntimeModule
) => Promise<LoadedLearnedComponent<T>>;

interface LearnedRuntimeModule {
    package: 'onnxruntime-node';
    version: string;
}

export interface LearnedComponentFactories {
    classifier: LearnedComponentFactory<SemanticClassifier>;
    sft: LearnedComponentFactory<SftGenerator>;
}

export interface LearnedRuntimeDiagnostic {
    code: 'MODEL_CACHE_UNAVAILABLE' | 'CLASSIFIER_RUNTIME_UNAVAILABLE' | 'SFT_RUNTIME_UNAVAILABLE';
    componentId?: string;
    message: string;
    /** Message of the error that stopped the component from loading, when one was raised. */
    cause?: string;
}

export interface LearnedRuntimeHandle {
    runtime: MockDataGeneratorRuntime;
    diagnostics: ReadonlyArray<LearnedRuntimeDiagnostic>;
    /** Release every loaded component. */
    dispose(): Promise<void>;
}

type EmbeddingSemanticClassifierContract = Pick<
    EmbeddingSemanticClassifierOptions,
    'serializeV3Input' | 'v3Roles' | 'v3RegistryFingerprint' | 'v3SerializerFingerprint'
> & {
    /** The value bank of a concept id; required to load a concept prototype head. */
    conceptBank?: (id: string) => ConceptValueBank | undefined;
};

interface SftArtifactConfiguration {
    numHiddenLayers: number;
    numKeyValueHeads: number;
    hiddenSize: number;
    numAttentionHeads: number;
    samplingOptions: SamplingOptions;
    /** The prompt texts of prompt contract 1. */
    promptTemplate: SftPromptTemplate;
    /** Punctuation outside strings; `spaced` (the training rows' separators) unless the artifact declares `compact`. */
    jsonSeparators: 'compact' | 'spaced';
}

/** The installed native runtime's declared version, or the error that prevented reading it. */
type InstalledRuntime = Readonly<{ version: unknown }> | Readonly<{ error: unknown }>;

/**
 * Read the installed native runtime's version from its package metadata, only when a component needs it, so a
 * session that loads no model never requires the native package.
 *
 * @param runtime the runtime the manifest requires
 * @returns the installed version, or the error of reading it (for example, a missing package)
 */
function readInstalledRuntime(runtime: PackagedModelManifest['runtime']): InstalledRuntime {
    try {
        // An ES module resolves from its URL; a CommonJS bundle has no URL but its own `require`.
        const moduleUrl: unknown = import.meta.url;
        const resolveModule = typeof moduleUrl === 'string' ? createRequire(moduleUrl) : require;
        const metadata: unknown = resolveModule(`${runtime.package}/package.json`);
        return { version: isRecord(metadata) ? metadata.version : undefined };
    } catch (error) {
        return { error };
    }
}

/**
 * The native runtime a component loads with, once the installed version is the one the manifest requires.
 *
 * @param runtime the runtime the manifest requires
 * @param installed the installed runtime, read once per load
 * @param component the component about to load
 * @returns the runtime to load the component with
 * @throws {Error} the error of reading the installed runtime, or an Error naming the required and installed versions
 */
function installedRuntimeModule(
    runtime: PackagedModelManifest['runtime'],
    installed: InstalledRuntime,
    component: PackagedModelComponent
): LearnedRuntimeModule {
    if ('error' in installed) {
        throw installed.error;
    }
    if (installed.version !== runtime.version) {
        throw new Error(
            `${runtime.package} ${runtime.version} is required by model component ${component.id}; found ${String(installed.version)}`
        );
    }
    return Object.freeze({
        package: runtime.package,
        version: runtime.version
    });
}

/**
 * Read the file path of a component role.
 *
 * @param files verified file paths by role
 * @param role role the component must provide
 * @returns the file path
 * @throws {TypeError} when the role is missing
 */
function requiredFile(files: ReadonlyMap<string, string>, role: string): string {
    const file = files.get(role);
    if (!file) {
        throw new TypeError(`verified model component is missing the ${role} role`);
    }
    return file;
}

/**
 * Require a positive safe integer.
 *
 * @param value value to check
 * @param label name used in the error message
 * @returns the value
 * @throws {TypeError} when the value is not a positive safe integer
 */
function positiveInteger(value: unknown, label: string): number {
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
        throw new TypeError(`${label} must be a positive integer`);
    }
    return value;
}

/**
 * Require a positive finite number.
 *
 * @param value value to check
 * @param label name used in the error message
 * @returns the value
 * @throws {TypeError} when the value is not a positive finite number
 */
function positiveNumber(value: unknown, label: string): number {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
        throw new TypeError(`${label} must be positive`);
    }
    return value;
}

/**
 * Validate the SFT generation config: prompt contract 1, runtime contract 2 and a strictly parsed prompt template.
 * `noRepeatNgramSize` and `maxNewTokens` are accepted and ignored.
 *
 * @param value parsed `generation-config.json`
 * @returns the validated configuration
 */
export function parseSftConfiguration(value: unknown): SftArtifactConfiguration {
    if (!isRecord(value)) {
        throw new TypeError('SFT generation config must be an object');
    }
    const input = value;
    const sampling = input.samplingOptions;
    if (!isRecord(sampling)) {
        throw new TypeError('SFT samplingOptions must be an object');
    }
    const options = sampling;
    const topP = positiveNumber(options.topP, 'SFT topP');
    if (topP > 1) {
        throw new TypeError('SFT topP must not exceed 1');
    }
    if ((input.promptContractVersion ?? 1) !== 1) {
        throw new TypeError('SFT prompt contract version must be 1');
    }
    if ((input.runtimeContract ?? 2) !== 2) {
        throw new TypeError('SFT runtime contract must be 2');
    }
    const jsonSeparators = input.jsonSeparators ?? 'spaced';
    if (jsonSeparators !== 'compact' && jsonSeparators !== 'spaced') {
        throw new TypeError('SFT JSON separators must be compact or spaced');
    }
    return {
        jsonSeparators,
        numHiddenLayers: positiveInteger(input.numHiddenLayers, 'SFT numHiddenLayers'),
        numKeyValueHeads: positiveInteger(input.numKeyValueHeads, 'SFT numKeyValueHeads'),
        hiddenSize: positiveInteger(input.hiddenSize, 'SFT hiddenSize'),
        numAttentionHeads: positiveInteger(input.numAttentionHeads, 'SFT numAttentionHeads'),
        promptTemplate: parseSftPromptTemplate(input.promptTemplate),
        samplingOptions: {
            temperature: positiveNumber(options.temperature, 'SFT temperature'),
            topP,
            repetitionPenalty: positiveNumber(options.repetitionPenalty, 'SFT repetitionPenalty')
        }
    };
}

/**
 * Read the optional field-to-value relevance head, checked against the verified encoder digests it shares.
 *
 * @param component the classifier component
 * @param files the component's verified files by role
 * @param embeddingDimension the classifier encoder's embedding dimension
 * @returns the head, or undefined when the component declares none
 */
async function readRelevanceHead(
    component: PackagedModelComponent,
    files: ReadonlyMap<string, string>,
    embeddingDimension: number
): Promise<CandidateRelevanceHead | undefined> {
    const relevanceDeclared = component.files.some(({ role }) => role === 'relevance-head');
    const relevanceFile = files.get('relevance-head');
    if (relevanceDeclared && !relevanceFile) {
        throw new TypeError('The declared field-to-value relevance head is missing from verified artifacts');
    }
    const head: unknown = relevanceFile ? JSON.parse(await readFile(relevanceFile, 'utf8')) : undefined;
    if (!head) {
        return undefined;
    }
    const encoderSha256 = component.files.find(({ role }) => role === 'encoder')?.sha256;
    const vocabularySha256 = component.files.find(({ role }) => role === 'vocabulary')?.sha256;
    if (!encoderSha256 || !vocabularySha256) {
        throw new TypeError('Field-to-value relevance head requires verified encoder artifacts');
    }
    assertCandidateRelevanceHead(head, { encoderSha256, vocabularySha256, embeddingDimension });
    return head;
}

/** The parser of a head whose labels name value banks. */
type BankHeadParser<Head> = (
    value: unknown,
    contract: ConceptHeadContract,
    bankFor: (id: string) => ConceptValueBank | undefined
) => Head;

/**
 * Read an optional head whose labels name banks of the contract's value-bank store; when declared it must load.
 *
 * @param component the classifier component
 * @param files the component's verified files by role
 * @param head the validated classifier head
 * @param contract the classifier contract, with the value-bank lookup
 * @param role the file role of the head to read
 * @param parse the head's parser
 * @returns the head, or undefined when the component declares none
 */
async function readBankHead<Head extends ConceptHead | TextTypeHead>(
    component: PackagedModelComponent,
    files: ReadonlyMap<string, string>,
    head: EmbeddingClassifierHead,
    contract: EmbeddingSemanticClassifierContract,
    role: 'concept-head' | 'text-type-head',
    parse: BankHeadParser<Head>
): Promise<Head | undefined> {
    const declared = component.files.some((file) => file.role === role);
    const path = files.get(role);
    if (declared && !path) {
        throw new TypeError(`The declared ${role} is missing from verified artifacts`);
    }
    if (path && !contract.conceptBank) {
        throw new TypeError(`The ${role} requires the value-bank store`);
    }
    return path && contract.conceptBank
        ? parse(
              JSON.parse(await readFile(path, 'utf8')),
              {
                  dim: head.dim,
                  encoderSha256: head.encoderSha256 ?? '',
                  tokenizerSha256: head.tokenizerSha256 ?? '',
                  serializerFingerprint: head.serializerFingerprint ?? ''
              },
              contract.conceptBank
          )
        : undefined;
}

/**
 * Load the classifier component, validating its heads before any native session is opened.
 *
 * @param component the classifier component
 * @param files the component's verified files by role
 * @param runtime the installed native runtime
 * @param contract the classifier contract
 * @returns the classifier, its optional relevance verifier and the release of its native session
 */
async function loadClassifierComponent(
    component: PackagedModelComponent,
    files: ReadonlyMap<string, string>,
    runtime: LearnedRuntimeModule,
    contract: EmbeddingSemanticClassifierContract
): Promise<LoadedLearnedComponent<SemanticClassifier>> {
    const head: unknown = JSON.parse(await readFile(requiredFile(files, 'classifier-head'), 'utf8'));
    assertEmbeddingHead(head, contract);
    const relevanceHead = await readRelevanceHead(component, files, head.dim);
    const conceptHead = await readBankHead(component, files, head, contract, 'concept-head', parseConceptHead);
    const textTypeHead = await readBankHead(component, files, head, contract, 'text-type-head', parseTextTypeHead);
    const backend = createOnnxBackend(await import(runtime.package), 'verified native runtime');
    const embedder = await createMiniLmTextEmbedder({
        modelPath: requiredFile(files, 'encoder'),
        vocabularyPath: requiredFile(files, 'vocabulary'),
        hiddenSize: head.dim,
        maxWordPieceTokens: head.maxWordPieceTokens,
        expectedEncoderSha256: head.encoderSha256,
        expectedVocabularySha256: head.tokenizerSha256,
        backend
    });
    // Release the native session if a later step fails.
    try {
        return {
            value: createEmbeddingSemanticClassifier({
                fingerprint: component.fingerprint,
                head,
                embedder,
                ...contract,
                ...(conceptHead ? { conceptHead } : {}),
                ...(textTypeHead ? { textTypeHead } : {})
            }),
            ...(relevanceHead
                ? {
                      candidateVerifier: createEmbeddingCandidateRelevanceVerifier({
                          head: relevanceHead,
                          embedder,
                          fingerprint: component.files.find(({ role }) => role === 'relevance-head')?.sha256 ?? '',
                          encoderSha256: relevanceHead.encoderSha256,
                          vocabularySha256: relevanceHead.tokenizerSha256,
                          embeddingDimension: head.dim
                      })
                  }
                : {}),
            dispose: async (): Promise<void> => {
                await embedder.dispose();
            }
        };
    } catch (error) {
        await Promise.allSettled([embedder.dispose()]);
        throw error;
    }
}

/**
 * Load the SFT component: validate its config and tokenizer, then build the row generator on a causal session.
 *
 * @param component the SFT component
 * @param files the component's verified files by role
 * @param runtime the installed native runtime
 * @param completionStore where model answers are kept
 * @returns the row generator and its release
 */
async function loadSftComponent(
    component: PackagedModelComponent,
    files: ReadonlyMap<string, string>,
    runtime: LearnedRuntimeModule,
    completionStore: SftCompletionStore
): Promise<LoadedLearnedComponent<SftGenerator>> {
    const configuration = parseSftConfiguration(
        JSON.parse(await readFile(requiredFile(files, 'generation-config'), 'utf8'))
    );
    if (configuration.hiddenSize % configuration.numAttentionHeads !== 0) {
        throw new TypeError('SFT hidden size must be divisible by its attention-head count');
    }
    const tokenizer = createSmolLm2Tokenizer(JSON.parse(await readFile(requiredFile(files, 'tokenizer'), 'utf8')));
    const backend = createCausalOnnxBackend(await import(runtime.package), 'verified native runtime');
    const session = await createCausalOnnxSession({
        modelPath: requiredFile(files, 'model'),
        config: {
            numLayers: configuration.numHiddenLayers,
            numKeyValueHeads: configuration.numKeyValueHeads,
            headDimension: configuration.hiddenSize / configuration.numAttentionHeads
        },
        backend
    });
    let sft: SftGenerator;
    try {
        sft = createRowGenerator({
            fingerprint: component.fingerprint,
            textGenerator: createCausalTextGenerator({ tokenizer, session }),
            sampling: configuration.samplingOptions,
            promptTemplate: configuration.promptTemplate,
            separators: configuration.jsonSeparators,
            completionStore
        });
    } catch (error) {
        // Release the native causal session when the generator cannot be built.
        await session.dispose?.();
        throw error;
    }
    return { value: sft, dispose: () => sft.dispose?.() };
}

/**
 * The packaged component loaders.
 *
 * @param contract the classifier contract
 * @param completionStore where SFT model answers are kept; the process-wide in-memory store by default
 * @returns the classifier and SFT loaders
 */
function defaultFactories(
    contract: EmbeddingSemanticClassifierContract = {},
    completionStore: SftCompletionStore = processCompletionStore()
): LearnedComponentFactories {
    return {
        classifier: (component, files, runtime) => loadClassifierComponent(component, files, runtime, contract),
        sft: (component, files, runtime) => loadSftComponent(component, files, runtime, completionStore)
    };
}

/** The learned components loaded so far. */
interface LoadedLearnedRuntime {
    classifier?: SemanticClassifier;
    sft?: SftGenerator;
    candidateVerifier?: SftCandidateRelevanceVerifier;
}

/**
 * The diagnostic of a component that is unavailable, so the lower tiers stand in for it.
 *
 * @param component the component
 * @param cause message of the error that stopped it from loading, if one was raised
 * @returns the diagnostic
 */
function componentUnavailable(component: PackagedModelComponent, cause?: string): LearnedRuntimeDiagnostic {
    return {
        code: component.kind === 'classifier' ? 'CLASSIFIER_RUNTIME_UNAVAILABLE' : 'SFT_RUNTIME_UNAVAILABLE',
        componentId: component.id,
        message: `The ${component.kind} runtime is unavailable; lower tiers remain active.`,
        ...(cause === undefined ? {} : { cause })
    };
}

/**
 * Load one component with its factory into the runtime, keeping its disposer.
 *
 * @param factories the component factories
 * @param component the component
 * @param files the component's verified files by role
 * @param selectedRuntime the installed ONNX runtime the component runs on
 * @param target receives the loaded component and its disposer
 * @param target.runtime the learned components loaded so far
 * @param target.disposers disposers of the loaded components
 */
async function loadComponent(
    factories: LearnedComponentFactories,
    component: PackagedModelComponent,
    files: ReadonlyMap<string, string>,
    selectedRuntime: LearnedRuntimeModule,
    target: { runtime: LoadedLearnedRuntime; disposers: Array<() => Promise<void> | void> }
): Promise<void> {
    if (component.kind === 'classifier') {
        const loaded = await factories.classifier(component, files, selectedRuntime);
        target.runtime.classifier = loaded.value;
        target.runtime.candidateVerifier = loaded.candidateVerifier;
        if (loaded.dispose) {
            target.disposers.push(loaded.dispose);
        }
    } else {
        const loaded = await factories.sft(component, files, selectedRuntime);
        target.runtime.sft = loaded.value;
        if (loaded.dispose) {
            target.disposers.push(loaded.dispose);
        }
    }
}

/**
 * Build independently degradable classifier and SFT runtimes from verified package-local artifacts.
 *
 * @param manifest verified package model manifest
 * @param cache verified artifacts of the package
 * @param factories component loaders; the native ONNX loaders when absent
 * @param classifierContract serialization contract the classifier head is validated against
 * @param options runtime options
 * @param options.completionStore keeps model answers; the process-wide in-memory store when absent
 * @returns the runtime with a diagnostic for each component that failed to load, and a disposer
 */
export async function createLearnedRuntime(
    manifest: PackagedModelManifest,
    cache: VerifiedModelArtifacts,
    factories?: LearnedComponentFactories,
    classifierContract?: EmbeddingSemanticClassifierContract,
    options: Readonly<{ completionStore?: SftCompletionStore }> = {}
): Promise<LearnedRuntimeHandle> {
    const componentFactories = factories ?? defaultFactories(classifierContract, options.completionStore);
    if (!cache.ready && cache.files.size === 0) {
        return Object.freeze({
            runtime: Object.freeze({}),
            diagnostics: Object.freeze([
                Object.freeze({
                    code: 'MODEL_CACHE_UNAVAILABLE' as const,
                    message: 'The learned-model cache is incomplete or failed verification.'
                })
            ]),
            dispose: (): Promise<void> => Promise.resolve()
        });
    }

    const runtime: LoadedLearnedRuntime = {};
    const diagnostics: LearnedRuntimeDiagnostic[] = [];
    const disposers: Array<() => Promise<void> | void> = [];
    let installed: InstalledRuntime | undefined;
    for (const component of manifest.components) {
        const files = cache.files.get(component.id);
        if (!files) {
            diagnostics.push(componentUnavailable(component));
            continue;
        }
        try {
            installed ??= readInstalledRuntime(manifest.runtime);
            const selectedRuntime = installedRuntimeModule(manifest.runtime, installed, component);
            // Sequential: components load one at a time.
            await loadComponent(componentFactories, component, files, selectedRuntime, { runtime, disposers }); // NOSONAR
        } catch (error) {
            diagnostics.push(componentUnavailable(component, errorMessage(error)));
        }
    }
    return Object.freeze({
        runtime: Object.freeze(runtime),
        diagnostics: Object.freeze(diagnostics.map((diagnostic) => Object.freeze(diagnostic))),
        dispose: async () => {
            await Promise.allSettled(disposers.map(async (dispose) => dispose()));
        }
    });
}
