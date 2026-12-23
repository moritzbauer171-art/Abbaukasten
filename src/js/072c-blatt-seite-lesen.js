
/* ================= Eine Seite lesen: PDF und Foto → Absätze, Tabellen, Kästen, Bilder, Schreiblinien =================
   Beide Wege liefern dasselbe Rohmaterial in Punkt (595 × 842 = A4):
     items  Textstücke { s, x, y, w, h, base, sz, b, i, c }   hl / vl  waagerechte und senkrechte Linien   rects  Flächen   imgs / art  Bilder, Zeichnungen
   vwGeo() setzt daraus die Seite zusammen, wie man sie liest: Linien werden zu Tabellen, Kästen oder Schreiblinien, Zahlen am Rand
   zu Zeilennummern, Zeilen zu Absätzen, zwei Spalten nacheinander. */
let ocrHook = null; // Fortschritt der Texterkennung geht dann hierher statt in das Fenster „Text aus Foto oder PDF“
const vwIn = (o, b, p = 2) => { const cx = o.x + o.w / 2, cy = o.y + o.h / 2; return cx > b.x - p && cx < b.x + b.w + p && cy > b.y - p && cy < b.y + b.h + p; };
const vwIoU = (a, b) => { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (w <= 0 || h <= 0) return 0; const i = w * h; return i / (a.w * a.h + b.w * b.h - i); };
const vwHull = L => { const x = Math.min(...L.map(b => b.x)), y = Math.min(...L.map(b => b.y)); return { x, y, w: Math.max(...L.map(b => b.x + b.w)) - x, h: Math.max(...L.map(b => b.y + b.h)) - y }; };
const vwMed = A => { const s = [...A].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };

/* ---------- PDF ---------- */
async function vwPdf(file, prog) {
  let pdf; try { pdf = await ocrPdfDoc(file); } catch (err) { if (err && /password/i.test(err.name + err.message)) throw new Error('PASSWORT'); if (/nicht geladen|fehlt/.test(String(err && err.message))) throw new Error('NETZ'); throw new Error('KEINPDF'); }
  const doc = { kind: 'pdf', name: file.name || 'Blatt.pdf', pages: [], els: [], warn: [] }, n = Math.min(pdf.numPages, 12); if (pdf.numPages > n) doc.warn.push('seiten'); const P = [];
  for (let i = 1; i <= n; i++) {
    if (prog) prog(`Seite ${i} von ${n} wird gelesen`, (i - 1) / n); const page = await pdf.getPage(i), v1 = page.getViewport({ scale: 1 }), k = Math.min(3, 1500 / v1.width), vp = page.getViewport({ scale: k });
    const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height); const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); await page.render({ canvasContext: cx, viewport: vp }).promise;
    const tc = await page.getTextContent(); let chars = 0; tc.items.forEach(t => { chars += (t.str || '').trim().length; });
    let pg = { w: v1.width, h: v1.height, cv, k, items: [], hl: [], vl: [], rects: [], imgs: [], art: [] };
    if (chars < 30) { doc.scan = 1; pg = await vwFotoGerade(cv, prog); }
    else { const ol = await page.getOperatorList(); vwOps(ol, v1.transform, pg); vwText(page, tc, v1.transform, pg); }
    P.push(pg); doc.pages.push(pg); if (prog && i === 1) prog(null, null, doc);
  }
  vwSeiten(doc); return doc;
}
function vwText(page, tc, M, pg) {
  const U = window.pdfjsLib.Util, F = {}; const font = k => { if (F[k]) return F[k]; let n = '', o = null; try { o = page.commonObjs.get(k); } catch {} n = (o && o.name) || ''; const s = tc.styles[k] || {}; return (F[k] = { b: !!(o && (o.bold || o.black)) || /bold|black|heavy|semibold|demi/i.test(n), i: !!(o && o.italic) || /ital|obli/i.test(n), sym: /symbol|wingding|webding/i.test(n), nm: n || s.fontFamily || '' }); };
  tc.items.forEach(it => { if (!it.str) return; const t = U.transform(M, it.transform), sz = Math.hypot(t[2], t[3]) || 10; if (Math.abs(t[1]) > Math.abs(t[0]) * .3) return; const f = font(it.fontName); let s = it.str.replace(/[\u0000-\u001f]/g, ''); if (f.sym) s = s.replace(/[\uF000-\uF0FF]/g, c => VW_SYM[c.charCodeAt(0).toString(16).toUpperCase()] || '•'); if (!s) return;
    let w = Math.max(0, it.width), x = t[4]; if (!w && s.trim()) { w = .3; x -= .4; } // einzelne Zeichen ohne Breite stehen vor ihrer Stelle
    pg.items.push({ s, x, base: t[5], y: t[5] - sz * .8, w, h: sz, sz, b: f.b ? 1 : 0, i: f.i ? 1 : 0 }); });
}
// Zeichenbefehle: Linien, Flächen, Bilder und Zeichnungen einsammeln
function vwOps(ol, M0, pg) {
  const O = window.pdfjsLib.OPS, U = window.pdfjsLib.Util; let m = M0.slice(), st = [], fc = [0, 0, 0], sc = [0, 0, 0], sub = [];
  const pt = (x, y) => U.applyTransform([x, y], m), col = a => (a && a.length === 3 ? [...a] : [170, 170, 170]);
  const image = () => { const c = [pt(0, 0), pt(1, 0), pt(0, 1), pt(1, 1)], X = c.map(p => p[0]), Y = c.map(p => p[1]), b = { x: Math.max(0, Math.min(...X)), y: Math.max(0, Math.min(...Y)) }; b.w = Math.min(pg.w, Math.max(...X)) - b.x; b.h = Math.min(pg.h, Math.max(...Y)) - b.y; if (b.w > 12 && b.h > 12) pg.imgs.push(b); };
  const paint = mode => {
    sub.forEach(s => {
      const X = s.p.map(p => p[0]), Y = s.p.map(p => p[1]); if (!X.length) return; const b = { x: Math.min(...X), y: Math.min(...Y) }; b.w = Math.max(...X) - b.x; b.h = Math.max(...Y) - b.y; const F = /f/.test(mode), S = /s/.test(mode), white = c => c.every(v => v >= 249);
      let ax = !s.cur; for (let i = 1; ax && i < s.p.length; i++) if (Math.abs(s.p[i][0] - s.p[i - 1][0]) > .8 && Math.abs(s.p[i][1] - s.p[i - 1][1]) > .8) ax = false;
      if (!ax) { if (s.cur && s.str >= 3 && b.w > 60 && b.h > 16) { if (S || !white(fc)) pg.rects.push({ ...b, fill: F && !white(fc) ? fc : null, str: S, rund: 1 }); } else if (b.w * b.h > 6 && !(F && !S && white(fc))) pg.art.push({ ...b, n: s.p.length }); return; }
      if (F && !white(fc)) { if (b.h <= 2.4 && b.w > 5) pg.hl.push({ x: b.x, y: b.y + b.h / 2, w: b.w }); else if (b.w <= 2.4 && b.h > 5) pg.vl.push({ x: b.x + b.w / 2, y: b.y, h: b.h }); else if (b.w > 5 && b.h > 5) pg.rects.push({ ...b, fill: fc }); }
      if (S && !white(sc)) { const Q = s.cl && s.p.length > 2 ? [...s.p, s.p[0]] : s.p; for (let i = 1; i < Q.length; i++) { const [x1, y1] = Q[i - 1], [x2, y2] = Q[i]; if (Math.abs(y1 - y2) <= .8 && Math.abs(x1 - x2) > 5) pg.hl.push({ x: Math.min(x1, x2), y: (y1 + y2) / 2, w: Math.abs(x1 - x2) }); else if (Math.abs(x1 - x2) <= .8 && Math.abs(y1 - y2) > 5) pg.vl.push({ x: (x1 + x2) / 2, y: Math.min(y1, y2), h: Math.abs(y1 - y2) }); } }
    }); sub = [];
  };
  for (let i = 0; i < ol.fnArray.length; i++) {
    const f = ol.fnArray[i], a = ol.argsArray[i];
    if (f === O.save) st.push([m, fc, sc]); else if (f === O.restore) { if (st.length) [m, fc, sc] = st.pop(); }
    else if (f === O.transform) m = U.transform(m, a); else if (f === O.paintFormXObjectBegin) { st.push([m, fc, sc]); if (a && a[0]) m = U.transform(m, a[0]); } else if (f === O.paintFormXObjectEnd) { if (st.length) [m, fc, sc] = st.pop(); }
    else if (f === O.setFillRGBColor) fc = col(a); else if (f === O.setStrokeRGBColor) sc = col(a); else if (f === O.setFillColorN) fc = [200, 200, 200]; else if (f === O.setStrokeColorN) sc = [90, 90, 90];
    else if (f === O.constructPath) { const [ops, c] = a; let j = 0, cur = null; const nw = () => { cur = { p: [], cur: 0, str: 0, cl: 0 }; sub.push(cur); };
      ops.forEach(o => { if (o === O.rectangle) { const [x, y, w, h] = [c[j], c[j + 1], c[j + 2], c[j + 3]]; j += 4; nw(); cur.p.push(pt(x, y), pt(x + w, y), pt(x + w, y + h), pt(x, y + h)); cur.cl = 1; cur = null; }
        else if (o === O.moveTo) { nw(); cur.p.push(pt(c[j], c[j + 1])); j += 2; } else if (o === O.lineTo) { if (!cur) nw(); cur.p.push(pt(c[j], c[j + 1])); cur.str++; j += 2; }
        else if (o === O.curveTo) { if (!cur) nw(); cur.cur++; cur.p.push(pt(c[j], c[j + 1]), pt(c[j + 2], c[j + 3]), pt(c[j + 4], c[j + 5])); j += 6; } else if (o === O.curveTo2 || o === O.curveTo3) { if (!cur) nw(); cur.cur++; cur.p.push(pt(c[j], c[j + 1]), pt(c[j + 2], c[j + 3])); j += 4; } else if (o === O.closePath) { if (cur) { cur.cl = 1; cur.str++; } } }); }
    else if (f === O.fill || f === O.eoFill) paint('f'); else if (f === O.stroke) paint('s'); else if (f === O.closeStroke) { sub.forEach(s => { s.cl = 1; }); paint('s'); } else if (f === O.fillStroke || f === O.eoFillStroke || f === O.closeFillStroke || f === O.closeEOFillStroke) paint('fs'); else if (f === O.endPath) sub = [];
    else if (f === O.paintImageXObject || f === O.paintInlineImageXObject || f === O.paintJpegXObject || f === O.paintImageMaskXObject) image();
  }
}

