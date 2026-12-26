/* ================= Szenen: mit einem Tipp die passenden Werkzeuge =================
   Eine Szene ist { id, l, ic, fo, los, w: [{ k, c }] }: fo = Folie bleibt zu sehen, los = Timer läuft gleich los.
   Eigene und geänderte Szenen stehen je Klasse im Konto (state.prefs.szenen); eine geänderte Vorlage behält ihre id. */
const SZ_IC = {
  sonne: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
  stift: '<path d="M4 20l1.2-4.4L16.5 4.3a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.4 18.8z"/><path d="M14.5 6.3l3.2 3.2"/>',
  zwei: '<circle cx="7.5" cy="8.5" r="3"/><circle cx="16.5" cy="8.5" r="3"/><path d="M2.5 19c0-3.6 2-5.5 5-5.5 1.9 0 3.4.8 4.5 2.2 1.1-1.4 2.6-2.2 4.5-2.2 3 0 5 1.9 5 5.5"/>',
  gruppe: '<circle cx="12" cy="7" r="2.7"/><circle cx="5" cy="9.5" r="2.2"/><circle cx="19" cy="9.5" r="2.2"/><path d="M7 19c0-3.6 2-5.5 5-5.5s5 1.9 5 5.5M1.8 17.5c0-2.6 1.2-4 3.4-4M22.2 17.5c0-2.6-1.2-4-3.4-4"/>',
  besen: '<path d="M19.5 3.5L12.2 11M9.8 9.6l4.7 4.6c-1.4 3.7-4.4 5.8-9.9 6.3 0 0 1-1.8.8-3.3-1 .6-2.1.5-2.1.5 1.6-3.9 3.4-6.7 6.5-8.1z"/>',
  buch: '<path d="M12 6.5C10 5 7 4.5 3.5 4.5v13.5c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2V4.5C17 4.5 14 5 12 6.5zM12 6.5V20"/>', ohr: '<path d="M7 9.5a5 5 0 0 1 10 0c0 4-3.5 4.3-3.5 7.3a2.7 2.7 0 0 1-5 1.4"/><path d="M9.8 9.8a2.2 2.2 0 0 1 4.4 0c0 1.6-1.7 1.9-1.7 3.4"/>',
  apfel: '<path d="M12 7.5c-1.5-1.2-3-1.5-4.4-1C5 7.3 4 10 4.6 13c.7 3.7 2.7 7 4.9 7 1 0 1.5-.5 2.5-.5s1.5.5 2.5.5c2.2 0 4.2-3.3 4.9-7 .6-3-.4-5.7-3-6.5-1.4-.5-2.9-.2-4.4 1zM12 7.5c0-2 .8-3.7 2.5-4.5"/>', uhr: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.4 2"/>',
  kreis: '<circle cx="12" cy="4.5" r="1.9"/><circle cx="18.8" cy="8.5" r="1.9"/><circle cx="18.8" cy="15.5" r="1.9"/><circle cx="12" cy="19.5" r="1.9"/><circle cx="5.2" cy="15.5" r="1.9"/><circle cx="5.2" cy="8.5" r="1.9"/>', sprech: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12.2h5"/>',
  stern: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/>'
};
const szIc = (k, n = 26) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SZ_IC[k] || SZ_IC.stern}</svg>`;
const SZ_GS = [
  { id: 'morgen', l: 'Morgenkreis', ic: 'sonne', fo: false, w: [{ k: 'uhr', c: { art: 'a' } }, { k: 'symbol', c: { auto: false, v: 'kreis' } }, { k: 'plan' }] },
  { id: 'still', l: 'Stillarbeit', ic: 'stift', fo: true, los: true, w: [{ k: 'symbol', c: { auto: false, v: 'leise' } }, { k: 'ampel', c: { v: 'r', art: 'l' } }, { k: 'timer', c: { min: 10 } }] },
  { id: 'partner', l: 'Partnerarbeit', ic: 'zwei', fo: true, los: true, w: [{ k: 'symbol', c: { auto: false, v: 'pa' } }, { k: 'ampel', c: { v: 'y', art: 'l' } }, { k: 'timer', c: { min: 10 } }] },
  { id: 'auf', l: 'Aufräumen', ic: 'besen', fo: false, los: true, w: [{ k: 'symbol', c: { auto: false, v: 'aufr' } }, { k: 'timer', c: { min: 3 } }] }
];
const SZ_OS = [
  { id: 'still', l: 'Einzelarbeit', ic: 'stift', fo: true, los: true, w: [{ k: 'symbol', c: { auto: false, v: 'ea' } }, { k: 'timer', c: { min: 10 } }] },
  { id: 'partner', l: 'Partnerarbeit', ic: 'zwei', fo: true, los: true, w: [{ k: 'symbol', c: { auto: false, v: 'pa' } }, { k: 'timer', c: { min: 10 } }] },
  { id: 'gruppe', l: 'Gruppenarbeit', ic: 'gruppe', fo: true, los: true, w: [{ k: 'symbol', c: { auto: false, v: 'ga' } }, { k: 'timer', c: { min: 15 } }] },
  { id: 'plenum', l: 'Plenum', ic: 'sprech', fo: true, w: [{ k: 'symbol', c: { auto: false, v: 'pl' } }] }
];
const SZ_MAX = 12;
// Eine gespeicherte Szene prüfen und begrenzen (kommt aus dem Konto oder vom Companion-Gerät)
function szNorm(s) {
  if (!s || typeof s !== 'object' || !/^[\w-]{1,24}$/.test(String(s.id || ''))) return null; const zahl = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0)));
  const w = (Array.isArray(s.w) ? s.w : []).filter(x => x && TW_KINDS[x.k] && x.k !== 'bild').slice(0, 12).map(x => { const c = {}; Object.entries(x.c && typeof x.c === 'object' ? x.c : {}).slice(0, 14).forEach(([k, v]) => { if (k.length > 12) return; if (typeof v === 'string') c[k] = v.slice(0, 600); else if (typeof v === 'boolean') c[k] = v; else if (Number.isFinite(v)) c[k] = v; else if (k === 'L' && Array.isArray(v)) c[k] = v.slice(0, 12).map(q => ({ b: String(q && q.b || '').slice(0, 16), t: String(q && q.t || '').slice(0, 40), ...(q && q.z ? { z: String(q.z).slice(0, 8) } : {}), ...(q && q.ok ? { ok: 1 } : {}) })); }); return { k: x.k, c, ...(!x.f && Number.isInteger(x.s) && x.s >= 0 && x.s < 12 ? { s: x.s } : {}), ...(x.f ? { f: 1, x: zahl(x.x, -1500, 1600), y: zahl(x.y, 0, 900), w: zahl(x.w, 150, 1600), h: zahl(x.h, 110, 900) } : {}) }; });
  return { id: String(s.id), l: String(s.l || '').trim().slice(0, 24) || 'Szene', ic: SZ_IC[s.ic] ? s.ic : 'stern', fo: s.fo !== false, ...(s.los ? { los: true } : {}), w };
}
function szPrefs(p) { const O = {}; Object.entries(p && typeof p === 'object' && !Array.isArray(p) ? p : {}).slice(0, 60).forEach(([k, L]) => { if (k.length > 60 || !Array.isArray(L)) return; const N = L.map(szNorm).filter(Boolean).slice(0, SZ_MAX + 4); if (N.length) O[k] = N; }); return O; }
// Vorlagen (gegebenenfalls in der eigenen Fassung) und danach die eigenen
function szListe(kid, gs) {
  const V = gs ? SZ_GS : SZ_OS, E = ((state.prefs && state.prefs.szenen) || {})[kid] || [];
  return [...V.map(v => { const e = E.find(x => x.id === v.id); return e ? { ...e, vor: 1, neu: 1 } : { ...v, vor: 1 }; }), ...E.filter(e => !V.some(v => v.id === e.id)).map(e => ({ ...e, eigen: 1 }))];
}
function szMerke(kid, s) { const n = szNorm(s); if (!n) return null; const P = state.prefs.szenen = { ...(state.prefs.szenen || {}) }, L = (P[kid] || []).slice(), i = L.findIndex(x => x.id === n.id); if (i >= 0) L[i] = n; else { if (L.length >= SZ_MAX + 4) return null; L.push(n); } P[kid] = L; savePrefs(); return n; }
function szWeg(kid, id) { const P = state.prefs.szenen = { ...(state.prefs.szenen || {}) }; P[kid] = (P[kid] || []).filter(x => x.id !== id); if (!P[kid].length) delete P[kid]; savePrefs(); }
// Fenster zum Speichern; dasselbe am Rechner und auf dem Companion-Gerät. A = { l, ic, timer, los, da: Name der offenen Szene, eigen, neu }
const szDialogHTML = A => `<b>${A.da ? 'Szene speichern' : 'Neue Szene'}</b><p>Gemerkt werden die Werkzeuge, wie sie gerade stehen, und ob die Folie zu sehen ist.</p><label><span>Name</span><input type="text" maxlength="24" value="${esc(A.l)}" placeholder="z. B. Lesezeit" aria-label="Name der Szene" autocomplete="off"></label>
  <div class="sz-ics" role="group" aria-label="Zeichen">${Object.keys(SZ_IC).map(k => `<button type="button" data-szic="${k}" aria-pressed="${k === A.ic}" aria-label="${k}">${szIc(k, 24)}</button>`).join('')}</div>
  ${A.timer ? `<label class="sz-los"><input type="checkbox"${A.los ? ' checked' : ''}><span>Timer startet mit der Szene</span></label>` : ''}
  <div class="sz-kn">${A.da ? `<button type="button" class="pri" data-szd="ueber">„${esc(A.da)}“ ändern</button><button type="button" data-szd="neu">Als neue Szene</button>` : '<button type="button" class="pri" data-szd="neu">Speichern</button>'}${A.eigen ? '<button type="button" class="rot" data-szd="weg">Szene löschen</button>' : A.neu ? '<button type="button" data-szd="weg">Vorlage wiederherstellen</button>' : ''}<button type="button" data-szd="x">Abbrechen</button></div>`;
function szDialog(wo, cls, A, fertig) {
  const alt = wo.querySelector('.sz-dlg'); if (alt) alt.remove(); const d = el(`<div class="sz-dlg ${cls}" role="dialog" aria-label="Szene speichern"><div>${szDialogHTML(A)}</div></div>`); let ic = A.ic;
  d.addEventListener('click', e => { e.stopPropagation(); if (e.target === d) { d.remove(); return; } const z = e.target.closest('[data-szic]'); if (z) { ic = z.dataset.szic; d.querySelectorAll('[data-szic]').forEach(b => b.setAttribute('aria-pressed', String(b === z))); return; } const b = e.target.closest('[data-szd]'); if (!b) return; const a = b.dataset.szd, n = d.querySelector('input[type=text]'), l = n.value.trim(), c = d.querySelector('.sz-los input'); if ((a === 'neu' || a === 'ueber') && !l) { n.focus(); n.classList.add('fehlt'); return; } d.remove(); if (a !== 'x') fertig({ a, l, ic, los: c ? c.checked : false }); });
  d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') d.remove(); else if (e.key === 'Enter' && e.target.matches('input[type=text]')) { e.preventDefault(); d.querySelector('.pri').click(); } }); wo.appendChild(d); const n = d.querySelector('input[type=text]'); n.focus(); n.select(); return d;
}
