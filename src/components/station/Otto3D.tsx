import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import { useReducedMotion } from './motion';
import './otto-3d.css';

// Otto in 3D vero. three.js arriva con import dinamico: non entra nel pacchetto principale.
// Finché il modello non ha disegnato il primo fotogramma si vede la sua foto (public/otto-3d.webp), fatta dallo stesso codice
// nella stessa posa: lo scambio non si nota. La foto resta anche senza WebGL, con "riduci movimento" e nella pagina prerenderizzata.
// Se il modello cambia, la foto si rifà con: node scripts/otto-foto.mjs

// Misure del modello: 1 unità = 100 px dell'Otto 2D (150×195), piedi a terra in y = 0.
const CENTER_Y = 0.94;          // centro dell'inquadratura: metà altezza di Otto
const CAM_DIST = 10, CAM_TILT = 0.17; // camera un po' dall'alto, così si vede l'ombra a terra
const REST_YAW = -0.14;         // a riposo guarda appena verso il testo
const ARM_REST = 0.28;
const REST_EYE = -0.25;         // e gli occhi un filo da quella parte
// La foto inquadra FOTO_W × FOTO_H unità attorno al centro; in CSS è 200 × 280 px per --o3d-k, sempre misure intere e pari.
const FOTO = '/otto-3d.webp', FOTO_W = 2, FOTO_H = 2.8, FOTO_PPU = 410;
const VUOTA = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

type Spring = { x: number; v: number; to: number; k: number; c: number };
const spring = (k: number, c: number, x = 0): Spring => ({ x, v: 0, to: x, k, c });
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rand = (a: number, b: number) => a + Math.random() * (b - a);

