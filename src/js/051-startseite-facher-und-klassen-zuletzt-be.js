/* ================= Startseite: Fächer und Klassen, zuletzt bearbeitet, neu geteilt ================= */
const LS_HOME = 'abw.homeStart', LS_SHSEEN = 'abw.sharedSeen';
// Wann die Startseite von selbst kommt: 'pause' (Standard) beim ersten Mal und nach mindestens drei Stunden ohne die App, 'always' bei jedem Laden, '0' nie
const LS_LASTSEEN = 'abw.lastSeen', HOME_PAUSE = 3 * 36e5;
const homeMode = () => { const v = lsGet(LS_HOME); return v === '0' ? 'never' : v === 'always' ? 'always' : 'pause'; };
const homeOn = () => homeMode() !== 'never';
const HOME_MODES = [['pause', 'nach einer Pause'], ['always', 'immer'], ['never', 'nie']];
const homeModeSet = v => lsSet(LS_HOME, v === 'never' ? '0' : v === 'always' ? 'always' : 'pause');
function homeAutoDue() {
  const m = homeMode(); if (m === 'never') return false; if (m === 'always') return true;
  const t = +(lsGet(LS_LASTSEEN) || 0); return !t || Date.now() - t > HOME_PAUSE;
}
const homeTouch = () => lsSet(LS_LASTSEEN, Date.now());
const hmS = { open: false, seen: 0, busy: '', hold: false, pend: false, raf: 0, html: '' };
// Vorschau, die hinter der Startseite liegt, nachholen: im Leerlauf oder spätestens beim Schließen
function homeFlushPreview() { hmS.hold = false; if (hmS.pend) { hmS.pend = false; renderPreview(); } }
function relTime(t) {
  t = +t || 0; if (!t) return ''; const d = Date.now() - t, m = 6e4, h = 36e5, D = 864e5;
  if (d < 2 * m) return 'gerade eben'; if (d < h) return `vor ${Math.round(d / m)} Min.`; if (d < D) return `vor ${Math.round(d / h)} Std.`;
  const days = Math.floor(d / D); if (days === 1) return 'gestern'; if (days < 7) return `vor ${days} Tagen`;
  return new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
}
const HM_IC = {
  ks: '<rect x="1.8" y="2.5" width="12.4" height="8.8" rx="1.2"/><path d="M5.5 14l1.5-2.7M10.5 14 9 11.3"/><circle cx="5.7" cy="6.9" r="1.9"/><path d="M9.5 5.5h2.5M9.5 8.2h2.5"/>',
  plus: '<path d="M8 3v10M3 8h10"/>', go: '<path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"/>', list: '<path d="M2.5 3.5h4l1.2 1.5h5.8v7.5h-11z"/>',
  share: '<circle cx="4" cy="8" r="1.8"/><circle cx="12" cy="4" r="1.8"/><circle cx="12" cy="12" r="1.8"/><path d="M5.6 7.2l4.8-2.4M5.6 8.8l4.8 2.4"/>',
  take: '<path d="M8 2.5v8M4.5 7 8 10.5 11.5 7"/><path d="M3 13.5h10"/>', doc: '<path d="M4 1.8h5.5l2.5 2.5v9.9H4z"/><path d="M9.5 1.8v2.5H12M6 8h4M6 10.5h4"/>'
};
const hmI = k => `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HM_IC[k]}</svg>`;
function homeOpen(auto) {
  if (DG_VIEW || MAPPE_LOCK) return;
  closeGloss(); closeZl(); closeMenu(); const was = hmS.open; hmS.open = true; if (!was) hmS.view = ''; hmS.seen = +(lsGet(LS_SHSEEN) || 0); hmS.auto = !!auto; hmS.html = '';
  if (auto) { hmS.hold = true; const go = () => setTimeout(homeFlushPreview, 0); if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1200); }
  if (canShare()) shareLoad().then(homeRender).catch(() => {});
  homeRenderNow(); if (!was) { const r = $('#home-root'); r.classList.remove('out'); r.classList.add('in'); setTimeout(() => r.classList.remove('in'), 260); } document.body.classList.add('home-on');
  setTimeout(() => { const f = document.querySelector('#home-root .hm-cta'); if (f && !auto) f.focus({ preventScroll: true }); }, 40);
}
function homeClose() {
  if (!hmS.open) return; hmS.open = false; document.body.classList.remove('home-on');
  if (state.shared && state.shared.length) lsSet(LS_SHSEEN, Math.max(...state.shared.map(x => +new Date(x.updatedAt) || 0)));
  cancelAnimationFrame(hmS.raf); hmS.raf = 0; homeFlushPreview();
  const r = $('#home-root'); r.classList.add('out'); setTimeout(() => { if (!hmS.open) { r.innerHTML = ''; r.classList.remove('out'); hmS.html = ''; } }, 180);
}
// Neu zeichnen gebündelt: mehrere Anlässe kurz hintereinander (Liste geladen, geteilte Stunden da) ergeben ein Zeichnen, gleicher Inhalt keines
function homeRender() { if (!hmS.open || hmS.raf) return; hmS.raf = requestAnimationFrame(() => { hmS.raf = 0; homeRenderNow(); }); }
function homeRenderNow() {
  const root = $('#home-root'); if (!root || !hmS.open) return;
  const now = new Date(), hr = now.getHours();
  const greet = hr < 11 ? 'Guten Morgen' : hr < 18 ? 'Guten Tag' : 'Guten Abend';
  const autor = String((state.prefs && state.prefs.autor) || '').trim();
  const lib = [...(state.lib || [])].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const byKl = {}; lib.forEach(d => { (byKl[d.klasse] = byKl[d.klasse] || []).push(d); });
  const fachs = [...new Set(KLASSEN.map(k => k.fach || 'deutsch'))];
  const acc = k => (ACCENTS[k.accent] || ACCENTS.tinte);
  const cur = state.sheet; const curT = cur ? stTitle(cur) : '';
  const klCard = k => { const L = byKl[k.id] || []; const a = acc(k); const last = L[0];
    return `<article class="hm-kl${state.klasse === k.id ? ' cur' : ''}" style="--ka:${a.c};--kt:${a.t}">
      <button type="button" class="hm-kl-main" data-hm="kl" data-k="${esc(k.id)}" title="${esc(k.label)} öffnen">
        <span class="hm-kl-badge">${esc((k.label.match(/\d+(?:\/\d+)?/) || [k.label.slice(0, 2)])[0])}</span>
        <span class="hm-kl-t"><b>${esc(k.label)}</b><small>${esc([k.course, k.school].filter(Boolean).join(' · '))}</small></span>
        <span class="hm-kl-n"><b>${L.length}</b><small>${L.length === 1 ? 'Stunde' : 'Stunden'}</small></span>
      </button>
      <div class="hm-kl-last">${last ? `<button type="button" class="link" data-hm="open" data-id="${esc(last.id)}">${hmI('doc')}<span>${esc(last.title || 'Ohne Titel')}</span></button><small>${esc(relTime(last.updatedAt))}</small>` : '<small>Noch keine Stunde</small>'}</div>
      <div class="hm-kl-acts"><button type="button" class="link" data-hm="new" data-k="${esc(k.id)}">${hmI('plus')}Neue Stunde</button><button type="button" class="link" data-hm="all" data-k="${esc(k.id)}" title="Alle Stunden dieser Klasse">${hmI('list')}${isBasis() ? 'Alle Stunden' : 'Alle'}</button>${isBasis() ? '' : `<button type="button" class="link" data-hm="ks" data-k="${esc(k.id)}" title="Klassenbildschirm: Timer, ${k.stufe === 'gs' ? 'Tagesplan, ' : ''}Gruppen und Szenen am Beamer, ohne eine Stunde zu öffnen">${hmI('ks')}Bildschirm</button>`}</div>
    </article>`; };
  const recent = lib.slice(0, 8);
  const recentH = recent.length ? `<ol class="hm-rec">${recent.map(d => { const k = KL(d.klasse), a = acc(k); return `<li><button type="button" data-hm="open" data-id="${esc(d.id)}" style="--ka:${a.c}">
      <span class="hm-rec-t">${d.nr && d.nr !== '0' ? `<em>AB ${esc(d.nr)}</em>` : ''}<b>${esc(d.title || 'Ohne Titel')}</b></span>
      <span class="hm-rec-m"><i></i>${esc(k.label)}${d.abs > 1 ? ` · ${d.abs} Arbeitsblätter` : ''}</span><time>${esc(relTime(d.updatedAt))}</time></button></li>`; }).join('')}</ol>`
    : `<div class="hm-empty"><p>Noch keine gespeicherten Stunden.</p><button type="button" class="btn primary" data-hm="new" data-k="${esc(state.klasse)}">${hmI('plus')}Erste Stunde anlegen</button></div>`;
  let shareH;
  if (!canShare()) shareH = `<div class="hm-empty"><p>Geteilte Stunden von Kolleginnen und Kollegen siehst du, wenn du angemeldet bist.</p>${store.sb ? `<button type="button" class="btn" data-hm="login">Anmelden</button>` : ''}</div>`;
  else if (!state.shared) { if (!state.shareLoading) { state.shareLoading = true; setTimeout(() => shareLoad(true).finally(() => { state.shareLoading = false; homeRender(); }), 0); } shareH = '<div class="hm-empty"><p>Wird geladen …</p></div>'; }
  else {
    const L = sharedVis().filter(x => !x.mine).sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)).slice(0, 6);
    shareH = L.length ? `<ul class="hm-sh">${L.map(x => { const nu = +new Date(x.updatedAt) > hmS.seen; return `<li class="${nu ? 'nu' : ''}">
        <div class="hm-sh-h"><b>${esc(x.title)}</b>${nu ? '<span class="hm-new">neu</span>' : ''}</div>
        ${shareTags(x, 4)}<div class="hm-sh-m">${autorBadge(x)}${esc([(FAECHER[x.fach] || {}).label, x.klasse, x.autor ? 'von ' + x.autor : '', relTime(+new Date(x.updatedAt))].filter(Boolean).join(' · '))}</div>
        ${x.text ? `<p>${esc(x.text.length > 140 ? x.text.slice(0, 138) + ' …' : x.text)}</p>` : ''}
        <div class="hm-sh-a">${hmS.busy === x.id ? '<small>Wird übernommen …</small>' : `<button type="button" class="link" data-hm="take" data-sid="${esc(x.id)}">${hmI('take')}In „${esc(KL(state.klasse).label)}“ übernehmen</button>`}</div></li>`; }).join('')}</ul>`
      : `<div class="hm-empty"><p>${state.sharedErr ? esc(state.sharedErr) : (state.shared.length ? 'In deinen Fächern hat noch niemand eine Stunde geteilt.' : 'Noch keine geteilten Stunden von anderen.')}</p></div>`;
  }
  const nMine = canShare() && state.shared ? state.shared.filter(x => x.mine).length : 0;
  const giveH = cls => `<div class="hm-give ${cls}"><svg class="hm-give-ic" viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="9" width="17" height="22" rx="3" fill="#fff" stroke="currentColor" stroke-width="2"/><rect x="18" y="5" width="17" height="22" rx="3" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="2"/><path d="M9 16h9M9 20.5h7M9 25h8M22 12h9M22 16.5h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M26 30.5c-1.8-1.3-4-3-4-5a2 2 0 0 1 4-.6 2 2 0 0 1 4 .6c0 2-2.2 3.7-4 5z" fill="#E0565B"/></svg>
    <div class="hm-give-t"><b>Spar deinen Kolleg*innen einen Abend Arbeit!</b><p>Eine Stunde, die bei dir gut lief, hilft anderen beim Vorbereiten, und beim nächsten Mal profitierst du selbst. Geteilt wird nur, was du auswählst; dein Original bleibt bei dir.</p>
    ${canShare() && state.shared ? rankLine(nMine, true) : ''}</div>
    <div class="hm-give-bs"><button type="button" class="btn hm-give-b" data-hm="${canShare() ? 'give' : 'login'}">${hmI('share')}${canShare() ? 'Eine Stunde teilen' : 'Anmelden und teilen'}</button>${canShare() ? `<button type="button" class="link hm-fame" data-fame-open="1">${trophyI}Wall of Fame</button>` : ''}</div></div>`;
  const nNew = canShare() && state.shared ? sharedVis().filter(x => !x.mine && +new Date(x.updatedAt) > hmS.seen).length : 0;
  // Handy: Das Weiterarbeiten steht groß ganz oben, darunter vier Wege als Kacheln
  const wt = cur && !cur.example ? { id: '', t: curT, k: KL(cur.klasse || state.klasse), z: (lib.find(d => d.id === cur.id) || {}).updatedAt } : lib[0] ? { id: lib[0].id, t: lib[0].title, k: KL(lib[0].klasse), z: lib[0].updatedAt } : null;
  const kachel = (hm, ic, t, k, z = '') => `<button type="button" class="hm-ka" data-hm="${hm}"${k ? ` data-k="${esc(state.klasse)}"` : ''}>${ic}<span>${t}</span>${z}</button>`;
  const heroHandy = () => `<section class="hm-hero hm-hh"><p class="hm-date" id="hm-t">${greet}${autor ? `, ${esc(autor)}` : ''}<span>${esc(now.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'long' }))}</span></p>
      ${wt ? `<button type="button" class="hm-wt" data-hm="${wt.id ? 'open' : 'x'}"${wt.id ? ` data-id="${esc(wt.id)}"` : ''}><span><small>Weiterarbeiten</small><b>${esc(plainText(wt.t || '') || 'Ohne Titel')}</b><em>${esc([wt.k.label, wt.z ? relTime(wt.z) : ''].filter(Boolean).join(' · '))}</em></span>${hmI('go')}</button>` : ''}
      <div class="hm-kas${wt ? '' : ' erst'}">${kachel('new', hmI('plus'), 'Neue Stunde', 1)}${isBasis() ? '' : kachel('ks', hmI('ks'), 'Klassen\u00adbildschirm', 1)}${kachel('vw', vwIc('zau'), 'Blatt verwandeln')}${canShare() ? kachel('shared', hmI('share'), 'Geteilte Stunden', 0, nNew ? `<b class="hm-new">${nNew} neu</b>` : '') : ''}</div></section>`;
  const html = `<div class="hm-top"><div class="hm-brand"><b class="logo" aria-label="LehrWerk"><svg class="logo-i" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="currentColor"/><path d="M7.2 16.8 13.9 10.1M13.9 10.1l2.6-2.6a1.3 1.3 0 0 1 1.8 0l.0 0a1.3 1.3 0 0 1 0 1.8l-2.6 2.6M7.2 16.8l-.6 1.9 1.9-.6" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17.6" cy="6.4" r="1.6" fill="#F5B400"/></svg><span class="logo-l">Lehr</span><span class="logo-w">Werk</span></b><small>Startseite</small></div>
      <div class="hm-top-a">${cur && !handy() ? `<button type="button" class="btn" data-hm="x">${hmI('go')}<span>Weiter${curT ? `<i>: ${esc(curT.length > 34 ? curT.slice(0, 32) + ' …' : curT)}</i>` : ''}</span></button>` : ''}
      ${isBasis() ? '' : `<label class="hm-auto"><span>Von selbst zeigen</span><select data-hm="auto" aria-label="Startseite von selbst zeigen">${HOME_MODES.map(([v, l]) => `<option value="${v}"${homeMode() === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`}</div></div>
    <div class="hm-wrap">
      ${handy() ? heroHandy() : `<section class="hm-hero">
        <svg class="hm-art" viewBox="0 0 400 200" aria-hidden="true"><g fill="none" stroke="#fff" stroke-linecap="round">
          <path d="M40 60h150M40 84h190M40 108h120M40 132h170" stroke-opacity=".16" stroke-width="6"/>
          <rect x="250" y="34" width="110" height="140" rx="10" stroke-opacity=".55" stroke-width="3" fill="#fff" fill-opacity=".08"/>
          <path d="M270 64h70M270 84h56M270 104h66M270 124h44" stroke-opacity=".5" stroke-width="4"/>
          <path d="M226 150c18-30 40-44 66-46" stroke="#FDE68A" stroke-width="5" stroke-opacity=".9"/><circle cx="296" cy="104" r="6" fill="#FDE68A" stroke="none"/></g></svg>
        <div class="hm-hero-in"><p class="hm-date">${esc(now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
          <h1 id="hm-t">${greet}${autor ? `, ${esc(autor)}` : ''}</h1>
          <p class="hm-lead">${lib.length ? `${lib.length} ${lib.length === 1 ? 'Stunde' : 'Stunden'} in ${KLASSEN.length} ${KLASSEN.length === 1 ? 'Klasse' : 'Klassen'}${nNew ? ` · <b>${nNew} neu geteilt</b>` : ''}` : `Leg deine erste Stunde an${nNew ? ` · <b>${nNew} neu geteilt</b>` : '.'}`}</p>
          <div class="hm-hero-a"><button type="button" class="btn hm-cta" data-hm="new" data-k="${esc(state.klasse)}">${hmI('plus')}Neue Stunde in ${esc(KL(state.klasse).label)}</button><button type="button" class="btn hm-ghost" data-hm="vw" title="Am besten Word, sonst PDF oder Foto. LehrWerk baut das Blatt in Bausteinen nach">${vwIc('zau')}Blatt verwandeln${VW_BETA}</button>${isBasis() ? '' : `<button type="button" class="btn hm-ghost" data-hm="ks" data-k="${esc(state.klasse)}" title="Timer, Tagesplan, Gruppen und Szenen am Beamer, ohne eine Stunde zu öffnen">${hmI('ks')}Klassenbildschirm</button>`}${cur ? `<button type="button" class="btn hm-ghost" data-hm="x">${hmI('go')}Weiterarbeiten</button>` : ''}${canShare() ? `<button type="button" class="btn hm-ghost" data-hm="shared">${hmI('share')}Geteilte Stunden${state.shared ? ` <span class="hm-cnt">${sharedVis().filter(x => !x.mine).length}</span>` : ''}${nNew ? ` <span class="hm-new">${nNew} neu</span>` : ''}</button>` : ''}</div></div>
        ${isBasis() ? '' : giveH('hm-give-hero')}
      </section>`}
      ${rpHomeHTML()}<section class="hm-sec" aria-labelledby="hm-kt"><div class="hm-sec-h"><h2 id="hm-kt">Fächer und Klassen</h2><button type="button" class="link" data-hm="klassen">Klassen bearbeiten</button></div>
        ${fachs.map(f => `<div class="hm-fach"><h3>${esc((FAECHER[f] || FAECHER.deutsch).label)}</h3><div class="hm-kls">${KLASSEN.filter(k => (k.fach || 'deutsch') === f).map(klCard).join('')}</div></div>`).join('')}
      </section>
      <div class="hm-cols">
        <section class="hm-sec hm-card" aria-labelledby="hm-rt"><div class="hm-sec-h"><h2 id="hm-rt">Zuletzt bearbeitet</h2>${lib.length > 8 ? `<button type="button" class="link" data-hm="all" data-k="${esc(state.klasse)}">Alle Stunden</button>` : ''}</div>${recentH}</section>
        <section class="hm-sec hm-card" aria-labelledby="hm-st"><div class="hm-sec-h"><h2 id="hm-st">${hmI('share')}Neu geteilt${nNew ? ` <span class="hm-new">${nNew}</span>` : ''}</h2>${canShare() ? '<button type="button" class="link" data-hm="shared">Alle geteilten</button>' : ''}</div>${isBasis() ? '' : giveH('hm-give-card')}${shareH}</section>
      </div>
      ${canShare() && !isBasis() ? (() => { const F = myFaecher(); const L = (FO.threads || []).filter(t => !t.fach || F.has(t.fach)).slice(0, 4); const nU = (FO.threads || []).filter(foUnread).length;
        return `<section class="hm-sec hm-card hm-fo" aria-labelledby="hm-fo"><div class="hm-sec-h"><h2 id="hm-fo">${FOI_SVG}Lehrerzimmer${nU ? ` <span class="hm-new">${nU}</span>` : ''}</h2><button type="button" class="link" data-hm="forum">Alle Themen</button></div>
          ${!FO.threads ? '<p class="hm-empty">Lädt …</p>' : L.length ? `<ul class="hm-fol">${L.map(t => `<li${foUnread(t) ? ' class="new"' : ''}><button type="button" data-hm="forum-t" data-id="${t.id}"><b>${foUnread(t) ? '<i class="fo-dot"></i>' : ''}${esc(t.title)}</b><small>${t.kategorie ? esc(t.kategorie) + ' · ' : ''}${esc(t.autor || '')} · ${t.n_replies ? t.n_replies + (t.n_replies === 1 ? ' Antwort' : ' Antworten') : 'neu'} · ${foWhen(t.last_at)}</small></button></li>`).join('')}</ul>` : '<p class="hm-empty">Noch ist es still. Stell die erste Frage oder teile einen Tipp.</p>'}
          <button type="button" class="btn hm-fo-b" data-hm="forum-new">+ Neues Thema</button></section>`; })() : ''}
      ${donateHTML()}
    </div>`;
  const html2 = hmS.view === 'shared' ? html.slice(0, html.indexOf('<div class="hm-wrap">')) + hmSharedHTML() : html;
  if (html2 === hmS.html) return; hmS.html = html2;
  let box = root.querySelector('.hm'); if (!box) { root.innerHTML = '<div class="hm" role="dialog" aria-modal="true" aria-labelledby="hm-t"></div>'; box = root.firstChild; }
  const st = box.scrollTop; box.innerHTML = html2; box.scrollTop = hmS.top ? 0 : st; hmS.top = false;
  if (hmS.view === 'shared' && hmS.focusQ) { hmS.focusQ = false; const q = box.querySelector('#hm-sq'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
}
async function homeClick(e) {
  const a = e.target.closest('[data-hm]'); if (!a) return; const k = a.dataset.hm;
  const toKl = async kl => { if (kl && kl !== state.klasse) { if (savePending) saveNow(); state.klasse = kl; lsSet(LS.klasse, kl); state.libQuery = ''; renderTabs(); } };
  if (k === 'auto') { if (e.type === 'change') homeModeSet(a.value); return; }
  if (k === 'x') return homeClose();
  if (k === 'vw') return vwOpen();
  if (k === 'ks') return ksOpen(a.dataset.k);
  if (k === 'kl') { const kl = a.dataset.k; homeClose(); if (kl === state.klasse) return; await switchKlasse(kl); return; }
  if (k === 'open') { const d = (state.lib || []).find(x => x.id === a.dataset.id); if (!d) return; homeClose(); await toKl(d.klasse); if (!state.sheet || state.sheet.id !== d.id) await openById(d.id); if (isNarrow()) setView('preview'); return; }
  if (k === 'new') { const kl = a.dataset.k; homeClose(); if (kl !== state.klasse) await switchKlasse(kl); openNew(); return; }
  if (k === 'all') { const kl = a.dataset.k; homeClose(); if (kl !== state.klasse) await switchKlasse(kl); state.libTab = 'mine'; state.libOpen = true; renderLib(); return; }
  if (k === 'shared') { hmS.view = 'shared'; hmS.top = true; if (!state.shared) shareLoad(true); homeRenderNow(); return; }
  if (k === 'back') { hmS.view = ''; hmS.top = true; homeRenderNow(); return; }
  if (k === 'sf') { const F = hmSF(); const f = a.dataset.f, v = a.dataset.v || ''; F[f] = F[f] === v ? '' : v; homeRenderNow(); return; }
  if (k === 'sf-reset') { hmS.sf = null; homeRenderNow(); return; }
  if (k === 'edit') { homeClose(); const x = (state.shared || []).find(y => y.id === a.dataset.sid); if (x) openShare(x.sheetId); return; }
  if (k === 'give') { homeClose(); openSharePick(); return; }
  if (k === 'forum') { homeClose(); forumOpen(); return; }
  if (k === 'forum-t') { homeClose(); forumOpen('thread', a.dataset.id); return; }
  if (k === 'forum-new') { homeClose(); forumOpen().then(() => { FO.view = 'new'; FO.draft = {}; foRender(); }); return; }
  if (k === 'rp') { rpOpen(a.dataset.fid); return; }
  if (k === 'klassen') { homeClose(); openKlassen(false); return; }
  if (k === 'login') { homeClose(); const b = $('#btn-login'); if (b) b.click(); return; }
  if (k === 'take') { hmS.busy = a.dataset.sid; homeRender(); await shareTake(a.dataset.sid); hmS.busy = ''; homeClose(); return; }
}


/* Übersicht „Geteilte Stunden“ auf der Startseite: alle geteilten Stunden aus den eigenen Fächern als Karten, mit Suche und Filtern */
const hmSF = () => hmS.sf || (hmS.sf = { q: '', fach: '', stufe: '', cat: '', sort: 'neu', mine: '' });
function hmSharedHTML() {
  const F = hmSF(); const head = (n, extra = '') => `<div class="hm-wrap hm-shv"><div class="hm-shv-h"><button type="button" class="link hm-back" data-hm="back">${hmI('go')}Zurück zur Startseite</button>
      <h1 id="hm-t">Geteilte Stunden</h1><p class="hm-lead">${n}</p></div>${extra}`;
  if (!canShare()) return head('Geteilte Stunden siehst du, wenn du angemeldet bist.') + `${store.sb ? '<button type="button" class="btn primary" data-hm="login">Anmelden</button>' : ''}</div>`;
  if (!state.shared) return head('Wird geladen …') + '</div>';
  const V = sharedVis(); const fmt = t => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const words = F.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const L = V.filter(x => (!words.length || words.every(w => (x.title + ' ' + x.klasse + ' ' + x.autor + ' ' + (x.text || '') + ' ' + (x.q || '') + ' ' + (x.cats || []).join(' ')).toLowerCase().includes(w)))
      && (!F.fach || (x.fach || 'deutsch') === F.fach) && (!F.stufe || x.stufe === F.stufe) && (!F.cat || (x.cats || []).includes(F.cat)) && (!F.mine || (F.mine === 'ich' ? x.mine : !x.mine)))
    .sort((a, b) => F.sort === 'az' ? String(a.title).localeCompare(String(b.title), 'de') : +new Date(b.updatedAt) - +new Date(a.updatedAt));
  const fachs = [...new Set(V.map(x => x.fach || 'deutsch'))], stufen = STUFEN.filter(([v]) => v && V.some(x => x.stufe === v));
  const cats = [...new Set([...SHARE_CATS.filter(c => V.some(x => (x.cats || []).includes(c))), ...V.flatMap(x => x.cats || []).filter(c => !SHARE_CATS.includes(c))])];
  const chip = (f, v, l, n) => `<button type="button" class="hm-chip" data-hm="sf" data-f="${f}" data-v="${esc(v)}" aria-pressed="${F[f] === v}">${esc(l)}${n != null ? `<small>${n}</small>` : ''}</button>`;
  const cnt = (f, v) => V.filter(x => f === 'fach' ? (x.fach || 'deutsch') === v : f === 'stufe' ? x.stufe === v : (x.cats || []).includes(v)).length;
  const nNew = V.filter(x => !x.mine && +new Date(x.updatedAt) > hmS.seen).length, nMine = V.filter(x => x.mine).length;
  const any = F.q || F.fach || F.stufe || F.cat || F.mine;
  const tools = `<div class="hm-shv-tools"><div class="hm-shv-row"><input class="inp" id="hm-sq" type="search" placeholder="Titel, Thema, Autorin oder Autor suchen" value="${esc(F.q)}" aria-label="Geteilte Stunden durchsuchen">
      <div class="seg sm" role="group" aria-label="Sortieren"><button type="button" data-hm="sf" data-f="sort" data-v="neu" aria-pressed="${F.sort !== 'az'}">Neueste</button><button type="button" data-hm="sf" data-f="sort" data-v="az" aria-pressed="${F.sort === 'az'}">A–Z</button></div>
      ${nMine ? `<div class="seg sm" role="group" aria-label="Von wem"><button type="button" data-hm="sf" data-f="mine" data-v="andere" aria-pressed="${F.mine === 'andere'}">Von anderen</button><button type="button" data-hm="sf" data-f="mine" data-v="ich" aria-pressed="${F.mine === 'ich'}">Von mir</button></div>` : ''}</div>
    ${fachs.length > 1 ? `<div class="hm-chips"><span>Fach</span>${fachs.map(f => chip('fach', f, (FAECHER[f] || FAECHER.deutsch).label, cnt('fach', f))).join('')}</div>` : ''}
    ${stufen.length ? `<div class="hm-chips"><span>Stufe</span>${stufen.map(([v, l]) => chip('stufe', v, l, cnt('stufe', v))).join('')}</div>` : ''}
    ${cats.length ? `<div class="hm-chips"><span>Art</span>${cats.map(c => chip('cat', c, c, cnt('cat', c))).join('')}</div>` : ''}
    ${any ? `<button type="button" class="link" data-hm="sf-reset">Filter zurücksetzen</button>` : ''}</div>`;
  const card = x => { const nu = !x.mine && +new Date(x.updatedAt) > hmS.seen; return `<article class="hm-shc${nu ? ' nu' : ''}">
      <div class="hm-shc-h"><b>${esc(x.title)}</b>${nu ? '<span class="hm-new">neu</span>' : ''}${x.mine ? '<span class="hm-mine">von dir</span>' : ''}</div>
      ${shareTags(x, 4)}
      <div class="hm-shc-m">${autorBadge(x)}${esc([(FAECHER[x.fach] || {}).label, x.klasse, x.autor ? 'von ' + x.autor : '', 'geteilt ' + fmt(x.updatedAt)].filter(Boolean).join(' · '))}</div>
      ${x.text ? `<p>${esc(x.text.length > 220 ? x.text.slice(0, 218) + ' …' : x.text)}</p>` : ''}
      <div class="hm-shc-a">${hmS.busy === x.id ? '<small>Wird übernommen …</small>' : `<button type="button" class="btn sm" data-hm="take" data-sid="${esc(x.id)}">${hmI('take')}In „${esc(KL(state.klasse).label)}“ übernehmen</button>${x.mine ? `<button type="button" class="link" data-hm="edit" data-sid="${esc(x.id)}">Bearbeiten</button>` : ''}`}</div></article>`; };
  const lead = `${V.length} ${V.length === 1 ? 'Stunde' : 'Stunden'} aus deinen Fächern${nNew ? ` · <b>${nNew} neu</b>` : ''}${any ? ` · ${L.length} passend` : ''}`;
  return head(lead, tools) + (state.sharedErr ? `<div class="notice"><span>${esc(state.sharedErr)}</span></div>` : '')
    + (L.length ? `<div class="hm-shg">${L.map(card).join('')}</div>` : `<div class="hm-empty"><p>${V.length ? 'Keine geteilte Stunde passt zur Suche oder zum Filter.' : 'In deinen Fächern hat noch niemand eine Stunde geteilt.'}</p>${V.length ? '' : '<button type="button" class="btn" data-hm="give">Eine Stunde teilen</button>'}</div>`)
    + `<small class="hint hm-shv-hint">„Übernehmen“ legt eine eigene Kopie in „${esc(KL(state.klasse).label)}“ an; das Original bleibt unverändert. Angezeigt werden Stunden aus Fächern, in denen du eine Klasse hast.</small></div>`;
}
