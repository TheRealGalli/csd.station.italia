import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Camera, Check, Globe, MessageSquare, Nfc, ShieldCheck, Users, Wallet } from 'lucide-react';
import { servicePaths } from '@/seo/routes';
import { Otto } from './StationExperiences';
import { MotionVideo, SiteMock } from './SitoSocialMocks';
import { webIntro } from '@/seo/content';
import './sito-social.css';

// La pagina dei siti. Il percorso resta /sito-social/ per non rompere i link già condivisi;
// social e clipping video sono stati tolti il 30/11/2026 per scelta di Carlo.
// Prezzi decisi con Carlo il 30/11/2026: siti a solo canone (standard 19,80 €, motion 49,80 €), sistemi con prezzi «da» che Carlo rilegge.
const whatsapp = (message: string) => `https://wa.me/393518628203?text=${encodeURIComponent(message)}`;
export const webContact = whatsapp('Ciao Carlo! Vorrei informazioni sul sito per la mia attività.');
function Eyebrow({ children }: { children: React.ReactNode }) { return <div className="station-eyebrow"><span/>{children}</div>; }

const previews = [
  { key: 'site', label: 'Standard', name: 'Sito standard', price: '19,80 €/mese', tag: 'SITO STANDARD' },
  { key: '3d', label: 'Motion', name: 'Sito motion graphic', price: '49,80 €/mese', tag: 'MOTION' },
] as const;

const sites = [
  { name: 'Sito standard', price: '19,80 €', unit: 'al mese, senza costi iniziali', mock: 'site', description: 'Un sito moderno e veloce. Chi ti cerca trova subito quello che serve.', points: ['Ottimizzato per smartphone', 'Menu, orari, mappa e WhatsApp', 'Dominio e hosting compresi nel canone'] },
  { name: 'Sito motion graphic', price: '49,80 €', unit: 'al mese, senza costi iniziali', mock: '3d', description: 'Il sito standard con animazioni in movimento: le sezioni prendono vita mentre scorri.', points: ['Animazioni e transizioni in movimento', 'Grafiche animate su misura per la tua attività', 'Più sezioni: storia, eventi, galleria'] },
];

// Entrata animata: ogni blocco compare quando arriva sullo schermo.
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: .25 });
    io.observe(el); return () => io.disconnect();
  }, [seen]);
  return [ref, seen] as const;
}

function Reveal({ as: Tag = 'div', className = '', children, ...rest }: { as?: 'div' | 'section'; className?: string; id?: string; children: React.ReactNode }) {
  const [ref, seen] = useReveal<HTMLElement>();
  return <Tag ref={ref as React.RefObject<HTMLDivElement>} className={`${className} reveal ${seen ? 'in' : ''}`} {...rest}>{children}</Tag>;
}

// Esempi vivi: le stesse pagine interattive di Video & Slide, dentro la cornice di un browser.
// Si carica solo l'esempio scelto, e solo quando la sezione è vicina allo schermo.
const examples = [
  { key: 'gioiellerie', label: 'Gioielleria', address: 'la-tua-gioielleria.it', src: '/video-slide/gioiellerie/index.html', bg: '#070b13' },
  { key: 'cibo', label: 'Ristorante', address: 'il-tuo-locale.it', src: '/video-slide/cibo/index.html', bg: '#201713' },
  { key: 'immobili', label: 'Immobiliare', address: 'il-tuo-progetto.it', src: '/video-slide/casa/index.html', bg: '#dfd8cd' },
  { key: 'prodotto', label: 'Prodotto', address: 'il-tuo-prodotto.it', src: '/video-slide/pop/index.html', bg: '#2db7f5' },
] as const;

function SiteExamples() {
  const [i, setI] = useState(0), [near, setNear] = useState(false), [visible, setVisible] = useState(false);
  const stage = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement>(null);
  const example = examples[i];
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const warm = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); warm.disconnect(); } }, { rootMargin: '600px' });
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' });
    warm.observe(el); seen.observe(el); return () => { warm.disconnect(); seen.disconnect(); };
  }, []);
  // la pagina d'esempio chiede se è a schermo: fuori dallo schermo ferma gli effetti pesanti
  useEffect(() => {
    const tell = () => { try { frame.current?.contentWindow?.postMessage({ csd: 'active', on: visible }, location.origin); } catch { /* non ancora pronta */ } };
    const hello = (e: MessageEvent) => { if (e.data?.csd === 'hello' && e.source === frame.current?.contentWindow) tell(); };
    tell(); window.addEventListener('message', hello); return () => window.removeEventListener('message', hello);
  }, [visible, i, near]);
  return <section className="web-examples wrap" id="esempi">
    <div className="section-heading"><div><Eyebrow>02 / ESEMPI DAL VIVO</Eyebrow><h2>Così si muove<br/>un sito motion.</h2></div><p>Pagine vere, da provare qui: clicca dentro per andare avanti. Sono esempi dimostrativi, non lavori per clienti.</p></div>
    <div className="web-examples-tabs" role="tablist" aria-label="Esempi per tipo di attività">{examples.map((e, k) => <button key={e.key} type="button" role="tab" aria-selected={k === i} onClick={() => setI(k)}>{e.label}</button>)}</div>
    <div className="web-browser">
      <div className="web-browser-bar"><span><i/><i/><i/></span><b>{example.address}</b><a href={example.src} target="_blank" rel="noreferrer">Apri a schermo intero <ArrowUpRight size={13}/></a></div>
      <div className="web-browser-stage" ref={stage} style={{ background: example.bg }}>{near && <iframe key={example.key} ref={frame} src={example.src} title={`Esempio di sito: ${example.label}`} loading="lazy"/>}</div>
    </div>
  </section>;
}

