// The painted room of The Last Light of Gull Rock.
// All art is procedural canvas: dusk sea and the Kestrel through the
// window, the great Fresnel lens at the centre, desk and drawer, oil
// cabinet, stove, Old Bram in his armchair, and Wren walking the floor.
// The ship draws nearer with every puzzle solved; the lens turns amber
// when oiled and throws a sweeping beam once it is lit.

import { VIEW_W, VIEW_H, PALETTE, FLOOR_Y } from './config.js';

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

function drawSkyAndSea(ctx, world, t) {
  const s = world.state;
  // Dusk sky inside the window frame.
  const sky = ctx.createLinearGradient(0, 94, 0, 316);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(110, 94, 292, 222);
  // Low sun, half-drowned in fog.
  const sunY = 252 + Math.sin(t * 0.2) * 2;
  const sun = ctx.createRadialGradient(330, sunY, 4, 330, sunY, 60);
  sun.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  sun.addColorStop(1, 'rgba(255, 214, 130, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(250, 180, 160, 140);
  ctx.fillStyle = '#ffd682';
  ellipse(ctx, 330, sunY, 16, 16);
  ctx.fill();
  // Sea.
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.fillRect(110, 236, 292, 80);
  ctx.strokeStyle = PALETTE.seaLight;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const wy = 248 + i * 16;
    ctx.beginPath();
    for (let x = 110; x <= 402; x += 8) {
      const yy = wy + Math.sin(x * 0.05 + t * 1.2 + i * 2.1) * 2.5;
      if (x === 110) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Fog bands drifting over the water.
  ctx.fillStyle = PALETTE.fog;
  for (let i = 0; i < 3; i += 1) {
    const fx = 110 + ((t * 12 + i * 130) % 340) - 40;
    roundRect(ctx, fx, 250 + i * 18, 120, 12, 6);
    ctx.fill();
  }
  drawShip(ctx, world, t);
}

function drawShip(ctx, world, t) {
  const s = world.state;
  const step = s.flags.lit ? 3 : s.shipStep;
  const spots = [
    { x: 185, y: 262, k: 0.55 },
    { x: 235, y: 268, k: 0.72 },
    { x: 300, y: 276, k: 0.92 },
    { x: 330, y: 282, k: 1.05 },
  ];
  const spot = spots[Math.min(step, 3)];
  const k = spot.k;
  const bob = Math.sin(t * 0.9) * 2;
  ctx.save();
  ctx.translate(spot.x, spot.y + bob);
  ctx.scale(k, k);
  ctx.fillStyle = '#1a2233';
  // Hull.
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.lineTo(38, 14);
  ctx.lineTo(-38, 14);
  ctx.closePath();
  ctx.fill();
  // Masts and sails.
  ctx.fillRect(-3, -58, 4, 58);
  ctx.fillRect(24, -44, 3, 44);
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(4, -56);
  ctx.lineTo(4, -12);
  ctx.lineTo(34, -12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-34, -40);
  ctx.lineTo(-4, -40);
  ctx.lineTo(-4, -10);
  ctx.closePath();
  ctx.fill();
  // Her lanterns, lit when she is close.
  if (step >= 2) {
    ctx.fillStyle = '#ffdf8a';
    ellipse(ctx, -44, -6, 3, 3);
    ctx.fill();
    ellipse(ctx, 44, -6, 3, 3);
    ctx.fill();
  }
  ctx.restore();
}

function drawWindowFrame(ctx) {
  ctx.strokeStyle = PALETTE.woodTrim;
  ctx.lineWidth = 10;
  ctx.strokeRect(96, 80, 320, 250);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(256, 80);
  ctx.lineTo(256, 330);
  ctx.moveTo(96, 205);
  ctx.lineTo(416, 205);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.beginPath();
  ctx.moveTo(110, 94);
  ctx.lineTo(190, 94);
  ctx.lineTo(110, 200);
  ctx.closePath();
  ctx.fill();
}

function drawLens(ctx, world, t) {
  const s = world.state;
  const cx = 700;
  const cy = 310;
  // Pedestal.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(664, 470, 72, 130);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(652, 458, 96, 16);
  ctx.fillRect(648, 596, 104, 10);
  // Brass rings.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 10;
  ellipse(ctx, cx, cy, 118, 148);
  ctx.stroke();
  ctx.lineWidth = 5;
  ellipse(ctx, cx, cy, 88, 116);
  ctx.stroke();
  // Glass: dark, amber when oiled, blazing when lit.
  let glass = PALETTE.lensGlass;
  if (s.flags.lit) glass = PALETTE.lensLit;
  else if (s.flags.oiled) glass = PALETTE.lensAmber;
  const g = ctx.createRadialGradient(cx - 30, cy - 40, 8, cx, cy, 120);
  g.addColorStop(0, glass);
  g.addColorStop(1, s.flags.oiled ? '#7a4a12' : '#33505e');
  ctx.fillStyle = g;
  ellipse(ctx, cx, cy, 104, 134);
  ctx.fill();
  // Fresnel rings.
  ctx.strokeStyle = s.flags.lit ? 'rgba(255, 243, 176, 0.9)' : 'rgba(220, 235, 245, 0.35)';
  ctx.lineWidth = 3;
  for (let r = 1; r <= 4; r += 1) {
    ellipse(ctx, cx, cy, 22 * r, 28 * r);
    ctx.stroke();
  }
  // Oil drips, only after oiling.
  if (s.flags.oiled && !s.flags.lit) {
    ctx.fillStyle = 'rgba(232, 163, 61, 0.85)';
    for (let i = 0; i < 3; i += 1) {
      const dx = -40 + i * 40;
      roundRect(ctx, cx + dx, cy + 40, 7, 34 + i * 8, 3);
      ctx.fill();
    }
  }
  // Lit glow.
  if (s.flags.lit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 190);
    glow.addColorStop(0, 'rgba(255, 243, 176, 0.55)');
    glow.addColorStop(1, 'rgba(255, 243, 176, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 200, cy - 200, 400, 400);
  }
}

function drawBeam(ctx, world, t) {
  if (!world.state.flags.lit) return;
  const cx = 700;
  const cy = 310;
  const ang = -0.5 + Math.sin(t * 0.45) * 0.45;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  const beam = ctx.createLinearGradient(0, 0, -640, 0);
  beam.addColorStop(0, 'rgba(255, 240, 170, 0.55)');
  beam.addColorStop(1, 'rgba(255, 240, 170, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(-640, -110);
  ctx.lineTo(-640, 110);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDesk(ctx, world) {
  const s = world.state;
  // Body and top slab.
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(300, 430, 290, 190);
  ctx.fillStyle = PALETTE.woodTrim;
  ctx.fillRect(292, 420, 306, 14);
  ctx.strokeStyle = PALETTE.floorLine;
  ctx.lineWidth = 2;
  ctx.strokeRect(300, 430, 290, 190);
  // Drawer front: closed, or open with the flint gone.
  ctx.fillStyle = s.flags.drawerOpen ? '#3a2818' : PALETTE.wall;
  ctx.fillRect(320, 450, 160, 80);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.strokeRect(320, 450, 160, 80);
  if (s.flags.drawerOpen) {
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(320, 450, 160, 26);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(392, 520, 16, 6);
  } else {
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, 400, 490, 12, 5);
    ctx.fill();
  }
  // Logbook, open on the slope.
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.moveTo(500, 470);
  ctx.lineTo(545, 462);
  ctx.lineTo(590, 470);
  ctx.lineTo(590, 528);
  ctx.lineTo(500, 528);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(545, 464);
  ctx.lineTo(545, 526);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(508, 480 + i * 10);
    ctx.lineTo(538, 478 + i * 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(552, 480 + i * 10);
    ctx.lineTo(582, 478 + i * 10);
    ctx.stroke();
  }
}

function drawCabinet(ctx, world) {
  const s = world.state;
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(1100, 170, 140, 150);
  ctx.strokeStyle = PALETTE.woodTrim;
  ctx.lineWidth = 4;
  ctx.strokeRect(1100, 170, 140, 150);
  if (s.flags.cabinetOpen) {
    ctx.fillStyle = '#241608';
    ctx.fillRect(1112, 182, 116, 126);
    ctx.fillStyle = PALETTE.woodTrim;
    ctx.fillRect(1112, 240, 116, 6);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(1116, 186, 8, 50);
  } else {
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1170, 170);
    ctx.lineTo(1170, 320);
    ctx.stroke();
    // Padlock.
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, 1160, 232, 22, 26, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(1171, 232, 9, Math.PI, 0);
    ctx.stroke();
  }
}

function drawStove(ctx) {
  ctx.fillStyle = '#22201e';
  roundRect(ctx, 60, 490, 130, 130, 10);
  ctx.fill();
  ctx.fillStyle = '#3a3630';
  ctx.fillRect(118, 470, 14, 24);
  // Kettle.
  ctx.fillStyle = '#8a8f96';
  ellipse(ctx, 125, 478, 26, 16);
  ctx.fill();
  ctx.fillRect(148, 462, 14, 8);
  // Fire glow in the grate.
  ctx.fillStyle = '#e2703a';
  roundRect(ctx, 96, 560, 58, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#ffd682';
  roundRect(ctx, 108, 566, 34, 14, 3);
  ctx.fill();
}

function drawBram(ctx, world, t) {
  const s = world.state;
  // Armchair.
  ctx.fillStyle = '#4a2c2c';
  roundRect(ctx, 950, 500, 170, 120, 18);
  ctx.fill();
  ctx.fillStyle = '#5d3636';
  roundRect(ctx, 950, 460, 170, 70, 18);
  ctx.fill();
  ctx.fillStyle = '#3a2020';
  roundRect(ctx, 940, 540, 24, 80, 8);
  ctx.fill();
  roundRect(ctx, 1106, 540, 24, 80, 8);
  ctx.fill();
  // Bram: grey hair, shawl, hands folded.
  const bob = Math.sin(t * 0.8) * 1.5;
  ctx.fillStyle = PALETTE.bramCoat;
  ellipse(ctx, 1035, 545 + bob, 42, 48);
  ctx.fill();
  ctx.fillStyle = PALETTE.skin;
  ellipse(ctx, 1035, 492 + bob, 24, 26);
  ctx.fill();
  ctx.fillStyle = PALETTE.bramHair;
  ctx.beginPath();
  ctx.arc(1035, 484 + bob, 25, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(1010, 484 + bob, 50, 8);
  // Bushy eyebrows and a white moustache.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1024, 488 + bob, 22, 5);
  // Shawl stripe.
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1000, 560 + bob);
  ctx.quadraticCurveTo(1035, 572 + bob, 1070, 560 + bob);
  ctx.stroke();
  if (s.flags.metBram) {
    ctx.fillStyle = PALETTE.goldGlow;
    ctx.font = 'bold 20px serif';
    ctx.fillText('z', 1075, 500 + bob);
  }
}

function drawWren(ctx, world) {
  const p = world.player;
  const bob = p.walking ? Math.abs(Math.sin(p.bob)) * 4 : Math.sin(world.state.time * 1.4) * 1;
  const x = p.x;
  const y = FLOOR_Y - bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ellipse(ctx, x, FLOOR_Y + 4, 26, 6);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#1e2a33';
  ctx.lineWidth = 7;
  const legSwing = p.walking ? Math.sin(p.bob) * 10 : 0;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 34);
  ctx.lineTo(x - 8 + legSwing, y);
  ctx.moveTo(x + 4, y - 34);
  ctx.lineTo(x + 8 - legSwing, y);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = PALETTE.wrenCoat;
  roundRect(ctx, x - 17, y - 66, 34, 38, 10);
  ctx.fill();
  // Arms.
  ctx.strokeStyle = PALETTE.wrenCoat;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 58);
  ctx.lineTo(x - 22, y - 34);
  ctx.moveTo(x + 14, y - 58);
  ctx.lineTo(x + 22, y - 34);
  ctx.stroke();
  // Head and cap.
  ctx.fillStyle = PALETTE.skin;
  ellipse(ctx, x, y - 78, 14, 15);
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenCap;
  ctx.beginPath();
  ctx.arc(x, y - 84, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 15, y - 86, 30 + p.facing * 8, 5);
  // Eye, looking where he walks.
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, x + p.facing * 5, y - 78, 2, 3);
  ctx.fill();
}

