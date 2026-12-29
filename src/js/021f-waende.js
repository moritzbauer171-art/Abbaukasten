/* ================= Wände: der Klassenbildschirm einer Stunde, selbst gebaut =================
   Je Klasse entschieden (klasse.zg, siehe 066): Folien entstehen von selbst, oder die Lehrkraft baut Wände aus dem, was in der Stunde steckt.
   state.sheet.waende = [{ id, l, ic, w: [Teil], t: [Reihenfolge der Tasten am iPad] }]
   Teil = { i, k, c, sp, b, v, zu }: k = 'karte' (Inhalt der Stunde, c.r sagt welcher) oder ein Werkzeug aus TW_KINDS; sp = Spalte (−1 = Kopfzeile),
   b = Breite der Spalte und v = Höhe darin, falls von Hand gestellt; zu = am Anfang verdeckt.
   Karten zeigen immer den Stand des Arbeitsblatts: Gespeichert ist nur, welcher Baustein gemeint ist. */
const WA_MAX = 8, WA_TEILE = 14, WA_SP = 5, WA_JE = 5;
const WA_REF = /^(?:titel|frage|qr(?::[\w-]{1,40})?|b:[\w-]{1,40}|t:[\w-]{1,40}:[\w-]{1,24})$/;
const zeigAls = kl => (KL(kl).zg === 'wand' ? 'wand' : 'folien'), wandAn = () => !!state.sheet && zeigAls(state.sheet.klasse) === 'wand';
const waSoz = k => (SOZ[k] ? k : '');
// Stunden werden geteilt: Es kommt nur durch, was hier steht
function waTeil(o, n) {
  if (!o || typeof o !== 'object') return null; let c; const z = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
  if (o.k === 'karte') { const r = String(o.c && o.c.r || ''); if (!WA_REF.test(r)) return null; c = { r }; } else if (WZ_C[o.k]) c = wzC(o.k, o.c); else return null;
  return { i: /^[\w-]{1,24}$/.test(String(o.i || '')) ? String(o.i) : 'p' + n, k: o.k, c, sp: Math.round(z(o.sp, -1, WA_SP - 1)), ...(+o.b > 0 ? { b: +z(o.b, .2, 20).toFixed(3) } : {}), ...(+o.v > 0 ? { v: Math.round(z(o.v, 40, 1200)) } : {}), ...(o.zu ? { zu: 1 } : {}) };
}
function waNorm(w, n) {
  if (!w || typeof w !== 'object') return null; const T = (Array.isArray(w.w) ? w.w : []).slice(0, WA_TEILE).map(waTeil).filter(Boolean), da = new Set(); T.forEach((t, j) => { if (da.has(t.i)) t.i = 'q' + j + uid().slice(0, 4); da.add(t.i); });
  return { id: /^[\w-]{1,24}$/.test(String(w.id || '')) ? String(w.id) : 'w' + n, l: String(w.l || '').trim().slice(0, 24) || 'Wand ' + (n + 1), ic: SZ_IC[w.ic] ? w.ic : 'stern', w: waSpalten(T), ...(Array.isArray(w.t) ? { t: w.t.map(String).filter(x => /^[\w-]{1,24}$/.test(x)).slice(0, 20) } : {}) };
}
// Spalten lückenlos zählen (Kopfzeile bleibt −1)
function waSpalten(T) { const S = [...new Set(T.filter(t => t.sp >= 0).map(t => t.sp))].sort((a, b) => a - b); T.forEach(t => { if (t.sp >= 0) t.sp = S.indexOf(t.sp); }); return T; }
const waListe = (sh = state.sheet) => (sh && Array.isArray(sh.waende) ? sh.waende : []).slice(0, WA_MAX).map(waNorm).filter(Boolean);
const waNeu = (l, ic, w = []) => ({ id: 'w' + uid(), l, ic, w });

