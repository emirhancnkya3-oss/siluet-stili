// sets.js : Canvas 2D painters for "ATM Hatası" (flat vector look: flat fills, soft gradients, no outlines on the world).
// Colours are painted for neutral light; each set is tinted with material colour in story.js (tint sets, not people).
import { rng, vgrad, mix, rrect } from '/engine/src/layer.js';

// ------------------------------------------------------------------ the ATM street
// the wall behind the ATM: a low row of closed shops, a recess for the ATM in the middle, dark flats above.
// geometry in metres: card 24 x 11, the ATM recess at x = 0 (1.3 wide, 2.3 high), floor at the bottom edge
export const WALL = { W: 24, H: 7 };
export function shopWall(g, w, h) {
  const m = w / WALL.W, X = x => (x + WALL.W / 2) * m, Y = y => h - y * m;
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#2b2740'], [.6, '#3a3350'], [1, '#463c58']]); g.fillRect(0, 0, w, h);
  // plaster blocks on the upper floors
  const R = rng(4);
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = m * .02;
  for (let y = 3.4; y < WALL.H - .3; y += .55) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(w, Y(y)); g.stroke(); }
  // ground floor band (stone)
  g.fillStyle = '#3c3449'; g.fillRect(0, Y(3.2), w, 3.2 * m);
  g.fillStyle = '#231e30'; g.fillRect(0, Y(3.35), w, .18 * m);                                 // cornice
  // windows of the flats (dark holes, a few with a dim warm curtain)
  for (const fy of [4.4]) for (let x = -10.5; x <= 10.5; x += 3) {
    g.fillStyle = '#16131f'; g.fillRect(X(x - .55), Y(fy + 1.7), 1.1 * m, 1.7 * m);
    if (R() < .18) { g.fillStyle = 'rgba(214,150,96,.55)'; g.fillRect(X(x - .48), Y(fy + 1.62), .96 * m, 1.54 * m); g.fillStyle = 'rgba(60,30,30,.5)'; g.fillRect(X(x - .48), Y(fy + 1.62), .3 * m, 1.54 * m); }
    g.fillStyle = '#2a2436'; g.fillRect(X(x - .66), Y(fy - .02), 1.32 * m, .12 * m);           // sill
    g.fillStyle = '#100d17'; g.fillRect(X(x - .02), Y(fy + 1.7), .04 * m, 1.7 * m);             // window bar
  }
  // closed shops with roller shutters
  const shutter = (x0, x1, sign) => {
    g.fillStyle = '#1c1827'; g.fillRect(X(x0 - .1), Y(2.9), (x1 - x0 + .2) * m, 2.9 * m);
    g.fillStyle = vgrad(g, 0, Y(2.6), Y(0), [[0, '#5b5468'], [1, '#433d50']]); g.fillRect(X(x0), Y(2.6), (x1 - x0) * m, 2.6 * m);
    g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = .08; y < 2.6; y += .09) g.fillRect(X(x0), Y(y), (x1 - x0) * m, .025 * m);
    g.fillStyle = '#2a2436'; g.fillRect(X(x0), Y(.12), (x1 - x0) * m, .12 * m);
    if (sign) { g.fillStyle = '#211c2c'; g.fillRect(X(x0 + .2), Y(3.15), (x1 - x0 - .4) * m, .45 * m);
      g.fillStyle = 'rgba(230,214,190,.35)'; g.font = `700 ${.28 * m}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, X((x0 + x1) / 2), Y(2.93)); }
  };
  shutter(-9.5, -5.6, 'TERZİ'); shutter(-4.4, -1.2, 'BÜFE'); shutter(1.2, 4.4, 'KIRTASİYE'); shutter(5.6, 9.5, 'BERBER');
  // the ATM recess: a bank's front in one stone colour, a small sign above
  g.fillStyle = '#211d2d'; g.fillRect(X(-.9), Y(2.75), 1.8 * m, 2.75 * m);
  g.fillStyle = '#2e2a3d'; g.fillRect(X(-.8), Y(2.65), 1.6 * m, 2.65 * m);
  g.fillStyle = '#16131f'; g.fillRect(X(-.68), Y(2.05), 1.36 * m, 2.05 * m);                  // the hole the machine stands in
  // a stain of light on the stone around the hole (the screen lights its own frame)
  const gr = g.createRadialGradient(X(0), Y(1.45), 0, X(0), Y(1.45), 1.4 * m); gr.addColorStop(0, 'rgba(150,200,255,.28)'); gr.addColorStop(1, 'rgba(150,200,255,0)');
  g.fillStyle = gr; g.fillRect(X(-1.6), Y(3), 3.2 * m, 3 * m);
  // roof edge
  g.fillStyle = '#1d1928'; g.fillRect(0, 0, w, .25 * m);
  // drainpipes
  g.fillStyle = '#1d1928'; for (const x of [-11.2, -5, 5, 11.2]) g.fillRect(X(x), 0, .1 * m, h);
}

// the machine itself (1.1 x 1.95): body, the screen's frame (the screen is a separate card), keypad, card slot, cash slot
export const ATM = { w: 1.1, h: 1.95, screen: [0, 1.43, .5, .36], card: [-.36, 1.02], cash: [0, .86], keys: [.0, 1.06] };
export function atmBody(g, w, h) {
  const m = w / ATM.w, X = x => (x + ATM.w / 2) * m, Y = y => h - y * m;
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#5d6f86'], [.4, '#4a5a70'], [1, '#2f3a4c']]); rrect(g, X(-.55), Y(1.95), 1.1 * m, 1.95 * m, .05 * m); g.fill();
  g.fillStyle = '#c94a3d'; g.fillRect(X(-.55), Y(1.95), 1.1 * m, .16 * m);                         // the bank's red band
  g.fillStyle = '#fff1e2'; g.font = `800 ${.09 * m}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BANKA', X(0), Y(1.87));
  // screen bezel
  g.fillStyle = '#1b2230'; rrect(g, X(-.3), Y(1.64), .6 * m, .44 * m, .03 * m); g.fill();
  // side buttons
  g.fillStyle = '#7d8ba0'; for (let i = 0; i < 3; i++) { g.fillRect(X(-.36), Y(1.56 - i * .1), .045 * m, .045 * m); g.fillRect(X(.315), Y(1.56 - i * .1), .045 * m, .045 * m); }
  // shelf + keypad
  g.fillStyle = '#26303f'; g.fillRect(X(-.5), Y(1.17), 1.0 * m, .06 * m);
  g.fillStyle = '#37465a'; rrect(g, X(-.17), Y(1.12), .34 * m, .27 * m, .02 * m); g.fill();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { g.fillStyle = r === 3 && c !== 1 ? (c === 0 ? '#b8473d' : '#3f8f5a') : '#c8d0dc'; rrect(g, X(-.145 + c * .1), Y(1.09 - r * .062), .085 * m, .05 * m, .01 * m); g.fill(); }
  // card slot (left) with its green light
  g.fillStyle = '#1b2230'; rrect(g, X(-.45), Y(1.07), .18 * m, .1 * m, .015 * m); g.fill();
  g.fillStyle = '#05070a'; g.fillRect(X(-.43), Y(1.025), .14 * m, .015 * m);
  // cash slot
  g.fillStyle = '#1b2230'; rrect(g, X(-.24), Y(.92), .48 * m, .12 * m, .02 * m); g.fill();
  g.fillStyle = '#05070a'; g.fillRect(X(-.2), Y(.87), .4 * m, .025 * m);
  // receipt slot, lower panel, kick plate
  g.fillStyle = '#1b2230'; g.fillRect(X(.28), Y(1.05), .14 * m, .02 * m);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(X(-.5), Y(.7), 1.0 * m, .015 * m);
  g.fillStyle = '#222b39'; g.fillRect(X(-.55), Y(.12), 1.1 * m, .12 * m);
  g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(X(.44), Y(1.95), .06 * m, 1.95 * m);           // a highlight on the right edge
}
// the green light of the card slot (separate, so it can blink): a small additive card painted in this
export function slotLight(g, w, h) { g.fillStyle = '#7dff9a'; rrect(g, w * .1, h * .3, w * .8, h * .4, h * .2); g.fill(); }

