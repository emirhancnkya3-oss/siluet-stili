// Uykuyla Savaş : "Eğer hiç uyumadan saatlerce bilgisayar oynarsan başına neler gelir?" A 58-second short (9:16, 24 fps)
// in the silhouette What-If style. A gamer fights sleep hour by hour (coffee, an energy drink, cold water, a slap) until
// his body decides for him. The voice (ElevenLabs) is cut into lines by voice/kes.py; every beat below is timed on its words.
import * as THREE from 'three';
import { card, lerp, clamp01, smoother, ramp, rng, mix } from '/engine/src/layer.js';
import { Stick, walk, joints, armTo, mouthOf } from '/engine/src/stick.js';
import { CamPath } from '/engine/src/camera.js';
import { BARS, tightAt, barCues, tightColor } from '/engine/src/bars.js';
import * as Rm from './room.js';
import * as O from './oda.js';
import { drawHeld, mugPose } from './props.js';

export const NAME = 'uykuyla-savas'; export const FPS = 24; export const DUR = 58.0;
export const SIZE = [1080, 1920];                       // 9:16 for Shorts / Reels
export const LINES = [];                                // [id, start s], filled from voice/satirlar.json in setup
export const CUES = [];
let VO = [];                                            // the lines with their text and word times (captions)

// shots: [start, name]
const SH = [[0, 'acilis'], [3.3, 'baslik'], [5.75, 'saat'], [6.8, 'yuz'], [8.3, 'eller'],
  [9.8, 'gozler'], [11.55, 'kahve'], [14.05, 'masa'],
  [16.05, 'esneme'], [18.35, 'kutu'], [20.75, 'kalp'],
  [22.95, 'bulanik'], [24.75, 'banyo'], [26.15, 'su'], [27.25, 'ayna'], [28.85, 'aynayakin'],
  [30.5, 'mouse'], [32.85, 'mikro'], [36.35, 'irkilme'],
  [37.9, 'titreme'], [40.4, 'kose'], [42.95, 'mont'], [44.3, 'uzanis'], [46.2, 'dusus'], [48.6, 'ekran'], [50.35, 'yigilma'], [53.1, 'son']];
const BATHS = ['banyo', 'su', 'ayna', 'aynayakin'];
const shotAt = t => { let i = 0; while (i + 1 < SH.length && SH[i + 1][0] <= t) i++; return i; };
// hours awake: each section starts on a cut, the counter rolls over 0.4 s around it
const SEC = [[0, 0], [9.8, 8], [16.05, 20], [22.95, 30], [30.5, 40], [37.9, 50]];
const secAt = t => { let i = 0; while (i + 1 < SEC.length && SEC[i + 1][0] <= t) i++; return i; };
const ROLL = .4;
// tight bars: the moments the body wins over him. Closed on the cut into the micro sleep, inside the corner shot on "gölge",
// on the cut into the falling cup.
const TIGHT = [[32.85, 36.25], [41.35, 42.95], [46.2, 48.55]];
const OFF = 49.25;                                      // the screen goes dark ("kararıyor")
// what piles up: empty mugs and cans, counted on the HUD and standing on the desk / the floor
const cupsAt = t => t < 14.45 ? 0 : t < 16.05 ? 1 : t < 22.95 ? 3 : t < 30.5 ? 4 : t < 37.9 ? 6 : 8;
const cansAt = t => t < 20.95 ? 0 : t < 22.95 ? 1 : t < 30.5 ? 3 : t < 37.9 ? 4 : 6;
const CUP_POS = [[.42, -2.1], [.62, -1.98], [.86, -2.14], [1.08, -2.0], [1.3, -2.15], [1.5, -1.98], [.5, -1.42, 'f'], [1.1, -1.28, 'f']];
const CAN_POS = [[.3, -2.28], [.98, -2.3], [1.22, -1.96], [.25, -1.3, 'f'], [1.45, -1.55, 'f'], [-1.15, -1.4, 'f']];
const MUG8 = [.14, -1.95], MUG50 = [.16, -1.88], CAN20 = [.12, -1.95];   // the full coffee at 8 h, the last one, the can at 20 h

const W = {};
const ME = { x: -.45, z: -1.72 };                      // where he sits (facing +x, the desk and the screen)
const MON = { x: .6, z: -2.35, yaw: -.45 };            // the monitor, turned toward him
const NIGHT_IN = new THREE.Color('#5a5f8a'), DARK_IN = new THREE.Color('#3c4166'), BATH_T = new THREE.Color('#9aa8c8');
const tintGroup = (grp, col) => grp.traverse(o => { if (o.isMesh && !o.userData.keep && o.material.color) o.material.color.copy(col); });
const fires = [];                                       // the times he fires in the game (clicks); the screen flashes
{ const R = rng(9); for (let t = 6.9; t < 46; t += .28 + R() * .5) if (!(t > 11.6 && t < 16.0) && !(t > 18.4 && t < 20.7) && !(t > 22.9 && t < 30.6) && !(t > 32.85 && t < 36.3) && !(t > 40.4 && t < 44.2)) fires.push(t); }
const fireAt = t => { let k = 0; for (const f of fires) if (t >= f && t < f + .4) k = Math.max(k, 1 - (t - f) / .4); return k; };