/* ---------- Karten: alles, was in der Stunde steckt, als Folienstück ---------- */
let WA_ALLE = false; // an: presSlidesAB liefert auch Bausteine, die nicht für die Folien ausgewählt sind
const waKurz = (x, n = 90) => { const p = plainText(tfStr(x)).replace(/\s+/g, ' ').trim(); return p.length > n ? p.slice(0, n - 1).replace(/\s+\S*$/, '') + ' …' : p; };
const WA_KIND = { mat: 'Material', tafel: 'Tafelbild', quote: 'Zitat', image: 'Bild', chat: 'Chat', table: 'Tabelle', phr: 'Formulierungshilfen', qr: 'QR-Code', title: 'Titel' };
// Bezeichnung und erste Worte einer Karte
function waSchild(s) {
  const b = s.b || {}, m = state.sheet.meta;
  if (s.k === 'tasks') { const x = s.items[0]; return s.items.length > 1 ? [tbStripLab(s), waKurz(s.items.map(y => plainText(tfStr(y.it.text))).join(' · '))] : [itPh(x.it) === 'ha' ? 'Hausaufgabe' : x.rkn ? 'Raketenaufgabe' : x.no ? 'Aufgabe ' + x.no + (x.wx || '') : 'Auftrag', waKurz(x.it.text)]; }
  if (b.id === 'wa-frage') return ['Stundenfrage', waKurz(m.frage)]; if (s.k === 'mat') return [s.tag || 'Material', waKurz(matTitle(b)) || waKurz(b.text)]; if (s.k === 'info') return [b.kind && b.kind !== '-' ? b.kind : 'Kasten', waKurz(b.title) || waKurz(b.text)];
  if (s.k === 'match') return [b.sort ? 'Sortieren' : 'Zuordnen', waKurz(b.title)]; if (s.k === 'title') return ['Titel', waKurz(titelEcht(m) || '')];
  if (s.k === 'step') return [{ video: 'Video', quiz: 'Quiz', zitat: 'Zitat', bild: 'Bild', bilder: 'Bilder', frage: 'Stundenfrage', tab: 'Tabelle' }[s.fol] || waKurz(b.head, 40) || 'Text', waKurz(tfStr(b.cap).trim() || tfStr(b.text).trim() || tfStr(b.quote).trim() || (s.fol === 'text' ? '' : b.head) || '')];
  return [WA_KIND[s.k] || 'Baustein', waKurz(b.title || b.caption || b.text || '')];
}
// { L: Karten in der Reihenfolge der Stunde, M: Kennung → Karte }. Eine Karte hat mehrere S, wenn sie Seiten hat (langes Material, Quizfragen)
// ed: im Editor, dort sind auch eigene Karten dabei, in denen noch nichts steht
function waKarten(ed) {
  const L = [], M = new Map(), P = state.sheet, e0 = PP.edit; if (!P) return { L, M };
  const neu = (r, s, o = {}) => { const [l, t] = waSchild(s), K = { r, l, t, art: s.k, S: [s], soz: s.k === 'tasks' ? tsSoz(s) : waSoz(s.b && s.b.soz), min: prMin(s), kinder: [], ...o }; M.set(r, K); return K; };
  L.push(neu('titel', { k: 'title' })); if (tfStr(P.meta.frage).trim()) L.push(neu('frage', { k: 'info', b: { id: 'wa-frage', type: 'info', kind: '-', get text() { return P.meta.frage; } } }));
  WA_ALLE = true; PP.edit = !!ed;
  try {
    stABs().forEach(A => withAB(A.k, () => {
      const m = state.sheet.meta, ab = P.abs ? abLabel(m, A.k) : '';
      presSlidesAB(new Set(), '', P.abs ? A.id : '').forEach(s => {
        if (s.k === 'qr') { L.push(neu(P.abs ? 'qr:' + A.id : 'qr', s, { ab })); return; } const bid = s.bid || s.b && s.b.id; if (!bid) return; const r = 'b:' + bid, da = M.get(r); if (da) { da.S.push(s); return; }
        const K = neu(r, s, { ab, bid }); L.push(K); if (s.k !== 'tasks') return;
        s.items.forEach(x => { const b = ppAnyBlock(x.bid), i = b ? b.items.indexOf(x.it) : -1; if (i < 0) return; const q = neu(`t:${x.bid}:${/^[\w-]{1,24}$/.test(x.it.wid || '') ? x.it.wid : i}`, presTaskSlide([x], x.bid, m), { ab, bid: x.bid, item: i, mit: r }); M.set(`t:${x.bid}:${i}`, q); if (s.items.length > 1) K.kinder.push(q); else { M.set(r, q); L[L.length - 1] = q; } });
      });
    }));
  } catch (e) { console.error(e); } finally { WA_ALLE = false; PP.edit = e0; }
  // Text mit Zeilennummern behält auf voller Breite die Zeilen des Blatts; in einer schmalen Karte wäre er winzig, dort fließt er neu und groß (F)
  L.forEach(K => { const s = K.S[0]; if (K.art !== 'mat' || s.fl || s.poem) return; const T = presFliess(K.S.flatMap(x => x.lines), 640); K.F = T.map((l, i) => ({ ...s, lines: l, part: i + 1, of: T.length, fl: true })); }); return { L, M };
}
// Beim Ablegen bekommt eine einzelne Aufgabe eine feste Kennung, damit sie auch nach dem Umsortieren gefunden wird
function waFest(K) { if (K.item == null) return K.r; const b = ppAnyBlock(K.bid), it = b && b.items[K.item]; if (!it) return K.r; if (!/^[\w-]{1,24}$/.test(it.wid || '')) it.wid = 'i' + uid(); return `t:${K.bid}:${it.wid}`; }
const waLang = K => { const s = K.S[0], b = s.b || {}; return s.k === 'tasks' ? s.items.reduce((n, x) => n + plainText(tfStr(x.it.text)).length + 40, 0) : s.k === 'mat' ? s.lines.reduce((n, l) => n + l.t.length, 0) : plainText(tfStr(b.text) + ' ' + tfStr(b.text2) + ' ' + tfStr(b.quote)).length; };
const waSeiten = (K, w) => (K.F && w < 1200 ? K.F : K.S);
// Eigener Text, der nur aus einer Überschrift besteht („Denk an die Hausaufgabe“): groß in die Mitte wie die Stundenfrage, nicht klein an den Rand
const waNurKopf = s => s.k === 'step' && s.fol === 'text' && !!tfStr(s.b.head).trim() && !tfStr(s.b.text).trim() && !(s.b.fimg && s.b.fimg.src) && !s.b.exit;
// Karte in den Kasten w × h setzen. Zurück kommt, wie viele Schritte noch verdeckt sein können
function waKarteBau(v, K, w, h, p = 0, st = 0) {
  const Q = waSeiten(K, w), s0 = Q[Math.min(p, Q.length - 1)], kopf = waNurKopf(s0), s = kopf ? { k: 'info', b: { id: s0.b.id, type: 'info', kind: '-', text: s0.b.head } } : s0, z = Math.max(.5, Math.min(1, w / 640, h / 250)), W = Math.round(w / z), H = Math.round(h / z);
  v.innerHTML = `<div class="wk${H < 330 ? ' flach' : ''}${K.r === 'frage' || kopf ? ' frage' : ''}" style="--z:${z.toFixed(4)}"><div class="pr-slide pr-k-${s.k}" style="width:${W}px;height:${H}px;transform:scale(${z.toFixed(4)})">${presSlideHTML(s, [])}</div>${Q.length > 1 ? `<span class="wk-s">${Math.min(p, Q.length - 1) + 1} von ${Q.length}</span>` : ''}</div>`;
  const sl = v.querySelector('.pr-slide'), k = sl.querySelector('.pr-kick'), t = sl.querySelector('.pr-ttl'), top = sl.querySelector('.pr-top'); if (top && !top.textContent.trim()) top.remove(); if (s.k === 'tasks' && k && t && k.textContent.trim()) { t.innerHTML = k.innerHTML; k.remove(); } sl.querySelectorAll('.pr-pop,.pr-accent').forEach(e => e.remove());
  try { prFit(sl, s); tfDraw(sl); } catch (e) { console.error(e); }
  const S = [...sl.querySelectorAll('[data-st]')]; S.forEach(e => e.classList.toggle('tf-hid', +e.dataset.st > st)); const f = sl.querySelector('.pr-fit'); return { mx: Math.max(0, ...S.map(e => +e.dataset.st || 0)), fs: f && f.style.fontSize ? parseFloat(f.style.fontSize) * z : 0 };
}

