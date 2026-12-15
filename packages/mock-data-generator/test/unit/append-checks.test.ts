import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const scriptUrl = pathToFileURL(resolve(process.cwd(), 'scripts', 'append-checks.mjs')).href;

type Rows = Record<string, ReadonlyArray<Record<string, unknown>>>;
interface Finding {
    check: string;
    entitySet: string;
    run: number;
    column?: string;
}
interface AppendChecks {
    APPEND_REPORT_KIND: string;
    APPEND_CHECKS_VERSION: number;
    appendFindings(
        graph: unknown,
        runs: ReadonlyArray<Rows>,
        context?: { shipped?: Rows; knownCountries?: ReadonlySet<string> }
    ): Finding[];
    appendEvidenceProblems(reports: ReadonlyArray<Record<string, unknown>>, expected: { build: string }): string[];
    appendRegressions(candidate: ReadonlyArray<Finding>, baseline: ReadonlyArray<Finding>): Finding[];
    appendRowRegressions(
        candidate: ReadonlyArray<{ id: string; setRows?: ReadonlyArray<Record<string, number>> }>,
        baseline: ReadonlyArray<{ id: string; setRows?: ReadonlyArray<Record<string, number>> }>
    ): Array<Finding & { service: string }>;
    acceptRegressions(
        regressions: ReadonlyArray<Finding & { service: string }>,
        acceptances: unknown
    ): { accepted: Array<Finding & { reason: string }>; open: Finding[] };
}

const checks = (await import(scriptUrl)) as AppendChecks;

/** A record keyed by a country and a number, with an address country and a name; names mean nothing. */
const graph = {
    entities: [
        {
            entitySetName: 'Zos',
            properties: [
                { name: 'ZoCountry', isKey: true, primitiveType: 'string' },
                { name: 'ZoId', isKey: true, primitiveType: 'int' },
                { name: 'Country', isKey: false, primitiveType: 'string' },
                { name: 'Name', isKey: false, primitiveType: 'string' }
            ]
        }
    ]
};

/**
 * Rows of the record set.
 * @param first the first number
 * @param names the name of each row
 * @param country the key and address country of each row
 * @returns the rows
 */
function rows(first: number, names: ReadonlyArray<string>, country = 'DE'): Array<Record<string, unknown>> {
    return names.map((name, index) => ({ ZoCountry: country, ZoId: first + index, Country: country, Name: name }));
}

