# `@sap-ux/mock-data-generator`

Create realistic test data for an OData service, on your own machine, without a backend and without sending anything to the cloud.

You give it the service metadata (EDMX or CSN). It gives you rows for each entity set: names that look like names, dates in the right order, codes with matching texts, and references that point to rows that exist. Everything runs offline. The package ships with a small field classifier, a small local language model and curated lists of sample values.

## Quick start

Use Node.js 22 or newer. Save this as `request.json` in the application root and run `mockgen generate --input request.json` from that directory. This deterministic example runs without the model files.

```json
{
    "projectRoot": ".",
    "dataDirectory": "webapp/localService/mockdata",
    "request": {
        "metadata": {
            "format": "csn",
            "content": "{\"definitions\":{\"Demo\":{\"kind\":\"service\"},\"Demo.Records\":{\"kind\":\"entity\",\"elements\":{\"ID\":{\"key\":true,\"type\":\"cds.Integer\"},\"Label\":{\"type\":\"cds.String\"}}}}}"
        },
        "service": { "urlPath": "/demo", "odataVersion": "4.0", "alias": "Demo" },
        "targets": [{ "name": "Records", "kind": "entity-set" }],
        "existingData": {}
    },
    "options": { "mode": "deterministic", "rowsPerEntity": 2, "seed": 1 }
}
```

This writes `webapp/localService/mockdata/Records.json`. Repeat runs append rows to the existing file. If a supplied snapshot disagrees with the file, generation leaves the file intact and reports a conflict.

To return the rows in memory, use the same request with the one-shot API:

```js
import { readFile } from 'node:fs/promises';
import { generateService } from '@sap-ux/mock-data-generator';

const { request, options } = JSON.parse(await readFile('request.json', 'utf8'));
const { resources } = await generateService(request, options);
console.log(resources.Records);
```

For repeated API calls, create a session with `createMockDataGenerator()` and call `dispose()` when finished, after every request of the session has settled. The one-shot `generateService()` and `inspectService()` manage their own sessions.

### Modes

| Mode            | What it uses                                                                               |
| --------------- | ------------------------------------------------------------------------------------------ |
| `deterministic` | Metadata, rules and sample lists only. Fast, the same output every time for the same seed. |
| `learned`       | Adds the field classifier and the local model.                                             |
| `auto`          | The default; behaves as `learned`.                                                         |

Missing or corrupt model files fail a `learned` or `auto` request with `RESOURCE_INTEGRITY`. A model that is intact but cannot load (for example without the native runtime) is reported with a warning, and generation continues without it.

### Common generation options

| Option                               | What it does                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------- |
| `rowsPerEntity`                      | Rows per entity set: one number, or a number per entity set.                    |
| `seed`                               | Same seed, same deterministic values.                                           |
| `referenceDate`, `windowYears`       | The calendar window dates are drawn from (`YYYY-MM-DD`, and 1 to 100 years).    |
| `sftBudgetMs`, `sftTimeoutMs`        | Time the local model may use for the whole service, and for one entity set.     |
| `sftDeadlineMs`                      | Time for the whole generation; the model gets what the earlier steps leave.     |
| `sftPriorityTargets`                 | Entity sets the model fills first, such as the ones the application shows.      |
| `sftModelRows`                       | Rows per entity set the model writes; the other rows reuse its values.          |
| `sftFieldsPerCall`                   | Fields the model writes per call. Fewer fields finish sooner on a slow machine. |
| `sampleDataset`, `syntheticScenario` | Your own sample texts, or explicit domains and consistency rules.               |

The `sft` options control the local text model. SFT stands for supervised fine-tuning: the model is a small language model fine-tuned to write field values, which runs on your machine.

### Sessions and execution modes

