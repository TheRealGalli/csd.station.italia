import { useEffect, useRef, useState } from 'react';
import { Briefcase, CalendarClock, Check, FileText, FolderCheck, Gem, House, Mail, MessageCircle, Nfc, Package, PackageCheck, Pause, PhoneMissed, Play, Send, ShoppingBag, StickyNote, TrendingUp, UserCheck, UtensilsCrossed, Wrench } from 'lucide-react';
import { useInView, useReducedMotion } from './motion';
import { OttoIcon } from './OttoIcon';
import './work-story.css';

// Storia in tre tempi per ogni mondo di Video & Slide: oggi (disordine), Otto (lettura e collegamenti), pronto (decidi tu).
// Ogni mondo ha la stessa coreografia: cambiano solo le carte. Dati tutti inventati.

type Kind = 'wa' | 'mail' | 'call' | 'paper' | 'doc' | 'nfc';
type Source = { kind: Kind; who: string; text: string; time?: string; row: string; chip: string };
type Side = { icon: keyof typeof sideIcons; kicker: string; big?: string; bars?: number[]; text: string };
type World = {
  label: string; icon: typeof Gem; place: string; services: string; hub: string;
  card: { kicker: string; title: string; code: string; tag?: boolean };
  sources: Source[]; noise: [string, string]; side: [Side, Side]; decide: [string, string]; captions: [string, string, string];
};
const sideIcons = { tag: Nfc, reply: MessageCircle, chart: TrendingUp, order: PackageCheck, folder: FolderCheck, calendar: CalendarClock, stock: Package };

