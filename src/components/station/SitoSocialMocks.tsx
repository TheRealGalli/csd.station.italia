// Mockup della pagina Siti web. Misure in em: la scala la decide chi li ospita.
// Sono le anteprime originali, rimesse il 30/11/2026 perché Carlo le preferisce a quelle con l'orologio.

// Sito standard: una pagina negozio, senza marchio.
function Shop() {
  return <div className="mk-page mk-shop">
    <div className="mk-nav"><i className="mk-logo"/><span/><span/><span/><b className="mk-cart"/></div>
    <div className="mk-banner"><div><span className="l1"/><span className="l2"/><em/></div></div>
    <div className="mk-products">{[0, 1, 2, 3].map(i => <div key={i}><i className={`p${i}`}/><span/><b/></div>)}</div>
  </div>;
}

// Sito motion: un piccolo video in loop fatto con Remotion (sorgente in "sito react/accendi-la-station/src/SiteMotion.tsx").
export function MotionVideo() {
  return <video className="mk-motion" src="/sito-social/site-motion.mp4" poster="/sito-social/site-motion.jpg" autoPlay muted loop playsInline preload="metadata" aria-hidden="true"/>;
}

export function SiteMock() {
  return <div className="mk-browser" aria-hidden="true">
    <div className="mk-bar"><i/><i/><i/><span>la-tua-attivita.it</span></div>
    <Shop/>
  </div>;
}