export async function setup(ctx) {
  const { scene } = ctx;
  await document.fonts.load("900 64px 'Inter Display'"); await document.fonts.load("800 64px 'Inter'");
  VO = await (await fetch(ctx.base + 'voice/satirlar.json')).json();
  LINES.push(...VO.map(L => [L.id, L.start]));

  // ---------------------------------------------------------------- SET B: the room, lit by the monitor only
  const B = new THREE.Group(); scene.add(B); W.B = B;
  W.wall = card(B, O.WALL.W, O.WALL.H, O.wall, { pos: [0, O.WALL.H / 2, -3.0], px: 170, order: 5 });
  W.floor = card(B, 9, 6, O.floor, { pos: [0, 0, -.2], rot: [-Math.PI / 2, 0, 0], px: 90, order: 4 });
  W.clock = card(B, .42, .42, null, { pos: [.95, 2.55, -2.97], px: 600, order: 7 }); W.clockKey = -1;
  // light through the gap of the curtains (its colour follows the time of day) and a pool of it on the curtain
  W.sliver = card(B, .05, 1.5, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.2, 'rgba(255,255,255,1)'); gr.addColorStop(.85, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); },
    { pos: [2.0, 1.97, -2.985], px: 200, add: true, order: 8 }); W.sliver.userData.keep = true;
  W.sliverG = card(B, .9, 2.0, (g, w, h) => O.glow(g, w, h, '255,255,255', .05), { pos: [2.0, 1.97, -2.98], px: 60, add: true, order: 8 }); W.sliverG.userData.keep = true;
  W.coat = card(B, .62, 1.25, (g, w, h) => O.coat(g, w, h), { pos: [O.WALL.hook[0], O.WALL.hook[1] - .6, -2.96], px: 300, order: 7 });
  W.shadow = card(B, 1.1, 2.0, O.shadow, { pos: [-2.4, 1.25, -2.985], px: 160, order: 6, noDepth: true }); W.shadow.userData.keep = true;
  W.coatLight = card(B, 1.6, 1.8, (g, w, h) => O.glow(g, w, h, '255,190,140', .08), { pos: [-2.6, 1.4, -2.95], px: 50, add: true, order: 8 }); W.coatLight.userData.keep = true;
  // the desk, its LED strip, the PC; keyboard and mouse
  W.desk = card(B, O.DESK.w, O.DESK.h, O.desk, { pos: [.65, O.DESK.h / 2, -1.9], px: 320, order: 12 });
  W.deskTop = card(B, O.DESK.w, .7, O.deskTop, { pos: [.65, O.DESK.top, -2.25], rot: [-Math.PI / 2, 0, 0], px: 260, order: 11 });
  W.led = card(B, 2.2, .5, (g, w, h) => O.glow(g, w, h, '255,150,80', .1), { pos: [.65, .62, -1.86], px: 80, add: true, order: 13 }); W.led.userData.keep = true; W.led.scale.y = .4;
  W.kb = card(B, .44, .15, O.keyboard, { pos: [-.06, O.DESK.top + .006, -2.12], rot: [-Math.PI / 2, 0, 0], px: 900, order: 12 });
  W.mouse = card(B, .065, .1, O.mouse, { pos: [-.02, O.DESK.top + .008, -1.9], rot: [-Math.PI / 2, 0, 0], px: 900, order: 12 });
  // the monitor (bezel + stand) and its lit screen, turned toward him
  W.mon = card(B, O.MON.w, O.MON.h, O.monitor, { pos: [MON.x, O.DESK.top + O.MON.h / 2, MON.z], px: 500, order: 12 }); W.mon.rotation.y = MON.yaw;
  { const n = new THREE.Vector3(Math.sin(MON.yaw), 0, Math.cos(MON.yaw)).multiplyScalar(.006);
    W.screen = card(B, O.MON.sw, O.MON.sh, null, { pos: [MON.x + n.x, O.DESK.top + O.MON.scy, MON.z + n.z], px: 1100, order: 13 }); W.screen.rotation.y = MON.yaw; W.screen.userData.keep = true;
    W.scrGlow = card(B, 1.7, 1.2, (g, w, h) => O.glow(g, w, h, '255,190,140', .12), { pos: [MON.x + n.x * 6, O.DESK.top + O.MON.scy, MON.z + n.z * 6], px: 60, add: true, order: 14 }); W.scrGlow.rotation.y = MON.yaw; W.scrGlow.userData.keep = true;
    W.scrCen = new THREE.Vector3(MON.x, O.DESK.top + O.MON.scy, MON.z); W.scrN = n.clone().normalize(); }
  W.wallPool = card(B, 3.6, 2.6, (g, w, h) => O.glow(g, w, h, '255,150,95', .05), { pos: [.55, 1.3, -2.97], px: 40, add: true, order: 9 }); W.wallPool.userData.keep = true;
  W.deskPool = card(B, 2.2, 1.2, (g, w, h) => O.glow(g, w, h, '255,170,110', .06), { pos: [.25, O.DESK.top + .004, -2.1], rot: [-Math.PI / 2, 0, 0], px: 40, add: true, order: 12 }); W.deskPool.userData.keep = true;
  W.floorPool = card(B, 3.4, 2.4, (g, w, h) => O.glow(g, w, h, '255,150,95', .05), { pos: [0, .01, -1.1], rot: [-Math.PI / 2, 0, 0], px: 30, add: true, order: 5 }); W.floorPool.userData.keep = true;
  // moonlight from the curtain gap, on the floor where he will lie (after the screen goes dark)
  W.moonPool = card(B, 2.6, 1.6, (g, w, h) => O.glow(g, w, h, '160,180,255', .08), { pos: [-1.0, .012, -1.2], rot: [-Math.PI / 2, 0, 0], px: 40, add: true, order: 5 }); W.moonPool.userData.keep = true;
  W.standby = card(B, .1, .1, (g, w, h) => O.glow(g, w, h, '255,140,70', .2), { pos: [MON.x + .02, O.DESK.top + O.MON.scy - .233, MON.z + .05], px: 300, add: true, order: 15 }); W.standby.userData.keep = true;
  // the chair under his hip
  W.chair = card(B, Rm.CHAIR.w, Rm.CHAIR.h, (g, w, h) => Rm.chair(g, w, h, { wood: '#1d1824', pad: '#3a3050' }), { pos: [ME.x - Rm.CHAIR.hip + Rm.CHAIR.w / 2, Rm.CHAIR.h / 2, ME.z - .03], px: 420, order: 9 });
  // mugs and cans
  const R = rng(5);
  W.cups = CUP_POS.map(([x, z, f], i) => card(B, .1, .095, (g, w, h) => O.cup(g, w, h, O.CUPC[i % O.CUPC.length], false), { pos: [x, (f ? 0 : O.DESK.top) + .0475, z], px: 1400, order: 13 }));
  W.cans = CAN_POS.map(([x, z, f], i) => card(B, .066, .125, (g, w, h) => O.can(g, w, h, O.CANC[i % O.CANC.length], i % 2 === 1), { pos: [x, (f ? 0 : O.DESK.top) + .0625, z], px: 1600, order: 13 }));
  W.cans.forEach((c, i) => { if (CAN_POS[i][2]) { c.rotation.z = R() > .5 ? Math.PI / 2 : 0; if (c.rotation.z) c.position.y = .033; } });
  W.fullMug = card(B, .1, .095, (g, w, h) => O.cup(g, w, h, O.CUPC[0], true), { px: 1400, order: 13 });
  W.fullCan = card(B, .066, .125, (g, w, h) => O.can(g, w, h, O.CANC[0]), { px: 1600, order: 13 });
  W.fallMug = card(B, .16, .145, (g, w, h) => O.cup(g, w, h, O.CUPC[3], true), { px: 1400, order: 16 });
  W.shards = card(B, .6, .4, O.shards, { pos: [.22, .006, -1.62], rot: [-Math.PI / 2, 0, 0], px: 800, order: 6 });
  // effects on him: the racing heart, the throbbing head, the z of sleep
  W.heart = card(B, .36, .36, O.heart, { px: 300, add: true, order: 20, noDepth: true }); W.heart.userData.keep = true;
  W.rings = card(B, .8, .8, null, { px: 300, add: true, order: 20, noDepth: true }); W.rings.userData.keep = true;
  W.zed = card(B, .16, .16, null, { px: 600, add: true, order: 20, noDepth: true }); W.zed.userData.keep = true;
  // him: red hoodie, a headset; the monitor's warm light on his front
  W.me = new Stick(B, { order: 14, height: 1.72, hood: '#c84552', hoodDark: '#8e2f3a', rim: '#ffb27a', rimDir: [1, -.15], rimW: .032, px: 380, extra: heldFor('held') });
  W.me.at(ME.x, 0, ME.z);
  W.held = null; W.headset = true;

  // ---------------------------------------------------------------- SET C: the bathroom (x = 100), one cold bulb
  const C = new THREE.Group(); C.position.set(100, 0, 0); scene.add(C); W.C = C;
  W.mback = card(C, 1.2, 1.2, O.mirrorBack, { pos: [.25, 1.72, -2.3], px: 200, order: 2 });
  W.tiles = card(C, O.BATH.W, O.BATH.H, O.tiles, { pos: [0, O.BATH.H / 2, -1.2], px: 220, order: 5 });
  W.sheen = card(C, .8, .85, O.sheen, { pos: [.25, 1.725, -1.19], px: 200, add: true, order: 6 }); W.sheen.userData.keep = true;
  W.bfloor = card(C, 5, 4, (g, w, h) => { g.fillStyle = '#4a5866'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; for (let x = 0; x < w; x += w / 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += w / 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } },
    { pos: [0, 0, .6], rot: [-Math.PI / 2, 0, 0], px: 80, order: 4 });
  W.sink = card(C, .8, 1.05, O.sink, { pos: [.25, .525, -.95], px: 400, order: 9 });
  W.bulb = card(C, .2, .6, O.bulb, { pos: [-.2, 2.75, -.9], px: 400, order: 10 });
  W.bulbG = card(C, 2.6, 2.6, (g, w, h) => O.glow(g, w, h, '205,220,255', .1), { pos: [-.2, 2.55, -.88], px: 40, add: true, order: 11 }); W.bulbG.userData.keep = true;
  W.bpool = card(C, 3.4, 2.8, (g, w, h) => O.glow(g, w, h, '190,210,255', .05), { pos: [-.1, 1.8, -1.18], px: 40, add: true, order: 6 }); W.bpool.userData.keep = true;
  W.stream = card(C, .03, .14, (g, w, h) => { g.fillStyle = 'rgba(200,225,255,.8)'; g.fillRect(0, 0, w, h); }, { pos: [.47, .9, -.92], px: 400, add: true, order: 10 }); W.stream.userData.keep = true;
  W.drops = card(C, .7, .7, null, { px: 300, order: 17, noDepth: true }); W.drops.userData.keep = true;
  W.meB = new Stick(C, { order: 14, height: 1.72, hood: '#c84552', hoodDark: '#8e2f3a', rim: '#cfdcff', rimDir: [-.4, -1], rimW: .04, px: 380 });
  W.refl = new Stick(C, { order: 3, height: 1.72, hood: '#c84552', hoodDark: '#8e2f3a', rim: '#cfdcff', rimDir: [-.4, -1], rimW: .03, px: 220 });

  // ---------------------------------------------------------------- cameras
  const b = (x, y, z) => [x, y, z], c = (x, y, z) => [x + 100, y, z];
  const sn = W.scrCen.clone().add(W.scrN.clone().multiplyScalar(.85));
  W.path = new CamPath([
    { t: 0, pos: b(.05, 1.45, 2.9), look: b(.05, 1.1, -2.2), fov: 44, push: 1.2 },
    { t: 3.3, move: 'cut', pos: b(.5, 1.75, .9), look: b(.6, 1.6, -3), fov: 42, push: 1.5 },
    { t: 5.75, move: 'cut', pos: b(.95, 2.5, -1.8), look: b(.95, 2.55, -2.97), fov: 30, push: 2.2 },
    { t: 6.8, move: 'cut', pos: b(-.05, 1.2, .35), look: b(-.33, 1.05, -1.72), fov: 40, push: 1.0 },
    { t: 8.3, move: 'cut', pos: b(-.78, 1.48, -.8), look: b(.25, .95, -2.2), fov: 44, push: 1.2 },
    { t: 9.8, move: 'cut', pos: b(-.22, 1.16, .05), look: b(-.35, 1.1, -1.72), fov: 34, push: 1.6 },
    { t: 11.55, move: 'cut', pos: b(0, 1.22, .45), look: b(-.18, 1.0, -1.9), fov: 38, push: 1.0 },
    { t: 14.05, move: 'cut', pos: b(.45, 1.3, .35), look: b(-.02, .95, -2.0), fov: 44, push: -1.1 },
    { t: 16.05, move: 'cut', pos: b(-.05, 1.22, .35), look: b(-.33, 1.05, -1.72), fov: 38, push: 1.2 },
    { t: 18.35, move: 'cut', pos: b(.05, 1.05, -.05), look: b(-.2, .98, -1.72), fov: 40, push: .8 },
    { t: 20.75, move: 'cut', pos: b(0, 1.02, .3), look: b(-.28, .95, -1.72), fov: 40, push: 1.3 },
    { t: 22.95, move: 'cut', pos: [sn.x, sn.y, sn.z], look: [W.scrCen.x, W.scrCen.y, W.scrCen.z], fov: 38, push: 1.0 },
    { t: 24.75, move: 'cut', pos: c(.05, 1.35, 2.4), look: c(.05, 1.25, -1.2), fov: 50, push: .8 },
    { t: 26.15, move: 'cut', pos: c(.05, 1.42, 1.15), look: c(.05, 1.3, -.9), fov: 38, push: 1.2 },
    { t: 27.25, move: 'cut', pos: c(.4, 1.5, 1.5), look: c(.12, 1.5, -1.2), fov: 44, push: 1.0 },
    { t: 28.85, move: 'cut', pos: c(.15, 1.52, 1.0), look: c(.05, 1.52, -.9), fov: 36, push: 1.4 },
    { t: 30.5, move: 'cut', pos: b(.3, 1.02, -.2), look: b(-.15, .95, -1.8), fov: 42, push: 1.0 },
    { t: 32.85, move: 'cut', pos: b(-.22, 1.16, -.05), look: b(-.35, 1.1, -1.72), fov: 32, push: 2.2 },
    { t: 36.35, move: 'cut', pos: b(.05, 1.3, .75), look: b(-.1, 1.0, -2.0), fov: 42, push: -1.0 },
    { t: 37.9, move: 'cut', pos: b(.02, .98, .05), look: b(-.2, .95, -1.72), fov: 36, push: 1.0 },
    { t: 40.4, move: 'cut', pos: b(.25, 1.35, -.35), look: b(-2.55, 1.35, -2.95), fov: 36, push: 1.4 },
    { t: 42.95, move: 'cut', pos: b(-1.4, 1.3, -.2), look: b(-2.65, 1.2, -2.97), fov: 40, push: -1.0 },
    { t: 44.3, move: 'cut', pos: b(.35, 1.15, .35), look: b(-.08, .95, -1.85), fov: 40, push: 1.0 },
    { t: 46.2, move: 'cut', pos: b(.6, 1.0, -.55), look: b(.2, .35, -1.65), fov: 50, push: .6 },
    { t: 48.6, move: 'cut', pos: b(.15, 1.25, -.4), look: b(0, 1.12, -2.1), fov: 46, push: 1.0 },
    { t: 50.35, move: 'cut', pos: b(-.55, .95, 1.5), look: b(-.75, .55, -1.8), fov: 46, push: .6 },
    { t: 53.1, move: 'cut', pos: b(-1.35, 1.35, .7), look: b(-1.45, .25, -1.45), fov: 44, push: -1.0, drift: [0, .03, .04] },
  ], { fps: FPS });
  W.path.kick(28.35, .8).kick(48.15, .35);

  // sound cues (the mix reads these; their sounds are in muzik.py)
  CUES.push({ t: 3.3, s: 'whoosh' }, { t: 4.72, s: 'boom' }, { t: 5.75, s: 'cut' }, { t: 9.8, s: 'cut' }, { t: 22.95, s: 'cut' }, { t: 24.75, s: 'whoosh2' }, { t: 30.5, s: 'whoosh' },
    { t: 40.4, s: 'cut' }, { t: 50.35, s: 'cut' });
  for (const t of [5.8, 6.3]) CUES.push({ t, s: 'tick' });
  for (const [a] of SEC.slice(1)) CUES.push({ t: a - ROLL / 2, s: 'sayac' });
  for (const t of fires) CUES.push({ t, s: 'oyun' });
  for (const [a, b2] of [[6.9, 9.8], [20.75, 22.95], [30.5, 32.85], [36.35, 40.4], [44.0, 44.3]]) for (let t = a; t < b2; t += .11) if ((t * 7.3) % 1 < .55) CUES.push({ t, s: 'tus' });
  CUES.push({ t: 12.5, s: 'fincan_al' }, { t: 13.33, s: 'yudum' }, { t: 14.55, s: 'fincan' }, { t: 17.95, s: 'irkil' }, { t: 18.85, s: 'kutu_al' }, { t: 19.45, s: 'kutu' }, { t: 20.2, s: 'yutkun' }, { t: 20.9, s: 'kutu_koy' });
  for (let t = 20.8; t < 23.0; t += .43) CUES.push({ t, s: 'kalp' });
  for (let t = 24.85; t < 25.75; t += .19) CUES.push({ t, s: 'adim' });
  CUES.push({ t: 25.75, s: 'musluk' }, { t: 26.43, s: 'su' }, { t: 28.35, s: 'tokat' }, { t: 36.25, s: 'irkil' });
  for (const t of [39.5, 39.95, 40.35]) CUES.push({ t, s: 'zonk' });
  CUES.push({ t: 41.35, s: 'golge' }, { t: 45.8, s: 'fincan_al' }, { t: 48.15, s: 'kirilma' }, { t: OFF, s: 'kapan' }, { t: 52.55, s: 'yigil' });
  for (let t = 53.6; t < 57.6; t += 2.1) CUES.push({ t, s: 'nefes' });
  CUES.push(...barCues(TIGHT));
  ctx.W = W;
}

