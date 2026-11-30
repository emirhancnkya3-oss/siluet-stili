// Kamp : "Ormanda mahsur kaldılar". A 65-second vertical (9:16) silhouette film, 1080 x 1920, 24 fps.
// One narrator (ElevenLabs, one take), split into lines by engine/audio/split_voice.py; the take plays 0.6 s late so the
// first frame can be a silent cold open (lightning, the tent shaking).
// Sets: the camp (tent, fire, car, rock, the clearing), the forest road, the forest seen from above, the deep forest
// (the warning), and the info card stage (rule cards and phone screens).
import * as THREE from 'three';
import { card, lerp, clamp01, smoother, ramp, rng, mix } from '/engine/src/layer.js';
import { Stick, walk, joints, armTo, mouthOf } from '/engine/src/stick.js';
import { CamPath } from '/engine/src/camera.js';
import { BARS, tightAt, barCues, tightColor } from '/engine/src/bars.js';
import * as P from './paint.js';
import * as U from './ui.js';

export const NAME = 'kamp'; export const FPS = 24; export const DUR = 65;
export const SIZE = [1080, 1920];
const OFF = .6;                     // the take starts 0.6 s into the film
const LJ = await (await fetch(new URL('./voice/satirlar.json', import.meta.url))).json();
export const LINES = LJ.map(L => [L.id, +(L.start + OFF).toFixed(3)]);

const SH = [[0, 'simsek'], [.7, 'varis'], [4.3, 'firtina'], [6.1, 'sabah'], [8.0, 'sebeke'], [9.9, 'araba'], [11.1, 'yol1'], [14.4, 'yol2'],
  [15.6, 'mahsur'], [18.2, 'hata'], [20.6, 'panik'], [22.8, 'durdu'], [24.4, 'dusundu'], [26.9, 'kural1'], [29.0, 'birlikte'], [31.2, 'kural2'],
  [34.0, 'tepe'], [36.5, 'mesajgider'], [39.2, 'kural3'], [42.0, 'kural4'], [43.6, 'branda'], [46.0, 'duduk'], [50.3, 'heli'], [54.0, 'bulundu'],
  [57.0, 'flashback'], [60.6, 'final']];
const SET = { simsek: 'A', varis: 'A', firtina: 'A', sabah: 'A', araba: 'A', durdu: 'A', dusundu: 'A', birlikte: 'A', tepe: 'A', branda: 'A', duduk: 'A', heli: 'A', bulundu: 'A',
  yol1: 'B', yol2: 'B2', mahsur: 'D', hata: 'E', panik: 'E', sebeke: 'C', kural1: 'C', kural2: 'C', mesajgider: 'C', kural3: 'C', kural4: 'C', flashback: 'C', final: 'C' };
const MODE = { simsek: 'storm', varis: 'dusk', firtina: 'storm', sabah: 'fog', araba: 'fog', durdu: 'fog', dusundu: 'fog', birlikte: 'night', tepe: 'fog', branda: 'fog', duduk: 'fog',
  heli: 'dawn', bulundu: 'dawn', yol1: 'fog', yol2: 'fog', mahsur: 'fog', hata: 'deep', panik: 'deep' };
// tight bars: Ahmet stops and thinks (his "power" in this film), from the cut to the first rule card
const TIGHT = [[22.8, 26.9]];
const RULE = { kural1: 1, kural2: 2, kural3: 3, kural4: 4 };
export const CUES = [];
const shotAt = t => { let i = 0; while (i + 1 < SH.length && SH[i + 1][0] <= t) i++; return i; };
const W = {};
const TINT = { dusk: '#b498a8', night: '#56638f', storm: '#4f5a86', fog: '#a3acb8', dawn: '#d6aea4', deep: '#47527a' };
const CTINT = { dusk: '#f0dcd8', night: '#aab4d8', storm: '#9aa4cc', fog: '#d6dbe2', dawn: '#ffe2d6', deep: '#8c96bc' };
const FOG = { dusk: .14, night: .1, storm: .1, fog: .5, dawn: .32, deep: .4 };
const tintGroup = (grp, col) => { const c = new THREE.Color(col); grp.traverse(o => { if (o.isMesh && !o.userData.keep && !o.userData.person && o.material.color) o.material.color.copy(c); }); };

// what a character holds or wears, drawn inside his own card: S[name] = { phone, bag, whistle, screen }
const S = { ahmet: {}, es: {}, cocuk: {} };
const extraFor = name => (g, J, tx, ty, px, sil, when) => {
  const s = S[name];
  if (s.bag && when === 'back') {
    const n = J.neck, h = J.hip, x = (n[0] + h[0]) / 2 - .42, y = (n[1] + h[1]) / 2 + .05;
    g.fillStyle = sil ? '#000' : '#5b6b3c'; g.beginPath(); g.roundRect(tx(x) - .26 * px, ty(y) - .48 * px, .52 * px, .95 * px, .14 * px); g.fill();
    if (!sil) { g.fillStyle = '#44522c'; g.fillRect(tx(x) - .26 * px, ty(y) - .05 * px, .52 * px, .08 * px); g.strokeStyle = '#0b0b0b'; g.lineWidth = .05 * px; g.beginPath(); g.roundRect(tx(x) - .26 * px, ty(y) - .48 * px, .52 * px, .95 * px, .14 * px); g.stroke(); }
  }
  if (when !== 'front') return;
  const hand = J.arms[0][2], el = J.arms[0][1];
  if (s.phone) {
    const a = Math.atan2(hand[0] - el[0], hand[1] - el[1]);
    g.save(); g.translate(tx(hand[0]), ty(hand[1])); g.rotate(a * .3);
    g.fillStyle = sil ? '#000' : '#0a0b10'; g.beginPath(); g.roundRect(-.13 * px, -.42 * px, .26 * px, .46 * px, .05 * px); g.fill();
    if (!sil) { g.fillStyle = s.screen || '#9fc2ff'; g.beginPath(); g.roundRect(-.1 * px, -.39 * px, .2 * px, .4 * px, .03 * px); g.fill(); }
    g.restore();
  }
  if (s.whistle) {
    g.save(); g.translate(tx(hand[0] + .12), ty(hand[1] + .08));
    g.fillStyle = sil ? '#000' : '#ff7a1a'; g.beginPath(); g.roundRect(-.05 * px, -.07 * px, .26 * px, .14 * px, .05 * px); g.fill(); g.beginPath(); g.arc(.2 * px, .02 * px, .1 * px, 0, 7); g.fill();
    g.restore();
  }
};

