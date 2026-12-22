
/* ================= Bausteine mit der Maus ziehen =================
   Eigene Zeigersteuerung statt HTML5-Drag-and-drop: Beim eingebauten Ziehen sperrt der Browser das Mausrad.
   Gegriffen wird auf dem Blatt (Baustein oder Griff in der Leiste), an der Kopfzeile einer Karte oder am Gliederungsknopf;
   abgelegt auf dem Blatt oder in der linken Leiste. Touch und Stift behalten das bisherige Verhalten. */
const BD = { id: null, on: false, x0: 0, y0: 0, x: 0, y: 0, hit: null, raf: 0, ghost: null, line: null };
function bdSource(e) {
  const t = e.target; if (!t.closest) return null;
  const c = t.closest('#editor .card-h[draggable="true"]'); if (c) return t.closest('input,textarea,select,.rtx') ? null : c.closest('.card').dataset.bid;
  const o = t.closest('#editor .ol-c[draggable="true"]'); if (o) return o.dataset.ob;
  if (t.closest('#pv-tools .pvt-l')) return PVT.bid;
  // Auf dem Blatt: überall am Baustein, nur nicht im Materialtext (dort wird markiert) und nicht an Zieh- und Schaltpunkten
  if (state.out !== 'blatt' || MAPPE_LOCK || DG_VIEW || state.gapEdit || t.closest('.mat-body,.ib-ed,button,a,input,.ch-lnn')) return null;
  const n = pvBlockEl(t); return n ? n.dataset.bid : null;
}
function bdHit() {
  const t = document.elementFromPoint(BD.x, BD.y); if (!t) return null;
  const oc = t.closest('#editor .ol-c[draggable="true"]');
  if (oc) { if (oc.dataset.ob === BD.id) return null; const r = oc.getBoundingClientRect(), before = BD.x < r.left + r.width / 2; return { el: oc, cls: before ? 'ol-b' : 'ol-a', ref: oc.dataset.ob, before }; }
  if (t.closest('#editor')) {
    const h = edTarget({ target: t, clientY: BD.y }); if (h || t.closest('.card[data-bid]')) return h;
    // In der Lücke zwischen zwei Karten: die nächste Karte zählt
    const C = [...document.querySelectorAll('#editor .card[data-bid]')].filter(c => state.sheet.blocks.some(b => b.id === c.dataset.bid)).map(c => { const r = c.getBoundingClientRect(); return { c, before: BD.y < r.top, d: Math.max(r.top - BD.y, BD.y - r.bottom) }; }).sort((x, y) => x.d - y.d)[0];
    return C && C.d < 40 && C.c.dataset.bid !== BD.id ? { el: C.c, cls: C.before ? 'drop-before' : 'drop-after', ref: C.c.dataset.bid, before: C.before } : null;
  }
  if (state.out !== 'blatt' || !t.closest('#preview-scroll')) return null;
  // Nächstgelegener Baustein auf der Seite unter dem Zeiger
  const pg = t.closest('.page') || [...document.querySelectorAll('#pages .page')].map(p => [p, p.getBoundingClientRect()]).sort((a, b) => Math.min(Math.abs(a[1].top - BD.y), Math.abs(a[1].bottom - BD.y)) - Math.min(Math.abs(b[1].top - BD.y), Math.abs(b[1].bottom - BD.y))).map(x => x[0])[0];
  if (!pg) return null; const all = [...document.querySelectorAll('#pages [data-bid]')];
  const L = [...pg.querySelectorAll('[data-bid]')].filter(n => !n.classList.contains('blk-parside') && pvBlockEl(n) === n).map(n => ({ n, r: n.getBoundingClientRect() })); if (!L.length) return null;
  const d = ({ r }) => Math.hypot(Math.max(r.left - BD.x, 0, BD.x - r.right), Math.max(r.top - BD.y, 0, BD.y - r.bottom));
  const { n, r } = L.reduce((a, b) => (d(b) < d(a) ? b : a)); const bid = n.dataset.bid; if (bid === BD.id) return null;
  const parts = all.filter(x => x.dataset.bid === bid && !x.classList.contains('blk-parside')); const before = BD.y < r.top + r.height / 2 && parts[0] === n;
  if (!before && parts[parts.length - 1] !== n && BD.y < r.top + r.height / 2) return null;
  return { line: { x: r.left, y: before ? r.top - 4 : r.bottom + 4, w: r.width }, ref: bid, before };
}
// Ablegen direkt neben sich selbst ändert nichts
const bdNoop = h => { const B = state.sheet.blocks, i = B.findIndex(b => b.id === BD.id), j = B.findIndex(b => b.id === h.ref); return h.before ? j === i + 1 : j === i - 1; };
function bdPaint() {
  edClearDrop(); document.querySelectorAll('#editor .ol-b,#editor .ol-a').forEach(n => n.classList.remove('ol-b', 'ol-a'));
  let h = bdHit(); if (h && bdNoop(h)) h = null; BD.hit = h; BD.ghost.style.transform = `translate(${BD.x + 14}px,${BD.y + 10}px)`;
  const l = BD.line; l.hidden = !(h && h.line); if (h && h.line) { l.style.left = h.line.x + 'px'; l.style.top = h.line.y - 2 + 'px'; l.style.width = h.line.w + 'px'; }
  if (h && h.el) h.el.classList.add(h.cls);
}
function bdStart() {
  const b = state.sheet.blocks.find(x => x.id === BD.id); if (!b) { BD.id = null; return; }
  if (IB.el) { IB.down = false; ibClose(); IB.down = true; }
  BD.on = true; edDrag = BD.id; const s = getSelection(); if (s) s.removeAllRanges(); pvInsClose(); pvHide(); if (state.dz) dzClose();
  document.body.classList.add('bd-on'); document.querySelectorAll('#pages [data-bid],#editor .card,#editor .ol-c').forEach(n => { if ((n.dataset.bid || n.dataset.ob) === BD.id) n.classList.add('bd-src'); });
  BD.ghost = el(`<div class="bd-ghost">${esc(typeLabel(b))}</div>`); BD.line = el('<div class="bd-line" hidden></div>'); document.body.append(BD.ghost, BD.line);
  // Am oberen und unteren Rand scrollt es auch ohne Mausrad
  const tick = () => { if (!BD.on) return; const sc = [$('#preview-scroll'), $('#editor')].find(s => { const r = s && s.getBoundingClientRect(); return r && r.width && BD.x >= r.left && BD.x <= r.right && BD.y >= r.top - 20 && BD.y <= r.bottom + 20; });
    if (sc) { const r = sc.getBoundingClientRect(), t = BD.y - r.top, u = r.bottom - BD.y, v = t < 48 ? -(48 - t) / 4 : u < 48 ? (48 - u) / 4 : 0; if (v) { const a = sc.scrollTop; sc.scrollTop += v; if (sc.scrollTop !== a) bdPaint(); } }
    BD.raf = requestAnimationFrame(tick); }; BD.raf = requestAnimationFrame(tick);
}
function bdEnd(drop) {
  const { id, on, hit } = BD; BD.id = null; BD.hit = null; if (!on) return; BD.on = false; cancelAnimationFrame(BD.raf); edDrag = null;
  edClearDrop(); document.querySelectorAll('.bd-src,#editor .ol-b,#editor .ol-a').forEach(n => n.classList.remove('bd-src', 'ol-b', 'ol-a')); document.body.classList.remove('bd-on'); BD.ghost.remove(); BD.line.remove();
  // Der Klick, der auf das Loslassen folgt, soll nichts öffnen
  const eat = e => { e.stopPropagation(); e.preventDefault(); }; window.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', eat, true), 80);
  if (drop && hit) { edDrop(id, hit.ref, hit.before); toast('Baustein verschoben'); }
}
function bdInit() {
  document.addEventListener('pointerdown', e => { BD.id = null; if (e.pointerType !== 'mouse' || e.button !== 0 || e.defaultPrevented) return; const id = bdSource(e); if (!id || !state.sheet.blocks.some(b => b.id === id)) return; Object.assign(BD, { id, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }); });
  document.addEventListener('dragstart', e => { if (BD.id) { e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('pointermove', e => { if (!BD.id) return; if (!(e.buttons & 1)) { bdEnd(false); return; } BD.x = e.clientX; BD.y = e.clientY; if (!BD.on) { if (Math.hypot(BD.x - BD.x0, BD.y - BD.y0) < 6) return; bdStart(); if (!BD.on) return; } e.preventDefault(); bdPaint(); });
  document.addEventListener('selectstart', e => { if (BD.id && !(e.target.nodeType === 1 ? e.target : e.target.parentElement || document.body).closest('.ib-ed,.rtx,input,textarea')) e.preventDefault(); });
  document.addEventListener('pointerup', () => bdEnd(true)); document.addEventListener('pointercancel', () => bdEnd(false)); window.addEventListener('blur', () => bdEnd(false));
  document.addEventListener('keydown', e => { if (BD.on && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); bdEnd(false); } }, true);
  ['#preview-scroll', '#editor'].forEach(q => $(q).addEventListener('scroll', () => { if (BD.on) bdPaint(); }, { passive: true }));
}
