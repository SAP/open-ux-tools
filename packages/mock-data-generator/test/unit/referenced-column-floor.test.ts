import { generateServiceForTesting } from '../../src/index.js';
import type { MockDataServiceRequest } from '../../src/types.js';

/**
 * Two entity sets with meaningless names: every `Bo` row must reference a `Ka` row through `Ka.Alt`, a nullable
 * string that is not the key of `Ka` and that no tier recognises.
 *
 * @param altNullable whether the referenced column is nullable
 * @returns the request
 */
function request(altNullable: boolean): MockDataServiceRequest {
    const content = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices>
<Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Zq">
<EntityType Name="Ka"><Key><PropertyRef Name="ID"/></Key>
  <Property Name="ID" Type="Edm.String" MaxLength="10" Nullable="false"/>
  <Property Name="Alt" Type="Edm.String" MaxLength="10" Nullable="${altNullable}"/></EntityType>
<EntityType Name="Bo"><Key><PropertyRef Name="ID"/></Key>
  <Property Name="ID" Type="Edm.String" MaxLength="10" Nullable="false"/>
  <Property Name="Kid" Type="Edm.String" MaxLength="10" Nullable="false"/>
  <NavigationProperty Name="to_Ka" Type="Zq.Ka"><ReferentialConstraint Property="Kid" ReferencedProperty="Alt"/></NavigationProperty>
</EntityType>
<EntityContainer Name="C"><EntitySet Name="Kas" EntityType="Zq.Ka"/>
  <EntitySet Name="Bos" EntityType="Zq.Bo"><NavigationPropertyBinding Path="to_Ka" Target="Kas"/></EntitySet>
</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
    return {
        metadata: { format: 'edmx', content },
        service: { urlPath: '/zq', odataVersion: '4.0' },
        targets: [
            { name: 'Kas', kind: 'entity-set' },
            { name: 'Bos', kind: 'entity-set' }
        ],
        existingData: {}
    };
}

describe('a column another entity set references', () => {
    it.each([true, false])(
        'holds distinct values to reference, so referencing rows are kept (nullable %s)',
        async (altNullable) => {
            // Given a required reference to a non-key string column no tier knows a value for
            // When both entity sets are generated
            const result = await generateServiceForTesting(request(altNullable), { seed: 1, rowsPerEntity: 6 });

            // Then the referenced column holds one value per row, and every referencing row is kept and resolves
            const alts = result.resources.Kas.map(({ Alt }) => Alt);
            expect(alts.every((value) => typeof value === 'string' && value.length > 0)).toBe(true);
            expect(new Set(alts).size).toBe(alts.length);
            expect(result.resources.Bos).toHaveLength(6);
            expect(result.resources.Bos.every(({ Kid }) => alts.includes(Kid))).toBe(true);
            expect(result.diagnostics.map(({ code }) => code)).not.toContain(
                'ROW_COUNT_REDUCED_UNSATISFIABLE_REFERENCE_DOMAIN'
            );
        }
    );
});
