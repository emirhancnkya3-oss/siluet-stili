// sahne.js : painters for "Morca". Three sets only (the render stays quick): the cave (one rock set seen from several
// angles: a passage, a flat with the camp, a vertical shaft), the cave mouth outside (mountains, tents, floodlights,
// dusk or a starry night) and a dark info card. Flat vector look; colours painted for neutral light, story.js tints them.
import { rng, vgrad, mix } from '/engine/src/layer.js';

// ------------------------------------------------------------------ the cave
// rock: a dark violet-grey with strata, cracks and a few lighter flowstone streaks
function rock(g, w, h, seed, base = '#3e3749') {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const R = rng(seed);
  for (let i = 0; i < 26; i++) {                                    // strata: long soft bands
    const y = R() * h, bh = h * (.01 + R() * .03);
    g.fillStyle = R() > .5 ? 'rgba(0,0,0,.18)' : 'rgba(255,240,230,.05)';
    g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += w / 12) g.lineTo(x, y + Math.sin(x / w * 7 + i) * bh * 2); g.lineTo(w, y + bh); g.lineTo(0, y + bh); g.fill();
  }
  for (let i = 0; i < 60; i++) {                                    // blobs
    g.fillStyle = `rgba(0,0,0,${.06 + R() * .1})`; g.beginPath(); g.ellipse(R() * w, R() * h, w * (.02 + R() * .06), h * (.01 + R() * .03), R() * 3, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(10,6,16,.45)'; g.lineWidth = Math.max(2, w * .002);
  for (let i = 0; i < 14; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - .5) * w * .05; y += h * .02 * (1 + R()); g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 8; i++) {                                     // flowstone streaks
    const x = R() * w, y = R() * h * .6, L = h * (.1 + R() * .25);
    const gr = g.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, 'rgba(230,215,200,.12)'); gr.addColorStop(1, 'rgba(230,215,200,0)');
    g.fillStyle = gr; g.fillRect(x, y, w * (.006 + R() * .01), L);
  }
}
// the back wall of the cave (14 x 16 m)
export function backRock(g, w, h) { rock(g, w, h, 3, '#1e1a26'); }
// the near rock (14 x 16 m, origin bottom-left = (-6, 0)) with two openings: the passage arch at x -3.4..-1.6 (up to 1.9 m)
// and the shaft, a vertical slot at x 3.0..4.2 from 0.3 m up to the top
export const MID = { W: 14, H: 16, x0: -6, arch: [-3.4, -1.6, 1.9], slot: [3.0, 4.2, .3] };
export function midRock(g, w, h) {
  const s = w / MID.W, X = x => (x - MID.x0) * s, Y = y => h - y * s;
  rock(g, w, h, 8, '#463e52');
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  const [a0, a1, ah] = MID.arch;                                     // the arch: a rounded, irregular hole
  g.beginPath(); g.moveTo(X(a0), Y(0)); g.lineTo(X(a0 + .05), Y(ah * .6)); g.quadraticCurveTo(X(a0 + .2), Y(ah + .1), X((a0 + a1) / 2), Y(ah)); g.quadraticCurveTo(X(a1 - .15), Y(ah - .05), X(a1), Y(ah * .55)); g.lineTo(X(a1 + .05), Y(0)); g.closePath(); g.fill();
  const [s0, s1, sy] = MID.slot, R = rng(12);                         // the shaft: a slot with ragged edges
  g.beginPath(); g.moveTo(X(s0), Y(MID.H));
  for (let y = MID.H; y > sy; y -= .4) g.lineTo(X(s0 + (R() - .5) * .25), Y(y));
  g.lineTo(X(s0 + .1), Y(sy)); g.lineTo(X(s1 - .1), Y(sy));
  for (let y = sy; y < MID.H; y += .4) g.lineTo(X(s1 + (R() - .5) * .25), Y(y));
  g.closePath(); g.fill(); g.restore();
  // a rim of lighter rock around both openings
  g.strokeStyle = 'rgba(230,210,200,.1)'; g.lineWidth = .05 * s;
  g.beginPath(); g.moveTo(X(a0), Y(0)); g.lineTo(X(a0 + .05), Y(ah * .6)); g.quadraticCurveTo(X(a0 + .2), Y(ah + .1), X((a0 + a1) / 2), Y(ah)); g.stroke();
  // bolts in the rock beside the shaft (the rigging)
  g.fillStyle = '#c9c2b8'; for (const y of [2.0, 4.6, 7.2]) { g.beginPath(); g.arc(X(s0 - .08), Y(y), .04 * s, 0, 7); g.fill(); }
}
export function floorRock(g, w, h) {
  g.fillStyle = '#2c2734'; g.fillRect(0, 0, w, h);
  const R = rng(5);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${R() > .5 ? '0,0,0' : '230,215,205'},${.04 + R() * .08})`; g.beginPath(); g.ellipse(R() * w, R() * h, w * (.005 + R() * .02), h * (.004 + R() * .012), 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(120,140,170,.12)'; g.beginPath(); g.ellipse(w * .62, h * .55, w * .06, h * .03, 0, 0, 7); g.fill();          // a puddle
}
// stalactites along the top of a card (hanging), or stalagmites along the bottom (standing)
export function spikes(g, w, h, up = false, seed = 2) {
  const R = rng(seed); g.fillStyle = '#2a2433';
  for (let i = 0; i < 18; i++) {
    const x = R() * w, bw = w * (.015 + R() * .04), L = h * (.25 + R() * .7);
    g.beginPath(); if (up) { g.moveTo(x - bw, h); g.quadraticCurveTo(x - bw * .3, h - L * .6, x, h - L); g.quadraticCurveTo(x + bw * .3, h - L * .6, x + bw, h); }
    else { g.moveTo(x - bw, 0); g.quadraticCurveTo(x - bw * .3, L * .6, x, L); g.quadraticCurveTo(x + bw * .3, L * .6, x + bw, 0); } g.fill();
  }
  if (!up) g.fillRect(0, 0, w, h * .12);
  else g.fillRect(0, h * .88, w, h * .12);
}
// a rope (vertical, thin) and the pulley on its bolt plate (0.5 x 0.7 m); a = the wheel's turn
export function rope(g, w, h, off = 0) {
  g.fillStyle = '#d98a3a'; g.fillRect(w * .3, 0, w * .4, h);
  g.fillStyle = 'rgba(60,30,10,.5)'; for (let y = (off % 1) * h * .02 - h * .02; y < h; y += h * .02) g.fillRect(w * .3, y, w * .4, h * .006);
}
export function pulley(g, w, h, a = 0) {
  const cx = w * .5, cy = h * .45, r = w * .26;
  g.fillStyle = '#9aa0a8'; g.beginPath(); g.roundRect(w * .38, 0, w * .24, h * .2, w * .03); g.fill();          // the plate
  g.fillStyle = '#6e747c'; g.beginPath(); g.roundRect(cx - r * 1.2, cy - r * 1.3, r * 2.4, r * 2.6, r * .4); g.fill();  // the side plate
  g.fillStyle = '#c8ccd2'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.strokeStyle = '#4a4e56'; g.lineWidth = w * .02; for (let k = 0; k < 6; k++) { const b = a + k * Math.PI / 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(b) * r * .9, cy + Math.sin(b) * r * .9); g.stroke(); }
  g.fillStyle = '#e8c23a'; g.beginPath(); g.arc(cx, cy, r * .2, 0, 7); g.fill();
  g.fillStyle = '#d98a3a'; g.fillRect(cx - r - w * .03, cy, w * .06, h - cy); g.fillRect(cx + r - w * .03, cy, w * .06, h - cy);   // the rope on both sides
}
// a rescue stretcher (litter) standing up (0.75 x 2.1 m): orange shell, straps, a person inside (helmet at the top)
export function litter(g, w, h, upright = true) {
  g.fillStyle = '#e0702e'; g.beginPath(); g.roundRect(w * .05, h * .02, w * .9, h * .96, w * .2); g.fill();
  g.fillStyle = '#1a1620';                                            // the person (a dark shape under the straps)
  g.beginPath(); g.arc(w * .5, h * .13, w * .2, 0, 7); g.fill();
  g.beginPath(); g.roundRect(w * .25, h * .2, w * .5, h * .72, w * .15); g.fill();
  g.fillStyle = '#efe4cf'; g.beginPath(); g.arc(w * .5, h * .1, w * .2, Math.PI, 0); g.fill();                         // helmet
  g.fillStyle = '#2a2a33'; for (const y of [.3, .48, .66, .84]) g.fillRect(w * .1, h * y, w * .8, h * .035);           // straps
  g.strokeStyle = '#b05420'; g.lineWidth = w * .04; g.beginPath(); g.roundRect(w * .05, h * .02, w * .9, h * .96, w * .2); g.stroke();
  g.fillStyle = '#d98a3a'; g.fillRect(w * .48, 0, w * .04, h * .03);
}
// the same litter seen lying from the side, carried (2.1 x 0.4 m)
export function litterSide(g, w, h) {
  g.fillStyle = '#e0702e'; g.beginPath(); g.roundRect(0, h * .45, w, h * .45, h * .2); g.fill();
  g.fillStyle = '#1a1620'; g.beginPath(); g.roundRect(w * .14, h * .15, w * .72, h * .4, h * .2); g.fill();
  g.beginPath(); g.arc(w * .1, h * .35, h * .22, 0, 7); g.fill();
  g.fillStyle = '#efe4cf'; g.beginPath(); g.arc(w * .08, h * .35, h * .22, Math.PI * .5, Math.PI * 1.5); g.fill();
  g.fillStyle = '#2a2a33'; for (const x of [.3, .5, .7]) g.fillRect(w * x, h * .15, w * .025, h * .75);
}
// the camp: a mat on the floor (lying flat, 1.9 x 0.7 m)
export function mat(g, w, h) { g.fillStyle = '#3a5f7a'; g.beginPath(); g.roundRect(0, 0, w, h, h * .2); g.fill(); g.fillStyle = 'rgba(255,255,255,.08)'; for (let x = w * .1; x < w; x += w * .12) g.fillRect(x, 0, w * .02, h); }
// a drip bag on a rock bolt with its thin tube (0.5 x 1.1 m card; the bag at the top)
export function bag(g, w, h) {
  g.strokeStyle = '#9aa0a8'; g.lineWidth = w * .02; g.beginPath(); g.moveTo(w * .5, 0); g.lineTo(w * .5, h * .06); g.stroke();
  g.fillStyle = 'rgba(225,235,245,.85)'; g.beginPath(); g.roundRect(w * .3, h * .06, w * .4, h * .22, w * .08); g.fill();
  g.fillStyle = 'rgba(160,180,200,.5)'; g.fillRect(w * .34, h * .16, w * .32, h * .1);
  g.fillStyle = '#e8eef4'; g.fillRect(w * .46, h * .28, w * .08, h * .05);
  g.strokeStyle = 'rgba(225,235,245,.75)'; g.lineWidth = w * .015; g.beginPath(); g.moveTo(w * .5, h * .33); g.quadraticCurveTo(w * .55, h * .7, w * .95, h * .98); g.stroke();
}
// a lamp beam: a soft wedge from its left-middle point to the right (additive)
export function beam(g, w, h, col = '255,226,180') {
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, `rgba(${col},.9)`); gr.addColorStop(.25, `rgba(${col},.4)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, h * .47); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(0, h * .53); g.closePath(); g.filter = `blur(${h * .04}px)`; g.fill(); g.filter = 'none';
}
// a puff of dust (dynamic): k = 0..1 its age
export function dust(g, w, h, puffs) {
  g.clearRect(0, 0, w, h);
  for (const [x, y, k] of puffs) { if (k < 0 || k > 1) continue; g.fillStyle = `rgba(220,205,190,${.35 * (1 - k)})`; g.beginPath(); g.arc(x * w, y * h, w * (.04 + k * .12), 0, 7); g.fill(); }
}

