import { banksWithoutServiceNames } from '../../src/generation/concept-values.js';
import type { SchemaGraph } from '../../src/schema/graph.js';
import type { ConceptBank } from '../../src/types.js';

const graphWith = (name: string, label: string): SchemaGraph => ({
    namespace: 'Demo',
    entities: [
        {
            name: 'Record',
            entitySetName: 'Records',
            properties: [{ name, label, annotations: [], primitiveType: 'string', nullable: true, isKey: false }]
        }
    ],
    relationships: []
});

describe('banks of a service', () => {
    it.each([
        { domain: 'hospital', name: 'WardRound', label: 'Ward Round', kept: 'Night Shift' },
        { domain: 'library', name: 'ReturnDesk', label: 'Return Desk', kept: 'Reading Room' },
        { domain: 'port', name: 'BerthPlan', label: 'Berth Plan', kept: 'Crane Schedule' },
        { domain: 'meaningless', name: 'Xw1', label: 'Qor Vex', kept: 'Zul Mip' }
    ])('lack the values that name a field of the service ($domain)', ({ name, label, kept }) => {
        // Given a bank that holds the label of a field of the service
        const requested: string[] = [];
        const bank: ConceptBank = {
            id: 'label',
            name: 'label',
            valueKind: 'name',
            types: ['string'],
            values: [label, kept]
        };
        const bankFor = banksWithoutServiceNames(
            (id) => {
                requested.push(id);
                return id === bank.id ? bank : undefined;
            },
            graphWith(name, label)
        );
        // When the bank is read twice, then only the other value is left and the bank was reduced once
        expect(bankFor('label')?.values).toEqual([kept]);
        expect(bankFor('label')?.values).toEqual([kept]);
        expect(requested).toEqual(['label']);
        expect(bankFor('missing')).toBeUndefined();
    });
});
