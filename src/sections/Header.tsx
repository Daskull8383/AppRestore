import { useEffect, useState } from 'react';
import { Menu, X, ArrowDownToLine } from 'lucide-react';
import { Logo } from '../components/ui';
import { nav } from '../lib/content';
import { useActiveSection } from '../lib/motion';

const ids = nav.map((n) => n.id);

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(ids);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const mq = window.matchMedia('(min-width: 900px)');
    const wide = () => mq.matches && setOpen(false);
    window.addEventListener('keydown', esc);
    mq.addEventListener('change', wide);
    return () => {
      window.removeEventListener('keydown', esc);
      mq.removeEventListener('change', wide);
    };
  }, [open]);

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''} ${open ? 'open' : ''}`}>
      <div className="header-bar container">
        <a href="#home" className="header-logo" aria-label="AppRestore — на главную" onClick={() => setOpen(false)}>
          <Logo />
        </a>
        <nav className="header-nav" aria-label="Основная навигация">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'active' : ''} aria-current={active === n.id ? 'true' : undefined}>
              {n.label}
            </a>
          ))}
        </nav>
        <a href="#download" className="btn btn-white btn-sm header-cta">
          <ArrowDownToLine size={15} aria-hidden /> Скачать
        </a>
        <button className="icon-btn burger" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <div id="mobile-menu" className="mobile-menu" {...(!open ? { inert: '' as any } : {})}>
        <nav aria-label="Мобильная навигация">
          {nav.map((n, i) => (
            <a key={n.id} href={`#${n.id}`} style={{ ['--i' as any]: i }} onClick={() => setOpen(false)}>
              {n.label}
            </a>
          ))}
        </nav>
        <a href="#download" className="btn btn-primary btn-lg" onClick={() => setOpen(false)}>
          <ArrowDownToLine size={18} aria-hidden /> Скачать AppRestore
        </a>
      </div>
    </header>
  );
}
