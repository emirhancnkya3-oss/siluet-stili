// sets.js : Canvas 2D painters for "Şili maaşı" (flat vector look: flat fills, soft gradients, dark frames).
// Sizes are in metres; every painter gets the canvas (w, h) of a card and scales from it. Colours are calm and cool on
// the sets, warm in the lights (STIL_KITABI.md, bölüm 2).
import { rng, vgrad, mix } from '/engine/src/layer.js';

export const FONT = 'Inter';
const R0 = (g, x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const txt = (g, s, x, y, size, col, weight = 800, align = 'center') => { g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); };
export const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ------------------------------------------------------------------ skies and far things
export function sky(g, w, h, kind = 'morning') {
  const S = {
    morning: [[0, '#3c5a94'], [.45, '#7c8fc0'], [.75, '#d9a8a4'], [1, '#f6cf9c']],
    day: [[0, '#4a6aa6'], [.55, '#8ea6cf'], [1, '#d8d4d6']],
    sunset: [[0, '#2a2a5e'], [.35, '#6a4a86'], [.62, '#c76a72'], [.82, '#f29a5e'], [1, '#ffd08a']],
  }[kind];
  g.fillStyle = vgrad(g, 0, 0, h, S); g.fillRect(0, 0, w, h);
  const R = rng(kind.length * 7);
  for (let i = 0; i < 10; i++) {
    const x = R() * w, y = h * (.15 + R() * .55), cw = w * (.1 + R() * .18), ch = h * (.01 + R() * .016);
    g.fillStyle = kind === 'sunset' ? 'rgba(120,70,120,.5)' : 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(x, y, cw, ch, 0, 0, 7); g.fill();
    g.fillStyle = kind === 'sunset' ? 'rgba(255,180,120,.6)' : 'rgba(255,230,210,.25)'; g.beginPath(); g.ellipse(x, y + ch * .4, cw * .9, ch * .5, 0, 0, Math.PI); g.fill();
  }
}
export function glow(g, w, h, col = '255,236,200', core = .18) {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(core, `rgba(${col},.55)`); gr.addColorStop(.5, `rgba(${col},.14)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
export function disc(g, w, h, col) { g.fillStyle = col; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fill(); }
// a mountain range with snow caps (the Andes behind the city)
export function mountains(g, w, h, { seed = 3, col = '#6a6a9a', snow = '#e8e4f0', far = false } = {}) {
  const R = rng(seed), pts = []; let x = -w * .05;
  while (x < w * 1.05) { pts.push([x, h * (far ? .25 + R() * .35 : .1 + R() * .45)]); x += w * (.05 + R() * .08); pts.push([x, h * (.55 + R() * .2)]); x += w * (.03 + R() * .05); }
  g.fillStyle = col; g.beginPath(); g.moveTo(0, h); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(w, h); g.fill();
  g.fillStyle = snow;
  for (let i = 0; i < pts.length - 2; i += 2) {
    const [px, py] = pts[i], [ax, ay] = pts[i - 1] || [px - w * .05, h * .6], [bx, by] = pts[i + 1];
    const k = .28; g.beginPath(); g.moveTo(px, py);
    g.lineTo(px + (bx - px) * k, py + (by - py) * k); g.lineTo(px + (bx - px) * k * .5, py + (by - py) * k * 1.1);
    g.lineTo(px, py + (by - py) * k * .7); g.lineTo(px + (ax - px) * k * .5, py + (ay - py) * k * 1.1); g.lineTo(px + (ax - px) * k, py + (ay - py) * k); g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, h * .85, w, h * .15);
}
// buildings in a band, a few lit windows
export function skyline(g, w, h, { seed = 1, col = '#3a3460', lit = .08, minH = .25, maxH = .9, win = '#f3c07e', bw = [.03, .08], tower = 0 } = {}) {
  const R = rng(seed); let x = -w * .01;
  while (x < w) {
    const bwid = w * (bw[0] + R() * (bw[1] - bw[0])), bh = h * (minH + R() * (maxH - minH)) * (tower && R() < tower ? 1.35 : 1);
    g.fillStyle = col; g.fillRect(x, h - bh, bwid, bh);
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x + bwid * .7, h - bh, bwid * .3, bh);
    const cw = Math.max(3, bwid / 7), ch = Math.max(3, cw * 1.3);
    for (let yy = h - bh + ch; yy < h - ch; yy += ch * 2) for (let xx = x + cw; xx < x + bwid - cw; xx += cw * 2) if (R() < lit) { g.fillStyle = win; g.fillRect(xx, yy, cw, ch); }
    x += bwid + w * .002;
  }
}

// ------------------------------------------------------------------ the bedroom (wall from uykusuz/room.js)
// bed seen from the side, 2.3 x 1.25 m card: headboard at the left, mattress top at 0.58 m, pillow
export const BED = { w: 2.3, h: 1.25, top: .58 };
export function bed(g, w, h) {
  const s = w / BED.w, Y = y => h - y * s;
  R0(g, 0, Y(1.22), .12 * s, 1.22 * s, .04 * s, '#3b2a3c');                                    // headboard
  R0(g, .02 * s, Y(1.15), .08 * s, 1.0 * s, .03 * s, '#55405a');
  R0(g, w - .1 * s, Y(.75), .1 * s, .75 * s, .03 * s, '#3b2a3c');                              // footboard
  g.fillStyle = '#2c2030'; g.fillRect(.1 * s, Y(.32), w - .2 * s, .12 * s);                     // frame
  R0(g, .1 * s, Y(BED.top), w - .2 * s, (BED.top - .3) * s, .06 * s, '#e9e1d6');                  // mattress
  g.fillStyle = 'rgba(80,60,90,.18)'; g.fillRect(.1 * s, Y(.4), w - .2 * s, .08 * s);
  R0(g, .14 * s, Y(BED.top + .16), .55 * s, .2 * s, .09 * s, '#f6efe4');                         // pillow
  g.fillStyle = 'rgba(120,100,130,.2)'; g.beginPath(); g.ellipse(.42 * s, Y(BED.top + .02), .25 * s, .03 * s, 0, 0, 7); g.fill();
  g.fillStyle = '#1e1622'; for (const x of [.15, 2.1]) g.fillRect(x * s, Y(.2), .06 * s, .2 * s);
}
// the duvet over the sleeper (side view), 1.8 x 0.55 m, a gentle bump at the knees
export function duvet(g, w, h, col = '#c96a4a') {
  g.fillStyle = col; g.beginPath(); g.moveTo(0, h * .45); g.quadraticCurveTo(w * .05, h * .08, w * .2, h * .12);
  g.quadraticCurveTo(w * .55, h * .18, w * .72, h * .02); g.quadraticCurveTo(w * .9, h * .05, w * .97, h * .25); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,240,220,.25)'; for (let i = 1; i < 6; i++) { g.fillRect(w * i / 6, h * .1, w * .012, h * .9); }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h * .8, w, h * .2);
  g.fillStyle = '#f6efe4'; g.beginPath(); g.moveTo(0, h * .45); g.quadraticCurveTo(w * .05, h * .08, w * .2, h * .12); g.lineTo(w * .2, h * .3); g.quadraticCurveTo(w * .06, h * .3, 0, h * .6); g.fill();
}
export function nightstand(g, w, h) {
  R0(g, 0, 0, w, h * .1, 4, '#5a3f4e'); R0(g, w * .04, h * .08, w * .92, h * .92, 6, '#4a3342');
  g.fillStyle = '#3a2634'; g.fillRect(w * .1, h * .25, w * .8, h * .3); g.fillStyle = '#e8c27a'; g.beginPath(); g.arc(w * .5, h * .4, w * .04, 0, 7); g.fill();
}
// phone lying on the nightstand, seen from the side and a little above; buzz = 0..1 draws the vibration marks
export function phoneFlat(g, w, h, lit = 1) {
  R0(g, w * .05, h * .45, w * .9, h * .4, h * .15, '#18161f');
  g.fillStyle = `rgba(170,215,255,${.3 + .6 * lit})`; g.fillRect(w * .1, h * .45, w * .8, h * .1);
}

// ------------------------------------------------------------------ phones (close-ups): the screen is drawn by screen*
// a phone in a hand, 0.14 x 0.22 m card; the phone body is 0.078 x 0.162 centred a little high; mitten hand below-left
export const PHONE = { w: .14, h: .22, sx: .031, sy: .021, sw: .078, sh: .162 };      // screen rect (left, top, w, h) in metres
export function phoneBody(g, w, h, col = '#1b1a24', hand = true) {
  const s = w / PHONE.w, x = PHONE.sx * s, y = PHONE.sy * s, pw = PHONE.sw * s, ph = PHONE.sh * s;
  R0(g, x - .005 * s, y - .005 * s, pw + .01 * s, ph + .01 * s, .012 * s, col);
  R0(g, x + pw * .38, y + .002 * s, pw * .24, .006 * s, .003 * s, '#000');
  if (hand) {
    g.fillStyle = '#08070b';
    g.beginPath(); g.ellipse(x + pw * .1, y + ph * .86, .03 * s, .05 * s, .3, 0, 7); g.fill();                         // palm under the left edge
    g.beginPath(); g.ellipse(x + pw * .05, y + ph * .6, .012 * s, .03 * s, -.15, 0, 7); g.fill();                     // thumb
    g.beginPath(); g.moveTo(x - .02 * s, h); g.lineTo(x + .005 * s, y + ph * .8); g.lineTo(x + .045 * s, y + ph * .95); g.lineTo(x + .03 * s, h); g.fill();  // wrist
    for (const yy of [.42, .54, .66]) { g.beginPath(); g.ellipse(x + pw + .002 * s, y + ph * yy, .005 * s, .009 * s, 0, 0, 7); g.fill(); }    // fingertips on the right edge
  }
}
// the bank app: the balance counts up. v = shown value, k = 0..1 the deposit row slides in
export function screenBank(g, w, h, v, k = 0, pulse = 0) {
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#102a3a'], [1, '#0a1622']]); g.fillRect(0, 0, w, h);
  const u = w / 100;
  txt(g, '09:41', 10 * u, 5 * u, 4 * u, '#cfe3f2', 700, 'left');
  R0(g, 6 * u, 12 * u, 88 * u, 10 * u, 3 * u, '#163a50'); txt(g, 'BANKA', 12 * u, 17 * u, 4.6 * u, '#9fd8ff', 900, 'left'); txt(g, 'Vadesiz hesap', 88 * u, 17 * u, 3.6 * u, '#8fb4cc', 600, 'right');
  txt(g, 'Hesap bakiyesi', 50 * u, 40 * u, 5 * u, '#9fb8cc', 600);
  g.save(); g.shadowColor = '#7fffc0'; g.shadowBlur = (10 + 30 * pulse) * u / 4;
  const str = '$' + fmt(v); let sz = 13.5 * u; g.font = `900 ${sz}px ${FONT}`; const tw = g.measureText(str).width; if (tw > 92 * u) sz *= 92 * u / tw;
  txt(g, str, 50 * u, 56 * u, sz, '#d8ffe8', 900); g.restore();
  g.fillStyle = 'rgba(160,220,255,.25)'; g.fillRect(14 * u, 68 * u, 72 * u, .5 * u);
  if (k > 0) {
    g.save(); g.globalAlpha = Math.min(1, k * 1.5); g.translate(0, (1 - k) * 12 * u);
    R0(g, 6 * u, 76 * u, 88 * u, 18 * u, 3 * u, '#14324a');
    g.fillStyle = '#2fd08a'; g.beginPath(); g.arc(14 * u, 85 * u, 4 * u, 0, 7); g.fill(); txt(g, '+', 14 * u, 85 * u, 6 * u, '#0a1622', 900);
    txt(g, 'Maaş ödemesi', 21 * u, 81.5 * u, 4.2 * u, '#e6f2fa', 700, 'left'); txt(g, 'Gıda Şirketi', 21 * u, 88 * u, 3.4 * u, '#8fb4cc', 600, 'left');
    txt(g, '+165.398.851', 91 * u, 85 * u, 4.4 * u, '#5ff0a8', 800, 'right');
    g.restore();
  }
  for (let i = 0; i < 3; i++) R0(g, (12 + i * 28) * u, 140 * u, 18 * u, 2 * u, u, 'rgba(160,200,230,.25)');
}
// the manager's phone: calls nobody answers and messages with one grey tick, a day counter at the top
export function screenCalls(g, w, h, t0, t) {
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#1d1a2a'], [1, '#121019']]); g.fillRect(0, 0, w, h);
  const u = w / 100, el = t - t0;
  txt(g, 'Sevkiyat Asistanı', 50 * u, 9 * u, 6.4 * u, '#f0e8f4', 800); txt(g, 'çevrim dışı', 50 * u, 16 * u, 4.6 * u, '#9a90a8', 600);
  g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 21 * u, w, .5 * u);
  const items = [['call', 0], ['msg', .35, 'Neredesin?'], ['call', .7], ['call', 1.0], ['msg', 1.3, 'Bankaya gittin mi?'], ['call', 1.6], ['msg', 1.9, 'Lütfen cevap ver'], ['call', 2.15], ['call', 2.4], ['msg', 2.65, 'Acil!!'], ['call', 2.9], ['call', 3.1], ['call', 3.3]];
  const shown = items.filter(it => el >= it[1]), n = shown.length, rowH = 17 * u, maxRows = 8;
  const scroll = Math.max(0, n - maxRows) * rowH;
  g.save(); g.beginPath(); g.rect(0, 22 * u, w, h - 22 * u); g.clip();
  shown.forEach((it, i) => {
    const pop = Math.min(1, (el - it[1]) / .15), y = 24 * u + i * rowH - scroll + (1 - pop) * 4 * u;
    g.globalAlpha = pop;
    if (it[0] === 'call') {
      R0(g, 5 * u, y, 90 * u, rowH - 3 * u, 3 * u, '#2a1f2e');
      g.strokeStyle = '#ff6a6a'; g.lineWidth = 1.6 * u; g.beginPath(); g.arc(14 * u, y + 7 * u, 3.6 * u, Math.PI * .9, Math.PI * 2.1); g.stroke();
      txt(g, 'Cevapsız arama', 22 * u, y + 7 * u, 5.6 * u, '#ff9a9a', 800, 'left');
    } else {
      const tw = (g.font = `700 ${5.6 * u}px ${FONT}`, g.measureText(it[2]).width);
      R0(g, 95 * u - tw - 14 * u, y, tw + 14 * u, rowH - 3 * u, 5 * u, '#2f6d74');
      txt(g, it[2], 95 * u - 10 * u, y + 7 * u, 5.6 * u, '#e9f6f4', 700, 'right'); txt(g, '✓', 93 * u, y + 8.5 * u, 4 * u, '#a8b8bc', 800, 'right');
    }
  });
  g.restore(); g.globalAlpha = 1;
}

// ------------------------------------------------------------------ the info card (salary and the tower of money)
export function infoBg(g, w, h) {
  const gr = g.createRadialGradient(w / 2, h * .8, 0, w / 2, h * .8, h * .8); gr.addColorStop(0, '#2a3460'); gr.addColorStop(.5, '#151b38'); gr.addColorStop(1, '#070a18');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(140,160,220,.08)'; g.lineWidth = 2; for (let y = 0; y < h; y += h / 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
}
export function infoFloor(g, w, h) {
  g.fillStyle = '#0d1230'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(150,170,240,.22)'; g.lineWidth = 2;
  for (let i = 0; i <= 40; i++) { g.beginPath(); g.moveTo(i * w / 40, 0); g.lineTo(i * w / 40, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 40); g.lineTo(w, i * h / 40); g.stroke(); }
}
// one month's salary: a small stack of notes; the tower is 330 of them
export function salary(g, w, h) {
  R0(g, 0, 0, w, h, w * .06, '#e8b45a'); g.fillStyle = 'rgba(120,70,20,.35)'; g.fillRect(0, h * .45, w, h * .1);
  g.fillStyle = '#fff1d2'; g.beginPath(); g.arc(w / 2, h / 2, h * .2, 0, 7); g.fill(); txt(g, '$', w / 2, h / 2, h * .3, '#b07a26', 900);
}
export function tower(g, w, h, n = 330) {
  const bh = h / n;
  for (let i = 0; i < n; i++) {
    const y = h - (i + 1) * bh;
    g.fillStyle = i % 2 ? '#3d9a6a' : '#46ad78'; g.fillRect(0, y, w, bh);
    g.fillStyle = 'rgba(230,255,220,.35)'; g.fillRect(w * .44, y + bh * .2, w * .12, bh * .6);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y, w, Math.max(1, bh * .12));
  }
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(w * .8, 0, w * .2, h);
}

// ------------------------------------------------------------------ the company (a representative "Gıda Şirketi")
export const WH = { w: 26, h: 10 };
export function warehouse(g, w, h) {
  const s = w / WH.w, X = x => (x + WH.w / 2) * s, Y = y => h - y * s;
  g.fillStyle = vgrad(g, 0, Y(7.5), h, [[0, '#8a87a6'], [1, '#6c6888']]); g.fillRect(0, Y(7.5), w, 7.5 * s);
  for (let x = 0; x < w; x += .45 * s) { g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(x, Y(7.5), .08 * s, 7.5 * s); }      // ribbed metal
  g.fillStyle = '#4c4866'; g.fillRect(0, Y(7.9), w, .45 * s);                                                       // roof edge
  // the sign
  R0(g, X(-6.5), Y(9.9), 13 * s, 2.0 * s, .2 * s, '#22685f'); R0(g, X(-6.3), Y(9.7), 12.6 * s, 1.6 * s, .15 * s, '#2f8f80');
  g.fillStyle = '#4c4866'; g.fillRect(X(-4), Y(7.9), .2 * s, .2 * s); g.fillRect(X(3.8), Y(7.9), .2 * s, .2 * s);
  txt(g, 'GIDA ŞİRKETİ', X(0), Y(8.9), 1.05 * s, '#fff1d6', 900);
  // dock: platform and three roller doors, the middle one open and lit
  g.fillStyle = '#4a4560'; g.fillRect(0, Y(1.25), w, 1.25 * s); g.fillStyle = '#3a3550'; g.fillRect(0, Y(1.25), w, .15 * s);
  for (const [x, open] of [[-8, 0], [-2.5, 1], [3, 0]]) {
    g.fillStyle = '#3a3652'; g.fillRect(X(x - .2), Y(5.2), 4.4 * s, 4.0 * s);
    if (open) { g.fillStyle = vgrad(g, 0, Y(5), Y(1.25), [[0, '#f6c27a'], [1, '#e6955a']]); g.fillRect(X(x), Y(5), 4 * s, 3.75 * s);
      g.fillStyle = '#8a5a3e'; for (const [bx, by] of [[.3, 1.25], [1.1, 1.25], [.7, 1.95], [2.8, 1.25]]) { g.fillRect(X(x + bx), Y(by + .7), .7 * s, .7 * s); g.fillStyle = '#a06a46'; g.fillRect(X(x + bx), Y(by + .7), .7 * s, .12 * s); g.fillStyle = '#8a5a3e'; }
      g.fillStyle = '#5f6470'; g.fillRect(X(x), Y(5), 4 * s, .5 * s); }
    else { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#7c7896' : '#726e8c'; g.fillRect(X(x), Y(5) + i * .3125 * s, 4 * s, .3125 * s); } }
  }
  // office windows at the right
  for (const x of [8.5, 10.5]) { g.fillStyle = '#2f2b46'; g.fillRect(X(x), Y(5.6), 1.4 * s, 1.6 * s); g.fillStyle = 'rgba(250,210,150,.8)'; g.fillRect(X(x + .1), Y(5.5), 1.2 * s, 1.4 * s); }
  g.fillStyle = '#2f2b46'; g.fillRect(X(9.2), Y(3.2), 1.6 * s, 2.0 * s);
}
export function truck(g, w, h) {           // 8 x 3.6 m, cab at the right
  const s = w / 8, Y = y => h - y * s;
  R0(g, 0, Y(3.6), 5.9 * s, 2.7 * s, .1 * s, '#e9e1d6'); g.fillStyle = '#2f8f80'; g.fillRect(0, Y(1.5), 5.9 * s, .35 * s);
  txt(g, 'GIDA', 2.95 * s, Y(2.5), .7 * s, '#2f8f80', 900);
  R0(g, 6.0 * s, Y(3.0), 1.9 * s, 2.1 * s, .25 * s, '#c96a4a'); g.fillStyle = '#9fc4d8'; g.fillRect(6.9 * s, Y(2.8), .85 * s, .8 * s);
  g.fillStyle = '#2a2030'; g.fillRect(0, Y(.9), 7.9 * s, .35 * s);
  for (const x of [1.2, 4.6, 6.9]) { g.fillStyle = '#16121c'; g.beginPath(); g.arc(x * s, Y(.5), .5 * s, 0, 7); g.fill(); g.fillStyle = '#8a8496'; g.beginPath(); g.arc(x * s, Y(.5), .2 * s, 0, 7); g.fill(); }
}
export function box(g, w, h) { R0(g, 0, 0, w, h, w * .03, '#b8865a'); g.fillStyle = '#d6a878'; g.fillRect(0, 0, w, h * .14); g.fillStyle = 'rgba(80,40,20,.35)'; g.fillRect(w * .45, 0, w * .1, h); }
export function ground(g, w, h, a = '#4a4458', b = '#3a3448') { g.fillStyle = vgrad(g, 0, 0, h, [[0, a], [1, b]]); g.fillRect(0, 0, w, h); const R = rng(9); g.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 80; i++) g.fillRect(R() * w, R() * h, w * .05, h * .004); }

// ------------------------------------------------------------------ offices
// a back wall, W x H m; opts: sign (text on the wall), win ([x0, x1, y0, y1] hole, from the centre-bottom), col, frames
export function officeWall(g, w, h, { W = 10, H = 4.5, col = ['#6c6a86', '#5a5874'], sign = null, signCol = '#2f8f80', win = null, items = [] } = {}) {
  const s = w / W, X = x => (x + W / 2) * s, Y = y => h - y * s;
  g.fillStyle = vgrad(g, 0, 0, h, [[0, col[0]], [1, col[1]]]); g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, Y(.15), w, .15 * s); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, Y(1.0), w, .05 * s);
  if (win) { const [x0, x1, y0, y1] = win;
    g.fillStyle = '#2a2638'; g.fillRect(X(x0) - .12 * s, Y(y1) - .12 * s, (x1 - x0 + .24) * s, (y1 - y0 + .24) * s);
    g.clearRect(X(x0), Y(y1), (x1 - x0) * s, (y1 - y0) * s);
    g.fillStyle = '#2a2638'; g.fillRect(X((x0 + x1) / 2) - .04 * s, Y(y1), .08 * s, (y1 - y0) * s); }
  if (sign) { const ls = sign.split('\n'); g.font = `900 ${.3 * s}px ${FONT}`; const tw = Math.max(...ls.map(l => g.measureText(l).width)) + .5 * s, th = (.2 + ls.length * .38) * s;
    R0(g, X(0) - tw / 2, Y(4.1), tw, th, .08 * s, signCol); ls.forEach((l, i) => txt(g, l, X(0), Y(4.1) + (.29 + i * .38) * s, .3 * s, '#fff1d6', 900)); }
  for (const it of items) it(g, X, Y, s);
}
export const cabinet = (x, y = 0) => (g, X, Y, s) => { R0(g, X(x), Y(y + 1.35), .7 * s, 1.35 * s, .03 * s, '#4a4662'); for (let i = 0; i < 3; i++) { g.fillStyle = '#5a5674'; g.fillRect(X(x + .05), Y(y + 1.3 - i * .43), .6 * s, .38 * s); g.fillStyle = '#c9c2d6'; g.fillRect(X(x + .28), Y(y + 1.15 - i * .43), .14 * s, .04 * s); } };
export const frame = (x, y, fw, fh, col = '#e6845a') => (g, X, Y, s) => { R0(g, X(x), Y(y + fh), fw * s, fh * s, .02 * s, '#2a2036'); g.fillStyle = col; g.fillRect(X(x + .05), Y(y + fh - .05), (fw - .1) * s, (fh - .1) * s); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(X(x + .15), Y(y + fh - .2), (fw - .3) * s, .04 * s); g.fillRect(X(x + .15), Y(y + fh - .32), (fw - .5) * s, .04 * s); };
export const shelf = (x, y) => (g, X, Y, s) => { g.fillStyle = '#3f3254'; g.fillRect(X(x), Y(y), 1.6 * s, .07 * s); const C = ['#e0602f', '#3a6f86', '#e8c27a', '#7b61c9', '#36b39b', '#c94a5a']; for (let i = 0; i < 9; i++) { g.fillStyle = C[i % 6]; g.fillRect(X(x + .1 + i * .15), Y(y + .3 + (i % 3) * .03), .12 * s, (.3 + (i % 3) * .03) * s); } };
export const clock = (x, y) => (g, X, Y, s) => { g.fillStyle = '#efe4cf'; g.beginPath(); g.arc(X(x), Y(y), .25 * s, 0, 7); g.fill(); g.strokeStyle = '#2a2036'; g.lineWidth = .04 * s; g.stroke(); g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x), Y(y + .17)); g.moveTo(X(x), Y(y)); g.lineTo(X(x + .12), Y(y)); g.stroke(); };
export const plant = (x) => (g, X, Y, s) => { g.fillStyle = '#c96a4a'; g.fillRect(X(x), Y(.45), .4 * s, .45 * s); g.fillStyle = '#4f9a6e'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(X(x + .2 + Math.cos(i * 1.7) * .25), Y(.75 + Math.abs(Math.sin(i * 1.3)) * .5), .1 * s, .25 * s, Math.cos(i), 0, 7); g.fill(); } };
// the view through the manager's window: the bank across the street
export function bankView(g, w, h) {
  sky(g, w, h, 'day');
  const s = w / 16, X = x => x * s, Y = y => h - y * s;
  g.fillStyle = '#6e6a8e'; g.fillRect(0, Y(4), w, 4 * s);
  skyline(g, w, h * .7, { seed: 4, col: '#7a7698', lit: 0, minH: .4, maxH: 1, bw: [.08, .16] });
  // the bank: a stone front with columns and a sign
  g.fillStyle = '#d8d0c4'; g.fillRect(X(4), Y(8.2), 8 * s, 8.2 * s);
  g.fillStyle = '#c4bab0'; g.beginPath(); g.moveTo(X(3.6), Y(8.2)); g.lineTo(X(8), Y(9.6)); g.lineTo(X(12.4), Y(8.2)); g.fill();
  R0(g, X(5), Y(7.7), 6 * s, 1.1 * s, .1 * s, '#22446a'); txt(g, 'BANKA', X(8), Y(7.15), .8 * s, '#f6e7cf', 900);
  for (let i = 0; i < 5; i++) { g.fillStyle = '#ece6dc'; g.fillRect(X(4.6 + i * 1.6), Y(6.3), .5 * s, 5.4 * s); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(X(4.95 + i * 1.6), Y(6.3), .15 * s, 5.4 * s); }
  g.fillStyle = '#8a8076'; g.fillRect(X(3.8), Y(.9), 8.4 * s, .9 * s);
  g.fillStyle = '#3a3a52'; g.fillRect(X(7.3), Y(3), 1.4 * s, 2.1 * s);
  g.fillStyle = '#4a4560'; g.fillRect(0, Y(.6), w, .6 * s);
}
export const DESK = { w: 2.4, h: .8 };
export function desk(g, w, h, col = '#5c3a36') {
  const s = w / DESK.w, Y = y => h - y * s;
  R0(g, 0, Y(.8), w, .08 * s, .02 * s, mix(col, '#ffffff', .15)); g.fillStyle = col; g.fillRect(.05 * s, Y(.72), w - .1 * s, .72 * s);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(.05 * s, Y(.72), w - .1 * s, .06 * s);
  g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(.15 * s, Y(.6), w - .3 * s, .5 * s);
}
// a monitor seen from the front: frame + stand; the screen is a separate dynamic card
export function monitor(g, w, h) {
  R0(g, 0, 0, w, h * .82, w * .03, '#1d1a26'); g.fillStyle = '#1d1a26'; g.fillRect(w * .45, h * .8, w * .1, h * .15); R0(g, w * .3, h * .93, w * .4, h * .07, h * .02, '#1d1a26');
}
// the payroll on the HR screen (0.56 x 0.35 m). The close-up in 9:16 sees only the middle 40 %, so everything that
// matters sits in one centred column. k 0..1 = the amount grows from 500.000 to 165.398.851, err 0..1 = the warning.
export function screenPayroll(g, w, h, k, err, blink) {
  g.fillStyle = '#e8edf4'; g.fillRect(0, 0, w, h); const u = w / 100, C = 50 * u;
  g.fillStyle = '#2f5f8a'; g.fillRect(0, 0, w, 8 * u); txt(g, 'BORDRO', C, 4 * u, 3.4 * u, '#f0f6ff', 800);
  g.fillStyle = '#d6dde8'; g.fillRect(0, 8 * u, 28 * u, h); for (let i = 0; i < 6; i++) R0(g, 3 * u, (12 + i * 6) * u, 20 * u, 2.2 * u, u, '#b8c4d4');
  txt(g, 'Sevkiyat Asistanı', C, 12 * u, 2.4 * u, '#6a7484', 600); txt(g, 'Aylık maaş: 500.000 $', C, 16 * u, 2.6 * u, '#1e2838', 700);
  const v = k <= 0 ? 500000 : Math.round(500000 + (165398851 - 500000) * Math.pow(k, 2.2));
  R0(g, 31 * u, 28 * u, 38 * u, 8.5 * u, 1.4 * u, err > 0 ? `rgba(255,90,80,${.15 + .25 * blink})` : 'rgba(47,95,138,.12)');
  txt(g, 'Ödenecek', C, 30 * u, 2.2 * u, '#3a4454', 700);
  txt(g, fmt(v) + ' $', C, 33.6 * u, 4.2 * u, err > 0 ? '#c8282a' : '#1e2838', 900);
  if (err > 0) {
    g.save(); g.globalAlpha = err; g.translate(C - 3 * u, 23 * u); g.scale(.6, .6);
    g.fillStyle = blink > .5 ? '#ff4a3a' : '#e0302a'; g.beginPath(); g.moveTo(0, -5 * u); g.lineTo(5.8 * u, 4.6 * u); g.lineTo(-5.8 * u, 4.6 * u); g.closePath(); g.fill();
    txt(g, '!', 0, 1.2 * u, 6.4 * u, '#fff', 900); txt(g, 'HATA', 13 * u, 0, 5 * u, '#c8282a', 900); g.restore();
  }
  R0(g, 38 * u, 50 * u, 24 * u, 5 * u, 1.2 * u, '#2f5f8a'); txt(g, 'ÖDE', C, 52.5 * u, 2.6 * u, '#f0f6ff', 800);
}
// the keyboard seen from above (a card lying on the desk), hot = key index that glows
export function keyboard(g, w, h, hot = -1, glowK = 0) {
  R0(g, 0, 0, w, h, h * .06, '#24202e'); const cols = 12, rows = 4, kw = w / (cols + .6), kh = h / (rows + .6);
  const L = ['1234567890-=', 'QWERTYUIOPĞÜ', 'ASDFGHJKLŞİ,', 'ZXCVBNMÖÇ.  '];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, x = kw * .3 + c * kw, y = kh * .3 + r * kh, on = i === hot;
    R0(g, x + kw * .06, y + kh * .06, kw * .88, kh * .88, kw * .12, on ? mix('#3b3550', '#ffb45a', glowK) : '#3b3550');
    txt(g, L[r][c] || '', x + kw / 2, y + kh / 2, kh * .36, on ? mix('#c9c2d6', '#ffffff', glowK) : '#c9c2d6', 700);
  }
}
// a hand coming down from above with the index finger out (a card standing over the key)
export function pointHand(g, w, h) {
  g.fillStyle = '#08070b'; g.beginPath(); g.moveTo(w * .3, 0); g.lineTo(w * .62, 0); g.lineTo(w * .62, h * .55); g.lineTo(w * .3, h * .55); g.fill();
  g.beginPath(); g.ellipse(w * .46, h * .62, w * .22, h * .13, 0, 0, 7); g.fill();
  g.beginPath(); g.roundRect(w * .4, h * .62, w * .12, h * .36, w * .06); g.fill();
}

// ------------------------------------------------------------------ the letter
export function woodFloor(g, w, h) {
  g.fillStyle = '#4c3747'; g.fillRect(0, 0, w, h);
  const R = rng(4), bw = w / 26;
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,220,200,${.02 + R() * .04})`; g.fillRect(i * bw, 0, bw, h); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(i * bw, 0, 3, h);
    for (let y = R() * h * .3; y < h; y += h * (.25 + R() * .3)) g.fillRect(i * bw, y, bw, 3); }
}
export function deskTop(g, w, h) {
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#6c4a44'], [1, '#7c5650']]); g.fillRect(0, 0, w, h);
  const R = rng(12); g.fillStyle = 'rgba(40,20,20,.12)'; for (let i = 0; i < 40; i++) g.fillRect(R() * w, R() * h, w * (.1 + R() * .3), h * .006);
  const gr = g.createRadialGradient(w * .6, h * .4, 0, w * .6, h * .4, w * .6); gr.addColorStop(0, 'rgba(255,214,160,.35)'); gr.addColorStop(1, 'rgba(255,214,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
export function envelope(g, w, h) {
  R0(g, 0, 0, w, h, w * .02, '#e9dcc4'); g.strokeStyle = 'rgba(120,90,60,.35)'; g.lineWidth = w * .006;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * .55); g.lineTo(w, 0); g.stroke();
  g.fillStyle = '#a8322e'; g.beginPath(); g.arc(w / 2, h * .55, w * .06, 0, 7); g.fill();
  txt(g, 'AVUKATLIK BÜROSU', w * .5, h * .8, w * .05, '#5a4a3a', 800); txt(g, 'Gıda Şirketi · İnsan Kaynakları', w * .5, h * .9, w * .038, '#7a6a5a', 600);
}
export function letter(g, w, h) {
  g.fillStyle = '#e6ddcf'; g.fillRect(0, 0, w, h); const u = w / 100;
  txt(g, 'AVUKATLIK BÜROSU', 50 * u, 8 * u, 4 * u, '#7a6a5a', 800);
  g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(10 * u, 12 * u, 80 * u, .4 * u);
  txt(g, 'İSTİFA', 50 * u, 25 * u, 13 * u, '#1e1a24', 900); txt(g, 'EDİYORUM', 50 * u, 38 * u, 11 * u, '#1e1a24', 900);
  g.fillStyle = 'rgba(30,26,36,.22)'; for (let i = 0; i < 9; i++) g.fillRect(12 * u, (52 + i * 6) * u, (i === 8 ? 40 : 76) * u, 1.6 * u);
  g.strokeStyle = '#2a3a8a'; g.lineWidth = .9 * u; g.beginPath(); g.moveTo(55 * u, 112 * u); for (let i = 0; i < 6; i++) g.quadraticCurveTo((60 + i * 5) * u, (104 + (i % 2) * 12) * u, (63 + i * 5) * u, 112 * u); g.stroke();
}

// ------------------------------------------------------------------ the road into the sunset
export function road(g, w, h) {    // ground seen from above, canvas top = far
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#a8706a'], [.3, '#7a5266'], [1, '#4a3450']]); g.fillRect(0, 0, w, h);
  const R = rng(3); g.fillStyle = 'rgba(40,20,40,.2)'; for (let i = 0; i < 400; i++) { const y = R() * h; g.fillRect(R() * w, y, w * .01 * (.3 + y / h), h * .0015); }
  g.fillStyle = '#2c2232'; g.fillRect(w * .46, 0, w * .08, h);
  g.fillStyle = 'rgba(255,220,170,.55)'; for (let y = 0; y < h; y += h / 120) g.fillRect(w * .497, y, w * .006, h / 240);
}
export function hills(g, w, h, col, seed = 1) { const R = rng(seed); g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += w / 24) g.lineTo(x, h * (.35 + R() * .4)); g.lineTo(w, h); g.fill(); }

