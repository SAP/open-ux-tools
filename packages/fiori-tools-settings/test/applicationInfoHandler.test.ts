import { create as createStorage } from 'mem-fs';
import { create } from 'mem-fs-editor';
import type { MemFsEditor as Editor } from 'mem-fs-editor';
import {
    writeApplicationInfoSettings,
    deleteAppInfoSettings,
    loadApplicationInfoFromSettings,
    appInfoFilePath,
    defaultAppInfoContents
} from '../src/index.js';
import { promises as fsPromises } from 'node:fs';

describe('Application Info Settings', () => {
    let fs: Editor;

    beforeEach(async () => {
        // Ensure a clean state before each test
        await fsPromises.rm(appInfoFilePath).catch(() => {
            // Ignore errors if the file does not exist
        });

        fs = create(createStorage());
    });

    afterEach(async () => {
        await deleteAppInfoSettings(fs);
    });

    it('writeApplicationInfoSettings should add a file path to appInfo.json', async () => {
        const testPath = 'test-file-path';
        await writeApplicationInfoSettings(testPath, fs);
        const appInfoContents = JSON.parse(fs.read(appInfoFilePath) || '{}');
        expect(appInfoContents.latestGeneratedFiles).toContain(testPath);
    });

    it('writeApplicationInfoSettings should add a file path to appInfo.json when mem-fs editor not provided', async () => {
        const testPath = 'test-file-path';
        await writeApplicationInfoSettings(testPath);
        const executeCommand = jest.fn();
        loadApplicationInfoFromSettings(executeCommand);
        expect(executeCommand).toHaveBeenCalledWith(testPath);
    });

    it('deleteAppInfoSettings should delete the appInfo.json file if it exists', async () => {
        fs.write(appInfoFilePath, JSON.stringify(defaultAppInfoContents));
        await deleteAppInfoSettings(fs);
        expect(fs.exists(appInfoFilePath)).toBe(false);
    });

    it('loadApplicationInfoFromSettings should execute command and delete the file', () => {
        const testPath = 'test-file-path';
        fs.write(appInfoFilePath, JSON.stringify({ latestGeneratedFiles: [testPath] }));
        const executeCommand = jest.fn();
        loadApplicationInfoFromSettings(executeCommand, fs);
        expect(executeCommand).toHaveBeenCalledWith(testPath);
        expect(fs.exists(appInfoFilePath)).toBe(false);
    });

    it('should throw an error if fs.delete fails', async () => {
        // Create a mock file system that throws an error when delete is called
        const errorFs = create(createStorage());
        errorFs.write(appInfoFilePath, JSON.stringify(defaultAppInfoContents));
        // Override the delete method to throw an error
        errorFs.delete = jest.fn(() => {
            throw new Error('Mock delete error');
        });
        await expect(deleteAppInfoSettings(errorFs)).rejects.toThrow(
            'Error deleting appInfo.json file: Error: Mock delete error'
        );
    });

    it('loadApplicationInfoFromSettings should respect autoOpen parameter when disabled', () => {
        const testPath = 'test-file-path';
        fs.write(appInfoFilePath, JSON.stringify({ latestGeneratedFiles: [testPath] }));
        const executeCommand = jest.fn();
        loadApplicationInfoFromSettings(executeCommand, fs, false);
        expect(executeCommand).not.toHaveBeenCalled(); // Command should NOT be executed
        expect(fs.exists(appInfoFilePath)).toBe(false); // File should still be deleted
    });

    it('loadApplicationInfoFromSettings should execute command when autoOpen is enabled', () => {
        const testPath = 'test-file-path';
        fs.write(appInfoFilePath, JSON.stringify({ latestGeneratedFiles: [testPath] }));
        const executeCommand = jest.fn();
        loadApplicationInfoFromSettings(executeCommand, fs, true);
        expect(executeCommand).toHaveBeenCalledWith(testPath); // Command SHOULD be executed
        expect(fs.exists(appInfoFilePath)).toBe(false);
    });

    it('loadApplicationInfoFromSettings should default to enabled when autoOpen not provided', () => {
        const testPath = 'test-file-path';
        fs.write(appInfoFilePath, JSON.stringify({ latestGeneratedFiles: [testPath] }));
        const executeCommand = jest.fn();
        loadApplicationInfoFromSettings(executeCommand, fs); // No autoOpen parameter
        expect(executeCommand).toHaveBeenCalledWith(testPath); // Should execute (default: true)
        expect(fs.exists(appInfoFilePath)).toBe(false);
    });

    it('writeApplicationInfoSettings should log and not throw if the commit fails', async () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        const errorFs = create(createStorage());
        errorFs.commit = jest.fn().mockRejectedValue(new Error('Mock commit error'));

        await expect(writeApplicationInfoSettings('test-file-path', errorFs)).resolves.toBeUndefined();

        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Mock commit error'));
        consoleSpy.mockRestore();
    });

    it('loadApplicationInfoFromSettings should log and still run the command if deleting the file fails', async () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        const testPath = 'test-file-path';
        const errorFs = create(createStorage());
        errorFs.write(appInfoFilePath, JSON.stringify({ latestGeneratedFiles: [testPath] }));
        errorFs.delete = jest.fn(() => {
            throw new Error('Mock delete error');
        });
        const executeCommand = jest.fn();

        loadApplicationInfoFromSettings(executeCommand, errorFs);
        await new Promise((resolve) => setImmediate(resolve));

        expect(executeCommand).toHaveBeenCalledWith(testPath);
        expect(consoleSpy).toHaveBeenCalledWith(
            expect.objectContaining({ message: expect.stringContaining('Mock delete error') })
        );
        consoleSpy.mockRestore();
    });
});
