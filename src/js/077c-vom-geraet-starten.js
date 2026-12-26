/* ================= Vom iPad oder Handy aus starten =================
   Ist LehrWerk am Rechner offen, bietet das Gerät an, was nach vorn soll: den Klassenbildschirm einer Klasse oder eine Stunde.
   Gerät fragt „wer“, jeder offene Rechner desselben Kontos antwortet „da“, „los“ geht an genau einen davon. */
const VG = { id: Math.random().toString(36).slice(2, 10), akt: Date.now(), gefragt: 0 };
// Nur echte Rechner: Maus oder Trackpad und ein breites Fenster. Ein zweites iPad mit offenem LehrWerk meldet sich nicht
const vgRechner = () => !COMPANION_PAGE() && !istIPad() && !document.getElementById('lfc-root') && innerWidth >= 820 && matchMedia('(hover:hover) and (pointer:fine)').matches;
const vgName = () => { const u = navigator.userAgent; return /Windows/.test(u) ? 'Windows-Rechner' : /Macintosh/.test(u) ? 'Mac' : /CrOS/.test(u) ? 'Chromebook' : /Linux/.test(u) ? 'Linux-Rechner' : 'Rechner'; };
function vgHoer() {
  ['pointerdown', 'keydown', 'wheel'].forEach(t => document.addEventListener(t, () => { VG.akt = Date.now(); }, { capture: true, passive: true }));
  const tick = setInterval(() => { if (!fotoOK()) return; clearInterval(tick);
    fotoListen(m => { if (m.t === 'wer') { if (!vgRechner()) return; const s = state.sheet; fotoSend({ t: 'da', pc: VG.id, n: vgName(), kl: state.klasse, id: s && !s.example && s.id || '', ti: s && !s.example ? stTitle(s) || 'Ohne Titel' : '', akt: Math.round((Date.now() - VG.akt) / 1000), weg: document.hidden ? 1 : 0, an: document.querySelector('.pr:not(.lfc-prw)') ? 1 : 0 }); }
      else if (m.t === 'los' && m.pc === VG.id) vgLos(m); }); }, 1500);
}
async function vgLos(m) {
  const fehl = w => fotoSend({ t: 'losfehl', pc: VG.id, w }), P = document.querySelector('.pr:not(.lfc-prw)'); if (P) P.dispatchEvent(new Event('lw-zu')); if (m.was === 'ende') return;
  closeMenu(); if (state.dlg) { state.dlg = null; renderDlg(); } homeClose();
  try {
    if (m.was === 'ks') ksOpen(KLASSEN.some(k => k.id === m.kl) ? m.kl : state.klasse);
    else { const id = String(m.id || ''); if (!state.sheet || state.sheet.id !== id) { let d = (state.lib || []).find(x => x.id === id); if (!d) { await refreshLib(); d = (state.lib || []).find(x => x.id === id); } if (!d) return fehl('Diese Stunde gibt es am Rechner nicht mehr.');
        if (savePending) await saveNow(); if (d.klasse && d.klasse !== state.klasse) { state.klasse = d.klasse; lsSet(LS.klasse, d.klasse); state.libQuery = ''; renderTabs(); } if (!await openById(id)) return fehl('Der Rechner konnte die Stunde nicht laden.'); }
      openPres(0); }
  } catch (err) { console.error(err); return fehl('Am Rechner ist etwas schiefgegangen.'); }
  const ov = document.querySelector('.pr:not(.lfc-prw)'); if (!ov) return fehl('Diese Stunde hat noch keine Folien.');
  // Vollbild erlaubt der Browser nur nach einem Klick am Rechner selbst
  if (!document.fullscreenElement && document.documentElement.requestFullscreen) ov.addEventListener('pointerdown', () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); }, { once: true, capture: true });
}
/* Auswahl auf dem Gerät. X: send, laeuft() = Stand der laufenden Präsentation oder null, neu() = neu zeichnen */
function vgWahl(X) {
  const RE = new Map(); let wahl = '', LIB = null, laedt = false, start = 0, startT = 0;
  const da = () => [...RE.values()].filter(r => Date.now() - r.t < 11000).sort((a, b) => a.akt - b.akt), ziel = () => da().find(r => r.pc === wahl) || da()[0] || null;
  const lib = async () => { if (LIB || laedt || !backend) return; laedt = true; try { LIB = (await backend.list()).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)); } catch (err) { console.warn(err); } laedt = false; if (LIB) X.neu(); };
  const frag = () => X.send({ t: 'wer' });
  const los = o => { const r = ziel(); if (!r) return; start = Date.now(); clearTimeout(startT); startT = setTimeout(() => { if (!start) return; start = 0; X.neu(); toast('Der Rechner hat nicht reagiert. Ist LehrWerk dort noch offen?'); }, 12000); X.send({ t: 'los', pc: r.pc, ...o }); X.neu(); };
  const fertig = () => { start = 0; clearTimeout(startT); };
  const html = () => { const r = ziel(), L = da(), P = X.laeuft(); if (!r) return ''; if (start) return `<div class="vg-start"><i class="vg-dreh"></i><b>Startet am ${esc(r.n)} …</b></div>`; lib();
    const kl = k => (P && P.oh ? P.kl === k.id : false), KS = KLASSEN.slice().sort((a, b) => (b.id === r.kl) - (a.id === r.kl)), ac = k => (ACCENTS[k.accent] || ACCENTS.tinte).c;
    const st = (id, t, k, zu, x = '') => `<button type="button" class="vg-st${x}" data-vg="st" data-id="${esc(id)}"><span class="vg-p">${lfcIc('fol', 22)}</span><span><b>${esc(t)}</b><small>${esc([k && k.label, zu].filter(Boolean).join(' · '))}</small></span></button>`;
    const letzte = (LIB || []).filter(d => d.id !== r.id).slice(0, 7);
    return `<div class="vg"><div class="vg-k"><b>${P ? 'Etwas anderes nach vorn holen' : 'Was soll nach vorn?'}</b>${L.length > 1 ? `<span class="vg-re" role="radiogroup" aria-label="Rechner">${L.map(q => `<button type="button" role="radio" data-vg="pc" data-id="${q.pc}" aria-checked="${q === r}">${lfcIc('tv', 18)}<span>${esc(q.n)}${q.ti ? ` <small>${esc(q.ti.length > 22 ? q.ti.slice(0, 21) + ' …' : q.ti)}</small>` : ''}</span></button>`).join('')}</span>` : `<small class="vg-da"><i></i>${esc(r.n)} ist bereit</small>`}</div>
      ${r.weg ? '<p class="vg-weg">Am Rechner liegt LehrWerk gerade hinter einem anderen Fenster. Hol es dort nach vorn, dann ist alles zu sehen.</p>' : ''}
      <h3>Klassenbildschirm</h3><div class="vg-kl">${KS.map(k => `<button type="button" data-vg="ks" data-id="${esc(k.id)}" style="--ka:${ac(k)}"${kl(k) ? ' aria-current="true"' : ''}><i>${szIc(k.stufe === 'gs' ? 'sonne' : 'uhr', 28)}</i><b>${esc(k.label)}</b></button>`).join('')}</div>
      <h3>Stunde präsentieren</h3><div class="vg-sts">${r.id ? st(r.id, r.ti, KL(r.kl), 'am Rechner offen', ' offen') : ''}${LIB ? letzte.map(d => st(d.id, d.title || 'Ohne Titel', KL(d.klasse), relTime(d.updatedAt))).join('') || (r.id ? '' : '<p class="vg-weg">Noch keine gespeicherte Stunde.</p>') : '<p class="vg-weg">Deine Stunden werden geladen …</p>'}</div></div>`; };
  return {
    frag, html, da: () => !!ziel(), fertig, startet: () => !!start, weg: () => { LIB = null; },
    hoer: m => { if (m.t === 'da' && typeof m.pc === 'string') { const neu = { pc: m.pc.slice(0, 12), n: String(m.n || 'Rechner').slice(0, 30), kl: String(m.kl || ''), id: String(m.id || ''), ti: String(m.ti || '').slice(0, 120), akt: +m.akt || 0, weg: m.weg ? 1 : 0, t: Date.now() }, alt = RE.get(neu.pc); RE.set(neu.pc, neu); if (!alt || Date.now() - alt.t > 11000 || alt.id !== neu.id || alt.ti !== neu.ti || alt.weg !== neu.weg || alt.kl !== neu.kl) X.neu(); return true; } if (m.t === 'losfehl') { if (start) { fertig(); X.neu(); toast(String(m.w || 'Das hat am Rechner nicht geklappt.').slice(0, 120)); } return true; } return false; },
    ende: pc => { X.send({ t: 'los', pc, was: 'ende' }); },
    click: e => { const b = e.target.closest('[data-vg]'); if (!b) return false; const k = b.dataset.vg, id = b.dataset.id; if (k === 'pc') { wahl = id; X.neu(); } else if (k === 'ks') los({ was: 'ks', kl: id }); else if (k === 'st') los({ was: 'st', id }); return true; }
  };
}