// three si scarica una volta sola e il prima possibile: appena questo file viene letto, su schermi da computer o tablet,
// senza aspettare che la pagina sia montata. Così Otto in 3D arriva subito dopo il disegno.
let threePromise: Promise<typeof import('./otto3d-three')> | null = null;
const loadThree = () => threePromise ??= import('./otto3d-three');
// solo sulla home, l'unica pagina dove Otto in 3D compare
if (typeof window !== 'undefined' && window.location.pathname === '/' && window.matchMedia('(min-width: 768px)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  loadThree().catch(() => { threePromise = null; });
}

export default function Otto3D() {
  const boxRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const box = boxRef.current;
    if (!box || reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false, cleanup = () => {};

    // ?otto-foto: il modello resta fermo sul primo fotogramma, per lo script che scatta la foto.
    const still = /[?&]otto-foto\b/.test(window.location.search);
    const mark = (n: string) => { try { performance.mark('otto3d-' + n); } catch { /* misura facoltativa */ } };
    mark('effetto');
    // Prima si chiede il contesto WebGL, poi si scarica three: senza WebGL resta la foto.
    const canvas = document.createElement('canvas');
    canvas.className = 'o3d-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    // failIfMajorPerformanceCaveat: se il 3D girerebbe solo via software (lento) si resta sulla foto
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    if (!gl) return;
    const dropContext = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
    cleanup = dropContext;

    (async () => {
      const T = await loadThree();
      const { RoundedBoxGeometry, RoomEnvironment } = T;
      if (cancelled || gl.isContextLost()) return;
      mark('three');
      let renderer: THREE.WebGLRenderer;
      try { renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true }); }
      catch { dropContext(); return; }
      renderer.setClearColor(0x000000, 0);
      box.appendChild(canvas);

      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(20, 1, 1, 40);
      camera.position.set(0, CENTER_Y + Math.sin(CAM_TILT) * CAM_DIST, Math.cos(CAM_TILT) * CAM_DIST);
      camera.lookAt(0, CENTER_Y, 0);

      // Luci morbide: un ambiente da studio per i riflessi, una luce chiave, un controluce lime.
      const pmrem = new T.PMREMGenerator(renderer);
      let envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envTarget.texture;
      scene.environmentIntensity = 0.36;
      mark('ambiente');
      const key = new T.DirectionalLight(0xfff8e8, 1.15); key.position.set(-4.5, 5.5, 5);
      const rim = new T.DirectionalLight(0xc5f476, 1.1); rim.position.set(4, 2.5, -5);
      const fill = new T.HemisphereLight(0xeaf2da, 0x1a2418, 0.3);
      scene.add(key, rim, fill);

      // Materiali: plastica opaca chiara, parti scure, schermo lucido, lime che fa luce.
      const shell = new T.MeshStandardMaterial({ color: 0xcfdcb4, roughness: 0.62 });
      const shade = new T.MeshStandardMaterial({ color: 0x9db087, roughness: 0.66 });
      const dark = new T.MeshStandardMaterial({ color: 0x5c6d50, roughness: 0.7 });
      const glass = new T.MeshPhysicalMaterial({ color: 0x14281f, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
      const lime = new T.MeshBasicMaterial({ color: 0xd6ff9f });
      const limeSoft = new T.MeshBasicMaterial({ color: 0xbdda92 });
      const cheekMat = new T.MeshBasicMaterial({ color: 0xd39273, transparent: true, opacity: 0.6 });
      const lampMat = new T.MeshStandardMaterial({ color: 0x567f34, roughness: 0.35, emissive: 0xc5f476, emissiveIntensity: 0.25 });

      const canvasTexture = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const c = cv.getContext('2d'); if (c) draw(c);
        const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; return tx;
      };
      const radial = (stops: [number, string][]) => canvasTexture(128, 128, c => {
        const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => g.addColorStop(o, col));
        c.fillStyle = g; c.fillRect(0, 0, 128, 128);
      });
      const glowMat = new T.MeshBasicMaterial({ map: radial([[0, 'rgba(197,244,118,.34)'], [0.4, 'rgba(197,244,118,.09)'], [1, 'rgba(197,244,118,0)']]), transparent: true, depthWrite: false, blending: T.AdditiveBlending });
      const shadowMat = new T.MeshBasicMaterial({ map: radial([[0, 'rgba(0,0,0,.8)'], [0.55, 'rgba(0,0,0,.34)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false });
      // Scritta OTTO, anello della spia e prese d'aria: disegnati su un canvas, senza immagini esterne.
      const chestMat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTexture(512, 384, c => {
        c.fillStyle = '#4f6440'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '700 62px ui-monospace, SFMono-Regular, Menlo, monospace';
        'OTTO'.split('').forEach((ch, i) => c.fillText(ch, 256 + (i - 1.5) * 62, 92));
        c.fillStyle = 'rgba(147,173,116,.6)'; c.beginPath(); c.arc(256, 196, 44, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#5d7644'; [-1, 0, 1].forEach(i => { c.beginPath(); c.arc(256 + i * 34, 318, 9, 0, Math.PI * 2); c.fill(); });
      }) });

      const roundRect = (w: number, h: number, r: number) => {
        const s = new T.Shape(), x = -w / 2, y = -h / 2;
        s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
        s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
        s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
        s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
        return s;
      };
      const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
      const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };

      // ── Il modello: gruppi separati con i loro perni ─────────────────────────
      const rig = group(scene);            // tutto Otto: spostamenti e salti
      const swing = group(rig);            // perno dell'inclinazione: ai piedi, o in alto quando è appeso
      const figure = group(swing);         // origine ai piedi: schiaccia e allunga da terra
      const spin = group(figure);          // giro su se stesso

      const footGeo = new RoundedBoxGeometry(0.31, 0.15, 0.44, 5, 0.07);
      const feet = [-1, 1].map(s => { const g = group(spin, s * 0.2, 0.24, 0); g.add(mesh(footGeo, shade, 0, -0.165, 0.07)); g.rotation.y = s * 0.12; return g; });

      const torso = group(spin, 0, 0.17, 0);   // perno alla vita
      torso.add(mesh(new RoundedBoxGeometry(0.81, 0.59, 0.62, 6, 0.16), shell, 0, 0.295, 0));
      torso.add(mesh(new T.PlaneGeometry(0.66, 0.495), chestMat, 0, 0.3, 0.314));
      const lamp = mesh(new T.SphereGeometry(0.036, 20, 14), lampMat, 0, 0.292, 0.305); lamp.scale.z = 0.55; torso.add(lamp);

      const armGeo = new T.CapsuleGeometry(0.095, 0.26, 8, 18);
      const jointGeo = new T.SphereGeometry(0.07, 16, 12);
      const arms = [-1, 1].map(s => {   // perno alla spalla
        const g = group(torso, s * 0.445, 0.47, 0);
        g.add(mesh(jointGeo, dark)); g.add(mesh(armGeo, shade, s * 0.04, -0.19, 0)); return g;
      });

      torso.add(mesh(new T.CylinderGeometry(0.17, 0.2, 0.07, 24), dark, 0, 0.6, 0));
      const head = group(torso, 0, 0.61, 0);   // perno al collo
      head.add(mesh(new RoundedBoxGeometry(1.24, 0.86, 0.88, 8, 0.24), shell, 0, 0.43, 0));
      const earGeo = new RoundedBoxGeometry(0.14, 0.27, 0.3, 4, 0.06);
      head.add(mesh(earGeo, shade, -0.645, 0.4, 0), mesh(earGeo, shade, 0.645, 0.4, 0));
      const screenGeo = new T.ExtrudeGeometry(roundRect(0.98, 0.56, 0.17), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 16 });
      head.add(mesh(screenGeo, glass, 0, 0.42, 0.415));
      const face = group(head, 0, 0.42, 0.462);   // tutto ciò che sta "sul display"
      const eyeGeo = new T.ShapeGeometry(roundRect(0.1, 0.18, 0.05), 12);
      const arcGeo = new T.TorusGeometry(0.055, 0.02, 8, 20, Math.PI);
      const glowGeo = new T.PlaneGeometry(0.34, 0.4);
      const gaze = group(face);                   // gli occhi si spostano insieme dentro lo schermo
      const eyes = [-1, 1].map(s => {
        const g = group(gaze, s * 0.165, 0.02, 0);
        const open = mesh(eyeGeo, lime), happy = mesh(arcGeo, lime, 0, -0.02, 0); happy.scale.z = 0.2;
        g.add(mesh(glowGeo, glowMat, 0, 0, -0.002), open, happy); return { open, happy };
      });
      const smile = mesh(new T.TorusGeometry(0.062, 0.011, 6, 20, Math.PI), limeSoft, 0, -0.12, 0); smile.rotation.z = Math.PI; smile.scale.z = 0.2;
      const mouthO = mesh(new T.TorusGeometry(0.03, 0.011, 6, 20), limeSoft, 0, -0.16, 0); mouthO.scale.z = 0.2;
      const cheekGeo = new T.ShapeGeometry(roundRect(0.1, 0.04, 0.02), 6);
      face.add(smile, mouthO, mesh(cheekGeo, cheekMat, -0.37, -0.13, 0), mesh(cheekGeo, cheekMat, 0.37, -0.13, 0));

      const aerial = group(head, 0, 0.85, 0);     // perno alla base dell'antenna
      aerial.add(mesh(new T.CylinderGeometry(0.03, 0.045, 0.04, 16), dark, 0, 0.015, 0));
      aerial.add(mesh(new T.CylinderGeometry(0.017, 0.02, 0.22, 12), dark, 0, 0.12, 0));
      aerial.add(mesh(new T.SphereGeometry(0.066, 24, 16), lime, 0, 0.25, 0));
      const aerialGlow = mesh(new T.PlaneGeometry(0.5, 0.5), glowMat, 0, 0.25, 0.02); aerial.add(aerialGlow);

      const shadow = mesh(new T.PlaneGeometry(1.5, 1.0), shadowMat, 0, 0.004, 0.02); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

      // ── Stato del movimento: molle smorzate, niente che vibri da solo ────────
      const S = {
        x: spring(150, 9), y: spring(150, 9), lean: spring(120, 11), squash: spring(210, 12),
        yaw: spring(70, 13, REST_YAW), pitch: spring(70, 13), roll: spring(70, 12), body: spring(50, 12, REST_YAW * 0.38),
        armL: spring(130, 12), armR: spring(130, 12), footL: spring(160, 13), footR: spring(160, 13),
        antX: spring(95, 4.6), antZ: spring(95, 4.6), eyeX: spring(140, 20, REST_EYE * 0.05), eyeY: spring(140, 20),
      };
      const all = Object.values(S);
      const P = { x: 0, y: 0, inside: false, mouse: false, last: -1e9 };   // cursore, in unità del modello
      let ppu = 200, grabbed = false, grabDX = 0, grabDY = 0, grabT = 0, struggle = 0, hang = 0;
      let downX = 0, downY = 0, downT = 0, touchHit = false;
      let reaction: { kind: 0 | 1 | 2; t: number; landed?: boolean } | null = null, nextReaction = 0;
      let hopY = 0, twirl = 0, wave = 0, happy = 0, happyHold = 0, wide = 0, near = false, wasNear = false;
      let blinkAt = 2.2, blink = 0, glanceAt = 3, glanceEnd = 0, glanceYaw = 0, glancePitch = 0, clock = 0;

      const toWorld = (cx: number, cy: number) => { const r = box.getBoundingClientRect(); return [(cx - r.left - r.width / 2) / ppu, (r.top + r.height / 2 - cy) / ppu + CENTER_Y] as const; };
      // quanto il punto è dentro la sagoma di Otto: < 1 è sopra di lui
      const reach = (wx: number, wy: number, ox: number, oy: number) => Math.hypot((wx - ox) / 0.78, (wy - (CENTER_Y + oy)) / 1.08);

      const startReaction = () => { reaction = { kind: nextReaction as 0 | 1 | 2, t: 0 }; nextReaction = (nextReaction + 1) % 3; happyHold = 1.5; };

      const update = (dt: number) => {
        clock += dt;
        const tracking = P.mouse && P.inside;
        const ox = S.x.x, oy = Math.max(0, S.y.x);

        // Sguardo: verso il cursore se c'è, altrimenti ogni tanto un'occhiata in giro.
        let yaw = REST_YAW, pitch = 0, ex = REST_EYE, ey = 0;
        if (tracking || grabbed) {
          const dx = P.x - ox, dy = P.y - (1.2 + oy);
          yaw = clamp(Math.atan(dx / 3) * 0.9, -0.68, 0.68); pitch = clamp(-Math.atan(dy / 3) * 0.75, -0.36, 0.36);
          ex = clamp(dx / 2.2, -1, 1); ey = clamp(dy / 1.8, -1, 1);
          glanceAt = clock + rand(3, 5);
        } else if (!reaction) {
          if (clock > glanceAt) { glanceAt = clock + rand(4.5, 8); glanceEnd = clock + rand(1.1, 1.8); glanceYaw = rand(0.25, 0.5) * (Math.random() < 0.5 ? -1 : 1); glancePitch = rand(-0.14, 0.08); }
          if (clock < glanceEnd) { yaw = glanceYaw; pitch = glancePitch; ex = Math.sign(glanceYaw); ey = -glancePitch * 4; }
        }

        // Il cursore si avvicina: Otto se ne accorge e si scansa. Il calcolo parte dal suo posto, così non si rincorre da solo.
        let dodge = 0, awayX = 0, awayY = 0;
        if (tracking && !grabbed && !reaction) {
          const e = reach(P.x, P.y, 0, 0);
          dodge = smooth(2.05, 1.25, e) * (0.3 + 0.7 * smooth(0, 1.1, e));
          const dx = -P.x, dy = CENTER_Y - P.y, len = Math.hypot(dx, dy) || 1; awayX = dx / len; awayY = dy / len;
          near = e < 1.9;
        } else near = false;
        if (near && !wasNear && !reaction) { S.squash.v += 1.6; S.antX.v += 3; blinkAt = clock + 0.05; }   // il piccolo sobbalzo di chi si accorge
        wasNear = near;

        if (grabbed) {
          grabT += dt;
          // appeso a una molla: segue il cursore, ma più tira e meno si allontana
          const tx = P.x - grabDX, ty = P.y - grabDY, len = Math.hypot(tx, ty) || 1, soft = 0.85 * Math.tanh(len / 0.85) / len;
          S.x.to = tx * soft; S.y.to = Math.max(-0.1, ty * soft) + 0.14;
          S.x.k = S.y.k = 120; S.x.c = S.y.c = 12;
          S.lean.to = clamp(-S.x.v * 0.13, -0.5, 0.5);
          struggle = Math.max(struggle - dt * 0.7, clamp(Math.hypot(S.x.v, S.y.v) / 3.5, 0, 1), grabT < 1.3 ? 1 : 0);
          const kick = Math.sin(grabT * 12.5) * 0.62 * smooth(0.08, 0.3, struggle);
          S.footL.to = kick + S.x.v * 0.05; S.footR.to = -kick + S.x.v * 0.05;
          S.armL.to = 2.0 + kick * 0.25; S.armR.to = 2.0 - kick * 0.25;
        } else {
          struggle = 0;
          S.x.to = awayX * dodge * 0.3; S.y.to = 0;
          S.x.k = S.y.k = dodge > 0.01 ? 170 : 150; S.x.c = S.y.c = dodge > 0.01 ? 13 : 8.5;
          S.lean.to = -awayX * dodge * 0.24;
          S.footL.to = S.footR.to = 0;
          S.armL.to = dodge * (1.75 + Math.max(0, awayX) * 0.35); S.armR.to = dodge * (1.75 + Math.max(0, -awayX) * 0.35);
          pitch += awayY * dodge * 0.12;
        }
        hang += ((grabbed ? 1 : 0) - hang) * Math.min(1, dt * 9);

        // Reazioni al clic, a rotazione: saluto, saltello, piroetta. Ognuna ha un inizio e una fine.
        let roll = 0, reachOut = 0; wave = 0; twirl = 0; hopY = 0;
        if (reaction) {
          const r = reaction; r.t += dt;
          if (r.kind === 0) {
            const env = smooth(0, 0.22, r.t) * smooth(1.45, 1.15, r.t);
            // il braccio sale di lato e un po' in avanti, così la mano resta visibile accanto alla testa
            S.armR.to = 2.05 * env; reachOut = 0.5 * env; wave = Math.sin((r.t - 0.2) * 13) * 0.32 * smooth(0.2, 0.4, r.t) * smooth(1.25, 1.0, r.t);
            roll = 0.12 * env; yaw = 0; pitch = -0.05;
            if (r.t > 1.5) reaction = null;
          } else if (r.kind === 1) {
            const a = r.t - 0.17;
            if (a < 0) S.squash.to = -0.17;
            else {
              S.squash.to = 0; hopY = Math.max(0, 3.7 * a - 7 * a * a);
              if (hopY > 0) { S.armL.to = S.armR.to = 1.25; S.footL.to = -0.35; S.footR.to = 0.3; }
              else if (!r.landed) { r.landed = true; S.squash.v -= 2.6; S.antX.v += 4; }
            }
            if (r.t > 0.95) reaction = null;
          } else {
            const p = clamp(r.t / 0.95, 0, 1), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
            twirl = e * Math.PI * 2; const out = Math.sin(p * Math.PI);
            S.armL.to = S.armR.to = 1.15 * out; S.antZ.to = 0.5 * out; yaw = 0;
            if (r.t > 0.95 && !r.landed) { r.landed = true; S.squash.v -= 1.4; S.antZ.to = 0; }
            if (r.t > 1.15) { reaction = null; S.antZ.to = 0; }
          }
        } else { S.squash.to = 0; S.antZ.to = clamp(-S.x.v * 0.22 - S.yaw.v * 0.16, -0.7, 0.7); }
        // l'antenna resta indietro rispetto ai movimenti e poi molleggia
        S.antX.to = clamp(-S.y.v * 0.16 + S.pitch.v * 0.18, -0.6, 0.6);
        if (reaction?.kind !== 2) S.antZ.to = clamp(-S.x.v * 0.22 - S.yaw.v * 0.16 - S.lean.v * 0.3, -0.7, 0.7);

        S.yaw.to = yaw; S.pitch.to = pitch; S.roll.to = roll + S.lean.x * -0.35; S.body.to = yaw * 0.38;
        S.eyeX.to = ex * 0.05; S.eyeY.to = ey * 0.03;

        // molle a passi piccoli: stabili anche se un fotogramma arriva in ritardo
        const steps = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / steps;
        for (let i = 0; i < steps; i++) for (const s of all) { s.v += (-s.k * (s.x - s.to) - s.c * s.v) * h; s.x += s.v * h; }

        // Occhi: battito, sorriso dopo un gesto, occhi grandi quando è preso o il cursore è vicino.
        if (clock > blinkAt) { blink = 0.16; blinkAt = clock + rand(2.6, 6); }
        blink = Math.max(0, blink - dt);
        happyHold = Math.max(0, happyHold - dt);
        const fade = Math.min(1, dt * 14);
        happy += ((happyHold > 0 && !grabbed ? 1 : 0) - happy) * fade;
        wide += ((grabbed ? 1 : dodge * 0.7) - wide) * fade;
        const lid = blink > 0 ? Math.abs(blink / 0.16 * 2 - 1) : 1;   // chiude e riapre
        for (const e of eyes) {
          const open = lid * (1 - happy);
          e.open.visible = open > 0.03; e.open.scale.set(1 + wide * 0.22, Math.max(0.04, open) * (1 + wide * 0.16), 1);
          e.happy.visible = happy > 0.03; e.happy.scale.set(1, happy, 0.2);
        }
        smile.visible = hang < 0.5; mouthO.visible = !smile.visible;
        smile.scale.set(1 + happy * 0.35, 1 + happy * 0.5, 0.2);
        lampMat.emissiveIntensity = 0.25 + happy * 0.9 + wide * 0.4;

        // Posa: dal respiro alle molle, ogni gruppo sul suo perno. Il respiro parte piano dalla posa della foto.
        const breath = Math.sin(clock * 1.55) * smooth(0, 1.6, clock), y = S.y.x + hopY, lift = Math.max(0, y), sq = S.squash.x + Math.min(0, y) * 0.6;
        rig.position.set(S.x.x, lift, 0);
        const pivot = hang * 1.45; swing.position.y = pivot; figure.position.y = -pivot; swing.rotation.z = S.lean.x;
        figure.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
        spin.rotation.y = twirl;
        torso.rotation.y = S.body.x; torso.position.y = 0.17 + breath * 0.008; torso.scale.y = 1 + breath * 0.012;
        head.rotation.set(S.pitch.x, S.yaw.x - S.body.x, S.roll.x, 'YXZ'); head.position.y = 0.61 + breath * 0.006;
        arms[0].rotation.z = -(ARM_REST + S.armL.x + breath * 0.025); arms[1].rotation.z = ARM_REST + S.armR.x + breath * 0.025 + wave;
        arms[0].rotation.x = -S.armL.x * 0.12; arms[1].rotation.x = -S.armR.x * 0.12 - reachOut;
        feet[0].rotation.x = S.footL.x; feet[1].rotation.x = S.footR.x;
        aerial.rotation.set(S.antX.x, 0, 0.1 + S.antZ.x);
        gaze.position.set(S.eyeX.x, S.eyeY.x, 0);
        shadow.position.x = S.x.x; const sh = 1 - clamp(lift / 1.1, 0, 0.6); shadow.scale.set(sh, sh, 1); shadowMat.opacity = sh * sh;
      };

      mark('scena');
      // ── Ciclo di disegno: fermo fuori schermo o a scheda nascosta, più lento a riposo ──
      let raf = 0, last = 0, visible = false, lost = false, shown = false, busyUntil = 0, judged = 0, slow = 0;
      const moving = () => grabbed || !!reaction || all.some(s => Math.abs(s.v) > 0.02 || Math.abs(s.x - s.to) > 0.004);
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const gap = now - last;
        if (moving() || now - P.last < 400) busyUntil = now + 500;
        if (now > busyUntil && gap < 31) return;     // a riposo solo il respiro: bastano 30 fotogrammi al secondo
        last = now;
        // Prova dei primi fotogrammi: se la macchina non ce la fa (3D via software) si torna alla foto, per sempre.
        if (judged < 45 && shown) { judged++; if (gap > 80) slow++; if (slow >= 12) { cleanup(); return; } }
        // Il primo fotogramma è la posa della foto, a tempo zero: il respiro e tutto il resto partono da quello dopo.
        update(shown && !still ? Math.min(0.05, gap / 1000) : 0);
        if (!shown) mark('disegno');
        renderer.render(scene, camera);
        // lo scambio avviene qui, nello stesso fotogramma in cui il canvas viene disegnato: nessuna dissolvenza, nessuno scatto
        if (!shown) { shown = true; box.classList.add('is-3d'); mark('primo-fotogramma'); }
      };
      const sync = () => {
        const run = visible && !document.hidden && !lost;
        if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
        if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
      };
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0.05 });
      io.observe(box);
      document.addEventListener('visibilitychange', sync);

      // La scala arriva dal CSS (--o3d-k), la stessa della foto. Il canvas sconfina dal riquadro (--o3d-pad) e ha misure intere e pari,
      // centrate come la foto: così i due si sovrappongono al pixel a ogni larghezza.
      const resize = () => {
        const css = getComputedStyle(box), pad = parseFloat(css.getPropertyValue('--o3d-pad')) || 0;
        const w = 2 * Math.round(box.clientWidth / 2 + pad), h = 2 * Math.round(box.clientHeight / 2 + pad); if (w <= 2 * pad || h <= 2 * pad) return;
        canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
        ppu = 100 * (parseFloat(css.getPropertyValue('--o3d-k')) || 2);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.fov = 2 * Math.atan(h / ppu / (2 * CAM_DIST)) * 180 / Math.PI; camera.updateProjectionMatrix();
        if (!raf && shown && !lost) renderer.render(scene, camera);
      };
      const ro = new ResizeObserver(resize); ro.observe(box); resize();

      // ── Cursore e tocco ──────────────────────────────────────────────────────
      const hero = (box.closest('section') as HTMLElement | null) ?? box;
      const setCursor = () => { box.style.cursor = grabbed ? 'grabbing' : P.mouse && P.inside && reach(P.x, P.y, S.x.x, Math.max(0, S.y.x)) < 1 ? 'grab' : ''; };
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;      // col dito niente inseguimento
        [P.x, P.y] = toWorld(e.clientX, e.clientY); P.inside = true; P.mouse = true; P.last = performance.now(); setCursor();
      };
      const onLeave = (e: PointerEvent) => { if (e.pointerType !== 'touch' && !grabbed) { P.inside = false; box.style.cursor = ''; } };
      const onDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        const [wx, wy] = toWorld(e.clientX, e.clientY), hit = reach(wx, wy, S.x.x, Math.max(0, S.y.x)) < 1;
        downX = e.clientX; downY = e.clientY; downT = performance.now(); P.last = downT;
        if (e.pointerType === 'touch') { touchHit = hit; return; }   // il tocco vale come clic: si decide al rilascio
        if (!hit) return;
        e.preventDefault();
        P.x = wx; P.y = wy; P.inside = true; P.mouse = true;
        grabbed = true; grabT = 0; grabDX = wx - S.x.x; grabDY = wy - S.y.x; reaction = null;
        try { box.setPointerCapture(e.pointerId); } catch { /* puntatore già rilasciato */ }
        setCursor();
      };
      const onUp = (e: PointerEvent) => {
        const quick = performance.now() - downT < 350 && Math.hypot(e.clientX - downX, e.clientY - downY) < 7;
        P.last = performance.now();
        if (e.pointerType === 'touch') { if (touchHit && quick && !reaction) startReaction(); touchHit = false; return; }
        if (!grabbed) return;
        grabbed = false; setCursor();
        if (quick) startReaction(); else happyHold = 1.1;   // lasciato andare: torna al suo posto, contento
      };
      const onCancel = () => { grabbed = false; touchHit = false; setCursor(); };
      hero.addEventListener('pointermove', onMove);
      hero.addEventListener('pointerleave', onLeave);
      box.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);

      // Contesto WebGL perso: si torna alla foto; se il contesto rientra si riparte.
      const onLost = (e: Event) => { e.preventDefault(); lost = true; grabbed = false; sync(); shown = false; box.classList.remove('is-3d'); };
      const onRestored = () => { envTarget.dispose(); envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04); scene.environment = envTarget.texture; lost = false; sync(); };
      canvas.addEventListener('webglcontextlost', onLost);
      canvas.addEventListener('webglcontextrestored', onRestored);

      cleanup = () => {
        cancelAnimationFrame(raf); raf = 0; io.disconnect(); ro.disconnect();
        document.removeEventListener('visibilitychange', sync);
        hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave);
        box.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onCancel);
        canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onRestored);
        box.style.cursor = '';
        const mats = new Set<THREE.Material>(), geos = new Set<THREE.BufferGeometry>();
        scene.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { geos.add(m.geometry); mats.add(m.material as THREE.Material); } });
        geos.forEach(g => g.dispose());
        mats.forEach(m => { (m as THREE.MeshBasicMaterial).map?.dispose(); m.dispose(); });
        envTarget.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss();
        canvas.remove(); box.classList.remove('is-3d');
      };
      // Se l'hero è già sullo schermo il primo fotogramma si disegna subito, senza aspettare l'osservatore e il giro di rAF.
      const place = box.getBoundingClientRect();
      if (!cancelled && !document.hidden && place.bottom > 0 && place.top < window.innerHeight) { visible = true; frame(performance.now()); }
      if (cancelled) cleanup();
    })().catch(() => { /* three non arriva: resta la foto */ });

    return () => { cancelled = true; cleanup(); };
  }, [reduced]);

  // La classe is-3d la mette e la toglie il ciclo di disegno, direttamente: React qui non ridisegna mai.
  // <picture> con media: sui telefoni (che ricevono la stessa pagina prerenderizzata) la foto non viene scaricata.
  return <div ref={boxRef} className="o3d" aria-hidden="true">
    <picture>
      <source media="(min-width: 768px)" srcSet={FOTO} type="image/webp"/>
      <img className="o3d-foto" src={VUOTA} width={FOTO_W * FOTO_PPU} height={FOTO_H * FOTO_PPU} alt="" decoding="async" draggable={false} {...{ fetchpriority: 'high' }}/>
    </picture>
  </div>;
}
