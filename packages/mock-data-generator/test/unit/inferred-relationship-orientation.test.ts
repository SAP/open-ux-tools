import { generateServiceForTesting } from '../../src/index.js';
import { generationRelationships } from '../../src/generation/deterministic.js';
import { parseEdmx } from '../../src/schema/edmx.js';

/**
 * A to-many navigation without a referential constraint whose target is keyed by the source's whole key alone, so the
 * inferred relationship is turned around: the target rows reference the source rows.
 *
 * @param names the entity, key, count and navigation names
 * @param names.source the source entity type
 * @param names.target the target entity type
 * @param names.key the shared key
 * @param names.count the source's count field
 * @param names.navigation the to-many navigation
 * @returns the metadata
 */
function metadata(names: { source: string; target: string; key: string; count: string; navigation: string }): string {
    const { source, target, key, count, navigation } = names;
    return `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices>
<Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Ms">
<EntityType Name="${source}"><Key><PropertyRef Name="${key}"/></Key><Property Name="${key}" Type="Edm.String" MaxLength="10" Nullable="false"/><Property Name="${count}" Type="Edm.Int32"/><NavigationProperty Name="${navigation}" Type="Collection(Ms.${target})"/></EntityType>
<EntityType Name="${target}"><Key><PropertyRef Name="${key}"/></Key><Property Name="${key}" Type="Edm.String" MaxLength="10" Nullable="false"/><Property Name="Mq" Type="Edm.Int32" Nullable="false"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="${source}s" EntityType="Ms.${source}"><NavigationPropertyBinding Path="${navigation}" Target="${target}s"/></EntitySet><EntitySet Name="${target}s" EntityType="Ms.${target}"/></EntityContainer>
</Schema></edmx:DataServices></edmx:Edmx>`;
}

describe('inferred relationship orientation', () => {
    it('makes a turned-around relationship point at one row', () => {
        // given a to-many navigation whose target is keyed by the source's whole key
        const graph = parseEdmx(metadata({ source: 'Ma', target: 'Mb', key: 'Mk', count: 'Mc', navigation: 'Mn' }));

        // when the relationship is oriented for generation
        const [relationship] = generationRelationships(graph);

        // then the target rows reference one source row each
        expect(relationship).toMatchObject({ fromEntitySet: 'Mbs', toEntitySet: 'Mas', targetCardinality: 'one' });
    });

    it('counts the rows that reference a row through a turned-around relationship', async () => {
        // given a count field of the rows that the turned-around relationship references
        const content = metadata({
            source: 'Order',
            target: 'Item',
            key: 'OrderID',
            count: 'NumberOfItems',
            navigation: 'to_Items'
        });

        // when both sets are generated
        const result = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content },
                service: { urlPath: '/orientation', odataVersion: '4.0' },
                targets: [
                    { name: 'Orders', kind: 'entity-set' },
                    { name: 'Items', kind: 'entity-set' }
                ],
                existingData: {}
            },
            { seed: 1, rowsPerEntity: 6 }
        );

        // then each order counts the items that reference it
        const items = result.resources.Items ?? [];
        for (const order of result.resources.Orders ?? []) {
            expect(order.NumberOfItems).toBe(items.filter((item) => item.OrderID === order.OrderID).length);
        }
    });
});