/* ---------- Anordnung: Spalten nebeneinander, darin Teile untereinander, darüber auf Wunsch eine Kopfzeile. Nichts überdeckt sich, die Wand ist immer gefüllt ---------- */
// Wie viel Platz ein Teil von sich aus möchte: nb = Breite im Verhältnis, nh = Höhe, kl = kleines Werkzeug mit Obergrenze
function waMass(o, K) {
  if (o.k !== 'karte') { const [, h, breit, g] = TW_MASS[o.k] || [170, 280]; return { nb: g || (breit ? 1.25 : .7), nh: h, kl: !breit && !g, kopf: 180 }; }
  if (!K) return { nb: 1, nh: 300 }; const n = waLang(K), a = K.art, one = a === 'tasks' && K.S[0].items.length === 1;
  const nb = a === 'mat' ? (K.S[0].poem ? 1.15 : 1.6) : a === 'tasks' ? (one ? 1.15 : 1.4) : a === 'tafel' || a === 'table' ? 1.6 : a === 'image' ? 1.25 : a === 'title' ? 1.5 : a === 'qr' ? .65 : a === 'step' ? (['zwei', 'vgl', 'tab', 'bilder', 'video'].includes(K.S[0].fol) ? 1.6 : 1.3) : 1.15;
  const nh = a === 'image' || a === 'qr' ? 420 : a === 'mat' || a === 'tafel' || a === 'table' ? 700 : a === 'title' ? 240 : Math.max(210, Math.min(640, 170 + n * 1.5)); return { nb, nh, kopf: a === 'title' || K.r === 'frage' ? 150 : 240 };
}
// Platz verteilen: jeder nach seinem Gewicht, keiner über seine Obergrenze
const waTeilen = (L, platz) => { let offen = L.slice(), rest = platz; while (offen.length) { const s = offen.reduce((a, o) => a + o.g, 0), zu = offen.filter(o => rest * o.g / s > o.max + .5); if (!zu.length) { offen.forEach(o => { o.z = rest * o.g / s; }); break; } zu.forEach(o => { o.z = o.max; }); rest -= zu.reduce((a, o) => a + o.max, 0); offen = offen.filter(o => !zu.includes(o)); } return L; };
// L = [{ id, sp, b, v, nb, nh, kl, kopf }]. P: Kennung → [x, y, w, h]; C: Spalten mit Lage, für das Ziehen
function waOrdnung(L) {
  const G = 18, X0 = 24, B = 1552, P = {}, C = []; let y0 = 24; const sp = L.filter(o => o.sp >= 0), kopf = sp.length ? L.filter(o => o.sp < 0) : []; if (!L.length) return { P, C, y0 };
  if (kopf.length) { const h = Math.min(340, Math.max(...kopf.map(o => o.v || o.kopf || 180))), T = waTeilen(kopf.map(o => ({ id: o.id, g: o.b || o.nb || 1, max: 9999 })), B - (kopf.length - 1) * G); let x = X0; T.forEach(t => { P[t.id] = [x, y0, t.z, h]; x += t.z + G; }); y0 += h + G; }
  const nurK = L.every(o => o.kl), D = 876 - y0; (sp.length ? sp : L).forEach(o => { const s = Math.max(0, o.sp); let c = C.find(q => q.sp === s); if (!c) C.push(c = { sp: s, L: [] }); c.L.push(o); }); C.sort((a, b) => a.sp - b.sp);
  C.forEach(c => { const hand = c.L.find(o => o.b); c.g = hand ? hand.b : Math.max(...c.L.map(o => o.nb)); c.max = c.L.every(o => o.kl) && !hand ? (nurK ? 640 : 400) : 9999; });
  waTeilen(C, B - (C.length - 1) * G); let x = X0 + Math.max(0, (B - C.reduce((a, c) => a + c.z, 0) - (C.length - 1) * G) / 2);
  C.forEach(c => { c.x = x; c.w = c.z; x += c.w + G; const hand = c.L.some(o => o.v), H = D - (c.L.length - 1) * G; const T = waTeilen(c.L.map(o => ({ id: o.id, g: o.v || o.nh || 300, max: o.kl && !hand ? Math.min(c.w * 1.12, (o.nh || 300) * 1.9) : 9999 })), H), sum = T.reduce((a, t) => a + t.z, 0); let y = y0 + (nurK ? Math.max(0, (H - sum) / 2) : 0); c.P = T.map(t => { P[t.id] = [c.x, y, c.w, t.z]; const q = { id: t.id, y, h: t.z }; y += t.z + G; return q; }); });
  return { P, C, y0, kopf: kopf.map(o => o.id) };
}
/* Wohin fällt ein Teil, das über (x, y) losgelassen wird? Gerechnet wird mit der Wand ohne dieses Teil, darum flattert nichts.
   { sp, neu: neue Spalte an dieser Stelle, vor: Teil, vor dem es steht (sonst ans Ende) } */
