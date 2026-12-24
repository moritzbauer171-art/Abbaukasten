
/* ================= Blatt verwandeln: Der Flug der Wörter =================
   Jedes Wort löst sich vom alten Blatt und landet an seinem neuen Platz. Gezeichnet wird auf einer einzigen Zeichenfläche über der Bühne,
   denn Hunderte einzelne Elemente ruckeln. Ablauf:
     1. wfAlt / wfDom   Wörter des alten und des neuen Blatts mit ihren Rechtecken auf dem Bildschirm
     2. wfPaare         Zuordnung über die Buchstabenfolge je Teil; Trennstriche am Zeilenende stören dabei nicht
     3. wfBilder        Ein großes Sammelbild mit allen Wörtern: altes Aussehen, Farbe des Teils, neues Aussehen
     4. vwWortFlug      Die Uhr. Bausteine erscheinen erst leer (.vw-hohl) und bekommen ihren Text, wenn alle Wörter gelandet sind
   Was nicht übernommen wurde, bleibt auf dem alten Blatt stehen; Übernommenes wird dort blass (vwBlass). Alte Zeilennummern fallen herunter.
   Ein Klick, eine Taste oder Scrollen überspringt den Flug. Ruckelt ein Gerät deutlich, fliegen beim nächsten Mal wieder ganze Teile (vwFlug). */
const wfN = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
// Zwei Punkte heißen: zu langsam, für 30 Tage. Einmal Ruckeln zählt einen, Stocken gleich zwei
const wfLahm = v => { try { let [n, t] = JSON.parse(localStorage.getItem('abw.vwlahm') || '[0,0]'); if (Date.now() - t > 30 * 864e5) n = 0; if (v) { n += v; localStorage.setItem('abw.vwlahm', JSON.stringify([n, Date.now()])); } return n > 1; } catch { return false; } };
const wfZufall = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

