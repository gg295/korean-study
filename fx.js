// Sparks and train doors.
{
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const COLORS = ["#ffc800", "#ff4d94", "#4d8dff", "#b9e02c", "#ff8b2b", "#a97bff", "#ffffff"];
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
  g.lineCap = "round";
  for (const p of ps) {
    p.vy += p.gr * dt; p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 0.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    const al = Math.min(1, p.life * 2.5), t = 0.045;
    // a glowing streak along the direction of travel
    g.strokeStyle = p.c; g.globalAlpha = al * 0.3; g.lineWidth = p.s; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * t, p.y - p.vy * t); g.stroke();
    g.globalAlpha = al; g.lineWidth = p.s * 0.36; g.stroke();
    g.strokeStyle = "#fff"; g.lineWidth = p.s * 0.2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * t * 0.3, p.y - p.vy * t * 0.3); g.stroke();
  }
  g.globalAlpha = 1;
  raf = ps.length ? requestAnimationFrame(loop) : (g.clearRect(0, 0, innerWidth, innerHeight), 0);
}
function burst(x, y, { n = 26, power = 480, spread = Math.PI * 2, angle = -Math.PI / 2, gr = 700, size = 11, up = false } = {}) {
  if (calm()) return;
  setup(); if (up) { n = Math.round(n * 1.4); power *= 1.3; }
  for (let i = 0; i < n; i++) {
    const a = angle + (Math.random() - 0.5) * spread, v = power * (0.3 + Math.random());
    ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: size * (0.5 + Math.random() * 0.7), c: COLORS[Math.random() * COLORS.length | 0], life: 0.45 + Math.random() * 0.7, gr });
  }
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
}
const rain = () => { for (const [x, a] of [[0, -0.8], [innerWidth, -2.34]]) burst(x, innerHeight * 0.8, { n: 70, power: 1500, spread: 0.6, angle: a, size: 15 }); };
// Two train doors slide shut, swap() runs behind them, then they open.
let busy = false;
function wipe(swap) {
  if (calm() || busy) { swap(); return; }
  busy = true; snd.doors();
  const w = document.createElement("div"); w.className = "doors"; w.setAttribute("aria-hidden", "true");
  w.innerHTML = `<i><b></b></i><i><b></b></i><span>출입문 닫습니다</span>`;
  document.body.append(w);
  setTimeout(() => { try { swap(); } finally { setTimeout(() => { w.classList.add("open"); setTimeout(() => { w.remove(); busy = false; }, 480); }, 130); } }, 470);
}
window.fx = { burst, rain, wipe, calm, busy: () => busy };
}
