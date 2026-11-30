import { useEffect, useRef, useState } from 'react';
import './motion.css';

// Movimento condiviso da tutte le pagine: stessa curva, stessi tempi, stesso rispetto di "riduci movimento".
// Regole: si animano solo opacity e transform; fuori dallo schermo le animazioni continue si fermano.

/** true quando l'elemento è (o è stato, con once) dentro lo schermo. Sicuro anche nella pagina prerenderizzata. */
export function useInView<T extends HTMLElement>({ once = true, threshold = 0.2, rootMargin = '0px' }: { once?: boolean; threshold?: number; rootMargin?: string } = {}) {
  const ref = useRef<T>(null), [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { setInView(e.isIntersecting); if (e.isIntersecting && once) io.disconnect(); }, { threshold, rootMargin });
    io.observe(el); return () => io.disconnect();
  }, [once, threshold, rootMargin]);
  return [ref, inView] as const;
}

/** true se la persona ha chiesto meno movimento: le animazioni continue vanno sostituite da uno stato fermo. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync(); media.addEventListener('change', sync); return () => media.removeEventListener('change', sync);
  }, []);
  return reduced;
}

/** Blocco che entra quando arriva sullo schermo. Con stagger i figli diretti entrano uno dopo l'altro. */
export function Reveal({ as: Tag = 'div', className = '', stagger = false, children, ...rest }: { as?: 'div' | 'section' | 'article' | 'ul' | 'ol'; className?: string; stagger?: boolean; id?: string; children: React.ReactNode } & React.AriaAttributes) {
  const [ref, inView] = useInView<HTMLElement>();
  const Element = Tag as 'div';
  return <Element ref={ref as React.RefObject<HTMLDivElement>} className={`rv ${stagger ? 'rv-stagger' : ''} ${inView ? 'rv-in' : ''} ${className}`} {...rest}>{children}</Element>;
}

/** Numero che sale fino al valore quando entra sullo schermo, e si aggiorna con una breve corsa quando cambia. */
export function CountUp({ value, decimals = 0, duration = 700, prefix = '', suffix = '' }: { value: number; decimals?: number; duration?: number; prefix?: string; suffix?: string }) {
  const [ref, inView] = useInView<HTMLSpanElement>({ threshold: 0.4 });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(value), from = useRef(0);
  useEffect(() => {
    if (!inView || reduced) { setShown(value); from.current = value; return; }
    const start = performance.now(), origin = from.current;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration), eased = 1 - Math.pow(1 - t, 3);
      setShown(origin + (value - origin) * eased);
      if (t < 1) frame = requestAnimationFrame(tick); else from.current = value;
    };
    frame = requestAnimationFrame(tick); return () => { cancelAnimationFrame(frame); from.current = value; };
  }, [value, inView, reduced, duration]);
  const text = shown.toLocaleString('it-IT', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return <span ref={ref} className="count-up">{prefix}{text}{suffix}</span>;
}
