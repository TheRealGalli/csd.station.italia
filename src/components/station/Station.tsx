import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Activity } from 'lucide-react';
import { getOsProduct, getServiceMode, legalPaths, normalizePath, osPaths, servicePaths, type ServiceMode } from '@/seo/routes';
import { ServiceAnswers } from './ServiceAnswers';
import './station.css';
import NfcPage, { products } from './NfcPage';
import { MobileConsulting, MobileNfc } from './MobileLanding';
import Training, { TrainingDesktop, trainingContact } from './Training';
import { OttoIcon } from './OttoIcon';
import ConsultingSolutions from './ConsultingSolutions';
import HomeHero, { HomeStrip } from './HomeHero';
import { Method, About } from './HomeSections';
import WorkStory from './WorkStory';
import SitoSocial, { SitoSocialMobile, webContact } from './SitoSocial';
import ForecastPage, { ForecastMobile, forecastContact } from './ForecastPage';
import LeadPage, { LeadMobile, leadContact } from './LeadPage';
import MediaPage, { MediaMobile, mediaContact } from './MediaPage';
import ArchivePage, { ArchiveMobile, archiveContact } from './ArchivePage';

const whatsapp = (message: string) => `https://wa.me/393518628203?text=${encodeURIComponent(message)}`;
const consultingContact = whatsapp('Ciao Carlo! Vorrei informazioni sull’intelligenza artificiale e sulle vostre consulenze informatiche.');
const processContact = whatsapp('Ciao Carlo! Vorrei capire come automatizzare le attività ripetitive nella mia attività. Possiamo parlarne?');
const skills = 'https://www.skills.google/public_profiles/4a3ed6b8-9f55-463f-83a6-8c218717a8fd';
export function Brand() { return <span className="station-brand"><span className="brand-symbol"><i/><i/><i/></span><span>CSD<span className="brand-light"> Station</span><small><span>CONSULENZA AI · ARCHIVIO AI · FORECASTING</span><span>CARD NFC · SITI WEB · VIDEO & SLIDE</span></small></span></span>; }
// Le demo OS in un'unica voce: l'etichetta DEMO apre una nuvoletta per scegliere Restaurant OS o Notaro OS.
// I link restano nell'HTML anche a nuvoletta chiusa, così i motori di ricerca li trovano.
function DemoMenu({ active }: { active: ReturnType<typeof getOsProduct> }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target as Element).closest?.('.nav-demo')) setOpen(false); };
    document.addEventListener('click', close); document.addEventListener('keydown', close);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', close); };
  }, [open]);
  const items = [
    { key: 'restaurant', to: osPaths.restaurant, name: 'Restaurant OS', note: 'Sala, cucina, delivery e cassa collegati' },
    { key: 'notaro', to: osPaths.notaro, name: 'Notaro OS', note: 'Posta, pratiche e scadenze con l’AI al centro' },
  ] as const;
  return <div className={`nav-demo ${open ? 'open' : ''} ${active ? 'active' : ''}`}>
    <button type="button" className="nav-demo-tag" aria-expanded={open} aria-controls="nav-demo-pop" onClick={() => setOpen(o => !o)}>DEMO OS</button>
    <div className="nav-demo-pop" id="nav-demo-pop" hidden={!open}>
      <span className="nav-demo-head">Prova un sistema dal vivo</span>
      {items.map(i => <Link key={i.key} className={active === i.key ? 'active' : ''} aria-current={active === i.key ? 'page' : undefined} to={i.to}><b>{i.name}</b><small>{i.note}</small></Link>)}
    </div>
  </div>;
}
export function StationHeader() {
  const location = useLocation();
  const os = getOsProduct(location.pathname);
  // nelle pagine Privacy e Termini il menu resta uguale, senza voci evidenziate
  const legal = [...legalPaths, '/privacy-policy-nfc/', '/terms-of-service-nfc/'].includes(normalizePath(location.pathname));
  const mode = os || legal ? null : getServiceMode(location.pathname, location.search);
  const contactHref = os ? whatsapp(`Ciao Carlo! Vorrei avere più informazioni su ${os === 'restaurant' ? 'CS Restaurant OS' : 'CS Notaro OS'}.`) : mode === 'forecasting' ? forecastContact : mode === 'archivio' ? archiveContact : mode === 'lead' ? leadContact : mode === 'training' ? trainingContact : mode === 'web' ? webContact : mode === 'media' ? mediaContact : mode === 'nfc' ? whatsapp('Ciao Carlo! Vorrei informazioni sulle card e sui prodotti NFC di CSD Station.') : consultingContact;
  // da telefono il menu è una riga di pillole che scorre: la voce della pagina aperta si porta da sola al centro
  useEffect(() => {
    const nav = document.getElementById('station-navigation'), on = nav?.querySelector<HTMLElement>('a.active');
    if (!nav || !on || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({ left: on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2, behavior: 'instant' as ScrollBehavior });
  }, [mode]);
  return <header className="station-header"><div className="station-nav wrap">
    <Link to="/" aria-label="CSD Station, homepage" onClick={() => window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior})}><Brand/></Link>
    <nav className="station-links" id="station-navigation" aria-label="Navigazione principale">
      <Link className={mode === 'automazioni' ? 'active' : ''} aria-current={mode === 'automazioni' ? 'page' : undefined} to={servicePaths.automazioni}>Consulenza AI</Link>
      <Link className={mode === 'nfc' ? 'active' : ''} aria-current={mode === 'nfc' ? 'page' : undefined} to={servicePaths.nfc}>Card NFC</Link>
      <Link className={`nav-web ${mode === 'web' ? 'active' : ''}`} aria-current={mode === 'web' ? 'page' : undefined} to={servicePaths.web}>Siti web</Link>
      <Link className={`nav-media ${mode === 'media' ? 'active' : ''}`} aria-current={mode === 'media' ? 'page' : undefined} to={servicePaths.media}>Video & Slide</Link>
      <Link className={`nav-archivio ${mode === 'archivio' ? 'active' : ''}`} aria-current={mode === 'archivio' ? 'page' : undefined} to={servicePaths.archivio}>Archivio AI</Link>
      <Link className={`nav-forecasting ${mode === 'forecasting' ? 'active' : ''}`} aria-current={mode === 'forecasting' ? 'page' : undefined} to={servicePaths.forecasting}>Forecasting</Link>
      {/* pulsante Demo OS nascosto il 30/11/2026: le due demo restano raggiungibili dal link diretto */}
    </nav>
    <a className="station-button small nav-contact" href={contactHref} target="_blank" rel="noreferrer">Parliamone <ArrowUpRight size={16}/></a>
  </div></header>;
}

