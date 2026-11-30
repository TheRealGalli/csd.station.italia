import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, BarChart3, FolderSearch, Globe, Nfc, Play, Search } from 'lucide-react';
import { osPaths, servicePaths } from '@/seo/routes';
import { useInView, useReducedMotion } from './motion';
import { OttoIcon } from './OttoIcon';
import './consulting-solutions.css';

// Ritardo di entrata di un pezzo dell'anteprima
const d = (delay: string) => ({ '--d': delay }) as CSSProperties;

// Le anteprime sono solo decorative: lo stato senza animazione (server, riduci movimento, fuori schermo) è quello finito.
function WebPreview() {
  return <div className="cs-stage cs-web" aria-hidden="true">
    <div className="cs-browser">
      <div className="cs-bar"><i/><i/><i/><span>gioielleria-esempio.it</span></div>
      <div className="cs-page">
        <div className="cs-b cs-nav" style={d('0s')}><b/><span/><span/><span/></div>
        <div className="cs-b cs-hero" style={d('.35s')}>
          <div className="cs-hero-txt"><span/><span/><em>Prenota una visita</em></div>
          <div className="cs-watch"><i className="cs-hand-h"/><i className="cs-hand-m"/></div>
        </div>
        <div className="cs-b cs-cards" style={d('.75s')}><span/><span/><span/></div>
        <div className="cs-b cs-foot" style={d('1.05s')}><span/><em>Scrivici su WhatsApp</em></div>
      </div>
    </div>
    <span className="cs-tag">ESEMPIO</span>
  </div>;
}

function NfcPreview() {
  return <div className="cs-stage cs-nfc" aria-hidden="true">
    <div className="cs-card"><Nfc size={16}/><span>Tocca qui</span></div>
    <div className="cs-phone">
      <i className="cs-ring"/>
      <div className="cs-screen"><b>G</b><span>La tua attività</span><em>☆☆☆☆☆</em><small>Scrivi una recensione</small></div>
    </div>
  </div>;
}

function SlidePreview() {
  return <div className="cs-stage cs-slides" aria-hidden="true">
    <div className="cs-deck">
      <div className="cs-slide" style={d('0s')}>
        <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15"/><path d="M20 11v9l6 4"/></svg>
        <div><small>GIOIELLERIA</small><span/><span/></div>
      </div>
      <div className="cs-slide" style={d('3s')}>
        <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14"/><circle cx="20" cy="20" r="8"/><path d="M3 9v22M37 9v22"/></svg>
        <div><small>RISTORANTE</small><span/><span/></div>
      </div>
      <div className="cs-slide" style={d('6s')}>
        <svg viewBox="0 0 40 40"><path d="M7 20 20 9l13 11M11 17v14h18V17M17 31v-8h6v8"/></svg>
        <div><small>IMMOBILIARE</small><span/><span/></div>
      </div>
    </div>
    <div className="cs-dots"><i/><i/><i/><b/></div>
  </div>;
}

function ArchivePreview() {
  return <div className="cs-stage cs-archive" aria-hidden="true">
    <div className="cs-search"><Search size={13}/><span className="cs-query">contratto fornitore 2025<i/></span></div>
    <ul className="cs-results">
      <li className="cs-hit" style={d('1.9s')}><b>PDF</b><span>Contratto_fornitore.pdf</span><em>p. 3</em></li>
      <li style={d('2.15s')}><b>AUDIO</b><span>Riunione_marzo.m4a</span><em>12:40</em></li>
      <li style={d('2.4s')}><b>VIDEO</b><span>Visita_magazzino.mp4</span><em>02:15</em></li>
    </ul>
  </div>;
}

