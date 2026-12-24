
/* ================= Direkt auf dem Blatt schreiben =================
   Ein Klick wählt den Baustein aus, ein Doppelklick auf einen Text macht ihn an Ort und Stelle bearbeitbar. Wer schon
   schreibt, kommt im selben Baustein mit einem Klick weiter (nächste Zelle, nächste Aufgabe). Solange geschrieben wird,
   ruht der Neuaufbau der Vorschau (IB.pend); danach wird einmal neu gesetzt. Läuft gerade ein Mausklick,
   wartet der Neuaufbau, bis der Klick angekommen ist – sonst verschwände das angeklickte Ziel. */
const IB = { el: null, n: null, bid: '', k: '', sheet: null, old: null, dirty: false, pend: false, fresh: null, down: false, flush: false, mat: false, grow: null, tap: null, from: '' };
const IB_PH = { 'title': 'Titel', 'topic': 'Thema', 'text': 'Text', 'source': 'Quelle', 'author': 'Quelle', 'caption': 'Bildunterschrift' };
const ibOK = () => state.out === 'blatt' && !MAPPE_LOCK && !DG_VIEW && !state.gapEdit && !hmS.open && !window.matchMedia('(max-width: 899px)').matches;
const ibGet = (o, k) => k.split('.').reduce((x, y) => (x == null ? x : x[y]), o);
// Dieselbe Stelle kann mehrfach auf dem Blatt stehen (A5 zweimal, Fortsetzung auf der nächsten Seite): ord wählt die angeklickte
const ibAll = (bid, k) => [...document.querySelectorAll('#pages [data-ib]')].filter(n => n.dataset.ib === k && (n.closest('[data-bid]') || { dataset: {} }).dataset.bid === bid);
const ibFind = (bid, k, ord = 0) => { const L = ibAll(bid, k); return L[Math.min(ord, L.length - 1)] || null; };
const ibRead = el => el.classList.contains('rtx') ? rtSerialize(el).raw : el.textContent.replace(/\s*\n\s*/g, ' ').replace(/\u00a0/g, ' ');
// true: Vorschau gerade nicht neu aufbauen
function ibHold() {
  if (!IB.el) return false;
  if (IB.el.isConnected && IB.sheet === state.sheet && state.out === 'blatt' && target(IB.bid)) { IB.pend = true; return true; }
  IB.el = null; IB.n = null; IB.fresh = null; return false;
}
function ibFlush() { const kp = IB.keep; IB.flush = false; IB.keep = null; clearTimeout(renderTimer); renderEditor(); renderPreview(); if (kp) ibKeep(kp); }
/* Material: Der ganze Text wird im angeklickten Teil bearbeitet, mit denselben Zeilen wie auf dem Blatt (die Nummern pausieren).
   Die Seite wächst dafür mit; andere Teile desselben Materials sind solange ausgeblendet. Das Wort unter dem Zeiger
   bleibt beim Öffnen und Schließen an seiner Stelle. */
