// Every line of talk in The Last Light of Gull Rock.
// Bram remembers what you have done: his hints branch on the flags, so
// he always points at the next step of the puzzle and never repeats a
// solved one. Wrong uses answer with story, never with silence.

export const INTRO_LINES = [
  { who: 'Wren', text: 'The lamp is dark, and the Kestrel is coming through the fog. If she reaches the rocks before the light is up...' },
  { who: 'Old Bram', text: 'Then light it, lad. The drawer, the cabinet, the lens. You know the order. I taught you myself, back when my knees still worked.' },
];

export const DRAWER_LINES = [
  { who: 'Wren', text: 'The flint striker. Still where Bram left it, under the logbook.' },
];

export const CABINET_LINES = [
  { who: 'Wren', text: 'The key turns. Oil can, full to the brim. One step closer to light.' },
];

export const CABINET_LOCKED_LINES = [
  { who: 'Wren', text: 'Locked tight. The brass key in my pocket should fit this.' },
];

export const OILED_LINES = [
  { who: 'Wren', text: 'Oil runs down the glass in slow amber ribbons. Now it only wants a spark.' },
];

export const DRY_FLINT_LINES = [
  { who: 'Wren', text: 'A spark jumps, dies on the dry glass. A spark has nothing to catch. Oil first, then fire.' },
];

export const LIT_LINES = [
  { who: 'Old Bram', text: 'There she burns! Look at her go, lad. The Kestrel will see us from ten miles out.' },
];

export const OIL_ON_BRAM_LINES = [
  { who: 'Old Bram', text: 'Not for me, lad. For the lens. I take my oil in tea, and only on Sundays.' },
];

export const FLINT_ON_BRAM_LINES = [
  { who: 'Old Bram', text: 'Put that away before you set my beard alight. The lens, lad. The lens.' },
];

export const KEY_ON_DRAWER_LINES = [
  { who: 'Wren', text: 'The drawer has no lock. It just sticks in the damp. A good pull does it.' },
];

export const LETTER_LINES = [
  { who: 'Wren', text: 'The letter is for the harbormaster, once the ship is safe. Not for that.' },
];

export const GENERIC_WRONG_LINES = [
  { who: 'Wren', text: 'That does nothing here. The lamp still waits.' },
];

// Bram's hint, branched on what the player has already done. He always
// names the next step, so a stuck player only has to ask him.
export function bramLines(state) {
  const f = state.flags;
  if (!f.metBram) {
    return [
      { who: 'Old Bram', text: 'Wren. Good, you came. The lamp is dark and the Kestrel is out there in the fog, feeling her way toward the rocks.' },
      { who: 'Old Bram', text: 'First the drawer, lad. My flint striker is in it. Then the cabinet — your brass key opens it — and the oil goes on the lens. Flint last, on the oiled glass.' },
    ];
  }
  if (!f.drawerOpen) {
    return [{ who: 'Old Bram', text: 'The drawer, lad. My flint striker sleeps in the desk drawer, under the logbook.' }];
  }
  if (!f.cabinetOpen) {
    return [{ who: 'Old Bram', text: 'The cabinet on the far wall holds the oil. Your brass key fits it. Oil is no good in a can, lad — it belongs on the glass.' }];
  }
  if (!f.oiled) {
    return [{ who: 'Old Bram', text: 'Pour the oil over the lens, slow and steady. Glass drinks it. Then, and only then, the flint.' }];
  }
  if (!f.lit) {
    return [{ who: 'Old Bram', text: 'The lens gleams, oiled and ready. Strike the flint on it now, lad. One good spark and the whole rock wakes up.' }];
  }
  return [{ who: 'Old Bram', text: 'She burns, lad. She burns. The Kestrel is safe, and so is my old heart.' }];
}

// One-line examinations, for hotspots with nothing to open.
export function examineLines(hotspotId, state) {
  const f = state.flags;
  switch (hotspotId) {
    case 'window': {
      if (f.lit) return [{ who: 'Wren', text: 'The Kestrel turns for the harbour, safe in our light. She will tie up by dawn.' }];
      if (state.shipStep >= 2) return [{ who: 'Wren', text: 'The Kestrel is nearly here — I can see her lanterns now, close enough to count. Hurry.' }];
      if (state.shipStep >= 1) return [{ who: 'Wren', text: 'The Kestrel, closing in through the fog. She is nearer than she was. The rocks are nearer too.' }];
      return [{ who: 'Wren', text: 'Fog, grey sea, and far out, a smudge of sail: the mail ship Kestrel, coming in. She needs our light.' }];
    }
    case 'lens': {
      if (f.lit) return [{ who: 'Wren', text: 'The lamp burns bright and steady, throwing its beam across the water. Beautiful. Terrifying, when it was dark.' }];
      if (f.oiled) return [{ who: 'Wren', text: 'The lens gleams, oiled and ready. It wants a spark — the flint, struck right on the glass.' }];
      return [{ who: 'Wren', text: 'The great Fresnel lens, dark glass in brass rings. It needs oil first, then a spark. In that order, or nothing catches.' }];
    }
    case 'drawer': {
      if (f.drawerOpen) return [{ who: 'Wren', text: 'The drawer hangs open, empty now but for a pencil stub and a bent nail.' }];
      return [{ who: 'Wren', text: 'The desk drawer, swollen shut with damp. It gives with a good pull.' }];
    }
    case 'logbook': {
      return [{ who: 'Wren', text: 'The logbook, in Bram’s hand: “Fog at dusk. Kestrel due. Lamp dark. Wren will see to it.” He always believed I would.' }];
    }
    case 'cabinet': {
      if (f.cabinetOpen) return [{ who: 'Wren', text: 'The cabinet stands open, its oil can gone to the lens. A spare wick, a rag, nothing more.' }];
      return [{ who: 'Wren', text: 'The oil cabinet, locked. The brass key in my pocket should fit — Bram had it cut the winter I arrived.' }];
    }
    case 'stove': {
      return [{ who: 'Wren', text: 'The little stove, kettle humming. Bram’s tea, strong enough to strip paint. Later. The lamp first.' }];
    }
    case 'bram': {
      return [{ who: 'Old Bram', text: 'My knees gave out years ago, lad, but my eyes still work. Ask me, if you are stuck.' }];
    }
    default:
      return [{ who: 'Wren', text: 'Nothing more to see there.' }];
  }
}
