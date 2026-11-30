import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarClock, Check, FileText, FolderCheck, Layers, ListChecks, Mail, MessageCircle, Nfc, Package, PackageCheck, Pause, PhoneMissed, Play, Send, StickyNote, TrendingUp, UserCheck, Wallet } from 'lucide-react';
import { useInView, useReducedMotion } from './motion';
import { OttoIcon } from './OttoIcon';
import { worlds, type Kind, type OutIcon, type Source } from './workStoryData';
import './work-story.css';

// Storia in tre tempi per ogni attività della pagina Siti web. La regia è una sola per tutte, cambiano le carte:
// 01 OGGI      i pezzi del lavoro sono sparsi in mezzo al resto;
// 02 CON OTTO  i pezzi si mettono in colonna, Otto li legge uno alla volta: da ognuno esce un dato che passa
//              da Otto e va a scrivere la sua riga della scheda;
// 03 DECIDI TU la scheda completa scorre a sinistra sopra i pezzi, e da lei escono il risultato e la cosa pronta,
//              ferma finché non decide la persona. Sopra ogni uscita il nome del sistema del catalogo da cui nasce.
// Si muovono solo transform e opacity. I dati stanno in workStoryData.ts.

const outIcons: Record<OutIcon, typeof Nfc> = { tag: Nfc, reply: MessageCircle, chart: TrendingUp, order: PackageCheck, folder: FolderCheck, calendar: CalendarClock, stock: Package, list: ListChecks, pay: Wallet };
const srcIcons: Record<Kind, typeof Nfc> = { wa: MessageCircle, mail: Mail, call: PhoneMissed, paper: StickyNote, doc: FileText, nfc: Nfc };
// «Ristorante o bar» → «ristorante o bar», ma «B&B o hotel» resta com'è.
const lowerFirst = (t: string) => /^\p{Lu}\p{Ll}/u.test(t) ? t[0].toLowerCase() + t.slice(1) : t;

const beats = ['OGGI', 'CON OTTO', 'DECIDI TU'];
const durations = [4.6, 7, 7.4]; // secondi di ogni tempo

// Geometria. La composizione è larga --ws-w (al massimo 840 px) e sta al centro della scena, alta 420 px.
// Ogni posizione è: frazione f della larghezza (0 = bordo sinistro, 1 = destro) più uno scarto x in px; y in px.
const SRC_Y = (i: number) => 44 + 68 * i;          // colonna dei pezzi: carte alte 56, centro a 72 + 68i
const CARD_Y = 58, HEAD = 76, ROW = 38;            // scheda 300 × 300: testa 76, cinque righe da 38, piede 34
const OTTO_X = -76, OTTO_Y = 160;                  // disco di 72 al centro del vuoto fra pezzi (220) e scheda (300); centro a y 196
const OUT_X = 320, PANEL_Y = 186, TAG = 22;        // uscite a destra della scheda; l'etichetta del sistema occupa 22 px
const READ_AT = (i: number) => 1 + .8 * i;         // quando Otto legge il pezzo i; il volo del dato dura 1,5 s (vedi CSS)

type P = -1 | 0 | 1 | 2;
type Pose = { f?: number; x?: number; y: number; r?: number; s?: number; o: number; d?: number; od?: number };
// [frazione, y, rotazione]: i pezzi veri; [frazione, y, rotazione, larghezza]: il resto
const MESS: [number, number, number][] = [[0, 44, -5], [.5, 24, 3], [.985, 84, -4], [.14, 232, 6], [.66, 268, -3]];
const GHOST: [number, number, number][] = [[.27, 92, 9], [.83, 160, -8], [0, 150, -3], [.4, 326, 4], [.92, 338, -6]];
const NOISE: [number, number, number, number][] = [[.37, 146, -6, 150], [.98, 222, 5, 132]];
const ARRIVE = [.3, .6, 1.15, 1.5, 2.05], NOISE_ARRIVE = [.9, 1.8];
const at = (f: number, w: number) => ({ f, x: -Math.round(f * w) });

