// Akıl Okuma : "Bir sabah uyandın ve herkesin aklından geçeni duyabiliyorsun." A 51.7-second short (9:16, 24 fps).
// Thoughts are always shown the same way: a half-clear cream thought bubble over a person's head, with a short word or an
// icon. The bubbles are drawn on the 2D overlay: every frame each head is projected through the camera and its bubble is
// placed over it, scaled by distance (sharp, readable, cheap to render). The voice (ElevenLabs) is cut by voice/kes.py.
import * as THREE from 'three';
import { card, lerp, clamp01, smoother, ramp, rng, mix } from '/engine/src/layer.js';
import { Stick, walk, joints, armTo } from '/engine/src/stick.js';
import { CamPath } from '/engine/src/camera.js';
import { BARS, tightAt, barCues, tightColor } from '/engine/src/bars.js';
import * as Oda from '/stories/uykuyla-savas/oda.js';
import * as S from './sahne.js';

export const NAME = 'akil-okuma'; export const FPS = 24; export const DUR = 51.71;
export const SIZE = [1080, 1920];
export const LINES = [];
export const CUES = [];
let VO = [];

const SH = [[0, 'uyanis'], [4.2, 'harika'], [6.25, 'bekle'], [7.2, 'metro'], [8.65, 'kalabalik'], [12.25, 'kulak'], [13.5, 'kulaklik'],
  [15.9, 'patron'], [20.75, 'arkadas'], [23.95, 'arkadas2'], [26.3, 'takvim'], [27.85, 'parti'], [30.7, 'gece'], [32.6, 'duvar'],
  [35.85, 'sok'], [38.75, 'fark'], [42.4, 'kimse'], [45.85, 'herkes']];
const SET = { uyanis: 'R', harika: 'R', bekle: 'R', gece: 'R', duvar: 'R', metro: 'M', kalabalik: 'M', kulak: 'M', kulaklik: 'M',
  patron: 'O', arkadas: 'O', arkadas2: 'O', takvim: 'O', parti: 'O', sok: 'Q', fark: 'Q', kimse: 'Q', herkes: 'Q' };
const shotAt = t => { let i = 0; while (i + 1 < SH.length && SH[i + 1][0] <= t) i++; return i; };
const TIGHT = [[8.65, 12.25], [18.55, 20.75]];

const W = {};
const hu = 1.72 / 4.45;
const HERO = { hood: '#e8a23a', hoodDark: '#b07a26' };
const ROOM_DAY = new THREE.Color('#c8b8c8'), ROOM_NIGHT = new THREE.Color('#5a6290'), METRO_T = new THREE.Color('#d8d4e0'), OFFICE_T = new THREE.Color('#d8d0d8'), DUSK_T = new THREE.Color('#b8a0b8');
const tintGroup = (grp, col) => grp.traverse(o => { if (o.isMesh && !o.userData.keep && o.material.color) o.material.color.copy(col); });
const pulse = (t, at, w = .12) => Math.exp(-Math.pow((t - at) / w, 2));

// what the people in the crowd think (short, everyday)
const POOL = ['GEÇ KALDIM', 'KİRA!', 'ACIKTIM', 'OF…', 'TOPLANTI', 'ŞARJ %2', 'KEDİM?', 'YAĞMUR MU?', 'UYKUM VAR', 'MAAŞ?', 'O KİM?', 'SIKICI', 'ÇAY', 'TRAFİK', 'SINAV', '☕', '📱', '💸', '🍔', '😴', '⏰'];
const MORNING = ['☀', '♪', '☕', '♥', '?', '!', '…', 'KAHVE', 'SAAT KAÇ?', '🐦', '🌤', 'zzz', 'GÜNAYDIN', '🍳', 'OF', '?!'];
const WALLT = ['HORLAMA', 'YARIN SINAV', 'zzz', 'KİM BU SAATTE?', 'BUZDOLABI…', '📺', 'SU İÇSEM', '😴'];