function drawHotspotGlow(ctx, world, t) {
  const h = world.hover.hotspot;
  if (!h || world.state.screen !== 1) return;
  const r = h.rect;
  ctx.strokeStyle = PALETTE.goldGlow;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -t * 20;
  roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  // Twinkling sparkles on the corners.
  ctx.fillStyle = PALETTE.goldGlow;
  for (let i = 0; i < 3; i += 1) {
    const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i * 2.1));
    ctx.globalAlpha = a;
    const sx = r.x + ((i * 53 + 20) % r.w);
    const sy = r.y + ((i * 37 + 12) % r.h);
    ctx.beginPath();
    ctx.moveTo(sx, sy - 5);
    ctx.lineTo(sx + 2, sy - 2);
    ctx.lineTo(sx + 5, sy);
    ctx.lineTo(sx + 2, sy + 2);
    ctx.lineTo(sx, sy + 5);
    ctx.lineTo(sx - 2, sy + 2);
    ctx.lineTo(sx - 5, sy);
    ctx.lineTo(sx - 2, sy - 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, world) {
  const t = world.state.time;
  // Walls.
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 56, VIEW_W, 604);
  ctx.fillStyle = PALETTE.wallDark;
  for (let x = 0; x < VIEW_W; x += 96) {
    ctx.fillRect(x, 56, 3, 604);
  }
  ctx.fillStyle = PALETTE.woodTrim;
  ctx.fillRect(0, 56, VIEW_W, 10);
  // Floor boards.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 600, VIEW_W, 60);
  ctx.strokeStyle = PALETTE.floorLine;
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_W; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 600);
    ctx.lineTo(x - 24, 660);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 630);
  ctx.lineTo(VIEW_W, 630);
  ctx.stroke();

  drawSkyAndSea(ctx, world, t);
  drawWindowFrame(ctx);
  drawStove(ctx);
  drawDesk(ctx, world);
  drawCabinet(ctx, world);
  drawLens(ctx, world, t);
  drawBram(ctx, world, t);
  drawWren(ctx, world);
  drawBeam(ctx, world, t);
  drawHotspotGlow(ctx, world, t);

  // Warm wash over the whole room once the lamp is lit.
  if (world.state.flags.lit) {
    const wash = ctx.createRadialGradient(700, 310, 40, 700, 310, 700);
    wash.addColorStop(0, 'rgba(255, 220, 130, 0.14)');
    wash.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}
