
/* ================= Bausteine mit der Maus ziehen =================
   Wie auf dem Handy: Der gegriffene Baustein hebt ab und hängt am Zeiger, die anderen gleiten zur Seite und lassen
   eine Lücke genau dort, wo er landet. Eigene Zeigersteuerung statt HTML5-Drag-and-drop, weil der Browser dabei das
   Mausrad sperrt. Touch und Stift behalten das bisherige Verhalten.

   Zonen (BD.zones): die Kartenliste links, die Gliederung darüber und jede Seite der Vorschau. Jede Zone merkt sich
   beim Abheben, wo ihre Einträge liegen (a = Anfang, b = Größe, in Koordinaten des Scroll-Inhalts). Danach wird nur noch
   gerechnet und per translate verschoben, nie neu gemessen oder umbrochen. Der echte Seitenumbruch kommt beim Ablegen:
   Alles, was seinen Platz wechselt, gleitet von der alten an die neue Stelle (flipSnap/flipPlay). */
const BD_T = 300, BD_EASE = 'cubic-bezier(.25,1,.5,1)', bdEase = t => 1 - Math.pow(1 - t, 4);
const BD_MAX = 168; // höher wird ein gezogener Baustein auf dem Blatt nicht, sonst verdeckt er alles
const BD = { id: null, on: false, busy: false };
const bdCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const bdDur = () => (bdCalm() ? 0 : BD_T);
const bdClamp = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v));

function bdSource(e) {
  const t = e.target; if (!t.closest || BD.busy) return null;
  const c = t.closest('#editor .card-h[draggable="true"]'); if (c) { const k = c.closest('.card'); return t.closest('input,textarea,select,.rtx') ? null : { id: k.dataset.bid, kind: 'cards', el: k }; }
  const o = t.closest('#editor .ol-c[draggable="true"]'); if (o) return { id: o.dataset.ob, kind: 'chips', el: o };
  if (t.closest('#pv-tools .pvt-l')) return PVT.bid ? { id: PVT.bid, kind: 'page', el: PVT.el } : null;
  // Auf dem Blatt: überall am Baustein, auch mitten im Text. Nur im Schreibfeld und beim Glossieren wird stattdessen markiert
  if (!bdPageOK() || t.closest('.ib-ed,button,a,input,.ch-lnn') || (GM.on && t.closest('.mat-body'))) return null;
  const n = pvBlockEl(t); return n ? { id: n.dataset.bid, kind: 'page', el: n } : null;
}
const bdPageOK = () => state.out === 'blatt' && !MAPPE_LOCK && !DG_VIEW && !state.gapEdit;