// people
const person = (parent, opt) => new Stick(parent, Object.assign({ order: 14, height: 1.74, px: 200, rim: '#ffe0b8', rimDir: [1, -.3], rimW: .035, hoodBack: true }, opt));
const headphones = (g, J, tx, ty, px, sil, when) => {
  if (when !== 'front' || !W.phones) return;
  const hx = tx(J.head[0]), hy = ty(J.head[1]), u = px, ink = sil ? '#000' : '#2a2632';
  g.save(); g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = .1 * u; g.beginPath(); g.arc(hx - .04 * u, hy, .56 * u, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  g.fillStyle = ink; g.beginPath(); g.ellipse(hx - .3 * u, hy + .04 * u, .16 * u, .22 * u, 0, 0, 7); g.fill();
  if (!sil) { g.fillStyle = '#e0602f'; g.beginPath(); g.ellipse(hx - .3 * u, hy + .04 * u, .07 * u, .1 * u, 0, 0, 7); g.fill(); }
  g.restore();
};
const tie = (g, J, tx, ty, px, sil, when) => {
  if (when !== 'mid' || sil) return; const n = J.neck, u = px;
  g.fillStyle = '#c84552'; g.beginPath(); g.moveTo(tx(n[0]) + .04 * u, ty(n[1]) + .05 * u); g.lineTo(tx(n[0]) + .1 * u, ty(n[1]) + .5 * u); g.lineTo(tx(n[0]) + .02 * u, ty(n[1]) + .58 * u); g.lineTo(tx(n[0]) - .02 * u, ty(n[1]) + .5 * u); g.closePath(); g.fill();
};
// the top of a figure's head in the world (for its bubble)
function headTop(st) {
  const J = joints(st.pose); st.mesh.updateMatrixWorld();
  return st.mesh.localToWorld(new THREE.Vector3(J.head[0] * hu, (J.head[1] + .55) * hu, 0));
}

export async function setup(ctx) {
  const { scene } = ctx;
  await document.fonts.load("900 64px 'Inter Display'"); await document.fonts.load("800 64px 'Inter'"); await document.fonts.load("64px 'Noto Color Emoji'");
  VO = await (await fetch(ctx.base + 'voice/satirlar.json')).json();
  LINES.push(...VO.map(L => [L.id, L.start]));
  const R0 = rng(31);

  // ---------------------------------------------------------------- R: the bedroom (the room from Uykuyla Savaş, with a bed)
  const Rm = new THREE.Group(); scene.add(Rm); W.R = Rm;
  card(Rm, Oda.WALL.W, Oda.WALL.H, Oda.wall, { pos: [0, Oda.WALL.H / 2, -3.0], px: 150, order: 5 });
  card(Rm, 9, 6, Oda.floor, { pos: [0, 0, -.2], rot: [-Math.PI / 2, 0, 0], px: 80, order: 4 });
  W.sliver = card(Rm, .06, 1.5, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }, { pos: [2.0, 1.97, -2.985], px: 100, add: true, order: 8 }); W.sliver.userData.keep = true;
  W.sun = card(Rm, 3, 3, (g, w, h) => S.glow(g, w, h, '255,220,170', .06), { pos: [1.6, 1.6, -2.97], px: 40, add: true, order: 8 }); W.sun.userData.keep = true;
  W.bed = card(Rm, S.BED.w, S.BED.h, S.bed, { pos: [.35, S.BED.h / 2, -2.05], px: 300, order: 10 });
  W.pillow = card(Rm, .6, .25, S.pillow, { pos: [-.45, S.BED.top + .1, -2.02], px: 400, order: 11 });
  W.duvet = card(Rm, 1.6, .42, (g, w, h) => S.duvet(g, w, h), { pos: [.7, S.BED.top + .16, -1.9], px: 300, order: 16 });
  W.held = card(Rm, .62, .28, S.pillow, { px: 400, order: 17 });                         // the pillow he presses on his head at night
  card(Rm, .5, .9, S.nightstand, { pos: [-1.25, .45, -2.1], px: 400, order: 10 });
  W.lampG = card(Rm, 1.4, 1.4, (g, w, h) => S.glow(g, w, h, '255,200,130', .1), { pos: [-1.17, .82, -2.05], px: 60, add: true, order: 12 }); W.lampG.userData.keep = true;
  W.heroR = person(Rm, { ...HERO, px: 340, extra: headphones });

  // ---------------------------------------------------------------- M: the metro car (x = 100)
  const M = new THREE.Group(); M.position.set(100, 0, 0); scene.add(M); W.M = M;
  W.tunnel = card(M, 30, 2.2, S.tunnel, { pos: [0, 1.5, -2.6], px: 60, order: 2 }); W.tunnel.userData.keep = true;
  card(M, S.CAR.W, S.CAR.H, S.carWall, { pos: [0, S.CAR.H / 2, -2.3], px: 160, order: 5 });
  W.doors = [card(M, .62, 2.0, S.doorPanel, { pos: [-.3, 1.0, -2.28], px: 200, order: 6 }), card(M, .62, 2.0, S.doorPanel, { pos: [.3, 1.0, -2.28], px: 200, order: 6 })];
  card(M, S.CAR.W, .6, S.seats, { pos: [0, .45, -2.15], px: 120, order: 7 });
  card(M, 10, 5, S.carFloor, { pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], px: 60, order: 4 });
  card(M, 10, .6, S.ceiling, { pos: [0, 2.35, -1.2], px: 120, order: 20 });
  for (const x of [-1.6, .55, 2.6]) card(M, .06, 2.4, S.pole, { pos: [x, 1.2, -.75], px: 300, order: 18 });
  W.crowdM = [];
  const looksM = [['#3a6f86', '#244a5c', null], ['#c94a5a', '#8a2f3c', 'beanie'], ['#5aa66e', '#3a7a4a', null], ['#7b61c9', '#5a46a0', 'cap'], ['#d0704a', '#a04a2a', null],
    ['#4a6ad0', '#2a4aa0', null], ['#8a8a96', '#5a5a66', 'beanie'], ['#36b39b', '#21806f', null], ['#c8642e', '#8e4420', 'cap']];
  const posM = [[-3.6, -1.95, 1], [-2.7, -1.95, 1], [-1.0, -1.3, 0], [-.6, -1.9, 1], [1.2, -1.35, 0], [1.6, -1.95, 1], [2.2, -1.25, 0], [3.1, -1.95, 1], [-2.1, -1.2, 0]];
  posM.forEach(([x, z, sit], i) => {
    const [hood, hoodDark, hat] = looksM[i], st = person(M, { hood, hoodDark, hat, hatColor: '#e8c27a', order: sit ? 9 : 12, px: 180 });
    const flip = R0() > .5;
    st.at(x, sit ? .12 : 0, z, flip).set(sit ? { sit: 1, lean: 4, legs: [[0, 0], [6, -4]], arms: [[30, 40], [20, 50]] } : { lean: 2, arms: [[160, 10], [10, 6]] }, { look: .4, expr: ['neutral', 'tired', 'smile'][i % 3], blink: 0 });
    W.crowdM.push(st);
  });
  W.heroM = person(M, { ...HERO, px: 320, order: 15, extra: headphones });

  // ---------------------------------------------------------------- O: the office (x = 200)
  const O = new THREE.Group(); O.position.set(200, 0, 0); scene.add(O); W.O = O;
  card(O, 8, 3, S.officeWall, { pos: [0, 1.5, -3.0], px: 150, order: 5 });
  card(O, 9, 6, S.officeFloor, { pos: [0, 0, -.2], rot: [-Math.PI / 2, 0, 0], px: 60, order: 4 });
  W.cal = card(O, .6, .75, null, { pos: [1.6, 1.75, -2.97], px: 600, order: 6 });
  card(O, 1.6, 1.25, S.officeDesk, { pos: [-1.6, .625, -2.2], px: 300, order: 8 });
  card(O, 1.6, 1.25, S.officeDesk, { pos: [2.3, .625, -2.25], px: 300, order: 8 });
  card(O, .7, 1.2, S.plant, { pos: [-2.8, .6, -2.4], px: 300, order: 8 });
  W.heroO = person(O, { ...HERO, px: 320, order: 15 });
  W.boss = person(O, { hood: '#4a4e5a', hoodDark: '#30333c', hoodBack: false, strings: false, px: 320, extra: tie });
  W.friend = person(O, { hood: '#36b39b', hoodDark: '#21806f', hat: 'beanie', hatColor: '#c94a5a', px: 320 });
  W.c1 = person(O, { hood: '#7b61c9', hoodDark: '#5a46a0', px: 260 });
  W.c2 = person(O, { hood: '#c94a5a', hoodDark: '#8a2f3c', hat: 'cap', hatColor: '#3a6f86', px: 260 });

  // ---------------------------------------------------------------- Q: the square at dusk (x = 300)
  const Q = new THREE.Group(); Q.position.set(300, 0, 0); scene.add(Q); W.Q = Q;
  W.skyQ = card(Q, 80, 40, S.duskSky, { pos: [0, 18, -40], px: 12, order: 0 }); W.skyQ.userData.keep = true;
  card(Q, 40, 14, S.buildings, { pos: [0, 7, -18], px: 40, order: 2 });
  card(Q, 40, 34, S.plaza, { pos: [0, 0, -4], rot: [-Math.PI / 2, 0, 0], px: 40, order: 4 });
  for (const [x, z] of [[-4.5, -6], [4.2, -7], [-3.5, 2.5], [3.8, 1.8]]) {
    card(Q, .4, 3.6, S.lampPost, { pos: [x, 1.8, z], px: 200, order: 9 });
    const gl = card(Q, 2.4, 2.4, (g, w, h) => S.glow(g, w, h, '255,210,150', .08), { pos: [x, 3.4, z + .05], px: 40, add: true, order: 10 }); gl.userData.keep = true;
  }
  W.crowdQ = [];
  const R1 = rng(44), hoods = [['#3a6f86', '#244a5c'], ['#c94a5a', '#8a2f3c'], ['#5aa66e', '#3a7a4a'], ['#7b61c9', '#5a46a0'], ['#d0704a', '#a04a2a'], ['#4a6ad0', '#2a4aa0'], ['#8a8a96', '#5a5a66'], ['#36b39b', '#21806f'], ['#c8642e', '#8e4420'], ['#e8c27a', '#b09050']];
  for (let i = 0; i < 24; i++) {
    let x, z; do { x = (R1() - .5) * 9; z = -7 + R1() * 8.5; } while (Math.hypot(x, z) < 1.3);
    const [hood, hoodDark] = hoods[i % hoods.length], st = person(Q, { hood, hoodDark, hat: i % 5 === 0 ? 'beanie' : i % 7 === 0 ? 'cap' : null, hatColor: '#e8c27a', px: 130, order: 12 });
    const phone = i % 4 === 1;
    st.at(x, 0, z, R1() > .5).set({ lean: 2, legs: [[4, 0], [-4, 0]], arms: phone ? [[40, 100], [10, 6]] : [[8, 4], [-8, -4]], head: phone ? -12 : 0 }, { look: .4, expr: ['neutral', 'smile', 'tired'][i % 3], blink: 0 });
    st.face0 = hood; W.crowdQ.push(st);
  }
  W.heroQ = person(Q, { ...HERO, px: 260, order: 13 });

  // ---------------------------------------------------------------- cameras
  const r = (x, y, z) => [x, y, z], m = (x, y, z) => [x + 100, y, z], o = (x, y, z) => [x + 200, y, z], q = (x, y, z) => [x + 300, y, z];
  W.path = new CamPath([
    { t: 0, pos: r(.05, 1.15, -.15), look: r(-.15, .8, -1.95), fov: 44, push: -2.0 },
    { t: 4.2, move: 'cut', pos: r(.15, 1.3, .9), look: r(-.05, 1.0, -1.95), fov: 44, push: 1.0 },
    { t: 6.25, move: 'cut', pos: r(-.05, 1.38, -.35), look: r(-.2, 1.3, -1.95), fov: 36, push: 0 },
    { t: 7.2, move: 'cut', pos: m(0, 1.5, 3.4), look: m(0, 1.3, -2), fov: 50, push: 1.0 },
    { t: 8.65, move: 'cut', pos: m(.1, 1.45, 2.4), look: m(.1, 1.4, -1.5), fov: 52, push: 2.2 },
    { t: 12.25, move: 'cut', pos: m(.2, 1.55, 1.0), look: m(.2, 1.5, -.55), fov: 36, push: 1.5 },
    { t: 13.5, move: 'cut', pos: m(.6, 1.6, 1.6), look: m(.2, 1.45, -.55), fov: 40, push: 1.0 },
    { t: 15.9, move: 'cut', pos: o(0, 1.55, 2.3), look: o(0, 1.65, -1.0), fov: 46, push: 1.0 },
    { t: 20.75, move: 'cut', pos: o(.2, 1.45, 1.7), look: o(.05, 1.4, -1.0), fov: 44, push: 1.0 },
    { t: 23.95, move: 'cut', pos: o(.3, 1.7, .9), look: o(.35, 1.9, -1.05), fov: 40, push: 1.2 },
    { t: 26.3, move: 'cut', pos: o(1.55, 1.7, -1.4), look: o(1.6, 1.72, -2.97), fov: 40, push: 1.6 },
    { t: 27.85, move: 'cut', pos: o(1.7, 1.5, 1.4), look: o(2.0, 1.35, -1.6), fov: 42, push: 1.0 },
    { t: 30.7, move: 'cut', pos: r(.2, 1.15, .5), look: r(.05, .75, -1.95), fov: 44, push: 1.2 },
    { t: 32.6, move: 'cut', pos: r(.6, 1.25, .7), look: r(.2, 1.6, -3.0), fov: 46, push: 1.0 },
    { t: 35.85, move: 'cut', pos: q(-.8, 1.6, 5.0), look: q(-.8, 1.4, -2), fov: 48, push: 1.0 },
    { t: 38.75, move: 'cut', pos: q(0, 1.6, 3.2), look: q(0, 1.5, .3), fov: 46 },
    { t: 42.3, move: 'glide', dur: 3.4, pos: q(0, 3.4, 4.6), look: q(0, .9, -1), fov: 48 },
    { t: 42.4, move: 'cut', pos: q(0, 5.6, 6.6), look: q(0, .4, -1.5), fov: 48, drift: [0, .12, .08] },
    { t: 45.85, move: 'cut', pos: q(0, 7.4, 7.4), look: q(0, .3, -1.2), fov: 50, drift: [0, .3, .18] },
  ], { fps: FPS });
  W.cache = {};

  // sound cues (muzik.py)
  for (let i = 0; i < 28; i++) CUES.push({ t: .4 + i * .028 + (i % 3) * .01, s: 'pop', g: .35 });
  CUES.push({ t: 6.25, s: 'cizir' }, { t: 7.2, s: 'kapi' }, { t: 8.65, s: 'ugultu' }, { t: 12.25, s: 'boguk' }, { t: 13.85, s: 'klik' }, { t: 15.9, s: 'cut' },
    { t: 18.6, s: 'ping' }, { t: 20.75, s: 'cut' }, { t: 23.2, s: 'pop' }, { t: 26.3, s: 'kalem' }, { t: 28.3, s: 'pop' }, { t: 28.8, s: 'pop' },
    { t: 30.7, s: 'whoosh' }, { t: 32.6, s: 'sizinti' }, { t: 35.85, s: 'whoosh2' }, { t: 42.4, s: 'cut' }, { t: 45.85, s: 'cut' });
  for (let i = 0; i < 24; i++) CUES.push({ t: 42.65 + i * .12, s: 'pop', g: .25 });
  CUES.push({ t: 46.1, s: 'bos' });
  CUES.push(...barCues(TIGHT));
  ctx.W = W;
}

