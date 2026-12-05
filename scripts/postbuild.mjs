#!/usr/bin/env node
// Post-build safety checks for GitHub Pages output (dist/).
// 1. No .ipa (or other binaries meant for Releases) may end up in the site.
// 2. 404.html = index.html, so unknown paths still render the site.
// 3. .nojekyll so Pages serves files as-is.
import { readdirSync, statSync, copyFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { root } from './lib.mjs';

const dist = resolve(root, 'dist');
const forbidden = /\.(ipa|apk|dmg|exe|zip)$/i;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const bad = walk(dist).filter((f) => forbidden.test(f));
if (bad.length) {
  console.error('В сборке сайта найдены бинарные файлы, которые должны жить в GitHub Releases:\n' + bad.join('\n'));
  process.exit(1);
}
copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));
writeFileSync(join(dist, '.nojekyll'), '');
console.log('postbuild: OK (без IPA, 404.html, .nojekyll)');
