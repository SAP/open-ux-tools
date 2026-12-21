#!/usr/bin/env node
// Syncs the server version into server.json, .mcp.json (Claude), and mcp.json (Copilot).
// Called from the version job in pipeline.yml after `changeset version` bumps package versions.
// No-op if the server version has not changed (plugin-only release).

'use strict';

const fs = require('fs');
const path = require('path');
const { readJson } = require('../../../scripts/lib/read-json.cjs');

const pkgPath = path.join(__dirname, '..', 'package.json');
const serverJsonPath = path.join(__dirname, '..', 'server.json');
// Climb from packages/fiori-mcp-server/scripts/ → repo root → plugins-coding-agents/fiori
const pluginDir = path.join(__dirname, '..', '..', '..', 'plugins-coding-agents', 'fiori');
// .mcp.json — Claude (no --ignore-scripts); mcp.json — Copilot (keeps --ignore-scripts)
const mcpJsonPath = path.join(pluginDir, '.mcp.json');
const mcpJsonCopilotPath = path.join(pluginDir, 'mcp.json');

try {
    const pkg = readJson(pkgPath);
    const serverJson = readJson(serverJsonPath);

    const { version } = pkg;

    if (serverJson.version === version) {
        console.log(`Server version unchanged (${version}) — nothing to sync.`);
        process.exit(0);
    }

    const mcpJson = readJson(mcpJsonPath);
    const mcpJsonCopilot = readJson(mcpJsonCopilotPath);

    // Update top-level version in server.json
    serverJson.version = version;
    if (Array.isArray(serverJson.packages)) {
        for (const packageEntry of serverJson.packages) {
            packageEntry.version = version;
        }
    }

    // Update pinned server version in both mcp manifest files
    for (const [label, manifest, filePath] of [
        ['.mcp.json', mcpJson, mcpJsonPath],
        ['mcp.json', mcpJsonCopilot, mcpJsonCopilotPath],
    ]) {
        const fioriMcpServer = manifest.mcpServers?.['fiori-mcp'];
        if (!fioriMcpServer) {
            throw new Error(`Expected mcpServers["fiori-mcp"] in ${label}`);
        }
        if (!Array.isArray(fioriMcpServer.args)) {
            throw new Error(`Expected mcpServers["fiori-mcp"].args to be an array in ${label}`);
        }
        const updatedArgs = fioriMcpServer.args.map((arg) =>
            arg.startsWith('@sap-ux/fiori-mcp-server@') ? `@sap-ux/fiori-mcp-server@${version}` : arg
        );
        if (updatedArgs.every((arg, i) => arg === fioriMcpServer.args[i])) {
            throw new Error(`No "@sap-ux/fiori-mcp-server@<version>" entry found in mcpServers["fiori-mcp"].args — unable to update pin in ${label}`);
        }
        fioriMcpServer.args = updatedArgs;
        fs.writeFileSync(filePath, JSON.stringify(manifest, null, 4) + '\n');
        console.log(`Updated ${label} to server version ${version}`);
    }

    fs.writeFileSync(serverJsonPath, JSON.stringify(serverJson, null, 4) + '\n');
    console.log(`Updated server.json to version ${version}`);
} catch (e) {
    console.error(`Error: ${e.message}`);
    process.exit(1);
}
