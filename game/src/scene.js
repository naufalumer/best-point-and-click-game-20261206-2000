// The lamp room, painted fresh every frame from the world's flags: dusk sky and
// sea through the windows, the Kestrel closing on the rocks, the great lens
// (dark, oiled, or burning), the desk, the cabinet, the stove, Bram in his chair
// and Wren. No images, no network: every pixel is drawn here.
import { FIELD, HOTSPOTS, PALETTE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

/** Dusk sky, sea and the ship, clipped to the window glass. */
function drawSeaView(ctx, world, t) {
  const state = world.state;
  const grad = ctx.createLinearGradient(0, 90, 0, 390);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.55, PALETTE.skyMid);
  grad.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(60, 90, 250, 300);
  // Low sun, half-drowned in fog.
  ctx.fillStyle = 'rgba(255, 190, 110, 0.85)';
  ellipse(ctx, 250, 330, 34, 26);
  ctx.fillStyle = 'rgba(255, 190, 110, 0.25)';
  ellipse(ctx, 250, 330, 62, 40);
  // Sea.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(60, 300, 250, 90);
  ctx.strokeStyle = PALETTE.seaLight;
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const y = 312 + i * 16;
    ctx.beginPath();
    for (let x = 60; x <= 310; x += 10) {
      const yy = y + Math.sin((x + t * 40 + i * 37) * 0.05) * 3;
      if (x === 60) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Fog bank.
  ctx.fillStyle = 'rgba(143, 163, 184, 0.35)';
  ctx.fillRect(60, 285, 250, 26);
  // The Kestrel: a dark hull and two masts, closing on the rocks as puzzles solve.
  const sx = 90 + state.ship.x * 0.12;
  const sy = 318;
  ctx.fillStyle = '#10161f';
  ctx.beginPath();
  ctx.moveTo(sx - 42, sy); ctx.lineTo(sx + 42, sy); ctx.lineTo(sx + 30, sy + 12); ctx.lineTo(sx - 30, sy + 12);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(sx - 26, sy - 26, 4, 26);
  ctx.fillRect(sx + 12, sy - 32, 4, 32);
  ctx.fillStyle = 'rgba(255, 220, 140, 0.9)';
  ctx.fillRect(sx - 18, sy - 8, 3, 3);
  ctx.fillRect(sx + 4, sy - 8, 3, 3);
  // Rocks at the window's foot.
  ctx.fillStyle = '#0d1218';
  ctx.beginPath();
  ctx.moveTo(60, 390); ctx.lineTo(110, 352); ctx.lineTo(160, 390);
  ctx.moveTo(210, 390); ctx.lineTo(265, 360); ctx.lineTo(310, 390);
  ctx.closePath(); ctx.fill();
  // Window frames and mullions.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(60, 90, 250, 300);
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(185, 90); ctx.lineTo(185, 390); ctx.moveTo(60, 240); ctx.lineTo(310, 240); ctx.stroke();
  // Arch top.
  ctx.fillStyle = PALETTE.wall;
  ctx.beginPath(); ctx.moveTo(60, 90); ctx.quadraticCurveTo(185, 20, 310, 90); ctx.lineTo(310, 118); ctx.quadraticCurveTo(185, 52, 60, 118); ctx.closePath(); ctx.fill();
}

/** The great Fresnel lens on its brass pedestal: the room's focal point. */
function drawLens(ctx, world, t) {
  const { oiled, lit } = world.state.flags;
  const cx = 640;
  // Pedestal.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 70, 470, 140, 90);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 80, 455, 160, 18);
  ctx.fillRect(cx - 60, 420, 120, 36);
  // Glow behind the glass when lit (or a faint amber sheen when oiled).
  if (lit) {
    const g = ctx.createRadialGradient(cx, 300, 20, cx, 300, 260);
    g.addColorStop(0, 'rgba(255, 220, 140, 0.55)');
    g.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 260, 40, 520, 520);
  } else if (oiled) {
    const g = ctx.createRadialGradient(cx, 300, 20, cx, 300, 150);
    g.addColorStop(0, 'rgba(255, 200, 120, 0.22)');
    g.addColorStop(1, 'rgba(255, 200, 120, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 150, 150, 300, 300);
  }
  // Glass: stacked lens rings. Oiled glass turns visibly amber — rings, bars and
  // drips all change colour, so the state reads even in a small screenshot.
  const glass = lit ? '#fff3c4' : oiled ? '#f7d774' : PALETTE.lensGlass;
  ctx.fillStyle = glass;
  ellipse(ctx, cx, 300, 95, 130);
  if (oiled && !lit) {
    ctx.fillStyle = 'rgba(216, 169, 78, 0.3)';
    ellipse(ctx, cx, 300, 95, 130);
    // Amber drips running down the glass.
    ctx.strokeStyle = 'rgba(180, 130, 30, 0.8)';
    ctx.lineWidth = 4;
    for (const [dx, len] of [[-40, 46], [10, 62], [48, 38]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, 200);
      ctx.lineTo(cx + dx, 200 + len);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = lit ? '#ffe9b0' : oiled ? '#a87c1f' : '#8fb8c4';
  ctx.lineWidth = 3;
  for (let r = 0; r < 5; r += 1) {
    ellipse(ctx, cx, 300, 78 - r * 14, 112 - r * 20);
    ctx.stroke();
  }
  // Prism bars.
  ctx.strokeStyle = oiled && !lit ? 'rgba(160, 120, 40, 0.7)' : 'rgba(90, 120, 130, 0.7)';
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx - 88, 300 + i * 34);
    ctx.lineTo(cx + 88, 300 + i * 34);
    ctx.stroke();
  }
  // Brass cage.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 8;
  ellipse(ctx, cx, 300, 98, 133);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, 162); ctx.lineTo(cx, 438); ctx.stroke();
  // Rotating beam when lit: a slow sweep across the room and out the window.
  if (lit) {
    const a = -0.5 + 0.35 * Math.sin(t * 0.4);
    ctx.save();
    ctx.translate(cx, 300);
    ctx.rotate(a);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255, 233, 176, 0.75)');
    beam.addColorStop(1, 'rgba(255, 233, 176, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(-560, -90); ctx.lineTo(-560, 90); ctx.lineTo(0, 14);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // A small brass plaque under the lens.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 46, 478, 92, 20);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULL ROCK · 1889', cx, 492);
  ctx.textAlign = 'left';
}

