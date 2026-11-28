// oda.js : painters for "Uykuyla Savaş": the gamer's dark room (lit by the monitor only), the bathroom, the game on the
// screen and the small things that pile up on the desk. Flat vector look: flat fills, soft gradients, no outlines on the
// world. Colours are painted for neutral light; story.js tints the sets for the dark (material colour).
import { rng, vgrad, mix } from '/engine/src/layer.js';

// ------------------------------------------------------------------ the room
// back wall, 8 x 3.2 m, origin bottom-left = (-4, 0). Window (curtains closed) at x 1.3..2.7, y 1.2..2.75; door at -3.35..-2.45
export const WALL = { W: 8, H: 3.2, win: [1.3, 2.7, 1.2, 2.75], door: [-3.35, -2.45, 0, 2.1], hook: [-2.6, 1.86] };
export function wall(g, w, h) {
  const s = w / WALL.W, X = x => (x + WALL.W / 2) * s, Y = y => h - y * s;
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#4e4a63'], [.6, '#5a5470'], [1, '#4d4760']]); g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += .42 * s) { g.fillStyle = 'rgba(255,255,255,.022)'; g.fillRect(x, 0, .18 * s, h); }
  g.fillStyle = '#342c46'; g.fillRect(0, Y(.16), w, .16 * s);                                                    // skirting
  // window with the curtains drawn: two heavy panels and a valance; the gap between them is a light card (story.js)
  const [x0, x1, y0, y1] = WALL.win, xm = (x0 + x1) / 2;
  g.fillStyle = '#2a2238'; g.fillRect(X(x0) - .1 * s, Y(y1) - .1 * s, (x1 - x0 + .2) * s, (y1 - y0 + .2) * s);
  for (const [a, b] of [[x0 - .35, xm - .015], [xm + .015, x1 + .35]]) {
    g.fillStyle = '#3f4e72'; g.fillRect(X(a), Y(y1 + .2), (b - a) * s, (y1 - y0 + .55) * s);
    for (let k = 0; k < 6; k++) { const fx = a + (b - a) * (k + .5) / 6; g.fillStyle = k % 2 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.05)'; g.fillRect(X(fx) - .05 * s, Y(y1 + .2), .1 * s, (y1 - y0 + .55) * s); }
  }
  g.fillStyle = '#2a2238'; g.fillRect(X(x0 - .45), Y(y1 + .28), (x1 - x0 + .9) * s, .1 * s);
  // the door at the left, a hook on it (the coat is a card of its own)
  const [d0, d1, , dh] = WALL.door;
  g.fillStyle = '#2a2238'; g.fillRect(X(d0) - .08 * s, Y(dh) - .08 * s, (d1 - d0 + .16) * s, (dh + .08) * s);
  g.fillStyle = '#4a3a48'; g.fillRect(X(d0), Y(dh), (d1 - d0) * s, dh * s);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = .03 * s; g.strokeRect(X(d0 + .1), Y(dh - .12), (d1 - d0 - .2) * s, .8 * s); g.strokeRect(X(d0 + .1), Y(1.05), (d1 - d0 - .2) * s, .85 * s);
  g.fillStyle = '#b08a52'; g.beginPath(); g.arc(X(d1 - .1), Y(1.0), .03 * s, 0, 7); g.fill();
  g.fillStyle = '#1e1826'; g.fillRect(X(WALL.hook[0]) - .02 * s, Y(WALL.hook[1]) - .03 * s, .04 * s, .07 * s);
  // a game poster: an orange sun over hills, a little hero with a sword
  g.fillStyle = '#231c30'; g.fillRect(X(-1.75), Y(2.7), .86 * s, 1.16 * s);
  g.fillStyle = vgrad(g, 0, Y(2.65), Y(1.6), [[0, '#5a3d78'], [.6, '#d36a4a'], [1, '#f0a35a']]); g.fillRect(X(-1.7), Y(2.65), .76 * s, 1.06 * s);
  g.fillStyle = '#ffd59a'; g.beginPath(); g.arc(X(-1.32), Y(2.05), .17 * s, 0, 7); g.fill();
  g.fillStyle = '#2b1d3b'; g.beginPath(); g.moveTo(X(-1.7), Y(1.59)); g.lineTo(X(-1.5), Y(1.95)); g.lineTo(X(-1.32), Y(1.78)); g.lineTo(X(-1.1), Y(2.0)); g.lineTo(X(-.94), Y(1.85)); g.lineTo(X(-.94), Y(1.59)); g.fill();
  g.fillStyle = '#16101e'; g.beginPath(); g.arc(X(-1.32), Y(1.86), .035 * s, 0, 7); g.fill(); g.fillRect(X(-1.335), Y(1.84), .03 * s, .1 * s);
  g.strokeStyle = '#16101e'; g.lineWidth = .012 * s; g.beginPath(); g.moveTo(X(-1.3), Y(1.8)); g.lineTo(X(-1.2), Y(1.92)); g.stroke();
  g.fillStyle = 'rgba(255,230,200,.8)'; g.font = `900 ${.07 * s}px 'Inter Display'`; g.textAlign = 'center'; g.fillText('SON SAVAŞ', X(-1.32), Y(2.48));
  // a shelf with a few figures and a trophy
  g.fillStyle = '#2e2640'; g.fillRect(X(-.65), Y(2.22), 1.05 * s, .05 * s);
  g.fillStyle = '#c89a4a'; g.fillRect(X(.15), Y(2.47), .1 * s, .2 * s); g.beginPath(); g.arc(X(.2), Y(2.47), .07 * s, Math.PI, 0); g.fill(); g.fillRect(X(.12), Y(2.27), .16 * s, .05 * s);
  for (const [x, c] of [[-.5, '#36b39b'], [-.35, '#e0602f'], [-.2, '#7b61c9']]) { g.fillStyle = c; g.beginPath(); g.arc(X(x), Y(2.4), .045 * s, 0, 7); g.fill(); g.fillRect(X(x) - .035 * s, Y(2.36), .07 * s, .1 * s); }
  // a cable down the wall from the desk
  g.strokeStyle = 'rgba(20,16,28,.7)'; g.lineWidth = .015 * s; g.beginPath(); g.moveTo(X(.9), Y(.74)); g.quadraticCurveTo(X(.95), Y(.4), X(1.15), Y(.16)); g.stroke();
}
export function floor(g, w, h) {
  g.fillStyle = '#3e3140'; g.fillRect(0, 0, w, h);
  const R = rng(4), bw = w / 22;
  for (let i = 0; i < 22; i++) {
    g.fillStyle = `rgba(255,220,200,${.015 + R() * .03})`; g.fillRect(i * bw, 0, bw, h);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(i * bw, 0, 3, h);
    for (let y = R() * h * .3; y < h; y += h * (.25 + R() * .3)) g.fillRect(i * bw, y, bw, 3);
  }
  g.fillStyle = '#273a48'; g.beginPath(); g.ellipse(w * .47, h * .42, w * .2, h * .2, 0, 0, 7); g.fill();          // a round rug under the chair
  g.strokeStyle = 'rgba(233,220,196,.35)'; g.lineWidth = 6; g.beginPath(); g.ellipse(w * .47, h * .42, w * .17, h * .17, 0, 0, 7); g.stroke();
}
// the gaming desk seen from the front: 2.0 x 0.74 m card, top at 0.74 m; an orange LED strip under the front edge
export const DESK = { w: 2.0, h: .76, top: .74 };
export function desk(g, w, h) {
  const s = w / DESK.w, Y = y => h - y * s;
  g.fillStyle = '#211b2a'; for (const x of [.06, 1.84]) g.fillRect(x * s, Y(.7), .1 * s, .7 * s);                   // leg panels
  g.fillStyle = '#2a2334'; g.fillRect(.04 * s, Y(.7), w - .08 * s, .06 * s);
  g.fillStyle = '#2f2839'; g.beginPath(); g.roundRect(0, Y(.76), w, .07 * s, .012 * s); g.fill();                    // the front edge of the top
  g.fillStyle = 'rgba(255,225,195,.18)'; g.fillRect(.02 * s, Y(.76), w - .04 * s, .012 * s);
  g.fillStyle = '#ff9a4a'; g.fillRect(.08 * s, Y(.69) - .01 * s, w - .16 * s, .012 * s);                             // the LED strip
  g.fillStyle = '#1a1522'; g.fillRect(1.2 * s, Y(.62), .5 * s, .5 * s); g.fillStyle = '#26202f'; g.fillRect(1.23 * s, Y(.59), .44 * s, .44 * s);   // the PC tower under the desk
  g.fillStyle = '#ff8a3c'; g.fillRect(1.26 * s, Y(.55), .02 * s, .36 * s); g.beginPath(); g.arc(1.45 * s, Y(.35), .08 * s, 0, 7); g.strokeStyle = '#ff9a4a'; g.lineWidth = .01 * s; g.stroke();
}
export function deskTop(g, w, h) {
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#2b2434'], [1, '#352d40']]); g.fillRect(0, 0, w, h);
  g.fillStyle = '#1b1722'; g.beginPath(); g.roundRect(w * .02, h * .3, w * .44, h * .62, h * .05); g.fill();          // the mouse mat
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, w, h * .05);
}
// keyboard lying on the desk (0.44 x 0.15 m): dark keys over an orange underglow
export function keyboard(g, w, h) {
  g.fillStyle = 'rgba(255,140,60,.55)'; g.beginPath(); g.roundRect(0, 0, w, h, h * .12); g.fill();
  g.fillStyle = '#17131d'; g.beginPath(); g.roundRect(w * .01, h * .04, w * .98, h * .92, h * .1); g.fill();
  g.fillStyle = '#2c2635'; for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) g.fillRect(w * (.03 + c * .063), h * (.1 + r * .17), w * .052, h * .13);
  g.fillStyle = 'rgba(255,170,90,.55)'; for (const c of [1, 2, 3]) g.fillRect(w * (.03 + c * .063), h * (.1 + 2 * .17), w * .052, h * .13);   // W A S D lit
}
export function mouse(g, w, h) {
  g.fillStyle = '#17131d'; g.beginPath(); g.ellipse(w / 2, h / 2, w * .48, h * .46, 0, 0, 7); g.fill();
  g.fillStyle = '#ff8a3c'; g.fillRect(w * .47, h * .1, w * .06, h * .3);
}
// the monitor: bezel, stand and base (0.86 x 0.82 m card, the bottom of the base at 0); the lit screen is its own card
export const MON = { w: .86, h: .82, sw: .76, sh: .44, scy: .565 };
export function monitor(g, w, h) {
  const s = w / MON.w, Y = y => h - y * s;
  g.fillStyle = '#121017'; g.beginPath(); g.ellipse(w / 2, Y(.015), .2 * s, .025 * s, 0, 0, 7); g.fill();
  g.fillRect(w / 2 - .03 * s, Y(.33), .06 * s, .32 * s);
  g.fillStyle = '#16131c'; g.beginPath(); g.roundRect(w / 2 - .41 * s, Y(MON.scy + .25), .82 * s, .5 * s, .015 * s); g.fill();
  g.fillStyle = '#ff8a3c'; g.fillRect(w / 2 - .02 * s, Y(MON.scy - .233), .04 * s, .006 * s);
}
// the game on the screen. o: { t, fire (0..1 flash of the last shot), dead (0..1), off (0..1 the power-off), ghost (0..1 double image) }
export function game(g, w, h, o) {
  const t = o.t;
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  if (o.off >= 1) return;
  const scene = () => {
    g.fillStyle = vgrad(g, 0, 0, h, [[0, '#3a2a5c'], [.55, '#c8604a'], [.85, '#f0a058'], [1, '#f6c47a']]); g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe2a8'; g.beginPath(); g.arc(w * .68, h * .5, h * .16, 0, 7); g.fill();
    const R = rng(3);
    g.fillStyle = '#4a2d55'; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 12; i++) g.lineTo(w * i / 12, h * (.62 + R() * .12)); g.lineTo(w, h); g.fill();
    g.fillStyle = '#2a1b36'; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 8; i++) g.lineTo(w * i / 8, h * (.76 + R() * .08)); g.lineTo(w, h); g.fill();
    // the player's avatar and the enemies coming at him
    const ax = w * .28, ay = h * .8;
    g.fillStyle = '#120c18'; g.beginPath(); g.arc(ax, ay - h * .12, h * .035, 0, 7); g.fill(); g.fillRect(ax - h * .012, ay - h * .1, h * .024, h * .1);
    g.strokeStyle = '#120c18'; g.lineWidth = h * .012; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax, ay - h * .07); g.lineTo(ax + h * .07, ay - h * .1 - o.fire * h * .04); g.stroke();
    for (let i = 0; i < 4; i++) {
      const x = w * (1.05 - ((t * .18 + i * .27) % 1) * .7), y = h * (.78 - (i % 2) * .05), hit = x < ax + w * .12;
      if (hit) continue;
      g.fillStyle = '#1c1020'; g.beginPath(); g.ellipse(x, y - h * .03, h * .05, h * .04, 0, 0, 7); g.fill();
      g.fillStyle = '#ff7a3a'; g.beginPath(); g.arc(x - h * .02, y - h * .04, h * .008, 0, 7); g.fill();
    }
    // shots and bursts
    if (o.fire > .02) {
      g.globalAlpha = o.fire; g.fillStyle = '#fff0c8'; g.beginPath(); g.arc(ax + w * .2 + (1 - o.fire) * w * .3, ay - h * .1, h * .05 * (1 + (1 - o.fire) * 2), 0, 7); g.fill();
      g.fillStyle = '#ff9a4a'; g.beginPath(); g.arc(ax + w * .2 + (1 - o.fire) * w * .3, ay - h * .1, h * .09 * (1 + (1 - o.fire) * 2), 0, 7); g.globalAlpha = o.fire * .5; g.fill(); g.globalAlpha = 1;
    }
    // HUD: health bar and the score
    g.fillStyle = 'rgba(20,12,28,.6)'; g.fillRect(w * .04, h * .06, w * .3, h * .06);
    g.fillStyle = '#ffb45a'; g.fillRect(w * .045, h * .07, w * .29 * (o.hp ?? .8), h * .04);
    g.fillStyle = '#fff0d8'; g.font = `900 ${h * .08}px 'Inter Display'`; g.textAlign = 'right'; g.fillText(String(o.score ?? 0).padStart(6, '0'), w * .96, h * .13);
  };
  g.save();
  if (o.ghost > 0) {                                   // the screen blurs: a soft, doubled image that drifts
    g.filter = `blur(${o.ghost * h * .025}px)`; scene();
    g.globalAlpha = .45 * o.ghost; g.translate(Math.sin(t * 2.2) * w * .03 * o.ghost, 0); scene(); g.globalAlpha = 1;
  } else scene();
  g.restore(); g.filter = 'none';
  if (o.dead > 0) {
    g.fillStyle = `rgba(10,6,16,${.55 * o.dead})`; g.fillRect(0, 0, w, h);
    g.globalAlpha = o.dead; g.fillStyle = '#ffd08a'; g.font = `900 ${h * .17}px 'Inter Display'`; g.textAlign = 'center'; g.fillText('ELENDİN', w / 2, h * .52);
    g.font = `800 ${h * .06}px 'Inter'`; g.fillStyle = 'rgba(255,230,200,.8)'; g.fillText('TEKRAR OYNA?', w / 2, h * .66); g.globalAlpha = 1;
  }
  // scan lines
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5);
  // the power-off: the picture folds into a bright line, the line into a dot, then black
  if (o.off > 0) {
    const k = o.off; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const lh = Math.max(2, h * (1 - k / .35)), lw = k < .35 ? w : w * Math.max(0, 1 - (k - .35) / .3);
    g.globalAlpha = k < .65 ? 1 : Math.max(0, 1 - (k - .65) / .2); g.fillStyle = '#fff4e0';
    g.fillRect(w / 2 - lw / 2, h / 2 - lh / 2, lw, lh); g.globalAlpha = 1;
  }
}

