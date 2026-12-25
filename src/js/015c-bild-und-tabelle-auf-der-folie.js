/* ===================== Bild und Tabelle direkt auf der Folie =====================
   Klick auf ein Bild wählt es aus (BF.i: 'f' neben dem Text, 's' Bildfolie, Zahl = Platz unter mehreren), darüber steht eine kleine Leiste.
   In Tabellen: Tab geht weiter und legt am Ende eine Zeile an, + am Rand ergänzt Zeilen und Spalten. */
const BF = { i: null, cap: null, z: null };
const bfN = i => { const h = document.querySelector('.pp-big'); return h && i != null ? h.querySelector(i === 's' ? '.pr-img' : `[data-bi="${i}"]:not(.pr-leer)`) : null; };
const bfB = () => { const s = PP.S[PP.cur]; return ppOwn(s) ? s.b : null; };
function bfWeg() { BF.i = null; const b = document.getElementById('bf-bar'); if (b) b.remove(); document.querySelectorAll('.bf-an').forEach(n => n.classList.remove('bf-an')); }
function bfWahl(i) { bfWeg(); if (!bfB() || !bfN(i)) return; if (FE.e) feZu(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); BF.i = i; bfNeu(); }
function bfNeu() {
  const n = bfN(BF.i), b = bfB(); let l = document.getElementById('bf-bar'); if (!n || !b || FE.e) { if (BF.i != null) bfWeg(); return; } document.querySelectorAll('.bf-an').forEach(x => x.classList.remove('bf-an')); n.classList.add('bf-an'); const i = BF.i, f = stepFol(b), L = layBl(b), T = (k, t, x = '') => `<button type="button" data-bf="${k}"${x}>${t}</button>`;
  if (!l) { l = document.createElement('div'); l.id = 'bf-bar'; l.setAttribute('role', 'toolbar'); l.setAttribute('aria-label', 'Bild'); l.addEventListener('mousedown', e => e.preventDefault()); l.addEventListener('click', e => { const a = e.target.closest('[data-bf]'); if (a) bfTu(a.dataset.bf); }); document.body.append(l); }
  const li = b.fimg && (b.fimg.pos || (f === 'gb' ? 'l' : 'r')) === 'l'; l.innerHTML = [T('neu', 'Ersetzen'), i === 'f' && (f === 'tb' || f === 'gb') ? T('seite', li ? 'Nach rechts' : 'Nach links') + T('gr', f === 'gb' ? 'Kleiner' : 'Größer') : '', typeof i === 'number' ? T('vor', '←', ` title="Weiter nach vorn" aria-label="Weiter nach vorn"${i ? '' : ' disabled'}`) + T('nach', '→', ` title="Weiter nach hinten" aria-label="Weiter nach hinten"${i < Math.min(L.length, LAY_MAXB) - 1 ? '' : ' disabled'}`) + T('cap', 'Unterschrift') : '', i === 's' ? T('cap', 'Unterschrift') + T('dazu', 'Weiteres Bild') : '', T('weg', 'Entfernen')].join('');
  const r = (n.matches('img') ? n : n.querySelector('img') || n).getBoundingClientRect(), o = $('#preview').getBoundingClientRect(), y = r.top + 10; l.style.left = Math.round(Math.max(o.left + 6, Math.min(r.left + r.width / 2 - l.offsetWidth / 2, innerWidth - l.offsetWidth - 8))) + 'px'; l.style.top = Math.round(Math.max(o.top + 6, y)) + 'px';
}
async function bfErsetzen(i, file) { const b = bfB(); if (!b) return; if (hist.timer) histCommit(); if (i === 's') await handleImage(file, b); else await layBildRein(b, [file], i); ppRefresh(true); toast('Bild ersetzt', 'Rückgängig', () => { histUndo(); ppRefresh(true); }); }
function bfTu(k) {
  const b = bfB(), i = BF.i; if (!b || i == null) return; const rk = () => { histUndo(); ppRefresh(true); }, fertig = () => { changed(true); ppRefresh(); if (BF.i != null) bfNeu(); };
  if (k === 'neu') return ppBildWahl(i); if (k === 'dazu') return ppBildWahl(); if (hist.timer) histCommit();
  if (k === 'cap') { if (i === 's') { PP.auf.add('inhalt'); bfWeg(); ppPanelRender(true); const c = document.querySelector('#pp-side [data-k="cap"]'); if (c) c.focus(); return; } BF.cap = i; bfWeg(); renderPreview(); const j = FE.F.findIndex(f => f.k === `bilder.${i}.cap`); if (j >= 0) feOpen(j); return; }
  if (k === 'seite') { b.fimg.pos = (b.fimg.pos || (stepFol(b) === 'gb' ? 'l' : 'r')) === 'l' ? 'r' : 'l'; fertig(); return; } if (k === 'gr') { layWechsel(b, stepFol(b) === 'gb' ? 'tb' : 'gb'); fertig(); return; }
  if (k === 'vor' || k === 'nach') { const L = b.bilder, j = i + (k === 'vor' ? -1 : 1); if (!L[j]) return; [L[i], L[j]] = [L[j], L[i]]; BF.i = j; fertig(); return; }
  if (k === 'weg') { if (i === 's') { b.src = ''; ['w', 'h', 'assetId'].forEach(x => delete b[x]); } else if (i === 'f') delete b.fimg; else b.bilder.splice(i, 1); bfWeg(); changed(true); ppRefresh(true); toast('Bild entfernt', 'Rückgängig', rk); }
}
function bfInit() {
  const pg = $('#pages');
  pg.addEventListener('click', e => { if (!ppOn() || !e.target.closest('.pp-big') || BF.zog) return; const im = e.target.closest('.pp-big img'), h = im && im.closest('[data-bi]'), i = h ? (h.dataset.bi === 'f' ? 'f' : +h.dataset.bi) : im && im.classList.contains('pr-img') && bfB() ? 's' : null; if (i == null) { if (BF.i != null) bfWeg(); return; } bfWahl(i); });
  document.addEventListener('pointerdown', e => { if (BF.i != null && !(e.target.closest && e.target.closest('#bf-bar, .pp-big, .toast'))) bfWeg(); }, true);
  document.addEventListener('keydown', e => { if (BF.i == null || !ppOn() || ppTippt()) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); bfWeg(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); bfTu('weg'); } else if (typeof BF.i === 'number' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopPropagation(); bfTu(e.key === 'ArrowLeft' ? 'vor' : 'nach'); } }, true);
  // Mehrere Bilder: eins auf ein anderes ziehen tauscht die Plätze
  pg.addEventListener('pointerdown', e => { const h = ppOn() && !e.button && e.target.closest('.pp-big .pr-bx[data-bi]:not(.pr-leer)'); if (!h || !e.target.closest('img')) return; e.preventDefault(); BF.z = { i: +h.dataset.bi, n: h, x: e.clientX, y: e.clientY, id: e.pointerId, on: false, k: h.closest('.pp-big').offsetWidth / 1600, ziel: null }; });
  document.addEventListener('pointermove', e => { const z = BF.z; if (!z || e.pointerId !== z.id) return; const dx = e.clientX - z.x, dy = e.clientY - z.y; if (!z.on) { if (Math.hypot(dx, dy) < 7) return; z.on = true; bfWeg(); z.n.classList.add('bf-zieh'); } z.n.style.transform = `translate(${dx / z.k}px,${dy / z.k}px)`; const n = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest('.pr-bx[data-bi]:not(.pr-leer)')).find(x => x && x !== z.n); if (z.ziel !== n) { if (z.ziel) z.ziel.classList.remove('bf-ziel'); z.ziel = n || null; if (n) n.classList.add('bf-ziel'); } });
  const ende = (e, weg) => { const z = BF.z; if (!z || e.pointerId !== z.id) return; BF.z = null; if (!z.on) return; z.n.classList.remove('bf-zieh'); z.n.style.transform = ''; BF.zog = true; setTimeout(() => { BF.zog = false; }, 60); const b = bfB(); if (z.ziel) z.ziel.classList.remove('bf-ziel'); if (weg || !z.ziel || !b) return; const j = +z.ziel.dataset.bi, L = b.bilder; if (!L[j] || !L[z.i]) return; if (hist.timer) histCommit(); [L[z.i], L[j]] = [L[j], L[z.i]]; changed(true); ppRefresh(); };
  document.addEventListener('pointerup', e => ende(e)); document.addEventListener('pointercancel', e => ende(e, true));
}
/* ---------- Tabelle ---------- */
const ptWo = f => { const p = f.tz.split('.'); return p[0] === 'cols' ? { r: -1, c: +p[1] } : { r: +p[1], c: +p[2] }; };
const ptK = (r, c) => (r < 0 ? `tab.cols.${c}` : `tab.rows.${r}.${c}`);
// Nach einer Änderung neu zeichnen und in der Zelle weiterschreiben
function ptAuf(r, c) { changed(true); ppRefresh(); const i = FE.F.findIndex(f => f.k === ptK(r, c)); if (i >= 0) feOpen(i); }
function ptTu(v, wo) {
  const b = bfB(); if (!b) return; const T = layTab(b); let { r, c } = wo || (FE.f && FE.f.tz ? ptWo(FE.f) : { r: T.rows.length - 1, c: T.cols.length - 1 }); if (FE.e) feZu(true); if (hist.timer) histCommit();
  const zl = i => { if (T.rows.length >= LAY_MAXR) { toast(`Mehr als ${LAY_MAXR} Zeilen sind auf einer Folie nicht mehr zu lesen.`); return false; } T.rows.splice(i, 0, T.cols.map(() => '')); return true; }, sp = i => { if (T.cols.length >= LAY_MAXC) { toast(`Mehr als ${LAY_MAXC} Spalten passen nicht auf eine Folie.`); return false; } T.cols.splice(i, 0, ''); T.rows.forEach(x => x.splice(i, 0, '')); delete b.tabW; if (b.al) { const A = {}; Object.entries(b.al).forEach(([k, x]) => { const m = k.match(/^tab(\d)$/); A[m && +m[1] >= i ? 'tab' + (+m[1] + 1) : k] = x; }); b.al = A; } return true; };
  if (v === 'z-') { if (!zl(Math.max(0, r))) return; r = Math.max(0, r); } else if (v === 'z+') { if (!zl(r + 1)) return; r++; } else if (v === 's-') { if (!sp(c)) return; } else if (v === 's+') { if (!sp(c + 1)) return; c++; }
  else if (v === 'zx') { if (r < 0) T.cols = T.cols.map(() => ''); else if (T.rows.length > 1) T.rows.splice(r, 1); else T.rows[0] = T.cols.map(() => ''); r = Math.min(r, T.rows.length - 1); } else if (v === 'sx') { if (T.cols.length < 2) return; T.cols.splice(c, 1); T.rows.forEach(x => x.splice(c, 1)); delete b.tabW; if (b.al) { const A = {}; Object.entries(b.al).forEach(([k, x]) => { const m = k.match(/^tab(\d)$/); if (!m) A[k] = x; else if (+m[1] !== c) A['tab' + (+m[1] > c ? +m[1] - 1 : +m[1])] = x; }); b.al = A; } c = Math.min(c, T.cols.length - 1); }
  ptAuf(r, c);
}
function ptMenu(f) { const T = layTab(f.o), { r } = ptWo(f), z = (v, l, aus) => `<button type="button" class="fe-pz" data-fp="tz" data-v="${v}"${aus ? ' disabled' : ''}>${l}</button>`; return [z('z-', 'Zeile darüber', r < 0), z('z+', 'Zeile darunter'), z('s-', 'Spalte links'), z('s+', 'Spalte rechts'), '<hr>', z('zx', r < 0 ? 'Kopf leeren' : 'Zeile löschen'), z('sx', 'Spalte löschen', T.cols.length < 2)].join(''); }
function ptTaste(ev) {
  const f = FE.f, { r, c } = ptWo(f), T = layTab(f.o); if (ev.key === 'Tab' && !ev.shiftKey && r === T.rows.length - 1 && c === T.cols.length - 1) { ev.preventDefault(); if (T.rows.length >= LAY_MAXR) { feZu(); return true; } feZu(true); if (hist.timer) histCommit(); T.rows.push(T.cols.map(() => '')); ptAuf(r + 1, 0); return true; }
  if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && !ev.shiftKey && !ev.altKey && tbAtEdge(FE.e, ev.key === 'ArrowDown' ? 1 : -1)) { const i = FE.F.findIndex(x => x.k === ptK(r + (ev.key === 'ArrowDown' ? 1 : -1), c)); if (i >= 0 && !(r <= -1 && ev.key === 'ArrowUp')) { ev.preventDefault(); feOpen(i); return true; } } return false;
}
// Aus Word, Excel oder einer Webseite kopierte Tabelle füllt ab der Zelle
function ptPaste(ev, f) {
  const g = tbGrid(ev.clipboardData); if (!g) return false; let G = g.G; const W = Math.max(...G.map(r => r.length)); if (W < 2 && G.length < 2) return false; ev.preventDefault(); ev.stopPropagation(); const b = f.o, T = layTab(b); let { r, c } = ptWo(f); feZu(true); if (hist.timer) histCommit();
  if (g.hd && r === 0 && c === 0 && !T.cols.some(x => x.trim())) r = -1; if (r < 0 && g.hd) G = [G[0].map(bdStrip), ...G.slice(1)];
  const nc = Math.min(LAY_MAXC, c + W), nr = Math.min(LAY_MAXR, r + G.length); while (T.cols.length < nc) { T.cols.push(''); T.rows.forEach(x => x.push('')); } while (T.rows.length < nr) T.rows.push(T.cols.map(() => '')); delete b.tabW;
  let zu = 0; G.forEach((row, i) => row.forEach((v, j) => { const y = r + i, x = c + j; if (x >= T.cols.length || y >= T.rows.length) { if (tfStr(v).trim()) zu++; return; } if (y < 0) T.cols[x] = v; else T.rows[y][x] = v; }));
  changed(true); ppRefresh(true); toast(zu ? `Eingesetzt. ${zu} Felder hatten keinen Platz mehr (höchstens ${LAY_MAXC} Spalten und ${LAY_MAXR} Zeilen).` : 'Tabelle eingesetzt', 'Rückgängig', () => { histUndo(); ppRefresh(true); }); return true;
}
// + am rechten und unteren Rand der Tabelle, bei mehreren Bildern unten rechts
function ptGriffe(host) {
  const h = (host || document).querySelector('.pp-big'); if (!h) return; let G = h.querySelector(':scope>.pt-g'); const t = h.querySelector(':scope>.pr-slide .pr-ttab'), b = bfB(); if (!t || !b) {
    if (G) G.remove(); G = h.querySelector(':scope>.pt-b'); const n = b && stepFol(b) === 'bilder' ? layBl(b).length : 0; if (!n || n >= LAY_MAXB) { if (G) G.remove(); return; }
    if (!G) { G = document.createElement('button'); G.type = 'button'; G.className = 'pt-b'; G.innerHTML = PP_IC.bild + 'Weiteres Bild'; G.addEventListener('click', e => { e.stopPropagation(); ppBildWahl(); }); h.append(G); } return; }
  if (!G) { G = document.createElement('div'); G.className = 'pt-g'; G.innerHTML = '<button type="button" data-pt="z+" title="Zeile anfügen" aria-label="Zeile anfügen">+</button><button type="button" data-pt="s+" title="Spalte anfügen" aria-label="Spalte anfügen">+</button>'; G.addEventListener('mousedown', e => e.preventDefault()); G.addEventListener('click', e => { const a = e.target.closest('[data-pt]'); if (!a) return; e.stopPropagation(); const T = layTab(b); ptTu(a.dataset.pt, a.dataset.pt === 'z+' ? { r: T.rows.length - 1, c: 0 } : { r: -1, c: T.cols.length - 1 }); }); h.append(G); }
  const q = h.getBoundingClientRect(), r = t.getBoundingClientRect(), [z, s] = G.children; z.style.cssText = `left:${r.left - q.left}px;top:${Math.min(q.height - 24, r.bottom - q.top + 4)}px;width:${r.width}px`; s.style.cssText = `left:${Math.min(q.width - 24, r.right - q.left + 4)}px;top:${r.top - q.top}px;height:${r.height}px`; z.hidden = layTab(b).rows.length >= LAY_MAXR; s.hidden = layTab(b).cols.length >= LAY_MAXC;
}
