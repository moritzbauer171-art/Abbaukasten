
/* ================= Antwortfelder einsetzen und ändern =================
   In der Karte: Knopf „Antwortfeld“ unter der Aufgabe. Eingesetzt wird hinter der Zeile, in der der Cursor steht.
   Im Textfeld und auf dem Blatt: Feld anklicken, dann Art, Größe oder Entfernen. Auf dem Blatt lässt es sich an der Unterkante größer ziehen. */
const AF = { pop: null, z: null, alle: false };
const AF_IC = {
  linien: '<path d="M4 8h16M4 13h16M4 18h16"/>', kaestchen: '<path d="M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>', rahmen: '<rect x="4" y="5" width="16" height="14" rx="1.5"/>',
  kreuz: '<rect x="3.5" y="4" width="6.5" height="6.5" rx="1.2"/><path d="M5 7.2l1.3 1.4 2.2-2.6M13.5 7.3H21M13.5 17H21"/><rect x="3.5" y="13.8" width="6.5" height="6.5" rx="1.2"/>', tabelle: '<path d="M4 5h16v14H4zM4 10h16M12 5v14"/>' };
const afIc = k => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AF_IC[k]}</svg>`;
// Bild eines Felds im Textfeld. Es verhält sich dort wie ein großes Zeichen: löschen, ausschneiden, verschieben
function feldBild(f) {
  if (!f) return ''; const h = f.art === 'linien' ? f.n * 14 + 4 : f.art === 'kaestchen' ? f.n * 9 + 1 : f.art === 'rahmen' ? f.n * 13 : (f.kopf.some(k => k) ? 20 : 0) + f.n * 15 + 1; let src = GAP_IMG;
  if (f.art === 'tabelle') { const c = 100 / f.kopf.length, y0 = f.kopf.some(k => k) ? 20 : 0, S = f.kopf.map((_, i) => +(c * i).toFixed(2)); src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><g stroke="#8E95A3">${S.slice(1).map(x => `<line x1="${x}%" x2="${x}%" y1="0" y2="100%"/>`).join('')}${Array.from({ length: f.n + 1 }, (_, i) => `<line x1="0" x2="100%" y1="${y0 + 15 * i + .5}" y2="${y0 + 15 * i + .5}"/>`).join('')}${y0 ? '<line x1="0" x2="100%" y1=".5" y2=".5"/>' : ''}<line x1=".5" x2=".5" y1="0" y2="100%"/><line x1="100%" x2="100%" y1="0" y2="100%"/></g>${f.kopf.map((k, i) => `<svg x="${S[i]}%" width="${c.toFixed(2)}%" height="20"><text x="6" y="14" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="#5A606E">${esc(plainText(k).slice(0, 40))}</text></svg>`).join('')}</svg>`); }
  return `<img class="fld fld-${f.art}" data-fld="${esc(feldText(f))}" alt="Antwortfeld: ${esc(feldName(f))}" title="Antwortfeld: ${esc(feldName(f))}. Anklicken zum Ändern." src="${src}" style="height:${h}px">`;
}