/* ---------- Zonen ---------- */
function bdZone(kind, box, els, x, more) {
  const isB = new Set(state.sheet.blocks.map(b => b.id)), sx = box.scrollLeft, sy = box.scrollTop;
  const z = { kind, box, x, sc: 1, k: null, L: [], s: -1, ...more };
  els.forEach(n => {
    const r = n.getBoundingClientRect(); if (!r.width && !r.height) return;
    const it = { el: n, a: x ? r.left + sx : r.top + sy, b: x ? r.width : r.height, c: x ? r.top + sy : r.left + sx, d: x ? r.height : r.width };
    let id = kind === 'chips' ? n.dataset.ob : kind === 'cards' && !n.classList.contains('card') ? null : n.dataset.bid;
    if (id && isB.has(id)) {
      it.first = it.last = id; it.cont = n.dataset.cont === '1'; it.more = n.dataset.more === '1';
      // Arbeitsteilig nebeneinander: die Spalten bleiben beim Ziehen eines anderen Bausteins zusammen
      if (n.classList.contains('blk-parside')) { const C = [...n.querySelectorAll(':scope > .ps-col')]; it.last = C[C.length - 1].dataset.bid; const own = C.find(q => q.dataset.bid === BD.id); if (own) { it.inner = own; z.src = own; } }
      else if (id === BD.id) { z.s = z.L.length; z.src = n; }
    }
    z.L.push(it);
  });
  const L = z.L, B = L.map((it, i) => (it.first ? i : -1)).filter(i => i >= 0); if (!B.length) return null;
  // Abstand zwischen zwei Einträgen und Platz, den der gezogene Baustein samt Abstand einnimmt
  const g = B.slice(1).map((i, j) => (B[j] === i - 1 ? L[i].a - L[i - 1].a - L[i - 1].b : null)).filter(v => v != null); z.space = g.length ? Math.max(0, Math.min(...g)) : 10;
  z.pitch = z.s < 0 ? 0 : L[z.s + 1] ? L[z.s + 1].a - L[z.s].a : L[z.s].b + z.space;
  // Mögliche Stellen: vor dem ersten bis hinter den letzten Baustein, aber nicht mitten in einem, der auf der nächsten Seite weitergeht
  z.ok = []; for (let k = B[0]; k <= B[B.length - 1] + 1; k++) {
    if (z.s >= 0 && k === z.s + 1) continue; const p = bdNb(z, k, -1), n = bdNb(z, k, 1);
    if (z.s >= 0 && k === z.s ? false : (p && p.more) || (n && n.cont)) continue; z.ok.push(k);
  }
  return z;
}
// Nachbar der Stelle k ohne den gezogenen Baustein: dir -1 davor, 1 dahinter
function bdNb(z, k, dir) { let i = dir < 0 ? k - 1 : k; while (i === z.s) i += dir; return z.L[i] || null; }
function bdZones() {
  const Z = [], ed = $('#editor'), pv = $('#preview-scroll');
  if (ed && ed.offsetWidth) {
    const c = ed.querySelector(`.card[data-bid="${BD.id}"]`) || [...ed.querySelectorAll('.card[data-bid]')].find(q => q.querySelector('.card-h[draggable="true"]'));
    if (c) Z.push(bdZone('cards', ed, [...c.parentElement.children].filter(n => !n.classList.contains('ins-row')), false, { host: c.parentElement }));
    const o = ed.querySelector('.olz'); if (o && o.offsetWidth) Z.push(bdZone('chips', o, [...o.children], true, {}));
  }
  if (pv && pv.offsetWidth && bdPageOK()) document.querySelectorAll('#pages .pg-body').forEach(body => {
    const page = body.closest('.page'), r = page.getBoundingClientRect(); if (!r.width) return; const sc = r.width / page.offsetWidth;
    const z = bdZone('page', pv, [...body.children], false, { body, host: page }); if (!z) return; z.sc = sc;
    z.r = { x0: r.left + pv.scrollLeft, x1: r.right + pv.scrollLeft, y0: r.top + pv.scrollTop, y1: r.bottom + pv.scrollTop }; Z.push(z);
    // Was die Lücke unten hinausschiebt, verschwindet am Seitenfuß statt darüberzulaufen
    const f = page.querySelector('.pg-foot'), fr = f ? f.getBoundingClientRect().top : r.bottom; body.style.clipPath = `inset(-60mm -60mm ${-Math.max(0, (fr - body.getBoundingClientRect().bottom) / sc)}px -60mm)`;
  });
  return Z.filter(Boolean);
}
const bdSize = z => { const f = BD.faces[z.kind]; return z.x ? (f ? f.w : 60) : f ? f.hc : 30; };
// Verschiebung von Eintrag i, wenn die Lücke vor Stelle k offen ist (k = null: der Baustein ist weg, keine Lücke)
const bdOff = (z, i, k) => (z.s >= 0 && i > z.s ? -z.pitch : 0) + (k != null && i >= k && i !== z.s ? bdSize(z) + z.space : 0);
// Anfang der Lücke in Inhaltskoordinaten
function bdGapAt(z, k) { const it = z.L[k]; if (k === z.s) return it.a; if (it) return it.a - (z.s >= 0 && k > z.s ? z.pitch : 0); const l = z.L[z.L.length - 1 === z.s ? z.s - 1 : z.L.length - 1]; return l ? l.a + l.b + bdOff(z, z.L.indexOf(l), null) + z.space : z.L[z.s].a; }
// p: vordere Kante des gezogenen Bausteins. Ein Nachbar weicht, sobald er zur Hälfte verdeckt ist; der Abstand
// zwischen zwei Bausteinen dient als Spielraum, damit an der Grenze nichts hin- und herspringt
function bdK(z, p) {
  if (!z.ok.length) return null;
  let k = z.L.length; for (let i = 0; i < z.L.length; i++) { if (i === z.s) continue; const it = z.L[i]; if (p < it.a + it.b / 2 + bdOff(z, i, null) + (z.k != null && i >= z.k ? z.space : 0)) { k = i; break; } }
  if (z.s >= 0 && (k === z.s + 1 || k === z.s)) k = z.s;
  if (z.ok.includes(k)) return k;
  return z.ok.reduce((a, b) => (Math.abs(bdGapAt(z, b) - p) < Math.abs(bdGapAt(z, a) - p) ? b : a));
}
// Zone unter dem Zeiger; außerhalb aller Zonen bleibt die letzte
function bdWhere() {
  const { x, y } = BD, inR = (r, m = 0) => r.width && x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m, by = k => BD.zones.filter(z => z.kind === k);
  const [ch] = by('chips'); if (ch && inR(ch.box.getBoundingClientRect(), 5)) return ch;
  const [ca] = by('cards'); if (ca && inR(ca.box.getBoundingClientRect())) return ca;
  const P = by('page'); if (P.length && inR(P[0].box.getBoundingClientRect())) {
    const X = x + P[0].box.scrollLeft, Y = y + P[0].box.scrollTop, d = z => Math.hypot(Math.max(z.r.x0 - X, 0, X - z.r.x1), Math.max(z.r.y0 - Y, 0, Y - z.r.y1));
    return P.reduce((a, b) => (d(b) < d(a) ? b : a));
  }
  return BD.z;
}
// Stelle in der Reihenfolge der Bausteine: { ref, before } oder null, wenn sich nichts ändert
function bdRef() {
  const z = BD.z; if (!z || z.k == null || z.k === z.s) return null;
  const n = bdNb(z, z.k, 1), p = bdNb(z, z.k, -1); let h = n && n.first ? { ref: n.first, before: true } : p && p.last ? { ref: p.last, before: false } : null;
  if (!h) { const A = z.L.filter((it, i) => it.first && i !== z.s), a = A.find(it => z.L.indexOf(it) >= z.k), b = A.filter(it => z.L.indexOf(it) < z.k).pop(); h = a ? { ref: a.first, before: true } : b ? { ref: b.last, before: false } : null; }
  if (!h || h.ref === BD.id) return null;
  const ids = state.sheet.blocks.map(b => b.id), to = ids.filter(i => i !== BD.id); to.splice(to.indexOf(h.ref) + (h.before ? 0 : 1), 0, BD.id);
  return to.join() === ids.join() ? null : h;
}
// Alle Einträge an ihre Stelle schieben; die Bewegung selbst macht die CSS-Transition und lässt sich jederzeit umlenken
function bdApply() {
  const act = BD.z, live = act && act.k != null;
  BD.zones.forEach(z => {
    const same = live && z.kind === act.kind, k = z === act ? act.k : null;
    z.L.forEach((it, i) => { const o = same && i !== z.s ? bdOff(z, i, k) / z.sc : 0, v = Math.abs(o) < .05 ? '' : z.x ? `${o.toFixed(2)}px 0` : `0 ${o.toFixed(2)}px`; if (it.v !== v) { it.v = v; it.el.style.translate = v || '0 0'; } });
    if (z.src) { z.src.classList.toggle('bd-gone', !!same && z.s >= 0); z.src.classList.toggle('bd-dim', !(same && z.s >= 0)); }
    bdSlot(z, z === act && live ? k : null);
  });
}
// Zarte Fläche in der Lücke, damit auf weißem Papier klar ist, wo der Baustein landet
function bdSlot(z, k) {
  if (z.x) return; if (k == null) { if (z.slot) z.slot.classList.remove('on'); return; }
  const it = z.L.find(q => q.first), hr = z.host.getBoundingClientRect(), pg = z.kind === 'page', y0 = pg ? z.r.y0 : hr.top, x0 = pg ? z.r.x0 : hr.left + z.box.scrollLeft;
  const y = (bdGapAt(z, k) - y0) / z.sc, fresh = !z.slot || !z.slot.classList.contains('on');
  if (!z.slot) { z.slot = el('<div class="bd-slot" aria-hidden="true"></div>'); z.host.append(z.slot); }
  const s = z.slot.style; if (fresh) { z.slot.style.transition = 'none'; }
  s.left = (it.c - x0) / z.sc + 'px'; s.width = it.d / z.sc + 'px'; s.height = bdSize(z) / z.sc + 'px'; s.translate = `0 ${y.toFixed(2)}px`;
  if (fresh) { void z.slot.offsetWidth; s.transition = ''; } z.slot.classList.add('on');
}

