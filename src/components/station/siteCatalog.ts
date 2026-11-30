import type { LucideIcon } from 'lucide-react';
import { Briefcase, BedDouble, Car, Dumbbell, Gem, GraduationCap, Hammer, House, PartyPopper, PawPrint, PencilRuler, PenTool, Scissors, ShoppingBag, Stethoscope, Store, UtensilsCrossed, Wine } from 'lucide-react';

// Catalogo della lista degli upgrade dei siti: funzioni, prezzi e attività in un punto solo.
// Regola di Carlo (30/11/2026): tutto ciò che è statico è COMPRESO nel sito e non ha prezzo (pagine, testi, gallerie,
// listini, menu, lingue tradotte alla pubblicazione, link verso servizi che il cliente usa già).
// Gli UPGRADE sono solo le funzioni che lavorano dietro il sito: hanno bisogno di un server o dell'AI.
// PREZZI PROPOSTI: CARLO LI RILEGGE UNO PER UNO. Sono «da», al mese, in aggiunta al canone. Criterio:
//   9,80  una funzione che riceve e inoltra (modulo → email), senza dati da tenere;  4,80 un'aggiunta a un'altra funzione;
//   14,80 una funzione con più passaggi o file (conferme, allegati, iscrizioni);
//   19,80 una funzione che tiene dati e stato nel tempo (prenotazioni, catalogo, liste, stato riparazioni);
//   29,80 archivi grandi gestiti dal cliente (annunci);
//   AI: costo vivo dei modelli più il controllo: 9,80 le funzioni usate ogni tanto, 14,80–19,80 quelle a ogni richiesta,
//   39,80 l'assistente che parla con i visitatori.
// Fissi, decisi da Carlo: Sito standard 49,80; Sito motion graphic 89,80 (+40).
// Fuori dal catalogo per scelta: e-commerce con magazzino, dati sanitari, pagamenti custoditi, chatbot che prende impegni,
// ritiro oro, social. Nei testi solo cosa fa la funzione: nessuna affermazione legale.

export const SITE_FEE = 49.8;
export const MOTION_FEE = 40;

export const groups = [
  { key: 'richieste', label: 'Richieste e prenotazioni' },
  { key: 'contenuti', label: 'Contenuti che aggiorni tu' },
  { key: 'clienti', label: 'Per i tuoi clienti' },
  { key: 'ai', label: 'Con l’AI' },
] as const;
export type GroupKey = typeof groups[number]['key'];

export type Feature = {
  key: string;
  name: string;
  /** una riga: a cosa serve */
  note: string;
  group: GroupKey;
  /** prezzo «da», al mese */
  price: number;
  /** passa da un servizio esterno: il suo abbonamento lo paga il cliente al fornitore, i dati restano nel suo account */
  external?: boolean;
  /** tratta dati dei clienti dell'attività (nomi, recapiti, richieste): nella lista ha la sua etichetta */
  customerData?: boolean;
};

