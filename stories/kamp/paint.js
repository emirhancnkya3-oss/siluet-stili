// paint.js : painters for Kamp (Canvas 2D). Every painter draws in pixels on a card of w x h px.
// Colours are painted as "day" values; the set's tint (story.js) turns them into dusk, night, fog or dawn.
import { rng, mix, rrect } from '/engine/src/layer.js';

export const FONT = "'Inter'";

// ------------------------------------------------------------------ sky
const SKIES = {
  dusk: [[0, '#2c2950'], [.45, '#6b4a78'], [.75, '#c9746a'], [1, '#f0a868']],
  night: [[0, '#070b1c'], [.5, '#121a36'], [1, '#26315a']],
  storm: [[0, '#0b0f20'], [.45, '#1a2140'], [1, '#2f3a60']],
  fog: [[0, '#5d6878'], [.6, '#8b96a4'], [1, '#aab3bd']],
  dawn: [[0, '#2e3460'], [.4, '#7a6690'], [.72, '#e39a86'], [1, '#ffd0a0']],
};
export function sky(g, w, h, mode) {
  const gr = g.createLinearGradient(0, 0, 0, h); for (const [k, c] of SKIES[mode]) gr.addColorStop(k, c); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const R = rng(mode.length * 7);
  if (mode === 'night' || mode === 'dusk') for (let i = 0; i < 220; i++) { g.globalAlpha = (mode === 'dusk' ? .25 : .7) * R(); g.fillStyle = '#e8ecff'; g.beginPath(); g.arc(R() * w, R() * h * .55, .6 + R() * 1.4, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  if (mode === 'storm' || mode === 'fog' || mode === 'dawn') {                 // cloud banks
    for (let i = 0; i < 40; i++) { const x = R() * w, y = h * (.08 + R() * .5), r = w * (.04 + R() * .08);
      g.fillStyle = mode === 'storm' ? 'rgba(40,48,80,.5)' : mode === 'fog' ? 'rgba(200,206,214,.35)' : 'rgba(255,190,170,.18)';
      g.beginPath(); g.ellipse(x, y, r * 2.2, r * .6, 0, 0, 7); g.fill(); }
  }
}
export function glow(g, w, h, rgb, core = .12) {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(core, `rgba(${rgb},.55)`); gr.addColorStop(.45, `rgba(${rgb},.12)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
// a soft band of fog: alpha falls off up and down, lumpy
export function fog(g, w, h, rgb = '214,222,232', seed = 1) {
  const R = rng(seed);
  for (let i = 0; i < 70; i++) { const x = R() * w, y = h * (.35 + R() * .3), rx = w * (.06 + R() * .12), ry = h * (.12 + R() * .18);
    const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, `rgba(${rgb},.22)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore(); }
}

// ------------------------------------------------------------------ trees
// one pine: trunk + stacked jagged tiers. x, base y, height, width in px
export function pineAt(g, x, y, H, W, col, R) {
  g.fillStyle = mix(col, '#000000', .25); g.fillRect(x - W * .035, y - H * .2, W * .07, H * .2);
  g.fillStyle = col; const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const k = i / tiers, ty = y - H * (.12 + k * .82), tw = W * (1 - k * .82) * .5, th = H * .22;
    g.beginPath(); g.moveTo(x, ty - th);
    const n = 5; for (let j = 0; j <= n; j++) { const a = j / n; g.lineTo(x + tw * a + (R() - .5) * W * .03, ty - th * (1 - a) + (j % 2 ? H * .015 : 0)); }
    g.lineTo(x - tw, ty);
    for (let j = n; j >= 0; j--) { const a = j / n; g.lineTo(x - tw * a + (R() - .5) * W * .03, ty - th * (1 - a) + (j % 2 ? H * .015 : 0)); }
    g.closePath(); g.fill();
  }
}
export function pines(g, w, h, { seed = 1, col = '#2c4448', n = 30, minH = .45, maxH = 1, rim = null } = {}) {
  const R = rng(seed), list = [];
  for (let i = 0; i < n; i++) list.push([R() * w, h * (minH + R() * (maxH - minH))]);
  list.sort((a, b) => a[1] - b[1]);
  for (const [x, H] of list) pineAt(g, x, h, H, H * (.36 + R() * .12), mix(col, '#000000', R() * .25), R);
  g.fillStyle = col; g.fillRect(0, h * .985, w, h * .015);
}
export function pine(g, w, h, col = '#2f4a48', seed = 3) { pineAt(g, w / 2, h, h, w * .95, col, rng(seed)); }
export function trunks(g, w, h, { seed = 1, col = '#1d2a30', n = 18 } = {}) {        // the deep forest: bare trunks
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = R() * w, tw = w * (.012 + R() * .03); g.fillStyle = mix(col, '#000000', R() * .3);
    g.beginPath(); g.moveTo(x - tw / 2, h); g.lineTo(x - tw * .3, 0); g.lineTo(x + tw * .3, 0); g.lineTo(x + tw / 2, h); g.fill();
    for (let j = 0; j < 3; j++) { const by = h * (.15 + R() * .5), d = R() < .5 ? -1 : 1; g.lineWidth = tw * .25; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(x, by); g.lineTo(x + d * w * .05, by - h * .06); g.stroke(); } }
  g.fillStyle = col; g.fillRect(0, h * .97, w, h * .03);
}

