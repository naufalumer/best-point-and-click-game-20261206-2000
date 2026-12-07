// The world of The Last Light of Gull Rock: state, walking, puzzles.
// Clicks answer at once: Wren walks to the hotspot, then the action runs
// on arrival. The driver in tools/drive.mjs reads window.__gullrock, so
// the state shape here is the game's public contract: state.screen,
// state.inventory, state.selected, state.flags, state.dialogueActive and
// state.dialogue (the waiting queue) must keep these exact names.

import {
  FLOOR_Y, PLAYER_MIN_X, PLAYER_MAX_X, WALK_SPEED,
  inventorySlotAt, hotspotAt, hotspotById,
} from './config.js';
import {
  INTRO_LINES, DRAWER_LINES, CABINET_LINES, CABINET_LOCKED_LINES,
  OILED_LINES, DRY_FLINT_LINES, OIL_ON_BRAM_LINES, FLINT_ON_BRAM_LINES,
  KEY_ON_DRAWER_LINES, LETTER_LINES, GENERIC_WRONG_LINES,
  bramLines, examineLines,
} from './dialogue.js';

const TYPE_SPEED = 48; // typewriter characters per second

export function createWorld(sfx) {
  const world = {
    sfx,
    state: null,
    player: { x: 640, y: FLOOR_Y, targetX: 640, walking: false, facing: 1, bob: 0 },
    pendingAction: null,
    hover: { x: 0, y: 0, hotspot: null, label: '' },
    stepTimer: 0,
    bestMs: null,
  };

  function freshState() {
    const s = {
      screen: 0, // 0 title, 1 play, 2 win
      time: 0,
      inventory: ['key', 'letter'],
      selected: null,
      flags: { drawerOpen: false, cabinetOpen: false, oiled: false, lit: false, metBram: false },
      shipStep: 0, // 0 far out, 1 closing in, 2 nearly here, 3 safe
      dialogue: [],
      currentLine: null,
      typedChars: 0,
      startTime: 0,
      actions: 0,
      hintsUsed: 0,
      winMs: 0,
    };
    // Live, so the playtest driver and the HUD read the same truth.
    Object.defineProperty(s, 'dialogueActive', {
      get() { return s.currentLine !== null; },
      enumerable: true,
      configurable: true,
    });
    return s;
  }

  world.state = freshState();
  try {
    const saved = window.localStorage.getItem('gullrock-best-ms');
    if (saved !== null) world.bestMs = Number(saved);
  } catch {
    world.bestMs = null;
  }

  function hasItem(id) {
    return world.state.inventory.includes(id);
  }

  function addItem(id) {
    if (!hasItem(id)) {
      world.state.inventory.push(id);
      sfx.pickup();
    }
  }

  // Queue lines; show the first at once if nothing is on screen.
  function say(lines) {
    const s = world.state;
    for (const line of lines) s.dialogue.push(line);
    if (!s.currentLine) showNextLine();
  }

  function showNextLine() {
    const s = world.state;
    if (s.dialogue.length === 0) {
      s.currentLine = null;
      s.typedChars = 0;
      return;
    }
    s.currentLine = s.dialogue.shift();
    s.typedChars = 0;
    sfx.talk();
  }

  // Staging helper: exactly one line on screen, fully revealed, nothing
  // waiting behind it. The ?shot= scenes use this after driving the real
  // puzzle handlers, so the frame is honest and the line is legible.
  function stageLine(line) {
    const s = world.state;
    s.dialogue = [];
    s.currentLine = line;
    s.typedChars = line.text.length;
  }

  function advanceDialogue() {
    const s = world.state;
    if (!s.currentLine) return;
    if (s.typedChars < s.currentLine.text.length) {
      s.typedChars = s.currentLine.text.length;
      return;
    }
    showNextLine();
  }

  function startGame() {
    const best = world.bestMs;
    world.state = freshState();
    world.bestMs = best;
    world.state.screen = 1;
    world.state.startTime = Date.now();
    world.player.x = 640;
    world.player.targetX = 640;
    world.player.walking = false;
    world.pendingAction = null;
    say(INTRO_LINES);
  }

  function resetToTitle() {
    const best = world.bestMs;
    world.state = freshState();
    world.bestMs = best;
    world.player.x = 640;
    world.player.targetX = 640;
    world.player.walking = false;
    world.pendingAction = null;
  }

  function walkTo(x) {
    const clamped = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, x));
    world.player.targetX = clamped;
    world.player.walking = Math.abs(world.player.x - clamped) > 4;
    world.player.facing = clamped >= world.player.x ? 1 : -1;
  }

  function openDrawer() {
    const s = world.state;
    if (s.flags.drawerOpen) {
      say(examineLines('drawer', s));
      return;
    }
    s.flags.drawerOpen = true;
    addItem('flint');
    say(DRAWER_LINES);
  }

  function useKeyOnCabinet() {
    const s = world.state;
    if (s.flags.cabinetOpen) {
      say(examineLines('cabinet', s));
      return;
    }
    s.flags.cabinetOpen = true;
    s.shipStep = 1;
    addItem('oil');
    sfx.unlock();
    say(CABINET_LINES);
  }

  function oilLens() {
    const s = world.state;
    if (s.flags.oiled) {
      say(examineLines('lens', s));
      return;
    }
    s.flags.oiled = true;
    s.shipStep = 2;
    sfx.pour();
    say(OILED_LINES);
  }

  function lightLens() {
    const s = world.state;
    if (s.flags.lit) return;
    s.flags.lit = true;
    s.shipStep = 3;
    s.winMs = Date.now() - s.startTime;
    s.screen = 2;
    s.dialogue = [];
    s.currentLine = null;
    sfx.win();
    try {
      if (world.bestMs === null || s.winMs < world.bestMs) {
        world.bestMs = s.winMs;
        window.localStorage.setItem('gullrock-best-ms', String(s.winMs));
      }
    } catch {
      // Best time is a nicety, not a requirement.
    }
  }

  function talkToBram() {
    const s = world.state;
    const firstTime = !s.flags.metBram;
    s.flags.metBram = true;
    if (!firstTime) s.hintsUsed += 1;
    say(bramLines(s));
  }

  function useItemOn(itemId, hotspotId) {
    const s = world.state;
    s.actions += 1;
    s.selected = null;
    if (itemId === 'letter') {
      say(LETTER_LINES);
      return;
    }
    if (hotspotId === 'cabinet' && itemId === 'key') { useKeyOnCabinet(); return; }
    if (hotspotId === 'lens' && itemId === 'oil') { oilLens(); return; }
    if (hotspotId === 'lens' && itemId === 'flint') {
      if (s.flags.lit) { say(examineLines('lens', s)); return; }
      if (s.flags.oiled) { sfx.spark(); lightLens(); return; }
      sfx.sparkFail();
      say(DRY_FLINT_LINES);
      return;
    }
    if (hotspotId === 'bram' && itemId === 'oil') { say(OIL_ON_BRAM_LINES); return; }
    if (hotspotId === 'bram' && itemId === 'flint') { say(FLINT_ON_BRAM_LINES); return; }
    if (hotspotId === 'drawer' && itemId === 'key') { say(KEY_ON_DRAWER_LINES); return; }
    say(GENERIC_WRONG_LINES);
  }

  function interact(hotspotId) {
    const s = world.state;
    s.actions += 1;
    if (hotspotId === 'drawer') { openDrawer(); return; }
    if (hotspotId === 'cabinet') {
      if (!s.flags.cabinetOpen) say(CABINET_LOCKED_LINES);
      else say(examineLines('cabinet', s));
      return;
    }
    if (hotspotId === 'bram') { talkToBram(); return; }
    say(examineLines(hotspotId, s));
  }

  function runPendingAction() {
    const a = world.pendingAction;
    world.pendingAction = null;
    if (!a) return;
    if (a.kind === 'use') useItemOn(a.item, a.hotspot);
    else interact(a.hotspot);
  }

  // The one click entry point. Dialogue eats the click while a line is
  // showing; otherwise the strip, then hotspots, then the floor answer.
  function handleClick(x, y) {
    const s = world.state;
    sfx.ensure();
    if (s.screen === 0) { startGame(); return; }
    if (s.screen === 2) { resetToTitle(); return; }
    if (s.currentLine) { advanceDialogue(); return; }
    const slot = inventorySlotAt(x, y);
    if (slot >= 0 && slot < s.inventory.length) {
      const id = s.inventory[slot];
      s.selected = s.selected === id ? null : id;
      sfx.click();
      return;
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot) {
      if (s.selected) world.pendingAction = { kind: 'use', item: s.selected, hotspot: hotspot.id };
      else world.pendingAction = { kind: 'interact', hotspot: hotspot.id };
      walkTo(hotspot.approachX);
      if (!world.player.walking) runPendingAction();
      return;
    }
    world.pendingAction = null;
    walkTo(x);
  }

  function update(dt) {
    const s = world.state;
    s.time += dt;
    if (s.currentLine && s.typedChars < s.currentLine.text.length) {
      s.typedChars = Math.min(s.currentLine.text.length, s.typedChars + dt * TYPE_SPEED);
    }
    const p = world.player;
    if (p.walking) {
      const dx = p.targetX - p.x;
      const step = WALK_SPEED * dt;
      p.bob += dt * 14;
      world.stepTimer += dt;
      if (world.stepTimer > 0.3) {
        world.stepTimer = 0;
        sfx.step();
      }
      if (Math.abs(dx) <= step) {
        p.x = p.targetX;
        p.walking = false;
        runPendingAction();
      } else {
        p.x += Math.sign(dx) * step;
        p.facing = Math.sign(dx);
      }
    }
  }

  // Stage a ?shot= scene through the same handlers a click drives, then
  // pin the frame: player position, selected item, one legible line.
  function playScript(name) {
    startGame();
    if (name === 'start') {
      // Left of the dialogue bar, so Wren reads in the cover frame.
      world.player.x = 100;
      world.player.targetX = 100;
      stageLine(INTRO_LINES[1]);
    } else if (name === 'play') {
      openDrawer();
      useKeyOnCabinet();
      talkToBram();
      world.state.selected = 'oil';
      world.player.x = 100;
      world.player.targetX = 100;
      stageLine(bramLines(world.state)[0]);
    } else if (name === 'puzzle') {
      openDrawer();
      useKeyOnCabinet();
      oilLens();
      world.state.selected = 'flint';
      world.player.x = 100;
      world.player.targetX = 100;
      stageLine(examineLines('lens', world.state)[0]);
    } else if (name === 'end') {
      // A representative completed run, staged for the cover shot: the
      // four real rule calls in order, and a start time that reads as
      // a real run instead of the instant the staging itself took.
      world.state.startTime = Date.now() - 151000;
      interact('drawer');
      useItemOn('key', 'cabinet');
      useItemOn('oil', 'lens');
      useItemOn('flint', 'lens');
    }
  }

  Object.assign(world, {
    hasItem, addItem, say, stageLine, advanceDialogue,
    startGame, resetToTitle, walkTo, openDrawer, useKeyOnCabinet,
    oilLens, lightLens, talkToBram, useItemOn, interact,
    handleClick, update, playScript,
  });

  return world;
}
