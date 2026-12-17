/* Bench PC · vue 3D du PC (Three.js r170, hébergé dans vendor/three).
   Maquette procédurale à l'échelle (dimensions des fiches) : boîtier, carte mère, ventirad, RAM, carte graphique,
   alimentation, ventilateurs ARGB et câbles. Couleurs et effets RGB réglables, réglages gardés dans le navigateur. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const HDR = 1.45; // intensité des LED (> 1 : déclenche le bloom)

/* ---------- Réglages gardés ---------- */
const KEY = 'benchpc:pc3d';
const DEF = { col: { fans: '#ff1e1e', cooler: '#ff1e1e', cables: '#ff1e1e', case: '#ff1e1e' }, zone: 'all', effect: 'static', bright: 1, speed: 1,
  layout: null, cables: false, rotate: true, quality: 'auto', spin: true, fanMode: 'completer', test: { on: false, case: null, gpu: null, cooler: null, psu: null } };
function loadSt() { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && typeof v === 'object') return Object.assign({}, DEF, v, { col: Object.assign({}, DEF.col, v.col || {}) }); } catch (e) {} return JSON.parse(JSON.stringify(DEF)); }
function saveSt(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

/* ---------- Catalogue (fiches lues sur le site ou pendant nos recherches) ----------
   type : aqua = vitres avant + gauche, chambre arrière pour l'alim ; classic = façade maillée, vitre gauche, cache-alim.
   slots : emplacements utilisés pour les ventilateurs (low = bas ou haut selon le montage choisi).
   incl : ventilateurs fournis [emplacement, nombre, style] (style plain = sans RGB).
   dimsOk : dimensions lues sur une fiche ; sinon approximatives. */
const CASE_DB = [
  { id: 'crystal', re: /crystal\s*sea/i, nom: 'M.RED Crystal Sea Air Black', type: 'aqua', W: 0.277, H: 0.415, D: 0.415, dimsOk: true, gpuMax: 400, coolMax: 160, psuMax: 180,
    slots: { side: 3, low: 3, rear: 1 }, layouts: ['bas', 'haut'], defLayout: 'bas', incl: [['side', 3, 'ring'], ['low', 3, 'ring'], ['rear', 1, 'ring']], ext: true, brand: 'M.RED', prix: 129.99, site: 'Grosbill / Cybertek (prix donné par toi)', src: 'fiche Grosbill relevée par toi le 16/12' },
  { id: 'y6', re: /musetex|\by6\b/i, nom: 'MUSETEX Y6 noir', type: 'aqua', W: 0.285, H: 0.43, D: 0.44, dimsOk: false, gpuMax: 410, coolMax: 160, psuMax: 230,
    slots: { side: 3, low: 3, rear: 1 }, layouts: ['haut', 'bas'], defLayout: 'haut', incl: [['side', 3, 'infinity'], ['low', 3, 'infinity'], ['rear', 1, 'infinity']], brand: 'MUSETEX', prix: 97.99, site: 'Amazon.fr (prix donné par toi, indisponible le 16/12)', src: 'fiche Amazon.fr' },
  { id: 'c5', re: /antec|\bc5\b/i, nom: 'Antec C5 ARGB noir', type: 'aqua', W: 0.27, H: 0.43, D: 0.425, dimsOk: false, gpuMax: 410, coolMax: 160, psuMax: null,
    slots: { side: 3, low: 3, rear: 1 }, layouts: ['bas', 'haut'], defLayout: 'bas', incl: [['side', 3, 'ring'], ['low', 3, 'ring'], ['rear', 1, 'ring']], brand: 'ANTEC', prix: 124.95, site: 'LDLC', src: 'fiche LDLC' },
  { id: 'o11c', re: /o11/i, nom: 'Lian Li O11 Vision Compact noir', type: 'aqua', W: 0.2875, H: 0.4464, D: 0.4475, dimsOk: true, gpuMax: 408, coolMax: 164, psuMax: 220,
    slots: { side: 3, low: 3, rear: 1 }, layouts: ['bas', 'haut'], defLayout: 'bas', incl: [], brand: 'LIAN LI', prix: 129.95, site: 'LDLC (lu le 16/12)', src: 'fiche LDLC' },
  { id: 'ds900w', re: /ds900/i, nom: 'darkFlash DS900W noir', type: 'aqua', W: 0.218, H: 0.454, D: 0.434, dimsOk: true, gpuMax: 425, coolMax: 170, psuMax: null,
    slots: { side: 3, low: 3, rear: 1 }, layouts: ['bas'], defLayout: 'bas', incl: [['side', 3, 'ring'], ['low', 3, 'ring'], ['rear', 1, 'ring']], brand: 'darkFlash', prix: 89.95, site: 'LDLC (lu le 16/12)', src: 'fiche LDLC' },
  { id: 'hyte', re: /hyte|y60/i, nom: 'HYTE Y60 noir', type: 'aqua', W: 0.285, H: 0.462, D: 0.456, dimsOk: false, gpuMax: 375, gpuThick: 75, coolMax: 160, psuMax: null,
    slots: { side: 3, low: 2, rear: 1 }, layouts: ['bas'], defLayout: 'bas', incl: [['low', 2, 'plain'], ['rear', 1, 'plain']], brand: 'HYTE', prix: 131.9, port: 9.9, site: 'Alternate.fr (relevé du 15/12)', src: 'relevés du site' },
  { id: 'al118', re: /al118|bitfenix/i, nom: 'BitFenix AL118 noir', type: 'aqua', W: 0.23, H: 0.45, D: 0.42, dimsOk: false, gpuMax: null, coolMax: null, psuMax: null,
    slots: { side: 3, low: 3, rear: 1 }, layouts: ['haut'], defLayout: 'haut', incl: [['side', 3, 'infinity'], ['rear', 1, 'ring']], brand: 'BITFENIX', prix: 79.95, site: 'LDLC (lu le 16/12)', src: 'fiche LDLC' },
  { id: 'p500c', re: /p500c|aerocool/i, nom: 'Aerocool P500C noir', type: 'classic', W: 0.21, H: 0.47, D: 0.44, dimsOk: false, gpuMax: 450, coolMax: 162, psuMax: null,
    slots: { front: 3, top: 2, rear: 1 }, layouts: ['haut'], defLayout: 'haut', incl: [['front', 3, 'ring'], ['rear', 1, 'ring']], brand: 'AEROCOOL', prix: 84.99, site: 'TopAchat (relevé du site)', src: 'relevés du site' },
  { id: 'nox', re: /\bnox\b|infinity\s*beta/i, nom: 'NOX Infinity Beta noir', type: 'classic', W: 0.216, H: 0.487, D: 0.384, dimsOk: true, gpuMax: 300, coolMax: 165, psuMax: null,
    slots: { front: 3, top: 2, rear: 1 }, layouts: ['haut'], defLayout: 'haut', incl: [], brand: 'NOX', prix: 19.99, port: 10.99, site: 'Outlet PC (deal Dealabs de ta capture)', src: 'revendeurs espagnols' }
];
function caseFor(n) { n = n || ''; for (const c of CASE_DB) if (c.re.test(n)) return c; return CASE_DB[0]; }
const GPU_DB = [
  { re: /9070\s*xt/i, model: 'AMD RADEON RX 9070 XT', L: 0.32, Hc: 0.12, T: 0.0616, fans: 3, amd: 1, pins: '8x2', exact: /pulse/i },
  { re: /9070/i, model: 'AMD RADEON RX 9070', L: 0.312, Hc: 0.13, T: 0.05, fans: 3, amd: 1, pins: '8x2', exact: /prime/i },
  { re: /9060/i, model: 'AMD RADEON RX 9060 XT', L: 0.24, Hc: 0.12, T: 0.04, fans: 2, amd: 1, pins: '8' },
  { re: /7900\s*xtx/i, model: 'AMD RADEON RX 7900 XTX', L: 0.287, Hc: 0.123, T: 0.051, fans: 3, amd: 1, pins: '8x2' },
  { re: /7900/i, model: 'AMD RADEON RX 7900 XT', L: 0.276, Hc: 0.113, T: 0.051, fans: 3, amd: 1, pins: '8x2' },
  { re: /5090/i, model: 'GEFORCE RTX 5090', L: 0.335, Hc: 0.14, T: 0.07, fans: 3, pins: '16' },
  { re: /5080/i, model: 'GEFORCE RTX 5080', L: 0.31, Hc: 0.13, T: 0.06, fans: 3, pins: '16' },
  { re: /5070\s*ti/i, model: 'GEFORCE RTX 5070 Ti', L: 0.305, Hc: 0.126, T: 0.06, fans: 3, pins: '16' },
  { re: /5070/i, model: 'GEFORCE RTX 5070', L: 0.249, Hc: 0.126, T: 0.0506, fans: 2, pins: '16', exact: /dual/i },
  { re: /5060/i, model: 'GEFORCE RTX 5060 Ti', L: 0.229, Hc: 0.12, T: 0.04, fans: 2, pins: '8' },
  { re: /4080/i, model: 'GEFORCE RTX 4080 SUPER', L: 0.31, Hc: 0.13, T: 0.065, fans: 3, pins: '16' },
  { re: /4070\s*ti/i, model: 'GEFORCE RTX 4070 Ti SUPER', L: 0.3, Hc: 0.125, T: 0.06, fans: 3, pins: '16' },
  { re: /4070/i, model: 'GEFORCE RTX 4070 SUPER', L: 0.27, Hc: 0.12, T: 0.05, fans: 2, pins: '16' },
  { re: /3090/i, model: 'GEFORCE RTX 3090', L: 0.31, Hc: 0.13, T: 0.06, fans: 3, pins: '8x2' }
];
const BRANDS = ['SAPPHIRE', 'ASUS', 'MSI', 'GIGABYTE', 'ZOTAC', 'PNY', 'XFX', 'POWERCOLOR', 'ASROCK', 'GAINWARD', 'PALIT', 'INNO3D', 'KFA2'];
const LINES = ['PULSE', 'NITRO+', 'PURE', 'PRIME', 'DUAL', 'TUF', 'VENTUS', 'WINDFORCE', 'AERO', 'SOLID', 'STEEL LEGEND', 'CHALLENGER', 'REAPER', 'HELLHOUND', 'PYTHON', 'ICHILL', 'AORUS', 'EAGLE', 'TAICHI', 'SWIFT', 'MERC', 'GAMING OC', 'GAMING'];
function gpuSpec(o) {
  const n = ((o && o.nom) || '') + ' ' + ((o && o.carte) || ''), up = n.toUpperCase();
  const g = GPU_DB.find(d => d.re.test(n)) || GPU_DB[0];
  return Object.assign({}, g, { brand: BRANDS.find(b => up.includes(b)) || (g.amd ? 'RADEON' : 'GEFORCE'), line: LINES.find(l => up.includes(l)) || '', accent: g.amd ? '#d8262c' : '#76b900', exact: !!(g.exact && g.exact.test(n)) });
}
function coolerSpec(n) {
  n = (n || '').toLowerCase();
  if (/ag400/.test(n)) { const plus = /plus/.test(n); return { id: 'ag400', h: 0.1527, plus, fanStyle: 'hub', argb: true, exact: true }; }
  if (/peerless|assassin|pa120/.test(n)) { const argb = /argb/.test(n) && !/sans\s*rgb/.test(n); return { id: 'pa120', h: 0.155, plus: true, fanStyle: argb ? 'ring' : 'plain', argb, exact: true }; }
  return { id: 'generic', h: 0.155, plus: false, fanStyle: 'ring', argb: true, exact: false };
}
function psuSpec(n) {
  n = n || ''; const m = n.match(/(\d{3,4})/), words = n.replace(/\(.*?\)/g, '').trim().split(/\s+/);
  return { W: m ? +m[1] : null, brand: (words[0] || 'ALIM').toUpperCase(), model: words.slice(1, 4).join(' ').toUpperCase().replace(/\s*GARDÉE?/i, '') };
}
/* Plan des ventilateurs : fournis seulement, compléter les emplacements vides (ou sans RGB) en miroirs, ou tout en miroirs */
function fanPlan(C, mode) {
  const inc = {}; C.incl.forEach(([s, n, style]) => inc[s] = { n, style });
  const fill = C.type === 'aqua' ? ['side', 'low', 'rear'] : ['front', 'top', 'rear'], out = [];
  fill.forEach(s => { const n = C.slots[s] || 0, i = inc[s]; for (let k = 0; k < n; k++) {
    const has = !!(i && k < i.n), lit = has && i.style !== 'plain';
    if (mode === 'fournis') { if (has) out.push({ slot: s, k, style: i.style, added: false }); }
    else if (mode === 'tout') out.push({ slot: s, k, style: 'infinity', added: !(has && i.style === 'infinity') });
    else out.push(lit ? { slot: s, k, style: i.style, added: false } : { slot: s, k, style: 'infinity', added: true });
  } });
  return out;
}

/* ---------- Petits utilitaires ---------- */
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t;
}
function std(color, rough = 0.5, metal = 0, extra) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra || {})); }
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; }
function rbox(w, h, d, r, mat, x = 0, y = 0, z = 0, parent) { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; }
function roundRect(s, x, y, w, h, r) { s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); }
function hexAlpha(cell = 22, hole = 0.78) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#000';
    const r = cell / 2 * hole, dx = cell * 0.866, dy = cell * 0.75;
    for (let j = -1, row = 0; j * dy < h + cell; j++, row++) for (let i = -1; i * dx < w + cell; i++) {
      const cx = i * dx + (row % 2 ? dx / 2 : 0), cy = j * dy; x.beginPath();
      for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; x.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.fill();
    }
  }, false);
}