export async function setup(ctx) {
  const { scene } = ctx;
  await document.fonts.load(`900 62px ${P.FONT}`); await document.fonts.load(`700 40px ${P.FONT}`);
  W.sorted = [];
  const sorted = m => { W.sorted.push(m); return m; };

  // ================================================================ A: the camp (origin)
  const A = new THREE.Group(); scene.add(A); W.A = A;
  W.sky = {};
  for (const m of ['dusk', 'night', 'storm', 'fog', 'dawn']) { W.sky[m] = card(A, 300, 170, (g, w, h) => P.sky(g, w, h, m), { pos: [0, 55, -160], px: 5, order: 0 }); W.sky[m].userData.keep = true; }
  W.sun = card(A, 30, 30, (g, w, h) => P.glow(g, w, h, '255,214,170', .18), { pos: [-14, 14, -150], px: 10, add: true, order: 1 }); W.sun.userData.keep = true;
  W.layers = [
    card(A, 260, 36, (g, w, h) => P.pines(g, w, h, { seed: 2, col: '#6f8692', n: 160, minH: .35, maxH: 1 }), { pos: [0, 17, -110], px: 8, order: 2 }),
    card(A, 150, 26, (g, w, h) => P.pines(g, w, h, { seed: 5, col: '#4f6a70', n: 90, minH: .45, maxH: 1 }), { pos: [0, 12.6, -60], px: 12, order: 4 }),
    card(A, 90, 19, (g, w, h) => P.pines(g, w, h, { seed: 8, col: '#34494c', n: 46, minH: .5, maxH: 1 }), { pos: [0, 9.3, -32], px: 18, order: 6 }),
  ];
  W.fogs = [[0, 6, -85, 260, 22], [0, 4, -45, 160, 14], [0, 2.4, -22, 100, 8], [0, 1.2, -13, 60, 4]].map(([x, y, z, w, h], i) =>
    { const m = card(A, w, h, (g, ww, hh) => P.fog(g, ww, hh, '214,222,232', i + 3), { pos: [x, y, z], px: 6, order: 3 + i * 2, noDepth: true }); m.userData.keep = true; m.userData.x0 = x; if (i >= 2) sorted(m); return m; });
  W.ground = card(A, 70, 70, (g, w, h) => P.ground(g, w, h, { col: '#56665a', dirt: [.5, .43, .09] }), { pos: [0, 0, -5], rot: [-Math.PI / 2, 0, 0], px: 26, order: 1 });
  const R = rng(21);
  for (const [x, z, hh] of [[-7.5, -13, 13], [7.2, -14, 14], [-3.6, -17, 12], [2.4, -19.5, 13], [10.5, -9.5, 12], [-10.5, -8, 12], [-13, -16, 14], [13, -18, 13], [5.5, -24, 14], [-6.5, -25, 13], [-17, -5, 13], [17, -6, 12]]) {
    const m = card(A, hh * .52, hh, (g, w, h) => P.pine(g, w, h, mix('#2c4344', '#3a5450', R()), Math.floor(R() * 99)), { pos: [x, hh / 2, z], px: 34 }); sorted(m);
  }
  // near the lens: two dark trunks at the sides (blurred foreground), placed by shot in frame()
  // the tent on a pivot at its base, so it can sway
  W.tentPiv = new THREE.Group(); W.tentPiv.position.set(-1.6, 0, -5); A.add(W.tentPiv);
  W.tent = card(W.tentPiv, 2.9, 1.75, (g, w, h) => P.tent(g, w, h, 0), { pos: [0, .875, 0], px: 260 }); sorted(W.tent); W.tentLit = -1;
  W.tentGlow = card(A, 4, 4, (g, w, h) => P.glow(g, w, h, '255,190,110', .1), { pos: [-1.6, .8, -4.95], px: 40, add: true }); W.tentGlow.userData.keep = true; sorted(W.tentGlow);
  W.lantern = card(A, .16, .24, (g, w, h) => P.lantern(g, w, h), { pos: [-.55, 1.05, -4.6], px: 600 }); sorted(W.lantern);
  W.lanternG = card(A, 2.2, 2.2, (g, w, h) => P.glow(g, w, h, '255,210,140', .08), { pos: [-.55, 1.05, -4.58], px: 50, add: true }); W.lanternG.userData.keep = true; sorted(W.lanternG);
  W.lanternPole = card(A, .05, 1.1, (g, w, h) => { g.fillStyle = '#2a221c'; g.fillRect(0, 0, w, h); }, { pos: [-.55, .55, -4.62], px: 200 }); sorted(W.lanternPole);
  // fire
  const FX = .7, FZ = -3.6;
  W.logs = card(A, .95, .38, (g, w, h) => P.logs(g, w, h), { pos: [FX, .17, FZ], px: 500 }); sorted(W.logs);
  W.flame = card(A, .8, 1.0, null, { pos: [FX, .55, FZ + .01], px: 360, noDepth: true }); sorted(W.flame); W.flame.userData.keep = true;
  W.smoke = card(A, 1.6, 2.8, null, { pos: [FX, 1.6, FZ - .02], px: 120, noDepth: true }); sorted(W.smoke); W.smoke.userData.keep = true;
  W.fireG = card(A, 5, 5, (g, w, h) => P.glow(g, w, h, '255,150,60', .1), { pos: [FX, .6, FZ + .02], px: 50, add: true }); W.fireG.userData.keep = true; sorted(W.fireG);
  W.firePool = card(A, 7, 7, (g, w, h) => P.glow(g, w, h, '255,140,60', .05), { pos: [FX, .02, FZ], rot: [-Math.PI / 2, 0, 0], px: 30, add: true, order: 2 }); W.firePool.userData.keep = true;
  W.sparks = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3)),
    new THREE.PointsMaterial({ color: '#ffb060', size: .035, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  W.sparks.userData.keep = true; W.sparks.renderOrder = 900; A.add(W.sparks);
  // car, rock, log seat, tarp
  W.car = card(A, 4.3, 1.65, null, { pos: [-5.8, .82, -9.5], px: 180 }); sorted(W.car);
  W.carG = card(A, 3, 3, (g, w, h) => P.glow(g, w, h, '255,236,190', .06), { pos: [-3.65, .78, -9.45], px: 40, add: true }); W.carG.userData.keep = true; sorted(W.carG);
  W.rock = card(A, 3.3, 1.5, (g, w, h) => P.rock(g, w, h), { pos: [4.6, .75, -8.5], px: 160 }); sorted(W.rock);
  W.log = card(A, 2.7, .42, (g, w, h) => P.log(g, w, h), { pos: [.75, .21, -5.0], px: 300 }); sorted(W.log);
  W.tarp = card(A, 2.6, 1.9, null, { pos: [2.4, .02, -5.8], rot: [-Math.PI / 2, 0, 0], px: 220, order: 2 });
  // helicopter and its search light
  W.heli = card(A, 10, 5.2, null, { pos: [20, 13, -26], px: 120 }); W.heli.userData.keep = true; sorted(W.heli);
  W.beamPiv = new THREE.Group(); A.add(W.beamPiv);
  W.beam = card(W.beamPiv, 7, 24, (g, w, h) => P.beam(g, w, h), { pos: [0, -12, 0], px: 20, add: true, noDepth: true, order: 950 }); W.beam.userData.keep = true;
  W.spot = card(A, 4.5, 4.5, (g, w, h) => P.glow(g, w, h, '230,238,255', .25), { pos: [2.4, .03, -5.6], rot: [-Math.PI / 2, 0, 0], px: 40, add: true, order: 3 }); W.spot.userData.keep = true;
  // people
  W.ahmet = new Stick(A, { height: 1.78, hood: '#d9783a', hoodDark: '#97501f', rim: '#ffc98e', px: 420, extra: extraFor('ahmet') });
  W.es = new Stick(A, { height: 1.64, hood: '#9b3d55', hoodDark: '#682436', hat: 'beanie', hatColor: '#d8c39a', rim: '#ffc98e', px: 260, extra: extraFor('es') });
  W.cocuk = new Stick(A, { height: 1.08, hood: '#e6bf3e', hoodDark: '#a4821f', rim: '#ffc98e', px: 260, strings: false, extra: extraFor('cocuk') });
  for (const k of ['ahmet', 'es', 'cocuk']) { W[k].mesh.userData.person = true; sorted(W[k].mesh); }

  // ================================================================ B, B2: the forest road (x = 1000, 1100)
  const road = (x0, seed, variant) => {
    const G = new THREE.Group(); G.position.set(x0, 0, 0); scene.add(G);
    const sk = card(G, 220, 120, (g, w, h) => P.sky(g, w, h, 'fog'), { pos: [0, 40, -130], px: 5, order: 0 }); sk.userData.keep = true;
    card(G, 200, 30, (g, w, h) => P.pines(g, w, h, { seed: seed + 1, col: '#6f8692', n: 120 }), { pos: [0, 14, -95], px: 8, order: 2 });
    card(G, 120, 70, (g, w, h) => P.road(g, w, h), { pos: [0, 0, -35], rot: [-Math.PI / 2, 0, 0], px: 16, order: 1 });
    const Rr = rng(seed);
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, z = -3 - i * 3.2 - Rr() * 2, x = side * (4.2 + Rr() * 4), hh = 11 + Rr() * 4;
      sorted(card(G, hh * .5, hh, (g, w, h) => P.pine(g, w, h, mix('#2c4344', '#3a5450', Rr()), seed + i), { pos: [x, hh / 2, z], px: 30 })); }
    const fogs = [[0, 3, -60, 140, 14], [0, 1.6, -30, 90, 7], [0, 1, -16, 50, 4]].map(([x, y, z, w, h], i) => { const m = card(G, w, h, (g, ww, hh) => P.fog(g, ww, hh, '214,222,232', seed + i), { pos: [x, y, z], px: 8, order: 3, noDepth: true }); m.userData.keep = true; m.userData.x0 = x; return m; });
    const trees = variant === 1 ? [[-.4, -15.5, 7.5, 1.5, 3], [.6, -17.2, 8.5, 1.7, 4]] : [[0, -13, 9, 1.9, 6]];
    for (const [x, z, w, h, s] of trees) sorted(card(G, w, h, (g, ww, hh) => P.fallen(g, ww, hh, s), { pos: [x, h * .42, z], px: 110 }));
    for (const [x, z, w, h] of trees) { const lg = card(G, w * .9, h * 2.2, (g, ww, hh) => P.glow(g, ww, hh, '255,232,180', .2), { pos: [x, h * .5, z + .3], px: 30, add: true }); lg.userData.keep = true; lg.material.opacity = .45; sorted(lg); }
    const car = card(G, 1.95, 1.5, null, { pos: [0, .75, -4], px: 300 }); sorted(car);
    const beams = card(G, 5, 12, (g, w, h) => P.headBeam(g, w, h), { pos: [0, .03, -10.6], rot: [-Math.PI / 2, 0, 0], px: 40, add: true, order: 2 }); beams.userData.keep = true;
    const tail = card(G, 2.6, 1.2, (g, w, h) => P.glow(g, w, h, '255,60,40', .08), { pos: [0, .75, -3.9], px: 60, add: true }); tail.userData.keep = true; sorted(tail);
    return { G, car, beams, tail, fogs, brake: -1 };
  };
  W.B = road(1000, 40, 1); W.B2 = road(1100, 70, 2);

  // ================================================================ D: the forest from above (x = 4000)
  const D = new THREE.Group(); D.position.set(4000, 0, 0); scene.add(D); W.D = D;
  // a square of forest 360 m across, seen from above: crowns everywhere, one small clearing with the tent, car and fire
  card(D, 360, 360, (g, w, h) => {
    g.fillStyle = '#16251f'; g.fillRect(0, 0, w, h); const Rd = rng(4), m = w / 360;      // m = px per metre
    g.strokeStyle = '#5a5040'; g.lineWidth = 4 * m; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .5 + 3 * m, h * .5 + 4 * m); g.bezierCurveTo(w * .6, h * .6, w * .4, h * .78, w * .55, h); g.moveTo(w * .5 - 3 * m, h * .5); g.bezierCurveTo(w * .35, h * .48, w * .25, h * .4, 0, h * .42); g.stroke();
    const cl = 5 * m;
    for (let i = 0; i < 26000; i++) { const x = Rd() * w, y = Rd() * h, dx = x - w * .5, dy = y - h * .5, r = (1.3 + Rd() * 1.5) * m; if (dx * dx + dy * dy < (cl + r * .3) ** 2) continue;
      g.fillStyle = mix('#0f1f1a', '#3f6a55', Rd() ** 1.5); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .5, 0, 7); g.fill(); }
    g.fillStyle = '#5f6e58'; g.beginPath(); g.arc(w * .5, h * .5, cl, 0, 7); g.fill();
    g.fillStyle = '#3e7a74'; g.beginPath(); g.moveTo(w * .5 - 2.5 * m, h * .5 - 2 * m); g.lineTo(w * .5 + .4 * m, h * .5 - 2 * m); g.lineTo(w * .5 - 1 * m, h * .5 + .5 * m); g.fill();
    g.fillStyle = '#3b4652'; g.fillRect(w * .5 + 1.5 * m, h * .5 + 2 * m, 4.2 * m, 1.8 * m);
    g.fillStyle = '#ff7a1a'; g.beginPath(); g.arc(w * .5 - .5 * m, h * .5 + 1 * m, .5 * m, 0, 7); g.fill();
    for (const [x, y, a] of [[.6, .6, .5], [.31, .455, -.3]]) { g.save(); g.translate(w * x, h * y); g.rotate(a); g.fillStyle = '#4b3524'; g.fillRect(-7 * m, -m, 14 * m, 2 * m); g.restore(); }
  }, { pos: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], px: 9, order: 1 });
  W.Dfog = [[8, -10, 200], [20, 12, 260], [34, 4, 320]].map(([y, x, s], i) => { const m = card(D, s, s, (g, w, h) => P.fog(g, w, h, '214,222,232', 30 + i), { pos: [x, y, 0], rot: [-Math.PI / 2, 0, 0], px: 6, order: 5 + i, noDepth: true }); m.userData.keep = true; m.userData.x0 = x; return m; });
  W.Dlight = card(D, 3, 3, (g, w, h) => P.glow(g, w, h, '255,190,110', .1), { pos: [.1, .2, -.1], rot: [-Math.PI / 2, 0, 0], px: 30, add: true, order: 4 }); W.Dlight.userData.keep = true;

  // ================================================================ E: the deep forest, the warning (x = 3000)
  const E = new THREE.Group(); E.position.set(3000, 0, 0); scene.add(E); W.E = E;
  const esk = card(E, 200, 110, (g, w, h) => P.sky(g, w, h, 'night'), { pos: [0, 30, -120], px: 5, order: 0 }); esk.userData.keep = true;
  card(E, 120, 60, (g, w, h) => P.ground(g, w, h, { col: '#3c4a46', seed: 12 }), { pos: [0, 0, -25], rot: [-Math.PI / 2, 0, 0], px: 16, order: 1 });
  W.Elayers = [[-70, 70, 30, '#3d4f5e', 60], [-42, 50, 22, '#2d3d48', 40], [-26, 36, 16, '#22303a', 28], [-14, 24, 12, '#18232b', 18], [-6, 14, 9, '#0f171d', 8]].map(([z, w, h, col, n], i) => {
    const m = card(E, w, h, (g, ww, hh) => P.trunks(g, ww, hh, { seed: 50 + i, col, n }), { pos: [0, h / 2, z], px: 24, order: 2 + i * 2 });
    if (i < 4) { const f = card(E, w * 1.3, h * .35, (g, ww, hh) => P.fog(g, ww, hh, '190,200,225', 60 + i), { pos: [0, h * .14, z + 1.5], px: 6, order: 3 + i * 2, noDepth: true }); f.userData.keep = true; f.userData.fog = true; f.material.opacity = .09; }
    return m; });
  W.runner = new Stick(E, { height: 1.75, hood: '#8a909a', hoodDark: '#5a5f68', rim: '#c8d4ff', px: 200, order: 6 });

  // ================================================================ C: the card stage (x = 2000)
  const C = new THREE.Group(); C.position.set(2000, 0, 0); scene.add(C); W.C = C;
  W.cardBg = card(C, 34, 60, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, w * .9); gr.addColorStop(0, '#2a3664'); gr.addColorStop(.5, '#141b3a'); gr.addColorStop(1, '#060917'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { pos: [0, 0, -16], px: 30, order: 0 });
  W.lines = card(C, 40, 66, null, { pos: [0, 0, -15], px: 24, order: 1, noDepth: true });
  W.rule = card(C, 4.8, 4.8, null, { pos: [0, 2.55, -4], px: 300, order: 5, noDepth: true }); W.rule.userData.keep = true;
  W.phones = [-1.75, 0, 1.75].map((x, i) => { const m = card(C, i === 1 ? 1.9 : 1.55, i === 1 ? 3.8 : 3.1, null, { pos: [x, 2.0, i === 1 ? -3.3 : -4], px: i === 1 ? 420 : 360, order: i === 1 ? 6 : 5 }); m.userData.keep = true; return m; });
  W.phone = card(C, 2.6, 5.1, null, { pos: [0, 1.75, -4], px: 380, order: 6 }); W.phone.userData.keep = true;
  W.phoneGlow = card(C, 7, 9, (g, w, h) => P.glow(g, w, h, '120,150,255', .1), { pos: [0, 1.75, -4.2], px: 20, add: true, order: 4 }); W.phoneGlow.userData.keep = true;

  // ================================================================ cameras
  const a = (x, y, z) => [x, y, z], b = (x, y, z) => [x + 1000, y, z], b2 = (x, y, z) => [x + 1100, y, z], c = (x, y, z) => [x + 2000, y, z], e = (x, y, z) => [x + 3000, y, z], d = (x, y, z) => [x + 4000, y, z];
  W.path = new CamPath([
    { t: 0, pos: a(.4, 1.0, 1.2), look: a(-1.5, 1.0, -5), fov: 50, push: 1.5 },
    { t: .7, move: 'cut', pos: a(.9, 1.3, 2.4), look: a(-1.1, 1.15, -4.4), fov: 50, push: 1.3, drift: [-.06, 0, 0] },
    { t: 4.3, move: 'cut', pos: a(-1.0, 1.2, -.6), look: a(-1.6, .95, -5), fov: 54, push: 1.2 },
    { t: 6.1, move: 'cut', pos: a(.1, 1.2, .3), look: a(-.1, 1.15, -3.4), fov: 50, push: 0, drift: [.05, 0, 0] },
    { t: 8.0, move: 'cut', pos: c(0, 1.6, 4.5), look: c(0, 1.7, -4), fov: 50, push: 1.6 },
    { t: 9.9, move: 'cut', pos: a(-1.0, 1.25, -2.2), look: a(-5.0, 1.0, -9.5), fov: 44, push: 0, drift: [.12, 0, 0] },
    { t: 11.1, move: 'cut', pos: b(.9, 1.35, .8), look: b(0, 1.2, -15), fov: 46, push: 1.4 },
    { t: 14.4, move: 'cut', pos: b2(1.3, 2.1, -.5), look: b2(-.1, .7, -13), fov: 42, push: 1.6 },
    { t: 15.6, move: 'cut', pos: d(0, 62, 14), look: d(0, 0, -.5), fov: 50 },
    { t: 18.15, move: 'glide', dur: 2.5, pos: d(0, 140, 30), look: d(0, 0, -1), fov: 52 },
    { t: 18.2, move: 'cut', pos: e(-.4, 1.55, 3.5), look: e(.6, 1.6, -20), fov: 50, push: 1.0 },
    { t: 20.6, move: 'cut', pos: e(1.4, 1.35, -1.5), look: e(2.2, 1.6, -22), fov: 40, push: 1.8 },
    { t: 22.8, move: 'cut', pos: a(1.6, 1.45, .4), look: a(-.1, 1.3, -3.3), fov: 44, push: 1.2 },
    { t: 24.4, move: 'cut', pos: a(1.25, 1.62, -1.05), look: a(.05, 1.52, -3.25), fov: 36, push: 1.4 },
    { t: 26.9, move: 'cut', pos: c(0, .6, 6), look: c(0, .6, -4), fov: 50, push: 1.2 },
    { t: 29.0, move: 'cut', pos: a(.9, 1.45, -.6), look: a(.75, .75, -5), fov: 46, push: 1.2 },
    { t: 31.2, move: 'cut', pos: c(0, .6, 6), look: c(0, .6, -4), fov: 50, push: 1.2 },
    { t: 34.0, move: 'cut', pos: a(2.7, .7, -3.6), look: a(4.4, 2.2, -8.5), fov: 48, push: 1.2 },
    { t: 36.5, move: 'cut', pos: c(0, .6, 6), look: c(0, .6, -4), fov: 50, push: 1.0 },
    { t: 39.2, move: 'cut', pos: c(0, .6, 6), look: c(0, .6, -4), fov: 50, push: 1.2 },
    { t: 42.0, move: 'cut', pos: c(0, .6, 6), look: c(0, .6, -4), fov: 50, push: 1.4 },
    { t: 43.6, move: 'cut', pos: a(2.4, 4.6, -.8), look: a(2.4, 0, -5.7), fov: 52, push: 1.0 },
    { t: 46.0, move: 'cut', pos: a(1.3, 1.0, -1.6), look: a(2.95, .8, -4.5), fov: 42, push: 1.2 },
    { t: 50.3, move: 'cut', pos: a(1.4, .8, 3.0), look: a(1.6, 5.2, -12), fov: 60, push: .8 },
    { t: 54.0, move: 'cut', pos: a(4.9, 1.1, .6), look: a(2.7, 3.6, -5.6), fov: 60, push: 1.2 },
    { t: 57.0, move: 'cut', pos: c(0, .6, 6), look: c(0, .6, -4), fov: 50, push: 1.0 },
    { t: 60.6, move: 'cut', pos: c(0, .6, 6), look: c(0, .6, -4), fov: 50 },
    { t: 64.2, move: 'glide', dur: 3.3, pos: c(.45, 2.15, 1.2), look: c(.45, 2.15, -4), fov: 46 },
  ], { fps: FPS });
  W.path.kick(.12, 1.2).kick(4.45, 1).kick(21.9, .8);

  // ================================================================ captions
  buildCaptions();

  // ================================================================ sound cues (engine/audio/mix.py + muzik.py read these)
  const cuts = SH.map(s => s[0]).filter(x => x > .5);
  for (const x of cuts) if (![.7, 4.3, 26.9, 31.2, 39.2, 42.0, 8.0, 36.5, 57.0, 60.6, 22.8].includes(x)) CUES.push({ t: x, s: 'cut' });
  CUES.push({ t: .1, s: 'thunder', g: 1 }, { t: .7, s: 'flashcut' }, { t: 4.4, s: 'thunder', g: .8 }, { t: 5.35, s: 'thunder', g: .45 },
    { t: 8.0, s: 'blip' }, { t: 8.35, s: 'error' }, { t: 10.15, s: 'door' }, { t: 10.4, s: 'engine' }, { t: 12.7, s: 'brake' }, { t: 14.4, s: 'brake' },
    { t: 21.9, s: 'stamp' }, { t: 26.9, s: 'card' }, { t: 31.2, s: 'card' }, { t: 39.2, s: 'card' }, { t: 42.0, s: 'card' },
    { t: 32.7, s: 'off' }, { t: 36.5, s: 'blip' }, { t: 36.9, s: 'error' }, { t: 38.05, s: 'sent' },
    { t: 47.5, s: 'whistle' }, { t: 48.1, s: 'whistle' }, { t: 48.7, s: 'whistle' }, { t: 57.0, s: 'flashcut' }, { t: 61.15, s: 'sent' });
  for (let i = 0; i < 14; i++) CUES.push({ t: 57.9 + i * .17, s: 'key' });
  CUES.push(...barCues(TIGHT));
  ctx.W = W;
}

