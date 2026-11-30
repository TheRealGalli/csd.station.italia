import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Camera, Check, Globe, MessageSquare, Monitor, Nfc, Search, ShieldCheck, Smartphone, Users, Wallet, X, Pointer } from 'lucide-react';
import { servicePaths } from '@/seo/routes';
import { MotionVideo, SiteMock } from './SitoSocialMocks';
import { CountUp, Reveal } from './motion';
import { activities, includedAlways, MOTION_FEE, SITE_FEE } from './siteCatalog';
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
// bar: il colore della testata del sito, ripreso dalla barra di stato del telefono perché sembri una cosa sola; light: testata chiara, scritte scure
const examples = [
  { key: 'gioielleria', label: 'Gioielleria', address: 'la-tua-gioielleria.it', bg: '#070b13', bar: '#05080e', light: false },
  { key: 'ristorante', label: 'Ristorante', address: 'il-tuo-locale.it', bg: '#201713', bar: '#fff5ea', light: true },
  { key: 'immobiliare', label: 'Immobiliare', address: 'il-tuo-progetto.it', bg: '#dfd8cd', bar: '#f3efe6', light: true },
  { key: 'prodotto', label: 'Prodotto', address: 'il-tuo-prodotto.it', bg: '#2db7f5', bar: '#fff9e9', light: true },
] as const;
const exampleSrc = (key: string) => `/siti-esempio/${key}/index.html`;

function SiteExamples() {
  const [i, setI] = useState(0), [phone, setPhone] = useState(false), [live, setLive] = useState(false), [near, setNear] = useState(false), [visible, setVisible] = useState(false), [arrived, setArrived] = useState(false);
  const stage = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement>(null);
  const example = examples[i], src = exampleSrc(example.key);
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const warm = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); warm.disconnect(); } }, { rootMargin: '600px' });
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' });
    // il sito parte quando la cornice è davvero a schermo: la sua animazione d'apertura si vede, non si consuma prima
    const here = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setArrived(true); here.disconnect(); } }, { threshold: 0.3 });
    warm.observe(el); seen.observe(el); here.observe(el); return () => { warm.disconnect(); seen.disconnect(); here.disconnect(); };
  }, []);
  // il sito d'esempio chiede se è a schermo: fuori dallo schermo ferma gli effetti continui
  useEffect(() => {
    const tell = () => { try { frame.current?.contentWindow?.postMessage({ csd: 'active', on: visible }, location.origin); } catch { /* non ancora pronto */ } };
    const hello = (e: MessageEvent) => { if (e.data?.csd === 'hello' && e.source === frame.current?.contentWindow) tell(); };
    tell(); window.addEventListener('message', hello); return () => window.removeEventListener('message', hello);
  }, [visible, i, arrived, phone]);
  // finché non lo si tocca il sito d'esempio non prende lo scorrimento: la rotella continua a muovere la pagina vera.
  // Uscendo dallo schermo o cambiando esempio torna in attesa.
  useEffect(() => { if (!visible) setLive(false); }, [visible]);
  useEffect(() => { setLive(false); }, [i, phone]);
  const start = arrived && !live && <button type="button" className="web-examples-start" onClick={() => setLive(true)}><span><Pointer size={16} aria-hidden="true"/>Tocca per provare il sito</span></button>;
  // cambiando vista il sito viene ricaricato alla nuova larghezza: è il modo onesto di mostrare la versione telefono
  const site = arrived && <iframe key={example.key + (phone ? '-t' : '-c')} ref={frame} src={src} title={`Sito d’esempio: ${example.label}, vista da ${phone ? 'telefono' : 'computer'}`}/>;
  return <section className="web-examples wrap" id="esempi">
    {near && !arrived && <link rel="prefetch" href={src}/>}
    <Reveal className="section-heading"><div><Eyebrow>02 / SITI D’ESEMPIO</Eyebrow><h2>Scorrili come<br/>farebbe un cliente.</h2></div><p>Siti veri, da provare qui dentro: toccane uno e scorri, da computer o da telefono. Sono esempi dimostrativi, non lavori per clienti.</p></Reveal>
    <div className="web-examples-bar">
      <div className="web-examples-tabs" role="group" aria-label="Sito d’esempio">{examples.map((e, k) => <button key={e.key} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{e.label}</button>)}</div>
      <div className="web-examples-device" role="group" aria-label="Vista">
        <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}><Monitor size={15} aria-hidden="true"/>Computer</button>
        <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}><Smartphone size={15} aria-hidden="true"/>Telefono</button>
      </div>
    </div>
    <div className={`web-examples-stage ${phone ? 'is-phone' : ''}`} ref={stage}>
      {phone
        ? <div className={`web-phone ${example.light ? 'is-light' : ''}`}><div className="web-phone-screen" style={{ background: example.bar }}><div className="web-phone-status" aria-hidden="true"><span>9:41</span><em/><i/></div><div className={`web-phone-view ${live ? 'is-live' : ''}`} style={{ background: example.bg }}>{site}{start}</div><div className="web-phone-home" aria-hidden="true"/></div></div>
        : <div className="web-browser"><div className="web-browser-bar"><span><i/><i/><i/></span><b>{example.address}</b></div><div className={`web-browser-stage ${live ? 'is-live' : ''}`} style={{ background: example.bg }}>{site}{start}</div></div>}
    </div>
    <p className="web-examples-open"><a href={src} target="_blank" rel="noreferrer">Apri {example.label.toLowerCase()} a schermo intero <ArrowUpRight size={13}/></a></p>
  </section>;
}

