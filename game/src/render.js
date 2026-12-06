// All drawing for Pip and the Clockwork Lighthouse — one painted canvas
// scene, drawn procedurally (gradients, layered shapes, soft light). No
// image assets. The same renderer draws the live game and the staged
// screenshot scenes, so every screenshot is a real render of this code.

import { DIALOGUE, FLOOR_Y, HOTSPOTS, INVENTORY, ITEMS, PALETTE, SCENE, VIEW } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { hash01 } from './random.js';

function rr(ctx, x, y, w, h, r) {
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
  ctx.fill();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** Dusk sea + sky seen through the round window, with animated waves. */
function drawWindowSea(ctx, world, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r * 0.4);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Low sun and its path on the water.
  const sunY = cy + r * 0.28;
  ctx.fillStyle = PALETTE.sunCore;
  ellipse(ctx, cx + 18, sunY - 26, 26, 26);
  ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
  ellipse(ctx, cx + 18, sunY - 26, 44, 44);
  // Sea.
  const sea = ctx.createLinearGradient(0, cy + r * 0.1, 0, cy + r);
  sea.addColorStop(0, PALETTE.seaLight);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(cx - r, cy + r * 0.08, r * 2, r);
  // Sun glitter on the waves.
  ctx.fillStyle = 'rgba(255, 217, 138, 0.5)';
  for (let i = 0; i < 7; i += 1) {
    const t = world.time * 0.7 + i * 1.7;
    const wx = cx + 18 + Math.sin(t) * 26 + (hash01(world.seed, i) - 0.5) * 70;
    const wy = cy + r * (0.22 + i * 0.1);
    ctx.fillRect(wx - 14 - i * 2, wy, 28 + i * 4, 2.5);
  }
  // The little ship, riding the swell.
  const shipX = cx - 58 + Math.sin(world.time * 0.5) * 6;
  const shipY = cy + r * 0.52 + Math.sin(world.time * 0.9) * 3;
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(shipX - 26, shipY);
  ctx.lineTo(shipX + 26, shipY);
  ctx.lineTo(shipX + 18, shipY + 9);
  ctx.lineTo(shipX - 18, shipY + 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 2, shipY - 22, 3, 22);
  ctx.beginPath();
  ctx.moveTo(shipX + 1, shipY - 22);
  ctx.lineTo(shipX + 1, shipY - 4);
  ctx.lineTo(shipX + 18, shipY - 4);
  ctx.closePath();
  ctx.fillStyle = '#f2e3c0';
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(242, 227, 192, 0.28)';
  for (let i = 0; i < 3; i += 1) {
    const cxp = cx - r + ((hash01(world.seed, 20 + i) * 260 + world.time * (4 + i * 2)) % (r * 2 + 80)) - 40;
    const cyp = cy - r * 0.72 + i * 26;
    ellipse(ctx, cxp, cyp, 42, 12);
    ellipse(ctx, cxp + 26, cyp + 4, 30, 9);
  }
  ctx.restore();
  // Brass window ring and muntins.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  // Sill.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(cx - r - 14, cy + r + 2, r * 2 + 28, 12);
}

function drawLamp(ctx, world) {
  const cx = 640;
  const cy = 176;
  // Hanging chain and brass housing.
  ctx.strokeStyle = PALETTE.ironDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, cy - 74);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy - 78);
  ctx.lineTo(cx + 34, cy - 78);
  ctx.lineTo(cx + 22, cy - 52);
  ctx.lineTo(cx - 22, cy - 52);
  ctx.closePath();
  ctx.fill();
  // The lens drum: dark until fitted, glowing when the lamp is lit.
  const glow = world.lampLit ? 1 : world.lensFitted ? 0.35 : 0;
  ctx.fillStyle = world.lensFitted || world.lampLit ? '#ffe9b0' : '#20242c';
  rr(ctx, cx - 58, cy - 52, 116, 92, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  rr(ctx, cx - 58, cy - 52, 116, 92, 14);
  ctx.stroke();
  // Lens ribs.
  ctx.strokeStyle = world.lensFitted || world.lampLit ? 'rgba(138, 100, 32, 0.7)' : 'rgba(120, 130, 150, 0.35)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 30, cy - 50);
    ctx.lineTo(cx + i * 30, cy + 38);
    ctx.stroke();
  }
  if (world.lampLit) {
    ctx.fillStyle = 'rgba(255, 217, 138, 0.85)';
    ellipse(ctx, cx, cy - 6, 26, 26);
  }
  // Base and drip tray.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 40, cy + 40, 80, 10);
  ctx.fillRect(cx - 26, cy + 50, 52, 8);
  if (glow > 0) {
    const g = ctx.createRadialGradient(cx, cy - 6, 10, cx, cy - 6, 260);
    g.addColorStop(0, `rgba(255, 217, 138, ${0.5 * glow})`);
    g.addColorStop(1, 'rgba(255, 217, 138, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 260, cy - 266, 520, 520);
  }
}

