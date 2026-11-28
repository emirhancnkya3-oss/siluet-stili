// Şili maaşı : "Bir tuşluk hata, 27,5 yıllık maaş". A true story told in the silhouette style, 9:16 (1080 x 1920),
// 24 fps, 68.5 s. Script, shots and timings: SCRIPT.md. Voice: ElevenLabs takes cut into lines by voice/bol.py.
import * as THREE from 'three';
import { card, lerp, clamp01, smoother, ramp, rng, mix } from '/engine/src/layer.js';
import { Stick, walk, joints, armTo } from '/engine/src/stick.js';
import { CamPath } from '/engine/src/camera.js';
import { BARS, tightAt, barCues, tightColor } from '/engine/src/bars.js';
import * as Rm from '/stories/uykusuz/room.js';
import * as S from './sets.js';

export const NAME = 'sili-maas'; export const FPS = 24; export const DUR = 68.5;
export const SIZE = [1080, 1920];                       // 9:16 (engine/src/main.js)
export const LINES = [];                                 // [id, start s], filled from voice/satirlar.json in setup()
export const CUES = [];
const FW = 1080, FH = 1920;

// shots: [start, name, set]
const SH = [[0, 'yatak', 0], [1.9, 'telefon', 0], [5.4, 'maas', 1], [7.5, 'kule', 1], [10.1, 'yuz', 0], [11.6, 'sehir', 2], [13.9, 'sirket', 3],
  [16.6, 'depo', 3], [18.4, 'ik', 4], [20.6, 'tus', 4], [22.3, 'ekran', 4], [24.5, 'mudur', 5], [27.5, 'banka', 5], [31.1, 'kahraman', 5],
  [34.3, 'ertesi', 5], [37.2, 'sessiz', 6], [41.0, 'zarf', 7], [44.6, 'ufuk', 8], [46.7, 'dava', 9], [50.4, 'mahkeme', 10], [52.7, 'tokmak', 10],
  [55.5, 'delil', 10], [58.1, 'itiraz', 10], [59.7, 'tokmak2', 10], [61.6, 'final', 11]];
const shotAt = t => { let i = 0; while (i + 1 < SH.length && SH[i + 1][0] <= t) i++; return i; };
// tight bars: the two turns of the story (the wrong key, the man walking into the horizon). Numbers and titles stay open.
const TIGHT = [[20.6, 22.25], [44.7, 46.6]];

const W = {};
const off = k => k * 1000;
const P = (k, x, y, z) => [x + off(k), y, z];
const HERO = { hood: '#36b39b', hoodDark: '#21806f' };
const blinkAt = (t, seed) => { const p = 2.6 + (seed % 3) * .7, x = (t + seed * .37) % p; return x < .12 ? 1 - Math.abs(x - .06) / .06 : 0; };
// what a figure holds, painted inside its own card (so it shares the rim light and the depth)
const heldBy = st => (g, J, tx, ty, px, sil, when) => {
  const h = st.held; if (!h || when !== 'front') return;
  const u = px, C = c => sil ? '#000' : c, hand = J.arms[0][2], o = J.arms[1][2];
  if (h.kind === 'phone') {                    // a phone in the front hand, screen toward the face (or out, shown)
    g.save(); g.translate(tx(hand[0]), ty(hand[1])); g.rotate(h.rot ?? -.15);
    g.fillStyle = C('#1b1a24'); g.beginPath(); g.roundRect(-.06 * u, -.34 * u, .13 * u, .34 * u, .03 * u); g.fill();
    if (!sil) { g.fillStyle = h.out ? 'rgba(150,240,200,.95)' : 'rgba(170,215,255,.95)'; g.fillRect(h.out ? .045 * u : -.06 * u, -.31 * u, .025 * u, .28 * u); }
    g.fillStyle = C('#08070b'); g.beginPath(); g.ellipse(0, -.06 * u, .1 * u, .12 * u, 0, 0, 7); g.fill();
    g.restore();
  } else if (h.kind === 'box') {
    const cx = (hand[0] + o[0]) / 2, cy = (hand[1] + o[1]) / 2;
    g.save(); g.translate(tx(cx), ty(cy + .32));
    g.fillStyle = C('#b8865a'); g.beginPath(); g.roundRect(-.5 * u, -.42 * u, 1.0 * u, .78 * u, .04 * u); g.fill();
    if (!sil) { g.fillStyle = '#d6a878'; g.fillRect(-.5 * u, -.42 * u, 1.0 * u, .12 * u); g.fillStyle = 'rgba(80,40,20,.35)'; g.fillRect(-.05 * u, -.42 * u, .1 * u, .78 * u);
      g.fillStyle = '#2f8f80'; g.fillRect(-.36 * u, .02 * u, .26 * u, .2 * u); }
    g.restore();
    g.fillStyle = C('#08070b'); for (const p of [hand, o]) { g.beginPath(); g.ellipse(tx(p[0]), ty(p[1]), .12 * u, .1 * u, 0, 0, 7); g.fill(); }
  }
};
const toU = (st, x, y) => [(x - st.mesh.position.x) / st.hu * (st.mesh.scale.x < 0 ? -1 : 1), (y - st.mesh.position.y) / st.hu];
const person = (parent, o) => { const st = new Stick(parent, { px: 260, ...o, extra: (...a) => heldBy(st)(...a) }); st.held = null; return st; };
const suit = (col, dark) => ({ hood: col, hoodDark: dark, hoodBack: false, strings: false });

