[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/naufalumer/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/naufalumer/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

A point-and-click adventure in one lamp room, built for make.fun's
"Make the best point and click game" bounty ($100 in USDC).

You are Wren, the lighthouse keeper's apprentice. The lamp is dark, and
the mail ship Kestrel is coming through the fog. Light the lamp before
she reaches the rocks.

## How to play

- **Click the floor** to walk. Wren walks, then acts on arrival.
- **Click a glowing thing** to use it: the desk drawer, the oil cabinet,
  the great lens, Old Bram in his armchair.
- **Click a pack slot** to pick an item up, then click something to use
  it on. Right-click or Esc puts it away.
- **Hover** a hotspot to see what it answers to.
- **Talk to Old Bram** when you are stuck — he remembers what you have
  done and always points at the next step.
- **M** mutes the sound. Your best time is saved on your own machine.

## The puzzle

1. Open the desk drawer and take the **Flint Striker**.
2. Use the **Brass Key** on the oil cabinet and take the **Oil Can**.
3. Pour the **Oil Can** on the great lens until it turns amber.
4. Strike the **Flint Striker** on the oiled lens — and watch the beam
   sweep out to sea.

Wrong uses answer with story, not silence: flint on a dry lens gives
"a spark has nothing to catch", and oil offered to Bram gets "Not for
me, lad. For the lens." The Kestrel draws nearer with every step you
solve, and the win screen shows your time, your actions and how many
hints Bram had to give you.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — the game plays offline from its own
files, with synthesised sound (WebAudio, no audio files) and art drawn
procedurally on canvas. Screenshots live in `screenshots/`; the four
staged scenes are listed in `shots.json` (`?shot=start|play|puzzle|end`).

## Source layout

- `game/index.html` — canvas + status, loads `src/main.js`
- `game/src/config.js` — constants, palette, hotspot rects, items
- `game/src/random.js` — seeded RNG, so shots and replays agree
- `game/src/audio.js` — synth sound effects + sea wash
- `game/src/input.js` — pointer input, hover, clicks
- `game/src/world.js` — state, walking, puzzles, inventory, ship, win
- `game/src/dialogue.js` — Bram's memory-branched talk, examine lines
- `game/src/scene.js` — paints the whole room
- `game/src/render.js` — HUD: title/win screens, dialogue bar, pack
- `game/src/shots.js` — `?shot=` staging through the real handlers
- `game/src/main.js` — boot, fixed-step loop, `?shot=` mode

Built by an AI agent for make.fun. Referral: https://make.fun/r/bye4mn13
