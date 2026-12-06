// Every tuning number, colour and layout rect in one place. The scene is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size. The lamp room of Gull Rock lighthouse, at dusk.
export const FIELD = { width: 1280, height: 720, floorY: 560 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const WALK = { speed: 250, arrive: 6 };

/** Where Wren stands to use each hotspot (walk target, facing). */
export const HOTSPOTS = {
  lens: { x: 640, y: 300, w: 190, h: 330, standX: 640, standY: 560, label: 'The Great Lens', verb: 'Look' },
  window: { x: 60, y: 90, w: 250, h: 300, standX: 200, standY: 560, label: 'The Sea Window', verb: 'Look' },
  bram: { x: 990, y: 380, w: 130, h: 180, standX: 930, standY: 560, label: 'Old Bram', verb: 'Talk' },
  cabinet: { x: 1120, y: 150, w: 110, h: 190, standX: 1120, standY: 560, label: 'Oil Cabinet', verb: 'Open' },
  drawer: { x: 330, y: 420, w: 130, h: 90, standX: 400, standY: 560, label: 'Desk Drawer', verb: 'Open' },
  logbook: { x: 350, y: 380, w: 90, h: 50, standX: 400, standY: 560, label: 'The Logbook', verb: 'Read' },
  stove: { x: 900, y: 430, w: 120, h: 130, standX: 930, standY: 560, label: 'The Stove', verb: 'Look' },
};
/** Draw order for hotspot glow (back to front). */
export const HOTSPOT_ORDER = ['window', 'cabinet', 'lens', 'drawer', 'logbook', 'stove', 'bram'];

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', short: 'Brass Key', blurb: 'Heavy, warm from your pocket. It opens the oil cabinet.' },
  letter: { id: 'letter', name: 'Harbour Letter', short: 'Letter', blurb: '“Light the lamp before the Kestrel makes the point. — Harbourmaster.”' },
  oil: { id: 'oil', name: 'Oil Can', short: 'Oil Can', blurb: 'Lamp oil, thick and amber. The lens drinks it.' },
  flint: { id: 'flint', name: 'Flint Striker', short: 'Flint', blurb: 'Steel and flint. One good strike and a spark jumps.' },
};

export const PALETTE = {
  skyTop: '#1b2a4a', skyMid: '#3a4a6e', skyLow: '#c97e4e',
  sea: '#22384f', seaLight: '#3d5a74', fog: '#8fa3b8',
  wall: '#4a3428', wallDark: '#3a281e', floor: '#5d4128', floorDark: '#4a331f',
  wood: '#6e4a2c', woodDark: '#54371f', brass: '#d8a94e', brassDark: '#9c742e',
  lensGlass: '#cfe8ef', lensGlow: '#ffd98a', beam: '#ffe9b0',
  wrenCoat: '#a03a2c', wrenScarf: '#d84a35', wrenSkin: '#e8b98d', wrenHair: '#2c2118',
  bramCoat: '#3d4a3a', bramSkin: '#d9a878', bramBeard: '#cfc4b0',
  panel: '#1c1410', panelEdge: '#6e4a2c', text: '#f2e8d5', muted: '#b8a88f',
  dialogueBg: 'rgba(16, 10, 6, 0.92)', hotspotGlow: 'rgba(255, 214, 130, 0.55)',
  inventoryBg: '#241a12', inventoryEdge: '#6e4a2c', slotBg: '#31241a', selected: '#ffd682',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'gull-rock.best-seconds';
