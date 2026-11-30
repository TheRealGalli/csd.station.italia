import { ArrowDown, ArrowUpRight, Briefcase, Building2, Gem, ShoppingBag, UtensilsCrossed, Wrench } from 'lucide-react';
import portrait from '@/assets/profile-web.jpg';
import Otto3D from './Otto3D';
import './home-hero.css';

/** Hero della home: titolo corto, una riga di testo, un pulsante; a destra Otto in 3D, grande, che reagisce al cursore. */
export default function HomeHero({ contact }: { contact: string }) {
  return <section className="station-hero hh-hero">
    <div className="hero-ambient"/>
    <div className="wrap hero-layout hh-layout">
      <div className="hero-copy hh-copy">
        <div className="station-eyebrow"><span/>CONSULENZA AI E INFORMATICA PER PMI</div>
        <h1>Meno lavoro<br/>ripetitivo.<br/><span>Più possibilità.</span></h1>
        <p>Siti, card NFC, video, archivi e previsioni: Carlo li prepara su misura per la tua attività, con l’AI dove serve.</p>
        <div className="hero-actions">
          <a className="station-button" href={contact} target="_blank" rel="noreferrer">Troviamo da dove partire <ArrowUpRight size={18}/></a>
          <a className="text-link hh-more" href="#demo">Guarda gli esempi <ArrowDown size={16}/></a>
        </div>
        <div className="hero-note"><span className="avatar-mini"><img src={portrait} alt="Carlo Galli"/></span><span>Parli direttamente con Carlo.<br/><b>Rispondo io, su WhatsApp.</b></span></div>
      </div>

      <div className="hh-scene"><Otto3D/></div>
    </div>
  </section>;
}

// I mondi a cui Carlo si rivolge: gli stessi degli esempi del sito, gioielleria per prima.
const worlds = [
  { icon: Gem, label: 'Gioiellerie' },
  { icon: UtensilsCrossed, label: 'Ristoranti e bar' },
  { icon: ShoppingBag, label: 'Negozi' },
  { icon: Building2, label: 'Agenzie immobiliari' },
  { icon: Wrench, label: 'Officine e concessionarie' },
  { icon: Briefcase, label: 'Studi professionali' },
];

export function HomeStrip() {
  return <div className="expertise-strip hh-strip"><div className="wrap">
    <span>PENSATO PER</span>
    {worlds.map(({ icon: Icon, label }) => <b key={label}><Icon size={18} aria-hidden="true"/> {label}</b>)}
  </div></div>;
}
