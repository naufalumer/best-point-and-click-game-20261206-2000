// Staged screenshot scenes for The Last Light of Gull Rock.
// Each scene drives the same world handlers a click drives —
// playScript opens the drawer, the cabinet, oils the lens — and then
// pins one legible dialogue line, so the frame is a real moment of
// play, not a mock-up. main.js calls stageShot once, then raises
// window.__shotReady when the frame has settled.

export function stageShot(world, name) {
  world.playScript(name);
}

// The four scenes, in the order shots.json names them.
export const SHOT_NAMES = ['start', 'play', 'puzzle', 'end'];
