/* ================= Präsentieren: Leiste, Knöpfe oben, Menü, alle Folien ================= */
// Aufbau wie in der Companion-App: unten steht, was man dauernd braucht, oben rechts das Seltenere.
// Ruht die Maus, ist nur die Folie zu sehen. Beim Schreiben, auf der Tafel und in der Referentenansicht bleibt die Leiste stehen (Klasse pro-fest).
const PRO_X = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const PRO_IC = {
  bild: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>', uhr: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4.3l2.6 1.7M9.5 3h5"/>', auge: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>',
  tipp: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.8 10.6c.6.5.8 1 .8 1.9h6c0-.9.2-1.4.8-1.9A6 6 0 0 0 12 3z"/>', tast: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M8 14h8"/>',
  ganz: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M10 9.5v3H7M14 14.5v-3h3"/>',
  uhrx: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4.3M9.5 3h5M4 21L20 5"/>', tausch: '<path d="M7 4L3 8l4 4M3 8h13M17 12l4 4-4 4M21 16H8"/>', auf: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M7 9h10M7 13h6"/>', gross: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5l4.5 2.5-4.5 2.5z" fill="currentColor"/>'
};
const proIc = (k, n = 24) => (PRO_IC[k] ? `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PRO_IC[k]}</svg>` : lfcIc(k, n));
// Name einer Folie für „Weiter“ und die Übersicht
const proLab = s => (!s ? '' : s.k === 'title' ? 'Titelfolie' : s.k === 'abhead' ? s.ab || 'Arbeitsblatt' : s.k === 'blank' ? 'Tafelseite' : tbStripLab(s));
const proMs = sec => `${Math.floor(sec / 60)}:${String(Math.round(sec) % 60).padStart(2, '0')}`;
function proLeisteHTML(o) {
  const t = (p, ic, l, title, x = '') => `<button type="button" class="pro-t" data-p="${p}" title="${title}"${x}>${proIc(ic)}<span>${l}</span></button>`;
  return `<div class="pr-bar" role="toolbar" aria-label="Präsentation steuern">
    <div class="pro-l">${o.ohne ? `<label class="pro-klw"><small>Klasse</small><select aria-label="Klasse wechseln">${KLASSEN.map(k => `<option value="${esc(k.id)}"${k.id === o.ohne ? ' selected' : ''}>${esc(k.label)}</option>`).join('')}</select></label>` : ''}<button type="button" class="pro-nav" data-p="prev" title="Zurück (Pfeil links)">${proIc('prev', 22)}<span>Zurück</span></button><button type="button" class="pro-t" data-p="ovw" aria-expanded="false" title="${o.board ? 'Alle Seiten' : 'Alle Folien'} zeigen (G)">${proIc('grid')}<span class="pro-cnt"></span></button>${t('zmaus', 'ganz', 'Ganz zeigen', 'Zu sehen ist gerade ein Ausschnitt. Alles zeigen (Esc)', ' hidden')}<span class="pr-n" aria-live="polite"></span></div>
    <div class="pro-m">${o.ohne ? '<span class="pro-szn" role="group" aria-label="Szenen"></span>' : o.wand ? `<span class="pro-szn" role="group" aria-label="Wände"></span><button type="button" class="pro-t pro-tl" data-p="teile" aria-expanded="false" title="Teile dieser Wand zeigen oder verdecken">${proIc('auge')}<span>Teile</span><em hidden></em></button>` : ''}<span class="pro-wz" role="group" aria-label="Zeigen und schreiben">${t('laser', 'hand', 'Zeigen', 'Klick auf die Folie blättert weiter. Gedrückt halten: roter Punkt. Noch einmal hier klicken: Der rote Punkt bleibt an (L)', ' aria-pressed="true"')}${t('pen', 'pen', 'Stift', 'Auf die Folie schreiben (P)', ' aria-pressed="false"')}${t('hl', 'hl', 'Marker', 'Auf der Folie markieren (M)', ' aria-pressed="false"')}${t('er', 'er', 'Radierer', 'Striche entfernen (R)', ' aria-pressed="false"')}</span>
      ${o.board ? '' : `<i class="sep"></i><span class="pr-tm" hidden><button type="button" class="pro-tmb" data-p="timer">${proIc('uhr', 20)}<b class="pro-tmz"></b><span class="pro-tma">Start</span></button><button type="button" class="pro-tmm" data-p="tmmore" aria-expanded="false" title="Zeit ändern, zurücksetzen, Anzeige" aria-label="Zeit ändern, zurücksetzen, Anzeige">${proIc('down', 18)}</button><span class="pr-tl"></span>
        <span class="pro-tmp" hidden><small>Stellen und starten</small><span class="pro-tms">${[3, 5, 10, 15, 20, 30].map(n => `<button type="button" data-p="tmset" data-v="${n}">${n} Min.</button>`).join('')}</span><span class="pro-tmr"><button type="button" data-p="tminus" title="Eine Minute weniger (−)" aria-label="Eine Minute weniger">−1 Min.</button><button type="button" data-p="tplus" title="Eine Minute mehr (+)" aria-label="Eine Minute mehr">+1 Min.</button></span><button type="button" data-p="treset">Zurücksetzen</button><button type="button" class="pro-tmsh" data-p="tmshow" title="Anzeige wechseln: Restminuten, Endzeit oder beides · gilt für alle Stunden">Auf der Folie: ${TM_SHOW[tmMode()].label}</button></span></span>
      ${t('tip', 'tipp', 'Tipp', 'Nächsten Tipp zeigen (H)')}${t('eh', 'auge', 'Erwartung', 'Erwartung zeigen oder verbergen (E)', ' aria-pressed="false"')}
      <span class="pr-ytb" hidden>${t('ytbig', 'gross', 'Video groß', 'Video bildschirmfüllend (V)', ' aria-pressed="false"')}${t('ytauf', 'auf', 'Auftrag', 'Beobachtungsauftrag über dem Video ein- oder ausblenden (A)', ' aria-pressed="false"')}</span>`}</div>
    <div class="pro-r"><button type="button" class="pro-nav pri" data-p="next" title="Weiter (Pfeil rechts oder Leertaste)"><span><b>Weiter</b><small></small></span>${proIc('next', 26)}</button></div></div>`;
}
function proObenHTML(o) {
  const m = (p, ic, l, sub, key = '', cls = '') => `<button type="button" role="menuitem" data-p="${p}"${cls ? ` class="${cls}"` : ''}>${proIc(ic, 22)}<span><b>${l}</b>${sub ? `<small>${sub}</small>` : ''}</span>${key ? `<kbd>${key}</kbd>` : ''}</button>`;
  return `<div class="pro-top" role="toolbar" aria-label="Weitere Funktionen"><button type="button" class="pro-b pro-vbb" data-p="full" title="Ganzer Bildschirm (F11)">${proIc('fs', 20)}<span>Vollbild</span></button>
    <button type="button" class="pro-b pro-twz" data-p="tools" aria-expanded="false" title="Timer, Arbeitsform, Würfel, Namen, Gruppen, Uhr, Notiz, QR-Code und Hintergrund">${proIc('tools', 20)}<span>Werkzeuge</span></button>
    ${o.board ? '' : `<button type="button" class="pro-b pr-tafelbtn" data-p="board" data-kind="tafel" data-label="Tafel" aria-pressed="false" title="Leere Tafel öffnen und wieder schließen (B)">${proIc('tafel', 20)}<span>Tafel</span></button>${o.pk ? `<button type="button" class="pro-b pr-tafelbtn pr-pkbtn" data-p="board" data-kind="pk" data-label="Pro / Contra" aria-pressed="false" title="Pro-und-Contra-Tafel zur Stundenfrage: wird mit der Stunde gespeichert (K)">${proIc('pk', 20)}<span>Pro / Contra</span></button>` : ''}${o.fotos ? `<button type="button" class="pro-b pr-fobtn" data-p="fotos" aria-expanded="false" title="Fotos vom iPad oder Handy: QR-Code, neue Fotos, Sicherungsfolie (F)">${proIc('cam', 20)}<span>Fotos</span><i class="pr-fobadge" hidden></i></button>` : ''}`}
    <button type="button" class="pro-b" data-p="black" aria-pressed="false" title="Beamer schwarz (Punkt) oder weiß (Komma); die Referentenansicht bleibt sichtbar">${proIc('black', 20)}<span>Schwarz</span></button>
    <button type="button" class="pro-b pro-mehr" data-p="menu" aria-expanded="false" aria-haspopup="true" title="Weitere Funktionen" aria-label="Weitere Funktionen">${proIc('more', 20)}</button>
    <button type="button" class="pro-b rot" data-p="close" title="Präsentation beenden (Esc)">${PRO_X}<span>Beenden</span></button></div>
    <div class="pro-menu" hidden role="menu" aria-label="Weitere Funktionen">
      ${m('ref', 'ref', 'Referentenansicht', o.ohne ? 'Zweiter Bildschirm: am Beamer ohne Knöpfe, bedient wird hier' : 'Zweiter Bildschirm: am Beamer nur die Folie, hier Notizen und Uhr', '', 'pro-refb')}${window.abDesktop && window.abDesktop.audSwap ? m('swap', 'tausch', 'Bildschirme tauschen', '', '', 'pr-swap') : ''}
      ${o.wand ? m('slot', 'uhr', 'Stunde wählen', '', '', 'pr-clock') : o.board || o.ohne ? '' : m('mode', 'tools', 'Folie mit Timer', 'Folie etwas kleiner, daneben Timer, Arbeitsform, Würfel …') + m('slot', 'uhr', 'Stunde wählen', '', '', 'pr-clock') + m('notime', 'uhrx', 'Zeit ausblenden', 'Zeiten und Timer auf den Folien', 'Z')}
      ${m('keys', 'tast', 'Tastenkürzel', '', '?')}${m('full', 'fsx', 'Vollbild verlassen', '', '', 'pro-vbx')}</div>`;
}
const PRO_KEYS = o => [['Blättern', [['→ oder Leertaste', 'Weiter'], ['←', 'Zurück'], ['G', 'Alle Folien'], ['7 Enter', 'Zu Folie 7'], ['Esc', 'Schließen, beenden']]],
  ['Zeigen und schreiben', [['Maus halten', 'Roter Punkt'], ['L', 'Roter Punkt bleibt an'], ['P', 'Stift'], ['M', 'Marker'], ['R', 'Radierer'], ['Strg Z', 'Strich zurücknehmen']]],
  ['Beamer', [['B', 'Tafel'], ...(o.pk ? [['K', 'Pro / Contra']] : []), ...(o.fotos ? [['F', 'Fotos']] : []), ['.', 'Schwarz'], [',', 'Weiß']]],
  ['Auf der Folie', [['T', 'Timer starten, anhalten'], ['+  −', 'Eine Minute mehr, weniger'], ['Z', 'Zeiten ausblenden'], ['H', 'Nächster Tipp'], ['E', 'Erwartung'], ['V', 'Video groß'], ['A', 'Auftrag über dem Video']]]];
