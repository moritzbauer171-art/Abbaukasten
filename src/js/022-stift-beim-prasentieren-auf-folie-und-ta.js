/* ================= Stift beim Präsentieren: auf Folie und Tafel schreiben, Textmarker, Formen, Laserpointer, leere Tafelseiten ================= */
const INK_COLS = ['#1C1F27', '#E5484D', '#2F6FDB', '#1E9E5A', '#FFC21A', '#FFFFFF'];
const INK_W = { s: 3, m: 6, l: 12 };
const INK_TOOLS = {
  pen: { l: 'Stift', g: '<path d="M4 20l1.2-4.6L15.6 5a2.1 2.1 0 0 1 3 3L8.2 18.4z"/><path d="M13.8 6.8l3 3"/>' },
  hl: { l: 'Textmarker', g: '<path d="M8.5 14.5l7.6-9.6 4 4-9.6 7.6z"/><path d="M8.5 14.5L6 17.4h3.6l.9-1.3"/><path d="M3 21h18" style="stroke-width:3.4;opacity:.45"/>' },
  line: { l: 'Linie', g: '<path d="M5 19L19 5"/>' },
  arrow: { l: 'Pfeil', g: '<path d="M5 19L19 5"/><path d="M10 5h9v9"/>' },
  rect: { l: 'Rechteck', g: '<rect x="4" y="6" width="16" height="12" rx="1"/>' },
  circ: { l: 'Kreis', g: '<ellipse cx="12" cy="12" rx="8.5" ry="7"/>' },
  er: { l: 'Radierer', g: '<path d="M8.5 19.5h11"/><path d="M4.6 14.8l8.9-8.9a2 2 0 0 1 2.8 0l2.8 2.8a2 2 0 0 1 0 2.8l-7.3 7.3a2 2 0 0 1-1.4.6H9.3a2 2 0 0 1-1.4-.6l-3.3-3.3a1.9 1.9 0 0 1 0-.7z"/><path d="M9.2 10.2l5.6 5.6"/>' }
};
const TAFEL_IC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="13" rx="1.5"/><path d="M8 21l2-4.5M16 21l-2-4.5"/><path d="M6.5 12.5c1.6-2.6 3-3.6 4.2-2.4 1 1 2 .9 3.3-.6"/></svg>';
// Hintergrund einer Tafelseite mitscrollen (die Seite kann nach unten erweitert werden)
const inkBgPos = s => (s.pat === 'noten' || s.pat === 'gsl' ? `0 ${-(s.sy || 0)}px` : inkPatBase(s.pat) === 'kariert' ? `-1px ${-1 - (s.sy || 0)}px` : s.pat === 'liniert' ? `0 ${20 - (s.sy || 0)}px` : '');
// Entweder-oder-Fragen: die beiden Möglichkeiten als Spaltentitel („… ein Diktatfrieden oder ein Verhandlungsfrieden?“)
function pkAuto(q) {
  const t = String(q || '').replace(/\s+/g, ' ').trim().replace(/[?!.…]+$/, '').trim(); let a, b;
  const m = t.match(/\bentweder\s+(.+?)\s+oder\s+(.+)$/i);
  if (m) { a = m[1]; b = m[2]; }
  else {
    const i = t.toLowerCase().lastIndexOf(' oder '); if (i < 0) return null;
    let r = t.slice(i + 6).trim().replace(/^(doch|eher|vielmehr|nicht vielmehr|nicht eher|aber|etwa)\s+/i, ''); r = r.split(/[,;:–—]| - /)[0].trim();
    const rw = r.split(' '); if (!r || rw.length > 5) return null;
    a = t.slice(0, i).split(/[,;:–—]| - /).pop().trim().split(' ').slice(-rw.length).join(' '); b = r;
  }
  const clean = x => { x = String(x).replace(/^(ein|eine|einer|eines|einen|der|die|das|den|dem|des|eher|nur|bloß|doch|mehr)\s+/i, '').trim(); return x ? x[0].toUpperCase() + x.slice(1) : x; };
  a = clean(a); b = clean(b); if (!a || !b || a.length > 40 || b.length > 40 || a.toLowerCase() === b.toLowerCase()) return null; return [a, b];
}
const INK_PATS = { kariert: 'Kariert', liniert: 'Liniert', weiss: 'Weiß' };
// Leere Vorlagen für die beschreibbare Tafel (hinter „Mehr“): b = Grundmuster, svg = Linien auf der ersten Tafelseite
const INK_TPLS = {
  cluster: { l: 'Cluster', b: 'weiss' }, mindmap: { l: 'Mindmap', b: 'weiss' }, sp2: { l: 'Zwei Spalten', b: 'weiss' }, sp3: { l: 'Drei Spalten', b: 'weiss' },
  zeit: { l: 'Zeitstrahl', b: 'weiss' }, skala: { l: 'Skala zwischen zwei Polen', b: 'weiss' }, koord: { l: 'Koordinatenkreuz', b: 'kariert' },
  noten: { l: 'Notenlinien', b: 'noten' }, gsl: { l: 'Grundschul-Lineatur', b: 'gsl' }
};
const inkPatOk = p => !!(INK_PATS[p] || INK_TPLS[p]);
const inkPatBase = p => (INK_TPLS[p] ? INK_TPLS[p].b : INK_PATS[p] ? p : 'weiss');
function inkTplSvg(p) {
  const C = '#93A3C0', st = `fill="none" stroke="${C}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`, arr = (x, y, a) => { const L = 22, r = a * Math.PI / 180; return `<path d="M${x - L * Math.cos(r - .45)} ${y - L * Math.sin(r - .45)}L${x} ${y}L${x - L * Math.cos(r + .45)} ${y - L * Math.sin(r + .45)}" ${st}/>`; };
  let g = '';
  if (p === 'cluster') { g = `<ellipse cx="800" cy="450" rx="175" ry="82" ${st}/>`; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, x1 = 800 + Math.cos(a) * 200, y1 = 450 + Math.sin(a) * 100, x2 = 800 + Math.cos(a) * 520, y2 = 450 + Math.sin(a) * 300; g += `<path d="M${x1.toFixed(0)} ${y1.toFixed(0)}L${x2.toFixed(0)} ${y2.toFixed(0)}" ${st} stroke-dasharray="2 12"/><circle cx="${(800 + Math.cos(a) * 590).toFixed(0)}" cy="${(450 + Math.sin(a) * 345).toFixed(0)}" r="62" ${st}/>`; } }
  else if (p === 'mindmap') { g = `<rect x="640" y="395" width="320" height="110" rx="55" ${st}/>`; [[640, 430, 360, 230, 90], [640, 470, 360, 670, 90], [960, 430, 1240, 230, 1510], [960, 470, 1240, 670, 1510]].forEach(([x0, y0, x1, y1, x2]) => { g += `<path d="M${x0} ${y0}C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}L${x2} ${y1}" ${st}/><path d="M${x1 + (x2 - x1) * .3} ${y1}l${(x2 - x1) * .12} ${y1 < 450 ? -70 : 70}l${(x2 - x1) * .3} 0" ${st} opacity=".6"/>`; }); }
  else if (p === 'sp2' || p === 'sp3') { const n = p === 'sp2' ? 2 : 3; g = `<path d="M70 120H1530" ${st}/>`; for (let i = 1; i < n; i++) { const x = 70 + 1460 * i / n; g += `<path d="M${x} 40V860" ${st}/>`; } }
  else if (p === 'zeit') { g = `<path d="M80 450H1520" ${st}/>${arr(1520, 450, 0)}`; for (let x = 160; x <= 1440; x += 160) g += `<path d="M${x} 432V468" ${st}/>`; }
  else if (p === 'skala') { g = `<path d="M170 470H1430" ${st}/>${arr(1430, 470, 0)}${arr(170, 470, 180)}`; [300, 550, 800, 1050, 1300].forEach((x, i) => { g += i === 2 ? `<path d="M${x} 440V500" ${st}/>` : `<circle cx="${x}" cy="470" r="9" fill="${C}"/>`; }); g += `<rect x="40" y="380" width="110" height="180" rx="14" ${st} stroke-dasharray="4 10"/><rect x="1450" y="380" width="110" height="180" rx="14" ${st} stroke-dasharray="4 10"/>`; }
  else if (p === 'koord') { const S = 'fill="none" stroke="#5E6C88" stroke-width="3.5" stroke-linecap="round"'; g = `<path d="M100 480H1500M800 860V60" ${S}/>${arr(1500, 480, 0).replace(st, S)}${arr(800, 60, -90).replace(st, S)}`; for (let x = 120; x <= 1480; x += 40) if (x !== 800) g += `<path d="M${x} 472V488" stroke="#5E6C88" stroke-width="2"/>`; for (let y = 80; y <= 840; y += 40) if (y !== 480) g += `<path d="M792 ${y}H808" stroke="#5E6C88" stroke-width="2"/>`; g += `<text x="1490" y="520" font-size="30" fill="#5E6C88" font-family="sans-serif">x</text><text x="820" y="80" font-size="30" fill="#5E6C88" font-family="sans-serif">y</text>`; }
  return g ? `<svg class="pr-tpl" viewBox="0 0 1600 900" width="1600" height="900" aria-hidden="true">${g}</svg>` : '';
}
const inkKey = s => (!s ? '' : s.k === 'blank' ? s.id : s.k === 'foto' ? 'foto' : `${s.k}:${s.b ? s.b.id : s.bid || ''}:${s.part || s.qi || 0}`);
const inkSvg = g => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g}</svg>`;
function inkDraw(g, s) {
  const pts = s.p; if (!pts || pts.length < 2) return;
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = s.c;
  if (s.t === 'hl') { g.globalAlpha = 0.38; g.lineWidth = s.w * 4 + 8; }
  else g.lineWidth = s.w;
  const st = s.pr ? 3 : 2;
  if (s.t === 'pen' || s.t === 'hl') {
    if (pts.length <= st) { g.beginPath(); g.arc(pts[0], pts[1], g.lineWidth / 2, 0, 7); g.fill(); g.restore(); return; }
    if (s.pr && s.t === 'pen') { for (let i = st; i < pts.length; i += st) { g.beginPath(); g.lineWidth = s.w * (0.35 + (pts[i + 2] || 50) / 80); g.moveTo(pts[i - st], pts[i - st + 1]); g.lineTo(pts[i], pts[i + 1]); g.stroke(); } }
    else { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = st; i < pts.length; i += st) g.lineTo(pts[i], pts[i + 1]); g.stroke(); }
  } else {
    const [x0, y0, x1, y1] = pts; g.beginPath();
    if (s.t === 'line' || s.t === 'arrow') { g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      if (s.t === 'arrow') { const a = Math.atan2(y1 - y0, x1 - x0), L = 14 + s.w * 3; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - L * Math.cos(a - 0.45), y1 - L * Math.sin(a - 0.45)); g.moveTo(x1, y1); g.lineTo(x1 - L * Math.cos(a + 0.45), y1 - L * Math.sin(a + 0.45)); g.stroke(); } }
    else if (s.t === 'rect') { g.strokeRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); }
    else if (s.t === 'circ') { g.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.abs(x1 - x0) / 2 || 1, Math.abs(y1 - y0) / 2 || 1, 0, 0, 7); g.stroke(); }
  }
  g.restore();
}
// Abstand Punkt–Strich (für den Radierer, Strich-weise)
function inkHit(s, x, y, r) {
  const p = s.p, st = s.pr ? 3 : 2; const seg = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)); return Math.hypot(x - ax - t * dx, y - ay - t * dy); };
  const rr = r + (s.t === 'hl' ? s.w * 2 + 4 : s.w / 2);
  if (s.t === 'pen' || s.t === 'hl') { if (p.length <= st) return Math.hypot(x - p[0], y - p[1]) < rr; for (let i = st; i < p.length; i += st) if (seg(p[i - st], p[i - st + 1], p[i], p[i + 1]) < rr) return true; return false; }
  const [x0, y0, x1, y1] = p;
  if (s.t === 'line' || s.t === 'arrow') return seg(x0, y0, x1, y1) < rr;
  if (s.t === 'rect') return [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]].some(q => seg(...q) < rr);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = Math.abs(x1 - x0) / 2 || 1, ry = Math.abs(y1 - y0) / 2 || 1; const d = Math.hypot((x - cx) / rx, (y - cy) / ry); return Math.abs(d - 1) * Math.min(rx, ry) < rr;
}
// Kennzahl aller Striche einer Fläche: Rechner und Companion-Gerät vergleichen damit, ob sie dasselbe zeigen
const inkZahl = L => { let h = 0; (L || []).forEach(s => { let q = 7; const k = String(s.k || ''); for (let i = 0; i < k.length; i++) q = (q * 31 + k.charCodeAt(i)) | 0; h = (h + q) | 0; }); return `${(L || []).length}.${(h >>> 0).toString(36)}`; };
function inkLayer(X) {
  const RS = 1.5; // Auflösung der Zeichenfläche
  const store = X.store; const hist = {};
  const st = { on: false, laser: false, blank: false, want: false, wahl: false, tool: 'pen', col: { pen: INK_COLS[0], hl: INK_COLS[4], line: INK_COLS[1], arrow: INK_COLS[1], rect: INK_COLS[1], circ: INK_COLS[1] }, w: 'm', key: '', cur: null, lz: [], raf: 0, clrAll: 0 };
  const cv = el(`<canvas class="pr-ink" width="${1600 * RS}" height="${900 * RS}" aria-hidden="true"></canvas>`); X.stage.appendChild(cv);
  const g = cv.getContext('2d');
  const colOf = t => st.col[t] || INK_COLS[0];
  const bar = el(`<div class="pr-pen" role="toolbar" aria-label="Stift und Formen" hidden>
    <div class="pp-g">${Object.entries(INK_TOOLS).filter(([k]) => !['pen', 'hl', 'er'].includes(k)).map(([k, x]) => `<button type="button" data-ink="tool" data-v="${k}" title="${x.l}" aria-label="${x.l}">${inkSvg(x.g)}</button>`).join('')}</div>
    <div class="pp-g pp-cols">${INK_COLS.map(c => `<button type="button" data-ink="col" data-v="${c}" style="--pc:${c}" title="Farbe" aria-label="Farbe ${c}"><i></i></button>`).join('')}</div>
    <div class="pp-g pp-w">${Object.entries(INK_W).map(([k, w]) => `<button type="button" data-ink="w" data-v="${k}" title="Stärke ${k === 's' ? 'dünn' : k === 'm' ? 'mittel' : 'dick'}" aria-label="Stärke"><i style="width:${w + 3}px;height:${w + 3}px"></i></button>`).join('')}</div>
    <div class="pp-g"><button type="button" data-ink="undo" title="Rückgängig (Strg+Z)" aria-label="Rückgängig">${inkSvg('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>')}</button><button type="button" data-ink="clr" title="Diese Folie leeren" aria-label="Diese Folie leeren">${inkSvg('<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>')}</button><button type="button" data-ink="clrall" class="pp-txt" title="Notizen auf allen Folien löschen">alle</button></div>
    <div class="pp-g pp-pg"><small>Papier</small>${Object.entries(INK_PATS).map(([k, l]) => `<button type="button" data-ink="pat" data-v="${k}" class="pp-pat pat-${k}" title="${l}" aria-label="Hintergrund ${l}"></button>`).join('')}<button type="button" data-ink="tplm" class="pp-txt pp-more" aria-expanded="false" title="Vorlagen: Cluster, Mindmap, Spalten, Zeitstrahl, Skala, Koordinatenkreuz, Notenlinien, Lineatur">Mehr</button></div></div>`);
  X.ov.appendChild(bar);
  // Vorlagen als Aufklappliste neben der Stiftleiste
  const tplPop = el(`<div class="pp-tpls" hidden role="menu" aria-label="Vorlagen">${Object.entries(INK_TPLS).map(([k, t]) => `<button type="button" data-ink="pat" data-v="${k}" class="pp-tplb" role="menuitem">${t.l}</button>`).join('')}</div>`); X.ov.appendChild(tplPop);
  const tplShow = on => { tplPop.hidden = !on; const mb = bar.querySelector('[data-ink="tplm"]'); if (mb) mb.setAttribute('aria-expanded', String(on)); if (!on || !mb) return; const r = mb.getBoundingClientRect(), o = X.ov.getBoundingClientRect(); tplPop.style.left = (r.right - o.left + 10) + 'px'; tplPop.style.top = Math.max(8, Math.min(o.height - tplPop.offsetHeight - 8, r.top - o.top - 40)) + 'px'; };
  tplPop.addEventListener('click', e => { const b = e.target.closest('[data-ink="pat"]'); if (!b) return; e.stopPropagation(); X.setPat(b.dataset.v); tplShow(false); });
  const M = () => (X.tafel() ? X.lage() : { s: 1, x: 0, y: 0 });
  const list = () => (store[st.key] = store[st.key] || []);
  const H = () => (hist[st.key] = hist[st.key] || []);
  // Vergrößert (Zoomen am iPad) deckt die Zeichenfläche nur den Ausschnitt ab: So bleiben die Striche scharf
  let zm = zoomOk(), pk = 1; const zmTf = k => `translate(calc(-50% + ${((zm.x + 800 / zm.z - 800) * k).toFixed(2)}px), calc(-50% + ${((zm.y + 450 / zm.z - 450) * k).toFixed(2)}px)) scale(${(k / zm.z).toFixed(5)})`;
  const renderTo = (gg, w) => {
    gg.setTransform(1, 0, 0, 1, 0, 0); gg.clearRect(0, 0, w.width, w.height); const m = M(); const f = w.width / 1600 * zm.z;
    gg.setTransform(f * m.s, 0, 0, f * m.s, f * (m.x - zm.x), f * (m.y - zm.y)); gg.translate(0, -(X.off ? X.off() : 0));
    (store[st.key] || []).forEach(s => inkDraw(gg, s)); if (st.cur) inkDraw(gg, st.cur); if (st.rl) Object.values(st.rl).forEach(r => { if (r.key === st.key && r.s) inkDraw(gg, r.s); });
    if (st.lz.length) { const now = performance.now(); const L = st.lz.filter(p => now - p.t < 650);
      gg.save(); gg.lineCap = gg.lineJoin = 'round'; for (let i = 1; i < L.length; i++) { const a = 1 - (now - L[i].t) / 650; gg.strokeStyle = `rgba(255,40,40,${(a * 0.85).toFixed(3)})`; gg.lineWidth = 4 + 8 * a; gg.beginPath(); gg.moveTo(L[i - 1].x, L[i - 1].y); gg.lineTo(L[i].x, L[i].y); gg.stroke(); }
      const p = L[L.length - 1]; if (p) { gg.shadowColor = 'rgba(255,0,0,.9)'; gg.shadowBlur = 18; gg.fillStyle = '#FF2A2A'; gg.beginPath(); gg.arc(p.x, p.y, 9, 0, 7); gg.fill(); } gg.restore(); }
  };
  const awCv = () => { if (!X.awOk()) return null; const d = X.aw().document, stg = d.querySelector('.pr-stage'); if (!stg) return null; let c = stg.querySelector(':scope > .pr-ink');
    if (!c) { c = d.createElement('canvas'); c.className = 'pr-ink'; c.width = 1600 * RS; c.height = 900 * RS; stg.appendChild(c); placeAw(d, Math.min(stg.clientWidth / 1600, stg.clientHeight / 900)); } return c; };
  const draw = () => { renderTo(g, cv); const c = awCv(); if (c) renderTo(c.getContext('2d'), c); };
  const placeAw = (d, k) => { const c = d.querySelector('.pr-stage > .pr-ink'); if (c) c.style.transform = zmTf(k); };
  const laserLoop = () => { st.raf = 0; draw(); if (st.lz.length && performance.now() - st.lz[st.lz.length - 1].t < 700) st.raf = requestAnimationFrame(laserLoop); else st.lz = []; };
  const sync = () => {
    X.ov.classList.toggle('pr-inking', st.on || st.laser); cv.classList.toggle('on', st.on || st.laser); cv.classList.toggle('laser', st.laser); bar.hidden = !st.on;
    ['pen', 'hl', 'er'].forEach(k => { const b = X.ov.querySelector(`.pr-bar [data-p="${k}"]`); if (b) b.setAttribute('aria-pressed', String(st.on && st.tool === k)); });
    { const b = X.ov.querySelector('.pr-bar [data-p="laser"]'); if (b) { b.setAttribute('aria-pressed', String(!st.on)); b.classList.toggle('las', st.laser); } } X.ov.classList.toggle('pro-er', st.on && st.tool === 'er');
    bar.querySelectorAll('[data-ink="tool"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === st.tool)));
    bar.querySelectorAll('[data-ink="col"]').forEach(b => { b.setAttribute('aria-pressed', String(st.tool !== 'er' && b.dataset.v === colOf(st.tool))); });
    bar.querySelectorAll('[data-ink="w"]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.v === st.w)); b.disabled = st.tool === 'er'; });
    [...bar.querySelectorAll('[data-ink="pat"]'), ...tplPop.querySelectorAll('[data-ink="pat"]')].forEach(b => b.setAttribute('aria-pressed', String(!!X.curPat && b.dataset.v === X.curPat()))); if (!st.on) tplShow(false);
    { const mb = bar.querySelector('[data-ink="tplm"]'); if (mb) mb.classList.toggle('on', !!X.curPat && !!INK_TPLS[X.curPat()]); }
    bar.querySelector('[data-ink="undo"]').disabled = !H().length; bar.querySelector('[data-ink="clr"]').disabled = !list().length;
    const ca = bar.querySelector('[data-ink="clrall"]'); ca.textContent = st.clrAll > Date.now() ? 'wirklich alle?' : 'alle'; ca.disabled = !Object.values(store).some(l => l && l.length); if (X.modus) X.modus();
  };
  const changed = () => { draw(); sync(); X.saved(); };
  const toSlide = e => { const r = cv.getBoundingClientRect(); const bx = zm.x + (e.clientX - r.left) / r.width * 1600 / zm.z, by = zm.y + (e.clientY - r.top) / r.height * 900 / zm.z; const m = M(); return [(bx - m.x) / m.s, (by - m.y) / m.s + (X.off ? X.off() : 0)]; };
  const r1 = v => Math.round(v * 10) / 10;
  let erased = null;
  cv.addEventListener('pointerdown', e => {
    if (!(st.on || st.laser)) return; e.preventDefault(); e.stopPropagation(); if (X.sperre && X.sperre()) { toast('Geschrieben wird auf der Folie. „Folie zeigen“ holt sie zurück.'); return; } try { cv.setPointerCapture(e.pointerId); } catch {}
    const [x, y] = toSlide(e);
    if (st.laser) { st.lz.push({ x, y, t: performance.now() }); st.down = true; if (!st.raf) st.raf = requestAnimationFrame(laserLoop); return; }
    if (st.tool === 'er') { erased = []; eraseAt(x, y); return; }
    const pr = e.pointerType === 'pen' && e.pressure > 0; const t = st.tool;
    st.cur = { t, c: colOf(t), w: INK_W[st.w], p: t === 'pen' || t === 'hl' ? (pr && t === 'pen' ? [r1(x), r1(y), Math.round(e.pressure * 100)] : [r1(x), r1(y)]) : [r1(x), r1(y), r1(x), r1(y)], ...(pr && t === 'pen' ? { pr: 1 } : {}) };
    draw();
  });
  const eraseAt = (x, y) => { const L = list(); const m = M(); for (let i = L.length - 1; i >= 0; i--) if (inkHit(L[i], x, y, 12 / m.s)) { erased.push({ s: L[i], i }); L.splice(i, 1); } draw(); };
  cv.addEventListener('pointermove', e => {
    if (st.laser) { if (e.pointerType === 'mouse' || st.down) { const [x, y] = toSlide(e); st.lz.push({ x, y, t: performance.now() }); if (st.lz.length > 80) st.lz.splice(0, st.lz.length - 80); if (!st.raf) st.raf = requestAnimationFrame(laserLoop); } return; }
    if (erased) { const [x, y] = toSlide(e); eraseAt(x, y); return; }
    if (!st.cur) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; const s = st.cur;
    (evs.length ? evs : [e]).forEach(ev => { const [x, y] = toSlide(ev);
      if (s.t === 'pen' || s.t === 'hl') { const st2 = s.pr ? 3 : 2; const lx = s.p[s.p.length - st2], ly = s.p[s.p.length - st2 + 1]; if (Math.hypot(x - lx, y - ly) < 1.5) return; s.p.push(r1(x), r1(y)); if (s.pr) s.p.push(Math.round((ev.pressure || 0.5) * 100)); }
      else { let x1 = x, y1 = y; if (ev.shiftKey && (s.t === 'rect' || s.t === 'circ')) { const d = Math.max(Math.abs(x - s.p[0]), Math.abs(y - s.p[1])); x1 = s.p[0] + Math.sign(x - s.p[0]) * d; y1 = s.p[1] + Math.sign(y - s.p[1]) * d; } s.p[2] = r1(x1); s.p[3] = r1(y1); } });
    draw();
  });
  const up = () => {
    st.down = false;
    if (erased) { if (erased.length) H().push({ t: 'del', L: erased }); erased = null; changed(); return; }
    const s = st.cur; if (!s) return; st.cur = null;
    if (!(s.t !== 'pen' && s.t !== 'hl' && Math.hypot(s.p[2] - s.p[0], s.p[3] - s.p[1]) < 4)) { s.k = Math.random().toString(36).slice(2, 9); list().push(s); H().push({ t: 'add', s }); }
    changed();
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (st.laser && !st.down) { /* Spur verblasst von selbst */ } });
  const undo = () => { const h = H().pop(); if (!h) return; const L = list();
    if (h.t === 'add') { const i = L.lastIndexOf(h.s); if (i >= 0) L.splice(i, 1); }
    else if (h.t === 'del') h.L.slice().reverse().forEach(x => L.splice(Math.min(x.i, L.length), 0, x.s));
    else if (h.t === 'clr') store[st.key] = h.L.slice();
    changed(); };
  // Auf der Folie bleibt der Stift beim Weiterblättern in der Hand; auf der Tafel ist er immer bereit
  const setOn = on => { st.on = on; if (on) st.laser = false; if (!st.blank) st.want = on; if (on && !st.blank && !st.wahl) { st.wahl = true; st.col.pen = INK_COLS[1]; } sync(); draw(); };
  const setLaser = on => { st.laser = on; if (on) { st.on = false; if (!st.blank) st.want = false; } st.lz = []; sync(); draw(); };
  const punkt = (x, y) => { st.lz.push({ x, y, t: performance.now() }); if (st.lz.length > 80) st.lz.splice(0, st.lz.length - 80); if (!st.raf) st.raf = requestAnimationFrame(laserLoop); };
  bar.addEventListener('click', e => {
    const b = e.target.closest('[data-ink]'); if (!b) return; e.stopPropagation(); const a = b.dataset.ink, v = b.dataset.v;
    if (a === 'tool') st.tool = v;
    else if (a === 'col') { if (st.tool === 'er') st.tool = 'pen'; st.col[st.tool] = v; st.wahl = true; }
    else if (a === 'w') st.w = v;
    else if (a === 'undo') { undo(); return; }
    else if (a === 'clr') { const L = list(); if (L.length) { H().push({ t: 'clr', L: L.slice() }); store[st.key] = []; changed(); } return; }
    else if (a === 'clrall') { if (st.clrAll > Date.now()) { Object.keys(store).forEach(k => delete store[k]); Object.keys(hist).forEach(k => delete hist[k]); st.clrAll = 0; changed(); toast('Alle Notizen dieser Präsentation gelöscht'); } else { st.clrAll = Date.now() + 3000; sync(); setTimeout(sync, 3100); } return; }
    else if (a === 'pat') { X.setPat(v); return; }
    else if (a === 'tplm') { tplShow(tplPop.hidden); return; }
    sync();
  });
  return {
    place: k => { pk = k; cv.style.transform = zmTf(k); }, placeAw, draw,
    zoom: z => { zm = z; cv.style.transform = zmTf(pk); if (X.awOk()) { const d = X.aw().document, s = d.querySelector('.pr-stage'); if (s) placeAw(d, Math.min(s.clientWidth / 1600, s.clientHeight / 900)); } draw(); },
    slide: s => { st.key = inkKey(s); st.cur = null; erased = null; const war = st.blank; st.blank = s.k === 'blank'; if (st.blank && !war) { st.t0 = st.tool; st.tool = 'pen'; } else if (!st.blank && war && st.t0) st.tool = st.t0;
      if (st.blank) { if (!st.laser) st.on = true; } else st.on = st.want && s.k !== 'foto'; draw(); sync(); },
    // Noch einmal dasselbe Werkzeug: auf der Folie wieder weglegen
    tool: k => { if (st.on && st.tool === k && !st.blank) { setOn(false); return; } st.tool = k; setOn(true); },
    laser: () => setLaser(!st.laser), on: setOn, undo, pen: () => st.on, isLaser: () => st.laser, point: e => punkt(...toSlide(e)),
    active: () => st.on || st.laser,
    // Striche vom Companion (iPad): hinzufügen, entfernen, leeren, laufender Strich, Laser
    remote: {
      keyed: k => { const L = store[k] || []; L.forEach(x => { if (!x.k) x.k = Math.random().toString(36).slice(2, 9); }); return L; },
      // Nachrichten können verloren gehen, doppelt oder in falscher Reihenfolge kommen. n zählt je Gerät hoch: Jede wirkt einmal, und ein gelöschter Strich kommt nicht zurück
      op: (k, m) => { const L = (store[k] = store[k] || []), dv = String(m.d || '-'), n = +m.n || 0, fort = st.fort = st.fort || new Map(), neu = st.neu = st.neu || new Map(), da = st.da = st.da || {}; st.rl = st.rl || {};
        if (m.op === 'live') { const s = m.s && Array.isArray(m.s.p) ? m.s : null, r = st.rl[dv];
          // Nachzügler eines schon fertigen oder gelöschten Strichs: Er bliebe sonst als Geisterstrich am Beamer stehen
          if (s && s.k && (fort.has(s.k) || L.some(x => x.k === s.k))) { if (r && r.s.k === s.k) delete st.rl[dv]; } else if (s) st.rl[dv] = { key: k, s }; else delete st.rl[dv];
          clearTimeout(st.rlT); if (Object.keys(st.rl).length) st.rlT = setTimeout(() => { st.rl = {}; draw(); }, 8000); draw(); return; }
        if (n) { const D = da[dv] = da[dv] || { s: new Set(), q: [] }; if (D.s.has(n)) return; D.s.add(n); D.q.push(n); if (D.q.length > 1500) D.s.delete(D.q.shift()); }
        const weg = x => { fort.set(x, { dv, n }); Object.keys(st.rl).forEach(d => { if (st.rl[d].s.k === x) delete st.rl[d]; }); };
        if (m.op === 'add' && m.s && Array.isArray(m.s.p) && m.s.p.length < 20000) { const f = m.s.k && fort.get(m.s.k), r = st.rl[dv]; if (r && (!r.s.k || r.s.k === m.s.k)) delete st.rl[dv];
          if (!(f && f.dv === dv && f.n > n)) { if (!L.some(x => x.k && x.k === m.s.k)) L.push(m.s); fort.delete(m.s.k); neu.set(m.s.k, { dv, n }); } }
        else if (m.op === 'rm') { const ks = new Set(m.ks || []); ks.forEach(weg); store[k] = L.filter(x => !ks.has(x.k)); }
        else if (m.op === 'clr') { (m.ks || []).forEach(weg); const bleibt = L.filter(x => { const b = n && neu.get(x.k); return b && b.dv === dv && b.n > n; }), W = L.filter(x => !bleibt.includes(x)); W.forEach(x => x.k && weg(x.k)); if (W.length) (hist[k] = hist[k] || []).push({ t: 'clr', L: W }); store[k] = bleibt; }
        draw(); sync(); X.saved(true); },
      laser: (k, x, y) => { if (k === st.key) punkt(x, y); }
    },
    eats: e => !!((st.on || st.laser) && e.target.closest('.pr-ink, .pr-pen')) || !!e.target.closest('.pr-pen'),
    destroy: () => { cancelAnimationFrame(st.raf); }
  };
}
// Geschriebenes auf dem Klassenbildschirm: je Klasse und Szene, nur in diesem Browser und nur bis zum Ende des Tages
const ksInk = kid => { const a = lsGet('abw.ksink'); return a && a.d === plDatum() && a.k && a.k[kid] || {}; };
const ksInkSetz = (kid, O) => { const a = lsGet('abw.ksink'), k = a && a.d === plDatum() ? a.k || {} : {}; k[kid] = O; lsSet('abw.ksink', { d: plDatum(), k }); };
// Klassenbildschirm: ohne eine Stunde zu öffnen, für die Klasse kid
// Auf iPad und Handy liegt darüber gleich das große Bedienfeld des Companion: Anzeige und Regiepult in einem
// (ein iPad gibt sich als Mac aus und meldet mit Tastatur und Trackpad eine Maus)
const istIPad = () => /iPad/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
const ksFinger = () => istIPad() || matchMedia('(pointer:coarse)').matches && !matchMedia('(hover:hover)').matches;
function ksOpen(kid) { if (document.querySelector('.pr:not(.lfc-prw)') || document.getElementById('lfc-root')) return; const vo = ksFinger(); if (vo) VORORT.on = true; openPres(0, { ohne: true, kid: kid || state.klasse, vorort: vo }); const ov = document.querySelector('.pr:not(.lfc-prw)'); if (!vo) return; if (!ov) { VORORT.on = false; return; } ov.addEventListener('lw-close', () => { setTimeout(() => { if (!document.querySelector('.pr:not(.lfc-prw)')) VORORT.on = false; }, 60); }); lfcStart({ vorort: true }); }
function openPres(start, opts = {}) {
  // ohne: Klassenbildschirm, also Werkzeuge und Szenen ohne eine Stunde dahinter
  const klP = KL(opts.ohne ? opts.kid || state.klasse : state.sheet.klasse);
  // Wände statt Folien: Die Klasse präsentiert, was die Lehrkraft gebaut hat (021f)
  const wand = !opts.ohne && !opts.board && !opts.folien && wandAn(); let WK = wand ? waKarten() : null;
  let S; if (wand) { S = waFolien(WK); S.bar = []; } else if (opts.ohne) { S = [{ k: 'ohne', bid: 'frei' }]; S.bar = []; } else if (opts.board) { S = [{ k: 'blank', pat: 'kariert', id: 'bl-' + uid() }]; S.bar = []; } else try { S = presSlides(); } catch (err) { console.error(err); toast('Die Präsentation ließ sich nicht erstellen.'); return; }
  if (wand && !S.length) { toast('In dieser Stunde ist noch nichts, was an die Wand kann. Leg zuerst eine Aufgabe oder einen Text an.'); return; }
  if (!S.length) { toast('Es ist keine Folie ausgewählt. Im Bereich „Präsentation“ lassen sich Folien wählen.'); return; }
  const m = opts.ohne ? defaultMeta('', klP.id) : state.sheet.meta; const foot = opts.board || opts.ohne ? '' : esc(state.sheet.abs ? stTitle(state.sheet) : [m.nr ? 'AB ' + m.nr : '', plainText(titelEcht(m) || '')].filter(Boolean).join(' · '));
  const PO = { board: !!opts.board, wand, ohne: opts.ohne ? klP.id : '', pk: !opts.board && !opts.ohne && klP.fach === 'gp', fotos: !opts.board && !opts.ohne && fotoOK() && !!(state.sheet && state.sheet.id) };
  const ov = el(`<div class="pr${opts.board ? ' pro-frei' : ''}${opts.ohne ? ' pr-ohne' : ''}${wand ? ' pr-wand' : ''}${opts.vorort ? ' pr-unten' : ''}" role="dialog" aria-label="${opts.ohne ? 'Klassenbildschirm' : 'Präsentation'}" tabindex="-1"><div class="pr-stage"><div class="pr-slide"></div></div>${proLeisteHTML(PO)}<aside class="pr-side" aria-label="Referentenansicht"></aside>${proObenHTML(PO)}</div>`);
  setAccent(ov, m);
  // Zeit ausblenden (für Klassen, die Zeitdruck stresst): Timer laufen weiter, sind aber unsichtbar; gemerkt je Klasse
  const ntKey = klP.id;
  const ntSet = on => { ov.classList.toggle('pr-notime', on); const bt = ov.querySelector('[data-p="notime"]'); if (bt) bt.querySelector('b').textContent = on ? 'Zeit einblenden' : 'Zeit ausblenden'; };
  const ntToggle = () => { const on = !ov.classList.contains('pr-notime'); ntSet(on); mirror(); if (!state.prefs.noTime) state.prefs.noTime = {}; if (on) state.prefs.noTime[ntKey] = true; else delete state.prefs.noTime[ntKey]; savePrefs(); };
  ntSet(!!(state.prefs && state.prefs.noTime && state.prefs.noTime[ntKey])); document.body.appendChild(ov);
  const stage = ov.querySelector('.pr-stage'), slide = ov.querySelector('.pr-slide'), $p = q => ov.querySelector(q);
  const P = { i: Math.min(Math.max(0, +start || 0), S.length - 1), cur: 0, max: 0 };
  const TBo = tafelBoard({ ov, stage, slide, S, meta: m, klId: ntKey, gs: klP.stufe === 'gs', on: !!opts.ohne || wand || presModeOf(klP.id) === 'tafel', ohne: !!opts.ohne || wand, wand: wand ? { M: r => WK.M.get(r), rev: () => +state.sheet.updatedAt || 0, reihe: (id, L) => { const w = (state.sheet.waende || []).find(q => q && q.id === id); if (w) { w.t = L; state.touched = true; scheduleSave(); } } } : null, fw: opts.board || opts.ohne || wand ? null : s => wzVon(state.sheet, s), zoom: () => ZP.jetzt().z, idx: () => P.i, go: i => { P.i = i; show(); }, awOk: () => awOk(), aw: () => AW, rescale: () => { modus(); awScale(); INK.draw(); }, onSync: () => lfcTfl(), ui: () => { ksSeite(); nextUi(); lfcHb(); } });
  // Klassenbildschirm: Jede Szene hat ihre eigene Schreibfläche über den Werkzeugen
  const ksSeite = () => { if (!opts.ohne) return; const k = TBo.sz() || 'frei'; if (S[0].bid === k) return; S[0].bid = k; if (!BOARD.open) INK.slide(S[0]); if (LFC) lfcFull('sl'); };
  let ksT = 0; const ksMerk = () => { if (!opts.ohne) return; clearTimeout(ksT); ksT = setTimeout(() => { const O = {}; Object.entries(inkStore).forEach(([k, L]) => { if (/^ohne:/.test(k) && L.length) O[k] = L.slice(-1500); }); ksInkSetz(klP.id, O); }, 700); };
  // Stift: Notizen je Folie, mit der Stunde gespeichert (leere Tafelseiten und die freie Tafel nur für diese Präsentation)
  // Tafel über der Präsentation: eigene leere Seite, die beim Schließen bis zum Ende der Präsentation erhalten bleibt
  const BOARD = { open: false, kind: 'tafel', s: { k: 'blank', pat: 'kariert', id: 'bl-tafel' } };
  // Geschichte: Pro-und-Contra-Tafel zur Stundenfrage, mit der Stunde gespeichert
  const pkOn = PO.pk;
  const pkSaved = state.sheet.pk && typeof state.sheet.pk === 'object' ? state.sheet.pk : {};
  BOARD.pk = { k: 'blank', pk: true, pat: 'weiss', id: 'pk', q: tfStr(m.frage).trim(), h: Math.max(900, Math.min(9000, +pkSaved.h || 900)), sy: 0, own: Array.isArray(pkSaved.lab) && pkSaved.lab.length === 2 ? pkSaved.lab.map(x => String(x || '').slice(0, 40)) : null };
  const pkLab = () => { const pk = BOARD.pk; const auto = pkAuto(pk.q); pk.lab = pk.own || auto || ['Pro', 'Contra']; pk.either = !!(pk.own ? !(pk.own[0] === 'Pro' && pk.own[1] === 'Contra') : auto); pk.auto = auto; };
  pkLab();
  const curSl = () => (BOARD.open ? (BOARD.kind === 'pk' ? BOARD.pk : BOARD.kind === 'foto' ? BOARD.foto : BOARD.s) : S[P.i]);
  // Fotos vom iPad/Handy: erst nur hier in der Vorschau; „Zeigen“ (hier oder am Gerät) legt sie als Sicherungsfolie auf den Beamer
  // Ohne Stunde gibt es keine Fotos, aber iPad und Handy steuern die Werkzeuge genauso
  const foOn = !opts.board && (!!opts.vorort || fotoOK() && !!(opts.ohne || state.sheet && state.sheet.id));
  const FO = { list: [], loaded: false };
  BOARD.foto = { k: 'foto', id: 'foto', items: [], view: { s: 1, cx: .5, cy: .5 }, live: null, las: null };
  const boarding = () => BOARD.open || !!opts.board;
  // Tafel immer bildschirmfüllend: ohne Tafelansicht-Rahmen und, ohne Beamerfenster, im Vollbild des Browsers
  const boardFull = on => { try { if (on && !awOk() && !document.fullscreenElement && document.documentElement.requestFullscreen) { BOARD.fs = true; document.documentElement.requestFullscreen().catch(() => { BOARD.fs = false; }); } else if (!on && BOARD.fs) { BOARD.fs = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } } catch {} };
  const boardSet = (on, kind) => { if (opts.board) return; if (kind) BOARD.kind = kind; const was = BOARD.open; BOARD.open = on; ov.classList.toggle('pr-boarding', on); if (on !== was && !opts.ohne) boardFull(on); modus(); awScale();
    ov.querySelectorAll('.pr-tafelbtn').forEach(b => { const mine = on && BOARD.kind === b.dataset.kind; b.setAttribute('aria-pressed', String(mine)); b.querySelector('span').textContent = mine ? (opts.ohne ? 'Tafel zu' : 'Zur Folie') : b.dataset.label; }); show(); ov.focus(); };
  const boardT = kind => (BOARD.open && BOARD.kind === kind ? boardSet(false) : boardSet(true, kind));
  const pkSave = () => { if (!pkOn) return; const L = inkStore.pk || []; if (!L.length && BOARD.pk.h <= 900 && !BOARD.pk.own) delete state.sheet.pk; else state.sheet.pk = { ink: L, h: BOARD.pk.h, ...(BOARD.pk.own ? { lab: BOARD.pk.own } : {}) }; if (state.sheet.example) state.sheet.example = false; state.touched = true; scheduleSave(); };
  const inkStore = { ...(opts.ohne ? ksInk(klP.id) : {}), ...(pkOn && Array.isArray(pkSaved.ink) ? { pk: pkSaved.ink.filter(x => x && Array.isArray(x.p)).slice(0, 3000) } : {}) };
  const INK = inkLayer({ ov, stage, store: inkStore, tafel: () => TBo.isOn() && !boarding() && !opts.ohne && !wand, lage: () => TBo.lage(), sperre: () => TBo.ohneF() && !boarding() && !opts.ohne, awOk: () => awOk(), aw: () => AW, saved: remote => { ksMerk(); if (curSl().id === 'pk') pkSave(); if (!remote || (LFC && Object.values(LFC.devs || {}).filter(t => Date.now() - t < 90000).length > 1)) lfcPushSoon(); },
    off: () => { const b2 = curSl(); return b2 && b2.k === 'blank' ? b2.sy || 0 : 0; },
    setPat: v => { curSl().pat = v; show(); }, curPat: () => (curSl() || {}).pat || 'weiss', modus: () => modus() });
  // Ausschnitt, den die Companion-App mit zwei Fingern wählt
  const ZP = presZoom({ buehnen: () => [stage, awOk() ? AW.document.querySelector('.pr-stage') : null].filter(Boolean), nach: z => { INK.zoom(z); $p('.pr-bar [data-p="zmaus"]').hidden = !ZP.an(); } });
  const T = { left: 0, full: 0, run: false, end: 0, id: 0, slide: -1, cid: 0 };
  // Uhrzeit-Plan der Stunde; gilt nur, solange die Uhr in der Stundenzeit liegt (sonst wie bisher Minuten herunterzählen)
  let PLAN = uhrOn() && !opts.ohne ? stPlan() : null;
  const slideBid = sl => (sl.k === 'step' ? sl.b && sl.b.id : sl.k === 'tasks' ? ((sl.items || []).find(x => (x.bmin || 0) === tsMin(sl)) || {}).bid : null);
  const clockEnd = sl => { if (!PLAN) return null; const n = nowMin(); if (n < PLAN.s0 - 10 || n > PLAN.end) return null; const r = planEnd(PLAN, slideBid(sl), n); if (!r) return null; return Date.now() + Math.max(1, r.end - n) * 60000; };
  const hhmm = ms => { const d = new Date(ms); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const fmt = sec => (sec > 0 ? Math.ceil(sec / 60) + ' Min.' : '0 Min.');
  // Warnung, bevor ein laufender Timer vorzeitig endet (Zurücksetzen, Beenden, anderer Timer); Blättern hält ihn nicht an
  let W = null;
  const warnClose = () => { if (!W) return; W.el.remove(); W = null; ov.focus(); };
  const tmWarn = (msg, okLabel, onOk) => {
    if (!T.run || T.left <= 0) { onOk(); return; }
    warnClose();
    const other = T.slide !== P.i ? ` auf Folie ${T.slide + 1}` : '';
    const w = el(`<div class="pr-warn" role="alertdialog" aria-modal="true" aria-labelledby="pr-warn-t" aria-describedby="pr-warn-d"><div class="pr-warn-c"><b id="pr-warn-t">Der Timer${other} läuft noch</b><p id="pr-warn-d">Noch <span class="pr-warn-l">${fmt(T.left)}</span> ${msg}</p><div class="pr-warn-a"><button type="button" data-w="ok">${okLabel}</button><button type="button" data-w="keep">Weiterlaufen lassen</button></div></div></div>`);
    ov.appendChild(w); W = { el: w, ok: onOk }; w.querySelector('[data-w="keep"]').focus();
  };
  const scale = () => { const k = Math.min(stage.clientWidth / 1600, stage.clientHeight / 900); slide.style.transform = boarding() ? `translate(-50%,-50%) scale(${k})` : TBo.slideTf(k); TBo.place(k); INK.place(k); ZP.neu(); };
  // Leiste fest (Schreiben, Tafel, Folie mit Timer, Referentenansicht) oder nur bei Mausbewegung
  const fest = () => boarding() || TBo.isOn() || INK.pen() || ov.classList.contains('pr-ref');
  const modus = () => { const f = fest(), was = ov.classList.contains('pro-fest'); ov.classList.toggle('pro-fest', f); ov.classList.toggle('pro-pal', INK.pen()); if (was !== f) UI.wach(); scale(); if (slide.firstChild) tmShow(); };
  const UI = proUI({ ov, stage, S, idx: () => P.i, go: i => { if (BL) blank(BL); if (BOARD.open) boardSet(false); P.i = i; show(); }, ink: { active: () => INK.active(), isLaser: () => INK.isLaser(), point: e => INK.point(e) }, store: inkStore, fest, ...PO });
  const nextUi = () => { const n = $p('[data-p="next"]'), last = P.i >= S.length - 1 && P.cur >= P.max, neu = !!opts.board && last;
    const of = TBo.ohneF(); n.querySelector('b').textContent = BL ? 'Bild zeigen' : BOARD.open ? (opts.ohne ? 'Tafel zu' : 'Zur Folie') : of ? 'Folie zeigen' : neu ? 'Neue Seite' : 'Weiter';
    if (wand) { const z = TBo.zuL()[0], nw = S[P.i + 1]; n.querySelector('b').textContent = BL ? 'Bild zeigen' : BOARD.open ? 'Zur Wand' : 'Weiter'; n.querySelector('small').textContent = BL || BOARD.open ? '' : z ? z[0] : nw ? 'Wand: ' + nw.W.l : 'letzte Wand'; n.disabled = !z && !nw && !BL && !BOARD.open; $p('[data-p="prev"]').disabled = false; waLeiste(); return; }
    n.querySelector('small').textContent = BL || opts.ohne ? '' : BOARD.open || of ? proLab(S[P.i]) : P.cur < P.max ? `Schritt ${P.cur + 1} von ${P.max}` : neu ? '' : last ? 'letzte Folie' : proLab(S[P.i + 1]);
    n.disabled = last && !BL && !BOARD.open && !neu && !of; $p('[data-p="prev"]').disabled = !P.i && !P.cur && !BL && !BOARD.open && !of; };
  // Tasten für die Teile der Wand, am Rechner in einem kleinen Feld über der Leiste (am iPad: 077d)
  const waLeiste = () => { const n = $p('.pr-teile'), n2 = $p('.prs-teile'), b = $p('[data-p="teile"]'); if (!n) return; const L = TBo.teile(), h = L.map(x => `<button type="button" data-twz="${esc(x.i)}" aria-pressed="${x.an}" title="${x.an ? 'Verdecken' : 'An die Wand holen'}"><i>${lfcTic(waTic(x), 24)}</i><span><b>${esc(x.n[0])}</b>${x.n[1] ? `<small>${esc(x.n[1])}</small>` : ''}</span>${twIc(x.an ? 'auge' : 'zu', 20)}</button>`).join('') || '<p>Auf dieser Wand steht noch nichts.</p>'; [n, n2].forEach(q => { if (q && q._h !== h) { q._h = h; q.innerHTML = h; } }); const z = L.filter(x => !x.an).length, q = b && b.querySelector('em'); if (q) { q.hidden = !z; q.textContent = z; } };
  const waAuf2 = on => { const n = $p('.pr-teile'), b = $p('[data-p="teile"]'); if (!n) return; on = on === undefined ? n.hidden : on; n.hidden = !on; if (b) b.setAttribute('aria-expanded', String(on)); if (on) waLeiste(); };
  const apply = () => {
    slide.querySelectorAll('[data-st]').forEach(e => e.classList.toggle('tf-hid', +e.dataset.st > P.cur));
    $p('.pr-n').textContent = `${P.i + 1} / ${S.length}` + (P.max ? ` · Schritt ${P.cur} von ${P.max}` : '');
    $p('.pro-cnt').textContent = `${P.i + 1} von ${S.length}`; nextUi();
    if (!opts.board) { const tips = slide.querySelector('.pr-tips'); $p('[data-p="tip"]').hidden = !tips; if (tips) $p('[data-p="tip"]').disabled = !tips.querySelector('[hidden]');
      const eh = slide.querySelector('.pr-eh'); $p('[data-p="eh"]').hidden = !eh; if (eh) $p('[data-p="eh"]').setAttribute('aria-pressed', String(!eh.hidden)); }
    { const f = curSl().k === 'foto'; ['pen', 'hl', 'er'].forEach(k => { $p(`.pr-bar [data-p="${k}"]`).disabled = f; }); }
    tmShow(); mirror(); refSide(); lfcHb();
  };
  const tmShow = () => {
    const el2 = slide.querySelector('.pr-timer'); const mine = T.slide === P.i;
    const low = mine && T.full > 0 && T.left > 0 && T.left <= T.full * 0.3;
    let sec0 = 0;
    if (el2) { let sec = mine ? T.left : +el2.dataset.min * 60; let bis = '';
      if (mine && T.run) bis = hhmm(T.end); else if (!mine || (T.left <= 0 && !T.full)) { const ce = clockEnd(S[P.i]); if (ce) { sec = Math.round((ce - Date.now()) / 1000); bis = hhmm(ce); } } sec0 = sec;
      const over = mine && T.full > 0 && T.left <= 0 && !T.run, md = tmMode(); let main = over ? 'Zeit um' : fmt(sec), sub = bis ? 'bis ' + bis : '';
      if (!over && md === 'ende' && bis) { main = 'bis ' + bis; sub = ''; } else if (md === 'timer' || md === 'ende') sub = '';
      el2.innerHTML = `<b>${main}</b>${sub ? `<small>${sub}</small>` : ''}`; el2.classList.toggle('pr-tm-ende', !over && md === 'ende' && !!bis); el2.classList.toggle('end', mine && T.left <= 0 && !T.run && T.full > 0); el2.classList.toggle('run', mine && T.run); el2.classList.toggle('low', low); }
    const tb = slide.querySelector('.pr-tbar'); if (tb) { const f = mine && T.full ? T.left / T.full : 1; tb.firstChild.style.width = (f * 100).toFixed(2) + '%'; tb.classList.toggle('end', mine && T.left <= 0 && T.full > 0); tb.classList.toggle('run', mine && T.run); tb.classList.toggle('low', low); }
    slide.classList.toggle('t-low', low && T.run);
    if (!opts.board && !opts.ohne) {
      const c = $p('.pr-clock'), vp = vpOf(), z = vp.slot && zeitenOf(state.sheet.meta.school).find(x => x.id === vp.slot); c.hidden = !uhrOn(); c.querySelector('b').textContent = PLAN ? 'Zeit der Stunde ändern' : 'Stunde wählen'; let cs = c.querySelector('small'); if (!cs) { cs = document.createElement('small'); c.querySelector('span').appendChild(cs); } cs.textContent = PLAN ? `${z && z.l ? z.l + ' · ' : ''}${hmFmt(PLAN.s0)}–${hmFmt(PLAN.end)} Uhr` : 'Zeigt dir, wie lange die Stunde noch geht';
      // Timer in der Leiste: läuft er auf einer anderen Folie, steht das daneben
      const tb2 = $p('[data-p="timer"]'), an = T.run && mine, pau = !T.run && mine && T.left > 0 && T.left < T.full, um = mine && T.full > 0 && T.left <= 0 && !T.run, fremd = T.run && !mine;
      const eig = tmMin(), nurF = fremd && !eig;
      $p('.pr-tm').hidden = !T.run && (BOARD.open || TBo.hat('timer')); tb2.classList.toggle('an', an || nurF); tb2.classList.toggle('low', (an || nurF) && T.full > 0 && T.left <= T.full * 0.3);
      tb2.querySelector('.pro-tmz').textContent = um ? 'Zeit um' : an || pau || nurF ? proMs(T.left) : eig ? fmt(sec0 || eig * 60) : '';
      tb2.querySelector('.pro-tma').textContent = an || nurF ? 'Pause' : um ? 'Neu' : eig ? 'Start' : 'Timer'; tb2.classList.toggle('leer', !eig && !T.run);
      tb2.title = an || nurF ? 'Timer anhalten (T)' : pau ? 'Timer fortsetzen (T)' : eig ? 'Timer starten (T)' : 'Timer für diese Folie (T)';
      $p('.pro-tmr').hidden = !eig && !T.run; $p('.pr-bar [data-p="treset"]').hidden = !(mine && T.full > 0);
      $p('.pr-tl').textContent = fremd ? `Folie ${T.slide + 1}${eig ? ': ' + (tmMode() === 'ende' ? 'bis ' + hhmm(T.end) : proMs(T.left)) : ''}` : ''; $p('.pr-tl').classList.toggle('low', fremd && T.left <= T.full * 0.3);
    }
    if (W) { const l = W.el.querySelector('.pr-warn-l'); if (l) l.textContent = fmt(T.left); }
    mirrorT();
  };
  /* ---------- Zweiter Bildschirm: Beamerfenster zeigt die Folie, dieses Fenster die Referentenansicht ---------- */
  let AW = null, awPoll = 0, awWake = null, sideKey = '';
  const awOk = () => !!(AW && !AW.closed && AW.document && AW.document.querySelector('.pr-slide'));
  let AWnative = false, BL = '';
  const awScale = () => { if (!awOk()) return; const d = AW.document, st = d.querySelector('.pr-stage'), sl = d.querySelector('.pr-slide'); const k = Math.min(st.clientWidth / 1600, st.clientHeight / 900); sl.style.transform = boarding() ? `translate(-50%,-50%) scale(${k})` : TBo.slideTf(k); TBo.placeAw(d, k); INK.placeAw(d, k); d.querySelector('.pr').classList.toggle('pr-boarding', boarding()); ZP.neu(); };
  const mirror = () => { if (!awOk()) return; TBo.mirror(); AW.document.querySelector('.pr').classList.toggle('pr-boarding', boarding()); INK.draw(); const d = AW.document, sl = d.querySelector('.pr-slide'); if (ytOn === P.i && sl.querySelector('.pr-yt.on iframe')) { awScale(); return; } sl.className = slide.className; sl.style.cssText = slide.style.cssText; sl.innerHTML = slide.innerHTML; d.querySelector('.pr').classList.toggle('pr-notime', ov.classList.contains('pr-notime')); awScale(); };
  // Think-Pair-Share: aktiven Schritt markieren (auch im Beamerfenster)
  const tpsSet = i => { const L = slide.querySelector('.pr-tps'); if (!L) return false; const cur = +(L.dataset.on ?? -1); const v = cur === i ? -1 : i;
    const apply = el => { if (!el) return; el.dataset.on = v; el.classList.toggle('act', v >= 0); el.querySelectorAll('.pr-tps-s').forEach(x => x.classList.toggle('on', +x.dataset.tps === v)); };
    apply(L); if (awOk()) apply(AW.document.querySelector('.pr-slide .pr-tps')); return true; };
  const mirrorT = () => { if (!awOk()) return; const d = AW.document; ['.pr-timer', '.pr-tbar'].forEach(q => { const a = slide.querySelector(q), b = d.querySelector('.pr-slide ' + q); if (a && b) { b.className = a.className; b.innerHTML = a.innerHTML; } }); d.querySelector('.pr-slide').className = slide.className; };
  const refSide = () => {
    if (!ov.classList.contains('pr-ref')) return; const sd = $p('.pr-side'); const nx = S[P.i + 1];
    const notes = []; const eh = slide.querySelector('.pr-eh'), tp = slide.querySelector('.pr-tips');
    [tp, eh].forEach(n => { if (!n) return; const c = n.cloneNode(true); c.hidden = false; c.classList.remove('pr-pop'); c.querySelectorAll('[hidden]').forEach(x => { x.hidden = false; x.classList.add('prs-later'); }); notes.push(c.outerHTML); });
    const key = P.i + '|' + P.cur + '|' + S.length + '|' + sd.clientWidth;
    if (key !== sideKey) {
      sideKey = key; const w = Math.max(160, sd.clientWidth - 36); const bar = S.bar || [], sl = S[P.i];
      const nxt = P.cur < P.max ? `<div class="prs-step">Noch ${P.max - P.cur} ${P.max - P.cur === 1 ? 'Schritt' : 'Schritte'} auf dieser Folie</div>` : '';
      { const t = slImp(null, sl), nt = sl && sl.k === 'step' && sl.b ? tfStr(sl.b.note).trim() : ''; if (nt) notes.unshift(`<div class="prs-nt">${parasHTML(nt)}</div>`); if (t) notes.unshift(`<div class="prs-imp"><b>Impuls</b>${parasHTML(t)}</div>`); }
      const fL = FO.list.slice(-3).reverse(), fn = FO.list.filter(f => f._new).length;
      sd.innerHTML = `<div class="prs-top"><button type="button" class="prs-clock" data-p="slot" title="Zeit der Stunde wählen"></button><button type="button" class="pro-b rot" data-p="close" title="Präsentation beenden (Esc)">${PRO_X}<span>Beenden</span></button></div><div class="prs-rest"></div><div class="prs-tm"></div>
        ${foOn && fL.length ? `<div class="prs-fo${fn ? ' new' : ''}"><div class="prs-h">Fotos${fn ? ` <small>${fn} neu</small>` : ''}</div><div class="prs-fol">${fL.map(f => `<button type="button" class="prs-fot${f._new ? ' new' : ''}" data-foshow="${f.id}" title="Am Beamer zeigen"><img alt="" data-p="${esc(f.path)}"><span>Zeigen</span></button>`).join('')}</div></div>` : ''}
        ${opts.ohne ? '' : wand ? `<div class="prs-h">Teile dieser Wand</div><div class="prs-teile"></div><div class="prs-h">Notizen</div><div class="prs-notes">${notes.join('') || '<p class="prs-none">Zu dieser Wand steht nichts.</p>'}</div>` : `<div class="prs-h">Als Nächstes</div>${nxt}${nx ? `<div class="pr-thumb prs-next" style="--tw:${w}px;--k:${(w / 1600).toFixed(4)}"><div class="pr-slide pr-k-${nx.k}${bar.length ? ' has-bar' : ''}"><div class="pr-accent"></div>${presSlideHTML(nx, bar)}${presBarHTML(bar, nx.bi)}<div class="pr-foot"><span></span><span>${P.i + 2}</span></div></div></div>` : '<div class="prs-end">Das ist die letzte Folie.</div>'}
        <div class="prs-h">Notizen</div><div class="prs-notes">${notes.join('') || '<p class="prs-none">Zu dieser Folie steht nichts.</p>'}</div>`}
        <div class="prs-aw">${lfcIc('tv', 20)}<span>${awOk() ? (opts.ohne || wand ? 'Der Beamer zeigt alles ohne Knöpfe' : 'Beamer zeigt nur die Folie') : 'Das Beamerfenster ist zu.'}</span></div>`;
      if (foOn) fotoThumbs(sd); if (wand) waLeiste();
      const ns = sd.querySelector('.prs-next .pr-slide'); if (ns) { try { prFit(ns, nx); tfDraw(ns); phbFit(ns); } catch {} }
    }
    refClock();
  };
  const refClock = () => {
    if (!ov.classList.contains('pr-ref')) return; const c = $p('.prs-clock'); if (c) c.textContent = hhmm(Date.now());
    const rs = $p('.prs-rest'); if (rs) { const n = PLAN ? Math.ceil(PLAN.end - nowMin()) : 0; rs.textContent = PLAN ? (n > 0 && n <= 300 ? `noch ${n} Min. bis zum Stundenende` : `Stunde ${hmFmt(PLAN.s0)}–${hmFmt(PLAN.end)} Uhr`) : ''; rs.classList.toggle('low', !!PLAN && n > 0 && n <= 5); }
    const t = $p('.prs-tm'); if (t) { t.textContent = T.run || (T.slide >= 0 && T.full && T.left < T.full) ? `Timer${T.slide !== P.i ? ' (Folie ' + (T.slide + 1) + ')' : ''}: ${fmt(T.left)}${T.run ? ' · bis ' + hhmm(T.end) : ' · angehalten'}` : ''; t.classList.toggle('low', T.run && T.full > 0 && T.left <= T.full * 0.3); }
  };
  const refUi = on => { ov.classList.toggle('pr-ref', on); const b = $p('.pro-menu [data-p="ref"]'); b.querySelector('b').textContent = on ? 'Beamerfenster schließen' : 'Referentenansicht'; { const x = b.querySelector('small'); if (x) x.hidden = on; } sideKey = ''; modus(); UI.wach(); if (on) refSide(); else $p('.pr-side').innerHTML = ''; };
  const refClose = () => { AWnative = false; if (window.abDesktop && window.abDesktop.restore) window.abDesktop.restore().catch(() => {}); clearInterval(awPoll); awPoll = 0; if (awWake) { awWake(); awWake = null; } try { if (AW && !AW.closed) AW.close(); } catch {} AW = null; refUi(false); ov.focus(); };
  const awBuild = (hint) => {
    const d = AW.document; d.open(); d.write('<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LehrWerk · Beamer</title></head><body></body></html>'); d.close();
    [...document.documentElement.attributes].forEach(a => { if (a.name !== 'style') d.documentElement.setAttribute(a.name, a.value); });
    document.querySelectorAll('style, link[rel="stylesheet"]').forEach(n => d.head.appendChild(d.importNode(n, true)));
    d.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
    d.body.innerHTML = `<div class="pr pr-aud ${[...ov.classList].filter(c => /^d-|^tone$|^kl-gs$/.test(c)).join(' ')}" style="${esc(ov.style.cssText)}"><div class="pr-stage"><div class="pr-slide"></div></div><div class="pr-aud-hint"><b>Beamerfenster</b><span>${hint}</span></div></div>`;
    const hd = () => { const h = d.querySelector('.pr-aud-hint'); if (h) h.hidden = !!d.fullscreenElement; awScale(); };
    d.addEventListener('fullscreenchange', hd);
    d.addEventListener('click', e => { if (e.target.closest('.pr-yt-go')) { ytPlay(); return; } if (e.target.closest('.pr-yt.on')) return; if (!AWnative && !d.fullscreenElement && d.documentElement.requestFullscreen) { d.documentElement.requestFullscreen().catch(() => {}); return; } next(); });
    AW.addEventListener('blur', () => setTimeout(() => { try { const a = AW.document.activeElement; if (a && a.tagName === 'IFRAME') a.blur(); } catch {} }, 60));
    d.addEventListener('keydown', e => { if (e.key === 'Escape' && d.fullscreenElement) return; key(e); });
    AW.addEventListener('resize', awScale);
    AW.addEventListener('pagehide', () => setTimeout(() => { if (!AW || AW.closed) refClose(); }, 300));
    mirror(); setTimeout(awScale, 60);
    awWake = keepAwake(AW, true);
  };
  const refOpen = async () => {
    if (AW && !AW.closed) { refClose(); return; }
    let other = null, many = null, perm = null;
    try { if ('getScreenDetails' in window && navigator.permissions) { perm = (await navigator.permissions.query({ name: 'window-management' })).state; if (perm === 'granted') { const sd = await window.getScreenDetails(); many = sd.screens.length; other = sd.screens.find(x => x !== sd.currentScreen) || null; } } } catch {}
    const feat = other ? `popup,left=${other.availLeft},top=${other.availTop},width=${other.availWidth},height=${other.availHeight},fullscreen` : `popup,width=${Math.min(1280, screen.availWidth)},height=${Math.min(760, screen.availHeight)}`;
    AW = window.open('', 'abomat-beamer', feat);
    if (!AW) { toast('Das Beamerfenster wurde blockiert. Bitte Pop-ups für diese Seite erlauben und erneut versuchen.'); return; }
    const api = 'getScreenDetails' in window;
    awBuild(other ? 'Einmal klicken: Vollbild.' : api ? 'Einmal klicken: Vollbild. Steht dieses Fenster nicht auf dem Beamer, zuerst hinüberziehen.' : 'Dieses Fenster auf den Beamer ziehen und dort einmal klicken: Vollbild.');
    refUi(true);
    awPoll = setInterval(() => { if (!AW || AW.closed) refClose(); else refClock(); }, 1000);
    if (api && !other && perm !== 'denied') {
      try { const sd = await window.getScreenDetails(); many = sd.screens.length; other = sd.screens.find(x => x !== sd.currentScreen) || null;
        if (other && AW && !AW.closed) { AW.moveTo(other.availLeft, other.availTop); AW.resizeTo(other.availWidth, other.availHeight); const h = AW.document.querySelector('.pr-aud-hint span'); if (h) h.textContent = 'Einmal klicken: Vollbild.'; } } catch {}
    }
    const D = window.abDesktop;
    if (D && D.audPlace) { try { const r = await D.audPlace(); if (r && r.ok && AW && !AW.closed) { AWnative = true; many = r.n; const h = AW.document.querySelector('.pr-aud-hint'); if (h) h.hidden = true; setTimeout(awScale, 120); } else if (r) many = r.n; } catch {} }
    if (many === 1) {
      if (D && D.extend && D.win32) toast('Nur ein Bildschirm erkannt. Steht Windows auf „Duplizieren“?', 'Auf „Erweitern“ umschalten', async () => { toast('Bildschirme werden umgeschaltet …'); const r = await D.extend(); if (r && r.ok) { if (AW && !AW.closed) { const q = await D.audPlace(); if (q && q.ok) { AWnative = true; const h = AW.document.querySelector('.pr-aud-hint'); if (h) h.hidden = true; setTimeout(awScale, 120); } } toast('Beamer auf „Erweitern“ gestellt. Nach der Präsentation stellt LehrWerk wieder um.'); } else toast('Kein zweiter Bildschirm gefunden. Ist der Beamer angeschlossen und eingeschaltet?'); });
      else toast('Es ist nur ein Bildschirm angeschlossen. Am Beamer unter Windows mit Win+P „Erweitern“ wählen, am Mac in den Displays „Spiegeln“ ausschalten.');
    }
    sideKey = ''; refSide();
  };
  window.addEventListener('pagehide', () => { try { if (AW && !AW.closed) AW.close(); } catch {} });
  if (PLAN) T.cid = setInterval(() => { if (!T.run) tmShow(); }, 15000);
  // Zeit der Stunde direkt in der Präsentation wählen (Zeitfenster der Schule oder Beginn + Länge)
  const slotClose = () => { const m = $p('.pr-slotm'); if (m) { m.remove(); ov.focus(); } };
  const slotApply = (start, len, id) => {
    const vp = vpOf(), m = state.sheet.meta; if (id) vp.slot = id; else delete vp.slot; vp.start = start; if (len > 0) m.lesson = String(len);
    timeSync(null); changed(false); PLAN = uhrOn() ? stPlan() : null; clearInterval(T.cid); if (PLAN) T.cid = setInterval(() => { if (!T.run) tmShow(); }, 15000);
    tmShow(); mirror(); slotClose(); toast(`Stunde: ${start}–${hmFmt(hm(start) + (Number(m.lesson) || 45))} Uhr`);
  };
  const slotOpen = () => {
    if ($p('.pr-slotm')) return slotClose();
    const Z = zeitenOf(state.sheet.meta.school).filter(z => z.s && z.e), vp = vpOf(), m = state.sheet.meta;
    const w = el(`<div class="pr-slotm" role="dialog" aria-label="Zeit der Stunde"><b>Zeit der Stunde</b>${Z.length ? `<div class="pr-slotl">${Z.map(z => `<button type="button" data-z="${esc(z.id)}" aria-pressed="${vp.slot === z.id}"><span>${esc(z.l || '')}</span><i>${esc(z.s)}–${esc(z.e)}</i></button>`).join('')}</div>` : '<small>Zeitfenster deiner Schule legst du in den Einstellungen an.</small>'}
      <div class="pr-slotc"><label>Beginn <input type="text" inputmode="numeric" data-zs value="${esc(vp.start || hmFmt(nowMin()))}" placeholder="08:00"></label><label>Länge <input type="number" min="10" max="240" step="5" data-zl value="${Number(m.lesson) || 45}"> Min.</label><button type="button" class="pr-sloto" data-zok>Übernehmen</button></div></div>`);
    ov.appendChild(w);
    w.addEventListener('click', e => { e.stopPropagation(); const zb = e.target.closest('[data-z]'); if (zb) { const z = Z.find(x => x.id === zb.dataset.z); if (z) slotApply(z.s, hm(z.e) - hm(z.s), z.id); return; }
      if (e.target.closest('[data-zok]')) { const s = w.querySelector('[data-zs]').value.trim().replace('.', ':'); if (!Number.isFinite(hm(s))) { w.querySelector('[data-zs]').focus(); return; } slotApply(hmFmt(hm(s)), +w.querySelector('[data-zl]').value || 45, ''); } });
    w.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') slotClose(); if (e.key === 'Enter') w.querySelector('[data-zok]').click(); });
    (w.querySelector('[aria-pressed="true"]') || w.querySelector('button')).focus();
  };
  ov.addEventListener('pointerdown', e => { if ($p('.pr-slotm') && !e.target.closest('.pr-slotm,[data-p="slot"]')) slotClose(); });
  const tick = () => { T.left = Math.max(0, Math.round((T.end - Date.now()) / 1000));
    if (T.full >= 60 && T.left > 0 && T.left <= T.full * 0.3) { if (!T.lowRung && !ov.classList.contains('pr-notime')) tbSoft(); T.lowRung = true; } else if (T.left > T.full * 0.3) T.lowRung = false; if (T.left <= 0) { T.run = false; clearInterval(T.id); } tmShow(); };
  // Jede Folie kann einen Timer bekommen, auch wenn beim Planen keiner eingestellt war: Aus der Zeitangabe wird der Timer, sonst erscheint er oben rechts
  const TL = {};
  const tmMin = () => { if (BOARD.open || opts.board) return 0; const e = slide.querySelector('.pr-timer'); return e ? +e.dataset.min : TL[P.i] || prMin(S[P.i]) || 0; };
  const tmBau = () => { const mn = TL[P.i]; if (!mn || BOARD.open || slide.querySelector('.pr-timer')) return false; let c = slide.querySelector('.pr-chip.pr-min');
    if (!c) { let box = slide.querySelector('.pr-chips'); if (!box) { box = el('<div class="pr-chips pro-chf"></div>'); slide.appendChild(box); } c = el('<span></span>'); box.appendChild(c); }
    c.className = 'pr-chip pr-timer'; c.dataset.min = mn; c.textContent = mn + ' Min.'; slide.classList.add('has-timer'); return true; };
  const tmBauen = mn => { TL[P.i] = mn; if (tmBau()) { slide.insertAdjacentHTML('afterbegin', '<div class="pr-tbar" aria-hidden="true"><i></i></div>'); fit(); } };
  // Timer auf eine bestimmte Zeit stellen und gleich loslaufen lassen
  const tmSet = mn => { if (BOARD.open || opts.board) return; const los = () => { clearInterval(T.id); tmBauen(mn); const e = slide.querySelector('.pr-timer'); if (e) e.dataset.min = mn; T.slide = P.i; T.full = T.left = mn * 60; T.lowRung = false; T.end = Date.now() + T.left * 1000; T.run = true; T.id = setInterval(tick, 250); tmShow(); }; if (T.run && T.slide !== P.i) tmWarn('Der neue Timer ersetzt ihn.', 'Neuen Timer starten', los); else los(); };
  const tmToggle = () => {
    if (!T.run && TBo.wt() && !BOARD.open) { TBo.tm('go'); return; }
    if (!slide.querySelector('.pr-timer') && tmMin()) { const los = () => { tmBauen(tmMin()); tmStart(); }; if (T.run && T.slide !== P.i) tmWarn('Der Timer dieser Folie ersetzt ihn.', 'Neuen Timer starten', los); else los(); return; }
    if (!slide.querySelector('.pr-timer') && !T.run) { if (!BOARD.open && !opts.board) { UI.wach(6000); UI.tmp(); } return; }
    if (T.run && T.slide !== P.i && slide.querySelector('.pr-timer')) { tmWarn('Der Timer dieser Folie ersetzt ihn.', 'Neuen Timer starten', tmStart); return; }
    if (T.run) { clearInterval(T.id); T.run = false; tick(); T.run = false; tmShow(); return; }
    tmStart();
  };
  const tmStart = () => {
    const el2 = slide.querySelector('.pr-timer'); if (!el2) return;
    if (T.slide !== P.i || T.left <= 0) { T.slide = P.i; const ce = clockEnd(S[P.i]); T.full = T.left = ce ? Math.max(60, Math.round((ce - Date.now()) / 1000)) : +el2.dataset.min * 60;
      if (ce) { const plan = +el2.dataset.min; const got = Math.round(T.left / 60); if (got < plan) toast(`Nach der Uhr bleiben ${got} statt ${plan} Min. · fertig um ${hhmm(Date.now() + T.left * 1000)}`); } }
    T.end = Date.now() + T.left * 1000; T.run = true; clearInterval(T.id); T.id = setInterval(tick, 250); tmShow();
  };
  // ±1 Minute: läuft der Timer, verschiebt sich das Ende; sonst ändert sich die Startzeit dieser Folie (nur für diese Präsentation)
  const tmAdj = d => {
    if (!T.run && TBo.wt() && !BOARD.open) { TBo.tm('adj', d); return; }
    const el2 = slide.querySelector('.pr-timer');
    if (!T.run && (T.slide !== P.i || T.left <= 0)) { if (!el2) return; T.slide = P.i; T.full = T.left = +el2.dataset.min * 60; }
    if (!T.run && T.slide !== P.i) return;
    const dd = Math.max(-T.left + (T.run ? 1 : 60), d * 60); if (!dd) return;
    T.left += dd; T.full = Math.max(T.left, T.full + dd); if (T.run) T.end += dd * 1000;
    tmShow(); toast((dd > 0 ? '+' : '−') + Math.abs(Math.round(dd / 60)) + ' Min. · noch ' + fmt(T.left));
  };
  const tmReset = () => !T.run && TBo.wt() && !BOARD.open ? TBo.tm('reset') : tmWarn('Zurücksetzen bricht ihn ab.', 'Zurücksetzen', tmResetNow);
  const tmResetNow = () => { clearInterval(T.id); T.run = false; const el2 = slide.querySelector('.pr-timer'); T.slide = el2 ? P.i : -1; T.full = T.left = el2 ? +el2.dataset.min * 60 : 0; tmShow(); };
  const fit = () => { slide.querySelectorAll('.tf-hid').forEach(e => e.classList.remove('tf-hid')); prFit(slide, S[P.i]); tfDraw(slide); phbFit(slide); apply(); };
  // Tabellen-Erwartungen aufdecken: je Tabelle die aufgedeckten Zellen („Zeile.Spalte“)
  const TBR = {};
  const tbrApply = r => { if (!r) return; r.querySelectorAll('[data-tbid]').forEach(t => { const S2 = TBR[t.dataset.tbid]; t.querySelectorAll('[data-tc]').forEach(c => c.classList.toggle('on', !!(S2 && S2.has(c.dataset.tc)))); }); };
  const tbrSet = (bid, c, on) => { bid = String(bid || ''); if (!/^[\w-]{1,40}$/.test(bid)) return; if (wand) { if (/^\d{1,3}\.\d{1,3}$/.test(String(c || ''))) TBo.zelle(bid, String(c), on); return; } const S2 = TBR[bid] = TBR[bid] || new Set();
    const all = [...slide.querySelectorAll(`[data-tbid="${bid}"] [data-tc]`)].map(e => e.dataset.tc);
    if (c === '*') { if (on == null) on = all.some(k => !S2.has(k)); all.forEach(k => (on ? S2.add(k) : S2.delete(k))); }
    else { c = String(c || ''); if (!/^\d{1,3}\.\d{1,3}$/.test(c)) return; if (on == null) on = !S2.has(c); if (on) S2.add(c); else S2.delete(c); }
    tbrApply(slide); if (awOk()) tbrApply(AW.document.querySelector('.pr-slide')); lfcHb(); };
  const tbrState = () => { const o = {}; Object.keys(TBR).forEach(k => { if (TBR[k].size) o[k] = [...TBR[k]]; }); return o; };
  const show = () => {
    if (ytOn !== P.i) { ytOn = -1; if (typeof ytBig !== 'undefined' && ytBig) ytBigSet(false); }
    ZP.fuer(BOARD.open ? BOARD.kind : 'f' + P.i); const sl = curSl(); const bar = S.bar || []; slide.className = 'pr-slide pr-k-' + sl.k + (prMin(sl) ? ' has-timer' : '') + (bar.length ? ' has-bar' : '');
    // eigene Farbe des Arbeitsblatts (falls gesetzt) für diese Folie
    if (sl.acc) { slide.style.setProperty('--acc', sl.acc.c); slide.style.setProperty('--acc-tint', sl.acc.t); } else { slide.style.removeProperty('--acc'); slide.style.removeProperty('--acc-tint'); }
    slide.innerHTML = '<div class="pr-accent"></div>' + presSlideHTML(sl, bar) + presBarHTML(bar, sl.bi) + `<div class="pr-foot"><span>${foot}${sl.ab && sl.k !== 'abhead' ? ' · ' + esc(sl.ab) : ''}</span><span>${P.i + 1}</span></div>`; tbrApply(slide);
    P.max = Math.max(0, ...[...slide.querySelectorAll('[data-st]')].map(e => +e.dataset.st)); P.cur = 0;
    tmBau(); if (slide.querySelector('.pr-timer')) slide.insertAdjacentHTML('afterbegin', '<div class="pr-tbar" aria-hidden="true"><i></i></div>');
    const im = slide.querySelector('img.pr-img'); if (im && !im.complete) im.onload = fit;
    fit(); bubScan(slide); TBo.slide(P.i); INK.slide(sl); try { if (sl.k !== 'blank' && !BOARD.open && foOn && LFC) { clearTimeout(LFC.st); LFC.st = setTimeout(() => lfcFull('sl'), 160); } } catch {} ov.classList.toggle('pr-blankcur', sl.k === 'blank'); ov.classList.toggle('pr-pkcur', !!sl.pk); hsSync();
    warnClose();
    if (slide.querySelector('.pr-timer[data-auto]') && TBo.wt()) TBo.los(); else if (slide.querySelector('.pr-timer[data-auto]') && T.slide !== P.i) tmWarn('Diese Folie startet ihren eigenen Timer und ersetzt ihn.', 'Neuen Timer starten', tmStart);
    lfcHb();
  };
  // Tafel nach unten erweitern; rechts erscheint eine Scrollleiste
  const bl = () => { const b2 = curSl(); return b2 && b2.k === 'blank' ? b2 : null; };
  const hsSync = () => { const hs = $p('.pr-vscroll'); if (!hs) return; const b2 = bl(); const H = b2 ? b2.h || 900 : 900; hs.hidden = !b2 || H <= 900; if (hs.hidden) return; const th = hs.firstElementChild; th.style.height = (900 / H * 100).toFixed(3) + '%'; th.style.top = ((b2.sy || 0) / H * 100).toFixed(3) + '%'; };
  const blankScroll = y => { const b2 = bl(); if (!b2) return; b2.sy = Math.round(Math.max(0, Math.min((b2.h || 900) - 900, y))); const d = slide.querySelector('.pr-blank'); if (d) d.style.backgroundPosition = inkBgPos(b2) || '0 0';
    if (awOk()) { const ad = AW.document.querySelector('.pr-slide .pr-blank'); if (ad) ad.style.backgroundPosition = inkBgPos(b2) || '0 0'; }
    [slide, awOk() ? AW.document.querySelector('.pr-slide') : null].forEach(r => { const q = r && r.querySelector('.pr-pk-in'); if (q) q.style.transform = `translateY(${-b2.sy}px)`; const tp = r && r.querySelector('.pr-tpl'); if (tp) tp.style.transform = `translateY(${-b2.sy}px)`; }); hsSync(); INK.draw(); lfcHb(); };
  const blankMore = () => { const b2 = bl(); if (!b2) return; b2.h = (b2.h || 900) + 900; if (b2.id === 'pk') { const q = slide.querySelector('.pr-pk-in'); if (q) q.style.height = b2.h + 'px'; pkSave(); } const from = b2.sy || 0, to = Math.min(b2.h - 900, from + 680), t0 = performance.now();
    const step = t => { const f = Math.min(1, (t - t0) / 350); blankScroll(from + (to - from) * (1 - Math.pow(1 - f, 3))); if (f < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  stage.addEventListener('wheel', e => { const b2 = bl(); if (!b2 || (b2.h || 900) <= 900) return; e.preventDefault(); const k = slide.getBoundingClientRect().height / 900 || 1; blankScroll((b2.sy || 0) + e.deltaY / k); }, { passive: false });
  // Laser an/aus; auf einer Tafelseite ist danach wieder der Stift aktiv
  const laserT = () => { INK.laser(); if (curSl().k === 'blank' && !INK.active()) INK.on(true); };
  // „Zeigen“: Stift weglegen; ist er schon weg, den roten Punkt fest an- und ausschalten
  const zeigen = () => { if (INK.pen() && curSl().k !== 'blank') INK.on(false); else laserT(); };
  const blank = mode => {
    BL = BL === mode ? '' : mode; const tgt = awOk() ? AW.document.querySelector('.pr-stage') : stage;
    [stage, awOk() ? AW.document.querySelector('.pr-stage') : null].forEach(st => { const o = st && st.querySelector(':scope > .pr-blackout'); if (o) o.remove(); });
    if (BL && tgt) tgt.insertAdjacentHTML('beforeend', `<div class="pr-blackout ${BL}"></div>`);
    ov.querySelectorAll('[data-p="black"]').forEach(b => { b.setAttribute('aria-pressed', String(!!BL)); b.querySelector('span').textContent = BL ? 'Bild zeigen' : 'Schwarz'; }); nextUi();
    lfcHb(); if (BL && tgt !== stage) toast(BL === 'w' ? 'Beamer weiß – deine Ansicht bleibt. Komma oder der Knopf hebt es auf.' : 'Beamer schwarz – deine Ansicht bleibt. Punkt oder der Knopf hebt es auf.');
  };
  // Übergang zwischen zwei Folien: erst das Beamerfenster, dann diese Ansicht festhalten, dann wechseln
  const vtGo = (dir, fn) => {
    const t = presVT(); if (!t || BOARD.open) { fn(); return; } ZP.aus(true);
    const docs = [document, awOk() ? AW.document : null].filter(Boolean); docs.forEach(d => { d.documentElement.setAttribute('data-prvt', t); d.documentElement.setAttribute('data-prvd', dir); });
    try { if (awOk() && AW.document.startViewTransition) AW.document.startViewTransition(() => new Promise(res => { try { const v = document.startViewTransition(fn); v.updateCallbackDone.then(res, res); } catch { fn(); res(); } }));
      else document.startViewTransition(fn); } catch { fn(); }
  };
  const next = () => { if (BL) { blank(BL); return; } if (BOARD.open) { boardSet(false); return; } if (opts.ohne || wand && TBo.vor()) return; if (TBo.ohneF()) { TBo.folie(); return; } if (P.cur < P.max) { P.cur++; apply(); } else if (P.i < S.length - 1) vtGo('fwd', () => { P.i++; show(); }); else if (opts.board) { S.push({ k: 'blank', pat: S[P.i].pat || 'kariert', id: 'bl-' + uid() }); P.i++; show(); } };
  const prev = () => { if (BL) { blank(BL); return; } if (BOARD.open) { boardSet(false); return; } if (opts.ohne || wand && TBo.zur()) return; if (TBo.ohneF()) { TBo.folie(); return; } if (P.cur > 0) { P.cur--; apply(); } else if (P.i > 0) vtGo('back', () => { P.i--; show(); P.cur = P.max; apply(); }); };
  const tip = () => { const tp = slide.querySelector('.pr-tips'); if (!tp) return; const h = tp.querySelector('[hidden]'); tp.hidden = false; if (h) h.hidden = false; apply(); };
  const ehT = () => { const e2 = slide.querySelector('.pr-eh'); if (!e2) return; e2.hidden = !e2.hidden; apply(); };
  const close = () => tmWarn('Beim Beenden der Präsentation wird er abgebrochen.', 'Präsentation beenden', closeNow);
  const wake = keepAwake();
  const closeNow = () => { ov.dispatchEvent(new Event('lw-close')); TBo.destroy(); INK.destroy(); ZP.stop(); UI.destroy(); RO.disconnect(); wake(); refClose(); clearInterval(T.id); clearInterval(T.cid); document.removeEventListener('keydown', key, true); window.removeEventListener('resize', scale); window.removeEventListener('lw-schrift', schrift); try { if (document.fullscreenElement) document.exitFullscreen(); } catch {} ov.remove(); };
  const key = e => {
    if (e.target && e.target.closest && e.target.closest('.pr-pkdlg')) return;
    if (TBo.keyIgnore(e)) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'z' || e.key === 'Z') && INK.active()) { e.preventDefault(); e.stopPropagation(); INK.undo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && e.target.closest && e.target.closest('.pr-slotm')) return;
    if ((e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('.pr-bar button,.pro-top button,.pro-menu button,.pr-side button')) return;
    const k = e.key; const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (W) {
      if ((k === ' ' || k === 'Enter') && e.target.closest && e.target.closest('.pr-warn button')) return;
      if (k === 'Tab') return;
      if (k === 'Escape') { stop(); warnClose(); return; }
      warnClose();
    }
    if (k === 'Escape' && TBo.zu()) { stop(); return; }
    if (wand && /^[gzhe]$/i.test(k)) return;
    if (opts.ohne && /^[gtzhe+=_-]$/i.test(k)) return; // Tasten für Folien haben hier nichts zu tun
    if (UI.taste(e)) return;
    if (foOn && k === 'Escape' && !foPan().hidden) { stop(); foPanT(false); return; }
    if (foOn && !opts.ohne && (k === 'f' || k === 'F')) { stop(); foPanT(); return; }
    if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'Enter') { stop(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { stop(); prev(); }
    else if (k === 'Home') { stop(); P.i = 0; show(); } else if (k === 'End') { stop(); P.i = S.length - 1; show(); }
    else if (k === 't' || k === 'T') { stop(); tmToggle(); } else if (k === '+' || k === '=') { stop(); tmAdj(1); } else if (k === '-' || k === '_') { stop(); tmAdj(-1); } else if (k === 'e' || k === 'E') { stop(); ehT(); } else if (k === 'z' || k === 'Z') { stop(); ntToggle(); } else if (k === 'h' || k === 'H') { stop(); tip(); }
    else if ((k === 'v' || k === 'V') && ytOn === P.i) { stop(); ytBigSet(!ytBig); } else if ((k === 'a' || k === 'A') && ytOn === P.i) { stop(); ytAufSet(); }
    else if (k === 'b' || k === 'B') { stop(); boardT('tafel'); } else if (k === '.') { stop(); blank('s'); } else if (k === ',') { stop(); blank('w'); } else if ((k === 'k' || k === 'K') && pkOn) { stop(); boardT('pk'); } else if (k === 'l' || k === 'L') { stop(); laserT(); }
    else if ((k === 'p' || k === 'P' || k === 'm' || k === 'M' || k === 'r' || k === 'R') && curSl().k !== 'foto') { stop(); INK.tool({ p: 'pen', m: 'hl', r: 'er' }[k.toLowerCase()]); UI.wach(); }
    else if (k === 'Escape') { stop(); if (INK.isLaser()) { laserT(); return; } if (INK.pen() && curSl().k !== 'blank') { INK.on(false); return; } if (BL) { blank(BL); return; } if (ZP.an()) { ZP.aus(); return; } if (BOARD.open) { boardSet(false); return; } if (!document.fullscreenElement) close(); }
  };
  /* Video: auf der Folie abspielen; mit Beamerfenster nur dort, hier bleibt die Steuerung */
  let ytOn = -1;
  const ytCmd = (doc, func) => { const f = doc && doc.querySelector('.pr-slide .pr-yt iframe'); if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*'); };
  const ytPlay = () => {
    const box = slide.querySelector('.pr-yt'); if (!box) return; ytOn = P.i;
    const ard = box.dataset.kind === 'ard';
    const ifr = `<iframe src="${esc(box.dataset.src)}" title="${ard ? 'Video aus der ARD Mediathek' : 'YouTube-Video'}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    if (awOk()) { const ab = AW.document.querySelector('.pr-slide .pr-yt'); if (ab) { ab.classList.add('on'); ab.innerHTML = ifr; }
      box.classList.add('remote'); box.querySelector('.pr-yt-ph').innerHTML = `<span class="pr-yt-t">Läuft im Beamerfenster</span><span class="pr-yt-ctl">${ard ? '' : '<button type="button" class="btn" data-yt="pause">Pause</button><button type="button" class="btn" data-yt="play">Weiter</button>'}<button type="button" class="btn" data-yt="stop">Video schließen</button></span>${ard ? '<span class="pr-yt-s">Pause und Vorspulen direkt im Player auf dem Beamer</span>' : ''}`; }
    else { box.classList.add('on'); box.innerHTML = ifr + '<button type="button" class="pr-yt-x" data-yt="stop" title="Video schließen">×</button>'; }
    setTimeout(() => ov.focus(), 400); try { ytCls(); } catch {} lfcHb();
  };
  let ytBig = false;
  let ytAuf = false;
  const ytCls = () => { const hasA = !!(slide && slide.querySelector('.pr-yt-auf'));
    [ov, awOk() ? AW.document.querySelector('.pr') : null].forEach(r => { if (!r) return; r.classList.toggle('pr-ytbig', ytBig); r.classList.toggle('pr-ytauf', ytBig && ytAuf && hasA); });
    const g = ov.querySelector('.pr-ytb'); if (g) { g.hidden = ytOn !== P.i; const a = g.querySelector('[data-p="ytauf"]'); a.hidden = !hasA; a.setAttribute('aria-pressed', String(ytAuf)); g.querySelector('[data-p="ytbig"]').setAttribute('aria-pressed', String(ytBig)); } };
  const ytBigSet = on => { ytBig = !!on; try { ytCls(); } catch {} lfcHb(); };
  const ytAufSet = on => { ytAuf = on == null ? !ytAuf : !!on; if (ytAuf && !ytBig) ytBig = true; try { ytCls(); } catch {} lfcHb(); };
  const ytStop = () => { ytOn = -1; if (ytBig) ytBigSet(false); show(); if (awOk()) mirror(); try { ytCls(); } catch {} };
  // Klick in den Player zieht den Fokus ins Video: zurückholen, damit Presenter und Pfeiltasten weiter schalten
  window.addEventListener('blur', () => setTimeout(() => { if (document.body.contains(ov) && document.activeElement && document.activeElement.tagName === 'IFRAME') ov.focus(); }, 60));
  ov.addEventListener('click', e => {
    if (wand && e.target.closest('.tw-karte .pr-yt') && !e.target.closest('.tw-c') && TBo.video(e)) { e.stopPropagation(); return; }
    if (wand && !e.target.closest('.pr-teile,[data-p="teile"]')) waAuf2(false);
    const yb = e.target.closest('.pr-yt-go, [data-yt]');
    if (yb) { e.stopPropagation(); const a = yb.dataset.yt; if (!a) ytPlay(); else if (a === 'stop') ytStop(); else ytCmd(awOk() ? AW.document : document, a === 'pause' ? 'pauseVideo' : 'playVideo'); return; }
    if (e.target.closest('.pr-slide .pr-yt.on, .pr-slide .pr-yt.remote')) return;
    if (W) { const wb = e.target.closest('[data-w]'); if (wb) { const f = W.ok, ok = wb.dataset.w === 'ok'; warnClose(); if (ok) f(); } else if (!e.target.closest('.pr-warn-c')) warnClose(); return; }
    if (e.target.closest('.pr-slide .pr-timer')) { tmToggle(); return; }
    { const tp = e.target.closest('.pr-slide .pr-tps-s'); if (tp) { tpsSet(+tp.dataset.tps); return; } }
    if (e.target.closest('.pr-more')) { blankMore(); return; }
    if (e.target.closest('.pr-vscroll')) return;
    if (foOn && e.target.closest('.lf-pan')) { if (e.target.closest('[data-lf="x"]')) foPanT(false); else fotoPanelAct(e, foPan(), state.sheet.id, FO.list, foRender, items => foShow(items)); return; }
    if (e.target.closest('.pr-slide .lf-slide')) return;
    { const fs = e.target.closest('[data-foshow]'); if (fs && foOn) { const f = FO.list.find(x => x.id === fs.dataset.foshow); if (f) { f._new = false; foBadge(); foShow([f]); } return; } }
    if (INK.eats(e)) return;
    if (TBo.click(e)) return;
    { const tc = e.target.closest('.pr-slide [data-tc]'); const tt = tc && tc.closest('[data-tbid]'); if (tt) { tbrSet(tt.dataset.tbid, tc.dataset.tc); return; } }
    const b = e.target.closest('[data-p]'); if (!b) { if (!wand && e.target.closest('.pr-stage') && !e.target.closest('.pr-pop')) next(); return; }
    const k = b.dataset.p;
    if (k === 'teile') { waAuf2(); return; }
    if (k === 'next') next(); else if (k === 'prev') prev(); else if (k === 'close') close(); else if (k === 'tip') tip(); else if (k === 'eh') ehT();
    else if (k === 'ref') refOpen(); else if (k === 'black') blank(BL || 's'); else if (k === 'zmaus') ZP.aus(); else if (k === 'swap') { if (window.abDesktop && window.abDesktop.audSwap) window.abDesktop.audSwap().then(r => { if (r && r.ok) setTimeout(() => { scale(); awScale(); }, 200); else toast('Zum Tauschen braucht es zwei Bildschirme.'); }); } else if (k === 'board') boardT(b.dataset.kind || 'tafel'); else if (k === 'laser') zeigen(); else if (k === 'pen' || k === 'hl' || k === 'er') INK.tool(k); else if (k === 'ovw') UI.ovw(); else if (k === 'menu') UI.menu(); else if (k === 'tmmore') UI.tmp(); else if (k === 'tmset') { UI.tmp(false); tmSet(+b.dataset.v); } else if (k === 'keys') UI.keys();
    else if (k === 'fotos') foPanT();
    else if (k === 'ytbig') ytBigSet(!ytBig);
    else if (k === 'ytauf') ytAufSet();
    else if (k === 'slot') { if (!opts.ohne) slotOpen(); } else if (k === 'notime') ntToggle(); else if (k === 'timer') tmToggle(); else if (k === 'treset') tmReset(); else if (k === 'tmshow') { const ks = Object.keys(TM_SHOW); state.prefs.tmShow = ks[(ks.indexOf(tmMode()) + 1) % ks.length]; savePrefs(); b.textContent = 'Auf der Folie: ' + TM_SHOW[tmMode()].label; tmShow(); } else if (k === 'tplus') tmAdj(1); else if (k === 'tminus') tmAdj(-1);
    else if (k === 'full') { try { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => toast('Vollbild ist hier nicht möglich. Im Browser geht es mit F11.')); } catch { toast('Vollbild ist hier nicht möglich. Im Browser geht es mit F11.'); } }
  });
  const schrift = () => { if (wand) TBo.wandNeu(); else if (!opts.ohne && slide.getClientRects().length) fit(); }; window.addEventListener('lw-schrift', schrift);
  document.addEventListener('keydown', key, true); window.addEventListener('resize', scale); const RO = new ResizeObserver(() => { scale(); if (ov.classList.contains('pr-ref')) { sideKey = ''; refSide(); } }); RO.observe(stage);
  if (opts.board) { ov.classList.add('pr-boarding'); boardFull(true); }
  ov.addEventListener('lw-zu', () => closeNow());
  if (wand) ov.insertAdjacentHTML('beforeend', '<div class="pr-teile" hidden role="group" aria-label="Teile dieser Wand zeigen oder verdecken"></div>');
  if (opts.ohne) { TBo.start(); boardFull(true); const w = $p('.pro-klw select'); if (w) w.addEventListener('change', () => { const kid = w.value; closeNow(); ksOpen(kid); }); }
  stage.insertAdjacentHTML('beforeend', '<button type="button" class="pr-more" title="Tafel nach unten erweitern" aria-label="Mehr Platz unten"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Platz</span></button><div class="pr-vscroll" hidden role="scrollbar" aria-label="Tafel verschieben" aria-orientation="vertical"><i></i></div>');
  { const hs = $p('.pr-vscroll'); let dr = null;
    hs.addEventListener('pointerdown', e => { const b2 = bl(); if (!b2) return; e.preventDefault(); e.stopPropagation(); const r = hs.getBoundingClientRect(), H = b2.h || 900;
      if (e.target === hs) blankScroll((e.clientY - r.top) / r.height * H - 450);
      try { hs.setPointerCapture(e.pointerId); } catch {} dr = { y: e.clientY, sy: b2.sy || 0, k: H / r.height }; });
    hs.addEventListener('pointermove', e => { if (dr) blankScroll(dr.sy + (e.clientY - dr.y) * dr.k); });
    const end = () => { dr = null; }; hs.addEventListener('pointerup', end); hs.addEventListener('pointercancel', end); }
  if (pkOn) {
    stage.insertAdjacentHTML('beforeend', `<button type="button" class="pr-pklab" title="Spaltentitel ändern">Spalten: <b></b></button><div class="pr-pkdlg" hidden role="dialog" aria-label="Spaltentitel"><label>Links <input data-pk="0" maxlength="40"></label><label>Rechts <input data-pk="1" maxlength="40"></label><div class="pr-pkdlg-b"><button type="button" data-pk="ok" class="ok">Übernehmen</button><button type="button" data-pk="pc">Pro / Contra</button><button type="button" data-pk="auto">Aus der Frage</button></div><small></small></div>`);
    const lb = $p('.pr-pklab'), dl = $p('.pr-pkdlg'); const inp = [...dl.querySelectorAll('input')];
    const lbSync = () => { lb.querySelector('b').textContent = BOARD.pk.lab.join(' / '); };
    const apply2 = own => { BOARD.pk.own = own; pkLab(); lbSync(); dl.hidden = true; pkSave(); if (BOARD.open && BOARD.kind === 'pk') show(); ov.focus(); };
    lb.addEventListener('click', e => { e.stopPropagation(); dl.hidden = !dl.hidden; if (!dl.hidden) { inp.forEach((x, i) => { x.value = BOARD.pk.lab[i]; }); dl.querySelector('small').textContent = BOARD.pk.auto ? 'Aus der Frage erkannt: ' + BOARD.pk.auto.join(' / ') : 'In der Stundenfrage steht keine Entweder-oder-Frage.'; dl.querySelector('[data-pk="auto"]').disabled = !BOARD.pk.auto; inp[0].focus(); inp[0].select(); } });
    dl.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button[data-pk]'); if (!b) return; const k = b.dataset.pk;
      if (k === 'ok') { const v = inp.map(x => x.value.trim()); apply2(v[0] && v[1] ? v : null); } else if (k === 'pc') apply2(['Pro', 'Contra']); else if (k === 'auto') apply2(null); });
    dl.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); dl.querySelector('[data-pk="ok"]').click(); } else if (e.key === 'Escape') { e.preventDefault(); dl.hidden = true; ov.focus(); } });
    lbSync();
  }
  if (foOn) {
    ov.insertAdjacentHTML('beforeend', '<div class="lf-pan" hidden role="dialog" aria-label="Fotos dieser Stunde"><div class="lf-ph"><b>📷 Fotos dieser Stunde</b><button type="button" data-lf="x" aria-label="Schließen">×</button></div><div class="lf-body"></div></div>');
  }
  function foPan() { return $p('.lf-pan'); }
  // Zustand für das Companion-Gerät
  var LFC = LFC || { sid: Math.random().toString(36).slice(2, 10), t0: Date.now(), t: 0, pt: 0 };
  function lfcState() { const pk = BOARD.pk; return { t: 'pres', v: LW_BUILD, sid: LFC.sid, t0: LFC.t0, sheet: opts.ohne ? 'ohne' : state.sheet.id, pc: VG.id, kl: klP.id, oh: opts.ohne ? 1 : 0, wd: wand ? 1 : 0, sk: opts.ohne ? S[0].bid : '', title: opts.ohne ? 'Klassenbildschirm' : plainText(state.sheet.meta.title || '') || 'Stunde', gp: !!pkOn, i: P.i, n: S.length, lab: S[P.i] ? tbStripLab(S[P.i]) : '', nx: S[P.i + 1] ? tbStripLab(S[P.i + 1]) : '', yt: slide && slide.querySelector('.pr-yt') && !BOARD.open ? (ytOn === P.i ? 'on' : 'ready') : '', ytbig: ytBig, ytauf: ytAuf, ythas: !!(slide && slide.querySelector('.pr-yt-auf')), dg: { sl: inkZahl(INK.remote.keyed(inkKey(S[P.i]))), tafel: inkZahl(INK.remote.keyed(BOARD.s.id)), ...(pkOn ? { pk: inkZahl(INK.remote.keyed('pk')) } : {}) }, tm: !!TBo.isOn(), of: TBo.ohneF() && !opts.ohne ? 1 : 0, cur: P.cur, max: P.max, tbr: tbrState(), up: +state.sheet.updatedAt || 0, board: BOARD.open ? BOARD.kind : '', bl: BL, tafel: { h: BOARD.s.h || 900, sy: BOARD.s.sy || 0, pat: BOARD.s.pat || 'kariert' }, pk: pkOn ? { q: pk.q, lab: pk.lab, either: !!pk.either, h: pk.h || 900, sy: pk.sy || 0 } : null }; }
  function lfcHb() { if (!foOn || !LFC) return; clearTimeout(LFC.t); LFC.t = setTimeout(() => { if (document.body.contains(ov)) { fotoSend(lfcState()); lfcTfl(); } }, 120); }
  // Quittung: Das Gerät schickt jeden Strich und jedes Löschen so lange noch einmal, bis es hier angekommen ist
  // Bilder gehen in Stücken hin und her; über die Ersatzverbindung nicht, sie legt Nachrichten kurz in der Ablage ab
  const BK = twbKanal(m => { if (!fbAn()) fotoSend({ ...m, sid: LFC.sid }); });
  const AK = {}; let akT = 0;
  const quitt = (d, n) => { if (!d || !n) return; (AK[d] = AK[d] || []).push(n); if (!akT) akT = setTimeout(() => { akT = 0; Object.keys(AK).forEach(k => { fotoSend({ t: 'bok', sid: LFC.sid, zu: k, n: AK[k] }); delete AK[k]; }); }, 60); };
  function lfcFull(key) { if (!foOn) return; if (key === 'sl') { const sl0 = S[P.i]; if (sl0) fotoSend({ t: 'bfull', sid: LFC.sid, key, i: P.i, sk: opts.ohne ? S[0].bid : '', ink: INK.remote.keyed(inkKey(sl0)) }); return; } fotoSend({ t: 'bfull', sid: LFC.sid, key, ink: INK.remote.keyed(key === 'pk' ? 'pk' : BOARD.s.id) }); }
  const tfTakt = opts.vorort ? 90 : 1500;
  function lfcTfl(force) { if (!foOn || !LFC || !LFC.peer || Date.now() - LFC.peer > 600000) return; const now = Date.now(); if (!force && now - (LFC.tt || 0) < tfTakt) { clearTimeout(LFC.tq); LFC.tq = setTimeout(() => lfcTfl(), tfTakt - (now - (LFC.tt || 0)) + 5); return; }
    LFC.tt = now; const sn = TBo.snap(fbAn()); const key = sn ? TBo.snapKey(sn) : ''; if (key === LFC.tk && !force) return; LFC.tk = key; fotoSend(sn ? { t: 'tfl', sid: LFC.sid, ...sn } : { t: 'tfl', sid: LFC.sid, off: 1 }); }
  function lfcPushSoon() { if (!foOn || !LFC || (BOARD.open && BOARD.kind === 'foto')) return; const k = BOARD.open ? BOARD.kind : 'sl'; clearTimeout(LFC.pt); LFC.pt = setTimeout(() => lfcFull(k), 300); }
  function foBadge() { const n = FO.list.filter(f => f._new).length; ov.querySelectorAll('.pr-fobadge').forEach(i => { i.hidden = !n; i.textContent = n; }); ov.querySelectorAll('.pr-fobtn').forEach(b => b.classList.toggle('has-new', !!n)); sideKey = ''; refSide(); }
  function foRender() { const p = foPan(); if (!p || p.hidden) return; const bd = p.querySelector('.lf-body'); bd.innerHTML = fotoPanelHTML(state.sheet.id, FO.list, 'pres'); fotoThumbs(bd); }
  async function foLoad() { if (opts.ohne) return; try { const L = await fotoList(state.sheet.id); const old = new Map(FO.list.map(f => [f.id, f])); FO.list = L.map(f => ({ ...f, _new: old.has(f.id) ? !!old.get(f.id)._new : FO.loaded })); FO.loaded = true; } catch (err) { console.error(err); } foBadge(); foRender(); }
  function foPanT(on) { const p = foPan(); if (!p) return; on = on === undefined ? p.hidden : on; p.hidden = !on; ov.querySelectorAll('[data-p="fotos"]').forEach(b => b.setAttribute('aria-expanded', String(on))); if (on) { foRender(); setTimeout(() => { FO.list.forEach(f => { f._new = false; }); foBadge(); }, 2500); } else ov.focus(); }
  async function foShow(items, v) { items = (items || []).filter(Boolean).slice(0, 6); if (!items.length) return; await Promise.all(items.map(async f => { try { f.u = await fotoUrl(f.path); } catch { f.u = ''; } })); Object.assign(BOARD.foto, { items, view: v || { s: 1, cx: .5, cy: .5 }, live: null, las: null }); if (foPan()) foPan().hidden = true; boardSet(true, 'foto'); }
  const foSingle = id => (BOARD.open && BOARD.kind === 'foto' && BOARD.foto.items.length === 1 && BOARD.foto.items[0].id === id ? BOARD.foto.items[0] : null);
  // Live vom Gerät: nur den Fotobereich neu zeichnen, damit nichts flackert
  const foUpd = () => { const h = fotoSlideHTML(BOARD.foto); const tmp = document.createElement('div'); tmp.innerHTML = h; const nw = tmp.querySelector('.lf-sw'); if (!nw) return;
    [slide, awOk() ? AW.document.querySelector('.pr-slide') : null].forEach(r => { const w = r && r.querySelector('.lf-sw'); if (!w) return; w.style.transform = nw.style.transform; const a = w.querySelector('.lf-ink'), b = nw.querySelector('.lf-ink'); if (a && b) a.replaceWith(b.cloneNode(true)); const l1 = w.querySelector('.lf-las'), l2 = nw.querySelector('.lf-las'); if (l1) l1.remove(); if (l2) w.appendChild(l2.cloneNode(true)); }); };
  if (foOn) {
    foLoad();
    const off = fotoListen(m => {
      if (!document.body.contains(ov)) return; const sid = state.sheet && state.sheet.id;
      if (m.t === 'new' && m.sheet === sid) foLoad().then(() => toast('Neues Foto vom Zweitgerät – erst einmal nur hier.', 'Zeigen', () => { const f = FO.list.find(x => x.id === m.id); if (f) foShow([f]); }));
      else if (m.t === 'show' && m.sheet === sid) (async () => { let f = FO.list.find(x => x.id === m.id); if (!f) { await foLoad(); f = FO.list.find(x => x.id === m.id); } if (f) { if (Array.isArray(m.ink)) f.ink = m.ink; f._new = false; foBadge(); foShow([f], m.v); } })();
      else if (m.t === 'view') { if (foSingle(m.id) && m.v) { BOARD.foto.view = m.v; foUpd(); } }
      else if (m.t === 'stk') { const g = foSingle(m.id); if (g && m.s && Array.isArray(m.s.p) && !(g.ink || []).some(x => x.k && x.k === m.s.k)) { BOARD.foto.live = m.s; foUpd(); } }
      else if (m.t === 'ink') { const f = FO.list.find(x => x.id === m.id); if (f && Array.isArray(m.ink)) f.ink = m.ink; const g = foSingle(m.id); if (g && Array.isArray(m.ink)) { g.ink = m.ink; BOARD.foto.live = null; foUpd(); } }
      else if (m.t === 'las') { if (foSingle(m.id)) { BOARD.foto.las = m.off ? null : [+m.x || 0, +m.y || 0]; foUpd(); } }
      else if (m.t === 'hide') { if (BOARD.open && BOARD.kind === 'foto') boardSet(false); }
      else if (m.t === 'upd') { const set = x => { if (x && x.id === m.id && x !== m) Object.assign(x, { path: m.path, w: m.w, h: m.h, ink: Array.isArray(m.ink) ? m.ink : x.ink }); }; FO.list.forEach(set); const bi = BOARD.foto.items.find(x => x.id === m.id); set(bi);
        if (bi && BOARD.open && BOARD.kind === 'foto') fotoUrl(bi.path).then(u => { bi.u = u; BOARD.foto.live = null; if (BOARD.open && BOARD.kind === 'foto') show(); }).catch(() => {}); foRender(); sideKey = ''; refSide(); }
    });
    ov.addEventListener('lw-close', () => off(), { once: true });
    // Companion (iPad/Handy mit demselben Konto): Lebenszeichen der Präsentation, Tafel-Striche, Fernbedienung
    const offL = fotoListen(m => {
      if (!document.body.contains(ov) || m.to && m.to !== LFC.sid || m.sid === LFC.sid) return;
      if (['hi', 'ping', 'board', 'bop', 'blas', 'bsy', 'bmore', 'bpat', 'bzm', 'bq', 'nav'].includes(m.t)) { LFC.peer = Date.now(); if (m.d) (LFC.devs = LFC.devs || {})[m.d] = Date.now(); }
      const slk = m.key === 'sl'; const key = m.key === 'pk' && pkOn ? 'pk' : 'tafel', bk = key === 'pk' ? BOARD.pk : BOARD.s, ik = slk && opts.ohne && /^[\w-]{1,24}$/.test(m.sk || '') ? `ohne:${m.sk}:0` : slk ? inkKey(S[m.t === 'bop' && Number.isInteger(m.i) && S[m.i] ? m.i : P.i]) : key === 'pk' ? 'pk' : BOARD.s.id, cur = BOARD.open && BOARD.kind === key;
      if (slk && (m.t === 'bsy' || m.t === 'bmore')) return;
      if (m.t === 'hi') { fotoSend(lfcState()); lfcFull('tafel'); lfcFull('sl'); if (pkOn) lfcFull('pk'); LFC.tk = ''; lfcTfl(true); }
      else if (m.t === 'board') { if (m.kind === 'pk' && !pkOn) return; const k2 = m.kind === 'pk' ? 'pk' : 'tafel'; if (m.on && !(BOARD.open && BOARD.kind === k2)) boardSet(true, k2); else if (!m.on && BOARD.open && BOARD.kind === k2) boardSet(false); else lfcHb(); }
      else if (m.t === 'bop' && m.op === 'live' && slk && TBo.ohneF() && !BOARD.open) return;
      else if (m.t === 'bq') { if (slk || m.key === 'tafel' || m.key === 'pk' && pkOn) lfcFull(m.key); }
      else if (m.t === 'bop') { quitt(m.d, +m.n || 0); INK.remote.op(ik, m); if (!slk && key === 'pk' && m.op !== 'live') pkSave(); }
      else if (m.t === 'blas') INK.remote.laser(slk ? inkKey(S[P.i]) : ik, +m.x || 0, +m.y || 0);
      else if (m.t === 'bzm') { if (slk ? !BOARD.open && +m.i === P.i : cur) ZP.setz(m); }
      else if (m.t === 'bsy') { const y = Math.round(Math.max(0, Math.min((bk.h || 900) - 900, +m.sy || 0))); if (cur) blankScroll(y); else { bk.sy = y; lfcHb(); } }
      else if (m.t === 'bmore') { if (cur) blankMore(); else { bk.h = (bk.h || 900) + 900; if (key === 'pk') pkSave(); lfcHb(); } }
      // Namensliste: geht nur über den Live-Kanal, die Ersatzverbindung legt Nachrichten kurz in der Ablage ab
      else if (m.t === 'tfn' && !Array.isArray(m.L)) { if (!fbAn()) fotoSend({ t: 'tfn', sid: LFC.sid, L: TBo.namen() }); }
      else if (m.t === 'tfb') { LFC.peer = Date.now(); const id = BK.nimm(m); if (id && TBo.remote({ t: 'tfa', o: 'bild', b: id, hg: m.hg, id: m.w })) setTimeout(() => lfcTfl(true), 60); }
      else if (m.t === 'tfbq') BK.ok(m);
      else if (m.t === 'tfbw') { if (!fbAn() && TWB.has(m.id)) BK.schick(String(m.id)).catch(() => {}); }
      else if (m.t === 'tfp' && !m.W) fotoSend({ t: 'tfp', sid: LFC.sid, W: TBo.plan() });
      else if (m.t === 'tfc' || m.t === 'tfv' || m.t === 'tfd' || m.t === 'tfn' || m.t === 'tfs' || m.t === 'tfp' || m.t === 'tfa') { LFC.peer = Date.now(); if (TBo.remote(m)) setTimeout(() => lfcTfl(true), 60); }
      else if (m.t === 'tbr') { LFC.peer = Date.now(); tbrSet(m.bid, m.c, m.on == null ? null : !!m.on); }
      else if (m.t === 'bpat') { if (inkPatOk(m.pat)) { BOARD.s.pat = m.pat; if (BOARD.open && BOARD.kind === 'tafel') show(); else lfcHb(); } }
      else if (m.t === 'nav') { if (m.a === 'slide') { if (TBo.ohneF() && !opts.ohne) TBo.folie(); if (BOARD.open) boardSet(false); if (BL) blank(BL); show(); lfcHb(); return; } if (m.a === 'goto') { const j = Math.max(0, Math.min(S.length - 1, +m.i || 0)); if (BOARD.open) boardSet(false); P.i = j; show(); lfcHb(); } else if (m.a === 'next') next(); else if (m.a === 'prev') prev(); else if (m.a === 'black') blank(BL || 's'); else if (m.a === 'ytplay') { if (ytOn !== P.i) ytPlay(); else ytCmd(awOk() ? AW.document : document, 'playVideo'); } else if (m.a === 'ytpause') ytCmd(awOk() ? AW.document : document, 'pauseVideo'); else if (m.a === 'ytstop') { if (ytOn === P.i) ytStop(); } else if (m.a === 'ytbig') { if (ytOn === P.i) ytBigSet(!ytBig); } else if (m.a === 'ytauf') { if (ytOn === P.i) ytAufSet(); } else if (m.a === 'mode') { const mb = $p('[data-p="mode"]'); if (mb) mb.click(); setTimeout(() => { lfcHb(); lfcTfl(true); }, 60); } }
    });
    const fbB = () => { let x = ov.querySelector('.pr-fbst'); if (fbAn() && !x) { ov.insertAdjacentHTML('beforeend', '<span class="pr-fbst" title="Dieses Netz sperrt den Live-Kanal. iPad und Laptop tauschen sich über normale Web-Anfragen aus – mit etwas Verzögerung.">Ersatzverbindung</span>'); } else if (!fbAn() && x) x.remove(); };
    const fbH = () => fbB(); FB.h.add(fbH); fbB();
    const hbI = setInterval(() => { fotoSend(lfcState()); fbB(); }, 4000);
    ov.addEventListener('lw-close', () => { offL(); clearInterval(hbI); FB.h.delete(fbH); fotoSend({ t: 'presend', sid: LFC.sid }); }, { once: true });
    // Mausrad zoomt ein einzelnes Foto auch hier
    stage.addEventListener('wheel', e => { if (!(BOARD.open && BOARD.kind === 'foto' && BOARD.foto.items.length === 1)) return; e.preventDefault(); const v = BOARD.foto.view; BOARD.foto.view = { cx: v.cx, cy: v.cy, s: Math.max(1, Math.min(8, (v.s || 1) * (e.deltaY < 0 ? 1.15 : 1 / 1.15))) }; foUpd(); }, { passive: false });
  }
  modus(); show(); ov.focus(); UI.wach(4500);
  const D = window.abDesktop;
  if (D && D.displays && !opts.board) {
    D.displays().then(r => { if (r && r.n > 1 && !awOk() && document.body.contains(ov)) { refOpen(); toast('Zweiter Bildschirm erkannt: Folien auf dem Beamer, Referentenansicht hier.'); } }).catch(() => {});
    const off = D.onDisplays && D.onDisplays(n => {
      if (!document.body.contains(ov)) { off && off(); return; }
      if (n < 2 && AW && !AW.closed) { refClose(); if (D.fullscreen) D.fullscreen(true); toast('Beamer getrennt – die Präsentation läuft hier weiter.'); }
      else if (n > 1 && !(AW && !AW.closed)) { refOpen(); toast('Beamer erkannt: Folien laufen jetzt dort.'); }
    });
    ov.addEventListener('lw-close', () => { off && off(); }, { once: true });
  }
}

