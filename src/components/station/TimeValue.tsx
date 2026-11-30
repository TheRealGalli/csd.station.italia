import { useState } from 'react';
import { Activity, Check, Minus, Plus } from 'lucide-react';
import { CountUp } from './motion';
import './time-value.css';

// "Il tempo ha un valore": chi guarda sceglie il suo settore, spunta le attività che vorrebbe automatizzare
// e vede quante ore e quanti euro di lavoro si liberano. È una stima dichiarata, non una promessa.
// I MINUTI SONO STIME INDICATIVE scritte da Claude il 30/11/2026, non dati di una fonte: Carlo li rilegge,
// e chi guarda li può cambiare con + e −.
const DAYS = 22;      // giorni lavorativi in un mese
const SHARE = 0.7;    // parte del tempo che si conta come liberata: controlli e decisioni restano alla persona

type Task = { name: string; minutes: number };
const sectors: { key: string; label: string; tasks: Task[] }[] = [
  { key: 'gioielleria', label: 'Gioielleria', tasks: [
    { name: 'Rispondere a richieste e preventivi', minutes: 30 },
    { name: 'Cercare a che punto è una riparazione', minutes: 20 },
    { name: 'Tenere l’inventario dei pezzi', minutes: 20 },
    { name: 'Fissare e ricordare gli appuntamenti', minutes: 15 },
    { name: 'Preparare certificati e garanzie', minutes: 10 },
  ] },
  { key: 'ristorante', label: 'Ristorante o bar', tasks: [
    { name: 'Prendere le prenotazioni al telefono', minutes: 40 },
    { name: 'Fare gli ordini ai fornitori', minutes: 25 },
    { name: 'Rispondere a messaggi e richieste', minutes: 20 },
    { name: 'Contare scorte e sprechi', minutes: 15 },
    { name: 'Aggiornare menu e prezzi', minutes: 10 },
  ] },
  { key: 'negozio', label: 'Negozio', tasks: [
    { name: 'Rispondere a «ce l’avete?» e alle richieste', minutes: 30 },
    { name: 'Aggiornare giacenze e prezzi', minutes: 25 },
    { name: 'Preparare ordini e riordini', minutes: 20 },
    { name: 'Registrare fatture e documenti', minutes: 20 },
    { name: 'Scrivere le schede dei prodotti', minutes: 15 },
  ] },
  { key: 'immobiliare', label: 'Agenzia immobiliare', tasks: [
    { name: 'Rispondere alle richieste sugli annunci', minutes: 40 },
    { name: 'Preparare e aggiornare gli annunci', minutes: 30 },
    { name: 'Raccogliere e controllare i documenti', minutes: 30 },
    { name: 'Fissare e ricordare le visite', minutes: 20 },
    { name: 'Ritrovare un documento della pratica', minutes: 15 },
  ] },
  { key: 'officina', label: 'Officina', tasks: [
    { name: 'Fissare gli appuntamenti', minutes: 30 },
    { name: 'Preparare i preventivi', minutes: 25 },
    { name: 'Ordinare i ricambi', minutes: 20 },
    { name: 'Avvisare per tagliandi e revisioni', minutes: 15 },
    { name: 'Dire al cliente a che punto è l’auto', minutes: 15 },
  ] },
  { key: 'notaio', label: 'Studio notarile', tasks: [
    { name: 'Raccogliere i documenti dai clienti', minutes: 40 },
    { name: 'Preparare le bozze dai modelli', minutes: 40 },
    { name: 'Cercare atti e precedenti in archivio', minutes: 30 },
    { name: 'Rispondere sullo stato della pratica', minutes: 20 },
    { name: 'Tenere scadenze e adempimenti', minutes: 15 },
  ] },
  { key: 'dentista', label: 'Studio dentistico', tasks: [
    { name: 'Fissare e spostare gli appuntamenti', minutes: 45 },
    { name: 'Rispondere a telefonate e messaggi', minutes: 25 },
    { name: 'Mandare promemoria e richiami', minutes: 20 },
    { name: 'Preparare i preventivi', minutes: 20 },
    { name: 'Ordinare i materiali', minutes: 10 },
  ] },
];

