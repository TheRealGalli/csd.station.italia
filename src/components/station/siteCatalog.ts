import type { LucideIcon } from 'lucide-react';
import { Briefcase, BedDouble, Car, Dumbbell, Gem, GraduationCap, Hammer, House, PartyPopper, PawPrint, PencilRuler, PenTool, Scissors, ShoppingBag, Stethoscope, Store, UtensilsCrossed, Wine } from 'lucide-react';

// Catalogo della lista della spesa dei siti: funzioni, prezzi e attività in un punto solo.
// PREZZI PROPOSTI: CARLO LI RILEGGE. Tutti sono «da» (si confermano nel preventivo), al mese, in aggiunta al canone del sito.
// Valori ammessi: 4,80 / 9,80 / 14,80 / 19,80 / 29,80; le funzioni AI, che hanno un costo vivo, fino a 39,80 o 49,80.
// Fissi, decisi con Carlo: Sito standard 19,80; Animazioni motion +30 (totale 49,80);
// prenotazioni da 19,80; menu aggiornabile da 9,80; catalogo prodotti da 19,80; modulo richieste da 9,80.
// Voci scelte sulla ricerca di mercato del 30/11/2026 (sezioni "Catalogo" e "Per attività").
// Esclusi per scelta (sezione "Da evitare"): e-commerce con magazzino, campi clinici e dati sanitari, pagamenti custoditi
// (al massimo il link di pagamento del fornitore del cliente), chatbot che prende impegni, area riservata in proprio,
// prenotazione camere in proprio, ritiro oro e quotazioni online, promemoria WhatsApp automatici, social, recensioni.
// Il sito base è senza cookie: mappa come immagine con link a Google Maps, niente embed di terzi.
// Nei testi solo cosa fa la funzione: nessuna affermazione legale ("a norma", "conforme").

export const SITE_FEE = 19.8;
export const MOTION_FEE = 30;

