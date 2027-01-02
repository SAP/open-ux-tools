#!/usr/bin/env node

// Append sweep: generate every service of a corpus in chained runs, each next to everything the run before it
// published, as the Data Editor does when "add rows" is used more than once, and check what must hold then
// (append-checks.mjs): rows already there are kept, no set loses rows, added rows do not repeat the rows the run
// before added, and an address lies in the country of its key. A corpus entry may name the data folder its app
// ships; the first run is then generated next to those rows. The report is release evidence: `check:release` reads
// the reports listed in $MOCKGEN_APPEND_REPORTS.
//
// Usage:
//   node scripts/append-sweep.mjs --corpus FILE --out DIR [--batches N,N,N] [--baseline REPORT] [--package ROOT]
//
//   --corpus   JSON array of { id, format: 'edmx'|'csn', path, alias?, data? }; data is a folder of <EntitySet>.json
//              files the app ships. Corpus files list private services and stay outside the repository.
//   --batches  rows each chained run adds, at least three runs and two sizes (default 10,10,7): equal sizes show
//              values that repeat the run before, another size shows rows the stand-ins of supplied rows misplace.
//   --baseline the last release's append report on the same corpus: soft findings it lacks are regressions.
//              Hard checks (rows already there changed, rows lost, an address outside its record's country) must
//              find nothing either way.
//   --package  package root whose dist/ is assessed (default: this package).
//
// Runs use the data editor profile (10 rows, seed 1) with the model off: what is checked is how rows are added,
// which the model does not decide.

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import {
    APPEND_BATCHES,
    APPEND_CHECKS_VERSION,
    APPEND_HARD_CHECKS,
    APPEND_REPORT_KIND,
    appendBatchProblems,
    appendFindings,
    acceptRegressions,
    appendRegressions,
    appendRowRegressions
} from './append-checks.mjs';
import { buildFingerprint } from './realism-evidence.mjs';

const OPTIONS = { seed: 1, sftBudgetMs: 1, sftTimeoutMs: 30_000 };

const { values: args } = parseArgs({
    options: {
        corpus: { type: 'string', default: process.env.MOCKGEN_APPEND_CORPUS },
        out: { type: 'string' },
        batches: { type: 'string', default: APPEND_BATCHES.join(',') },
        baseline: { type: 'string' },
        accept: { type: 'string' },
        package: { type: 'string', default: join(dirname(fileURLToPath(import.meta.url)), '..') }
    }
});
const batches = String(args.batches)
    .split(',')
    .map((count) => Number(count.trim()));
if (!args.corpus || !args.out || appendBatchProblems(batches).length > 0) {
    console.error(
        `Usage: append-sweep.mjs --corpus FILE --out DIR [--batches N,N,N] [--baseline REPORT] [--accept FILE] [--package ROOT]\n${appendBatchProblems(batches).join('\n')}`
    );
    process.exit(2);
}
const runCount = batches.length;

const packageRoot = resolve(args.package);
const distModule = (path) => import(pathToFileURL(join(packageRoot, 'dist', path)).href);
const { parseServiceMetadata } = await distModule('schema/parse-metadata.js');
const { packagedBanks } = await distModule('semantics/bank-store.js');
const api = await distModule('public.js');
const knownCountries = new Set(packagedBanks().locations.map(({ country }) => country));

const corpus = JSON.parse(readFileSync(resolve(args.corpus), 'utf8'));
if (
    !Array.isArray(corpus) ||
    corpus.length === 0 ||
    corpus.some(
        (entry) =>
            typeof entry?.id !== 'string' ||
            !entry.id ||
            !['edmx', 'csn'].includes(entry.format) ||
            !entry.path ||
            (entry.data !== undefined && !existsSync(entry.data))
    ) ||
    new Set(corpus.map(({ id }) => id)).size !== corpus.length
) {
    throw new TypeError(
        `Corpus ${args.corpus} must contain uniquely named services { id, format: 'edmx'|'csn', path, alias?, data? } whose data folders exist`
    );
}
const out = resolve(args.out);
mkdirSync(out, { recursive: true });

/**
 * The service identity a corpus service is generated under: its OData version is the one its EDMX declares.
 *
 * @param {{id: string, format: string, alias?: string}} service corpus entry
 * @param {string} content metadata document
 * @returns {{urlPath: string, odataVersion: string, alias?: string}} the service identity
 */
function serviceIdentityOf(service, content) {
    const declared = /<(?:\w+:)?Edmx\b[^>]*\bVersion="(\d)/u.exec(content)?.[1];
    return {
        urlPath: `/${service.id}`,
        odataVersion: service.format === 'csn' || declared === '4' ? '4.0' : '2.0',
        ...(service.alias ? { alias: service.alias } : {})
    };
}

/**
 * The rows an app ships for the requested sets: each <EntitySet>.json file of its data folder holding an array.
 *
 * @param {string | undefined} folder the data folder
 * @param {ReadonlySet<string>} sets the requested entity sets
 * @returns {Record<string, object[]>} rows per entity set
 */
function shippedRows(folder, sets) {
    if (!folder) {
        return {};
    }
    return Object.fromEntries(
        readdirSync(folder)
            .filter((file) => file.endsWith('.json') && sets.has(basename(file, '.json')))
            .map((file) => [basename(file, '.json'), JSON.parse(readFileSync(join(folder, file), 'utf8'))])
            .filter(([, rows]) => Array.isArray(rows) && rows.length > 0)
    );
}

/**
 * The existing data of a request: every set's rows, as JSON files the caller owns.
 *
 * @param {Record<string, object[]>} rows rows per entity set
 * @returns {Record<string, object>} existing data per entity set
 */
