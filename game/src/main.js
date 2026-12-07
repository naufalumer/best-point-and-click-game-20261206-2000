// Boot and fixed-step loop for The Last Light of Gull Rock.
// Loads the canvas, builds the world, and either stages a ?shot=
// scene for a screenshot or opens the title screen. The playtest
// driver reads window.__gullrock and waits for window.__shotReady.

import { VIEW_W, VIEW_H } from './config.js';
import { makeRng } from './random.js';
import { Sfx } from './audio.js';
import { createWorld } from './world.js';
import { attachInput } from './input.js';
import { drawScene } from './scene.js';
import { drawHud } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) && seedParam !== 0 ? seedParam : 1;
const shotName = params.get('shot') || '';

const rng = makeRng(seed);
const sfx = new Sfx();
const world = createWorld(sfx);
world.rng = rng;

// A deliberate debug handle for the playtest driver. Harmless in play:
// it only exposes the world object the page already runs.
window.__gullrock = world;
window.__shotReady = false;

attachInput(canvas, world);

if (shotName) {
  stageShot(world, shotName);
} else {
  world.state.screen = 0;
}

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    world.update(STEP);
    acc -= STEP;
  }
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, world);
  drawHud(ctx, world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// A staged shot is ready once it has had a few frames to settle: the
// beam to sweep, the typewriter to finish, the sea to move.
if (shotName) {
  setTimeout(() => {
    window.__shotReady = true;
  }, 700);
} else {
  window.__shotReady = true;
}
