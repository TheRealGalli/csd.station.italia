#!/usr/bin/env node
// Rifà la foto di Otto 3D usata come segnaposto nell'hero (public/otto-3d.webp).
// La foto la scatta lo stesso codice del modello: apre la home con ?otto-foto (il modello resta fermo sul primo fotogramma),
// ritaglia dal canvas il riquadro occupato dalla foto e lo salva in WebP con trasparenza.
//
//   npm run dev                      (in un altro terminale: serve la home su http://localhost:8080)
//   node scripts/otto-foto.mjs       [--url http://localhost:8080] [--qualita 0.9] [--uscita public/otto-3d.webp]
//
// Non gira nella build: si lancia a mano quando il modello cambia (forma, colori, luci, posa di riposo).
// Chrome viene chiuso e la cartella temporanea del profilo cancellata sempre, anche in caso di errore.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; };
const url = opt('url', 'http://localhost:8080').replace(/\/$/, ''), qualita = Number(opt('qualita', 0.9));
const uscita = resolve(ROOT, opt('uscita', 'public/otto-3d.webp'));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dorme = ms => new Promise(r => setTimeout(r, ms));

const profilo = mkdtempSync(join(tmpdir(), 'otto-foto-'));
const porta = 9300 + Math.floor(Math.random() * 300);
let chrome, ws, esito = 0;
try {
  // GPU vera (Metal): la foto deve avere la stessa resa di chi guarda il sito
  chrome = spawn(CHROME, ['--headless=new', '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu', `--remote-debugging-port=${porta}`, '--remote-allow-origins=*',
    `--user-data-dir=${profilo}`, '--window-size=1440,900', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disk-cache-size=1', 'about:blank'], { stdio: 'ignore' });
  let pagina;
  for (let i = 0; i < 60 && !pagina; i++) { try { pagina = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(x => x.type === 'page'); } catch { /* Chrome si sta avviando */ } if (!pagina) await dorme(250); }
  if (!pagina) throw new Error('Chrome non risponde');
  ws = new WebSocket(pagina.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.addEventListener('open', ok); ws.addEventListener('error', () => no(new Error('collegamento a Chrome non riuscito'))); });
  let id = 0; const attese = new Map();
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && attese.has(m.id)) { attese.get(m.id)(m); attese.delete(m.id); } });
  const invia = (method, params = {}) => new Promise((ok, no) => { const k = ++id; attese.set(k, m => m.error ? no(new Error(method + ': ' + m.error.message)) : ok(m.result)); ws.send(JSON.stringify({ id: k, method, params })); setTimeout(() => { if (attese.delete(k)) no(new Error('nessuna risposta: ' + method)); }, 30000); });
  const valuta = async s => { const r = await invia('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };

  await invia('Page.enable'); await invia('Runtime.enable');
  // la misura più grande dell'hero (da 1151 px in su), a densità 2
  await invia('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  await invia('Page.navigate', { url: `${url}/?otto-foto` });
  let pronto = false;
  for (let i = 0; i < 80 && !pronto; i++) { await dorme(250); pronto = await valuta(`!!document.querySelector('.o3d.is-3d canvas')`).catch(() => false); }
  if (!pronto) throw new Error(`il modello non è partito su ${url}/?otto-foto (server acceso? WebGL attivo?)`);
  await dorme(1500);   // fine dell'entrata dell'hero e dei font: il riquadro è alla sua misura

  // Il ritaglio è il posto occupato dalla foto nella pagina, letto in pixel del canvas: nessuna misura copiata qui.
  // Si legge il canvas subito dopo il suo disegno, nello stesso fotogramma (il buffer WebGL non viene conservato).
  const dati = await valuta(`(async () => {
    const c = document.querySelector('.o3d canvas'), f = document.querySelector('.o3d-foto');
    const rc = c.getBoundingClientRect(), rf = f.getBoundingClientRect(), k = c.width / rc.width;
    const x = Math.round((rf.left - rc.left) * k), y = Math.round((rf.top - rc.top) * k), w = Math.round(rf.width * k), h = Math.round(rf.height * k);
    const t = document.createElement('canvas'); t.width = w; t.height = h; const g = t.getContext('2d');
    for (let giro = 0; giro < 20; giro++) {
      await new Promise(r => requestAnimationFrame(r));
      g.clearRect(0, 0, w, h); g.drawImage(c, x, y, w, h, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data; let pieni = 0; for (let i = 3; i < d.length; i += 4000) if (d[i] > 250) pieni++;
      if (pieni > 20) return { w, h, attesi: [Number(f.getAttribute('width')), Number(f.getAttribute('height'))], webp: t.toDataURL('image/webp', ${qualita}) };
    }
    return null;
  })()`);
  if (!dati) throw new Error('canvas vuoto: fotogramma non letto');
  if (dati.w !== dati.attesi[0] || dati.h !== dati.attesi[1]) console.warn(`attenzione: ritaglio ${dati.w}×${dati.h}, ma <img> dichiara ${dati.attesi.join('×')} (aggiornare FOTO_* in Otto3D.tsx)`);
  const buf = Buffer.from(dati.webp.split(',')[1], 'base64');
  writeFileSync(uscita, buf);
  console.log(`${uscita}  ${dati.w}×${dati.h}  ${(buf.length / 1024).toFixed(1)} KB  (qualità ${qualita})`);
} catch (e) {
  console.error('Foto non fatta:', e.message); esito = 1;
} finally {
  try { ws?.close(); } catch { /* già chiuso */ }
  if (chrome && chrome.exitCode === null) { const uscito = new Promise(r => chrome.once('exit', r)); chrome.kill('SIGKILL'); await Promise.race([uscito, dorme(3000)]); }
  await dorme(300);
  rmSync(profilo, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit(esito);
