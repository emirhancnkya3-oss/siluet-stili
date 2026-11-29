// Brandon : "Bir film setinde, kurusıkı olması gereken bir silah…" A 55.6-second short (9:16, 24 fps) about a real and
// painful event: Brandon Lee's death on a film set in 1993. Respectful and slow. Nobody is drawn as himself (plain
// silhouettes with name labels); no film title, costume or logo; no gun pointed at anyone, no shot, no blood: the moment
// itself is only a white flash and darkness. The voice (ElevenLabs) is cut by voice/kes.py.
import * as THREE from 'three';
import { card, lerp, clamp01, smoother, ramp, rng, mix } from '/engine/src/layer.js';
import { Stick, joints } from '/engine/src/stick.js';
import { CamPath } from '/engine/src/camera.js';
import { BARS, tightAt, barCues, tightColor } from '/engine/src/bars.js';
import * as S from './sahne.js';

export const NAME = 'brandon'; export const FPS = 24; export const DUR = 55.62;
export const SIZE = [1080, 1920];
export const LINES = [];
export const CUES = [];
let VO = [];

const SH = [[0, 'set'], [3.85, 'isik'], [6.3, 'yil'], [10.3, 'brandon'], [14.65, 'baba'], [17.7, 'plan'], [19.9, 'takvim'], [21.65, 'monitor'],
  [24.5, 'fisek'], [26.9, 'bilinmeyen'], [29.1, 'namlu'], [37.85, 'kararma'], [39.6, 'sandalye'], [43.4, 'perde'], [45.4, 'yirmi'], [48.9, 'mezar']];
const SET = { set: 'A', isik: 'A', brandon: 'A', plan: 'A', monitor: 'A', sandalye: 'A', yil: 'B', baba: 'B', takvim: 'B', fisek: 'B', bilinmeyen: 'B', namlu: 'B', perde: 'B', yirmi: 'B', kararma: 'B', mezar: 'C' };
const shotAt = t => { let i = 0; while (i + 1 < SH.length && SH[i + 1][0] <= t) i++; return i; };
const TIGHT = [[29.1, 37.85]];
const FLASH = 37.85;                                     // "fırlatıyor": a white flash, then darkness

const W = {};
const hu = 1.74 / 4.45;
const STUDIO_T = new THREE.Color('#7a7898'), CARD_T = new THREE.Color('#ffffff'), RAIN_T = new THREE.Color('#9aa2b0');
const tintGroup = (grp, col) => grp.traverse(o => { if (o.isMesh && !o.userData.keep && o.material.color) o.material.color.copy(col); });
const person = (parent, opt) => new Stick(parent, Object.assign({ order: 14, height: 1.78, px: 260, rim: '#ffe0b8', rimDir: [1, -.3], rimW: .035, hoodBack: false, strings: false }, opt));
const boom = (g, J, tx, ty, px, sil, when) => {                    // the boom operator's pole and microphone
  if (when !== 'front') return; const h = J.arms[0][2], u = px; g.save(); g.strokeStyle = sil ? '#000' : '#2a2632'; g.lineWidth = .06 * u; g.lineCap = 'round';
  g.beginPath(); g.moveTo(tx(h[0]) - .6 * u, ty(h[1]) + .6 * u); g.lineTo(tx(h[0]) + 2.6 * u, ty(h[1]) - 1.4 * u); g.stroke();
  g.fillStyle = sil ? '#000' : '#4a4652'; g.beginPath(); g.ellipse(tx(h[0]) + 2.75 * u, ty(h[1]) - 1.45 * u, .3 * u, .12 * u, -.45, 0, 7); g.fill(); g.restore();
};
function headTop(st) { const J = joints(st.pose); st.mesh.updateMatrixWorld(); return st.mesh.localToWorld(new THREE.Vector3(J.head[0] * hu, (J.head[1] + .6) * hu, 0)); }

