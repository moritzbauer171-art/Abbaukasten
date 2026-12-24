
/* ================= Blatt verwandeln: Selbstkontrolle und Meldedatei =================
   Nach dem Verwandeln vergleicht LehrWerk das alte Blatt mit dem neuen und meldet sich, wenn etwas nicht aufgeht:
     tinte   Auf dem Papier steht etwas, das nicht gelesen wurde (PDF und Foto: dunkle Stellen ohne Wort)
     wort    Gelesener Text, der im neuen Blatt nirgends vorkommt
     weg     Weggelassenes, das nach Inhalt aussieht
     nr      Sprung in der Zählung von Aufgaben oder Teilaufgaben
     satz    Ein Satz bricht ab oder ein Trennstrich steht mitten in der Zeile: Reihenfolge vielleicht durcheinander
     titel   Keine Überschrift gefunden, das Blatt heißt vorerst wie die Datei
     blass   Eine sehr helle Zeile, deren Wörter unsicher gelesen sind
     folge   Die alten Zeilennummern laufen rückwärts: Spalten vielleicht vertauscht
     ref     Eine Aufgabe nennt ein Material, das es nicht gibt
     rand    Text ist am Bildrand abgeschnitten     unscharf  Das Foto ist schlecht zu lesen
   Jede Meldung: { k, pg, box, t (Text), m (Satz für die Lehrkraft), e (Element), key } */
