// sahne.js : painters for "Akıl Okuma". The bedroom re-uses the gamer's room from Uykuyla Savaş (stories/uykuyla-savas/oda.js:
// wall with curtains, door, floor); this file adds the bed, and paints the metro car, the office and the square.
// The thought bubbles are not here: story.js draws them on the 2D overlay above each head (always sharp, always the same look).
import { rng, vgrad, mix } from '/engine/src/layer.js';

// ------------------------------------------------------------------ the bedroom (wall and floor: ../uykuyla-savas/oda.js)
// the bed seen from the side (2.3 x 1.0 m card): headboard at the left, the mattress top at 0.55 m
export const BED = { w: 2.3, h: 1.0, top: .55 };
export function bed(g, w, h) {
  const s = w / BED.w, Y = y => h - y * s;
  g.fillStyle = '#4a3a52'; g.beginPath(); g.roundRect(0, Y(1.0), .14 * s, 1.0 * s, [.06 * s, .06 * s, 0, 0]); g.fill();          // headboard
  g.fillStyle = '#3a2e44'; g.fillRect(.1 * s, Y(.38), w - .14 * s, .26 * s);                                                       // frame
  g.fillRect(.12 * s, Y(.12), .06 * s, .12 * s); g.fillRect(w - .1 * s, Y(.12), .06 * s, .12 * s);                                // legs
  g.fillStyle = '#e8e2d6'; g.beginPath(); g.roundRect(.12 * s, Y(BED.top), w - .14 * s, .18 * s, .05 * s); g.fill();              // mattress
  g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(.12 * s, Y(.42), w - .14 * s, .04 * s);
}
export function pillow(g, w, h) {
  g.fillStyle = '#f4efe6'; g.beginPath(); g.ellipse(w / 2, h / 2, w * .48, h * .42, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.ellipse(w / 2, h * .62, w * .4, h * .2, 0, 0, Math.PI); g.fill();
}
// the duvet over his legs (1.6 x 0.4 m), a soft hump
export function duvet(g, w, h, col = '#3a6f86') {
  g.fillStyle = col; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .05, h * .1, w * .3, h * .15); g.quadraticCurveTo(w * .7, h * .05, w * .97, h * .35); g.lineTo(w, h); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 1; i < 6; i++) g.fillRect(w * i / 6, h * .2, w * .01, h * .8);
  g.fillStyle = '#e8e2d6'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .03, h * .15, w * .1, h * .13); g.lineTo(w * .1, h); g.fill();   // the turned-down sheet
}
// the bedside table with an alarm clock and a small lamp (0.5 x 0.9 m)
export function nightstand(g, w, h) {
  const s = w / .5, Y = y => h - y * s;
  g.fillStyle = '#3e3050'; g.fillRect(0, Y(.5), w, .5 * s); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(.05 * s, Y(.32), .4 * s, .02 * s);
  g.fillStyle = '#d0464f'; g.beginPath(); g.roundRect(.06 * s, Y(.64), .16 * s, .14 * s, .03 * s); g.fill();                      // the alarm clock
  g.fillStyle = '#fff1d8'; g.beginPath(); g.arc(.14 * s, Y(.57), .045 * s, 0, 7); g.fill();
  g.fillStyle = '#2a2236'; g.fillRect(.33 * s, Y(.75), .02 * s, .25 * s);                                                            // the lamp
  g.fillStyle = '#e8c27a'; g.beginPath(); g.moveTo(.26 * s, Y(.75)); g.lineTo(.42 * s, Y(.75)); g.lineTo(.38 * s, Y(.88)); g.lineTo(.3 * s, Y(.88)); g.fill();
}