// La lista della spesa: si sceglie l'attività, si spuntano le voci e sotto compare il totale al mese.
const SITE_FEE = 19.8;
const activities = [
  { key: 'food', label: 'Ristorante o bar' },
  { key: 'shop', label: 'Negozio' },
  { key: 'studio', label: 'Studio o servizi' },
  { key: 'stay', label: 'Struttura ricettiva' },
] as const;
type Activity = typeof activities[number]['key'];
const extras: { key: string; name: string; note: string; price: number; from?: boolean; external?: boolean; for?: Activity[] }[] = [
  { key: 'booking', name: 'Prenotazioni online', note: 'Tavoli, appuntamenti o camere, collegati al sito.', price: 19.8, from: true, external: true, for: ['food', 'studio', 'stay'] },
  { key: 'menu', name: 'Menu aggiornabile', note: 'Piatti e prezzi che cambi quando serve.', price: 9.8, from: true, for: ['food'] },
  { key: 'catalog', name: 'Catalogo prodotti', note: 'Prodotti, collezioni e disponibilità in ordine.', price: 19.8, from: true, for: ['shop'] },
  { key: 'form', name: 'Modulo richieste e preventivi', note: 'Le richieste arrivano dove decidi tu.', price: 9.8, from: true, external: true, for: ['shop', 'studio', 'stay'] },
  { key: 'motion', name: 'Animazioni motion', note: 'Il sito diventa motion graphic: 49,80 € al mese in tutto.', price: 30 },
];
const euro = (n: number) => n.toLocaleString('it-IT', Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

function ShoppingList() {
  const [activity, setActivity] = useState<Activity>('food');
  const [picked, setPicked] = useState<string[]>([]);
  const visible = extras.filter(e => !e.for || e.for.includes(activity));
  const chosen = visible.filter(e => picked.includes(e.key));
  const toggle = (key: string) => setPicked(list => list.includes(key) ? list.filter(k => k !== key) : [...list, key]);
  const monthly = SITE_FEE + chosen.reduce((sum, e) => sum + e.price, 0);
  const estimate = chosen.some(e => e.from);
  const label = activities.find(a => a.key === activity)!.label.toLowerCase();
  const message = `Ciao Carlo! Ho un’attività (${label}) e dalla lista della spesa ho scelto: Sito standard${chosen.map(e => ', ' + e.name).join('')}. Totale indicato: ${estimate ? 'da ' : ''}${euro(monthly)} al mese. Possiamo parlarne?`;
  return <section className="web-bundle web-list" id="lista"><div className="wrap web-bundle-inner">
    <div>
      <Eyebrow>03 / LA LISTA DELLA SPESA</Eyebrow><h2>Scegli cosa ti serve.<br/><span>Vedi quanto costa al mese.</span></h2><p>Si parte dal sito. Il resto lo aggiungi solo se serve alla tua attività, e il totale è sempre sotto i tuoi occhi.</p>
      <div className="web-list-activities" role="group" aria-label="Che attività hai">{activities.map(a => <button key={a.key} type="button" aria-pressed={activity === a.key} onClick={() => setActivity(a.key)}>{a.label}</button>)}</div>
      <ul className="web-list-items">
        <li className="fixed"><span className="web-list-check"><Check size={14}/></span><div><b>Sito standard</b><small>Dominio, hosting e controllo che sia online.</small></div><em>{euro(SITE_FEE)}<i>al mese</i></em></li>
        {visible.map(e => <li key={e.key}><button type="button" aria-pressed={picked.includes(e.key)} onClick={() => toggle(e.key)}><span className="web-list-check"><Check size={14}/></span><div><b>{e.name}</b><small>{e.note}</small></div><em>{e.from ? 'da ' : ''}+{euro(e.price)}<i>al mese</i></em></button></li>)}
      </ul>
    </div>
    <div className="web-bundle-card web-list-total" aria-live="polite">
      <span className="web-bundle-tag">IL TUO TOTALE</span>
      <div className="web-bundle-price"><strong>{estimate ? 'da ' : ''}{euro(monthly)}</strong><span>al mese</span></div>
      <small>Nessun costo iniziale</small>
      <ul className="web-points"><li><Check size={14}/>Sito standard</li>{chosen.map(e => <li key={e.key}><Check size={14}/>{e.name}</li>)}</ul>
      <p className="web-list-note">{chosen.some(e => e.external) ? 'Se un sistema usa un servizio esterno, il suo abbonamento lo paghi direttamente al fornitore e i dati restano nel tuo account. ' : ''}I prezzi «da» si confermano nel preventivo.</p>
      <a className="station-button" href={whatsapp(message)} target="_blank" rel="noreferrer">Mandami questa lista <ArrowUpRight size={17}/></a>
    </div>
  </div></section>;
}

export default function SitoSocial({ children }: { children?: React.ReactNode }) {
  const [selected, setSelected] = useState(0);
  const preview = previews[selected];
  return <>
    <section className="nfc-hero web-hero"><div className="wrap nfc-hero-layout"><div>
      <Eyebrow>SITI WEB PER ATTIVITÀ LOCALI</Eyebrow>
      <h1>Ti trovano.<br/><span>Ti scelgono.<br/>Ti scrivono.</span></h1>
      <p>{webIntro}</p>
      <a className="station-button" href="#siti">Scegli da dove partire <ArrowDown size={18}/></a>
      <div className="nfc-benefits"><span><Check size={15}/> Nessun costo iniziale</span><span><Check size={15}/> Dominio compreso</span></div>
    </div><div className="nfc-display">
      <div className="product-orbit"/><span className="product-overline">LA TUA ATTIVITÀ. ANCHE ONLINE.</span>
      <div className="web-preview"><div className={preview.key === 'site' ? 'on' : ''}><SiteMock/></div><div className={preview.key === '3d' ? 'on' : ''}><MotionVideo/></div></div>
      <span className="product-float"><Globe size={18}/> {preview.tag}</span>
      <div className="product-selector" role="group" aria-label="Anteprima del sito">{previews.map((p, i) => <button key={p.key} type="button" aria-pressed={selected === i} onClick={() => setSelected(i)} className={selected === i ? 'selected' : ''}>{p.label}</button>)}</div>
      <div className="product-caption"><span>{preview.name}</span><b>{preview.price}</b></div>
    </div></div></section>
    <div className="web-after">
    <div className="expertise-strip nfc-strip web-strip"><div className="wrap"><span>UN PERCORSO COMPLETO</span><b><Nfc size={18}/> Ti trovano su Maps</b><b><Globe size={18}/> Arrivano sul tuo sito</b><b><MessageSquare size={18}/> Ti scrivono su WhatsApp</b><b><Users size={18}/> Tornano da te</b></div></div>

    <Reveal as="section" className="product-section" id="siti"><div className="wrap">
      <div className="section-heading"><div><Eyebrow>01 / IL SITO</Eyebrow><h2>La tua vetrina.<br/>Due modi di costruirla.</h2></div><p>Siti moderni e veloci, pensati prima di tutto per chi ti cerca dallo smartphone. Le animazioni sono un passo in più, non un obbligo.</p></div>
      <div className="products-grid">{sites.map((s, i) => <article className="product-card web-card" key={s.name}>
        <div className="web-card-head">{s.mock === '3d' ? <MotionVideo/> : <SiteMock/>}<span>0{i + 1}</span></div>
        <div className="product-card-content"><h3>{s.name}</h3><p>{s.description}</p>
          <ul className="web-points">{s.points.map(point => <li key={point}><Check size={14}/>{point}</li>)}</ul>
          <div className="price-row"><strong>{s.price}</strong><span>{s.unit}</span></div>
          <a className="station-button" href={whatsapp(`Ciao Carlo! Mi interessa il formato ${s.name} (${s.price} al mese) per il sito della mia attività.`)} target="_blank" rel="noreferrer">Parliamone <ArrowUpRight size={17}/></a>
        </div>
      </article>)}</div>
      <p className="catalog-note">Il canone comprende dominio intestato alla tua attività, hosting e controllo che il sito sia online. Prenotazioni e altri sistemi si aggiungono dalla <a href="#lista">lista della spesa</a>.</p>
    </div></Reveal>

    <SiteExamples/>

    <ShoppingList/>

    <section className="nfc-included wrap" id="regole"><div className="section-heading"><div><Eyebrow>COME LAVORO</Eyebrow><h2>Poche regole chiare.<br/>Da entrambe le parti.</h2></div><div className="web-desk-wrap">
        {/* Otto al lavoro sul portatile, seduto sopra la frase */}
        <div className="web-desk" aria-hidden="true">
          <div className="web-laptop"><div className="web-laptop-screen"><span className="wl-view"/><span className="wl-track"><b style={{ width: '38%' }}/><b className="b2" style={{ width: '22%' }}/><b style={{ width: '30%' }}/></span><span className="wl-track"><b className="b3" style={{ width: '70%' }}/></span><i className="wl-head"/></div><span className="web-laptop-base"/></div>
          <div className="web-desk-otto"><Otto mood="busy"/></div>
        </div>
        <p>Preferisco dirti prima cosa è compreso e cosa no, che prometterti risultati che non dipendono solo da me.</p>
      </div></div>
      <div className="included-grid">{[
        { icon: Wallet, title: 'Paghi solo il canone', text: 'Nessun costo iniziale e nessun vincolo. Se disdici, il sito va offline a fine mese e il dominio resta tuo.' },
        { icon: Camera, title: 'Solo materiale vero', text: 'Le tue foto, il tuo locale, i tuoi prodotti. L’AI aiuta a costruire e animare, non a inventare.' },
        { icon: ShieldCheck, title: 'Niente promesse gonfiate', text: 'Non garantisco prenotazioni o vendite: garantisco un sito curato, veloce e con il dominio in ordine.' },
      ].map(v => <article key={v.title}><v.icon size={28}/><h3>{v.title}</h3><p>{v.text}</p></article>)}</div>
    </section>

    <div className="wrap nfc-crosslink"><div><span>HAI GIÀ LE CARD NFC?</span><h3>Il primo passo per farti trovare è su Google Maps.</h3><p>Card, plate e stand portano i clienti alla tua scheda. Il sito fa il resto.</p></div><Link className="text-link" to={servicePaths.nfc}>Scopri le card NFC <ArrowUpRight size={18}/></Link></div>
    {children}
    </div>
  </>;
}

// Da telefono: due blocchi leggeri, uno per formato. Niente lista della spesa.
export function SitoSocialMobile() {
  const blocks = [
    { n: '01', eyebrow: 'SITO STANDARD', title: <>La tua vetrina.<br/><em>Veloce e chiara.</em></>, price: '19,80 €', unit: 'al mese, senza costi iniziali', mock: <SiteMock/>,
      points: ['Pensato prima di tutto per lo smartphone', 'Menu, orari, mappa e WhatsApp', 'Dominio e hosting compresi nel canone'],
      cta: 'Ciao Carlo! Mi interessa il Sito standard per la mia attività.' },
    { n: '02', eyebrow: 'SITO MOTION', title: <>Il sito che<br/><em>prende vita.</em></>, price: '49,80 €', unit: 'al mese, senza costi iniziali', mock: <MotionVideo/>,
      points: ['Animazioni e transizioni in movimento', 'Grafiche animate su misura per la tua attività', 'Più sezioni: storia, eventi, galleria'],
      cta: 'Ciao Carlo! Mi interessa il Sito motion per la mia attività.' },
  ];
  return <div className="mobile-landing mobile-web">
    {blocks.map((b, i) => <section key={b.n} className="mobile-section" aria-labelledby={`mobile-web-${b.n}`}>
      <span className="mobile-eyebrow">{i === 0 ? <i/> : null}{b.n} / {b.eyebrow}</span>
      {i === 0 ? <h1 id={`mobile-web-${b.n}`}>{b.title}</h1> : <h2 id={`mobile-web-${b.n}`}>{b.title}</h2>}
      <div className="mw-mock">{b.mock}</div>
      <div className="mw-price"><strong>{b.price}</strong><span>{b.unit}</span></div>
      <ul className="mw-points">{b.points.map(point => <li key={point}><Check size={15}/>{point}</li>)}</ul>
      <a className="mobile-primary" href={whatsapp(b.cta)} target="_blank" rel="noreferrer">Scrivimi su WhatsApp <ArrowUpRight size={20}/></a>
      {i === blocks.length - 1 && <a className="mobile-crosslink" href="/video-slide/gioiellerie/index.html" target="_blank" rel="noreferrer"><span>Guarda un esempio dal vivo<small>Una gioielleria, da sfogliare con il dito.</small></span><ArrowUpRight size={20}/></a>}
      {i === blocks.length - 1 && <Link className="mobile-crosslink" to={servicePaths.nfc}><span>Hai già le card NFC?<small>Il primo passo per farti trovare su Google Maps.</small></span><ArrowUpRight size={20}/></Link>}
    </section>)}
  </div>;
}
