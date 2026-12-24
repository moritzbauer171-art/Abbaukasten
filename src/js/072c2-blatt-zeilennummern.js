
/* ================= Zeilennummern des alten Blatts =================
   LehrWerk zählt die Zeilen selbst, die alten Nummern dürfen also nie im Text landen. Sie stehen auf Arbeitsblättern überall: am linken
   oder rechten Rand, in jeder Zeile oder nur alle drei oder fünf, in einer Tabellenspalte, in einem Textfeld, mit Tabulator vor der Zeile
   oder, aus einem PDF kopiert, mitten im Satz. Woran man sie sicher erkennt: Zwischen der 5 und der 10 liegen fünf Zeilen.
   Diese Probe unterscheidet sie von Aufgabennummern, Jahreszahlen, Fußnoten und Tabellenwerten.
   Die Zuordnung Nummer → Zeile bleibt erhalten (l.n), damit „Z. 12–15“ in den Aufgaben umgerechnet werden kann. */
// Folge prüfen: L = [{ n, i }] mit i = laufende Nummer der Textzeile. fluss: Die Zeilen sind fortlaufender Text oder Verse, keine Liste
function vwFolge(L, { fluss = false, liste = false, schmal = false, lang = 0, vor = 0 } = {}) {
  if (L.length < 2) return false; const weiter = vor > 0 && L[0].n === vor + 1; // setzt die vorige Seite fort
  let ok = 0; for (let k = 1; k < L.length; k++) { const d = L[k].n - L[k - 1].n, z = L[k].i - L[k - 1].i; if (Math.abs(z - d) <= (d > 2 ? 1 : 0) || d % 5 === 0 && z / d >= .6 && z / d <= 1.4) ok++; }
  if (ok < (L.length - 1) * .6) return false; const st = vwMed(L.slice(1).map((o, k) => o.n - L[k].n)); if (st >= 2) return true; if (L.length < 5) return (weiter && !liste || L[0].n === 1 && !liste && fluss && lang >= 30) && ok === L.length - 1; return !liste && (fluss || schmal);
}
const vwListe = Z => Z.length > 0 && (Z.filter(t => VR.imp.test(t) || /\?\s*$/.test(t)).length >= Z.length * .4 || Z.filter(t => /^[^:–=]{2,44}\s*[:–=]\s/.test(t)).length >= Z.length * .5);
const vwFluss = Z => { const n = Math.max(1, Z.length); return vwKleinAnteil(Z) >= .2 || Z.filter(t => /[.!?]["“«]?\s+\p{Lu}/u.test(t)).length / n >= .3 || n >= 5 && Z.filter(t => /[,.;:!?–]\s*$/.test(t)).length / n >= .5; }, vwMittel = Z => vwMed(Z.map(t => t.trim().length)) || 0;
const vwKleinAnteil = Z => Z.filter(t => /^\s*\p{Ll}/u.test(t)).length / Math.max(1, Z.length);

/* ---------- PDF und Foto: Zahlen am Rand der Zeilen ---------- */
function vwRandzahlen(pg, vor) {
  // Auf Fotos werden kleine Ziffern oft als Buchstaben gelesen; ob es passt, entscheidet dann die Zeilenzahl
  const lies = o => { const t = o.s.trim(); if (/^\d{1,3}$/.test(t)) return [+t, 0]; if (!pg.ocr || !/^[\dIlıi|OoSsZzB§]{1,2}$/.test(t)) return null; const n = +t.replace(/[Ilıi|]/g, '1').replace(/[Oo]/g, '0').replace(/[Ss§]/g, '5').replace(/[Zz]/g, '2').replace(/B/g, '8'); return n ? [n, 1] : null; };
  const V = pg.items.filter(o => o.s.trim()), R = vwZeilen(V), K = [], SEG = [];
  R.forEach((r, ri) => {
    const L = r.L.filter(o => o.s.trim()), T = []; L.forEach((o, i) => {
      const l = L[i - 1], n = L[i + 1], gl = l ? o.x - l.x - l.w : 99, gr = n ? n.x - o.x - o.w : 99, breit = Math.max(13, o.sz * 1.3), za = lies(o), klein = !pg.ocr && l && o.sz < l.sz * .82 && o.base > l.base - l.sz * .16; let m;
      if (za && (!za[1] || !l || gl >= breit * 1.15) && (gl >= breit && gr >= .8 || gr >= breit && gl >= (pg.ocr ? Math.max(6, o.sz * .75) : klein ? 1 : 4) || !l && !n)) { K.push({ n: za[0], uns: za[1], o, ri, x: o.x, x1: o.x + o.w, h: o.h, sz: o.sz, y: o.y + o.h / 2, li: gl >= breit || klein && gr >= breit, re: gr >= breit }); T.push(null); return; }
      // Zahl und Text in einem Stück: „5   möglichst …“
      const cw = o.w / Math.max(1, o.s.length); if (gl >= breit && (m = o.s.match(/^(\s*)(\d{1,3})(\s+)(?=[^\s\d.,)–-])/)) && !VW_MON.test(o.s.trim())) { K.push({ n: +m[2], o, ri, x: o.x + m[1].length * cw, x1: o.x + (m[1].length + m[2].length) * cw, h: o.h, sz: o.sz, y: o.y + o.h / 2, li: true, ab: m[0].length }); T.push({ x: o.x + m[0].length * cw, w: o.w - m[0].length * cw, s: o.s.slice(m[0].length), o }); return; }
      if (gr >= breit && (m = o.s.match(/\s{3,}(\d{1,3})\s*$/))) { K.push({ n: +m[1], o, ri, x: o.x + o.w - m[1].length * cw, x1: o.x + o.w, h: o.h, sz: o.sz, y: o.y + o.h / 2, re: true, bis: m.index }); T.push({ x: o.x, w: o.w * m.index / o.s.length, s: o.s.slice(0, m.index), o }); return; }
      T.push({ x: o.x, w: o.w, s: o.s, o });
    });
    let s = null; T.forEach(t => { if (!t) { s = null; return; } if (s && t.x - s.x1 < Math.max(13, t.o.sz * 1.3)) { s.x1 = Math.max(s.x1, t.x + t.w); s.t += (/\s$/.test(s.t) || /^\s/.test(t.s) ? '' : ' ') + t.s; } else { s = { ri, x: t.x, x1: t.x + t.w, t: t.s, sz: t.o.sz, h: t.o.h, b: t.o.b, y: t.o.y + t.o.h / 2 }; SEG.push(s); } });
  });
  if (!K.length) return; const trenn = (a, b, y) => (pg.vl || []).some(l => l.x > a - 1 && l.x < b + 1 && l.y < y && l.y + l.h > y), G = [];
  // Zu jeder Zahl die Zeile, an der sie steht, und deren Spalte
  K.forEach(k => { let Z = SEG.filter(s => s.ri === k.ri); if (!Z.length) { k.frei = 1; const d = s => Math.abs(s.y - k.y); Z = [s => s.x > k.x1 - 1, s => s.x1 < k.x + 1].flatMap(f => { const A = SEG.filter(f), m = Math.min(...A.map(d)); return A.filter(s => d(s) === m && m < s.h * 2.4); }); } const a = k.li && Z.filter(s => s.x > k.x1 - 1).sort((p, q) => p.x - q.x)[0], b = k.re && Z.filter(s => s.x1 < k.x + 1).sort((p, q) => q.x1 - p.x1)[0]; [[a || null, 'l', k.x1], [b || null, 'r', k.x]].forEach(([s, w, kante]) => { if (!s || (w === 'l' ? trenn(k.x1, s.x, k.y) : trenn(s.x1, k.x, k.y))) return; const g = G.find(z => z.w === w && (Math.abs(z.kante - kante) < 6 || w === 'r' && Math.abs(z.x - k.x) < 6 || w === 'l' && Math.abs(z.x - k.x) < 4) && (Math.abs(z.cx - s.x) < 34 || w === 'r' && s.x > z.cx - 34) && Math.abs(z.sz - k.sz) < (pg.ocr ? 4 : .7)); const e = { ...k, s, kante }; if (g) g.L.push(e); else G.push({ w, kante, x: k.x, cx: s.x, sz: k.sz, L: [e] }); }); });
  const weg = new Set(), LN = [], spalte = (cx, x) => SEG.filter(s => s.x > Math.min(cx - 12, x - 3) && s.x < cx + 40).sort((a, b) => a.ri - b.ri), nimm = L => L.forEach(k => { if (weg.has(k.o)) return; weg.add(k.o); LN.push({ n: k.n, y: k.y, x: k.s.x - 5 }); if (k.ab) { const cw = k.o.w / k.o.s.length; k.o.s = k.o.s.slice(k.ab); k.o.x += k.ab * cw; k.o.w -= k.ab * cw; k.bleibt = 1; } else if (k.bis != null) { k.o.w *= k.bis / k.o.s.length; k.o.s = k.o.s.slice(0, k.bis); k.bleibt = 1; } if (k.bleibt) (nimm.b = nimm.b || new Set()).add(k.o); });
  G.sort((a, b) => b.L.length - a.L.length).forEach(g => {
    const S = spalte(g.cx, g.w === 'l' ? g.x : 1e4), idx = k => S.filter(s => s.ri <= k.s.ri).length; let L = g.L.filter(k => !weg.has(k.o)).sort((a, b) => a.y - b.y).map(k => ({ ...k, i: idx(k) })); const F = []; L.forEach(k => { const f = F[F.length - 1]; if (f && k.n > f[f.length - 1].n) f.push(k); else F.push([k]); });
    const gut = f => { const von = f[0].s.ri, bis = f[f.length - 1].s.ri, zw = S.filter(s => s.ri >= von && s.ri <= bis).map(s => s.t), kleiner = f.every(k => k.h < k.s.h * .87), an = f.filter(k => !k.frei); const o = { fluss: vwFluss(zw), lang: vwMittel(zw), liste: vwListe(zw), schmal: kleiner && !vwListe(zw), vor }, dy = f.slice(1).map((k, i) => k.y - f[i].y), md = vwMed(dy); if (f.length < 2 || !f.some(k => !k.uns)) return false; if (vwFolge(an.length > 1 ? an : f, o)) return true;
      // Nummern in einer eigenen Tabellenspalte laufen gleichmäßig weiter, auch wenn der Text daneben Leerzeilen hat
      return an.length < f.length && f.length > 5 && !o.liste && f[0].n === 1 && f.every((k, i) => !i || k.n === f[i - 1].n + 1) && dy.every(d => Math.abs(d - md) < md * .08); };
    // Zwei Zählungen in einer Spalte („1 2 3 4“ neben dem ersten Text, „5 10“ neben dem Gedicht): an der Bruchstelle trennen
    for (let q = 0; q < F.length; q++) { const f = F[q]; if (f.length < 4 || gut(f)) continue; for (let c = f.length - 2; c > 1; c--) if (gut(f.slice(0, c)) && gut(f.slice(c))) { F.splice(q, 1, f.slice(0, c), f.slice(c)); break; } }
    F.forEach(f0 => {
      // Eine fremde Zahl am Anfang oder Ende (etwa von einer Fußnote) darf die Reihe nicht verderben
      const f = f0.length < 3 || gut(f0) ? f0 : [f0.slice(1), f0.slice(0, -1), f0.slice(2)].find(x => x.length > 1 && gut(x)) || f0, kleiner = f.every(k => k.h < k.s.h * .87);
      if (gut(f)) { nimm(f); reihe(g, f); band(g, f, S); return; }
      // Eine einzelne Zahl: Vom Beginn des Textes bis zu ihr müssen es genau so viele Zeilen sein. Oder sie setzt die vorige Seite fort
      if (f.length === 1) f.forEach(k => { const weit = g.w === 'l' && k.s.x - k.x1 > 64; if (g.w === 'l' && /^\s*[a-h][).]\s/.test(k.s.t) /* „4 a)“ ist eine Aufgabe */ || weit && k.uns || k.n % 5 && k.n !== 3 && k.n !== 4 || VR.imp.test(k.s.t)) return; const ti = S.indexOf(k.s); let c = 0, ok = false; for (let j = ti; j >= 0; j--) { c++; const p = S[j - 1], d = p ? S[j].y - p.y : 0; if (c >= k.n - 1 && c <= k.n + 1 && (!p || p.b && !S[j].b || Math.abs(p.sz - S[j].sz) > 1 || d > S[j].h * 2.1 || VR.mat.test(p.t))) ok = c === k.n || (pg.ocr || k.frei || k.s.x - k.x1 > 7) && !k.uns;  if (!p || p.b && !S[j].b || d > S[j].h * 6) break; }
        const haengt = g.w === 'l' ? k.x1 < k.s.x - .5 && S.filter(s => Math.abs(s.ri - k.ri) < 4).every(s => s.x > k.x1 - 1 || s.b !== k.s.b || Math.abs(s.sz - k.s.sz) > 1) : true; const letzt = Math.max(0, ...LN.map(l => l.n)); if (ok && haengt || !k.uns && haengt && k.n % 5 === 0 && letzt > 0 && (k.n - letzt === 5 || k.n - letzt === 10) && (g.w === 'l' ? k.s.x - k.x1 < 40 : k.x - k.s.x1 < 260) || k.uns && !weit && haengt && pg.ln && k.n === vor + 5 && S.length > 3 || !k.uns && !weit && (vor && k.n > vor && k.n - vor <= 60 && k.n % 5 === 0 && haengt && S.length > 3 || haengt && kleiner && k.n % 5 === 0 && S.length >= 4 && k.s.t.length > 24)) nimm([k]); });
    });
  });
  // Nummern in einer eigenen Spalte stehen oft nicht genau neben einer Zeile: Was die Reihe fortsetzt, gehört dazu
  function reihe(g, f) { const st = vwMed(f.slice(1).map((k, i) => k.n - f[i].n)), A = K.filter(k => !weg.has(k.o) && k.ab == null && k.bis == null && !k.uns && Math.abs((g.w === 'l' ? k.x1 : k.x) - g.kante) < 6).sort((a, b) => a.y - b.y); const alle = [...f]; A.forEach(k => { const v = alle.filter(q => q.y < k.y).sort((a, b) => b.y - a.y)[0], n = alle.filter(q => q.y > k.y).sort((a, b) => a.y - b.y)[0]; if (v ? k.n > v.n && (k.n - v.n) % st === 0 && k.n - v.n <= st * 2 && (!n || k.n < n.n) && k.y - v.y < 160 : n && k.n < n.n && (n.n - k.n) % st === 0 && n.y - k.y < 160) { alle.push(k); weg.add(k.o); } }); }
  // Verlesene Nummern im selben Streifen („1o“, „I5“): stehen allein am Rand zwischen erkannten Nummern
  function band(g, f, S) { if (!pg.ocr) return; const st = f[1].n - f[0].n, passt = y => { const i = S.filter(s => s.y <= y + s.h * .4).length, n = f[0].n + i - f[0].i; return n > 0 && [n - 1, n, n + 1].some(q => q % st === f[0].n % st); }, y0 = f[0].y - 90, y1 = f[f.length - 1].y + 90; V.forEach(o => { if (weg.has(o) || o.s.trim().length > 3 || !/^[\dIlOoSsBZzıi|§&'’°]+$/.test(o.s.trim()) || !passt(o.y + o.h / 2)) return; const y = o.y + o.h / 2, k = g.w === 'l' ? o.x + o.w : o.x; if (y > y0 && y < y1 && Math.abs(k - g.kante) < 7 && (g.w === 'l' ? k < g.cx - .5 : S.every(s => Math.abs(s.y - y) > o.h || s.x1 < o.x + 1))) weg.add(o); }); }
  const bl = nimm.b || new Set(); if (weg.size) { pg.items = pg.items.filter(o => !weg.has(o) || bl.has(o)); (pg.ln = pg.ln || []).push(...LN); pg.lnEnde = [...pg.ln].sort((a, b) => b.y - a.y)[0].n; pg.lz = (pg.lz || 0) + weg.size; }
}

/* ---------- Word und eingefügter Text ---------- */
// Läufe an den Zeilenumbrüchen teilen; die ersten oder letzten Zeichen einer Zeile wegnehmen
const vwLaufZeilen = runs => { const Z = [[]]; runs.forEach(r => String(r.t).split('\n').forEach((t, i) => { if (i) Z.push([]); if (t) Z[Z.length - 1].push({ ...r, t }); })); return Z; };
const vwVorn = (R, n) => { const o = []; R.forEach(r => { if (n >= r.t.length) { n -= r.t.length; return; } o.push({ ...r, t: r.t.slice(n) }); n = 0; }); return o; }, vwHinten = (R, n) => { const o = []; [...R].reverse().forEach(r => { if (n >= r.t.length) { n -= r.t.length; return; } o.unshift({ ...r, t: n ? r.t.slice(0, -n) : r.t }); n = 0; }); return o; };
// Umbrüche, die nur vom alten Satz stammen: Das nächste Wort hätte in keine Zeile mehr gepasst. Bei Versen ist das anders
const vwUmbruch = T => { const L = T.map(t => t.length), m = Math.max(...L); let p = 0; for (let i = 0; i + 1 < T.length; i++) if (m - L[i] > (T[i + 1].match(/^\S+/) || [''])[0].length + 3) p++; return p / Math.max(1, T.length - 1); };
function vwZeilenzahlen(doc) {
  if (doc.zn || doc.kind !== 'docx' && doc.kind !== 'text') return; doc.zn = 1; doc.lz = 0; const raus = new Set(), E = doc.els;
  // Absätze oder Textfelder, in denen nur die Nummern stehen
  const nurZ = e => e.t === 'p' && !e.mk && /^\s*\d{1,3}(?:\s+\d{1,3})*\s*$/.test(e.txt || ''); for (let i = 0; i < E.length; i++) { if (!nurZ(E[i])) continue; let j = i; while (E[j + 1] && nurZ(E[j + 1]) && E[j + 1].boxed === E[i].boxed) j++; const v = E.slice(i, j + 1).flatMap(e => e.txt.trim().split(/\s+/).map(Number)), up = v.every((n, k) => !k || n > v[k - 1]), nah = [E[i - 1], E[j + 1]].some(e => e && e.t === 'p' && (e.txt || '').length > 120); if (up && (v.length > 1 && v.every(n => n % 5 === 0) || v.length > 4 && v.every((n, k) => !k || n === v[k - 1] + 1) || E[i].boxed && v[0] % 5 === 0 && nah)) { E.slice(i, j + 1).forEach(e => { raus.add(e); e.zn = 1; }); doc.lz += v.length; } i = j; }
  // Nummern vor oder hinter den Zeilen
  for (let i = 0; i < E.length; i++) {
    if (E[i].t !== 'p' || E[i].zone || raus.has(E[i])) continue; let j = i; while (E[j + 1] && E[j + 1].t === 'p' && !E[j + 1].zone && !raus.has(E[j + 1]) && E[j + 1].boxed === E[i].boxed) j++;
    const Z = []; for (let k = i; k <= j; k++) if (!E[k].mk) vwLaufZeilen(E[k].runs).forEach((R, li) => { const t = R.map(r => r.t).join(''); Z.push({ e: E[k], li, R, t }); }); else Z.push({ e: E[k], li: 0, R: E[k].runs, t: E[k].txt, mk: 1 });
    let c = 0; const N = [], solo = z => /^\s*\d{1,3}\s*$/.test(z.t); Z.forEach(z => { let m; if (!z.t.trim()) return; if (z.mk) { c++; z.i = c; return; } if (solo(z)) { N.push({ n: +z.t, i: c + 1, z, solo: 1 }); return; } c++; z.i = c; if ((m = z.t.match(/^\s*(\d{1,3})(\s*\t\s*|\s{2,}|\s)(?=[^\s\d.,)–-])/)) && !VW_MON.test(z.t.trim())) N.push({ n: +m[1], i: c, z, vorn: m[0].length, stark: /\t|\s{2}/.test(m[2]) }); else if ((m = z.t.match(/(?:\s*\t\s*|\s{3,})(\d{1,3})\s*$/))) N.push({ n: +m[1], i: c, z, hinten: z.t.length - m.index, stark: true }); });
    const F = []; ['vorn', 'hinten', 'solo'].forEach(a => { const M = N.filter(x => x[a]); let f = null; M.forEach(x => { if (f && x.n > f[f.length - 1].n && x.i - f[f.length - 1].i <= (x.n - f[f.length - 1].n) * 1.5 + 2) f.push(x); else F.push(f = [x]); }); });
    F.forEach(f => {
      const zw = Z.filter(z => z.i >= f[0].i && z.i <= f[f.length - 1].i).map(z => z.t.replace(/^\s*\d*\s*/, '')), st = f.length > 1 ? f[1].n - f[0].n : 0; let ok = f.length > 1 && vwFolge(f, { fluss: vwFluss(zw), lang: vwMittel(zw), liste: vwListe(zw) }) && (f[0].stark || f[0].solo || st > 1);
      const anf = f[0].i - f[0].n + 1, Zi = Z.filter(z => z.i); if (!ok && f.length === 1 && f[0].stark && f[0].n % 5 === 0) { const z0 = Zi[anf - 1], v = Zi[anf - 2]; ok = !!z0 && (!v || v.e !== z0.e && (v.e.b && !z0.e.b || Math.abs(v.e.sz - z0.e.sz) > 1 || VR.mat.test(v.t))); }
      if (!ok) return; doc.lz += f.length;
      // Der Bereich: von Zeile 1 bis zum Ende des Textes, in dem die letzte Nummer steht
      const ein = x => x && !x.mk && !x.e.b, a = Math.max(0, anf - 1); let b = f[f.length - 1].i - 1, von = Math.max(0, Zi.findIndex((z, k) => k >= a && ein(z))); const tab = z => /^\s*\t/.test(z.t) || /^\s*\d{1,3}\s*\t/.test(z.t), schr = Math.max(2, st || 5), el1 = Zi[b].e; while (Zi[b + 1] && ein(Zi[b + 1]) && b + 1 < f[f.length - 1].i - 1 + schr && (Zi[b + 1].e === el1 || tab(Zi[b + 1]) || Zi[von].e !== el1 && /^\s*\p{Ll}/u.test(Zi[b + 1].t))) b++;
      f.forEach(x => { if (x.solo) { x.z.weg = 1; x.z.R = []; } else x.z.R = x.vorn ? vwVorn(x.z.R, x.vorn) : vwHinten(x.z.R, x.hinten); x.z.t = x.z.R.map(r => r.t).join(''); });
      const B = Zi.slice(von, b + 1); B.forEach((z, k) => { const m = z.t.match(/^[\t ]+/); if (m) { z.R = vwVorn(z.R, m[0].length); z.t = z.R.map(r => r.t).join(''); } z.n = f[0].n - f[0].i + z.i; }); B.forEach(z => { z.dabei = 1; }); neuSetzen(Z, B);
    });
    i = j;
  }
  // Zeilen wieder zu Absätzen zusammensetzen
  function neuSetzen(Z, B) {
    const T = B.map(z => z.t.trim()), prosa = B.length > 3 && vwUmbruch(T) < .28 && !(vwKleinAnteil(T) < .06 && B.length > 5 && T.filter(t => /[,;.!?–]$/.test(t)).length > T.length * .6), H = []; [...new Set(B.map(z => z.e))].forEach(e => H.push(e)); const alle = Z.filter(z => H.includes(z.e) && !z.weg);
    if (H.length === 1 || !prosa) { H.forEach(e => { const L = alle.filter(z => z.e === e); if (!L.some(z => z.t.trim())) { raus.add(e); return; } setz(e, L, prosa); }); return; }
    // jede Zeile ein eigener Absatz: zu einem Text verbinden
    const e = H[0]; e.more = (e.more || []).concat(H.slice(1).filter(x => x.box).map(x => ({ pg: x.pg, box: x.box }))); H.slice(1).forEach(x => raus.add(x)); setz(e, alle, true); }
  function setz(e, L, prosa) {
    const mx = Math.max(...L.map(z => z.t.trim().length)); e.runs = []; e.L = []; L.forEach((z, k) => { const p = L[k - 1], t = z.t.trim(); if (!t) { if (k && !prosa) e.runs.push({ t: '\n' }); return; } if (e.runs.length) { const pt = p ? p.t.trim() : '', kurz = pt && mx - pt.length > (t.match(/^\S+/) || [''])[0].length + 3 && /[.!?:“"«]$/.test(pt); if (!prosa) e.runs.push({ t: '\n' }); else if (!pt || kurz) e.runs.push({ t: '\n\n' }); else if (/\p{L}[-‐]$/u.test(pt) && /^\p{Ll}/u.test(t) && !/^(und|oder|bzw)\b/.test(t)) { const l = e.runs[e.runs.length - 1]; l.t = l.t.replace(/[-‐]\s*$/, ''); } else e.runs.push({ t: ' ' }); } e.runs.push(...z.R); e.L.push({ t, ...(z.dabei ? { n: z.n } : {}) }); });
    const s = e.sz, b = e.b; vwPara(e); e.sz = s; e.b = b; doc.ln = 1;
  }
  // Aus einem PDF kopiert: Die Nummern stehen mitten im Satz, in fast gleichen Abständen
  let letzte = 0; E.forEach(e => {
    if (e.t !== 'p' || e.zone || e.mk || raus.has(e) || (e.txt || '').length < 200) return; const t = e.runs.map(r => r.t).join(''), K = [...t.matchAll(/(?<=[\s\n])(\d{1,3})(?=\s)/g)].map(m => ({ n: +m[1], p: m.index })).filter(k => k.n && k.n % 5 === 0); let best = null;
    K.forEach((k, a) => { if (k.n !== 5 && !(letzte && k.n === letzte + 5)) return; const F = [k]; K.slice(a + 1).forEach(q => { const l = F[F.length - 1]; if (q.n !== l.n + 5) return; const d = q.p - l.p; if (d < 130 || d > 720 || F.length > 1 && Math.abs(d - (l.p - F[F.length - 2].p)) > d * .35) return; F.push(q); }); if (F.length < 2 && !letzte) return; const d = F.length > 1 ? (F[F.length - 1].p - F[0].p) / (F.length - 1) : 0; if (F.length > 1 && k.n === 5 && (k.p < d * .5 || k.p > d * 1.15)) return; if (F.length < 2) return; if (!best || F.length > best.length) best = F; }); if (!best) return;
    letzte = best[best.length - 1].n; doc.lz += best.length; let runs = e.runs.map(r => ({ ...r })); [...best].reverse().forEach(k => { let p = 0; for (const r of runs) { const q = k.p - p; if (q >= 0 && q < r.t.length) { const vorn = r.t.slice(0, q), hint = r.t.slice(q + String(k.n).length); r.t = /\p{L}[-‐]\s+$/u.test(vorn) && /^\s+\p{Ll}/u.test(hint) ? vorn.replace(/[-‐]\s+$/, '') + hint.replace(/^\s+/, '') : vorn + hint.replace(/^[ \t]+/, ''); break; } p += r.t.length; } }); e.runs = runs; const s = e.sz; vwPara(e); e.sz = s;
  });
  if (raus.size) doc.els = E.filter(e => !raus.has(e) || e.zn).map(e => (e.zn ? Object.assign(e, { zone: e.zone || 'rand' }) : e));
}

/* ---------- Fußnoten mit Sternchen ---------- */
// „Vestibül*“ im Text und „* Vestibül: Vorraum“ darunter: Aus den Sternchen werden hochgestellte Ziffern, dann geht alles wie bei Fußnoten
function vwSternNoten(doc) {
  if (doc.stn) return; doc.stn = 1; const P = doc.els.flatMap(e => (e.t === 'table' ? e.rows.flatMap(r => r.flatMap(c => c.els || [])) : [e])).filter(e => e.t === 'p' && e.runs && !e.zone), ganz = e => e.runs.map(r => r.t).join(''), N = []; P.forEach(e => { const t = ganz(e), m = t.match(/^\s*(\*{1,4})\)?\s*(?=\p{L}|„)/u); if (m && t.trim().length < 260 && !/^\s*\*{1,3}\s*\d/.test(t)) N.push({ e, k: m[1].length, n: m[0].length }); }); if (!N.length) return;
  const T = []; P.forEach(e => { if (N.some(x => x.e === e)) return; const t = ganz(e); for (const m of t.matchAll(/(?<=[\p{L}\d“"»«)])\s?(\*{1,4})(?![*\p{L}\d])/gu)) T.push({ e, k: m[1].length, p: m.index, n: m[0].length }); }); const max = P.reduce((a, e) => Math.max(a, ...(e.fn || []).map(f => +f.no)), 0);
  // Jede Erklärung sucht das nächste passende Sternchen davor; Listen ohne Stelle im Text bleiben Aufzählungen
  let no = max; const paar = []; N.forEach(x => { const i = P.indexOf(x.e), c = T.filter(y => y.k === x.k && !y.zu && P.indexOf(y.e) < i).pop(); if (c) { c.zu = 1; paar.push({ x, c }); } }); if (!paar.length) return; paar.sort((a, b) => P.indexOf(a.c.e) - P.indexOf(b.c.e) || a.c.p - b.c.p).forEach(q => { q.no = ++no; });
  [...paar].sort((a, b) => b.c.p - a.c.p).forEach(q => vwHoch(q.c.e, q.c.p, q.c.n, q.no)); paar.forEach(q => { vwHoch(q.x.e, 0, q.x.n, q.no); q.x.e.runs.splice(1, 0, { t: ' ' }); q.x.e.st2 = 1; }); new Set(paar.flatMap(q => [q.c.e, q.x.e])).forEach(e => { const s = e.sz; vwPara(e); e.sz = s; });
}
// Ein Stück im Text durch eine hochgestellte Ziffer ersetzen (no leer: nur entfernen)
const vwHoch = (e, p, n, no) => { const o = []; let i = 0, drin = false; e.runs.forEach(r => { const a = Math.max(0, p - i), b = Math.max(0, p + n - i); i += r.t.length; if (a >= r.t.length || b <= 0) { o.push(r); return; } if (a) o.push({ ...r, t: r.t.slice(0, a) }); if (!drin && no) { o.push({ t: String(no), sup: 1, sz: r.sz }); drin = true; } if (b < r.t.length) o.push({ ...r, t: r.t.slice(b) }); }); e.runs = o; };
const vwKuerze = (e, n) => { e.runs = vwVorn(e.runs, n); };
// Auf Fotos werden Sternchen und kleine Ziffern zu „•“, „-“ oder Anführungszeichen. Dann hilft das Wort: Eine kleine Zeile „Fledermäuse: …“
// unter dem Text gehört zu dem Wort Fledermäuse darüber, und das krumme Zeichen dahinter war das Fußnotenzeichen
function vwFotoNoten(doc) {
  if (doc.ftn) return; doc.ftn = 1; const P = doc.els.filter(e => e.t === 'p' && e.runs && !e.zone), ganz = e => e.runs.map(r => r.t).join(''), body = vwMed(P.filter(e => e.txt.length > 80).map(e => e.sz)) || 11; let no = 0; const vor = P.map(ganz).join('\n'); for (const m of vor.matchAll(/^\s*(\d{1,2})\s+\p{L}[^:.\n]{1,38}:\s/gmu)) no = Math.max(no, +m[1]);
  P.forEach((e, i) => { const t = ganz(e), m = t.match(/^(\s*(?:(\d{1,2})|[^\p{L}\d\s(]{1,3})?\s*)(\p{L}[^:–=.!?]{1,38}):\s+\S/u); if (!m || t.length > 170 || e.sz > body * .93 || e.b) return; const w = m[3].trim(), sym = m[1].trim() && !m[2], RE = new RegExp(`(?<![\\p{L}])${escRe(w)}(\\s?(?:[*°^´\`’'‘”“"»]{1,3}|[!?](?=\\s+\\p{Ll})))?(?![\\p{L}])`, 'iu'); let k = i - 1, tr = null; for (let n = 0; k >= 0 && n < 14; k--, n++) { const x = P[k]; if (x.txt.length < 60 && !x.ver || x.b) { if (VR.mat.test(x.txt) || VR.aufgH.test(x.txt)) break; continue; } const a = ganz(x); tr = [...a.matchAll(new RegExp(RE.source, 'giu'))].sort((p, q) => (q[1] ? 1 : 0) - (p[1] ? 1 : 0))[0]; if (tr) break; }
    if (!tr) return; const strich = tr[1] && !(/^\s?[”“"»]/.test(tr[1]) && (ganz(P[k]).slice(0, tr.index).match(/[„"“»«]/g) || []).length % 2); if (strich) { const nr = m[2] ? +m[2] : ++no; vwHoch(P[k], tr.index + tr[0].length - tr[1].length, tr[1].length, nr); const s = P[k].sz; vwPara(P[k]); P[k].sz = s; if (!m[2]) { vwKuerze(e, m[1].length); e.runs.unshift({ t: nr + ' ' }); } } else if (sym) vwKuerze(e, m[1].length); else return; const s = e.sz; vwPara(e); e.sz = s; });
}
