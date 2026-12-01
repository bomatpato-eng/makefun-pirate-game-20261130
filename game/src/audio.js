// Tiny WebAudio sound effects, generated — no sound files, no network.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slide) {
    if (muted) return;
    const c = ac(); if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, c.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start(); o.stop(c.currentTime + dur);
  }
  return {
    unlock() { ac(); },
    toggleMute() { muted = !muted; return muted; },
    boom(far) { tone(far ? 70 : 90, 0.35, 'sine', far ? 0.08 : 0.2, 40); },
    hit() { tone(180, 0.15, 'square', 0.12, 90); },
    coin() { tone(880, 0.12, 'sine', 0.15); setTimeout(() => tone(1320, 0.18, 'sine', 0.15), 90); },
    sink() { tone(220, 0.5, 'sawtooth', 0.15, 55); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.18), i * 140)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.15), i * 160)); },
  };
}