/* ---------- Ventilateurs ---------- */
function bladeGeo(rIn, rOut, n, sweep, pitch, thick, cover = 0.92) {
  const N = 12, sector = TAU / n, p1 = [], p2 = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N, r = rIn + (rOut - rIn) * f, c = sweep * Math.pow(f, 1.25), w = sector * cover * (0.32 + 0.22 * f);
    p1.push([r * Math.cos(c + w), r * Math.sin(c + w)]); p2.push([r * Math.cos(c - w), r * Math.sin(c - w)]);
  }
  const s = new THREE.Shape(); s.moveTo(p1[0][0], p1[0][1]); p1.forEach(p => s.lineTo(p[0], p[1]));
  const tipC = sweep, tipA = Math.atan2(p1[N][1], p1[N][0]), tipB = Math.atan2(p2[N][1], p2[N][0]);
  s.absarc(0, 0, rOut, tipA, tipB, true); for (let i = N; i >= 0; i--) s.lineTo(p2[i][0], p2[i][1]);
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, -thick / 2); g.rotateZ(-tipC / 2); g.rotateX(pitch); g.rotateZ(tipC / 2);
  const list = []; for (let i = 0; i < n; i++) { const gi = g.clone(); gi.rotateZ(i * sector); list.push(gi); }
  const m = mergeGeometries(list); m.computeVertexNormals(); return m;
}
const RING_SEG = 72;
function ringGeo(r, tube, seg = RING_SEG) {
  const g = new THREE.TorusGeometry(r, tube, 6, seg); const pos = g.attributes.position, n = pos.count;
  const u = new Float32Array(n); for (let i = 0; i < n; i++) { const a = Math.atan2(pos.getY(i), pos.getX(i)); u[i] = ((a / TAU) % 1 + 1) % 1; }
  g.userData.u = u; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); return g;
}
/* Bandeau LED le long d'une ligne brisée ; u = position le long du bandeau (0 → 1) */
function stripGeo(pts, t) {
  const segs = []; let tot = 0;
  for (let i = 0; i < pts.length - 1; i++) { const a = new THREE.Vector3(...pts[i]), b = new THREE.Vector3(...pts[i + 1]), L = a.distanceTo(b); segs.push({ a, b, L, s0: tot }); tot += L; }
  const list = segs.map(({ a, b, L, s0 }) => {
    const g = new THREE.BoxGeometry(L, t, t, Math.max(1, Math.round(L / 0.006)), 1, 1), pos = g.attributes.position, n = pos.count, uu = new Float32Array(n);
    for (let i = 0; i < n; i++) uu[i] = (s0 + pos.getX(i) + L / 2) / tot;
    g.setAttribute('uu', new THREE.Float32BufferAttribute(uu, 1));
    const dir = b.clone().sub(a).normalize(); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir));
    const m = a.clone().add(b).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); return g;
  });
  const g = mergeGeometries(list); g.userData.u = g.attributes.uu.array; g.deleteAttribute('uu');
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g;
}
const ledMat = () => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

/* Ventilateur 120 mm (ou autre taille). Face éclairée vers +Z. style : ring | infinity | hub */
function makeFan(ctx, o) {
  const size = o.size || 0.12, a = size / 2, thick = o.thick || 0.025, rHole = a * 0.955, style = o.style || 'ring';
  const g = new THREE.Group(); g.userData.part = o.part;
  const frameMat = ctx.mats.fanFrame;
  const fs = new THREE.Shape(); roundRect(fs, -a, -a, size, size, 0.008);
  const hp = new THREE.Path(); hp.absarc(0, 0, rHole, 0, TAU, true); fs.holes.push(hp);
  const fg = new THREE.ExtrudeGeometry(fs, { depth: thick, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 2, curveSegments: 40 });
  fg.translate(0, 0, -thick / 2); g.add(new THREE.Mesh(fg, frameMat));
  // moyeu et bras (côté arrière)
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.17, size * 0.17, thick * 0.55, 32), ctx.mats.fanHub); hub.rotation.x = Math.PI / 2; hub.position.z = -thick * 0.18; g.add(hub);
  for (let i = 0; i < 4; i++) { const arm = box(rHole, 0.003, 0.004, frameMat); arm.position.set(Math.cos(i * TAU / 4 + 0.4) * rHole / 2, Math.sin(i * TAU / 4 + 0.4) * rHole / 2, -thick / 2 + 0.002); arm.rotation.z = i * TAU / 4 + 0.4; g.add(arm); }
  // rotor
  const rotor = new THREE.Group(); rotor.position.z = thick * 0.08;
  const bMat = style === 'hub' ? new THREE.MeshPhysicalMaterial({ color: 0x8d939b, roughness: 0.4, transparent: true, opacity: 0.5, emissive: 0x000000, side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({ color: style === 'infinity' ? 0x0d0d0f : 0x141518, roughness: 0.45, metalness: 0.1, transparent: true, opacity: style === 'ring' ? 0.9 : 0.85, side: THREE.DoubleSide });
  const nb = o.blades || 9;
  rotor.add(new THREE.Mesh(bladeGeo(size * 0.175, rHole - 0.0015, nb, o.reverse ? -0.55 : 0.55, o.reverse ? -0.5 : 0.5, 0.0016), bMat));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.165, size * 0.17, thick * 0.32, 36), ctx.mats.fanCap); cap.rotation.x = Math.PI / 2; cap.position.z = thick * 0.12; rotor.add(cap);
  g.add(rotor);
  const leds = [];
  const addRing = (r, tube, z, gain, halo = true) => {
    const m = new THREE.Mesh(ringGeo(r, tube), ledMat()); m.position.z = z; m.userData.gain = gain; g.add(m); leds.push(m);
    if (halo && gain > 0.3) { const h = new THREE.Mesh(ringGeo(r, tube * 3.2, 48), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); h.position.z = z; h.userData.gain = gain * 0.55; g.add(h); leds.push(h); }
    return m; };
  if (style === 'ring') {
    addRing(rHole + 0.0022, 0.0019, thick / 2 + 0.0009, 1);
    addRing(rHole + 0.0022, 0.0014, -thick / 2 - 0.0007, 0.5);
    // diffuseur laiteux devant l'anneau
    const dif = new THREE.Mesh(new THREE.RingGeometry(rHole - 0.001, rHole + 0.004, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.06, toneMapped: false })); dif.position.z = thick / 2 + 0.0004; g.add(dif);
  } else if (style === 'infinity') {
    // plaque avant fumée + tunnel d'anneaux (effet miroir infini)
    const ps = new THREE.Shape(); roundRect(ps, -a, -a, size, size, 0.008); const ph = new THREE.Path(); ph.absarc(0, 0, rHole * 0.86, 0, TAU, true); ps.holes.push(ph);
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(ps, { depth: 0.0015, bevelEnabled: false, curveSegments: 40 }), ctx.mats.mirror); plate.position.z = thick / 2; g.add(plate);
    for (let k = 0; k < 8; k++) addRing(rHole * 0.9 * Math.pow(0.968, k), 0.0014 * Math.pow(0.9, k), thick / 2 - 0.001 - k * 0.0034, Math.pow(0.7, k), k < 2);
    const back = new THREE.Mesh(new THREE.CircleGeometry(rHole * 0.9, 48), ctx.mats.mirror); back.position.z = thick / 2 - 0.03; g.add(back);
    addRing(a * 0.93, 0.0011, thick / 2 + 0.0016, 0.5).userData.square = true;
  } else if (style === 'plain') { // ventilateur sans éclairage
  } else { // hub : LED dans le moyeu + pales translucides
    const disc = new THREE.Mesh(new THREE.CircleGeometry(size * 0.15, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); disc.position.z = thick * 0.29; rotor.add(disc); g.userData.hubDisc = disc;
    addRing(rHole + 0.002, 0.0013, thick / 2 + 0.0008, 0.5);
  }
  g.userData.fan = { rotor, leds, bMat, style, speed: o.speed || 1, reverse: !!o.reverse };
  return g;
}

/* ---------- Textures détaillées ---------- */
function pcbTexture() {
  const W = 976, H = 1220, S = W / 0.244; // px par mètre
  return canvasTex(W, H, (x) => {
    const R = rng(7);
    x.fillStyle = '#16181b'; x.fillRect(0, 0, W, H);
    // pistes
    x.strokeStyle = 'rgba(90,96,108,.18)'; x.lineWidth = 1.2;
    for (let i = 0; i < 420; i++) { let px = R() * W, py = R() * H; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { if (R() < .5) px += (R() - .5) * 160; else py += (R() - .5) * 160; x.lineTo(px, py); } x.stroke(); }
    // motif TUF (bandes camouflage grises)
    x.save(); x.globalAlpha = .55;
    for (let i = 0; i < 26; i++) { x.fillStyle = R() < .5 ? '#2a2d31' : '#202327'; x.beginPath(); const cx = 0.6 * W + R() * 0.4 * W, cy = 0.55 * H + R() * 0.45 * H; x.moveTo(cx, cy); x.lineTo(cx + 120 * R(), cy - 40); x.lineTo(cx + 160 * R(), cy + 60 * R()); x.lineTo(cx - 30, cy + 70); x.fill(); }
    x.restore();
    // liseré jaune TUF
    x.strokeStyle = '#c8a23a'; x.lineWidth = 4; x.globalAlpha = .75; x.beginPath(); x.moveTo(0.62 * W, H - 8); x.lineTo(W - 8, H - 8); x.lineTo(W - 8, 0.78 * H); x.stroke(); x.globalAlpha = 1;
    // sérigraphie
    x.fillStyle = 'rgba(230,232,236,.72)'; x.font = 'bold 26px Arial'; x.fillText('TUF GAMING B760-PLUS WIFI', 0.48 * W, 0.965 * H);
    x.font = '15px Arial'; x.fillText('DDR5_A1  A2  B1  B2', 0.66 * W, 0.075 * H); x.fillText('PCIEX16(G5)', 0.2 * W, 0.475 * H); x.fillText('M.2_1(SOCKET3)', 0.22 * W, 0.415 * H); x.fillText('ATX_PWR', 0.88 * W, 0.17 * H);
    x.fillText('CPU_FAN', 0.2 * W, 0.035 * H); x.fillText('ARGB_HEADER1', 0.05 * W, 0.98 * H); x.fillText('AURA_RGB', 0.3 * W, 0.98 * H);
    // contour socket LGA1700
    x.strokeStyle = 'rgba(230,232,236,.5)'; x.lineWidth = 2; x.strokeRect((0.105 - 0.0225) * S, (0.075 - 0.0225) * S, 0.045 * S, 0.045 * S);
    // trous de fixation
    x.fillStyle = '#9a9ea6'; [[0.006, 0.01], [0.2, 0.01], [0.006, 0.16], [0.2, 0.16], [0.006, 0.295], [0.2, 0.295], [0.236, 0.01], [0.236, 0.295]].forEach(p => { x.beginPath(); x.arc(p[0] * S, p[1] * S, 9, 0, TAU); x.fill(); });
    // petits composants
    for (let i = 0; i < 260; i++) { x.fillStyle = R() < .5 ? '#2c2f34' : '#3a3d42'; x.fillRect(R() * W, R() * H, 4 + R() * 8, 3 + R() * 5); }
  });
}
function labelTex(w, h, draw) { return canvasTex(w, h, draw); }

