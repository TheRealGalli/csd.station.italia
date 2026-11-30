import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Briefcase, Building2, Gem, Search, ShoppingBag, UtensilsCrossed, Wrench } from 'lucide-react';
import portrait from '@/assets/profile-web.jpg';
import { servicePaths } from '@/seo/routes';
import { Otto } from './StationExperiences';
import { useInView, useReducedMotion } from './motion';
import './home-hero.css';

// Le cinque cose che Carlo consegna, attorno a Otto. Ognuna porta alla sua pagina.
// side: da che parte si gira Otto quando la scheda è in onda (-1 sinistra, 1 destra, 0 sotto).
const deliveries = [
  { id: 'web', label: 'SITO WEB', text: 'Il sito della tua attività', to: servicePaths.web, side: -1 },
  { id: 'media', label: 'VIDEO & SLIDE', text: 'Presentazioni che si muovono', to: servicePaths.media, side: 1 },
  { id: 'nfc', label: 'CARD NFC', text: 'Un tocco e si apre la recensione', to: servicePaths.nfc, side: -1 },
  { id: 'forecast', label: 'PREVISIONI', text: 'Sai prima quanto ordinare', to: servicePaths.forecasting, side: 1 },
  { id: 'archive', label: 'ARCHIVIO AI', text: 'Il documento giusto, subito', to: servicePaths.archivio, side: 0 },
] as const;
type DeliveryId = typeof deliveries[number]['id'];

// Ogni scena ha uno stato finale fermo (quello prerenderizzato); quando la scheda è in onda le animazioni CSS lo ricostruiscono.
function Visual({ id }: { id: DeliveryId }) {
  if (id === 'web') return <div className="hhv hhv-web"><div className="hhv-bar"><i/><i/><i/></div><div className="hhv-page"><span className="w-nav">GIOIELLERIA</span><span className="w-watch"><i/></span><span className="w-line"/><span className="w-line short"/><span className="w-btn"/></div></div>;
  if (id === 'nfc') return <div className="hhv hhv-nfc"><span className="n-card"><b>NFC</b></span><span className="n-phone"><span className="n-ring"/><span className="n-screen"><b>G</b><small>★★★★★</small></span></span></div>;
  if (id === 'media') return <div className="hhv hhv-media"><div className="m-frame"><span className="m-slide m-old"><i className="m-line"/><i className="m-line short"/></span><span className="m-slide m-new"><span className="m-watch"><i/></span><span><i className="m-line"/><i className="m-line short"/></span></span></div><span className="m-dots"><i/><i/><i/></span></div>;
  if (id === 'archive') return <div className="hhv hhv-archive"><span className="a-search"><Search size={10}/><em>contratto affitto 2023</em></span><span className="a-row"/><span className="a-row a-hit"><i/>Contratto_2023.pdf</span><span className="a-row"/></div>;
  return <div className="hhv hhv-forecast"><span className="f-bars">{[42, 58, 50, 66, 61].map((h, i) => <i key={i} style={{ height: `${h}%` }}/>)}<i className="f-next" style={{ height: '74%' }}/></span><span className="f-tag">DIC. PREVISTO</span></div>;
}

/** Hero della home: titolo corto, una riga di testo, un pulsante; a destra Otto e le cose che Carlo consegna. */
export default function HomeHero({ contact }: { contact: string }) {
  const [sceneRef, inView] = useInView<HTMLDivElement>({ once: false, threshold: 0.25 });
  const reduced = useReducedMotion();
  const [active, setActive] = useState(-1);
  const [held, setHeld] = useState<number | null>(null);
  const live = inView && !reduced;

  // Giro lento: una scheda alla volta. Si ferma fuori schermo, con "riduci movimento" e mentre si punta una scheda.
  useEffect(() => {
    if (!live || held !== null) return;
    const id = window.setTimeout(() => setActive(a => (a + 1) % deliveries.length), active < 0 ? 1100 : 3600);
    return () => window.clearTimeout(id);
  }, [live, held, active]);

  const current = held ?? active;
  const side = current >= 0 ? deliveries[current].side : 0;
  const cycling = live || held !== null;

  return <section className="station-hero hh-hero">
    <div className="hero-ambient"/>
    <div className="wrap hero-layout hh-layout">
      <div className="hero-copy hh-copy">
        <div className="station-eyebrow"><span/>CONSULENZA AI E INFORMATICA PER PMI</div>
        <h1>Meno lavoro<br/>ripetitivo.<br/><span>Più possibilità.</span></h1>
        <p>Siti, card NFC, video, archivi e previsioni: Carlo li prepara su misura per la tua attività, con l’AI dove serve.</p>
        <div className="hero-actions">
          <a className="station-button" href={contact} target="_blank" rel="noreferrer">Troviamo da dove partire <ArrowUpRight size={18}/></a>
          <a className="text-link hh-more" href="#demo">Guarda gli esempi <ArrowDown size={16}/></a>
        </div>
        <div className="hero-note"><span className="avatar-mini"><img src={portrait} alt="Carlo Galli"/></span><span>Parli direttamente con Carlo.<br/><b>Rispondo io, su WhatsApp.</b></span></div>
      </div>

      <div ref={sceneRef} className={`hh-scene${live ? ' is-live' : ''}${cycling && current >= 0 ? ' is-cycling' : ''}`} aria-label="Cosa prepara Carlo per la tua attività" role="group">
        <div className="hh-otto" style={{ transform: `translateX(${side * 10}px) rotate(${side * 5}deg) translateY(${current >= 0 && side === 0 ? 6 : 0}px)` }}>
          <Otto mood={held !== null ? 'happy' : 'awake'}/>
        </div>
        {deliveries.map((d, i) => <Link key={d.id} to={d.to} className={`hh-card hh-${d.id}${current === i ? ' is-on' : ''}`}
          aria-label={`${d.label.toLowerCase()}: ${d.text}. Apri la pagina`}
          onMouseEnter={() => { setHeld(i); }} onMouseLeave={() => { setHeld(null); setActive(i); }}
          onFocus={() => { setHeld(i); }} onBlur={() => { setHeld(null); setActive(i); }}>
          <span className="hh-card-top"><span>{d.label}</span><ArrowUpRight size={13}/></span>
          <div aria-hidden="true"><Visual id={d.id}/></div>
          <span className="hh-card-text">{d.text}</span>
        </Link>)}
        <p className="hh-caption">ESEMPI DIMOSTRATIVI · SCEGLI UNA SCHEDA PER SAPERNE DI PIÙ</p>
      </div>
    </div>
  </section>;
}

// I mondi a cui Carlo si rivolge: gli stessi degli esempi del sito, gioielleria per prima.
const worlds = [
  { icon: Gem, label: 'Gioiellerie' },
  { icon: UtensilsCrossed, label: 'Ristoranti e bar' },
  { icon: ShoppingBag, label: 'Negozi' },
  { icon: Building2, label: 'Agenzie immobiliari' },
  { icon: Wrench, label: 'Officine e concessionarie' },
  { icon: Briefcase, label: 'Studi professionali' },
];

export function HomeStrip() {
  return <div className="expertise-strip hh-strip"><div className="wrap">
    <span>PENSATO PER</span>
    {worlds.map(({ icon: Icon, label }) => <b key={label}><Icon size={18} aria-hidden="true"/> {label}</b>)}
  </div></div>;
}
