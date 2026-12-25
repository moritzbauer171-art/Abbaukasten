/* ===================== Direkt auf der Folie schreiben, Folien ziehen, Bilder ablegen =====================
   Doppelklick auf einen Text macht ihn auf der großen Folie bearbeitbar (wie auf dem Blatt). Solange geschrieben wird,
   ruht der Neuaufbau der Folie; das Vorschaubild links zieht mit. Folien vom Blatt schreiben in denselben Baustein. */
const FE = { F: [], f: null, e: null, dirty: false, spaeter: 0, tap: null, war: false, sheet: null };
const feHold = () => { if (!FE.e) return false; if (FE.e.isConnected && FE.sheet === state.sheet && ppOn()) return true; FE.e = FE.f = null; feBarWeg(); return false; };
const feAus = () => { if (FE.e) { FE.e = FE.f = null; feBarWeg(); } clearTimeout(FE.spaeter); FE.spaeter = 0; };
// Beschreibbare Stellen der Folie: n = Element, o + k = wo der Text steht
function feFelder(sl, s) {
  const F = [], P = state.sheet, m = P.meta, q = x => sl.querySelector(x), neu = (e, cls) => { const d = document.createElement('div'); d.className = cls + ' fe-geist'; e.appendChild(d); return d; };
  const add = (n, o, k, mode, ph, x) => { if (n && o) F.push({ n, o, k, mode, ph, ...x }); };
  if (s.k === 'title') { if (P.abs) { P.stunde = P.stunde || {}; add(q('.pr-h1'), P.stunde, 'title', 'line', 'Titel der Stunde'); } else { add(q('.pr-h1'), m, 'title', 'line', 'Titel'); add(q('.pr-sub') || neu(q('.pr-tbody'), 'pr-sub'), m, 'topic', 'line', 'Thema'); } }
  else if (s.k === 'tasks') sl.querySelectorAll('[data-fei]').forEach(n => { const x = s.items[+n.dataset.fei], b = x && ppAnyBlock(x.bid); if (b && b.items && b.items.includes(x.it) && !x.wx) add(n, x.it, 'text', 'full', 'Auftrag', { it: x.it, st: ppAnyBlock(s.bid) }); });
  else if (s.k === 'info') { add(s.b.kind === '-' && !tfStr(s.b.title).trim() ? null : q('.pr-ttl'), tfStr(s.b.title).trim() ? s.b : null, 'title', 'line', 'Titel'); add(q('.pr-info'), s.b, 'text', 'inline', 'Text'); }
  else if (s.k === 'quote') { add(q('.pr-q'), s.b, 'text', 'inline', 'Zitat'); add(q('.pr-auth') || neu(q('.pr-quote'), 'pr-auth'), s.b, 'author', 'line', 'Quelle'); }
  else if (s.k === 'image') { if (s.b.caption) add(q('.pr-ttl'), s.b, 'caption', 'line', 'Bildunterschrift'); }
  else if (s.k === 'mat') add(tfStr(s.b.title).trim() && s.of < 2 ? q('.pr-ttl') : null, s.b, 'title', 'line', 'Titel');
  else if (s.k === 'step') {
    const b = s.b;
    if (s.fol === 'titel') { add(q('.pr-zw-h'), b, 'head', 'line', stepHeadDef(b)); add(q('.pr-zw-t') || neu(q('.pr-zw'), 'pr-zw-t'), b, 'text', 'inline', 'Untertitel'); }
    else if (s.fol === 'zitat') { add(q('.pr-q'), b, 'quote', 'inline', 'Zitat schreiben'); add(q('.pr-auth') || neu(q('.pr-quote'), 'pr-auth'), b, 'author', 'line', 'Quelle'); }
    else if (s.fol === 'frage') { add(q('.pr-ttl'), b, 'head', 'line', stepHeadDef(b)); add(q('.pr-sq-q'), m, 'frage', 'inline', 'Stundenfrage schreiben'); add(q('.pr-sq-t') || neu(q('.pr-sq'), 'pr-task pr-sq-t'), b, 'text', 'full', 'Auftrag unter der Frage', { st: b }); }
    else if (s.fol === 'quiz') { add(q('.pr-ttl'), b, 'head', 'line', 'Quiz'); if (s.qx >= 0) { add(q('.qz-q'), b, `qz.${s.qx}.q`, 'line', 'Frage schreiben'); sl.querySelectorAll('.qz-o>li').forEach(li => { const j = QZ_L.indexOf(li.querySelector('b').textContent); if (j >= 0) add(li.querySelector('span'), b, `qz.${s.qx}.o.${j}`, 'line', 'Antwort'); }); } }
    else if (s.fol === 'bild' || s.fol === 'video') { if (b.cap || s.leer) add(q('.pr-ttl'), b, 'cap', 'line', s.fol === 'bild' ? 'Bildunterschrift' : 'Überschrift'); if (s.fol === 'video' && !b.audt) add(q('.pr-yt-auf'), b, 'text', 'inline', 'Beobachtungsauftrag'); }
    else { add(q('.pr-ttl'), b, 'head', 'line', stepHeadDef(b)); add(q('.pr-fit.pr-task'), b, 'text', 'full', 'Text schreiben', { st: b }); }
  }
  return F;
}
const feV = f => tfStr(ibGet(f.o, f.k));
function feMark(host) {
  const sl = host.querySelector('.pp-big>.pr-slide'), s = PP.S[PP.cur]; FE.F = []; if (!sl || !s) return; let gh = false;
  FE.F = feFelder(sl, s); FE.F.forEach((f, i) => { f.n.dataset.fe = i; f.n.classList.add('fe-f'); if (!feV(f).trim()) { if (f.n.classList.contains('fe-geist') || !f.n.textContent.trim() || f.k === 'frage') { f.n.textContent = ''; f.n.dataset.ph = f.ph; f.n.classList.add('fe-leer'); gh = true; } } });
  if (gh) feFit(sl, s);
}
function feFit(sl, s) { const f = sl.querySelector('.pr-fit'), body = sl.querySelector('.pr-body'); if (f && body && PR_MAX[s.k]) try { fitUp(f, body, PR_MAX[s.k]); } catch {} }
function feOpen(i, at) {
  const f0 = FE.F[i]; if (!f0) return false; if (FE.e) feZu(true); if (FE.spaeter) { clearTimeout(FE.spaeter); FE.spaeter = 0; clearTimeout(renderTimer); renderPreview(); }
  const f = FE.F.find(x => x.o === f0.o && x.k === f0.k); if (!f || !f.n.isConnected) return false;
  const v = feV(f), e = document.createElement('div'); e.className = `fe-ed rtx rtx-${f.mode}${v.trim() ? '' : ' is-empty'}`; e.setAttribute('contenteditable', 'true'); e.setAttribute('role', 'textbox'); e.setAttribute('spellcheck', 'true'); e.setAttribute('aria-label', f.ph + ' auf der Folie bearbeiten'); if (f.mode !== 'line') e.setAttribute('aria-multiline', 'true');
  e.dataset.rt = f.mode; e.dataset.ph = f.ph; { const L = fachLang(); if (L !== 'de') e.lang = L; } e.innerHTML = richHTML(v, f.mode);
  f.n.classList.remove('fe-leer', 'pr-ohne'); f.n.replaceChildren(e); f.n.classList.add('fe-an'); Object.assign(FE, { f, e, dirty: false, sheet: state.sheet });
  e.addEventListener('input', ev => { if (rtAuto(ev, e)) return; feInput(); });
  e.addEventListener('paste', ev => { if (clipImage(ev.clipboardData) && !(ev.clipboardData.getData('text/plain') || '').trim()) return; if (ED_PASTE) ED_PASTE(ev); });
  e.addEventListener('keydown', feKeys); e.addEventListener('focusout', () => { if (FE.e === e && document.hasFocus()) feZu(); });
  e.focus({ preventScroll: true }); const r = at && document.caretRangeFromPoint && document.caretRangeFromPoint(at.x, at.y), sel = getSelection();
  if (r && e.contains(r.startContainer)) { sel.removeAllRanges(); sel.addRange(r); } else rtCaretEnd(e);
  feFit(f.n.closest('.pr-slide'), PP.S[PP.cur]); feBar(); return true;
}
function feInput() {
  const { e, f } = FE; if (!e || FE.sheet !== state.sheet) return; const v = rtSerialize(e).raw; e.classList.toggle('is-empty', !v.trim()); setPath(f.o, f.k, v); FE.dirty = true; feFit(f.n.closest('.pr-slide'), PP.S[PP.cur]); feBar(); changed(false);
}
// Fertig. sofort: der Aufrufer macht gleich weiter; sonst wartet der Neuaufbau, bis ein laufender Klick angekommen ist
function feZu(sofort) {
  const { e, f } = FE; if (!e) return; const war = FE.dirty; FE.e = FE.f = null; FE.dirty = false; feBarWeg(); if (f.it && war && taskShort(f.it)) changed(false); if (hist.timer) histCommit();
  if (f.k === 'title' && f.o === state.sheet.meta && war) { try { crumbsRender(); } catch {} }
  const los = () => { FE.spaeter = 0; if (!ppOn()) return; if (!war) { clearTimeout(renderTimer); renderPreview(); return; } const o = f.o; ppSlides(); const j = PP.S.findIndex(x => ppBlockOf(x) === o || (x.items || []).some(y => y.it === o)); if (j >= 0 && ppBlockOf(PP.S[PP.cur]) !== ppBlockOf(PP.S[j])) PP.cur = j; ppRefresh(); };
  if (sofort) { clearTimeout(renderTimer); renderPreview(); if (war) FE.leiste = setTimeout(() => { if (!FE.e) renderEditor(); }, 400); return; }
  clearTimeout(FE.spaeter); if (IB.down) FE.spaeter = setTimeout(function w() { if (IB.down) FE.spaeter = setTimeout(w, 30); else los(); }, 60); else los();
}
function feKeys(ev) {
  const i = FE.F.indexOf(FE.f); if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); feZu(); return; }
  if (ev.key === 'Tab' || ev.key === 'Enter' && !ev.isComposing && (FE.f.mode === 'line' || ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); const n = FE.F[i + (ev.shiftKey ? -1 : 1)]; if (n && !(ev.ctrlKey || ev.metaKey)) feOpen(FE.F.indexOf(n)); else feZu(); }
}
/* ---------- Kleine Leiste über dem Text ---------- */
const feBarWeg = () => { const b = document.getElementById('fe-bar'); if (b) b.remove(); };
function feBar() {
  const { e, f } = FE; if (!e) return; let b = document.getElementById('fe-bar');
  if (!b) {
    const cs = getComputedStyle(e), fett = +cs.fontWeight >= 600, schraeg = cs.fontStyle === 'italic'; // Überschriften sind schon fett, Zitate schon kursiv
    b = document.createElement('div'); b.id = 'fe-bar'; b.setAttribute('role', 'toolbar'); b.setAttribute('aria-label', 'Text gestalten');
    b.innerHTML = `${fett ? '' : '<button type="button" data-fb="b" title="Fett (Strg+B)"><b>B</b></button>'}${schraeg ? '' : '<button type="button" data-fb="i" title="Kursiv (Strg+I)"><i>I</i></button>'}<button type="button" data-fb="u" title="Unterstrichen (Strg+U)"><u>U</u></button>${f.mode === 'full' ? '<button type="button" data-fb="ul" title="Liste" aria-label="Liste"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M8 5h9M8 10h9M8 15h9"/><path d="M3.5 5h.01M3.5 10h.01M3.5 15h.01" stroke-width="3"/></svg></button>' : ''}${f.st ? `<span></span><button type="button" class="fe-st" data-fb="st" aria-pressed="${!!f.st.stufig}" title="Beim Präsentieren kommt mit jedem „Weiter“ der nächste Teil">Schritt für Schritt</button>` : ''}<span></span><button type="button" data-fb="ok" title="Fertig (Esc)" aria-label="Fertig"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 10.5 4 4 8-9"/></svg></button>`;
    b.addEventListener('pointerdown', ev => ev.preventDefault()); b.addEventListener('mousedown', ev => ev.preventDefault());
    b.addEventListener('click', ev => { const x = ev.target.closest('[data-fb]'); if (!x || !FE.e) return; const k = x.dataset.fb; if (k === 'ok') { feZu(); return; } if (k === 'st') { const o = FE.f.st; if (o.stufig) delete o.stufig; else o.stufig = true; x.setAttribute('aria-pressed', String(!!o.stufig)); changed(false); ppPanelRender(true); return; } FE.e.focus({ preventScroll: true }); rtCmd(k); feInput(); });
    document.body.append(b);
  }
  const r = f.n.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, o = $('#preview').getBoundingClientRect(); let y = r.top - h - 9; if (y < o.top + 2) y = Math.min(r.bottom + 9, innerHeight - h - 8);
  b.style.left = Math.round(Math.max(o.left + 6, Math.min(r.left, innerWidth - w - 8))) + 'px'; b.style.top = Math.round(y) + 'px'; feStand();
}
function feStand() { const b = document.getElementById('fe-bar'); if (!b) return; Object.entries({ b: 'bold', i: 'italic', u: 'underline', ul: 'insertUnorderedList' }).forEach(([k, c]) => { const n = b.querySelector(`[data-fb="${k}"]`); if (n) { let on = false; try { on = document.queryCommandState(c); } catch {} n.setAttribute('aria-pressed', String(on)); } }); }
// Nach „Neue Folie“ gleich losschreiben
function feStart(k) {
  const los = q => { const i = FE.F.findIndex(q); if (i >= 0) feOpen(i); };
  if (k === 'frei' || k === 'zitat') los(f => f.k === 'text' || f.k === 'quote'); else if (k === 'kapitel') los(f => f.k === 'head'); else if (k === 'frage') los(f => f.k === (tfStr(state.sheet.meta.frage).trim() ? 'text' : 'frage')); else if (k === 'equiz') los(f => /\.q$/.test(f.k));
  else if (k === 'video') { const y = document.querySelector('#pp-side [data-k="yt"]'); if (y) y.focus(); }
}
/* ---------- Bilder auf die Folie ---------- */
const ppBilder = e => { const L = e.dataTransfer ? [...(e.dataTransfer.items || [])].filter(x => x.kind === 'file') : []; return L.length > 0 && L.every(x => /^image\//.test(x.type)); };
const ppBildArt = s => (!ppOwn(s) ? 'neu' : stepFol(s.b) === 'bild' ? 'ersetzen' : s.fol === 'text' || s.fol === 'frage' ? 'daneben' : 'neu');
async function ppBild(file, nach) {
  const s = PP.S[PP.cur], art = nach == null && s ? ppBildArt(s) : 'neu', rk = () => { histUndo(); ppRefresh(true); }; feAus(); if (hist.timer) histCommit();
  if (art === 'daneben') { const o = {}, b = s.b; await handleImage(file, o); if (!o.src) return; b.fimg = { src: o.src, w: o.w, h: o.h, ...(o.assetId ? { assetId: o.assetId } : {}) }; changed(true); ppRefresh(true); toast('Bild neben den Text gesetzt', 'Rückgängig', rk); return; }
  if (art === 'ersetzen') { await handleImage(file, s.b); ppRefresh(true); toast('Bild eingesetzt', 'Rückgängig', rk); return; }
  const nb = ppNeu('bild', nach); if (!nb) return; state.zwOpen = null; await handleImage(file, nb); ppSelectBlock(nb); ppRefresh(true); toast('Bild als neue Folie eingefügt', 'Rückgängig', rk);
}
function ppBildWahl() { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = () => { if (i.files && i.files[0]) ppBild(i.files[0]); }; i.click(); }
// Lücke zwischen den Vorschaubildern, die dem Zeiger am nächsten liegt
function ppLuecke(y, geht) { let best = null; document.querySelectorAll('#pp-strip .pp-row').forEach(r => { const i = +r.dataset.i, b = r.getBoundingClientRect(); [[i, b.top], [i + 1, b.bottom]].forEach(([g, py]) => { const d = Math.abs(y - py); if ((!best || d < best.d) && (!geht || geht(g))) best = { g, d, y: py }; }); }); return best; }
function ppStrich(L) {
  let n = document.getElementById('pp-strich'); if (!L) { if (n) n.remove(); return; } const st = document.getElementById('pp-strip'), th = st && st.querySelector('.pp-th'); if (!th) return;
  if (!n) { n = document.createElement('div'); n.id = 'pp-strich'; document.body.append(n); } const a = th.getBoundingClientRect(), oben = st.querySelector(`.pp-row[data-i="${L.g - 1}"]`), unten = st.querySelector(`.pp-row[data-i="${L.g}"]`), y = oben && unten ? (oben.getBoundingClientRect().bottom + unten.getBoundingClientRect().top) / 2 : oben ? oben.getBoundingClientRect().bottom + 6 : unten.getBoundingClientRect().top - 6;
  n.style.cssText = `left:${a.left - 4}px;width:${a.width + 8}px;top:${y - 2}px`;
}
/* ---------- Folien ziehen ---------- */
const PZ = { i: -1, on: false, id: null, x: 0, y: 0, t: 0, n: null, g: null, raf: 0, klick: false };
function pzStart(e) {
  const th = document.querySelector(`#pp-strip .pp-th[data-i="${PZ.i}"]`); if (!th) return; PZ.on = true; feAus(); const r = th.getBoundingClientRect(); PZ.dx = PZ.x - r.left; PZ.dy = PZ.y - r.top;
  const n = PZ.n = th.cloneNode(true); n.className = 'pp-th pp-zieh'; n.removeAttribute('data-act'); n.style.cssText = `--tw:${r.width}px;--k:${r.width / 1600}`; document.body.append(n); th.closest('.pp-row').classList.add('pp-weg'); document.body.classList.add('pp-zieht'); pzMove(e);
  const auto = () => { if (!PZ.on) return; const ed = $('#editor'), b = ed.getBoundingClientRect(), d = PZ.cy < b.top + 70 ? PZ.cy - b.top - 70 : PZ.cy > b.bottom - 60 ? PZ.cy - b.bottom + 60 : 0; if (d) { ed.scrollTop += Math.max(-16, Math.min(16, d / 4)); pzZiel(); } PZ.raf = requestAnimationFrame(auto); }; auto();
}
function pzZiel() { const s = PP.S[PZ.i]; PZ.g = ppLuecke(PZ.cy, g => { const z = ppZiel(s, g); return !!z; }); const z = PZ.g && ppZiel(s, PZ.g.g); ppStrich(z && !z.bleibt ? PZ.g : null); }
function pzMove(e) { PZ.cx = e.clientX; PZ.cy = e.clientY; if (PZ.n) PZ.n.style.transform = `translate(${PZ.cx - PZ.dx}px,${PZ.cy - PZ.dy}px) rotate(-1.6deg)`; pzZiel(); }
function pzEnde(weg) {
  clearTimeout(PZ.t); const on = PZ.on, i = PZ.i, g = PZ.g; PZ.on = false; PZ.i = -1; PZ.id = null; PZ.g = null; cancelAnimationFrame(PZ.raf); ppStrich(null); document.body.classList.remove('pp-zieht'); document.querySelectorAll('.pp-weg').forEach(n => n.classList.remove('pp-weg')); if (PZ.n) { PZ.n.remove(); PZ.n = null; }
  if (!on || weg) return; PZ.klick = true; setTimeout(() => { PZ.klick = false; }, 60); if (!g) return;
  const s = PP.S[i], z = ppZiel(s, g.g), frei = ppLuecke(PZ.cy); if (z && !z.bleibt) ppMoveTo(i, g.g); else if (!ppOwn(s) && frei && frei.g !== i && frei.g !== i + 1) ppMoveTo(i, frei.g); // sagt, warum es nicht geht
}
function feInit() {
  const pg = $('#pages'), ed = $('#editor');
  document.addEventListener('pointerdown', () => { FE.war = !!FE.e; }, true);
  document.addEventListener('selectionchange', () => { if (FE.e) feStand(); }); let gT = 0; window.addEventListener('resize', () => { if (FE.e) { feBar(); return; } if (!ppOn()) return; clearTimeout(gT); gT = setTimeout(() => { if (ppOn() && !FE.e) renderPreview(); }, 120); }); $('#preview-scroll').addEventListener('scroll', () => { if (FE.e) feBar(); });
  pg.addEventListener('click', e => {
    if (!ppOn() || FE.e && FE.e.contains(e.target)) return; const t = e.target; if (!t.closest('.pp-big')) return;
    if (t.closest('.pr-leer')) { if (t.closest('.pr-leer').dataset.leer === 'bild') ppBildWahl(); else feStart('video'); return; }
    const n = t.closest('[data-fe]'), p = FE.tap, tch = e.pointerType === 'touch' || e.pointerType === 'pen', dbl = p && (e.detail > 1 || e.timeStamp - p.t < 480) && Math.hypot(e.clientX - p.x, e.clientY - p.y) < (tch ? 26 : 10); FE.tap = { t: e.timeStamp, x: e.clientX, y: e.clientY };
    if (n && (FE.war || dbl)) { FE.tap = null; ibHintN(9); feOpen(+n.dataset.fe, { x: e.clientX, y: e.clientY }); return; }
    if (n) { const p2 = FE.tap; if (ibHintN() < 3) setTimeout(() => { if (FE.tap !== p2 || FE.e || !ppOn()) return; ibHintN(ibHintN() + 1); toast(tch ? 'Zum Schreiben doppelt auf den Text tippen.' : 'Zum Schreiben doppelt auf den Text klicken.'); }, 700); return; }
    if (dbl) { const s = PP.S[PP.cur]; if (!s || ppOwn(s)) return; if (s.k === 'tasks' && t.closest('.pr-top')) toast('Diese Überschrift setzt LehrWerk. Mit „Nur diese Folie ändern“ schreibst du sie selbst.', 'Nur diese Folie ändern', () => ppUnlinkDo(s)); else if (['mat', 'table', 'tafel', 'phr', 'match', 'chat'].includes(s.k)) toast('Diesen Baustein bearbeitest du auf dem Blatt.', 'Zum Blatt', () => ppAct('pp-ab', { dataset: {} })); }
  });
  // Schritt für Schritt in der Seitenleiste
  document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.ppst) return; const b = ppBlockOf(PP.S[PP.cur]); if (!b) return; if (t.checked) b.stufig = true; else delete b.stufig; changed(true); ppPanelRender(true); });
  // Folien ziehen: Maus sofort, Finger nach kurzem Halten (sonst wird gescrollt)
  ed.addEventListener('pointerdown', e => { const th = ppOn() && !e.button && e.target.closest('.pp-th'); if (!th || PZ.on) return; Object.assign(PZ, { i: +th.dataset.i, id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY }); clearTimeout(PZ.t); if (e.pointerType !== 'mouse') PZ.t = setTimeout(() => { if (PZ.i >= 0) pzStart(e); }, 380); });
  document.addEventListener('pointermove', e => { if (PZ.i < 0 || e.pointerId !== PZ.id) return; if (PZ.on) { pzMove(e); return; } const d = Math.hypot(e.clientX - PZ.x, e.clientY - PZ.y); if (e.pointerType === 'mouse') { if (d > 6) pzStart(e); } else if (d > 10) { clearTimeout(PZ.t); PZ.i = -1; } });
  document.addEventListener('touchmove', e => { if (PZ.on) e.preventDefault(); }, { passive: false });
  document.addEventListener('pointerup', e => { if (e.pointerId === PZ.id) pzEnde(); }); document.addEventListener('pointercancel', e => { if (e.pointerId === PZ.id) pzEnde(true); });
  document.addEventListener('keydown', e => { if (PZ.on && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pzEnde(true); } }, true);
  document.addEventListener('click', e => { if (PZ.klick) { PZ.klick = false; e.preventDefault(); e.stopPropagation(); } }, true); ed.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('.pp-th')) e.preventDefault(); });
  // Tasten auf einer Folie links: Entf, Alt+Pfeil verschiebt, Strg+D dupliziert
  ed.addEventListener('keydown', e => { if (!ppOn() || !e.target.closest('.pp-th')) return; const s = PP.S[PP.cur]; if (!s) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); ppAct(ppOwn(s) ? 'pp-del' : 'pp-hide', {}); } else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); e.stopImmediatePropagation(); ppMove(e.key === 'ArrowUp' ? -1 : 1); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); ppAct('pp-dup', {}); } else if (e.key === 'Enter' && !e.shiftKey && FE.F.length) { e.preventDefault(); feOpen(Math.max(0, FE.F.findIndex(f => f.k !== 'head'))); } });
  ed.addEventListener('contextmenu', e => { const th = ppOn() && e.target.closest('.pp-th'); if (!th) return; e.preventDefault(); if (PZ.on || PZ.i >= 0 && e.pointerType === 'touch') return; if (+th.dataset.i !== PP.cur) ppSelect(+th.dataset.i); const s = PP.S[PP.cur], own = ppOwn(s), A = k => () => ppAct(k, { dataset: {} }), z = d => { let g = PP.cur + (d < 0 ? -1 : 2); return g >= 0 && g <= PP.S.length && (own || (x => x && !x.bleibt)(ppZiel(s, g))); };
    ppMenu([{ l: 'Ab hier präsentieren', kb: '⇧ F5', f: () => openPres(PP.cur) }, '|', { l: 'Duplizieren', kb: 'Strg D', aus: !own && !ppCanUnlink(s), f: A('pp-dup') }, !own && ppCanUnlink(s) && { l: 'Nur diese Folie ändern', f: A('pp-unlink') }, !own && { l: 'Auf dem Blatt bearbeiten', f: A('pp-ab') }, { l: 'Nach oben', kb: 'Alt ↑', aus: !z(-1), f: A('pp-up') }, { l: 'Nach unten', kb: 'Alt ↓', aus: !z(1), f: A('pp-down') }, '|', { l: own ? 'Löschen' : 'Ausblenden', kb: 'Entf', f: A(own ? 'pp-del' : 'pp-hide') }], e.clientX, e.clientY); });
  // Bilder aus dem Dateimanager: auf die große Folie oder zwischen zwei Folien
  const ziel = e => { const st = e.target.closest && e.target.closest('#editor') && document.querySelector('#pp-strip .pp-row') ? ppLuecke(e.clientY) : null; return st || null; };
  const schild = t => { let n = document.getElementById('pp-ablage'); if (!t) { if (n) n.remove(); return; } const b = document.querySelector('.pp-big'); if (!b) return; if (!n) { n = document.createElement('div'); n.id = 'pp-ablage'; b.append(n); } n.textContent = t; };
  let tief = 0; const weg = () => { tief = 0; schild(''); ppStrich(null); }, an = e => ppOn() && !state.dlg && !document.querySelector('.pr') && ppBilder(e);
  document.addEventListener('dragenter', e => { if (an(e)) { tief++; e.preventDefault(); } });
  document.addEventListener('dragover', e => { if (!an(e)) return; e.preventDefault(); try { e.dataTransfer.dropEffect = 'copy'; } catch {} const L = ziel(e); ppStrich(L); schild(L ? '' : { neu: 'Bild als neue Folie dahinter', ersetzen: 'Bild auf diese Folie', daneben: 'Bild neben den Text' }[ppBildArt(PP.S[PP.cur])]); });
  document.addEventListener('dragleave', e => { if (!ppOn() || !tief) return; if (--tief <= 0 || !e.relatedTarget) weg(); });
  document.addEventListener('drop', e => { if (!ppOn() || !e.dataTransfer || !tief) return; const L = [...e.dataTransfer.files].filter(f => /^image\//.test(f.type)), g = ziel(e); weg(); if (!L.length) return; e.preventDefault(); (async () => { let n = g ? g.g - 1 : null; for (const f of L) { await ppBild(f, n == null ? null : Math.max(0, n)); n = PP.cur; } })(); });
}
