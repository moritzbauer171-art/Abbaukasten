/* ================= Handy: eine Kopfzeile, Menüs von unten =================
   body.handy steht am Handy hochkant und quer, body.quer nur quer (siehe handy() in 038). Die Regeln dazu liegen in css/20-handy.css. */
// Kopfzeile: links das Logo, in der Mitte Klasse und Stunde als ein Knopf, rechts Rückgängig und ⋯
function handyKopf() {
  const n = $('#hd-wo'); if (!n) return; const k = KL(state.klasse) || {}, P = state.sheet, A = P ? stABs() : [], x = P && (A[P.abActive || 0] || A[0]);
  n.innerHTML = `<i style="background:${(ACCENTS[k.accent] || ACCENTS.tinte).c}"></i><span><small>${esc([k.label || 'Klasse', x ? abLabel(x.meta, x.k) : ''].filter(Boolean).join(' · '))}</small><b>${esc(P ? plainText(stTitle(P) || '') || 'Ohne Titel' : 'Stunde wählen')}</b></span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 6.5 8 10l3.5-3.5"/></svg>`;
}
// Die Schreibstelle über die Tastatur holen
function handySicht() {
  const f = document.activeElement, ed = $('#editor'); if (!f || !ed.contains(f)) return; const s = getSelection(); let r = f.getBoundingClientRect();
  if (f.isContentEditable && s.rangeCount && f.contains(s.anchorNode)) { const q = s.getRangeAt(0).getBoundingClientRect(); if (q.height) r = q; }
  const E = ed.getBoundingClientRect(); if (r.bottom > E.bottom - 24) ed.scrollTop += r.bottom - E.bottom + 48; else if (r.top < E.top) ed.scrollTop -= E.top - r.top + 24;
}
const handyKl = () => { const c = document.body.classList; c.toggle('handy', handy()); c.toggle('quer', handyQuer()); };
function handyInit() {
  const um = () => { const vor = document.body.className; handyKl(); if (vor === document.body.className) return; HZ.z = 1; hzInit(); applyResponsive(); renderEditor(); clearTimeout(renderTimer); renderPreview(); };
  handyKl(); hzInit(); MQ_HOCH.addEventListener('change', um); MQ_QUER.addEventListener('change', um);
  // Bildschirmtastatur: Die App nimmt nur noch den Platz darüber ein, die untere Leiste geht weg und die Schreibstelle bleibt zu sehen
  const vv = window.visualViewport; if (vv) {
    const kb = () => { const f = document.activeElement, an = !!(handy() && vv.scale < 1.1 && window.innerHeight - vv.height > 120 && f && (f.isContentEditable || /^(INPUT|TEXTAREA)$/.test(f.tagName))), B = document.body;
      if (an) { B.style.setProperty('--vvh', Math.round(vv.height) + 'px'); B.style.setProperty('--vvt', Math.round(vv.offsetTop) + 'px'); } if (B.classList.contains('kb-an') === an) return; B.classList.toggle('kb-an', an); if (an) setTimeout(handySicht, 60); };
    vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb); document.addEventListener('focusin', () => setTimeout(kb, 60)); document.addEventListener('focusout', () => setTimeout(kb, 120)); }
  // Ein Tipp neben ein Menü schließt nur das Menü und löst dahinter nichts aus. Gemerkt wird beim Aufsetzen des Fingers, weil sich das Menü an der Karte schon dann schließt
  const M = [['#mmore-pop:not([hidden])', () => mmoreToggle(false)], ['#fach-pop:not([hidden])', () => toggleFachPop(false)], ['#mn', closeMenu]]; let auf = null;
  window.addEventListener('pointerdown', e => { const m = handy() && e.target.closest ? M.find(([s]) => document.querySelector(s)) : null; auf = m && !e.target.closest(m[0]) ? m : null; }, true);
  window.addEventListener('click', e => { if (!auf) return; const m = auf; auf = null; e.preventDefault(); e.stopPropagation(); m[1](); }, true);
}
