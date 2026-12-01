// ATM Hatası : a 71.5-second vertical (9:16) silhouette film about Dan Saunders' ATM glitch (Australia, 2011).
// No title card: the first frame is the night street with the silhouette at the ATM, and the last frame is the same
// frame again, so the video loops. Captions follow the word timings of voice/satirlar.json (engine/audio/kes.py).
import * as THREE from 'three';
import { card, quad, paintTex, lerp, clamp01, ease, smoother, ramp, rng, mix } from '/engine/src/layer.js';
import { Stick, walk, joints, armTo } from '/engine/src/stick.js';
import { CamPath } from '/engine/src/camera.js';
import { BARS, tightAt, barCues, tightColor } from '/engine/src/bars.js';
import * as P from './paint.js';
import * as S from './sets.js';

export const NAME = 'atm-hatasi'; export const FPS = 24; export const DUR = 71.5; export const SIZE = [1080, 1920];
// voice lines: [id, start s] (voice/satir/*.wav, placed by engine/audio/mix.py). Narrator lines keep the pauses of the
// recording; the hero's lines (L29-L32) are slotted in between.
export const LINES = [['L01', .35], ['L02', 1.53], ['L03', 3.84], ['L04', 8.08], ['L05', 10.65], ['L29', 12.72], ['L06', 14.94], ['L07', 17.23],
  ['L08', 18.75], ['L09', 20.54], ['L10', 22.46], ['L11', 24.18], ['L12', 26.6], ['L13', 29.43], ['L30', 35.74], ['L31', 37.29], ['L14', 39.43],
  ['L15', 43.07], ['L16', 45.02], ['L17', 46.01], ['L18', 47.92], ['L19', 50.85], ['L32', 54.84], ['L20', 57.85], ['L21', 59.55], ['L22', 61.02],
  ['L23', 62.47], ['L24', 64.3], ['L25', 65.54], ['L26', 66.47], ['L27', 67.7], ['L28', 68.86]];
// shots: [start, name]
const SH = [[0, 'atm'], [3.8, 'kart'], [6.0, 'tus'], [8.0, 'ekran'], [10.6, 'hazne'], [12.7, 'sok'], [14.9, 'saat'], [17.2, 'yine'],
  [20.5, 'bar'], [24.2, 'barmen'], [26.6, 'gece1'], [27.3, 'gece2'], [28.0, 'gece3'], [28.7, 'gece4'], [29.4, 'jet'], [31.4, 'havuz'],
  [33.4, 'dagit'], [35.7, 'yagmur'], [39.2, 'sayi'], [42.8, 'yatak'], [49.1, 'psikolog'], [50.8, 'karakol'], [54.8, 'itiraf'],
  [57.6, 'hucre'], [59.5, 'bar2'], [61.0, 'final']];
const SETS = { A: ['atm', 'kart', 'tus', 'ekran', 'hazne', 'sok', 'saat', 'yine', 'gece1', 'gece2', 'gece3', 'gece4', 'final'], B: ['bar', 'barmen', 'bar2'],
  C: ['jet'], D: ['havuz', 'dagit'], E: ['yagmur'], F: ['sayi'], G: ['yatak'], H: ['psikolog'], I: ['karakol'], J: ['itiraf'], K: ['hucre'] };
const OFF = { A: 0, B: 200, C: 400, D: 600, E: 800, F: 1000, G: 1200, H: 1400, I: 1600, J: 1700, K: 1800 };
// tight bars: the glitch at work (money out of a machine that said no), the second night, the rain of notes
const TIGHT = [[10.6, 12.7], [17.2, 20.5], [35.7, 39.2]];
export const CUES = [];
const shotAt = t => { let i = 0; while (i + 1 < SH.length && SH[i + 1][0] <= t) i++; return i; };
const setOf = name => Object.keys(SETS).find(k => SETS[k].includes(name));

const W = {};
const tintGroup = (grp, col) => grp.traverse(o => { if (o.isMesh && !o.userData.keep && !o.userData.person && o.material.color) o.material.color.copy(col); });
const HERO = { hood: '#e08a3c', hoodDark: '#a35f26' };
const D2R = Math.PI / 180;

// what a character holds, drawn inside his own card (it shares his rim and his depth)
function drawHeld(h, g, J, tx, ty, px, sil, when) {
  if (!h || when !== 'front') return;
  const u = px, C = c => sil ? '#000' : c, hand = J.arms[0][2], el = J.arms[0][1];
  const a = Math.atan2(el[1] - hand[1], hand[0] - el[0]);
  g.save(); g.translate(tx(hand[0]), ty(hand[1]));
  if (h.kind === 'card') {
    const ins = h.ins || 0;                                     // 0..1 pushed into the slot
    g.rotate(-.05); g.fillStyle = C('#f2c14e'); g.beginPath(); g.roundRect(.02 * u, -.09 * u, (.42 - .4 * ins) * u, .2 * u, .03 * u); g.fill();
    if (!sil) { g.fillStyle = '#b8862a'; g.fillRect(.08 * u, -.03 * u, .09 * u * (1 - ins), .07 * u); }
  } else if (h.kind === 'notes') {
    const n = h.n || 5;
    for (let i = 0; i < n; i++) { g.save(); g.rotate(-.5 + i * .18 + Math.sin((h.t || 0) * 6 + i) * .04 * (h.flap || 0));
      g.fillStyle = C(i % 2 ? '#6fbf94' : '#8fd6ad'); g.beginPath(); g.roundRect(-.05 * u, -.62 * u, .26 * u, .56 * u, .03 * u); g.fill();
      if (!sil) { g.fillStyle = '#4e9a74'; g.fillRect(.0 * u, -.5 * u, .16 * u, .3 * u); } g.restore(); }
  } else if (h.kind === 'glass') {
    g.fillStyle = C('#cfe3ef'); g.globalAlpha = sil ? 1 : .85; g.beginPath(); g.moveTo(-.02 * u, -.32 * u); g.lineTo(.26 * u, -.32 * u); g.lineTo(.22 * u, .08 * u); g.lineTo(.02 * u, .08 * u); g.fill(); g.globalAlpha = 1;
    if (!sil) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(.03 * u, -.28 * u, .03 * u, .3 * u); g.fillStyle = '#efe4cf'; g.beginPath(); g.ellipse(.12 * u, -.05 * u, .2 * u, .1 * u, .3, 0, 7); g.fill(); }
  } else if (h.kind === 'pad') {
    g.rotate(-a * .3); g.fillStyle = C('#efe9f5'); g.fillRect(-.05 * u, -.3 * u, .34 * u, .42 * u); if (!sil) { g.fillStyle = '#3b3256'; for (let i = 0; i < 4; i++) g.fillRect(.0 * u, (-.22 + i * .08) * u, .22 * u, .015 * u); }
  }
  g.restore();
}
function person(grp, o = {}) {
  const s = new Stick(grp, { thin: 1, rimW: .04, px: 220, ...HERO, ...o, extra: (g, J, tx, ty, px, sil, when) => drawHeld(s.held, g, J, tx, ty, px, sil, when) });
  s.mesh.userData.person = true; s.held = null; return s;
}
const blinkAt = (t, seed) => { const p = 2.6 + (seed % 3) * .7, x = (t + seed * .37) % p; return x < .12 ? 1 - Math.abs(x - .06) / .06 : 0; };
// world point -> head units of a figure standing at (fx, fy) facing +x (flip = facing -x)
const hu = s => s.hu;
const toHU = (s, p) => [((p[0] - s.mesh.position.x) * (s.mesh.scale.x < 0 ? -1 : 1)) / hu(s), (p[1] - s.mesh.position.y) / hu(s)];

let LINE_WORDS = [];