/* ---------- Der Baustein am Zeiger ---------- */
// Ein Gesicht je Zone: auf dem Blatt der Baustein selbst, links die zugeklappte Karte, in der Gliederung der Knopf
function bdFace(kind, src) {
  if (BD.faces[kind]) return BD.faces[kind];
  const n = src || (BD.zones.find(z => z.kind === kind && z.src) || {}).src, f = el('<div class="bd-face"><div class="bd-sh"></div><div class="bd-in"></div></div>'), box = f.lastElementChild; f.classList.add('bd-f-' + kind);
  let w, h, hc;
  if (!n) { // z. B. ein Seitenumbruch, der auf dem Blatt nicht zu sehen ist
    f.classList.add('bd-tag'); box.textContent = typeLabel(state.sheet.blocks.find(b => b.id === BD.id)); BD.ghost.append(f); w = f.offsetWidth; h = hc = f.offsetHeight;
  } else {
    const r = n.getBoundingClientRect(), c = n.cloneNode(true); w = r.width; h = hc = r.height;
    c.classList.remove('bd-gone', 'bd-dim', 'bd-it', 'sel', 'flash'); c.style.translate = ''; c.style.margin = '0';
    [c, ...c.querySelectorAll('[data-bid],[data-ib],[id]')].forEach(q => { q.removeAttribute('data-bid'); q.removeAttribute('data-ib'); if (q.id && !q.closest('svg')) q.removeAttribute('id'); });
    const cv = n.querySelectorAll('canvas'); c.querySelectorAll('canvas').forEach((q, i) => { try { q.getContext('2d').drawImage(cv[i], 0, 0); } catch {} });
    if (kind === 'cards') { c.querySelectorAll('.card-b').forEach(q => q.remove()); c.classList.add('closed'); c.style.width = w + 'px'; box.append(c); }
    else if (kind === 'page') {
      const pg = n.closest('.page'), sc = r.width / n.offsetWidth, sh = pg.cloneNode(false), bd = pg.querySelector('.pg-body').cloneNode(false);
      sh.classList.remove('pout'); sh.classList.add('bd-shell'); sh.style.transform = `scale(${sc})`; sh.style.width = n.offsetWidth + 'px'; bd.style.clipPath = ''; bd.append(c); sh.append(bd); box.append(sh);
      f.style.setProperty('--bdp', getComputedStyle(pg).backgroundColor); if (h > BD_MAX * 1.2) hc = BD_MAX;
    } else { c.style.width = w + 'px'; box.append(c); }
    BD.ghost.append(f); if (kind === 'cards') { hc = c.offsetHeight; if (h < hc) h = hc; }
  }
  if (hc < h - 1) f.classList.add('cut');
  return (BD.faces[kind] = { el: f, w, h, hc, cur: null });
}
function bdShow(kind) {
  const f = bdFace(kind), first = !BD.face; if (BD.face === f) return; const o = BD.origin;
  if (first) f.cur = { h: f.h, ax: o.ax, ay: o.ay }; else if (!f.cur) f.cur = { h: f.hc };
  f.to = { h: f.hc, ax: bdClamp(o.fx * f.w, 6, f.w - 6), ay: bdClamp(first ? o.ay : o.fy * f.hc, 6, f.hc - 8) };
  if (!first) { f.cur.h = f.hc; f.cur.ax = f.to.ax; f.cur.ay = f.to.ay; BD.face.el.classList.remove('on'); }
  BD.face = f; bdDress(f); if (first) void f.el.offsetWidth; f.el.classList.add('on');
}
function bdDress(f) { const s = f.el.style, c = f.cur; s.width = f.w + 'px'; s.height = c.h + 'px'; s.transform = `translate(${-c.ax}px,${-c.ay}px)`; s.transformOrigin = `${c.ax}px ${c.ay}px`; }

