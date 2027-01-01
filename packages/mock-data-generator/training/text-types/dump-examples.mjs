#!/usr/bin/env node
/**
 * Step 1 of the text-type head: expand the authored types of `text-types.json` into synthetic field contexts, embed
 * them with the runtime encoder and write the embeddings and ids `role-head/train_mlp_head.py` reads.
 */
import { log, numberFlag, parseCli, readJson, runCli, writeJson, writeJsonl } from '../common/io.mjs';
import { embedAll, openEncoder, serializeFieldContextV3 } from '../common/runtime.mjs';
import {
    CODE,
    NO_TYPE,
    examplesOfCodes,
    examplesOfRoleKind,
    examplesOfType,
    examplesWithoutType
} from './text-types.mjs';

await runCli('dump-examples', async () => {
    const args = parseCli(
        {
            'types': { required: true },
            'encoder': { required: true },
            'vocabulary': { required: true },
            'encoder-sha256': { required: true },
            'output': { required: true },
            'output-ids': { required: true },
            'examples': { default: '240' }
        },
        'Usage: dump-examples.mjs --types text-types.json --encoder encoder.onnx --vocabulary vocab.txt --encoder-sha256 SHA --output embeddings.jsonl --output-ids train-ids.json [--examples 240]'
    );
    const count = numberFlag(args.examples, 'examples');
    if (!Number.isInteger(count) || count < 1) {
        throw new TypeError('--examples must be a positive integer');
    }
    const source = await readJson(args.types);
    // A text two types would share teaches neither, so the first type keeps it.
    const labelByText = new Map();
    for (const { label, contexts } of [
        ...source.types.map((type) => ({ label: type.id, contexts: examplesOfType(source, type, count) })),
        ...source.roleKinds.map((kind) => ({
            label: `role:${kind.role}`,
            contexts: examplesOfRoleKind(source, kind, count)
        })),
        { label: CODE, contexts: examplesOfCodes(source, count) },
        { label: NO_TYPE, contexts: examplesWithoutType(source, count) }
    ]) {
        for (const context of contexts) {
            const text = serializeFieldContextV3(context);
            if (!labelByText.has(text)) {
                labelByText.set(text, label);
            }
        }
    }
    const texts = [...labelByText.keys()];
    const embedder = await openEncoder({
        encoder: args.encoder,
        vocabulary: args.vocabulary,
        encoderSha256: args['encoder-sha256']
    });
    try {
        const vectors = await embedAll(embedder, texts);
        const rows = texts.map((text, index) => ({
            id: `text-type-${index}`,
            label: labelByText.get(text),
            v: Array.from(vectors[index], (value) => Number(value.toFixed(6)))
        }));
        await writeJsonl(args.output, rows);
        await writeJson(
            args['output-ids'],
            rows.map(({ id }) => id)
        );
        log('INFO', 'dump-examples.done', { types: source.types.length, examples: rows.length });
    } finally {
        await embedder.dispose();
    }
});