export async function setup(ctx) {
  const { scene } = ctx;
  for (const f of ["900 64px Inter", "800 64px Inter", "700 64px Inter", "700 64px 'JetBrains Mono'"]) await document.fonts.load(f);
  // caption words: satirlar.json gives each word's time inside its clip; LINES gives the clip's start
  const meta = await (await fetch(ctx.base + 'voice/satirlar.json')).json();
  const at = Object.fromEntries(LINES);
  LINE_WORDS = meta.filter(L => at[L.id] != null).map(L => ({ id: L.id, kim: L.kim, t0: at[L.id], t1: at[L.id] + L.dur, words: L.words.map(w => ({ w: w.w, s: at[L.id] + w.s, e: at[L.id] + w.e })) }))
    .sort((a, b) => a.t0 - b.t0);
  buildCaptions();

  // ================================================================ SET A: the ATM street at night (x = 0)
  const A = new THREE.Group(); scene.add(A); W.A = A;
  W.sky = card(A, 220, 110, (g, w, h) => P.sky(g, w, h, 'night'), { pos: [0, 30, -110], px: 10, order: 0 }); W.sky.userData.keep = true;
  W.moon = card(A, 5, 5, null, { pos: [-9, 30, -90], px: 60, order: 2 }); W.moon.userData.keep = true; W.moonPhase = -1;
  W.moonG = card(A, 30, 30, (g, w, h) => P.glow(g, w, h, '200,205,255', .08), { pos: [-9, 30, -89.9], px: 8, add: true, order: 3, opacity: .5 }); W.moonG.userData.keep = true;
  W.far = card(A, 160, 26, (g, w, h) => P.skyline(g, w, h, { seed: 4, col: '#24203f', lit: .03, minH: .25, maxH: .85 }), { pos: [0, 13, -60], px: 12, order: 4 });
  W.mid = card(A, 90, 18, (g, w, h) => P.skyline(g, w, h, { seed: 9, col: '#1b1734', lit: .05, minH: .35, maxH: 1, bw: [.05, .1] }), { pos: [0, 9, -28], px: 16, order: 5 });
  W.wall = card(A, S.WALL.W, S.WALL.H, S.shopWall, { pos: [0, S.WALL.H / 2, -3.05], px: 110, order: 6 });
  W.ground = card(A, 40, 24, S.street, { pos: [0, 0, 6], rot: [-Math.PI / 2, 0, 0], px: 40, order: 5 });
  W.atm = card(A, S.ATM.w, S.ATM.h, S.atmBody, { pos: [0, S.ATM.h / 2, -2.96], px: 1400, order: 8 });
  W.screen = card(A, S.ATM.screen[2], S.ATM.screen[3], null, { pos: [0, S.ATM.screen[1], -2.955], px: 2200, order: 9 }); W.screen.userData.keep = true; W.screenKey = '';
  W.screenGlow = card(A, 3.2, 3.2, (g, w, h) => P.glow(g, w, h, '150,200,255', .06), { pos: [0, 1.43, -2.9], px: 40, add: true, order: 10, opacity: .5 }); W.screenGlow.userData.keep = true;
  W.pool = card(A, 4.5, 3.4, (g, w, h) => P.glow(g, w, h, '140,190,255', .05), { pos: [0, .02, -1.5], rot: [-Math.PI / 2, 0, 0], px: 40, add: true, order: 6, opacity: .55 }); W.pool.userData.keep = true;
  W.slotL = card(A, .1, .04, S.slotLight, { pos: [S.ATM.card[0] - .01, S.ATM.card[1] + .035, -2.95], px: 800, add: true, order: 10 }); W.slotL.userData.keep = true;
  W.clock = card(A, .62, .26, null, { pos: [-1.38, 2.35, -3.0], px: 900, order: 9 }); W.clock.userData.keep = true; W.clockTxt = '';
  W.clockG = card(A, 1.4, .9, (g, w, h) => P.glow(g, w, h, '255,110,80', .1), { pos: [-1.38, 2.35, -2.98], px: 60, add: true, order: 10, opacity: .35 }); W.clockG.userData.keep = true;
  W.lamp = card(A, 2.4, 6.2, S.lampPost, { pos: [-4.2, 3.1, -1.6], px: 90, order: 12 });
  W.lampPool = card(A, 7, 5, (g, w, h) => P.glow(g, w, h, '255,190,120', .05), { pos: [-3.4, .02, -1.0], rot: [-Math.PI / 2, 0, 0], px: 30, add: true, order: 6, opacity: .7 }); W.lampPool.userData.keep = true;
  W.lampWall = card(A, 6, 6, (g, w, h) => P.glow(g, w, h, '255,180,110', .05), { pos: [-3.3, 3.6, -3.0], px: 30, add: true, order: 7, opacity: .45 }); W.lampWall.userData.keep = true;
  W.lampHead = card(A, 1.6, 1.6, (g, w, h) => P.glow(g, w, h, '255,226,180', .15), { pos: [-3.25, 6.0, -1.55], px: 50, add: true, order: 13, opacity: .8 }); W.lampHead.userData.keep = true;
  W.bin = card(A, .55, .8, S.bin, { pos: [1.55, .4, -2.55], px: 300, order: 11 });
  W.fgBin = card(A, .7, 1.0, S.bin, { pos: [2.1, .5, 2.6], px: 200, order: 30 });
  // the notes that come out of the cash slot (one card each)
  W.slotNotes = [];
  for (let i = 0; i < 7; i++) { const m = card(A, .17, .075, S.note, { px: 1600, order: 11 }); m.userData.keep = true; W.slotNotes.push(m); }
  W.hero = person(A, { order: 12, px: 340, rim: '#cfe4ff', rimDir: [1, -.2] });
  // dust
  { const n = 120, pos = new Float32Array(n * 3), R2 = rng(5); for (let i = 0; i < n; i++) { pos[i * 3] = (R2() - .5) * 14; pos[i * 3 + 1] = R2() * 7; pos[i * 3 + 2] = -2.5 + R2() * 9; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    W.dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#dfe8ff', size: .03, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
    W.dust.userData.keep = true; W.dust.renderOrder = 31; A.add(W.dust); W.dust0 = pos.slice(); }

  // ================================================================ SET B: the bar (x = 200)
  const B = new THREE.Group(); B.position.x = OFF.B; scene.add(B); W.B = B;
  card(B, 14, 5.5, S.barWall, { pos: [0, 2.75, -4], px: 140, order: 1 });
  card(B, 16, 10, (g, w, h) => S.floor(g, w, h, '#2a1c22'), { pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], px: 40, order: 0 });
  W.barGlow = card(B, 10, 5, (g, w, h) => P.glow(g, w, h, '255,170,100', .05), { pos: [0, 2.6, -3.95], px: 30, add: true, order: 2, opacity: .55 }); W.barGlow.userData.keep = true;
  card(B, 7, .45, (g, w, h) => { g.fillStyle = '#4a2c20'; g.fillRect(0, 0, w, h); g.fillStyle = '#6b4030'; g.fillRect(0, 0, w, h * .25); }, { pos: [0, 1.1, -1.6], rot: [-Math.PI / 2, 0, 0], px: 80, order: 4 });   // counter top
  W.counter = card(B, 7, 1.1, S.barCounter, { pos: [0, .55, -1.38], px: 200, order: 6 });
  for (const x of [-2.2, -.9, 1.6, 2.8]) card(B, .5, .8, S.stool, { pos: [x, .4, -.9], px: 260, order: 7 });
  for (const x of [-2.4, 0, 2.4]) { const l = card(B, 1.6, 1.6, (g, w, h) => P.glow(g, w, h, '255,200,130', .18), { pos: [x, 3.0, -1.4], px: 50, add: true, order: 9, opacity: .8 }); l.userData.keep = true;
    card(B, .04, 1.2, (g, w, h) => { g.fillStyle = '#120c12'; g.fillRect(0, 0, w, h); }, { pos: [x, 3.7, -1.4], px: 100, order: 8 });
    card(B, .4, .25, (g, w, h) => { g.fillStyle = '#1a1014'; g.beginPath(); g.moveTo(w * .2, 0); g.lineTo(w * .8, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill(); }, { pos: [x, 3.12, -1.39], px: 300, order: 9 }); }
  W.barman = person(B, { order: 5, px: 300, apron: '#2b2236', rim: '#ffd29a', rimDir: [-1, -.3] });
  W.pat1 = person(B, { order: 8, hood: '#5a7fb0', hoodDark: '#3d5a82', hat: 'cap', hatColor: '#c94a3d', rim: '#ffd29a', rimDir: [1, -.3] });
  W.pat2 = person(B, { order: 8, hood: '#8f5aa8', hoodDark: '#643e78', rim: '#ffd29a', rimDir: [-1, -.3] });

  // ================================================================ SET C: the private jet at dusk (x = 400)
  const C = new THREE.Group(); C.position.x = OFF.C; scene.add(C); W.C = C;
  card(C, 160, 60, S.duskSky, { pos: [0, 18, -70], px: 8, order: 0 }).userData.keep = true;
  { const s = card(C, 26, 26, (g, w, h) => P.glow(g, w, h, '255,214,160', .2), { pos: [-14, 6, -60], px: 16, add: true, order: 1 }); s.userData.keep = true; s.material.color.setScalar(1.4); }
  card(C, 120, 14, (g, w, h) => P.skyline(g, w, h, { seed: 12, col: '#3a2a50', lit: .03, minH: .1, maxH: .4, win: '#ffd08a' }), { pos: [0, 4, -50], px: 10, order: 2 });
  card(C, 60, 30, S.runway, { pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], px: 30, order: 3 });
  W.jet = card(C, 12, 4, S.jet, { pos: [-3.6, 2, -4], px: 220, order: 5 });
  W.stairs = card(C, 1.8, 1.55, S.stairs, { pos: [.95, .775, -3.85], px: 300, order: 6 }); W.stairs.scale.x = -1;   // rising to the door on the left
  W.jetHero = person(C, { order: 7, px: 260, rim: '#ffcf96', rimDir: [-1, -.25] });

  // ================================================================ SET D: the pool villa at night (x = 600)
  const Dg = new THREE.Group(); Dg.position.x = OFF.D; scene.add(Dg); W.D = Dg;
  card(Dg, 160, 60, (g, w, h) => P.sky(g, w, h, 'night'), { pos: [0, 20, -70], px: 8, order: 0 }).userData.keep = true;
  card(Dg, 18, 9, S.villa, { pos: [-1, 4.5, -7], px: 110, order: 2 });
  card(Dg, 40, 24, (g, w, h) => S.floor(g, w, h, '#3a3446'), { pos: [0, 0, 2], rot: [-Math.PI / 2, 0, 0], px: 30, order: 1 });
  W.poolM = card(Dg, 9, 3.2, S.pool, { pos: [-1.5, .02, -3.2], rot: [-Math.PI / 2, 0, 0], px: 120, order: 3 }); W.poolM.userData.keep = true;
  { const g2 = card(Dg, 12, 6, (g, w, h) => P.glow(g, w, h, '110,230,255', .1), { pos: [-1.5, 1.6, -4.6], px: 30, add: true, order: 4, opacity: .4 }); g2.userData.keep = true; }
  for (const [x, z, s, seed] of [[-8, -5, 7, 2], [6.5, -5.5, 6.5, 5], [9, 1, 8, 7]]) card(Dg, s * .7, s, (g, w, h) => S.palm(g, w, h, seed), { pos: [x, s / 2, z], px: 60, order: z > 0 ? 30 : 5 });
  { const l = card(Dg, 14, 2.2, S.stringLights, { pos: [0, 4.2, -2], px: 90, order: 9 }); l.userData.keep = true; }
  W.dancers = [];
  for (const [x, z, hood, hd, flip] of [[-4.2, -1.4, '#5a7fb0', '#3d5a82', false], [-2.6, -1.0, '#c94a5a', '#8f3440', true], [1.2, -1.2, '#36b39b', '#21806f', false], [2.8, -.8, '#e8c27a', '#b0904a', true]]) {
    const s = person(Dg, { order: 8, hood, hoodDark: hd, rim: '#9ff0ff', rimDir: [flip ? 1 : -1, -.3] }); s.at(x, 0, z, flip); W.dancers.push(s); }
  W.villaHero = person(Dg, { order: 8, px: 260, rim: '#9ff0ff', rimDir: [-1, -.3] });
  W.friends = [];
  for (const [x, hood, hd, hat] of [[4.05, '#5a7fb0', '#3d5a82', null], [4.75, '#c94a5a', '#8f3440', 'beanie'], [5.45, '#36b39b', '#21806f', 'cap']]) {
    const s = person(Dg, { order: 8, px: 260, hood, hoodDark: hd, hat, hatColor: '#e8c27a', rim: '#ffcf96', rimDir: [-1, -.3] }); s.at(x, 0, .4, true); W.friends.push(s); }
  W.floatNotes = [];
  for (let i = 0; i < 10; i++) { const m = card(Dg, .2, .09, S.note, { px: 800, order: 10 }); m.userData.keep = true; W.floatNotes.push(m); }

  // ================================================================ SET E: the rain of notes (x = 800)
  const E = new THREE.Group(); E.position.x = OFF.E; scene.add(E); W.E = E;
  card(E, 40, 40, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, w * .55); gr.addColorStop(0, '#5a3a5a'); gr.addColorStop(.4, '#2a1f3a'); gr.addColorStop(1, '#0c0a16'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { pos: [0, 4, -12], px: 30, order: 0 });
  card(E, 30, 20, (g, w, h) => S.floor(g, w, h, '#241c2c'), { pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], px: 30, order: 1 });
  { const s = card(E, 8, 8, (g, w, h) => P.glow(g, w, h, '255,200,130', .1), { pos: [0, .03, -.5], rot: [-Math.PI / 2, 0, 0], px: 40, add: true, order: 2, opacity: .7 }); s.userData.keep = true;
    const b = card(E, 3, 9, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,220,160,0)'); gr.addColorStop(1, 'rgba(255,220,160,.35)'); g.fillStyle = gr; g.beginPath(); g.moveTo(w * .4, 0); g.lineTo(w * .6, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill(); }, { pos: [0, 4.5, -.8], px: 40, add: true, order: 3, opacity: .7 }); b.userData.keep = true; }
  W.rainHero = person(E, { order: 6, px: 300, rim: '#ffd29a', rimDir: [-1, -.4] });
  W.rain = []; { const R = rng(17), tex = paintTex(320, 140, S.note);
    for (let i = 0; i < 150; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.26, .114), new THREE.MeshBasicMaterial({ map: tex.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      m.userData.depthMat = new THREE.MeshBasicMaterial({ map: tex.tex, alphaTest: .5, colorWrite: false, side: THREE.DoubleSide }); m.userData.keep = true;
      const z = -3.5 + R() * 7.5; m.renderOrder = z > -.2 ? 9 : 5;
      E.add(m); W.rain.push({ m, x: (R() - .5) * 7, z, y0: R() * 6, sp: .6 + R() * .8, sw: R() * 6, rx: R() * 6, ry: R() * 6, vr: (R() - .5) * 5 }); } }

  // ================================================================ SET F: the number card (x = 1000)
  const F = new THREE.Group(); F.position.x = OFF.F; scene.add(F); W.F = F;
  card(F, 22, 40, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * .5, 0, w / 2, h * .5, h * .5); gr.addColorStop(0, '#2a3460'); gr.addColorStop(.55, '#151b38'); gr.addColorStop(1, '#070a18'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { pos: [0, 0, -12], px: 40, order: 0 });
  W.lines = card(F, 26, 46, null, { pos: [0, 0, -11], px: 30, order: 1, noDepth: true });
  W.stacks = card(F, 8, 5, null, { pos: [0, -3.6, -8], px: 160, order: 2 });

  // ================================================================ SET G: the bedroom at night (x = 1200)
  const G = new THREE.Group(); G.position.x = OFF.G; scene.add(G); W.G = G;
  card(G, 10, 5, (g, w, h) => S.roomWall(g, w, h, { col: ['#191729', '#232036'], win: [.55, .16, .22, .36, true], frames: [[.12, .25, .1, .14, '#3b3256']] }), { pos: [0, 2.5, -2.4], px: 140, order: 1 });
  card(G, 10, 8, (g, w, h) => S.floor(g, w, h, '#1d1826'), { pos: [0, 0, 1.5], rot: [-Math.PI / 2, 0, 0], px: 50, order: 0 });
  W.bed = card(G, S.BED.w, S.BED.h, S.bed, { pos: [-.1, S.BED.h / 2, -1.25], px: 320, order: 4 });
  W.stand = card(G, .5, .55, S.nightstand, { pos: [-1.6, .275, -1.4], px: 400, order: 5 });
  W.bedMoney = card(G, .28, .14, S.moneyStack, { pos: [-1.68, .62, -1.39], px: 900, order: 6 });
  W.bedClock = card(G, .24, .1, (g, w, h) => S.digiClock(g, w, h, '03:00'), { pos: [-1.47, .6, -1.39], px: 1200, order: 6 }); W.bedClock.userData.keep = true;
  { const s = card(G, 2.6, 3.4, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(160,180,255,0)'); gr.addColorStop(1, 'rgba(160,180,255,.45)'); g.fillStyle = gr; g.beginPath(); g.moveTo(w * .35, 0); g.lineTo(w * .65, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill(); }, { pos: [1.1, .02, -.6], rot: [-Math.PI / 2, 0, -.3], px: 50, add: true, order: 3, opacity: .5 }); s.userData.keep = true; }
  W.bedHero = person(G, { order: 5, px: 300, rim: '#b8c8ff', rimDir: [1, -.6] });

  // ================================================================ SET H: the psychologist (x = 1400)
  const H = new THREE.Group(); H.position.x = OFF.H; scene.add(H); W.H = H;
  card(H, 10, 5, (g, w, h) => S.roomWall(g, w, h, { col: ['#3a2a38', '#4a3444'], win: [.12, .2, .16, .3, false], frames: [[.45, .22, .08, .1, '#c9974a'], [.56, .22, .08, .1, '#c9974a'], [.5, .36, .1, .08, '#e8d9b0']] }), { pos: [0, 2.5, -2.4], px: 140, order: 1 });
  card(H, 10, 8, (g, w, h) => S.floor(g, w, h, '#3a2a30'), { pos: [0, 0, 1.5], rot: [-Math.PI / 2, 0, 0], px: 50, order: 0 });
  W.couch = card(H, S.COUCH.w, S.COUCH.h, S.couch, { pos: [-.6, S.COUCH.h / 2, -1.3], px: 300, order: 4 });
  W.armchair = card(H, 1.0, 1.0, S.armchair, { pos: [1.55, .5, -1.45], px: 300, order: 4 });
  card(H, .6, 1.7, S.floorLamp, { pos: [2.35, .85, -1.7], px: 300, order: 3 });
  { const l = card(H, 4, 4, (g, w, h) => P.glow(g, w, h, '255,200,130', .12), { pos: [2.35, 1.6, -1.65], px: 40, add: true, order: 5, opacity: .7 }); l.userData.keep = true; }
  W.psyHero = person(H, { order: 5, px: 260, rim: '#ffd29a', rimDir: [1, -.4] });
  W.psy = person(H, { order: 5, px: 260, hood: '#7d8ba0', hoodDark: '#58647a', rim: '#ffd29a', rimDir: [1, -.4] });

  // ================================================================ SET I: the police station at night (x = 1600)
  const I = new THREE.Group(); I.position.x = OFF.I; scene.add(I); W.I = I;
  card(I, 160, 60, (g, w, h) => P.sky(g, w, h, 'night'), { pos: [0, 22, -70], px: 8, order: 0 }).userData.keep = true;
  card(I, 100, 16, (g, w, h) => P.skyline(g, w, h, { seed: 22, col: '#1d1936', lit: .04 }), { pos: [0, 8, -40], px: 10, order: 1 });
  card(I, 14, 7, S.policeFront, { pos: [0, 3.5 + .6, -5], px: 120, order: 2 });
  card(I, 30, 20, S.street, { pos: [0, 0, 3], rot: [-Math.PI / 2, 0, 0], px: 30, order: 1 });
  W.steps = card(I, 3.6, .6, S.steps, { pos: [0, .3, -4.6], px: 200, order: 3 });
  card(I, 14, .6, (g, w, h) => { g.fillStyle = '#2e2b40'; g.fillRect(0, 0, w, h); }, { pos: [0, .3, -4.98], px: 40, order: 2 });
  W.blue = [];
  for (const x of [-2.1, 2.1]) { const l = card(I, 2.4, 2.4, (g, w, h) => P.glow(g, w, h, '90,140,255', .15), { pos: [x, 3.6, -4.9], px: 50, add: true, order: 4, opacity: .8 }); l.userData.keep = true; W.blue.push(l);
    card(I, .18, .3, (g, w, h) => { g.fillStyle = '#5a8cff'; g.fillRect(0, 0, w, h); }, { pos: [x, 3.6, -4.95], px: 300, order: 3 }); }
  { const l = card(I, 5, 4, (g, w, h) => P.glow(g, w, h, '255,200,130', .08), { pos: [0, .03, -3.2], rot: [-Math.PI / 2, 0, 0], px: 40, add: true, order: 2, opacity: .7 }); l.userData.keep = true; }
  W.copHero = person(I, { order: 5, px: 240, rim: '#ffd29a', rimDir: [1, -.3] });

  // ================================================================ SET J: inside the station (x = 1700)
  const J = new THREE.Group(); J.position.x = OFF.J; scene.add(J); W.J = J;
  card(J, 10, 5, (g, w, h) => S.roomWall(g, w, h, { col: ['#2c3448', '#3a4258'], frames: [[.62, .22, .12, .1, '#c9974a']] }), { pos: [0, 2.5, -2.6], px: 140, order: 1 });
  card(J, 1.2, .9, S.noticeBoard, { pos: [-1.4, 1.9, -2.55], px: 300, order: 2 });
  card(J, 10, 8, (g, w, h) => S.floor(g, w, h, '#2a2e3c'), { pos: [0, 0, 1.5], rot: [-Math.PI / 2, 0, 0], px: 50, order: 0 });
  W.cop = person(J, { order: 3, px: 280, hood: '#2f4a8a', hoodDark: '#1f3060', hat: 'cap', hatColor: '#1f3060', rim: '#ffe0b0', rimDir: [-1, -.3] });
  card(J, 2.6, 1.15, S.policeDesk, { pos: [.9, .575, -1.1], px: 260, order: 4 });
  { const l = card(J, 6, 3, (g, w, h) => P.glow(g, w, h, '255,226,180', .1), { pos: [0, 3.8, -2.4], px: 30, add: true, order: 5, opacity: .5 }); l.userData.keep = true; }
  W.confHero = person(J, { order: 6, px: 300, rim: '#ffe0b0', rimDir: [-1, -.3] });

  // ================================================================ SET K: the cell (x = 1800)
  const K = new THREE.Group(); K.position.x = OFF.K; scene.add(K); W.K = K;
  card(K, 8, 5, S.cellWall, { pos: [0, 2.5, -2.2], px: 150, order: 1 });
  card(K, 10, 8, (g, w, h) => S.floor(g, w, h, '#26242e'), { pos: [0, 0, 1.5], rot: [-Math.PI / 2, 0, 0], px: 50, order: 0 });
  card(K, 1.8, .5, S.bench, { pos: [0, .25, -1.7], px: 260, order: 2 });
  { const s = card(K, 2, 3, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(150,170,255,.0)'); gr.addColorStop(1, 'rgba(150,170,255,.35)'); g.fillStyle = gr; g.beginPath(); g.moveTo(w * .4, 0); g.lineTo(w * .6, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill(); }, { pos: [-1.6, 2.4, -2.1], rot: [0, 0, .5], px: 40, add: true, order: 3, opacity: .5 }); s.userData.keep = true; }
  W.cellHero = person(K, { order: 4, px: 280, rim: '#b8c8ff', rimDir: [-1, -.5] });
  W.bars = card(K, 4, 6, S.bars, { pos: [0, 2.4, 1.6], px: 120, order: 20 });

  // ================================================================ cameras (world coordinates; vertical fov)
  const o = k => (x, y, z) => [x + OFF[k], y, z];
  const a = o('A'), b = o('B'), c = o('C'), d = o('D'), e = o('E'), f = o('F'), g = o('G'), h = o('H'), i = o('I'), j = o('J'), k = o('K');
  // the first shot: the loop's anchor. The final shot starts where this one has pushed to and pulls back to its start.
  const OPEN = { pos: a(-1.15, 1.3, 3.9), look: a(-.45, 2.75, -3), fov: 56 }, PUSH = 1.3, PUSHED = OPEN.fov * Math.pow(1 - PUSH / 100, 3.8);
  W.OPEN = OPEN;
  W.path = new CamPath([
    { t: 0, ...OPEN, push: PUSH },
    { t: 3.8, move: 'cut', pos: a(-.95, 1.2, -1.75), look: a(-.32, 1.02, -2.95), fov: 38, push: 1.6 },
    { t: 6.0, move: 'cut', pos: a(.18, 1.34, -1.5), look: a(0, 1.27, -2.95), fov: 44, push: 1.2 },
    { t: 8.0, move: 'cut', pos: a(-1.8, 1.75, -.2), look: a(-.25, 1.3, -2.95), fov: 46, push: 1.4 },
    { t: 10.6, move: 'cut', pos: a(.35, 1.05, -1.95), look: a(0, .92, -2.95), fov: 42, push: 1.8 },
    { t: 12.7, move: 'cut', pos: a(.05, 1.5, -1.25), look: a(-.62, 1.45, -2.75), fov: 40, push: 1.2 },
    { t: 14.9, move: 'cut', pos: a(-1.05, 2.15, -1.2), look: a(-1.2, 2.0, -3), fov: 44, push: -1.6, drift: [0, -.05, 0] },
    { t: 17.2, move: 'cut', pos: a(1.9, 1.25, 1.8), look: a(-.35, 1.25, -2.8), fov: 46, push: 1.3 },
    { t: 20.5, move: 'cut', pos: b(.6, 1.55, 5.2), look: b(0, 1.6, -2), fov: 56, push: 1.1 },
    { t: 24.2, move: 'cut', pos: b(-.5, 1.55, .8), look: b(.1, 1.45, -1.9), fov: 42, push: 1.4 },
    { t: 26.6, move: 'cut', pos: a(-1.35, 1.45, 5.6), look: a(-.35, 2.0, -3), fov: 50, push: 2 },
    { t: 27.3, move: 'cut', pos: a(1.9, 1.25, 1.8), look: a(-.35, 1.25, -2.8), fov: 46, push: 2 },
    { t: 28.0, move: 'cut', pos: a(-2.6, 1.0, 2.2), look: a(-.3, 1.5, -2.9), fov: 50, push: 2 },
    { t: 28.7, move: 'cut', pos: a(.2, 3.2, 3.5), look: a(-.3, 1.2, -2.8), fov: 48, push: 2 },
    { t: 29.4, move: 'cut', pos: c(2.6, 1.5, 4.2), look: c(.6, 2.1, -4), fov: 56, push: 1.2, drift: [-.08, 0, 0] },
    { t: 31.4, move: 'cut', pos: d(-.9, 1.7, 6.0), look: d(-.7, 2.3, -3), fov: 56, push: 1.2 },
    { t: 33.4, move: 'cut', pos: d(4.0, 1.45, 4.3), look: d(4.4, 1.25, .2), fov: 48, push: 1.0, drift: [.05, 0, 0] },
    { t: 35.7, move: 'cut', pos: e(0, 1.0, 3.7), look: e(0, 1.8, -1), fov: 56, push: 1.8 },
    { t: 39.2, move: 'cut', pos: f(0, 0, 12), look: f(0, 0, -8), fov: 60, push: 1.0 },
    { t: 42.8, move: 'cut', pos: g(.35, 1.4, 3.4), look: g(-.1, .75, -1.3), fov: 50, push: 1.3 },
    { t: 49.1, move: 'cut', pos: h(.4, 1.35, 3.6), look: h(.3, .95, -1.3), fov: 52, push: 1.2 },
    { t: 50.8, move: 'cut', pos: i(.4, 1.5, 7.5), look: i(0, 2.5, -5), fov: 58, push: 1.0 },
    { t: 54.8, move: 'cut', pos: j(.35, 1.5, 3.4), look: j(.3, 1.4, -1.3), fov: 48, push: 1.4 },
    { t: 57.6, move: 'cut', pos: k(.3, 1.35, 4.2), look: k(0, 1.0, -1.6), fov: 50, push: 1.4 },
    { t: 59.5, move: 'cut', pos: b(.6, 1.5, .9), look: b(.1, 1.45, -1.9), fov: 44, push: -1.2 },
    { t: 61.0, move: 'cut', pos: OPEN.pos, look: OPEN.look, fov: PUSHED, push: -100 * (Math.pow(OPEN.fov / PUSHED, 1 / (DUR - 61)) - 1) },
  ], { fps: FPS });

  // sound cues (engine/audio/mix.py)
  CUES.push({ t: 3.8, s: 'cut' }, { t: 4.75, s: 'kart' }, { t: 6.0, s: 'cut' }, { t: 6.9, s: 'bip' }, { t: 7.25, s: 'bip' }, { t: 8.15, s: 'hata' },
    { t: 10.6, s: 'whoosh' }, { t: 10.85, s: 'para' }, { t: 12.7, s: 'sting' }, { t: 14.9, s: 'whoosh2' }, { t: 15.9, s: 'tik' },
    { t: 17.2, s: 'cut' }, { t: 17.6, s: 'kart' }, { t: 18.0, s: 'para' }, { t: 20.5, s: 'flas' }, { t: 22.46, s: 'etiket' },
    { t: 26.6, s: 'gece' }, { t: 27.3, s: 'gece' }, { t: 28.0, s: 'gece' }, { t: 28.7, s: 'gece' },
    { t: 29.4, s: 'jet' }, { t: 31.4, s: 'whoosh' }, { t: 33.4, s: 'cut' }, { t: 34.0, s: 'hisirti' }, { t: 35.7, s: 'yagmur' },
    { t: 39.2, s: 'whoosh' }, { t: 40.05, s: 'boom' }, { t: 42.8, s: 'whoosh2' }, { t: 49.1, s: 'cut' }, { t: 50.8, s: 'whoosh2' },
    { t: 51.2, s: 'adim' }, { t: 54.8, s: 'kapi' }, { t: 57.6, s: 'parmaklik' }, { t: 59.5, s: 'cut' }, { t: 61.0, s: 'whoosh2' },
    { t: 64.3, s: 'secim' }, { t: 65.6, s: 'dur' }, { t: 66.5, s: 'devam' });
  CUES.push(...barCues(TIGHT));
  ctx.W = W;
}

// ------------------------------------------------------------------ the ATM's state over time
function screenMode(t, name) {
  if (name === 'final' || t < 4.9 || (t >= 14.9 && t < 17.5) || (t >= 26.6 && t < 29.4 && false)) return { mode: 'idle' };
  if (t < 6.0) return { mode: 'pin', n: Math.min(4, Math.floor((t - 4.9) * 4) + 1) };
  if (t < 6.85) return { mode: 'balance' };
  if (t < 8.05) return { mode: 'amount', press: Math.exp(-Math.pow((t - 7.0) / .12, 2)) };
  if (t < 14.9) return { mode: 'denied' };
  if (t < 26.6) return { mode: 'balance' };                       // the second night: the balance still 3,00 $
  if (t < 29.4) return { mode: 'denied' };
  return { mode: 'idle' };
}
// notes out of the cash slot: [start s, count]
const PAYOUTS = [[10.85, 7], [18.0, 7], [26.75, 4], [27.45, 4], [28.15, 4], [28.85, 4]];
function slotNotes(t) {
  const p = t < 29.4 ? PAYOUTS.filter(q => t >= q[0]).pop() : null;
  for (let i = 0; i < W.slotNotes.length; i++) {
    const m = W.slotNotes[i]; m.visible = false; if (!p || i >= p[1]) continue;
    const k = clamp01((t - p[0] - i * .16) / .45); if (k <= 0) continue;
    const gone = p[0] >= 26 ? 0 : smoother(ramp(t, p[0] + 1.6, p[0] + 1.9));       // taken by the hand
    if (gone >= 1) continue;
    m.visible = true; const e = smoother(k);
    m.position.set(S.ATM.cash[0] + (i - 3) * .006, S.ATM.cash[1] + .005 - e * .03 - (k >= 1 ? Math.min(.04, (t - p[0] - i * .16 - .45) * .1) * (i % 3) : 0), -2.952 + e * .1 + i * .002);
    m.rotation.set(-e * .55, 0, (i - 3) * .04 * e);
  }
}

// ------------------------------------------------------------------ frame
export function frame(t, ctx) {
  const { cam } = ctx, s = shotAt(t), name = SH[s][1], set = setOf(name);
  for (const k of Object.keys(OFF)) W[k].visible = k === set;
  const look = { bars: BARS.rest, tight: tightAt(t, TIGHT, FPS), vignette: .6, vigSize: 1, grain: .024, bloom: .65, bloomAt: .78, sat: .9, contrast: 1.0, lift: [.045, .038, .062] };
  const st = W.path.apply(cam, t);
  const focusOn = (p, range = 1.5, coc = 12, nearK = 2) => { const fwd = cam.getWorldDirection(new THREE.Vector3()); const d = Math.max(.6, new THREE.Vector3(...p).sub(cam.position).dot(fwd)); Object.assign(look, { focus: d, range, coc, nearK }); };
  const O = OFF[set];

  // ---------------------------------------------------------------- SET A
  if (set === 'A') {
    tintGroup(W.A, new THREE.Color('#8088b4'));
    W.hero.mesh.material.color.copy(new THREE.Color('#ffffff').lerp(new THREE.Color('#8fa4d8'), .3));
    // moon phase: full on the nights of the story, a different phase on each night of the montage
    const phase = name.startsWith('gece') ? [0, .3, .6, .85][+name[4] - 1] : 0;
    if (phase !== W.moonPhase) { W.moonPhase = phase; const P2 = W.moon.userData.paint; P2.g.clearRect(0, 0, P2.w, P2.h); P.disc(P2.g, P2.w, P2.h, '#f4ecd8');
      if (phase > 0) { P2.g.globalCompositeOperation = 'destination-out'; P2.g.beginPath(); P2.g.arc(P2.w * (.5 + phase * .9), P2.h / 2, P2.w / 2, 0, 7); P2.g.fill(); P2.g.globalCompositeOperation = 'source-over'; } P2.tex.needsUpdate = true; }
    // screen
    const sm = screenMode(t, name), key = sm.mode + (sm.n || '') + (sm.press ? Math.round(sm.press * 10) : '') + (sm.mode === 'idle' || sm.mode === 'denied' ? Math.floor(t * 12) : '');
    if (key !== W.screenKey) { W.screenKey = key; const P2 = W.screen.userData.paint; P2.g.setTransform(1, 0, 0, 1, 0, 0); P2.g.clearRect(0, 0, P2.w, P2.h); S.atmScreen(P2.g, P2.w, P2.h, { ...sm, t: t % DUR }); P2.tex.needsUpdate = true; }
    const red = sm.mode === 'denied';
    W.screenGlow.material.color.set(red ? '#ff5a6a' : '#ffffff'); W.pool.material.color.set(red ? '#ff6a7a' : '#ffffff');
    W.screenGlow.material.opacity = red ? .55 : .5; W.screen.material.color.setScalar(.92);
    // clock: 00:00 on the night of the story; 23:59 -> 00:00 on the second night
    const ct = name === 'saat' && t < 15.9 ? '23:59' : '00:00';
    if (ct !== W.clockTxt) { W.clockTxt = ct; const P2 = W.clock.userData.paint; P2.g.clearRect(0, 0, P2.w, P2.h); S.digiClock(P2.g, P2.w, P2.h, ct); P2.tex.needsUpdate = true; }
    W.slotL.material.opacity = (t > 3.9 && t < 5.2) || (t > 17.3 && t < 17.9) ? (Math.sin(t * 22) > 0 ? 1 : .15) : .25;
    slotNotes(t);
    heroAtATM(t, name);
    const P0 = W.dust0, p = W.dust.geometry.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { p[i] = P0[i] + Math.sin(2 * Math.PI * t / DUR * 3 + i) * .5; p[i + 1] = P0[i + 1] + Math.sin(2 * Math.PI * t / DUR * 5 + i * .7) * .3; }
    W.dust.geometry.attributes.position.needsUpdate = true;
    const hp = [W.hero.mesh.position.x, 1.45, W.hero.mesh.position.z];
    const F = { atm: [hp, 4, 9], final: [hp, 4, 9], kart: [[-.36, 1.02, -2.9], .5, 16], tus: [[0, 1.3, -2.95], .5, 14], ekran: [[-.4, 1.35, -2.85], 1.2, 14], hazne: [[0, .88, -2.9], .35, 16],
      sok: [hp, .7, 16], saat: [[-1.38, 2.35, -3], 1.0, 14], yine: [hp, 1.6, 12], gece1: [hp, 4, 9], gece2: [hp, 1.6, 12], gece3: [hp, 2, 12], gece4: [hp, 2.5, 10] }[name];
    focusOn(F[0], F[1], F[2]);
    look.sat = .86;
  }
  // ---------------------------------------------------------------- SET B: the bar
  if (set === 'B') {
    tintGroup(W.B, new THREE.Color('#d8b8b0'));
    for (const p of [W.barman, W.pat1, W.pat2]) p.mesh.material.color.copy(new THREE.Color('#ffe8d8'));
    const wipe = Math.sin(t * 7);
    const bp = { lean: 6, legs: [[3, 0], [-3, 0]], head: 4 };
    const glassAt = [ .62 + wipe * .05, 3.0 ];
    W.barman.held = { kind: 'glass' };
    W.barman.at(.25, 0, -1.85).set({ ...bp, arms: [armTo(bp, glassAt), armTo(bp, [glassAt[0] + .1 + wipe * .1, 3.15 + Math.cos(t * 7) * .08])] }, { look: name === 'barmen' ? .55 : .4, expr: 'neutral', blink: blinkAt(t, 4) });
    const sit = { sit: 1, lean: 8, legs: [[-4, 6], [6, -4]], arms: [[40, 50], [30, 60]], head: 4 };
    W.pat1.at(-2.2, .32, -.95).set({ ...sit, head: 4 + Math.sin(t * 2) * 4 }, { look: .5, expr: 'smile', blink: blinkAt(t, 5) });
    W.pat2.at(1.6, .32, -.95, true).set(sit, { look: .5, expr: 'smile', blink: blinkAt(t, 6) });
    focusOn([O + .25, 1.45, -1.85], name === 'bar' ? 3 : 1, name === 'bar' ? 10 : 15);
    Object.assign(look, { sat: .92, tint: [1.04, 1.0, .95] });
    if (name === 'bar') look.flash = .8 * (1 - smoother(ramp(t, 20.5, 20.85)));
  }
  // ---------------------------------------------------------------- SET C: the jet
  if (set === 'C') {
    tintGroup(W.C, new THREE.Color('#f0d0c8'));
    W.jetHero.mesh.material.color.copy(new THREE.Color('#ffe2d0'));
    const up = smoother(ramp(t, 29.6, 30.6)), wave = Math.sin((t - 30.4) * 9);
    // up the stairs: from the foot to the top step, then a wave
    const x = lerp(2.15, .2, up), y = lerp(0, 1.55, up);
    const wk = up < 1 && up > 0 ? walk(t * 1.6) : { arms: [[10, 6], [-8, -4]], legs: [[4, 0], [-4, 0]] };
    const arms = up >= 1 ? [[170 + wave * 14, 20], [-6, -4]] : wk.arms;
    W.jetHero.at(x, y, -3.7, true).set({ ...wk, arms }, { look: .2, expr: up >= 1 ? 'grin' : 'smile', blink: blinkAt(t, 7) });
    focusOn([O + x, y + 1.2, -3.7], 2.5, 12);
    Object.assign(look, { sat: .95, tint: [1.05, .98, .94], bloom: .8 });
  }
  // ---------------------------------------------------------------- SET D: the villa party / handing out money
  if (set === 'D') {
    tintGroup(W.D, new THREE.Color('#a8a8d8'));
    W.poolM.material.color.setScalar(1);
    const beat = (t * 124 / 60) % 1, bob = Math.sin(beat * Math.PI * 2);
    W.dancers.forEach((s, i) => { const b2 = Math.sin((beat + i * .25) * Math.PI * 2);
      s.mesh.material.color.copy(new THREE.Color('#ffffff').lerp(new THREE.Color('#9ab0ff'), .25));
      s.set({ arms: [[150 + b2 * 20, 20 + b2 * 10], [140 - b2 * 20, 30]], legs: [[8 + b2 * 6, -b2 * 10], [-8, b2 * 8]], hipY: Math.abs(b2) * .08, lean: b2 * 5, head: b2 * 6 }, { look: .3, expr: 'happy' }); });
    W.villaHero.mesh.material.color.copy(new THREE.Color('#ffffff').lerp(new THREE.Color('#9ab0ff'), .2));
    W.friends.forEach(s => s.mesh.material.color.copy(new THREE.Color('#ffffff').lerp(new THREE.Color('#9ab0ff'), .2)));
    if (name === 'havuz') {
      W.villaHero.held = { kind: 'notes', n: 5, t, flap: 1 };
      W.villaHero.at(-.8, 0, -.3).set({ arms: [[160 + bob * 10, 10], [150 - bob * 15, 20]], legs: [[6 + bob * 5, -bob * 8], [-6, bob * 6]], hipY: Math.abs(bob) * .06, head: bob * 4 }, { look: .2, expr: 'grin' });
      W.friends.forEach(s => s.mesh.visible = false); W.dancers.forEach(s => s.mesh.visible = true);
      W.floatNotes.forEach((m, i) => { m.visible = false; });
      focusOn([O - .8, 1.4, -.3], 3.5, 10);
    } else {
      // handing out: the hero gives a stack to each friend in turn; each friend throws his arms up
      W.dancers.forEach(s => s.mesh.visible = false); W.friends.forEach(s => s.mesh.visible = true);
      const give = [33.7, 34.4, 35.1], idx = Math.min(2, Math.floor((t - 33.55) / .7)), kg = (t - give[Math.max(0, idx)]);
      const reach = Math.exp(-Math.pow(kg / .22, 2));
      const bp = { lean: 4 + reach * 6, head: 2 };
      const target = [1.05 + reach * .35 + Math.max(0, idx) * .02, 2.7 + reach * .1];
      W.villaHero.held = { kind: 'notes', n: 4, t, flap: reach };
      W.villaHero.at(3.0, 0, .45).set({ ...bp, arms: [armTo(bp, target), [-10, -6]] }, { look: .6, expr: 'grin', blink: blinkAt(t, 8) });
      W.friends.forEach((f, i) => { const got = t > give[i] + .1, k2 = smoother(ramp(t, give[i] + .1, give[i] + .35)), j = Math.sin((t - give[i]) * 14) * k2;
        f.held = got ? { kind: 'notes', n: 3, t, flap: 1 } : null;
        f.set(got ? { arms: [[160 * k2 + j * 8, 20], [150 * k2, 30]], legs: [[4, 0], [-4, 0]], hipY: Math.max(0, j) * .1 } : { arms: [[20, 30], [-8, -4]] }, { look: .4, expr: got ? 'happy' : 'surprised', blink: blinkAt(t, 9 + i) }); });
      W.floatNotes.forEach((m, i) => { const t0 = 33.9 + i * .18, k = t - t0; m.visible = k > 0 && k < 2;
        m.position.set(4.3 + Math.sin(i * 2.3) * .8 + Math.sin(k * 3 + i) * .15, 2.6 + (i % 3) * .3 - k * .7, .5 + (i % 4) * .15); m.rotation.set(k * 3 + i, k * 2, k * 4 + i); });
      focusOn([O + 4.2, 1.3, .4], 1.6, 12);
    }
    Object.assign(look, { sat: .95, bloom: .8 });
  }
  // ---------------------------------------------------------------- SET E: the rain of notes
  if (set === 'E') {
    tintGroup(W.E, new THREE.Color('#ffffff'));
    W.rainHero.mesh.material.color.setScalar(1);
    const k = t - 35.7, sh = Math.sin(t * 5);
    W.rainHero.held = { kind: 'notes', n: 6, t, flap: 1 };
    const yell = (t > 35.74 && t < 36.9) || (t > 37.3 && t < 38.9);
    W.rainHero.at(0, 0, -.5).set({ arms: [[130 + sh * 12, 25], [125 - sh * 12, 30]], legs: [[10, 0], [-10, 0]], head: -12 + Math.sin(t * 2) * 4, lean: -4 }, { look: .3, expr: yell ? (Math.sin(t * 30) > -.3 ? 'surprised' : 'grin') : 'grin' });
    for (const r of W.rain) { const y = 6.5 - ((r.y0 + k * r.sp) % 7); r.m.position.set(r.x + Math.sin(k * 1.2 + r.sw) * .35, y, r.z); r.m.rotation.set(r.rx + k * r.vr, r.ry + k * r.vr * .7, Math.sin(k * 2 + r.sw) * .8); }
    focusOn([O, 1.5, -.5], 1.8, 14);
    Object.assign(look, { sat: .95, bloom: .8 });
  }
  // ---------------------------------------------------------------- SET F: the number
  if (set === 'F') { drawLines(t); drawStacks(t); Object.assign(look, { coc: 0, vignette: .7, bloomAt: .7, bloom: .85 }); }
  // ---------------------------------------------------------------- SET G: the bedroom
  if (set === 'G') {
    tintGroup(W.G, new THREE.Color('#9098c8'));
    const h = W.bedHero; h.mesh.material.color.copy(new THREE.Color('#ffffff').lerp(new THREE.Color('#8fa0e0'), .35));
    const turn = t > 45.6 && t < 48.0, sitUp = smoother(ramp(t, 48.0, 48.5));
    if (sitUp <= 0) {
      // lying: the card is turned on its side, the head on the pillow (left), eyes open
      const sway = Math.sin(t * .8) * 2;
      h.mesh.rotation.z = Math.PI / 2;            // the head toward the pillow (left)
      if (!turn) h.at(.85, .67, -1.15, false).set({ arms: [[10, 70], [-4, 120]], legs: [[2, 0], [-2, 0]], head: sway }, { look: -.1, expr: 'tired', blink: blinkAt(t, 3) * .3 });
      else h.at(.85, .67, -1.15, true).set({ arms: [[40, 80], [20, 40]], legs: [[20, -30], [10, -20]], head: 10 }, { look: .2, expr: 'tired', blink: 0 });
    } else {
      h.mesh.rotation.z = 0;
      const bp = { sit: 1, lean: 22 * sitUp, legs: [[-4, 6], [4, -2]], head: -20 };
      h.at(-.25, .27, -1.0, false).set({ ...bp, arms: [[70, 95], [60, 100]] }, { look: .3, expr: 'tired', blink: 0 });
    }
    focusOn([O + .1, .8, -1.1], 1.3, 14);
    Object.assign(look, { sat: .8, tint: [.92, .95, 1.06] });
  }
  // ---------------------------------------------------------------- SET H: the psychologist
  if (set === 'H') {
    tintGroup(W.H, new THREE.Color('#e0c8c0'));
    W.psyHero.mesh.material.color.setScalar(1); W.psy.mesh.material.color.setScalar(1);
    W.psyHero.mesh.rotation.z = Math.PI / 2 - .22;
    W.psyHero.at(.35, .6, -1.2).set({ arms: [[20, 60], [100, 120]], legs: [[2, 0], [-2, 0]], head: 4 }, { look: .1, expr: t > 49.6 && t < 50.4 && Math.sin(t * 30) > 0 ? 'o' : 'tired', blink: blinkAt(t, 5) });
    W.psy.held = { kind: 'pad' };
    const bp = { sit: 1, lean: 6, legs: [[-2, 4], [20, -30]], head: -6 };
    W.psy.at(1.45, .03, -1.3, true).set({ ...bp, arms: [armTo(bp, [.75, 2.4 + Math.sin(t * 4) * .03]), armTo(bp, [.8, 2.6 + Math.sin(t * 12) * .04])] }, { look: .5, expr: 'neutral', blink: blinkAt(t, 6) });
    focusOn([O + .6, .9, -1.25], 1.6, 12);
    Object.assign(look, { sat: .9, tint: [1.04, 1, .95] });
  }
  // ---------------------------------------------------------------- SET I: the police station front
  if (set === 'I') {
    tintGroup(W.I, new THREE.Color('#8890c0'));
    W.copHero.mesh.material.color.copy(new THREE.Color('#ffffff').lerp(new THREE.Color('#8fa0e0'), .25));
    const k = clamp01((t - 51.0) / 3.4), x = lerp(-3.4, -.1, smoother(ramp(t, 51.0, 53.6))), climb = smoother(ramp(t, 53.0, 54.4));
    const z = lerp(-1.2, -4.3, climb), y = climb * .6;
    const moving = t > 51.0 && t < 54.4;
    const scaleIn = 1;
    W.copHero.at(x, y, z, false).set(moving ? { ...walk(t * 1.5), head: -6 } : { head: -8 }, { look: .5, expr: 'tired', blink: blinkAt(t, 2) });
    W.copHero.mesh.visible = t < 54.6;
    for (const [n, l] of W.blue.entries()) l.material.opacity = .55 + .35 * Math.sin(t * 6 + n * Math.PI);
    focusOn([O + x, 1.2 + y, z], 3.5, 10);
    Object.assign(look, { sat: .88 });
  }
  // ---------------------------------------------------------------- SET J: the confession
  if (set === 'J') {
    tintGroup(W.J, new THREE.Color('#c8ccd8'));
    W.cop.mesh.material.color.setScalar(1); W.confHero.mesh.material.color.setScalar(1);
    const up = smoother(ramp(t, 55.0, 55.3));
    W.cop.at(1.15, 0, -1.6, true).set({ lean: 10 - 10 * up, arms: [[50, 50], [40, 60]], head: -14 * (1 - up) }, { look: .5, expr: t > 56.2 ? 'surprised' : 'neutral', blink: blinkAt(t, 7) });
    const talk = t > 54.84 && t < 57.3 && Math.sin(t * 26) > -.2 && !(t > 55.2 && t < 55.7);
    W.confHero.at(-.45, 0, -.75, false).set({ lean: -2, head: -10, arms: [[4, 2], [-4, -2]] }, { look: .6, expr: talk ? 'o' : 'tired', blink: blinkAt(t, 3) });
    focusOn([O - .45, 1.5, -.75], 1.4, 14);
    Object.assign(look, { sat: .88 });
  }
  // ---------------------------------------------------------------- SET K: the cell
  if (set === 'K') {
    tintGroup(W.K, new THREE.Color('#a0a4c8'));
    W.cellHero.mesh.material.color.copy(new THREE.Color('#ffffff').lerp(new THREE.Color('#8fa0e0'), .3));
    W.cellHero.at(.32, .25, -1.55, false).set({ sit: 1, lean: 24, legs: [[-6, 8], [4, -2]], arms: [[75, 85], [65, 95]], head: -24 }, { look: .2, expr: 'tired', blink: 0 });
    focusOn([O - .1, 1.0, -1.55], 1.4, 14);
    Object.assign(look, { sat: .8, nearK: 2.5 });
  }
  if (st.key === 0 && name === 'atm') look.fade = 0;
  return look;
}

// the hero at the ATM, shot by shot
function heroAtATM(t, name) {
  const h = W.hero, still = { arms: [[6, 4], [-6, -4]], legs: [[3, 0], [-3, 0]], head: -2 };
  const idle = Math.sin(2 * Math.PI * t / DUR * 20) * 1.5;      // a whole number of breaths in the film: the loop closes
  h.held = null;
  if (name === 'atm' || name === 'final' || name === 'gece1') {
    h.at(-.82, 0, -2.72, false).set({ ...still, head: -2 + idle, lean: idle * .5 }, { look: .6, expr: 'neutral', blink: name === 'gece1' ? 0 : blinkAt(t, 1) });
  } else if (name === 'kart') {
    const bp = { ...still, lean: 4 }, reach = smoother(ramp(t, 3.9, 4.55)), ins = smoother(ramp(t, 4.6, 4.95));
    const slot = toHU(h.at(-.82, 0, -2.72, false), [S.ATM.card[0] - .06 + ins * .02, S.ATM.card[1] + .01]);
    const rest = [.7, 2.35], hand = [lerp(rest[0], slot[0], reach), lerp(rest[1], slot[1], reach)];
    h.held = ins < 1 ? { kind: 'card', ins } : null;
    h.set({ ...bp, arms: [armTo(bp, hand), [-6, -4]] }, { look: .7, expr: 'neutral', blink: blinkAt(t, 1) });
  } else if (name === 'tus') {
    const bp = { ...still, lean: 8 }, press = Math.exp(-Math.pow((t - 7.0) / .12, 2)) + Math.exp(-Math.pow((t - 6.6) / .12, 2)) * .6;
    h.at(-.48, 0, -2.72, false);
    const key = toHU(h, [-.08 + press * .02, 1.05 + press * .01]);
    h.set({ ...bp, arms: [armTo(bp, [key[0] - .1 + press * .1, key[1]]), [-6, -4]] }, { look: .7, expr: 'neutral', blink: blinkAt(t, 1) });
  } else if (name === 'ekran') {
    // the red screen: shoulders drop, he turns away (8.9 s) and takes a step
    const drop = smoother(ramp(t, 8.3, 8.8)), away = t > 9.6, wk = ramp(t, 9.7, 10.6);
    if (!away) h.at(-.55, 0, -2.72, false).set({ ...still, lean: -2 * drop, head: -14 * drop, arms: [[4, 2], [-4, -2]] }, { look: .7, expr: drop > .5 ? 'tired' : 'neutral', blink: blinkAt(t, 1) });
    else h.at(-.6 - wk * .45, 0, -2.6, true).set({ ...walk(t * 1.4, .7), head: -10 }, { look: .5, expr: 'tired', blink: 0 });
  } else if (name === 'hazne') {
    h.mesh.visible = true; h.at(-.95, 0, -2.6, true).set({ ...still, head: -10 }, { look: .5, expr: 'tired' });
  } else if (name === 'sok') {
    // back at the machine with the notes in his hand: wide eyes, "Bu... Bu nasıl oldu?"
    const bp = { ...still, lean: -3, head: 4 }, talk = t > 12.75 && t < 14.4 && Math.sin(t * 28) > -.3 && !(t > 13.25 && t < 13.55);
    h.at(-.62, 0, -2.72, false);
    h.held = { kind: 'notes', n: 6, t, flap: .3 };
    h.set({ ...bp, arms: [armTo(bp, [.72, 2.75 + Math.sin(t * 3) * .02]), armTo(bp, [.5, 2.55])] }, { look: .45, expr: talk ? 'surprised' : 'o', blink: 0 });
  } else if (name === 'saat') {
    h.at(-.82, 0, -2.72, false).set({ ...still, head: 8 }, { look: .5, expr: 'smug', blink: blinkAt(t, 2) }); h.mesh.visible = false;
  } else {
    // 'yine' and the montage nights: card in, notes out, the hand takes them
    const t0 = name === 'yine' ? 17.2 : SH[shotAt(t)][0], k = t - t0;
    const pay = name === 'yine' ? 18.0 : t0 + .15;
    const bp = { ...still, lean: 8 };
    h.at(-.5, 0, -2.72, false);
    const slot = toHU(h, [S.ATM.card[0] - .06, S.ATM.card[1]]), cash = toHU(h, [S.ATM.cash[0] - .05, S.ATM.cash[1] + .02]);
    let hand = [.7, 2.35], held = null;
    if (name === 'yine') {
      const r1 = smoother(ramp(t, 17.25, 17.6)) * (1 - smoother(ramp(t, 17.75, 18.0)));
      hand = [lerp(.7, slot[0], r1), lerp(2.35, slot[1], r1)]; held = t < 17.65 ? { kind: 'card', ins: smoother(ramp(t, 17.45, 17.65)) } : null;
      const r2 = smoother(ramp(t, 19.1, 19.5)) * (1 - smoother(ramp(t, 19.65, 20.1)));
      if (t > 19.0) { hand = [lerp(.7, cash[0], r2), lerp(2.35, cash[1], r2)]; held = t > 19.55 ? { kind: 'notes', n: 6, t, flap: .4 } : null; if (t > 19.9) hand = [.75, 2.6]; }
    } else {
      const r2 = smoother(ramp(k, .25, .45)) * (1 - smoother(ramp(k, .5, .68)));
      hand = [lerp(.7, cash[0], r2), lerp(2.35, cash[1], r2)]; held = k > .5 ? { kind: 'notes', n: 6, t, flap: .4 } : null;
    }
    h.held = held;
    h.set({ ...bp, arms: [armTo(bp, hand), [-6, -4]] }, { look: .6, expr: held && held.kind === 'notes' ? 'grin' : 'neutral', blink: blinkAt(t, 3) });
  }
}

// ------------------------------------------------------------------ dynamic cards of the number set
function drawLines(t) {
  const P2 = W.lines.userData.paint, g = P2.g, w = P2.w, h = P2.h; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  const R = rng(6); g.strokeStyle = 'rgba(170,185,230,.35)'; g.lineWidth = 2;
  for (let i = 0; i < 60; i++) { const x = R() * w, sp = 60 + R() * 120, L = 60 + R() * 90, y = ((R() * h + t * sp) % (h + L)) - L; g.beginPath(); g.moveTo(x, h - y); g.lineTo(x, h - y - L); g.stroke(); }
  P2.tex.needsUpdate = true;
}
function drawStacks(t) {
  const P2 = W.stacks.userData.paint, g = P2.g, w = P2.w, h = P2.h; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  const k = smoother(ramp(t, 39.4, 40.05)), cols = 7;
  for (let c = 0; c < cols; c++) { const n = Math.round(k * (6 + Math.abs(3 - c) * -1.4 + 6)), x = w * (.08 + c * .125);
    for (let i = 0; i < n; i++) { const y = h - (i + 1) * h * .07; g.fillStyle = i % 2 ? '#5aa880' : '#7fc9a0'; g.beginPath(); g.roundRect(x, y, w * .11, h * .065, h * .01); g.fill(); g.fillStyle = '#e8d9a8'; g.fillRect(x + w * .045, y, w * .02, h * .065); } }
  P2.tex.needsUpdate = true;
}

// ------------------------------------------------------------------ captions
// groups of 1-3 words (at most ~18 letters), broken after punctuation; each group shows from its first word to the next group
let CAPS = [];
function buildCaptions() {
  CAPS = [];
  for (const L of LINE_WORDS) {
    let cur = [];
    const flush = () => { if (cur.length) CAPS.push({ kim: L.kim, words: cur, lineEnd: L.t1 }); cur = []; };
    for (const w of L.words) {
      const len = cur.reduce((a, b) => a + b.w.length + 1, 0) + w.w.length;
      if (cur.length && (cur.length >= 3 || len > 18)) flush();
      cur.push(w);
      if (/[.,!?…]$/.test(w.w)) flush();
    }
    flush();
  }
  for (let i = 0; i < CAPS.length; i++) {
    const c = CAPS[i], nx = CAPS[i + 1];
    c.s = c.words[0].s - .05;
    c.e = nx ? Math.min(nx.words[0].s - .05, Math.max(c.words[c.words.length - 1].e + .35, c.lineEnd - .1)) : c.lineEnd;
    if (nx && nx.words[0].s - c.words[c.words.length - 1].e < .6) c.e = nx.words[0].s - .05;
  }
}
const FONT = "Inter";
function capText(g, t, look, y) {
  const c = CAPS.find(c => t >= c.s && t < c.e); if (!c) return;
  const pop = smoother(ramp(t, c.s, c.s + .08));
  const hero = c.kim === 'kahraman', hi = hero ? '#8fd0ff' : '#ffb84d', kT = look.tight ?? 0;
  const size = 76; g.save(); g.font = `900 ${size}px ${FONT}`; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const words = c.words.map(w => w.w), sp = size * .42, ws = words.map(w => g.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  let x = 540 - tot / 2; const sc = .92 + .08 * pop;
  g.translate(540, y); g.scale(sc, sc); g.translate(-540, -y);
  c.words.forEach((w, i) => {
    const on = t >= w.s - .03, cur = on && (i === c.words.length - 1 || t < c.words[i + 1].s - .03);
    const col = tightColor(cur ? hi : '#fff6e6', kT);
    g.save(); g.translate(x + ws[i] / 2, y); if (cur) g.scale(1.08, 1.08);
    g.textAlign = 'center'; g.lineWidth = 14; g.strokeStyle = 'rgba(8,6,14,.92)'; g.strokeText(w.w, 0, 0);
    g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 12; g.fillStyle = col; g.globalAlpha = on ? 1 : .55; g.fillText(w.w, 0, 0);
    g.restore(); x += ws[i] + sp;
  });
  g.restore();
}

// ------------------------------------------------------------------ 2D overlay
const glowText = (g, txt, x, y, size, col = '#ffb45a', blur = 26, weight = 900, a = 1, font = 'Inter') => {
  g.save(); g.globalAlpha = a; g.font = `${weight} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.shadowColor = col; g.shadowBlur = blur; g.fillStyle = col; g.lineJoin = 'round'; g.lineWidth = size * .07; g.strokeStyle = col;
  g.strokeText(txt, x, y); g.fillText(txt, x, y); g.shadowBlur = 0; g.fillStyle = mix(col, '#ffffff', .3); g.fillText(txt, x, y); g.restore();
};
// a label in a dark rounded box (place / time / sentence tags)
const tag = (g, txt, x, y, size, col, a, kT = 0) => {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.font = `800 ${size}px Inter`; g.letterSpacing = `${size * .12}px`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(txt).width + size * 1.2, h = size * 1.7;
  g.fillStyle = 'rgba(10,8,20,.72)'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h * .25); g.fill();
  g.strokeStyle = tightColor(col, kT); g.lineWidth = 3; g.stroke();
  g.shadowColor = col; g.shadowBlur = 16; g.fillStyle = tightColor(col, kT); g.fillText(txt, x + size * .06, y + size * .04); g.restore();
};
export function overlay(g, t, ctx, look) {
  const s = shotAt(t), name = SH[s][1], kT = look?.tight ?? 0;
  const dy = (BARS.tight - BARS.rest) * kT;
  let capY = 1420;
  // 2011 · AVUSTRALYA
  if (name === 'bar') { const a = smoother(ramp(t, 22.4, 22.7)); const sl = 1 - a; tag(g, '2011 · AVUSTRALYA', 540 + sl * 80, 560, 54, '#ffcf8a', a); }
  // the nights of the montage
  if (name.startsWith('gece')) { const n = ['1. GECE', '34. GECE', '89. GECE', '135. GECE'][+name[4] - 1], a = smoother(ramp(t, SH[s][0], SH[s][0] + .1)); tag(g, n, 540, 330 + dy, 58, '#ffcf8a', a, kT); }
  // the balance that never moves
  if (name === 'yine' && t > 18.75) tag(g, 'BAKİYE: 3,00 $', 540, 330 + dy, 50, '#9fe0b0', smoother(ramp(t, 18.75, 19.0)), kT);
  // 1,6 MİLYON DOLAR
  if (name === 'sayi') {
    const k = smoother(ramp(t, 39.45, 40.05)), v = (1.6 * k).toFixed(1).replace('.', ',');
    const z = ramp(t, 40.05, 40.25), sc = 1 + .2 * (1 - z) * (k >= 1 ? 1 : 0);
    g.save(); g.translate(540, 760); g.scale(sc, sc);
    glowText(g, 'TOPLAM', 0, -190, 56, '#e9d9b0', 14, 800, smoother(ramp(t, 39.3, 39.6)));
    glowText(g, `${v}`, 0, 40, 260, '#ffb45a', 50, 900, smoother(ramp(t, 39.4, 39.6)));
    glowText(g, 'MİLYON DOLAR', 0, 170, 96, '#ffb45a', 34, 900, smoother(ramp(t, 39.4, 39.6)));
    g.restore(); capY = 1500;
  }
  // 1 YIL HAPİS
  if (name === 'hucre') { const a = smoother(ramp(t, 57.85, 58.15)); g.save(); const sc = 1 + .3 * (1 - a); g.translate(540, 520); g.scale(sc, sc); tag(g, '1 YIL HAPİS', 0, 0, 84, '#ff6a5a', a); g.restore(); }
  // the choice: DUR / DEVAM
  if (name === 'final' && t > 64.2) {
    const a = smoother(ramp(t, 64.3, 64.7)) * (1 - smoother(ramp(t, 70.45, 70.95)));
    const durOn = Math.exp(-Math.pow((t - 65.9) / .5, 2)) + Math.exp(-Math.pow((t - 69.1) / .35, 2)), devOn = Math.exp(-Math.pow((t - 66.9) / .5, 2)) + Math.exp(-Math.pow((t - 69.9) / .35, 2));
    const btn = (txt, x, col, on, slide) => { if (a <= 0) return; g.save(); g.globalAlpha = a; const sc = 1 + .1 * Math.min(1, on); g.translate(x + slide * (1 - a), 470); g.scale(sc, sc);
      const w = 380, h = 170; g.fillStyle = mix('#140e1c', col, .18 + .35 * Math.min(1, on)); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill();
      g.shadowColor = col; g.shadowBlur = 30 + 40 * on; g.strokeStyle = col; g.lineWidth = 7; g.stroke(); g.shadowBlur = 0;
      g.restore(); glowText(g, txt, x + slide * (1 - a), 470 + 36, txt.length > 3 ? 96 : 104, col, 24 + 30 * on, 900, a); };
    btn('DUR', 300, '#ff5a5a', durOn, -120); btn('DEVAM', 780, '#5aff9a', devOn, 120);
    const q = smoother(ramp(t, 64.3, 64.6)) * (1 - smoother(ramp(t, 70.45, 70.95)));
    if (q > 0) glowText(g, 'SEN OLSAN?', 540, 300, 64, '#f6e7cf', 16, 900, q);
  }
  capText(g, t, look, capY - dy * .5);
}