export default function TimeValue() {
  const [sectorKey, setSectorKey] = useState(sectors[0].key);
  const sector = sectors.find(s => s.key === sectorKey) ?? sectors[0];
  // spunte e minuti si ricordano per settore: tornando indietro si ritrova ciò che si era scelto
  const [checked, setChecked] = useState<Record<string, number[]>>({});
  const [custom, setCustom] = useState<Record<string, number>>({});
  const [people, setPeople] = useState(2), [cost, setCost] = useState(20);
  const on = checked[sector.key] ?? [0, 1];
  const minutesOf = (i: number) => custom[`${sector.key}-${i}`] ?? sector.tasks[i].minutes;
  const toggle = (i: number) => setChecked(c => ({ ...c, [sector.key]: on.includes(i) ? on.filter(k => k !== i) : [...on, i] }));
  const nudge = (i: number, by: number) => setCustom(c => ({ ...c, [`${sector.key}-${i}`]: Math.min(120, Math.max(5, minutesOf(i) + by)) }));
  const minutes = on.reduce((sum, i) => sum + minutesOf(i), 0);
  const hours = minutes * people * DAYS / 60 * SHARE;
  const value = Math.round(hours * cost / 10) * 10;
  return <div className="time-calculator tv">
    <div className="calc-top"><span><Activity size={16}/> IL TEMPO HA UN VALORE</span><small>STIMA</small></div>
    <div className="tv-sectors" role="group" aria-label="Il tuo settore">{sectors.map(s => <button key={s.key} type="button" aria-pressed={s.key === sector.key} onClick={() => setSectorKey(s.key)}>{s.label}</button>)}</div>
    <div className="tv-body">
      <div>
        <p className="tv-ask">Quali di questi lavori vorresti togliere dalle mani del tuo team?</p>
        <ul className="tv-tasks" key={sector.key}>{sector.tasks.map((task, i) => {
          const active = on.includes(i);
          return <li key={task.name} className={active ? 'on' : ''} style={{ '--i': i } as React.CSSProperties}>
            <button type="button" className="tv-check" aria-pressed={active} onClick={() => toggle(i)}><span><Check size={14}/></span>{task.name}</button>
            <div className="tv-min" aria-label={`Minuti al giorno a persona per: ${task.name}`}>
              <button type="button" aria-label="Meno minuti" onClick={() => nudge(i, -5)} disabled={minutesOf(i) <= 5}><Minus size={12}/></button>
              <b>{minutesOf(i)}<small>min</small></b>
              <button type="button" aria-label="Più minuti" onClick={() => nudge(i, 5)} disabled={minutesOf(i) >= 120}><Plus size={12}/></button>
            </div>
          </li>;
        })}</ul>
        <p className="tv-hint">Minuti al giorno, a persona: sono stime indicative, cambiale con + e −.</p>
      </div>
      <div className="tv-side">
        <div className="calc-content tv-sliders"><div>
          <label htmlFor="tv-people">Persone che fanno questi lavori <strong>{people}</strong></label><input id="tv-people" type="range" min="1" max="10" value={people} onChange={e => setPeople(Number(e.target.value))}/>
          <label htmlFor="tv-cost">Costo di un’ora di lavoro <strong>{cost} €</strong></label><input id="tv-cost" type="range" min="10" max="50" value={cost} onChange={e => setCost(Number(e.target.value))}/>
        </div></div>
        <div className="tv-result" aria-live="polite">
          <strong><CountUp value={hours} decimals={0} duration={500}/><span>ore al mese che si liberano</span></strong>
          <b className="calc-money">circa <CountUp value={value} duration={500}/> €<span>al mese, il valore di questo tempo</span></b>
        </div>
      </div>
    </div>
    <p className="calc-note">Stima su {DAYS} giorni lavorativi. Contiamo il {Math.round(SHARE * 100)}% del tempo, perché controlli e decisioni restano a te. Non è un risparmio garantito: quanto si recupera davvero lo misuriamo insieme, sul tuo lavoro.</p>
  </div>;
}
