// audio.js — tiny synthesized sound effects (WebAudio, no audio files).
// A soft two-note chime for a find, a low thud for a wrong guess, and a
// little arpeggio when a level is complete. Everything is guarded so the
// game stays silent rather than broken where audio is unavailable.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

export const sfx = {
  click: () => tone(660, 0, 0.08, 'triangle', 0.06),
  found: () => { tone(880, 0, 0.22, 'sine', 0.13); tone(1318, 0.09, 0.3, 'sine', 0.11); },
  wrong: () => tone(146, 0, 0.22, 'sawtooth', 0.05),
  hint: () => { tone(1046, 0, 0.16, 'triangle', 0.09); tone(1046, 0.18, 0.16, 'triangle', 0.07); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.12)),
  unlock: () => { tone(784, 0, 0.2, 'triangle', 0.1); tone(1174, 0.12, 0.32, 'triangle', 0.1); },
};
