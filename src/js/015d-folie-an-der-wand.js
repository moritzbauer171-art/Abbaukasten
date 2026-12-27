/* ===================== Folien-Editor: die Folie an der Wand =====================
   Präsentiert die Klasse mit „Folie mit Timer“, zeigt der Editor dasselbe Bild wie der Beamer: Hintergrund, Werkzeuge, Ablauf und die Folie in der Größe,
   die sie dort hat. Es ist dieselbe Tafel wie beim Präsentieren (tafelBoard in 021, hier mit X.ed); was sich an den Werkzeugen ändert, wird an der Folie
   gespeichert (021e). Die Tafel bleibt beim Blättern stehen, damit die Werkzeuge an ihren Platz gleiten. */
const WD = { B: null, el: null, big: null, kid: '', w: 0, sig: '', basis: '', min: 0, bg: '' };
function wdWeg() { const B = WD.B; WD.B = WD.el = WD.big = null; if (B) try { B.destroy(); } catch (e) { console.error(e); } }
const wdSig = s => JSON.stringify([wzKey(s), wzVon(state.sheet, s), wzStandard(), prMin(s), (lsGet('abw.tafel') || {})[WD.kid]?.bg || '', pageAcc(state.sheet.meta).c]);
// Zeit der Aufgabe und automatische Arbeitsform gehören nicht zur Auswahl
const wdKern = (W, s) => JSON.stringify(W.map(o => { const c = { ...o.c }; if (o.k === 'timer' && wzZeitB(s)) delete c.min; if (o.k === 'symbol' && c.auto) delete c.v; return { ...o, c }; }));
function wdLage() {
  if (!WD.B) return; const k = WD.w / 1600, { s, x, y } = WD.B.lage(); WD.big.style.cssText = `left:${(x * k).toFixed(2)}px;top:${(y * k).toFixed(2)}px;--k:${(k * s).toFixed(5)};--tw:${(1600 * k * s).toFixed(2)}px`; if (FE.e) feBar();
}
function wdSichern(W, bg) {
  let s = PP.S[PP.cur]; if (!s || !WD.B) return; const all = lsGet('abw.tafel') || {}, L = all[WD.kid]; if (bg !== WD.bg) { WD.bg = bg; all[WD.kid] = { sz: '', ...(L || {}), bg }; lsSet('abw.tafel', all); }
  const t = W.find(o => o.k === 'timer'), b = wzZeitB(s), F = wzVon(state.sheet, s); let neu = false;
  if (t && t.c.min !== WD.min) { WD.min = t.c.min; if (b) { b.min = String(t.c.min); neu = true; ppSlides(); s = PP.S[PP.cur]; } }
  if (F || wdKern(W, s) !== WD.basis) { const vor = JSON.stringify(F && F.w); wzSetz(s, { w: W, los: !!(F && F.los) }); neu = neu || JSON.stringify(wzVon(state.sheet, s).w) !== vor; }
  WD.sig = wdSig(s); if (!neu) return; changed(false); ppThumbNeu(s, PP.S.bar || []); clearTimeout(WD.pt); WD.pt = setTimeout(() => { if (ppOn()) { ppPanelRender(); const r = document.querySelector('.pp-rib [data-pv="pp-zeit"] span'), m = b && itMin(b); if (r && m) r.textContent = m + ' Min.'; } }, 60);
}
// Zeichnet Folie und Umgebung; w = Breite der Wand in Pixeln
function wdBau(host, s, w, bar) {
  const kid = KL(state.sheet.klasse).id, i = PP.cur, html = ppSlideBox(s, i, bar), gs = isGS();
  if (!WD.B || !host.contains(WD.el) || WD.kid !== kid || WD.gs !== gs || WD.meta !== state.sheet.meta) {
    wdWeg(); host.innerHTML = '<div class="pp-stage"><div class="pp-wand" tabindex="-1"><div class="pp-big"></div></div></div>'; const el = host.querySelector('.pp-wand'), F = wzVon(state.sheet, s); Object.assign(WD, { el, big: el.firstChild, kid, gs, w, sig: '', meta: state.sheet.meta });
    WD.B = tafelBoard({ ov: el, stage: el, slide: WD.big, get S() { return PP.S; }, meta: state.sheet.meta, klId: kid, gs, on: true, ohne: false, idx: () => PP.cur, go: ppSelect, awOk: () => false, aw: () => null, rescale: wdLage, ed: { w: F ? F.w : wzStandard(), zeit: () => !!wzZeitB(PP.S[PP.cur]), sichern: wdSichern } });
    el.addEventListener('click', e => { if (WD.B && WD.B.click(e)) e.stopPropagation(); });
    el.addEventListener('keydown', e => { if (!WD.B || !e.target.closest('.tw,.pr-namen,.sz-dlg')) return; if (WD.B.keyIgnore(e)) { e.stopPropagation(); return; } if (e.key === 'Escape') { e.stopPropagation(); WD.B.zu(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); WD.B.weg(); } });
  }
  const neuW = WD.w !== w; WD.w = w; WD.el.style.cssText += `;width:${w}px;height:${w * 9 / 16}px;--wz:${Math.max(1, Math.min(1.7, 1320 / w)).toFixed(3)}`;
  WD.big.dataset.i = i; WD.big.innerHTML = html; const sig = wdSig(s); if (sig !== WD.sig || neuW) { const F = wzVon(state.sheet, s); WD.B.place(w / 1600); WD.B.neu(F ? F.w : wzStandard(), i); const W = WD.B.alle(), t = W.find(o => o.k === 'timer'); WD.min = t ? t.c.min : 0; WD.bg = WD.B.bg(); WD.basis = F ? '' : wdKern(W, s); WD.sig = wdSig(s); } else WD.B.slide(i);
  wdLage();
}
// Klick neben die Wand: Werkzeug nicht mehr ausgewählt
document.addEventListener('pointerdown', e => { if (WD.B && WD.el.isConnected && !WD.el.contains(e.target)) WD.B.zu(); }, true);
