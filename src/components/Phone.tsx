// Визуальные макеты: окно приложения на компьютере (настоящие скриншоты интерфейса
// на демо-данных из public/assets/screens) и iPhone в состоянии «подключён».
// Чтобы заменить скриншот — положите файл с тем же именем в public/assets/screens/.
import { Check, Wifi } from 'lucide-react';
import { demoApps, type DemoApp } from '../lib/content';
import { asset } from '../lib/config';

export type ScreenId = 'overview' | 'store' | 'purchases' | 'archive' | 'devices';

export const SCREENS: Record<ScreenId, { file: string; alt: string }> = {
  overview: { file: 'assets/screens/overview.jpg', alt: 'Раздел «Обзор»: сводка архива IPA, подключённое устройство и Apple ID' },
  store: { file: 'assets/screens/store.jpg', alt: 'Раздел «App Store»: поиск по названию, App Store ID, ссылке или Bundle ID' },
  purchases: { file: 'assets/screens/purchases.jpg', alt: 'Раздел «Покупки Apple ID»: подтверждённая история покупок и сохранение в архив' },
  archive: { file: 'assets/screens/archive.jpg', alt: 'Раздел «Архив IPA»: список IPA с проверкой целостности' },
  devices: { file: 'assets/screens/devices.jpg', alt: 'Раздел «Подключение»: iPhone подключён по USB, сведения об устройстве' },
};

export function MacWindow({ screen, eager = false, className = '' }: { screen: ScreenId; eager?: boolean; className?: string }) {
  const s = SCREENS[screen];
  return (
    <div className={`mac ${className}`}>
      <div className="mac-bar" aria-hidden>
        <i /> <i /> <i />
      </div>
      <img
        className="mac-shot"
        src={asset(s.file)}
        alt={s.alt}
        width={1440}
        height={900}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        {...(eager ? { fetchpriority: 'high' } : {})}
      />
    </div>
  );
}

/** iPhone showing the connected state — illustration, not an app screen. */
export function PhoneConnected() {
  return (
    <div className="phone" aria-hidden>
      <div className="phone-body">
        <div className="phone-screen">
          <div className="island" />
          <div className="ui-status">
            <span>9:41</span>
            <span className="ui-status-r">
              <i className="sig" />
              <i className="bat" />
            </span>
          </div>
          <div className="pc-center">
            <span className="pc-ring">
              <Check size={30} strokeWidth={2.4} />
            </span>
            <b>Подключено</b>
            <small>
              <Wifi size={12} /> к AppRestore по Wi-Fi
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}

const AppIcon = ({ app, size = 34 }: { app: DemoApp; size?: number }) => {
  const letter = app.letter ?? app.name[0];
  return (
    <span
      className="ui-icon"
      style={{
        width: size,
        height: size,
        fontSize: letter.length > 1 ? size * 0.36 : size * 0.44,
        background: app.bg ?? `linear-gradient(145deg, hsl(${app.hue} 55% 52%), hsl(${(app.hue + 30) % 360} 50% 32%))`,
      }}
      aria-hidden
    >
      {letter}
    </span>
  );
};

/** Floating card «Недавние проверки» (demo data). */
export function RecentCard() {
  return (
    <div className="recent" aria-hidden>
      <p className="recent-h">Недавние проверки</p>
      {demoApps.slice(0, 3).map((a) => (
        <div className="ui-row" key={a.name}>
          <AppIcon app={a} />
          <div className="ui-row-t">
            <b>{a.name}</b>
            <small>{a.dev}</small>
          </div>
          <span className={`ui-chip ${a.tone}`}>{a.status}</span>
        </div>
      ))}
    </div>
  );
}
