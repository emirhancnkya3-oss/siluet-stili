// ui.js : the info cards (big number + a plain icon) and the phone screens, painted on dynamic cards.
import { rrect, mix } from '/engine/src/layer.js';
import { FONT } from './paint.js';

const ORANGE = '#ffa24a', CREAM = '#f4e6cc', INK = '#0b0d14', RED = '#ff4a3d', GREEN = '#43d17a';
const clamp01 = x => Math.max(0, Math.min(1, x));

// ------------------------------------------------------------------ icons (centre cx, cy, size s), stroked in cream
function stick(g, x, y, s, col) {             // a little figure, feet at y, height s
  g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = s * .09;
  g.beginPath(); g.arc(x, y - s * .82, s * .15, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x, y - s * .66); g.lineTo(x, y - s * .3); g.moveTo(x - s * .16, y); g.lineTo(x, y - s * .3); g.lineTo(x + s * .16, y); g.stroke();
}
export function iconFamily(g, cx, cy, s, t, k) {
  const ys = cy + s * .45, col = CREAM;
  const P = [[-s * .42, s * 1.0], [0, s * .66], [s * .42, s * .92]];
  for (const [dx, h] of P) stick(g, cx + dx, ys, h, col);
  // linked hands: arms from each shoulder to the neighbour's
  g.strokeStyle = ORANGE; g.lineWidth = s * .075; g.lineCap = 'round';
  const sh = ([dx, h]) => [cx + dx, ys - h * .58];
  for (let i = 0; i < 2; i++) { const a = sh(P[i]), b = sh(P[i + 1]), m = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + s * .12 - Math.sin(t * 4) * s * .02 * k];
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(m[0], m[1]); g.lineTo(b[0], b[1]); g.stroke();
    g.fillStyle = ORANGE; g.beginPath(); g.arc(m[0], m[1], s * .055, 0, 7); g.fill(); }
}
export function iconPhoneHill(g, cx, cy, s, t, k) {
  g.fillStyle = 'rgba(244,230,204,.9)'; g.beginPath(); g.moveTo(cx - s * .7, cy + s * .55); g.quadraticCurveTo(cx - s * .05, cy - s * .35, cx + s * .7, cy + s * .55); g.fill();   // hill
  const px = cx + s * .02, py = cy - s * .35;
  g.fillStyle = INK; rrect(g, px - s * .13, py - s * .22, s * .26, s * .44, s * .05); g.fill();
  g.strokeStyle = CREAM; g.lineWidth = s * .035; rrect(g, px - s * .13, py - s * .22, s * .26, s * .44, s * .05); g.stroke();
  g.strokeStyle = ORANGE; g.lineWidth = s * .05; g.lineCap = 'round';
  for (let i = 1; i <= 3; i++) { const a = clamp01((t * 1.2 - i * .25) % 1.2) ; g.globalAlpha = .3 + .7 * (1 - a) ;
    g.beginPath(); g.arc(px, py - s * .05, s * (.22 + i * .13), -Math.PI * .8, -Math.PI * .2); g.stroke(); }
  g.globalAlpha = 1;
}
export function iconBottle(g, cx, cy, s, t, k) {
  const w = s * .42, h = s * 1.05, x = cx - w / 2, y = cy - h / 2 + s * .05;
  g.fillStyle = CREAM; rrect(g, cx - w * .22, y - s * .14, w * .44, s * .16, s * .03); g.fill();
  g.strokeStyle = CREAM; g.lineWidth = s * .05; rrect(g, x, y, w, h, s * .1); g.stroke();
  const lv = .82; g.fillStyle = 'rgba(110,180,255,.85)'; g.save(); rrect(g, x, y, w, h, s * .1); g.clip(); g.fillRect(x, y + h * (1 - lv), w, h * lv); g.restore();
  g.strokeStyle = ORANGE; g.lineWidth = s * .04; g.setLineDash([s * .07, s * .05]);
  for (let i = 1; i <= 2; i++) { const yy = y + h * (1 - lv) + h * lv * i / 3, a = clamp01(k * 3 - i); g.globalAlpha = a; g.beginPath(); g.moveTo(x - s * .12, yy); g.lineTo(x + w + s * .12, yy); g.stroke(); }
  g.setLineDash([]); g.globalAlpha = 1;
  // three cups under it
  for (let i = -1; i <= 1; i++) { g.fillStyle = CREAM; g.beginPath(); const bx = cx + i * s * .38 + s * (i ? .0 : 0), by = cy + s * .68; g.moveTo(bx - s * .1, by - s * .14); g.lineTo(bx + s * .1, by - s * .14); g.lineTo(bx + s * .075, by + s * .06); g.lineTo(bx - s * .075, by + s * .06); g.fill(); }
}
export function whistle(g, x, y, s, col = CREAM) {   // a whistle seen from the side, mouthpiece to the left
  g.fillStyle = col; g.beginPath(); g.arc(x + s * .2, y, s * .32, 0, 7); g.fill();
  g.fillRect(x - s * .5, y - s * .32, s * .7, s * .26);
  g.fillStyle = INK; g.fillRect(x - s * .1, y - s * .33, s * .14, s * .1);
  g.strokeStyle = col; g.lineWidth = s * .08; g.beginPath(); g.arc(x + s * .58, y + s * .1, s * .14, 0, 7); g.stroke();
}
export function megaphone(g, x, y, s, col = ORANGE) {
  g.fillStyle = col; g.beginPath(); g.moveTo(x - s * .5, y - s * .15); g.lineTo(x + s * .25, y - s * .45); g.lineTo(x + s * .25, y + s * .45); g.lineTo(x - s * .5, y + s * .15); g.closePath(); g.fill();
  g.fillRect(x - s * .62, y - s * .17, s * .14, s * .34); g.fillRect(x - s * .38, y + s * .1, s * .1, s * .32);
  g.strokeStyle = col; g.lineWidth = s * .07; g.lineCap = 'round';
  for (let i = 1; i <= 2; i++) { g.beginPath(); g.arc(x + s * .25, y, s * (.25 + i * .18), -Math.PI * .3, Math.PI * .3); g.stroke(); }
}
export function iconTarp(g, cx, cy, s, t, k) {
  g.save(); g.translate(cx - s * .1, cy - s * .05); g.transform(1, 0, -.5, .55, 0, 0);
  g.fillStyle = '#ff7a1a'; g.fillRect(-s * .55, -s * .5, s * 1.1, s * .9);
  g.strokeStyle = 'rgba(120,40,0,.5)'; g.lineWidth = s * .03; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(-s * .55 + s * 1.1 * i / 4, -s * .5); g.lineTo(-s * .55 + s * 1.1 * i / 4, s * .4); g.stroke(); }
  g.restore();
  whistle(g, cx + s * .5, cy + s * .55, s * .45);
  g.strokeStyle = CREAM; g.lineWidth = s * .03; g.lineCap = 'round';
  for (let i = 1; i <= 3; i++) { const a = clamp01(k * 4 - i); g.globalAlpha = a; g.beginPath(); g.arc(cx + s * .9, cy + s * .55, s * (.1 + i * .12), -Math.PI * .35, Math.PI * .35); g.stroke(); }
  g.globalAlpha = 1;
}
const ICONS = [iconFamily, iconPhoneHill, iconBottle, iconTarp];