// what he holds is painted inside his own card (it shares his rim and depth): a mug (props.js), a can, and the headset
const heldFor = key => (g, J, tx, ty, px, sil, when) => {
  const h = W[key];
  if (h && h.kind === 'mug') drawHeld(h, g, J, tx, ty, px, sil, when);
  if (h && h.kind === 'can' && when === 'front') {
    const hand = J.arms[0][2], u = px; g.save(); g.translate(tx(hand[0]), ty(hand[1])); g.rotate(-(h.tilt || 0));
    if (sil) { g.fillStyle = '#000'; g.fillRect(-.27 * u, -.2 * u, .22 * u, .38 * u); }
    else { g.translate(-.27 * u, -.2 * u); O.can(g, .22 * u, .38 * u, O.CANC[0]); g.translate(.27 * u, .2 * u);
      if (h.fizz > 0) { g.fillStyle = `rgba(255,255,255,${.8 * h.fizz})`; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((-.16 + Math.sin(i * 2.3) * .05) * u, (-.24 - i * .04 * h.fizz) * u, .014 * u, 0, 7); g.fill(); } } }
    g.fillStyle = sil ? '#000' : '#08070b'; g.beginPath(); g.ellipse(-.02 * u, 0, .07 * u, .12 * u, .1, 0, 7); g.fill();
    g.restore();
  }
  if (W.headset && when === 'front' && key === 'held') {
    const hx = tx(J.head[0]), hy = ty(J.head[1]), u = px, ink = sil ? '#000' : '#1b1922';
    g.save(); g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = .1 * u;
    g.beginPath(); g.arc(hx - .04 * u, hy, .56 * u, Math.PI * 1.08, Math.PI * 1.92); g.stroke();                       // the band
    g.fillStyle = ink; g.beginPath(); g.ellipse(hx - .3 * u, hy + .04 * u, .15 * u, .2 * u, 0, 0, 7); g.fill();     // the ear cup
    if (!sil) { g.strokeStyle = '#ff8a3c'; g.lineWidth = .025 * u; g.beginPath(); g.ellipse(hx - .3 * u, hy + .04 * u, .1 * u, .14 * u, 0, 0, 7); g.stroke(); }
    g.strokeStyle = ink; g.lineWidth = .035 * u; g.beginPath(); g.moveTo(hx - .25 * u, hy + .18 * u); g.quadraticCurveTo(hx - .05 * u, hy + .36 * u, hx + .22 * u, hy + .3 * u); g.stroke();   // the mic
    g.restore();
  }
};

