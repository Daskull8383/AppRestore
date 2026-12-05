// Shared helpers for the config / release scripts. Node 18+ (global fetch).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const configPath = resolve(root, 'config/app-config.json');
export const releasesPath = resolve(root, 'public/data/releases.json');

export function readConfig() {
  return JSON.parse(readFileSync(configPath, 'utf8'));
}

const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const isNullOrStr = (v) => v === null || isStr(v);
const isHttps = (v) => isStr(v) && /^https:\/\/[^\s]+$/.test(v);

/** Returns a list of human-readable problems; empty list = valid. */
export function validateConfig(c) {
  const e = [];
  if (!c || typeof c !== 'object') return ['config is not an object'];
  if (!isStr(c.app?.name)) e.push('app.name: обязательная строка');
  if (!isStr(c.app?.tagline)) e.push('app.tagline: обязательная строка');
  if (!isStr(c.app?.description)) e.push('app.description: обязательная строка');
  if (!isStr(c.repository?.owner) || !isStr(c.repository?.name)) e.push('repository.owner/name: обязательные строки');
  if (!['github', 'manual'].includes(c.releaseSource?.mode)) e.push('releaseSource.mode: "github" или "manual"');
  const pl = c.releaseSource?.platforms;
  if (!Array.isArray(pl) || !pl.length) e.push('releaseSource.platforms: непустой массив');
  else pl.forEach((x, i) => {
    if (!isStr(x?.id) || !isStr(x?.label)) e.push(`releaseSource.platforms[${i}]: id и label обязательны`);
    try { new RegExp(x?.pattern ?? ''); } catch { e.push(`releaseSource.platforms[${i}].pattern: некорректное регулярное выражение`); }
  });
  for (const k of ['macOS', 'windows', 'iOS']) if (!isNullOrStr(c.compatibility?.[k] ?? null)) e.push(`compatibility.${k}: строка или null`);
  if (!Array.isArray(c.compatibility?.devices) || !c.compatibility.devices.every(isStr)) e.push('compatibility.devices: массив строк');
  if (c.pricing) {
    if (!['free', 'paid'].includes(c.pricing.download)) e.push('pricing.download: "free" или "paid"');
    if (typeof c.pricing.inAppPurchase !== 'boolean') e.push('pricing.inAppPurchase: true/false');
    if (!isNullOrStr(c.pricing.licensePrice)) e.push('pricing.licensePrice: строка или null');
  }
  const l = c.links ?? {};
  if (l.fallbackDownloadUrl !== null && !isHttps(l.fallbackDownloadUrl)) e.push('links.fallbackDownloadUrl: https-ссылка или null');
  if (!isNullOrStr(l.contactEmail)) e.push('links.contactEmail: строка или null');
  if (l.telegram !== null && !isHttps(l.telegram)) e.push('links.telegram: https-ссылка или null');
  if (!Array.isArray(c.manualReleases)) e.push('manualReleases: массив');
  else c.manualReleases.forEach((r, i) => e.push(...validateRelease(r, `manualReleases[${i}]`)));
  return e;
}

export function validateRelease(r, at = 'release') {
  const e = [];
  if (!isStr(r?.version)) e.push(`${at}.version: обязательная строка`);
  if (!isNullOrStr(r?.date ?? null) || (r?.date && Number.isNaN(Date.parse(r.date)))) e.push(`${at}.date: ISO-дата или null`);
  if (r?.assets != null && typeof r.assets !== 'object') e.push(`${at}.assets: объект { платформа: файл }`);
  for (const [k, a] of Object.entries(r?.assets ?? {})) {
    if (!isHttps(a?.url)) e.push(`${at}.assets.${k}.url: https-ссылка`);
    if (a?.sizeBytes != null && !(Number.isInteger(a.sizeBytes) && a.sizeBytes > 0)) e.push(`${at}.assets.${k}.sizeBytes: целое > 0 или null`);
  }
  if (r?.notes != null && !(Array.isArray(r.notes) && r.notes.every(isStr))) e.push(`${at}.notes: массив строк`);
  return e;
}
