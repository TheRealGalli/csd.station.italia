import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowUpRight, CircleCheck, Cpu, ListChecks, MessageCircle, ShieldCheck, Workflow } from 'lucide-react';
import portrait from '@/assets/profile-web.jpg';
import { useInView } from './motion';
import { OttoIcon } from './OttoIcon';
import './home-sections.css';

function Eyebrow({ children }: { children: React.ReactNode }) { return <div className="station-eyebrow"><span/>{children}</div>; }

// Le entrate si preparano solo dopo il montaggio: senza JavaScript (pagina prerenderizzata) tutto resta visibile.
function useEntrance<T extends HTMLElement>(threshold = 0.25) {
  const [ref, inView] = useInView<T>({ threshold });
  const [armed, setArmed] = useState(false);
  useEffect(() => setArmed(true), []);
  return [ref, `${armed ? 'hs-armed' : ''} ${inView ? 'hs-in' : ''}`] as const;
}
const order = (i: number) => ({ '--i': i }) as CSSProperties;

const steps = [
  { icon: MessageCircle, title: 'Ascoltiamo', text: 'Mi racconti come lavori e dove si perdono tempo e informazioni.' },
  { icon: ListChecks, title: 'Mettiamo ordine', text: 'Disegniamo il processo e scegliamo priorità e strumenti.' },
  { icon: Workflow, title: 'Colleghiamo', text: 'Automazioni, AI, software o hardware, con attenzione ad accessi e dati.' },
  { icon: CircleCheck, title: 'Verifichiamo', text: 'Proviamo il flusso, ti affianco nell’uso e miglioriamo insieme.' },
];

const tools = [
  { icon: () => <OttoIcon mood="read" size={22}/>, title: 'AI & ecosistema Google', text: 'Analisi dei dati, modelli predittivi e AI per il lavoro di ogni giorno.' },
  { icon: () => <Cpu size={22}/>, title: 'Software, hardware & NFC', text: 'Sistemi per raccogliere dati e tenere traccia di oggetti e attività.' },
  { icon: () => <ShieldCheck size={22}/>, title: 'Dati & privacy', text: 'Accessi e dati pensati dall’inizio. Per gli aspetti legali, professionisti abilitati.' },
];

function ToolsRow() {
  const [ref, state] = useEntrance<HTMLDivElement>(0.3);
  return <div ref={ref} className={`hs-tools ${state}`}>
    <div className="hs-tools-label">LA TECNOLOGIA GIUSTA,<br/>NEL POSTO GIUSTO</div>
    {tools.map(({ icon: Icon, title, text }, i) => <article key={title} style={order(i)}><span className="hs-tool-icon" aria-hidden="true"><Icon/></span><div><h3>{title}</h3><p>{text}</p></div></article>)}
  </div>;
}

/** Il metodo in quattro passi: la linea si disegna e i passi si accendono uno dopo l'altro. Con withCapabilities include le tre capacità. */
export function Method({ withCapabilities = true }: { withCapabilities?: boolean }) {
  const [ref, state] = useEntrance<HTMLOListElement>(0.35);
  return <section className="hs-method wrap" id="metodo" aria-labelledby="metodo-title">
    <div className="section-heading">
      <div><Eyebrow>IL METODO CSD STATION</Eyebrow><h2 id="metodo-title">Prima capiamo.<br/><span>Poi costruiamo.</span></h2></div>
      <p>Non serve avere già tutte le risposte. Anche un foglio bianco è un buon punto di partenza.</p>
    </div>
    <ol ref={ref} className={`hs-steps ${state}`}>
      <li className="hs-line" aria-hidden="true"><i/></li>
      {steps.map(({ icon: Icon, title, text }, i) => <li className="hs-step" key={title} style={order(i)}>
        <span className="hs-node" aria-hidden="true"><span className="hs-off"><Icon size={19}/></span><span className="hs-on"><Icon size={19}/></span></span>
        <div className="hs-step-txt"><small>0{i + 1}</small><h3>{title}</h3><p>{text}</p></div>
      </li>)}
    </ol>
    {withCapabilities && <ToolsRow/>}
  </section>;
}

/** Le tre capacità in una fascia a sé, se si preferisce tenerle separate dal metodo. */
export function Capabilities() {
  return <section className="hs-cap-band"><div className="wrap"><ToolsRow/></div></section>;
}

export function About({ skills }: { skills: string }) {
  const [ref, state] = useEntrance<HTMLElement>(0.3);
  return <section ref={ref} className={`about-section hs-about wrap ${state}`} id="about" aria-labelledby="about-title">
    <div className="portrait-wrap"><img src={portrait} alt="Carlo Galli, fondatore di CSD Station" loading="lazy"/><span><i/> IL TUO PUNTO DI RIFERIMENTO</span></div>
    <div className="about-copy">
      <Eyebrow>DIETRO LA STATION, UNA PERSONA</Eyebrow>
      <h2 id="about-title">Piacere, Carlo.<br/><span>Partiamo dal tuo lavoro.</span></h2>
      <p>Sono Carlo Galli, fondatore di CSD Station. Mi occupo di consulenza informatica, automazioni e intelligenza artificiale, con attenzione all’ecosistema Google.</p>
      <p>Mi interessa capire come funziona la tua attività e costruire qualcosa che ti serva ogni giorno. Dall’idea agli strumenti, hai un interlocutore diretto.</p>
      <a className="credential-link" href={skills} target="_blank" rel="noreferrer"><span className="google-g">G</span><span>Formazione e competenze Google<small>Esplora il mio profilo Google Skills</small></span><ArrowUpRight size={20}/></a>
    </div>
  </section>;
}
