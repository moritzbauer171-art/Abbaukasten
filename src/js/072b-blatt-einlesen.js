
/* ================= Vorhandenes Blatt einlesen: Word, PDF, Foto, eingefügter Text =================
   Alles läuft im Browser, die Datei wird nirgends hochgeladen. Das Ergebnis ist für jede Quelle gleich:
     doc = { kind: 'docx'|'pdf'|'foto'|'text', name, pages: [{ w, h, cv | node }], els: [E], warn: [] }
     E   = { id, t: 'p'|'table'|'img'|'lines'|'rule', pg, box: { x, y, w, h }, … }
     Absatz: raw (Text mit Auszeichnung), txt, sz (pt), b, i, al, mk (Nummer oder Aufzählung), boxed, zone, L (Zeilen auf dem Papier)
   Wie das Original aussah, zeigt die Seite selbst: beim PDF und Foto das Bild, bei Word ein nachgebautes Papier.
   Was die Elemente bedeuten (Material, Aufgabe …), entscheidet erst 072c. */
const VW = { on: false, run: 0, doc: null, T: [], sh: null };
const VW_BETA = '<span class="vw-beta" title="Diese Funktion ist noch in Erprobung">Beta</span>'; // solange die Funktion erprobt wird
const vwId = () => 'e' + (++vwId.n); vwId.n = 0;
const VW_GAP = /_{3,}|\.{6,}|…{3,}/;
const VW_BUL = /^\s*([•●▪■◦○‣∙·➢➤►▶✓✔❖♦*–—-]|[\uF000-\uF0FF]|o(?=\s+\S))\s+/; // „o“: Word setzt für die zweite Ebene einen Buchstaben
// Läufe [{ t, b, i, u, m, sup }] → Text mit Auszeichnung. Leerzeichen bleiben außerhalb der Zeichen, Unterstriche werden Lücken
function vwRaw(runs) {
  const R = []; runs.forEach(r => { const l = R[R.length - 1]; if (l && !l.sup && !r.sup && RT_FL.every(f => !!l[f] === !!r[f])) l.t += r.t; else R.push({ ...r }); });
  return R.map(r => {
    if (r.sup) return /^\s*(\d+|\*)\s*$/.test(r.t) ? '^' + r.t.trim() : rtEsc(r.t);
    return r.t.split('\n').map(part => part.split(new RegExp(`(${VW_GAP.source})`)).map((s, i) => {
      if (i % 2) return '___'; const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); if (!m[2]) return s; let c = rtEsc(m[2]); RT_FL.slice().reverse().forEach(f => { if (r[f]) c = RT_MK[f] + c + RT_MK[f]; }); return m[1] + c + m[3];
    }).join('')).join('\n');
  }).join('').replace(/[ \t]{2,}/g, ' ');
}
const vwTxt = runs => runs.map(r => (r.sup && /^\s*(\d+|\*)\s*$/.test(r.t) ? '' : r.t)).join('').replace(/[ \t\u00a0]+/g, ' ').replace(/(\p{Ll}) (?=ß)/gu, '$1').trim();
// Absatz fertig machen: durchgehend fett gilt als Eigenschaft des Absatzes und nicht als Auszeichnung im Text
function vwPara(e) {
  const S = e.runs.filter(r => r.t.trim() && !r.sup), all = f => S.length > 0 && S.every(r => r[f]);
  e.txt = vwTxt(e.runs); e.b = e.b || all('b'); e.i = all('i'); e.u = all('u');
  const R = e.runs.map(r => ({ ...r, b: e.b ? 0 : r.b, i: e.i ? 0 : r.i, u: e.u ? 0 : r.u })); e.raw = vwRaw(R).replace(/^[ \t]+|[ \t]+$/g, '').replace(/(\p{Ll}) +(?=ß)/gu, '$1'); /* mit ß beginnt kein Wort */ if (e.i) e.it = 1;
  if (!e.sz) { let n = 0, z = 0; S.forEach(r => { n += r.t.length; z += r.t.length * (r.sz || 11); }); e.sz = n ? z / n : 11; }
  return e;
}