// ------------------------------------------------------------------ captions: chunks of at most two rows, the spoken word lit
const CAP = { font: `900 60px ${P.FONT}`, maxW: 930, row: 74, y: 1335, chunks: [] };
function buildCaptions() {
  const g = document.createElement('canvas').getContext('2d'); g.font = CAP.font; const sp = g.measureText(' ').width;
  LJ.forEach((L, li) => {
    const words = L.words.map(w => ({ w: w.w, s: w.s + OFF, e: w.e + OFF, wd: g.measureText(w.w).width }));
    const wid = ws => ws.reduce((s2, w) => s2 + w.wd, 0) + sp * Math.max(0, ws.length - 1);
    const rowsOf = ws => { if (wid(ws) <= CAP.maxW) return [ws];
      let best = null; for (let i = 1; i < ws.length; i++) { const a2 = ws.slice(0, i), b2 = ws.slice(i), m = Math.max(wid(a2), wid(b2)); if (!best || m < best[0]) best = [m, [a2, b2]]; }
      return best[0] <= CAP.maxW ? best[1] : [ws, [], []]; };
    // as few chunks as fit (two rows each), then the words shared out evenly by width, so no word is left alone
    let n = 1; while (true) { const tot = words.reduce((s2, w) => s2 + w.wd + sp, 0), per = tot / n; let ok = true, acc = 0, cur = [], out = [];
      for (const w of words) { if (cur.length && acc + w.wd > per * 1.02 && out.length < n - 1) { out.push(cur); cur = []; acc = 0; } cur.push(w); acc += w.wd + sp; }
      out.push(cur); if (out.every(c => rowsOf(c).length <= 2)) { for (const c of out) CAP.chunks.push({ words: c, rows: rowsOf(c), line: li }); break; } n++; }
  });
  // when each chunk shows: from its first word (the first chunk of a line a beat early) to the next chunk, or the line's end
  CAP.chunks.forEach((c, i) => {
    const n = CAP.chunks[i + 1], L = LJ[c.line];
    c.t0 = c.words[0].s - .08;
    c.t1 = n && n.line === c.line ? n.words[0].s - .08 : Math.min(L.speech[1] + OFF + .3, n ? n.words[0].s - .1 : 1e9);
  });
  CAP.sp = sp;
}
function drawCaptions(g, t, k) {
  const c = CAP.chunks.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const pop = smoother(ramp(t, c.t0, c.t0 + .12)), sc = .94 + .06 * pop;
  g.save(); g.globalAlpha = pop; g.font = CAP.font; g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const y0 = CAP.y - (c.rows.length - 1) * CAP.row / 2;
  g.translate(540, CAP.y); g.scale(sc, sc); g.translate(-540, -CAP.y);
  const cream = tightColor('#fbf1de', k), hot = tightColor('#ffb04a', k);
  c.rows.forEach((row, ri) => {
    const wsum = row.reduce((s, w) => s + w.wd, 0) + CAP.sp * (row.length - 1); let x = 540 - wsum / 2; const y = y0 + ri * CAP.row;
    for (const w of row) {
      const idx = c.words.indexOf(w), nx = c.words[idx + 1], on = t >= w.s - .03 && t < (nx ? nx.s - .03 : w.e + .25);
      g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 16; g.strokeStyle = 'rgba(8,10,20,.92)'; g.lineWidth = 11; g.strokeText(w.w, x, y);
      g.shadowBlur = 0; g.fillStyle = on ? hot : cream; g.fillText(w.w, x, y);
      x += w.wd + CAP.sp;
    }
  });
  g.restore();
}

