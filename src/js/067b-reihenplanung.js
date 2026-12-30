/* ================= Reihenplanung =================
   Ein Ordner in „Meine Stunden“ ist eine Reihe. Der Plan dazu (state.prefs.reihen[Ordner]) kennt Leitfrage, Beginn, Ende und
   Unterrichtstage und verteilt die Stunden selbst auf die Termine: Ferien, Feiertage und ausgefallene Termine werden
   übersprungen, beim Umsortieren rücken alle Daten nach. Eine Zeile ist entweder nur geplant oder mit einer Stunde verknüpft (sid);
   Titel, Ziel und Standards kommen dann aus der Stunde.
   { frage, start, end, tage: { 1: 60, 4: 75 }, be, frei: ['2027-01-14'], L: [{ id, sid, t, z, s: [Standards], f: festes Datum, k: 'kl' }] } */
const RP = { on: false, fid: '', kl: '', sh: {}, undo: null, pop: null, q: '', timer: 0, sig: {}, syncT: 0 };
// Ferien und unterrichtsfreie Tage der allgemeinbildenden Schulen in Berlin (Ferienordnung der Senatsverwaltung, erster und letzter Tag)
const RP_BE = [['Herbstferien', '2026-10-19', '2026-10-31'], ['Weihnachtsferien', '2026-12-23', '2027-01-02'], ['Winterferien', '2027-02-01', '2027-02-06'], ['Osterferien', '2027-03-22', '2027-04-02'], ['Unterrichtsfrei', '2027-05-07', '2027-05-07'], ['Pfingstferien', '2027-05-18', '2027-05-19'], ['Sommerferien', '2027-07-01', '2027-08-14'],
  ['Herbstferien', '2027-10-11', '2027-10-23'], ['Weihnachtsferien', '2027-12-22', '2027-12-31'], ['Winterferien', '2028-01-31', '2028-02-05'], ['Osterferien', '2028-04-10', '2028-04-22'], ['Unterrichtsfrei', '2028-05-26', '2028-05-26'], ['Pfingstferien', '2028-06-01', '2028-06-02'], ['Sommerferien', '2028-07-01', '2028-08-12'],
  ['Herbstferien', '2028-10-02', '2028-10-14'], ['Weihnachtsferien', '2028-12-22', '2029-01-02'], ['Winterferien', '2029-01-29', '2029-02-03'], ['Unterrichtsfrei', '2029-03-09', '2029-03-09'], ['Osterferien', '2029-03-26', '2029-04-06'], ['Unterrichtsfrei', '2029-04-30', '2029-04-30'], ['Unterrichtsfrei', '2029-05-11', '2029-05-11'], ['Pfingstferien', '2029-05-22', '2029-05-25'], ['Sommerferien', '2029-07-01', '2029-08-11']];
const RP_WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const rpD = s => new Date(s + 'T12:00:00'), rpS = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const rpIso = s => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !isNaN(rpD(s)) ? s : '');
const rpAdd = (s, n) => { const d = rpD(s); d.setDate(d.getDate() + n); return rpS(d); };
const rpToday = () => rpS(new Date());
const rpFmt = (s, y) => { const d = rpD(s); return `${d.getDate()}.${d.getMonth() + 1}.${y ? d.getFullYear() : ''}`; };
const rpKW = s => { const d = rpD(s); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); const j = new Date(d.getFullYear(), 0, 4, 12); return 1 + Math.round(((d - j) / 864e5 - 3 + (j.getDay() + 6) % 7) / 7); };
const rpMo = s => rpAdd(s, -((rpD(s).getDay() + 6) % 7));
const RP_FT = {};
function rpFeiertage(y) {
  if (RP_FT[y]) return RP_FT[y]; const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  const o = `${y}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String(n % 31 + 1).padStart(2, '0')}`;
  return RP_FT[y] = { [y + '-01-01']: 'Neujahr', [y + '-03-08']: 'Frauentag', [rpAdd(o, -2)]: 'Karfreitag', [rpAdd(o, 1)]: 'Ostermontag', [y + '-05-01']: '1. Mai', [rpAdd(o, 39)]: 'Himmelfahrt', [rpAdd(o, 50)]: 'Pfingstmontag', [y + '-10-03']: 'Tag der Deutschen Einheit', [y + '-12-25']: 'Weihnachten', [y + '-12-26']: 'Weihnachten' };
}
// Warum an diesem Tag kein Unterricht ist: { t, a, b } oder null
function rpFrei(s, R) {
  if (R.frei.includes(s)) return { t: 'fällt aus', own: true, a: s, b: s }; if (!R.be) return null;
  const f = RP_BE.find(x => s >= x[1] && s <= x[2]); if (f) return { t: f[0], a: f[1], b: f[2] }; const t = rpFeiertage(+s.slice(0, 4))[s]; return t ? { t, a: s, b: s } : null;
}
function rpNorm(p) {
  const O = {}; Object.entries(p && typeof p === 'object' && !Array.isArray(p) ? p : {}).slice(0, 200).forEach(([fid, r]) => {
    if (!r || typeof r !== 'object') return; const tage = {}; Object.entries(r.tage && typeof r.tage === 'object' ? r.tage : {}).forEach(([d, m]) => { if (+d >= 1 && +d <= 6) tage[+d] = Math.max(15, Math.min(240, Math.round(+m) || 45)); });
    O[fid] = { u: +r.u || 0, n: String(r.n || '').slice(0, 60), kl: String(r.kl || '').slice(0, 40), frage: String(r.frage || '').slice(0, 300), start: rpIso(r.start), end: rpIso(r.end), tage, be: r.be !== false, frei: (Array.isArray(r.frei) ? r.frei : []).filter(rpIso).slice(0, 200),
      L: (Array.isArray(r.L) ? r.L : []).filter(x => x && typeof x === 'object').slice(0, 150).map(x => ({ id: String(x.id || uid()).slice(0, 40), ...(typeof x.sid === 'string' && x.sid ? { sid: x.sid } : {}), t: String(x.t || '').slice(0, 200), z: String(x.z || '').slice(0, 600), s: (Array.isArray(x.s) ? x.s : []).filter(q => typeof q === 'string').slice(0, 30), ...(rpIso(x.f) ? { f: x.f } : {}), ...(x.k === 'kl' ? { k: 'kl' } : {}) })) };
  }); return O;
}
/* Der Plan liegt in den Kontoeinstellungen. Ein anderes Gerät mit älterem Stand darf ihn nicht überschreiben: Jede Reihe trägt ihren
   Zeitstempel (u), vor dem Speichern wird der Stand im Konto dazugeholt, die jüngere Fassung gilt. reihenX merkt sich gelöschte Reihen.
   Zusätzlich bleibt eine Kopie in diesem Browser. */