// ------------------------------------------------------------------ ground
export function ground(g, w, h, { col = '#4a5a4a', seed = 4, dirt = null } = {}) {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  const R = rng(seed);
  if (dirt) { const gr = g.createRadialGradient(w * dirt[0], h * dirt[1], 0, w * dirt[0], h * dirt[1], w * dirt[2]); gr.addColorStop(0, '#6d5f4c'); gr.addColorStop(.7, 'rgba(109,95,76,.6)'); gr.addColorStop(1, 'rgba(109,95,76,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  for (let i = 0; i < 2600; i++) { const x = R() * w, y = R() * h, l = 3 + R() * 9; g.strokeStyle = R() < .5 ? 'rgba(0,0,0,.16)' : 'rgba(150,170,130,.12)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 4, y - l); g.stroke(); }
}
export function road(g, w, h) {           // a dirt road down the middle of a forest floor card (seen along its length)
  ground(g, w, h, { col: '#3f4d40', seed: 9 });
  const R = rng(5); g.fillStyle = '#6a5d4b'; g.beginPath(); g.moveTo(w * .36, 0); g.lineTo(w * .64, 0); g.lineTo(w * .66, h); g.lineTo(w * .34, h); g.fill();
  g.strokeStyle = 'rgba(40,32,24,.45)'; g.lineWidth = w * .012; for (const x of [.42, .58]) { g.beginPath(); g.moveTo(w * x, 0); g.lineTo(w * (x + (x - .5) * .1), h); g.stroke(); }
  for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(30,24,18,.25)'; g.beginPath(); g.arc(w * (.36 + R() * .28), R() * h, 1 + R() * 3, 0, 7); g.fill(); }
}

