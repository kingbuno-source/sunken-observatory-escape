// audio.js — every sound is synthesised with WebAudio: weighted clicks,
// dial ticks, key turns, lock bolts and the dawn chime. No audio files.

let ctx = null;
let master = null;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

function tone(freq, dur, type = 'sine', gain = 0.2, when = 0, glideTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain, filterFreq, when = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = filterFreq; filter.Q.value = 1.1;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

export const sfx = {
  hoverTick() { tone(1400, 0.03, 'sine', 0.015); },
  click() { noiseBurst(0.05, 0.25, 2400); tone(320, 0.06, 'triangle', 0.12); },
  pickup() { tone(880, 0.12, 'sine', 0.18); tone(1318, 0.18, 'sine', 0.16, 0.07); },
  select() { tone(660, 0.07, 'triangle', 0.12); },
  denied() { tone(160, 0.16, 'square', 0.07); tone(120, 0.2, 'square', 0.06, 0.09); },
  keyTurn() {
    noiseBurst(0.08, 0.3, 900); tone(210, 0.14, 'triangle', 0.18, 0.02, 140);
    noiseBurst(0.06, 0.35, 1600, 0.13); tone(520, 0.1, 'sine', 0.14, 0.14);
  },
  drawerSlide() { noiseBurst(0.35, 0.16, 500); tone(90, 0.3, 'sine', 0.1, 0, 70); },
  fuseSeat() { noiseBurst(0.05, 0.3, 3000); tone(1174, 0.25, 'sine', 0.14, 0.05); tone(1568, 0.3, 'sine', 0.1, 0.13); },
  powerHum() { tone(120, 0.7, 'sawtooth', 0.035); tone(240, 0.7, 'sine', 0.05); },
  keypadBeep(n) { tone(700 + n * 60, 0.09, 'square', 0.05); },
  keypadGood() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.22, 'sine', 0.16, i * 0.09)); },
  keypadBad() { tone(220, 0.18, 'square', 0.08); tone(185, 0.26, 'square', 0.08, 0.12); },
  dialTick() { noiseBurst(0.03, 0.22, 3200); },
  dialSet() { noiseBurst(0.07, 0.35, 1100); tone(392, 0.16, 'triangle', 0.16, 0.03); },
  bolt() { noiseBurst(0.12, 0.45, 700); tone(75, 0.3, 'sine', 0.3, 0.02, 55); noiseBurst(0.06, 0.3, 2000, 0.14); },
  crankTurn() { for (let i = 0; i < 5; i++) noiseBurst(0.05, 0.2, 800 + i * 160, i * 0.11); tone(98, 0.6, 'triangle', 0.12, 0, 130); },
  rugFold() { noiseBurst(0.3, 0.12, 350); },
  hatchCreak() { tone(140, 0.5, 'sawtooth', 0.05, 0, 210); noiseBurst(0.4, 0.1, 600); },
  paintingSwing() { tone(180, 0.4, 'sine', 0.06, 0, 120); noiseBurst(0.25, 0.08, 900); },
  clockChime() { tone(659, 0.9, 'sine', 0.14); tone(988, 0.7, 'sine', 0.06, 0.02); },
  hintChime() { tone(1046, 0.2, 'sine', 0.12); tone(1397, 0.3, 'sine', 0.1, 0.1); },
  doorOpen() {
    noiseBurst(0.9, 0.2, 300); tone(65, 1.1, 'sine', 0.28, 0, 49);
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, 'sine', 0.14, 0.35 + i * 0.16));
  },
};