// ------------------------------------------------------------------ the metro car (x = 100)
// the car's back wall (10 x 2.6 m, origin bottom-centre): windows at y 1.05..1.85, the doors at x -0.6..0.6
export const CAR = { W: 10, H: 2.6, winY: [1.05, 1.85], door: [-.6, .6] };
export function carWall(g, w, h) {
  const s = w / CAR.W, X = x => (x + CAR.W / 2) * s, Y = y => h - y * s;
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#9aa4b4'], [.5, '#c8ccd4'], [1, '#8a92a2']]); g.fillRect(0, 0, w, h);
  g.fillStyle = '#e0702e'; g.fillRect(0, Y(.95), w, .05 * s);                                                                     // an orange line along the car
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  for (let x = -4.6; x < 4.6; x += 1.6) { if (x > -1.2 && x < .8) continue; g.beginPath(); g.roundRect(X(x), Y(CAR.winY[1]), 1.25 * s, (CAR.winY[1] - CAR.winY[0]) * s, .12 * s); g.fill(); }
  g.beginPath(); g.roundRect(X(-.5), Y(1.95), .42 * s, .9 * s, .06 * s); g.fill(); g.beginPath(); g.roundRect(X(.08), Y(1.95), .42 * s, .9 * s, .06 * s); g.fill();   // the door windows
  g.restore();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X(CAR.door[0]), Y(2.15), (CAR.door[1] - CAR.door[0]) * s, .04 * s);
  g.fillStyle = '#2a2e38'; g.fillRect(X(-1.0), Y(2.45), 2 * s, .2 * s); g.fillStyle = '#ffb04f'; g.font = `800 ${.13 * s}px 'Inter'`; g.textAlign = 'center'; g.fillText('M2 · YENİKAPI', X(0), Y(2.3));   // the line display
}
// what is seen through the windows: a dark tunnel with lights rushing by (14 x 2 m, it slides)
export function tunnel(g, w, h) {
  g.fillStyle = '#14121c'; g.fillRect(0, 0, w, h); const R = rng(3);
  for (let i = 0; i < 40; i++) { const x = R() * w; g.fillStyle = `rgba(255,220,160,${.4 + R() * .4})`; g.fillRect(x, h * (.3 + R() * .4), w * .02, h * .03); }
  g.fillStyle = 'rgba(120,130,160,.15)'; for (let i = 0; i < 12; i++) g.fillRect(R() * w, 0, w * .004, h);
}
// a seat bench along the wall (10 x 0.6 m)
export function seats(g, w, h) {
  g.fillStyle = '#3a5fd0'; for (let x = 0; x < w; x += w / 14) { g.beginPath(); g.roundRect(x + w * .004, h * .1, w / 14 - w * .008, h * .5, h * .1); g.fill(); }
  g.fillStyle = '#5a6270'; g.fillRect(0, h * .6, w, h * .4);
}
// a door panel (0.6 x 2.0 m) with its window
export function doorPanel(g, w, h) {
  g.fillStyle = '#b8bec8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e2230'; g.beginPath(); g.roundRect(w * .15, h * .1, w * .7, h * .45, w * .08); g.fill();
  g.fillStyle = '#e0702e'; g.fillRect(0, h * .55, w, h * .03);
}
// the ceiling with the hand rail and straps (10 x 0.6 m, hanging), the poles (0.06 x 2.4 m)
export function ceiling(g, w, h) {
  g.fillStyle = '#d4d8de'; g.fillRect(0, 0, w, h * .2); g.fillStyle = '#9aa0a8'; g.fillRect(0, h * .3, w, h * .05);
  for (let x = w * .02; x < w; x += w / 24) { g.strokeStyle = '#9aa0a8'; g.lineWidth = h * .02; g.beginPath(); g.moveTo(x, h * .33); g.lineTo(x, h * .7); g.stroke(); g.lineWidth = h * .03; g.beginPath(); g.arc(x, h * .8, h * .09, 0, 7); g.stroke(); }
  g.fillStyle = 'rgba(255,250,235,.9)'; g.fillRect(w * .05, h * .06, w * .9, h * .08);                                             // the light strip
}
export function pole(g, w, h) { g.fillStyle = '#c8ccd4'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(w * .2, 0, w * .2, h); }
export function carFloor(g, w, h) { g.fillStyle = '#4a4e58'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.15)'; for (let i = 0; i < 40; i++) g.fillRect((i / 40) * w, 0, 2, h); }