// ------------------------------------------------------------------ the court
export function courthouse(g, w, h) {      // 20 x 16 m
  const s = w / 20, X = x => (x + 10) * s, Y = y => h - y * s;
  g.fillStyle = '#d4cbc4'; g.fillRect(X(-8), Y(10.5), 16 * s, 10.5 * s);
  g.fillStyle = '#c8bdb6'; g.beginPath(); g.moveTo(X(-9), Y(10.5)); g.lineTo(X(0), Y(14.5)); g.lineTo(X(9), Y(10.5)); g.fill();
  g.fillStyle = '#b8ada6'; g.beginPath(); g.moveTo(X(-7), Y(11)); g.lineTo(X(0), Y(13.8)); g.lineTo(X(7), Y(11)); g.fill();
  g.fillStyle = '#e4dcd4'; g.fillRect(X(-9), Y(10.9), 18 * s, .8 * s);
  txt(g, 'ADLİYE', X(0), Y(10.5), .6 * s, '#5a5064', 900);
  // scales in the pediment
  g.strokeStyle = '#7a6e78'; g.lineWidth = .1 * s; g.beginPath(); g.moveTo(X(0), Y(13.2)); g.lineTo(X(0), Y(11.6)); g.moveTo(X(-1), Y(12.8)); g.lineTo(X(1), Y(12.8)); g.stroke();
  for (const x of [-1, 1]) { g.beginPath(); g.arc(X(x), Y(12.2), .35 * s, 0, Math.PI); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = -6.6 + i * 2.64; g.fillStyle = '#ebe4dc'; g.fillRect(X(x), Y(9.8), .9 * s, 7.6 * s); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(X(x + .6), Y(9.8), .3 * s, 7.6 * s); g.fillStyle = '#d0c8c0'; g.fillRect(X(x - .15), Y(10.1), 1.2 * s, .3 * s); g.fillRect(X(x - .15), Y(2.4), 1.2 * s, .3 * s); }
  g.fillStyle = '#4a4258'; g.fillRect(X(-1.2), Y(5.4), 2.4 * s, 3.2 * s); g.fillStyle = '#f3c07e'; g.fillRect(X(-1.0), Y(5.2), 2.0 * s, 3.0 * s);
  for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#bdb2aa' : '#c9beb6'; g.fillRect(X(-9 - i * .4), Y(2.1 - i * .42), (18 + i * .8) * s, .42 * s); }
}
export function courtWall(g, w, h) {      // 12 x 7 m
  const s = w / 12, X = x => (x + 6) * s, Y = y => h - y * s;
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#5a4c62'], [1, '#4a3e52']]); g.fillRect(0, 0, w, h);
  g.fillStyle = '#5c3a36'; g.fillRect(0, Y(2.4), w, 2.4 * s); for (let x = 0; x < 12; x += 1.2) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(X(x - 6), Y(2.4), .04 * s, 2.4 * s); g.fillStyle = 'rgba(255,220,190,.05)'; g.fillRect(X(x - 5.8), Y(2.2), .8 * s, 2 * s); }
  for (const x of [-4.6, 3.4]) { g.fillStyle = '#2f2638'; g.fillRect(X(x), Y(6.3), 1.2 * s, 3.2 * s); g.fillStyle = 'rgba(255,224,170,.85)'; g.fillRect(X(x + .1), Y(6.2), 1.0 * s, 3.0 * s); g.fillStyle = '#2f2638'; g.fillRect(X(x + .56), Y(6.2), .08 * s, 3 * s); }
  // the emblem: scales of justice in a ring
  const cx = X(0), cy = Y(5.4), r = .95 * s;
  g.fillStyle = '#3a2e44'; g.beginPath(); g.arc(cx, cy, r * 1.1, 0, 7); g.fill(); g.strokeStyle = '#e8c27a'; g.lineWidth = .07 * s; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(cx, cy - r * .7); g.lineTo(cx, cy + r * .6); g.moveTo(cx - r * .6, cy - r * .4); g.lineTo(cx + r * .6, cy - r * .4); g.moveTo(cx - r * .3, cy + r * .6); g.lineTo(cx + r * .3, cy + r * .6); g.stroke();
  for (const d of [-1, 1]) { g.beginPath(); g.arc(cx + d * r * .6, cy - r * .05, r * .26, 0, Math.PI); g.stroke(); g.beginPath(); g.moveTo(cx + d * r * .6, cy - r * .4); g.lineTo(cx + d * r * .6 - r * .26, cy - r * .05); g.moveTo(cx + d * r * .6, cy - r * .4); g.lineTo(cx + d * r * .6 + r * .26, cy - r * .05); g.stroke(); }
}
export function bench(g, w, h) {      // 4.4 x 1.7 m, the judge's bench seen from the front
  R0(g, 0, 0, w, h * .12, h * .03, '#7a4f45'); g.fillStyle = '#5c3a36'; g.fillRect(w * .02, h * .1, w * .96, h * .9);
  for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = w * .006; g.strokeRect(w * (.06 + i * .235), h * .22, w * .2, h * .66); }
  g.fillStyle = '#e8c27a'; g.beginPath(); g.arc(w * .5, h * .5, h * .12, 0, 7); g.fill(); g.fillStyle = '#5c3a36'; g.beginPath(); g.arc(w * .5, h * .5, h * .08, 0, 7); g.fill();
}
export function table(g, w, h, col = '#5c3a36') { R0(g, 0, 0, w, h * .14, h * .04, mix(col, '#ffffff', .15)); g.fillStyle = col; g.fillRect(w * .03, h * .12, w * .94, h * .88); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(w * .03, h * .12, w * .94, h * .08); }
export function screenEvidence(g, w, h, blink) {
  g.fillStyle = '#e8edf4'; g.fillRect(0, 0, w, h); const u = w / 100;
  g.fillStyle = '#2f5f8a'; g.fillRect(0, 0, w, 12 * u); txt(g, 'DELİL · BORDRO', 50 * u, 6 * u, 5 * u, '#f0f6ff', 800);
  txt(g, '165.398.851 $', 50 * u, 30 * u, 9 * u, '#c8282a', 900);
  g.fillStyle = blink > .5 ? '#ff4a3a' : '#e0302a'; g.beginPath(); g.moveTo(50 * u, 40 * u); g.lineTo(60 * u, 56 * u); g.lineTo(40 * u, 56 * u); g.closePath(); g.fill(); txt(g, '!', 50 * u, 50 * u, 9 * u, '#fff', 900);
  txt(g, 'İK HATASI', 50 * u, 62 * u, 6 * u, '#3a4454', 900);
}
export function gavel(g, w, h) {      // 0.5 x 0.2 m: head at the left, handle to the right
  R0(g, 0, h * .05, w * .3, h * .9, h * .15, '#6a3e30'); g.fillStyle = '#e8c27a'; g.fillRect(w * .03, h * .05, w * .04, h * .9); g.fillRect(w * .23, h * .05, w * .04, h * .9);
  R0(g, w * .28, h * .4, w * .72, h * .2, h * .1, '#5a3428');
}
export function block(g, w, h) { R0(g, 0, h * .3, w, h * .7, h * .2, '#4a2a22'); g.fillStyle = '#6a3e30'; g.beginPath(); g.ellipse(w / 2, h * .32, w / 2, h * .25, 0, 0, 7); g.fill(); }

