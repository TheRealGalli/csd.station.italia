import { useState } from 'react';
import { Activity, ArrowUpRight, Check } from 'lucide-react';
import { CountUp } from './motion';
import { activities } from './siteCatalog';
import './time-value.css';

// "Il tempo ha un valore": chi guarda sceglie la sua attività (le stesse 18 della pagina Siti web), spunta i lavori
// che vorrebbe togliersi e vede quante ore e quanti euro di lavoro si liberano. È una stima dichiarata, non una promessa.
// I lavori sono quelli che ogni sistema del catalogo toglie (campo «noMore»): calcolatore e offerta dicono la stessa cosa.
// I MINUTI E IL COSTO ORARIO SONO STIME scritte da Claude il 30/11/2026, non dati di una fonte: Carlo li rilegge e li corregge qui.
// Chi guarda può solo spuntare o togliere la spunta (scelta di Carlo): i minuti li diciamo noi e restano a vista;
// il costo orario invece non si mostra (scelta di Carlo): è quanto costa un'ora a chi assume, non la paga netta.
const DAYS = 22;      // giorni lavorativi in un mese
const SHARE = 0.7;    // parte del tempo che si conta come liberata: controlli e decisioni restano alla persona

// minuti al giorno a persona per ciascuno dei cinque lavori (nell'ordine dei sistemi del catalogo) e costo di un'ora
// per il datore in una piccola attività di quel tipo (paga lorda, contributi, tredicesima, TFR, ferie): stime prudenti.
// Riferimento: Istat, costo medio di un'ora lavorata in Italia 29,4 € (2020, imprese con almeno 10 dipendenti);
// le piccole attività di questi settori stanno sotto la media.
const estimates: Record<string, { minutes: number[]; hourCost: number }> = {
  gioielleria: { minutes: [20, 20, 30, 10, 15], hourCost: 21 },
  ristorante: { minutes: [15, 40, 30, 20, 10], hourCost: 18 },
  negozio: { minutes: [20, 30, 25, 10, 10], hourCost: 20 },
  bellezza: { minutes: [35, 20, 10, 15, 10], hourCost: 17 },
  medico: { minutes: [25, 30, 25, 15, 10], hourCost: 20 },
  professionale: { minutes: [35, 25, 40, 25, 20], hourCost: 23 },
  ricettiva: { minutes: [30, 25, 20, 10, 20], hourCost: 18 },
  immobiliare: { minutes: [35, 25, 15, 20, 15], hourCost: 21 },
  architetto: { minutes: [20, 35, 25, 20, 10], hourCost: 23 },
  eventi: { minutes: [20, 30, 25, 10, 15], hourCost: 20 },
  officina: { minutes: [30, 25, 20, 15, 15], hourCost: 22 },
  palestra: { minutes: [25, 20, 15, 10, 20], hourCost: 18 },
  pet: { minutes: [30, 25, 20, 15, 15], hourCost: 20 },
  artigiano: { minutes: [20, 35, 20, 10, 10], hourCost: 22 },
  tatuatore: { minutes: [30, 20, 15, 15, 10], hourCost: 18 },
  cantina: { minutes: [20, 25, 15, 10, 10], hourCost: 19 },
  scuola: { minutes: [25, 25, 15, 10, 15], hourCost: 20 },
  altro: { minutes: [25, 20, 30, 10, 15], hourCost: 20 },
};
// Dove il lavoro tolto dal sistema non è di tutti i giorni (un inventario di fine anno, i conti a fine stagione),
// qui si scrive il lavoro quotidiano che gli sta dietro: il calcolatore conta minuti al giorno. Chiave: attività, posizione.
const daily: Record<string, Record<number, string>> = {
  gioielleria: { 4: 'Controllare cosa c’è in vetrina e in cassaforte' },
  negozio: { 4: 'Tenere il conto di cosa resta, taglia per taglia' },
  architetto: { 4: 'Segnare ore e acconti di ogni progetto' },
  palestra: { 2: 'Controllare chi non viene più' },
  artigiano: { 4: 'Segnare ore e bolle di ogni lavoro' },
};
const fallback = { minutes: [20, 20, 20, 15, 10], hourCost: 20 };
const sectors = activities.map(a => {
  const e = estimates[a.key] ?? fallback;
  return { key: a.key, label: a.label, icon: a.icon, hourCost: e.hourCost, tasks: a.systems.map((s, i) => ({ name: daily[a.key]?.[i] ?? s.noMore, minutes: e.minutes[i] ?? 15 })) };
});

