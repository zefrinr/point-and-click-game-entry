// art.js — every pixel of Marrow Bay, painted in code.
// One clear job: draw the scene, the characters, the hotspots and the UI
// onto the canvas each frame. No images are loaded; the dusk sky, the sea,
// the lighthouse, the cottage, Tomas and Wren are all shapes, gradients
// and silhouettes drawn here (and Wren herself in character.js).

import { DIALOGUE_Y, HOTSPOTS, INVENTORY_Y, VIEW_H, VIEW_W, inventorySlots } from './scene.js';
import { drawWren } from './character.js';
import { drawItemIcon, selectedItem } from './inventory.js';
import { hoverLabel } from './input.js';
import { formatTime } from './puzzles.js';

/** Draw one frame of the whole game. */
export function draw(ctx, state) {
  drawSky(ctx, state);
  drawSea(ctx, state);
  drawHeadland(ctx);
  drawGround(ctx);
  drawDock(ctx, state);
  drawCottage(ctx, state);
  drawLighthouse(ctx, state);
  drawTomas(ctx, state);
  drawFireflies(ctx, state);
  drawWren(ctx, state);
  drawHotspotMarkers(ctx, state);
  drawDialogueBar(ctx, state);
  drawInventoryStrip(ctx, state);
  drawTopBar(ctx, state);
  if (state.flags.won) drawEnding(ctx, state);
}

/* ---------------- sky, sea and land ---------------- */

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, '#1b1440');
  g.addColorStop(0.45, '#4a2560');
  g.addColorStop(0.75, '#a34a52');
  g.addColorStop(1, '#e08a4e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 400);

  // stars, fading in as the sky darkens upward
  ctx.fillStyle = '#fff8e0';
  for (let i = 0; i < 70; i++) {
    const sx = (i * 173.3) % VIEW_W;
    const sy = (i * 97.7) % 210;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(state.time * 0.8 + i));
    ctx.globalAlpha = tw * (1 - sy / 260);
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // low moon, pale and round
  ctx.fillStyle = '#f5eeda';
  ctx.beginPath();
  ctx.arc(210, 110, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 160, 140, 0.5)';
  ctx.beginPath();
  ctx.arc(198, 102, 7, 0, Math.PI * 2);
  ctx.arc(222, 120, 5, 0, Math.PI * 2);
  ctx.fill();

  // two slow clouds catching the last light
  drawCloud(ctx, 560 + Math.sin(state.time * 0.05) * 12, 90, 150, 'rgba(226, 138, 90, 0.55)');
  drawCloud(ctx, 820, 150, 110, 'rgba(140, 80, 110, 0.5)');
}

