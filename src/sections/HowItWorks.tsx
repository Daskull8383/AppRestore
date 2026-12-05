import { Reveal, SectionHead } from '../components/ui';
import { steps } from '../lib/content';
import { useInView } from '../lib/motion';

export function HowItWorks() {
  const [ref, inView] = useInView<HTMLOListElement>('0px 0px -20% 0px');
  return (
    <section id="how" className="section" aria-labelledby="how-title">
      <div className="container">
        <SectionHead
          eyebrow="Как это работает"
          title={<span id="how-title">Четыре шага.<br /><span className="dim">Без лишних обещаний.</span></span>}
          lead="Не каждое приложение можно вернуть. Зато всегда можно узнать, что с ним произошло и какие варианты остались."
        />
        <ol ref={ref} className={`steps ${inView ? 'is-in' : ''}`}>
          <span className="steps-line" aria-hidden>
            <span />
          </span>
          {steps.map((s, i) => (
            <li key={s.title} className="step" style={{ ['--i' as any]: i }}>
              <span className="step-num" aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <Reveal className="fineprint">
          AppRestore не обходит защиту приложений и не гарантирует восстановление: результат зависит от Apple ID, региона,
          совместимости устройства и политики Apple.
        </Reveal>
      </div>
    </section>
  );
}
