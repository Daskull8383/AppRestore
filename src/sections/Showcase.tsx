import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SCREENS, type ScreenId } from '../components/Phone';
import { Reveal, SectionHead } from '../components/ui';

const tabs: { id: ScreenId; label: string; text: string }[] = [
  { id: 'overview', label: 'Обзор', text: 'Сводка архива, подключённый iPhone и Apple ID — на одном экране.' },
  { id: 'store', label: 'App Store', text: 'Поиск по названию, ссылке apps.apple.com, App Store ID или Bundle ID. Сначала — по вашей базе, без интернета.' },
  { id: 'purchases', label: 'Покупки Apple ID', text: 'Подтверждённая история покупок вашего Apple ID и сохранение приложений в архив.' },
  { id: 'archive', label: 'Архив IPA', text: 'Ваши IPA на компьютере с проверкой целостности SHA-256, версиями и фильтрами.' },
  { id: 'devices', label: 'Подключение', text: 'iPhone по USB или Wi-Fi через системную службу Apple, без драйверов.' },
];

const BASE = import.meta.env.BASE_URL;
const N = tabs.length;
/** Shortest signed distance from the active slide on a circular track: -2…2 */
const offsetOf = (i: number, active: number) => {
  let o = (i - active + N) % N;
  if (o > N / 2) o -= N;
  return o;
};
/** Position, size and dimming for a slide by its offset (coverflow without 3D transforms) */
const look = (o: number) => {
  const a = Math.abs(o);
  return {
    ['--x' as any]: `${o * 62}%`,
    ['--s' as any]: a === 0 ? 1 : a === 1 ? 0.5 : 0.35,
    ['--op' as any]: a === 0 ? 1 : a === 1 ? 0.42 : 0,
    zIndex: 10 - a,
  };
};

export function Showcase() {
  const [active, setActive] = useState(0);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (d: number) => setActive((a) => (a + d + N) % N);

  // swipe on touch / pen (mouse uses clicks on side slides and arrows)
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const down = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') swipe.current = { x: e.clientX, y: e.clientY };
  };
  const up = (e: PointerEvent) => {
    const s0 = swipe.current;
    swipe.current = null;
    if (!s0) return;
    const dx = e.clientX - s0.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s0.y)) go(dx < 0 ? 1 : -1);
  };

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (active + d + tabs.length) % tabs.length;
    setActive(n);
    btns.current[n]?.focus();
  };

  return (
    <section id="showcase" className="section" aria-labelledby="showcase-title">
      <div className="container">
        <SectionHead
          center
          eyebrow="Интерфейс"
          title={<span id="showcase-title">Всё под рукой</span>}
          lead="Настоящий интерфейс AppRestore. На скриншотах — демонстрационные данные: приложения и устройство условные."
        />
        <Reveal className="showcase">
          <div className="tabs" role="tablist" aria-label="Разделы приложения" onKeyDown={onKey}>
            {tabs.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => (btns.current[i] = el)}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={active === i}
                aria-controls="showcase-panel"
                tabIndex={active === i ? 0 : -1}
                className={`tab ${active === i ? 'on' : ''}`}
                onClick={() => setActive(i)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="showcase-stage" id="showcase-panel" role="tabpanel" aria-labelledby={`tab-${tabs[active].id}`}>
            <div className="showcase-glow" aria-hidden data-speed="0.25" />
            <div className="sc-track" onPointerDown={down} onPointerUp={up} onPointerCancel={() => (swipe.current = null)}>
              {tabs.map((t, i) => {
                const o = offsetOf(i, active);
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`sc-slide ${o === 0 ? 'on' : ''}`}
                    style={look(o)}
                    tabIndex={Math.abs(o) === 1 ? 0 : -1}
                    aria-hidden={o !== 0 && Math.abs(o) !== 1}
                    aria-label={o === 0 ? undefined : `Показать: ${t.label}`}
                    disabled={o === 0}
                    onClick={() => setActive(i)}
                  >
                    <img
                      src={`${BASE}assets/macbook/carousel-${t.id}-1600.webp`}
                      srcSet={`${BASE}assets/macbook/carousel-${t.id}-900.webp 900w, ${BASE}assets/macbook/carousel-${t.id}-1600.webp 1600w`}
                      sizes="(max-width: 700px) 100vw, 1100px"
                      width={1600}
                      height={1088}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      alt={o === 0 ? `MacBook с AppRestore. ${SCREENS[t.id].alt} (демо-данные)` : ''}
                    />
                  </button>
                );
              })}
              <button type="button" className="sc-arrow prev" onClick={() => go(-1)} aria-label="Предыдущий экран">
                <ChevronLeft size={22} aria-hidden />
              </button>
              <button type="button" className="sc-arrow next" onClick={() => go(1)} aria-label="Следующий экран">
                <ChevronRight size={22} aria-hidden />
              </button>
            </div>
            <div className="sc-dots" aria-hidden>
              {tabs.map((t, i) => <i key={t.id} className={i === active ? 'on' : ''} />)}
            </div>
            <p className="showcase-caption" aria-live="polite">
              <b>{tabs[active].label}.</b> {tabs[active].text} <span className="demo-inline">Демо-данные</span>
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
