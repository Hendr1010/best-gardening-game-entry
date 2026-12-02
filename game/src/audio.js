// KEBUN NUSANTARA: procedural WebAudio sounds, no audio files.
// One job: one short blip per game event.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.08, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    osc.connect(g).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + dur);
  }
  return {
    toggleMute() { muted = !muted; return muted; },
    play(event) {
      if (event === 1) { tone(520, 0.12, 'triangle', 0.07); setTimeout(() => tone(660, 0.1, 'triangle', 0.05), 60); }
      else if (event === 2) { tone(300, 0.18, 'sine', 0.06); setTimeout(() => tone(240, 0.16, 'sine', 0.05), 70); }
      else if (event === 4) { tone(740, 0.1, 'triangle', 0.08); setTimeout(() => tone(980, 0.14, 'triangle', 0.08), 80); }
      else if (event === 8) { tone(880, 0.08, 'square', 0.04); setTimeout(() => tone(1174, 0.12, 'square', 0.04), 70); }
      else if (event === 16) { tone(392, 0.14, 'sine', 0.06); setTimeout(() => tone(523, 0.2, 'sine', 0.06), 120); }
      else if (event === 64) { tone(180, 0.1, 'sawtooth', 0.04); }
      else if (event === 128) { tone(523, 0.2, 'triangle', 0.08); setTimeout(() => tone(784, 0.3, 'triangle', 0.08), 150); }
    },
  };
}
