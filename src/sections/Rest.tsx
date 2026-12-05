import { KeyRound, Lock, EyeOff, Scale, ArrowDownToLine, ExternalLink } from 'lucide-react';
import { Accordion, Logo, Reveal, SectionHead } from '../components/ui';
import { faq, nav } from '../lib/content';
import { config, releasesUrl, repoUrl } from '../lib/config';
import type { Release } from '../lib/releases';

const security = [
  {
    icon: Lock,
    title: 'Разрешения',
    text: 'AppRestore не устанавливает драйверы и системные расширения и не просит прав администратора. С iPhone он работает через системную службу Apple — так же, как Finder.',
  },
  {
    icon: EyeOff,
    title: 'Ваши данные',
    text: 'IPA передаются только между вашим компьютером и iPhone в вашей сети. Сеть нужна для App Store (через ваш Apple ID), проверки лицензии и обновлений. Каждое обновление проверяется по цифровой подписи перед установкой.',
  },
  {
    icon: KeyRound,
    title: 'Apple ID и пароль',
    text: 'Apple ID открывает доступ к iCloud, платежам и «Локатору». Входите только в свой Apple ID и только в окне AppRestore или Apple, держите включённой двухфакторную аутентификацию и никогда не передавайте пароль сторонним сайтам, ботам и людям.',
  },
  {
    icon: Scale,
    title: 'Ограничения',
    text: 'AppRestore не обходит DRM и FairPlay, не взламывает приложения и не даёт доступа к тому, что вы не получали. Установка возможна только в рамках проверок iOS: подпись, Apple ID на устройстве, версия системы.',
  },
];

export function Security() {
  return (
    <section id="security" className="section" aria-labelledby="security-title">
      <div className="orb orb-security" aria-hidden data-speed="0.4" data-speed-x="-0.05" />
      <div className="container">
        <SectionHead
          eyebrow="Безопасность"
          title={<span id="security-title">Честно о том,<br /><span className="dim">что возможно, а что нет.</span></span>}
        />
        <div className="sec-grid">
          {security.map((s, i) => (
            <Reveal key={s.title} as="article" className="sec-card" delay={i * 80} speed={i % 2 ? -0.05 : 0}>
              <s.icon size={22} strokeWidth={1.7} aria-hidden className="sec-icon" />
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="fineprint">
          Приложение не нотаризовано Apple и не подписано сертификатом Microsoft. У проекта нет сертификации, внешнего аудита безопасности или партнёрства с Apple. Если что-то из этого появится, это будет
          указано здесь со ссылкой на подтверждение.
        </Reveal>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="section" aria-labelledby="faq-title">
      <div className="container narrow">
        <SectionHead eyebrow="FAQ" title={<span id="faq-title">Частые вопросы</span>} />
        <Reveal>
          <Accordion
            items={faq.map((f) => ({
              title: f.q,
              body: f.a.map((p, i) => <p key={i}>{p}</p>),
            }))}
          />
        </Reveal>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="section cta" aria-labelledby="cta-title">
      <div className="cta-glow" aria-hidden data-speed="0.4" />
      <div className="container">
        <Reveal className="cta-in">
          <h2 id="cta-title" className="h2 big">
            Ваши приложения. Ваш доступ. <span className="grad">AppRestore.</span>
          </h2>
          <p className="lead">Откройте для себя новый способ работы с архивом приложений.</p>
          <a href="#download" className="btn btn-primary btn-lg">
            <ArrowDownToLine size={18} aria-hidden /> Скачать AppRestore
          </a>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer({ latest, onDoc }: { latest: Release | null; onDoc: (d: 'privacy' | 'terms') => void }) {
  const { contactEmail, telegram } = config.links;
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo />
          <p>{config.app.tagline}.</p>
          <p className="muted small">Версия приложения: {latest?.version ? `v${latest.version}` : 'будет объявлено'}</p>
        </div>
        <nav aria-label="Навигация в подвале">
          <h3>Разделы</h3>
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`}>{n.label}</a>
          ))}
          <a href="#changelog">История версий</a>
          <a href="#security">Безопасность</a>
        </nav>
        <div>
          <h3>Проект</h3>
          <a href={repoUrl} target="_blank" rel="noopener">GitHub <ExternalLink size={12} aria-hidden /></a>
          <a href={releasesUrl} target="_blank" rel="noopener">Релизы <ExternalLink size={12} aria-hidden /></a>
          <button className="link-btn" onClick={() => onDoc('privacy')}>Политика конфиденциальности</button>
          <button className="link-btn" onClick={() => onDoc('terms')}>Условия использования</button>
        </div>
        <div>
          <h3>Контакты</h3>
          {contactEmail && <a href={`mailto:${contactEmail}`}>{contactEmail}</a>}
          {telegram && <a href={telegram} target="_blank" rel="noopener">Telegram</a>}
          {!contactEmail && !telegram && <span className="muted">Контакты будут добавлены</span>}
        </div>
      </div>
      <div className="container footer-legal">
        <p>
          AppRestore — независимый проект, не связанный с Apple Inc. Apple и App Store являются товарными знаками Apple Inc.
        </p>
        <p>© {new Date().getFullYear()} AppRestore</p>
      </div>
    </footer>
  );
}

export function PrivacyDoc() {
  return (
    <div className="doc">
      <p className="muted">Редакция-черновик. Будет дополнена к первому релизу приложения.</p>
      <h3>Сайт</h3>
      <ul>
        <li>Сайт — статическая страница на GitHub Pages. Он не использует cookie, аналитику, рекламные трекеры и не содержит форм.</li>
        <li>При открытии страницы браузер загружает файлы с серверов GitHub. GitHub может вести технические журналы (например, IP-адрес) по своей политике конфиденциальности.</li>
        <li>Установщики (.dmg, .exe) загружаются напрямую из GitHub Releases.</li>
      </ul>
      <h3>Приложение</h3>
      <ul>
        <li>IPA-файлы и архив хранятся на вашем компьютере и передаются только на ваш iPhone в вашей сети.</li>
        <li>Сеть используется для обращения к App Store через ваш Apple ID, проверки лицензии и проверки обновлений.</li>
        <li>Ключ лицензии на Mac хранится в «Связке ключей» macOS.</li>
        <li>Полная политика обработки данных приложением будет опубликована здесь.</li>
      </ul>
      <h3>Контакты</h3>
      <p>{config.links.contactEmail ?? 'Контакт для обращений будет добавлен.'}</p>
    </div>
  );
}

export function TermsDoc() {
  return (
    <div className="doc">
      <p className="muted">Редакция-черновик. Будет дополнена к первому релизу приложения.</p>
      <ul>
        <li>AppRestore — независимый проект, не связанный с Apple Inc., не одобренный и не поддерживаемый Apple.</li>
        <li>Скачивание приложения бесплатное. Лицензия приобретается внутри приложения; цена и условия покупки показываются там до оплаты. Сайт платежи не принимает.</li>
        <li>Приложение и сайт предоставляются «как есть». Мы не гарантируем, что конкретное приложение можно найти, загрузить или установить.</li>
        <li>Используйте AppRestore только в отношении приложений, на которые у вас есть права, и в соответствии с условиями Apple и законами вашей страны.</li>
        <li>Запрещено использовать проект для обхода защиты от копирования (DRM, FairPlay) или получения доступа к чужому контенту.</li>
        <li>Apple, iPhone, iPad и App Store — товарные знаки Apple Inc.</li>
      </ul>
    </div>
  );
}