// ------------------------------------------------------------------ per frame
export function frame(t, ctx) {
  const { cam } = ctx, s = shotAt(t), name = SH[s][1], set = SET[name];
  W.R.visible = set === 'R'; W.M.visible = set === 'M'; W.O.visible = set === 'O'; W.Q.visible = set === 'Q';
  const look = { bars: BARS.rest, tight: tightAt(t, TIGHT, FPS), vignette: .6, vigSize: 1, grain: .022, bloom: .65, bloomAt: .8, sat: .9, contrast: 1.02, lift: [.045, .04, .06] };
  W.path.apply(cam, t); cam.updateMatrixWorld();
  const bubbles = []; let subj = new THREE.Vector3(), coc = 12, range = 1.2;
  W.phones = false;
  const f = 1920 / (2 * Math.tan(cam.fov * Math.PI / 360));
  const proj = v => { const n = v.clone().project(cam); return { x: (n.x + 1) / 2 * 1080, y: (1 - n.y) / 2 * 1920, d: cam.position.distanceTo(v), front: n.z < 1 }; };
  // a bubble over a world point: worldW = its width in metres; content: { text } | { icon } | { face: colour } | { empty }
  const over = (v, worldW, content, extra = {}) => { const p = proj(v); if (!p.front) return; bubbles.push({ x: p.x, y: p.y, w: worldW * f / p.d, ...content, ...extra }); };

  if (W.R.visible) {
    const night = name === 'gece' || name === 'duvar';
    tintGroup(W.R, night ? ROOM_NIGHT : ROOM_DAY);
    W.sliver.material.color.set(night ? '#9fb0ff' : '#fff1d8'); W.sliver.material.opacity = night ? .6 : .9; W.sun.material.opacity = night ? .1 : .35; W.lampG.material.opacity = 0;
    const h = W.heroR; h.mesh.material.color.copy(new THREE.Color('#ffffff').lerp(night ? ROOM_NIGHT : ROOM_DAY, .25));
    W.held.visible = false; W.duvet.visible = true; h.mesh.rotation.z = 0;
    if (name === 'uyanis' || night) {
      // lying on his back, head on the pillow (head to the left)
      let pose = { legs: [[4, -6], [2, -4]], arms: [[8, 10], [4, 8]], lean: 0 }, face = { look: .2, expr: 'neutral', blink: 1 - smoother(ramp(t, .08, .22)) };
      if (name === 'uyanis') face.expr = t > .4 && t < 1.6 ? 'surprised' : t > 2.6 ? 'smile' : 'neutral';
      if (night) {
        // at night: he presses the pillow over his head
        const k = smoother(ramp(t, 30.8, 31.3)), pr = .02 * Math.sin(t * 7);
        pose = { ...pose, arms: [[lerp(8, 172, k), lerp(10, -30, k)], [lerp(4, 165, k), lerp(8, -20, k)]] };
        face = { look: .2, expr: 'tired', blink: .9 };
        h.at(1.25, S.BED.top + .5 * hu, -1.95).set(pose, face); h.mesh.rotation.z = Math.PI / 2;
        const top = headTop(h); W.held.visible = k > .02; W.held.position.set(top.x + .05 + pr, top.y - .05, -1.9); W.held.rotation.z = Math.PI / 2 - .2;
      } else { h.at(1.25, S.BED.top + .5 * hu, -1.95).set(pose, face); h.mesh.rotation.z = Math.PI / 2; }
      const top = headTop(h);
      if (name === 'uyanis') {
        // dozens of small bubbles pop up around his head (0.4 s on), and keep drifting
        const R = rng(7), c = proj(top);
        for (let i = 0; i < 28; i++) {
          const a = R() * Math.PI * 2, rr = 140 + R() * 360, at = .4 + i * .028, k = smoother(ramp(t, at, at + .18)), dr = (t - at) * 6;
          if (k <= 0) continue;
          bubbles.push({ x: c.x + Math.cos(a) * rr + Math.sin(t * .8 + i) * dr, y: c.y - 120 + Math.sin(a) * rr * .9 - dr * 2, w: (70 + R() * 70) * (.6 + .4 * k) * (1 + .3 * (1 - k)), text: MORNING[i % MORNING.length], a: k, small: true, tail: false });
        }
      }
      if (name === 'duvar') {
        // the neighbour's thoughts seep through the wall: faint, blurred, drifting into the room
        WALLT.forEach((tx, i) => { const at = 32.75 + i * .32, k = smoother(ramp(t, at, at + .9)); if (k <= 0) return;
          over(new THREE.Vector3(-1.6 + i * .55, 1.4 + (i % 3) * .45 + k * .15, -2.95 + k * .4), .55, { text: tx }, { a: .75 * k, blur: 3 * (1 - k) + 1.5, tail: false }); });
      }
      subj = top; coc = 14; range = .8;
      if (name === 'gece') look.vignette = .68;
    } else {
      // sitting up in bed, smiling; then "Bekle." (the picture holds still)
      const frozen = name === 'bekle';
      const pose = { sit: 1, lean: 4, legs: [[0, 86], [3, 84]], arms: [[14, 30], [8, 24]], head: 4 };
      h.at(-.32, .2, -1.95).set(pose, { look: .5, expr: frozen ? (t > 6.6 ? 'neutral' : 'smile') : 'grin', blink: 0 });
      const top = headTop(h), c = proj(top), R = rng(7), tb = Math.min(t, 6.25);
      for (let i = 0; i < 14; i++) {
        const a = R() * Math.PI * 2, rr = 160 + R() * 300, w = 80 + R() * 60, ic = ['☀', '♪', '☕', '♥', '🐦', '🌤', '🍳'][i % 7];
        bubbles.push({ x: c.x + Math.cos(a) * rr + Math.sin(tb * .7 + i) * 12, y: c.y - 140 + Math.sin(a) * rr * .8 + Math.cos(tb * .9 + i) * 10, w, text: ic, a: .9, small: true, tail: false });
      }
      subj = top; coc = 14; range = .9;
      if (frozen) { look.sat = lerp(.35, .7, ramp(t, 6.3, 7.1)); look.flash = .25 * pulse(t, 6.27, .05); }
    }
  }

  if (W.M.visible) {
    tintGroup(W.M, METRO_T);
    W.tunnel.position.x = ((t * 9) % 10) - 5;
    const shut = smoother(ramp(t, 7.3, 7.9)); W.doors[0].position.x = lerp(-.62, -.3, shut); W.doors[1].position.x = lerp(.62, .3, shut);
    const ppl = new THREE.Color('#ffffff').lerp(METRO_T, .2); W.crowdM.forEach(c => c.mesh.material.color.copy(ppl));
    const h = W.heroM; h.mesh.material.color.copy(ppl);
    let pose = { lean: 2, arms: [[30, 20], [150, 20]] }, face = { look: .4, expr: 'neutral', blink: 0 };
    if (name === 'kalabalik') face.expr = t > 10 ? 'surprised' : 'neutral';
    if (name === 'kulak' || name === 'kulaklik') {
      // hands over the ears (12.3), then the headphones go on (13.6 - 13.9); the bubbles do not care
      const J = joints({ lean: 2 }), ear = [J.head[0] - .1, J.head[1] - .05];
      const up = name === 'kulak' ? smoother(ramp(t, 12.3, 12.55)) : 1 - smoother(ramp(t, 13.9, 14.2));
      pose = { lean: 2, arms: [armTo({ lean: 2 }, [ear[0] + .15, ear[1]]), armTo({ lean: 2 }, [ear[0] - .05, ear[1] + .05])].map((a, i) => [lerp([30, 150][i], a[0], up), lerp(20, a[1], up)]) };
      W.phones = name === 'kulaklik' && t > 13.85;
      face = { look: .4, expr: name === 'kulak' ? 'tired' : t > 14.3 ? 'neutral' : 'tired', blink: name === 'kulak' ? .95 : t > 14.3 ? 0 : .9 };
    }
    h.at(.2, 0, -.55).set(pose, face);
    // everyone's bubble; in the crush they all swell and pile up
    const swell = name === 'metro' ? 0 : smoother(ramp(t, 8.7, 10.6)), R = rng(12);
    W.crowdM.forEach((c, i) => {
      const at = 7.35 + i * .12, k = smoother(ramp(t, at, at + .25)); if (k <= 0) return;
      const top = headTop(c), jit = swell * 18;
      over(top.clone().add(new THREE.Vector3(0, .25 + swell * .3, 0)), .55 * (1 + 1.3 * swell), { text: POOL[(i * 4 + 11) % POOL.length] }, { a: .82 * k, jx: Math.sin(t * 23 + i) * jit, jy: Math.cos(t * 19 + i) * jit });
    });
    if (name !== 'metro') {
      // more voices than people in view: bubbles all round him, layered
      const c = proj(headTop(h)), n = name === 'kalabalik' ? Math.floor(4 + 16 * swell) : 16;
      for (let i = 0; i < n; i++) {
        const a = R() * Math.PI * 2, rr = 220 + R() * 380;
        bubbles.push({ x: c.x + Math.cos(a) * rr + Math.sin(t * 9 + i) * 10, y: c.y - 60 + Math.sin(a) * rr, w: 150 + R() * 110, text: POOL[(i * 5 + 1) % POOL.length], a: .78, tail: false });
      }
    }
    if (W.phones) bubbles.push({ ...(() => { const c = proj(headTop(h)); return { x: c.x + 170, y: c.y - 160, w: 110, text: '♪', a: smoother(ramp(t, 13.95, 14.2)) * (1 - ramp(t, 14.8, 15.1)), tail: false }; })() });
    subj = headTop(h); coc = name === 'metro' ? 8 : 14; range = name === 'metro' ? 2.5 : .8;
  }

  if (W.O.visible) {
    tintGroup(W.O, OFFICE_T);
    const ppl = new THREE.Color('#ffffff').lerp(OFFICE_T, .15);
    for (const st of [W.heroO, W.boss, W.friend, W.c1, W.c2]) { st.mesh.visible = false; st.mesh.material.color.copy(ppl); }
    { const P = W.cal.userData.paint; S.calendar(P.g, P.w, P.h, name === 'takvim' ? smoother(ramp(t, 26.5, 27.3)) : name === 'parti' ? 1 : 0); P.tex.needsUpdate = true; }
    const h = W.heroO; h.mesh.visible = name !== 'takvim';
    if (name === 'patron') {
      const k = smoother(ramp(t, 15.95, 16.7)), b = W.boss; b.mesh.visible = true;
      b.at(lerp(1.4, .45, k), 0, -1.05, true).set({ ...walk(t * 1.6, k < 1 ? .8 : 0), lean: 2 }, { look: .5, expr: 'grin', blink: 0 });
      h.at(-.5, 0, -1.0).set({ lean: 2 }, { look: .5, expr: t > 19.2 ? 'surprised' : 'smile', blink: 0 });
      const bk = smoother(ramp(t, 18.6, 18.95));
      if (bk > 0) over(headTop(b).add(new THREE.Vector3(0, .32, 0)), .62 * (.7 + .3 * bk), { text: 'KOVULACAK' }, { a: .92 * bk, accent: true });
      subj = headTop(b); coc = 12; range = 1.2;
    } else if (name === 'arkadas' || name === 'arkadas2') {
      const fr = W.friend; fr.mesh.visible = true;
      const base = { lean: 2 }, J = joints(base), thumb = smoother(ramp(t, 21.3, 21.6)) * (1 - smoother(ramp(t, 24.5, 24.8)));
      fr.at(.5, 0, -1.05, true).set({ ...base, arms: [[lerp(8, 60, thumb), lerp(4, 100, thumb)], [-8, -4]] }, { look: .5, expr: t > 23.2 && name === 'arkadas' ? 'smile' : name === 'arkadas2' ? 'smug' : 'grin', blink: 0 });
      h.at(-.5, 0, -1.0).set({ lean: 2 }, { look: .5, expr: name === 'arkadas2' ? (t > 24.5 ? 'tired' : 'neutral') : 'grin', blink: 0 });
      const k = smoother(ramp(t, 23.2, 23.45));
      if (k > 0) over(headTop(fr).add(new THREE.Vector3(0, .3, 0)), .42, { text: '🙄' }, { a: .9 * k, big: true });
      subj = name === 'arkadas2' ? headTop(fr) : headTop(fr); coc = 12; range = 1.2;
    } else if (name === 'takvim') {
      subj.set(201.6, 1.75, -2.97); coc = 10; range = .5;
    } else if (name === 'parti') {
      // two colleagues whisper; their bubbles: a cake, balloons. He already knows.
      const c1 = W.c1, c2 = W.c2; c1.mesh.visible = c2.mesh.visible = true;
      const J = joints({ lean: 14 });
      c1.at(1.75, 0, -1.65).set({ lean: 14, head: -4, arms: [armTo({ lean: 14 }, [J.head[0] + .35, J.head[1] - .2]), [-8, -4]] }, { look: .6, expr: 'grin', blink: 0 });
      c2.at(2.45, 0, -1.7, true).set({ lean: 8, head: 4 }, { look: .6, expr: 'smile', blink: 0 });
      h.at(.75, 0, -.7).set({ lean: 0, arms: [[20, 70], [10, 80]] }, { look: .6, expr: 'smug', blink: 0 });
      [[c1, '🎂', 28.3], [c2, '🎈', 28.8]].forEach(([st, ic, at]) => { const k = smoother(ramp(t, at, at + .25)); if (k > 0) over(headTop(st).add(new THREE.Vector3(0, .28, 0)), .38, { text: ic }, { a: .9 * k, big: true }); });
      subj.set(202.1, 1.4, -1.65); coc = 12; range = 1.2;
    }
  }

  if (W.Q.visible) {
    tintGroup(W.Q, DUSK_T);
    const ppl = new THREE.Color('#ffffff').lerp(DUSK_T, .25), dim = ppl.clone().multiplyScalar(1 - .35 * smoother(ramp(t, 45.9, 46.6))); W.crowdQ.forEach(c => c.mesh.material.color.copy(dim));
    const h = W.heroQ; h.mesh.material.color.copy(ppl);
    const k = smoother(ramp(t, 35.95, 38.3)), x = lerp(-2.4, 0, k);
    const glance = name === 'fark' ? Math.sin((t - 38.75) * 1.4) : 0;
    h.at(x, 0, .3).set({ ...walk(t * 1.5, k < 1 ? .9 : 0), lean: 2, head: glance * 6 }, { look: .45 + .5 * glance, expr: name === 'kimse' || name === 'herkes' ? 'neutral' : 'neutral', blink: 0 });
    // the crowd's bubbles: everyday thoughts; from "Kimse" on, each shows only its owner's own face
    const R = rng(9);
    W.crowdQ.forEach((c, i) => {
      const top = headTop(c).add(new THREE.Vector3(0, .25, 0)), at = 42.62 + (i % 12) * .12 + Math.floor(i / 12) * .06, kf = smoother(ramp(t, at, at + .2));
      const show = name === 'sok' ? smoother(ramp(t, 36.4 + i * .05, 36.7 + i * .05)) : 1;
      if (show <= 0) return;
      over(top, .5 * (1 + .9 * kf), kf > .5 ? { face: c.o.hood, hat: c.o.hat } : { text: POOL[(i * 3 + 2) % POOL.length] }, { a: .85 * show, pop: kf > 0 && kf < 1 ? 1 + .25 * Math.sin(kf * Math.PI) : 1 });
    });
    const he = smoother(ramp(t, 46.0, 46.4));
    if (he > 0) over(headTop(h).add(new THREE.Vector3(0, .3, 0)), 1.25, { empty: true }, { a: .95 * he, accent: true, pop: 1 + .2 * Math.sin(Math.min(1, (t - 46) / .4) * Math.PI) });
    subj = name === 'sok' || name === 'fark' ? headTop(h) : new THREE.Vector3(300, 1, -1.5); coc = name === 'sok' || name === 'fark' ? 12 : 6; range = name === 'sok' || name === 'fark' ? 1.5 : 6;
    if (name === 'herkes') look.fade = smoother(ramp(t, 50.9, 51.71));
  }

  W.bub = bubbles.sort((a, b) => a.w - b.w);
  const fwd = cam.getWorldDirection(new THREE.Vector3()), d = Math.max(.3, subj.clone().sub(cam.position).dot(fwd));
  look.focus = d; look.coc = coc; look.range = range * Math.max(.4, d / 2); look.nearK = 2;
  return look;
}