function drawCloud(ctx, x, y, w, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w / 4, y + 6, w / 3, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w / 4, y + 6, w / 3, 12, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, state) {
  const g = ctx.createLinearGradient(0, 380, 0, 480);
  g.addColorStop(0, '#c96a4e');
  g.addColorStop(0.4, '#5d3a5e');
  g.addColorStop(1, '#241a3e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 380, VIEW_W, 100);

  // moonlight path and wave shimmer
  ctx.fillStyle = 'rgba(245, 238, 218, 0.20)';
  for (let i = 0; i < 14; i++) {
    const w = 60 + (i % 4) * 22;
    const x = 210 - w / 2 + Math.sin(state.time * 0.7 + i * 1.7) * 14;
    const y = 386 + i * 6;
    ctx.fillRect(x, y, w, 2.5);
  }
  // the lamp's light on the water, once it burns
  if (state.beam > 0.05) {
    ctx.fillStyle = `rgba(255, 220, 120, ${0.22 * state.beam})`;
    for (let i = 0; i < 10; i++) {
      const w = 90 + (i % 3) * 30;
      const x = 1050 - w / 2 + Math.sin(state.time * 0.9 + i) * 10;
      ctx.fillRect(x, 392 + i * 7, w, 3);
    }
  }
}

function drawHeadland(ctx) {
  // the far headland, a dark silhouette across the bay
  ctx.fillStyle = '#2c1e3e';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.quadraticCurveTo(120, 356, 260, 384);
  ctx.quadraticCurveTo(330, 396, 380, 402);
  ctx.lineTo(0, 402);
  ctx.closePath();
  ctx.fill();
  // a tiny far cottage light on the headland
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(150, 372, 4, 5);
}

function drawGround(ctx) {
  const g = ctx.createLinearGradient(0, 440, 0, 566);
  g.addColorStop(0, '#4a3b2e');
  g.addColorStop(1, '#241a20');
  ctx.fillStyle = g;
  ctx.fillRect(0, 440, VIEW_W, 126);
  // grass tufts and stones along the cliff top
  ctx.strokeStyle = 'rgba(120, 160, 90, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 53.7) % VIEW_W;
    const y = 470 + ((i * 31) % 90);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 8);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 6, y - 7);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  for (let i = 0; i < 12; i++) {
    const x = (i * 113.3) % VIEW_W;
    ctx.beginPath();
    ctx.ellipse(x, 500 + ((i * 47) % 60), 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ---------------- the dock and Old Tomas ---------------- */

function drawDock(ctx, state) {
  // wooden dock reaching into the sea on the left
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(40, 500, 330, 14);
  ctx.fillStyle = '#6d4e2e';
  for (let i = 0; i < 7; i++) ctx.fillRect(48 + i * 46, 500, 4, 14);
  ctx.fillStyle = '#4a3319';
  ctx.fillRect(52, 514, 10, 52);
  ctx.fillRect(340, 514, 10, 52);
  // rope coil and a bucket on the dock
  ctx.strokeStyle = '#c8a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(330, 496, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(330, 496, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#7a6a55';
  ctx.fillRect(88, 484, 18, 16);
  ctx.fillStyle = '#5d4f3d';
  ctx.fillRect(86, 482, 22, 4);
}

function drawTomas(ctx, state) {
  const x = 210;
  const y = 500;
  const bob = Math.sin(state.time * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);

  // crate he sits on
  ctx.fillStyle = '#6d4e2e';
  ctx.fillRect(-34, -34, 68, 34);
  ctx.strokeStyle = '#4a3319';
  ctx.lineWidth = 2;
  ctx.strokeRect(-34, -34, 68, 34);
  ctx.beginPath();
  ctx.moveTo(-34, -34);
  ctx.lineTo(34, 0);
  ctx.moveTo(34, -34);
  ctx.lineTo(-34, 0);
  ctx.stroke();

  // body: a broad old fisherman in a grey-blue smock
  ctx.fillStyle = '#5a6a7a';
  ctx.beginPath();
  ctx.moveTo(-26, -32);
  ctx.quadraticCurveTo(-30, -78, -12, -84);
  ctx.lineTo(14, -84);
  ctx.quadraticCurveTo(28, -78, 24, -32);
  ctx.closePath();
  ctx.fill();
  // belt and buttons
  ctx.fillStyle = '#3a2e1e';
  ctx.fillRect(-26, -44, 50, 6);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-2, -44, 6, 6);

  // arms: one resting, one holding a pipe
  ctx.strokeStyle = '#5a6a7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -76);
  ctx.lineTo(-30, -46);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -76);
  ctx.lineTo(30, -58);
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(-31, -44, 5, 0, Math.PI * 2);
  ctx.arc(31, -57, 5, 0, Math.PI * 2);
  ctx.fill();

  // head, white beard, and a wide flat cap
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -96, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(-11, -92);
  ctx.quadraticCurveTo(0, -72, 11, -92);
  ctx.quadraticCurveTo(6, -82, 0, -84);
  ctx.quadraticCurveTo(-6, -82, -11, -92);
  ctx.fill();
  ctx.fillStyle = '#3a4a3a';
  ctx.beginPath();
  ctx.ellipse(0, -106, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-17, -110, 34, 5);
  // eyes
  ctx.fillStyle = '#1c1420';
  ctx.fillRect(-7, -98, 2.5, 2.5);
  ctx.fillRect(4, -98, 2.5, 2.5);
  // pipe with a curl of smoke
  ctx.strokeStyle = '#4a2e1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, -58);
  ctx.lineTo(40, -62);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220, 220, 220, 0.5)';
  const sy = -70 - ((state.time * 8) % 24);
  ctx.beginPath();
  ctx.arc(42 + Math.sin(state.time * 2) * 3, sy, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // his fishing rod, leaning on the dock rail
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(300, 566);
  ctx.lineTo(268, 420);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220, 220, 220, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(268, 420);
  ctx.quadraticCurveTo(300, 470, 296, 520);
  ctx.stroke();
}

/* ---------------- cottage and cellar ---------------- */

