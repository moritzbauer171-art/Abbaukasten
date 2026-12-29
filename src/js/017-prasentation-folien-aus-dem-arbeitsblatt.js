/* ================= Präsentation: Folien aus dem Arbeitsblatt (im Browser und als PowerPoint) =================
   Material mit denselben Zeilen und Zeilennummern wie auf dem Blatt, je Aufgabe eine Folie, Erwartung und Tipps für die Lehrkraft. */
const PR_MAX = { chat: 30, tasks: 60, step: 60, mat: 40, tafel: 36, info: 46, quote: 60, table: 32, phr: 34, match: 40 };
// Grundschule: Beim Präsentieren steht die Folie kleiner neben den Werkzeugen, und gelesen wird sie von Leseanfängern in der letzten Reihe
const PR_MAX_GS = { chat: 40, tasks: 84, step: 84, mat: 56, tafel: 48, info: 68, quote: 80, table: 46, phr: 48, match: 54 };
function presCollect(quiet) {
  const keep = { fassung: state.fassung, out: state.out, gapEdit: state.gapEdit, bookPages: state.bookPages, grp: state.grp };
  const mats = {}; let pages = [];
  MAPPE_LOCK = true; clearTimeout(renderTimer);
  try {
    state.out = 'blatt'; state.fassung = 'schueler'; state.gapEdit = null; state.grp = 'all'; pages = layout().map(o => o.pg);
    Object.entries(ZL_MAP).forEach(([bid, z]) => { mats[bid] = { tag: z.tag, lines: [] }; });
  } finally { Object.assign(state, keep); MAPPE_LOCK = false; }
  pages.forEach(pg => pg.querySelectorAll('.blk-mat[data-bid]').forEach(el => {
    const M = mats[el.dataset.bid] || (mats[el.dataset.bid] = { tag: '', lines: [] });
    el.querySelectorAll('.ln').forEach(ln => {
      const t = ln.querySelector('.ln-t'); if (!t) return; const c = t.cloneNode(true);
      c.querySelectorAll('sup').forEach(x => x.remove()); c.querySelectorAll('.gapb,.gap').forEach(x => x.replaceWith(document.createTextNode(' _______ ')));
      const no = ln.querySelector('.ln-no');
      M.lines.push({ num: no && no.style.visibility !== 'hidden' ? no.textContent.trim() : '', t: c.textContent.replace(/\s+/g, ' ').trim(), st: ln.classList.contains('st'), h: ln.classList.contains('mh') });
    });
  }));
  if (!quiet) renderPreview();
  return mats;
}
function presChunks(L, poem) {
  const max = poem ? 18 : 16; if (L.length <= max) return [L];
  if (poem) {
    const st = []; L.forEach((l, i) => { if (!i || l.st) st.push([]); st[st.length - 1].push(l); });
    const out = []; let cur = [];
    st.forEach(z => { if (cur.length && cur.length + z.length > max) { out.push(cur); cur = []; } for (let i = 0; i < z.length; i += max) { const part = z.slice(i, i + max); if (cur.length && cur.length + part.length > max) { out.push(cur); cur = []; } cur = cur.concat(part); } });
    if (cur.length) out.push(cur); return out;
  }
  const k = Math.ceil(L.length / max), per = Math.ceil(L.length / k); const out = [];
  for (let i = 0; i < L.length; i += per) out.push(L.slice(i, i + per));
  return out;
}
// Grundschule: Texte ohne Zeilennummern fließen neu und stehen groß auf der Folie statt in den Zeilen des Blatts; längere verteilen sich am Satzende auf mehrere Folien
const PR_FLIESS = 460;
function presFliess(L, je = PR_FLIESS) {
  const A = []; L.forEach((l, i) => { const v = L[i - 1], a = A[A.length - 1]; if (!i || l.st || l.h !== v.h) A.push({ num: '', t: l.t, st: !!i, h: l.h }); else a.t = /\p{L}-$/u.test(a.t) && /^\p{Ll}/u.test(l.t) ? a.t.slice(0, -1) + l.t : a.t + ' ' + l.t; });
  const ges = A.reduce((n, a) => n + a.t.length, 0), k = Math.ceil(ges / je); if (k < 2) return [A]; const max = Math.max(200, ges / k * 1.08), out = [[]]; let n = 0;
  A.forEach(a => { const S = a.h ? [a.t] : a.t.match(/.+?(?:[.!?…]+["“”«»‘’]*(?=\s|$)|$)/gu) || [a.t]; let da = null; S.map(x => x.trim()).filter(Boolean).forEach(x => { if (n && n + x.length > max) { out.push([]); n = 0; da = null; } if (da) da.t += ' ' + x; else out[out.length - 1].push(da = { ...a, t: x, st: !!out[out.length - 1].length }); n += x.length; }); });
  for (let i = out.length - 2; i >= 0; i--) { const u = out[i][out[i].length - 1]; if (u && u.h && out[i].length > 1) { out[i].pop(); out[i + 1].unshift({ ...u, st: false }); if (out[i + 1][1]) out[i + 1][1].st = true; } } // keine Überschrift allein am Ende
  return out;
}
function presSlides(quiet) {
  const P = state.sheet; const off = new Set(Array.isArray(P.meta.presOff) ? P.meta.presOff : []); const multi = !!P.abs;
  const S = off.has('title') ? [] : [{ k: 'title' }];
  const G = [];
  stABs().forEach(A => withAB(A.k, () => { const m = state.sheet.meta; const lab = abLabel(m, A.k); const L = [];
    if (multi && !off.has('ab:' + A.id)) L.push({ k: 'abhead', lab, title: PP.edit ? m.title || '' : titelEcht(m), topic: m.topic || '', ab: lab });
    const ac = multi && m.abAcc ? pageAcc(m) : null; presSlidesAB(off, multi ? lab : '', multi ? A.id : '').forEach(x => { if (ac) x.acc = ac; L.push(x); }); if (ac && L[0] && L[0].k === 'abhead') L[0].acc = ac; G.push({ lab, title: plainText(m.title || ''), par: multi && !!m.par, L }); }));
  // Arbeitsteilige ABs (nebeneinander, mit Haken) laufen parallel: eine Zwischenfolie, eine Aufgabenfolie mit je einer Spalte pro AB
  for (let i = 0; i < G.length;) {
    let j = i; if (G[i].par) while (j + 1 < G.length && G[j + 1].par) j++;
    if (j > i) { presParallel(G.slice(i, j + 1), off).forEach(x => S.push(x)); i = j + 1; continue; }
    G[i].L.forEach(x => S.push(x)); i++;
  }
  // Ohne richtigen Titel keine Titelfolie vor der Klasse
  if (!PP.edit && !multi && S.length > 1 && S[0].k === 'title' && titelLeer(P.meta)) S.shift();
  presPhases(S);
  if (!quiet) renderPreview();
  return S;
}
// Arbeitsteilige ABs: der n-te Aufgabenbaustein jedes ABs kommt mit den n-ten der anderen auf eine Folie (je AB eine Spalte);
// andere Folien bleiben an ihrem Platz zwischen den Aufgabenfolien
function presParallel(G, off) {
  const labs = G.map(g => g.lab).join(' · '), out = [];
  const P = G.map(g => { const segs = [[]], T = []; g.L.forEach(x => { if (x.k === 'abhead') return; if (x.k === 'tasks') { T.push(x); segs.push([]); } else segs[segs.length - 1].push(x); }); return { g, segs, T }; });
  if (G.some(g => g.L.some(x => x.k === 'abhead'))) out.push({ k: 'abhead', lab: labs, title: 'Arbeitsteilige Phase', topic: '', par: G.map(g => ({ lab: g.lab, title: g.title })), ab: labs });
  const N = Math.max(0, ...P.map(p => p.T.length));
  for (let n = 0; n <= N; n++) {
    P.forEach(p => (p.segs[n] || []).forEach(x => out.push(x)));
    if (n === N) break;
    const here = P.filter(p => p.T[n]);
    if (here.length > 1) { const cols = here.map(p => ({ g: '', name: p.g.lab, sub: p.g.title, items: p.T[n].items.map(it => ({ ...it, abl: p.g.lab })) })); const ps = parSegs(cols); out.push({ k: 'tasks', bid: ps.items[0].bid, mbids: here.map(p => p.T[n].bid), items: ps.items, segs: ps.segs, abpar: true }); }
    else here.forEach(p => out.push(p.T[n]));
  }
  out.forEach(x => { x.ab = labs; }); return out;
}
// Phase je Folie: Aufgaben haben ihre eigene, Zitat oder Bild vor der ersten Aufgabe gelten als Einstieg, das Tafelbild als Sicherung (wie im Verlaufsplan),
// alle anderen Folien übernehmen die Phase der nächsten Aufgabe. S.bar = Phasen der Stunde für die Leiste unten.
function presPhases(S) {
  const m = state.sheet.meta; const have = new Set();
  stBlocks().forEach(b => { if (b.type === 'tasks') (b.items || []).forEach(it => { const p = itPh(it); if (p) have.add(p); }); else if (b.type === 'step' && itPh(b)) have.add(itPh(b)); });
  const isT = s => (s.k === 'tasks' || s.k === 'step') && !s.res;
  const SB = stBlocks(); S.forEach(s => { if (s.k === 'step') s.res = isRes(s.b); else if (s.k === 'tasks') s.res = isRes(SB.find(x => x.id === s.bid)); });
  S.forEach(s => { if (s.k === 'step') s.ph = itPh(s.b); else if (s.k === 'tasks') { s.phs = [...new Set(s.items.map(x => itPh(x.it)).filter(Boolean))]; s.ph = s.phs[0] || ''; } });
  S.forEach(s => { if (s.k !== 'step' && s.k !== 'tasks' && s.b && itPh(s.b)) { s.ph = itPh(s.b); have.add(s.ph); } });
  const first = S.findIndex(isT); const autoEin = !have.has('ein'); let usedEin = false, usedSich = false;
  S.forEach((s, i) => {
    if (isT(s) || s.res || s.k === 'title' || s.ph) return;
    if ((s.k === 'quote' || s.k === 'image') && autoEin && (first < 0 || i < first)) { s.ph = 'ein'; usedEin = true; }
    else if (s.k === 'tafel') { s.ph = 'sich'; usedSich = true; }
  });
  if (usedEin) have.add('ein'); if (usedSich) have.add('sich');
  S.forEach((s, i) => {
    if (s.ph != null || s.k === 'title') return; let p = null;
    for (let j = i + 1; j < S.length && (S[j].ab || '') === (s.ab || ''); j++) if (isT(S[j])) { p = S[j].ph; break; }
    if (!p) for (let j = i - 1; j >= 0; j--) if (S[j].ph) { p = S[j].ph; break; }
    s.ph = p || '';
  });
  // Die Leiste zeigt nur Phasen, die auf einer Folie vorkommen; Phasen ohne Folie (abgewählt, „keine Folie“, leer) würden nie hervorgehoben
  // Leiste in der Reihenfolge der Folien (= Reihenfolge der Bausteine): aufeinanderfolgende gleiche Phasen bilden einen Abschnitt,
  // kehrt eine Phase später wieder, bekommt sie einen neuen Abschnitt. s.bi = Abschnitte, die auf der Folie hervorgehoben werden.
  let bar = [];
  S.forEach(s => {
    s.bi = []; if (s.k === 'title' || s.res) return;
    const L = s.phs && s.phs.length ? s.phs : s.ph ? [s.ph] : [];
    L.forEach(k => { if (bar[bar.length - 1] !== k) bar.push(k); if (!s.bi.includes(bar.length - 1)) s.bi.push(bar.length - 1); });
  });
  // Nur die letzte Sicherung bekommt einen Abschnitt; Folien früherer Sicherungen heben den Abschnitt davor hervor
  if (sichLastOn() && bar.filter(k => k === 'sich').length > 1) {
    const last = bar.lastIndexOf('sich'); const nb = [], map = [];
    bar.forEach((k, i) => { if (k === 'sich' && i !== last) { map[i] = nb.length - 1; return; } if (nb[nb.length - 1] === k) { map[i] = nb.length - 1; return; } nb.push(k); map[i] = nb.length - 1; });
    S.forEach(s => { s.bi = [...new Set((s.bi || []).map(i => map[i]).filter(i => i >= 0))]; }); bar = nb;
  }
  S.bar = m.presPhase !== false && bar.length >= 2 ? bar : [];
  return S;
}
// Alle Aufgaben eines Bausteins stehen auf einer Folie. Aufeinanderfolgende Aufgaben verschiedener Gruppen werden darin Spalten,
// die übrigen Aufgaben stehen als nummerierte Zeilen davor oder danach.
function presTaskSlide(L, bid, m) {
  const order = grpList(m).map(x => x.k); const segs = [];
  for (let i = 0; i < L.length;) {
    if (L[i].g) {
      let j = i; const run = []; while (j < L.length && L[j].g) run.push(L[j++]);
      const by = {}; run.forEach(x => (by[x.g] = by[x.g] || []).push(x));
      const keys = order.filter(k => by[k]).concat(Object.keys(by).filter(k => !order.includes(k)));
      if (keys.length > 1) { segs.push({ t: 'cols', cols: keys.map(g => ({ g, name: grpName(m, g), sub: tfStr(by[g][0].it.tag).trim() || grpAdd(m, g), items: by[g] })) }); i = j; continue; }
    }
    const last = segs[segs.length - 1]; if (last && last.t === 'rows') last.items.push(L[i]); else segs.push({ t: 'rows', items: [L[i]] }); i++;
  }
  return { k: 'tasks', bid, items: L, segs };
}
// Impuls zum Ablesen je Folie (P.imp[key]): nur für die Lehrkraft – Companion und Referentenansicht, nie auf dem Beamer
const slImpKey = s => { if (!s) return ''; const id = (Array.isArray(s.mbids) && s.mbids[0]) || s.bid || (s.b && s.b.id) || s.id || s.tag || s.lab || ''; return s.k + ':' + id + (s.part ? ':' + s.part : ''); };
const slImp = (sh, s) => { const P = sh || state.sheet; const k = slImpKey(s); return k && P && P.imp ? tfStr(P.imp[k]).trim() : ''; };
// Arbeitsteilige Aufgabenbausteine (b.par) kommen auf die Folie des Aufgabenbausteins davor: je Baustein eine Spalte,
// Spaltenkopf = Überschrift des Bausteins oder die Überschrift davor („Fensterseite – MyAI in Snapchat“)
// Gleiche Aufträge (gleicher Text, Sozialform, Art) an derselben Stelle in allen Gruppen stehen einmal über die ganze Breite,
// nur die abweichenden (z. B. die Raketenaufgabe) bekommen Spalten
const parKey = x => [plainText(tfStr(x.it.text)).replace(/\s+/g, ' ').trim().toLowerCase(), x.it.soz || '', x.fo ? 'f' : '', x.rkn ? 'r' : '', x.no || 0].join('|');
function parSegs(cols) {
  const n = Math.max(...cols.map(c => c.items.length)); const segs = []; const items = [];
  for (let i = 0; i < n; i++) {
    const xs = cols.map(c => c.items[i]); const same = xs.every(x => x && parKey(x) === parKey(xs[0]));
    if (same) { const x = { ...xs[0], abl: '' }; items.push(x); const L = segs[segs.length - 1]; if (L && L.t === 'rows') L.items.push(x); else segs.push({ t: 'rows', items: [x] }); continue; }
    let C = segs[segs.length - 1]; if (!C || C.t !== 'cols') { C = { t: 'cols', cols: cols.map(c => ({ ...c, items: [] })) }; segs.push(C); }
    xs.forEach((x, k) => { if (x) { C.cols[k].items.push(x); items.push(x); } });
  }
  return { items, segs };
}
function presParMerge(S, sh) {
  const B = sh.blocks; const at = id => B.findIndex(x => x.id === id);
  const colOf = (s, k) => { const i = at(s.bid), b = B[i]; const sl = b ? seiteOn(b, B) : ''; if (sl) return { g: '', name: sl, sub: b && tfStr(b.title).trim() ? plainText(b.title).trim() : '', items: s.items.map(x => ({ ...x, abl: sl })) }; let n = b && tfStr(b.title).trim() ? plainText(b.title).trim() : '';
    if (!n) for (let j = i - 1; j >= 0; j--) { if (B[j].type === 'tasks') break; if (B[j].type === 'heading' && plainText(B[j].text || '').trim()) { n = plainText(B[j].text).trim(); break; } }
    if (!n) n = 'Gruppe ' + String.fromCharCode(65 + k);
    const mm = n.match(/^(.{2,40}?)\s+[-–—:]\s+(.+)$/); const name = mm ? mm[1] : n, sub = mm ? mm[2] : '';
    return { g: '', name, sub, items: s.items.map(x => ({ ...x, abl: name })) }; };
  const R = []; let host = null;
  S.forEach(s => {
    if (s.k === 'tasks' && !s.abpar) {
      const b = B[at(s.bid)];
      if (parB(b) && host) { host.cols.push(colOf(s, host.cols.length)); const items = host.cols.flatMap(c => c.items);
        host.bids.push(s.bid); R[host.i] = { ...host.s, ...parSegs(host.cols), mbids: host.bids.slice(), abpar: true, parIn: true, ngr: host.cols.length }; return; }
      if (!parB(b)) host = { i: R.length, s, cols: [colOf(s, 0)], bids: [s.bid] };
    }
    R.push(s);
  });
  return R;
}
// Bausteine, die nur Aufgaben je einer anderen Gruppe enthalten (z. B. über ⋯ zugeordnet), laufen parallel und kommen auf eine Folie
function presMerge(S, m) {
  const R = [];
  S.forEach(s => {
    const prev = R[R.length - 1];
    if (s.k === 'tasks' && prev && prev.k === 'tasks' && s.items.every(x => x.g) && prev.items.every(x => x.g) && !s.items.some(x => prev.items.some(y => y.g === x.g))) { R[R.length - 1] = presTaskSlide(prev.items.concat(s.items), prev.bid, m); return; }
    R.push(s);
  });
  return R;
}
const PRES_OPT = new Set(['chat', 'material', 'tafel', 'info', 'quote', 'image', 'table', 'phrases', 'match']);
const presOn = b => WA_ALLE || b.pres === true;
const presBtn = b => PRES_OPT.has(b.type) ? `<button type="button" class="pres-tg${presOn(b) ? ' on' : ''}" data-act="pres-tg" aria-pressed="${presOn(b)}" title="${presOn(b) ? 'Steht in der Präsentation auf einer eigenen Folie · klicken zum Entfernen' : 'Steht nicht in der Präsentation · klicken, um ihn auf eine Folie zu bringen'}"><svg viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.5" y="1.5" width="17" height="10" rx="1.2"/><path d="M10 11.5v3M7 14.5h6"/>${presOn(b) ? '<path d="m7 6.5 2 2 4-4"/>' : ''}</svg><span>${presOn(b) ? 'Auf der Folie' : 'Auf die Folie'}</span></button>` : '';
function presSlidesAB(off, lab, abId) {
  const sh = state.sheet, m = sh.meta; const v = { ...sheetView(), lehrer: false, grp: 'all', pres: true };
  const mats = presCollect(true); const S = []; let t = tnStart(sh.blocks); const TN = {};
  sh.blocks.forEach(b => {
    if (!blockVisible(b, v)) return;
    if (b.type === 'tasks') { t = tnAt(b, t, TN); const its = itemsFor(b, v); const idx = b.items.map((it, i) => (itOk(it, v) ? i : -1)).filter(i => i >= 0); const L = []; its.forEach((it, k) => { const fo = itFo(it), rkn = itRkN(it, m); if (itCnt(b, it, m, its)) t = itNx(it, t); if (tfStr(it.text).trim() && !off.has(b.id + ':' + idx[k])) L.push({ no: fo || rkn ? 0 : wxLet(b, it, m, its) ? t : tnLab(it, t), wx: wxLet(b, it, m, its), wl: wlTag(b, it), wxi: wahlB(b) ? wahlIntro(b, m) : '', fo, rkn, it, g: itGrp(b, it, m), bid: b.id, bmin: itMin(b), btimer: b.timer || '' }); }); if (L.length) S.push(presTaskSlide(L, b.id, m)); return; }
    if (off.has(b.id)) return;
    if (PRES_OPT.has(b.type) && !presOn(b)) return;
    if (b.type === 'step') { const f0 = stepSlideFol(b), wf = stepFol(b), ed = !!PP.edit, f = !ed && f0 && frageFehlt(b, m) && !tfStr(b.text).trim() ? '' : f0 || (ed && b.pp && wf !== 'aus' ? 'text' : '');
      // Im Folien-Editor stehen auch leere eigene Folien da, mit einem Platzhalter für das, was fehlt
      if (!f0 && f && (layNeu(wf) || ['bild', 'video', 'zitat', 'quiz'].includes(wf))) { S.push(wf === 'quiz' ? { k: 'step', b, fol: wf, qz: qzNorm(b)[0], qx: 0, qi: 0, qn: 1 } : wf === 'bild' || wf === 'video' ? { k: 'step', b, fol: wf, leer: wf } : { k: 'step', b, fol: wf, ed }); return; }
      if (f === 'quiz') { const Q = qzList(b); Q.forEach((x, i) => S.push({ k: 'step', b, fol: f, qz: x, qx: b.qz.indexOf(x), qi: i, qn: Q.length })); } else if (f) S.push({ k: 'step', b, fol: f, ...(ed ? { ed } : {}) }); return; }
    const M = mats[b.id];
    if (M && M.lines.length) { const poem = b.form === 'gedicht', fl = isGS() && !poem && !M.lines.some(l => l.num); const parts = fl ? presFliess(M.lines) : presChunks(M.lines, poem); parts.forEach((p, i) => S.push({ k: 'mat', b, tag: M.tag || 'M', lines: p, part: i + 1, of: parts.length, poem, ...(fl ? { fl } : {}) })); return; }
    if (b.type === 'tafel') { tfNorm(b); if (tfHas(b, tfTpl(b))) S.push({ k: 'tafel', b }); return; }
    if (b.type === 'info' && (plainText(b.text || '').trim() || tfStr(b.title).trim())) S.push({ k: 'info', b });
    else if (b.type === 'quote' && plainText(b.text || '').trim()) S.push({ k: 'quote', b });
    else if (b.type === 'image' && b.src) S.push({ k: 'image', b });
    else if (b.type === 'chat') S.push({ k: 'chat', b });
    else if (b.type === 'table' && Array.isArray(b.cols) && b.cols.length) S.push({ k: 'table', b });
    else if (b.type === 'phrases' && phrGroups(b).length) S.push({ k: 'phr', b });
    else if (b.type === 'match') { const ML = mtLayout(b); if (ML.left.length || ML.right.length) S.push({ k: 'match', b, M: ML }); }
  });
  const R = presParMerge(m.groupsOn ? presMerge(S, m) : S, sh);
  const qk = abId ? 'qr:' + abId : 'qr';
  if (m.dg && m.dg.id && !off.has(qk)) R.push({ k: 'qr', link: dgLink(m.dg.id) });
  if (lab) R.forEach(x => { x.ab = lab; });
  return R;
}
// Auswahlliste für „Ausgeben → PowerPoint“: eine Zeile je Baustein bzw. je Aufgabe
function presPick() {
  const P = state.sheet; const multi = !!P.abs; const L = [{ key: 'title', label: 'Titelfolie' }];
  const short = (x, n) => { const p = plainText(x || '').replace(/\s+/g, ' ').trim(); return p.length > n ? p.slice(0, n - 1).replace(/\s+\S*$/, '') + ' …' : p; };
  stABs().forEach(A => {
    const m = A.meta; const num = numbering({ ...P, meta: m, blocks: A.blocks }); let t = tnStart(A.blocks); const TN = {};
    if (multi) L.push({ key: 'ab:' + A.id, label: `${abLabel(m, A.k)} · ${short(m.title, 50) || 'ohne Titel'} (Zwischenfolie)`, head: true });
    A.blocks.forEach(b => {
      if (b.type === 'material') { const z = num[b.id] || {}; L.push({ key: b.id, opt: b, label: `${z.tag || 'M' + (z.m || '')} · ${short(b.title, 60) || (b.post ? 'Post' : 'ohne Titel')}` }); }
      else if (b.type === 'tasks') { t = tnAt(b, t, TN); b.items.forEach((it, i) => { const rkn = itRkN(it, P.meta); if (itCnt(b, it, P.meta)) t = itNx(it, t); const g = itGrp(b, it, P.meta); if (tfStr(it.text).trim()) L.push({ key: b.id + ':' + i, label: `${itPh(it) === 'ha' ? 'Hausaufgabe' : itFo(it) ? 'Auftrag (nur Folie)' : rkn ? 'Raketenaufgabe' : 'Aufgabe ' + (wxLet(b, it, P.meta) ? t + wxLet(b, it, P.meta) : tnLab(it, t))}${g ? ' · ' + grpName(P.meta, g) : ''} · ${short(it.text, 64)}`, task: true }); }); }
      else if (b.type === 'tafel') L.push({ key: b.id, opt: b, label: 'Tafelbild · ' + (tfStrip(b.title || '').trim() || TF_TPL[tfTpl(b)].label) });
      else if (b.type === 'step') { if (stepSlideFol(b)) L.push({ key: b.id, label: `${itPh(b) ? PHASEN[itPh(b)].label : 'Schritt'} · ${stepLabel(b)}`, task: true }); }
      else if (b.type === 'info') L.push({ key: b.id, opt: b, label: (b.kind && b.kind !== '-' ? b.kind : 'Info') + (b.title ? ' · ' + short(b.title, 50) : '') });
      else if (b.type === 'quote') L.push({ key: b.id, opt: b, label: 'Zitat · ' + short(b.text, 50) });
      else if (b.type === 'image' && b.src) L.push({ key: b.id, opt: b, label: 'Bild' + (b.caption ? ' · ' + short(b.caption, 50) : '') });
      else if (b.type === 'chat') L.push({ key: b.id, opt: b, label: 'Chat' + (b.title ? ' · ' + short(b.title, 50) : '') });
      else if (b.type === 'table') L.push({ key: b.id, opt: b, label: 'Tabelle' + (b.title ? ' · ' + short(b.title, 50) : '') });
      else if (b.type === 'phrases') L.push({ key: b.id, opt: b, label: short(b.title || 'Formulierungshilfen', 60) });
      else if (b.type === 'match') L.push({ key: b.id, opt: b, label: (b.sort ? 'Sortieren' : 'Zuordnen') + (b.title ? ' · ' + short(b.title, 50) : '') });
    });
    if (m.dg && m.dg.id) L.push({ key: multi ? 'qr:' + A.id : 'qr', label: 'QR-Code zur digitalen Fassung' });
  });
  return L;
}
function presPickHTML() {
  const L = presPick(); const off = new Set(state.sheet.meta.presOff || []); const isOn = x => (x.opt ? presOn(x.opt) && !off.has(x.key) : !off.has(x.key)); const on = L.filter(isOn).length;
  return `<div class="f pr-pick-f"><span>Folien <small id="pr-pick-n">${on} von ${L.length} ausgewählt</small></span>
    <small class="hint">Titelfolie, Aufgaben und Unterrichtsschritte stehen von selbst auf den Folien. Material, Tafelbild, Bilder, Zitate und andere Bausteine kommen nur auf eine Folie, wenn du sie hier oder mit „Auf die Folie“ an der Karte auswählen.</small>
    <div class="pr-pick">${L.map(x => `<label class="chk${x.task ? ' pk-sub' : ''}${x.head ? ' pk-head' : ''}${x.opt ? ' pk-opt' : ''}"><input type="checkbox" data-prk="${esc(x.key)}"${x.opt ? ` data-prb="${esc(x.opt.id)}"` : ''}${isOn(x) ? ' checked' : ''}><span>${esc(x.label)}</span></label>`).join('')}</div>
    <div class="pr-pick-a"><button class="link" type="button" data-act="pr-pick" data-v="all">Alle</button><button class="link" type="button" data-act="pr-pick" data-v="tasks">Nur Aufgaben</button><button class="link" type="button" data-act="pr-pick" data-v="none">Keine</button></div>
    <small class="hint pr-ph-note">Phasenleiste: ${state.sheet.meta.presPhase === false ? 'aus' : 'an, Schrift ' + (PH_SIZES[state.sheet.meta.presPhSize] || PH_SIZES.m).label} · ändern unter <button class="link" type="button" data-act="settings" data-tab="pres">Einstellungen</button></small>
    <small class="hint">Die Auswahl wird im Blatt gespeichert und gilt auch für „Präsentieren“.</small></div>`;
}
function phSizeSet(v) {
  if (!PH_SIZES[v]) return; state.sheet.meta.presPhSize = v;
  document.querySelectorAll('[data-act="ph-size"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); changed(false);
}
function presPickSet(v) {
  const m = state.sheet.meta; const L = presPick();
  L.forEach(x => { if (x.opt) { if (v === 'all') x.opt.pres = true; else delete x.opt.pres; } });
  m.presOff = v === 'all' ? [] : v === 'none' ? L.filter(x => !x.opt).map(x => x.key) : L.filter(x => !x.task && !x.opt && x.key !== 'title').map(x => x.key);
  changed(false); if (state.dlg) renderDlg(); if (state.area === 'pres') renderEditor();
}