/* ---------- Foto ---------- */
async function vwFoto(files, prog) {
  const doc = { kind: 'foto', name: files.length > 1 ? `${files.length} Fotos` : files[0].name || 'Foto', pages: [], els: [], warn: [] }; let i = 0;
  for (const f of files) { if (prog) prog(files.length > 1 ? `Foto ${i + 1} von ${files.length}: Blatt wird gesucht` : 'Blatt wird gesucht und gerade gezogen', 0); i++;
    let c; try { c = await fotoCanvas(f, 2600); } catch { throw new Error('KEINBILD'); } let Q = null; try { Q = fotoDetect(c); } catch {} if (Q) try { c = fotoWarp(c, Q, 2300); doc.warp = 1; } catch {}
    const n = doc.pages.length, pg = await vwFotoGerade(c, prog, d => { doc.pages[n] = d; if (!n && prog) prog(null, null, doc); }); doc.pages[n] = pg; }
  vwSeiten(doc); return doc;
}
// Schatten und Gelbstich herausrechnen: jede Stelle durch die Papierhelligkeit ihrer Umgebung teilen
function vwLicht(c) {
  const W = c.width, H = c.height, S = 24, w = Math.ceil(W / S), h = Math.ceil(H / S), x = c.getContext('2d', { willReadFrequently: true }), im = x.getImageData(0, 0, W, H), d = im.data, B = new Float32Array(w * h);
  for (let gy = 0; gy < h; gy++) for (let gx = 0; gx < w; gx++) { const v = []; for (let y = gy * S; y < Math.min(H, gy * S + S); y += 3) for (let q = gx * S; q < Math.min(W, gx * S + S); q += 3) { const i = (y * W + q) * 4; v.push(d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11); } v.sort((a, b) => a - b); B[gy * w + gx] = v[(v.length * .85) | 0] || 255; }
  // dunkle Felder (Bilder, Balken) nehmen die Helligkeit der Umgebung an
  const C = new Float32Array(B); for (let gy = 0; gy < h; gy++) for (let gx = 0; gx < w; gx++) { let mx = 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const yy = gy + a, xx = gx + b; if (yy >= 0 && yy < h && xx >= 0 && xx < w) mx = Math.max(mx, B[yy * w + xx]); } C[gy * w + gx] = Math.max(B[gy * w + gx], mx * .86); }
  // Farbstich des Papiers: Mittel der hellen Stellen je Kanal
  const M = [0, 0, 0]; let mn = 0; for (let i = 0; i < d.length; i += 4 * 37) { const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, p = (i / 4), gx = Math.min(w - 1, (p % W) / S | 0), gy = Math.min(h - 1, (p / W | 0) / S | 0); if (l > C[gy * w + gx] * .93) { M[0] += d[i]; M[1] += d[i + 1]; M[2] += d[i + 2]; mn++; } } const ml = (M[0] * .3 + M[1] * .59 + M[2] * .11) || 1, KF = mn ? M.map(v => Math.max(.7, Math.min(1.45, ml / v))) : [1, 1, 1];
  const G = new Uint8Array(W * H); for (let y = 0; y < H; y++) { const fy = Math.min(h - 1.001, Math.max(0, y / S - .5)), y0 = fy | 0, ty = fy - y0; for (let q = 0; q < W; q++) { const fx = Math.min(w - 1.001, Math.max(0, q / S - .5)), x0 = fx | 0, tx = fx - x0, k = y0 * w + x0, k2 = Math.min(k + w, w * h - 1 - (x0 + 1 < w ? 1 : 0)), bg = (C[k] * (1 - tx) + C[Math.min(k + 1, w * h - 1)] * tx) * (1 - ty) + (C[k2] * (1 - tx) + C[Math.min(k2 + 1, w * h - 1)] * tx) * ty; const i = (y * W + q) * 4, f = 250 / Math.max(60, bg);
    for (let ch = 0; ch < 3; ch++) d[i + ch] = Math.min(255, d[i + ch] * f * KF[ch]); G[y * W + q] = Math.min(255, d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11); } }
  x.putImageData(im, 0, 0); return G;
}
// Gerade Linien im Bild: kurze dunkle Läufe, die aneinanderhängen
function vwStriche(G, W, H, quer, hell) {
  const A = quer ? H : W, B = quer ? W : H, at = quer ? (a, b) => G[a * W + b] : (a, b) => G[b * W + a], min = quer ? 46 : 44, R = [];
  for (let a = 0; a < A; a++) { let s = -1, l = -9; for (let b = 0; b <= B; b++) { const dk = b < B && at(a, b) < (hell ? 205 : 165); if (dk) { if (s < 0) s = b; l = b; } else if (s >= 0 && b - l > (hell ? 3 : 2)) { if (l - s >= min) R.push({ a, s, e: l, g: null }); s = -1; } } }
  const L = []; let open = []; R.forEach(r => { const g = open.find(q => r.a - q.a1 <= 2 && r.s <= q.le + 8 && r.e >= q.ls - 8); if (g) { g.a1 = r.a; g.s = Math.min(g.s, r.s); g.e = Math.max(g.e, r.e); g.ls = r.a === g.la ? Math.min(g.ls, r.s) : r.s; g.le = r.a === g.la ? Math.max(g.le, r.e) : r.e; g.la = r.a; g.n += r.e - r.s; g.R.push([r.s, r.e]); } else { const q = { a0: r.a, a1: r.a, la: r.a, s: r.s, e: r.e, ls: r.s, le: r.e, n: r.e - r.s, R: [[r.s, r.e]] }; L.push(q); open.push(q); } open = open.filter(q => r.a - q.a1 <= 2); });
  // Ein Strich ist durchgehend; unscharfe Buchstabenreihen haben Lücken zwischen den Wörtern
  const dicht = q => { let s = 0, e = -1; q.R.sort((x, y) => x[0] - y[0]).forEach(([a, b]) => { if (b > e) { s += b - Math.max(a, e); e = b; } }); return s; };
  // Waagerechte Striche müssen frei stehen, sonst wäre es die Unterkante unscharfer Wörter
  const frei = q => { let n = 0, o = 0, u = 0; for (let b = q.s; b < q.e; b += 3) { n++; if (at(Math.max(0, q.a0 - 5), b) > 185) o++; if (at(Math.min(A - 1, q.a1 + 5), b) > 185) u++; } return Math.min(o, u) > n * .8; };
  return L.filter(q => { const len = q.e - q.s, th = q.a1 - q.a0 + 1; if (quer && !frei(q)) return false; return len >= (quer ? W * .05 : 60) && th <= Math.max(5, W * .0055, len * .012) && q.n >= len * .7 && dicht(q) >= len * .955; });
}
// Dunkle Punkte des Blatts in kleiner Auflösung, verglichen mit ihrer Umgebung (Schatten stören so nicht)
function vwPunkte(c) {
  const s = Math.min(1, 760 / Math.max(c.width, c.height)), W = Math.round(c.width * s), H = Math.round(c.height * s), o = document.createElement('canvas'); o.width = W; o.height = H; const x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, S = new Float64Array((W + 1) * (H + 1)), g = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { let r = 0; for (let q = 0; q < W; q++) { const i = (y * W + q) * 4, v = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; g[y * W + q] = v; r += v; S[(y + 1) * (W + 1) + q + 1] = S[y * (W + 1) + q + 1] + r; } }
  const X = [], Y = [], R = 12, m = Math.round(Math.min(W, H) * .05); for (let y = m; y < H - m; y++) for (let q = m; q < W - m; q++) { const x0 = Math.max(0, q - R), x1 = Math.min(W, q + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(H, y + R + 1), a = (S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0]) / ((x1 - x0) * (y1 - y0)); if (g[y * W + q] < a - 14) { X.push(q); Y.push(y); } }
  return { W, H, X, Y, m };
}
// Liegt das Blatt quer? Zeilen machen das Profil quer zur Schrift wellig, das Profil längs bleibt ruhig
function vwQuer({ W, H, X, Y, m }) {
  const Z = new Float32Array(H), P = new Float32Array(W); X.forEach((q, i) => { P[q]++; Z[Y[i]]++; });
  const welle = A => { let s2 = 0, n = 0; for (let i = m + 20; i < A.length - m - 20; i++) { let a = 0; for (let k = -18; k <= 18; k++) a += A[i + k]; const e = (A[i - 1] + A[i] + A[i + 1]) / 3 - a / 37; s2 += e * e; n++; } return s2 / Math.max(1, n); }, z = welle(Z) / (W * W), p = welle(P) / (H * H); return p > z * 1.6;
}
// Schiefe: Bei genau dem richtigen Winkel fallen die Zeilen im Profil am schärfsten auseinander. Gemessen wird in Streifen, denn bei einem
// schräg aufgenommenen Blatt kippen die Zeilen oben anders als unten. Ergebnis: Steigung = a + b · y
function vwSchief({ W, H, X, Y }) {
  const B = 6, best = []; for (let k = 0; k < B; k++) {
    const y0 = (k - .15) * H / B, y1 = (k + 1.15) * H / B, I = []; for (let i = 0; i < X.length; i++) if (Y[i] >= y0 && Y[i] < y1) I.push(i); if (I.length < 350) continue; const st = Math.max(1, Math.floor(I.length / 6000));
    const pkt = w => { const t = Math.tan(w * Math.PI / 180), n = Math.ceil(Math.abs(t) * W / 2) + 2, A = new Float32Array(Math.ceil((y1 - y0 + 2 * n) * 1.5) + 4); for (let q = 0; q < I.length; q += st) { const i = I[q]; A[Math.round((Y[i] - y0 - (X[i] - W / 2) * t + n) * 1.5)]++; } let s = 0; for (let i = 3; i < A.length; i++) s += (A[i] + A[i - 1] - A[i - 2] - A[i - 3]) ** 2; return s; };
    let b = 0, bs = 0, sum = 0, n = 0; for (let w = -6; w <= 6.01; w += .5) { const s = pkt(w); sum += s; n++; if (s > bs) { bs = s; b = w; } } const kl = bs / (sum / n), b0 = b; for (let w = b0 - .4; w <= b0 + .41; w += .1) { const s = pkt(w); if (s > bs) { bs = s; b = w; } } if (kl > 1.5 && Math.abs(b0) < 6) best.push({ y: (k + .5) * H / B, t: Math.tan(b * Math.PI / 180), g: kl - 1 });
  }
  const fit = L => { let g = 0, y = 0, t = 0; L.forEach(p => { g += p.g; y += p.g * p.y; t += p.g * p.t; }); y /= g; t /= g; let u = 0, v = 0; L.forEach(p => { u += p.g * (p.y - y) * (p.t - t); v += p.g * (p.y - y) ** 2; }); const b = L.length > 2 && v ? u / v : 0; return { a: t - b * y, b }; }; if (best.length < 2) return null;
  let f = fit(best); if (best.length > 3) { const r = p => Math.abs(p.t - f.a - f.b * p.y), w = [...best].sort((p, q) => r(q) - r(p))[0]; if (r(w) > .008) f = fit(best.filter(p => p !== w)); } const m = Math.max(Math.abs(f.a), Math.abs(f.a + f.b * H)); return m > .0032 ? { a: f.a, b: f.b, H } : null;
}
function vwGeradeziehen(c, f) { // je schmalem Streifen eine lineare Verschiebung und Streckung
  const o = document.createElement('canvas'), W = c.width, H = c.height; o.width = W; o.height = H; const x = o.getContext('2d'), n = Math.max(2, Math.round(W / 420)), b = f.b * f.H / H; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); for (let q = 0; q < W; q += n) { const dx = q + n / 2 - W / 2, y0 = Math.max(0, f.a * dx), y1 = Math.min(H, f.a * dx + H * (1 + b * dx)), k = 1 + b * dx; if (y1 - y0 < H * .5) continue; x.drawImage(c, q, y0, n, y1 - y0, q, (y0 - f.a * dx) / k, n, (y1 - y0) / k); } return o;
}
// Ein Foto kann quer oder auf dem Kopf liegen: Quer sieht man an den Zeilen, kopfüber daran, dass kaum ein Wort zu lesen ist
async function vwFotoGerade(c, prog, early) {
  // Kleine Bilder (etwa aus einem Messenger) vergrößern: Die Texterkennung braucht genug Punkte je Buchstabe
  if (c.width < 1500 && c.height < 2400) { const f = Math.min(2.2, 1650 / Math.min(c.width, c.height)), o = document.createElement('canvas'); o.width = Math.round(c.width * f); o.height = Math.round(c.height * f); const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); c = o; }
  try { let K = vwPunkte(c); if (vwQuer(K)) { c = fotoRot(c, 1); K = vwPunkte(c); } const w = vwSchief(K); if (w) c = vwGeradeziehen(c, w); } catch (err) { console.error(err); } const gut = p => { const L = p.items.filter(o => /\p{L}{3}/u.test(o.s)); return L.length * (vwMed(L.map(o => o.c)) || 0) / 100; }, n = p => p.items.filter(o => /\p{L}{3}/u.test(o.s) && o.c > 80).length;
  const p1 = await vwFotoSeite(c, prog, early); if (n(p1) >= Math.max(6, p1.items.length * .3)) return p1; if (prog) prog('Das Blatt wird gedreht', 0); const p2 = await vwFotoSeite(fotoRot(fotoRot(c, 1), 1), prog, null); if (gut(p2) <= gut(p1) * 1.3) return p1; if (early) early(p2); return p2;
}
async function vwFotoSeite(cv, prog, early) {
  const G = vwLicht(cv), W = cv.width, H = cv.height, k = W / 595, pg = { w: 595, h: H / k, cv, k, items: [], hl: [], vl: [], rects: [], imgs: [], art: [], ocr: 1 }; if (early) early(pg); await wait(30);
  const hq = vwStriche(G, W, H, true);
  // Blasse Schreiblinien: heller, dafür muss darüber und darunter Papier sein (sonst wären es Buchstabenreihen)
  vwStriche(G, W, H, true, true).forEach(q => { if (hq.some(z => Math.abs(z.a0 - q.a0) < 9 && z.s < q.e && z.e > q.s) || q.e - q.s < W * .16) return; let n = 0, ok = 0; for (let b = q.s; b < q.e; b += 7) { n++; const o = Math.max(0, q.a0 - 5) * W + b, u = Math.min(H - 1, q.a1 + 5) * W + b; if (G[o] > 214 && G[u] > 214) ok++; } if (ok > n * .85) hq.push(q); });
  const vq = vwStriche(G, W, H, false); vwStriche(G, W, H, false, true).forEach(q => { if (q.a1 - q.a0 > W * .0045 || vq.some(z => Math.abs(z.a0 - q.a0) < 9 && z.s < q.e && z.e > q.s)) return; let n = 0, ok = 0; for (let b = q.s; b < q.e; b += 5) { n++; if (G[b * W + Math.max(0, q.a0 - 5)] > 214 && G[b * W + Math.min(W - 1, q.a1 + 5)] > 214) ok++; } if (ok > n * .9) vq.push(q); }); const innen = (L, S) => { for (let i = L.length - 1; i >= 0; i--) if (L[i].a0 < S * .025 || L[i].a1 > S * .975) L.splice(i, 1); }; innen(hq, H); innen(vq, W); // Ränder des Papiers sind keine Kästen
  hq.forEach(q => pg.hl.push({ x: q.s / k, y: (q.a0 + q.a1) / 2 / k, w: (q.e - q.s) / k })); vq.forEach(q => pg.vl.push({ x: (q.a0 + q.a1) / 2 / k, y: q.s / k, h: (q.e - q.s) / k }));
  // Für die Texterkennung verschwinden die Linien, sonst liest sie Striche als Buchstaben
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); try { x.filter = 'grayscale(1) contrast(1.2)'; } catch {} x.drawImage(cv, 0, 0); x.filter = 'none'; x.fillStyle = '#fff'; hq.forEach(q => x.fillRect(q.s - 3, q.a0 - 2, q.e - q.s + 6, q.a1 - q.a0 + 5)); vq.forEach(q => x.fillRect(q.a0 - 2, q.s - 3, q.a1 - q.a0 + 5, q.e - q.s + 6));
  ocrHook = (m, p) => { if (prog) prog(m, p); }; let data; try { const w = await ocrWorker(); ({ data } = await w.recognize(c)); } catch (err) { console.error(err); throw new Error('NETZ'); } finally { ocrHook = null; }
  const words = []; (data.lines || []).forEach(l => { // Schriftgröße aus der Höhe der Wörter: Mit Ober- und Unterlängen ist ein Wort höher als ohne
    const gr = l.words.filter(v => v.confidence > 40 && /\p{L}{2}/u.test(v.text)).map(v => (v.bbox.y1 - v.bbox.y0) / ((/[\p{Lu}bdfhklßtij\d(]/u.test(v.text) ? .73 : .53) + (/[gjpqy,;(ß]/.test(v.text) ? .2 : 0))), lh = Math.max(8, vwMed(gr) || l.bbox.y1 - l.bbox.y0); l.words.forEach((v, vi) => { const t = v.text.replace(/[|]/g, 'I').trim(); if (!t) return; if (/^[Il\][}{!)(]{1,2}$/.test(t) && l.words.length > 1 && (!vi || vi === l.words.length - 1) && (v.bbox.y1 - v.bbox.y0 > lh * .92 || vi && v.bbox.x0 - l.words[vi - 1].bbox.x1 > lh * .8)) return; // Rahmenlinie, als Buchstabe gelesen
      words.push({ v, t, lh, base: l.baseline ? (l.baseline.y0 + l.baseline.y1) / 2 : l.bbox.y1 }); }); });
  // Leere Kästchen zum Ankreuzen liest die Texterkennung als „DO“ oder „[]“: Ein Quadrat mit dunklen Ecken und leerer Mitte ist eines
  words.forEach(o => { const b = o.v.bbox, w = b.x1 - b.x0, h = b.y1 - b.y0; if (o.t.length > 3 || w < o.lh * .45 || w > o.lh * 1.5 || w / h < .78 || w / h > 1.28) return; const dk = (x0, y0, x1, y1) => { let n = 0, d = 0; for (let y = Math.round(b.y0 + y0 * h); y < b.y0 + y1 * h; y++) for (let q = Math.round(b.x0 + x0 * w); q < b.x0 + x1 * w; q++) { n++; if (G[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, q))] < 165) d++; } return d / Math.max(1, n); }; if (dk(.3, .3, .7, .7) < .04 && [[0, 0], [.75, 0], [0, .75], [.75, .75]].every(([p, q]) => dk(p, q, p + .25, q + .25) > .16) && [dk(.3, 0, .7, .25), dk(.3, .75, .7, 1), dk(0, .3, .25, .7), dk(.75, .3, 1, .7)].every(z => z > .16)) { o.t = '☐'; o.ck = 1; } });
  // Fett erkennt man an der Strichbreite: mittlere Länge der dunklen Läufe im Wort, gemessen an der Schrifthöhe
  const dick = b => { let n = 0, s = 0; const y0 = Math.max(0, b.y0), y1 = Math.min(H, b.y1), hh = y1 - y0; for (let y = y0 + (hh * .2 | 0); y < y1 - hh * .2; y += 2) { let r = 0; for (let q = Math.max(0, b.x0); q <= Math.min(W - 1, b.x1); q++) { if (G[y * W + q] < 150) r++; else if (r) { if (r < hh * .45) { n++; s += r; } r = 0; } } } return n > 5 ? s / n : 0; };
  words.forEach(({ v, t, lh, base, ck }) => { const b = v.bbox; if (!ck && v.confidence < (/[\p{L}\d]{3}/u.test(t) ? 12 : /^[-–•*+()\d.,:;/°»«e©o]+$/.test(t) ? 25 : 48)) return; if (/^[\dıIl|OoSs]{1,3}$/.test(t) && /\d/.test(t)) t = t.replace(/[ıIl|]/g, '1').replace(/[Oo]/g, '0').replace(/[Ss]/g, '5'); if ((b.y1 - b.y0) > H * .12) return; t = t.replace(/^_+(?=\p{L})/u, ''); pg.items.push({ s: t, x: b.x0 / k, y: b.y0 / k, w: (b.x1 - b.x0) / k, h: Math.max(4, (b.y1 - b.y0) / k), base: base / k, sz: lh / k, b: 0, i: 0, dk: dick(b), c: ck ? 99 : v.confidence, sp: 1 }); });
  // Kurze Striche auf der Schriftlinie zwischen Wörtern sind Lücken zum Ausfüllen
  pg.hl = pg.hl.filter(l => { if (l.w > pg.w * .72 || pg.vl.some(z => z.y < l.y + 3 && z.y + z.h > l.y - 3 && z.x > l.x - 5 && z.x < l.x + l.w + 5)) return true; const N = pg.items.filter(o => /[\p{L}\d]/u.test(o.s) && l.y - o.base > -2 && l.y - o.base < o.sz * .32); if (!N.length || N.some(o => o.x < l.x + l.w - 2 && o.x + o.w > l.x + 2)) return true; const o = N[0]; pg.items = pg.items.filter(q => !(/^[_.\s—–-]+$/.test(q.s) && Math.abs(q.base - o.base) < 5 && q.x > l.x - 4 && q.x < l.x + l.w)); pg.items.push({ s: '_'.repeat(Math.max(4, Math.min(30, Math.round(l.w / (o.sz * .5))))), x: l.x, y: o.base - o.sz * .7, w: l.w, h: o.sz * .8, base: o.base, sz: o.sz, b: 0, i: 0, dk: 0, c: 99, sp: 1, lk: 1 }); return false; });
  pg.items.filter(o => /^[.,;:!?)]{1,2}$/.test(o.s)).forEach(o => { const l = pg.items.find(q => q.lk && Math.abs(q.base - o.base) < 5 && o.x - q.x - q.w > -3 && o.x - q.x - q.w < 7); if (l) { l.s += o.s; pg.items = pg.items.filter(q => q !== o); } });
  { const B = pg.items.filter(o => o.dk && o.s.length > 2).map(o => o.dk / o.sz), md = vwMed(B); if (B.length > 8) { const zl = {}; pg.items.forEach(o => { const y = Math.round(o.base * 2); (zl[y] = zl[y] || []).push(o); if (o.dk && o.s.length > 1 && o.dk / o.sz > md * 1.27) o.b = 1; });
    pg.items.forEach((o, i) => { if (o.s.length <= 2) { const l = pg.items[i - 1], r = pg.items[i + 1]; o.b = l && Math.abs(l.base - o.base) < 2 ? l.b : r && Math.abs(r.base - o.base) < 2 ? r.b : 0; } }); // kurze Stücke richten sich nach dem Nachbarn
    // Ausreißer glätten: in einer Zeile zählt die Mehrheit, wenn sie deutlich ist
    vwZeilen(pg.items).forEach(z => { const L = z.L.filter(o => o.s.length > 2), f = L.filter(o => o.b).length; if (L.length >= 3 && f >= L.length * .72) z.L.forEach(o => { o.b = 1; }); else if (f && f <= Math.max(1, L.length * .28)) { if (!(L.length > 2 && L[0].b && /:$/.test(z.L.slice(0, 3).map(o => o.s).join(' ').trim().split(' ').slice(0, f).join(' ')))) z.L.forEach(o => { o.b = 0; }); } }); } }
  // Bilder: größere Flächen mit viel Farbe, auf denen kein Text und keine Linie liegt
  const T = 18, tw = Math.ceil(W / T), th = Math.ceil(H / T), D = new Uint8Array(tw * th); for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) { let n = 0, d = 0; for (let y = ty * T; y < Math.min(H, ty * T + T); y += 2) for (let q = tx * T; q < Math.min(W, tx * T + T); q += 2) { n++; if (G[y * W + q] < 190) d++; } D[ty * tw + tx] = d / n > .1 ? 1 : 0; }
  const clr = (x0, y0, x1, y1) => { for (let ty = Math.max(0, Math.floor(y0 / T)); ty <= Math.min(th - 1, Math.floor(y1 / T)); ty++) for (let tx = Math.max(0, Math.floor(x0 / T)); tx <= Math.min(tw - 1, Math.floor(x1 / T)); tx++) D[ty * tw + tx] = 0; };
  words.forEach(({ v, t }) => { if (v.confidence > 55 && /[\p{L}\d]{2}/u.test(t)) clr(v.bbox.x0 - 6, v.bbox.y0 - 4, v.bbox.x1 + 6, v.bbox.y1 + 4); }); hq.forEach(q => clr(q.s, q.a0, q.e, q.a1)); vq.forEach(q => clr(q.a0, q.s, q.a1, q.e)); for (let ty = 0; ty < th; ty++) { D[ty * tw] = D[ty * tw + tw - 1] = 0; } for (let tx = 0; tx < tw; tx++) { D[tx] = D[(th - 1) * tw + tx] = 0; }
  const seen = new Uint8Array(tw * th); for (let i = 0; i < tw * th; i++) { if (!D[i] || seen[i]) continue; const st = [i]; seen[i] = 1; let n = 0, a = [1e9, 1e9, -1, -1]; while (st.length) { const p = st.pop(), px = p % tw, py = (p / tw) | 0; n++; a = [Math.min(a[0], px), Math.min(a[1], py), Math.max(a[2], px), Math.max(a[3], py)]; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = px + dx, yy = py + dy, q = yy * tw + xx; if (xx >= 0 && xx < tw && yy >= 0 && yy < th && D[q] && !seen[q]) { seen[q] = 1; st.push(q); } } }
    const bw = (a[2] - a[0] + 1) * T, bh = (a[3] - a[1] + 1) * T; if (bw > W * .12 && bh > H * .05 && n > (bw / T) * (bh / T) * .35) { const b = { x: a[0] * T / k, y: a[1] * T / k, w: bw / k, h: bh / k }; pg.imgs.push(b); pg.items = pg.items.filter(t => !vwIn(t, b, 0)); } }
  return pg;
}

