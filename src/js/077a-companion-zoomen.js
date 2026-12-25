/* ================= Zoomen mit zwei Fingern: Ausschnitt der Folie oder Tafel, am Gerät und am Beamer =================
   Ein Ausschnitt ist {z, x, y}: z = Vergrößerung, x/y = linke obere Ecke auf der Fläche 1600 × 900. */
const ZOOM_MAX = 5;
function zoomOk(v) {
  const z = Math.max(1, Math.min(ZOOM_MAX, +(v && v.z) || 1)); if (z < 1.02) return { z: 1, x: 0, y: 0 };
  const g = (n, a) => Math.max(0, Math.min(a - a / z, +n || 0)); return { z, x: g(v.x, 1600), y: g(v.y, 900) };
}
// Rechner: vergrößert die ganze Bühne (Folie, Tafelwerkzeuge, Striche) hier und im Beamerfenster und schneidet am Folienrand ab
function presZoom(X) {
  let Z = zoomOk(), ziel = Z, key = '', raf = 0;
  const bild = () => {
    X.buehnen().forEach(st => {
      const pr = st.closest('.pr'); if (pr) pr.classList.toggle('pr-zoomt', Z.z > 1);
      if (Z.z <= 1) { st.style.transform = st.style.transformOrigin = st.style.clipPath = ''; return; }
      const w = st.clientWidth, h = st.clientHeight, k = Math.min(w / 1600, h / 900), l = (w - 1600 * k) / 2, t = (h - 900 * k) / 2, a = l + Z.x * k, b = t + Z.y * k, p = v => v.toFixed(2) + 'px';
      st.style.transformOrigin = '0 0'; st.style.transform = `translate(${p(l - Z.z * a)}, ${p(t - Z.z * b)}) scale(${Z.z.toFixed(4)})`;
      st.style.clipPath = `inset(${p(b)} ${p(w - a - 1600 * k / Z.z)} ${p(h - b - 900 * k / Z.z)} ${p(a)})`;
    });
    X.nach(Z);
  };
  const lauf = () => { raf = 0; const dz = ziel.z - Z.z, dx = ziel.x - Z.x, dy = ziel.y - Z.y;
    if (Math.abs(dz) < .006 && Math.hypot(dx, dy) < .8) Z = ziel; else { const f = .36; Z = { z: Z.z + dz * f, x: Z.x + dx * f, y: Z.y + dy * f }; raf = requestAnimationFrame(lauf); }
    bild(); };
  const setz = (v, sofort) => { ziel = zoomOk(v); if (ziel.z === Z.z && ziel.x === Z.x && ziel.y === Z.y && !raf) return;
    if (sofort || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { cancelAnimationFrame(raf); raf = 0; Z = ziel; bild(); } else if (!raf) raf = requestAnimationFrame(lauf); };
  return { setz, aus: sofort => setz(null, sofort), an: () => ziel.z > 1, jetzt: () => Z, neu: () => { if (Z.z > 1) bild(); }, stop: () => cancelAnimationFrame(raf),
    // Der Ausschnitt gilt nur für die Folie oder Tafel, auf der er gewählt wurde
    fuer: k => { if (k !== key) { key = k; setz(null, true); } } };
}