const hu = 1.72 / 4.45;                                 // one head unit in metres (stick.js)
const toHU = ([x, y]) => [(x - ME.x) / hu, y / hu];      // a point of the room -> his head units (he does not flip)
const blinkAt = (t, seed) => { const p = 2.4 + (seed % 3) * .7, x = (t + seed * .37) % p; return x < .12 ? 1 - Math.abs(x - .06) / .06 : 0; };
const pulse = (t, at, w = .12) => Math.exp(-Math.pow((t - at) / w, 2));
const between = (t, a, b) => t >= a && t < b;

// his hands on the keyboard (back hand) and the mouse (front hand), with clicks and an optional tremble
function playArms(base, t, { tremble = 0, click = 1 } = {}) {
  const f = fireAt(t) * click, tr = tremble * .03;
  const m = toHU([-.02, O.DESK.top + .035]), k = toHU([-.12, O.DESK.top + .05]);
  m[1] -= f * .05; m[0] += Math.sin(t * 57) * tr; m[1] += Math.sin(t * 43 + 1) * tr;
  k[1] += Math.max(0, Math.sin(t * 31)) * .04 * click; k[0] += Math.sin(t * 61) * tr * .7;
  return [armTo(base, m), armTo(base, k)];
}

export function frame(t, ctx) {
  const { cam } = ctx, s = shotAt(t), name = SH[s][1], sec = secAt(t);
  const bath = BATHS.includes(name);
  W.B.visible = !bath; W.C.visible = bath;
  const kT = tightAt(t, TIGHT, FPS);
  const look = { bars: BARS.rest, tight: kT, vignette: .62, vigSize: 1, grain: .024, bloom: .7, bloomAt: .78, sat: .9, contrast: 1.02, lift: [.045, .038, .062] };
  const cs = W.path.apply(cam, t);
  let subj = null, coc = 12, range = 1.2;

  if (W.B.visible) {
    // ---- the light: the monitor (warm, flickering with the game) until it goes dark; then only the moon in the curtain gap
    const on = 1 - smoother(ramp(t, OFF, OFF + .5)), fl = 1 + .35 * fireAt(t) + .05 * Math.sin(t * 13);
    tintGroup(W.B, NIGHT_IN.clone().lerp(DARK_IN, 1 - on));
    W.scrGlow.material.opacity = .4 * on * fl; W.wallPool.material.opacity = .55 * on * fl; W.deskPool.material.opacity = .5 * on * fl;
    W.floorPool.material.opacity = .3 * on * fl; W.led.material.opacity = .55 * on;
    W.standby.material.opacity = t > OFF + .6 ? .8 : 0; W.moonPool.material.opacity = .45 * smoother(ramp(t, OFF + .3, OFF + 2.5));
    const tod = (SEC[sec][1] % 24), day = tod >= 7 && tod <= 18;           // the time of day in the curtain gap
    W.sliver.material.color.set(day ? '#fff1d8' : tod === 6 ? '#ffb88a' : '#9fb0ff'); W.sliverG.material.color.copy(W.sliver.material.color);
    W.sliver.material.opacity = day ? .9 : .65; W.sliverG.material.opacity = day ? .22 : .16;
    // ---- the clock on the wall: the time of day
    const mins = (tod * 60 + Math.floor((t - SEC[sec][0]) * 2) % 60 + 1440) % 1440;
    if (mins !== W.clockKey) { W.clockKey = mins; const P2 = W.clock.userData.paint; P2.g.clearRect(0, 0, P2.w, P2.h); Rm.clockFace(P2.g, P2.w, P2.h, Math.floor(mins / 60), mins % 60); P2.tex.needsUpdate = true; }
    // ---- the screen
    const dead = name === 'mikro' ? smoother(ramp(t, 33.9, 34.4)) : 0;
    const PS = W.screen.userData.paint;
    O.game(PS.g, PS.w, PS.h, { t, fire: fireAt(t), dead, off: clamp01((t - OFF) / .5), ghost: name === 'bulanik' ? smoother(ramp(t, 23.0, 23.8)) : 0, hp: .9 - sec * .14, score: Math.floor(t * 731) });
    PS.tex.needsUpdate = true; W.screen.material.color.setScalar(.82);
    // ---- the pile: mugs and cans
    const nc = cupsAt(t), nk = cansAt(t);
    W.cups.forEach((m, i) => { m.visible = i < nc; });
    if (sec === 1) W.cups[0].position.set(MUG8[0], O.DESK.top + .0475, MUG8[1]); else W.cups[0].position.set(CUP_POS[0][0], O.DESK.top + .0475, CUP_POS[0][1]);
    if (sec === 2) W.cans[0].position.set(CAN20[0], O.DESK.top + .0625, CAN20[1]); else W.cans[0].position.set(CAN_POS[0][0], O.DESK.top + .0625, CAN_POS[0][1]);
    W.cans.forEach((m, i) => { m.visible = i < nk; });
    W.coat.material.color.setScalar(name === 'mont' ? .8 : name === 'kose' ? .22 : .5); W.coatLight.material.opacity = name === 'mont' ? .18 : 0;
    W.shadow.visible = name === 'kose';
    if (W.shadow.visible) { const k = smoother(ramp(t, 41.4, 42.0)); W.shadow.material.opacity = .35 + .6 * k; W.shadow.position.x = -2.4 + Math.sin((t - 41.4) * 2.2) * .12 * k; W.shadow.scale.set(1 + .05 * Math.sin(t * 1.7) * k, 1.15 + .08 * k, 1); }
    W.shards.visible = t > 48.15; W.fallMug.visible = false; W.heart.visible = false; W.rings.visible = false; W.zed.visible = false;
    W.fullMug.visible = (sec === 1 && t < 12.45) || (sec === 5 && t < 45.8);
    const fm = sec === 1 ? MUG8 : MUG50; W.fullMug.position.set(fm[0], O.DESK.top + .0475, fm[1]);
    W.fullCan.visible = sec === 2 && t < 18.85; W.fullCan.position.set(CAN20[0], O.DESK.top + .0625, CAN20[1]);

    // ---- him
    W.headset = t < 22.95 || t > 30.5;
    W.me.o.rim = on > .5 ? '#ffb27a' : '#a9b8ff'; W.me.o.rimDir = on > .5 ? [1, -.15] : [1, -.7];
    W.me.mesh.material.color.copy(new THREE.Color('#ffffff').lerp(NIGHT_IN, .3 + .35 * (1 - on)));
    W.me.mesh.rotation.z = 0; W.me.at(ME.x, 0, ME.z); W.held = null;
    let base = { sit: 1, lean: 9, legs: [[0, 0], [6, -4]], head: 0 }, face = { look: .7, expr: 'smile', blink: blinkAt(t, 1) }, pose = null;
    if (sec === 0) {
      face.expr = t > 6.85 && t < 8.3 ? (between(t, 6.9, 8.1) && Math.sin(t * 36) > 0 ? 'o' : 'grin') : 'grin';
      if (t > 8.3) face.expr = fireAt(t) > .5 ? 'grin' : 'smug';
      base.lean = 10 + 3 * fireAt(t);
    } else if (sec === 1) {
      if (t < 11.55) { const k = smoother(ramp(t, 10.0, 11.3)); face = { look: .65, expr: 'tired', blink: .15 + .6 * k * (.85 + .15 * Math.sin(t * 5)) }; base.lean = 9 + 5 * k; base.head = -6 * k; }
      else {
        // the coffee: reach for the mug (12.2 - 12.5), one sip (13.45), set it down (14.3 - 14.55)
        const sipAt = 13.45, a = mugPose(base, .7, t, sipAt, { other: toHU([-.12, O.DESK.top + .05]) });
        const desk = toHU([MUG8[0] + .03, O.DESK.top + .05]);
        let hand = null;
        if (t < 12.2) { W.held = null; pose = { ...base, arms: playArms(base, t, { click: .4 }) }; }
        else if (t < 14.55) {
          const kin = smoother(ramp(t, 12.2, 12.5)), kout = smoother(ramp(t, 14.25, 14.55));
          W.held = t > 12.45 && t < 14.5 ? a.held : null;
          pose = a.pose;
          if (kin < 1) { hand = desk.map((v, i) => lerp(v, joints(base).sh[i] + [.64, -.46][i], kin)); pose = { ...base, arms: [armTo(base, hand), a.pose.arms[1]] }; }
          if (kout > 0) { hand = desk.map((v, i) => lerp(joints(base).sh[i] + [.64, -.46][i], v, kout)); pose = { ...base, arms: [armTo(base, hand), a.pose.arms[1]] }; }
        } else pose = { ...base, arms: playArms(base, t, { click: .6 }) };
        const k = a.k; face = { look: lerp(.7, .72, k), expr: k > .45 ? 'happy' : t > 14.3 && t < 15.25 ? 'surprised' : 'smile', blink: 0 };
        if (t > 15.3) { const d = smoother(ramp(t, 15.3, 15.7)); face = { look: .65, expr: 'tired', blink: .5 * d }; base.lean = 9 + 4 * d; }
      }
    } else if (sec === 2) {
      if (t < 18.35) {
        // a yawn (16.3 - 17.1), then the head drops ("düşüyor") and snaps back up
        const yw = smoother(ramp(t, 16.25, 16.5)) * (1 - smoother(ramp(t, 17.0, 17.25)));
        const drop = smoother(ramp(t, 17.55, 17.85)) * (1 - smoother(ramp(t, 17.92, 18.02)));
        base.lean = 9 - 7 * yw + 24 * drop; base.head = -14 * drop;
        const J = joints(base), M = mouthOf(J, .6);
        pose = { ...base, arms: [playArms(base, t, { click: .2 })[0], yw > .05 ? armTo(base, [M[0] + .12 * yw, M[1] - .05]) : playArms(base, t)[1]] };
        face = { look: .6, expr: yw > .3 ? 'yawn' : drop > .3 ? 'happy' : t > 17.95 && t < 18.3 ? 'surprised' : 'tired', blink: 0 };
      } else if (t < 20.95) {
        // the energy drink: pick it up (18.7 - 19.0), crack it open (19.45), one long gulp (20.2), set it down (20.65 - 20.95)
        const a = mugPose(base, .7, t, 20.2, {});
        const desk = toHU([CAN20[0] + .02, O.DESK.top + .07]), rest = joints(base).sh.map((v, i) => v + [.64, -.46][i]);
        const kin = smoother(ramp(t, 18.6, 18.95)), kout = smoother(ramp(t, 20.65, 20.95));
        let arms = a.pose.arms;
        if (kin < 1) arms = [armTo(base, desk.map((v, i) => lerp(v, rest[i], kin))), playArms(base, t)[1]];
        else if (kout > 0) arms = [armTo(base, rest.map((v, i) => lerp(v, desk[i], kout))), playArms(base, t)[1]];
        const open = pulse(t, 19.45, .18);
        if (t > 19.15 && t < 19.75) arms = [arms[0], armTo(base, [rest[0] - .18, rest[1] + .3 - open * .05])];
        W.held = t > 18.9 && t < 20.9 ? { kind: 'can', tilt: a.held.tilt * 1.3, fizz: ramp(t, 19.45, 19.6) * (1 - ramp(t, 19.9, 20.1)) } : null;
        pose = { ...base, arms };
        face = { look: .7, expr: a.k > .45 ? 'happy' : t > 19.45 && t < 19.7 ? 'grin' : 'smile', blink: blinkAt(t, 2) };
      } else {
        // the racing heart: he plays on, tense
        pose = { ...base, lean: 12, arms: playArms({ ...base, lean: 12 }, t) }; face = { look: .7, expr: 'grin', blink: blinkAt(t, 3) };
        const J = joints(pose), ch = [J.neck[0] * .7 + J.hip[0] * .3 + .12, J.neck[1] * .7 + J.hip[1] * .3];
        W.heart.visible = true; W.heart.position.set(ME.x + ch[0] * hu, ch[1] * hu, ME.z + .04);
        const beat = (t - 20.8) % .43, k = Math.exp(-beat / .09) + .6 * Math.exp(-Math.max(0, beat - .14) / .07) * (beat > .14 ? 1 : 0);
        W.heart.scale.setScalar(.8 + .3 * k); W.heart.material.opacity = .25 + .5 * k;
      }
    } else if (sec === 3) {
      pose = { ...base, lean: 4, head: 4, arms: playArms({ ...base, lean: 4 }, t, { click: .3 }) }; face = { look: .7, expr: 'tired', blink: .3 };
    } else if (sec === 4) {
      if (name === 'mikro') {
        // micro sleep: eyes open, nobody home; the game is lost; at 36.25 he jolts
        const nod = smoother(ramp(t, 33.0, 36.0));
        base.lean = 9 + 6 * nod; base.head = -8 * nod;
        pose = { ...base, arms: playArms(base, 32.85, { click: 0 }) }; face = { look: .55, expr: 'neutral', blink: 0 };
        if (t > 36.2) face.expr = 'surprised';
      } else if (name === 'irkilme') {
        pose = { ...base, arms: playArms(base, t) }; face = { look: .7, expr: t < 36.75 ? 'surprised' : 'smile', blink: blinkAt(t, 4) };
      } else { pose = { ...base, arms: playArms(base, t) }; face = { look: .7, expr: 'neutral', blink: 0 }; }
    } else {
      // 50 h: trembling hands, a throbbing head; the shadow; the last coffee; the fall
      const tr = 1;
      if (t < 44.3) {
        pose = { ...base, lean: 13, head: -4, arms: playArms({ ...base, lean: 13, head: -4 }, t, { tremble: tr, click: .5 }) }; face = { look: .65, expr: 'tired', blink: .25 };
        if (name === 'kose' && t > 41.0) face = { look: -.3, expr: 'surprised', blink: 0 };
        if (name === 'titreme') { W.rings.visible = true; const J = joints(pose); W.rings.position.set(ME.x + J.head[0] * hu, J.head[1] * hu, ME.z + .05);
          const P2 = W.rings.userData.paint; O.rings(P2.g, P2.w, P2.h, [39.5, 39.95, 40.35].map(a => (t - a) / .6)); P2.tex.needsUpdate = true; }
      } else if (t < 48.6) {
        // reach for the last mug (44.6 - 45.8), it slips (46.45) and falls in slow motion; it breaks at 48.15
        base.lean = 18; const J = joints(base);
        const mugAt = toHU([MUG50[0] + .03, O.DESK.top + .05]), lift = toHU([MUG50[0] + .01, O.DESK.top + .14]);
        const kr = smoother(ramp(t, 44.6, 45.8)), kl = smoother(ramp(t, 45.85, 46.35));
        const restH = J.sh.map((v, i) => v + [.45, -.5][i]);
        let hand = restH.map((v, i) => lerp(v, mugAt[i], kr)); hand = hand.map((v, i) => lerp(v, lift[i], kl));
        const shake = .035 * (1 + kl); hand[0] += Math.sin(t * 53) * shake; hand[1] += Math.sin(t * 41 + 2) * shake;
        if (t > 46.45) hand[1] += .04 * Math.sin((t - 46.45) * 3);
        pose = { ...base, arms: [armTo(base, hand), playArms(base, t, { tremble: 1, click: 0 })[1]] };
        W.held = t > 45.8 && t < 46.45 ? { kind: 'mug', tilt: 0, steam: .6, t } : null;
        face = { look: .6, expr: 'tired', blink: .35 };
        if (t > 46.45) {
          face.expr = 'surprised';
          const hw = [ME.x + hand[0] * hu - .1, hand[1] * hu], f = smoother(ramp(t, 46.45, 48.15));
          W.fallMug.visible = t < 48.15;
          W.fallMug.position.set(lerp(hw[0], .22, f), lerp(hw[1] - .02, .05, f * f * (1.2 - .2 * f)), lerp(ME.z, -1.62, f));
          W.fallMug.rotation.z = f * 2.2;
        }
      } else if (t < 50.35) {
        pose = { ...base, lean: 14, head: -6, arms: [armTo(base, toHU([.1, .82])), playArms(base, t, { tremble: 1, click: 0 })[1]] };
        face = { look: .6, expr: 'tired', blink: .5 + .3 * ramp(t, OFF, OFF + .8) };
      } else {
        // he slumps (50.4 - 51.3) and slides from the chair to the floor (51.4 - 52.6); then he sleeps
        const sl = smoother(ramp(t, 50.4, 51.3)), fa = smoother(ramp(t, 51.4, 52.6));
        const lie = { sit: 1 - fa, lean: lerp(9 + 22 * sl, 0, fa), head: -14 * sl * (1 - fa), legs: [[lerp(0, 22, fa), lerp(0, -38, fa)], [lerp(6, 10, fa), lerp(-4, -18, fa)]],
          arms: [[lerp(10, 8, fa), lerp(-10, 12, fa)], [lerp(0, 4, fa), lerp(-5, 16, fa)]], hipY: 0 };
        const br = t > 52.6 ? Math.sin((t - 52.6) * Math.PI * 2 / 2.1) : 0;
        lie.lean += br * 1.2;
        pose = lie; face = { look: .3, expr: 'happy', blink: 1 };
        W.me.mesh.rotation.z = fa * Math.PI / 2;
        W.me.mesh.position.set(ME.x + .25 * fa, .5 * hu * fa * Math.sin(fa * Math.PI / 2), ME.z + .3 * fa);
        if (t > 54.2) { W.zed.visible = true; const a = (t - 54.2) % 2.4 / 2.4; W.zed.position.set(ME.x - 1.0 + a * .12, .45 + a * .45, ME.z + .35); W.zed.scale.setScalar(.6 + a * .8);
          O.zed(W.zed.userData.paint.g, W.zed.userData.paint.w, W.zed.userData.paint.h, Math.min(1, a * 4) * (1 - a)); W.zed.userData.paint.tex.needsUpdate = true; }
      }
    }
    W.me.set(pose || { ...base, arms: playArms(base, t) }, face);
    // the hero for the focus
    const J = joints(W.me.pose), hd = new THREE.Vector3(W.me.mesh.position.x + J.head[0] * hu, J.head[1] * hu, ME.z);
    const hand = new THREE.Vector3(ME.x + J.arms[0][2][0] * hu, J.arms[0][2][1] * hu, ME.z);
    const SUB = { acilis: [hd, 8, 3], baslik: [W.scrCen, 10, 2], saat: [new THREE.Vector3(.95, 2.55, -2.97), 14, .6], yuz: [hd, 16, .5], eller: [new THREE.Vector3(.05, .9, -2.0), 14, .9],
      gozler: [hd, 16, .4], kahve: [hd, 12, 1.2], masa: [new THREE.Vector3(.1, .9, -1.95), 12, 1.2], esneme: [hd, 14, .7], kutu: [hand, 16, .5], kalp: [hd, 14, .7],
      bulanik: [W.scrCen, 26, .05], mouse: [hand, 16, .45], mikro: [hd, 18, .3], irkilme: [hd, 12, 1.4], titreme: [hand, 16, .5],
      kose: [new THREE.Vector3(-2.6, 1.3, -2.96), 18, .8], mont: [new THREE.Vector3(-2.6, 1.3, -2.96), 12, .8], uzanis: [hand, 14, .6],
      dusus: [W.fallMug.visible ? W.fallMug.position.clone() : new THREE.Vector3(.22, .05, -1.62), 18, .45], ekran: [hd, 14, .8], yigilma: [hd, 12, 1.5], son: [hd, 12, 1.4] };
    [subj, coc, range] = SUB[name];
    if (name === 'bulanik') look.nearK = .1;
    if (name === 'kose' || name === 'mont') look.nearK = 3;
    if (name === 'son') look.fade = smoother(ramp(t, 57.1, 58.0));
    look.lift = on > .5 ? [.045, .038, .062] : [.04, .04, .07];
    if (on < .5) { look.sat = .8; look.gain = [.86, .9, 1.05]; }
  }

  if (W.C.visible) {
    // ---- the bathroom: he runs in, splashes cold water on his face, slaps himself, shouts at the mirror
    tintGroup(W.C, BATH_T);
    W.meB.mesh.material.color.copy(new THREE.Color('#ffffff').lerp(BATH_T, .25)); W.refl.mesh.material.color.copy(new THREE.Color('#9aa8c8').lerp(new THREE.Color('#4a5878'), .3));
    W.stream.visible = t > 25.75; W.stream.material.opacity = .7;
    const bulbFl = 1 + .06 * Math.sin(t * 50) * Math.sin(t * 7);
    W.bulbG.material.opacity = .55 * bulbFl; W.bpool.material.opacity = .4 * bulbFl;
    let x = -.05, pose, face;
    const stand = { lean: 4, legs: [[4, 0], [-4, 0]] };
    if (t < 25.75) {
      const k = ramp(t, 24.8, 25.75); x = lerp(-1.4, -.05, smoother(k));
      pose = { ...walk(t * 2.6, k < 1 ? 1.15 : 0), lean: 12 }; face = { look: .5, expr: 'tired', blink: 0 };
    } else if (t < 27.25) {
      // bend over the sink, cup water, splash it on the face ("çarpıyor" 26.43)
      const bend = smoother(ramp(t, 25.75, 26.0)), up = smoother(ramp(t, 26.2, 26.43)) * (1 - smoother(ramp(t, 26.75, 27.0)));
      const base = { ...stand, lean: 4 + 22 * bend - 10 * up }, J = joints(base), M = mouthOf(J, .5);
      const basin = [(.42 - x) / hu, .95 / hu];
      const tgt = [lerp(basin[0], M[0] + .05, up), lerp(basin[1], M[1] + .08, up)];
      pose = { ...base, arms: [armTo(base, tgt), armTo(base, [tgt[0] - .12, tgt[1] - .04])] };
      face = { look: .45, expr: up > .5 ? 'happy' : t > 26.9 ? 'surprised' : 'tired', blink: 0 };
    } else if (t < 28.85) {
      // the slap: the hand winds out (28.0 - 28.3) and hits the cheek at 28.35; the head jerks
      const wind = smoother(ramp(t, 27.95, 28.25)), hit = smoother(ramp(t, 28.25, 28.35)), after = ramp(t, 28.35, 28.8);
      const base = { ...stand, lean: 2 - 6 * pulse(t, 28.4, .1) }, J = joints(base), cheek = [J.head[0] + .3, J.head[1] - .12];
      const out = [J.sh[0] + .75, J.sh[1] + .2];
      const tgt = hit > 0 ? [lerp(out[0], cheek[0], hit), lerp(out[1], cheek[1], hit)] : [lerp(J.sh[0] + .5, out[0], wind), lerp(J.sh[1] - .6, out[1], wind)];
      if (after > .5) { tgt[0] = lerp(cheek[0], J.sh[0] + .5, smoother((after - .5) * 2)); tgt[1] = lerp(cheek[1], J.sh[1] - .6, smoother((after - .5) * 2)); }
      pose = { ...base, arms: [armTo(base, tgt), [-8, -4]] };
      face = { look: lerp(.5, -.2, pulse(t, 28.42, .12)), expr: t > 28.33 && t < 28.6 ? 'surprised' : t > 28.6 ? 'smug' : 'tired', blink: 0 };
    } else {
      // "Uyumak yok!": fists up
      const k = smoother(ramp(t, 28.9, 29.1)), talk = t > 29.07 && t < 30.1 && Math.sin(t * 30) > -.3;
      pose = { ...stand, lean: -2, arms: [[lerp(8, 48, k), lerp(4, 112, k)], [lerp(-8, 38, k), lerp(-4, 118, k)]] };
      face = { look: .4, expr: talk ? 'o' : 'smug', blink: 0 };
    }
    W.meB.at(x, 0, -.62).set(pose, face);
    W.refl.at(x + .02, 0, -1.78).set(pose, face);                // the mirror on the back wall shows him from behind the glass
    // drops of water flying off his face after the splash
    const dt = t - 26.43; W.drops.visible = dt > 0 && dt < .9;
    if (W.drops.visible) { const J = joints(W.meB.pose), P2 = W.drops.userData.paint, R = rng(4);
      W.drops.position.set(100 + x + J.head[0] * hu, J.head[1] * hu, -.58);
      O.drops(P2.g, P2.w, P2.h, Array.from({ length: 16 }, () => { const a = R() * 6.28, v = .15 + R() * .3; return [.5 + Math.cos(a) * v * dt * 1.4, .5 - Math.sin(a) * v * dt * 1.4 + 1.6 * dt * dt * .5, .008 + R() * .01]; })); P2.tex.needsUpdate = true; }
    const J = joints(W.meB.pose), hd = new THREE.Vector3(100 + x + J.head[0] * hu, J.head[1] * hu, -.62);
    const L = { banyo: [hd, 10, 2], su: [hd, 14, .6], ayna: [hd, 14, .9], aynayakin: [hd, 16, .5] };
    [subj, coc, range] = L[name];
    Object.assign(look, { sat: .82, tint: [.97, 1.0, 1.06], vignette: .58 });
  }

  // focus: the distance to the subject along the view, every frame (it follows the hero when the camera moves)
  const fwd = cam.getWorldDirection(new THREE.Vector3());
  const d = Math.max(.3, subj.clone().sub(cam.position).dot(fwd));
  look.focus = d; look.coc = coc; look.range = range * Math.max(.4, d / 1.5); look.nearK = look.nearK ?? 2;
  if (name === 'bulanik') { look.focus = d * .55; look.coc = 13; }                 // the screen itself is out of focus
  if (name === 'mikro') { look.vignette = .62 + .12 * smoother(ramp(t, 33, 35.5)) * (1 - ramp(t, 36.2, 36.3)); }
  if (name === 'baslik') look.bloom = .9;
  return look;
}

