#!/usr/bin/env node
// Validates config/app-config.json (and public/data/releases.json if present).
import { existsSync, readFileSync } from 'node:fs';
import { readConfig, validateConfig, validateRelease, releasesPath } from './lib.mjs';

let failed = false;
const problems = validateConfig(readConfig());
if (problems.length) {
  failed = true;
  console.error('config/app-config.json:\n - ' + problems.join('\n - '));
} else console.log('config/app-config.json: OK');

if (existsSync(releasesPath)) {
  const data = JSON.parse(readFileSync(releasesPath, 'utf8'));
  const bad = [];
  if (!Array.isArray(data.releases)) bad.push('releases: массив');
  else data.releases.forEach((r, i) => bad.push(...validateRelease(r, `releases[${i}]`)));
  if (bad.length) {
    failed = true;
    console.error('public/data/releases.json:\n - ' + bad.join('\n - '));
  } else console.log(`public/data/releases.json: OK (${data.releases.length})`);
}
process.exit(failed ? 1 : 0);