// ------------------------------------------------------------------ frame
const blinkAt = (t, seed) => { const p = 2.6 + (seed % 3) * .7, x = (t + seed * .37) % p; return x < .12 ? 1 - Math.abs(x - .06) / .06 : 0; };
const STORM_FLASH = [.12, .45, 4.45, 4.62, 5.35];
const flashAt = t => STORM_FLASH.reduce((m, x) => Math.max(m, t >= x ? Math.exp(-(t - x) / .07) * (x < 1 ? .9 : .8) : 0), 0);
const WHISTLES = [47.5, 48.1, 48.7];
const tmp = new THREE.Vector3();

export function frame(t, ctx) {
  CAM = ctx.cam;
  const { cam } = ctx, si = shotAt(t), name = SH[si][1], set = SET[name], mode = MODE[name];
  W.A.visible = set === 'A'; W.B.G.visible = set === 'B'; W.B2.G.visible = set === 'B2'; W.C.visible = set === 'C'; W.D.visible = set === 'D'; W.E.visible = set === 'E';
  const look = { bars: BARS.rest, tight: tightAt(t, TIGHT, FPS), vignette: .55, vigSize: 1.05, grain: .022, bloom: .6, bloomAt: .78, sat: .88, contrast: 1, lift: [.04, .04, .058] };
  const cs = W.path.apply(cam, t);
  const fwd = cam.getWorldDirection(new THREE.Vector3());
  const focusOn = (p, coc, range, nearK = 2) => { const dd = Math.max(.5, tmp.set(...p).sub(cam.position).dot(fwd)); Object.assign(look, { focus: dd, coc, range, nearK }); };

  if (set === 'A') frameCamp(t, name, mode, look, focusOn);
  if (set === 'B' || set === 'B2') {
    const R = set === 'B' ? W.B : W.B2, G = R.G;
    tintGroup(G, TINT.fog);
    let z = -6.5, brake = 1;
    if (set === 'B') { const k = smoother(ramp(t, 11.1, 12.75)); z = lerp(-2.5, -9.5, k); brake = t > 12.65 ? 1 : 0; }
    R.car.position.z = z; R.tail.position.z = z + .1; R.beams.position.z = z - 6.4;
    if (R.brake !== brake) { R.brake = brake; R.car.userData.paint.redraw = R.car.userData.paint.redraw; const p = R.car.userData.paint; p.g.clearRect(0, 0, p.w, p.h); P.carRear(p.g, p.w, p.h, { brake }); p.tex.needsUpdate = true; }
    R.tail.material.opacity = .35 + .55 * brake; R.beams.material.opacity = set === 'B2' ? .5 : .85;
    for (const f of R.fogs) f.position.x = f.userData.x0 + Math.sin(t * .15 + f.position.z) * 2;
    R.car.material.color.set('#c6ccd6');
    focusOn([G.position.x, 1, z - 6], 9, 7, 1.6);
    Object.assign(look, { sat: .8, lift: [.05, .052, .064] });
  }
  if (set === 'D') {
    tintGroup(W.D, '#e2ebe4'); for (const [i, f] of W.Dfog.entries()) { f.position.x = f.userData.x0 + Math.sin(t * .2 + i) * 4 + (t - 15.6) * (i + 1) * .4; f.material.opacity = .09; }
    W.Dlight.material.opacity = .9 + .1 * Math.sin(t * 7);
    focusOn([4000, 0, 0], 2, 60, 1); Object.assign(look, { sat: 1.0, vignette: .62, contrast: 1.08, lift: [.03, .035, .04] });
  }
  if (set === 'E') {
    tintGroup(W.E, TINT.deep);
    // the runner: from near the camera, running away into the trees, getting lost in the fog
    const k = ramp(t, 18.2, 22.9), x = lerp(-.3, 2.6, k), z = lerp(-1.5, -27, Math.pow(k, .8));
    W.runner.at(x, 0, z, false).set({ ...walk(t * 2.6, 1.25), lean: 14 }, { look: .6, expr: 'surprised' });
    W.runner.mesh.material.color.set(CTINT.deep);
    W.runner.mesh.material.opacity = 1 - smoother(ramp(t, 21.6, 22.6)) * .85;
    W.runner.mesh.renderOrder = z > -6 ? 13 : z > -14 ? 9 : z > -26 ? 7 : 5;
    for (const m of W.E.children) if (m.userData.fog) m.position.x = Math.sin(t * .2 + m.position.z) * 3;
    focusOn([x + 3000, 1, z], 10, 8, 1.5); Object.assign(look, { sat: .75, vignette: .75, lift: [.035, .038, .06], tint: [.92, .96, 1.08] });
    if (name === 'panik') look.flash = .25 * Math.exp(-Math.max(0, t - 21.9) / .06) * (t >= 21.9 ? 1 : 0);
  }
  if (set === 'C') frameCards(t, name, look);
  // painter's order: everything that stands up is drawn far to near (transparent cards sort by renderOrder first)
  for (const m of W.sorted) { const wp = m.getWorldPosition(tmp); m.renderOrder = 100 + Math.round(4000 - wp.distanceTo(cam.position) * 40); }
  W.fireG.renderOrder = W.flame.renderOrder + 1;
  return look;
}