/* ---------- Word (.docx) ---------- */
const xK = (n, nm) => { if (n) for (const c of n.children) if (c.localName === nm) return c; return null; };
const xKs = (n, nm) => (n ? [...n.children].filter(c => c.localName === nm) : []);
const xA = (n, nm) => (n ? n.getAttribute('w:' + nm) ?? n.getAttribute(nm) : null);
const xOn = n => !!n && !/^(0|false|off|none)$/.test(xA(n, 'val') ?? '1');
const xAll = (n, nm) => (n ? [...n.getElementsByTagNameNS('*', nm)] : []);
const xMix = (...L) => { const o = {}; L.forEach(x => { if (x) for (const k in x) if (x[k] !== undefined && x[k] !== null) o[k] = x[k]; }); return o; };
const VW_SYM = { 'F0A8': '☐', 'F06F': '☐', 'F0A3': '☐', 'F0FE': '☒', 'F0FC': '✓', 'F0E0': '→', 'F0B7': '•', 'F0A7': '▪', 'F04A': '☺', 'F0D8': '➢' };
function xRP(n) {
  if (!n) return {}; const sz = xK(n, 'sz'), u = xK(n, 'u'), hl = xK(n, 'highlight'), sh = xK(n, 'shd'), va = xK(n, 'vertAlign'), col = xK(n, 'color'), f = xK(n, 'rFonts'), t = k => (xK(n, k) ? xOn(xK(n, k)) : undefined);
  return { b: t('b'), i: t('i'), u: u ? xA(u, 'val') !== 'none' : undefined, caps: t('caps'), hid: t('vanish'), sz: sz ? +xA(sz, 'val') / 2 : undefined, m: hl ? xA(hl, 'val') !== 'none' : sh && /^(ffff00|ffff99|00ff00|00ffff|ffff66)$/i.test(xA(sh, 'fill') || '') ? true : undefined,
    sup: va ? xA(va, 'val') === 'superscript' : undefined, col: col && /^[0-9a-f]{6}$/i.test(xA(col, 'val') || '') ? xA(col, 'val') : undefined, font: f ? xA(f, 'ascii') || undefined : undefined };
}
const xFill = n => { const f = n && xA(n, 'fill'); return f && /^[0-9a-f]{6}$/i.test(f) && !/^ffffff$/i.test(f) ? f : undefined; };
const xBdr = n => (n ? [...n.children].filter(c => !/^(insideH|insideV|between|bar)$/.test(c.localName) && !/^(nil|none)$/.test(xA(c, 'val') || 'none')).length : 0);
function xPP(n) {
  if (!n) return {}; const jc = xK(n, 'jc'), ind = xK(n, 'ind'), sp = xK(n, 'spacing'), np = xK(n, 'numPr'), bd = xK(n, 'pBdr'), ol = xK(n, 'outlineLvl');
  return { al: jc ? ({ center: 'c', right: 'r', end: 'r', both: 'j' })[xA(jc, 'val')] || 'l' : undefined, il: ind ? (+(xA(ind, 'left') ?? xA(ind, 'start') ?? 0)) / 20 : undefined, ih: ind ? (+(xA(ind, 'firstLine') || 0) - +(xA(ind, 'hanging') || 0)) / 20 : undefined,
    sb: sp && xA(sp, 'before') != null ? +xA(sp, 'before') / 20 : undefined, sa: sp && xA(sp, 'after') != null ? +xA(sp, 'after') / 20 : undefined, lh: sp && xA(sp, 'line') && (xA(sp, 'lineRule') || 'auto') === 'auto' ? +xA(sp, 'line') / 240 : undefined,
    fill: xFill(xK(n, 'shd')), bdr: bd ? xBdr(bd) : undefined, num: np && xK(np, 'numId') ? xA(xK(np, 'numId'), 'val') : undefined, lvl: np && xK(np, 'ilvl') ? +xA(xK(np, 'ilvl'), 'val') : undefined, ol: ol ? +xA(ol, 'val') : undefined, pbb: xK(n, 'pageBreakBefore') ? xOn(xK(n, 'pageBreakBefore')) : undefined };
}
const vwLet = n => { let s = ''; while (n > 0) { s = String.fromCharCode(97 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; };
const vwRom = n => { const R = [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let s = ''; for (const [v, r] of R) while (n >= v) { s += r; n -= v; } return s; };
async function vwDocx(file) {
  await loadScript(LIBS.zip); let zip; try { zip = await window.JSZip.loadAsync(await file.arrayBuffer()); } catch { throw new Error('KEINWORD'); }
  const P = new DOMParser(), xml = async p => { const f = zip.file(p); return f ? P.parseFromString(await f.async('string'), 'application/xml') : null; };
  if (!zip.file('word/document.xml')) throw new Error('KEINWORD');
  const doc = { kind: 'docx', name: file.name || 'Blatt.docx', pages: [], els: [], warn: [] };
  const rels = async p => { const x = await xml(p), m = {}; if (x) xAll(x, 'Relationship').forEach(r => { m[r.getAttribute('Id')] = { t: r.getAttribute('Target'), ext: r.getAttribute('TargetMode') === 'External', ty: r.getAttribute('Type') || '' }; }); return m; };
  const [dx, sx, nx, fx, ex, dr] = [await xml('word/document.xml'), await xml('word/styles.xml'), await xml('word/numbering.xml'), await xml('word/footnotes.xml'), await xml('word/endnotes.xml'), await rels('word/_rels/document.xml.rels')];
  // Der reine Text aus der Datei, an der Auswertung vorbei: daran misst sich später die Selbstkontrolle
  doc.urtext = [dx, fx, ex].filter(Boolean).flatMap(x => xAll(x, 'p').map(p => [...p.getElementsByTagName('*')].map(t => (t.localName === 't' ? t.textContent : /^(?:tab|br|cr)$/.test(t.localName) ? ' ' : '')).join('')));
  // Formatvorlagen
  const ST = {}; let dR = {}, dP = {}, dStyle = ''; if (sx) { const dd = xAll(sx, 'docDefaults')[0]; if (dd) { dR = xRP(xK(xK(dd, 'rPrDefault'), 'rPr')); dP = xPP(xK(xK(dd, 'pPrDefault'), 'pPr')); }
    xAll(sx, 'style').forEach(s => { const id = xA(s, 'styleId'); ST[id] = { nm: (xA(xK(s, 'name'), 'val') || '').toLowerCase(), base: xA(xK(s, 'basedOn'), 'val'), r: xRP(xK(s, 'rPr')), p: xPP(xK(s, 'pPr')), tb: xK(s, 'tblPr') }; if (xA(s, 'type') === 'paragraph' && xA(s, 'default') === '1') dStyle = id; }); }
  const chain = id => { const L = []; let k = id, g = 0; while (k && ST[k] && g++ < 12) { L.unshift(ST[k]); k = ST[k].base; } return L; };
  const stR = id => xMix(...chain(id).map(s => s.r)), stP = id => xMix(...chain(id).map(s => s.p));
  // Nummerierungen
  const AB = {}, NUM = {}, CNT = {}; if (nx) { xAll(nx, 'abstractNum').forEach(a => { AB[xA(a, 'abstractNumId')] = Object.fromEntries(xKs(a, 'lvl').map(l => [+xA(l, 'ilvl'), { f: xA(xK(l, 'numFmt'), 'val') || 'decimal', t: xA(xK(l, 'lvlText'), 'val') || '', s: +(xA(xK(l, 'start'), 'val') ?? 1), p: xPP(xK(l, 'pPr')) }])); });
    [...nx.documentElement.children].filter(c => c.localName === 'num').forEach(n => { const o = {}; xKs(n, 'lvlOverride').forEach(v => { const s = xK(v, 'startOverride'); if (s) o[+xA(v, 'ilvl')] = +xA(s, 'val'); }); NUM[xA(n, 'numId')] = { a: xA(xK(n, 'abstractNumId'), 'val'), o }; }); }
  const label = (num, lvl) => {
    const N = NUM[num], A = N && AB[N.a], L = A && (A[lvl] || A[0]); if (!L || num === '0') return null; if (L.f === 'bullet') return { k: 'bul', lab: '•', lvl, p: L.p }; if (L.f === 'none') return null;
    const key = N.a, C = CNT[key] || (CNT[key] = { seen: {} }); if (N.o[lvl] != null && !C.seen[num]) { C[lvl] = N.o[lvl] - 1; C.seen[num] = 1; }
    C[lvl] = (C[lvl] ?? L.s - 1) + 1; Object.keys(C).forEach(k => { if (+k > lvl) delete C[k]; });
    const f = (i, v) => { const q = (A[i] || L).f; return q === 'lowerLetter' ? vwLet(v) : q === 'upperLetter' ? vwLet(v).toUpperCase() : q === 'lowerRoman' ? vwRom(v) : q === 'upperRoman' ? vwRom(v).toUpperCase() : String(v); };
    return { k: /Letter/.test(L.f) ? 'let' : 'num', n: C[lvl], lab: L.t.replace(/%(\d)/g, (m, d) => f(+d - 1, C[+d - 1] ?? (A[+d - 1] || L).s)) || f(lvl, C[lvl]) + '.', lvl, p: L.p };
  };
  // Fußnoten
  const FN = {}; const noteTxt = (x, nm, pre) => { if (x) xAll(x, nm).forEach(n => { const id = xA(n, 'id'), ty = xA(n, 'type'); if (ty && ty !== 'normal') return; FN[pre + id] = xAll(n, 't').map(t => t.textContent).join('').replace(/\s+/g, ' ').trim(); }); }; noteTxt(fx, 'footnote', 'f'); noteTxt(ex, 'endnote', 'n');
  let fnNo = 0; const media = {};
  const imgOf = async (rid, R) => { const r = R[rid]; if (!r || r.ext) return null; const p = r.t.startsWith('/') ? r.t.slice(1) : ('word/' + r.t).replace(/[^/]+\/\.\.\//g, ''); if (media[p]) return media[p]; const f = zip.file(p); if (!f) return null;
    const x = (p.split('.').pop() || '').toLowerCase(), ty = ({ png: 'png', jpg: 'jpeg', jpeg: 'jpeg', gif: 'gif', bmp: 'bmp', webp: 'webp', svg: 'svg+xml' })[x]; if (!ty) { doc.warn.push('grafik'); return null; } return (media[p] = `data:image/${ty};base64,${await f.async('base64')}`); };
  let brkInfo = !!xAll(dx, 'lastRenderedPageBreak').length;
  async function body(node, R, ctx) {
    const out = [];
    for (const n of node.children) {
      const k = n.localName;
      if (k === 'p') out.push(...await para(n, R, ctx));
      else if (k === 'tbl') { const t = await table(n, R, ctx); if (t) out.push(...t); }
      else if (k === 'sdt') out.push(...await body(xK(n, 'sdtContent') || n, R, ctx));
      else if (/^(ins|smartTag|customXml|moveTo)$/.test(k)) out.push(...await body(n, R, ctx));
    }
    return out;
  }
  async function para(n, R, ctx) {
    const pp = xK(n, 'pPr'), sid = xA(xK(pp, 'pStyle'), 'val') || dStyle, own = xPP(pp), sp = stP(sid), nm = (ST[sid] || {}).nm || '', num = own.num ?? sp.num, lv = own.lvl ?? sp.lvl ?? 0, lab = num && num !== '0' ? label(num, lv) : null;
    const p = xMix(dP, sp, lab && lab.p ? { il: lab.p.il, ih: lab.p.ih } : null, own), base = xMix({ sz: 10 }, dR, stR(sid)), e = { id: vwId(), t: 'p', runs: [], al: p.al || 'l', st: /^(title|titel)$/.test(nm) ? 'title' : /^(subtitle|untertitel)$/.test(nm) ? 'sub' : (nm.match(/^(?:heading|überschrift) (\d)/) || [])[1] ? 'h' + nm.match(/(\d)/)[1] : '', p, fill: p.fill, ...ctx.tag };
    if (lab) e.mk = { k: lab.k, n: lab.n, lab: lab.lab, lvl: lab.lvl }; const after = []; let seen = false, fld = 0; if (p.pbb) e.nb = 1;
    const add = (t, f) => { if (!t) return; if (f.hid) return; e.runs.push({ t: f.caps ? t.toUpperCase() : t, b: f.b ? 1 : 0, i: f.i ? 1 : 0, u: f.u ? 1 : 0, m: f.m ? 1 : 0, sup: f.sup ? 1 : 0, sz: f.sz, col: f.col, font: f.font }); if (t.trim()) seen = true; };
    const draw = async g => {
      const tx = xAll(g, 'txbxContent')[0];
      if (tx) { const id = 'x' + vwId(), sPr = xAll(g, 'spPr')[0], fill = sPr && xK(sPr, 'solidFill') ? xAll(xK(sPr, 'solidFill'), 'srgbClr')[0] : null, ln = sPr && xK(sPr, 'ln'), ext = xAll(g, 'extent')[0]; const L = await body(tx, R, { tag: { boxed: id, bw: ext ? +ext.getAttribute('cx') / 12700 : 0, bfill: fill ? fill.getAttribute('val') : '', bline: ln ? !xK(ln, 'noFill') : true } }); after.push(...L); return; }
      const bl = xAll(g, 'blip')[0] || xAll(g, 'imagedata')[0]; if (!bl) { if (xAll(g, 'chart').length || xAll(g, 'relIds').length) doc.warn.push('diagramm'); return; }
      const src = await imgOf(bl.getAttribute('r:embed') || bl.getAttribute('r:id') || bl.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed'), R); if (!src) return;
      const ext = xAll(g, 'extent')[0], w = ext ? +ext.getAttribute('cx') / 12700 : 200, h = ext ? +ext.getAttribute('cy') / 12700 : 150, dp = xAll(g, 'docPr')[0]; if (w < 14 && h < 14) return;
      after.push({ id: vwId(), t: 'img', src, w, h, alt: dp ? dp.getAttribute('descr') || '' : '', al: e.al, ...ctx.tag });
    };
    const walk = async (m, f0) => {
      for (const c of m.children) {
        const k = c.localName;
        if (/^(hyperlink|ins|smartTag|customXml|fldSimple|moveTo|dir|bdo)$/.test(k)) { await walk(c, f0); continue; } if (k === 'sdt') { await walk(xK(c, 'sdtContent') || c, f0); continue; }
        if (/^oMath/.test(k)) { add(xAll(c, 't').map(x => x.textContent).join(''), xMix(base, f0)); continue; }
        if (k !== 'r') continue; const rp = xK(c, 'rPr'), rs = rp && xK(rp, 'rStyle'), f = xMix(base, f0, rs ? stR(xA(rs, 'val')) : null, xRP(rp)); if (rs && /hyperlink/i.test(xA(rs, 'val') || '')) { f.u = 0; f.col = undefined; }
        for (const x of c.children) {
          const q = x.localName;
          if (q === 't') add(x.textContent, f); else if (q === 'tab' || q === 'ptab') add('\t', f); else if (q === 'noBreakHyphen') add('-', f); else if (q === 'cr') add('\n', f);
          else if (q === 'br') { const ty = xA(x, 'type'); if (ty === 'page') { if (seen) e.na = 1; else e.nb = 1; } else if (ty !== 'column') add('\n', f); }
          else if (q === 'lastRenderedPageBreak') { if (seen) e.na = 1; else e.nb = 1; }
          else if (q === 'sym') add(VW_SYM[(xA(x, 'char') || '').toUpperCase()] || '', f);
          else if (q === 'footnoteReference' || q === 'endnoteReference') { const t = FN[(q[0] === 'f' ? 'f' : 'n') + xA(x, 'id')]; if (t) { fnNo++; (e.fn = e.fn || []).push({ no: fnNo, text: t }); e.runs.push({ t: String(fnNo), sup: 1, fn: fnNo, sz: f.sz }); } }
          else if (q === 'fldChar') fld += xA(x, 'fldCharType') === 'begin' ? 1 : xA(x, 'fldCharType') === 'end' ? -1 : 0;
          else if (q === 'drawing' || q === 'pict' || q === 'object') await draw(x);
          else if (q === 'AlternateContent') { const ch = xK(x, 'Choice') || xK(x, 'Fallback'); if (ch) for (const y of ch.children) await draw(y); }
        }
      }
    };
    await walk(n, {}); if (p.bdr >= 3 || (p.fill && !ctx.cell)) { e.pbox = (p.bdr || 0) + '|' + (p.fill || ''); }
    vwPara(e); if (!e.txt && !(e.fn || []).length) e.leer = 1; return e.leer && after.length ? after.map((a, i) => (i ? a : { ...a, nb: e.nb })) : [e, ...after];
  }
  async function table(n, R, ctx) {
    const tp = xK(n, 'tblPr'), sty = tp && xA(xK(tp, 'tblStyle'), 'val'), bOwn = tp && xK(tp, 'tblBorders'), bSt = chain(sty).map(s => s.tb && xK(s.tb, 'tblBorders')).filter(Boolean).pop(), bd = xBdr(bOwn || bSt), G = xKs(xK(n, 'tblGrid'), 'gridCol').map(g => +xA(g, 'w') / 20), rows = [], H = []; let cb = 0, cells = 0;
    for (const tr of xKs(n, 'tr').concat(...xKs(n, 'sdt').map(s => xKs(xK(s, 'sdtContent'), 'tr')))) {
      const row = []; const h = xAll(xK(tr, 'trPr'), 'trHeight')[0]; H.push(h ? +xA(h, 'val') / 20 : 0);
      for (const tc of xKs(tr, 'tc').concat(...xKs(tr, 'sdt').map(s => xKs(xK(s, 'sdtContent'), 'tc')))) {
        const cp = xK(tc, 'tcPr'), span = +(xA(xK(cp, 'gridSpan'), 'val') || 1), vm = xK(cp, 'vMerge'), cont = !!vm && (xA(vm, 'val') || 'continue') === 'continue'; if (xBdr(xK(cp, 'tcBorders'))) cb++; cells++;
        const els = cont ? [] : (await body(tc, R, { cell: 1, tag: {} })).filter(x => !x.leer); row.push({ els, span, cont, fill: xFill(xK(cp, 'shd')) }); for (let i = 1; i < span; i++) row.push({ els: [], span: 0 });
      }
      if (row.length) rows.push(row);
    }
    if (!rows.length) return null; const C = Math.max(...rows.map(r => r.length)); rows.forEach(r => { while (r.length < C) r.push({ els: [], span: 1 }); });
    return [{ id: vwId(), t: 'table', rows, H, grid: G.length === C ? G : null, bord: bd > 0 || cb > cells / 2, ...ctx.tag }];
  }
  const sect = xAll(dx, 'sectPr').pop(), sz = xK(sect, 'pgSz'), mg = xK(sect, 'pgMar'), geo = { w: sz ? +xA(sz, 'w') / 20 : 595, h: sz ? +xA(sz, 'h') / 20 : 842, l: mg ? +xA(mg, 'left') / 20 : 70, r: mg ? +xA(mg, 'right') / 20 : 70, t: mg ? Math.abs(+xA(mg, 'top')) / 20 : 70, b: mg ? Math.abs(+xA(mg, 'bottom')) / 20 : 56, hd: mg ? +xA(mg, 'header') / 20 : 35 };
  doc.lnNum = !!(sect && xK(sect, 'lnNumType'));
  const zone = async (nm, z) => { const refs = xKs(sect, nm), pick = refs.find(r => xA(r, 'type') === 'first' && xK(sect, 'titlePg')) || refs.find(r => (xA(r, 'type') || 'default') === 'default'); if (!pick) return []; const r = dr[pick.getAttribute('r:id')]; if (!r) return []; const x = await xml('word/' + r.t); if (!x) return []; const f = r.t.replace(/^.*\//, ''); return (await body(x.documentElement, await rels(`word/_rels/${f}.rels`), { tag: { zone: z } })).filter(e => !e.leer); };
  const head = await zone('headerReference', 'kopf'), foot = await zone('footerReference', 'fuss');
  const main = await body(xAll(dx, 'body')[0], dr, { tag: {} }); vwPapier(doc, geo, head, main, foot, brkInfo); return doc;
}

/* ---------- Eingefügter Text (Word, Google Docs, Webseite) ---------- */
function vwHtml(html, plain) {
  const doc = { kind: 'text', name: 'Eingefügter Text', pages: [], els: [], warn: [] }, out = []; vwId.n = 0;
  if (html && /<(p|h\d|li|table|div|br)\b/i.test(html)) {
    const D = new DOMParser().parseFromString(html, 'text/html'); D.querySelectorAll('script,style,head,title,meta,link,noscript,iframe,object,svg,button,input,select,textarea').forEach(n => n.remove()); const BL = /^(P|H[1-6]|LI|DIV|UL|OL|TABLE|BLOCKQUOTE|SECTION|ARTICLE|PRE|HR|TBODY|TR|TD|TH|DL|DT|DD|FIGURE|FIGCAPTION|MAIN|HEADER|FOOTER)$/;
    const fl = (n, f) => { const s = n.style || {}, g = { ...f }, t = n.nodeName; if (/^(B|STRONG|TH)$/.test(t)) g.b = 1; if (/^(I|EM)$/.test(t)) g.i = 1; if (t === 'U') g.u = 1; if (t === 'SUP') g.sup = 1; if (s.fontWeight) g.b = s.fontWeight === 'bold' || +s.fontWeight >= 600 ? 1 : 0; if (s.fontStyle) g.i = s.fontStyle === 'italic' ? 1 : 0; if (/underline/.test(s.textDecorationLine || s.textDecoration || '')) g.u = 1; if (t === 'A') g.u = 0; if (isHighlight(s.backgroundColor, n.getAttribute('style') || '')) g.m = 1; const z = /^([\d.]+)(pt|px)$/.exec(s.fontSize || ''); if (z) g.sz = z[2] === 'pt' ? +z[1] : +z[1] * .75; return g; };
    let cur = null; const open = o => { close(); cur = { id: vwId(), t: 'p', runs: [], al: 'l', p: {}, ...o }; }, close = () => { if (cur && cur.runs.some(r => r.t.trim())) out.push(vwPara(cur)); cur = null; };
    const cnt = []; const walk = (n, f, into) => { for (const c of n.childNodes) {
      if (c.nodeType === 3) { const t = c.nodeValue.replace(/[\s\u00a0]+/g, ' '); if (!t || (!t.trim() && !cur)) continue; if (!cur) open({}); cur.runs.push({ t, ...f }); continue; } if (c.nodeType !== 1) continue; const t = c.nodeName, g = fl(c, f);
      if (t === 'BR') { if (cur) cur.runs.push({ t: '\n' }); continue; } if (t === 'IMG') { const s = c.getAttribute('src') || ''; if (/^data:image/.test(s)) { close(); out.push({ id: vwId(), t: 'img', src: s, w: +c.getAttribute('width') * .75 || 220, h: +c.getAttribute('height') * .75 || 150, al: 'l' }); } continue; }
      if (t === 'TABLE') { close(); const rows = [...c.rows].map(r => [...r.cells].flatMap(q => { const keep = out.length; walk(q, fl(q, { b: q.nodeName === 'TH' ? 1 : 0 })); close(); const els = out.splice(keep); return [{ els, span: q.colSpan || 1 }, ...Array(Math.max(0, (q.colSpan || 1) - 1)).fill(0).map(() => ({ els: [], span: 0 }))]; })).filter(r => r.length); if (rows.length) { const C = Math.max(...rows.map(r => r.length)); rows.forEach(r => { while (r.length < C) r.push({ els: [], span: 1 }); }); out.push({ id: vwId(), t: 'table', rows, H: rows.map(() => 0), grid: null, bord: true }); } continue; }
      if (t === 'UL' || t === 'OL') { close(); cnt.push({ o: t === 'OL', n: (+c.getAttribute('start') || 1) - 1, ty: c.style.listStyleType || c.getAttribute('type') || '' }); walk(c, g); cnt.pop(); close(); continue; }
      if (t === 'LI') { const L = cnt[cnt.length - 1] || { o: false, n: 0 }; L.n++; const al = /alpha|^a$/i.test(L.ty) || (L.o && cnt.length > 1 && !L.ty); open({ mk: L.o ? { k: al ? 'let' : 'num', n: L.n, lab: (al ? vwLet(L.n) : L.n) + (al ? ')' : '.'), lvl: cnt.length - 1 } : { k: 'bul', lab: '•', lvl: cnt.length - 1 } }); walk(c, g); close(); continue; }
      if (/^H[1-6]$/.test(t)) { open({ st: 'h' + t[1] }); walk(c, { ...g, b: 1, sz: g.sz || [20, 16, 14, 12, 11, 11][+t[1] - 1] }); close(); continue; } if (t === 'HR') { close(); continue; }
      if (BL.test(t)) { if (t !== 'DIV' || !cur || cur.runs.length) close(); if (!cur && !c.querySelector('p,h1,h2,h3,h4,h5,h6,li,table,div')) open({ al: ({ center: 'c', right: 'r', justify: 'j' })[c.style.textAlign] || 'l' }); walk(c, g); close(); continue; }
      walk(c, g); } }; walk(D.body, {}); close(); out.forEach((e, i) => { if (e.t === 'p') e.p = { ...e.p, sb: e.st && i ? 8 : 0, sa: e.mk ? 4 : 7 }; else if (e.t === 'table' && out[i - 1] && out[i - 1].t === 'p') out[i - 1].p.sa = 9; }); // so viel Luft, wie Word und Google Docs lassen würden
  } else String(plain || '').replace(/\r\n?/g, '\n').split('\n').forEach(l => { const e = { id: vwId(), t: 'p', runs: [{ t: l }], al: 'l', p: {} }; vwPara(e); if (!e.txt) e.leer = 1; out.push(e); });
  vwPapier(doc, { w: 595, h: 842, l: 62, r: 62, t: 56, b: 50, hd: 30 }, [], out, [], false); return doc;
}

/* ---------- Papier nachbauen (Word und eingefügter Text) ---------- */
const VW_PX = 96 / 72;
function vwNode(e) {
  const px = v => (v * VW_PX).toFixed(1) + 'px';
  if (e.t === 'img') { const d = document.createElement('div'); d.className = 'vw-e vw-i'; d.dataset.e = e.id; d.style.textAlign = ({ c: 'center', r: 'right' })[e.al] || 'left'; const i = document.createElement('img'); i.src = e.src; i.alt = ''; i.style.width = px(e.w); i.style.aspectRatio = `${e.w}/${e.h}`; d.append(i); return d; }
  if (e.t === 'table') { const t = document.createElement('table'); t.className = 'vw-e vw-t' + (e.bord ? ' bd' : ''); t.dataset.e = e.id; const W = e.grid && e.grid.reduce((a, b) => a + b, 0);
    e.rows.forEach((r, ri) => { const tr = t.insertRow(); if (e.H[ri]) tr.style.height = px(e.H[ri]); r.forEach((c, ci) => { if (!c.span) return; const td = tr.insertCell(); if (c.span > 1) td.colSpan = c.span; if (W && c.span === 1) td.style.width = (e.grid[ci] / W * 100).toFixed(1) + '%'; if (c.fill) td.style.background = '#' + c.fill; if (c.els.length) td.append(...c.els.map(vwNode)); else td.innerHTML = '&nbsp;'; }); }); return t; }
  const p = e.p || {}, d = document.createElement('div'); d.className = 'vw-e vw-p'; d.dataset.e = e.id; const s = d.style; s.textAlign = ({ c: 'center', r: 'right', j: 'justify' })[e.al] || 'left'; s.fontSize = px(e.sz || 11); if (p.sb) s.marginTop = px(Math.min(30, p.sb)); s.marginBottom = px(Math.min(30, p.sa ?? 0)); s.lineHeight = String(Math.max(1, Math.min(2.4, p.lh || 1)) * 1.2);
  if (p.il) s.paddingLeft = px(p.il); if (p.ih) s.textIndent = px(p.ih); if (e.fill) { s.background = '#' + e.fill; } if (p.bdr >= 3) { s.border = '1px solid #555'; s.padding = '4px 6px'; }
  const lab = e.mk && e.mk.lab ? `<span class="vw-lb" style="min-width:${px(Math.max(14, -(p.ih || 0)))}">${esc(e.mk.lab)}</span>` : '';
  d.innerHTML = lab + ((e.runs || []).map(r => { let h = esc(r.t).replace(/\t/g, '<span class="vw-tab"></span>').replace(/\n/g, '<br>'); const st = (r.sz && Math.abs(r.sz - e.sz) > .3 ? `font-size:${px(r.sz)};` : '') + (r.col ? `color:#${r.col};` : '') + (r.font ? `font-family:'${r.font.replace(/['"\\<>]/g, '')}',Carlito,Calibri,Arial,sans-serif;` : ''); if (st) h = `<span style="${st}">${h}</span>`; if (r.m) h = `<mark>${h}</mark>`; if (r.u) h = `<u>${h}</u>`; if (r.i) h = `<i>${h}</i>`; if (r.b) h = `<b>${h}</b>`; if (r.sup) h = `<sup>${h}</sup>`; return h; }).join('') || '&nbsp;'); return d;
}
function vwPapier(doc, G, head, main, foot, hasBrk) {
  const host = document.createElement('div'); host.className = 'vw-mess'; document.body.append(host); const px = v => v * VW_PX, all = [];
  const page = () => { const pg = document.createElement('div'); pg.className = 'vw-pap'; pg.style.cssText = `width:${px(G.w)}px;min-height:${px(G.h)}px;padding:${px(G.t)}px ${px(G.r)}px ${px(G.b)}px ${px(G.l)}px`; const b = document.createElement('div'); b.className = 'vw-pb'; pg.append(b);
    if (head.length) { const h = document.createElement('div'); h.className = 'vw-kz'; h.style.cssText = `left:${px(G.l)}px;right:${px(G.r)}px;top:${px(G.hd)}px`; h.append(...head.map(vwNode)); pg.prepend(h); } if (foot.length) { const h = document.createElement('div'); h.className = 'vw-kz'; h.style.cssText = `left:${px(G.l)}px;right:${px(G.r)}px;bottom:${px(Math.min(24, G.b / 2))}px`; h.append(...foot.map(vwNode)); pg.append(h); }
    host.append(pg); if (head.length) { const kh = pg.firstChild.offsetHeight + px(G.hd) + 8; if (kh > px(G.t)) pg.style.paddingTop = kh + 'px'; } doc.pages.push({ node: pg }); return { pg, b, max: px(G.h) - parseFloat(pg.style.paddingTop) - px(G.b) }; };
  let P = page(), grp = null, gid = '', pend = false; const pi = () => doc.pages.length - 1;
  main.forEach(e => {
    if ((e.nb || pend) && P.b.childNodes.length) { P = page(); grp = null; gid = ''; } pend = !!e.na; const n = vwNode(e), g = e.boxed || '';
    if (g && g !== gid) { grp = document.createElement('div'); grp.className = 'vw-bx' + (e.bline ? ' rand' : ''); if (e.bfill) grp.style.background = '#' + e.bfill; if (e.bw) grp.style.width = px(e.bw) + 'px'; P.b.append(grp); gid = g; } if (!g) { grp = null; gid = ''; }
    (grp || P.b).append(n); if (!hasBrk && !g && P.b.offsetHeight > P.max && P.b.childNodes.length > 1) { P = page(); P.b.append(n); } e.pg = pi(); all.push(e);
  });
  head.forEach(e => { e.pg = 0; }); foot.forEach(e => { e.pg = 0; });
  doc.pages.forEach(p => { p.w = p.node.offsetWidth; p.h = p.node.offsetHeight; });
  doc.els = [...head, ...all, ...foot]; const zell = (e, pg) => { e.pg = pg; vwBoxNode(doc, e); if (e.t === 'table') e.rows.forEach(r => r.forEach(c => c.els.forEach(x => zell(x, pg)))); }; doc.els.forEach(e => zell(e, e.pg)); host.remove();
  let gap = 0; doc.els = doc.els.filter(e => { if (e.leer) { gap = 1; return false; } if (gap) e.lz = 1; gap = 0; return true; }); // lz: davor stand eine Leerzeile
}
function vwBoxNode(doc, e) { const pg = doc.pages[e.pg]; const n = pg && pg.node.querySelector(`[data-e="${e.id}"]`); if (!n) { e.box = { x: 0, y: 0, w: 1, h: 1 }; return; } const a = pg.node.getBoundingClientRect(); let r = n.getBoundingClientRect(); if (e.t === 'img') r = n.firstChild.getBoundingClientRect(); e.box = { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }; }