const imgSize = src => new Promise(res => { const im = new Image(); im.onload = () => res([im.naturalWidth || 4, im.naturalHeight || 3]); im.onerror = () => res([4, 3]); im.src = src; });
// Piktogramm als SVG (32 × 24); c = Farbe, bg = Papierfarbe für die Trennkante
function sozSVG(kind, c, bg) {
  const P = (x, hy, r, by, w, h, halo) => `<circle cx="${x}" cy="${hy}" r="${r}"${halo}/><path d="M${x - w} ${by} a${w} ${h} 0 0 1 ${2 * w} 0 z"${halo}/>`;
  const halo = ` style="stroke:${bg};stroke-width:1.6;paint-order:stroke"`;
  let g = '';
  if (kind === 'ea') g = P(16, 6.2, 4.4, 23.5, 7.6, 9.6, '');
  if (kind === 'pa') g = P(9.3, 6.8, 3.8, 23.5, 6.2, 8.6, '') + P(22.7, 6.8, 3.8, 23.5, 6.2, 8.6, '');
  if (kind === 'ga') g = P(7, 5.8, 3.3, 21.5, 5.6, 7.8, '') + P(25, 5.8, 3.3, 21.5, 5.6, 7.8, '') + P(16, 8.6, 3.7, 23.6, 6.4, 8.6, halo);
  // Think-Pair-Share: allein → zu zweit → teilen (Sprechblase)
  // Think-Pair-Share als Dreischritt: eine Person › zwei Personen › Sprechblase (teilen)
  if (kind === 'tps') { const ar = x => `<path d="M${x} 15.6l1.5 1.6-1.5 1.6" style="fill:none;stroke:${c};stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round"/>`;
    g = P(3.6, 13.4, 2.3, 23.5, 3.5, 5.6, '') + ar(7.4) + P(12.4, 13.4, 2.3, 23.5, 3.4, 5.6, '') + P(17.8, 13.4, 2.3, 23.5, 3.4, 5.6, halo) + ar(22.2)
      + `<path d="M25.4 9.6h5a1.4 1.4 0 0 1 1.4 1.4v5.4a1.4 1.4 0 0 1-1.4 1.4h-2.2l-2.2 2.4v-2.4h-.6a1.4 1.4 0 0 1-1.4-1.4V11a1.4 1.4 0 0 1 1.4-1.4z"/>` + [26.6, 28.2, 29.8].map(x => `<circle cx="${x}" cy="13.7" r=".75" style="fill:${bg}"/>`).join(''); }
  if (kind === 'pl') g = `<path d="M10.5 1h11a3 3 0 0 1 3 3v3.6a3 3 0 0 1-3 3h-3.4L16 13.4l-2.1-2.8h-3.4a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3z"/>`
    + [12.6, 16, 19.4].map(x => `<circle cx="${x}" cy="5.8" r="1.05" style="fill:${bg}"/>`).join('')
    + [4, 11.5, 20.5, 28].map(x => P(x, 16.4, 2.25, 24, 3.6, 4.7, '')).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 24" width="32" height="24"><g style="fill:${c}">${g}</g></svg>`;
}
const sozURI = (kind, c, bg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sozSVG(kind, c, bg));
async function arbPNG(k, color) {
  const img = await loadImg(arbURI(k, color));
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 192;
  cv.getContext('2d').drawImage(img, 0, 0, 192, 192);
  return imageBytes(cv.toDataURL('image/png'));
}
async function sozPNG(kind, color) {
  const img = await loadImg(sozURI(kind, color, '#FFFFFF'));
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192;
  cv.getContext('2d').drawImage(img, 0, 0, 256, 192);
  return imageBytes(cv.toDataURL('image/png'));
}

