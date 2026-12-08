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

for (const file of ['.claude-plugin/plugin.json', 'plugin.json', 'gemini-extension.json']) {
  const p = join(root, file);
  const data = JSON.parse(readFileSync(p, 'utf8'));
  data.version = version;
  writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
}
for (const dir of readdirSync(join(root, 'skills'))) {
  const p = join(root, 'skills', dir, 'SKILL.md');
  writeFileSync(p, readFileSync(p, 'utf8').replace(/^(\s+version:\s*)"?[^"\n]+"?$/m, `$1"${version}"`));
}
console.log(`version set to ${version}`);
