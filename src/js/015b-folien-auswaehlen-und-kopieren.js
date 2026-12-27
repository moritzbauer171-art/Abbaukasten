/* ===================== Mehrere Folien: auswählen, kopieren, sortieren =====================
   Strg oder Umschalt beim Klicken wählt mehrere aus (PP.mk: Schlüssel der Folien). Strg+C, X und V gehen über die Zwischenablage,
   also auch in eine andere Stunde oder ein anderes Fenster. Das Raster zeigt alle Folien nebeneinander. */
const ppKey = s => (s ? slImpKey(s) + (s.qx != null ? '#' + s.qx : '') : '');
function ppAusw() { const S = PP.S, c = S[PP.cur]; if (!c) return []; if (!PP.mk.has(ppKey(c))) return [PP.cur]; return S.map((s, i) => (PP.mk.has(ppKey(s)) ? i : -1)).filter(i => i >= 0); }
function ppFokus() { const th = document.querySelector(`${PP.raster ? '#pp-raster' : '#pp-strip'} .pp-th[data-i="${PP.cur}"]`); if (th) th.focus({ preventScroll: true }); }
// Klick mit Strg (dazu oder weg) oder Umschalt (von … bis)
function ppMehrWahl(i, von) {
  const S = PP.S; feAus(); if (von) { const a = PP.anker != null && S[PP.anker] ? PP.anker : PP.cur, [x, y] = a < i ? [a, i] : [i, a]; PP.anker = a; PP.mk = new Set(S.slice(x, y + 1).map(ppKey)); PP.cur = i; }
  else { const V = new Set(ppAusw().map(j => ppKey(S[j]))), k = ppKey(S[i]); if (V.has(k) && V.size > 1) { V.delete(k); PP.mk = V; if (PP.cur === i) PP.cur = S.findIndex(s => V.has(ppKey(s))); } else { V.add(k); PP.mk = V; PP.cur = i; } PP.anker = i; }
  const A = ppABof(ppBlockOf(S[PP.cur])); if (A && state.sheet.abs && A.k !== (state.sheet.abActive || 0)) { abSwitch(A.k); hist.last = histSig(state.sheet); } ppRefresh(true); ppFokus();
}
function ppAlle() { PP.mk = new Set(PP.S.map(ppKey)); ppRefresh(); ppFokus(); }
const ppRk = () => { histUndo(); ppRefresh(true); };
const ppN = (n, eins = 'Folie', viele = 'Folien') => (n === 1 ? '1 ' + eins : n + ' ' + viele);
// Rechts, solange mehrere ausgewählt sind
function ppVieleHTML() {
  const V = ppAusw(), P0 = V.map(i => ppPhOf(PP.S[i])).filter(x => x != null), cur = P0.length && P0.every(p => p === P0[0]) ? P0[0] : '', eig = V.every(i => ppOwn(PP.S[i]));
  return `<div class="card pp-card"><section class="ps-link"><b>${V.length} Folien ausgewählt</b><p>Ziehen verschiebt sie zusammen. Zum Einfügen in eine andere Stunde: kopieren, die Stunde öffnen, Strg+V.</p>
    <div class="ps-vb"><button class="btn sm" type="button" data-act="pp-kopf" data-v="c">Kopieren</button><button class="btn sm" type="button" data-act="pp-kopf" data-v="x">Ausschneiden</button><button class="btn sm" type="button" data-act="pp-dup">Duplizieren</button><button class="btn sm" type="button" data-act="pp-del">${eig ? 'Löschen' : 'Entfernen'}</button></div></section>
    <section class="ps auf"><div class="ps-h"><b>Phase für alle</b></div><div class="ps-b"><div class="pp-ph" role="group" aria-label="Phase der ausgewählten Folien">${Object.entries(PHASEN).map(([k, x]) => `<button type="button" data-act="pp-ph" data-v="${k}" style="--phc:${x.c}" aria-pressed="${cur === k}">${x.label}</button>`).join('')}<button type="button" class="pp-ph0" data-act="pp-ph" data-v="">keine</button></div></div></section>${wzAn() ? `<section class="ps auf"><div class="ps-h"><b>Neben allen ausgewählten</b></div><div class="ps-b">${wzWahlHTML('', true)}</div></section>` : ''}</div>`;
}
function ppVielePh(v) {
  v = PHASEN[v] ? v : ''; const setz = o => { if (v) o.ph = v; else delete o.ph; };
  ppAusw().forEach(i => { const s = PP.S[i], b = ppBlockOf(s); if (!b || s.k === 'title' || s.k === 'abhead') return; if (s.k === 'tasks') s.items.forEach(x => setz(x.it)); else setz(b); }); changed(true); ppRefresh(true);
}
function ppVieleWeg(still) {
  const V = ppAusw(), eig = [...new Set(V.filter(i => ppOwn(PP.S[i])).map(i => PP.S[i].b))], blatt = V.filter(i => !ppOwn(PP.S[i])).map(i => PP.S[i]), erst = V[0]; if (hist.timer) histCommit(); feAus();
  blatt.forEach(ppHideKern); stABs().forEach(A => { for (let i = A.blocks.length - 1; i >= 0; i--) if (eig.includes(A.blocks[i])) A.blocks.splice(i, 1); });
  changed(true); ppSlides(); PP.cur = Math.max(0, Math.min(PP.S.length - 1, erst)); PP.mk = new Set([ppKey(PP.S[PP.cur])]); ppRefresh(true); ppFokus();
  toast(still || [eig.length ? ppN(eig.length) + ' gelöscht' : '', blatt.length ? ppN(blatt.length) + ' ausgeblendet (auf dem Blatt bleibt alles)' : ''].filter(Boolean).join(', '), 'Rückgängig', ppRk);
}
/* ---------- Kopieren, Ausschneiden, Einfügen ---------- */
const ppNimm = I => { const m = state.sheet.meta, da = new Set(), L = []; let nicht = 0; I.forEach(i => { const s = PP.S[i], k = s.b && ppOwn(s) ? s.b.id : ''; if (k && da.has(k)) return; da.add(k); const b = ppEigen(s); if (!b) { nicht++; return; } delete b.timerRun; const imp = (state.sheet.imp || {})[slImpKey(s)], wz = wzNorm((state.sheet.wz || {})[slImpKey(s)]); L.push({ b, ...(imp ? { imp } : {}), ...(wz ? { wz } : {}), ...(b.fol === 'frage' && tfStr(m.frage).trim() ? { frage: m.frage } : {}) }); }); return { L, nicht }; };
const PP_LS = 'abw-folien';
function ppClipL() { if (PP.clip) return PP.clip; const o = lsGet(PP_LS); return o && Array.isArray(o.L) && Date.now() - o.t < 864e5 ? o.L : null; }
const ppClip = () => (ppClipL() || []).length;
const ppAus = h => { const m = String(h || '').match(/data-lw-folien="([^"]+)"/); if (!m) return null; try { const L = JSON.parse(decodeURIComponent(escape(atob(m[1])))); return Array.isArray(L) && L.length && L.every(x => x && x.b && x.b.type === 'step') ? L : null; } catch { return null; } };
function ppInKlemme(cd, weg) {
  const { L, nicht } = ppNimm(ppAusw()); if (!L.length) { toast('Diese Folie lässt sich nicht kopieren. Kopiere das Tafelbild oder den Chat auf dem Blatt.'); return false; }
  PP.clip = L; const js = JSON.stringify(L); if (js.length < 1500000) lsSet(PP_LS, { t: Date.now(), L }); else try { localStorage.removeItem(PP_LS); } catch {}
  // Fremde Programme bekommen lesbaren Text, LehrWerk die ganze Folie
  const tx = L.map(({ b }) => [plainText(b.head || b.cap || ''), plainText(layAlsText(b, stepFol(b)))].filter(x => x.trim()).join('\n')); if (cd) { cd.setData('text/plain', tx.join('\n\n')); cd.setData('text/html', `<div data-lw-folien="${btoa(unescape(encodeURIComponent(js)))}">${tx.map(t => `<p>${esc(t).replace(/\n/g, '<br>')}</p>`).join('')}</div>`); }
  const zus = nicht ? ` ${ppN(nicht)} mit Tafelbild oder Chat blieb${nicht > 1 ? 'en' : ''} außen vor.` : ''; if (weg) ppVieleWeg(`${ppN(L.length)} ausgeschnitten.${zus}`); else toast(`${ppN(L.length)} kopiert. Mit Strg+V einfügen, auch in einer anderen Stunde.${zus}`); return true;
}
function ppKopier(weg) { PP.kopf = false; ppFokus(); PP.weg = weg; let ok = false; try { ok = document.execCommand('copy') && PP.kopf; } catch {} PP.weg = null; if (!ok) ppInKlemme(null, weg); }
// Folien hinter der (letzten) ausgewählten einsetzen
function ppEinfuegen(L, hinter) {
  if (!L || !L.length) return; if (hist.timer) histCommit(); feAus(); const V = ppAusw(), i = hinter != null ? hinter : V.length ? V[V.length - 1] : PP.S.length - 1, s = PP.S[i], blk = ppBlockOf(s), A = ppABof(blk), P = state.sheet; if (A && P.abs && A.k !== (P.abActive || 0)) abSwitch(A.k);
  const blocks = state.sheet.blocks, at = blk && blocks.includes(blk) ? blocks.indexOf(blk) + 1 : s && (s.k === 'title' || s.k === 'abhead') ? 0 : blocks.length;
  const N = L.map(x => { const b = clone(x.b); b.id = 'b' + uid(); b.pp = true; if (x.imp) (P.imp = P.imp || {})['step:' + b.id] = x.imp; const wz = wzNorm(x.wz); if (wz) (P.wz = P.wz || {})['step:' + b.id] = wz; if (x.frage && !tfStr(P.meta.frage).trim()) P.meta.frage = x.frage; return b; });
  blocks.splice(at, 0, ...N); changed(true); ppSlides(); PP.cur = Math.max(0, PP.S.findIndex(x => x.b === N[0])); PP.mk = new Set(PP.S.filter(x => N.includes(x.b)).map(ppKey)); PP.anker = PP.cur; ppRefresh(true); ppFokus(); toast(ppN(N.length) + ' eingefügt', 'Rückgängig', ppRk);
}
function ppVieleDup() { const V = ppAusw(), { L } = ppNimm(V); if (!L.length) { toast('Diese Folien lassen sich nicht duplizieren.'); return; } ppEinfuegen(L, V[V.length - 1]); }
/* ---------- Mehrere zusammen verschieben ---------- */
function ppMoveViele(I, g) {
  const S = PP.S, own = [...new Set(I.filter(i => ppOwn(S[i])).map(i => S[i].b))], fest = I.some(i => !ppOwn(S[i])); if (!own.length) { toast('Folien vom Blatt behalten ihre Reihenfolge. Auf dem Blatt kannst du sie umstellen.', 'Zum Blatt', () => ppAct('pp-ab', { dataset: {} })); return false; }
  let a = g - 1, n = g; while (a >= 0 && own.includes(ppBlockOf(S[a]))) a--; while (n < S.length && own.includes(ppBlockOf(S[n]))) n++; const v = S[a], bv = ppBlockOf(v), bn = ppBlockOf(S[n]); if (bv && bv === bn) return false;
  const L = stABs(), Av = ppABof(bv), An = ppABof(bn), nach = Av && !(An && !Av) ? Av : An || (v && v.k === 'abhead' ? L.find(A => abLabel(A.meta, A.k) === v.lab) : null) || L[0], vor = S.map(ppKey).join(); if (hist.timer) histCommit(); const mk = new Set(I.map(i => ppKey(S[i]))), cur = ppKey(S[PP.cur]);
  L.forEach(A => { for (let i = A.blocks.length - 1; i >= 0; i--) if (own.includes(A.blocks[i])) A.blocks.splice(i, 1); });
  const arr = nach.blocks, at = bv && arr.includes(bv) ? arr.indexOf(bv) + 1 : bn && arr.includes(bn) ? arr.indexOf(bn) : 0; arr.splice(at, 0, ...own);
  if (state.sheet.abs && nach.k !== (state.sheet.abActive || 0)) abSwitch(nach.k, true); ppSlides(); const j = PP.S.findIndex(s => ppKey(s) === cur); if (j >= 0) PP.cur = j; PP.mk = mk; if (PP.S.map(ppKey).join() === vor) { ppRefresh(true); return false; } changed(true); ppRefresh(true);
  if (fest) toast('Deine eigenen Folien sind verschoben, Folien vom Blatt bleiben an ihrem Platz.', 'Rückgängig', ppRk); return true;
}
// Nach dem Umordnen gleiten die Folien an ihren neuen Platz
function ppGleit(fn) {
  const q = () => (PP.raster ? '#pp-raster' : '#pp-strip'), mess = () => new Map([...document.querySelectorAll(q() + ' .pp-th')].map(n => [ppKey(PP.S[+n.dataset.i]), n.getBoundingClientRect()])), alt = mess(), r = fn(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return r;
  document.querySelectorAll(q() + ' .pp-th').forEach(n => { const a = alt.get(ppKey(PP.S[+n.dataset.i])); if (!a || !n.animate) return; const b = n.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) + Math.abs(dy) > 3 && Math.abs(dy) < innerHeight) n.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 230, easing: 'cubic-bezier(.2,.8,.25,1)' }); }); return r;
}
/* ---------- Raster: alle Folien nebeneinander ---------- */
function ppRaster(an = !PP.raster) { if (an === PP.raster) return; feAus(); PP.raster = an; if (!an) { const r = document.getElementById('pp-raster'); if (r) r.remove(); } ppRefresh(true); if (an) { const on = document.querySelector('#pp-raster .pp-th.on'); if (on) on.scrollIntoView({ block: 'center' }); } ppFokus(); }
function ppRasterNeu() {
  let r = document.getElementById('pp-raster'); if (!PP.raster || !ppOn()) { if (r) r.remove(); if (!ppOn()) PP.raster = false; return; }
  const S = PP.S, bar = S.bar || [], V = ppAusw(), viele = V.length > 1, B = innerWidth, tw = B < 1200 ? 210 : B < 1700 ? 246 : 290; if (!r) { r = document.createElement('div'); r.id = 'pp-raster'; $('#editor').parentElement.append(r); r.addEventListener('pointerdown', pzDown); r.addEventListener('contextmenu', ppRechts); r.addEventListener('click', ppRasterKlick); r.addEventListener('keydown', ppRasterTaste, true); r.addEventListener('keydown', ppStripTaste); }
  const st = (r.querySelector('.pp-rg') || {}).scrollTop || 0;
  r.innerHTML = `<div class="pp-rk"><b>Alle Folien</b><span>${viele ? `${V.length} ausgewählt` : 'Ziehen sortiert, Doppelklick öffnet. Mehrere: Strg oder Umschalt halten oder den Kreis antippen.'}</span>${viele ? '<button type="button" class="btn sm" data-r="c">Kopieren</button><button type="button" class="btn sm" data-r="dup">Duplizieren</button><button type="button" class="btn sm" data-r="weg">Entfernen</button>' : `<button type="button" class="btn sm" data-r="neu">+ Neue Folie</button>`}<button type="button" class="btn sm primary" data-r="zu">Fertig</button></div>
    <div class="pp-rg" style="--k:${(tw / 1600).toFixed(4)};--tw:${tw}px">${S.map((x, i) => { const p = x.k === 'title' ? '' : x.ph || '', mn = prMin(x); return `<div class="pp-row" data-i="${i}"><button type="button" class="pp-th${i === PP.cur ? ' on' : ''}${viele && V.includes(i) ? ' mk' : ''}" data-i="${i}" aria-label="Folie ${i + 1}: ${esc(PP_KIND[x.k] || 'Folie')}">${ppThumb(x, i, bar)}</button><span class="pp-kr${viele && V.includes(i) ? ' an' : ''}" data-r="kr" title="Auswählen"></span><div class="pp-ru"><b>${i + 1}</b>${PHASEN[p] ? `<i style="--phc:${PHASEN[p].c}"></i>${esc(PHASEN[p].label)}` : ''}${mn ? `<em>${mn} Min.</em>` : ''}</div></div>`; }).join('')}</div>`;
  const g = r.querySelector('.pp-rg'); ppFit(g, S); g.scrollTop = st;
}
function ppRasterKlick(e) {
  const a = e.target.closest('[data-r]'), row = e.target.closest('.pp-row'), i = row ? +row.dataset.i : -1; e.stopPropagation(); if (PZ.klick) return; if (a) { const k = a.dataset.r; if (k === 'zu') ppRaster(false); else if (k === 'kr') ppMehrWahl(i); else if (k === 'neu') ppGal(a); else if (k === 'c') ppKopier(false); else if (k === 'dup') ppVieleDup(); else if (k === 'weg') ppVieleWeg(); return; }
  if (!e.target.closest('.pp-th')) { if (ppAusw().length > 1) { PP.mk = new Set([ppKey(PP.S[PP.cur])]); ppRefresh(); } return; } if (e.detail > 1) { ppSelect(i); ppRaster(false); return; } if (e.shiftKey || e.ctrlKey || e.metaKey) ppMehrWahl(i, e.shiftKey); else { PP.anker = i; ppSelect(i); }
}
function ppRasterTaste(e) {
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (ppAusw().length > 1) { PP.mk = new Set([ppKey(PP.S[PP.cur])]); ppRefresh(); ppFokus(); } else ppRaster(false); return; } if (!e.target.closest('.pp-th')) return;
  if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); ppRaster(false); return; } if (e.altKey || !/^Arrow/.test(e.key)) return; const R = [...document.querySelectorAll('#pp-raster .pp-row')], y0 = R[0].offsetTop, sp = Math.max(1, R.findIndex(x => x.offsetTop > y0 + 4) < 0 ? R.length : R.findIndex(x => x.offsetTop > y0 + 4)), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -sp, ArrowDown: sp }[e.key], n = PP.cur + d;
  e.preventDefault(); e.stopPropagation(); if (n < 0 || n >= PP.S.length) return; if (e.shiftKey) ppMehrWahl(n, true); else { PP.anker = n; ppSelect(n); } const on = document.querySelector('#pp-raster .pp-th.on'); if (on) on.scrollIntoView({ block: 'nearest' });
}
/* ---------- Tasten und Rechtsklick auf einer Folie (Streifen und Raster) ---------- */
const ppTippt = () => { const a = document.activeElement; return !!a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
const ppFrei = () => ppOn() && state.sheet && !state.dlg && !ppTippt() && !document.querySelector('.pr, .lib-open, #cmd-ov, .pp-cf-ov') && (getSelection().isCollapsed || PP.weg != null);
function ppStripTaste(e, frei) {
  if (!ppOn() || frei !== true && !e.target.closest('.pp-th')) return; const s = PP.S[PP.cur], str = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(); if (!s) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); ppAct(ppOwn(s) ? 'pp-del' : 'pp-hide', { dataset: {} }); }
  else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); e.stopImmediatePropagation(); const V = ppAusw(); ppGleit(() => { if (V.length < 2) ppMove(e.key === 'ArrowUp' ? -1 : 1); else ppMoveViele(V, e.key === 'ArrowUp' ? Math.max(0, V[0] - 1) : Math.min(PP.S.length, V[V.length - 1] + 2)); }); ppFokus(); }
  else if (!e.altKey && e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && !PP.raster) { e.preventDefault(); e.stopImmediatePropagation(); const n = PP.cur + (e.key === 'ArrowUp' ? -1 : 1); if (PP.S[n]) ppMehrWahl(n, true); }
  else if (str && k === 'd') { e.preventDefault(); ppAct('pp-dup', { dataset: {} }); } else if (str && k === 'a') { e.preventDefault(); e.stopPropagation(); ppAlle(); }
  else if (e.key === 'Escape' && ppAusw().length > 1) { e.preventDefault(); e.stopPropagation(); PP.mk = new Set([ppKey(s)]); ppRefresh(); ppFokus(); }
  else if (e.key === 'Enter' && !e.shiftKey && !PP.raster && FE.F.length) { e.preventDefault(); feOpen(Math.max(0, FE.F.findIndex(f => f.k !== 'head' && f.k !== 'title'))); }
}
function ppRechts(e) {
  const th = ppOn() && e.target.closest('.pp-th'); if (!th) return; e.preventDefault(); if (PZ.on || PZ.i >= 0 && e.pointerType === 'touch') return; const i = +th.dataset.i; if (!ppAusw().includes(i)) ppSelect(i); else if (i !== PP.cur) { PP.cur = i; ppRefresh(); }
  const s = PP.S[PP.cur], V = ppAusw(), viele = V.length > 1, own = ppOwn(s), alleE = V.every(j => ppOwn(PP.S[j])), A = k => () => ppAct(k, { dataset: {} }), z = d => { let g = PP.cur + (d < 0 ? -1 : 2); return g >= 0 && g <= PP.S.length && (own || (x => x && !x.bleibt)(ppZiel(s, g))); }, n = ppClip(), kop = V.some(j => ppEigen(PP.S[j]));
  ppMenu([!viele && { l: 'Ab hier präsentieren', kb: '⇧ F5', f: () => presLos(PP.cur, true) }, !viele && '|', { l: 'Ausschneiden', kb: 'Strg X', aus: !kop, f: () => ppKopier(true) }, { l: 'Kopieren', kb: 'Strg C', aus: !kop, f: () => ppKopier(false) }, { l: n > 1 ? `${n} Folien einfügen` : 'Einfügen', kb: 'Strg V', aus: !n, f: () => ppEinfuegen(ppClipL()) }, { l: 'Duplizieren', kb: 'Strg D', aus: !kop, f: A('pp-dup') }, '|',
    !viele && (own || ppCanUnlink(s)) && { l: 'Layout ändern …', f: () => ppGal(document.querySelector('[data-pv="pp-layout"]') || th, true) }, !viele && !own && ppCanUnlink(s) && { l: 'Nur diese Folie ändern', f: A('pp-unlink') }, !viele && !own && { l: 'Auf dem Blatt bearbeiten', f: A('pp-ab') }, !viele && { l: PP.raster ? 'Nach vorn' : 'Nach oben', kb: 'Alt ↑', aus: !z(-1), f: A('pp-up') }, !viele && { l: PP.raster ? 'Nach hinten' : 'Nach unten', kb: 'Alt ↓', aus: !z(1), f: A('pp-down') }, !PP.raster && { l: 'Alle Folien im Raster', f: () => ppRaster(true) }, { l: viele ? `${V.length} Folien ausgeben …` : 'Diese Folie ausgeben …', f: () => openFolienOut(true) }, '|', { l: alleE ? 'Löschen' : viele ? 'Entfernen' : 'Ausblenden', kb: 'Entf', f: A(own || viele ? 'pp-del' : 'pp-hide') }], e.clientX, e.clientY);
}
// Text oder Tabelle aus einem anderen Programm, ohne dass ein Textfeld offen ist: daraus wird eine neue Folie
function ppTextRein(e) {
  const cd = e.clipboardData; if (!cd || !ppFrei() || clipImage(cd)) return; const html = cd.getData('text/html') || '', txt = (cd.getData('text/plain') || '').trim(); if (!txt || txt.length > 6000) return; e.preventDefault(); e.stopImmediatePropagation();
  const g = /<table[\s>]/i.test(html) || /\t/.test(txt) ? tbGrid(cd) : null, n = newBlock('step'); Object.assign(n, { tpl: 'frei', pp: true }); const s = PP.S[PP.cur], p = s && ppPhOf(s); if (p && p !== '__mix') n.ph = p;
  if (g && Math.max(...g.G.map(r => r.length)) > 1) { let G = g.G; const c = Math.min(LAY_MAXC, Math.max(...G.map(r => r.length))), z = r => Array.from({ length: c }, (_, i) => tfStr(r[i])); const kopf = g.hd ? z(G[0]).map(bdStrip) : Array(c).fill(''); if (g.hd) G = G.slice(1); Object.assign(n, { fol: 'tab', title: 'Tabelle', tab: { cols: kopf, rows: G.slice(0, LAY_MAXR).map(z) } }); }
  else { const L = (html ? htmlToRaw(html, 'full') : rtEsc(deQuoteStr(txt))).split('\n').filter(x => x.trim()); if (!L.length) return; const kopf = L.length > 1 && plainText(L[0]).length < 70 && !/[.:;,]$/.test(plainText(L[0]).trim()) && !LIST_LINE.test(L[0]); Object.assign(n, { fol: 'text', title: 'Text', head: kopf ? bdStrip(L[0]) : '', text: L.slice(kopf ? 1 : 0).join('\n') }); }
  ppEinfuegen([{ b: n }]);
}
function ppWahlInit() {
  const ed = $('#editor');
  ed.addEventListener('click', e => { const th = ppOn() && e.target.closest('.pp-th'); if (!th) return; if (!(e.shiftKey || e.ctrlKey || e.metaKey)) { PP.anker = +th.dataset.i; return; } if (PZ.klick) return; e.preventDefault(); e.stopPropagation(); ppMehrWahl(+th.dataset.i, e.shiftKey); }, true);
  ed.addEventListener('keydown', ppStripTaste); ed.addEventListener('contextmenu', ppRechts); ed.addEventListener('mousedown', e => { if (e.shiftKey && ppOn() && e.target.closest('.pp-th')) e.preventDefault(); });
  ['copy', 'cut'].forEach(t => document.addEventListener(t, e => { if (!ppFrei() || !PP.S.length || BF && BF.i != null) return; const weg = PP.weg != null ? PP.weg : t === 'cut'; e.preventDefault(); e.stopImmediatePropagation(); PP.kopf = true; ppInKlemme(e.clipboardData, weg); }, true));
  document.addEventListener('paste', e => {
    const h = e.clipboardData && e.clipboardData.getData('text/html'), L = h && ppAus(h); if (!L) { ppTextRein(e); return; } if (!L || ppTippt() || !state.sheet || state.dlg || document.querySelector('.pr')) return; e.preventDefault(); e.stopImmediatePropagation();
    if (ppOn()) ppEinfuegen(L); else toast('Kopierte Folien kommen in die Präsentation.', 'Dort einfügen', () => { setArea('pres'); setTimeout(() => { if (!ppOn()) return; ppSlides(); PP.cur = Math.max(0, PP.S.length - 1); PP.mk = new Set(); ppEinfuegen(L); }, 60); });
  }, true);
  // Auch ohne Fokus auf einer Folie: alle auswählen, duplizieren, Auswahl aufheben
  document.addEventListener('keydown', e => { if (e.defaultPrevented || !ppFrei() || BF.i != null || e.target.closest && e.target.closest('.pp-th, #pp-side, .bar, #pp-gal, #pp-menu')) return; const k = e.key.toLowerCase(); if (k === 'escape' && ppAusw().length > 1 || (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (k === 'a' || k === 'd')) ppStripTaste(e, true); });
  // Strg+M: neue Folie wie in PowerPoint, mit demselben Layout wie die Folie davor
  document.addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 'm' || !ppOn() || state.dlg || document.querySelector('.pr')) return; e.preventDefault(); if (FE.e) feZu(true); const s = PP.S[PP.cur], f = ppOwn(s) ? stepFol(s.b) : 'text'; ppInsert(layNeu(f) ? f : 'frei'); });
}
