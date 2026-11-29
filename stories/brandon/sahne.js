// sahne.js : painters for "Brandon". Three sets only: a film studio at night, a dark info card (maps, a calendar, plain
// schematics, a cinema screen) and a quiet rainy cemetery. Sober and plain on purpose: a real and painful event.
// No likeness of anyone, no film's title, costume or logo; no gun pointed at anyone, no blood.
import { rng, vgrad, mix } from '/engine/src/layer.js';

export function glow(g, w, h, col = '255,236,200', core = .18) {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(core, `rgba(${col},.55)`); gr.addColorStop(.5, `rgba(${col},.14)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
// a soft cone of light from its top-centre down (additive)
export function cone(g, w, h, col = '255,226,180') {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `rgba(${col},.55)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.filter = `blur(${w * .03}px)`; g.fillStyle = gr; g.beginPath(); g.moveTo(w * .46, 0); g.lineTo(w * .54, 0); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill(); g.filter = 'none';
}

// ------------------------------------------------------------------ the studio
export function drapes(g, w, h) {
  g.fillStyle = '#16121e'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += w / 60) { const gr = g.createLinearGradient(x, 0, x + w / 60, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.04)'); gr.addColorStop(1, 'rgba(0,0,0,.15)'); g.fillStyle = gr; g.fillRect(x, 0, w / 60, h); }
  g.fillStyle = '#0c0a12'; g.fillRect(0, 0, w, h * .08);                                                     // the grid up in the dark
  g.strokeStyle = 'rgba(160,150,180,.12)'; g.lineWidth = 3; for (let x = 0; x < w; x += w / 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h * .08); g.stroke(); }
}
export function stageFloor(g, w, h) {
  g.fillStyle = '#26222c'; g.fillRect(0, 0, w, h); const R = rng(3);
  for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(10,8,14,.6)'; g.lineWidth = 5; g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R() - .5) * w * .2; y += (R() - .5) * h * .2; g.lineTo(x, y); } g.stroke(); }   // cables
  g.fillStyle = 'rgba(255,200,120,.25)'; for (const [x, y] of [[.48, .4], [.53, .44]]) g.fillRect(w * x, h * y, w * .03, h * .006);   // tape marks
}
// a lamp on a stand (0.8 x 2.8 m), its head turned toward the middle (dir = +1 points right)
export function lightStand(g, w, h, dir = 1) {
  g.strokeStyle = '#2a2632'; g.lineWidth = w * .05; g.lineCap = 'round';
  g.beginPath(); g.moveTo(w / 2, h * .2); g.lineTo(w / 2, h * .8); g.moveTo(w / 2, h * .8); g.lineTo(w * .1, h); g.moveTo(w / 2, h * .8); g.lineTo(w * .9, h); g.stroke();
  g.save(); g.translate(w / 2, h * .14); g.rotate(dir * .5);
  g.fillStyle = '#2a2632'; g.beginPath(); g.roundRect(-w * .3, -h * .06, w * .6, h * .12, w * .06); g.fill();
  g.fillStyle = '#fff4dc'; g.beginPath(); g.roundRect(-w * .22 + dir * w * .25, -h * .045, w * .08, h * .09, w * .02); g.fill();
  g.restore();
}
// the film camera on its tripod, seen from the side, lens to the left (0.9 x 1.9 m)
export function filmCamera(g, w, h) {
  const s = w / .9, Y = y => h - y * s; g.lineCap = 'round';
  g.strokeStyle = '#1e1a24'; g.lineWidth = .04 * s; g.beginPath(); g.moveTo(w * .55, Y(1.2)); g.lineTo(w * .2, Y(0)); g.moveTo(w * .55, Y(1.2)); g.lineTo(w * .85, Y(0)); g.moveTo(w * .55, Y(1.2)); g.lineTo(w * .55, Y(0)); g.stroke();
  g.fillStyle = '#26222c'; g.beginPath(); g.roundRect(w * .3, Y(1.55), .5 * s, .34 * s, .04 * s); g.fill();                      // the body
  g.fillStyle = '#1a1620'; g.beginPath(); g.arc(w * .42, Y(1.78), .15 * s, 0, 7); g.arc(w * .68, Y(1.78), .15 * s, 0, 7); g.fill(); // magazine
  g.fillStyle = '#1a1620'; g.fillRect(w * .06, Y(1.47), .26 * s, .18 * s); g.fillStyle = '#3a4a6a'; g.beginPath(); g.ellipse(w * .06, Y(1.38), .03 * s, .09 * s, 0, 0, 7); g.fill();   // the lens
  g.fillStyle = '#3a3640'; g.fillRect(w * .8, Y(1.5), .08 * s, .12 * s);                                                             // the eyepiece
}
// a clapperboard (0.5 x 0.45 m); k = 0 open .. 1 shut
export function clapper(g, w, h, k = 1) {
  g.fillStyle = '#1a1820'; g.fillRect(0, h * .25, w, h * .75);
  g.fillStyle = '#f4f2ec'; g.font = `800 ${h * .09}px 'Inter'`; g.textAlign = 'left';
  for (const [y, a, b] of [[.45, 'SAHNE', '96'], [.62, 'ÇEKİM', '1'], [.79, 'GECE', '']]) { g.fillText(a, w * .06, h * y); g.fillText(b, w * .6, h * y); g.fillRect(w * .04, h * (y + .04), w * .92, 2); }
  const stripes = (gg) => { for (let i = 0; i < 7; i++) { gg.fillStyle = i % 2 ? '#f4f2ec' : '#1a1820'; gg.beginPath(); gg.moveTo(w * i / 7, 0); gg.lineTo(w * (i + 1) / 7, 0); gg.lineTo(w * (i + .6) / 7, h * .12); gg.lineTo(w * (i - .4) / 7, h * .12); gg.fill(); } };
  g.save(); g.translate(0, h * .13); stripes(g); g.restore();                                                                       // the fixed bar
  g.save(); g.translate(0, h * .12); g.rotate(-(1 - k) * .55); g.translate(0, -h * .12); stripes(g); g.restore();                 // the clapstick
}
// the director's canvas chair, side-on (0.75 x 1.0 m)
export function canvasChair(g, w, h) {
  const s = w / .75, Y = y => h - y * s;
  g.strokeStyle = '#4a3a2a'; g.lineWidth = .04 * s; g.lineCap = 'round';
  g.beginPath(); g.moveTo(w * .15, Y(0)); g.lineTo(w * .85, Y(.48)); g.moveTo(w * .85, Y(0)); g.lineTo(w * .15, Y(.48)); g.stroke();
  g.beginPath(); g.moveTo(w * .12, Y(.48)); g.lineTo(w * .12, Y(1.0)); g.moveTo(w * .88, Y(.48)); g.lineTo(w * .88, Y(.72)); g.stroke();
  g.fillStyle = '#2a2a34'; g.fillRect(w * .1, Y(.5), w * .8, .06 * s); g.fillRect(w * .09, Y(.98), w * .1, .34 * s);             // seat and back
  g.fillStyle = '#4a3a2a'; g.fillRect(w * .1, Y(.74), w * .8, .03 * s);
}
// the shooting board on an easel (0.9 x 1.6 m): days crossed out, a few left
export function board(g, w, h, k = 1) {
  const bh = h * .65;
  g.strokeStyle = '#2a2632'; g.lineWidth = w * .03; g.beginPath(); g.moveTo(w * .2, h); g.lineTo(w * .45, h * .1); g.moveTo(w * .8, h); g.lineTo(w * .55, h * .1); g.stroke();
  g.fillStyle = '#e8e4da'; g.fillRect(w * .04, h * .05, w * .92, bh);
  g.fillStyle = '#2a2632'; g.font = `900 ${h * .045}px 'Inter Display'`; g.textAlign = 'center'; g.fillText('ÇEKİM PLANI', w / 2, h * .1);
  const n = 50, cols = 7;
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols), x = w * (.1 + c * .12), y = h * (.14 + r * .068);
    g.strokeStyle = 'rgba(42,38,50,.5)'; g.lineWidth = 2; g.strokeRect(x, y, w * .1, h * .055);
    if (i < n - 8 && i < (n - 8) * k) { g.strokeStyle = '#a83a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 4, y + 4); g.lineTo(x + w * .1 - 4, y + h * .055 - 4); g.moveTo(x + w * .1 - 4, y + 4); g.lineTo(x + 4, y + h * .055 - 4); g.stroke(); }
  }
}
// the video monitor on a stand (0.7 x 1.5 m); the screen shows the take from far away: two tiny figures under a light
export function monitor(g, w, h, t = 0) {
  const s = w / .7, Y = y => h - y * s;
  g.strokeStyle = '#2a2632'; g.lineWidth = .03 * s; g.beginPath(); g.moveTo(w / 2, Y(1.0)); g.lineTo(w / 2, Y(.1)); g.moveTo(w / 2, Y(.1)); g.lineTo(w * .15, Y(0)); g.moveTo(w / 2, Y(.1)); g.lineTo(w * .85, Y(0)); g.stroke();
  g.fillStyle = '#16141c'; g.beginPath(); g.roundRect(w * .02, Y(1.48), w * .96, .5 * s, .02 * s); g.fill();
  const x0 = w * .06, y0 = Y(1.44), sw = w * .88, sh = .42 * s;
  g.fillStyle = vgrad(g, 0, y0, y0 + sh, [[0, '#1a1a26'], [1, '#2a2632']]); g.fillRect(x0, y0, sw, sh);
  const gr = g.createRadialGradient(x0 + sw / 2, y0 + sh * .2, 0, x0 + sw / 2, y0 + sh * .2, sh); gr.addColorStop(0, 'rgba(255,226,180,.45)'); gr.addColorStop(1, 'rgba(255,226,180,0)'); g.fillStyle = gr; g.fillRect(x0, y0, sw, sh);
  g.fillStyle = '#08070b'; for (const fx of [.42, .6]) { const x = x0 + sw * fx, y = y0 + sh * .82; g.beginPath(); g.arc(x, y - sh * .3, sh * .045, 0, 7); g.fill(); g.fillRect(x - sh * .02, y - sh * .26, sh * .04, sh * .26); }
  g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(x0 + sw * .06, y0 + sh * .1, sh * .025, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `800 ${sh * .07}px 'Inter'`; g.textAlign = 'right'; g.fillText('REC', x0 + sw * .95, y0 + sh * .12);
}

// ------------------------------------------------------------------ the info card: one canvas, a different drawing per shot
// a rough outline of the contiguous United States in 0..1 coordinates, North Carolina's dot at its east
const US = [[.02, .28], [.18, .24], [.4, .26], [.6, .27], [.72, .2], [.78, .26], [.86, .2], [.95, .18], [.97, .26], [.9, .36], [.92, .44], [.86, .52], [.8, .58], [.82, .74], [.76, .7], [.68, .62], [.56, .66], [.48, .78], [.42, .7], [.32, .66], [.22, .62], [.12, .56], [.05, .48]];
export function cardDraw(g, w, h, kind, k, t) {
  g.clearRect(0, 0, w, h);
  const cx = w / 2, T = (txt, y, size, col = '#f2c27e', wt = 900) => { g.font = `${wt} ${size}px 'Inter Display'`; g.textAlign = 'center'; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = size * .25; g.fillText(txt, cx, y); g.shadowBlur = 0; };
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (kind === 'yil') {
    const mx = w * .08, my = h * .34, mw = w * .84, mh = w * .55;
    g.fillStyle = 'rgba(120,130,170,.3)'; g.strokeStyle = 'rgba(200,210,240,.6)'; g.lineWidth = w * .006;
    g.beginPath(); US.forEach(([x, y], i) => i ? g.lineTo(mx + x * mw, my + y * mh) : g.moveTo(mx + x * mw, my + y * mh)); g.closePath(); g.fill(); g.stroke();
    const p = .6 + .4 * Math.sin(t * 4), dx = mx + .86 * mw, dy = my + .46 * mh;
    g.fillStyle = `rgba(255,170,90,${.3 * p * k})`; g.beginPath(); g.arc(dx, dy, w * .05 * (1 + .3 * p), 0, 7); g.fill(); g.fillStyle = '#ffb04f'; g.globalAlpha = k; g.beginPath(); g.arc(dx, dy, w * .014, 0, 7); g.fill(); g.globalAlpha = 1;
    g.globalAlpha = k; T('KUZEY KAROLİNA', h * .24, w * .085); T('1993', h * .3, w * .06, '#f6e7cf', 800); g.globalAlpha = 1;
  } else if (kind === 'baba') {                                       // a warm evening light behind the father and the son (figures are 3D)
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a2246'); gr.addColorStop(.55, '#a8604a'); gr.addColorStop(.7, '#f0b070'); gr.addColorStop(.71, '#2a2030'); gr.addColorStop(1, '#1a1420');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); glowAt(g, cx, h * .66, w * .4, '255,220,160');
  } else if (kind === 'takvim') {
    const x0 = w * .12, y0 = h * .14, cw = w * .76, ch = w * .82;
    g.fillStyle = '#f4f2ec'; g.fillRect(x0, y0, cw, ch); g.fillStyle = '#5a6a8a'; g.fillRect(x0, y0, cw, ch * .14);
    g.fillStyle = '#3a3a48'; g.font = `800 ${cw * .05}px 'Inter'`; g.textAlign = 'center';
    for (let d = 1; d <= 30; d++) { const c = (d + 3) % 7, r = Math.floor((d + 3) / 7); g.fillText(String(d), x0 + cw * (.09 + c * .137), y0 + ch * (.27 + r * .15)); }
    const d = 17, c = (d + 3) % 7, r = Math.floor((d + 3) / 7), x = x0 + cw * (.09 + c * .137), y = y0 + ch * (.27 + r * .15) - cw * .018;
    g.strokeStyle = '#e0602f'; g.lineWidth = cw * .012; g.beginPath(); g.ellipse(x, y, cw * .065, ch * .06, 0, 0, Math.PI * 2 * k); g.stroke();
    g.globalAlpha = k; g.fillStyle = '#e0602f'; g.font = `${cw * .05}px 'Noto Color Emoji'`; g.fillText('♥', x + cw * .07, y - ch * .05); g.globalAlpha = 1;
    g.globalAlpha = k; T('DÜĞÜN', y0 + ch + h * .06, w * .085); g.globalAlpha = 1;
  } else if (kind === 'fisek') {                                      // a blank cartridge: a casing with a crimped, closed end, no bullet
    const y = h * .48, L = w * .6, D = w * .12, x0 = cx - L / 2;
    // a straight casing whose mouth is crimped shut (a flat, star-folded end): nothing comes out of it but gas
    g.fillStyle = '#c8a050'; g.beginPath(); g.moveTo(x0, y - D / 2); g.lineTo(x0 + L * .9, y - D / 2); g.quadraticCurveTo(x0 + L, y - D / 2, x0 + L, y - D * .3); g.lineTo(x0 + L, y + D * .3); g.quadraticCurveTo(x0 + L, y + D / 2, x0 + L * .9, y + D / 2); g.lineTo(x0, y + D / 2); g.closePath(); g.fill();
    g.fillStyle = '#a07a30'; g.fillRect(x0 - w * .02, y - D * .58, w * .03, D * 1.16);
    g.strokeStyle = 'rgba(80,50,10,.7)'; g.lineWidth = w * .005; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x0 + L * .9, y + i * D * .2); g.lineTo(x0 + L, y + i * D * .06); g.stroke(); }
    g.fillStyle = 'rgba(255,240,200,.25)'; g.fillRect(x0, y - D * .38, L * .9, D * .1);
    g.globalAlpha = k; T('KURUSIKI', h * .36, w * .085); T('MERMİSİZ', h * .62, w * .05, '#f6e7cf', 800); g.globalAlpha = 1;
  } else if (kind === 'namlu' || kind === 'bilinmeyen') {             // a plain section of a barrel; in it, the lodged piece
    const y = h * .5, L = w * .78, D = w * .16, x0 = cx - L / 2, draw = kind === 'bilinmeyen' ? k : 1;
    g.strokeStyle = '#c8d0e0'; g.lineWidth = w * .012;
    g.beginPath(); g.moveTo(x0, y - D / 2); g.lineTo(x0 + L * draw, y - D / 2); g.moveTo(x0, y + D / 2); g.lineTo(x0 + L * draw, y + D / 2); g.stroke();
    g.fillStyle = 'rgba(200,208,224,.08)'; g.fillRect(x0, y - D / 2, L * draw, D);
    g.strokeStyle = 'rgba(200,208,224,.25)'; g.lineWidth = w * .003; for (let i = 0; i < 9; i++) { const x = x0 + L * (.1 + i * .1) * draw; g.beginPath(); g.moveTo(x, y - D / 2); g.lineTo(x + w * .03, y + D / 2); g.stroke(); }   // rifling
    if (kind === 'namlu') {
      const px = x0 + L * .62, p = .5 + .5 * Math.sin(t * 5), a = k;
      g.fillStyle = '#b8b0a0'; g.beginPath(); g.moveTo(px - D * .3, y - D * .42); g.lineTo(px + D * .05, y - D * .42); g.quadraticCurveTo(px + D * .4, y, px + D * .05, y + D * .42); g.lineTo(px - D * .3, y + D * .42); g.closePath(); g.fill();
      g.strokeStyle = `rgba(255,154,60,${a})`; g.lineWidth = w * .01; g.beginPath(); g.arc(px, y, D * (.8 + .12 * p), 0, 7); g.stroke();
      g.globalAlpha = a; T('SIKIŞMIŞ PARÇA', y - D * 1.25, w * .07); g.globalAlpha = 1;
      g.fillStyle = 'rgba(246,231,207,.7)'; g.font = `800 ${w * .035}px 'Inter'`; g.textAlign = 'center'; g.fillText('NAMLU', cx, y + D * 1.1);
    }
  } else if (kind === 'perde') {                                      // an empty cinema: the screen glows "1994"
    g.fillStyle = '#0c0a12'; g.fillRect(0, 0, w, h);
    const sx = w * .1, sy = h * .28, sw = w * .8, sh = w * .45;
    glowAt(g, cx, sy + sh / 2, w * .7, '200,210,255');
    g.fillStyle = '#d8dcea'; g.fillRect(sx, sy, sw, sh);
    g.fillStyle = '#4a4e60'; g.font = `900 ${sh * .4}px 'Inter Display'`; g.textAlign = 'center'; g.globalAlpha = k; g.fillText('1994', cx, sy + sh * .64); g.globalAlpha = 1;
    g.fillStyle = '#16141c'; for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const x = w * (.08 + i * .105) + (r % 2) * w * .05, yy = h * (.62 + r * .07); g.beginPath(); g.roundRect(x, yy, w * .08, h * .05, w * .015); g.fill(); }
  } else if (kind === 'yirmi') {                                      // two reels: 1973 and 1994, twenty years apart
    const reel = (x, y, r, a) => { g.globalAlpha = a; g.fillStyle = '#c8d0e0'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#131a38'; for (let i = 0; i < 5; i++) { const b = i / 5 * Math.PI * 2 + t * .3; g.beginPath(); g.arc(x + Math.cos(b) * r * .52, y + Math.sin(b) * r * .52, r * .22, 0, 7); g.fill(); } g.beginPath(); g.arc(x, y, r * .1, 0, 7); g.fill(); g.globalAlpha = 1; };
    const y = h * .45, r = w * .16, a1 = Math.min(1, k * 2), a2 = Math.max(0, Math.min(1, k * 2 - .6));
    reel(w * .27, y, r, a1); reel(w * .73, y, r, a2);
    g.save(); g.globalAlpha = a1; g.font = `900 ${w * .08}px 'Inter Display'`; g.textAlign = 'center'; g.fillStyle = '#f2c27e'; g.fillText('1973', w * .27, y + r + h * .06); g.restore();
    g.globalAlpha = a2; g.font = `900 ${w * .08}px 'Inter Display'`; g.textAlign = 'center'; g.fillStyle = '#f2c27e'; g.fillText('1994', w * .73, y + r + h * .06);
    g.strokeStyle = 'rgba(246,231,207,.6)'; g.lineWidth = w * .006; g.setLineDash([w * .02, w * .015]); g.beginPath(); g.moveTo(w * .27 + r * 1.1, y); g.lineTo(w * .73 - r * 1.1, y); g.stroke(); g.setLineDash([]);
    T('20 YIL', y - r * 1.35, w * .07, '#f6e7cf', 800); g.globalAlpha = 1;
  }
}
function glowAt(g, x, y, r, col) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},.5)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
export function cardBg(g, w, h) {
  const gr = g.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, w * .8); gr.addColorStop(0, '#202848'); gr.addColorStop(.6, '#111630'); gr.addColorStop(1, '#070a18');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}

