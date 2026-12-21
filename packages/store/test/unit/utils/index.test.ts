import { pick, getBackendSystemType } from '../../../src/utils/index.js';
import type { BackendSystem } from '../../../src/entities/backend-system.js';
import { SystemType } from '../../../src/types.js';

describe('pick', () => {
    it('returns undefined when called on undefined target', () => {
        expect(pick(undefined, 'prop1', 'prop2')).toBeUndefined();
    });

    it('returns undefined when called with no properties', () => {
        expect(pick({ a: 1, b: 2 })).toBeUndefined();
    });

    it('returns a subset of the properties', () => {
        expect(pick({ a: 1, b: 2, c: 3 }, 'a', 'b')).toEqual({ a: 1, b: 2 });
    });

    it('returns all the properties, if asked for', () => {
        expect(pick({ a: 1, b: 2, c: 3 }, 'a', 'c', 'b')).toEqual({ a: 1, b: 2, c: 3 });
    });

    it('returns all the properties, including undefined values, if asked for', () => {
        expect(pick({ a: 1, b: undefined, c: 3 }, 'a', 'c', 'b')).toEqual({ a: 1, b: undefined, c: 3 });
    });

    it('non-existent props get an undefined value', () => {
        const o: { a: number; b?: string; c: number; d?: string } = { a: 1, b: undefined, c: 3 };
        expect(pick(o, 'a', 'd', 'b')).toEqual({ a: 1, b: undefined, d: undefined });
    });
});

describe('getBackendSystemType', () => {
    it('should return OnPrem for on-prem reentrance ticket system', () => {
        const system = {
            authenticationType: 'reentranceTicket',
            systemType: SystemType.AbapOnPrem
        } as BackendSystem;
        expect(getBackendSystemType(system)).toBe(SystemType.AbapOnPrem);
    });

    it('should return AbapCloud for cloud reentrance ticket system without explicit systemType', () => {
        const system = {
            authenticationType: 'reentranceTicket'
        } as BackendSystem;
        expect(getBackendSystemType(system)).toBe(SystemType.AbapCloud);
    });

    it('should return AbapCloud for cloud reentrance ticket system with AbapCloud systemType', () => {
        const system = {
            authenticationType: 'reentranceTicket',
            systemType: SystemType.AbapCloud
        } as BackendSystem;
        expect(getBackendSystemType(system)).toBe(SystemType.AbapCloud);
    });

    it('should return OnPrem for basic auth system', () => {
        const system = {
            authenticationType: 'basic'
        } as BackendSystem;
        expect(getBackendSystemType(system)).toBe(SystemType.AbapOnPrem);
    });

    it('should return AbapCloud for service key system', () => {
        const system = {
            serviceKeys: { url: 'https://example.com' }
        } as BackendSystem;
        expect(getBackendSystemType(system)).toBe(SystemType.AbapCloud);
    });

    it('should return undefined when authenticationType does not match any known type', () => {
        const system = {
            authenticationType: 'oauth2ClientCredential'
        } as BackendSystem;
        expect(getBackendSystemType(system)).toBeUndefined();
    });
});
