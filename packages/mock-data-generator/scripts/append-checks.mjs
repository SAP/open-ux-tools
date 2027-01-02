// Append checks: what must hold when rows are added to rows already there, as the Data Editor does on every
// "add rows" after the first, and on apps that ship their own rows. The append sweep (append-sweep.mjs) runs a
// corpus through chained runs, each next to everything the run before published, and these checks read the runs.
// The release gate (check-package.mjs --release) reads the sweep's report through appendEvidenceProblems.

/** The report kind and version an append report carries; the release gate accepts only this one. */
export const APPEND_REPORT_KIND = 'mockgen-append-sweep';
export const APPEND_CHECKS_VERSION = 5;

/**
 * Rows each chained run of a qualifying sweep adds. Two equal batches show values that repeat the run before; a run of
 * another size moves which generated rows stand in for the rows already there, which equal batches never exercise.
 */
export const APPEND_BATCHES = Object.freeze([10, 10, 7]);

/**
 * Why a list of batch sizes cannot qualify a sweep: fewer than three runs, a size that is not a positive integer, or
 * every run of the same size.
 *
 * @param {ReadonlyArray<number>} batches rows per chained run
 * @returns {string[]} the problems, none for a usable list
 * @example
 * appendBatchProblems([10, 10, 7]); // []
 */
export function appendBatchProblems(batches) {
    const problems = [];
    if (!Array.isArray(batches) || batches.length < 3) {
        problems.push('fewer than three chained runs');
    }
    if (Array.isArray(batches) && batches.some((count) => !Number.isSafeInteger(count) || count <= 0)) {
        problems.push('a batch that is not a positive number of rows');
    }
    if (Array.isArray(batches) && new Set(batches).size < 2) {
        problems.push('every run adds the same number of rows');
    }
    return problems;
}

/** Checks that must find nothing: rows already there, rows lost, and an address outside its record's country. */
export const APPEND_HARD_CHECKS = Object.freeze(['existing-changed', 'rows-lost', 'key-country']);

/**
 * The findings of a candidate report that its baseline (the last release's report on the same corpus) does not have:
 * a soft check may keep the findings it had, but not gain any.
 *
 * @param {ReadonlyArray<object>} candidate the candidate's findings
 * @param {ReadonlyArray<object>} baseline the baseline's findings
 * @returns {object[]} the candidate findings the baseline does not have
 * @example
 * const regressions = appendRegressions(report.findings, baseline.findings);
 */
export function appendRegressions(candidate, baseline) {
    const identity = ({ service, entitySet, column, check, run }) =>
        JSON.stringify([service, entitySet, column ?? null, check, run]);
    const known = new Set(baseline.map(identity));
    return candidate.filter((finding) => !APPEND_HARD_CHECKS.includes(finding.check) && !known.has(identity(finding)));
}

/**
 * The entity sets that published fewer rows in a run than in the baseline's same run: a fix that empties a set (the
 * children of a parent it no longer matches) leaves no finding of its own to compare.
 *
 * @param {ReadonlyArray<{ id: string, setRows?: ReadonlyArray<Record<string, number>> }>} candidate the services of the report checked
 * @param {ReadonlyArray<{ id: string, setRows?: ReadonlyArray<Record<string, number>> }>} baseline the services of the baseline report
 * @returns {Array<{check: 'rows-reduced', service: string, entitySet: string, run: number, detail: string}>} the regressions
 * @example
 * const reduced = appendRowRegressions(report.perService, baseline.perService);
 */
export function appendRowRegressions(candidate, baseline) {
    const baselineRows = new Map(baseline.map(({ id, setRows }) => [id, setRows ?? []]));
    return candidate.flatMap(({ id, setRows }) =>
        (setRows ?? []).flatMap((rows, run) =>
            Object.entries(baselineRows.get(id)?.[run] ?? {})
                .filter(([entitySet, count]) => (rows[entitySet] ?? 0) < count)
                .map(([entitySet, count]) => ({
                    check: 'rows-reduced',
                    service: id,
                    entitySet,
                    run,
                    detail: `${rows[entitySet] ?? 0} rows published, the baseline published ${count}`
                }))
        )
    );
}

