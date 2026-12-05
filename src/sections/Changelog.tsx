import { ExternalLink } from 'lucide-react';
import { Accordion, Reveal, SectionHead } from '../components/ui';
import { config, releasesUrl } from '../lib/config';
import { formatDate, formatSize, type ReleaseState } from '../lib/releases';

export function Changelog({ state }: { state: ReleaseState }) {
  const releases = state.status === 'ready' ? state.data.releases : [];
  return (
    <section id="changelog" className="section" aria-labelledby="changelog-title">
      <div className="container narrow">
        <SectionHead eyebrow="История версий" title={<span id="changelog-title">Что нового</span>} />
        <Reveal>
          {state.status === 'loading' && <div className="skeleton block" aria-label="Загрузка истории версий" />}
          {state.status === 'error' && (
            <p className="empty">
              Историю версий не удалось загрузить.{' '}
              <a className="link" href={releasesUrl} target="_blank" rel="noopener">
                Открыть релизы на GitHub <ExternalLink size={14} aria-hidden />
              </a>
            </p>
          )}
          {state.status === 'ready' && releases.length === 0 && (
            <div className="empty">
              <p>Релизов пока нет. История изменений появится здесь автоматически после первой публикации в GitHub Releases.</p>
            </div>
          )}
          {releases.length > 0 && (
            <Accordion
              defaultOpen={0}
              items={releases.map((r, i) => ({
                highlight: i === 0,
                title: (
                  <>
                    <span className="ver">v{r.version}</span>
                    {i === 0 && <span className="tag accent">Последняя</span>}
                    {r.prerelease && <span className="tag">Пре-релиз</span>}
                  </>
                ),
                meta: [formatDate(r.date), r.build && `сборка ${r.build}`].filter(Boolean).join(' · '),
                body: (
                  <>
                    {r.notes.length ? (
                      <ul className="notes">
                        {r.notes.map((n, j) => (
                          <li key={j}>{n}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="muted">Описание изменений не указано.</p>
                    )}
                    <p className="notes-foot">
                      {config.releaseSource.platforms.map((p) => {
                        const a = r.assets[p.id];
                        return a ? (
                          <a key={p.id} className="link" href={a.url} rel="noopener">
                            {p.label}{a.sizeBytes ? ` · ${formatSize(a.sizeBytes)}` : ''}
                          </a>
                        ) : null;
                      })}
                      {r.releaseUrl && (
                        <a className="link" href={r.releaseUrl} target="_blank" rel="noopener">
                          Релиз на GitHub <ExternalLink size={13} aria-hidden />
                        </a>
                      )}
                    </p>
                  </>
                ),
              }))}
            />
          )}
        </Reveal>
      </div>
    </section>
  );
}
