import { parseCsn } from '../../src/schema/csn.js';
import { generateServiceForTesting } from '../../src/index.js';
import type { MockDataServiceRequest, SftGenerator } from '../../src/types.js';

describe('CAP CSN generation', () => {
    it('resolves custom scalar types, enums, and managed-association foreign keys', async () => {
        const request: MockDataServiceRequest = {
            metadata: {
                format: 'csn',
                content: JSON.stringify({
                    definitions: {
                        'demo.Status': {
                            kind: 'type',
                            type: 'cds.String',
                            length: 1,
                            enum: { Open: { val: 'O' }, Closed: { val: 'C' } }
                        },
                        'demo.Author': {
                            kind: 'entity',
                            elements: {
                                ID: { key: true, type: 'cds.UUID', notNull: true },
                                Name: { type: 'cds.String', length: 80 }
                            }
                        },
                        'demo.Book': {
                            kind: 'entity',
                            elements: {
                                ID: { key: true, type: 'cds.UUID', notNull: true },
                                title: { type: 'cds.String', length: 100 },
                                status: { type: 'demo.Status', notNull: true },
                                author: {
                                    type: 'cds.Association',
                                    target: 'demo.Author',
                                    notNull: true,
                                    keys: [{ ref: ['ID'] }]
                                }
                            }
                        }
                    }
                })
            },
            service: { urlPath: '/catalog', odataVersion: '4.0' },
            targets: [
                { name: 'Author', kind: 'entity-set' },
                { name: 'Book', kind: 'entity-set' }
            ],
            existingData: {}
        };

        const result = await generateServiceForTesting(request, { seed: 7, rowsPerEntity: 3 });
        const authorIds = new Set(result.resources.Author.map((row) => row.ID));

        expect(result.resources.Author).toHaveLength(3);
        expect(result.resources.Book).toHaveLength(3);
        expect(result.resources.Book.map((row) => row.status)).toEqual(expect.arrayContaining(['O', 'C']));
        expect(result.resources.Book.every((row) => authorIds.has(row.author_ID))).toBe(true);
    });

    it('never lets SFT output replace deterministic relationship foreign keys', async () => {
        const sft: SftGenerator = {
            fingerprint: 'relationship-hostile-sft',
            generate: jest.fn(async (input) => ({
                rows: Array.from({ length: input.rowCount }, () =>
                    Object.fromEntries(
                        input.fields.map((field) => [
                            field.name,
                            field.primitiveType === 'guid' ? '00000000-0000-4000-8000-000000000000' : 'learned value'
                        ])
                    )
                )
            }))
        };
        const request: MockDataServiceRequest = {
            metadata: {
                format: 'csn',
                content: JSON.stringify({
                    definitions: {
                        'demo.Author': {
                            kind: 'entity',
                            elements: {
                                ID: { key: true, type: 'cds.UUID', notNull: true },
                                Name: { type: 'cds.String', length: 80 }
                            }
                        },
                        'demo.Book': {
                            kind: 'entity',
                            elements: {
                                ID: { key: true, type: 'cds.UUID', notNull: true },
                                title: { type: 'cds.String', length: 100 },
                                author: {
                                    type: 'cds.Association',
                                    target: 'demo.Author',
                                    notNull: true,
                                    keys: [{ ref: ['ID'] }]
                                }
                            }
                        }
                    }
                })
            },
            service: { urlPath: '/catalog', odataVersion: '4.0' },
            targets: [
                { name: 'Author', kind: 'entity-set' },
                { name: 'Book', kind: 'entity-set' }
            ],
            existingData: {}
        };

        const result = await generateServiceForTesting(request, { seed: 7, rowsPerEntity: 5 }, { sft });
        const authorIds = new Set(result.resources.Author.map((row) => row.ID));
        const bookRequest = (sft.generate as jest.Mock).mock.calls.find(([input]) => input.entityName === 'Book')?.[0];

        expect(bookRequest.fields.map(({ name }: { name: string }) => name)).not.toContain('author_ID');
        expect(result.resources.Book.every((row) => authorIds.has(row.author_ID))).toBe(true);
    });
});

/**
 * A CSN request for every entity of the definitions.
 * @param definitions the CSN definitions
 * @returns the request
 */