/* ---------- Ablauf ---------- */
function bdStart() {
  const id = BD.id, b = state.sheet.blocks.find(x => x.id === id); if (!b) { BD.id = null; return; }
  if (IB.el) { IB.down = false; ibClose(); IB.down = true; } if (IB.flush) ibFlush();
  // Durch das Neusetzen kann das gegriffene Element ausgetauscht sein
  let n = BD.src.el; if (!n || !n.isConnected) n = BD.src.kind === 'cards' ? $(`#editor .card[data-bid="${id}"]`) : BD.src.kind === 'chips' ? $(`#editor .ol-c[data-ob="${id}"]`) : [...document.querySelectorAll(`#pages [data-bid="${id}"]`)].filter(q => !q.classList.contains('blk-parside')).pop();
  if (!n) { BD.id = null; return; }
  document.getAnimations().forEach(a => { if (a.id === 'bd-flip') a.finish(); });
  const s = getSelection(); if (s) s.removeAllRanges(); pvInsClose(); pvHide(); if (state.dz) dzClose(); if (document.activeElement && document.activeElement.blur && document.activeElement !== document.body) document.activeElement.blur();
  Object.assign(BD, { on: true, z: null, faces: {}, face: null, bias: 0, comp: 0, want: 0, ghost: el('<div class="bd-ghost" aria-hidden="true"></div>') }); document.body.append(BD.ghost);
  const r = n.getBoundingClientRect(), ax = bdClamp(BD.x0 - r.left, 0, r.width), ay = bdClamp(BD.y0 - r.top, 0, r.height);
  BD.origin = { kind: BD.src.kind, ax, ay, fx: r.width ? ax / r.width : .5, fy: r.height ? ay / r.height : .5, y: r.top };
  // Am Griff in der Leiste liegt der Zeiger neben dem Baustein: er rückt dann sanft unter den Zeiger
  BD.dx = r.left + ax - BD.x0; BD.dy = r.top + ay - BD.y0;
  BD.zones = bdZones(); const own = BD.zones.filter(z => z.kind === BD.src.kind);
  bdFace(BD.src.kind, n); BD.zones.forEach(z => z.L.forEach(it => it.el.classList.add('bd-it')));
  document.body.classList.add('bd-on'); void BD.ghost.offsetWidth; bdShow(BD.src.kind);
  // Start in der eigenen Lücke
  const z = own.find(q => q.src === n) || own.find(q => q.src) || own[0]; if (z) { BD.z = z; z.k = z.s >= 0 ? z.s : null; }
  // Ein hoher Baustein klappt zusammen: Damit die Lücke unter dem Zeiger bleibt, rückt der Inhalt mit; was nicht geht, gleicht bias aus
  const f = BD.face, d = ay - f.to.ay; if (z && !z.x && d > 1 && z.s >= 0) { BD.want = Math.min(d, z.box.scrollTop); BD.bias = -(d - BD.want); }
  bdApply(); BD.t = performance.now(); BD.raf = requestAnimationFrame(bdTick);
}
function bdTick(now) {
  if (!BD.on) return; const dt = Math.min(48, Math.max(1, now - BD.t)); BD.t = now; const q = bdCalm() ? 1 : 1 - Math.exp(-dt / 55);
  // Mitrücken nach dem Zusammenklappen
  if (BD.want > .3) { const s = Math.max(BD.want * q, Math.min(BD.want, 1)), b = BD.z && BD.z.box, a = b ? b.scrollTop : 0; if (b) { b.scrollTop = a - s; const got = a - b.scrollTop; BD.comp += got; BD.want = got > 0 ? BD.want - got : 0; } }
  bdAuto(dt);
  const z = bdWhere(); if (z && (!BD.z || z.kind !== BD.z.kind)) { BD.want = 0; BD.bias = 0; bdShow(z.kind); }
  const f = BD.face, c = f.cur, t = f.to; ['h', 'ax', 'ay'].forEach(k => { const d = t[k] - c[k]; c[k] = Math.abs(d) < .3 ? t[k] : c[k] + d * q; }); BD.dx *= 1 - q; BD.dy *= 1 - q; bdDress(f);
  BD.ghost.style.transform = `translate3d(${(BD.x + BD.dx).toFixed(1)}px,${(BD.y + BD.dy).toFixed(1)}px,0)`;
  if (z) {
    // Maßgeblich ist der gezogene Baustein, nicht der Zeiger
    const my = BD.y - (BD.py ?? BD.y); BD.py = BD.y; if (BD.bias) { const e = Math.min(Math.abs(BD.bias), Math.abs(my)); BD.bias -= Math.sign(BD.bias) * e; }
    const p = z.x ? BD.x - t.ax + z.box.scrollLeft : BD.y - t.ay + z.box.scrollTop + BD.bias - BD.want;
    const old = BD.z, k0 = z.k, inner = z.L.find(it => it.inner); if (z !== old) { if (old) old.k = null; z.k = null; }
    // Über der eigenen Gruppe nebeneinander: keine Lücke, Loslassen legt ihn zurück
    let k; if (inner && p + f.hc / 2 > inner.a && p + f.hc / 2 < inner.a + inner.b) k = null; else { k = bdK(z, p); if (z !== old) { z.k = k; k = bdK(z, p); } }
    if (z !== old || k !== k0) { z.k = k; BD.z = z; bdApply(); }
  }
  BD.raf = requestAnimationFrame(bdTick);
}
// Am Rand scrollt es auch ohne Mausrad, je näher am Rand, desto schneller
function bdAuto(dt) {
  const z = BD.z; if (!z) return; const r = z.box.getBoundingClientRect(), M = z.x ? 34 : 64; let lo = z.x ? r.left : r.top, hi = z.x ? r.right : r.bottom; const v = z.x ? BD.x : BD.y;
  if (z.x ? BD.y < r.top - 20 || BD.y > r.bottom + 20 : BD.x < r.left - 20 || BD.x > r.right + 20) return;
  if (z.kind === 'cards') { const ab = z.box.querySelector('.area-bar'); if (ab && getComputedStyle(ab).position === 'sticky') lo = Math.max(lo, ab.getBoundingClientRect().bottom); }
  const a = v < lo + M ? -(lo + M - v) : v > hi - M ? v - (hi - M) : 0; if (!a) { BD.edge = 0; return; }
  // Nicht losrennen, wenn am Rand gegriffen wurde: erst nach einer Bewegung in Richtung Rand
  if (Math.sign(a) !== Math.sign(z.x ? BD.x - BD.x0 : BD.y - BD.y0) && !BD.edge) return; BD.edge = 1; BD.want = 0;
  const s = Math.sign(a) * Math.pow(Math.min(1, Math.abs(a) / M), 1.6) * 1.15 * dt; if (z.x) z.box.scrollLeft += s; else { BD.rest = (BD.rest || 0) + s; const w = Math.trunc(BD.rest); if (w) { BD.rest -= w; z.box.scrollTop += w; } }
}
const bdFrame = () => new Promise(r => { const t = setTimeout(r, 60); requestAnimationFrame(() => { clearTimeout(t); r(); }); });
const bdDone = a => Promise.race([a.finished.catch(() => {}), new Promise(r => setTimeout(r, BD_T + 250))]);
// Geist mit seinem aktuellen Gesicht auf ein Rechteck fliegen lassen
function bdFly(r, dur, h) {
  const f = BD.face, g = BD.ghost, m = new DOMMatrix(getComputedStyle(g).transform), from = `translate(${m.e}px,${m.f}px)`, to = `translate(${r.left + f.cur.ax}px,${r.top + f.cur.ay}px)`, o = { duration: dur, easing: BD_EASE, fill: 'forwards' };
  g.getAnimations().forEach(a => a.cancel()); g.style.transform = to;
  if (h != null && Math.abs(h - f.cur.h) > 1) { f.el.animate({ height: [f.cur.h + 'px', h + 'px'] }, o); f.el.classList.add('open'); }
  return g.animate({ transform: [from, to] }, o);
}
function bdClean() {
  document.body.classList.remove('bd-on'); BD.ghost.remove(); BD.zones.forEach(z => { if (z.slot) z.slot.remove(); if (z.body) z.body.style.clipPath = ''; z.L.forEach(it => { it.el.classList.remove('bd-it'); it.el.style.translate = ''; }); if (z.src) z.src.classList.remove('bd-gone', 'bd-dim'); });
  Object.assign(BD, { zones: [], faces: {}, face: null, z: null, ghost: null, busy: false, id: null, py: null });
}
async function bdEnd(drop) {
  if (!BD.on) { BD.id = null; return; } BD.on = false; BD.busy = true; cancelAnimationFrame(BD.raf);
  // Der Klick, der auf das Loslassen folgt, soll nichts öffnen
  const eat = e => { e.stopPropagation(); e.preventDefault(); }; window.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', eat, true), 80);
  const hit = drop ? bdRef() : null, id = BD.id, f = BD.face, dur = bdDur(); f.cur = { ...f.to }; bdDress(f); BD.ghost.classList.add('drop');
  try { if (hit) await bdLand(id, hit, dur); else await bdHome(dur); } catch (err) { console.error(err); }
  finally { bdClean(); }
}
// Zurück an den alten Platz
async function bdHome(dur) {
  const z = BD.zones.find(q => q.src && BD.z && q.kind === BD.z.kind && (q === BD.z || q.kind !== 'page')) || BD.zones.find(q => q.src && BD.z && q.kind === BD.z.kind) || BD.zones.find(q => q.src);
  BD.zones.forEach(q => { q.k = null; }); BD.z = null; BD.zones.forEach(q => { q.L.forEach(it => { it.v = ''; it.el.style.translate = '0 0'; }); bdSlot(q, null); }); if (!z) return;
  const it = z.s >= 0 ? z.L[z.s] : null, r = z.src.getBoundingClientRect(), f = BD.face, g = BD.ghost, m = new DOMMatrix(getComputedStyle(g).transform), a = it && !z.x ? it.a - z.box.scrollTop : r.top, s0 = z.box.scrollTop, back = z.kind === 'page' ? BD.comp : 0;
  if (it && !z.x && f === BD.faces[z.kind]) f.el.classList.add('open'); const h0 = f.cur.h, h1 = f === BD.faces[z.kind] ? f.h : h0, t0 = performance.now();
  await new Promise(res => { const step = () => { const t = dur ? Math.min(1, (performance.now() - t0) / dur) : 1, e = bdEase(t); if (back) z.box.scrollTop = s0 + back * e; const ds = z.x ? 0 : z.box.scrollTop - s0, y = a - (back ? back : 0);
    g.style.transform = `translate(${m.e + (r.left + f.cur.ax - m.e) * e}px,${m.f + (y + f.cur.ay - m.f) * e + (back ? back * e - ds : 0)}px)`; f.el.style.height = h0 + (h1 - h0) * e + 'px'; if (t < 1 && g.isConnected) requestAnimationFrame(step); else res(); }; step(); setTimeout(res, dur + 400); });
}
// Ablegen: Der Baustein gleitet in die Lücke (das läuft auch weiter, während die Seiten neu gesetzt werden), dann rückt alles an den endgültigen Platz
async function bdLand(id, hit, dur) {
  const z = BD.z, k = z.k, off = z.x ? 0 : z.box.scrollTop, src = z.src ? z.src.getBoundingClientRect() : null, L0 = z.L.find(q => q.first), kind = z.kind;
  const g = bdGapAt(z, k), left = z.x ? g - z.box.scrollLeft : (src ? src.left : L0.c - z.box.scrollLeft), top = z.x ? L0.el.getBoundingClientRect().top : g - off;
  bdFly({ left, top }, dur); if (dur) { await bdFrame(); await bdFrame(); }
  const olz = $('#editor .olz'), ox = olz ? olz.scrollLeft : 0; document.body.classList.add('bd-snap'); const before = flipSnap(); document.body.classList.remove('bd-snap');
  edDrop(id, hit.ref, hit.before); clearTimeout(renderTimer); renderPreview();
  { const o = $('#editor .olz'); if (o) o.scrollLeft = ox; }
  const n = kind === 'cards' ? $(`#editor .card[data-bid="${id}"]`) : kind === 'chips' ? $(`#editor .ol-c[data-ob="${id}"]`) : [...document.querySelectorAll(`#pages [data-bid="${id}"]`)].find(q => !q.classList.contains('blk-parside'));
  flipPlay(before, id, n); if (!n || !dur) return;
  // Erst ein Bild abwarten: Während des Neusetzens lief der Flug in die Lücke weiter, und der Stand davor wäre veraltet (er spränge zurück)
  n.classList.add('bd-gone'); await bdFrame(); if (!n.isConnected) return; const r = n.getBoundingClientRect(); await bdDone(bdFly(r, dur, kind === 'chips' ? null : r.height)); n.classList.remove('bd-gone');
  // Rutscht er beim Umbruch aus dem Bild, scrollt die Vorschau nach
  if (kind !== 'chips') { const v = (kind === 'page' ? $('#preview-scroll') : $('#editor')).getBoundingClientRect(), q = n.getBoundingClientRect(); if (q.top > v.bottom - 30 || q.bottom < v.top + 30) n.scrollIntoView({ block: 'center', behavior: bdCalm() ? 'auto' : 'smooth' }); }
}

