#!/usr/bin/env node
// Checks the repository before a commit or release: manifests parse, versions agree,
// every skill has valid frontmatter, and nothing a plugin directory refuses is present.
// No dependencies: run with `node scripts/check.mjs`.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const errors = [];
const fail = (msg) => errors.push(msg);
const json = (p) => {
  try {
    return JSON.parse(readFileSync(join(root, p), 'utf8'));
  } catch (e) {
    fail(`${p}: ${e.message}`);
    return {};
  }
};

// Manifests
const claude = json('.claude-plugin/plugin.json');
const market = json('.claude-plugin/marketplace.json');
const portable = json('plugin.json');
const gemini = json('gemini-extension.json');
const mcpClaude = json('.mcp.json');
const mcpPortable = json('mcp.json');

const name = claude.name;
const version = claude.version;
if (!/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(name ?? '')) fail(`plugin name "${name}" is not kebab-case`);
if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) fail(`version "${version}" is not semver`);

for (const [file, m] of [
  ['plugin.json', portable],
  ['gemini-extension.json', gemini],
]) {
  if (m.name !== name) fail(`${file}: name "${m.name}" != "${name}"`);
  if (m.version !== version) fail(`${file}: version "${m.version}" != "${version}"`);
}
if (portable.$schema !== 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json')
  fail('plugin.json: wrong $schema');
if (!market.plugins?.some((p) => p.name === name && p.source === './'))
  fail(`marketplace.json: no entry for ${name} with source "./"`);

// One MCP server, the same URL everywhere
const url = mcpClaude.mcpServers?.vetkuro?.url;
if (url !== 'https://mcp.vetkuro.com/mcp') fail(`.mcp.json: unexpected url ${url}`);
if (mcpClaude.mcpServers?.vetkuro?.type !== 'http') fail('.mcp.json: type must be "http"');
if (mcpPortable.mcpServers?.vetkuro?.url !== url) fail('mcp.json: url differs from .mcp.json');
if (mcpPortable.mcpServers?.vetkuro?.type !== 'streamable-http') fail('mcp.json: type must be "streamable-http"');
if (gemini.mcpServers?.vetkuro?.httpUrl !== url) fail('gemini-extension.json: httpUrl differs from .mcp.json');

// Skills
const skillsDir = join(root, 'skills');
for (const dir of readdirSync(skillsDir)) {
  const file = join(skillsDir, dir, 'SKILL.md');
  if (!existsSync(file)) {
    fail(`skills/${dir}: no SKILL.md`);
    continue;
  }
  const text = readFileSync(file, 'utf8');
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) {
    fail(`skills/${dir}/SKILL.md: no frontmatter`);
    continue;
  }
  const head = fm[1];
  const skillName = head.match(/^name:\s*(.+)$/m)?.[1].trim();
  if (skillName !== dir) fail(`skills/${dir}/SKILL.md: name "${skillName}" != folder name`);
  const desc =
    head
      .match(/^description:\s*>?\s*\n?([\s\S]*?)(?=^\w[\w-]*:|$(?![\s\S]))/m)?.[1]
      .replace(/\s+/g, ' ')
      .trim() ?? '';
  if (!desc) fail(`skills/${dir}/SKILL.md: empty description`);
  if (desc.length > 1024) fail(`skills/${dir}/SKILL.md: description is ${desc.length} characters (max 1024)`);
  if (/<[a-zA-Z/][^>]*>/.test(desc)) fail(`skills/${dir}/SKILL.md: description contains an XML-like tag`);
  const sv = head.match(/^\s+version:\s*"?([^"\n]+)"?$/m)?.[1];
  if (sv !== version) fail(`skills/${dir}/SKILL.md: metadata.version "${sv}" != "${version}"`);
  const words = text.slice(fm[0].length).split(/\s+/).filter(Boolean).length;
  if (words > 5000)
    fail(`skills/${dir}/SKILL.md: ${words} words; keep the body under 5000 and move detail to references/`);
  for (const ref of text.matchAll(/`(references\/[\w.-]+\.md)`/g)) {
    if (!existsSync(join(skillsDir, dir, ref[1]))) fail(`skills/${dir}/SKILL.md: missing ${ref[1]}`);
  }
}

// CHANGELOG has this version
const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
if (!changelog.includes(`## ${version}`)) fail(`CHANGELOG.md: no "## ${version}" section`);

// Files plugin directories refuse
const banned = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini', '__MACOSX']);
const walk = (d) => {
  for (const e of readdirSync(d)) {
    if (e === '.git' || e === 'node_modules' || e === 'dist') continue;
    const p = join(d, e);
    const rel = relative(root, p);
    if (banned.has(e)) fail(`${rel}: system file`);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (st.size > 256 * 1024) fail(`${rel}: ${Math.round(st.size / 1024)} KiB (keep files under 256 KiB)`);
  }
};
walk(root);

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ ${name} ${version}: manifests, skills and files OK`);
