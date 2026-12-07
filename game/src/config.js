// The Last Light of Gull Rock — constants, palette, hotspots, items.
// One lamp room, 1280x720 logical pixels. Everything the other modules
// need to agree on lives here, so a layout change is a one-line edit.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 640;
export const PLAYER_MIN_X = 80;
export const PLAYER_MAX_X = 1210;
export const WALK_SPEED = 620; // pixels per second; Wren never dawdles

// The inventory strip along the bottom: the PACK label takes the first
// 52 px, then one 74 px slot per item. inventorySlotAt and
// drawInventory must use the same numbers, or clicks pick the wrong item.
export const STRIP_Y = 660;
export const STRIP_H = 60;
export const PACK_W = 52;
export const SLOT_W = 74;
export const SLOT_H = 52;
export const SLOT_Y = 664;

export const PALETTE = {
  skyTop: '#241f3d',
  skyMid: '#6e3a5e',
  skyLow: '#e08a3c',
  seaDeep: '#16303f',
  seaLight: '#2e5a6b',
  fog: 'rgba(214, 226, 232, 0.28)',
  wall: '#6b4a2f',
  wallDark: '#54371f',
  floor: '#4a3423',
  floorLine: '#3a2818',
  woodTrim: '#8a6a42',
  brass: '#c9a227',
  brassDark: '#8a6d1a',
  goldGlow: '#ffd76a',
  lensGlass: '#bcd8e6',
  lensAmber: '#e8a33d',
  lensLit: '#fff3b0',
  beam: 'rgba(255, 240, 170, 0.30)',
  ink: '#f4ead8',
  inkDim: '#cbb98f',
  bramCoat: '#5a3d5c',
  bramHair: '#d8d8d8',
  wrenCoat: '#2f7d7a',
  wrenCap: '#274b5c',
  skin: '#f2c9a0',
  paper: '#efe3c2',
};

// Every item the player can carry. Order in the strip is the order they
// are picked up: key, letter, then flint, then oil.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm from your pocket.' },
  letter: { id: 'letter', name: 'Harbour Letter', blurb: 'For the harbormaster, when the ship is safe.' },
  flint: { id: 'flint', name: 'Flint Striker', blurb: 'Steel and flint. One good spark.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil, sloshing, smelling of the sea.' },
};

// Hotspots: rect is the clickable area, approachX is where Wren walks to
// before acting, verb is the cursor label with nothing selected.
export const HOTSPOTS = [
  {
    id: 'window', rect: { x: 96, y: 80, w: 320, h: 250 },
    approachX: 256, verb: 'Look out the Window', label: 'the Window',
  },
  {
    id: 'lens', rect: { x: 560, y: 170, w: 280, h: 300 },
    approachX: 700, verb: 'Examine the Great Lens', label: 'the Great Lens',
  },
  {
    id: 'drawer', rect: { x: 320, y: 440, w: 160, h: 90 },
    approachX: 400, verb: 'Open the Desk Drawer', label: 'the Desk Drawer',
  },
  {
    id: 'logbook', rect: { x: 500, y: 470, w: 90, h: 60 },
    approachX: 545, verb: 'Read the Logbook', label: 'the Logbook',
  },
  {
    id: 'cabinet', rect: { x: 1100, y: 170, w: 140, h: 150 },
    approachX: 1130, verb: 'Open the Oil Cabinet', label: 'the Oil Cabinet',
  },
  {
    id: 'stove', rect: { x: 60, y: 470, w: 130, h: 150 },
    approachX: 125, verb: 'Look at the Stove', label: 'the Stove',
  },
  {
    id: 'bram', rect: { x: 950, y: 460, w: 170, h: 160 },
    approachX: 1035, verb: 'Talk to Old Bram', label: 'Old Bram',
  },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (x >= h.rect.x && x < h.rect.x + h.rect.w && y >= h.rect.y && y < h.rect.y + h.rect.h) return h;
  }
  return null;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) || null;
}

// Inventory slot geometry, shared by drawing and clicking.
export function slotRect(index) {
  return { x: PACK_W + index * SLOT_W, y: SLOT_Y, w: SLOT_W, h: SLOT_H };
}

export function inventorySlotAt(x, y) {
  if (y < STRIP_Y || y >= STRIP_Y + STRIP_H || x < PACK_W) return -1;
  return Math.floor((x - PACK_W) / SLOT_W);
}