// Wörter aus dem Dokument: { s, n, r (Rechteck), st (Schrift), host }. Bricht ein Wort um, wird jeder Teil ein eigenes Wort
function wfDom(root, hostOf) {
  const W = [], tw = document.createTreeWalker(root, 4), rg = document.createRange(), ST = new Map(); let t;
  while ((t = tw.nextNode())) {
    const p = t.parentElement; if (!p || !t.nodeValue.trim() || p.closest('style,script,svg,.ln-no,.task-no')) continue; const host = hostOf ? hostOf(p) : null; if (hostOf && !host) continue;
    let st = ST.get(p); if (!st) { const c = getComputedStyle(p); if (c.visibility === 'hidden' || c.display === 'none') continue; st = { fs: parseFloat(c.fontSize), f: c.fontFamily, w: p.closest('.task-body b') ? '400' : c.fontWeight, i: c.fontStyle, c: c.color, ls: parseFloat(c.letterSpacing) || 0, up: c.textTransform === 'uppercase' }; ST.set(p, st); }
    const v = t.nodeValue, re = /[^\s\u00a0]+/g; let m;
    while ((m = re.exec(v))) {
      const add = (a, b, r) => { let s = v.slice(a, b).replace(/\u00ad/g, ''); if (st.up) s = s.toUpperCase(); if (s && r.width > .5) W.push({ s, n: wfN(s), r: { x: r.left, y: r.top, w: r.width, h: r.height }, st, host }); };
      rg.setStart(t, m.index); rg.setEnd(t, m.index + m[0].length); const R = [...rg.getClientRects()].filter(r => r.width > .5); if (!R.length) continue; if (R.length === 1) { add(m.index, m.index + m[0].length, R[0]); continue; }
      let a = m.index, y = null; for (let i = m.index; i <= m.index + m[0].length; i++) { let q = null; if (i < m.index + m[0].length) { rg.setStart(t, i); rg.setEnd(t, i + 1); q = rg.getClientRects()[0]; if (!q || !q.width) continue; if (y == null) y = q.top; } if (!q || Math.abs(q.top - y) > 3) { rg.setStart(t, a); rg.setEnd(t, i); const z = [...rg.getClientRects()].find(r => r.width > .5); if (z && i > a) add(a, i, z); a = i; y = q && q.top; } }
    }
  }
  return W;
}
// Wörter des alten Blatts. PDF und Foto: aus den gelesenen Stellen, das Aussehen kommt vom Papier selbst
function wfAlt() {
  const D = VW.doc, W = [], mc = document.createElement('canvas').getContext('2d'); mc.font = '20px Arial';
  D.pages.forEach((P, i) => {
    const pn = vwQ(`#vw-alt .vw-pg[data-p="${i}"]`); if (!pn) return; const R = pn.getBoundingClientRect(), q = R.width / P.w;
    if (!P.cv) { wfDom(pn.querySelector('.vw-pap') || pn).forEach(o => { let e = null; o.pg = i; o.b = { x: (o.r.x - R.left) / q, y: (o.r.y - R.top) / q, w: o.r.w / q, h: o.r.h / q }; W.push(o); void e; }); return; }
    const k = Math.min(P.cv.width, Math.ceil(R.width * Math.min(2, devicePixelRatio || 1) * 1.4)) / P.w, c = document.createElement('canvas'); c.width = Math.round(P.w * k); c.height = Math.round(P.h * k); const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(P.cv, 0, 0, c.width, c.height);
    const I = x.getImageData(0, 0, c.width, c.height), lum = j => I.data[j] * .3 + I.data[j + 1] * .59 + I.data[j + 2] * .11; P.wf = { I, k };
    (P.wo || []).forEach(o => {
      const T = o.s.split(/(\s+)/).filter(Boolean); if (T.length < 2) { W.push({ s: o.s.trim(), b: { x: o.x, y: o.y, w: o.w, h: o.h }, pg: i }); return; }
      // Mehrere Wörter in einem Stück: nach Schriftbreite teilen und die Schnitte in die nächste Lücke rücken
      const B = T.map(s => mc.measureText(s).width), sum = B.reduce((a, b) => a + b, 0) || 1; let u = 0; const y0 = Math.max(0, Math.floor((o.y - o.h * .1) * k)), y1 = Math.min(c.height, Math.ceil((o.y + o.h * 1.15) * k)), frei = X => { const a = Math.round(X * k); if (a < 0 || a >= c.width) return true; let lo = 255, hi = 0; for (let yy = y0; yy < y1; yy++) { const l = lum((yy * c.width + a) * 4); if (l < lo) lo = l; if (l > hi) hi = l; } return hi - lo < 46; };
      const schnitt = X => { const S = 1 / k, w = o.h * .75; let best = null, a = null; for (let z = X - w; z <= X + w; z += S) { if (frei(z)) { if (a == null) a = z; } else if (a != null) { const m = (a + z - S) / 2, L = z - a; if (L > S * 1.5 && (!best || L - Math.abs(m - X) * .5 > best.p)) best = { p: L - Math.abs(m - X) * .5, a, e: z - S }; a = null; } } return best; };
      let links = o.x; T.forEach((s, j) => { const w = B[j] / sum * o.w; if (/^\s/.test(s)) { u += w; return; } const x0 = links, g = j < T.length - 1 ? schnitt(o.x + u + w + (B[j + 1] / sum * o.w) / 2) : null, x1 = g ? g.a : o.x + u + w; W.push({ s, b: { x: x0, y: o.y, w: Math.max(2, x1 - x0), h: o.h }, pg: i }); links = g ? g.e : o.x + u + w + (B[j + 1] || 0) / sum * o.w; u += w; });
    });
  });
  W.forEach(o => { const pn = vwQ(`#vw-alt .vw-pg[data-p="${o.pg}"]`), P = D.pages[o.pg], R = pn.getBoundingClientRect(), q = R.width / P.w; o.n = wfN(o.s); if (!o.r) { const p = o.b.h * .16; o.b = { x: o.b.x - .6, y: o.b.y - p, w: o.b.w + 1.2, h: o.b.h + 2 * p }; o.r = { x: R.left + o.b.x * q, y: R.top + o.b.y * q, w: o.b.w * q, h: o.b.h * q }; } });
  // Welchem Teil gehört das Wort?
  const F = VW.T.flatMap(t => (t.fl || []).map(f => ({ t, f }))); W.forEach(o => { const mx = o.b.x + o.b.w / 2, my = o.b.y + o.b.h / 2, L = F.filter(({ f }) => f.pg === o.pg && mx >= f.box.x - 4 && mx <= f.box.x + f.box.w + 4 && my >= f.box.y - 4 && my <= f.box.y + f.box.h + 4).sort((a, b) => a.f.box.w * a.f.box.h - b.f.box.w * b.f.box.h)[0]; o.t = L ? L.t : null; });
  return W;
}
// Zuordnung: Das neue Wort sucht seine Buchstaben im alten Teil, möglichst dort, wo das vorige aufgehört hat
function wfPaare(A, N) {
  const reihe = L => { const S = { s: '', at: [], an: new Set(), en: new Set() }; L.forEach(o => { if (!o.n) return; S.an.add(S.s.length); [...o.n].forEach((c, i) => { S.at.push([o, i]); }); S.s += [...o.n].map(c => c[0]).join(''); S.en.add(S.s.length); }); return S; };
  const teil = new Map(), von = o => { const t = o.host.dataset.bid; return t; }, bidT = t => (t.art === 'kopf' ? 'meta' : t.bid); A.forEach(o => { o.zu = 0; if (!o.t || o.t.art === 'weg') return; const k = bidT(o.t); if (!teil.has(k)) teil.set(k, []); teil.get(k).push(o); });
  const R = new Map([...teil].map(([k, L]) => [k, reihe(L)])), alle = reihe(A), PT = new Map(), F = []; let vorTr = false;
  const such = (S, n, ptr, offen) => { let best = -1, bp = 1e9; for (let p = S.s.indexOf(n); p >= 0; p = S.s.indexOf(n, p + 1)) { if (!(S.an.has(p) || vorTr && p === ptr) || !(S.en.has(p + n.length) || offen || p === ptr && n.length > 1)) continue; let frei = true; for (let i = p; i < p + n.length; i++) if (S.at[i][0].weg && S.at[i][0].weg.has(S.at[i][1])) { frei = false; break; } if (!frei) continue; const d = p >= ptr ? p - ptr : (ptr - p) * 1.5 + 20; if (d < bp) { bp = d; best = p; } } return best; };
  N.forEach(o => {
    if (!o.n) return; const k = von(o), S = R.get(k), offen = /[-‐]$/.test(o.s), ptr = PT.get(k) || 0; let X = S, p = S ? such(S, o.n, ptr, offen) : -1; if (p < 0 && o.n.length > 3) { X = alle; p = such(alle, o.n, 0, offen); } vorTr = p >= 0 && !X.en.has(p + o.n.length); if (p < 0) return; if (X === S) PT.set(k, p + o.n.length);
    let i = 0; while (i < o.n.length) { const a = X.at[p + i][0], a0 = X.at[p + i][1]; let j = i; while (j < o.n.length && X.at[p + j][0] === a) { (a.weg = a.weg || new Set()).add(X.at[p + j][1]); j++; } F.push({ a, n: o, a0: a0 / a.n.length, a1: (a0 + j - i) / a.n.length, n0: i / o.n.length, n1: j / o.n.length }); a.zu++; o.da = 1; i = j; }
  });
  return F;
}
// Das Sammelbild. K: Auflösung gegenüber dem Bildschirm
function wfBilder(A, N, K) {
  const L = [], put = (w, h, mal) => { const o = { w: Math.ceil(w * K) + 4, h: Math.ceil(h * K) + 4, mal }; L.push(o); return o; }, mc = document.createElement('canvas').getContext('2d');
  const schrift = (o, c) => (x, q) => { const z = o.r.h; x.font = `${o.st.i} ${o.st.w} ${100}px ${o.st.f}`; const m = x.measureText('Hg'), hh = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent || 120, fs = z / hh * 100, asc = m.fontBoundingBoxAscent / hh * z; x.font = `${o.st.i} ${o.st.w} ${fs * K}px ${o.st.f}`; if ('letterSpacing' in x) x.letterSpacing = o.st.ls ? `${o.st.ls * fs / o.st.fs * K}px` : '0px'; x.fillStyle = c; x.textBaseline = 'alphabetic'; const w = x.measureText(o.s).width || 1, soll = o.r.w * K; x.save(); x.translate(q.x + 2, q.y + 2 + asc * K); x.scale(Math.abs(soll / w - 1) < .12 ? soll / w : 1, 1); x.fillText(o.s, 0, 0); x.restore(); };
  const papier = o => (x, q) => { // Tinte vom Untergrund lösen
    const P = VW.doc.pages[o.pg], { I, k } = P.wf, W = I.width, x0 = Math.max(0, Math.round(o.b.x * k)), y0 = Math.max(0, Math.round(o.b.y * k)), w = Math.min(W - x0, Math.max(1, Math.round(o.b.w * k))), h = Math.min(I.height - y0, Math.max(1, Math.round(o.b.h * k))); if (w < 1 || h < 1) return; const V = []; for (let y = 0; y < h; y++) for (let z = 0; z < w; z++) { const j = ((y0 + y) * W + x0 + z) * 4; V.push(I.data[j] * .3 + I.data[j + 1] * .59 + I.data[j + 2] * .11); }
    const S = [...V].sort((a, b) => a - b), grund = S[S.length * (S[0] + S[S.length - 1] > 2 * S[S.length >> 1] ? .2 : .72) | 0], ext = Math.abs(S[0] - grund) > Math.abs(S[S.length - 1] - grund) ? S[S.length * .015 | 0] : S[S.length * .985 | 0], d = ext - grund || 1; let r = 0, g = 0, b = 0, n = 0, R = 0, G = 0, B = 0, m = 0; const D = new ImageData(w, h);
    V.forEach((l, i) => { const a = Math.max(0, Math.min(1, ((l - grund) / d - .1) / .8)), j = ((y0 + (i / w | 0)) * W + x0 + i % w) * 4; D.data[i * 4 + 3] = a * 255; if (a > .85) { r += I.data[j]; g += I.data[j + 1]; b += I.data[j + 2]; n++; } else if (a < .02) { R += I.data[j]; G += I.data[j + 1]; B += I.data[j + 2]; m++; } }); n = n || 1; for (let i = 0; i < w * h; i++) { D.data[i * 4] = r / n; D.data[i * 4 + 1] = g / n; D.data[i * 4 + 2] = b / n; } o.grund = m ? `rgb(${R / m | 0},${G / m | 0},${B / m | 0})` : '#fff';
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(D, 0, 0); x.drawImage(c, q.x + 2, q.y + 2, q.w - 4, q.h - 4); };
  A.forEach(o => { o.bi = put(o.r.w, o.r.h, o.st ? schrift(o, o.st.c) : papier(o)); }); N.forEach(o => { if (!o.da) return; o.bi = put(o.r.w, o.r.h, schrift(o, o.st.c)); o.bf = put(o.r.w, o.r.h, schrift(o, o.farbe)); });
  const BW = 2048; let x = 0, y = 0, zh = 0; [...L].sort((a, b) => b.h - a.h).forEach(o => { if (x + o.w > BW) { x = 0; y += zh; zh = 0; } o.x = x; o.y = y; x += o.w; zh = Math.max(zh, o.h); }); const c = document.createElement('canvas'); c.width = BW; c.height = Math.max(1, y + zh); const g = c.getContext('2d'); L.forEach(o => o.mal(g, o)); void mc; return c;
}
// Übernommenes auf dem alten Blatt blass zeigen; was die Selbstkontrolle vermisst, bleibt kräftig
function vwBlass() {
  document.querySelectorAll('#vw-alt .vw-bl').forEach(n => n.remove()); if (vwEng() || VW.st !== 'fertig' || !VW.doc) return; VW.doc.pages.forEach((P, i) => { const pn = vwQ(`#vw-alt .vw-pg[data-p="${i}"]`), v = pn && pn.querySelector('.vw-rgs'); if (!v) return; const c = document.createElement('canvas'); c.className = 'vw-bl'; c.width = 600; c.height = Math.round(600 * P.h / P.w); const x = c.getContext('2d'), k = 600 / P.w; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); (VW.kon || []).filter(f => f.pg === i && f.box).forEach(f => x.clearRect((f.box.x - 4) * k, (f.box.y - 4) * k, (f.box.w + 8) * k, (f.box.h + 8) * k)); pn.insertBefore(c, v); });
}

