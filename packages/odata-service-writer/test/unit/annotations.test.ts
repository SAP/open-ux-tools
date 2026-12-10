import fsExtra from 'fs-extra';
import path, { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const { readFile } = fsExtra;
import {
    getAnnotationNamespaces,
    removeAnnotationsFromCDSFiles,
    removeRemoteServiceAnnotationXmlFiles,
    updateCdsFilesWithAnnotations,
    writeRemoteServiceAnnotationXmlFiles
} from '../../src/data/annotations.js';
import type { Editor } from 'mem-fs-editor';
import { create } from 'mem-fs-editor';
import { create as createStorage } from 'mem-fs';
import type { CdsAnnotationsInfo, EdmxAnnotationsInfo } from '../../src/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('metadata parsing', () => {
    let testDataPath,
        metadata: string,
        annotationsMultipleRef: string,
        annotationSingleRef: string,
        multischemaMetadata: string,
        invalidEdmx: string,
        missingSchema: string,
        metadatav401: string;

    beforeAll(async () => {
        testDataPath = join(__dirname, '../test-data/annotations-test');
        metadata = await readFile(join(testDataPath, 'metadata.xml'), 'utf-8');
        annotationsMultipleRef = await readFile(join(testDataPath, 'annotations_multiple_refs.xml'), 'utf-8');
        annotationSingleRef = await readFile(join(testDataPath, 'annotations_single_ref.xml'), 'utf-8');
        multischemaMetadata = await readFile(join(testDataPath, 'multiple_schemas.xml'), 'utf-8');
        invalidEdmx = await readFile(join(testDataPath, 'bad_metadata.xml'), 'utf-8');
        missingSchema = await readFile(join(testDataPath, 'missing_schema.xml'), 'utf-8');
        metadatav401 = await readFile(join(testDataPath, 'metadata_v401.xml'), 'utf-8');
    });

    it('getAnnotationNamespaces: metadata parsing', () => {
        expect(() => {
            getAnnotationNamespaces({ metadata: invalidEdmx });
        }).toThrow(/Unparseable XML was specified:/);
        expect(getAnnotationNamespaces({ metadata: missingSchema })).toEqual([]);

        expect(getAnnotationNamespaces({ metadata: multischemaMetadata })).toEqual([
            { namespace: 'SEPMRA_PROD_MAN', alias: '' },
            { namespace: 'SEPMRA_PROD_MAN_1', alias: '' }
        ]);
        expect(getAnnotationNamespaces({ metadata })).toEqual([{ namespace: 'SEPMRA_PROD_MAN', alias: '' }]);
    });

    it('getAnnotationNamespaces: annotations alias parsing', () => {
        // Check annotations defined in array
        expect(
            getAnnotationNamespaces({
                metadata: metadata,
                annotations: [{ technicalName: 'TEST_ANNOTATIONS', xml: annotationsMultipleRef }]
            })
        ).toEqual([{ namespace: 'SEPMRA_PROD_MAN', alias: 'SAP' }]);
        // Check annotations defined ar single object
        expect(
            getAnnotationNamespaces({
                metadata: metadata,
                annotations: { technicalName: 'TEST_ANNOTATIONS', xml: annotationsMultipleRef }
            })
        ).toEqual([{ namespace: 'SEPMRA_PROD_MAN', alias: 'SAP' }]);
        expect(
            getAnnotationNamespaces({
                metadata: metadata,
                annotations: { technicalName: 'TEST_ANNOTATIONS', xml: annotationSingleRef }
            })
        ).toEqual([{ namespace: 'SEPMRA_PROD_MAN', alias: 'SAP_Products' }]);
        expect(
            getAnnotationNamespaces({
                metadata: multischemaMetadata,
                annotations: { technicalName: 'TEST_ANNOTATIONS', xml: annotationsMultipleRef }
            })
        ).toEqual([
            { namespace: 'SEPMRA_PROD_MAN', alias: 'SAP' },
            { namespace: 'SEPMRA_PROD_MAN_1', alias: '' }
        ]);
        expect(
            getAnnotationNamespaces({
                metadata: metadatav401,
                annotations: { technicalName: 'TEST_ANNOTATIONS', xml: metadatav401 }
            })
        ).toEqual([{ namespace: 'com.sap.gateway.srvd.dmo.test_dte_root_o401.v0001', alias: 'SAP__self' }]);
    });
});