export async function setup(ctx) {
  const { scene } = ctx;
  for (const f of ['900 100px Inter', '800 60px Inter', '700 50px Inter', '600 56px Inter']) await document.fonts.load(f);
  const lines = await (await fetch(ctx.base + 'voice/satirlar.json')).json();
  for (const L of lines) LINES.push([L.id, L.film]);
  W.cap = await (await fetch(ctx.base + 'voice/altyazi.json')).json();
  const G = []; for (let k = 0; k < 12; k++) { const g = new THREE.Group(); g.position.x = off(k); scene.add(g); G.push(g); } W.G = G;

  // ---------------------------------------------------------------- 0 BEDROOM, morning (wall, floor, lamp: uykusuz/room.js)
  { const g = G[0];
    card(g, 40, 24, (c, w, h) => S.sky(c, w, h, 'morning'), { pos: [2.5, 6, -30], px: 12, order: 0 });
    card(g, 14, 14, (c, w, h) => S.glow(c, w, h, '255,226,180', .2), { pos: [4.6, 4.6, -29], px: 16, add: true, order: 1, opacity: .9 });
    card(g, 60, 12, (c, w, h) => S.skyline(c, w, h, { seed: 5, col: '#6a6490', lit: 0, minH: .3, maxH: .9 }), { pos: [2.5, -1, -25], px: 10, order: 2 });
    W.bedWall = card(g, Rm.ROOM.W, Rm.ROOM.H, Rm.wall, { pos: [0, Rm.ROOM.H / 2, -4], px: 120, order: 5 });
    card(g, 12, 8, S.woodFloor, { pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], px: 80, order: 4 });
    card(g, 3.2, 2.6, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,200,140,0)'); gr.addColorStop(1, 'rgba(255,200,140,.55)'); c.fillStyle = gr; c.beginPath(); c.moveTo(w * .3, 0); c.lineTo(w * .7, 0); c.lineTo(w, h); c.lineTo(0, h); c.fill(); },
      { pos: [2.8, .02, -2.2], rot: [-Math.PI / 2, 0, .3], px: 50, add: true, order: 5, opacity: .5 });
    card(g, S.BED.w, S.BED.h, S.bed, { pos: [2.5, S.BED.h / 2, -2.9], px: 300, order: 8 });
    card(g, .55, .6, S.nightstand, { pos: [1.0, .3, -3.0], px: 300, order: 8 });
    card(g, .55, .75, Rm.lamp, { pos: [.95, .6 + .375, -3.05], px: 400, order: 8 });
    W.phoneFlat = card(g, .16, .05, (c, w, h) => S.phoneFlat(c, w, h), { pos: [1.12, .625, -2.95], px: 800, order: 9 });
    W.phoneFlatGlow = card(g, .6, .6, (c, w, h) => S.glow(c, w, h, '170,215,255', .1), { pos: [1.12, .66, -2.93], px: 100, add: true, order: 9, opacity: 0 });
    W.lie = person(g, { order: 10, height: 1.75, ...HERO, rimDir: [1, -.3] });
    W.lie.mesh.rotation.z = Math.PI / 2; W.lie.at(3.3, .9, -2.84);
    W.duvet = card(g, 1.75, .55, (c, w, h) => S.duvet(c, w, h), { pos: [2.95, .775, -2.78], px: 300, order: 11 });
    W.sit = person(g, { order: 10, height: 1.75, ...HERO, rimDir: [-1, -.3], px: 420 });
    W.sit.at(2.0, S.BED.top - 1.007 * W.sit.hu + .02, -2.84);
    W.duvet2 = card(g, 1.6, .4, (c, w, h) => S.duvet(c, w, h), { pos: [3.0, .72, -2.76], px: 300, order: 11 });
    W.faceGlow = card(g, .9, .9, (c, w, h) => S.glow(c, w, h, '160,220,255', .12), { pos: [2.25, 1.32, -2.7], px: 80, add: true, order: 12, opacity: .55 });
    // the phone close-up: a phone in a hand in front of the lens; the screen is its own dynamic card
    W.bigPhone = card(g, S.PHONE.w, S.PHONE.h, (c, w, h) => S.phoneBody(c, w, h), { pos: [2.3, 1.25, -1.6], px: 9000, order: 20 });
    W.bankScr = card(g, S.PHONE.sw, S.PHONE.sh, null, { pos: [2.3, 1.258, -1.599], px: 9000, order: 21 });
    W.bankGlow = card(g, .5, .5, (c, w, h) => S.glow(c, w, h, '120,255,190', .1), { pos: [2.3, 1.26, -1.62], px: 200, add: true, order: 19, opacity: 0 });
  }
  // ---------------------------------------------------------------- 1 INFO CARD: one salary, then 330 of them
  { const g = G[1];
    card(g, 160, 260, S.infoBg, { pos: [0, 100, -60], px: 6, order: 0 });
    card(g, 80, 80, S.infoFloor, { pos: [0, 0, -20], rot: [-Math.PI / 2, 0, 0], px: 20, order: 1 });
    W.salary = card(g, .4, .3, S.salary, { pos: [-.3, .15, 0], px: 800, order: 3 });
    W.tower = card(g, 12, 99, (c, w, h) => S.tower(c, w, h), { pos: [6.2, 0, 0], px: 30, order: 3 });
    W.tower.geometry.translate(0, 49.5, 0); W.tower.userData.depthMat = null;
    W.mini = person(g, { order: 3, height: .5, ...HERO, px: 160 }); W.mini.at(-.72, 0, 0).set({}, { look: .5, expr: 'smile' });
  }
  // ---------------------------------------------------------------- 2 CITY with the Andes
  { const g = G[2];
    card(g, 400, 220, (c, w, h) => S.sky(c, w, h, 'morning'), { pos: [0, 60, -300], px: 4, order: 0 });
    card(g, 70, 70, (c, w, h) => S.glow(c, w, h, '255,226,180', .15), { pos: [55, 38, -290], px: 6, add: true, order: 1, opacity: .9 });
    card(g, 500, 70, (c, w, h) => S.mountains(c, w, h, { seed: 3, col: '#8a86b4', far: true }), { pos: [0, 25, -250], px: 4, order: 2 });
    card(g, 400, 40, (c, w, h) => S.mountains(c, w, h, { seed: 8, col: '#6a6696', snow: '#b8b4d4' }), { pos: [0, 8, -200], px: 4, order: 3 });
    card(g, 300, 30, (c, w, h) => S.skyline(c, w, h, { seed: 2, col: '#56507e', lit: .02, minH: .2, maxH: .8, tower: .15 }), { pos: [0, 0, -120], px: 6, order: 4 });
    card(g, 160, 24, (c, w, h) => S.skyline(c, w, h, { seed: 7, col: '#423c68', lit: .06, minH: .3, maxH: 1, bw: [.04, .09] }), { pos: [0, -4, -60], px: 10, order: 5 });
    card(g, 80, 24, (c, w, h) => S.skyline(c, w, h, { seed: 11, col: '#2c2648', lit: .1, minH: .25, maxH: .9, bw: [.06, .14] }), { pos: [0, -8, -25], px: 14, order: 6 });
  }
  // ---------------------------------------------------------------- 3 THE COMPANY (a representative "Gıda Şirketi")
  { const g = G[3];
    card(g, 140, 60, (c, w, h) => S.sky(c, w, h, 'day'), { pos: [0, 24, -60], px: 8, order: 0 });
    card(g, 120, 14, (c, w, h) => S.skyline(c, w, h, { seed: 21, col: '#7c789c', lit: 0, minH: .3, maxH: 1 }), { pos: [0, 5, -45], px: 8, order: 1 });
    card(g, S.WH.w, S.WH.h, S.warehouse, { pos: [0, S.WH.h / 2, -10], px: 60, order: 3 });
    card(g, 80, 40, (c, w, h) => S.ground(c, w, h), { pos: [0, 0, 6], rot: [-Math.PI / 2, 0, 0], px: 12, order: 2 });
    card(g, 8, 3.6, S.truck, { pos: [-1.6, 1.8, -7.0], px: 90, order: 5 });
    for (const [x, z] of [[4.2, -6.5], [4.9, -6.5], [4.55, -6.5]]) card(g, .7, .7, S.box, { pos: [x, z === -6.5 && x === 4.55 ? 1.05 : .35, z], px: 200, order: 6 });
    W.worker = person(g, { order: 4, height: 1.75, hood: '#e3a23c', hoodDark: '#b07a26', hat: 'cap', hatColor: '#d0464f' }); W.worker.at(6.0, 1.25, -9.6, true);
    W.boxHero = person(g, { order: 7, height: 1.75, ...HERO, hat: 'cap', hatColor: '#2f5f8a', px: 300 });
  }
  // ---------------------------------------------------------------- 4 HR OFFICE
  { const g = G[4];
    card(g, 40, 20, (c, w, h) => S.sky(c, w, h, 'day'), { pos: [3, 6, -20], px: 10, order: 0 });
    card(g, 40, 10, (c, w, h) => S.skyline(c, w, h, { seed: 9, col: '#7c789c', lit: 0 }), { pos: [3, 1, -16], px: 10, order: 1 });
    card(g, 10, 4.5, (c, w, h) => S.officeWall(c, w, h, { sign: 'İNSAN\nKAYNAKLARI', win: [2.2, 4.2, 1.3, 3.3], items: [S.cabinet(-4.4), S.cabinet(-3.6), S.clock(-2.4, 3.4), S.frame(-1.4, 1.6, .9, 1.1, '#3a6f86'), S.plant(.4)] }), { pos: [0, 2.25, -4], px: 120, order: 5 });
    card(g, 10, 8, S.woodFloor, { pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], px: 80, order: 4 });
    card(g, S.DESK.w, S.DESK.h, (c, w, h) => S.desk(c, w, h, '#4a4662'), { pos: [.5, .4, -2.05], px: 250, order: 8 });
    card(g, S.DESK.w, .7, (c, w, h) => { c.fillStyle = '#6a6686'; c.fillRect(0, 0, w, h); }, { pos: [.5, .8, -2.4], rot: [-Math.PI / 2, 0, 0], px: 100, order: 7 });
    W.monYaw = -.45;
    W.monitor = card(g, .62, .5, S.monitor, { pos: [.85, 1.05, -2.3], rot: [0, W.monYaw, 0], px: 900, order: 9 });
    const n = new THREE.Vector3(Math.sin(W.monYaw), 0, Math.cos(W.monYaw));
    W.payC = new THREE.Vector3(.85, 1.05 + .045, -2.3).addScaledVector(n, .004); W.payN = n;
    W.payroll = card(g, .56, .35, null, { pos: W.payC.toArray(), rot: [0, W.monYaw, 0], px: 2400, order: 10 });
    W.kb = card(g, .45, .16, null, { pos: [.35, .806, -1.85], rot: [-Math.PI / 2, 0, 0], px: 2400, order: 10 });
    W.finger = card(g, .05, .1, S.pointHand, { pos: [.47, 1.0, -1.9], px: 2500, order: 12 });
    card(g, Rm.CHAIR.w, Rm.CHAIR.h, (c, w, h) => Rm.chair(c, w, h, { wood: '#2f2233', pad: '#3a6f86' }), { pos: [-.15 - Rm.CHAIR.hip + Rm.CHAIR.w / 2, Rm.CHAIR.h / 2, -1.93], px: 300, order: 9 });
    W.clerk = person(g, { order: 11, height: 1.7, hood: '#e3a23c', hoodDark: '#b07a26', rimDir: [1, -.3] }); W.clerk.at(-.15, 0, -1.9);
    W.keyGlow = card(g, .3, .3, (c, w, h) => S.glow(c, w, h, '255,170,90', .12), { pos: [.475, .82, -1.89], rot: [-Math.PI / 2, 0, 0], px: 300, add: true, order: 13, opacity: 0 });
  }
  // ---------------------------------------------------------------- 5 MANAGER'S OFFICE, the bank across the street
  { const g = G[5];
    card(g, 12, 9, S.bankView, { pos: [3.0, 2.4, -9], px: 60, order: 0 });
    card(g, 10, 6, (c, w, h) => S.officeWall(c, w, h, { H: 6, col: ['#6a6280', '#58506e'], win: [.6, 3.6, 1.1, 3.7], items: [S.shelf(-4.3, 2.3), S.frame(-2.6, 1.7, .8, 1.0, '#e8c27a'), S.clock(-1.0, 3.4), S.plant(4.2), S.cabinet(-4.4)] }), { pos: [0, 3, -4], px: 120, order: 5 });
    card(g, 10, 8, S.woodFloor, { pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], px: 80, order: 4 });
    card(g, 3.4, 2.4, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,230,190,0)'); gr.addColorStop(1, 'rgba(255,230,190,.45)'); c.fillStyle = gr; c.beginPath(); c.moveTo(w * .2, 0); c.lineTo(w * .8, 0); c.lineTo(w, h); c.lineTo(0, h); c.fill(); },
      { pos: [2.3, .02, -2.6], rot: [-Math.PI / 2, 0, -.2], px: 50, add: true, order: 5, opacity: .6 });
    card(g, Rm.CHAIR.w, Rm.CHAIR.h, (c, w, h) => Rm.chair(c, w, h, { wood: '#2a2030', pad: '#5a3f52' }), { pos: [-1.0 - Rm.CHAIR.hip + Rm.CHAIR.w / 2, Rm.CHAIR.h / 2, -2.03], px: 300, order: 7 });
    W.boss = person(g, { order: 8, height: 1.78, ...suit('#5a6b8c', '#3e4c68'), rimDir: [1, -.3], px: 300 }); W.boss.at(-1.0, 0, -2.0);
    card(g, S.DESK.w, S.DESK.h, (c, w, h) => S.desk(c, w, h), { pos: [-.15, .4, -1.75], px: 250, order: 9 });
    W.hero5 = person(g, { order: 10, height: 1.75, ...HERO, rimDir: [-1, -.3], px: 420 });
  }
  // ---------------------------------------------------------------- 6 THE MANAGER'S PHONE (calls, messages, three days)
  { const g = G[6];
    card(g, 3, 5, (c, w, h) => { c.fillStyle = vgrad2(c, h); c.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 14; i++) { const x = R() * w, y = R() * h, r = w * (.05 + R() * .1); const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,${180 + R() * 50},120,.5)`); gr.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); } },
      { pos: [0, 1.2, -1.5], px: 100, order: 0 });
    card(g, S.PHONE.w, S.PHONE.h, (c, w, h) => S.phoneBody(c, w, h, '#3a2a3a'), { pos: [0, 1.25, 0], px: 9000, order: 5 });
    W.callScr = card(g, S.PHONE.sw, S.PHONE.sh, null, { pos: [0, 1.258, .001], px: 9000, order: 6 });
  }
  // ---------------------------------------------------------------- 7 THE LETTER on the desk
  { const g = G[7];
    card(g, 1.6, 1.0, S.deskTop, { pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], px: 800, order: 0 });
    W.letter = card(g, .21, .297, S.letter, { pos: [0, .001, .06], rot: [-Math.PI / 2, 0, 0], px: 5000, order: 2 });
    W.env = card(g, .3, .2, S.envelope, { pos: [0, .002, .1], rot: [-Math.PI / 2, 0, 0], px: 4000, order: 3 });
    card(g, .16, .012, (c, w, h) => { c.fillStyle = '#1e1a24'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8c27a'; c.fillRect(w * .8, 0, w * .2, h); }, { pos: [.2, .003, .02], rot: [-Math.PI / 2, 0, .5], px: 3000, order: 4 });
  }
  // ---------------------------------------------------------------- 8 THE ROAD into the sunset
  { const g = G[8], th = -.35;
    W.roadDir = new THREE.Vector3(-Math.sin(th), 0, -Math.cos(th));
    card(g, 700, 300, (c, w, h) => S.sky(c, w, h, 'sunset'), { pos: [100, 90, -420], px: 3, order: 0 });
    const sun = W.roadDir.clone().multiplyScalar(400); sun.y = 14;
    card(g, 160, 160, (c, w, h) => S.glow(c, w, h, '255,200,140', .12), { pos: sun.toArray(), px: 4, add: true, order: 1, opacity: 1 });
    card(g, 26, 26, (c, w, h) => S.disc(c, w, h, '#ffe2a8'), { pos: [sun.x, sun.y, sun.z + 1], px: 12, order: 1 });
    card(g, 900, 50, (c, w, h) => S.hills(c, w, h, '#6a3e62', 2), { pos: [100, 6, -330], px: 3, order: 2 });
    card(g, 500, 26, (c, w, h) => S.hills(c, w, h, '#4a2e4c', 5), { pos: [60, 2, -170], px: 4, order: 3 });
    const rc = W.roadDir.clone().multiplyScalar(220);
    card(g, 60, 500, S.road, { pos: [rc.x, 0, rc.z], rot: [-Math.PI / 2, 0, th], px: 6, order: 4 });
    W.walker = person(g, { order: 6, height: 1.75, ...HERO, rimDir: [1, -.2], rimW: .07, rim: '#ffcf8a' });
  }
  // ---------------------------------------------------------------- 9 THE COURTHOUSE
  { const g = G[9];
    card(g, 200, 120, (c, w, h) => S.sky(c, w, h, 'day'), { pos: [0, 40, -80], px: 6, order: 0 });
    card(g, 20, 16, S.courthouse, { pos: [0, 8, -12], px: 70, order: 2 });
    card(g, 60, 40, (c, w, h) => S.ground(c, w, h, '#8a8296', '#6a6278'), { pos: [0, 0, 8], rot: [-Math.PI / 2, 0, 0], px: 10, order: 1 });
  }
  // ---------------------------------------------------------------- 10 THE COURTROOM
  { const g = G[10];
    card(g, 12, 7, S.courtWall, { pos: [0, 3.5, -5], px: 100, order: 1 });
    card(g, 12, 10, (c, w, h) => S.ground(c, w, h, '#4a3640', '#3a2a34'), { pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], px: 50, order: 0 });
    W.evid = card(g, 1.5, .95, null, { pos: [-3.3, 2.0, -4.9], px: 600, order: 2 });
    W.judge = person(g, { order: 3, height: 1.8, ...suit('#24212e', '#141219'), rimDir: [1, -.3], px: 300 }); W.judge.at(-.1, .8, -3.7);
    card(g, 4.4, 1.7, S.bench, { pos: [0, .85, -3.2], px: 200, order: 4 });
    W.block = card(g, .2, .1, S.block, { pos: [.95, 1.75, -3.1], px: 2000, order: 5 });
    W.gavelPiv = new THREE.Group(); W.gavelPiv.position.set(1.3, 1.86, -3.08); g.add(W.gavelPiv);
    W.gavel = card(W.gavelPiv, .5, .2, (c, w, h) => { S.gavel(c, w, h); c.fillStyle = '#08070b'; c.beginPath(); c.ellipse(w * .92, h * .5, w * .08, h * .3, 0, 0, 7); c.fill(); }, { pos: [-.23, 0, 0], px: 2000, order: 6 });
    W.hero10 = person(g, { order: 6, height: 1.75, ...HERO, rimDir: [1, -.3], px: 360 }); W.hero10.at(-3.2, 0, -1.4);
    card(g, 1.8, .8, (c, w, h) => S.table(c, w, h), { pos: [-2.6, .4, -1.0], px: 200, order: 7 });
    W.lawyer = person(g, { order: 6, height: 1.78, ...suit('#7a2e3e', '#561f2c'), rimDir: [-1, -.3], px: 360 }); W.lawyer.at(3.0, 0, -1.4, true);
    card(g, 1.8, .8, (c, w, h) => S.table(c, w, h), { pos: [2.6, .4, -1.0], px: 200, order: 7 });
  }
  // ---------------------------------------------------------------- 11 THE BEACH: the hammock
  { const g = G[11];
    card(g, 320, 150, (c, w, h) => S.sky(c, w, h, 'sunset'), { pos: [0, 50, -200], px: 4, order: 0 });
    card(g, 90, 90, (c, w, h) => S.glow(c, w, h, '255,200,140', .12), { pos: [0, 9, -195], px: 4, add: true, order: 1 });
    card(g, 16, 16, (c, w, h) => S.disc(c, w, h, '#ffe2a8'), { pos: [0, 8, -196], px: 16, order: 1 });
    card(g, 400, 200, S.sea, { pos: [0, 0, -100], rot: [-Math.PI / 2, 0, 0], px: 4, order: 2 });
    card(g, 40, 14, S.sand, { pos: [0, .02, 4.5], rot: [-Math.PI / 2, 0, 0], px: 30, order: 3 });
    card(g, 3, 6, (c, w, h) => S.palm(c, w, h), { pos: [-1.95, 3, -.6], px: 120, order: 4 });
    card(g, 3, 6, (c, w, h) => S.palm(c, w, h, true), { pos: [1.95, 3, -.6], px: 120, order: 4 });
    W.hamPiv = new THREE.Group(); W.hamPiv.position.set(0, 2.5, -.45); g.add(W.hamPiv);
    W.relax = person(W.hamPiv, { order: 5, height: 1.75, ...HERO, rimDir: [0, -1], rim: '#ffcf8a', px: 300 });
    W.relax.mesh.rotation.z = Math.PI / 2 + .06; W.relax.at(.72, -.6, -.01);
    card(W.hamPiv, 3.2, 1.0, S.hammock, { pos: [0, -.5, .02], px: 300, order: 6 });
  }

  // ---------------------------------------------------------------- cameras (world coordinates; P(set, x, y, z))
  W.path = new CamPath([
    { t: 0, pos: P(0, 2.15, 2.75, 3.0), look: P(0, 2.15, 2.75, -3), fov: 50, push: 1.2 },
    { t: 1.9, move: 'cut', pos: P(0, 2.3, 1.262, -1.33), look: P(0, 2.3, 1.252, -1.6), fov: 48, push: 1.6 },
    { t: 5.4, move: 'cut', pos: P(1, -.45, .55, 2.6), look: P(1, -.45, .45, 0), fov: 40, push: 1.0 },
    { t: 7.5, move: 'cut', pos: P(1, -.4, .55, 2.7), look: P(1, -.35, .45, 0), fov: 41, push: 0 },
    { t: 10.0, move: 'glide', dur: 2.3, pos: P(1, 5.6, 48, 150), look: P(1, 5.6, 48, 0), fov: 40, push: .8 },
    { t: 10.1, move: 'cut', pos: P(0, 2.6, 1.34, -1.6), look: P(0, 2.05, 1.26, -2.84), fov: 36, push: 1.6 },
    { t: 11.6, move: 'cut', pos: P(2, 0, 6, 30), look: P(2, 0, 14, -100), fov: 50, push: .8, drift: [.6, .1, 0] },
    { t: 13.9, move: 'cut', pos: P(3, 1.0, 2.2, 13), look: P(3, .3, 6.2, -10), fov: 54, push: 1.0 },
    { t: 16.6, move: 'cut', pos: P(3, -3.9, 1.3, -.6), look: P(3, -4.2, 1.2, -5), fov: 44, push: 0, drift: [.3, 0, 0] },
    { t: 18.4, move: 'cut', pos: P(4, .3, 1.6, 2.4), look: P(4, .3, 1.6, -2), fov: 46, push: 1.2 },
    { t: 20.6, move: 'cut', pos: P(4, .72, .97, -1.58), look: P(4, .47, .84, -1.9), fov: 38, push: 1.5 },
    { t: 22.3, move: 'cut', pos: null, look: null, fov: 34, push: 1.4 },
    { t: 24.5, move: 'cut', pos: P(5, 0, 1.6, 4.6), look: P(5, 0, 1.35, -2), fov: 46, push: 1.0 },
    { t: 27.5, move: 'cut', pos: P(5, -1.5, 1.0, 3.2), look: P(5, .3, 2.0, -3.5), fov: 54, push: 0, drift: [.08, 0, 0] },
    { t: 31.1, move: 'cut', pos: P(5, .3, 1.62, .1), look: P(5, .95, 1.48, -1.6), fov: 32, push: 1.4 },
    { t: 34.3, move: 'cut', pos: P(5, .1, 1.4, 2.8), look: P(5, -.7, 1.25, -2), fov: 40, push: 1.2 },
    { t: 37.2, move: 'cut', pos: P(6, 0, 1.29, .4), look: P(6, 0, 1.29, 0), fov: 52, push: 1.0 },
    { t: 41.0, move: 'cut', pos: P(7, 0, .6, .42), look: P(7, 0, 0, -.04), fov: 40, push: 1.6 },
    { t: 44.6, move: 'cut', pos: null, look: null, fov: 40, push: 0 },
    { t: 46.7, move: 'cut', pos: P(9, 0, 1.4, 11), look: P(9, 0, 8.8, -12), fov: 58, push: 1.0 },
    { t: 50.4, move: 'cut', pos: P(10, 0, 1.9, 3.6), look: P(10, 0, 2.5, -4), fov: 52, push: 1.2 },
    { t: 52.7, move: 'cut', pos: P(10, 1.15, 2.05, -1.45), look: P(10, 1.05, 1.95, -3.1), fov: 34, push: .8 },
    { t: 55.5, move: 'cut', pos: P(10, -1.0, 1.5, 2.8), look: P(10, -3.0, 1.6, -3.5), fov: 44, push: 1.2 },
    { t: 58.1, move: 'cut', pos: P(10, 1.9, 1.5, 1.8), look: P(10, 3.0, 1.45, -1.3), fov: 42, push: 1.0 },
    { t: 59.7, move: 'cut', pos: P(10, .6, 2.1, -1.6), look: P(10, 1.0, 1.95, -3.1), fov: 34, push: .8 },
    { t: 61.6, move: 'cut', pos: P(11, 0, 2.0, 5.6), look: P(11, 0, 2.1, -1), fov: 46, push: -1.2, drift: [0, .04, .3] },
  ], { fps: FPS });
  // the HR screen close-up looks straight at the screen; the road shot looks along the road
  const ek = W.path.k[11]; ek.pos = W.payC.clone().addScaledVector(W.payN, .62).add(new THREE.Vector3(off(4), .0, 0)).toArray(); ek.look = W.payC.clone().add(new THREE.Vector3(off(4), 0, 0)).toArray();
  const rk = W.path.k[18], d = W.roadDir; rk.pos = [off(8) - d.x * 9 - 1.2, 1.5, -d.z * 9]; rk.look = [off(8) + d.x * 60, 2.4, d.z * 60];
  W.path.kick(52.8, .5).kick(60.3, .5);

  // sound cues (sili-maas/ses.py reads them)
  CUES.push({ t: .5, s: 'buzz' }, { t: 1.1, s: 'buzz' }, { t: 1.9, s: 'cut' }, { t: 2.4, s: 'count', d: 1.6 }, { t: 4.05, s: 'cash' }, { t: 5.4, s: 'whoosh' },
    { t: 7.7, s: 'rise' }, { t: 8.48, s: 'hit' }, { t: 10.1, s: 'cut' }, { t: 11.6, s: 'whoosh2' }, { t: 12.3, s: 'boom' }, { t: 13.9, s: 'cut' }, { t: 16.6, s: 'cut' },
    { t: 18.4, s: 'cut' }, { t: 18.8, s: 'typing' }, { t: 21.3, s: 'key' }, { t: 22.3, s: 'cut' }, { t: 22.6, s: 'count', d: 1.2 }, { t: 23.5, s: 'error' }, { t: 24.1, s: 'error' },
    { t: 24.5, s: 'door' }, { t: 27.5, s: 'cut' }, { t: 31.1, s: 'cut' }, { t: 34.3, s: 'whoosh2' }, { t: 34.9, s: 'ring' }, { t: 36.2, s: 'ring' },
    { t: 37.2, s: 'cut' }, ...[0, .35, .7, 1.0, 1.3, 1.6, 1.9, 2.15, 2.4, 2.65, 2.9, 3.1, 3.3].map((x, i) => ({ t: 37.5 + x, s: 'ding', g: .55 + .03 * i })),
    { t: 41.0, s: 'cut' }, { t: 41.4, s: 'paper' }, { t: 43.45, s: 'sting' }, { t: 44.6, s: 'wind' }, { t: 46.7, s: 'whoosh' }, { t: 47.0, s: 'stamp' },
    { t: 48.4, s: 'flip' }, { t: 48.9, s: 'flip' }, { t: 49.4, s: 'flip' }, { t: 50.4, s: 'cut' }, { t: 52.7, s: 'cut' }, { t: 52.82, s: 'gavel' }, { t: 55.5, s: 'cut' },
    { t: 58.1, s: 'cut' }, { t: 58.3, s: 'chair' }, { t: 59.7, s: 'cut' }, { t: 60.3, s: 'gavel' }, { t: 60.45, s: 'stamp' }, { t: 61.6, s: 'whoosh2' }, { t: 64.3, s: 'shimmer' });
  CUES.push(...barCues(TIGHT));
  ctx.W = W;
}
const vgrad2 = (c, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2a3a'); gr.addColorStop(1, '#5a3a3a'); return gr; };

// per shot: the point the lens is focused on (set coordinates), blur size, range, grade
const LOOK = {
  yatak: { at: [1.8, .9, -2.84], coc: 8, range: 3 }, telefon: { at: [2.3, 1.25, -1.6], coc: 18, range: .25, nearK: 2 },
  maas: { coc: 0 }, kule: { coc: 0 }, yuz: { at: [1.95, 1.35, -2.84], coc: 16, range: .9 },
  sehir: { at: [0, 10, -120], coc: 4, range: 80 }, sirket: { at: [0, 5, -9], coc: 6, range: 10 }, depo: { at: [-4.3, 1.2, -5], coc: 10, range: 2.5 },
  ik: { at: [0, 1.2, -1.9], coc: 10, range: 2.5 }, tus: { at: [.47, .81, -1.9], coc: 18, range: .18 }, ekran: { coc: 6, range: .5 },
  mudur: { at: [0, 1.3, -1.8], coc: 9, range: 3 }, banka: { at: [-.9, 1.6, -2], coc: 7, range: 4 }, kahraman: { at: [.95, 1.5, -1.6], coc: 16, range: 1 },
  ertesi: { at: [-1.0, 1.3, -2], coc: 12, range: 2 }, sessiz: { at: [0, 1.25, 0], coc: 16, range: .25 }, zarf: { at: [0, 0, 0], coc: 10, range: .3 },
  ufuk: { coc: 6, range: 30 }, dava: { at: [0, 6, -12], coc: 4, range: 20 }, mahkeme: { at: [0, 2.2, -3.6], coc: 8, range: 5 },
  tokmak: { at: [1.0, 1.8, -3.1], coc: 12, range: .7 }, delil: { at: [-3.2, 1.6, -2], coc: 10, range: 2.5 }, itiraz: { at: [3.0, 1.5, -1.4], coc: 14, range: 1.5 },
  tokmak2: { at: [1.0, 1.8, -3.1], coc: 12, range: .7 }, final: { at: [0, 1.7, -.45], coc: 8, range: 4 },
};

export function frame(t, ctx) {
  const { cam } = ctx, s = shotAt(t), [, name, set] = SH[s];
  W.G.forEach((g, k) => g.visible = k === set);
  const look = { bars: BARS.rest, tight: tightAt(t, TIGHT, FPS), vignette: .55, vigSize: 1, grain: .02, bloom: .55, bloomAt: .8, sat: .88, contrast: 1, lift: [.045, .04, .06] };
  // the road and the hammock keep their camera keys; dynamic keys are filled above
  W.path.apply(cam, t);
  const L = LOOK[name] || {};
  Object.assign(look, { coc: L.coc ?? 8, range: L.range ?? 3, nearK: L.nearK ?? 2 });
  const fwd = cam.getWorldDirection(new THREE.Vector3());
  let at = L.at ? new THREE.Vector3(...P(set, ...L.at)) : null;

  // ---- 0 bedroom
  if (set === 0) {
    const lying = name !== 'yuz';
    W.lie.mesh.visible = W.duvet.visible = lying; W.sit.mesh.visible = W.duvet2.visible = W.faceGlow.visible = !lying;
    W.bigPhone.visible = W.bankScr.visible = W.bankGlow.visible = name === 'telefon';
    W.phoneFlat.visible = name === 'yatak';
    const buzz = name === 'yatak' ? Math.max(Math.exp(-Math.pow((t - .7) / .25, 2)), Math.exp(-Math.pow((t - 1.3) / .25, 2))) : 0;
    W.phoneFlat.position.x = 1.12 + Math.sin(t * 90) * .004 * buzz; W.phoneFlatGlow.material.opacity = .25 + .6 * buzz; W.phoneFlatGlow.visible = name === 'yatak';
    if (lying) {
      const reach = smoother(ramp(t, 1.05, 1.6));
      W.lie.set({ arms: [[lerp(20, 150, reach), lerp(-10, 10, reach)], [10, -5]], legs: [[2, 0], [-2, 0]], head: lerp(0, 18, reach) }, { look: lerp(.1, .55, reach), expr: t < .9 ? 'tired' : 'neutral', blink: t < .8 ? 1 : blinkAt(t, 2) });
    } else {
      const base = { sit: 1, lean: -6, legs: [[0, 88], [3, 86]], head: -6 }, J = joints(base);
      const hand = [J.sh[0] + .62, J.sh[1] + .12];
      W.sit.held = { kind: 'phone', rot: .2 };
      W.sit.set({ ...base, arms: [armTo(base, hand), armTo(base, [hand[0] - .05, hand[1] - .12])] }, { look: .45, expr: t > 10.5 ? 'surprised' : 'o', blink: 0 });
      W.faceGlow.material.opacity = .45 + .1 * Math.sin(t * 20);
    }
    if (name === 'telefon') {
      const k = smoother(ramp(t, 2.4, 4.0)), v = 165398851 * Math.pow(k, 1.6), pulse = Math.exp(-Math.pow((t - 4.1) / .35, 2));
      const P2 = W.bankScr.userData.paint; P2.g.setTransform(1, 0, 0, 1, 0, 0); S.screenBank(P2.g, P2.w, P2.h, v, smoother(ramp(t, 4.15, 4.6)), pulse); P2.tex.needsUpdate = true;
      W.bankGlow.material.opacity = .25 + .5 * k + .4 * pulse;
      W.bigPhone.position.y = 1.25 + Math.sin(t * 1.7) * .002; W.bankScr.position.y = 1.258 + Math.sin(t * 1.7) * .002;
    }
    Object.assign(look, { sat: .9, tint: [1.03, 1, .96] });
  }
  // ---- 1 info card
  if (set === 1) {
    const grow = smoother(ramp(t, 7.7, 9.9));
    W.tower.scale.y = Math.max(.0001, grow); W.tower.visible = t > 7.6;
    Object.assign(look, { vignette: .7, bloomAt: .7, bloom: .7, sat: .95 });
  }
  // ---- 3 company: the hero carries a box to the truck
  if (set === 3) {
    const st = W.boxHero, x = -4.7 + (t - 16.6) * .85, base = { ...walk(t * 1.6, 1), lean: 4 }, J = joints(base);
    const c = [J.sh[0] + .55, J.sh[1] - .55], pose = { ...base, arms: [armTo(base, [c[0] + .38, c[1]]), armTo(base, [c[0] - .28, c[1] + .02])] };
    st.held = { kind: 'box' }; st.at(x, 0, -5, false).set(pose, { look: .5, expr: 'smile', blink: blinkAt(t, 4) });
    W.worker.set({ arms: [[20, 30], [-10, 10]] }, { look: .4, expr: 'smile' });
    if (name === 'depo') at = st.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0));
    Object.assign(look, { sat: .85 });
  }
  // ---- 4 HR: typing, the wrong key, the payroll
  if (set === 4) {
    const st = W.clerk, base = { sit: 1, lean: 8, legs: [[0, 0], [6, -4]], head: -4 };
    st.mesh.visible = name !== 'tus';                       // in the key close-up the finger is his
    const tap = Math.sin(t * 22) * .03, k1 = toU(st, .28, .83 + tap), k2 = toU(st, .42, .83 - tap);
    st.set({ ...base, arms: [armTo(base, k2), armTo(base, k1)] }, { look: .6, expr: 'neutral', blink: blinkAt(t, 5) });
    const press = name === 'tus' ? smoother(ramp(t, 20.7, 21.3)) - smoother(ramp(t, 21.55, 21.9)) : 0, hit = name === 'tus' ? smoother(ramp(t, 21.25, 21.35)) : 0;
    W.finger.visible = name === 'tus'; W.finger.position.y = .806 + .05 + .07 * (1 - press) - .003 * hit;
    const kb = W.kb.userData.paint; kb.g.setTransform(1, 0, 0, 1, 0, 0); S.keyboard(kb.g, kb.w, kb.h, name === 'tus' ? 9 : -1, hit); kb.tex.needsUpdate = true;
    W.keyGlow.material.opacity = name === 'tus' ? .8 * hit : 0;
    const blink = (Math.sin(t * 14) > 0) ? 1 : 0, kk = name === 'ekran' ? smoother(ramp(t, 22.6, 23.8)) : name === 'tus' || name === 'ik' ? 0 : 1, err = name === 'ekran' ? ramp(t, 23.4, 23.6) : 0;
    const pr = W.payroll.userData.paint; pr.g.setTransform(1, 0, 0, 1, 0, 0); S.screenPayroll(pr.g, pr.w, pr.h, kk, err, blink); pr.tex.needsUpdate = true;
    if (name === 'ekran') at = W.payC.clone().add(new THREE.Vector3(off(4), 0, 0));
  }
  // ---- 5 manager's office
  if (set === 5) {
    const B = W.boss, H = W.hero5;
    H.mesh.visible = name !== 'ertesi';
    if (name === 'mudur') {
      const wk = ramp(t, 24.5, 25.6), x = lerp(2.4, 1.0, smoother(wk));
      const show = smoother(ramp(t, 25.8, 26.2)), base = wk < 1 ? walk(t * 1.7, 1) : { legs: [[4, 0], [-4, 0]] };
      const J = joints(base); H.held = { kind: 'phone', out: true, rot: -.1 };
      H.at(x, 0, -1.55, true).set({ ...base, arms: [armTo(base, [J.sh[0] + lerp(.3, .85, show), J.sh[1] + lerp(-.6, .05, show)]), [-8, -6]] }, { look: .5, expr: 'neutral', blink: blinkAt(t, 6) });
      B.held = null; B.set({ sit: 1, lean: 4, legs: [[0, 0], [6, -4]], arms: [[60, 40], [50, 50]] }, { look: .5, expr: t > 26.0 ? 'surprised' : 'smile', blink: blinkAt(t, 7) });
    } else if (name === 'banka') {
      const up = smoother(ramp(t, 27.7, 28.1)), pt = smoother(ramp(t, 28.6, 29.0)), x = lerp(-1.0, -.8, up);
      const base = { sit: 1 - up, lean: lerp(4, -2, up), legs: [[0, 0], [6, -4]] };
      B.at(x, 0, -2.0).set({ ...base, arms: [[lerp(60, 135, pt), lerp(40, 8, pt)], [lerp(50, 10, up), lerp(50, -6, up)]] }, { look: lerp(.5, .7, pt), expr: 'smile', blink: blinkAt(t, 7) });
      H.held = null; H.at(1.0, 0, -1.55, true).set({ legs: [[4, 0], [-4, 0]], arms: [[10, 8], [-8, -6]], head: 4 * pt }, { look: lerp(.5, .2, pt), expr: 'neutral', blink: blinkAt(t, 6) });
    } else if (name === 'kahraman') {
      const nod = Math.max(0, Math.sin((t - 31.3) * 9)) * (t > 31.3 && t < 32.0 ? 1 : 0) + Math.max(0, Math.sin((t - 33.4) * 9)) * (t > 33.4 && t < 33.75 ? 1 : 0);
      const talk = (t > 31.33 && t < 31.75) || (t > 32.35 && t < 34.0) ? Math.sin(t * 36) > -.1 : false;
      H.held = null; H.at(1.0, 0, -1.55, true).set({ legs: [[4, 0], [-4, 0]], arms: [[12, 10], [-6, -4]], head: -14 * nod, lean: -2 }, { look: .45, expr: talk ? 'o' : 'grin', blink: blinkAt(t, 6) });
      B.at(-.8, 0, -2.0).set({ legs: [[4, 0], [-4, 0]], arms: [[20, 20], [10, 8]], lean: -2 }, { look: .5, expr: 'smile' });
    } else {
      const base = { sit: 1, lean: 6, legs: [[0, 0], [6, -4]], head: -6 }, J = joints(base);
      B.held = { kind: 'phone', rot: -.5 }; B.at(-1.0, 0, -2.0).set({ ...base, arms: [armTo(base, [J.head[0] + .18, J.head[1] - .05]), [50, 50]] }, { look: .55, expr: 'neutral', blink: blinkAt(t, 7) });
    }
    if (name === 'ertesi') Object.assign(look, { tint: [.94, .96, 1.04], sat: .8 });
  }
  // ---- 6 the manager's phone
  if (set === 6) { const P2 = W.callScr.userData.paint; P2.g.setTransform(1, 0, 0, 1, 0, 0); S.screenCalls(P2.g, P2.w, P2.h, 37.5, t); P2.tex.needsUpdate = true; Object.assign(look, { sat: .85 }); }
  // ---- 7 the letter slides out of the envelope
  if (set === 7) { W.letter.position.z = lerp(.06, -.09, smoother(ramp(t, 41.5, 42.8))); Object.assign(look, { tint: [1.0, .97, .94], bloomAt: .95, bloom: .4, sat: .85 }); }
  // ---- 8 the road: he walks into the sunset and is gone
  if (set === 8) {
    const d = W.roadDir, k = (t - 44.6), p = d.clone().multiplyScalar(5 + k * 1.5);
    W.walker.at(p.x + .2, 0, p.z, false).set(walk(t * 1.5, 1), { look: .6, expr: 'neutral' });
    W.walker.mesh.material.opacity = 1 - smoother(ramp(t, 45.7, 46.5)); W.walker.mesh.material.color.setScalar(.35);
    at = W.walker.mesh.position.clone().add(new THREE.Vector3(0, 1, 0));
    Object.assign(look, { sat: .95, bloomAt: .7, bloom: .8, tint: [1.04, .98, .96] });
  }
  // ---- 10 the court
  if (set === 10) {
    const pt = name === 'mahkeme' ? 0 : 0;
    W.judge.set({ arms: [[40 + pt, 60], [20, 30]], legs: [[4, 0], [-4, 0]] }, { look: .15, expr: 'neutral', blink: blinkAt(t, 8) });
    const slamAt = name === 'tokmak2' ? 60.3 : 52.82;
    const up = name === 'tokmak' || name === 'tokmak2' ? (t < slamAt - .1 ? smoother(ramp(t, slamAt - .9, slamAt - .3)) : 1 - smoother(ramp(t, slamAt - .1, slamAt))) : 0;
    W.gavelPiv.rotation.z = -1.0 * up + (t > slamAt && t < slamAt + .25 ? -.12 * Math.exp(-(t - slamAt) * 18) : 0);
    const ev = W.evid.userData.paint; ev.g.setTransform(1, 0, 0, 1, 0, 0); S.screenEvidence(ev.g, ev.w, ev.h, Math.sin(t * 12) > 0 ? 1 : 0); ev.tex.needsUpdate = true;
    W.hero10.set({ sit: 1, lean: 4, legs: [[0, 0], [6, -4]], arms: [[60, 30], [50, 40]] }, { look: name === 'delil' ? -.2 : .5, expr: name === 'delil' || name === 'tokmak2' ? 'grin' : 'smile', blink: blinkAt(t, 9) });
    if (name === 'itiraz') { const k = smoother(ramp(t, 58.2, 58.6)); W.lawyer.set({ sit: 1 - k, lean: lerp(6, -4, k), legs: [[0, 0], [6, -4]], arms: [[lerp(60, 160, k), lerp(30, -10, k)], [40, 30]] }, { look: .5, expr: k > .5 ? 'o' : 'neutral', blink: 0 }); }
    else W.lawyer.set({ sit: 1, lean: name === 'delil' ? 16 : 6, legs: [[0, 0], [6, -4]], arms: [[60, 30], [40, 40]], head: name === 'delil' ? -20 : 0 }, { look: .5, expr: name === 'delil' ? 'tired' : 'neutral', blink: blinkAt(t, 10) });
    Object.assign(look, { tint: [1.02, .99, .97] });
  }
  // ---- 11 the hammock
  if (set === 11) {
    W.hamPiv.rotation.z = .045 * Math.sin(t * 1.3);
    W.relax.set({ arms: [[170, -150], [165, -140]], legs: [[6, 0], [-2, 4]], head: 10 }, { look: .2, expr: 'happy' });
    look.fade = ramp(t, 67.9, 68.5);
    Object.assign(look, { sat: .95, bloom: .75, bloomAt: .72, tint: [1.05, .98, .95] });
  }

  if (at) { const dd = Math.max(.05, at.clone().sub(cam.position).dot(fwd)); look.focus = dd; } else look.focus = 10;
  if (name === 'ufuk' || name === 'sehir') look.focus = look.focus || 30;
  W.cam = cam;
  return look;
}

// ------------------------------------------------------------------ 2D overlay: big words, year cards, captions (1080 x 1920 units)
const glowText = (g, s, x, y, size, col = '#ffb45a', blur = 26, weight = 900, a = 1, spacing = 0) => {
  g.save(); g.globalAlpha = a; g.font = `${weight} ${size}px Inter`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.letterSpacing = `${spacing}px`;
  g.shadowColor = col; g.shadowBlur = blur; g.fillStyle = col; g.lineJoin = 'round'; g.lineWidth = size * .05; g.strokeStyle = col;
  g.strokeText(s, x, y); g.fillText(s, x, y); g.shadowBlur = 0; g.fillStyle = mix(col, '#ffffff', .3); g.fillText(s, x, y); g.restore();
};
const pop = (t, t0, d = .25) => { const k = clamp01((t - t0) / d); return k <= 0 ? 0 : 1 + .25 * Math.sin(k * Math.PI) * (1 - k) + 0 * k; };
const stamp = (g, s, x, y, size, t, t0, col = '#e0453a', rot = -.12) => {
  const k = ramp(t, t0, t0 + .12); if (k <= 0) return;
  const sc = 1 + 1.2 * (1 - smoother(k));
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = Math.min(1, k * 2);
  g.font = `900 ${size}px Inter`; const w = g.measureText(s).width + size * .6;
  g.strokeStyle = col; g.lineWidth = size * .08; g.strokeRect(-w / 2, -size * .78, w, size * 1.02);
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(s, 0, size * .1);
  g.restore();
};
const proj = (cam, v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * FW, (1 - p.y) / 2 * FH]; };

export function overlay(g, t, ctx, look) {
  const s = shotAt(t), [, name] = SH[s], cam = ctx.cam, kT = look?.tight ?? 0;
  const C = c => tightColor(c, kT);
  if (name === 'maas' || (name === 'kule' && t < 8.3)) {
    const a = ramp(t, 5.7, 6.1) * (1 - ramp(t, 7.9, 8.2)), [x, y] = proj(cam, new THREE.Vector3(off(1) - .3, .3, 0));
    if (a > 0) { glowText(g, 'MAAŞ', x, y - 150, 44, '#e9d9b0', 10, 800, a, 6); glowText(g, '500.000 $', x, y - 70, 74, '#ffb45a', 22, 900, a); }
  }
  if (name === 'kule') {
    const k = pop(t, 8.48);
    if (k > 0) { const a2 = ramp(t, 8.6, 8.9); g.save(); g.globalAlpha = .55 * a2; g.fillStyle = '#070a18'; g.beginPath(); g.roundRect(390, 360, 300, 76, 38); g.fill(); g.restore();
      glowText(g, 'MAAŞIN', 540, 418, 50, '#f6e7cf', 10, 800, a2, 8);
      g.save(); g.translate(540, 640); g.scale(k, k); glowText(g, '330x', 0, 0, 260, '#ffb45a', 44); g.restore(); }
  }
  if (name === 'sehir') {
    const a = smoother(ramp(t, 11.75, 12.4)) * (1 - ramp(t, 13.6, 13.9)), sp = 1 - smoother(ramp(t, 11.75, 12.8));
    if (a > 0) { glowText(g, 'ŞİLİ', 540, 520, 64, '#f6e7cf', 14, 800, a, 14 + 16 * sp); glowText(g, '2022', 540, 720, 210, '#ffb04f', 40, 900, a, 6 + 14 * sp);
      g.save(); g.globalAlpha = a * .8; g.fillStyle = '#f6e7cf'; g.fillRect(540 - 260 * a, 560, 520 * a, 3); g.restore(); }
  }
  if (name === 'sessiz') {
    const day = t < 38.3 ? 1 : t < 39.4 ? 2 : 3, k = pop(t, [37.3, 38.3, 39.4][day - 1], .2);
    if (k > 0) { g.save(); g.translate(540, 250); g.scale(k, k); glowText(g, `${day} GÜN`, 0, 0, 130, '#ffb45a', 30); g.restore(); }
  }
  if (name === 'dava') {
    stamp(g, 'DAVA', 540, 520, 120, t, 47.0);
    const k = smoother(ramp(t, 48.4, 49.9)), yr = 2022 + Math.min(3, Math.floor(k * 3.999));
    if (t > 48.3) glowText(g, String(yr), 540, 820, 190, yr === 2025 ? '#ffb04f' : '#e9d9b0', 34, 900, ramp(t, 48.3, 48.5));
  }
  if (name === 'mahkeme') { const a = smoother(ramp(t, 50.6, 51.2)); if (a > 0) glowText(g, '2025', 540, 330, 150, '#ffb04f', 36, 900, a, 8); }
  if (name === 'tokmak') { const k = pop(t, 52.82, .3); if (k > 0) { g.save(); g.translate(540, 560); g.scale(k, k); glowText(g, 'BERAAT', 0, 0, 180, '#ffd08a', 46); g.restore(); } }
  if (name === 'itiraz') { const k = pop(t, 58.45, .2); if (k > 0) { g.save(); g.translate(540, 470); g.scale(k, k); glowText(g, 'İTİRAZ!', 0, 0, 130, '#ff8a6a', 30); g.restore(); } }
  if (name === 'tokmak2') stamp(g, 'RED', 540, 560, 190, t, 60.42);
  if (name === 'final') {
    const k = pop(t, 64.32, .35), a = 1 - ramp(t, 67.6, 68.2);
    if (k > 0) { g.save(); g.globalAlpha = a; g.translate(540, 560); g.scale(k, k); glowText(g, '27,5 YIL', 0, 0, 190, '#ffb04f', 44); g.restore();
      glowText(g, 'ERKEN EMEKLİLİK', 540, 650, 46, '#f6e7cf', 12, 800, ramp(t, 66.0, 66.5) * a, 8); }
  }
  captions(g, t, kT);
}

// captions: medium Inter SemiBold, cream with a thin dark outline; the word being said turns a little orange
function captions(g, t, kT) {
  const L = W.cap; let i = -1;
  for (let j = 0; j < L.length; j++) if (L[j].t0 <= t + .02) i = j;
  if (i < 0) return;
  const c = L[i], next = L[i + 1], end = Math.min(next ? next.t0 : 1e9, c.t1 + .7);
  if (t > end) return;
  const a = Math.min(1, (t - c.t0 + .02) / .08) * Math.min(1, (end - t) / .1);
  const hero = c.kim === 'kahraman', words = c.text.split(' ');
  g.save(); g.font = '600 56px Inter'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.globalAlpha = a;
  const sp = g.measureText(' ').width, ws = words.map(w => g.measureText(w).width);
  const q = hero ? ['“', '”'] : ['', ''], qw = hero ? g.measureText('“').width : 0;
  let x = 540 - (ws.reduce((p, v) => p + v, 0) + sp * (words.length - 1) + 2 * qw) / 2; const y = 1365;
  const base = hero ? '#ffc98a' : '#f6efe4', hi = hero ? '#ffb45a' : '#ffcf96';
  const draw = (s, col) => { g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = 'rgba(12,10,20,.85)'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10; g.strokeText(s, x, y); g.shadowBlur = 0; g.fillStyle = tightColor(col, kT); g.fillText(s, x, y); };
  if (hero) { draw(q[0], base); x += qw; }
  const n = c.words.length, m = words.length;            // shown words and spoken words differ ("27,5" = two spoken words)
  words.forEach((w, k) => { const a0 = c.words[Math.floor(k * n / m)], a1 = c.words[Math.max(Math.floor(k * n / m), Math.floor((k + 1) * n / m) - 1)], on = t >= a0[0] - .03 && t < a1[1] + .05; draw(w, on ? hi : base); x += ws[k] + sp; });
  if (hero) { x -= sp; draw(q[1], base); }
  g.restore();
}
