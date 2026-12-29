/* ===================== Platzhalter sieht nur die Lehrkraft =====================
   Titel „Neues Arbeitsblatt“, fehlende Stundenfrage, leere Folien, „Materialtext“: im Editor sind sie eine Hilfe, vor der Klasse stören sie.
   Beim Präsentieren, in PowerPoint und PDF und auf dem gedruckten Blatt fallen sie weg; vor dem Präsentieren kommt einmal ein Hinweis. */
const TITEL_NEU = 'Neues Arbeitsblatt', titelLeer = m => { const t = plainText(tfStr(m && m.title)).trim(); return !t || t === TITEL_NEU; }, titelEcht = m => (titelLeer(m) ? '' : m.title);
const PR_WAS = { frage: 'die Stundenfrage fehlt', bild: 'noch kein Bild', video: 'noch kein Link zum Video', quiz: 'noch keine Frage', zitat: 'noch kein Zitat', bilder: 'noch keine Bilder', tab: 'die Tabelle ist leer', tb: 'noch kein Bild und kein Text', gb: 'noch kein Bild' };
const frageFehlt = (b, m) => stepFol(b) === 'frage' && !tfStr(m.frage).trim();
// Was fehlt noch? i = Platz im Folien-Editor
function presLuecken() {
  let E = []; PP.edit = true; try { E = presSlides(true); } catch {} finally { PP.edit = false; } const m = state.sheet.meta, L = [];
  E.forEach((s, i) => { let was = ''; if (s.k === 'title' && !state.sheet.abs && titelLeer(m)) was = 'der Titel fehlt'; else if (s.k === 'step' && (frageFehlt(s.b, m) || !stepSlideFol(s.b))) was = PR_WAS[stepFol(s.b)] || 'noch leer'; if (was) L.push({ i, was, b: s.b || null, f: s.k === 'title' ? 'title' : stepFol(s.b), weg: s.k === 'title' || !tfStr(s.b.text).trim() }); }); return L;
}
// Von einer Folie im Editor zu derselben Folie beim Präsentieren (leere fehlen dort)
function presPlatz(i) { const s = PP.S[i]; if (!s) return 0; const k = ppKey(s), S = presSlides(true); for (let j = i; j < PP.S.length; j++) { const x = S.findIndex(y => ppKey(y) === ppKey(PP.S[j])); if (x >= 0) return x; } const y = S.findIndex(z => ppKey(z) === k); return y >= 0 ? y : Math.max(0, S.length - 1); }
const PR_HIN = new Set();
function presLos(i = 0, ed = false) {
  if (wandAn()) { if (!waListe().some(w => w.w.length)) toast('Noch keine eigene Wand: Zu sehen ist ein Vorschlag aus deiner Stunde.'); else $('#toast-root').innerHTML = ''; return openPres(i); }
  const los = () => openPres(ed ? presPlatz(i) : i), L = presLuecken(), k = state.sheet.id + '|' + L.map(x => (x.b ? x.b.id : 't') + x.f).join(); if (!L.length || PR_HIN.has(k)) return los();
  PR_HIN.add(k); closeMenu(); state.dlg = { mode: 'luecke', L, los }; renderDlg();
}
function lueckeHTML(d) {
  const n = d.L.length; return `<h2 id="dlg-t">${n === 1 ? 'Eine Folie ist' : n + ' Folien sind'} noch nicht fertig</h2><ul class="lk-l">${d.L.map((x, j) => `<li><button type="button" class="link" data-act="lk-hin" data-i="${j}">Folie ${x.i + 1}</button><span>${esc(x.was)}</span></li>`).join('')}</ul>
    <p>Die Klasse sieht davon nichts: ${d.L.every(x => x.weg) ? (n === 1 ? 'Die Folie wird übersprungen.' : 'Diese Folien werden übersprungen.') : 'Leere Stellen bleiben weg.'}</p>
    <div class="row"><button class="btn primary" type="button" data-act="lk-los">Trotzdem präsentieren</button><button class="btn" type="button" data-act="lk-hin" data-i="0">Jetzt ergänzen</button></div>`;
}
function lueckeHin(x) {
  state.dlg = null; renderDlg(); if (isNarrow()) { if (x.b) areaGo('pres', x.b.id); else { setArea('blatt'); titelStart(); } return; }
  setArea('pres'); setTimeout(() => { if (!ppOn()) return; ppSlides(); PP.cur = Math.min(x.i, PP.S.length - 1); PP.mk = new Set([ppKey(PP.S[PP.cur])]); ppRefresh(true); setTimeout(() => { if (!PP.S.length || FE.e || !FE.F.length) return; const j = FE.F.findIndex(f => f.k === (x.f === 'title' ? 'title' : x.f === 'frage' ? 'frage' : 'text')); feOpen(j < 0 ? 0 : j); }, 120); }, 60);
}
function titelStart() { const m = $('#editor .card[data-bid="meta"]'); if (!m) return; state.closed.delete('meta'); hbWunsch('meta'); renderEditor(); const f = $('#editor .card[data-bid="meta"] [data-k="title"]'); if (f) { f.scrollIntoView({ block: 'center' }); f.focus(); if (f.select) f.select(); } }
// Enter im Titel führt weiter: in den ersten leeren Text, sonst ist man fertig
document.addEventListener('keydown', e => { const t = e.target; if (e.key !== 'Enter' || e.isComposing || !t.matches || !t.matches('#editor .card[data-bid="meta"] input[data-k="title"]')) return; e.preventDefault(); t.dispatchEvent(new Event('change', { bubbles: true })); const b = state.sheet.blocks.find(x => x.type === 'material' && !plainText(tfStr(x.text)).trim()) || state.sheet.blocks.find(x => x.type === 'tasks' && x.items.every(i => !tfStr(i.text).trim())); if (b) inhaltStart(b); else t.blur(); });
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('nw-mehr') && state.dlg) state.dlg.mehr = e.target.open; }, true);
