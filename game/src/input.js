// Pointer input: mouse position in the game's 1280x720 logical space, hovered
// hotspot, clicks, and the inventory strip. The game is mouse-first (keyboard:
// Esc deselects, M mutes, Space/click advances dialogue or starts the game).
import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;
export const ACTION_DESELECT = 4;

export function createInput(canvas, world) {
  let mouse = { x: -1, y: -1, inside: false };
  let clicked = null; // { x, y } in logical space, consumed by takeClick
  let actions = 0;
  let inventoryClick = null; // item id clicked in the strip, consumed by takeInventoryClick

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    mouse = { x: p.x, y: p.y, inside: true };
  });
  canvas.addEventListener('pointerleave', () => { mouse.inside = false; });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const p = toLogical(event);
    if (event.button === 2) { actions |= ACTION_DESELECT; return; }
    clicked = p;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') actions |= ACTION_CONFIRM;
    if (event.code === 'KeyM') actions |= ACTION_MUTE;
    if (event.code === 'Escape') actions |= ACTION_DESELECT;
  });

  // The inventory strip lives in the renderer; it reports clicks through this hook.
  function reportInventoryClick(itemId) { inventoryClick = itemId; }

  return {
    mouse() { return mouse; },
    hoveredHotspot() {
      if (!mouse.inside) return null;
      return world.hotspotAt(mouse.x, mouse.y);
    },
    takeClick() { const c = clicked; clicked = null; return c; },
    takeInventoryClick() { const c = inventoryClick; inventoryClick = null; return c; },
    takeActions() { const a = actions; actions = 0; return a; },
    reportInventoryClick,
  };
}