// ------------------------------------------------------------------ things on the desk and the floor
export const CUPC = [['#efe4cf', '#e0602f'], ['#3a6f86', '#efe4cf'], ['#e8c27a', '#7a4a2a'], ['#c94a5a', '#efe4cf'], ['#efe4cf', '#36b39b'], ['#7b61c9', '#e8c27a'], ['#efe4cf', '#4a6ad0'], ['#5aa66e', '#efe4cf']];
// a mug standing (card w x h, the mug fills it): full = coffee to the brim, else dregs
export function cup(g, w, h, [c, band] = CUPC[0], full = false) {
  g.strokeStyle = c; g.lineWidth = w * .11; g.beginPath(); g.arc(w * .72, h * .58, w * .17, -1.4, 1.4); g.stroke();
  g.fillStyle = c; g.beginPath(); g.roundRect(w * .1, h * .22, w * .6, h * .74, [w * .03, w * .03, w * .14, w * .14]); g.fill();
  g.fillStyle = band; g.fillRect(w * .1, h * .5, w * .6, h * .14);
  g.fillStyle = 'rgba(40,20,30,.22)'; g.fillRect(w * .1, h * .22, w * .16, h * .74);
  g.fillStyle = mix(c, '#ffffff', .4); g.beginPath(); g.ellipse(w * .4, h * .22, w * .3, h * .07, 0, 0, 7); g.fill();
  g.fillStyle = full ? '#6b3a24' : '#2a1a18'; g.beginPath(); g.ellipse(w * .4, h * .225, w * .24, h * .045, 0, 0, 7); g.fill();
}
// an energy drink can (card w x h): purple with a cream bolt; crushed = dented in the middle
export const CANC = ['#7b3fc4', '#2f9a7a', '#d0464f', '#3a5fd0', '#e8a23a', '#7b3fc4'];
export function can(g, w, h, col = CANC[0], crushed = false) {
  const dent = crushed ? w * .12 : 0;
  g.fillStyle = col; g.beginPath(); g.moveTo(w * .14, h * .1); g.lineTo(w * .86, h * .1); g.lineTo(w * .86 - dent, h * .5); g.lineTo(w * .86, h * .92);
  g.quadraticCurveTo(w * .5, h * 1, w * .14, h * .92); g.lineTo(w * .14 + dent, h * .5); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(w * .22, h * .14, w * .1, h * .74);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(w * .7, h * .12, w * .14, h * .78);
  g.fillStyle = '#c9c6cf'; g.beginPath(); g.ellipse(w * .5, h * .1, w * .37, h * .05, 0, 0, 7); g.fill(); g.fillRect(w * .16, h * .04, w * .68, h * .06);
  g.fillStyle = '#fff0c8'; g.beginPath(); g.moveTo(w * .56, h * .3); g.lineTo(w * .36, h * .56); g.lineTo(w * .5, h * .56); g.lineTo(w * .42, h * .78); g.lineTo(w * .66, h * .48); g.lineTo(w * .52, h * .48); g.closePath(); g.fill();
}
// the broken mug on the floor, lying flat (canvas top = far side): shards and a small puddle of coffee
export function shards(g, w, h) {
  g.fillStyle = 'rgba(70,38,26,.85)'; g.beginPath(); g.ellipse(w * .5, h * .55, w * .3, h * .2, 0, 0, 7); g.fill();
  const R = rng(21);
  for (let i = 0; i < 9; i++) {
    const x = w * (.2 + R() * .6), y = h * (.25 + R() * .5), r = w * (.03 + R() * .06), a = R() * 6;
    g.fillStyle = i % 3 === 0 ? '#e0602f' : '#efe4cf'; g.beginPath();
    for (let k = 0; k < 3; k++) { const b = a + k * 2.1 + R() * .6; g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r * .6); } g.closePath(); g.fill();
  }
}
// the hooded coat on the hook (0.62 x 1.25 m card): a hood on top, shoulders, hanging sleeves; it reads as a person in the dark
export function coat(g, w, h, col = '#4c4436') {
  const u = w;
  g.fillStyle = col;
  g.beginPath(); g.ellipse(u * .5, h * .12, u * .19, h * .1, 0, 0, 7); g.fill();                                  // the hood
  g.beginPath(); g.moveTo(u * .3, h * .18); g.quadraticCurveTo(u * .05, h * .22, u * .1, h * .4); g.lineTo(u * .14, h * .97); g.lineTo(u * .86, h * .97);
  g.lineTo(u * .9, h * .4); g.quadraticCurveTo(u * .95, h * .22, u * .7, h * .18); g.closePath(); g.fill();
  g.fillStyle = mix(col, '#000000', .3);
  g.beginPath(); g.roundRect(u * .02, h * .3, u * .14, h * .52, u * .06); g.fill(); g.beginPath(); g.roundRect(u * .84, h * .3, u * .14, h * .52, u * .06); g.fill();   // sleeves
  g.fillRect(u * .49, h * .22, u * .02, h * .75);                                                                  // the zip
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(u * .5, h * .14, u * .11, h * .06, 0, 0, 7); g.fill();     // inside the hood
}
// its shadow on the wall: the same shape, taller, soft and dark (a normal-blend card)
export function shadow(g, w, h) {
  g.filter = `blur(${w * .035}px)`; g.save(); g.translate(w * .1, h * .04); g.scale(.8, .92);
  g.globalAlpha = .9; coat(g, w, h, '#000000'); g.restore(); g.filter = 'none';
}

