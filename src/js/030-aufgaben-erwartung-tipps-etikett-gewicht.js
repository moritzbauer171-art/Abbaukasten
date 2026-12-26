/* ================= Aufgaben: Erwartung, Tipps, Etikett, Gewichtung ================= */
/* Offen ist immer nur die Aufgabe, an der gerade gearbeitet wird; die anderen stehen als eine Zeile da. Ein Klick darauf öffnet sie.
   state.taskAct merkt sich je Baustein die offene Aufgabe. Die Felder der geschlossenen bleiben im Dokument und sind nur ausgeblendet. */
function tkOffen(b) {
  const n = b.items.length; if (n < 2 || state.allOpen) return -1; const v = (state.taskAct = state.taskAct || {})[b.id]; if (v >= 0 && v < n) return v;
  const leer = b.items.findIndex(it => !String(it.text || '').trim()); return (state.taskAct[b.id] = leer < 0 ? 0 : leer);
}
const tkZu = (b, i) => { const a = tkOffen(b); return a >= 0 && a !== i; };
function tkZeile(b, i, no) {
  const it = b.items[i], t = plainText(it.text || '').replace(/\s+/g, ' ').trim(), n = tipsOf(it).length;
  const Z = [itMin(it) ? `<small>${itMin(it)}′</small>` : '', ehLines(it).length ? '<i class="tk-eh" title="Erwartung ist eingetragen">✓</i>' : '', n ? `<small title="${n} Tipps">${n} T</small>` : '', it.soz && SOZ[it.soz] ? `<span title="${SOZ[it.soz].label}">${sozSVG(it.soz, 'currentColor', 'var(--panel)')}</span>` : '', ...arbOf(it).map(k => (ARB[k] ? `<span title="${ARB[k].label}">${arbSVG(k, 'currentColor')}</span>` : ''))].join('');
  return `<button type="button" class="tk-z" data-act="tk-auf" data-i="${i}" title="Aufgabe öffnen"><b>${it.rk ? RK_SVG : itFo(it) ? '▭' : no}</b><span class="tk-zt${t ? '' : ' leer'}">${t ? esc(t) : 'noch leer'}</span><span class="tk-zi">${Z}</span></button>`;
}
// Aufgabe i öffnen, ohne den Editor neu zu bauen; fokus: gleich ins Textfeld
function tkAuf(bid, i, fokus) {
  const b = target(bid); if (!b || b.type !== 'tasks' || !b.items[i]) return; (state.taskAct = state.taskAct || {})[bid] = i; if (b.items.length < 2 || state.allOpen) return;
  const L = document.querySelectorAll(`#editor .card[data-bid="${bid}"] .task-ed`); if (L.length !== b.items.length) return; const nos = itNos(b, numbering(state.sheet)[bid].from);
  L.forEach((n, j) => { n.classList.toggle('zu', j !== i); const z = n.querySelector('.tk-z'); if (z) z.outerHTML = tkZeile(b, j, nos[j]); }); if (fokus) { const f = L[i].querySelector('.rtx'); if (f && f.offsetParent) { f.focus({ preventScroll: true }); rtCaretEnd(f); } L[i].scrollIntoView({ block: 'nearest' }); }
  if (HB.bid) { hbNach(); $('#editor').scrollTop = 0; }
}
/* An der Aufgabe selbst stehen nur Text, Sozialform, Arbeitsform und Rakete. Alles andere liegt hinter einem Knopf;
   ob er offen ist, merkt sich die App für alle Aufgaben. Ist etwas darin schon geöffnet (Lehrerfassung, Menü ⋯), geht er von selbst auf. */
