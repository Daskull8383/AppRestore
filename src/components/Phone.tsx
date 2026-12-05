// Демонстрационные макеты интерфейса AppRestore, собранные из HTML/CSS.
// Это НЕ скриншоты реального приложения. Чтобы показать настоящий экран,
// положите PNG в public/assets/screens/<id>.png и укажите его в SCREEN_IMAGES.
import type { ReactNode } from 'react';
import { Search, ChevronLeft, Check, AlertTriangle, Info, Smartphone, Clock, Download, ShieldCheck, Home, Grid3x3, Settings } from 'lucide-react';
import { demoApps, demoDetailApp, type DemoApp } from '../lib/content';
import { asset } from '../lib/config';

export type ScreenId = 'home' | 'catalog' | 'app' | 'info' | 'restore';

/** Real screenshots override mockups: e.g. { home: 'assets/screens/home.png' } */
export const SCREEN_IMAGES: Partial<Record<ScreenId, string>> = {};

export function Phone({ screen, className = '', label = true }: { screen: ScreenId; className?: string; label?: boolean }) {
  const img = SCREEN_IMAGES[screen];
  return (
    <figure className={`phone ${className}`}>
      <div className="phone-body">
        <div className="phone-screen">
          <div className="island" aria-hidden />
          <StatusBar />
          {img ? <img className="phone-shot" src={asset(img)} alt="Экран AppRestore" /> : <Screen id={screen} />}
        </div>
      </div>
      {label && !img && <figcaption className="demo-label">Демонстрационный макет</figcaption>}
    </figure>
  );
}

function StatusBar() {
  return (
    <div className="ui-status" aria-hidden>
      <span>9:41</span>
      <span className="ui-status-r">
        <i className="sig" />
        <i className="bat" />
      </span>
    </div>
  );
}

const AppIcon = ({ app, hue, size = 34 }: { app: DemoApp; hue?: number; size?: number }) => {
  const h = hue ?? app.hue;
  const letter = app.letter ?? app.name[0];
  return (
    <span
      className="ui-icon"
      style={{
        width: size,
        height: size,
        fontSize: letter.length > 1 ? size * 0.36 : size * 0.44,
        background: hue === undefined && app.bg ? app.bg : `linear-gradient(145deg, hsl(${h} 85% 62%), hsl(${(h + 40) % 360} 75% 42%))`,
      }}
      aria-hidden
    >
      {letter}
    </span>
  );
};

const Chip = ({ tone, children }: { tone: string; children: ReactNode }) => <span className={`ui-chip ${tone}`}>{children}</span>;

function TabBar({ active }: { active: number }) {
  const items = [Home, Grid3x3, Clock, Settings];
  return (
    <div className="ui-tabbar" aria-hidden>
      {items.map((I, i) => (
        <I key={i} size={17} className={i === active ? 'on' : ''} />
      ))}
    </div>
  );
}

function Screen({ id }: { id: ScreenId }) {
  switch (id) {
    case 'home':
      return (
        <div className="ui" aria-hidden>
          <p className="ui-kicker">AppRestore</p>
          <h4 className="ui-h">Найдите приложение</h4>
          <div className="ui-search">
            <Search size={13} /> Название, ссылка или ID
          </div>
          <p className="ui-sub">Недавние проверки</p>
          <div className="ui-list">
            {demoApps.slice(0, 4).map((a) => (
              <div className="ui-row" key={a.name}>
                <AppIcon app={a} />
                <div className="ui-row-t">
                  <b>{a.name}</b>
                  <small>{a.dev}</small>
                </div>
                <Chip tone={a.tone}>{a.status}</Chip>
              </div>
            ))}
          </div>
          <TabBar active={0} />
        </div>
      );
    case 'catalog':
      return (
        <div className="ui" aria-hidden>
          <h4 className="ui-h">Каталог</h4>
          <div className="ui-seg">
            <span className="on">Все</span>
            <span>Игры</span>
            <span>Утилиты</span>
          </div>
          <div className="ui-grid">
            {demoApps.slice(0, 6).map((a, i) => (
              <div className="ui-tile" key={i}>
                <AppIcon app={a} size={40} />
                <b>{a.name}</b>
                <small>{a.status}</small>
              </div>
            ))}
          </div>
          <TabBar active={1} />
        </div>
      );
    case 'app': {
      const a = demoDetailApp;
      return (
        <div className="ui" aria-hidden>
          <p className="ui-back">
            <ChevronLeft size={14} /> Поиск
          </p>
          <div className="ui-hero">
            <AppIcon app={a} size={62} />
            <div>
              <h4 className="ui-h sm">{a.name}</h4>
              <small>{a.dev}</small>
              <Chip tone="ok">{a.status}</Chip>
            </div>
          </div>
          <div className="ui-stats">
            <div><b>3.4</b><small>Версия</small></div>
            <div><b>iOS 13+</b><small>Требует</small></div>
            <div><b>2021</b><small>Удалено</small></div>
          </div>
          <div className="ui-card">
            <p className="ui-line"><Check size={13} className="ok" /> Совместимо с этим устройством</p>
            <p className="ui-line"><Check size={13} className="ok" /> Найдено в истории покупок</p>
            <p className="ui-line"><Info size={13} /> Доступна последняя версия 3.4</p>
          </div>
          <div className="ui-cta">Посмотреть способы</div>
        </div>
      );
    }
    case 'info':
      return (
        <div className="ui" aria-hidden>
          <p className="ui-back"><ChevronLeft size={14} /> Echo Radio</p>
          <h4 className="ui-h sm">Информация</h4>
          <div className="ui-card">
            <p className="ui-kv"><span>Статус</span><Chip tone="warn">Снято с продажи</Chip></p>
            <p className="ui-kv"><span>Последняя версия</span><b>2.8.1</b></p>
            <p className="ui-kv"><span>Мин. iOS</span><b>12.0</b></p>
            <p className="ui-kv"><span>Регионы</span><b>—</b></p>
          </div>
          <p className="ui-sub">История</p>
          <div className="ui-timeline">
            {[
              ['2023', 'Снято с продажи'],
              ['2022', 'Версия 2.8.1'],
              ['2020', 'Версия 2.0'],
              ['2017', 'Первый релиз'],
            ].map(([y, t]) => (
              <div className="ui-tl" key={y}>
                <i />
                <b>{y}</b>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>
      );
    case 'restore':
      return (
        <div className="ui" aria-hidden>
          <p className="ui-back"><ChevronLeft size={14} /> Pixel Atlas</p>
          <h4 className="ui-h sm">Восстановление</h4>
          <div className="ui-steps">
            <div className="ui-step done"><span><Check size={12} /></span><div><b>Совместимость</b><small>iPhone · iOS подходит</small></div></div>
            <div className="ui-step done"><span><Check size={12} /></span><div><b>Доступность</b><small>Есть в истории покупок</small></div></div>
            <div className="ui-step now"><span><Download size={12} /></span><div><b>Инструкция</b><small>Повторная загрузка через App Store → Покупки</small></div></div>
            <div className="ui-step"><span><Smartphone size={12} /></span><div><b>Проверка запуска</b><small>После установки</small></div></div>
          </div>
          <div className="ui-note"><AlertTriangle size={13} /> Результат зависит от Apple ID, региона и совместимости.</div>
          <div className="ui-note soft"><ShieldCheck size={13} /> Пароль Apple ID вводится только в окнах Apple.</div>
        </div>
      );
  }
}
