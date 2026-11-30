/* CSD POP · sito d'esempio (Concept). JavaScript senza librerie.
   Il gesto della presentazione Prodotto diventa scorrimento: il palco dei gusti resta fermo, e ogni gusto entra con la scia
   del suo colore che attraversa lo schermo e si ritira lasciando la lattina nuova. La luce dietro la lattina dell'hero è
   PrismaticBurst di React Bits (stesse impostazioni della presentazione), portata qui senza React, a 30 fotogrammi e a risoluzione ridotta. */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TELEFONO = () => innerWidth <= 760;
const DITO = matchMedia('(pointer: coarse)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- dati (inventati, dichiarati dal «Concept») ----------
const G = [
 { id:'original', nome:'Original', gusto:'Limone & Lime', titolo:['Original.','Sempre POP.'], corpo:'Il primo sorso ha una firma. Agrumi, segni decisi, zero timidezza.', ingr:['Limone','Lime'], acc:'#C7F33D', sec:'#78A921', ink:'#24300c', img:'01-original.webp', frutta:['fetta-limone','fetta-lime','fetta-limone','fetta-lime'], succo:12, kcal:36, carb:8.9, zuc:8.7, lista:'Acqua, zucchero di canna, succo di limone e di lime da concentrato (12%), anidride carbonica, acido citrico, aromi naturali.' },
 { id:'arancia', nome:'Arancia Rossa', gusto:'Arancia Rossa', titolo:['Arancia','rossa.'], corpo:'Il lato rosso degli agrumi. Un carattere che si fa vedere.', ingr:['Arancia rossa'], acc:'#FF622F', sec:'#9B2432', ink:'#381a12', img:'02-arancia.webp', frutta:['fetta-arancia','fetta-arancia',null,'fetta-arancia'], succo:15, kcal:39, carb:9.6, zuc:9.3, lista:"Acqua, zucchero di canna, succo d'arancia rossa da concentrato (15%), anidride carbonica, acido citrico, aromi naturali." },
 { id:'mango', nome:'Mango & Passion Fruit', gusto:'Mango & Passion Fruit', titolo:['Mango.','Passion fruit.'], corpo:'Due frutti, un incontro acceso. Il nostro lato tropicale.', ingr:['Mango','Passion fruit'], acc:'#FFC83D', sec:'#79489C', ink:'#352306', img:'03-mango.webp', frutta:['mango',null,'mango',null], succo:12, kcal:40, carb:9.8, zuc:9.6, lista:'Acqua, zucchero di canna, purea di mango (8%), succo di frutto della passione (4%), anidride carbonica, acido citrico, aromi naturali.' },
 { id:'frutti', nome:'Frutti Rossi', gusto:'Frutti Rossi', titolo:['Frutti rossi.','Fuori riga.'], corpo:'Lampone e ribes, disegnati forti. Il rosa ha qualcosa da dire.', ingr:['Lampone','Ribes'], acc:'#EF3C91', sec:'#781E46', ink:'#3a1028', img:'04-frutti-rossi.webp', frutta:['lampone-1','lampone-2','lampone-1','lampone-2'], succo:10, kcal:35, carb:8.6, zuc:8.4, lista:'Acqua, zucchero di canna, succo di lampone e di ribes da concentrato (10%), anidride carbonica, acido citrico, aromi naturali.' },
 { id:'uva', nome:'Uva Nera', gusto:'Uva Nera', titolo:['Uva nera.','Lato intenso.'], corpo:'Viola pieno, segni compatti. Un gusto con il suo carattere.', ingr:['Uva nera'], acc:'#A17AFF', sec:'#57328E', ink:'#291c45', img:'05-uva.webp', frutta:['uva','acino','acino','uva'], succo:14, kcal:41, carb:10.1, zuc:9.9, lista:"Acqua, zucchero di canna, succo d'uva nera da concentrato (14%), anidride carbonica, acido citrico, aromi naturali." },
 { id:'anguria', nome:'Anguria & Menta', gusto:'Anguria & Menta', titolo:['Anguria.','Menta fresca.'], corpo:'Uno spicchio di colore. Una foglia cambia il ritmo.', ingr:['Anguria','Menta'], acc:'#22CDB6', sec:'#ED6B93', ink:'#123f36', img:'06-anguria.webp', frutta:['anguria-1','anguria-2','anguria-2',null], succo:12, kcal:33, carb:8.1, zuc:7.9, lista:"Acqua, zucchero di canna, succo d'anguria (12%), anidride carbonica, acido citrico, estratto di menta, aromi naturali." },
 { id:'pesca', nome:'Pesca & Zenzero', gusto:'Pesca & Zenzero', titolo:['Pesca.','Zenzero vivo.'], corpo:'Una coppia fuori dagli schemi. Il finale ha una nota tutta sua.', ingr:['Pesca','Zenzero'], acc:'#FFAC83', sec:'#A75A38', ink:'#462519', img:'07-pesca.webp', frutta:['pesca',null,'pesca',null], succo:12, kcal:37, carb:9.1, zuc:8.9, lista:'Acqua, zucchero di canna, purea di pesca (12%), anidride carbonica, acido citrico, estratto di zenzero, aromi naturali.' }
];
const corto = ['Original','Arancia','Mango','Frutti rossi','Uva','Anguria','Pesca'];
const A = n => 'assets/' + n, FR = n => 'assets/cut/' + n + '.webp';
// posti della frutta sul palco, in percentuale: computer intorno alla lattina, telefono ai lati
const POSTI = {
 computer:[{x:84,y:6,w:15,r:-14},{x:88,y:50,w:13,r:18},{x:52,y:66,w:11,r:-8},{x:58,y:4,w:9,r:12}],
 // telefono: ai lati, o tutta dentro o fuori per più di un terzo, mai «di poco»
 telefono:[{x:-12,y:44,w:30,r:-12},{x:82,y:40,w:30,r:14},{x:2,y:68,w:22,r:10},{x:86,y:68,w:24,r:-10}]
};
const decodifica = new Map();
const pronta = src => { if (!decodifica.has(src)) { const i = new Image(); i.src = src; decodifica.set(src, i.decode().catch(() => {})); } return decodifica.get(src); };
// lattine in due misure: 400 px di larghezza per il telefono e per gli schermi a densità 1, 658 px per i computer a densità 2.
// Stessa regola del <picture> dell'hero, così la lattina Original si scarica una volta sola.
const PICCOLA = matchMedia('(max-width:760px),(max-resolution:1.49dppx)');
const L = (g, piccola = PICCOLA.matches) => A(piccola ? g.img.replace('.webp', '-400.webp') : g.img);
// un gusto è pronto quando lattina e frutta sono scaricate e decodificate: prima non si mostra mai
const prepara = g => Promise.all([pronta(L(g)), ...g.frutta.filter(Boolean).map(n => pronta(FR(n)))]);

// ---------- il sito che ospita: saluto e pausa ----------
let attivo = true;
const accendi = on => { attivo = on; document.documentElement.classList.toggle('fermo', !on); luce.sveglia(); };
if (window.parent !== window) {
 addEventListener('message', e => { if (e.source === window.parent && e.data && e.data.csd === 'active') accendi(!!e.data.on); });
 try { window.parent.postMessage({ csd: 'hello' }, location.origin); } catch (_) {}
}

// ---------- avviso dei pulsanti finti ----------
const avviso = $('#avviso'); let tAvviso = 0;
document.addEventListener('click', e => {
 const b = e.target.closest('[data-finto]'); if (!b) return;
 e.preventDefault(); avviso.textContent = b.dataset.finto; avviso.classList.add('su');
 clearTimeout(tAvviso); tAvviso = setTimeout(() => avviso.classList.remove('su'), 3400);
});
document.addEventListener('click', e => { const a = e.target.closest('a[href="#privacy"],a[href="#cookie"]'); if (!a) return; e.preventDefault(); avviso.textContent = 'Esempio: nel sito vero qui ci sono le pagine ' + (a.hash === '#privacy' ? 'della privacy.' : 'dei cookie. Questo sito non ne usa.'); avviso.classList.add('su'); clearTimeout(tAvviso); tAvviso = setTimeout(() => avviso.classList.remove('su'), 3400); });

// ---------- menu ----------
const menu = $('#menu'), menuTasto = $('#menuTasto');
menuTasto.addEventListener('click', () => { const ap = !menu.classList.contains('aperto'); menu.classList.toggle('aperto', ap); menuTasto.setAttribute('aria-expanded', ap); menuTasto.textContent = ap ? 'Chiudi' : 'Menu'; });
menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('aperto'); menuTasto.setAttribute('aria-expanded', false); menuTasto.textContent = 'Menu'; } });
const voci = new Map($$('.menu a').map(a => [a.hash.slice(1), a]));
const ioMenu = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { voci.forEach(a => a.classList.remove('attivo')); const a = voci.get(e.target.id === 'servizi' ? 'dove' : e.target.id); if (a) a.classList.add('attivo'); } }), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => ioMenu.observe(s));

