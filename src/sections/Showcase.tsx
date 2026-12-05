import { useRef, useState, type KeyboardEvent } from 'react';
import { Phone, type ScreenId } from '../components/Phone';
import { Reveal, SectionHead } from '../components/ui';

const tabs: { id: ScreenId; label: string; text: string }[] = [
  { id: 'home', label: 'Главный экран', text: 'Строка поиска и недавние проверки — всё начинается с одного поля.' },
  { id: 'catalog', label: 'Каталог', text: 'Приложения, сгруппированные по категориям, с понятным статусом доступности.' },
  { id: 'app', label: 'Карточка приложения', text: 'Версия, требования и совместимость с вашим устройством в одном месте.' },
  { id: 'info', label: 'Информация', text: 'Статус в магазине и хронология версий приложения.' },
  { id: 'restore', label: 'Восстановление', text: 'Пошаговая проверка и инструкция — только если законный способ существует.' },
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
          title={<span id="showcase-title">Посмотрите, как это может выглядеть</span>}
          lead="Демонстрационные макеты интерфейса. Это не скриншоты приложения: реальные экраны появятся с первым релизом."
        />
        <Reveal className="showcase">
          <div className="tabs" role="tablist" aria-label="Экраны интерфейса" onKeyDown={onKey}>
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
            <div className="showcase-glow" aria-hidden data-speed="0.3" />
            <div className="showcase-phones">
              {tabs.map((t, i) => {
                const off = i - active;
                return (
                  <div
                    key={t.id}
                    className={`sc-phone ${off === 0 ? "center" : ""} ${Math.abs(off) > 2 ? "far" : ""}`}
                    style={{ ['--off' as any]: off, ['--abs' as any]: Math.abs(off) }}
                    aria-hidden={off !== 0}
                    onClick={() => setActive(i)}
                  >
                    <Phone screen={t.id} label={false} />
                  </div>
                );
              })}
            </div>
            <p className="showcase-caption" aria-live="polite">
              <b>{tabs[active].label}.</b> {tabs[active].text} <span className="demo-inline">Демонстрационный макет</span>
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
