#!/usr/bin/env node
/**
 * Last step of the text-type head: package the trained layers, and write the banks of the authored types into a copy of
 * the value-bank store. The encoder contract is copied from the role head, and the runtime parser checks the head
 * against the new store before anything is written. Every other bank of the store stays as it is.
 */
import { log, numberFlag, parseCli, readJson, runCli, writeJson } from '../common/io.mjs';
import { conceptValueBank, parseTextTypeHead, parseValueBankStore } from '../common/runtime.mjs';
import { textTypeBanks, textTypeHead } from './text-types.mjs';

await runCli('build-text-type-head', async () => {
    const args = parseCli(
        {
            'types': { required: true },
            'trained': { required: true },
            'classifier-head': { required: true },
            'value-banks': { required: true },
            'output-head': { required: true },
            'output-value-banks': { required: true },
            'certainty': { default: '0.75' }
        },
        'Usage: build-text-type-head.mjs --types text-types.json --trained mlp.json --classifier-head head.json --value-banks value-banks.v2.json --output-head text-type-head.json --output-value-banks value-banks.v2.json [--certainty 0.75]'
    );
    const { dim, encoderSha256, tokenizerSha256, serializerFingerprint } = await readJson(args['classifier-head']);
    const contract = { dim, encoderSha256, tokenizerSha256, serializerFingerprint };
    const source = await readJson(args.types);
    const head = textTypeHead(await readJson(args.trained), source, contract, numberFlag(args.certainty, 'certainty'));
    const base = await readJson(args['value-banks']);
    const store = { ...base, banks: { ...base.banks, ...textTypeBanks(source) } };
    const parsedStore = parseValueBankStore(store);
    parseTextTypeHead(head, contract, (id) => conceptValueBank(parsedStore, id));
    await writeJson(args['output-value-banks'], store, { indent: 4 });
    await writeJson(args['output-head'], head);
    log('INFO', 'build-text-type-head.done', {
        types: source.types.length,
        banks: Object.keys(store.banks).length - Object.keys(base.banks).length
    });
});
