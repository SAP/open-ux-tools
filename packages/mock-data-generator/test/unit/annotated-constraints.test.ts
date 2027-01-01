import { generateServiceForTesting } from '../../src/index.js';
import { generationRelationships } from '../../src/schema/relationships.js';
import { parseEdmx } from '../../src/schema/edmx.js';

/** A record that references another by fields named differently at both ends. */
interface ReferencingService {
    source: string;
    fields: ReadonlyArray<string>;
    navigation: string;
    target: string;
    keys: ReadonlyArray<string>;
}

/** Three domains and one service whose names mean nothing. */
const SERVICES: Record<string, ReferencingService> = {
    finance: { source: 'Payment', fields: ['PaidBy'], navigation: '_Payer', target: 'User', keys: ['UserID'] },
    health: { source: 'Stay', fields: ['Site', 'Bed'], navigation: '_Place', target: 'Ward', keys: ['Clinic', 'No'] },
    logistics: { source: 'Parcel', fields: ['ShipTo'], navigation: '_Dest', target: 'Depot', keys: ['Code'] },
    meaningless: { source: 'Qa', fields: ['Qb', 'Qc'], navigation: '_Qd', target: 'Qe', keys: ['Qf', 'Qg'] }
};

/** Where a service writes the annotation: on the navigation, or in an `Annotations` element that targets it. */
type Placement = 'inline' | 'external';

/**
 * A service whose navigation declares its constraint only as `Common.ReferentialConstraint`.
 *
 * @param service names of the service
 * @param placement where the annotation is written
 * @param referenced writes the referenced property's path; by default a path through the navigation
 * @returns the EDMX document
 */
function annotatedService(
    service: ReferencingService,
    placement: Placement = 'external',
    referenced = (key: string): string => `${service.navigation}/${key}`
): string {
    const { source, fields, navigation, target, keys } = service;
    const strings = (names: ReadonlyArray<string>): string =>
        names.map((name) => `<Property Name="${name}" Type="Edm.String" Nullable="false" MaxLength="10"/>`).join('');
    const records = fields.map(
        (field, index) =>
            `<Record><PropertyValue Property="Property" PropertyPath="${field}"/><PropertyValue Property="ReferencedProperty" PropertyPath="${referenced(keys[index])}"/></Record>`
    );
    const annotation = `<Annotation Term="SAP__common.ReferentialConstraint"><Collection>${records.join('')}</Collection></Annotation>`;
    return `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:Reference Uri="x"><edmx:Include Namespace="com.sap.vocabularies.Common.v1" Alias="SAP__common"/></edmx:Reference><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo" Alias="SAP__self">
<EntityType Name="${source}"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>${strings(fields)}
<NavigationProperty Name="${navigation}" Type="Demo.${target}">${placement === 'inline' ? annotation : ''}</NavigationProperty></EntityType>
<EntityType Name="${target}"><Key>${keys.map((key) => `<PropertyRef Name="${key}"/>`).join('')}</Key>${strings(keys)}</EntityType>
<EntityContainer Name="C"><EntitySet Name="Sources" EntityType="Demo.${source}"><NavigationPropertyBinding Path="${navigation}" Target="Targets"/></EntitySet><EntitySet Name="Targets" EntityType="Demo.${target}"/></EntityContainer>
${placement === 'external' ? `<Annotations Target="SAP__self.${source}/${navigation}">${annotation}</Annotations>` : ''}</Schema></edmx:DataServices></edmx:Edmx>`;
}

describe('a navigation whose constraint is only an annotation', () => {
    const cases = Object.entries(SERVICES).flatMap(([domain, service]) =>
        (['inline', 'external'] as const).map((placement) => [domain, placement, service] as const)
    );

    it.each(cases)('is a declared reference (%s, %s)', (_domain, placement, service) => {
        // Given fields that share no name with the key they reference
        const { fields, keys } = service;
        // When the metadata is read
        const relationships = generationRelationships(parseEdmx(annotatedService(service, placement)));
        // Then the annotation gives the reference, as a ReferentialConstraint element does
        expect(relationships).toEqual([
            expect.objectContaining({
                fromEntitySet: 'Sources',
                toEntitySet: 'Targets',
                provenance: 'explicit',
                mappings: fields.map((field, index) => ({ sourceProperty: field, targetProperty: keys[index] }))
            })
        ]);
    });

    it.each(Object.entries(SERVICES))('leads every generated row to an existing one (%s)', async (_domain, service) => {
        const { fields, keys } = service;
        // When rows are generated
        const { resources } = await generateServiceForTesting(
            {
                metadata: { format: 'edmx', content: annotatedService(service) },
                service: { urlPath: '/x', odataVersion: '4.0' },
                targets: ['Sources', 'Targets'].map((name) => ({ name, kind: 'entity-set' as const })),
                existingData: {}
            },
            { rowsPerEntity: 5, seed: 1 }
        );
        // Then every reference resolves
        const targets = new Set(resources.Targets.map((row) => JSON.stringify(keys.map((key) => row[key]))));
        resources.Sources.forEach((row) =>
            expect(targets).toContain(JSON.stringify(fields.map((field) => row[field])))
        );
    });

    it('accepts the referenced property without the navigation, and ignores one of another entity', () => {
        const { meaningless } = SERVICES;
        const read = (referenced: (key: string) => string): number =>
            generationRelationships(parseEdmx(annotatedService(meaningless, 'external', referenced))).length;
        // Given a plain property name, and a path that leaves the target
        // When the metadata is read
        // Then only the first is a reference
        expect(read((key) => key)).toBe(1);
        expect(read((key) => `_Other/${key}`)).toBe(0);
    });
});
