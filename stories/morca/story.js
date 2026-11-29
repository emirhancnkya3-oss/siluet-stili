// Morca : "Düşün ki yerin bin metre altındasın…" A 59.6-second short (9:16, 24 fps) in the silhouette style about a real
// rescue: in September 2023 the American caver Mark Dickey fell ill about 1,000 m down in Morca Cave (Anamur, Mersin) and
// was carried out by rescuers from Turkey and across Europe. He is NOT drawn as himself: a helmeted caver with a head lamp
// stands in for him (a "temsilî çizim" note says so). No blood is shown. The voice (ElevenLabs) is cut by voice/kes.py.
import * as THREE from 'three';
import { card, lerp, clamp01, smoother, ramp, rng, mix } from '/engine/src/layer.js';
import { Stick, walk, joints, armTo } from '/engine/src/stick.js';
import { CamPath } from '/engine/src/camera.js';
import { BARS, tightAt, barCues, tightColor } from '/engine/src/bars.js';
import * as S from './sahne.js';
import { drawHeld, readPose } from './props.js';

export const NAME = 'morca'; export const FPS = 24; export const DUR = 59.56;
export const SIZE = [1080, 1920];
export const LINES = [];
export const CUES = [];
let VO = [];

const SH = [[0, 'derinlik'], [3.6, 'kanama'], [6.3, 'yil'], [9.6, 'kesit'], [13.2, 'harita'], [17.15, 'yigilma'], [19.3, 'kuyu'],
  [21.2, 'alarm'], [23.0, 'ekipler'], [27.0, 'inis'], [29.0, 'nakil'], [32.4, 'gecit'], [34.7, 'makara'], [36.9, 'sedye'],
  [39.7, 'dokuz'], [43.0, 'gokyuzu'], [45.7, 'cikis'], [48.0, 'soz'], [50.7, 'plan'], [53.9, 'devam'], [55.8, 'final']];
const CAVE = ['derinlik', 'kanama', 'harita', 'yigilma', 'kuyu', 'inis', 'nakil', 'gecit', 'makara', 'sedye'];
const shotAt = t => { let i = 0; while (i + 1 < SH.length && SH[i + 1][0] <= t) i++; return i; };
// tight bars: the fall, and the hardest metres of the haul
const TIGHT = [[17.15, 19.25], [36.9, 39.7]];
// the depth on the gauge: -1000 m until the rescue starts moving him, 0 when he sees the sky
const depthAt = t => -1000 * (1 - smoother(ramp(t, 32.4, 43.0)) * .96 - .04 * ramp(t, 42.2, 43.0));

const W = {};
const hu = 1.72 / 4.45;
const HELM = { mark: '#efe4cf', doc: '#f4f4f0', res: '#d0464f', r0: '#d0464f', r1: '#e8c23a', r2: '#3a6fd0', r3: '#f0f0ea', markX: '#efe4cf' };
const CAVE_T = new THREE.Color('#8a84aa'), DUSK_T = new THREE.Color('#c8a8c0'), NIGHT_T = new THREE.Color('#6a74a8');
const tintGroup = (grp, col) => grp.traverse(o => { if (o.isMesh && !o.userData.keep && o.material.color) o.material.color.copy(col); });

// a helmet with a head lamp, painted with the figure (it shares the rim); and what the figure holds (a notebook, a hammer)
const gear = key => (g, J, tx, ty, px, sil, when) => {
  const h = W.held[key];
  if (h && (h.kind === 'book')) drawHeld(h, g, J, tx, ty, px, sil, when);
  if (h && h.kind === 'hammer' && when === 'front') {
    const hand = J.arms[0][2], el = J.arms[0][1], a = Math.atan2(el[1] - hand[1], hand[0] - el[0]), u = px;
    g.save(); g.translate(tx(hand[0]), ty(hand[1])); g.rotate(a - Math.PI / 2);
    g.fillStyle = sil ? '#000' : '#5a3a28'; g.fillRect(-.03 * u, -.45 * u, .06 * u, .5 * u);
    g.fillStyle = sil ? '#000' : '#9aa0a8'; g.fillRect(-.14 * u, -.52 * u, .28 * u, .1 * u); g.restore();
  }
  if (when !== 'front') return;
  const hx = tx(J.head[0]), hy = ty(J.head[1]), u = px, col = sil ? '#000' : HELM[key];
  g.save(); g.fillStyle = col;
  g.beginPath(); g.ellipse(hx - .02 * u, hy - .12 * u, .56 * u, .5 * u, 0, Math.PI, 0); g.closePath(); g.fill();
  g.fillRect(hx - .62 * u, hy - .16 * u, 1.24 * u, .09 * u);                                                   // the brim
  if (!sil) { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(hx + .1 * u, hy - .45 * u, .22 * u, .08 * u, -.3, 0, 7); g.fill(); }
  g.fillStyle = sil ? '#000' : '#2a2630'; g.beginPath(); g.roundRect(hx + .3 * u, hy - .42 * u, .22 * u, .18 * u, .04 * u); g.fill();   // the lamp
  if (!sil && W.lampOn[key]) { g.fillStyle = '#fff4dc'; g.beginPath(); g.ellipse(hx + .5 * u, hy - .33 * u, .04 * u, .07 * u, 0, 0, 7); g.fill(); }
  g.restore();
};
const caver = (parent, key, opt) => new Stick(parent, Object.assign({ order: 14, height: 1.74, hood: '#c8642e', hoodDark: '#8e4420', hoodBack: false, strings: false,
  rim: '#ffd09a', rimDir: [1, -.3], rimW: .035, px: 300, extra: gear(key) }, opt));
