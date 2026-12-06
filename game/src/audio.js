// Synthesised sound, no audio files: short WebAudio blips for clicks, pickups,
// solves and the win, plus a soft sea wash that starts on the first gesture.
// Everything is guarded: no audio context, no sound, no crash (headless runs).
export function createAudio() {
  let ctx = null;
  let muted = false;
  let sea = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      const t0 = ac.currentTime + when;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch { /* sound is decoration; never break the game */ }
  }

  function startSea() {
    const ac = ensure();
    if (!ac || muted || sea) return;
    try {
      const len = ac.sampleRate * 2;
      const buffer = ac.createBuffer(1, len, ac.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
        const white = Math.random() * 2 - 1;
        last = last * 0.98 + white * 0.02; // low-passed wash, like surf
        data[i] = last * 0.5;
      }
      const src = ac.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      const g = ac.createGain();
      g.gain.value = 0.05;
      src.connect(filter).connect(g).connect(ac.destination);
      src.start();
      sea = { src, g };
    } catch { /* no sea, no problem */ }
  }

  return {
    unlock() { ensure(); startSea(); },
    click() { tone(660, 0.06, 'triangle', 0.05); },
    pickup() { tone(523, 0.09, 'sine', 0.07); tone(784, 0.12, 'sine', 0.06, 0.07); },
    solve() { tone(523, 0.1, 'sine', 0.07); tone(659, 0.1, 'sine', 0.07, 0.09); tone(784, 0.16, 'sine', 0.07, 0.18); },
    fail() { tone(220, 0.12, 'square', 0.03); },
    talk() { tone(440, 0.05, 'triangle', 0.04); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'sine', 0.08, i * 0.12));
      tone(1319, 0.4, 'sine', 0.06, 0.5);
    },
    toggleMute() {
      muted = !muted;
      if (sea) { try { sea.g.gain.value = muted ? 0 : 0.05; } catch { /* ignore */ } }
      return muted;
    },
    get muted() { return muted; },
  };
}
