// The HUD of The Last Light of Gull Rock: top bar, title and win
// screens, the dialogue bar with its typewriter, the inventory strip
// and the cursor label. The inventory strip is drawn from the same slot
// geometry the clicks use, so what you see is what you can click.

import {
  VIEW_W, VIEW_H, PALETTE, STRIP_Y, STRIP_H, PACK_W, SLOT_W,
  slotRect, ITEMS,
} from './config.js';

function fmtTime(ms) {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function shipLabel(state) {
  if (state.flags.lit) return 'SAFE';
  return ['far out', 'closing in', 'nearly here!'][Math.min(state.shipStep, 2)];
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.fillStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(9, 7);
    ctx.moveTo(13, 0);
    ctx.lineTo(13, 5);
    ctx.stroke();
  } else if (id === 'letter') {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(-13, -9, 26, 18);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-13, -9, 26, 18);
    ctx.beginPath();
    ctx.moveTo(-13, -9);
    ctx.lineTo(0, 2);
    ctx.lineTo(13, -9);
    ctx.stroke();
  } else if (id === 'flint') {
    ctx.fillStyle = '#6a6f75';
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.lineTo(10, -8);
    ctx.lineTo(14, -2);
    ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a3f45';
    ctx.beginPath();
    ctx.moveTo(-12, 10);
    ctx.lineTo(-2, 2);
    ctx.lineTo(2, 8);
    ctx.lineTo(-8, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.goldGlow;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('*', 10, -6);
  } else if (id === 'oil') {
    ctx.fillStyle = '#7a5a1a';
    ctx.fillRect(-11, -6, 20, 18);
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.moveTo(9, -6);
    ctx.lineTo(16, -12);
    ctx.lineTo(16, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-11, -8, 6, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTopBar(ctx, world) {
  const s = world.state;
  ctx.fillStyle = '#14101f';
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = PALETTE.goldGlow;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE LAST LIGHT OF GULL ROCK', 24, 29);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`KESTREL: ${shipLabel(s)}`, 640, 29);
  ctx.textAlign = 'right';
  const elapsed = s.screen === 1 ? Date.now() - s.startTime : s.winMs;
  ctx.fillText(`TIME ${fmtTime(elapsed)}`, 1256, 29);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 54, VIEW_W, 2);
}

function drawInventory(ctx, world) {
  const s = world.state;
  ctx.fillStyle = '#14101f';
  ctx.fillRect(0, STRIP_Y, VIEW_W, STRIP_H);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, STRIP_Y, VIEW_W, 2);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PACK', PACK_W / 2, STRIP_Y + STRIP_H / 2);
  s.inventory.forEach((id, i) => {
    const r = slotRect(i);
    const selected = s.selected === id;
    ctx.fillStyle = selected ? '#3a2c12' : '#241c2e';
    ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
    ctx.strokeStyle = selected ? PALETTE.goldGlow : '#4a3a5a';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
    drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 20);
    ctx.fillStyle = selected ? PALETTE.goldGlow : PALETTE.inkDim;
    ctx.font = '10px Verdana, sans-serif';
    ctx.fillText(ITEMS[id].name, r.x + r.w / 2, r.y + 42);
  });
  // Hint line on the right of the strip.
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '12px Verdana, sans-serif';
  ctx.textAlign = 'right';
  const hint = s.screen === 2
    ? 'The lamp burns and the Kestrel is safe.'
    : s.selected
      ? `Carrying ${ITEMS[s.selected].name} — click something to use it, right-click to put it away.`
      : 'Click the floor to walk. Click a glowing thing to use it. Talk to Bram when you are stuck.';
  ctx.fillText(hint, VIEW_W - 16, STRIP_Y + STRIP_H / 2);
}

function drawDialogueBar(ctx, world) {
  const s = world.state;
  const line = s.currentLine;
  if (!line) return;
  const shown = line.text.slice(0, Math.floor(s.typedChars));
  ctx.fillStyle = 'rgba(16, 12, 26, 0.92)';
  ctx.fillRect(140, 556, 1000, 92);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(140, 556, 1000, 92);
  ctx.fillStyle = PALETTE.goldGlow;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(line.who, 160, 568);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, shown, 160, 592, 960, 22);
  // Click-to-continue mark, once the line is fully typed.
  if (s.typedChars >= line.text.length) {
    ctx.fillStyle = PALETTE.goldGlow;
    ctx.font = '13px Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue', 1120, 628);
  }
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawTitleScreen(ctx, world) {
  ctx.fillStyle = 'rgba(10, 8, 20, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.goldGlow;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE LAST LIGHT', 640, 250);
  ctx.fillText('OF GULL ROCK', 640, 312);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('A point-and-click adventure in one lamp room.', 640, 380);
  ctx.fillText('The lamp is dark. The mail ship Kestrel is coming through the fog.', 640, 412);
  ctx.fillText('Light the lamp before she reaches the rocks.', 640, 444);
  ctx.fillStyle = PALETTE.goldGlow;
  ctx.font = 'bold 22px Georgia, serif';
  const pulse = 0.7 + 0.3 * Math.sin(world.state.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('— click to begin —', 640, 520);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '14px Verdana, sans-serif';
  ctx.fillText('Click to walk and use. M mutes. Right-click or Esc puts an item away.', 640, 580);
  if (world.bestMs !== null) {
    ctx.fillText(`Best time: ${fmtTime(world.bestMs)}`, 640, 606);
  }
}

function drawWinScreen(ctx, world) {
  const s = world.state;
  ctx.fillStyle = 'rgba(10, 8, 20, 0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.goldGlow;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE KESTREL IS SAFE', 640, 240);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '21px Georgia, serif';
  ctx.fillText('“There she burns! Look at her go, lad.” — Old Bram', 640, 310);
  ctx.font = '19px Georgia, serif';
  ctx.fillText(`Time ${fmtTime(s.winMs)}   ·   Actions ${s.actions}   ·   Hints from Bram ${s.hintsUsed}`, 640, 380);
  if (world.bestMs !== null) {
    ctx.fillText(`Best time: ${fmtTime(world.bestMs)}`, 640, 414);
  }
  ctx.fillStyle = PALETTE.goldGlow;
  ctx.font = 'bold 22px Georgia, serif';
  const pulse = 0.7 + 0.3 * Math.sin(s.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('— click to play again —', 640, 500);
  ctx.globalAlpha = 1;
}

function drawCursorLabel(ctx, world) {
  const s = world.state;
  if (s.screen !== 1 || s.currentLine || !world.hover.label) return;
  const x = Math.min(world.hover.x + 16, VIEW_W - 260);
  const y = Math.max(world.hover.y - 14, 70);
  ctx.font = 'bold 14px Verdana, sans-serif';
  const w = ctx.measureText(world.hover.label).width + 16;
  ctx.fillStyle = 'rgba(16, 12, 26, 0.9)';
  ctx.fillRect(x, y - 12, w, 22);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y - 12, w, 22);
  ctx.fillStyle = PALETTE.goldGlow;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(world.hover.label, x + 8, y);
}

export function drawHud(ctx, world) {
  const s = world.state;
  drawTopBar(ctx, world);
  if (s.screen === 1) {
    drawInventory(ctx, world);
    drawDialogueBar(ctx, world);
    drawCursorLabel(ctx, world);
  } else if (s.screen === 0) {
    drawTitleScreen(ctx, world);
  } else if (s.screen === 2) {
    drawInventory(ctx, world);
    drawWinScreen(ctx, world);
  }
}