export async function setup(ctx) {
  const { scene } = ctx;
  await document.fonts.load("900 64px 'Inter Display'"); await document.fonts.load("800 64px 'Inter'");
  VO = await (await fetch(ctx.base + 'voice/satirlar.json')).json();
  LINES.push(...VO.map(L => [L.id, L.start]));

  // ---------------------------------------------------------------- A: the studio at night
  const A = new THREE.Group(); scene.add(A); W.A = A;
  card(A, 14, 6, S.drapes, { pos: [0, 3, -4], px: 60, order: 2 });
  card(A, 14, 8, S.stageFloor, { pos: [0, 0, -.5], rot: [-Math.PI / 2, 0, 0], px: 60, order: 4 });
  card(A, .8, 2.8, (g, w, h) => S.lightStand(g, w, h, 1), { pos: [-2.3, 1.4, -2.7], px: 200, order: 8 });
  card(A, .8, 2.8, (g, w, h) => S.lightStand(g, w, h, -1), { pos: [2.4, 1.4, -2.9], px: 200, order: 8 });
  W.beams = [[-2.1, 2.6, -2.65, -.55], [2.2, 2.6, -2.85, .55]].map(([x, y, z, r]) => { const m = card(A, 2.2, 3.4, S.cone, { pos: [x, y - 1.6, z], px: 60, add: true, order: 9 }); m.rotation.z = r; m.userData.keep = true; return m; });
  W.pool = card(A, 3.2, 2.2, (g, w, h) => S.glow(g, w, h, '255,220,170', .1), { pos: [0, .01, -2.0], rot: [-Math.PI / 2, 0, 0], px: 40, add: true, order: 5 }); W.pool.userData.keep = true;
  W.haze = card(A, 9, 5, (g, w, h) => S.glow(g, w, h, '200,190,220', .05), { pos: [0, 2.2, -3.2], px: 20, add: true, order: 3 }); W.haze.userData.keep = true;
  W.cam = card(A, .9, 1.9, S.filmCamera, { pos: [1.3, .95, -1.0], px: 300, order: 12 });
  W.tally = card(A, .25, .25, (g, w, h) => S.glow(g, w, h, '255,60,50', .2), { pos: [1.42, 1.64, -.98], px: 200, add: true, order: 13 }); W.tally.userData.keep = true;
  W.chair = card(A, .75, 1.0, S.canvasChair, { pos: [-.7, .5, -1.3], px: 400, order: 10 });
  card(A, .75, 1.0, S.canvasChair, { pos: [-1.5, .5, -1.45], px: 300, order: 10 });
  W.chairLight = card(A, 2.0, 2.6, S.cone, { pos: [-.7, 1.6, -1.35], px: 60, add: true, order: 11 }); W.chairLight.userData.keep = true;
  W.chairPool = card(A, 2.0, 1.4, (g, w, h) => S.glow(g, w, h, '255,220,170', .1), { pos: [-.7, .012, -1.3], rot: [-Math.PI / 2, 0, 0], px: 40, add: true, order: 5, opacity: .8 }); W.chairPool.userData.keep = true;
  W.board = card(A, .9, 1.6, null, { pos: [-2.0, .8, -1.7], px: 500, order: 10 });
  W.mon = card(A, .7, 1.5, null, { pos: [1.7, .75, .2], px: 600, order: 12 });
  W.clap = card(A, .5, .45, null, { pos: [0, 1.3, .55], px: 900, order: 30 });
  W.actor = person(A, { hood: '#6a7484', hoodDark: '#4a5262', px: 300 });                  // plain clothes: a stand-in, not a likeness
  W.actor.at(0, 0, -2.0).set({ lean: 0, arms: [[6, 4], [-6, -4]] }, { look: .2, expr: 'neutral', blink: 0 });
  W.crew = [person(A, { hood: '#3a3a44', hoodDark: '#26262e', hat: 'cap', hatColor: '#3a3a44', extra: boom }), person(A, { hood: '#3a3a44', hoodDark: '#26262e', hat: 'beanie', hatColor: '#4a4a56' })];
  W.crew[0].at(-1.5, 0, -2.4).set({ lean: -4, arms: [[150, 10], [130, 30]] }, { look: .5, expr: 'neutral' });
  W.crew[1].at(1.85, 0, -1.1, true).set({ lean: 6, arms: [[60, 40], [40, 50]] }, { look: .5, expr: 'neutral' });

  // ---------------------------------------------------------------- B: the info card (x = 100)
  const B = new THREE.Group(); B.position.set(100, 0, 0); scene.add(B); W.B = B;
  card(B, 14, 22, S.cardBg, { pos: [0, 0, -7], px: 30, order: 0 });
  W.info = card(B, 5.6, 9.9, null, { pos: [0, 0, -6], px: 190, order: 2 }); W.infoKey = '';
  W.father = person(B, { hood: '#3a3440', hoodDark: '#24202a', px: 300, rim: '#ffd8a0', rimDir: [-1, -.2] });
  W.son = person(B, { hood: '#3a3440', hoodDark: '#24202a', px: 300, height: 1.05, rim: '#ffd8a0', rimDir: [1, -.2] });
  W.father.at(-.42, -3.48, -5.5).set({ sit: 0, lean: 18, legs: [[78, -118], [-8, -92]], hipY: -.62, arms: [[40, 50], [20, 60]], head: -6 }, { look: .5, expr: 'smile', blink: 0 });
  W.son.at(.38, -3.48, -5.5, true).set({ lean: -2, arms: [[50, 40], [10, 10]] }, { look: .5, expr: 'grin', blink: 0 });

  // ---------------------------------------------------------------- C: the cemetery in the rain (x = 200)
  const C = new THREE.Group(); C.position.set(200, 0, 0); scene.add(C); W.C = C;
  card(C, 60, 30, S.greySky, { pos: [0, 12, -40], px: 12, order: 0 });
  card(C, 50, 8, (g, w, h) => S.pines(g, w, h, 3, '#3a4448'), { pos: [0, 4, -30], px: 20, order: 1 });
  card(C, 30, 6, (g, w, h) => S.pines(g, w, h, 9, '#2a3236'), { pos: [0, 3, -14], px: 30, order: 2 });
  card(C, 40, 30, S.grass, { pos: [0, 0, -8], rot: [-Math.PI / 2, 0, 0], px: 25, order: 3 });
  W.stones = [card(C, .7, 1.0, (g, w, h) => S.stone(g, w, h, '#8a8e96'), { pos: [-.48, .5, -3], px: 400, order: 6 }), card(C, .7, 1.0, (g, w, h) => S.stone(g, w, h, '#7e828a'), { pos: [.48, .5, -3], px: 400, order: 6 })];
  for (const [x, z] of [[-3.2, -6], [2.8, -7], [-5.5, -9], [5.0, -10]]) card(C, .6, .85, S.stone, { pos: [x, .42, z], px: 200, order: 5 });

  // ---------------------------------------------------------------- cameras
  const a = (x, y, z) => [x, y, z], b = (x, y, z) => [x + 100, y, z], c = (x, y, z) => [x + 200, y, z];
  W.path = new CamPath([
    { t: 0, pos: a(0, 1.4, 1.7), look: a(0, 1.2, -3), fov: 50, push: 1.0 },
    { t: 3.85, move: 'cut', pos: a(.45, 1.5, .5), look: a(1.25, 1.45, -1.0), fov: 40, push: 1.4 },
    { t: 6.3, move: 'cut', pos: b(0, 0, 4), look: b(0, 0, -6), fov: 56, push: .8 },
    { t: 10.3, move: 'cut', pos: a(0, 1.45, 2.6), look: a(0, 1.2, -2.0), fov: 46, push: 1.0 },
    { t: 14.65, move: 'cut', pos: b(0, -2.4, -1.3), look: b(0, -2.6, -5.5), fov: 40, push: .8 },
    { t: 17.7, move: 'cut', pos: a(-1.9, 1.15, .6), look: a(-2.0, 1.05, -1.7), fov: 44, push: 1.0 },
    { t: 19.9, move: 'cut', pos: b(0, 0, 4), look: b(0, 0, -6), fov: 56, push: 1.0 },
    { t: 21.65, move: 'cut', pos: a(1.75, 1.35, 2.1), look: a(1.7, 1.1, .2), fov: 40, push: 1.0 },
    { t: 24.5, move: 'cut', pos: b(0, 0, 4), look: b(0, 0, -6), fov: 56, push: .8 },
    { t: 26.9, move: 'cut', pos: b(0, 0, 4), look: b(0, 0, -6), fov: 56, push: .6 },
    { t: 29.1, move: 'cut', pos: b(0, 0, 4), look: b(0, 0, -6), fov: 56, push: 2.4 },
    { t: 37.85, move: 'cut', pos: b(0, 0, 4), look: b(0, 0, -6), fov: 40 },
    { t: 39.6, move: 'cut', pos: a(-.45, 1.1, 1.1), look: a(-.7, .65, -1.3), fov: 42, push: 1.2 },
    { t: 43.4, move: 'cut', pos: b(0, 0, 4), look: b(0, 0, -6), fov: 56, push: .8 },
    { t: 45.4, move: 'cut', pos: b(0, 0, 4), look: b(0, 0, -6), fov: 56, push: .8 },
    { t: 48.9, move: 'cut', pos: c(0, 1.25, 1.4), look: c(0, .7, -3), fov: 44, push: -1.2, drift: [0, .05, .22] },
  ], { fps: FPS });

  CUES.push({ t: .25, s: 'klaket' }, { t: FLASH, s: 'flas' }, { t: 48.9, s: 'yagmur' });
  CUES.push(...barCues(TIGHT));
  ctx.W = W;
}

