#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, isAbsolute, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { assertPublicModelMetadata, expectedManifestIdentity } from './build-model-manifest.mjs';
import { appendEvidenceProblems } from './append-checks.mjs';
import { buildFingerprint, realismEvidenceProblems } from './realism-evidence.mjs';

const MAXIMUM_PACKED_BYTES = 350 * 1024 * 1024;
const REQUIRED = new Set([
    'package.json',
    'dist/public.js',
    'dist/cli.js',
    'dist/translations/mock-data-generator.i18n.json',
    'resources/models/manifest.json',
    'resources/models/classifier/encoder.onnx',
    'resources/models/classifier/head.json',
    'resources/models/classifier/concept-head.json',
    'resources/models/classifier/relevance-head.json',
    'resources/models/classifier/text-type-head.json',
    'resources/models/classifier/vocab.txt',
    'resources/models/sft/model.onnx',
    'resources/models/sft/tokenizer.json',
    'resources/models/sft/generation-config.json',
    'resources/banks/value-banks.v2.json',
    'resources/rules/semantic-rules.v1.json',
    'resources/rules/role-registry.v1.json'
]);
const DEVELOPER_PATH = /\/(?:Users|home)\/[A-Za-z0-9._-]+\//u;

function archiveEntries(archive) {
    const names = execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' }).trim().split('\n');
    const verbose = execFileSync('tar', ['-tvzf', archive], { encoding: 'utf8' }).trim().split('\n');
    if (names.length !== verbose.length) {
        throw new Error('MockGen archive entry list is inconsistent');
    }
    return names.map((name, index) => {
        const segments = name.split('/');
        if (
            segments[0] !== 'package' ||
            segments.slice(1).some((segment) => !segment || segment === '.' || segment === '..') ||
            !verbose[index].startsWith('-')
        ) {
            throw new Error(`Unsafe MockGen archive entry: ${name}`);
        }
        return segments.slice(1).join('/');
    });
}

