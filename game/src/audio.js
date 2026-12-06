// Sound: every effect is synthesised with WebAudio — no audio files, no network.
// A soft click for walking, a chime for picking something up, a tick for the clock,
// and a twelve-stroke bell for the win. Silent until the first click (browsers
// require a user gesture before audio starts).
let context = null;
let muted = false;

function audioContext() {
  if (context) return context;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  context = new AudioCtx();
  return context;
}

/** Call from the first pointer/key event so later sounds are allowed. */
export function unlockAudio() {
  const ctx = audioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

/** A short sine blip at `frequency` Hz, `duration` seconds, `gain` volume. */
function blip(frequency, duration, gain, when = 0) {
  if (muted) return;
  const ctx = audioContext();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequency, start);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export function playClick() { blip(660, 0.07, 0.08); }
export function playStep() { blip(190, 0.05, 0.05); }
export function playPickup() { blip(880, 0.12, 0.1); blip(1320, 0.18, 0.08, 0.08); }
export function playTick() { blip(1200, 0.04, 0.06); }
export function playChime() { [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.35, 0.09, i * 0.09)); }
export function playDenied() { blip(220, 0.15, 0.07); blip(180, 0.2, 0.07, 0.1); }

/** Twelve bell strokes, one a second, for the clock striking midnight. */
export function playMidnightBell() {
  for (let stroke = 0; stroke < 12; stroke += 1) {
    blip(392, 0.9, 0.12, stroke * 1.0);
    blip(587, 0.7, 0.06, stroke * 1.0 + 0.02);
  }
}
