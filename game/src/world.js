// The game's rules and state, with no drawing and no browser in it: Wren's walk,
// the puzzle flags, the inventory, Bram's memory, the ship's approach and the win.
// step() advances one fixed step and returns what happened as bit flags, so the
// caller can react without the world knowing about screens or sound.
import { FIELD, HOTSPOTS, ITEMS, STEP, WALK } from './config.js';
import { BRAM_TALK, EXAMINE, WIN_LINES, openHotspot, useItemOn } from './dialogue.js';

export const EVENT_PICKUP = 1;
export const EVENT_SOLVE = 2;
export const EVENT_WIN = 4;
export const EVENT_TALK = 8;
export const EVENT_FAIL = 16;

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_WIN = 2;

function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

export function createWorld(random) {
  const player = { x: 300, y: FIELD.floorY, facing: 1, walking: false, bob: 0 };
  const state = {
    screen: SCREEN_TITLE,
    player,
    // Puzzle flags: Bram remembers everything, so his talk branches on these.
    flags: { metBram: false, cabinetOpen: false, drawerOpen: false, oiled: false, lit: false },
    inventory: ['key', 'letter'],
    selected: null, // id of the selected inventory item, or null
    // The ship starts far out (distance 3) and closes one step per puzzle solved.
    ship: { distance: 3, x: 0 },
    elapsed: 0,
    actions: 0, // clicks that did something, for the ending stats
    hints: 0, // times Bram was asked for help after the first meeting
    dialogue: [], // queued { who, text } lines waiting to be shown
    dialogueActive: null, // the line currently on screen
    pending: null, // { kind, hotspot } waiting for Wren to arrive
    startedAt: 0,
    wonAt: 0,
  };

  function hasItem(id) { return state.inventory.includes(id); }
  function giveItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
  }
  function removeItem(id) {
    state.inventory = state.inventory.filter((x) => x !== id);
    if (state.selected === id) state.selected = null;
  }
  function say(who, text) {
    state.dialogue.push({ who, text });
  }
  function sayLines(lines) {
    for (const line of lines) state.dialogue.push(line);
  }

  function reset() {
    player.x = 300; player.y = FIELD.floorY; player.facing = 1; player.walking = false; player.bob = 0;
    state.flags = { metBram: false, cabinetOpen: false, drawerOpen: false, oiled: false, lit: false };
    state.inventory = ['key', 'letter'];
    state.selected = null;
    state.ship = { distance: 3, x: 0 };
    state.elapsed = 0; state.actions = 0; state.hints = 0;
    state.dialogue = []; state.dialogueActive = null; state.pending = null;
    state.screen = SCREEN_TITLE; state.startedAt = 0; state.wonAt = 0;
  }

  function startGame() {
    reset();
    state.screen = SCREEN_PLAY;
    state.startedAt = state.elapsed;
    say('Bram', 'Wren! Thank the tide you came. The lamp is dark and the Kestrel is making for the point.');
  }

  function shipAdvance() {
    if (state.ship.distance > 0) state.ship.distance -= 1;
  }

  function winGame() {
    state.screen = SCREEN_WIN;
    state.wonAt = state.elapsed;
    sayLines(WIN_LINES.map((text) => ({ who: '', text })));
    return EVENT_WIN;
  }

  // --- the one place a click turns into a story beat -------------------------
  function arrive(hotspotId) {
    const id = hotspotId;
    state.actions += 1;
    if (state.selected) {
      const itemId = state.selected;
      const result = useItemOn(itemId, id, api);
      state.selected = null;
      sayLines(result.lines.map((text) => ({ who: 'Wren', text })));
      if (result.ok) {
        if (id === 'lens' && itemId === 'flint') return EVENT_SOLVE | winGame();
        shipAdvance();
        return EVENT_SOLVE;
      }
      return EVENT_FAIL;
    }
    if (id === 'bram') {
      const first = !state.flags.metBram;
      state.flags.metBram = true;
      if (!first) state.hints += 1;
      const entry = BRAM_TALK.find((e) => e.when(api));
      sayLines(entry.lines);
      return EVENT_TALK;
    }
    if (id === 'drawer' || id === 'cabinet' || id === 'logbook') {
      const lines = openHotspot(id, api);
      if (lines) {
        sayLines(lines.map((text) => ({ who: 'Wren', text })));
        // A pickup happened only when a "Wren takes …" line was spoken.
        if (lines.some((l) => l.startsWith('Wren takes'))) return EVENT_PICKUP;
        return 0;
      }
    }
    // Default: examine.
    say('Wren', EXAMINE[id](api));
    return 0;
  }

  /** Click the floor: walk there. Click a hotspot: walk to it, then act on arrival. */
  function clickAt(x, y) {
    if (state.screen !== SCREEN_PLAY) return 0;
    if (state.dialogueActive) return 0; // a line on screen eats the click (it advances the line)
    const hotspotId = hotspotAt(x, y);
    if (hotspotId) {
      const spot = HOTSPOTS[hotspotId];
      state.pending = { kind: 'hotspot', hotspot: hotspotId, x: spot.standX };
      player.facing = spot.standX > player.x ? 1 : -1;
      return 0;
    }
    state.pending = { kind: 'walk', x: clamp(x, 60, FIELD.width - 60) };
    player.facing = state.pending.x > player.x ? 1 : -1;
    return 0;
  }

  function hotspotAt(x, y) {
    // Topmost (last drawn) hotspot wins when rects overlap.
    const order = ['bram', 'stove', 'logbook', 'drawer', 'lens', 'cabinet', 'window'];
    for (const id of order) {
      const h = HOTSPOTS[id];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
    }
    return null;
  }

  function step(dt) {
    if (state.screen === SCREEN_PLAY) state.elapsed += dt;
    let events = 0;
    // Walking: move toward the pending target, then act on arrival.
    if (state.pending && state.screen === SCREEN_PLAY) {
      const target = state.pending.x;
      const dx = target - player.x;
      if (Math.abs(dx) <= WALK.arrive) {
        player.x = target;
        player.walking = false;
        const pending = state.pending;
        state.pending = null;
        if (pending.kind === 'hotspot') events |= arrive(pending.hotspot);
      } else {
        const dir = Math.sign(dx);
        player.x += dir * WALK.speed * dt;
        player.facing = dir;
        player.walking = true;
        player.bob += dt * 10;
      }
    } else {
      player.walking = false;
    }
    // The ship drifts nearer as puzzles are solved; its x follows its distance.
    const targetX = 1080 - state.ship.distance * 130;
    state.ship.x += (targetX - state.ship.x) * Math.min(1, dt * 0.5);
    return events;
  }

  // --- scripted play: the screenshot scenes drive the same handlers a click does
  function playScript(actions) {
    for (const action of actions) {
      if (action.walkTo !== undefined) {
        player.x = action.walkTo;
        player.facing = action.face ?? (action.walkTo > player.x ? 1 : -1);
      }
      if (action.talk) {
        const entry = BRAM_TALK.find((e) => e.when(api));
        sayLines(entry.lines);
        state.flags.metBram = true;
      }
      if (action.examine) say('Wren', EXAMINE[action.examine](api));
      if (action.open) {
        const lines = openHotspot(action.open, api);
        if (lines) sayLines(lines.map((text) => ({ who: 'Wren', text })));
      }
      if (action.use) {
        const result = useItemOn(action.use.item, action.use.on, api);
        sayLines(result.lines.map((text) => ({ who: 'Wren', text })));
        if (result.ok) {
          if (action.use.on === 'lens' && action.use.item === 'flint') {
            state.screen = SCREEN_WIN;
            state.wonAt = state.elapsed;
            sayLines(WIN_LINES.map((text) => ({ who: '', text })));
          } else shipAdvance();
        }
      }
      if (action.select) state.selected = action.select;
      if (action.say) say(action.say.who, action.say.text);
    }
    // The ship sits where its distance puts it (the live loop eases it there).
    state.ship.x = 1080 - state.ship.distance * 130;
    // Show the first queued line, as the game would.
    if (state.dialogue.length > 0 && !state.dialogueActive) {
      state.dialogueActive = state.dialogue.shift();
    }
  }

  const api = {
    state, player,
    reset, startGame, clickAt, hotspotAt, step, playScript,
    hasItem, giveItem, removeItem, say, sayLines,
    get flags() { return state.flags; },
    get inventory() { return state.inventory; },
    get ship() { return state.ship; },
    get screen() { return state.screen; },
  };
  return api;
}

export { STEP };
