/* ================= Tafelansicht (Vorbild Classroomscreen): Folie als Karte, Ablaufleiste, frei verschiebbare Werkzeuge ================= */
const TB_BG = {
  himmel: { l: 'Himmel', c: 'linear-gradient(180deg,#9FD3FF 0%,#DDF0FF 70%,#F3FAFF 100%)' },
  wiese: { l: 'Wiese', c: 'linear-gradient(180deg,#EEF9E6 0%,#C9E9B2 100%)' },
  sonne: { l: 'Sonne', c: 'linear-gradient(135deg,#FFF5CF,#FFD98A)' },
  punkte: { l: 'Punkte', c: 'radial-gradient(circle,#D3CCBC 2px,transparent 2.6px) 0 0/28px 28px,#F6F2EA' },
  tafel: { l: 'Kreidetafel', c: 'radial-gradient(ellipse at 30% 20%,#3F6B4F,#284636 75%)', dark: true },
  nacht: { l: 'Nacht', c: 'radial-gradient(ellipse at 70% 10%,#34457E,#1A2240 72%)', dark: true },
  grau: { l: 'Dunkel', c: '#20242C', dark: true },
  papier: { l: 'Papier', c: '#ECEEF2' },
  raster: { l: 'Raster', c: 'linear-gradient(#DADDE3 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,#DADDE3 1px,transparent 1px) 0 0/40px 40px,#F4F5F7' },
  schiefer: { l: 'Schiefer', c: 'linear-gradient(160deg,#36404D,#232A33)', dark: true }
};
const TW_KINDS = {
  timer: { t: 'Timer', ic: '⏱️', w: 344, h: 360 },
  ampel: { t: 'Ampel', ic: '🚦', w: 170, h: 390 },
  symbol: { t: 'Arbeitsform', ic: '👥', w: 344, h: 290 },
  laut: { t: 'Lautstärke', ic: '🔊', w: 380, h: 250 },
  wuerfel: { t: 'Würfel', ic: '🎲', w: 360, h: 240 },
  namen: { t: 'Namen ziehen', ic: '🎯', w: 400, h: 240 },
  gruppen: { t: 'Gruppen', ic: '🧩', w: 640, h: 380 },
  uhr: { t: 'Uhr', ic: '🕘', w: 320, h: 170 },
  plan: { t: 'Tagesplan', ic: '🗓️', w: 344, h: 560 },
  zeichnen: { t: 'Zeichnen', ic: '✏️', w: 620, h: 420 },
  text: { t: 'Notiz', ic: '📝', w: 380, h: 240 },
  bild: { t: 'Bild', ic: '🖼️', w: 620, h: 420 },
  qr: { t: 'QR-Code', ic: '🔳', w: 290, h: 340 },
  karte: { t: 'Karte', ic: '📄', w: 620, h: 420 } // Inhalt der Stunde, nur auf Wänden (021f)
};
// Sitzkreis von oben: acht Kinder um einen Teppich
const TW_KREIS = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="19" fill="#FFE9A8" stroke="#F2C94C" stroke-width="2"/>${['#E5484D', '#2F6FDB', '#30A46C', '#F08C00', '#8E4EC6', '#12A5A0', '#E54B9A', '#5B6CFF'].map((c, i) => { const a = i * 45, t = ['#5B3A29', '#1C1F27', '#C98B4B', '#3A2A20'][i % 4]; return `<g transform="rotate(${a} 50 50)"><ellipse cx="50" cy="14.500" rx="11" ry="6.800" fill="${c}"/><circle cx="50" cy="16.500" r="6.200" fill="${t}"/></g>`; }).join('')}</svg>`.replace(/(\.\d*?[1-9])0+(?=\D)/g, '$1');
// Ampel und Lautstärke sagen der Klasse, wie laut sie sein soll. Sie stehen nur zur Auswahl, wenn sie in den Einstellungen (Präsentation) eingeschaltet sind;
// was in einer gespeicherten Anordnung oder Szene schon steht, bleibt bedienbar
const TW_LAUT = ['ampel', 'laut'], twLautOn = () => !!(state.prefs && state.prefs.twLaut === true), twWahl = an => Object.keys(TW_KINDS).filter(k => k !== 'karte' && (an || !TW_LAUT.includes(k)));
// Stillarbeit als freundliches Bild: Kinder von oben am Tisch, in ruhigen Farben. An der Wand stehen keine Anweisungen zum Leisesein
const twKind = (x, y, rot, s, kleid, haar) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-9 1C-11 6-9 10-5 12M9 1C11 6 9 10 5 12" fill="none" stroke="${kleid}" stroke-width="4.4" stroke-linecap="round"/><circle cx="-4.4" cy="12.4" r="2.2" fill="#E9BE98"/><circle cx="4.4" cy="12.4" r="2.2" fill="#E9BE98"/><ellipse rx="11.5" ry="6.8" fill="${kleid}"/><circle cy="1.6" r="6.6" fill="${haar}"/></g>`;
const twTisch = t => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="6" y="16" width="88" height="44" rx="9" fill="#F8ECD6" stroke="#EAD7B4" stroke-width="1.6"/>${t}</svg>`;
const TW_ALLEIN = twTisch(`<g transform="translate(50 40) rotate(-3)"><rect x="-17" y="-13" width="34" height="25" rx="2" fill="#fff" stroke="#D9DEE7"/><path d="M-12-7.5H12M-12-2.5H9M-12 2.5H4" stroke="#BFC8D6" stroke-width="1.6" stroke-linecap="round"/></g><path d="M61 46l7-10" stroke="#E9A94F" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="31" r="5" fill="#D3E9DC" stroke="#A9D0B9" stroke-width="1.2"/><rect x="75" y="28" width="11" height="6.6" rx="2.2" fill="#F3C9C4" stroke="#E3AAA3" stroke-width="1.2" transform="rotate(24 80 31)"/>${twKind(50, 74, 180, 1.8, '#7FAEDB', '#5B4133')}`);
const TW_ZWEI = twTisch(`<path d="M50 29C45 26 38 26 31 28V50C38 48 45 48 50 51 55 48 62 48 69 50V28C62 26 55 26 50 29z" fill="#fff" stroke="#D9DEE7"/><path d="M50 29V51M36 34h9M36 39h9M55 34h9M55 39h9" stroke="#BFC8D6" stroke-width="1.6" stroke-linecap="round" fill="none"/>${twKind(31, 74, 192, 1.6, '#86C3A2', '#2F3340')}${twKind(69, 74, 168, 1.6, '#F0B98A', '#B98650')}`);
const TW_SYM = {
  ea: { l: 'Einzelarbeit' }, pa: { l: 'Partnerarbeit' }, tps: { l: 'Think-Pair-Share' }, ga: { l: 'Gruppenarbeit' }, pl: { l: 'Alle zusammen' },
  zuhoeren: { l: 'Zuhören', e: '👂' }, melden: { l: 'Melden', e: '✋' }, fluestern: { l: 'Flüstern', e: TW_ZWEI, alt: 1 }, leise: { l: 'Stillarbeit', e: TW_ALLEIN },
  kreis: { l: 'Sitzkreis', e: TW_KREIS }, aufr: { l: 'Aufräumen', e: '🧹' }, pause: { l: 'Pause', e: '🍎' }
};
// Oberschule: sachliche Arbeitsformen mit den Piktogrammen der Arbeitsblätter statt Emojis
const TW_SYM_OS = { ea: { l: 'Einzelarbeit' }, pa: { l: 'Partnerarbeit' }, tps: { l: 'Think-Pair-Share' }, ga: { l: 'Gruppenarbeit' }, pl: { l: 'Plenum' }, lesen: { l: 'Lesen' }, schreiben: { l: 'Schreiben' }, hoeren: { l: 'Zuhören' }, sprechen: { l: 'Diskussion' }, markieren: { l: 'Markieren' }, recherche: { l: 'Recherche' } };
const TW_AMPEL = { r: 'Warten', y: 'Leise', g: 'Los' };
// Zweite Bedeutung der Ampel: wie wir gerade sprechen. Blau statt Rot, mit Bildern – es ist kein Verbot
const TW_AMPEL_L = { r: 'Leise', y: 'Flüstern', g: 'Reden' };
const TW_AMPEL_IC = { r: '<path d="M5.5 18.5l1-4.2L16.3 4.5a2.2 2.2 0 0 1 3.2 3.2L9.7 17.5z"/>', y: '<path d="M5 7h14v8.5h-7.5L8 18.5v-3H5z"/>', g: '<path d="M3 4.5h12V12H9l-3 2.7V12H3zM17.5 9H21v7.5h-2.5v2.7l-3-2.7H10"/>' }; const twAmpelT = c => (c.art === 'l' ? TW_AMPEL_L : TW_AMPEL);
const TW_TXC = { gelb: '#FFF3B0', rosa: '#FFD9E2', blau: '#D9ECFF', gruen: '#DDF3D2', weiss: '#FFFFFF' };
const TW_PENS = ['#1C1F27', '#E5484D', '#2F6FDB', '#30A46C'];
const TW_GRC = ['#FFE1E1', '#FFE9C7', '#DDF3E4', '#DCEBFF', '#EDE3FF', '#FFF3B0', '#D8F3F1', '#F6DDF0'];
const TW_PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const twShuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const twMmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
// Ansicht beim Präsentieren je Klasse: Grundschule startet mit der Tafel
function presModeOf(klasse) { const k = KL(klasse); const p = state.prefs && state.prefs.presMode; return p && p[k.id] ? p[k.id] : k.stufe === 'gs' ? 'tafel' : 'folien'; }
function setPresMode(v) { const id = KL(state.sheet.klasse).id; if (!state.prefs.presMode) state.prefs.presMode = {}; state.prefs.presMode[id] = v; savePrefs(); }
// Ein gemeinsamer Tonausgang, beim ersten Antippen geweckt: Safari auf dem iPad lässt Töne sonst nicht zu, wenn der Timer später klingelt
const TON = { ac: null }; const tonAn = () => { try { TON.ac = TON.ac || new (window.AudioContext || window.webkitAudioContext)(); if (TON.ac.state !== 'running') TON.ac.resume().catch(() => {}); } catch {} return TON.ac; };
document.addEventListener('pointerup', e => { if (document.querySelector('.pr')) tonAn(); }, { capture: true, passive: true });
// Dezenter Hinweiston, wenn ein Timer unter 30 % Restzeit fällt: ein weicher, leiser Doppelton
function tbSoft() {
  try { const ac = tonAn();
    [784, 1175].forEach((f, i) => { const t = ac.currentTime + i * 0.16; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.75); });
  } catch {}
}
function tbChime() {
  try { const ac = tonAn();
    [660, 880, 1046].forEach((f, i) => { const t = ac.currentTime + i * 0.24; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.75); });
  } catch {}
}
const tbStripLab = s => {
  switch (s.k) {
    case 'tasks': { const nos = s.items.map(x => x.no).filter(Boolean); return tsHaAll(s) ? 'Hausaufgabe' : nos.length > 1 ? `Aufgaben ${nos[0]}–${nos[nos.length - 1]}` : nos.length ? 'Aufgabe ' + nos[0] : 'Auftrag'; }
    case 'step': return s.fol === 'video' ? 'Video' : s.fol === 'quiz' ? 'Quiz' : s.fol === 'zitat' ? 'Zitat' : s.fol === 'bild' ? 'Bild' : s.fol === 'frage' ? 'Stundenfrage' : plainText(tfStr(s.b.head).trim() || stepHeadDef(s.b));
    case 'mat': return (s.tag || 'Material') + (matTitle(s.b) ? ' · ' + plainText(matTitle(s.b)) : '');
    case 'tafel': return 'Tafelbild'; case 'info': return s.b.kind || 'Info'; case 'quote': return 'Zitat'; case 'image': return 'Bild'; case 'chat': return 'Chat';
    case 'wand': return s.W.l; case 'blank': return 'Tafelseite'; case 'table': return 'Tabelle'; case 'phr': return 'Wortspeicher'; case 'match': return s.b.sort ? 'Sortieren' : 'Zuordnen'; case 'qr': return 'QR-Code';
  }
  return 'Folie';
};
const tbStripIc = s => (s.k === 'tasks' ? '✏️' : s.k === 'step' ? ({ video: '▶️', quiz: '❓', zitat: '💬', bild: '🖼️', frage: '❔' }[s.fol] || '💡') : { blank: '✍️', mat: '📄', tafel: '🖍️', info: '💡', quote: '💬', image: '🖼️', table: '📋', phr: '🗂️', match: '🔗', qr: '🔳' }[s.k] || '•');
const tbSoz = s => (!s ? '' : s.k === 'tasks' ? tsSoz(s) : s.k === 'step' && s.b && SOZ[s.b.soz] ? s.b.soz : '');
// Arbeitsform für das Werkzeug „Automatisch“: Steht keine an der Folie, zeigt es die der ersten Aufgabe; Folien ohne Aufgabe sehen alle gemeinsam an
const tbForm = s => tbSoz(s) || (!s || ['blank', 'foto', 'ohne'].includes(s.k) ? '' : s.k === 'tasks' ? (s.items.map(x => x.it.soz).find(k => SOZ[k]) || 'ea') : 'pl');

// Standard, solange die Klasse nichts anderes gemerkt hat
const TW_START = [{ k: 'symbol' }, { k: 'timer' }];
// Ältere Anordnungen: Was die Folie verdeckt oder in der Standardspalte steht, ordnet sich jetzt selbst ein
const twAlt = o => { if (!o || o.f != null) return o; const dx = Math.min(1208, o.x + o.w) - Math.max(24, o.x), dy = Math.min(690, o.y + o.h) - Math.max(24, o.y), ov = dx > 0 && dy > 0 ? dx * dy / (o.w * o.h) : 0; return { ...o, f: ov > .2 || Math.abs(o.x - 1232) < 2 && o.y < 690 ? 0 : 1 }; };

function tafelBoard(X) {
  const kid = X.klId; const acc = () => pageAcc(X.meta).c; const os = !X.gs; const SYM = os ? TW_SYM_OS : TW_SYM;
  const symIc = k => (SOZ[k] ? `<img src="${sozURI(k, acc(), '#fff')}" alt="">` : ARB[k] ? `<img src="${arbURI(k, acc())}" alt="">` : (SYM[k] && SYM[k].e) || '');
  // X.ed: Tafel im Folien-Editor (015d). Sie zeigt X.ed.w und meldet Änderungen an X.ed.sichern, statt sie für die Klasse zu merken
  const L0 = (lsGet('abw.tafel') || {})[kid] || null, L = X.ed ? { ...(L0 || {}), w: X.ed.w } : L0;
  const st = { on: !!X.on, bg: (L && L.bg) || (os ? 'papier' : 'himmel'), img: null, w: [], seq: 0, fo: !X.ohne, gross: '', sz: '', vor: null, fk: '' };
  if (st.bg === 'bild') { st.img = lsGet('abw.tafelBild.' + kid); if (!st.img) st.bg = 'himmel'; }
  if (!TB_BG[st.bg] && st.bg !== 'bild') st.bg = 'himmel';
  const tb = el('<div class="tfl"><div class="tfl-ws ruhig"></div><div class="tfl-strip" role="navigation" aria-label="Ablauf der Stunde"></div></div>');
  X.stage.appendChild(tb);
  const ws = tb.querySelector('.tfl-ws'), strip = tb.querySelector('.tfl-strip');
  const mn = el(`<div class="pr-tmenu" hidden role="dialog" aria-label="Werkzeuge für die Tafel"><h3>Szenen</h3><div class="tm-sz"></div><h3>Werkzeug dazunehmen</h3><div class="tm-g">${twWahl(twLautOn()).map(k => `<button type="button" data-tadd="${k}"><i>${TW_KINDS[k].ic}</i>${esc(TW_KINDS[k].t)}</button>`).join('')}</div>
    <h3>Hintergrund</h3><div class="tm-bg">${Object.entries(TB_BG).map(([k, x]) => `<button type="button" data-tbg="${k}" style="background:${x.c};color:${x.dark ? '#fff' : '#1C1F27'}">${esc(x.l)}</button>`).join('')}<button type="button" data-tbg="bild" class="tm-img">Eigenes Bild …</button></div><input type="file" accept="image/*" hidden class="tm-file">
    <div class="tm-row"><button type="button" data-tundo hidden>Entferntes zurückholen</button><button type="button" data-tein>Alles einordnen</button><button type="button" data-tdef>Nur Arbeitsform und Timer</button><button type="button" data-tclear>Alle entfernen</button></div><p class="tm-note">Werkzeuge ordnen sich selbst neben der Folie an. Ziehen verschiebt sie, die Ecke unten rechts ändert die Größe. Die Auswahl wird je Klasse gemerkt.</p></div>`);
  if (!X.ed) X.ov.appendChild(mn); // im Folien-Editor steht die Auswahl in der Seitenleiste
  let mausT = 0; X.ov.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || X.ed) return; ws.classList.add('maus'); clearTimeout(mausT); mausT = setTimeout(() => { if (!ws.querySelector('.tw-c:hover')) ws.classList.remove('maus'); }, 2600); }); // Ruht die Maus, sind nur die Werkzeuge zu sehen
  let K = 1, dirty = 0, svT = 0, drag = null, akt = '', letzt = null; const R = {};
  // Wände (021f): X.wand = { M: Kennung → Karte, rev() }. KST = Stand je Teil (Timer, Seite, gezogene Namen); er bleibt, wenn die Wand wechselt
  const WA = X.wand || null, KST = new Map(), wandOn = () => !!(WA && st.fk), kVon = w => (WA && w.k === 'karte' ? WA.M(w.c.r) || null : null); let ZI = null, VS = [], VA = false; // VA: im Editor zeigen, wie die Wand am Anfang aussieht
 
  const formJetzt = () => (wandOn() ? waForm(st.w.filter(w => !w.zu || X.ed), WA.M) : tbForm(X.S[X.idx()]));
  const bgCss = () => (st.bg === 'bild' && st.img ? `center/cover no-repeat url("${st.img}"),#20242C` : TB_BG[st.bg].c);
  const save = () => { if (X.ed) { X.ed.sichern(alle(), st.bg); return; } clearTimeout(svT); svT = setTimeout(() => { const all = lsGet('abw.tafel') || {}; all[kid] = { bg: st.bg, w: st.vor || alle(), sz: X.ohne && !WA ? st.sz : ((all[kid] || {}).sz || '') }; lsSet('abw.tafel', all); }, 300); };
  const sichern = w => (wandOn() ? { i: w.pid, k: w.k, c: { ...w.c }, sp: w.sp, ...(w.b ? { b: w.b } : {}), ...(w.v ? { v: w.v } : {}), ...(w.zu ? { zu: 1 } : {}) } : { k: w.k, ...(w.f ? { f: 1, x: Math.round(w.x), y: Math.round(w.y), w: Math.round(w.w), h: Math.round(w.h) } : { f: 0 }), c: { ...w.c } });
  // Getauschte Plätze: w.pl = Werkzeug, dessen Platz es beim Einordnen bekommt; gespeichert als Nummer in der Reihe (s)
  const alle = () => st.w.map(w => { const o = sichern(w), i = !w.f && w.pl && w.pl !== w.id ? st.w.findIndex(q => q.id === w.pl) : -1; if (i >= 0) o.s = i; return o; });
  const platzLaden = (L2, W) => L2.forEach((o, i) => { W[i].pl = !o.f && Number.isInteger(o.s) && W[o.s] ? W[o.s].id : ''; });
  const tausch = (a, b) => { [a.pl, b.pl] = [b.pl || b.id, a.pl || a.id]; };
  // Rückgängig für alles, was Werkzeuge, Szene oder Hintergrund verändert; ein entfernter Timer läuft dabei weiter
  const HIST = []; const merke = () => { HIST.push({ w: st.w.map(w => ({ id: w.id, k: w.k, c: { ...w.c }, f: w.f, pl: w.pl, x: w.x, y: w.y, w: w.w, h: w.h, pid: w.pid, sp: w.sp, b: w.b, v: w.v, zu: w.zu, r: { ...R[w.id] } })), sz: st.sz, vor: st.vor, fo: st.fo, fk: st.fk, bg: st.bg, gross: st.gross }); if (HIST.length > 30) HIST.shift(); };
  const names = () => { const n = (lsGet('abw.namen') || {})[kid]; return Array.isArray(n) ? n : []; };
  const sync = () => { if (dirty) return; dirty = requestAnimationFrame(() => { dirty = 0; mirror(); if (X.onSync) X.onSync(); }); };
  const stand = w => (w.k === 'plan' ? { n: (plVon(kid)[plHeute()] || []).length, i: plStand(kid) } : twStand(w.k, R[w.id], w.c, names().length));
  // ---------- Werkzeuge: view = Anzeige (auch auf dem Beamer); die Knöpfe dazu stehen in TW_BED ----------
  const KW = {
    timer: {
      def: { min: 5, snd: true, art: os ? 'r' : 's', zi: false }, init: (w, r) => { r.full = r.left = w.c.min * 60; r.run = false; },
      view: w => twTimerHTML(w.c, stand(w)),
      act: (w, r, a, v) => {
        if (a === 'go') { if (r.run) { r.left = Math.max(0, Math.round((r.end - Date.now()) / 1000)); r.run = false; } else { if (r.left <= 0) r.left = r.full; r.end = Date.now() + r.left * 1000; r.run = true; } }
        else if (a === 'adj') { const d = +v * 60; r.left = Math.max(r.run ? 1 : 0, (r.run ? Math.round((r.end - Date.now()) / 1000) : r.left) + d); r.full = Math.max(60, r.full + d, r.left); if (r.run) r.end = Date.now() + r.left * 1000; w.c.min = Math.round(r.full / 60); }
        else if (a === 'set') { w.c.min = +v; r.run = false; r.full = r.left = +v * 60; }
        else if (a === 'reset') { r.run = false; r.left = r.full; }
        else if (a === 'snd') w.c.snd = !w.c.snd;
        else if (a === 'art') w.c.art = w.c.art === 's' ? 'r' : 's';
        else if (a === 'zi') w.c.zi = !w.c.zi; else if (a === 'los') w.c.los = !w.c.los;
      }
    },
    karte: {
      def: {}, once: true, init: (w, r) => { Object.assign(r, { p: 0, s: 0, mx: 0, n: 1, tb: [] }); }, view: () => '',
      act: (w, r, a) => { if (a === 'vor') { if (r.s < r.mx) r.s++; else if (r.p < r.n - 1) { r.p++; r.s = 0; } } else if (a === 'zur') { if (r.s > 0) r.s--; else if (r.p > 0) { r.p--; r.s = 0; } } }
    },
    ampel: {
      def: os ? { v: 'g' } : { v: 'g', art: 'l' },
      view: w => `<div class="tw-am${w.c.art === 'l' ? ' al' : ''}"><div class="lamps">${['r', 'y', 'g'].map(k => `<i class="${k}${w.c.v === k ? ' on' : ''}" data-ta="am" data-v="${k}" role="button" aria-label="${twAmpelT(w.c)[k]}">${w.c.art === 'l' ? `<svg viewBox="0 0 24 24" aria-hidden="true">${TW_AMPEL_IC[k]}</svg>` : ''}</i>`).join('')}</div></div>`,
      act: (w, r, a, v) => { if (a === 'am' && TW_AMPEL[v]) w.c.v = v; else if (a === 'art') w.c.art = w.c.art === 'l' ? 's' : 'l'; }
    },
    symbol: {
      def: { auto: true, v: 'ea' },
      view: w => { const k = SYM[w.c.v] ? w.c.v : 'ea'; return `<div class="tw-sy"><span class="tw-sy-i">${symIc(k)}</span><b>${esc(SYM[k].l)}</b></div>`; },
      act: (w, r, a, v) => { if (a === 'sym' && SYM[v]) { w.c.v = v; w.c.auto = false; } else if (a === 'auto') { w.c.auto = !w.c.auto; const z = formJetzt(); if (w.c.auto && z) w.c.v = z; } }
    },
    laut: {
      def: { th: 60 },
      view: (w, r) => { const s = r.on ? r.state || 'ok' : 'off'; const face = { off: '🎤', ok: '🙂', warn: '😌', loud: '😌' }[s];
        return `<div class="tw-lm ${s}"><span class="tw-lm-f">${face}</span><div class="tw-lm-bar"><i style="width:${(r.on ? r.lvl || 0 : 0).toFixed(1)}%"></i><s style="left:${w.c.th}%"></s></div>${s === 'off' ? '<b>Mikrofon ist aus</b>' : ''}</div>`; },
      act: (w, r, a) => { if (a === 'mic') { if (r.on) micOff(r); else micOn(w, r); } },
      input: (w, r, a, t) => { if (a === 'th') w.c.th = +t.value; },
      stop: (w, r) => micOff(r)
    },
    wuerfel: {
      def: { n: 1 }, init: (w, r) => { r.vals = Array.from({ length: w.c.n }, () => 1 + Math.floor(Math.random() * 6)); },
      view: (w, r) => `<div class="tw-dw${r.roll ? ' roll' : ''}" data-ta="roll" role="button" aria-label="Würfeln">${r.vals.map(n => `<span class="tw-d" aria-label="${n}">${[...Array(9)].map((_, i) => `<i${TW_PIPS[n].includes(i) ? ' class="p"' : ''}></i>`).join('')}</span>`).join('')}</div>`,
      act: (w, r, a, v) => { if (a === 'n') { w.c.n = +v; KW.wuerfel.init(w, r); } else if (a === 'roll') { r.vals = Array.from({ length: w.c.n }, () => 1 + Math.floor(Math.random() * 6)); r.roll = true; setTimeout(() => { r.roll = false; }, 600); } }
    },
    namen: {
      def: { nr: true },
      view: (w, r) => { const N = names(); if (!N.length) return '<div class="tw-nm"><b class="sm">Wer ist dran?</b><small>Noch keine Namen eingetragen</small></div>';
        return `<div class="tw-nm${r.spin ? ' spin' : ''}"><b class="${r.cur ? '' : 'sm'}">${esc(r.cur || 'Wer ist dran?')}</b><small>${w.c.nr && r.pool ? `noch ${r.pool.length} von ${N.length}` : `${N.length} Namen`}</small></div>`; },
      act: (w, r, a) => {
        if (a === 'nr') { w.c.nr = !w.c.nr; r.pool = null; }
        else if (a === 'list') liste(w);
        else if (a === 'draw') {
          const N = names(); if (!N.length) { liste(w); return; }
          let pick; if (w.c.nr) { if (!r.pool || !r.pool.length) r.pool = twShuf(N); pick = r.pool.pop(); } else pick = N[Math.floor(Math.random() * N.length)];
          let n = 0; r.spin = true; clearInterval(r.sid);
          r.sid = setInterval(() => { n++; if (n < 9) r.cur = N[Math.floor(Math.random() * N.length)]; else { clearInterval(r.sid); r.spin = false; r.cur = pick; } upd(w); sync(); }, 70);
        }
      },
      stop: (w, r) => clearInterval(r.sid)
    },
    gruppen: {
      def: { g: 4, n: 24 },
      view: (w, r) => { if (!r.gr) { const N = names(); return `<div class="tw-gr-e">„Mischen“ verteilt ${N.length ? N.length + ' Namen' : w.c.n + ' Kinder (als Nummern)'} auf ${w.c.g} Gruppen.</div>`; }
        const cols = r.gr.length <= 4 ? Math.min(r.gr.length, r.gr.length === 4 ? 2 : 3) : Math.ceil(r.gr.length / 2);
        return `<div class="tw-gr" style="--gc:${cols};font-size:${r.fs || 20}px">${r.gr.map((g, i) => `<div style="--gcl:${TW_GRC[i % TW_GRC.length]}"><b>Gruppe ${i + 1}</b><p>${g.map(x => `<span>${esc(x)}</span>`).join('')}</p></div>`).join('')}</div>`; },
      act: (w, r, a, v) => {
        if (a === 'g') { w.c.g = Math.max(2, Math.min(10, w.c.g + +v)); r.gr = null; }
        else if (a === 'cnt') { w.c.n = Math.max(2, Math.min(40, w.c.n + +v)); r.gr = null; }
        else if (a === 'mix') { const N = names(); const L2 = twShuf(N.length ? N : Array.from({ length: w.c.n }, (_, i) => String(i + 1))); const g = Math.min(w.c.g, L2.length) || 1; r.gr = Array.from({ length: g }, () => []); L2.forEach((x, i) => r.gr[i % g].push(x)); }
      }
    },
    uhr: {
      def: { art: 'd' }, view: w => twUhrHTML(w.c),
      act: (w, r, a) => { if (a === 'art') w.c.art = w.c.art === 'a' ? 'd' : 'a'; }
    },
    plan: {
      def: {}, view: () => plHTML(kid, !os),
      act: (w, r, a, v) => { const n = (plVon(kid)[plHeute()] || []).length, i = plStand(kid); if (a === 'pl') plStandSetz(kid, i === +v ? +v + 1 : +v); else if (a === 'pln') plStandSetz(kid, Math.max(0, Math.min(n, i + +v))); else if (a === 'pled') plDialog(X.ov, 'am-pc', plVon(kid), plSetz); }
    },
    zeichnen: {
      def: {}, once: true, init: (w, r) => { r.col = TW_PENS[0]; r.er = false; },
      view: () => '<canvas class="tw-cv" aria-label="Zeichenfläche"></canvas>',
      act: (w, r, a, v) => { if (a === 'pen') { r.col = v; r.er = false; } else if (a === 'er') r.er = !r.er; else if (a === 'clr') { const cv = w.el.querySelector('canvas'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); } }
    },
    text: {
      def: { t: '', col: 'gelb', fs: 34 }, once: true,
      view: w => `<div class="tw-tx" contenteditable="true" spellcheck="true" lang="de" data-ta="tx" style="font-size:${w.c.fs}px">${esc(w.c.t)}</div>`,
      act: (w, r, a, v) => { if (a === 'col' && TW_TXC[v]) w.c.col = v; else if (a === 'fs') { w.c.fs = Math.max(16, Math.min(140, w.c.fs + +v)); w.el.querySelector('.tw-tx').style.fontSize = w.c.fs + 'px'; } },
      input: (w, r, a, t) => { if (a === 'tx') w.c.t = t.innerText.replace(/\n$/, ''); },
      nach: w => w.el.style.setProperty('--twc', TW_TXC[w.c.col] || TW_TXC.gelb)
    },
    bild: {
      def: { b: '' }, view: w => twbBild(w.c.b, w.c),
      act: (w, r, a) => { if (a === 'dr') w.c.dr = ((w.c.dr || 0) + 1) % 4; else if (a === 'voll') w.c.voll = !w.c.voll; else if (a === 'neu') bildWahl(w); }
    },
    qr: {
      def: { u: '' },
      view: w => { const u = String(w.c.u || '').trim(); let img = ''; if (u) { try { img = QR.dataURL(u, 8); } catch {} } return img ? `<div class="tw-qr"><img src="${img}" alt="QR-Code"></div>` : `<small class="tw-hint">${u ? 'Der Link ist zu lang für einen QR-Code.' : 'Noch kein Link eingetragen'}</small>`; },
      input: (w, r, a, t) => { if (a === 'url') w.c.u = t.value.trim().slice(0, 600); }
    }
  };
  // Bild vom Rechner: Datei wählen oder einfügen (Strg+V)
  const bildDazu = (id, w) => { if (!id) return; merke(); if (w && st.w.includes(w)) { w.c = { ...w.c, b: id, dr: 0 }; upd(w); bed(w); } else add('bild', { c: { b: id } }); ordnen(); save(); sync(); };
  const bildWahl = w => { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.addEventListener('change', () => { if (f.files && f.files[0]) twbDatei(f.files[0]).then(id => bildDazu(id, w)).catch(() => toast('Dieses Bild ließ sich nicht öffnen.')); }); f.click(); };
  const einf = e => { if (X.ed || !st.on || !document.body.contains(X.ov) || e.target.closest && e.target.closest('input,textarea,[contenteditable]')) return; const f = [...((e.clipboardData || {}).files || [])].find(x => /^image\//.test(x.type)); if (!f) return; e.preventDefault(); twbDatei(f).then(id => bildDazu(id)).catch(() => {}); };
  document.addEventListener('paste', einf);
  const hgBild = id => { const b = TWB.get(id); if (!b) return; merke(); st.img = b.d; st.bg = 'bild'; st.bgb = id; if (!lsSet('abw.tafelBild.' + kid, st.img)) toast('Das Bild ist zu groß zum Merken und bleibt nur bis zum Schließen.'); applyBg(); save(); sync(); };
  // Eigenes Hintergrundbild auch am iPad zeigen: unter einer Kennung bereitstellen
  const hgKenn = () => { if (st.bg !== 'bild' || !st.img) return ''; if (!st.bgb || !TWB.has(st.bgb) || TWB.get(st.bgb).d !== st.img) st.bgb = twbSetz(st.img); return st.bgb || ''; };
  const plSetz = W => { plMerke(kid, W); st.w.forEach(w => { if (w.k === 'plan') { upd(w); bed(w); } }); sync(); };
  // Namensliste: liegt nur im Browser dieses Rechners
  const nameSetz = L2 => { const all = lsGet('abw.namen') || {}; all[kid] = L2.map(x => String(x).trim().slice(0, 40)).filter(Boolean).slice(0, 60); lsSet('abw.namen', all); st.w.forEach(w => { if (w.k === 'namen' || w.k === 'gruppen') { const r = R[w.id]; r.pool = null; r.cur = ''; if (w.k === 'gruppen') r.gr = null; upd(w); bed(w); } }); };
  const liste = w => { const da = X.ov.querySelector('.pr-namen'); if (da) { da.remove(); X.ov.focus(); return; }
    const d = el(`<div class="pr-namen" role="dialog" aria-label="Namensliste"><b>Namensliste</b><textarea placeholder="Ein Name pro Zeile" aria-label="Namensliste, ein Name pro Zeile">${esc(names().join('\n'))}</textarea><small>Bleibt nur in diesem Browser, nicht im Konto.${X.awOk() ? '' : ' Achtung: Ohne Referentenansicht sieht die Klasse die Liste jetzt.'}</small><button type="button">Fertig</button></div>`);
    d.querySelector('textarea').addEventListener('input', e => { nameSetz(e.target.value.split('\n')); sync(); }); d.querySelector('button').addEventListener('click', () => { d.remove(); X.ov.focus(); }); X.ov.appendChild(d); d.querySelector('textarea').focus(); };
  const micOn = (w, r) => {
    const md = navigator.mediaDevices; if (!md || !md.getUserMedia) { toast('Dieser Browser gibt kein Mikrofon frei.'); return; }
    md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(stream => {
      if (!st.w.includes(w)) { stream.getTracks().forEach(t => t.stop()); return; }
      const ac = new (window.AudioContext || window.webkitAudioContext)(); const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize); Object.assign(r, { on: true, stream, ac, lvl: 0, t: 0, hold: 0, state: 'ok' });
      const loop = () => { if (!r.on) return; an.getByteTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) { const d = (buf[i] - 128) / 128; s += d * d; }
        const db = 20 * Math.log10(Math.sqrt(s / buf.length) + 1e-6); const v = Math.max(0, Math.min(100, (db + 60) / 60 * 100)); r.lvl = r.lvl * 0.85 + v * 0.15;
        const now = performance.now(); if (r.lvl > w.c.th) r.hold = now + 1500; r.state = now < r.hold ? 'loud' : r.lvl > w.c.th * 0.8 ? 'warn' : 'ok';
        if (now - r.t > 120) { r.t = now; upd(w); sync(); } r.raf = requestAnimationFrame(loop); };
      loop(); bed(w); sync();
    }).catch(() => toast('Das Mikrofon ist nicht freigegeben. Im Browser erlauben und erneut versuchen.'));
  };
  const micOff = r => { r.on = false; cancelAnimationFrame(r.raf); try { r.stream && r.stream.getTracks().forEach(t => t.stop()); } catch {} try { r.ac && r.ac.close(); } catch {} r.stream = r.ac = null; };
  // Die dunkle Leiste steht unter dem Werkzeug, bei tief sitzenden darin; rechts sitzende öffnen sie nach links
  const pos = w => { const s = w.el.style; s.left = w.x.toFixed(1) + 'px'; s.top = w.y.toFixed(1) + 'px'; s.width = w.w.toFixed(1) + 'px'; s.height = w.h.toFixed(1) + 'px'; w.el.classList.toggle('tc-r', w.x + w.w / 2 > 800); w.el.classList.toggle('tc-i', w.y + w.h > 730); w.el.classList.toggle('gross', st.gross === w.id); w.el.classList.toggle('frei', !!w.f); if (WA) { w.el.classList.toggle('zu', !!w.zu && !(X.ed && !VA)); w.el.classList.toggle('verd', !!w.zu && !!X.ed && !VA); } };
  const upd = w => { if (KW[w.k].once) return; const v = w.el.querySelector('.tw-v'), h = KW[w.k].view(w, R[w.id]); if (w._v !== h) { w._v = h; v.innerHTML = h; } };
  const bed = w => { const c = w.el.querySelector('.tw-c'); if (KW[w.k].nach) KW[w.k].nach(w); if (c.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return; const h = twBedHTML(w.k, w.c, stand(w), { gs: !os, SYM, sym: symIc }, { gross: st.gross === w.id, frei: !!w.f, ...(wandOn() ? { wa: 1, ed: !!X.ed, zu: !!w.zu } : {}) }); if (w._b !== h) { const a = c.contains(document.activeElement) ? document.activeElement : null, q = a && a.dataset.ta ? `[data-ta="${a.dataset.ta}"]${a.dataset.v != null ? `[data-v="${a.dataset.v}"]` : ''}` : ''; w._b = h; c.innerHTML = h; if (q) { const n = c.querySelector(q); if (n) n.focus({ preventScroll: true }); } } };
  // Gruppen: Schrift so groß, wie sie in den Kasten passt (gemessen neben der Bühne in der Zielgröße)
  const grFit = w => { const r = R[w.id]; if (w.k !== 'gruppen' || !r.gr) return; const h0 = KW.gruppen.view(w, r), m = el(`<div class="tw-v" style="position:absolute;left:-9999px;top:0;width:${Math.round(w.w - 32)}px;height:${Math.round(w.h - 32)}px">${h0}</div>`); tb.appendChild(m); const g = m.firstChild; let f = 46; for (; f > 13; f -= 1.5) { g.style.fontSize = f + 'px'; if (g.scrollHeight <= g.clientHeight + 1 && [...g.children].every(d => d.scrollWidth <= d.clientWidth + 1 && d.scrollHeight <= d.clientHeight + 1)) break; } r.fs = f; m.remove(); upd(w); };
  const waehle = id => { akt = id || ''; if (!akt && ws.contains(document.activeElement)) X.ov.focus(); ws.querySelectorAll('.tw').forEach(e => e.classList.toggle('akt', e.dataset.tw === akt)); };
  const cvFit = w => { const cv = w.el.querySelector('canvas'); if (!cv) return; const W2 = Math.max(10, cv.clientWidth * 2), H2 = Math.max(10, cv.clientHeight * 2); if (cv.width === W2 && cv.height === H2) return;
    const tmp = document.createElement('canvas'); tmp.width = cv.width; tmp.height = cv.height; tmp.getContext('2d').drawImage(cv, 0, 0); cv.width = W2; cv.height = H2; cv.getContext('2d').drawImage(tmp, 0, 0); };
  // ---------- Wand: Karten setzen, Spalten ordnen, ziehen, verdecken ----------
  const kaBau = w => {
    if (w.k !== 'karte' || w.zu && !X.ed || w.el.dataset.halt) return; const k = kVon(w), v = w.el.querySelector('.tw-v'), r = R[w.id]; if (!k) { w._ka = ''; v.innerHTML = '<small class="tw-hint">Dieser Baustein steht nicht mehr in der Stunde.</small>'; return; }
    r.n = waSeiten(k, Math.round(w.w)).length; r.p = Math.min(r.p || 0, r.n - 1); const key = [w.c.r, Math.round(w.w), Math.round(w.h), r.p, r.s, WA.rev()].join('|'); if (w._ka !== key || !v.firstChild) { w._ka = key; const e = waKarteBau(v, k, Math.round(w.w), Math.round(w.h), r.p, r.s); r.mx = e.mx; w.el.classList.toggle('winzig', !!X.ed && e.fs > 0 && e.fs < (os ? 19 : 25)); if (r.s > r.mx) { r.s = r.mx; w._ka = ''; return kaBau(w); } }
    v.querySelectorAll('[data-tc]').forEach(c => c.classList.toggle('on', (r.tb || []).includes(c.dataset.tc)));
  };
  const waT = () => st.w.filter(w => !w.zu || X.ed && !VA).map(w => ({ id: w.id, sp: w.sp, b: w.b, v: w.v, ...waMass(w, kVon(w)) }));
  const waOrdnen = () => {
    const g = st.w.find(w => w.id === st.gross && !w.zu); if (!g) st.gross = ''; let T = waT();
    if (ZI) { const o = T.find(q => q.id === ZI.id) || { id: ZI.id, sp: 0, ...ZI.mass }; T = T.filter(q => q !== o); if (ZI.z) T = waSetzen(T, o, ZI.z); } const O = waOrdnung(T), z = formJetzt();
    st.w.forEach(w => { const p = w === g ? [24, 24, 1552, 852] : O.P[w.id]; if (p && !(ZI && ZI.id === w.id)) [w.x, w.y, w.w, w.h] = p; if (w.k === 'symbol' && w.c.auto && SYM[z] && w.c.v !== z) { w.c.v = z; upd(w); } });
    st.w.forEach(w => { if (!(ZI && ZI.id === w.id)) { pos(w); kaBau(w); } bed(w); grFit(w); }); if (st.w.some(w => w.k === 'zeichnen')) setTimeout(() => st.w.forEach(w => { if (!w.zu) cvFit(w); }), 340);
    let pl = ws.querySelector('.wa-platz'); if (ZI && ZI.z && O.P[ZI.id]) { if (!pl) ws.prepend(pl = el('<i class="wa-platz"></i>')); const p = O.P[ZI.id]; pl.style.cssText = `left:${p[0].toFixed(1)}px;top:${p[1].toFixed(1)}px;width:${p[2].toFixed(1)}px;height:${p[3].toFixed(1)}px`; } else if (pl) pl.remove();
    ws.querySelectorAll('.wa-gr').forEach(e => e.remove()); if (X.ed && !ZI && !g) O.C.forEach((c, i) => { if (O.C[i + 1]) ws.appendChild(el(`<i class="wa-gr q" data-gs="${c.sp}" title="Ziehen: Breite ändern, Doppelklick: wieder von selbst" style="left:${(c.x + c.w).toFixed(1)}px;top:${O.y0}px;height:${876 - O.y0}px"></i>`)); c.P.forEach((q, j) => { const m = c.P[j + 1]; if (m) ws.appendChild(el(`<i class="wa-gr h" data-gv="${q.id}" data-gn="${m.id}" title="Ziehen: Höhe ändern, Doppelklick: wieder von selbst" style="left:${c.x.toFixed(1)}px;width:${c.w.toFixed(1)}px;top:${(q.y + q.h).toFixed(1)}px"></i>`)); }); });
    waO = O; tb.classList.add('ohnef'); X.ov.classList.toggle('pr-ohnef', st.on);
  };
  // Doppelklick auf einen Griff: Breiten bzw. Höhen wieder von selbst. Über die Zeit erkannt, weil der Zeiger beim Ziehen an der Wand hängt
  let grT = {}; const gleich = gr => { if (!gr) return; if (gr.dataset.gs != null) st.w.forEach(w => { w.b = 0; }); else { const w = st.w.find(q => q.id === gr.dataset.gv); if (w) st.w.forEach(q => { if (q.sp === w.sp) q.v = 0; }); } ordnen(); save(); };
  let waO = null; const waRaum = (cx, cy) => { const b = ws.getBoundingClientRect(), k = b.width / 1600; return { x: (cx - b.left) / k, y: (cy - b.top) / k, da: cx > b.left - 26 && cx < b.right + 26 && cy > b.top - 26 && cy < b.bottom + 26 }; };
  // Ziehen: Gerechnet wird mit der Wand ohne das gezogene Teil; die anderen rücken schon beim Ziehen zur Seite
  const waZugAn = (id, mass) => { const T = waT().filter(q => q.id !== id); ZI = { id, mass, z: null, k: '', T, O: waOrdnung(T) }; waehle(''); };
  const waZug = (cx, cy) => { const p = waRaum(cx, cy), z = p.da ? waZiel(ZI.O, ZI.T, p.x, p.y, ZI.id) : null, k = JSON.stringify(z); if (k !== ZI.k) { ZI.k = k; ZI.z = z; ordnen(); } return p; };
  const waZugAus = () => { const Z = ZI; ZI = null; return Z; };
  const waTausch = (a, b) => { const i = st.w.indexOf(a), j = st.w.indexOf(b); st.w[i] = b; st.w[j] = a; ['sp', 'b', 'v'].forEach(q => { [a[q], b[q]] = [b[q], a[q]]; }); };
  const waZeig = (w, an) => { if (!w || !w.zu === !!an) return false; merke(); w.zu = an ? 0 : 1; const r = R[w.id]; if (!X.ed) { if (!an) { if (st.gross === w.id) st.gross = ''; if (akt === w.id) waehle(''); videoAus(w); } else { w.el.classList.add('kommt'); setTimeout(() => { w.el.classList.remove('kommt'); sync(); }, 620); if (w.k === 'timer' && w.c.los && !r.run && r.left === r.full) KW.timer.act(w, r, 'go'); } } ordnen(); upd(w); bed(w); save(); sync(); mnSz(); if (X.ui) X.ui(); return true; };
  // „Weiter“: erst das nächste verdeckte Teil dieser Wand, danach die nächste Wand
  const waZu = () => (wandOn() ? waReihe(X.S[X.idx()].W.t, st.w.map(w => w.pid)).map(i => st.w.find(w => w.pid === i)).filter(w => w && w.zu) : []);
  const waVor = () => { const w = waZu()[0]; if (!w) return false; waZeig(w, true); VS.push(w.pid); return true; };
  const waZur = () => { let i; while ((i = VS.pop())) { const w = st.w.find(q => q.pid === i); if (w && !w.zu) { waZeig(w, false); return true; } } return false; };
  // Video in einer Karte: läuft im Beamerfenster, wenn es offen ist, sonst hier. data-halt hält den Abgleich davon ab, es neu zu laden
  const ytRahmen = q => `<iframe src="${esc(q.dataset.src)}" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  const video = (w, a) => { const q = w && w.el.querySelector('.pr-yt'); if (!q) return false; const an = !!w.el.dataset.halt; if (a === 'stop') { videoAus(w); return true; }
    if (an) { if (a === 'pause' || a === 'play') { const d = X.awOk() ? X.aw().document : document, f = d.querySelector(`.tw[data-tw="${w.id}"] iframe`); R[w.id].yt = a === 'play' ? 1 : 2; if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: a === 'play' ? 'playVideo' : 'pauseVideo', args: [] }), '*'); sync(); } return true; }
    w.el.dataset.halt = 'v' + (++st.seq); R[w.id].yt = 1; if (X.awOk()) { q.classList.add('remote'); q.querySelector('.pr-yt-ph').innerHTML = '<span class="pr-yt-t">Läuft im Beamerfenster</span><span class="pr-yt-ctl"><button type="button" class="btn" data-ya="pause">Pause</button><button type="button" class="btn" data-ya="play">Weiter</button><button type="button" class="btn" data-ya="stop">Video schließen</button></span>'; } else { q.classList.add('on'); q.innerHTML = ytRahmen(q) + '<button type="button" class="pr-yt-x" data-ya="stop" title="Video schließen">×</button>'; } sync(); return true; };
  const videoAus = w => { if (!w.el.dataset.halt) return; delete w.el.dataset.halt; R[w.id].yt = 0; w._ka = ''; if (w.zu) w.el.querySelector('.tw-v').innerHTML = '<i></i>'; else kaBau(w); sync(); }; // verdeckt: Rahmen ganz heraus, sonst liefe der Ton weiter, auch im Beamerfenster
  // ---------- Anordnung und Größe der Folie; beides gleitet an seinen Platz ----------
  let SL = .74, slZ = .74, slR = 0, SX = 24, sxZ = 24; // Größe und linker Rand der Folie, gerade und am Ziel; steht nichts daneben, rückt sie in die Mitte
  const slFahr = (z, x, sofort) => { slZ = z; sxZ = x; if (sofort || !st.on || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { cancelAnimationFrame(slR); slR = 0; if (SL !== z || SX !== x) { SL = z; SX = x; X.rescale(); } return; } if (slR) return; const a = SL, ax = SX, t0 = performance.now(), geh = t => { const f = Math.min(1, Math.max(0, (t - t0) / 320)), g = 1 - (1 - f) ** 3; SL = a + (slZ - a) * g; SX = ax + (sxZ - ax) * g; slR = f < 1 ? requestAnimationFrame(geh) : 0; X.rescale(); }; slR = requestAnimationFrame(geh); };
  const folR = () => [sxZ, 357 - 450 * slZ, 1600 * slZ, 900 * slZ];
  const ordnen = sofort => {
    if (wandOn()) { waOrdnen(); X.ov.classList.toggle('pr-wt', st.w.some(w => w.k === 'timer' && !w.zu)); X.ov.classList.remove('pr-ws'); return; }
    const g = st.w.find(w => w.id === st.gross); if (!g) st.gross = '';
    const A = st.w.filter(w => !w.f && w !== g), pl = new Set(A.map(w => w.pl || w.id)), gut = pl.size === A.length && A.every(w => pl.has(w.id)); if (!gut && !g) A.forEach(w => { w.pl = ''; });
    const O = twOrdnung(A, st.fo); A.forEach(w => { const p = O.P[gut ? w.pl || w.id : w.id]; if (p) [w.x, w.y, w.w, w.h] = p; }); slFahr(O.s, st.w.length ? 24 : 800 - 800 * O.s, sofort);
    if (g) { const r = st.fo ? folR() : [24, 24, 1552, 852]; if (g._r == null) g._r = [g.x, g.y, g.w, g.h]; [g.x, g.y, g.w, g.h] = r; }
    st.w.forEach(w => { pos(w); bed(w); grFit(w); }); if (st.w.some(w => w.k === 'zeichnen')) setTimeout(() => st.w.forEach(cvFit), 340);
    tb.classList.toggle('ohnef', !st.fo); X.ov.classList.toggle('pr-ohnef', st.on && !st.fo); X.ov.classList.toggle('pr-wt', st.w.some(w => w.k === 'timer')); X.ov.classList.toggle('pr-ws', st.w.some(w => w.k === 'symbol'));
  };
  const add = (k, o = {}) => {
    const D = TW_KINDS[k]; if (!D) return null;
    const w = { id: o.id || 'tw' + (++st.seq), k, pl: '', f: o.f ? 1 : 0, x: o.x || 24, y: o.y || 24, w: o.w || D.w, h: o.h || D.h, c: { ...KW[k].def, ...(o.c || {}) }, pid: o.i || 'p' + uid(), sp: o.sp || 0, b: o.b || 0, v: o.v || 0, zu: o.zu ? 1 : 0 };
    const alt = WA && o.i ? KST.get(o.i) : null, r = R[w.id] = alt || {}; if (!alt && KW[k].init) KW[k].init(w, r); if (WA) KST.set(w.pid, r);
    w.el = el(`<div class="tw tw-${k}" data-tw="${w.id}" role="group" aria-label="${esc(D.t)}" tabindex="0"><div class="tw-b"><div class="tw-v"></div></div><div class="tw-c twb tw-ctl"></div><span class="tw-rs tw-ctl" aria-hidden="true"></span></div>`);
    w._v = KW[k].view(w, r); w.el.querySelector('.tw-v').innerHTML = w._v; ws.appendChild(w.el); if (wandOn() && o.sp == null) st.w = waSetzen(st.w, w, o.z || waPlatz(st.w, w, WA.M)); else st.w.push(w); if (r.cv) setTimeout(() => { cvFit(w); const cv = w.el.querySelector('canvas'); if (cv && r.cv) cv.getContext('2d').drawImage(r.cv, 0, 0, cv.width, cv.height); r.cv = null; }, 360);
    if (k === 'symbol' && w.c.auto) { const z = formJetzt(); if (z) { w.c.v = z; upd(w); } }
    return w;
  };
  const remove = w => { const r = R[w.id]; if (WA && w.k === 'zeichnen') r.cv = w.el.querySelector('canvas'); letzt = { ...sichern(w), i: st.w.indexOf(w) }; if (KW[w.k].stop) KW[w.k].stop(w, r); w.el.remove(); st.w = st.w.filter(x => x !== w); delete R[w.id]; if (akt === w.id) akt = ''; zurueckDa(); };
  const zurueckDa = () => { const b = mn.querySelector('[data-tundo]'); b.hidden = !letzt; if (letzt) b.textContent = `${TW_KINDS[letzt.k].t} zurückholen`; };
  const zurueck = () => { if (!letzt) return; const w = add(letzt.k, letzt); st.w = st.w.filter(x => x !== w); st.w.splice(Math.min(letzt.i, st.w.length), 0, w); letzt = null; zurueckDa(); return w; };
  // ---------- Szenen: vorhandene Werkzeuge derselben Art bleiben stehen und gleiten an ihren neuen Platz ----------
  const txNeu = w => { if (w.k !== 'text') return; const t = w.el.querySelector('.tw-tx'); if (t.innerText !== w.c.t) t.innerText = w.c.t; t.style.fontSize = w.c.fs + 'px'; };
  const besetze = (L2, zeit) => {
    const frei = st.w.slice(), neu = [];
    L2.forEach(o => { const i = frei.findIndex(w => w.k === o.k && (o.k !== 'karte' || w.c.r === o.c.r) && (o.k !== 'zeichnen' || !WA)); let w;
      // Auf Wänden hat jedes Teil seinen eigenen Stand; Teile derselben Art gleiten nur an den neuen Platz
      if (i >= 0 && WA) { w = frei.splice(i, 1)[0]; const war = w.pid; if (KW[w.k].stop && w.k !== 'laut') { KW[w.k].stop(w, R[w.id]); R[w.id].spin = false; } Object.assign(w, { c: { ...KW[w.k].def, ...(o.c || {}) }, f: 0, pl: '', _r: null, pid: o.i || '', sp: o.sp || 0, b: o.b || 0, v: o.v || 0, zu: o.zu ? 1 : 0 });
        if (!o.i || war !== o.i) { let r = o.i ? KST.get(o.i) : null; if (!r) { r = o.i && o.k === 'karte' ? R[w.id] : {}; if (r !== R[w.id] && KW[w.k].init) KW[w.k].init(w, r); if (o.i) KST.set(o.i, r); } if (r !== R[w.id]) { R[w.id] = r; if (w.el.dataset.halt) { delete w.el.dataset.halt; w._ka = ''; } } } txNeu(w); if (w.k === 'symbol' && w.c.auto && !o.i) { const z = formJetzt(); if (z) w.c.v = z; } }
      else if (i >= 0) { w = frei.splice(i, 1)[0]; const r = R[w.id]; if (KW[w.k].stop && w.k !== 'laut') KW[w.k].stop(w, r); w.c = { ...KW[w.k].def, ...(o.c || {}) }; w.f = o.f ? 1 : 0; if (o.f) [w.x, w.y, w.w, w.h] = [o.x, o.y, o.w, o.h]; w._r = null; if (w.k === 'timer' || w.k === 'wuerfel' && r.vals.length !== w.c.n) KW[w.k].init(w, r); txNeu(w); if (w.k === 'symbol' && w.c.auto) { const z = tbForm(X.S[X.idx()]); if (z) w.c.v = z; } }
      else w = add(o.k, o);
      if (w.k === 'timer' && zeit) { const r = R[w.id]; w.c.min = zeit; r.run = false; r.full = r.left = zeit * 60; }
      neu.push(w); });
    const l0 = letzt; st.w.filter(w => !neu.includes(w)).forEach(remove); letzt = l0; zurueckDa(); st.w = neu; platzLaden(L2, neu); neu.forEach(w => { ws.appendChild(w.el); upd(w); });
  };
  const rueck = () => { const h = HIST.pop(); if (!h) return false; const da = new Map(st.w.map(w => [w.id, w])), l0 = letzt; waehle('');
    const neu = h.w.map(o => { let w = da.get(o.id); if (w) da.delete(o.id); else w = add(o.k, o); w.c = { ...o.c }; [w.x, w.y, w.w, w.h, w.f, w.pl, w._r] = [o.x, o.y, o.w, o.h, o.f, o.pl, null]; [w.pid, w.sp, w.b, w.v, w.zu] = [o.pid, o.sp, o.b, o.v, o.zu]; if (WA && KST.get(o.pid)) R[w.id] = KST.get(o.pid); if (o.k !== 'laut') Object.assign(R[w.id], o.r, { dreh: 0, spin: false, roll: false }); txNeu(w); return w; });
    da.forEach(w => remove(w)); letzt = l0; zurueckDa(); st.w = neu; Object.assign(st, { sz: h.sz, vor: h.vor, fo: h.fo, fk: h.fk, gross: h.gross }); if (st.bg !== h.bg && (h.bg !== 'bild' || st.img)) { st.bg = h.bg; applyBg(); }
    neu.forEach(w => { ws.appendChild(w.el); upd(w); }); ordnen(); mnSz(); save(); sync(); if (X.ui) X.ui(); return true; };
  const szenen = () => szListe(kid, !os);
  const szene = (id, still) => {
    const s = szenen().find(x => x.id === id); if (!s) return; if (!still) merke(); if (!st.vor) st.vor = alle(); const m2 = X.S[X.idx()] ? prMin(X.S[X.idx()]) : 0;
    if (st.fk) { fwMerk(); st.fk = ''; } st.sz = id; st.gross = ''; st.fo = !X.ohne && s.fo !== false; waehle(''); ws.classList.remove('maus'); besetze(s.w, s.vor && !s.neu && st.fo && m2 ? m2 : 0); ordnen();
    if (s.los && !still) st.w.forEach(w => { if (w.k === 'timer') { KW.timer.act(w, R[w.id], 'go'); upd(w); bed(w); } }); mnSz(); save(); sync(); if (X.ui) X.ui();
  };
  // Szene beenden: wieder die eigene Anordnung der Klasse, die Folie ist wieder da
  const szEnde = () => { if (!st.sz && (st.fo || X.ohne)) return; merke(); st.sz = ''; st.fo = !X.ohne; st.gross = ''; waehle(''); const F = fwVon(X.idx()); if (WA) waAuf(X.idx()); else if (F) fwEin(F, X.idx()); else if (st.vor) { const v = st.vor; st.vor = null; besetze(v); } ordnen(); mnSz(); save(); sync(); if (X.ui) X.ui(); };
  // ---------- Werkzeuge der Folie (021e): kommen und gehen mit ihr. FM merkt sich je Folie den Stand, wenn man weiterblättert ('' = Standard der Klasse) ----------
  const FM = new Map(); const fwVon = i => (X.fw && !X.ohne && st.on ? X.fw(X.S[i]) : null);
  const fwTm = () => { const w = st.w.find(q => q.k === 'timer'); return w ? { ...R[w.id], dreh: 0 } : null; };
  const fwTmSetz = r => { const w = st.w.find(q => q.k === 'timer'); if (!w || !r) return; Object.assign(R[w.id], r, { dreh: 0 }); if (r.run && r.end <= Date.now()) Object.assign(R[w.id], { run: false, left: 0 }); upd(w); bed(w); };
  const fwMerk = () => { FM.set(st.fk, { w: st.fk ? alle() : null, t: fwTm() }); };
  const fwEin = (F, i) => {
    const vt = fwTm(), war = st.fk; if (!st.vor) st.vor = alle(); st.sz = ''; st.fo = true; st.gross = ''; st.fk = F.key; const M = FM.get(F.key); besetze(M ? M.w : F.w); const w = st.w.find(q => q.k === 'timer'); if (!w) return; const r = R[w.id], m2 = X.S[i] ? prMin(X.S[i]) : 0; r.von = null;
    if (M && M.t) { fwTmSetz(vt && vt.von === F.key ? { ...vt, von: null } : M.t); return; }
    // Hat die Folie eine eigene Zeit, gilt sie. Sonst läuft ein Timer, der schon läuft, einfach weiter
    const zeit = w.c.fest ? w.c.min : m2; if (zeit) { w.c.min = zeit; r.run = false; r.full = r.left = zeit * 60; } else if (vt && vt.run) fwTmSetz({ ...vt, von: war }); if (F.los && !r.run) KW.timer.act(w, r, 'go'); upd(w); bed(w);
  };
  // Wand i zeigen. Was in der Stunde an ihr verändert wurde, merkt sich FM bis zum Beenden; im Editor gilt immer der gespeicherte Stand
  const waAuf = i => {
    const F = X.S[i] && X.S[i].W, key = F ? 'w:' + F.id : ''; if (!F || key === st.fk) return; if (st.fk && !X.ed) FM.set(st.fk, { w: alle() }); else if (!st.vor) st.vor = alle(); HIST.length = 0; VS = []; waehle(''); Object.assign(st, { sz: '', fo: false, gross: '', fk: key });
    const M = X.ed ? null : FM.get(key); besetze(M ? M.w : F.w.filter(t => t.k !== 'karte' || WA.M(t.c.r))); if (!M && !X.ed) st.w.forEach(w => { if (w.k === 'timer' && w.c.los && !w.zu && !R[w.id].run) { KW.timer.act(w, R[w.id], 'go'); upd(w); } }); ordnen(); mnSz(); if (X.ui) X.ui();
  };
  const fuerFolie = i => {
    if (WA) return waAuf(i);
    const F = fwVon(i), key = F ? F.key : ''; if (key === st.fk) return; const lief = fwTm(), war = st.fk; if (war || !st.sz) fwMerk(); HIST.length = 0; waehle('');
    if (F) fwEin(F, i); else { const v = st.vor; st.vor = null; st.fk = ''; if (v) besetze(v); const M = FM.get(''), q = M && M.t && M.t.von ? FM.get(M.t.von) : null; if (M && M.t && !(q && q.t && !q.t.run)) fwTmSetz(lief && lief.von === '' ? { ...lief, von: null } : M.t); if (lief && lief.run && lief.von !== '' && !(M && M.t && M.t.run)) fwTmSetz({ ...lief, von: war }); }
    ordnen(); mnSz(); if (X.ui) X.ui();
  };
  const szSichern = o => {
    if (o.a === 'weg') { const id = st.sz; if (!id) return; szWeg(kid, id); if (szenen().some(x => x.id === id)) szene(id); else szEnde(); return; }
    const id = o.a === 'ueber' && st.sz ? st.sz : 's' + uid().slice(0, 12), n = szMerke(kid, { id, l: o.l, ic: o.ic, fo: st.fo, los: !!o.los, w: alle() }); if (!n) { toast(`Mehr als ${SZ_MAX} eigene Szenen gehen nicht. Lösche zuerst eine.`); return; }
    if (!st.vor) st.vor = alle(); st.sz = id; mnSz(); save(); sync();
  };
  const szFrage = () => { const s = szenen().find(x => x.id === st.sz) || null, t = st.w.find(w => w.k === 'timer'); return { l: s ? s.l : '', ic: s ? s.ic : 'stern', timer: !!t, los: s ? !!s.los : false, da: s ? s.l : '', eigen: !!(s && s.eigen), neu: !!(s && s.neu) }; };
  const mnSz = () => { const br = X.ov.querySelector('.pro-szn'); if (br && WA) br.innerHTML = X.S.map((s, i) => `<button type="button" class="pro-t" data-twa="${i}" aria-pressed="${!st.sz && i === X.idx()}" title="Wand ${i + 1}: ${esc(s.W.l)}">${szIc(s.W.ic, 26)}<span>${esc(s.W.l)}</span></button>`).join(''); else if (br) br.innerHTML = szenen().map(s => `<button type="button" class="pro-t" data-tsz="${esc(s.id)}" aria-pressed="${s.id === st.sz}">${szIc(s.ic, 26)}<span>${esc(s.l)}</span></button>`).join('');
    const n = mn.querySelector('.tm-sz'); if (!n) return; n.innerHTML = `<div class="tm-g">${szenen().map(s => `<button type="button" data-tsz="${esc(s.id)}" aria-pressed="${s.id === st.sz}"><i>${szIc(s.ic, 26)}</i>${esc(s.l)}</button>`).join('')}</div><div class="tm-row">${st.sz ? '<button type="button" data-tszx>Szene beenden</button>' : ''}<button type="button" data-tszs>${st.sz ? 'Szene speichern …' : 'Als Szene speichern …'}</button></div>`; };
  const defLayout = () => TW_START;
  { const gibt = o => TW_KINDS[o.k] && (o.k !== 'bild' || o.c && TWB.has(o.c.b)); let L2 = L && Array.isArray(L.w) ? L.w.map(twAlt) : defLayout(); if (!L2.every(gibt)) L2 = L2.filter(gibt).map(({ s, ...o }) => o); platzLaden(L2, L2.map(o => add(o.k, o))); }
  // ---------- Ablaufleiste: Bausteine der Stunde, „Wir sind hier“, Erledigtes abgehakt ----------
  const stripRender = i => {
    const items = []; X.S.forEach((s, j) => { if (s.k === 'title' || s.k === 'abhead') return; const key = s.b ? 'b:' + s.b.id : s.bid ? 'b:' + s.bid : 'i' + j; const last = items[items.length - 1]; if (last && last.key === key) { last.i1 = j; return; } items.push({ key, i0: j, i1: j, s }); });
    strip.hidden = !items.length; strip.classList.toggle('many', items.length > 8);
    strip.innerHTML = items.map(it => { const s = it.s; const on = i >= it.i0 && i <= it.i1, done = it.i1 < i; const ph = s.ph && PHASEN[s.ph] ? PHASEN[s.ph].c : '#9AA1AE'; const z = tbSoz(s); const lab = tbStripLab(s);
      return `<button type="button" class="tfl-it${on ? ' on' : ''}${done ? ' done' : ''}" data-tfl-go="${it.i0}" style="--phc:${ph}" title="${esc(lab)}${s.ph && PHASEN[s.ph] ? ' · ' + PHASEN[s.ph].label : ''}">${os ? `<small class="tfl-ph">${s.ph && PHASEN[s.ph] ? PHASEN[s.ph].label : '&nbsp;'}</small>` : ''}${z ? `<span class="tfl-ic"><img src="${sozURI(z, acc(), '#fff')}" alt=""></span>` : os ? '' : `<span class="tfl-ic">${tbStripIc(s)}</span>`}<span class="tfl-l">${esc(lab)}</span></button>`; }).join('');
  };
  const applyBg = () => { X.ov.style.setProperty('--tbg', bgCss()); tb.classList.toggle('tfl-dark', !!(TB_BG[st.bg] || {}).dark); mn.querySelectorAll('[data-tbg]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tbg === st.bg))); };
  // ---------- Beamerfenster: Tafel mitschicken (ohne Bedienelemente) ----------
  const placeAw = (d, k) => { const t = d.querySelector('.pr-stage > .tfl'); if (t) t.style.transform = `translate(-50%,-50%) scale(${k})`; };
  function mirror() {
    if (!X.awOk()) return; const d = X.aw().document; const pr = d.querySelector('.pr'), stg = d.querySelector('.pr-stage'); if (!pr || !stg) return;
    const was = pr.classList.contains('pr-tafel'); pr.classList.toggle('pr-tafel', st.on); pr.classList.toggle('pr-tos', os); pr.classList.toggle('pr-ohnef', st.on && !st.fo); pr.classList.toggle('pr-ohne', !!X.ohne); pr.classList.toggle('pr-wand', !!WA); pr.classList.toggle('pr-wt', st.w.some(w => w.k === 'timer')); pr.classList.toggle('pr-ws', st.w.some(w => w.k === 'symbol')); pr.style.setProperty('--tbg', bgCss());
    let t = stg.querySelector(':scope > .tfl'); if (!t) { t = d.createElement('div'); t.className = 'tfl'; stg.appendChild(t); }
    tflAbgleich(t, tb); t.querySelectorAll('[contenteditable]').forEach(e => e.removeAttribute('contenteditable')); t.querySelectorAll('.tw-ctl,.wa-platz,.wa-gr').forEach(e => e.remove()); if (WA) t.querySelectorAll('.pr-yt.remote').forEach(q => { q.classList.replace('remote', 'on'); q.innerHTML = ytRahmen(q); });
    const a = tb.querySelectorAll('canvas'), b = t.querySelectorAll('canvas'); a.forEach((cv, i) => { const c2 = b[i]; if (!c2) return; c2.width = cv.width; c2.height = cv.height; try { c2.getContext('2d').drawImage(cv, 0, 0); } catch {} });
    placeAw(d, Math.min(stg.clientWidth / 1600, stg.clientHeight / 900));
    if (was !== st.on) X.rescale();
  }
  const menu = on => { mn.hidden = !on; const b = X.ov.querySelector('[data-p="tools"]'); if (b) b.setAttribute('aria-expanded', String(on)); };
  const modeBtn = () => { const b = X.ov.querySelector('[data-p="mode"]'); if (b) { b.querySelector('b').textContent = st.on ? 'Nur die Folie' : 'Folie mit Timer'; const x = b.querySelector('small'); if (x) x.textContent = st.on ? 'Folie groß, ohne Ablauf und Werkzeuge · je Klasse gemerkt' : 'Folie etwas kleiner, daneben Timer, Arbeitsform, Würfel … · je Klasse gemerkt'; } };
  const setOn = on => { if (st.sz || !st.fo) szEnde(); st.on = on; X.ov.classList.toggle('pr-tafel', on); modeBtn(); if (!on) { menu(false); waehle(''); } if (on) fuerFolie(X.idx()); ordnen(true); X.rescale(); stripRender(X.idx()); sync(); };
  const bgFile = f => {
    if (!f || !/^image\//.test(f.type)) return; const rd = new FileReader();
    rd.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 1920 / im.naturalWidth, 1200 / im.naturalHeight); const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      st.img = c.toDataURL('image/jpeg', 0.84); st.bg = 'bild'; if (!lsSet('abw.tafelBild.' + kid, st.img)) toast('Das Bild ist zu groß zum Merken und bleibt nur bis zum Schließen.'); applyBg(); save(); sync(); }; im.src = rd.result; };
    rd.readAsDataURL(f);
  };
  mn.querySelector('.tm-file').addEventListener('change', e => { bgFile(e.target.files && e.target.files[0]); e.target.value = ''; });
  // ---------- Eingaben ----------
  const wOf = t => { const e = t.closest && t.closest('.tw'); return e ? st.w.find(x => x.id === e.dataset.tw) : null; };
  const onInput = e => { const t = e.target, w = wOf(t); if (!w || !t.dataset.ta || !KW[w.k].input) return; KW[w.k].input(w, R[w.id], t.dataset.ta, t); upd(w); save(); sync(); };
  tb.addEventListener('input', onInput);
  // Ziehen geht überall am Werkzeug; erst ab ein paar Pixeln, damit ein Klick ein Klick bleibt
  let zog = false, tippte = false;
  tb.addEventListener('pointerdown', e => {
    zog = false; tippte = false; const cv = e.target.closest('canvas.tw-cv');
    if (cv) { const w = wOf(cv); const r = R[w.id]; e.preventDefault(); cv.setPointerCapture(e.pointerId); cvFit(w); const p = ev => { const b = cv.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * cv.width, (ev.clientY - b.top) / b.height * cv.height]; };
      drag = { draw: true, w, cv, last: p(e), p, r }; const g = cv.getContext('2d'); g.globalCompositeOperation = r.er ? 'destination-out' : 'source-over'; g.fillStyle = r.col; g.beginPath(); g.arc(drag.last[0], drag.last[1], r.er ? 20 : 4, 0, 7); g.fill(); sync(); return; }
    const gr = X.ed && e.target.closest('.wa-gr'); if (gr && waO) { e.preventDefault(); const dop = `${gr.dataset.gs || ''}|${gr.dataset.gv || ''}`; if (grT.k === dop && Date.now() - grT.t < 420) { grT = {}; gleich(gr); return; } grT = { k: dop, t: Date.now() }; const C = waO.C; drag = { gr: true, id: e.pointerId, sx: e.clientX, sy: e.clientY, q: gr.classList.contains('q') };
      if (drag.q) { const j = C.findIndex(c => c.sp === +gr.dataset.gs); Object.assign(drag, { a: C[j], b: C[j + 1], wa: C[j].w, wb: C[j + 1].w, C: C.map(c => [c.sp, c.w]) }); } else { const c = C.find(c2 => c2.P.some(q => q.id === gr.dataset.gv)); Object.assign(drag, { c, H: c.P.map(q => [q.id, q.h]), i: c.P.findIndex(q => q.id === gr.dataset.gv) }); } try { X.ov.setPointerCapture(e.pointerId); } catch {} return; }
    const wEl = e.target.closest('.tw'); if (!wEl) return; const w = wOf(wEl); if (!w) return;
    // Am Touch-Bildschirm zeigt der erste Tipp die Knöpfe, erst der nächste löst sie aus
    if (X.ed && WA && e.pointerType !== 'mouse') e.preventDefault(); if (e.pointerType !== 'mouse' && akt !== w.id) { tippte = !e.target.closest('.tw-v [data-ta="am"], .tw-v [data-ta="roll"], .tw-v [data-ta="pl"]'); waehle(w.id); }
    if (e.target.closest('.tw-c, .tw-tx') || st.gross === w.id) return; const rs = e.target.closest('.tw-rs');
    drag = { w, el: wEl, rs: !!rs, id: e.pointerId, sx: e.clientX, sy: e.clientY, x: w.x, y: w.y, ww: w.w, hh: w.h, los: false };
  });
  // Auf dem ganzen Fenster hören: Bei schnellem Ziehen ist der Zeiger schon neben dem Werkzeug
  X.ov.addEventListener('pointermove', e => {
    if (!drag) return;
    if (drag.draw) { const q = drag.p(e), g = drag.cv.getContext('2d'); g.globalCompositeOperation = drag.r.er ? 'destination-out' : 'source-over'; g.strokeStyle = drag.r.col; g.lineWidth = drag.r.er ? 40 : 8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(drag.last[0], drag.last[1]); g.lineTo(q[0], q[1]); g.stroke(); drag.last = q; sync(); return; }
    if (drag.gr) { grT = drag.los ? {} : grT; const k = K * (X.zoom ? X.zoom() : 1), d = ((drag.q ? e.clientX - drag.sx : e.clientY - drag.sy)) / k; if (!drag.los) { if (Math.abs(d) < 3) return; drag.los = true; merke(); ws.classList.add('ruhig'); }
      if (drag.q) { const s = drag.wa + drag.wb, a = Math.max(170, Math.min(s - 170, drag.wa + d)); st.w.forEach(w => { const c = drag.C.find(q => q[0] === w.sp); if (c) w.b = +((w.sp === drag.a.sp ? a : w.sp === drag.b.sp ? s - a : c[1]) / 300).toFixed(3); }); }
      else { const h0 = drag.H[drag.i][1], h1 = drag.H[drag.i + 1][1], s = h0 + h1, a = Math.max(110, Math.min(s - 110, h0 + d)); drag.H.forEach(([id, h], j) => { const w = st.w.find(q => q.id === id); if (w) w.v = Math.round(j === drag.i ? a : j === drag.i + 1 ? s - a : h); }); } ordnen(); return; }
    const kz = K * (X.zoom ? X.zoom() : 1), dx = (e.clientX - drag.sx) / kz, dy = (e.clientY - drag.sy) / kz, w = drag.w;
    if (!drag.los) { if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return; drag.los = zog = true; merke(); drag.auto = !drag.rs && !w.f; try { drag.el.setPointerCapture(drag.id); } catch {} drag.el.classList.add('zieht'); if (wandOn()) { const b = drag.el.getBoundingClientRect(), k = b.width / w.w || 1, z = Math.min(1, 460 / w.w, 330 / w.h); drag.el.style.transformOrigin = `${((drag.sx - b.left) / k).toFixed(1)}px ${((drag.sy - b.top) / k).toFixed(1)}px`; drag.el.style.transform = `scale(${z.toFixed(3)})`; waZugAn(w.id); drag.wa = true; } else w.f = 1; }
    if (drag.wa) { w.x = drag.x + dx; w.y = drag.y + dy; pos(w); const p = waZug(e.clientX, e.clientY); drag.el.classList.toggle('raus', !!X.ed && !p.da); if (X.ed && X.ed.zug) X.ed.zug(e, p.da); sync(); return; }
    if (drag.rs) { w.w = Math.max(150, Math.min(1600, drag.ww + dx)); w.h = Math.max(110, Math.min(900, drag.hh + dy)); }
    else if (X.ed) { w.x = Math.max(0, Math.min(1600 - w.w, drag.x + dx)); w.y = Math.max(0, Math.min(900 - w.h, drag.y + dy)); } else { w.x = Math.max(-w.w + 90, Math.min(1600 - 90, drag.x + dx)); w.y = Math.max(0, Math.min(900 - 44, drag.y + dy)); }
    ziel(drag.auto ? unter(w, e.clientX, e.clientY) : null); pos(w); sync();
  });
  // Auf ein anderes Werkzeug gezogen: Die beiden tauschen den Platz. Sonst bleibt es frei liegen, wo es losgelassen wurde
  const unter = (w, cx, cy) => st.w.find(q => { if (q === w || q.f || st.gross === q.id) return false; const b = q.el.getBoundingClientRect(); return cx > b.left && cx < b.right && cy > b.top && cy < b.bottom; }) || null;
  const ziel = q => ws.querySelectorAll('.tw').forEach(e => e.classList.toggle('ziel', !!q && e === q.el));
  const up = ev => { if (!drag) return; const d = drag; drag = null;
    if (d.gr) { ws.classList.remove('ruhig'); if (d.los) { ordnen(); save(); setTimeout(() => { zog = false; }, 60); } return; }
    if (d.wa) { const Z = waZugAus(), ab = ev && ev.type === 'pointercancel'; d.el.classList.remove('zieht', 'raus'); d.el.style.transform = d.el.style.transformOrigin = ''; if (X.ed && X.ed.zug) X.ed.zug(null); zog = true; setTimeout(() => { zog = false; }, 60); if (Z.z && !ab) st.w = waSetzen(st.w, d.w, Z.z); else if (X.ed && !ab) { remove(d.w); ordnen(); save(); sync(); if (X.ed.weg) X.ed.weg(); return; } else HIST.pop(); if (d.w.k === 'karte') d.w._ka = ''; ordnen(); if (X.ed) waehle(d.w.id); save(); sync(); return; } const zl = d.los && d.auto ? st.w.find(q => q.el.classList.contains('ziel')) : null; ziel(null); if (zl) { d.el.classList.remove('zieht'); d.w.f = 0; tausch(d.w, zl); waehle(''); ordnen(); save(); sync(); setTimeout(() => { zog = false; }, 60); return; } if (!d.draw && d.los) { d.el.classList.remove('zieht'); if (ws.lastElementChild !== d.el) { ws.appendChild(d.el); st.w = st.w.filter(x => x !== d.w).concat(d.w); } waehle(d.w.id); ordnen(); save(); setTimeout(() => { zog = false; }, 60); } sync(); };
  X.ov.addEventListener('pointerup', up); X.ov.addEventListener('pointercancel', up);
  // Mit Werkzeug „Timer“ gibt es nur diesen einen: Die Taste T, die Zeitknöpfe und „startet mit der Folie“ meinen ihn, der auf der Folie ist ausgeblendet
  const wTm = () => (st.on && (st.w.find(w => w.k === 'timer' && !w.zu) || st.w.find(w => w.k === 'timer'))) || null;
  const tun = (w, a, v) => {
    if (a === 'zu' && wandOn()) { waZeig(w, !!w.zu); return; } if (a === 'edit') { if (X.ed && X.ed.text) X.ed.text(w); return; }
    if (/^(x|gross|ein)$/.test(a)) merke();
    if (a === 'x') remove(w); else if (a === 'gross') { if (st.gross === w.id) { st.gross = ''; if (w.f && w._r) [w.x, w.y, w.w, w.h] = w._r; w._r = null; } else { const g = st.w.find(q => q.id === st.gross); if (g && g.f && g._r) { [g.x, g.y, g.w, g.h] = g._r; g._r = null; } st.gross = w.id; w._r = null; } } else if (a === 'ein') w.f = 0;
    else { if (KW[w.k].act) KW[w.k].act(w, R[w.id], a, v); if (X.ed && w.k === 'timer' && /^(set|adj)$/.test(a)) { if (X.ed.zeit && X.ed.zeit()) delete w.c.fest; else w.c.fest = true; } upd(w); kaBau(w); bed(w); grFit(w); }
    if (/^(x|gross|ein)$/.test(a)) ordnen(); save(); sync();
  };
  const kann = w => { const r = R[w.id]; return r.s < r.mx || r.p < r.n - 1; }, waZelle = (w, c, an) => { const r = R[w.id], T = r.tb = r.tb || [], i = T.indexOf(c); if (an == null) an = i < 0; if (an && i < 0) T.push(c); else if (!an && i >= 0) T.splice(i, 1); kaBau(w); sync(); };
  const waLaeuft = W => { const r = W.w.map(t => KST.get(t.i)).find(q => q && q.run && q.end > Date.now()); return r ? r.end : 0; };
  // Klicks: true = von der Tafel erledigt (kein Weiterblättern)
  const click = e => {
    const t = e.target;
    if (!mn.hidden && !t.closest('.pr-tmenu, [data-p="tools"]')) menu(false);
    if (t.closest('.pr-namen, .sz-dlg')) return true;
    { const s = t.closest('.pro-szn [data-twa]'); if (s) { menu(false); if (st.sz && +s.dataset.twa === X.idx()) szEnde(); else X.go(+s.dataset.twa); return true; } }
    { const s = t.closest(':is(.pr-teile,.prs-teile) [data-twz]'); if (s) { const w = st.w.find(q => q.pid === s.dataset.twz); if (w) waZeig(w, !!w.zu); return true; } if (t.closest('.pr-teile')) return true; }
    { const s = t.closest('.pro-szn [data-tsz]'); if (s) { menu(false); if (s.dataset.tsz === st.sz) szEnde(); else szene(s.dataset.tsz); return true; } }
    const pb = t.closest('[data-p="mode"], [data-p="tools"]');
    if (pb) { if (pb.dataset.p === 'mode') { setOn(!st.on); setPresMode(st.on ? 'tafel' : 'folien'); } else menu(mn.hidden); return true; }
    if (t.closest('.pr-tmenu')) {
      const a = t.closest('[data-tadd]'), g = t.closest('[data-tbg]');
      if (a && a.dataset.tadd === 'bild') { menu(false); if (e.isTrusted) bildWahl(null); }
      else if (a) { merke(); const w = add(a.dataset.tadd); ordnen(); menu(false); if (e.isTrusted) waehle(w.id); save(); sync(); if (w.k === 'text' && e.isTrusted) setTimeout(() => w.el.querySelector('.tw-tx').focus(), 30); }
      else if (g) { if (g.dataset.tbg === 'bild') { if (st.img) { st.bg = 'bild'; applyBg(); save(); sync(); } mn.querySelector('.tm-file').click(); } else { merke(); st.bg = g.dataset.tbg; applyBg(); save(); sync(); } }
      else if (t.closest('[data-tclear]')) { merke(); st.w.slice().forEach(remove); ordnen(); save(); sync(); menu(false); }
      else if (t.closest('[data-tdef]')) { merke(); st.w.slice().forEach(remove); defLayout().forEach(o => add(o.k, o)); ordnen(); save(); sync(); menu(false); }
      else if (t.closest('[data-tsz]')) { const id = t.closest('[data-tsz]').dataset.tsz; if (id === st.sz) szEnde(); else szene(id); menu(false); }
      else if (t.closest('[data-tszx]')) { szEnde(); menu(false); }
      else if (t.closest('[data-tszs]')) { menu(false); szDialog(X.ov, 'am-pc', szFrage(), szSichern); }
      else if (t.closest('[data-tein]')) { merke(); st.w.forEach(w => { w.f = 0; }); st.gross = ''; ordnen(); save(); sync(); menu(false); }
      else if (t.closest('[data-tundo]')) { zurueck(); ordnen(); save(); sync(); menu(false); }
      return true;
    }
    const go = t.closest('[data-tfl-go]'); if (go) { X.go(+go.dataset.tflGo); return true; }
    const wEl = t.closest('.tw'); if (!wEl) { if (!akt) return false; waehle(''); return !!t.closest('.pr-stage'); }
    if (zog) { zog = false; return true; }
    const w = wOf(wEl); if (!w) return true; if (wandOn() && !X.ed && w.k === 'karte' && !t.closest('.tw-c') && !(tippte && e.isTrusted)) { const ya = t.closest('[data-ya]'), tc = t.closest('[data-tc]'); if (ya) video(w, ya.dataset.ya); else if (t.closest('.pr-yt')) video(w); else if (tc) waZelle(w, tc.dataset.tc); else if (kann(w)) tun(w, 'vor'); return true; } const b = t.closest('[data-ta]'); if (tippte && e.isTrusted) { tippte = false; return true; }
    if (!b || b.tagName === 'INPUT' || b.isContentEditable) { if (e.isTrusted) waehle(w.id); return true; }
    if (e.isTrusted && !b.closest('.tw-v')) waehle(w.id); tun(w, b.dataset.ta, b.dataset.v); return true;
  };
  const keyIgnore = e => { const t = e.target; if (!t || !t.closest) return false; const inField = t.closest('.tw input, .tw textarea, .tw [contenteditable], .pr-tmenu, .pr-namen, .sz-dlg');
    if (inField && e.key === 'Escape') { const d = t.closest('.pr-namen, .sz-dlg'); if (d) d.remove(); t.blur && t.blur(); X.ov.focus(); e.preventDefault(); e.stopPropagation(); return true; } return !!inField; };
  // Takt: Timer, Uhr
  let lastMin = -1;
  const tick = setInterval(() => {
    let ch = false; const mm = new Date().getMinutes();
    st.w.forEach(w => { const r = R[w.id];
      if (w.k === 'timer' && r.run) { r.left = Math.max(0, Math.round((r.end - Date.now()) / 1000)); if (r.full >= 60 && r.left > 0 && r.left <= r.full * 0.3) { if (!r.lowRung && w.c.snd) tbSoft(); r.lowRung = true; } else if (r.left > r.full * 0.3) r.lowRung = false; if (r.left <= 0) { r.run = false; if (w.c.snd) tbChime(); } upd(w); bed(w); ch = true; }
      else if ((w.k === 'uhr' || w.k === 'plan') && mm !== lastMin) { upd(w); ch = true; } });
    if (WA) KST.forEach((r, i) => { if (r.run && r.end && r.end <= Date.now() && !st.w.some(w => w.pid === i)) { r.run = false; r.left = 0; tbChime(); ch = true; } });
    lastMin = mm; if (ch) sync();
  }, 250);
  // Folienwechsel: Leiste, Arbeitsform und Timerzeit der Aufgabe übernehmen
  let lastI = -1; const onSlide = i => {
    if (i !== lastI) { if (!st.fo && lastI >= 0) szEnde(); fuerFolie(i); } lastI = i; stripRender(i); const s = X.S[i]; const z = formJetzt(); const m2 = s ? prMin(s) : 0;
    st.w.forEach(w => { const r = R[w.id];
      if (w.k === 'symbol' && w.c.auto && z && w.c.v !== z) { w.c.v = z; upd(w); bed(w); }
      if (w.k === 'timer' && m2 && !w.c.fest && !r.run && (r.left === r.full || r.left <= 0) && r.full !== m2 * 60) { w.c.min = m2; r.full = r.left = m2 * 60; upd(w); bed(w); } });
    sync();
  };
  X.ov.classList.toggle('pr-tafel', st.on); X.ov.classList.toggle('pr-tos', os); tb.classList.toggle('tfl-os', os); applyBg(); modeBtn(); mnSz(); setTimeout(() => { ordnen(true); requestAnimationFrame(() => requestAnimationFrame(() => ws.classList.remove('ruhig'))); }, 0);
  const oxy = () => [SX + 800 * SL - 800, -93];
  return {
    slideTf: k => { if (!st.on) return `translate(-50%,-50%) scale(${k})`; const [x, y] = oxy(); return `translate(calc(-50% + ${(x * k).toFixed(2)}px), calc(-50% + ${(y * k).toFixed(2)}px)) scale(${(k * SL).toFixed(5)})`; },
    // Lage der Folie auf der Fläche 1600 × 900 (für Stift und Laser)
    lage: () => ({ s: SL, x: SX, y: 357 - 450 * SL }),
    place: k => { K = k; tb.style.transform = `translate(-50%,-50%) scale(${k})`; },
    // Klassenbildschirm: mit der zuletzt offenen Szene beginnen, in der Grundschule beim ersten Mal mit dem Morgenkreis
    start: () => { const s = L && L.sz != null ? L.sz : os ? '' : 'morgen'; if (s && szenen().some(x => x.id === s)) szene(s, true); },
    placeAw, mirror, click, keyIgnore, hat: k => st.on && st.w.some(w => w.k === k), ohneF: () => st.on && !st.fo && !WA, vor: waVor, zur: waZur, zuL: () => waZu().map(w => waName(w, kVon(w))), video: e => { const w = wOf(e.target); if (!w || w.k !== 'karte') return false; const a = e.target.closest('[data-ya]'); return video(w, a ? a.dataset.ya : ''); }, wandNeu: () => { if (wandOn()) { st.w.forEach(w => { w._ka = ''; }); ordnen(); } }, teile: () => (wandOn() ? waReihe(X.S[X.idx()].W.t, st.w.map(w => w.pid)).map(i => st.w.find(w => w.pid === i)).filter(Boolean).map(w => ({ i: w.pid, k: w.k, an: !w.zu, art: (kVon(w) || {}).art || '', n: waName(w, kVon(w)) })) : []), zelle: (bid, c, on) => { const w = st.w.find(q => q.k === 'karte' && q.el.querySelector(`[data-tbid="${bid}"]`)); if (!w || c === '*') return false; waZelle(w, c, on); return true; },
    // Bauen (015e): Vorrat über die Wand ziehen, ablegen, einzelnes Teil nach seiner Kennung
    gast: (mass, x, y) => { if (!ZI) waZugAn('gast', mass); return waZug(x, y).da; }, gastWeg: () => { if (ZI) { waZugAus(); ordnen(); } }, gastFest: (k, c, alt) => { const Z = waZugAus(); if (!Z || !Z.z) { ordnen(); return null; } merke(); let w = alt && st.w.find(q => q.pid === alt); if (w) st.w = waSetzen(st.w, w, Z.z); else w = add(k, { c, z: Z.z }); ordnen(); save(); sync(); return w; }, zieht: () => !!drag, anfang: an => { VA = an; ordnen(); }, dazu: (k, c) => { merke(); const w = add(k, { c }); ordnen(); save(); sync(); return w; }, platz: id => { const w = st.w.find(q => q.id === id); return w ? w.el.getBoundingClientRect() : null; }, teil: i => st.w.find(w => w.pid === i) || null, waehle, akt: () => { const w = st.w.find(q => q.id === akt); return w ? w.pid : ''; }, rueck, gleich, wt: () => !!wTm(), tm: (a, v) => { const w = wTm(); if (w) tun(w, a, v); }, los: () => { const w = wTm(), k = 'los' + X.idx(); if (!w || FM.has(k)) return; FM.set(k, 1); if (!R[w.id].run) tun(w, 'go'); }, folie: szEnde, sz: () => st.sz, zu: () => { const d = X.ov.querySelector('.pr-namen, .sz-dlg'); if (d) { d.remove(); return true; } if (!mn.hidden) { menu(false); return true; } if (akt) { waehle(''); return true; } return false; }, slide: onSlide, isOn: () => st.on,
    // Momentaufnahme der Tafelansicht für das Companion-Gerät (ohne Bedienelemente, eigenes Hintergrundbild nicht mitgeschickt)
    snap: ohneNamen => { if (!st.on) return null; const t = tb.cloneNode(true), [ox, oy] = [sxZ + 800 * slZ - 800, -93];
      t.querySelectorAll('[contenteditable]').forEach(e => e.removeAttribute('contenteditable')); t.querySelectorAll('.tw-ctl,.wa-platz,.wa-gr').forEach(e => e.remove()); t.querySelectorAll('.tw-karte').forEach(e => { e.querySelector('.tw-v').innerHTML = ''; delete e.dataset.halt; }); t.querySelectorAll('canvas').forEach(e => e.remove()); t.querySelectorAll('img[data-bild]').forEach(e => e.removeAttribute('src')); t.querySelectorAll('.zieht,.akt').forEach(e => e.classList.remove('zieht', 'akt')); t.querySelectorAll('.tw').forEach(e => e.removeAttribute('tabindex')); t.querySelector('.tfl-ws').classList.remove('ruhig', 'maus');
      if (ohneNamen) t.querySelectorAll('.tw-nm b:not(.sm), .tw-gr span').forEach(e => { e.textContent = '•••'; });
      // Laufende Uhren zählt das Gerät selbst weiter: So muss nicht jede Sekunde etwas hinübergehen
      t.querySelectorAll('.tw-timer .tw-v, .tw-uhr .tw-v').forEach(e => { e.innerHTML = ''; });
      return { cls: t.className, html: t.innerHTML, bg: st.bg === 'bild' ? TB_BG.papier.c : bgCss(), os, ox, oy, sk: slZ, fo: st.fo, sa: st.sz, sz: szenen().map(s => ({ id: s.id, l: s.l, ic: s.ic })), fr: szFrage(), zur: letzt ? TW_KINDS[letzt.k].t : '', un: HIST.length ? 1 : 0, la: twLautOn() ? 1 : 0, bgk: st.bg, bgb: hgKenn(), tw: st.w.map(w => ({ id: w.id, k: w.k, c: w.c, r: stand(w), g: st.gross === w.id ? 1 : 0, f: w.f, ...(wandOn() ? { p: w.pid, z: w.zu ? 1 : 0, n: waName(w, kVon(w)) } : {}) })), ...(WA ? { wa: X.S.map(s => ({ id: s.W.id, l: s.W.l, ic: s.W.ic, n: s.W.w.length, t: waLaeuft(s.W) })), jz: Date.now(), wi: wandOn() || st.sz ? X.idx() : -1, wt: wandOn() ? waReihe(X.S[X.idx()].W.t, st.w.map(w => w.pid)) : [] } : {}) }; },
    // Nur echte Änderungen zählen, nicht das Weiterlaufen des Timers
    snapKey: s => s.cls + s.bg + s.html + s.sk + s.fo + s.zur + s.sa + s.un + s.la + s.bgk + s.bgb + JSON.stringify([s.sz, s.fr, s.wa, s.wi, s.wt]) + JSON.stringify(s.tw.map(w => (w.k === 'timer' && w.r.u ? { ...w, r: { ...w.r, l: 0 } } : w))),
    // Bedienung vom Companion-Gerät: Tippen auf ein Bedienelement, Werte setzen, Werkzeuge verschieben
    remote: m => {
      const SEL = /^(\[data-tw="tw\d{1,4}"\] )?\[data-(ta|tfl-go|tadd|tbg|tsz|p)="[\w-]{1,24}"\](\[data-v="[\w.#-]{1,24}"\])?$|^\[data-(tclear|tdef|tein|tundo|tszx)\]$/;
      if (m.t === 'tfc' || m.t === 'tfv') { const sel = String(m.sel || ''); if (!SEL.test(sel)) return false;
        const e = /^\[data-p=/.test(sel) ? X.ov.querySelector(sel) : /^\[data-(tadd|tbg|tsz|tszx|tclear|tdef|tein|tundo)/.test(sel) ? mn.querySelector(sel) : tb.querySelector(sel); if (!e) return false;
        if (m.t === 'tfc') { if (/^\[data-tbg="bild"\]$/.test(sel) || /\[data-ta="(list|pled|neu)"\]|data-tadd="bild"/.test(sel)) return false; zog = tippte = false; e.click(); return true; }
        const v = String(m.v == null ? '' : m.v).slice(0, 2000);
        if (e.isContentEditable || e.classList.contains('tw-tx')) { e.innerText = v; e.dispatchEvent(new Event('input', { bubbles: true })); }
        else if (e.tagName === 'INPUT') { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }
        return true; }
      // Direkt im Bild: dazunehmen, tauschen, Zeit am Rad stellen, rückgängig
      if (m.t === 'tfa') { const o = String(m.o || ''), w = st.w.find(x => x.id === m.id);
        if (o === 'rueck') return rueck(); if (o === 'bild') { const id = String(m.b || ''); if (!TWB.has(id)) return false; if (m.hg) hgBild(id); else bildDazu(id, w || null); return true; }
        if (o === 'teil') { const q = st.w.find(x => x.pid === String(m.p || '')); return q ? waZeig(q, !!m.v) : false; } if (o === 'reihe' && Array.isArray(m.L) && wandOn()) { const L2 = m.L.map(String).filter(x => /^[\w-]{1,24}$/.test(x)).slice(0, 20); X.S[X.idx()].W.t = L2; if (WA.reihe) WA.reihe(X.S[X.idx()].id, L2); sync(); return true; } if (o === 'yt') { const q = st.w.find(x => x.pid === String(m.p || '')); return q ? video(q, String(m.v || '')) : false; }
        if (o === 'dazu') { if (!TW_KINDS[m.k] || m.k === 'bild') return false; merke(); add(m.k); ordnen(); save(); sync(); return true; }
        if (!w) return false;
        if (o === 'tausch') { const q = st.w.find(x => x.id === m.mit); if (!q || q === w || w.f || q.f) return false; merke(); if (wandOn()) waTausch(w, q); else tausch(w, q); st.gross = ''; ordnen(); save(); sync(); return true; }
        if (w.k === 'timer' && (o === 'dreh' || o === 'stell')) { const r = R[w.id], v = Math.max(1, Math.min(60, Math.round(+m.v || 0))); clearTimeout(r.drT); if (o === 'dreh') { r.dreh = v; r.drT = setTimeout(() => { r.dreh = 0; upd(w); sync(); }, 5000); upd(w); mirror(); return false; }
          const lief = r.run; r.dreh = 0; KW.timer.act(w, r, 'set', v); if (lief) KW.timer.act(w, r, 'go'); upd(w); bed(w); save(); sync(); return true; }
        return false; }
      if (m.t === 'tfd') { const w = st.w.find(x => x.id === m.id); if (!w || wandOn()) return false; merke(); const n = (v, a, b) => Math.max(a, Math.min(b, +v || 0)); w.f = 1;
        if (m.w != null) { w.w = n(m.w, 150, 1600); w.h = n(m.h, 110, 900); } if (m.x != null) { w.x = n(m.x, -w.w + 90, 1600 - 90); w.y = n(m.y, 0, 900 - 44); }
        ws.appendChild(w.el); st.w = st.w.filter(x => x !== w).concat(w); ordnen(); save(); sync(); return true; }
      if (m.t === 'tfs') { szSichern({ a: ['neu', 'ueber', 'weg'].includes(m.a) ? m.a : 'neu', l: String(m.l || ''), ic: String(m.ic || ''), los: !!m.los }); return true; }
      if (m.t === 'tfp') { plSetz(m.W); return true; }
      if (m.t === 'tfn') { nameSetz(Array.isArray(m.L) ? m.L.slice(0, 60) : []); save(); sync(); return true; }
      return false;
    },
    namen: names, plan: () => plVon(kid),
    // Folien-Editor: andere Werkzeuge gleiten an ihren Platz; beim ersten Mal stehen sie gleich da
    wand: i => { const erst = ws.classList.contains('ruhig'); if (st.fk) { st.fk = ''; ZI = null; } waAuf(i); const g = (lsGet('abw.tafel') || {})[kid]; if (g && (TB_BG[g.bg] || g.bg === 'bild' && st.img) && g.bg !== st.bg) { st.bg = g.bg; applyBg(); } if (erst) ordnen(); },
    neu: (W, i) => { const erst = ws.classList.contains('ruhig'); waehle(''); HIST.length = 0; letzt = null; besetze(W); lastI = -1; onSlide(i); const g = (lsGet('abw.tafel') || {})[kid]; if (g && (TB_BG[g.bg] || g.bg === 'bild' && st.img) && g.bg !== st.bg) { st.bg = g.bg; applyBg(); } ordnen(erst); },
    alle, bg: () => st.bg, weg: () => { const w = st.w.find(q => q.id === akt); if (w) tun(w, 'x'); }, hg: k => { if (k === 'bild') { if (st.img) { st.bg = 'bild'; applyBg(); save(); } mn.querySelector('.tm-file').click(); } else if (TB_BG[k]) { st.bg = k; applyBg(); save(); } },
    destroy: () => { clearInterval(tick); if (WA) st.w.forEach(videoAus); document.removeEventListener('paste', einf); cancelAnimationFrame(slR); st.w.forEach(w => { if (KW[w.k].stop) KW[w.k].stop(w, R[w.id]); }); if (!X.ed) save(); }
  };
}
