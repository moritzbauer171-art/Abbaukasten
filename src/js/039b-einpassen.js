/* ================= Auf die Seite einpassen =================
   Steht auf einer Seite nur noch ein kleiner Rest, bietet die Leiste über der Vorschau „Auf 1 Seite einpassen“ an, aber nur,
   wenn es wirklich klappt. Die Stufen gehen von unauffällig zu spürbar; genommen wird die kleinste, die reicht.
   Verändert werden normale Einstellungen der Bausteine, daher sehen PDF, Druck und Word gleich aus. */
const BLK_GAP = { e: 2.5, w: 3.5, n: 5, m: 8 };
const blkGapMM = m => BLK_GAP[m && m.blkGap] || 5;
let LAY = null; // Füllstand der Seiten aus dem letzten Satz: { avail, pages: [{ used, brk }] }
const FIT = { t: 0, key: '', plan: null, busy: false };
const FIT_FS = ['S', 'M10', 'M', 'M11', 'L', 'XL', 'XXL', 'G16', 'G18', 'G20', 'G24'];
// Kleiner als 9,5 pt (Oberstufe) bzw. 10 pt (Mittelstufe) wird nichts; in der Grundschule bleibt die Schrift, wie sie ist
function fitFont(B) {
  if (isGS()) return false; const lo = isSek2() ? 0 : 1; let any = false;
  B.forEach(b => { const mat = b.type === 'material'; if (!mat && b.type !== 'tasks') return; const i = FIT_FS.indexOf(mat ? matFmt(b).size : FMT_SIZE[b.fs] ? b.fs : 'M'); if (i <= lo) return; any = true; const v = FIT_FS[i - 1]; if (mat) b.fmt = { ...(b.fmt || {}), size: v }; else if (v === 'M') delete b.fs; else b.fs = v; });
  return any;
}
// Schreibplatz: Tabellenzeilen und Schreibflächen um den Anteil q niedriger, nie unter eine Schreibzeile
function fitSpace(B, q) {
  let any = false; const lo = h => Math.max(8, Math.round(h * q));
  B.forEach(b => {
    if (b.type === 'table') { const h = tbBaseMM(b); if (h > 9 && lo(h) < h) { b.rowHeight = 'eigen'; b.rowMM = lo(h); any = true; } if (b.rowEach && Array.isArray(b.rowH)) b.rowH = b.rowH.map(x => { const v = Number(x); if (!(v > 9) || lo(v) >= v) return x; any = true; return lo(v); }); }
    else if (b.type === 'lines' && !isGS()) { const n = Math.max(1, Math.min(40, +b.count || 1)), v = Math.max(3, Math.floor(n * q)); if (v < n) { b.count = v; any = true; } }
  });
  return any;
}
const fitImg = (B, q) => { let any = false; B.forEach(b => { if (b.type !== 'image' || Array.isArray(b.lb) || !b.src) return; const w = +b.width || 80, v = Math.max(30, Math.round(w * q)); if (v < w) { b.width = v; any = true; } }); return any; };
const FIT_STEPS = [
  (m, B) => { let any = false; /* Kopf und Rand gelten für alle Arbeitsblätter der Stunde */ if (!(state.sheet.abs && state.sheet.abs.length > 1)) ['headGap', 'botGap'].forEach(k => { if ((m[k] || 'n') !== 'w') { m[k] = 'w'; any = true; } }); if (blkGapMM(m) > 3.5) { m.blkGap = 'w'; any = true; } return any; },
  m => { if (blkGapMM(m) <= 2.5) return false; m.blkGap = 'e'; return true; },
  (m, B) => fitFont(B), (m, B) => fitImg(B, .88), (m, B) => fitSpace(B, .88), (m, B) => fitFont(B), (m, B) => fitImg(B, .85),
  (m, B) => { let any = false; if (!isGS()) B.forEach(b => { if (b.type === 'material' && matFmt(b).lh !== 'eng') { b.fmt = { ...(b.fmt || {}), lh: matFmt(b).lh === 'weit' ? 'normal' : 'eng' }; any = true; } }); return any; },
  (m, B) => fitImg(B, .82), (m, B) => fitSpace(B, .85), (m, B) => fitFont(B), (m, B) => fitImg(B, .75)
];
const fitMake = lv => { const sh = state.sheet, c = { ...sh, meta: clone(sh.meta), blocks: clone(sh.blocks), zrefs: clone(sh.zrefs || []) }; for (let i = 0; i < lv; i++) FIT_STEPS[i](c.meta, c.blocks); return c; };
// Ein Blatt probeweise setzen, ohne die Vorschau anzufassen
function fitProbe(sh) {
  const K = { sheet: state.sheet, book: state.bookPages, ZL_MAP, SPLIT_MATS, AVAIL, GAP, LAY };
  try { state.sheet = sh; layout(); return LAY; } catch (err) { console.error(err); return null; } finally { state.sheet = K.sheet; state.bookPages = K.book; ZL_MAP = K.ZL_MAP; SPLIT_MATS = K.SPLIT_MATS; AVAIL = K.AVAIL; GAP = K.GAP; LAY = K.LAY; }
}
// Seite, auf der nur ein Rest steht, der von der Seite davor herüberläuft; sonst -1
const fitRest = L => (L && L.pages.length > 1 ? L.pages.findIndex((p, i) => i > 0 && !p.brk && (i === L.pages.length - 1 || L.pages[i + 1].brk) && p.used > 0 && p.used <= L.avail * .4) : -1);
// Kleinste Stufe, mit der eine Seite wegfällt: { lv, pages } oder null
function fitPlan() {
  if (!LAY) return null; const n = LAY.pages.length, ok = lv => { const L = fitProbe(fitMake(lv)); return !!L && L.pages.length < n; };
  let lo = 0, hi = FIT_STEPS.length; if (!ok(hi)) return null;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (ok(mid)) hi = mid; else lo = mid; }
  return { lv: hi, pages: n - 1 };
}
// Bilder wieder so groß machen, wie der gewonnene Platz es zulässt (4 mm Luft bleiben)
function fitFill(c, n) {
  const I = c.blocks.map((b, i) => { const o = state.sheet.blocks[i]; return b.type === 'image' && o && +b.width < (+o.width || 80) ? { b, a: +b.width, z: +o.width || 80 } : null; }).filter(Boolean); if (!I.length) return c;
  const auf = q => I.forEach(x => { x.b.width = Math.round(x.a + (x.z - x.a) * q); }); let lo = 0, hi = 1;
  for (let k = 0; k < 4; k++) { const q = (lo + hi) / 2; auf(q); const L = fitProbe(c); if (L && L.pages.length < n && L.pages.every(p => p.used <= L.avail - 4 * MMPX)) lo = q; else hi = q; } auf(lo); return c;
}
// Was sich ändert, in einem Satz
function fitText(a, b) {
  const T = [], ptOf = (x) => FMT_SIZE[x.type === 'material' ? matFmt(x).size : FMT_SIZE[x.fs] ? x.fs : 'M'], P = new Set(), sum = (S, f) => S.blocks.reduce((n, x) => n + f(x), 0), de = v => String(v).replace('.', ',');
  a.blocks.forEach((x, i) => { if (x.type !== 'material' && x.type !== 'tasks') return; const p = ptOf(x), q = ptOf(b.blocks[i]); if (p !== q) P.add(`${de(q)} statt ${de(p)} pt`); });
  if (['headGap', 'botGap', 'blkGap'].some(k => (a.meta[k] || 'n') !== (b.meta[k] || 'n'))) T.push('Abstände enger');
  if (P.size) T.push('Schrift ' + (P.size === 1 ? [...P][0] : 'etwas kleiner'));
  if (a.blocks.some((x, i) => x.type === 'image' && x.width !== b.blocks[i].width)) T.push('Bilder etwas kleiner');
  if (a.blocks.some((x, i) => x.type === 'table' && (tbBaseMM(x) !== tbBaseMM(b.blocks[i]) || String(x.rowH || '') !== String(b.blocks[i].rowH || '')))) T.push('Tabellenzeilen niedriger');
  const d = sum(a, x => (x.type === 'lines' ? +x.count || 1 : 0)) - sum(b, x => (x.type === 'lines' ? +x.count || 1 : 0)); if (d) T.push(d === 1 ? 'eine Schreibzeile weniger' : `${d} Schreibzeilen weniger`);
  if (a.blocks.some((x, i) => x.type === 'material' && matFmt(x).lh !== matFmt(b.blocks[i]).lh)) T.push('Zeilenabstand enger');
  return T.join(' · ');
}
const pagesWord = n => `${n} ${n === 1 ? 'Seite' : 'Seiten'}`;
function fitGo() {
  if (state.out !== 'blatt') return; if (IB.el) ibClose(true); histCommit(); clearTimeout(renderTimer); IB.flush = false; renderPreview();
  if (!LAY) return; if (LAY.pages.length < 2) { toast('Das Blatt steht schon auf einer Seite.'); return; }
  const p = fitPlan(); if (!p) { toast(`Auch eng gesetzt bleiben es ${pagesWord(LAY.pages.length)}. Hier hilft nur kürzen.`); return; }
  const a = { meta: clone(state.sheet.meta), blocks: clone(state.sheet.blocks) }, c = fitFill(fitMake(p.lv), LAY.pages.length); state.sheet.meta = c.meta; state.sheet.blocks = c.blocks; const what = fitText(a, c);
  changed(true); clearTimeout(renderTimer); renderPreview(); toast(`Passt jetzt auf ${pagesWord(p.pages)}. ${what}`, 'Rückgängig', histUndo);
}
// Nach dem Setzen: freien Platz zeigen und in einer ruhigen Sekunde prüfen, ob sich ein Rest einpassen lässt
function fitUI() {
  const bt = $('#btn-fit'); if (!bt) return; clearTimeout(FIT.t); const L = state.out === 'blatt' ? LAY : null, r = L && state.fassung !== 'lehrer' ? fitRest(L) : -1;
  if (r < 0) { bt.hidden = true; FIT.key = ''; return; }
  const key = histSig(state.sheet) + state.grp + state.lvl; if (key === FIT.key) { bt.hidden = !FIT.plan; return; } bt.hidden = true;
  const run = () => { if (IB.el || BD.on || BD.busy || TBS.drag || state.out !== 'blatt' || !LAY) { FIT.t = setTimeout(run, 1200); return; } FIT.key = key; FIT.plan = fitPlan(); if (FIT.plan) { bt.hidden = false; bt.textContent = `Auf ${pagesWord(FIT.plan.pages)} einpassen`; bt.title = `Auf der letzten Seite steht nur ein kleiner Rest. Wird: ${fitText(state.sheet, fitMake(FIT.plan.lv))}`; } };
  FIT.t = setTimeout(run, 900);
}
// „6 cm frei“ hinter der Seitenzahl
function fitFree() { if (state.out !== 'blatt' || !LAY || !LAY.pages.length) return ''; const p = LAY.pages[LAY.pages.length - 1], cm = Math.floor((LAY.avail - p.used) / MMPX / 10); return cm >= 2 ? ` · ${cm} cm frei` : ''; }