// ------------------------------------------------------------------ camp
export function tent(g, w, h, lit = 0) {
  const bx = w * .06, by = h * .97, apex = [w * .47, h * .05];
  g.fillStyle = '#2b4f52'; g.beginPath(); g.moveTo(bx, by); g.lineTo(apex[0], apex[1]); g.lineTo(w * .97, h * .9); g.lineTo(w * .97, by); g.fill();       // back side
  g.fillStyle = '#3e7a74'; g.beginPath(); g.moveTo(bx, by); g.lineTo(apex[0], apex[1]); g.lineTo(w * .82, by); g.fill();                                        // front
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(apex[0], apex[1]); g.lineTo(w * .82, by); g.lineTo(w * .97, by); g.lineTo(w * .97, h * .9); g.fill();
  // door
  g.fillStyle = lit > 0 ? mix('#1b2226', '#ffb65e', lit) : '#1b2226';
  g.beginPath(); g.moveTo(w * .3, by); g.lineTo(apex[0] - w * .01, h * .3); g.lineTo(w * .6, by); g.fill();
  if (lit > 0) { g.fillStyle = `rgba(255,190,110,${.35 * lit})`; g.beginPath(); g.moveTo(bx, by); g.lineTo(apex[0], apex[1]); g.lineTo(w * .82, by); g.fill(); }
  g.strokeStyle = '#d9c9a0'; g.lineWidth = w * .008; g.beginPath(); g.moveTo(apex[0], apex[1]); g.lineTo(apex[0] - w * .01, h * .3); g.stroke();
  g.strokeStyle = 'rgba(220,220,200,.5)'; g.lineWidth = w * .004; g.beginPath(); g.moveTo(apex[0], apex[1]); g.lineTo(0, by); g.moveTo(apex[0], apex[1]); g.lineTo(w, by); g.stroke();
  g.strokeStyle = '#0e1416'; g.lineWidth = w * .01; g.lineJoin = 'round'; g.beginPath(); g.moveTo(bx, by); g.lineTo(apex[0], apex[1]); g.lineTo(w * .82, by); g.stroke();
}
export function logs(g, w, h, burnt = 0) {
  g.lineCap = 'round';
  for (const [a, c] of [[-.35, '#5a3a26'], [.35, '#4d3120'], [0, '#3e281a']]) { g.save(); g.translate(w / 2, h * .8); g.rotate(a); g.strokeStyle = mix(c, '#161616', burnt); g.lineWidth = h * .16; g.beginPath(); g.moveTo(-w * .36, 0); g.lineTo(w * .36, 0); g.stroke(); g.restore(); }
  const R = rng(2); for (let i = 0; i < 9; i++) { const a = i / 9 * 7; g.fillStyle = '#5b5d60'; g.beginPath(); g.ellipse(w / 2 + Math.cos(a) * w * .44, h * .9 + Math.sin(a) * h * .06, w * .05, h * .07, 0, 0, 7); g.fill(); }
}
export function flame(g, w, h, t, k = 1) {
  if (k <= 0) return;
  const R = rng(1);
  for (const [c, s] of [['rgba(255,120,40,.9)', 1], ['rgba(255,180,70,.95)', .7], ['rgba(255,240,190,1)', .38]]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(w * (.5 - .3 * s), h);
    const n = 6; for (let i = 0; i <= n; i++) { const x = w * (.5 - .3 * s + .6 * s * i / n), tall = (1 - Math.abs(i / n - .5) * 1.6) * s * k;
      const fl = .75 + .25 * Math.sin(t * (9 + i * 2.3) + i * 1.7 + R()) ; g.quadraticCurveTo(x - w * .04, h * (1 - tall * .6 * fl), x, h * (1 - tall * fl)); }
    g.lineTo(w * (.5 + .3 * s), h); g.closePath(); g.fill();
  }
}
export function smoke(g, w, h, t) {
  for (let i = 0; i < 9; i++) { const a = ((t * .35 + i / 9) % 1), x = w * (.5 + Math.sin(a * 6 + i) * .12 * a), y = h * (1 - a), r = w * (.08 + a * .22);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(170,178,190,${.35 * (1 - a)})`); gr.addColorStop(1, 'rgba(170,178,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
}
export function rock(g, w, h) {
  g.fillStyle = '#5d6260'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .05, h * .5, w * .3, h * .2); g.quadraticCurveTo(w * .5, 0, w * .7, h * .15); g.quadraticCurveTo(w * .95, h * .4, w, h); g.fill();
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(w * .55, h); g.quadraticCurveTo(w * .7, h * .5, w * .7, h * .15); g.quadraticCurveTo(w * .95, h * .4, w, h); g.fill();
  g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(w * .1, h * .7); g.quadraticCurveTo(w * .25, h * .3, w * .45, h * .12); g.lineTo(w * .4, h * .3); g.fill();
  g.fillStyle = '#3b4a3c'; for (let i = 0; i < 12; i++) { g.beginPath(); g.ellipse(w * (i / 11), h * .97, w * .06, h * .06, 0, 0, 7); g.fill(); }
}
export function log(g, w, h) {
  g.fillStyle = '#5b3f2b'; rrect(g, 0, h * .1, w, h * .9, h * .45); g.fill();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h * .65, w, h * .35);
  g.fillStyle = '#a07a52'; g.beginPath(); g.ellipse(w - h * .3, h * .55, h * .28, h * .43, 0, 0, 7); g.fill();
  g.strokeStyle = '#6d4c32'; g.lineWidth = h * .05; g.beginPath(); g.ellipse(w - h * .3, h * .55, h * .14, h * .22, 0, 0, 7); g.stroke();
}
export function tarp(g, w, h, t = 0, wave = 0) {     // lying flat, bright orange, a little crumpled
  g.save(); g.translate(w / 2, h / 2);
  const ww = w * .92, hh = h * .88;
  g.fillStyle = '#ff7a1a'; g.beginPath();
  g.moveTo(-ww / 2, -hh / 2 + Math.sin(t * 9) * h * .02 * wave); g.lineTo(ww / 2, -hh / 2 - Math.sin(t * 8 + 1) * h * .03 * wave); g.lineTo(ww / 2, hh / 2); g.lineTo(-ww / 2, hh / 2); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,40,0,.35)'; g.lineWidth = w * .008; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(-ww / 2 + ww * i / 4, -hh / 2); g.lineTo(-ww / 2 + ww * i / 4 + w * .03 * Math.sin(t * 7 + i) * wave, hh / 2); g.stroke(); }
  g.fillStyle = '#e8e3d8'; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.arc(x * ww * .46, y * hh * .44, w * .014, 0, 7); g.fill(); }
  g.restore();
}
export function lantern(g, w, h) {
  g.fillStyle = '#20262a'; g.fillRect(w * .3, h * .05, w * .4, h * .12); g.fillRect(w * .25, h * .82, w * .5, h * .12);
  g.fillStyle = '#ffd890'; rrect(g, w * .3, h * .17, w * .4, h * .65, w * .08); g.fill();
  g.strokeStyle = '#20262a'; g.lineWidth = w * .06; g.beginPath(); g.arc(w / 2, h * .05, w * .2, Math.PI, 0); g.stroke();
}

// ------------------------------------------------------------------ car (side, facing +x) and rear
export function carSide(g, w, h, { lights = 0, open = 0 } = {}) {
  const body = '#3b4652';
  g.fillStyle = '#121518'; for (const x of [.2, .8]) { g.beginPath(); g.arc(w * x, h * .8, h * .2, 0, 7); g.fill(); }
  g.fillStyle = body; g.beginPath(); g.moveTo(w * .02, h * .78); g.lineTo(w * .02, h * .5); g.quadraticCurveTo(w * .03, h * .42, w * .12, h * .4);
  g.lineTo(w * .28, h * .38); g.lineTo(w * .4, h * .08); g.lineTo(w * .72, h * .08); g.lineTo(w * .84, h * .38); g.quadraticCurveTo(w * .97, h * .42, w * .98, h * .55); g.lineTo(w * .98, h * .78); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(w * .02, h * .62, w * .96, h * .16);
  g.fillStyle = '#7e8fa0'; g.beginPath(); g.moveTo(w * .32, h * .38); g.lineTo(w * .42, h * .13); g.lineTo(w * .55, h * .13); g.lineTo(w * .55, h * .38); g.fill();
  g.beginPath(); g.moveTo(w * .58, h * .38); g.lineTo(w * .58, h * .13); g.lineTo(w * .7, h * .13); g.lineTo(w * .8, h * .38); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = w * .004; g.beginPath(); g.moveTo(w * .565, h * .1); g.lineTo(w * .565, h * .78); g.moveTo(w * .31, h * .4); g.lineTo(w * .31, h * .78); g.stroke();
  if (open > 0) { g.fillStyle = '#20262c'; g.fillRect(w * .31, h * .4, w * .25 * (1 - open * .5), h * .38); }
  g.fillStyle = '#5a5050'; for (const x of [.2, .8]) { g.beginPath(); g.arc(w * x, h * .8, h * .09, 0, 7); g.fill(); }
  g.fillStyle = mix('#c8c0a8', '#fff6dc', lights); g.fillRect(w * .955, h * .46, w * .025, h * .07);
  g.fillStyle = mix('#6a2222', '#ff3b30', lights); g.fillRect(w * .02, h * .46, w * .02, h * .07);
}
export function carRear(g, w, h, { brake = 0 } = {}) {
  g.fillStyle = '#121518'; g.fillRect(w * .06, h * .74, w * .16, h * .24); g.fillRect(w * .78, h * .74, w * .16, h * .24);
  g.fillStyle = '#34404b'; g.beginPath(); g.moveTo(w * .03, h * .82); g.lineTo(w * .03, h * .42); g.lineTo(w * .2, h * .1); g.lineTo(w * .8, h * .1); g.lineTo(w * .97, h * .42); g.lineTo(w * .97, h * .82); g.closePath(); g.fill();
  g.fillStyle = '#6f8090'; g.beginPath(); g.moveTo(w * .14, h * .4); g.lineTo(w * .25, h * .16); g.lineTo(w * .75, h * .16); g.lineTo(w * .86, h * .4); g.fill();
  for (const s of [-1, 1]) { const ln = brake > 0 ? 1 : .55; g.fillStyle = mix('#5a1a1a', '#ff3a2c', brake * .9 + .1); g.fillRect(w * (.5 + s * .36) - w * .07, h * .5, w * .14, h * .1); }
  g.fillStyle = '#1d242a'; g.fillRect(w * .37, h * .56, w * .26, h * .1); g.fillStyle = '#d8d8cc'; g.fillRect(w * .39, h * .58, w * .22, h * .06);
  // the family inside, in silhouette
  g.fillStyle = '#0b0e12'; for (const [x, r] of [[.33, .075], [.62, .075], [.47, .05]]) { g.beginPath(); g.arc(w * x, h * (.37 - r * .2), w * r * .6, 0, 7); g.fill(); }
}
export function fallen(g, w, h, seed = 1) {      // a fallen pine across the road: trunk + broken branches + needles
  const R = rng(seed);
  g.save(); g.translate(0, h * .55); g.rotate(-.06);
  g.fillStyle = '#4b3524'; rrect(g, w * .02, -h * .14, w * .96, h * .28, h * .14); g.fill();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(w * .02, 0, w * .96, h * .14);
  g.fillStyle = '#c9a77c'; g.beginPath(); g.ellipse(w * .02, 0, h * .06, h * .13, 0, 0, 7); g.fill();
  g.strokeStyle = '#3a2a1c'; g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const x = w * (.15 + R() * .82), up = R() < .7 ? -1 : 1; g.lineWidth = h * (.03 + R() * .03); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (R() - .5) * w * .1, up * h * (.25 + R() * .25)); g.stroke(); }
  g.fillStyle = '#2b4038'; for (let i = 0; i < 26; i++) { const x = w * (.45 + R() * .55); g.beginPath(); g.ellipse(x, (R() - .6) * h * .7, w * (.03 + R() * .05), h * (.08 + R() * .1), R() * 3, 0, 7); g.fill(); }
  g.restore();
}

// ------------------------------------------------------------------ helicopter (side silhouette) and beam
export function heli(g, w, h, t) {
  g.fillStyle = '#0d1016';
  g.beginPath(); g.ellipse(w * .36, h * .58, w * .2, h * .2, 0, 0, 7); g.fill();                  // cabin
  g.beginPath(); g.moveTo(w * .5, h * .5); g.lineTo(w * .92, h * .5); g.lineTo(w * .92, h * .56); g.lineTo(w * .5, h * .68); g.fill();   // tail boom
  g.beginPath(); g.moveTo(w * .88, h * .5); g.lineTo(w * .95, h * .3); g.lineTo(w * .97, h * .32); g.lineTo(w * .93, h * .56); g.fill();
  g.fillRect(w * .33, h * .32, w * .04, h * .08);
  g.lineWidth = h * .025; g.strokeStyle = '#0d1016'; g.beginPath(); g.moveTo(w * .2, h * .84); g.lineTo(w * .52, h * .84); g.moveTo(w * .26, h * .78); g.lineTo(w * .26, h * .84); g.moveTo(w * .46, h * .76); g.lineTo(w * .46, h * .84); g.stroke();
  g.fillStyle = 'rgba(160,190,220,.55)'; g.beginPath(); g.ellipse(w * .25, h * .55, w * .07, h * .1, 0, 0, 7); g.fill();
  // rotor: a blurred disc + one blade position
  const a = (t * 37) % 1; g.fillStyle = 'rgba(13,16,22,.35)'; g.beginPath(); g.ellipse(w * .35, h * .3, w * .34, h * .03, 0, 0, 7); g.fill();
  g.fillStyle = '#0d1016'; g.fillRect(w * (.35 - .34 * Math.cos(a * 6.28)), h * .29, w * .68 * Math.abs(Math.cos(a * 6.28)), h * .02);
  g.save(); g.translate(w * .93, h * .5); g.rotate(t * 40); g.fillRect(-w * .05, -h * .01, w * .1, h * .02); g.restore();
  g.fillStyle = (Math.floor(t * 2) % 2) ? '#ff3b30' : '#401010'; g.beginPath(); g.arc(w * .93, h * .3, w * .012, 0, 7); g.fill();
}
export function beam(g, w, h) {            // a cone of light, apex at the top centre
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(235,240,255,.85)'); gr.addColorStop(.5, 'rgba(225,232,255,.3)'); gr.addColorStop(1, 'rgba(220,228,255,.08)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(w * .48, 0); g.lineTo(w * .52, 0); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
  const sg = g.createLinearGradient(0, 0, w, 0); sg.addColorStop(0, 'rgba(0,0,0,1)'); sg.addColorStop(.25, 'rgba(0,0,0,0)'); sg.addColorStop(.75, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = sg; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
}
export function headBeam(g, w, h) {         // headlight beams on the ground, seen along the road (near = bottom)
  const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,236,190,.75)'); gr.addColorStop(.6, 'rgba(255,230,180,.25)'); gr.addColorStop(1, 'rgba(255,230,180,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(w * .3, h); g.lineTo(w * .7, h); g.lineTo(w, 0); g.lineTo(0, 0); g.closePath(); g.fill();
}