describe('updates cds files correctly', () => {
    let fs: Editor;
    beforeEach(async () => {
        fs = create(createStorage());
    });
    it('writes annotation cds files correctly', async () => {
        const annotationsInfo: CdsAnnotationsInfo = {
            cdsFileContents: '"using AdminService as service from \'../../srv/admin-service\';"',
            projectPath: 'testProject',
            appPath: 'webapp',
            projectName: 'annotations'
        };
        const annotationPath = join('./testProject/webapp/annotations', 'annotations.cds');
        await updateCdsFilesWithAnnotations(annotationsInfo, fs);
        const annotationCds = fs.read(annotationPath);
        expect(annotationCds).toEqual(annotationsInfo.cdsFileContents);
        // Convert the annotation path to the services path
        const serviceCdsPath = join(path.dirname(annotationPath).replace('annotations', ''), 'services.cds');
        const serviceCds = fs.read(serviceCdsPath);
        expect(serviceCds).toContain(`using from './annotations/annotations';`);
    });

    it('writes annotation cds files correctly for multiple annotations', async () => {
        const annotationsInfo: CdsAnnotationsInfo[] = [
            {
                cdsFileContents: '"using AdminService as service from \'../../srv/admin-service\';"',
                projectPath: 'testProject',
                appPath: 'webapp',
                projectName: 'annotations'
            },
            {
                cdsFileContents: '"using IncidentService as service from \'../../srv/incidentservice\';"',
                projectPath: 'testProject',
                appPath: 'webapp',
                projectName: 'annotations'
            }
        ];
        const annotationsPath = join('./testProject/webapp/annotations', 'annotations.cds');
        await updateCdsFilesWithAnnotations(annotationsInfo, fs);
        const annotationCds = fs.read(annotationsPath);
        expect(annotationCds).toContain(annotationsInfo[0].cdsFileContents);
        expect(annotationCds).toContain(annotationsInfo[1].cdsFileContents);
        // Convert the annotation path to the services path
        const serviceCdsPath = path.join(path.dirname(annotationsPath).replace('annotations', ''), 'services.cds');
        const serviceCds = fs.read(serviceCdsPath);
        expect(serviceCds).toContain(`using from './annotations/annotations';`);
    });
});