const vwNurB = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}]/gu, '');
// Was der Umbau absichtlich weglässt, weil LehrWerk es selbst setzt
const VW_EGAL = /^(?:name|vorname|nachname|klasse|kurs|datum|fach|schule|thema|unterthema|arbeitsblatt|ab|blatt|seite|nr|aufgaben?|aufgabenstellung(?:en)?|arbeitsaufträge?|arbeitsauftrag|auftrag|aufträge|material(?:ien)?|text|quelle|textquelle|bildquelle|worterklärungen?|worthilfen?|anmerkungen?|erläuterungen?|fußnoten?|zeilen?|zeile|min|minuten?|punkte?|pkt|einzelarbeit|partnerarbeit|gruppenarbeit|plenum|unterrichtsgespräch|ea|pa|ga|pl|ug|von|abb|abbildung|merke|tipp|info|hinweis|autorentext|zusatz(?:aufgaben?)?|bonus(?:aufgabe)?|extra(?:aufgabe)?|für|schnelle(?:re|n)?|profis|vokabeln?|vokabelhilfen?|wortangaben|begriffserklärungen|glossar|sternchen(?:aufgabe)?)$/;
// Wörter und Randzahlen einer Seite festhalten, bevor aus ihnen Absätze werden
const vwMerkeWoerter = (pg, rz) => { pg.wo = pg.items.filter(o => o.s.trim()).map(o => ({ s: o.s, x: o.x, y: o.y, w: o.w, h: o.h, base: o.base, sz: o.sz, c: o.c })); pg.rzb = rz || []; };
// Dunkle Stellen, zu denen es kein Wort, kein Bild und keine Linie gibt
function vwUngelesen(pg, els) {
  if (!pg.cv || !pg.wo) return []; const q = 1.6, w = Math.round(pg.w * q), h = Math.round(pg.h * q), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(pg.cv, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, M = new Uint8Array(w * h), stift = z => { if (!pg.stift) return false; let n = 0, s = 0; for (let y = Math.round(z.y * q); y < (z.y + z.h) * q; y++) for (let a = Math.round(z.x * q); a < (z.x + z.w) * q; a++) { const i = y * w + a; if (!M[i]) continue; n++; s += Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) - Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); } return n > 3 && s / n > 48; }; // farbige Tinte auf einem schwarz gedruckten Blatt: Notiz
  for (let i = 0; i < w * h; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; if (r * .3 + g * .59 + b * .11 < (pg.ocr ? 150 : 170)) M[i] = 1; }
  const leer = (b, p, py = p) => { const x0 = Math.max(0, Math.floor((b.x - p) * q)), x1 = Math.min(w, Math.ceil((b.x + b.w + p) * q)), y0 = Math.max(0, Math.floor((b.y - py) * q)), y1 = Math.min(h, Math.ceil((b.y + b.h + py) * q)); for (let y = y0; y < y1; y++) M.fill(0, y * w + x0, Math.max(y * w + x0, y * w + x1)); };
  pg.wo.forEach(o => leer(o, o.sz * .22, o.sz * .28)); pg.rzb.forEach(b => leer(b, 4)); (pg.hl || []).forEach(l => leer({ x: l.x, y: l.y, w: l.w, h: 0 }, 3)); (pg.vl || []).forEach(l => leer({ x: l.x, y: l.y, w: 0, h: l.h }, 3)); (pg.imgs || []).forEach(b => leer(b, 5));
  els.forEach(e => { if (e.t === 'img' || e.t === 'lines' || e.t === 'rule') leer(e.box, 5); }); (pg.rects || []).forEach(r => { [[r.x, r.y, r.w, 0], [r.x, r.y + r.h, r.w, 0], [r.x, r.y, 0, r.h], [r.x + r.w, r.y, 0, r.h]].forEach(([a, b, c1, d1]) => leer({ x: a, y: b, w: c1, h: d1 }, r.rund ? 7 : 3)); });
  // Buchstaben zu Wörtern, Wörter zu Zeilen; zu dünn, zu voll, zu hoch oder am Papierrand ist keine Schrift
  const K = vwInseln(M, w, h, 5, 2).filter(k => { const f = k.n / (k.w * k.h), H = k.h / q, B = k.w / q, X = k.x / q, Y = k.y / q; return H > 4 && H < 34 && B > 5 && f > .1 && f < .72 && B < pg.w * .9 && k.w / k.h < 60 && X > pg.w * .025 && X + B < pg.w * .975 && Y > pg.h * .02 && Y + H < pg.h * .98; }).map(k => ({ x: k.x / q, y: k.y / q, w: k.w / q, h: k.h / q }));
  const Z = []; K.sort((a, b) => a.y - b.y || a.x - b.x).forEach(k => { const z = Z.find(l => Math.min(l.y + l.h, k.y + k.h) - Math.max(l.y, k.y) > Math.min(l.h, k.h) * .5 && Math.max(l.x, k.x) - Math.min(l.x + l.w, k.x + k.w) < 16); if (z) Object.assign(z, vwHull([z, k])); else Z.push({ ...k, k: 1 }); if (z) z.k++; });
  return Z.filter(z => z.w > 13 && z.w > z.h * 1.2 && !stift(z) && !(pg.notiz || []).some(o => Math.abs(o.y + o.h / 2 - z.y - z.h / 2) < Math.max(o.h, z.h) && Math.max(o.x - z.x - z.w, z.x - o.x - o.w) < 34) && z.h > 3.5 && !(z.k < 3 && z.h > 18 && z.y < pg.h * .14)).concat(pg.blass || []);
}
// Der Text vom Papier als Wortfolge: { w (nur Buchstaben), s, pg, box }
function vwPapierWorte(doc) {
  const W = []; if (doc.urtext) doc.urtext.forEach(z => z.split(/\s+/).forEach(s => { const w = vwNurB(s); if (w) W.push({ w, s, pg: 0 }); }));
  doc.pages.forEach((pg, i) => { if (!pg.wo) return; let v = null, wort = null; const B = doc.els.filter(e => e.t === 'img' && e.pg === i).map(e => e.box); pg.wo.forEach(o => { if (B.some(b => vwIn(o, b, 1))) return; const neu = !v || Math.abs(o.base - v.base) > 2.5 || o.x - v.x - v.w > o.sz * .12 || o.x < v.x || pg.ocr; o.s.split(/(\s+)/).forEach((s, j) => { if (!s) return; if (/^\s/.test(s)) { wort = null; return; } const w = vwNurB(s), b = { x: o.x, y: o.y, w: o.w, h: o.h }; if (wort && !j && !neu) { wort.w += w; wort.s += s; wort.box = vwHull([wort.box, b]); } else { wort = { w, s, pg: i, box: b }; W.push(wort); } }); if (/\s$/.test(o.s)) wort = null; v = o; }); });
  return W.filter(o => o.w);
}
// Aller Text des neuen Blatts und der weggelassenen Teile
function vwNeuText(sh, T) {
  const L = [], geh = (o, k) => { if (typeof o === 'string') { if (!/^(?:id|src|type|mat|f|k|design|accent|paper|assetId|art|style|fmt)$/.test(k) && !/^data:/.test(o)) { L.push(plainText(o)); if (mitFeld(o)) feldTeile(o).forEach(z => { if (z.f && z.f.kopf.length) L.push(z.f.kopf.join(' ')); }); } } else if (Array.isArray(o)) o.forEach(x => geh(x, k)); else if (o && typeof o === 'object') Object.entries(o).forEach(([a, b]) => geh(b, a)); }; geh({ title: sh.meta.title, topic: sh.meta.topic, school: sh.meta.school, course: sh.meta.course }, ''); geh(sh.blocks, '');
  const els = e => [e, ...(e.rows || []).flat().flatMap(c => (c.els || []).flatMap(els))]; T.filter(t => t.art === 'weg').forEach(t => t.els.flatMap(els).forEach(e => L.push(e.txt || ''))); VW.doc.els.filter(e => e.zone).flatMap(els).forEach(e => L.push(e.txt || '')); return L;
}
function vwKontrolle() {
  const D = VW.doc, T = VW.T, sh = VW.sh, F = [], neu = (k, o) => F.push({ k, ...o }); if (!D || !sh) return F; const foto = D.kind === 'foto' || D.scan, kurz = (s, n = 90) => { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + ' …' : s; };
  // 1. Papier → Wörter
  D.pages.forEach((pg, i) => { if (!pg.cv) return; if (!pg.offen) try { pg.offen = vwUngelesen(pg, D.els.filter(e => e.pg === i)); } catch (err) { console.error(err); pg.offen = []; } const kb = !i && D.kopfbox; pg.offen.filter(b => !(kb && b.y + b.h / 2 > kb.y && b.y + b.h / 2 < kb.y + kb.h)).slice(0, 6).forEach(b => neu('tinte', { pg: i, box: b, t: '', m: 'Hier ist etwas, das ich nicht lesen konnte.' })); });
  D.pages.forEach((pg, i) => (pg.blassZ || []).forEach(b => neu('blass', { pg: i, box: b, t: b.t, m: `Diese Zeile ist auf dem Foto sehr blass: „${kurz(b.t, 80)}“ Stimmt sie so?` })));
  if (sh.ohneTitel && D.kind !== 'text') neu('titel', { pg: 0, box: null, t: 'titel', m: `Ich habe keine Überschrift für das Blatt gefunden. Es heißt jetzt „${kurz(plainText(sh.meta.title), 50)}“. Tippe auf den Titel im neuen Blatt oder auf die Überschrift im alten, um das zu ändern.` });
  // 2. Wörter → neues Blatt: Drei Wörter hintereinander müssen irgendwo wieder hintereinander stehen
  { const W = vwPapierWorte(D), L = vwNeuText(sh, T), S = L.map(vwNurB).join('') + '|' + L.map(vwNurB).join('|'), E = new Set(L.flatMap(s => s.normalize('NFKC').toLowerCase().split(/[^\p{L}]+/u))), da = new Uint8Array(W.length), kor = VW.korr || new Set();
    for (let i = 0; i < W.length; i++) { if (kor.has(W[i].w)) { da[i] = 1; continue; } for (const n of [3, 2]) if (i + n <= W.length) { const t = W.slice(i, i + n).map(o => o.w).join(''); if (t.length > (n > 2 ? 5 : 7) && S.includes(t)) for (let j = i; j < i + n; j++) da[j] = 1; } }
    // Auf Fotos berichtigt LehrWerk einzelne Buchstaben, auch in getrennten Wörtern
    const lf = s => S.includes(vwNurB(vwLesefehler(s))), vorh = (o, k) => k > 0 && /[-‐]$/.test(W[k - 1].s) && lf(W[k - 1].s.replace(/[-‐]$/, '') + o.s) || /[-‐]$/.test(o.s) && W[k + 1] && lf(o.s.replace(/[-‐]$/, '') + W[k + 1].s), fehlt = o => !(VW_EGAL.test(o.w) || o.w.length < 3 || E.has(o.w) || S.includes(o.w) || foto && (lf(o.s) || vorh(o, W.indexOf(o))));
    for (let i = 0; i < W.length; i++) { if (da[i]) continue; let j = i; while (j < W.length && (!da[j] || j + 1 < W.length && !da[j + 1] && j > i) && W[j].pg === W[i].pg) j++; const R = W.slice(i, j), X = R.filter(fehlt), n = X.reduce((a, o) => a + o.w.length, 0); if (X.length > 1 && n > 8 || X.some(o => o.w.length > 5) || R.filter(o => !VW_EGAL.test(o.w)).length > 7) { const B = R.map(o => o.box).filter(Boolean), t = R.map(o => o.s).join(' '); neu('wort', { pg: R[0].pg, box: B.length ? vwHull(B) : null, t, vor: W.slice(Math.max(0, i - 3), i).map(o => o.w).join(''), m: `Dieser Text vom alten Blatt fehlt im neuen: „${kurz(t)}“` }); } i = j; } }
  // 3. Weggelassen, sieht aber nach Inhalt aus
  T.filter(t => t.art === 'weg').forEach(t => t.els.forEach(e => { if (e.t !== 'p' || e.zone || e.rep) return; const s = (e.txt || '').trim(); if (s.split(/\s+/).filter(w => /\p{L}{2}/u.test(w)).length < 5 || VR.schule.test(s) || VR.feld.test(s) || VR.ende.test(s) || VR.seite.test(s)) return; neu('weg', { pg: e.pg, box: e.box, t: s, e, tid: t.id, m: `Das habe ich weggelassen: „${kurz(s)}“` }); }));
  // 4. Zählung der Aufgaben und Teilaufgaben
  { let v = 0, vt = null; T.forEach(t => { if (t.art !== 'aufgaben') return; const b = sh.blocks.find(x => x.id === t.bid), P = T.filter(x => x === t || x.zb === t.bid).flatMap(x => x.els).filter(e => e.t === 'p'); if (!b || !b.items) return; b.items.forEach((it, i) => { const n = (t.nr || [])[i] || 0, el = P.find(e => { const m = vwMk(e); return m && m.k === 'num' && m.n === n; }) || P[0]; if (n) { if (v && n > v + 1 && vt === t.bid) neu('nr', { pg: el.pg, box: el.box, e: el, t: `${v}>${n}`, bid: b.id, m: n === v + 2 ? `Nach Aufgabe ${v} kommt gleich Aufgabe ${n}. Fehlt eine?` : `Nach Aufgabe ${v} kommt gleich Aufgabe ${n}. Fehlen welche?` }); v = n; vt = t.bid; }
      const s = plainText(it.text), z = [...s.matchAll(/(?:^|\n)\s*([a-h])\)\s/g)].map(m => m[1].charCodeAt(0) - 96); if (z.length) { const f = z[0] !== 1 ? 0 : z.findIndex((q, k) => k && q !== z[k - 1] + 1); if (z[0] !== 1 || f > 0) neu('nr', { pg: el.pg, box: el.box, e: el, t: 'u' + n + z.join(''), bid: b.id, m: `Bei Aufgabe ${n || i + 1} fehlt vielleicht Teil ${String.fromCharCode(96 + (z[0] !== 1 ? 1 : z[f - 1] + 1))}).` }); }
      const m = n && s.match(/[.!?:]\s+(\d{1,2})[.)]\s+(\p{Lu}.*)/u); if (m && +m[1] === n + 1 && !VW_MON.test(m[1] + '. ' + m[2])) neu('nr', { pg: el.pg, box: el.box, e: el, t: 'i' + n, bid: b.id, m: `Aufgabe ${n + 1} steckt vielleicht noch in Aufgabe ${n}.` }); }); }); }
  // 5. Abgerissene Sätze: Trennstrich mitten in der Zeile, Absatz beginnt klein, Text endet ohne Schluss
  T.forEach(t => { if (!['material', 'aufgaben', 'info', 'absatz'].includes(t.art)) return; const P = t.els.filter(e => e.t === 'p' && !['titel', 'src', 'glo', 'zwi', 'unter'].includes(e.rolle) && !e.zone); P.forEach((e, i) => { const s = e.txt || ''; if (e.ver || s.length < 12) return; const h = s.match(/(?:\S+\s+){0,2}\p{L}{2,}[-‐]\s+(?!(?:und|oder|bis|bzw|sowie|als|noch|statt|wie|aber|beziehungsweise|wo|nicht|sondern|auch|u|o|an|nach|zu|bzw\.)(?!\p{L}))\p{Ll}{2,}(?:\s+\S+){0,2}/u);
    if (h) neu('satz', { pg: e.pg, box: e.box, e, bid: t.zb || t.bid, t: h[0], m: `Hier passt etwas nicht zusammen: „… ${kurz(h[0], 70)} …“` });
    else if (t.art === 'material' && D.kind !== 'text' && /^\s*\p{Ll}\p{L}*\s/u.test(s) && !vwMk(e) && s.length > 40 && (!i || !/[,;–-]\s*$/.test(P[i - 1].txt || ''))) neu('satz', { pg: e.pg, box: e.box, e, bid: t.zb || t.bid, t: s.slice(0, 40), m: `Dieser Absatz beginnt mitten im Satz: „${kurz(s, 60)}“` }); });
    const l = P[P.length - 1]; if (t.art === 'material' && l && !l.ver && P.reduce((n, e) => n + e.txt.length, 0) > 260 && l.txt.length > 60 && /[\p{L},;-]\s*$/u.test(l.txt)) neu('satz', { pg: l.pg, box: l.box, e: l, bid: t.zb || t.bid, t: l.txt.slice(-40), m: `Der Text endet mitten im Satz: „… ${l.txt.slice(-50).replace(/^\S*\s/, '')}“` });
    if (t.art === 'aufgaben') P.forEach((e, i) => { const w = P[i + 1]; if (w && (!vwMk(w) || vwMk(w).k !== 'num')) return; if (/(?:[,-]|\b(?:und|oder|der|die|das|dem|den|des|ein|eine|einen|einem|einer|mit|von|zum|zur|im|sowie|dass|Sie|Ihre|deine|eure))\s*$/.test(e.txt || '') && e.txt.length > 25) neu('satz', { pg: e.pg, box: e.box, e, bid: t.zb || t.bid, t: e.txt.slice(-40), m: `Diese Aufgabe hört mitten im Satz auf: „… ${e.txt.slice(-50).replace(/^\S*\s/, '')}“` }); }); });
  // 6. Alte Zeilennummern in falscher Reihenfolge
  (D.tausch || []).forEach(l => neu('folge', { pg: l.pg, box: l.box, e: l.e, t: l.a + '-' + l.b, m: `Nach der alten Zeile ${l.a} kommt Zeile ${l.b}. Vielleicht sind Spalten vertauscht.` }));
  // 7. Verweise auf Material, das es nicht gibt
  { const tags = Object.values(matTags(sh.blocks)).map(t => t.replace(/\s/g, '')), M = tags.filter(t => /^M\d/.test(t)); if (M.length) sh.blocks.forEach(b => { if (b.type !== 'tasks') return; const t = T.find(x => x.bid === b.id), el = t && t.els.find(e => e.t === 'p'); b.items.forEach((it, i) => new Set([...plainText(it.text).matchAll(/(?<![\p{L}\d])M\s?(\d{1,2})(?![\d\p{L}])/gu)].map(m => 'M' + m[1])).forEach(r => { if (tags.some(x => x === r || x.startsWith(r) && !/\d/.test(x[r.length]))) return; neu('ref', { pg: el ? el.pg : 0, box: el && el.box, e: el, bid: b.id, t: r + i, m: `In den Aufgaben steht ${r}, auf dem neuen Blatt gibt es ${M.length === 1 ? 'nur ' + M[0] : 'nur ' + M.slice(0, -1).join(', ') + ' und ' + M[M.length - 1]}.` }); })); }); }
  // 8. Ist das Bild selbst das Problem?
  D.pages.forEach((pg, i) => { if (!pg.ocr || !pg.wo) return; const B = pg.wo.filter(o => /\p{L}{3}/u.test(o.s)); if (B.length > 25 && B.filter(o => o.c < 60).length > B.length * .16) neu('unscharf', { pg: i, box: null, t: '', m: 'Das Bild ist schwer zu lesen. Mit einem schärferen Foto bei mehr Licht oder einem Screenshot in voller Größe wird das Ergebnis deutlich besser.' }); const re = B.filter(o => o.x + o.w > pg.w - 3), li = B.filter(o => o.x < 3); [[re, 'rechten'], [li, 'linken']].forEach(([L, s]) => { if (L.length > 4) neu('rand', { pg: i, box: vwHull(L), t: s, m: `Am ${s} Rand ist Text abgeschnitten. Nimm am besten die ganze Seite auf.` }); }); });
  const R = ['unscharf', 'rand', 'titel', 'tinte', 'blass', 'wort', 'folge', 'satz', 'nr', 'ref', 'weg']; F.forEach(f => { f.key = f.k + (f.pg || 0) + '|' + (f.t ? vwNurB(f.t).slice(0, 60) + f.t.replace(/\D/g, '') : f.box ? Math.round(f.box.x / 6) + ',' + Math.round(f.box.y / 6) : ''); });
  return F.filter((f, i) => F.findIndex(z => z.key === f.key) === i && !(VW.kok || new Set()).has(f.key)).sort((a, b) => R.indexOf(a.k) - R.indexOf(b.k));
}
function vwKonNeu() { try { VW.kon = vwKontrolle(); } catch (err) { console.error(err); VW.kon = null; } }

