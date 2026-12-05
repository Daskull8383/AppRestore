import { useRef, useState, type KeyboardEvent } from 'react';
import { MacWindow, type ScreenId } from '../components/Phone';
import { Reveal, SectionHead } from '../components/ui';

const tabs: { id: ScreenId; label: string; text: string }[] = [
  { id: 'overview', label: 'Обзор', text: 'Сводка архива, подключённый iPhone и Apple ID — на одном экране.' },
  { id: 'store', label: 'App Store', text: 'Поиск по названию, ссылке apps.apple.com, App Store ID или Bundle ID. Сначала — по вашей базе, без интернета.' },
  { id: 'purchases', label: 'Покупки Apple ID', text: 'Подтверждённая история покупок вашего Apple ID и сохранение приложений в архив.' },
  { id: 'archive', label: 'Архив IPA', text: 'Ваши IPA на компьютере с проверкой целостности SHA-256, версиями и фильтрами.' },
  { id: 'devices', label: 'Подключение', text: 'iPhone по USB или Wi-Fi через системную службу Apple, без драйверов.' },
];

export function Showcase() {
  const [active, setActive] = useState(0);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);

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
            <div className="sc-stack">
              {tabs.map((t, i) => (
                <div key={t.id} className={`sc-layer ${i === active ? 'on' : ''}`} aria-hidden={i !== active}>
                  <MacWindow screen={t.id} />
                </div>
              ))}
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