const rpLS = b => (b && b.kind !== 'local' ? 'abw.reihen:' + b.key : '');
const rpSig = R => JSON.stringify({ ...R, u: 0 });
function rpStamp() { Object.entries(state.prefs.reihen || {}).forEach(([fid, R]) => { const f = state.prefs.folders.find(q => q.id === fid); if (f) { R.n = f.name; R.kl = f.klasse; } const s = rpSig(R); if (RP.sig[fid] !== s) { if (fid in RP.sig || !R.u) R.u = Math.max(Date.now(), (R.u || 0) + 1); RP.sig[fid] = s; } }); }
function rpKeep(b) { const k = rpLS(b); if (k && (state.prefs.reihen || lsGet(k))) { rpStamp(); lsSet(k, { reihen: state.prefs.reihen || {}, reihenX: state.prefs.reihenX || {} }); } }
function rpDrop(fid) { const R = state.prefs.reihen && state.prefs.reihen[fid]; if (!R) return; delete state.prefs.reihen[fid]; delete RP.sig[fid]; (state.prefs.reihenX || (state.prefs.reihenX = {}))[fid] = Math.max(Date.now(), (R.u || 0) + 1); }
function rpMerge(P, q) {
  if (!q || typeof q !== 'object') return false; const X = { ...(P.reihenX || {}) }; Object.entries(q.reihenX || {}).forEach(([k, t]) => { X[k] = Math.max(X[k] || 0, +t || 0); }); const A = P.reihen || {}, B = rpNorm(q.reihen); let ch = false;
  Object.entries(B).forEach(([fid, R]) => { if ((X[fid] || 0) >= (R.u || 0) && X[fid] || (A[fid] && (A[fid].u || 0) >= (R.u || 0))) return; A[fid] = R; RP.sig[fid] = rpSig(R); ch = true; if (!P.folders.some(f => f.id === fid) && R.n) { P.folders.push({ id: fid, klasse: KL(R.kl).id, name: R.n }); R.L.forEach(x => { if (x.sid && !P.place[x.sid]) P.place[x.sid] = fid; }); } });
  Object.keys(A).forEach(fid => { if (X[fid] && X[fid] >= (A[fid].u || 0)) { delete A[fid]; ch = true; } });
  if (Object.keys(A).length) P.reihen = A; else delete P.reihen; const K = Object.entries(X).sort((a, b) => b[1] - a[1]).slice(0, 60); if (K.length) P.reihenX = Object.fromEntries(K); return ch;
}
// Nach dem Laden der Einstellungen: Kopie aus diesem Browser dazunehmen
function rpLoaded(b) { RP.sig = {}; Object.entries(state.prefs.reihen || {}).forEach(([fid, R]) => { RP.sig[fid] = rpSig(R); }); const k = rpLS(b); RP.syncT = Date.now(); if (k && rpMerge(state.prefs, lsGet(k))) setTimeout(() => savePrefs(), 1500); }
// Vor dem Speichern: Stand im Konto dazunehmen
async function rpBefore(b) { rpStamp(); if (rpLS(b) && b.loadPrefs && Date.now() - RP.syncT > 3000) { let q = null; try { q = await b.loadPrefs(); } catch {} RP.syncT = Date.now(); if (q && b === backend && !b.prefsAlt) prAbgleich(q); if (q && b === backend && rpMerge(state.prefs, q) && RP.on) rpRender(); } rpKeep(b); }
const rpAll = () => state.prefs.reihen || (state.prefs.reihen = {});
const rpNew = () => ({ frage: '', start: '', end: '', tage: {}, be: true, frei: [], L: [] });
const rpCur = () => rpAll()[RP.fid];
const rpRow = (o = {}) => ({ id: uid(), t: '', z: '', s: [], ...o });
// Termine verteilen: { rows: [{ x, d, late, bad }], slots: Termine von Beginn bis Ende, need }
function rpPlan(R) {
  const has = !!(R.start && Object.keys(R.tage).length), fix = new Set(R.L.map(x => x.f).filter(Boolean)), rows = []; let p = R.start, prev = '';
  const next = from => { for (let i = 0, d = from; i < 500; i++, d = rpAdd(d, 1)) if (R.tage[rpD(d).getDay()] && !fix.has(d) && !rpFrei(d, R)) return d; return ''; };
  R.L.forEach(x => { let d = ''; if (x.f) { d = x.f; if (has && d >= p) p = rpAdd(d, 1); } else if (has && p) { d = next(p); p = d ? rpAdd(d, 1) : ''; } rows.push({ x, d, late: !!(d && R.end && d > R.end), bad: !!(x.f && prev && x.f < prev) }); if (d) prev = d; });
  let slots = 0; if (has && R.end && R.end >= R.start) for (let i = 0, d = R.start; d <= R.end && i < 500; i++, d = rpAdd(d, 1)) if (fix.has(d) || (R.tage[rpD(d).getDay()] && !rpFrei(d, R))) slots++;
  return { rows, has, slots, need: R.L.length };
}
// Zeilen und Ordnerinhalt abgleichen: neue Stunden des Ordners hinten anfügen, verschobene oder gelöschte lösen
function rpSync() {
  const R = rpCur(); if (!R) return; const own = state.lib.filter(d => d.klasse === RP.kl && folderOf(d.id, RP.kl) === RP.fid), ids = new Set(own.map(d => d.id)), cur = state.sheet && ids.has(state.sheet.id); let ch = false;
  R.L.forEach(x => { if (x.sid && !ids.has(x.sid) && state.lib.length) { const m = RP.sh[x.sid]; if (m && !x.t) x.t = m.title; delete x.sid; ch = true; } });
  const order = libSort() === 'neu' ? 'nr' : libSort(); sortLibList(own.filter(d => !R.L.some(x => x.sid === d.id)), RP.fid, RP.kl, order).forEach(d => { R.L.push(rpRow({ sid: d.id, t: d.title })); ch = true; });
  own.forEach(d => { const x = R.L.find(q => q.sid === d.id); if (x && x.t !== d.title) { x.t = d.title; ch = true; } }); if (ch) savePrefs(); return cur;
}
// Ziel, Standards und Umfang aus den verknüpften Stunden lesen
function rpInfo(sh) {
  const B = [...(sh.blocks || []), ...(sh.abs || []).flatMap(a => (a && a.blocks) || [])], vp = sh.meta.vp || {}, L = Number(sh.meta.lesson) || 45; let n = 0; B.forEach(b => { if (b.type === 'tasks') n += (b.items || []).filter(it => String(it.text || '').trim()).length; });
  return { title: stTitle(sh), ziel: plainText(vp.ziel || '').trim(), frage: plainText(sh.meta.frage || '').trim(), std: rlpSheetIds({ blocks: B }), abs: sh.abs ? sh.abs.length : 1, n, min: L, u: sh.updatedAt || 0, kl: sh.meta.mode === 'klausur' };
}
async function rpLoad() {
  const R = rpCur(), fid = RP.fid; if (!R || !backend) return; const need = R.L.filter(x => { if (!x.sid) return false; if (state.sheet && state.sheet.id === x.sid) { RP.sh[x.sid] = rpInfo(state.sheet); return false; } const d = state.lib.find(q => q.id === x.sid), m = RP.sh[x.sid]; return d && (!m || m.u !== d.updatedAt); }).map(x => x.sid); let i = 0;
  const work = async () => { while (i < need.length) { const id = need[i++]; try { const sh = await backend.load(id); if (sh) { const d = state.lib.find(q => q.id === id); RP.sh[id] = { ...rpInfo(normalizeSheet(sh)), u: d ? d.updatedAt : 0 }; } } catch {} } };
  await Promise.all([0, 1, 2, 3].map(work)); if (RP.on && RP.fid === fid) rpRender();
}
function rpSnap() { RP.undo = JSON.stringify({ fid: RP.fid, R: rpCur(), place: state.prefs.place }); }
function rpUndo() { if (!RP.undo) return; const o = JSON.parse(RP.undo); RP.undo = null; rpAll()[o.fid] = o.R; state.prefs.place = o.place; savePrefs(); renderTabs(); rpRender(); }

