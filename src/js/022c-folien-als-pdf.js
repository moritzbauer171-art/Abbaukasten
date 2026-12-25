/* ===================== Folien als PDF, Auswahl beim Ausgeben =====================
   Jede Folie wird als scharfes Bild gesetzt, darüber liegt unsichtbar der Text (durchsuchbar, kopierbar) und die Links.
   Wie in PowerPoint: eine Folie je Seite oder Handzettel mit 2, 3 (mit Schreiblinien) oder 6 Folien, dazu Notizenseiten für einen selbst. */
const LS_FXO = 'abw.folienout', FX_LAY = {
  1: ['1 Folie', 'im Querformat', '<rect x="3" y="7" width="26" height="15" rx="1"/>'], 2: ['2 Folien', 'auf einem A4-Blatt', '<rect x="7" y="2.5" width="18" height="24" rx="1"/><path d="M10 6h12v7H10zM10 16h12v7H10z"/>'],
  3: ['3 mit Linien', 'zum Mitschreiben', '<rect x="7" y="2.5" width="18" height="24" rx="1"/><path d="M9.5 5.5H16v4.5H9.5zM9.5 12.3H16v4.5H9.5zM9.5 19H16v4.5H9.5z"/><path d="M18 6.5h4.5M18 9h4.5M18 13.3h4.5M18 15.8h4.5M18 20h4.5M18 22.5h4.5" stroke-width="1"/>'],
  6: ['6 Folien', 'als Übersicht', '<rect x="7" y="2.5" width="18" height="24" rx="1"/><path d="M9 6h6.3v4.5H9zM16.7 6H23v4.5h-6.3zM9 12.5h6.3V17H9zM16.7 12.5H23V17h-6.3zM9 19h6.3v4.5H9zM16.7 19H23v4.5h-6.3z"/>'],
  n: ['Mit Notizen', 'nur für dich', '<rect x="7" y="2.5" width="18" height="24" rx="1"/><path d="M10 5.5h12v7H10z"/><path d="M10 16h12M10 19h12M10 22h8" stroke-width="1"/>'] };