// the screen: s = { mode: 'idle' | 'balance' | 'amount' | 'denied' | 'pin', press: 0..1 on the 20 $ key, t }
export function atmScreen(g, w, h, s) {
  const bg = s.mode === 'denied' ? vgrad(g, 0, 0, h, [[0, '#3a0d16'], [1, '#1c0610']]) : vgrad(g, 0, 0, h, [[0, '#1e5aa8'], [1, '#0d2f66']]);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const F = (wt, px) => `${wt} ${px * h}px Inter`;
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = F(700, .07); g.fillText('BANKA', w * .5, h * .1);
  g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(w * .06, h * .17, w * .88, h * .006);
  if (s.mode === 'idle') {
    g.fillStyle = '#ffffff'; g.font = F(800, .12); g.fillText('HOŞ GELDİNİZ', w * .5, h * .42);
    g.fillStyle = 'rgba(220,235,255,.85)'; g.font = F(600, .075); g.fillText('KARTINIZI TAKINIZ', w * .5, h * .6);
    // a card icon going into a slot
    const k = (s.t * .8) % 1; g.fillStyle = '#ffd166'; rrect(g, w * .44, h * (.7 + k * .08), w * .12, h * .1, h * .015); g.fill();
    g.fillStyle = '#0a1a38'; g.fillRect(w * .4, h * .72, w * .2, h * .025);
  } else if (s.mode === 'pin') {
    g.fillStyle = '#ffffff'; g.font = F(700, .09); g.fillText('ŞİFRENİZİ GİRİNİZ', w * .5, h * .4);
    g.font = F(800, .14); g.fillText('• • • •'.slice(0, Math.max(1, Math.round(s.n || 4)) * 2 - 1), w * .5, h * .62);
  } else if (s.mode === 'balance' || s.mode === 'amount') {
    g.fillStyle = 'rgba(220,235,255,.85)'; g.font = F(600, .07); g.fillText('BAKİYE', w * .5, h * .27);
    g.fillStyle = '#ffffff'; g.font = F(900, .13); g.fillText('3,00 $', w * .5, h * .39);
    // amount buttons: 20 $ on the left, 50 / 100 / 200 greyed
    const btn = (x, y, txt, hot) => {
      const sc = hot ? 1 + .08 * (s.press || 0) : 1, bw = w * .34 * sc, bh = h * .14 * sc;
      g.fillStyle = hot ? mix('#ffd166', '#ffffff', (s.press || 0) * .5) : 'rgba(255,255,255,.16)'; rrect(g, x - bw / 2, y - bh / 2, bw, bh, h * .03); g.fill();
      g.fillStyle = hot ? '#14223f' : 'rgba(255,255,255,.55)'; g.font = F(800, .075); g.fillText(txt, x, y + h * .005);
    };
    btn(w * .27, h * .6, '20 $', s.mode === 'amount'); btn(w * .73, h * .6, '50 $', false);
    btn(w * .27, h * .8, '100 $', false); btn(w * .73, h * .8, '200 $', false);
  } else if (s.mode === 'denied') {
    const pulse = .75 + .25 * Math.sin(s.t * 9);
    g.save(); g.shadowColor = '#ff3344'; g.shadowBlur = h * .06 * pulse;
    g.fillStyle = '#ff3b4a'; g.font = F(900, .14); g.fillText('İŞLEM', w * .5, h * .44); g.fillText('REDDEDİLDİ', w * .5, h * .61); g.restore();
    g.strokeStyle = '#ff3b4a'; g.lineWidth = h * .025; g.beginPath(); g.arc(w * .5, h * .82, h * .065, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(w * .5 - h * .035, h * .82 - h * .035); g.lineTo(w * .5 + h * .035, h * .82 + h * .035); g.moveTo(w * .5 + h * .035, h * .82 - h * .035); g.lineTo(w * .5 - h * .035, h * .82 + h * .035); g.stroke();
  }
  // scanlines and glass glare
  g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < h; y += h / 90) g.fillRect(0, y, w, h / 180);
  const gl = g.createLinearGradient(0, 0, w, h); gl.addColorStop(0, 'rgba(255,255,255,.1)'); gl.addColorStop(.35, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, h);
}