/* ---------- Meldungen durchgehen ---------- */
// Ausschnitt des alten Blatts mit etwas Umgebung, die Stelle ist umrandet
function vwKonBild(f) {
  const P = VW.doc.pages[f.pg || 0]; if (!P || !P.cv || !f.box) return null; const b = { ...f.box }; b.h = Math.min(b.h, 92); const x = Math.max(0, b.x - 46), y = Math.max(0, b.y - 20), z = { x, y, w: Math.min(P.w, b.x + b.w + 46) - x, h: Math.min(P.h, b.y + b.h + 20) - y }; if (z.w < 150) { z.x = Math.max(0, z.x - (150 - z.w) / 2); z.w = 150; }
  const c = vwCrop(P, z, 0, 1000), r = c.width / z.w, q = c.getContext('2d'); q.strokeStyle = '#E8900C'; q.lineWidth = Math.max(2, 1.3 * r); q.strokeRect((b.x - z.x - 3) * r, (b.y - z.y - 3) * r, (b.w + 6) * r, (b.h + 6) * r); return c;
}
function vwKonPop(i = 0) {
  vwPopZu(); const L = VW.kon || []; if (!L.length) { toast('Alles durchgesehen.'); return; } const f = VW.konF = L[Math.min(i, L.length - 1)], n = VW.konN = Math.max(VW.konN || 0, L.length), txt = f.k === 'tinte' || f.k === 'wort', c = vwKonBild(f);
  const p = vwPop(vwQ('.vw-cs') || $('#vw'), `<div class="vw-ph3">Selbstkontrolle<em>${L.length === 1 ? 'eine Stelle' : L.length + ' Stellen'}</em></div>${c ? '<div class="vw-wc" id="vw-kc"></div>' : ''}<p class="vw-km">${esc(f.m)}</p>${txt ? `<textarea class="inp" id="vw-ki" rows="${f.t.length > 90 ? 4 : 2}" lang="de" spellcheck="true" aria-label="Text ergänzen" placeholder="Was steht hier?">${esc(f.t)}</textarea>` : ''}
    <div class="vw-pa">${txt ? '<button type="button" class="btn primary" data-vw="kon" data-a="ein">Einfügen</button>' + (f.k === 'tinte' ? '<button type="button" class="btn" data-vw="kon" data-a="bild">Als Bild</button>' : '') + '<button type="button" class="btn" data-vw="kon" data-a="ok">Unwichtig</button>' : f.k === 'weg' ? '<button type="button" class="btn primary" data-vw="kon" data-a="doch">Doch übernehmen</button><button type="button" class="btn" data-vw="kon" data-a="ok">Bleibt weg</button>' : '<button type="button" class="btn primary" data-vw="kon" data-a="ok">Passt so</button>'}${f.box ? '<button type="button" class="btn ghost" data-vw="kon" data-a="zeig">Zeigen</button>' : ''}</div>`);
  p.classList.add('vw-kp'); const h = vwQ('#vw-kc'); if (h && c) h.append(c); if (!vwEng()) { p.style.top = Math.max(60, Math.min(parseFloat(p.style.top) || 60, innerHeight - p.offsetHeight - 16)) + 'px'; vwBlitz(f); } const b = vwQ('#vw-ki') || p.querySelector('.btn'); if (b && !(vwEng() && b.id)) b.focus({ preventScroll: true }); void n;
}
// Die Stelle auf dem alten Blatt kurz hervorheben
function vwBlitz(f) {
  const h = vwQ(`#vw-alt .vw-pg[data-p="${f.pg || 0}"] .vw-rgs`), P = VW.doc.pages[f.pg || 0]; if (!h || !f.box) return; document.querySelectorAll('#vw .vw-blitz').forEach(n => n.remove()); const n = document.createElement('div'), b = f.box; n.className = 'vw-blitz'; n.style.cssText = `left:${(b.x - 4) / P.w * 100}%;top:${(b.y - 4) / P.h * 100}%;width:${(b.w + 8) / P.w * 100}%;height:${(b.h + 8) / P.h * 100}%`; h.append(n); n.scrollIntoView({ block: 'center', behavior: vwRuhig() ? 'auto' : 'smooth' }); setTimeout(() => n.remove(), 6000);
}
async function vwKonKlick(a) {
  const f = VW.konF; if (!f) return; const ok = () => { (VW.kok = VW.kok || new Set()).add(f.key); }, weiter = () => { vwKonNeu(); vwFuss(); if ((VW.kon || []).length) vwKonPop(); else { vwPopZu(); toast('Selbstkontrolle erledigt.'); } };
  if (a === 'zeig') { vwPopZu(); if (vwEng()) { VW.tab = 'alt'; $('#vw').dataset.tab = 'alt'; vwTabs(); vwMass(); } vwBlitz(f); return; }
  if (a === 'ok') { ok(); weiter(); return; }
  if (a === 'doch') { ok(); vwMerk(); const t = VW.T.find(x => x.id === f.tid); if (t && t.els.includes(f.e)) { const n = vwLoesen(t, [f.e]); n.art = vwMk(f.e) && vwMk(f.e).k === 'num' ? 'aufgaben' : 'absatz'; } }
  else if (a === 'bild') { ok(); vwMerk(); const b = { x: Math.max(0, f.box.x - 4), y: Math.max(0, f.box.y - 4), w: f.box.w + 8, h: f.box.h + 8 }, e = { id: vwId(), t: 'img', pg: f.pg, box: b, w: b.w, h: b.h }, n = vwNeu('bild', [e], { conf: 1 }), i = VW.T.findIndex(x => x.art !== 'weg' && x.art !== 'kopf' && x.els.length && x.els[0].box && (x.els[0].pg > f.pg || x.els[0].pg === f.pg && x.els[0].box.y > f.box.y)); VW.T.splice(i < 0 ? VW.T.length : i, 0, n); }
  else { const v = (vwQ('#vw-ki') || {}).value || ''; if (!v.trim()) { toast('Schreib erst hinein, was dort steht.'); return; } ok(); vwMerk(); vwEinsetz(f, v.trim()); }
  vwPopZu(); await vwZeig(false); vwFuss(); if ((VW.kon || []).length) vwKonPop(); else toast('Eingefügt.', 'Rückgängig', vwZurueck);
}
// Nachgetragener Text: mitten in die Zeile, neben der er steht, sonst als eigener Absatz unter den nächsten darüber
function vwEinsetz(f, text) {
  const A = VW.T.filter(t => t.art !== 'weg').flatMap(t => t.els.map(e => ({ t, e }))), P = A.filter(z => z.e.t === 'p' && z.e.runs); let an = null;
  if (f.box) {
    const my = f.box.y + f.box.h / 2, weit = l => Math.max(0, f.box.x - l.x1, l.x - f.box.x - f.box.w), Z = P.filter(z => z.t.art !== 'kopf').flatMap(({ e }) => (e.L || []).filter(l => (l.pg ?? e.pg) === f.pg && my > l.y - 2 && my < l.y + l.h + 2 && weit(l) < 40).map(l => ({ e, l }))).sort((a, b) => weit(a.l) - weit(b.l));
    if (Z.length) { const { e, l } = Z[0], voll = e.runs.map(r => r.t).join(''), ro = l.o + Math.round(Math.max(0, Math.min(1, (f.box.x - l.x) / Math.max(1, l.x1 - l.x))) * l.t.length); let p = Math.min(voll.length, ro); for (let d = 0; d < 14; d++) { if (/\s/.test(voll[p - d] || ' ')) { p -= d; break; } if (/\s/.test(voll[p + d] || ' ')) { p += d; break; } } p = Math.max(0, Math.min(voll.length, p));
      let n = 0; for (const r of e.runs) { if (p <= n + r.t.length) { const i = p - n; r.t = r.t.slice(0, i).replace(/\s$/, '') + (i ? ' ' : '') + text + ' ' + r.t.slice(i).replace(/^\s/, ''); const z = e.sz; vwPara(e); e.sz = z; return; } n += r.t.length; } }
    const spalte = P.filter(z => z.e.pg === f.pg && Math.min(z.e.box.x + z.e.box.w, f.box.x + f.box.w) - Math.max(z.e.box.x, f.box.x) > 0), ob = spalte.filter(z => z.e.box.y < f.box.y).sort((a, b) => b.e.box.y - a.e.box.y); an = ob[0] || null;
  }
  if (!an && f.vor) { const v = vwNurB(f.vor); if (v.length > 5) an = P.filter(z => vwNurB(z.e.txt).includes(v)).pop() || null; }
  if (!an) an = P[P.length - 1]; const e = vwPara({ id: vwId(), t: 'p', pg: f.pg || 0, box: f.box ? { ...f.box } : an ? { ...an.e.box } : { x: 0, y: 0, w: 0, h: 0 }, runs: [{ t: text }], L: [], q: [], al: 'l', sz: an ? an.e.sz : 11 });
  if (an && an.t.art !== 'kopf') an.t.els.splice(an.t.els.indexOf(an.e) + 1, 0, e); else { const n = vwNeu('absatz', [e], { conf: 1 }), k = VW.T.findIndex(t => t.art === 'kopf'); VW.T.splice(k + 1, 0, n); }
}

