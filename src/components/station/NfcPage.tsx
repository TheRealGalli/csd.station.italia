import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDown, Check, Nfc, ScanLine, BarChart3, Zap } from 'lucide-react';
import card from '@/assets/nfc-card.webp';
import plate from '@/assets/nfc-plate.webp';
import stand from '@/assets/nfc-stand.webp';
import { nfcIntro } from '@/seo/content';
import { servicePaths } from '@/seo/routes';
import NfcTapDemo from './NfcTapDemo';
import { CountUp, Reveal, useInView } from './motion';
import './nfc-page.css';

// La forma dell'array resta questa: la usa anche la versione telefono (MobileNfc).
export const products = [
  { name: 'Card NFC', price: '19,90 €', image: card, description: 'Sempre con te. Perfetta da presentare al cliente al momento giusto.' },
  { name: 'Plate adesiva NFC', price: '34,90 €', image: plate, description: 'Una postazione fissa, senza ingombro. Da applicare su una superficie adatta.' },
  { name: 'Stand NFC', price: '39,90 €', image: stand, description: 'In bella vista sul banco. Un invito semplice a lasciare una recensione.' },
];

function Eyebrow({ children }: { children: React.ReactNode }) { return <div className="station-eyebrow"><span/>{children}</div>; }

/* Hero: il telefono si avvicina al formato scelto, tap, si apre la scheda. Loop lento, fermo fuori schermo. */
function HeroTap({ selected }: { selected: number }) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: .2 });
  const product = products[selected];
  return <div ref={ref} className={`nfch-stage nfch-kind-${selected} ${inView ? '' : 'is-paused'}`} aria-hidden="true">
    <div className="nfch-product" key={selected}><img src={product.image} alt=""/></div>
    <span className="nfch-ring"/><span className="nfch-ring nfch-ring-late"/>
    <div className="nfch-phone">
      <span className="nfch-notch"/>
      <div className="nfch-screen nfch-screen-idle"><span className="nfch-signal"><Nfc size={26}/></span><b>Avvicina</b></div>
      <div className="nfch-screen nfch-screen-open"><span className="nfch-g">G</span><b>La tua attività</b><span className="nfch-stars">★★★★★</span><span className="nfch-write">Scrivi una recensione</span></div>
    </div>
  </div>;
}

/* Tre formati in tre mondi del sito: piccola scena disegnata, il telefono arriva e fa tap. */
const worlds = ['GIOIELLERIA · SUL BANCO', 'RISTORANTE · SUL TAVOLO', 'STUDIO O B&B · ALLA RECEPTION'];