export function frame(t, ctx) {
  const { cam } = ctx, s = shotAt(t), name = SH[s][1], set = SET[name];
  W.A.visible = set === 'A'; W.B.visible = set === 'B'; W.C.visible = set === 'C';
  const look = { bars: BARS.rest, tight: tightAt(t, TIGHT, FPS), vignette: .66, vigSize: 1, grain: .024, bloom: .65, bloomAt: .8, sat: .82, contrast: 1.02, lift: [.04, .036, .055] };
  W.path.apply(cam, t); cam.updateMatrixWorld();
  W.labels = [];
  const f = 1920 / (2 * Math.tan(cam.fov * Math.PI / 360));
  const proj = v => { const n = v.clone().project(cam); return { x: (n.x + 1) / 2 * 1080, y: (1 - n.y) / 2 * 1920 }; };
  let subj = new THREE.Vector3(), coc = 10, range = 1.5;

  if (W.A.visible) {
    tintGroup(W.A, STUDIO_T);
    const ppl = new THREE.Color('#ffffff').lerp(STUDIO_T, .25);
    for (const st of [W.actor, ...W.crew]) { st.mesh.material.color.copy(ppl); st.mesh.visible = name === 'brandon'; }
    W.tally.material.opacity = .6 + .4 * Math.sin(t * 3);
    W.beams.forEach(b => { b.visible = name !== 'sandalye'; b.material.opacity = .45; }); W.pool.material.opacity = name === 'sandalye' ? 0 : .5; W.haze.material.opacity = .25;
    W.chairLight.visible = name === 'sandalye'; W.chairLight.material.opacity = .95; W.chairPool.visible = name === 'sandalye';
    // the clapperboard: it snaps shut in the first frames and is pulled out of the frame
    W.clap.visible = name === 'set';
    if (W.clap.visible) { const P = W.clap.userData.paint; S.clapper(P.g, P.w, P.h, smoother(ramp(t, .1, .25))); P.tex.needsUpdate = true; W.clap.position.y = 1.3 - 1.4 * smoother(ramp(t, 1.0, 1.7)); }
    if (name === 'plan') { const P = W.board.userData.paint; S.board(P.g, P.w, P.h, 1); P.tex.needsUpdate = true; }
    if (name === 'monitor') { const P = W.mon.userData.paint; S.monitor(P.g, P.w, P.h, t); P.tex.needsUpdate = true; }
    if (t < 1) { const P = W.board.userData.paint; S.board(P.g, P.w, P.h, 1); P.tex.needsUpdate = true; const M = W.mon.userData.paint; S.monitor(M.g, M.w, M.h, 0); M.tex.needsUpdate = true; }
    const L = { set: [t < 1.0 ? new THREE.Vector3(0, 1.3, .55) : new THREE.Vector3(0, 1.2, -2.5), 12, 1.5], isik: [new THREE.Vector3(1.3, 1.45, -1.0), 14, .6], brandon: [new THREE.Vector3(0, 1.5, -2.0), 10, 1.5],
      plan: [new THREE.Vector3(-2.0, 1.1, -1.7), 14, .6], monitor: [new THREE.Vector3(1.7, 1.25, .2), 14, .5], sandalye: [new THREE.Vector3(-.7, .7, -1.3), 12, .8] };
    [subj, coc, range] = L[name];
    if (name === 'brandon') { const p = proj(headTop(W.actor).add(new THREE.Vector3(0, .12, 0))); W.labels.push({ ...p, text: 'Brandon Lee · temsilî', a: smoother(ramp(t, 11.3, 11.8)) }); }
    if (name === 'sandalye') { look.vignette = .72; look.sat = .7; }
  }

  if (W.B.visible) {
    tintGroup(W.B, name === 'takvim' ? new THREE.Color('#c8c8d0') : CARD_T);
    const kind = name === 'kararma' ? 'namlu' : name, P = W.info.userData.paint, t0 = SH[shotAt(t)][0];
    const k = kind === 'namlu' ? smoother(ramp(t, 29.6, 30.3)) : smoother(ramp(t, t0 + .2, t0 + 1.2));
    S.cardDraw(P.g, P.w, P.h, kind, k, t); P.tex.needsUpdate = true;
    W.father.mesh.visible = W.son.mesh.visible = name === 'baba';
    if (name === 'baba') {
      const p1 = proj(headTop(W.father).add(new THREE.Vector3(0, .1, 0))), p2 = proj(headTop(W.son).add(new THREE.Vector3(0, .1, 0))), a = smoother(ramp(t, 15.3, 15.8));
      W.labels.push({ ...p1, text: 'Bruce Lee', a }, { ...p2, text: 'Brandon', a });
      subj.set(100, -2.9, -5.5); coc = 6; range = 2;
    } else { subj.set(100, 0, -6); coc = 0; }
    look.bloomAt = .7; look.bloom = .75; look.vignette = .7;
    if (name === 'kararma' || (name === 'namlu' && t > FLASH - .01)) { look.flash = Math.exp(-(t - FLASH) / .08); look.fade = t > FLASH + .08 ? 1 : 0; }
  }

  if (W.C.visible) {
    tintGroup(W.C, RAIN_T);
    subj.set(200, .6, -3); coc = 8; range = 2;
    Object.assign(look, { sat: .62, tint: [.96, 1.0, 1.05], vignette: .62, lift: [.06, .065, .075], fade: smoother(ramp(t, 54.4, 55.6)) });
  }
  W.rain = W.C.visible;
  const fwd = cam.getWorldDirection(new THREE.Vector3()), d = Math.max(.3, subj.clone().sub(cam.position).dot(fwd));
  look.focus = d; look.coc = coc; look.range = range * Math.max(.4, d / 2); look.nearK = 2;
  return look;
}

