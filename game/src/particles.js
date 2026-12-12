// Ambient ember layer: rising sparks over the whole descent, plus
// one-shot bursts when something burns, freezes or dies.
const sparks = [];
let canvas = null, g = null, raf = 0;
export function startEmbers() {
  canvas = document.getElementById('embers');
  if (!canvas) return;
  g = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
  for (let i = 0; i < 70; i++) sparks.push(spawn(true));
  cancelAnimationFrame(raf);
  loop();
}
function resize() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
function spawn(anywhere = false) {
  return {
    x: Math.random() * window.innerWidth,
    y: anywhere ? Math.random() * window.innerHeight : window.innerHeight + 8,
    r: 0.8 + Math.random() * 2.4,
    vy: -(0.25 + Math.random() * 0.85),
    vx: (Math.random() - 0.5) * 0.35,
    hue: 18 + Math.random() * 30,
    life: 1, decay: 0.0006 + Math.random() * 0.0016, burst: false,
  };
}
export function burst(x, y, hue = 28, count = 22) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, sp = 0.6 + Math.random() * 3.2;
    sparks.push({
      x, y, r: 1 + Math.random() * 3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.8,
      hue: hue + Math.random() * 24 - 12, life: 1, decay: 0.016 + Math.random() * 0.02, burst: true,
    });
  }
}
function loop() {
  raf = requestAnimationFrame(loop);
  if (!g) return;
  g.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.x += p.vx + Math.sin((p.y + i * 40) / 60) * 0.22;
    p.y += p.vy;
    p.life -= p.decay;
    if (p.burst) p.vy += 0.045;
    if (p.life <= 0 || p.y < -12) {
      if (p.burst) { sparks.splice(i, 1); continue; }
      sparks[i] = spawn(); continue;
    }
    const alpha = Math.min(0.85, p.life) * (0.55 + 0.45 * Math.sin(Date.now() / 300 + i));
    g.beginPath();
    g.fillStyle = `hsla(${p.hue},95%,62%,${Math.max(0, alpha)})`;
    g.shadowColor = `hsla(${p.hue},95%,55%,0.9)`;
    g.shadowBlur = 8;
    g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    g.fill();
  }
  g.shadowBlur = 0;
}