describe('removeAnnotationsFromCDSFiles', () => {
    let fs: Editor;
    beforeEach(async () => {
        fs = create(createStorage());
    });
    it('removes from annotation cds files correctly', async () => {
        const annotationsInfo: CdsAnnotationsInfo = {
            cdsFileContents: '"using AdminService as service from \'../../srv/admin-service\';"',
            projectPath: 'testProject',
            appPath: 'webapp',
            projectName: 'annotations'
        };
        const annotationPath = join('./testProject/webapp/annotations', 'annotations.cds');

        // Write annotation file
        await updateCdsFilesWithAnnotations(annotationsInfo, fs);
        let annotationCds = fs.read(annotationPath);
        expect(annotationCds).toEqual(annotationsInfo.cdsFileContents);

        // Remove from annotation file
        await removeAnnotationsFromCDSFiles(annotationsInfo, fs);
        annotationCds = fs.read(annotationPath);
        expect(annotationCds).toEqual('');

        // Convert the annotation path to the services path
        const serviceCdsPath = join(dirname(annotationPath).replace('annotations', ''), 'services.cds');
        const serviceCds = fs.read(serviceCdsPath);
        expect(serviceCds).not.toContain(`using from './annotations/annotations';`);
    });

    it('removes from annotations cds files correctly for multiple annotations', async () => {
        const annotationsInfo: CdsAnnotationsInfo[] = [
            {
                cdsFileContents: '"using AdminService as service from \'../../srv/admin-service\';"',
                projectPath: 'testProject',
                appPath: 'webapp',
                projectName: 'annotations'
            },
            {
                cdsFileContents: '"using IncidentService as service from \'../../srv/incidentservice\';"',
                projectPath: 'testProject',
                appPath: 'webapp',
                projectName: 'annotations'
            }
        ];
        const annotationsPath = join('./testProject/webapp/annotations', 'annotations.cds');

        // Write annotation file
        await updateCdsFilesWithAnnotations(annotationsInfo, fs);
        let annotationCds = fs.read(annotationsPath);
        expect(annotationCds).toContain(annotationsInfo[0].cdsFileContents);
        expect(annotationCds).toContain(annotationsInfo[1].cdsFileContents);

        // Remove from annotation file
        await removeAnnotationsFromCDSFiles(annotationsInfo, fs);
        annotationCds = fs.read(annotationsPath);
        expect(annotationCds).not.toContain(annotationsInfo[0].cdsFileContents);
        expect(annotationCds).not.toContain(annotationsInfo[1].cdsFileContents);

        // Convert the annotation path to the services path
        const serviceCdsPath = join(dirname(annotationsPath).replace('annotations', ''), 'services.cds');
        const serviceCds = fs.read(serviceCdsPath);
        expect(serviceCds).not.toContain(`using from './annotations/annotations';`);
    });
});

