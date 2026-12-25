/* ===================== Folien wie in PowerPoint =====================
   Links die Folien (ziehen ordnet um), in der Mitte die Folie so groß wie möglich, darunter Notizen und Impuls,
   rechts alles Übrige in aufklappbaren Abschnitten. Geschrieben wird mit Doppelklick direkt auf der Folie (015a).
   Folien aus dem Arbeitsblatt bleiben verknüpft, bis man „Nur diese Folie ändern“ wählt. */
const PP = { cur: 0, S: [], edit: false, auf: new Set(['inhalt', 'zeit']) };
const ppTW = () => (innerWidth < 1500 ? 160 : 192);
const ppOn = () => state.area === 'pres' && state.out === 'pres' && !state.ppList && !isNarrow();
const PP_KIND = { title: 'Titelfolie', abhead: 'Zwischentitel', tasks: 'Aufgaben', mat: 'Material', tafel: 'Tafelbild', info: 'Infokasten', quote: 'Zitat', image: 'Bild', table: 'Tabelle', phr: 'Formulierungshilfen', match: 'Zuordnen', qr: 'QR-Code', step: 'Eigene Folie' };
const PP_IC = {
  neu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M12 8.5v5M9.5 11h5"/></svg>',
  dup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  hide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><path d="M4 4l16 16"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  unlink: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/><path d="M4 4l16 16"/></svg>',
  ab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
  playh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pptx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9.5 17v-6h2.2a1.8 1.8 0 0 1 0 3.6H9.5"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
  tafel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="13" rx="1.5"/><path d="M8 21l2-4.5M16 21l-2-4.5"/></svg>',
  mehr: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18.5" cy="12" r="1.8"/></svg>',
  bild: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/></svg>',
  uhr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4.3l2.6 1.7M9.5 3h5"/></svg>',
  folie: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8"/></svg>'
};
function ppSlides() {
  let S = []; PP.edit = true; try { S = presSlides(true); } catch (e) { console.error(e); } finally { PP.edit = false; }
  PP.S = S; if (PP.cur >= S.length) PP.cur = Math.max(0, S.length - 1); if (PP.cur < 0) PP.cur = 0; return S;
}
const ppOwn = s => !!s && s.k === 'step';
const ppBlockOf = s => (!s ? null : s.b || (s.bid ? stBlocks().find(x => x.id === s.bid) : null));
const ppABof = blk => (blk ? stABs().find(A => A.blocks.includes(blk)) || null : null);
const ppCanUnlink = s => !!s && ['title', 'tasks', 'mat', 'info', 'quote', 'image'].includes(s.k);
const ppSlideBox = (x, i, bar) => `<div class="pr-slide pr-k-${x.k}${bar.length ? ' has-bar' : ''}"><div class="pr-accent"></div>${presSlideHTML(x, bar)}${presBarHTML(bar, x.bi)}<div class="pr-foot"><span></span><span>${i + 1}</span></div></div>`;
function ppFit(root, S) { setAccent(root, state.sheet.meta); root.querySelectorAll('.pr-slide').forEach(sl => { const i = +(sl.closest('[data-i]') || {}).dataset?.i; const x = S[Number.isFinite(i) ? i : PP.cur]; const f = sl.querySelector('.pr-fit'), body = sl.querySelector('.pr-body'); try { if (x && f && body && PR_MAX[x.k]) fitUp(f, body, PR_MAX[x.k]); tfDraw(sl); phbFit(sl); } catch {} }); }
function ppStripHTML() {
  const S = ppSlides(); const bar = S.bar || []; let h = '', last = null; const tw = ppTW();
  const gap = i => `<div class="pp-gap" data-act="pp-gal" data-after="${i}"><button type="button" class="pp-plus" data-act="pp-gal" data-after="${i}" title="Neue Folie nach Folie ${i + 1}" aria-label="Neue Folie nach Folie ${i + 1}">+</button></div>`;
  S.forEach((x, i) => {
    const ph = x.k === 'title' ? '' : x.ph || '';
    if (i > 0) h += gap(i - 1);
    if (ph && ph !== last && PHASEN[ph]) h += `<div class="pp-sec" style="--phc:${PHASEN[ph].c}">${esc(PHASEN[ph].label)}</div>`;
    if (ph) last = ph;
    h += `<div class="pp-row" data-i="${i}"><span class="pp-n">${i + 1}</span><button type="button" class="pp-th${i === PP.cur ? ' on' : ''}" data-act="pp-sel" data-i="${i}" aria-label="Folie ${i + 1}: ${esc(PP_KIND[x.k] || 'Folie')}"${i === PP.cur ? ' aria-current="true"' : ''}>${ppThumb(x, i, bar)}</button></div>`;
  });
  if (S.length) h += gap(S.length - 1);
  return `<div class="pp-strip" id="pp-strip" style="--k:${(tw / 1600).toFixed(4)};--tw:${tw}px"><button type="button" class="btn primary pp-new" data-act="pp-gal"><span aria-hidden="true">+</span>Neue Folie</button>${h || '<div class="pv-empty" style="padding:20px 8px">Noch keine Folien. Aufgaben im Arbeitsblatt kommen von selbst auf die Folien.</div>'}</div>`;
}
const ppThumb = (x, i, bar) => ppSlideBox(x, i, bar) + (ppOwn(x) ? '' : `<em class="pp-ab" title="Steht auch auf dem Arbeitsblatt">${PP_IC.link}</em>`);
function ppAfterStrip() { const st = document.getElementById('pp-strip'); if (!st) return; ppFit(st, PP.S); const on = st.querySelector('.pp-th.on'); if (on) { const r = on.getBoundingClientRect(), er = $('#editor').getBoundingClientRect(); if (r.top < er.top + 40 || r.bottom > er.bottom) on.scrollIntoView({ block: 'nearest' }); } }
// Die Folie bekommt allen Platz zwischen Leiste, Notizen und Seitenleiste und ist immer ganz zu sehen
function ppStage(host) {
  const S = ppSlides(); const bar = S.bar || []; const x = S[PP.cur], sc = $('#preview-scroll');
  if (feHold()) { ppThumbNeu(x, bar); return S.length; }
  if (!x) { sc.style.flex = ''; host.innerHTML = '<div class="pv-empty">Noch keine Folie. Über „Neue Folie“ legst du eine an; Aufgaben aus dem Arbeitsblatt erscheinen von selbst.</div>'; return 0; }
  const pv = $('#preview'), platz = pv.clientHeight - ($('.pv-bar').offsetHeight || 46) - 132;
  const w = Math.floor(Math.max(300, Math.min(sc.clientWidth - 28, platz * 16 / 9))); sc.style.flex = `0 0 ${Math.ceil(w * 9 / 16) + 18}px`;
  host.innerHTML = `<div class="pp-stage"><div class="pp-big" style="--k:${(w / 1600).toFixed(5)};--tw:${w}px" data-i="${PP.cur}">${ppSlideBox(x, PP.cur, bar)}</div></div>`;
  ppFit(host, S); feMark(host); ppThumbNeu(x, bar);
  return S.length;
}
// Vorschaubild der Folie links gleich mitziehen (beim Tippen wird die Leiste sonst nicht neu gezeichnet)
function ppThumbNeu(x, bar) { const th = x && document.querySelector(`#pp-strip .pp-th[data-i="${PP.cur}"]`); if (th) { th.innerHTML = ppThumb(x, PP.cur, bar); const row = th.closest('.pp-row'); if (row) ppFit(row, PP.S); } }
function ppPhOf(s) { const blk = ppBlockOf(s); if (!s || !blk) return null; if (s.k === 'tasks') { const P0 = s.items.map(x => itPh(x.it)); return P0.every(p => p === P0[0]) ? P0[0] : '__mix'; } return itPh(blk); }
function ppSetPh(v) {
  const s = PP.S[PP.cur]; const blk = ppBlockOf(s); if (!blk) return; v = PHASEN[v] ? v : '';
  if (s.k === 'tasks') s.items.forEach(x => { if (v) x.it.ph = v; else delete x.it.ph; }); else { if (v) blk.ph = v; else delete blk.ph; }
  changed(true); ppRefresh(true);
}
// Unter der Folie: Notizen und Impuls
function ppPanelHTML() {
  const s = PP.S[PP.cur], k = s && slImpKey(s); if (!k) return '';
  return `<div class="pp-imp"><label for="pp-imp-t"><b>Notizen und Impuls</b> <small>nur für dich, nie am Beamer. Steht in der Referentenansicht und auf dem iPad.</small></label><textarea id="pp-imp-t" data-imp="${esc(k)}" placeholder="z. B. „Schauen Sie sich die Antwort noch einmal genau an: Wer spricht hier eigentlich, und zu wem?“">${esc((state.sheet.imp || {})[k] || '')}</textarea></div>`;
}
document.addEventListener('input', e => { const t = e.target.closest && e.target.closest('[data-imp]'); if (!t || !state.sheet) return; const P = state.sheet; P.imp = P.imp || {}; if (t.value.trim()) P.imp[t.dataset.imp] = t.value; else delete P.imp[t.dataset.imp]; changed(false); });
// Rechts: was sich nicht auf der Folie selbst schreiben lässt
const ppSecHTML = (k, t, st, body) => { const on = PP.auf.has(k); return `<section class="ps${on ? ' auf' : ''}" data-ps="${k}"><button type="button" class="ps-h" data-act="pp-sec" data-v="${k}" aria-expanded="${on}"><b>${t}</b><span>${st || ''}</span><svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg></button>${on ? `<div class="ps-b">${body()}</div>` : ''}</section>`; };
function ppPhaseHTML(s) {
  if (!s || s.k === 'title' || s.k === 'abhead' || s.k === 'qr' || !ppBlockOf(s)) return '';
  const cur = ppPhOf(s), oft = ['ein', 'era', 'sich'], alle = PP.phAlle || (cur && cur !== '__mix' && !oft.includes(cur));
  return `<div class="pp-ph" role="group" aria-label="Phase dieser Folie">${Object.entries(PHASEN).filter(([k]) => alle || oft.includes(k)).map(([k, x]) => `<button type="button" data-act="pp-ph" data-v="${k}" style="--phc:${x.c}" aria-pressed="${cur === k}">${x.label}</button>`).join('')}${cur ? '<button type="button" class="pp-ph0" data-act="pp-ph" data-v="">keine</button>' : ''}${alle ? '' : '<button type="button" class="pp-ph0" data-act="pp-phalle">mehr …</button>'}${cur === '__mix' ? '<small>Die Aufgaben haben verschiedene Phasen.</small>' : ''}</div>`;
}
const ppZeitHTML = b => `<div class="ps-zt"><label class="ps-f"><span>Zeit</span>${minInHTML(b)}</label><label class="ps-f" title="Feste Uhrzeit, zu der dieser Teil fertig sein muss (optional)"><span>fertig bis</span><input type="time" data-k="until" value="${esc(hmOk(b.until))}"></label></div><label class="ps-f"><span>Timer beim Präsentieren</span><select data-k="timer">${[['', 'von Hand starten'], ['klick', 'groß auf der Folie, Start per Klick'], ['auto', 'startet mit der Folie']].map(([v, l]) => `<option value="${v}"${(b.timer || '') === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
const ppStufigHTML = b => `<label class="chk ps-stu"><input type="checkbox" data-ppst="1"${b.stufig ? ' checked' : ''}><span>Schritt für Schritt aufdecken<small>Mit jedem „Weiter“ kommt der nächste ${b.type === 'tasks' ? 'Auftrag' : 'Satz oder die nächste Zeile'}.</small></span></label>`;
function ppSideHTML() {
  const s = PP.S[PP.cur]; if (!s) return ''; const own = ppOwn(s), blk = ppBlockOf(s), A = ppABof(blk), lab = A ? abLabel(A.meta, A.k) : ''; let h = '';
  const ph = blk && ppPhOf(s), mn = blk ? itMin(blk) : 0, zeitSt = [ph && PHASEN[ph] ? PHASEN[ph].label : '', mn ? mn + ' Min.' : ''].filter(Boolean).join(' · ');
  const zeit = () => ppPhaseHTML(s) + (blk && (own || s.k === 'tasks') ? ppZeitHTML(blk) : ''), aus = `<button type="button" class="link" data-act="settings" data-tab="pres">Schrift der Phasenleiste, Größe des Timers …</button>`;
  if (own) {
    const b = s.b; if (state.sheet.blocks.indexOf(b) < 0) return '<section class="ps-link"><b>Diese Folie gehört zu einem anderen Arbeitsblatt.</b></section>';
    const T = stepEditor(b, 'teile'), eh = ehLines(b);
    if (T.inhalt) h += ppSecHTML('inhalt', T.fol === 'quiz' ? 'Quizfragen' : T.fol === 'video' ? 'Video' : 'Bild', '', () => T.inhalt);
    h += ppSecHTML('aus', 'Aussehen der Folie', '', () => `<div class="ps-lay" role="group" aria-label="Art der Folie">${STEP_FOL.map(([v, l]) => `<button type="button" data-act="st-fol" data-v="${v}" aria-pressed="${T.fol === v}">${esc(l.replace(/ \(.*/, ''))}</button>`).join('')}</div>${T.fol === 'text' || T.fol === 'frage' ? ppStufigHTML(b) + (b.fimg && b.fimg.src ? `<div class="ps-img"><img src="${esc(b.fimg.src)}" alt=""><button type="button" class="link" data-act="pp-bildweg">Bild entfernen</button></div>` : '') : ''}${T.link}${aus}`)
      + ppSecHTML('zeit', 'Phase und Zeit', esc(zeitSt), () => zeit() + `<label class="ps-f"><span>Sozialform</span><select data-k="soz"><option value="">–</option>${Object.entries(SOZ).map(([k, x]) => `<option value="${k}"${b.soz === k ? ' selected' : ''}>${x.label}</option>`).join('')}</select></label>`)
      + ppSecHTML('eh', 'Erwartung', eh.length ? '<em>eingetragen</em>' : '', () => `<textarea data-k="eh" rows="4" placeholder="ein Punkt je Zeile" aria-label="Erwartung">${esc(tfStr(b.eh))}</textarea><small class="hint">Beim Präsentieren zeigst du sie mit „Erwartung“ oder der Taste E.</small>`)
      + (isBasis() && !b.exit ? '' : ppSecHTML('plan', 'Für den Verlaufsplan', '', () => T.plan));
    return `<div class="card pp-card" data-bid="${b.id}">${h}</div>`;
  }
  const direkt = ['tasks', 'title', 'info', 'quote', 'image'].includes(s.k), wo = lab || 'dem Arbeitsblatt', can = ppCanUnlink(s);
  h = `<section class="ps-link"><b>${PP_IC.link}Steht auch auf ${esc(wo)}</b><p>${direkt ? 'Was du hier schreibst, ändert sich auch auf dem Blatt.' : s.k === 'qr' ? 'Der Code führt zur digitalen Fassung.' : 'Den Inhalt bearbeitest du auf dem Blatt, die Folie zieht mit.'}</p>${can ? '<button class="btn sm" type="button" data-act="pp-unlink">Nur diese Folie ändern</button>' : ''}<button class="${direkt ? 'link' : 'btn sm'}" type="button" data-act="pp-ab">Auf dem Blatt bearbeiten</button></section>`;
  if (s.k === 'tasks' && blk) {
    const L = s.items.filter(x => blk.items && blk.items.includes(x.it)), n = L.filter(x => ehLines(x.it).length).length;
    h += ppSecHTML('aus', 'Aussehen der Folie', blk.stufig ? 'schrittweise' : '', () => ppStufigHTML(blk) + aus) + ppSecHTML('zeit', 'Phase und Zeit', esc(zeitSt), zeit)
      + ppSecHTML('eh', 'Erwartung', n ? `<em>${n === L.length ? 'eingetragen' : `${n} von ${L.length}`}</em>` : '', () => L.map(x => `<label class="ps-f"><span>${x.no ? 'Aufgabe ' + x.no : 'Auftrag'}</span>${rtField(`items.${blk.items.indexOf(x.it)}.eh`, x.it.eh || '', { mode: 'inline', rows: 2, ph: 'ein Punkt je Zeile', aria: 'Erwartung' })}</label>`).join('') + '<small class="hint">Steht auch in der Lehrerfassung.</small>');
  } else if (ppPhaseHTML(s)) h += ppSecHTML('zeit', 'Phase', esc(zeitSt), () => ppPhaseHTML(s));
  return `<div class="card pp-card"${blk ? ` data-bid="${blk.id}"` : ''}>${h}</div>`;
}
function ppPanelRender(force) {
  const on = ppOn(); [['pp-panel', ppPanelHTML], ['pp-side', ppSideHTML]].forEach(([id, f]) => {
    const p = document.getElementById(id); if (!p) return; if (!on) { p.hidden = true; p.innerHTML = ''; return; }
    const a = document.activeElement; if (!force && a && p.contains(a) && (a.matches('input:not([type="checkbox"]),textarea,select') || a.isContentEditable)) return;
    const st = p.scrollTop; p.innerHTML = f(); p.hidden = !p.innerHTML; p.scrollTop = st; });
  if (!on) { $('#preview-scroll').style.flex = ''; feBarWeg(); }
  // Oben rechts startet die Präsentation bei der Folie, die gerade zu sehen ist
  const b = $('#btn-pres'); if (b) { b.dataset.act = on ? 'pp-here' : 'pres-go'; b.querySelector('span').textContent = on ? 'Ab hier präsentieren' : 'Präsentieren'; b.title = on ? 'Präsentation ab dieser Folie (Umschalt+F5), von vorn mit F5' : 'Präsentation der Stunde am Beamer zeigen (F5)'; }
}
// Über der Folie: nur, was man ständig braucht
function ppRibbonHTML() {
  const s = PP.S[PP.cur], own = ppOwn(s), blk = ppBlockOf(s), mn = blk && (own || s.k === 'tasks') ? itMin(blk) : 0;
  const B = (pv, ic, l, dis, title, extra) => `<button type="button" class="pp-rb${extra || ''}" data-pv="${pv}"${dis ? ' disabled' : ''} title="${esc(title || l)}">${ic}<span>${l}</span></button>`;
  return `<div class="pp-rib" role="toolbar" aria-label="Folie bearbeiten"><span class="pp-nr">Folie ${PP.S.length ? PP.cur + 1 : 0} von ${PP.S.length}</span><div class="pp-rm">${B('pp-dup', PP_IC.dup, 'Duplizieren', !s || !own && !ppCanUnlink(s), own ? 'Folie duplizieren' : 'Kopie als eigene Folie')}${B('pp-bild', PP_IC.bild, 'Bild', !s, 'Bild auf die Folie setzen. Geht auch mit Ziehen oder Strg+V')}${B('pp-zeit', PP_IC.uhr, mn ? mn + ' Min.' : 'Zeit', !blk || !(own || s.k === 'tasks'), 'Zeit und Phase der Folie')}${B(own ? 'pp-del' : 'pp-hide', own ? PP_IC.del : PP_IC.hide, own ? 'Löschen' : 'Ausblenden', !s, own ? 'Folie löschen' : 'Folie aus der Präsentation nehmen, auf dem Blatt bleibt alles')}</div><button type="button" class="pp-rb pp-mehrb" data-pv="pp-mehr" aria-haspopup="true" title="PowerPoint-Datei, Zeitplan, Ansicht beim Präsentieren">${PP_IC.mehr}<span>Mehr</span></button><button type="button" class="pp-rb pp-seiteb" data-pv="pp-seite" aria-pressed="${!!state.ppSeite}" title="Aussehen, Phase, Zeit und Erwartung">${PP_IC.list}<span>Mehr zur Folie</span></button></div>`;
}
// Aufklappmenü: hinter „Mehr“ und per Rechtsklick auf eine Folie links
function ppMenu(L, x, y) {
  const da = document.getElementById('pp-menu'); if (da) { da.remove(); if (da.dataset.x === String(x)) return; }
  const g = document.createElement('div'); g.id = 'pp-menu'; g.className = 'pp-menu'; g.dataset.x = x; g.setAttribute('role', 'menu');
  g.innerHTML = L.filter(Boolean).map((o, i) => o === '|' ? '<i></i>' : `<button type="button" role="menuitem${o.an == null ? '' : 'radio'}" data-i="${i}"${o.an == null ? '' : ` aria-checked="${!!o.an}"`}${o.aus ? ' disabled' : ''}><span>${esc(o.l)}</span>${o.kb ? `<kbd>${esc(o.kb)}</kbd>` : ''}</button>`).join('');
  const M = L.filter(Boolean); document.body.append(g); g.style.left = Math.max(8, Math.min(innerWidth - g.offsetWidth - 8, x)) + 'px'; g.style.top = Math.max(8, Math.min(innerHeight - g.offsetHeight - 8, y)) + 'px';
  const zu = e => { if (e && e.type === 'keydown' && e.key !== 'Escape' || e && e.type === 'mousedown' && g.contains(e.target)) return; g.remove(); document.removeEventListener('mousedown', zu, true); document.removeEventListener('keydown', zu, true); };
  setTimeout(() => { document.addEventListener('mousedown', zu, true); document.addEventListener('keydown', zu, true); }, 0);
  g.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; zu(); M[+b.dataset.i].f(); }); const f = g.querySelector('button:not(:disabled)'); if (f) f.focus({ preventScroll: true });
}
function ppMehr(a) {
  const pm = presModeOf(state.sheet.klasse), cur = (state.prefs && state.prefs.trans) || 'none', r = a.getBoundingClientRect();
  ppMenu([{ l: 'Von vorn präsentieren', kb: 'F5', f: () => openPres(0) }, { l: 'Beim Präsentieren: nur die Folie', an: pm !== 'tafel', f: () => { setPresMode('folien'); } }, { l: 'Beim Präsentieren: Folie mit Timer', an: pm === 'tafel', f: () => { setPresMode('tafel'); } }, '|',
    { l: 'Zeitplan und Folienauswahl', f: () => ppAct('pp-list', a) }, { l: 'Als PowerPoint-Datei', f: () => exportPPTX() }, { l: 'Einstellungen der Folien', f: () => openSettings('pres') },
    ...(ADM.is ? ['|', ...Object.entries(PR_VT).map(([k, l]) => ({ l: 'Übergang: ' + l, an: cur === k, f: () => ppAct('pp-trans', { dataset: { v: k } }) }))] : [])], r.right - 270, r.bottom + 6);
}
function ppRefresh(scroll) { feAus(); renderEditor(); clearTimeout(renderTimer); renderPreview(); ppPanelRender(true); if (scroll) ppAfterStrip(); }
function ppSelect(i) {
  const S = PP.S.length ? PP.S : ppSlides(); if (!S.length) return; i = Math.max(0, Math.min(S.length - 1, i));
  const blk = ppBlockOf(S[i]), A = ppABof(blk); PP.cur = i;
  if (A && state.sheet.abs && A.k !== (state.sheet.abActive || 0)) { abSwitch(A.k); hist.last = histSig(state.sheet); }
  ppRefresh(true); const th = document.querySelector(`#pp-strip .pp-th[data-i="${PP.cur}"]`); if (th) th.focus({ preventScroll: true });
}
function ppSelectBlock(blk) { const S = ppSlides(); const i = S.findIndex(x => x.b === blk); if (i >= 0) PP.cur = i; }
function ppConfirm(title, text, ok, fn) {
  const ov = document.createElement('div'); ov.className = 'pp-cf-ov';
  ov.innerHTML = `<div class="pp-cf" role="alertdialog" aria-modal="true" aria-labelledby="pp-cf-h"><h3 id="pp-cf-h">${title}</h3><p>${text}</p><div class="pp-cf-a"><button type="button" class="btn" data-cf="no">Abbrechen</button><button type="button" class="btn primary" data-cf="ok">${ok}</button></div></div>`;
  document.body.append(ov); const close = () => { ov.remove(); document.removeEventListener('keydown', key, true); };
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
  document.addEventListener('keydown', key, true);
  ov.addEventListener('click', e => { const b = e.target.closest('[data-cf]'); if (e.target === ov || (b && b.dataset.cf === 'no')) close(); else if (b) { close(); fn(); } });
  setTimeout(() => { const b = ov.querySelector('[data-cf="ok"]'); if (b) b.focus(); }, 0);
}
// Verknüpfung einer Folie lösen: aus dem Inhalt des Bausteins wird eine eigene Folie (Unterrichtsschritt mit Folie), der Baustein verschwindet von den Folien
function ppUnlinkDo(s, kopie) {
  const blk = ppBlockOf(s); const A = s.k === 'title' ? null : ppABof(blk); if (s.k !== 'title' && !A) return;
  const P = state.sheet; snapshot(); let nb = null;
  const off = new Set(Array.isArray(P.meta.presOff) ? P.meta.presOff : []);
  const make = () => {
    const m = state.sheet.meta, blocks = state.sheet.blocks; const n = newBlock('step'); n.tpl = 'frei'; n.pp = true; let at = 0;
    if (s.k === 'title') { Object.assign(n, { fol: 'titel', title: 'Titelfolie', head: plainText(stTitle(P) || m.title || ''), text: plainText(m.topic || '') }); if (!kopie) off.add('title'); at = 0; }
    else {
      at = blocks.indexOf(blk) + 1; const b = blk;
      if (s.k === 'tasks') {
        const nos = s.items.map(x => x.no).filter(Boolean); const one = s.items.length === 1;
        Object.assign(n, { fol: 'text', title: one && nos.length ? 'Aufgabe ' + nos[0] : 'Arbeitsauftrag', head: one ? (nos.length ? 'Aufgabe ' + nos[0] : 'Arbeitsauftrag') : nos.length > 1 ? `Aufgaben ${nos[0]}–${nos[nos.length - 1]}` : 'Arbeitsauftrag',
          text: s.items.map(x => (one || !x.no ? '' : x.no + '. ') + ohneFelder(tfStr(x.it.text)).trim()).join('\n'), eh: s.items.map(x => tfStr(x.it.eh).trim()).filter(Boolean).join('\n') });
        const it0 = s.items[0] && s.items[0].it; if (it0) { n.ph = itPh(it0) || itPh(b) || ''; n.soz = it0.soz || ''; n.min = String(itMin(b) || itMin(it0) || ''); }
        if (!kopie) s.items.forEach(x => { const k = b.items.indexOf(x.it); if (k >= 0) off.add(b.id + ':' + k); }); if (b.stufig) n.stufig = true;
      } else if (s.k === 'mat') { Object.assign(n, { fol: 'text', title: plainText(matTitle(b) || '') || 'Material', head: plainText(matTitle(b) || '') || (s.tag || 'Material'), text: tfStr(b.text) }); if (!kopie) delete b.pres; }
      else if (s.k === 'info') { Object.assign(n, { fol: 'text', title: tfStr(b.title).trim() || b.kind || 'Info', head: tfStr(b.title).trim() || b.kind || 'Info', text: tfStr(b.text) }); if (!kopie) delete b.pres; }
      else if (s.k === 'quote') { Object.assign(n, { fol: 'zitat', title: 'Zitat', quote: tfStr(b.text), author: tfStr(b.author) }); if (!kopie) delete b.pres; }
      else if (s.k === 'image') { Object.assign(n, { fol: 'bild', title: 'Bild', src: b.src, cap: tfStr(b.caption) }); if (!kopie) delete b.pres; }
      if (!n.ph && itPh(b)) n.ph = itPh(b);
    }
    blocks.splice(at, 0, n); nb = n;
  };
  if (A && state.sheet.abs && A.k !== (P.abActive || 0)) withAB(A.k, make); else make();
  P.meta.presOff = [...off];
  changed(true); ppSelectBlock(nb); ppRefresh(true);
  toast(kopie ? 'Kopie als eigene Folie eingefügt' : 'Diese Folie ist jetzt eigenständig. Das Blatt bleibt, wie es ist.', 'Rückgängig', () => { histUndo(); ppRefresh(true); });
}
// Baustein in irgendeinem AB der Stunde
function ppAnyBlock(id) { const P = state.sheet; return (P.blocks || []).find(b => b.id === id) || (P.abs || []).flatMap(a => a.blocks || []).find(b => b.id === id) || null; }
function ppHide(s) {
  const P = state.sheet; const off = new Set(Array.isArray(P.meta.presOff) ? P.meta.presOff : []); const blk = ppBlockOf(s);
  if (s.k === 'title') off.add('title');
  else if (s.k === 'abhead') { const labs = Array.isArray(s.par) ? s.par.map(p => p.lab) : [s.lab]; stABs().filter(x => labs.includes(abLabel(x.meta, x.k))).forEach(A => off.add('ab:' + A.id)); }
  // zusammengeführte Aufgabenfolie (arbeitsteilig): alle beteiligten Aufgabenbausteine ausblenden
  else if (s.k === 'tasks' && Array.isArray(s.mbids) && s.mbids.length > 1) s.mbids.forEach(id => { const b = ppAnyBlock(id); if (b && b.items) b.items.forEach((it, k) => off.add(b.id + ':' + k)); });
  else if (s.k === 'qr') off.add(P.abs ? 'qr:' + (stABs()[P.abActive || 0] || {}).id : 'qr');
  else if (s.k === 'tasks' && blk) s.items.forEach(x => { const k = blk.items.indexOf(x.it); if (k >= 0) off.add(blk.id + ':' + k); });
  else if (blk) { if (PRES_OPT.has(blk.type)) delete blk.pres; else off.add(blk.id); }
  P.meta.presOff = [...off]; changed(true); ppRefresh(true);
  toast('Folie ausgeblendet. Unter „Mehr → Zeitplan und Folienauswahl“ holst du sie zurück.', 'Rückgängig', () => { histUndo(); ppRefresh(true); });
}
/* Verschieben: Zwischen Folien desselben Bausteins passt nichts dazwischen, und Folien vom Blatt behalten untereinander die Reihenfolge des Blatts.
   Eigene Folien dürfen überall hin. Lücke g liegt vor Folie g (0 … S.length). */