function frameCamp(t, name, mode, look, focusOn) {
  for (const m of Object.keys(W.sky)) W.sky[m].visible = m === mode;
  const flash = mode === 'storm' ? flashAt(t) : 0;
  tintGroup(W.A, new THREE.Color(TINT[mode]).lerp(new THREE.Color('#dfe6ff'), flash * .6));
  W.sky[mode].material.color.setScalar(1 + flash * 1.8);
  W.sun.visible = mode === 'dawn' || mode === 'dusk'; W.sun.material.opacity = mode === 'dawn' ? .9 : .55;
  W.sun.position.set(mode === 'dawn' ? 16 : -14, mode === 'dawn' ? 8 + (t - 50.3) * .4 : 12, -150);
  for (const [i, f] of W.fogs.entries()) { f.position.x = f.userData.x0 + Math.sin(t * .12 + i) * 3 + t * .25; f.material.opacity = FOG[mode]; f.material.color.set(mode === 'dawn' ? '#ffd8c8' : mode === 'fog' ? '#e8edf2' : '#7c86aa'); }
  const ct = CTINT[mode]; for (const k of ['ahmet', 'es', 'cocuk']) W[k].mesh.material.color.set(ct);

  // fire: burning at dusk and the evening, out (smoking) after the storm, small again for the rescue morning
  const fire = mode === 'dusk' || mode === 'night' ? 1 : mode === 'dawn' ? .45 : 0, smoking = mode === 'storm' || mode === 'fog';
  { const p = W.flame.userData.paint; p.g.setTransform(1, 0, 0, 1, 0, 0); p.g.clearRect(0, 0, p.w, p.h); P.flame(p.g, p.w, p.h, t, fire); p.tex.needsUpdate = true; }
  { const p = W.smoke.userData.paint; p.g.setTransform(1, 0, 0, 1, 0, 0); p.g.clearRect(0, 0, p.w, p.h); if (smoking || fire) P.smoke(p.g, p.w, p.h, t); p.tex.needsUpdate = true; }
  W.smoke.material.opacity = smoking ? .9 : .4;
  W.flame.material.color.setScalar(1.25);
  const flick = .85 + .15 * Math.sin(t * 13) * Math.sin(t * 7.3);
  W.fireG.material.opacity = fire * .8 * flick; W.firePool.material.opacity = fire * .75 * flick;
  W.sparks.visible = fire > 0;
  if (fire > 0) { const p = W.sparks.geometry.attributes.position.array, R = rng(3); for (let i = 0; i < 40; i++) { const ph = (t * (.4 + R() * .5) + R()) % 1; p[i * 3] = .7 + Math.sin(i + t * 2) * .25 * ph + (R() - .5) * .3; p[i * 3 + 1] = .3 + ph * 2.2; p[i * 3 + 2] = -3.6 + (R() - .5) * .3; } W.sparks.geometry.attributes.position.needsUpdate = true; W.sparks.material.opacity = fire * .9; }
  // tent: sways in the storm; lit from inside at night
  const sway = mode === 'storm' ? Math.sin(t * 11) * .045 + Math.sin(t * 23) * .02 + flashAt(t) * .05 : mode === 'dawn' ? 0 : Math.sin(t * 1.3) * .004;
  W.tentPiv.rotation.z = sway; W.tent.scale.x = 1 + sway * .6;
  const lit = mode === 'storm' ? 1 : 0; if (lit !== W.tentLit) { W.tentLit = lit; const p = W.tent.userData.paint; p.g.clearRect(0, 0, p.w, p.h); P.tent(p.g, p.w, p.h, lit); p.tex.needsUpdate = true; }
  W.tentGlow.material.opacity = lit * (.55 + .1 * Math.sin(t * 20));
  W.lanternG.material.opacity = mode === 'night' || mode === 'dusk' ? .7 : mode === 'dawn' ? .3 : 0;
  // car: lights on and pulling away in 'araba'
  const carLights = name === 'araba' ? ramp(t, 10.35, 10.45) : 0, open = name === 'araba' ? 1 - smoother(ramp(t, 9.95, 10.15)) : 0;
  { const p = W.car.userData.paint, key = `${carLights.toFixed(2)}_${open.toFixed(2)}`; if (W.carKey !== key) { W.carKey = key; p.g.clearRect(0, 0, p.w, p.h); P.carSide(p.g, p.w, p.h, { lights: carLights, open }); p.tex.needsUpdate = true; } }
  const cx = -5.8 + (name === 'araba' ? 3 * Math.pow(Math.max(0, t - 10.65), 2) : 0);
  W.car.position.x = cx; W.carG.position.x = cx + 2.15; W.carG.material.opacity = carLights * .8;
  W.car.visible = !['heli', 'bulundu'].includes(name) || true;
  // tarp
  const tarpOn = ['branda', 'duduk', 'heli', 'bulundu'].includes(name);
  W.tarp.visible = tarpOn;
  if (tarpOn) {
    const k = name === 'branda' ? smoother(ramp(t, 43.9, 45.0)) : 1, wave = name === 'bulundu' ? 1 : 0;
    W.tarp.scale.x = .12 + .88 * k; W.tarp.position.x = 2.4 - 1.3 * (1 - W.tarp.scale.x);
    const p = W.tarp.userData.paint; p.g.setTransform(1, 0, 0, 1, 0, 0); p.g.clearRect(0, 0, p.w, p.h); P.tarp(p.g, p.w, p.h, t, wave); p.tex.needsUpdate = true;
    W.tarp.material.color.set(mode === 'dawn' ? '#ffe0cc' : '#f4f0ea');
  }
  // helicopter
  const heliOn = name === 'heli' || name === 'bulundu';
  W.heli.visible = heliOn; W.beamPiv.visible = heliOn; W.spot.visible = name === 'bulundu';
  if (heliOn) {
    let hx, hy, hz, ang;
    if (name === 'heli') { const k = smoother(ramp(t, 50.3, 53.8)); hx = lerp(9, 2.5, k); hy = 9.5 + Math.sin(t * 1.5) * .3; hz = -17; ang = .5 * Math.sin(t * .9) - .15; }
    else { const k = smoother(ramp(t, 54, 56.5)); hx = lerp(5.5, 3.6, k); hy = lerp(10, 8.2, k) + Math.sin(t * 1.4) * .2; hz = -12; ang = Math.atan2(hx - 2.4, hy) * 1; }
    W.heli.position.set(hx, hy, hz); W.heli.material.color.set(mode === 'dawn' ? '#b8a0a8' : '#ffffff');
    const p = W.heli.userData.paint; p.g.setTransform(1, 0, 0, 1, 0, 0); p.g.clearRect(0, 0, p.w, p.h); P.heli(p.g, p.w, p.h, t); p.tex.needsUpdate = true;
    W.beamPiv.position.set(hx - .5, hy - .3, hz + .1); W.beamPiv.rotation.z = ang;
    W.beam.material.opacity = .45 + .05 * Math.sin(t * 30);
    if (name === 'bulundu') { W.beam.scale.y = Math.hypot(hx - 2.4, hy) / 24 * 1.08; W.beam.position.y = -12 * W.beam.scale.y; W.spot.material.opacity = .55 + .1 * Math.sin(t * 9); }
    else { W.beam.scale.y = 1; W.beam.position.y = -12; }
  }

  // ---------------------------------------------------------------- people
  const vis = { ahmet: true, es: true, cocuk: true };
  S.ahmet = {}; S.es = {}; S.cocuk = {};
  const A = W.ahmet, E = W.es, K = W.cocuk;
  const stand = { arms: [[8, 4], [-8, -4]], legs: [[4, 0], [-4, 0]] };
  if (name === 'simsek' || name === 'firtina' || name === 'araba') { vis.ahmet = vis.es = vis.cocuk = false; }
  else if (name === 'varis') {
    const k = ramp(t, .7, 4.3), x = lerp(-3.0, -.9, smoother(k));
    S.ahmet.bag = true; A.at(x, 0, -3.1).set({ ...walk(t * 1.45, k < .97 ? 1 : 0), lean: 6 }, { look: .5, expr: 'smile', blink: blinkAt(t, 1) });
    const hit = Math.abs(Math.sin(t * 5.5));
    E.at(.25, 0, -4.3, true).set({ lean: 32, arms: [[60 + 40 * hit, 30], [30, 20]], legs: [[14, -20], [-10, 0]], hipY: -.15, head: 10 }, { look: .3, expr: 'smile', blink: blinkAt(t, 2) });
    K.at(1.65, 0, -3.25, true).set({ lean: 8, arms: [[50, 40], [40, 30]], head: -10 }, { look: .7, expr: 'happy' });
  } else if (name === 'sabah') {
    const up = smoother(ramp(t, 6.9, 7.3)), base = { lean: -3 };
    const handA = armTo(base, lerp([.5, 2.9], [.55, 4.9], up));
    S.ahmet.phone = true; S.es.phone = true;
    A.at(-.75, 0, -3.35).set({ ...base, arms: [handA, [-10, -6]], head: 6 * up }, { look: .55, expr: 'neutral', blink: blinkAt(t, 1) });
    E.at(.55, 0, -3.55, true).set({ lean: 6, arms: [armTo({ lean: 6 }, [.48, 2.85]), [-6, -4]], head: -8 }, { look: .5, expr: 'tired', blink: blinkAt(t, 2) });
    K.at(-.05, 0, -3.05, false).set({ arms: [[20, 30], [-10, -10]], head: 12 }, { look: .2, expr: 'o' });
  } else if (name === 'durdu' || name === 'dusundu') {
    // he paces two steps, stops dead; then a hand to the chin; on "kuralları" the hand drops and his eyes open
    const k = ramp(t, 22.8, 23.35), x = lerp(-.55, -.05, smoother(k)), J0 = joints({});
    const think = smoother(ramp(t, 23.9, 24.3)) * (1 - smoother(ramp(t, 25.55, 25.85)));
    const chin = [J0.head[0] + .42, J0.head[1] - .5];
    let pose = k < 1 ? { ...walk(t * 1.6, 1 - k) } : { ...stand };
    if (think > 0) pose = { ...stand, arms: [armTo({}, chin).map((v, i) => lerp(stand.arms[0][i], v, think)), [-6, 60 * think]], head: -6 * think };
    const idea = smoother(ramp(t, 25.6, 25.8));
    A.at(x, 0, -3.25).set({ ...pose, head: (pose.head || 0) + 8 * idea }, { look: .55, expr: idea > .5 ? 'surprised' : think > .3 ? 'tired' : 'neutral', blink: idea > .5 ? 0 : blinkAt(t, 4) });
    E.at(-1.55, 0, -4.7, false).set({ arms: [[10, 6], [-14, -8]] }, { look: .5, expr: 'neutral', blink: blinkAt(t, 5) });
    K.at(-1.05, 0, -4.4, false).set({ arms: [[-30, 0], [-10, -6]], head: 14 }, { look: .45, expr: 'o' });
    if (name === 'dusundu') { vis.es = vis.cocuk = t > 99; look.lift = [.05, .045, .055]; }
  } else if (name === 'birlikte') {
    // the two on the log, the child standing between them; hands joined
    A.at(.05, 0, -4.92).set({ sit: 1, legs: [[0, 0], [6, -4]], arms: [[55, 10], [10, 20]], lean: 4 }, { look: .6, expr: 'smile', blink: blinkAt(t, 1) });
    E.at(1.5, 0, -4.92, true).set({ sit: 1, legs: [[0, 0], [6, -4]], arms: [[55, 10], [10, 20]], lean: 4 }, { look: .6, expr: 'smile', blink: blinkAt(t, 2) });
    K.at(.78, 0, -4.75, false).set({ arms: [[75, 0], [-75, 0]], head: 4 }, { look: .1, expr: 'happy' });
  } else if (name === 'tepe') {
    const up = smoother(ramp(t, 34.3, 34.9)), sweep = Math.sin(t * 1.6) * .15;
    S.ahmet.phone = true; S.ahmet.screen = '#bcd4ff';
    A.at(4.55, 1.38, -8.45, true).set({ arms: [armTo({}, [.25 + sweep, lerp(3.0, 5.05, up)]), [-10, -6]], head: 14 * up, lean: -2 }, { look: .45, expr: 'neutral', blink: blinkAt(t, 1) });
    E.at(.3, 0, -4.8, false).set({ arms: [[10, 6], [-10, -6]] }, { look: .7, expr: 'neutral' });
    K.at(.9, 0, -4.6, false).set({}, { look: .7, expr: 'neutral' });
  } else if (name === 'branda') {
    const k = smoother(ramp(t, 43.9, 45.0));
    A.at(lerp(2.2, 1.05, k), 0, -5.55, false).set({ lean: 38 - 20 * k, legs: [[18, -30], [-12, 0]], hipY: -.18, arms: [[75, 20], [60, 25]] }, { look: .4, expr: 'neutral' });
    E.at(3.75, 0, -5.55, true).set({ lean: 30, legs: [[18, -30], [-12, 0]], hipY: -.18, arms: [[70, 20], [55, 25]] }, { look: .4, expr: 'neutral' });
    K.at(4.6, 0, -4.4, true).set({ arms: [[20, 20], [-10, -10]] }, { look: .5, expr: 'o' });
  } else if (name === 'duduk') {
    const blow = WHISTLES.reduce((m, x) => Math.max(m, t > x - .05 && t < x + .38 ? 1 : 0), 0);
    S.cocuk.whistle = true;
    const J0 = joints({ lean: -4 }), mouth = mouthOf(J0, .6);
    K.at(3.05, 0, -4.35, true).set({ lean: -4 - 4 * blow, arms: [armTo({ lean: -4 }, [mouth[0] + .1, mouth[1] - .12]), [-10, -6]], head: 6 * blow }, { look: .6, expr: blow ? 'o' : 'neutral', blink: blow });
    A.at(1.2, 0, -6.4, false).set({ arms: [[8, 4], [-8, -4]] }, { look: .5, expr: 'neutral' });
    E.at(2.0, 0, -6.6, true).set({ arms: [[10, 6], [-10, -6]] }, { look: .5, expr: 'neutral' });
  } else if (name === 'heli' || name === 'bulundu') {
    const wv = name === 'heli' ? smoother(ramp(t, 51.3, 51.8)) : 1, s1 = Math.sin(t * 9), s2 = Math.sin(t * 9 + 1.5);
    const waveArms = s => [[lerp(8, 160 + 18 * s, wv), lerp(4, 20, wv)], [lerp(-8, 150 - 18 * s, wv), lerp(-4, 20, wv)]];
    const jump = name === 'bulundu' ? Math.max(0, Math.sin(t * 7)) * .12 * ramp(t, 54.5, 55) : 0;
    A.at(1.35, 0, -5.4, false).set({ arms: waveArms(s1), head: 18 * wv, lean: -4 }, { look: .5, expr: name === 'bulundu' ? 'grin' : 'o' });
    E.at(3.45, 0, -5.5, true).set({ arms: waveArms(s2), head: 18 * wv, lean: -4 }, { look: .5, expr: name === 'bulundu' ? 'grin' : 'o' });
    K.at(2.4, jump, -5.2, false).set({ arms: waveArms(-s1), head: 22 * wv }, { look: .3, expr: name === 'bulundu' ? 'happy' : 'o' });
  }
  for (const k of ['ahmet', 'es', 'cocuk']) W[k].mesh.visible = vis[k];
  // painter's order: everything in the camp that stands up is drawn far to near

  // ---------------------------------------------------------------- look per shot
  const L = {
    simsek: () => focusOn([-1.6, .9, -5], 9, 4),
    varis: () => focusOn([-1.5, 1, -3.3], 8, 4),
    firtina: () => focusOn([-1.6, .9, -5], 10, 3),
    sabah: () => focusOn([-.2, 1.2, -3.3], 12, 2.2),
    araba: () => focusOn([W.car.position.x, .9, -9.5], 10, 4),
    durdu: () => focusOn([W.ahmet.mesh.position.x, 1.4, -3.25], 12, 2.4),
    dusundu: () => focusOn([0, 1.5, -3.25], 16, 1.2),
    birlikte: () => focusOn([.75, .9, -4.9], 12, 2.2, 3),
    tepe: () => focusOn([4.55, 2.4, -8.45], 10, 3.5),
    branda: () => focusOn([2.4, 0, -5.6], 9, 4),
    duduk: () => focusOn([3.05, .8, -4.35], 14, 1.8),
    heli: () => focusOn([2.4, 1, -5.4], 7, 6, 1.4),
    bulundu: () => focusOn([2.4, 1, -5.4], 10, 3.5),
  };
  L[name]();
  const G = { storm: { sat: .78, lift: [.035, .04, .065], tint: [.9, .95, 1.1] }, dusk: { sat: .9, tint: [1.04, .98, .98] }, fog: { sat: .72, lift: [.07, .075, .085], contrast: .92 },
    night: { sat: .88, lift: [.035, .035, .06], tint: [.98, .97, 1.04] }, dawn: { sat: .9, tint: [1.06, .99, .95] } };
  Object.assign(look, G[mode]);
  if (mode === 'storm') look.flash = flash * .55;
  if (name === 'varis') look.flash = .8 * Math.exp(-(t - .7) / .09);
  if (name === 'dusundu') look.bloom = .6 + .4 * smoother(ramp(t, 25.6, 25.9));
}
let CAM = null;
function ctxCam(v) { if (CAM) v.copy(CAM.position); }