export function StationFooter() { return <footer className="station-footer"><div className="wrap footer-top"><Link to="/" aria-label="CSD Station homepage"><Brand/></Link><p>Tecnologia che lavora.<br/>Tempo che torna tuo.</p><div><a href="mailto:carlo@csd-station.it">carlo@csd-station.it <ArrowUpRight size={16}/></a><span>Dalla Toscana, in tutta Italia.</span></div></div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} CSD Station · Carlo Galli · P.IVA 01630510525</span><div><Link to="/privacy-policy/">Privacy</Link><Link to="/terms-of-service/">Termini</Link></div></div></footer>; }
function Eyebrow({children}: {children: React.ReactNode}) { return <div className="station-eyebrow"><span/>{children}</div>; }
const contactCopy = {
  automazioni: { id: 'booking', title: <>Partiamo da ciò che<br/>ti fa perdere tempo.</>, text: 'Raccontami su WhatsApp come lavori e dove perdi tempo. Capiamo insieme da dove cominciare.', href: processContact, cta: 'Parliamone su WhatsApp', note: 'Un contatto diretto con Carlo, senza appuntamento' },
  nfc: { id: 'nfc-booking', title: <>La tua prossima recensione<br/>inizia con un tap.</>, text: 'Scegli il formato. Alla configurazione pensiamo noi.', href: whatsapp('Ciao Carlo! Vorrei informazioni sui prodotti NFC di CSD Station.'), cta: 'Scrivimi su WhatsApp', note: 'Preventivo e dettagli di spedizione su richiesta' },
  web: { id: 'web-contatto', title: <>Raccontami la tua attività.<br/>Partiamo da lì.</>, text: 'Mandami il link del tuo sito o della tua scheda Google. Ti dico cosa farei e da quale formato partire.', href: webContact, cta: 'Scrivimi su WhatsApp', note: 'Nessun costo iniziale: paghi solo il canone' },
  training: { id: 'training-contatto', title: <>Il primo passo?<br/>Conoscere la tua realtà.</>, text: 'Raccontami che cosa fate e chi vorresti coinvolgere. Da qui capiamo quale training proporre.', href: trainingContact, cta: 'Scrivimi su WhatsApp', note: 'Partiamo da strumenti, persone e obiettivi' },
  lead: { id: 'lead-contatto', title: <>Da quanto tempo<br/>non vi sentite?</>, text: 'Raccontami che attività hai, da dove arrivano i contatti e quale risultato vorresti. Valutiamo se e come riaprire il dialogo.', href: leadContact, cta: 'Scrivimi su WhatsApp', note: 'Descrivi la lista, senza allegare dati dei contatti' },
  media: { id: 'media-contatto', title: <>Hai una presentazione<br/>da far muovere?</>, text: 'Mandami testi, dati o la bozza delle slide: ti dico cosa si può fare e in quanto tempo.', href: mediaContact, cta: 'Scrivimi su WhatsApp', note: '15 slide a 99 € · Video da 99 € al minuto' },
};
function Contact({mode = 'automazioni', href}: {mode?: Exclude<ServiceMode, 'archivio' | 'forecasting'>, href?: string}) { const c = contactCopy[mode]; return <section className={`contact-section ${mode !== 'automazioni' ? 'nfc-contact' : ''}`} id={c.id}><div className="wrap contact-inner"><div><Eyebrow>IL PROSSIMO PASSO È SEMPLICE</Eyebrow><h2>{c.title}</h2><p>{c.text}</p></div><div className="contact-actions"><a className="station-button" href={href ?? c.href} target="_blank" rel="noreferrer">{c.cta}<ArrowUpRight size={18}/></a><span>{c.note}</span><a className="contact-email" href="mailto:carlo@csd-station.it">Oppure scrivimi un’email <ArrowRight size={15}/></a></div></div></section>; }
function FAQ({mode = 'automazioni'}: {mode?: ServiceMode}) {
  return <section className="faq-section wrap"><div><Eyebrow>PRIMA DI COMINCIARE</Eyebrow><h2>Qualche risposta,<br/>senza complicazioni.</h2></div><ServiceAnswers mode={mode}/></section>;
}

