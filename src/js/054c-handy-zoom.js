/* ================= Handy: Zwei Finger zoomen nur das Blatt =================
   HZ.z ist die Vergrößerung gegenüber „Seite passt in die Breite“ (applyScale in 040 rechnet damit). Leisten und Fenster bleiben, wie sie sind. */
const HZ = { z: 1, g: null, da: false };
const hzAn = () => handy() && HZ.z > 1.02;
// Die Stelle auf dem Blatt unter einem Punkt, damit sie beim Zoomen unter den Fingern bleibt
function hzStelle(x, y) {
  const S = [...document.querySelectorAll('#pages .slot')].map(s => [s, s.getBoundingClientRect()]); if (!S.length) return null; const ab = r => Math.max(r.top - y, y - r.bottom, 0), [s, r] = S.reduce((a, b) => (ab(b[1]) < ab(a[1]) ? b : a));
  return { s, fx: (x - r.left) / r.width, fy: (y - r.top) / r.height };
}
function hzSetz(z, x, y, st) {
  const sc = $('#preview-scroll'), f = st || hzStelle(x, y); HZ.still = Date.now(); HZ.z = Math.max(1, Math.min(5, z)); if (HZ.z < 1.06) HZ.z = 1; state.zoom = 'fit'; applyScale(); if (!f || !f.s.isConnected) return;
  const r = f.s.getBoundingClientRect(); sc.scrollLeft += r.left + f.fx * r.width - x; sc.scrollTop += r.top + f.fy * r.height - y;
}
// Knopf über der Vorschau: doppelt so groß, noch einmal: wieder die ganze Seite
function hzKnopf() { const R = $('#preview-scroll').getBoundingClientRect(), x = R.left + R.width * .12, y = R.top + 40; hzSetz(hzAn() ? 1 : 2, x, y); }
function hzInit() {
  if (HZ.da || !handy()) return; HZ.da = true; const sc = $('#preview-scroll'), pg = $('#pages'), P = e => { const [a, b] = e.touches; return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) }; };
  sc.addEventListener('touchstart', e => { if (!handy() || e.touches.length !== 2) return; e.preventDefault(); const p = P(e), r = pg.getBoundingClientRect(); HZ.g = { ...p, z0: HZ.z, z: HZ.z, ox: p.x - r.left, oy: p.y - r.top, st: hzStelle(p.x, p.y), nx: p.x, ny: p.y }; }, { passive: false });
  sc.addEventListener('touchmove', e => { const g = HZ.g; if (!g) { if (e.touches.length > 1 && handy()) e.preventDefault(); return; } e.preventDefault(); if (e.touches.length < 2) return; const p = P(e); g.z = Math.max(.9, Math.min(5, g.z0 * p.d / g.d)); g.nx = p.x; g.ny = p.y;
    pg.style.transformOrigin = `${g.ox}px ${g.oy}px`; pg.style.transform = `translate(${p.x - g.x}px, ${p.y - g.y}px) scale(${g.z / g.z0})`; }, { passive: false });
  const aus = () => { const g = HZ.g; if (!g) return; HZ.g = null; HZ.zuletzt = Date.now(); pg.style.transform = pg.style.transformOrigin = ''; hzSetz(g.z, g.nx, g.ny, g.st); };
  sc.addEventListener('touchend', e => { if (HZ.g && e.touches.length < 2) aus(); }); sc.addEventListener('touchcancel', aus);
  ['gesturestart', 'gesturechange'].forEach(t => sc.addEventListener(t, e => { if (handy()) e.preventDefault(); })); // Safari
}
