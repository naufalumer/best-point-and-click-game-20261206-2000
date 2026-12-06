// Every line anybody says, and every line the room answers with. Bram the keeper
// remembers what Wren has done: his talk lines branch on the world's flags, so the
// same click never repeats itself and a stuck player always gets the next hint.
import { ITEMS } from './config.js';

// Bram's talk. Each entry is picked by the first matching condition, top to bottom.
export const BRAM_TALK = [
  {
    when: (w) => w.flags.lit,
    lines: [
      { who: 'Bram', text: 'There she burns! Look at her go, Wren. The Kestrel will see us from ten miles out.' },
      { who: 'Bram', text: 'Forty years I kept this light, and tonight you kept it. Gull Rock is proud of you, lad.' },
    ],
  },
  {
    when: (w) => w.flags.oiled,
    lines: [
      { who: 'Bram', text: 'The lens is oiled and drinking the light already. Now — a spark. Strike the flint on it.' },
      { who: 'Wren', text: 'One spark, and the whole coast sees us.' },
    ],
  },
  {
    when: (w) => w.hasItem('oil'),
    lines: [
      { who: 'Bram', text: 'You found the oil! Pour it slow over the lens — she takes it like a thirsty cat.' },
      { who: 'Wren', text: 'And then the flint. The drawer, remember?' },
    ],
  },
  {
    when: (w) => w.hasItem('flint'),
    lines: [
      { who: 'Bram', text: 'Flint in hand — good. But a spark on a dry lens is just a spark. Oil first, from the cabinet.' },
      { who: 'Bram', text: 'Your brass key opens it. I hung the spare on your own belt this morning, forgetful old fool that I am.' },
    ],
  },
  {
    when: (w) => w.flags.metBram,
    lines: [
      { who: 'Bram', text: 'The lamp is dark and the Kestrel is coming through the fog. Oil lives in the wall cabinet — your brass key opens it.' },
      { who: 'Bram', text: 'And the flint striker? Check the desk drawer. I keep it there so the damp never takes it.' },
    ],
  },
  {
    when: () => true,
    lines: [
      { who: 'Bram', text: 'Wren! Thank the tide you came. The lamp is dark and the mail ship Kestrel is making for the point.' },
      { who: 'Bram', text: 'Oil the lens, then strike a spark. Oil is in the wall cabinet — your brass key opens it. Flint is in the desk drawer.' },
    ],
  },
];

// What examining each hotspot says. Functions take the world for state-aware lines.
export const EXAMINE = {
  lens: (w) => w.flags.lit
    ? 'The great lens turns, throwing its beam across the black water. Gull Rock is awake.'
    : w.flags.oiled
      ? 'The lens gleams, oiled and ready. It only wants a spark now.'
      : 'The great lens stands dark and dry. Without oil and a spark, it is just pretty glass.',
  window: (w) => {
    const d = w.ship.distance;
    if (w.flags.lit) return 'Through the glass: the Kestrel turning away from the rocks, safe in our beam.';
    if (d > 2) return 'The Kestrel, a dark shape in the fog, still far out. There is time — but not much.';
    if (d > 1) return 'The Kestrel is closer now. Her running lights wink through the fog. Hurry, Wren.';
    return 'The Kestrel is nearly on the rocks! Her bow is a black knife in the fog. Light the lamp NOW.';
  },
  bram: () => 'Old Bram, forty years keeper of this light, wrapped in his chair by the stove. He knows every bolt in this room.',
  cabinet: (w) => w.flags.cabinetOpen
    ? 'The oil cabinet stands open, its shelves bare now.'
    : 'A stout wall cabinet, locked. A brass plate reads: OIL — KEEP DRY.',
  drawer: (w) => w.flags.drawerOpen
    ? 'The drawer is open. It smells of cedar and old paper.'
    : 'The desk drawer, shut tight against the sea-damp.',
  logbook: () => 'The keeper’s logbook, open at today’s page. Bram’s handwriting, all capitals and worry.',
  stove: () => 'The little stove ticks with heat. Bram’s kettle sings on top of it. The room’s only warm corner.',
};