function srcPose(i: number, p: P): Pose {
  const [f, y, r] = MESS[i];
  if (p === -1) return { ...at(f, 220), y: y + 60, r, s: .94, o: 0 };
  if (p === 0) return { ...at(f, 220), y, r, o: 1, d: ARRIVE[i] };
  if (p === 1) return { y: SRC_Y(i), o: 1, d: i * .06 };
  return { x: 40, y: 92 + 44 * i, s: .9, o: 0, d: .05, od: .3 }; // sotto la scheda che arriva
}
function ghostPose(g: number, p: P): Pose {
  const [f, y, r] = GHOST[g];
  if (p === -1) return { ...at(f, 180), y: y + 60, r, s: .94, o: 0 };
  if (p === 0) return { ...at(f, 180), y, r, o: 1, d: g * .09 };
  return { ...at(f, 180), y: y + 28, r, o: 0 };
}
function noisePose(k: number, p: P): Pose {
  const [f, y, r, w] = NOISE[k];
  if (p === -1) return { ...at(f, w), y: y + 60, r, s: .94, o: 0 };
  if (p === 0) return { ...at(f, w), y, r, o: 1, d: NOISE_ARRIVE[k] };
  return { ...at(f, w), y: y + 28, r, o: 0 };
}
const cardPose = (p: P): Pose => p === 2 ? { y: CARD_Y, o: 1 } : p === 1 ? { f: 1, x: -300, y: CARD_Y, o: 1, d: .2 } : { f: 1, x: -260, y: CARD_Y, o: 0 };
const outPose = (y: number, d: number, p: P): Pose => p === 2 ? { x: OUT_X, y, o: 1, d } : { x: OUT_X - 70, y, o: 0 };
// Otto: al centro mentre legge, poi nel posto vuoto accanto alla cosa che ha preparato
const ottoPose = (p: P, two: boolean): Pose => p === 2 ? { x: OUT_X + 22, y: PANEL_Y + (two ? TAG : 0) + 22, s: 34 / 72, o: 1, d: .75 }
  : p === 1 ? { f: .5, x: OTTO_X, y: OTTO_Y, o: 1, d: .15 } : { f: .5, x: OTTO_X, y: OTTO_Y + 14, s: .8, o: 0 };

const st = (p: Pose): React.CSSProperties => ({
  transform: `translate(calc(50cqw + var(--ws-w) * ${((p.f ?? 0) - .5).toFixed(3)} + ${p.x ?? 0}px), ${p.y}px) rotate(${p.r ?? 0}deg) scale(${p.s ?? 1})`,
  opacity: p.o, transitionDelay: `${p.d ?? 0}s, ${p.od ?? p.d ?? 0}s`,
});
const vars = (v: Record<string, string>) => v as React.CSSProperties;

function SourceCard({ s }: { s: Source }) {
  const Icon = srcIcons[s.kind];
  return <div className={`ws-src k-${s.kind}`}>
    <span className="ws-src-ic">{s.kind === 'wa' ? s.who[0] : <Icon size={15}/>}</span>
    <span className="ws-src-tx"><b>{s.who}{s.time && <small>{s.time}</small>}</b><span>{s.text}</span></span>
    <i className="ws-ok"><Check size={11} strokeWidth={3}/></i>
  </div>;
}
function SystemTag({ title }: { title?: string }) {
  return <span className="ws-tag">{title && <><Layers size={12}/><small>SISTEMA</small><span>{title}</span></>}</span>;
}

// Si può guidare da fuori: con activityKey la storia mostrata è quella dell'attività con quella chiave (se cambia,
// succede lo stesso passaggio di un clic sul settore); a ogni scelta della persona si chiama onActivity(key).
// Senza proprietà tiene lo stato da sé.
const indexOfKey = (key?: string) => key === undefined ? -1 : worlds.findIndex(x => x.key === key);

