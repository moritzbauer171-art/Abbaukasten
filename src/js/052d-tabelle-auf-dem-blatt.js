/* ================= Tabellen direkt auf dem Blatt =================
   Doppelklick in eine Zelle schreibt, danach genügt ein Klick in die nächste. Tab und Pfeiltasten springen weiter, Enter geht nach unten. Tab in der letzten Zelle
   legt eine Zeile an. Spaltengrenzen und Zeilenränder lassen sich ziehen, eingefügte Tabellen und Listen füllen die Zellen.
   In der Lehrerfassung schreibt eine leere Zelle in die Erwartung, denn der Schülertext bleibt dort ja leer.
   TBS.head: Kopfzeile zeigen, obwohl sie noch leer ist (nur solange darin geschrieben wird). */
const TBS = { head: null, drag: null, stale: false };
// Zellen für das Blatt (039)
const tbTH = (b, i) => `<th data-rc="-1.${i}" data-ib="cols.${i}" data-ibm="line"${tbCk(b, i) ? ' class="ckc"' : ''}${tbBg(b, 'h', i) ? ` style="background:${tbBg(b, 'h', i)}"` : ''}>${ckCellHTML(b.cols[i])}</th>`;
function tbTD(b, ri, i, lv) {
  const h = tbRowMM(b, ri), N = tbLines(h), c = b.rows[ri][i] || '', eh = lv ? tbEh(b, ri, i) : [], leer = !String(c).trim(), ckc = tbCk(b, i);
  const rc = ` data-rc="${ri}.${i}"`, st = ` style="height:${h}mm${tbBg(b, ri, i) ? `;background:${tbBg(b, ri, i)}` : ''}"`;
  if (ckc && !eh.length && leer) return `<td class="ckc"${rc}${st}>${CK_SVG(false)}</td>`;
  const k = lv && leer ? 'eh' : 'rows', ehH = eh.length ? `<div class="tb-eh"${leer ? '' : ` data-ib="eh.${ri}.${i}" data-ibm="eh"`}>${eh.length > 1 ? `<ul>${eh.map(x => `<li>${inlineHTML(x)}</li>`).join('')}</ul>` : inlineHTML(eh[0])}</div>` : '';
  const ln = !ckc && !eh.length && b.cellLines && leer && N > 1 ? Array.from({ length: N - 1 }, (_, j) => `<i class="cl" style="top:${((j + 1) * h / N).toFixed(2)}mm"></i>`).join('') : '';
  return `<td${rc} data-ib="${k}.${ri}.${i}" data-ibm="${k === 'eh' ? 'eh' : 'line'}"${st}${ln ? ' class="lc"' : ckc ? ' class="ckc"' : ''}>${ckCellHTML(c)}${ehH}${ln}</td>`;
}
const tbIdx = n => Array.from({ length: n }, (_, i) => i);
const tbTarget = bid => { const b = state.sheet && target(bid); return b && b.type === 'table' ? b : null; };
const tbKey = k => { const m = /^(cols|rows|eh)\.(\d+)(?:\.(\d+))?$/.exec(k || ''); return m ? (m[1] === 'cols' ? { kind: 'cols', r: -1, c: +m[2] } : { kind: m[1], r: +m[2], c: +m[3] }) : null; };
// Die Zelle, in der gerade geschrieben wird
function tbCell() { const k = IB.el && tbKey(IB.k), b = k && tbTarget(IB.bid); return b ? { b, ...k } : null; }
// Erwartungen als vollständiges Raster, damit jede Zelle beschrieben werden kann
function tbEhGrid(b) { b.eh = b.rows.map((r, ri) => b.cols.map((_, ci) => String((b.eh && b.eh[ri] && b.eh[ri][ci]) || ''))); }
// Bei „A5 zweimal“ steht dieselbe Tabelle doppelt auf dem Bogen: in derselben Hälfte bleiben
const tbHalf = n => { const g = n.closest('.bogen:not(.buch)'); return g ? [...g.children].indexOf(n.closest('.page')) : 0; };
const tbNodes = (bid, half) => [...document.querySelectorAll(`#pages .blk-table[data-bid="${bid}"] [data-ib]`)].filter(n => tbHalf(n) === half && !(n.nodeName === 'TH' && n.closest('.blk-table').dataset.cont));
function tbGoNode(n, start) { const bid = n.closest('[data-bid]').dataset.bid, k = n.dataset.ib; return ibOpen(bid, k, { ord: ibAll(bid, k).indexOf(n), start }); }
// Zelle in Zeile r, Spalte c öffnen (r = -1: Kopfzeile)
function tbGoCell(bid, r, c, half, start) {
  const td = [...document.querySelectorAll(`#pages .blk-table[data-bid="${bid}"] [data-rc="${r}.${c}"]`)].find(n => tbHalf(n) === half && !(r < 0 && n.closest('.blk-table').dataset.cont)); if (!td) return false;
  const n = td.dataset.ib ? td : td.querySelector('[data-ib]'); return n ? tbGoNode(n, start) : false;
}
// Nach einem Umbau der Tabelle: neu setzen und dort weiterschreiben
function tbRebuild(bid, r, c, half) {
  Object.assign(IB, { el: null, n: null, old: null, fresh: null, dirty: false, pend: false, mat: false, grow: null }); changed(true); clearTimeout(renderTimer); renderPreview();
  if (!tbGoCell(bid, r, c, half)) tbBar();
}
function tbAct(act) {
  const t = tbCell(); if (!t) return; const { b, r, c } = t, half = tbHalf(IB.n), R = b.rows.length, C = b.cols.length, hd = b.cols.some(x => String(x).trim()) || TBS.head === b.id; if (hist.timer) histCommit();
  if (act === 'gross') { ibClose(); tbmOpen(b.id); return; }
  if (act === 'row+') { const L = tbIdx(R); L.splice(r + 1, 0, -1); tbReRows(b, L); return tbRebuild(b.id, r + 1, r < 0 ? c : 0, half); }
  if (act === 'col+') { if (C >= 6) { toast('Mehr als sechs Spalten passen nicht lesbar aufs Blatt.'); return; } const L = tbIdx(C); L.splice(c + 1, 0, -1); tbReCols(b, L); return tbRebuild(b.id, r, c + 1, half); }
  if (act === 'row-') { if (r < 0) return tbAct('head'); if (R < 2) return; tbReRows(b, tbIdx(R).filter(i => i !== r)); tbRebuild(b.id, Math.min(r, R - 2), c, half); toast('Zeile gelöscht', 'Rückgängig', histUndo); return; }
  if (act === 'col-') { if (C < 2) return; tbReCols(b, tbIdx(C).filter(i => i !== c)); tbRebuild(b.id, r, Math.min(c, C - 2), half); toast('Spalte gelöscht', 'Rückgängig', histUndo); return; }
  if (act === 'head') {
    if (!hd) { TBS.head = b.id; return tbRebuild(b.id, -1, 0, half); }
    const was = b.cols.some(x => String(x).trim()); TBS.head = null; b.cols = b.cols.map(() => ''); tbRebuild(b.id, Math.max(0, r), c, half); if (was) toast('Kopfzeile entfernt', 'Rückgängig', histUndo);
  }
}
// Von Zelle zu Zelle: nur die verlassene Zelle auffrischen. Neu gesetzt wird erst, wenn sich die Zeilenhöhe ändert oder das Schreiben endet
function tbLeave() {
  const t = tbCell(); if (!t || !IB.dirty || TBS.head || IB.sheet !== state.sheet || (t.kind === 'cols' && !t.b.cols.some(x => String(x).trim()))) { ibClose(); return; }
  const { b, r, c } = t, h = IB.rowH, bl = `#pages .blk-table[data-bid="${b.id}"] [data-rc="${r}.${c}"]`, lv = state.fassung === 'lehrer';
  Object.assign(IB, { el: null, n: null, old: null, fresh: null, dirty: false, pend: false, mat: false, grow: null }); if (hist.timer) histCommit(); TBS.stale = true;
  document.querySelectorAll(bl).forEach(td => { const x = document.createElement('template'); x.innerHTML = r < 0 ? tbTH(b, c) : tbTD(b, r, c, lv); td.replaceWith(x.content.firstChild); });
  const n = document.querySelector(bl); if (!n || Math.abs(n.closest('tr').offsetHeight - h) > 1) { TBS.stale = false; clearTimeout(renderTimer); renderPreview(); }
}
// Leiste über der Tabelle, solange in einer Zelle geschrieben wird
function tbBar() {
  let x = $('#tb-bar'); const t = tbCell(); if (!t) { if (x) x.hidden = true; return; }
  if (!x) { x = document.createElement('div'); x.id = 'tb-bar'; x.setAttribute('role', 'toolbar'); x.setAttribute('aria-label', 'Tabelle'); document.body.append(x);
    x.addEventListener('mousedown', e => e.preventDefault()); x.addEventListener('click', e => { const a = e.target.closest('[data-tb]'); if (a && !a.disabled) tbAct(a.dataset.tb); }); }
  const { b, r } = t, hd = b.cols.some(q => String(q).trim()) || TBS.head === b.id, bt = (k, l, tip, dis, on) => `<button type="button" data-tb="${k}" title="${tip}"${dis ? ' disabled' : ''}${on != null ? ` aria-pressed="${on}"` : ''}>${l}</button>`;
  x.innerHTML = bt('row+', '+ Zeile', 'Zeile darunter einfügen (Tab in der letzten Zelle hängt eine an)') + bt('row-', '− Zeile', r < 0 ? 'Kopfzeile entfernen' : 'Diese Zeile löschen', r >= 0 && b.rows.length < 2) + '<i></i>' + bt('col+', '+ Spalte', 'Spalte rechts daneben einfügen', b.cols.length >= 6) + bt('col-', '− Spalte', 'Diese Spalte löschen', b.cols.length < 2) + '<i></i>' + bt('head', 'Kopfzeile', hd ? 'Kopfzeile entfernen' : 'Kopfzeile ergänzen', false, hd) + bt('gross', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>', 'Groß bearbeiten: Farben, Reihenfolge, Erwartungen');
  x.hidden = false; tbBarPos();
}
function tbBarPos() {
  const x = $('#tb-bar'); if (!x || x.hidden || !IB.n || !IB.n.isConnected) return; const v = $('#preview-scroll').getBoundingClientRect(), r = IB.n.closest('.blk-table').getBoundingClientRect(), q = IB.n.getBoundingClientRect();
  let top = Math.max(v.top + 6, r.top - x.offsetHeight - 8); if (top + x.offsetHeight > q.top - 4 && q.top - x.offsetHeight - 8 < v.top) top = q.bottom + 8;
  x.style.left = Math.max(v.left + 6, Math.min(r.left, v.right - x.offsetWidth - 6)) + 'px'; x.style.top = top + 'px'; x.style.visibility = q.bottom < v.top || q.top > v.bottom ? 'hidden' : '';
}

/* ---------- Tasten ---------- */
// Steht der Cursor in der ersten (dir -1) oder letzten (1) Zeile des Felds?
function tbAtEdge(e, dir) {
  const s = getSelection(); if (!s.rangeCount || !e.textContent.trim()) return true; const c = s.getRangeAt(0); let r = c.getClientRects()[0]; if (!r) return true;
  const q = document.createRange(); q.selectNodeContents(e); const L = [...q.getClientRects()].filter(x => x.height); if (!L.length) return true; const lim = dir < 0 ? Math.min(...L.map(x => x.top)) : Math.max(...L.map(x => x.bottom));
  return dir < 0 ? r.top - lim < r.height * .7 : lim - r.bottom < r.height * .7;
}
function tbCaretEnds(e) { const s = getSelection(); if (!s.rangeCount || !s.isCollapsed) return {}; const c = s.getRangeAt(0), q = document.createRange(); q.selectNodeContents(e); q.setEnd(c.startContainer, c.startOffset); const a = q.toString(); q.selectNodeContents(e); q.setStart(c.startContainer, c.startOffset); return { start: !a, end: !q.toString() }; }
function tbKeys(e) {
  const t = tbCell(); if (!t || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return false; const { b, kind, r, c } = t, bid = b.id, half = tbHalf(IB.n), k = e.key;
  const step = d => { const L = tbNodes(bid, half), j = L.indexOf(IB.n) + d, key = L[j] && [L[j].dataset.ib, d < 0]; tbLeave(); if (!key) return false; const n = tbNodes(bid, half).find(x => x.dataset.ib === key[0]); return n ? tbGoNode(n, d > 0 && k !== 'Tab') : false; };
  // Nach oben oder unten; Zellen mit Ankreuzfeld werden übersprungen
  const vert = d => { tbLeave(); const h0 = document.querySelector(`#pages .blk-table[data-bid="${bid}"] thead`) ? -1 : 0; for (let i = r + d; i >= h0 && i < b.rows.length; i += d) if (tbGoCell(bid, i, c, half)) return true; return false; };
  if (k === 'Tab') {
    e.preventDefault(); const L = tbNodes(bid, half), j = L.indexOf(IB.n);
    if (!e.shiftKey && j === L.length - 1) { if (hist.timer) histCommit(); tbReRows(b, [...tbIdx(b.rows.length), -1]); const R = b.rows.length - 1; tbRebuild(bid, R, tbIdx(b.cols.length).find(i => !tbCk(b, i)) ?? 0, half); return true; }
    if (e.shiftKey && j <= 0) return false; step(e.shiftKey ? -1 : 1); return true;
  }
  if (e.shiftKey) return false;
  if (k === 'Enter' && kind !== 'eh') { e.preventDefault(); vert(1); return true; }
  if (k === 'ArrowDown' && tbAtEdge(IB.el, 1) && r < b.rows.length - 1) { e.preventDefault(); vert(1); return true; }
  if (k === 'ArrowUp' && tbAtEdge(IB.el, -1) && (r > 0 || (r === 0 && IB.n.closest('table').querySelector('thead')))) { e.preventDefault(); vert(-1); return true; }
  if (k === 'ArrowRight' || k === 'ArrowLeft') { const d = k === 'ArrowRight' ? 1 : -1, x = tbCaretEnds(IB.el), L = tbNodes(bid, half); if (d > 0 ? !x.end : !x.start) return false; if (!L[L.indexOf(IB.n) + d]) return false; e.preventDefault(); step(d); return true; }
  return false;
}

/* ---------- Tabellen und Listen einfügen (Word, Excel, Webseiten) ---------- */
function tbTSV(t) {
  const R = [[]]; let v = '', q = false; t = t.replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { v += '"'; i++; } else q = false; } else v += c; } else if (c === '"' && !v) q = true; else if (c === '\t') { R[R.length - 1].push(v); v = ''; } else if (c === '\n') { R[R.length - 1].push(v); v = ''; R.push([]); } else v += c; }
  R[R.length - 1].push(v); return R.map(r => r.map(x => rtEsc(deQuoteStr(x.replace(/\s*\n\s*/g, ' ').trim()))));
}
function tbGrid(cd) {
  const html = Date.now() < plainPasteUntil ? '' : cd.getData('text/html') || '', txt = cd.getData('text/plain') || '';
  if (/<table[\s>]/i.test(html)) {
    const T = new DOMParser().parseFromString(html, 'text/html').querySelector('table');
    const G = T ? [...T.rows].map(r => [...r.cells].flatMap(c => [htmlToRaw(c.innerHTML, 'line').trim(), ...Array(Math.max(0, Math.min(6, c.colSpan || 1) - 1)).fill('')])) : [];
    const hd = T && T.rows[0] && [...T.rows[0].cells].length > 1 && [...T.rows[0].cells].every(c => c.nodeName === 'TH' || (c.textContent.trim() && /^\*\*[\s\S]*\*\*$/.test(htmlToRaw(c.innerHTML, 'line').trim()))); if (G.length) return { G, hd };
  }
  if (/\t/.test(txt)) return { G: tbTSV(txt) };
  // Mehrere kurze Zeilen: eine Liste, sie läuft die Spalte hinunter
  const L = txt.replace(/\r\n?/g, '\n').split('\n').map(x => x.trim()).filter(Boolean); if (L.length > 1 && (/<li[\s>]/i.test(html) || L.every(x => x.length <= 90))) return { G: L.map(x => [rtEsc(deQuoteStr(x.replace(/^(?:[-–•*]|\d{1,2}[.)])\s+/, '')))]) };
  return null;
}
function tbPaste(rt, cd) {
  const k = tbKey(rt.dataset.k), card = rt.closest('[data-bid]'), b = k && k.kind !== 'eh' && card && tbTarget(card.dataset.bid); if (!b) return false;
  const g = tbGrid(cd); if (!g) return false; let { G } = g; const W = Math.max(...G.map(r => r.length)); if (G.length * W < 2) return false;
  if (hist.timer) histCommit(); const half = rt === IB.el ? tbHalf(IB.n) : 0, bare = !b.cols.some(x => String(x).trim()) && !b.rows.some(r => r.some(x => String(x).trim())); let r0 = k.r; const c0 = k.c;
  // Kopfzeile der Vorlage übernehmen, wenn die Tabelle noch leer ist
  if (g.hd && bare && r0 === 0 && c0 === 0 && G.length > 1) { r0 = -1; G = [G[0].map(x => x.replace(/^\*\*([\s\S]*)\*\*$/, '$1')), ...G.slice(1)]; }
  const C = b.cols.length, need = Math.min(6, c0 + W); if (need > C) tbReCols(b, [...tbIdx(C), ...Array(need - C).fill(-1)]);
  const R = b.rows.length, nr = r0 + G.length; if (nr > R) tbReRows(b, [...tbIdx(R), ...Array(nr - R).fill(-1)]);
  G.forEach((row, i) => row.forEach((v, j) => { if (c0 + j >= b.cols.length) return; if (r0 + i < 0) b.cols[c0 + j] = v; else b.rows[r0 + i][c0 + j] = v; }));
  const cut = c0 + W - b.cols.length, lr = nr - 1, lc = Math.min(b.cols.length, c0 + W) - 1, lk = lr < 0 ? `cols.${lc}` : `rows.${lr}.${lc}`;
  if (rt === IB.el) tbRebuild(b.id, lr, lc, half); else { const pop = !!rt.closest('#tbm'); changed(true); const f = document.querySelector(`${pop ? '#tbm' : '#editor'} [data-bid="${b.id}"] [data-k="${lk}"]`); if (f) { f.focus({ preventScroll: true }); rtCaretEnd(f); } }
  toast(`${G.length} × ${W} ${W === 1 ? 'Einträge' : 'Felder'} übernommen${cut > 0 ? ` · ${cut} ${cut === 1 ? 'Spalte passte' : 'Spalten passten'} nicht mehr aufs Blatt` : ''}`, 'Rückgängig', histUndo); return true;
}