// ------------------------------------------------------------------ the beach
export function sea(g, w, h) {       // seen from above, canvas top = horizon
  g.fillStyle = vgrad(g, 0, 0, h, [[0, '#d08a7a'], [.15, '#7a6290'], [1, '#3a3a6a']]); g.fillRect(0, 0, w, h);
  const R = rng(4);
  for (let i = 0; i < 260; i++) { const y = R() * h, k = y / h; g.fillStyle = `rgba(255,${200 + R() * 40},${150 + R() * 40},${.25 + (1 - k) * .4})`; g.fillRect(w * (.5 + (R() - .5) * (.04 + k * .5)), y, w * (.004 + R() * .02) * (.5 + k), h * .002); }
}
export function sand(g, w, h) { g.fillStyle = vgrad(g, 0, 0, h, [[0, '#c99a86'], [1, '#a87a72']]); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,240,220,.4)'; g.fillRect(0, 0, w, h * .015); const R = rng(8); g.fillStyle = 'rgba(80,40,40,.1)'; for (let i = 0; i < 160; i++) g.fillRect(R() * w, R() * h, w * .006, h * .004); }
export function palm(g, w, h, flip = false, col = '#1a1424') {   // 3 x 6 m
  if (flip) { g.translate(w, 0); g.scale(-1, 1); }
  g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = w * .07;
  g.beginPath(); g.moveTo(w * .35, h); g.quadraticCurveTo(w * .25, h * .5, w * .55, h * .18); g.stroke();
  for (let i = 0; i < 6; i++) { g.lineWidth = w * (.07 - i * .006); g.beginPath(); g.moveTo(w * (.35 - i * .01), h * (1 - i * .14)); g.lineTo(w * (.33 - i * .01), h * (1 - i * .14) - w * .02); g.stroke(); }
  g.fillStyle = col; const cx = w * .55, cy = h * .18;
  for (let i = 0; i < 8; i++) { const a = -Math.PI + i * Math.PI / 7 + .1, L = w * (.42 + (i % 2) * .08);
    g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * L * .6, cy + Math.sin(a) * L * .5 - h * .04, cx + Math.cos(a) * L, cy + Math.sin(a) * L * .4 + h * .06);
    g.quadraticCurveTo(cx + Math.cos(a) * L * .55, cy + Math.sin(a) * L * .3 + h * .02, cx, cy + h * .015); g.fill(); }
  for (const [x, y] of [[-.03, .03], [.03, .035], [0, .05]]) { g.beginPath(); g.arc(cx + x * w, cy + y * h, w * .03, 0, 7); g.fill(); }
}
export function hammock(g, w, h) {   // 3.2 x 1.0 m: ropes from the corners, a sagging cloth
  g.strokeStyle = '#2a1f2e'; g.lineWidth = h * .025; g.beginPath(); g.moveTo(0, h * .05); g.lineTo(w * .2, h * .55); g.moveTo(w, h * .05); g.lineTo(w * .8, h * .55); g.stroke();
  g.fillStyle = '#e0602f'; g.beginPath(); g.moveTo(w * .18, h * .5); g.quadraticCurveTo(w * .5, h * 1.15, w * .82, h * .5); g.quadraticCurveTo(w * .5, h * .95, w * .18, h * .5); g.fill();
  g.fillStyle = '#f2c27e'; g.beginPath(); g.moveTo(w * .22, h * .56); g.quadraticCurveTo(w * .5, h * 1.08, w * .78, h * .56); g.quadraticCurveTo(w * .5, h * 1.0, w * .22, h * .56); g.fill();
}