/* ---------- Construction du PC ---------- */
function buildPC(ctx, b) {
  const st = ctx.st, C = b.caseP, G = b.gpuP, K = b.coolerP, aqua = C.type === 'aqua';
  const root = new THREE.Group();
  const { W, H, D } = C;
  const M = ctx.mats;
  const wallT = 0.012, glassInner = -W / 2 + 0.005;
  // distance carte mère ↔ vitre = hauteur max de ventirad du boîtier (+5 mm)
  const trayX = aqua ? glassInner + (C.coolMax || 160) / 1000 + 0.005 + 0.0081 : W / 2 - 0.022;
  const boardFront = trayX - 0.0081;
  const boardTop = H / 2 - wallT - 0.048, boardRear = -D / 2 + 0.02;
  ctx.dims = { W, H, D, trayX, boardFront, boardTop, boardRear };
  const reg = (obj, part) => { obj.userData.part = part; ctx.parts[part] = ctx.parts[part] || []; ctx.parts[part].push(obj); return obj; };
  ctx.parts = {}; ctx.fans = []; ctx.rings = []; ctx.clusters = {}; ctx.display = null;

  /* ===== Boîtier ===== */
  const kase = reg(new THREE.Group(), 'case'); root.add(kase);
  const frame = M.caseFrame;
  const trayEnd = boardRear + 0.244 + 0.012, sfz = (trayEnd + D / 2 - 0.008) / 2;
  const brandTex = () => labelTex(256, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#e8e8ea'; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(C.brand, w / 2, h / 2 + 2); });
  box(W, wallT, D, M.caseFloor, 0, -H / 2 + wallT / 2, 0, kase);                              // fond
  const holeX1 = aqua ? trayX - 0.006 : W / 2 - 0.012;
  const meshW = holeX1 + 0.006 - (-W / 2);
  const topMesh = new THREE.Mesh(new THREE.BoxGeometry(meshW - 0.012, 0.0025, D - 0.03), M.mesh); topMesh.position.set(-W / 2 + meshW / 2, H / 2 - 0.004, 0); kase.add(topMesh);
  const tf = new THREE.Shape(); roundRect(tf, -W / 2, -D / 2, W, D, 0.004);
  const th = new THREE.Path(); th.moveTo(-W / 2 + 0.006, -D / 2 + 0.015); th.lineTo(holeX1, -D / 2 + 0.015); th.lineTo(holeX1, D / 2 - 0.015); th.lineTo(-W / 2 + 0.006, D / 2 - 0.015); th.lineTo(-W / 2 + 0.006, -D / 2 + 0.015); tf.holes.push(th);
  const topFrame = new THREE.Mesh(new THREE.ExtrudeGeometry(tf, { depth: wallT, bevelEnabled: false }), frame); topFrame.rotation.x = Math.PI / 2; topFrame.position.y = H / 2; kase.add(topFrame);
  box(W, H - 2 * wallT, 0.002, M.backWall, 0, 0, -D / 2 + 0.001, kase);                       // face arrière
  box(0.002, H - 2 * wallT, D, M.sidePanel, W / 2 - 0.001, 0, 0, kase);                        // panneau droit
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => kase.add(rbox(0.045, 0.014, 0.03, 0.004, M.rubber, sx * (W / 2 - 0.035), -H / 2 - 0.007, sz * (D / 2 - 0.04))));
  [[-0.085, 0.064], [-0.128, 0.04], [-0.25, 0.05]].forEach(([by, h]) => box(0.004, h, 0.012, M.rubber, trayX, boardTop + by, boardRear + 0.25, kase));
  box(0.004, 0.012, 0.06, M.rubber, trayX, boardTop + 0.02, boardRear + 0.04, kase);
  const glassL = new THREE.Mesh(new THREE.BoxGeometry(0.004, H - 2 * wallT - 0.001, D - 0.002), M.glass); glassL.position.set(-W / 2 + 0.002, 0, 0); glassL.renderOrder = 10; root.add(glassL); reg(glassL, 'case');
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x5f6e6a, transparent: true, opacity: 0.35 });
  const glasses = [glassL];
  const shroudH = 0.09;
  if (aqua) {
    // cache de la chambre arrière + logo
    box(W / 2 - trayX, H - 2 * wallT, 0.003, M.caseFrame, (trayX + W / 2) / 2, 0, D / 2 - 0.004, kase);
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.016), new THREE.MeshBasicMaterial({ map: brandTex(), transparent: true }));
    logo.material.color.setScalar(0.7); logo.position.set((trayX + W / 2) / 2, -H / 2 + 0.05, D / 2 - 0.0024); kase.add(logo);
    // plateau (ouvert devant la carte mère pour les ventilateurs latéraux) + support
    box(0.002, H - 2 * wallT, trayEnd + D / 2, M.tray, trayX + 0.001, 0, (trayEnd - D / 2) / 2, kase);
    [-1, 1].forEach(s => box(0.003, H - 2 * wallT, 0.006, M.caseFrame, trayX + 0.002, 0, sfz + s * 0.063, kase));
    const glassF = new THREE.Mesh(new THREE.BoxGeometry(W - 0.006, H - 2 * wallT - 0.001, 0.004), M.glass); glassF.position.set(0.001, 0, D / 2 - 0.0005); glassF.renderOrder = 10; root.add(glassF); reg(glassF, 'case'); glasses.push(glassF);
  } else {
    // façade maillée, plateau plein, cache-alimentation avec logo
    box(W - 0.002, H - 2 * wallT, 0.004, M.mesh, 0, 0, D / 2 - 0.002, kase);
    box(W, 0.016, 0.006, frame, 0, H / 2 - wallT - 0.008, D / 2 - 0.003, kase); box(W, 0.016, 0.006, frame, 0, -H / 2 + wallT + 0.008, D / 2 - 0.003, kase);
    box(0.002, H - 2 * wallT, D - 0.01, M.tray, trayX + 0.001, 0, 0, kase);
    const shZ1 = D / 2 - 0.045, shL = shZ1 + D / 2 - 0.004, shC = (shZ1 - D / 2 + 0.004) / 2;
    box(trayX + W / 2 - 0.006, 0.002, shL, M.tray, (trayX - W / 2) / 2 + 0.001, -H / 2 + wallT + shroudH, shC, kase);
    box(0.002, shroudH, shL, M.tray, -W / 2 + 0.006, -H / 2 + wallT + shroudH / 2, shC, kase);
    box(trayX + W / 2 - 0.006, shroudH, 0.002, M.tray, (trayX - W / 2) / 2 + 0.001, -H / 2 + wallT + shroudH / 2, shZ1, kase);
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.018), new THREE.MeshBasicMaterial({ map: brandTex(), transparent: true }));
    logo.material.color.setScalar(0.75); logo.rotation.y = -Math.PI / 2; logo.position.set(-W / 2 + 0.0068, -H / 2 + wallT + shroudH / 2, shC + 0.05); kase.add(logo);
  }
  glasses.forEach(gm => gm.add(new THREE.LineSegments(new THREE.EdgesGeometry(gm.geometry), edgeMat)));

  /* ===== Carte mère (repère carte : x vers l'avant, y vers le haut, z vers la vitre) ===== */
  const board = reg(new THREE.Group(), 'cm');
  board.position.set(boardFront, boardTop, boardRear); board.rotation.y = -Math.PI / 2; root.add(board);
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.244, 0.305, 0.0016), [M.pcbEdge, M.pcbEdge, M.pcbEdge, M.pcbEdge, M.pcb, M.pcbEdge]);
  pcb.position.set(0.122, -0.1525, -0.0008); board.add(pcb);
  const B = (w, h, d, mat, x, y, z) => box(w, h, d, mat, x, y, z, board);
  // capot I/O + radiateurs VRM
  const io = rbox(0.034, 0.13, 0.036, 0.004, M.heatsink, 0.012, -0.075, 0.018); board.add(io);
  const ioLbl = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.028), new THREE.MeshStandardMaterial({ map: labelTex(512, 128, (x, w, h) => { x.fillStyle = '#2b2e33'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8b44a'; x.fillRect(0, h - 10, w, 6); x.fillStyle = '#e9eaec'; x.font = 'bold 54px Arial'; x.textAlign = 'center'; x.fillText('TUF GAMING', w / 2, 74); }), roughness: .5, metalness: .4 }));
  ioLbl.rotation.z = Math.PI / 2; ioLbl.position.set(0.012, -0.075, 0.0362); board.add(ioLbl);
  board.add(rbox(0.02, 0.105, 0.03, 0.003, M.heatsink, 0.042, -0.082, 0.015));
  board.add(rbox(0.1, 0.02, 0.026, 0.003, M.heatsink, 0.1, -0.024, 0.013));
  for (let i = 0; i < 9; i++) B(0.002, 0.1, 0.004, M.heatsinkDark, 0.034 + i * 0.002, -0.082, 0.031); // ailettes
  // socket et rétention (visible sous le ventirad)
  B(0.054, 0.054, 0.004, M.metal, 0.105, -0.075, 0.002);
  // slots DIMM + 2 barrettes (A2, B2)
  for (let i = 0; i < 4; i++) { B(0.0062, 0.133, 0.0085, M.slot, 0.165 + i * 0.0078, -0.082, 0.004); B(0.006, 0.007, 0.011, M.slotLatch, 0.165 + i * 0.0078, -0.082 + 0.07, 0.005); }
  const ramTex = labelTex(270, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#0d0e10'); g.addColorStop(1, '#1d1f23'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f3237'; x.lineWidth = 6; for (let i = -4; i < 16; i++) { x.beginPath(); x.moveTo(0, i * 80); x.lineTo(w, i * 80 + 140); x.stroke(); } x.save(); x.translate(w / 2, h / 2); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.fillStyle = '#c9ccd2'; x.font = 'bold 82px Arial'; x.fillText('VENGEANCE', 0, -6); x.font = '38px Arial'; x.fillStyle = '#8a8f98'; x.fillText('CORSAIR  ·  DDR5-6000', 0, 52); x.restore(); });
  const ramMat = new THREE.MeshStandardMaterial({ map: ramTex, roughness: .45, metalness: .55 });
  const ramGrp = reg(new THREE.Group(), 'ram'); board.add(ramGrp);
  [1, 3].forEach(i => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.0065, 0.133, 0.035), [ramMat, ramMat, M.heatsinkDark, M.heatsinkDark, M.heatsinkDark, M.heatsinkDark]); s.rotation.x = 0; s.position.set(0.165 + i * 0.0078, -0.082, 0.0085 + 0.0175); ramGrp.add(s); });
  // 24 broches
  B(0.008, 0.052, 0.013, M.connector, 0.238, -0.085, 0.0065);
  // slots PCIe
  B(0.089, 0.0075, 0.0115, M.pcieSteel, 0.09, -0.155, 0.00575);
  B(0.089, 0.0075, 0.0105, M.slot, 0.09, -0.235, 0.0053);
  B(0.025, 0.0075, 0.0105, M.slot, 0.058, -0.195, 0.0053); B(0.025, 0.0075, 0.0105, M.slot, 0.058, -0.275, 0.0053);
  // M.2 et chipset
  const m2Tex = labelTex(512, 64, (x, w, h) => { x.fillStyle = '#2a2d31'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a3e44'; for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(i * 14, 0); x.lineTo(i * 14, h); x.stroke(); } x.fillStyle = '#d8b44a'; x.font = 'bold 30px Arial'; x.fillText('TUF GAMING', 14, 42); });
  const m2Mat = new THREE.MeshStandardMaterial({ map: m2Tex, roughness: .45, metalness: .5 });
  B(0.09, 0.016, 0.006, m2Mat, 0.095, -0.135, 0.003); B(0.085, 0.016, 0.006, m2Mat, 0.1, -0.252, 0.003);
  const chip = rbox(0.05, 0.045, 0.012, 0.003, m2Mat, 0.205, -0.268, 0.006); board.add(chip);
  // condensateurs
  const capG = new THREE.CylinderGeometry(0.0028, 0.0028, 0.008, 14);
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(capG, M.cap); c.rotation.x = Math.PI / 2; c.position.set(0.06 + i * 0.0065, -0.045, 0.004); board.add(c); }
  // CPU (sous le ventirad)
  B(0.045, 0.0375, 0.003, M.metal, 0.105, -0.075, 0.0055);

  /* ===== Ventirad ===== */
  const cool = reg(new THREE.Group(), 'ventirad'); cool.position.set(0.105, -0.075, 0); board.add(cool);
  const finCount = 58, finMat = M.fin, finG = new THREE.BoxGeometry(0.047, 0.12, 0.0005);
  const towers = K.id === 'pa120' ? [-0.035, 0.035] : [0];  // AG400 et modèle générique : une tour
  const fz0 = 0.04, fz1 = K.h - 0.01;
  towers.forEach(tx => {
    const tw = K.id === 'pa120' ? 0.026 : 0.047;
    const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(tw, 0.12, 0.0005), finMat, finCount);
    const m4 = new THREE.Matrix4(); for (let i = 0; i < finCount; i++) { m4.makeTranslation(tx, 0, fz0 + (fz1 - fz0) * i / (finCount - 1)); fins.setMatrixAt(i, m4); }
    cool.add(fins);
  });
  // caloducs
  const pipeMat = K.id === 'pa120' ? M.nickel : M.copper;
  for (let i = 0; i < 4; i++) {
    const yy = -0.042 + i * 0.028, path = new THREE.CatmullRomCurve3(towers.length === 2 ? [new THREE.Vector3(-0.035, yy, K.h - 0.008), new THREE.Vector3(-0.035, yy, 0.02), new THREE.Vector3(-0.012, yy, 0.006), new THREE.Vector3(0.012, yy, 0.006), new THREE.Vector3(0.035, yy, 0.02), new THREE.Vector3(0.035, yy, K.h - 0.008)]
      : [new THREE.Vector3(-0.011, yy, K.h - 0.008), new THREE.Vector3(-0.011, yy, 0.02), new THREE.Vector3(0, yy, 0.006), new THREE.Vector3(0.011, yy, 0.02), new THREE.Vector3(0.011, yy, K.h - 0.008)]);
    cool.add(new THREE.Mesh(new THREE.TubeGeometry(path, 40, 0.003, 10, false), pipeMat));
  }
  box(0.04, 0.042, 0.008, M.nickel, 0, 0, 0.004, cool); box(0.075, 0.012, 0.004, M.metal, 0, 0, 0.01, cool);
  // capot supérieur + afficheur (AG400 Digital)
  if (K.id === 'ag400') {
    const top = rbox(0.05, 0.122, 0.006, 0.002, M.coolerTop, 0, 0, K.h - 0.003); cool.add(top);
    const dispTex = canvasTex(256, 128, () => {});
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.022), new THREE.MeshBasicMaterial({ map: dispTex, toneMapped: false }));
    disp.position.set(0, 0.018, K.h + 0.0003); cool.add(disp);
    ctx.display = { tex: dispTex, t: 0, temp: 41 };
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.011), new THREE.MeshBasicMaterial({ map: labelTex(256, 64, (x, w, h) => { x.fillStyle = '#b8bcc4'; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.fillText('DEEPCOOL', w / 2, 46); }), transparent: true }));
    lbl.position.set(0, -0.036, K.h + 0.0003); cool.add(lbl);
  } else {
    towers.forEach(tx => cool.add(rbox(towers.length === 2 ? 0.028 : 0.05, 0.122, 0.004, 0.0015, M.coolerTopSilver, tx, 0, K.h - 0.002)));
  }
  // ventilateurs du ventirad (face éclairée vers l'avant du boîtier)
  const cfPos = K.id === 'pa120' ? [0, 0.06] : (K.plus ? [-0.0365, 0.0365] : [0.0365]);
  cfPos.forEach((fx, i) => {
    const f = makeFan(ctx, { part: 'ventirad', style: K.fanStyle, speed: 0.9 });
    f.rotation.y = Math.PI / 2; f.position.set(fx, 0, 0.03 + 0.06); cool.add(f);
    ctx.fans.push({ g: f, zone: K.fanStyle === 'plain' ? null : 'cooler', idx: i, cluster: 'cooler' });
  });

  /* ===== Carte graphique (repère carte) ===== */
  const gpu = reg(new THREE.Group(), 'gpu'); board.add(gpu);
  const yb = -0.148, L = G.L, Hc = G.Hc, T = G.T, x0 = -0.018;
  gpu.position.set(x0, yb, 0);
  // plaque arrière
  const bpTex = labelTex(1024, 384, (x, w, h) => { x.fillStyle = '#16171a'; x.fillRect(0, 0, w, h); x.fillStyle = '#202226'; for (let i = 0; i < 26; i++) x.fillRect(80 + i * 34, 60, 14, h - 120); x.fillStyle = '#d0d2d6'; x.font = 'bold 64px Arial'; x.fillText(G.brand, 60, h - 40); x.fillStyle = G.accent; x.fillRect(w - 260, h - 70, 200, 10); });
  const bp = new THREE.Mesh(new THREE.BoxGeometry(L, 0.0025, Hc - 0.004), [M.gpuEdge, M.gpuEdge, new THREE.MeshStandardMaterial({ map: bpTex, roughness: .45, metalness: .45 }), M.gpuEdge, M.gpuEdge, M.gpuEdge]);
  bp.position.set(L / 2 + 0.002, -0.00125, Hc / 2); gpu.add(bp);
  box(L - 0.004, 0.0016, Hc - 0.006, M.gpuPcb, L / 2, -0.004, Hc / 2 - 0.002, gpu);
  // radiateur (ailettes)
  const finN = Math.floor((L - 0.03) / 0.0024);
  const gf = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0004, T - 0.024, Hc - 0.012), M.gpuFin, finN);
  const m4 = new THREE.Matrix4(); for (let i = 0; i < finN; i++) { m4.makeTranslation(0.015 + i * 0.0024, -0.006 - (T - 0.024) / 2, Hc / 2); gf.setMatrixAt(i, m4); } gpu.add(gf);
  // caloducs visibles
  for (let i = 0; i < 4; i++) { const yy = -0.012 - i * 0.006; const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0.03, yy, Hc - 0.018), new THREE.Vector3(L - 0.03, yy, Hc - 0.018), new THREE.Vector3(L - 0.012, yy, Hc - 0.04), new THREE.Vector3(L - 0.03, yy, 0.03)]); gpu.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.0028, 8, false), M.nickel)); }
  // carénage avec trous de ventilateurs (face vers le bas)
  const ss = new THREE.Shape(); roundRect(ss, 0, 0, L, Hc, 0.008);
  const nf = G.fans, fr = Math.min(0.047, (L - 0.03) / nf / 2 - 0.003), fxs = [];
  for (let i = 0; i < nf; i++) { const cx = 0.016 + (L - 0.032) * (i + 0.5) / nf; fxs.push(cx); const p = new THREE.Path(); p.absarc(cx, Hc / 2, fr, 0, TAU, true); ss.holes.push(p); }
  const shroud = new THREE.Mesh(new THREE.ExtrudeGeometry(ss, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 40 }), M.gpuShroud);
  shroud.rotation.x = Math.PI / 2; shroud.position.set(0, -T + 0.012, 0); gpu.add(shroud);
  fxs.forEach((cx, i) => {
    const rot = new THREE.Group(); rot.add(new THREE.Mesh(bladeGeo(0.013, fr - 0.002, 11, 0.6, 0.45, 0.0014, 0.95), M.gpuBlade));
    const hubD = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.004, 30), new THREE.MeshStandardMaterial({ map: labelTex(128, 128, (x, w, h) => { x.fillStyle = '#121315'; x.fillRect(0, 0, w, h); x.fillStyle = G.accent; x.beginPath(); x.arc(w / 2, h / 2, 40, 0, TAU); x.lineWidth = 6; x.strokeStyle = G.accent; x.stroke(); x.fillStyle = '#ddd'; x.font = 'bold 22px Arial'; x.textAlign = 'center'; x.fillText(G.brand.slice(0, 1), w / 2, h / 2 + 8); }), roughness: .4, metalness: .5 }));
    rot.add(hubD); hubD.rotation.x = Math.PI / 2;
    const fg = new THREE.Group(); fg.add(rot); fg.position.set(cx, -T + 0.006, Hc / 2); fg.rotation.x = Math.PI / 2; gpu.add(fg);
    ctx.fans.push({ g: fg, gpuRotor: rot, zone: null, idx: 10 + i });
  });
  // tranche visible depuis la vitre : marque + modèle
  const edgeTex = labelTex(1400, 270, (x, w, h) => {
    x.fillStyle = '#1b1d21'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e8e9ec'; x.font = 'bold 74px Arial'; x.fillText(G.brand, 80, 150); const bw = x.measureText(G.brand).width;
    x.fillStyle = G.accent; x.fillRect(80 + bw + 30, 96, 10, 70); x.font = 'italic bold 74px Arial'; x.fillText(G.line, 80 + bw + 60, 150);
    x.fillStyle = '#9ea3ab'; x.font = '34px Arial'; x.fillText(G.model, 82, 210); x.fillStyle = G.accent; x.fillRect(w - 330, h - 46, 260, 8);
  });
  const edge = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.01, T - 0.004), new THREE.MeshStandardMaterial({ map: edgeTex, roughness: .4, metalness: .45 }));
  edge.position.set(L / 2, -T / 2, Hc + 0.0003); gpu.add(edge);
  box(L - 0.004, T, 0.002, M.gpuShroud, L / 2, -T / 2, Hc - 0.001, gpu);
  // embout avant du carénage (cache les caloducs)
  box(0.003, T - 0.01, Hc - 0.006, M.gpuShroud, L - 0.0015, -T / 2 - 0.004, Hc / 2 - 0.001, gpu);
  // équerre + ports + connecteur PCIe
  box(0.0012, T + 0.012, Hc + 0.008, M.bracket, -0.0006, -T / 2 + 0.004, Hc / 2 - 0.004, gpu);
  box(0.085, 0.0014, 0.007, M.gold, 0.108, -0.004, 0.0, gpu);
  // connecteurs d'alimentation 2×8 broches (bord supérieur, côté vitre)
  const pinsN = G.pins === '8x3' ? 3 : G.pins === '8x2' ? 2 : 1, pc = [];
  for (let i = 0; i < pinsN; i++) { const px = L - 0.05 - (pinsN - 1 - i) * 0.025; box(G.pins === '16' ? 0.019 : 0.0205, 0.0085, 0.012, M.connector, px, -0.0085, Hc + 0.006, gpu); pc.push(px); }
  // pied/support anti-affaissement : non

  /* ===== Alimentation (chambre arrière) ===== */
  const psu = reg(new THREE.Group(), 'alim'); root.add(psu);
  const PS = b.psuP || { brand: 'CORSAIR', model: 'CX750' };
  const psuTex = labelTex(512, 256, (x, w, h) => { x.fillStyle = '#121315'; x.fillRect(0, 0, w, h); x.fillStyle = '#e6e7ea'; x.font = 'bold 50px Arial'; x.fillText(PS.brand.slice(0, 14), 36, 110); x.fillStyle = '#f0c419'; x.font = 'bold 38px Arial'; x.fillText((PS.model || '').slice(0, 20), 36, 172); });
  const psuMat = new THREE.MeshStandardMaterial({ map: psuTex, roughness: .6 });
  if (aqua) { const px = Math.min(0.086, W / 2 - trayX - 0.008); psu.position.set(trayX + 0.004 + px / 2, -H / 2 + wallT + 0.076, -D / 2 + 0.01 + 0.075); psu.add(new THREE.Mesh(new THREE.BoxGeometry(px, 0.15, 0.14), [psuMat, M.psu, M.psu, M.psu, M.psu, M.psu])); }
  else { psu.position.set((trayX - W / 2) / 2, -H / 2 + wallT + 0.044, -D / 2 + 0.08); psu.add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.086, 0.14), [M.psu, psuMat, M.psu, M.psu, M.psu, M.psu])); }
  // SSD/disques : rien de visible

  /* ===== Ventilateurs du boîtier (plan : fournis et/ou miroirs ajoutés) ===== */
  const layout = (st.layout && C.layouts.includes(st.layout)) ? st.layout : C.defLayout; ctx.layout = layout;
  const mainCx = (-W / 2 + (aqua ? trayX : boardFront)) / 2;
  const zRow = (n) => { const a = []; for (let i = 0; i < n; i++) a.push(Math.min(-D / 2 + 0.085 + i * 0.125, D / 2 - (aqua ? 0.075 : 0.105))); return a; };
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const slotPos = (slot, k) => {
    if (slot === 'side') { const ys = [-0.11, 0.012, 0.134].map(y => y * (H / 0.415)); return { p: V3(trayX + 0.0145, ys[k], sfz), r: [0, -Math.PI / 2, 0], rev: true, cl: 'side' }; }
    if (slot === 'low' || slot === 'top') {
      const top = slot === 'top' || layout === 'haut', z = zRow(C.slots[slot] || 3)[k];
      return top ? { p: V3(mainCx, H / 2 - wallT - 0.0135, z), r: [Math.PI / 2, 0, 0], rev: false, cl: 'top' } : { p: V3(mainCx, -H / 2 + wallT + 0.0135, z), r: [-Math.PI / 2, 0, 0], rev: true, cl: 'bottom' };
    }
    if (slot === 'rear') return { p: V3(mainCx - 0.016, boardTop - 0.065, -D / 2 + 0.0165), r: [0, 0, 0], rev: false, cl: 'rear' };
    if (slot === 'front') return { p: V3(0, -H / 2 + wallT + 0.075 + k * 0.125, D / 2 - 0.0175), r: [0, 0, 0], rev: false, cl: 'front' };
    return null;
  };
  ctx.added = 0; ctx.caseFans = 0; let kf = 0;
  (b.plan || []).forEach(f => {
    const s = slotPos(f.slot, f.k); if (!s) return;
    const fan = makeFan(ctx, { part: 'fans', style: f.style, reverse: s.rev, speed: 1 }); fan.position.copy(s.p); fan.rotation.set(s.r[0], s.r[1], s.r[2]); root.add(fan);
    ctx.fans.push({ g: fan, zone: f.style === 'plain' ? null : 'fans', idx: kf++, cluster: s.cl }); reg(fan, 'fans'); ctx.caseFans++; if (f.added) ctx.added++;
  });

  /* ===== Câbles : faisceaux de fils gainés (ou fils lumineux ARGB en aperçu) ===== */
  const toWorld = (v) => board.localToWorld(v.clone());
  root.updateMatrixWorld(true);
  const WY = new THREE.Vector3(0, 1, 0), WZ = new THREE.Vector3(0, 0, 1);
  const bundles = [];
  const route = (pts, axis, n, r, part) => bundles.push({ pts: pts.map(toWorld), axis, n, r, part });
  // 24 broches (12 fils de front, dans l'axe vertical du connecteur)
  route([new THREE.Vector3(0.242, -0.085, 0.013), new THREE.Vector3(0.246, -0.085, 0.022), new THREE.Vector3(0.251, -0.085, 0.012), new THREE.Vector3(0.251, -0.085, -0.002), new THREE.Vector3(0.251, -0.085, -0.016)], WY, 12, 0.0021, '24');
  // 2 × PCIe 8 broches : sortent vers la vitre puis se couchent sur la plaque arrière jusqu'au passe-câble
  pc.forEach((px, i) => { const gx = x0 + px, gy = yb + 0.004 + i * 0.0001, big = G.pins === '16'; route([new THREE.Vector3(gx, yb - 0.0085, Hc + 0.01), new THREE.Vector3(gx, yb - 0.004, Hc + 0.022), new THREE.Vector3(gx, gy, Hc + 0.008), new THREE.Vector3(gx + (0.251 - gx) * 0.5, gy, Hc * 0.55), new THREE.Vector3(0.251, gy, 0.03), new THREE.Vector3(0.251, gy, -0.016)], WZ, big ? 6 : 4, big ? 0.0017 : 0.0022, 'pcie'); });
  // EPS 8 broches (haut gauche)
  box(0.009, 0.019, 0.012, M.connector, 0.03, -0.012, 0.006, board);
  route([new THREE.Vector3(0.03, -0.012, 0.012), new THREE.Vector3(0.03, -0.002, 0.02), new THREE.Vector3(0.03, 0.016, 0.012), new THREE.Vector3(0.03, 0.024, -0.014)], WZ, 4, 0.002, 'eps');
  bundles.forEach((bd, bi) => {
    const sp = bd.r * 2.08, lit = st.cables && bd.part !== 'eps';
    for (let s = 0; s < bd.n; s++) {
      const off = (s - (bd.n - 1) / 2) * sp, curve = new THREE.CatmullRomCurve3(bd.pts.map(p => p.clone().addScaledVector(bd.axis, off)));
      const tg = new THREE.TubeGeometry(curve, 48, bd.r, 6, false);
      if (lit) {
        const n = tg.attributes.position.count, u = new Float32Array(n), stripe = new Float32Array(n);
        for (let v = 0; v < n; v++) { u[v] = Math.floor(v / 7) / 48; stripe[v] = s % 2 ? 0.55 : 1; }
        tg.userData.u = u; tg.userData.stripe = stripe; tg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
        const m = new THREE.Mesh(tg, ledMat()); root.add(m); reg(m, 'cables');
        ctx.rings.push({ mesh: m, zone: 'cables', idx: 30 + bi, gain: 0.85, cable: true });
      } else { const m = new THREE.Mesh(tg, M.sleeve); root.add(m); reg(m, 'cables'); }
    }
  });

  /* ===== Anneaux LED enregistrés pour l'animation ===== */
  root.updateMatrixWorld(true);
  const tmp = new THREE.Vector3();
  ctx.fans.forEach(f => {
    if (!f.zone) return; const L = f.g.userData.fan.leds;
    L.forEach(m => ctx.rings.push({ mesh: m, zone: f.zone, idx: f.idx, gain: m.userData.gain, fan: f }));
    f.g.getWorldPosition(tmp); f.center = tmp.clone();
  });
  // éclairage extérieur du boîtier (M.RED : bandeaux ARGB sur l'extérieur ; emplacement approximatif)
  ctx.ext = !!C.ext;
  if (C.ext) {
    const e = 0.0035, yb = -H / 2 + wallT * 0.5, yt = H / 2 - wallT * 0.5, xl = -W / 2 - e, zf = D / 2 + e, xr = W / 2 + 0.0005;
    const lines = [
      [[xr, yb, zf], [xl, yb, zf], [xl, yb, -D / 2 + 0.01]],   // pied : façade + côté vitré
      [[xl, yb + 0.01, zf], [xl, yt - 0.01, zf]],                 // montant d'angle entre les deux vitres
      [[xl, yt, -D / 2 + 0.01], [xl, yt, zf], [xr, yt, zf]],      // haut : côté vitré + façade
    ];
    lines.forEach((pts, i) => { const m = new THREE.Mesh(stripGeo(pts, 0.0032), ledMat()); root.add(m); reg(m, 'case'); ctx.rings.push({ mesh: m, zone: 'case', idx: 40 + i, gain: 1 }); });
  }
  ctx.rings.forEach(r => { const pos = r.mesh.geometry.attributes.position, n = pos.count, y = new Float32Array(n); r.mesh.updateMatrixWorld(true); const v = new THREE.Vector3(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(r.mesh.matrixWorld); y[i] = v.y; } r.y = y; });
  // grappes de lumière (une lumière ponctuelle par groupe de ventilateurs)
  const clusters = {};
  ctx.fans.forEach(f => { if (!f.zone) return; const c = clusters[f.cluster] || (clusters[f.cluster] = { zone: f.zone, pos: new THREE.Vector3(), n: 0, idx: f.idx }); c.pos.add(f.center); c.n++; });
  Object.values(clusters).forEach(c => c.pos.divideScalar(c.n));
  if (C.ext) { clusters.extBas = { zone: 'case', pos: new THREE.Vector3(-W / 4, -H / 2 + 0.01, D / 2 + 0.04), n: 1, idx: 40 }; clusters.extHaut = { zone: 'case', pos: new THREE.Vector3(-W / 2 - 0.03, H / 2 - 0.04, D / 2 + 0.02), n: 1, idx: 42 }; }
  ctx.clusters = clusters;
  return root;
}

