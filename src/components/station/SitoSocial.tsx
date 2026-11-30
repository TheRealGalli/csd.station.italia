import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Camera, Check, ChevronDown, Globe, MessageSquare, Monitor, Nfc, Search, ShieldCheck, Smartphone, Users, Wallet, X } from 'lucide-react';
import { servicePaths } from '@/seo/routes';
import { MotionVideo, SiteMock } from './SitoSocialMocks';
import { CountUp, Reveal } from './motion';
import { activities, featureByKey, features, groups, includedAlways, MOTION_FEE, SITE_FEE, type Feature } from './siteCatalog';
import { webIntro } from '@/seo/content';
import './sito-social.css';

// La pagina dei siti. Il percorso resta /sito-social/ per non rompere i link già condivisi;
// social e clipping video sono stati tolti il 30/11/2026 per scelta di Carlo.
// Prezzi decisi da Carlo il 30/11/2026: siti a solo canone (standard 49,80 €, motion 89,80 €); upgrade con prezzi «da» che Carlo rilegge.
const whatsapp = (message: string) => `https://wa.me/393518628203?text=${encodeURIComponent(message)}`;
export const webContact = whatsapp('Ciao Carlo! Vorrei informazioni sul sito per la mia attività.');
function Eyebrow({ children }: { children: React.ReactNode }) { return <div className="station-eyebrow"><span/>{children}</div>; }

const previews = [
  { key: 'site', label: 'Standard', name: 'Sito standard', price: '49,80 €/mese', tag: 'SITO STANDARD' },
  { key: '3d', label: 'Motion', name: 'Sito motion graphic', price: '89,80 €/mese', tag: 'MOTION' },
] as const;

const sites = [
  { name: 'Sito standard', price: '49,80 €', unit: 'al mese, senza costi iniziali', mock: 'site', description: 'Un sito moderno e veloce. Chi ti cerca trova subito quello che serve.', points: ['Ottimizzato per smartphone', 'Menu, orari, mappa e WhatsApp', 'Dominio e hosting compresi nel canone'] },
  { name: 'Sito motion graphic', price: '89,80 €', unit: 'al mese, senza costi iniziali', mock: '3d', description: 'Il sito standard con animazioni in movimento: le sezioni prendono vita mentre scorri.', points: ['Animazioni e transizioni in movimento', 'Grafiche animate su misura per la tua attività', 'Più sezioni: storia, eventi, galleria'] },
];

// Siti d'esempio: quattro landing vere che scorrono (public/siti-esempio/, fatte nel sistema Video & Slide),
// da guardare in una cornice da computer o in un telefono. Si carica solo l'esempio scelto, quando la sezione è vicina.
const examples = [
  { key: 'gioielleria', label: 'Gioielleria', address: 'la-tua-gioielleria.it', bg: '#070b13' },
  { key: 'ristorante', label: 'Ristorante', address: 'il-tuo-locale.it', bg: '#201713' },
  { key: 'immobiliare', label: 'Immobiliare', address: 'il-tuo-progetto.it', bg: '#dfd8cd' },
  { key: 'prodotto', label: 'Prodotto', address: 'il-tuo-prodotto.it', bg: '#2db7f5' },
] as const;
const exampleSrc = (key: string) => `/siti-esempio/${key}/index.html`;

