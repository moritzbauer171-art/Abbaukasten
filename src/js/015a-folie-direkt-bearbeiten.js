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
    else if (layNeu(s.fol)) {
      add(q('.pr-ttl'), b, 'head', 'line', 'Überschrift'); const sp = sl.querySelectorAll('.pr-sp'), kp = sl.querySelectorAll('.pr-vh');
      if (sp.length) { if (kp.length) add(kp[0], b, 'sa', 'line', 'Kopf links'); add(sp[0], b, 'text', 'full', 'Text schreiben', { st: b }); if (kp[1]) add(kp[1], b, 'sb', 'line', 'Kopf rechts'); add(sp[1], b, 'text2', 'full', 'Text schreiben', { st: b }); }
      if (s.fol === 'tb' || s.fol === 'gb') add(q('.pr-fit.pr-task'), b, 'text', 'full', 'Text schreiben', { st: b });
      if (s.fol === 'bilder') sl.querySelectorAll('.pr-bx[data-bi]:not(.pr-leer)').forEach(n => { const i = +n.dataset.bi; add(n.querySelector('.pr-bc') || (BF.cap === i ? neu(n, 'pr-bc') : null), b, `bilder.${i}.cap`, 'line', 'Unterschrift'); });
      if (s.fol === 'tab') sl.querySelectorAll('[data-tz]').forEach(n => add(n, b, 'tab.' + n.dataset.tz, 'inline', n.nodeName === 'TH' ? 'Kopf' : '', { st: b, tz: n.dataset.tz }));
    }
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
  if (gh) feFit(sl, s); bfNeu(host); ptGriffe(host);
}
function feFit(sl, s) { try { prFit(sl, s); } catch {} }
function feOpen(i, at) {
  const f0 = FE.F[i]; if (!f0) return false; bfWeg(); if (FE.e) feZu(true); if (FE.spaeter) { clearTimeout(FE.spaeter); FE.spaeter = 0; clearTimeout(renderTimer); renderPreview(); }
  const f = FE.F.find(x => x.o === f0.o && x.k === f0.k); if (!f || !f.n.isConnected) return false;
  const v = feV(f), e = document.createElement('div'); e.className = `fe-ed rtx rtx-${f.mode}${v.trim() ? '' : ' is-empty'}`; e.setAttribute('contenteditable', 'true'); e.setAttribute('role', 'textbox'); e.setAttribute('spellcheck', 'true'); e.setAttribute('aria-label', f.ph + ' auf der Folie bearbeiten'); if (f.mode !== 'line') e.setAttribute('aria-multiline', 'true');
  e.dataset.rt = f.mode; e.dataset.ph = f.ph; { const L = fachLang(); if (L !== 'de') e.lang = L; } e.innerHTML = richHTML(v, f.mode);
  f.n.classList.remove('fe-leer', 'pr-ohne'); f.n.replaceChildren(e); f.n.classList.add('fe-an'); Object.assign(FE, { f, e, dirty: false, sheet: state.sheet });
  e.addEventListener('input', ev => { if (rtAuto(ev, e)) return; feInput(); });
  e.addEventListener('paste', ev => { if (f.tz && ptPaste(ev, f)) return; if (clipImage(ev.clipboardData) && !(ev.clipboardData.getData('text/plain') || '').trim()) return; if (ED_PASTE) ED_PASTE(ev); });
  e.addEventListener('keydown', feKeys); e.addEventListener('focusout', () => { if (FE.e === e && document.hasFocus()) feZu(); });
  e.focus({ preventScroll: true }); const r = at && document.caretRangeFromPoint && document.caretRangeFromPoint(at.x, at.y), sel = getSelection();
  if (r && e.contains(r.startContainer)) { sel.removeAllRanges(); sel.addRange(r); } else rtCaretEnd(e);
  feFit(f.n.closest('.pr-slide'), PP.S[PP.cur]); feBar(); ptGriffe(); return true;
}
function feInput() {
  const { e, f } = FE; if (!e || FE.sheet !== state.sheet) return; const v = rtSerialize(e).raw; e.classList.toggle('is-empty', !v.trim()); setPath(f.o, f.k, v); FE.dirty = true; feFit(f.n.closest('.pr-slide'), PP.S[PP.cur]); feBar(); ptGriffe(); changed(false);
}
// Fertig. sofort: der Aufrufer macht gleich weiter; sonst wartet der Neuaufbau, bis ein laufender Klick angekommen ist
function feZu(sofort) {
  const { e, f } = FE; if (!e) return; const war = FE.dirty; FE.e = FE.f = null; FE.dirty = false; feBarWeg(); BF.cap = null; if (f.it && war && taskShort(f.it)) changed(false); if (hist.timer) histCommit();
  if (f.k === 'title' && f.o === state.sheet.meta && war) { try { crumbsRender(); } catch {} }
  const los = () => { FE.spaeter = 0; if (!ppOn()) return; if (!war) { clearTimeout(renderTimer); renderPreview(); return; } const o = f.o; ppSlides(); const j = PP.S.findIndex(x => ppBlockOf(x) === o || (x.items || []).some(y => y.it === o)); if (j >= 0 && ppBlockOf(PP.S[PP.cur]) !== ppBlockOf(PP.S[j])) PP.cur = j; ppRefresh(); };
  if (sofort) { clearTimeout(renderTimer); renderPreview(); if (war) FE.leiste = setTimeout(() => { if (!FE.e) renderEditor(); }, 400); return; }
  clearTimeout(FE.spaeter); if (IB.down) FE.spaeter = setTimeout(function w() { if (IB.down) FE.spaeter = setTimeout(w, 30); else los(); }, 60); else los();
}
function feKeys(ev) {
  const i = FE.F.indexOf(FE.f); if (FE.f.tz && ptTaste(ev)) return; if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); feZu(); return; }
  if (ev.key === 'Tab' || ev.key === 'Enter' && !ev.isComposing && (FE.f.mode === 'line' || ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); const n = FE.F[i + (ev.shiftKey ? -1 : 1)]; if (n && !(ev.ctrlKey || ev.metaKey)) feOpen(FE.F.indexOf(n)); else feZu(); }
}
/* ---------- Kleine Leiste über dem Text ---------- */
const feBarWeg = () => { const b = document.getElementById('fe-bar'); if (b) b.remove(); };
const FE_IC = (d, w = 1.8) => `<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const FE_AL = { l: '<path d="M3 5h14M3 9h9M3 13h14M3 17h7"/>', c: '<path d="M3 5h14M5.5 9h9M3 13h14M6.5 17h7"/>', r: '<path d="M3 5h14M8 9h9M3 13h14M10 17h7"/>' }, FE_AN = { l: 'Linksbündig', c: 'Zentriert', r: 'Rechtsbündig' };
const FE_PT = [10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 44, 48, 54, 60, 66, 72, 80, 88, 96];
// Farbe und Größe gibt es für alles, was nur auf der Folie steht, und für Aufträge, Infokästen und Zitate vom Blatt (dort ohne Wirkung)
const feFarbig = f => { const s = PP.S[PP.cur]; return ppOwn(s) ? f.o === s.b : f.k === 'text' && f.o !== state.sheet.meta; };
// Ausrichtung: je Textfeld, in Tabellen je Spalte
const feAlK = f => { const s = PP.S[PP.cur]; if (!ppOwn(s) || f.o !== s.b) return ''; if (f.tz) return 'tab' + f.tz.split('.').pop(); return ['text', 'text2', 'quote', 'sa', 'sb'].includes(f.k) || f.k === 'head' && s.fol === 'titel' ? f.k : ''; };
const feAlIst = f => { const a = getComputedStyle(f.n).textAlign; return a === 'center' ? 'c' : a === 'right' || a === 'end' ? 'r' : 'l'; };
const feFpxB = () => { const s = PP.S[PP.cur], f = FE.f; return !f || !f.n.closest('.pr-fit') ? null : s.k === 'tasks' ? ppAnyBlock(s.bid) : ppOwn(s) ? s.b : null; };
const fePx = n => parseFloat(getComputedStyle(n || FE.e).fontSize) || 40, fePt = px => Math.round(px * .6);
function feBar() {
  const { e, f } = FE; if (!e) return; let b = document.getElementById('fe-bar');
  if (!b) {
    const cs = getComputedStyle(e), fett = +cs.fontWeight >= 600, schraeg = cs.fontStyle === 'italic', farbig = feFarbig(f), al = feAlK(f); // Überschriften sind schon fett, Zitate schon kursiv
    const T = (k, t, h, x = '') => `<button type="button" data-fb="${k}" title="${t}" aria-label="${t}"${x}>${h}</button>`, G = L => { const h = L.filter(Boolean).join(''); return h ? `<div>${h}</div>` : ''; };
    b = document.createElement('div'); b.id = 'fe-bar'; b.setAttribute('role', 'toolbar'); b.setAttribute('aria-label', 'Text gestalten');
    b.innerHTML = [G(farbig ? [T('z-', 'Kleiner', '<i class="fe-A kl">A</i>'), T('zz', 'Schriftgröße in Punkt', '<b class="fe-pt">–</b>', ' aria-haspopup="true"'), T('z+', 'Größer', '<i class="fe-A">A</i>')] : []),
      G([fett ? '' : T('b', 'Fett (Strg+B)', '<b>B</b>'), schraeg ? '' : T('i', 'Kursiv (Strg+I)', '<i>I</i>'), T('u', 'Unterstrichen (Strg+U)', '<u>U</u>')]),
      G(farbig ? [T('c', 'Schriftfarbe', '<b class="fe-fa">A</b>', ' aria-haspopup="true"'), T('m', 'Textmarker', '<b class="fe-ma">ab</b>', ' aria-haspopup="true"')] : []),
      G([...(f.mode === 'full' ? [T('ul', 'Liste', FE_IC('<path d="M8 5h9M8 10h9M8 15h9"/><path d="M3.5 5h.01M3.5 10h.01M3.5 15h.01" stroke-width="3"/>')), T('ol', 'Nummerierte Liste', FE_IC('<path d="M9 5h8M9 10h8M9 15h8"/><path d="M3 3.6 4.4 3v4M3 12.2c1.6-1.4 2.6.4 0 3.4h2.4" stroke-width="1.4"/>'))] : []), al ? T('al', 'Ausrichtung', FE_IC(FE_AL[feAlIst(f)]), ' aria-haspopup="true"') : '', f.tz ? T('tz', 'Zeilen und Spalten', FE_IC('<rect x="3" y="4" width="14" height="12" rx="1.5"/><path d="M3 8h14M3 12h14M10 4v12"/>'), ' aria-haspopup="true"') : '']),
      G(f.st && !f.tz ? [`<button type="button" class="fe-st" data-fb="st" aria-pressed="${!!f.st.stufig}" title="Beim Präsentieren kommt mit jedem „Weiter“ der nächste Teil">Schritt für Schritt</button>`] : []), G([T('ok', 'Fertig (Esc)', FE_IC('<path d="m4 10.5 4 4 8-9"/>', 2.4))])].filter(Boolean).join('<span></span>');
    b.addEventListener('pointerdown', ev => ev.preventDefault()); b.addEventListener('mousedown', ev => ev.preventDefault()); b.addEventListener('click', feBarKlick); document.body.append(b);
  }
  const r = f.n.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, o = $('#preview').getBoundingClientRect(); let y = r.top - h - 9; if (y < o.top + 2) y = Math.min(r.bottom + 9, innerHeight - h - 8);
  b.style.left = Math.round(Math.max(o.left + 6, Math.min(r.left, $('#preview-scroll').getBoundingClientRect().right - w - 6))) + 'px'; b.style.top = Math.round(y) + 'px'; feStand();
}
// Kleine Auswahl unter einem Knopf der Leiste (Farben, Größen, Ausrichtung)
function fePal(a, k, html) {
  const b = document.getElementById('fe-bar'), da = b.querySelector('.fe-pal'), war = da && da.dataset.k === k; if (da) da.remove(); b.querySelectorAll('[aria-expanded]').forEach(x => x.removeAttribute('aria-expanded')); if (war) return;
  const p = document.createElement('div'); p.className = 'fe-pal'; p.dataset.k = k; p.innerHTML = html; b.append(p); a.setAttribute('aria-expanded', 'true'); const br = b.getBoundingClientRect(), r = a.getBoundingClientRect(); p.style.left = Math.max(8 - br.left, Math.min(r.left - br.left, innerWidth - 8 - br.left - p.offsetWidth)) + 'px'; if (br.bottom + p.offsetHeight + 8 > innerHeight) { p.style.top = 'auto'; p.style.bottom = 'calc(100% + 6px)'; }
}
const fePalZu = () => { const b = document.getElementById('fe-bar'), p = b && b.querySelector('.fe-pal'); if (p) { p.remove(); b.querySelectorAll('[aria-expanded]').forEach(x => x.removeAttribute('aria-expanded')); } };
// Ohne Markierung gilt eine Farbe für das Wort an der Schreibmarke
function feWort() { const s = getSelection(); if (!s.rangeCount || !s.isCollapsed) return null; const n = s.anchorNode, o = s.anchorOffset; if (n && n.nodeType === 3) { const t = n.nodeValue, W = /[\p{L}\p{N}’'-]/u; let a = o, b = o; while (a > 0 && W.test(t[a - 1])) a--; while (b < t.length && W.test(t[b])) b++; if (a < b) { const r = document.createRange(); r.setStart(n, a); r.setEnd(n, b); s.removeAllRanges(); s.addRange(r); return () => { s.collapseToEnd(); }; } } return null; }
const feCmd = (c, v) => { try { document.execCommand('styleWithCSS', false, false); document.execCommand(c, false, v); } catch {} };
const feAlles = () => { const s = getSelection(), e = FE.e; if (!s.rangeCount || s.isCollapsed) return true; const t = x => x.replace(/[\s\u200b]/g, ''); return t(s.toString()).length >= t(e.textContent).length; };
function feStufe() { let n = getSelection().anchorNode; for (; n && n !== FE.e; n = n.parentNode) if (n.nodeName === 'FONT' && n.getAttribute('size')) return +n.getAttribute('size'); return 3; }
// Größe: Für den ganzen Text zählt die Folie (sie passt sich sonst selbst an), für eine Markierung nur das markierte Stück
function feGroesse(d, pt) {
  const { e, f } = FE, b = feFpxB(), sl = f.n.closest('.pr-slide'), s = PP.S[PP.cur], fit = f.n.closest('.pr-fit');
  if (b && feAlles()) {
    if (!d && !pt) { delete b.fpx; feFit(sl, s); } else {
      const ist = fePt(fePx()), z = pt || (d > 0 ? FE_PT.find(x => x > ist) : [...FE_PT].reverse().find(x => x < ist)); if (!z) return; const q = fePx() / fePx(fit), alt = b.fpx; b.fpx = Math.max(12, Math.min(200, Math.round(z / .6 / q))); feFit(sl, s);
      if (fePt(fePx()) < z - 1) { if (d > 0) { if (alt == null) delete b.fpx; else b.fpx = alt; feFit(sl, s); } toast('Größer passt der Text nicht auf die Folie. Kürze ihn oder verteile ihn auf zwei Folien.'); }
    }
  } else {
    const s0 = getSelection(), zu = s0.isCollapsed; if (zu) { s0.selectAllChildren(e); } const st = feStufe(), z = !d ? (pt ? st : 3) : Math.max(1, Math.min(7, st + d)); feCmd('fontSize', String(z)); if (zu) getSelection().collapseToEnd();
  }
  FE.dirty = true; feInput();
}
function feBarKlick(ev) {
  const x = ev.target.closest('[data-fb],[data-fp]'); if (!x || !FE.e) return; const { e, f } = FE, k = x.dataset.fb, p = x.dataset.fp; e.focus({ preventScroll: true });
  if (p) {
    const v = x.dataset.v; fePalZu(); if (p === 'c') { const z = feWort(); feCmd('foreColor', v ? TC[v][1] : TC_WEG); if (z) z(); feInput(); } else if (p === 'm') { const z = feWort(); feCmd('hiliteColor', v === 'x' ? 'transparent' : v ? TM[v][1] : ED_MARK); if (z) z(); feInput(); }
    else if (p === 'z') feGroesse(0, +v || 0); else if (p === 'al' || p === 'va') { const b = f.o; if (p === 'va') { if (v === 'o') b.va = 'o'; else delete b.va; const bd = f.n.closest('.pr-body'); if (bd) bd.classList.toggle('va-o', v === 'o'); } else { const K = feAlK(f); b.al = { ...(b.al || {}), [K]: v }; const N = f.tz ? [...f.n.closest('table').rows].map(r => r.cells[+f.tz.split('.').pop()]) : [f.n]; N.forEach(n => { n.classList.remove('al-l', 'al-c', 'al-r'); n.classList.add('al-' + v); }); x.closest('#fe-bar'); const kn = document.querySelector('#fe-bar [data-fb="al"]'); if (kn) kn.innerHTML = FE_IC(FE_AL[v]); } FE.dirty = true; changed(false); feBar(); }
    else if (p === 'tz') ptTu(v); return;
  }
  if (k === 'c') { fePal(x, k, `<div class="fe-fb">${Object.entries(TC).map(([v, [n, h]]) => `<button type="button" data-fp="c" data-v="${v}" title="${n}" aria-label="${n}" style="--f:${h}"></button>`).join('')}</div><button type="button" class="fe-pz" data-fp="c" data-v="">Farbe wie vorgesehen</button>`); return; }
  if (k === 'm') { fePal(x, k, `<div class="fe-fb">${Object.entries(TM).map(([v, [n, h]]) => `<button type="button" data-fp="m" data-v="${v}" title="${n}" aria-label="${n}" style="--f:${h}"></button>`).join('')}</div><button type="button" class="fe-pz" data-fp="m" data-v="x">Marker entfernen</button>`); return; }
  if (k === 'zz') { const ganz = feFpxB() && feAlles(); fePal(x, k, ganz ? `<button type="button" class="fe-pz" data-fp="z" data-v="0">Automatisch</button><div class="fe-pl">${[14, 18, 20, 24, 28, 32, 36, 44, 54, 66].map(v => `<button type="button" data-fp="z" data-v="${v}">${v}</button>`).join('')}</div><small>Automatisch heißt: so groß, wie es passt.</small>` : '<button type="button" class="fe-pz" data-fp="z" data-v="0">Normale Größe</button>'); return; }
  if (k === 'al') { const a = feAlIst(f), mv = !f.tz && f.n.closest('.pr-fit') && f.k !== 'quote', o = f.o.va === 'o'; fePal(x, k, `<div class="fe-pl">${Object.keys(FE_AL).map(v => `<button type="button" data-fp="al" data-v="${v}" title="${FE_AN[v]}" aria-label="${FE_AN[v]}" aria-pressed="${a === v}">${FE_IC(FE_AL[v])}</button>`).join('')}</div>${mv || f.tz ? `<div class="fe-pl"><button type="button" data-fp="va" data-v="o" aria-pressed="${o}">oben</button><button type="button" data-fp="va" data-v="m" aria-pressed="${!o}">mittig</button></div>` : ''}`); return; }
  if (k === 'tz') { fePal(x, k, ptMenu(f)); return; } fePalZu();
  if (k === 'ok') { feZu(); return; } if (k === 'z+' || k === 'z-') { feGroesse(k === 'z+' ? 1 : -1); return; }
  if (k === 'st') { const o = f.st; if (o.stufig) delete o.stufig; else o.stufig = true; x.setAttribute('aria-pressed', String(!!o.stufig)); FE.dirty = true; changed(false); ppPanelRender(true); return; } rtCmd(k); feInput();
}
function feStand() {
  const b = document.getElementById('fe-bar'); if (!b || !FE.e) return; Object.entries({ b: 'bold', i: 'italic', u: 'underline', ul: 'insertUnorderedList', ol: 'insertOrderedList' }).forEach(([k, c]) => { const n = b.querySelector(`[data-fb="${k}"]`); if (n) { let on = false; try { on = document.queryCommandState(c); } catch {} n.setAttribute('aria-pressed', String(on)); } });
  const z = b.querySelector('.fe-pt'); if (z) { const s = getSelection(), n = s.anchorNode && FE.e.contains(s.anchorNode) && !(feFpxB() && feAlles()) ? (s.anchorNode.nodeType === 3 ? s.anchorNode.parentElement : s.anchorNode) : FE.e; z.textContent = fePt(fePx(n)); }
  const fa = b.querySelector('.fe-fa'); if (fa) { let v = null; try { v = tcKey(document.queryCommandValue('foreColor')); } catch {} fa.style.setProperty('--f', v && TC[v] ? TC[v][1] : '#fff'); }
}
// Nach „Neue Folie“ gleich losschreiben
function feStart(k) {
  const los = q => { const i = FE.F.findIndex(q); if (i >= 0) feOpen(i); };
  if (k === 'frei' || k === 'zitat') los(f => f.k === 'text' || f.k === 'quote'); else if (layNeu(k)) { if (k !== 'bilder') los(f => f.k === 'head'); } else if (k === 'kapitel') los(f => f.k === 'head'); else if (k === 'frage') los(f => f.k === (tfStr(state.sheet.meta.frage).trim() ? 'text' : 'frage')); else if (k === 'equiz') los(f => /\.q$/.test(f.k));
  else if (k === 'video') { const y = document.querySelector('#pp-side [data-k="yt"]'); if (y) y.focus(); }
}
/* ---------- Bilder auf die Folie ---------- */
const ppBilder = e => { const L = e.dataTransfer ? [...(e.dataTransfer.items || [])].filter(x => x.kind === 'file') : []; return L.length > 0 && L.every(x => /^image\//.test(x.type)); };
// Was mit abgelegten oder eingefügten Bildern geschieht (n = wie viele)
const PP_BART = { neu: 'Bild als neue Folie dahinter', platz: 'Bild auf diese Folie', dazu: 'Bild dazustellen', daneben: 'Bild neben den Text', viele: 'Bilder als neue Folie dahinter' };
function ppBildArt(s, n = 1) {
  if (!ppOwn(s)) return n > 1 ? 'viele' : 'neu'; const f = stepFol(s.b), b = s.b, leer = !tfStr(b.text).trim() && !tfStr(b.text2).trim() && !tfStr(b.sa).trim() && !tfStr(b.sb).trim();
  if (f === 'bilder') return 'dazu'; if (f === 'bild') return b.src || n > 1 ? 'dazu' : 'platz'; if (f === 'tb' || f === 'gb') return n > 1 ? 'viele' : 'platz'; if (n > 1) return f === 'text' && leer ? 'dazu' : 'viele';
  if (f === 'text' || f === 'frage') return 'daneben'; if ((f === 'zwei' || f === 'vgl') && (!tfStr(b.text).trim() || !tfStr(b.text2).trim())) return 'daneben'; return 'neu';
}
async function ppBild(files, nach) {
  const F = Array.isArray(files) ? files : [files], s = PP.S[PP.cur], art = nach == null && s ? ppBildArt(s, F.length) : 'neu', rk = () => { histUndo(); ppRefresh(true); }; feAus(); if (hist.timer) histCommit();
  if (art === 'daneben') { const b = s.b, f = stepFol(b); if (f === 'frage') { const o = {}; await handleImage(F[0], o); if (!o.src) return; b.fimg = { src: o.src, w: o.w, h: o.h, ...(o.assetId ? { assetId: o.assetId } : {}) }; changed(true); } else { if (f === 'text') { if (b.fimg && b.fimg.src) b.fol = 'tb'; else layWechsel(b, 'tb'); } else layWechsel(b, 'tb'); await layBildRein(b, F); } ppRefresh(true); toast('Bild neben den Text gesetzt', 'Rückgängig', rk); return; }
  if (art === 'platz') { const b = s.b; if (stepFol(b) === 'bild') await handleImage(F[0], b); else await layBildRein(b, F); ppRefresh(true); toast('Bild eingesetzt', 'Rückgängig', rk); return; }
  if (art === 'dazu') { const b = s.b, n = layBl(b).length; if (stepFol(b) !== 'bilder') layWechsel(b, 'bilder'); await layBildRein(b, F); ppRefresh(true); toast(layBl(b).length - n > 1 ? 'Bilder dazugestellt' : 'Bild dazugestellt', 'Rückgängig', rk); return; }
  const nb = ppNeu(F.length > 1 ? 'bilder' : 'bild', nach); if (!nb) return; state.zwOpen = null; if (F.length > 1) await layBildRein(nb, F); else await handleImage(F[0], nb); ppSelectBlock(nb); ppRefresh(true); toast(F.length > 1 ? 'Bilder als neue Folie eingefügt' : 'Bild als neue Folie eingefügt', 'Rückgängig', rk);
}
// Bild auswählen; platz: Bild an dieser Stelle ersetzen
function ppBildWahl(platz) { const s = PP.S[PP.cur], i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = platz == null && (!ppOwn(s) || ['bilder', 'bild'].includes(stepFol(s.b))); i.onchange = () => { const F = [...(i.files || [])]; if (!F.length) return; if (platz != null) bfErsetzen(platz, F[0]); else ppBild(F); }; i.click(); }
// Lücke zwischen den Vorschaubildern, die dem Zeiger am nächsten liegt (im Raster links oder rechts neben einer Folie)
function ppLuecke(y, geht, x) {
  let best = null; const ra = x != null && PP.raster; document.querySelectorAll(`${ra ? '#pp-raster' : '#pp-strip'} .pp-row`).forEach(r => { const i = +r.dataset.i, b = (ra ? r.querySelector('.pp-th') : r).getBoundingClientRect(), cy = (b.top + b.bottom) / 2;
    (ra ? [[i, b.left], [i + 1, b.right]] : [[i, b.top], [i + 1, b.bottom]]).forEach(([g, p]) => { const d = ra ? Math.max(0, Math.abs(y - cy) - b.height / 2) * 3 + Math.abs(x - p) : Math.abs(y - p); if ((!best || d < best.d) && (!geht || geht(g))) best = ra ? { g, d, x: g === i ? p - 8 : p + 8, y: b.top, h: b.height } : { g, d, y: p }; }); }); return best;
}
function ppStrich(L) {
  let n = document.getElementById('pp-strich'); if (!L) { if (n) n.remove(); return; } if (!n) { n = document.createElement('div'); n.id = 'pp-strich'; document.body.append(n); }
  if (L.h) { n.className = 'hoch'; n.style.cssText = `left:${L.x - 2}px;width:4px;top:${L.y}px;height:${L.h}px`; return; } n.className = ''; const st = document.getElementById('pp-strip'), th = st && st.querySelector('.pp-th'); if (!th) return;
  const a = th.getBoundingClientRect(), oben = st.querySelector(`.pp-row[data-i="${L.g - 1}"]`), unten = st.querySelector(`.pp-row[data-i="${L.g}"]`), y = oben && unten ? (oben.getBoundingClientRect().bottom + unten.getBoundingClientRect().top) / 2 : oben ? oben.getBoundingClientRect().bottom + 6 : unten.getBoundingClientRect().top - 6;
  n.style.cssText = `left:${a.left - 4}px;width:${a.width + 8}px;top:${y - 2}px`;
}
/* ---------- Folien ziehen ---------- */
const PZ = { i: -1, on: false, id: null, x: 0, y: 0, t: 0, n: null, g: null, raf: 0, klick: false };
const pzTh = i => document.querySelector(`${PP.raster ? '#pp-raster' : '#pp-strip'} .pp-th[data-i="${i}"]`);
function pzDown(e) { const th = ppOn() && !e.button && e.target.closest('.pp-th'); if (!th || PZ.on) return; Object.assign(PZ, { i: +th.dataset.i, id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY }); clearTimeout(PZ.t); if (e.pointerType !== 'mouse') PZ.t = setTimeout(() => { if (PZ.i >= 0) pzStart(e); }, 380); }
function pzStart(e) {
  const th = pzTh(PZ.i); if (!th) return; PZ.on = true; feAus(); const r = th.getBoundingClientRect(), V = ppAusw(); PZ.V = V.length > 1 && V.includes(PZ.i) ? V : [PZ.i]; PZ.dx = PZ.x - r.left; PZ.dy = PZ.y - r.top;
  const n = PZ.n = th.cloneNode(true); n.className = 'pp-th pp-zieh' + (PZ.V.length > 1 ? ' stapel' : ''); n.removeAttribute('data-act'); n.style.cssText = `--tw:${r.width}px;--k:${r.width / 1600}`; if (PZ.V.length > 1) n.insertAdjacentHTML('beforeend', `<b class="pp-zz">${PZ.V.length}</b>`); document.body.append(n); PZ.V.forEach(i => { const t = pzTh(i); if (t) t.closest('.pp-row').classList.add('pp-weg'); }); document.body.classList.add('pp-zieht'); pzMove(e);
  const auto = () => { if (!PZ.on) return; const ed = PP.raster ? document.querySelector('#pp-raster .pp-rg') : $('#editor'), b = ed.getBoundingClientRect(), d = PZ.cy < b.top + 70 ? PZ.cy - b.top - 70 : PZ.cy > b.bottom - 60 ? PZ.cy - b.bottom + 60 : 0; if (d) { ed.scrollTop += Math.max(-16, Math.min(16, d / 4)); pzZiel(); } PZ.raf = requestAnimationFrame(auto); }; auto();
}
function pzZiel() {
  if (PZ.V.length > 1) { PZ.g = ppLuecke(PZ.cy, null, PZ.cx); ppStrich(PZ.g); return; }
  const s = PP.S[PZ.i]; PZ.g = ppLuecke(PZ.cy, g => !!ppZiel(s, g), PZ.cx); const z = PZ.g && ppZiel(s, PZ.g.g); ppStrich(z && !z.bleibt ? PZ.g : null);
}
function pzMove(e) { PZ.cx = e.clientX; PZ.cy = e.clientY; if (PZ.n) PZ.n.style.transform = `translate(${PZ.cx - PZ.dx}px,${PZ.cy - PZ.dy}px) rotate(-1.6deg)`; pzZiel(); }
function pzEnde(weg) {
  clearTimeout(PZ.t); const on = PZ.on, i = PZ.i, g = PZ.g, V = PZ.V || [i]; PZ.on = false; PZ.i = -1; PZ.id = null; PZ.g = null; cancelAnimationFrame(PZ.raf); ppStrich(null); document.body.classList.remove('pp-zieht'); document.querySelectorAll('.pp-weg').forEach(n => n.classList.remove('pp-weg')); if (PZ.n) { PZ.n.remove(); PZ.n = null; }
  if (!on || weg) return; PZ.klick = true; setTimeout(() => { PZ.klick = false; }, 60); if (!g) return; if (V.length > 1) { ppGleit(() => ppMoveViele(V, g.g)); ppFokus(); return; }
  const s = PP.S[i], z = ppZiel(s, g.g), frei = ppLuecke(PZ.cy, null, PZ.cx); ppGleit(() => { if (z && !z.bleibt) ppMoveTo(i, g.g); else if (!ppOwn(s) && frei && frei.g !== i && frei.g !== i + 1) ppMoveTo(i, frei.g); }); ppFokus(); // sagt, warum es nicht geht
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
  pg.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ' || !ppOn() || !e.target.classList || !e.target.classList.contains('pr-leer')) return; e.preventDefault(); e.target.click(); });
  // Schritt für Schritt in der Seitenleiste
  document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.ppst) return; const b = ppBlockOf(PP.S[PP.cur]); if (!b) return; if (t.checked) b.stufig = true; else delete b.stufig; changed(true); ppPanelRender(true); });
  // Folien ziehen: Maus sofort, Finger nach kurzem Halten (sonst wird gescrollt)
  ed.addEventListener('pointerdown', pzDown);
  document.addEventListener('pointermove', e => { if (PZ.i < 0 || e.pointerId !== PZ.id) return; if (PZ.on) { pzMove(e); return; } const d = Math.hypot(e.clientX - PZ.x, e.clientY - PZ.y); if (e.pointerType === 'mouse') { if (d > 6) pzStart(e); } else if (d > 10) { clearTimeout(PZ.t); PZ.i = -1; } });
  document.addEventListener('touchmove', e => { if (PZ.on) e.preventDefault(); }, { passive: false });
  document.addEventListener('pointerup', e => { if (e.pointerId === PZ.id) pzEnde(); }); document.addEventListener('pointercancel', e => { if (e.pointerId === PZ.id) pzEnde(true); });
  document.addEventListener('keydown', e => { if (PZ.on && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pzEnde(true); } }, true);
  document.addEventListener('click', e => { if (PZ.klick) { PZ.klick = false; e.preventDefault(); e.stopPropagation(); } }, true); document.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('.pp-th')) e.preventDefault(); });
  ppWahlInit(); bfInit();
  // Bilder aus dem Dateimanager: auf die große Folie oder zwischen zwei Folien
  const ziel = e => { const st = e.target.closest && e.target.closest('#editor') && document.querySelector('#pp-strip .pp-row') ? ppLuecke(e.clientY) : null; return st || null; };
  const schild = t => { let n = document.getElementById('pp-ablage'); if (!t) { if (n) n.remove(); return; } const b = document.querySelector('.pp-big'); if (!b) return; if (!n) { n = document.createElement('div'); n.id = 'pp-ablage'; b.append(n); } n.textContent = t; };
  let tief = 0; const weg = () => { tief = 0; schild(''); ppStrich(null); }, an = e => ppOn() && !state.dlg && !document.querySelector('.pr') && ppBilder(e);
  document.addEventListener('dragenter', e => { if (an(e)) { tief++; e.preventDefault(); } });
  document.addEventListener('dragover', e => { if (!an(e)) return; e.preventDefault(); try { e.dataTransfer.dropEffect = 'copy'; } catch {} const L = ziel(e); ppStrich(L); schild(L ? '' : PP_BART[ppBildArt(PP.S[PP.cur], e.dataTransfer.items.length)]); });
  document.addEventListener('dragleave', e => { if (!ppOn() || !tief) return; if (--tief <= 0 || !e.relatedTarget) weg(); });
  document.addEventListener('drop', e => { if (!ppOn() || !e.dataTransfer || !tief) return; const L = [...e.dataTransfer.files].filter(f => /^image\//.test(f.type)), g = ziel(e); weg(); if (!L.length) return; e.preventDefault(); if (!g) { ppBild(L); return; } (async () => { let n = g.g - 1; for (const f of L) { await ppBild([f], Math.max(0, n)); n = PP.cur; } })(); });
}
