// Confetti and page wipes.
{
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const COLORS = ["#ffd23f", "#ff3d8b", "#5aa9ff", "#4fe0a4", "#ff7a3d", "#b79bff", "#ffffff"];
let cv, g, ps = [], raf = 0, last = 0;
function setup() {
  if (!cv) { cv = document.createElement("canvas"); cv.id = "fx"; cv.setAttribute("aria-hidden", "true"); document.body.append(cv); g = cv.getContext("2d"); }
  const d = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== innerWidth * d | 0 || cv.height !== innerHeight * d | 0) { cv.width = innerWidth * d; cv.height = innerHeight * d; }
  g.setTransform(d, 0, 0, d, 0, 0);
}
function loop(t) {
  const dt = Math.min(0.04, (t - last) / 1000 || 0.016); last = t;
  g.clearRect(0, 0, innerWidth, innerHeight);
  ps = ps.filter(p => (p.life -= dt) > 0 && p.y < innerHeight + 60);
  for (const p of ps) {
    p.vy += p.gr * dt; p.vx *= 1 - 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = Math.min(1, p.life * 3);
    g.fillStyle = p.c; g.strokeStyle = "#141414"; g.lineWidth = 2;
    if (p.ch) { g.font = `${p.s * 2}px "Bagel Fat One",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 5; g.lineJoin = "round"; g.strokeText(p.ch, 0, 0); g.fillText(p.ch, 0, 0); }
    else if (p.k) { g.beginPath(); g.arc(0, 0, p.s * 0.55, 0, 7); g.fill(); g.stroke(); }
    else { const h = p.s * Math.abs(Math.cos(p.r * 1.7)) + 2; g.fillRect(-p.s / 2, -h / 2, p.s, h); g.strokeRect(-p.s / 2, -h / 2, p.s, h); }
    g.restore();
  }
  raf = ps.length ? requestAnimationFrame(loop) : (g.clearRect(0, 0, innerWidth, innerHeight), 0);
}
function burst(x, y, { n = 26, power = 480, chars = "", spread = Math.PI * 2, angle = -Math.PI / 2, gr = 1100, size = 12 } = {}) {
  if (calm()) return;
  setup();
  for (let i = 0; i < n; i++) {
    const a = angle + (Math.random() - 0.5) * spread, v = power * (0.35 + Math.random() * 0.75);
    ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - 0.5) * 12, s: size * (0.7 + Math.random() * 0.8), c: COLORS[Math.random() * COLORS.length | 0], life: 1 + Math.random() * 0.9, gr, k: Math.random() < 0.3, ch: chars && Math.random() < 0.25 ? [...chars][Math.random() * [...chars].length | 0] : "" });
  }
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
}
const rain = () => { for (const [x, a] of [[0, -1.05], [innerWidth, -2.09]]) burst(x, innerHeight * 0.75, { n: 38, power: 1100, spread: 0.7, angle: a, chars: "ㅋㅎ짱♥", size: 14 }); };
// Five paper strips cover the screen, swap() runs behind them, then they lift away.
let busy = false;
function wipe(swap, colors = ["#ff3d8b", "#ffd23f", "#4fe0a4", "#5aa9ff", "#b79bff"]) {
  if (calm() || busy) { swap(); return; }
  busy = true; snd.whoosh();
  const w = document.createElement("div"); w.className = "wipe"; w.setAttribute("aria-hidden", "true");
  w.innerHTML = colors.map((c, i) => `<i style="background:${c};--d:${i * 45}ms"></i>`).join("");
  document.body.append(w);
  setTimeout(() => { try { swap(); } finally { w.classList.add("out"); setTimeout(() => { w.remove(); busy = false; }, 620); } }, 500);
}
window.fx = { burst, rain, wipe, calm, busy: () => busy };
}