const fxOpt = () => { const o = lsGet(LS_FXO) || {}; return { fmt: o.fmt === 'pdf' ? 'pdf' : 'pptx', blatt: FX_LAY[o.blatt] ? String(o.blatt) : '1', loes: o.loes !== false, notizen: o.notizen !== false }; }, fxOptSet = z => lsSet(LS_FXO, { ...fxOpt(), ...z });
const fxQuiz = S => S.filter(s => s.k === 'step' && s.fol === 'quiz' && qzSol(s.qz)).length;
const fxZahl = nur => { const S = presSlides(true).filter(s => !nur || nur.has(ppKey(s))), q = fxOpt().loes ? fxQuiz(S) : 0; return S.length + q; };
// Fenster „Ausgeben“ gleich bei den Folien öffnen; nur = nur die links ausgewählten
function openFolienOut(nur = false) { if (state.out !== 'pres') outApply({ ...outState(), out: 'pres' }); openOut(); const d = state.dlg; if (!d) return; d.fxNur = nur && state.area === 'pres' && ppAusw().length ? 'wahl' : 'alle'; d.fxEins = nur; d.direkt = true; renderDlg(); }
function fxDlgHTML(d) {
  const o = fxOpt(), W = state.area === 'pres' && PP.S.length ? ppAusw() : [], wahl = W.length > 1 || d.fxEins && W.length, S = presSlides(true), quiz = fxQuiz(S), pdf = d.fmt === 'pdf', nur = wahl && d.fxNur === 'wahl';
  const seg = (f, L, cur) => `<div class="seg sm" role="group">${L.map(([v, t]) => `<button type="button" data-act="out-set" data-f="${f}" data-v="${v}" aria-pressed="${cur === v}">${t}</button>`).join('')}</div>`, ck = (k, t, z) => `<label class="chk"><input type="checkbox" data-fxo="${k}"${o[k] ? ' checked' : ''}><span>${t}${z ? `<small>${z}</small>` : ''}</span></label>`;
  return `${pdf ? `<div class="f"><span>Auf einer Seite</span><div class="fx-lays" role="group" aria-label="Folien auf einer Seite">${Object.entries(FX_LAY).sort((a, b) => (a[0] === 'n') - (b[0] === 'n')).map(([k, [t, u, ic]]) => `<button type="button" class="fx-lay" data-act="out-set" data-f="fxblatt" data-v="${k}" aria-pressed="${o.blatt === k}"><svg viewBox="0 0 32 29" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true">${ic}</svg><b>${t}</b><span>${u}</span></button>`).join('')}</div></div>` : ''}
    ${wahl ? `<div class="f"><span>Folien</span>${seg('fxnur', [['alle', 'Alle'], ['wahl', W.length === 1 ? 'Nur diese Folie' : `Nur die ${W.length} ausgewählten`]], nur ? 'wahl' : 'alle')}</div>` : ''}
    <div class="chks fx-chks">${quiz ? ck('loes', 'Lösungen im Quiz dazu', 'nach jeder Frage eine eigene Folie') : ''}${pdf ? '' : ck('notizen', 'Meine Notizen mitgeben', 'Notizen, Erwartungen, Hilfen und Zeiten stehen unter den Folien, beim Präsentieren nur für dich')}</div>
    ${nur ? '' : `<details class="fx-pick"${d.fxAuf ? ' open' : ''}><summary>Folien an- und abwählen</summary>${presPickHTML()}</details>`}
    ${(L => (L.length ? `<p class="fx-fehlt">${L.length === 1 ? 'Noch nicht fertig und deshalb nicht dabei' : 'Noch nicht fertig, leere Stellen bleiben weg'}: ${L.map(x => `Folie ${x.i + 1} (${esc(x.was)})`).join(', ')}.</p>` : ''))(nur ? [] : presLuecken())}
    <p class="fx-info"><b id="fx-n">${fxZahl(nur ? new Set(W.map(i => ppKey(PP.S[i]))) : null)}</b> <span id="fx-w">${fxZahl(nur ? new Set(W.map(i => ppKey(PP.S[i]))) : null) === 1 ? 'Folie' : 'Folien'}</span> · ${pdf ? (o.blatt === 'n' ? 'je Folie eine Seite mit deinen Notizen, Erwartungen und Hilfen. Nicht an die Klasse geben.' : o.blatt === '1' ? 'sieht überall gleich aus, Text lässt sich suchen, Links gehen.' : 'zum Drucken als Handzettel.') : 'Texte, Kästen und Tabellen lassen sich in PowerPoint ändern. Timer und „Schritt für Schritt“ laufen mit.'}</p>`;
}
document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.fxo) return; fxOptSet({ [t.dataset.fxo]: t.checked }); renderDlg(); });
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('fx-pick') && state.dlg) state.dlg.fxAuf = e.target.open; }, true);
async function fxAusgeben(d) { const o = fxOpt(), nur = d.fxNur === 'wahl' && state.area === 'pres' ? new Set(ppAusw().map(i => ppKey(PP.S[i]))) : null; fxOptSet({ fmt: d.fmt === 'pdf' ? 'pdf' : 'pptx' }); if (d.fmt === 'pdf') await exportFolienPDF({ ...o, nur }); else await exportPPTX({ ...o, nur }); }
/* ---------- Folie als Bild ---------- */
// Bild genau über ein Element legen (gleiche Ebene, ohne das Layout zu verschieben)
function fxUeber(e, r, src, vor) { const im = document.createElement('img'), z = fxCS(e).zIndex; im.src = src; im.alt = ''; im.style.cssText = `position:absolute;left:0;top:0;width:${r.width}px;height:${r.height}px;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;object-fit:fill;transform:none;z-index:${z}`; if (vor) e.before(im); else e.after(im); const q = im.getBoundingClientRect(); im.style.left = r.left - q.left + 'px'; im.style.top = r.top - q.top + 'px'; return im; }
// Was html2canvas nicht kann (SVG mit CSS-Farben, object-fit, clip-path, color-mix), vorher durch Gleichwertiges ersetzen
async function fxFlach(el) {
  for (const e of [...el.querySelectorAll('svg')]) { const b = await fxSvgBild(e); if (b) { fxUeber(e, b.r, b.data); e.style.visibility = 'hidden'; } }
  for (const e of [...el.querySelectorAll('img')]) { const cs = fxCS(e); if (!/contain|cover|scale-down/.test(cs.objectFit) || !e.naturalWidth) continue; const r = e.getBoundingClientRect(), P = ['Left', 'Right', 'Top', 'Bottom'].map(s => parseFloat(cs['padding' + s]) || 0), w = r.width - P[0] - P[1], h = r.height - P[2] - P[3], f = (/cover/.test(cs.objectFit) ? Math.max : Math.min)(w / e.naturalWidth, h / e.naturalHeight), W = e.naturalWidth * f, H = e.naturalHeight * f; if (Math.abs(W - w) < 1.5 && Math.abs(H - h) < 1.5 || /cover/.test(cs.objectFit)) continue; fxUeber(e, { left: r.left + P[0] + (w - W) / 2, top: r.top + P[2] + (h - H) / 2, width: W, height: H }, e.currentSrc || e.src); e.style.visibility = 'hidden'; }
  for (const e of [...el.querySelectorAll('.pr-phb span')]) { const cs = fxCS(e), r = e.getBoundingClientRect(), f = fxFarbe(cs.backgroundColor), m = String(cs.backgroundColor).match(/[\d.]+/g) || [], a = m.length > 3 ? +m[3] : 1, d = e.classList.contains('first') ? 0 : 24, w = r.width, h = r.height; if (!f.a) continue; const c = document.createElement('canvas'); c.width = Math.ceil(w * 2); c.height = Math.ceil(h * 2); const g = c.getContext('2d'); g.scale(2, 2); g.globalAlpha = a; g.fillStyle = `rgb(${m.slice(0, 3).join(',')})`; g.beginPath(); [[0, 0], [w - 24, 0], [w, h / 2], [w - 24, h], [0, h], [d, h / 2]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); fxUeber(e, r, c.toDataURL('image/png'), true); e.style.cssText += ';background:none;clip-path:none;position:relative;z-index:1'; }
  // Tabellen: gemeinsame Linien nur einmal zeichnen
  el.querySelectorAll('table').forEach(t => { if (fxCS(t).borderCollapse !== 'collapse') return; [...t.rows].forEach((z, i) => [...z.cells].forEach((c, j) => { if (z.cells[j + 1]) c.style.borderRightColor = 'transparent'; if (t.rows[i + 1]) c.style.borderBottomColor = 'transparent'; })); });
  const P = ['color', 'backgroundColor', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'textDecorationColor', 'outlineColor', 'caretColor', 'columnRuleColor', 'webkitTextStrokeColor', 'webkitTextFillColor'];
  for (const e of [el, ...el.querySelectorAll('*')]) { const cs = fxCS(e); P.forEach(p => { const v = cs[p]; if (/^color\(/.test(v || '')) e.style[p] = fxRgb(v); }); ['boxShadow', 'textShadow', 'backgroundImage'].forEach(p => { const v = cs[p]; if (/color\(/.test(v || '')) e.style[p] = p === 'backgroundImage' ? v.replace(/color\([^)]*\)/g, fxRgb) : 'none'; }); }
}
const fxRgb = v => String(v).replace(/color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.e-]+))?\)/, (m0, r, g, b, a) => `rgba(${[r, g, b].map(z => Math.round(Math.max(0, Math.min(1, +z)) * 255)).join(', ')}, ${a == null ? 1 : a})`);
async function fxFoto(w, scale) {
  w.setAttribute('data-x', '1'); const weg = new Set(['app', 'vw', 'measure-host', 'dlg-root', 'tip-root', 'ovl']);
  try {
    return await window.html2canvas(w, { scale, backgroundColor: '#ffffff', useCORS: true, logging: false, x: 0, y: 0, width: 1600, height: 900, scrollX: 0, scrollY: 0, windowWidth: 1700, windowHeight: 1000, ignoreElements: e => weg.has(e.id) || e.classList.contains('fx-w') && e !== w && !e.hasAttribute('data-x'),
      onclone: async doc => { const c = doc.querySelector('[data-x="1"]'), h = c.parentElement; h.style.cssText += ';position:absolute;left:0;top:0'; doc.documentElement.style.padding = '0'; doc.body.style.padding = '0'; doc.body.style.margin = '0'; await fontsIn(doc); } });
  } finally { w.removeAttribute('data-x'); }
}
/* ---------- Unsichtbarer Text und Links ---------- */
const FX_WIN = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ', fxWin = t => String(t).replace(/[\u2192\u279c]/g, '->').replace(/[\u202f\u2009\u2007]/g, '\u00a0').replace(/[\u2010\u2011\u2212]/g, '-').replace(/\u00ad|\u200b|\ufe0f/g, '').replace(/[^\x20-\x7e\u00a0-\u00ff]/gu, c => (FX_WIN.includes(c) ? c : ''));
function fxTextLage(el) {
  const R0 = el.getBoundingClientRect(), O = [], W = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; const r = document.createRange();
  while ((n = W.nextNode())) { if (!n.nodeValue.trim()) continue; const cs = fxCS(n.parentElement); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue; const px = parseFloat(cs.fontSize), gross = cs.textTransform === 'uppercase'; let z = null;
    for (const m of n.nodeValue.matchAll(/\S+\s*/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].trimEnd().length); const q = r.getClientRects(); if (!q.length) continue; const a = q[0], l = q[q.length - 1]; if (z && Math.abs(z.top - a.top) < 3) { z.t += ' ' + m[0].trim(); z.right = l.right; } else { z = { t: m[0].trim(), left: a.left, top: a.top, bottom: a.bottom, right: a.right, px }; O.push(z); } if (gross) z.t = z.t.toUpperCase(); } }
  return O.map(z => ({ t: fxWin(z.t), x: z.left - R0.left, y: (z.top + z.bottom) / 2 - R0.top + z.px * .35, w: z.right - z.left, px: z.px })).filter(z => z.t.trim() && z.w > 1);
}
const fxLinkOf = x => { const { s } = x, yv = s.k === 'step' && s.fol === 'video' ? ytInfo(s.b) : null; return yv ? yv.watch : s.k === 'qr' ? s.link : s.k === 'step' ? tfStr(s.b.link).trim() : ''; };
const fxTitel = (x, i) => { const t = x.el.querySelector('.pr-ttl,.pr-h1,.pr-zw-h'), k = x.el.querySelector('.pr-kick'); const a = t ? t.textContent.trim() : '', b = k ? k.textContent.trim() : ''; return `${i + 1}  ${[a, b && b !== a ? b : ''].filter(Boolean).join(' · ') || plainText(x.el.querySelector('.pr-body') ? x.el.querySelector('.pr-body').textContent : '').replace(/\s+/g, ' ').trim().slice(0, 50) || 'Folie'}`; };
/* ---------- PDF ---------- */
async function exportFolienPDF(o = {}) {
  if (busy) return; busy = true; overlay('PDF wird vorbereitet …'); let F = null; const art = FX_LAY[o.blatt] ? String(o.blatt) : '1';
  try {
    F = await fxSeiten({ loes: o.loes !== false, nur: o.nur }); const { L, foot } = F; if (!L.length) { overlay(''); toast('Es ist keine Folie ausgewählt.'); return; }
    await Promise.all([loadScript(LIBS.h2c), loadScript(LIBS.pdf)]); const { jsPDF } = window.jspdf, P = state.sheet, quer = art === '1', FW = 338.667, FH = 190.5, pdf = new jsPDF(quer ? { unit: 'mm', format: [FH, FW], orientation: 'landscape', compress: true } : { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    // Lage der Folien auf der Seite: [x, y, Breite]
    const plan = { 1: [[0, 0, FW]], 2: [[15, 24, 180], [15, 152, 180]], 3: [[15, 24, 88], [15, 110, 88], [15, 196, 88]], 6: [[15, 24, 87], [108, 24, 87], [15, 110, 87], [108, 110, 87], [15, 196, 87], [108, 196, 87]], n: [[15, 24, 180]] }[art], je = plan.length, scale = { 1: 2, 2: 1.5, 3: .85, 6: .85, n: 1.5 }[art];
    const grau = () => pdf.setTextColor(110, 116, 128), kopf = () => { if (quer) return; pdf.setFont('helvetica', 'normal').setFontSize(9); grau(); pdf.text(fxWin(foot), 15, 14); const d = [P.meta.course, art === 'n' ? 'Notizen, nur für dich' : ''].filter(Boolean).join(' · '); if (d) pdf.text(fxWin(d), 195, 14, { align: 'right' }); pdf.setDrawColor(205, 209, 217).setLineWidth(.2).line(15, 17, 195, 17); };
    for (let i = 0; i < L.length; i++) {
      overlay(`PDF wird erstellt … ${i + 1} von ${L.length}`); const x = L[i], [fx, fy, fw] = plan[i % je], k = fw / 1600, fh = 900 * k; if (i && !(i % je)) pdf.addPage(quer ? [FH, FW] : 'a4', quer ? 'landscape' : 'portrait'); if (!(i % je)) kopf(); if (quer) pdf.outline.add(null, fxTitel(x, i), { pageNumber: i + 1 });
      await fxBlasen(x); const T = fxTextLage(x.el), url = fxLinkOf(x), Q = url ? [...x.el.querySelectorAll('.pr-st-qr,.pr-yt,.pr-qrb')].filter((n, j, A) => !A.some(m => m !== n && m.contains(n))).map(n => { const r = n.getBoundingClientRect(), R0 = x.el.getBoundingClientRect(); return [r.left - R0.left, r.top - R0.top, r.width, r.height]; }) : [], notiz = art === 'n' ? fxNotizen(x) : '';
      await fxFlach(x.el); const c = await fxFoto(x.el.parentElement, scale); pdf.addImage(c.toDataURL('image/jpeg', .93), 'JPEG', fx, fy, fw, fh, undefined, 'FAST'); c.width = c.height = 1; if (!quer) pdf.setDrawColor(190, 195, 205).setLineWidth(.25).rect(fx, fy, fw, fh);
      pdf.setFont('helvetica', 'normal'); T.forEach(z => { pdf.setFontSize(Math.max(1, z.px * k / .352778)); const b = pdf.getTextWidth(z.t); pdf.text(z.t, fx + z.x * k, fy + z.y * k, { renderingMode: 'invisible', ...(b ? { horizontalScale: Math.max(.5, Math.min(2, z.w * k / b)) } : {}) }); }); pdf.internal.write('0 Tr 100 Tz'); Q.forEach(([a, b, w, h]) => pdf.link(fx + a * k, fy + b * k, w * k, h * k, { url }));
      if (art === '3') { pdf.setDrawColor(190, 195, 205).setLineWidth(.2); for (let y = fy + 7; y <= fy + fh + 14; y += 9) pdf.line(fx + fw + 8, y, 195, y); }
      if (art === 'n') fxNotizBlatt(pdf, notiz, fy + fh + 11, kopf);
    }
    if (!quer) { const n = pdf.getNumberOfPages(); for (let i = 1; i <= n; i++) { pdf.setPage(i).setFont('helvetica', 'normal').setFontSize(9); grau(); pdf.text(`${i} / ${n}`, 195, 289, { align: 'right' }); } }
    pdf.setProperties({ title: plainText(P.abs ? stTitle(P) : P.meta.title || 'Präsentation'), subject: plainText(P.meta.topic || ''), creator: 'LehrWerk' }); pdf.setLanguage({ en: 'en-GB', fr: 'fr-FR', es: 'es-ES' }[fachLang()] || 'de-DE'); if (quer) pdf.setDisplayMode('fullpage', 'single'); overlay('');
    await deliver(fxName() + { 1: '', 2: '_2-pro-Blatt', 3: '_mit-Linien', 6: '_6-pro-Blatt', n: '_Notizen' }[art] + '.pdf', pdf.output('blob'));
  } catch (err) { console.error(err); overlay(''); toast('Das PDF ließ sich nicht erstellen. Bitte erneut versuchen.'); }
  finally { if (F) F.host.remove(); busy = false; overlay(''); }
}
// Notizen unter der Folie; Zwischentitel („Erwartung:“) fett, bei Bedarf auf einer weiteren Seite
function fxNotizBlatt(pdf, t, y, kopf) {
  const Z = String(t || '').split('\n'), neu = () => { pdf.addPage('a4', 'portrait'); kopf(); y = 28; pdf.setFontSize(11.5).setTextColor(28, 31, 39); }; pdf.setFontSize(11.5).setTextColor(28, 31, 39); if (!String(t || '').trim()) return;
  Z.forEach(z => { if (!z.trim()) { y += 3; return; } const m = z.match(/^([^:]{2,60}:)(?:\s+|$)(.*)$/), fett = m && /^(Erwartung|Gestufte Hilfen|Standards|Was ich tue|Lösung|Phase|Zeit|Impuls)/.test(m[1]); let ein = 0;
    if (fett) { pdf.setFont('helvetica', 'bold'); if (y > 278) neu(); pdf.setFont('helvetica', 'bold').text(fxWin(m[1]), 15, y); if (!m[2]) { y += 5.6; pdf.setFont('helvetica', 'normal'); return; } ein = pdf.getTextWidth(fxWin(m[1])) + 1.6; } pdf.setFont('helvetica', 'normal'); const txt = fxWin(fett ? m[2] : z), punkt = /^(–|\d+\.) /.exec(txt), hang = punkt ? 5 : 0;
    if (punkt) { if (y > 278) neu(); pdf.text(punkt[1], 15, y); } const W = (punkt ? txt.slice(punkt[0].length) : txt).split(/ +/); let l = '', erst = true; const aus = () => { if (y > 280) neu(); pdf.text(l, 15 + hang + (erst ? ein : 0), y); y += 5.6; erst = false; l = ''; }; W.forEach(w => { if (l && pdf.getTextWidth(l + ' ' + w) > 180 - hang - (erst ? ein : 0)) aus(); l = l ? l + ' ' + w : w; }); if (l) aus(); });
}