const temporary = mkdtempSync(join(tmpdir(), 'mockgen-package-'));
try {
    const { values } = parseArgs({
        options: { archive: { type: 'string' }, release: { type: 'boolean' } }
    });
    const packedName = values.archive
        ? resolve(values.archive)
        : execFileSync('pnpm', ['pack', '--pack-destination', temporary], {
              cwd: process.cwd(),
              encoding: 'utf8',
              stdio: ['ignore', 'pipe', 'pipe']
          })
              .trim()
              .split('\n')
              .at(-1);
    if (!packedName || !packedName.endsWith('.tgz')) {
        throw new Error('pnpm did not report the packed MockGen archive');
    }
    const archive = isAbsolute(packedName) ? packedName : join(temporary, packedName);
    const names = archiveEntries(archive);
    const packed = new Set(names);
    if (packed.size !== names.length || [...REQUIRED].some((name) => !packed.has(name))) {
        throw new Error('MockGen archive has duplicate entries or is missing required runtime/model files');
    }
    for (const name of names) {
        if (name.endsWith('.map')) {
            throw new Error(`MockGen archive contains a source map: ${name}`);
        }
    }
    const bytes = statSync(archive).size;
    if (bytes > MAXIMUM_PACKED_BYTES) {
        throw new Error(`MockGen archive exceeds ${MAXIMUM_PACKED_BYTES} bytes`);
    }
    execFileSync('tar', ['-xzf', archive, '-C', temporary], { stdio: ['ignore', 'pipe', 'pipe'] });
    const packageRoot = join(temporary, 'package');
    // The packed modules import their runtime dependencies (i18next, @sap-ux/logger); resolve them from the
    // installed ones, as an npm install of the archive would.
    symlinkSync(join(process.cwd(), 'node_modules'), join(packageRoot, 'node_modules'), 'dir');
    const manifest = JSON.parse(readFileSync(join(packageRoot, 'resources/models/manifest.json'), 'utf8'));
    const {
        parsePackagedModelManifest,
        assertPackagedClassifierHead,
        assertReleaseClassifier,
        assertReleaseRelevanceHead,
        verifyPackagedModels,
        verifyPackagedDatasets
    } = await import(pathToFileURL(join(packageRoot, 'dist/model/packaged-models.js')).href);
    const parsed = parsePackagedModelManifest(manifest);
    const verified = await verifyPackagedModels(join(packageRoot, 'resources/models'), parsed);
    if (!verified.ready) {
        throw new Error(`MockGen packed model checksum verification failed: ${JSON.stringify(verified.failures)}`);
    }
    const classifier = parsed.components.find((component) => component.kind === 'classifier');
    const classifierHeadPath = classifier && verified.files.get(classifier.id)?.get('classifier-head');
    if (!classifier || !classifierHeadPath) {
        throw new Error('MockGen packed classifier head is missing');
    }
    const classifierHead = JSON.parse(readFileSync(classifierHeadPath, 'utf8'));
    for (const name of names.filter((path) => path.startsWith('resources/') && path.endsWith('.json'))) {
        assertPublicModelMetadata(JSON.parse(readFileSync(join(packageRoot, name), 'utf8')));
    }
    assertPackagedClassifierHead(classifierHead, classifier.contract.inputFormat);
    if (values.release) {
        assertReleaseClassifier(parsed, classifierHead);
        // The release gate checks qualification evidence; the full runtime head contract
        // (serializer, registry, token budget, calibration completeness) is checked here too so a
        // released head cannot fail at its first learned load.
        const [{ assertEmbeddingHead }, fieldContext, roleRegistry] = await Promise.all([
            import(pathToFileURL(join(packageRoot, 'dist/model/embedding-classifier.js')).href),
            import(pathToFileURL(join(packageRoot, 'dist/semantics/field-context.js')).href),
            import(pathToFileURL(join(packageRoot, 'dist/semantics/role-registry.js')).href)
        ]);
        assertEmbeddingHead(classifierHead, {
            fingerprint: classifier.fingerprint,
            embedder: { embed: async () => [] },
            head: classifierHead,
            serializeV3Input: fieldContext.serializeFieldContextV3,
            v3Roles: roleRegistry.packagedRoleRegistry().roles,
            v3RegistryFingerprint: roleRegistry.packagedRoleRegistry().fingerprint,
            v3SerializerFingerprint: fieldContext.FIELD_CONTEXT_SERIALIZER_FINGERPRINT
        });
        const identity = expectedManifestIdentity(manifest);
        const staleComponent = identity.components.some(
            (component) =>
                manifest.components.find((candidate) => candidate.id === component.id)?.fingerprint !==
                component.fingerprint
        );
        if (identity.revision !== manifest.revision || staleComponent) {
            throw new Error(
                'A new release requires a content-derived model manifest; run scripts/build-model-manifest.mjs'
            );
        }
        const relevancePath = verified.files.get(classifier.id)?.get('relevance-head');
        if (!relevancePath) {
            throw new Error('A new release requires a qualified field-to-value relevance head');
        }
        const relevanceHead = JSON.parse(readFileSync(relevancePath, 'utf8'));
        const { assertCandidateRelevanceHead } = await import(
            pathToFileURL(join(packageRoot, 'dist/model/candidate-relevance.js')).href
        );
        assertCandidateRelevanceHead(relevanceHead, {
            encoderSha256: classifierHead.encoderSha256,
            vocabularySha256: classifierHead.tokenizerSha256,
            embeddingDimension: classifierHead.dim
        });
        assertReleaseRelevanceHead(relevanceHead);
        if (manifest.provenance?.reviewStatus !== 'approved') {
            throw new Error('A new release requires approved model provenance');
        }
        // The realism sweep runs on a private corpus outside the repository; its reports are the evidence.
        const reportPaths = (process.env.MOCKGEN_REALISM_REPORTS ?? '').split(delimiter).filter(Boolean);
        const { REALISM_CHECKS_VERSION } = await import(
            pathToFileURL(join(packageRoot, 'dist/quality/realism.js')).href
        );
        const realismProblems = realismEvidenceProblems(
            reportPaths.map((path) => JSON.parse(readFileSync(path, 'utf8'))),
            { build: buildFingerprint(packageRoot), checksVersion: REALISM_CHECKS_VERSION }
        );
        if (realismProblems.length > 0) {
            throw new Error(
                `A new release requires passing realism sweep reports in MOCKGEN_REALISM_REPORTS (run scripts/realism-sweep.mjs --baseline <last release report> --require-hard for each release profile): ${realismProblems.join('; ')}`
            );
        }
        // Rows added next to rows already there (a second "add rows", an app's shipped rows) are checked by the
        // append sweep, on the same private corpus; its reports are the evidence.
        const appendProblems = appendEvidenceProblems(
            (process.env.MOCKGEN_APPEND_REPORTS ?? '')
                .split(delimiter)
                .filter(Boolean)
                .map((path) => JSON.parse(readFileSync(path, 'utf8'))),
            { build: buildFingerprint(packageRoot) }
        );
        if (appendProblems.length > 0) {
            throw new Error(
                `A new release requires a passing append sweep report in MOCKGEN_APPEND_REPORTS (run scripts/append-sweep.mjs on the release corpus, with the apps' shipped data and the last release's report as --baseline): ${appendProblems.join('; ')}`
            );
        }
    }
    const datasetFailures = await verifyPackagedDatasets(packageRoot, parsed);
    if (datasetFailures.length > 0) {
        throw new Error(`MockGen packed dataset checksum verification failed: ${JSON.stringify(datasetFailures)}`);
    }
    const packageJson = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
    if (
        packageJson.name !== '@sap-ux/mock-data-generator' ||
        packageJson.dependencies?.['onnxruntime-node'] !== manifest.runtime.version ||
        packageJson.exports?.['./fe-mockserver']
    ) {
        throw new Error('MockGen package identity, runtime pin or exports are invalid');
    }
    for (const name of names.filter((path) => /\.(?:js|json|md|txt)$/iu.test(path))) {
        const content = readFileSync(join(packageRoot, name), 'utf8');
        if (
            DEVELOPER_PATH.test(content) ||
            [...content.matchAll(/@[a-z0-9._-]+\/mock-data-generator\b/giu)].some(
                ([identity]) => identity !== packageJson.name
            )
        ) {
            throw new Error(`MockGen package contains a developer path or noncanonical package identity: ${name}`);
        }
    }
    process.stdout.write(
        `${JSON.stringify({
            packageName: packageJson.name,
            version: packageJson.version,
            files: names.length,
            bytes,
            modelRevision: parsed.revision,
            modelBytes: parsed.components
                .flatMap((component) => component.files)
                .reduce((sum, file) => sum + file.bytes, 0),
            classifierBytes: parsed.components
                .find((component) => component.kind === 'classifier')
                ?.files.reduce((sum, file) => sum + file.bytes, 0),
            llmBytes: parsed.components
                .find((component) => component.kind === 'sft')
                ?.files.reduce((sum, file) => sum + file.bytes, 0),
            runtime: `${manifest.runtime.package}@${manifest.runtime.version}`,
            modelChecksumsVerified: true,
            publicationRightsApproved: manifest.provenance?.reviewStatus === 'approved'
        })}\n`
    );
} finally {
    rmSync(temporary, { recursive: true, force: true });
}