/* ---------- Öffnen, Zeichnen ---------- */
function rpOpen(fid) {
  const f = state.prefs.folders.find(x => x.id === fid); if (!f) return; if (hmS.open) homeClose(); if (state.libOpen) { state.libOpen = false; state.fMenu = null; renderLib(); }
  if (IB.el) ibClose(); closeGloss(); closeZl(); closeMenu(); RP.on = true; RP.fid = fid; RP.kl = f.klasse; RP.undo = null; const neu = !rpAll()[fid]; if (neu) { rpAll()[fid] = rpNew(); const alt = Object.entries(rpAll()).filter(([k, r]) => k !== fid && Object.keys(r.tage).length && (state.prefs.folders.find(q => q.id === k) || {}).klasse === f.klasse).pop(); if (alt) rpCur().tage = { ...alt[1].tage }; }
  rpSync(); rpRender(); rpLoad(); if (neu) savePrefs();
}
function rpNeu() { const kl = KL(state.klasse).id, f = { id: 'f-' + uid(), klasse: kl, name: 'Neue Reihe' }; state.prefs.folders.push(f); savePrefs(); rpOpen(f.id); setTimeout(() => { const i = $('#rp .rp-name'); if (i) { i.focus(); i.select(); } }, 40); }
function rpClose() { rpPopX(); RP.on = false; const r = $('#rp'); if (r) r.remove(); document.body.classList.remove('rp-on'); if (state.sheet) renderEditor(); }
const rpStd = x => { const m = x.sid && RP.sh[x.sid], a = m ? m.std : []; return { ok: a, plan: x.s.filter(i => !a.includes(i)) }; };
// nur: 'list' lässt die Einstellungen oben stehen, damit das Datum in Ruhe getippt werden kann
function rpRender(nur) {
  if (!RP.on) return; const R = rpCur(), f = state.prefs.folders.find(x => x.id === RP.fid); if (!R || !f) return rpClose();
  let box = $('#rp'); if (!box) { box = document.createElement('div'); box.id = 'rp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Reihe planen'); document.body.append(box); document.body.classList.add('rp-on'); rpBind(box); }
  const sc = box.querySelector('.rp-sc'), top = sc ? sc.scrollTop : 0, ae = document.activeElement, keep = ae && box.contains(ae) && ae.dataset.f ? { r: (ae.closest('[data-rid]') || { dataset: {} }).dataset.rid || '', f: ae.dataset.f, a: ae.selectionStart, b: ae.selectionEnd } : null;
  const P = rpPlan(R), kl = KL(RP.kl), td = rpToday(), acc = ACCENTS[kl.accent] || ACCENTS.tinte, w = Object.keys(R.tage).length;
  const nS = P.need, diff = P.slots - nS, stat = !P.has ? (nS ? `${nS} ${nS === 1 ? 'Stunde' : 'Stunden'}` : '') : `${nS} ${nS === 1 ? 'Stunde' : 'Stunden'}${R.end ? ` · ${P.slots} ${P.slots === 1 ? 'Termin' : 'Termine'} bis ${rpFmt(R.end)}` : P.rows.length && P.rows[P.rows.length - 1].d ? ` · bis ${RP_WD[rpD(P.rows[P.rows.length - 1].d).getDay()]} ${rpFmt(P.rows[P.rows.length - 1].d)}` : ''}`;
  const lage = P.has && R.end ? (diff > 0 ? `<b class="ok">${diff} ${diff === 1 ? 'Termin' : 'Termine'} noch frei</b>` : diff < 0 ? `<b class="zu">${-diff} ${diff === -1 ? 'Stunde' : 'Stunden'} zu viel</b>` : nS ? '<b class="ok">geht genau auf</b>' : '') : '';
  const nx = RP_BE.filter(x => /ferien$/.test(x[0]) && x[1] > (R.start || td)).slice(0, 2);
  let h = '', wk = '', prev = '';
  // Was zwischen zwei Terminen ausfällt
  const luecke = (a, b) => { let out = '', last = ''; for (let i = 0, d = a; d < b && i < 200; i++, d = rpAdd(d, 1)) { const q = rpFrei(d, R); if (!q || !R.tage[rpD(d).getDay()]) continue; const key = q.t + q.a; if (key === last) continue; last = key;
    out += `<li class="rp-off">${q.own ? `<span>${RP_WD[rpD(d).getDay()]} ${rpFmt(d)} fällt aus</span><button type="button" class="link" data-rp="doch" data-d="${d}">findet doch statt</button>` : `<span>${esc(q.t)} · ${q.a === q.b ? RP_WD[rpD(q.a).getDay()] + ' ' + rpFmt(q.a) : rpFmt(q.a) + ' bis ' + rpFmt(q.b)}</span>`}</li>`; } return out; };
  P.rows.forEach(({ x, d, late, bad }, i) => {
    if (d) { if (!prev || d > prev) h += luecke(prev ? rpAdd(prev, 1) : R.start || d, d); const m = rpMo(d); if (m !== wk) { wk = m; h += `<li class="rp-wk"><b>KW ${rpKW(d)}</b><span>${rpFmt(m)} bis ${rpFmt(rpAdd(m, 4))}</span></li>`; } prev = d; }
    const m = x.sid && RP.sh[x.sid], S = rpStd(x), min = m ? m.min : d ? R.tage[rpD(d).getDay()] : 0, kls = x.k === 'kl' || (m && m.kl);
    const chip = (id, ok) => { const q = rlpInfo(id); return `<span class="rp-c${ok ? ' ok' : ''}" title="${esc(q.t)}${ok ? ' · in einer Aufgabe abgedeckt' : x.sid ? ' · geplant, noch in keiner Aufgabe' : ''}">${ok ? '✓ ' : ''}${esc(q.own ? rlpShort(q.t, 26) : q.code)}${ok ? '' : `<button type="button" data-rp="std-x" data-v="${esc(id)}" aria-label="Standard entfernen">×</button>`}</span>`; };
    h += `<li class="rp-r${x.sid ? ' lk' : ''}${d && d < td ? ' alt' : ''}${d === td ? ' heute' : ''}${late || bad ? ' late' : ''}${kls ? ' kl' : ''}" data-rid="${x.id}">
      <button type="button" class="rp-grip" aria-label="Ziehen zum Umsortieren" title="Ziehen zum Umsortieren">${GRIP_SVG}</button>
      <button type="button" class="rp-d" data-rp="date" title="${bad ? 'Liegt vor der Stunde davor' : late ? 'Liegt nach dem Ende der Reihe' : x.f ? 'Festes Datum' : 'Datum ändern oder Termin ausfallen lassen'}">${d ? `<b>${RP_WD[rpD(d).getDay()]} ${rpFmt(d)}</b>` : `<b>${x.f ? rpFmt(x.f) : i + 1 + '.'}</b>`}<small>${x.f ? 'fest' : d === td ? 'heute' : min ? min + ' Min.' : 'ohne Datum'}</small></button>
      <div class="rp-m"><div class="rp-t">${kls ? '<em>Klausur</em>' : ''}${x.sid ? `<button type="button" class="rp-tl" data-rp="open">${esc((m && m.title) || x.t || 'Ohne Titel')}</button>` : `<input type="text" data-f="t" value="${esc(x.t)}" maxlength="200" placeholder="Thema der Stunde" aria-label="Thema der ${i + 1}. Stunde">`}</div>
        ${m && m.ziel ? `<p class="rp-zl" title="Stundenziel aus der Stunde">${esc(m.ziel)}</p>` : `<textarea data-f="z" rows="1" maxlength="600" placeholder="Ziel: Was können sie danach?" aria-label="Ziel der ${i + 1}. Stunde">${esc(x.z)}</textarea>`}
        <div class="rp-s${S.ok.length || S.plan.length ? '' : ' leer'}">${S.ok.map(id => chip(id, true)).join('')}${S.plan.map(id => chip(id)).join('')}<button type="button" class="rp-sa" data-rp="std">+ Standard</button></div></div>
      <div class="rp-a">${x.sid ? `<button type="button" class="btn sm" data-rp="open">Öffnen</button><small>${m ? [m.abs > 1 ? m.abs + ' Arbeitsblätter' : '', m.n ? m.n + (m.n === 1 ? ' Aufgabe' : ' Aufgaben') : 'noch ohne Aufgaben'].filter(Boolean).join(' · ') : 'lädt …'}</small>` : `<button type="button" class="btn sm" data-rp="make">Stunde anlegen</button>`}</div>
      <button type="button" class="ib rp-mn" data-rp="menu" title="Weitere Aktionen" aria-label="Weitere Aktionen">${I.more}</button></li>`;
  });
  if (P.has && R.end && diff > 0 && nS) h += luecke(prev ? rpAdd(prev, 1) : R.start, R.end);
  const all = new Set(R.L.flatMap(x => { const S = rpStd(x); return [...S.ok, ...S.plan]; })), okN = new Set(R.L.flatMap(x => rpStd(x).ok));
  const bis = !R.end && R.be && R.start ? nx.map(q => `<button type="button" class="link" data-rp="bis" data-d="${rpAdd(q[1], -1)}">bis zu den ${esc(q[0])}</button>`).join('') : '', st = `<span>${stat}</span>${lage}${all.size ? `<span>${all.size} ${all.size === 1 ? 'Standard' : 'Standards'}${okN.size && okN.size < all.size ? `, ${okN.size} schon in Aufgaben` : ''}</span>` : ''}${!P.has && nS ? '<span class="rp-hint">Trag Beginn und Unterrichtstage ein, dann stehen hier die Termine.</span>' : ''}`;
  if (nur === 'list' && box.querySelector('.rp-l')) { box.querySelector('.rp-l').innerHTML = h; box.querySelector('.rp-st').innerHTML = st; box.querySelector('.rp-bis').innerHTML = bis; box.querySelectorAll('textarea').forEach(rpGrow); return; }
  box.innerHTML = `<div class="rp-h" style="--ka:${acc.c};--kt:${acc.t}"><button type="button" class="ib" data-rp="x" title="Schließen (Esc)" aria-label="Schließen">${I.x}</button><div class="rp-ht"><small>Reihe · ${esc(kl.label)}</small><input type="text" class="rp-name" data-f="name" value="${esc(f.name)}" maxlength="60" aria-label="Name der Reihe"></div><div class="rp-hb"><button type="button" class="btn" data-rp="stds">Standards der Reihe</button><button type="button" class="btn" data-rp="print">Drucken</button><button type="button" class="btn primary" data-rp="docx">Als Word</button></div></div>
    <div class="rp-sc"><div class="rp-w"><section class="rp-k">
        <label class="f"><span>Leitfrage der Reihe</span><input type="text" data-f="frage" value="${esc(R.frage)}" maxlength="300" placeholder="z. B. Kopf oder Herz: Worauf ist beim Handeln Verlass?"></label>
        <div class="rp-kr"><label class="f"><span>Beginn</span><input type="date" data-f="start" value="${R.start}"></label><label class="f"><span>Ende <em class="opt">optional</em></span><input type="date" data-f="end" value="${R.end}"${R.start ? ` min="${R.start}"` : ''}></label>
          <div class="f rp-wd"><span>Unterrichtstage</span><div>${[1, 2, 3, 4, 5].map(n => `<span class="rp-wt${R.tage[n] ? ' on' : ''}"><button type="button" data-rp="tag" data-n="${n}" aria-pressed="${!!R.tage[n]}">${RP_WD[n]}</button>${R.tage[n] ? `<input type="number" data-f="min${n}" min="15" max="240" step="5" value="${R.tage[n]}" aria-label="Minuten am ${RP_WD[n]}"><small>Min.</small>` : ''}</span>`).join('')}</div></div></div>
        <div class="rp-kf"><label class="chk"><input type="checkbox" data-f="be"${R.be ? ' checked' : ''}>Berliner Ferien und Feiertage überspringen</label><span class="rp-bis">${bis}</span></div>
      </section>
      <div class="rp-st">${st}</div>
      <ol class="rp-l">${h}</ol>
      <div class="rp-n"><input type="text" data-f="neu" maxlength="200" placeholder="${nS ? 'Nächste Stunde: Thema eintragen, Enter' : 'Erste Stunde: Thema eintragen, Enter. Eine ganze Liste kannst du einfügen.'}" aria-label="Neue Stunde"></div>
      ${nS ? '<p class="hint rp-tip">Ziehen sortiert um, die Termine rücken nach. Fällt eine Stunde aus, klick auf ihr Datum.</p>' : ''}</div></div>`;
  box.querySelector('.rp-sc').scrollTop = top; box.querySelectorAll('textarea').forEach(rpGrow);
  if (keep) { const r = keep.r ? box.querySelector(`[data-rid="${keep.r}"]`) : box, n = r && r.querySelector(`[data-f="${keep.f}"]`); if (n) { n.focus({ preventScroll: true }); try { if (keep.a != null) n.setSelectionRange(keep.a, keep.b); } catch {} } }
}
function rpGrow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
function rpFocus(rid, f, end) { const n = $(`#rp [data-rid="${rid}"] [data-f="${f}"]`); if (n) { n.focus(); if (end) n.setSelectionRange(n.value.length, n.value.length); } }
const rpSave = () => { rpKeep(backend); clearTimeout(RP.timer); RP.timer = setTimeout(savePrefs, 500); };

