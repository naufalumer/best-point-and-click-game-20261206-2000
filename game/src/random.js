// Seeded random numbers for The Last Light of Gull Rock.
// The game takes a numeric seed from the page query (?seed=1), so a
// staged screenshot and a replayed playthrough draw the same sea, the
// same sparkles, the same fog. Deterministic art, no surprises.

// Mulberry32: small, fast, good enough for waves and twinkles.
export function makeRng(seed) {
  let a = seed >>> 0;
  if (a === 0) a = 0x9e3779b9;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A tiny helper bundle over one rng: ranges, picks and coin flips.
export function rngHelpers(rng) {
  return {
    range(min, max) {
      return min + rng() * (max - min);
    },
    int(min, max) {
      return Math.floor(min + rng() * (max - min + 1));
    },
    pick(list) {
      return list[Math.floor(rng() * list.length)];
    },
    chance(p) {
      return rng() < p;
    },
  };
}
