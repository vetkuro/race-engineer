#!/usr/bin/env node
// Checks the repository before a commit or release: manifests parse, versions agree,
// every skill has valid frontmatter, and nothing a plugin directory refuses is present.
// No dependencies: run with `node scripts/check.mjs`.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const plugin = join(root, 'plugin'); // the folder the plugin directories read and scan
const errors = [];
const fail = (msg) => errors.push(msg);
const json = (p, base = plugin) => {
  try {
    return JSON.parse(readFileSync(join(base, p), 'utf8'));
  } catch (e) {
    fail(`${p}: ${e.message}`);
    return {};
  }
};

// Manifests
const claude = json('.claude-plugin/plugin.json');
const market = json('.claude-plugin/marketplace.json', root);
// Other clients' manifests live outside plugin/ (the Claude directory's policy refuses web addresses
// and settings-file names in a plugin's text); the release build adds them to each package.
const clients = join(root, 'clients');
const portable = json('agent-plugins/plugin.json', clients);
const gemini = json('gemini/gemini-extension.json', clients);
const mcpClaude = json('.mcp.json');
const mcpPortable = json('agent-plugins/mcp.json', clients);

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
if (!market.plugins?.some((p) => p.name === name && p.source === './plugin'))
  fail(`marketplace.json: no entry for ${name} with source "./plugin"`);

