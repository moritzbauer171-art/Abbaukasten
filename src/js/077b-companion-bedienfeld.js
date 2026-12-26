/* ================= Companion: Bedienfeld für Timer, Ampel und Co. =================
   Quer liegt es als Leiste unter der Folie, hochkant und am Handy fest darunter, am quer gehaltenen Handy erst nach dem Antippen darüber.
   Die Knöpfe sind dieselben wie am Rechner (TW_BED), nur groß. Der Stand kommt vom Rechner (TF.tw), Tipps wirken hier sofort. */
const LFC_TIC = {
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.8M9.5 3h5M12 3v3"/>', ampel: '<rect x="7.5" y="2.5" width="9" height="19" rx="4"/><circle cx="12" cy="7" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="17" r="1.7" fill="currentColor"/>',
  symbol: '<circle cx="8.5" cy="8" r="3"/><path d="M3 19c0-4 2.4-6 5.5-6s5.5 2 5.5 6"/><circle cx="16.8" cy="9" r="2.4"/><path d="M16.5 13.6c2.7 0 4.5 1.8 4.5 5.4"/>', laut: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  wuerfel: TW_IC.wurf, namen: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-4.4 3-6.6 7-6.6s7 2.2 7 6.6"/>', gruppen: TW_IC.misch, uhr: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.4 2"/>', zeichnen: LFC_IC.pen, plan: '<rect x="4" y="5" width="16" height="15.5" rx="2"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4M8 13h.01M8 16.5h.01M11 13h5M11 16.5h5"/>', text: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5M8 8.5h8M8 12h5"/>', qr: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2.5v2.5M20 14v6h-3M14 20h.01"/>'
};
const lfcTic = (k, n = 26) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LFC_TIC[k] || LFC_IC.tools}</svg>`;
function lfcBedienfeld(X) {
  // wahl = angetipptes Werkzeug; auf = Leiste quer sichtbar (gemerkt)
  let wahl = '', auf = true, weg = 0, tippT = 0; try { auf = localStorage.getItem('abw.lfcbed') !== '0'; } catch {}
  const TF = () => X.tf(), L = () => (TF() && TF().tw) || [], von = id => L().find(w => w.id === id), da = () => X.da() && !!TF();
  const art = () => { const o = X.ort(); return !da() ? '' : o === 'hoch' || o === 'handy' ? 'feld' : o === 'quer' ? (auf ? 'leiste' : wahl ? 'ueber' : '') : wahl ? 'ueber' : ''; };
  const SYM = () => (TF() && TF().os ? TW_SYM_OS : TW_SYM);
  const sym = k => (SOZ[k] ? `<img src="${sozURI(k, X.acc(), '#fff')}" alt="">` : ARB[k] ? `<img src="${arbURI(k, X.acc())}" alt="">` : (SYM()[k] && SYM()[k].e) || '');
  // Restzeit läuft hier selbst weiter
  const rest = w => (w.r.u ? Math.max(0, w.r.l - (Date.now() - TF().at) / 1000) : w.r.l);
  const zeit = w => twMmss(Math.round(rest(w)));
  const jetzt = w => { if (!w) return null; if (w.k !== 'timer') return w.r; const l = rest(w); return { ...w.r, l, u: w.r.u && l > 0 }; };
  const gewaehlt = () => von(wahl) || (art() === 'feld' ? L().find(w => w.k === 'timer') || L()[0] : null) || null;
  const chip = (w, an) => `<button type="button" class="bed-c${an ? ' an' : ''}" data-bw="${w.id}" aria-pressed="${an}"><i>${w.k === 'ampel' ? `<b class="bed-l ${w.c.v}"></b>` : lfcTic(w.k)}</i><span>${w.k === 'timer' ? `<b data-bz="${w.id}">${zeit(w)}</b>` : esc(TW_KINDS[w.k].t)}</span></button>`;
  // Szenen: ein Tipp stellt die Werkzeuge um, ein zweiter stellt die eigene Anordnung wieder her
  const szT = s => `<button type="button" class="bed-c sz${TF().sa === s.id ? ' an' : ''}" data-bsz="${esc(s.id)}" aria-pressed="${TF().sa === s.id}"><i>${szIc(s.ic, 26)}</i><span>${esc(s.l)}</span></button>`;
  const szenen = () => (TF().sz || []).map(szT).join('') + `<button type="button" class="bed-c neu" data-bszs><i>${lfcIc(TF().sa ? 'pen' : 'plus', 24)}</i><span>${TF().sa ? 'Speichern' : 'Szene'}</span></button>`;
  const szTipp = id => { const an = TF().sa === id; TF().sa = an ? '' : id; X.send({ t: 'tfc', sel: an ? '[data-tszx]' : `[data-tsz="${id}"]` }); wahl = ''; TF().un = 1; zeichne(); X.oben(); };
  const szFrag = () => { if (!TF()) return; szDialog(X.root(), 'am-pad', TF().fr || { l: '', ic: 'stern', timer: false }, o => { X.send({ t: 'tfs', a: o.a, l: o.l, ic: o.ic, los: o.los ? 1 : 0 }); toast(o.a === 'weg' ? 'Szene zurückgesetzt oder gelöscht.' : `„${o.l}“ ist gespeichert.`); }); };
  const chips = () => { const g = gewaehlt(), z = TF().zur && Date.now() - weg < 12000; return L().map(w => chip(w, art() === 'feld' && g === w)).join('') + (z ? `<button type="button" class="bed-c zur" data-tmc="[data-tundo]"><i>${twIc('nicht', 26)}</i><span>${esc(TF().zur)} zurück</span></button>` : '') + `<button type="button" class="bed-c neu" data-l="tmm"><i>${lfcIc('plus', 26)}</i><span>Werkzeug</span></button>`; };
  const knoepfe = w => { let h = twBedHTML(w.k, w.c, jetzt(w), { gs: !TF().os, SYM: SYM(), sym }, { gross: !!w.g, frei: !!w.f });
    if (w.k === 'text') h = `<textarea data-ta="tx" rows="2" placeholder="Hier schreiben …" aria-label="Text der Notiz">${esc(w.c.t || '')}</textarea>` + h;
    if (w.k === 'zeichnen') h = '<small class="tnote">Wähle „Stift“ und zeichne hier im Bild.</small>' + h; return h; };
  const feld = w => `<div class="bed-k" data-bk="${w.id}"><div class="bed-h">${art() === 'feld' ? '' : `<button type="button" class="bed-zu" data-bz0 aria-label="Zurück zu allen Werkzeugen">${lfcIc('prev', 26)}</button>`}<span class="bed-t"><small>${esc(TW_KINDS[w.k].t)}</small>${w.k === 'timer' ? `<b data-bz="${w.id}">${zeit(w)}</b>` : ''}</span></div><div class="twb">${knoepfe(w)}</div></div>`;
  // ---------- Klassenbildschirm: alle Werkzeuge offen in einer Leiste. Ein Tipp holt eines nach vorn, der nächste nimmt es weg; bedient wird im Bild ----------
  const DOCK = ['timer', 'ampel', 'symbol', 'laut', 'wuerfel', 'namen', 'gruppen', 'uhr', 'plan', 'text', 'qr'], DKN = { symbol: 'Arbeitsform', namen: 'Namen', qr: 'QR-Code' }, HG = '@bg'; let gleich = {}, frisch = '';
  const dockAn = k => (gleich[k] && Date.now() - gleich[k].t < 1600 ? gleich[k].an : L().some(w => w.k === k));
  const dockH = () => DOCK.map(k => { const an = dockAn(k), w = L().find(q => q.k === k), n = DKN[k] || TW_KINDS[k].t; return `<button type="button" class="bed-c dk${an ? ' da' : ''}" data-bdk="${k}" aria-pressed="${an}" title="${esc(n)} ${an ? 'wegnehmen' : 'nach vorn holen'}"><i>${k === 'ampel' && w ? `<b class="bed-l ${w.c.v}"></b>` : lfcTic(k)}</i><span>${k === 'timer' && w ? `<b data-bz="${w.id}">${zeit(w)}</b>` : esc(n)}</span></button>`; }).join('')
    + `<button type="button" class="bed-c dk hg" data-bdk="${HG}" title="Hintergrund wechseln"><i><b style="background:${esc(TF().bg)}"></b></i><span>Hintergrund</span></button>`;
  const dockTipp = k => { if (k === HG) { wahl = wahl === HG ? '' : HG; X.zu(); if (art() === '') X.neu(); else zeichne(); return; }
    const an = dockAn(k), w = L().filter(q => q.k === k).pop(); gleich[k] = { t: Date.now(), an: !an }; if (an && w) { X.send({ t: 'tfc', sel: `[data-tw="${w.id}"] [data-ta="x"]` }); TF().tw = L().filter(q => q !== w); const e = X.main().querySelector(`.lfc-prw [data-tw="${w.id}"]`); if (e) e.classList.add('geht'); if (wahl === w.id) wahl = ''; }
    else if (!an) { X.send({ t: 'tfa', o: 'dazu', k }); if (k === 'text' || k === 'qr') frisch = k; } TF().un = 1; zeichne(); X.oben(); };
  const hgFeld = () => `<div class="bed-k" data-bk="${HG}"><div class="bed-h">${art() === 'feld' ? '' : `<button type="button" class="bed-zu" data-bz0 aria-label="Zurück zu allen Werkzeugen">${lfcIc('prev', 26)}</button>`}<span class="bed-t"><small>Hintergrund</small></span></div><div class="twb hgs">${Object.entries(TB_BG).map(([k, x]) => `<button type="button" class="hgk" data-bhg="${k}" aria-pressed="${TF().bgk === k}" aria-label="${esc(x.l)}"><i style="background:${esc(x.c)}"></i><span>${esc(x.l)}</span></button>`).join('')}</div></div>`;
  const hgTipp = k => { if (!TB_BG[k]) return; X.send({ t: 'tfc', sel: `[data-tbg="${k}"]` }); Object.assign(TF(), { bg: TB_BG[k].c, bgk: k, un: 1 }); const p = X.main().querySelector('.lfc-prw'); if (p) p.style.setProperty('--tbg', TF().bg); zeichne(); X.oben(); };
  const setz = (n, h) => { if (n._h === h) return; const f = document.activeElement; if (n.contains(f) && /^(TEXTAREA|INPUT)$/.test(f.tagName)) return; const s = n.querySelector('.twb, .bed-r, .dock'), x = s ? s.scrollLeft : 0; n._h = h; n.innerHTML = h; const s2 = n.querySelector('.twb, .bed-r'); if (s2 && x) s2.scrollLeft = x; };
  // Ein Behälter je Lage; er steht schon im Gerüst der Bühne (siehe renderMain)
  const zeichne = () => { const n = X.main().querySelector('.lfc-bed'); if (!n) return; const a = art(), w = gewaehlt(); n.hidden = !a; n.dataset.art = a; if (!a) { n._h = ''; n.innerHTML = ''; } else setz(n, X.oh() && a === 'feld' ? `<div class="bed-r szr">${szenen()}</div>${X.ort() === 'handy' ? (wahl === HG ? hgFeld() : wahl && w ? feld(w) : '') : ''}<div class="bed-g">${dockH()}</div>${X.ort() === 'handy' ? '' : wahl === HG ? hgFeld() : w ? feld(w) : ''}` : wahl === HG ? hgFeld() : X.oh() && a === 'leiste' && !w ? `<div class="bed-r dock">${dockH()}</div>` : a === 'feld' ? `<div class="bed-r szr">${szenen()}</div><div class="bed-r"><button type="button" class="bed-c szk" data-l="szs"><i>${szIc('stern', 24)}</i><span>Szenen</span></button>${chips()}</div>${w ? feld(w) : ''}` : w ? feld(w) : `<div class="bed-r">${szenen()}<i class="bed-sp"></i>${chips()}</div>`);
    X.main().querySelectorAll('.lfc-prw .tw').forEach(e => e.classList.toggle('gew', e.dataset.tw === wahl)); };
  const waehle = id => { const a = art(); wahl = id && (von(id) || id === HG) ? id : ''; if (a !== art()) X.neu(); else zeichne(); };
  // Bild am Gerät: Timer und Uhr selbst zeichnen
  const bild = () => { if (!da()) return; L().forEach(w => { if (w.k !== 'timer' && w.k !== 'uhr') return; const v = X.main().querySelector(`.lfc-prw [data-tw="${w.id}"] .tw-v`); if (!v) return; let h; if (w.k === 'timer') h = twTimerHTML(w.c, jetzt(w)); else h = twUhrHTML(w.c); if (v._h !== h || !v.firstChild) { v._h = h; v.innerHTML = h; }
      if (w.k === 'timer') { const z = zeit(w); X.main().querySelectorAll(`.lfc-bed [data-bz="${w.id}"]`).forEach(b => { if (b.textContent !== z) b.textContent = z; }); if (w.r.u && rest(w) <= 0) { w.r = { ...w.r, u: false, l: 0 }; zeichne(); } } }); };
  // Tipp sofort zeigen; der Rechner bestätigt oder berichtigt gleich danach
  const vorweg = (w, a, v) => { const c = w.c, r = w.r = { ...jetzt(w) }; TF().tw.forEach(q => { if (q !== w && q.k === 'timer') q.r = { ...jetzt(q) }; }); TF().at = Date.now(); const n = +v;
    if (w.k === 'timer') { if (a === 'go') { if (!r.u && r.l <= 0) r.l = r.f; r.u = !r.u; } else if (a === 'adj') { r.l = Math.max(r.u ? 1 : 0, r.l + n * 60); r.f = Math.max(60, r.f + n * 60, r.l); } else if (a === 'set') { r.u = false; r.l = r.f = n * 60; } else if (a === 'reset') { r.u = false; r.l = r.f; } else if (a === 'snd') c.snd = !c.snd; else if (a === 'art') c.art = c.art === 's' ? 'r' : 's'; else if (a === 'zi') c.zi = !c.zi; }
    else if (a === 'art') c.art = w.k === 'uhr' ? (c.art === 'a' ? 'd' : 'a') : c.art === 'l' ? 's' : 'l'; else if (a === 'am') { c.v = v; const e = X.main().querySelector(`.lfc-prw [data-tw="${w.id}"] .tw-am`); if (e) { e.querySelectorAll('i').forEach(i => i.classList.toggle('on', i.dataset.v === v)); } }
    else if (a === 'sym') { c.v = v; c.auto = false; } else if (a === 'auto') c.auto = !c.auto; else if (a === 'nr') c.nr = !c.nr; else if (a === 'n') c.n = n; else if (a === 'g') c.g = Math.max(2, Math.min(10, c.g + n)); else if (a === 'cnt') c.n = Math.max(2, Math.min(40, c.n + n)); else if (a === 'col') c.col = v; else if (a === 'mic') r.on = !r.on; else if (a === 'gross') { const g = !w.g; L().forEach(q => { q.g = 0; }); w.g = g ? 1 : 0; }
    if (/^(x|gross|ein)$/.test(a)) { TF().un = 1; X.oben(); }
    if (a === 'x') { weg = Date.now(); TF().tw = L().filter(q => q !== w); wahl = ''; X.neu(); return; }
    bild(); zeichne(); };
  const sel = (w, a, v) => `[data-tw="${w.id}"] [data-ta="${a}"]${v != null && v !== '' ? `[data-v="${v}"]` : ''}`;
  const tun = (w, a, v) => { if (Date.now() - tippT < 60) return; tippT = Date.now(); if (a === 'list') { X.namen(); return; } if (a === 'pled') { X.plan(); return; } X.send({ t: 'tfc', sel: sel(w, a, v) }); vorweg(w, a, v); };
  // Ein Tipp auf das Werkzeug im Bild tut gleich, wofür es da ist; seine Knöpfe erscheinen dazu
  const direkt = id => { const w = von(id), r = w && jetzt(w); if (!w) return;
    if (w.k === 'timer') tun(w, r.f && r.l <= 0 ? 'reset' : 'go'); else if (w.k === 'namen') { if (r.n) tun(w, 'draw'); else X.namen(); } else if (w.k === 'gruppen') { if (!r.da) tun(w, 'mix'); } else if (w.k === 'laut') { if (!r.on) tun(w, 'mic'); } };
  const schreib = () => { const f = X.main().querySelector('.lfc-bed :is(textarea,input[type=url])'); if (f) f.focus({ preventScroll: true }); };
  const eing = X.drossel((w, a, v) => X.send({ t: 'tfv', id: w.id + a, sel: sel(w, a), v }), 180);
  return {
    html: () => '<div class="lfc-bed" hidden></div>', zeichne, bild, waehle, art, wahl: () => wahl, neu: () => { if (wahl && wahl !== HG && !von(wahl)) wahl = ''; if (frisch) { const w = L().filter(q => q.k === frisch).pop(); if (w) { frisch = ''; wahl = w.id; } } },
    von, direkt, schreib, szOben: () => (TF() ? szenen() : ''), dockBlatt: () => `<div class="bed-g">${dockH()}</div>`,
    minuten: id => { const w = von(id); return w ? Math.max(1, Math.min(60, Math.round((w.r.u ? rest(w) : w.r.f) / 60))) : 5; },
    dreh: (id, m) => { const w = von(id); if (w) { w.r.d = m; bild(); } }, stell: (id, m) => { const w = von(id); if (!w) return; const u = !!w.r.u; TF().tw.forEach(q => { if (q !== w && q.k === 'timer') q.r = { ...jetzt(q) }; }); TF().at = Date.now(); w.r = { ...w.r, d: 0, l: m * 60, f: m * 60, u }; X.send({ t: 'tfa', o: 'stell', id, v: m }); bild(); zeichne(); },
    auf: () => auf, klapp: () => { auf = !auf; wahl = ''; try { localStorage.setItem('abw.lfcbed', auf ? '1' : '0'); } catch {} X.neu(); },
    tun: (id, a, v) => { const w = von(id); if (w) tun(w, a, v); },
    szBlatt: () => `<div class="lfc-tmg sz">${szenen()}</div>`,
    click: e => { const dk = e.target.closest('[data-bdk]'); if (dk) { dockTipp(dk.dataset.bdk); return true; } const hg = e.target.closest('[data-bhg]'); if (hg) { hgTipp(hg.dataset.bhg); return true; }
      const s1 = e.target.closest('[data-bsz]'); if (s1) { X.zu(); szTipp(s1.dataset.bsz); return true; } if (e.target.closest('[data-bszs]')) { X.zu(); szFrag(); return true; }
      const k = e.target.closest('.lfc-bed'); if (!k) return false; const c = e.target.closest('[data-bw]'); if (c) { waehle(c.dataset.bw); return true; } if (e.target.closest('[data-bz0]')) { waehle(''); return true; }
      const b = e.target.closest('[data-ta]'), h = e.target.closest('[data-bk]'); if (!b || !h) return false; if (/^(INPUT|TEXTAREA)$/.test(b.tagName)) return true; const w = von(h.dataset.bk); if (w) tun(w, b.dataset.ta, b.dataset.v); return true; },
    input: e => { const h = e.target.closest('.lfc-bed [data-bk]'), a = e.target.dataset && e.target.dataset.ta; if (!h || !a) return; const w = von(h.dataset.bk); if (!w) return; const v = e.target.value; if (a === 'tx') w.c.t = v; else if (a === 'th') w.c.th = +v; else if (a === 'url') w.c.u = v; eing(w, a, v); }
  };
}
