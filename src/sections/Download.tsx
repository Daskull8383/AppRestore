import { useMemo } from 'react';
import { ArrowDownToLine, BookOpen, ExternalLink, AlertCircle, Clock, Link2, Laptop, Monitor } from 'lucide-react';
import { Reveal, SectionHead } from '../components/ui';
import { asset, config, pricingNote, releasesUrl } from '../lib/config';
import { detectPlatform, formatDate, formatSize, type Release, type ReleaseState } from '../lib/releases';

const TBA = 'Будет объявлено';
const ICONS: Record<string, typeof Laptop> = { mac: Laptop, windows: Monitor };

export function Download({ state, onInstall, onMacDownload }: { state: ReleaseState; onInstall: () => void; onMacDownload: () => void }) {
  const latest = state.status === 'ready' ? state.data.latest : null;
  const loading = state.status === 'loading';
  const visitor = useMemo(detectPlatform, []);
  // Visitor's own OS first; the other stays visible.
  const platforms = useMemo(() => {
    const list = [...config.releaseSource.platforms];
    return list.sort((a, b) => (b.id === visitor ? 1 : 0) - (a.id === visitor ? 1 : 0));
  }, [visitor]);
  const anyAsset = !!latest && Object.keys(latest.assets).length > 0;
  const fallback = config.links.fallbackDownloadUrl;
  const c = config.compatibility;
  const price = config.pricing;

  return (
    <section id="download" className="section download-section" aria-labelledby="download-title">
      <div className="container">
        <SectionHead
          center
          eyebrow="Скачать"
          title={<span id="download-title">AppRestore для Mac и Windows</span>}
          lead="Установщики публикуются как файлы релиза на GitHub. Кнопки ведут прямо на них, без посредников и страниц-заглушек."
        />

        <Reveal className={`dl-card ${anyAsset ? 'live' : ''}`}>
          <div className="dl-inner">
            <div className="dl-top">
              <img className="dl-icon" src={asset(config.app.iconPath)} alt="" width={84} height={84} />
              <div>
                <h3 className="dl-name">{config.app.name}</h3>
                <p className="dl-desc">{config.app.tagline}</p>
              </div>
              <Status state={state} release={latest} />
            </div>

            <dl className="dl-meta">
              <Meta k="Версия" v={loading ? null : latest?.version ?? TBA} loading={loading} />
              <Meta k="Дата релиза" v={loading ? null : formatDate(latest?.date ?? null) ?? TBA} loading={loading} />
              {latest?.build ? <Meta k="Сборка" v={latest.build} /> : <Meta k="Цена" v={priceText()} />}
              <Meta k="macOS" v={c.macOS ?? TBA} />
              <Meta k="Windows" v={c.windows ?? TBA} />
              <Meta k="Работает с" v={c.devices.length ? c.devices.join(', ') : TBA} />
            </dl>

            {visitor === 'mobile' && (
              <p className="dl-msg soft" role="note">
                <Laptop size={16} aria-hidden /> <span>AppRestore — программа для компьютера. Откройте эту страницу на Mac или PC, чтобы скачать установщик; iPhone подключается к компьютеру по кабелю или Wi-Fi.</span>
              </p>
            )}

            <div className="dl-actions">
              {platforms.map((p, i) => {
                const a = latest?.assets[p.id];
                const Icon = ICONS[p.id] ?? ArrowDownToLine;
                const cls = `btn btn-lg dl-main ${i === 0 ? 'btn-primary' : 'btn-ghost'}`;
                return a ? (
                  // The download itself proceeds via href; on Mac the Gatekeeper walkthrough opens at the same time.
                  <a key={p.id} className={cls} href={a.url} rel="noopener" onClick={p.id === 'mac' ? onMacDownload : undefined}>
                    <Icon size={18} aria-hidden /> Скачать для {p.label}
                    <span className="btn-note">{[a.name, formatSize(a.sizeBytes)].filter(Boolean).join(' · ')}</span>
                  </a>
                ) : (
                  <button key={p.id} className={cls} disabled aria-describedby="dl-why">
                    <Icon size={18} aria-hidden /> {p.label} — {loading ? 'проверяем…' : 'скоро'}
                  </button>
                );
              })}
            </div>

            <div className="dl-actions secondary">
              <button className="btn btn-ghost" onClick={onInstall}>
                <BookOpen size={17} aria-hidden /> Инструкция по установке
              </button>
              {fallback && (
                <a className="btn btn-ghost" href={fallback} rel="noopener" target="_blank">
                  <Link2 size={17} aria-hidden /> Альтернативная загрузка
                </a>
              )}
            </div>

            <Explain state={state} release={latest} />

            {latest && Object.entries(latest.assets).some(([, a]) => a?.sha256) && (
              <div className="dl-hash">
                {platforms.map((p) => {
                  const a = latest.assets[p.id];
                  return a?.sha256 ? (
                    <p key={p.id}>
                      SHA-256 ({p.label}): <code>{a.sha256}</code>
                    </p>
                  ) : null;
                })}
              </div>
            )}

            <div className="dl-foot">
              <a href={latest?.releaseUrl ?? releasesUrl} target="_blank" rel="noopener" className="link">
                {latest?.releaseUrl ? `Страница релиза ${latest.tag ?? latest.version}` : 'Все релизы на GitHub'} <ExternalLink size={14} aria-hidden />
              </a>
              {pricingNote() && <span className="dl-price">{pricingNote()}.</span>}
              {price?.inAppPurchase && <span>На сайте оплата не принимается — только в приложении.</span>}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function priceText() {
  const p = config.pricing;
  if (!p) return TBA;
  return [p.download === 'free' ? 'Бесплатно' : 'Платно', p.inAppPurchase ? `лицензия ${p.licensePrice ?? ''} в приложении`.replace('  ', ' ') : null]
    .filter(Boolean)
    .join(', ');
}

function Meta({ k, v, loading }: { k: string; v: string | null; loading?: boolean }) {
  return (
    <div className="meta">
      <dt>{k}</dt>
      <dd className={v === TBA ? 'tba' : ''}>{loading ? <span className="skeleton" aria-label="Загрузка" /> : v}</dd>
    </div>
  );
}

function Status({ state, release }: { state: ReleaseState; release: Release | null }) {
  if (state.status === 'loading') return <span className="status">Проверяем релизы…</span>;
  if (state.status === 'error') return <span className="status bad">Нет данных</span>;
  if (release && Object.keys(release.assets).length) return <span className="status ok"><span className="dot" aria-hidden /> Доступно</span>;
  return <span className="status wait"><Clock size={13} aria-hidden /> Скоро</span>;
}

function Explain({ state, release }: { state: ReleaseState; release: Release | null }) {
  if (state.status === 'loading') return null;
  if (state.status === 'error')
    return (
      <p className="dl-msg bad" id="dl-why" role="status">
        <AlertCircle size={16} aria-hidden /> Не удалось загрузить сведения о релизе ({state.message}). Проверьте соединение или откройте
        страницу релизов на GitHub.
      </p>
    );
  if (!release)
    return (
      <p className="dl-msg" id="dl-why" role="status">
        <Clock size={16} aria-hidden /> <span><b>Установщики пока не опубликованы.</b> Кнопки станут активными, как только релиз с файлами для Mac и Windows появится в GitHub Releases.</span>
      </p>
    );
  const missing = config.releaseSource.platforms.filter((p) => !release.assets[p.id]);
  if (missing.length)
    return (
      <p className="dl-msg" id="dl-why" role="status">
        <AlertCircle size={16} aria-hidden />{' '}
        <span>
          В релизе {release.version} пока нет установщика для {missing.map((p) => p.label).join(' и ')}.
        </span>
      </p>
    );
  return null;
}
