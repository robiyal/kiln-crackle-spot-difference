// KilnAudioSynth: every sound is synthesized in the browser, no audio files.
// A found flaw rings a porcelain chime that climbs with the combo, gold pours with
// a soft liquid shimmer, a miss cracks dry and low, and the kiln rumbles louder
// as the heat simulation climbs toward overfiring.

export class KilnAudioSynth {
  constructor() {
    this.context = null;
    this.master = null;
  }

  ensureContext() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return this.context;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    this.context = new AudioCtor();
    this.master = this.context.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.context.destination);
    return this.context;
  }

  tone(frequency, seconds, type, gainValue, slideTo) {
    const context = this.ensureContext();
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.02);
  }

  noiseBurst(seconds, filterFrequency, gainValue) {
    const context = this.ensureContext();
    if (!context) return;
    const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFrequency;
    const gain = context.createGain();
    gain.gain.value = gainValue;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start();
  }

  playFindChime(combo) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const note = scale[Math.min(combo - 1, scale.length - 1)] || scale[0];
    this.tone(note, 0.55, 'sine', 0.32);
    this.tone(note * 2, 0.32, 'sine', 0.12);
    this.noiseBurst(0.35, 3200, 0.05);
  }

  playMissCrack() {
    this.noiseBurst(0.22, 700, 0.30);
    this.tone(140, 0.30, 'triangle', 0.22, 70);
  }

  playHintShimmer() {
    this.tone(1318.5, 0.4, 'sine', 0.14, 1760);
  }

  playCompletionChord() {
    for (const note of [523.25, 659.25, 783.99, 1046.5]) {
      this.tone(note, 1.1, 'sine', 0.20);
    }
    this.noiseBurst(0.8, 4200, 0.05);
  }

  playOverfireRumble() {
    this.tone(64, 1.2, 'sawtooth', 0.20, 42);
    this.noiseBurst(1.0, 240, 0.22);
  }
}