function SiteExamples() {
  const [i, setI] = useState(0), [phone, setPhone] = useState(false), [near, setNear] = useState(false), [visible, setVisible] = useState(false);
  const stage = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement>(null);
  const example = examples[i], src = exampleSrc(example.key);
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const warm = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); warm.disconnect(); } }, { rootMargin: '600px' });
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' });
    warm.observe(el); seen.observe(el); return () => { warm.disconnect(); seen.disconnect(); };
  }, []);
  // il sito d'esempio chiede se è a schermo: fuori dallo schermo ferma gli effetti continui
  useEffect(() => {
    const tell = () => { try { frame.current?.contentWindow?.postMessage({ csd: 'active', on: visible }, location.origin); } catch { /* non ancora pronto */ } };
    const hello = (e: MessageEvent) => { if (e.data?.csd === 'hello' && e.source === frame.current?.contentWindow) tell(); };
    tell(); window.addEventListener('message', hello); return () => window.removeEventListener('message', hello);
  }, [visible, i, near, phone]);
  // cambiando vista il sito viene ricaricato alla nuova larghezza: è il modo onesto di mostrare la versione telefono
  const site = near && <iframe key={example.key + (phone ? '-t' : '-c')} ref={frame} src={src} title={`Sito d’esempio: ${example.label}, vista da ${phone ? 'telefono' : 'computer'}`}/>;
  return <section className="web-examples wrap" id="esempi">
    <Reveal className="section-heading"><div><Eyebrow>02 / SITI D’ESEMPIO</Eyebrow><h2>Scorrili come<br/>farebbe un cliente.</h2></div><p>Siti veri, da provare qui dentro: scorri, da computer o da telefono. Sono esempi dimostrativi, non lavori per clienti.</p></Reveal>
    <div className="web-examples-bar">
      <div className="web-examples-tabs" role="group" aria-label="Sito d’esempio">{examples.map((e, k) => <button key={e.key} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{e.label}</button>)}</div>
      <div className="web-examples-device" role="group" aria-label="Vista">
        <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}><Monitor size={15} aria-hidden="true"/>Computer</button>
        <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}><Smartphone size={15} aria-hidden="true"/>Telefono</button>
      </div>
    </div>
    <div className={`web-examples-stage ${phone ? 'is-phone' : ''}`} ref={stage}>
      {phone
        ? <div className="web-phone"><div className="web-phone-screen"><div className="web-phone-status" aria-hidden="true"><span>9:41</span><i/></div><div className="web-phone-view" style={{ background: example.bg }}>{site}</div><div className="web-phone-home" aria-hidden="true"/></div></div>
        : <div className="web-browser"><div className="web-browser-bar"><span><i/><i/><i/></span><b>{example.address}</b></div><div className="web-browser-stage" style={{ background: example.bg }}>{site}</div></div>}
    </div>
    <p className="web-examples-open"><a href={src} target="_blank" rel="noreferrer">Apri {example.label.toLowerCase()} a schermo intero <ArrowUpRight size={13}/></a></p>
  </section>;
}

// La lista degli upgrade: si sceglie l'attività, si vede cosa è già compreso, si spuntano gli upgrade e lo scontrino si allunga.
// Voci, prezzi e attività stanno in siteCatalog.ts: si correggono lì.
const euro = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function FeatureRow({ feature, on, toggle, index }: { feature: Feature; on: boolean; toggle: (key: string) => void; index?: number }) {
  return <li style={index === undefined ? undefined : { '--i': index } as React.CSSProperties}>
    <button type="button" aria-pressed={on} onClick={() => toggle(feature.key)}>
      <span className="web-list-check"><Check size={14}/></span>
      <div><b>{feature.name}</b><small>{feature.note}</small>
        {(feature.group === 'ai' || feature.external || feature.customerData) && <span className="wl-tags">
          {feature.group === 'ai' && <i>AI</i>}{feature.external && <i>SERVIZIO ESTERNO</i>}{feature.customerData && <i>TRATTA DATI DEI TUOI CLIENTI</i>}
        </span>}
      </div>
      <em>da +{euro(feature.price)}<i>al mese</i></em>
    </button>
  </li>;
}

