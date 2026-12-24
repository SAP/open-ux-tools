// provides a "language" according to the eslint documentation (see https://eslint.org/docs/latest/extend/languages) to deal with fiori elements apps
// in contrast to usual eslint languages, this one does not deal only with one file but with a set of files belonging to one app (e.g. manifest.json, annotations, ...)

import { pathToFileURL } from 'node:url';
import type { File, Language, LanguageContext, LanguageOptions, OkParseResult, ParseResult } from '@eslint/core';

import type { AnyNode, DocumentNode } from '@humanwhocodes/momoa';
import { visitorKeys as jsonVisitorKeys, parse as parseJson } from '@humanwhocodes/momoa';

import type { DocumentCstNode } from '@xml-tools/parser';
import { parse as parseXml } from '@xml-tools/parser';
import { buildAst } from '@xml-tools/ast';
import type { XMLAstNode, XMLDocument, XMLToken } from '@xml-tools/ast';
import type { AnnotationFile, AnyNode as AnyAnnotationNode } from '@sap-ux/odata-annotation-core';
import { ANNOTATION_FILE_TYPE } from '@sap-ux/odata-annotation-core';
import { normalizePath } from '@sap-ux/project-access';
import { FioriJSONSourceCode } from './json/source-code.js';
import { FioriXMLSourceCode, visitorKeys as xmlVisitorKeys } from './xml/source-code.js';
import { ProjectContext } from '../project-context/project-context.js';
import { FioriAnnotationSourceCode, visitorKeys as annotationVisitorKeys } from './annotations/source-code.js';
import { DiagnosticCache } from './diagnostic-cache.js';
import { FioriChangeSourceCode } from './change/source-code.js';
import { FioriI18nSourceCode, parseI18nToAst, visitorKeys as i18nVisitorKeys } from './i18n/source-code.js';
import type { I18nDocument, I18nNode } from './i18n/source-code.js';

export type FioriLanguageOptions = {};
export type FioriSourceCode =
    FioriJSONSourceCode | FioriXMLSourceCode | FioriAnnotationSourceCode | FioriChangeSourceCode | FioriI18nSourceCode;
export type RootNode = DocumentNode | XMLDocument | I18nDocument;
export type Node = AnyNode | XMLAstNode | XMLToken | AnyAnnotationNode | I18nNode;

export type FioriParseResultAst = {
    context: ProjectContext;
    uri: string;
    document:
        | {
              type: 'json';
              root: DocumentNode;
          }
        | {
              type: 'xml';
              root: XMLDocument;
          }
        | {
              type: 'annotation';
              root: AnnotationFile;
          }
        | {
              type: 'change';
              root: DocumentNode;
          }
        | {
              type: 'i18n';
              root: I18nDocument;
          };
};

/**
 * Language implementation for Fiori Elements applications.
 * Provides parsing and validation for manifest.json, XML annotations, and CDS annotation files.
 * Unlike typical ESLint languages, this operates on a set of related files that comprise a Fiori app.
 */
