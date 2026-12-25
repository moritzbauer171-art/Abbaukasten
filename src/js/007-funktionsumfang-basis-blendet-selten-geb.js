/* ================= Funktionsumfang: Basis blendet selten gebrauchte Werkzeuge aus (.x-pro), solange sie nicht benutzt werden (.used) ================= */
const LS_UMFANG = 'abw.umfang';
const UMF = { basis: false };
function setUmfang(v, quiet) {
  UMF.basis = v === 'basis'; const basis = UMF.basis; document.body.classList.toggle('basis', basis);
  document.querySelectorAll('[data-act="umfang"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === (basis ? 'basis' : 'experte'))));
  const uc = document.getElementById('umfang-chip'); if (uc) { uc.textContent = basis ? 'Basis' : 'Experte'; uc.classList.toggle('exp', !basis); }
  if (!quiet) { lsSet(LS_UMFANG, basis ? 'basis' : 'experte'); if (state.prefs && state.klReady && state.prefs.umfang !== (basis ? 'basis' : 'experte')) { state.prefs.umfang = basis ? 'basis' : 'experte'; savePrefs(); } }
  if (!quiet) { if (basis && state.area === 'start') state.area = 'blatt'; basisClamp(); state.insAt = null; closeGloss(); closeZl(); closeMenu(); renderEditor(); clearTimeout(renderTimer); renderPreview(); }
}
// Basis: nur Arbeitsblätter und die Präsentation dazu (Bereiche „Arbeitsblatt“ und „Präsentation“, Ausgaben Arbeitsblatt, Tippkarten und Folien)
const isBasis = () => UMF.basis;
const BASIS_OUTS = ['blatt', 'tipps', 'pres'];
function basisClamp() {
  if (!isBasis()) return;
  if (!['einst', 'blatt', 'pres'].includes(state.area)) state.area = 'blatt'; if (!BASIS_OUTS.includes(state.out)) state.out = state.area === 'pres' ? 'pres' : 'blatt';
}


// Zentrale Wahl nach dem Anmelden (und über den Chip oben): Basis oder Experte
function umfAsk(then) { state.dlg = { mode: 'umf', then: then || '', pick: isBasis() || then === 'setup' ? 'basis' : 'experte' }; renderDlg(); }
function umfHTML() {
  const d = state.dlg, ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const card = (v, t, sub, icon, L, cta) => `<button type="button" class="umf-c" role="radio" data-act="umf-pick" data-v="${v}" aria-checked="${d.pick === v}"><span class="umf-i">${ic(icon)}</span><b>${t}</b><small>${sub}</small><ul>${L.map(x => `<li>${x}</li>`).join('')}</ul><span class="umf-go">${cta}</span></button>`;
  return `<h2 id="dlg-t">Wie möchtest du mit LehrWerk arbeiten?</h2>
    <p class="umf-lead">Du kannst jederzeit wechseln: oben über den Knopf neben dem Logo oder unter Einstellungen → App. Gelöscht wird dabei nichts.</p>
    <div class="umf-g" role="radiogroup" aria-label="Funktionsumfang">
      ${card('basis', 'Basis', 'Arbeitsblätter und die Präsentation dazu', '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4"/>', ['Material, Aufgaben, Infokästen und Bilder', 'Sozialformen, Arbeitsformen, Rakete und Tipps', 'Präsentieren am Beamer, PDF, Word, PowerPoint', '<i>So geht’s:</i> Material einfügen → Aufgaben schreiben → präsentieren oder ausgeben'], 'Mit Basis starten')}
      ${card('experte', 'Experte', 'Alles, was LehrWerk kann', '<path d="M4 20h16M6 16V9M10 16V5M14 16v-6M18 16V7"/>', ['Alles aus Basis, ohne Umweg über „Mehr“', 'Stundenplanung mit Zeiten und Verlaufsplan', 'Tafelbilder, Tafelkarten, Druck-Extras, Exit-Tickets', 'Startseite, Board, Standards, Gruppen und Niveaus'], 'Mit Experte arbeiten')}
    </div>`;
}
function umfPick(v) {
  const d = state.dlg; if (!d || d.mode !== 'umf') return; const then = d.then;
  if (then === 'setup') { openKlassen(true); if (state.dlg) state.dlg.umf = v; renderDlg(); return; }
  state.dlg = null; renderDlg(); if ((v === 'basis') !== isBasis() || !(state.prefs && state.prefs.umfang)) setUmfang(v);
  toast(v === 'basis' ? 'Basis: Arbeitsblätter und die Präsentation dazu.' : 'Experte: alle Werkzeuge sind sichtbar.');
}