const worlds: World[] = [
  { label: 'Gioielleria', icon: Gem, place: 'Gioielleria Ferri', services: 'Richieste clienti · Tag NFC', hub: 'Legge, collega, prepara',
    card: { kicker: 'RIPARAZIONE', title: 'Laura Bianchi', code: 'R-0418', tag: true },
    sources: [
      { kind: 'wa', who: 'Laura Bianchi', time: '09:12', text: 'L’Omega si ferma di notte', row: 'Oggetto', chip: 'Omega Seamaster' },
      { kind: 'paper', who: 'Busta 418', text: 'Bianchi, revisione + vetro', row: 'Lavoro', chip: 'Revisione + vetro' },
      { kind: 'call', who: 'Lab. Conti', text: 'Chiamata persa · 10:40', row: 'Laboratorio', chip: 'Lab. Conti' },
      { kind: 'doc', who: 'preventivo_lab.pdf', text: 'PDF · 1 pagina', row: 'Preventivo', chip: '€ 180' },
      { kind: 'wa', who: 'Laura Bianchi', time: '11:05', text: 'Mi serve per sabato 12', row: 'Ritiro', chip: 'Sabato 12 dic' },
    ],
    noise: ['Richiamare Laura!', '+6 non letti'],
    side: [{ icon: 'tag', kicker: 'IN LABORATORIO', big: 'R-0418', text: 'Tag NFC sulla busta: si sa sempre dov’è.' }, { icon: 'reply', kicker: 'RISPOSTA PRONTA', text: 'Ciao Laura, revisione e vetro € 180. Pronto sabato 12.' }],
    decide: ['Invia il preventivo', 'Modifica'],
    captions: ['Messaggi, buste e chiamate: tutto sparso.', 'Otto legge ogni pezzo e lo collega.', 'Scheda pronta. Il preventivo lo mandi tu.'] },
  { label: 'Ristorante', icon: UtensilsCrossed, place: 'Trattoria Il Pozzo', services: 'Prenotazioni · Previsione coperti', hub: 'Mette in fila e fa i conti',
    card: { kicker: 'SABATO 5 DICEMBRE', title: 'Serata in sala', code: '56 coperti in agenda' },
    sources: [
      { kind: 'wa', who: 'Marco Rossi', time: '18:22', text: 'Sabato in 8 alle 21?', row: 'Prenotazione', chip: 'Rossi · 8 · 21:00' },
      { kind: 'call', who: 'Sig.ra Neri', text: 'Chiamata persa · 19:03', row: 'Prenotazione', chip: 'Neri · 2 · 20:30' },
      { kind: 'paper', who: 'Agenda sabato', text: '46 coperti, a penna', row: 'Già in agenda', chip: '46 coperti' },
      { kind: 'paper', who: 'Foglio scorte', text: 'mozzarella? 2 kg forse', row: 'Mozzarella', chip: '2 kg in frigo' },
      { kind: 'mail', who: 'Caseificio Lupo', text: 'Ordini entro giovedì', row: 'Ordine', chip: 'Entro giovedì' },
    ],
    noise: ['Chi ha preso la 21?', '+11 non letti'],
    side: [{ icon: 'chart', kicker: 'PREVISIONE', big: '≈ 58', bars: [.42, .5, .46, .6, .72, 1, .84], text: 'coperti stimati per sabato' }, { icon: 'order', kicker: 'ORDINE PRONTO', text: 'Caseificio Lupo: 6 kg di mozzarella entro giovedì.' }],
    decide: ['Invia l’ordine', 'Modifica'],
    captions: ['Prenotazioni in chat, scorte su un foglio.', 'Otto mette in fila e fa i conti.', 'Coperti stimati, ordine pronto. Lo invii tu.'] },
  { label: 'Immobiliare', icon: House, place: 'Immobiliare Galilei', services: 'Documenti letti · Archivio AI', hub: 'Legge e archivia ogni file',
    card: { kicker: 'PRATICA DI VENDITA', title: 'Via Cavour 14', code: '4 documenti su 5' },
    sources: [
      { kind: 'doc', who: 'visura_cavour14.pdf', text: 'PDF · 3 pagine', row: 'Visura', chip: 'Aggiornata' },
      { kind: 'doc', who: 'APE_scansione.jpg', text: 'Foto storta · 1 pagina', row: 'Classe energ.', chip: 'Classe D' },
      { kind: 'paper', who: 'Sopralluogo', text: '92 mq, 3° piano, no ascens.', row: 'Superficie', chip: '92 mq · 3° piano' },
      { kind: 'mail', who: 'Ufficio mutui', text: 'Perizia fissata il 18', row: 'Perizia', chip: 'Venerdì 18 dic' },
      { kind: 'wa', who: 'Notaio Ferri', time: '16:40', text: 'Manca la planimetria', row: 'Manca', chip: 'Planimetria' },
    ],
    noise: ['Dov’è la visura??', '+4 allegati'],
    side: [{ icon: 'folder', kicker: 'ARCHIVIATA', big: '4 file', text: 'Pratiche › Via Cavour 14, nomi in ordine.' }, { icon: 'reply', kicker: 'RICHIESTA PRONTA', text: 'Al proprietario: serve la planimetria entro il 15.' }],
    decide: ['Invia la richiesta', 'Modifica'],
    captions: ['Una pratica sparsa tra mail, PDF e appunti.', 'Otto legge ogni documento e lo archivia.', 'Pratica in ordine, manca un foglio. Chiedi tu.'] },
  { label: 'Negozio', icon: ShoppingBag, place: 'Negozio Lia', services: 'Inventario con tag NFC · Richieste', hub: 'Il tag dice cosa, Otto il resto',
    card: { kicker: 'ARTICOLO', title: 'Maglione lana blu, M', code: 'MG-207', tag: true },
    sources: [
      { kind: 'wa', who: 'Giulia', time: '10:15', text: 'Avete il maglione blu in M?', row: 'Richiesta', chip: 'Giulia · taglia M' },
      { kind: 'nfc', who: 'Tag MG-207', text: 'Letto con il telefono', row: 'Articolo', chip: 'MG-207 · blu' },
      { kind: 'paper', who: 'Quaderno magazzino', text: 'blu M: 2? o 1?', row: 'In negozio', chip: '1 pezzo' },
      { kind: 'mail', who: 'Lanificio Sud', text: 'Riassortimento lunedì', row: 'Arrivo', chip: 'Lunedì 7 dic' },
      { kind: 'call', who: 'Giulia', text: 'Chiamata persa · 12:30', row: 'Tenuto per', chip: 'Giulia, fino a sab' },
    ],
    noise: ['Contare i blu!', '+8 non letti'],
    side: [{ icon: 'stock', kicker: 'SCORTA AGGIORNATA', big: '2 → 1', text: 'Il tag dice quale articolo. Il conto torna.' }, { icon: 'reply', kicker: 'RISPOSTA PRONTA', text: 'Ciao Giulia, l’ultima M è tua fino a sabato.' }],
    decide: ['Rispondi a Giulia', 'Modifica'],
    captions: ['Chi chiede cosa? E quanti ne restano?', 'Il tag riconosce l’articolo, Otto il resto.', 'Scorta giusta, risposta pronta. Rispondi tu.'] },
  { label: 'Officina', icon: Wrench, place: 'Officina Mele', services: 'Scadenze · Richieste clienti', hub: 'Incrocia libretto e agenda',
    card: { kicker: 'SCHEDA AUTO', title: 'Paolo Riva', code: 'Panda · GH 482 LM' },
    sources: [
      { kind: 'wa', who: 'Paolo Riva', time: '08:10', text: 'La Panda fischia quando freno', row: 'Auto', chip: 'Panda GH 482 LM' },
      { kind: 'paper', who: 'Libretto tagliandi', text: 'ultimo: 58.200 km', row: 'Lavoro', chip: 'Tagliando + freni' },
      { kind: 'call', who: 'Ricambi Sud', text: 'Chiamata persa · 09:20', row: 'Ricambi', chip: 'Pastiglie: mer 2' },
      { kind: 'doc', who: 'scadenze_2027.xlsx', text: 'Foglio · 214 righe', row: 'Revisione', chip: 'Gennaio 2027' },
      { kind: 'wa', who: 'Paolo Riva', time: '09:45', text: 'Posso lasciarla giovedì?', row: 'Ingresso', chip: 'Gio 3 dic, 8:30' },
    ],
    noise: ['Panda di chi??', '+5 non letti'],
    side: [{ icon: 'calendar', kicker: 'SCADENZA SEGNATA', big: 'Gen 2027', text: 'Revisione: avviso al cliente un mese prima.' }, { icon: 'reply', kicker: 'RISPOSTA PRONTA', text: 'Ciao Paolo, giovedì alle 8:30 va bene.' }],
    decide: ['Conferma a Paolo', 'Modifica'],
    captions: ['Auto, ricambi e scadenze: tutto a memoria.', 'Otto incrocia libretto, ricambi e agenda.', 'Appuntamento e scadenza pronti. Confermi tu.'] },
  { label: 'Studio', icon: Briefcase, place: 'Studio Bellini', services: 'Archivio AI · Ricerca nei documenti', hub: '«Quando scade l’affitto di Via Dante?»',
    card: { kicker: 'RISPOSTA CON FONTE', title: 'Scade il 30 giu 2027', code: 'Locazione · Via Dante 8' },
    sources: [
      { kind: 'doc', who: 'scan0042.pdf', text: 'Scansione · 6 pagine', row: 'Fonte', chip: 'scan0042, pag. 3' },
      { kind: 'doc', who: 'contratto_DEF_2.pdf', text: 'PDF · 12 pagine', row: 'Firmato', chip: '1 luglio 2019' },
      { kind: 'mail', who: 'Sig. Conti', text: 'Rinnovo dell’affitto?', row: 'Immobile', chip: 'Via Dante 8' },
      { kind: 'paper', who: 'Faldone 2019', text: 'locaz. 4+4 ?', row: 'Durata', chip: '4 + 4 anni' },
      { kind: 'doc', who: 'verbale_marzo.docx', text: 'Word · 2 pagine', row: 'Disdetta', chip: '6 mesi prima' },
    ],
    noise: ['Cercare il contratto!', '+312 file'],
    side: [{ icon: 'calendar', kicker: 'PROMEMORIA', big: '31 dic', text: 'Ultimo giorno utile per la disdetta.' }, { icon: 'folder', kicker: 'ARCHIVIATO', text: 'Contratti › Via Dante 8, con le pagine citate.' }],
    decide: ['Segna in agenda', 'Apri la fonte'],
    captions: ['Il contratto c’è. Ma in quale cartella?', 'Fai una domanda: Otto cerca nei documenti.', 'Risposta con la fonte. Verifichi tu.'] },
];

