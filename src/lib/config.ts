import raw from '../../config/app-config.json';

export interface AppConfig {
  app: { name: string; tagline: string; description: string; iconPath: string };
  repository: { owner: string; name: string };
  releaseSource: { mode: 'github' | 'manual'; includePrereleases: boolean; platforms: { id: string; label: string; pattern: string }[] };
  compatibility: { macOS: string | null; windows: string | null; iOS: string | null; devices: string[] };
  pricing?: { download: 'free' | 'paid'; inAppPurchase: boolean; licensePrice: string | null };
  links: { fallbackDownloadUrl: string | null; contactEmail: string | null; telegram: string | null };
}

export const config = raw as unknown as AppConfig;

export const repoUrl = `https://github.com/${config.repository.owner}/${config.repository.name}`;
export const releasesUrl = `${repoUrl}/releases`;

/** Resolve a path inside /public against Vite's base (GitHub Pages sub-path). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

/** Short pricing line shown near download buttons, built only from config. */
export function pricingNote() {
  const p = config.pricing;
  if (!p) return null;
  const parts = [p.download === 'free' ? 'Скачивание бесплатное' : null];
  if (p.inAppPurchase) parts.push(p.licensePrice ? `лицензия — ${p.licensePrice}, покупка внутри приложения` : 'лицензия покупается внутри приложения');
  return parts.filter(Boolean).join(' · ') || null;
}