function PhoneTap({ x, y, r = 0 }: { x: number; y: number; r?: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle className="fs-ring" r="20" fill="none" stroke="#c5f476" strokeWidth="2.5"/>
    <g transform={`rotate(${r})`}><g className="fs-phone">
      <rect x="-15" y="-27" width="30" height="54" rx="6" fill="#121712"/>
      <rect x="-12" y="-22" width="24" height="42" rx="3" fill="#f6f7f2"/>
      <text x="0" y="-6" textAnchor="middle" fontSize="9" fontWeight="700" fill="#121712">G</text>
      <text x="0" y="6" textAnchor="middle" fontSize="5.5" fill="#7b9262">★★★★★</text>
    </g></g>
  </g>;
}

function FormatScene({ kind }: { kind: number }) {
  if (kind === 0) return <svg viewBox="0 0 320 200" aria-hidden="true">
    <rect width="320" height="200" fill="#e9ede2"/>
    {/* vetrina a muro con due orologi */}
    <line x1="24" y1="70" x2="120" y2="70" stroke="#d4ddc9" strokeWidth="3"/>
    {[48, 92].map(cx => <g key={cx}><rect x={cx - 4} y="34" width="8" height="34" rx="2" fill="#6e7b62"/><circle cx={cx} cy="50" r="11" fill="#f6f7f2" stroke="#121712" strokeWidth="2"/><line x1={cx} y1="50" x2={cx} y2="43" stroke="#121712" strokeWidth="1.5"/><line x1={cx} y1="50" x2={cx + 5} y2="52" stroke="#121712" strokeWidth="1.5"/></g>)}
    {/* banco con vetrina */}
    <rect x="0" y="128" width="320" height="72" fill="#131b13"/>
    <rect x="0" y="120" width="320" height="10" fill="#f6f7f2" stroke="#d4ddc9"/>
    <rect x="26" y="142" width="268" height="40" rx="3" fill="#1d281c" stroke="#33422f"/>
    {[70, 120, 210, 255].map((cx, i) => <circle key={cx} cx={cx} cy="164" r={i % 2 ? 6 : 8} fill="none" stroke="#7b9262" strokeWidth="2"/>)}
    {/* scatola sul banco e card in piedi sul supporto */}
    <rect x="64" y="104" width="40" height="17" rx="2" fill="#6e7b62"/>
    <rect x="148" y="74" width="34" height="48" rx="3" fill="#f6f7f2" stroke="#121712" strokeWidth="1.5" transform="rotate(-6 165 98)"/>
    <circle cx="164" cy="92" r="7" fill="none" stroke="#7b9262" strokeWidth="2.5" transform="rotate(-6 165 98)"/>
    <rect x="152" y="116" width="28" height="5" rx="1" fill="#6e7b62"/>
    <PhoneTap x={176} y={84} r={14}/>
  </svg>;
  if (kind === 1) return <svg viewBox="0 0 320 200" aria-hidden="true">
    <rect width="320" height="200" fill="#e9ede2"/>
    {/* tavolo visto dall'alto: piatti, posate, bicchieri, plate adesiva nell'angolo */}
    <rect x="22" y="22" width="276" height="156" rx="10" fill="#f6f7f2" stroke="#d4ddc9" strokeWidth="2"/>
    {[[100, 70], [100, 135]].map(([cx, cy]) => <g key={cy}><circle cx={cx} cy={cy} r="24" fill="#fff" stroke="#d4ddc9" strokeWidth="2"/><circle cx={cx} cy={cy} r="14" fill="none" stroke="#e9ede2" strokeWidth="2"/><line x1={cx - 36} y1={cy - 14} x2={cx - 36} y2={cy + 14} stroke="#6e7b62" strokeWidth="2.5" strokeLinecap="round"/><line x1={cx + 36} y1={cy - 14} x2={cx + 36} y2={cy + 14} stroke="#6e7b62" strokeWidth="2.5" strokeLinecap="round"/></g>)}
    <circle cx="160" cy="58" r="9" fill="none" stroke="#7b9262" strokeWidth="2"/>
    <circle cx="160" cy="146" r="9" fill="none" stroke="#7b9262" strokeWidth="2"/>
    <rect x="186" y="92" width="24" height="16" rx="3" fill="#d4ddc9"/>
    <rect x="226" y="122" width="42" height="42" rx="7" fill="#131b13"/>
    <path d="M241 136a9 9 0 0 1 0 14M246 132a15 15 0 0 1 0 22" fill="none" stroke="#c5f476" strokeWidth="2" strokeLinecap="round"/>
    <PhoneTap x={247} y={130} r={-10}/>
  </svg>;
  return <svg viewBox="0 0 320 200" aria-hidden="true">
    <rect width="320" height="200" fill="#e9ede2"/>
    {/* bacheca chiavi e pianta: reception di studio o B&B */}
    <rect x="216" y="26" width="76" height="52" rx="3" fill="#f6f7f2" stroke="#d4ddc9" strokeWidth="2"/>
    {[232, 254, 276].map(cx => <g key={cx}><circle cx={cx} cy="40" r="2.5" fill="#6e7b62"/><line x1={cx} y1="42" x2={cx} y2="58" stroke="#7b9262" strokeWidth="2"/><circle cx={cx} cy="62" r="4" fill="none" stroke="#7b9262" strokeWidth="2"/></g>)}
    <rect x="34" y="96" width="22" height="26" rx="2" fill="#6e7b62"/>
    <circle cx="38" cy="86" r="11" fill="#7b9262"/><circle cx="52" cy="80" r="10" fill="#7b9262"/><circle cx="46" cy="70" r="9" fill="#6e7b62"/>
    {/* banco */}
    <rect x="20" y="128" width="280" height="72" fill="#131b13"/>
    <rect x="16" y="120" width="288" height="10" fill="#f6f7f2" stroke="#d4ddc9"/>
    <line x1="60" y1="150" x2="260" y2="150" stroke="#33422f" strokeWidth="2"/>
    {/* campanello e stand */}
    <path d="M100 120a12 12 0 0 1 24 0z" fill="#6e7b62"/><circle cx="112" cy="106" r="2.5" fill="#6e7b62"/>
    <rect x="154" y="66" width="38" height="50" rx="4" fill="#121712" transform="skewX(-5)"/>
    <rect x="150" y="114" width="42" height="7" rx="2" fill="#121712"/>
    <circle cx="168" cy="90" r="10" fill="none" stroke="#c5f476" strokeWidth="2.5"/>
    <PhoneTap x={180} y={82} r={12}/>
  </svg>;
}

/* Report mensile: barre che salgono quando entrano sullo schermo. Dati inventati. */
const reportDays: [string, number][] = [['Lun', 8], ['Mar', 11], ['Mer', 9], ['Gio', 14], ['Ven', 19], ['Sab', 26], ['Dom', 17]];
const reportMax = Math.max(...reportDays.map(d => d[1]));
const reportTotal = reportDays.reduce((sum, d) => sum + d[1], 0);

function ReportChart() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: .35 });
  return <div ref={ref} className={`nfc-report ${inView ? 'is-in' : ''}`}>
    <div className="nfc-report-top"><span>REPORT DEL MESE</span><em>ESEMPIO</em></div>
    <div className="nfc-report-total"><b><CountUp value={reportTotal}/></b><span>aperture del collegamento</span></div>
    <div className="nfc-report-bars" role="img" aria-label={`Esempio di report: aperture per giorno della settimana, ${reportDays.map(([d, v]) => `${d} ${v}`).join(', ')}`}>
      {reportDays.map(([day, value], i) => <div key={day} className={value === reportMax ? 'peak' : ''}>
        <span className="nfc-bar-value">{value}</span>
        <i style={{ height: `${Math.round(value / reportMax * 110)}px`, transitionDelay: `${.15 + i * .07}s` }}/>
        <small>{day}</small>
      </div>)}
    </div>
    <div className="nfc-report-split" aria-hidden="true"><div><span>NFC</span><i style={{ '--v': .62 } as React.CSSProperties}/></div><div><span>QR code</span><i style={{ '--v': .38 } as React.CSSProperties}/></div></div>
    <p className="nfc-report-note">Il report conta le aperture: non le recensioni pubblicate.</p>
  </div>;
}

