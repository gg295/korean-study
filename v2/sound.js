// Every sound is synthesised here, so there are no audio files to download.
// Version 2 sounds like a toy box: marimba, plucks, pops and paper.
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
// marimba: a sine with a short, high knock on top
const mar = (f, at = 0, vol = 0.26) => { tone(f, at, { vol, dur: 0.34 }); tone(f * 3.93, at, { vol: vol * 0.28, dur: 0.06 }); };
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];
const S = {
  down: () => { tone(210, 0, { type: "triangle", vol: 0.16, dur: 0.05, to: 130, bend: 0.04 }); noise(0, { vol: 0.03, dur: 0.02, from: 3000, to: 1500 }); },
  up: () => tone(330, 0, { type: "triangle", vol: 0.13, dur: 0.06, to: 520, bend: 0.04 }),
  note: i => mar(SCALE[i % SCALE.length], 0, 0.22),
  tile: i => { mar(SCALE[(i * 2) % SCALE.length] / 2, 0, 0.18); noise(0, { vol: 0.04, dur: 0.03, from: 4000, to: 2500 }); },
  // the arpeggio climbs with the combo
  right: combo => { const k = Math.pow(2, Math.min(combo, 12) / 12); [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => mar(f * k, i * 0.065, 0.24)); tone(2093 * k, 0.28, { vol: 0.05, dur: 0.3 }); },
  wrong: () => { tone(196, 0, { type: "triangle", vol: 0.24, dur: 0.16, to: 150, bend: 0.14 }); tone(147, 0.15, { type: "triangle", vol: 0.24, dur: 0.28, to: 98, bend: 0.25 }); },
  combo: n => { noise(0, { vol: 0.07, dur: 0.3, from: 600, to: 6000, a: 0.18 }); [0, 4, 7, 12, 16].forEach((s, i) => mar(440 * Math.pow(2, (s + Math.min(n, 12) / 2) / 12), 0.12 + i * 0.05, 0.2)); },
  whoosh: () => noise(0, { vol: 0.16, dur: 0.32, from: 500, to: 3500, a: 0.12, q: 0.8 }),
  tick: i => tone(900 + (i || 0) * 24, 0, { type: "square", vol: 0.025, dur: 0.02 }),
  fanfare: () => { [[523, 0], [523, 0.12], [523, 0.24], [698, 0.36], [880, 0.52], [1046, 0.68]].forEach(([f, t]) => { mar(f, t, 0.26); tone(f / 2, t, { type: "triangle", vol: 0.1, dur: 0.2 }); }); },
  rustle: () => { for (let i = 0; i < 4; i++) noise(i * 0.05, { vol: 0.09, dur: 0.05, from: 3000 + Math.random() * 3000, to: 5000 }); },
  tear: () => noise(0, { vol: 0.24, dur: 0.24, from: 1200, to: 7000, a: 0.01, q: 0.6 }),
  sparkle: () => [1568, 2093, 2637, 3136, 4186].forEach((f, i) => tone(f, i * 0.06, { vol: 0.07, dur: 0.35 })),
  boing: () => { tone(180, 0, { type: "sine", vol: 0.24, dur: 0.24, to: 520, bend: 0.1 }); tone(520, 0.1, { vol: 0.1, dur: 0.16, to: 300, bend: 0.12 }); },
  level: () => [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => { mar(f, i * 0.08, 0.24); tone(f * 1.005, i * 0.08, { type: "square", vol: 0.03, dur: 0.2 }); }),
  beat: () => tone(440, 0, { type: "square", vol: 0.05, dur: 0.05 })
};
window.snd = new Proxy({}, { get: (_, k) => k === "gate" ? fn => { enabled = fn; } : (...a) => { if (!enabled()) return; try { S[k](...a); } catch {} } });
}