// ---------- comparse ----------
const ioSvela = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); ioSvela.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('.svela').forEach(el => ioSvela.observe(el));
// animazioni continue ferme quando la parte non si vede
const ioSpento = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('spento', !e.isIntersecting)));
$$('.hero,.gusti,.storia').forEach(el => ioSpento.observe(el));

// ---------- il POP della lattina ----------
const faiPop = b => { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); };
$$('.lattina-tocco').forEach(b => { b.addEventListener('click', () => faiPop(b)); b.addEventListener('animationend', e => { if (e.animationName === 'pop') b.classList.remove('pop'); }); });

// ---------- GUSTI ----------
const gusti = $('#gusti'), palco = $('#palco'), testi = $('#gustoTesti'), lattina = $('#gustoLattina'), img = $('#gustoImg'), scia = $('#scia'), frutta = $('#frutta');
const selTasti = $('#selTasti'), selNome = $('#selNome');
G.forEach((g, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', i === 0); b.setAttribute('aria-label', g.nome); b.innerHTML = `<i style="background:${g.acc}"></i><span>${corto[i]}</span>`; b.addEventListener('click', () => salta(i)); selTasti.append(b); });
const fruttaImg = [0, 1, 2, 3].map(() => { const i = document.createElement('img'); i.alt = ''; i.decoding = 'sync'; frutta.append(i); return i; });
function posaFrutta() { const p = TELEFONO() ? POSTI.telefono : POSTI.computer; fruttaImg.forEach((im, k) => { const f = p[k]; Object.assign(im.style, { left: f.x + '%', top: f.y + '%', width: f.w + '%', rotate: f.r + 'deg', animationDelay: -k * 1.7 + 's' }); }); }
let mostrato = 0, voluto = 0, inCorsa = false, palcoVisibile = false;
function mostra(i, dir) {
 const g = G[i];
 gusti.style.setProperty('--acc', g.acc); gusti.style.setProperty('--sec', g.sec); gusti.style.setProperty('--inchiostro', g.ink);
 $('#gustoNumero').textContent = `I gusti · ${String(i + 1).padStart(2, '0')} / 07`;
 $('#gustoTitolo').innerHTML = g.titolo.map(t => `<span>${t}</span>`).join('');
 $('#gustoCorpo').textContent = g.corpo;
 $('#gustoIngr').innerHTML = g.ingr.map(t => `<li>${t}</li>`).join('');
 img.src = L(g); img.alt = `Lattina CSD POP ${g.nome}`; $('#gustoPop').setAttribute('aria-label', `Fai POP con ${g.nome}`);
 fruttaImg.forEach((im, k) => { const n = g.frutta[k]; im.style.display = n ? '' : 'none'; if (n) im.src = FR(n); });
 selNome.textContent = `${g.nome}${g.nome === g.gusto ? '' : ' · ' + g.gusto}`;
 [...selTasti.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
 mostrato = i; dentro(i);
 if (dir) { for (const el of [testi, lattina]) { el.classList.remove('entra', 'indietro'); void el.offsetWidth; el.classList.add('entra'); if (dir < 0) el.classList.add('indietro'); } }
}
// la scia: una forma piena del colore del gusto nuovo, col retino, le righe di velocità e il nome; il frutto vero sulla punta
function disegnaScia(g, dir) {
 const W = palco.clientWidth, H = palco.clientHeight, BW = Math.round(W * 1.9), b = Math.min(260, W * .3), w = Math.min(40, H * .05);
 const tel = TELEFONO(), fs = tel ? 62 : Math.min(170, W * .13);
 const d = `M ${b} -40 C ${b * .45} ${H * .18} 0 ${H * .38 + w} 0 ${H * .5} S ${b * .45} ${H * .86} ${b} ${H + 40} L ${BW - 60} ${H + 40} C ${BW - 34} ${H * .75} ${BW + 70} ${H * .6} ${BW} ${H * .5} S ${BW - 90} ${H * .18} ${BW - 60} -40 Z`;
 const righe = [.16, .31, .47, .63, .8].map((y, k) => `<rect x="${b + 120 + (k * 211) % (BW * .5)}" y="${H * y - 4}" width="${300 + (k * 137) % 400}" height="${k % 2 ? 6 : 11}" rx="5" fill="#fffbe8" opacity=".55"/>`).join('');
 const fr = g.frutta.find(Boolean), R = tel ? 80 : Math.min(150, H * .22);
 scia.style.width = BW + 'px';
 scia.innerHTML = `<svg viewBox="0 0 ${BW} ${H}" aria-hidden="true"><g ${dir < 0 ? `transform="translate(${BW} 0) scale(-1 1)"` : ''}>
  <defs><pattern id="pp" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><circle cx="7" cy="7" r="4.8" fill="${g.sec}"/></pattern><clipPath id="cp"><path d="${d}"/></clipPath></defs>
  <path d="${d}" fill="${g.acc}"/><g clip-path="url(#cp)"><rect width="${BW}" height="${H}" fill="url(#pp)" opacity=".3"/>${righe}</g>
  <path d="${d}" fill="none" stroke="#14160e" stroke-width="9" stroke-linejoin="round"/></g>
  <text x="${BW * .45}" y="${H * .5}" text-anchor="middle" dominant-baseline="central" font-family="PopSans,Arial,sans-serif" font-weight="800" font-size="${fs}" letter-spacing="-4" fill="${g.ink}" opacity=".9" transform="rotate(${-dir * 4} ${BW * .45} ${H * .5})">${g.nome.toUpperCase()}</text>
 </svg><img src="${FR(fr)}" alt="" style="position:absolute;top:${H / 2 - R}px;${dir > 0 ? 'left' : 'right'}:${-R * .6}px;width:${R * 2}px;height:auto">`;
 return { W, BW };
}
async function corri() {
 if (inCorsa || voluto === mostrato) return;
 inCorsa = true;
 const da = mostrato, a = voluto, dir = a > da ? 1 : -1, g = G[a];
 vicini(a);
 // finché il gusto nuovo non è pronto resta quello di prima, intero; se nel frattempo ne è stato chiesto un altro, si passa a quello
 await prepara(g);
 if (voluto !== a) { inCorsa = false; corri(); return; }
 if (RIDOTTO || !palcoVisibile || !attivo) { mostra(a, 0); inCorsa = false; if (voluto !== mostrato) corri(); return; }
 const { W, BW } = disegnaScia(g, dir), veloce = Math.abs(voluto - da) > 1, durata = veloce ? 700 : 950;
 scia.style.visibility = 'visible';
 const inizio = dir > 0 ? W : -BW, fine = dir > 0 ? -BW : W;
 const anim = scia.animate([{ transform: `translateX(${inizio}px)` }, { transform: `translateX(${fine}px)` }], { duration: durata, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
 const frutto = scia.querySelector('img');
 if (frutto) frutto.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${-dir * 200}deg)` }], { duration: durata, easing: 'linear' });
 lattina.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-dir * 240}px) translateY(-20px) rotate(${-dir * 18}deg) scale(.94)`, opacity: 1 }], { duration: durata * .42, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }).finished.catch(() => {});
 // a metà corsa la scia copre tutto il palco: si cambia gusto lì sotto, con l'ultimo gusto chiesto
 setTimeout(() => requestAnimationFrame(() => { lattina.getAnimations().forEach(x => x.cancel()); mostra(a, dir); }), durata * .5);
 await anim.finished.catch(() => {});
 scia.style.visibility = 'hidden'; anim.cancel(); scia.innerHTML = '';
 inCorsa = false;
 if (voluto !== mostrato) corri();
}
function salta(i) {
 const passo = (gusti.offsetHeight - palco.offsetHeight) / 6;
 // lo stesso punto in cui il palco aggancia il gusto i
 const top = gusti.offsetTop - parseFloat(getComputedStyle(palco).top) + i * passo;
 voluto = i; corri();
 window.scrollTo({ top, behavior: 'instant' });
}
new IntersectionObserver(es => { palcoVisibile = es[0].isIntersecting && es[0].intersectionRatio > .35; }, { threshold: [0, .35, .6] }).observe(palco);

// ---------- COSA C'È DENTRO ----------
const mini = $('#miniGusti'), dImg = $('#dentroImg'); let dentroGusto = -1;
G.forEach((g, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', g.acc); b.setAttribute('aria-label', g.nome); b.setAttribute('aria-pressed', i === 0); b.addEventListener('click', () => dentro(i, true)); mini.append(b); });
const f1 = n => n.toFixed(1).replace('.', ',');
function dentro(i, gesto) {
 if (i === dentroGusto) return; dentroGusto = i;
 const g = G[i], s = $('.dentro');
 s.style.setProperty('--acc', g.acc);
 [...mini.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
 $('#schedaNome').textContent = g.nome === g.gusto ? g.nome : `${g.nome} · ${g.gusto}`;
 $('#schedaIngr').innerHTML = '<b>Ingredienti:</b> ' + g.lista;
 const kj = Math.round(g.kcal * 4.184), riga = (n, a, b, c = '') => `<tr${c ? ` class="${c}"` : ''}><th scope="row"${c === 'rientro' ? ' class="rientro"' : ''}>${n}</th><td>${a}</td><td>${b}</td></tr>`;
 $('#schedaValori').innerHTML = riga('Energia', `${kj} kJ`, `${Math.round(kj * 3.3)} kJ`) + riga('<span class="vh">Energia</span>', `${g.kcal} kcal`, `${Math.round(g.kcal * 3.3)} kcal`, 'segue') + riga('Grassi', '0 g', '0 g') + riga('Carboidrati', f1(g.carb) + ' g', f1(g.carb * 3.3) + ' g') + riga('di cui zuccheri', f1(g.zuc) + ' g', f1(g.zuc * 3.3) + ' g', 'rientro') + riga('Proteine', '0 g', '0 g') + riga('Sale', '0,01 g', '0,03 g');
 $('#puntoSucco').textContent = g.succo + '%';
 dImg.src = L(g); dImg.alt = `Lattina CSD POP ${g.nome}`;
 if (gesto && !RIDOTTO) { dImg.classList.remove('cambia'); void dImg.offsetWidth; dImg.classList.add('cambia'); }
}

// ---------- ORDINA E RITIRA (vetrina: niente acquisto) ----------
let pacco = 12; const scelti = new Set([0, 1, 3]), misti = $('#misti');
const nomeCorto = ['Original','Arancia rossa','Mango','Frutti rossi','Uva nera','Anguria','Pesca'];
const conto = () => { const nomi = [...scelti].sort((a, b) => a - b).map(k => nomeCorto[k]).join(', '); $('#ritiroConto').innerHTML = `<b>${pacco} lattine · ${scelti.size} ${scelti.size === 1 ? 'gusto' : 'gusti'}</b> <span>${nomi}</span>`; };
G.forEach((g, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', g.acc); b.setAttribute('aria-label', g.nome); b.setAttribute('aria-pressed', scelti.has(i)); b.addEventListener('click', () => { if (scelti.has(i)) { if (scelti.size > 1) scelti.delete(i); } else scelti.add(i); b.setAttribute('aria-pressed', scelti.has(i)); conto(); }); misti.append(b); });
$$('.pacchi button').forEach(b => b.addEventListener('click', () => { pacco = +b.dataset.pacco; $$('.pacchi button').forEach(x => x.setAttribute('aria-checked', x === b)); conto(); }));
conto();

// ---------- la fila della storia: sette lattine che si aprono a ventaglio scorrendo ----------
const fila = $('#fila');
const filaImg = G.map((g, k) => { const i = document.createElement('img'); i.src = L(g, true); i.alt = ''; i.loading = 'lazy'; i.width = 658; i.height = 1150; i.style.zIndex = 10 - Math.abs(k - 3); fila.append(i); return i; });

// ---------- movimento legato allo scorrimento: un solo giro di calcolo per fotogramma ----------
const heroL = $('#heroLattina'), heroN = $('#heroNuvola'), dL = $('#dentroLattina');
let chiesto = false;
function scorri() {
 chiesto = false;
 const y = scrollY, vh = innerHeight;
 // hero: la lattina sale e ruota piano, la nuvola resta indietro
 const hp = clamp(y / Math.max(1, heroL.parentElement.offsetHeight), 0, 1);
 // da telefono la nuvola resta ferma: il foglietto sotto di lei non deve scivolare sui pulsanti
 if (!RIDOTTO) { heroL.style.transform = `translate3d(0,${-hp * 70}px,0) rotate(${hp * 9}deg)`; heroN.style.transform = TELEFONO() ? '' : `translate3d(0,${hp * 50}px,0)`; }
 // gusti: quale gusto chiede lo scorrimento
 const rg = gusti.getBoundingClientRect(), corsa = gusti.offsetHeight - palco.offsetHeight;
 const p = clamp((palco.getBoundingClientRect().top - rg.top) / Math.max(1, corsa), 0, 1);
 const i = clamp(Math.round(p * 6), 0, 6);
 if (i !== voluto) { voluto = i; corri(); }
 // cosa c'è dentro: la lattina si raddrizza entrando
 const rd = dL.getBoundingClientRect(), q = clamp((vh - rd.top) / (vh + rd.height), 0, 1);
 if (!RIDOTTO) dImg.style.transform = `translate3d(0,${(.5 - q) * 110}px,0) rotate(${(.5 - q) * 18}deg)`;
 // storia: il ventaglio
 const rf = fila.getBoundingClientRect(), f = RIDOTTO ? 1 : clamp((vh - rf.top) / (rf.height + vh * .45), 0, 1), ang = TELEFONO() ? 9 : 11;
 const ap = 1 - Math.pow(1 - f, 3);
 filaImg.forEach((im, k) => { const o = k - 3; im.style.transform = `translate3d(0,${(1 - ap) * 60}px,0) rotate(${o * ang * ap}deg)`; });
}
const chiedi = () => { if (!chiesto) { chiesto = true; requestAnimationFrame(scorri); } };
addEventListener('scroll', chiedi, { passive: true });
// punti di aggancio dei gusti (sito.css, .agganci): uno per gusto, al centro del suo tratto di scorrimento
let passoGusti = 1;
const posaAgganci = () => { passoGusti = (gusti.offsetHeight - palco.offsetHeight) / 6; gusti.style.setProperty('--passo', passoGusti + 'px'); };
// aggancio pieno (mandatory) solo mentre lo scorrimento è fermo su un gusto; si decide a scorrimento finito, mai durante un gesto
const radice = document.documentElement;
let pieno = false, tFermo = 0;
const metti = on => { if (on !== pieno) { pieno = on; radice.classList.toggle('aggancio-pieno', on); } };
function fermo() {
 clearTimeout(tFermo);
 if (!DITO) return; // solo col dito: da computer la rotella a scatti resterebbe ferma ai bordi dei gusti (vale anche col movimento ridotto)
 const m0 = gusti.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(palco).top) || 0), y = scrollY;
 metti(y >= m0 - 2 && y <= m0 + 6 * passoGusti + 2);
}
if ('onscrollend' in window) addEventListener('scrollend', fermo);
// dove scrollend non c'è (Safari fino a poco fa): scorrimento fermo da 200 ms
addEventListener('scroll', () => { clearTimeout(tFermo); tFermo = setTimeout(fermo, 200); }, { passive: true });
// un'ancora (menu, pulsanti dell'hero, «salta ai gusti») porta dove vuole: prima si torna all'aggancio per vicinanza
document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) metti(false); }, true);
addEventListener('resize', () => { posaFrutta(); posaAgganci(); luce.misura(); chiedi(); });

// ---------- luce dell'hero: PrismaticBurst (React Bits), solo computer ----------
const luce = (() => {
 const canvas = $('#luce'), hero = $('.hero'), vuoto = { sveglia() {}, misura() {} };
 if (RIDOTTO || DITO || TELEFONO()) { canvas.remove(); return vuoto; }
 const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
 if (!gl) { canvas.remove(); return vuoto; }
 const VS = `#version 300 es
in vec2 aPosition;void main(){gl_Position=vec4(aPosition,0.,1.);}`;
 // shader di PrismaticBurst, ridotto a ciò che la presentazione usa: animazione «rotate», 14 raggi, niente distorsione,
 // niente puntatore; il rumore è fermo (tempo bloccato) perché una grana che cambia a ogni fotogramma fa vibrare la luce
 const FS = `#version 300 es
precision highp float;uniform vec2 uResolution;uniform float uPhase;uniform float uIntensity;uniform mat3 uOrient;uniform vec2 uOffset;uniform sampler2D uGradient;uniform float uRayWidth;uniform float uCenterFade;out vec4 outColor;
float hash21(vec2 p){p=floor(p);float f=52.9829189*fract(dot(p,vec2(.065,.005)));return fract(f);}
float noise(vec2 p){p=mod(p,1024.);vec2 q=mat2(.8,-.5,.5,.8)*p;return .4*hash21(q)+.25*hash21(q*2.+17.)+.2*hash21(q*4.+47.)+.1*hash21(q*8.+113.)+.05*hash21(q*16.+191.);}
float edgeFade(vec2 frag,vec2 res,vec2 off){vec2 c=frag-.5*res-off;float x=clamp(length(c)/(.5*min(res.x,res.y)*uCenterFade),0.,1.);float q=x*x*x*(x*(x*6.-15.)+10.);float s=pow(q*.5,1.5);float tail=1.-pow(1.-s,2.);return clamp(mix(s,tail,.2),0.,1.);}
void main(){vec2 frag=gl_FragCoord.xy;float t=uPhase;vec2 cen=2.*(frag-uOffset)-uResolution;vec3 dir=normalize(vec3(cen,uResolution.y));float mt=0.;vec3 col=vec3(0.);float n=noise(frag);float edge=.5-.35*(uRayWidth-1.);
for(int i=0;i<44;++i){vec3 P=mt*dir;P.z-=2.;float rad=length(P);vec3 Pl=uOrient*(P*(10./max(rad,1e-6)));float st=min(rad-.3,n*.03)+.1;
float rp=smoothstep(edge,edge+.2,sin(Pl.x+cos(Pl.y)*cos(Pl.z))*sin(Pl.z+sin(Pl.y)*cos(Pl.x+t)));float comb=pow(.5+.5*cos(14.*atan(Pl.y,Pl.x)),3.);rp*=smoothstep(.15,.95,comb);
float saw=fract(mt*.25);vec3 sp=2.*texture(uGradient,vec2(saw*saw*(3.-2.*saw),.5)).rgb;col+=(.05/(.4+st))*smoothstep(5.,0.,rad)*sp*rp;mt+=st;}
col*=edgeFade(frag,uResolution,uOffset)*uIntensity;col=clamp(col,0.,1.);outColor=vec4(col,max(col.r,max(col.g,col.b)));}`;
 const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
 const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'aPosition'); gl.linkProgram(pr);
 if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { canvas.remove(); return vuoto; }
 gl.useProgram(pr);
 const u = n => gl.getUniformLocation(pr, n);
 const buf = gl.createBuffer(), vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
 const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
 gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 3, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 251, 232, 255, 199, 243, 61, 255, 255, 251, 232, 255]));
 [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
 gl.uniform1i(u('uGradient'), 0); gl.uniform1f(u('uIntensity'), 1.6); gl.uniform1f(u('uRayWidth'), .55); gl.uniform1f(u('uCenterFade'), .5);
 const SCALA = .35; let fase = 0, ultimo = 0, raf = 0, visibile = true, ox = 0, oy = 0;
 function misura() {
  const w = hero.clientWidth, h = hero.clientHeight; canvas.width = Math.max(1, Math.round(w * SCALA)); canvas.height = Math.max(1, Math.round(h * SCALA));
  // il centro della luce dietro la lattina
  const rh = hero.getBoundingClientRect(), rl = heroL.getBoundingClientRect();
  ox = (rl.left + rl.width / 2 - rh.left - w / 2) * SCALA; oy = (h / 2 - (rl.top + rl.height * .45 - rh.top)) * SCALA;
  disegna();
 }
 function disegna() {
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(u('uResolution'), canvas.width, canvas.height); gl.uniform1f(u('uPhase'), fase); gl.uniform2f(u('uOffset'), ox, oy);
  const a = fase * .2, c = Math.cos(a); gl.uniformMatrix3fv(u('uOrient'), false, [c, 0, Math.cos(a + 11), 0, 1, 0, Math.cos(a + 33), 0, c]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
 }
 function giro(t) {
  raf = 0; if (!visibile || !attivo || document.hidden) { ultimo = 0; return; }
  raf = requestAnimationFrame(giro);
  if (ultimo && t - ultimo < 1000 / 31) return; // 30 fotogrammi bastano a una luce che gira piano
  const dt = ultimo ? Math.min(.1, (t - ultimo) / 1000) : 1 / 30; ultimo = t; fase += dt * .12; disegna();
 }
 const sveglia = () => { if (!raf && visibile && attivo && !document.hidden) raf = requestAnimationFrame(giro); };
 new IntersectionObserver(es => { visibile = es[0].isIntersecting; sveglia(); }).observe(hero);
 document.addEventListener('visibilitychange', sveglia);
 return { sveglia, misura: () => { misura(); } , avvia: () => { misura(); sveglia(); } };
})();