// Der Klick, der überspringt, soll nicht gleich noch etwas auf dem Blatt öffnen
function wfSchluck() { const s = new AbortController(); addEventListener('click', e => { s.abort(); if (e.target.closest && e.target.closest('.vw-b')) { e.stopPropagation(); e.preventDefault(); } }, { capture: true, signal: s.signal }); setTimeout(() => s.abort(), 700); }
async function vwWortFlug(run) {
  const r = $('#vw'), fly = vwQ('#vw-fly'), ne = vwQ('#vw-neu'), al = vwQ('#vw-alt'), eng = vwEng(), ab = () => run !== VW.run || !VW.on; let schluss = null, aus = false; const weiter = () => { aus = true; if (schluss) schluss(); };
  r.dataset.st = 'flug'; r.classList.add('wf'); const msg = vwQ('#vw-msg'); if (msg) msg.innerHTML = `Erkannt. Jetzt wird neu gesetzt … <small>${matchMedia('(pointer: coarse)').matches ? 'Tippen' : 'Klick'} überspringt</small>`; document.querySelectorAll('#vw-alt .vw-strahl').forEach(n => n.classList.add('aus')); vwRegionen(false);
  const Z = [...ne.querySelectorAll('.page [data-bid]')].filter(n => !n.parentElement.closest('[data-bid]')), stop = new AbortController(), horch = (n, e) => r.addEventListener(n, ev => { if (ev.type === 'pointerdown' && ev.target.closest('.vw-h')) return; if (ev.type === 'keydown' && ev.key === 'Escape') return; if (ev.type === 'keydown') ev.preventDefault(); if (ev.type === 'pointerdown') wfSchluck(); weiter(); }, { capture: true, signal: stop.signal, passive: false, ...e }); ['pointerdown', 'wheel', 'keydown'].forEach(n => horch(n)); addEventListener('resize', weiter, { signal: stop.signal });
  let cv = null; const zu = () => { stop.abort(); if (cv) cv.remove(); document.querySelectorAll('#vw-alt .vw-pf').forEach(n => n.remove()); Z.forEach(n => n.classList.remove('vw-zu', 'vw-hohl')); ne.querySelectorAll('.vw-zu').forEach(n => n.classList.remove('vw-zu')); r.classList.remove('wf-an'); VW.doc && VW.doc.pages.forEach(p => { delete p.wf; }); };
  try {
    // Vorbereiten, solange die Teile aufleuchten
    void r.offsetWidth; document.querySelectorAll('#vw-alt .vw-rg,#vw-alt .vw-tb').forEach(b => b.classList.add('an')); const t00 = performance.now(), N = wfDom(ne, p => { const h = p.closest('.page [data-bid]'); return h && Z.includes(h) ? h : h && h.parentElement.closest('[data-bid]') || null; }).filter(o => o.host); Z.forEach(n => n.classList.add('vw-zu'));
    const bT = new Map(VW.T.map(t => [t.art === 'kopf' ? 'meta' : t.bid, t])); N.forEach(o => { const t = bT.get(o.host.dataset.bid); o.farbe = (t && VW_ART[t.art] || VW_ART.kopf).c; }); const A = wfAlt(), F = wfPaare(A, N), dpr = Math.min(2, devicePixelRatio || 1); await wait(0); if (ab()) { zu(); return; } const AT = wfBilder(A, N, dpr * 1.3), K = dpr * 1.3;
    const BR = fly.getBoundingClientRect(), vh = al.getBoundingClientRect(), nh = ne.getBoundingClientRect(), da = (o, h) => o.y + o.h > h.top && o.y < h.bottom, zf = wfZufall(7); const sub = (R, a, b) => ({ x: R.x + R.w * a, y: R.y, w: R.w * (b - a), h: R.h });
    // Bilder fliegen als Ganzes
    const IM = []; VW.T.filter(t => t.art === 'bild').forEach(t => { const h = Z.find(n => n.dataset.bid === t.bid), im = h && h.querySelector('img'), f = (t.fl || [])[0], P = f && VW.doc.pages[f.pg]; if (!im || !f) return; const pn = vwQ(`#vw-alt .vw-pg[data-p="${f.pg}"]`).getBoundingClientRect(), q = pn.width / P.w, e = t.els.find(x => x.t === 'img') || {}, bx = e.box || f.box, z = im.getBoundingClientRect(), o = { x: pn.left + bx.x * q, y: pn.top + bx.y * q, w: bx.w * q, h: bx.h * q }; IM.push({ bild: im, host: h, o, z: { x: z.left, y: z.top, w: z.width, h: z.height }, pg: f.pg, b: bx }); });
    // Fahrplan in Leserichtung des neuen Blatts
    const J = F.map(f => ({ ...f, o: sub(f.a.r, f.a0, f.a1), z: sub(f.n.r, f.n0, f.n1), host: f.n.host })).concat(IM).filter(j => da(j.o, vh) || da(j.z, nh)); const ord = new Map(Z.map((n, i) => [n, i])); J.forEach((j, i) => { j.i = i; }); J.sort((a, b) => ord.get(a.host) - ord.get(b.host) || a.i - b.i);
    const span = Math.min(1350, 450 + J.length * 4), cl = (v, a, b) => Math.max(a, Math.min(b, v)); J.forEach((j, i) => {
      j.t0 = 60 + i / Math.max(1, J.length) * span + zf() * 90; j.d = 760 + zf() * 240; if (!da(j.o, vh)) { j.o.y = cl(j.o.y, vh.top - 12, vh.bottom + 4); j.ein = 1; } if (!da(j.z, nh)) { j.z.y = cl(j.z.y, nh.top - 12, nh.bottom + 4); j.raus = 1; }
      ['o', 'z'].forEach(k => { j[k] = { ...j[k], x: j[k].x - BR.left, y: j[k].y - BR.top }; }); const dx = j.z.x - j.o.x, a = zf(), b = zf(); j.c1 = { x: j.o.x + dx * .1 + (a - .5) * 50, y: j.o.y - 34 - a * 90 }; j.c2 = { x: j.z.x - dx * .3 + (b - .5) * 60, y: j.z.y + (b - .42) * (eng ? 90 : 190) }; j.gr = eng ? .25 + a * .5 : .45 + a * a * 1.5; j.dr = (zf() - .5) * .55; j.e = j.t0 + j.d; });
    // Bausteine: leer erscheinen, sobald das erste Wort naht, und den Text bekommen, wenn das letzte gelandet ist
    let vor = 300; const BL = Z.map(n => { const L = J.filter(j => j.host === n), b = L.length ? { n, L, auf: Math.min(...L.map(j => j.e)) - 360, fertig: Math.max(...L.map(j => j.e)) } : { n, L, auf: vor, fertig: vor + 60 }; vor = Math.max(vor, b.fertig); let k = 0; n.querySelectorAll('.ln-no').forEach(x => { if (x.textContent.trim() || (x.dataset.n || 1) % 5 === 0) x.style.setProperty('--k', k++); }); k = 0; n.querySelectorAll('.task-no,.wl').forEach(x => x.style.setProperty('--k', k++)); return b; });
    const ende = Math.max(700, ...BL.map(b => b.fertig)) + 40; J.sort((a, b) => a.gr - b.gr);
    // Was nicht mitfliegt: Zeilennummern fallen, der Rest verblasst, Vermisstes bleibt stehen
    const fehlt = o => (VW.kon || []).some(f => f.pg === o.pg && f.box && f.box.w * f.box.h < 4e4 && vwIn(o.b, f.box, 3)), lz = (VW.doc.lz || 0) + VW.doc.pages.reduce((a, p) => a + (p.lz || 0), 0); const G = [];
    const zahl = o => lz && /^\d{1,3}$/.test(o.s) && (!o.t || o.t.art === 'material' || o.t.art === 'weg'); const rest = A.filter(o => !o.zu && da(o.r, vh) && !fehlt(o)); VW.doc.pages.forEach((P, i) => (P.rzb || []).forEach(b => { if (rest.some(o => o.pg === i && vwIn(o.b, b, 3)) || !P.wf) return; const pn = vwQ(`#vw-alt .vw-pg[data-p="${i}"]`).getBoundingClientRect(), q = pn.width / P.w, B = { x: b.x - 1.5, y: b.y - 1.5, w: b.w + 3, h: b.h + 3 }, k = P.cv.width / P.w; G.push({ fall: 1, pg: i, b: B, crop: [P.cv, B.x * k, B.y * k, B.w * k, B.h * k], o: { x: pn.left + B.x * q - BR.left, y: pn.top + B.y * q - BR.top, w: B.w * q, h: B.h * q } }); }));
    rest.forEach(o => G.push({ fall: zahl(o), a: o, pg: o.pg, b: o.b, o: { x: o.r.x - BR.left, y: o.r.y - BR.top, w: o.r.w, h: o.r.h } })); G.forEach(g => { g.t0 = g.fall ? 80 + zf() * 420 : 200 + zf() * span; g.d = g.fall ? 950 : 420; g.vx = (zf() - .5) * 90; g.dr = (zf() - .5) * 7; });
    // Zeichenflächen: eine über der Bühne, eine je altem Blatt zum Abdecken
    let gt = dpr; cv = document.createElement('canvas'); cv.className = 'vw-wf'; const g = cv.getContext('2d'), mass = () => { cv.width = Math.round(BR.width * gt); cv.height = Math.round(BR.height * gt); }; mass(); fly.append(cv);
    const PF = VW.doc.pages.map((P, i) => { const pn = vwQ(`#vw-alt .vw-pg[data-p="${i}"]`); if (!pn || eng) return null; const c = document.createElement('canvas'), w = Math.round(pn.offsetWidth * dpr); c.className = 'vw-pf'; c.width = w; c.height = Math.round(w * P.h / P.w); pn.insertBefore(c, pn.querySelector('.vw-rgs')); return { x: c.getContext('2d'), k: w / P.w, pn }; });
    const HG = new Map(), grund = o => { if (o.a && o.a.grund) return o.a.grund; const w = o.a && o.a.st ? o.a : null; if (!w) return '#fff'; const p = PF[o.pg]; let e = null; if (p) { const R = p.pn.getBoundingClientRect(), x = R.left + (o.b.x + o.b.w / 2) / VW.doc.pages[o.pg].w * R.width, y = R.top + (o.b.y + o.b.h / 2) / VW.doc.pages[o.pg].h * R.height; e = document.elementsFromPoint(x, y).find(n => p.pn.contains(n) && !n.closest('.vw-rgs') && !n.classList.contains('vw-pf') && !/^rgba\(0, 0, 0, 0\)|transparent/.test(HG.get(n) || (HG.set(n, getComputedStyle(n).backgroundColor), HG.get(n)))); } return e ? HG.get(e) : '#fff'; }, decke = o => { const p = PF[o.pg], b = o.b || o.a.b; if (!p || !b) return; p.x.fillStyle = grund(o); const v = .9 * dpr; p.x.fillRect(b.x * p.k - v, b.y * p.k - v, b.w * p.k + 2 * v, b.h * p.k + 2 * v); };
    J.forEach(j => { if (j.a) { j.pg = j.a.pg; j.b = sub(j.a.b, j.a0, j.a1); } }); if (!eng) [...J, ...G].forEach(o => { o.gd = grund(o); });
    await wait(Math.max(0, 420 - (performance.now() - t00))); if (ab()) { zu(); return; } r.classList.add('wf-an'); if (eng) r.dataset.tab = 'beide'; if (eng) document.querySelectorAll('#vw-alt .vw-rg').forEach(n => n.classList.remove('an'));
    const teil = (b, a0, a1) => [b.x + 2 + (b.w - 4) * a0, b.y + 1, Math.max(1, (b.w - 4) * (a1 - a0)), b.h - 2], e3 = u => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), mix = (a, b, u) => a + (b - a) * u, zeig = (b, a0, a1, x, y, w, h, al2) => { if (al2 <= .01) return; g.globalAlpha = al2; const s = teil(b, a0, a1), pd = 1 / K; g.drawImage(AT, s[0], s[1], s[2], s[3], x, y - pd, w, h + 2 * pd); };
    let t0 = 0, letzt = 0; const DT = []; await new Promise(fertig => {
      schluss = fertig; if (aus) { fertig(); return; } const not = setTimeout(fertig, ende + 2600);
      const bild = now => {
        if (ab() || aus) { clearTimeout(not); fertig(); return; } if (!t0) { t0 = now; letzt = now; } const T = now - t0; if (T) DT.push(now - letzt); letzt = now;
        // Zu langsam? Erst gröber zeichnen, dann abkürzen
        if (DT.length === 12) { const m = [...DT].sort((a, b) => a - b)[6]; if (m > 90) { wfLahm(2); clearTimeout(not); fertig(); return; } if (m > 42) { wfLahm(1); gt = 1; mass(); } }
        BL.forEach(b => { if (!b.z && T >= b.auf) { b.z = 1; b.n.classList.remove('vw-zu'); b.n.classList.add('vw-hohl', 'vw-auf'); } if (b.z === 1 && T >= b.fertig) { b.z = 2; b.n.classList.remove('vw-hohl', 'vw-auf'); b.n.classList.add('vw-dran'); } });
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(gt, 0, 0, gt, 0, 0); g.imageSmoothingQuality = 'medium';
        for (const o of G) { if (T < o.t0) { if (eng) { g.globalAlpha = 1; if (o.a) zeig(o.a.bi, 0, 1, o.o.x, o.o.y, o.o.w, o.o.h, 1); } continue; } if (!o.weg) { o.weg = 1; decke(o); } const u = (T - o.t0) / o.d; if (u >= 1) continue; const s = u * o.d / 1000, x = o.o.x + (o.fall ? o.vx * s : 0), y = o.o.y + (o.fall ? -60 * s + 620 * s * s : 0); g.save(); g.translate(x + o.o.w / 2, y + o.o.h / 2); if (o.fall) { g.rotate(o.dr * s); g.scale(1 + s, 1 + s); } if (o.a) zeig(o.a.bi, 0, 1, -o.o.w / 2, -o.o.h / 2, o.o.w, o.o.h, o.fall ? Math.min(1, (1 - u) * 2.2) : 1 - u); else { g.globalAlpha = Math.min(1, (1 - u) * 2.2); g.drawImage(...o.crop, -o.o.w / 2, -o.o.h / 2, o.o.w, o.o.h); } g.restore(); }
        for (const j of J) {
          const b = j.bl || (j.bl = BL.find(q => q.n === j.host)); if (b.z === 2) continue; if (T < j.t0) { if (eng) { if (j.bild) { g.globalAlpha = 1; g.drawImage(j.bild, j.o.x, j.o.y, j.o.w, j.o.h); } else zeig(j.a.bi, j.a0, j.a1, j.o.x, j.o.y, j.o.w, j.o.h, 1); } continue; } if (!j.weg) { j.weg = 1; decke(j); }
          const u = Math.min(1, (T - j.t0) / j.d); if (u >= 1) { if (j.raus) continue; if (j.bild) { g.globalAlpha = 1; g.drawImage(j.bild, j.z.x, j.z.y, j.z.w, j.z.h); } else zeig(j.n.bi, j.n0, j.n1, j.z.x, j.z.y, j.z.w, j.z.h, 1); continue; }
          const e = e3(u), i = 1 - e, sn = Math.sin(Math.PI * e), x = i * i * i * j.o.x + 3 * i * i * e * j.c1.x + 3 * i * e * e * j.c2.x + e * e * e * j.z.x, y = i * i * i * j.o.y + 3 * i * i * e * j.c1.y + 3 * i * e * e * j.c2.y + e * e * e * j.z.y, w = mix(j.o.w, j.z.w, e), h = mix(j.o.h, j.z.h, e), sk = 1 + sn * (j.bild ? .06 : j.gr); g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(sn * j.dr * (j.bild ? .15 : 1)); g.scale(sk, sk); const al2 = (j.ein ? Math.min(1, u * 5) : 1) * (j.raus ? Math.min(1, (1 - u) * 5) : 1);
          if (j.bild) { g.globalAlpha = al2; g.shadowColor = 'rgba(22,30,52,.35)'; g.shadowBlur = 24 * sn; g.shadowOffsetY = 10 * sn; g.drawImage(j.bild, -w / 2, -h / 2, w, h); } else { const f = Math.min(1, u / .22), n = Math.max(0, (u - .82) / .18); if (f < 1) zeig(j.a.bi, j.a0, j.a1, -w / 2, -h / 2, w, h, al2 * (1 - f * f)); if (n < 1) zeig(j.n.bf, j.n0, j.n1, -w / 2, -h / 2, w, h, al2 * Math.min(1, f * 1.4) * (1 - n * n)); if (n > 0) zeig(j.n.bi, j.n0, j.n1, -w / 2, -h / 2, w, h, al2 * n); } g.restore();
        }
        g.globalAlpha = 1; if (T < ende) requestAnimationFrame(bild); else { clearTimeout(not); fertig(); }
      }; requestAnimationFrame(bild);
    }); { const L = N.filter(o => o.n.length > 1 && !o.host.matches('.blk-head')); VW.wfZeit = { n: J.length, quote: L.filter(o => o.da).length / Math.max(1, L.length), bilder: DT.length, mitte: [...DT].sort((a, b) => a - b)[DT.length >> 1], p95: [...DT].sort((a, b) => a - b)[DT.length * .95 | 0], ende }; }
  } catch (err) { console.error(err); }
  zu(); if (ab()) return; if (eng) { VW.tab = 'neu'; r.dataset.tab = 'neu'; vwTabs(); } vwFertig(); if (!eng && !aus) wfAuftritt();
}
// Der Schluss: Das alte Blatt tritt zurück, das neue kommt groß in die Mitte und stellt sich dann zum Vergleichen daneben
function wfAuftritt() {
  const l = vwQ('.vw-l'), sc = vwQ('.vw-r'), h = $('#vw .vw-b'), p = vwQ('#vw-neu .vw-np'); if (!l || !sc || !p) return; const B = h.getBoundingClientRect(), P = p.getBoundingClientRect(), S = sc.getBoundingClientRect(), z = Math.min(1.42, B.width * .62 / P.width), dx = B.left + B.width / 2 - (P.left + P.width / 2), k = 'cubic-bezier(.3,0,.1,1)'; sc.style.transformOrigin = `${P.left + P.width / 2 - S.left}px 30px`; sc.style.zIndex = 5; sc.classList.add('gross');
  const a = sc.animate([{ transform: 'none', easing: k }, { transform: `translateX(${dx}px) scale(${z})`, offset: .34, easing: 'linear' }, { transform: `translateX(${dx}px) scale(${z * 1.012})`, offset: .68, easing: 'cubic-bezier(.5,0,.15,1)' }, { transform: 'none' }], { duration: 2100 }), b = l.animate([{ transform: 'none', opacity: 1, easing: k }, { transform: 'translateX(-9%) scale(.88)', opacity: .12, offset: .34 }, { transform: 'translateX(-9%) scale(.88)', opacity: .12, offset: .68, easing: 'cubic-bezier(.5,0,.15,1)' }, { transform: 'none', opacity: 1 }], { duration: 2100 });
  const zu = () => { a.cancel(); b.cancel(); sc.style.zIndex = sc.style.transformOrigin = ''; sc.classList.remove('gross'); removeEventListener('pointerdown', vorbei, true); removeEventListener('wheel', vorbei, true); }, vorbei = e => { if (a.playState !== 'running') return; if (e.type === 'pointerdown' && e.target.closest('.vw-b')) wfSchluck(); if (a.currentTime < 1420) a.currentTime = b.currentTime = 1430; }; addEventListener('pointerdown', vorbei, true); addEventListener('wheel', vorbei, true); a.finished.then(zu, () => {}); setTimeout(zu, 2600);
}
