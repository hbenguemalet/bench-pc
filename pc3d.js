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
const DEF = { col: { fans: '#ff1e1e', cooler: '#ff1e1e', cables: '#ff1e1e' }, zone: 'all', effect: 'static', bright: 1, speed: 1,
  layout: null, cables: false, rotate: true, quality: 'auto', spin: true };
function loadSt() { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && typeof v === 'object') return Object.assign({}, DEF, v, { col: Object.assign({}, DEF.col, v.col || {}) }); } catch (e) {} return JSON.parse(JSON.stringify(DEF)); }
function saveSt(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

/* ---------- Catalogue des modèles ---------- */
const CASES = {
  crystal: { id: 'crystal', nom: 'M.RED Crystal Sea Air Black', W: 0.277, H: 0.415, D: 0.415, fanStyle: 'ring', layouts: ['bas', 'haut'], defLayout: 'bas', brand: 'M.RED', frame: 0x0a0b0d, glass: 0x10141a },
  y6: { id: 'y6', nom: 'MUSETEX Y6', W: 0.285, H: 0.43, D: 0.44, fanStyle: 'infinity', layouts: ['haut', 'bas'], defLayout: 'haut', brand: 'MUSETEX', frame: 0x09090b, glass: 0x0e1116 },
  c5: { id: 'c5', nom: 'Antec C5 ARGB', W: 0.27, H: 0.43, D: 0.425, fanStyle: 'ring', layouts: ['bas', 'haut'], defLayout: 'bas', brand: 'ANTEC', frame: 0x0b0b0c, glass: 0x10131a }
};
function pickCase(n) { n = (n || '').toLowerCase(); if (/y6|musetex/.test(n)) return CASES.y6; if (/antec|c5/.test(n)) return CASES.c5; return CASES.crystal; }
const GPUS = [
  { re: /9070\s*xt/i, L: 0.32, Hc: 0.12, T: 0.0616, fans: 3, brand: 'SAPPHIRE', line: 'PULSE', model: 'AMD RADEON RX 9070 XT', accent: '#d8262c', shroud: 0x1c1e22 },
  { re: /9070/i, L: 0.312, Hc: 0.13, T: 0.05, fans: 3, brand: 'ASUS', line: 'PRIME', model: 'AMD RADEON RX 9070', accent: '#b8c0c8', shroud: 0x23262b },
  { re: /5070\s*ti/i, L: 0.304, Hc: 0.126, T: 0.061, fans: 3, brand: 'GEFORCE', line: 'RTX', model: 'GEFORCE RTX 5070 Ti', accent: '#76b900', shroud: 0x1d1f22 },
  { re: /5070/i, L: 0.249, Hc: 0.126, T: 0.0506, fans: 2, brand: 'ASUS', line: 'DUAL', model: 'GEFORCE RTX 5070', accent: '#76b900', shroud: 0x202327 }
];
function pickGpu(n) { for (const g of GPUS) if (g.re.test(n || '')) return g; return GPUS[0]; }
function pickCooler(n) { n = (n || '').toLowerCase(); if (/peerless|assassin|pa120/.test(n)) return { id: 'pa120', h: 0.155, argb: /argb/.test(n) }; return { id: 'ag400', h: 0.1527, plus: !/digital(?!\s*plus)/.test(n) || /plus/.test(n) }; }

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
  const st = ctx.st, C = b.caseP, G = b.gpuP, K = b.coolerP;
  const root = new THREE.Group();
  const { W, H, D } = C;
  const M = ctx.mats;
  const wallT = 0.012, glassInner = -W / 2 + 0.005;
  const boardFront = glassInner + 0.165;            // 165 mm entre la carte mère et la vitre (ventirad 160 mm max)
  const trayX = boardFront + 0.0016 + 0.0065;       // plateau carte mère
  const boardTop = H / 2 - wallT - 0.048, boardRear = -D / 2 + 0.02;
  ctx.dims = { W, H, D, trayX, boardFront, boardTop, boardRear };
  const reg = (obj, part) => { obj.userData.part = part; ctx.parts[part] = ctx.parts[part] || []; ctx.parts[part].push(obj); return obj; };
  ctx.parts = {}; ctx.fans = []; ctx.rings = []; ctx.clusters = {}; ctx.display = null;

  /* ===== Boîtier ===== */
  const kase = reg(new THREE.Group(), 'case'); root.add(kase);
  const frame = M.caseFrame;
  box(W, wallT, D, M.caseFloor, 0, -H / 2 + wallT / 2, 0, kase);                              // fond
  // dessus : grille hexagonale au-dessus de la chambre principale, tôle au-dessus de la chambre arrière
  const meshW = trayX - (-W / 2);
  const topMesh = new THREE.Mesh(new THREE.BoxGeometry(meshW - 0.012, 0.0025, D - 0.03), M.mesh); topMesh.position.set(-W / 2 + meshW / 2, H / 2 - 0.004, 0); kase.add(topMesh);
  const tf = new THREE.Shape(); roundRect(tf, -W / 2, -D / 2, W, D, 0.004);
  const th = new THREE.Path(); th.moveTo(-W / 2 + 0.006, -D / 2 + 0.015); th.lineTo(trayX - 0.006, -D / 2 + 0.015); th.lineTo(trayX - 0.006, D / 2 - 0.015); th.lineTo(-W / 2 + 0.006, D / 2 - 0.015); th.lineTo(-W / 2 + 0.006, -D / 2 + 0.015); tf.holes.push(th);
  const topFrame = new THREE.Mesh(new THREE.ExtrudeGeometry(tf, { depth: wallT, bevelEnabled: false }), frame); topFrame.rotation.x = Math.PI / 2; topFrame.position.y = H / 2; kase.add(topFrame);
  // face arrière (tôle perforée)
  const back = box(W, H - 2 * wallT, 0.002, M.backWall, 0, 0, -D / 2 + 0.001, kase);
  // grille du ventilateur arrière
  // panneau droit (tôle)
  box(0.002, H - 2 * wallT, D, M.sidePanel, W / 2 - 0.001, 0, 0, kase);
  // montant avant droit + cache de la chambre arrière
  const cover = box(W / 2 - trayX, H - 2 * wallT, 0.003, M.caseFrame, (trayX + W / 2) / 2, 0, D / 2 - 0.004, kase);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.016), new THREE.MeshBasicMaterial({ map: labelTex(256, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#e8e8ea'; x.font = 'bold 44px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(C.brand, w / 2, h / 2 + 2); }), transparent: true }));
  logo.material.color.setScalar(0.7); logo.position.set((trayX + W / 2) / 2, -H / 2 + 0.05, D / 2 - 0.0024); kase.add(logo);
  // plateau carte mère (s'arrête devant la carte : ouverture pour les ventilateurs latéraux)
  const trayEnd = boardRear + 0.244 + 0.012;
  box(0.002, H - 2 * wallT, trayEnd + D / 2, M.tray, trayX + 0.001, 0, (trayEnd - D / 2) / 2, kase);
  // passe-câbles caoutchouc
  [[-0.085, 0.064], [-0.128, 0.04], [-0.25, 0.05]].forEach(([by, h]) => box(0.004, h, 0.012, M.rubber, trayX, boardTop + by, boardRear + 0.25, kase));
  box(0.004, 0.012, 0.06, M.rubber, trayX, boardTop + 0.02, boardRear + 0.04, kase);
  // support des ventilateurs latéraux
  const sfz = (trayEnd + D / 2 - 0.008) / 2;
  [[-1], [1]].forEach(([s]) => box(0.003, H - 2 * wallT, 0.006, M.caseFrame, trayX + 0.002, 0, sfz + s * 0.063, kase));
  // pieds
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const f = rbox(0.045, 0.014, 0.03, 0.004, M.rubber, sx * (W / 2 - 0.035), -H / 2 - 0.007, sz * (D / 2 - 0.04)); kase.add(f); });
  // vitres (gauche + avant, sans montant) + chants
  const glassL = new THREE.Mesh(new THREE.BoxGeometry(0.004, H - 2 * wallT - 0.001, D - 0.002), M.glass); glassL.position.set(-W / 2 + 0.002, 0, 0); glassL.renderOrder = 10; root.add(glassL); reg(glassL, 'case');
  const glassF = new THREE.Mesh(new THREE.BoxGeometry(W - 0.006, H - 2 * wallT - 0.001, 0.004), M.glass); glassF.position.set(0.001, 0, D / 2 - 0.0005); glassF.renderOrder = 10; root.add(glassF); reg(glassF, 'case');
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x5f6e6a, transparent: true, opacity: 0.35 });
  [glassL, glassF].forEach(gm => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(gm.geometry), edgeMat); gm.add(e); });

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
  const towers = K.id === 'pa120' ? [-0.035, 0.035] : [0];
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
    [-0.035, 0.035].forEach(tx => cool.add(rbox(0.028, 0.122, 0.004, 0.0015, M.coolerTopSilver, tx, 0, K.h - 0.002)));
  }
  // ventilateurs du ventirad (face éclairée vers l'avant du boîtier)
  const cfPos = K.id === 'pa120' ? [0, 0.06] : (K.plus ? [-0.0365, 0.0365] : [0.0365]);
  cfPos.forEach((fx, i) => {
    const f = makeFan(ctx, { part: 'ventirad', style: K.id === 'pa120' ? (K.argb ? 'ring' : 'ring') : 'hub', speed: 0.9 });
    f.rotation.y = Math.PI / 2; f.position.set(fx, 0, 0.03 + 0.06); cool.add(f);
    ctx.fans.push({ g: f, zone: 'cooler', idx: i, cluster: 'cooler' });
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
  const pc = []; [L - 0.075, L - 0.05].forEach(px => { box(0.0205, 0.0085, 0.012, M.connector, px, -0.0085, Hc + 0.006, gpu); pc.push(px); });
  // pied/support anti-affaissement : non

  /* ===== Alimentation (chambre arrière) ===== */
  const psu = reg(new THREE.Group(), 'alim'); root.add(psu);
  psu.position.set(trayX + 0.006 + 0.043, -H / 2 + wallT + 0.076, -D / 2 + 0.01 + 0.075);
  const psuTex = labelTex(512, 256, (x, w, h) => { x.fillStyle = '#121315'; x.fillRect(0, 0, w, h); x.fillStyle = '#e6e7ea'; x.font = 'bold 54px Arial'; x.fillText('CORSAIR', 40, 110); x.fillStyle = '#f0c419'; x.font = 'bold 44px Arial'; x.fillText('CX750', 40, 176); });
  psu.add(new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.15, 0.14), [new THREE.MeshStandardMaterial({ map: psuTex, roughness: .6 }), M.psu, M.psu, M.psu, M.psu, M.psu]));
  // SSD/disques : rien de visible

  /* ===== Ventilateurs du boîtier ===== */
  const layout = (st.layout && C.layouts.includes(st.layout)) ? st.layout : C.defLayout; ctx.layout = layout;
  const style = C.fanStyle, mainCx = (-W / 2 + trayX) / 2;
  const fanZ = [-D / 2 + 0.085, -D / 2 + 0.085 + 0.125, -D / 2 + 0.085 + 0.25].map(z => Math.min(z, D / 2 - 0.075));
  const addCaseFan = (pos, rot, cluster, idx, reverse) => {
    const f = makeFan(ctx, { part: 'fans', style, reverse, speed: 1 }); f.position.copy(pos); f.rotation.set(rot[0], rot[1], rot[2]); root.add(f);
    ctx.fans.push({ g: f, zone: 'fans', idx, cluster }); reg(f, 'fans');
  };
  let k = 0;
  // côté (3), dans le support à droite, face vers la vitre gauche
  [-0.11, 0.012, 0.134].map(y => y * (H / 0.415)).forEach(y => addCaseFan(new THREE.Vector3(trayX + 0.0145, y, sfz), [0, -Math.PI / 2, 0], 'side', k++, true));
  // bas ou haut (3)
  if (layout === 'bas') fanZ.forEach(z => addCaseFan(new THREE.Vector3(mainCx, -H / 2 + wallT + 0.0135, z), [-Math.PI / 2, 0, 0], 'bottom', k++, true));
  else fanZ.forEach(z => addCaseFan(new THREE.Vector3(mainCx, H / 2 - wallT - 0.0135, z), [Math.PI / 2, 0, 0], 'top', k++, false));
  // arrière (1)
  addCaseFan(new THREE.Vector3(mainCx - 0.016, boardTop - 0.065, -D / 2 + 0.0165), [0, 0, 0], 'rear', k++, false);

  /* ===== Câbles : faisceaux de fils gainés (ou fils lumineux ARGB en aperçu) ===== */
  const toWorld = (v) => board.localToWorld(v.clone());
  root.updateMatrixWorld(true);
  const WY = new THREE.Vector3(0, 1, 0), WZ = new THREE.Vector3(0, 0, 1);
  const bundles = [];
  const route = (pts, axis, n, r, part) => bundles.push({ pts: pts.map(toWorld), axis, n, r, part });
  // 24 broches (12 fils de front, dans l'axe vertical du connecteur)
  route([new THREE.Vector3(0.242, -0.085, 0.013), new THREE.Vector3(0.246, -0.085, 0.022), new THREE.Vector3(0.251, -0.085, 0.012), new THREE.Vector3(0.251, -0.085, -0.002), new THREE.Vector3(0.251, -0.085, -0.016)], WY, 12, 0.0021, '24');
  // 2 × PCIe 8 broches : sortent vers la vitre puis se couchent sur la plaque arrière jusqu'au passe-câble
  pc.forEach((px, i) => { const gx = x0 + px, gy = yb + 0.004 + i * 0.0001; route([new THREE.Vector3(gx, yb - 0.0085, Hc + 0.01), new THREE.Vector3(gx, yb - 0.004, Hc + 0.022), new THREE.Vector3(gx, gy, Hc + 0.008), new THREE.Vector3(gx + (0.251 - gx) * 0.5, gy, Hc * 0.55), new THREE.Vector3(0.251, gy, 0.03), new THREE.Vector3(0.251, gy, -0.016)], WZ, 4, 0.0022, 'pcie'); });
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
  ctx.rings.forEach(r => { const pos = r.mesh.geometry.attributes.position, n = pos.count, y = new Float32Array(n); r.mesh.updateMatrixWorld(true); const v = new THREE.Vector3(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(r.mesh.matrixWorld); y[i] = v.y; } r.y = y; });
  // grappes de lumière (une lumière ponctuelle par groupe de ventilateurs)
  const clusters = {};
  ctx.fans.forEach(f => { if (!f.zone) return; const c = clusters[f.cluster] || (clusters[f.cluster] = { zone: f.zone, pos: new THREE.Vector3(), n: 0, idx: f.idx }); c.pos.add(f.center); c.n++; });
  Object.values(clusters).forEach(c => c.pos.divideScalar(c.n));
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
const PRESETS = [['#ff1e1e', 'Rouge'], ['#ff6a00', 'Orange'], ['#ffd21e', 'Jaune'], ['#28ff5a', 'Vert'], ['#00e5ff', 'Cyan'], ['#1e5bff', 'Bleu'], ['#8a2bff', 'Violet'], ['#ff2bd6', 'Rose'], ['#ffffff', 'Blanc']];
const EFFECTS = [['static', 'Fixe'], ['breath', 'Respiration'], ['rainbow', 'Arc-en-ciel'], ['wave', 'Vague'], ['comet', 'Comète']];
const ZONES = [['all', 'Tout'], ['fans', 'Ventilateurs'], ['cooler', 'Ventirad'], ['cables', 'Câbles ARGB']];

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
.p3-sw.on{outline:2px solid var(--fg);outline-offset:2px}
.p3-row input[type=color]{width:38px;height:32px;border:1px solid var(--line);border-radius:10px;background:#101217;padding:2px;cursor:pointer}
.p3-row input[type=range]{flex:1;min-width:120px;accent-color:var(--a1)}
.p3-parts{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.p3-parts button{display:grid;gap:3px;text-align:left;border-radius:12px;padding:8px 11px;background:#101217}
.p3-parts button small{font:600 10px/1 ui-monospace,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}
.p3-parts button span{color:var(--fg);font-size:12.5px;max-width:220px;overflow:hidden;text-overflow:ellipsis}
.p3-note{color:var(--mute);font-size:12px}
.p3.full{position:fixed;inset:0;z-index:60;margin:0;border-radius:0;display:flex;flex-direction:column;overflow:auto}
.p3.full .p3-stage{height:auto;flex:1;min-height:55vh}
@media(max-width:640px){.p3-stage{height:64vh;min-height:320px}.p3 button{padding:8px 10px;font-size:12.5px}.p3-row>label{min-width:100%}.p3-head span{font-size:12px}.p3-ctl{padding:12px 14px 16px}}
`;

export function create() {
  if (!document.getElementById('p3-css')) { const s = document.createElement('style'); s.id = 'p3-css'; s.textContent = CSS; document.head.appendChild(s); }
  const st = loadSt();
  const el = document.createElement('div'); el.className = 'p3';
  el.innerHTML = `<div class="p3-head"><b>Ton PC en 3D</b><span>Maquette à l'échelle des fiches · glisse pour tourner, pince ou molette pour zoomer, touche une pièce</span></div>
  <div class="p3-stage"><div class="p3-msg">Préparation de la scène 3D…</div>
   <div class="p3-hud"><div data-g="view" class="p3-views"></div><div class="p3-icons"><button data-a="rotate" title="Rotation automatique" aria-label="Rotation automatique">⟳</button><button data-a="full" title="Plein écran" aria-label="Plein écran">⤢</button></div></div>
   <div class="p3-tip"></div></div>
  <div class="p3-ctl">
   <div class="p3-row"><label>Zone</label><div class="p3-row" data-g="zone"></div></div>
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
  let pc = null, lights = [], build = null, active = false, visible = true, raf = 0, last = performance.now(), t0 = performance.now(), focusBox = null;

  const disposeObj = (o) => o.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material && !Object.values(ctx.mats).includes(n.material)) { (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => { if (!Object.values(ctx.mats).includes(m)) { if (m.map) m.map.dispose(); m.dispose(); } }); } });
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
    renderPartsUI(); syncUI(); if (!ctx.viewSet) { ctx.viewSet = true; setView(st.view || '34', true); }
    msg.style.display = 'none';
  }

  /* --- couleur des LED --- */
  const zc = { fans: new THREE.Color(), cooler: new THREE.Color(), cables: new THREE.Color() };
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
    const lab = PART_LAB[part]; if (!lab || !build) return; const info = build.parts[lab[0]] || {};
    let extra = '';
    if (part === 'fans') extra = `${ctx.fans.filter(f => f.zone === 'fans').length} ventilateurs ARGB · ${ctx.layout === 'bas' ? '3 côté, 3 bas, 1 arrière' : '3 côté, 3 haut, 1 arrière'}`;
    if (part === 'cables') extra = st.cables ? 'Aperçu de cache-fils ARGB (24 broches et PCIe), pas dans le panier' : '24 broches, 2 × PCIe 8 broches, EPS';
    if (part === 'gpu') extra = `${Math.round(build.gpuP.L * 1000)} mm · ${build.gpuP.fans} ventilateurs`;
    if (part === 'ventirad') extra = `${(build.coolerP.h * 1000).toFixed(1).replace('.', ',')} mm de haut · LED ARGB 5 V`;
    if (part === 'case') extra = `${Math.round(build.caseP.W * 1000)} × ${Math.round(build.caseP.H * 1000)} × ${Math.round(build.caseP.D * 1000)} mm`;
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
    grp('parts').innerHTML = order.map(([p, k]) => { const i = build.parts[k] || {}; return `<button data-p="${p}"><small>${PART_LAB[p][1]}</small><span>${esc(i.nom || '—')}${i.prix ? ' · ' + eur(i.prix) : ''}</span></button>`; }).join('');
    const C = build.caseP; grp('layout').innerHTML = C.layouts.map(l => `<button data-l="${l}">3 ventilos en ${l}</button>`).join('');
    el.querySelector('.p3-note').textContent = `Maquette 3D faite à partir des fiches (dimensions, nombre de ventilateurs, connectique), pas une photo : ${C.nom} ${Math.round(C.W * 1000)} × ${Math.round(C.H * 1000)} × ${Math.round(C.D * 1000)} mm, carte graphique ${Math.round(build.gpuP.L * 1000)} mm, ventirad ${(build.coolerP.h * 1000).toFixed(1).replace('.', ',')} mm. Tes réglages de couleur sont gardés dans ce navigateur.`;
  }
  function curColor() { return st.zone === 'all' ? st.col.fans : st.col[st.zone]; }
  function syncUI() {
    el.querySelectorAll('[data-z]').forEach(b => b.classList.toggle('on', b.dataset.z === st.zone));
    const cc = curColor().toLowerCase(); el.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c.toLowerCase() === cc)); el.querySelector('[data-a=pick]').value = cc;
    el.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === st.effect));
    el.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === ctx.layout));
    el.querySelector('[data-a=bright]').value = st.bright; el.querySelector('[data-a=speed]').value = st.speed;
    el.querySelector('[data-a=cables]').classList.toggle('on', !!st.cables); el.querySelector('[data-a=spin]').classList.toggle('on', !!st.spin);
    el.querySelector('[data-a=rotate]').classList.toggle('on', !!st.rotate); controls.autoRotate = !!st.rotate;
    const q = el.querySelector('[data-a=quality]'); q.textContent = 'Qualité : ' + (st.quality === 'eco' ? 'éco' : 'haute'); q.classList.toggle('on', st.quality !== 'eco');
    el.querySelector('[data-a=full]').textContent = el.classList.contains('full') ? '✕' : '⤢';
  }
  function setColor(hex) { if (st.zone === 'all') Object.keys(st.col).forEach(z => st.col[z] = hex); else st.col[st.zone] = hex; syncColors(); saveSt(st); syncUI(); kick(); }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return; e.stopPropagation();
    const d = b.dataset;
    if (d.v) setView(d.v);
    else if (d.z) { st.zone = d.z; saveSt(st); syncUI(); }
    else if (d.c) setColor(d.c);
    else if (d.f) { st.effect = d.f; saveSt(st); syncUI(); }
    else if (d.l) { st.layout = d.l; saveSt(st); rebuild(); }
    else if (d.p) showPart(d.p, true);
    else if (d.a === 'rotate') { st.rotate = !st.rotate; saveSt(st); syncUI(); }
    else if (d.a === 'cables') { st.cables = !st.cables; saveSt(st); rebuild(); }
    else if (d.a === 'spin') { st.spin = !st.spin; saveSt(st); syncUI(); }
    else if (d.a === 'quality') { st.quality = st.quality === 'eco' ? 'auto' : 'eco'; saveSt(st); resize(); syncUI(); }
    else if (d.a === 'look') { st.zone = 'all'; st.effect = 'static'; st.bright = 1; Object.keys(st.col).forEach(z => st.col[z] = '#ff1e1e'); if (build && build.caseP.layouts.includes('bas')) st.layout = 'bas'; saveSt(st); syncColors(); rebuild(); }
    else if (d.a === 'full') { el.classList.toggle('full'); document.body.style.overflow = el.classList.contains('full') ? 'hidden' : ''; syncUI(); setTimeout(resize, 30); }
    kick();
  });
  el.querySelector('[data-a=pick]').addEventListener('input', e => setColor(e.target.value));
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
    setBuild(b) {
      const key = JSON.stringify([b.parts.boitier && b.parts.boitier.nom, b.parts.gpu && b.parts.gpu.nom, b.parts.ventirad && b.parts.ventirad.nom]);
      const same = build && build.key === key; build = Object.assign({}, b, { key, caseP: pickCase(b.parts.boitier && b.parts.boitier.nom), gpuP: pickGpu(b.parts.gpu && b.parts.gpu.nom), coolerP: pickCooler(b.parts.ventirad && b.parts.ventirad.nom) });
      if (!same || !pc) rebuild(); else renderPartsUI(), syncUI();
      resize();
    },
    setActive(on) { active = !!on; if (!on && el.classList.contains('full')) { el.classList.remove('full'); document.body.style.overflow = ''; } kick(); },
    dispose() { active = false; renderer.dispose(); }
  };
}