// ------------------------------------------------------------------ the cemetery in the rain (Seattle)
export function greySky(g, w, h) { g.fillStyle = vgrad(g, 0, 0, h, [[0, '#4a5262'], [.6, '#6a7282'], [1, '#8a909c']]); g.fillRect(0, 0, w, h);
  const R = rng(5); for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(60,66,80,.25)'; g.beginPath(); g.ellipse(R() * w, R() * h * .7, w * (.15 + R() * .2), h * (.03 + R() * .04), 0, 0, 7); g.fill(); } }
export function pines(g, w, h, seed = 2, col = '#2a3438') {
  const R = rng(seed); g.fillStyle = col;
  for (let i = 0; i < 26; i++) { const x = R() * w, th = h * (.45 + R() * .55), tw = th * .28;
    g.beginPath(); g.moveTo(x, h - th); g.lineTo(x + tw / 2, h); g.lineTo(x - tw / 2, h); g.closePath(); g.fill(); }
  g.fillRect(0, h * .94, w, h * .06);
}
export function grass(g, w, h) { g.fillStyle = '#3e4a44'; g.fillRect(0, 0, w, h); const R = rng(8); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${R() > .5 ? '20,30,24' : '120,140,120'},${.08 + R() * .1})`; g.fillRect(R() * w, R() * h, 3, 10 + R() * 14); } }
// a plain headstone (0.7 x 1.0 m), no names
export function stone(g, w, h, col = '#8a8e96') {
  g.fillStyle = col; g.beginPath(); g.moveTo(w * .08, h); g.lineTo(w * .08, h * .3); g.quadraticCurveTo(w * .08, h * .02, w * .5, h * .02); g.quadraticCurveTo(w * .92, h * .02, w * .92, h * .3); g.lineTo(w * .92, h); g.fill();
  g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(w * .7, h * .1, w * .22, h * .9);
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(w * .25, h * .35, w * .5, h * .03); g.fillRect(w * .3, h * .45, w * .4, h * .02);
  g.fillStyle = '#5a5e66'; g.fillRect(0, h * .94, w, h * .06);
}
