// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), dialogue types itself
// out, and the renderer paints what is there. The game moves between three
// screens: title, play and win.
//
// ?seed=N fixes the random pattern. ?shot=start|play|puzzle|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_FAIL, EVENT_PICKUP, EVENT_SOLVE, EVENT_TALK, EVENT_WIN, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_DESELECT, ACTION_MUTE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { drawGame, inventorySlotAt, STRIP } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;
/** Typewriter speed, characters per second. */
const TYPE_SPEED = 45;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const world = createWorld(createRandom(seed));
const audio = createAudio();
// Debug handle for automated playtests (and for a player poking at the console):
// the world, so a test can read flags, inventory and dialogue without guessing.
window.__gullrock = world;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem('gull-rock.best-seconds') ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem('gull-rock.best-seconds', String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

/** Pull the next queued line onto the screen, or clear the bar when none is left. */
function advanceDialogue() {
  const state = world.state;
  if (state.dialogueActive) {
    const line = state.dialogueActive;
    if ((line.revealed ?? 0) < line.text.length) {
      line.revealed = line.text.length;
      return;
    }
  }
  const next = state.dialogue.shift();
  state.dialogueActive = next ? { ...next, revealed: 0 } : null;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    const t = 2.5; // a fixed moment, so the same seed always gives the same frame
    drawGame(ctx, world, { x: -1, y: -1, inside: false }, null, t);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let elapsed = 0;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    audio.unlock();
    world.startGame();
    advanceDialogue();
    announce('Playing. Light the lamp before the Kestrel reaches the rocks.');
  }

  function endGame() {
    const secs = Math.max(1, Math.round(world.state.wonAt - world.state.startedAt));
    if (best === 0 || secs < best) {
      best = secs;
      saveBest(best);
    }
    advanceDialogue();
    announce(`The Kestrel is safe. Finished in ${secs} seconds.`);
  }

  function handleEvents(events) {
    if (events & EVENT_PICKUP) audio.pickup();
    if (events & EVENT_SOLVE) audio.solve();
    if (events & EVENT_FAIL) audio.fail();
    if (events & EVENT_TALK) audio.talk();
    if (events & EVENT_WIN) {
      audio.win();
      endGame();
    }
  }

  function handleClick(point) {
    audio.unlock();
    audio.click();
    const state = world.state;
    if (state.screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (state.screen === SCREEN_WIN) {
      startGame();
      return;
    }
    if (state.dialogueActive) {
      advanceDialogue();
      return;
    }
    const itemId = inventorySlotAt(point.x, point.y, world);
    if (itemId) {
      state.selected = state.selected === itemId ? null : itemId;
      return;
    }
    if (point.y >= STRIP.y) return; // clicks on the strip's empty space do nothing
    handleEvents(world.clickAt(point.x, point.y));
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_DESELECT) world.state.selected = null;
    if (actions & ACTION_CONFIRM) {
      const state = world.state;
      if (state.screen === SCREEN_TITLE || state.screen === SCREEN_WIN) startGame();
      else if (state.dialogueActive) advanceDialogue();
    }
  }

  function step(dt) {
    handleEvents(world.step(dt));
    // Type the active line out.
    const line = world.state.dialogueActive;
    if (line && (line.revealed ?? 0) < line.text.length) {
      line.revealed = Math.min(line.text.length, (line.revealed ?? 0) + TYPE_SPEED * dt);
    } else if (!line && world.state.dialogue.length > 0) {
      advanceDialogue();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    elapsed += accumulator;
    handleActions();
    const click = input.takeClick();
    if (click) handleClick(click);
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    const hovered = world.state.screen === SCREEN_PLAY && !world.state.dialogueActive
      ? input.hoveredHotspot()
      : null;
    drawGame(ctx, world, input.mouse(), hovered, elapsed);
  }

  announce('The Last Light of Gull Rock. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
