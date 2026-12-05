#!/usr/bin/env node
// Builds public/data/releases.json — the only release data the site reads.
//
// Source: GitHub Releases of config.repository (public REST API), or
// config.manualReleases when releaseSource.mode === "manual".
// Each release keeps the URL of a REAL asset that matches assetPattern (.ipa).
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
  const latest = data.latest ? `${data.latest.version} (${data.latest.ipaUrl ? 'IPA есть' : 'без IPA'})` : 'нет';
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
  const re = new RegExp(cfg.releaseSource.assetPattern, 'i');
  const out = [];
  for (const r of list) {
    if (r.draft) continue;
    if (r.prerelease && !cfg.releaseSource.includePrereleases) continue;
    const ipa = (r.assets || []).find((a) => re.test(a.name) && a.state === 'uploaded');
    out.push({
      version: (r.tag_name || '').replace(/^v/i, '') || r.name || 'unknown',
      tag: r.tag_name,
      title: r.name || null,
      build: field(r.body, /^(?:build|сборка)\s*[:：]\s*(.+)$/im),
      minimumIOS: field(r.body, /^(?:min(?:imum)?\s*ios|минимальная версия ios)\s*[:：]\s*(.+)$/im),
      date: r.published_at || r.created_at || null,
      prerelease: !!r.prerelease,
      releaseUrl: r.html_url,
      ipaUrl: ipa ? ipa.browser_download_url : null,
      ipaName: ipa ? ipa.name : null,
      sizeBytes: ipa ? ipa.size : null,
      // GitHub computes this digest itself ("sha256:<hex>") for uploaded assets.
      sha256: ipa && typeof ipa.digest === 'string' && ipa.digest.startsWith('sha256:') ? ipa.digest.slice(7) : null,
      verified: false,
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
    minimumIOS: r.minimumIOS ?? null,
    date: r.date ?? null,
    prerelease: !!r.prerelease,
    releaseUrl: r.releaseUrl ?? null,
    ipaUrl: r.ipaUrl ?? null,
    ipaName: r.ipaName ?? null,
    sizeBytes: r.sizeBytes ?? null,
    verified: false,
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
      if (!r.ipaUrl) continue;
      r.verified = await headOk(r.ipaUrl);
      console.log(`проверка ${r.ipaUrl}: ${r.verified ? 'OK' : 'НЕДОСТУПНО'}`);
      if (!r.verified && strict) process.exit(1);
    }
  }

  releases.sort((a, b) => (Date.parse(b.date ?? 0) || 0) - (Date.parse(a.date ?? 0) || 0));
  const latest = releases.find((r) => r.ipaUrl) ?? releases[0] ?? null;
  write({ generatedAt: new Date().toISOString(), source: releases.length ? source : 'none', error, latest, releases });
}

main();
