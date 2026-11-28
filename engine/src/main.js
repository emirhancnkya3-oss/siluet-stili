// main.js : loads a story and exposes window.render(t) for frame-exact capture (no Remotion, no realtime clock).
// URL: /engine/index.html?story=uykusuz[&scale=0.5]
// Colour: no colour management. A colour painted on a canvas is the colour on screen (the reference is flat vector art,
// what you paint is what you get); blur and bloom run on those values.
import * as THREE from 'three';
import { Post } from './post.js';
import { barPx } from './bars.js';

THREE.ColorManagement.enabled = false;
const q = new URLSearchParams(location.search);
const STORY = q.get('story') || 'uykusuz';
const SCALE = parseFloat(q.get('scale') || '1');
const base = `/stories/${STORY}/`;
const story = await import(base + 'story.js');
// frame size: a story may export SIZE = [w, h] (e.g. [1080, 1920] for a 9:16 short); default 16:9, 1920 x 1080.
// The 2D overlay is drawn in these units; the bars, the lens blur and the grain are measured on the short side (1080).
const [BW, BH] = story.SIZE || [1920, 1080];
const W = Math.round(BW * SCALE), H = Math.round(BH * SCALE), SHORT = Math.min(W, H) / 1080;

const glc = document.getElementById('gl'), out = document.getElementById('out');
glc.width = W; glc.height = H; out.width = W; out.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
const g = out.getContext('2d');

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(35, W / H, .1, 600);
const ctx = { THREE, scene, cam, renderer, W, H, BW, BH, S: SCALE, fps: story.FPS || 24, base };
await story.setup(ctx);
const post = new Post(renderer, W, H);

window.render = (t) => {
  const look = story.frame(t, ctx) || {};
  post.render(scene, cam, look, t);
  g.globalAlpha = 1; g.drawImage(glc, 0, 0);
  if (story.overlay) { g.save(); g.scale(W / BW, H / BH); story.overlay(g, t, ctx, look); g.restore(); }
  // letterbox last: nothing is drawn over the bars. look.tight (0..1) closes them from 62 to 128 px (bars.js),
  // counted on the short side: on a 9:16 frame they are 62 / 128 px of 1920 rows, as on a 16:9 frame of 1080.
  const bar = barPx(look) * SHORT;
  if (bar > 0) { g.fillStyle = '#000'; g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar); }
};
window.__meta = { DUR: story.DUR, FPS: story.FPS || 24, NAME: story.NAME || STORY, W, H, CUES: story.CUES || [], LINES: story.LINES || [] };
window.__ready = true;
if (!q.has('capture')) { const t0 = performance.now(); const loop = () => { window.render(((performance.now() - t0) / 1000) % story.DUR); requestAnimationFrame(loop); }; loop(); }