/* ---------- Karte ---------- */
const afUnter = t => String(t || '').split('\n').filter(l => /^\s*[a-h]\)\s*\S/.test(l)).length;
function afBox(b, i, it) {
  const u = afUnter(it.text), B = (k, l, t) => `<button type="button" class="af-n" data-act="af-ein" data-i="${i}" data-v="${k}" title="${t}">${afIc(k)}<span>${l}</span></button>`;
  return `<div class="f tx-f af-set"><span>Antwortfeld einsetzen</span><div class="af-ns">${B('linien', 'Linien', 'Schreiblinien')}${B('kaestchen', 'Kästchen', 'Karierte Fläche')}${B('rahmen', 'Freie Fläche', 'Rahmen zum Zeichnen oder Schreiben')}${B('kreuz', 'Ankreuzen', 'Antworten zum Ankreuzen')}${B('tabelle', 'Tabelle', 'Kleine Tabelle zum Ausfüllen')}</div>${u > 1 ? `<label class="chk"><input type="checkbox" data-act="af-alle"${AF.alle ? ' checked' : ''}> Unter jede Teilaufgabe</label>` : ''}<small class="hint">${u > 1 ? 'Sonst kommt es' : 'Kommt'} unter die Zeile, in der der Cursor steht. Feld anklicken: Größe und Art ändern oder entfernen.${kreuzZahl(it.text) ? ' Kästchen im Text anklicken: Das ist die richtige Antwort, sichtbar nur in der Lehrerfassung.' : ''}</small></div>`;
}
const afNeu = art => (art === 'kreuz' ? '☐ \n☐ \n☐ ' : `[[${feldText({ art, n: FELD_ART[art].n, kopf: art === 'tabelle' ? ['Textstelle', 'Wirkung'] : [] })}]]`);
// Zeile hinter der Stelle pos einfügen; eine leere Zeile wird ersetzt
function afHinter(t, pos, neu) {
  t = String(t || ''); const L = t.split('\n'); let n = 0, z = L.length - 1; for (let i = 0; i < L.length; i++) { if (pos <= n + L[i].length) { z = i; break; } n += L[i].length + 1; }
  if (!L[z].trim() && L.length > 1) L.splice(z, 1, ...neu.split('\n')); else if (!t.trim()) return neu; else { while (z + 1 < L.length && (FELD_ZL.test(L[z + 1]) && FELD_ZL.test(L[z]) || KREUZ_ZL.test(L[z + 1]) && KREUZ_ZL.test(L[z]))) z++; L.splice(z + 1, 0, ...neu.split('\n')); } return L.join('\n');
}
// Unter jede Teilaufgabe, die noch keines hat
function afJede(t, neu) {
  const L = String(t || '').split('\n'), A = L.map((l, i) => (/^\s*[a-h]\)\s*\S/.test(l) ? i : -1)).filter(i => i >= 0); for (let k = A.length - 1; k >= 0; k--) { const bis = k + 1 < A.length ? A[k + 1] : L.length, S = L.slice(A[k], bis); if (S.some(l => FELD_ZL.test(l) || KREUZ_ZL.test(l))) continue; let e = bis; while (e > A[k] + 1 && !L[e - 1].trim()) e--; L.splice(e, 0, ...neu.split('\n')); } return L.join('\n');
}
// Text einer Aufgabe setzen und alle sichtbaren Felder dazu mitziehen, ohne die Karte neu zu bauen
function afSetze(bid, k, v, strukt) {
  const b = target(bid); if (!b) return; setPath(b, k, v); if (IB.el && IB.bid === bid && IB.k === k) { IB.el.innerHTML = richHTML(v, 'full'); IB.el.classList.toggle('is-empty', !v.trim()); IB.dirty = true; }
  const f = document.querySelector(`#editor [data-bid="${bid}"] [data-k="${k}"]`); if (f && f.classList.contains('rtx')) { f.innerHTML = richHTML(v, 'full'); f.classList.toggle('is-empty', !v.trim()); } if (strukt && !IB.el) changed(true); else changed(false);
}
function afEin(bid, i, art) {
  const b = target(bid), it = b && b.items && b.items[i]; if (!it) return; const k = `items.${i}.text`, el = IB.el && IB.bid === bid && IB.k === k ? IB.el : document.querySelector(`#editor [data-bid="${bid}"] [data-k="${k}"]`), s = getSelection(); let t = String(it.text || ''), pos = t.length;
  if (el && s.rangeCount && el.contains(s.anchorNode)) { const q = rtSerialize(el, { caret: s.getRangeAt(0) }); t = q.raw; if (q.end >= 0) pos = q.end; } const alle = AF.alle && afUnter(t) > 1, neu = alle ? afJede(t, afNeu(art)) : afHinter(t, pos, afNeu(art)); if (neu === t) { toast('Jede Teilaufgabe hat schon ein Antwortfeld.'); return; }
  if (hist.timer) histCommit(); afSetze(bid, k, neu, true); const e2 = IB.el && IB.bid === bid ? IB.el : document.querySelector(`#editor [data-bid="${bid}"] [data-k="${k}"]`); if (!e2) return;
  if (art === 'kreuz') { const li = [...e2.querySelectorAll('ul.ck li')].find(x => !x.textContent.trim()); if (li) { e2.focus({ preventScroll: true }); const r = document.createRange(); r.setStart(li, 0); r.collapse(true); s.removeAllRanges(); s.addRange(r); } }
  else if (!alle) { const n = [...e2.querySelectorAll('img.fld')], d = feldZahl(neu.slice(0, neu.split('\n').slice(0, Math.max(1, t.slice(0, pos).split('\n').length + 1)).join('\n').length)); const m = n[Math.max(0, d - 1)] || n[n.length - 1]; if (m && art === 'tabelle') afPop(m, { bid, k, nr: n.indexOf(m) }); }
}

