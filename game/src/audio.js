// Synthesized sound: every effect is oscillators and filtered noise,
// no audio files. Muted state persists in localStorage.
let ctx = null;
let muted = false;
try { muted = localStorage.getItem('ember-deck-muted') === '1'; } catch (e) { /* private mode */ }
export function isMuted() { return muted; }
export function setMuted(value) {
  muted = !!value;
  try { localStorage.setItem('ember-deck-muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
}
function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.14, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noiseBurst(dur, freq, gain = 0.12, delay = 0) {
  if (muted) return;
  const ac = ensureCtx(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}
export const sfx = {
  card() { noiseBurst(0.16, 1800, 0.07); tone(520, 0.12, 'triangle', 0.05, 880); },
  hit(big = false) { noiseBurst(big ? 0.3 : 0.16, 320, big ? 0.22 : 0.14); tone(big ? 90 : 140, 0.22, 'sine', 0.2, 45); },
  block() { tone(340, 0.14, 'square', 0.05, 260); noiseBurst(0.08, 2400, 0.05); },
  burn() { noiseBurst(0.35, 900, 0.1); tone(220, 0.3, 'sawtooth', 0.04, 90); },
  frost() { tone(1400, 0.25, 'sine', 0.07, 700); tone(2100, 0.18, 'sine', 0.04, 1200, 0.05); },
  coin() { tone(1180, 0.09, 'square', 0.05); tone(1560, 0.16, 'square', 0.05, null, 0.07); },
  potion() { tone(600, 0.2, 'sine', 0.09, 1100); },
  death() { tone(320, 0.55, 'sawtooth', 0.08, 55); noiseBurst(0.4, 500, 0.08); },
  hurt() { tone(200, 0.2, 'sawtooth', 0.1, 110); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, 'triangle', 0.1, null, i * 0.17)); },
  select() { tone(740, 0.07, 'triangle', 0.05); },
  turn() { tone(440, 0.14, 'triangle', 0.07, 660); },
};
