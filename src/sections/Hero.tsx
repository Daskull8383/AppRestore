import { useEffect, useRef } from 'react';
import { ArrowDownToLine, ArrowRight, Search, ShieldCheck, History } from 'lucide-react';
import { Phone } from '../components/Phone';
import { config, pricingNote } from '../lib/config';
import { prefersReducedMotion } from '../lib/motion';

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);

  // Pointer tilt of the device (scroll parallax is in lib/parallax.ts). rAF-throttled, off for reduced motion / touch.
  useEffect(() => {
    const el = stage.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    let px = 0, py = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty('--rx', `${(-py * 6).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(px * 9).toFixed(2)}deg`);
    };
    const queue = () => (raf ||= requestAnimationFrame(apply));
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
      queue();
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero-glow" aria-hidden data-speed="0.45" />
      <div className="hero-grid-bg" aria-hidden data-speed="0.25" />
      <div className="orb orb-hero" aria-hidden data-speed="0.6" data-speed-x="0.08" />
      <div className="container hero-inner">
        <div className="hero-copy" data-speed="0.14" data-fade>
          <p className="pill hero-in" style={{ ['--d' as any]: '0ms' }}>
            <span className="dot" aria-hidden /> Независимый проект для iPhone и iPad
          </p>
          <h1 id="hero-title" className="h1 hero-in" style={{ ['--d' as any]: '120ms' }}>
            Приложения, которые <span className="grad">вы считали потерянными</span>
          </h1>
          <p className="hero-sub hero-in" style={{ ['--d' as any]: '240ms' }}>
            {config.app.description}
          </p>
          <div className="hero-actions hero-in" style={{ ['--d' as any]: '360ms' }}>
            <a href="#download" className="btn btn-primary btn-lg">
              <ArrowDownToLine size={18} aria-hidden /> Скачать AppRestore
            </a>
            <a href="#how" className="btn btn-ghost btn-lg">
              Как это работает <ArrowRight size={18} aria-hidden />
            </a>
          </div>
          {pricingNote() && <p className="hero-note hero-in" style={{ ['--d' as any]: '480ms' }}>{pricingNote()}</p>}
        </div>

        <div className="hero-stage" ref={stage} data-speed="-0.08">
          <div className="hero-device">
            <Phone screen="home" />
          </div>
          <div className="fc-wrap fc-1" data-speed="-0.22" aria-hidden><div className="float-card">
            <Search size={15} /> Поиск по ID и Bundle ID
          </div></div>
          <div className="fc-wrap fc-2" data-speed="0.18" aria-hidden><div className="float-card">
            <ShieldCheck size={15} /> Проверка совместимости
          </div></div>
          <div className="fc-wrap fc-3" data-speed="-0.12" aria-hidden><div className="float-card">
            <History size={15} /> История версий
          </div></div>
        </div>
      </div>
      <a href="#features" className="scroll-cue" aria-label="Прокрутить к возможностям">
        <span />
      </a>
    </section>
  );
}
