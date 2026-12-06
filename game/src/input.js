// input.js — mouse input, the cursor, and walk-then-use.
// One clear job: turn pointer events into game actions. Clicking a
// hotspot sends Wren walking to it; she acts only when she arrives, so
// walking and using always answer at once. Hovering a hotspot changes
// the cursor and shows what it does.

import { hotspotAt, slotAt, HOTSPOTS } from './scene.js';
import { walkTo, isIdle } from './character.js';
import { nextLine, isTalking } from './dialogue.js';
import { toggleSelect } from './inventory.js';
import { useHotspot } from './puzzles.js';
import { ensureAudio, playClick, playStep, toggleMute } from './audio.js';

/** Wire the canvas up. `state` is the shared game state. */
export function attachInput(canvas, state) {
  let lastStepBob = 0;

  /** Map a pointer event to game coordinates (the canvas is 1280x720). */
  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) / r.width) * 1280,
      y: ((ev.clientY - r.top) / r.height) * 720,
    };
  }

  canvas.addEventListener('pointermove', (ev) => {
    const p = toGame(ev);
    const h = hotspotAt(p.x, p.y);
    state.hover = h ? h.id : null;
    state.hoverSlot = slotAt(state, p.x, p.y);
    updateCursor(canvas, state);
  });

  canvas.addEventListener('pointerdown', (ev) => {
    ensureAudio();
    const p = toGame(ev);
    handleClick(state, p.x, p.y);
    updateCursor(canvas, state);
  });

  canvas.addEventListener('pointerleave', () => {
    state.hover = null;
    state.hoverSlot = -1;
    canvas.style.cursor = 'default';
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'm' || ev.key === 'M') {
      state.muted = toggleMute();
    }
    if ((ev.key === 'r' || ev.key === 'R') && state.flags.won) {
      window.location.reload();
    }
    if (ev.key === 'Escape') state.selected = null;
  });

  // Footstep sounds, timed to the walk cycle.
  return function onFrame() {
    if (state.wren.walking) {
      const phase = Math.floor(state.wren.bob / Math.PI);
      if (phase !== lastStepBob) {
        lastStepBob = phase;
        playStep();
      }
    }
  };
}

/** The cursor: a hand over hotspots, a pointer over inventory, default elsewhere. */
function updateCursor(canvas, state) {
  if (state.hover) {
    canvas.style.cursor = 'pointer';
  } else if (state.hoverSlot >= 0) {
    canvas.style.cursor = 'pointer';
  } else {
    canvas.style.cursor = 'default';
  }
}

/**
 * One click, in priority order:
 * 1. a dialogue line is up — advance it;
 * 2. an inventory slot — pick the item up / put it down;
 * 3. a hotspot — walk there, then use it (with the picked-up item, if any);
 * 4. anywhere else — walk there.
 */
function handleClick(state, x, y) {
  if (isTalking(state)) {
    nextLine(state);
    playClick();
    return;
  }

  const slot = slotAt(state, x, y);
  if (slot >= 0) {
    const item = state.inventory[slot];
    if (item) {
      toggleSelect(state, item.id);
      playClick();
    }
    return;
  }

  const h = hotspotAt(x, y);
  if (h) {
    const itemId = state.selected;
    state.selected = null;
    state.pending = { hotspotId: h.id, itemId };
    walkTo(state, h.groundX);
    // Already standing there: act at once, no waiting.
    if (isIdle(state)) runPending(state);
    return;
  }

  // A click on open ground: stroll there. It never cancels a pending use.
  if (y > 480 && y < 620) {
    state.pending = null;
    walkTo(state, x);
  }
}

/** Run the pending use now that Wren has arrived. */
export function runPending(state) {
  if (!state.pending) return;
  const { hotspotId, itemId } = state.pending;
  state.pending = null;
  useHotspot(state, hotspotId, itemId);
}

/** The label shown near the cursor when hovering a hotspot. */
export function hoverLabel(state) {
  if (!state.hover) return null;
  const h = HOTSPOTS.find((hot) => hot.id === state.hover);
  return h ? h.label(state) : null;
}
