// puzzles.js — the four puzzle steps of Marrow Bay.
// One clear job: decide what happens when Wren reaches a hotspot, with
// or without an inventory item in hand. Puzzles are solved from the
// story (the right item on the right spot), never by trying everything
// on everything: wrong pairings get a gentle line and nothing else.

import { act } from './character.js';
import { say, talkToTomas, wren, WRONG_LINES } from './dialogue.js';
import { addItem, ITEM_DEFS, removeItem } from './inventory.js';
import { chime, playUnlock, playPour, playSplash } from './audio.js';

/**
 * What Wren does when she arrives at a hotspot.
 * `itemId` is the inventory item in hand, or null for a bare click.
 * Every branch ends in dialogue, a state change, or both — never silence.
 */
export function useHotspot(state, hotspotId, itemId) {
  const f = state.flags;
  state.steps += 1;

  if (hotspotId === 'tomas') return useTomas(state, itemId);
  if (hotspotId === 'cellar') return useCellar(state, itemId);
  if (hotspotId === 'lamp') return useLamp(state, itemId);
  return null;
}

function useTomas(state, itemId) {
  act(state, 0.5);
  if (itemId === 'fireflies') {
    wren(state, 'Tomas chuckles: “Save them for the lamp, child. They’re the flame.”');
    return 'wrong-kind';
  }
  if (itemId) return wrongUse(state);
  talkToTomas(state);
  return 'talk';
}

function useCellar(state, itemId) {
  const f = state.flags;
  if (itemId === 'key' && !f.cellarOpen) {
    f.cellarOpen = true;
    act(state, 0.7);
    playUnlock();
    say(state, [
      { speaker: 'Wren', text: 'The key turns with a rusty sigh. The cellar is open.' },
    ]);
    return 'unlock';
  }
  if (itemId) return wrongUse(state);
  act(state, 0.5);
  if (!f.cellarOpen) {
    wren(state, 'Locked tight. The brass key should fit — it always has.');
    return 'locked';
  }
  if (!f.hasOil) {
    f.hasOil = true;
    addItem(state, ITEM_DEFS.oil);
    playSplash();
    say(state, [
      { speaker: 'Wren', text: 'There — an oil can, still half full. Just what the lamp needs.' },
    ]);
    return 'take-oil';
  }
  wren(state, 'Nothing left in the cellar but dust and old rope.');
  return 'empty';
}

function useLamp(state, itemId) {
  const f = state.flags;
  if (f.lampLit) {
    wren(state, 'The lamp burns bright and steady. Marrow Bay is safe tonight.');
    return 'lit';
  }
  if (itemId === 'oil' && !f.lampOiled) {
    f.lampOiled = true;
    removeItem(state, 'oil');
    act(state, 0.8);
    playPour();
    say(state, [
      { speaker: 'Wren', text: 'I pour the oil in. The wick drinks it up — dark and ready.' },
    ]);
    return 'oil';
  }
  if (itemId === 'fireflies') {
    if (!f.lampOiled) {
      wren(state, 'The lamp is dry — the fireflies would have nothing to burn in. Oil first.');
      return 'too-early';
    }
    // The win: a living flame for a gentle lamp.
    f.lampLit = true;
    f.won = true;
    f.endingAt = state.elapsedMs;
    removeItem(state, 'fireflies');
    act(state, 1.0);
    chime();
    state.score = scoreFor(state);
    say(state, [
      { speaker: 'Wren', text: 'I lift the jar — and the little lights rise into the lamp like a small green dawn.' },
      { speaker: 'Old Tomas', text: 'There she is! The Last Light of Marrow Bay, burning again!' },
    ]);
    return 'win';
  }
  if (itemId) return wrongUse(state);
  act(state, 0.5);
  if (!f.lampOiled) {
    wren(state, 'The lamp is dark and dry as bone. It needs oil before anything else.');
    return 'dry';
  }
  wren(state, 'Oiled and ready. It needs a living flame now — something gentle.');
  return 'needs-flame';
}

/** A wrong pairing: a shrug, a line, a small cost to the score. */
function wrongUse(state) {
  state.wrongUses += 1;
  const line = WRONG_LINES[state.wrongUses % WRONG_LINES.length];
  wren(state, line);
  return 'wrong';
}

/**
 * Ending score: start at 1000, lose 2 a second and 25 per wrong use.
 * A clean, quick run scores near 1000; dawdling still finishes above 100.
 */
export function scoreFor(state) {
  const seconds = Math.floor(state.elapsedMs / 1000);
  return Math.max(100, 1000 - seconds * 2 - state.wrongUses * 25);
}

/** "4:32" style clock for the ending screen. */
export function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
