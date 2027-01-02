import { generateServiceForTesting, validateGeneratedResult } from '../../src/index.js';
import type { MockDataServiceRequest, SftGenerator } from '../../src/types.js';
import { placeholderImage } from '../../src/generation/image-urls.js';
import { semanticValueIsValid } from '../../src/generation/semantic-plan.js';
import type { SchemaProperty } from '../../src/schema/graph.js';

// Invented, public-safe service model with meaningless names. A field annotated `UI.IsImageURL` is shown as an image,
// so its value must be an address a browser loads as one; a name or flag the model writes there breaks the image.

const metadata = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Z">
<EntityType Name="Qm"><Key><PropertyRef Name="ID"/></Key>
<Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="Qd" Type="Edm.String"/>
<Property Name="Qs" Type="Edm.String" MaxLength="12"/>
<Property Name="Qt" Type="Edm.String" MaxLength="40"/>
</EntityType>
<EntityContainer Name="C"><EntitySet Name="Qms" EntityType="Z.Qm"/></EntityContainer>
<Annotations Target="Z.Qm/Qd"><Annotation Term="UI.IsImageURL" Bool="true"/></Annotations>
<Annotations Target="Z.Qm/Qs"><Annotation Term="UI.IsImageURL"/></Annotations>
</Schema></edmx:DataServices></edmx:Edmx>`;

const request: MockDataServiceRequest = {
    metadata: { format: 'edmx', content: metadata },
    service: { urlPath: '/z', odataVersion: '4.0' },
    targets: [{ name: 'Qms', kind: 'entity-set' }],
    existingData: {}
};

const IMAGE = /^data:image\/svg\+xml;base64,[A-Za-z0-9+/]+=*$/u;

function decoded(value: unknown): string {
    return Buffer.from(String(value).slice(String(value).indexOf(',') + 1), 'base64').toString('utf8');
}

describe('image address fields', () => {
    it('hold an image that renders without a network request', async () => {
        // given a field annotated as an image address
        const options = { mode: 'deterministic', seed: 4, rowsPerEntity: 6 } as const;

        // when rows are generated
        const result = await generateServiceForTesting(request, options);

        // then every value is a self-contained SVG image, and the rows do not all show the same one
        const values = result.resources.Qms.map(({ Qd }) => Qd);
        expect(values.every((value) => typeof value === 'string' && IMAGE.test(value))).toBe(true);
        expect(values.every((value) => decoded(value).startsWith('<svg '))).toBe(true);
        expect(new Set(values).size).toBeGreaterThan(1);
        // and a field too short for an image keeps a value of its own; an unannotated field is untouched
        expect(result.resources.Qms.every(({ Qs }) => typeof Qs !== 'string' || !Qs.startsWith('data:'))).toBe(true);
        expect(result.resources.Qms.every(({ Qt }) => typeof Qt !== 'string' || !Qt.startsWith('data:'))).toBe(true);
        expect(() => validateGeneratedResult(request, result, options)).not.toThrow();
    });

    it('replace what the model writes there', async () => {
        // given a model that writes a flag into the image field
        const flags: SftGenerator = {
            fingerprint: 'flags',
            generate: async (input) => ({
                rows: Array.from({ length: input.rowCount }, () =>
                    Object.fromEntries(input.fields.map(({ name }) => [name, name === 'Qd' ? 'TRUE' : 'Zorb Vemp']))
                )
            })
        };
        const options = { seed: 4, rowsPerEntity: 6, sftModelRows: 6 } as const;

        // when rows are generated
        const result = await generateServiceForTesting(request, options, {
            sft: flags,
            candidateVerifier: { fingerprint: 'accepts', verifyBatch: async (pairs) => pairs.map(() => true) }
        });

        // then the image field holds images, not the flag
        expect(result.resources.Qms.every(({ Qd }) => typeof Qd === 'string' && IMAGE.test(Qd))).toBe(true);
    });

    it('are web addresses to the url role only where the field shows an image', () => {
        // given an image address field and a plain address field
        const field = (annotations: SchemaProperty['annotations']): SchemaProperty => ({
            name: 'Qu',
            declaredType: 'Edm.String',
            primitiveType: 'string',
            nullable: true,
            isKey: false,
            annotations
        });
        const image = field([{ term: 'com.sap.vocabularies.UI.v1.IsImageURL', value: true }]);
        const plain = field([]);

        // when a placeholder image is checked against the url role
        const value = placeholderImage('Qms:Qu:0');

        // then only the image field accepts it, and both accept a web address
        expect(semanticValueIsValid('url', image, value)).toBe(true);
        expect(semanticValueIsValid('url', plain, value)).toBe(false);
        expect(semanticValueIsValid('url', plain, 'https://example.com/qz')).toBe(true);
        expect(semanticValueIsValid('url', image, 'data:text/html;base64,PHA+')).toBe(false);
    });
});
