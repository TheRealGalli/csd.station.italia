import { useEffect, useState } from 'react';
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

/* Hero: il telefono arriva con una curva, tocca il formato scelto, si apre la scheda e le stelle si accendono. Loop lento, fermo fuori schermo. */
function HeroTap({ selected }: { selected: number }) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: .2 });
  const product = products[selected];
  return <div ref={ref} className={`nfch-stage nfch-kind-${selected} ${inView ? '' : 'is-paused'}`} aria-hidden="true">
    <div className="nfch-product" key={selected}><img src={product.image} alt=""/></div>
    <span className="nfch-pulse"/><span className="nfch-ring"/><span className="nfch-ring nfch-ring-late"/>
    {/* due involucri: uno porta in orizzontale, uno in verticale. Curve diverse danno la traiettoria ad arco. */}
    <div className="nfch-fly"><div className="nfch-fly-y"><div className="nfch-phone">
      <span className="nfch-notch"/>
      <div className="nfch-screen nfch-screen-idle"><span className="nfch-signal"><Nfc size={26}/></span><b>Avvicina</b></div>
      <div className="nfch-screen nfch-screen-open">
        <span className="nfch-g">G</span><b>La tua attività</b>
        <span className="nfch-stars">{[0, 1, 2, 3, 4].map(i => <i key={i} style={{ '--i': i } as React.CSSProperties}>★</i>)}</span>
        <span className="nfch-write">Recensione</span>
      </div>
    </div></div></div>
  </div>;
}

/* Tre formati in tre mondi del sito: piccola illustrazione, il telefono arriva e fa tap. */
const worlds = ['GIOIELLERIA · SUL BANCO', 'RISTORANTE · SUL TAVOLO', 'STUDIO O B&B · ALLA RECEPTION'];

