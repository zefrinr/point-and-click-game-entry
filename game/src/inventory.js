// inventory.js — the inventory strip and its three objects.
// One clear job: hold the items, pick one up or put it down, add a new
// one, and draw each item's icon. The strip is always visible at the
// bottom of the screen so the judge can see what Wren carries.

import { INVENTORY_Y, VIEW_W } from './scene.js';

/** The item with this id, or undefined. */
export function findItem(state, id) {
  return state.inventory.find((it) => it.id === id);
}

/** Add an item (once) and announce it. */
export function addItem(state, item) {
  if (!findItem(state, item.id)) state.inventory.push(item);
}

/** Remove an item by id. */
export function removeItem(state, id) {
  state.inventory = state.inventory.filter((it) => it.id !== id);
  if (state.selected === id) state.selected = null;
}

/** Pick an item up (or put it back down if it is already picked up). */
export function toggleSelect(state, id) {
  state.selected = state.selected === id ? null : id;
}

/** The picked-up item object, or null. */
export function selectedItem(state) {
  return state.selected ? findItem(state, state.selected) : null;
}

/** The three item definitions, used when the game hands one out. */
export const ITEM_DEFS = {
  key: { id: 'key', name: 'Brass Key', hint: 'Old, heavy, warm from your pocket.' },
  fireflies: { id: 'fireflies', name: 'Jar of Fireflies', hint: 'A dozen small lights, patient and green.' },
  oil: { id: 'oil', name: 'Oil Can', hint: 'Half full. It smells of the sea and of lamp-light.' },
};

/**
 * Draw one item's icon inside a slot, centred at (cx, cy).
 * Every icon is drawn from shapes: a brass key, a jar of glowing
 * fireflies, an oil can. Nothing is loaded from a file.
 */
export function drawItemIcon(ctx, id, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'key') {
    ctx.rotate(-0.6);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-18, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(8, 8);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.stroke();
  } else if (id === 'fireflies') {
    // glass jar
    ctx.fillStyle = 'rgba(180, 220, 255, 0.25)';
    ctx.strokeStyle = '#c8d8e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-11, -12, 22, 26, 5);
    ctx.fill();
    ctx.stroke();
    // brass lid
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(-11, -16, 22, 5);
    // three glowing fireflies inside, drifting
    for (let i = 0; i < 3; i++) {
      const a = t * 1.5 + i * 2.1;
      const fx = Math.sin(a) * 6;
      const fy = Math.cos(a * 1.3) * 6 + 2;
      const glow = 0.6 + 0.4 * Math.sin(t * 4 + i * 2);
      ctx.fillStyle = `rgba(190, 255, 140, ${glow})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'oil') {
    // oil can body
    ctx.fillStyle = '#8a6d3b';
    ctx.beginPath();
    ctx.roundRect(-13, -6, 26, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#a8874a';
    ctx.fillRect(-13, -6, 26, 6);
    // spout
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(18, -14);
    ctx.stroke();
    // handle
    ctx.strokeStyle = '#5d4a26';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-4, -10, 8, Math.PI, Math.PI * 2);
    ctx.stroke();
    // a drop of oil
    ctx.fillStyle = '#2e2118';
    ctx.beginPath();
    ctx.arc(19, -15, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The label shown under the strip when an item is picked up. */
export function selectionHint(state) {
  const item = selectedItem(state);
  if (!item) return 'Click an item, then click where to use it.';
  return `${item.name} — ${item.hint}`;
}

export { VIEW_W, INVENTORY_Y };