// the content of a rule card: a big glowing number on the left, its icon in a ring on the right. k = 0..1 entrance
export function ruleCard(g, w, h, n, t, k) {
  g.clearRect(0, 0, w, h);
  const a = clamp01(k * 2.5);
  g.save(); g.globalAlpha = a;
  // number
  const nx = w * .3, ny = h * .62, sc = 1 + .25 * (1 - clamp01(k * 3));
  g.save(); g.translate(nx, ny); g.scale(sc, sc);
  g.font = `900 ${h * .62}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.shadowColor = ORANGE; g.shadowBlur = h * .06; g.fillStyle = ORANGE; g.fillText(String(n), 0, 0);
  g.shadowBlur = 0; g.fillStyle = mix(ORANGE, '#ffffff', .35); g.fillText(String(n), 0, 0); g.restore();
  // icon in a ring
  const cx = w * .7, cy = h * .45, r = h * .26, ka = clamp01(k * 2.2 - .3);
  g.globalAlpha = a * ka;
  g.fillStyle = 'rgba(20,28,58,.85)'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.strokeStyle = 'rgba(244,230,204,.75)'; g.lineWidth = h * .012; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp01(k * 2)); g.stroke();
  ICONS[n - 1](g, cx, cy, r * 1.05, t, k);
  g.restore();
}

// ------------------------------------------------------------------ phone
// draws a phone (bezel + screen) filling w x h of the card; screen(g, x, y, sw, sh) paints inside
export function phone(g, w, h, screen) {
  g.clearRect(0, 0, w, h);
  const r = w * .14;
  g.fillStyle = '#05060a'; rrect(g, w * .02, h * .01, w * .96, h * .98, r); g.fill();
  g.strokeStyle = '#3a3f4c'; g.lineWidth = w * .012; rrect(g, w * .02, h * .01, w * .96, h * .98, r); g.stroke();
  const sx = w * .06, sy = h * .03, sw = w * .88, sh = h * .94;
  g.save(); rrect(g, sx, sy, sw, sh, r * .8); g.clip(); screen(g, sx, sy, sw, sh); g.restore();
  g.fillStyle = '#05060a'; rrect(g, w * .38, h * .042, w * .24, h * .022, h * .011); g.fill();          // the camera pill
}
function statusBar(g, x, y, w, h, { bars = 0, cross = false, time = '07:12', battery = .8 } = {}) {
  const fs = w * .055; g.fillStyle = CREAM; g.font = `700 ${fs}px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillText(time, x + w * .1, y + h * .04);
  const bx = x + w * .62, by = y + h * .052;
  for (let i = 0; i < 4; i++) { g.fillStyle = i < bars ? CREAM : 'rgba(244,230,204,.28)'; g.fillRect(bx + i * w * .028, by - (i + 1) * w * .012, w * .018, (i + 1) * w * .012); }
  if (cross) { g.strokeStyle = RED; g.lineWidth = w * .012; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx - w * .005, by - w * .05); g.lineTo(bx + w * .11, by + w * .005); g.stroke(); }
  g.strokeStyle = CREAM; g.lineWidth = w * .007; rrect(g, x + w * .78, y + h * .03, w * .09, h * .022, w * .01); g.stroke();
  g.fillStyle = battery < .25 ? RED : CREAM; g.fillRect(x + w * .788, y + h * .034, w * .074 * battery, h * .014);
}
export function bg(g, x, y, w, h, top = '#1b2340', bot = '#0c1024') { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(x, y, w, h); }