describe('removeRemoteServiceAnnotationXmlFiles', () => {
    let fs: Editor;
    beforeEach(async () => {
        fs = create(createStorage());
    });

    it('removes service annotations', async () => {
        const serviceAnnotationPath = join('', 'webapp', 'localService', 'mainService', 'annotation1.xml');
        fs.write(serviceAnnotationPath, '<?xml version="1.0" encoding="utf-8"?></edmx:Edmx>');
        const differentServiceAnnotationPath = join(
            '',
            'webapp',
            'localService',
            'differentService',
            'annotation1.xml'
        );
        fs.write(differentServiceAnnotationPath, '<?xml version="1.0" encoding="utf-8"?></edmx:Edmx>');
        await removeRemoteServiceAnnotationXmlFiles(fs, '', 'mainService', [
            {
                name: 'annotation1',
                technicalName: 'annotation1',
                xml: '<?xml version="1.0" encoding="utf-8"?></edmx:Edmx>'
            }
        ]);
        expect(fs.exists(serviceAnnotationPath)).toBe(false);
        expect(fs.exists(differentServiceAnnotationPath)).toBe(true);
    });

    describe('writeRemoteServiceAnnotationXmlFiles - empty DataServices validation', () => {
        it('enriches annotation XML with empty DataServices by adding default Schema', async () => {
            const emptyDataServicesXml = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
    <edmx:Reference Uri="https://test.example/vocab.xml">
        <edmx:Include Namespace="test.vocab.v1" Alias="TestVocab"/>
    </edmx:Reference>
    <edmx:Reference Uri="/test/service/$metadata">
        <edmx:Include Namespace="test.service.v1" Alias="TestService"/>
    </edmx:Reference>
    <edmx:DataServices>
    </edmx:DataServices>
</edmx:Edmx>`;

            const annotation = {
                name: 'testAnnotation',
                technicalName: 'test_annotation',
                xml: emptyDataServicesXml
            };

            await writeRemoteServiceAnnotationXmlFiles(fs, '', 'testService', annotation);

            const writtenPath = join('', 'webapp', 'localService', 'testService', 'testAnnotation.xml');
            expect(fs.exists(writtenPath)).toBe(true);

            const writtenContent = fs.read(writtenPath);
            // Should contain Schema element with local namespace
            expect(writtenContent).toContain('<Schema');
            expect(writtenContent).toContain('Namespace="local"');
            expect(writtenContent).toContain('</Schema>');
        });

        it('does not modify annotation XML that already has Schema element', async () => {
            const validXml = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
    <edmx:DataServices>
        <Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="existing.namespace">
            <Annotations Target="test.entity">
            </Annotations>
        </Schema>
    </edmx:DataServices>
</edmx:Edmx>`;

            const annotation = {
                name: 'validAnnotation',
                technicalName: 'valid_annotation',
                xml: validXml
            };

            await writeRemoteServiceAnnotationXmlFiles(fs, '', 'testService', annotation);

            const writtenPath = join('', 'webapp', 'localService', 'testService', 'validAnnotation.xml');
            const writtenContent = fs.read(writtenPath);

            // Should preserve existing namespace
            expect(writtenContent).toContain('Namespace="existing.namespace"');
            // Should not contain the default 'local' namespace
            expect(writtenContent).not.toContain('Namespace="local"');
        });

        it('handles array of annotations with mixed empty and valid DataServices', async () => {
            const emptyXml = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
    <edmx:DataServices>
    </edmx:DataServices>
</edmx:Edmx>`;

            const validXml = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
    <edmx:DataServices>
        <Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="valid.namespace">
        </Schema>
    </edmx:DataServices>
</edmx:Edmx>`;

            const annotations = [
                {
                    name: 'emptyAnnotation',
                    technicalName: 'empty_annotation',
                    xml: emptyXml
                },
                {
                    name: 'validAnnotation',
                    technicalName: 'valid_annotation',
                    xml: validXml
                }
            ];

            await writeRemoteServiceAnnotationXmlFiles(fs, '', 'testService', annotations);

            // Check empty annotation was enriched
            const emptyPath = join('', 'webapp', 'localService', 'testService', 'emptyAnnotation.xml');
            const emptyContent = fs.read(emptyPath);
            expect(emptyContent).toContain('Namespace="local"');

            // Check valid annotation was preserved
            const validPath = join('', 'webapp', 'localService', 'testService', 'validAnnotation.xml');
            const validContent = fs.read(validPath);
            expect(validContent).toContain('Namespace="valid.namespace"');
        });

        it('handles undefined xml by passing through unchanged', async () => {
            const annotation: Partial<EdmxAnnotationsInfo> = {
                name: 'undefinedAnnotation',
                technicalName: 'undefined_annotation',
                xml: undefined
            };

            await writeRemoteServiceAnnotationXmlFiles(fs, '', 'testService', annotation as EdmxAnnotationsInfo);

            const writtenPath = join('', 'webapp', 'localService', 'testService', 'undefinedAnnotation.xml');
            expect(fs.exists(writtenPath)).toBe(false);
        });

        it('handles empty string xml by passing through unchanged', async () => {
            const annotation: EdmxAnnotationsInfo = {
                name: 'emptyAnnotation',
                technicalName: 'empty_annotation',
                xml: ''
            };

            await writeRemoteServiceAnnotationXmlFiles(fs, '', 'testService', annotation);

            const writtenPath = join('', 'webapp', 'localService', 'testService', 'emptyAnnotation.xml');
            expect(fs.exists(writtenPath)).toBe(false);
        });

        it('handles self-closing DataServices tag', async () => {
            const selfClosingXml = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
    <edmx:DataServices/>
</edmx:Edmx>`;

            const annotation = {
                name: 'selfClosingAnnotation',
                technicalName: 'self_closing_annotation',
                xml: selfClosingXml
            };

            await writeRemoteServiceAnnotationXmlFiles(fs, '', 'testService', annotation);

            const writtenPath = join('', 'webapp', 'localService', 'testService', 'selfClosingAnnotation.xml');
            const writtenContent = fs.read(writtenPath);
            expect(writtenContent).toContain('<Schema');
            expect(writtenContent).toContain('Namespace="local"');
        });

        it('handles DataServices with attributes', async () => {
            const attributedXml = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
    <edmx:DataServices xmlns:m="http://schemas.microsoft.com/ado/2007/08/dataservices/metadata" m:DataServiceVersion="1.0">
    </edmx:DataServices>
</edmx:Edmx>`;

            const annotation = {
                name: 'attributedAnnotation',
                technicalName: 'attributed_annotation',
                xml: attributedXml
            };

            await writeRemoteServiceAnnotationXmlFiles(fs, '', 'testService', annotation);

            const writtenPath = join('', 'webapp', 'localService', 'testService', 'attributedAnnotation.xml');
            const writtenContent = fs.read(writtenPath);
            expect(writtenContent).toContain('<Schema');
            expect(writtenContent).toContain('Namespace="local"');
        });

        it('handles DataServices with comments only', async () => {
            const commentOnlyXml = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
    <edmx:DataServices><!-- No schema defined --></edmx:DataServices>
</edmx:Edmx>`;

            const annotation = {
                name: 'commentAnnotation',
                technicalName: 'comment_annotation',
                xml: commentOnlyXml
            };

            await writeRemoteServiceAnnotationXmlFiles(fs, '', 'testService', annotation);

            const writtenPath = join('', 'webapp', 'localService', 'testService', 'commentAnnotation.xml');
            const writtenContent = fs.read(writtenPath);
            expect(writtenContent).toContain('<Schema');
            expect(writtenContent).toContain('Namespace="local"');
        });

        it('handles alternate namespace prefix', async () => {
            const alternatePrefixXml = `<e:Edmx xmlns:e="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
    <e:DataServices>
    </e:DataServices>
</e:Edmx>`;

            const annotation = {
                name: 'alternatePrefixAnnotation',
                technicalName: 'alternate_prefix_annotation',
                xml: alternatePrefixXml
            };

            await writeRemoteServiceAnnotationXmlFiles(fs, '', 'testService', annotation);

            const writtenPath = join('', 'webapp', 'localService', 'testService', 'alternatePrefixAnnotation.xml');
            const writtenContent = fs.read(writtenPath);
            expect(writtenContent).toContain('<Schema');
            expect(writtenContent).toContain('Namespace="local"');
        });

        it('handles unparseable XML by passing through unchanged', async () => {
            const badXml = '<not-valid-xml';

            const annotation = {
                name: 'badXmlAnnotation',
                technicalName: 'bad_xml_annotation',
                xml: badXml
            };

            await writeRemoteServiceAnnotationXmlFiles(fs, '', 'testService', annotation);

            const writtenPath = join('', 'webapp', 'localService', 'testService', 'badXmlAnnotation.xml');
            // xmlFormatter will handle the error, but our enrichment should not throw
            expect(fs.exists(writtenPath)).toBe(true);
        });

        it('handles DataServices with multiple consecutive comments', async () => {
            // Tests the iterative comment removal (CodeQL incomplete sanitization fix)
            // Multiple comments should all be removed, leaving empty DataServices
            const multipleCommentsXml = `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0">
    <edmx:Reference Uri="https://test.example/vocab.xml">
        <edmx:Include Namespace="test.vocab" Alias="TV"/>
    </edmx:Reference>
    <edmx:DataServices>
        <!-- comment 1 -->
        <!-- comment 2 -->
        <!-- comment 3 -->
    </edmx:DataServices>
</edmx:Edmx>`;

            const annotation = {
                name: 'multipleCommentsAnnotation',
                technicalName: 'multiple_comments_annotation',
                xml: multipleCommentsXml
            };

            await writeRemoteServiceAnnotationXmlFiles(fs, '', 'testService', annotation);

            const writtenPath = join('', 'webapp', 'localService', 'testService', 'multipleCommentsAnnotation.xml');
            const writtenContent = fs.read(writtenPath);
            expect(writtenContent).toContain('<Schema');
            expect(writtenContent).toContain('Namespace="local"');
            // Verify original Reference is preserved
            expect(writtenContent).toContain('Uri="https://test.example/vocab.xml"');
        });
    });
});
