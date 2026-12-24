
/* ================= Antwortfelder in Aufgaben =================
   Schreiblinien, Kästchen, freie Fläche, eine kleine Tabelle und Ankreuzfelder stehen direkt unter dem Auftrag oder unter a), b), c).
   Gespeichert werden sie als eigene Zeile im Aufgabentext, dann wandern sie beim Verschieben, Kopieren und Rückgängigmachen mit:
     [[Linien 3]]   [[Kästchen 4]]   [[Rahmen 5]]   [[Tabelle 3: Textstelle | Wirkung]]
     ☐ Antwort      ☑ Antwort (richtig; das Kreuz sieht nur die Lehrerfassung)
   Überall sonst (Folien, Verlaufsplan, Tippkarten, Suche) kommen die Felder nicht vor: inlineTokens liefert dafür leeren Text. */
const FELD_ART = { linien: { l: 'Schreiblinien', n: 3, mx: 30, w: 'Linien', eins: 'Linie' }, kaestchen: { l: 'Kästchen', n: 4, mx: 26, w: 'Kästchen', eins: 'Zeile', vw: 'Zeilen' }, rahmen: { l: 'Freie Fläche', n: 4, mx: 22, w: 'Rahmen', eins: 'Zeile hoch', vw: 'Zeilen hoch' }, tabelle: { l: 'Tabelle', n: 3, mx: 16, w: 'Tabelle', eins: 'Zeile', vw: 'Zeilen' } };
const FELD_WORT = '(?:Linien?|Schreiblinien|Kästchen|Kaestchen|Karos|Rahmen|Tabelle)', FELD_IN = new RegExp('^\\[\\[\\s*(' + FELD_WORT + '\\b[^\\]\\n]{0,240})\\]\\]', 'i'), FELD_ZL = new RegExp('^\\s*\\[\\[\\s*(' + FELD_WORT + '\\b[^\\]\\n]{0,240})\\]\\]\\s*$', 'i'), KREUZ_ZL = /^\s*([☐□☑☒])\s*(\S.*)?$/;
// „Tabelle 3: Textstelle | Wirkung“ → { art, n, kopf }
function feldAus(s) {
  const m = String(s || '').trim().match(/^([\p{L}]+)\s*(\d{1,2})?\s*(?::\s*(.*))?$/u); if (!m) return null; const w = m[1].toLowerCase(), art = /^(?:schreib)?lini/.test(w) ? 'linien' : /^(?:k[äa]e?stchen|karos)$/.test(w) ? 'kaestchen' : w === 'rahmen' ? 'rahmen' : w === 'tabelle' ? 'tabelle' : ''; if (!art) return null;
  const A = FELD_ART[art], kopf = art === 'tabelle' ? String(m[3] || '').split('|').map(x => x.trim()).slice(0, 6) : []; if (art === 'tabelle' && kopf.length < 2) while (kopf.length < 2) kopf.push(''); return { art, n: Math.max(1, Math.min(A.mx, +m[2] || A.n)), kopf };
}
const feldText = f => `${FELD_ART[f.art].w} ${f.n}${f.art === 'tabelle' ? ': ' + f.kopf.map(k => String(k).replace(/[|\]\n]/g, ' ').trim()).join(' | ') : ''}`;
const feldName = f => `${f.n} ${f.art === 'linien' ? (f.n === 1 ? 'Schreiblinie' : 'Schreiblinien') : f.n === 1 ? FELD_ART[f.art].eins : FELD_ART[f.art].vw}`;
const feldZahl = t => String(t || '').split('\n').filter(l => FELD_ZL.test(l)).length, kreuzZahl = t => String(t || '').split('\n').filter(l => KREUZ_ZL.test(l)).length;
const mitFeld = t => /\[\[|[☐□☑☒]/.test(String(t || '')) && String(t).split('\n').some(l => FELD_ZL.test(l) || KREUZ_ZL.test(l));
// Aufgabentext für alles außer Blatt, Word und digitaler Fassung: ohne Felder, und die richtige Antwort bleibt verborgen
const ohneFelder = t => (mitFeld(t) ? String(t).split('\n').filter(l => !FELD_ZL.test(l)).map(l => l.replace(/^(\s*)[☑☒]/, '$1☐')).join('\n').replace(/\n{3,}/g, '\n\n').trim() : t);
// Text in Abschnitte teilen: { t } Text, { f } Feld, { k: [{ x, t }] } Ankreuzfelder
function feldTeile(t) {
  const O = []; let buf = []; const zu = () => { const s = buf.join('\n').replace(/^\s*\n|\n\s*$/g, ''); if (s.trim()) O.push({ t: s }); buf = []; };
  String(t || '').replace(/\r/g, '').split('\n').forEach(l => { const f = l.match(FELD_ZL), k = !f && l.match(KREUZ_ZL), e = f && feldAus(f[1]); if (e) { zu(); O.push({ f: e, roh: l }); } else if (k) { const v = O[O.length - 1]; if (v && v.k && !buf.join('').trim()) { buf = []; v.k.push({ x: /[☑☒]/.test(k[1]), t: k[2] || '' }); } else { zu(); O.push({ k: [{ x: /[☑☒]/.test(k[1]), t: k[2] || '' }] }); } } else buf.push(l); }); zu(); return O;
}
// Feld auf dem Blatt
function feldHTML(f, i, gs) {
  const d = ` data-af="${i}"`; if (f.art === 'linien') return `<div class="af af-l"${d}>${`<div class="wl${gs ? ' gs' : ''}"></div>`.repeat(f.n)}</div>`; if (f.art === 'kaestchen') return `<div class="af af-k"${d}><div class="grid-area" style="height:${f.n * 5}mm;background-image:url(${gridTile()})"></div></div>`; if (f.art === 'rahmen') return `<div class="af af-r"${d}><div class="frame-area" style="height:${f.n * 9}mm"></div></div>`;
  const kopf = f.kopf.some(k => k); return `<div class="af af-t"${d}><table class="tb af-tb">${kopf ? `<thead><tr>${f.kopf.map(k => `<th>${inlineHTML(k)}</th>`).join('')}</tr></thead>` : ''}<tbody>${`<tr>${f.kopf.map(() => '<td></td>').join('')}</tr>`.repeat(f.n)}</tbody></table></div>`;
}
function feldParas(t, o = {}) {
  let i = 0; return feldTeile(t).map(z => (z.f ? feldHTML(z.f, i++, o.gs) : z.k ? `<ul class="rl af-ck">${z.k.map(k => `<li>${CK_SVG(!!(k.x && o.lehrer))}<span>${inlineHTML(k.t) || '&nbsp;'}</span></li>`).join('')}</ul>` : parasHTML(z.t))).join('');
}
// Das i-te Feld im Text ändern (neu = null entfernt es)
function feldSetzen(t, i, neu) { let n = -1; return String(t || '').split('\n').flatMap(l => (FELD_ZL.test(l) && ++n === i ? (neu ? [`[[${feldText(neu)}]]`] : []) : [l])).join('\n'); }
const feldNr = (t, i) => { let n = -1; for (const l of String(t || '').split('\n')) { const m = l.match(FELD_ZL); if (m && ++n === i) return feldAus(m[1]); } return null; };
// Lange Aufgaben mit Antwortfeldern brechen zwischen den Teilaufgaben und zwischen den Schreiblinien auf die nächste Seite um.
// A[i] ist das i-te Stück: eine ganze Aufgabe (c), ein Teil ihres Textes (x) oder eine einzelne Schreiblinie darin (l)
function feldUmbruch(item, body) {
  const n = item.el, A = []; [...n.children].forEach(c => { const t = c.matches('.task') ? c.querySelector('.task-body [data-ib]') : null; if (!t || !t.querySelector(':scope>.af,:scope>.af-ck')) { A.push({ c, d: c }); return; } [...t.children].forEach(x => { const z = x.matches('.af-l') && x.children.length > 3; (z ? [...x.children] : [x]).forEach((d, l) => A.push({ c, t, x, d, l: z ? l : -1, nl: z ? x.children.length : 0 })); }); }); if (!A.some(a => a.t)) return item;
  const text = a => a && a.t && !a.x.matches('.af,.af-ck'), haelt = i => { const a = A[i], b = A[i + 1]; if (!b) return false; if (!a.t) return a.c.matches('.tasks-title,.wx-h,.task-rksec'); return b.c === a.c && (text(a) || a.l === 0 || a.nl > 3 && a.l === a.nl - 2); };
  const assemble = (s, e) => {
    const w = n.cloneNode(false), S = A.slice(s, e); for (let i = 0; i < S.length;) { const a = S[i]; if (!a.t) { w.appendChild(a.c.cloneNode(true)); i++; continue; } let j = i; while (j < S.length && S[j].c === a.c) j++; const T = A.filter(q => q.c === a.c), k = a.c.cloneNode(true), t = k.querySelector('.task-body [data-ib]'); t.replaceChildren();
      for (let q = i; q < j;) { const x = S[q].x; if (S[q].l < 0) { t.appendChild(x.cloneNode(true)); q++; continue; } const y = x.cloneNode(false); while (q < j && S[q].x === x) y.appendChild(S[q++].d.cloneNode(true)); t.appendChild(y); }
      if (S[i] !== T[0]) { k.classList.add('tk-fort'); t.dataset.teil = '1'; while (t.previousSibling) t.previousSibling.remove(); } if (S[j - 1] !== T[T.length - 1]) while (t.nextSibling) t.nextSibling.remove(); w.appendChild(k); i = j; }
    return w; };
  const memo = new Map(), partH = (s, e) => { const k = s + ':' + e; if (!memo.has(k)) { const w = assemble(s, e); body.appendChild(w); memo.set(k, w.getBoundingClientRect().height); w.remove(); } return memo.get(k); };
  let f = 0; while (haelt(f)) f++; return { ...item, atoms: A.map(a => a.d), keepFirst: f + 1, keepLast: 1, assemble, partH, keepNext: haelt };
}
