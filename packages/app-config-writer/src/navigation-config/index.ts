import type { Manifest, ManifestNamespace } from '@sap-ux/project-access';
import type { Editor } from 'mem-fs-editor';
import { create as createStorage } from 'mem-fs';
import { create } from 'mem-fs-editor';
import { mergeObjects } from '@sap-ux/ui5-config';
import { NAV_CONFIG_NS, t } from '../i18n.js';
import { readManifest } from '../common/utils.js';

/**
 * Adds a basic inbound navigation configuration to the application manifest.
 *
 * @param appRootPath app path
 * @param inboundConfig the inbound configuration to be written
 * @param inboundConfig.semanticObject semantic object
 * @param inboundConfig.action action
 * @param inboundConfig.title Represents a title; to make this property language dependent (recommended), use a key in double curly brackets '{{key}}' and add to i18n file
 * @param inboundConfig.subTitle optional, Represents a subtitle; to make this property language dependent (recommended), use a key in double curly brackets '{{key}}' and add to i18n file
 * @param overwrite overwrite existing config
 * @param fs file system reference
 * @returns file system reference
 */
export async function generateInboundNavigationConfig(
    appRootPath: string,
    { semanticObject, action, title, subTitle }: ManifestNamespace.Inbound[string],
    overwrite = false,
    fs?: Editor
): Promise<Editor> {
    if (!fs) {
        fs = create(createStorage());
    }
    const { manifest, manifestPath } = await readManifest(appRootPath, fs);
    const inboundKey = `${semanticObject}-${action}`;

    if (!overwrite && manifest['sap.app'].crossNavigation?.inbounds[inboundKey]) {
        throw Error(t('error.inboundExists', { inboundKey, ns: NAV_CONFIG_NS }));
    }

    const inbound = {
        [inboundKey]: {
            semanticObject,
            action,
            title,
            subTitle,
            signature: {
                parameters: {},
                additionalParameters: 'allowed'
            }
        }
    };
    const crossNavigation: Manifest['sap.app']['crossNavigation'] = Object.assign(
        manifest['sap.app'].crossNavigation ?? {},
        {
            inbounds: mergeObjects(manifest['sap.app'].crossNavigation?.inbounds, inbound)
        }
    );

    // `mergeObjects` (lodash merge) skips `undefined` source values, so when overwriting an
    // existing inbound a cleared title/subTitle would otherwise retain the stale value. Remove
    // any falsy (`undefined`, `''`, `null`) value explicitly so the manifest falls back to
    // `sap.app/title`; this is a public export, so callers must not be required to pre-coerce.
    const mergedInbound = crossNavigation.inbounds[inboundKey];
    if (!title) {
        delete mergedInbound.title;
    }
    if (!subTitle) {
        delete mergedInbound.subTitle;
    }

    // Write the full manifest (rather than `extendJSON`) so removed title/subTitle keys are not
    // re-merged from the existing file content when overwriting. NOTE: `writeJSON` replaces the
    // entire stored manifest with this in-memory snapshot, so this function must run last in any
    // generator chain that mutates `manifest.json`; writes made after `readManifest` would be lost.
    Object.assign(manifest['sap.app'], { crossNavigation });
    fs.writeJSON(manifestPath, manifest);
    return fs;
}