/**
 * Split regressions into those a maintainer reviewed and accepted, with the reason, and the rest. An acceptance names
 * the service, entity set, check and run, and the column of a repeat; it must give a reason, which the report keeps.
 * It names one regression, so a later one in the same set stays open.
 *
 * @param {ReadonlyArray<{ check: string, service: string, entitySet: string, column?: string, run: number }>} regressions the regressions
 * @param {unknown} acceptances the parsed acceptance file: an array of `{ service, entitySet, check, column?, run, reason }`
 * @returns {{ accepted: object[], open: object[] }} the accepted regressions, each with its reason, and the others
 * @throws {TypeError} when the acceptances are not such an array, one gives no reason or run, or a repeat no column
 * @example
 * const { accepted, open } = acceptRegressions(regressions, JSON.parse(readFileSync('accepted.json', 'utf8')));
 */
export function acceptRegressions(regressions, acceptances) {
    if (
        !Array.isArray(acceptances) ||
        acceptances.some(
            (entry) =>
                typeof entry?.service !== 'string' ||
                typeof entry.entitySet !== 'string' ||
                typeof entry.check !== 'string' ||
                !Number.isInteger(entry.run) ||
                (entry.check === 'batch-repeated' && typeof entry.column !== 'string') ||
                typeof entry.reason !== 'string' ||
                entry.reason.trim().length === 0
        )
    ) {
        throw new TypeError(
            'Acceptances must be an array of { service, entitySet, check, column (of a repeat), run, reason }'
        );
    }
    const accepted = [];
    const open = [];
    for (const regression of regressions) {
        const entry = acceptances.find(
            ({ service, entitySet, check, column, run }) =>
                service === regression.service &&
                entitySet === regression.entitySet &&
                check === regression.check &&
                (column ?? null) === (regression.column ?? null) &&
                run === regression.run
        );
        if (entry) {
            accepted.push({ ...regression, reason: entry.reason });
        } else {
            open.push(regression);
        }
    }
    return { accepted, open };
}

/**
 * Fewest rows, and fewest distinct values among them, for a column's batch to count as repeated: a column with two
 * values (a flag, a two-value code) repeats its pattern by chance.
 */
const MIN_REPEATED_VALUES = 3;

/** Names of a record's own address country: the free country a key country must agree with. */
const ADDRESS_COUNTRY = /^(?:address)?country(?:code)?$/iu;

/**
 * A value as comparable text; objects compare by content with sorted keys.
 *
 * @param {unknown} value the value
 * @returns {string} the text
 */
