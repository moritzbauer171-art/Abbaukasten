/* ================= Handy: ein Baustein füllt den Bildschirm =================
   Die Liste zeigt alle Bausteine geschlossen. Ein Tipp öffnet einen; er steht dann allein da, unten geht es zum vorigen und nächsten.
   Gezeigt wird die gewöhnliche Karte aus dem Editor: Alles andere blendet css/20-handy.css aus, so gelten dieselben Handgriffe wie am Rechner. */
const HB = { bid: '', sid: '', wunsch: '', tab: 'text', nr: '' };
const HB_IC = { vor: '<path d="M14.5 5 8 12l6.5 7"/>', nach: '<path d="M9.5 5 16 12l-6.5 7"/>', zu: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', undo: '<path d="M9 5 4.5 9.5 9 14"/><path d="M5 9.5h9a5 5 0 0 1 0 10h-3"/>', mehr: '<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3.5"/>', blatt: '<rect x="5" y="2.8" width="14" height="18.4" rx="1.6"/><path d="M8.5 7.5h7M8.5 11h7M8.5 14.5h4.5"/>' };
const hbI = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HB_IC[k]}</svg>`;
// Wird irgendwo ein Baustein geöffnet (neu eingefügt, „hin“ in „Noch offen“ …), steht er am Handy nach dem nächsten Aufbau allein da
function hbWunsch(bid) { if (handy()) HB.wunsch = bid; }
// Alle Haltestellen in der Reihenfolge des Blatts; mehrere Aufgaben zählen einzeln
function hbStellen() {
  const S = state.sheet; if (!S) return []; const num = numbering(S), L = [{ bid: 'meta', i: -1, t: 'Kopf' }];
  S.blocks.forEach(b => { if (b.type === 'pagebreak' || !inArea(b, 'blatt')) return;
    if (b.type !== 'tasks' || b.items.length < 2) { L.push({ bid: b.id, i: -1, t: b.type === 'material' || b.type === 'tasks' ? summary(b, num) : typeLabel(b) }); return; }
    const nos = itNos(b, num[b.id].from); b.items.forEach((it, i) => L.push({ bid: b.id, i, t: itFo(it) ? 'Folienauftrag' : it.rk ? 'Raketenaufgabe' : 'Aufgabe ' + nos[i] })); });
  return L;
}
function hbStelle(L) { const b = HB.bid !== 'meta' && target(HB.bid), i = b && b.type === 'tasks' && b.items.length > 1 ? tkOffen(b) : -1; return L.findIndex(x => x.bid === HB.bid && (x.i < 0 || x.i === i)); }
function hbOeffne(bid, i = -1) {
  const f = document.activeElement; if (f && f !== document.body && f.blur) f.blur();
  if (i >= 0) (state.taskAct = state.taskAct || {})[bid] = i; state.bkOpen = false; state.sel = bid; HB.wunsch = bid; const neu = HB.bid !== bid; if (neu && HB.tab === 'dz') { const b = target(bid); if (!b || !DZ_TYPES.has(b.type)) HB.tab = 'text'; }
  renderEditor(); $('#editor').scrollTop = 0; markSel();
}
// Zurück zur Liste; der Baustein, an dem gerade gearbeitet wurde, bleibt im Blick
function hbZu() {
  const bid = HB.bid, f = document.activeElement; if (f && f !== document.body && f.blur) f.blur(); if (hist.timer) histCommit();
  HB.bid = HB.wunsch = ''; HB.tab = 'text'; if (state.dz) dzClose(); renderEditor(); const c = $(`#editor .card[data-bid="${bid}"]`); if (c) c.scrollIntoView({ block: 'center' });
}
function hbGehe(d) { const L = hbStellen(), k = hbStelle(L) + d; if (L[k]) hbOeffne(L[k].bid, L[k].i); else if (d > 0) { HB.bid = HB.wunsch = ''; bkOpen(); } }
// Vor dem Aufbau des Editors: In der Liste sind alle Karten zu, sonst ist genau die eine offen
function hbVor() {
  if (HB.wunsch && handy() && (state.area || 'blatt') === 'blatt' && !state.bkOpen) { HB.bid = HB.wunsch; HB.sid = state.sheet.id; } HB.wunsch = '';
  if (!handy() || (state.area || 'blatt') !== 'blatt' || state.bkOpen || HB.sid !== state.sheet.id || state.view === 'preview' || HB.bid !== 'meta' && !state.sheet.blocks.some(b => b.id === HB.bid)) HB.bid = '';
  if (handy() && (state.area || 'blatt') === 'blatt') { state.allOpen = false; state.closed = new Set(cardIds().filter(x => x !== HB.bid)); }
}
// Nach dem Aufbau: Kopf und Fuß zeigen, bei mehreren Aufgaben die Reiter 1, 2, 3
function hbNach() {
  const ed = $('#editor'), an = !!HB.bid, B = document.body.classList; let k = $('#hb-kopf'), u = $('#hb-fuss'); ed.querySelectorAll('.hb-cur').forEach(c => c.classList.remove('hb-cur'));
  B.toggle('hb-an', an); if (!an) { if (k) { k.remove(); u.remove(); } if (state.dz && state.dz.hb) dzClose(); return; }
  const c = ed.querySelector(`.card[data-bid="${HB.bid}"]`); if (!c) { HB.bid = ''; hbNach(); return; } c.classList.add('hb-cur');
  if (!k) { k = el('<div id="hb-kopf"></div>'); u = el('<nav id="hb-fuss" aria-label="Zum vorigen oder nächsten Baustein"></nav>'); $('.main').before(k); $('#mbar').after(u); [k, u].forEach(n => n.addEventListener('click', hbKlick)); }
  const L = hbStellen(), n = hbStelle(L), b = HB.bid !== 'meta' && target(HB.bid), dz = !!(b && DZ_TYPES.has(b.type) && state.out === 'blatt'), v = L[n - 1], w = L[n + 1];
  const art = b ? typeLabel(b) : 'Kopf', titel = b ? (b.type === 'tasks' && L[n] ? L[n].t : summary(b, numbering(state.sheet))) : state.sheet.meta.title || 'Ohne Titel';
  k.innerHTML = `<div class="hb-r"><button type="button" class="hb-b hb-alle" data-hb="zu" aria-label="Zurück zu allen Bausteinen">${hbI('vor')}<span>Alle</span></button><div class="hb-t"><small>${esc(art)} · ${n + 1} von ${L.length}</small><b>${esc(plainText(titel))}</b></div><button type="button" class="hb-b" data-act="undo" data-hb="undo" aria-label="Rückgängig">${hbI('undo')}</button>${b ? `<button type="button" class="hb-b" data-hb="menu" aria-label="Weitere Aktionen">${hbI('mehr')}</button>` : ''}</div>`
    + (dz ? `<div class="hb-tabs" role="tablist">${[['text', b.type === 'material' ? 'Text' : 'Inhalt'], ['dz', 'Gestaltung']].map(([t, l]) => `<button type="button" role="tab" data-hb="tab" data-v="${t}" aria-selected="${HB.tab === t}">${l}</button>`).join('')}</div>` : '');
  u.innerHTML = `<button type="button" class="hb-v" data-hb="vor"${v ? '' : ' disabled'}>${hbI('vor')}<span><small>Voriger</small><b>${v ? esc(plainText(v.t)) : ''}</b></span></button><button type="button" class="hb-m" data-hb="blatt">${hbI('blatt')}<span>Im Blatt</span></button><button type="button" class="hb-n" data-hb="nach"><span><small>${w ? 'Nächster' : 'Neu'}</small><b>${w ? esc(plainText(w.t)) : 'Baustein'}</b></span>${hbI(w ? 'nach' : 'plus')}</button>`;
  hbUndo(); document.body.style.setProperty('--hbk', k.offsetHeight + 'px');
  if (b && b.type === 'tasks') { const e = c.querySelector('.task-ed'), nos = itNos(b, numbering(state.sheet)[b.id].from), o = tkOffen(b); let r = c.querySelector('.hb-tk'); if (!r && e) { r = el('<div class="hb-tk" role="tablist" aria-label="Aufgaben"></div>'); e.before(r); }
    if (r) r.innerHTML = (b.items.length > 1 ? b.items.map((it, i) => `<button type="button" role="tab" data-act="hb-tk" data-i="${i}" aria-selected="${i === o}" aria-label="Aufgabe ${esc(String(nos[i] || ''))}">${it.rk ? RK_SVG : itFo(it) ? '▭' : esc(String(nos[i]))}</button>`).join('') : '') + `<button type="button" class="neu" data-act="task-add" aria-label="Weitere Aufgabe">${hbI('plus')}${b.items.length > 1 ? '' : '<span>Weitere Aufgabe</span>'}</button>`; }
  if (dz && HB.tab === 'dz') { if (!state.dz || !state.dz.hb || state.dz.bid !== HB.bid) { state.dz = { k: 'block', bid: HB.bid, hb: true }; dzRender(); } } else if (state.dz && state.dz.hb) dzClose();
  if (HB.nr !== HB.bid) { HB.nr = HB.bid; ed.scrollTop = 0; }
}
const hbUndo = () => { const n = $('#hb-kopf [data-hb="undo"]'); if (n) n.disabled = !hist.past.length && !hist.timer; };
function hbKlick(e) {
  const a = e.target.closest('[data-hb]'); if (!a || a.disabled) return; const k = a.dataset.hb;
  if (k === 'zu') hbZu(); else if (k === 'vor') hbGehe(-1); else if (k === 'nach') hbGehe(1); else if (k === 'undo') histUndo(); else if (k === 'menu') openMenu(HB.bid, a);
  else if (k === 'tab') { HB.tab = a.dataset.v; const f = document.activeElement; if (f && f.blur) f.blur(); hbNach(); }
  else if (k === 'blatt') { const bid = HB.bid; hbZu(); state.sel = bid; setView('preview'); markSel(); const n = document.querySelector(`#pages [data-bid="${bid}"]`); if (n) n.scrollIntoView({ block: 'center' }); }
}
