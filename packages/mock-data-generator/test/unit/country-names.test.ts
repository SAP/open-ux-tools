import { generateServiceForTesting } from '../../src/index.js';
import type { MockDataGeneratorRuntime, MockDataRow, SemanticClassification } from '../../src/types.js';

/**
 * A classifier that names the role of one field.
 *
 * @param field the field
 * @param role its role
 * @returns the runtime
 */
function classifierRuntime(field: string, role: string): MockDataGeneratorRuntime {
    return {
        classifier: {
            fingerprint: 'country-names-test',
            classify: async ({ propertyName }): Promise<SemanticClassification> =>
                propertyName === field
                    ? { role, confidence: 1, source: 'classifier' }
                    : { role: 'unknown', confidence: 1, source: 'unknown', top: [{ role: 'unknown', confidence: 1 }] }
        }
    };
}

/**
 * Generate an entity set `Places` keyed by a number, whose country code has its text in another field.
 *
 * @param service what the metadata declares
 * @param service.odataVersion the protocol version
 * @param service.code the name of the code
 * @param service.text the name of the text field
 * @param service.maxLength the length of the text field
 * @returns the generated rows
 */
async function placesOf({
    odataVersion,
    code,
    text,
    maxLength = 50
}: {
    odataVersion: '2.0' | '4.0';
    code: string;
    text: string;
    maxLength?: number;
}): Promise<ReadonlyArray<MockDataRow>> {
    const key = '<Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>';
    const container =
        '<EntityContainer Name="Container"><EntitySet Name="Places" EntityType="Test.Place"/></EntityContainer>';
    const textField = `<Property Name="${text}" Type="Edm.String" MaxLength="${maxLength}"/>`;
    const content =
        odataVersion === '2.0'
            ? `<edmx:Edmx xmlns:edmx="http://schemas.microsoft.com/ado/2007/06/edmx" Version="1.0"><edmx:DataServices><Schema xmlns="http://schemas.microsoft.com/ado/2008/09/edm" xmlns:sap="http://www.sap.com/Protocols/SAPData" Namespace="Test"><EntityType Name="Place">${key}<Property Name="${code}" Type="Edm.String" MaxLength="3" sap:text="${text}"/>${textField}</EntityType>${container}</Schema></edmx:DataServices></edmx:Edmx>`
            : `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Test"><EntityType Name="Place">${key}<Property Name="${code}" Type="Edm.String" MaxLength="3"><Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="${text}"/></Property>${textField}</EntityType>${container}</Schema></edmx:DataServices></edmx:Edmx>`;
    const { resources } = await generateServiceForTesting(
        {
            metadata: { format: 'edmx', content },
            service: { urlPath: '/places', odataVersion },
            targets: [{ name: 'Places', kind: 'entity-set' }],
            existingData: {}
        },
        { seed: 1, rowsPerEntity: 12 },
        classifierRuntime(code, 'country')
    );
    return resources.Places;
}

describe('the text of a country code', () => {
    const names = new Intl.DisplayNames('en', { type: 'region' });

    it.each([
        { odataVersion: '2.0' as const, code: 'ShipToCountry', text: 'ShipToCountryName' },
        { odataVersion: '4.0' as const, code: 'ShipToCountry', text: 'ShipToCountryName' },
        { odataVersion: '2.0' as const, code: 'Qb', text: 'Qc' },
        { odataVersion: '4.0' as const, code: 'Qb', text: 'Qc' }
    ])('is the name of the country ($code in OData $odataVersion)', async ({ odataVersion, code, text }) => {
        // Given a country code, once with a name that says so and once without
        // When its rows are generated
        const rows = await placesOf({ odataVersion, code, text });
        // Then each shows the name of the country it holds
        expect(new Set(rows.map((row) => row[code])).size).toBeGreaterThan(1);
        expect(rows.map((row) => row[text])).toEqual(rows.map((row) => names.of(String(row[code]))));
    });

    it('is the start of that name in a field too short for it', async () => {
        // Given a text field of six characters
        // When its rows are generated
        const rows = await placesOf({
            odataVersion: '2.0',
            code: 'ClinicCountry',
            text: 'ClinicCountryName',
            maxLength: 6
        });
        // Then it holds the start of the country name, not the name of another country
        expect(rows.map((row) => row.ClinicCountryName)).toEqual(
            rows.map((row) => names.of(String(row.ClinicCountry))?.slice(0, 6).trimEnd())
        );
    });
});