function TimeCalculator() {
  const [minutes, setMinutes] = useState(30);
  const [people, setPeople] = useState(2);
  const [cost, setCost] = useState(20);
  const hours = minutes * people * 22 / 60;
  // il valore in euro è il tempo per il costo orario scelto da chi guarda: non è un risparmio promesso
  const value = Math.round(hours * cost / 10) * 10;
  return <div className="time-calculator"><div className="calc-top"><span><Activity size={16}/> IL TEMPO HA UN VALORE</span><small>SIMULAZIONE</small></div><div className="calc-content"><div><label htmlFor="minutes">Minuti ripetitivi al giorno <strong>{minutes} min</strong></label><input id="minutes" type="range" min="10" max="120" step="5" value={minutes} onChange={e => setMinutes(Number(e.target.value))}/><label htmlFor="people">Persone coinvolte <strong>{people}</strong></label><input id="people" type="range" min="1" max="10" value={people} onChange={e => setPeople(Number(e.target.value))}/><label htmlFor="cost">Costo di un’ora di lavoro <strong>{cost} €</strong></label><input id="cost" type="range" min="10" max="50" value={cost} onChange={e => setCost(Number(e.target.value))}/></div><div className="calc-result" aria-live="polite"><strong>{hours.toLocaleString('it-IT', {maximumFractionDigits: 1})}<span>ore / mese</span></strong><p>dedicate a queste attività</p><b className="calc-money">circa {value.toLocaleString('it-IT')} €<span>al mese, il valore di questo tempo</span></b></div></div><p className="calc-note">Stima su 22 giorni lavorativi e sul costo orario che indichi tu. È il valore del tempo impegnato, non un risparmio garantito: analizziamo insieme quale parte si può recuperare.</p></div>;
}
function Home() {
 return <>
  <HomeHero contact={processContact}/>
  <HomeStrip/>
  <div id="services"><ConsultingSolutions/></div>
  <section className="process-demo" id="demo"><div className="wrap"><div className="section-heading"><div><Eyebrow>ESEMPI DAL VIVO</Eyebrow><h2>Guarda il lavoro<br/><span>mettersi in ordine.</span></h2></div><p>Scegli il tuo settore: cosa c’è oggi, cosa fa Otto, cosa decidi tu.</p></div><WorkStory/><TimeCalculator/></div></section>
  <Method/>
  <About skills={skills}/>
  <FAQ/><Contact/>
 </>;
}
const compactQuery = '(max-width: 767px)';
// Video & Slide per ora è solo da computer: conta come telefono anche lo smartphone tenuto in orizzontale
const phoneQuery = '(max-width: 767px), (pointer: coarse) and (max-height: 500px)';
const subscribeTo = (query: string) => (callback: () => void) => {
 const media = window.matchMedia(query);
 media.addEventListener('change', callback);
 return () => media.removeEventListener('change', callback);
};
const subscribeCompact = subscribeTo(compactQuery), subscribePhone = subscribeTo(phoneQuery);