/* ---------- „Passt nicht“: altes Blatt, Ergebnis und Notiz in einer PDF-Datei ----------
   Das PDF zeigt beide Blätter nebeneinander; das Original und die erkannten Daten hängen als Anlagen daran.
   Verschickt wird nichts. tests/pruefstand/meldung.py packt die Datei wieder aus. */
function vwMeldPop() {
  vwPopZu(); const p = vwPop(vwQ('[data-vw="meld"]') || $('#vw'), `<div class="vw-ph3">Passt etwas nicht?</div><p class="vw-hinw">LehrWerk packt das alte Blatt, das Ergebnis und deine Notiz in eine PDF-Datei. Verschickt wird nichts, die Datei gibst du selbst weiter. Bitte keine Blätter mit Schülernamen.</p><textarea class="inp" id="vw-mt" rows="3" lang="de" aria-label="Was stimmt nicht?" placeholder="Was stimmt nicht? (freiwillig)"></textarea><div class="vw-pa"><button type="button" class="btn primary" data-vw="meld-ok">Datei speichern</button></div>`); p.classList.add('vw-kp'); if (!vwEng()) vwQ('#vw-mt').focus({ preventScroll: true });
}
const vwRund = b => (b ? { x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, w: Math.round(b.w * 10) / 10, h: Math.round(b.h * 10) / 10 } : null);
function vwMeldDaten(notiz) {
  const ohne = o => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'string' && /^data:/.test(v) ? 'data:' + v.length : v))), E = e => ({ t: e.t, txt: e.txt, raw: e.raw, sz: e.sz, b: e.b ? 1 : 0, pg: e.pg, box: vwRund(e.box), rolle: e.rolle, zone: e.zone, rows: e.rows ? e.rows.map(r => r.map(c => (c.els || []).map(x => x.txt || x.t).join('\n'))) : undefined });
  return { v: 1, zeit: new Date().toISOString(), notiz, art: VW.files && VW.files.art, name: VW.doc.name, klasse: VW.kl, stufe: KL(VW.kl).stufe, geraet: { b: innerWidth, h: innerHeight, dpr: devicePixelRatio, ua: navigator.userAgent }, seiten: VW.doc.pages.map(p => ({ w: p.w, h: p.h, ocr: p.ocr ? 1 : 0, wo: (p.wo || []).map(o => [o.s, Math.round(o.x), Math.round(o.y), Math.round(o.w), Math.round(o.c || 0)]) })), hinweise: (VW.kon || []).map(({ e, ...f }) => ({ ...f, box: vwRund(f.box) })), geprueft: [...(VW.kok || [])], teile: VW.T.map(t => ({ art: t.art, conf: t.conf, no: t.no, els: t.els.map(E) })), blatt: ohne({ meta: VW.sh.meta, blocks: VW.sh.blocks }) };
}
// Ein schlichtes PDF: jede Seite ein Bild, dazu Anlagen. seiten: [canvas], anlagen: [{ name, bytes }]
async function vwMeldPdf(seiten, anlagen) {
  const enc = new TextEncoder(), T = []; let pos = 0; const O = [], put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; T.push(b); pos += b.length; }, obj = (n, ...x) => { O[n] = pos; put(`${n} 0 obj\n`); x.forEach(put); put('\nendobj\n'); }; put('%PDF-1.7\n%\u00e4\u00f6\u00fc\n');
  const nS = seiten.length, p0 = 3, a0 = p0 + nS * 3, W = 842, H = 595, bytes = async c => new Uint8Array(await (await fotoBlob(c, .84)).arrayBuffer());
  obj(1, `<< /Type /Catalog /Pages 2 0 R /PageMode /UseNone /Names << /EmbeddedFiles << /Names [${anlagen.map((a, i) => `(${a.name}) ${a0 + i * 2} 0 R`).join(' ')}] >> >> >>`); obj(2, `<< /Type /Pages /Count ${nS} /Kids [${seiten.map((_, i) => `${p0 + i * 3} 0 R`).join(' ')}] >>`);
  for (let i = 0; i < nS; i++) { const c = seiten[i], n = p0 + i * 3, b = await bytes(c), s = `q ${W} 0 0 ${H} 0 0 cm /B Do Q`; obj(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /B ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`); obj(n + 1, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`); obj(n + 2, `<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${b.length} >>\nstream\n`, b, '\nendstream'); }
  anlagen.forEach((a, i) => { const n = a0 + i * 2; obj(n, `<< /Type /Filespec /F (${a.name}) /UF (${a.name}) /EF << /F ${n + 1} 0 R >> >>`); obj(n + 1, `<< /Type /EmbeddedFile /Params << /Size ${a.bytes.length} >> /Length ${a.bytes.length} >>\nstream\n`, a.bytes, '\nendstream'); });
  const x = pos, N = O.length; put(`xref\n0 ${N}\n0000000000 65535 f \n${O.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${N} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`); return new Blob(T, { type: 'application/pdf' });
}
async function vwMeldung() {
  if (VW.busy || VW.st !== 'fertig') return; VW.busy = true; const notiz = ((vwQ('#vw-mt') || {}).value || '').trim(); vwPopZu(); overlay('Datei wird gepackt …');
  try {
    const daten = vwMeldDaten(notiz), alt = [], neu = []; for (const p of VW.doc.pages) { if (p.cv) { alt.push(p.cv); continue; } alt.push(await pageCanvas(p.node, p.w / .75, p.h / .75, 1.3).catch(() => null)); }
    for (const g of [...document.querySelectorAll('#vw-neu .page')]) neu.push(await pageCanvas(g, (+g.dataset.w || 210) * MMPX, (+g.dataset.h || 297) * MMPX, 1.5).catch(() => null));
    const S = []; for (let i = 0; i < Math.max(alt.length, neu.length, 1); i++) { const c = document.createElement('canvas'); c.width = 2000; c.height = 1414; const x = c.getContext('2d'); x.fillStyle = '#E4E8F1'; x.fillRect(0, 0, 2000, 1414); x.fillStyle = '#1B2437'; x.font = '600 30px sans-serif'; x.fillText(`Vorher ${i + 1}`, 40, 116); x.fillText(`Nachher ${i + 1}`, 1020, 116); if (!i) { x.font = '700 34px sans-serif'; x.fillText('LehrWerk: Passt nicht', 40, 56); x.font = '26px sans-serif'; const z = (notiz || (daten.hinweise[0] || {}).m || 'ohne Notiz').replace(/\s+/g, ' '); x.fillText(z.length > 118 ? z.slice(0, 116) + ' …' : z, 440, 56); }
      [[alt[i], 40], [neu[i], 1020]].forEach(([b, l]) => { x.fillStyle = '#fff'; if (!b) return; const s = Math.min(940 / b.width, 1250 / b.height); x.fillRect(l, 140, b.width * s, b.height * s); x.imageSmoothingQuality = 'high'; x.drawImage(b, l, 140, b.width * s, b.height * s); }); S.push(c); }
    const A = [{ name: 'meldung.json', bytes: new TextEncoder().encode(JSON.stringify(daten)) }]; let k = 0; for (const f of (VW.files && VW.files.files) || []) A.push({ name: `original_${++k}.${((f.name || '').match(/\.(\w{2,5})$/) || [0, (f.type || '').split('/').pop() || 'jpg'])[1].toLowerCase().replace(/[^a-z0-9]/g, '')}`, bytes: new Uint8Array(await f.arrayBuffer()) });
    const d = new Date(), z = n => String(n).padStart(2, '0'); overlay(''); await deliver(`LehrWerk-Meldung_${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${slug(plainText(VW.sh.meta.title)).slice(0, 40)}.pdf`, await vwMeldPdf(S, A));
  } catch (err) { console.error(err); overlay(''); toast('Die Datei konnte nicht erstellt werden.'); } finally { overlay(''); VW.busy = false; }
}
