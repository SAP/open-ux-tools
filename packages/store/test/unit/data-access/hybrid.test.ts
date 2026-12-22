import 'jest-extended';
import { jest } from '@jest/globals';

const mockFilesystemStore = {
    write: jest.fn(),
    read: jest.fn(),
    del: jest.fn(),
    getAll: jest.fn(),
    readAll: jest.fn(),
    partialUpdate: jest.fn()
};

jest.unstable_mockModule('../../../src/data-access/filesystem', () => ({
    getFilesystemStore: jest.fn().mockReturnValue(mockFilesystemStore),
    basedir: jest.fn(),
    getFilesystemWatcherFor: jest.fn()
}));

const mockSecureStore = {
    save: jest.fn(),
    retrieve: jest.fn(),
    'delete': jest.fn(),
    getAll: jest.fn()
};

jest.unstable_mockModule('../../../src/secure-store', () => ({
    getSecureStore: jest.fn().mockReturnValue(mockSecureStore)
}));

const { sensitiveData, serializable } = await import('../../../src/decorators/index.js');
const { getHybridStore } = await import('../../../src/data-access/hybrid.js');
const { NullTransport, ToolsLogger } = await import('@sap-ux/logger');

class HasOnlyOrdinaryProps {
    public readonly ordinaryProperty1 = '1';
    public readonly ordinaryProperty2 = '2';

    public toString(): string {
        return this.ordinaryProperty1 + this.ordinaryProperty2;
    }
}

class HasSerializableProps {
    public readonly ordinaryProperty1 = '1';
    public readonly ordinaryProperty2 = '2';

    @serializable private readonly serializableProperty1 = '1';
    @serializable private readonly serializableProperty2 = '2';

    public toString(): string {
        return (
            this.ordinaryProperty1 + this.ordinaryProperty2 + this.serializableProperty1 + this.serializableProperty2
        );
    }
}

class HasSensitiveDataProps {
    public readonly ordinaryProperty1 = '1';
    public readonly ordinaryProperty2 = '2';

    @sensitiveData private readonly sensitiveDataProperty1 = '1';
    @sensitiveData private readonly sensitiveDataProperty2 = '2';

    public toString(): string {
        return (
            this.ordinaryProperty1 + this.ordinaryProperty2 + this.sensitiveDataProperty1 + this.sensitiveDataProperty2
        );
    }
}

class HasSerializableAndSensitiveDataProps {
    public readonly ordinaryProperty1 = '1';
    public readonly ordinaryProperty2 = '2';

    @sensitiveData private readonly sensitiveDataProperty1 = '1';
    @sensitiveData private readonly sensitiveDataProperty2 = '2';
    @serializable private readonly serializableProperty1 = '1';
    @serializable private readonly serializableProperty2 = '2';

    public toString(): string {
        return (
            this.ordinaryProperty1 +
            this.ordinaryProperty2 +
            this.sensitiveDataProperty1 +
            this.sensitiveDataProperty2 +
            this.serializableProperty1 +
            this.serializableProperty2
        );
    }
}

class HasSerializableAndSensitiveDataPropsWithDupes {
    public readonly ordinaryProperty1 = '1';
    public readonly ordinaryProperty2 = '2';

    @sensitiveData
    @serializable
    private readonly sensitiveDataProperty1 = '1';
    @sensitiveData private readonly sensitiveDataProperty2 = '2';
    @serializable private readonly serializableProperty1 = '1';
    @serializable private readonly serializableProperty2 = '2';

    public toString(): string {
        return (
            this.ordinaryProperty1 +
            this.ordinaryProperty2 +
            this.sensitiveDataProperty1 +
            this.sensitiveDataProperty2 +
            this.serializableProperty1 +
            this.serializableProperty2
        );
    }
}