const wTok = t => t.replace(/\u00a0/g, ' ').match(/\S+/g) || [];
// Wievieltes Wort (ohne leere) ist Wort i des Satzes, und umgekehrt
const wRank = (bid, i) => (ZL_MAP[bid] || { words: [] }).words.slice(0, i).filter(Boolean).length;
const wIndex = (bid, rank) => { const W = (ZL_MAP[bid] || { words: [] }).words; let r = -1; for (let i = 0; i < W.length; i++) if (W[i] && ++r === rank) return i; return -1; };
function ibTexts(e) { const T = []; const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (tw.nextNode()) { let b = tw.currentNode.parentNode; while (b !== e && !/^(DIV|P|H[1-6]|LI)$/.test(b.nodeName)) b = b.parentNode; T.push([tw.currentNode, b]); } return T; }
// Cursor in das rank-te Wort setzen, off Zeichen weit hinein
function ibCaretWord(e, rank, off) {
  let r = -1, prev = null, inW = false; for (const [n, b] of ibTexts(e)) { if (b !== prev) inW = false; prev = b; const t = n.nodeValue; for (let i = 0; i < t.length; i++) { const sp = /[\s\u00a0]/.test(t[i]); if (sp) { inW = false; continue; } if (!inW) { inW = true; r++; if (r === rank) { const q = document.createRange(); let m = i; while (m < t.length && m - i < off && !/\s/.test(t[m])) m++; q.setStart(n, m); q.collapse(true); return q; } } } }
  return null;
}
function ibCaretRank(e) {
  const s = getSelection(); if (!s.rangeCount || !e.contains(s.anchorNode)) return null; const c = s.getRangeAt(0), q = document.createRange(); q.selectNodeContents(e); q.setEnd(c.startContainer, c.startOffset);
  let r = -1, prev = null, inW = false; for (const [n, b] of ibTexts(e)) { if (b !== prev) inW = false; prev = b; const t = n.nodeValue; for (let i = 0; i < t.length; i++) { if (!q.isPointInRange(n, i)) return Math.max(0, r); if (/[\s\u00a0]/.test(t[i])) inW = false; else if (!inW) { inW = true; r++; } } } return Math.max(0, r);
}
const ibCaretY = () => { const s = getSelection(); if (!s.rangeCount) return null; const c = s.getRangeAt(0).cloneRange(); let r = c.getClientRects()[0]; if (!r) { const n = c.startContainer; r = (n.nodeType === 1 ? n.childNodes[c.startOffset] || n : n.parentNode); r = r.getBoundingClientRect ? r.getBoundingClientRect() : null; } return r ? r.top + r.height / 2 : null; };
// Nach dem Neusetzen: das Wort, in dem zuletzt geschrieben wurde, wieder auf dieselbe Höhe
function ibKeep({ bid, rank, y }) {
  const i = wIndex(bid, rank), v = $('#preview-scroll').getBoundingClientRect(); if (i < 0 || y == null) return; const L = [...document.querySelectorAll(`#pages [data-bid="${bid}"] .mat-body .w[data-i="${i}"]`)]; if (!L.length) return;
  const r = L.map(rectOf).sort((a, b) => Math.abs(a.top - y) - Math.abs(b.top - y))[0]; y = Math.max(v.top + 40, Math.min(v.bottom - 40, y)); $('#preview-scroll').scrollTop += r.top + r.height / 2 - y;
}
function ibGrow(n, bid) {
  const pg = n.closest('.page'), po = n.closest('.pout'), sl = n.closest('.slot'); if (!pg || !po || !sl) return null; const S = [], set = (x, o) => { S.push([x, x.getAttribute('style')]); Object.assign(x.style, o); };
  const sc = po.getBoundingClientRect().width / po.offsetWidth, first = x => { const w = x.querySelector('.w[data-i]'); return w ? w.dataset.i : ''; }, own = n.closest('[data-bid]'), f0 = first(own), H = pg.offsetHeight, f = pg.querySelector('.pg-foot'), pb = f ? H - f.offsetTop + 12 : 20;
  document.querySelectorAll(`#pages [data-bid="${bid}"]`).forEach(x => { if (x !== own && first(x) !== f0) set(x, { visibility: 'hidden' }); });
  if (po !== pg) set(po, { height: 'auto', minHeight: po.offsetHeight + 'px' }); set(pg, { height: 'auto', minHeight: H + 'px', paddingBottom: pb + 'px' }); set(sl, {});
  const fit = () => { sl.style.height = po.offsetHeight * sc + 'px'; }, ro = new ResizeObserver(fit); ro.observe(po);
  return { fit, undo() { ro.disconnect(); S.forEach(([x, st]) => { if (st == null) x.removeAttribute('style'); else x.setAttribute('style', st); }); } };
}
// Absätze wie auf dem Blatt: Eine Leerzeile trennt Absätze und nimmt selbst keinen Platz ein, solange der Cursor nicht darin steht
function ibMark(e) {
  const s = getSelection(), at = s && s.rangeCount && e.contains(s.anchorNode) ? s.anchorNode : null; let blank = 0, seen = false, hd = false;
  [...e.children].forEach(d => {
    const h = /^H\d$/.test(d.nodeName), leer = !h && !d.textContent.replace(/[\u200b\u00a0]/g, '').trim(), cl = [];
    if (leer) { blank++; if (seen && blank === 1 && !(at && (d === at || d.contains(at)))) cl.push('leer'); }
    else { if (h) cl.push('h'); else if (seen && blank && !hd) cl.push('ind'); if (seen && blank === 1) cl.push('neu'); seen = true; hd = h || blank > 1; blank = 0; }
    const c = cl.join(' '); if (d.className !== c) { if (c) d.className = c; else d.removeAttribute('class'); }
  });
}
// Erklärte Wörter und Lücken im Schreibfeld kennzeichnen, ohne den Text anzufassen
function ibHi() {
  if (!window.CSS || !CSS.highlights || typeof Highlight === 'undefined') return; ['lw-gl', 'lw-gap', 'lw-sug'].forEach(k => CSS.highlights.delete(k)); if (!IB.el || !IB.el.classList.contains('rtx')) return;
  const b = target(IB.bid); const sg = b && GLS.on && b.type === 'material' && b.form !== 'gedicht' && IB.k === 'text' ? (readStats(b) || { sugg: [] }).sugg.map(o => o.w) : [];
  if (!b || IB.k !== 'text' || !((b.glossary || []).length || (b.gaps || []).length || sg.length)) return; let t = '', prev = null; const P = [];
  ibTexts(IB.el).forEach(([n, d]) => { if (prev && prev !== d) t += '\n'; prev = d; P.push([t.length, n]); t += n.nodeValue.replace(/\u00a0/g, ' '); });
  const pos = i => { let k = P.length - 1; while (k > 0 && P[k][0] > i) k--; return [P[k][1], Math.min(P[k][1].length, i - P[k][0])]; }, rg = o => { const r = document.createRange(); r.setStart(...pos(o.start)); r.setEnd(...pos(o.end)); return r; }, mk = L => new Highlight(...(L || []).map(g => P.length && occurrences(t, g.term)[g.n || 0]).filter(Boolean).map(rg));
  CSS.highlights.set('lw-gl', mk(b.glossary)); CSS.highlights.set('lw-gap', mk(b.gaps));
  if (sg.length && P.length) CSS.highlights.set('lw-sug', new Highlight(...sg.flatMap(w => [...t.matchAll(new RegExp(`(?<![\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'giu'))].map(m => rg({ start: m.index, end: m.index + m[0].length })))));
}
function ibOpen(bid, k, at) {
  if (IB.el) ibClose(true); if (IB.flush) ibFlush();
  const b = target(bid), n = b && ibFind(bid, k, at && at.ord); if (!n) return false;
  const ibm = n.dataset.ibm, cell = tbKey(k) && b.type === 'table' ? tbKey(k) : null; if (cell && cell.kind === 'eh') tbEhGrid(b);
  const mat = ibm === 'mat', poem = mat && b.form === 'gedicht'; const v = String(ibGet(b, k) ?? ''), rich = mat || ibm === 'full' || !!cell, mode = mat || ibm === 'eh' ? 'inline' : cell ? 'line' : 'full';
  const e = document.createElement('div'); e.className = 'ib-ed' + (rich ? ' rtx rtx-' + mode : '') + (mat ? ' ib-mat' : '') + (cell ? ' ib-cell' : '') + (v.trim() ? '' : ' is-empty');
  e.setAttribute('role', 'textbox'); e.setAttribute('spellcheck', 'true'); e.dataset.k = k;
  const task = /^items\.\d+\.text$/.test(k); if (task) tkAuf(bid, +k.split('.')[1]);
  e.dataset.ph = task ? 'Aufgabe schreiben · Enter = nächste Aufgabe' : IB_PH[k] || (/^glossary\./.test(k) ? 'Erklärung' : 'Text'); if (cell) e.dataset.ph = cell.kind === 'cols' ? 'Kopf ' + (cell.c + 1) : cell.kind === 'eh' ? 'Erwartung' : ''; if (mat) e.dataset.ph = poem ? 'Gedicht schreiben oder einfügen' : 'Text schreiben oder einfügen';
  e.setAttribute('aria-label', cell ? (cell.kind === 'cols' ? `Spaltenkopf ${cell.c + 1}` : `${cell.kind === 'eh' ? 'Erwartung ' : ''}Zeile ${cell.r + 1}, Spalte ${cell.c + 1}`) : task ? 'Aufgabe auf dem Blatt bearbeiten' : e.dataset.ph + ' auf dem Blatt bearbeiten');
  if (rich) { e.setAttribute('contenteditable', 'true'); e.setAttribute('aria-multiline', 'true'); e.dataset.rt = mode; if (mat && !poem) e.dataset.hd = '1'; e.innerHTML = richHTML(v, mode, mat && !poem) || (mat ? '<div><br></div>' : ''); }
  else { e.setAttribute('contenteditable', 'plaintext-only'); if (e.contentEditable !== 'plaintext-only') e.setAttribute('contenteditable', 'true'); e.textContent = v; }
  if (cell) IB.rowH = n.closest('tr').offsetHeight;
  IB.old = [...n.childNodes]; const keep = IB.old.filter(x => x.nodeType === 1 && (x.classList.contains('notes') || mat && !x.matches('.ln,.mcol') || cell && ibm === 'line' && x.classList.contains('tb-eh')));
  if (mat) { const L = IB.old.filter(x => x.nodeType === 1 && x.matches('.ln,.mcol')), i = L.length ? IB.old.indexOf(L[0]) : 0; n.replaceChildren(...IB.old.slice(0, i).filter(x => keep.includes(x)), e, ...IB.old.slice(i).filter(x => keep.includes(x))); }
  else { if (cell && !keep.length && n.nodeName !== 'DIV') e.style.minHeight = n.clientHeight + 'px'; n.replaceChildren(e, ...keep); }
  n.classList.add('ib-on');
  Object.assign(IB, { el: e, n, bid, k, sheet: state.sheet, dirty: false, pend: false, fresh: null, mat, grow: mat ? ibGrow(n, bid) : null, keep: null });
  if (task) ibAll(bid, k).forEach(x => { if (x !== n && x.closest('.task') && (x.dataset.teil || n.dataset.teil)) x.closest('.task').classList.add('ib-weg'); }); /* Rest derselben Aufgabe auf der nächsten Seite */
  if (mat) ibMark(e); ibHi(); pvHide(); tbBar(); if (IB.grow) IB.grow.fit(); e.focus({ preventScroll: true });
  if (k === 'title' && bid === 'meta' && /^(Neues Arbeitsblatt|Ohne Titel|Arbeitsblatt \d+)$/.test(v.trim())) { const r = document.createRange(); r.selectNodeContents(e); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; }
  if (mat) {
    const q = at && at.term ? ibTermEnd(e, at.term, at.n) : at && at.wi >= 0 ? ibCaretWord(e, wRank(bid, at.wi), at.off || 0) : null, sc = $('#preview-scroll');
    if (q) { const s = getSelection(); s.removeAllRanges(); s.addRange(q); } else { const c = at && document.caretRangeFromPoint && document.caretRangeFromPoint(at.x, at.y); if (c && e.contains(c.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(c); } else rtCaretEnd(e); }
    ibMark(e); const y = ibCaretY(); if (y != null) { if (q && at.wy != null) sc.scrollTop += y - at.wy; else if (!at) sc.scrollTop += Math.max(0, y - sc.getBoundingClientRect().bottom + 60); }
    if (at && at.word) ibWord(); return true;
  }
  if (at && at.x == null) { rtCaretEnd(e); if (at.start) getSelection().collapse(e, 0); n.scrollIntoView({ block: 'nearest' }); tbBarPos(); return true; }
  let r = at && at.term ? ibTermEnd(e, at.term, at.n) : null; if (!r && at && document.caretRangeFromPoint) r = document.caretRangeFromPoint(at.x, at.y);
  if (r && e.contains(r.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(r); } else rtCaretEnd(e);
  if (at && at.word) ibWord(); if (!at) e.scrollIntoView({ block: 'nearest' });
  return true;
}
// Hinter ein erklärtes Wort (n-tes Vorkommen), um dort weiterzuschreiben
function ibTermEnd(e, term, n) {
  let t = '', prev = null; const P = []; ibTexts(e).forEach(([x, d]) => { if (prev && prev !== d) t += '\n'; prev = d; P.push([t.length, x]); t += x.nodeValue.replace(/\u00a0/g, ' '); });
  const o = P.length && occurrences(t, term)[n || 0]; if (!o) return null; let k = P.length - 1; while (k > 0 && P[k][0] >= o.end) k--;
  const q = document.createRange(); q.setStart(P[k][1], Math.min(P[k][1].length, o.end - P[k][0])); q.collapse(true); return q;
}
// Im Material und im Infokasten markiert der Doppelklick das Wort wie in jedem Textprogramm: „Erklären“ steht dann gleich bereit
function ibWord() {
  const s = getSelection(), n = s.rangeCount && s.getRangeAt(0).startContainer; if (!n || n.nodeType !== 3) return; const t = n.nodeValue; let a = s.getRangeAt(0).startOffset;
  if (!isWordChar(t[a]) && !isWordChar(t[a - 1])) { while (a < t.length && !isWordChar(t[a]) && !/\s/.test(t[a])) a++; if (!isWordChar(t[a])) return; }
  const ok = i => isWordChar(t[i]) || (/[-'’]/.test(t[i] || '') && isWordChar(t[i - 1]) && isWordChar(t[i + 1])); let b = a; while (a > 0 && ok(a - 1)) a--; while (b < t.length && ok(b)) b++;
  if (b > a) { const r = document.createRange(); r.setStart(n, a); r.setEnd(n, b); s.removeAllRanges(); s.addRange(r); rtBar(); }
}
// Die ersten Male nach einem einfachen Klick auf einen Text sagen, wie man schreibt. Wer es einmal getan hat, weiß es
const ibHintN = n => { try { if (n != null) localStorage.setItem('abw.dblhint', String(n)); return +(localStorage.getItem('abw.dblhint') || 0); } catch { return 9; } };
function ibHint(touch) { const p = IB.tap; if (ibHintN() < 3) setTimeout(() => { if (IB.tap !== p || IB.el || BD.on || AF.pop || state.out !== 'blatt') return; ibHintN(ibHintN() + 1); toast(touch ? 'Zum Schreiben doppelt auf den Text tippen.' : 'Zum Schreiben doppelt auf den Text klicken.'); }, 700); }
function ibInput() {
  const e = IB.el; if (!e) return; const b = target(IB.bid); if (!b || IB.sheet !== state.sheet) return;
  const v = ibRead(e); e.classList.toggle('is-empty', !v.trim()); if (IB.k === 'text' && (b.type === 'material' || b.type === 'info')) glTrack(b, b.text, v); setPath(b, IB.k, v); IB.dirty = true; if (IB.mat) ibMark(e); ibHi(); if (IB.el.classList.contains('ib-cell')) tbBarPos();
  // Das Feld links schreibt mit
  const f = document.querySelector(`#editor [data-bid="${IB.bid}"] [data-k="${IB.k}"]`);
  if (f) { if (f.classList.contains('rtx')) { f.innerHTML = e.innerHTML; f.classList.toggle('is-empty', !v.trim()); } else if ('value' in f) f.value = v; }
  tlZeile(IB.bid, IB.k);
  changed(false);
}
// quiet: der Aufrufer baut selbst neu auf
function ibClose(quiet) {
  const e = IB.el; if (!e) return; document.querySelectorAll('#pages .ib-weg').forEach(x => x.classList.remove('ib-weg')); const b = target(IB.bid), same = IB.sheet === state.sheet; let need = IB.dirty || IB.pend;
  if (b && same) {
    const m = IB.k.match(/^items\.(\d+)\.text$/), it = m && b.items && b.items[+m[1]];
    if (it && IB.fresh === it && !String(it.text || '').trim() && b.items.length > 1) { b.items.splice(+m[1], 1); need = true; changed(false); }
    else if (it && IB.dirty && taskShort(it)) changed(false);
  }
  if (TBS.head && b && same) { TBS.head = null; need = true; } if (TBS.stale) { TBS.stale = false; need = true; }
  const { n, old, grow, mat, bid } = IB, kp = mat && same && e.isConnected ? { bid, rank: ibCaretRank(e) ?? 0, y: ibCaretY() } : null;
  Object.assign(IB, { el: null, n: null, old: null, fresh: null, dirty: false, pend: false, mat: false, grow: null }); ibHi(); tbBar(); bar0();
  if (hist.timer) histCommit();
  if (!need) { if (n && n.isConnected) { n.replaceChildren(...old); n.classList.remove('ib-on'); if (grow) grow.undo(); if (kp) ibKeep(kp); } return; }
  IB.keep = kp; if (grow) grow.fit();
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
  (state.taskAct = state.taskAct || {})[t.b.id] = i;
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
  if (rest.toString().trim() || rest.cloneContents().querySelector('img.fld')) return false; // mitten im Text: Zeilenumbruch
  if (!v.trim()) { e.preventDefault(); if (t.page) ibClose(); return true; }
  const last = v.split('\n').pop();
  // In einer Aufzählung oder nach einem Doppelpunkt schreibt Enter die nächste Zeile; eine leere Zeile beendet sie
  let ln = r.startContainer; while (ln !== el && !/^(DIV|P|LI)$/.test(ln.nodeName)) ln = ln.parentNode;
  const leer = ln !== el && !ln.textContent.replace(/[\s\u00a0\u200b]/g, '');
  if (!leer && last.trim() && (/^\s*([-–•*☐☑]\s|[a-z]\)|\d{1,2}[.)]\s)/.test(last) || /:\s*$/.test(plainText(last)))) return false;
  e.preventDefault(); t.it.text = v.replace(/\s*(\n\s*[-–•*☐☑]?\s*)*$/, ''); taskShort(t.it); if (hist.timer) histCommit();
  const nw = { text: '', tag: '' }; if (t.it.grp) nw.grp = t.it.grp; t.b.items.splice(t.i + 1, 0, nw); taskGo(t, t.i + 1, nw); return true;
}
/* ---------- Klick und Doppelklick auf dem Blatt ---------- */
const IB_DBL = 450;
// Der beschreibbare Text unter dem Zeiger. Zeilennummern bleiben für die Zeilenangabe
function ibHit(e) {
  const n = e.target.closest && e.target.closest('[data-ib]'), c = n && !e.target.closest('.ln-no') && ibOK() && n.closest('[data-bid]'); if (!c || !target(c.dataset.bid)) return null;
  const bid = c.dataset.bid, k = n.dataset.ib, o = { bid, k, ord: ibAll(bid, k).indexOf(n), top: n.getBoundingClientRect().top, x: e.clientX, y: e.clientY, wi: -1 }, w = e.target.closest('.mat-body .w');
  if (w && w.dataset.i) {
    const q = document.caretRangeFromPoint && document.caretRangeFromPoint(o.x, o.y), r = rectOf(w); o.wi = +w.dataset.i; o.wy = r.top + r.height / 2; o.off = 0;
    if (q && w.contains(q.startContainer)) { const t = document.createRange(); t.selectNodeContents(w); t.setEnd(q.startContainer, q.startOffset); const f = t.cloneContents(); f.querySelectorAll('sup,.hy').forEach(x => x.remove()); o.off = f.textContent.replace(/\u00ad/g, '').length + (w.classList.contains('w2') ? Math.max(0, w.dataset.t.length - w.textContent.replace(/\u00ad/g, '').length) : 0); }
  }
  return o;
}
// Wurde vorher woanders geschrieben, wird die Seite jetzt neu gesetzt: Die angeklickte Stelle bleibt unter dem Zeiger
function ibSettle(o) {
  if (!IB.flush) return false; IB.flush = false; IB.keep = null; clearTimeout(renderTimer); renderPreview(); const sc = $('#preview-scroll'), m = ibFind(o.bid, o.k, o.ord); if (m) sc.scrollTop += m.getBoundingClientRect().top - o.top;
  const w = o.wi >= 0 && document.querySelector(`#pages [data-bid="${o.bid}"] .mat-body .w[data-i="${o.wi}"]`); if (w) { const r = rectOf(w); o.wy = r.top + r.height / 2; } return true;
}
// true: erledigt. false: ein gewöhnlicher Klick, der den Baustein auswählt
function ibClick(e) {
  if (IB.el && IB.el.contains(e.target)) return true;
  const p = IB.tap, from = IB.from, touch = e.pointerType === 'touch' || e.pointerType === 'pen'; IB.tap = null; let o = ibHit(e);
  const dbl = !!p && ibOK() && !!target(p.o.bid) && Math.hypot(e.clientX - p.o.x, e.clientY - p.o.y) < (touch ? 24 : 10) && (e.detail > 1 || e.timeStamp - p.t < IB_DBL);
  if (dbl) { if (!o || o.bid !== p.o.bid) o = p.o; ibHintN(9); ibGo(o, true); return true; }
  if (!o) return false; if (o.bid === from) { ibGo(o, false); return true; }
  const s = getSelection(); if (s && !s.isCollapsed) return true; // Text zum Kopieren markiert
  ibSettle(o); IB.tap = { t: e.timeStamp, o }; ibHint(touch); return false;
}
function ibGo(o, dbl) {
  const { bid, k } = o, b = target(bid), neu = state.sel !== bid || !dbl; clearTimeout(IB.dz); if (state.dz) dzClose();
  state.sel = bid; if (state.allOpen) state.closed.delete(bid); else openOnly(bid); saveClosed(); clearTimeout(renderTimer);
  if (ibSettle(o) || neu) { renderEditor(); if (!state.wide) { const card = $(`#editor .card[data-bid="${bid}"]`); if (card) card.scrollIntoView({ block: 'start' }); } }
  markSel(); return ibOpen(bid, k, { ...o, word: dbl && k === 'text' && (b.type === 'material' || b.type === 'info') });
}
// Markiertes im Schreibfeld als Stelle im Text: { bid, term, n }
function ibSel() {
  const f = rtFieldSel(), s = getSelection(); if (!f || !IB.el || f !== IB.el || s.isCollapsed) return null; const b = target(IB.bid); if (!b || !Array.isArray(b.glossary) && b.type !== 'material' && b.type !== 'info') return null;
  const r = rtSerialize(f, { caret: s.getRangeAt(0), plain: true }), t = r.end > r.start ? termFromRaw(r.raw, r.start, r.end) : null; return t ? { bid: IB.bid, ...t, rect: rectOf(s.getRangeAt(0)) } : null;
}
function ibExplain(o) {
  if (!o || !o.term) return; const { bid, rect } = o, x = glCover(target(bid), o.term, o.n), term = x ? normTerm(x.term) : o.term, n = x ? x.n || 0 : o.n;
  ibClose(true); if (IB.flush) ibFlush(); openGlossAt(bid, term, n, rect); if (gl.open) gl.open.back = true; else ibBack({ bid, term, n });
}
// Nach dem Erklären geht es hinter dem Wort weiter, die Fußnote steht schon da
function ibBack({ bid, term, n }) {
  if (!ibOK() || !target(bid)) return; clearTimeout(renderTimer); renderPreview();
  const w = matTermSpans(bid, term, n).pop(), N = ibAll(bid, 'text'), r = w && rectOf(w); ibOpen(bid, 'text', { ord: Math.max(0, w ? N.indexOf(w.closest('[data-ib]')) : 0), term, n, x: 0, y: 0, wy: r ? r.top + r.height / 2 : null });
}
function ibKeys(e) {
  if (!IB.el || !IB.el.contains(e.target)) return; if (taskKeys(e) || tbKeys(e)) return;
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
  // „+ Zwischenüberschrift“ und „+ Worterklärung“ links: Cursor und Markierung auf dem Blatt bleiben stehen
  ed.addEventListener('mousedown', e => { if (IB.el && e.target.closest('[data-act="mat-h"], [data-act="gl-add"]')) e.preventDefault(); });
  pg.addEventListener('paste', e => { if (IB.el && IB.el.contains(e.target)) paste(e); });
  ['focusin', 'keyup', 'mouseup', 'input', 'focusout'].forEach(ev => pg.addEventListener(ev, track));
  document.addEventListener('selectionchange', () => { if (IB.mat && IB.el) ibMark(IB.el); });
  pg.addEventListener('focusout', e => { if (IB.el && e.target === IB.el && document.hasFocus()) ibClose(); });
  // Kürzel in der Karte links: beim Verlassen des Feldes
  ed.addEventListener('focusout', e => { const t = taskField(e.target); if (!t || !document.hasFocus() || !taskShort(t.it)) return; changed(false); if (IB.down) IB.flush = true; else ibFlush(); });
  document.addEventListener('pointerdown', () => { IB.down = true; IB.from = IB.el ? IB.bid : gl.open && gl.open.back ? gl.open.bid : ''; }, true);
  const up = () => { IB.down = false; if (IB.flush) setTimeout(() => { if (IB.flush) ibFlush(); }, 60); };
  document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true);
  // Ausgeben, Drucken, Präsentieren: die Vorschau vor dem Klick auf den neuesten Stand bringen
  document.addEventListener('click', e => { if (IB.flush && !e.target.closest('#pages, #editor')) { clearTimeout(renderTimer); renderPreview(); } }, true);
  window.addEventListener('beforeprint', () => { if (IB.el) { IB.down = false; ibClose(); } });
}
