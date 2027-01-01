import { generateServiceForTesting } from '../../src/index.js';
import { compileSemanticPlan, shareLinkedRoles } from '../../src/generation/semantic-plan.js';
import { parseEdmx } from '../../src/schema/edmx.js';
import type { JsonValue, SemanticClassification } from '../../src/types.js';

/** A record that shows the text of a code beside the code, and the value help both come from. */
interface ListedService {
    record: string;
    code: string;
    text: string;
    helpKey: string;
    helpText: string;
}

/** Three domains and one service whose names mean nothing. */
const SERVICES: Record<'finance' | 'health' | 'logistics' | 'meaningless', ListedService> = {
    finance: { record: 'Payment', code: 'PaidBy', text: 'PaidByFullName', helpKey: 'BNAME', helpText: 'TECHDESC' },
    health: { record: 'Admission', code: 'Doctor', text: 'DoctorFullName', helpKey: 'Id', helpText: 'Caption' },
    logistics: { record: 'Shipment', code: 'Driver', text: 'DriverFullName', helpKey: 'Nr', helpText: 'Lbl' },
    meaningless: { record: 'Qa', code: 'Qb', text: 'Qc', helpKey: 'Qd', helpText: 'Qe' }
};

/**
 * The metadata of a listed service. The owner's text comes from the text the value help gives its key.
 *
 * @param service names of the service
 * @returns the EDMX document
 */
function listedService(service: ListedService): string {
    const { record, code, text, helpKey, helpText } = service;
    return `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="${record}"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/>
<Property Name="${code}" Type="Edm.String" MaxLength="12"><Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="${text}"/>
<Annotation Term="com.sap.vocabularies.Common.v1.ValueList"><Record><PropertyValue Property="CollectionPath" String="Helps"/><PropertyValue Property="Parameters"><Collection>
<Record Type="com.sap.vocabularies.Common.v1.ValueListParameterInOut"><PropertyValue Property="LocalDataProperty" PropertyPath="${code}"/><PropertyValue Property="ValueListProperty" String="${helpKey}"/></Record>
</Collection></PropertyValue></Record></Annotation></Property>
<Property Name="${text}" Type="Edm.String" MaxLength="80"/></EntityType>
<EntityType Name="Help"><Key><PropertyRef Name="${helpKey}"/></Key>
<Property Name="${helpKey}" Type="Edm.String" MaxLength="12" Nullable="false"><Annotation Term="com.sap.vocabularies.Common.v1.Text" Path="${helpText}"/></Property>
<Property Name="${helpText}" Type="Edm.String" MaxLength="80"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="Records" EntityType="Demo.${record}"/><EntitySet Name="Helps" EntityType="Demo.Help"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`;
}

const decision = (role: string): SemanticClassification => ({ role, source: 'lexical-fallback', confidence: 1 });

/**
 * The role the value-help text gets when only some fields have one.
 *
 * @param service names of the service
 * @param roles detected roles by `EntitySet.Property`
 * @returns the role, or undefined without one
 */
function helpTextRole(service: ListedService, roles: Record<string, string>): string | undefined {
    const detected = new Map(Object.entries(roles).map(([key, role]) => [key, decision(role)]));
    const shared = shareLinkedRoles(parseEdmx(listedService(service)), detected);
    return shared.get(`Helps.${service.helpText}`)?.role;
}