function drawCottage(ctx, state) {
  const f = state.flags;
  // walls
  ctx.fillStyle = '#c8b08a';
  ctx.fillRect(470, 430, 320, 136);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(470, 430, 320, 10);
  // stone base
  ctx.fillStyle = '#8a7a68';
  ctx.fillRect(470, 540, 320, 26);
  // roof
  ctx.fillStyle = '#7a3a34';
  ctx.beginPath();
  ctx.moveTo(450, 432);
  ctx.lineTo(630, 360);
  ctx.lineTo(810, 432);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.moveTo(450, 432);
  ctx.lineTo(630, 360);
  ctx.lineTo(660, 372);
  ctx.lineTo(500, 432);
  ctx.closePath();
  ctx.fill();
  // chimney with a wisp of smoke
  ctx.fillStyle = '#8a7a68';
  ctx.fillRect(716, 372, 26, 44);
  ctx.fillStyle = 'rgba(220, 220, 220, 0.4)';
  ctx.beginPath();
  ctx.arc(729 + Math.sin(state.time * 1.5) * 4, 360 - ((state.time * 6) % 30), 4, 0, Math.PI * 2);
  ctx.fill();

  // warm window
  ctx.fillStyle = '#3a2e1e';
  ctx.fillRect(700, 462, 56, 52);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(705, 467, 46, 42);
  ctx.fillStyle = '#3a2e1e';
  ctx.fillRect(726, 467, 4, 42);
  ctx.fillRect(705, 486, 46, 4);
  // window glow spilling onto the ground
  ctx.fillStyle = 'rgba(255, 217, 138, 0.12)';
  ctx.beginPath();
  ctx.moveTo(700, 514);
  ctx.lineTo(756, 514);
  ctx.lineTo(776, 566);
  ctx.lineTo(684, 566);
  ctx.closePath();
  ctx.fill();

  // the cellar door — the third hotspot
  const doorX = 520;
  const doorY = 428;
  ctx.fillStyle = '#4a3319';
  ctx.fillRect(doorX - 6, doorY - 6, 162, 144);
  ctx.fillStyle = f.cellarOpen ? '#1a1210' : '#6d4e2e';
  ctx.fillRect(doorX, doorY, 150, 138);
  if (f.cellarOpen) {
    // open: the door swung aside, dark inside, a glint of the oil can's brass
    ctx.fillStyle = '#5d4126';
    ctx.fillRect(doorX - 44, doorY + 8, 40, 130);
    if (!f.hasOil) {
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(doorX + 66, doorY + 96, 18, 22);
    }
  } else {
    // planks, hinges and the brass lock
    ctx.strokeStyle = '#4a3319';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(doorX + 50, doorY);
    ctx.lineTo(doorX + 50, doorY + 138);
    ctx.moveTo(doorX + 100, doorY);
    ctx.lineTo(doorX + 100, doorY + 138);
    ctx.stroke();
    ctx.fillStyle = '#3a2e1e';
    ctx.fillRect(doorX + 8, doorY + 20, 134, 8);
    ctx.fillRect(doorX + 8, doorY + 110, 134, 8);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(doorX + 118, doorY + 69, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2e1e';
    ctx.beginPath();
    ctx.arc(doorX + 118, doorY + 69, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // a lantern by the cottage door, unlit until the lamp burns
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(786, 500, 4, 26);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(778, 486, 20, 16);
  if (state.beam > 0.1) {
    ctx.fillStyle = `rgba(255, 220, 120, ${0.85 * state.beam})`;
    ctx.fillRect(781, 489, 14, 10);
  }
}

/* ---------------- the lighthouse ---------------- */

function drawLighthouse(ctx, state) {
  const f = state.flags;
  // tower: warm stone with a red band, tapering upward
  ctx.fillStyle = '#d8c8a8';
  ctx.beginPath();
  ctx.moveTo(972, 566);
  ctx.lineTo(992, 190);
  ctx.lineTo(1108, 190);
  ctx.lineTo(1128, 566);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.beginPath();
  ctx.moveTo(1050, 190);
  ctx.lineTo(1108, 190);
  ctx.lineTo(1128, 566);
  ctx.lineTo(1078, 566);
  ctx.closePath();
  ctx.fill();
  // red band
  ctx.fillStyle = '#a03a34';
  ctx.beginPath();
  ctx.moveTo(982, 400);
  ctx.lineTo(1000, 330);
  ctx.lineTo(1100, 330);
  ctx.lineTo(1118, 400);
  ctx.closePath();
  ctx.fill();
  // stone courses
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let y = 230; y < 560; y += 42) {
    ctx.beginPath();
    ctx.moveTo(986 - (566 - y) * 0.02, y);
    ctx.lineTo(1114 + (566 - y) * 0.02, y);
    ctx.stroke();
  }
  // a small tower window
  ctx.fillStyle = '#3a2e1e';
  ctx.fillRect(1038, 300, 24, 30);
  ctx.fillStyle = state.beam > 0.1 ? '#ffd98a' : '#2a2438';
  ctx.fillRect(1042, 304, 16, 22);

  // lamp room: brass frame, glass, dome
  const lampX = 972;
  const lampY = 96;
  const lampW = 156;
  const lampH = 94;
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(lampX - 8, lampY - 8, lampW + 16, lampH + 8);
  // glass — dark until lit
  const glow = state.beam;
  const glass = ctx.createLinearGradient(lampX, lampY, lampX, lampY + lampH);
  if (glow > 0.05) {
    glass.addColorStop(0, `rgba(255, 240, 170, ${0.55 + 0.45 * glow})`);
    glass.addColorStop(1, `rgba(255, 190, 80, ${0.55 + 0.45 * glow})`);
  } else {
    glass.addColorStop(0, '#2a2438');
    glass.addColorStop(1, '#171226');
  }
  ctx.fillStyle = glass;
  ctx.fillRect(lampX, lampY, lampW, lampH);
  // brass mullions
  ctx.fillStyle = '#d9a441';
  for (let i = 1; i < 4; i++) ctx.fillRect(lampX + (lampW / 4) * i - 2, lampY, 4, lampH);
  ctx.fillRect(lampX, lampY + lampH / 2 - 2, lampW, 4);
  // the lamp itself inside
  ctx.fillStyle = glow > 0.05 ? '#fff3b0' : '#4a3a2a';
  ctx.beginPath();
  ctx.arc(1050, lampY + lampH / 2, 18, 0, Math.PI * 2);
  ctx.fill();
  if (glow > 0.05) {
    ctx.fillStyle = `rgba(255, 240, 170, ${0.5 * glow})`;
    ctx.beginPath();
    ctx.arc(1050, lampY + lampH / 2, 30 + Math.sin(state.time * 3) * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // dome roof
  ctx.fillStyle = '#a03a34';
  ctx.beginPath();
  ctx.moveTo(lampX - 12, lampY - 8);
  ctx.quadraticCurveTo(1050, lampY - 62, lampX + lampW + 12, lampY - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(1050, lampY - 52, 5, 0, Math.PI * 2);
  ctx.fill();

  // the beam, sweeping slowly across the bay
  if (glow > 0.03) {
    const cx = 1050;
    const cy = lampY + lampH / 2;
    const ang = state.beamAngle;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const beamGrad = ctx.createLinearGradient(cx, cy, cx + 900 * Math.cos(ang), cy + 900 * Math.sin(ang));
    beamGrad.addColorStop(0, `rgba(255, 230, 140, ${0.55 * glow})`);
    beamGrad.addColorStop(1, 'rgba(255, 230, 140, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const spread = 0.16;
    ctx.lineTo(cx + 900 * Math.cos(ang - spread), cy + 900 * Math.sin(ang - spread));
    ctx.lineTo(cx + 900 * Math.cos(ang + spread), cy + 900 * Math.sin(ang + spread));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawFireflies(ctx, state) {
  for (const fl of state.fireflies) {
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 1.6 + fl.phase));
    const x = fl.x + Math.sin(state.time * 0.7 + fl.phase) * 10;
    const y = fl.y + Math.cos(state.time * 0.9 + fl.phase) * 6;
    ctx.fillStyle = `rgba(190, 255, 140, ${glow})`;
    ctx.beginPath();
    ctx.arc(x, y, fl.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(190, 255, 140, ${glow * 0.25})`;
    ctx.beginPath();
    ctx.arc(x, y, fl.r * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ---------------- hotspots ---------------- */

function drawHotspotMarkers(ctx, state) {
  state.sparkle += 0.03;
  for (const h of HOTSPOTS) {
    const r = h.rect;
    const cx = r.x + r.w / 2;
    const cy = r.y + 8;
    // a pulsing glint above each hotspot so it reads as usable
    const pulse = 0.5 + 0.5 * Math.sin(state.sparkle * 2 + cx);
    ctx.fillStyle = `rgba(255, 220, 130, ${0.35 + 0.5 * pulse})`;
    ctx.beginPath();
    ctx.arc(cx, cy, 3 + pulse * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 220, 130, ${0.4 + 0.4 * pulse})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 8 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();

    if (state.hover === h.id) {
      // hovered: a warm outline and a label naming what it does
      ctx.strokeStyle = '#ffd982';
      ctx.lineWidth = 3;
      ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
      const label = h.label(state);
      ctx.font = 'bold 17px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(VIEW_W - tw - 28, cx - tw / 2 - 10));
      const ly = r.y + r.h + 26;
      ctx.fillStyle = 'rgba(12, 10, 26, 0.88)';
      ctx.beginPath();
      ctx.roundRect(lx, ly - 20, tw + 20, 28, 7);
      ctx.fill();
      ctx.fillStyle = '#ffd982';
      ctx.fillText(label, lx + 10, ly);
    }
  }
}

/* ---------------- UI: dialogue, inventory, top bar ---------------- */

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawDialogueBar(ctx, state) {
  // panel
  ctx.fillStyle = 'rgba(10, 8, 24, 0.82)';
  ctx.fillRect(0, DIALOGUE_Y, VIEW_W, INVENTORY_Y - DIALOGUE_Y);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, DIALOGUE_Y, VIEW_W, 2);

  if (state.dialogue) {
    const d = state.dialogue;
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillStyle = '#ffd982';
    ctx.fillText(d.speaker, 48, DIALOGUE_Y + 28);
    ctx.font = '22px Georgia, serif';
    ctx.fillStyle = '#f5efe0';
    const lines = wrapText(ctx, d.text, VIEW_W - 160);
    lines.forEach((line, i) => ctx.fillText(line, 48, DIALOGUE_Y + 58 + i * 28));
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#b8a888';
    ctx.fillText('click to continue ▸', VIEW_W - 170, DIALOGUE_Y + 66);
  } else {
    // idle hint — keeps the bar from ever looking empty
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillStyle = '#b8a888';
    ctx.fillText(
      state.flags.won
        ? 'The lamp burns. Marrow Bay is safe tonight.'
        : 'Click the lamp, Old Tomas, or the cellar door — Wren will walk over and see to it.',
      48,
      DIALOGUE_Y + 50,
    );
  }
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#1c1420';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, VIEW_H - INVENTORY_Y);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, 2);

  // hint on the left
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#b8a888';
  const sel = selectedItem(state);
  const hint = sel ? `${sel.name} — ${sel.hint}` : 'Inventory — click an item, then click where to use it.';
  const hintLines = wrapText(ctx, hint, 360);
  hintLines.forEach((line, i) => ctx.fillText(line, 24, INVENTORY_Y + 28 + i * 19));

  // slots
  const slots = inventorySlots(state);
  slots.forEach((slot, i) => {
    const item = slot.item;
    const isSel = state.selected === item.id;
    const isHover = state.hoverSlot === i;
    ctx.fillStyle = isSel ? '#3a2c12' : '#2a2030';
    ctx.strokeStyle = isSel ? '#ffd982' : isHover ? '#c8b078' : '#5a4a5a';
    ctx.lineWidth = isSel ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, item.id, slot.x + 30, slot.y + 28, state.time);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = isSel ? '#ffd982' : '#e8ddc8';
    ctx.fillText(item.name, slot.x + 52, slot.y + 33);
    if (isSel) {
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = '#ffd982';
      ctx.fillText('in hand', slot.x + 52, slot.y + 50);
    }
  });
}

function drawTopBar(ctx, state) {
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = 'rgba(245, 239, 224, 0.9)';
  ctx.fillText('The Last Light of Marrow Bay', 24, 34);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(184, 168, 136, 0.9)';
  const mins = Math.floor(state.elapsedMs / 60000);
  const secs = Math.floor((state.elapsedMs % 60000) / 1000);
  ctx.fillText(
    `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}   ·   ${state.muted ? '♪ muted (M)' : '♪ on (M)'}`,
    VIEW_W - 190,
    34,
  );
}

/* ---------------- ending ---------------- */

function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(8, 6, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const pw = 640;
  const ph = 300;
  const px = (VIEW_W - pw) / 2;
  const py = 170;
  ctx.fillStyle = '#14102a';
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillStyle = '#ffd982';
  ctx.fillText('The Light Burns Again', VIEW_W / 2, py + 70);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#f5efe0';
  ctx.fillText('The lamp sweeps the bay. The night tide can come —', VIEW_W / 2, py + 118);
  ctx.fillText('Marrow Bay will see it coming.', VIEW_W / 2, py + 146);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = '#ffd982';
  ctx.fillText(
    `Time ${formatTime(state.flags.endingAt)}   ·   Score ${state.score}   ·   Wrong tries ${state.wrongUses}`,
    VIEW_W / 2,
    py + 200,
  );
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#b8a888';
  ctx.fillText('Press R to play again', VIEW_W / 2, py + 248);
  ctx.textAlign = 'left';
}