function ShoppingList() {
  const [activityKey, setActivityKey] = useState(activities[0].key);
  const activity = activities.find(a => a.key === activityKey) ?? activities[0];
  const [picked, setPicked] = useState<string[]>([]);
  const [motion, setMotion] = useState(false);
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(false);
  const choose = (key: string) => { setActivityKey(key); setPicked([]); };
  const toggle = (key: string) => setPicked(list => list.includes(key) ? list.filter(k => k !== key) : [...list, key]);
  const chosen = picked.map(k => featureByKey[k]).filter(Boolean);
  const monthly = SITE_FEE + (motion ? MOTION_FEE : 0) + chosen.reduce((sum, f) => sum + f.price, 0);
  const estimate = chosen.length > 0;
  const others = groups.map(g => ({ ...g, items: features.filter(f => f.group === g.key && !activity.recommended.includes(f.key) && !activity.exclude?.includes(f.key)) })).filter(g => g.items.length);
  const q = plain(query.trim());
  const matches = activities.filter(a => !q || plain(a.label).includes(q));
  const format = motion ? 'Sito motion graphic' : 'Sito standard';
  const message = `Ciao Carlo! Ho un’attività (${activity.label.toLowerCase()}) e dalla lista degli upgrade ho scelto: ${format}${chosen.map(f => ', ' + f.name).join('')}. Totale indicato: ${estimate ? 'da ' : ''}${euro(monthly)} al mese. Possiamo parlarne?`;
  return <section className="web-list" id="lista"><div className="wrap">
    <Reveal className="section-heading"><div><Eyebrow>03 / LA LISTA DEGLI UPGRADE</Eyebrow><h2>Il sito è già completo.<br/><span>Aggiungi solo gli upgrade.</span></h2></div><p>Pagine, testi, gallerie e listini sono compresi nel canone. Gli upgrade sono le funzioni che lavorano dietro il sito: richieste, prenotazioni, AI.</p></Reveal>

    <Reveal className="wl-pick">
      <div className="wl-step"><span>1</span><b>Che attività hai?</b>
        <label className="wl-search"><Search size={14} aria-hidden="true"/><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Cerca la tua attività" aria-label="Cerca la tua attività"/></label>
      </div>
      <div className="wl-activities" role="group" aria-label="Che attività hai">{activities.map(a => {
        const dim = !!q && !matches.includes(a) && !(matches.length === 0 && a.key === 'altro');
        return <button key={a.key} type="button" aria-pressed={activity.key === a.key} className={dim ? 'dim' : ''} onClick={() => choose(a.key)}><a.icon size={16} aria-hidden="true"/>{a.label}</button>;
      })}</div>
      <p className="wl-nomatch" aria-live="polite">{q && matches.length === 0 ? 'Nessuna attività con questo nome: scegli «Altra attività», le funzioni sono le stesse.' : ''}</p>
    </Reveal>

    <div className="wl-body">
      <div className="wl-choices">
        <div className="wl-step"><span>2</span><b>Il sito</b></div>
        <div className="wl-format" role="group" aria-label="Formato del sito">
          <button type="button" aria-pressed={!motion} onClick={() => setMotion(false)}><b>Sito standard</b><small>{euro(SITE_FEE)} al mese</small></button>
          <button type="button" aria-pressed={motion} onClick={() => setMotion(true)}><b>Sito motion graphic</b><small>+{euro(MOTION_FEE)} · {euro(SITE_FEE + MOTION_FEE)} al mese</small></button>
        </div>
        <div className="wl-included" key={'inc-' + activity.key}><span>GIÀ NEL SITO, SENZA SOVRAPPREZZO</span><ul>{[...activity.included, ...includedAlways].map(item => <li key={item}><Check size={12} aria-hidden="true"/>{item}</li>)}</ul></div>
        <div className="wl-step"><span>3</span><b>Upgrade consigliati per: {activity.label.toLowerCase()}</b></div>
        <ul className="web-list-items wl-enter" key={activity.key}>{activity.recommended.map((k, i) => <FeatureRow key={k} feature={featureByKey[k]} on={picked.includes(k)} toggle={toggle} index={i}/>)}</ul>
        <p className="wl-activity-note">{activity.note ?? ''}</p>
        <button type="button" className="wl-all" aria-expanded={all} aria-controls="wl-all" onClick={() => setAll(v => !v)}>Tutti gli upgrade <small>{others.reduce((n, g) => n + g.items.length, 0)} in più</small><ChevronDown size={16} aria-hidden="true"/></button>
        <div id="wl-all" className="wl-groups" hidden={!all}>{others.map(g => <div key={g.key}><h3>{g.label}</h3><ul className="web-list-items">{g.items.map(f => <FeatureRow key={f.key} feature={f} on={picked.includes(f.key)} toggle={toggle}/>)}</ul></div>)}</div>
      </div>

      <aside className="wl-receipt" aria-label="Il tuo totale">
        <div className="wl-paper">
          <div className="wl-paper-head"><span>LA TUA LISTA</span><b>{activity.label}</b></div>
          <ul className="wl-lines" aria-live="polite">
            <li><span>Sito standard<small>pagine e contenuti compresi · dominio, hosting · senza cookie</small></span><em>{euro(SITE_FEE)}</em></li>
            {motion && <li key="motion" className="wl-line-in"><span>Animazioni motion</span><em>+{euro(MOTION_FEE)}</em><button type="button" aria-label="Togli Animazioni motion" onClick={() => setMotion(false)}><X size={12}/></button></li>}
            {chosen.map(f => <li key={f.key} className="wl-line-in"><span>{f.name}</span><em>da +{euro(f.price)}</em><button type="button" aria-label={`Togli ${f.name}`} onClick={() => toggle(f.key)}><X size={12}/></button></li>)}
            {!motion && chosen.length === 0 && <li className="wl-empty">Solo il sito, già completo. Gli upgrade li aggiungi quando servono.</li>}
          </ul>
          <div className="wl-total"><span>TOTALE AL MESE</span><strong>{estimate ? <small>da </small> : null}<CountUp value={monthly} decimals={2} duration={600} suffix=" €"/></strong></div>
          <p className="wl-free">Nessun costo iniziale · Il dominio resta tuo</p>
        </div>
        <p className="web-list-note">
          {chosen.some(f => f.external) ? 'Le voci con servizio esterno: l’abbonamento del servizio lo paghi direttamente al fornitore e i dati restano nel tuo account. ' : ''}
          {chosen.some(f => f.customerData) ? 'Le voci che trattano dati dei tuoi clienti raccolgono nomi e recapiti: ne parliamo prima di attivarle. ' : ''}
          I prezzi «da» si confermano nel preventivo.
        </p>
        <a className="station-button" href={whatsapp(message)} target="_blank" rel="noreferrer">Mandami questa lista <ArrowUpRight size={17}/></a>
      </aside>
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

    <section className="product-section" id="siti"><div className="wrap">
      <Reveal className="section-heading"><div><Eyebrow>01 / IL SITO</Eyebrow><h2>La tua vetrina.<br/>Due modi di costruirla.</h2></div><p>Siti moderni e veloci, pensati prima di tutto per chi ti cerca dallo smartphone. Le animazioni sono un passo in più, non un obbligo.</p></Reveal>
      <Reveal stagger className="products-grid">{sites.map((s, i) => <article className="product-card web-card" key={s.name}>
        <div className="web-card-head">{s.mock === '3d' ? <MotionVideo/> : <SiteMock/>}<span>0{i + 1}</span></div>
        <div className="product-card-content"><h3>{s.name}</h3><p>{s.description}</p>
          <ul className="web-points">{s.points.map(point => <li key={point}><Check size={14}/>{point}</li>)}</ul>
          <div className="price-row"><strong>{s.price}</strong><span>{s.unit}</span></div>
          <a className="station-button" href={whatsapp(`Ciao Carlo! Mi interessa il formato ${s.name} (${s.price} al mese) per il sito della mia attività.`)} target="_blank" rel="noreferrer">Parliamone <ArrowUpRight size={17}/></a>
        </div>
      </article>)}</Reveal>
      <p className="catalog-note">Il canone comprende dominio intestato alla tua attività, hosting e controllo che il sito sia online. Pagine e contenuti sono compresi; prenotazioni, richieste e AI si aggiungono dalla <a href="#lista">lista degli upgrade</a>.</p>
    </div></section>

    <SiteExamples/>

    <ShoppingList/>

    <section className="nfc-included wrap" id="regole">
      <Reveal className="section-heading"><div><Eyebrow>COME LAVORO</Eyebrow><h2>Poche regole chiare.<br/>Da entrambe le parti.</h2></div><p>Preferisco dirti prima cosa è compreso e cosa no, che prometterti risultati che non dipendono solo da me.</p></Reveal>
      <Reveal stagger className="included-grid">{[
        { icon: Wallet, title: 'Paghi solo il canone', text: 'Nessun costo iniziale e nessun vincolo. Se disdici, il sito va offline a fine mese e il dominio resta tuo.' },
        { icon: Camera, title: 'Solo materiale vero', text: 'Le tue foto, il tuo locale, i tuoi prodotti. L’AI aiuta a costruire e animare, non a inventare.' },
        { icon: ShieldCheck, title: 'Niente promesse gonfiate', text: 'Non garantisco prenotazioni o vendite: garantisco un sito curato, veloce e con il dominio in ordine.' },
      ].map(v => <article key={v.title}><v.icon size={28}/><h3>{v.title}</h3><p>{v.text}</p></article>)}</Reveal>
    </section>

    <Reveal className="wrap nfc-crosslink"><div><span>HAI GIÀ LE CARD NFC?</span><h3>Il primo passo per farti trovare è su Google Maps.</h3><p>Card, plate e stand portano i clienti alla tua scheda. Il sito fa il resto.</p></div><Link className="text-link" to={servicePaths.nfc}>Scopri le card NFC <ArrowUpRight size={18}/></Link></Reveal>
    {children}
    </div>
  </>;
}

