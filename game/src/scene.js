// scene.js — the game state and the three hotspots of Marrow Bay.
// One clear job: hold what is true about the world right now (flags,
// Wren's position, dialogue, inventory, selection) and describe the
// clickable places in it. Puzzles, painting and input live elsewhere.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 566; // where Wren's feet walk
export const DIALOGUE_Y = 566; // dialogue bar top
export const INVENTORY_Y = 652; // inventory strip top

/** A fresh game state. Nothing here is read from anywhere else. */
export function createState() {
  return {
    time: 0, // seconds since the game started (pauses on the ending screen)
    elapsedMs: 0,
    steps: 0, // hotspot visits, counted for the ending score
    wrongUses: 0, // wrong item-on-hotspot tries
    startedAt: 0,
    wren: {
      x: 430, // feet position on the ground line
      y: GROUND_Y,
      targetX: null, // walking toward this x, or null when idle
      dir: 1, // 1 facing right, -1 facing left
      walking: false,
      bob: 0, // walk-cycle phase
      acting: false, // mid-action (kneel / reach) animation timer
      actT: 0,
    },
    flags: {
      metTomas: false, // Tomas has told you what the lamp needs
      tomasTalks: 0, // how many conversations you have had with him
      cellarOpen: false,
      hasOil: false, // the oil can is in your inventory
      lampOiled: false,
      lampLit: false,
      won: false,
    },
    inventory: [
      { id: 'key', name: 'Brass Key', hint: 'Old, heavy, warm from your pocket.' },
      { id: 'fireflies', name: 'Jar of Fireflies', hint: 'A dozen small lights, patient and green.' },
    ],
    selected: null, // id of the inventory item picked up, or null
    dialogue: null, // { speaker, text } currently shown, or null
    queue: [], // dialogue lines waiting to be shown
    pending: null, // { hotspotId, itemId } — run when Wren arrives
    hover: null, // hotspot id under the mouse, or null
    hoverSlot: -1, // inventory slot under the mouse, or -1
    beam: 0, // 0..1 lamp-beam strength (animates up when lit)
    beamAngle: -0.5, // the beam sweeps slowly across the bay
    fireflies: makeFireflies(),
    sparkle: 0, // hotspot glint pulse phase
    muted: false,
    endingAt: 0, // ms timestamp when the lamp was lit
    score: 0,
    statusText: '',
  };
}

/** Fireflies drifting over the grass — positions and phases. */
function makeFireflies() {
  const out = [];
  const spots = [
    [180, 520], [260, 540], [340, 500], [700, 530], [820, 545],
    [880, 510], [420, 545], [90, 470], [1050, 520], [620, 505],
  ];
  for (let i = 0; i < spots.length; i++) {
    out.push({ x: spots[i][0], y: spots[i][1], phase: i * 0.9, r: 2 + (i % 3) });
  }
  return out;
}

/**
 * The three hotspots. Each has a screen rect, the ground x Wren walks to,
 * a short label for the cursor tooltip, and a hint shown when hovered.
 * The lamp hangs high in the tower; Tomas sits on the dock; the cellar
 * door is set into the cottage wall.
 */
export const HOTSPOTS = [
  {
    id: 'lamp',
    name: 'Brass Lamp',
    rect: { x: 948, y: 30, w: 232, h: 178 },
    groundX: 1010,
    label: (s) =>
      s.flags.lampLit ? 'Brass Lamp — burning bright'
      : s.flags.lampOiled ? 'Brass Lamp — oiled, needs a flame'
      : 'Brass Lamp — dark and dry',
  },
  {
    id: 'tomas',
    name: 'Old Tomas',
    rect: { x: 96, y: 400, w: 236, h: 172 },
    groundX: 330,
    label: (s) =>
      s.flags.metTomas ? 'Old Tomas — talk again' : 'Old Tomas — the fisherman',
  },
  {
    id: 'cellar',
    name: 'Cellar Door',
    rect: { x: 520, y: 428, w: 150, h: 138 },
    groundX: 595,
    label: (s) =>
      s.flags.cellarOpen
        ? (s.flags.hasOil ? 'Cellar Door — open, empty now' : 'Cellar Door — open, something inside')
        : 'Cellar Door — locked',
  },
];

/** The hotspot whose rect contains (x, y), or null. */
export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

/** Inventory slot rects, laid out in the strip at the bottom. */
export function inventorySlots(state) {
  const slots = [];
  const slotW = 150;
  const totalW = state.inventory.length * slotW + (state.inventory.length - 1) * 12;
  let x = (VIEW_W - totalW) / 2;
  for (let i = 0; i < state.inventory.length; i++) {
    slots.push({ x, y: INVENTORY_Y + 8, w: slotW, h: 56, item: state.inventory[i] });
    x += slotW + 12;
  }
  return slots;
}

/** The inventory slot under (x, y), or -1. */
export function slotAt(state, x, y) {
  const slots = inventorySlots(state);
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return i;
  }
  return -1;
}
