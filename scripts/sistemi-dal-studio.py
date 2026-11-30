#!/usr/bin/env python3
"""Genera src/components/station/siteCatalog.ts dagli studi dei settori in docs/sistemi/*.md.

Ogni studio ha una sezione «Dati per il sito» con un blocco JSON. Gli studi sono privati (fuori da git):
il file generato invece si pubblica. Uso: python3 scripts/sistemi-dal-studio.py
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
ORDINE = ['gioielleria', 'ristorante', 'negozio', 'bellezza', 'medico', 'professionale', 'ricettiva', 'immobiliare', 'architetto',
          'eventi', 'officina', 'palestra', 'pet', 'artigiano', 'tatuatore', 'cantina', 'scuola', 'altro']
ICONE = {'gioielleria': 'Gem', 'ristorante': 'UtensilsCrossed', 'negozio': 'ShoppingBag', 'bellezza': 'Scissors', 'medico': 'Stethoscope',
         'professionale': 'Briefcase', 'ricettiva': 'BedDouble', 'immobiliare': 'House', 'architetto': 'PencilRuler', 'eventi': 'PartyPopper',
         'officina': 'Car', 'palestra': 'Dumbbell', 'pet': 'PawPrint', 'artigiano': 'Hammer', 'tatuatore': 'PenTool', 'cantina': 'Wine',
         'scuola': 'GraduationCap', 'altro': 'Store'}
# parole che sul sito non devono comparire: Carlo non vuole tecnologia nei testi per il cliente
VIETATE = re.compile(r'\b(AI|IA|API|(?i:bot|chatbot|cloud|foglio(?! rosa)|google|whatsapp|telegram|automazion\w*|algoritm\w*|software|app))\b')

def leggi(chiave):
    f = ROOT / 'docs' / 'sistemi' / f'{chiave}.md'
    if not f.exists(): return None
    testo = f.read_text(encoding='utf-8')
    blocchi = re.findall(r'```json\s*(\{.*?\})\s*```', testo, re.S)
    if not blocchi: sys.exit(f'{f.name}: manca il blocco JSON')
    d = json.loads(blocchi[-1])
    assert d['chiave'] == chiave, f'{f.name}: chiave {d["chiave"]}'
    assert len(d['compreso']) == 5, f'{f.name}: «compreso» deve avere 5 voci'
    assert len(d['sistemi']) == 5, f'{f.name}: servono 5 sistemi'
    for s in d['sistemi']:
        for campo, massimo in (('titolo', 7), ('riga', 26), ('nonFaiPiu', 12), ('restaATe', 12)):
            n = len(s[campo].split())
            if n > massimo: print(f'  attenzione {chiave}/{s["chiave"]}: {campo} ha {n} parole')
        prezzo = f'{s["prezzo"]:.2f}'
        if not prezzo.endswith('.80'): print(f'  attenzione {chiave}/{s["chiave"]}: prezzo {prezzo}')
        for campo in ('titolo', 'riga', 'nonFaiPiu', 'restaATe', 'nota'):
            m = VIETATE.search(s.get(campo, ''))
            if m: print(f'  parola di tecnologia in {chiave}/{s["chiave"]}.{campo}: «{m.group(0)}»')
    return d

def ts(valore):
    # apostrofo tipografico ovunque, come nel resto del sito
    pulisci = lambda t: re.sub(r"(?<=\w)'(?=\w)", '’', t)
    valore = [pulisci(v) for v in valore] if isinstance(valore, list) else pulisci(valore) if isinstance(valore, str) else valore
    return json.dumps(valore, ensure_ascii=False)

dati = [d for d in (leggi(k) for k in ORDINE) if d]
mancano = [k for k in ORDINE if not (ROOT / 'docs' / 'sistemi' / f'{k}.md').exists()]
icone = sorted({ICONE[d['chiave']] for d in dati})
righe = []
for d in dati:
    sistemi = ',\n'.join(
        f"    {{ key: {ts(s['chiave'])}, title: {ts(s['titolo'].rstrip('.'))}, line: {ts(s['riga'])}, noMore: {ts(s['nonFaiPiu'].rstrip('.'))}, yours: {ts(s['restaATe'].rstrip('.'))}, price: {s['prezzo']}, customerData: {'true' if s.get('datiClienti') else 'false'}, note: {ts(s.get('nota', ''))} }}"
        for s in d['sistemi'])
    righe.append(f"  {{ key: {ts(d['chiave'])}, label: {ts(d['etichetta'])}, icon: {ICONE[d['chiave']]}, included: {ts(d['compreso'])}, systems: [\n{sistemi},\n  ] }},")

uscita = f"""import type {{ LucideIcon }} from 'lucide-react';
import {{ {', '.join(icone)} }} from 'lucide-react';

// FILE GENERATO da scripts/sistemi-dal-studio.py a partire dagli studi dei settori (docs/sistemi/, privati).
// Non correggerlo a mano: si corregge lo studio e si rilancia lo script.
// Modello deciso con Carlo il 30/11/2026: il sito è la porta d'ingresso, i sistemi sono la consulenza.
// Cinque sistemi per attività, in ordine; ognuno dice cosa succede, cosa non fai più, cosa resta a te, quanto costa.
// Nei testi mai tecnologia e mai promesse di risultati. PREZZI PROPOSTI: Carlo li rilegge.

export const SITE_FEE = 49.8;
export const MOTION_FEE = 40;

/** Compreso in ogni sito, senza sovrapprezzo. */
export const includedAlways = ['Dominio compreso', 'Orari, mappa e contatti'];

export type System = {{
  key: string;
  /** cosa succede, in poche parole */
  title: string;
  /** una riga che lo spiega */
  line: string;
  /** il lavoro che sparisce */
  noMore: string;
  /** la decisione che resta al titolare */
  yours: string;
  /** prezzo «da», al mese, oltre al sito */
  price: number;
  /** tratta dati dei clienti dell'attività */
  customerData: boolean;
  /** avviso breve per chi legge, se serve */
  note: string;
}};

export type Activity = {{
  key: string;
  label: string;
  icon: LucideIcon;
  /** pagine e contenuti compresi nel sito per questa attività */
  included: string[];
  /** i cinque sistemi, in ordine: il primo si aggancia al sito da solo */
  systems: System[];
}};

export const activities: Activity[] = [
{chr(10).join(righe)}
];
"""
(ROOT / 'src' / 'components' / 'station' / 'siteCatalog.ts').write_text(uscita, encoding='utf-8')
print(f'{len(dati)} settori scritti' + (f'; mancano: {", ".join(mancano)}' if mancano else ''))