// Da telefono: due blocchi leggeri, uno per formato. Niente lista degli upgrade.
export function SitoSocialMobile() {
  const blocks = [
    { n: '01', eyebrow: 'SITO STANDARD', title: <>La tua vetrina.<br/><em>Veloce e chiara.</em></>, price: '49,80 €', unit: 'al mese, senza costi iniziali', mock: <SiteMock/>,
      points: ['Pensato prima di tutto per lo smartphone', 'Menu, orari, mappa e WhatsApp', 'Dominio e hosting compresi nel canone'],
      cta: 'Ciao Carlo! Mi interessa il Sito standard per la mia attività.' },
    { n: '02', eyebrow: 'SITO MOTION', title: <>Il sito che<br/><em>prende vita.</em></>, price: '89,80 €', unit: 'al mese, senza costi iniziali', mock: <MotionVideo/>,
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
      {i === blocks.length - 1 && <a className="mobile-crosslink" href="/siti-esempio/gioielleria/index.html" target="_blank" rel="noreferrer"><span>Guarda un sito d’esempio<small>Una gioielleria, da scorrere con il dito.</small></span><ArrowUpRight size={20}/></a>}
      {i === blocks.length - 1 && <Link className="mobile-crosslink" to={servicePaths.nfc}><span>Hai già le card NFC?<small>Il primo passo per farti trovare su Google Maps.</small></span><ArrowUpRight size={20}/></Link>}
    </section>)}
  </div>;
}
