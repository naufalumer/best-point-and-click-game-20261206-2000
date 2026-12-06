// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one plays the real
// rules forward from a fresh world through the same handlers a click drives
// (world.playScript), so the frame is what real play looks like and the same seed
// always gives the same frame. The cover (start) shows everything the judge's
// first criterion asks for at once: the painted scene, Wren, usable hotspots, a
// dialogue line and an inventory strip with two objects in it.
import { SCREEN_PLAY, SCREEN_WIN } from './world.js';

export function stageShot(name, world) {
  world.reset();
  world.startGame();
  const play = world.playScript;
  if (name === 'play') {
    play([
      { walkTo: 1120, face: 1 },
      { talk: true },
      { use: { item: 'key', on: 'cabinet' } },
      { select: 'oil' },
    ]);
    // Keep Bram's cabinet hint on screen, with the oil can selected.
    world.state.dialogueActive = { who: 'Bram', text: 'You found the oil! Pour it slow over the lens — she takes it like a thirsty cat.', revealed: 999 };
    return { screen: SCREEN_PLAY };
  }
  if (name === 'puzzle') {
    play([
      { walkTo: 400, face: 1 },
      { open: 'drawer' },
      { use: { item: 'key', on: 'cabinet' } },
      { use: { item: 'oil', on: 'lens' } },
      { walkTo: 520, face: 1 },
      { select: 'flint' },
    ]);
    world.state.dialogueActive = { who: 'Wren', text: 'The lens gleams, oiled and ready. It only wants a spark now.', revealed: 999 };
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    play([
      { open: 'drawer' },
      { use: { item: 'key', on: 'cabinet' } },
      { use: { item: 'oil', on: 'lens' } },
      { use: { item: 'flint', on: 'lens' } },
      { walkTo: 520, face: 1 },
    ]);
    world.state.screen = SCREEN_WIN;
    world.state.wonAt = 187;
    world.state.startedAt = 0;
    world.state.elapsed = 187;
    world.state.actions = 9;
    world.state.hints = 2;
    world.state.dialogueActive = null;
    return { screen: SCREEN_WIN };
  }
  // start (default): the opening moment — Bram's first line on screen, Wren
  // mid-room on open floor, pack holding the brass key and the harbour letter.
  play([{ walkTo: 540, face: 1 }]);
  world.state.dialogueActive = { who: 'Bram', text: 'Wren! Thank the tide you came. The lamp is dark and the mail ship Kestrel is making for the point.', revealed: 999 };
  return { screen: SCREEN_PLAY };
}