function csnRequest(definitions: Record<string, unknown>): MockDataServiceRequest {
    return {
        metadata: { format: 'csn', content: JSON.stringify({ definitions }) },
        service: { urlPath: '/demo', odataVersion: '4.0' },
        targets: Object.keys(definitions).map((name) => ({ name: name.split('.').at(-1) ?? name, kind: 'entity-set' })),
        existingData: {}
    };
}

describe('foreign keys CAP derives from managed associations', () => {
    it('keeps every requested row of a link entity whose key is two associations', async () => {
        // Given a link entity keyed by its two associations, with no foreign key elements declared
        const request = csnRequest({
            'demo.Books': { kind: 'entity', elements: { ID: { key: true, type: 'cds.Integer' } } },
            'demo.Authors': { kind: 'entity', elements: { ID: { key: true, type: 'cds.Integer' } } },
            'demo.Books2Authors': {
                kind: 'entity',
                elements: {
                    book: { key: true, type: 'cds.Association', target: 'demo.Books', keys: [{ ref: ['ID'] }] },
                    author: { key: true, type: 'cds.Association', target: 'demo.Authors', keys: [{ ref: ['ID'] }] },
                    role: { type: 'cds.String', length: 20 }
                }
            }
        });

        // When ten rows of each entity are generated
        const result = await generateServiceForTesting(request, { mode: 'deterministic', seed: 1, rowsPerEntity: 10 });

        // Then the link entity keeps all ten rows, each a distinct pair of book and author
        const links = result.resources.Books2Authors;
        expect(links).toHaveLength(10);
        expect(new Set(links.map((link) => `${String(link.book_ID)}/${String(link.author_ID)}`)).size).toBe(10);
    });

    it('does not write the text of the referenced code into a field of the referencing entity', async () => {
        // Given contacts with a name of their own and a country, whose code names its text element "name" too
        const request = csnRequest({
            'demo.Countries': {
                kind: 'entity',
                elements: {
                    code: { key: true, type: 'cds.String', length: 3, '@Common.Text': { '=': 'name' } },
                    name: { type: 'cds.String', length: 255 }
                }
            },
            'demo.Contacts': {
                kind: 'entity',
                elements: {
                    ID: { key: true, type: 'cds.Integer' },
                    name: { type: 'cds.String', length: 111 },
                    country: { type: 'cds.Association', target: 'demo.Countries', keys: [{ ref: ['code'] }] }
                }
            }
        });

        // When the service is generated
        const result = await generateServiceForTesting(request, { mode: 'deterministic', seed: 1, rowsPerEntity: 6 });

        // Then no contact is named after a country
        const countryNames = new Set(result.resources.Countries.map(({ name }) => name));
        expect(result.resources.Contacts.filter(({ name }) => countryNames.has(name))).toEqual([]);
    });
});

describe('CAP CSN structured and array elements', () => {
    const csnRequest = (definitions: Record<string, unknown>, targets: string[]): MockDataServiceRequest => ({
        metadata: { format: 'csn', content: JSON.stringify({ definitions }) },
        service: { urlPath: '/shapes', odataVersion: '4.0' },
        targets: targets.map((name) => ({ name, kind: 'entity-set' as const })),
        existingData: {}
    });

    it('omits structured and array elements with a diagnostic instead of writing strings', async () => {
        // given elements that are structured inline, structured by a named type, or arrays
        const request = csnRequest(
            {
                'demo.Address': { kind: 'type', elements: { city: { type: 'cds.String', length: 40 } } },
                'demo.AddressAlias': { kind: 'type', type: 'demo.Address' },
                'demo.Zq': {
                    kind: 'entity',
                    elements: {
                        ID: { key: true, type: 'cds.UUID', notNull: true },
                        title: { type: 'cds.String', length: 40 },
                        inlineAddress: { elements: { city: { type: 'cds.String', length: 40 } } },
                        namedAddress: { type: 'demo.AddressAlias' },
                        tags: { items: { type: 'cds.String', length: 10 } }
                    }
                }
            },
            ['Zq']
        );

        // when generating
        const result = await generateServiceForTesting(request, { mode: 'deterministic', rowsPerEntity: 2 });

        // then those elements are absent from every row and each is reported once
        for (const row of result.resources.Zq) {
            expect(Object.keys(row).toSorted()).toEqual(['ID', 'title']);
        }
        expect(
            result.diagnostics
                .filter(({ code }) => code === 'SCHEMA_PROPERTY_OMITTED')
                .map(({ target }) => target)
                .toSorted()
        ).toEqual(['Zq.inlineAddress', 'Zq.namedAddress', 'Zq.tags']);
    });

    it('skips an entity set whose key is structured', async () => {
        const request = csnRequest(
            {
                'demo.Zk': {
                    kind: 'entity',
                    elements: {
                        ID: { key: true, elements: { a: { type: 'cds.String', length: 4 } } },
                        title: { type: 'cds.String', length: 40 }
                    }
                }
            },
            ['Zk']
        );
        const result = await generateServiceForTesting(request, { mode: 'deterministic', rowsPerEntity: 2 });
        expect(result.resources.Zk ?? []).toEqual([]);
        expect(result.diagnostics).toContainEqual(
            expect.objectContaining({ code: 'SCHEMA_ENTITY_SET_SKIPPED', target: 'Zk' })
        );
    });
});

