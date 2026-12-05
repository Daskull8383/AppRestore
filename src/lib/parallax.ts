import { useEffect } from 'react';
import { prefersReducedMotion } from './motion';

/**
 * Scroll parallax for every element with a non-zero `data-speed` (e.g. data-speed="0.2").
 * Offset = distance of the element's centre from the viewport centre × speed,
 * written to the CSS `translate` property so it never fights `transform` animations.
 * Positive speed = moves slower than the page (feels farther away).
 * `data-speed-x` adds horizontal drift; `data-fade` fades the layer as it leaves the top.
 *
 * Performance: one passive scroll listener + one rAF per frame, positions measured once
 * (and again only on resize / debounced layout change) — no layout reads while scrolling.
 * Disabled under prefers-reduced-motion and on touch devices: iOS delivers scroll events
 * unevenly and resizes the viewport as the toolbar hides, so layers visibly jumped there.
 */
export function useParallax() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
    const narrow = window.matchMedia('(max-width: 700px)');
    type Item = { el: HTMLElement; s: number; sx: number; fade: boolean; base: number; y: number; lastY: string; lastO: string };
    let items: Item[] = [];
    let raf = 0;
    let vh = window.innerHeight;

    const measure = () => {
      vh = window.innerHeight;
      const k = narrow.matches ? 0.5 : 1;
      const prev = new Map(items.map((i) => [i.el, i.y]));
      items = [...document.querySelectorAll<HTMLElement>('[data-speed]')]
        .filter((el) => parseFloat(el.dataset.speed || '0') !== 0 || parseFloat(el.dataset.speedX || '0') !== 0)
        .filter((el) => !narrow.matches || el.closest('.hero'))
        .map((el) => {
          const r = el.getBoundingClientRect();
          const applied = prev.get(el) ?? 0; // subtract our own offset instead of resetting styles (no extra layout)
          return {
            el,
            s: parseFloat(el.dataset.speed || '0') * k,
            sx: parseFloat(el.dataset.speedX || '0') * k,
            fade: el.dataset.fade !== undefined,
            base: r.top + window.scrollY - applied + r.height / 2,
            y: applied,
            lastY: '',
            lastO: '',
          };
        });
      frame();
    };

    const frame = () => {
      raf = 0;
      const mid = window.scrollY + vh / 2;
      for (const it of items) {
        const d = it.base - mid;
        if (Math.abs(d) > vh * 1.5) continue; // far off-screen: skip
        it.y = -d * it.s;
        const t = `${(-d * it.sx).toFixed(1)}px ${it.y.toFixed(1)}px`;
        if (t !== it.lastY) it.el.style.translate = it.lastY = t;
        if (it.fade) {
          const o = Math.max(0, Math.min(1, 1 - (-d - vh * 0.3) / (vh * 0.6))).toFixed(2);
          if (o !== it.lastO) it.el.style.opacity = it.lastO = o;
        }
      }
    };
    const onScroll = () => (raf ||= requestAnimationFrame(frame));

    let t = 0;
    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastW) return; // height-only change (browser toolbar) — keep positions
      lastW = window.innerWidth;
      later();
    };
    const later = () => {
      clearTimeout(t);
      t = window.setTimeout(measure, 200);
    };
    const ro = new ResizeObserver(later); // e.g. accordion opened → positions below shift
    ro.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    narrow.addEventListener('change', measure);
    document.fonts?.ready.then(measure);
    measure();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      narrow.removeEventListener('change', measure);
      items.forEach((it) => {
        it.el.style.translate = '';
        it.el.style.opacity = '';
      });
    };
  }, []);
}