/* ---------- Kleines Fenster am Feld ---------- */
function afPopZu() { if (AF.pop) { AF.pop.remove(); AF.pop = null; AF.z = null; } document.querySelectorAll('.fld.an,.af.an').forEach(n => n.classList.remove('an')); }
function afPop(anker, z) {
  afPopZu(); const b = target(z.bid), f = b && feldNr(ibGet(b, z.k), z.nr); if (!f) return; AF.z = z; const p = AF.pop = document.createElement('div'); p.className = 'af-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Antwortfeld');
  p.innerHTML = `<div class="af-pr"><div class="seg sm" role="group" aria-label="Art">${Object.entries(FELD_ART).map(([k, x]) => `<button type="button" data-afp="art" data-v="${k}" aria-pressed="${k === f.art}" title="${x.l}" aria-label="${x.l}">${afIc(k)}</button>`).join('')}</div><div class="af-zahl"><button type="button" data-afp="-" aria-label="Weniger"${f.n < 2 ? ' disabled' : ''}>−</button><output>${feldName(f)}</output><button type="button" data-afp="+" aria-label="Mehr"${f.n >= FELD_ART[f.art].mx ? ' disabled' : ''}>+</button></div></div>${f.art === 'tabelle' ? `<div class="af-sp">${f.kopf.map((k, i) => `<input class="inp" data-afk="${i}" value="${esc(k)}" placeholder="Spalte ${i + 1}" aria-label="Kopf von Spalte ${i + 1}">`).join('')}<span><button type="button" class="link" data-afp="sp+"${f.kopf.length > 4 ? ' disabled' : ''}>+ Spalte</button><button type="button" class="link" data-afp="sp-"${f.kopf.length < 3 ? ' disabled' : ''}>− Spalte</button></span></div>` : ''}<button type="button" class="link af-weg" data-afp="weg">Feld entfernen</button>`;
  document.body.append(p); afPopOrt(anker); p.addEventListener('mousedown', e => { if (!e.target.closest('input')) e.preventDefault(); });
  p.addEventListener('click', e => { const a = e.target.closest('[data-afp]'); if (!a || a.disabled) return; const v = String(ibGet(target(z.bid), z.k) || ''), g = feldNr(v, z.nr); if (!g) return afPopZu(); const w = a.dataset.afp; if (w === 'weg') { if (hist.timer) histCommit(); afSetze(z.bid, z.k, feldSetzen(v, z.nr, null), true); afPopZu(); toast('Antwortfeld entfernt.', 'Rückgängig', () => histUndo()); return; }
    if (w === '-') g.n = Math.max(1, g.n - 1); else if (w === '+') g.n = Math.min(FELD_ART[g.art].mx, g.n + 1); else if (w === 'art') { if (a.dataset.v === g.art) return; g.art = a.dataset.v; g.n = Math.min(g.n, FELD_ART[g.art].mx); g.kopf = g.art === 'tabelle' ? ['Textstelle', 'Wirkung'] : []; } else if (w === 'sp+') g.kopf.push(''); else if (w === 'sp-') g.kopf.pop(); afSetze(z.bid, z.k, feldSetzen(v, z.nr, g), false); afNach(z); });
  p.addEventListener('input', e => { const i = e.target.dataset.afk; if (i == null) return; const v = String(ibGet(target(z.bid), z.k) || ''), g = feldNr(v, z.nr); if (!g) return; g.kopf[+i] = e.target.value; afSetze(z.bid, z.k, feldSetzen(v, z.nr, g), false); });
  p.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); afPopZu(); } });
}
// Das Feld, zu dem das Fenster gehört, dort wo gerade gearbeitet wird
function afAnker(z) { if (z.blatt && !(IB.el && IB.bid === z.bid)) return ibAll(z.bid, z.k).map(x => x.querySelector(`.af[data-af="${z.nr}"]`)).find(Boolean) || null; const e = IB.el && IB.bid === z.bid && IB.k === z.k ? IB.el : document.querySelector(`#editor [data-bid="${z.bid}"] [data-k="${z.k}"]`); return e ? e.querySelectorAll('img.fld,.af[data-af]')[z.nr] || null : null; }
function afNach(z) { const zu = () => { const a = afAnker(z); if (a) afPop(a, z); else afPopZu(); }; if (z.blatt) { const w = () => { if (AF.z === z) zu(); }; setTimeout(w, 260); } else zu(); }
function afPopOrt(a) {
  const p = AF.pop; if (!p || !a) return; a.classList.add('an'); const r = a.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight; let y = r.bottom + 8; if (y + h > innerHeight - 8) y = Math.max(8, r.top - h - 8); p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + Math.min(r.width, 340) / 2 - w / 2)) + 'px'; p.style.top = y + 'px';
}
document.addEventListener('pointerdown', e => { if (AF.pop && !AF.pop.contains(e.target) && !e.target.closest('img.fld,.af[data-af]')) afPopZu(); }, true);
document.addEventListener('scroll', e => { if (AF.pop && !(e.target.nodeType === 1 && AF.pop.contains(e.target))) { const a = afAnker(AF.z); if (a) afPopOrt(a); else afPopZu(); } }, true);
document.addEventListener('click', e => {
  const im = e.target.closest && e.target.closest('img.fld'); if (im) { const el = im.closest('.rtx[data-k]'), c = im.closest('[data-bid]'); if (!el || !c || !/^items\.\d+\.(?:text|lvb|lve)$/.test(el.dataset.k)) return; e.preventDefault(); afPop(im, { bid: c.dataset.bid, k: el.dataset.k, nr: [...el.querySelectorAll('img.fld')].indexOf(im) }); return; }
  // Kästchen vor einer Antwort: richtig oder nicht
  const li = e.target.closest && e.target.closest('.rtx ul.ck>li'); if (li && e.clientX - li.getBoundingClientRect().left < 21) { li.classList.toggle('ok'); const el = li.closest('.rtx'); el.dispatchEvent(new Event('input', { bubbles: true })); }
});
document.addEventListener('input', e => { const el = e.target.closest && e.target.closest('.rtx'); if (el) el.querySelectorAll('ul.ck>li.ok').forEach(li => { if (!li.textContent.trim()) li.classList.remove('ok'); }); }, true);