describe('hybrid store', () => {
    const logger = new ToolsLogger({ transports: [new NullTransport()] });

    describe('read', () => {
        beforeEach(() => {
            jest.clearAllMocks();
        });

        it('returns properties from the filesystem', async () => {
            const propsInFS = { prop1: 42, prop2: '13' };
            mockFilesystemStore.read.mockResolvedValueOnce(propsInFS);
            mockSecureStore.retrieve = jest.fn().mockResolvedValueOnce(undefined);

            await expect(getHybridStore(logger).read({ entityName: 'dummy', id: '42' })).resolves.toEqual(propsInFS);
        });

        it('returns sensitive data from secure store', async () => {
            const sensitiveProps = { prop1: 42, prop2: '13' };
            mockFilesystemStore.read.mockResolvedValueOnce(undefined);
            mockSecureStore.retrieve = jest.fn().mockResolvedValueOnce(sensitiveProps);

            await expect(getHybridStore(logger).read({ entityName: 'dummy', id: '42' })).resolves.toEqual(
                sensitiveProps
            );
        });

        it('returns undefined when both stores cannot find the entity', async () => {
            mockFilesystemStore.read.mockResolvedValueOnce(undefined);
            mockSecureStore.retrieve = jest.fn().mockResolvedValueOnce(undefined);

            await expect(getHybridStore(logger).read({ entityName: 'dummy', id: '42' })).resolves.toBeUndefined();
        });

        it('combines data from filesystem and secure store', async () => {
            const propsInFS = { prop1: 42, prop2: '13' };
            mockFilesystemStore.read.mockResolvedValueOnce(propsInFS);
            const sensitiveProps = { prop3: 42, prop4: '13' };
            mockSecureStore.retrieve = jest.fn().mockResolvedValueOnce(sensitiveProps);

            await expect(getHybridStore(logger).read({ entityName: 'dummy', id: '42' })).resolves.toEqual({
                ...sensitiveProps,
                ...propsInFS
            });
        });

        it('skips secure store when hasSensitiveData is false', async () => {
            const propsInFS = { prop1: 42, hasSensitiveData: false };
            mockFilesystemStore.read.mockResolvedValueOnce(propsInFS);
            mockSecureStore.retrieve = jest.fn().mockResolvedValueOnce(undefined);

            await expect(getHybridStore(logger).read({ entityName: 'dummy', id: '42' })).resolves.toEqual(propsInFS);
            expect(mockSecureStore.retrieve).not.toHaveBeenCalled();
        });

        it('fetches from secure store when hasSensitiveData is true', async () => {
            const propsInFS = { prop1: 42, hasSensitiveData: true };
            const sensitiveProps = { username: 'alice', password: 'secret' };
            mockFilesystemStore.read.mockResolvedValueOnce(propsInFS);
            mockSecureStore.retrieve = jest.fn().mockResolvedValueOnce(sensitiveProps);

            const result = await getHybridStore(logger).read({ entityName: 'dummy', id: '42' });
            expect(mockSecureStore.retrieve).toHaveBeenCalled();
            expect(result).toMatchObject(sensitiveProps);
        });
    });

    describe('hybrid store', () => {
        describe('getAll', () => {
            beforeEach(() => {
                jest.clearAllMocks();
            });

            it('returns entities from the filesystem', async () => {
                const fsEntities = {
                    '42': { prop1: 42, prop2: '13' },
                    '13': { prop1: 1, prop2: 'b' }
                };
                mockFilesystemStore.readAll.mockResolvedValueOnce(fsEntities);
                mockSecureStore.getAll.mockResolvedValueOnce(undefined);

                await expect(getHybridStore(logger).getAll({ entityName: 'dummy' })).resolves.toIncludeSameMembers(
                    Object.values(fsEntities)
                );
            });

            it('returns sensitive data from secure store', async () => {
                const entitiesInSecureStore = {
                    '42': { prop1: 42, prop2: '13' },
                    '13': { prop1: 1, prop2: 'b' }
                };
                mockFilesystemStore.readAll.mockResolvedValueOnce({});
                mockSecureStore.getAll.mockResolvedValueOnce(entitiesInSecureStore);

                await expect(getHybridStore(logger).getAll({ entityName: 'dummy' })).resolves.toIncludeSameMembers(
                    Object.values(entitiesInSecureStore)
                );
            });

            it('returns an empty object when both stores are empty', async () => {
                mockFilesystemStore.readAll.mockResolvedValueOnce(undefined);
                mockSecureStore.getAll.mockResolvedValueOnce(undefined);

                await expect(getHybridStore(logger).getAll({ entityName: 'dummy' })).resolves.toEqual([]);
            });

            it('combines data from filesystem and secure store (secure properties override if conflict)', async () => {
                const fsEntities = {
                    '42': { prop1: 42, prop2: '13' },
                    '13': { prop1: 1, prop2: 'b' },
                    onlyfs: { prop1: 1 }
                };
                const entitiesInSecureStore = {
                    '42': { prop3: 42 },
                    '13': { prop1: 'sensitive', prop3: 'b' },
                    onlysecure: { prop1: 1 }
                };
                mockFilesystemStore.readAll.mockResolvedValueOnce(fsEntities);
                mockSecureStore.getAll.mockResolvedValueOnce(entitiesInSecureStore);

                await expect(getHybridStore(logger).getAll({ entityName: 'dummy' })).resolves.toIncludeSameMembers([
                    /* 42 */ { prop1: 42, prop2: '13', prop3: 42 },
                    /* 13 */ { prop1: 'sensitive', prop2: 'b', prop3: 'b' },
                    /* onlyfs */ { prop1: 1 },
                    /* onlysecure */ { prop1: 1 }
                ]);
            });

            it('returns entities from the filesystem and does not check secure store', async () => {
                const fsEntities = {
                    '42': { prop1: 42, prop2: '13' },
                    '13': { prop1: 1, prop2: 'b' }
                };
                mockFilesystemStore.readAll.mockResolvedValueOnce(fsEntities);
                mockSecureStore.getAll.mockResolvedValueOnce(undefined);

                await expect(
                    getHybridStore(logger).getAll({ entityName: 'dummy', includeSensitiveData: false })
                ).resolves.toIncludeSameMembers(Object.values(fsEntities));
            });

            it('skips keychain data for entities with hasSensitiveData false in getAll', async () => {
                const fsEntities = {
                    '42': { prop1: 42, hasSensitiveData: false },
                    '13': { prop1: 1, prop2: 'b' }
                };
                const entitiesInSecureStore = {
                    '42': { username: 'stale', password: 'stale' },
                    '13': { username: 'valid' }
                };
                mockFilesystemStore.readAll.mockResolvedValueOnce(fsEntities);
                mockSecureStore.getAll = jest.fn().mockResolvedValueOnce(entitiesInSecureStore);

                await expect(getHybridStore(logger).getAll({ entityName: 'dummy' })).resolves.toIncludeSameMembers([
                    /* 42 — hasSensitiveData: false, stale keychain entry ignored */
                    { prop1: 42, hasSensitiveData: false },
                    /* 13 — no hasSensitiveData flag, keychain merged normally */
                    { prop1: 1, prop2: 'b', username: 'valid' }
                ]);
            });

            it('merges keychain data for entities with hasSensitiveData true in getAll', async () => {
                const fsEntities = {
                    '42': { prop1: 42, hasSensitiveData: true }
                };
                const entitiesInSecureStore = {
                    '42': { username: 'alice', password: 'secret' }
                };
                mockFilesystemStore.readAll.mockResolvedValueOnce(fsEntities);
                mockSecureStore.getAll = jest.fn().mockResolvedValueOnce(entitiesInSecureStore);

                await expect(getHybridStore(logger).getAll({ entityName: 'dummy' })).resolves.toIncludeSameMembers([
                    { prop1: 42, hasSensitiveData: true, username: 'alice', password: 'secret' }
                ]);
            });
        });
    });

    describe('write', () => {
        beforeEach(() => {
            jest.clearAllMocks();
        });

        it('writes serializable properties to file system', async () => {
            mockSecureStore.save = jest.fn();

            await getHybridStore(logger).write({ entityName: 'dummy', id: '42', entity: new HasOnlyOrdinaryProps() });
            expect(mockSecureStore.save).not.toHaveBeenCalled();
            expect(mockFilesystemStore.write).not.toHaveBeenCalled();
        });

        it('writes serializable properties to file system', async () => {
            mockSecureStore.save = jest.fn();

            await getHybridStore(logger).write({ entityName: 'dummy', id: '42', entity: new HasSerializableProps() });
            expect(mockSecureStore.save).not.toHaveBeenCalled();
            expect(mockFilesystemStore.write).toHaveBeenCalledWith(
                expect.objectContaining({
                    entity: {
                        serializableProperty1: '1',
                        serializableProperty2: '2'
                    }
                })
            );
        });

        it('writes sensitive data to secure store', async () => {
            mockSecureStore.save = jest.fn();

            await getHybridStore(logger).write({ entityName: 'dummy', id: '42', entity: new HasSensitiveDataProps() });
            expect(mockFilesystemStore.write).not.toHaveBeenCalled();
            expect(mockSecureStore.save).toHaveBeenCalledWith(expect.anything(), expect.anything(), {
                sensitiveDataProperty1: '1',
                sensitiveDataProperty2: '2'
            });
        });

        it('writes serilizable props to filesystem & sensitive data to secure store', async () => {
            mockSecureStore.save = jest.fn();

            await getHybridStore(logger).write({
                entityName: 'dummy',
                id: '42',
                entity: new HasSerializableAndSensitiveDataProps()
            });
            expect(mockFilesystemStore.write).toHaveBeenCalledWith(
                expect.objectContaining({
                    entity: {
                        serializableProperty1: '1',
                        serializableProperty2: '2'
                    }
                })
            );
            expect(mockSecureStore.save).toHaveBeenCalledWith(expect.anything(), expect.anything(), {
                sensitiveDataProperty1: '1',
                sensitiveDataProperty2: '2'
            });
        });

        it('sensitive information is only stored in secure store (even if marked serialized)', async () => {
            mockSecureStore.save = jest.fn();

            await getHybridStore(logger).write({
                entityName: 'dummy',
                id: '42',
                entity: new HasSerializableAndSensitiveDataPropsWithDupes()
            });
            expect(mockFilesystemStore.write).toHaveBeenCalledWith(
                expect.objectContaining({
                    entity: {
                        serializableProperty1: '1',
                        serializableProperty2: '2'
                    }
                })
            );
            expect(mockSecureStore.save).toHaveBeenCalledWith(expect.anything(), expect.anything(), {
                sensitiveDataProperty1: '1',
                sensitiveDataProperty2: '2'
            });
        });

        it('deletes stale keychain entry when no sensitive properties are present', async () => {
            mockSecureStore.delete = jest.fn().mockResolvedValueOnce(true);

            await getHybridStore(logger).write({ entityName: 'dummy', id: '42', entity: new HasSerializableProps() });
            expect(mockSecureStore.save).not.toHaveBeenCalled();
            expect(mockSecureStore.delete).toHaveBeenCalledWith('fiori/v2/dummy', '42');
        });

        it('logs no keychain entry found when delete returns false', async () => {
            mockSecureStore.delete = jest.fn().mockResolvedValueOnce(false);

            await getHybridStore(logger).write({ entityName: 'dummy', id: '42', entity: new HasSerializableProps() });
            expect(mockSecureStore.save).not.toHaveBeenCalled();
            expect(mockSecureStore.delete).toHaveBeenCalledWith('fiori/v2/dummy', '42');
        });
    });

    describe('del', () => {
        beforeEach(() => {
            jest.clearAllMocks();
        });

        it('deletes properties from the filesystem', async () => {
            mockFilesystemStore.del.mockResolvedValueOnce(true);
            mockSecureStore.delete = jest.fn().mockResolvedValueOnce(false);

            await expect(getHybridStore(logger).del({ entityName: 'dummy', id: '42' })).resolves.toBeTrue();
        });

        it('deletes sensitive data from secure store', async () => {
            mockFilesystemStore.del.mockResolvedValueOnce(false);
            mockSecureStore.delete = jest.fn().mockResolvedValueOnce(true);

            await expect(getHybridStore(logger).del({ entityName: 'dummy', id: '42' })).resolves.toBeTrue();
        });

        it('deletes data from filesystem and secure store', async () => {
            mockFilesystemStore.del.mockResolvedValueOnce(true);
            mockSecureStore.delete = jest.fn().mockResolvedValueOnce(true);
            await expect(getHybridStore(logger).del({ entityName: 'dummy', id: '42' })).resolves.toBeTrue();
        });

        it('returns false if there is nothing to delete', async () => {
            mockFilesystemStore.del.mockResolvedValueOnce(false);
            mockSecureStore.delete = jest.fn().mockResolvedValueOnce(false);
            await expect(getHybridStore(logger).del({ entityName: 'dummy', id: '42' })).resolves.toBeFalse();
        });
    });
});
