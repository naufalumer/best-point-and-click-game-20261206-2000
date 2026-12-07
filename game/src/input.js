// Pointer and keyboard input for The Last Light of Gull Rock.
// The canvas is drawn at 1280x720 and scaled to fit the window, so every
// pointer event is mapped back into logical pixels before the world sees
// it. Hover tracks the hotspot under the cursor for the gold glow and
// the cursor label; right-click and Esc put the selected item away.

import { VIEW_W, VIEW_H, STRIP_Y, STRIP_H, hotspotAt, inventorySlotAt } from './config.js';
import { ITEMS } from './config.js';

export function attachInput(canvas, world) {
  function toLogical(ev) {
    const r = canvas.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * VIEW_W;
    const y = ((ev.clientY - r.top) / r.height) * VIEW_H;
    return { x, y };
  }

  function cursorLabel() {
    const s = world.state;
    const h = world.hover.hotspot;
    if (s.screen !== 1) return '';
    if (!h) return '';
    if (s.selected) {
      const item = ITEMS[s.selected];
      return `Use ${item.name} on ${h.label}`;
    }
    return h.verb;
  }

  function refreshHover(ev) {
    const { x, y } = toLogical(ev);
    world.hover.x = x;
    world.hover.y = y;
    const s = world.state;
    if (s.screen !== 1 || s.currentLine) {
      world.hover.hotspot = null;
      world.hover.label = '';
      return;
    }
    if (y >= STRIP_Y && y < STRIP_Y + STRIP_H) {
      const slot = inventorySlotAt(x, y);
      if (slot >= 0 && slot < s.inventory.length) {
        world.hover.hotspot = null;
        world.hover.label = ITEMS[s.inventory[slot]].name;
        return;
      }
    }
    world.hover.hotspot = hotspotAt(x, y);
    world.hover.label = cursorLabel();
  }

  canvas.addEventListener('pointermove', refreshHover);

  canvas.addEventListener('pointerdown', (ev) => {
    if (ev.button === 2) {
      world.state.selected = null;
      return;
    }
    if (ev.button !== 0) return;
    const { x, y } = toLogical(ev);
    world.handleClick(x, y);
  });

  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (world.state.currentLine) world.advanceDialogue();
      else world.state.selected = null;
    } else if (ev.key === 'm' || ev.key === 'M') {
      world.sfx.toggleMute();
    }
  });

  // The render loop reads the label each frame; keep it fresh even when
  // the pointer sits still and the world changes under it.
  world.refreshHoverLabel = () => {
    world.hover.label = cursorLabel();
  };
}
