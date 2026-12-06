// character.js — Wren, the young lighthouse keeper.
// One clear job: how Wren moves (walk to a point, bob, turn) and how she
// looks (a readable silhouette: teal coat, red scarf, brass lantern hook).
// The scene draws her through drawWren; input drives her through walkTo.

import { GROUND_Y } from './scene.js';

export const WALK_SPEED = 240; // px per second — brisk, never a wait

/** Tell Wren to walk to ground x. Returns true if she has to move at all. */
export function walkTo(state, x) {
  const w = state.wren;
  if (Math.abs(x - w.x) < 4) {
    w.targetX = null;
    w.walking = false;
    return false;
  }
  w.targetX = x;
  w.walking = true;
  w.dir = x > w.x ? 1 : -1;
  return true;
}

/** Advance Wren one frame. dt is seconds. Returns true while walking. */
export function updateWren(state, dt) {
  const w = state.wren;
  if (w.acting) {
    w.actT -= dt;
    if (w.actT <= 0) w.acting = false;
    return false;
  }
  if (!w.walking || w.targetX === null) return false;
  const step = WALK_SPEED * dt;
  const dx = w.targetX - w.x;
  if (Math.abs(dx) <= step) {
    w.x = w.targetX;
    w.targetX = null;
    w.walking = false;
    w.bob = 0;
    return false;
  }
  w.x += Math.sign(dx) * step;
  w.dir = dx > 0 ? 1 : -1;
  w.bob += dt * 11; // walk-cycle phase drives the leg swing and bob
  return true;
}

/** Play a short "acting" beat (kneel / reach) once Wren arrives. */
export function act(state, seconds) {
  state.wren.acting = true;
  state.wren.actT = seconds;
}

/** True when Wren is standing still and free to do something. */
export function isIdle(state) {
  const w = state.wren;
  return !w.walking && !w.acting && w.targetX === null;
}

/**
 * Draw Wren at her feet position. She is drawn from simple shapes with a
 * strong silhouette: a teal cloak, a red scarf that flutters, dark hair
 * in a bun, and a brass hook at her belt. Walking swings her legs and
 * bobs her whole body; acting dips her into a kneel.
 */
export function drawWren(ctx, state) {
  const w = state.wren;
  const bobY = w.walking ? Math.abs(Math.sin(w.bob)) * 3 : 0;
  const kneel = w.acting ? Math.sin(Math.min(1, (0.6 - w.actT) / 0.6) * Math.PI) * 10 : 0;
  const x = w.x;
  const y = GROUND_Y - bobY + kneel * 0.4;
  const d = w.dir;
  const swing = w.walking ? Math.sin(w.bob) * 9 : 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(d, 1);

  // shadow
  ctx.fillStyle = 'rgba(8, 6, 20, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs — two dark boots swinging opposite each other
  ctx.fillStyle = '#241a2e';
  ctx.fillRect(-11 + swing, -26, 8, 26);
  ctx.fillRect(3 - swing, -26, 8, 26);
  ctx.fillStyle = '#3a2b1e';
  ctx.fillRect(-12 + swing, -4, 11, 5);
  ctx.fillRect(2 - swing, -4, 11, 5);

  // teal cloak, flaring at the hem
  ctx.fillStyle = '#1f7a72';
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.quadraticCurveTo(-20, -30, -17, -24);
  ctx.lineTo(17, -24);
  ctx.quadraticCurveTo(20, -30, 14, -72);
  ctx.quadraticCurveTo(0, -78, -14, -72);
  ctx.fill();
  // cloak shading and hem stitch
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(-14, -30, 28, 6);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-16, -26);
  ctx.lineTo(16, -26);
  ctx.stroke();

  // arm reaching forward (reaches further while acting)
  const reach = w.acting ? 10 : 0;
  ctx.strokeStyle = '#1f7a72';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -62);
  ctx.lineTo(20 + reach, -44);
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(21 + reach, -43, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // head
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -84, 11, 0, Math.PI * 2);
  ctx.fill();
  // dark hair in a bun
  ctx.fillStyle = '#2b1c22';
  ctx.beginPath();
  ctx.arc(0, -88, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-9, -92, 5, 0, Math.PI * 2);
  ctx.fill();
  // eye
  ctx.fillStyle = '#1c1420';
  ctx.beginPath();
  ctx.arc(7, -85, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // red scarf, fluttering behind
  const flutter = Math.sin(state.time * 3 + w.bob) * 3;
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(-4, -74);
  ctx.quadraticCurveTo(-20, -70 + flutter, -30, -62 + flutter);
  ctx.quadraticCurveTo(-18, -60 + flutter, -4, -66);
  ctx.closePath();
  ctx.fill();

  // brass hook at the belt
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-2, -34, 5, 0.4, Math.PI * 1.6);
  ctx.stroke();

  ctx.restore();
}