/* ---------- Bedienung ---------- */
// Eingefügte Liste: je Zeile eine Stunde, „Thema – Ziel“ oder „Thema <Tab> Ziel“
function rpLines(t) {
  return String(t || '').replace(/\r/g, '').split('\n').map(x => x.replace(/^\s*(?:[-–•*]|(?:Stunde\s*)?\d{1,2}(?:\/\d{1,2})?\s*[.):])\s*/i, '').trim()).filter(Boolean).slice(0, 80).map(x => { const m = x.match(/^(.{3,}?)(?:\t+|\s+[–—]\s+|\s*\|\s*|:\s+(?=(?:Die|Ziel|SuS)\b))(.+)$/); return { t: deQuoteStr((m ? m[1] : x).trim()).slice(0, 200), z: m ? deQuoteStr(m[2].replace(/^Ziel:\s*/, '').trim()).slice(0, 600) : '' }; });
}
function rpBind(box) {
  box.addEventListener('click', rpClick);
  box.addEventListener('input', e => {
    const t = e.target, k = t.dataset.f, R = rpCur(); if (!k || !R) return; const x = t.closest('[data-rid]') && R.L.find(q => q.id === t.closest('[data-rid]').dataset.rid);
    if (k === 't' && x) x.t = t.value; else if (k === 'z' && x) { x.z = t.value; rpGrow(t); } else if (k === 'frage') R.frage = t.value; else if (k === 'name') { const f = state.prefs.folders.find(q => q.id === RP.fid); if (t.value.trim()) f.name = t.value.trim(); } else return; rpSave();
  });
  box.addEventListener('change', e => {
    const t = e.target, k = t.dataset.f, R = rpCur(); if (!k || !R) return;
    if (k === 'start' || k === 'end') { const v = rpIso(t.value); if (t.value && +t.value.slice(0, 4) < 2000) return; R[k] = v; savePrefs(); rpRender('list'); return; } else if (k === 'be') R.be = t.checked; else if (/^min\d$/.test(k)) R.tage[+k[3]] = Math.max(15, Math.min(240, Math.round(+t.value) || 45)); else return;
    savePrefs(); rpRender();
  });
  box.addEventListener('keydown', rpKeys);
  box.addEventListener('paste', e => { const t = e.target, k = t.dataset.f; if (k !== 't' && k !== 'neu') return; const N = rpLines(e.clipboardData && e.clipboardData.getData('text/plain')); if (N.length < 2) return; e.preventDefault(); const R = rpCur(); rpSnap(); const rid = (t.closest('[data-rid]') || { dataset: {} }).dataset.rid, i = R.L.findIndex(q => q.id === rid);
    if (i >= 0 && !t.value.trim()) { Object.assign(R.L[i], N[0]); R.L.splice(i + 1, 0, ...N.slice(1).map(rpRow)); } else R.L.splice(i >= 0 ? i + 1 : R.L.length, 0, ...N.map(rpRow)); savePrefs(); rpRender(); toast(`${N.length} Stunden übernommen`, 'Rückgängig', rpUndo); });
  box.addEventListener('focusout', e => { if (e.target.dataset.f === 'neu' && e.target.value.trim() && RP.on) rpAddRow(e.target.value, false); });
  box.addEventListener('pointerdown', rpDrag);
  document.addEventListener('pointerdown', e => { if (RP.pop && !e.target.closest('#rp-pop')) rpPopX(); }, true);
}
function rpAddRow(t, focus) { const R = rpCur(), v = t.trim(); if (!v || !R) return; const i = $('#rp [data-f="neu"]'); if (i) i.value = ''; R.L.push(rpRow({ t: v })); savePrefs(); rpRender(); if (focus) { const n = $('#rp [data-f="neu"]'); if (n) { n.focus(); n.scrollIntoView({ block: 'nearest' }); } } }
function rpKeys(e) {
  const t = e.target, k = t.dataset.f, R = rpCur(); if (!k || e.isComposing) return;
  if ((k === 't' || k === 'neu') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { const F = [...document.querySelectorAll('#rp [data-f="t"],#rp [data-f="neu"]')], n = F[F.indexOf(t) + (e.key === 'ArrowDown' ? 1 : -1)]; if (n) { e.preventDefault(); n.focus(); } return; }
  if (e.key === 'Enter' && k === 'neu') { e.preventDefault(); rpAddRow(t.value, true); return; }
  const li = t.closest('[data-rid]'), i = li ? R.L.findIndex(q => q.id === li.dataset.rid) : -1; if (k !== 't' || i < 0) return;
  if (e.key === 'Enter') { e.preventDefault(); const n = rpRow(); R.L.splice(i + 1, 0, n); savePrefs(); rpRender(); rpFocus(n.id, 't'); }
  else if (e.key === 'Backspace' && !t.value && !R.L[i].z && !R.L[i].s.length && !R.L[i].f) { e.preventDefault(); const p = R.L[i - 1]; R.L.splice(i, 1); savePrefs(); rpRender(); if (p) rpFocus(p.id, 't', true); }
}
function rpPopX() { if (RP.pop) RP.pop.remove(); RP.pop = null; document.querySelectorAll('#rp [aria-expanded="true"]').forEach(b => b.removeAttribute('aria-expanded')); }
function rpPop(at, html, w = 240) {
  rpPopX(); const p = document.createElement('div'); p.id = 'rp-pop'; p.innerHTML = html; p.style.width = Math.min(w, innerWidth - 16) + 'px'; $('#rp').append(p); RP.pop = p; at.setAttribute('aria-expanded', 'true'); p.dataset.rid = at.closest('[data-rid]').dataset.rid;
  const r = at.getBoundingClientRect(); p.style.left = Math.max(8, Math.min(r.left, innerWidth - p.offsetWidth - 8)) + 'px'; p.style.top = (r.bottom + p.offsetHeight + 8 > innerHeight ? Math.max(8, r.top - p.offsetHeight - 6) : r.bottom + 6) + 'px'; const f = p.querySelector('input,button'); if (f) f.focus({ preventScroll: true });
}
function rpStdList(x) {
  const fach = fachKey(RP.kl), cat = RLP_BY[fach], ph = rlpPhase(RP.kl), q = RP.q.trim().toLowerCase(), M = rlpMap(), has = new Set(x.s), hit = id => { const i = rlpInfo(id); return rlpHit(q, (i.code + ' ' + i.t + ' ' + (i.g ? i.g.name + ' ' + (RLP_KW[i.g.k] || '') : '')).toLowerCase()); };
  const ids = [...(cat && ph !== 'own' ? cat[ph].groups.flatMap(g => g.items.map((_, j) => `${ph}:${g.k}${j + 1}`)) : []), ...rlpOwnList(fach).map(t => '~' + t)].filter(id => M[id] || id[0] === '~');
  const sug = q ? [] : rlpSuggest({ text: x.t + ' ' + x.z }, ph === 'own' ? 'own' : ph); const L = (q ? ids.filter(hit) : [...new Set([...x.s, ...sug, ...ids])]).slice(0, 40);
  return (L.map(id => { const i = rlpInfo(id); return `<button type="button" class="rp-si" data-rp="std-t" data-v="${esc(id)}" aria-pressed="${has.has(id)}"><code>${esc(i.own ? 'eigen' : i.code)}</code><span>${esc(i.t)}</span></button>`; }).join('') || '<p class="hint">Nichts gefunden.</p>') + (q.length > 3 ? `<button type="button" class="rp-si neu" data-rp="std-n"><code>neu</code><span>„${esc(RP.q.trim())}“ als eigenen Standard anlegen</span></button>` : '');
}
async function rpClick(e) {
  const a = e.target.closest('[data-rp]'); if (!a) return; const k = a.dataset.rp, R = rpCur(); if (!R) return; const rid = (a.closest('[data-rid]') || { dataset: {} }).dataset.rid, i = R.L.findIndex(q => q.id === rid), x = R.L[i], redo = () => { savePrefs(); rpRender(); };
  if (k === 'x') return rpClose();
  if (k === 'tag') { const n = +a.dataset.n; if (R.tage[n]) delete R.tage[n]; else { const Z = zeitenOf(KL(RP.kl).school).filter(z => z.s && z.e); R.tage[n] = Object.values(R.tage)[0] || (Z.length ? hm(Z[0].e) - hm(Z[0].s) : 45); } return redo(); }
  if (k === 'bis') { R.end = a.dataset.d; return redo(); }
  if (k === 'doch') { R.frei = R.frei.filter(d => d !== a.dataset.d); return redo(); }
  if (k === 'stds') return openRlpDlg('folder', RP.fid);
  if (k === 'print') return rpPrint(); if (k === 'docx') return rpDocx(); if (!x) return;
  if (k === 'open') { const id = x.sid; rpClose(); if (!state.sheet || state.sheet.id !== id) { if (!await openById(id)) return; } rpFill(x, R); if (isNarrow()) setView('preview'); return; }
  if (k === 'make') return rpMake(x);
  if (k === 'date') { const d = (rpPlan(R).rows[i] || {}).d; return rpPop(a, `<button type="button" data-rp="aus"${d && !x.f ? '' : ' disabled'}>Termin fällt aus, alles rückt nach</button><label class="f"><span>Festes Datum</span><input type="date" data-pf value="${x.f || d || ''}"></label>${x.f ? '<button type="button" data-rp="auto">Wieder automatisch einreihen</button>' : ''}`, 260); }
  if (k === 'aus') { const d = (rpPlan(R).rows[i] || {}).d; if (!d) return; rpPopX(); rpSnap(); R.frei.push(d); redo(); toast(`${RP_WD[rpD(d).getDay()]} ${rpFmt(d)} fällt aus. Alles rückt um einen Termin.`, 'Rückgängig', rpUndo); return; }
  if (k === 'auto') { delete x.f; rpPopX(); return redo(); }
  if (k === 'menu') return rpPop(a, `<button type="button" data-rp="up"${i ? '' : ' disabled'}>Nach oben</button><button type="button" data-rp="down"${i < R.L.length - 1 ? '' : ' disabled'}>Nach unten</button><button type="button" data-rp="ins">Stunde darüber einfügen</button>${x.sid ? '' : `<button type="button" data-rp="kl">${x.k === 'kl' ? 'Keine Klausur' : 'Als Klausur markieren'}</button>`}<button type="button" class="danger" data-rp="del">${x.sid ? 'Aus der Reihe nehmen' : 'Löschen'}</button>`);
  if (k === 'up' || k === 'down') { const j = i + (k === 'up' ? -1 : 1); [R.L[i], R.L[j]] = [R.L[j], R.L[i]]; rpPopX(); return redo(); }
  if (k === 'ins') { const n = rpRow(); R.L.splice(i, 0, n); rpPopX(); redo(); rpFocus(n.id, 't'); return; }
  if (k === 'kl') { if (x.k) delete x.k; else x.k = 'kl'; rpPopX(); return redo(); }
  if (k === 'del') { rpPopX(); rpSnap(); R.L.splice(i, 1); if (x.sid) { setPlace(x.sid, ''); renderTabs(); } redo(); toast(x.sid ? `„${x.t || 'Stunde'}“ liegt jetzt ohne Ordner` : 'Stunde aus dem Plan gelöscht', 'Rückgängig', rpUndo); return; }
  if (k === 'std') { RP.q = ''; rpPop(a, `<input class="inp" type="search" data-sq placeholder="Suchen, z. B. Drama, erörtern" aria-label="Standards durchsuchen"><div class="rp-sl">${rpStdList(x)}</div>`, 420); return; }
  if (k === 'std-x') { x.s = x.s.filter(q => q !== a.dataset.v); return redo(); }
  if (k === 'std-t' || k === 'std-n') { let id = a.dataset.v; if (k === 'std-n') { const t = rlpClean(RP.q), fach = fachKey(RP.kl); if (!t) return; if (!state.prefs.rlpOwn) state.prefs.rlpOwn = {}; state.prefs.rlpOwn[fach] = [...new Set([...rlpOwnList(fach), t])]; id = '~' + t; RP.q = ''; const s = RP.pop.querySelector('[data-sq]'); if (s) s.value = ''; } x.s = x.s.includes(id) ? x.s.filter(q => q !== id) : [...x.s, id].sort(rlpCmp);
    const p = RP.pop, l = p.querySelector('.rp-sl'), st = l.scrollTop; RP.pop = null; redo(); $('#rp').append(p); RP.pop = p; l.innerHTML = rpStdList(x); l.scrollTop = st; return; }
}
document.addEventListener('input', e => { if (!RP.pop || !e.target.matches || !e.target.matches('#rp-pop [data-sq]')) return; RP.q = e.target.value; const R = rpCur(), x = R.L.find(q => q.id === RP.pop.dataset.rid); if (x) RP.pop.querySelector('.rp-sl').innerHTML = rpStdList(x); });
document.addEventListener('change', e => { if (!RP.pop || !e.target.matches || !e.target.matches('#rp-pop [data-pf]')) return; const R = rpCur(), x = R.L.find(q => q.id === RP.pop.dataset.rid), v = rpIso(e.target.value); if (!x || !v || +v.slice(0, 4) < 2000) return; x.f = v; savePrefs(); rpRender('list'); });
document.addEventListener('keydown', e => { if (!RP.on || e.key !== 'Escape' || state.dlg) return; e.preventDefault(); e.stopPropagation(); if (RP.pop) { const r = RP.pop.dataset.rid; rpPopX(); const g = $(`#rp [data-rid="${r}"] .rp-d`); if (g) g.focus(); } else { if (document.activeElement) document.activeElement.blur(); rpClose(); } }, true);
// Ziehen am Griff, mit Maus und Finger: Die Zeile hängt am Zeiger, die anderen rücken zur Seite und zeigen die Lücke
function rpDrag(e) {
  const g = e.target.closest('.rp-grip'); if (!g || e.button) return; e.preventDefault(); const li = g.closest('.rp-r'), box = $('#rp .rp-sc'), rows = [...document.querySelectorAll('#rp .rp-r')], from = rows.indexOf(li), y0 = e.clientY, s0 = box.scrollTop; let to = from, y = y0, raf = 0, on = false;
  const M = rows.map(r => { const q = r.getBoundingClientRect(); return { r, a: q.top + s0, h: q.height }; }), me = M[from], H = me.h + 7, O = M.filter(q => q !== me).map(q => ({ ...q, a: q.a > me.a ? q.a - H : q.a }));
  const paint = () => {
    raf = 0; const v = box.getBoundingClientRect(), d = y < v.top + 60 ? -(v.top + 60 - y) / 4 : y > v.bottom - 60 ? (y - v.bottom + 60) / 4 : 0; if (d) box.scrollTop += d; const dy = y - y0 + box.scrollTop - s0; li.style.translate = `0 ${dy}px`;
    const top = me.a + dy; let best = 1e9; for (let k = 0; k <= O.length; k++) { const at = k < O.length ? O[k].a : O.length ? O[k - 1].a + O[k - 1].h + 7 : me.a, w = Math.abs(top - at); if (w < best) { best = w; to = k; } }
    M.forEach((q, i) => { if (q !== me) q.r.style.translate = i > from && i <= to ? `0 ${-H}px` : i < from && i >= to ? `0 ${H}px` : '0 0'; }); if (d) raf = requestAnimationFrame(paint);
  };
  const move = ev => { y = ev.clientY; if (!on) { if (Math.abs(y - y0) < 4) return; on = true; li.classList.add('drag'); box.querySelector('.rp-l').classList.add('zieh'); } ev.preventDefault(); if (!raf) raf = requestAnimationFrame(paint); };
  const end = ev => {
    cancelAnimationFrame(raf); g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', end); g.removeEventListener('pointercancel', end); if (!on) return; const A = new Map(rows.map(r => [r.dataset.rid, r.getBoundingClientRect().top]));
    const R = rpCur(); if (ev.type !== 'pointercancel' && to !== from) { const [x] = R.L.splice(from, 1); R.L.splice(to, 0, x); savePrefs(); } rpRender();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('#rp .rp-r').forEach(r => { const d = (A.get(r.dataset.rid) ?? r.getBoundingClientRect().top) - r.getBoundingClientRect().top; if (Math.abs(d) > 1) r.animate({ translate: [`0 ${d}px`, '0 0'] }, { duration: 240, easing: 'cubic-bezier(.25,1,.5,1)' }); });
  };
  try { g.setPointerCapture(e.pointerId); } catch {} g.addEventListener('pointermove', move); g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
}

/* ---------- Verbindung zur Stunde ---------- */
const rpDatum = id => { const h = rpWhere(id); return h && h.d ? rpFmt(h.d, true) : ''; };
// In welcher Reihe und an welcher Stelle steht diese Stunde?
function rpWhere(id) { for (const [fid, R] of Object.entries((state.prefs && state.prefs.reihen) || {})) { const i = R.L.findIndex(x => x.sid === id); if (i < 0) continue; const f = state.prefs.folders.find(q => q.id === fid); if (f && folderOf(id, f.klasse) === fid) return { fid, f, i, n: R.L.length, d: rpPlan(R).rows[i].d, R, x: R.L[i] }; } return null; }
// Beim Öffnen aus dem Plan: Ziel, Datum und Länge in die Stunde übernehmen, wenn dort noch nichts steht
function rpFill(x, R) {
  const sh = state.sheet; if (!sh || sh.id !== x.sid) return; const vp = vpOf(), d = (rpPlan(R).rows[R.L.indexOf(x)] || {}).d; let ch = false; if (x.z.trim() && !String(vp.ziel || '').trim()) { vp.ziel = x.z.trim(); ch = true; } if (d && vp.datum !== rpFmt(d, true) && (!String(vp.datum || '').trim() || vp.rp === vp.datum)) { vp.datum = vp.rp = rpFmt(d, true); ch = true; } if (ch) changed(true);
}
async function rpMake(x) {
  const R = rpCur(), kl = RP.kl, d = (rpPlan(R).rows[R.L.indexOf(x)] || {}).d, sh = x.k === 'kl' ? tplSheet((tplsFor(kl).find(t => isKlausurTpl(t.k)) || { k: 'leer' }).k, kl) : blankSheet(nextNr(kl), kl); if (savePending) await saveNow();
  if (x.t.trim()) sh.meta.title = x.t.trim(); sh.meta.vp = { ...(sh.meta.vp || {}), ...(x.z.trim() ? { ziel: x.z.trim() } : {}), ...(d ? { datum: rpFmt(d, true), rp: rpFmt(d, true) } : {}) }; if (d && R.tage[rpD(d).getDay()]) sh.meta.lesson = String(R.tage[rpD(d).getDay()]);
  x.sid = sh.id; setPlace(sh.id, RP.fid); savePrefs(); rpClose(); openSheet(sh, { edit: true }); saveNow(); toast('Stunde angelegt. Titel, Ziel und Datum kommen aus dem Plan.');
}
// Zeile unter der Zeit der Stunde: zurück zur Reihe
function rpStartHTML() { if (isBasis() || !state.sheet) return ''; const h = rpWhere(state.sheet.id); if (!h) return ''; const S = rpStd(h.x).plan; return `<button type="button" class="sv-rp" data-act="rp-open" data-fid="${esc(h.fid)}"><i style="background:${(ACCENTS[KL(h.f.klasse).accent] || ACCENTS.tinte).c}"></i><span><b>${esc(h.f.name)}</b> · Stunde ${h.i + 1} von ${h.n}${h.d ? ` · ${RP_WD[rpD(h.d).getDay()]} ${rpFmt(h.d)}` : ''}${S.length ? `<small>Geplant, noch in keiner Aufgabe: ${esc(S.slice(0, 4).map(id => { const q = rlpInfo(id); return q.own ? rlpShort(q.t, 30) : q.code; }).join(', '))}${S.length > 4 ? ' …' : ''}</small>` : ''}</span><em>Reihe öffnen ›</em></button>`; }
// Die nächsten Termine aus allen Reihen (Startseite)
function rpNext(n = 4) {
  if (!state.prefs || !state.prefs.reihen) return []; const td = rpToday(), lim = rpAdd(td, 21), L = [];
  Object.entries(state.prefs.reihen).forEach(([fid, R]) => { const f = state.prefs.folders.find(q => q.id === fid); if (!f || !KLASSEN.some(k => k.id === f.klasse)) return; rpPlan(R).rows.forEach(({ x, d }) => { if (d >= td && d <= lim && d) { const l = x.sid && state.lib.find(q => q.id === x.sid); L.push({ d, fid, f, sid: l ? x.sid : '', t: (l && l.title) || x.t || 'noch ohne Thema' }); } }); });
  return L.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0).slice(0, n);
}
function rpHomeHTML() {
  if (isBasis()) return ''; const L = rpNext(); if (!L.length) return ''; const td = rpToday(), mo = rpAdd(td, 1);
  return `<section class="hm-sec hm-card hm-rp" aria-labelledby="hm-rp"><div class="hm-sec-h"><h2 id="hm-rp">Als Nächstes</h2></div><ol class="hm-rec">${L.map(x => { const k = KL(x.f.klasse), a = ACCENTS[k.accent] || ACCENTS.tinte; return `<li><button type="button" data-hm="${x.sid ? 'open' : 'rp'}" data-id="${esc(x.sid)}" data-fid="${esc(x.fid)}" style="--ka:${a.c}"><span class="hm-rec-t"><em>${x.d === td ? 'heute' : x.d === mo ? 'morgen' : RP_WD[rpD(x.d).getDay()] + ' ' + rpFmt(x.d)}</em><b>${esc(x.t)}</b></span><span class="hm-rec-m"><i></i>${esc(k.label)} · ${esc(x.f.name)}</span><time>${x.sid ? '' : 'nur geplant'}</time></button></li>`; }).join('')}</ol></section>`;
}