function canonical(value) {
    if (Array.isArray(value)) {
        return `[${value.map(canonical).join(',')}]`;
    }
    if (value && typeof value === 'object') {
        return `{${Object.keys(value)
            .sort()
            .map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`)
            .join(',')}}`;
    }
    return JSON.stringify(value ?? null);
}

/**
 * The rows each run added to an entity set: all rows of the first run, then the rows after those of the run before.
 *
 * @param {ReadonlyArray<Record<string, ReadonlyArray<object>>>} runs published rows per entity set, per run
 * @param {string} entitySet the entity set
 * @returns {object[][]} the added rows per run
 */
function addedBatches(runs, entitySet) {
    return runs.map((run, index) =>
        (run[entitySet] ?? []).slice(index === 0 ? 0 : (runs[index - 1][entitySet] ?? []).length)
    );
}

/**
 * The key parts of an entity set that its rows take from a parent: those a relationship maps from the set, and those
 * an inferred relationship to the set maps (the generator may orient it the other way).
 *
 * @param {{ relationships?: ReadonlyArray<{ fromEntitySet: string, toEntitySet: string, provenance?: string, mappings: ReadonlyArray<{ sourceProperty: string, targetProperty: string }> }> }} graph the service schema
 * @param {string} entitySet the entity set
 * @returns {Set<string>} the property names
 */
function parentKeyParts(graph, entitySet) {
    const names = new Set();
    for (const { fromEntitySet, toEntitySet, provenance, mappings } of graph.relationships ?? []) {
        for (const { sourceProperty, targetProperty } of mappings) {
            if (fromEntitySet === entitySet) {
                names.add(sourceProperty);
            }
            if (toEntitySet === entitySet && provenance === 'inferred') {
                names.add(targetProperty);
            }
        }
    }
    return names;
}

/**
 * The key part a column is the text of: the key whose text annotation names the column, or whose name the column
 * extends with a text suffix (`ItemText` of `Item`).
 *
 * @param {{ properties: ReadonlyArray<{ name: string, isKey?: boolean, links?: { text?: string } }> }} entity the entity
 * @param {string} column the column
 * @returns {string | undefined} the key part, if any
 */
function textedKey(entity, column) {
    const keys = entity.properties.filter(({ isKey }) => isKey);
    return (
        keys.find(({ links }) => links?.text === column) ??
        keys.find(({ name }) => new RegExp(`^${name}_?(?:Text|Name|Desc|Description)$`, 'u').test(column))
    )?.name;
}

/**
 * Whether a column is the text of a key part that repeats the batch before, one text per value: a key part numbered
 * per parent (items 10, 20, 30 of each new order) repeats by design, and so does its text.
 *
 * @param {object} entity the entity
 * @param {ReadonlyArray<object>} previous the compared rows of the previous batch
 * @param {ReadonlyArray<object>} current the compared rows of the current batch, as many as of the previous
 * @param {string} column the column
 * @returns {boolean} true when the column is such a text
 */
function followsRepeatedKey(entity, previous, current, column) {
    const key = textedKey(entity, column);
    if (key === undefined) {
        return false;
    }
    if (!previous.every((row, position) => canonical(row[key]) === canonical(current[position][key]))) {
        return false;
    }
    const textOf = new Map();
    return [...previous, ...current].every((row) => {
        const code = canonical(row[key]);
        const text = canonical(row[column]);
        if (textOf.has(code) && textOf.get(code) !== text) {
            return false;
        }
        textOf.set(code, text);
        return true;
    });
}

/**
 * The findings of chained runs over one service. Every run after the first was generated next to all rows the run
 * before it published; the first run may itself have been generated next to rows the app ships.
 *
 * - `existing-changed`: a row that was already there is not published as it was.
 * - `rows-lost`: a run publishes fewer rows of a set than were already there.
 * - `batch-repeated`: a non-key column of the rows a run added holds the same values, in the same order, as the rows
 *   the run before added (at least three rows and three distinct values).
 * - `key-country`: a generated row's address country differs from the record's own key country (a key country
 *   whose other words begin the entity's name), where the location bank knows that country.
 *
 * @param {object} graph schema graph of the service
 * @param {ReadonlyArray<Record<string, ReadonlyArray<object>>>} runs published rows per entity set, per run
 * @param {{ shipped?: Record<string, ReadonlyArray<object>>, knownCountries?: ReadonlySet<string> }} [context] rows
 * the app ships, which the first run must keep, and the countries the location bank knows
 * @returns {Array<{check: string, entitySet: string, run: number, column?: string, detail: string}>} the findings
 * @example
 * const findings = appendFindings(graph, [first, second, third], { knownCountries: new Set(['DE', 'FR']) });
 */
export function appendFindings(graph, runs, context = {}) {
    const findings = [];
    const knownCountries = context.knownCountries ?? new Set();
    const before = [context.shipped ?? {}, ...runs.slice(0, -1)];
    for (const entity of graph.entities.filter(({ containedBy }) => !containedBy)) {
        const set = entity.entitySetName;
        runs.forEach((run, index) => {
            const earlier = before[index][set] ?? [];
            const rows = run[set] ?? [];
            if (rows.length < earlier.length) {
                findings.push({
                    check: 'rows-lost',
                    entitySet: set,
                    run: index,
                    detail: `${rows.length} rows published, ${earlier.length} were there`
                });
            }
            const changed = earlier.findIndex((row, position) => canonical(row) !== canonical(rows[position]));
            if (changed >= 0) {
                findings.push({
                    check: 'existing-changed',
                    entitySet: set,
                    run: index,
                    detail: `row ${changed} was not published as it was`
                });
            }
        });
        // A key part the rows take from a parent repeats when the new rows take the parents the rows before took; a
        // key part of the set's own (a contact person under a bank) repeating would show the earlier rows again.
        const fromParents = parentKeyParts(graph, set);
        const compared = entity.properties.filter(({ isKey, name }) => !isKey || !fromParents.has(name));
        const batches = addedBatches(runs, set);
        const shippedCount = (context.shipped?.[set] ?? []).length;
        // The first run's added rows follow the shipped rows.
        batches[0] = batches[0].slice(shippedCount);
        for (let index = 1; index < batches.length; index++) {
            const previous = batches[index - 1];
            const current = batches[index];
            const count = Math.min(previous.length, current.length);
            if (count < MIN_REPEATED_VALUES) {
                continue;
            }
            for (const property of compared) {
                const previousValues = previous.slice(0, count).map((row) => canonical(row[property.name]));
                const currentValues = current.slice(0, count).map((row) => canonical(row[property.name]));
                if (
                    new Set(previousValues).size >= MIN_REPEATED_VALUES &&
                    previousValues.every((value, position) => value === currentValues[position]) &&
                    !followsRepeatedKey(entity, previous.slice(0, count), current.slice(0, count), property.name)
                ) {
                    findings.push({
                        check: 'batch-repeated',
                        entitySet: set,
                        run: index,
                        column: property.name,
                        detail: `the ${count} added rows repeat the values the run before added`
                    });
                }
            }
        }
        // The record's own country: a key country whose other words name the entity (`OwnerCountry` of an
        // `OwnerAddress`). A key country of another party (the owner a usage row points to) says nothing about
        // where the row's own address lies.
        const entityName = (entity.name ?? set).toLowerCase();
        const keyCountries = entity.properties.filter(({ isKey, name, primitiveType }) => {
            const owner = /^(.+?)country$/iu.exec(name)?.[1]?.toLowerCase();
            return isKey && primitiveType === 'string' && owner !== undefined && entityName.startsWith(owner);
        });
        const addressCountries = entity.properties.filter(
            ({ isKey, name, primitiveType }) => !isKey && primitiveType === 'string' && ADDRESS_COUNTRY.test(name)
        );
        if (keyCountries.length !== 1 || addressCountries.length === 0) {
            continue;
        }
        const [keyCountry] = keyCountries;
        batches.forEach((batch, index) => {
            for (const address of addressCountries) {
                const mismatched = batch.filter((row) => {
                    const key = row[keyCountry.name];
                    const value = row[address.name];
                    return (
                        typeof key === 'string' &&
                        knownCountries.has(key) &&
                        typeof value === 'string' &&
                        value !== '' &&
                        value !== key
                    );
                });
                if (mismatched.length > 0) {
                    findings.push({
                        check: 'key-country',
                        entitySet: set,
                        run: index,
                        column: address.name,
                        detail: `${mismatched.length} added rows lie outside their ${keyCountry.name}`
                    });
                }
            }
        });
    }
    return findings;
}

/**
 * The reasons a set of append reports does not qualify a build for release: a report on this build, with this
 * version of the checks, that generated every service of its corpus at least three times in a row against a
 * baseline on the same corpus, with no service failing, no hard-check finding and no finding its baseline lacks.
 *
 * @param {ReadonlyArray<object>} reports parsed append-report.json files
 * @param {{ build: string }} expected the released build
 * @returns {string[]} the reasons, empty when the reports qualify the build
 * @example
 * const problems = appendEvidenceProblems(reports, { build: buildFingerprint(root) });
 */
export function appendEvidenceProblems(reports, expected) {
    if (reports.length === 0) {
        return ['no append report'];
    }
    const problems = [];
    for (const [index, report] of reports.entries()) {
        const name = `append report ${index + 1}`;
        if (report?.kind !== APPEND_REPORT_KIND || report.checksVersion !== APPEND_CHECKS_VERSION) {
            problems.push(`${name}: not an append report of checks version ${APPEND_CHECKS_VERSION}`);
            continue;
        }
        if (report.build !== expected.build) {
            problems.push(`${name}: made on another build`);
        }
        problems.push(...appendBatchProblems(report.batches).map((problem) => `${name}: ${problem}`));
        const perService = Array.isArray(report.perService) ? report.perService : [];
        if (
            perService.length === 0 ||
            perService.length !== report.services ||
            perService.some(
                (service) => service?.status !== 'ok' || !(service.addedRows > 0) || !Array.isArray(service.setRows)
            )
        ) {
            problems.push(`${name}: not every service generated and added rows`);
        }
        if (
            !report.baseline ||
            report.baseline.corpus !== report.corpus ||
            !/^[a-f0-9]{64}$/u.test(report.corpus ?? '')
        ) {
            problems.push(`${name}: no baseline on the same corpus`);
        }
        const hard = Array.isArray(report.findings)
            ? report.findings.filter(({ check }) => APPEND_HARD_CHECKS.includes(check))
            : undefined;
        if (!hard || hard.length > 0) {
            problems.push(`${name}: ${hard?.length ?? 'unknown'} hard append findings`);
        }
        if (
            report.accepted !== undefined &&
            (!Array.isArray(report.accepted) ||
                report.accepted.some(({ reason }) => typeof reason !== 'string' || reason.trim().length === 0))
        ) {
            problems.push(`${name}: an accepted regression gives no reason`);
        }
        if (!Array.isArray(report.regressions) || report.regressions.length > 0) {
            problems.push(
                `${name}: ${report.regressions?.length ?? 'unknown'} append findings its baseline does not have`
            );
        }
    }
    return problems;
}