/* ---------- Matériaux partagés ---------- */
function makeMats() {
  const mesh = hexAlpha(); mesh.wrapS = mesh.wrapT = THREE.RepeatWrapping; mesh.repeat.set(6, 9);
  const sleeveTex = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#0c0d0f'; x.fillRect(0, 0, w, h); x.strokeStyle = '#26282d'; x.lineWidth = 3; for (let i = -64; i < 128; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, h); x.stroke(); x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, h); x.stroke(); } });
  sleeveTex.wrapS = sleeveTex.wrapT = THREE.RepeatWrapping; sleeveTex.repeat.set(30, 1);
  const backTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#0d0e10'; x.fillRect(0, 0, w, h); x.fillStyle = '#050506'; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(8 + i * 16 + (j % 2) * 8, 8 + j * 16, 4.5, 0, TAU); x.fill(); } });
  backTex.wrapS = backTex.wrapT = THREE.RepeatWrapping; backTex.repeat.set(3, 3);
  return {
    caseFrame: std(0x0a0b0d, 0.5, 0.3, { envMapIntensity: 0.6 }), caseFloor: std(0x060607, 0.75, 0.15, { envMapIntensity: 0.3 }), sidePanel: std(0x0c0d0f, 0.55, 0.3, { envMapIntensity: 0.6 }), tray: std(0x101114, 0.6, 0.3, { envMapIntensity: 0.6 }), backWall: std(0x0d0e10, 0.6, 0.5, { map: backTex }),
    mesh: std(0x0e0f11, 0.45, 0.7, { alphaMap: mesh, alphaTest: 0.5, side: THREE.DoubleSide }), rubber: std(0x050505, 0.9, 0),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x9fb2c0, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.13, envMapIntensity: 1.2, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false }),
    pcb: null, pcbEdge: std(0x101113, 0.6, 0.2), heatsink: std(0x2c2f33, 0.38, 0.8), heatsinkDark: std(0x1a1c1f, 0.45, 0.7), metal: std(0x8d939b, 0.32, 0.9),
    slot: std(0x16171a, 0.6, 0.1), slotLatch: std(0x3a3d42, 0.5, 0.1), pcieSteel: std(0xa6abb2, 0.28, 0.95), connector: std(0x101012, 0.7, 0.05), cap: std(0x2d3136, 0.35, 0.8),
    fin: std(0xb9bec6, 0.32, 0.9), copper: std(0xc77b47, 0.28, 1), nickel: std(0xc5cad1, 0.22, 1), coolerTop: std(0x0f1012, 0.35, 0.6), coolerTopSilver: std(0x9aa0a8, 0.3, 0.9),
    gpuEdge: std(0x15161a, 0.45, 0.6), gpuPcb: std(0x0e1012, 0.6, 0.2), gpuFin: std(0xa3a9b1, 0.35, 0.9), gpuShroud: std(0x1c1e22, 0.42, 0.55), gpuBlade: std(0x0e0f11, 0.5, 0.1, { side: THREE.DoubleSide }),
    bracket: std(0xa9adb4, 0.3, 0.95), gold: std(0xd4a84a, 0.3, 1), psu: std(0x141517, 0.6, 0.5), sleeve: std(0xffffff, 0.75, 0.05, { map: sleeveTex }),
    fanFrame: std(0x0c0d0f, 0.5, 0.1), fanHub: std(0x111214, 0.6, 0.1), fanCap: std(0x16171a, 0.4, 0.2),
    mirror: new THREE.MeshPhysicalMaterial({ color: 0x050506, metalness: 0.2, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.92 })
  };
}