describe('append checks', () => {
    it('finds nothing when each run keeps the rows there and adds new values', () => {
        // Given three runs, each adding three rows with names of their own
        const first = rows(1, ['a', 'b', 'c']);
        const second = [...first, ...rows(4, ['d', 'e', 'f'])];
        const third = [...second, ...rows(7, ['g', 'h', 'i'])];

        // When the runs are checked, then nothing is found
        expect(checks.appendFindings(graph, [{ Zos: first }, { Zos: second }, { Zos: third }])).toEqual([]);
    });

    it('finds added rows that repeat the values the run before added', () => {
        // Given a second run whose added rows repeat the first run's names in order
        const first = rows(1, ['a', 'b', 'c']);
        const second = [...first, ...rows(4, ['a', 'b', 'c'])];

        // When the runs are checked
        const findings = checks.appendFindings(graph, [{ Zos: first }, { Zos: second }, { Zos: second }]);

        // Then the repeated column is found, and the key and a constant column are not
        expect(findings).toContainEqual(
            expect.objectContaining({ check: 'batch-repeated', entitySet: 'Zos', run: 1, column: 'Name' })
        );
        expect(findings.filter(({ column }) => column === 'Country')).toEqual([]);
    });

    it('does not count a column with fewer than three values as repeated', () => {
        // Given a two-value column that repeats its pattern
        const first = rows(1, ['a', 'b', 'a']);
        const second = [...first, ...rows(4, ['a', 'b', 'a'])];
        const third = [...second, ...rows(7, ['a', 'b', 'a'])];

        // When the runs are checked, then nothing is found
        expect(checks.appendFindings(graph, [{ Zos: first }, { Zos: second }, { Zos: third }])).toEqual([]);
    });

    it('finds rows already there that changed and sets that lost rows', () => {
        // Given shipped rows the first run changes, and a second run that drops a row
        const shipped = rows(1, ['a', 'b']);
        const first = [{ ...shipped[0], Name: 'changed' }, shipped[1], ...rows(3, ['c', 'd', 'e'])];
        const second = first.slice(0, 4);

        // When the runs are checked
        const findings = checks.appendFindings(graph, [{ Zos: first }, { Zos: second }, { Zos: second }], {
            shipped: { Zos: shipped }
        });

        // Then both are found
        expect(findings).toContainEqual(expect.objectContaining({ check: 'existing-changed', run: 0 }));
        expect(findings).toContainEqual(expect.objectContaining({ check: 'rows-lost', run: 1 }));
    });

    it('finds an added address outside the country of its key, when the location bank knows that country', () => {
        // Given added rows whose address country differs from the key country
        const first = rows(1, ['a', 'b', 'c']).map((row) => ({ ...row, Country: 'FR' }));
        const unknown = rows(1, ['a', 'b', 'c'], 'BR').map((row) => ({ ...row, Country: 'FR' }));

        // When the runs are checked against a bank that knows DE but not BR
        const known = new Set(['DE', 'FR']);
        const found = checks.appendFindings(graph, [{ Zos: first }, { Zos: first }, { Zos: first }], {
            knownCountries: known
        });
        const unchecked = checks.appendFindings(graph, [{ Zos: unknown }, { Zos: unknown }, { Zos: unknown }], {
            knownCountries: known
        });

        // Then the known key country is held to, and the unknown one is not
        expect(found).toContainEqual(expect.objectContaining({ check: 'key-country', column: 'Country', run: 0 }));
        expect(unchecked).toEqual([]);
    });

    it('does not hold an address to the key country of another party', () => {
        // Given usage rows keyed by the country of the record they belong to, with an address of their own
        const usage = {
            entities: [
                {
                    entitySetName: 'Wus',
                    properties: [
                        { name: 'ZoCountry', isKey: true, primitiveType: 'string' },
                        { name: 'WuId', isKey: true, primitiveType: 'int' },
                        { name: 'Country', isKey: false, primitiveType: 'string' }
                    ]
                }
            ]
        };
        const added = [1, 2, 3].map((WuId) => ({ ZoCountry: 'DE', WuId, Country: 'FR' }));

        // When the runs are checked, then the address is not held to the other party's country
        const findings = checks.appendFindings(usage, [{ Wus: added }, { Wus: added }, { Wus: added }], {
            knownCountries: new Set(['DE', 'FR'])
        });
        expect(findings.filter(({ check }) => check === 'key-country')).toEqual([]);
    });

    it('does not count the text of a key part numbered per parent, which repeats with it', () => {
        // Given items numbered 10, 20, 30 within each new order, with a text per number, and a note that repeats
        const items = {
            entities: [
                {
                    entitySetName: 'Wis',
                    properties: [
                        { name: 'Wk', isKey: true, primitiveType: 'string' },
                        { name: 'Wn', isKey: true, primitiveType: 'string' },
                        { name: 'WnText', isKey: false, primitiveType: 'string' },
                        { name: 'Note', isKey: false, primitiveType: 'string' }
                    ]
                }
            ]
        };
        const batch = (order: string): Array<Record<string, unknown>> =>
            ['10', '20', '30'].map((Wn, index) => ({ Wk: order, Wn, WnText: `Item ${Wn}`, Note: `n${index}` }));
        const first = batch('K1');
        const second = [...first, ...batch('K2')];
        const third = [...second, ...batch('K3')];

        // When the runs are checked
        const findings = checks.appendFindings(items, [{ Wis: first }, { Wis: second }, { Wis: third }]);

        // Then the text of the item number is not found, and the note, which no key part decides, is
        expect(findings.filter(({ column }) => column === 'WnText')).toEqual([]);
        expect(findings).toContainEqual(expect.objectContaining({ check: 'batch-repeated', column: 'Note', run: 1 }));
    });

    it('finds a repeating key part of the set itself, and not one the rows take from a parent', () => {
        // Given contacts keyed by their bank and a contact number, and two runs that add contacts under new banks
        // with the numbers the run before took
        const contacts = {
            entities: [
                {
                    entitySetName: 'Vcs',
                    properties: [
                        { name: 'Vb', isKey: true, primitiveType: 'string' },
                        { name: 'Vc', isKey: true, primitiveType: 'string' }
                    ]
                },
                { entitySetName: 'Vbs', properties: [{ name: 'Vb', isKey: true, primitiveType: 'string' }] }
            ],
            relationships: [
                {
                    fromEntitySet: 'Vcs',
                    toEntitySet: 'Vbs',
                    provenance: 'explicit',
                    mappings: [{ sourceProperty: 'Vb', targetProperty: 'Vb' }]
                }
            ]
        };
        const batch = (bank: string): Array<Record<string, unknown>> =>
            ['C1', 'C2', 'C3'].map((Vc, index) => ({ Vb: `${bank}${index}`, Vc }));
        const first = batch('B');
        const second = [...first, ...batch('D')];

        // When the runs are checked
        const findings = checks.appendFindings(contacts, [{ Vcs: first }, { Vcs: second }]);

        // Then the contact number is found, and the bank, which the rows take from their parent, is not
        expect(findings).toEqual([
            expect.objectContaining({ check: 'batch-repeated', entitySet: 'Vcs', column: 'Vc', run: 1 })
        ]);
    });

    it('counts as regressions the sets that published fewer rows than in the baseline', () => {
        // Given a set that published ten rows in each baseline run and none in the candidate's second
        const baseline = [
            {
                id: 's',
                setRows: [
                    { Zos: 10, Wis: 4 },
                    { Zos: 20, Wis: 8 }
                ]
            }
        ];
        const candidate = [
            {
                id: 's',
                setRows: [
                    { Zos: 10, Wis: 5 },
                    { Zos: 10, Wis: 8 }
                ]
            }
        ];

        // When the candidate is compared with the baseline, then only the set with fewer rows is a regression
        expect(checks.appendRowRegressions(candidate, baseline)).toEqual([
            expect.objectContaining({ check: 'rows-reduced', service: 's', entitySet: 'Zos', run: 1 })
        ]);
    });

    it('keeps apart, with its reason, a regression a maintainer accepted', () => {
        // Given two regressions, one of which an acceptance names
        const reduced = { check: 'rows-reduced', service: 's', entitySet: 'Zos', run: 1 };
        const repeated = { check: 'batch-repeated', service: 's', entitySet: 'Wis', column: 'Wn', run: 2 };
        const acceptances = [
            { service: 's', entitySet: 'Zos', check: 'rows-reduced', run: 1, reason: 'reviewed' },
            { service: 's', entitySet: 'Wis', check: 'batch-repeated', column: 'Wn', run: 1, reason: 'another run' }
        ];

        // When they are split, then the named one is accepted with its reason and the other stays open
        expect(checks.acceptRegressions([reduced, repeated], acceptances)).toEqual({
            accepted: [{ ...reduced, reason: 'reviewed' }],
            open: [repeated]
        });
    });

    it.each([
        ['no reason', { service: 's', entitySet: 'Zos', check: 'rows-reduced', run: 1, reason: ' ' }],
        ['no run', { service: 's', entitySet: 'Zos', check: 'rows-reduced', reason: 'reviewed' }],
        [
            'a repeat without its column',
            { service: 's', entitySet: 'Zos', check: 'batch-repeated', run: 1, reason: 'r' }
        ]
    ])('refuses an acceptance with %s', (_name, acceptance) => {
        expect(() => checks.acceptRegressions([], [acceptance])).toThrow(TypeError);
    });

    it('refuses acceptances that are not a list', () => {
        expect(() => checks.acceptRegressions([], {})).toThrow(TypeError);
    });

    it('counts as regressions only the soft findings the baseline lacks', () => {
        // Given a baseline repeat, a new repeat and a hard finding
        const known = { check: 'batch-repeated', service: 's', entitySet: 'Zos', column: 'Name', run: 1 };
        const added = { ...known, column: 'Other' };
        const hard = { check: 'rows-lost', service: 's', entitySet: 'Zos', run: 1 };

        // When the candidate is compared with the baseline, then only the new repeat is a regression
        expect(checks.appendRegressions([known, added, hard], [known, hard])).toEqual([added]);
    });
});