const beats = ['OGGI', 'CON OTTO', 'DECIDI TU'];
const durations = [4.4, 4.8, 6.6]; // secondi di ogni tempo

// Posizioni: x in percentuale della scena (cqw) più un eventuale scarto in px, y in px (scena alta 420 px).
type P = -1 | 0 | 1 | 2;
type Pose = { x: number; dx?: number; y: number; r?: number; s?: number; o: number; d?: number; od?: number };
const MESS: [number, number, number][] = [[4, 40, -5], [34, 18, 3], [66, 62, -3], [8, 232, 4], [40, 168, -2]];
const NOISE: [number, number, number][] = [[69, 252, 6], [29, 316, -4]];
const ARRIVE = [.1, .45, 1.1, 1.45, 2.1], NOISE_ARRIVE = [.8, 1.8];
const chipAt = (i: number) => .85 + i * .38; // in sincrono con la linea di lettura
const rowAt = (i: number) => 1.05 + i * .12;

function srcPose(i: number, p: P): Pose {
  const [x, y, r] = MESS[i];
  if (p === -1) return { x, y: y + 70, r, s: .94, o: 0 };
  if (p === 0) return { x, y, r, o: 1, d: ARRIVE[i] };
  if (p === 1) return { x: 2, y: 30 + 70 * i, o: 1, d: i * .07 };
  return { x: 2, y: 34 + 48 * i, s: .6, o: .8, d: i * .05 };
}
function noisePose(k: number, p: P): Pose {
  const [x, y, r] = NOISE[k];
  if (p === -1) return { x, y: y + 70, r, s: .94, o: 0 };
  if (p === 0) return { x, y, r, o: 1, d: NOISE_ARRIVE[k] };
  return { x, y: y + 24, r, o: 0 };
}
function chipPose(i: number, p: P): Pose {
  if (p === 2) return { x: 50, dx: -62, y: 115 + 40 * i, s: .92, o: 0, d: .55 + i * .12, od: rowAt(i) };
  return { x: 2, dx: 236, y: 43 + 70 * i, s: p === 1 ? 1 : .5, o: p === 1 ? 1 : 0, d: p === 1 ? chipAt(i) : 0 };
}
const hubPose = (p: P): Pose => p === 2 ? { x: 50, dx: 58, y: 44, s: .4, o: 1, d: .15 } : { x: 70, dx: -60, y: 129, s: p === 1 ? 1 : .8, o: p === 1 ? 1 : 0, d: p === 1 ? .2 : 0 };
const cardPose = (p: P): Pose => p === 2 ? { x: 50, dx: -170, y: 30, o: 1, d: .3 } : { x: 50, dx: -170, y: 54, s: .97, o: 0 };
const sidePose = (j: number, p: P): Pose => p === 2 ? { x: 100, dx: -186, y: j ? 180 : 30, o: 1, d: 1.6 + j * .2 } : { x: 100, dx: -156, y: j ? 180 : 30, o: 0 };
const decidePose = (p: P): Pose => p === 2 ? { x: 50, dx: -170, y: 334, o: 1, d: 2.2 } : { x: 50, dx: -170, y: 356, o: 0 };

