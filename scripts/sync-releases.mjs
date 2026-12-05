#!/usr/bin/env node
// Builds public/data/releases.json — the only release data the site reads.
//
// Source: GitHub Releases of config.repository (public REST API), or
// config.manualReleases when releaseSource.mode === "manual".
// Each release keeps the URLs of REAL assets matching releaseSource.platforms
// (e.g. mac → .dmg, windows → .exe).
// In CI (VERIFY_ASSETS=1) every asset URL is checked with a HEAD request.
//
//   node scripts/sync-releases.mjs            fetch from GitHub
//   node scripts/sync-releases.mjs --offline  keep existing file / write empty
//
// Optional env: RELEASES_REPO (test against another repo), GITHUB_TOKEN (only in CI, raises the API rate limit; never
// written to output), VERIFY_ASSETS=1, STRICT=1 (fail the build on API errors).
import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { readConfig, validateConfig, validateRelease, releasesPath } from './lib.mjs';

const offline = process.argv.includes('--offline');
const strict = process.env.STRICT === '1';
const verify = process.env.VERIFY_ASSETS === '1';
const cfg = readConfig();

const problems = validateConfig(cfg);
if (problems.length) {
  console.error('app-config.json невалиден:\n - ' + problems.join('\n - '));
  process.exit(1);
}

function write(data) {
  mkdirSync(dirname(releasesPath), { recursive: true });
  writeFileSync(releasesPath, JSON.stringify(data, null, 2) + '\n');
  const latest = data.latest ? `${data.latest.version} (${Object.keys(data.latest.assets).join(', ') || 'без файлов'})` : 'нет';
  console.log(`releases.json: источник=${data.source}, релизов=${data.releases.length}, последний=${latest}`);
}

const empty = (source, error = null) => ({ generatedAt: new Date().toISOString(), source, error, latest: null, releases: [] });

/** "- item" / "* item" lines of a release body → plain list; other text lines kept as items too. */
function parseNotes(body) {
  if (!body) return [];
  return body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !/^#{1,6}\s/.test(l) && !/^(build|сборка)\s*[:：]/i.test(l) && !/^(min(imum)?\s*ios|минимальная версия ios)\s*[:：]/i.test(l))
    .map((l) => l.replace(/^[-*•]\s+/, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/`(.+?)`/g, '$1'))
    .slice(0, 40);
}

const field = (body, re) => (body?.match(re)?.[1] ?? '').trim() || null;

async function headOk(url) {
  try {
    const r = await fetch(url, { method: 'HEAD', redirect: 'follow' });
    return r.ok;
  } catch {
    return false;
  }
}

async function fromGitHub() {
  // RELEASES_REPO=owner/name lets you dry-run the pipeline against another public repo (testing only).
  const [owner, name] = process.env.RELEASES_REPO ? process.env.RELEASES_REPO.split('/') : [cfg.repository.owner, cfg.repository.name];
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'apprestore-site-build' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/repos/${owner}/${name}/releases?per_page=30`, { headers });
  if (res.status === 404) return { releases: [], note: 'repository or releases not found (404)' };
  if (!res.ok) throw new Error(`GitHub API ${res.status} ${res.statusText}`);
  const list = await res.json();
  const platforms = cfg.releaseSource.platforms.map((p) => ({ ...p, re: new RegExp(p.pattern, 'i') }));
  const out = [];
  for (const r of list) {
    if (r.draft) continue;
    if (r.prerelease && !cfg.releaseSource.includePrereleases) continue;
    const assets = {};
    for (const p of platforms) {
      // Test builds (licensing off, "*-TEST-not-for-sale*") must never become a download button.
      const list = (r.assets || []).filter((a) => p.re.test(a.name) && a.state === 'uploaded' && !/TEST-not-for-sale/i.test(a.name));
      // Prefer an installer ("setup") over other matches, e.g. NSIS setup.exe vs. stray tools.
      const a = list.find((x) => /setup|install/i.test(x.name)) ?? list[0];
      if (!a) continue;
      assets[p.id] = {
        name: a.name,
        url: a.browser_download_url,
        sizeBytes: a.size,
        // GitHub computes this digest itself ("sha256:<hex>") for uploaded assets.
        sha256: typeof a.digest === 'string' && a.digest.startsWith('sha256:') ? a.digest.slice(7) : null,
        verified: false,
      };
    }
    out.push({
      version: (r.tag_name || '').replace(/^v/i, '') || r.name || 'unknown',
      tag: r.tag_name,
      title: r.name || null,
      build: field(r.body, /^(?:build|сборка)\s*[:：]\s*(.+)$/im),
      date: r.published_at || r.created_at || null,
      prerelease: !!r.prerelease,
      releaseUrl: r.html_url,
      assets,
      notes: parseNotes(r.body),
    });
  }
  return { releases: out };
}

function fromManual() {
  return cfg.manualReleases.map((r) => ({
    version: r.version,
    tag: r.tag ?? null,
    title: r.title ?? null,
    build: r.build ?? null,
    date: r.date ?? null,
    prerelease: !!r.prerelease,
    releaseUrl: r.releaseUrl ?? null,
    assets: Object.fromEntries(Object.entries(r.assets ?? {}).map(([k, a]) => [k, { sha256: null, sizeBytes: null, ...a, verified: false }])),
    notes: r.notes ?? [],
  }));
}

async function main() {
  if (offline) {
    if (existsSync(releasesPath)) {
      console.log('offline: оставляю существующий public/data/releases.json');
      return;
    }
    write(empty('none'));
    return;
  }

  let releases = [];
  let source = cfg.releaseSource.mode;
  let error = null;
  if (source === 'manual') {
    releases = fromManual();
  } else {
    try {
      const r = await fromGitHub();
      releases = r.releases;
      if (r.note) console.log('GitHub:', r.note);
    } catch (e) {
      error = String(e.message || e);
      console.error('Не удалось получить GitHub Releases:', error);
      if (strict) process.exit(1);
      // Keep the last good data rather than wiping the download section.
      if (existsSync(releasesPath)) {
        const prev = JSON.parse(readFileSync(releasesPath, 'utf8'));
        if (prev.releases?.length) {
          console.log('Оставляю предыдущие данные releases.json');
          return;
        }
      }
    }
  }

  const bad = releases.flatMap((r, i) => validateRelease(r, `releases[${i}]`));
  if (bad.length) {
    console.error('Некорректные данные релиза:\n - ' + bad.join('\n - '));
    process.exit(1);
  }

  if (verify) {
    for (const r of releases) {
      for (const a of Object.values(r.assets)) {
        a.verified = await headOk(a.url);
        console.log(`проверка ${a.url}: ${a.verified ? 'OK' : 'НЕДОСТУПНО'}`);
        if (!a.verified && strict) process.exit(1);
      }
    }
  }

  releases.sort((a, b) => (Date.parse(b.date ?? 0) || 0) - (Date.parse(a.date ?? 0) || 0));
  const latest = releases.find((r) => Object.keys(r.assets).length) ?? releases[0] ?? null;
  write({ generatedAt: new Date().toISOString(), source: releases.length ? source : 'none', error, latest, releases });
}

main();
