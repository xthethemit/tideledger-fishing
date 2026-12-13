// WebAudio-synthesised sound: no audio files, everything is oscillators and
// filtered noise. The context is created on the first user gesture.
let ctx = null;
let master = null;

export function ensureAudio(muted) {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
}

export function setMuted(muted) {
  if (master) master.gain.value = muted ? 0 : 0.5;
}

function tone(freqFrom, freqTo, dur, type = 'sine', vol = 0.25, delay = 0) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, filterFreq, vol = 0.2, delay = 0) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  castWhoosh() { noiseBurst(0.35, 1400, 0.16); tone(320, 720, 0.3, 'sine', 0.05); },
  plop() { tone(420, 120, 0.16, 'sine', 0.3); noiseBurst(0.12, 900, 0.14); },
  nibble() { tone(880, 660, 0.09, 'triangle', 0.12); },
  strike() { tone(220, 520, 0.14, 'triangle', 0.22); noiseBurst(0.18, 2000, 0.18); },
  reelClick() { tone(1400, 1100, 0.03, 'square', 0.045); },
  strainCreak() { tone(140, 90, 0.22, 'sawtooth', 0.07); },
  splash() { noiseBurst(0.4, 1100, 0.26); },
  lineSnap() { tone(900, 140, 0.25, 'sawtooth', 0.2); noiseBurst(0.2, 2600, 0.2); },
  catchChime(rarity) {
    const base = 523 + rarity * 60;
    [0, 4, 7, 12].forEach((semi, i) =>
      tone(base * Math.pow(2, semi / 12), base * Math.pow(2, semi / 12), 0.34, 'triangle', 0.2, i * 0.09));
  },
  coin() { tone(1320, 1320, 0.08, 'square', 0.08); tone(1760, 1760, 0.16, 'square', 0.08, 0.07); },
  buy() { tone(660, 990, 0.16, 'triangle', 0.18); },
  denied() { tone(200, 150, 0.18, 'square', 0.1); },
};
