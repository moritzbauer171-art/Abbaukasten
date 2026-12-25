/* ================= Didaktischer Blick =================
   Schaut wie eine Kollegin über das Blatt: Passen Verweise und Materialien zusammen, wie verteilen sich die
   Anforderungsbereiche, reicht die Zeit, folgt eine Sicherung? Nichts davon hält auf. Echte Fehler (Verweise ins Leere)
   stehen unter „Noch offen“, alles andere im eigenen Kasten und lässt sich mit × für dieses Blatt abhaken. */
const DC_LET = 'MQD';
// Aufgaben mit Nummer wie auf dem Blatt
function dcTasks(blocks) {
  let n = tnStart(blocks); const TN = {}, T = [];
  blocks.forEach(b => { if (b.type !== 'tasks') return; n = tnAt(b, n, TN);
    (b.items || []).forEach((it, i) => { let no = ''; if (!itFo(it) && !itRkN(it)) no = wxIdx(b, it) > 0 ? n + wxLet(b, it) : ++n + wxLet(b, it); const x = plainText(it.text || '').trim(); if (x) T.push({ b, it, i, no, x, lab: itFo(it) ? 'Der Auftrag auf der Folie' : itRkN(it) ? 'Die Raketenaufgabe' : 'Aufgabe ' + no, r: opsRange(detectOps(it.text)), ops: detectOps(it.text) }); }); });
  return T;
}
// Genannte Materialien im Text: „M1“, „M1 und 2“, „M1–M3“
function dcRefs(x) {
  const N = `(?:und|oder|bis|\\+|/|–|-)`, RE = new RegExp(`(?<![\\p{L}\\d])([${DC_LET}])\\s?(\\d{1,2})(?!\\d)((?:\\s?(?:${N}\\s?(?:[${DC_LET}]\\s?)?|,\\s?[${DC_LET}]\\s?)\\d{1,2}(?!\\d|\\s\\p{Lu}))*)`, 'gu'), S = new Set(); let m;
  while ((m = RE.exec(x))) { let L = m[1], a = +m[2]; S.add(L + a); const P = /(,|und|oder|bis|\+|\/|–|-)\s?([MQD])?\s?(\d{1,2})/g; let p; while ((p = P.exec(m[3] || ''))) { if (p[2]) L = p[2]; const z = +p[3]; if (/^(bis|–|-)$/.test(p[1]) && z > a && z - a < 15) for (let i = a + 1; i < z; i++) S.add(L + i); S.add(L + z); a = z; } }
  return S;
}
const DC_ALLE = /(^|[^\p{L}])(Materialien|Quellen|Texte|Texten|Auszüge|Auszügen|Beispiele|Beispielen|Beiträge|Beiträgen|Gedichte|Gedichten|Bilder|Bildern|Abbildungen|beide|beiden|beider|jeweils|jeweilige|jeweiligen|verschiedenen?|(?:Ihr|dein|euer|eur)(?:en|em|e|es|er)? (?:Text|Material|Quelle|Auszug|Gedicht))(?![\p{L}])/iu;
const dcTag = t => String(t || '').replace(/\s+/g, '');
// Welche Materialien der Aufgaben-Text meint: über die Nummer oder über Wörter aus Titel und Autor
function dcMeans(x, b, tag) {
  if (dcRefs(x).has(dcTag(tag)) || dcTag(x).includes(dcTag(tag)) && !/^[MQD]\d+$/.test(dcTag(tag))) return true;
  const t = plainText(matTitle(b) || '').match(/\p{Lu}[\p{L}-]{4,}/gu) || [], low = x.toLowerCase(); return t.some(w => low.includes(w.toLowerCase().replace(/(en|e|s|n)$/, '')));
}
// Verweise, die ins Leere gehen, und Materialien ohne Aufgabe (für alle, auch in „Basis“)
function dcOffen() {
  const sh = state.sheet, L = [], T = dcTasks(sh.blocks), tags = matTags(sh.blocks); if (!T.length) return L;
  const all = new Set(stABs().flatMap(a => Object.values(matTags(a.blocks)).map(dcTag))), let1 = new Set([...all].map(t => t[0])); let1.add('M');
  T.forEach(t => {
    const buch = /\b(Buch|Lehrbuch|Schulbuch|Heft|Arbeitsheft|S\.\s?\d|Seite\s\d)/.test(t.x), miss = buch ? [] : [...dcRefs(t.x)].filter(r => let1.has(r[0]) && !all.has(r));
    if (miss.length) L.push({ bid: t.b.id, k: 'w', t: `${t.lab} nennt ${miss.slice(0, 3).join(', ')}, das gibt es ${all.size ? 'hier nicht' : 'noch nicht'}.` });
    // Zeilenangaben, die über das Ende des Materials hinausgehen
    if (buch) return; const RE = /(?:([MQD])\s?(\d{1,2})[^.;\n\d]{0,14})?(?<!\p{L})[ZV]\.\s?(\d{1,3})(?:\s?[–-]\s?(\d{1,3}))?/gu, M = sh.blocks.filter(b => b.type === 'material' && tags[b.id]); let m;
    while ((m = RE.exec(t.x))) { const b = m[1] ? M.find(q => dcTag(tags[q.id]) === m[1] + m[2]) : M.length === 1 && dcRefs(t.x).size <= 1 && !sh.blocks.some(q => q.type === 'chat') ? M[0] : null, Z = b && ZL_MAP[b.id]; if (!Z || !Z.lineOf.length) continue; const top = Math.max(...Z.lineOf), hi = Math.max(+m[3], +(m[4] || 0));
      if (hi > top) { L.push({ bid: t.b.id, k: 'w', t: `${t.lab} verweist auf ${m[0].match(/[ZV]\.\s?[\d–\-\s]+/)[0].trim()}, ${tags[b.id]} hat aber nur ${top} ${b.form === 'gedicht' ? 'Verse' : 'Zeilen'}.` }); break; } }
  });
  // Material ohne Aufgabe: nur, wenn die Aufgaben ihre Materialien überhaupt benennen
  const X = sh.blocks.filter(b => tags[b.id] && ['material', 'image', 'chat'].includes(b.type) && (b.type !== 'material' || String(b.text || '').trim()));
  if (X.length > 1 && T.some(t => dcRefs(t.x).size) && !T.some(t => DC_ALLE.test(t.x))) X.forEach(b => {
    if (T.some(t => dcMeans(t.x, b, tags[b.id]))) return; const i = sh.blocks.indexOf(b), nx = sh.blocks.slice(i + 1).find(q => q.type === 'tasks'); if (nx && !T.some(t => t.b === nx && dcRefs(t.x).size)) return;
    L.push({ bid: b.id, k: 'n', t: `${tags[b.id]} kommt in keiner Aufgabe vor.` });
  });
  return L;
}
// Aufgaben, die ein Urteil verlangen (Gestalten und Entwerfen dürfen auch am Anfang stehen)
const DC_URT = new Set(['beurteilen', 'bewerten', 'Stellung nehmen', 'erörtern', 'diskutieren', 'abwägen', 'überprüfen']), dcUrt = t => t.ops.some(o => DC_URT.has(o.op));
const dcOff = () => { const o = state.sheet.meta.dcOk; return Array.isArray(o) ? o : []; };
function dcData() {
  const sh = state.sheet, m = sh.meta, T = dcTasks(sh.blocks), S = T.filter(t => t.no), H = [], gs = isGS(), sek2 = isSek2(), kl = m.mode === 'klausur', add = (key, bid, t, act) => H.push({ key, bid, t, act }), A = S.filter(t => t.r);
  let zeit = null; if (!kl) try { const R = vpRows(); if (R.total) zeit = { total: R.total, len: R.len }; } catch {}
  if (zeit && zeit.total > zeit.len) add('zeit', S[0] ? S[0].b.id : 'meta', `Verplant sind ${zeit.total} von ${zeit.len} Minuten, also ${zeit.total - zeit.len} zu viel.`);
  // Lesezeit: so viele Wörter je Minute beim gründlichen ersten Lesen
  const tags = matTags(sh.blocks), M = sh.blocks.filter(b => b.type === 'material' && b.form !== 'gedicht' && String(b.text || '').trim()), wpm = sek2 ? 180 : gs ? 80 : 140, seen = new Set(), wc = b => (plainText(b.text).match(/\S+/g) || []).length;
  sh.blocks.forEach(b => { if (b.type !== 'tasks') return; const min = itMin(b) || (b.items || []).reduce((n, it) => n + itMin(it), 0), Tb = T.filter(t => t.b === b); if (!Tb.length) return;
    const neu = M.filter(q => !seen.has(q.id) && (M.length === 1 || Tb.some(t => dcMeans(t.x, q, tags[q.id])))); neu.forEach(q => seen.add(q.id)); if (!min || !neu.length) return; const W = neu.reduce((n, q) => n + wc(q), 0), lese = Math.round(W / wpm);
    if (lese >= 3 && lese > min * .6) add('lesen:' + b.id, b.id, `${neu.map(q => tags[q.id]).join(' und ')}: ${W} Wörter, allein das Lesen dauert etwa ${lese} Minuten. Eingeplant sind für ${Tb.length > 1 ? 'die Aufgaben' : Tb[0].lab} ${min}.`); });
  if (!kl && sh.blocks.some((b, i) => sichNeed(sh.blocks, i))) add('sich', '', 'Nach der Arbeitsphase fehlt noch eine Sicherung.', ['sich-fill', 'ergänzen']);
  if (!gs) {
    const lo = t => t.r[0], hi = t => t.r[1];
    if (A.length > 2 && A.every(t => lo(t) <= 1 && hi(t) <= 2)) add('afb1', A[A.length - 1].b.id, `Die Aufgaben bleiben ${A.every(t => hi(t) <= 1) ? '' : 'weitgehend '}im AFB I. Eine Aufgabe zum Erläutern oder Deuten könnte darauf aufbauen.`);
    else if (sek2 && !kl && A.length > 2 && A.every(t => hi(t) <= 2)) add('afb3', A[A.length - 1].b.id, 'Bisher kein AFB III. Soll am Ende ein Urteil oder eine Gestaltung stehen?');
    if (A.length > 1 && S[0] === A[0] && dcUrt(A[0]) && itPh(A[0].it) !== 'ein' && itPh(A[0].b) !== 'ein') add('afbein', A[0].b.id, `${A[0].lab} verlangt gleich ein Urteil. Ein Schritt davor, etwa zusammenfassen, sichert das Verständnis.`);
    A.slice(1).some((t, i) => { const p = A[i]; if (!dcUrt(p) || lo(t) > 1 || hi(t) > 2 || wahlB(t.b) || t.b.par || p.b.par) return false; add('afbab', t.b.id, `Nach dem Urteil in ${p.lab} geht es mit AFB I weiter. Passt die Reihenfolge?`); return true; });
    const oh = S.filter(t => !t.ops.length); if (oh.length && A.length) add('op', oh[0].b.id, `Kein Operator erkannt: ${oh.length === 1 ? oh[0].lab : 'Aufgaben ' + oh.map(t => t.no).join(', ')}.`);
    const viel = S.find(t => t.ops.length > 2); if (viel) add('viel:' + viel.b.id, viel.b.id, `${viel.lab} verlangt ${viel.ops.length} Schritte auf einmal (${viel.ops.map(o => o.op).join(', ')}). Zwei Aufgaben wären übersichtlicher.`);
  }
  const Z = S.filter(t => SOZ[t.it.soz]); if (!kl && Z.length > 2 && Z.every(t => t.it.soz === 'ea')) add('ea', Z[Z.length - 1].b.id, 'Alles in Einzelarbeit. Soll es vor der Sicherung einen Austausch zu zweit geben?');
  if (fachLang() === 'de') M.forEach(b => { if ((b.glossary || []).length) return; const r = readStats(b); if (r && r.lix >= (sek2 ? 62 : 52)) add('lix:' + b.id, b.id, `${tags[b.id] || 'Das Material'} ist sehr anspruchsvoll (LIX ${r.lix}) und hat noch keine Worterklärungen.`); });
  if (!gs && !kl && A.length > 2 && !S.some(t => tipsOf(t.it).length)) { const t = A.find(q => q.r[0] >= 2 && q.r[1] >= 3); if (t) add('tipps', t.b.id, `Zu ${t.lab} (${t.ops[0].op}) gibt es noch keine Tipps.`); }
  const off = dcOff(); return { S, zeit, H: H.filter(h => !off.includes(h.key)), off: H.filter(h => off.includes(h.key)).length };
}
function dcHTML() {
  if (isBasis() || !state.sheet.blocks.length) return ''; let d; try { d = dcData(); } catch (err) { console.error(err); return ''; } const { S, zeit, H, off } = d, gs = isGS(); if (!H.length && !off && (S.length < 2 || gs) && !zeit) return '';
  const afb = !gs && S.length ? `<div class="dc-r"><span>Anforderung</span><div class="dc-afb">${S.map(t => `<button type="button" data-act="ol-go" data-ob="${t.b.id}" class="a${t.r ? t.r[1] : 0}" title="${esc(t.lab + ': ' + (t.ops.map(o => o.op).join(', ') || 'kein Operator erkannt'))}"><small>${t.no}</small><b>${t.r ? afbLabel(t.r) : '?'}</b></button>`).join('')}</div></div>` : '';
  const p = zeit ? Math.min(100, zeit.total / zeit.len * 100) : 0, tm = zeit ? `<div class="dc-r"><span>Zeit</span><div class="dc-t${zeit.total > zeit.len ? ' zu' : ''}"><i style="width:${p.toFixed(0)}%"></i></div><em>${zeit.total} von ${zeit.len} Min.</em></div>` : '';
  return `<div class="pfx dcx"><h4>Didaktischer Blick${H.length ? ` <em>${H.length}</em>` : ''}</h4>${afb}${tm}${H.length ? `<ul>${H.map(h => `<li class="n"><button type="button" data-act="ol-go" data-ob="${h.bid}"${h.bid ? '' : ' disabled'}><i></i><span>${esc(h.t)}</span></button>${h.act ? `<button type="button" class="dc-a" data-act="${h.act[0]}">${h.act[1]}</button>` : ''}<button type="button" class="dc-x" data-act="dc-ok" data-key="${esc(h.key)}" title="Passt so: auf diesem Blatt nicht mehr zeigen" aria-label="Hinweis ausblenden">×</button></li>`).join('')}</ul>` : ''}${off ? `<button type="button" class="link dc-all" data-act="dc-reset">${off === 1 ? 'Ein Hinweis' : off + ' Hinweise'} ausgeblendet · wieder zeigen</button>` : ''}</div>`;
}
// Offene Punkte und Hinweise kurz nach dem Tippen oder Setzen auffrischen, ohne die Karten anzufassen
// Punkt an Karten, bei denen noch etwas Wichtiges fehlt
function warnSync() { const W = new Set((isBasis() ? [] : pruefList()).filter(x => x.k === 'w').map(x => x.bid)); document.querySelectorAll('#editor .card[data-bid]').forEach(c => c.classList.toggle('warn', W.has(c.dataset.bid))); }
function dcSync() {
  clearTimeout(dcSync.t); dcSync.t = setTimeout(() => {
    const pf = document.querySelector('#editor .pfx:not(.dcx)'), swap = (o, h) => { const n = h && el(h); if (o && n) { if (o.outerHTML !== n.outerHTML) o.replaceWith(n); else return o; } else if (o) o.remove(); return n; };
    if (pf && state.area === 'blatt' && !pf.contains(document.activeElement)) { const n = swap(pf, pruefHTML()), dc = document.querySelector('#editor .dcx'); if (!dc || !dc.contains(document.activeElement)) { const d = swap(dc, dcHTML()); if (!dc && d && n) n.after(d); } }
    warnSync();
  }, 600);
}

