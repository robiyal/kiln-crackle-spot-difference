// Tiny WebAudio synth: ceramic tap on a find, low crackle on a miss, a warm
// chord when the gold vein completes. No audio files, no network.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + when;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playFind(combo) {
  tone(880 + combo * 60, 0.22, 'sine', 0.16);
  tone(1320 + combo * 60, 0.3, 'triangle', 0.1, 0.05);
}

export function playMiss() {
  tone(140, 0.28, 'sawtooth', 0.08);
  tone(96, 0.36, 'square', 0.05, 0.04);
}

export function playComplete() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, 'triangle', 0.13, i * 0.11));
}