const st = (p: Pose): React.CSSProperties => ({
  transform: `translate(calc(${p.x}cqw + ${p.dx ?? 0}px), ${p.y}px) rotate(${p.r ?? 0}deg) scale(${p.s ?? 1})`,
  opacity: p.o, transitionDelay: `${p.d ?? 0}s, ${p.od ?? p.d ?? 0}s`,
});

const srcIcons = { mail: Mail, call: PhoneMissed, paper: StickyNote, doc: FileText, nfc: Nfc };
function SourceCard({ s, i }: { s: Source; i: number }) {
  const Icon = s.kind === 'wa' ? null : srcIcons[s.kind];
  return <div className={`ws-src k-${s.kind}`}>
    <span className="ws-src-ic">{Icon ? <Icon size={15}/> : s.who[0]}</span>
    <span className="ws-src-tx"><b>{s.who}{s.time && <small>{s.time}</small>}</b><span>{s.text}</span></span>
    <i className="ws-ok" style={{ transitionDelay: `${chipAt(i)}s` }}><Check size={11} strokeWidth={3}/></i>
  </div>;
}
function SideTile({ t }: { t: Side }) {
  const Icon = sideIcons[t.icon];
  return <div className="ws-side">
    <span className="ws-side-k"><Icon size={13}/>{t.kicker}</span>
    {t.big && <b className="ws-side-big">{t.big}</b>}
    {t.bars && <span className="ws-bars">{t.bars.map((h, k) => <i key={k} style={{ transform: `scaleY(${h})` }}/>)}</span>}
    <span className="ws-side-t">{t.text}</span>
  </div>;
}

