/* ================= Companion: iPad oder Handy als Tafel, Fernbedienung und Kamera, solange am Rechner präsentiert wird ================= */
// Kein QR-Code nötig: beide Geräte sind mit demselben Konto angemeldet und hören auf denselben privaten Live-Kanal.
// Fester Einstieg ohne Präsentation: …/?tafel (als Symbol „LehrWerk Tafel“ auf dem Home-Bildschirm)
const TAFEL_APP = (() => { try { return new URLSearchParams(location.search).has('tafel'); } catch { return false; } })();
const COMPANION_PAGE = () => !!(CAM_ID || TAFEL_APP);
const LFC_IC = {
  tafel: '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M7 21l2-4M17 21l-2-4M7 9.5c1.5-1.5 3-1.5 4 0s2.5 1.5 4 0"/>',
  pk: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M12 8v12M3 8h18M6 13.5h3M7.5 12v3M15 13.5h3"/>',
  fol: '<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M10 8.5l4 2.5-4 2.5z" fill="currentColor"/><path d="M8 21h8"/>',
  cam: '<path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.7l1.6-2.2h6.4L16.8 7h2.7A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.6"/>',
  pen: '<path d="M4 20l1.2-4.4L16.5 4.3a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.4 18.8z"/><path d="M14.5 6.3l3.2 3.2"/>',
  hl: '<path d="M9 14l-3 3v3h3l3-3"/><path d="M9 14l7.5-9.5a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L12 17z"/>',
  er: '<path d="M8 20h12"/><path d="M4.5 15.5l9-9a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L12 18H7.5z"/><path d="M9 11l5 5"/>',
  laser: '<circle cx="12" cy="12" r="3.2" fill="currentColor"/><circle cx="12" cy="12" r="7.5" opacity=".45"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', more: '<circle cx="5.5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="18.5" cy="12" r="1.4" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', tv: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>', back: '<path d="M15 5l-7 7 7 7"/>',
  grid: '<rect x="4" y="4" width="7" height="6" rx="1"/><rect x="13" y="4" width="7" height="6" rx="1"/><rect x="4" y="14" width="7" height="6" rx="1"/><rect x="13" y="14" width="7" height="6" rx="1"/>', note: '<path d="M5 4h14v16H5z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
  pat: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>', imp: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', black: '<rect x="3" y="5" width="18" height="12" rx="1.5" fill="currentColor"/><path d="M8 21h8"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  deck: '<rect x="3.5" y="4" width="5" height="5" rx="1.3"/><rect x="10.5" y="4" width="5" height="5" rx="1.3" fill="currentColor"/><rect x="17" y="4" width="4" height="5" rx="1.3"/><rect x="3.5" y="11" width="5" height="5" rx="1.3" fill="currentColor"/><rect x="10.5" y="11" width="5" height="5" rx="1.3"/><rect x="17" y="11" width="4" height="5" rx="1.3"/><path d="M4 20h16"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 7-6 7-2.5 0-4-1.2-5.3-3.2L4 13.6a1.4 1.4 0 0 1 2.3-1.6L8 14"/>', ref: '<rect x="2.5" y="4" width="12" height="9" rx="1.2"/><path d="M17.5 5h4M17.5 9h4M17.5 13h4M2.5 17h19M2.5 20.5h12"/>',
  tools: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M17 13.5v7M13.5 17h7"/>',
  focus: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><rect x="8" y="8" width="8" height="8" rx="1"/>', fs: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', fsx: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>', wait: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/><path d="M9.5 10h.01M12 10h.01M14.5 10h.01" stroke-width="2.6"/>'
};
const lfcIc = (k, n = 24) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LFC_IC[k]}</svg>`;
const lfcKey = () => Math.random().toString(36).slice(2, 9);
function lfcStart(O = {}) {
  if (document.getElementById('lfc-root')) return;
  // Companion: Oben steht, wo man ist (Reiter Folie, Tafel, Fotos), unten, was man tut. Die Leisten bleiben stehen:
  // „Weiter“ liegt immer unten rechts am Daumen, „Zurück“ links, die Stifte in der Mitte. Seltenes steht unter „⋯“.
  const page = !!O.page, VO = !!O.vorort; let PR = O.pres || null, lastHb = PR ? Date.now() : 0, tab = 'fol', cam = null;
  const wake = keepAwake(); const offs = [];
  const B = { sl: { ink: [], h: 900, sy: 0, i: -1 }, tafel: { ink: [], h: 900, sy: 0, pat: 'kariert' }, pk: { ink: [], h: 900, sy: 0, q: '', lab: ['Pro', 'Contra'], either: false } };
  const T = { tool: 'nav', btool: 'pen', col: { pen: INK_COLS[0], hl: INK_COLS[4] }, w: 'm', pen: false, live: null, las: null, panT: 0, undo: { sl: [], tafel: [], pk: [] } };
  let REF = false; try { REF = localStorage.getItem('abw.lfcref') === '1'; } catch {}
  let OV = false, SHEET = '';
  const root = el(`<div id="lfc-root" class="lfc2 ${page ? 'lfc-page' : ''}${VO ? ' vorort' : ''}"><nav class="lfc-top"><div class="lfc-tl"></div><div class="lfc-tc"></div><div class="lfc-tr"></div></nav><main class="lfc-m"></main><footer class="lfc-bot"></footer><div class="lfc-ovl" hidden></div><div class="lfc-sh" hidden></div></div>`);
  document.body.appendChild(root); document.body.classList.add('lfc-on');
  const main = root.querySelector('.lfc-m'), bot = root.querySelector('.lfc-bot'), tl = root.querySelector('.lfc-tl'), tc = root.querySelector('.lfc-tc'), tr = root.querySelector('.lfc-tr'), ovl = root.querySelector('.lfc-ovl'), shEl = root.querySelector('.lfc-sh');
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const fsCan = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen) && !matchMedia('(display-mode: standalone)').matches && !navigator.standalone;
  const fsGo = on => { try { if (on) { const d = document.documentElement; const p = (d.requestFullscreen || d.webkitRequestFullscreen).call(d); if (p && p.catch) p.catch(() => {}); } else (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch {} };
  const onFs = () => { renderTop(); setTimeout(lay, 80); }; ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, onFs));
  let fsTried = false; root.addEventListener('pointerdown', () => { if (!fsTried && fsCan() && !fsEl()) { fsTried = true; try { if (localStorage.getItem('abw.camfs') !== '0') fsGo(true); } catch { fsGo(true); } } }, { capture: true });
  let DEV = ''; try { DEV = sessionStorage.getItem('abw.lfcdev') || ''; if (!DEV) { DEV = Math.random().toString(36).slice(2, 10); sessionStorage.setItem('abw.lfcdev', DEV); } } catch { DEV = Math.random().toString(36).slice(2, 10); }
  // Striche und Löschen gehen so lange noch einmal an den Rechner, bis er sie quittiert (n = laufende Nummer dieses Geräts)
  let PEND = [], NR = Date.now(); const FR = {};
  // Klassenbildschirm: SKA = Szene, auf der gerade geschrieben wird; WEGE = was zuletzt geschah (i = Strich, w = Werkzeug), damit ein „Zurück“ für beides reicht
  let SKA = 'frei', ZR = false; const WEGE = [];
  const send = m => { m.d = DEV; if (PR && m.t !== 'hi') m.to = PR.sid; if (m.t === 'hi') FR.hi = Date.now(); if (m.t === 'bop' && m.op !== 'live') { NR = Math.max(NR + 1, Date.now()); m.n = NR; if (m.key === 'sl') { m.i = B.sl.i; if (oh()) m.sk = SKA; if (!ZR) WEGE.push('i'); } PEND.push({ t: Date.now(), z: Date.now(), v: 0, m }); if (PEND.length > 600) PEND.shift(); } fotoSend(m); };
  const nachsenden = setInterval(() => { if (!PR || !PEND.length) return; const now = Date.now(); if (!PR.dg) { PEND = PEND.filter(x => now - x.t < 5000); return; } PEND = PEND.filter(x => x.m.to === PR.sid && now - x.t < 600000); if (!live()) return;
    PEND.filter(x => now - x.z > Math.min(8000, (fbAn() ? 4000 : 1200) * 1.5 ** x.v)).slice(0, 40).forEach(x => { x.z = now; x.v++; const m = { ...x.m }; delete m._i; fotoSend(m); }); }, 400);
  // Komplettstand vom Rechner mit eigenen, noch unterwegs befindlichen Strichen zusammenführen (zwei schreiben gleichzeitig)
  const merge = (key, ink) => { let L = ink.slice(); PEND.forEach(({ m }) => { if (m.key !== key || key === 'sl' && PR && (m.i !== PR.i || oh() && m.sk !== SKA)) return; if (m.op === 'add' && m.s && !L.some(y => y.k === m.s.k)) L.push(m.s); else if (m.op === 'rm') { const R = new Set(m.ks || []); L = L.filter(y => !R.has(y.k)); } else if (m.op === 'clr') L = []; }); return L; };
  // Zeigen beide dasselbe? Sonst den Stand vom Rechner holen; ist hier nichts mehr unterwegs, gilt seiner
  const abgleich = m => { if (!m.dg || !PR || PR.sid !== m.sid || T.live || Date.now() - (FR.hi || 0) < 1500) return; ['sl', 'tafel', ...(m.gp ? ['pk'] : [])].forEach(k => { if (PEND.some(x => x.m.key === k) || k === 'sl' && (B.sl.i !== m.i || PR.i !== m.i)) return; const f = FR[k] = FR[k] || { t: 0, z: '', n: 0 }; if (inkZahl(B[k].ink) === m.dg[k] && (k !== 'sl' || !m.oh || m.sk === SKA)) { f.n = 0; return; } if (f.z !== m.dg[k]) { f.z = m.dg[k]; f.n = 0; } if (f.n > 3 || Date.now() - f.t < 1500) return; f.t = Date.now(); f.n++; send({ t: 'bq', key: k }); }); };
  // Blättern wirkt hier sofort; OPT merkt sich den Stand, bis der Rechner ihn bestätigt
  let OPT = null;
  const live = () => !!PR && Date.now() - lastHb < 15000 && !(OPT && lastHb < OPT.t && Date.now() - OPT.t > (fbAn() ? 6000 : 4000));
  // Bricht die Verbindung ab, bleibt der letzte Stand stehen (höchstens zehn Minuten); beendet = lastHb 0
  const an = () => !!PR && lastHb > 0 && Date.now() - lastHb < 600000;
  const boardOn = k => !!PR && PR.board === k;
  const kOf = () => (tab === 'fol' ? 'sl' : tab);
  const drawTab = () => tab === 'fol' || tab === 'tafel' || tab === 'pk';
  // Klassenbildschirm ohne Stunde: nur Werkzeuge und Tafel
  const oh = () => !!(PR && PR.oh);
  // Wände statt Folien (021f): Tasten (077d) und Bild der Wand
  const wd = () => !!(PR && PR.wd), deck = () => tab === 'deck' && wd();
  const modes = () => wd() ? [['deck', 'Tasten'], ['fol', 'Bild'], ['tafel', 'Tafel'], ...(PR.gp ? [['pk', 'Pro/Contra']] : []), ['cam', 'Fotos']] : oh() ? [['fol', 'Werkzeuge'], ['tafel', 'Tafel']] : [['fol', 'Folie'], ['tafel', 'Tafel'], ...(PR && PR.gp ? [['pk', 'Pro/Contra']] : []), ['cam', 'Fotos']];
  // ---------- Aufbau je nach Gerät: iPad quer, hochkant, Handy, Handy quer ----------
  const ORT = () => { const w = innerWidth, h = innerHeight; return h < 500 && w > h ? 'flach' : w < 600 ? 'handy' : h > w ? 'hoch' : 'quer'; };
  let PUR = false, LINKS = false, MAL = false; try { LINKS = localStorage.getItem('abw.lfclinks') === '1'; } catch {}
  // Nur bei Änderung neu schreiben, sonst ginge ein Tipp verloren, wenn gerade ein Lebenszeichen ankommt
  const setH = (n, h) => { if (n._h !== h) { n._h = h; n.innerHTML = h; } };
  const zeichnet = () => T.tool === 'pen' || T.tool === 'hl' || T.tool === 'er';
  const mitSeite = () => { const o = ORT(); return !wd() && !(PUR && VO) && tab === 'fol' && (o === 'hoch' || o === 'handy' || o === 'quer' && REF); };
  const BEAM = { tafel: 'Die Tafel', pk: 'Pro/Contra', foto: 'Ein Foto' };
  // Steht am Beamer etwas anderes als hier, sagt es ein Knopf über der Leiste; ein Tipp holt die Folie zurück
  const backSync = () => {
    const off = an() && (PR.bl || PR.board && PR.board !== tab); let b = root.querySelector('.lfc-back');
    if (!off) { if (b) b.remove(); return; }
    const h = PR.bl ? `${lfcIc('black', 18)}<span>Der Beamer ist schwarz</span><b>Wieder an</b>` : `${lfcIc('tv', 18)}<span>${BEAM[PR.board] || 'Die Tafel'} ist am Beamer</span><b>${wd() ? 'Wand' : 'Folie'} zeigen</b>`;
    if (!b || !b.isConnected) { b = el('<button type="button" class="lfc-back" data-l="toslide"></button>'); root.appendChild(b); }
    b.classList.toggle('bl', !!PR.bl); setH(b, h);
  };
  const topB = (attr, ic, label, o = {}) => `<button type="button" class="lfc-b${o.on ? ' on' : ''}${o.cls ? ' ' + o.cls : ''}" ${attr}${o.on != null ? ` aria-pressed="${!!o.on}"` : ''} aria-label="${o.t || label}" title="${o.t || label}">${lfcIc(ic, 20)}<span>${label}</span></button>`;
  const renderTop = () => {
    const o = ORT(), da = an(); root.dataset.ort = o; root.classList.toggle('links', LINKS); root.classList.toggle('weg', da && !live()); root.classList.toggle('wartet', !da); root.classList.toggle('voll', da && tab === 'fol' && !!PR.tm); backSync();
    const st = VO ? ['ok', ''] : !da && page && VW.da() ? ['ok', 'Rechner bereit'] : !da ? ['wart', 'Wartet auf den Rechner'] : !live() ? ['weg', 'Verbinde neu …'] : fbAn() ? ['fb', 'Ersatzverbindung'] : ['ok', 'Verbunden'];
    const wo = !da ? '' : wd() && (tab === 'fol' || tab === 'deck') ? (o === 'flach' || o === 'handy' ? '' : TF && TF.wa && TF.wa[TF.wi] ? esc(TF.wa[TF.wi].l) : '') : tab === 'fol' ? (oh() ? (ORT() === 'flach' ? '' : 'Klassenbildschirm') : `${PR.i + 1} von ${PR.n}`) : tab === 'cam' ? '' : boardOn(tab) ? 'Am Beamer sichtbar' : 'Nur hier sichtbar';
    setH(tl, `<button type="button" class="lfc-x" data-l="exit" aria-label="Companion verlassen" title="Companion verlassen">${lfcIc('back', 22)}</button><span class="lfc-st ${st[0]}" role="status"${st[0] === 'fb' ? ' title="Dieses Netz sperrt den Live-Kanal. Die Verbindung läuft über normale Web-Anfragen, mit etwas Verzögerung."' : ''}><i></i><span>${st[1]}</span></span><b class="lfc-wo">${wo}</b>`);
    if (!da) { setH(tc, ''); setH(tr, ''); return; }
    root.classList.toggle('ksb', oh()); const sz = oh() && tab === 'fol' && o === 'quer' && TF; setH(tc, `<div class="lfc-seg n${modes().length}" role="tablist" aria-label="Bereich">${modes().map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === tab}">${lfcIc(k, 20)}<span>${l}</span></button>`).join('')}</div>${sz ? `<div class="lfc-szt" role="group" aria-label="Szenen">${BED.szOben()}</div>` : ''}`);
    const gr = o === 'quer' || o === 'hoch', imp = tab === 'fol' && o === 'quer' && !REF && impOf(PR.i);
    setH(tr, (gr && (tab === 'fol' || deck()) && PR.tm && TF && (TF.un || oh() && T.undo.sl.length) ? topB('data-l="rueck"', 'undo', 'Zurück', { cls: 'lfc-rk', t: 'Letzte Änderung an den Werkzeugen zurücknehmen' }) : '') + (o === 'quer' && tab === 'fol' && PR.tm && !oh() && !wd() ? topB('data-l="bed"', 'tools', 'Werkzeuge', { on: BED.auf(), cls: 'lfc-tmb', t: 'Leiste mit Timer, Arbeitsform und den anderen Werkzeugen ein- oder ausblenden' }) : '') + (imp ? topB('data-l="imp"', 'imp', 'Impuls', { cls: 'gelb' }) : '')
      + (VO ? gr && tab === 'fol' ? topB('data-l="pur"', 'fs', 'Nur das Bild', { cls: 'lfc-blk', t: 'Alle Leisten ausblenden, die Klasse sieht nur noch das Bild' }) : '' : gr && !deck() ? topB('data-nav="black"', 'black', PR.bl ? 'Wieder an' : 'Schwarz', { on: PR.bl ? 1 : 0, cls: 'lfc-blk', t: PR.bl ? 'Beamer wieder einschalten' : 'Beamer schwarz schalten' }) : '')
      + (o === 'quer' && tab === 'fol' && !oh() && !wd() ? topB('data-l="ref"', 'note', 'Notizen', { on: REF, t: 'Notizen und nächste Folie, nur auf diesem Gerät' }) : '') + (gr && tab === 'tafel' ? topB('data-l="pats"', 'pat', 'Papier', { t: 'Papier und Vorlagen' }) : '')
      + `<button type="button" class="lfc-b nur" data-l="menu" aria-label="Mehr" title="Mehr">${lfcIc('more', 22)}</button>`);
  };
  // ---------- Fußleiste: Zurück links, Werkzeuge in der Mitte, Weiter rechts ----------
  const TNAME = { nav: 'Zeigen', laser: 'Zeigen', pen: 'Stift', hl: 'Marker', er: 'Radierer' };
  const TTIP = { nav: 'Wischen blättert, Finger halten zeigt als Laserpunkt', laser: 'Laserpunkt am Beamer', pen: 'Schreiben', hl: 'Markieren', er: 'Striche wegwischen' };
  const kn = (attr, ic, label, o = {}) => `<button type="button" class="lfc-t${o.on ? ' on' : ''}${o.cls ? ' ' + o.cls : ''}" ${attr}${o.on != null ? ` aria-pressed="${!!o.on}"` : ''}${o.t ? ` title="${o.t}"` : ''}>${lfcIc(ic, 26)}<span>${label}</span>${o.c ? `<i class="lfc-tf" style="--cc:${o.c}"></i>` : ''}</button>`;
  const wz = t => kn(`data-tool="${t}"`, t === 'nav' ? 'hand' : t, TNAME[t], { on: T.tool === t, t: TTIP[t], c: t === 'pen' || t === 'hl' ? T.col[t] : '' });
  const undoB = () => kn('data-l="undo"', 'undo', 'Rückgängig', { cls: 'leise' });
  const farben = () => `<div class="lfc-farb" role="group" aria-label="Farbe und Strichstärke"><div class="lfc-cols">${INK_COLS.map((c, i) => `<button type="button" class="lfc-col" data-col="${c}" style="--cc:${c}" aria-pressed="${(T.col[T.tool] || T.col.pen) === c}" aria-label="${['Schwarz', 'Rot', 'Blau', 'Grün', 'Gelb', 'Weiß'][i] || 'Farbe'}"></button>`).join('')}</div><div class="lfc-ws">${Object.entries(INK_W).map(([k, w]) => `<button type="button" data-w="${k}" aria-pressed="${T.w === k}" aria-label="${({ s: 'Dünn', m: 'Mittel', l: 'Dick' })[k] || 'Stärke'}"><i style="width:${w + 5}px;height:${w + 5}px"></i></button>`).join('')}</div></div>`;
  const amEnde = () => PR.i >= PR.n - 1 && (PR.cur || 0) >= (PR.max || 0);
  const ohneF = () => !!PR && !!PR.of && !PR.bl && !PR.board;
  const danach = () => (oh() ? '' : ohneF() ? esc(PR.lab || '') : PR.bl ? 'Beamer wieder an' : PR.board ? (wd() ? 'Wand wieder zeigen' : 'Folie wieder zeigen') : wd() ? esc(((TF && TF.tw || []).find(w => w.z) || { n: [PR.nx || 'letzte Wand'] }).n[0]) : (PR.cur || 0) < (PR.max || 0) ? `Schritt ${(PR.cur || 0) + 1} von ${PR.max}` : amEnde() ? 'Letzte Folie' : esc(PR.nx || ''));
  const zurB = () => `<button type="button" class="lfc-g zur" aria-label="Zurück" data-nav="prev"${!wd() && PR.i <= 0 && !PR.cur && !PR.bl && !PR.board && !PR.of ? ' disabled' : ''}>${lfcIc('prev', 26)}<span class="lfc-gt"><b>Zurück</b></span></button>`;
  const weiB = () => `<button type="button" class="lfc-g pri wei" data-nav="next"${amEnde() && !(wd() && TF && (TF.tw || []).some(w => w.z)) && !PR.bl && !PR.board && !PR.of ? ' disabled' : ''}><span class="lfc-gt"><b>${oh() ? 'Tafel zu' : ohneF() ? 'Folie zeigen' : 'Weiter'}</b><small>${danach()}</small></span>${lfcIc('next', 30)}</button>`;
  const beamB = () => { if (VO) return ''; const on = boardOn(tab); return `<button type="button" class="lfc-g lfc-fx${on ? ' an' : ' pri'}" data-l="beam" aria-pressed="${on}" title="${on ? 'Vom Beamer nehmen: Dort steht dann wieder die Folie' : 'Diese Tafel am Beamer zeigen'}">${lfcIc('tv', 24)}<span class="lfc-gt"><b>${on ? 'Am Beamer: an' : 'Am Beamer zeigen'}</b></span></button>`; };
  const folB = () => `<button type="button" class="lfc-g zurf" data-l="zurfolie">${lfcIc('fol', 24)}<span class="lfc-gt"><b>${wd() ? 'Zur Wand' : oh() ? 'Zu den Werkzeugen' : 'Zur Folie'}</b></span></button>`;
  const renderBot = () => {
    const o = ORT(); if (!an() || tab === 'cam' || deck()) { setH(bot, ''); return; }
    if (oh() && tab === 'fol' && VO && PR && !PR.board) { BED.zeichne(); setH(bot, o === 'flach' || o === 'handy' ? `<div class="lfc-r gr oh">${o === 'flach' ? `<button type="button" class="lfc-g" data-l="szs">${szIc('stern', 24)}<span class="lfc-gt"><b>Szenen</b></span></button><button type="button" class="lfc-g" data-l="tmm">${lfcIc('tools', 24)}<span class="lfc-gt"><b>Werkzeuge</b></span></button>` : TF && (TF.un || T.undo.sl.length) ? `<button type="button" class="lfc-g" data-l="rueck">${lfcIc('undo', 24)}<span class="lfc-gt"><b>Zurück</b></span></button>` : ''}<button type="button" class="lfc-g" data-l="pur">${lfcIc('fs', 24)}<span class="lfc-gt"><b>Nur das Bild</b></span></button></div>` : ''); return; }
    if (oh() && tab === 'fol') { BED.zeichne(); setH(bot, PR.board || PR.bl || o === 'handy' || o === 'flach' ? `<div class="lfc-r gr oh">${PR.board ? weiB() : `${o === 'flach' ? `<button type="button" class="lfc-g" data-l="szs">${szIc('stern', 24)}<span class="lfc-gt"><b>Szenen</b></span></button><button type="button" class="lfc-g" data-l="tmm">${lfcIc('tools', 24)}<span class="lfc-gt"><b>Werkzeuge</b></span></button>` : TF && (TF.un || T.undo.sl.length) ? `<button type="button" class="lfc-g" data-l="rueck">${lfcIc('undo', 24)}<span class="lfc-gt"><b>Zurück</b></span></button>` : ''}` + `<button type="button" class="lfc-g" data-nav="black">${lfcIc('black', 24)}<span class="lfc-gt"><b>${PR.bl ? 'Beamer wieder an' : 'Schwarz'}</b></span></button>`}</div>` : ''); return; }
    const kl = o === 'handy' || o === 'flach', reihe = (h, c = '') => `<div class="lfc-r${c}">${h}</div>`; let h = '';
    if (tab === 'fol') {
      const mal = zeichnet(), pop = o === 'quer' || o === 'flach';
      if (kl) h = (mal && (MAL || !pop) ? `<div class="lfc-mal${pop ? ' pop' : ''}">${reihe(wz('pen') + wz('hl') + wz('er') + undoB(), ' wz')}${T.tool === 'er' ? '' : farben()}</div>` : '')
        + reihe(wz('nav') + kn('data-l="malen"', 'pen', 'Schreiben', { on: mal, c: mal ? '' : T.col.pen }) + (wd() ? '' : kn('data-l="over"', 'grid', 'Alle Folien')) + kn('data-nav="black"', 'black', PR.bl ? 'Wieder an' : 'Schwarz', { on: PR.bl ? 1 : 0, cls: 'lfc-blk' }), ' wz') + reihe(zurB() + weiB(), ' gr');
      else h = (mal && T.tool !== 'er' && (MAL || !pop) ? `<div class="lfc-mal${pop ? ' pop' : ''}">${farben()}</div>` : '')
        + reihe(zurB() + (wd() ? '' : kn('data-l="over"', 'grid', `${PR.i + 1} von ${PR.n}`, { t: 'Alle Folien zeigen' })) + `<div class="lfc-mi">${wz('nav') + wz('pen') + wz('hl') + wz('er') + undoB()}</div>` + weiB(), ' ein');
    } else {
      const w = wz('pen') + wz('hl') + wz('er') + wz('laser') + undoB();
      if (kl) h = farben() + reihe(w, ' wz') + reihe(beamB() + folB(), ' gr');
      else h = (o === 'hoch' ? `<div class="lfc-mal">${farben()}</div>` : '') + reihe(beamB() + `<div class="lfc-mi">${w}${o === 'quer' ? `<i class="lfc-sp"></i>${farben()}` : ''}<i class="lfc-sp pl"></i>${kn('data-l="more"', 'plus', 'Mehr Platz', { cls: 'leise pl', t: 'Tafel nach unten verlängern' })}</div>` + folB(), ' ein');
    }
    setH(bot, h);
  };
  const leisten = () => { renderTop(); renderBot(); if (an()) zmChip(); };
  const ytBtns = () => (!PR.yt ? '' : PR.yt === 'on'
    ? `<div class="lfc-yt on"><span>${lfcIc('fol', 18)} Video läuft am Beamer</span><div><button type="button" class="lfc-pill" data-nav="ytpause">Pause</button><button type="button" class="lfc-pill" data-nav="ytplay">Weiter</button><button type="button" class="lfc-pill${PR.ytbig ? ' on' : ''}" data-nav="ytbig">${PR.ytbig ? 'Vollbild aus' : 'Vollbild'}</button>${PR.ythas ? `<button type="button" class="lfc-pill${PR.ytauf ? ' on' : ''}" data-nav="ytauf" aria-pressed="${!!PR.ytauf}">${PR.ytauf ? 'Auftrag aus' : 'Auftrag'}</button>` : ''}<button type="button" class="lfc-pill" data-nav="ytstop">Schließen</button></div></div>`
    : `<div class="lfc-yt"><button type="button" class="lfc-ytgo" data-nav="ytplay"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg><span>Video abspielen</span></button></div>`);
  // ---------- Folien aus der gespeicherten Stunde ----------
  const SL = { id: '', up: 0, S: null, sh: null, busy: false, retry: 0 };
  const withSh = fn => { const keep = state.sheet; try { state.sheet = SL.sh; return fn(); } finally { state.sheet = keep; } };
  const slLoad = async () => {
    if (!PR || PR.oh || SL.busy || (SL.id === PR.sheet && SL.up >= (PR.up || 0))) return;
    // Erst die Klassen des Kontos abwarten: Davon hängen Handlungsverben, Schrift und Anrede ab
    if (!state.klReady && (SL.w = (SL.w || 0) + 1) < 40) { clearTimeout(SL.wt); SL.wt = setTimeout(slLoad, 150); return; } SL.busy = true;
    try { const r = await store.sb.from('ab_arbeitsblaetter').select('data').eq('id', PR.sheet).maybeSingle(); const d = r.data && r.data.data;
      if (d) { SL.sh = normalizeSheet(d); SL.WK = PR.wd ? withSh(() => waKarten()) : null; SL.S = withSh(() => (PR.wd ? waFolien(SL.WK) : presSlides(true))); SL.rev = (SL.rev || 0) + 1; SL.id = PR.sheet;
        if ((+d.updatedAt || 0) < (PR.up || 0) && SL.retry++ < 4) { SL.up = +d.updatedAt || 0; setTimeout(slLoad, 2500); } else { SL.retry = 0; SL.up = PR.up || 0; } } else { SL.id = PR.sheet; SL.up = PR.up || 0; SL.S = null; } }
    catch (err) { console.error(err); SL.id = PR.sheet; SL.up = PR.up || 0; }
    SL.busy = false; if ((tab === 'fol' || deck()) && an()) { renderMain(); leisten(); }
  };
  // Kommen die Klassen des Kontos erst nach der Folie an: Folie neu aufbauen
  const klNeu = () => { if (!an()) renderMain(); if (!SL.sh) return; try { SL.WK = PR && PR.wd ? withSh(() => waKarten()) : null; SL.S = withSh(() => (SL.WK ? waFolien(SL.WK) : presSlides(true))); SL.rev++; } catch {} if ((tab === 'fol' || deck()) && an() && !T.live) renderMain(); }; window.addEventListener('lw-klassen', klNeu); offs.push(() => window.removeEventListener('lw-klassen', klNeu));
  let TF = null, TFhold = 0; const tfKl = () => ((TF.tw || []).some(w => w.k === 'timer') ? ' pr-wt' : '') + ((TF.tw || []).some(w => w.k === 'symbol') ? ' pr-ws' : '');
  const slOk = () => oh() || wd() || !!(PR && SL.S && SL.id === PR.sheet && SL.S.length === PR.n);
  const slPaint = (host, i, w, steps) => withSh(() => {
    const x = SL.S[i]; if (!x) { host.innerHTML = ''; return; } const bar = SL.S.bar || [];
    host.innerHTML = `<div class="lfc-sw" style="width:${w}px;height:${w * 9 / 16}px;--k:${(w / 1600).toFixed(5)}"><div class="pr-slide pr-k-${x.k}${prMin(x) ? ' has-timer' : ''}${bar.length ? ' has-bar' : ''}"><div class="pr-accent"></div>${presSlideHTML(x, bar)}${presBarHTML(bar, x.bi)}<div class="pr-foot"><span></span><span>${i + 1}</span></div></div></div>`;
    const sl = host.querySelector('.pr-slide'); setAccent(host.firstChild, SL.sh.meta);
    try { prFit(sl, x); tfDraw(sl); phbFit(sl); } catch {}
    if (steps != null) sl.querySelectorAll('[data-st]').forEach(e => e.classList.toggle('tf-hid', +e.dataset.st > steps));
    tbrPaint(host);
  });
  // Ohne Stunde: nur die Werkzeuge auf ihrem Hintergrund
  const slPaintOh = (host, w) => { host.innerHTML = TF ? `<div class="lfc-sw lfc-tm" style="width:${w}px;height:${w * 9 / 16}px"><div class="pr pr-aud pr-tafel pr-ohnef${TF.os ? ' pr-tos' : ''} lfc-prw" style="--tbg:${esc(TF.bg)};transform:scale(${(w / 1600).toFixed(5)})"><div class="pr-stage"><div class="pr-slide"></div><div class="${esc(TF.cls)}">${TF.html}</div></div></div></div>` : '<div class="lfc-fc"><b>Klassenbildschirm</b><span>Wird geladen …</span></div>'; };
  // Wand: Werkzeuge kommen fertig vom Rechner, die Karten setzt das Gerät selbst aus der Stunde
  const slPaintWd = (host, w) => { slPaintOh(host, w); const p = host.querySelector('.lfc-prw'); if (!p) return; p.classList.add('pr-wand'); if (SL.sh) withSh(() => setAccent(p, SL.sh.meta)); karten(host); };
  const karten = host => { if (!TF || !SL.WK) return; withSh(() => host.querySelectorAll('.lfc-prw .tw-karte:not(.zu)').forEach(e => { const w = (TF.tw || []).find(q => q.id === e.dataset.tw), K = w && SL.WK.M.get(w.c.r), v = e.querySelector('.tw-v'); if (!K || !v) return; const b = Math.round(parseFloat(e.style.width)), h = Math.round(parseFloat(e.style.height)), key = [w.c.r, b, h, w.r.p, w.r.s, SL.rev].join('|'); if (v._ka !== key || !v.firstChild) { v._ka = key; waKarteBau(v, K, b, h, w.r.p, w.r.s); v.querySelectorAll('.pr-slide').forEach(s => s.classList.add('lfc-sol')); } v.querySelectorAll('[data-tc]').forEach(c => c.classList.toggle('on', (w.r.tb || []).includes(c.dataset.tc))); })); };
  const slPaintTm = (host, i, w, steps) => withSh(() => {
    const x = SL.S[i]; if (!x) { host.innerHTML = ''; return; } const bar = SL.S.bar || [];
    host.innerHTML = `<div class="lfc-sw lfc-tm" style="width:${w}px;height:${w * 9 / 16}px"><div class="pr pr-aud pr-tafel${TF.os ? ' pr-tos' : ''}${TF.fo === false ? ' pr-ohnef' : ''}${tfKl()} lfc-prw" style="--tbg:${esc(TF.bg)};transform:scale(${(w / 1600).toFixed(5)})"><div class="pr-stage"><div class="pr-slide pr-k-${x.k}${prMin(x) ? ' has-timer' : ''}${bar.length ? ' has-bar' : ''}" style="transform:translate(calc(-50% + ${TF.ox}px),calc(-50% + ${TF.oy}px)) scale(${TF.sk})"><div class="pr-accent"></div>${presSlideHTML(x, bar)}${presBarHTML(bar, x.bi)}<div class="pr-foot"><span></span><span>${i + 1}</span></div></div><div class="${esc(TF.cls)}">${TF.html}</div></div></div></div>`;
    const sl = host.querySelector('.pr-slide'); setAccent(host.querySelector('.lfc-prw'), SL.sh.meta);
    try { prFit(sl, x); tfDraw(sl); phbFit(sl); } catch {}
    if (steps != null) sl.querySelectorAll('[data-st]').forEach(e => e.classList.toggle('tf-hid', +e.dataset.st > steps));
    tbrPaint(host);
  });
  // Tabellen mit Erwartungen: hier alle Lösungen sichtbar, aufgedeckte farbig (Zustand kommt vom Rechner)
  const tbrPaint = r => { if (!r) return; r.querySelectorAll('.pr-slide').forEach(s => s.classList.add('lfc-sol'));
    const o = (PR && PR.tbr) || {}; r.querySelectorAll('[data-tbid]').forEach(t => { const L = o[t.dataset.tbid] || []; t.querySelectorAll('[data-tc]').forEach(c => c.classList.toggle('on', L.includes(c.dataset.tc))); }); };
  // Die Folie liegt unter der Zeichenfläche und nimmt keine Zeiger an: Zelle über ihre Lage finden
  const tbrHit = (x, y) => [...main.querySelectorAll('.lfc-sl [data-tbid] [data-tc]')].find(c => { const r = c.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }) || null;
  const tflUpd = () => { const p = main.querySelector('.lfc-prw'), t = p && p.querySelector('.pr-stage > .tfl'); if (!t || !TF) return false; const q = document.createElement('div'); q.className = TF.cls; q.innerHTML = TF.html; tflAbgleich(t, q); p.style.setProperty('--tbg', TF.bg); p.classList.toggle('pr-ohnef', TF.fo === false); ['pr-wt', 'pr-ws'].forEach(c => p.classList.toggle(c, tfKl().includes(c)));
    if (wd()) karten(main); p.querySelector('.pr-slide').style.transform = `translate(calc(-50% + ${TF.ox}px),calc(-50% + ${TF.oy}px)) scale(${TF.sk})`; return true; };
  // Notizen der aktuellen Folie für die Referentenansicht (nur auf diesem Gerät)
  const impOf = i => (SL.S && SL.S[i] && SL.sh ? slImp(SL.sh, SL.S[i]) : '');
  // Popup über der Folie; bleibt beim Weiterschalten offen und zeigt den Impuls der nächsten Folie
  let IMPO = false;
  const impShow = () => { if (!PR) return; const t = impOf(PR.i); const o = main.querySelector('.lfc-imp'); if (o) o.remove(); IMPO = true;
    main.insertAdjacentHTML('beforeend', `<div class="lfc-imp" role="dialog" aria-label="Impuls"><div class="lfc-imp-card"><div class="lfc-imp-h"><small>Impuls · Folie ${PR.i + 1} von ${PR.n || '?'}</small><button type="button" data-l="impx" aria-label="Impuls schließen">✕</button></div><div class="lfc-imp-t">${t ? parasHTML(t) : '<p class="lfc-imp-0">Zu dieser Folie gibt es keinen Impuls.</p>'}</div>
      <div class="lfc-imp-nav"><button type="button" data-nav="prev" ${PR.i <= 0 && !PR.cur ? 'disabled' : ''}>${lfcIc('prev', 26)}<span>Zurück</span></button><button type="button" class="pri" data-nav="next">${lfcIc('next', 26)}<span>Weiter</span></button></div></div></div>`); };
  const impHide = () => { IMPO = false; const o = main.querySelector('.lfc-imp'); if (o) o.remove(); };
  const notesOf = i => { if (!SL.S || !SL.S[i]) return []; const x = SL.S[i];
    if (x.k === 'tasks') return x.items.flatMap(y => ehLines(y.it).map(t => (x.items.length > 1 && y.no ? y.no + ': ' : '') + t));
    if (x.k === 'step' && x.b) return [tfStr(x.b.note).trim(), ...String(x.b.eh || '').split('\n').map(t => t.trim())].filter(Boolean);
    return []; };
  // ---------- Bühne: Folie bzw. Tafel mit Zeichenfläche ----------
  const slideObj = k => (k === 'pk' ? { k: 'blank', pk: true, pat: 'weiss', id: 'pk', q: B.pk.q, lab: B.pk.lab, either: B.pk.either, h: B.pk.h, sy: B.pk.sy } : { k: 'blank', id: 'bl-tafel', pat: B.tafel.pat, h: B.tafel.h, sy: B.tafel.sy });
  const brd = () => main.querySelector('.lfc-board');
  // Kurztext der nächsten Folie fürs Handy (dort ist kein Platz für ein Bild)
  const kurz = i => { const x = slOk() && SL.S[i]; if (!x) return esc(PR.nx || ''); const t = x.k === 'tasks' ? plainText(tfStr((x.items[0] || { it: {} }).it.text)).trim() : ''; return `<b>${esc(withSh(() => tbStripLab(x)) || '')}</b>${t ? ' ' + esc(t.length > 90 ? t.slice(0, 88).replace(/\s+\S*$/, '') + ' …' : t) : ''}`; };
  const bedS = () => { const o = ORT(); return !(PUR && VO) && (o === 'hoch' || o === 'handy'); };
  const seiteHTML2 = () => {
    if (oh()) return `<aside class="lfc-side">${bedS() ? BED.html() : ''}</aside>`;
    const o = ORT(), notes = notesOf(PR.i), imp = impOf(PR.i), ende = PR.i + 1 >= PR.n;
    return `<aside class="lfc-side">${bedS() ? BED.html() : ''}${PR.yt && o !== 'quer' ? ytBtns() : ''}${imp ? `<button type="button" class="lfc-impb" data-l="imp">${lfcIc('imp', 22)}<span>Impuls ablesen</span></button>` : ''}
      <div class="lfc-nx"><small>Als Nächstes</small>${ende ? '<span>Das ist die letzte Folie.</span>' : o === 'handy' ? `<p>${kurz(PR.i + 1)}</p>` : `<div class="lfc-nxs"></div>`}</div>
      ${notes.length || o !== 'handy' ? `<div class="lfc-notes"><small>Notizen</small>${notes.length ? `<ul>${notes.map(t => `<li>${inlineHTML(t)}</li>`).join('')}</ul>` : '<span>Keine Notizen zu dieser Folie.</span>'}</div>` : ''}</aside>`;
  };
  const renderMain = () => {
    if (!an()) return renderWait();
    if (deck()) { slLoad(); main.style.background = ''; main.innerHTML = DK.html(); const b = main.querySelector('.dk-bild'); DK.zeichne(); slPaintWd(b.firstChild, b.clientWidth); BED.bild(); return; }
    zmNeu(); if (tab === 'cam') { if (!cam || cam.sheet !== PR.sheet) renderCam(); return; }
    if (tab === 'fol') { slLoad(); if (B.sl.i !== PR.i) { B.sl = { ink: [], h: 900, sy: 0, i: PR.i }; T.undo.sl = []; } }
    const o = ORT(), seite = mitSeite();
    main.innerHTML = `<div class="lfc-wrap${seite ? ' ref' : ''}"><div class="lfc-stage"><div class="lfc-board${tab === 'fol' ? ' fol' : ''}"><div class="lfc-sl"></div><canvas class="lfc-cv" width="2400" height="1350"></canvas><i class="lfc-dot" hidden></i><div class="lfc-vs" hidden><i></i></div></div>${tab === 'fol' && PR.yt && (o === 'quer' || o === 'flach') ? `<div class="lfc-ytf">${ytBtns()}</div>` : ''}</div>${seite ? seiteHTML2() : tab !== 'fol' && o === 'handy' ? '<p class="lfc-hin">Quer halten macht die Tafel groß.</p>' : ''}</div>${bedS() ? '' : BED.html()}`;
    main.style.background = PUR && VO && TF && tab === 'fol' ? TF.bg : '';
    BED.neu(); BED.zeichne(); lay(); bindBoard(); drawSl(); zmBild(); BED.bild(); BED.zeichne();
    { const n = main.querySelector('.lfc-nxs'); if (n && slOk() && !oh()) slPaint(n, PR.i + 1, n.clientWidth || 260, 99); }
    if (IMPO && tab === 'fol') impShow();
  };
  // Größe der Bühne: quer so groß wie möglich, hochkant oben über die ganze Breite
  const lay = () => { const b = brd(); if (!b) return; const st = main.querySelector('.lfc-stage'), o = ORT(), hoch = o === 'hoch' || o === 'handy', rd = o === 'handy' || o === 'flach' ? 0 : 8;
    const oben = hoch && !(o === 'hoch' && tab !== 'fol'); st.style.flex = oben ? 'none' : ''; const H = oben ? main.clientHeight * .7 : st.clientHeight - 2 * rd; const W = Math.max(180, Math.min((hoch ? main.clientWidth : st.clientWidth) - 2 * rd, H * 16 / 9));
    b.style.width = W + 'px'; b.style.height = W * 9 / 16 + 'px'; b.style.setProperty('--k', (W / 1600).toFixed(5)); };
  const drawSl = () => { const s = main.querySelector('.lfc-sl'); if (!s) return; const b = brd();
    if (tab === 'fol') { if (!slOk()) { s.innerHTML = `<div class="lfc-fc"><b>${esc(PR.lab || '')}</b><span>${SL.id === PR.sheet && !SL.busy ? 'Die Folie lässt sich hier gerade nicht anzeigen. Blättern und Schreiben funktionieren trotzdem.' : 'Folie wird geladen …'}</span></div>`; return; }
      const W = b ? b.clientWidth : 800; if (wd()) { slPaintWd(s, W); return; } if (oh()) { slPaintOh(s, W); return; } if (PR.tm && TF) slPaintTm(s, PR.i, W, PR.cur || 0); else slPaint(s, PR.i, W, PR.cur || 0); return; }
    const o = slideObj(tab); s.innerHTML = `<div class="pr-slide pr-k-blank">${presSlideHTML(o, [])}</div>`; const vs = main.querySelector('.lfc-vs'); const H = o.h || 900; vs.hidden = H <= 900; if (!vs.hidden) { vs.firstChild.style.height = (900 / H * 100) + '%'; vs.firstChild.style.top = ((o.sy || 0) / H * 100) + '%'; } };
  const KB = () => B[kOf()];
  const thr = (fn, ms) => { let t = 0, last = 0, a = null; const f = (...x) => { a = x; const now = Date.now(); if (now - last >= ms) { last = now; fn(...a); } else if (!t) t = setTimeout(() => { t = 0; last = Date.now(); fn(...a); }, ms - (now - last)); }; f.halt = () => { clearTimeout(t); t = 0; }; return f; };
  // ---------- Bedienfeld für die Werkzeuge neben der Folie ----------
  const BED = lfcBedienfeld({ tf: () => TF, da: () => an() && (tab === 'fol' || deck()) && !!PR.tm, wd: () => wd(), dk: () => { if (deck()) DK.zeichne(); }, ort: () => ORT(), oh: () => oh(), pur: () => PUR && VO, oben: () => leisten(), getan: () => { WEGE.push('w'); if (WEGE.length > 200) WEGE.shift(); }, seite: k => { if (!oh()) return; SKA = k || 'frei'; B.sl.ink = []; T.undo.sl = []; drawInk(); },
    farbe: () => T.col[T.btool === 'hl' ? 'hl' : 'pen'], malen: an => { if (an) { T.tool = T.btool === 'hl' ? 'hl' : 'pen'; T.btool = T.tool; } else T.tool = 'nav'; },
    stift: () => wz('pen') + wz('hl') + wz('er') + '<i class="bed-sp"></i>' + (T.tool === 'er' ? '' : farben()) + '<i class="bed-sp"></i>' + kn('data-l="undo"', 'undo', 'Rückgängig') + kn('data-l="clr"', 'er', 'Alles weg'), main: () => main, send: m => send(m), drossel: thr, neu: () => { if (tab === 'fol' && an()) { renderMain(); renderTop(); } }, namen: () => namListe(), plan: () => { send({ t: 'tfp' }); }, foto: o => fotoWahl(o), fotoP: () => fotP, root: () => root, zu: () => { if (SHEET) sheet(''); }, acc: () => (SL.sh ? withSh(() => pageAcc(state.sheet.meta).c) : '#1F4FA0') });
  // Neuer Stand der Werkzeuge und Wände vom Rechner
  const tflDa = m => { const had = !!TF; TF = m.off ? null : m; tfBild(); BED.neu(); DK.neu(); if (deck() && an()) { if (!main.querySelector('.dk')) renderMain(); else { DK.zeichne(); const b = main.querySelector('.dk-bild'); if (!tflUpd() && b) slPaintWd(b.firstChild, b.clientWidth); BED.bild(); leisten(); } } else if (tab === 'fol' && an()) { if (!!TF !== had) { if (!T.live) renderMain(); } else if (TF && tflUpd()) { BED.bild(); BED.zeichne(); if (!T.live) drawInk(); } else drawSl(); } if (!!TF !== had) leisten(); };
  const DK = lfcTasten({ frist: () => (fbAn() ? 2800 : 1300), nimm: (m, at) => { if (at) m.at = at; tflDa(m); }, tf: () => TF, pr: () => PR || {}, main: () => main, root: () => root, send: m => send(m), karte: r => (SL.WK ? SL.WK.M.get(r) : null), sym: k => BED.sym(k), knoepfe: w => BED.knoepfe(w.id), direkt: w => BED.direkt(w.id), tun: (w, a) => BED.tun(w.id, a, ''), bild: () => { if (wd()) leisten(); }, getan: () => { if (TF) TF.un = 1; WEGE.push('w'); }, notiz: () => { const w = TF && TF.wa && TF.wa[TF.wi]; return w && SL.sh && SL.sh.imp ? tfStr(SL.sh.imp['wand:' + w.id]).trim() : ''; },
    lausche: (auf, zieh, ab) => { main.addEventListener('pointerdown', auf); document.addEventListener('pointermove', zieh, { passive: false }); ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, ab)); const tm = e => { if (DK.zieht() && e.cancelable) e.preventDefault(); }; document.addEventListener('touchmove', tm, { passive: false }); offs.push(() => { document.removeEventListener('pointermove', zieh); ['pointerup', 'pointercancel'].forEach(t => document.removeEventListener(t, ab)); document.removeEventListener('touchmove', tm); }); main.addEventListener('contextmenu', e => { if (e.target.closest('.dkt')) e.preventDefault(); }); } });
  main.addEventListener('input', e => BED.input(e)); const bedT = setInterval(() => { BED.bild(); DK.takt(); }, 250); offs.push(() => clearInterval(bedT));
  // Foto auf den Bildschirm: aufnehmen oder aus der Mediathek, verkleinern, in Stücken hinüber. o = { hg: als Hintergrund, w: Werkzeug, dessen Bild ersetzt wird }
  const BK = twbKanal(m => send(m)); let fotP = '';
  const fotoWahl = o => { if (fbAn()) { toast('Über die Ersatzverbindung gehen hier keine Fotos. Im normalen WLAN klappt es.'); return; } const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.className = 'lfc-foto'; f.hidden = true; root.appendChild(f);
    f.addEventListener('change', async () => { const d = f.files && f.files[0]; f.remove(); if (!d) return; const zeig = t => { fotP = t; BED.zeichne(); }; zeig('0 %');
      try { const id = await twbDatei(d); if (!id) throw new Error('Bild'); if (VO) send({ t: 'tfa', o: 'bild', b: id, ...(o.hg ? { hg: 1 } : {}), ...(o.w ? { id: o.w } : {}) }); else await BK.schick(id, { ...(o.hg ? { hg: 1 } : {}), ...(o.w ? { w: o.w } : {}) }, p => zeig(Math.round(p * 100) + ' %')); if (TF) TF.un = 1; WEGE.push('w'); }
      catch (err) { console.warn(err); toast('Das Foto kam nicht an. Versuch es noch einmal.'); } zeig(''); }); f.click(); };
  // Bilder stehen nicht im Stand, den der Rechner schickt, nur ihre Kennung: hier einsetzen oder nachholen
  const tfBild = () => { if (!TF) return; if (TF.roh == null) { TF.roh = TF.html; TF.bg0 = TF.bg; } TF.html = TF.roh.replace(/<img data-bild="([\w-]+)"/g, (m, id) => { if (TWB.has(id)) return `${m} src="${TWB.get(id).u}"`; if (!fbAn()) BK.hol(id); return m; }); if (TF.bgb) { if (TWB.has(TF.bgb)) TF.bg = `center/cover no-repeat url("${TWB.get(TF.bgb).u}"),#20242C`; else { TF.bg = TF.bg0; if (!fbAn()) BK.hol(TF.bgb); } } };
  // Namensliste: Sie liegt im Browser des Rechners. Hierher kommt sie nur zum Bearbeiten und nur über den Live-Kanal
  let namW = 0; const namListe = () => { if (fbAn()) { toast('Über die Ersatzverbindung bleiben die Namen am Rechner. Trag sie bitte dort ein.'); return; } send({ t: 'tfn' }); clearTimeout(namW); namW = setTimeout(() => toast('Der Rechner antwortet gerade nicht. Versuch es noch einmal.'), 3000); };
  const namZeig = L => { clearTimeout(namW); const da = root.querySelector('.lfc-nam'); if (da) da.remove();
    const d = el(`<div class="lfc-nam" role="dialog" aria-label="Namensliste"><div><b>Namensliste</b><textarea placeholder="Ein Name pro Zeile" aria-label="Namensliste, ein Name pro Zeile" autocapitalize="words" autocomplete="off" spellcheck="false">${esc(L.join('\n'))}</textarea><small>Ein Name pro Zeile, Vornamen genügen. Die Liste bleibt im Browser deines Rechners und wird nicht im Konto gespeichert.</small><span><button type="button" data-nam="x">Abbrechen</button><button type="button" data-nam="ok" class="pri">Speichern</button></span></div></div>`);
    d.addEventListener('click', e => { const b2 = e.target.closest('[data-nam]'); if (!b2) return; if (b2.dataset.nam === 'ok') { const N = d.querySelector('textarea').value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 60); send({ t: 'tfn', L: N }); toast(N.length === 1 ? 'Ein Name gespeichert.' : `${N.length} Namen gespeichert.`); } d.remove(); }); root.appendChild(d); d.querySelector('textarea').focus(); };
  // ---------- Zoomen: Ausschnitt mit zwei Fingern; der Beamer geht mit, außer bei „Nur bei mir“ ----------
  let ZM = zoomOk(), zmK = '', NUR = false, zmT = 0, zmN = 0; try { NUR = localStorage.getItem('abw.lfcnur') === '1'; } catch {}
  const zmWo = () => (tab === 'fol' ? 'fol' + PR.i : tab), zmBeam = () => !!PR && !PR.bl && (tab === 'fol' ? !PR.board : boardOn(tab));
  const sendZm = thr(m => send(m), 50);
  const zmSend = ganz => { if (live()) { const v = ganz || NUR ? zoomOk() : ZM; sendZm({ t: 'bzm', key: kOf(), i: PR.i, z: Math.round(v.z * 1e3) / 1e3, x: Math.round(v.x), y: Math.round(v.y) }); } };
  const zmChip = () => { const st = main.querySelector('.lfc-stage'); if (!st) return; let c = st.querySelector('.lfc-zm'); if (ZM.z <= 1) { if (c) c.remove(); return; }
    if (!c) { c = el('<div class="lfc-zm" role="group" aria-label="Ausschnitt"></div>'); st.appendChild(c); }
    setH(c, `<button type="button" data-l="zmaus">${lfcIc('fsx', 19)}<span>Ganz zeigen</span></button>${zmBeam() ? `<button type="button" data-l="zmnur" aria-pressed="${NUR}" title="${NUR ? 'Der Beamer zeigt alles, nur du siehst den Ausschnitt' : 'Der Beamer zeigt denselben Ausschnitt'}">${lfcIc('tv', 19)}<span>Nur bei mir</span></button>` : ''}`); };
  const zmBild = () => { zmT = 0; const s = main.querySelector('.lfc-sl'); if (s) s.style.transform = ZM.z > 1 ? `scale(${ZM.z.toFixed(4)}) translate(${(-ZM.x / 16).toFixed(3)}%, ${(-ZM.y / 9).toFixed(3)}%)` : ''; zmChip(); drawInk(); };
  const zmSetz = v => { zmN++; ZM = zoomOk(v); if (!zmT) zmT = requestAnimationFrame(zmBild); if (!NUR) zmSend(); };
  // Sanft hinfahren (Doppeltippen, „Ganz zeigen“); der Beamer bekommt gleich das Ziel
  const zmFahr = v => { const a = ZM, z = zoomOk(v), n = ++zmN, t0 = performance.now(), kurz2 = matchMedia('(prefers-reduced-motion: reduce)').matches; ZM = z; if (!NUR) zmSend(); if (kurz2) { zmBild(); return; } ZM = a;
    const geh = t => { if (n !== zmN) return; const f = Math.min(1, Math.max(0, (t - t0) / 220)), g = 1 - (1 - f) ** 3; ZM = f >= 1 ? z : { z: a.z + (z.z - a.z) * g, x: a.x + (z.x - a.x) * g, y: a.y + (z.y - a.y) * g }; zmBild(); if (f < 1) requestAnimationFrame(geh); }; requestAnimationFrame(geh); };
  const zmGanz = () => zmFahr(null);
  // Andere Folie oder anderer Bereich: alles zeigen, und den alten Ausschnitt am Beamer aufheben
  const zmNeu = () => { if (zmK === zmWo()) return; if (ZM.z > 1 && !NUR && live()) sendZm({ t: 'bzm', key: zmK.startsWith('fol') ? 'sl' : zmK, i: +zmK.slice(3) || 0, z: 1, x: 0, y: 0 }); zmK = zmWo(); zmN++; ZM = zoomOk(); };
  // Neben Timer und Ampel ist die Folie kleiner: Stift und Laser gelten für die Folie, nicht für die ganze Fläche (s = Größe, x/y = Ecke)
  const FL = () => (tab === 'fol' && PR && PR.tm && TF && !oh() && !wd() ? { s: TF.sk, x: 800 + TF.ox - 800 * TF.sk, y: 450 + TF.oy - 450 * TF.sk } : { s: 1, x: 0, y: 0 });
  const drawInk = () => { const c = main.querySelector('.lfc-cv'); if (!c) return; const g = c.getContext('2d'), zz = 1.5 * ZM.z, f = FL(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(zz * f.s, 0, 0, zz * f.s, zz * (f.x - ZM.x), zz * (f.y - ZM.y)); g.translate(0, -(KB().sy || 0)); KB().ink.forEach(s => inkDraw(g, s)); if (T.live) inkDraw(g, T.live);
    const d = main.querySelector('.lfc-dot'); if (d) { d.hidden = !T.las; if (T.las) { const b = brd().getBoundingClientRect(); d.style.transform = `translate(${(f.x + T.las[0] * f.s - ZM.x) * ZM.z / 1600 * b.width}px,${(f.y + (T.las[1] - (KB().sy || 0)) * f.s - ZM.y) * ZM.z / 900 * b.height}px)`; } } };
  const sendLive = thr(s => send({ t: 'bop', key: kOf(), op: 'live', s }), 40);
  const sendLas = thr((x, y) => send({ t: 'blas', key: kOf(), x: Math.round(x), y: Math.round(y) }), 25);
  const sendSy = thr(sy => send({ t: 'bsy', key: kOf(), sy: Math.round(sy) }), 50);
  let extT = 0;
  const extend = scroll => { if (tab === 'fol' || Date.now() - extT < 700) return; extT = Date.now(); KB().h = (KB().h || 900) + 900; send({ t: 'bmore', key: kOf() }); if (scroll) { KB().sy = Math.min(KB().h - 900, (KB().sy || 0) + 680); T.panT = Date.now(); setTimeout(() => sendSy(KB().sy), 420); } drawSl(); drawInk(); };
  const ensureBeam = () => { if (tab === 'fol') return; if (!boardOn(tab)) { send({ t: 'board', kind: tab, on: true }); if (PR) PR.board = tab; leisten(); if (ZM.z > 1) { zmChip(); zmSend(); } } };
  // Schritte der gezeigten Folie, wie der Rechner sie zählt
  const stMax = () => Math.max(0, ...[...main.querySelectorAll('.lfc-sl [data-st]')].map(e => +e.dataset.st || 0));
  const lab = i => (SL.S && SL.S[i] ? withSh(() => tbStripLab(SL.S[i])) || '' : '');
  const zuFolie = (i, cur) => { PR = { ...PR, i, cur: cur === 'ende' ? 0 : cur, max: 0, lab: lab(i), nx: lab(i + 1), yt: '' }; if (tab === 'fol') { renderMain(); PR.max = stMax(); if (cur === 'ende' && PR.max) { PR.cur = PR.max; drawSl(); } } };
  const nav = a => {
    if (!live()) return;
    const kann = (a === 'next' || a === 'prev') && tab === 'fol' && slOk() && !wd() && !PR.bl && !PR.board && !PR.of && PR.yt !== 'on' && !T.live;
    if (kann) {
      if (a === 'next' && (PR.cur || 0) < (PR.max || 0)) { PR = { ...PR, cur: (PR.cur || 0) + 1 }; drawSl(); }
      else if (a === 'prev' && PR.cur > 0) { PR = { ...PR, cur: PR.cur - 1 }; drawSl(); }
      else if (a === 'next' && PR.i < PR.n - 1) zuFolie(PR.i + 1, 0);
      else if (a === 'prev' && PR.i > 0) zuFolie(PR.i - 1, 'ende');
      else return;
      OPT = { i: PR.i, cur: PR.cur || 0, t: Date.now() }; leisten();
    } else if (PR.bl && (a === 'black' || a === 'next' || a === 'prev' || a === 'slide')) { PR = { ...PR, bl: '', ...(a === 'slide' ? { board: '' } : {}) }; leisten(); }
    else if (a === 'black') { PR = { ...PR, bl: 's' }; leisten(); }
    else if (ohneF() && (a === 'next' || a === 'prev' || a === 'slide')) { PR = { ...PR, of: 0 }; leisten(); }
    else if (PR.board && (a === 'next' || a === 'prev' || a === 'slide')) { PR = { ...PR, board: '' }; leisten(); }
    else if (deck()) DK.geh(a);
    send({ t: 'nav', a });
  };
  const gehZu = i => { if (!live()) return; if (slOk() && !wd() && tab === 'fol' && i !== PR.i) { PR = { ...PR, board: '' }; zuFolie(i, 0); OPT = { i, cur: 0, t: Date.now() }; leisten(); } send({ t: 'nav', a: 'goto', i }); };
  // Zur Folie heißt: hier und am Beamer
  const zurFolie = () => { MAL = false; T.tool = 'nav'; tab = 'fol'; if (PR.board) { PR = { ...PR, board: '', bl: '' }; send({ t: 'nav', a: 'slide' }); } render(); };
  const bindBoard = () => {
    // Pencil schreibt, der Finger blättert (Folie) oder verschiebt mit zwei Fingern (Tafel). Ohne Pencil: Werkzeug „Blättern“ oder Zeichnen mit dem Finger.
    const b = brd(); const TP = new Map(); let pan = null, er = null, drawId = null, penDown = false, penUpT = 0, lastTouch = null, sw = null;
    const pt = e => { const r = b.getBoundingClientRect(); return [ZM.x + (e.clientX - r.left) / r.width * 1600 / ZM.z, ZM.y + (e.clientY - r.top) / r.height * 900 / ZM.z + (KB().sy || 0)]; };
    const auf = e => { const [x, y] = pt(e), f = FL(); return [(x - f.x) / f.s, (y - f.y) / f.s]; };
    const r1 = v => Math.round(v * 10) / 10;
    // Zwei Finger: auseinanderziehen vergrößert, gemeinsam bewegen verschiebt. Der Punkt unter den Fingern bleibt unter den Fingern
    const mitte = () => { const L = [...TP.values()], n = L.length || 1, x = L.reduce((a, p) => a + p.x, 0) / n, y = L.reduce((a, p) => a + p.y, 0) / n; return { clientX: x, clientY: y, d: L.length > 1 ? L.reduce((a, p) => a + Math.hypot(p.x - x, p.y - y), 0) / n : 0 }; };
    const panStart = () => { const m = mitte(), [px, py] = pt(m); pan = { px, py, d: m.d, z: ZM.z, an: ZM.z > 1 }; };
    // Stelle px/py unter den Zeiger m legen, Vergrößerung z; auf der Tafel rollt der Rest nach oben oder unten weiter
    const hin = (m, z, px, py) => { const r = b.getBoundingClientRect(), x = px - (m.clientX - r.left) / r.width * 1600 / z, Y = py - (m.clientY - r.top) / r.height * 900 / z, K = KB();
      if (tab === 'fol') { zmSetz({ z, x, y: Y }); return; }
      if (Y > (K.h || 900) - 810 / z) extend(false); const H = K.h || 900, hy = 900 - 900 / z, yy = Math.max(0, Math.min(H - 900 / z, Y)), alt = K.sy || 0; let sy = alt, y = yy - sy; if (y < 0) { sy = yy; y = 0; } else if (y > hy) { sy = yy - hy; y = hy; } sy = Math.max(0, Math.min(H - 900, sy));
      if (z > 1 || ZM.z > 1) zmSetz({ z, x, y }); if (sy !== alt) { K.sy = sy; T.panT = Date.now(); drawSl(); drawInk(); sendSy(sy); } };
    const panGeh = () => { const m = mitte(); if (!pan.an && pan.d && m.d && Math.abs(Math.log(m.d / pan.d)) > .1) { panStart(); pan.an = true; } if (!pan.an && tab === 'fol') return;
      const z = pan.an && pan.d && m.d ? Math.max(1, Math.min(ZOOM_MAX, pan.z * m.d / pan.d)) : ZM.z; hin(m, z < 1.02 ? 1 : z, pan.px, pan.py); };
    const panEnde = () => { pan = null; if (ZM.z > 1 && ZM.z < 1.12) zmGanz(); };
    let tipp = null; const doppelt = e => { const j = Date.now(), d = !!tipp && j - tipp.t < 340 && Math.hypot(e.clientX - tipp.x, e.clientY - tipp.y) < 44; tipp = d ? null : { x: e.clientX, y: e.clientY, t: j }; return d; };
    b.addEventListener('wheel', e => { if (!e.ctrlKey && ZM.z <= 1) return; e.preventDefault(); const [px, py] = pt(e); // Trackpad oder Strg + Mausrad
      if (e.ctrlKey) hin(e, Math.max(1, Math.min(ZOOM_MAX, ZM.z * Math.exp(-e.deltaY * .01))), px, py); else { const r = b.getBoundingClientRect(); hin(e, ZM.z, px + e.deltaX / r.width * 1600 / ZM.z, py + e.deltaY / r.height * 900 / ZM.z); } }, { passive: false });
    const cancelLive = () => { if (T.live) { T.live = null; sendLive(null); } T.las = null; er = null; drawId = null; drawInk(); };
    const dropPalm = () => { if (!lastTouch || Date.now() - lastTouch.t > 700) return; const k = lastTouch.k; lastTouch = null;
      const L = KB().ink, n = L.length; KB().ink = L.filter(x => x.k !== k); if (KB().ink.length !== n) { send({ t: 'bop', key: kOf(), op: 'rm', ks: [k] }); const U = T.undo[kOf()]; const i = U.findIndex(h => h.t === 'add' && h.k === k); if (i >= 0) U.splice(i, 1); drawInk(); } };
    const tool = e => (e.pointerType === 'pen' && (e.buttons & 32 || e.button === 5) ? 'er' : e.pointerType === 'pen' && T.tool === 'nav' ? (oh() ? (T.btool === 'hl' ? 'hl' : 'pen') : tab === 'fol' ? 'laser' : T.btool) : T.tool); // Radiererende bzw. Radiertaste des Stifts (z. B. OnePlus Stylo, Surface Pen)
    const startDraw = e => {
      if (ohneF() && tab === 'fol') { toast('Geschrieben wird auf der Folie. Tippe zuerst auf „Folie zeigen“.'); return; }
      const tl0 = tool(e); drawId = e.pointerId; T.liveType = e.pointerType; T.cur = tl0; const [x, y] = auf(e);
      if (tl0 === 'laser') { T.las = [x, y]; sendLas(x, y); drawInk(); return; }
      if (tl0 === 'er') { er = []; eraseAt(x, y, er); return; }
      const pr = e.pointerType === 'pen' && e.pressure > 0 && tl0 === 'pen';
      T.live = { k: lfcKey(), t: tl0, c: T.col[tl0] || T.col.pen, w: INK_W[T.w], p: pr ? [r1(x), r1(y), Math.round(e.pressure * 100)] : [r1(x), r1(y)], ...(pr ? { pr: 1 } : {}) };
      ensureBeam(); drawInk();
    };
    // Finger auf der Folie: Wischen oder Tippen an den Rand blättert
    const swWeg = () => { if (sw) clearTimeout(sw.h); sw = null; };
    const swipeEnd = e => { if (!sw) return; clearTimeout(sw.h); const dx = e.clientX - sw.x, dy = e.clientY - sw.y, r = b.getBoundingClientRect(); const s0 = sw; sw = null;
      if (ZM.z <= 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.3) { nav(dx < 0 ? 'next' : 'prev'); return; }
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && Date.now() - s0.t < 450) {
        // Neben ein angetipptes Werkzeug getippt: nur dessen Knöpfe schließen
        if (BED.wahl() && BED.art() !== 'feld') { BED.waehle(''); return; }
        { const c = tbrHit(e.clientX, e.clientY); if (c) { const on = !c.classList.contains('on'); c.classList.toggle('on', on); c.classList.add('tm-tap'); setTimeout(() => c.classList.remove('tm-tap'), 260);
          if (PR) { PR.tbr = PR.tbr || {}; const bid = c.closest('[data-tbid]').dataset.tbid, L = PR.tbr[bid] = (PR.tbr[bid] || []).filter(k => k !== c.dataset.tc); if (on) L.push(c.dataset.tc); }
          send({ t: 'tbr', bid: c.closest('[data-tbid]').dataset.tbid, c: c.dataset.tc, on: on ? 1 : 0 }); return; } }
        // Doppeltippen vergrößert in der Mitte bzw. zeigt wieder alles; vergrößert blättert Tippen nicht
        const zwei = doppelt(e); if (ZM.z > 1) { if (zwei) zmGanz(); return; } if (wd()) { if (zwei) { const [px, py] = pt(e); zmFahr({ z: 2, x: px / 2, y: py / 2 }); } return; }
        const fx = (e.clientX - r.left) / r.width; if (PR && PR.yt === 'ready' && fx > .3 && fx < .7) { nav('ytplay'); return; } if (fx < 1 / 3) nav('prev'); else if (fx > 2 / 3) nav('next'); else if (zwei) { const [px, py] = pt(e); zmFahr({ z: 2, x: px / 2, y: py / 2 }); } } };
    // Tafelansicht bedienen: Finger auf einem Werkzeug oder der Ablaufleiste tippt bzw. verschiebt es am Rechner
    let tmd = null; const sendDreh = thr((id, v) => send({ t: 'tfa', o: 'dreh', id, v }), 90);
    // Unterm Bild liegt beim Ziehen die Ablage zum Entfernen
    const ablage = an => { let a = root.querySelector('.lfc-weg'); if (!an) { if (a) a.remove(); return null; } if (!a) { const r = b.getBoundingClientRect(), fl = ORT() === 'flach', m = main.getBoundingClientRect(), y = Math.min(r.bottom + 6, innerHeight - 92); a = el(`<div class="lfc-weg">${twIc('weg', 30)}<b>${ORT() === 'flach' ? (wd() ? 'Verdecken' : 'Entfernen') : 'Hier loslassen: ' + (wd() ? 'verdecken' : 'entfernen')}</b></div>`); a.style.cssText = fl ? `top:0;bottom:0;${LINKS ? 'left:0' : 'right:0'};width:${Math.max(90, innerWidth - m.width)}px` : `left:0;right:0;top:${y}px;bottom:0`; root.appendChild(a); } return a; };
    const drin = (n, e) => { const r = n.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
    const lose = id => { const w = BED.von(id); return !!w && !w.f && !w.g; };
    const unter = e => (tmd.ab ? [...main.querySelectorAll('.lfc-prw .tw')].find(n => n !== tmd.tw && lose(n.dataset.tw) && drin(n, e)) || null : null);
    const zielM = n => main.querySelectorAll('.lfc-prw .tw').forEach(x => x.classList.toggle('ziel', x === n));
    // Finger auf der Scheibe: Drehen stellt die Zeit, eine ganze Runde sind 60 Minuten. Kurz halten hebt den Timer an, dann lässt er sich ziehen
    const rad = (tw, e) => { const s = tw && tw.classList.contains('tw-timer') && tw.querySelector('.tw-tm svg'); if (!s) return null; const r = s.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, d = Math.hypot(e.clientX - cx, e.clientY - cy), R = Math.min(r.width, r.height) / 2; return d < R * 1.04 && d > R * .22 ? { cx, cy } : null; };
    const radM = (e, alt) => { const a = (Math.atan2(e.clientX - tmd.rad.cx, tmd.rad.cy - e.clientY) * 180 / Math.PI + 360) % 360; let m = Math.round((360 - a) / 6); if (m === 0) m = alt > 30 ? 60 : 1; if (alt > 45 && m < 15) m = 60; else if (alt < 15 && m > 45) m = 1; return m; };
    const heb = () => { if (!tmd || tmd.moved || !tmd.tw) return; tmd.mode = 'mv'; tmd.moved = true; tmd.tw.classList.add('zieht', 'hoch'); ablage(true); };
    const tmWeg = () => { if (!tmd) return; clearTimeout(tmd.halt); if (tmd.tw) { tmd.tw.classList.remove('zieht', 'hoch'); if (tmd.moved && tmd.mode === 'mv') { tmd.tw.style.left = tmd.x + 'px'; tmd.tw.style.top = tmd.y + 'px'; } } zielM(null); ablage(false); };
    const tmHit = e => { if (tab !== 'fol' || !PR || !PR.tm || !TF || e.pointerType === 'pen' || !(T.pen || T.tool === 'nav')) return null; const cv = main.querySelector('.lfc-cv'); if (cv) cv.style.pointerEvents = 'none'; b.classList.add('tmh');
      const el2 = document.elementFromPoint(e.clientX, e.clientY); if (cv) cv.style.pointerEvents = ''; b.classList.remove('tmh'); return el2 && el2.closest && el2.closest('.lfc-prw .tw, .lfc-prw .tfl-it') ? el2 : null; };
    const tmSel = el2 => { const a = el2.closest('[data-tfl-go]'); return a ? `[data-tfl-go="${a.dataset.tflGo}"]` : ''; };
    b.addEventListener('pointerdown', e => {
      // Zweiter Finger, während der erste auf einem Werkzeug liegt: Es wird gezoomt, nicht getippt
      if (tmd && e.pointerType === 'touch') { if (tmd.moved) return;
        // Zwei Finger auf demselben Werkzeug: Aufziehen zeigt es groß, Zusammenziehen wieder klein
        { const h = tmHit(e); if (tmd.tw && h && h.closest('.tw') === tmd.tw) { clearTimeout(tmd.halt); tmd.p = { id: e.pointerId, x: e.clientX, y: e.clientY, ax: tmd.sx, ay: tmd.sy, d: Math.max(30, Math.hypot(e.clientX - tmd.sx, e.clientY - tmd.sy)) }; tmd.moved = true; tmd.mode = 'zwei'; try { b.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); return; } }
        clearTimeout(tmd.halt); TP.set(tmd.id, { x: tmd.sx, y: tmd.sy }); tmd = null; }
      { const h = TP.size ? null : tmHit(e); if (h) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} const tw = h.closest('.tw'); const k = tw ? tw.getBoundingClientRect().width / (parseFloat(tw.style.width) || 1) : 1;
        const tr = tw && tw.getBoundingClientRect(), gr = tw && TF && (TF.tw || []).some(q => q.id === tw.dataset.tw && q.g); // ganzes Werkzeug ziehen, angetippt an der Ecke unten rechts die Größe
        const rd0 = rad(tw, e); const mode = !tw ? '' : rd0 ? 'dreh' : gr ? '' : !wd() && BED.wahl() === tw.dataset.tw && e.clientX > tr.right - 34 && e.clientY > tr.bottom - 34 ? 'rs' : 'mv';
        tmd = { id: e.pointerId, el: h, tw, mode, k, sx: e.clientX, sy: e.clientY, x: tw ? parseFloat(tw.style.left) || 0 : 0, y: tw ? parseFloat(tw.style.top) || 0 : 0, w: tw ? parseFloat(tw.style.width) || 0 : 0, h: tw ? parseFloat(tw.style.height) || 0 : 0, moved: false, rad: rd0, ab: !!tw && lose(tw.dataset.tw) }; if (tw && !gr && mode !== 'rs') tmd.halt = setTimeout(heb, 420); return; } }
      e.preventDefault(); if (!live()) return; if (MAL && (ORT() === 'quer' || ORT() === 'flach')) { MAL = false; renderBot(); }
      if (e.pointerType === 'pen') {
        if (!T.pen) { T.pen = true; if (tab !== 'fol' || T.tool === 'nav') toast(oh() && tab === 'fol' ? 'Stift erkannt: Er schreibt überall, der Finger bedient die Werkzeuge.' : tab === 'fol' ? 'Stift erkannt: Auf der Folie zeigt er als Laserpunkt. Zum Schreiben unten „Stift“ wählen.' : 'Stift erkannt: Der Stift schreibt, der Finger verschiebt.'); }
        penDown = true; TP.clear(); pan = null; swWeg();
        if (drawId !== null && T.liveType === 'touch') cancelLive(); dropPalm();
        try { b.setPointerCapture(e.pointerId); } catch {} startDraw(e); return;
      }
      if (e.pointerType === 'touch' && (penDown || Date.now() - penUpT < 500)) return;
      try { b.setPointerCapture(e.pointerId); } catch {}
      if (e.pointerType === 'touch') TP.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const fingerNav = tab === 'fol' && (T.pen || T.tool === 'nav');
      if (fingerNav) { const z = TP.size <= 1; swWeg(); if (z) { const id = e.pointerId, ex = e.clientX, ey = e.clientY; sw = { x: ex, y: ey, t: Date.now(), h: setTimeout(() => { // Finger halten: Laserpunkt am Beamer
          if (!sw) return; sw = null; if (tbrHit(ex, ey)) return; drawId = id; T.liveType = 'touch'; T.cur = 'laser'; const [x, y] = auf({ clientX: ex, clientY: ey }); T.las = [x, y]; sendLas(x, y); drawInk(); }, 320) }; } else { cancelLive(); panStart(); } return; }
      if (e.pointerType === 'touch') { if (T.pen) { swWeg(); if (TP.size >= 2) panStart(); else if (ZM.z > 1) sw = { x: e.clientX, y: e.clientY, t: Date.now(), h: 0 }; return; } if (TP.size >= 2) { cancelLive(); panStart(); return; } }
      startDraw(e);
    });
    b.addEventListener('pointermove', e => {
      if (sw && Math.hypot(e.clientX - sw.x, e.clientY - sw.y) > 10) { clearTimeout(sw.h); if (ZM.z > 1 && TP.size === 1) { swWeg(); panStart(); } }
      if (tmd && tmd.mode === 'zwei') { const p = tmd.p; if (e.pointerId === p.id) { p.x = e.clientX; p.y = e.clientY; } else if (e.pointerId === tmd.id) { p.ax = e.clientX; p.ay = e.clientY; } else return;
        const q = Math.hypot(p.x - p.ax, p.y - p.ay) / p.d, w = BED.von(tmd.tw.dataset.tw); if (w && !p.los && (q > 1.25 && !w.g || q < .8 && w.g)) { p.los = true; BED.tun(w.id, 'gross', ''); } return; }
      if (tmd && e.pointerId === tmd.id) { const dx = (e.clientX - tmd.sx) / tmd.k, dy = (e.clientY - tmd.sy) / tmd.k; if (Math.hypot(dx, dy) * tmd.k > 9 && !tmd.moved) { tmd.moved = true; clearTimeout(tmd.halt); if (tmd.mode === 'dreh') tmd.m = BED.minuten(tmd.tw.dataset.tw); else if (tmd.mode) { tmd.tw.classList.add('zieht'); if (tmd.mode === 'mv') ablage(true); } }
        if (tmd.mode === 'dreh' && tmd.moved) { const m = radM(e, tmd.m); if (m !== tmd.m || !tmd.gz) { tmd.m = m; tmd.gz = true; const id = tmd.tw.dataset.tw; BED.dreh(id, m); sendDreh(id, m); } return; }
        if (tmd.mode === 'mv' && tmd.moved) { tmd.tw.style.left = (tmd.x + dx) + 'px'; tmd.tw.style.top = (tmd.y + dy) + 'px'; const a = ablage(true), im = drin(a, e); a.classList.toggle('an', im); tmd.tw.classList.toggle('geht', im); zielM(im ? null : unter(e)); }
        else if (tmd.mode === 'rs' && tmd.moved) { tmd.tw.style.width = Math.max(150, tmd.w + dx) + 'px'; tmd.tw.style.height = Math.max(110, tmd.h + dy) + 'px'; } return; }
      if (TP.has(e.pointerId)) { const q = TP.get(e.pointerId); q.x = e.clientX; q.y = e.clientY;
        if (pan) { panGeh(); return; } }
      if (e.pointerId !== drawId) return;
      if (T.cur === 'laser' && T.las) { const [x, y] = auf(e); T.las = [x, y]; sendLas(x, y); drawInk(); return; }
      if (er) { const [x, y] = auf(e); eraseAt(x, y, er); return; }
      const s = T.live; if (!s) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      { const [, yy] = pt(e); if (tab !== 'fol' && yy > (KB().h || 900) - 110) extend(false); }
      (evs.length ? evs : [e]).forEach(ev => { const [x, y] = auf(ev); const st2 = s.pr ? 3 : 2; const lx = s.p[s.p.length - st2], ly = s.p[s.p.length - st2 + 1]; if (Math.hypot(x - lx, y - ly) < 1.5) return; s.p.push(r1(x), r1(y)); if (s.pr) s.p.push(Math.round((ev.pressure || 0.5) * 100)); });
      drawInk(); sendLive(s);
    });
    const up = e => {
      if (tmd && tmd.mode === 'zwei') { if (e.pointerId === tmd.id || e.pointerId === tmd.p.id) tmd = null; return; }
      if (tmd && e.pointerId === tmd.id) { const d = tmd, im = d.moved && d.mode === 'mv' && e.type === 'pointerup' && drin(ablage(true), e), zu = d.moved && d.mode === 'mv' && !im && e.type === 'pointerup' ? unter(e) : null; tmWeg(); tmd = null;
        if (e.type !== 'pointerup') { if (d.mode === 'dreh' && d.moved) BED.dreh(d.tw.dataset.tw, 0); return; }
        if (d.moved && d.mode === 'dreh') { sendDreh.halt(); BED.stell(d.tw.dataset.tw, d.m); return; }
        if (im) { d.tw.classList.add('geht'); BED.tun(d.tw.dataset.tw, wd() ? 'zu' : 'x', ''); return; }
        if (zu) { d.tw.classList.remove('geht'); const p = ['left', 'top', 'width', 'height'], A = p.map(k => d.tw.style[k]), Z = p.map(k => zu.style[k]); p.forEach((k, i) => { d.tw.style[k] = Z[i]; zu.style[k] = A[i]; }); send({ t: 'tfa', o: 'tausch', id: d.tw.dataset.tw, mit: zu.dataset.tw }); if (TF) TF.un = 1; WEGE.push('w'); leisten(); TFhold = Date.now(); return; }
        // Eingeordnete Werkzeuge gleiten auf dem Klassenbildschirm an ihren Platz zurück; neben der Folie bleiben sie dort, wo man sie hinlegt
        if (d.moved && d.mode === 'mv' && (d.ab && oh() || wd())) return; { const c = wd() && !d.moved && d.el.closest('[data-tc]'), t = c && c.closest('[data-tbid]'); if (t) { const on = !c.classList.contains('on'); c.classList.toggle('on', on); send({ t: 'tbr', bid: t.dataset.tbid, c: c.dataset.tc, on: on ? 1 : 0 }); return; } }
        if (d.moved && d.mode === 'mv') { d.tw.style.left = (d.x + (e.clientX - d.sx) / d.k) + 'px'; d.tw.style.top = Math.max(0, d.y + (e.clientY - d.sy) / d.k) + 'px'; }
        if (d.moved && d.mode === 'mv') { send({ t: 'tfd', id: d.tw.dataset.tw, x: Math.round(parseFloat(d.tw.style.left)), y: Math.round(parseFloat(d.tw.style.top)) }); TFhold = Date.now(); return; }
        if (d.moved && d.mode === 'rs') { send({ t: 'tfd', id: d.tw.dataset.tw, w: Math.round(parseFloat(d.tw.style.width)), h: Math.round(parseFloat(d.tw.style.height)) }); TFhold = Date.now(); return; }
        if (d.moved) return; const go = d.el.closest('[data-tfl-go]'); if (go) { go.classList.add('tm-tap'); setTimeout(() => go.classList.remove('tm-tap'), 260); send({ t: 'tfc', sel: tmSel(d.el) }); return; }
        // Ampel und Würfel wirken direkt, alles andere zeigt seine Knöpfe
        if (!d.tw) return; const a = d.el.closest('.tw-v [data-ta="am"], .tw-v [data-ta="roll"], .tw-v [data-ta="pl"]'); const id = d.tw.dataset.tw, k = (BED.von(id) || {}).k; if (a) BED.tun(id, a.dataset.ta, a.dataset.v || ''); else BED.direkt(id); BED.waehle(id); if (k === 'text' || k === 'qr') BED.schreib(); return; }
      if (e.pointerType === 'pen') { penDown = false; penUpT = Date.now(); }
      if (sw && e.type === 'pointerup') swipeEnd(e); else if (e.type === 'pointercancel') swWeg();
      if (TP.has(e.pointerId)) { TP.delete(e.pointerId); if (pan) { if (TP.size && (TP.size > 1 || ZM.z > 1 || tab !== 'fol' && !T.pen)) panStart(); else panEnde(); return; } }
      if (e.pointerId !== drawId) return; drawId = null;
      if (T.las) { T.las = null; drawInk(); }
      if (er) { er = null; if (oh()) leisten(); return; }
      const s = T.live; if (!s) return; T.live = null; sendLive.halt(); KB().ink.push(s); T.undo[kOf()].push({ t: 'add', k: s.k }); send({ t: 'bop', key: kOf(), op: 'add', s }); drawInk(); if (oh()) leisten();
      if (e.pointerType === 'touch') lastTouch = { k: s.k, t: Date.now() };
    };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    // Solange ein Finger oder Stift aufliegt, treten die Zoomknöpfe zurück
    const dran = new Set(); b.addEventListener('pointerdown', e => { dran.add(e.pointerId); b.parentElement.classList.add('tut'); }); ['pointerup', 'pointercancel'].forEach(t => b.addEventListener(t, e => { dran.delete(e.pointerId); if (!dran.size) b.parentElement.classList.remove('tut'); }));
  };
  // Jeder getroffene Strich geht sofort hinaus, nicht erst beim Absetzen: Kommt ein zweiter Finger dazu, blieb er sonst am Beamer stehen
  const eraseAt = (x, y, out) => { const L = KB().ink, weg = []; for (let i = L.length - 1; i >= 0; i--) if (inkHit(L[i], x, y, 14 / ZM.z / FL().s)) { if (!L[i].k) L[i].k = lfcKey(); out.push(L[i]); weg.push(L[i].k); L.splice(i, 1); } if (!weg.length) return; if (!out.gemerkt) { out.gemerkt = true; T.undo[kOf()].push({ t: 'rm', L: out }); } send({ t: 'bop', key: kOf(), op: 'rm', ks: weg }); drawInk(); };
  const undo = () => { const k = kOf(); const h = T.undo[k].pop(); if (!h) return; const L = B[k].ink;
    if (h.t === 'add') { B[k].ink = L.filter(x => x.k !== h.k); send({ t: 'bop', key: k, op: 'rm', ks: [h.k] }); }
    else (h.L || []).forEach(s => { L.push(s); send({ t: 'bop', key: k, op: 'add', s }); });
    drawInk(); };
  // ---------- Übersicht aller Folien (von unten) ----------
  const overview = on => {
    OV = on; ovl.hidden = !on; if (!on) { ovl.innerHTML = ''; return; }
    const S = slOk() ? SL.S : null; const n = PR ? PR.n : 0;
    ovl.innerHTML = `<div class="lfc-ovb"><div class="lfc-ovh"><b>Alle Folien</b><button type="button" class="lfc-x" data-l="overx" aria-label="Schließen">${lfcIc('fsx', 20)}</button></div><div class="lfc-ovg">${Array.from({ length: n }, (_, i) => `<button type="button" class="lfc-ovi${PR && i === PR.i ? ' on' : ''}" data-go="${i}"><div class="lfc-ovt"></div><span>${i + 1}${S && S[i] ? ' · ' + esc(withSh(() => tbStripLab(S[i]))) : ''}</span></button>`).join('')}</div></div>`;
    if (S) ovl.querySelectorAll('.lfc-ovt').forEach((h, i) => slPaint(h, i, h.clientWidth || 220, 99));
    const on0 = ovl.querySelector('.lfc-ovi.on'); if (on0) on0.scrollIntoView({ block: 'center' });
  };
  // ---------- Menü „⋯“ (Blatt von unten) ----------
  // Auswahlliste (z. B. Arbeitsform) als Blatt
  let PICK = null;
  const sheetPick = (opts, cur, cb) => { PICK = cb; SHEET = 'pick'; shEl.hidden = false; shEl.innerHTML = `<div class="lfc-shs" role="menu">${opts.map(([v, l]) => `<button type="button" data-pick="${esc(v)}" role="menuitemradio" aria-checked="${v === cur}"${v === cur ? ' class="strong"' : ''}><span>${esc(l)}</span></button>`).join('')}</div>`; };
  shEl.addEventListener('click', e => { const p = e.target.closest('[data-pick]'); if (!p || !PICK) return; e.stopPropagation(); const cb = PICK; PICK = null; sheet(''); cb(p.dataset.pick); }, true);
  const sheet = kind => {
    SHEET = kind || ''; shEl.hidden = !kind; if (!kind) { shEl.innerHTML = ''; return; }
    const it = (attr, label, cls) => `<button type="button" ${attr}${cls ? ` class="${cls}"` : ''} role="menuitem"><span>${label}</span></button>`;
    let g1 = '';
    if (kind === 'szs') g1 = '<div class="lfc-shh">Szenen</div>' + BED.szBlatt();
    else if (kind === 'tmm' && oh()) g1 = '<div class="lfc-shh">Werkzeuge</div>' + BED.dockBlatt() + (TF && TF.un ? it('data-l="rueck"', 'Letzte Änderung zurücknehmen') : '') + it(`data-tmc='[data-tclear]'`, 'Alle Werkzeuge wegnehmen', 'red');
    else if (kind === 'tmm') g1 = (PR.tm ? `<div class="lfc-shh">Werkzeug dazunehmen</div><div class="lfc-tmg">${twWahl(TF && TF.la).map(k => [k, TW_KINDS[k]]).map(([k, x]) => `<button type="button" ${k === 'bild' ? 'data-l="foto"' : `data-tmc='[data-tadd="${k}"]'`}><i>${x.ic}</i><span>${esc(x.t)}</span></button>`).join('')}</div>
        <div class="lfc-shh">Hintergrund</div><div class="lfc-tmg bg">${Object.entries(TB_BG).map(([k, x]) => `<button type="button" data-tmc='[data-tbg="${k}"]'><i style="background:${esc(x.c)}"></i><span>${esc(x.l)}</span></button>`).join('')}</div>`
        + (wd() ? '' : it(`data-tmc='[data-tdef]'`, 'Standard-Werkzeuge') + it(`data-tmc='[data-tclear]'`, 'Alle Werkzeuge entfernen', 'red')) : '') + (wd() ? '' : it('data-nav="mode"', PR.tm ? 'Nur die Folie zeigen' : 'Folie mit Timer zeigen'));
    else if (kind === 'tpls') g1 = it('data-l="pats"', '‹ Zurück') + Object.entries(INK_TPLS).map(([p, t]) => it(`data-pat="${p}"`, t.l, B.tafel.pat === p ? 'strong' : '')).join('');
    else if (kind === 'pats') g1 = Object.entries(INK_PATS).map(([p, l]) => `<button type="button" data-pat="${p}" role="menuitem"${B.tafel.pat === p ? ' class="ist"' : ''}><span class="lfc-patv pat-${p}"></span><span>${l}</span></button>`).join('') + it('data-l="tpls"', 'Vorlagen …');
    else {
      const kl = ORT() === 'handy' || ORT() === 'flach';
      g1 = (tab === 'fol' && ORT() === 'flach' && impOf(PR.i) ? it('data-l="imp"', 'Impuls ablesen') : '') + (tab === 'fol' && !oh() && !wd() ? it('data-nav="mode"', PR.tm ? 'Am Beamer: nur die Folie' : 'Am Beamer: Folie mit Timer') + (PR.tm ? it('data-l="tmm"', 'Timer, Namen, Würfel …') : '') : '')
        + (VO ? it('data-l="klw"', 'Andere Klasse …') : '') + (PR && PR.pc && !VO ? it('data-l="wahl"', 'Etwas anderes nach vorn holen …') + it('data-l="ende"', oh() ? 'Klassenbildschirm am Rechner schließen' : 'Präsentation am Rechner beenden') : '')
        + (kl && tab !== 'fol' ? it('data-nav="black"', PR.bl ? 'Beamer wieder an' : 'Beamer schwarz schalten') : '')
        + (tab === 'tafel' ? it('data-l="pats"', 'Papier und Vorlagen …') : '') + (tab === 'tafel' || tab === 'pk' ? it('data-l="more"', 'Tafel nach unten verlängern') : '')
        + (tab === 'tafel' || tab === 'pk' ? `<div class="lfc-shw"><span>Strichstärke</span>${Object.entries(INK_W).map(([k, w]) => `<button type="button" data-w="${k}" aria-pressed="${T.w === k}" aria-label="Stärke"><i style="width:${w + 4}px;height:${w + 4}px"></i></button>`).join('')}</div>` : '')
        + (drawTab() ? it('data-l="clr"', tab === 'fol' ? (oh() ? 'Geschriebenes löschen' : 'Alles auf dieser Folie löschen') : (tab === 'pk' ? 'Pro/Contra-Tafel' : 'Tafel') + ' leeren', 'red') : '')
         + (drawTab() ? it('data-l="pur"', 'Leisten ausblenden') : '') + it('data-l="links"', LINKS ? '„Weiter“ wieder rechts' : '„Weiter“ links (für Linkshänder)') + (fsCan() ? it('data-l="fs"', fsEl() ? 'Vollbild beenden' : 'Vollbild') : '');
    }
    shEl.innerHTML = `<div class="lfc-scrim" data-l="nomenu"></div><div class="cam-sheet lfc-shs" role="menu"><div class="cam-sg">${g1}</div><div class="cam-sg">${it('data-l="nomenu"', 'Fertig', 'strong')}</div></div>`;
  };
  const renderCam = () => { main.innerHTML = '<div class="lfc-camh"></div>'; if (cam) cam.destroy(); cam = camInit(PR.sheet, { host: main.querySelector('.lfc-camh') }); cam.sheet = PR.sheet; };
  let ENDE = false;
  // Auswahl „Was soll nach vorn?“: auf dem Wartebildschirm oder, während etwas läuft, als Blatt von unten
  let WAHL = false; const VW = vgWahl({ send: m => send(m), laeuft: () => (an() ? PR : null), neu: () => { if (!an()) { if (page || VW.startet()) { renderWait(); renderTop(); } } else if (WAHL) wahlZeig(true); } });
  const wahlZeig = auf => { WAHL = auf; if (!auf) { ovl.hidden = true; ovl.innerHTML = ''; return; } OV = false; const h = VW.html(), s = ovl.querySelector('.lfc-vgb'), y = s ? s.scrollTop : 0; ovl.hidden = false; ovl.innerHTML = `<div class="lfc-ovb"><div class="lfc-ovh"><span></span><button type="button" class="lfc-x" data-l="wahlx" aria-label="Schließen">${lfcIc('fsx', 20)}</button></div><div class="lfc-vgb">${h || '<div class="vg-start"><i class="vg-dreh"></i><b>Sucht den Rechner …</b></div>'}</div></div>`; ovl.querySelector('.lfc-vgb').scrollTop = y; };
  const renderWait = () => { const w = store.user && store.user.email, v = (page || VW.startet()) && VW.html(); if (v) { const s = main.querySelector('.lfc-vgs'), y = s ? s.scrollTop : 0; main.innerHTML = `<div class="lfc-vgs">${v}</div>`; main.firstChild.scrollTop = y; return; } main.innerHTML = `<div class="cam-empty lfc-wait">${lfcIc('wait', 64)}<b>${ENDE ? 'Die Präsentation ist beendet' : 'Bereit. Jetzt am Rechner starten'}</b><ol><li>Am Rechner die Stunde öffnen</li><li>„Präsentieren“ anklicken</li><li>Hier geht es von selbst los</li></ol>${page ? '<small>Ist LehrWerk am Rechner offen, kannst du auch gleich von hier aus starten. Einen Moment, ich suche danach.</small>' : ''}${w ? `<small>Beide Geräte brauchen dasselbe Konto. Hier angemeldet: ${esc(w)}</small>` : ''}</div>`; };
  const render = () => {
    if (cam && (tab !== 'cam' || !an())) { cam.destroy(); cam = null; }
    if (!modes().some(t => t[0] === tab)) tab = modes()[0][0];
    if (tab !== 'fol' && T.tool === 'nav') T.tool = T.btool;
    if (tab !== 'cam' && tab !== 'fol' && T.tool === 'nav') T.tool = 'pen'; root.dataset.mode = tab; root.classList.toggle('pur', PUR && an() && tab !== 'cam'); { let x = root.querySelector('.lfc-purx'); if (PUR && an() && tab !== 'cam') { if (!x) root.appendChild(el(`<button type="button" class="lfc-purx" data-l="pur" aria-label="Leisten zeigen" title="Leisten zeigen">${lfcIc('fsx', 22)}</button>`)); } else if (x) x.remove(); }
    leisten(); renderMain();
  };
  root.addEventListener('click', e => {
    if (VW.click(e)) return; if (deck() && DK.click(e)) return; if (BED.click(e)) return;
    const t = e.target.closest('[data-tab]'); if (t) { const k = t.dataset.tab; if (k === 'fol' || k === 'deck') { if (tab !== k || PR.board) { zurFolie(); if (tab !== k) { tab = k; render(); } } return; } if (tab !== k) { tab = k; MAL = false; render(); } return; }
    const tmc = e.target.closest('[data-tmc]'); if (tmc) { send({ t: 'tfc', sel: tmc.dataset.tmc }); if (tmc.closest('.lfc-sh')) sheet(''); return; }
    const go = e.target.closest('[data-go]'); if (go) { overview(false); gehZu(+go.dataset.go); return; }
    const tl0 = e.target.closest('[data-tool]'); if (tl0) { const k = tl0.dataset.tool; MAL = k === 'nav' ? false : T.tool === k ? !MAL : true; T.tool = k; if (k !== 'nav') T.btool = k; renderBot(); return; }
    const cl = e.target.closest('[data-col]'); if (cl) { if (T.tool !== 'hl') T.tool = 'pen'; T.btool = T.tool; T.col[T.tool] = cl.dataset.col; renderBot(); return; }
    const w = e.target.closest('[data-w]'); if (w) { T.w = w.dataset.w; shEl.querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-pressed', String(x === w))); renderBot(); return; }
    const pt = e.target.closest('[data-pat]'); if (pt) { sheet(''); B.tafel.pat = pt.dataset.pat; send({ t: 'bpat', pat: pt.dataset.pat }); drawSl(); return; }
    if (e.target.closest('.lfc-back')) { if (SHEET) sheet(''); if (PR && PR.bl) nav('black'); else zurFolie(); return; }
    const nv = e.target.closest('[data-nav]'); if (nv) { if (SHEET) sheet(''); nav(nv.dataset.nav); return; }
    const b = e.target.closest('[data-l]'); if (!b) return; const a = b.dataset.l;
    if (a === 'imp') { if (SHEET) sheet(''); impShow(); return; }
    if (a === 'impx') { impHide(); return; }
    if (a === 'bed') { BED.klapp(); return; }
    if (a === 'dkbild' || a === 'dkstift') { tab = 'fol'; if (a === 'dkstift') { T.tool = T.btool === 'hl' ? 'hl' : 'pen'; T.btool = T.tool; MAL = true; } else T.tool = 'nav'; render(); return; }
    if (a === 'foto') { sheet(''); fotoWahl({}); return; }
    if (a === 'rueck') { if (SHEET) sheet(''); let k = WEGE.pop(); while (k === 'i' && !T.undo.sl.length) k = WEGE.pop(); if (k === 'i' || !k && !(TF && TF.un) && T.undo.sl.length) { ZR = true; undo(); ZR = false; leisten(); } else { DK.vergiss(); send({ t: 'tfa', o: 'rueck' }); } return; }
    if (a === 'wahl') { sheet(''); VW.frag(); wahlZeig(true); return; }
    if (a === 'wahlx') { wahlZeig(false); return; }
    if (a === 'klw') { sheetPick(KLASSEN.map(k => [k.id, k.label]), PR && PR.kl, v => { close(true); setTimeout(() => ksOpen(v), 120); }); return; }
    if (a === 'ende') { sheet(''); if (PR && PR.pc) VW.ende(PR.pc); return; }
    if (a === 'exit') close(true);
    else if (a === 'fs') { sheet(''); const on = !fsEl(); try { localStorage.setItem('abw.camfs', on ? '1' : '0'); } catch {} fsGo(on); }
    else if (a === 'beam') { const on = !boardOn(tab); send({ t: 'board', kind: tab, on }); PR = { ...PR, board: on ? tab : '' }; leisten(); zmChip(); if (on && ZM.z > 1) zmSend(); }
    else if (a === 'zmaus') zmGanz();
    else if (a === 'zmnur') { NUR = !NUR; try { localStorage.setItem('abw.lfcnur', NUR ? '1' : '0'); } catch {} zmChip(); zmSend(); toast(NUR ? 'Der Beamer zeigt wieder alles. Den Ausschnitt siehst nur du.' : 'Der Beamer zeigt jetzt denselben Ausschnitt.'); }
    else if (a === 'zurfolie') zurFolie();
    else if (a === 'malen') { const auf = !zeichnet() || !MAL; if (!zeichnet()) T.tool = T.btool === 'laser' ? 'pen' : T.btool; MAL = auf; renderBot(); if (!zeichnet() || ORT() === 'handy') lay(); }
    else if (a === 'pur') { PUR = !PUR; sheet(''); render(); }
    else if (a === 'links') { LINKS = !LINKS; try { localStorage.setItem('abw.lfclinks', LINKS ? '1' : '0'); } catch {} sheet(''); leisten(); }
    else if (a === 'undo') undo();
    else if (a === 'ref') { REF = !REF; try { localStorage.setItem('abw.lfcref', REF ? '1' : '0'); } catch {} render(); }
    else if (a === 'over') { sheet(''); overview(true); }
    else if (a === 'overx') overview(false);
    else if (a === 'more') { sheet(''); KB().h = (KB().h || 900) + 900; KB().sy = Math.min(KB().h - 900, (KB().sy || 0) + 680); T.panT = Date.now(); send({ t: 'bmore', key: kOf() }); setTimeout(() => sendSy(KB().sy), 420); drawSl(); drawInk(); }
    else if (a === 'menu') sheet('menu');
    else if (a === 'pats') sheet(SHEET === 'pats' ? '' : 'pats');
    else if (a === 'tpls') sheet('tpls');
    else if (a === 'szs') sheet(SHEET === 'szs' ? '' : 'szs');
    else if (a === 'tmm') sheet(SHEET === 'tmm' ? '' : 'tmm');
    else if (a === 'nomenu') sheet('');
    else if (a === 'clr') { sheet(''); const k = kOf(); if (!B[k].ink.length || !(oh() && tab === 'fol') && !confirm(tab === 'fol' ? 'Alles löschen, was auf dieser Folie geschrieben wurde? Das sieht man sofort auch am Beamer.' : 'Alles auf dieser Tafel löschen? Das sieht man sofort auch am Beamer.')) return; T.undo[k].push({ t: 'rm', L: B[k].ink.slice() }); send({ t: 'bop', key: k, op: 'clr', ks: B[k].ink.map(x => x.k).filter(Boolean) }); B[k].ink = []; drawInk(); leisten(); }
  });
  let rsT = 0; const onRs = () => { clearTimeout(rsT); rsT = setTimeout(() => { if (!an()) return; leisten(); if (tab !== 'cam') renderMain(); }, 150); };
  window.addEventListener('resize', onRs); const schrift = () => { if ((tab === 'fol' || deck()) && an() && !T.live) { SL.rev = (SL.rev || 0) + 1; renderMain(); } }; window.addEventListener('lw-schrift', schrift); offs.push(() => window.removeEventListener('lw-schrift', schrift));
  // ---------- Live-Kanal ----------
  const takePres = m => {
    // Läuft im selben Konto noch eine ältere Präsentation (etwa am Rechner zu Hause), gilt die zuletzt gestartete
    if (PR && live() && m.sid !== PR.sid && (m.t0 || 0) <= (PR.t0 || 0)) return;
    // Laptop hat eine neuere Fassung: die Companion-Seite einmal neu laden (nicht mitten im Schreiben)
    if (page && m.v && m.v !== LW_BUILD && !T.live) { let tried = ''; try { tried = sessionStorage.getItem('lfc.reload') || ''; } catch {} if (tried !== m.v) { try { sessionStorage.setItem('lfc.reload', m.v); } catch {} location.reload(); return; } }
    const old = PR || {}; const was = live(); ENDE = false;
    // Hier schon weitergeblättert, der Rechner hinkt noch hinterher: eigenen Stand behalten, bis er bestätigt ist
    if (OPT) { if (m.i === OPT.i && (m.cur || 0) === OPT.cur) OPT = null; else if (m.sid === old.sid && Date.now() - OPT.t < (fbAn() ? 3500 : 1800)) m = { ...m, i: old.i, cur: old.cur, max: old.max, lab: old.lab, nx: old.nx, yt: old.yt }; else OPT = null; }
    PR = m; lastHb = Date.now(); if (cam && old.board === 'foto' && m.board !== 'foto') cam.weg(); if (tab === 'fol' && JSON.stringify(old.tbr || {}) !== JSON.stringify(m.tbr || {})) tbrPaint(main);
    const panning = Date.now() - T.panT < 900;
    if (m.tafel) { B.tafel.h = m.tafel.h || 900; B.tafel.pat = m.tafel.pat || 'kariert'; if (!panning) B.tafel.sy = m.tafel.sy || 0; }
    if (m.pk) { Object.assign(B.pk, { q: m.pk.q || '', lab: m.pk.lab || ['Pro', 'Contra'], either: !!m.pk.either, h: m.pk.h || 900 }); if (!panning) B.pk.sy = m.pk.sy || 0; }
    if (!was || old.sheet !== m.sheet || old.gp !== m.gp) { if (old.sheet !== m.sheet) { B.tafel.ink = []; B.pk.ink = []; B.sl = { ink: [], h: 900, sy: 0, i: -1 }; T.undo = { sl: [], tafel: [], pk: [] }; } if (!was) send({ t: 'hi' }); if (m.wd && tab === 'fol' && (!old.wd || old.sheet !== m.sheet)) tab = 'deck'; render(); if (tab === 'fol') hinweis(); return; }
    leisten(); if (deck()) { if (!main.querySelector('.dk')) renderMain(); else { if (old.up !== m.up) slLoad(); DK.zeichne(); } }
    if (tab === 'fol' && (old.i !== m.i || old.cur !== m.cur || old.up !== m.up || old.tm !== m.tm || old.yt !== m.yt)) { if (!T.live) renderMain(); if (OV) overview(true); }
    if ((tab === 'tafel' || tab === 'pk') && !T.live) { drawSl(); drawInk(); }
    if (tab === 'fol' && (old.ytbig !== m.ytbig || old.ytauf !== m.ytauf) && !T.live) renderMain();
  };
  // Zwei Mal beim Start: was der Finger auf der Folie kann
  const hinweis = () => { if (!matchMedia('(pointer: coarse)').matches) return; if (wd()) { let n = 0; try { n = +localStorage.getItem('abw.lfctip4') || 0; localStorage.setItem('abw.lfctip4', n + 1); } catch {} if (n < 2) toast('Tippen holt ein Teil an die Wand oder nimmt es weg. Halten zeigt mehr.'); return; } const sp = oh() ? 'abw.lfctip3' : 'abw.lfctip2'; let n = 0; try { n = +localStorage.getItem(sp) || 0; localStorage.setItem(sp, n + 1); } catch {} if (n < 2) toast(oh() ? 'Tippen bedient ein Werkzeug, Ziehen tauscht es mit einem anderen, nach unten gezogen verschwindet es.' : 'Auf der Folie: Wischen blättert, zwei Finger vergrößern, Finger halten zeigt als Laserpunkt.'); };
  offs.push(fotoListen(m => {
    if (VW.hoer(m)) return;
    if (m.t === 'pres') { const neu = !PR || PR.sid !== m.sid || lastHb === 0; takePres(m); if (PR && PR.sid === m.sid && neu) { VW.fertig(); if (WAHL) wahlZeig(false); } abgleich(m); }
    else if (m.sid && PR && m.sid !== PR.sid) return;
    else if (m.t === 'presend') { lastHb = 0; OPT = null; ENDE = true; VW.weg(); if (page) VW.frag(); if (!page && !VW.startet()) { close(false); if (!VO) toast('Die Präsentation wurde beendet.'); } else render(); }
    else if (m.t === 'tfn' && Array.isArray(m.L) && m.sid) namZeig(m.L);
    else if (m.t === 'tfb' && m.sid) { if (BK.nimm(m) && TF) { tfBild(); if (tab === 'fol' && an() && !tflUpd()) drawSl(); } }
    else if (m.t === 'tfbq' && m.sid) BK.ok(m);
    else if (m.t === 'tfp' && m.W && m.sid) plDialog(root, 'am-pad', m.W, W => { send({ t: 'tfp', W }); toast('Der Tagesplan ist gespeichert.'); });
    else if (m.t === 'tfl') { if (!m.off) m.at = Date.now(); if (DK.passt(m)) tflDa(m); }
    else if (m.t === 'bok') { if (m.zu === DEV && Array.isArray(m.n)) { const N = new Set(m.n); PEND = PEND.filter(x => !N.has(x.m.n)); } }
    else if (m.t === 'bfull' && m.key === 'sl' && Array.isArray(m.ink)) { if (oh() && m.sk && m.sk !== SKA) { SKA = m.sk; T.undo.sl = []; } if (PR && (m.i == null || m.i === PR.i)) { B.sl = { ink: merge('sl', m.ink), h: 900, sy: 0, i: PR.i }; if (tab === 'fol' && !T.live) drawInk(); } }
    else if (m.t === 'bfull' && B[m.key] && Array.isArray(m.ink)) { B[m.key].ink = merge(m.key, m.ink); if (tab === m.key && !T.live) drawInk(); }
  }));
  let warDa = null; const hbChk = setInterval(() => { const a = an(); if (warDa !== null && warDa !== a) render(); else if (a) leisten(); warDa = a; }, 1000);
  const hello = setInterval(() => { if (!live()) send({ t: 'hi' }); if (page && !an() || WAHL) VW.frag(); }, 3000); if (page) VW.frag();
  const ping = setInterval(() => { if (live()) send({ t: 'ping' }); }, 20000);
  send({ t: 'hi' }); render();
  function close(manual) { if (VO) { const p = document.querySelector('.pr.pr-unten'); if (p && manual) { p.dispatchEvent(new Event('lw-zu')); if (!document.getElementById('lfc-root')) return; } } if (ZM.z > 1 && !NUR && PR) send({ t: 'bzm', key: kOf(), i: PR.i, z: 1, x: 0, y: 0 }); clearInterval(hbChk); clearInterval(nachsenden); clearInterval(hello); clearInterval(ping); clearTimeout(rsT); offs.forEach(f => f()); if (cam) cam.destroy(); wake(); ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.removeEventListener(ev, onFs)); window.removeEventListener('resize', onRs);
    if (page) { location.href = location.pathname; return; }
    root.remove(); document.body.classList.remove('lfc-on'); if (fsEl()) fsGo(false); if (manual && PR) lfcBan.skip = PR.sid; }
  return { close };
}
// Hinweis im normalen LehrWerk: „Präsentation läuft – als Tafel verbinden“
const lfcBan = { el: null, skip: '', last: null, t: 0 };
// Seite „LehrWerk Tafel“ (…/?tafel): ohne Manifest, damit „Zum Home-Bildschirm“ genau diese Adresse speichert
function lfcPage() {
  document.body.classList.add('cam-mode');
  const add = (tag, at) => { const n = document.createElement(tag); Object.entries(at).forEach(([k, v]) => n.setAttribute(k, v)); document.head.appendChild(n); };
  try { const vp = document.querySelector('meta[name="viewport"]'); if (vp) vp.content = 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover'; } catch {}
  add('link', { rel: 'apple-touch-icon', href: 'icons/apple-touch-icon.png' }); add('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }); add('meta', { name: 'mobile-web-app-capable', content: 'yes' });
  add('meta', { name: 'apple-mobile-web-app-title', content: 'LehrWerk Tafel' }); add('meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' }); add('meta', { name: 'theme-color', content: '#1c1c1e' }); document.title = 'LehrWerk Tafel';
  const go = setInterval(() => { if (store.user && fotoOK()) { clearInterval(go); lfcStart({ page: true }); } else if (store.sb && !store.user && !state.dlg) openDlg('login'); }, 500);
}
function lfcWatch() {
  let on = false;
  const hide = () => { if (lfcBan.el) { lfcBan.el.remove(); lfcBan.el = null; } };
  const show = m => {
    if (lfcBan.el) { lfcBan.el.querySelector('b').textContent = m.title || 'Präsentation'; return; }
    lfcBan.el = el(`<div id="lfc-ban" role="status"><span class="lfc-bi">${lfcIc('tafel', 22)}</span><span class="lfc-bt"><small>Präsentation läuft</small><b></b></span><button type="button" class="lfc-bgo">Als Tafel verbinden</button><button type="button" class="lfc-bx" aria-label="Ausblenden">×</button></div>`);
    lfcBan.el.querySelector('b').textContent = m.title || 'Präsentation'; document.body.appendChild(lfcBan.el);
    lfcBan.el.querySelector('.lfc-bgo').onclick = () => { const p = lfcBan.last; hide(); lfcStart({ pres: p }); };
    lfcBan.el.querySelector('.lfc-bx').onclick = () => { lfcBan.skip = (lfcBan.last || {}).sid || ''; hide(); };
  };
  const tick = setInterval(() => {
    if (on || !fotoOK()) return; on = true; clearInterval(tick);
    fotoListen(m => {
      if (m.t === 'pres') { lfcBan.last = m; clearTimeout(lfcBan.t); lfcBan.t = setTimeout(hide, 15000);
        if (document.querySelector('.pr') || document.getElementById('lfc-root') || m.sid === lfcBan.skip) { hide(); return; } show(m); }
      else if (m.t === 'presend') { clearTimeout(lfcBan.t); hide(); }
    });
    fotoSend({ t: 'hi' });
  }, 1500);
}