/* ---------- Gleiten beim Umsortieren (Ziehen, Pfeile, Rückgängig) ---------- */
function flipEls() {
  const M = new Map(), n = {}; document.querySelectorAll('#editor .card[data-bid]').forEach(c => { M.set('c:' + c.dataset.bid, { el: c, pg: 0 }); const p = c.parentElement; if (p && !M.has('x:pfx')) { const x = p.querySelector(':scope > .pfx'); if (x) M.set('x:pfx', { el: x, pg: 0 }); } });
  document.querySelectorAll('#editor .ol-c[data-ob]').forEach(c => M.set('o:' + c.dataset.ob, { el: c, pg: 0 }));
  if (state.out === 'blatt') document.querySelectorAll('#pages .pg-body').forEach((b, i) => { [...b.children].forEach(c => { const id = (c.dataset.bid || '_' + c.className) + (c.classList.contains('blk-parside') ? '|' : ''), j = n[id] = (n[id] || 0) + 1; M.set(`p:${id}#${j}`, { el: c, pg: i }); }); });
  return M;
}
function flipSnap() { const M = flipEls(); M.forEach(o => { o.r = o.el.getBoundingClientRect(); }); return M; }
function flipPlay(before, id, skip) {
  const dur = bdDur(); if (!dur) return; const N = flipEls(), H = innerHeight, J = [];
  N.forEach((o, key) => { if (o.el === skip) return; const r = o.el.getBoundingClientRect(); if (!r.width) return; const b = before.get(key), sc = r.width / o.el.offsetWidth || 1; J.push([o, key, r, b, sc]); });
  J.forEach(([o, key, r, b, sc]) => {
    const e = { duration: dur, easing: BD_EASE, id: 'bd-flip' }; if (b && !b.r.width) return;
    // Auf eine andere Seite gerutscht oder neu: einblenden statt quer über den Seitenrand fliegen
    if (!b || b.pg !== o.pg) { if (r.bottom > 0 && r.top < H) o.el.animate({ opacity: [0, 1], translate: [`0 ${b && b.pg > o.pg ? 18 : -18}px`, '0 0'] }, e); return; }
    const dx = b.r.left - r.left, dy = b.r.top - r.top; if (Math.abs(dx) < .6 && Math.abs(dy) < .6) return; if ((r.bottom < 0 && b.r.bottom < 0) || (r.top > H && b.r.top > H)) return;
    const a = o.el.animate({ translate: [`${dx / sc}px ${dy / sc}px`, '0px 0px'] }, e);
    if (id && key.slice(2).startsWith(id)) { o.el.classList.add('bd-top'); const off = () => o.el.classList.remove('bd-top'); a.finished.then(off, off); }
  });
}
// fn ändert die Reihenfolge; danach gleitet alles an seinen neuen Platz
function flipDo(id, fn) { const b = flipSnap(); fn(); clearTimeout(renderTimer); renderPreview(); flipPlay(b, id); }
// Endgültiger Platz eines Elements, das gerade noch gleitet
function flipRest(n) {
  const r = n.getBoundingClientRect(); if (!n.getAnimations || !n.getAnimations().some(a => a.id === 'bd-flip')) return r;
  const [x, y] = (getComputedStyle(n).translate || '0 0').split(' ').map(parseFloat), sc = r.width / n.offsetWidth || 1; return new DOMRect(r.left - (x || 0) * sc, r.top - (y || 0) * sc, r.width, r.height);
}

