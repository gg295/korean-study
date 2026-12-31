// Every sound is synthesised here, so there are no audio files to download.
// Version 3 sounds like a night train: electric chimes, rails, doors and neon.
{
let ac, out, enabled = () => true, noiseBuf;
function ctx() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    out = ac.createGain(); out.gain.value = 0.8; out.connect(comp).connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === "suspended") ac.resume();
  return ac;
}
const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
function tone(f, at = 0, { type = "sine", vol = 0.2, dur = 0.2, a = 0.004, to, bend = 0.08 } = {}) {
  const c = ctx(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + bend);
  env(g, t, a, vol, dur); o.connect(g).connect(out); o.start(t); o.stop(t + a + dur + 0.05);
}
function noise(at = 0, { vol = 0.1, dur = 0.15, from = 2000, to = 2000, q = 1, type = "bandpass", a = 0.005 } = {}) {
  const c = ctx(), t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + a + dur);
  env(g, t, a, vol, dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + a + dur + 0.05);
}
// electric chime: two detuned triangles and a bell partial
const chm = (f, at = 0, vol = 0.16) => { tone(f, at, { type: "triangle", vol, dur: 0.42 }); tone(f * 1.006, at, { type: "triangle", vol: vol * 0.7, dur: 0.42 }); tone(f * 2.76, at, { vol: vol * 0.22, dur: 0.12 }); };
const clack = (at = 0, vol = 0.12) => { noise(at, { vol, dur: 0.035, from: 900, to: 500, q: 2 }); noise(at + 0.09, { vol: vol * 0.8, dur: 0.035, from: 750, to: 400, q: 2 }); };
const SCALE = [440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568];
const S = {
  down: () => { noise(0, { vol: 0.07, dur: 0.018, from: 2600, to: 1600, q: 3 }); tone(150, 0, { type: "square", vol: 0.04, dur: 0.04, to: 90, bend: 0.03 }); },
  up: () => noise(0, { vol: 0.05, dur: 0.02, from: 4200, to: 3200, q: 3 }),
  note: i => chm(SCALE[i % SCALE.length], 0, 0.14),
  tile: i => { tone(SCALE[(i * 2) % SCALE.length], 0, { type: "square", vol: 0.045, dur: 0.07 }); noise(0, { vol: 0.05, dur: 0.02, from: 3000, to: 2000 }); },
  // a two-note arrival chime that climbs with the combo
  right: combo => { const k = Math.pow(2, Math.min(combo, 12) / 12); [[587.33, 0], [880, 0.09], [1174.7, 0.18]].forEach(([f, t]) => chm(f * k, t, 0.17)); if (combo > 2) clack(0.3, 0.07); },
  wrong: () => { tone(110, 0, { type: "sawtooth", vol: 0.09, dur: 0.16 }); tone(104, 0.02, { type: "sawtooth", vol: 0.09, dur: 0.3 }); noise(0, { vol: 0.05, dur: 0.3, from: 5000, to: 2500, q: 4 }); },
  combo: n => { noise(0, { vol: 0.13, dur: 0.6, from: 250, to: 3800, a: 0.3, q: 0.7 }); for (let i = 0; i < 5; i++) clack(0.1 + i * (0.16 - i * 0.02), 0.09); tone(330, 0.25, { type: "sawtooth", vol: 0.06, dur: 0.5, a: 0.05 }); tone(415, 0.25, { type: "sawtooth", vol: 0.06, dur: 0.5, a: 0.05 }); [0, 4, 7, 12].forEach((s, i) => chm(440 * Math.pow(2, (s + Math.min(n, 12) / 2) / 12), 0.35 + i * 0.06, 0.13)); },
  whoosh: () => { noise(0, { vol: 0.12, dur: 0.24, from: 1400, to: 300, a: 0.06, q: 0.8 }); clack(0.12, 0.07); },
  // doors: a short bell, then air and a soft thud
  doors: () => { chm(784, 0, 0.1); chm(659, 0.13, 0.1); noise(0.08, { vol: 0.13, dur: 0.34, from: 5200, to: 1800, a: 0.04, q: 0.5 }); tone(85, 0.42, { vol: 0.3, dur: 0.14, to: 48, bend: 0.1 }); noise(0.66, { vol: 0.1, dur: 0.32, from: 1800, to: 5000, a: 0.03, q: 0.5 }); },
  tick: i => noise(0, { vol: 0.05, dur: 0.012, from: 2200 + (i || 0) * 60, to: 1800, q: 5 }),
  fanfare: () => [[523, 0], [659, 0.13], [784, 0.26], [1046, 0.39], [784, 0.56], [1046, 0.69], [1318, 0.86]].forEach(([f, t]) => { chm(f, t, 0.17); tone(f / 4, t, { type: "sawtooth", vol: 0.04, dur: 0.18 }); }),
  print: () => { for (let i = 0; i < 9; i++) noise(i * 0.075, { vol: 0.07, dur: 0.045, from: 1500 + (i % 2) * 700, to: 1300, q: 3 }); },
  stamp: () => { tone(120, 0, { vol: 0.42, dur: 0.16, to: 52, bend: 0.08 }); noise(0, { vol: 0.16, dur: 0.05, from: 900, to: 300 }); },
  crank: () => { for (let i = 0; i < 8; i++) noise(i * 0.085, { vol: 0.12, dur: 0.02, from: 1700 - i * 60, to: 900, q: 6 }); },
  capsule: () => [0, 0.16, 0.28, 0.36].forEach((t, i) => { tone(520 - i * 40, t, { vol: 0.2 - i * 0.04, dur: 0.05, to: 300, bend: 0.04 }); noise(t, { vol: 0.09 - i * 0.02, dur: 0.02, from: 2500, to: 1500 }); }),
  neon: () => { [0, 0.07, 0.19].forEach((t, i) => noise(t, { vol: 0.09, dur: 0.03, from: 6500, to: 3500, q: 2 })); tone(120, 0.19, { type: "sawtooth", vol: 0.05, dur: 0.5, a: 0.02 }); tone(240, 0.19, { type: "square", vol: 0.018, dur: 0.5, a: 0.02 }); tone(1400, 0.2, { vol: 0.05, dur: 0.25 }); },
  card: () => { tone(1850, 0, { type: "square", vol: 0.07, dur: 0.09 }); tone(2350, 0.11, { type: "square", vol: 0.06, dur: 0.12 }); },
  sparkle: () => [1174, 1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.07, { type: "triangle", vol: 0.07, dur: 0.3 })),
  boing: () => { tone(300, 0, { type: "triangle", vol: 0.18, dur: 0.14, to: 620, bend: 0.09 }); tone(930, 0.1, { type: "triangle", vol: 0.08, dur: 0.16 }); },
  level: () => [440, 554, 659, 880, 1108, 1318].forEach((f, i) => { chm(f, i * 0.08, 0.16); tone(f / 2, i * 0.08, { type: "sawtooth", vol: 0.03, dur: 0.2 }); }),
  beat: () => { chm(659, 0, 0.16); clack(0.02, 0.08); }
};
window.snd = new Proxy({}, { get: (_, k) => k === "gate" ? fn => { enabled = fn; } : (...a) => { if (!enabled()) return; try { S[k](...a); } catch {} } });
}
