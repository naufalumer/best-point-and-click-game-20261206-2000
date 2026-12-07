// Synthesised sound for The Last Light of Gull Rock.
// No audio files: every effect is a WebAudio oscillator or a short
// filtered noise burst, built when the player first interacts. M mutes.
// Everything is guarded, so a browser without audio still plays fine.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.seaNodes = null;
  }

  // Create the context on a real gesture; callers never need to care.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.startSeaWash();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // A quiet, looping sea wash: two detuned sines breathing slowly.
  startSeaWash() {
    if (!this.ctx || this.seaNodes) return;
    try {
      const ctx = this.ctx;
      const gain = ctx.createGain();
      gain.gain.value = 0.035;
      gain.connect(ctx.destination);
      const o1 = ctx.createOscillator();
      o1.type = 'sine';
      o1.frequency.value = 96;
      const o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.value = 144.5;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.09;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.02;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      o1.connect(gain);
      o2.connect(gain);
      o1.start();
      o2.start();
      lfo.start();
      this.seaNodes = { gain, o1, o2, lfo };
    } catch {
      this.seaNodes = null;
    }
  }

  tone(freq, dur, type, vol, when = 0) {
    if (!this.ctx || this.muted) return;
    try {
      const ctx = this.ctx;
      const t0 = ctx.currentTime + when;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Silence is better than a crash.
    }
  }

  // Short filtered noise burst, for sparks, splashes and footsteps.
  burst(dur, vol, freq) {
    if (!this.ctx || this.muted) return;
    try {
      const ctx = this.ctx;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      filter.Q.value = 0.8;
      const gain = ctx.createGain();
      gain.gain.value = vol;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // Silence is better than a crash.
    }
  }

  click() { this.tone(660, 0.06, 'triangle', 0.08); }
  step() { this.burst(0.05, 0.05, 300); }
  pickup() { this.tone(520, 0.09, 'triangle', 0.1); this.tone(780, 0.12, 'triangle', 0.08, 0.07); }
  unlock() { this.tone(392, 0.1, 'square', 0.05); this.tone(523, 0.16, 'square', 0.05, 0.09); }
  pour() { this.burst(0.45, 0.09, 900); }
  sparkFail() { this.burst(0.08, 0.12, 2400); }
  spark() { this.burst(0.12, 0.14, 3200); this.tone(1180, 0.25, 'sine', 0.07, 0.02); }
  talk() { this.tone(220, 0.07, 'triangle', 0.05); }
  win() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.09, i * 0.14));
  }
}