describe('CAP CSN custom type chains', () => {
    it('resolves a very long chain of type aliases without exhausting the stack', () => {
        // given an element typed through 20,000 nested aliases of a five-character string
        const depth = 20_000;
        const definitions: Record<string, unknown> = { t0: { kind: 'type', type: 'cds.String', length: 5 } };
        for (let index = 1; index <= depth; index++) {
            definitions[`t${index}`] = { kind: 'type', type: `t${index - 1}` };
        }
        definitions['demo.Zq'] = {
            kind: 'entity',
            elements: { ID: { key: true, type: 'cds.UUID' }, x: { type: `t${depth}` } }
        };

        // when it is parsed, then the element is the innermost string with its length
        const entity = parseCsn(JSON.stringify({ definitions })).entities[0];
        expect(entity.properties.find(({ name }) => name === 'x')).toMatchObject({
            primitiveType: 'string',
            maxLength: 5
        });
    });

    it('never lets a key be null, whether or not the key declares notNull', () => {
        // given a CAP key written the way the compiler emits it, with key: true only
        const definitions = {
            'demo.Zq': { kind: 'entity', elements: { ID: { key: true, type: 'cds.UUID' }, x: { type: 'cds.String' } } }
        };

        // when it is parsed, then the key is not nullable and the plain element stays nullable
        const entity = parseCsn(JSON.stringify({ definitions })).entities[0];
        expect(entity.properties.find(({ name }) => name === 'ID')).toMatchObject({ isKey: true, nullable: false });
        expect(entity.properties.find(({ name }) => name === 'x')?.nullable).toBe(true);
    });

    it('types SAP HANA elements by their kind and bounds', () => {
        // given elements typed with the cds.hana types
        const definitions = {
            'demo.Zq': {
                kind: 'entity',
                elements: {
                    ID: { key: true, type: 'cds.UUID' },
                    tiny: { type: 'cds.hana.TINYINT' },
                    small: { type: 'cds.hana.SMALLINT' },
                    smallDecimal: { type: 'cds.hana.SMALLDECIMAL' },
                    real: { type: 'cds.hana.REAL' },
                    code: { type: 'cds.hana.NCHAR', length: 3 }
                }
            }
        };

        // when it is parsed, then each element gets its primitive type and integer bounds
        const properties = parseCsn(JSON.stringify({ definitions })).entities[0].properties;
        const byName = (name: string) => properties.find((property) => property.name === name);
        expect(byName('tiny')).toMatchObject({ primitiveType: 'int', numericMinimum: 0, numericMaximum: 255 });
        expect(byName('small')).toMatchObject({
            primitiveType: 'int',
            numericMinimum: -32_768,
            numericMaximum: 32_767
        });
        expect(byName('smallDecimal')?.primitiveType).toBe('decimal');
        expect(byName('real')?.primitiveType).toBe('decimal');
        expect(byName('code')).toMatchObject({ primitiveType: 'string', maxLength: 3 });
    });

    it('generates no entity set for an abstract entity', () => {
        // given a service entity and an abstract entity, which CAP never serves
        const definitions = {
            'demo.Zq': { kind: 'entity', elements: { ID: { key: true, type: 'cds.UUID' } } },
            'demo.Zr': { kind: 'entity', abstract: true, elements: { ID: { key: true, type: 'cds.UUID' } } }
        };

        // when it is parsed, then only the served entity has an entity set
        expect(parseCsn(JSON.stringify({ definitions })).entities.map(({ entitySetName }) => entitySetName)).toEqual([
            'Zq'
        ]);
    });
});
