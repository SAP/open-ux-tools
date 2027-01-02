#!/usr/bin/env node
/**
 * Regenerate resources/models/manifest.json from the artifacts on disk.
 *
 * Every file's bytes and sha256 are recomputed, component fingerprints and the manifest revision
 * are derived from content, the classifier contract follows head.json, and the optional
 * relevance head is declared when present. The manifest declares exactly the data resources of
 * RESOURCE_DATASETS: the value-bank store (resources/banks/value-banks.v2.json), the semantic rule
 * store (resources/rules/semantic-rules.v1.json) and the role registry
 * (resources/rules/role-registry.v1.json); every concept of the concept head must have its bank
 * in the value-bank store. provenance.reviewStatus is only set to 'approved' when an explicit review record
 * is supplied, and an approval is kept only while the content revision it reviewed is unchanged.
 *
 * Usage: node scripts/build-model-manifest.mjs [--resources resources/models] [--review-status approved --review-record FILE] [--check]
 */
import { createHash } from 'node:crypto';
import { readFile, realpath, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Order entries by role name in code-point order, so the manifest bytes do not depend on the host locale.
 *
 * @param {{ role: string }} left first entry
 * @param {{ role: string }} right second entry
 * @returns {number} sort order
 */
function compareRoles(left, right) {
    if (left.role < right.role) {
        return -1;
    }
    return left.role > right.role ? 1 : 0;
}

const RELEVANCE_HEAD_PATH = 'classifier/relevance-head.json';
const CONCEPT_HEAD_PATH = 'classifier/concept-head.json';
const TEXT_TYPE_HEAD_PATH = 'classifier/text-type-head.json';
/**
 * The data resources of the package, the one place that declares them to the manifest; their bytes
 * and digests are filled in from disk. The runtime loaders (src/semantics/bank-store.ts,
 * src/semantics/rule-store.ts and src/semantics/role-registry.ts) read the same paths, which a unit test
 * keeps in step.
 */
export const VALUE_BANK_STORE_DATASET = Object.freeze({
    id: 'mockgen-value-banks',
    version: '2',
    path: 'resources/banks/value-banks.v2.json',
    license: 'Apache-2.0',
    provenance: 'package-authored synthetic examples and concept banks of the packaged classifier'
});
export const SEMANTIC_RULE_STORE_DATASET = Object.freeze({
    id: 'mockgen-semantic-rules',
    version: '1',
    path: 'resources/rules/semantic-rules.v1.json',
    license: 'Apache-2.0',
    provenance: 'package-authored naming rules, SAP naming vocabulary and ABAP Dictionary data-element roles'
});
export const ROLE_REGISTRY_DATASET = Object.freeze({
    id: 'mockgen-role-registry',
    version: '1',
    path: 'resources/rules/role-registry.v1.json',
    license: 'Apache-2.0',
    provenance: 'package-authored semantic role definitions; the classifier head pins their canonical fingerprint'
});
export const RESOURCE_DATASETS = Object.freeze([
    VALUE_BANK_STORE_DATASET,
    SEMANTIC_RULE_STORE_DATASET,
    ROLE_REGISTRY_DATASET
]);
const RESOURCE_NAMES = new Map([
    [VALUE_BANK_STORE_DATASET.id, 'value-bank store'],
    [SEMANTIC_RULE_STORE_DATASET.id, 'semantic rule store'],
    [ROLE_REGISTRY_DATASET.id, 'role registry']
]);

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const canonicalJson = (value) => JSON.stringify(sortKeys(value));
function sortKeys(value) {
    if (Array.isArray(value)) return value.map(sortKeys);
    if (value && typeof value === 'object')
        return Object.fromEntries(
            Object.keys(value)
                .sort()
                .map((key) => [key, sortKeys(value[key])])
        );
    return value;
}

/** Labels of a text-type head for fields without a bank: codes of no known kind, no fitting type, kinds a role writes. */
const LABELS_WITHOUT_BANK = /^(?:code|unknown|role:.*)$/u;

/**
 * Fail unless every concept of a concept head, or every type of a text-type head, has its value bank in the store.
 *
 * @param {object} head parsed head
 * @param {object} store parsed value-bank store
 */
export function assertConceptBanks(head, store) {
    const missing = [
        ...(head.concepts ?? []).map((concept) => concept.id),
        ...(head.labels ?? []).filter((label) => !LABELS_WITHOUT_BANK.test(label))
    ].filter((id) => store.banks?.[`concept:${id}`]?.kind !== 'concept');
    if (missing.length > 0) {
        throw new Error(`concept head concepts without a value bank: ${missing.slice(0, 10).join(', ')}`);
    }
}

const RECORD_FIELDS = new Set([
    'trainIds',
    'calibrationIds',
    'trainGroups',
    'calibrationGroups',
    'trainFamilies',
    'calibrationFamilies',
    'sealedIds'
]);

/** Reject training records that have no place in a public runtime artifact. */
export function assertPublicModelMetadata(value) {
    if (Array.isArray(value)) {
        value.forEach(assertPublicModelMetadata);
    } else if (value && typeof value === 'object') {
        for (const [key, child] of Object.entries(value)) {
            if (RECORD_FIELDS.has(key)) {
                throw new Error('Public model artifacts must not contain training or evaluation record identifiers');
            }
            assertPublicModelMetadata(child);
        }
    }
}

/**
 * Compute the content-derived manifest from a template manifest.
 *
 * @param {object} template current manifest
 * @param {(path: string) => Promise<{ bytes: number, sha256: string } | undefined>} describe file describer
 * @param {object} head parsed classifier head
 * @returns {Promise<object>} regenerated manifest
 */
export async function buildModelManifest(template, describe, head) {
    assertPublicModelMetadata(head);
    const manifest = structuredClone(template);
    for (const component of manifest.components) {
        const files = [];
        for (const file of component.files) {
            const described = await describe(file.path);
            if (!described) throw new Error(`declared model artifact is missing: ${file.path}`);
            files.push({ ...file, bytes: described.bytes, sha256: described.sha256 });
        }
        if (component.kind === 'classifier') {
            for (const [role, path] of [
                ['relevance-head', RELEVANCE_HEAD_PATH],
                ['concept-head', CONCEPT_HEAD_PATH],
                ['text-type-head', TEXT_TYPE_HEAD_PATH]
            ]) {
                const present = await describe(path);
                const declared = files.find((file) => file.role === role);
                if (present && !declared) files.push({ role, path, bytes: present.bytes, sha256: present.sha256 });
                if (!present && declared) throw new Error(`${role} is declared but the file is missing`);
            }
            if (head.inputFormat !== 'v3') throw new Error('the classifier head must use the v3 input format');
            component.contract = { ...component.contract, inputFormat: head.inputFormat };
            const encoder = files.find((file) => file.role === 'encoder');
            const vocabulary = files.find((file) => file.role === 'vocabulary');
            if (head.encoderSha256 !== encoder?.sha256 || head.tokenizerSha256 !== vocabulary?.sha256) {
                throw new Error('v3 head encoder/vocabulary fingerprints do not match the packaged artifacts');
            }
        }
        component.files = files;
        component.fingerprint = sha256(
            [...files]
                .sort(compareRoles)
                .map((file) => `${file.role}\0${file.path}\0${file.sha256}\n`)
                .join('')
        );
    }
    manifest.datasets = [];
    for (const dataset of RESOURCE_DATASETS) {
        const described = await describe(join('..', '..', dataset.path));
        if (!described) throw new Error(`the ${RESOURCE_NAMES.get(dataset.id)} is missing: ${dataset.path}`);
        manifest.datasets.push({ ...dataset, bytes: described.bytes, sha256: described.sha256 });
    }
    manifest.revision = sha256(
        canonicalJson({
            bundleId: manifest.bundleId,
            runtime: manifest.runtime,
            components: manifest.components.map((component) => ({
                id: component.id,
                fingerprint: component.fingerprint
            })),
            datasets: manifest.datasets.map((dataset) => ({ id: dataset.id, sha256: dataset.sha256 }))
        })
    );
    return manifest;
}

/** The options that take a value. */
const VALUE_OPTIONS = new Set(['--resources', '--review-status', '--review-record']);

/**
 * Parse the command-line options.
 *
 * @param {ReadonlyArray<string>} args arguments after the script path
 * @returns {{ resources: string, reviewStatus: string | undefined, reviewRecord: string | undefined, checkOnly: boolean }} options
 */
export function parseManifestArguments(args) {
    // An unknown or misspelt option is refused: the script would otherwise rewrite the manifest it was meant to check.
    for (let index = 0; index < args.length; index += 1) {
        if (VALUE_OPTIONS.has(args[index])) {
            index += 1;
        } else if (args[index] !== '--check') {
            throw new Error(`Unknown argument ${args[index]}`);
        }
    }
    const value = (name) => {
        const index = args.indexOf(name);
        if (index < 0) return undefined;
        const option = args[index + 1];
        if (option === undefined || option.startsWith('--')) throw new Error(`${name} requires a value`);
        return option;
    };
    const reviewStatus = value('--review-status');
    const reviewRecord = value('--review-record');
    if (reviewStatus !== undefined && (reviewStatus !== 'approved' || reviewRecord === undefined)) {
        throw new Error('--review-status approved requires --review-record FILE');
    }
    if (reviewRecord !== undefined && reviewStatus === undefined) {
        throw new Error('--review-record requires --review-status approved');
    }
    return {
        resources: resolve(value('--resources') ?? 'resources/models'),
        reviewStatus,
        reviewRecord,
        checkOnly: args.includes('--check')
    };
}

/**
 * Derive the provenance of a regenerated manifest. An explicit review approves it; otherwise an existing
 * approval is kept while the content revision is unchanged and withdrawn when the content changed.
 *
 * @param {object | undefined} provenance provenance of the current manifest
 * @param {string | undefined} previousRevision revision of the current manifest
 * @param {string} revision revision of the regenerated manifest
 * @param {{ recordSha256: string } | undefined} review explicit review of the regenerated manifest
 * @returns {object} provenance of the regenerated manifest
 */
export function buildProvenance(provenance, previousRevision, revision, review) {
    const { reviewRecordSha256: _record, ...rest } = provenance ?? {};
    if (review) {
        return { ...rest, reviewStatus: 'approved', reviewRecordSha256: review.recordSha256 };
    }
    if (provenance?.reviewStatus === 'approved' && previousRevision === revision) {
        return { ...provenance };
    }
    return {
        ...rest,
        reviewStatus:
            provenance?.reviewStatus === 'approved' ? 'development' : (provenance?.reviewStatus ?? 'development')
    };
}

/** Derive the fingerprint and revision expected for a manifest's declared files (no filesystem). */
export function expectedManifestIdentity(manifest) {
    const components = manifest.components.map((component) => ({
        id: component.id,
        fingerprint: sha256(
            [...component.files]
                .sort(compareRoles)
                .map((file) => `${file.role}\0${file.path}\0${file.sha256}\n`)
                .join('')
        )
    }));
    const revision = sha256(
        canonicalJson({
            bundleId: manifest.bundleId,
            runtime: manifest.runtime,
            components,
            datasets: (manifest.datasets ?? []).map((dataset) => ({ id: dataset.id, sha256: dataset.sha256 }))
        })
    );
    return { components, revision };
}

/**
 * Regenerate or check the manifest.
 *
 * @param {ReadonlyArray<string>} args arguments after the script path
 */
async function main(args) {
    const { resources, reviewStatus, reviewRecord, checkOnly } = parseManifestArguments(args);
    const manifestPath = join(resources, 'manifest.json');
    const template = JSON.parse(await readFile(manifestPath, 'utf8'));
    const head = JSON.parse(await readFile(join(resources, 'classifier', 'head.json'), 'utf8'));
    const describe = async (path) => {
        try {
            const absolute = resolve(resources, path);
            const info = await stat(absolute);
            if (!info.isFile()) return undefined;
            return { bytes: info.size, sha256: sha256(await readFile(absolute)) };
        } catch (error) {
            if (error?.code === 'ENOENT') return undefined;
            throw error;
        }
    };
    for (const path of [CONCEPT_HEAD_PATH, TEXT_TYPE_HEAD_PATH]) {
        try {
            const bankHead = JSON.parse(await readFile(join(resources, path), 'utf8'));
            const store = JSON.parse(
                await readFile(resolve(resources, '..', '..', VALUE_BANK_STORE_DATASET.path), 'utf8')
            );
            assertConceptBanks(bankHead, store);
        } catch (error) {
            if (error?.code !== 'ENOENT') throw error;
        }
    }
    const manifest = await buildModelManifest(template, describe, head);
    const review =
        reviewStatus === undefined ? undefined : { recordSha256: sha256(await readFile(resolve(reviewRecord))) };
    manifest.provenance = buildProvenance(template.provenance, template.revision, manifest.revision, review);
    const serialized = `${JSON.stringify(manifest, null, 4)}\n`;
    if (checkOnly) {
        const current = await readFile(manifestPath, 'utf8');
        const same = current === serialized;
        process.stdout.write(`${JSON.stringify({ upToDate: same, revision: manifest.revision })}\n`);
        process.exitCode = same ? 0 : 1;
        return;
    }
    await writeFile(manifestPath, serialized, 'utf8');
    process.stdout.write(
        `${JSON.stringify({ revision: manifest.revision, components: manifest.components.map((component) => ({ id: component.id, fingerprint: component.fingerprint, inputFormat: component.contract?.inputFormat, files: component.files.map((file) => file.role) })), reviewStatus: manifest.provenance.reviewStatus })}\n`
    );
}

const modulePath = fileURLToPath(import.meta.url);
if (
    process.argv[1] &&
    (resolve(process.argv[1]) === modulePath || (await realpath(process.argv[1]).catch(() => undefined)) === modulePath)
) {
    await main(process.argv.slice(2));
}