/* ---------- Spaltenbreite und Zeilenhöhe am Rand ziehen ---------- */
function tbEdge(e) {
  if (!ibOK() || BD.on || BD.busy || (e.pointerType && e.pointerType !== 'mouse')) return null; const td = e.target.closest && e.target.closest('#pages .blk-table td, #pages .blk-table th'); if (!td || !td.dataset.rc) return null;
  const b = tbTarget(td.closest('[data-bid]').dataset.bid); if (!b) return null; const [r, c] = td.dataset.rc.split('.').map(Number), q = td.getBoundingClientRect(), T = 4;
  if (q.right - e.clientX <= T && c < b.cols.length - 1) return { b, td, col: c }; if (e.clientX - q.left <= T && c > 0) return { b, td, col: c - 1 };
  if (r >= 0 && q.bottom - e.clientY <= 3) return { b, td, row: r }; if (r > 0 && e.clientY - q.top <= 3) { const p = td.closest('tr').previousElementSibling; return p ? { b, td: p.cells[0], row: r - 1 } : null; }
  return null;
}
const tbCursor = x => { document.body.classList.toggle('tb-ew', !!x && x.col != null); document.body.classList.toggle('tb-ns', !!x && x.row != null); };
function tbInit() {
  const pg = $('#pages'); if (!pg) return;
  pg.addEventListener('pointermove', e => { if (!TBS.drag) tbCursor(e.buttons ? null : tbEdge(e)); }); pg.addEventListener('pointerleave', () => { if (!TBS.drag) tbCursor(null); });
  // Vor dem Verschieben des Bausteins (052c) und ohne den Cursor aus der Zelle zu nehmen
  document.addEventListener('pointerdown', e => { if (e.button !== 0 || TBS.drag) return; const x = tbEdge(e); if (!x) return; const T = x.td.closest('table'); TBS.drag = { ...x, x0: e.clientX, y0: e.clientY, T: T.getBoundingClientRect(), top: x.td.getBoundingClientRect().top, sc: T.getBoundingClientRect().width / T.offsetWidth, moved: false }; e.stopImmediatePropagation(); }, true);
  document.addEventListener('mousedown', e => { if (TBS.drag) e.preventDefault(); }, true);
  document.addEventListener('pointermove', e => {
    const d = TBS.drag; if (!d) return; if (!(e.buttons & 1)) return end(); if (!d.moved) { if (Math.abs(d.col != null ? e.clientX - d.x0 : e.clientY - d.y0) < 3) return; d.moved = true; if (hist.timer) histCommit(); if (d.row != null) { if (!Array.isArray(d.b.rowH)) d.b.rowH = []; d.b.rowEach = true; } }
    e.preventDefault(); const bl = `#pages .blk-table[data-bid="${d.b.id}"]`;
    if (d.col != null) { cwSet(d.b, d.col, (e.clientX - d.T.left) / d.T.width * 100); const w = tbWidths(d.b); document.querySelectorAll(`${bl} colgroup`).forEach(g => [...g.children].forEach((c, i) => { c.style.width = w[i] + '%'; })); const card = $(`#editor .card[data-bid="${d.b.id}"]`); if (card) cwPaint(card, d.b); }
    else { const h = Math.max(5, Math.min(250, Math.round((e.clientY - d.top) / d.sc / MMPX))); d.b.rowH[d.row] = h; document.querySelectorAll(`${bl} [data-rc^="${d.row}."]`).forEach(t => { t.style.height = h + 'mm'; }); }
    tbBarPos();
  }, true);
  function end() {
    const d = TBS.drag; if (!d) return; TBS.drag = null; tbCursor(null); if (!d.moved) return;
    const eat = e => { e.stopPropagation(); e.preventDefault(); }; window.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', eat, true), 80);
    changed(true); if (!IB.el) { clearTimeout(renderTimer); renderPreview(); }
  }
  document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true); window.addEventListener('blur', end);
  $('#preview-scroll').addEventListener('scroll', tbBarPos, { passive: true }); window.addEventListener('resize', tbBarPos);
}