function ppZiel(s, g) {
  const S = PP.S, b = ppBlockOf(s), L = stABs(); if (!b || s.k === 'title' || s.k === 'abhead') return null; const aus = L.find(A => A.blocks.includes(b)); if (!aus) return null;
  let v = S[g - 1], n = S[g]; const bv = ppBlockOf(v), bn = ppBlockOf(n); if (bv === b || bn === b) return { bleibt: 1 }; if (bv && bv === bn) return null;
  const Av = ppABof(bv), An = ppABof(bn), nach = Av && !(An && !Av) ? Av : An || (v && v.k === 'abhead' ? L.find(A => abLabel(A.meta, A.k) === v.lab) : null) || L[0], arr = nach.blocks;
  if (!ppOwn(s)) { // Reihenfolge der Blatt-Bausteine unter sich bleibt
    if (nach !== aus) return null; const R = arr.filter(x => x.type !== 'step'), i = R.indexOf(b), pos = bv && arr.includes(bv) ? arr.indexOf(bv) + 1 : bn && arr.includes(bn) ? arr.indexOf(bn) : 0;
    const vor = arr.slice(0, pos).filter(x => x !== b && x.type !== 'step').length; if (vor !== i) return null; }
  return { aus, nach, bv: bv && arr.includes(bv) ? bv : null, bn: bn && arr.includes(bn) ? bn : null };
}
function ppMoveTo(i, g) {
  const s = PP.S[i], z = s && ppZiel(s, g); if (!z) { toast('Folien vom Blatt behalten ihre Reihenfolge. Auf dem Blatt kannst du sie umstellen.', 'Zum Blatt', () => ppAct('pp-ab', { dataset: {} })); return false; } if (z.bleibt) return false;
  const b = ppBlockOf(s); if (hist.timer) histCommit(); z.aus.blocks.splice(z.aus.blocks.indexOf(b), 1); const at = z.bv ? z.nach.blocks.indexOf(z.bv) + 1 : z.bn ? z.nach.blocks.indexOf(z.bn) : 0; z.nach.blocks.splice(at, 0, b);
  if (state.sheet.abs && z.nach.k !== (state.sheet.abActive || 0)) abSwitch(z.nach.k); changed(true); ppSlides(); const j = PP.S.findIndex(x => ppBlockOf(x) === b); if (j >= 0) PP.cur = j; ppRefresh(true); return true;
}
function ppMove(dir) { const s = PP.S[PP.cur]; if (!s) return; let g = PP.cur + (dir < 0 ? -1 : 2); while (g >= 0 && g <= PP.S.length) { const z = ppZiel(s, g); if (z && !z.bleibt) return ppMoveTo(PP.cur, g); if (!z && !ppOwn(s)) break; g += dir; } }
// Neue eigene Folie hinter Folie i; sie übernimmt die Phase ihrer Umgebung, damit die Phasenleiste nicht springt
function ppNeu(k, i) {
  const s = PP.S[i == null ? PP.cur : i], blk = ppBlockOf(s), A = ppABof(blk); if (A && state.sheet.abs && A.k !== (state.sheet.abActive || 0)) abSwitch(A.k);
  const blocks = state.sheet.blocks, at = blk && blocks.includes(blk) ? blocks.indexOf(blk) + 1 : (s && (s.k === 'title' || s.k === 'abhead') ? 0 : blocks.length); zwNew(k, at); const nb = state.sheet.blocks[at]; if (!nb) return null; nb.pp = true; toast('Neue Folie eingefügt', 'Rückgängig', () => { histUndo(); ppRefresh(true); });
  if (!['sichs', 'vergl', 'reserve'].includes(k)) { const p = (s && ppPhOf(s)) || '', n = PP.S[(i == null ? PP.cur : i) + 1], q = p && p !== '__mix' ? p : (n && ppPhOf(n)) || ''; if (q && q !== '__mix') nb.ph = q; else if (s && s.k !== 'title') delete nb.ph; }
  return nb;
}
function ppInsert(k) {
  const nb = ppNeu(k); if (!nb) return; state.zwOpen = null; ppSelectBlock(nb); if (k === 'equiz' || k === 'video' || k === 'bild') PP.auf.add('inhalt'); ppRefresh(true); feStart(k);
}
function ppGal(anchor) {
  const old = document.getElementById('pp-gal'); if (old) { old.remove(); return; }
  const g = document.createElement('div'); g.id = 'pp-gal'; g.className = 'pp-gal'; g.setAttribute('role', 'menu');
  g.innerHTML = `<div class="pp-gal-h">Neue Folie nach Folie ${PP.S.length ? PP.cur + 1 : 0}</div><div class="pp-gal-g">${ZW_KINDS.map(([k, l, d]) => `<button type="button" role="menuitem" data-ppk="${k}"><span class="pp-gal-p pp-gal-${k}"><i></i><i></i><i></i></span><b>${esc(l)}</b><small>${esc(d)}</small></button>`).join('')}</div>`;
  document.body.append(g); const r = anchor.getBoundingClientRect(); g.style.left = Math.max(8, Math.min(innerWidth - g.offsetWidth - 8, r.left)) + 'px'; g.style.top = Math.min(innerHeight - g.offsetHeight - 8, r.bottom + 6) + 'px';
  const close = e => { if (e && g.contains(e.target)) return; g.remove(); document.removeEventListener('mousedown', close, true); };
  setTimeout(() => document.addEventListener('mousedown', close, true), 0);
  g.addEventListener('click', e => { const b = e.target.closest('[data-ppk]'); if (!b) return; close(); ppInsert(b.dataset.ppk); });
  const f = g.querySelector('button'); if (f) f.focus();
}
function ppAct(act, a) {
  const s = PP.S[PP.cur];
  if (act === 'pp-sel') return ppSelect(+a.dataset.i);
  if (act === 'pp-ph') return ppSetPh(a.dataset.v);
  if (act === 'pp-phalle') { PP.phAlle = true; ppPanelRender(true); return; }
  if (act === 'pp-sec') { const k = a.dataset.v; if (PP.auf.has(k)) PP.auf.delete(k); else PP.auf.add(k); ppPanelRender(true); const h = document.querySelector(`#pp-side [data-ps="${k}"] .ps-h`); if (h) { h.focus({ preventScroll: true }); h.parentNode.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } return; }
  if (act === 'pp-mehr') return ppMehr(a);
  if (act === 'pp-seite') { state.ppSeite = !state.ppSeite; document.body.classList.toggle('pp-seite', state.ppSeite); renderOut(); return; }
  if (act === 'pp-zeit') { PP.auf.add('zeit'); state.ppSeite = true; document.body.classList.add('pp-seite'); ppPanelRender(true); const f = document.querySelector('#pp-side [data-k="min"]'); if (f) { f.focus(); f.select(); f.closest('.ps').scrollIntoView({ block: 'nearest' }); } return; }
  if (act === 'pp-bild') return ppBildWahl();
  if (act === 'pp-bildweg') { if (s && s.b && s.b.fimg) { snapshot(); delete s.b.fimg; changed(true); ppRefresh(true); toast('Bild entfernt', 'Rückgängig', () => { histUndo(); ppRefresh(true); }); } return; }
  if (act === 'pp-gal') { if (a.dataset.after != null && PP.S[+a.dataset.after]) { PP.cur = +a.dataset.after; document.querySelectorAll('#pp-strip .pp-th').forEach(x => x.classList.toggle('on', +x.dataset.i === PP.cur)); } return ppGal(a); }
  if (act === 'pp-here') return openPres(PP.cur);
  if (act === 'pp-mode') { setPresMode(a.dataset.v); renderOut(); return; }
  if (act === 'pp-trans') { if (PR_VT[a.dataset.v] && ADM.is) { state.prefs.trans = a.dataset.v; savePrefs(); renderOut(); toast('Folienübergang: ' + PR_VT[a.dataset.v]); } return; }
  if (act === 'pp-list') { state.ppList = !state.ppList; renderEditor(); clearTimeout(renderTimer); renderPreview(); ppPanelRender(true); applyResponsive(); return; }
  if (!s) return;
  if (act === 'pp-up' || act === 'pp-down') return ppMove(act === 'pp-up' ? -1 : 1);
  if (act === 'pp-dup' && !ppOwn(s)) { if (ppCanUnlink(s)) ppUnlinkDo(s, true); return; }
  if (act === 'pp-dup' && ppOwn(s)) { const blocks = state.sheet.blocks; const i = blocks.indexOf(s.b); if (i < 0) return; const c = clone(s.b); c.id = 'b' + uid(); blocks.splice(i + 1, 0, c); changed(true); ppSelectBlock(c); ppRefresh(true); toast('Folie dupliziert', 'Rückgängig', () => { histUndo(); ppRefresh(true); }); return; }
  if (act === 'pp-del' && ppOwn(s)) { const blocks = state.sheet.blocks; const i = blocks.indexOf(s.b); if (i < 0) return; snapshot(); blocks.splice(i, 1); if (PP.cur > 0) PP.cur--; changed(true); ppRefresh(true); toast('Folie gelöscht', 'Rückgängig', () => { histUndo(); ppRefresh(true); }); return; }
  if (act === 'pp-hide' && !ppOwn(s)) return ppHide(s);
  if (act === 'pp-unlink' && ppCanUnlink(s)) return ppUnlinkDo(s);
  if (act === 'pp-ab' && !ppOwn(s)) { const blk = ppBlockOf(s); setArea('blatt'); if (blk) { state.sel = blk.id; openOnly(blk.id); renderEditor(); const c = $(`#editor [data-bid="${blk.id}"]`); if (c) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); } return; }
}
function renderPresPreview(host) {
  if (ppOn()) return ppStage(host);
  let S = []; try { S = presSlides(true); } catch (err) { console.error(err); }
  if (!S.length) { host.innerHTML = '<div class="pv-empty">Keine Folie ausgewählt. Links unter „Folien“ lassen sich Folien wählen.</div>'; return 0; }
  const bar = S.bar || []; const w = Math.max(240, $('#preview-scroll').clientWidth - 48); const cols = w > 760 ? 2 : 1; const tw = Math.floor((w - (cols - 1) * 18) / cols);
  host.innerHTML = `<div class="pr-grid" style="--k:${(tw / 1600).toFixed(4)};--tw:${tw}px;--cols:${cols}">${S.map((x, i) => `<button type="button" class="pr-thumb" data-pres="${i}" title="Ab dieser Folie präsentieren"><div class="pr-slide pr-k-${x.k}${bar.length ? ' has-bar' : ''}"><div class="pr-accent"></div>${presSlideHTML(x, bar)}${presBarHTML(bar, x.bi)}<div class="pr-foot"><span></span><span>${i + 1}</span></div></div><span class="pr-tn">${i + 1}</span></button>`).join('')}</div>`;
  const grid = host.firstChild; setAccent(grid, state.sheet.meta);
  grid.querySelectorAll('.pr-thumb .pr-slide').forEach((sl, i) => { const f = sl.querySelector('.pr-fit'), body = sl.querySelector('.pr-body'); try { if (f && body && PR_MAX[S[i].k]) fitUp(f, body, PR_MAX[S[i].k]); tfDraw(sl); phbFit(sl); } catch {} });
  return S.length;
}