function existingDataOf(rows) {
    return Object.fromEntries(
        Object.entries(rows).map(([name, setRows]) => [
            name,
            { contributor: { present: false }, initialRows: { source: 'json', present: true, rows: setRows } }
        ])
    );
}

const generator = await api.createMockDataGenerator({ executionMode: 'data-editor' });
const perService = [];
const findings = [];
const corpusEntries = [];
try {
    for (const service of corpus) {
        try {
            const content = readFileSync(service.path, 'utf8');
            const identity = serviceIdentityOf(service, content);
            const graph = parseServiceMetadata({ format: service.format, content }, identity);
            const sets = graph.entities
                .filter(({ containedBy }) => !containedBy)
                .map(({ entitySetName }) => entitySetName);
            const shipped = shippedRows(service.data, new Set(sets));
            corpusEntries.push(
                JSON.stringify([
                    service.id,
                    service.format,
                    service.alias,
                    createHash('sha256').update(content).digest('hex'),
                    Object.keys(shipped).length
                ])
            );
            const runs = [];
            let existing = shipped;
            for (let run = 0; run < runCount; run++) {
                const result = await generator.generateService(
                    {
                        metadata: { format: service.format, content },
                        service: identity,
                        targets: sets.map((name) => ({ name, kind: 'entity-set' })),
                        existingData: existingDataOf(existing)
                    },
                    { mode: 'auto', ...OPTIONS, rowsPerEntity: batches[run] }
                );
                runs.push(result.resources);
                existing = Object.fromEntries(sets.map((name) => [name, [...(result.resources[name] ?? [])]]));
            }
            const serviceFindings = appendFindings(graph, runs, { shipped, knownCountries });
            const rowsOf = (run) => sets.reduce((count, name) => count + (run[name]?.length ?? 0), 0);
            perService.push({
                id: service.id,
                status: 'ok',
                shippedSets: Object.keys(shipped).length,
                rowsPerRun: runs.map(rowsOf),
                addedRows: rowsOf(runs.at(-1)) - rowsOf(runs.at(-2)),
                setRows: runs.map((run) => Object.fromEntries(sets.map((name) => [name, run[name]?.length ?? 0]))),
                findings: serviceFindings.length
            });
            findings.push(...serviceFindings.map((finding) => ({ service: service.id, ...finding })));
        } catch (error) {
            perService.push({ id: service.id, status: 'error', error: String(error?.message ?? error) });
        }
        const last = perService.at(-1);
        process.stdout.write(`${service.id} ${last.status}${last.findings ? ` ${last.findings} findings` : ''}\n`);
    }
} finally {
    await generator.dispose?.();
}

const errors = perService.filter(({ status }) => status !== 'ok').length;
const corpusHash = createHash('sha256').update(corpusEntries.sort().join('\n')).digest('hex');
let baseline;
let regressions = [];
let accepted = [];
if (args.baseline) {
    const previous = JSON.parse(readFileSync(resolve(args.baseline), 'utf8'));
    if (
        previous.kind !== APPEND_REPORT_KIND ||
        previous.checksVersion !== APPEND_CHECKS_VERSION ||
        previous.corpus !== corpusHash ||
        JSON.stringify(previous.batches) !== JSON.stringify(batches)
    ) {
        throw new Error(
            `Baseline ${args.baseline} must be an append report of checks version ${APPEND_CHECKS_VERSION} on the same corpus and batches (${batches}); run this sweep with --package on the baseline package first`
        );
    }
    baseline = { packageVersion: previous.packageVersion, build: previous.build, corpus: previous.corpus };
    regressions = [
        ...appendRegressions(findings, previous.findings),
        ...appendRowRegressions(perService, previous.perService ?? [])
    ];
    if (args.accept) {
        ({ accepted, open: regressions } = acceptRegressions(
            regressions,
            JSON.parse(readFileSync(resolve(args.accept), 'utf8'))
        ));
    }
}
const hardFindings = findings.filter(({ check }) => APPEND_HARD_CHECKS.includes(check));
const report = {
    kind: APPEND_REPORT_KIND,
    checksVersion: APPEND_CHECKS_VERSION,
    packageVersion: JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8')).version,
    build: buildFingerprint(packageRoot),
    corpus: corpusHash,
    ...(baseline ? { baseline } : {}),
    runs: runCount,
    batches,
    services: perService.length,
    errors,
    perService,
    findings,
    regressions,
    accepted
};
writeFileSync(join(out, 'append-report.json'), `${JSON.stringify(report, null, 2)}\n`);
const byCheck = Object.entries(
    findings.reduce((counts, { check }) => ({ ...counts, [check]: (counts[check] ?? 0) + 1 }), {})
);
console.log(
    `${perService.length} services, ${errors} errors, ${hardFindings.length} hard findings, ${regressions.length} regressions against the baseline (${accepted.length} more accepted), ${findings.length} findings${
        byCheck.length > 0 ? ` (${byCheck.map(([check, count]) => `${check} ${count}`).join(', ')})` : ''
    }.`
);
for (const { check, service, entitySet, column, run, reason } of accepted) {
    console.log(`  accepted ${check} ${service} ${entitySet}${column ? `.${column}` : ''} run ${run}: ${reason}`);
}
for (const finding of [...hardFindings, ...regressions].slice(0, 60)) {
    console.log(
        `  ${finding.check} ${finding.service} ${finding.entitySet}${finding.column ? `.${finding.column}` : ''} run ${finding.run}: ${finding.detail}`
    );
}
process.exitCode = errors > 0 || hardFindings.length > 0 || regressions.length > 0 || !baseline ? 1 : 0;