// Con activityKey l'attività arriva da fuori (la sceglie chi guarda nella demo qui sopra) e il selettore non si ripete.
export default function TimeValue({ activityKey }: { activityKey?: string }) {
  const [ownKey, setSectorKey] = useState(sectors[0].key);
  const sectorKey = activityKey ?? ownKey;
  const sector = sectors.find(s => s.key === sectorKey) ?? sectors[0];
  const SectorIcon = sector.icon;
  // spunte e minuti si ricordano per settore: tornando indietro si ritrova ciò che si era scelto
  const [checked, setChecked] = useState<Record<string, number[]>>({});
  const [people, setPeople] = useState(2);
  const on = checked[sector.key] ?? [0, 1];
  const minutesOf = (i: number) => sector.tasks[i].minutes;
  const toggle = (i: number) => setChecked(c => ({ ...c, [sector.key]: on.includes(i) ? on.filter(k => k !== i) : [...on, i] }));
  const minutes = on.reduce((sum, i) => sum + minutesOf(i), 0);
  const hours = minutes * people * DAYS / 60 * SHARE;
  const value = Math.round(hours * sector.hourCost / 10) * 10;
  return <div className="time-calculator tv">
    <div className="calc-top"><span><Activity size={16}/> IL TEMPO HA UN VALORE</span><small>STIMA</small></div>
    {activityKey
      ? <p className="tv-for" key={sector.key}><SectorIcon size={15} aria-hidden="true"/><b>{sector.label}</b><span>l’attività che hai scelto qui sopra</span></p>
      : <div className="tv-sectors" role="group" aria-label="Il tuo settore">{sectors.map(s => { const Icon = s.icon; return <button key={s.key} type="button" aria-pressed={s.key === sector.key} onClick={() => setSectorKey(s.key)}><Icon size={14} aria-hidden="true"/>{s.label}</button>; })}</div>}
    <div className="tv-body">
      <div>
        <p className="tv-ask">Quali di questi lavori vorresti togliere dalle mani del tuo team?</p>
        <ul className="tv-tasks" key={sector.key}>{sector.tasks.map((task, i) => {
          const active = on.includes(i);
          return <li key={task.name} className={active ? 'on' : ''} style={{ '--i': i } as React.CSSProperties}>
            <button type="button" className="tv-check" aria-pressed={active} onClick={() => toggle(i)}><span><Check size={14}/></span>{task.name}</button>
            <b className="tv-min">{minutesOf(i)}<small>min</small></b>
          </li>;
        })}</ul>
        <p className="tv-hint">Minuti al giorno, a persona: una stima realistica per un’attività di questo tipo.</p>
      </div>
      <div className="tv-side">
        <div className="calc-content tv-sliders"><div>
          <label htmlFor="tv-people">Persone che fanno questi lavori <strong>{people}</strong></label><input id="tv-people" type="range" min="1" max="10" value={people} onChange={e => setPeople(Number(e.target.value))}/>
        </div></div>
        <div className="tv-result" aria-live="polite">
          <strong><CountUp value={hours} decimals={0} duration={500}/><span>ore al mese che si liberano</span></strong>
          <b className="calc-money">circa <CountUp value={value} duration={500}/> €<span>al mese, il valore di questo tempo</span></b>
        </div>
      </div>
    </div>
    <a className="tv-link" href={`/sito-social/?attivita=${sector.key}#lista`}>I sistemi che tolgono questi lavori, per {sector.label.toLowerCase()}<ArrowUpRight size={14} aria-hidden="true"/></a>
    <p className="calc-note">Stima su {DAYS} giorni lavorativi. Contiamo il {Math.round(SHARE * 100)}% del tempo, perché controlli e decisioni restano a te. Il valore usa il costo medio di un’ora di lavoro per chi assume in questo settore. Non è un risparmio garantito: quanto si recupera davvero lo misuriamo insieme, sul tuo lavoro.</p>
  </div>;
}