function frameCards(t, name, look) {
  Object.assign(look, { coc: 0, vignette: .62, bloomAt: .72, bloom: .75, sat: .95, lift: [.03, .03, .05] });
  // speed lines
  { const p = W.lines.userData.paint, g = p.g, w = p.w, h = p.h; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    const R = rng(6); g.strokeStyle = 'rgba(170,185,230,.3)'; g.lineWidth = 2;
    for (let i = 0; i < 60; i++) { const y = R() * h, sp = 40 + R() * 90, L = 60 + R() * 70, x = ((R() * w + t * sp) % (w + L)) - L; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke(); }
    p.tex.needsUpdate = true; }
  W.rule.visible = !!RULE[name]; W.phones.forEach(m => m.visible = name === 'sebeke'); W.phone.visible = ['mesajgider', 'flashback', 'final'].includes(name);
  W.phoneGlow.visible = W.phone.visible || name === 'sebeke';
  W.cardBg.material.color.set(name === 'flashback' ? '#e8c39a' : '#ffffff');
  if (RULE[name]) {
    const t0 = SH[shotAt(t)][0], k = clamp01((t - t0) / 1.0), p = W.rule.userData.paint;
    p.g.setTransform(1, 0, 0, 1, 0, 0); U.ruleCard(p.g, p.w, p.h, RULE[name], t, k); p.tex.needsUpdate = true;
  }
  if (name === 'sebeke') {
    W.phones.forEach((m, i) => { const p = m.userData.paint, d = i === 1 ? 0 : .12 * (i + 1);
      const k = smoother(ramp(t, 8.0 + d, 8.35 + d)); m.position.y = 2.0 - (1 - k) * 1.2; m.material.opacity = k;
      U.phone(p.g, p.w, p.h, (g, x, y, w, h) => U.screenNoSignal(g, x, y, w, h, t, i === 1)); p.tex.needsUpdate = true; });
    W.phoneGlow.position.set(0, 2.0, -4.3); W.phoneGlow.material.opacity = .25; W.phoneGlow.material.color.set('#ff8070');
  }
  if (W.phone.visible) {
    const p = W.phone.userData.paint; W.phoneGlow.position.set(W.phone.position.x, W.phone.position.y, W.phone.position.z - .2); W.phoneGlow.material.color.set('#ffffff');
    let scr;
    if (name === 'mesajgider') { scr = (g, x, y, w, h) => U.screenChat(g, x, y, w, h, { mode: 'fail', k1: smoother(ramp(t, 36.55, 36.85)), k2: ramp(t, 37.55, 38.05), bars: 1, sub: 'son görülme dün' }); W.phoneGlow.material.opacity = .28; }
    else if (name === 'flashback') {
      const msg = 'Şu kamp alanındayız, pazar dönüyoruz.', n = Math.floor(msg.length * clamp01((t - 57.8) / 2.6));
      scr = (g, x, y, w, h) => U.screenChat(g, x, y, w, h, { mode: 'chat', t, time: 'Cuma 18:40', bars: 4, battery: 1, sub: 'çevrimiçi', reply: 'Kampa mı gidiyorsunuz?', k0: smoother(ramp(t, 57.2, 57.5)), k2: 0, typed: msg.slice(0, n) });
      W.phoneGlow.material.opacity = .3; Object.assign(look, { tint: [1.12, 1.0, .82], sat: .7, vignette: .75 });
    } else {
      const k2 = smoother(ramp(t, 60.75, 61.15)), dbl = t > 61.9;
      scr = (g, x, y, w, h) => U.screenChat(g, x, y, w, h, { mode: 'chat', t, time: 'Cuma 18:41', bars: 4, battery: 1, sub: 'çevrimiçi', reply: 'Kampa mı gidiyorsunuz?', k0: 1, k2, ticks: dbl ? 'Gönderildi ✓✓' : 'Gönderildi ✓', typed: '' });
      W.phoneGlow.material.opacity = .3 + .25 * smoother(ramp(t, 61, 62)); Object.assign(look, { tint: [1.04, 1, .96] });
      look.fade = ramp(t, 64.35, 65);
    }
    U.phone(p.g, p.w, p.h, scr); p.tex.needsUpdate = true;
  }
  W.phones.forEach(m => m.material.transparent = true); W.phone.material.color.setScalar(1);
}