// ------------------------------------------------------------------ 2D overlay (1080 x 1920): bubbles, labels, captions
const FONT = "'Inter Display'", EMOJI = "'Noto Color Emoji'";
const isIcon = s => /[☀-⟿\u{1F300}-\u{1FAFF}♪♥]/u.test(s) && s.length <= 3;
function cloud(g, w, h) {                                              // a cloud-shaped bubble centred on 0,0
  g.beginPath(); const n = 9;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a) * w * .42, y = Math.sin(a) * h * .36; g.moveTo(x + w * .2, y); g.arc(x, y, Math.min(w, h) * (.28 + (i % 2) * .06), 0, Math.PI * 2); }
  g.moveTo(w * .4, 0); g.ellipse(0, 0, w * .44, h * .38, 0, 0, Math.PI * 2);
}
function bubble(g, b, C, kT) {
  const w = Math.max(40, Math.min(560, b.w)), hh = w * .62, a = b.a ?? 1;
  const by = b.tail === false ? b.y : b.y - hh * .75;                   // a bubble with a tail sits above its head
  g.save(); g.globalAlpha = a; g.translate(b.x + (b.jx || 0), by + (b.jy || 0)); const s = b.pop || 1; g.scale(s, s);
  if (b.blur) g.filter = `blur(${b.blur}px)`;
  if (b.tail !== false) {                                              // three small circles down to the head
    g.fillStyle = C('#f6efe2'); g.globalAlpha = a * .72;
    for (const [k, r] of [[.62, .07], [.82, .05], [.97, .035]]) { g.beginPath(); g.arc(-w * .08 * k, hh * .75 * k + hh * .1, w * r, 0, 7); g.fill(); }
  }
  if (b.accent) { g.globalAlpha = a; g.strokeStyle = C('#ff9a3c'); g.lineWidth = Math.max(6, w * .045); cloud(g, w, hh); g.stroke(); }   // the outline: a thick stroke under an opaque fill
  g.globalAlpha = a * (b.accent ? 1 : .72); g.fillStyle = C('#f6efe2'); cloud(g, w, hh); g.fill();
  g.globalAlpha = a;
  if (b.face) {                                                        // its owner's own face: a little head with a smile
    const r = hh * .3; g.fillStyle = C(b.face); g.beginPath(); g.ellipse(0, r * 1.15, r * 1.05, r * .55, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#0e0c14'; g.beginPath(); g.arc(0, -r * .05, r, 0, 7); g.fill();
    g.fillStyle = '#fbf6ee'; g.beginPath(); g.ellipse(-r * .3, -r * .15, r * .1, r * .16, 0, 0, 7); g.ellipse(r * .3, -r * .15, r * .1, r * .16, 0, 0, 7); g.fill();
    g.strokeStyle = '#fbf6ee'; g.lineWidth = r * .1; g.lineCap = 'round'; g.beginPath(); g.arc(0, r * .05, r * .42, Math.PI * .2, Math.PI * .8); g.stroke();
    if (b.hat) { g.fillStyle = '#e8c27a'; g.beginPath(); g.ellipse(0, -r * .35, r * 1.02, r * .8, 0, Math.PI, 0); g.fill(); }
  } else if (!b.empty) {
    const txt = b.text, icon = isIcon(txt);
    const size = icon ? hh * (b.big ? .62 : .5) : Math.min(hh * .32, w * 1.5 / Math.max(4, txt.length));
    g.font = icon ? `${size}px ${EMOJI}` : `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = b.accent ? C('#d0502a') : C('#2a2236'); g.fillText(txt, 0, icon ? size * .06 : 0);
  }
  g.restore(); g.filter = 'none';
}
export function overlay(g, t, ctx, look) {
  const kT = look?.tight ?? 0, dy = (BARS.tight - BARS.rest) * kT, C = c => tightColor(c, kT), name = SH[shotAt(t)][1];
  const fade = name === 'herkes' ? (look?.fade ?? 0) : 0;
  g.save(); g.globalAlpha = 1 - fade; for (const b of W.bub || []) bubble(g, b, C, kT); g.restore();
  // labels: top right
  const label = (txt, a) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(12,9,22,.5)'; g.beginPath(); g.roundRect(1012 - 330, 150 + dy, 340, 92, 22); g.fill();
    g.font = `900 46px ${FONT}`; g.textAlign = 'right'; g.fillStyle = C('#ffb04f'); g.shadowColor = C('#ff9a3c'); g.shadowBlur = 16; g.fillText(txt, 990, 212 + dy); g.restore(); };
  if (name === 'kalabalik') label('100 KİŞİ', smoother(ramp(t, 8.9, 9.3)) * (1 - ramp(t, 11.9, 12.2)));
  if (name === 'takvim' || name === 'parti') label('1 HAFTA ÖNCE', smoother(ramp(t, 26.5, 26.9)) * (1 - ramp(t, 29.9, 30.3)));
  if (name === 'sok') label('1 HAFTA SONRA', smoother(ramp(t, 35.95, 36.35)) * (1 - ramp(t, 38.3, 38.7)));
  // captions: medium, word by word, a two-row window on long lines
  const L = VO.find(L => t >= L.start - .05 && t < L.start + L.dur + .2);
  if (L && fade < .98) {
    const words = L.text.split(' '), size = 56, maxW = 900, yb = 1400;
    g.save(); g.font = `900 ${size}px ${FONT}`; g.textBaseline = 'alphabetic';
    const rows = [[]]; let w = 0; const sp = g.measureText(' ').width;
    words.forEach((wd, i) => { const ww = g.measureText(wd).width; if (w + ww > maxW && rows[rows.length - 1].length) { rows.push([]); w = 0; } rows[rows.length - 1].push(i); w += ww + sp; });
    const cur = L.words.reduce((k, wt, i) => t >= wt - .03 ? i : k, -1);
    const ri = Math.max(0, rows.findIndex(r => r.includes(Math.max(0, cur)))), first = Math.min(ri, Math.max(0, rows.length - 2)), show = rows.slice(first, first + 2);
    show.forEach((row, r) => {
      const rw = row.reduce((s2, i) => s2 + g.measureText(words[i]).width, 0) + sp * (row.length - 1);
      let x = 540 - rw / 2; const y = yb - (show.length - 1 - r) * (size * 1.15);
      for (const i of row) {
        const wd = words[i], ww = g.measureText(wd).width, on = i === cur, seen = i <= cur;
        const pop = on ? 1 + .06 * Math.exp(-(t - L.words[i]) / .12) : 1;
        g.save(); g.translate(x + ww / 2, y); g.scale(pop, pop); g.globalAlpha = (seen ? 1 : .55) * (1 - fade);
        g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = 'rgba(6,4,12,.9)'; g.textAlign = 'center'; g.strokeText(wd, 0, 0);
        g.fillStyle = C(on ? '#ffb04f' : '#ffffff'); if (on) { g.shadowColor = C('#ff9a3c'); g.shadowBlur = 14; }
        g.fillText(wd, 0, 0); g.restore();
        x += ww + sp;
      }
    });
    g.restore();
  }
}