// ------------------------------------------------------------------ 2D overlay (1080 x 1920): the hour counter, the pile, captions, title
const FONT = "'Inter Display'";
const glowText = (g, txt, x, y, size, col = '#ffb45a', blur = 26, weight = 900, align = 'center', a = 1, stroke = 0) => {
  g.save(); g.globalAlpha = a; g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (stroke) { g.lineJoin = 'round'; g.lineWidth = stroke; g.strokeStyle = 'rgba(8,6,14,.85)'; g.strokeText(txt, x, y); }
  g.shadowColor = col; g.shadowBlur = blur; g.fillStyle = col; g.fillText(txt, x, y); g.shadowBlur = 0; g.fillStyle = mix(col, '#ffffff', .3); g.fillText(txt, x, y); g.restore();
};
function cupIcon(g, x, y, s, col) { g.fillStyle = col; g.strokeStyle = col; g.lineWidth = s * .12; g.beginPath(); g.roundRect(x, y, s * .7, s * .8, [2, 2, s * .18, s * .18]); g.fill(); g.beginPath(); g.arc(x + s * .74, y + s * .38, s * .18, -1.4, 1.4); g.stroke(); }
function canIcon(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, s * .5, s * .9, s * .08); g.fill(); g.fillStyle = 'rgba(10,8,16,.8)'; g.beginPath(); g.moveTo(x + s * .3, y + s * .2); g.lineTo(x + s * .14, y + s * .5); g.lineTo(x + s * .26, y + s * .5); g.lineTo(x + s * .2, y + s * .75); g.lineTo(x + s * .38, y + s * .42); g.lineTo(x + s * .26, y + s * .42); g.closePath(); g.fill(); }

