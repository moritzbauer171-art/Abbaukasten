
/* ================= Glossieren auf dem Blatt =================
   Eine Regel für alle Bausteine: Ziehen verschiebt, ein Klick setzt den Schreibcursor, ein Doppelklick erklärt ein Wort.
   Phrasen: doppelt klicken und weiterziehen, im Text markieren, oder im Fenster das Nachbarwort dazunehmen.
   Der Schalter „Glossieren“ (GM) macht vorübergehend jeden einfachen Klick zur Erklärung. */
const GM = { on: false, skip: new Set(), sug: false, last: null };
// Wörter eines Materials in Textreihenfolge. Jedes gesetzte Wort trägt seine Nummer (data-i): So stimmt die Stelle auch,
// wenn ein Wort getrennt ist, das Blatt doppelt gedruckt wird (A5 zweimal) oder die Seiten als Buch umsortiert sind.
function matWords(bid) {
  const words = (ZL_MAP[bid] || { words: [] }).words, offs = []; let off = 0; words.forEach(w => { offs.push(off); off += w.length + 1; });
  return { words, offs, plain: words.join(' ') };
}
function matTermAt(bid, i0, i1) {
  const { words, offs, plain } = matWords(bid); if (!(i0 >= 0 && i1 >= i0 && i1 < words.length)) return null;
  let s = offs[i0], e = offs[i1] + words[i1].length; while (s < e && !isWordChar(plain[s])) s++; while (e > s && !isWordChar(plain[e - 1])) e--; if (e <= s) return null;
  const term = normTerm(plain.slice(s, e)), occ = occurrences(plain, term); let n = occ.findIndex(o => o.start === s); if (n < 0) n = occ.filter(o => o.start < s).length;
  return { term, n };
}
function matTermSpans(bid, term, n) {
  const { words, offs, plain } = matWords(bid), o = occurrences(plain, term)[n || 0]; if (!o) return [];
  const I = new Set(words.map((w, i) => i).filter(i => offs[i] < o.end && offs[i] + words[i].length > o.start));
  return [...document.querySelectorAll(`#pages [data-bid="${bid}"] .mat-body .w[data-i]`)].filter(w => I.has(+w.dataset.i));
}
const glRect = L => { const R = L.map(rectOf), a = R[0], N = R.filter(r => r.top < a.bottom + 200 && r.bottom > a.top - 40); const left = Math.min(...N.map(r => r.left)), right = Math.max(...N.map(r => r.right)), bottom = Math.max(...N.map(r => r.bottom)); return { left, right, top: a.top, bottom, width: right - left, height: bottom - a.top }; };
// Das Wort (die Phrase) auf dem Blatt hervorheben, solange das Fenster offen ist
function glPick() {
  document.querySelectorAll('#pages .w.glpick').forEach(w => w.classList.remove('glpick')); const o = gl.open; if (!o || o.free) return;
  const b = target(o.bid); if (b && b.type === 'material') matTermSpans(o.bid, o.term, o.n).forEach(w => w.classList.add('glpick'));
}
// Fenster zu einer Stelle öffnen; das Wort wird dafür ins Bild geholt
function openGlossAt(bid, term, n, rect) {
  const b = target(bid); if (!b) return; const L = b.type === 'material' ? matTermSpans(bid, term, n) : [];
  if (L.length) { const v = $('#preview-scroll').getBoundingClientRect(), r = rectOf(L[0]); if (r.top < v.top + 10 || r.bottom > v.bottom - 60) L[0].scrollIntoView({ block: 'center' }); rect = glRect(L); }
  openGlossFor(b, term, n, rect || { left: innerWidth / 2, right: innerWidth / 2, top: 200, bottom: 220, width: 0, height: 20 });
}
/* ---------- Phrase erweitern und kürzen ---------- */
const GL_W = "[\\p{L}\\p{N}]+(?:[-'’][\\p{L}\\p{N}]+)*", glClean = s => normTerm(String(s).replace(/\+\+|==|__|\\/g, ''));
function glNb(b, o) {
  const x = occurrences(b.text, o.term)[o.n || 0]; if (!x) return {}; const T = String(b.text), t = T.slice(x.start, x.end);
  const l = T.slice(0, x.start).match(new RegExp(`(${GL_W})([^\\p{L}\\p{N}\\n]*)$`, 'u')), r = T.slice(x.end).match(new RegExp(`^([^\\p{L}\\p{N}\\n]*)(${GL_W})`, 'u')), W = [...t.matchAll(new RegExp(GL_W, 'gu'))];
  return { ...x, l: l && { w: glClean(l[1]), s: x.start - l[0].length }, r: r && { w: glClean(r[2]), e: x.end + r[0].length }, W: W.map(m => ({ w: m[0], s: x.start + m.index, e: x.start + m.index + m[0].length })) };
}
function glTermRow(b, o) {
  const N = glNb(b, o), many = N.W && N.W.length > 1, ch = (d, w, t) => `<button type="button" class="gl-nb" data-act="gl-ext" data-d="${d}" title="${t}" aria-label="${t}">+ ${esc(w)}</button>`;
  const parts = o.term.split(' '), term = many ? parts.map((w, i) => i && i < parts.length - 1 ? esc(w) : `<button type="button" class="gl-tw" data-act="gl-ext" data-d="${i ? 'r-' : 'l-'}" title="„${esc(w)}“ wieder weglassen">${esc(w)}</button>`).join(' ') : esc(o.term);
  return `<div class="gl-term"><div class="gl-ph">${N.l ? ch('l+', N.l.w, `„${esc(N.l.w)}“ dazunehmen`) : ''}<b>${term}</b>${N.r ? ch('r+', N.r.w, `„${esc(N.r.w)}“ dazunehmen`) : ''}</div>${o.count > 1 ? `<span>${o.n + 1}. von ${o.count} Stellen</span>` : ''}</div>`;
}
function glExt(d) {
  const o = gl.open, b = o && target(o.bid); if (!b || o.free) return; const N = glNb(b, o); if (!N.W) return; let s = N.start, e = N.end;
  if (d === 'l+' && N.l) s = N.l.s; else if (d === 'r+' && N.r) e = N.r.e; else if (d === 'l-' && N.W.length > 1) s = N.W[1].s; else if (d === 'r-' && N.W.length > 1) e = N.W[N.W.length - 2].e; else return;
  const term = glClean(b.text.slice(s, e)), occ = occurrences(b.text, term); let n = occ.findIndex(x => x.start <= s && x.end >= e - 1 || x.start === s); if (n < 0) { toast('Über diese Stelle hinweg geht es nicht.'); return; }
  o.term = term; o.n = n; o.count = occ.length;
  if (o.idx < 0 || o.dup) { const j = (b.glossary || []).findIndex(g => normTerm(g.term) === term && (g.n || 0) === n), f = $('#gl-text'); o.dup = j >= 0; o.idx = j; if (j >= 0 && f && !f.value.trim()) f.value = b.glossary[j].text; }
  const row = $('#gpop .gl-term'); if (row) row.outerHTML = glTermRow(b, o); glPick(); const L = b.type === 'material' ? matTermSpans(o.bid, term, n) : []; if (L.length) o.rect = glRect(L); glFit(); glWbRun(term);
  const f = $('#gl-text'); if (f) f.focus({ preventScroll: true });
}
/* ---------- Erklärungen und Lücken wandern beim Schreiben mit ----------
   Jede hängt am n-ten Vorkommen ihres Wortes. Ändert sich der Text davor, zählt n neu; ändert sich das Wort selbst
   (Tippfehler, Endung), zieht die Erklärung mit. Ist es ganz weg, bleibt sie mit dem alten Wort erhalten. */
