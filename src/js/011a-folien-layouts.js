/* ===================== Layouts für eigene Folien =====================
   Zwei Spalten (text | text2), Gegenüberstellung (dazu Köpfe sa | sb), Text und Bild (fimg, Seite fimg.pos), großes Bild mit Text,
   mehrere Bilder (bilder: [{ src, w, h, cap }]) und Tabelle (tab: { cols, rows }). Beim Wechseln zieht der Inhalt mit um. */
const LAY_NEU = ['zwei', 'vgl', 'tb', 'gb', 'bilder', 'tab'], layNeu = f => LAY_NEU.includes(f);
const LAY_MAXB = 6, LAY_MAXC = 6, LAY_MAXR = 14;
const layLab = f => ((STEP_FOL.find(x => x[0] === f) || [0, f])[1]).replace(/ \(.*/, '');
// Kleine Skizze eines Layouts für Auswahl und „Neue Folie“
function layIcon(k) {
  const z = (x, y, w, c = 'z') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="3" rx="1.5"/>`, t = '<rect class="t" x="8" y="7" width="40" height="5" rx="2.5"/>', L = (x, w, n = 4, y = 20) => Array.from({ length: n }, (_, i) => z(x, y + i * 7, i === n - 1 ? w * .6 : w)).join('');
  const b = (x, y, w, h) => `<g class="b"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5"/><path d="M${x + 3} ${y + h - 3}l${w * .28} ${-h * .42} ${w * .2} ${h * .24} ${w * .14} ${-h * .14}L${x + w - 3} ${y + h - 3}z"/></g>`;
  const S = { text: t + L(8, 74), zwei: t + L(8, 37) + L(55, 37), vgl: t + '<rect class="k" x="8" y="17" width="39" height="7" rx="2"/><rect class="k" x="53" y="17" width="39" height="7" rx="2"/>' + L(8, 37, 3, 29) + L(53, 37, 3, 29), tb: t + L(8, 36) + b(53, 18, 39, 31), gb: b(6, 6, 58, 44) + L(70, 24, 4, 14), bild: b(16, 7, 68, 42), bilder: b(8, 7, 40, 20) + b(52, 7, 40, 20) + b(8, 30, 40, 20) + b(52, 30, 40, 20),
    tab: t + '<rect class="k" x="8" y="18" width="84" height="8"/><path class="l" d="M8 18h84v32H8zM8 26h84M8 34h84M8 42h84M36 18v32M64 18v32"/>', frage: '<rect class="k" x="8" y="17" width="84" height="16" rx="2"/><rect class="t" x="8" y="17" width="3.5" height="16"/>' + z(18, 23.5, 56, 'd') + z(8, 41, 50), zitat: '<text x="50" y="25" class="q">„ “</text>' + z(22, 28, 56) + z(28, 35, 44) + z(58, 43, 26), quiz: z(8, 9, 60, 'd') + [[8, 19], [52, 19], [8, 35], [52, 35]].map(([x, y]) => `<rect class="r" x="${x}" y="${y}" width="40" height="12" rx="3"/><rect class="t" x="${x + 3}" y="${y + 3}" width="6" height="6" rx="1.5"/>`).join(''),
    video: '<rect class="b2" x="14" y="7" width="72" height="42" rx="4"/><path class="p" d="M44 19v18l15-9z"/>', titel: '<rect class="t" x="20" y="22" width="60" height="8" rx="4"/>' + z(32, 37, 36), aus: '<path class="l" d="M22 10l56 36M78 10 22 46"/>', reserve: t + L(8, 74, 3) + '<rect class="r" x="70" y="6" width="22" height="8" rx="4" stroke-dasharray="3 2"/>' };
  S.frei = S.text; S.equiz = S.quiz; S.kapitel = S.sichs = S.titel; S.vergl = t + '<circle class="t" cx="36" cy="30" r="6"/><circle class="t" cx="64" cy="30" r="6"/><path class="l" d="M45 30h10"/>' + z(26, 43, 48);
  return `<svg class="lay-ic" viewBox="0 0 100 56" aria-hidden="true">${S[k] || S.text}</svg>`;
}
/* ---------- Inhalt lesen ---------- */
const layTabNeu = (c = 2, r = 3) => ({ cols: Array(c).fill(''), rows: Array.from({ length: r }, () => Array(c).fill('')) });
// Tabelle der Folie, immer rechteckig
function layTab(b) {
  const T = b.tab && typeof b.tab === 'object' ? b.tab : (b.tab = layTabNeu()); if (!Array.isArray(T.cols) || !T.cols.length) T.cols = ['', '']; if (!Array.isArray(T.rows) || !T.rows.length) T.rows = [T.cols.map(() => '')];
  const n = Math.max(T.cols.length, ...T.rows.map(r => (Array.isArray(r) ? r.length : 0))); while (T.cols.length < n) T.cols.push(''); T.rows = T.rows.map(r => T.cols.map((_, i) => tfStr((Array.isArray(r) ? r : [])[i]))); T.cols = T.cols.map(x => tfStr(x)); return T;
}
const layTabVoll = b => !!b.tab && [...(b.tab.cols || []), ...(b.tab.rows || []).flat()].some(x => tfStr(x).trim());
const layBl = b => (Array.isArray(b.bilder) ? b.bilder.filter(x => x && x.src) : []);
const layZ = t => tfStr(t).replace(/\r/g, '').split('\n').map(x => x.trimEnd()).filter(x => x.trim());
// Hat eine Folie mit diesem Layout etwas zu zeigen?
function layHat(b, f = stepFol(b)) {
  const t = k => !!tfStr(b[k]).trim();
  if (f === 'zwei') return t('text') || t('text2'); if (f === 'vgl') return t('text') || t('text2') || t('sa') || t('sb');
  if (f === 'tb' || f === 'gb') return t('text') || !!(b.fimg && b.fimg.src); if (f === 'bilder') return layBl(b).length > 0; if (f === 'tab') return layTabVoll(b); return false;
}
/* ---------- Layout wechseln: Der Inhalt zieht um ----------
   LAYM merkt sich je Folie, womit zuletzt gearbeitet wurde. Wer nur durchprobiert, bekommt beim Zurückwechseln genau das Alte. */
const LAYM = new Map(), LAY_F = ['text', 'text2', 'sa', 'sb', 'quote', 'author', 'tab', 'head', 'cap'];
const laySig = b => JSON.stringify(LAY_F.map(k => (b[k] == null ? '' : b[k])));
const layTrenn = L => { for (const re of [/\t+/, /\s+\|\s+/, /\s+[–—]\s+/, /:\s+/]) if (L.length > 1 && L.every(x => re.test(x))) return re; return null; };
function layAlsText(b, f) {
  const kopf = h => (tfStr(h).trim() ? [`**${bdStrip(tfStr(h).trim())}**`] : []);
  if (f === 'zwei') return [...layZ(b.text), ...layZ(b.text2)].join('\n'); if (f === 'vgl') return [...kopf(b.sa), ...layZ(b.text), ...kopf(b.sb), ...layZ(b.text2)].join('\n');
  if (f === 'zitat') return [tfStr(b.quote).trim(), tfStr(b.author).trim() ? `*${tfStr(b.author).trim()}*` : ''].filter(Boolean).join('\n') || tfStr(b.text);
  if (f === 'tab') { const T = layTab(b), z = r => r.map(x => tfStr(x).replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).join(' – '); return [...kopf(z(T.cols)), ...T.rows.map(z)].filter(Boolean).join('\n'); }
  return tfStr(b.text);
}
function layUmbau(b, von, v) {
  const t = layAlsText(b, von), leer = () => { ['text2', 'sa', 'sb', 'tab'].forEach(k => delete b[k]); if (von === 'zitat') { b.quote = ''; b.author = ''; } }, H = tfStr(b.head).trim();
  // Eine Überschrift, die bisher von selbst dastand, bleibt stehen; Bildunterschrift und Überschrift gehen ineinander über
  if (!H && (von === 'text' || von === 'frage') && layNeu(v)) b.head = stepHeadDef(b);
  if ((v === 'bild' || v === 'video') && H && !tfStr(b.cap).trim()) b.cap = b.head; if ((von === 'bild' || von === 'video') && !H && tfStr(b.cap).trim() && v !== 'bild' && v !== 'video') b.head = b.cap;
  if (v === 'zwei' || v === 'vgl') {
    let l = '', r = '', a = '', c = '';
    if (von === 'zwei' || von === 'vgl') { l = tfStr(b.text); r = tfStr(b.text2); a = tfStr(b.sa).trim(); c = tfStr(b.sb).trim(); }
    else if (von === 'tab' && layTab(b).cols.length === 2) { const T = layTab(b), z = i => T.rows.map(x => x[i].replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).join('\n'); l = z(0); r = z(1); a = T.cols[0].trim(); c = T.cols[1].trim(); }
    else { const L = layZ(t), n = v === 'zwei' && (L.length > 3 || L.length > 1 && L.every(x => PR_SUB_N.test(x))) ? Math.ceil(L.length / 2) : L.length; l = L.slice(0, n).join('\n'); r = L.slice(n).join('\n'); }
    const kopfAus = x => { const m = x.match(/^\*\*([^*\n]+)\*\*(?:\n|$)/); return m ? [m[1], x.slice(m[0].length)] : ['', x]; };
    if (v === 'vgl') { if (!a) [a, l] = kopfAus(l); if (!c) [c, r] = kopfAus(r); } else { if (a) l = `**${bdStrip(a)}**\n${l}`; if (c) r = `**${bdStrip(c)}**\n${r}`; }
    leer(); Object.assign(b, { text: l, text2: r }); if (v === 'vgl') Object.assign(b, { sa: a, sb: c }); return;
  }
  if (v === 'tab') {
    let T = null; if (von === 'zwei' || von === 'vgl') { const l = layZ(b.text), r = layZ(b.text2), n = Math.max(l.length, r.length); if (n || tfStr(b.sa).trim() || tfStr(b.sb).trim()) T = { cols: [tfStr(b.sa), tfStr(b.sb)], rows: Array.from({ length: Math.max(1, Math.min(LAY_MAXR, n)) }, (_, i) => [l[i] || '', r[i] || '']) }; if (n > LAY_MAXR) T = null; }
    if (!T && t.trim()) { const L = layZ(t).map(x => x.replace(/^(?:[-–•*]|\d{1,2}[.)])\s+/, '')), re = layTrenn(L), R = L.map(x => { if (!re) return [x]; if (re.source === ':\\s+') { const i = x.search(re); return [x.slice(0, i), x.slice(i + 1).trim()]; } return x.split(re); }), n = Math.min(LAY_MAXC, Math.max(2, ...R.map(x => x.length))); if (L.length <= LAY_MAXR) T = { cols: Array(n).fill(''), rows: R.map(x => Array.from({ length: n }, (_, i) => tfStr(x[i]).trim())) }; }
    const rest = !T && t.trim(); leer(); b.tab = T || layTabNeu(); b.text = rest ? t : ''; return;
  }
  if (v === 'zitat') { leer(); if (t.trim() && !tfStr(b.quote).trim()) { b.quote = t; b.text = ''; } else b.text = t; return; }
  leer(); b.text = t;
}
// Bilder wandern in das Feld, das das neue Layout zeigt; was keinen Platz hat, bleibt in b.bilder liegen
function layBildUmzug(b, von, v) {
  const L = [], add = x => { if (x && x.src && !L.some(y => y.src === x.src)) L.push({ src: x.src, w: x.w, h: x.h, ...(x.assetId ? { assetId: x.assetId } : {}), ...(x.cap ? { cap: x.cap } : {}), ...(x.pos ? { pos: x.pos } : {}) }); }, haupt = { src: b.src, w: b.w, h: b.h, assetId: b.assetId };
  if (v === 'frage' && b.fimg && b.fimg.src && (von === 'text' || von === 'tb')) return 0;
  (von === 'bild' ? [haupt, b.fimg] : [b.fimg, haupt]).concat(b.bilder || []).forEach(add); if (von === 'bilder') L.sort((x, y) => (b.bilder.some(z => z.src === y.src) ? 1 : 0) - (b.bilder.some(z => z.src === x.src) ? 1 : 0));
  b.src = ''; ['w', 'h', 'assetId', 'fimg', 'bilder'].forEach(k => delete b[k]); if (!L.length) return 0; let R = L;
  if (v === 'bild') { const x = L[0]; Object.assign(b, { src: x.src, w: x.w, h: x.h, ...(x.assetId ? { assetId: x.assetId } : {}) }); if (x.cap && !tfStr(b.cap).trim()) b.cap = x.cap; R = L.slice(1); } else if (v === 'tb' || v === 'gb') { b.fimg = L[0]; R = L.slice(1); }
  if (R.length) b.bilder = R; return v === 'bilder' ? Math.max(0, R.length - LAY_MAXB) : R.length;
}
// Liefert, was auf dem neuen Layout nicht zu sehen ist, als halben Satz ('' = alles zu sehen)
function layWechsel(b, v) {
  const von = stepFol(b); if (von === v) return ''; const M = LAYM.get(b.id), q = M && M.sig === laySig(b) ? M : { fol: von, f: JSON.parse(JSON.stringify(Object.fromEntries(LAY_F.map(k => [k, b[k]])))) };
  LAY_F.forEach(k => { if (q.f[k] === undefined) delete b[k]; else b[k] = JSON.parse(JSON.stringify(q.f[k])); });
  if (q.fol !== v) layUmbau(b, q.fol, v); const weg = layBildUmzug(b, von, v); b.fol = v; if (v === 'quiz') qzNorm(b); if (v === 'tab') layTab(b); LAYM.set(b.id, { ...q, sig: laySig(b) });
  const tw = (v === 'bild' || v === 'bilder' || v === 'quiz' || v === 'tab') && !!plainText(tfStr(b.text)).trim(); const rest = weg && ['bild', 'tb', 'gb', 'bilder'].includes(v), bl = !weg ? '' : weg > 1 ? (rest ? 'die übrigen Bilder' : 'die Bilder') : rest ? 'das andere Bild' : 'das Bild'; if (!tw && !weg) return '';
  const s = [tw ? 'der Text' : '', bl].filter(Boolean).join(' und '), viele = tw && weg || weg > 1; return `${s[0].toUpperCase() + s.slice(1)} ${viele ? 'sind' : 'ist'} bei „${layLab(v)}“ nicht zu sehen, ${viele ? 'bleiben' : 'bleibt'} aber gespeichert.`;
}
/* ---------- Folie ---------- */
const alK = (b, k) => (b && b.al && /^[lcr]$/.test(b.al[k] || '') ? ' al-' + b.al[k] : ''), vaK = b => (b && b.va === 'o' ? ' va-o' : '');
// Größte Schrift einer Folie in Folienpixeln (1600 breit): von Hand gewählt (fpx) oder so groß wie möglich
function prMax(s) { const m = PR_MAX[s.k]; if (!m) return 0; const b = s.k === 'tasks' ? ppAnyBlock(s.bid) : s.b, v = b && +b.fpx; return v >= 12 && v <= 200 ? v : s.k === 'step' && s.fol === 'tab' ? 40 : m; }
function prFit(sl, s) { const f = sl.querySelector('.pr-fit'), body = sl.querySelector('.pr-body'), m = f && body && s ? prMax(s) : 0; if (m) fitUp(f, body, m); }
function layHTML(s, { chips, qr, hq, pops }) {
  const b = s.b, m = state.sheet.meta, f = s.fol, ed = !!s.ed, H = tfStr(b.head).trim(), top = H || ed || chips ? presHead('', H ? inlineHTML(b.head) : '', chips) : '', nk = { n: 0 };
  const tx = k => { const o = { text: tfStr(b[k]) }; const L = prLinesRaw(o, m), liste = L.length > 1 && L.some(x => PR_SUB_B.test(x) || PR_SUB_N.test(x)); return b.stufig ? prStufig(o, m, nk) : (f === 'zwei' || f === 'vgl') && !liste ? prLinesOf(o, m).map(x => `<p>${x}</p>`).join('') : prTaskHTML(o, m); }, st = () => (b.stufig && nk.n++ ? ` data-st="${nk.n - 1}"` : '');
  const bild = (x, i, cls) => `<div class="${cls}" data-bi="${i}"${st()}><img src="${esc(x.src)}" alt="${esc(plainText(x.cap || '') || 'Bild')}">${x.cap ? `<div class="pr-bc">${inlineHTML(x.cap)}</div>` : ''}</div>`, platz = (i, cls, t) => `<div class="${cls} pr-leer" data-leer="bild" data-bi="${i}" role="button" tabindex="0">${proIc('bild', 84)}<b>${t}</b><span>ziehen, Strg+V oder klicken</span></div>`;
  if (f === 'zwei') return top + `<div class="pr-body${hq}${vaK(b)}"><div class="pr-fit pr-task pr-zwei"><div class="pr-sp${alK(b, 'text')}">${tx('text')}</div><div class="pr-sp${alK(b, 'text2')}">${tx('text2')}</div></div>${qr}</div>` + pops;
  if (f === 'vgl') { const kopf = k => { const t = tfStr(b[k]).trim(); return t || ed ? `<div class="pr-vh${alK(b, k)}"${st()}>${t ? inlineHTML(t) : ''}</div>` : ''; }; const sp = (k, t) => `<div class="pr-vc">${kopf(k)}<div class="pr-sp${alK(b, t)}">${tx(t)}</div></div>`; return top + `<div class="pr-body${hq}${vaK(b)}"><div class="pr-fit pr-task pr-zwei pr-vgl">${sp('sa', 'text')}${sp('sb', 'text2')}</div>${qr}</div>` + pops; }
  if (f === 'tb' || f === 'gb') { const x = b.fimg && b.fimg.src ? b.fimg : null, hatT = !!tfStr(b.text).trim() || ed, li = x && x.pos ? x.pos === 'l' : f === 'gb', T = hatT ? `<div class="pr-fit pr-task${alK(b, 'text')}">${tx('text')}</div>` : '', B = x ? bild(x, 'f', 'pr-nb') : ed ? platz('f', 'pr-nb', 'Bild') : '';
    return top + `<div class="pr-body${hq}${B ? ' hat-bild' : ''}${f === 'gb' ? ' gross' : ''}${hatT ? '' : ' nur-bild'}${vaK(b)}">${li ? B + T : T + B}${qr}</div>` + pops; }
  if (f === 'bilder') { const L = layBl(b).slice(0, LAY_MAXB), n = L.length || 1; return top + `<div class="pr-body${hq}"><div class="pr-bld n${n}">${L.map((x, i) => bild(x, i, 'pr-bx')).join('')}${ed && !L.length ? platz(0, 'pr-bx', 'Bilder') : ''}</div>${qr}</div>` + pops; }
  if (f === 'tab') { const T = layTab(b), kopf = ed || T.cols.some(x => x.trim()), z = x => inlineHTML(prCk(x)).replace(/\n/g, '<br>'), W = Array.isArray(b.tabW) && b.tabW.length === T.cols.length ? `<colgroup>${b.tabW.map(w => `<col style="width:${+w || 10}%">`).join('')}</colgroup>` : '';
    return top + `<div class="pr-body${hq}${vaK(b)}"><div class="pr-fit"><table class="pr-tbl pr-ttab"${W ? ' style="table-layout:fixed"' : ''}>${W}${kopf ? `<tr>${T.cols.map((c, i) => `<th class="${alK(b, 'tab' + i).trim()}" data-tz="cols.${i}">${z(c)}</th>`).join('')}</tr>` : ''}${T.rows.map((r, ri) => `<tr${st()}>${r.map((c, i) => `<td class="${alK(b, 'tab' + i).trim()}" data-tz="rows.${ri}.${i}">${z(c)}</td>`).join('')}</tr>`).join('')}</table></div>${qr}</div>` + pops; }
  return '';
}
// Felder außerhalb der Folienansicht (Handy, Stundenablauf)
function layEditor(b, fol, ta) {
  const bild = (x, i) => `<div class="st-img"><img src="${esc(x.src)}" alt=""><button class="link" type="button" data-act="st-bweg" data-i="${i}">Bild entfernen</button></div>`, wahl = (l, m) => `<input type="file" accept="image/*" data-act="st-bild"${m ? ' multiple' : ''} aria-label="${l}">`;
  if (fol === 'zwei') return ta('text', 'Linke Spalte', 3, '') + ta('text2', 'Rechte Spalte', 3, '');
  if (fol === 'vgl') return fText('sa', 'Kopf links', b.sa, 'z. B. Pro') + ta('text', 'Linke Spalte', 3, '') + fText('sb', 'Kopf rechts', b.sb, 'z. B. Contra') + ta('text2', 'Rechte Spalte', 3, '');
  if (fol === 'tb' || fol === 'gb') { const x = b.fimg && b.fimg.src; return ta('text', 'Text neben dem Bild', 3, '') + `<div class="f"><span>Bild</span>${x ? bild(b.fimg, 'f') : ''}${wahl(x ? 'Bild ersetzen' : 'Bild wählen')}</div>`; }
  if (fol === 'bilder') return `<div class="f"><span>Bilder <small>· bis zu ${LAY_MAXB}</small></span>${layBl(b).map(bild).join('')}${wahl('Bilder wählen', 1)}</div>`;
  const T = layTab(b); return `<label class="f"><span>Tabelle</span><textarea data-tabt rows="${Math.min(10, T.rows.length + 2)}">${esc([T.cols, ...T.rows].map(r => r.map(layFlach).join(' | ')).join('\n'))}</textarea><small class="hint">Eine Zeile je Tabellenzeile, Spalten mit | trennen. Die erste Zeile ist der Kopf.</small></label>`;
}
const layFlach = x => plainText(x).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '/').trim();
// Unveränderte Felder behalten ihre Formatierung
function layTabAus(b, t) { const alt = layTab(b), da = (x, z, i) => { const v = tfStr((z < 0 ? alt.cols : alt.rows[z] || [])[i]); return v && layFlach(v) === x ? v : rtEsc(x); }; const L = String(t).replace(/\r/g, '').split('\n').map(x => x.split('|').map(y => y.trim())); while (L.length > 1 && !L[L.length - 1].join('')) L.pop(); const n = Math.min(LAY_MAXC, Math.max(1, ...L.map(r => r.length))), r = (x, z) => Array.from({ length: n }, (_, i) => da(x[i] || '', z, i)); b.tab = { cols: r(L[0] || [], -1), rows: (L.length > 1 ? L.slice(1, LAY_MAXR + 1) : [[]]).map(r) }; }
// Bild(er) in das Layout setzen. i: Platz ('f' = neben dem Text, Zahl = Platz unter mehreren), sonst der nächste freie
async function layBildRein(b, files, i) {
  for (const f of files) { const o = {}; await handleImage(f, o); if (!o.src) continue; const x = { src: o.src, w: o.w, h: o.h, ...(o.assetId ? { assetId: o.assetId } : {}) }, fol = stepFol(b);
    if (fol === 'bilder') { b.bilder = layBl(b); if (i != null && b.bilder[i]) b.bilder[i] = { ...x, ...(b.bilder[i].cap ? { cap: b.bilder[i].cap } : {}) }; else if (b.bilder.length < LAY_MAXB) b.bilder.push(x); else { toast(`Mehr als ${LAY_MAXB} Bilder passen nicht auf eine Folie.`); break; } }
    else { b.fimg = { ...x, ...(b.fimg && b.fimg.pos ? { pos: b.fimg.pos } : {}) }; break; } }
  changed(true);
}
document.addEventListener('change', e => { const t = e.target; if (!t || !t.matches || !t.matches('select[data-stfol]')) return; const c = t.closest('[data-bid]'), b = c && ppAnyBlock(c.dataset.bid); if (!b) return; const w = layWechsel(b, t.value); changed(true); if (w) toast(w, 'Rückgängig', histUndo); });
document.addEventListener('change', e => { const t = e.target; if (!t || !t.matches || !t.matches('input[data-act="st-bild"]') || !t.files || !t.files.length) return; const c = t.closest('[data-bid]'), b = c && ppAnyBlock(c.dataset.bid); if (b) layBildRein(b, [...t.files]); });
document.addEventListener('input', e => { const t = e.target; if (!t || !t.matches || !t.matches('[data-tabt]')) return; const c = t.closest('[data-bid]'), b = c && ppAnyBlock(c.dataset.bid); if (b) { layTabAus(b, t.value); changed(false); } });
// Verlaufsplan: was die Folie zeigt, in einem Satz
function layRow(b, fol) {
  if (fol === 'bilder') { const L = layBl(b), c = L.map(x => plainText(x.cap || '').trim()).filter(Boolean); return L.length ? `Impuls: ${L.length} Bilder${c.length ? ' (' + c.join(', ') + ')' : ''}` : ''; }
  if (fol === 'tab') return layTabVoll(b) ? 'Tabelle auf der Folie' + (tfStr(b.head).trim() ? `: ${plainText(b.head).trim()}` : '') : '';
  const satz = x => layZ(x).map(z => plainText(z.replace(PR_SUB_B, '')).trim()).reduce((a, z) => (!a ? z : a + (/[.!?:;,…“"]$/.test(a) ? ' ' : ', ') + z), '');
  return (fol === 'vgl' ? [[b.sa, b.text], [b.sb, b.text2]].map(([h, x]) => [plainText(tfStr(h)).trim(), satz(x)].filter(Boolean).join(': ')) : [satz(b.text), satz(b.text2)]).filter(Boolean).join(' / ');
}
/* ---------- PowerPoint: dieselben Layouts als bearbeitbare Textfelder, Bilder und Tabellen ---------- */
async function layPptx(sl, s, o) {
  const b = s.b, f = s.fol, { X, BOT, tw, F, INK, ACC, TINT, GREY } = o, H = plainText(tfStr(b.head)).trim(); if (H || o.chips.length) o.head(sl, '', H, o.chips); const Y = o.hatKopf ? o.Y0 : 0.6, h = BOT - Y, pic = (src, x, y, w, hh) => o.imgIn(sl, /^data:/.test(src) ? src : null, /^data:/.test(src) ? null : src, x, y, w, hh);
  const text = (t, k, x, y, w, hh, fs, va) => { const it = { text: tfStr(t) }; if (!it.text.trim()) return; sl.addText(o.stepRuns([it], fs), { x, y, w, h: hh, fontFace: F, fontSize: fs, color: INK, valign: va, margin: 0, lineSpacingMultiple: 1.12, ...o.al(b, k) }); };
  if (f === 'zwei' || f === 'vgl') {
    const g = 0.6, w = (tw - g) / 2, kp = f === 'vgl' ? 0.62 : 0, P = [b.text, b.text2].map(t => (tfStr(t).trim() ? o.stepPlain({ text: tfStr(t) }) : [])), L = o.groessen(b, [32, 30, 28, 26, 24, 22, 20, 18, 16, 14]), fs = L.find(z => P.every(p => !p.length || o.needH(p, w - 0.2, z) <= h - kp - 0.35)) || 14, hh = Math.max(...P.map(p => (p.length ? o.needH(p, w - 0.2, fs) : 0))) + kp + 0.3, y = b.va === 'o' ? Y + 0.05 : Y + Math.max(0.05, (h - hh) / 2);
    [['sa', 'text', b.sa, b.text], ['sb', 'text2', b.sb, b.text2]].forEach(([kk, kt, kopf, t], i) => { const x = X + i * (w + g); if (kp && tfStr(kopf).trim()) sl.addShape('roundRect', { x, y, w, h: 0.52, rectRadius: 0.06, fill: { color: TINT }, line: { color: TINT, width: 0 } }); if (kp && tfStr(kopf).trim()) sl.addText(htmlRuns(inlineHTML(kopf), {}, { fs: Math.min(24, fs) }), { x: x + 0.14, y, w: w - 0.28, h: 0.52, fontFace: F, fontSize: Math.min(24, fs), bold: true, color: ACC, valign: 'middle', margin: 0, ...o.al(b, kk) }); text(t, kt, x + (kp ? 0.14 : 0), y + kp + (kp ? 0.1 : 0), w - 0.1, BOT - y - kp - 0.15, fs, 'top'); }); return;
  }
  if (f === 'tb' || f === 'gb') {
    const x0 = b.fimg && b.fimg.src ? b.fimg : null, hatT = !!tfStr(b.text).trim(), g = 0.45, bw = !x0 ? 0 : !hatT ? tw : (tw - g) * (f === 'gb' ? 0.66 : 0.44), w = tw - (x0 ? bw + g : 0), li = x0 && (x0.pos || (f === 'gb' ? 'l' : 'r')) === 'l'; if (x0) await pic(x0.src, hatT && !li ? X + w + g : X, Y, bw, h);
    if (hatT) { const p = o.stepPlain({ text: b.text }), fs = o.fitFs(p, w - 0.1, h - 0.2, o.groessen(b, [32, 30, 28, 26, 24, 22, 20, 18, 16, 14])); text(b.text, 'text', li ? X + bw + g : X, Y, w, h, fs, o.hoehe(b)); } return;
  }
  if (f === 'bilder') {
    const L = layBl(b).slice(0, LAY_MAXB), n = L.length, c = n < 4 ? n : n === 4 ? 2 : 3, z = Math.ceil(n / c), g = 0.3, w = (tw - (c - 1) * g) / c, hh = (h - (z - 1) * g) / z;
    for (let i = 0; i < n; i++) { const x = X + (i % c) * (w + g), y = Y + Math.floor(i / c) * (hh + g), u = plainText(L[i].cap || '').trim(); await pic(L[i].src, x, y, w, hh - (u ? 0.42 : 0)); if (u) sl.addText(u, { x, y: y + hh - 0.38, w, h: 0.36, fontFace: F, fontSize: 14, color: GREY, align: 'center', valign: 'middle', margin: 0, fit: 'shrink' }); } return;
  }
  const T = layTab(b), kopf = T.cols.some(x => x.trim()), R = T.rows.length + (kopf ? 1 : 0), mx = Math.max(...T.rows.flat().map(x => plainText(x).length), 1), fs = o.groessen(b, [R <= 5 && mx < 60 ? 22 : R <= 8 && mx < 110 ? 18 : R <= 11 ? 15 : 12])[0], zelle = (x, i, opt) => { const r = htmlRuns(inlineHTML(prCk(x)).replace(/\n/g, '<br>'), {}, { fs }); return { text: r, options: { ...o.al(b, 'tab' + i), ...opt } }; };
  const rh = Math.min(0.9, (h - 0.3) / R);
  sl.addTable([...(kopf ? [T.cols.map((x, i) => zelle(x, i, { bold: true, color: ACC, fill: { color: TINT } }))] : []), ...T.rows.map(r => r.map((x, i) => zelle(x, i, {})))], { x: X, y: b.va === 'o' ? Y + 0.1 : Y + Math.max(0.1, (h - R * rh) / 2), w: tw, fontFace: F, fontSize: fs, color: INK, border: { type: 'solid', pt: 1, color: 'B7BCC6' }, valign: 'middle', margin: 0.08, rowH: rh, autoPage: false });
}
