
/* ================= Blatt verwandeln: Antwortfelder in die Aufgaben =================
   Schreiblinien, Kästchen, Rahmen und leere Tabellen, die auf dem alten Blatt direkt unter einem Auftrag stehen, gehören zu diesem Auftrag.
   Aus „Aufgaben – Linien – Aufgaben“ wird deshalb ein einziger Aufgabenblock; „b)“ hinter den Linien von a) setzt dieselbe Aufgabe fort.
   Die Teile behalten ihren Rahmen auf dem alten Blatt; t.zb nennt den Baustein, in dem sie gelandet sind. */
const vwZiel = t => (t.art === 'kopf' ? 'meta' : t.zb || t.bid);
function vwFeldAus(b, weiter) {
  if (!b) return null; if (b.type === 'lines') { const art = { linien: 'linien', kaestchen: 'kaestchen', rahmen: 'rahmen' }[b.style || 'linien'], n = +b.count || 0; if (!art || n < 1 || n > (weiter ? 24 : 14)) return null; return { art, n: Math.max(1, Math.min(FELD_ART[art].mx, art === 'kaestchen' ? Math.round(n * 1.8) : n)), kopf: [] }; }
  if (b.type === 'table' && weiter && !plainText(b.title || '').trim() && b.cols.length > 1 && b.cols.length < 6 && b.rows.length > 0 && b.rows.length < 11 && b.cols.every(k => plainText(k).length < 40) && b.rows.every(r => r.every(z => !plainText(z).trim())) && ['', 'normal', 'hoch'].includes(b.rowHeight || '')) return { art: 'tabelle', n: b.rows.length, kopf: b.cols.map(k => plainText(k).replace(/[|\]\n]/g, ' ').trim()) }; return null;
}
function vwFelder(sh, T) {
  T.forEach(t => { t.zb = ''; }); const B = sh.blocks, von = b => T.find(t => t.bid === b.id);
  for (let i = 0; i < B.length - 1; i++) {
    const a = B[i], f = B[i + 1], n = B[i + 2]; if (a.type !== 'tasks' || !a.items.length || !String(a.items[a.items.length - 1].text || '').trim()) continue; const weiter = !!(n && n.type === 'tasks' && !plainText(n.title || '').trim() && !n.restart), F = vwFeldAus(f, weiter), ta = von(a), tf = von(f); if (!F || !ta || !tf) continue;
    const it = a.items[a.items.length - 1]; it.text = it.text.replace(/\s+$/, '') + `\n[[${feldText(F)}]]`; tf.zb = a.id; B.splice(i + 1, 1); if (!weiter) { i--; continue; }
    // Was danach kommt, zählt weiter: „b)“ in derselben Aufgabe oder die nächste Nummer
    const tn = von(n); if (!tn) { i--; continue; } const e = tn.els.find(x => x.t === 'p' && x.rolle !== 'titel'), mk = e && vwMk(e), bu = mk && mk.k === 'let' ? mk.n : 0, L = [...n.items], nr = [...(tn.nr || [])], sub = bu > 1 && new RegExp(`(?:^|\\n)\\s*${String.fromCharCode(95 + bu)}\\)\\s`).test(it.text);
    if (sub) { const nurA = !nr.some(Boolean); let k = 0; do { const x = L.shift(); nr.shift(); it.text += `\n${String.fromCharCode(96 + bu + k)}) ${x.text}`; if (!it.soz && x.soz) it.soz = x.soz; if (x.min) it.min = String((+it.min || 0) + +x.min); k++; } while (nurA && L.length); }
    a.items.push(...L); ta.nr = [...(ta.nr || []), ...nr]; tn.zb = a.id; B.splice(i + 1, 1); T.forEach(t => { if (t.zb === n.id) t.zb = a.id; }); i--;
  }
}