function drawDesk(ctx, world) {
  const { drawerOpen } = world.state.flags;
  // Desk body and top.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(320, 430, 170, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(330, 444, 12, 116);
  ctx.fillRect(468, 444, 12, 116);
  ctx.fillRect(330, 500, 150, 10);
  // Drawer front (slides open when opened).
  ctx.fillStyle = drawerOpen ? '#7d5533' : PALETTE.wood;
  const dx = drawerOpen ? 14 : 0;
  ctx.fillRect(340 + dx, 452, 130, 40);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(340 + dx, 452, 130, 40);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(405 + dx, 472, 5, 0, Math.PI * 2); ctx.fill();
  // Logbook, open on the desk.
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(395, 424);
  ctx.rotate(-0.06);
  ctx.fillRect(-32, -14, 64, 28);
  ctx.strokeStyle = '#8a7a5c';
  ctx.lineWidth = 1;
  ctx.strokeRect(-32, -14, 64, 28);
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(60, 50, 30, 0.8)';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.moveTo(-28, -8 + i * 7); ctx.lineTo(-4, -8 + i * 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -8 + i * 7); ctx.lineTo(28, -8 + i * 7); ctx.stroke();
  }
  ctx.restore();
  // Ink pot and quill.
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(452, 420, 12, 12);
  ctx.strokeStyle = '#d8cdb2';
  ctx.beginPath(); ctx.moveTo(458, 420); ctx.quadraticCurveTo(470, 404, 478, 398); ctx.stroke();
}

function drawCabinet(ctx, world) {
  const { cabinetOpen } = world.state.flags;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1112, 140, 126, 210);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(1120, 148, 110, 194);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(1120, 148, 110, 194);
  if (cabinetOpen) {
    ctx.fillStyle = '#2a1c12';
    ctx.fillRect(1124, 152, 102, 186);
    ctx.fillStyle = PALETTE.brass;
    ctx.font = '11px Georgia, serif';
    ctx.fillText('OIL', 1160, 250);
  } else {
    ctx.beginPath(); ctx.moveTo(1175, 148); ctx.lineTo(1175, 342); ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(1170, 250, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = '11px Georgia, serif';
    ctx.fillText('OIL', 1150, 180);
  }
}