export default function WorkStory() {
  const [w, setW] = useState(0);
  // Reso dal server: il risultato del primo mondo, fermo e leggibile.
  const [pose, setPose] = useState<P>(2);
  const [started, setStarted] = useState(false), [fading, setFading] = useState(false), [instant, setInstant] = useState(false), [cycle, setCycle] = useState(0);
  const [userPaused, setUserPaused] = useState(false), [hover, setHover] = useState(false), [kbd, setKbd] = useState(false);
  const [rootRef, inView] = useInView<HTMLDivElement>({ once: false, threshold: .35 });
  const reduced = useReducedMotion();
  const timeouts = useRef<number[]>([]), frames = useRef<number[]>([]), primed = useRef(false);
  const world = worlds[w];

  const clear = () => { timeouts.current.forEach(clearTimeout); frames.current.forEach(cancelAnimationFrame); timeouts.current = []; frames.current = []; };
  const later = (fn: () => void, ms: number) => { timeouts.current.push(window.setTimeout(fn, ms)); };
  // due frame: il browser deve disegnare la posizione di partenza prima che parta la transizione
  const nextFrames = (fn: () => void) => { frames.current.push(requestAnimationFrame(() => frames.current.push(requestAnimationFrame(fn)))); };
  const begin = () => nextFrames(() => { setInstant(false); setPose(0); setCycle(c => c + 1); });
  function play(nextWorld?: number) {
    clear(); setStarted(true); setFading(true);
    later(() => { if (nextWorld !== undefined) setW(nextWorld); setInstant(true); setPose(-1); setFading(false); begin(); }, 420);
  }
  function choose(i: number) {
    if (i === w && started) return;
    if (reduced) { setW(i); setPose(2); return; }
    play(i);
  }
  function jump(i: number) {
    clear(); setFading(false); setInstant(false); setPose(i as P); setCycle(c => c + 1);
    if (!reduced) setStarted(true);
  }
  function onBarEnd(e: React.AnimationEvent) {
    if (e.animationName !== 'ws-fill') return;
    if (pose === 2) play(); else if (pose >= 0) setPose((pose + 1) as P);
  }

  // Sezione ancora fuori schermo: si prepara in silenzio, così entra già dall'inizio.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = rootRef.current?.getBoundingClientRect();
    if (r && (r.top > window.innerHeight || r.bottom < 0)) { primed.current = true; setInstant(true); setPose(-1); }
    return clear;
  }, []);
  useEffect(() => {
    if (!inView || started || reduced) return;
    if (primed.current) { setStarted(true); begin(); } else play();
  }, [inView, started, reduced]);
  useEffect(() => { if (reduced) { clear(); setStarted(false); setFading(false); setInstant(false); setPose(2); } }, [reduced]);

  const shown = Math.max(pose, 0);
  const running = started && inView && !userPaused && !hover && !kbd && !reduced && !fading && pose >= 0;
  const cls = ['ws', `pose-${pose}`, running ? '' : 'is-paused', started && !reduced ? '' : 'is-idle', reduced ? 'is-static' : '', fading ? 'is-fading' : '', instant ? 'is-instant' : ''].filter(Boolean).join(' ');
  const WorldIcon = world.icon;

  return <div ref={rootRef} className={cls}>
    <div className="ws-worlds" role="group" aria-label="Scegli un settore">
      {worlds.map((x, i) => { const Icon = x.icon; return <button key={x.label} type="button" aria-pressed={i === w} className={i === w ? 'on' : ''} onClick={() => choose(i)}><Icon size={16}/>{x.label}</button>; })}
    </div>
    <div className="ws-stage">
      <div className="ws-head">
        <span className="ws-head-name"><WorldIcon size={15}/><b>{world.place}</b><small>{world.services}</small></span>
        <span className="ws-head-right">
          {started && !running && !fading && pose >= 0 && <span className="ws-paused">IN PAUSA</span>}
          <span className="ws-sim">ESEMPIO SIMULATO</span>
          {/* solo il simbolo, sempre della stessa misura: si accende quando la storia è ferma, anche per il passaggio del mouse */}
          {!reduced && <button type="button" className={`ws-pause ${started && !running && !fading && pose >= 0 ? 'is-on' : ''}`} aria-pressed={userPaused} aria-label={userPaused ? 'Riprendi' : 'Pausa'} title={userPaused ? 'Riprendi' : 'Pausa'} onClick={() => setUserPaused(v => !v)}>{userPaused ? <Play size={14}/> : <Pause size={14}/>}</button>}
        </span>
      </div>
      <div className="ws-scene" role="img" aria-label={`${world.place}, esempio simulato. ${world.captions.join(' ')}`}
        onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true); }} onPointerLeave={() => setHover(false)}>
        <div className="ws-canvas" aria-hidden="true">
          {world.noise.map((t, k) => <div key={`n${k}`} className="ws-it" style={st(noisePose(k, pose))}><div className={`ws-noise ${k ? 'n-badge' : 'n-sticky'}`}>{k ? <i/> : null}{t}</div></div>)}
          {world.sources.map((s, i) => <div key={`s${i}`} className="ws-it" style={st(srcPose(i, pose))}><SourceCard s={s} i={i}/></div>)}
          {world.sources.map((s, i) => <div key={`c${i}`} className="ws-it" style={st(chipPose(i, pose))}><span className="ws-chip">{s.chip}</span></div>)}
          <span className="ws-scan"/><span className="ws-bracket"/><span className="ws-link"/>
          <div className="ws-it" style={st(cardPose(pose))}>
            <div className="ws-card">
              <div className="ws-card-head"><small>{world.card.kicker}</small><b>{world.card.title}</b><span className="ws-code">{world.card.tag && <Nfc size={11}/>}{world.card.code}</span></div>
              {world.sources.map((s, i) => <div className="ws-row" key={i}><span>{s.row}</span><b style={{ transitionDelay: `${rowAt(i)}s` }}>{s.chip}</b></div>)}
            </div>
          </div>
          {world.side.map((t, j) => <div key={`t${j}`} className="ws-it" style={st(sidePose(j, pose))}><SideTile t={t}/></div>)}
          <div className="ws-it" style={st(decidePose(pose))}>
            <div className="ws-decide"><span className="ws-decide-k"><UserCheck size={15}/>DECIDI TU</span><span className="ws-btn ghost">{world.decide[1]}</span><span className="ws-btn"><Send size={13}/>{world.decide[0]}</span></div>
          </div>
          <div className="ws-it ws-hub-it" style={st(hubPose(pose))}>
            <div className="ws-hub"><span className="ws-disc"><span className="ws-ripple"/><OttoIcon mood={pose === 2 ? 'happy' : pose === 1 ? 'read' : 'awake'} size={50}/></span><span className="ws-hub-label">{world.hub}</span></div>
          </div>
        </div>
      </div>
      <div className="ws-beats" role="group" aria-label="I tre tempi dell’esempio"
        onFocus={e => { try { if ((e.target as HTMLElement).matches(':focus-visible')) setKbd(true); } catch { /* browser vecchio */ } }}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setKbd(false); }}>
        {beats.map((b, i) => <button key={b} type="button" aria-pressed={i === shown} className={`ws-beat ${i === shown ? 'cur' : i < shown ? 'past' : ''}`} onClick={() => jump(i)}>
          <span className="ws-bar"><i key={`${w}-${pose}-${cycle}`} style={{ animationDuration: `${durations[i]}s` }} onAnimationEnd={i === shown ? onBarEnd : undefined}/></span>
          <span className="ws-beat-n">{`0${i + 1}`} · {b}</span>
          <span className="ws-beat-t">{world.captions[i]}</span>
        </button>)}
      </div>
    </div>
    <span className="ws-note">Nomi, messaggi e numeri inventati. Nell’esempio nulla parte da solo.</span>
  </div>;
}