// the wall clock (a pharmacy-style digital clock): hh:mm in red segments
export function digiClock(g, w, h, txt) {
  g.fillStyle = '#120e18'; rrect(g, 0, 0, w, h, h * .12); g.fill();
  g.fillStyle = '#26202f'; rrect(g, w * .04, h * .1, w * .92, h * .8, h * .08); g.fill();
  g.save(); g.shadowColor = '#ff5a3c'; g.shadowBlur = h * .25; g.fillStyle = '#ff6a48';
  g.font = `700 ${h * .62}px 'JetBrains Mono'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h * .54); g.restore();
}

// the ground in front of the wall (seen from above): sidewalk tiles, curb, road with a dashed line
export function street(g, w, h) {
  g.fillStyle = '#2a2433'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3b3446'; g.fillRect(0, 0, w, h * .42);
  g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2;
  for (let x = 0; x < w; x += w / 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h * .42); g.stroke(); }
  for (let y = 0; y < h * .42; y += h / 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.fillStyle = '#5a5066'; g.fillRect(0, h * .42, w, h * .02);
  g.fillStyle = 'rgba(240,220,190,.2)'; for (let x = 0; x < w; x += w / 16) g.fillRect(x, h * .74, w / 34, h * .012);
}
export function lampPost(g, w, h) {
  g.fillStyle = '#0f0c16';
  g.fillRect(w * .46, h * .06, w * .08, h * .94);
  g.fillRect(w * .4, h * .92, w * .2, h * .08);
  g.beginPath(); g.moveTo(w * .5, h * .08); g.quadraticCurveTo(w * .52, h * .01, w * .82, h * .02); g.lineTo(w * .82, h * .04); g.quadraticCurveTo(w * .56, h * .04, w * .55, h * .1); g.fill();
  g.fillStyle = '#1b1526'; g.fillRect(w * .7, h * .02, w * .26, h * .02);
  g.fillStyle = '#ffe2b0'; g.fillRect(w * .73, h * .04, w * .2, h * .007);
}
export function bin(g, w, h) {
  g.fillStyle = '#14101c'; rrect(g, w * .1, h * .12, w * .8, h * .88, w * .06); g.fill();
  g.fillStyle = '#211b2c'; rrect(g, w * .05, h * .05, w * .9, h * .1, w * .04); g.fill();
}
// a banknote (front face): green-teal paper, a portrait oval, a big number
export function note(g, w, h) {
  g.fillStyle = '#7fc9a0'; rrect(g, 0, 0, w, h, h * .08); g.fill();
  g.fillStyle = '#5aa880'; g.fillRect(w * .04, h * .1, w * .92, h * .8);
  g.fillStyle = '#9bdcb7'; g.beginPath(); g.ellipse(w * .5, h * .5, w * .16, h * .32, 0, 0, 7); g.fill();
  g.fillStyle = '#3e7f60'; g.beginPath(); g.arc(w * .5, h * .44, h * .13, 0, 7); g.fill(); g.fillRect(w * .43, h * .55, w * .14, h * .2);
  g.fillStyle = '#e8fff0'; g.font = `900 ${h * .3}px Inter`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('20', w * .16, h * .32); g.fillText('20', w * .84, h * .7);
}

// ------------------------------------------------------------------ the bar
export function barWall(g, w, h) {
  const R = rng(21);
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#2a1d2c'], [1, '#3d2a35']]); g.fillRect(0, 0, w, h);
  // wood panels
  g.fillStyle = 'rgba(0,0,0,.16)'; for (let x = 0; x < w; x += w / 18) g.fillRect(x, 0, w * .004, h);
  // backlit shelf area in the middle
  const sx = w * .2, sw = w * .6, sy = h * .2, sh = h * .52;
  const bl = g.createLinearGradient(0, sy, 0, sy + sh); bl.addColorStop(0, '#6b3f2c'); bl.addColorStop(1, '#c47a3e'); g.fillStyle = bl; g.fillRect(sx, sy, sw, sh);
  for (let r = 0; r < 3; r++) {
    const y = sy + sh * (r + 1) / 3;
    g.fillStyle = '#21151d'; g.fillRect(sx, y - h * .012, sw, h * .018);
    for (let x = sx + w * .01; x < sx + sw - w * .02; x += w * (.018 + R() * .012)) {
      const bh = h * (.08 + R() * .07), bw = w * (.009 + R() * .008), col = ['#2e5a4c', '#6a2f2a', '#c9974a', '#3b3256', '#8a5a2a', '#e0c08a'][Math.floor(R() * 6)];
      g.fillStyle = col; g.globalAlpha = .9; rrect(g, x, y - h * .012 - bh, bw, bh, bw * .3); g.fill();
      g.fillRect(x + bw * .3, y - h * .012 - bh - h * .03, bw * .4, h * .032);
      g.globalAlpha = .35; g.fillStyle = '#fff2d8'; g.fillRect(x + bw * .15, y - h * .012 - bh * .9, bw * .18, bh * .7); g.globalAlpha = 1;
    }
  }
  // a mirror strip and a neon word
  g.save(); g.shadowColor = '#ff9a5a'; g.shadowBlur = h * .03; g.fillStyle = '#ffc48a'; g.font = `700 ${h * .07}px Inter`; g.textAlign = 'center'; g.fillText('BAR', w * .5, h * .14); g.restore();
  // framed pictures left and right
  g.fillStyle = '#1c1219'; g.fillRect(w * .07, h * .3, w * .08, h * .18); g.fillRect(w * .85, h * .3, w * .08, h * .18);
  g.fillStyle = '#5a3a3a'; g.fillRect(w * .078, h * .315, w * .064, h * .15); g.fillStyle = '#3b3256'; g.fillRect(w * .858, h * .315, w * .064, h * .15);
}
export function barCounter(g, w, h) {
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#5a3426'], [.12, '#3a2219'], [1, '#22140f']]); g.fillRect(0, 0, w, h);
  g.fillStyle = '#7a4a32'; g.fillRect(0, 0, w, h * .08);
  g.fillStyle = 'rgba(255,200,150,.25)'; g.fillRect(0, 0, w, h * .02);
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let x = w * .05; x < w; x += w / 9) g.fillRect(x, h * .14, w * .006, h * .86);
  g.fillStyle = '#c9974a'; g.fillRect(0, h * .86, w, h * .025);                                     // brass foot rail
}
export function stool(g, w, h) {
  g.fillStyle = '#1a1016'; g.fillRect(w * .46, h * .1, w * .08, h * .9);
  g.fillRect(w * .25, h * .62, w * .5, h * .03); g.fillRect(w * .3, h * .96, w * .4, h * .04);
  g.fillStyle = '#6a2f2a'; rrect(g, w * .1, 0, w * .8, h * .12, h * .05); g.fill();
}

// ------------------------------------------------------------------ the jet at dusk
export function duskSky(g, w, h) {
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#1f2350'], [.45, '#5a4880'], [.72, '#c06a78'], [.88, '#f39a62'], [1, '#ffd08a']]); g.fillRect(0, 0, w, h);
  const R = rng(9);
  for (let i = 0; i < 8; i++) { const x = R() * w, y = h * (.3 + R() * .45), cw = w * (.1 + R() * .2), ch = h * (.01 + R() * .015);
    g.fillStyle = 'rgba(110,70,120,.55)'; g.beginPath(); g.ellipse(x, y, cw, ch, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,170,120,.6)'; g.beginPath(); g.ellipse(x, y + ch * .4, cw * .9, ch * .45, 0, 0, Math.PI); g.fill(); }
}
export function runway(g, w, h) {
  g.fillStyle = '#2c2638'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a3346'; g.fillRect(0, h * .3, w, h * .4);
  g.fillStyle = 'rgba(255,240,220,.55)'; for (let x = 0; x < w; x += w / 12) g.fillRect(x, h * .49, w / 26, h * .02);
  g.fillStyle = '#ffd08a'; for (let x = 0; x < w; x += w / 30) { g.beginPath(); g.arc(x, h * .31, h * .006, 0, 7); g.fill(); g.beginPath(); g.arc(x, h * .69, h * .006, 0, 7); g.fill(); }
}
// a small business jet seen from the side, nose to the right; card 12 x 4 (metres), the wheels on the bottom edge
export function jet(g, w, h) {
  const m = w / 12, X = x => x * m, Y = y => h - y * m;
  g.fillStyle = '#e9e4ef';
  g.beginPath(); g.moveTo(X(.6), Y(2.4)); g.quadraticCurveTo(X(1.2), Y(1.6), X(3), Y(1.4)); g.lineTo(X(9.6), Y(1.4));
  g.quadraticCurveTo(X(11.8), Y(1.5), X(11.9), Y(2.1)); g.quadraticCurveTo(X(11.4), Y(2.9), X(9.8), Y(2.95)); g.lineTo(X(2.6), Y(2.95)); g.lineTo(X(1.4), Y(3.9)); g.lineTo(X(.6), Y(3.9)); g.closePath(); g.fill();
  g.fillStyle = '#c8c2d4'; g.fillRect(X(2.6), Y(1.75), X(7.2), .2 * m);                                  // belly shade
  g.fillStyle = '#c94a3d'; g.fillRect(X(2.4), Y(2.2), X(8.6), .12 * m);                                  // cheat line
  g.fillStyle = '#3b3256'; g.beginPath(); g.moveTo(X(10.4), Y(2.75)); g.lineTo(X(11.2), Y(2.55)); g.lineTo(X(10.9), Y(2.4)); g.lineTo(X(10.3), Y(2.45)); g.fill();
  for (let i = 0; i < 6; i++) { g.fillStyle = '#ffd59a'; rrect(g, X(3.6 + i * .95), Y(2.62), .4 * m, .3 * m, .12 * m); g.fill(); }
  g.fillStyle = '#d8d2e2'; g.beginPath(); g.moveTo(X(4.5), Y(1.75)); g.lineTo(X(7.2), Y(1.65)); g.lineTo(X(4.9), Y(.95)); g.lineTo(X(4.2), Y(.95)); g.fill();   // wing
  g.fillStyle = '#d8d2e2'; rrect(g, X(1.6), Y(3.05), 1.8 * m, .55 * m, .25 * m); g.fill();                 // engine
  g.fillStyle = '#1a1622'; for (const x of [3.4, 9.6]) { g.fillRect(X(x), Y(1.4), .1 * m, .9 * m); g.beginPath(); g.arc(X(x + .05), Y(.28), .28 * m, 0, 7); g.fill(); }
  g.fillStyle = '#2a2436'; g.fillRect(X(9.0), Y(2.85), .7 * m, 1.3 * m);                                // open door
}
export function stairs(g, w, h) {
  g.fillStyle = '#d8d2e2'; const n = 6;
  for (let i = 0; i < n; i++) g.fillRect(w * i / n, h * (1 - (i + 1) / n), w / n + 1, h * (i + 1) / n);
  g.fillStyle = '#9a93a8'; for (let i = 0; i < n; i++) g.fillRect(w * i / n, h * (1 - (i + 1) / n), w / n + 1, h * .02);
  g.strokeStyle = '#2a2436'; g.lineWidth = w * .02; g.beginPath(); g.moveTo(0, h * .7); g.lineTo(w, -h * .05); g.stroke();
}

// ------------------------------------------------------------------ the pool villa at night
export function villa(g, w, h) {
  const R = rng(31);
  g.fillStyle = '#d6cbd8'; g.fillRect(w * .05, h * .3, w * .55, h * .7); g.fillRect(w * .5, h * .55, w * .45, h * .45);
  g.fillStyle = '#b5a8bd'; g.fillRect(w * .02, h * .27, w * .61, h * .04); g.fillRect(w * .47, h * .52, w * .5, h * .035);
  const win = (x, y, ww, hh) => { const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#ffcf8a'); gr.addColorStop(1, '#ff9e5a'); g.fillStyle = gr; g.fillRect(x, y, ww, hh);
    g.fillStyle = 'rgba(80,40,40,.35)'; g.fillRect(x + ww * .48, y, ww * .04, hh);
    for (let i = 0; i < 2; i++) if (R() < .7) { const px = x + ww * (.2 + R() * .6), py = y + hh; g.fillStyle = 'rgba(60,30,40,.7)'; g.beginPath(); g.arc(px, py - hh * .55, hh * .09, 0, 7); g.fill(); g.fillRect(px - hh * .07, py - hh * .45, hh * .14, hh * .45); } };
  win(w * .1, h * .38, w * .2, h * .22); win(w * .35, h * .38, w * .2, h * .22); win(w * .1, h * .7, w * .45, h * .3); win(w * .56, h * .64, w * .34, h * .36);
}
export function pool(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5fe0e8'); gr.addColorStop(1, '#1d8fb0'); g.fillStyle = gr; rrect(g, 0, 0, w, h, h * .05); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = h * .012; const R = rng(4);
  for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * h, l = w * (.03 + R() * .06); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - h * .02, x + l, y); g.stroke(); }
  g.strokeStyle = '#e8e2ee'; g.lineWidth = h * .04; rrect(g, 0, 0, w, h, h * .05); g.stroke();
}
export function palm(g, w, h, seed = 2) {
  const R = rng(seed); g.fillStyle = '#120d1b'; g.strokeStyle = '#120d1b';
  g.lineWidth = w * .05; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .5, h); g.quadraticCurveTo(w * .42, h * .5, w * .55, h * .2); g.stroke();
  for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI + (R() - .5) * .3, L = w * (.32 + R() * .14);
    g.save(); g.translate(w * .55, h * .2); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, -L * .18, L, L * .25); g.quadraticCurveTo(L * .5, L * .02, 0, 0); g.fill(); g.restore(); }
}
export function stringLights(g, w, h) {
  g.strokeStyle = 'rgba(20,14,26,.9)'; g.lineWidth = h * .02;
  g.beginPath(); g.moveTo(0, h * .2); g.quadraticCurveTo(w * .5, h * .9, w, h * .2); g.stroke();
  for (let i = 1; i < 24; i++) { const k = i / 24, x = w * k, y = h * .2 + (h * .7) * 4 * k * (1 - k) * .5 + h * .05;
    g.fillStyle = ['#ffd38a', '#ff9a8a', '#9ad8ff', '#c8ff9a'][i % 4]; g.beginPath(); g.arc(x, y, h * .045, 0, 7); g.fill(); }
}

// ------------------------------------------------------------------ the bedroom, the psychologist, the police, the cell
export function roomWall(g, w, h, { col = ['#232037', '#2f2a44'], win = null, frames = [] } = {}) {
  g.fillStyle = vgrad(g, 0, 0, h, [[0, col[0]], [1, col[1]]]); g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h * .9, w, h * .1);
  if (win) {
    const [x, y, ww, hh, night] = win;
    g.fillStyle = '#16121f'; g.fillRect(w * x - w * .01, h * y - w * .01, w * ww + w * .02, h * hh + w * .02);
    const gr = g.createLinearGradient(0, h * y, 0, h * (y + hh));
    if (night) { gr.addColorStop(0, '#0d1434'); gr.addColorStop(1, '#2d2c5c'); } else { gr.addColorStop(0, '#3a3a6a'); gr.addColorStop(1, '#6a5a8a'); }
    g.fillStyle = gr; g.fillRect(w * x, h * y, w * ww, h * hh);
    if (night) { g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(w * (x + ww * .7), h * (y + hh * .3), w * ww * .09, 0, 7); g.fill();
      g.fillStyle = '#1d1838'; const R = rng(5); let bx = w * x; while (bx < w * (x + ww)) { const bw = w * ww * (.08 + R() * .1), bh = h * hh * (.15 + R() * .3); g.fillRect(bx, h * (y + hh) - bh, bw, bh); bx += bw; } }
    g.fillStyle = '#16121f'; g.fillRect(w * (x + ww / 2) - w * .004, h * y, w * .008, h * hh); g.fillRect(w * x, h * (y + hh / 2) - w * .004, w * ww, w * .008);
  }
  for (const [x, y, ww, hh, c] of frames) { g.fillStyle = '#17121e'; g.fillRect(w * x, h * y, w * ww, h * hh); g.fillStyle = c; g.fillRect(w * x + w * .006, h * y + w * .006, w * ww - w * .012, h * hh - w * .012); }
}
export function floor(g, w, h, col = '#2a2233') {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += h / 14) g.fillRect(0, y, w, h * .006);
}
// a bed seen from the side: card 2.3 x 1.1 (metres); the mattress top is at 0.55 m
export const BED = { w: 2.3, h: 1.1, top: .55 };
export function bed(g, w, h) {
  const m = w / BED.w, Y = y => h - y * m;
  g.fillStyle = '#2a2033'; g.fillRect(0, Y(1.1), .1 * m, 1.1 * m);                 // headboard (left)
  g.fillStyle = '#2a2033'; g.fillRect(w - .07 * m, Y(.6), .07 * m, .6 * m);
  g.fillStyle = '#3b3256'; g.fillRect(.1 * m, Y(.42), w - .17 * m, .3 * m);          // frame
  g.fillStyle = '#d9d2e6'; rrect(g, .1 * m, Y(.55), w - .17 * m, .16 * m, .05 * m); g.fill();   // mattress
  g.fillStyle = '#efe9f5'; rrect(g, .14 * m, Y(.7), .45 * m, .17 * m, .07 * m); g.fill();      // pillow
  g.fillStyle = '#6a5a9a'; rrect(g, .7 * m, Y(.62), w - .8 * m, .22 * m, .07 * m); g.fill();   // blanket (over the legs)
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(.7 * m, Y(.45), w - .8 * m, .05 * m);
  g.fillStyle = '#1a1424'; g.fillRect(.12 * m, Y(.12), .06 * m, .12 * m); g.fillRect(w - .15 * m, Y(.12), .06 * m, .12 * m);
}
export function nightstand(g, w, h) {
  g.fillStyle = '#2f2638'; g.fillRect(0, h * .05, w, h * .95); g.fillStyle = '#3d3348'; g.fillRect(0, 0, w, h * .08);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(w * .1, h * .3, w * .8, h * .02); g.fillStyle = '#c9974a'; g.fillRect(w * .45, h * .2, w * .1, h * .03);
}
export function moneyStack(g, w, h) {
  for (let i = 0; i < 5; i++) { const y = h - (i + 1) * h * .18; g.fillStyle = i % 2 ? '#5aa880' : '#7fc9a0'; rrect(g, w * (.02 + (i % 3) * .02), y, w * .92, h * .17, h * .03); g.fill();
    g.fillStyle = '#e8d9a8'; g.fillRect(w * .42, y, w * .14, h * .17); }
}
// a couch for lying (chaise), card 2.2 x 1.0, the seat at 0.45 m, the raised head end on the left
export const COUCH = { w: 2.2, h: 1.0, seat: .45 };
export function couch(g, w, h) {
  const m = w / COUCH.w, Y = y => h - y * m;
  g.fillStyle = '#7a3f3a'; rrect(g, 0, Y(.95), .5 * m, .8 * m, .15 * m); g.fill();
  g.fillStyle = '#8f4a42'; rrect(g, .1 * m, Y(.5), w - .1 * m, .32 * m, .08 * m); g.fill();
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(.1 * m, Y(.24), w - .1 * m, .06 * m);
  g.fillStyle = '#2a1a1a'; for (const x of [.2, 2.0]) g.fillRect(x * m, Y(.18), .07 * m, .18 * m);
}
export function armchair(g, w, h) {
  g.fillStyle = '#3b3256'; rrect(g, w * .58, 0, w * .38, h * .85, w * .1); g.fill();
  g.fillStyle = '#4d4370'; rrect(g, w * .02, h * .45, w * .9, h * .25, w * .08); g.fill();
  g.fillStyle = '#2a2240'; g.fillRect(w * .1, h * .7, w * .06, h * .3); g.fillRect(w * .8, h * .7, w * .06, h * .3);
}
export function floorLamp(g, w, h) {
  g.fillStyle = '#1a1420'; g.fillRect(w * .48, h * .2, w * .04, h * .8); g.fillRect(w * .3, h * .97, w * .4, h * .03);
  g.fillStyle = '#f2d6a0'; g.beginPath(); g.moveTo(w * .2, h * .22); g.lineTo(w * .8, h * .22); g.lineTo(w * .65, 0); g.lineTo(w * .35, 0); g.fill();
}
// the police station front: card 14 x 7
export function policeFront(g, w, h) {
  const m = w / 14, X = x => (x + 7) * m, Y = y => h - y * m;
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#2c2c44'], [1, '#3a3852']]); g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.15)'; for (let y = .5; y < 7; y += .5) g.fillRect(0, Y(y), w, .02 * m);
  // windows (lit, cool)
  for (const x of [-5.5, -3.5, 3.5, 5.5]) for (const y of [1.2, 4]) { g.fillStyle = '#1a1828'; g.fillRect(X(x - .6), Y(y + 1.6), 1.2 * m, 1.6 * m);
    g.fillStyle = 'rgba(190,210,255,.55)'; g.fillRect(X(x - .52), Y(y + 1.52), 1.04 * m, 1.44 * m); g.fillStyle = '#1a1828'; g.fillRect(X(x - .02), Y(y + 1.6), .04 * m, 1.6 * m); }
  // entrance: door with warm light inside
  g.fillStyle = '#1a1828'; g.fillRect(X(-1.4), Y(3.4), 2.8 * m, 3.4 * m);
  const gr = g.createLinearGradient(0, Y(2.9), 0, Y(0)); gr.addColorStop(0, '#ffd8a0'); gr.addColorStop(1, '#e8a060'); g.fillStyle = gr; g.fillRect(X(-1.1), Y(2.9), 2.2 * m, 2.9 * m);
  g.fillStyle = '#1a1828'; g.fillRect(X(-.03), Y(2.9), .06 * m, 2.9 * m);
  // the sign
  g.fillStyle = '#1f3c8a'; rrect(g, X(-2.2), Y(4.6), 4.4 * m, .9 * m, .1 * m); g.fill();
  g.fillStyle = '#ffffff'; g.font = `900 ${.62 * m}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLİS', X(0), Y(4.13));
}
export function steps(g, w, h) {
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#4a465e' : '#55516a'; g.fillRect(w * i * .08, h * (1 - (4 - i) / 4), w - w * i * .16, h * (4 - i) / 4); }
}
export function policeDesk(g, w, h) {
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#3a4a6a'], [1, '#232d44']]); g.fillRect(0, h * .06, w, h * .94);
  g.fillStyle = '#556a90'; g.fillRect(0, 0, w, h * .08);
  g.fillStyle = '#d8dceb'; g.font = `800 ${h * .14}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DANIŞMA', w * .5, h * .45);
}
export function noticeBoard(g, w, h) {
  g.fillStyle = '#5a4430'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a6a48'; g.fillRect(w * .04, h * .05, w * .92, h * .9);
  const R = rng(3); for (let i = 0; i < 7; i++) { g.fillStyle = ['#efe9f5', '#ffe9a8', '#dfe8ff'][i % 3]; const x = w * (.08 + R() * .7), y = h * (.1 + R() * .6); g.fillRect(x, y, w * .2, h * .26); g.fillStyle = '#c94a3d'; g.beginPath(); g.arc(x + w * .1, y + h * .03, w * .015, 0, 7); g.fill(); }
}
export function cellWall(g, w, h) {
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#2a2a38'], [1, '#383646']]); g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = h * .004; const R = rng(8);
  for (let y = 0; y < h; y += h / 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); const off = (Math.round(y / (h / 16)) % 2) * w / 16; for (let x = off; x < w; x += w / 8) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h / 16); g.stroke(); } }
  // tally marks scratched on the wall
  g.strokeStyle = 'rgba(220,210,200,.35)'; g.lineWidth = h * .006;
  for (let k = 0; k < 6; k++) { const x0 = w * (.6 + k * .05), y0 = h * .38; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x0 + i * w * .008, y0); g.lineTo(x0 + i * w * .008, y0 + h * .06); g.stroke(); } g.beginPath(); g.moveTo(x0 - w * .004, y0 + h * .05); g.lineTo(x0 + w * .03, y0 + h * .01); g.stroke(); }
  // small barred window, moonlight
  g.fillStyle = '#16141e'; g.fillRect(w * .2, h * .12, w * .16, h * .14);
  g.fillStyle = '#26305c'; g.fillRect(w * .21, h * .13, w * .14, h * .12);
  g.fillStyle = '#16141e'; for (let i = 1; i < 4; i++) g.fillRect(w * (.21 + i * .035), h * .13, w * .006, h * .12);
}
export function bench(g, w, h) { g.fillStyle = '#4a3a30'; g.fillRect(0, 0, w, h * .25); g.fillStyle = '#2a201c'; g.fillRect(w * .05, h * .25, w * .05, h * .75); g.fillRect(w * .9, h * .25, w * .05, h * .75); }
export function bars(g, w, h) {
  g.fillStyle = '#0c0b12';
  for (let i = 0; i < 7; i++) g.fillRect(w * (.04 + i * .155), 0, w * .045, h);
  g.fillRect(0, h * .12, w, h * .03); g.fillRect(0, h * .82, w, h * .03);
  g.fillStyle = 'rgba(200,210,255,.15)'; for (let i = 0; i < 7; i++) g.fillRect(w * (.04 + i * .155) + w * .03, 0, w * .008, h);
}