function waZiel(O, L, x, y, id) {
  const ist = L.filter(o => o.id !== id); if (!ist.length) return { sp: 0, neu: true, vor: '' };
  if (y < (O.kopf && O.kopf.length ? O.y0 - 9 : 58)) { const v = (O.kopf || []).find(k => { const p = O.P[k]; return x < p[0] + p[2] / 2; }); if ((O.kopf || []).length < 4 && O.C.length) return { sp: -1, vor: v || '' }; }
  const C = O.C; if (!C.length) return { sp: 0, neu: true, vor: '' }; let j = C.findIndex(c => x < c.x + c.w + 9); if (j < 0) j = C.length - 1; const c = C[j], rand = Math.min(150, c.w * .26), voll = C.length >= WA_SP, u = c.P[c.P.length - 1];
  // Freier Platz unter kleinen Werkzeugen: gemeint ist „darunter“, auch nah am Rand
  if (u && y > u.y + u.h && c.L.length < WA_JE) return { sp: c.sp, vor: '' };
  if (!voll && (x < c.x + rand || c.L.length >= WA_JE && x < c.x + c.w / 2)) return { sp: c.sp, neu: true, vor: '' }; if (!voll && (x > c.x + c.w - rand || c.L.length >= WA_JE)) return { sp: c.sp + 1, neu: true, vor: '' };
  const v = c.P.find(q => y < q.y + q.h / 2); return { sp: c.sp, vor: v ? v.id : '' };
}
// Teil o an das Ziel z setzen; L ist die ganze Wand (auch Verdecktes). Reihenfolge in der Liste = Reihenfolge in der Spalte
function waSetzen(L, o, z) {
  const R = L.filter(q => q !== o), alt = o.sp; if (z.neu) { R.forEach(q => { if (q.sp >= z.sp) q.sp++; }); delete o.b; delete o.v; } else if (z.sp !== alt || z.sp < 0) { delete o.b; delete o.v; if (z.sp >= 0) R.forEach(q => { if (q.sp === z.sp) delete q.v; }); }
  o.sp = z.sp; const i = z.vor ? R.findIndex(q => q.id === z.vor) : -1; if (i >= 0) R.splice(i, 0, o); else R.push(o); return waSpalten(R);
}
/* Ein Klick statt Ziehen: Aufgaben sammeln sich in einer Spalte, Texte und Bilder bekommen eine eigene, kleine Werkzeuge stehen rechts übereinander */
function waPlatz(L, o, M) {
  const art = q => (q.k === 'karte' ? (M(q.c.r) || {}).art || '' : ''), kl = q => waMass(q, q.k === 'karte' ? M(q.c.r) : null).kl, S = []; L.forEach(q => { if (q.sp >= 0) (S[q.sp] = S[q.sp] || []).push(q); }); const n = S.length, voll = n >= WA_SP, wenig = f => S.map((c, i) => ({ c, i })).filter(q => f(q.c) && q.c.length < 4).sort((a, b) => a.c.length - b.c.length)[0];
  if (o.k === 'karte' && (o.c.r === 'titel' || o.c.r === 'frage')) return { sp: -1, vor: '' }; if (!n) return { sp: 0, neu: true, vor: '' };
  if (kl(o)) { const q = S.map((c, i) => ({ c, i })).filter(x => x.c.every(kl) && x.c.length < 3).pop(); return q ? { sp: q.i, vor: '' } : voll ? { sp: (wenig(() => true) || { i: n - 1 }).i, vor: '' } : { sp: n, neu: true, vor: '' }; }
  const inh = S.filter(c => !c.every(kl)).length, rechts = () => { let i = n; while (i > 0 && S[i - 1].every(kl)) i--; return i; };
  if (art(o) === 'tasks') { const q = wenig(c => c.some(x => art(x) === 'tasks')); if (q) return { sp: q.i, vor: '' }; } else if (inh && ['mat', 'image', 'tafel', 'table'].includes(art(o))) { const i = S.findIndex(c => c.some(x => art(x) === 'tasks')); if (i >= 0 && !voll && inh < 3) return { sp: i, neu: true, vor: '' }; }
  if (!voll && inh < 3) return { sp: rechts(), neu: true, vor: '' }; const q = wenig(c => !c.every(kl)) || wenig(() => true); return q ? { sp: q.i, vor: '' } : { sp: n - 1, vor: '' };
}
// Reihenfolge der Tasten: erst die selbst gewählte, dann, was neu dazukam
const waReihe = (t, P) => { const T = (t || []).filter(x => P.includes(x)); return [...T, ...P.filter(x => !T.includes(x))]; };
// Bild der Taste: Werkzeuge haben ihr Zeichen, Karten je nach Inhalt eines
const waTic = x => (x.k !== 'karte' ? x.k : ({ tasks: 'k-aufg', mat: 'k-text', image: 'k-bild', step: 'k-eigen', info: 'k-kasten', quote: 'k-zitat', table: 'k-tab', tafel: 'k-tafel', phr: 'k-text', match: 'k-tab', chat: 'k-zitat', title: 'k-titel', frage: 'k-frage', qr: 'qr' })[x.art] || 'k-text');
// Name eines Teils auf Tasten und Knöpfen: [Bezeichnung, erste Worte]
const waName = (w, K) => (w.k === 'karte' ? (K ? [K.l, K.t] : ['Karte', '']) : w.k === 'text' ? ['Notiz', waKurz(rtEsc(w.c.t || ''), 60)] : [TW_KINDS[w.k].t, '']);
// Sozialform der Wand für das Werkzeug „Arbeitsform“ auf Automatisch: die der zuletzt gezeigten Aufgabe
const waForm = (T, M) => { const A = T.filter(t => t.k === 'karte').map(t => M(t.c.r)).filter(Boolean), a = A.filter(K => K.art === 'tasks').pop(); return a ? a.soz || (a.S[0].items.map(x => x.it.soz).find(k => SOZ[k]) || 'ea') : A.some(K => K.soz) ? A.filter(K => K.soz).pop().soz : 'pl'; };