export default function Station() {
 const narrow = useSyncExternalStore(subscribeCompact, () => window.matchMedia(compactQuery).matches, () => false);
 const phone = useSyncExternalStore(subscribePhone, () => window.matchMedia(phoneQuery).matches, () => false);
 const location = useLocation();
 const mode = getServiceMode(location.pathname, location.search);
 const compact = narrow || ((mode === 'media' || mode === 'lead') && phone);
 useEffect(() => {
   if (location.hash) { const timer = setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' as ScrollBehavior : 'smooth'}), 50); return () => clearTimeout(timer); }
   window.scrollTo({top:0, behavior:'instant' as ScrollBehavior});
 }, [mode, location.pathname, location.hash, location.key]);
 useEffect(() => {
   const isDark = compact || mode === 'forecasting';
   const bg = mode === 'archivio' ? '#0c120e' : isDark ? '#152016' : mode === 'nfc' || mode === 'web' || mode === 'media' || mode === 'lead' || mode === 'training' ? '#131b13' : '#f6f7f2';
   document.documentElement.style.backgroundColor = bg;
   document.body.style.backgroundColor = bg;
 }, [compact, mode]);
 return <div className={`station-site ${mode === 'forecasting' ? 'forecasting-site' : mode === 'archivio' ? 'archivio-site' : mode === 'nfc' ? 'nfc-site' : mode === 'web' ? 'nfc-site web-site' : mode === 'media' ? 'nfc-site web-site media-site' : mode === 'lead' ? 'lead-site' : mode === 'training' ? compact ? 'training-site' : 'nfc-site training-desk' : ''} ${compact ? 'compact-site' : ''}`}><a className="station-skip" href="#main-content">Vai al contenuto</a><StationHeader/><main id="main-content">{mode === 'forecasting' ? compact ? <ForecastMobile/> : <ForecastPage/> : mode === 'archivio' ? compact ? <ArchiveMobile/> : <ArchivePage/> : mode === 'lead' ? compact ? <LeadMobile/> : <LeadPage><FAQ mode="lead"/><Contact mode="lead"/></LeadPage> : mode === 'training' ? compact ? <Training/> : <TrainingDesktop end={href => <><FAQ mode="training"/><Contact mode="training" href={href}/></>}/> : mode === 'media' ? compact ? <MediaMobile/> : <><div className="media-desktop"><MediaPage><FAQ mode="media"/><Contact mode="media"/></MediaPage></div><div className="media-phone"><MediaMobile fallback/></div></> : mode === 'web' ? compact ? <SitoSocialMobile/> : <SitoSocial><FAQ mode="web"/><Contact mode="web"/></SitoSocial> : compact ? mode === 'nfc' ? <MobileNfc products={products} whatsapp={whatsapp}/> : <MobileConsulting contact={processContact} skills={skills}/> : mode === 'nfc' ? <NfcPage whatsapp={whatsapp}><FAQ mode="nfc"/><Contact mode="nfc"/></NfcPage> : <Home/>}</main><StationFooter/></div>;
}
