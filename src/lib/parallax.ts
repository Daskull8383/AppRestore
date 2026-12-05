import { useEffect } from 'react';
import { prefersReducedMotion } from './motion';

/**
 * Scroll parallax for every element with `data-speed` (e.g. data-speed="0.2").
 * Offset = distance of the element's centre from the viewport centre × speed,
 * written to the CSS `translate` property so it never fights `transform` animations.
 * Positive speed = moves slower than the page (feels farther away).
 * One passive scroll listener + rAF; off under prefers-reduced-motion.
 * Optional `data-speed-x` adds horizontal drift; `data-fade` fades the layer as it leaves the top.
 */
export function useParallax() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const mq = window.matchMedia('(max-width: 700px)');
    let items: { el: HTMLElement; s: number; sx: number; fade: boolean; base: number }[] = [];
    let raf = 0;

    const measure = () => {
      items = [...document.querySelectorAll<HTMLElement>('[data-speed]')].map((el) => {
        el.style.translate = '';
        const r = el.getBoundingClientRect();
        return {
          el,
          s: parseFloat(el.dataset.speed || '0') * (mq.matches ? 0.5 : 1),
          sx: parseFloat(el.dataset.speedX || '0') * (mq.matches ? 0.5 : 1),
          fade: el.dataset.fade !== undefined,
          base: r.top + window.scrollY + r.height / 2,
        };
      });
      frame();
    };

    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      const mid = window.scrollY + vh / 2;
      for (const it of items) {
        const d = it.base - mid;
        if (Math.abs(d) > vh * 1.6) continue; // off-screen: skip work
        const y = (-d * it.s).toFixed(1);
        const x = (-d * it.sx).toFixed(1);
        it.el.style.translate = `${x}px ${y}px`;
        if (it.fade) it.el.style.opacity = String(Math.max(0, Math.min(1, 1 - (-d - vh * 0.3) / (vh * 0.6))));
      }
    };
    const onScroll = () => (raf ||= requestAnimationFrame(frame));

    // Measure after fonts/layout settle; re-measure on resize and when content height changes.
    const ro = new ResizeObserver(() => measure());
    ro.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    measure();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      items.forEach((it) => {
        it.el.style.translate = '';
        it.el.style.opacity = '';
      });
    };
  }, []);
}