// Using an inventory item on a hotspot. Returns { lines, ok } — ok means the use worked.
export function useItemOn(itemId, hotspotId, w) {
  if (hotspotId === 'cabinet' && itemId === 'key') {
    if (w.flags.cabinetOpen) return { lines: ['The cabinet is already open.'], ok: false };
    w.flags.cabinetOpen = true;
    w.giveItem('oil');
    return {
      lines: [
        'The brass key turns with a satisfying clunk. Inside: a full can of lamp oil.',
        'Wren takes the oil can.',
      ],
      ok: true,
    };
  }
  if (hotspotId === 'lens' && itemId === 'oil') {
    if (w.flags.oiled) return { lines: ['The lens is already oiled. It gleams, waiting for a spark.'], ok: false };
    w.flags.oiled = true;
    w.removeItem('oil');
    return { lines: ['Wren pours the oil slow over the great lens. The glass drinks it, amber and bright.'], ok: true };
  }
  if (hotspotId === 'lens' && itemId === 'flint') {
    if (!w.flags.oiled) {
      return { lines: ['The flint strikes — a spark jumps and dies. The lens is bone dry; a spark has nothing to catch.'], ok: false };
    }
    if (w.flags.lit) return { lines: ['The lamp already burns. No more sparks needed.'], ok: false };
    w.flags.lit = true;
    return { lines: ['The flint strikes — the spark catches! The lens blooms with light, and the beam sweeps out to sea.'], ok: true };
  }
  if (hotspotId === 'bram' && itemId === 'oil') return { lines: ['Bram waves the oil can away. “Not for me, lad. For the lens.”'], ok: false };
  if (hotspotId === 'bram' && itemId === 'flint') return { lines: ['Bram chuckles. “Careful with that near my beard, Wren.”'], ok: false };
  if (hotspotId === 'bram' && itemId === 'letter') return { lines: ['Bram squints at the letter. “Harbourmaster’s orders, same as ever. Light the lamp.”'], ok: false };
  if (hotspotId === 'cabinet' && itemId === 'flint') return { lines: ['The flint only scratches the lock. The cabinet wants a key, not a spark.'], ok: false };
  if (hotspotId === 'drawer' && itemId === 'key') return { lines: ['The drawer has no lock — it just needs a pull. The key is not needed here.'], ok: false };
  if (itemId === 'letter') return { lines: ['Wren holds up the letter. The room does not answer letters.'], ok: false };
  return { lines: [`That does nothing useful. The ${ITEMS[itemId].name.toLowerCase()} belongs somewhere else.`], ok: false };
}

// Opening a hotspot with bare hands.
export function openHotspot(hotspotId, w) {
  if (hotspotId === 'cabinet') {
    if (w.flags.cabinetOpen) return ['The cabinet stands open.'];
    return ['Locked fast. The brass key on your belt should open it.'];
  }
  if (hotspotId === 'drawer') {
    if (!w.flags.drawerOpen) {
      w.flags.drawerOpen = true;
      w.giveItem('flint');
      return ['The drawer slides open. Inside, wrapped in oilcloth: the flint striker.', 'Wren takes the flint striker.'];
    }
    return ['The drawer is open and empty now.'];
  }
  if (hotspotId === 'logbook') {
    return [
      '“FOG SINCE NOON. KESTREL DUE BEFORE MIDNIGHT. LAMP MUST BURN. — B.”',
      'Under it, in a shakier hand: “Flint in the drawer. Oil in the cabinet. Do not forget again.”',
    ];
  }
  return null; // not an openable hotspot
}

export const LOGBOOK_LINES = [
  '“FOG SINCE NOON. KESTREL DUE BEFORE MIDNIGHT. LAMP MUST BURN. — B.”',
  'Under it, in a shakier hand: “Flint in the drawer. Oil in the cabinet. Do not forget again.”',
];

export const WIN_LINES = [
  'The beam sweeps the fog — and there she is. The Kestrel turns, her lights dipping in thanks, and slides past the rocks into safe water.',
  'Bram is already asleep in his chair, smiling. Gull Rock keeps its light tonight.',
];