export default function WorkStory({ activityKey, onActivity }: { activityKey?: string; onActivity?: (key: string) => void }) {
  const [w, setW] = useState(() => Math.max(0, indexOfKey(activityKey)));
  // Reso dal server: il terzo tempo del primo mondo, fermo e leggibile.
  const [pose, setPose] = useState<P>(2);
  const [started, setStarted] = useState(false), [fading, setFading] = useState(false), [instant, setInstant] = useState(false), [cycle, setCycle] = useState(0);
  const [userPaused, setUserPaused] = useState(false), [hover, setHover] = useState(false), [kbd, setKbd] = useState(false);
  const [rootRef, inView] = useInView<HTMLDivElement>({ once: false, threshold: .35 });
  const reduced = useReducedMotion();
  const timeouts = useRef<number[]>([]), frames = useRef<number[]>([]), primed = useRef(false);
  // il mondo verso cui si sta andando: durante il passaggio è già quello nuovo, mentre w è ancora quello in scena
  const target = useRef(w), [sel, setSel] = useState(w);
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
  function go(i: number) {
    if (i === target.current) return;
    target.current = i; setSel(i);
    if (reduced) { setW(i); setPose(2); return; }
    // fuori schermo: si cambia in silenzio, la storia nuova aspetta dall'inizio
    if (!inView) { clear(); setFading(false); setW(i); if (started) { setInstant(true); setPose(-1); begin(); } return; }
    play(i);
  }
  function choose(i: number) {
    onActivity?.(worlds[i].key);
    if (activityKey === undefined) go(i);
  }
  function jump(i: number) {
    clear(); setFading(false); setInstant(false); setW(target.current); setPose(i as P); setCycle(c => c + 1);
    if (!reduced) setStarted(true);
  }
  function onBarEnd(e: React.AnimationEvent) {
    if (e.animationName !== 'ws-fill') return;
    if (pose === 2) play(); else if (pose >= 0) setPose((pose + 1) as P);
  }

  useEffect(() => { const i = indexOfKey(activityKey); if (i >= 0) go(i); }, [activityKey]);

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
  const WorldIcon = world.icon, ResultIcon = outIcons[world.result.icon], ReadyIcon = outIcons[world.ready.icon], two = !!world.systems[1];

  return <div ref={rootRef} className={cls}>
    <div className="ws-worlds" role="group" aria-label="Scegli un settore">
      {worlds.map((x, i) => { const Icon = x.icon, on = activityKey !== undefined && indexOfKey(activityKey) >= 0 ? x.key === activityKey : i === sel; return <button key={x.key} type="button" aria-pressed={on} className={on ? 'on' : ''} onClick={() => choose(i)}><Icon size={13}/>{x.label}</button>; })}
    </div>
    <div className="ws-stage">
      <div className="ws-head">
        <span className="ws-head-name"><WorldIcon size={15}/><b>{world.place}</b></span>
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
          {GHOST.map((_, g) => <div key={`g${g}`} className="ws-it" style={st(ghostPose(g, pose))}><div className="ws-ghost"><i/><i/></div></div>)}
          {world.sources.map((s, i) => <div key={`s${i}`} className="ws-it" style={{ ...st(srcPose(i, pose)), ...vars({ '--d': `${READ_AT(i)}s` }) }}><SourceCard s={s}/></div>)}
          {world.noise.map((t, k) => <div key={`n${k}`} className="ws-it" style={st(noisePose(k, pose))}><div className={`ws-noise ${k ? 'n-badge' : 'n-sticky'}`}>{k ? <i/> : null}{t}</div></div>)}
          <div className="ws-it" style={st(outPose(CARD_Y, .5, pose))}>
            <div className="ws-out">
              <SystemTag title={world.systems[0]}/>
              <div className="ws-result"><span className="ws-k"><ResultIcon size={13}/>{world.result.kicker}</span><div className="ws-result-b"><b>{world.result.big}</b><span>{world.result.text}</span></div></div>
            </div>
          </div>
          <div className="ws-it" style={st(outPose(PANEL_Y, .75, pose))}>
            <div className={`ws-out ${two ? '' : 'is-solo'}`}>
              {two && <SystemTag title={world.systems[1]}/>}
              <div className="ws-panel">
                <div className="ws-ready"><i className="ws-slot"/><div><span className="ws-k"><ReadyIcon size={13}/>{world.ready.kicker}<em>IN ATTESA DI TE</em></span><p>{world.ready.text}</p></div></div>
                <div className="ws-decide"><span className="ws-decide-k"><UserCheck size={15}/>DECIDI TU</span><span className="ws-btn ghost">{world.decide[1]}</span><span className="ws-btn go">{world.ready.icon === 'calendar' ? <Check size={14} strokeWidth={2.6}/> : <Send size={13}/>}{world.decide[0]}</span></div>
              </div>
            </div>
          </div>
          <div className="ws-it ws-card-it" style={st(cardPose(pose))}>
            <div className="ws-card">
              <div className="ws-card-head"><small>{world.card.kicker}</small><b>{world.card.title}</b><span className="ws-code">{world.card.tag && <Nfc size={11}/>}{world.card.code}</span></div>
              {world.sources.map((s, i) => <div className="ws-row" key={i} style={vars({ '--d': `${READ_AT(i)}s` })}><span>{s.row}</span><i/></div>)}
              <div className="ws-card-foot"><small>LETTI</small>{world.sources.map((s, i) => { const Icon = srcIcons[s.kind]; return <i key={i} className="ws-foot-ic" style={vars({ '--d': `${READ_AT(i)}s` })}><Icon size={10}/></i>; })}<span>{world.sources.length} pezzi, una scheda</span></div>
              {world.sources.map((s, i) => <span key={`c${i}`} className="ws-chip" style={{ top: HEAD + 6 + ROW * i, ...vars({ '--d': `${READ_AT(i)}s`, '--fy': `${SRC_Y(i) + 28 - (CARD_Y + HEAD + ROW / 2 + ROW * i)}px`, '--hy': `${OTTO_Y + 36 - (CARD_Y + HEAD + ROW / 2 + ROW * i)}px` }) }}>{s.chip}</span>)}
            </div>
          </div>
          <div className="ws-it ws-otto-it" style={st(ottoPose(pose, two))}>
            <div className="ws-otto"><span className="ws-disc"><span className="ws-ripple"/><OttoIcon mood={pose === 2 ? 'happy' : pose === 1 ? 'read' : 'awake'} size={36}/></span><span className="ws-hub-label">{world.hub}</span></div>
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
    <div className="ws-foot">
      <span className="ws-note">Nomi, messaggi e numeri inventati. Nell’esempio nulla parte da solo.</span>
      <a className="ws-more" href={`/sito-social/?attivita=${world.key}#lista`}>Per {lowerFirst(world.label)}: i sistemi che agganciamo al sito<ArrowRight size={13}/></a>
    </div>
  </div>;
}
