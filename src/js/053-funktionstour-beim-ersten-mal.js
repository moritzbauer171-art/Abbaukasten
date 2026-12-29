/* ================= Funktionstour beim ersten Mal ================= */
const LS_TOUR = 'abw.tour';
// Unterstützung: freiwilliger Kaffee über PayPal
const DONATE_URL = 'https://www.paypal.me/mehrbier';
const CUP_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 2.8c-.6.8-.6 1.6 0 2.4M11.5 2.8c-.6.8-.6 1.6 0 2.4"/></svg>';
// Vor PayPal ein kurzes Fenster: wofür das Geld gedacht ist
function donateOpen() {
  if (document.getElementById('don-ov')) return;
  const box = document.createElement('div'); box.id = 'don-ov'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'don-t');
  box.innerHTML = `<div class="don-scrim" data-don="x"></div><div class="don-card">
    <div class="don-art" aria-hidden="true">${CUP_SVG.replace('width="18" height="18"', 'width="44" height="44"')}</div>
    <h2 id="don-t">Danke, dass du das LehrWerk unterstützen möchtest!</h2>
    <p>Das LehrWerk ist kostenlos und ohne Werbung. Ich entwickle es neben meinem Unterricht in meiner freien Zeit. Dein Beitrag fließt in zwei Dinge:</p>
    <ul class="don-l">
      <li><b>Arbeitszeit</b><span>für neue Bausteine und Vorlagen, Fehlerbehebungen und die Wünsche, die aus dem Kollegium kommen.</span></li>
      <li><b>Einen eigenen Server</b><span>in meinem Heimnetzwerk. Damit sollen deine Stunden und Materialien künftig nicht bei großen Cloud-Anbietern liegen, sondern geschützt auf eigener Hardware, die ich selbst betreue.</span></li>
    </ul>
    <p class="don-s">Jeder Betrag hilft, und alles ist freiwillig: Die App bleibt für alle kostenlos.<br>Moritz Bauer</p>
    <div class="don-acts"><a class="btn donate-b don-go" href="${DONATE_URL}" target="_blank" rel="noopener noreferrer" data-don="go">${CUP_SVG}Weiter zu PayPal</a><button type="button" class="btn" data-don="x">Bruder, lass ma’</button></div></div>`;
  document.body.append(box); const prev = document.activeElement;
  const close = () => { box.remove(); document.removeEventListener('keydown', key, true); if (prev && prev.focus) prev.focus(); };
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
  document.addEventListener('keydown', key, true);
  box.addEventListener('click', e => { const a = e.target.closest('[data-don]'); if (!a) return; if (a.dataset.don === 'go') { lsSet(LS_CUPGO, Date.now()); setTimeout(close, 50); } else close(); });
  const f = box.querySelector('.don-go'); if (f) f.focus();
}
// Das Tassen-Symbol wackelt alle paar Tage einmal kurz (nicht nach einem Klick auf „Weiter zu PayPal“, nicht bei reduzierter Bewegung)
const LS_CUPW = 'abw.cupWiggle', LS_CUPGO = 'abw.cupGo';
function cupWiggleMaybe(tries = 0) {
  const now = Date.now(), last = +(lsGet(LS_CUPW) || 0), go = +(lsGet(LS_CUPGO) || 0);
  if (now - last < 3 * 864e5 || now - go < 30 * 864e5 || matchMedia('(prefers-reduced-motion: reduce)').matches || DG_VIEW || MAPPE_LOCK) return;
  const c = document.getElementById('btn-coffee'); if (!c || !c.getClientRects().length) return;
  if (state.dlg || hmS.open || (typeof tour !== 'undefined' && tour.i >= 0) || document.getElementById('don-ov') || state.needSetup) { if (tries < 40) setTimeout(() => cupWiggleMaybe(tries + 1), 15000); return; }
  lsSet(LS_CUPW, now); c.classList.remove('wiggle'); void c.offsetWidth; c.classList.add('wiggle'); setTimeout(() => c.classList.remove('wiggle'), 2600);
}
setTimeout(() => cupWiggleMaybe(), 25000);
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('.hd-coffee, .donate .donate-b'); if (!a) return; e.preventDefault(); e.stopPropagation(); donateOpen(); }, true);
const donateHTML = (lead = 'Gefällt dir das LehrWerk?') => `<div class="donate"><span>${lead} Mit einem Kaffee unterstützt du die Weiterentwicklung.</span><a class="btn donate-b" href="${DONATE_URL}" target="_blank" rel="noopener noreferrer">${CUP_SVG}Einen Kaffee spendieren</a></div>`;
// Die Tour wechselt selbst zwischen Arbeitsblatt und Präsentation; am Ende steht man wieder dort, wo man war
const tourBlatt = () => { if ((state.area || 'blatt') !== 'blatt') setArea('blatt'); if (HB.bid) hbZu(); };
// Handy: Klasse, Stunde und Fach liegen hinter dem Titel oben, quer gehalten hinter den drei Punkten
const tourWo = pc => () => (!handy() ? pc : handyQuer() ? '#btn-mmore' : '#hd-wo');
const TOUR = [
  { t: 'Willkommen beim LehrWerk', d: () => (handy() ? 'Unter „Bearbeiten“ baust du die Stunde aus Bausteinen, unter „Vorschau“ entsteht das fertige Arbeitsblatt.' : 'Links baust du die Stunde aus Bausteinen, rechts entsteht das fertige Arbeitsblatt.') + ' Ein altes Blatt baut es dir nach (noch Beta): ' + (isPhone() ? 'Tipp oben auf den Titel, dann „Blatt verwandeln“.' : 'Zieh die Word-Datei, das PDF oder ein Foto einfach auf die Seite.') },
  { sel: tourWo('#cr-kl'), prep: () => { if (handy()) tourBlatt(); }, t: 'Deine Klassen und Fächer', d: () => handy() ? 'Oben steht, wo du gerade bist. Ein Tipp darauf wechselt Arbeitsblatt, Stunde, Klasse und Fach und legt Neues an.' + (handyQuer() ? ' Quer gehalten liegt das hinter den drei Punkten.' : '') : 'Hier wechselst du die Klasse und legst neue an. Jede hat eigene Stunden, Farbe und Anrede (du oder Sie)' + (isBasis() ? '' : ' und zeigt vorn Folien oder einen Klassenbildschirm, den du selbst baust') + '. Das Fach wechselst du mit der roten Randnotiz neben „LehrWerk“.' },
  { sel: () => { const b = document.getElementById('btn-rlp'); return b && b.getClientRects().length ? '#btn-rlp' : '#btn-mmore'; }, t: 'Der Rahmenlehrplan ist eingebaut', d: () => '„RLP“ öffnet den Berliner Rahmenlehrplan passend zur Klasse, ohne Hochladen und mit Suche. In Deutsch sind Klasse 1–10 und die Oberstufe dabei.' + (knopfWeg('btn-rlp') ? ' Auf Handy und Tablet liegt er hinter den drei Punkten.' : '') },
  { sel: () => handy() ? '#mbar .mb-add' : '#editor .qbar', prep: tourBlatt, t: 'Bausteine einfügen', d: () => handy() ? 'Material, Aufgaben, Infokasten und mehr: „+ Baustein“ zeigt alle mit Suche. Ein Tipp auf eine Karte öffnet den Baustein ganz, mit „Voriger“ und „Nächster“ gehst du weiter.' : 'Material, Aufgaben, Infokasten und mehr: Ein Klick fügt den Baustein ein, „+ Baustein“ zeigt alle mit Suche. Darüber schaltest du zwischen Arbeitsblatt und Präsentation um.' },
  { sel: () => handy() ? '#mbar [data-mb="preview"]' : '#preview-scroll', prep: tourBlatt, t: 'Direkt auf dem Blatt arbeiten', d: () => handy() ? 'In der Vorschau öffnet ein Tipp auf einen Baustein ihn von unten, mit Text und Gestaltung. Zwei Finger vergrößern das Blatt. Am Rechner und am Tablet schreibst du direkt auf dem Blatt.' : isNarrow() ? 'Auf dem Handy schreibst du in den Karten, verschiebst sie über ⋯ und siehst das Ergebnis in der Vorschau. Am Rechner und am Tablet geht beides direkt auf dem Blatt.' : 'Ein Klick wählt einen Baustein aus, ein Doppelklick schreibt, Esc beendet. Ziehst du ihn an eine andere Stelle, machen die anderen Platz. Links stehen die Einstellungen dazu, etwa Sozialform, Arbeitsform und Rakete.' },
  { sel: '#preview-scroll', prep: tourBlatt, t: 'Wörter und Phrasen erklären', d: () => isNarrow() ? 'Markier in der Materialkarte ein Wort oder eine Phrase und tipp auf „Erklären“. Die Fußnote entsteht von selbst.' : 'Doppelklick auf ein Wort im Material, dann „Erklären“ in der Leiste darüber. Für eine Phrase markierst du die Wörter vorher. Die Fußnote entsteht von selbst. Ein Klick auf eine Zeilennummer ergibt eine Zeilenangabe.' },
  { sel: () => wandAn() ? (isNarrow() ? '#editor .area-b[data-v="pres"]' : '#wa-vorrat') : ppOn() ? '#pp-strip' : '#editor .area-b[data-v="pres"]', prep: () => setArea('pres'), t: () => wandAn() ? 'Der Klassenbildschirm entsteht aus der Stunde' : 'Die Präsentation entsteht mit', d: () => wandAn() ? 'Aufgaben, Material und Bilder der Stunde liegen hier bereit, dazu Timer, Arbeitsform und mehr. ' + (isNarrow() ? 'Ein Tipp legt sie auf die Wand.' : 'Zieh sie auf die Wand, die anderen Teile machen Platz.') + ' Änderst du eine Aufgabe auf dem Blatt, ändert sie sich vorn mit.' : ppOn() ? 'Titel, Aufgaben und Unterrichtsschritte werden von selbst zu Folien. Material, Bilder und anderes kommen dazu, wenn du an der Karte „Auf die Folie“ wählst. Eigene Folien ziehst du hier an die richtige Stelle.' : 'Titel, Aufgaben und Unterrichtsschritte werden von selbst zu Folien. Darunter stehen sie der Reihe nach, mit Phase und Zeit. „+ Zwischenfolie“ fügt eine eigene ein.' },
  { sel: () => wandAn() ? '#pp-panel' : ppOn() ? (document.querySelector('.pp-wand') ? '.pp-wand' : '.pp-big') : '#editor .fm-top', prep: () => setArea('pres'), t: () => wandAn() ? 'Mehrere Wände, bedient vom iPad' : 'Folien bearbeiten wie in PowerPoint', d: () => wandAn() ? 'Für jeden Teil der Stunde eine eigene Wand, zum Beispiel Einstieg, Arbeiten, Schluss. Auf dem iPad bekommt jede Wand und jedes Teil eine eigene Taste: Ein Tipp holt es nach vorn, der nächste nimmt es weg.' : ppOn() ? 'Doppelklick auf einen Text, und du schreibst direkt auf der Folie. Darüber stehen Layout, Bild und Zeit, links „+ Neue Folie“. Folien mit Ketten-Zeichen stehen auch auf dem Arbeitsblatt und ändern sich dort mit.' + (wzAn() ? ' Daneben siehst du Timer und Arbeitsform wie an der Wand: anklicken und für diese Folie einstellen.' : '') : 'Am Rechner und am Tablet schreibst du direkt auf der Folie, mit Layouts, Farben und Tabellen. Auf dem Handy bearbeitest du die Karten und siehst die Folien in der Vorschau.' },
  { sel: () => getComputedStyle(document.getElementById('mbar')).display !== 'none' ? '#mbar [data-mb="out"]' : '#btn-out', mit: '#btn-pres', prep: () => setArea('pres'), t: 'Präsentieren und ausgeben', d: () => wandAn() ? '„Präsentieren“ zeigt die Wände, mit zwei Bildschirmen auch mit Referentenansicht. „Ausgeben“ macht aus dem Blatt PDF, Word oder einen Ausdruck. Folien als PowerPoint oder PDF gibt es dort weiterhin.' : '„Präsentieren“ zeigt die Folien, mit zwei Bildschirmen auch mit Referentenansicht. „Ausgeben“ macht aus dem Blatt PDF, Word oder einen Ausdruck, aus den Folien PowerPoint oder PDF, auch als Handzettel zum Mitschreiben.' },
  { sel: tourWo('#btn-stunden'), prep: tourBlatt, t: 'Meine Stunden', d: () => 'Alles wird von selbst gespeichert. Hier liegen deine Stunden, die Startseite und die geteilten Stunden aus dem Kollegium.' + (isBasis() ? '' : ' Über „Teilen“ gibst du eigene weiter, der Kalender am Ordner plant eine ganze Reihe mit Terminen.') },
  { sel: '#btn-mmore', t: 'Fertig!', d: () => 'Hinter den drei Punkten stehen „Hilfe und häufige Fragen“' + (isBasis() ? '' : ' und das Lehrerzimmer, das Forum fürs Kollegium') + '. In der Hilfe kannst du diese Tour jederzeit noch einmal starten. Viel Freude beim Bauen!' }
];
const tour = { i: -1 };
const tourDue = () => !lsGet(LS_TOUR) && !lsGet(LS_TIPS);
function tourMaybe(tries = 0) {
  if (!tourDue() || tour.i >= 0 || DG_VIEW || MAPPE_LOCK) return;
  const uiReady = state.klReady && !!document.querySelector('#reiter .rt') && !document.querySelector('#dlg-root .dlg, #dlg-root [role="dialog"]');
  if (!uiReady || hmS.open || state.dlg || state.needSetup || state.libOpen || [...document.querySelectorAll('.rlpv')].some(x => x.offsetParent || x.getClientRects().length)) { if (tries < 400) setTimeout(() => tourMaybe(tries + 1), 1500); return; }
  tourStart();
}
function tourStart() { showTip(-1); lsSet(LS_TIPS, 1); if (hmS.open) homeClose(); if (isNarrow()) setView('edit'); tour.von = state.area; tour.i = 0; tourShow(); }
function tourEnd() { tour.i = -1; if (tour.von && tour.von !== state.area) setArea(tour.von); lsSet(LS_TOUR, 1); const r = $('#tour-root'); if (r) r.innerHTML = ''; document.body.classList.remove('tour-on'); }
function tourShow() {
  const r = $('#tour-root'); const st = TOUR[tour.i]; if (!st) return tourEnd();
  if (st.prep) try { const a = state.area, i = tour.i; st.prep(); if (a !== state.area) setTimeout(() => { if (tour.i === i) tourShow(); }, 350); } catch {}
  const sel = typeof st.sel === 'function' ? st.sel() : st.sel; const el = sel ? [...document.querySelectorAll(sel)].find(x => { const b = x.getBoundingClientRect(); return b.width > 4 && b.height > 4; }) : null;
  if (el && el.scrollIntoView) { const b0 = el.getBoundingClientRect(); if (b0.top < 0 || b0.bottom > innerHeight) el.scrollIntoView({ block: 'center' }); }
  let b = el ? el.getBoundingClientRect() : null; const pad = 6; const e2 = b && st.mit && document.querySelector(st.mit), b2 = e2 && e2.getBoundingClientRect(); if (b2 && b2.width > 4 && Math.abs(b2.top - b.top) < 12) b = new DOMRect(Math.min(b.left, b2.left), Math.min(b.top, b2.top), Math.max(b.right, b2.right) - Math.min(b.left, b2.left), Math.max(b.bottom, b2.bottom) - Math.min(b.top, b2.top)); // zwei Knöpfe nebeneinander
  const spot = b ? `<div class="tour-spot" style="left:${b.left - pad}px;top:${b.top - pad}px;width:${b.width + 2 * pad}px;height:${Math.min(b.height, innerHeight - 20) + 2 * pad}px"></div>` : '<div class="tour-dim"></div>';
  const n = TOUR.length; const last = tour.i === n - 1;
  r.innerHTML = `${spot}<div class="tour-card${b ? '' : ' mid'}" role="dialog" aria-modal="true" aria-labelledby="tour-t"><div class="tour-top"><span>${tour.i + 1} / ${n}</span><button type="button" class="link" data-tour="end">${last ? 'Schließen' : 'Tour beenden'}</button></div>
    <h3 id="tour-t">${esc(typeof st.t === 'function' ? st.t() : st.t)}</h3><p>${esc(typeof st.d === 'function' ? st.d() : st.d)}</p>
    <div class="tour-dots">${TOUR.map((_, k) => `<i class="${k === tour.i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="tour-acts">${tour.i > 0 ? '<button type="button" class="btn" data-tour="prev">Zurück</button>' : '<span></span>'}<button type="button" class="btn primary" data-tour="${last ? 'end' : 'next'}">${last ? 'Los geht’s' : tour.i === 0 ? 'Tour starten' : 'Weiter'}</button></div></div>`;
  document.body.classList.add('tour-on');
  const c = r.querySelector('.tour-card');
  if (b) { const cw = c.offsetWidth, ch = c.offsetHeight; let left = Math.min(Math.max(12, b.left), innerWidth - cw - 12); let top = b.bottom + 14;
    if (top + ch > innerHeight - 12) top = b.top - ch - 14; if (top < 12) { top = Math.min(innerHeight - ch - 12, Math.max(12, b.top + 20)); left = b.right + 14 + cw < innerWidth ? b.right + 14 : Math.max(12, b.left - cw - 14); }
    c.style.left = left + 'px'; c.style.top = top + 'px'; }
  const f = c.querySelector('.btn.primary'); if (f) f.focus({ preventScroll: true });
}
function tourInit() {
  const r = document.createElement('div'); r.id = 'tour-root'; document.body.append(r);
  r.addEventListener('click', e => { const a = e.target.closest('[data-tour]'); if (!a) return; const k = a.dataset.tour; if (k === 'end') tourEnd(); else { tour.i += k === 'next' ? 1 : -1; tourShow(); } });
  document.addEventListener('keydown', e => { if (tour.i < 0) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tourEnd(); } else if (e.key === 'ArrowRight') { tour.i = Math.min(TOUR.length - 1, tour.i + 1); tourShow(); } else if (e.key === 'ArrowLeft' && tour.i > 0) { tour.i--; tourShow(); } }, true);
  window.addEventListener('resize', () => { if (tour.i >= 0) tourShow(); });
  setTimeout(() => tourMaybe(), 1200);
}