// a lamp beam card whose origin is the lamp: placed and turned every frame from the figure's head
function beamFor(parent, w = 3.4, h = 1.3, col = '255,226,180') {
  const m = card(parent, w, h, (g, cw, ch) => S.beam(g, cw, ch, col), { px: 70, add: true, order: 25, noDepth: true });
  m.geometry.translate(w / 2, 0, 0); m.userData.keep = true; return m;
}
function aimBeam(b, st, pitch = -.12, op = .5) {
  const J = joints(st.pose), m = st.mesh; m.updateMatrixWorld();
  const p = m.localToWorld(new THREE.Vector3((J.head[0] + .5) * hu, (J.head[1] + .33) * hu, 0)), q = m.localToWorld(new THREE.Vector3((J.head[0] + 1.5) * hu, (J.head[1] + .33) * hu, 0));
  b.position.set(p.x, p.y, p.z + .03); b.rotation.set(0, 0, Math.atan2(q.y - p.y, q.x - p.x) + pitch * (m.scale.x < 0 ? -1 : 1)); b.material.opacity = op; b.visible = op > 0;
}

export async function setup(ctx) {
  const { scene } = ctx;
  await document.fonts.load("900 64px 'Inter Display'"); await document.fonts.load("800 64px 'Inter'");
  VO = await (await fetch(ctx.base + 'voice/satirlar.json')).json();
  LINES.push(...VO.map(L => [L.id, L.start]));
  W.held = {}; W.lampOn = { mark: true, doc: true, res: true, r0: true, r1: true, r2: true, r3: true, markX: true };

  // ---------------------------------------------------------------- SET A: the cave (one rock set, many angles)
  const A = new THREE.Group(); scene.add(A); W.A = A;
  card(A, 14, 16, S.backRock, { pos: [1, 8, -4.6], px: 60, order: 2 });
  W.rope = card(A, .05, 14, null, { pos: [3.62, 7.3, -3.0], px: 300, order: 6 }); W.ropeKey = -1;
  W.pulley = card(A, .5, .7, null, { pos: [3.62, 3.45, -2.98], px: 500, order: 7 });
  W.litter = card(A, .75, 2.1, S.litter, { pos: [3.62, 1.2, -2.97], px: 300, order: 7 });
  W.far = card(A, 1.4, 1.4, (g, w, h) => S.glow(g, w, h, '255,226,180', .1), { pos: [3.62, 13.5, -3.4], px: 60, add: true, order: 3 }); W.far.userData.keep = true;
  W.shaftG = card(A, 2.0, 7, (g, w, h) => S.glow(g, w, h, '255,200,140', .06), { pos: [3.62, 3.5, -3.3], px: 30, add: true, order: 3 }); W.shaftG.userData.keep = true; W.shaftG.scale.x = .6;
  W.spot = card(A, 1.6, 1.6, (g, w, h) => S.glow(g, w, h, '255,214,160', .08), { pos: [3.62, 3, -2.99], px: 60, add: true, order: 7 }); W.spot.userData.keep = true;
  W.mid = card(A, S.MID.W, S.MID.H, S.midRock, { pos: [S.MID.x0 + S.MID.W / 2, S.MID.H / 2, -2.8], px: 110, order: 8 });
  card(A, 14, 8, S.floorRock, { pos: [1, 0, -1], rot: [-Math.PI / 2, 0, 0], px: 70, order: 4 });
  card(A, 8.6, 1.7, (g, w, h) => S.spikes(g, w, h, false, 2), { pos: [-1.7, 3.55, -2.3], px: 100, order: 9 });
  W.fg1 = card(A, 3.2, 1.3, (g, w, h) => S.spikes(g, w, h, true, 5), { pos: [-2.6, .6, .8], px: 100, order: 30 });
  W.fg2 = card(A, 3.0, 1.1, (g, w, h) => S.spikes(g, w, h, true, 7), { pos: [2.4, .5, 1.1], px: 100, order: 30 });
  card(A, 1.9, .7, S.mat, { pos: [1.0, .012, -1.95], rot: [-Math.PI / 2, 0, 0], px: 200, order: 5 });
  W.bag = card(A, .5, 1.1, S.bag, { pos: [1.05, 1.0, -2.2], px: 400, order: 12 });
  W.camp = card(A, 3.2, 2.4, (g, w, h) => S.glow(g, w, h, '255,190,120', .08), { pos: [.9, .8, -2.5], px: 40, add: true, order: 10 }); W.camp.userData.keep = true;
  W.dust = card(A, 1.2, 1.2, null, { pos: [-1.65, 1.15, -2.55], px: 200, order: 20, noDepth: true }); W.dust.userData.keep = true;
  { const n = 140, pos = new Float32Array(n * 3), R = rng(5); for (let i = 0; i < n; i++) { pos[i * 3] = -4 + R() * 9; pos[i * 3 + 1] = R() * 6; pos[i * 3 + 2] = -3 + R() * 4; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    W.motes = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffe8cc', size: .018, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
    W.motes.userData.keep = true; A.add(W.motes); W.motes0 = pos.slice(); }
  W.mark = caver(A, 'mark', { px: 320 });
  W.doc = caver(A, 'doc', { hood: '#3a6f86', hoodDark: '#244a5c' });
  W.res = caver(A, 'res', { hood: '#3d8a5c', hoodDark: '#265c3c' });
  W.bMark = beamFor(A); W.bDoc = beamFor(A); W.bRes = beamFor(A);

  // ---------------------------------------------------------------- SET B: outside, the cave mouth in the mountains (x = 200)
  const B = new THREE.Group(); B.position.set(200, 0, 0); scene.add(B); W.B = B;
  W.skyD = card(B, 160, 110, (g, w, h) => S.sky(g, w, h, 'dusk'), { pos: [0, 40, -120], px: 10, order: 0 });
  W.skyN = card(B, 160, 110, (g, w, h) => S.sky(g, w, h, 'night'), { pos: [0, 40, -119.9], px: 12, order: 1 });
  W.skyD.userData.keep = W.skyN.userData.keep = true;
  { const n = 900, pos = new Float32Array(n * 3), R = rng(21); for (let i = 0; i < n; i++) { pos[i * 3] = (R() - .5) * 120; pos[i * 3 + 1] = 4 + R() * 90; pos[i * 3 + 2] = -70 - R() * 10; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    W.stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#f2f0ff', size: .32, transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending }));
    W.stars.userData.keep = true; W.stars.renderOrder = 1; B.add(W.stars); }
  card(B, 220, 30, (g, w, h) => S.mountains(g, w, h, 3, '#2a2448', .6), { pos: [0, 12, -80], px: 8, order: 2 });
  card(B, 130, 16, (g, w, h) => S.mountains(g, w, h, 7, '#383052', .8), { pos: [0, 6, -40], px: 12, order: 3 });
  card(B, S.CLIFF.W, S.CLIFF.H, S.cliff, { pos: [0, S.CLIFF.H / 2, -8], px: 110, order: 5 });
  card(B, 40, 24, S.ground, { pos: [0, 0, 2], rot: [-Math.PI / 2, 0, 0], px: 40, order: 4 });
  W.tents = [card(B, 2.2, 1.5, (g, w, h) => S.tent(g, w, h, '#d0704a'), { pos: [-3.0, .75, -3.6], px: 200, order: 8 }),
    card(B, 2.2, 1.5, (g, w, h) => S.tent(g, w, h, '#3a6fd0'), { pos: [3.1, .75, -4.6], px: 200, order: 7 })];
  W.tentG = [card(B, 3.5, 2.5, (g, w, h) => S.glow(g, w, h, '255,200,130', .08), { pos: [-3.0, .6, -3.55], px: 30, add: true, order: 9 }),
    card(B, 3.5, 2.5, (g, w, h) => S.glow(g, w, h, '255,200,130', .08), { pos: [3.1, .6, -4.55], px: 30, add: true, order: 9 })];
  W.flood = card(B, .8, 2.6, S.flood, { pos: [2.0, 1.3, -5.6], px: 200, order: 9 });
  W.floodB = beamFor(B, 4.5, 2.6, '255,244,220'); W.floodB.position.set(2.0, 2.45, -5.55); W.floodB.rotation.z = Math.atan2(-1.4, -2.0);
  W.mouthG = card(B, 4.5, 3.5, (g, w, h) => S.glow(g, w, h, '255,236,210', .08), { pos: [0, 1.3, -7.9], px: 30, add: true, order: 9 }); W.mouthG.userData.keep = true;
  W.beacon = card(B, 1.6, 1.6, (g, w, h) => S.glow(g, w, h, '255,150,60', .12), { pos: [-1.9, 1.0, -3.9], px: 60, add: true, order: 11 }); W.beacon.userData.keep = true;
  W.beaconPole = card(B, .12, 1.0, (g, w, h) => { g.fillStyle = '#1e1a24'; g.fillRect(w * .35, h * .1, w * .3, h * .9); g.fillStyle = '#ff9a4a'; g.beginPath(); g.arc(w / 2, h * .08, w * .45, 0, 7); g.fill(); }, { pos: [-1.9, .5, -3.95], px: 300, order: 10 });
  W.litterS = card(B, 2.1, .4, S.litterSide, { px: 300, order: 13 });
  const suits = [['#3d8a5c', '#265c3c'], ['#c8642e', '#8e4420'], ['#4a4a8a', '#30305c'], ['#8a3a4a', '#5c2630']];
  W.r = [0, 1, 2, 3].map(i => caver(B, 'r' + i, { hood: suits[i][0], hoodDark: suits[i][1], px: 200, order: 12 + i % 2, rim: '#ffe0b8' }));
  W.markX = caver(B, 'markX', { px: 320, order: 15 });
  W.bX = beamFor(B, 4.2, 1.6);

  // ---------------------------------------------------------------- SET C: the info card (x = 400)
  const C = new THREE.Group(); C.position.set(400, 0, 0); scene.add(C); W.C = C;
  card(C, 14, 25, S.cardBg, { pos: [0, 0, -10], px: 40, order: 0 });
  W.sect = card(C, 5.2, 7.6, null, { pos: [0, -.7, -6], px: 180, order: 2 });

  // ---------------------------------------------------------------- cameras
  const a = (x, y, z) => [x, y, z], b = (x, y, z) => [x + 200, y, z], c = (x, y, z) => [x + 400, y, z];
  W.path = new CamPath([
    { t: 0, pos: a(-2.75, 1.3, 2.2), look: a(-2.95, 1.05, -2.7), fov: 42, push: 1.3 },
    { t: 3.6, move: 'cut', pos: a(-2.45, 1.2, .5), look: a(-2.6, 1.0, -2.6), fov: 40, push: 1.5 },
    { t: 6.3, move: 'cut', pos: b(0, 3.6, 15), look: b(0, 4.6, -8), fov: 50, push: 1.2, drift: [0, .03, 0] },
    { t: 9.6, move: 'cut', pos: c(0, 0, 4), look: c(0, 0, -6), fov: 52, push: .8 },
    { t: 13.2, move: 'cut', pos: a(.55, 1.35, 1.6), look: a(.6, 1.0, -2.0), fov: 42, push: 1.0 },
    { t: 17.15, move: 'cut', pos: a(.05, 1.05, .9), look: a(.05, .7, -2.0), fov: 44, push: 1.6 },
    { t: 19.3, move: 'cut', pos: a(3.62, .7, -1.5), look: a(3.62, 8.5, -3.0), fov: 52, push: 1.2 },
    { t: 21.2, move: 'cut', pos: b(-1.4, 1.25, 1.8), look: b(-1.7, 1.0, -4.0), fov: 44, push: 1.0 },
    { t: 23.0, move: 'cut', pos: b(.1, 1.5, 2.6), look: b(0, 1.2, -4.5), fov: 46, push: 1.0 },
    { t: 27.0, move: 'cut', pos: a(3.62, 2.6, .2), look: a(3.6, 3.2, -2.95), fov: 46, push: -1.0 },
    { t: 29.0, move: 'cut', pos: a(.95, 1.25, 1.3), look: a(.95, .55, -2.0), fov: 44, push: 1.0 },
    { t: 32.4, move: 'cut', pos: a(-1.3, 1.25, .5), look: a(-1.55, 1.05, -2.7), fov: 42, push: 1.0 },
    { t: 34.7, move: 'cut', pos: a(3.62, 3.4, -1.75), look: a(3.62, 3.4, -2.98), fov: 34, push: 1.5 },
    { t: 36.9, move: 'cut', pos: a(3.62, .9, -1.3), look: a(3.62, 5.2, -3.0), fov: 54, push: .8 },
    { t: 39.7, move: 'cut', pos: b(0, 1.5, 4.8), look: b(0, 1.7, -8), fov: 46, push: 1.0 },
    { t: 43.0, move: 'cut', pos: b(.3, 1.3, -.5), look: b(.1, 1.2, -6.5), fov: 44 },
    { t: 45.65, move: 'glide', dur: 1.0, pos: b(.3, 1.2, -.5), look: b(.3, 12, -10), fov: 50 },
    { t: 45.7, move: 'cut', pos: b(1.9, 1.4, 2.8), look: b(1.4, 1.0, -4.0), fov: 44, push: 1.0 },
    { t: 48.0, move: 'cut', pos: b(1.35, 1.55, -.9), look: b(1.15, 1.3, -4.35), fov: 40, push: 1.3 },
    { t: 50.7, move: 'cut', pos: b(0, 1.6, 6.5), look: b(0, 1.9, -8), fov: 46, push: 1.0 },
    { t: 53.9, move: 'cut', pos: b(2.4, 1.3, -3.2), look: b(.8, 1.2, -7.5), fov: 42, push: 1.0 },
    { t: 55.8, move: 'cut', pos: b(1.9, 1.45, -4.0), look: b(.6, 1.25, -7.6), fov: 40, push: -1.4, drift: [.05, .02, .12] },
  ], { fps: FPS });

  // sound cues (muzik.py has the sounds)
  for (let t = .3; t < 3.6; t += .55) CUES.push({ t, s: 'adim' });
  for (const t of [1.2, 4.4, 9.9, 15.0, 30.2, 35.5]) CUES.push({ t, s: 'damla' });
  CUES.push({ t: 4.7, s: 'nefes' }, { t: 6.3, s: 'whoosh' }, { t: 9.6, s: 'whoosh2' }, { t: 9.8, s: 'kesit' }, { t: 13.2, s: 'cut' }, { t: 14.6, s: 'sayfa' }, { t: 16.1, s: 'sayfa' },
    { t: 17.45, s: 'titrek' }, { t: 18.35, s: 'yigil' }, { t: 19.3, s: 'cut' }, { t: 21.2, s: 'alarm' }, { t: 22.1, s: 'telsiz' }, { t: 23.0, s: 'cut' },
    { t: 27.0, s: 'ip' }, { t: 29.0, s: 'cut' }, { t: 34.7, s: 'cut' }, { t: 39.7, s: 'whoosh2' }, { t: 41.9, s: 'tik' }, { t: 43.0, s: 'cut' }, { t: 44.4, s: 'acilis' },
    { t: 45.7, s: 'cut' }, { t: 50.7, s: 'whoosh' }, { t: 53.9, s: 'cut' }, { t: 55.8, s: 'cut' });
  for (let t = 23.2; t < 27; t += .42) CUES.push({ t, s: 'adim', g: .7 });
  for (const t of [32.7, 33.3, 33.9, 34.4]) CUES.push({ t, s: 'cekic' });
  for (let t = 34.8; t < 36.9; t += .25) CUES.push({ t, s: 'makara' });
  for (const t of [37.3, 38.1, 38.9]) CUES.push({ t, s: 'ip' });
  CUES.push(...barCues(TIGHT));
  ctx.W = W;
}

const pulse = (t, at, w = .12) => Math.exp(-Math.pow((t - at) / w, 2));
// the kneel of the doctor (and of Mark as he goes down)
const KNEEL = { sit: 0, lean: 22, legs: [[78, -118], [-8, -92]], hipY: -.62, head: -4 };

export function frame(t, ctx) {
  const { cam } = ctx, s = shotAt(t), name = SH[s][1];
  const inCave = CAVE.includes(name), card9 = name === 'kesit';
  W.A.visible = inCave; W.B.visible = !inCave && !card9; W.C.visible = card9;
  const look = { bars: BARS.rest, tight: tightAt(t, TIGHT, FPS), vignette: .64, vigSize: 1, grain: .024, bloom: .75, bloomAt: .75, sat: .88, contrast: 1.03, lift: [.04, .036, .06] };
  W.path.apply(cam, t);
  let subj = new THREE.Vector3(), coc = 12, range = 1.2;
  for (const b of [W.bMark, W.bDoc, W.bRes, W.bX]) b.visible = false;

  if (W.A.visible) {
    tintGroup(W.A, CAVE_T);
    const ppl = new THREE.Color('#ffffff').lerp(CAVE_T, .2);
    for (const st of [W.mark, W.doc, W.res]) { st.mesh.visible = false; st.mesh.rotation.z = 0; st.mesh.scale.x = 1; st.mesh.material.color.copy(ppl); st.mesh.renderOrder = 14; }
    W.held = {}; W.litter.visible = false; W.bag.visible = name === 'nakil'; W.camp.material.opacity = ['harita', 'yigilma', 'nakil'].includes(name) ? .45 : 0;
    W.dust.visible = false; W.spot.visible = false; W.shaftG.material.opacity = ['kuyu', 'inis', 'makara', 'sedye'].includes(name) ? .55 : 0; W.far.material.opacity = name === 'kuyu' ? .5 : name === 'sedye' ? .35 : 0;
    W.fg1.visible = name === 'derinlik'; W.fg2.visible = name === 'harita';
    const ro = Math.floor(t * 24) % 1000; if (ro !== W.ropeKey) { W.ropeKey = ro; const P = W.rope.userData.paint; S.rope(P.g, P.w, P.h, ['makara', 'sedye'].includes(name) ? -t * 2 : 0); P.tex.needsUpdate = true; }
    { const P = W.pulley.userData.paint; S.pulley(P.g, P.w, P.h, name === 'makara' || name === 'sedye' ? t * 3 : 0); P.tex.needsUpdate = true; }
    const m = W.mark;
    if (name === 'derinlik' || name === 'kanama') {
      // he walks out of the passage; then stops, a hand on his stomach, and bends
      const wk = ramp(t, 0, 3.4), x = lerp(-3.75, -2.75, wk);
      let pose = { ...walk(t * .9, t < 3.4 ? .7 : 0), lean: 6 }, face = { look: .5, expr: 'neutral', blink: 0 };
      if (name === 'kanama') {
        const k = smoother(ramp(t, 4.0, 4.7)), J = joints({ lean: 6 + 22 * k });
        pose = { lean: 6 + 22 * k, legs: [[4 + 8 * k, -6 * k], [-4, 0]], head: -6 * k, arms: [armTo({ lean: 6 + 22 * k }, [J.hip[0] + .45, J.hip[1] + .45]), [-10 + 30 * k, 20 + 40 * k]] };
        face = { look: .45, expr: k > .5 ? 'tired' : 'neutral', blink: .3 * k };
      }
      m.mesh.visible = true; m.at(x, 0, -2.55).set(pose, face);
      const fl = name === 'kanama' ? .75 + .25 * Math.sin(t * 31) * Math.sin(t * 7) : 1;
      aimBeam(W.bMark, m, -.1 - (name === 'kanama' ? .25 * smoother(ramp(t, 4.0, 4.7)) : 0), .55 * fl);
      subj.set(x + .1, 1.4, -2.55); coc = 14; range = .9;
      if (name === 'kanama') look.fade = .15 * smoother(ramp(t, 4.6, 6.2));
    } else if (name === 'harita' || name === 'yigilma') {
      // mapping: the notebook open in his hands, a glance at the wall and back; then he goes down
      let pose, face;
      if (name === 'harita') {
        const glance = smoother(ramp(t, 14.4, 14.7)) * (1 - smoother(ramp(t, 15.6, 15.9)));
        const a = readPose({ lean: 4, legs: [[4, 0], [-4, 0]], head: 8 * glance }, pulse(t, 16.1, .12));
        W.held = { mark: { ...a.held, col: '#3a6f86' } }; pose = a.pose; face = { look: lerp(.7, .55, glance), expr: 'neutral', blink: 0 };
        aimBeam(W.bMark, m, lerp(-.35, .05, glance), .55);
        m.mesh.visible = true; m.at(.65, 0, -2.0).set(pose, face);
      } else {
        // 17.4 knees give way, 18.1 he falls back and lies still
        const kn = smoother(ramp(t, 17.35, 17.9)), fa = smoother(ramp(t, 18.0, 18.7));
        pose = { sit: 0, lean: lerp(4, KNEEL.lean, kn) * (1 - fa), legs: [[lerp(4, 78, kn), lerp(0, -118, kn)], [lerp(-4, -8, kn), lerp(0, -92, kn)]].map((l, i) => [lerp(l[0], [20, 12][i], fa), lerp(l[1], [-30, -20][i], fa)]),
          hipY: lerp(0, -.62, kn) * (1 - fa), head: -6 * kn, arms: [[lerp(10, 30, kn), lerp(10, 40, kn)], [lerp(-8, 5, kn), lerp(-6, 20, kn)]] };
        face = { look: .45, expr: fa > .5 ? 'happy' : 'tired', blink: fa > .5 ? 1 : .5 * kn };
        m.mesh.visible = true; m.at(.65, 0, -2.0).set(pose, face);
        m.mesh.rotation.z = fa * Math.PI / 2; m.mesh.position.y = (.5 * hu + .62 * hu * (1 - fa) * 0) * fa;
        const fl = .7 + .3 * Math.sin(t * 37) * Math.sin(t * 11);
        aimBeam(W.bMark, m, -.15, .5 * fl * (t < 18.7 ? 1 : .6));
        look.fade = .25 * smoother(ramp(t, 17.3, 18.9));
      }
      subj.set(.75, name === 'yigilma' ? .8 : 1.2, -2.0); coc = 14; range = .9;
    } else if (name === 'kuyu') {
      // looking up the shaft from where he lies: the rope into the dark, a faint light far above
      subj.set(3.62, 6, -3.0); coc = 10; range = 4;
    } else if (name === 'inis') {
      // a doctor comes down the rope
      const d = W.doc; d.mesh.visible = true; d.mesh.renderOrder = 6;
      const y = lerp(4.3, 1.9, smoother(ramp(t, 27.0, 29.0)));
      d.at(3.38, y, -2.97).set({ lean: -6, legs: [[30, -50], [10, -30]], arms: [[150, 10], [165, -10]], head: -10 }, { look: .2, expr: 'neutral', blink: 0 });
      aimBeam(W.bDoc, d, -1.1, .5); W.spot.visible = true; W.spot.position.set(3.5, y + .9, -2.99); W.spot.material.opacity = .7;
      subj.set(3.5, y + 1.0, -2.97); coc = 12; range = 1.2;
    } else if (name === 'nakil') {
      // the camp: he lies on the mat; the doctor kneels beside him; a drip bag on a bolt
      m.mesh.visible = true; m.at(1.75, .5 * hu, -1.93).set({ legs: [[16, -24], [8, -14]], arms: [[12, 18], [6, 10]], lean: Math.sin(t * 2.4) * 1.2 }, { look: .2, expr: 'tired', blink: .6 });
      m.mesh.rotation.z = Math.PI / 2;
      const d = W.doc; d.mesh.visible = true; d.mesh.renderOrder = 13;
      const kp = { ...KNEEL }, J = joints(kp), reach = [J.sh[0] + .9, J.sh[1] - .8 + Math.sin(t * 2) * .03];
      d.at(.1, 0, -2.25).set({ ...kp, arms: [armTo(kp, reach), armTo(kp, [reach[0] - .2, reach[1] + .05])] }, { look: .6, expr: 'neutral', blink: 0 });
      aimBeam(W.bDoc, d, -.75, .45); aimBeam(W.bMark, m, .1, .25);
      subj.set(.7, .5, -2.05); coc = 14; range = .9;
    } else if (name === 'gecit') {
      // a rescuer widens the squeeze with a hammer; dust at every blow
      const r = W.res; r.mesh.visible = true;
      const hits = [32.7, 33.3, 33.9, 34.4], up = Math.max(...hits.map(h => clamp01(1 - Math.abs(t - h + .12) / .18)));
      const base = { lean: 10, legs: [[10, -10], [-6, -6]], head: 4 }, J = joints(base);
      r.at(-1.25, 0, -2.55).set({ ...base, arms: [armTo(base, [J.sh[0] + .55 - .2 * up, J.sh[1] + .2 + .45 * up]), armTo(base, [J.sh[0] + .62, J.sh[1] - .05])] }, { look: .5, expr: 'neutral', blink: 0 });
      r.mesh.scale.x = -1; W.held = { res: { kind: 'hammer' } };
      aimBeam(W.bRes, r, -.05, .5);
      W.dust.visible = true; const P = W.dust.userData.paint; S.dust(P.g, P.w, P.h, hits.flatMap((h, i) => [[.42, .45 + i * .03, (t - h) / .9], [.36, .52, (t - h - .05) / 1.1]])); P.tex.needsUpdate = true;
      subj.set(-1.45, 1.2, -2.55); coc = 14; range = .9;
    } else if (name === 'makara') {
      W.spot.visible = true; W.spot.position.set(3.62, 3.45, -2.995); W.spot.material.opacity = .4;
      subj.set(3.62, 3.45, -2.98); coc = 16; range = .4;
    } else if (name === 'sedye') {
      // the stretcher rises up the shaft, metre by metre; a rescuer climbs beside it
      const y = 1.4 + 3.2 * ramp(t, 36.9, 39.7) + .06 * Math.sin(t * 9);
      W.litter.visible = true; W.litter.position.y = y + 1.05;
      const r = W.res; r.mesh.visible = true; r.mesh.renderOrder = 6;
      r.at(3.15, y - .3, -2.99).set({ lean: -4, legs: [[40 * Math.max(0, Math.sin(t * 6)), -60 * Math.max(0, Math.sin(t * 6))], [20, -30]], arms: [[160, 0], [145, 20]], head: 12 }, { look: .3, expr: 'neutral', blink: 0 });
      aimBeam(W.bRes, r, .9, .45); W.spot.visible = true; W.spot.position.set(3.5, y + 1.0, -2.995); W.spot.material.opacity = .8; W.spot.scale.setScalar(1.6);
      subj.set(3.62, y + 1.0, -2.97); coc = 10; range = 2;
    }
    const P0 = W.motes0, p = W.motes.geometry.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { p[i] = P0[i] + Math.sin(t * .2 + i) * .2; p[i + 1] = P0[i + 1] + Math.sin(t * .15 + i * .7) * .15 + t * .005; }
    W.motes.geometry.attributes.position.needsUpdate = true;
  }

  if (W.B.visible) {
    // ---- outside: dusk for the year card, night for the rescue
    const dusk = name === 'yil';
    tintGroup(W.B, dusk ? DUSK_T : NIGHT_T); W.skyN.visible = !dusk; W.skyD.visible = dusk; W.stars.visible = !dusk;
    const camp = !dusk && name !== 'plan' && name !== 'devam' && name !== 'final';
    W.tents.forEach(m => m.visible = !dusk); W.tentG.forEach(m => { m.visible = !dusk; m.material.opacity = name === 'plan' ? .35 * (1 - ramp(t, 51, 53.5)) : ['devam', 'final'].includes(name) ? 0 : .5; });
    W.flood.visible = camp; W.floodB.visible = camp; W.floodB.material.opacity = .32; W.mouthG.material.opacity = camp ? .3 : 0;
    W.beacon.visible = W.beaconPole.visible = name === 'alarm' || name === 'ekipler';
    W.beacon.material.opacity = .9 * Math.max(0, Math.sin(t * 9));
    const ppl = new THREE.Color('#ffffff').lerp(NIGHT_T, .3);
    W.r.forEach(r => { r.mesh.visible = false; r.mesh.rotation.z = 0; r.mesh.scale.x = 1; r.mesh.material.color.copy(ppl); });
    W.markX.mesh.visible = false; W.markX.mesh.rotation.z = 0; W.markX.mesh.scale.x = 1; W.markX.mesh.material.color.copy(ppl);
    W.litterS.visible = false; W.held = {};
    const stand = { lean: 2, legs: [[4, 0], [-4, 0]] };
    if (name === 'yil') { subj.set(200, 2, -8); coc = 6; range = 8; }
    else if (name === 'alarm') {
      // the beacon spins; someone runs out of a tent with a radio at his ear
      const r = W.r[0], k = ramp(t, 21.2, 23.0); r.mesh.visible = true;
      r.at(lerp(-2.6, -1.1, k), 0, -3.0).set({ ...walk(t * 2.2, 1.1), lean: 12, arms: [[-30 * Math.sin(t * 13.8), 20], [150, 60]] }, { look: .5, expr: 'neutral', blink: 0 });
      subj.set(198.5, 1.1, -3.0); coc = 12; range = 1.5;
    } else if (name === 'ekipler') {
      // teams in different helmets come together in front of the cave
      const k = ramp(t, 23.0, 27.0);
      const X = [[-2.1, -1.2], [2.0, 1.05], [-2.4, -.45], [2.3, .4]], Z = [-4.0, -4.4, -2.6, -3.2];
      W.r.forEach((r, i) => { const kk = clamp01(k * 1.25 - i * .08); r.mesh.visible = true; r.at(lerp(X[i][0], X[i][1], smoother(kk)), 0, Z[i]).set({ ...walk(t * 1.6 + i * .3, kk < 1 ? 1 : 0), lean: 6 }, { look: .5, expr: 'neutral', blink: 0 }); if (X[i][0] > 0) r.mesh.scale.x = -1; });
      subj.set(200, 1.2, -3.6); coc = 8; range = 3;
    } else if (name === 'dokuz' || name === 'plan') {
      if (name === 'dokuz') {
        const X = [-1.8, 1.7, -.9, 1.0], Z = [-6.0, -6.3, -5.0, -5.4];
        W.r.forEach((r, i) => { r.mesh.visible = true; r.at(X[i], 0, Z[i]).set({ ...stand, head: Math.sin(t + i) * 3 }, { look: .4, expr: 'neutral', blink: 0 }); if (X[i] > 0) r.mesh.scale.x = -1; });
      }
      subj.set(200, 1.5, -7); coc = 8; range = 3;
    } else if (name === 'gokyuzu' || name === 'cikis' || name === 'soz') {
      // the stretcher comes out of the dark mouth, carried by four; he sees the sky; they carry him to the tents
      let x, z;
      if (name === 'gokyuzu') { const k = smoother(ramp(t, 43.0, 45.2)); x = lerp(0, .5, k); z = lerp(-7.7, -5.2, k); }
      else if (name === 'cikis') { const k = smoother(ramp(t, 45.7, 48.0)); x = lerp(.5, 1.5, k); z = lerp(-5.2, -4.4, k); }
      else { x = 1.5; z = -4.4; }
      const walking = name !== 'soz', bob = walking ? .02 * Math.sin(t * 9) : 0;
      W.litterS.visible = true; W.litterS.position.set(x, .95 + bob, z + .02);
      [[-.95, -.12], [.95, -.14], [-.85, .1], [.85, .12]].forEach(([dx, dz], i) => {
        const r = W.r[i]; r.mesh.visible = name !== 'soz' || dx < 0;
        const base = { ...(walking ? walk(t * 1.4 + i * .5, .5) : stand), lean: 3 }, J = joints(base);
        r.at(x + dx, 0, z + dz).set({ ...base, arms: [armTo(base, [J.sh[0] + .25, 2.45]), armTo(base, [J.sh[0] + .15, 2.5])] }, { look: .5, expr: 'neutral', blink: 0 });
        if (dx > 0) r.mesh.scale.x = -1;
      });
      if (name === 'soz') {
        // close: him on the stretcher, head raised a little, smiling at the sky
        const mx = W.markX; mx.mesh.visible = true;
        mx.at(x - .45, .7, z + .05).set({ sit: 1, legs: [[0, 88], [3, 85]], arms: [[18, 30], [6, 20]], lean: -6, head: 6 }, { look: .5, expr: t > 48.1 && t < 49.9 && Math.sin(t * 26) > -.2 ? 'o' : 'smile', blink: 0 });
        W.litterS.visible = true;
        subj.set(200 + x - .3, 1.35, z); coc = 14; range = .8;
      } else { subj.set(200 + x, 1.1, z); coc = 10; range = 2; }
      if (name === 'gokyuzu') look.bloom = .9;
    } else if (name === 'devam' || name === 'final') {
      // later: he stands in front of the mouth again, the head lamp on, and looks into it
      const mx = W.markX; mx.mesh.visible = true;
      const turn = name === 'final' ? smoother(ramp(t, 56.0, 56.8)) : 0;
      mx.at(1.35, 0, -6.4).set({ ...stand, head: 4 }, { look: lerp(.6, -.1, turn), expr: 'smile', blink: 0 }); mx.mesh.scale.x = -1;
      aimBeam(W.bX, mx, -.08, .5);
      subj.set(201.3, 1.4, -6.4); coc = 10; range = 1.6;
      if (name === 'final') look.fade = smoother(ramp(t, 58.4, 59.56));
    }
    Object.assign(look, dusk ? { sat: .9, tint: [1.02, .98, .97] } : { sat: .86 });
  }

  if (W.C.visible) {
    const P = W.sect.userData.paint; S.section(P.g, P.w, P.h, smoother(ramp(t, 9.8, 12.2)), .5 + .5 * Math.sin(t * 6)); P.tex.needsUpdate = true;
    Object.assign(look, { vignette: .7, bloomAt: .7, bloom: .8 }); subj.set(400, 0, -6); coc = 0;
  }

  const fwd = cam.getWorldDirection(new THREE.Vector3());
  const d = Math.max(.3, subj.clone().sub(cam.position).dot(fwd));
  look.focus = d; look.coc = coc; look.range = range * Math.max(.4, d / 2); look.nearK = 2.2;
  return look;
}

// ------------------------------------------------------------------ 2D overlay (1080 x 1920)
const FONT = "'Inter Display'";
const glowText = (g, txt, x, y, size, col = '#ffb45a', blur = 26, weight = 900, align = 'center', a = 1) => {
  g.save(); g.globalAlpha = a; g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'alphabetic';
  g.shadowColor = col; g.shadowBlur = blur; g.fillStyle = col; g.fillText(txt, x, y); g.shadowBlur = 0; g.fillStyle = mix(col, '#ffffff', .3); g.fillText(txt, x, y); g.restore();
};
export function overlay(g, t, ctx, look) {
  const kT = look?.tight ?? 0, dy = (BARS.tight - BARS.rest) * kT, C = c => tightColor(c, kT), name = SH[shotAt(t)][1];
  const fadeAll = 1 - (look?.fade ?? 0) * (name === 'final' ? 1 : 0);
  // ---- the depth gauge (in the cave, and as he comes out): a scale on the left, the number above it
  const showG = CAVE.includes(name) || name === 'gokyuzu';
  if (showG) {
    const a = name === 'derinlik' ? ramp(t, .4, 1.0) : name === 'gokyuzu' ? 1 - ramp(t, 44.6, 45.4) : 1, d = depthAt(t);
    const x = 56, y0 = 300 + dy, y1 = 860;
    g.save(); g.globalAlpha = a;
    g.fillStyle = 'rgba(10,8,20,.4)'; g.beginPath(); g.roundRect(x - 28, y0 - 110, 240, y1 - y0 + 150, 20); g.fill();
    glowText(g, `${d > -1 ? '0' : '−' + Math.round(-d)} m`, x - 8, y0 - 40, 58, C('#ffb04f'), 22, 900, 'left');
    g.fillStyle = C('#e9d9b0'); g.fillRect(x, y0, 5, y1 - y0);
    g.font = `800 20px 'Inter'`; g.textAlign = 'left';
    for (let k = 0; k <= 4; k++) { const y = y0 + (y1 - y0) * k / 4; g.fillRect(x, y - 2, 22, 4); g.fillText(k ? `−${k * 250}` : '0', x + 32, y + 8); }
    const my = y0 + (y1 - y0) * (-d / 1000);
    g.fillStyle = C('#ffb04f'); g.shadowColor = C('#ff9a3c'); g.shadowBlur = 16; g.beginPath(); g.moveTo(x - 6, my); g.lineTo(x - 30, my - 14); g.lineTo(x - 30, my + 14); g.closePath(); g.fill();
    g.restore();
  }
  // ---- the place and the year
  if (name === 'yil') {
    const a = smoother(ramp(t, 6.5, 7.1)) * (1 - ramp(t, 9.3, 9.6)), sp = 1 - smoother(ramp(t, 6.5, 7.6));
    g.save(); g.globalAlpha = a; g.letterSpacing = `${4 + sp * 14}px`;
    glowText(g, 'ANAMUR · 2023', 540, 470, 98, '#ffb04f', 36);
    g.letterSpacing = '10px'; glowText(g, 'MERSİN', 540, 540, 38, '#f6e7cf', 10, 800);
    g.restore();
  }
  // ---- the info card
  if (name === 'kesit') {
    const a = smoother(ramp(t, 9.7, 10.2));
    g.save(); g.globalAlpha = a; g.letterSpacing = '14px'; glowText(g, 'MORCA', 540, 300, 120, '#ffb04f', 40);
    g.letterSpacing = '6px'; glowText(g, 'ANAMUR · MERSİN', 540, 365, 34, '#f6e7cf', 8, 800); g.restore();
  }
  // ---- a note on the caver: drawn for the story, not a likeness
  if (name === 'harita') {
    const a = smoother(ramp(t, 13.5, 14.0)) * (1 - ramp(t, 16.8, 17.1));
    g.save(); g.globalAlpha = a * .9; g.fillStyle = 'rgba(10,8,20,.55)'; g.beginPath(); g.roundRect(540 - 260, 1525, 520, 58, 29); g.fill();
    g.font = `800 28px 'Inter'`; g.textAlign = 'center'; g.fillStyle = '#f6e7cf'; g.fillText('Mark Dickey · temsilî çizim', 540, 1563); g.restore();
  }
  // ---- the day and the hour he comes out
  if (name === 'dokuz' || name === 'gokyuzu') {
    const a = smoother(ramp(t, 40.0, 40.6)) * (1 - ramp(t, 44.8, 45.5)), clock = t > 41.85;
    g.save(); g.globalAlpha = a;
    g.fillStyle = 'rgba(10,8,20,.45)'; g.beginPath(); g.roundRect(1012 - 330, 150 + dy, 345, 210, 24); g.fill();
    glowText(g, '9. GÜN', 990, 230 + dy, 56, '#f6e7cf', 12, 900, 'right');
    glowText(g, clock ? '00:37' : `00:${String(Math.floor(clamp01((t - 40) / 1.85) * 36)).padStart(2, '0')}`, 990, 330 + dy, 92, '#ffb04f', 30, 900, 'right');
    g.restore();
  }
  // ---- captions: medium, word by word
  const L = VO.find(L => t >= L.start - .05 && t < L.start + L.dur + .2);
  if (L && fadeAll > .02) {
    const words = L.text.split(' '), size = 56, maxW = 900, yb = 1400;
    g.save(); g.font = `900 ${size}px ${FONT}`; g.textBaseline = 'alphabetic';
    // long lines show a window of words: the row being spoken and the next one
    const rows = [[]]; let w = 0; const sp = g.measureText(' ').width;
    words.forEach((wd, i) => { const ww = g.measureText(wd).width; if (w + ww > maxW && rows[rows.length - 1].length) { rows.push([]); w = 0; } rows[rows.length - 1].push(i); w += ww + sp; });
    const cur = L.words.reduce((k, wt, i) => t >= wt - .03 ? i : k, -1);
    const ri = Math.max(0, rows.findIndex(r => r.includes(Math.max(0, cur)))), show = rows.slice(Math.min(ri, Math.max(0, rows.length - 2)), Math.min(ri, Math.max(0, rows.length - 2)) + 2);
    show.forEach((row, r) => {
      const rw = row.reduce((s2, i) => s2 + g.measureText(words[i]).width, 0) + sp * (row.length - 1);
      let x = 540 - rw / 2; const y = yb - (show.length - 1 - r) * (size * 1.15);
      for (const i of row) {
        const wd = words[i], ww = g.measureText(wd).width, on = i === cur, seen = i <= cur;
        const pop = on ? 1 + .06 * Math.exp(-(t - L.words[i]) / .12) : 1;
        g.save(); g.translate(x + ww / 2, y); g.scale(pop, pop); g.globalAlpha = (seen ? 1 : .55) * fadeAll;
        g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = 'rgba(6,4,12,.9)'; g.textAlign = 'center'; g.strokeText(wd, 0, 0);
        g.fillStyle = C(on ? '#ffb04f' : '#ffffff'); if (on) { g.shadowColor = C('#ff9a3c'); g.shadowBlur = 14; }
        g.fillText(wd, 0, 0); g.restore();
        x += ww + sp;
      }
    });
    g.restore();
  }
}