function drawStoveAndBram(ctx, world, t) {
  // Stove.
  ctx.fillStyle = '#23201e';
  roundRect(ctx, 862, 440, 96, 120, 8);
  ctx.fill();
  ctx.fillStyle = '#3a3430';
  ctx.fillRect(872, 452, 76, 8);
  // Fire glow in the stove door, and the warm wash it throws on Bram.
  const flicker = 0.6 + 0.4 * Math.sin(t * 7) * Math.sin(t * 3.1);
  const warm = ctx.createRadialGradient(910, 515, 8, 910, 515, 150);
  warm.addColorStop(0, `rgba(255, 150, 50, ${0.22 * flicker + 0.08})`);
  warm.addColorStop(1, 'rgba(255, 150, 50, 0)');
  ctx.fillStyle = warm;
  ctx.fillRect(760, 365, 300, 195);
  ctx.fillStyle = `rgba(255, ${150 + Math.floor(40 * flicker)}, 40, ${0.8 * flicker + 0.2})`;
  ctx.fillRect(886, 496, 48, 40);
  ctx.strokeStyle = '#151210';
  ctx.lineWidth = 4;
  ctx.strokeRect(886, 496, 48, 40);
  // Kettle.
  ctx.fillStyle = '#3d3a38';
  ellipse(ctx, 910, 436, 26, 12);
  ctx.fillRect(888, 424, 44, 14);
  // Bram in his armchair, by the stove.
  ctx.fillStyle = '#4a2c1c';
  roundRect(ctx, 968, 430, 150, 130, 18);
  ctx.fill();
  ctx.fillStyle = '#5d3a24';
  roundRect(ctx, 968, 430, 150, 40, 18);
  ctx.fill();
  // Bram: seated, white beard, flat cap, blanket over his knees. He reads by
  // silhouette: pale beard and face against his dark coat and the dark chair.
  ctx.fillStyle = PALETTE.bramCoat;
  ellipse(ctx, 1043, 500, 42, 48);
  ctx.fillStyle = '#e8dcc0'; // cream shirt front, so his torso reads
  ellipse(ctx, 1043, 496, 22, 30);
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath(); ctx.moveTo(1021, 470); ctx.lineTo(1043, 528); ctx.lineTo(1065, 470); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ecd0a8';
  ellipse(ctx, 1043, 440, 26, 28);
  ctx.fillStyle = '#f2ead8';
  ellipse(ctx, 1043, 460, 21, 17);
  ctx.fillStyle = '#5a4632';
  ctx.beginPath(); ctx.ellipse(1043, 424, 28, 10, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(1015, 420, 56, 8);
  // Eyes that follow Wren a little.
  const look = Math.max(-3, Math.min(3, (world.player.x - 1043) * 0.01));
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(1035 + look, 438, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1051 + look, 438, 2.5, 0, Math.PI * 2); ctx.fill();
  // Blanket.
  ctx.fillStyle = '#6e3a2c';
  ctx.beginPath();
  ctx.moveTo(1000, 520); ctx.quadraticCurveTo(1043, 505, 1086, 520);
  ctx.lineTo(1086, 556); ctx.lineTo(1000, 556); ctx.closePath(); ctx.fill();
}

/** Wren, the keeper's apprentice: red scarf, dark coat, flat cap. */
function drawWren(ctx, player) {
  const x = player.x;
  const y = player.y;
  const bob = player.walking ? Math.abs(Math.sin(player.bob)) * 4 : 0;
  const f = player.facing;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(f, 1);
  // Legs (walk cycle): thick and dark brown, so they read against the floor.
  const swing = player.walking ? Math.sin(player.bob) * 10 : 0;
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(-6 + swing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(6 - swing, 0); ctx.stroke();
  // Coat.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-16, -108); ctx.lineTo(16, -108); ctx.lineTo(20, -56); ctx.lineTo(-20, -56);
  ctx.closePath(); ctx.fill();
  // Scarf, fluttering.
  ctx.fillStyle = PALETTE.wrenScarf;
  ctx.fillRect(-14, -112, 28, 10);
  ctx.beginPath();
  ctx.moveTo(10, -106); ctx.quadraticCurveTo(30, -100 + Math.sin(player.bob * 0.7) * 3, 34, -108);
  ctx.lineTo(30, -98); ctx.quadraticCurveTo(16, -96, 10, -100);
  ctx.closePath(); ctx.fill();
  // Head and cap.
  ctx.fillStyle = PALETTE.wrenSkin;
  ellipse(ctx, 0, -126, 15, 16);
  ctx.fillStyle = PALETTE.wrenHair;
  ctx.beginPath(); ctx.ellipse(0, -138, 16, 8, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#8a6a3a'; // tan cap, so Wren's head reads against the dark wall
  ctx.beginPath(); ctx.ellipse(0, -140, 17, 7, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(-17, -142, 34, 5);
  // Eye.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(6, -126, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** The whole room. `t` is seconds, for the sea, the fire and the beam. */
export function drawScene(ctx, world, t) {
  const { lit } = world.state.flags;
  // Wall.
  const wall = ctx.createLinearGradient(0, 0, 0, FIELD.floorY);
  wall.addColorStop(0, PALETTE.wall);
  wall.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.floorY);
  // Wall planks.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 2;
  for (let y = 60; y < FIELD.floorY; y += 70) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
  }
  // Warm lamplight washes the wall when the lamp burns.
  if (lit) {
    const g = ctx.createRadialGradient(640, 300, 40, 640, 300, 700);
    g.addColorStop(0, 'rgba(255, 214, 130, 0.28)');
    g.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.floorY);
  }
  drawSeaView(ctx, world, t);
  drawLens(ctx, world, t);
  drawDesk(ctx, world);
  drawCabinet(ctx, world);
  drawStoveAndBram(ctx, world, t);
  // Floor.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, FIELD.floorY, FIELD.width, FIELD.height - FIELD.floorY);
  ctx.strokeStyle = PALETTE.floorDark;
  ctx.lineWidth = 2;
  for (let x = 0; x < FIELD.width; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, FIELD.floorY); ctx.lineTo(x - 30, FIELD.height); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(FIELD.width, 640); ctx.stroke();
  drawWren(ctx, world.player);
}