export const features: Feature[] = [
  // Richieste e prenotazioni: dal sito alla tua email
  { key: 'form', name: 'Richieste nella tua email', note: 'Il modulo del sito ti arriva per email, ordinato e senza spam.', group: 'richieste', price: 9.8, customerData: true },
  { key: 'appointment', name: 'Richiesta di prenotazione', note: 'Giorno e fascia preferiti: confermi tu con un clic e al cliente arriva la conferma.', group: 'richieste', price: 14.8, customerData: true },
  { key: 'booking', name: 'Prenotazioni con orari liberi', note: 'Il cliente vede gli orari liberi del tuo Google Calendar e prenota da solo.', group: 'richieste', price: 19.8, external: true, customerData: true },
  { key: 'reminders', name: 'Promemoria prima dell’appuntamento', note: 'Un’email al cliente il giorno prima. Si aggiunge a prenotazioni e richieste.', group: 'richieste', price: 4.8, customerData: true },
  { key: 'quote-photo', name: 'Preventivo guidato con foto', note: 'Tipo di lavoro, misure e foto passo per passo: rispondi già sapendo di cosa si parla.', group: 'richieste', price: 14.8, customerData: true },
  { key: 'doc-upload', name: 'Richiesta con documenti allegati', note: 'Chi scrive allega i documenti alla richiesta, invece di mandarli in giro per email.', group: 'richieste', price: 14.8, customerData: true },

  // Contenuti che aggiorni tu, senza chiamare nessuno
  { key: 'self-update', name: 'Aggiorni tu menu, listino e orari', note: 'Cambi un foglio Google e il sito si aggiorna da solo: prezzi, piatti, ferie.', group: 'contenuti', price: 9.8 },
  { key: 'catalog', name: 'Catalogo con filtri e ricerca', note: 'Tanti prodotti o pezzi, ordinati per tipo, materiale e prezzo, aggiornati da te.', group: 'contenuti', price: 19.8 },
  { key: 'listings', name: 'Annunci gestiti da te', note: 'Immobili o auto con scheda, foto e stato: disponibile, in trattativa, venduto.', group: 'contenuti', price: 29.8 },
  { key: 'events', name: 'Eventi e corsi con iscrizione', note: 'Date, posti rimasti e iscrizione dal sito: l’elenco degli iscritti arriva a te.', group: 'contenuti', price: 14.8, customerData: true },
  { key: 'stats', name: 'Numeri del sito, ogni mese', note: 'Visite e richieste del mese in un’email, contate senza cookie.', group: 'contenuti', price: 4.8 },

  // Per i tuoi clienti
  { key: 'repair-status', name: 'Stato della riparazione', note: 'Con il codice della busta il cliente vede «ricevuto, in lavorazione, pronto».', group: 'clienti', price: 19.8, customerData: true },
  { key: 'reserve', name: 'Riservalo e vienilo a vedere', note: 'Il cliente blocca un pezzo per un giorno o due, senza pagare online.', group: 'clienti', price: 9.8, customerData: true },
  { key: 'wedding-list', name: 'Lista nozze e lista regali', note: 'Gli sposi scelgono, gli invitati vedono cosa resta: niente doppioni.', group: 'clienti', price: 19.8, customerData: true },
  { key: 'gift-card', name: 'Buoni regalo', note: 'Si comprano dal sito con il tuo conto Stripe: i soldi arrivano direttamente a te.', group: 'clienti', price: 14.8, external: true, customerData: true },
  { key: 'takeaway', name: 'Ordina e ritira', note: 'L’ordine arriva a te per email, il cliente paga al ritiro.', group: 'clienti', price: 19.8, customerData: true },
  { key: 'alerts', name: 'Avviso sui nuovi arrivi', note: 'Chi si iscrive riceve un’email quando entra un immobile, un’auto o un pezzo adatto.', group: 'clienti', price: 9.8, customerData: true },

  // Con l'AI (Google Cloud e Claude): prepara e informa, non decide e non prende impegni
  { key: 'ai-assistant', name: 'Assistente AI sul sito', note: 'Risponde usando solo i contenuti del tuo sito, dice di essere un’AI, non prende impegni e passa a te. Ha le sue condizioni d’uso e la sua informativa.', group: 'ai', price: 39.8, customerData: true },
  { key: 'ai-replies', name: 'Richieste lette dall’AI', note: 'Nella tua email trovi il riassunto della richiesta e una bozza di risposta: la leggi e la mandi tu.', group: 'ai', price: 14.8, customerData: true },
  { key: 'ai-search', name: 'Ricerca a parole nel catalogo', note: '«Anello in oro rosa per un regalo»: i risultati vengono dal tuo catalogo.', group: 'ai', price: 19.8 },
  { key: 'menu-photo', name: 'Aggiorni il menu con una foto', note: 'Fotografi la lavagna o il listino: l’AI prepara la bozza, tu la approvi.', group: 'ai', price: 9.8 },
  { key: 'ai-texts', name: 'Schede scritte dalle tue foto', note: 'L’AI prepara le descrizioni dei prodotti, tu le rileggi prima che vadano online.', group: 'ai', price: 9.8 },
  { key: 'ai-translate', name: 'Traduzioni sempre aggiornate', note: 'Quando cambi un testo o un piatto, le altre lingue si aggiornano da sole.', group: 'ai', price: 9.8 },
];

export const featureByKey = Object.fromEntries(features.map(f => [f.key, f])) as Record<string, Feature>;

/** Compreso in ogni sito, senza sovrapprezzo. */
export const includedAlways = ['Dominio e hosting', 'Orari, mappa, telefono e WhatsApp', 'Senza cookie, senza banner'];

export type Activity = {
  key: string;
  label: string;
  icon: LucideIcon;
  /** pagine e sezioni comprese nel sito per questa attività: sono contenuti statici, non hanno prezzo */
  included: string[];
  /** gli upgrade consigliati, in ordine: sempre cinque, così la lista ha la stessa altezza per ogni attività */
  recommended: string[];
  /** avviso che vale per tutta l'attività */
  note?: string;
  /** upgrade che per questa attività non si propongono nemmeno in "Tutti gli upgrade" */
  exclude?: string[];
};

