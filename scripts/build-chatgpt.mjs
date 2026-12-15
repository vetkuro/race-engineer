#!/usr/bin/env node
// Builds the ZIP for the ChatGPT/Codex plugin portal (platform.openai.com/plugins) from plugin/:
// - mcp.json gets the OAuth block OpenAI requires (openai/mcp-auth.json). It is kept out of plugin/
//   because the Claude directory refuses another tool's MCP list that carries OAuth settings.
// - plugin.json gets publication.release_notes from openai/release-notes.md (or CHANGELOG.md).
// - plugin.json gets extensions.com.openai.review from openai/review.json (test cases, demo video).
// - the icon (assets/vetkuro-icon.png) is added as interface.composerIcon and logo. It stays out of
//   plugin/: the Claude directory refuses any image in a plugin that has no live version yet.
// - plugin.json and mcp.json come from clients/agent-plugins; the Claude manifests are left out:
//   OpenAI wants exactly one MCP server per package.
// Usage: node scripts/build-chatgpt.mjs <output.zip>

import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const out = resolve(process.argv[2] ?? '');
if (!process.argv[2]) {
  console.error('usage: node scripts/build-chatgpt.mjs <output.zip>');
  process.exit(1);
}
const root = new URL('..', import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), 'chatgpt-'));
try {
  cpSync(join(root, 'plugin'), dir, { recursive: true });
  // The Agent Plugins manifests live outside plugin/ (see clients/README.md).
  cpSync(join(root, 'clients', 'agent-plugins'), dir, { recursive: true });
  cpSync(join(root, 'clients', 'skills'), join(dir, 'skills'), { recursive: true });

  const mcpPath = join(dir, 'mcp.json');
  const mcp = JSON.parse(readFileSync(mcpPath, 'utf8'));
  const auth = JSON.parse(readFileSync(join(root, 'openai', 'mcp-auth.json'), 'utf8'));
  mcp.mcpServers.vetkuro.extensions = { 'com.openai': { auth } };
  writeFileSync(mcpPath, JSON.stringify(mcp, null, 2) + '\n');

  const pluginPath = join(dir, 'plugin.json');
  const plugin = JSON.parse(readFileSync(pluginPath, 'utf8'));
  const sectionOf = (file) =>
    readFileSync(join(root, file), 'utf8').split(`## ${plugin.version}\n`)[1]?.split(/\n## /)[0]?.trim();
  const section = sectionOf('openai/release-notes.md') ?? sectionOf('CHANGELOG.md');
  if (!section) throw new Error(`no "## ${plugin.version}" section in openai/release-notes.md or CHANGELOG.md`);
  plugin.extensions['com.openai'].publication = {
    ...plugin.extensions['com.openai'].publication,
    release_notes: section.replace(/`/g, '').slice(0, 4000),
  };
  mkdirSync(join(dir, 'assets'), { recursive: true });
  copyFileSync(join(root, 'assets', 'vetkuro-icon.png'), join(dir, 'assets', 'icon.png'));
  Object.assign(plugin.extensions['com.openai'].interface, {
    composerIcon: './assets/icon.png',
    logo: './assets/icon.png',
  });
  // Review metadata (test cases, demo video) is read from the ZIP, not typed in the dashboard.
  plugin.extensions['com.openai'].review = JSON.parse(readFileSync(join(root, 'openai', 'review.json'), 'utf8'));
  writeFileSync(pluginPath, JSON.stringify(plugin, null, 2) + '\n');

  // Exactly one MCP server per package: drop the other clients' manifests.
  for (const f of ['.mcp.json', '.claude-plugin/plugin.json']) rmSync(join(dir, f), { force: true });

  rmSync(out, { force: true });
  execFileSync('zip', ['-qr', out, '.', '-x', '*.DS_Store'], { cwd: dir, stdio: 'inherit' });
  console.log(`built ${out}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
