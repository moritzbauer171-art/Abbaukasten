/* ================= Tagesplan mit Bildern: einmal je Wochentag anlegen, danach steht er jeden Tag von selbst da =================
   Im Konto: state.prefs.tagplan[Klasse][Wochentag 1–7] = [{ b: Bild, t: Text, z: Uhrzeit }]. Wie weit der Tag ist, merkt sich nur dieser Browser. */
const PL_B = {
  kreis: ['Morgenkreis', TW_KREIS], deutsch: ['Deutsch', '🔤'], mathe: ['Mathe', '🧮'], sach: ['Sachunterricht', '🔍'], englisch: ['Englisch', '🗣️'], kunst: ['Kunst', '🎨'], musik: ['Musik', '🎵'], sport: ['Sport', '⚽'], schwimmen: ['Schwimmen', '🏊'], werken: ['Werken', '🔨'], reli: ['Religion', '🕊️'], ethik: ['Ethik', '🤝'],
  lesen: ['Lesezeit', '📖'], schreiben: ['Schreibzeit', '✏️'], frei: ['Freiarbeit', '🧩'], wplan: ['Wochenplan', '✅'], computer: ['Computer', '💻'], buch: ['Bücherei', '📚'], rat: ['Klassenrat', '💬'], test: ['Test', '📝'],
  essen: ['Frühstück', '🥪'], pause: ['Hofpause', '🌳'], mittag: ['Mittagessen', '🍽️'], ausflug: ['Ausflug', '🚌'], garten: ['Schulgarten', '🌱'], geb: ['Geburtstag', '🎂'], auf: ['Aufräumen', '🧹'], haus: ['Hausaufgaben', '🎒'], ende: ['Nach Hause', '🏠'], stern: ['Überraschung', '⭐']
};
const PL_TAG = ['', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'], plHeute = () => new Date().getDay() || 7;
const plListe = L => (Array.isArray(L) ? L : []).slice(0, 12).map(x => ({ b: PL_B[x && x.b] ? x.b : 'stern', t: String(x && x.t || '').trim().slice(0, 28) || (PL_B[x && x.b] || PL_B.stern)[0], ...(/^\d{1,2}:\d{2}$/.test(x && x.z || '') ? { z: x.z } : {}) }));
function plWoche(W) { const O = {}; for (let d = 1; d <= 7; d++) { const L = plListe(W && W[d]); if (L.length) O[d] = L; } return O; }
function plPrefs(p) { const O = {}; Object.entries(p && typeof p === 'object' && !Array.isArray(p) ? p : {}).slice(0, 60).forEach(([k, W]) => { if (k.length > 60) return; const N = plWoche(W); if (Object.keys(N).length) O[k] = N; }); return O; }
const plVon = kid => plWoche(((state.prefs && state.prefs.tagplan) || {})[kid]);
function plMerke(kid, W) { const P = state.prefs.tagplan = { ...(state.prefs.tagplan || {}) }, N = plWoche(W); if (Object.keys(N).length) P[kid] = N; else delete P[kid]; savePrefs(); }
const plDatum = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
// Wo steht der Tag? Angetippt gilt, bis die nächste eingetragene Uhrzeit erreicht ist; ohne Uhrzeiten nur angetippt
const plMin = z => { const [h, m] = String(z || '').split(':'); return z ? +h * 60 + +m : -1; };
const plStand = kid => { const a0 = (lsGet('abw.plan') || {})[kid], a = a0 && a0.d === plDatum() ? a0 : { i: 0, m: -1 }, d = new Date(), n = d.getHours() * 60 + d.getMinutes(), L = plVon(kid)[plHeute()] || []; let i = Math.min(L.length, Math.max(0, +a.i || 0)); L.forEach((x, j) => { const z = plMin(x.z); if (z > (a.m == null ? -1 : a.m) && z <= n) i = j; }); return i; };
const plStandSetz = (kid, i) => { const a = lsGet('abw.plan') || {}, d = new Date(); a[kid] = { d: plDatum(), i, m: d.getHours() * 60 + d.getMinutes() }; lsSet('abw.plan', a); };
function plHTML(kid, gs) {
  const L = plVon(kid)[plHeute()] || [], i = plStand(kid); if (!L.length) return `<div class="tw-pl leer"><b>Tagesplan</b><small>Für ${PL_TAG[plHeute()]} ist noch nichts eingetragen.</small><button type="button" class="tw-ctl pl-an" data-ta="pled">Tagesplan anlegen</button></div>`;
  return `<div class="tw-pl${gs ? '' : ' os'}" style="--n:${L.length};--h:${Math.ceil(L.length / 2)}">${L.map((x, j) => `<div class="pl-r${j < i ? ' weg' : j === i ? ' jetzt' : ''}" data-ta="pl" data-v="${j}" role="button">${gs ? `<i>${PL_B[x.b][1]}</i>` : ''}<b>${esc(x.t)}</b>${x.z ? `<small>${esc(x.z)}</small>` : ''}</div>`).join('')}</div>`;
}
/* Fenster zum Bearbeiten, am Rechner wie auf dem Companion-Gerät: Bild antippen hängt es an, Pfeile sortieren. W = ganze Woche */
function plDialog(wo, cls, W0, fertig) {
  const alt = wo.querySelector('.pl-dlg'); if (alt) alt.remove(); const W = plWoche(W0); let tag = plHeute(); const h = plHeute(), T = [1, 2, 3, 4, 5, ...(h > 5 ? [h] : [])]; T.forEach(d => { if (!W[d]) W[d] = []; });
  const d = el(`<div class="sz-dlg pl-dlg ${cls}" role="dialog" aria-label="Tagesplan"><div><b>Tagesplan</b><div class="pl-tage" role="tablist"></div><div class="pl-ed"></div><div class="pl-kop"></div><small class="pl-u">Tippe an, was drankommt:</small><div class="pl-bilder">${Object.entries(PL_B).map(([k, x]) => `<button type="button" data-plb="${k}"><i>${x[1]}</i><span>${esc(x[0])}</span></button>`).join('')}</div><div class="sz-kn quer"><button type="button" data-plx="x">Abbrechen</button><button type="button" class="pri" data-plx="ok">Speichern</button></div></div></div>`);
  const ed = d.querySelector('.pl-ed'), malen = () => {
    d.querySelector('.pl-tage').innerHTML = T.map(n => `<button type="button" role="tab" data-plt="${n}" aria-selected="${n === tag}">${PL_TAG[n].slice(0, 2)}${W[n].length ? '<i></i>' : ''}</button>`).join('');
    ed.innerHTML = W[tag].length ? W[tag].map((x, i) => `<div class="pl-z" data-i="${i}"><i>${PL_B[x.b][1]}</i><input type="text" maxlength="28" value="${esc(x.t)}" aria-label="Text"><input type="time" value="${esc((x.z || '').padStart(x.z ? 5 : 0, '0'))}" aria-label="Uhrzeit (freiwillig)"><button type="button" data-plm="-1" aria-label="Nach oben"${i ? '' : ' disabled'}>${lfcIc('prev', 20)}</button><button type="button" data-plm="1" aria-label="Nach unten"${i < W[tag].length - 1 ? '' : ' disabled'}>${lfcIc('next', 20)}</button><button type="button" data-pld aria-label="Entfernen">${twIc('weg', 20)}</button></div>`).join('') : `<p>Für ${PL_TAG[tag]} steht noch nichts da.</p>`;
    const Q = W[tag].length ? [] : T.filter(n => n !== tag && W[n].length); d.querySelector('.pl-kop').innerHTML = Q.map(n => `<button type="button" data-plk="${n}">Wie ${PL_TAG[n]}</button>`).join(''); };
  d.addEventListener('input', e => { const z = e.target.closest('.pl-z'); if (!z) return; const x = W[tag][+z.dataset.i]; if (e.target.type === 'time') x.z = e.target.value; else x.t = e.target.value; });
  d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') d.remove(); });
  d.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; const z = b.closest('.pl-z'), i = z ? +z.dataset.i : -1, L = W[tag], D = b.dataset;
    if (D.plt) { tag = +D.plt; malen(); } else if (D.plb) { if (L.length >= 12) { toast('Zwölf Einträge am Tag sind genug.'); return; } L.push({ b: D.plb, t: PL_B[D.plb][0] }); malen(); ed.scrollTop = ed.scrollHeight; } else if (D.plk) { W[tag] = W[+D.plk].map(x => ({ ...x })); malen(); }
    else if (D.plm) { const j = i + +D.plm; [L[i], L[j]] = [L[j], L[i]]; malen(); } else if (D.pld != null) { L.splice(i, 1); malen(); } else if (D.plx) { d.remove(); if (D.plx === 'ok') fertig(plWoche(W)); } });
  malen(); wo.appendChild(d); const f = d.querySelector('[data-plb]'); if (matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true }); return d;
}
