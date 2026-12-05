import { useEffect, useState } from 'react';
import { asset } from './config';

export type PlatformId = 'mac' | 'windows' | (string & {});

export interface ReleaseAsset {
  name: string;
  url: string;
  sizeBytes: number | null;
  sha256: string | null;
  verified: boolean;
}

export interface Release {
  version: string;
  tag: string | null;
  title: string | null;
  build: string | null;
  date: string | null;
  prerelease: boolean;
  releaseUrl: string | null;
  assets: Record<PlatformId, ReleaseAsset | undefined>;
  notes: string[];
}

export interface ReleaseData {
  generatedAt: string;
  source: 'github' | 'manual' | 'none';
  error: string | null;
  latest: Release | null;
  releases: Release[];
}

export type ReleaseState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: ReleaseData };

const isHttps = (u: unknown): u is string => typeof u === 'string' && /^https:\/\/\S+$/.test(u);

/** Defensive parse: anything malformed is dropped instead of rendered. */
function sanitize(d: any): ReleaseData {
  const releases: Release[] = Array.isArray(d?.releases)
    ? d.releases
        .filter((r: any) => r && typeof r.version === 'string' && r.version.trim())
        .map((r: any) => ({
          ...r,
          releaseUrl: isHttps(r.releaseUrl) ? r.releaseUrl : null,
          assets: Object.fromEntries(
            Object.entries(r.assets ?? {})
              .filter(([, a]: [string, any]) => a && isHttps(a.url))
              .map(([k, a]: [string, any]) => [
                k,
                {
                  name: String(a.name ?? ''),
                  url: a.url,
                  sizeBytes: Number.isInteger(a.sizeBytes) && a.sizeBytes > 0 ? a.sizeBytes : null,
                  sha256: typeof a.sha256 === 'string' ? a.sha256 : null,
                  verified: !!a.verified,
                },
              ]),
          ),
          notes: Array.isArray(r.notes) ? r.notes.filter((n: unknown) => typeof n === 'string') : [],
        }))
    : [];
  const latest = releases.find((r) => Object.keys(r.assets).length) ?? releases[0] ?? null;
  return { generatedAt: d?.generatedAt ?? '', source: d?.source ?? 'none', error: d?.error ?? null, latest, releases };
}

let cache: Promise<ReleaseData> | null = null;
function load() {
  cache ??= fetch(asset('data/releases.json'), { cache: 'no-cache' }).then(async (r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return sanitize(await r.json());
  });
  cache.catch(() => (cache = null));
  return cache;
}

export function useReleases(): ReleaseState {
  const [state, setState] = useState<ReleaseState>({ status: 'loading' });
  useEffect(() => {
    let alive = true;
    load().then(
      (data) => alive && setState({ status: 'ready', data }),
      (e) => alive && setState({ status: 'error', message: String(e?.message ?? e) }),
    );
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

export function formatSize(bytes: number | null) {
  if (!bytes) return null;
  const mb = bytes / 1024 / 1024;
  return mb >= 1024 ? `${(mb / 1024).toFixed(2)} ГБ` : `${mb.toFixed(mb < 10 ? 1 : 0)} МБ`;
}

export function formatDate(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Visitor OS for ordering download buttons (best effort, never used to block). */
export function detectPlatform(): 'mac' | 'windows' | 'mobile' | 'other' {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent;
  const p = ((navigator as any).userAgentData?.platform || navigator.platform || '').toLowerCase();
  if (/iphone|ipad|ipod|android/i.test(ua) || (p === 'macintel' && navigator.maxTouchPoints > 1)) return 'mobile';
  if (p.includes('mac')) return 'mac';
  if (p.includes('win')) return 'windows';
  return 'other';
}
