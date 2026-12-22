
/* ================= Direkt auf dem Blatt schreiben =================
   Klick auf einen Text in der Vorschau macht ihn an Ort und Stelle bearbeitbar. Solange geschrieben wird,
   ruht der Neuaufbau der Vorschau (IB.pend); danach wird einmal neu gesetzt. Läuft gerade ein Mausklick,
   wartet der Neuaufbau, bis der Klick angekommen ist – sonst verschwände das angeklickte Ziel. */
const IB = { el: null, n: null, bid: '', k: '', sheet: null, old: null, dirty: false, pend: false, fresh: null, down: false, flush: false };
const IB_PH = { 'title': 'Titel', 'topic': 'Thema', 'text': 'Text' };
const ibOK = () => state.out === 'blatt' && !MAPPE_LOCK && !DG_VIEW && !state.gapEdit && !hmS.open && !window.matchMedia('(max-width: 899px)').matches;
const ibGet = (o, k) => k.split('.').reduce((x, y) => (x == null ? x : x[y]), o);
const ibFind = (bid, k) => [...document.querySelectorAll('#pages [data-ib]')].find(n => n.dataset.ib === k && (n.closest('[data-bid]') || { dataset: {} }).dataset.bid === bid) || null;
const ibRead = el => el.classList.contains('rtx') ? rtSerialize(el).raw : el.textContent.replace(/\s*\n\s*/g, ' ').replace(/\u00a0/g, ' ');
// true: Vorschau gerade nicht neu aufbauen
function ibHold() {
  if (!IB.el) return false;
  if (IB.el.isConnected && IB.sheet === state.sheet && state.out === 'blatt' && target(IB.bid)) { IB.pend = true; return true; }
  IB.el = null; IB.n = null; IB.fresh = null; return false;
}
function ibFlush() { IB.flush = false; clearTimeout(renderTimer); renderEditor(); renderPreview(); }
function ibOpen(bid, k, at) {
  if (IB.el) ibClose(true); if (IB.flush) ibFlush();
  const b = target(bid), n = b && ibFind(bid, k); if (!n) return false;
  const v = String(ibGet(b, k) ?? ''), rich = n.dataset.ibm === 'full';
  const e = document.createElement('div'); e.className = 'ib-ed' + (rich ? ' rtx rtx-full' : '') + (v.trim() ? '' : ' is-empty');
  e.setAttribute('role', 'textbox'); e.setAttribute('spellcheck', 'true'); e.dataset.k = k;
  const task = /^items\.\d+\.text$/.test(k);
  e.dataset.ph = task ? 'Aufgabe schreiben · Enter = nächste Aufgabe' : IB_PH[k] || 'Text';
  e.setAttribute('aria-label', task ? 'Aufgabe auf dem Blatt bearbeiten' : e.dataset.ph + ' auf dem Blatt bearbeiten');
  if (rich) { e.setAttribute('contenteditable', 'true'); e.setAttribute('aria-multiline', 'true'); e.dataset.rt = 'full'; e.innerHTML = richHTML(v, 'full'); }
  else { e.setAttribute('contenteditable', 'plaintext-only'); if (e.contentEditable !== 'plaintext-only') e.setAttribute('contenteditable', 'true'); e.textContent = v; }
  IB.old = [...n.childNodes]; const keep = IB.old.filter(x => x.nodeType === 1 && x.classList.contains('notes')); n.replaceChildren(e, ...keep); n.classList.add('ib-on');
  Object.assign(IB, { el: e, n, bid, k, sheet: state.sheet, dirty: false, pend: false, fresh: null });
  pvHide(); e.focus({ preventScroll: true });
  if (k === 'title' && bid === 'meta' && /^(Neues Arbeitsblatt|Ohne Titel|Arbeitsblatt \d+)$/.test(v.trim())) { const r = document.createRange(); r.selectNodeContents(e); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; }
  let r = null; if (at && document.caretRangeFromPoint) r = document.caretRangeFromPoint(at.x, at.y);
  if (r && e.contains(r.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(r); } else rtCaretEnd(e);
  if (!at) e.scrollIntoView({ block: 'nearest' });
  return true;
}
function ibInput() {
  const e = IB.el; if (!e) return; const b = target(IB.bid); if (!b || IB.sheet !== state.sheet) return;
  const v = ibRead(e); e.classList.toggle('is-empty', !v.trim()); setPath(b, IB.k, v); IB.dirty = true;
  // Das Feld links schreibt mit
  const f = document.querySelector(`#editor [data-bid="${IB.bid}"] [data-k="${IB.k}"]`);
  if (f) { if (f.classList.contains('rtx')) { f.innerHTML = e.innerHTML; f.classList.toggle('is-empty', !v.trim()); } else if ('value' in f) f.value = v; }
  changed(false);
}
// quiet: der Aufrufer baut selbst neu auf
function ibClose(quiet) {
  const e = IB.el; if (!e) return; const b = target(IB.bid), same = IB.sheet === state.sheet; let need = IB.dirty || IB.pend;
  if (b && same) {
    const m = IB.k.match(/^items\.(\d+)\.text$/), it = m && b.items && b.items[+m[1]];
    if (it && IB.fresh === it && !String(it.text || '').trim() && b.items.length > 1) { b.items.splice(+m[1], 1); need = true; changed(false); }
    else if (it && IB.dirty && taskShort(it)) changed(false);
  }
  const { n, old } = IB; Object.assign(IB, { el: null, n: null, old: null, fresh: null, dirty: false, pend: false });
  if (hist.timer) histCommit();
  if (!need) { if (n && n.isConnected) { n.replaceChildren(...old); n.classList.remove('ib-on'); } return; }
  if (quiet || IB.down) IB.flush = true; else ibFlush();
}
/* ---------- Aufgaben schneller schreiben (Karte links und Blatt) ---------- */
const TS_SOZ = { EA: 'ea', PA: 'pa', GA: 'ga', TPS: 'tps', PL: 'pl' };
// „… EA 10“, „… (PA, 15 Min.)“, „… . 10 Min“ am Ende: Sozialform und Zeit
function taskShortParse(raw) {
  const s = String(raw || '').replace(/\s+$/, ''); let m, soz = '', min = '';
  if ((m = s.match(/(?:^|\s)\(?(EA|PA|GA|TPS|PL)\s*[,·/]?\s*(\d{1,3})\s*(?:[Mm]in(?:uten|\.)?|['’′])?\)?\.?$/))) { soz = m[1]; min = m[2]; }
  else if ((m = s.match(/\s\((EA|PA|GA|TPS|PL)\)\.?$/)) || (m = s.match(/(?<=[.?!:“”"])\s*(EA|PA|GA|TPS|PL)$/))) soz = m[1];
  else if ((m = s.match(/\s\((\d{1,3})\s*[Mm]in(?:uten|\.)?\)\.?$/)) || (m = s.match(/(?<=[.?!“”"])\s*(\d{1,3})\s*[Mm]in(?:uten|\.)?$/))) min = m[1];
  if (!m || (min && !(+min >= 1 && +min <= 300))) return null;
  const text = s.slice(0, m.index).replace(/\s+$/, ''); if (!text) return null;
  return { text, soz: TS_SOZ[soz] || '', min: min ? String(+min) : '' };
}
function taskShort(it) {
  const r = taskShortParse(it.text); if (!r) return false;
  it.text = r.text; if (r.soz) it.soz = r.soz; if (r.min) it.min = r.min;
  toast([r.soz ? SOZ[r.soz].label : '', r.min ? r.min + ' Min.' : ''].filter(Boolean).join(' · ') + ' eingetragen'); return true;
}
// Eingefügte Liste → einzelne Aufgaben: nummerierte Zeilen oder Zeilen, die alle mit einem Operator beginnen
function taskSplit(raw) {
  const L = String(raw || '').split('\n').map(x => x.replace(/\s+$/, '')); const full = L.filter(x => x.trim()); if (full.length < 2) return null;
  const NO = /^\s*(?:\*{0,2}Aufgabe\s*)?(\d{1,2})[.):]\*{0,2}\s+(?=\S)/; let out = null;
  if (NO.test(full[0])) {
    const G = []; let next = +full[0].match(NO)[1];
    for (const l of full) { const m = l.match(NO); if (m && +m[1] === next) { G.push([l.slice(m[0].length)]); next++; } else G[G.length - 1].push(l); }
    if (G.length > 1) out = G.map(g => g.join('\n'));
  }
  if (!out) {
    const C = full.map(x => x.replace(/^\s*[-–•*]\s+/, '').trim());
    const starts = x => { const p = plainText(x).split(/\s+/); return detectOps(p.slice(0, 2).join(' ')).length > 0 || (/^\S+$/.test(p[0]) && detectOps(x.split(/(?<=[.!?;:])\s+/)[0]).length > 0 && (p[1] === 'Sie' || /^[A-ZÄÖÜ]/.test(p[0]))); };
    if (C.every(starts)) out = C;
  }
  return out && out.map(t => { const r = taskShortParse(t); return { text: r ? r.text : t, tag: '', ...(r && r.soz ? { soz: r.soz } : {}), ...(r && r.min ? { min: r.min } : {}) }; });
}
const taskField = el => { const m = el && el.dataset && /^items\.(\d+)\.text$/.exec(el.dataset.k || ''); if (!m) return null; const c = el.closest('[data-bid]'), b = c && target(c.dataset.bid); return b && b.type === 'tasks' && b.items[+m[1]] ? { b, i: +m[1], it: b.items[+m[1]], page: el === IB.el } : null; };
// Nach einer Änderung an der Aufgabenliste neu aufbauen und Aufgabe i öffnen (auf dem Blatt oder in der Karte)
function taskGo(t, i, fresh) {
  if (t.page) { Object.assign(IB, { el: null, n: null, old: null, fresh: null, dirty: false, pend: false }); changed(true); clearTimeout(renderTimer); renderPreview(); if (ibOpen(t.b.id, `items.${i}.text`) && fresh) IB.fresh = fresh; return; }
  changed(true); const f = $(`#editor [data-bid="${t.b.id}"] [data-k="items.${i}.text"]`); if (f) { f.focus(); rtCaretEnd(f); }
}
function taskPaste(el, raw) {
  const t = taskField(el); if (!t || String(t.it.text || '').trim()) return false;
  const N = taskSplit(raw); if (!N) return false;
  if (hist.timer) histCommit(); const g = t.it.grp;
  Object.assign(t.it, N[0]); t.b.items.splice(t.i + 1, 0, ...N.slice(1).map(x => (g ? { ...x, grp: g } : x)));
  taskGo(t, t.i + N.length - 1); toast(`${N.length} Aufgaben übernommen`); return true;
}
function taskKeys(e) {
  if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.key !== 'Enter' && e.key !== 'Backspace')) return false;
  const el = e.target.closest && e.target.closest('.rtx'); const t = taskField(el); if (!t) return false;
  const v = rtSerialize(el).raw, s = getSelection(); if (!s.rangeCount || !s.isCollapsed) return false;
  if (e.key === 'Backspace') {
    // Leere Aufgabe ohne weitere Angaben: löschen und in die davor springen
    if (v.trim() || t.i < 1 || Object.entries(t.it).some(([k, x]) => !['text', 'tag', 'grp', 'soz', 'min', 'ph'].includes(k) && x && !(Array.isArray(x) && !x.join('').trim()))) return false;
    e.preventDefault(); if (hist.timer) histCommit(); t.b.items.splice(t.i, 1); taskGo(t, t.i - 1); return true;
  }
  const r = s.getRangeAt(0), rest = document.createRange(); rest.selectNodeContents(el); rest.setStart(r.endContainer, r.endOffset);
  if (rest.toString().trim()) return false; // mitten im Text: Zeilenumbruch
  if (!v.trim()) { e.preventDefault(); if (t.page) ibClose(); return true; }
  const last = v.split('\n').pop();
  // In einer Aufzählung oder nach einem Doppelpunkt schreibt Enter die nächste Zeile; eine leere Zeile beendet sie
  let ln = r.startContainer; while (ln !== el && !/^(DIV|P|LI)$/.test(ln.nodeName)) ln = ln.parentNode;
  const leer = ln !== el && !ln.textContent.replace(/[\s\u00a0\u200b]/g, '');
  if (!leer && last.trim() && (/^\s*([-–•*]\s|[a-z]\)|\d{1,2}[.)]\s)/.test(last) || /:\s*$/.test(plainText(last)))) return false;
  e.preventDefault(); t.it.text = v.replace(/\s*(\n\s*[-–•*]?\s*)*$/, ''); taskShort(t.it); if (hist.timer) histCommit();
  const nw = { text: '', tag: '' }; if (t.it.grp) nw.grp = t.it.grp; t.b.items.splice(t.i + 1, 0, nw); taskGo(t, t.i + 1, nw); return true;
}
function ibClick(e) {
  if (IB.el && IB.el.contains(e.target)) return true;
  const n = e.target.closest('[data-ib]'); if (!n || !ibOK()) return false;
  const s = getSelection(); if (s && !s.isCollapsed && !IB.el) return true; // Text zum Kopieren markiert
  const c = n.closest('[data-bid]'); if (!c || !target(c.dataset.bid)) return false;
  const bid = c.dataset.bid, k = n.dataset.ib, fl = IB.flush; IB.flush = false;
  if (state.dz) dzClose(); state.sel = bid; if (state.allOpen) state.closed.delete(bid); else openOnly(bid); saveClosed();
  clearTimeout(renderTimer); renderEditor(); if (fl) renderPreview(); markSel();
  if (!state.wide) { const card = $(`#editor .card[data-bid="${bid}"]`); if (card) card.scrollIntoView({ block: 'start' }); }
  ibOpen(bid, k, { x: e.clientX, y: e.clientY }); return true;
}
function ibKeys(e) {
  if (!IB.el || !IB.el.contains(e.target)) return; if (taskKeys(e)) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ibClose(); return; }
  const plain = !IB.el.classList.contains('rtx');
  if (e.key === 'Tab' || (e.key === 'Enter' && plain && !e.isComposing)) {
    const A = [...document.querySelectorAll('#pages [data-ib]')], j = A.indexOf(IB.n) + (e.key === 'Tab' && e.shiftKey ? -1 : 1), n = A[j]; e.preventDefault();
    const bid = n && n.closest('[data-bid]').dataset.bid, k = n && n.dataset.ib; ibClose(); if (n) ibOpen(bid, k);
  }
}
function ibInit(paste, track) {
  const pg = $('#pages'), ed = $('#editor'); if (!pg) return;
  pg.addEventListener('input', e => { if (IB.el && IB.el.contains(e.target)) { if (IB.el.classList.contains('rtx') && rtAuto(e, IB.el)) return; ibInput(); } });
  pg.addEventListener('keydown', ibKeys);
  ed.addEventListener('keydown', e => { taskKeys(e); });
  pg.addEventListener('paste', e => { if (IB.el && IB.el.contains(e.target)) paste(e); });
  ['focusin', 'keyup', 'mouseup', 'input', 'focusout'].forEach(ev => pg.addEventListener(ev, track));
  pg.addEventListener('focusout', e => { if (IB.el && e.target === IB.el && document.hasFocus()) ibClose(); });
  // Kürzel in der Karte links: beim Verlassen des Feldes
  ed.addEventListener('focusout', e => { const t = taskField(e.target); if (!t || !document.hasFocus() || !taskShort(t.it)) return; changed(false); if (IB.down) IB.flush = true; else ibFlush(); });
  document.addEventListener('pointerdown', () => { IB.down = true; }, true);
  const up = () => { IB.down = false; if (IB.flush) setTimeout(() => { if (IB.flush) ibFlush(); }, 60); };
  document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true);
  // Ausgeben, Drucken, Präsentieren: die Vorschau vor dem Klick auf den neuesten Stand bringen
  document.addEventListener('click', e => { if (IB.flush && !e.target.closest('#pages, #editor')) { clearTimeout(renderTimer); renderPreview(); } }, true);
  window.addEventListener('beforeprint', () => { if (IB.el) { IB.down = false; ibClose(); } });
}