export const groups = [
  { key: 'contatti', label: 'Farsi trovare e contattare' },
  { key: 'prenotazioni', label: 'Prenotazioni e appuntamenti' },
  { key: 'vendita', label: 'Menu, catalogo e vendita' },
  { key: 'fiducia', label: 'Fiducia e contenuti' },
  { key: 'clienti', label: 'Clienti' },
  { key: 'ai', label: 'Assistente AI' },
  { key: 'lingue', label: 'Lingue e accessibilità' },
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
  // Farsi trovare e contattare (orari, mappa come immagine, telefono e WhatsApp sono già nel sito standard)
  { key: 'form', name: 'Modulo richieste e preventivi', note: 'Le richieste scritte arrivano ordinate dove decidi tu, anche fuori orario.', group: 'contatti', price: 9.8, external: true, customerData: true },
  { key: 'quote-photo', name: 'Preventivo guidato con foto', note: 'Tipo di lavoro, misure e foto passo per passo: rispondi già sapendo di cosa si parla.', group: 'contatti', price: 14.8, customerData: true },
  { key: 'doc-upload', name: 'Primo contatto con documenti', note: 'Chi scrive allega i documenti alla richiesta, invece di mandarli in giro per email.', group: 'contatti', price: 14.8, customerData: true },
  { key: 'valuation', name: 'Richiesta di valutazione', note: 'Un modulo guidato per chi vuole far valutare la sua casa.', group: 'contatti', price: 9.8, customerData: true },
  { key: 'special-hours', name: 'Orari speciali e chiusure', note: 'Ferie, festivi e «aperto ora»: li cambi da un foglio Google e il sito si aggiorna.', group: 'contatti', price: 4.8 },
  { key: 'service-pages', name: 'Una pagina per ogni servizio', note: 'Servizi o prestazioni spiegati uno per uno, con le domande frequenti.', group: 'contatti', price: 14.8 },
  { key: 'arrive', name: 'Come arrivare', note: 'Parcheggi, ZTL, mezzi e ingresso: chi viene la prima volta non si perde.', group: 'contatti', price: 4.8 },
  { key: 'after-hours', name: 'Risposta automatica fuori orario', note: 'Chi scrive di notte riceve subito orari e link utili, con la scritta che è automatica.', group: 'contatti', price: 4.8, customerData: true },
  { key: 'stats', name: 'Statistiche di visita senza cookie', note: 'Quante visite e da dove, contate in forma anonima.', group: 'contatti', price: 4.8 },

  // Prenotazioni e appuntamenti: richiesta confermata dall'attività, oppure il calendario o la piattaforma che il cliente usa già
  { key: 'appointment', name: 'Richiesta di prenotazione', note: 'Giorno e fascia preferiti: confermi tu, con un messaggio. Niente doppioni.', group: 'prenotazioni', price: 9.8, customerData: true },
  { key: 'booking', name: 'Prenotazioni con orari liberi', note: 'Il cliente vede gli orari liberi del tuo Google Calendar e prenota da solo.', group: 'prenotazioni', price: 19.8, external: true, customerData: true },
  { key: 'booking-link', name: 'Pulsante verso la tua piattaforma', note: 'Porta alla piattaforma di prenotazione che usi già, senza inserirla nel sito.', group: 'prenotazioni', price: 4.8, external: true },
  { key: 'stay', name: 'Prenotazione diretta delle camere', note: 'Il motore di prenotazione che usi già, collegato al sito: le disponibilità restano sue.', group: 'prenotazioni', price: 19.8, external: true, customerData: true },
  { key: 'date-availability', name: 'Date libere e occupate', note: 'Un calendario che mostra solo se una data è libera, senza dettagli.', group: 'prenotazioni', price: 9.8 },
  { key: 'classes', name: 'Corsi, orari e posti', note: 'Calendario dei corsi con i posti rimasti e la richiesta di iscrizione o prova.', group: 'prenotazioni', price: 14.8, customerData: true },
  { key: 'tastings', name: 'Visite e degustazioni', note: 'Date con posti limitati e richiesta per persone o gruppi.', group: 'prenotazioni', price: 14.8, customerData: true },
  { key: 'waitlist', name: 'Lista d’attesa', note: 'Se qualcuno disdice, avvisi il primo in lista e confermi tu.', group: 'prenotazioni', price: 9.8, customerData: true },
  { key: 'takeaway', name: 'Ordina e ritira', note: 'Il cliente compone l’ordine, tu lo confermi; si paga al ritiro.', group: 'prenotazioni', price: 19.8, customerData: true },
  { key: 'deposit', name: 'Link di pagamento per acconti', note: 'Il link del tuo fornitore di pagamenti: i soldi vanno sul tuo conto, il sito non li tocca.', group: 'prenotazioni', price: 4.8, external: true },

  // Menu, catalogo e vendita (niente negozio online con magazzino)
  { key: 'menu', name: 'Menu aggiornabile', note: 'Piatti e prezzi che cambi da un foglio Google, con il QR per il tavolo.', group: 'vendita', price: 9.8 },
  { key: 'allergens', name: 'Allergeni piatto per piatto', note: 'Ogni piatto con i suoi allergeni, anche nelle altre lingue del sito.', group: 'vendita', price: 4.8 },
  { key: 'catalog', name: 'Catalogo prodotti', note: 'Prodotti e novità con foto, aggiornati da una cartella Drive.', group: 'vendita', price: 19.8 },
  { key: 'collections', name: 'Collezioni con filtri', note: 'Materiale, pietra, marchio e fascia di prezzo; i prezzi solo dove vuoi tu.', group: 'vendita', price: 14.8 },
  { key: 'reserve', name: 'Riservalo e vienilo a vedere', note: 'Il cliente blocca un pezzo per un giorno o due, senza pagare online.', group: 'vendita', price: 9.8, customerData: true },
  { key: 'engraving', name: 'Anteprima dell’incisione', note: 'Scrive il testo, sceglie il carattere e vede come viene sulla fede.', group: 'vendita', price: 9.8, customerData: true },
  { key: 'wedding-list', name: 'Lista nozze e lista regali', note: 'Gli sposi scelgono, gli invitati vedono cosa resta: niente doppioni.', group: 'vendita', price: 19.8, customerData: true },
  { key: 'gift-card', name: 'Buoni regalo', note: 'Il buono si richiede dal sito e si paga in negozio o con il link del tuo fornitore.', group: 'vendita', price: 9.8, customerData: true },
  { key: 'price-list', name: 'Listino servizi', note: 'Servizi, pacchetti e prezzi chiari prima di chiamare.', group: 'vendita', price: 4.8 },
  { key: 'estimator', name: 'Stima indicativa del prezzo', note: 'Materiale e misure: il prezzo indicativo si calcola sul sito, poi parte la richiesta.', group: 'vendita', price: 14.8 },
  { key: 'offers', name: 'Promozioni', note: 'Saldi e offerte con il prezzo più basso degli ultimi 30 giorni accanto.', group: 'vendita', price: 4.8 },
  { key: 'listings', name: 'Annunci immobili', note: 'Dal gestionale che usi, aggiornati ogni giorno, con foto e filtri.', group: 'vendita', price: 29.8 },
  { key: 'vehicles', name: 'Auto in vendita', note: 'Il parco auto dal tuo gestionale, con foto, anno, chilometri e filtri.', group: 'vendita', price: 29.8 },

  // Fiducia e contenuti
  { key: 'gallery', name: 'Galleria lavori', note: 'Lavori finiti divisi per tipo o per stile.', group: 'fiducia', price: 9.8 },
  { key: 'portfolio', name: 'Progetti con scheda', note: 'Ogni progetto o evento con foto, richiesta di partenza e risultato.', group: 'fiducia', price: 14.8 },
  { key: 'rooms', name: 'Camere e servizi', note: 'Una scheda per camera: foto, letti, servizi, regole della casa.', group: 'fiducia', price: 9.8 },
  { key: 'video', name: 'Video del locale', note: 'Un giro del locale in video, ospitato sul sito e non su YouTube.', group: 'fiducia', price: 4.8 },
  { key: 'certificates', name: 'Certificati e garanzie', note: 'Cosa dice un certificato delle pietre, con il link alla verifica del laboratorio.', group: 'fiducia', price: 4.8 },
  { key: 'watch-service', name: 'Orologeria e assistenza', note: 'Marchi trattati, revisione, cambio pila e cinturini in una pagina.', group: 'fiducia', price: 4.8 },
  { key: 'team', name: 'Chi siamo e staff', note: 'Persone, ruoli e specializzazioni: si sa con chi si parla.', group: 'fiducia', price: 4.8 },
  { key: 'faq', name: 'Domande frequenti', note: 'Le risposte che dai ogni giorno, scritte una volta.', group: 'fiducia', price: 4.8 },
  { key: 'guide', name: 'Istruzioni per i clienti', note: 'Check-in, cura dopo il trattamento, cosa portare: tutto in una pagina.', group: 'fiducia', price: 4.8 },
  { key: 'news', name: 'News ed eventi', note: 'Novità, serate e scadenze scritte da te, in ordine di data.', group: 'fiducia', price: 9.8 },
  { key: 'events', name: 'Calendario eventi', note: 'Serate, degustazioni e appuntamenti in un calendario che aggiorni tu.', group: 'fiducia', price: 9.8 },

  // Clienti
  { key: 'repair-status', name: 'Stato della riparazione', note: 'Con il codice della busta il cliente vede «ricevuto, in lavorazione, pronto».', group: 'clienti', price: 19.8, customerData: true },
  { key: 'reminders', name: 'Promemoria via email', note: 'Tagliando, richiamo, rinnovo o appuntamento: l’avviso parte da solo.', group: 'clienti', price: 9.8, customerData: true },
  { key: 'newsletter', name: 'Iscrizione alla newsletter', note: 'Raccoglie gli iscritti; invii dal servizio che scegli, senza tracciare le aperture.', group: 'clienti', price: 4.8, external: true, customerData: true },
  { key: 'property-alerts', name: 'Avviso nuovi immobili', note: 'Chi si iscrive riceve un’email quando entra un immobile adatto.', group: 'clienti', price: 9.8, customerData: true },

  // Assistente AI (Google Cloud e Claude): solo informazioni, mai impegni
  { key: 'ai-assistant', name: 'Assistente AI per informazioni', note: 'Risponde solo dai contenuti del sito, dice di essere un’AI, non prende impegni e passa a te.', group: 'ai', price: 39.8, customerData: true },
  { key: 'ai-search', name: 'Ricerca a parole nel catalogo', note: '«Anello in oro rosa per un regalo»: i risultati vengono dal tuo catalogo.', group: 'ai', price: 19.8 },
  { key: 'ai-replies', name: 'Bozze di risposta alle richieste', note: 'L’AI prepara la risposta, tu la leggi e la mandi.', group: 'ai', price: 19.8, customerData: true },
  { key: 'menu-photo', name: 'Menu aggiornato da una foto', note: 'Mandi la foto della lavagna, l’AI prepara la bozza, tu la approvi.', group: 'ai', price: 9.8 },
  { key: 'ai-texts', name: 'Schede scritte dalle tue foto', note: 'L’AI prepara le descrizioni dei prodotti, tu le rileggi prima che vadano online.', group: 'ai', price: 9.8 },
  { key: 'monthly-report', name: 'Resoconto del mese', note: 'Visite, richieste e prenotazioni del mese riassunte in poche righe.', group: 'ai', price: 9.8 },

  // Lingue e accessibilità
  { key: 'languages', name: 'Sito in altre lingue', note: 'Tradotto con l’AI e riletto; prezzo per ogni lingua in più.', group: 'lingue', price: 14.8 },
  { key: 'accessibility', name: 'Sito più accessibile', note: 'Contrasti, testi alternativi e uso da tastiera controllati a ogni modifica.', group: 'lingue', price: 9.8 },
  { key: 'venue-access', name: 'Accessibilità del locale', note: 'Gradini, bagno, cani guida: chi ha bisogno lo sa prima di venire.', group: 'lingue', price: 4.8 },
];