// "ŞEBEKE YOK": the big words, a crossed antenna. big = the middle phone
export function screenNoSignal(g, x, y, w, h, t, big) {
  bg(g, x, y, w, h, '#1d2547', '#0b0f22'); statusBar(g, x, y, w, h, { bars: 0, cross: true, time: '07:12' });
  const cx = x + w / 2, cy = y + h * .36, s = w * .2, p = .5 + .5 * Math.sin(t * 6);
  g.strokeStyle = CREAM; g.lineWidth = w * .03; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx, cy - s * .3); g.lineTo(cx, cy + s * .9); g.stroke();
  for (let i = 1; i <= 2; i++) { g.beginPath(); g.arc(cx, cy - s * .3, s * .35 * i, -Math.PI * .85, -Math.PI * .15); g.stroke(); g.beginPath(); g.arc(cx, cy - s * .3, s * .35 * i, Math.PI * .15 - Math.PI, Math.PI * .85 - Math.PI); }
  g.strokeStyle = RED; g.lineWidth = w * .04; g.globalAlpha = .75 + .25 * p; g.beginPath(); g.moveTo(cx - s * .9, cy - s * .9); g.lineTo(cx + s * .9, cy + s * .9); g.stroke(); g.globalAlpha = 1;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `900 ${w * (big ? .15 : .13)}px ${FONT}`; g.fillStyle = '#ffffff'; g.shadowColor = RED; g.shadowBlur = w * .04;
  g.fillText('ŞEBEKE', cx, y + h * .66); g.fillText('YOK', cx, y + h * .66 + w * .17); g.shadowBlur = 0;
  g.font = `600 ${w * .05}px ${FONT}`; g.fillStyle = 'rgba(244,230,204,.7)'; g.fillText('Yalnızca acil aramalar', cx, y + h * .87);
}
// screen off, battery full: rule 2
export function screenOff(g, x, y, w, h, k) {
  bg(g, x, y, w, h, mix('#1d2547', '#020203', k), mix('#0b0f22', '#020203', k));
  const cx = x + w / 2, cy = y + h * .45;
  g.globalAlpha = 1 - k * .6; g.strokeStyle = CREAM; g.lineWidth = w * .025; rrect(g, cx - w * .2, cy - w * .09, w * .37, w * .18, w * .03); g.stroke();
  g.fillStyle = GREEN; g.fillRect(cx - w * .18, cy - w * .07, w * .33, w * .14); g.fillStyle = CREAM; g.fillRect(cx + w * .17, cy - w * .04, w * .03, w * .08);
  g.textAlign = 'center'; g.font = `800 ${w * .08}px ${FONT}`; g.fillStyle = CREAM; g.fillText('%100', cx, cy + w * .28); g.globalAlpha = 1;
}
// a held phone looking for signal: one bar blinking
export function screenSearch(g, x, y, w, h, t) {
  bg(g, x, y, w, h); statusBar(g, x, y, w, h, { bars: (Math.floor(t * 3) % 3 === 0) ? 1 : 0, time: '11:40', battery: .62 });
  g.textAlign = 'center'; g.fillStyle = CREAM; g.font = `700 ${w * .07}px ${FONT}`; g.fillText('Sinyal aranıyor…', x + w / 2, y + h * .5);
}
// chat with Anne. mode 'fail' : a failed call card, then a sent text. mode 'type' / 'sent': the final message
export function screenChat(g, x, y, w, h, o) {
  bg(g, x, y, w, h, '#151a30', '#0d1124');
  statusBar(g, x, y, w, h, { bars: o.bars ?? 1, time: o.time ?? '11:42', battery: o.battery ?? .6 });
  // header
  g.fillStyle = '#20284a'; g.fillRect(x, y + h * .075, w, h * .1);
  g.fillStyle = '#e6a76a'; g.beginPath(); g.arc(x + w * .17, y + h * .125, w * .065, 0, 7); g.fill();
  g.fillStyle = INK; g.font = `800 ${w * .065}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A', x + w * .17, y + h * .127);
  g.textAlign = 'left'; g.fillStyle = CREAM; g.font = `800 ${w * .065}px ${FONT}`; g.fillText('Anne', x + w * .28, y + h * .118);
  g.font = `500 ${w * .04}px ${FONT}`; g.fillStyle = 'rgba(244,230,204,.6)'; g.fillText(o.sub ?? 'çevrimiçi', x + w * .28, y + h * .147);
  const bubble = (txt, by, mine, k = 1, ticks = '') => {
    if (k <= 0) return by;
    const fs = w * .058, pad = w * .045, maxW = w * .66; g.font = `600 ${fs}px ${FONT}`;
    const lines = []; let cur = '';
    for (const wd of txt.split(' ')) { const tt = cur ? cur + ' ' + wd : wd; if (g.measureText(tt).width > maxW - pad * 2 && cur) { lines.push(cur); cur = wd; } else cur = tt; }
    lines.push(cur);
    const bw = Math.max(...lines.map(l => g.measureText(l).width)) + pad * 2, bh = lines.length * fs * 1.3 + pad * 1.6 + (ticks ? fs * .9 : 0);
    const bx = mine ? x + w * .93 - bw : x + w * .07, sc = .6 + .4 * Math.min(1, k * 1.5);
    g.save(); g.globalAlpha = Math.min(1, k * 2); g.translate(bx + (mine ? bw : 0), by + bh); g.scale(sc, sc); g.translate(-(bx + (mine ? bw : 0)), -(by + bh));
    g.fillStyle = mine ? '#e0843c' : '#2b3358'; rrect(g, bx, by, bw, bh, fs * .7); g.fill();
    g.fillStyle = mine ? '#1a0d04' : CREAM; g.textBaseline = 'top'; g.textAlign = 'left';
    lines.forEach((l, i) => g.fillText(l, bx + pad, by + pad * .8 + i * fs * 1.3));
    if (ticks) { g.font = `700 ${fs * .7}px ${FONT}`; g.textAlign = 'right'; g.fillStyle = mine ? 'rgba(26,13,4,.75)' : CREAM; g.fillText(ticks, bx + bw - pad * .7, by + bh - fs * 1.05); }
    g.restore();
    return by + bh + w * .04;
  };
  let by = y + h * .22;
  if (o.mode === 'fail') {
    // a call card that fails, then a text that goes
    const k1 = o.k1 ?? 1;
    g.globalAlpha = k1; g.fillStyle = '#2b3358'; rrect(g, x + w * .07, by, w * .86, h * .16, w * .05); g.fill();
    g.fillStyle = RED; g.beginPath(); g.arc(x + w * .2, by + h * .08, w * .07, 0, 7); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = w * .018; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + w * .17, by + h * .065); g.lineTo(x + w * .23, by + h * .095); g.moveTo(x + w * .23, by + h * .065); g.lineTo(x + w * .17, by + h * .095); g.stroke();
    g.fillStyle = CREAM; g.font = `800 ${w * .06}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Arama başarısız', x + w * .32, by + h * .065);
    g.font = `500 ${w * .045}px ${FONT}`; g.fillStyle = 'rgba(244,230,204,.6)'; g.fillText('Ağ bulunamadı', x + w * .32, by + h * .105);
    g.globalAlpha = 1; by += h * .2;
    by = bubble('Ağaçlar yolu kapattı. Kamp alanındayız, iyiyiz.', by, true, o.k2 ?? 0, (o.k2 ?? 0) >= 1 ? 'Gönderildi ✓' : '');
  } else {
    if (o.old) by = bubble('Hafta sonu kampa gidiyoruz 🙂'.replace(' 🙂', ''), by, true, 1, '✓✓');
    by = bubble(o.reply ?? 'Tamam oğlum, dikkat edin.', by, false, o.k0 ?? 0);
    if (o.k2 > 0) by = bubble('Şu kamp alanındayız, pazar dönüyoruz.', by, true, o.k2, o.ticks ?? '✓✓');
    // the input box with the typed text
    const iy = y + h * .88; g.fillStyle = '#20284a'; rrect(g, x + w * .05, iy, w * .74, h * .065, h * .032); g.fill();
    g.fillStyle = ORANGE; g.beginPath(); g.arc(x + w * .87, iy + h * .032, h * .03, 0, 7); g.fill();
    g.fillStyle = INK; g.beginPath(); g.moveTo(x + w * .85, iy + h * .018); g.lineTo(x + w * .9, iy + h * .032); g.lineTo(x + w * .85, iy + h * .046); g.fill();
    const typed = o.typed ?? '', fs = w * .045; g.font = `600 ${fs}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = typed ? CREAM : 'rgba(244,230,204,.4)';
    let s = typed || 'Mesaj'; while (g.measureText(s).width > w * .66 && s.length > 4) s = '…' + s.slice(2);
    g.fillText(s + (typed && Math.floor(o.t * 2.5) % 2 ? '|' : ''), x + w * .09, iy + h * .033);
  }
}