export function overlay(g, t, ctx, look) {
  const kT = look?.tight ?? 0, dy = (BARS.tight - BARS.rest) * kT, C = c => tightColor(c, kT);
  const fadeAll = 1 - (look?.fade ?? 0);
  // ---- the hour counter, top right; it rolls to the next hour count on each section cut
  const a = ramp(t, .7, 1.2) * fadeAll;
  if (a > 0) {
    const sec = secAt(t + ROLL / 2), t0 = SEC[sec][0] - ROLL / 2, from = sec ? SEC[sec - 1][1] : 0, to = SEC[sec][1];
    const k = sec ? smoother(ramp(t, t0, t0 + ROLL)) : 1, v = Math.round(lerp(from, to, k)), rolling = k > 0 && k < 1;
    const x = 1012, y = 62 + 205 + dy, jit = rolling ? Math.sin(t * 90) * 10 : 0;
    g.save(); g.globalAlpha = a;
    g.fillStyle = 'rgba(12,9,22,.42)'; g.beginPath(); g.roundRect(x - 305, y - 170, 335, 320, 26); g.fill();
    if (rolling) { glowText(g, String(v), x + jit - 8, y, 168, C('#ff5a7a'), 0, 900, 'right', .5); glowText(g, String(v), x - jit + 8, y, 168, C('#5ad0ff'), 0, 900, 'right', .5); }
    glowText(g, String(v), x + jit * .3, y, 168, C('#ffb04f'), 34, 900, 'right');
    glowText(g, 'SAAT UYANIK', x, y + 50, 34, C('#f6e7cf'), 10, 800, 'right');
    // the pile: mugs and cans so far
    const nc = cupsAt(t), nk = cansAt(t), iy = y + 78, col = C('#f6e7cf');
    cupIcon(g, x - 282, iy, 52, col); glowText(g, `×${nc}`, x - 150, iy + 44, 48, col, 8, 900, 'right');
    canIcon(g, x - 120, iy - 4, 58, col); glowText(g, `×${nk}`, x, iy + 44, 48, col, 8, 900, 'right');
    g.restore();
  }
  // ---- the title card (over the dark room, on "neler gelir?")
  const ta = smoother(ramp(t, 3.75, 4.3)) * (1 - ramp(t, 5.55, 5.8));
  if (ta > 0) {
    const sp = 1 - smoother(ramp(t, 3.75, 4.9)), y0 = 520;
    g.save(); g.globalAlpha = ta;
    g.letterSpacing = `${6 + sp * 16}px`; glowText(g, '50 SAAT UYKUSUZ', 540, y0, 54, '#f6e7cf', 16, 900, 'center', 1, 0);
    g.letterSpacing = `${2 + sp * 12}px`; glowText(g, 'UYKUYLA', 540, y0 + 170, 156, '#ffb04f', 40, 900);
    glowText(g, 'SAVAŞ', 540, y0 + 330, 156, '#ffb04f', 40, 900);
    g.globalAlpha = ta * .8; g.fillStyle = '#f6e7cf'; g.fillRect(540 - 260 * ta, y0 + 372, 520 * ta, 4);
    g.letterSpacing = '8px'; g.font = `800 28px 'Inter'`; g.textAlign = 'center'; g.fillText('BİR ÇÖP ADAM HİKÂYESİ', 540, y0 + 420);
    g.restore();
  }
  // ---- captions: the line being spoken, word by word; the word being said lights up
  const L = VO.find(L => t >= L.start - .05 && t < L.start + L.dur + .2);
  if (L && fadeAll > .02) {
    const words = L.text.split(' '), size = 68, maxW = 960, yb = 1380;
    g.save(); g.font = `900 ${size}px ${FONT}`; g.textBaseline = 'alphabetic';
    const rows = [[]]; let w = 0; const sp = g.measureText(' ').width;
    words.forEach((wd, i) => { const ww = g.measureText(wd).width; if (w + ww > maxW && rows[rows.length - 1].length) { rows.push([]); w = 0; } rows[rows.length - 1].push(i); w += ww + sp; });
    const cur = L.words.reduce((k, wt, i) => t >= wt - .03 ? i : k, -1);
    const say = L.kim === 'oyuncu';
    rows.forEach((row, r) => {
      const rw = row.reduce((s2, i) => s2 + g.measureText(words[i]).width, 0) + sp * (row.length - 1);
      let x = 540 - rw / 2; const y = yb - (rows.length - 1 - r) * (size * 1.12) + dy * .5;
      for (const i of row) {
        const wd = words[i], ww = g.measureText(wd).width, on = i === cur, seen = i <= cur;
        const pop = on ? 1 + .08 * Math.exp(-(t - L.words[i]) / .12) : 1;
        g.save(); g.translate(x + ww / 2, y); g.scale(pop, pop); g.globalAlpha = (seen ? 1 : .55) * fadeAll;
        g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = 'rgba(6,4,12,.92)'; g.textAlign = 'center'; g.strokeText(wd, 0, 0);
        g.fillStyle = C(on ? '#ffb04f' : say ? '#ffe0b0' : '#ffffff'); if (on) { g.shadowColor = C('#ff9a3c'); g.shadowBlur = 18; }
        g.fillText(wd, 0, 0); g.restore();
        x += ww + sp;
      }
    });
    g.restore();
  }
}