// ---------- avvio ----------
// ---------- caricamento graduale: all'inizio solo Original; gli altri gusti quando si comincia a scorrere ----------
// (il palco è subito sotto l'hero: aspettare che «si avvicini» vorrebbe dire scaricarli subito). Prima i vicini del gusto
// chiesto, poi gli altri uno alla volta nei momenti liberi. Chi resta fermo sulla prima schermata scarica solo Arancia, dopo il carico.
const libero = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 300));
function vicini(i) { [i + 1, i - 1, i + 2].forEach(k => { if (G[k]) prepara(G[k]); }); }
let restoAvviato = false;
function resto() {
 if (restoAvviato) return; restoAvviato = true; vicini(mostrato);
 let k = 0; const uno = () => { if (k >= G.length) return; prepara(G[k++]).then(() => libero(uno)); }; libero(uno);
}
let caricato = false;
const primoScorrere = () => { if (caricato && scrollY > 30) { resto(); removeEventListener('scroll', primoScorrere); } };
addEventListener('scroll', primoScorrere, { passive: true });
// il ventaglio della storia: le sette lattine piccole partono quando si esce dal palco
const ioFila = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { G.forEach(g => pronta(L(g, true))); ioFila.disconnect(); } }, { rootMargin: '0px 0px 100% 0px' });
ioFila.observe($('#dentro'));
PICCOLA.addEventListener?.('change', () => { const g = G[mostrato]; prepara(g).then(() => { img.src = L(g); dImg.src = L(G[dentroGusto]); }); });
// hero da telefono: i pulsanti partono sotto il foglietto, qualunque sia la sua altezza
// e il cartellino «Tocca la lattina» scende quanto serve per non toccare il secondo pulsante (sotto i 390 px il foglietto va su quattro righe)
const heroTesto = $('.hero-testo'), hero = $('.hero'), heroAzioni = $('.hero-azioni'), cartellino = $('.hero .cartellino');
const sottoTesto = () => {
 hero.style.setProperty('--testo-h', TELEFONO() ? heroTesto.offsetHeight + 18 + 'px' : '');
 if (scrollY > 4) return; // si misura con la lattina ferma al suo posto
 cartellino.style.translate = '';
 const giu = heroAzioni.getBoundingClientRect().bottom + 12 - cartellino.getBoundingClientRect().top;
 if (TELEFONO() && giu > 0) cartellino.style.translate = `0 ${Math.ceil(giu)}px`;
};
sottoTesto(); addEventListener('resize', sottoTesto); document.fonts?.ready.then(sottoTesto);

posaFrutta(); posaAgganci(); mostra(0, 0); dentro(0); scorri(); fermo();
const dopo = () => { if (luce.avvia) luce.avvia(); caricato = true; primoScorrere(); setTimeout(() => libero(() => prepara(G[1])), 2000); };
if (document.readyState === 'complete') setTimeout(dopo, 200); else addEventListener('load', () => setTimeout(dopo, 200));
})();
