/* ================= Werkzeuge neben der Folie: gemeinsame Anzeige und Bedienung =================
   Dieselben Knöpfe erscheinen am Rechner (dunkle Leiste am Werkzeug) und groß auf dem iPad oder Handy.
   c = gespeicherte Einstellungen, r = Stand für die Anzeige (twStand), X = { gs, sym(k) → Bild, SYM } */
const TW_IC = {
  hak: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="2.6"/>', zurk: '<path d="M14.5 6l-6 6 6 6"/>', vork: '<path d="M9.5 6l6 6-6 6"/>', auge: '<path d="M2.8 12S6.3 5.5 12 5.5 21.2 12 21.2 12 17.7 18.5 12 18.5 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>',
  zu: '<path d="M4.5 5.5l15 13.5M9.8 5.8A9.7 9.7 0 0 1 12 5.5c5.7 0 9.2 6.5 9.2 6.5a17 17 0 0 1-2.7 3.4M15.7 17.8A9.5 9.5 0 0 1 12 18.5C6.3 18.5 2.8 12 2.8 12a17 17 0 0 1 3.7-4.3"/>',
  start: '<path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke-linejoin="round"/>', pause: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3"/>', neu: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.4 4.2v4.4h4.4"/>',
  ton: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 6.5H4c0-.5 2-1.5 2-6.5zM10 19.5a2.2 2.2 0 0 0 4 0"/>', weg: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.2 10.5v5.5M13.8 10.5v5.5"/>',
  gross: '<path d="M14 4.5h5.5V10M10 19.5H4.5V14M19.5 4.5l-6 6M4.5 19.5l6-6"/>', klein: '<path d="M19.5 10H14V4.5M4.5 14H10v5.5M14 10l6-6M10 14l-6 6"/>', ein: '<rect x="4" y="5" width="9.5" height="14" rx="1.5"/><path d="M17 5h3v5.5h-3zM17 13.5h3V19h-3z"/>',
  mik: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>', liste: '<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" stroke-width="2.4"/>', wurf: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" stroke-width="2.8"/>',
  bild: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="8.7" cy="10" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 4"/>',
  ziehen: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', misch: '<path d="M3.5 7h3.8c4.7 0 4.7 10 9.4 10h3.8M3.5 17h3.8c1.7 0 2.8-1.3 3.7-3M13 10c.9-1.7 2-3 3.7-3h3.8M17.8 4.2L20.5 7l-2.7 2.8M17.8 14.2l2.7 2.8-2.7 2.8"/>', auto: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9zM18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>', uhr: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.4 2"/>', sprech: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12.2h5"/>', scheibe: '<circle cx="12" cy="12" r="8.5"/><path d="M12 12V3.5A8.5 8.5 0 0 0 4 15z" fill="currentColor"/>', ziffer: '<path d="M5 8.5L8 6v12M13 9a3 3 0 1 1 5.4 1.8L13 18h6"/>', nicht: '<path d="M4 9.5h11.5a4.5 4.5 0 0 1 0 9H8M7.5 5.5L3.5 9.5l4 4"/>'
};
const twIc = (k, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TW_IC[k] || ''}</svg>`;
const twK = (a, v, h, o = {}) => `<button type="button" data-ta="${a}"${v !== '' && v != null ? ` data-v="${v}"` : ''}${o.c ? ` class="${o.c}"` : ''}${o.on != null ? ` aria-pressed="${!!o.on}"` : ''}${o.t ? ` title="${esc(o.t)}" aria-label="${esc(o.t)}"` : ''}${o.s ? ` style="${o.s}"` : ''}>${h}</button>`;
const twGr = (h, l, c = '') => `<span class="tg${c ? ' ' + c : ''}" role="group"${l ? ` aria-label="${l}"` : ''}>${h}</span>`;
// Nur Symbol; auf dem Companion-Gerät steht die Beschriftung klein darunter
const twNur = (a, ic, l, t, o = {}) => twK(a, '', `${twIc(ic)}<span class="lb">${l}</span>`, { ...o, c: 'nur', t });
const twMitIc = (ic, l) => `${twIc(ic)}<span>${l}</span>`;
// Stand eines Werkzeugs, so wie ihn Anzeige und Companion brauchen (l = Restzeit in Sekunden)
const twStand = (k, r, c, n) => (k === 'timer' ? { ...(r.dreh ? { d: r.dreh } : {}), l: r.run ? Math.max(0, (r.end - Date.now()) / 1000) : r.left, f: r.full, u: !!r.run, z: r.run ? r.end : 0 } : k === 'laut' ? { on: !!r.on } : k === 'namen' ? { n } : k === 'karte' ? { n: r.n || 1, p: r.p || 0, s: r.s || 0, mx: r.mx || 0, ...(r.yt ? { yt: r.yt } : {}), ...((r.tb || []).length ? { tb: r.tb.slice() } : {}) } : k === 'gruppen' ? { n, da: !!r.gr } : k === 'zeichnen' ? { col: r.col, er: !!r.er } : {});
// Scheibe (Grundschule): Die farbige Fläche ist die Restzeit und schrumpft im Uhrzeigersinn, jede Minute ist ein Stück. Ring: wie bisher mit Ziffern
const twScheibe = (c, r, f, low, end, sek) => {
  const n = Math.max(1, Math.round(r.f / 60)), C = 2 * Math.PI * 22, w = (1 - f) * 360, s = n === 1 ? .25 : n <= 20 ? 1 : 5, P = (a, q) => { const b = (a - 90) * Math.PI / 180; return [(50 + q * Math.cos(b)).toFixed(2), (50 + q * Math.sin(b)).toFixed(2)]; }, strich = (a, i, k) => { const [x, y] = P(a, i), [u, v] = P(a, k); return `M${x} ${y}L${u} ${v}`; };
  let t = '', g = ''; for (let i = 0; i < n; i += s) { const a = 360 - i / n * 360; t += strich(a, 45.4, i % 1 ? 47.4 : 49); if (n > 1) g += strich(a, 0, 44); }
  return `<div class="tw-tm scheibe${r.u ? ' run' : ''}${low ? ' low' : ''}${end ? ' end' : ''}${c.zi ? ' zi' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="feld"/>${end ? '' : `<circle cx="50" cy="50" r="22" class="rest" stroke-dasharray="${(C * f).toFixed(2)} ${C.toFixed(2)}" transform="rotate(${(w - 90).toFixed(2)} 50 50)"/>`}<path d="${g}" class="teil"/><path d="${t}" class="strich"/>${end || c.zi ? '' : `<path d="${strich(w, 0, 44)}" class="zeiger"/><circle cx="50" cy="50" r="4" class="nabe"/>`}</svg>${end ? `<b>${twIc('ton', 48)}Zeit um!</b>` : c.zi ? `<b>${twMmss(sek)}</b>` : ''}</div>`;
};
// Zeit stellen wie an einer Küchenuhr: ganze Runde = 60 Minuten, m = gerade gewählte Minuten. Erscheint, solange jemand am iPad dreht
const twWaehl = m => {
  const C = 2 * Math.PI * 22, w = 360 - 6 * m, P = (a, q) => { const b = (a - 90) * Math.PI / 180; return [(50 + q * Math.cos(b)).toFixed(2), (50 + q * Math.sin(b)).toFixed(2)]; }; let t = '', z = '';
  for (let i = 0; i < 60; i++) { const [x, y] = P(-i * 6, 45.4), [u, v] = P(-i * 6, i % 5 ? 47 : 49.2); t += `M${x} ${y}L${u} ${v}`; if (i % 5 === 0) { const [a, b] = P(-i * 6, 37.5); z += `<text x="${a}" y="${b}">${i}</text>`; } } const [gx, gy] = P(w, 41);
  return `<div class="tw-tm scheibe waehl"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="feld"/><circle cx="50" cy="50" r="22" class="rest" stroke-dasharray="${(C * m / 60).toFixed(2)} ${C.toFixed(2)}" transform="rotate(${w - 90} 50 50)"/><path d="${t}" class="strich"/>${z}<path d="M50 50L${gx} ${gy}" class="zeiger"/><circle cx="${gx}" cy="${gy}" r="4.6" class="griff"/><circle cx="50" cy="50" r="19" class="mitte"/></svg><b>${m}<small>${m === 1 ? 'Minute' : 'Minuten'}</small></b></div>`;
};
const twTimerHTML = (c, r) => {
  if (r.d) return twWaehl(r.d);
  const sek = Math.round(r.l), f = r.f ? Math.max(0, Math.min(1, r.l / r.f)) : 1, C = 2 * Math.PI * 44, end = r.f && sek <= 0 && !r.u, low = !end && r.l <= r.f * .3 && sek < r.f;
  if (c.art === 's') return twScheibe(c, r, f, low, end, sek);
  return `<div class="tw-tm${r.u ? ' run' : ''}${low ? ' low' : ''}${end ? ' end' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="bg"/><circle cx="50" cy="50" r="44" class="fg" style="stroke-dasharray:${C.toFixed(2)};stroke-dashoffset:${(C * (1 - f)).toFixed(2)}"/></svg><b>${end ? 'Zeit um!' : twMmss(sek)}</b></div>`;
};
// Uhr mit Zeigern (zum Uhrlesen) oder Ziffern, darunter das Datum
const twUhrHTML = c => { const d = new Date(), h = d.getHours(), m = d.getMinutes(), dat = `<small>${esc(d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }))}</small>`; if (c.art !== 'a') return `<div class="tw-uh"><b>${h}:${String(m).padStart(2, '0')}</b>${dat}</div>`;
  const z = (w, l, k) => `<path d="M50 50V${50 - l}" transform="rotate(${w} 50 50)" class="${k}"/>`; return `<div class="tw-uh ana"><svg viewBox="0 0 100 100" aria-label="${h}:${String(m).padStart(2, '0')} Uhr" role="img"><circle cx="50" cy="50" r="48" class="blatt"/>${Array.from({ length: 60 }, (_, i) => `<path d="M50 ${i % 5 ? 4.5 : 4}V${i % 5 ? 6.5 : 9}" transform="rotate(${i * 6} 50 50)" class="${i % 5 ? 'min' : 'std'}"/>`).join('')}${Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${(50 + 34.5 * Math.sin(a)).toFixed(1)}" y="${(50 - 34.5 * Math.cos(a)).toFixed(1)}">${i + 1}</text>`; }).join('')}${z(h % 12 * 30 + m / 2, 21, 'kurz')}${z(m * 6, 36, 'lang')}<circle cx="50" cy="50" r="3" class="nabe"/></svg>${dat}</div>`; };
// ---------- Bedienung je Werkzeug ----------
const TW_BED = {
  // Karte aus der Stunde: Seiten und verdeckte Schritte
  karte: (c, r) => (r.n > 1 || r.mx ? twGr(twK('zur', '', twIc('zurk'), { t: 'Zurück', c: 'rund' }) + twK('vor', '', twMitIc('vork', r.s < r.mx ? 'Aufdecken' : 'Weiter'), { c: 'haupt', t: 'Nächster Schritt oder nächste Seite' }) + (r.n > 1 ? `<b class="wert sm">${r.p + 1} von ${r.n}</b>` : ''), '') : ''),
  timer: (c, r) => { const neu = r.f && r.l > 0 && Math.round(r.l) < r.f;
    return twGr(twK('adj', -1, '−1', { t: 'Eine Minute weniger' }) + twK('go', '', twMitIc(r.u ? 'pause' : 'start', r.u ? 'Pause' : neu ? 'Weiter' : 'Start'), { c: 'haupt' }) + twK('adj', 1, '+1', { t: 'Eine Minute mehr' }), 'Timer')
      + twGr([1, 2, 3, 5, 10, 15, 20].map(n => twK('set', n, n, { c: 'rund', on: Math.round(r.f / 60) === n, t: `${n} ${n === 1 ? 'Minute' : 'Minuten'}` })).join(''), 'Minuten', 'min')
      + twGr(twNur('reset', 'neu', 'Von vorn', 'Von vorn') + twNur('snd', 'ton', 'Ton', 'Klang am Ende', { on: c.snd }) + twNur('art', 'scheibe', 'Scheibe', c.art === 's' ? 'Als Ring mit Ziffern zeigen' : 'Als Scheibe zeigen, die kleiner wird', { on: c.art === 's' }) + (c.art === 's' ? twNur('zi', 'ziffer', 'Ziffern', 'Restzeit auch als Zahl zeigen', { on: !!c.zi }) : ''), ''); },
  ampel: c => twGr(['r', 'y', 'g'].map(k => twK('am', k, `<i></i><span>${twAmpelT(c)[k]}</span>`, { c: 'licht ' + k + (c.art === 'l' ? ' al' : ''), on: c.v === k })).join(''), 'Ampel', 'gr3') + twGr(twNur('art', 'sprech', 'Reden', 'Bedeutung wechseln: Warten, Leise, Los oder Leise, Flüstern, Reden', { on: c.art === 'l' }), ''),
  symbol: (c, r, X) => twGr(twK('auto', '', twMitIc('auto', 'Automatisch'), { on: c.auto, t: 'Folgt der Sozialform der Aufgabe auf der Folie' }), '') + twGr(Object.entries(X.SYM).filter(([k, x]) => !x.alt || c.v === k).map(([k, x]) => twK('sym', k, `<i>${X.sym(k)}</i><span>${esc(x.l)}</span>`, { c: 'bildk', on: !c.auto && c.v === k })).join(''), 'Arbeitsform', 'bilder'),
  laut: (c, r) => twGr(twK('mic', '', twMitIc('mik', r.on ? 'Mikrofon aus' : 'Mikrofon an'), { c: 'haupt' }), '') + twGr(`<label class="regler"><span>Grenze</span><input type="range" min="15" max="95" value="${c.th}" data-ta="th" aria-label="Grenze für zu laut"></label>`, '') + '<small class="tnote">Misst nur die Lautstärke, nimmt nichts auf.</small>',
  wuerfel: c => twGr(twK('roll', '', twMitIc('wurf', 'Würfeln'), { c: 'haupt' }), '') + twGr([1, 2, 3].map(n => twK('n', n, n, { c: 'rund', on: c.n === n, t: `${n} Würfel` })).join(''), 'Anzahl der Würfel'),
  namen: (c, r) => twGr(twK('draw', '', twMitIc('ziehen', 'Ziehen'), { c: 'haupt' }) + twK('nr', '', 'Ohne Wiederholung', { on: c.nr }), '') + twGr(twK('list', '', twMitIc('liste', r.n ? `Liste (${r.n})` : 'Liste')), ''),
  gruppen: (c, r) => twGr(twK('g', -1, '−', { t: 'Eine Gruppe weniger' }) + `<b class="wert">${c.g} Gruppen</b>` + twK('g', 1, '+', { t: 'Eine Gruppe mehr' }), 'Gruppen') + twGr(twK('mix', '', twMitIc('misch', r.da ? 'Neu mischen' : 'Mischen'), { c: 'haupt' }), '')
    + (r.n ? '' : twGr(twK('cnt', -1, '−', { t: 'Ein Kind weniger' }) + `<b class="wert">${c.n} Kinder</b>` + twK('cnt', 1, '+', { t: 'Ein Kind mehr' }), 'Kinder')),
  plan: (c, r) => (r.n ? twGr(twK('pln', -1, twIc('nicht'), { t: 'Einen Schritt zurück' }) + twK('pln', 1, 'Fertig', { c: 'haupt', t: 'Abhaken, das Nächste ist dran' }), '') : '') + twGr(twK('pled', '', twMitIc('liste', r.n ? 'Bearbeiten' : 'Tagesplan anlegen'), r.n ? {} : { c: 'haupt' }), ''),
  uhr: c => twGr(twNur('art', 'uhr', 'Zeiger', c.art === 'a' ? 'Mit Ziffern zeigen' : 'Mit Zeigern zeigen', { on: c.art === 'a' }), ''),
  zeichnen: (c, r) => twGr(TW_PENS.map((p, i) => twK('pen', p, '', { c: 'farbe', s: `--pc:${p}`, on: !r.er && r.col === p, t: 'Stift ' + ['Schwarz', 'Rot', 'Blau', 'Grün'][i] })).join('') + twK('er', '', 'Radierer', { on: r.er }), 'Stifte') + twGr(twK('clr', '', 'Alles löschen'), ''),
  text: c => twGr(Object.entries(TW_TXC).map(([k, p]) => twK('col', k, '', { c: 'farbe', s: `--pc:${p}`, on: c.col === k, t: 'Farbe ' + ({ gelb: 'Gelb', rosa: 'Rosa', blau: 'Blau', gruen: 'Grün', weiss: 'Weiß' })[k] })).join(''), 'Farbe') + twGr(twK('fs', -6, 'A−', { t: 'Schrift kleiner' }) + twK('fs', 6, 'A+', { t: 'Schrift größer' }), 'Schrift'),
  bild: c => twGr(twK('neu', '', twMitIc('bild', 'Neues Bild')) + twNur('dr', 'neu', 'Drehen', 'Um 90 Grad drehen') + twNur('voll', 'gross', 'Füllen', 'Kasten ganz ausfüllen, der Rand wird abgeschnitten', { on: !!c.voll }), ''),
  qr: c => `<input type="url" data-ta="url" placeholder="Link einfügen: https://…" value="${esc(c.u)}" aria-label="Link für den QR-Code">`
};
// Für alle gleich: groß zeigen, wieder einordnen, entfernen. o.wa: Teil einer Wand (021f): Beim Bauen legt man fest, ob es am Anfang verdeckt ist, beim Zeigen nimmt man es weg und holt es wieder
const twBedHTML = (k, c, r, X, o = {}) => (TW_BED[k] ? TW_BED[k](c, r, X) : '') + (o.wa && k === 'timer' && o.ed ? twGr(twK('los', '', 'Startet von selbst', { on: !!c.los, t: 'Der Timer läuft los, sobald er zu sehen ist' }), '') : '') + (o.wa ? twGr((o.ed ? (k === 'karte' ? twK('edit', '', 'Text ändern', { t: 'Text dieser Karte ändern' }) : '') + twK('zu', '', twMitIc(o.zu ? 'zu' : 'auge', o.zu ? 'Am Anfang verdeckt' : 'Am Anfang zu sehen'), { on: !!o.zu, t: 'Verdeckte Teile holst du in der Stunde mit einer Taste nach vorn' }) : twNur('gross', o.gross ? 'klein' : 'gross', o.gross ? 'Klein' : 'Groß', o.gross ? 'Wieder klein' : 'Groß zeigen', { on: !!o.gross }) + twNur('zu', 'zu', 'Verdecken', 'Von der Wand nehmen. Mit seiner Taste kommt es wieder')) + (o.ed ? twNur('x', 'weg', 'Entfernen', 'Von dieser Wand entfernen') : ''), '', 'ende') : twGr(twNur('gross', o.gross ? 'klein' : 'gross', o.gross ? 'Klein' : 'Groß', o.gross ? 'Wieder klein' : 'Groß zeigen', { on: !!o.gross }) + (o.frei ? twNur('ein', 'ein', 'Einordnen', 'Wieder einordnen') : '') + twNur('x', 'weg', 'Entfernen', TW_KINDS[k].t + ' entfernen'), '', 'ende'));
/* ---------- Anordnung: Die Werkzeuge teilen sich den Platz neben der Folie. Reicht eine Spalte nicht, rückt die Folie zur Seite; verdeckt wird sie nie. ----------
   L = [{ id, k }] in Reihenfolge, folie = Folie zu sehen. Ergebnis: s = Größe der Folie, P = { id: [x, y, w, h] } */
const TW_MASS = { timer: [180, 370], ampel: [140, 190], symbol: [170, 320], laut: [150, 230], wuerfel: [150, 230], namen: [140, 210], gruppen: [280, 660, 2], uhr: [110, 170], plan: [280, 660, 0, 1.15], zeichnen: [280, 660, 2], bild: [280, 660, 2], text: [140, 240], qr: [230, 340] };
function twOrdnung(L, folie) {
  const G = 16, X0 = 24, X1 = 1576, Y0 = 24, P = {}, mass = k => TW_MASS[k] || [170, 280];
  if (!folie) {
    const Y1 = 876, n = L.length, H = Y1 - Y0; if (!n) return { s: .74, P };
    const gr = L.filter(o => mass(o.k)[2] || mass(o.k)[3]), kl = L.filter(o => !gr.includes(o)); let S; // Spalten: [Gewicht, Werkzeuge]
    if (n === 1) { const w = gr.length ? X1 - X0 : 1080; P[L[0].id] = [(1600 - w) / 2, Y0, w, H]; return { s: .74, P }; }
    // Zwei oder drei kleine Werkzeuge: mit Luft in der Mitte, statt die Wand zu füllen
    if (!gr.length && n < 4) { const g = 28, w = Math.min(620, (1400 - (n - 1) * g) / n), h = 700; L.forEach((o, i) => { P[o.id] = [(1600 - n * w - (n - 1) * g) / 2 + i * (w + g), (900 - h) / 2, w, h]; }); return { s: .74, P }; }
    if (gr.length) { S = gr.map(o => [mass(o.k)[3] || 1.55, [o]]); const sp = Math.max(1, Math.ceil(kl.length / 3)); if (kl.length) for (let i = 0; i < sp; i++) S.unshift([1, kl.filter((o, j) => j % sp === i)]); }
    else { const sp = n <= 3 ? n : Math.ceil(n / 2); S = Array.from({ length: sp }, (_, i) => [1, kl.filter((o, j) => j % sp === i)]); }
    // Gleich viele Werkzeuge in jeder Spalte: Die Reihen liegen auf einer Höhe
    const n0 = S[0][1].length, reihen = !gr.length && n0 > 1 && S.every(q => q[1].length === n0) ? S[0][1].map((_, i) => Math.max(...S.map(q => mass(q[1][i].k)[1]))) : null;
    const sum = S.reduce((a, q) => a + q[0], 0), W = X1 - X0 - (S.length - 1) * G; let x = X0;
    S.forEach(([g, q]) => { const w = W * g / sum, t = reihen ? reihen.reduce((a, v) => a + v, 0) : q.reduce((a, o) => a + mass(o.k)[1], 0), h = H - (q.length - 1) * G; let y = Y0; q.forEach((o, i) => { const hh = q.length > 1 ? h * (reihen ? reihen[i] : mass(o.k)[1]) / t : h; P[o.id] = [x, y, w, hh]; y += hh + G; }); x += w + G; });
    return { s: .74, P };
  }
  const Y1 = 690; let best = null;
  for (const [c, s] of [[1, .74], [2, .555], [3, .42]]) {
    if (c === 1 && L.some(o => mass(o.k)[2])) continue;
    const x0 = X0 + 1600 * s + X0, cw = (X1 - x0 - (c - 1) * G) / c, Q = Array.from({ length: c }, () => []); let top = Y0; const B = L.filter(o => mass(o.k)[2]), K = L.filter(o => !mass(o.k)[2]);
    // Breite Werkzeuge (Gruppen, Zeichnen) oben über zwei Spalten, die übrigen gleichmäßig verteilt
    K.slice().sort((a, b) => mass(b.k)[1] - mass(a.k)[1]).forEach(o => { Q.slice().sort((a, b) => a.reduce((t, q) => t + mass(q.k)[1], 0) - b.reduce((t, q) => t + mass(q.k)[1], 0))[0].push(o); }); Q.forEach(q => q.sort((a, b) => L.indexOf(a) - L.indexOf(b))); Q.sort((a, b) => (a[0] ? L.indexOf(a[0]) : 99) - (b[0] ? L.indexOf(b[0]) : 99));
    const unten = K.length ? Math.max(...Q.map(q => q.reduce((a, o) => a + mass(o.k)[0] + G, 0))) : 0, hb = B.length ? Math.max(200, Math.min(640, (Y1 - Y0 - unten - (B.length - 1) * G) / B.length)) : 0;
    B.forEach(o => { P[o.id] = [x0, top, c * cw + (c - 1) * G, hb]; top += hb + G; });
    const passt = Q.every(q => q.reduce((a, o) => a + mass(o.k)[0], 0) + Math.max(0, q.length - 1) * G <= Y1 - top + 1);
    if (!passt && c < 3) { B.forEach(o => { delete P[o.id]; }); continue; }
    Q.forEach((q, i) => { if (!q.length) return; const av = Y1 - top - (q.length - 1) * G, mi = q.reduce((a, o) => a + mass(o.k)[0], 0), wu = q.reduce((a, o) => a + mass(o.k)[1], 0);
      const h = o => { const [a, b] = mass(o.k); return av >= wu ? b * Math.min(1.12, av / wu) : av >= mi ? a + (b - a) * (av - mi) / (wu - mi) : a * av / mi; };
      let y = top + Math.max(0, (av - q.reduce((a, o) => a + h(o), 0)) / 2); q.forEach(o => { P[o.id] = [x0 + i * (cw + G), y, cw, h(o)]; y += h(o) + G; }); });
    best = { s, P }; break;
  }
  return best || { s: .74, P };
}
// Zwei Fassungen der Werkzeugfläche angleichen, statt sie neu aufzubauen: So gleiten Werkzeuge an ihren Platz (Beamerfenster, iPad)
function tflAbgleich(t, q) {
  const a = t.querySelector('.tfl-ws'), b = q.querySelector('.tfl-ws'); if (t.className !== q.className) t.className = q.className; if (!a || !b) { t.innerHTML = q.innerHTML; return; }
  const alt = new Map([...a.children].map(e => [e.dataset.tw, e]));
  [...b.children].forEach((e, i) => {
    let z = alt.get(e.dataset.tw); if (!z) z = t.ownerDocument.importNode(e, true);
    else { alt.delete(e.dataset.tw); if (z.className !== e.className) z.className = e.className; if (z.getAttribute('style') !== e.getAttribute('style')) z.setAttribute('style', e.getAttribute('style') || ''); const v = z.querySelector('.tw-v'), w = e.querySelector('.tw-v'), h = e.dataset.halt || ''; if (v && w && w.firstChild && !(h && z.dataset.halt === h) && v.innerHTML !== w.innerHTML) v.innerHTML = w.innerHTML; if (h) z.dataset.halt = h; else delete z.dataset.halt; }
    if (a.children[i] !== z) a.insertBefore(z, a.children[i] || null);
  });
  alt.forEach(e => e.remove());
  const s = t.querySelector('.tfl-strip'), r = q.querySelector('.tfl-strip'); if (s && r) { s.className = r.className; s.hidden = r.hidden; if (s.innerHTML !== r.innerHTML) s.innerHTML = r.innerHTML; }
}
