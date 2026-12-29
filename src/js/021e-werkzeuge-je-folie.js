/* ================= Werkzeuge je Folie: beim Vorbereiten festgelegt, was neben einer Folie steht =================
   state.sheet.wz[Schlüssel der Folie] = { w: [{ k, c, s | f, x, y, w, h }], los }. Der Schlüssel ist derselbe wie bei den Notizen (slImpKey).
   Ohne Eintrag gilt der Standard der Klasse (abw.tafel). Beim Präsentieren wechselt fuerFolie() in 021 die Werkzeuge mit der Folie.
   Stunden werden geteilt, deshalb kommt nur durch, was wzC() kennt. */
const WZ_C = {
  timer: { min: [1, 180], snd: 'b', art: ['s', 'r'], zi: 'b', fest: 'b', los: 'b' }, ampel: { v: ['r', 'y', 'g'], art: ['l', 's'] }, symbol: { auto: 'b', v: [...new Set([...Object.keys(TW_SYM), ...Object.keys(TW_SYM_OS)])] },
  laut: { th: [15, 95] }, wuerfel: { n: [1, 3] }, namen: { nr: 'b' }, gruppen: { g: [2, 10], n: [2, 40] }, uhr: { art: ['a', 'd'] }, plan: {}, zeichnen: {},
  text: { t: 600, col: Object.keys(TW_TXC), fs: [16, 140] }, qr: { u: 600 }
};
function wzC(k, c) {
  const o = {}; c = c && typeof c === 'object' ? c : {};
  Object.entries(WZ_C[k] || {}).forEach(([n, t]) => { const v = c[n]; if (v == null) return; if (t === 'b') o[n] = v === true; else if (typeof t === 'number') o[n] = String(v).slice(0, t); else if (typeof t[0] === 'number') { const z = Math.round(+v); if (Number.isFinite(z)) o[n] = Math.max(t[0], Math.min(t[1], z)); } else if (t.includes(v)) o[n] = v; });
  return o;
}
function wzNorm(x) {
  if (!x || typeof x !== 'object' || !Array.isArray(x.w)) return null; const z = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0)));
  const w = x.w.filter(o => o && WZ_C[o.k]).slice(0, 12).map(o => ({ k: o.k, c: wzC(o.k, o.c), ...(o.f ? { f: 1, w: z(o.w, 150, 1600), h: z(o.h, 110, 900), x: z(o.x, -1500, 1510), y: z(o.y, 0, 856) } : { f: 0, ...(Number.isInteger(o.s) && o.s >= 0 && o.s < 12 ? { s: o.s } : {}) }) }));
  return { w, ...(x.los === true ? { los: true } : {}) };
}
const wzKey = s => (s && !['blank', 'foto', 'ohne'].includes(s.k) ? slImpKey(s) : '');
// Eigene Werkzeuge einer Folie oder null (dann gilt der Standard der Klasse)
function wzVon(sh, s) { const k = wzKey(s), W = sh && sh.wz; const x = k && W && typeof W === 'object' && Object.prototype.hasOwnProperty.call(W, k) ? wzNorm(W[k]) : null; return x ? { ...x, key: k } : null; }
function wzSetz(s, x) { const P = state.sheet, k = wzKey(s); if (!k) return; const W = { ...(P.wz || {}) }; if (x) W[k] = wzNorm(x); else delete W[k]; if (Object.keys(W).length) P.wz = W; else delete P.wz; }
const wzStandard = () => { const L = (lsGet('abw.tafel') || {})[KL(state.sheet.klasse).id]; return (L && Array.isArray(L.w) ? wzNorm({ w: L.w.map(twAlt) }) : wzNorm({ w: TW_START })).w; };
const wzAn = () => !!state.sheet && presModeOf(state.sheet.klasse) === 'tafel';
// Steht dieses Werkzeug beim Präsentieren neben der Folie?
const wzHat = (s, k) => wzAn() && !!wzKey(s) && (wzVon(state.sheet, s) || { w: wzStandard() }).w.some(o => o.k === k);
// Szenen der Klasse, die neben einer Folie stehen können
const wzSzenen = () => szListe(KL(state.sheet.klasse).id, isGS()).filter(z => z.fo !== false);
const wzSig = W => W.map(o => o.k + (o.k === 'symbol' ? (o.c.auto === false ? ':' + o.c.v : ':auto') : '')).sort().join(' ');
const wzName = s => { const F = wzVon(state.sheet, s); if (!F) return ''; if (!F.w.length) return 'nichts'; const z = wzSzenen().find(q => wzSig(wzNorm(q).w) === wzSig(F.w)); return z ? z.l : 'eigene Auswahl'; };
// Baustein, an dem die Zeit dieser Folie steht (dann gilt sie auch für den Timer und im Verlaufsplan)
const wzZeitB = s => { const b = ppBlockOf(s); return b && !s.abpar && !(Array.isArray(s.mbids) && s.mbids.length > 1) && (s.k === 'tasks' || s.k === 'step') ? b : null; };
const wzLos = s => { const b = wzZeitB(s), F = wzVon(state.sheet, s); return b ? b.timer === 'auto' : !!(F && F.los); };
/* ---------- Abschnitt „Neben der Folie“ in der Seitenleiste ---------- */
const wzStatus = s => (!wzAn() ? 'nur die Folie' : wzName(s) || 'Standard');
const wzWahlHTML = (cur, viele) => `<div class="wz-g" role="group" aria-label="Werkzeuge neben der Folie">${[{ id: '', l: 'Standard' }, ...wzSzenen(), { id: '-', l: 'Nichts' }].map(z => `<button type="button" data-act="wz" data-v="${esc(z.id)}"${viele ? '' : ` aria-pressed="${cur === z.id}"`}>${z.id && z.id !== '-' ? szIc(z.ic, 20) : ''}<span>${esc(z.l)}</span></button>`).join('')}</div>`;
function wzTeilHTML(s) {
  const an = wzAn(), seg = `<div class="seg sm wz-m" role="group" aria-label="Beim Präsentieren">${[['folien', 'Nur Folie'], ['tafel', 'Folie mit Timer']].map(([v, l]) => `<button type="button" data-act="pp-mode" data-v="${v}" aria-pressed="${an === (v === 'tafel')}">${l}</button>`).join('')}</div>`;
  if (!an) return seg + '<small class="hint">Die Folie füllt beim Präsentieren die ganze Wand. Gilt für die Klasse.</small>';
  const F = wzVon(state.sheet, s), W = F ? F.w : wzStandard(), z = !F ? { id: '' } : !F.w.length ? { id: '-' } : wzSzenen().find(q => wzSig(wzNorm(q).w) === wzSig(F.w)), gs = isGS(), hg = ((lsGet('abw.tafel') || {})[KL(state.sheet.klasse).id] || {}).bg || (gs ? 'himmel' : 'papier');
  return seg + wzWahlHTML(z ? z.id : null) + `<div class="wz-l"><button type="button" class="wz-t neu" data-act="wz-neu" aria-haspopup="true">+ Werkzeug</button>${W.length ? '<small class="hint">Zum Ändern anklicken, zum Umstellen ziehen.</small>' : ''}</div>`
    + (W.some(o => o.k === 'timer') ? `<label class="chk wz-los"><input type="checkbox" data-wzlos${wzLos(s) ? ' checked' : ''}><span>Timer startet mit der Folie</span></label>` : '')
    + (F ? `<button type="button" class="link" data-act="wz-std">Als Standard für ${esc(KL(state.sheet.klasse).label)} übernehmen</button>` : `<small class="hint">${W.some(o => o.k === 'symbol') ? 'Arbeitsform und Zeit kommen von der Aufgabe. ' : ''}Beim Weiterklicken wechseln die Werkzeuge von selbst.</small>`)
    + `<div class="wz-hg" role="group" aria-label="Hintergrund für ${esc(KL(state.sheet.klasse).label)}"><span>Hintergrund der Klasse</span><div>${Object.entries(TB_BG).map(([k, x]) => `<button type="button" data-act="wz-hg" data-v="${k}" title="${esc(x.l)}" aria-label="${esc(x.l)}" aria-pressed="${hg === k}" style="background:${x.c}"></button>`).join('')}<button type="button" class="wz-hb" data-act="wz-hg" data-v="bild" title="Eigenes Bild …" aria-label="Eigenes Bild als Hintergrund" aria-pressed="${hg === 'bild'}">${twIc('bild', 17)}</button></div></div>`;
}
// Eine Änderung an den Folien I: Standard (''), nichts ('-') oder eine Szene
function wzWaehle(I, id) {
  const z = id && id !== '-' ? wzSzenen().find(q => q.id === id) : null; if (id && id !== '-' && !z) return; I.forEach(i => { const s = PP.S[i]; if (s) wzSetz(s, !id ? null : id === '-' ? { w: [] } : { w: z.w }); }); changed(true); ppRefresh();
}
function wzAendern(s, fn) { const F = wzVon(state.sheet, s), W = (F ? F.w : wzStandard()).map(o => ({ ...o })); fn(W); wzSetz(s, { w: W, los: !!(F && F.los) }); changed(true); ppRefresh(); }
function wzTu(act, a) {
  const s = PP.S[PP.cur]; if (!s) return;
  if (act === 'wz') return wzWaehle(ppAusw(), a.dataset.v);
  if (act === 'wz-hg') { if (WD.B) { WD.B.hg(a.dataset.v); ppPanelRender(true); } return; }
  if (act === 'wz-neu') { const r = a.getBoundingClientRect(), da = new Set((wzVon(state.sheet, s) || { w: wzStandard() }).w.map(o => o.k)); ppMenu(twWahl(twLautOn()).filter(k => WZ_C[k] && !da.has(k)).map(k => ({ l: TW_KINDS[k].t, f: () => wzAendern(s, W => { W.push({ k, c: {}, f: 0 }); }) })), r.left, r.bottom + 4); return; }
  if (act === 'wz-std') { const F = wzVon(state.sheet, s), id = KL(state.sheet.klasse).id, all = lsGet('abw.tafel') || {}; if (!F) return; all[id] = { bg: isGS() ? 'himmel' : 'papier', sz: '', ...(all[id] || {}), w: F.w }; lsSet('abw.tafel', all); wzSetz(s, null); changed(true); ppRefresh(); toast(`Steht jetzt in ${KL(state.sheet.klasse).label} neben jeder Folie, für die du nichts anderes wählst.`); }
}
document.addEventListener('change', e => { const t = e.target; if (!t || !t.matches || !t.matches('[data-wzlos]') || !ppOn()) return; const s = PP.S[PP.cur], b = s && wzZeitB(s); if (!s) return;
  if (b) { if (t.checked) b.timer = 'auto'; else delete b.timer; } else { const F = wzVon(state.sheet, s); wzSetz(s, { w: F ? F.w : wzStandard(), los: t.checked }); } changed(true); ppRefresh(); });