const LS_TKM = 'abw.tkmehr', TK_W = ['eh', 'tips', 'af', 'tag', 'rlp', 'lv'];
const tkMehrAn = (b, i) => moreAll() || String(lsGet(LS_TKM)) === '1' || TK_W.some(w => state.taskOpen.has(taskKey(b.id, i, w)));
function tkMehrHTML(b, i, it) {
  const an = tkMehrAn(b, i), n = tipsOf(it).length, af = feldZahl(it.text) + (kreuzZahl(it.text) ? 1 : 0), Z = [ehLines(it).length ? 'Erwartung ✓' : '', n ? (n === 1 ? '1 Tipp' : n + ' Tipps') : '', af ? (af === 1 ? 'Antwortfeld' : af + ' Antwortfelder') : '', itMoreSum(it), String(it.pts || '').trim()].filter(Boolean).join(' · ');
  const kn = moreAll() ? '' : `<button type="button" class="tk-mehrb${an ? ' on' : ''}" data-act="tk-mehr" data-i="${i}" aria-expanded="${an}"><b>${an ? 'Weniger' : 'Mehr'}</b>${an ? '' : `<small>${esc(Z) || (ehZeigen(b) ? 'Erwartung, Tipps, Phase …' : 'Tipps, Antwortfeld, Operator …')}</small>`}<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>`;
  return kn + (an ? `<div class="tk-mehr">${taskExtras(b, i, it)}<div class="tk-weg">${b.items.length > 1 ? `<button class="link" type="button" data-act="task-up" data-i="${i}" title="Aufgabe nach oben"${i === 0 ? ' disabled' : ''}>Nach oben</button>` : ''}<button class="link rot" type="button" data-act="task-del" data-i="${i}" title="Aufgabe entfernen">Aufgabe entfernen</button></div></div>` : '');
}
function tkMehrUm(b, i) { const an = tkMehrAn(b, i); if (an) TK_W.forEach(w => b.items.forEach((_, j) => state.taskOpen.delete(taskKey(b.id, j, w)))); lsSet(LS_TKM, an ? '0' : '1'); renderEditor(); }
const taskKey = (bid, i, w) => `${bid}:${i}:${w}`;
// Basis: Der Knopf „Erwartung“ steht erst an den Aufgaben, wenn auf dem Blatt eine eingetragen ist oder man sie über ⋯ geöffnet hat
const ehZeigen = b => !isBasis() || moreAll() || state.fassung === 'lehrer' || state.sheet.blocks.some(x => x.type === 'tasks' && (x.items || []).some(it => ehLines(it).length)) || (b.items || []).some((_, i) => state.taskOpen.has(taskKey(b.id, i, 'eh')));
function taskExtras(b, i, it) {
  const isK = state.sheet.meta.mode === 'klausur';
  const open = w => state.taskOpen.has(taskKey(b.id, i, w));
  const nT = tipsOf(it).length, hasEh = ehLines(it).length > 0, hasTag = !!String(it.tag || '').trim();
  const mo = !isBasis() || moreAll() || state.sheet.meta.groupsOn || state.sheet.meta.levelsOn || !!itMoreSum(it);
  const pill = (w, label, filled) => `<button type="button" class="tx${open(w) ? ' on' : ''}${filled ? ' filled' : ''}${w === 'tag' || w === 'rlp' ? ' x-pro' + (filled || open(w) ? ' used' : '') : ''}" data-act="tx" data-i="${i}" data-w="${w}" aria-expanded="${open(w)}">${label}</button>`;
  let h = `<div class="tx-row">${ehZeigen(b) ? pill('eh', 'Erwartung', hasEh) : ''}${pill('tips', nT ? `Tipps ${nT}` : 'Tipps', nT)}${(() => { const n = feldZahl(it.text) + (kreuzZahl(it.text) ? 1 : 0); return pill('af', n > 1 ? `Antwortfelder ${n}` : 'Antwortfeld', n); })()}${mo ? (pill('tag', hasTag ? 'Etikett: ' + esc(it.tag) : 'Etikett', hasTag)) + (pill('rlp', rlpOf(it).length ? 'Standards · ' + esc(rlpOf(it).map(id => rlpInfo(id).own ? 'eigen' : rlpInfo(id).code).slice(0, 3).join(', ')) + (rlpOf(it).length > 3 ? ' …' : '') : 'Standards', rlpOf(it).length)) + (state.sheet.meta.levelsOn ? pill('lv', 'Niveaus' + (Array.isArray(it.lv) ? ' · ' + it.lv.map(x => LV[x].sym).join(' ') : ''), Array.isArray(it.lv) || String(it.lvb || '').trim() || String(it.lve || '').trim()) : '') : ''}${isK ? `<label class="tx-pts"><span>Gewichtung</span><input type="text" data-k="items.${i}.pts" value="${esc(it.pts || '')}" placeholder="z. B. 30 %"></label>` : ''}${mo ? `<button type="button" class="ck-chip tx-fo x-pro${it.fo ? ' used' : ''}" data-act="it-fo" data-i="${i}" aria-pressed="${!!it.fo}" title="${it.fo ? 'Steht nur in Präsentation und PowerPoint, nicht auf dem Arbeitsblatt. Anklicken, um sie wieder aufs Blatt zu nehmen.' : 'Nur auf der Folie zeigen, nicht auf dem Arbeitsblatt (etwa für mündliche Aufträge oder die Besprechung). Die Aufgaben auf dem Blatt werden ohne sie nummeriert.'}"><span class="cbx" aria-hidden="true"></span>Nur auf der Folie</button>${it.fo ? '' : `<button type="button" class="ck-chip tx-dg x-pro${it.noDg ? ' used' : ''}" data-act="it-dg" data-i="${i}" aria-pressed="${!it.noDg}" title="${it.noDg ? 'In der digitalen Fassung gibt es zu dieser Aufgabe kein Antwortfeld. Anklicken, um es wieder anzubieten.' : 'In der digitalen Fassung (Tablet, QR-Code) gibt es zu dieser Aufgabe ein Antwortfeld. Abwählen bei Aufgaben, zu denen nichts geschrieben wird, etwa Lesen, mündlich oder im Heft.'}"><span class="cbx" aria-hidden="true"></span>Digital bearbeitbar</button>`}` : ''}${mo ? grpCtl(i, it) + phCtl(i, it) : ''}</div>`;
  if (open('af')) h += afBox(b, i, it);
  if (open('eh')) h += `<div class="f tx-f"><span>Erwartung (erscheint nur in der Lehrerfassung)</span>${rtField(`items.${i}.eh`, it.eh || '', { mode: 'inline', rows: 3, ph: 'Ein Punkt pro Zeile', aria: 'Erwartung' })}</div>`;
  if (open('tips')) h += ophBox(b, i, it, nT);
  if (open('tips')) { const t = Array.isArray(it.tips) ? it.tips : []; h += `<div class="f tx-f"><span>Gestufte Hilfen (werden zu Tippkarten)</span>${[0, 1, 2].map(j => rtField(`items.${i}.tips.${j}`, t[j] || '', { mode: 'line', ph: `Tipp ${j + 1}${j === 0 ? ': kleiner Anstoß' : j === 1 ? ': konkreter' : ': fast die Lösung'}`, aria: `Tipp ${j + 1}` })).join('')}</div>`; }
  if (open('lv') && state.sheet.meta.levelsOn) h += `<div class="f tx-f"><span>Erscheint in</span><div class="ck-chips">${Object.entries(LV).map(([k, x]) => `<button type="button" class="ck-chip" data-act="it-lv" data-i="${i}" data-v="${k}" aria-pressed="${!Array.isArray(it.lv) || it.lv.includes(k)}"><span class="cbx" aria-hidden="true"></span>${x.sym} ${x.name}</button>`).join('')}</div></div>
    <div class="f tx-f"><span>★ Basis-Fassung (leer = wie oben)</span>${rtField(`items.${i}.lvb`, it.lvb || '', { rows: 2, ph: 'z. B. kleinschrittiger, mit Hilfen', aria: 'Basis-Fassung' })}${ophFor(it) ? `<div class="lv-sugg"><button class="link" type="button" data-act="oph-basis" data-i="${i}">Schritte zu „${esc(ophFor(it).op)}“ einsetzen</button></div>` : ''}</div>
    <div class="f tx-f"><span>★★★ Experten-Fassung (leer = wie oben)</span>${rtField(`items.${i}.lve`, it.lve || '', { rows: 2, ph: 'z. B. offener, mit Zusatzaspekt', aria: 'Experten-Fassung' })}</div>`;
  if (open('rlp')) h += rlpPanel(b, i, it);
  if (open('tag')) h += `<label class="f tx-f"><span>Etikett</span><input type="text" data-k="items.${i}.tag" value="${esc(it.tag || '')}" placeholder="z. B. Zusatz, Wahlaufgabe"></label>`;
  return h;
}