// X: ov, stage, S, idx(), go(i), ink, store, fest(), board, pk, fotos
function proUI(X) {
  const ov = X.ov, $q = s => ov.querySelector(s); let rT = 0, lx = null, ly = null, schluck = false;
  const OFFEN = '.pro-menu:not([hidden]),.pro-tmp:not([hidden]),.pro-ovw,.pro-keys,.pr-slotm,.pr-warn,.lf-pan:not([hidden]),.pr-tmenu:not([hidden]),.pr-pkdlg:not([hidden]),.pp-tpls:not([hidden])';
  const ruhe = () => { clearTimeout(rT); if (X.fest()) return; if ($q(OFFEN)) { rT = setTimeout(ruhe, 1200); return; } ov.classList.add('pro-ruhe'); };
  const wach = (ms = 2800) => { ov.classList.remove('pro-ruhe'); clearTimeout(rT); if (!X.fest()) rT = setTimeout(ruhe, ms); };
  const auf = (sel, p, on) => { const n = $q(sel); if (!n) return; n.hidden = !on; const b = $q(`[data-p="${p}"]`); if (b) b.setAttribute('aria-expanded', String(on)); if (on) wach(); };
  const menu = on => { const n = $q('.pro-menu'); on = on === undefined ? n.hidden : on; if (on) tmp(false); auf('.pro-menu', 'menu', on); };
  const tmp = on => { const n = $q('.pro-tmp'); if (!n) return; on = on === undefined ? n.hidden : on; if (on) menu(false); auf('.pro-tmp', 'tmmore', on); };
  const weg = c => { const n = $q(c); if (!n) return false; n.remove(); ov.focus(); wach(); return true; };
  // Alle Folien auf einen Blick; Notizen auf den Folien sind mit zu sehen
  const ovw = on => {
    const da = $q('.pro-ovw'); if (on === undefined) on = !da; const b = $q('[data-p="ovw"]'); b.setAttribute('aria-expanded', String(on)); if (da) weg('.pro-ovw'); if (!on) return; menu(false); tmp(false);
    const W = Math.min(ov.clientWidth, 1760) - 56, cols = W > 1500 ? 5 : W > 980 ? 4 : W > 620 ? 3 : 2, w = Math.floor((W - 14 - (cols - 1) * 18) / cols), bar = X.S.bar || [], i0 = X.idx();
    const n = el(`<div class="pro-ovw" role="dialog" aria-label="${X.board ? 'Alle Seiten' : 'Alle Folien'}"><div class="pro-ovh"><b>${X.board ? 'Alle Seiten' : 'Alle Folien'}</b><button type="button" class="pro-b" data-pro="ovx">${PRO_X}<span>Schließen</span></button></div><div class="pro-ovg" style="--tw:${w}px;--k:${(w / 1600).toFixed(5)};--cols:${cols}">${X.S.map((s, i) => `<button type="button" class="pro-ovb" data-pro="go" data-i="${i}"${i === i0 ? ' aria-current="true"' : ''}><span class="pr-thumb"><span class="pr-slide pr-k-${s.k}${bar.length ? ' has-bar' : ''}"${s.acc ? ` style="--acc:${esc(s.acc.c)};--acc-tint:${esc(s.acc.t)}"` : ''}></span></span><small><b>${i + 1}</b>${esc(proLab(s))}</small></button>`).join('')}</div></div>`);
    ov.appendChild(n); const B = [...n.querySelectorAll('.pro-ovb')], cur = B[i0]; if (cur) { cur.focus({ preventScroll: true }); cur.scrollIntoView({ block: 'nearest' }); }
    const male = i => { const s = X.S[i], sl = B[i].querySelector('.pr-slide');
      sl.innerHTML = `<div class="pr-accent"></div>${presSlideHTML(s, bar)}${presBarHTML(bar, s.bi)}<div class="pr-foot"><span></span><span>${i + 1}</span></div>`;
      try { prFit(sl, s); tfDraw(sl); phbFit(sl); } catch {}
      const L = X.store[inkKey(s)]; if (L && L.length) { const c = document.createElement('canvas'); c.width = 640; c.height = 360; c.className = 'pro-ovi'; const g = c.getContext('2d'); g.scale(.4, .4); g.translate(0, -(s.sy || 0)); L.forEach(z => inkDraw(g, z)); sl.parentNode.appendChild(c); } };
    // Zuerst die sichtbaren Folien in der Nähe der aktuellen, dann der Rest in kleinen Schritten
    const R = X.S.map((_, i) => i).sort((a, c) => Math.abs(a - i0) - Math.abs(c - i0)); const wk = () => { if (!n.isConnected) return; const t = performance.now(); while (R.length && performance.now() - t < 24) male(R.shift()); if (R.length) requestAnimationFrame(wk); }; wk();
  };
  const keys = on => { const da = $q('.pro-keys'); if (on === undefined) on = !da; if (da) weg('.pro-keys'); if (!on) return; menu(false);
    const n = el(`<div class="pro-keys" role="dialog" aria-label="Tastenkürzel"><div class="pro-keysc"><div class="pro-ovh"><b>Tastenkürzel</b><button type="button" class="pro-b" data-pro="kx">${PRO_X}<span>Schließen</span></button></div><div class="pro-keysg">${PRO_KEYS(X).map(([g, L]) => `<section><b>${g}</b>${L.map(([k, t]) => `<div><kbd>${esc(k)}</kbd><span>${esc(t)}</span></div>`).join('')}</section>`).join('')}</div></div></div>`);
    ov.appendChild(n); n.querySelector('button').focus(); };
  ov.addEventListener('mousemove', e => {
    if (lx !== null && Math.hypot(e.screenX - lx, e.screenY - ly) < 3) return; lx = e.screenX; ly = e.screenY;
    // Mit dem roten Punkt auf der Folie: Die Leiste kommt nur am Rand, sonst läge sie beim Zeigen im Weg
    if (X.ink.isLaser() && !X.fest()) { const r = ov.getBoundingClientRect(); if (e.clientY > r.top + 74 && e.clientY < r.bottom - 100) { if (!ov.classList.contains('pro-ruhe')) ruhe(); return; } }
    wach();
  });
  ov.addEventListener('pointerdown', e => {
    schluck = false; const t = e.target, ruht = ov.classList.contains('pro-ruhe') && !X.fest();
    if (!$q('.pro-menu').hidden && !t.closest('.pro-menu,[data-p="menu"]')) { menu(false); if (t.closest('.pr-stage')) schluck = true; }
    { const m = $q('.pro-tmp'); if (m && !m.hidden && !t.closest('.pr-tm')) { tmp(false); if (t.closest('.pr-stage')) schluck = true; } }
    // Finger auf der unsichtbaren Leiste: erst einmal zeigen, noch nichts auslösen
    if (e.pointerType !== 'mouse') { if (ruht && t.closest('.pr-bar,.pro-top')) schluck = true; wach(4200); }
  }, true);
  ov.addEventListener('click', e => {
    if (schluck) { schluck = false; e.stopPropagation(); e.preventDefault(); return; }
    const b = e.target.closest('[data-pro]');
    if (b) { e.stopPropagation(); const k = b.dataset.pro; if (k === 'go') { ovw(false); X.go(+b.dataset.i); } else if (k === 'ovx') ovw(false); else if (k === 'kx') keys(false); return; }
    if (e.target.closest('.pro-keys')) { e.stopPropagation(); if (!e.target.closest('.pro-keysc')) keys(false); return; }
    if (e.target.closest('.pro-ovw')) { e.stopPropagation(); return; }
    const mb = e.target.closest('.pro-menu [data-p]'); if (mb) setTimeout(() => menu(false), 0);
    // Nach einem Mausklick gehören Leertaste und Pfeile wieder der Folie, nicht dem Knopf
    if (e.detail && e.target.closest('.pr-bar button,.pro-top button,.pro-menu button')) ov.focus({ preventScroll: true });
  }, true);
  ov.addEventListener('focusin', e => { if (e.target !== ov && e.target.matches && e.target.matches(':focus-visible')) wach(6000); });
  // Maustaste oder Finger auf der Folie halten: roter Punkt, solange gehalten wird (wie in der Companion-App)
  { let id = null, x = 0, y = 0, an = false, tm = 0; const NICHT = 'button,a,input,select,textarea,[contenteditable],[data-tc],.tw,.tfl-strip,.pr-timer,.pr-tps-s,.pr-yt,.lf-slide,.pr-vscroll,.pr-pop,.pr-pkdlg';
    const los = e => { an = true; ov.classList.add('pro-halt'); X.ink.point(e); try { X.stage.setPointerCapture(e.pointerId); } catch {} };
    X.stage.addEventListener('pointerdown', e => { if (id !== null || e.button || X.ink.active() || e.target.closest(NICHT)) return; id = e.pointerId; x = e.clientX; y = e.clientY; an = false; tm = setTimeout(() => { if (id !== null) los(e); }, 280); });
    X.stage.addEventListener('pointermove', e => { if (e.pointerId !== id) return; if (!an) { if (Math.hypot(e.clientX - x, e.clientY - y) < 14) return; clearTimeout(tm); los(e); } X.ink.point(e); });
    const ab = e => { if (e.pointerId !== id) return; clearTimeout(tm); id = null; if (an) { an = false; ov.classList.remove('pro-halt'); schluck = e.type === 'pointerup'; setTimeout(() => { schluck = false; }, 60); } };
    X.stage.addEventListener('pointerup', ab); X.stage.addEventListener('pointercancel', ab); }
  const vb = () => ov.classList.toggle('pro-vb', !!document.fullscreenElement); document.addEventListener('fullscreenchange', vb); vb(); ov.classList.toggle('pro-novb', !document.fullscreenEnabled || !!window.abDesktop);
  // Zu Folie 7: Zahl tippen, dann Enter
  let zahl = '', zT = 0;
  return { wach, menu, tmp, ovw, keys,
    // true = Taste ist hier erledigt
    taste: e => {
      const k = e.key, o = $q('.pro-ovw'), stop = () => { e.preventDefault(); e.stopPropagation(); return true; };
      if ($q('.pro-keys')) { if (k === 'Escape' || k === '?') { keys(false); return stop(); } if (k === 'Enter' || k === ' ' || k === 'Tab') return true; return stop(); }
      if (o) { if (k === 'Escape' || k === 'g' || k === 'G') { ovw(false); return stop(); } if (k === 'Enter' || k === ' ' || k === 'Tab') return true;
        const B = [...o.querySelectorAll('.pro-ovb')], c = +getComputedStyle(o.querySelector('.pro-ovg')).getPropertyValue('--cols'), i = Math.max(0, B.indexOf(document.activeElement)), d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: c, ArrowUp: -c }[k]; if (d) B[Math.max(0, Math.min(B.length - 1, i + d))].focus(); else if (k === 'Home') B[0].focus(); else if (k === 'End') B[B.length - 1].focus(); return stop(); }
      if (k === 'Escape' && !$q('.pro-menu').hidden) { menu(false); return stop(); }
      if (k === 'Escape' && $q('.pro-tmp:not([hidden])')) { tmp(false); return stop(); }
      if (/^\d$/.test(k)) { zahl = (zahl + k).slice(-3); clearTimeout(zT); zT = setTimeout(() => { zahl = ''; }, 2500); return stop(); }
      if (k === 'Enter' && zahl) { const i = +zahl - 1; zahl = ''; if (i >= 0 && i < X.S.length) X.go(i); return stop(); }
      zahl = '';
      if (k === 'g' || k === 'G' || k === 'ü' || k === 'Ü') { ovw(); return stop(); }
      if (k === '?') { keys(); return stop(); }
      return false;
    },
    destroy: () => { clearTimeout(rT); clearTimeout(zT); document.removeEventListener('fullscreenchange', vb); } };
}