/* ---------- Auf dem Blatt: größer ziehen, anklicken ---------- */
const AFZ = { d: null };
const afAuf = e => { const n = e.target.closest && e.target.closest('#pages .af[data-af]'); if (!n || !ibOK() || IB.el || BD.on) return null; const h = n.closest('[data-ib]'), c = n.closest('[data-bid]'); if (!h || !c || !/^items\.\d+\.(?:text|lvb|lve)$/.test(h.dataset.ib)) return null; return { n, z: { bid: c.dataset.bid, k: h.dataset.ib, nr: +n.dataset.af, blatt: true } }; };
const afKante = (n, e) => { const r = n.getBoundingClientRect(); return e.clientY > r.bottom - 7 && e.clientY < r.bottom + 5; };
document.addEventListener('pointermove', e => { if (AFZ.d) { const { z, y, n0, mm, px } = AFZ.d, b = target(z.bid), v = String(ibGet(b, z.k) || ''), g = feldNr(v, z.nr); if (!g) return; const n = Math.max(1, Math.min(FELD_ART[g.art].mx, n0 + Math.round((e.clientY - y) / (mm * px)))); if (n !== g.n) { AFZ.d.weit = true; g.n = n; afSetze(z.bid, z.k, feldSetzen(v, z.nr, g), false); } return; } if (e.pointerType !== 'mouse' || e.buttons) return; const a = afAuf(e); document.documentElement.classList.toggle('af-ns-an', !!(a && afKante(a.n, e))); });
document.addEventListener('pointerdown', e => { if (e.button !== 0 || e.pointerType !== 'mouse') return; const a = afAuf(e); if (!a || !afKante(a.n, e)) return; e.preventDefault(); e.stopPropagation(); const f = feldNr(ibGet(target(a.z.bid), a.z.k), a.z.nr), r = a.n.getBoundingClientRect(); if (hist.timer) histCommit(); afPopZu(); AFZ.d = { z: a.z, y: e.clientY, n0: f.n, mm: 1, px: Math.max(6, ((a.n.querySelector('.wl,tbody tr') || {}).offsetHeight || 0) * (r.width / (a.n.offsetWidth || r.width)) || r.height / f.n) }; }, true);
document.addEventListener('pointerup', () => { if (AFZ.d) { AFZ.zuletzt = AFZ.d.weit ? Date.now() : 0; AFZ.d = null; document.documentElement.classList.remove('af-ns-an'); } });
document.addEventListener('click', e => { if (Date.now() - (AFZ.zuletzt || 0) < 300) return; const a = afAuf(e); if (a && state.sel === a.z.bid) afPop(a.n, a.z); });
