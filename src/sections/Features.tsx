import type { PointerEvent } from 'react';
import { Reveal, SectionHead } from '../components/ui';
import { features } from '../lib/content';

// Spotlight follows the pointer inside each card (CSS reads --mx/--my).
const spot = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

export function Features() {
  const anyConcept = features.some((f) => f.status === 'concept');
  return (
    <section id="features" className="section" aria-labelledby="features-title">
      <div className="orb orb-features" aria-hidden data-speed="0.35" />
      <div className="container">
        <SectionHead
          eyebrow="Возможности"
          title={<span id="features-title">Всё, чтобы разобраться.<br /><span className="dim">Ничего лишнего.</span></span>}
          lead="AppRestore собирает в одном месте то, что обычно приходится искать по форумам и архивам: что случилось с приложением и можно ли вернуть к нему доступ."
        />
        <div className="f-grid">
          {features.map((f, i) => (
            <Reveal key={f.title} as="article" className="f-card" delay={i * 70} speed={i % 3 === 1 ? -0.06 : i % 3 === 2 ? 0.03 : 0}>
              <div onPointerMove={spot} className="f-card-in">
                <div className="f-icon" aria-hidden>
                  <f.icon size={22} strokeWidth={1.7} />
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
                {f.status === 'concept' && <span className="tag">Концепция</span>}
              </div>
            </Reveal>
          ))}
        </div>
        {anyConcept && (
          <Reveal className="fineprint">
            «Концепция» — возможность запланирована, но ещё не подтверждена опубликованным релизом. Окончательный список функций
            указывается в описании каждой версии.
          </Reveal>
        )}
      </div>
    </section>
  );
}