/* ---------- Von der Seite zu Elementen ---------- */
// Gleichlaufende Linienstücke auf gleicher Höhe zusammenfassen
function vwMerge(L, quer) {
  const p = quer ? 'y' : 'x', q = quer ? 'x' : 'y', l = quer ? 'w' : 'h', R = []; [...L].sort((a, b) => a[p] - b[p] || a[q] - b[q]).forEach(o => { const r = R.find(z => Math.abs(z[p] - o[p]) < 1.8 && o[q] <= z[q] + z[l] + 4 && o[q] + o[l] >= z[q] - 4); if (r) { const e = Math.max(r[q] + r[l], o[q] + o[l]); r[q] = Math.min(r[q], o[q]); r[l] = e - r[q]; } else R.push({ ...o }); }); return R;
}
const vwUniq = (A, t = 4) => { const s = [...A].sort((a, b) => a - b), o = []; s.forEach(v => { if (!o.length || v - o[o.length - 1] > t) o.push(v); }); return o; };
// Zeilen: Textstücke mit derselben Grundlinie
function vwZeilen(items) {
  const R = []; [...items].sort((a, b) => a.y + a.h / 2 - b.y - b.h / 2).forEach(o => { let r = null, bo = 0; for (let i = R.length - 1; i >= 0 && i > R.length - 6; i--) { const z = R[i], ov = Math.min(z.y1, o.y + o.h) - Math.max(z.y0, o.y); if (ov > bo && ov >= .5 * Math.min(z.y1 - z.y0, o.h)) { r = z; bo = ov; } } if (r) { r.L.push(o); if (o.h >= r.h * .8) { r.y0 = Math.min(r.y0, o.y); r.y1 = Math.max(r.y1, o.y + o.h); r.h = Math.max(r.h, o.h); } } else R.push({ L: [o], y0: o.y, y1: o.y + o.h, h: o.h }); });
  R.forEach(r => { r.L.sort((a, b) => a.x - b.x); const V = r.L.filter(o => o.s.trim()); r.x0 = Math.min(...V.map(o => o.x)); r.x1 = Math.max(...V.map(o => o.x + o.w)); }); return R.filter(r => Number.isFinite(r.x0)).sort((a, b) => a.y0 - b.y0);
}
// Eine Zeile als Läufe; große Lücken werden Tabulatoren, kleine hochgestellte Ziffern Fußnotenzeichen
function vwZeile(r, ul) {
  const V = r.L, wt = {}; V.forEach(o => { const k = Math.round(o.sz * 2) / 2; wt[k] = (wt[k] || 0) + o.s.trim().length; }); const sz = +Object.entries(wt).sort((a, b) => b[1] - a[1])[0][0] || 10, base = vwMed(V.filter(o => Math.abs(o.sz - sz) < 1).map(o => o.base)); const runs = [], q = []; let px = null;
  V.forEach(o => { let s = o.s; const gap = px == null ? 0 : o.x - px; const last = runs[runs.length - 1], ends = last && /\s$/.test(last.t); if (px != null && !/^\s/.test(s)) { if (gap > Math.max(16, sz * 1.9)) runs.push({ t: '\t' }); else if (!ends && (gap > sz * .16 || o.sp && gap > 0)) runs.push({ t: ' ' }); }
    const sup = o.sz < sz * .78 && base - o.base > sz * .12 && /^\s*(\d{1,3}|\*)\s*$/.test(s); const u = !sup && s.trim() && ul && ul.some(l => l.y - o.base > -1.5 && l.y - o.base < sz * .35 && l.x <= o.x + 2 && l.x + l.w >= o.x + o.w - 3 && l.w < (r.x1 - r.x0) * 1.02 + 6); if (s) runs.push({ t: s, b: o.b, i: o.i, u: u ? 1 : 0, sup: sup ? 1 : 0, sz: o.sz }); if (o.c != null && o.c < 72 && /\p{L}{2}/u.test(s)) q.push({ w: s, c: o.c, box: { x: o.x, y: o.y, w: o.w, h: o.h } }); px = Math.max(px ?? 0, o.x + o.w); });
  if (r.ocr && runs[0]) { const a = runs.map(z => z.t).join(''), m = a.match(/^\s*(?:[*+°»¢·]|[eo©](?=\s+\p{Lu}))\s+(?=[\p{L}„"])/u); if (m) { let n = m[0].length; for (const z of runs) { const c = Math.min(n, z.t.length); z.t = z.t.slice(c); n -= c; if (!n) break; } runs.unshift({ t: '• ' }); } runs.forEach(z => { z.t = z.t.replace(/^-$/, '–').replace(/\s-\s/g, ' – '); }); }
  const t = runs.map(z => z.t).join(''); return { runs, t, sz, base, x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1, q, b: runs.some(z => /[\p{L}\d]/u.test(z.t)) && runs.every(z => z.b || !/[\p{L}\d]/u.test(z.t)) };
}
const VW_MON = /^\d{1,2}\.\s+(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Jahrhundert|Jh|Klasse|Auflage|Szene|Akt|Aufzug|Auftritt|Kapitel|Strophe|[a-zäöü])/;
const vwMark = t => /^\s*(?:[☐□◯❍☑☒]\s*\S|(?:[*★☆✱]\s?)?\d{1,2}[*★☆✱]?\s*[.)]|[a-h]\s*\)|\(?[a-h1-9]\)|(?:Aufgabe|Frage|Station)\s*\d{1,2}\b)\s*\S?/i.test(t) && !VW_MON.test(t) && !/^\s*\d{1,2}\.\d/.test(t) || VW_BUL.test(t) && !/^\s*[–—-]\s+[a-zäöü]/.test(t);
// Zeilen → Absätze. W: { x0, x1 } = Satzspiegel, in dem die Zeilen stehen
function vwAbs(rows, W, pg, tag, ul) {
  const Z = rows.map(r => { r.ocr = pg.ocr; return vwZeile(r, ul); }).filter(z => z.t.trim() && !(pg.ocr && (z.t.match(/[\p{L}\d]/gu) || []).length < 3 && !/^\s*\d{1,3}[.)]?\s*$/.test(z.t) && !VR.strich.test(z.t))); if (!Z.length) return []; const dy = Z.slice(1).map((z, i) => z.base - Z[i].base).filter((d, i) => d > 2 && d < Z[i].sz * 2.6), lead = vwMed(dy) || Z[0].sz * 1.25, wd = W.x1 - W.x0, tol = pg.ocr ? .34 : .13, out = [];
  // Figurenrede: Namen mit Doppelpunkt am Zeilenanfang, die in Großbuchstaben stehen oder wiederkehren. Jede Rede ist ein eigener Absatz und kein Vers
  const NM = /^\s*(\p{Lu}[\p{L}.-]{1,18}(?:\s\p{Lu}[\p{L}.-]{0,18})?)\s*(?:\([^)]{1,60}\)\s*)?:\s/u, nz = {}; Z.forEach(z => { const m = z.t.match(NM); if (m) nz[m[1]] = (nz[m[1]] || 0) + 1; }); const rede = z => { const m = z.t.match(NM); return !!m && (nz[m[1]] > 1 || m[1].length > 2 && m[1] === m[1].toUpperCase()); }, dialog = Z.filter(rede).length >= 3;
  const verse = new Set(); if (!dialog) { let i = 0; while (i < Z.length) { let j = i; const ok = z => !vwMark(z.t) && !z.b && !/\t/.test(z.t) && z.x1 < W.x1 - wd * .17 && z.t.trim().length < 74; while (j < Z.length && ok(Z[j]) && (j === i || (Z[j].base - Z[j - 1].base < lead * 2.5 && Math.abs(Z[j].sz - Z[j - 1].sz) < 1.2 && Z[j].x0 - Z[i].x0 < 60))) j++;
    const S = Z.slice(i, j), up = S.filter(z => /^[\s„"»‚(]*[\p{Lu}]/u.test(z.t)).length; const mx = Math.max(...S.map(z => z.x1)), pst = S.slice(1).filter((z, k) => mx - S[k].x1 > (z.t.trim().match(/^\S+/) || [''])[0].length * (z.x1 - z.x0) / Math.max(1, z.t.trim().length) + 4).length;
    if (S.length >= 4 && (up >= S.length * .6 || up >= S.length * .3 && pst >= S.length * .45) && vwMed(S.map(z => z.t.trim().length)) > 10 && S.filter(z => /[.:]\s*$/.test(z.t)).length < S.length * .75) S.forEach(z => verse.add(z)); i = Math.max(j, i + 1); } }
  // Rechter Rand an dieser Stelle: so weit reichen die Nachbarzeilen. Hätte das erste Wort der nächsten Zeile noch gepasst, war hier ein Absatz zu Ende
  const rand = i => { let m = 0, n = 0; for (let k = Math.max(0, i - 7); k <= Math.min(Z.length - 1, i + 7); k++) if (Math.abs(Z[k].sz - Z[i].sz) < 1 && Math.abs(Z[k].x0 - Z[i].x0) < 22 && !verse.has(Z[k])) { m = Math.max(m, Z[k].x1); n++; } return n >= 4 ? m : W.x1; }, passt = (i, z) => { const w = (z.t.trim().match(/^\S+/) || [''])[0].length * (z.x1 - z.x0) / Math.max(1, z.t.trim().length); return rand(i) - Z[i].x1 > Math.max(12, w + z.sz * .4); };
  const solo = z => VR.aufgH.test(z.t) || VR.matW.test(z.t) || VR.gloH.test(z.t); // Überschriften, die immer allein stehen
  // Zeilenabstand innerhalb von Absätzen: gemessen dort, wo eine Zeile klein weitergeht
  const eng = vwMed(Z.slice(1).map((z, i) => (/^\s*\p{Ll}/u.test(z.t) && Math.abs(z.sz - Z[i].sz) < 1.5 ? z.base - Z[i].base : 0)).filter(d => d > 2)) || 0;
  let cur = null; Z.forEach((z, i) => {
    const p = Z[i - 1], g = p ? z.base - p.base : 0, mk = vwMark(z.t); let neu = !cur;
    if (cur && !neu) { const last = cur[cur.length - 1], short = passt(i - 1, z), gross = /^\s*[^\p{Ll}\s]/u.test(z.t), x0 = Math.min(...cur.map(q => q.x0)), end = /[.!?:;…"“”»)]\s*$/.test(last.t);
      const klein = /^\s*\p{Ll}/u.test(z.t) && !mk && !/[:;]\s*$/.test(last.t), titelz = z.b && last.b && z.sz >= 13 && Math.abs(z.sz - last.sz) < .6 && g < z.sz * 1.5 && !mk;
      if (verse.has(z) && verse.has(p) || titelz && !solo(z) && !solo(last)) neu = false; else neu = verse.has(z) !== verse.has(p) || mk || g > lead * 1.34 || g < 0 || Math.abs(z.sz - last.sz) > last.sz * tol || (z.b !== last.b && (z.b || cur.every(q => q.b))) || (short && end && !klein) || solo(z) || solo(last) || (gross && g > z.sz * 1.5 && g > (eng || z.sz * 1.35) * 1.22) || (dialog && rede(z)) || (short && gross && (g > z.sz * 1.7 || rand(i - 1) - last.x1 > wd * .3)) || (z.x0 > x0 + 7 && z.x0 > last.x0 + 7 && end && cur.length > 1) || (z.x0 < x0 - 9 && cur.length > 1) || (/\t/.test(z.t) && /\t/.test(last.t)) || VR.strich.test(z.t) || VR.strich.test(last.t) || VR.src.test(z.t) && (short || z.sz < 9) || (+(z.t.match(/^\s*(\d{1,2})\s+\p{L}/u) || [])[1] || -1) === (+(cur[0].t.match(/^\s*(\d{1,2})\s+\p{L}/u) || [])[1] || -9) + 1 || (last.b && z.b && short && last.t.trim().length < 50) || (cur.length === 1 && short && last.t.length < 70 && VR.info.test(last.t) && /^\s*[\p{Lu}„»"]/u.test(z.t)); }
    if (neu) { cur = [z]; out.push(cur); } else cur.push(z);
  });
  return out.map(L => {
    const e = { id: vwId(), t: 'p', runs: [], al: 'l', p: {}, L: [], q: L.flatMap(z => z.q), sz: vwMed(L.map(z => z.sz)), ...tag }; const vs = verse.has(L[0]); if (vs) e.ver = 1; let len = 0;
    L.forEach((z, i) => { let R = z.runs.map(r => ({ ...r })); if (i) { const l = e.runs[e.runs.length - 1], pt = e.runs.map(r => r.t).join('');
        if (vs) e.runs.push({ t: z.base - L[i - 1].base > lead * 1.45 ? '\n\n' : '\n' }); else if (/\p{L}[-‐]\s*$/u.test(pt) && /^\s*\p{Ll}/u.test(z.t) && !/^\s*(und|oder|bzw|sowie|als)\b/.test(z.t)) { l.t = l.t.replace(/[-‐]\s*$/, ''); R[0].t = R[0].t.replace(/^\s+/, ''); } else if (!/\s$/.test(pt)) e.runs.push({ t: ' ' }); }
      len = e.runs.reduce((a, r) => a + r.t.length, 0); e.L.push({ o: len, t: z.t.trim(), x: z.x0, x1: z.x1, y: z.y0, h: z.y1 - z.y0, base: z.base }); e.runs.push(...R); });
    if (pg.ocr && !L.every(z => z.b)) e.runs.forEach(r => { r.b = 0; }); // ein einzelnes „fettes“ Wort auf einem Foto ist meist nur Druckerschwärze
    e.box = { x: Math.min(...L.map(z => z.x0)), y: L[0].y0 - 1, w: 0, h: 0 }; e.box.w = Math.max(...L.map(z => z.x1)) - e.box.x; e.box.h = L[L.length - 1].y1 + 2 - e.box.y; const mid = (e.box.x + e.box.w / 2), pm = (W.x0 + W.x1) / 2; if (Math.abs(mid - pm) < 9 && e.box.x > W.x0 + 24) e.al = 'c'; else if (e.box.x > W.x0 + wd * .5 && Math.abs(e.box.x + e.box.w - W.x1) < 12) e.al = 'r';
    return vwPara(e);
  });
}
// Zahlen am Rand, die in Fünferschritten (oder Zeile für Zeile) steigen, sind Zeilennummern
function vwRandzahlen(pg) {
  const N = pg.items.filter(o => /^\s*\d{1,3}\s*$/.test(o.s)); if (N.length < 2) return; const T = pg.items.filter(o => o.s.trim() && !N.includes(o));
  const frei = N.filter(o => !T.some(t => Math.abs(t.y + t.h / 2 - o.y - o.h / 2) < o.h * .6 && (t.x < o.x ? o.x - t.x - t.w : t.x - o.x - o.w) < (o.h < t.h * .8 && t.x > o.x ? .8 : 4))); const G = []; frei.forEach(o => { const g = G.find(z => Math.abs(z[0].x + z[0].w - o.x - o.w) < 5 || Math.abs(z[0].x - o.x) < 5); if (g) g.push(o); else G.push([o]); });
  G.forEach(g => { g.sort((a, b) => a.y - b.y); const v = g.map(o => +o.s), up = v.every((n, i) => !i || n > v[i - 1]); if (!up || g.length < 2) return; const five = v.filter(n => n % 5 === 0).length >= v.length - 1 && v.length >= 2, eins = v.length >= 5 && v.every((n, i) => !i || n === v[i - 1] + 1) && g.every(o => T.some(t => Math.abs(t.y + t.h / 2 - o.y - o.h / 2) < o.h * .8)); if (!five && !eins) return;
    (pg.ln = pg.ln || []).push(...g.map(o => ({ n: +o.s, y: o.y + o.h / 2, x: o.x }))); pg.items = pg.items.filter(o => !g.includes(o)); });
}
// Zwei Spalten? Dann erst links, dann rechts lesen. bar = Hindernisse (Tabellen, Kästen), die über beide Spalten gehen
function vwSpalten(items, bar, X, depth = 0) {
  const rows = vwZeilen(items); if (depth > 2 || rows.length < 8) return [items]; const W = X.x1 - X.x0, cand = [];
  rows.forEach(r => { const V = r.L.filter(o => o.s.trim()); let e = V[0].x + V[0].w; for (let i = 1; i < V.length; i++) { if (V[i].x - e >= 13) { const c = (V[i].x + e) / 2; if (c > X.x0 + W * .24 && c < X.x0 + W * .76) cand.push(c); } e = Math.max(e, V[i].x + V[i].w); } }); if (cand.length < 4) return [items];
  const all = [...rows.map(r => ({ r, y: r.y0, y1: r.y1, hit: g => { const V = r.L.filter(o => o.s.trim()); return V.some((o, i) => o.x < g - 2 && o.x + o.w > g + 2 || i > 0 && V[i - 1].x + V[i - 1].w <= g && o.x >= g && o.x - V[i - 1].x - V[i - 1].w < o.sz * 1.15); }, l: g => r.L.some(o => o.s.trim() && o.x + o.w <= g + 2), rr: g => r.L.some(o => o.s.trim() && o.x >= g - 2) })), ...bar.map(b => ({ y: b.y, y1: b.y + b.h, hit: g => b.x < g - 4 && b.x + b.w > g + 4, l: () => false, rr: () => false }))].sort((a, b) => a.y - b.y); let best = null;
  vwUniq(cand, 3).forEach(g => { let i = 0; while (i < all.length) { let j = i, both = 0, l = 0, r = 0; while (j < all.length && !all[j].hit(g)) { const a = all[j].l(g), b = all[j].rr(g); if (a && b) both++; if (a) l++; if (b) r++; j++; } if (both >= 4 && l >= 5 && r >= 5 && (!best || both > best.both)) best = { g, i, j, both }; i = Math.max(j, i) + 1; } });
  if (!best) return [items]; let S = all.slice(best.i, best.j).filter(z => z.r); const rz = r => vwMed(r.L.filter(o => o.s.trim()).map(o => o.sz)), msz = vwMed(S.map(z => rz(z.r)));
  // Am Ende nur noch links und kleiner gesetzt: Das sind Fußnoten unter den Spalten
  { let n = 0; while (S.length - n > 8 && rz(S[S.length - 1 - n].r) < msz * .92) n++; while (n && S.slice(-n).filter(z => z.rr(best.g)).length > n / 2) n--; if (n) S = S.slice(0, -n); } const y0 = Math.min(...S.map(z => z.y)) - 1, y1 = Math.max(...S.map(z => z.y1)) + 1, cy = o => o.y + o.h / 2, inn = items.filter(o => cy(o) > y0 && cy(o) < y1), L = inn.filter(o => o.x + o.w / 2 < best.g), R = inn.filter(o => o.x + o.w / 2 >= best.g);
  // Linke Seite nur kurze Marken (Nummern, Namen)? Dann ist es keine Spalte
  const ch = A => A.reduce((n, o) => n + o.s.trim().length, 0); if (ch(L) < ch(R) * .18 || ch(R) < ch(L) * .18) return [items]; const up = items.filter(o => cy(o) <= y0), dn = items.filter(o => cy(o) >= y1);
  L.sp = R.sp = 1; return [...(up.length ? vwSpalten(up, bar, X, depth + 1) : []), L, R, ...(dn.length ? vwSpalten(dn, bar, X, depth + 1) : [])];
}
// Tabellenspalten, zwischen denen keine Linie steht: In fast jeder Zeile klafft an derselben Stelle eine Lücke
function vwLeerspalte(L, y1) {
  const Z = vwZeilen(L).map(r => { const S = []; r.L.filter(o => o.s.trim()).forEach(o => { const l = S[S.length - 1]; if (l && o.x - l.e < Math.max(9, o.sz * 1.1)) l.e = Math.max(l.e, o.x + o.w); else S.push({ a: o.x, e: o.x + o.w }); }); return { S, y: r.y0 }; }), D = Z.filter(z => z.S.length === 2); if (D.length < 3 || Z.some(z => z.S.length > 2) || D.length < Z.length * .6) return 0;
  const a = Math.max(...D.map(z => z.S[0].e)), b = Math.min(...D.map(z => z.S[1].a)); if (b - a < .5) return 0; const x = (a + b) / 2; return Z.filter(z => z.S.length === 1 && z.S[0].a < x && z.S[0].e > x).every(z => z.y < y1) ? x : 0;
}
function vwGeo(pg, doc, pi) {
  vwRandzahlen(pg); const tag = { pg: pi }, V = () => pg.items.filter(o => o.s.trim()), OBJ = []; const use = b => { const L = pg.items.filter(o => vwIn(o, b, 1)); pg.items = pg.items.filter(o => !L.includes(o)); return L; };
  // Unterstreichungen gehören zum Text und nicht zu Tabellen
  let hl = vwMerge(pg.hl, true), vl = vwMerge(pg.vl, false); const ul = []; const T0 = V(); hl = hl.filter(l => { const o = T0.filter(t => l.y - t.base > -1.5 && l.y - t.base < t.sz * .34 && t.x < l.x + l.w && t.x + t.w > l.x), c = o.reduce((a, t) => a + Math.min(t.x + t.w, l.x + l.w) - Math.max(t.x, l.x), 0); if (o.length && c > l.w * .72 && !vl.some(v => Math.abs(v.y - l.y) < 3 || Math.abs(v.y + v.h - l.y) < 3)) { ul.push(l); return false; } return true; });
  // Zusammenhängende Linien: Tabelle, Kasten, Karofeld
  const N = [...hl.map(l => ({ l, q: 1, b: { x: l.x, y: l.y, w: l.w, h: 0 } })), ...vl.map(l => ({ l, q: 0, b: { x: l.x, y: l.y, w: 0, h: l.h } }))], par = N.map((_, i) => i), find = i => (par[i] === i ? i : (par[i] = find(par[i]))); const tch = pg.ocr ? 7 : 4;
  N.forEach((a, i) => { if (!a.q) return; N.forEach((b, j) => { if (b.q) return; if (b.b.x >= a.b.x - tch && b.b.x <= a.b.x + a.b.w + tch && a.b.y >= b.b.y - tch && a.b.y <= b.b.y + b.b.h + tch) par[find(i)] = find(j); }); });
  const CMP = {}; N.forEach((n, i) => { const r = find(i); (CMP[r] = CMP[r] || []).push(n); }); const single = [], boxes = [];
  Object.values(CMP).forEach(C => {
    const h = C.filter(n => n.q).map(n => n.l), v = C.filter(n => !n.q).map(n => n.l); if (!h.length || !v.length) { single.push(...h); return; } const ys = vwUniq(h.map(l => l.y), pg.ocr ? 8 : 4), xs = vwUniq(v.map(l => l.x), pg.ocr ? 8 : 4), B = vwHull([...h.map(l => ({ x: l.x, y: l.y, w: l.w, h: 0 })), ...v.map(l => ({ x: l.x, y: l.y, w: 0, h: l.h }))]); if (B.x < xs[0] - 14) xs.unshift(B.x); if (B.x + B.w > xs[xs.length - 1] + 14) xs.push(B.x + B.w); if (B.y < ys[0] - 14) ys.unshift(B.y); if (B.y + B.h > ys[ys.length - 1] + 14) ys.push(B.y + B.h);
    if (ys.length > 2 && xs.length > 1 && xs.length < 6) for (let c = xs.length - 2; c >= 0; c--) { const x = vwLeerspalte(V().filter(o => vwIn(o, { x: xs[c], y: B.y, w: xs[c + 1] - xs[c], h: B.h })), ys[1]); if (x) { xs.splice(c + 1, 0, x); v.push({ x, y: B.y, h: B.h }); } }
    const nr = ys.length - 1, nc = xs.length - 1; if (nr < 1 || nc < 1) { single.push(...h.filter(l => l.w > 90)); return; } if (B.w > pg.w * .82 && B.h > pg.h * .8 && nr * nc <= 2) return; // Seitenrahmen
    const inn = V().filter(o => vwIn(o, B)); if (nr * nc === 1) { if (inn.length) boxes.push(B); else if (B.h > 42 && B.w > 90) OBJ.push({ t: 'lines', art: 'rahmen', n: Math.max(2, Math.round(B.h / 25.5)), box: B }); return; }
    const cw = B.w / nc, ch = B.h / nr; if (nr >= 4 && nc >= 8 && cw < 24 && ch < 24 && inn.length < nr * nc * .1) { OBJ.push({ t: 'lines', art: 'kaestchen', n: Math.max(2, Math.round(B.h / 25.5)), box: B }); return; }
    if (nc === 1 && !inn.length && nr >= 2) { OBJ.push({ t: 'lines', art: 'linien', n: nr, box: B }); return; }
    // Zellen; fehlt zwischen zweien die Linie, gehören sie zusammen
    const id = (r, c) => r * nc + c, pr = Array.from({ length: nr * nc }, (_, i) => i), fd = i => (pr[i] === i ? i : (pr[i] = fd(pr[i]))), mid = (a, i) => (a[i] + a[i + 1]) / 2; const tl = pg.ocr ? 9 : 5;
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) { if (c < nc - 1 && !v.some(l => Math.abs(l.x - xs[c + 1]) < tl && l.y <= mid(ys, r) && l.y + l.h >= mid(ys, r))) pr[fd(id(r, c + 1))] = fd(id(r, c)); if (r < nr - 1 && !h.some(l => Math.abs(l.y - ys[r + 1]) < tl && l.x <= mid(xs, c) && l.x + l.w >= mid(xs, c))) pr[fd(id(r + 1, c))] = fd(id(r, c)); }
    const cell = {}; for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) { const g = fd(id(r, c)); (cell[g] = cell[g] || { r, c, r1: r, c1: c }); cell[g].r = Math.min(cell[g].r, r); cell[g].c = Math.min(cell[g].c, c); cell[g].r1 = Math.max(cell[g].r1, r); cell[g].c1 = Math.max(cell[g].c1, c); }
    if (Object.keys(cell).length === 1) { boxes.push(B); return; } const rows = Array.from({ length: nr }, () => Array.from({ length: nc }, () => ({ els: [], span: 0, cont: 1 })));
    Object.values(cell).forEach(q => { const b = { x: xs[q.c], y: ys[q.r], w: xs[q.c1 + 1] - xs[q.c], h: ys[q.r1 + 1] - ys[q.r] }, L = use(b), els = vwAbs(vwZeilen(L), { x0: b.x + 4, x1: b.x + b.w - 4 }, pg, tag, ul), f = pg.rects.filter(z => z.fill && vwIn({ x: b.x + b.w / 2, y: b.y + b.h / 2, w: 0, h: 0 }, z, 0) && z.w * z.h < b.w * b.h * 6).pop(); rows[q.r][q.c] = { els, span: q.c1 - q.c + 1, fill: f ? f.fill.map(n => Math.round(n).toString(16).padStart(2, '0')).join('') : '' }; });
    OBJ.push({ t: 'table', rows, H: ys.slice(1).map((y, i) => y - ys[i]), grid: xs.slice(1).map((x, i) => x - xs[i]), bord: true, box: B });
  });
  // Farbflächen und runde Rahmen mit Text darin sind Kästen; ein Balken von einer Zeile Höhe ist nur eine Überschrift mit Hintergrund
  const inT = b => OBJ.some(o => o.t === 'table' && vwIn(b, o.box, 4) && b.w * b.h < o.box.w * o.box.h * 1.2); const bars = [];
  pg.rects.forEach(r => { if (r.w < 60 || r.h < 9 || inT(r) || r.w * r.h > pg.w * pg.h * .6) return; const L = V().filter(o => vwIn(o, r, 1)); if (!L.length) { if (r.str && r.rund && r.h > 50) OBJ.push({ t: 'lines', art: 'rahmen', n: Math.max(2, Math.round(r.h / 25.5)), box: r }); return; } if (r.h < vwMed(L.map(o => o.h)) * 2.4) { bars.push(r); return; } boxes.push({ x: r.x, y: r.y, w: r.w, h: r.h }); });
  // Schaubild im Rahmen: Pfeile und Bögen mit kurzen Beschriftungen bleiben als Ganzes ein Bild
  for (let i = boxes.length - 1; i >= 0; i--) { const b = boxes[i], A = pg.art.filter(a => vwIn(a, b, 3)); if (A.length < 3) continue; const h = vwHull(A); if (h.w * h.h < b.w * b.h * .2) continue; const Z = vwZeilen(V().filter(o => vwIn(o, b, 1))), lang = Z.filter(r => { let n = 0, m = 0, e = null; r.L.forEach(o => { n = e != null && o.x - e > o.sz * 1.6 ? o.s.length : n + o.s.length; e = o.x + o.w; m = Math.max(m, n); }); return m > 46; }).length; if (lang > Z.length * .34) continue; use(b); OBJ.push({ t: 'img', box: b, w: b.w, h: b.h }); boxes.splice(i, 1); }
  // Bilder und Zeichnungen; Text, der in einer Zeichnung liegt, bleibt Teil des Bildes
  const art = []; pg.art.filter(a => !inT(a) && a.w < pg.w * .9).forEach(a => { const g = art.filter(b => a.x < b.x + b.w + 9 && a.x + a.w > b.x - 9 && a.y < b.y + b.h + 9 && a.y + a.h > b.y - 9); if (!g.length) { art.push({ ...a, c: 1 }); return; } const u = { ...vwHull([a, ...g]), c: g.reduce((n, b) => n + b.c, 1) }; g.forEach(b => art.splice(art.indexOf(b), 1)); art.push(u); });
  const IM = pg.imgs.filter(b => !(b.w * b.h > pg.w * pg.h * .8)).map(b => ({ ...b })); art.forEach(a => { if (a.c >= 4 && a.w > 34 && a.h > 26 && !boxes.some(b => vwIoU(a, b) > .7)) IM.push(a); }); const IG = []; IM.sort((a, b) => b.w * b.h - a.w * a.h).forEach(b => { const o = IG.find(z => b.x < z.x + z.w + 4 && b.x + b.w > z.x - 4 && b.y < z.y + z.h + 4 && b.y + b.h > z.y - 4); if (o) Object.assign(o, vwHull([o, b])); else if (b.w > 20 && b.h > 20) IG.push(b); });
  IG.forEach(b => { if (OBJ.some(o => (o.t === 'table' || o.t === 'img') && vwIn(b, o.box, 2))) return; const t = V().filter(o => vwIn(o, b, 0)); if (t.length && t.reduce((a, o) => a + o.w * o.h, 0) > b.w * b.h * .3) return; if (t.length) use(b); OBJ.push({ t: 'img', box: b, w: b.w, h: b.h }); });
  // Kästen: ineinanderliegende und doppelte zusammenfassen
  boxes.sort((a, b) => a.w * a.h - b.w * b.h); const BX = []; boxes.forEach(b => { if (BX.some(z => vwIoU(z, b) > .75) || (b.h > pg.h * .55 && b.w > pg.w * .7) || OBJ.some(o => o.t === 'table' && vwIn(o.box, b, 4) && o.box.w * o.box.h > b.w * b.h * .4)) return; BX.push(b); });
  const X = (() => { const L = V(); const x0 = Math.min(...L.map(o => o.x), pg.w * .2), x1 = Math.max(...L.map(o => o.x + o.w), pg.w - x0 - 4); return { x0, x1: Math.min(x1, pg.w - 8) }; })();
  BX.forEach(b => { const L = use(b); if (!L.length) return; const id = 'x' + vwId(), els = vwAbs(vwZeilen(L), { x0: b.x + 5, x1: b.x + b.w - 5 }, pg, { ...tag, boxed: id, bbox: b }, ul); if (els.length) OBJ.push({ t: 'grp', els, box: b }); });
  // Schreiblinien: mehrere gleich lange Linien untereinander, zwischen denen nichts steht
  const free = single.filter(l => l.w > pg.w * .16 && !OBJ.some(o => l.y > o.box.y - 2 && l.y < o.box.y + o.box.h + 2 && l.x > o.box.x - 6 && l.x < o.box.x + o.box.w)).sort((a, b) => a.y - b.y); const used = new Set();
  free.forEach((l, i) => { if (used.has(l)) return; const g = [l]; for (let j = i + 1; j < free.length; j++) { const q = free[j], p = g[g.length - 1], d = q.y - p.y; if (Math.abs(q.x - l.x) > 12 || Math.abs(q.w - l.w) > 24 || d < 9) continue; if (d > 56 || (g.length > 1 && Math.abs(d - (g[1].y - g[0].y)) > 8)) break; if (V().some(o => o.base > p.y + 3 && o.base < q.y - 1 && o.x < l.x + l.w && o.x + o.w > l.x)) break; g.push(q); }
    if (g.length >= 2) { g.forEach(q => used.add(q)); const gap = (g[g.length - 1].y - g[0].y) / (g.length - 1); OBJ.push({ t: 'lines', art: 'linien', n: g.length, box: { x: l.x, y: g[0].y - gap * .7, w: l.w, h: g[g.length - 1].y - g[0].y + gap * .7 + 2 } }); } });
  free.forEach(l => { if (!used.has(l)) OBJ.push({ t: 'rule', box: { x: l.x, y: l.y - 1, w: l.w, h: 2 } }); });
  // Fließtext, Spalte für Spalte
  let F = []; vwSpalten(pg.items, OBJ.map(o => o.box), X).forEach(L => { const S = L.sp ? { x0: Math.min(...L.filter(o => o.s.trim()).map(o => o.x)), x1: Math.max(...L.filter(o => o.s.trim()).map(o => o.x + o.w)) } : X; F.push(...vwAbs(vwZeilen(L), S, pg, tag, ul)); });
  F.forEach(e => { if (bars.some(b => vwIn(e.box, b, 2))) e.bar = 1; if (e.box.y + e.box.h < pg.h * .058 || (e.box.y < pg.h * .05 && e.sz < 9.5)) e.zone = 'kopf'; else if (e.box.y > pg.h * .935) e.zone = 'fuss'; });
  // Tabellen, Bilder, Kästen, Linien an ihre Stelle im Lesefluss setzen
  OBJ.sort((a, b) => a.box.y - b.box.y).forEach(o => { const ov = e => Math.min(e.box.x + e.box.w, o.box.x + o.box.w) - Math.max(e.box.x, o.box.x) > Math.min(e.box.w, o.box.w) * .25, top = o.box.y + Math.min(8, o.box.h * .3); let at = F.findIndex(e => !e.zone && ov(e) && e.box.y > top - 2); if (at < 0) { const L = F.map((e, i) => [e, i]).filter(([e]) => ov(e) && e.zone !== 'fuss'); at = L.length ? L[L.length - 1][1] + 1 : F.findIndex(e => e.box.y > top); if (at < 0) at = F.length; } const N2 = o.t === 'grp' ? o.els : [{ id: vwId(), ...tag, ...o }]; F.splice(at, 0, ...N2); });
  F.forEach(e => { if (e.t === 'img') e.crop = 1; }); return F;
}
// Aus dem Seitenbild ausschneiden; max = längste Kante in Pixeln
function vwCrop(pg, b, pad = 0, max = 1400) {
  const k = pg.k, x = Math.max(0, (b.x - pad) * k), y = Math.max(0, (b.y - pad) * k), w = Math.min(pg.cv.width - x, (b.w + 2 * pad) * k), h = Math.min(pg.cv.height - y, (b.h + 2 * pad) * k), s = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s)); const q = c.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, c.width, c.height); q.drawImage(pg.cv, x, y, w, h, 0, 0, c.width, c.height); return c;
}
function vwSeiten(doc) {
  vwId.n = 0; doc.els = doc.pages.flatMap((pg, i) => vwGeo(pg, doc, i));
  // Kopf- und Fußzeilen, die sich auf den Seiten wiederholen
  if (doc.pages.length > 1) { const K = {}; doc.els.forEach(e => { if (e.t !== 'p') return; const pg = doc.pages[e.pg], rand = e.box.y < pg.h * .1 || e.box.y > pg.h * .9; if (!rand) return; const k = e.txt.replace(/\d+/g, '#').toLowerCase(); (K[k] = K[k] || []).push(e); }); Object.values(K).forEach(L => { if (new Set(L.map(e => e.pg)).size > 1) L.forEach(e => { e.zone = e.box.y < doc.pages[e.pg].h / 2 ? 'kopf' : 'fuss'; e.rep = 1; }); }); }
  // Absatz läuft über die Seite oder Spalte hinaus: wieder zusammensetzen
  for (let i = 1; i < doc.els.length; i++) { const e = doc.els[i]; if (e.t !== 'p' || e.zone || e.boxed || e.ver) continue; let j = i - 1; while (j >= 0 && doc.els[j].zone) j--; while (j >= 0 && doc.els[j].t === 'p' && doc.els[j].sz < e.sz - 1.2 && !doc.els[j].b) j--; const p = doc.els[j]; if (!p || p.t !== 'p' || p.boxed || p.ver || p.b || e.b || Math.abs(p.sz - e.sz) > (doc.pages[e.pg].ocr ? 3 : .6)) continue; const wrap = e.pg !== p.pg || e.box.y < p.box.y; if (!wrap || /[.!?:]\s*$/.test(p.txt) || vwMark(e.txt) || VR.gloL.test(e.txt) && e.txt.length < 160 && !/[-‐]\s*$/.test(p.txt) || !/^\s*[\p{Ll}]/u.test(e.txt) && !(p.L.length > 1 && e.L.length > 1 && p.L[p.L.length - 1].x1 > p.box.x + p.box.w - e.sz * 5)) continue;
    const hy = /\p{L}[-‐]\s*$/u.test(p.txt); if (hy) { const l = p.runs.filter(r => r.t.trim()).pop(); l.t = l.t.replace(/[-‐]\s*$/, ''); } const off = p.runs.reduce((a, r) => a + r.t.length, 0) + (hy ? 0 : 1); p.runs = [...p.runs, ...(hy ? [] : [{ t: ' ' }]), ...e.runs]; p.L.push(...e.L.map(l => ({ ...l, o: l.o + off, pg: e.pg }))); p.q.push(...e.q.map(q => ({ ...q, pg: e.pg }))); (p.more = p.more || []).push({ pg: e.pg, box: e.box }); const z = p.sz; vwPara(p); p.sz = z; doc.els.splice(i, 1); i--; }
  // Zeilennummern des Originals auf die Zeilen verteilen
  doc.pages.forEach((pg, pi) => { if (!pg.ln) return; const Z = doc.els.filter(e => e.t === 'p').flatMap(e => e.L.map(l => ({ l, e, p: l.pg ?? e.pg }))).filter(z => z.p === pi); const A = pg.ln.map(n => { let b = -1, d = 9; Z.forEach((z, i) => { const v = Math.abs(z.l.y + z.l.h / 2 - n.y), hx = n.x < z.l.x ? z.l.x - n.x : n.x - z.l.x1; const s = v + Math.max(0, hx) * .06; if (v < 8 && s < d && hx > -4 && hx < 90) { d = s; b = i; } }); return b < 0 ? null : { i: b, n: n.n }; }).filter(Boolean); if (!A.length) return; doc.ln = 1; A.sort((a, b) => a.i - b.i); const e0 = Z[A[0].i].e;
    A.forEach((a, k) => { const to = A[k + 1] ? A[k + 1].i : Math.min(Z.length, a.i + 9); for (let i = a.i; i < to; i++) { const n = a.n + i - a.i; if (A[k + 1] ? n < A[k + 1].n : n < a.n + 5) Z[i].l.n = n; } }); for (let i = A[0].i - 1; i >= 0 && A[0].n - (A[0].i - i) >= 1; i--) if (!Z[i].e.b || Z[i].e === e0) Z[i].l.n = A[0].n - (A[0].i - i); });
}