function bdInit() {
  document.addEventListener('pointerdown', e => { if (BD.busy || BD.on) return; BD.id = null; if (e.pointerType !== 'mouse' || e.button !== 0 || e.defaultPrevented) return; const s = bdSource(e); if (!s || !state.sheet.blocks.some(b => b.id === s.id)) return; Object.assign(BD, { id: s.id, src: s, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, py: null, edge: 0, rest: 0 }); });
  document.addEventListener('dragstart', e => { if (BD.id) { e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('pointermove', e => { if (!BD.id || BD.busy) return; if (!(e.buttons & 1)) { bdEnd(false); return; } BD.x = e.clientX; BD.y = e.clientY; if (!BD.on && Math.hypot(BD.x - BD.x0, BD.y - BD.y0) >= 5) bdStart(); if (BD.on) e.preventDefault(); });
  document.addEventListener('selectstart', e => { if (BD.id && !(e.target.nodeType === 1 ? e.target : e.target.parentElement || document.body).closest('.ib-ed,.rtx,input,textarea')) e.preventDefault(); });
  document.addEventListener('pointerup', () => { if (!BD.busy) bdEnd(true); }); document.addEventListener('pointercancel', () => { if (!BD.busy) bdEnd(false); }); window.addEventListener('blur', () => { if (!BD.busy) bdEnd(false); });
  document.addEventListener('keydown', e => { if (BD.on && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); bdEnd(false); } }, true);
}
