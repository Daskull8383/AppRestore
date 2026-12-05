import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { asset } from '../lib/config';
import { useInView } from '../lib/motion';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="logo">
      <img className="logo-mark" src={asset('brand/logo-mark.svg')} alt="" width={44} height={15} />
      {!compact && <span className="logo-word">AppRestore</span>}
    </span>
  );
}

/** Fades/slides children in when scrolled into view. `delay` in ms for staggering. */
export function Reveal({
  children,
  delay = 0,
  as: Tag = 'div',
  className = '',
  style,
  speed,
}: {
  children: ReactNode;
  delay?: number;
  as?: 'div' | 'li' | 'article' | 'section';
  className?: string;
  style?: CSSProperties;
  /** scroll-parallax factor, see lib/parallax.ts */
  speed?: number;
}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <Tag
      ref={ref as any}
      className={`reveal ${inView ? 'is-in' : ''} ${className}`}
      style={{ ...style, ['--d' as any]: `${delay}ms` }}
      data-speed={speed}
    >
      {children}
    </Tag>
  );
}

export function SectionHead({ eyebrow, title, lead, center }: { eyebrow: string; title: ReactNode; lead?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={`section-head ${center ? 'center' : ''}`} speed={0.07}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="h2">{title}</h2>
      {lead && <p className="lead">{lead}</p>}
    </Reveal>
  );
}

export function Accordion({ items, defaultOpen = -1 }: { items: { title: ReactNode; meta?: ReactNode; body: ReactNode; highlight?: boolean }[]; defaultOpen?: number }) {
  const [open, setOpen] = useState(defaultOpen);
  const base = useId();
  return (
    <div className="accordion">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className={`acc-item ${isOpen ? 'open' : ''} ${it.highlight ? 'highlight' : ''}`}>
            <h3 className="acc-h">
              <button
                className="acc-btn"
                aria-expanded={isOpen}
                aria-controls={`${base}-${i}`}
                id={`${base}-b${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span className="acc-title">{it.title}</span>
                {it.meta && <span className="acc-meta">{it.meta}</span>}
                <ChevronDown className="acc-chev" size={20} aria-hidden />
              </button>
            </h3>
            <div className="acc-panel" id={`${base}-${i}`} role="region" aria-labelledby={`${base}-b${i}`} {...(!isOpen ? { inert: '' as any } : {})}>
              <div className="acc-inner">
                <div className="acc-body">{it.body}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.classList.add('modal-open');
    }
    if (!open && d.open) d.close();
    if (!open) document.documentElement.classList.remove('modal-open');
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="modal-card">
        <header className="modal-head">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <X size={20} />
          </button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </dialog>
  );
}