// ChatGPT/Codex directory limits (developers.openai.com/plugins/deploy/submission)
const ui = portable.extensions?.['com.openai']?.interface ?? {};
for (const [k, max] of [
  ['displayName', 30],
  ['shortDescription', 30],
  ['longDescription', 4000],
  ['developerName', 80],
]) {
  if (!ui[k]) fail(`plugin.json: interface.${k} is required`);
  else if (ui[k].length > max) fail(`plugin.json: interface.${k} is ${ui[k].length} characters (max ${max})`);
}
for (const k of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL']) {
  if (!/^https:\/\//.test(ui[k] ?? ''))
    fail(`plugin.json: interface.${k} must be an https URL (required for MCP review)`);
}
const prompts = ui.defaultPrompt ?? [];
if (prompts.length > 3 || prompts.some((p) => p.length > 128) || new Set(prompts).size !== prompts.length)
  fail('plugin.json: interface.defaultPrompt takes up to 3 unique prompts of at most 128 characters');
if ((portable.keywords ?? []).length > 25) fail('plugin.json: at most 25 keywords');
const auth = json('openai/mcp-auth.json', root);
if (
  auth.type !== 'oauth' ||
  !/^https:/.test(auth.authorizationUrl) ||
  !/^https:/.test(auth.tokenUrl) ||
  !auth.client?.mode
)
  fail('openai/mcp-auth.json: oauth with https authorizationUrl, tokenUrl and client.mode');
// Per client mode (OpenAI): dcr needs an https registrationUrl, provided a clientId, cimd only the mode.
const mode = auth.client?.mode;
if (!['dcr', 'provided', 'cimd'].includes(mode))
  fail(`openai/mcp-auth.json: client.mode "${mode}" is not dcr, provided or cimd`);
if (mode === 'dcr' && !/^https:\/\//.test(auth.registrationUrl ?? ''))
  fail('openai/mcp-auth.json: client.mode dcr needs an https registrationUrl');
if (mode === 'provided' && !auth.client?.clientId)
  fail('openai/mcp-auth.json: client.mode provided needs client.clientId');

// Review metadata for the ChatGPT/Codex package (openai/review.json): exactly five positive and three
// negative cases for an MCP review; reviewer access goes in the dashboard, never in the ZIP.
const review = json('openai/review.json', root);
const positive = review.test_cases?.positive ?? [];
const negative = review.test_cases?.negative ?? [];
if (positive.length !== 5)
  fail(`openai/review.json: ${positive.length} positive test cases (OpenAI requires exactly 5)`);
if (negative.length !== 3)
  fail(`openai/review.json: ${negative.length} negative test cases (OpenAI requires exactly 3)`);
positive.forEach((c, i) => {
  for (const k of ['description', 'prompt', 'tools_triggered', 'expected_behavior'])
    if (typeof c[k] !== 'string' || !c[k].trim()) fail(`openai/review.json: positive[${i}].${k} is required`);
});
negative.forEach((c, i) => {
  for (const k of ['description', 'prompt'])
    if (typeof c[k] !== 'string' || !c[k].trim()) fail(`openai/review.json: negative[${i}].${k} is required`);
});
for (const k of ['test_credentials', 'reviewer_instructions'])
  if (k in review) fail(`openai/review.json: ${k} is rejected by OpenAI; enter reviewer access in the dashboard`);
if (review.demo_recording_url !== undefined && !/^https:\/\//.test(review.demo_recording_url))
  fail('openai/review.json: demo_recording_url must be an https URL');
const tools = new Set([
  'list_sessions',
  'get_session',
  'get_driver_stats',
  'compare_laps',
  'get_lap_telemetry',
  'get_lap_stats',
  'search_tracks',
  'get_track',
  'get_layout_leaderboard',
  'get_layout_sectors',
]);
positive.forEach((c, i) => {
  for (const t of (c.tools_triggered ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean))
    if (!tools.has(t)) fail(`openai/review.json: positive[${i}] names an unknown tool "${t}"`);
});

// One MCP server, the same URL everywhere
const url = mcpClaude.mcpServers?.vetkuro?.url;
if (url !== 'https://mcp.vetkuro.com/mcp') fail(`.mcp.json: unexpected url ${url}`);
if (mcpClaude.mcpServers?.vetkuro?.type !== 'http') fail('.mcp.json: type must be "http"');
if (mcpPortable.mcpServers?.vetkuro?.url !== url) fail('mcp.json: url differs from .mcp.json');
if (mcpPortable.mcpServers?.vetkuro?.type !== 'streamable-http') fail('mcp.json: type must be "streamable-http"');
// The Claude directory refuses another tool's MCP list unless each entry is a plain remote server:
// an https url, no oauth, no ${...}. OAuth is discovered from the server's metadata anyway.
for (const [file, servers] of [
  ['mcp.json', mcpPortable.mcpServers],
  ['gemini-extension.json', gemini.mcpServers],
]) {
  const text = JSON.stringify(servers ?? {});
  if (/oauth|"auth"|\$\{/i.test(text))
    fail(`plugin/${file}: no auth/oauth or \${...} in MCP entries (the Claude directory refuses them)`);
}
if (gemini.mcpServers?.vetkuro?.httpUrl !== url) fail('gemini-extension.json: httpUrl differs from .mcp.json');

// The Claude directory's policy ("Commands or web addresses in the plugin's text") matches words:
// install and shell commands, package manager names, variables, settings-file names, web addresses,
// bare domains and e-mail addresses. They may stay only in the top-level README, the LICENSE and the
// link fields of .claude-plugin/plugin.json and .mcp.json, and the README must not name those files.
const linkFields = new Set([
  'homepage',
  'repository',
  'url',
  'privacyPolicyUrl',
  'termsOfServiceUrl',
  'supportUrl',
  'documentationUrl',
]);
const policy = [
  [/https?:\/\/|\bwww\./i, 'a web address'],
  [/\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|org|net|io|dev|app|ai|pl|eu|co)\b/i, 'a domain'],
  [/[\w.+-]+@[\w-]+\.[\w.]+/, 'an e-mail address'],
  [/\b(npm|npx|pnpm|yarn|bunx|pip|pipx|uvx|brew|curl|wget)\b/, 'a package manager or download command'],
  [/\$\{?[A-Za-z_][\w.]*\}?/, 'a variable'],
  [/&#\d+;|&#x[0-9a-f]+;/i, 'a character code'],
  [/(^|[\s`(])--[a-z][\w-]+/m, 'a command-line option'],
  [
    /\.mcp\.json|\bmcp\.json|plugin\.json|marketplace\.json|gemini-extension\.json|settings(\.local)?\.json|\bCLAUDE\.md|\bAGENTS\.md/,
    'a settings or manifest file name',
  ],
  [/\b(SessionStart|UserPromptSubmit|PreToolUse|PostToolUse|allowedTools)\b/, 'a hook or option name'],
  // Once the plugin is live, an update that changes its text is held for a person when the plugin has a
  // code block, or when its text names the files and fields where web addresses may stay.
  [/^\s*(```|~~~)/m, 'a code block'],
  // A dotted name (sources.throttle, driver.unit_system) reads as a web address; a new one holds the update.
  [/\b(?!e\.g\b|i\.e\b|o\.o\b)[A-Za-z_][\w-]*\.(?!md\b)[A-Za-z_][\w-]*\b/, 'a dotted name that reads as a web address'],
  [/\b(README|LICENSE|CHANGELOG|homepage)\b/, 'a name of a file or field that holds web addresses'],
];
const scanText = (rel, text) => {
  for (const [re, what] of policy) {
    const m = text.match(re);
    if (m)
      fail(
        `plugin/${rel}: ${what} ("${m[0].trim()}"); the Claude directory refuses it outside the top-level README and link fields`,
      );
  }
};
const scanJson = (rel, value, key = '') => {
  if (typeof value === 'string') {
    if (!linkFields.has(key)) scanText(`${rel} ${key}`.trim(), value);
  } else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) scanJson(rel, v, Array.isArray(value) ? key : k);
};
scanJson('.claude-plugin/plugin.json', claude);
scanJson('.mcp.json', mcpClaude);
{
  const readme = readFileSync(join(plugin, 'README.md'), 'utf8');
  const named = readme.match(
    /\.mcp\.json|plugin\.json|\bmcp\.json|gemini-extension\.json|settings(\.local)?\.json|\bCLAUDE\.md/,
  );
  if (named) fail(`plugin/README.md names "${named[0]}"; the directory then refuses the web addresses in it`);
  const opt = readme.match(/(^|[\s`])--[a-z][\w-]+/m);
  if (opt) fail(`plugin/README.md: a command-line option ("${opt[0].trim()}")`);
}
// Every other file in plugin/: the README, LICENSE and the Claude manifests are handled above.
const handled = new Set(['README.md', 'LICENSE', '.mcp.json', join('.claude-plugin', 'plugin.json')]);
const walkText = (d) => {
  for (const e of readdirSync(d)) {
    const p = join(d, e);
    const rel = relative(plugin, p);
    if (statSync(p).isDirectory()) walkText(p);
    else if (handled.has(rel)) continue;
    else if (/\.json$/i.test(e)) {
      try {
        scanJson(rel, JSON.parse(readFileSync(p, 'utf8')));
      } catch (err) {
        fail(`plugin/${rel}: ${err.message}`);
      }
    } else if (/\.(md|txt|ya?ml)$/i.test(e)) scanText(rel, readFileSync(p, 'utf8'));
  }
};
walkText(plugin);

// Skills
// plugin/skills ships everywhere; clients/skills (vetkuro-setup) only outside the Claude directory,
// whose policy refuses setup steps in a plugin's text (see clients/README.md).
for (const skillsDir of [join(plugin, 'skills'), join(clients, 'skills')])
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

// Inside plugin/: only what the Claude directory accepts from organisations that aren't
// Verified (Markdown, text, JSON, YAML, LICENSE), each under 256 KiB, no CLAUDE.md or AGENTS.md.
// No images either: the directory's automatic check refuses any image or font a live version
// doesn't already have, and the plugin has none live. The listing icon is uploaded in the
// directory dashboard; the ChatGPT build adds assets/vetkuro-icon.png to its package.
// Everything else (scripts, tooling, images) lives outside plugin/.
const allowed = /\.(md|txt|json|ya?ml)$/i;
const banned = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini', '__MACOSX']);
const walk = (d, inPlugin) => {
  for (const e of readdirSync(d)) {
    if (e === '.git' || e === 'node_modules' || e === 'dist') continue;
    const p = join(d, e);
    const rel = relative(root, p);
    if (banned.has(e)) fail(`${rel}: system file`);
    const st = statSync(p);
    if (st.isDirectory()) {
      walk(p, inPlugin || p === plugin);
      continue;
    }
    if (!inPlugin) continue;
    if (st.size > 256 * 1024) fail(`${rel}: ${Math.round(st.size / 1024)} KiB (keep files under 256 KiB)`);
    if (/^(claude|claude\.local|agents)\.md$/i.test(e)) fail(`${rel}: the directory refuses ${e} in a plugin`);
    else if (e !== 'LICENSE' && !allowed.test(e))
      fail(`${rel}: file type the directory refuses in a plugin; keep it outside plugin/`);
  }
};
walk(root, false);

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ ${name} ${version}: manifests, skills and files OK`);