/* ---------- Drucken und Word ---------- */
function rpOut() {
  const R = rpCur(), f = state.prefs.folders.find(x => x.id === RP.fid), kl = KL(RP.kl), P = rpPlan(R), last = [...P.rows].reverse().find(r => r.d);
  return { R, name: f.name, kl, sub: [kl.course || kl.label, kl.school, P.has && P.rows.length ? `${rpFmt(P.rows[0].d || R.start, true)} bis ${rpFmt((last && last.d) || R.end || R.start, true)}` : '', `${R.L.length} ${R.L.length === 1 ? 'Stunde' : 'Stunden'}`].filter(Boolean).join(' · '),
    rows: P.rows.map(({ x, d }, i) => { const m = x.sid && RP.sh[x.sid], S = rpStd(x), ids = [...S.ok, ...S.plan].sort(rlpCmp); return { no: i + 1, d: d ? `${RP_WD[rpD(d).getDay()]}, ${rpFmt(d, true)}` : '', min: m ? m.min : d ? R.tage[rpD(d).getDay()] || '' : '', t: (x.k === 'kl' || (m && m.kl) ? 'Klausur: ' : '') + ((m && m.title) || x.t || ''), fr: (m && m.frage) || '', z: (m && m.ziel) || x.z, s: ids.map(id => { const q = rlpInfo(id); return q.own ? q.t : q.code; }), ids }; }) };
}
function rpPrint() {
  const o = rpOut(), ids = [...new Set(o.rows.flatMap(r => r.ids))].sort(rlpCmp).map(rlpInfo).filter(q => !q.own && !q.unk);
  printHTML('Reihenplan', `<h1>${esc(o.name)}</h1><p class="m">${esc(o.sub)}</p>${o.R.frage.trim() ? `<p><b>Leitfrage:</b> ${esc(o.R.frage)}</p>` : ''}<table><thead><tr><th style="width:6mm">Nr.</th><th style="width:28mm">Datum</th><th>Thema der Stunde</th><th>Ziel</th><th style="width:44mm">Standards</th></tr></thead><tbody>${o.rows.map(r => `<tr><td>${r.no}</td><td>${esc(r.d)}${r.min ? `<small>${r.min} Min.</small>` : ''}</td><td><b>${esc(r.t)}</b>${r.fr ? `<small>${esc(r.fr)}</small>` : ''}</td><td>${esc(r.z)}</td><td>${esc(r.s.join(', '))}</td></tr>`).join('')}</tbody></table>${ids.length ? `<p class="m" style="margin-top:4mm">${ids.map(q => `<b>${esc(q.code)}</b> ${esc(q.t)}`).join('<br>')}</p>` : ''}`);
}
async function rpDocx() {
  if (busy) return; busy = true;
  try {
    overlay('Reihenplan wird erstellt …'); await loadScript(LIBS.zip); const o = rpOut(), A = (ACCENTS[o.kl.accent] || ACCENTS.tinte).c.slice(1).toUpperCase(), GREY = '5A606E', PW = TW(267), ws = [12, 32, 78, 92, 53].map(TW);
    const bd = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(x => LINE(x, 4, 'B7BCC6')).join(''), Pp = (r, q = {}) => xp(r, { line: 252, ...q }), cell = (xml, w, q = {}) => xtc(xml || xp(''), { w, ...q }), parts = [];
    parts.push(Pp(xr(o.name, { b: 1, sz: 30, color: A }), { after: 40 }), Pp(xr(o.sub, { sz: 19, color: GREY }), { after: 80 })); if (o.R.frage.trim()) parts.push(Pp(xr('Leitfrage  ', { b: 1, sz: 20, color: A }) + xr(o.R.frage.trim(), { sz: 20 }), { after: 120 }));
    const head = xtr(['Nr.', 'Datum', 'Thema der Stunde', 'Ziel', 'Standards'].map((h, i) => cell(Pp(xr(h, { b: 1, sz: 18, color: 'FFFFFF' })), ws[i], { shd: A })).join(''), { header: 1, cant: 1 });
    const body = o.rows.map(r => xtr([Pp(xr(String(r.no), { sz: 18 })), Pp(xr(r.d || ' ', { b: 1, sz: 18 })) + (r.min ? Pp(xr(r.min + ' Min.', { sz: 16, color: GREY })) : ''), Pp(xr(r.t || ' ', { b: 1, sz: 18 })) + (r.fr ? Pp(xr(r.fr, { sz: 17, color: GREY })) : ''), Pp(xr(r.z || ' ', { sz: 18 })), Pp(xr(r.s.join(', ') || ' ', { sz: 17 }))].map((x, i) => cell(x, ws[i])).join(''), { cant: 1 })).join('');
    parts.push(xtbl(ws, head + body, bd)); const ids = [...new Set(o.rows.flatMap(r => r.ids))].sort(rlpCmp).map(rlpInfo).filter(q => !q.own && !q.unk);
    if (ids.length) { parts.push(Pp(xr('Standards aus dem Rahmenlehrplan', { b: 1, sz: 21, color: A }), { before: 200, after: 30, keepNext: true })); ids.forEach(q => parts.push(Pp(xr(q.code + '  ', { b: 1, sz: 17 }) + xr(q.t, { sz: 17 }), { after: 20 }))); }
    const blob = await docxQuer(parts, 'Reihenplan: ' + o.name); overlay(''); await deliver('Reihenplan_' + slug(o.name) + '.docx', blob);
  } catch (err) { console.error(err); overlay(''); toast('Der Reihenplan ließ sich nicht erstellen. Bitte erneut versuchen.'); } finally { overlay(''); busy = false; }
}