A session (`createMockDataGenerator()`) accepts `onProgress`, an optional absolute `answerCacheDirectory`, an optional absolute [`resourceRoot`](#bundling-the-package), and an execution mode. Execution modes are time-budget presets named after the host's purpose: `api` (default) and `start-mock` apply no preset, and `data-editor` keeps the local model within the limits an interactive editor can wait for (the `DATA_EDITOR_SFT_*` limits in `src/limits.ts`). Options you pass yourself always win over a preset.

### Command line

`mockgen help`, `mockgen info` and `mockgen generate --input <request.json>`, where the input has the `generateProjectData()` shape. The command prints one JSON document to standard output, with the written files, execution mode, validation, fingerprints and the generation `diagnostics`; usage and error messages go through `@sap-ux/logger`. The request is checked before anything is generated, and an invalid value is reported with its JSON path. A cancellation signal cannot be given in JSON.

## Writing data into a project

`generateProjectData()` never leaves a project half-written.

```mermaid
flowchart TD
    A["Generate the rows"] --> B["Check paths<br/>no traversal, symlinks<br/>or special files"]
    B --> C["Take the project lock<br/>.mockgen-project.lock"]
    C --> D["Write and validate the JSON<br/>in a staging folder"]
    D --> E["Replace the data folder<br/>unrelated files are kept"]
    E -- success --> F["Release the lock"]
    E -- failure --> G["Restore the original files"] --> F
```

Runs on the same project take turns through the lock directory next to the data folder; a lock left behind by an ended process on the same host is removed automatically. It does not edit application scripts or UI5 configuration.

## What you get back

```mermaid
flowchart LR
    R["Result"] --> Rows["resources<br/>rows per entity set"]
    R --> Tiers["tiers and routing<br/>which source filled what"]
    R --> Abst["abstentions<br/>cells nothing could give<br/>a meaningful value"]
    R --> Real["realism<br/>no placeholders, no leaked names,<br/>one text per code, dates in order"]
    R --> Val["validation and coverage<br/>formats, relationships"]
    R --> Diag["diagnostics<br/>what was guessed, skipped<br/>or degraded, and why"]
```

The result also reports the execution mode actually used, which components were ready, and fingerprints of the request, so you can tell a reproducible result from one that depended on the model's time budget. Some things to keep in mind:

- Data that is valid in format is not proven valid for the business.
- `validation.relationships` is false when rows you supplied reference rows that do not exist; generated references always resolve.
- Inspection includes generated values only when you ask for them, and progress events never contain prompts or row values.
- Schema elements the generator does not support are left out, with a diagnostic.

The rows of one entity also agree with the rows they refer to and with the metadata:

- a property that repeats the referenced row's semantic key (`Common.SemanticKey`) holds that row's value, and semantic keys are unique in their entity set, unless one is the text of a value-list code, which repeats with its code, or its field is too short for enough values;
- in a country or currency entity, each row describes one country or currency, its code and name together;
- the unit field of a measured field (`Measures.Unit`) holds units of measure of the measured quantity's dimension;
- a date, a person or a country that a value help gives a row decides the rest of the row: its other dates lie around the listed one, and the e-mail address names the listed person;
- digit-sequence and upper-case fields (`Common.IsDigitSequence`, `Common.IsUpperCase`, `sap:display-format`) hold digits and upper case, and a country code in a digit-sequence field is the ISO 3166-1 numeric code;
- calendar and fiscal periods that the metadata declares (`Common.IsFiscalYearPeriod`, `sap:semantics="yearmonth"` and their siblings) hold the declared form, such as `2024005`, the year, period, quarter and week of a row agree unless overlapping ones are key parts, and the text of a date or period is its written form, such as `005/2024`;
- the fields that metadata reads to offer an action, a create, update or delete, or a field (`Core.OperationAvailable`, `Capabilities`, `UI.UpdateHidden` and its siblings, `Common.FieldControl` in a complex property, `sap:updatable-path`, `sap:applicable-path`) offer it in every generated row, so a preview can edit, delete and run actions; a field that two annotations want to have opposite values, and a scalar field that only hides or locks other fields, keeps its varied values;
- two dates or times of no known order follow the order the metadata declares them in, so they are never equal in every row.

Your own data, enumerations, value helps and explicit relationships always win over synthetic samples. A generated code list with texts is accepted only after an independent relevance check, and a model value for a field whose role is only a best guess is kept only when that role accepts it.

### Code lists and value helps in other services

An SAP Gateway service often declares its currency and unit code lists (`CodeList.CurrencyCodes`, `CodeList.UnitsOfMeasure`) in another service, such as `../../../../default/iwbep/common/0001/$metadata`. UI5 shows no amount or quantity whose code is missing from that list, and the mockserver serves the list only from local data files. To keep generated amounts visible, pass the referenced services.

An SAP service based on ABAP RAP also keeps most of its value helps in other services (`Common.ValueListReferences`), one folder for each. Pass those too, and new rows take the codes and texts the value helps list:

```typescript
import { describeReferencedServices, generateService } from '@sap-ux/mock-data-generator';

// Folders are relative to the folder of the requested service's metadata, as the mockserver reads them.
const readEdmx = (path: string) => ({ format: 'edmx' as const, content: readFileSync(path, 'utf8') });
const referencedServices = describeReferencedServices(request).map(({ folder, metadataFiles }) => {
    const directory = join(metadataFolder, folder);
    const ownMetadata = join(directory, 'metadata.xml');
    const files = metadataFiles.filter((file) => existsSync(join(directory, file)));
    return {
        folder,
        // The metadata of the service's code lists; left out when the folder has none yet.
        ...(existsSync(ownMetadata) ? { metadata: readEdmx(ownMetadata) } : {}),
        // The metadata of its value helps, one file for each field that reads one.
        metadataFiles: Object.fromEntries(files.map((file) => [file, readEdmx(join(directory, file))])),
        existingRows: readRows(directory) // your own reader of every `<entitySet>.json` in the folder
    };
});
const result = await generateService({ ...request, referencedServices });
// result.referencedResources: [{ folder, entitySet, rows, metadata? }], to write as `<folder>/<entitySet>.json`,
// and the metadata, when there is one, as `<folder>/metadata.xml`
```

Each changed code list comes back complete: its existing rows as written, then one row for each code the rows use that it lacks, with the name, fraction digits, standard code and external code its key annotations name. The mockserver serves a referenced service only when its folder holds a `metadata.xml`; for a folder passed without one, the result carries the metadata of its standard currency and unit code lists. A code list that is declared but not passed is reported with `REFERENCED_SERVICE_UNAVAILABLE`; a code list that cannot be completed is reported with `REFERENCED_CODE_LIST_UNSUPPORTED`. `generateProjectData()` and the command line do not read referenced services yet, so they report the first diagnostic (the command line prints it in `diagnostics`).

A value help with rows is complete: new rows choose from it, and its file does not change. One without rows is generated, and comes back with a row for every code the new rows use. Rows that hold only column names with a number (`Name1`, `City1`), as a random generator writes them, are no list to choose from: they stay in the file as written, and rows with real values follow them. A value help whose metadata cannot be read is reported with `REFERENCED_VALUE_HELP_UNSUPPORTED`, and the rest of the service is generated without it.

### Known limits

These are not detected or fixed, because nothing in the metadata says what is right:

- One number exceeding another (more booked seats than seats, a fee above its total).
- References that no navigation, referential constraint or value list declares.
- Whole numbers in a decimal field that has no recognised meaning (a count of decimals).
- A three-letter country code field: a field of length 3 may hold two-letter codes, so codes keep their two-letter form.
- Values of the wrong kind for their field (a person's name in a title field): a check that could find them flagged more good fields than bad ones, so it is not used. The release judge reviews them.
- Inside one model answer, two fields can disagree (an airport name and another city).
- A field of a child that has the same name as a field of the row it references (a bank number next to a bank key) is not copied from that row: a same name does not say the value is the same.
- Some value banks of place names are not keyed by country (district names), so such a field can name a place in another country than the row's.
- Meanings outside the role vocabulary get a generic value of their type (a birth date gets a recent date).

The SAP Fiori elements mockserver (`@sap-ux/fe-mockserver-core` 1.7 and 1.8) cannot read a single row of an OData V2 entity set whose key includes an `Edm.DateTime` property: it compares the `datetime'…'` literal of the request with the stored value as text, so they never match. The rows are listed, but opening one finds nothing. The generated rows are correct; the limit is in the mockserver.

## Errors and diagnostics

Failures you can act on throw `MockGenError` with a stable `code` from `MOCKGEN_ERROR_CODE` (exported with the `MockGenErrorCode` type), for example `REQUEST_INVALID` (request document, request or generation option), `METADATA_INVALID`, `CONFIGURATION_INVALID` (session options such as a relative `resourceRoot`), `CLI_USAGE`, `FILE_UNREADABLE`, `RESOURCE_INTEGRITY` (a shipped resource or model is missing, corrupt or does not match the manifest), `PROJECT_PATH_UNSAFE`, `PROJECT_LOCKED`, `PROJECT_DATA_CHANGED` and `PROJECT_RECOVERY_REQUIRED`. The underlying error is kept as `cause`. Messages for people are translatable and come from `src/translations/mock-data-generator.i18n.json` through i18next, so match on `code`, not on the message text. `TypeError` is left only for internal contract violations, as documented in `src/errors.ts`.

Diagnostics are not errors: they explain how a result was produced. `MockDataGeneratorDiagnostic.code` is the string-literal union `MockDataGeneratorDiagnosticCode`, and diagnostic messages are English technical text.

## Metadata formats

`format` is `edmx` or `csn`. When a CSN document defines services, one service is read and its entity sets carry CAP's OData names (`CatalogService.Books.texts` becomes `Books_texts`). The service is chosen by `service.alias` (qualified or short service name), otherwise by matching `service.urlPath` against the service's `@path` or CAP's default path, otherwise it must be the only service.

## Bundling the package

`resourceRoot` is an absolute directory laid out like the package's own `resources/` directory (`models/`, `banks/`, `rules/`). It is for hosts that bundle the package (for example with esbuild, as an ES module or CommonJS bundle): copy the whole `resources/` directory next to the bundle and pass that directory. `createMockDataGenerator()`, `getMockDataGeneratorInfo()` and `generateProjectData()` accept it; a relative path is rejected with `CONFIGURATION_INVALID`.

Everything is read from that directory: the model manifest, the model files, the value banks, the semantic rules and the role registry, and every data file is checked against the manifest's SHA-256 digests before it is read. Importing the package reads no resource file, so a bundle loads even where the package cannot find its own `resources/` directory. In a CommonJS bundle it never can, so a session without `resourceRoot` fails with `CONFIGURATION_INVALID` and a message that says to pass it.

A process uses one set of value banks, rules and registry, read on first use from the root of the first session (the package's own `resources/` when no session named one). A later session on another root is accepted only when that root holds byte-identical files, and is rejected with `CONFIGURATION_INVALID` otherwise.

## Generation details

### Where each value comes from

Every cell is filled by the first source that has a good answer. The sources are called tiers, and the result tells you how many cells each tier filled.

```mermaid
flowchart TD
    Start(["A cell to fill"]) --> T0a{"Did you supply<br/>rows for it?"}
    T0a -- yes --> Keep["Keep your value<br/>T0 authored"]
    T0a -- no --> T0b{"Does the schema list<br/>the allowed values?<br/>enumeration, boolean"}
    T0b -- yes --> Declared["Pick an allowed value<br/>T0 declared"]
    T0b -- no --> T1{"Is the field's meaning<br/>recognised?<br/>city, email, currency..."}
    T1 -- yes --> Bank["Take a value from the<br/>matching sample list<br/>T1 recognised"]
    T1 -- no --> T2{"Can the local model<br/>propose a value that<br/>passes the checks?"}
    T2 -- yes --> Model["Use the model's value<br/>T2 model"]
    T2 -- no --> T3["Write a value that fits the<br/>declared type and length<br/>T3 typed"]
```

Rows you already have are kept exactly as you wrote them, fields left out included, and the requested rows are added after them, so a second run adds rows instead of replacing them. Your rows do not shape the new rows: whether they hold real data, placeholders from the standard mock server or hand-written test values, the new rows are planned and filled as they would be in an empty folder (a placeholder's row number still counts the rows before it). Your rows only decide what the new rows must fit: the keys they hold are taken, the rows you supply for a value list are its whole list, and new rows are linked to new parents first, and to your rows where no new parent is left or fits: a parent set that gains no or fewer new rows than its children, a row that shares its whole key with its parent, or a row whose references share a field in which no new parents agree. Where the rows you supply are the whole list of a value help, new records that such a code identifies take the listed codes first, so a field finds a record for every code it can choose; a set that already has rows of yours goes on after them instead. Where your value list for a field does not hold the new parents, the field takes a parent the list does hold, unless it is part of the key, the semantic key or an alternate key. Your rows are still checked and reported, without being changed: a value-help value the value help does not list, or dates out of order. Rows of yours that share a key are kept too and reported with a `SUPPLIED_KEY_DUPLICATED` warning; the mock server returns the first of them for that key. New rows repeat no key of your rows, and no semantic key or alternate key unless it follows a value-list code or its field is too short for another value, and new children are linked to the parents that have none first. The rows you supply for a value list (`Common.ValueList`) are its whole list, so none are added there, and the set is reported with `ROW_COUNT_REDUCED_AUTHORED_DOMAIN`; a file without rows is no list, so its rows are generated. A set that is only named as the source of a field's values (`Common.ValueListMapping`) is no such list and gets new rows. A set never grows past 1,000 rows; a set that reaches the limit gets fewer new rows and a `ROW_COUNT_REDUCED_ROW_LIMIT` warning.

An entity type without an entity set that another row contains (OData V4 `ContainsTarget`) gets rows too, and they are written inside the rows that contain them, under the navigation property, as the SAP Fiori elements mock server reads them: a list for a to-many navigation, and a single row for a to-one navigation, as OData returns it and an object page expands it. A to-one contained row that holds contained rows of its own is written as a list of one row instead, because the mock server reads the rows below it by path only from a list; it then answers `$expand` of that navigation with the list as stored, not a single row. Each new row of the requesting entity set holds at least one contained row before any holds two, contained rows hold contained rows of their own at any depth, and a contained row carries the values its container shares with it: the properties its referential constraint copies, or else the keys both declare by name. Rows you supply keep exactly what they contain. A later run writes contained rows of its own into the rows it adds; when it can add no row to hold them, new references point to the contained rows you have. The rows of the draft administration navigation are left to the mock server.

Keys and foreign keys are generated so that every reference resolves. An optional reference stays empty when no parent fits the rest of the row, as when two of your lists that share a field hold different values. When nothing knows what a text field holds, it gets the value the standard SAP Fiori elements mock server would write, the property name and the row number (`BankNumber_3`), or a code of the name's initials in a column too short for the whole name, in upper case in an upper-case field and as a zero-padded number in a digit-sequence field. That is honest: it says plainly that the value is a placeholder, instead of pretending to be real.

### The local model and its time budget

The language model is the slowest part, so it only fills what the earlier tiers could not, and it runs inside a time budget. The entity sets the host names in `sftPriorityTargets` go first (an editor passes the ones the application displays); then code lists the model writes; then the rest, smallest first. The texts next to references are matched to the referenced rows afterwards, so this order never leaves a reference with another row's name. Each entity set may use what is left of the budget, and stops as soon as its fields are done, so the time it does not need goes to the next one. The model writes a few fields per call, so even a slow machine finishes some calls instead of none. Whatever the model does not reach keeps its earlier value.

The model's answers are kept in memory, and optionally on disk (`answerCacheDirectory`), so the same request is answered again without running the model.

The model writes a few rows per entity set, and the other rows reuse its values. A value the model left out of one of its own rows, or that was no valid value, is reused from another row the same way; only the text of a code is not, as another code's text would be wrong. A text column whose values name one record per row (distinct identifiers such as `B-0042`) is not repeated: the other rows get new numbers in the same form. Times, amounts and columns whose most likely role is not an identifier (a postal code) reuse the model's values. An e-mail or web address the model writes is moved to the reserved `example.com` domain, so mock data never names a real host.

## Resources and models

- The sample value lists live in `resources/banks/value-banks.v2.json`.
- The semantic rules (lexical rules, ABAP data elements, temporal and consistency vocabulary, model output filters, routing policy and thresholds) live in `resources/rules/semantic-rules.v1.json`, described by `semantic-rules.schema.json`.
- The role registry is `resources/rules/role-registry.v1.json`.
- The order of values and rules affects seeded output.
- `resources/models/manifest.json` pins all of them and every model file by SHA-256. After changing any of them, regenerate it as described in [model supply](docs/model-supply.md#rebuilding-and-checking-the-manifest).

The classifier and the local model are English-only. How the model files are built, verified and released is in [model supply](docs/model-supply.md); how they are trained is in [training](training/README.md).

```mermaid
flowchart LR
    A["Session created"] --> B["Check digests of value banks,<br/>rules and role registry"]
    B --> C{"Models needed?<br/>not in deterministic mode"}
    C -- yes --> D["Check model sizes and SHA-256,<br/>once per process"]
    D -- mismatch --> X["Fail with RESOURCE_INTEGRITY"]
    D -- verified --> E{"Loaded with the<br/>manifest's native runtime?"}
    E -- yes --> F["Generate with models"]
    E -- no --> G["Warn with the cause and<br/>generate without models"]
    C -- no --> H["Generate without models"]
```

## Further reading

- [Model supply](docs/model-supply.md): which model files are tracked or built, how integrity is verified, how the manifest is regenerated and how the package is released.
- [Model licenses and provenance](docs/model-licenses.md): redistribution requirements.
- [Data and heuristics design record](docs/design/data-and-heuristics.md): where each kind of data lives, the specification behind the remaining constants in code, the known limits of each heuristic and the determinism guarantees.
