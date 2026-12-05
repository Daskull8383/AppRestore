import { ArrowDownToLine, BookOpen, ExternalLink, AlertCircle, Clock, Link2 } from 'lucide-react';
import { Reveal, SectionHead } from '../components/ui';
import { asset, config, pricingNote, releasesUrl } from '../lib/config';
import { formatDate, formatSize, type Release, type ReleaseState } from '../lib/releases';

const TBA = 'Будет объявлено';

export function Download({ state, onInstall }: { state: ReleaseState; onInstall: () => void }) {
  const latest = state.status === 'ready' ? state.data.latest : null;
  const hasIpa = !!latest?.ipaUrl;
  const fallback = config.links.fallbackDownloadUrl;
  const minIOS = latest?.minimumIOS ?? config.compatibility.minimumIOS;
  const devices = config.compatibility.devices;

  return (
    <section id="download" className="section download-section" aria-labelledby="download-title">
      <div className="container">
        <SectionHead
          center
          eyebrow="Скачать"
          title={<span id="download-title">AppRestore для iPhone</span>}
          lead="Файл публикуется как вложение к релизу на GitHub. Кнопка ведёт прямо на него — без посредников и страниц-заглушек."
        />

        <Reveal className={`dl-card ${hasIpa ? 'live' : ''}`}>
          <div className="dl-border" aria-hidden />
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
              <Meta k="Версия" v={state.status === 'loading' ? null : latest?.version ?? TBA} loading={state.status === 'loading'} />
              {latest?.build && <Meta k="Сборка" v={latest.build} />}
              <Meta k="Размер IPA" v={state.status === 'loading' ? null : formatSize(latest?.sizeBytes ?? null) ?? TBA} loading={state.status === 'loading'} />
              <Meta k="Дата релиза" v={state.status === 'loading' ? null : formatDate(latest?.date ?? null) ?? TBA} loading={state.status === 'loading'} />
              <Meta k="Минимальная iOS" v={minIOS ? `iOS ${minIOS.replace(/^ios\s*/i, '')}` : TBA} />
              <Meta k="Устройства" v={devices.length ? devices.join(', ') : TBA} />
              {config.pricing && (
                <Meta
                  k="Цена"
                  v={[config.pricing.download === 'free' ? 'Бесплатно' : 'Платно', config.pricing.inAppPurchase ? `лицензия в приложении${config.pricing.licensePrice ? ` (${config.pricing.licensePrice})` : ''}` : null].filter(Boolean).join(', ')}
                />
              )}
            </dl>

            <div className="dl-actions">
              {hasIpa ? (
                <a className="btn btn-primary btn-lg dl-main" href={latest!.ipaUrl!} download={latest!.ipaName ?? undefined} rel="noopener">
                  <ArrowDownToLine size={18} aria-hidden /> Скачать AppRestore
                  <span className="btn-note">{[latest!.ipaName, formatSize(latest!.sizeBytes)].filter(Boolean).join(' · ')}</span>
                </a>
              ) : (
                <button className="btn btn-primary btn-lg dl-main" disabled aria-describedby="dl-why">
                  <ArrowDownToLine size={18} aria-hidden /> Скачать AppRestore
                </button>
              )}
              <button className="btn btn-ghost btn-lg" onClick={onInstall}>
                <BookOpen size={18} aria-hidden /> Инструкция по установке
              </button>
              {fallback && (
                <a className="btn btn-ghost btn-lg" href={fallback} rel="noopener" target="_blank">
                  <Link2 size={18} aria-hidden /> Альтернативная загрузка
                </a>
              )}
            </div>

            <Explain state={state} release={latest} />

            {latest?.sha256 && (
              <p className="dl-hash">
                SHA-256: <code>{latest.sha256}</code>
              </p>
            )}

            <div className="dl-foot">
              {latest?.releaseUrl ? (
                <a href={latest.releaseUrl} target="_blank" rel="noopener" className="link">
                  Страница релиза {latest.tag ?? latest.version} <ExternalLink size={14} aria-hidden />
                </a>
              ) : (
                <a href={releasesUrl} target="_blank" rel="noopener" className="link">
                  Все релизы на GitHub <ExternalLink size={14} aria-hidden />
                </a>
              )}
              {pricingNote() && <span className="dl-price">{pricingNote()}.</span>}
              <span>Установка IPA требует подписи — см. инструкцию. Загрузка файла не означает автоматическую установку.</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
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
  if (release?.ipaUrl) return <span className="status ok"><span className="dot" aria-hidden /> Доступно</span>;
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
        <Clock size={16} aria-hidden /> <span><b>Файл пока не опубликован.</b> Кнопка станет активной, как только первый релиз с IPA появится в GitHub Releases.</span>
      </p>
    );
  if (!release.ipaUrl)
    return (
      <p className="dl-msg" id="dl-why" role="status">
        <AlertCircle size={16} aria-hidden /> <span>Релиз {release.version} опубликован, но IPA-файл к нему ещё не прикреплён.</span>
      </p>
    );
  return null;
}
