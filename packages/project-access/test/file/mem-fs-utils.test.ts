import { join } from 'node:path';
import { create as createStorage } from 'mem-fs';
import { create } from 'mem-fs-editor';
import { renameInStore } from '../../src/file/index.js';

const toGitignore = (relPath: string): string => relPath.replace(/gitignore\.tmpl$/, '.gitignore');

describe('renameInStore', () => {
    test('moves the content to the renamed path and leaves a deleted entry behind', () => {
        const fs = create(createStorage());
        const base = join('/', 'proj');
        fs.write(join(base, 'gitignore.tmpl'), 'node_modules');
        fs.write(join(base, 'other.txt'), 'untouched');

        renameInStore(fs, base, toGitignore);

        const dump = fs.dump(base);
        expect(dump['.gitignore']).toEqual({ contents: 'node_modules', state: 'modified' });
        expect(dump['gitignore.tmpl']).toEqual({ contents: null, state: 'deleted' });
        expect(dump['other.txt']).toEqual({ contents: 'untouched', state: 'modified' });
    });

    test.each(['my (app)', 'proj[1]', 'a{b,c}'])('works when the base path contains glob characters: %s', (folder) => {
        const fs = create(createStorage());
        const base = join('/', 'x', folder);
        fs.write(join(base, 'gitignore.tmpl'), 'node_modules');

        renameInStore(fs, base, toGitignore);

        expect(fs.read(join(base, '.gitignore'))).toBe('node_modules');
        expect(fs.dump(base)['gitignore.tmpl']).toEqual({ contents: null, state: 'deleted' });
    });

    test('preserves binary content', () => {
        const fs = create(createStorage());
        const base = join('/', 'proj');
        const binary = Buffer.from([0x00, 0xff, 0x80, 0x7f]);
        fs.write(join(base, 'icon.tmpl'), binary);

        renameInStore(fs, base, (relPath) => relPath.replace('.tmpl', '.png'));

        expect(Buffer.compare(fs.read(join(base, 'icon.png'), { raw: true }), binary)).toBe(0);
    });

    test('skips entries that are already deleted and unchanged names', () => {
        const fs = create(createStorage());
        const base = join('/', 'proj');
        fs.write(join(base, 'gitignore.tmpl'), 'node_modules');
        fs.delete(join(base, 'gitignore.tmpl'));
        fs.write(join(base, 'keep.txt'), 'keep');

        renameInStore(fs, base, toGitignore);

        const dump = fs.dump(base);
        expect(dump['.gitignore']).toBeUndefined();
        expect(dump['keep.txt']).toEqual({ contents: 'keep', state: 'modified' });
    });
});