function ForecastPreview() {
  return <div className="cs-stage cs-forecast" aria-hidden="true">
    <div className="cs-chart">
      <svg viewBox="0 0 200 92" preserveAspectRatio="none">
        <path className="cs-grid" d="M0 22h200M0 46h200M0 70h200"/>
        <path className="cs-band" d="M128 40 C146 30 160 30 176 22 L196 14 L196 50 L176 52 C160 58 146 56 128 48Z"/>
        <path className="cs-past" d="M4 70 C20 62 30 74 46 60 S72 48 88 56 S112 40 128 44"/>
        <path className="cs-future" d="M128 44 C146 42 160 44 176 37 L196 32"/>
        <path className="cs-today" d="M128 6v80"/>
      </svg>
      <span className="cs-cover"/>
    </div>
    <div className="cs-axis"><span>DATI</span><span>PREVISIONE</span></div>
  </div>;
}

type Door = { mode: 'web' | 'nfc' | 'media' | 'archivio' | 'forecasting'; icon: typeof Globe; title: string; text: string; price?: string; preview: ReactNode };
const doors: Door[] = [
  { mode: 'nfc', icon: Nfc, title: 'Card NFC', text: 'Un tap e il cliente è sulla tua pagina recensioni Google.', price: 'da 19,90 €', preview: <NfcPreview/> },
  { mode: 'media', icon: Play, title: 'Video & Slide', text: 'Presentazioni e video che si muovono.', price: 'slide da 99 €', preview: <SlidePreview/> },
  { mode: 'archivio', icon: FolderSearch, title: 'Archivio AI', text: 'Una domanda, e ritrovi documenti, audio e video. In locale.', preview: <ArchivePreview/> },
  { mode: 'forecasting', icon: BarChart3, title: 'Forecasting', text: 'I tuoi dati per stimare domanda e scenari.', preview: <ForecastPreview/> },
];

export default function ConsultingSolutions() {
  // Le anteprime girano solo quando la griglia è sullo schermo e se non è chiesto meno movimento
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: 0.05, rootMargin: '60px 0px' });
  const reduced = useReducedMotion();
  return <section className="consulting-solutions wrap" id="solutions" aria-labelledby="solutions-title">
    <div className="section-heading">
      <div><div className="station-eyebrow"><span/>COSA FACCIO, IN BREVE</div><h2 id="solutions-title">Scegli da dove<br/><span>partire.</span></h2></div>
      <p>Cinque servizi pronti. E una consulenza quando serve qualcosa su misura.</p>
    </div>
    <div ref={ref} className={`cs-grid ${inView && !reduced ? 'cs-live' : ''}`}>
      <Link to={servicePaths.web} className="cs-door cs-main">
        <WebPreview/>
        <div className="cs-copy">
          <div className="cs-label"><Globe size={14}/>SITI WEB</div>
          <h3>Il sito della tua attività.</h3>
          <p>Una vetrina chiara: ti trovano, ti scrivono.</p>
          <div className="cs-price"><strong>da 19,80 € al mese</strong><span>senza costi iniziali</span></div>
          <span className="cs-cta">Scopri i siti <ArrowRight size={17}/></span>
        </div>
      </Link>
      {doors.map(({ mode, icon: Icon, title, text, price, preview }) => <Link key={mode} to={servicePaths[mode]} className="cs-door">
        {preview}
        <div className="cs-copy">
          <div className="cs-label"><Icon size={14}/>{title.toUpperCase()}</div>
          <h3>{title}<ArrowUpRight size={18}/></h3>
          <p>{text}</p>
          {price && <div className="cs-price"><strong>{price}</strong></div>}
        </div>
      </Link>)}
    </div>
    <div className="cs-custom">
      <div className="cs-custom-main">
        <span className="cs-otto" aria-hidden="true"><OttoIcon mood="think" size={30}/></span>
        <div><div className="cs-label">CONSULENZA SU MISURA</div><h3>Un processo da ripensare?</h3><p>Partiamo da come lavori tu e scegliamo gli strumenti adatti.</p></div>
        <a className="cs-custom-cta" href="#demo">Guarda come <ArrowDown size={16}/></a>
      </div>
      <div className="cs-os"><span className="cs-label">DEMO DI SETTORE</span><Link to={osPaths.restaurant}>Restaurant OS <ArrowRight size={16}/></Link><Link to={osPaths.notaro}>Notaro OS <ArrowRight size={16}/></Link></div>
    </div>
  </section>;
}