// ------------------------------------------------------------------ outside: the mountains and the cave mouth
export function sky(g, w, h, kind) {
  if (kind === 'dusk') g.fillStyle = vgrad(g, 0, 0, h, [[0, '#1e2350'], [.45, '#4a3a70'], [.75, '#b0607a'], [1, '#f0a070']]);
  else g.fillStyle = vgrad(g, 0, 0, h, [[0, '#060a20'], [.6, '#121a40'], [1, '#2a2a58']]);
  g.fillRect(0, 0, w, h);
  const R = rng(kind === 'dusk' ? 4 : 9), n = kind === 'dusk' ? 60 : 700;
  for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h * (kind === 'dusk' ? .4 : .85), r = (.5 + R() * R() * 2.2) * w / 2000;
    g.globalAlpha = .3 + R() * .7; g.fillStyle = R() < .12 ? '#ffe6c0' : '#eef0ff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  if (kind !== 'dusk') {                                              // a faint milky band across the night
    g.save(); g.translate(w * .5, h * .35); g.rotate(-.5); const gr = g.createLinearGradient(0, -h * .08, 0, h * .08);
    gr.addColorStop(0, 'rgba(180,190,255,0)'); gr.addColorStop(.5, 'rgba(180,190,255,.12)'); gr.addColorStop(1, 'rgba(180,190,255,0)'); g.fillStyle = gr; g.fillRect(-w, -h * .08, w * 2, h * .16); g.restore();
  }
}
export function mountains(g, w, h, seed, col, rough = .5) {
  const R = rng(seed); g.fillStyle = col; g.beginPath(); g.moveTo(0, h);
  let y = h * (.3 + R() * .3); for (let x = 0; x <= w; x += w / 40) { y = Math.max(h * .05, Math.min(h * .8, y + (R() - .5) * h * .18 * rough)); g.lineTo(x, y); }
  g.lineTo(w, h); g.fill();
}
// the cliff with the cave mouth (16 x 10 m, origin bottom-centre); the mouth is a dark arch 2 m wide at x -1..1, 2.6 m high
export const CLIFF = { W: 16, H: 10, mouth: [-1.0, 1.0, 2.6] };
export function cliff(g, w, h) {
  const s = w / CLIFF.W, X = x => (x + CLIFF.W / 2) * s, Y = y => h - y * s, R = rng(14);
  g.fillStyle = '#4a4258'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, Y(6.5));
  for (let x = -8; x <= 8; x += .5) g.lineTo(X(x), Y(8.5 - Math.abs(x) * .35 + (R() - .5) * .8)); g.lineTo(w, h); g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(0,0,0,${.08 + R() * .12})`; g.beginPath(); g.ellipse(R() * w, R() * h, w * (.04 + R() * .1), h * (.01 + R() * .03), (R() - .5) * .6, 0, 7); g.fill(); }
  for (let i = 0; i < 20; i++) { g.fillStyle = '#2e3a34'; const x = R() * w, y = h * (.3 + R() * .6); g.beginPath(); g.ellipse(x, y, w * .02, h * .015, 0, 0, 7); g.fill(); }   // shrubs
  g.restore();
  const [m0, m1, mh] = CLIFF.mouth;                                   // the mouth: rock rim, then the dark inside
  g.fillStyle = '#2e2838'; g.beginPath(); g.moveTo(X(m0 - .35), Y(0)); g.quadraticCurveTo(X(m0 - .4), Y(mh + .5), X(0), Y(mh + .45)); g.quadraticCurveTo(X(m1 + .4), Y(mh + .5), X(m1 + .35), Y(0)); g.fill();
  g.fillStyle = '#07060b'; g.beginPath(); g.moveTo(X(m0), Y(0)); g.quadraticCurveTo(X(m0 - .05), Y(mh), X(0), Y(mh)); g.quadraticCurveTo(X(m1 + .05), Y(mh), X(m1), Y(0)); g.fill();
}
export function ground(g, w, h) {
  g.fillStyle = '#3a3440'; g.fillRect(0, 0, w, h); const R = rng(6);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${R() > .5 ? '0,0,0' : '220,205,190'},${.05 + R() * .08})`; g.beginPath(); g.ellipse(R() * w, R() * h, w * (.003 + R() * .01), h * (.003 + R() * .008), 0, 0, 7); g.fill(); }
}
// a dome tent (2.2 x 1.5 m) lit from inside
export function tent(g, w, h, col = '#d0704a') {
  g.fillStyle = col; g.beginPath(); g.moveTo(w * .02, h); g.quadraticCurveTo(w * .1, h * .05, w * .5, h * .03); g.quadraticCurveTo(w * .9, h * .05, w * .98, h); g.fill();
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(w * .5, h * .03); g.quadraticCurveTo(w * .9, h * .05, w * .98, h); g.lineTo(w * .62, h); g.fill();
  g.fillStyle = '#ffd59a'; g.beginPath(); g.moveTo(w * .36, h); g.quadraticCurveTo(w * .4, h * .35, w * .5, h * .32); g.quadraticCurveTo(w * .6, h * .35, w * .64, h); g.fill();   // the lit door
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = w * .012; g.beginPath(); g.moveTo(w * .5, h * .03); g.lineTo(w * .5, h * .32); g.stroke();
}
// a floodlight on a tripod (0.8 x 2.6 m)
export function flood(g, w, h) {
  g.strokeStyle = '#1e1a24'; g.lineWidth = w * .05; g.beginPath(); g.moveTo(w * .5, h * .12); g.lineTo(w * .5, h * .75); g.moveTo(w * .5, h * .75); g.lineTo(w * .15, h); g.moveTo(w * .5, h * .75); g.lineTo(w * .85, h); g.moveTo(w * .5, h * .75); g.lineTo(w * .5, h); g.stroke();
  g.fillStyle = '#1e1a24'; g.beginPath(); g.roundRect(w * .2, h * .02, w * .6, h * .12, w * .05); g.fill();
  g.fillStyle = '#fff4dc'; g.beginPath(); g.roundRect(w * .26, h * .035, w * .48, h * .09, w * .04); g.fill();
}
// the info card's background
export function cardBg(g, w, h) {
  const gr = g.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, w * .8); gr.addColorStop(0, '#24305a'); gr.addColorStop(.6, '#131a38'); gr.addColorStop(1, '#070a18');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(170,185,230,.08)'; g.lineWidth = 2; for (let y = 0; y < h; y += h / 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
}
// the cave in section (dynamic): k = how much of the path is drawn, p = the pulse of the dot at -1000 m
export const PATH = [[.6, .06], [.6, .13], [.68, .2], [.56, .26], [.62, .33], [.48, .4], [.54, .47], [.44, .53], [.56, .6], [.5, .67], [.62, .73], [.56, .8], [.64, .86], [.6, .92]];
export const SECT = { top: .06, bot: .92, at: .8 };            // y of the surface, of the deepest point, of -1000 m (path index 11)
export function section(g, w, h, k, p) {
  g.clearRect(0, 0, w, h);
  g.fillStyle = 'rgba(120,110,150,.25)'; g.fillRect(0, h * SECT.top, w, h * (1 - SECT.top));            // the mountain's body
  g.fillStyle = '#6a7a5a'; g.fillRect(0, h * SECT.top - 6, w, 6);                                     // the surface
  const n = PATH.length, m = Math.max(1, k * (n - 1));
  g.strokeStyle = '#f2c27e'; g.lineWidth = w * .018; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = '#ffb04f'; g.shadowBlur = 18;
  const pts = []; for (let i = 0; i <= Math.floor(m); i++) pts.push(PATH[i]);
  const f = m - Math.floor(m), a = PATH[Math.floor(m)], b = PATH[Math.min(n - 1, Math.floor(m) + 1)]; pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  const curve = () => { g.beginPath(); g.moveTo(pts[0][0] * w, pts[0][1] * h); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0] * w, pts[i][1] * h, (pts[i][0] + pts[i + 1][0]) / 2 * w, (pts[i][1] + pts[i + 1][1]) / 2 * h); g.lineTo(pts[pts.length - 1][0] * w, pts[pts.length - 1][1] * h); };
  g.shadowBlur = 0; g.strokeStyle = '#0c0a14'; g.lineWidth = w * .06; curve(); g.stroke();
  g.strokeStyle = '#f2c27e'; g.lineWidth = w * .014; g.shadowBlur = 12; curve(); g.stroke(); g.shadowBlur = 0;
  // the scale on the left
  g.fillStyle = 'rgba(233,217,176,.8)'; g.font = `800 ${w * .045}px 'Inter'`; g.textAlign = 'left';
  for (let d = 0; d <= 1000; d += 250) { const y = h * (SECT.top + (SECT.at - SECT.top) * d / 1000); g.fillRect(w * .04, y - 2, w * .06, 4); g.fillText(d ? `−${d} m` : '0 m', w * .12, y + w * .015); }
  if (k >= .99) {                                                      // the dot where he fell ill
    const x = PATH[11][0] * w, y = PATH[11][1] * h;
    g.fillStyle = `rgba(255,120,80,${.25 + .25 * p})`; g.beginPath(); g.arc(x, y, w * (.04 + .03 * p), 0, 7); g.fill();
    g.fillStyle = '#ff9a6a'; g.beginPath(); g.arc(x, y, w * .022, 0, 7); g.fill();
  }
}
export function glow(g, w, h, col = '255,236,200', core = .18) {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(core, `rgba(${col},.55)`); gr.addColorStop(.5, `rgba(${col},.14)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
