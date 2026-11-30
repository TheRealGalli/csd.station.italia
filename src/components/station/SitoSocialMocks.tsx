import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useInView, useReducedMotion } from './motion';

// Mockup della pagina Siti web. Misure in em: la scala la decide chi li ospita.
// Il mondo d'esempio è la gioielleria, come in Video & Slide. Solo colori della famiglia del sito.

// Quadrante d'orologio: nel sito standard è fermo, nel motion le lancette girano.
function Watch({ className = '' }: { className?: string }) {
  return <svg className={`mk-watch ${className}`} viewBox="0 0 100 100" aria-hidden="true">
    <rect x="38" y="0" width="24" height="22" rx="4" fill="#4b5e3f"/><rect x="38" y="78" width="24" height="22" rx="4" fill="#4b5e3f"/>
    <circle cx="50" cy="50" r="31" fill="#1d2b16" stroke="#c5f476" strokeWidth="3"/>
    <circle cx="50" cy="50" r="25" fill="#f6f7f2"/>
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1="50" y1="27.5" x2="50" y2={i % 3 ? 30 : 32} stroke="#1d2b16" strokeWidth={i % 3 ? 1 : 2} transform={`rotate(${i * 30} 50 50)`}/>)}
    <line className="mk-hand-h" x1="50" y1="50" x2="50" y2="37" stroke="#1d2b16" strokeWidth="2.6" strokeLinecap="round" transform="rotate(300 50 50)"/>
    <g className="mk-hand-m"><line x1="50" y1="50" x2="50" y2="30" stroke="#1d2b16" strokeWidth="1.8" strokeLinecap="round" transform="rotate(60 50 50)"/></g>
    <circle cx="50" cy="50" r="2.2" fill="#7b9262"/>
  </svg>;
}

// Sito standard: la pagina si compone blocco per blocco (barra, vetrina, orologio, collezione, WhatsApp).
// Senza JavaScript o con "riduci movimento" si vede già finita.
const BLOCKS = 8;
export function SiteMock({ loop = false, play = true }: { loop?: boolean; play?: boolean }) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: !loop, threshold: .35 });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(BLOCKS);
  useEffect(() => {
    if (reduced) { setShown(BLOCKS); return; }
    // fuori dallo schermo si prepara vuota: quando arriva, si compone
    if (!inView) { setShown(0); return; }
    if (!play) return;
    let n = 0, timer = 0;
    const step = () => { n += 1; setShown(n); timer = window.setTimeout(n < BLOCKS ? step : restart, n < BLOCKS ? 260 : 4200); };
    const restart = () => { if (!loop) return; n = 0; setShown(0); timer = window.setTimeout(step, 650); };
    setShown(0); timer = window.setTimeout(step, 450);
    return () => window.clearTimeout(timer);
  }, [inView, play, loop, reduced]);
  const b = (i: number) => `mk-b ${i > shown ? 'off' : ''}`;
  return <div className={`mk-browser ${inView && play ? 'run' : ''}`} ref={ref} aria-hidden="true">
    <div className="mk-bar"><i/><i/><i/><span>la-tua-gioielleria.it</span></div>
    <div className="mk-page mk-shop">
      <div className={`mk-nav ${b(1)}`}><i className="mk-logo"/><span/><span/><span/><b className="mk-cart"/></div>
      <div className={`mk-banner ${b(2)}`}><div><span className="l1"/><span className="l2"/><em/></div><div className={b(3)}><Watch/></div></div>
      <div className="mk-products">{[0, 1, 2, 3].map(i => <div key={i} className={b(4 + i)}><i className={`p${i}`}/><span/><b/></div>)}</div>
      <span className={`mk-wa ${b(8)}`}><MessageCircle/></span>
    </div>
  </div>;
}

// Sito motion: la stessa gioielleria, ma il titolo scorre, le lancette girano e la collezione passa.
// Fuori dallo schermo tutto si ferma; con "riduci movimento" resta lo stato iniziale, già leggibile.
export function MotionVideo({ play = true }: { play?: boolean }) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: .1 });
  const tiles = [0, 1, 2, 3, 0, 1, 2, 3];
  return <div className={`mk-motion ${inView && play ? 'run' : ''}`} ref={ref} aria-hidden="true">
    <div className="mm-bar"><i/><i/><i/><span>la-tua-gioielleria.it</span></div>
    <div className="mm-page">
      <div className="mm-nav"><i className="mm-logo"/><span/><span/><span/><b/></div>
      <div className="mm-hero">
        <div className="mm-copy"><span className="l1"/><span className="l2"/><span className="l3"/><em/></div>
        <div className="mm-stage"><i className="mm-orbit"><b/></i><Watch className="mm-spin"/></div>
      </div>
      <div className="mm-rail"><div className="mm-track">{tiles.map((t, i) => <i key={i} className={`p${t}`}/>)}</div></div>
    </div>
  </div>;
}