// ------------------------------------------------------------------ the office (x = 200)
// back wall (8 x 3 m): a long window with blinds (city outside), a door at the left
export function officeWall(g, w, h) {
  const s = w / 8, X = x => (x + 4) * s, Y = y => h - y * s;
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#a8b0c0'], [1, '#9098a8']]); g.fillRect(0, 0, w, h);
  g.fillStyle = '#7a8498'; g.fillRect(0, Y(.1), w, .1 * s);
  g.fillStyle = '#8fb0d0'; g.fillRect(X(-2.4), Y(2.6), 3.6 * s, 1.4 * s);                                                          // window: sky
  g.fillStyle = '#6a7a98'; for (let i = 0; i < 9; i++) { const bx = X(-2.4 + i * .4), bh = (.3 + ((i * 37) % 7) / 10) * s; g.fillRect(bx, Y(1.2) - bh, .36 * s, bh); }   // the city
  g.fillStyle = 'rgba(240,244,250,.55)'; for (let y = 1.25; y < 2.6; y += .09) g.fillRect(X(-2.4), Y(y), 3.6 * s, .035 * s);        // blinds
  g.strokeStyle = '#5a6478'; g.lineWidth = .05 * s; g.strokeRect(X(-2.4), Y(2.6), 3.6 * s, 1.4 * s);
  g.fillStyle = '#6a6070'; g.fillRect(X(-3.8), Y(2.1), .9 * s, 2.1 * s); g.fillStyle = '#e8c27a'; g.beginPath(); g.arc(X(-3.0), Y(1.0), .03 * s, 0, 7); g.fill();
}
export function officeFloor(g, w, h) { g.fillStyle = '#5a5a68'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 20; i++) g.fillRect(0, (i / 20) * h, w, 3); }
// a desk with a monitor, seen from the front (1.6 x 1.25 m)
export function officeDesk(g, w, h) {
  const s = w / 1.6, Y = y => h - y * s;
  g.fillStyle = '#e8e2d6'; g.fillRect(0, Y(.76), w, .05 * s); g.fillStyle = '#c8c0b0'; g.fillRect(.05 * s, Y(.71), w - .1 * s, .5 * s);
  g.fillStyle = '#9a9288'; g.fillRect(.08 * s, Y(.21), .06 * s, .21 * s); g.fillRect(w - .14 * s, Y(.21), .06 * s, .21 * s);
  g.fillStyle = '#2a2e38'; g.fillRect(w * .5 - .03 * s, Y(1.0), .06 * s, .24 * s); g.beginPath(); g.roundRect(w * .5 - .3 * s, Y(1.25), .6 * s, .36 * s, .02 * s); g.fill();
  g.fillStyle = '#4a7ab0'; g.fillRect(w * .5 - .27 * s, Y(1.22), .54 * s, .3 * s);
  g.fillStyle = '#36b39b'; g.fillRect(.2 * s, Y(.9), .12 * s, .14 * s);                                                            // a mug
}
// the wall calendar (0.6 x 0.75 m): a month, one day circled
export function calendar(g, w, h, ring = 1) {
  g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#d0464f'; g.fillRect(0, 0, w, h * .18);
  g.fillStyle = '#fff'; g.font = `900 ${h * .1}px 'Inter Display'`; g.textAlign = 'center'; g.fillText('KASIM', w / 2, h * .13);
  g.fillStyle = '#3a3a48'; g.font = `800 ${h * .05}px 'Inter'`;
  for (let d = 1; d <= 30; d++) { const c = (d + 2) % 7, r = Math.floor((d + 2) / 7); g.fillText(String(d), w * (.1 + c * .133), h * (.3 + r * .13)); }
  const d = 24, c = (d + 2) % 7, r = Math.floor((d + 2) / 7), x = w * (.1 + c * .133), y = h * (.3 + r * .13) - h * .02;
  g.strokeStyle = '#e0702e'; g.lineWidth = w * .02; g.beginPath(); g.ellipse(x, y, w * .08, h * .055, 0, 0, Math.PI * 2 * ring); g.stroke();
  g.fillStyle = '#e0702e'; g.font = `900 ${h * .045}px 'Inter Display'`; g.globalAlpha = ring; g.fillText('DOĞUM GÜNÜ', w / 2, h * .96); g.globalAlpha = 1;
}
export function plant(g, w, h) {
  g.fillStyle = '#c96a4a'; g.fillRect(w * .3, h * .75, w * .4, h * .25); g.fillStyle = '#3a7a5a'; const R = rng(8);
  for (let i = 0; i < 16; i++) { g.save(); g.translate(w * .5, h * .78); g.rotate((R() - .5) * 1.6); g.beginPath(); g.ellipse(0, -h * (.22 + R() * .2), w * .09, h * (.2 + R() * .08), 0, 0, 7); g.fill(); g.restore(); }
}

// ------------------------------------------------------------------ the square at dusk (x = 300)
export function duskSky(g, w, h) {
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#2a3060'], [.5, '#6a4a80'], [.8, '#d08070'], [1, '#f0b080']]); g.fillRect(0, 0, w, h);
}
// a row of buildings with lit windows (30 x 12 m)
export function buildings(g, w, h) {
  const R = rng(17); let x = 0;
  while (x < w) {
    const bw = w * (.05 + R() * .06), bh = h * (.45 + R() * .5), col = ['#4a3e5a', '#3e3a52', '#52445e', '#45405a'][Math.floor(R() * 4)];
    g.fillStyle = col; g.fillRect(x, h - bh, bw, bh);
    for (let wy = h - bh + h * .04; wy < h - h * .06; wy += h * .07) for (let wx = x + bw * .12; wx < x + bw - bw * .2; wx += bw * .22) {
      g.fillStyle = R() < .45 ? `rgba(255,${200 + R() * 40},${120 + R() * 50},.9)` : 'rgba(20,16,30,.5)'; g.fillRect(wx, wy, bw * .12, h * .035);
    }
    x += bw + w * .004;
  }
}
export function plaza(g, w, h) {
  g.fillStyle = '#5a5262'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; for (let x = 0; x < w; x += w / 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += w / 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(255,240,220,.15)'; g.lineWidth = w * .006; g.beginPath(); g.arc(w / 2, h * .55, w * .12, 0, 7); g.stroke();   // a ring in the paving
}
export function lampPost(g, w, h) {
  g.fillStyle = '#1e1a26'; g.fillRect(w * .45, h * .08, w * .1, h * .92); g.fillRect(w * .2, h, w * .6, -h * .02);
  g.fillStyle = '#ffe0a8'; g.beginPath(); g.arc(w / 2, h * .07, w * .28, 0, 7); g.fill();
}
export function glow(g, w, h, col = '255,236,200', core = .18) {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(core, `rgba(${col},.55)`); gr.addColorStop(.5, `rgba(${col},.14)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