// ------------------------------------------------------------------ 2D overlay: rain, the rule labels, the red X, the whistle mark, captions
const glowText = (g, txt, x, y, size, col, blur = 24, weight = 900, a = 1) => {
  g.save(); g.globalAlpha = a; g.font = `${weight} ${size}px ${P.FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.shadowColor = col; g.shadowBlur = blur; g.fillStyle = col; g.fillText(txt, x, y); g.shadowBlur = 0; g.fillStyle = mix(col, '#ffffff', .35); g.fillText(txt, x, y); g.restore();
};
const LABEL = { kural1: ['AYRILMAYIN'], kural2: ['TELEFONLARI KAPATIN', 'ŞARJI KORUYUN'], kural3: ['SUYU VE YİYECEĞİ', 'PAYLAŞTIRIN'], kural4: ['GÖRÜNÜR OLUN'] };
export function overlay(g, t, ctx, look) {
  CAM = ctx.cam;
  const name = SH[shotAt(t)][1], k = look?.tight ?? 0;
  // rain in the storm
  if (MODE[name] === 'storm') {
    const R = rng(7); g.save(); g.strokeStyle = 'rgba(190,205,240,.32)'; g.lineWidth = 2.2; g.lineCap = 'round';
    for (let i = 0; i < 260; i++) { const sp = 1700 + R() * 900, x0 = R() * 1300 - 110, y = (R() * 2100 + t * sp) % 2100 - 90, l = 40 + R() * 50, x = x0 + (y / 1920) * 160;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * .16, y + l); g.stroke(); }
    g.restore();
  }
  // rule labels under the card
  if (LABEL[name]) {
    const t0 = SH[shotAt(t)][0], a = smoother(ramp(t, t0 + .25, t0 + .6));
    const rows = LABEL[name], sp = 1 - a;
    g.save(); g.letterSpacing = `${4 + sp * 14}px`;
    rows.forEach((r, i) => glowText(g, r, 540, 1110 + i * 74, rows.length > 1 ? 62 : 74, '#f6e7cf', 14, 900, a));
    g.letterSpacing = '0px';
    g.globalAlpha = a * .7; g.fillStyle = '#ffa24a'; const lw = 260 * a; g.fillRect(540 - lw, 1010, lw * 2, 4);
    g.restore();
  }
  // the warning: a red X stamped over the runner
  if (name === 'panik' && t >= 21.9) {
    const a = t - 21.9, sc = 1 + 1.2 * Math.exp(-a / .06), al = Math.min(1, a / .05);
    g.save(); g.translate(540, 820); g.scale(sc, sc); g.rotate(-.06); g.globalAlpha = al;
    g.strokeStyle = '#ff3b30'; g.lineCap = 'round'; g.lineWidth = 70; g.shadowColor = '#ff2010'; g.shadowBlur = 40;
    g.beginPath(); g.moveTo(-230, -230); g.lineTo(230, 230); g.moveTo(230, -230); g.lineTo(-230, 230); g.stroke();
    g.shadowBlur = 0; g.strokeStyle = '#ff7a6a'; g.lineWidth = 18; g.beginPath(); g.moveTo(-215, -215); g.lineTo(215, 215); g.moveTo(215, -215); g.lineTo(-215, 215); g.stroke();
    g.restore();
  }
  // the whistle: a megaphone mark and the count, x1 x2 x3
  if (name === 'duduk') {
    const n = WHISTLES.filter(x => t >= x).length;
    if (n > 0) {
      const a = Math.min(1, (t - WHISTLES[0]) / .15) * (1 - ramp(t, 50.0, 50.3));
      g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(10,14,30,.55)'; g.beginPath(); g.roundRect(540 - 230, 250, 460, 190, 40); g.fill();
      U.megaphone(g, 420, 345, 150, tightColor('#ffa24a', k));
      const last = WHISTLES[n - 1], pop = 1 + .35 * Math.exp(-(t - last) / .08);
      g.save(); g.translate(640, 345); g.scale(pop, pop); glowText(g, `×${n}`, 0, 38, 110, '#ffb04a', 26); g.restore();
      g.restore();
      for (const x of WHISTLES) { const d = t - x; if (d < 0 || d > .9) continue;          // rings out of the whistle
        g.save(); g.globalAlpha = (1 - d / .9) * .7; g.strokeStyle = '#ffe2b0'; g.lineWidth = 6; g.beginPath(); g.arc(620, 760, 40 + d * 420, -Math.PI * .45, Math.PI * .45); g.stroke(); g.restore(); }
    }
  }
  if (name === 'flashback') { const a = smoother(ramp(t, 57.1, 57.5)) * (1 - ramp(t, 60.3, 60.6)); g.save(); g.letterSpacing = '6px'; glowText(g, 'CUMA AKŞAMI · KAMPTAN ÖNCE', 540, 150, 40, '#ffd6a0', 16, 800, a); g.restore(); }
  drawCaptions(g, t, k);
}