const included = [
  { icon: ScanLine, title: 'Pronto per la tua attività', text: 'Configuriamo il collegamento alla tua scheda Google e il QR code.' },
  { icon: BarChart3, title: 'Report mensili inclusi', text: 'Vedi quando il collegamento viene aperto.' },
  { icon: Zap, title: 'Nessun canone mensile', text: 'Acquisto una tantum. I dettagli sono nei termini dei prodotti NFC.' },
];

export default function NfcPage({ whatsapp, children }: { whatsapp: (message: string) => string; children?: React.ReactNode }) {
  const [selected, setSelected] = useState(0);
  const product = products[selected];
  return <>
    <section className="nfc-hero"><div className="wrap nfc-hero-layout">
      <div>
        <Eyebrow>CARD NFC PER RECENSIONI GOOGLE</Eyebrow>
        <h1>Un piccolo tap.<br/><span>Una grande<br/>connessione.</span></h1>
        <p>{nfcIntro}</p>
        <a className="station-button" href="#prodotti">Scegli il tuo formato <ArrowDown size={18}/></a>
        <div className="nfc-benefits"><span><Check size={15}/> Un solo pagamento</span><span><Check size={15}/> Report mensili inclusi</span></div>
      </div>
      <div className="nfc-display nfch-display">
        <span className="product-overline">AVVICINA IL TELEFONO. SI APRE LA TUA SCHEDA.</span>
        <HeroTap selected={selected}/>
        <div className="product-selector" role="group" aria-label="Anteprima formato NFC">{products.map((p, i) => <button key={p.name} aria-pressed={selected === i} onClick={() => setSelected(i)} className={selected === i ? 'selected' : ''}>{p.name.replace(' NFC', '')}</button>)}</div>
        <div className="product-caption"><span>{product.name}</span><b>{product.price}</b></div>
      </div>
    </div></section>

    <div className="expertise-strip nfc-strip"><div className="wrap"><span>PENSATO PER LA TUA ATTIVITÀ</span><b>Gioiellerie & negozi</b><b>Ristoranti & bar</b><b>Studi professionali</b><b>Ospitalità & B&B</b></div></div>

    <section className="tap-section wrap nfc-tap-story">
      <Reveal>
        <Eyebrow>DAL BANCO ALLO SMARTPHONE</Eyebrow>
        <h2>Il percorso più breve<br/>tra “grazie” e<br/><span>“ti lascio una recensione”.</span></h2>
        <p>Nessun indirizzo da dettare: NFC o QR code aprono la tua scheda Google.</p>
        <small>NFC richiede un dispositivo compatibile. Per pubblicare su Google serve un account. Le card aprono un collegamento: non pubblicano recensioni.</small>
      </Reveal>
      <NfcTapDemo story/>
    </section>

    <section className="product-section" id="prodotti"><div className="wrap">
      <Reveal className="section-heading"><div><Eyebrow>TROVA IL TUO FORMATO</Eyebrow><h2>Stessa semplicità.<br/>Tre modi di usarla.</h2></div><p>Configurazione, QR code e report mensili inclusi. Scegli il supporto adatto al tuo spazio.</p></Reveal>
      <FormatsGrid whatsapp={whatsapp}/>
      <p className="catalog-note">Per quantità, personalizzazioni e costi di spedizione, richiedi un preventivo prima dell’ordine.</p>
    </div></section>

    <section className="nfc-included wrap" id="nfc-value">
      <Reveal className="section-heading"><div><Eyebrow>OLTRE IL SUPPORTO</Eyebrow><h2>Il valore continua.<br/>Anche dopo il tap.</h2></div><p>Configurazione e report rendono il servizio completo.</p></Reveal>
      <div className="nfc-value-layout">
        <ReportChart/>
        <Reveal as="ul" stagger className="nfc-value-list">{included.map(v => <li key={v.title}><v.icon size={24}/><div><h3>{v.title}</h3><p>{v.text}</p></div></li>)}</Reveal>
      </div>
    </section>

    <Reveal className="wrap nfc-crosslink"><div><span>UN ALTRO UTILIZZO?</span><h3>L’NFC può anche organizzare il tuo lavoro.</h3><p>Inventario e tracciamento di oggetti, su misura.</p></div><Link className="text-link" to={servicePaths.automazioni}>Scopri la consulenza <ArrowUpRight size={18}/></Link></Reveal>

    {children}
  </>;
}

