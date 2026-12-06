// audio.js — every sound in the game, synthesised live with WebAudio.
// One clear job: waves, a slow music loop, footsteps and small effects.
// No audio files are loaded; nothing here touches the network. Audio
// starts on the first pointer gesture, as browsers require.

let ctx = null;
let master = null;
let musicGain = null;
let started = false;
let muted = false;
let nextNoteAt = 0;
let noteIndex = 0;

// A slow, wistful loop in A minor pentatonic — one soft triangle note
// every 0.55 s, drifting over a low pad.
const MELODY = [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63, 196.0, 220.0, 261.63, 329.63];
const PAD_FREQS = [110.0, 164.81, 220.0];

/** Create the context on the first user gesture. Safe to call often. */
export function ensureAudio() {
  if (started) {
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    startWaves();
    startPad();
    nextNoteAt = ctx.currentTime + 0.3;
    started = true;
  } catch {
    // No audio on this browser — the game plays on silently.
    ctx = null;
  }
}

/** Toggle the mute. Returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  if (master && ctx) master.gain.setValueAtTime(muted ? 0 : 0.5, ctx.currentTime);
  return muted;
}

/** True once audio has been started (after the first gesture). */
export function audioStarted() {
  return started;
}

/** A soft triangle-wave note with a slow decay. */
function note(freq, at, dur, vol) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(vol, at + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.1);
}

/** Called every frame: schedule melody notes just ahead of time. */
export function updateMusic() {
  if (!ctx || !started || muted) return;
  while (nextNoteAt < ctx.currentTime + 0.25) {
    note(MELODY[noteIndex % MELODY.length], nextNoteAt, 1.1, 0.10);
    noteIndex += 1;
    nextNoteAt += 0.55;
  }
}

/** Looping filtered noise, swelling like waves on the shingle. */
function startWaves() {
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  lfo.start();
}

/** A low, warm pad under the melody. */
function startPad() {
  musicGain = ctx.createGain();
  musicGain.gain.value = 0.035;
  musicGain.connect(master);
  for (const freq of PAD_FREQS) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.detune.value = (Math.random() - 0.5) * 6;
    osc.connect(musicGain);
    osc.start();
  }
}

/** A short UI blip. */
export function playClick() {
  if (!ctx || !started) return;
  note(660, ctx.currentTime, 0.12, 0.12);
}

/** A soft footstep tick, called on each walk-bob peak. */
export function playStep() {
  if (!ctx || !started) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, t);
  osc.frequency.exponentialRampToValueAtTime(70, t + 0.08);
  gain.gain.setValueAtTime(0.10, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + 0.1);
}

/** The cellar lock turning: two low clicks. */
export function playUnlock() {
  if (!ctx || !started) return;
  const t = ctx.currentTime;
  note(180, t, 0.15, 0.18);
  note(240, t + 0.12, 0.2, 0.18);
}

/** Oil pouring: a descending filtered sweep. */
export function playPour() {
  if (!ctx || !started) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(300, t);
  osc.frequency.exponentialRampToValueAtTime(90, t + 0.7);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 500;
  gain.gain.setValueAtTime(0.06, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + 0.8);
}

/** A small splash when the oil can is found. */
export function playSplash() {
  if (!ctx || !started) return;
  const t = ctx.currentTime;
  note(520, t, 0.2, 0.10);
  note(390, t + 0.1, 0.25, 0.10);
}

/** The win chime: a rising little arpeggio, twice. */
export function chime() {
  if (!ctx || !started) return;
  const t = ctx.currentTime;
  const seq = [523.25, 659.25, 783.99, 1046.5];
  seq.forEach((f, i) => note(f, t + i * 0.14, 0.9, 0.14));
  seq.forEach((f, i) => note(f, t + 0.8 + i * 0.14, 1.2, 0.10));
}
