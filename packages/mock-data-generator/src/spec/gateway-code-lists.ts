/** A code list the metadata is written for. */
interface CodeListDeclaration {
    kind: 'currency' | 'unit';
    /** The entity set, an OData simple identifier. */
    collectionPath: string;
}

const NAMESPACE = 'com.sap.gateway.default.iwbep.common.v0001';

/** The entity types of the SAP Gateway code lists, with the annotations UI5 reads from their keys. */
const ENTITY_TYPES: Readonly<Record<CodeListDeclaration['kind'], Readonly<{ name: string; edmx: string }>>> = {
    currency: {
        name: 'Currency',
        edmx: `<EntityType Name="Currency">
        <Key>
          <PropertyRef Name="CurrencyCode"/>
        </Key>
        <Property Name="CurrencyCode" Type="Edm.String" Nullable="false" MaxLength="5">
          <Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="Text"/>
          <Annotation Term="com.sap.vocabularies.Common.v1.UnitSpecificScale" Path="DecimalPlaces"/>
          <Annotation Term="com.sap.vocabularies.CodeList.v1.StandardCode" Path="ISOCode"/>
        </Property>
        <Property Name="ISOCode" Type="Edm.String" Nullable="false" MaxLength="3"/>
        <Property Name="Text" Type="Edm.String" Nullable="false" MaxLength="15"/>
        <Property Name="DecimalPlaces" Type="Edm.Byte" Nullable="false"/>
      </EntityType>`
    },
    unit: {
        name: 'UnitOfMeasure',
        edmx: `<EntityType Name="UnitOfMeasure">
        <Key>
          <PropertyRef Name="UnitCode"/>
        </Key>
        <Property Name="UnitCode" Type="Edm.String" Nullable="false" MaxLength="3">
          <Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="Text"/>
          <Annotation Term="com.sap.vocabularies.Common.v1.UnitSpecificScale" Path="DecimalPlaces"/>
          <Annotation Term="com.sap.vocabularies.CodeList.v1.StandardCode" Path="ISOCode"/>
          <Annotation Term="com.sap.vocabularies.CodeList.v1.ExternalCode" Path="ExternalCode"/>
        </Property>
        <Property Name="ISOCode" Type="Edm.String" Nullable="false" MaxLength="3"/>
        <Property Name="ExternalCode" Type="Edm.String" Nullable="false" MaxLength="3"/>
        <Property Name="Text" Type="Edm.String" Nullable="false" MaxLength="30"/>
        <Property Name="DecimalPlaces" Type="Edm.Int16"/>
      </EntityType>`
    }
};

/**
 * The metadata of the SAP Gateway service that holds the currency and unit code lists, reduced to those lists. A host
 * that stores no copy of the service gets it, so that a mock server serves the lists and UI5 shows the amounts.
 *
 * @param codeLists the code lists of one service folder
 * @returns the EDMX document
 */
export function gatewayCodeListMetadata(codeLists: ReadonlyArray<CodeListDeclaration>): string {
    const kinds = new Set(codeLists.map(({ kind }) => kind));
    const entityTypes = [...kinds].map((kind) => ENTITY_TYPES[kind].edmx);
    const entitySets = new Map(codeLists.map(({ collectionPath, kind }) => [collectionPath, ENTITY_TYPES[kind].name]));
    return `<?xml version="1.0" encoding="utf-8"?>
<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx">
  <edmx:DataServices>
    <Schema Namespace="${NAMESPACE}" Alias="SAP__self" xmlns="http://docs.oasis-open.org/odata/ns/edm">
      ${entityTypes.join('\n      ')}
      <EntityContainer Name="Container">
        ${[...entitySets].map(([name, type]) => `<EntitySet Name="${name}" EntityType="${NAMESPACE}.${type}"/>`).join('\n        ')}
      </EntityContainer>
    </Schema>
  </edmx:DataServices>
</edmx:Edmx>
`;
}