/* ---------- Vorschlag: aus dem Ablauf der Stunde werden Wände, je Phase eine ---------- */
function waVorschlag(K = waKarten()) {
  const W = [], M = r => K.M.get(r), teil = (w, k, c, x = {}) => { if (w.w.length >= WA_TEILE) return; const o = { id: 'p' + uid(), i: 'p' + uid(), k, c, sp: 0, ...x }; w.w = waSetzen(w.w, o, waPlatz(w.w, o, M)); }, karte = (w, k, x) => teil(w, 'karte', { r: k.r }, x);
  const wz = (w, min) => { teil(w, 'symbol', { auto: true }); if (min) teil(w, 'timer', { min, snd: true, art: isGS() ? 's' : 'r' }); };
  const B = K.L.filter(k => k.bid), T = B.filter(k => k.art === 'tasks'), vor = []; let w = null; const erst = B.findIndex(k => k.art === 'tasks'), st = B.filter(k => k.art === 'step');
  const ein = B.filter((k, i) => k.art === 'step' ? itPh(k.S[0].b) !== 'sich' && (erst < 0 || i < erst) : ['quote', 'image'].includes(k.art) && (erst < 0 || i < erst)).slice(0, 3), sich = st.filter(k => !ein.includes(k));
  if (ein.length || M('frage')) { w = waNeu('Einstieg', 'sprech'); ein.forEach(k => karte(w, k)); if (M('frage')) karte(w, M('frage')); W.push(w); }
  T.forEach(k => { const i = B.indexOf(k); let j = i - 1; const mit = []; while (j >= 0 && B[j].art !== 'tasks') { if (!ein.includes(B[j]) && B[j].art !== 'step' && !vor.includes(B[j])) mit.unshift(B[j]); j--; } if (mit.length > 2 && W.length < WA_MAX - 2) { w = waNeu('Gemeinsam', 'kreis'); mit.splice(0, mit.length - 2).slice(-3).forEach(x => { karte(w, x); vor.push(x); }); W.push(w); } if (W.length >= WA_MAX - 1) return; w = waNeu(T.length > 1 ? k.l : 'Arbeiten', 'stift'); mit.slice(-2).forEach(x => { karte(w, x); vor.push(x); }); (k.kinder.length && k.kinder.length < 5 ? k.kinder : [k]).forEach(x => karte(w, x)); wz(w, k.min); W.push(w); });
  if (sich.length) { w = waNeu('Schluss', 'kreis'); sich.slice(0, 3).forEach(k => karte(w, k)); W.push(w); }
  if (!W.length && B.length) { w = waNeu('Wand 1', 'stern'); B.slice(0, 3).forEach(k => karte(w, k)); W.push(w); }
  return W.map(waNorm);
}
// Wände für die Präsentation: die gebauten, sonst der Vorschlag (er wird nicht gespeichert)
function waFolien(K) {
  const L = waListe().filter(w => w.w.length), W = L.length ? L : waVorschlag(K);
  return W.map(w => ({ k: 'wand', id: w.id, bid: w.id, W: w }));
}
// Kleines Bild einer Wand (Leiste im Editor, Übersicht beim Präsentieren)
function waMini(host, W, M, breit) {
  const T = W.w.filter(t => t.k !== 'karte' || M(t.c.r)), O = waOrdnung(T.map(t => ({ id: t.i, sp: t.sp, b: t.b, v: t.v, ...waMass(t, t.k === 'karte' ? M(t.c.r) : null) })));
  host.innerHTML = `<div class="wa-mini" style="transform:scale(${(breit / 1600).toFixed(5)})">${T.map(t => { const [x, y, w, h] = O.P[t.i]; return `<div class="tw tw-${t.k}${t.zu ? ' verd' : ''}" data-mi="${t.i}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px">${t.k === 'karte' ? '<div class="tw-v"></div>' : `<i>${lfcTic(t.k, 150)}</i>`}</div>`; }).join('')}</div>`;
  T.forEach(t => { if (t.k !== 'karte') return; const K = M(t.c.r), v = host.querySelector(`[data-mi="${t.i}"] .tw-v`), [, , w, h] = O.P[t.i]; waKarteBau(v, K, w, h); });
}