export const featureByKey = Object.fromEntries(features.map(f => [f.key, f])) as Record<string, Feature>;

export type Activity = {
  key: string;
  label: string;
  icon: LucideIcon;
  /** le funzioni consigliate, in ordine: sempre sei, così la lista ha la stessa altezza per ogni attività */
  recommended: string[];
  /** già spuntate quando si sceglie l'attività: si vedono nello scontrino e si tolgono con un clic */
  preselect: string[];
  /** avviso che vale per tutta l'attività */
  note?: string;
  /** funzioni che per questa attività non si propongono nemmeno in "Tutte le funzioni" */
  exclude?: string[];
};

export const activities: Activity[] = [
  { key: 'gioielleria', label: 'Gioielleria', icon: Gem, recommended: ['appointment', 'collections', 'reserve', 'repair-status', 'engraving', 'wedding-list'], preselect: ['appointment'] },
  { key: 'ristorante', label: 'Ristorante o bar', icon: UtensilsCrossed, recommended: ['menu', 'allergens', 'appointment', 'booking-link', 'languages', 'special-hours'], preselect: ['menu'] },
  { key: 'negozio', label: 'Negozio o boutique', icon: ShoppingBag, recommended: ['catalog', 'reserve', 'newsletter', 'gift-card', 'offers', 'ai-search'], preselect: ['catalog'] },
  { key: 'bellezza', label: 'Parrucchiere o estetica', icon: Scissors, recommended: ['booking', 'price-list', 'reminders', 'gallery', 'gift-card', 'waitlist'], preselect: ['booking'] },
  { key: 'medico', label: 'Studio dentistico o medico', icon: Stethoscope, recommended: ['appointment', 'service-pages', 'team', 'arrive', 'faq', 'languages'], preselect: ['appointment'], note: 'Nei moduli non si chiedono sintomi né dati sanitari: solo nome, recapito e fascia oraria.',
    // niente prima/dopo, assistente o bozze AI su domande cliniche, promemoria di richiami
    exclude: ['gallery', 'portfolio', 'ai-assistant', 'ai-replies', 'reminders', 'offers', 'after-hours'] },
  { key: 'professionale', label: 'Studio professionale', icon: Briefcase, recommended: ['appointment', 'service-pages', 'doc-upload', 'deposit', 'news', 'team'], preselect: ['appointment'] },
  { key: 'ricettiva', label: 'B&B o hotel', icon: BedDouble, recommended: ['stay', 'languages', 'rooms', 'video', 'arrive', 'ai-assistant'], preselect: ['stay'] },
  { key: 'immobiliare', label: 'Agenzia immobiliare', icon: House, recommended: ['listings', 'ai-search', 'valuation', 'property-alerts', 'appointment', 'languages'], preselect: ['listings'] },
  { key: 'architetto', label: 'Architetto o interior', icon: PencilRuler, recommended: ['portfolio', 'quote-photo', 'appointment', 'service-pages', 'news', 'languages'], preselect: ['portfolio'] },
  { key: 'eventi', label: 'Eventi e wedding', icon: PartyPopper, recommended: ['portfolio', 'date-availability', 'quote-photo', 'deposit', 'team', 'faq'], preselect: ['portfolio'] },
  { key: 'officina', label: 'Officina o concessionaria', icon: Car, recommended: ['appointment', 'vehicles', 'reminders', 'quote-photo', 'price-list', 'repair-status'], preselect: ['appointment'] },
  { key: 'palestra', label: 'Palestra o sport', icon: Dumbbell, recommended: ['classes', 'price-list', 'appointment', 'deposit', 'reminders', 'team'], preselect: ['classes'] },
  { key: 'pet', label: 'Veterinario o pet', icon: PawPrint, recommended: ['appointment', 'special-hours', 'reminders', 'price-list', 'faq', 'takeaway'], preselect: ['appointment'] },
  { key: 'artigiano', label: 'Artigiano su misura', icon: Hammer, recommended: ['gallery', 'quote-photo', 'estimator', 'appointment', 'team', 'ai-texts'], preselect: ['gallery'] },
  { key: 'tatuatore', label: 'Tatuatore', icon: PenTool, recommended: ['gallery', 'quote-photo', 'deposit', 'date-availability', 'guide', 'team'], preselect: ['gallery'] },
  { key: 'cantina', label: 'Cantina o frantoio', icon: Wine, recommended: ['tastings', 'languages', 'events', 'newsletter', 'gift-card', 'takeaway'], preselect: ['tastings'] },
  { key: 'scuola', label: 'Autoscuola o lingue', icon: GraduationCap, recommended: ['classes', 'deposit', 'price-list', 'booking', 'ai-assistant', 'languages'], preselect: ['classes'] },
  { key: 'altro', label: 'Altra attività', icon: Store, recommended: ['appointment', 'gallery', 'faq', 'special-hours', 'ai-assistant', 'languages'], preselect: [] },
];
