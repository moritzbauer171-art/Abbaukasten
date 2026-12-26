
/* ================= Ein Schreibort: auf dem Blatt =================
   Am Rechner stehen die Texte nur noch einmal da, nämlich auf dem Blatt. Links bleiben die Einstellungen; statt des Textfelds
   zeigt dort eine Zeile den Anfang des Textes, ein Klick darauf öffnet ihn auf dem Blatt. Das Feld selbst bleibt im Dokument
   (.tl, ausgeblendet) und schreibt mit. Es erscheint wieder, wenn der Text gerade nicht auf dem Blatt steht (z. B. nur auf der Folie),
   auf schmalen Bildschirmen, in der Präsentation und auf Wunsch immer (Einstellungen → App). */
const TL = { S: new Set(), ids: new Set(), mq: window.matchMedia('(min-width: 900px)') };
const TL_FELD = { material: ['text'], text: ['text'], info: ['text'], quote: ['text'], heading: ['text'], tasks: ['items.0.text'], table: ['cols.0', 'rows.0.0'] };
const tlLinks = () => { try { return localStorage.getItem('abw.textlinks') === '1'; } catch { return false; } };
function tlLinksSet(on) { try { if (on) localStorage.setItem('abw.textlinks', '1'); else localStorage.removeItem('abw.textlinks'); } catch {} renderEditor(); toast(on ? 'Textfelder stehen jetzt auch links.' : 'Geschrieben wird jetzt auf dem Blatt.'); }
const tlOn = () => state.out === 'blatt' && !MAPPE_LOCK && !DG_VIEW && TL.mq.matches && !handy() && !tlLinks();
const TL_STIFT = '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13l.7-3L10.8 2.9a1.4 1.4 0 0 1 2 2L5.8 12z"/></svg>';
function tlInhalt(b, k) {
  if (b.type === 'table') return `${TL_STIFT}<span>Zellen auf dem Blatt ausfüllen</span>`;
  const t = plainText(tfStr(ibGet(b, k) ?? '')).replace(/^#{1,3}\s/gm, '').replace(/\s+/g, ' ').trim(), n = b.type === 'material' ? (t.match(/\S+/g) || []).length : 0;
  return `${TL_STIFT}<span class="${t ? '' : 'leer'}">${t ? esc(t.length > 160 ? t.slice(0, 160).replace(/\s+\S*$/, '') + ' …' : t) : b.type === 'material' ? 'Auf dem Blatt schreiben oder einfügen' : 'Auf dem Blatt schreiben'}</span>${n ? `<small>${n === 1 ? '1 Wort' : n + ' Wörter'}</small>` : ''}`;
}
const tlFeld = (b, k, html) => `<div class="tl" data-tl="${k}">${html}</div><button type="button" class="tl-go" data-act="tl-go" data-tk="${k}" title="Auf dem Blatt bearbeiten">${tlInhalt(b, k)}</button>`;
// neu: Die Vorschau wurde gerade gesetzt; dann steht fest, welche Texte auf dem Blatt stehen
function tlSync(neu) {
  const on = tlOn(); document.body.classList.toggle('auf-blatt', on); if (!on) return;
  if (neu) { TL.S = new Set([...document.querySelectorAll('#pages [data-ib]')].map(n => (n.closest('[data-bid]') || { dataset: {} }).dataset.bid + '|' + n.dataset.ib)); TL.ids = new Set(state.sheet.blocks.map(b => b.id)); }
  document.querySelectorAll('#editor .tl').forEach(n => { const c = n.closest('[data-bid]'), bid = c && c.dataset.bid; n.classList.toggle('da', TL.ids.has(bid) && !n.dataset.tl.split(' ').some(k => TL.S.has(bid + '|' + k))); });
}
// Beim Schreiben auf dem Blatt läuft die Zeile links mit
function tlZeile(bid, k) { const g = document.querySelector(`#editor .card[data-bid="${bid}"] .tl-go[data-tk="${k}"]`), b = g && target(bid); if (b) g.innerHTML = tlInhalt(b, k); }
// Text k des Bausteins auf dem Blatt öffnen. ende: Cursor ans Ende (Neues), sonst bei langen Texten an den Anfang
function tlGo(bid, ks, ende) {
  const b = target(bid); if (!b) return false; state.sel = bid; if (IB.el) ibClose(true); if (state.dz) dzClose(); clearTimeout(renderTimer); if (IB.flush) ibFlush(); else renderPreview(); markSel();
  const k = [].concat(ks).flatMap(x => x.split(' ')).find(x => ibFind(bid, x)), auf = !!k && ibOK() && ibOpen(bid, k);
  if (!auf) { const n = document.querySelector(`#editor .card[data-bid="${bid}"] .tl[data-tl="${[].concat(ks)[0]}"]`), f = n && n.querySelector('.rtx, input'); if (n) n.classList.add('da'); if (f) f.focus(); return false; }
  const sc = $('#preview-scroll'), v = sc.getBoundingClientRect(), leer = !IB.el.textContent.trim(); if (leer && IB.mat) { IB.el.style.minHeight = '7em'; if (IB.grow) IB.grow.fit(); }
  const r = IB.n.getBoundingClientRect(); if (!ende && IB.mat && !leer) { const t = ibTexts(IB.el)[0]; if (t) getSelection().collapse(t[0], 0); sc.scrollTop += r.top - v.top - 90; }
  else if (!IB.mat || leer) { if (r.bottom > v.bottom - 140 || r.top < v.top + 50) sc.scrollTop += r.top - v.top - Math.min(v.height * .4, 320); }
  return true;
}
// Ein neuer Baustein wird gleich auf dem Blatt beschrieben. false: links weitermachen wie bisher
function tlNeu(nb) { const L = TL_FELD[nb.type]; return !!L && !nb.post && tlOn() && tlGo(nb.id, L, true); }
TL.mq.addEventListener('change', () => tlSync());