export const activities: Activity[] = [
  { key: 'gioielleria', label: 'Gioielleria', icon: Gem, included: ['Collezioni e vetrina', 'Orologeria e assistenza', 'Certificati e garanzie', 'Anteprima dell’incisione', 'Chi siamo'], recommended: ['appointment', 'catalog', 'repair-status', 'reserve', 'wedding-list'] },
  { key: 'ristorante', label: 'Ristorante o bar', icon: UtensilsCrossed, included: ['Menu con allergeni', 'Sito in altre lingue', 'Pulsante verso la piattaforma che usi già', 'Eventi e serate', 'Come arrivare'], recommended: ['self-update', 'appointment', 'menu-photo', 'takeaway', 'ai-translate'] },
  { key: 'negozio', label: 'Negozio o boutique', icon: ShoppingBag, included: ['Vetrina dei prodotti', 'Marchi trattati', 'Promozioni del momento', 'Chi siamo', 'Come arrivare'], recommended: ['catalog', 'reserve', 'gift-card', 'ai-search', 'alerts'] },
  { key: 'bellezza', label: 'Parrucchiere o estetica', icon: Scissors, included: ['Listino servizi', 'Galleria lavori', 'Lo staff', 'Domande frequenti', 'Come arrivare'], recommended: ['booking', 'reminders', 'gift-card', 'self-update', 'form'] },
  { key: 'medico', label: 'Studio dentistico o medico', icon: Stethoscope, included: ['Una pagina per ogni prestazione', 'Lo staff', 'Come arrivare', 'Domande frequenti', 'Sito in altre lingue'], recommended: ['appointment', 'booking', 'form', 'self-update', 'stats'], note: 'Nei moduli non si chiedono sintomi né dati sanitari: solo nome, recapito e fascia oraria.',
    // niente AI su domande cliniche, niente documenti o richiami
    exclude: ['ai-assistant', 'ai-replies', 'reminders', 'doc-upload', 'quote-photo'] },
  { key: 'professionale', label: 'Studio professionale', icon: Briefcase, included: ['Aree di attività', 'Lo studio e i professionisti', 'Modulistica da scaricare', 'News', 'Link di pagamento del tuo fornitore'], recommended: ['appointment', 'doc-upload', 'form', 'ai-replies', 'stats'] },
  { key: 'ricettiva', label: 'B&B o hotel', icon: BedDouble, included: ['Camere e servizi', 'Pulsante verso il tuo motore di prenotazione', 'Sito in altre lingue', 'Video della struttura', 'Come arrivare'], recommended: ['form', 'ai-assistant', 'ai-translate', 'self-update', 'stats'] },
  { key: 'immobiliare', label: 'Agenzia immobiliare', icon: House, included: ['Immobili in evidenza', 'Zone servite', 'L’agenzia e lo staff', 'Domande frequenti', 'Sito in altre lingue'], recommended: ['listings', 'alerts', 'ai-search', 'appointment', 'form'] },
  { key: 'architetto', label: 'Architetto o interior', icon: PencilRuler, included: ['Progetti con scheda', 'Servizi', 'Lo studio', 'News', 'Sito in altre lingue'], recommended: ['quote-photo', 'appointment', 'form', 'ai-replies', 'stats'] },
  { key: 'eventi', label: 'Eventi e wedding', icon: PartyPopper, included: ['Galleria degli eventi', 'Servizi', 'Chi siamo', 'Domande frequenti', 'Link di pagamento per gli acconti'], recommended: ['quote-photo', 'appointment', 'form', 'ai-replies', 'events'] },
  { key: 'officina', label: 'Officina o concessionaria', icon: Car, included: ['Listino servizi', 'Marchi trattati', 'Chi siamo', 'Come arrivare', 'Domande frequenti'], recommended: ['appointment', 'repair-status', 'listings', 'reminders', 'quote-photo'] },
  { key: 'palestra', label: 'Palestra o sport', icon: Dumbbell, included: ['Corsi e orari', 'Listino abbonamenti', 'Gli istruttori', 'Galleria', 'Link di pagamento del tuo fornitore'], recommended: ['events', 'booking', 'self-update', 'gift-card', 'form'] },
  { key: 'pet', label: 'Veterinario o pet', icon: PawPrint, included: ['Servizi', 'Listino', 'Lo staff', 'Domande frequenti', 'Come arrivare'], recommended: ['appointment', 'reminders', 'takeaway', 'self-update', 'form'] },
  { key: 'artigiano', label: 'Artigiano su misura', icon: Hammer, included: ['Galleria lavori', 'Lavorazioni', 'Stima indicativa del prezzo', 'Chi siamo', 'Come arrivare'], recommended: ['quote-photo', 'repair-status', 'appointment', 'catalog', 'ai-texts'] },
  { key: 'tatuatore', label: 'Tatuatore', icon: PenTool, included: ['Galleria lavori', 'Gli artisti', 'Istruzioni per i clienti', 'Link di pagamento per gli acconti', 'Domande frequenti'], recommended: ['quote-photo', 'appointment', 'reminders', 'gift-card', 'form'] },
  { key: 'cantina', label: 'Cantina o frantoio', icon: Wine, included: ['I prodotti', 'La storia', 'Sito in altre lingue', 'Calendario degli eventi', 'Come arrivare'], recommended: ['events', 'takeaway', 'gift-card', 'catalog', 'ai-translate'] },
  { key: 'scuola', label: 'Autoscuola o lingue', icon: GraduationCap, included: ['Corsi e prezzi', 'Sedi e orari', 'Modulistica da scaricare', 'Domande frequenti', 'Sito in altre lingue'], recommended: ['events', 'booking', 'ai-assistant', 'form', 'self-update'] },
  { key: 'altro', label: 'Altra attività', icon: Store, included: ['Le pagine e le sezioni che servono', 'Galleria', 'Domande frequenti', 'Come arrivare', 'Sito in altre lingue'], recommended: ['form', 'appointment', 'self-update', 'ai-assistant', 'stats'] },
];