describe('a field that supplies another field', () => {
    it.each(Object.entries(SERVICES))('has the role of its reader (%s)', (_domain, service) => {
        // Given a value-help text without a role, whose reader holds the name of a person
        const roles = { [`Records.${service.text}`]: 'person_full_name' };
        // When roles are shared along the link
        // Then both ends hold the names of persons
        expect(helpTextRole(service, roles)).toBe('person_full_name');
    });

    it.each(['business_identifier', 'plant', 'year', 'date'])('takes no %s role, as it owns its codes', (role) => {
        // Given a reader with the role of a code, a number or a date
        const { text } = SERVICES.meaningless;
        // When roles are shared
        // Then the source stays without a role
        expect(helpTextRole(SERVICES.meaningless, { [`Records.${text}`]: role })).toBeUndefined();
    });

    it.each(Object.entries(SERVICES))(
        'gives its key the role of the reader when it is only an identifier (%s)',
        (_domain, service) => {
            // Given a value-help key known as some identifier, whose reader holds a user
            const reader = `Records.${service.code}`;
            const key = `Helps.${service.helpKey}`;
            const roleOfKey = (keyRole: string, readerRole: string): string | undefined =>
                shareLinkedRoles(
                    parseEdmx(listedService(service)),
                    new Map([
                        [key, decision(keyRole)],
                        [reader, decision(readerRole)]
                    ])
                ).get(key)?.role;
            // When roles are shared along the link, then the key holds users, unless it is known as something else
            expect(roleOfKey('business_identifier', 'audit_user')).toBe('audit_user');
            expect(roleOfKey('plant', 'audit_user')).toBe('plant');
            // And a role no key may have stays with the reader
            expect(roleOfKey('business_identifier', 'person_full_name')).toBe('business_identifier');
        }
    );

    it.each(Object.entries(SERVICES))(
        'keeps the users of a value help whose text reads as a description (%s)',
        (_domain, service) => {
            // Given a value help that identifies something and calls the names of its rows a description
            const graph = parseEdmx(listedService(service));
            const reader = `Records.${service.code}`;
            const key = `Helps.${service.helpKey}`;
            const planOf = (readerRole: string): ReturnType<typeof compileSemanticPlan> => {
                const detected = new Map([
                    [reader, decision(readerRole)],
                    [`Records.${service.text}`, decision('description')],
                    [key, decision('business_identifier')],
                    [`Helps.${service.helpText}`, decision('description')]
                ]);
                return compileSemanticPlan(graph, shareLinkedRoles(graph, detected), []);
            };
            // When its reader holds a user, then both hold users, and the text of a user is no description
            const users = planOf('audit_user');
            expect(users.get(reader)?.role).toBe('audit_user');
            expect(users.get(key)?.role).toBe('audit_user');
            expect(users.get(`Helps.${service.helpText}`)?.role).toBe('unknown');
            // And a code of the application still needs a domain that says which codes there are
            expect(planOf('object_type').get(key)?.role).toBe('unknown');
        }
    );

    it('has the role its readers agree on, whether or not other readers have one', () => {
        // Given two records that read one value-help text
        const { record, text } = SERVICES.meaningless;
        const content = listedService(SERVICES.meaningless);
        const start = content.indexOf(`<EntityType Name="${record}">`);
        const second = content
            .slice(start, content.indexOf('</EntityType>') + '</EntityType>'.length)
            .replace(`Name="${record}"`, 'Name="Second"');
        const graph = parseEdmx(
            content
                .replace('<EntityContainer Name="C">', `${second}<EntityContainer Name="C">`)
                .replace('</EntityContainer>', '<EntitySet Name="Seconds" EntityType="Demo.Second"/></EntityContainer>')
        );
        const roleOf = (roles: Record<string, string>): string | undefined => {
            const detected = new Map(Object.entries(roles).map(([key, role]) => [key, decision(role)]));
            return shareLinkedRoles(graph, detected).get(`Helps.${SERVICES.meaningless.helpText}`)?.role;
        };
        const first = { [`Records.${text}`]: 'person_full_name' };
        // When roles are shared
        // Then a reader without a role is no objection, one with another role is
        expect(roleOf(first)).toBe('person_full_name');
        expect(roleOf({ ...first, [`Seconds.${text}`]: 'person_full_name' })).toBe('person_full_name');
        expect(roleOf({ ...first, [`Seconds.${text}`]: 'org_name' })).toBeUndefined();
    });

    it.each(Object.entries(SERVICES))(
        'passes its role on to the other sources of a reader (%s)',
        (_domain, service) => {
            // Given a record text that two codes show, each from a value help of its own, of which one names organizations
            const { text, helpKey, helpText } = service;
            const content = listedService(service);
            const second = content
                .slice(content.indexOf('<EntityType Name="Help">'), content.lastIndexOf('</EntityType>'))
                .replace('Name="Help"', 'Name="Other"');
            const start = content.indexOf(`<Property Name="${service.code}"`);
            const code = content.slice(start, content.indexOf('</Property>', start) + '</Property>'.length);
            const other = code
                .replaceAll(`"${service.code}"`, '"OtherCode"')
                .replace('String="Helps"', 'String="Others"');
            const graph = parseEdmx(
                content
                    .replace(code, `${code}${other}`)
                    .replace('<EntityContainer Name="C">', `${second}</EntityType><EntityContainer Name="C">`)
                    .replace(
                        '</EntityContainer>',
                        '<EntitySet Name="Others" EntityType="Demo.Other"/></EntityContainer>'
                    )
            );
            const roles = new Map([[`Others.${helpText}`, decision('org_name')]]);
            // When roles are shared along the links
            const shared = shareLinkedRoles(graph, roles);
            // Then the record's text and the first value help hold organizations too, and no key does
            expect(shared.get(`Records.${text}`)?.role).toBe('org_name');
            expect(shared.get(`Helps.${helpText}`)?.role).toBe('org_name');
            expect(shared.get(`Helps.${helpKey}`)).toBeUndefined();
        }
    );

    it('keeps the role it has', () => {
        const { text, helpText } = SERVICES.meaningless;
        // Given a source and a reader with different roles
        const roles = { [`Records.${text}`]: 'person_full_name', [`Helps.${helpText}`]: 'org_name' };
        // When roles are shared
        // Then the source keeps its own
        expect(helpTextRole(SERVICES.meaningless, roles)).toBe('org_name');
    });

    it.each(['finance', 'health', 'logistics'] as const)(
        'is generated with the values of its reader, not with placeholders (%s)',
        async (domain) => {
            // Given a value help whose text column says nothing about its content
            const service = SERVICES[domain];
            const content = listedService(service);
            // When rows are generated
            const { resources } = await generateServiceForTesting(
                {
                    metadata: { format: 'edmx', content },
                    service: { urlPath: '/x', odataVersion: '4.0' },
                    targets: ['Records', 'Helps'].map((name) => ({ name, kind: 'entity-set' as const })),
                    existingData: {}
                },
                { rowsPerEntity: 6, seed: 1 }
            );
            // Then the value help lists persons, and every record shows the person its code stands for
            const helps = new Map<JsonValue, JsonValue>(
                resources.Helps.map((row) => [row[service.helpKey], row[service.helpText]])
            );
            helps.forEach((text) => expect(text).toMatch(/^\p{Lu}\p{L}+ \p{Lu}\p{L}+/u));
            resources.Records.forEach((row) => expect(row[service.text]).toBe(helps.get(row[service.code])));
        }
    );

    it.each(['finance', 'health', 'logistics'] as const)(
        'keeps its own text where a supplied value-help row has none (%s)',
        async (domain) => {
            // Given supplied value-help rows, of which one has lost its text
            const service = SERVICES[domain];
            const rows = [
                { [service.helpKey]: 'A1', [service.helpText]: 'Ada Berg' },
                { [service.helpKey]: 'A2' },
                { [service.helpKey]: 'A3', [service.helpText]: 'Cleo Dahl' }
            ];
            // When records are generated
            const { resources } = await generateServiceForTesting(
                {
                    metadata: { format: 'edmx', content: listedService(service) },
                    service: { urlPath: '/x', odataVersion: '4.0' },
                    targets: ['Records', 'Helps'].map((name) => ({ name, kind: 'entity-set' as const })),
                    existingData: {
                        Helps: { contributor: { present: false }, initialRows: { source: 'json', present: true, rows } }
                    }
                },
                { rowsPerEntity: 6, seed: 1 }
            );
            // Then the code without a text stands for one person in every record, and the others for the listed ones
            const shown = (code: string): JsonValue[] => [
                ...new Set(
                    resources.Records.filter((row) => row[service.code] === code).map((row) => row[service.text])
                )
            ];
            expect(shown('A1')).toEqual(['Ada Berg']);
            expect(shown('A2')).toEqual([expect.stringMatching(/^\p{Lu}\p{L}+ \p{Lu}\p{L}+/u)]);
            expect(shown('A3')).toEqual(['Cleo Dahl']);
        }
    );
});