// I sistemi: il sito è la porta d'ingresso, i sistemi sono la consulenza. Si sceglie l'attività, si vede cosa è già
// compreso nel sito e i cinque sistemi studiati per quel mestiere, in ordine; lo scontrino a destra fa il totale.
// Testi, prezzi e attività stanno in siteCatalog.ts, generato dagli studi dei settori.
const euro = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function Systems() {
  const [activityKey, setActivityKey] = useState(activities[0].key);
  const activity = activities.find(a => a.key === activityKey) ?? activities[0];
  // chi arriva dalla home con ?attivita=… trova già la sua attività scelta (letto dopo il primo disegno: il server non conosce l'indirizzo)
  useEffect(() => { const k = new URLSearchParams(location.search).get('attivita'); if (k && activities.some(a => a.key === k)) setActivityKey(k); }, []);
  const [picked, setPicked] = useState<string[]>([]);
  const [motion, setMotion] = useState(false);
  const [query, setQuery] = useState('');
  // i cinque sistemi stanno su una riga: quello in primo piano mostra sotto tutto il suo testo
  const [focus, setFocus] = useState(0);
  const choose = (key: string) => { setActivityKey(key); setPicked([]); setFocus(0); };
  const toggle = (key: string) => setPicked(list => list.includes(key) ? list.filter(k => k !== key) : [...list, key]);
  const chosen = activity.systems.filter(s => picked.includes(s.key));
  const shown = activity.systems[focus] ?? activity.systems[0], shownOn = picked.includes(shown.key);
  const monthly = SITE_FEE + (motion ? MOTION_FEE : 0) + chosen.reduce((sum, s) => sum + s.price, 0);
  const estimate = chosen.length > 0;
  const q = plain(query.trim());
  const matches = activities.filter(a => !q || plain(a.label).includes(q));
  const format = motion ? 'Sito motion graphic' : 'Sito standard';
  const message = `Ciao Carlo! Ho un’attività (${activity.label.toLowerCase()}) e ho scelto: ${format}${chosen.map(s => ', ' + s.title).join('')}. Totale indicato: ${estimate ? 'da ' : ''}${euro(monthly)} al mese. Possiamo parlarne?`;
  return <section className="web-list" id="lista"><div className="wrap">
    <Reveal className="section-heading"><div><Eyebrow>03 / I SISTEMI</Eyebrow><h2>Il sito è l’inizio.<br/><span>Il resto lavora per te.</span></h2></div><p>Cinque sistemi studiati per ogni mestiere, da aggiungere uno alla volta. Paghi al mese, solo finché ti servono.</p></Reveal>

    <Reveal className="wl-pick">
      <div className="wl-step"><span>1</span><b>Che attività hai?</b>
        <label className="wl-search"><Search size={14} aria-hidden="true"/><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Cerca la tua attività" aria-label="Cerca la tua attività"/></label>
      </div>
      <div className="wl-activities" role="group" aria-label="Che attività hai">{activities.map(a => {
        const dim = !!q && !matches.includes(a) && !(matches.length === 0 && a.key === 'altro');
        return <button key={a.key} type="button" aria-pressed={activity.key === a.key} className={dim ? 'dim' : ''} onClick={() => choose(a.key)}><a.icon size={16} aria-hidden="true"/>{a.label}</button>;
      })}</div>
      <p className="wl-nomatch" aria-live="polite">{q && matches.length === 0 ? 'Nessuna attività con questo nome: scegli «Altra attività».' : ''}</p>
    </Reveal>

    {/* sito e contenuti compresi stanno sopra, su una riga: sotto restano solo i sistemi con lo scontrino accanto */}
    <div className="wl-top">
      <div>
        <div className="wl-step"><span>2</span><b>Il sito</b></div>
        <div className="wl-format" role="group" aria-label="Formato del sito">
          <button type="button" aria-pressed={!motion} onClick={() => setMotion(false)}><b>Sito standard</b><small>{euro(SITE_FEE)} al mese</small></button>
          <button type="button" aria-pressed={motion} onClick={() => setMotion(true)}><b>Sito motion graphic</b><small>{euro(SITE_FEE + MOTION_FEE)} al mese</small></button>
        </div>
      </div>
        <div className="wl-included" key={'inc-' + activity.key}><span>GIÀ NEL SITO, SENZA SOVRAPPREZZO</span><ul>{[...activity.included, ...includedAlways].map(item => <li key={item}><Check size={12} aria-hidden="true"/>{item}</li>)}</ul></div>
    </div>

    <div className="wl-body">
      <div className="wl-choices">
        <div className="wl-step"><span>3</span><b>I sistemi per: {activity.label.toLowerCase()}</b></div>
        <ol className="sys-line" key={activity.key}>{activity.systems.map((s, i) => {
          const on = picked.includes(s.key);
          return <li key={s.key} className={`${on ? 'on' : ''} ${focus === i ? 'cur' : ''}`} style={{ '--i': i } as React.CSSProperties}>
            <button type="button" className="sys-chip" aria-pressed={focus === i} onClick={() => setFocus(i)}><span className="sys-n">0{i + 1}</span><b>{s.title}</b><em>da +{euro(s.price)}</em></button>
            <button type="button" className="sys-add" aria-pressed={on} aria-label={on ? `Togli dal totale: ${s.title}` : `Aggiungi al totale: ${s.title}`} onClick={() => { setFocus(i); toggle(s.key); }}><Check size={13}/></button>
          </li>;
        })}</ol>
        <div className="sys-detail" key={activity.key + '-' + shown.key} aria-live="polite">
          <div className="sys-detail-text"><span className="sys-n">0{focus + 1} / 05</span><b>{shown.title}.</b><p>{shown.line}</p>{shown.note && <small className="sys-note">{shown.note}</small>}</div>
          <dl><div><dt>Non fai più</dt><dd>{shown.noMore}</dd></div><div><dt>Resta a te</dt><dd>{shown.yours}</dd></div></dl>
          <div className="sys-detail-foot"><em>da +{euro(shown.price)}<i>al mese</i></em>
            <button type="button" className={`sys-toggle ${shownOn ? 'on' : ''}`} aria-pressed={shownOn} onClick={() => toggle(shown.key)}><Check size={15}/>{shownOn ? 'Nel totale' : 'Aggiungi al totale'}</button>
          </div>
        </div>
      </div>

      <aside className="wl-receipt" aria-label="Il tuo totale">
        <div className="wl-paper">
          <div className="wl-paper-head"><span>IL TUO TOTALE</span><b>{activity.label}</b></div>
          <ul className="wl-lines" aria-live="polite">
            <li><span>{format}<small>pagine e contenuti compresi · dominio compreso</small></span><em>{euro(SITE_FEE + (motion ? MOTION_FEE : 0))}</em></li>
            {chosen.map(s => <li key={s.key} className="wl-line-in"><span>{s.title}</span><em>da +{euro(s.price)}</em><button type="button" aria-label={`Togli ${s.title}`} onClick={() => toggle(s.key)}><X size={12}/></button></li>)}
            {chosen.length === 0 && <li className="wl-empty">Solo il sito, già completo. I sistemi li aggiungi quando servono.</li>}
          </ul>
          <div className="wl-total"><span>TOTALE AL MESE</span><strong>{estimate ? <small>da </small> : null}<CountUp value={monthly} decimals={2} duration={600} suffix=" €"/></strong></div>
          <p className="wl-free">Nessun costo iniziale · Smetti quando vuoi</p>
        </div>
        <p className="web-list-note">
          {chosen.some(s => s.customerData) ? 'Alcuni sistemi lavorano con i dati dei tuoi clienti: prima di attivarli vediamo insieme quali e come. ' : ''}
          I prezzi «da» si confermano dopo aver visto come lavori.
        </p>
        <a className="station-button" href={whatsapp(message)} target="_blank" rel="noreferrer">Mandami questa scelta <ArrowUpRight size={17}/></a>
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
      <p className="catalog-note">Il canone comprende dominio intestato alla tua attività, hosting e controllo che il sito sia online. Pagine e contenuti sono compresi. Poi ci sono <a href="#lista">i sistemi</a>: quello che lavora dietro il sito, mestiere per mestiere.</p>
    </div></section>

    <SiteExamples/>

    <Systems/>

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

// Da telefono: due blocchi leggeri, uno per formato. I sistemi si vedono da computer.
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