// ------------------------------------------------------------------ 2D overlay (1080 x 1920): name labels, rain, captions
const FONT = "'Inter Display'";
export function overlay(g, t, ctx, look) {
  const kT = look?.tight ?? 0, C = c => tightColor(c, kT), fade = look?.fade ?? 0, name = SH[shotAt(t)][1];
  // rain over the cemetery: thin slanted streaks
  if (W.rain) {
    const R = rng(3); g.save(); g.strokeStyle = 'rgba(210,220,235,.35)'; g.lineWidth = 2; g.globalAlpha = 1 - fade;
    for (let i = 0; i < 140; i++) { const sp = 1400 + R() * 600, x0 = R() * 1200, y = ((R() * 1920 + t * sp) % 2000) - 40, x = x0 - y * .12; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 34 + R() * 20); g.stroke(); }
    g.restore();
  }
  // name labels: a small pill over a head
  for (const L of W.labels || []) {
    if (L.a <= 0) continue; g.save(); g.globalAlpha = L.a; g.font = `800 30px 'Inter'`; const w = g.measureText(L.text).width + 44;
    g.fillStyle = 'rgba(10,8,20,.6)'; g.beginPath(); g.roundRect(L.x - w / 2, L.y - 64, w, 50, 25); g.fill();
    g.fillStyle = C('#f6e7cf'); g.textAlign = 'center'; g.fillText(L.text, L.x, L.y - 29); g.restore();
  }
  // captions: medium, word by word (they stay over the dark after the flash)
  const L = VO.find(L => t >= L.start - .05 && t < L.start + L.dur + .2);
  if (L && !(name === 'mezar' && fade > .98)) {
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
        g.save(); g.translate(x + ww / 2, y); g.globalAlpha = (seen ? 1 : .55) * (name === 'mezar' ? 1 - fade : 1);
        g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = 'rgba(6,4,12,.9)'; g.textAlign = 'center'; g.strokeText(wd, 0, 0);
        g.fillStyle = C(on ? '#f2c27e' : '#ffffff'); g.fillText(wd, 0, 0); g.restore();
        x += ww + sp;
      }
    });
    g.restore();
  }
}