export class FioriLanguage implements Language<{
    LangOptions: FioriLanguageOptions;
    Code: FioriSourceCode;
    RootNode: FioriParseResultAst;
    Node: Node;
}> {
    fileType = 'text' as const;
    lineStart = 1 as const;
    columnStart = 1 as const;
    nodeTypeKey = 'type';

    /**
     * Validates language options for the Fiori language.
     * Currently no validation is performed.
     *
     * @param _languageOptions - Language options to validate
     */
    validateLanguageOptions(_languageOptions: FioriLanguageOptions): void {} // NOSONAR - Empty method required by ESLint Language interface

    visitorKeys = {
        ...xmlVisitorKeys,
        ...Object.fromEntries(jsonVisitorKeys),
        ...annotationVisitorKeys,
        ...i18nVisitorKeys
    };

    /**
     * Parses a Fiori file (manifest.json, XML annotations, or CDS annotations).
     * Determines file type and creates appropriate AST representation.
     *
     * @param file - File to parse
     * @param _context - Language context (unused)
     * @returns Parse result containing AST and project context
     */
    parse(file: File, _context: LanguageContext<FioriLanguageOptions>): ParseResult<FioriParseResultAst> {
        const text = typeof file.body === 'string' ? file.body : new TextDecoder().decode(file.body);
        const path = normalizePath(file.path);
        const uri = pathToFileURL(path).toString();
        // currently this does not work well in ESLint extension,
        // because it triggers this on window focus change and cache is cleared even though file hasn't change
        // similar problem is also with project context update in general
        DiagnosticCache.clear(uri);
        let projectContext: ProjectContext;
        try {
            projectContext = ProjectContext.updateFile(uri, text);
        } catch (e) {
            // an exception here would stop the whole ESLint run, not only the check of this file
            return {
                ok: false,
                errors: [
                    {
                        line: 0,
                        column: 0,
                        message: `Failed to parse file ${path}: ${(e as Error).message}`
                    }
                ]
            };
        }
        const document = projectContext.index.documents[uri];
        if (!document) {
            return this.parseText(text, projectContext, uri, path);
        }
        return this.getParsedDocument(document, projectContext, uri, path);
    }

    /**
     * Gets the parsed representation of a Fiori document.
     *
     * @param document - The document to parse
     * @param projectContext - The project context containing the document
     * @param uri - The URI of the document
     * @param path - The file path of the document
     * @returns The parse result containing the FioriParseResultAst
     */
    private getParsedDocument(
        document: ProjectContext['documents'][string],
        projectContext: ProjectContext,
        uri: string,
        path: string
    ): ParseResult<FioriParseResultAst> {
        if (document.type === 'Document') {
            return {
                ok: true,
                ast: {
                    uri,
                    context: projectContext,
                    document: {
                        type: path.endsWith('.change') ? 'change' : 'json',
                        root: document
                    }
                }
            };
        } else if (document.type === 'XMLDocument') {
            return {
                ok: true,
                ast: {
                    uri,
                    context: projectContext,
                    document: {
                        type: 'xml',
                        root: document
                    }
                }
            };
        } else if (document.type === ANNOTATION_FILE_TYPE) {
            return {
                ok: true,
                ast: {
                    uri,
                    context: projectContext,
                    document: {
                        type: 'annotation',
                        root: document
                    }
                }
            };
        }
        throw new Error('Unsupported document type');
    }

    /**
     * Parses the given text as a Fiori document.
     *
     * @param text - The text content of the document
     * @param projectContext - The project context containing the document
     * @param uri - The URI of the document
     * @param path - The file path of the document
     * @returns The parse result containing the FioriParseResultAst
     */
    private parseText(
        text: string,
        projectContext: ProjectContext,
        uri: string,
        path: string
    ): ParseResult<FioriParseResultAst> {
        if (path.endsWith('.change') || path.endsWith('.json')) {
            try {
                const content = parseJson(text, {
                    mode: 'json',
                    ranges: true,
                    tokens: true,
                    allowTrailingCommas: false
                });
                return {
                    ok: true,
                    ast: {
                        uri,
                        context: projectContext,
                        document: {
                            type: path.endsWith('.change') ? 'change' : 'json',
                            root: content
                        }
                    }
                };
            } catch (e) {
                return {
                    ok: false,
                    errors: [
                        {
                            line: 0,
                            column: 0,
                            message: `Failed to parse file ${path}: ${(e as Error).message}`
                        }
                    ]
                };
            }
        }
        if (path.endsWith('.xml')) {
            try {
                const { cst, tokenVector } = parseXml(text);
                const ast = buildAst(cst as DocumentCstNode, tokenVector);
                return {
                    ok: true,
                    ast: {
                        uri,
                        context: projectContext,
                        document: {
                            type: 'xml',
                            root: ast
                        }
                    }
                };
            } catch (e) {
                return {
                    ok: false,
                    errors: [
                        {
                            line: 0,
                            column: 0,
                            message: `Failed to parse XML file ${path}: ${(e as Error).message}`
                        }
                    ]
                };
            }
        }
        if (path.endsWith('.cds')) {
            // NOSONAR - TODO: add warning for orphaned cds files
            // we're not checking files that are not part of a fiori app, but we don't want to throw either?
            // other option is to let user add such files to ignore list in eslint config
            return {
                ok: true,
                ast: {
                    uri,
                    context: projectContext,
                    document: {
                        type: 'annotation',
                        root: {
                            type: 'annotation-file',
                            references: [],
                            targets: [],
                            uri
                        }
                    }
                }
            };
        }
        if (path.endsWith('.properties')) {
            return {
                ok: true,
                ast: {
                    uri,
                    context: projectContext,
                    document: {
                        type: 'i18n',
                        root: parseI18nToAst(text)
                    }
                }
            };
        }
        return {
            ok: false,
            errors: [
                {
                    line: 0,
                    column: 0,
                    message: `File ${path} is not part of a Fiori project or could not be indexed.`
                }
            ]
        };
    }

    /**
     * Creates SourceCode object that ESLint uses to work with a file.
     *
     * @param file - The file to create SourceCode for.
     * @param parseResult - The result of parsing the file.
     * @returns A SourceCode instance.
     */
    createSourceCode(file: File, parseResult: OkParseResult<FioriParseResultAst>): FioriSourceCode {
        const text = typeof file.body === 'string' ? file.body : new TextDecoder().decode(file.body);
        const document = parseResult.ast.document;
        if (document.type === 'json') {
            // Return a minimal SourceCode object as a placeholder
            return new FioriJSONSourceCode({
                text,
                ast: document.root,
                projectContext: parseResult.ast.context,
                uri: parseResult.ast.uri
            });
        } else if (document.type === 'xml') {
            return new FioriXMLSourceCode({
                text,
                ast: document.root,
                projectContext: parseResult.ast.context
            });
        } else if (document.type === 'annotation') {
            return new FioriAnnotationSourceCode({
                text,
                ast: document.root,
                projectContext: parseResult.ast.context
            });
        } else if (document.type === 'change') {
            return new FioriChangeSourceCode({
                text,
                ast: document.root,
                projectContext: parseResult.ast.context,
                uri: parseResult.ast.uri
            });
        } else if (document.type === 'i18n') {
            return new FioriI18nSourceCode({
                text,
                ast: document.root,
                projectContext: parseResult.ast.context,
                uri: parseResult.ast.uri
            });
        }
        throw new Error('Unsupported parse result AST type');
    }

    defaultLanguageOptions?: LanguageOptions;

    //matchesSelectorClass(className: string, node: unknown, ancestry: unknown[]): boolean {}

    //normalizeLanguageOptions(languageOptions: LanguageOptions): LanguageOptions {}
}
