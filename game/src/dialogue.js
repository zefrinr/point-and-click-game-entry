// dialogue.js — the dialogue bar and Old Tomas's memory.
// One clear job: queue lines, show one at a time, and remember what
// Tomas has already told you so his words change after each event.

/** Push lines onto the queue and show the first one at once. */
export function say(state, lines) {
  for (const line of lines) state.queue.push(line);
  if (!state.dialogue) nextLine(state);
}

/** Show the next queued line, or clear the bar when the queue is empty. */
export function nextLine(state) {
  if (state.queue.length > 0) {
    state.dialogue = state.queue.shift();
  } else {
    state.dialogue = null;
  }
  return state.dialogue;
}

/** True while a dialogue line is on screen. */
export function isTalking(state) {
  return state.dialogue !== null;
}

/** A line Wren says to herself. */
export function wren(state, text) {
  say(state, [{ speaker: 'Wren', text }]);
}

/**
 * Tomas's lines. He remembers: the first talk teaches you the whole job,
 * later talks check your progress, and once the lamp burns he celebrates.
 * Each conversation is a short exchange, never a wall of text.
 */
export function talkToTomas(state) {
  const f = state.flags;
  f.tomasTalks += 1;
  if (f.lampLit) {
    say(state, [
      { speaker: 'Old Tomas', text: 'Look at her shine! The whole bay can see home tonight.' },
      { speaker: 'Wren', text: 'She burns steady, Tomas. The tide can come now.' },
      { speaker: 'Old Tomas', text: 'Your grandmother would be proud, keeper. She truly would.' },
    ]);
    return;
  }
  if (!f.metTomas) {
    f.metTomas = true;
    say(state, [
      { speaker: 'Old Tomas', text: 'Evening, Wren. The lamp’s been dark since the storm took the oil line.' },
      { speaker: 'Old Tomas', text: 'There’s a spare can in the cellar — but the door’s locked. Your brass key still fits, I reckon.' },
      { speaker: 'Wren', text: 'And a flame? Every match I own is damp.' },
      { speaker: 'Old Tomas', text: 'Fireflies in your jar, child. A gentle light, for a gentle lamp.' },
    ]);
    return;
  }
  if (f.lampOiled) {
    say(state, [
      { speaker: 'Old Tomas', text: 'Oil’s in, is it? Then it’s only the flame you’re missing.' },
      { speaker: 'Old Tomas', text: 'Open the jar under the lamp and let them do their work.' },
    ]);
    return;
  }
  if (f.cellarOpen) {
    say(state, [
      { speaker: 'Old Tomas', text: 'Cellar’s open, good. The oil can’s in there — don’t spill a drop.' },
      { speaker: 'Old Tomas', text: 'Then it’s the fireflies. They’ve waited long enough, those little lights.' },
    ]);
    return;
  }
  say(state, [
    { speaker: 'Old Tomas', text: 'Still dark up there, keeper. Oil first, then a flame.' },
    { speaker: 'Old Tomas', text: 'The cellar, the key, the jar — you know the way by now.' },
  ]);
}

/** The opening narration, shown when the game starts. */
export function openingLines(state) {
  say(state, [
    { speaker: 'Wren', text: 'Dusk over Marrow Bay — and the lighthouse lamp is out. The night tide is coming in.' },
    { speaker: 'Wren', text: 'I need oil, and I need a flame. Old Tomas will know where to start.' },
  ]);
}

/** Short lines for wrong item-on-hotspot tries. */
export const WRONG_LINES = [
  'That won’t help here.',
  'No — that’s not the way.',
  'Wren shakes her head. Not that.',
];