/* ---------- Effets RGB ---------- */
const PRESETS = [['#ff1e1e', 'Rouge'], ['#ff6a00', 'Orange'], ['#ffd21e', 'Jaune'], ['#28ff5a', 'Vert'], ['#00e5ff', 'Cyan'], ['#1e5bff', 'Bleu'], ['#8a2bff', 'Violet'], ['#ff2bd6', 'Rose'], ['#ffffff', 'Blanc'], ['#000000', 'Éteint']];
const EFFECTS = [['static', 'Fixe'], ['breath', 'Respiration'], ['rainbow', 'Arc-en-ciel'], ['wave', 'Vague'], ['comet', 'Comète']];
const ZONES = [['all', 'Les deux'], ['in', 'Intérieur'], ['case', 'Extérieur'], ['fans', 'Ventilos'], ['cooler', 'Ventirad'], ['cables', 'Câbles ARGB']];
const INSIDE = ['fans', 'cooler', 'cables'];

/* ---------- Interface ---------- */
const CSS = `
.p3{background:linear-gradient(180deg,var(--card2),var(--card));border:1px solid var(--line);border-radius:20px;overflow:hidden;margin:14px 0 4px}
.p3-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:16px 18px 10px;flex-wrap:wrap}
.p3-head b{font-size:18px;letter-spacing:-.01em}.p3-head span{color:var(--mute);font-size:13px}
.p3-stage{position:relative;height:min(68vh,560px);min-height:340px;background:radial-gradient(70% 60% at 50% 45%,#16191f,#0a0b0e 75%);touch-action:none;cursor:grab}
.p3-stage:active{cursor:grabbing}.p3-stage canvas{display:block;width:100%;height:100%}
.p3-hud{position:absolute;left:10px;right:10px;top:10px;display:flex;justify-content:space-between;gap:8px;pointer-events:none}
.p3-hud>div{display:flex;gap:6px;pointer-events:auto}.p3-views{overflow-x:auto;scrollbar-width:none;min-width:0}.p3-views::-webkit-scrollbar{display:none}.p3-icons button{width:38px;padding:9px 0!important;font-size:16px!important;text-align:center}
.p3 button{appearance:none;font:600 13px/1 inherit;color:var(--mute);background:rgba(16,18,23,.72);border:1px solid var(--line);border-radius:99px;padding:9px 12px;cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:.15s;white-space:nowrap}
.p3 button.on{background:var(--fg);color:#0c0d10;border-color:transparent}
.p3 button:disabled{opacity:.4;cursor:default}
.p3-tip{position:absolute;left:12px;bottom:12px;max-width:min(360px,calc(100% - 24px));background:rgba(12,13,16,.86);border:1px solid var(--line);border-radius:14px;padding:10px 12px;font-size:13px;pointer-events:none;opacity:0;transform:translateY(6px);transition:.2s;backdrop-filter:blur(10px)}
.p3-tip.on{opacity:1;transform:none}.p3-tip b{display:block;font-size:14px;margin:2px 0}.p3-tip small{color:var(--mute);text-transform:uppercase;letter-spacing:.08em;font:600 10px/1 ui-monospace,Menlo,monospace}
.p3-msg{position:absolute;inset:0;display:grid;place-items:center;color:var(--mute);font-size:14px;text-align:center;padding:20px}
.p3-ctl{padding:14px 18px 18px;display:grid;gap:12px}
.p3-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.p3-row>label,.p3-lab{color:var(--mute);font:600 11px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;min-width:84px}
.p3-sw{width:30px;height:30px;border-radius:50%;padding:0!important;border:2px solid rgba(255,255,255,.12)!important;box-shadow:0 0 14px -2px var(--c);background:var(--c)!important}
.p3-sw[data-c="#000000"]{background:repeating-linear-gradient(45deg,#222 0 4px,#444 4px 8px)!important;box-shadow:none}
.p3-row button:disabled{opacity:.35;cursor:not-allowed}
.p3-sw.on{outline:2px solid var(--fg);outline-offset:2px}
.p3-row input[type=color]{width:38px;height:32px;border:1px solid var(--line);border-radius:10px;background:#101217;padding:2px;cursor:pointer}
.p3-row input[type=range]{flex:1;min-width:120px;accent-color:var(--a1)}
.p3-parts{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.p3-parts button{display:grid;gap:3px;text-align:left;border-radius:12px;padding:8px 11px;background:#101217}
.p3-parts button small{font:600 10px/1 ui-monospace,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}
.p3-parts button span{color:var(--fg);font-size:12.5px;max-width:220px;overflow:hidden;text-overflow:ellipsis}
.p3-note{color:var(--mute);font-size:12px}
.p3-test{display:grid;gap:10px;padding:12px;border:1px solid rgba(143,211,255,.35);border-radius:16px;background:rgba(143,211,255,.04)}.p3-test[hidden]{display:none}
.p3-sel{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
.p3-sel label{display:grid;gap:6px;color:var(--mute);font:600 11px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase}
.p3-sel select{appearance:none;-webkit-appearance:none;background:#101217 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%239aa0ab' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat right 12px center;color:var(--fg);border:1px solid var(--line);border-radius:12px;padding:10px 32px 10px 12px;font:500 14px/1.3 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;text-transform:none;letter-spacing:0;width:100%}
.p3-checks{display:grid;gap:7px}
.p3-ck{display:flex;gap:9px;font-size:13.5px;line-height:1.4;align-items:flex-start}
.p3-ck i{font-style:normal;font-weight:800;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;flex:none;font-size:11px;margin-top:1px}
.p3-ck.s-ok i{background:rgba(110,231,168,.15);color:var(--ok)}.p3-ck.s-bad i{background:rgba(255,138,122,.18);color:var(--warn)}.p3-ck.s-bad span{color:#ffc0b8}
.p3-ck.s-warn i{background:rgba(255,184,119,.16);color:var(--a3)}.p3-ck.s-warn span{color:#ffd6b0}.p3-ck.s-unk i{background:rgba(154,160,171,.14);color:var(--mute)}.p3-ck.s-unk span{color:var(--mute)}
.p3-sum{padding:12px 14px;border-radius:14px;background:#101217;border:1px solid var(--line);display:grid;gap:4px}
.p3-sumrow{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap}.p3-sumrow b{font-size:22px;font-variant-numeric:tabular-nums}
.p3-badge{position:absolute;right:12px;bottom:12px;display:grid;gap:6px;justify-items:end;pointer-events:none;max-width:60%}
.p3-badge span{background:rgba(12,13,16,.86);border:1px solid var(--line);border-radius:99px;padding:7px 11px;font:700 10.5px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--fg);text-align:right}
.p3-badge span.m{border-color:rgba(255,184,119,.55);color:var(--a3)}.p3-badge span.t{border-color:rgba(143,211,255,.55);color:var(--a1)}
.p3.full{position:fixed;inset:0;z-index:60;margin:0;border-radius:0;display:flex;flex-direction:column;overflow:auto}
.p3.full .p3-stage{height:auto;flex:1;min-height:55vh}
@media(max-width:640px){.p3-stage{height:64vh;min-height:320px}.p3 button{padding:8px 10px;font-size:12.5px}.p3-row>label{min-width:100%}.p3-head span{font-size:12px}.p3-ctl{padding:12px 14px 16px}}
`;

