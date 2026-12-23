import { utcMilliseconds } from '../../src/spec/odata.js';

describe('utcMilliseconds', () => {
    it('reads a timestamp without a time zone as UTC', () => {
        // given OData V2 Edm.DateTime values, which carry no zone, when they are read, then they are UTC instants
        expect(utcMilliseconds('2024-03-01T10:00:00')).toBe(Date.UTC(2024, 2, 1, 10));
        expect(utcMilliseconds('2024-03-01T10:00:00.250')).toBe(Date.UTC(2024, 2, 1, 10, 0, 0, 250));
    });

    it('keeps the zone a value declares and reads a date as UTC midnight', () => {
        expect(utcMilliseconds('2024-03-01T10:00:00Z')).toBe(Date.UTC(2024, 2, 1, 10));
        expect(utcMilliseconds('2024-03-01T10:00:00+02:00')).toBe(Date.UTC(2024, 2, 1, 8));
        expect(utcMilliseconds('2024-03-01')).toBe(Date.UTC(2024, 2, 1));
        expect(utcMilliseconds('not a date')).toBeNaN();
    });
});