// ------------------------------------------------------------------ the bathroom
// back wall 4 x 3 m, origin bottom-left = (-2, 0); the mirror hole at x -.15..+.65, y 1.3..2.15
export const BATH = { W: 4, H: 3, mir: [-.15, .65, 1.3, 2.15] };
export function tiles(g, w, h) {
  const s = w / BATH.W, X = x => (x + BATH.W / 2) * s, Y = y => h - y * s;
  g.fillStyle = '#5c6e7a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(20,30,40,.35)'; g.lineWidth = .012 * s;
  for (let y = 0; y < BATH.H; y += .2) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(w, Y(y)); g.stroke(); }
  for (let x = 0; x < BATH.W; x += .2) { g.beginPath(); g.moveTo(X(x - 2), 0); g.lineTo(X(x - 2), h); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.04)'; for (let x = 0; x < BATH.W; x += .4) g.fillRect(X(x - 2), 0, .2 * s, h);
  g.fillStyle = '#3e4c58'; g.fillRect(0, Y(1.0), w, .04 * s);                                                     // a dark band of tiles
  const [m0, m1, n0, n1] = BATH.mir;
  g.fillStyle = '#2b3138'; g.beginPath(); g.roundRect(X(m0) - .05 * s, Y(n1) - .05 * s, (m1 - m0 + .1) * s, (n1 - n0 + .1) * s, .04 * s); g.fill();
  g.clearRect(X(m0), Y(n1), (m1 - m0) * s, (n1 - n0) * s);
  g.fillStyle = '#2b3138'; g.fillRect(X(m0 - .05), Y(n0) - .02 * s, (m1 - m0 + .1) * s, .05 * s);                  // the shelf under the mirror
  g.fillStyle = '#e8c27a'; g.fillRect(X(.5), Y(n0 + .14), .07 * s, .12 * s); g.fillStyle = '#36b39b'; g.fillRect(X(.53), Y(n0 + .24), .015 * s, .12 * s);   // a cup with a toothbrush
  g.fillStyle = '#d8dde2'; g.fillRect(X(-1.2), Y(1.6), .08 * s, .5 * s); g.fillStyle = '#e8eef2'; g.fillRect(X(-1.32), Y(1.62), .32 * s, .08 * s);  // a towel rail
  g.fillStyle = '#c94a5a'; g.fillRect(X(-1.3), Y(1.58), .28 * s, .55 * s);                                         // the towel
}
// what the mirror shows behind the glass: the same tiles, darker
export function mirrorBack(g, w, h) {
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#3f4e5a'], [1, '#4c5d6a']]); g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(20,30,40,.3)'; g.lineWidth = 2;
  for (let y = 0; y < h; y += h / 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let x = 0; x < w; x += h / 9) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
}
// a streak of sheen on the glass (additive)
export function sheen(g, w, h) {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(220,235,255,0)'); gr.addColorStop(.45, 'rgba(220,235,255,.0)'); gr.addColorStop(.5, 'rgba(220,235,255,.35)'); gr.addColorStop(.56, 'rgba(220,235,255,0)'); gr.addColorStop(1, 'rgba(220,235,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
// a pedestal sink seen from the front (0.8 x 1.05 m card): basin top at 0.86 m, the tap above it
export function sink(g, w, h) {
  const s = w / .8, Y = y => h - y * s;
  g.fillStyle = '#d8dee4'; g.beginPath(); g.moveTo(w * .4, Y(.0)); g.lineTo(w * .6, Y(.0)); g.lineTo(w * .56, Y(.7)); g.lineTo(w * .44, Y(.7)); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(w * .42, Y(.7), w * .05, .7 * s);
  g.fillStyle = '#e8edf1'; g.beginPath(); g.moveTo(.02 * s, Y(.86)); g.lineTo(.78 * s, Y(.86)); g.quadraticCurveTo(.76 * s, Y(.66), .4 * s, Y(.64)); g.quadraticCurveTo(.04 * s, Y(.66), .02 * s, Y(.86)); g.fill();
  g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(.02 * s, Y(.86)); g.quadraticCurveTo(.04 * s, Y(.66), .4 * s, Y(.64)); g.lineTo(.4 * s, Y(.7)); g.quadraticCurveTo(.1 * s, Y(.72), .02 * s, Y(.86)); g.fill();
  g.fillStyle = '#f4f7f9'; g.fillRect(0, Y(.88), w, .03 * s);
  g.fillStyle = '#b8c2cc'; g.fillRect(.37 * s, Y(1.0), .06 * s, .13 * s); g.fillRect(.37 * s, Y(1.0), .2 * s, .04 * s);   // the tap
  g.fillStyle = '#9aa6b2'; g.beginPath(); g.arc(.3 * s, Y(.93), .03 * s, 0, 7); g.fill(); g.beginPath(); g.arc(.5 * s, Y(.93), .03 * s, 0, 7); g.fill();
}
// the bulb on its cord (0.2 x 0.6 m)
export function bulb(g, w, h) {
  g.strokeStyle = '#1e1a24'; g.lineWidth = w * .04; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h * .7); g.stroke();
  g.fillStyle = '#2a2530'; g.fillRect(w * .4, h * .68, w * .2, h * .08);
  g.fillStyle = '#f4f8ff'; g.beginPath(); g.arc(w / 2, h * .85, w * .2, 0, 7); g.fill();
}

// ------------------------------------------------------------------ light and little effects
export function glow(g, w, h, col = '255,236,200', core = .18) {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(core, `rgba(${col},.55)`); gr.addColorStop(.5, `rgba(${col},.14)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
// a soft heart of light (the racing heart), additive
export function heart(g, w, h) {
  g.filter = `blur(${w * .06}px)`; g.fillStyle = 'rgba(255,120,90,1)';
  g.beginPath(); g.moveTo(w * .5, h * .8); g.bezierCurveTo(w * .1, h * .55, w * .2, h * .2, w * .5, h * .38); g.bezierCurveTo(w * .8, h * .2, w * .9, h * .55, w * .5, h * .8); g.fill();
  g.filter = 'none';
}
// rings of a throbbing head (k = 0..1 the age of the ring), additive
export function rings(g, w, h, ks) {
  g.clearRect(0, 0, w, h);
  for (const k of ks) { if (k < 0 || k > 1) continue; g.strokeStyle = `rgba(255,200,150,${.7 * (1 - k)})`; g.lineWidth = w * .02; g.beginPath(); g.arc(w / 2, h / 2, w * (.18 + k * .3), 0, 7); g.stroke(); }
}
// the "z" of sleep
export function zed(g, w, h, a = 1) {
  g.clearRect(0, 0, w, h); g.globalAlpha = a; g.fillStyle = '#dfe6ff'; g.font = `900 ${h * .9}px 'Inter Display'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('z', w / 2, h / 2); g.globalAlpha = 1;
}
// drops of water (dynamic): ps = [[x, y, r] in 0..1]
export function drops(g, w, h, ps) {
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(200,225,255,.9)';
  for (const [x, y, r] of ps) { g.beginPath(); g.ellipse(x * w, y * h, r * w, r * w * 1.3, 0, 0, 7); g.fill(); }
}