describe('append evidence', () => {
    const passing = {
        kind: checks.APPEND_REPORT_KIND,
        checksVersion: checks.APPEND_CHECKS_VERSION,
        build: 'b'.repeat(64),
        corpus: 'a'.repeat(64),
        baseline: { corpus: 'a'.repeat(64) },
        runs: 3,
        batches: [10, 10, 7],
        services: 1,
        perService: [{ id: 'service', status: 'ok', addedRows: 10, setRows: [{ Zos: 10 }] }],
        findings: [{ check: 'batch-repeated', service: 'service', entitySet: 'Zos', column: 'Name', run: 1 }],
        regressions: []
    };

    it('accepts a report on the released build whose soft findings its baseline also has', () => {
        expect(checks.appendEvidenceProblems([passing], { build: 'b'.repeat(64) })).toEqual([]);
    });

    it.each([
        ['no report', [], /no append report/u],
        ['another build', [passing], /another build/u, 'c'.repeat(64)],
        ['two runs', [{ ...passing, runs: 2, batches: [10, 7] }], /fewer than three/u],
        ['runs of one size', [{ ...passing, batches: [10, 10, 10] }], /the same number of rows/u],
        ['a failed service', [{ ...passing, perService: [{ id: 'service', status: 'error' }] }], /every service/u],
        [
            'a service that added no rows',
            [{ ...passing, perService: [{ id: 's', status: 'ok', addedRows: 0 }] }],
            /every service/u
        ],
        [
            'a service without rows per set',
            [{ ...passing, perService: [{ id: 's', status: 'ok', addedRows: 10 }] }],
            /every service/u
        ],
        ['no baseline', [{ ...passing, baseline: undefined }], /no baseline/u],
        ['a baseline on another corpus', [{ ...passing, baseline: { corpus: 'c'.repeat(64) } }], /no baseline/u],
        ['a hard finding', [{ ...passing, findings: [{ check: 'existing-changed' }] }], /1 hard append findings/u],
        ['a key-country finding', [{ ...passing, findings: [{ check: 'key-country' }] }], /1 hard append findings/u],
        [
            'findings its baseline lacks',
            [{ ...passing, regressions: [{ check: 'batch-repeated' }] }],
            /1 append findings its baseline does not have/u
        ],
        [
            'an accepted regression without a reason',
            [{ ...passing, accepted: [{ check: 'rows-reduced', reason: '' }] }],
            /gives no reason/u
        ],
        ['another kind', [{ ...passing, kind: 'realism' }], /not an append report/u]
    ] as const)('refuses %s', (_name, reports, problem, build = 'b'.repeat(64)) => {
        expect(checks.appendEvidenceProblems(reports, { build }).join('; ')).toMatch(problem);
    });
});