function FormatsGrid({ whatsapp }: { whatsapp: (message: string) => string }) {
  // le scene si muovono solo mentre la sezione è sullo schermo
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: .15 });
  return <div ref={ref} className={inView ? 'nfc-formats is-live' : 'nfc-formats'}>
    <Reveal stagger className="products-grid">{products.map((p, i) => <article className="product-card nfc-format-card" key={p.name}>
      <div className="nfc-world">
        <FormatScene kind={i}/>
        <span className="nfc-world-label">{worlds[i]}</span>
        <span className="nfc-world-photo"><img src={p.image} alt={p.name} loading="lazy"/></span>
      </div>
      <div className="product-card-content">
        <span className="nfc-format-index">0{i + 1}</span>
        <h3>{p.name}</h3><p>{p.description}</p>
        <div className="price-row"><strong>{p.price}</strong><span>una tantum</span></div>
        <a className="station-button" href={whatsapp(`Ciao Carlo! Mi interessa ${p.name} (${p.price}) di CSD Station. Vorrei informazioni su configurazione e spedizione.`)} target="_blank" rel="noreferrer">Richiedi {i === 0 ? 'la card' : i === 1 ? 'la plate' : 'lo stand'} <ArrowUpRight size={17}/></a>
      </div>
    </article>)}</Reveal>
  </div>;
}
