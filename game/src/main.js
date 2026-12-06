// main.js — boot, the game loop, and screenshot staging.
// One clear job: start the game, run one frame at a time (time, walking,
// the lamp beam, music, drawing), and stage the four screenshot states
// the maker captures with ?shot=1..4. The game itself lives in the
// other modules; this file only wires them together.

import { createState, VIEW_W, VIEW_H } from './scene.js';
import { draw } from './art.js';
import { updateWren, isIdle } from './character.js';
import { attachInput, runPending } from './input.js';
import { openingLines, say } from './dialogue.js';
import { addItem, ITEM_DEFS, removeItem } from './inventory.js';
import { scoreFor } from './puzzles.js';
import { updateMusic } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = createState();
// Exposed for playtesting and debugging (read-only use in tests).
window.__marrowBay = state;
const frameStep = attachInput(canvas, state);

let lastT = performance.now();
let lastDialogue = null;

/** Fit the 1280x720 canvas into the window, keeping its aspect. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

/**
 * Stage a screenshot state from ?shot=N. These are real states of the
 * game, reached by setting the same flags a playthrough would set —
 * never a separate render path. The game plays identically with or
 * without a shot parameter.
 */
function stageShot(shot) {
  const f = state.flags;
  if (shot === '1') {
    // Opening: Wren mid-scene, the narration up, key and fireflies in hand.
    state.wren.x = 380;
    openingLines(state);
  } else if (shot === '2') {
    // Mid-game: Tomas has told you the job, the cellar is open, oil in hand.
    f.metTomas = true;
    f.tomasTalks = 1;
    f.cellarOpen = true;
    f.hasOil = true;
    addItem(state, ITEM_DEFS.oil);
    state.wren.x = 330;
    state.wren.dir = -1;
    say(state, [
      { speaker: 'Old Tomas', text: 'Cellar’s open, good. The oil can’s in there — don’t spill a drop.' },
    ]);
  } else if (shot === '3') {
    // The lamp, oiled and waiting for its flame.
    f.metTomas = true;
    f.tomasTalks = 2;
    f.cellarOpen = true;
    f.hasOil = true;
    f.lampOiled = true;
    removeItem(state, 'oil');
    state.wren.x = 1010;
    state.wren.dir = 1;
    say(state, [
      { speaker: 'Wren', text: 'Oiled and ready. It needs a living flame now — something gentle.' },
    ]);
  } else if (shot === '4') {
    // The ending: the lamp lit, the beam sweeping, the score on screen.
    f.metTomas = true;
    f.tomasTalks = 3;
    f.cellarOpen = true;
    f.hasOil = true;
    f.lampOiled = true;
    f.lampLit = true;
    f.won = true;
    state.wrongUses = 1; // wrongUses lives on the state, not the flags — see puzzles.js
    f.endingAt = 272000; // 4:32 — the time this staged run took
    state.elapsedMs = 272000;
    state.beam = 1;
    removeItem(state, 'fireflies');
    removeItem(state, 'oil');
    state.wren.x = 1010;
    state.wren.dir = 1;
    state.score = scoreFor(state);
    say(state, [
      { speaker: 'Old Tomas', text: 'There she is! The Last Light of Marrow Bay, burning again!' },
    ]);
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot);
} else {
  openingLines(state);
}

/** One frame: advance time, walking, the beam, then draw everything. */
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  state.time += dt;
  if (!state.flags.won) state.elapsedMs += dt * 1000;

  updateWren(state, dt);
  if (state.pending && isIdle(state)) runPending(state);

  // the beam grows in once lit and sweeps slowly across the bay
  const targetBeam = state.flags.lampLit ? 1 : 0;
  state.beam += (targetBeam - state.beam) * Math.min(1, dt * 1.5);
  state.beamAngle = Math.PI + Math.sin(state.time * 0.25) * 0.3;

  updateMusic();
  frameStep();
  draw(ctx, state);

  // keep the screen-reader status line in step with the dialogue
  if (state.dialogue !== lastDialogue) {
    lastDialogue = state.dialogue;
    statusEl.textContent = state.dialogue
      ? `${state.dialogue.speaker}: ${state.dialogue.text}`
      : 'Marrow Bay. The lighthouse lamp is out.';
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