export function create() {
  if (!document.getElementById('p3-css')) { const s = document.createElement('style'); s.id = 'p3-css'; s.textContent = CSS; document.head.appendChild(s); }
  const st = loadSt(); st.test = Object.assign({ on: false, case: null, gpu: null, cooler: null, psu: null }, st.test || {}); if (!st.fanMode) st.fanMode = 'completer';
  const el = document.createElement('div'); el.className = 'p3';
  el.innerHTML = `<div class="p3-head"><b>Ton PC en 3D</b><span>Maquette à l'échelle des fiches · glisse pour tourner, pince ou molette pour zoomer, touche une pièce</span></div>
  <div class="p3-stage"><div class="p3-msg">Préparation de la scène 3D…</div>
   <div class="p3-hud"><div data-g="view" class="p3-views"></div><div class="p3-icons"><button data-a="rotate" title="Rotation automatique" aria-label="Rotation automatique">⟳</button><button data-a="full" title="Plein écran" aria-label="Plein écran">⤢</button></div></div>
   <div class="p3-tip"></div><div class="p3-badge"></div></div>
  <div class="p3-ctl">
   <div class="p3-row"><label>Config</label><div class="p3-row" data-g="mode"><button data-m="panier">Mon panier</button><button data-m="test">Mode test : compose ta config</button></div></div>
   <div class="p3-test" hidden><div class="p3-sel"><label>Boîtier<select data-s="case"></select></label><label>Carte graphique<select data-s="gpu"></select></label><label>Ventirad<select data-s="cooler"></select></label><label>Alimentation<select data-s="psu"></select></label></div>
    <div class="p3-row"><button data-a="reset">Repartir de mon panier</button><span class="p3-note">Toutes les pièces relevées sur le site. Le panier et le bot ne changent pas.</span></div></div>
   <div class="p3-row"><label>Ventilateurs</label><div class="p3-row" data-g="fanmode"></div></div>
   <div class="p3-checks"></div>
   <div class="p3-sum"></div>
   <div class="p3-row"><label>Couleur de</label><div class="p3-row" data-g="zone"></div></div>
   <div class="p3-zn mute small"></div>
   <div class="p3-row"><label>Couleur</label><div class="p3-row" data-g="col"></div><input type="color" data-a="pick" aria-label="Couleur personnalisée"></div>
   <div class="p3-row"><label>Effet</label><div class="p3-row" data-g="fx"></div></div>
   <div class="p3-row"><label>Luminosité</label><input type="range" min="0.1" max="1.6" step="0.05" data-a="bright"></div>
   <div class="p3-row"><label>Vitesse</label><input type="range" min="0.2" max="3" step="0.1" data-a="speed"></div>
   <div class="p3-row"><label>Montage</label><div class="p3-row" data-g="layout"></div><button data-a="cables">Cache-fils ARGB (aperçu)</button><button data-a="spin">Ventilateurs qui tournent</button><button data-a="quality">Qualité</button></div>
   <div class="p3-row"><button data-a="look">Ton look : anneaux rouges fixes</button></div>
   <div class="p3-parts" data-g="parts"></div>
   <div class="p3-note"></div>
  </div>`;
  const $ = (s) => el.querySelector(s), stage = $('.p3-stage'), tip = $('.p3-tip'), msg = $('.p3-msg');

  /* --- moteur 3D --- */
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { msg.textContent = "Ton navigateur n'a pas pu lancer la 3D (WebGL désactivé ?)."; return { el, setBuild() {}, setActive() {}, dispose() {} }; }
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05; renderer.setClearColor(0x0a0b0e, 1);
  stage.insertBefore(renderer.domElement, stage.firstChild);
  const scene = new THREE.Scene();
  scene.background = canvasTex(16, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#13161c'); g.addColorStop(0.55, '#0c0d11'); g.addColorStop(1, '#08090b'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = env; scene.environmentIntensity = 0.35;
  const cam = new THREE.PerspectiveCamera(32, 1, 0.01, 20);
  const controls = new OrbitControls(cam, renderer.domElement); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
  controls.minDistance = 0.32; controls.maxDistance = 1.9; controls.maxPolarAngle = Math.PI * 0.56; controls.target.set(0, -0.005, 0); controls.autoRotateSpeed = 0.55;
  const hemi = new THREE.HemisphereLight(0xdfe3ea, 0x0b0b0d, 0.5); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(-1.2, 1.6, 1.1); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fb4ff, 0.6); rim.position.set(1.4, 0.8, -1.3); scene.add(rim);
  // sol
  const radial = (inner, outer) => canvasTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.6, 72), new THREE.MeshStandardMaterial({ color: 0x0b0c0f, roughness: 0.38, metalness: 0.35, envMapIntensity: 0.25, transparent: true, alphaMap: radial('#fff', '#000'), depthWrite: false })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: radial('rgba(0,0,0,.85)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); glow.rotation.x = -Math.PI / 2; scene.add(glow);
  // post-traitement
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 1.05, 0.5, 0.5); composer.addPass(bloom); composer.addPass(new OutputPass());

  const ctx = { st, mats: makeMats(), parts: {}, fans: [], rings: [], clusters: {} };
  ctx.mats.pcb = new THREE.MeshStandardMaterial({ map: pcbTexture(), roughness: 0.55, metalness: 0.2 });
  let base = null, pc = null, lights = [], build = null, active = false, visible = true, raf = 0, last = performance.now(), t0 = performance.now(), focusBox = null;

  const disposeObj = (o) => o.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material && !Object.values(ctx.mats).includes(n.material)) { (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => { if (!Object.values(ctx.mats).includes(m)) { if (m.map) m.map.dispose(); m.dispose(); } }); } });
  /* --- composition : panier ou mode test --- */
  const normName = (s) => (s || '').toLowerCase().replace(/\s*\(.*$/, '').replace(/\s+/g, ' ').trim();
  const dedupe = (arr) => { const seen = {}; return (arr || []).filter(o => { const k = normName(o.nom); if (!k) return false; if (seen[k]) { if (seen[k].prix == null && o.prix != null) Object.assign(seen[k], o); return false; } seen[k] = o; return true; }); };
  const cat = (k) => dedupe(base && base.catalog && base.catalog[k]);
  function caseOpts() { const offers = (base && base.catalog && base.catalog.offers) || []; return CASE_DB.map(c => { const o = offers.find(x => c.re.test(x.nom || '') && x.prix != null); return { id: c.id, c, nom: c.nom, prix: o ? o.prix : c.prix, port: o && o.port != null ? o.port : (c.port || null), site: (o && o.site) || c.site }; }); }
  function gpuReco(o) { if (o.psu != null) return o; const n = (o.nom || '').toLowerCase(); const g = cat('gpus').filter(x => x.carte && x.psu).map(x => [x, x.carte.toLowerCase().replace(/\s*(16 go|\(occasion\))/g, '').trim()]).filter(([, c]) => n.includes(c)).sort((a, b) => b[1].length - a[1].length)[0]; return g ? Object.assign({}, o, { psu: g[0].psu }) : o; }
  function compose() {
    const P = base.parts, T = st.test, CO = caseOpts();
    const pc0 = caseFor(P.boitier && P.boitier.nom), panCase = Object.assign({}, CO.find(o => o.c === pc0), P.boitier && P.boitier.prix != null ? { prix: P.boitier.prix, port: null, site: P.boitier.site } : {});
    let caseO = panCase, gpuO = P.gpu || {}, coolO = P.ventirad || {}, psuO = P.alim || {};
    if (T.on) {
      caseO = CO.find(o => o.id === T.case) || panCase;
      gpuO = cat('gpus').find(o => o.nom === T.gpu) || gpuO; coolO = cat('coolers').find(o => o.nom === T.cooler) || coolO; psuO = cat('psus').find(o => o.nom === T.psu) || psuO;
    }
    gpuO = gpuReco(gpuO);
    const caseP = caseO.c, plan = fanPlan(caseP, st.fanMode);
    return { caseO, gpuO, coolO, psuO, caseP, plan, gpuP: gpuSpec(gpuO), coolerP: coolerSpec(coolO.nom), psuP: psuSpec(psuO.nom),
      parts: { boitier: { nom: caseP.nom, prix: caseO.prix != null ? caseO.prix + (caseO.port || 0) : null, site: caseO.site }, gpu: gpuO, ventirad: coolO, alim: psuO, cm: P.cm, ram: P.ram, ventilateurs: P.ventilateurs },
      key: JSON.stringify([caseP.id, gpuO.nom, coolO.nom, psuO.nom, st.fanMode, st.layout, st.cables]) };
  }
  function update(force) {
    if (!base) return; const nb = compose();
    if (force || !build || build.key !== nb.key || !pc) { build = nb; rebuild(); } else { build = nb; renderPartsUI(); }
    renderTestUI(); renderChecks(); syncUI();
  }
  function rebuild() {
    if (!build) return;
    if (pc) { scene.remove(pc); disposeObj(pc); } lights.forEach(l => scene.remove(l)); lights = [];
    pc = buildPC(ctx, build); scene.add(pc);
    const H = build.caseP.H; pc.position.y = H / 2 + 0.014; pc.updateMatrixWorld(true);
    // recalcul des positions monde après le placement
    ctx.rings.forEach(r => { const pos = r.mesh.geometry.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(r.mesh.matrixWorld); r.y[i] = v.y; } });
    Object.values(ctx.clusters).forEach(c => { c.pos.y += pc.position.y; const l = new THREE.PointLight(0xffffff, 0, 0.5, 2); l.position.copy(c.pos); scene.add(l); lights.push(l); c.light = l; });
    controls.target.set(0, H / 2 + 0.01, 0);
    shadow.scale.set(build.caseP.W * 2.4, build.caseP.D * 2.4, 1); shadow.position.set(0, 0.0015, 0);
    glow.scale.set(build.caseP.W * 4.2, build.caseP.D * 4.2, 1); glow.position.set(0, 0.002, 0);
    renderPartsUI(); if (!ctx.viewSet) { ctx.viewSet = true; setView(st.view || '34', true); }
    msg.style.display = 'none';
  }

  /* --- couleur des LED --- */
  const zc = { fans: new THREE.Color(), cooler: new THREE.Color(), cables: new THREE.Color(), case: new THREE.Color() };
  const syncColors = () => { Object.keys(zc).forEach(z => zc[z].set(st.col[z])); };
  const tmpC = new THREE.Color();
  function fx(zone, i, u, y, t, out) {
    const base = zc[zone], sp = st.speed, k = HDR * st.bright;
    switch (st.effect) {
      case 'breath': { const b = 0.1 + 0.9 * Math.pow(0.5 + 0.5 * Math.sin(t * 2 * sp), 1.6); return out.copy(base).multiplyScalar(k * b); }
      case 'rainbow': return out.setHSL((((u + t * 0.16 * sp + i * 0.07) % 1) + 1) % 1, 1, 0.5).multiplyScalar(k);
      case 'wave': { const w = 0.08 + 0.92 * Math.pow(0.5 + 0.5 * Math.sin(y * 20 - t * 3.2 * sp), 3); return out.copy(base).multiplyScalar(k * w); }
      case 'comet': { const d = ((((u - t * 0.55 * sp - i * 0.13) % 1) + 1) % 1); return out.copy(base).multiplyScalar(k * (0.05 + 1.5 * Math.pow(d, 6))); }
      default: return out.copy(base).multiplyScalar(k);
    }
  }
  const accC = new THREE.Color(), avg = new THREE.Color();
  function animate(now) {
    raf = 0; if (!active || !visible || !pc) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    // ventilateurs
    if (st.spin) ctx.fans.forEach(f => { if (f.gpuRotor) f.gpuRotor.rotation.z += dt * 5.5; else { const fd = f.g.userData.fan; fd.rotor.rotation.z += dt * 9 * fd.speed * (fd.reverse ? -1 : 1); } });
    // anneaux
    for (const r of ctx.rings) {
      const g = r.mesh.geometry, col = g.attributes.color.array, u = g.userData.u, n = u.length, gain = r.gain, stripe = g.userData.stripe;
      for (let i = 0; i < n; i++) { fx(r.zone, r.idx, u[i], r.y[i], t, tmpC); const s = gain * (stripe ? stripe[i] : 1); col[i * 3] = tmpC.r * s; col[i * 3 + 1] = tmpC.g * s; col[i * 3 + 2] = tmpC.b * s; }
      g.attributes.color.needsUpdate = true;
    }
    // moyeux (ventirad AG400) et pales translucides
    ctx.fans.forEach(f => { if (!f.zone) return; const d = f.g.userData; if (d.hubDisc) { fx(f.zone, f.idx, 0.2, f.center ? f.center.y : 0, t, tmpC); d.hubDisc.material.color.copy(tmpC).multiplyScalar(0.32); d.fan.bMat.emissive.copy(tmpC).multiplyScalar(0.07); } });
    // lumières d'ambiance
    avg.setRGB(0, 0, 0); let na = 0;
    Object.values(ctx.clusters).forEach(c => { tmpC.setRGB(0, 0, 0); const acc = accC; for (let s = 0; s < 4; s++) { fx(c.zone, c.idx, s / 4, c.pos.y, t, acc); tmpC.add(acc); } tmpC.multiplyScalar(0.25); const lum = Math.max(tmpC.r, tmpC.g, tmpC.b); c.light.color.copy(tmpC).multiplyScalar(1 / Math.max(lum, 1e-3)); c.light.intensity = lum * 0.028 * (c.zone === 'cooler' ? 0.5 : 1); avg.add(tmpC); na++; });
    if (na) { avg.multiplyScalar(1 / na); glow.material.color.copy(avg).multiplyScalar(0.06); }
    // afficheur de température
    if (ctx.display && t - ctx.display.t > 1) { ctx.display.t = t; ctx.display.temp = Math.round(38 + 6 * Math.sin(t / 9) + Math.random() * 2); drawDisplay(ctx.display); }
    // contour de la pièce sélectionnée
    if (focusBox) { focusBox.material.opacity = 0.35 + 0.35 * Math.sin(t * 5); if (t > focusBox.userData.until) { scene.remove(focusBox); focusBox = null; } }
    if (camAnim) stepCam(now);
    controls.update(); composer.render();
    raf = requestAnimationFrame(animate);
  }
  function drawDisplay(d) {
    const c = d.tex.image, x = c.getContext('2d'); x.fillStyle = '#020203'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#e9f6ff'; x.font = 'bold 86px "Courier New",monospace'; x.textAlign = 'right'; x.fillText(String(d.temp), 150, 96);
    x.font = 'bold 36px Arial'; x.textAlign = 'left'; x.fillText('°C', 160, 60); x.fillStyle = '#5a6676'; x.font = '20px Arial'; x.fillText('CPU', 166, 96);
    d.tex.needsUpdate = true;
  }
  const kick = () => { if (!raf && active && visible) { last = performance.now(); raf = requestAnimationFrame(animate); } };

  /* --- caméra --- */
  const VIEWS = [['34', '3/4'], ['face', 'Face'], ['side', 'Côté'], ['top', 'Dessus'], ['in', 'Dedans']];
  let camAnim = null;
  function viewPos(v) {
    const T = controls.target, fit = cam.aspect < 1.25 ? Math.pow(1.25 / cam.aspect, 0.9) : 1, d = (build ? Math.max(build.caseP.H, build.caseP.D) : 0.42) * fit;
    switch (v) {
      case 'face': return new THREE.Vector3(T.x + 0.02, T.y + 0.06, T.z + d * 2.35);
      case 'side': return new THREE.Vector3(T.x - d * 2.35, T.y + 0.06, T.z);
      case 'top': return new THREE.Vector3(T.x - d * 0.9, T.y + d * 2.1, T.z + d * 0.5);
      case 'in': return new THREE.Vector3(T.x - d * 0.95, T.y + 0.04, T.z + d * 0.35);
      default: return new THREE.Vector3(T.x - d * 1.75, T.y + d * 0.55, T.z + d * 1.65);
    }
  }
  function setView(v, instant) { if (!instant) ctx.userMoved = false; st.view = v; saveSt(st); flyTo(viewPos(v), controls.target.clone(), instant); el.querySelectorAll('[data-g=view] button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); }
  function flyTo(pos, target, instant) {
    if (instant) { cam.position.copy(pos); controls.target.copy(target); controls.update(); return; }
    camAnim = { p0: cam.position.clone(), t0: controls.target.clone(), p1: pos, t1: target, s: performance.now(), d: 900 }; kick();
  }
  function stepCam(now) { const a = camAnim, k = Math.min(1, (now - a.s) / a.d), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; cam.position.lerpVectors(a.p0, a.p1, e); controls.target.lerpVectors(a.t0, a.t1, e); if (k >= 1) camAnim = null; }
  controls.addEventListener('start', () => { ctx.userMoved = true; if (st.rotate) { st.rotate = false; controls.autoRotate = false; syncUI(); } camAnim = null; });

  /* --- sélection d'une pièce --- */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null; ray.params.Line.threshold = 0.001;
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !pc) return; down = null;
    const r = renderer.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ptr, cam); const hits = ray.intersectObject(pc, true);
    for (const h of hits) { let o = h.object, part = null; while (o && !part) { part = o.userData.part; o = o.parent; } if (part && !(part === 'case' && hits.length > 1 && h.object.material === ctx.mats.glass)) { showPart(part, false); return; } }
    hideTip();
  });
  const PART_LAB = { case: ['boitier', 'Boîtier'], gpu: ['gpu', 'Carte graphique'], ventirad: ['ventirad', 'Ventirad'], cm: ['cm', 'Carte mère'], ram: ['ram', 'Mémoire'], fans: ['ventilateurs', 'Ventilateurs'], alim: ['alim', 'Alimentation'], cables: ['cables', 'Câbles'] };
  let tipTimer = 0;
  function showPart(part, fly) {
    const lab = PART_LAB[part]; if (!lab || !build) return; const info = part === 'fans' ? fansInfo() : (build.parts[lab[0]] || {});
    let extra = '';
    if (part === 'fans') extra = `${ctx.caseFans} ventilateurs dans le boîtier` + (ctx.added ? ` dont ${ctx.added} miroirs ajoutés : pas fournis avec ce boîtier, à acheter` : ' (fournis avec le boîtier)');
    if (part === 'cables') extra = st.cables ? 'Aperçu de cache-fils ARGB (24 broches et PCIe), pas dans le panier' : '24 broches, 2 × PCIe 8 broches, EPS';
    if (part === 'gpu') extra = `${Math.round(build.gpuP.L * 1000)} mm · ${build.gpuP.fans} ventilateurs`;
    if (part === 'ventirad') extra = `${(build.coolerP.h * 1000).toFixed(1).replace('.', ',')} mm de haut · LED ARGB 5 V`;
    if (part === 'case') { const C = build.caseP; extra = `${Math.round(C.W * 1000)} × ${Math.round(C.H * 1000)} × ${Math.round(C.D * 1000)} mm${C.dimsOk ? '' : ' (approximatif)'} · carte ${C.gpuMax ? C.gpuMax + ' mm' : '?'} · ventirad ${C.coolMax ? C.coolMax + ' mm' : '?'} max`; }
    tip.innerHTML = `<small>${lab[1]}</small><b>${esc(info.nom || lab[1])}</b>${info.prix != null ? `<span>${eur(info.prix)}${info.site ? ' · ' + esc(info.site) : ''}</span>` : (info.site ? `<span>${esc(info.site)}</span>` : '')}${extra ? `<div class="mute small" style="margin-top:4px">${esc(extra)}</div>` : ''}`;
    tip.classList.add('on'); clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 6000);
    const objs = ctx.parts[part]; if (!objs) return; const bb = new THREE.Box3(); objs.forEach(o => bb.expandByObject(o));
    if (focusBox) scene.remove(focusBox); focusBox = new THREE.Box3Helper(bb, 0xffffff); focusBox.material.transparent = true; focusBox.material.toneMapped = false; focusBox.userData.until = (performance.now() - t0) / 1000 + 2.2; scene.add(focusBox);
    if (fly) { const c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3()).length(); const dir = cam.position.clone().sub(controls.target).normalize(); if (dir.x > -0.2) dir.set(-0.75, 0.3, 0.6).normalize(); st.rotate = false; controls.autoRotate = false; syncUI(); flyTo(c.clone().add(dir.multiplyScalar(Math.max(0.34, s * 1.5))), c); }
    kick();
  }
  function hideTip() { tip.classList.remove('on'); }
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = (n) => n.toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + '\u00a0€';

  /* --- interface --- */
  const grp = (g) => el.querySelector(`[data-g=${g}]`);
  grp('view').innerHTML = VIEWS.map(v => `<button data-v="${v[0]}">${v[1]}</button>`).join('');
  grp('zone').innerHTML = ZONES.map(z => `<button data-z="${z[0]}">${z[1]}</button>`).join('');
  grp('col').innerHTML = PRESETS.map(p => `<button class="p3-sw" data-c="${p[0]}" title="${p[1]}" aria-label="${p[1]}" style="--c:${p[0]}"></button>`).join('');
  grp('fx').innerHTML = EFFECTS.map(f => `<button data-f="${f[0]}">${f[1]}</button>`).join('');
  function renderPartsUI() {
    const order = [['case', 'boitier'], ['gpu', 'gpu'], ['ventirad', 'ventirad'], ['cm', 'cm'], ['ram', 'ram'], ['fans', 'ventilateurs'], ['alim', 'alim']];
    grp('parts').innerHTML = order.map(([p, k]) => { const i = p === 'fans' ? fansInfo() : (build.parts[k] || {}); return `<button data-p="${p}"><small>${PART_LAB[p][1]}</small><span>${esc(i.nom || '—')}${i.prix ? ' · ' + eur(i.prix) : ''}</span></button>`; }).join('');
    const C = build.caseP; grp('layout').innerHTML = C.type === 'aqua' ? C.layouts.map(l => `<button data-l="${l}">${C.slots.low} ventilos en ${l}</button>`).join('') : '';
    el.querySelector('.p3-ctl>.p3-note').textContent = `Maquette 3D faite à partir des fiches (dimensions, ventilateurs fournis, connectique), pas une photo : ${C.nom} ${Math.round(C.W * 1000)} × ${Math.round(C.H * 1000)} × ${Math.round(C.D * 1000)} mm${C.dimsOk ? '' : ' (dimensions approximatives)'}, carte graphique ${Math.round(build.gpuP.L * 1000)} mm${build.gpuP.exact ? '' : ' (longueur type)'}, ventirad ${(build.coolerP.h * 1000).toFixed(1).replace('.', ',')} mm. Les ventilateurs miroirs ajoutés sont signalés en orange. Tes réglages sont gardés dans ce navigateur.`;
    const bd = []; if (st.test.on) bd.push('<span class="t">Mode test</span>'); if (ctx.added) bd.push(`<span class="m">${ctx.added} ventilateur${ctx.added > 1 ? 's' : ''} miroir${ctx.added > 1 ? 's' : ''} ajouté${ctx.added > 1 ? 's' : ''} · non fourni${ctx.added > 1 ? 's' : ''}</span>`);
    el.querySelector('.p3-badge').innerHTML = bd.join('');
  }
  const FANMODES = [['fournis', 'Fournis avec le boîtier'], ['completer', 'Compléter en miroirs'], ['tout', 'Tout en miroirs']];
  grp('fanmode').innerHTML = FANMODES.map(f => `<button data-fm="${f[0]}">${f[1]}</button>`).join('');
  function pack() { const n = ctx.added; if (!n) return null; const ps = cat('packs').filter(p => p.prix != null).sort((a, b) => a.prix - b.prix); if (!ps.length) return null; const p = ps[0], k = Math.ceil(n / 3); return { k, nom: p.nom.replace(/\s*\(.*$/, ''), site: p.site, cost: Math.round(k * p.prix * 100) / 100 }; }
  function fansInfo() {
    if (!ctx.added) return build.parts.ventilateurs && !st.test.on ? build.parts.ventilateurs : { nom: ctx.caseFans ? `${ctx.caseFans} ventilateurs fournis avec le boîtier` : 'Aucun ventilateur', prix: 0 };
    const pk = pack(); return { nom: `${ctx.added} ventilateurs miroirs ajoutés (non fournis avec le boîtier)`, prix: pk ? pk.cost : null, site: pk ? `${pk.k} × ${pk.nom} · ${pk.site}` : 'prix à trouver' };
  }
  const sel = (k) => el.querySelector(`select[data-s=${k}]`);
  function renderTestUI() {
    const T = st.test; el.querySelector('.p3-test').hidden = !T.on;
    el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', (b.dataset.m === 'test') === !!T.on));
    el.querySelectorAll('[data-fm]').forEach(b => b.classList.toggle('on', b.dataset.fm === st.fanMode));
    if (!T.on || !build) return;
    const opt = (v, txt, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(txt)}</option>`;
    const pr = (o) => o.prix != null ? ' · ' + eur(Math.round((o.prix + (o.port || 0)) * 100) / 100) + (o.port ? ' port compris' : '') : ' · prix non lu';
    sel('case').innerHTML = caseOpts().map(o => opt(o.id, o.nom + pr(o) + (o.c.incl.length ? '' : ' · sans ventilateur'), o.c === build.caseP)).join('');
    sel('gpu').innerHTML = cat('gpus').map(o => opt(o.nom, (o.carte && !o.nom.toLowerCase().includes(o.carte.toLowerCase().replace(/\s*16 go/, '')) ? o.carte + ' · ' : '') + o.nom + pr(o), o.nom === build.gpuO.nom)).join('');
    sel('cooler').innerHTML = cat('coolers').map(o => opt(o.nom, o.nom + pr(o), o.nom === build.coolO.nom)).join('');
    sel('psu').innerHTML = cat('psus').map(o => opt(o.nom, o.nom + (/gard/i.test(o.nom) ? ' · déjà à toi' : pr(o)), o.nom === build.psuO.nom)).join('');
  }
  function renderChecks() {
    const b = build, C = b.caseP, G = b.gpuP, K = b.coolerP, out = [], add = (s, t) => out.push([s, t]);
    const L = Math.round(G.L * 1000);
    if (C.gpuMax) add(L <= C.gpuMax ? 'ok' : 'bad', `Carte graphique : ${L} mm pour ${C.gpuMax} mm max${G.exact ? '' : ' (longueur type de ce modèle)'}${L > C.gpuMax ? ' : elle ne rentre pas' : ''}`);
    else add('unk', `Carte graphique : ${L} mm, longueur max du boîtier pas trouvée`);
    if (C.gpuThick) { const th = Math.round(G.T * 1000); add(th <= C.gpuThick ? 'ok' : 'bad', `Épaisseur de la carte : ${th} mm pour ${C.gpuThick} mm max`); }
    const h = (K.h * 1000).toFixed(1).replace('.', ',');
    if (C.coolMax) add(K.h * 1000 <= C.coolMax ? 'ok' : 'bad', `Ventirad : ${h} mm pour ${C.coolMax} mm max${K.exact ? '' : ' (hauteur supposée)'}`);
    else add('unk', `Ventirad : ${h} mm, hauteur max du boîtier pas trouvée`);
    const reco = b.gpuO.psu, w = b.psuP.W;
    if (reco && w) add(w >= reco ? 'ok' : 'bad', `Alimentation : ${w} W pour ${reco} W conseillés pour cette carte`);
    else add('unk', 'Alimentation : puissance conseillée pour cette carte inconnue');
    if (C.psuMax) add('unk', `Longueur d'alimentation : ${C.psuMax} mm max dans ce boîtier, à vérifier sur la tienne`);
    if (ctx.added) { const pk = pack(); add('warn', `${ctx.added} ventilateur${ctx.added > 1 ? 's' : ''} miroir${ctx.added > 1 ? 's' : ''} ajouté${ctx.added > 1 ? 's' : ''} dans la vue : pas fourni${ctx.added > 1 ? 's' : ''} avec ce boîtier, à acheter en plus` + (pk ? ` (≈ ${eur(pk.cost)} : ${pk.k} × ${pk.nom}, ${pk.site})` : '')); }
    const plain = b.plan.filter(f => f.style === 'plain').length; if (plain) add('unk', `${plain} ventilateur${plain > 1 ? 's' : ''} fourni${plain > 1 ? 's' : ''} sans RGB (gris dans la vue)`);
    if (!b.plan.length) add('warn', 'Aucun ventilateur : ce boîtier est livré sans ventilateur');
    const used = (K.argb ? 1 : 0) + (b.plan.some(f => !f.added && f.style !== 'plain') ? 1 : 0) + (ctx.added ? 1 : 0) + (st.cables ? 2 : 0);
    add(used <= 3 ? 'ok' : 'warn', `Prises ARGB 5 V de ta carte mère : environ ${used} sur 3 (estimation)`);
    if (!C.dimsOk) add('unk', 'Dimensions du boîtier approximatives (pas trouvées sur une fiche) : la vue est indicative');
    el.querySelector('.p3-checks').innerHTML = out.map(([s, t]) => `<div class="p3-ck s-${s}"><i>${{ ok: '✓', bad: '✕', warn: '!', unk: '?' }[s]}</i><span>${esc(t)}</span></div>`).join('');
    const lines = [['boîtier', b.parts.boitier.prix], ['carte graphique', b.gpuO.prix], ['ventirad', b.coolO.prix], ['alimentation', /gard/i.test(b.psuO.nom || '') ? 0 : b.psuO.prix]];
    if (ctx.added) { const pk = pack(); lines.push(['ventilateurs miroirs', pk ? pk.cost : null]); }
    if (base.parts.pate && base.parts.pate.prix != null) lines.push(['pâte', base.parts.pate.prix]);
    const tot = Math.round(lines.reduce((s, l) => s + (l[1] || 0), 0) * 100) / 100, unk = lines.filter(l => l[1] == null).map(l => l[0]), pan = base.panierPC;
    el.querySelector('.p3-sum').innerHTML = `<div class="p3-sumrow"><span>${st.test.on ? 'Ta config test' : 'Ton panier'} <span class="mute small">(PC seul, hors écran, clavier, souris)</span></span><b>${eur(tot)}</b></div>` +
      (unk.length ? `<div class="mute small">Prix non lu, pas compté : ${esc(unk.join(', '))}</div>` : '') +
      (st.test.on && pan != null ? `<div class="mute small">Panier actuel : ${eur(pan)} · écart ${tot >= pan ? '+' : '−'}${eur(Math.abs(Math.round((tot - pan) * 100) / 100))}</div>` : '');
  }
  function curColor() { return st.zone === 'all' || st.zone === 'in' ? st.col.fans : (st.col[st.zone] || st.col.fans); }
  function syncUI() {
    el.querySelectorAll('[data-z]').forEach(b => { b.classList.toggle('on', b.dataset.z === st.zone); if (b.dataset.z === 'case') b.disabled = !ctx.ext; });
    const zn = el.querySelector('.p3-zn'); if (zn) zn.textContent = ctx.ext ? (st.zone === 'case' || st.zone === 'all' ? 'Extérieur : bandeaux ARGB du boîtier M.RED (pied, montant d\'angle, haut). Position dessinée à peu près : envoie-moi une photo si elle diffère.' : '') : ('Ce boîtier n\'a pas d\'éclairage extérieur connu : seul l\'intérieur change.');
    const cc = curColor().toLowerCase(); el.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c.toLowerCase() === cc)); el.querySelector('[data-a=pick]').value = cc;
    el.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === st.effect));
    el.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === ctx.layout));
    el.querySelector('[data-a=bright]').value = st.bright; el.querySelector('[data-a=speed]').value = st.speed;
    el.querySelector('[data-a=cables]').classList.toggle('on', !!st.cables); el.querySelector('[data-a=spin]').classList.toggle('on', !!st.spin);
    el.querySelector('[data-a=rotate]').classList.toggle('on', !!st.rotate); controls.autoRotate = !!st.rotate;
    const q = el.querySelector('[data-a=quality]'); q.textContent = 'Qualité : ' + (st.quality === 'eco' ? 'éco' : 'haute'); q.classList.toggle('on', st.quality !== 'eco');
    el.querySelector('[data-a=full]').textContent = el.classList.contains('full') ? '✕' : '⤢';
  }
  function setColor(hex) { if (st.zone === 'all') Object.keys(st.col).forEach(z => st.col[z] = hex); else if (st.zone === 'in') INSIDE.forEach(z => st.col[z] = hex); else st.col[st.zone] = hex; syncColors(); saveSt(st); syncUI(); kick(); }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return; e.stopPropagation();
    const d = b.dataset;
    if (d.v) setView(d.v);
    else if (d.z) { st.zone = d.z; saveSt(st); syncUI(); }
    else if (d.c) setColor(d.c);
    else if (d.f) { st.effect = d.f; saveSt(st); syncUI(); }
    else if (d.l) { st.layout = d.l; saveSt(st); update(true); }
    else if (d.fm) { st.fanMode = d.fm; saveSt(st); update(true); }
    else if (d.m) { const on = d.m === 'test'; if (on && !st.test.case && build) Object.assign(st.test, { case: build.caseP.id, gpu: build.gpuO.nom, cooler: build.coolO.nom, psu: build.psuO.nom }); st.test.on = on; saveSt(st); update(true); }
    else if (d.a === 'reset') { const P = base.parts; Object.assign(st.test, { case: caseFor(P.boitier && P.boitier.nom).id, gpu: P.gpu && P.gpu.nom, cooler: P.ventirad && P.ventirad.nom, psu: P.alim && P.alim.nom }); saveSt(st); update(true); }
    else if (d.p) showPart(d.p, true);
    else if (d.a === 'rotate') { st.rotate = !st.rotate; saveSt(st); syncUI(); }
    else if (d.a === 'cables') { st.cables = !st.cables; saveSt(st); update(true); }
    else if (d.a === 'spin') { st.spin = !st.spin; saveSt(st); syncUI(); }
    else if (d.a === 'quality') { st.quality = st.quality === 'eco' ? 'auto' : 'eco'; saveSt(st); resize(); syncUI(); }
    else if (d.a === 'look') { st.zone = 'all'; st.effect = 'static'; st.bright = 1; Object.keys(st.col).forEach(z => st.col[z] = '#ff1e1e'); if (build && build.caseP.layouts.includes('bas')) st.layout = 'bas'; saveSt(st); syncColors(); update(true); }
    else if (d.a === 'full') { el.classList.toggle('full'); document.body.style.overflow = el.classList.contains('full') ? 'hidden' : ''; syncUI(); setTimeout(resize, 30); }
    kick();
  });
  el.querySelector('[data-a=pick]').addEventListener('input', e => setColor(e.target.value));
  el.addEventListener('change', e => { const s = e.target.closest('select[data-s]'); if (!s) return; st.test[s.dataset.s] = s.value; saveSt(st); update(true); kick(); });
  el.querySelector('[data-a=bright]').addEventListener('input', e => { st.bright = +e.target.value; saveSt(st); kick(); });
  el.querySelector('[data-a=speed]').addEventListener('input', e => { st.speed = +e.target.value; saveSt(st); kick(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && el.classList.contains('full')) { el.classList.remove('full'); document.body.style.overflow = ''; syncUI(); setTimeout(resize, 30); } });

  /* --- taille, visibilité --- */
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1, pr = st.quality === 'eco' ? 1 : Math.min(dpr, w < 700 ? 1.75 : 2);
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false); composer.setPixelRatio(pr); composer.setSize(w, h);
    const before = cam.aspect; cam.aspect = w / h; cam.updateProjectionMatrix();
    if (build && !ctx.userMoved && !camAnim && Math.abs(before - cam.aspect) > 0.05) setView(st.view || '34', true);
    kick();
  }
  new ResizeObserver(resize).observe(stage);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }, { rootMargin: '120px' }).observe(stage);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; kick(); });
  syncColors(); syncUI();

  return {
    el,
    setBuild(b) { base = b; update(false); resize(); },
    setActive(on) { active = !!on; if (!on && el.classList.contains('full')) { el.classList.remove('full'); document.body.style.overflow = ''; } kick(); },
    dispose() { active = false; renderer.dispose(); }
  };
}