function drawBeam(ctx, world) {
  if (!world.lampLit) return;
  // A slow sweeping beam out of the round window.
  const sweep = Math.sin(world.time * 0.45) * 0.5;
  ctx.save();
  ctx.translate(330, 210);
  ctx.rotate(-0.5 + sweep * 0.35);
  const beam = ctx.createLinearGradient(0, 0, 560, 0);
  beam.addColorStop(0, 'rgba(255, 224, 150, 0.55)');
  beam.addColorStop(1, 'rgba(255, 224, 150, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(560, -150);
  ctx.lineTo(560, 60);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTelescope(ctx, world) {
  const x = 958;
  const y = 236;
  // Tripod legs.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 88, y + 120);
  ctx.lineTo(x + 40, y + 234);
  ctx.moveTo(x + 88, y + 120);
  ctx.lineTo(x + 136, y + 234);
  ctx.moveTo(x + 88, y + 120);
  ctx.lineTo(x + 88, y + 234);
  ctx.stroke();
  // Brass tube, tilted toward the window.
  ctx.save();
  ctx.translate(x + 88, y + 92);
  ctx.rotate(-0.32);
  const tube = ctx.createLinearGradient(0, -22, 0, 22);
  tube.addColorStop(0, PALETTE.brassLight);
  tube.addColorStop(0.5, PALETTE.brass);
  tube.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = tube;
  rr(ctx, -84, -20, 168, 40, 18);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-96, -26, 18, 52);
  ctx.fillStyle = world.peeked ? '#bfe3ff' : '#20242c';
  ellipse(ctx, -92, 0, 7, 13);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(76, -14, 14, 28);
  ctx.restore();
  // Eyepiece.
  ctx.fillStyle = PALETTE.ironDark;
  ellipse(ctx, x + 168, y + 66, 8, 10);
}

function drawDrawer(ctx, world) {
  const x = 104;
  const y = 352;
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, x, y, 176, 118, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  rr(ctx, x, y, 176, 118, 6);
  ctx.stroke();
  // Two drawer fronts; the top one slides open.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 10, y + 10, 156, 44);
  ctx.fillRect(x + 10, y + 64, 156, 44);
  if (world.drawerOpen) {
    ctx.fillStyle = '#2e2118';
    ctx.fillRect(x + 10, y + 10, 156, 44);
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(x + 10, y - 6, 156, 44);
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.strokeRect(x + 10, y - 6, 156, 44);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 88, y + 16, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass handles.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 74, y + 30, 28, 6);
  ctx.fillRect(x + 74, y + 84, 28, 6);
  // A candle and a book on top.
  ctx.fillStyle = '#f2e3c0';
  ctx.fillRect(x + 22, y - 26, 10, 26);
  ctx.fillStyle = '#ffb347';
  ellipse(ctx, x + 27, y - 30, 4, 7);
  ctx.fillStyle = '#7a2e2e';
  ctx.fillRect(x + 120, y - 16, 44, 16);
  ctx.fillStyle = '#f2e3c0';
  ctx.fillRect(x + 124, y - 13, 36, 10);
}

function drawChest(ctx, world) {
  const x = 872;
  const y = 402;
  ctx.fillStyle = PALETTE.iron;
  rr(ctx, x, y, 196, 78, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ironDark;
  ctx.lineWidth = 4;
  rr(ctx, x, y, 196, 78, 8);
  ctx.stroke();
  // Lid: closed dome, or lifted ajar with the cloth lining showing.
  ctx.fillStyle = PALETTE.ironDark;
  if (world.chestOpen) {
    ctx.fillStyle = '#f2e3c0';
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 8);
    ctx.lineTo(x + 166, y + 8);
    ctx.lineTo(x + 150, y + 34);
    ctx.lineTo(x + 46, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.ironDark;
    ctx.beginPath();
    ctx.moveTo(x, y - 10);
    ctx.lineTo(x, y - 28);
    ctx.quadraticCurveTo(x + 98, y - 72, x + 196, y - 28);
    ctx.lineTo(x + 196, y - 10);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(x, y + 10);
    ctx.lineTo(x, y - 8);
    ctx.quadraticCurveTo(x + 98, y - 52, x + 196, y - 8);
    ctx.lineTo(x + 196, y + 10);
    ctx.closePath();
    ctx.fill();
    // Star keyhole.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 98, y + 26, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ironDark;
    ctx.beginPath();
    ctx.arc(x + 98, y + 26, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Straps.
  ctx.fillStyle = PALETTE.ironDark;
  ctx.fillRect(x + 26, y, 12, 78);
  ctx.fillRect(x + 158, y, 12, 78);
}

function drawLanternTable(ctx, world) {
  // Small table with the storm lantern, centre floor.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(586, 448, 112, 10);
  ctx.fillRect(596, 458, 8, 28);
  ctx.fillRect(680, 458, 8, 28);
  const lx = 642;
  const ly = 430;
  // Lantern body.
  ctx.strokeStyle = PALETTE.ironDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(lx, ly - 14, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = world.lanternLit ? '#ffe9b0' : 'rgba(190, 210, 220, 0.5)';
  ctx.beginPath();
  ctx.arc(lx, ly - 14, 17, 0, Math.PI * 2);
  ctx.fill();
  if (world.lanternLit) {
    ctx.fillStyle = '#ff9d2e';
    ellipse(ctx, lx, ly - 12, 5, 9);
    const g = ctx.createRadialGradient(lx, ly - 14, 4, lx, ly - 14, 70);
    g.addColorStop(0, 'rgba(255, 180, 80, 0.5)');
    g.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(lx - 70, ly - 84, 140, 140);
  }
  ctx.fillStyle = PALETTE.ironDark;
  ctx.fillRect(lx - 14, ly - 38, 28, 6);
  ctx.fillRect(lx - 12, ly + 8, 24, 6);
  // Handle.
  ctx.beginPath();
  ctx.arc(lx, ly - 34, 12, Math.PI, 0);
  ctx.stroke();
}

function drawGull(ctx, world) {
  if (world.gullGone) {
    // A couple of feathers left on the sill.
    ctx.strokeStyle = '#e8e2d4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(300, 356);
    ctx.quadraticCurveTo(308, 348, 318, 354);
    ctx.moveTo(322, 358);
    ctx.quadraticCurveTo(330, 350, 338, 356);
    ctx.stroke();
    return;
  }
  const bob = Math.sin(world.time * 2.2) * 2;
  const x = 316;
  const y = 344 + bob;
  // Body, head, beak, tail.
  ctx.fillStyle = '#eef1f4';
  ellipse(ctx, x, y, 26, 15);
  ellipse(ctx, x + 24, y - 12, 10, 9);
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(x + 32, y - 14);
  ctx.lineTo(x + 44, y - 10);
  ctx.lineTo(x + 32, y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#dfe5ea';
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 2);
  ctx.lineTo(x - 40, y + 12);
  ctx.lineTo(x - 20, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d1d22';
  ellipse(ctx, x + 27, y - 14, 2, 2);
  // Thin legs on the sill.
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 12);
  ctx.lineTo(x - 6, y + 20);
  ctx.moveTo(x + 6, y + 12);
  ctx.lineTo(x + 6, y + 20);
  ctx.stroke();
}

function drawPip(ctx, world) {
  const pip = world.pip;
  const bob = pip.walking ? Math.abs(Math.sin(pip.bob)) * 3 : Math.sin(world.time * 1.6) * 1.5;
  const x = pip.x;
  const y = FLOOR_Y - bob;
  const dir = pip.face >= 0 ? 1 : -1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ellipse(ctx, 0, bob + 2, 26, 6);
  // Legs and boots.
  const legSwing = pip.walking ? Math.sin(pip.bob) * 6 : 0;
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  ctx.fillStyle = '#2e2118';
  ellipse(ctx, -4 + legSwing, 0, 8, 4);
  ellipse(ctx, 6 - legSwing, 0, 8, 4);
  // Coat.
  ctx.fillStyle = '#3f6d8a';
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.lineTo(14, -72);
  ctx.lineTo(18, -30);
  ctx.lineTo(-18, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-2, -70, 4, 38);
  // Arm reaching toward the facing side.
  ctx.strokeStyle = '#3f6d8a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(10, -64);
  ctx.lineTo(20, -46);
  ctx.stroke();
  // Head, cap, face.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, 2, -84, 13, 13);
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.arc(2, -88, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-12, -90, 28, 5);
  ctx.fillStyle = '#1d1d22';
  ellipse(ctx, 8, -85, 1.8, 2.4);
  ctx.restore();
}

function drawHotspotHighlights(ctx, world) {
  for (const h of HOTSPOTS) {
    if (world.hover !== h.id) continue;
    ctx.save();
    ctx.strokeStyle = 'rgba(240, 194, 104, 0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    rr(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // Label above the hotspot.
    ctx.font = 'bold 17px Georgia, serif';
    const tw = ctx.measureText(h.label).width;
    const lx = Math.max(8, Math.min(VIEW.width - tw - 28, h.x + h.w / 2 - tw / 2 - 10));
    const ly = Math.max(8, h.y - 36);
    ctx.fillStyle = 'rgba(24, 16, 10, 0.9)';
    rr(ctx, lx, ly, tw + 20, 28, 8);
    ctx.fill();
    ctx.fillStyle = '#f0c268';
    ctx.fillText(h.label, lx + 10, ly + 20);
    ctx.restore();
  }
}

function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 56;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'oil') {
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(14, 26, 26, 22);
    ctx.fillRect(36, 18, 10, 12);
    ctx.beginPath();
    ctx.moveTo(46, 18);
    ctx.lineTo(54, 10);
    ctx.lineTo(54, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(18, 20, 14, 6);
    ctx.fillStyle = '#f0c268';
    ctx.fillRect(18, 30, 18, 4);
  } else if (id === 'note') {
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(14, 8, 28, 40);
    ctx.fillStyle = '#b8a888';
    ctx.beginPath();
    ctx.moveTo(42, 8);
    ctx.lineTo(34, 8);
    ctx.lineTo(42, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5d4a32';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(19, 20);
    ctx.lineTo(37, 20);
    ctx.moveTo(19, 27);
    ctx.lineTo(37, 27);
    ctx.moveTo(19, 34);
    ctx.lineTo(31, 34);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(20, 26, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(29, 26);
    ctx.lineTo(50, 26);
    ctx.moveTo(44, 26);
    ctx.lineTo(44, 34);
    ctx.moveTo(50, 26);
    ctx.lineTo(50, 34);
    ctx.stroke();
  } else if (id === 'lens') {
    ctx.fillStyle = 'rgba(191, 227, 255, 0.75)';
    ctx.beginPath();
    ctx.arc(28, 28, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(28, 28, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, 20);
    ctx.lineTo(27, 27);
    ctx.stroke();
  }
  ctx.restore();
}

function drawInventory(ctx, world) {
  const inv = INVENTORY;
  ctx.fillStyle = 'rgba(20, 13, 8, 0.95)';
  ctx.fillRect(0, inv.top, VIEW.width, inv.bottom - inv.top);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, inv.top);
  ctx.lineTo(VIEW.width, inv.top);
  ctx.stroke();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#c9973f';
  ctx.fillText('POCKETS', 24, inv.top + 30);
  const startX = 130;
  for (let i = 0; i < 5; i += 1) {
    const x = startX + i * (inv.slot + inv.gap);
    const y = inv.top + 6;
    const id = world.inventory[i];
    const hovered = world.hoverItem === i;
    const selected = id !== undefined && world.selected === id;
    ctx.fillStyle = selected ? 'rgba(240, 194, 104, 0.35)' : hovered ? 'rgba(240, 194, 104, 0.18)' : 'rgba(255, 255, 255, 0.06)';
    rr(ctx, x, y, inv.slot, inv.slot, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f0c268' : 'rgba(201, 151, 63, 0.5)';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x, y, inv.slot, inv.slot, 8);
    ctx.stroke();
    if (id !== undefined) {
      drawItemIcon(ctx, id, x, y, inv.slot);
      // Short strip labels: full names ("Keeper's Note") are wider than a
      // 56px slot and collided with their neighbours.
      const short = { oil: 'Oil Can', note: 'Note', key: 'Brass Key', lens: 'Lens' }[id];
      ctx.font = '11px Georgia, serif';
      ctx.fillStyle = '#f2e3c0';
      const nw = ctx.measureText(short).width;
      ctx.fillText(short, x + inv.slot / 2 - nw / 2, y + inv.slot - 2);
    }
  }
  // Hint line on the right.
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#b8a888';
  const hint = world.selected
    ? `Holding: ${ITEMS[world.selected].name} — click something to use it (Esc to put it away)`
    : 'Click a thing to walk to it · Click a pocket item to hold it · Tab cycles, Enter uses';
  const hw = ctx.measureText(hint).width;
  ctx.fillText(hint, VIEW.width - hw - 24, inv.top + 30);
}

function drawDialogue(ctx, world) {
  const d = world.dialogue;
  if (d === null) return;
  const box = DIALOGUE;
  ctx.fillStyle = PALETTE.dialogueBg;
  rr(ctx, 24, box.top, VIEW.width - 48, box.bottom - box.top, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueEdge;
  ctx.lineWidth = 2;
  rr(ctx, 24, box.top, VIEW.width - 48, box.bottom - box.top, 10);
  ctx.stroke();
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = '#f0c268';
  const speaker = d.speaker === '' ? '—' : d.speaker;
  ctx.fillText(speaker, 48, box.top + 24);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f2e3c0';
  const shown = d.text.slice(0, Math.floor(d.shown));
  const lines = wrapText(ctx, shown, VIEW.width - 120);
  lines.forEach((line, i) => ctx.fillText(line, 48, box.top + 50 + i * 24));
  if (d.shown >= d.text.length) {
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = '#b8a888';
    ctx.fillText('click to continue ▸', VIEW.width - 170, box.bottom - 10);
  }
}

function drawRoom(ctx, world) {
  // Walls and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE.bottom);
  wall.addColorStop(0, PALETTE.wall);
  wall.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, SCENE.bottom);
  // Wooden beams.
  ctx.fillStyle = '#2e1f14';
  ctx.fillRect(0, 0, VIEW.width, 18);
  ctx.fillRect(0, 330, VIEW.width, 10);
  // Floor planks.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 470, VIEW.width, SCENE.bottom - 470);
  ctx.strokeStyle = PALETTE.floorDark;
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, SCENE.bottom);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 512);
  ctx.lineTo(VIEW.width, 512);
  ctx.stroke();
  // Rug under the lamp.
  ctx.fillStyle = '#7a2e2e';
  rr(ctx, 520, 486, 240, 54, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2;
  rr(ctx, 532, 494, 216, 38, 8);
  ctx.stroke();

  drawWindowSea(ctx, world, 330, 210, 132);
  drawBeam(ctx, world);
  drawLamp(ctx, world);
  drawTelescope(ctx, world);
  drawDrawer(ctx, world);
  drawChest(ctx, world);
  drawLanternTable(ctx, world);
  drawGull(ctx, world);
  drawPip(ctx, world);
  drawHotspotHighlights(ctx, world);

  // Dust motes drifting in the lamplight.
  ctx.fillStyle = 'rgba(242, 227, 192, 0.35)';
  for (let i = 0; i < 14; i += 1) {
    const mx = 200 + hash01(world.seed, 40 + i) * 880 + Math.sin(world.time * 0.3 + i) * 8;
    const my = 60 + hash01(world.seed, 60 + i) * 380 + Math.cos(world.time * 0.22 + i * 2) * 6;
    ctx.fillRect(mx, my, 2, 2);
  }
}

function drawTitle(ctx, world) {
  // Painted dusk backdrop: sea, lighthouse silhouette, sweeping beam.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#1c2947');
  sky.addColorStop(0.5, '#5a4a7a');
  sky.addColorStop(0.8, '#c97a4a');
  sky.addColorStop(1, '#2b1d16');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffd98a';
  ellipse(ctx, 980, 300, 34, 34);
  ctx.fillStyle = '#16324a';
  ctx.fillRect(0, 470, VIEW.width, 250);
  ctx.strokeStyle = 'rgba(255, 217, 138, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 500 + i * 44);
    for (let x = 0; x <= VIEW.width; x += 40) {
      ctx.lineTo(x, 500 + i * 44 + Math.sin(x * 0.02 + world.time + i) * 5);
    }
    ctx.stroke();
  }
  // Lighthouse silhouette with its beam.
  ctx.fillStyle = '#120d0a';
  ctx.beginPath();
  ctx.moveTo(180, 470);
  ctx.lineTo(205, 180);
  ctx.lineTo(255, 180);
  ctx.lineTo(280, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(196, 150, 68, 34);
  ctx.fillStyle = '#ffd98a';
  ellipse(ctx, 230, 167, 12, 12);
  ctx.save();
  ctx.translate(230, 167);
  ctx.rotate(-0.18 + Math.sin(world.time * 0.4) * 0.08);
  const beam = ctx.createLinearGradient(0, 0, 700, 0);
  beam.addColorStop(0, 'rgba(255, 224, 150, 0.6)');
  beam.addColorStop(1, 'rgba(255, 224, 150, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(700, -90);
  ctx.lineTo(700, 40);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Title block.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2e3c0';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('PIP AND THE', 640, 130);
  ctx.fillText('CLOCKWORK LIGHTHOUSE', 640, 200);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#f0c268';
  ctx.fillText('A point-and-click tale of one lamp, one storm, one small keeper', 640, 248);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#f2e3c0';
  ctx.fillText('Click things to walk to them · Pick up what helps · Light the lamp before nightfall', 640, 560);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = Math.floor(world.time * 1.4) % 2 === 0 ? '#ffd98a' : '#f2e3c0';
  ctx.fillText('— CLICK TO BEGIN —', 640, 620);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#b8a888';
  ctx.fillText('Mouse + keyboard · Tab cycles hotspots · Enter uses · 1–5 pockets · M mute · R restart', 640, 660);
  ctx.textAlign = 'left';
}

function drawWin(ctx, world) {
  ctx.fillStyle = '#101c2e';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // The beam, wide and proud.
  ctx.save();
  ctx.translate(640, 240);
  ctx.rotate(-0.12);
  const beam = ctx.createLinearGradient(0, 0, 900, 0);
  beam.addColorStop(0, 'rgba(255, 224, 150, 0.85)');
  beam.addColorStop(1, 'rgba(255, 224, 150, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.lineTo(900, -260);
  ctx.lineTo(900, 120);
  ctx.lineTo(0, 40);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffd98a';
  ellipse(ctx, 640, 240, 46, 46);
  ctx.fillStyle = 'rgba(255, 217, 138, 0.35)';
  ellipse(ctx, 640, 240, 80, 80);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2e3c0';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('THE BEAM IS LIT', 640, 420);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#f0c268';
  ctx.fillText('The little ship turns for home. Pip did it — one lamp, one storm, one small keeper.', 640, 470);
  const seconds = Math.max(0, Math.floor(world.time - world.startedAt));
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#f2e3c0';
  ctx.fillText(`Score ${world.winScore} · ${world.clicks} clicks · ${seconds}s`, 640, 530);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = Math.floor(world.time * 1.4) % 2 === 0 ? '#ffd98a' : '#f2e3c0';
  ctx.fillText('— CLICK OR PRESS R TO PLAY AGAIN —', 640, 590);
  ctx.textAlign = 'left';
}

export function render(ctx, world) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.screen === SCREEN_TITLE) {
    drawTitle(ctx, world);
    return;
  }
  if (world.screen === SCREEN_WIN) {
    drawWin(ctx, world);
    return;
  }
  drawRoom(ctx, world);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
}