const starPts = (R: number) => Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? R * .46 : R; return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`; }).join(' ');
function Stars({ x, y, R, gap, fill }: { x: number; y: number; R: number; gap: number; fill: string }) {
  return <>{[-2, -1, 0, 1, 2].map(k => <polygon key={k} points={starPts(R)} transform={`translate(${x + k * gap} ${y})`} fill={fill}/>)}</>;
}

// x,y: dove il telefono si ferma; dx,dy: da dove arriva; ring: punto di contatto rispetto al telefono
function PhoneTap({ x, y, r = 0, dx, dy, ring }: { x: number; y: number; r?: number; dx: number; dy: number; ring: [number, number] }) {
  return <g transform={`translate(${x} ${y})`}>
    <g transform={`translate(${ring[0]} ${ring[1]})`}>
      <circle className="fs-pulse" r="14" fill="#c5f476"/>
      <circle className="fs-ring" r="14" fill="none" stroke="#c5f476" strokeWidth="2.2"/>
      <circle className="fs-ring fs-ring-late" r="14" fill="none" stroke="#c5f476" strokeWidth="2.2"/>
    </g>
    <g className="fs-fly" style={{ '--dx': `${dx}px` } as React.CSSProperties}><g className="fs-fly-y" style={{ '--dy': `${dy}px` } as React.CSSProperties}><g transform={`rotate(${r})`}><g className="fs-press">
      <rect x="-14" y="-27" width="34" height="62" rx="7" fill="#121712" opacity=".16"/>
      <rect x="-17" y="-31" width="34" height="62" rx="7" fill="#121712"/>
      <rect x="-14.5" y="-28.5" width="29" height="57" rx="5" fill="#f6f7f2"/>
      <rect x="-5" y="-26.5" width="10" height="3" rx="1.5" fill="#121712"/>
      <g className="fs-idle" fill="none" stroke="#7b9262" strokeWidth="1.8" strokeLinecap="round"><path d="M-5 -4a6 6 0 0 1 0 8M-1 -7.5a10.5 10.5 0 0 1 0 15M3 -11a15 15 0 0 1 0 22"/></g>
      <g className="fs-open">
        <text x="0" y="-7" textAnchor="middle" fontSize="12" fontWeight="700" fill="#121712">G</text>
        <Stars x={0} y={2.5} R={2.3} gap={5} fill="#d4ddc9"/>
        {[-2, -1, 0, 1, 2].map(k => <g key={k} transform={`translate(${k * 5} 2.5)`}><polygon className="fs-star" style={{ '--i': k + 2 } as React.CSSProperties} points={starPts(2.3)} fill="#7b9262"/></g>)}
        <rect x="-9.5" y="10" width="19" height="6.5" rx="3.25" fill="#131b13"/><rect x="-5" y="12.6" width="10" height="1.3" rx=".65" fill="#c5f476"/>
      </g>
    </g></g></g></g>
  </g>;
}

// anello con pietra: un cerchio e un piccolo rombo
function Ring({ x, y, r = 4.2, stroke = '#121712', gem = '#7b9262' }: { x: number; y: number; r?: number; stroke?: string; gem?: string }) {
  return <g transform={`translate(${x} ${y})`}><circle r={r} fill="none" stroke={stroke} strokeWidth="1.4"/><polygon points={`0,${-r - 4.6} 2.6,${-r - 2} 0,${-r + .6} -2.6,${-r - 2}`} fill={gem}/></g>;
}

function FormatScene({ kind }: { kind: number }) {
  if (kind === 0) return <svg viewBox="0 0 320 200" aria-hidden="true">
    <rect width="320" height="200" fill="#e9ede2"/>
    {/* lampada sul banco e cono di luce */}
    <polygon points="212,36 160,120 264,120" fill="#f6f7f2" opacity=".6"/>
    <line x1="212" y1="0" x2="212" y2="24" stroke="#6e7b62" strokeWidth="1.5"/>
    <path d="M201 37l5-14h12l5 14z" fill="#131b13"/>
    {/* nicchia a muro: busto con collana, anelli su un espositore */}
    <rect x="22" y="46" width="118" height="70" rx="4" fill="#f6f7f2" stroke="#d4ddc9" strokeWidth="2"/>
    <rect x="23" y="47" width="116" height="6" fill="#e9ede2"/>
    <rect x="32" y="108" width="48" height="4" rx="1" fill="#6e7b62"/>
    <path d="M38 108v-10c0-10 9-13 12-19v-11a6 6 0 0 1 12 0v11c3 6 12 9 12 19v10z" fill="#131b13"/>
    <path d="M50.5 73C46 88 56 96 56 96C56 96 66 88 61.5 73" fill="none" stroke="#d4ddc9" strokeWidth="1.4" strokeLinecap="round"/>
    <polygon points="56,95.5 59,99.5 56,103.5 53,99.5" fill="#c5f476"/>
    <rect x="90" y="99" width="42" height="13" rx="2" fill="#d4ddc9"/>
    <rect x="99" y="89" width="24" height="10" rx="2" fill="#6e7b62"/>
    <Ring x={111} y={84.5}/><Ring x={95.5} y={94.5} r={3.8}/><Ring x={126.5} y={94.5} r={3.8}/>
    {/* banco: piano chiaro, vetrina con i gioielli */}
    <rect x="0" y="129" width="320" height="71" fill="#131b13"/>
    <rect x="0" y="120" width="320" height="10" fill="#f6f7f2"/><rect x="0" y="128" width="320" height="2" fill="#d4ddc9"/>
    <rect x="18" y="142" width="226" height="46" rx="3" fill="#1d281c" stroke="#33422f"/>
    <rect x="28" y="172" width="206" height="7" rx="2" fill="#33422f"/>
    <g fill="none" stroke="#7b9262" strokeWidth="1.6" strokeLinecap="round">
      <path d="M40 154q13 18 26 0"/><circle cx="92" cy="165" r="5"/><circle cx="110" cy="165" r="5"/><ellipse cx="146" cy="165" rx="13" ry="5.5"/><path d="M180 154q11 16 22 0"/>
    </g>
    <polygon points="53,163 55.5,166.5 53,170 50.5,166.5" fill="#c5f476"/><polygon points="191,161 193.5,164.5 191,168 188.5,164.5" fill="#7b9262"/>
    <polygon points="92,155.5 94.4,158 92,160.5 89.6,158" fill="#7b9262"/><polygon points="110,155.5 112.4,158 110,160.5 107.6,158" fill="#7b9262"/>
    <polygon points="206,142 224,142 200,188 182,188" fill="#f6f7f2" opacity=".05"/>
    {/* scatolina aperta con un anello */}
    <rect x="148" y="95" width="26" height="17" rx="2" fill="#33422f"/>
    <Ring x={161} y={104} r={4.4} stroke="#f6f7f2" gem="#c5f476"/>
    <rect x="148" y="108" width="26" height="12" rx="2" fill="#6e7b62"/>
    {/* la card NFC, in piedi sul suo supporto */}
    <ellipse cx="210" cy="121" rx="22" ry="1.8" fill="#d4ddc9"/>
    <g transform="rotate(-5 207 96)">
      <rect x="195" y="74.5" width="30" height="44" rx="3.5" fill="#d4ddc9"/>
      <rect x="192" y="72" width="30" height="44" rx="3.5" fill="#fff" stroke="#121712" strokeWidth="1.4"/>
      <text x="207" y="89" textAnchor="middle" fontSize="11" fontWeight="700" fill="#121712">G</text>
      <Stars x={207} y={95.5} R={1.7} gap={4} fill="#7b9262"/>
      <path d="M204.5 102.5a3 3 0 0 1 0 5M207.5 100.5a6 6 0 0 1 0 9" fill="none" stroke="#7b9262" strokeWidth="1.2" strokeLinecap="round"/>
    </g>
    <rect x="190" y="115" width="34" height="5.5" rx="1.5" fill="#121712"/>
    <PhoneTap x={240} y={84} r={10} dx={84} dy={-34} ring={[-16, -3]}/>
  </svg>;
  if (kind === 1) return <svg viewBox="0 0 320 200" aria-hidden="true">
    <rect width="320" height="200" fill="#e9ede2"/>
    {/* tavolo visto dall'alto, due coperti, sedie ai lati */}
    <rect x="6" y="72" width="34" height="60" rx="9" fill="#7b9262"/><rect x="6" y="72" width="11" height="60" rx="5.5" fill="#6e7b62"/>
    <rect x="280" y="58" width="34" height="56" rx="9" fill="#7b9262"/><rect x="303" y="58" width="11" height="56" rx="5.5" fill="#6e7b62"/>
    <rect x="33" y="45" width="256" height="132" rx="12" fill="#d4ddc9"/>
    <rect x="28" y="38" width="256" height="132" rx="12" fill="#f6f7f2" stroke="#d4ddc9" strokeWidth="1.5"/>
    <rect x="134" y="39" width="52" height="130" fill="#e9ede2" opacity=".7"/>
    {/* coperto di sinistra */}
    <circle cx="86" cy="105" r="25" fill="#d4ddc9"/>
    <circle cx="84" cy="102" r="25" fill="#fff" stroke="#d4ddc9" strokeWidth="1.5"/><circle cx="84" cy="102" r="16.5" fill="none" stroke="#e9ede2" strokeWidth="2"/>
    <circle cx="84" cy="102" r="9" fill="#e9ede2"/><path d="M78 102a6 6 0 0 1 12 0M81 104a3 3 0 0 1 6 0" fill="none" stroke="#d4ddc9" strokeWidth="1.5" strokeLinecap="round"/>
    <ellipse cx="88" cy="97" rx="4.5" ry="2.2" fill="#7b9262" transform="rotate(-30 88 97)"/>
    <g stroke="#6e7b62" strokeLinecap="round" fill="none"><path d="M62 68h28" strokeWidth="2.4"/><path d="M90 64.5v7M90 64.5h10M90 68h10M90 71.5h10" strokeWidth="1.4"/><path d="M62 136h20" strokeWidth="2.6"/></g>
    <path d="M82 133.5h17q5 2.5 0 5h-17z" fill="#6e7b62"/>
    <circle cx="124" cy="146" r="8.5" fill="#d4ddc9"/><circle cx="122" cy="144" r="8.5" fill="#fff" stroke="#d4ddc9" strokeWidth="1.5"/><circle cx="122" cy="144" r="5.2" fill="#33422f"/>
    {/* coperto di destra */}
    <circle cx="234" cy="89" r="23" fill="#d4ddc9"/>
    <circle cx="232" cy="86" r="23" fill="#fff" stroke="#d4ddc9" strokeWidth="1.5"/><circle cx="232" cy="86" r="15" fill="none" stroke="#e9ede2" strokeWidth="2"/>
    <path d="M225 90l7-12 7 12z" fill="#d4ddc9"/><circle cx="232" cy="80" r="2" fill="#7b9262"/>
    <g stroke="#6e7b62" strokeLinecap="round" fill="none"><path d="M252 118h-26" strokeWidth="2.4"/><path d="M226 114.5v7M226 114.5h-10M226 118h-10M226 121.5h-10" strokeWidth="1.4"/><path d="M252 54h-20" strokeWidth="2.6"/></g>
    <path d="M232 51.5h-17q-5 2.5 0 5h17z" fill="#6e7b62"/>
    <circle cx="198" cy="60" r="8.5" fill="#d4ddc9"/><circle cx="196" cy="58" r="8.5" fill="#fff" stroke="#d4ddc9" strokeWidth="1.5"/><circle cx="196" cy="58" r="5.2" fill="#33422f"/>
    {/* vasetto al centro */}
    {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="160" cy="68.5" rx="4" ry="7.5" fill="#7b9262" transform={`rotate(${a} 160 77)`}/>)}
    <circle cx="160" cy="77" r="5" fill="#6e7b62"/><circle cx="160" cy="77" r="2" fill="#f6f7f2"/>
    {/* la plate adesiva, sul bordo del tavolo */}
    <rect x="148.5" y="125" width="38" height="38" rx="6" fill="#d4ddc9"/>
    <rect x="146" y="122" width="38" height="38" rx="6" fill="#fff" stroke="#121712" strokeWidth="1.4"/>
    <path d="M152 122h26a6 6 0 0 1 6 6v8.5h-38v-8.5a6 6 0 0 1 6-6z" fill="#131b13"/>
    <Stars x={165} y={129.5} R={1.8} gap={4.4} fill="#c5f476"/>
    <circle cx="165" cy="138.5" r="4.6" fill="#fff" stroke="#121712" strokeWidth="1.2"/>
    <path d="M162.5 149a3 3 0 0 1 0 5M165.5 147a6 6 0 0 1 0 9" fill="none" stroke="#7b9262" strokeWidth="1.3" strokeLinecap="round"/>
    <PhoneTap x={194} y={142} r={-8} dx={14} dy={96} ring={[-15, -10]}/>
  </svg>;
  return <svg viewBox="0 0 320 200" aria-hidden="true">
    <rect width="320" height="200" fill="#e9ede2"/>
    {/* quadro alla parete */}
    <rect x="264" y="24" width="42" height="30" rx="2" fill="#f6f7f2" stroke="#121712" strokeWidth="1.5"/>
    <path d="M268 50l9-11 7 6 8-12 10 17z" fill="#7b9262"/><circle cx="274" cy="32" r="2.6" fill="#d4ddc9"/>
    {/* bacheca delle chiavi: una è fuori */}
    <rect x="98" y="47" width="84" height="46" rx="3" fill="#d4ddc9"/>
    <rect x="96" y="44" width="84" height="46" rx="3" fill="#f6f7f2" stroke="#d4ddc9" strokeWidth="2"/>
    {[110, 127, 144, 161].map((cx, i) => <g key={cx}>
      <circle cx={cx} cy="54" r="1.7" fill="#121712"/>
      {i !== 2 && <><circle cx={cx} cy="59.5" r="3.2" fill="none" stroke="#6e7b62" strokeWidth="1.5"/>
        {i % 2 ? <rect x={cx - 4.5} y="63.5" width="9" height="15" rx="2.5" fill="#7b9262"/> : <path d={`M${cx} 62.7v15M${cx} 72h3.2M${cx} 76h3.2`} fill="none" stroke="#6e7b62" strokeWidth="1.5" strokeLinecap="round"/>}</>}
    </g>)}
    {/* pianta */}
    {[-34, 0, 34].map(a => <path key={a} d="M48 96C39 85 38 70 45 58C54 70 55 85 48 96z" fill={a ? '#7b9262' : '#6e7b62'} transform={`rotate(${a} 48 96)`}/>)}
    <path d="M35 120l2.5-22h21l2.5 22z" fill="#131b13"/><rect x="34" y="95" width="28" height="5" rx="1.5" fill="#33422f"/>
    {/* banco a doghe */}
    <rect x="18" y="129" width="284" height="71" fill="#131b13"/>
    {[40, 62, 84, 106, 128, 150, 172, 194, 216, 238, 260, 282].map(lx => <line key={lx} x1={lx} y1="134" x2={lx} y2="200" stroke="#1d281c" strokeWidth="2"/>)}
    <rect x="10" y="120" width="300" height="10" rx="1" fill="#f6f7f2"/><rect x="10" y="128" width="300" height="2" fill="#d4ddc9"/>
    {/* registro con penna, campanello */}
    <rect x="76" y="114" width="42" height="6" rx="1.2" fill="#fff" stroke="#121712" strokeWidth="1.2"/><path d="M97 114v6" stroke="#d4ddc9" strokeWidth="1.2"/>
    <path d="M100 112l24-5" stroke="#121712" strokeWidth="1.8" strokeLinecap="round"/>
    <rect x="159.5" y="102" width="3" height="5" rx="1" fill="#121712"/>
    <path d="M150 117a11 11 0 0 1 22 0z" fill="#6e7b62"/><path d="M154 113a7.5 7.5 0 0 1 4-5" fill="none" stroke="#f6f7f2" strokeWidth="1.3" strokeLinecap="round" opacity=".6"/>
    <rect x="146" y="116.5" width="30" height="4" rx="2" fill="#121712"/>
    {/* lo stand NFC */}
    <ellipse cx="222" cy="121" rx="27" ry="1.8" fill="#d4ddc9"/>
    <rect x="198" y="114.5" width="42" height="6" rx="2" fill="#121712"/>
    <g transform="rotate(-7 216 116)">
      <rect x="198" y="60" width="36" height="57" rx="4.5" fill="#131b13"/>
      <circle cx="216" cy="84" r="10.5" fill="none" stroke="#c5f476" strokeWidth="2.2"/>
      <path d="M213 80.5a4 4 0 0 1 0 7M216.5 78a7.5 7.5 0 0 1 0 12" fill="none" stroke="#f6f7f2" strokeWidth="1.3" strokeLinecap="round"/>
      <Stars x={216} y={103} R={1.7} gap={4.2} fill="#c5f476"/>
    </g>
    <PhoneTap x={250} y={84} r={10} dx={84} dy={-30} ring={[-16, -4]}/>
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
      <span className="nfc-grid" aria-hidden="true"><i/><i/><i/></span>
      {reportDays.map(([day, value], i) => <div key={day} className={value === reportMax ? 'peak' : ''}>
        <span className="nfc-bar-value" style={{ transitionDelay: `${.6 + i * .08}s` }}>{value}</span>
        <i style={{ height: `${Math.round(value / reportMax * 110)}px`, transitionDelay: `${.2 + i * .08}s` }}/>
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
  // senza JavaScript la scena resta ferma sullo stato finale; il ciclo si arma solo dopo il montaggio
  const [armed, setArmed] = useState(false);
  useEffect(() => setArmed(true), []);
  return <div ref={ref} className={`nfc-formats ${armed ? 'is-on' : ''} ${inView ? 'is-live' : ''}`}>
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