const GLT = new WeakMap();
function glTrack(b, old, neu) {
  old = String(old ?? ''); neu = String(neu ?? ''); const L = [...(b.glossary || []), ...(b.gaps || [])]; if (old === neu || !L.length) return;
  let p = 0, q = 0; const m = Math.min(old.length, neu.length); while (p < m && old[p] === neu[p]) p++; while (q < m - p && old[old.length - 1 - q] === neu[neu.length - 1 - q]) q++;
  const o1 = old.length - q, n1 = neu.length - q, d = neu.length - old.length, ins = neu.slice(p, n1);
  L.forEach(g => {
    let t = GLT.get(g); if (!t || t.t !== old) { const o = occurrences(old, g.term)[g.n || 0]; if (!o) { GLT.delete(g); return; } t = { s: o.start, e: o.end, term0: g.term }; }
    let { s, e } = t; const pure = p === o1;
    if (o1 < s || (o1 === s && !(pure && e === s))) { s += d; e += d; }
    else if (p > e || (p === e && !(pure && isWordChar(ins[0])) && !(e === s && isWordChar(ins[0])))) { /* dahinter */ }
    else if (p >= s && o1 <= e) e += d;                                  // im Wort
    else if (p < s && o1 < e) { s = n1; e += d; }                        // vorn angeschnitten
    else if (p < s) { s = p; e = p; }                                    // mit Umgebung ersetzt
    else e = p;                                                          // hinten angeschnitten
    if (e - s > g.term.length + 60 || neu.slice(s, e).includes('\n')) e = s;
    let term = ''; if (e > s) { while (s > 0 && isWordChar(neu[s - 1])) s--; while (e < neu.length && isWordChar(neu[e])) e++; term = glClean(neu.slice(s, e)); }
    const occ = term && /[\p{L}\p{N}]/u.test(term) ? occurrences(neu, term) : [], i = occ.findIndex(x => x.start >= s - 1 && x.end <= e + 1);
    if (i >= 0) { g.term = term; g.n = i; } else { const O = occurrences(neu, t.term0); g.term = t.term0; g.n = Math.max(0, Math.min(O.length - 1, O.filter(x => x.start < s).length)); }
    GLT.set(g, { t: neu, s, e, term0: t.term0 });
  });
}
/* ---------- Schalter „Glossieren“ ---------- */
function gmSet(on) {
  on = !!on && state.out === 'blatt' && !state.gapEdit; if (on === GM.on) return; if (IB.el) { ibClose(true); if (IB.flush) ibFlush(); }
  GM.on = on; document.body.classList.toggle('gm-on', on); let bar = $('#gm-bar');
  if (on) {
    GM.skip.clear(); GM.last = null; GM.sug = GLS.on; GLS.on = true; pvHide(); if (state.dz) dzClose();
    if (!bar) { bar = el('<div id="gm-bar" role="status"><b>Glossieren</b><span>Wort anklicken. Für eine Phrase über die Wörter ziehen.</span><button type="button" class="btn" data-gm="next">Nächster Vorschlag</button><button type="button" class="btn primary" data-gm="x">Fertig</button></div>'); document.body.append(bar); bar.addEventListener('click', e => { const a = e.target.closest('[data-gm]'); if (a) a.dataset.gm === 'x' ? gmSet(false) : gmNext(); }); }
    bar.hidden = false;
  } else { GLS.on = GM.sug; if (bar) bar.hidden = true; closeGloss(); }
  glSugMark();
}
const gmKey = w => String(w || '').replace(/\u00AD/g, '').toLowerCase();
// Zum nächsten orange markierten Vorschlag hinter der letzten Stelle, danach wieder von vorn
function gmNext() {
  const L = [...document.querySelectorAll('#pages .mat-body .w.glsug')].filter(w => !GM.skip.has(gmKey(w.dataset.t))); if (!L.length) { toast('Keine weiteren Vorschläge.'); return; }
  const ord = state.sheet.blocks.map(b => b.id), pos = (b, i) => ord.indexOf(b) * 1e5 + i, P = L.map(w => [w, pos(w.closest('.blk-mat').dataset.bid, +w.dataset.i)]).sort((a, c) => a[1] - c[1]);
  const from = GM.last ? pos(GM.last.bid, GM.last.i) : -1, [w, k] = P.find(x => x[1] > from) || P[0], bid = w.closest('.blk-mat').dataset.bid, t = matTermAt(bid, +w.dataset.i, +w.dataset.i);
  GM.last = { bid, i: k % 1e5 }; if (t) { state.sel = bid; markSel(); openGlossAt(bid, t.term, t.n); if (gl.open) gl.open.sug = gmKey(w.dataset.t); }
}
