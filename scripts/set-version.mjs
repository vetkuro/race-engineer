#!/usr/bin/env node
// Sets one version everywhere it is written: node scripts/set-version.mjs 0.8.0
// Then add a "## 0.8.0" section to CHANGELOG.md and run node scripts/check.mjs.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) {
  console.error('usage: node scripts/set-version.mjs X.Y.Z');
  process.exit(1);
}
const root = new URL('..', import.meta.url).pathname;

for (const file of [
  'plugin/.claude-plugin/plugin.json',
  'clients/agent-plugins/plugin.json',
  'clients/gemini/gemini-extension.json',
]) {
  const p = join(root, file);
  // Replace the top-level "version" in place, so the file keeps its formatting.
  const text = readFileSync(p, 'utf8');
  const next = text.replace(/^(  "version":\s*)"[^"]*"/m, `$1"${version}"`);
  if (next === text && JSON.parse(text).version !== version) throw new Error(`${file}: no top-level "version"`);
  writeFileSync(p, next);
}
for (const base of [join(root, 'plugin', 'skills'), join(root, 'clients', 'skills')])
  for (const dir of readdirSync(base)) {
    const p = join(base, dir, 'SKILL.md');
    writeFileSync(p, readFileSync(p, 'utf8').replace(/^(\s+version:\s*)"?[^"\n]+"?$/m, `$1"${version}"`));
  }
console.log(`version set to ${version}`);
