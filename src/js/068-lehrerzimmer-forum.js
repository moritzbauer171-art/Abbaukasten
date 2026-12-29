/* ================= Lehrerzimmer: Forum (Tabellen ab_forum_*, Rechte in der Datenbank) ================= */
const FORUM_CATS = ['Frage', 'Material gesucht', 'Idee und Tipp', 'Vertretung', 'Austausch', 'Technik und LehrWerk'];
const LS_FSEEN = 'abw.forumSeen';
const FO = { open: false, view: 'list', threads: null, posts: {}, tid: '', q: '', fach: 'mine', cat: '', err: '', busy: false, reports: null, edit: '', draft: {}, loadedAt: 0 };
const foSeen = () => { const S = lsGet(LS_FSEEN); if (S && S.base) return S; const n = { base: Date.now(), t: {} }; lsSet(LS_FSEEN, n); return n; };
const foMe = () => store.user && store.user.id;
const foUnread = t => { const S = foSeen(), last = Date.parse(t.last_at) || 0; return last > Math.max(S.base, S.t[t.id] || 0) && (t.last_by || t.user_id) !== foMe(); };
function foMarkSeen(t) { const S = foSeen(); S.t[t.id] = Math.max(Date.now(), Date.parse(t.last_at) || 0); const ids = Object.keys(S.t); if (ids.length > 600) ids.sort((a, b) => S.t[a] - S.t[b]).slice(0, ids.length - 500).forEach(k => delete S.t[k]); lsSet(LS_FSEEN, S); }
function foBadge() { const b = $('#btn-forum .fo-badge'); if (!b) return; const n = (FO.threads || []).filter(foUnread).length; b.hidden = !n; b.textContent = n > 9 ? '9+' : String(n); }
const foSort = L => L.slice().sort((a, b) => (b.pinned - a.pinned) || (Date.parse(b.last_at) - Date.parse(a.last_at)));
async function forumLoad(force) {
  if (!store.sb || !store.user) return;
  if (!force && FO.threads && Date.now() - FO.loadedAt < 60000) return;
  try { const r = await store.sb.from('ab_forum_threads').select('id,user_id,autor,title,body,fach,kategorie,pinned,locked,n_replies,created_at,edited_at,last_at,last_by').order('last_at', { ascending: false }).limit(300); if (r.error) throw r.error; FO.threads = foSort(r.data || []); FO.err = ''; FO.loadedAt = Date.now(); }
  catch (e) { console.error(e); FO.threads = FO.threads || []; FO.err = 'Das Lehrerzimmer ließ sich gerade nicht laden.'; }
  foBadge(); if (!state.shared && canShare()) shareLoad().then(() => { if (FO.open) foRender(); }).catch(() => {});
}
async function foPostsLoad(tid) {
  try { const r = await store.sb.from('ab_forum_posts').select('id,thread_id,user_id,autor,body,created_at,edited_at').eq('thread_id', tid).order('created_at', { ascending: true }).limit(1000); if (r.error) throw r.error; FO.posts[tid] = (r.data || []).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)); }
  catch (e) { console.error(e); FO.posts[tid] = FO.posts[tid] || []; toast('Antworten ließen sich nicht laden.'); }
}
async function forumOpen(view, tid) {
  if (!canShare()) { toast('Das Lehrerzimmer gibt es mit Anmeldung.'); return; }
  FO.open = true; FO.view = view || 'list'; FO.tid = tid || ''; FO.edit = ''; foRender();
  await forumLoad(true); if (FO.view === 'thread' && FO.tid) await foPostsLoad(FO.tid);
  if (ADM.is) foReportsLoad();
  foRender(); if (FO.view === 'thread') { const t = (FO.threads || []).find(x => x.id === FO.tid); if (t) { foMarkSeen(t); foBadge(); } }
}
function forumClose() { FO.open = false; foRender(); foBadge(); if (hmS.open) homeRender(); }
async function foReportsLoad() { try { const r = await store.sb.from('ab_forum_reports').select('id,thread_id,post_id,grund,created_at').order('created_at', { ascending: false }).limit(100); if (!r.error) { FO.reports = r.data || []; if (FO.open) foRender(); } } catch {} }
const foText = t => esc(String(t || '')).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]])/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>').replace(/\n/g, '<br>');
const foWhen = v => { const t = Date.parse(v); return t ? relTime(t) : ''; };
const foAut = (uid, name) => { const R = uid ? rankOfUid(uid) : null; return `${R && R.r ? rankBadge(R.i, 'rk-mini') : ''}<b>${esc(name || 'Ohne Namen')}</b>${uid === foMe() ? ' <span class="fo-me">du</span>' : ''}`; };
const foFachL = k => (FAECHER[k] && FAECHER[k].label) || '';
function foListHTML() {
  const F = myFaecher(); const q = FO.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const L = (FO.threads || []).filter(t => (FO.fach === 'all' || (FO.fach === 'mine' ? (!t.fach || F.has(t.fach)) : t.fach === FO.fach)) && (!FO.cat || t.kategorie === FO.cat) && (!q.length || q.every(w => (t.title + ' ' + t.body + ' ' + t.autor + ' ' + t.kategorie + ' ' + foFachL(t.fach)).toLowerCase().includes(w))));
  const fachOpts = [['mine', 'Meine Fächer'], ['all', 'Alle Fächer'], ...Object.keys(FAECHER).filter(k => !FAECHER[k].base || FAECHER[k].base === k).map(k => [k, foFachL(k)])];
  const rows = L.map(t => `<li class="fo-t${foUnread(t) ? ' new' : ''}${t.pinned ? ' pin' : ''}"><button type="button" data-fo="open" data-id="${t.id}">
      <div class="fo-tags">${t.pinned ? '<span class="fo-tag pin">Angeheftet</span>' : ''}${t.locked ? '<span class="fo-tag lock">Geschlossen</span>' : ''}${t.kategorie ? `<span class="fo-tag c">${esc(t.kategorie)}</span>` : ''}${t.fach ? `<span class="fo-tag">${esc(foFachL(t.fach))}</span>` : '<span class="fo-tag">Fachübergreifend</span>'}</div>
      <b class="fo-tt">${foUnread(t) ? '<i class="fo-dot" aria-label="neu"></i>' : ''}${esc(t.title)}</b>
      <span class="fo-ex">${esc(String(t.body).replace(/\s+/g, ' ').slice(0, 160))}</span>
      <span class="fo-m">${foAut(t.user_id, t.autor)} · ${foWhen(t.created_at)} · ${t.n_replies ? `${t.n_replies} ${t.n_replies === 1 ? 'Antwort' : 'Antworten'}, zuletzt ${foWhen(t.last_at)}` : 'noch keine Antwort'}</span></button></li>`).join('');
  return `<div class="fo-tools"><input class="inp" id="fo-q" type="search" placeholder="Im Lehrerzimmer suchen …" value="${esc(FO.q)}" aria-label="Suchen">
      <select class="inp" id="fo-fach" aria-label="Fach">${fachOpts.map(([v, l]) => `<option value="${v}"${FO.fach === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>
      <button type="button" class="btn primary" data-fo="new">+ Neues Thema</button></div>
    <div class="fo-cats"><button type="button" class="sp-chip" data-fo="cat" data-v="" aria-pressed="${!FO.cat}">Alle</button>${FORUM_CATS.map(c => `<button type="button" class="sp-chip" data-fo="cat" data-v="${esc(c)}" aria-pressed="${FO.cat === c}">${esc(c)}</button>`).join('')}</div>
    ${FO.err ? `<p class="adm-err">${esc(FO.err)}</p>` : ''}
    ${!FO.threads ? '<p class="fo-none">Lädt …</p>' : L.length ? `<ul class="fo-list">${rows}</ul>` : `<div class="fo-none"><p>${(FO.threads || []).length ? 'Kein Thema passt zu Suche oder Filter.' : 'Noch ist es still im Lehrerzimmer. Stell die erste Frage oder teile einen Tipp!'}</p><button type="button" class="btn" data-fo="new">Erstes Thema anlegen</button></div>`}`;
}
function foComposeHTML() {
  const d = FO.draft, edit = FO.edit && (FO.threads || []).find(t => t.id === FO.edit);
  const fachOpts = [['', 'Fachübergreifend'], ...Object.keys(FAECHER).filter(k => !FAECHER[k].base || FAECHER[k].base === k).map(k => [k, foFachL(k)])];
  return `<button type="button" class="link fo-back" data-fo="list">‹ Zurück zur Übersicht</button>
    <h3 class="fo-h3">${edit ? 'Thema bearbeiten' : 'Neues Thema'}</h3>
    <label class="f"><span>Titel</span><input class="inp" id="fo-title" maxlength="140" value="${esc(d.title || '')}" placeholder="z. B. Hat jemand eine Vertretungsstunde für Klasse 7 Lyrik?"></label>
    <div class="fo-two"><label class="f"><span>Fach</span><select class="inp" id="fo-tfach">${fachOpts.map(([v, l]) => `<option value="${v}"${(d.fach ?? fachBase(state.klasse)) === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
      <label class="f"><span>Art</span><select class="inp" id="fo-tcat">${FORUM_CATS.map(c => `<option${(d.cat || 'Frage') === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label class="f"><span>Dein Name</span><input class="inp" id="fo-name" maxlength="80" value="${esc(d.name ?? (state.prefs.autor || ''))}" placeholder="z. B. M. Bauer"></label></div>
    <label class="f"><span>Text</span><textarea class="inp" id="fo-body" rows="8" maxlength="5000" placeholder="Worum geht es? Je genauer, desto besser die Antworten.">${esc(d.body || '')}</textarea></label>
    <p class="fo-rules">Bitte keine Namen oder Daten von Schüler*innen und freundlich bleiben. Beiträge sehen alle angemeldeten Konten.</p>
    <div class="row"><button type="button" class="btn primary" data-fo="${edit ? 'save-edit' : 'post-thread'}"${FO.busy ? ' disabled' : ''}>${edit ? 'Speichern' : 'Veröffentlichen'}</button><button type="button" class="btn" data-fo="${edit ? 'open' : 'list'}"${edit ? ` data-id="${edit.id}"` : ''}>Abbrechen</button></div>`;
}
function foThreadHTML() {
  const t = (FO.threads || []).find(x => x.id === FO.tid); if (!t) return '<button type="button" class="link fo-back" data-fo="list">‹ Zurück zur Übersicht</button><p class="fo-none">Dieses Thema gibt es nicht mehr.</p>';
  const P = FO.posts[t.id], me = foMe(), adm = ADM.is;
  const acts = (kind, x) => { const own = x.user_id === me; return `<span class="fo-acts">${own ? `<button type="button" class="link" data-fo="edit-${kind}" data-id="${x.id}">Bearbeiten</button>` : ''}${own || adm ? `<button type="button" class="link danger" data-fo="del-${kind}" data-id="${x.id}">Löschen</button>` : ''}${own ? '' : `<button type="button" class="link" data-fo="report" data-kind="${kind}" data-id="${x.id}">Melden</button>`}</span>`; };
  const body = (kind, x) => FO.edit === kind + ':' + x.id ? `<textarea class="inp fo-edit" id="fo-edit-body" rows="5" maxlength="5000">${esc(x.body)}</textarea><div class="row"><button type="button" class="btn primary" data-fo="save-${kind}" data-id="${x.id}">Speichern</button><button type="button" class="btn" data-fo="edit-no">Abbrechen</button></div>` : `<div class="fo-body">${foText(x.body)}</div>`;
  return `<button type="button" class="link fo-back" data-fo="list">‹ Zurück zur Übersicht</button>
    <article class="fo-op"><div class="fo-tags">${t.pinned ? '<span class="fo-tag pin">Angeheftet</span>' : ''}${t.locked ? '<span class="fo-tag lock">Geschlossen</span>' : ''}${t.kategorie ? `<span class="fo-tag c">${esc(t.kategorie)}</span>` : ''}<span class="fo-tag">${t.fach ? esc(foFachL(t.fach)) : 'Fachübergreifend'}</span></div>
      <h3 class="fo-h3">${esc(t.title)}</h3>
      <div class="fo-m">${foAut(t.user_id, t.autor)} · ${foWhen(t.created_at)}${t.edited_at ? ' · bearbeitet' : ''}${t.user_id === me ? `<span class="fo-acts"><button type="button" class="link" data-fo="edit-thread" data-id="${t.id}">Bearbeiten</button><button type="button" class="link danger" data-fo="del-thread" data-id="${t.id}">Löschen</button></span>` : `<span class="fo-acts">${adm ? `<button type="button" class="link danger" data-fo="del-thread" data-id="${t.id}">Löschen</button>` : ''}<button type="button" class="link" data-fo="report" data-kind="thread" data-id="${t.id}">Melden</button></span>`}</div>
      <div class="fo-body">${foText(t.body)}</div>
      ${adm ? `<div class="fo-adm"><span>Admin:</span><button type="button" class="link" data-fo="pin" data-id="${t.id}">${t.pinned ? 'Nicht mehr anheften' : 'Anheften'}</button><button type="button" class="link" data-fo="lock" data-id="${t.id}">${t.locked ? 'Wieder öffnen' : 'Schließen'}</button></div>` : ''}</article>
    <h4 class="fo-h4">${P ? (P.length ? `${P.length} ${P.length === 1 ? 'Antwort' : 'Antworten'}` : 'Noch keine Antworten') : 'Antworten werden geladen …'}</h4>
    <ol class="fo-posts">${(P || []).map(x => `<li class="fo-p${x.user_id === t.user_id ? ' op' : ''}"><div class="fo-m">${foAut(x.user_id, x.autor)}${x.user_id === t.user_id ? ' <span class="fo-tag">hat gefragt</span>' : ''} · ${foWhen(x.created_at)}${x.edited_at ? ' · bearbeitet' : ''}${acts('post', x)}</div>${body('post', x)}</li>`).join('')}</ol>
    ${t.locked && !adm ? '<p class="fo-none">Dieses Thema ist geschlossen. Antworten sind nicht mehr möglich.</p>' : `<div class="fo-reply"><label class="f"><span>Deine Antwort</span><textarea class="inp" id="fo-rbody" rows="4" maxlength="5000" placeholder="Antworten, Tipp geben, nachfragen …">${esc(FO.draft['r:' + t.id] || '')}</textarea></label>
      <div class="row"><label class="f fo-rname"><span>Name</span><input class="inp" id="fo-rname" maxlength="80" value="${esc(state.prefs.autor || '')}"></label><button type="button" class="btn primary" data-fo="post-reply" data-id="${t.id}"${FO.busy ? ' disabled' : ''}>Antworten</button></div>
      <p class="fo-rules">Keine Namen oder Daten von Schüler*innen.</p></div>`}`;
}
function foReportsHTML() {
  const R = FO.reports || [];
  return `<button type="button" class="link fo-back" data-fo="list">‹ Zurück zur Übersicht</button><h3 class="fo-h3">Meldungen</h3>
    ${R.length ? `<ul class="fo-reps">${R.map(r => { const t = (FO.threads || []).find(x => x.id === r.thread_id); return `<li><div><b>${esc(t ? t.title : 'Thema gelöscht')}</b><small>${r.post_id ? 'Antwort' : 'Thema'} · ${foWhen(r.created_at)}</small>${r.grund ? `<p>${esc(r.grund)}</p>` : ''}</div><span>${t ? `<button type="button" class="link" data-fo="open" data-id="${t.id}">Ansehen</button>` : ''}<button type="button" class="link" data-fo="rep-done" data-id="${r.id}">Erledigt</button></span></li>`; }).join('')}</ul>` : '<p class="fo-none">Keine offenen Meldungen.</p>'}`;
}
function foRender() {
  const root = $('#fo-root'); if (!FO.open) { root.innerHTML = ''; return; }
  const keep = FO.view === 'list' && document.activeElement && document.activeElement.id === 'fo-q' ? document.activeElement.selectionStart : null;
  const sc = root.querySelector('.fo-b'), y = sc ? sc.scrollTop : 0, sameView = root.dataset.v === FO.view + FO.tid;
  const nRep = (FO.reports || []).length;
  const body = FO.view === 'new' || FO.view === 'edit' ? foComposeHTML() : FO.view === 'thread' ? foThreadHTML() : FO.view === 'reports' ? foReportsHTML() : foListHTML();
  root.innerHTML = `<div class="adm-ov" data-fo="x"></div><section class="adm fo" role="dialog" aria-modal="true" aria-label="Lehrerzimmer"><header class="adm-h fo-hd">${FOI_SVG}<div class="fo-ht"><h2>Lehrerzimmer</h2><small>Fragen, Tipps und Austausch im Kollegium</small></div>${ADM.is ? `<button type="button" class="link" data-fo="reports">Meldungen${nRep ? ` <em class="fo-badge">${nRep}</em>` : ''}</button>` : ''}<button type="button" class="link" data-fo="reload">Aktualisieren</button><button type="button" class="ib" data-fo="x" aria-label="Schließen">${I.x}</button></header><div class="adm-body fo-b">${body}</div></section>`;
  root.dataset.v = FO.view + FO.tid;
  if (sameView) root.querySelector('.fo-b').scrollTop = y;
  if (keep != null) { const i = $('#fo-q'); if (i) { i.focus(); try { i.setSelectionRange(keep, keep); } catch {} } }
}
const foKeep = () => { const g = id => { const e = document.getElementById(id); return e ? e.value : undefined; }; const d = FO.draft;
  if (g('fo-title') !== undefined) { d.title = g('fo-title'); d.fach = g('fo-tfach'); d.cat = g('fo-tcat'); d.name = g('fo-name'); d.body = g('fo-body'); }
  if (g('fo-rbody') !== undefined && FO.tid) d['r:' + FO.tid] = g('fo-rbody'); };
const foName = v => { const n = String(v || '').trim().slice(0, 80); if (n && state.prefs.autor !== n) { state.prefs.autor = n; savePrefs(); } return n; };
function foInit() {
  const root = $('#fo-root');
  let tries = 0; const first = setInterval(() => { if (store.user && store.sb) { clearInterval(first); forumLoad(true).then(() => { if (hmS.open) homeRender(); }); } else if (++tries > 120) clearInterval(first); }, 2500);
  setInterval(() => { if (store.user && !FO.open && document.visibilityState === 'visible') forumLoad(true).then(() => { if (hmS.open) homeRender(); }); }, 300000);
  root.addEventListener('input', e => { if (e.target.id === 'fo-q') { FO.q = e.target.value; foRender(); } });
  root.addEventListener('change', e => { if (e.target.id === 'fo-fach') { FO.fach = e.target.value; foRender(); } });
  document.addEventListener('keydown', e => { if (FO.open && e.key === 'Escape' && !document.getElementById('rk-ov')) { e.stopPropagation(); if (FO.edit) { FO.edit = ''; foRender(); } else if (FO.view !== 'list') { foKeep(); FO.view = 'list'; foRender(); } else forumClose(); } }, true);
  root.addEventListener('click', async e => {
    const a = e.target.closest('[data-fo]'); if (!a) return; const k = a.dataset.fo, id = a.dataset.id; const sb = store.sb;
    const T = () => (FO.threads || []).find(x => x.id === (id || FO.tid));
    if (k === 'x') { foKeep(); forumClose(); return; }
    if (k === 'reload') { await forumLoad(true); if (FO.view === 'thread') await foPostsLoad(FO.tid); foRender(); return; }
    if (k === 'list') { foKeep(); FO.view = 'list'; FO.edit = ''; foRender(); return; }
    if (k === 'cat') { FO.cat = a.dataset.v; foRender(); return; }
    if (k === 'reports') { FO.view = 'reports'; foReportsLoad(); foRender(); return; }
    if (k === 'new') { FO.view = 'new'; FO.edit = ''; FO.draft = { ...FO.draft, title: '', body: '', fach: undefined, cat: '' }; foRender(); setTimeout(() => { const t = $('#fo-title'); if (t) t.focus(); }, 20); return; }
    if (k === 'open') { foKeep(); FO.view = 'thread'; FO.tid = id; FO.edit = ''; foRender(); await foPostsLoad(id); const t = T(); if (t) foMarkSeen(t); foBadge(); foRender(); return; }
    if (k === 'edit-no') { FO.edit = ''; foRender(); return; }
    if (k === 'edit-post') { FO.edit = 'post:' + id; foRender(); return; }
    if (k === 'edit-thread') { const t = T(); FO.draft = { ...FO.draft, title: t.title, body: t.body, fach: t.fach, cat: t.kategorie, name: t.autor }; FO.edit = t.id; FO.view = 'edit'; foRender(); return; }
    FO.busy = true;
    try {
      if (k === 'post-thread' || k === 'save-edit') {
        foKeep(); const d = FO.draft, title = (d.title || '').trim(), body = (d.body || '').trim(), autor = foName(d.name);
        if (title.length < 3) throw new Error('Bitte einen Titel mit mindestens drei Zeichen eintragen.'); if (!body) throw new Error('Bitte einen Text schreiben.'); if (!autor) throw new Error('Bitte deinen Namen eintragen.');
        const row = { title, body, fach: d.fach || '', kategorie: d.cat || 'Frage', autor };
        let r;
        if (k === 'post-thread') r = await sb.from('ab_forum_threads').insert({ ...row, user_id: foMe() }).select('id').single();
        else r = await sb.from('ab_forum_threads').update({ ...row, edited_at: new Date().toISOString() }).eq('id', FO.edit).select('id').single();
        if (r.error) throw r.error;
        const nid = (r.data && r.data.id) || FO.edit; FO.draft = {}; FO.edit = ''; await forumLoad(true); FO.view = 'thread'; FO.tid = nid; FO.posts[nid] = FO.posts[nid] || []; await foPostsLoad(nid); const t = T(); if (t) foMarkSeen(t);
        toast(k === 'post-thread' ? 'Thema veröffentlicht.' : 'Gespeichert.');
      }
      if (k === 'post-reply') {
        foKeep(); const body = (FO.draft['r:' + id] || '').trim(), autor = foName(($('#fo-rname') || {}).value);
        if (!body) throw new Error('Bitte eine Antwort schreiben.'); if (!autor) throw new Error('Bitte deinen Namen eintragen.');
        const r = await sb.from('ab_forum_posts').insert({ thread_id: id, body, autor, user_id: foMe() }); if (r.error) throw r.error;
        delete FO.draft['r:' + id]; await Promise.all([foPostsLoad(id), forumLoad(true)]); const t = T(); if (t) foMarkSeen(t); toast('Antwort veröffentlicht.');
        setTimeout(() => { const L = document.querySelectorAll('#fo-root .fo-p'); if (L.length) L[L.length - 1].scrollIntoView({ block: 'center' }); }, 30);
      }
      if (k === 'save-post') { const body = (($('#fo-edit-body') || {}).value || '').trim(); if (!body) throw new Error('Die Antwort ist leer.'); const r = await sb.from('ab_forum_posts').update({ body, edited_at: new Date().toISOString() }).eq('id', id); if (r.error) throw r.error; FO.edit = ''; await foPostsLoad(FO.tid); }
      if (k === 'del-post' || k === 'del-thread') {
        if (a.dataset.sure !== '1') { a.dataset.sure = '1'; a.textContent = 'Wirklich löschen?'; FO.busy = false; return; }
        const r = await sb.from(k === 'del-post' ? 'ab_forum_posts' : 'ab_forum_threads').delete().eq('id', id); if (r.error) throw r.error;
        if (k === 'del-thread') { FO.view = 'list'; FO.tid = ''; } await forumLoad(true); if (FO.view === 'thread') await foPostsLoad(FO.tid); toast('Gelöscht.');
      }
      if (k === 'pin' || k === 'lock') { const t = T(); const r = await sb.from('ab_forum_threads').update(k === 'pin' ? { pinned: !t.pinned } : { locked: !t.locked }).eq('id', t.id); if (r.error) throw r.error; await forumLoad(true); }
      if (k === 'report') { if (a.dataset.sure !== '1') { a.dataset.sure = '1'; a.textContent = 'Wirklich melden?'; FO.busy = false; return; }
        const kind = a.dataset.kind; const r = await sb.from('ab_forum_reports').insert({ user_id: foMe(), thread_id: kind === 'thread' ? id : FO.tid, post_id: kind === 'post' ? id : null, grund: '' }); if (r.error) throw r.error; a.textContent = 'Gemeldet'; a.disabled = true; toast('Danke, die Meldung ist bei den Admins.'); FO.busy = false; return; }
      if (k === 'rep-done') { const r = await sb.from('ab_forum_reports').delete().eq('id', id); if (r.error) throw r.error; await foReportsLoad(); }
    } catch (err) { console.error(err); toast((err && err.message && !/violates|policy|rls|jwt/i.test(err.message)) ? err.message : 'Das hat nicht geklappt.'); }
    FO.busy = false; foRender();
  });
}
const FOI_SVG = '<svg viewBox="0 0 24 24" class="fo-hi" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M19 9h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1v2.5L16 19h-4"/></svg>';

/* ---------- Adminbereich: Konten (nur Metadaten), sperren, löschen, geteilte Stunden moderieren. Rechte prüft die Datenbank (ab_admins). ---------- */
const ADM = { is: false, for: '', open: false, tab: 'konten', users: null, shared: null, err: '', busy: false, titles: {}, show: '', conf: null };
async function admCheck() {
  const uid = store.user && store.user.id; if (!uid || !store.sb) { ADM.is = false; ADM.for = ''; return; }
  if (ADM.for === uid) return; ADM.for = uid; ADM.is = false;
  try { const r = await store.sb.rpc('ab_is_admin'); if (!r.error && r.data === true && store.user && store.user.id === uid) { ADM.is = true; if (state.libOpen) renderLib(); if (state.area === 'einst' || state.area === 'pres') renderEditor(); } } catch {}
}
const admRpc = async (fn, args) => { const r = await store.sb.rpc(fn, args || {}); if (r.error) throw r.error; return r.data; };
const admDate = (v, t) => { if (!v) return '–'; const d = new Date(v); return isNaN(d) ? '–' : d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) + (t ? ' ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : ''); };
async function admLoad() {
  ADM.busy = true; ADM.err = ''; admRender();
  try { const [u, g] = await Promise.all([admRpc('ab_admin_users'), admRpc('ab_admin_shared')]); ADM.users = u || []; ADM.shared = g || []; }
  catch (e) { ADM.err = e && e.code === '42501' ? 'Dieses Konto hat keine Admin-Rechte.' : 'Laden hat nicht geklappt: ' + ((e && e.message) || 'unbekannter Fehler'); }
  ADM.busy = false; admRender();
}
function admOpen() { ADM.open = true; ADM.conf = null; ADM.show = ''; admLoad(); }
function admClose() { ADM.open = false; ADM.conf = null; admRender(); }
function admRender() {
  const root = $('#adm-root'); if (!ADM.open) { root.innerHTML = ''; return; }
  const me = store.user && store.user.id; const U = ADM.users || [], G = ADM.shared || [];
  const tab = (k, l, n) => `<button type="button" class="adm-tab" data-adm="tab" data-v="${k}" aria-pressed="${ADM.tab === k}">${l}${n != null ? ` <em>${n}</em>` : ''}</button>`;
  let body = '';
  if (ADM.err) body = `<p class="adm-err">${esc(ADM.err)}</p>`;
  else if (!ADM.users) body = '<p class="adm-note">Lädt …</p>';
  else if (ADM.tab === 'konten') {
    const tot = U.reduce((a, u) => a + (u.n_sheets || 0), 0);
    body = `<p class="adm-note">${U.length} Konten · ${tot} Blätter · ${U.filter(u => u.banned).length} gesperrt. Inhalte der Blätter sind hier bewusst nicht einsehbar, nur Titel und Zahlen.</p>
    <div class="adm-wrap"><table class="adm-t"><thead><tr><th>Konto</th><th>Angelegt</th><th>Zuletzt angemeldet</th><th class="n">Blätter</th><th class="n">Geteilt</th><th class="n">Digital</th><th>Zuletzt bearbeitet</th><th></th></tr></thead><tbody>
    ${U.map(u => { const self = u.id === me, prot = self || u.is_admin; const c = ADM.conf && ADM.conf.id === u.id ? ADM.conf : null;
      const T = ADM.titles[u.id];
      return `<tr class="${u.banned ? 'ban' : ''}"><td><b>${esc(u.email || '(ohne E-Mail)')}</b>${u.is_admin ? ' <span class="adm-b adm-b-a">Admin</span>' : ''}${self ? ' <span class="adm-b">Du</span>' : ''}${u.banned ? ' <span class="adm-b adm-b-x">gesperrt</span>' : ''}</td>
      <td>${admDate(u.created_at)}</td><td>${admDate(u.last_sign_in_at, 1)}</td><td class="n">${u.n_sheets}</td><td class="n">${u.n_shared}</td><td class="n">${u.n_digital}</td><td>${admDate(u.last_edit, 1)}</td>
      <td class="adm-a">${u.n_sheets ? `<button type="button" class="link" data-adm="titles" data-id="${u.id}">${ADM.show === u.id ? 'Titel ausblenden' : 'Titel'}</button>` : ''}${prot ? '' : `<button type="button" class="link" data-adm="ban" data-id="${u.id}" data-v="${u.banned ? 0 : 1}">${u.banned ? 'Entsperren' : 'Sperren'}</button><button type="button" class="link danger" data-adm="del" data-id="${u.id}">Löschen</button>`}</td></tr>
      ${ADM.show === u.id ? `<tr class="adm-sub"><td colspan="8">${!T ? 'Lädt …' : !T.length ? 'Keine Blätter.' : `<ul class="adm-ti">${T.map(x => `<li><span>${esc(x.title || 'Ohne Titel')}${x.nr ? ` <small>AB ${esc(x.nr)}</small>` : ''}</span><small>${esc((KLASSEN.find(k => k.id === x.klasse) || {}).label || '')}${(KLASSEN.find(k => k.id === x.klasse) || {}).label ? ' · ' : ''}${admDate(x.updated_at)}</small></li>`).join('')}</ul>`}</td></tr>` : ''}
      ${c ? `<tr class="adm-sub adm-conf"><td colspan="8"><b>Konto ${esc(u.email)} endgültig löschen?</b> Dabei verschwinden auch ${u.n_sheets} Blätter, ${u.n_shared} geteilte Stunden und ${u.n_digital} digitale Fassungen. Das lässt sich nicht rückgängig machen.<div class="adm-cr"><input class="inp" type="text" id="adm-conf-in" placeholder="Zur Bestätigung die E-Mail eintippen" autocomplete="off" value="${esc(c.typed || '')}"><button type="button" class="btn danger" data-adm="del-yes" data-id="${u.id}"${(c.typed || '').trim().toLowerCase() === String(u.email || '').toLowerCase() ? '' : ' disabled'}>Endgültig löschen</button><button type="button" class="btn" data-adm="no">Abbrechen</button></div></td></tr>` : ''}`; }).join('')}
    </tbody></table></div>
    <p class="adm-note">Gesperrte Konten können sich nicht mehr anmelden; ihre Blätter bleiben erhalten. Dein eigenes Konto und andere Admin-Konten lassen sich hier weder sperren noch löschen.</p>`;
  } else {
    body = !G.length ? '<p class="adm-note">Es gibt keine geteilten Stunden.</p>' : `<div class="adm-wrap"><table class="adm-t"><thead><tr><th>Stunde</th><th>Fach · Klasse</th><th>Von</th><th>Geteilt</th><th></th></tr></thead><tbody>
    ${G.map(g => { const c = ADM.conf && ADM.conf.sid === g.id; return `<tr><td><b>${esc(g.title || 'Ohne Titel')}</b>${g.beschreibung ? `<small class="adm-d">${esc(g.beschreibung)}</small>` : ''}</td><td>${esc((FAECHER[g.fach] && FAECHER[g.fach].label) || g.fach || 'Deutsch')}${g.klasse ? ' · ' + esc(g.klasse) : ''}</td><td>${esc(g.autor || '–')}<small class="adm-d">${esc(g.email || '')}</small></td><td>${admDate(g.updated_at)}</td>
      <td class="adm-a">${c ? `<span class="adm-q">Wirklich entfernen?</span><button type="button" class="link danger" data-adm="sdel-yes" data-id="${esc(g.id)}">Ja, entfernen</button><button type="button" class="link" data-adm="no">Nein</button>` : `<button type="button" class="link danger" data-adm="sdel" data-id="${esc(g.id)}">Entfernen</button>`}</td></tr>`; }).join('')}
    </tbody></table></div><p class="adm-note">Entfernen nimmt die Stunde aus „Geteilte Stunden“. Das Original-Blatt im Konto der Person bleibt unberührt.</p>`;
  }
  const keep = document.activeElement && document.activeElement.id === 'adm-conf-in' ? document.activeElement.selectionStart : null;
  root.innerHTML = `<div class="adm-ov" data-adm="bg"></div><section class="adm" role="dialog" aria-modal="true" aria-label="Adminbereich"><header class="adm-h"><h2>Adminbereich</h2><div class="adm-tabs" role="group">${tab('konten', 'Konten', ADM.users ? ADM.users.length : null)}${tab('geteilt', 'Geteilte Stunden', ADM.shared ? ADM.shared.length : null)}</div><button type="button" class="link" data-adm="reload"${ADM.busy ? ' disabled' : ''}>Aktualisieren</button><button type="button" class="ib" data-adm="x" aria-label="Schließen">${I.x}</button></header><div class="adm-body">${body}</div></section>`;
  if (keep != null) { const i = $('#adm-conf-in'); if (i) { i.focus(); try { i.setSelectionRange(keep, keep); } catch {} } }
}
function admInit() {
  const root = $('#adm-root');
  document.addEventListener('input', e => { if (e.target.id !== 'sp-q') return; const q = e.target.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let any = 0;
    document.querySelectorAll('#dlg-root .sp-g').forEach(g => { let n = 0; g.querySelectorAll('li').forEach(li => { const on = q.every(w => li.dataset.q.includes(w)); li.hidden = !on; if (on) n++; }); g.hidden = !n; any += n; });
    const no = document.querySelector('#dlg-root .sp-none'); if (no) no.hidden = !!any; });
  root.addEventListener('input', e => { if (e.target.id === 'adm-conf-in' && ADM.conf) { ADM.conf.typed = e.target.value; admRender(); } });
  document.addEventListener('keydown', e => { if (ADM.open && e.key === 'Escape') { e.stopPropagation(); if (ADM.conf) { ADM.conf = null; admRender(); } else admClose(); } });
  root.addEventListener('click', async e => {
    const t = e.target.closest('[data-adm]'); if (!t) return; const a = t.dataset.adm, id = t.dataset.id;
    if (a === 'x' || a === 'bg') { admClose(); return; }
    if (a === 'tab') { ADM.tab = t.dataset.v; ADM.conf = null; admRender(); return; }
    if (a === 'reload') { admLoad(); return; }
    if (a === 'no') { ADM.conf = null; admRender(); return; }
    if (a === 'titles') { if (ADM.show === id) { ADM.show = ''; admRender(); return; } ADM.show = id; admRender(); try { ADM.titles[id] = await admRpc('ab_admin_titles', { uid: id }) || []; } catch { ADM.titles[id] = []; toast('Titel ließen sich nicht laden.'); } admRender(); return; }
    if (a === 'del') { ADM.conf = { id, typed: '' }; admRender(); const i = $('#adm-conf-in'); if (i) i.focus(); return; }
    if (a === 'sdel') { ADM.conf = { sid: id }; admRender(); return; }
    try {
      if (a === 'ban') { const on = t.dataset.v === '1'; await admRpc('ab_admin_ban', { uid: id, sperren: on }); toast(on ? 'Konto gesperrt.' : 'Konto entsperrt.'); }
      if (a === 'del-yes') { t.disabled = true; await admRpc('ab_admin_delete_user', { uid: id }); ADM.conf = null; toast('Konto gelöscht.'); }
      if (a === 'sdel-yes') { await admRpc('ab_admin_shared_delete', { sid: id }); ADM.conf = null; toast('Geteilte Stunde entfernt.'); try { state.shared = await backend.shareList(); } catch {} }
    } catch (err) { toast((err && err.message) || 'Das hat nicht geklappt.'); }
    admLoad();
  });
}

/* ---------- Meine Blätter ---------- */
function renderLib() {
  const root = $('#lib-root');
  if (!state.libOpen) { root.innerHTML = ''; return; }
  const k = KL(state.klasse);
  const q = state.libQuery.trim().toLowerCase();
  let acct;
  if (backend && backend.kind === 'supabase') { admCheck(); acct = `<span>Online gespeichert für <b>${esc(store.user && store.user.email || '')}</b></span>${ADM.is ? '<button class="link adm-link" type="button" data-act="admin-open">Adminbereich</button>' : ''}<button class="link" type="button" data-act="logout">Abmelden</button>`; }
  else if (backend && backend.kind === 'claude') acct = '<span>Deine Blätter liegen in deinem claude.ai-Konto und sind nur für dich sichtbar.</span>';
  else if (store.sb) acct = '<span>Deine Blätter liegen nur in diesem Browser.</span><button class="link" type="button" data-act="login">Anmelden für die Online-Ablage</button>';
  else acct = '<span>Deine Blätter liegen nur in diesem Browser. Sichere sie ab und zu als Datei.</span>';
  const nLocal = backend && backend.kind === 'supabase' ? Object.keys(localLib()).length : 0;
  const keep = document.activeElement && document.activeElement.id === 'lib-q';
  const oldList = root.querySelector('.lib-list'); const scroll = oldList ? oldList.scrollTop : 0;
  root.innerHTML = `<div class="scrim" data-act="lib-close"></div><aside class="drawer" role="dialog" aria-label="Meine Stunden">
    <div class="drawer-h"><div class="dh"><h2>Meine Stunden</h2><span>${esc(k.label)}</span></div><button class="ib" type="button" data-act="lib-close" title="Schließen">${I.x}</button></div>
    <div class="acct">${acct}</div>
    <div class="lib-tabs" role="tablist" aria-label="Stunden"><button type="button" role="tab" data-act="lib-tab" data-v="mine" aria-selected="${state.libTab !== 'shared'}">Meine Stunden</button><button type="button" role="tab" data-act="lib-tab" data-v="shared" aria-selected="${state.libTab === 'shared'}">Geteilte Stunden${state.shared && sharedVis().length ? ` <em>${sharedVis().length}</em>` : ''}</button></div>
    ${state.libTab === 'shared' ? `<div class="lib-list share-list">${sharedListHTML()}</div>` : `
    ${nLocal ? `<div class="notice"><span>${nLocal} ${nLocal === 1 ? 'Blatt liegt' : 'Blätter liegen'} noch nur in diesem Browser.</span><button class="link" type="button" data-act="lib-migrate">Online übernehmen</button></div>` : ''}
    <div class="row"><button class="btn primary" type="button" data-act="lib-new">Neue Stunde</button>${k.id === 'gk' ? '<button class="btn" type="button" data-act="lib-example">Beispielblatt</button>' : ''}<button class="btn lib-fadd" type="button" data-act="lib-fnew">${FOLDER_SVG}Neuer Ordner</button><button class="btn x-pro" type="button" data-act="lib-fnplan">${RP_SVG}Neue Reihe</button></div>
    <div class="row lib-tools"><input class="inp" id="lib-q" type="search" placeholder="Suchen in Titeln und Inhalten" value="${esc(state.libQuery)}" aria-label="Blätter durchsuchen" style="flex:1"><select class="inp lib-sort" id="lib-sort" aria-label="Sortierung" title="Sortierung">${LIB_SORT.map(([v, t]) => `<option value="${v}"${libSort() === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
    ${state.fNew ? '<div class="lib-fnew">' + FOLDER_SVG + '<input class="inp" id="lib-fnew" type="text" maxlength="60" placeholder="Name des Ordners, z. B. Lyrik" aria-label="Name des neuen Ordners"><button class="btn primary" type="button" data-act="lib-fnew-ok">Anlegen</button><button class="btn" type="button" data-act="lib-fnew-no">Abbrechen</button></div>' : ''}
    <div class="lib-list">${libListHTML(k, q)}</div>`}
    <div class="drawer-foot"><button class="link x-pro" type="button" data-act="lib-krlp">Standards der Klasse</button><button class="link" type="button" data-act="backup">Alle Blätter sichern (.json)</button><button class="link" type="button" data-act="restore">Sicherung oder Datei laden</button><span class="copy-s">LehrWerk · © 2026 Moritz Bauer</span></div></aside>`;
  const nl = root.querySelector('.lib-list'); if (nl) nl.scrollTop = scroll;
  if (keep) { const i = $('#lib-q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  else if (state.fNew) { const i = $('#lib-fnew'); if (i) i.focus(); }
  else if (state.fEdit) { const i = root.querySelector('.lib-fren'); if (i) { i.focus(); i.select(); } }
}
async function onLibClick(e) {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const item = a.closest('[data-id]'); const id = item && item.dataset.id;
  const closeLib = () => { state.libOpen = false; state.confirmDel = null; state.fNew = false; state.fEdit = state.fMenu = state.fDel = state.moveOpen = null; renderLib(); };
  const fid = a.closest('[data-fid]') ? a.closest('[data-fid]').dataset.fid : '';
  switch (a.dataset.act) {
    case 'lib-fnew': state.fNew = true; state.fEdit = state.fMenu = state.fDel = null; renderLib(); break;
    case 'lib-fnew-ok': if (!newFolder(($('#lib-fnew') || {}).value)) { const i = $('#lib-fnew'); if (i) i.focus(); } break;
    case 'lib-fnew-no': state.fNew = false; renderLib(); break;
    case 'lib-ftoggle': if (fClosed.has(fid)) fClosed.delete(fid); else fClosed.add(fid); saveFClosed(); renderLib(); break;
    case 'lib-fmenu': state.fMenu = state.fMenu === fid ? null : fid; state.fDel = null; renderLib(); break;
    case 'lib-fren': state.fEdit = fid; state.fMenu = null; renderLib(); break;
    case 'lib-frlp': state.fMenu = null; renderLib(); openRlpDlg('folder', fid); break;
    case 'lib-fplan': rpOpen(fid); break;
    case 'lib-fnplan': rpNeu(); break;
    case 'lib-fmappe': state.fMenu = null; renderLib(); openMappeDlg(fid); break;
    case 'lib-krlp': openRlpDlg('klasse'); break;
    case 'lib-fren-ok': { const i = a.parentNode.querySelector('.lib-fren'); const f = state.prefs.folders.find(x => x.id === fid); const v = i ? i.value.trim().slice(0, 60) : ''; if (f && v) { f.name = v; savePrefs(); } state.fEdit = null; renderLib(); break; }
    case 'lib-fup': stepFolder(fid, -1); break;
    case 'lib-fdown': stepFolder(fid, 1); break;
    case 'lib-fdel': state.fDel = fid; state.fMenu = null; renderLib(); break;
    case 'lib-fdel-no': state.fDel = null; renderLib(); break;
    case 'lib-fdel-yes': {
      const f = state.prefs.folders.find(x => x.id === fid);
      state.prefs.folders = state.prefs.folders.filter(x => x.id !== fid);
      Object.keys(state.prefs.place).forEach(sid => { if (state.prefs.place[sid] === fid) delete state.prefs.place[sid]; });
      delete state.prefs.order[fid]; rpDrop(fid); fClosed.delete(fid); saveFClosed(); state.fDel = null; savePrefs(); renderLib();
      if (f) toast(`Ordner „${f.name}“ gelöscht`);
      break;
    }
    case 'lib-move': state.moveOpen = state.moveOpen === id && state.moveMode !== 'copy' ? null : id; state.moveMode = 'move'; renderLib(); break;
    case 'lib-copy':
      if (KLASSEN.length > 1) { state.moveOpen = state.moveOpen === id && state.moveMode === 'copy' ? null : id; state.moveMode = 'copy'; renderLib(); break; }
      a.dataset.kl = KL(state.klasse).id; // nur eine Klasse: gleich kopieren
      // fallthrough
    case 'lib-tab': state.libTab = a.dataset.v === 'shared' ? 'shared' : 'mine'; renderLib(); if (state.libTab === 'shared') shareLoad(); break;
    case 'share-reload': state.shared = null; renderLib(); shareLoad(true); break;
    case 'share-take': { const it = a.closest('[data-sid]'); if (it) shareTake(it.dataset.sid); break; }
    case 'share-edit': { const it = a.closest('[data-sid]'); const x = it && (state.shared || []).find(y => y.id === it.dataset.sid); if (x) { if (!state.lib.some(dd => dd.id === x.sheetId)) { toast('Die Original-Stunde liegt nicht mehr in deinen Stunden. Du kannst die geteilte Fassung trotzdem zurückziehen.'); } openShare(x.sheetId); } break; }
    case 'lib-share': if (id) { closeLib(); openSharePick(id); } break;
    case 'share-fx': state.shareF = { stufe: '', cat: '' }; renderLib(); break;
    case 'lib-copy-to':
      if (!id) break;
      if (a.dataset.kl && a.dataset.kl !== KL(state.klasse).id) { libToKlasse(id, a.dataset.kl, true); break; }
      state.moveOpen = null; closeLib();
      try {
        const src = await backend.load(id); if (!src) throw new Error('fehlt');
        const c = normalizeSheet(src); c.id = 'ab-' + uid(); c.example = false; c.meta.title = (c.meta.title || 'Ohne Titel') + ' (Kopie)';
        const fo = folderOf(id, c.klasse); if (fo) { setPlace(c.id, fo); savePrefs(); }
        openSheet(c); saveNow();
      } catch { toast('Kopieren hat nicht geklappt. Bitte erneut versuchen.'); }
      break;
    case 'lib-move-kl': if (id && a.dataset.kl) libToKlasse(id, a.dataset.kl, false); break;
    case 'lib-move-to': if (id) moveSheetTo(id, a.dataset.fid || ''); break;
    case 'lib-close': closeLib(); break;
    case 'lib-new': openNew(); break;
    case 'lib-example': closeLib(); openSheet(exampleSheet()); break;
    case 'lib-open-sheet': if (id) { closeLib(); await openById(id); if (isNarrow()) setView(state.area === 'start' ? 'edit' : 'preview'); } break;
    case 'lib-dup':
      if (!id) break;
      closeLib();
      try {
        const src = await backend.load(id); if (!src) throw new Error('fehlt');
        const c = normalizeSheet(src); c.id = 'ab-' + uid(); c.example = false; c.meta.title = (c.meta.title || 'Ohne Titel') + ' (Kopie)';
        const fo = folderOf(id, c.klasse); if (fo) { setPlace(c.id, fo); savePrefs(); }
        openSheet(c); saveNow();
      } catch { toast('Duplizieren hat nicht geklappt. Bitte erneut versuchen.'); }
      break;
    case 'lib-del': state.confirmDel = id; renderLib(); break;
    case 'lib-del-no': state.confirmDel = null; renderLib(); break;
    case 'lib-del-yes': deleteSheet(id); break;
    case 'login': closeLib(); openDlg('login'); break;
    case 'admin-open': closeLib(); admOpen(); break;
    case 'logout': closeLib(); if (savePending) saveNow(); await saveChain; try { await store.sb.auth.signOut({ scope: 'local' }); } catch {} try { localStorage.removeItem(LS_OFFUSER); indexedDB.deleteDatabase('abw-offline'); } catch {} break;
    case 'lib-migrate': migrateLocal(); break;
    case 'backup': exportBackup(); break;
    case 'restore': $('#import-file').click(); break;
  }
}

/* ---------- Anmeldung (nur mit Supabase) ---------- */
function authMsg(err) {
  const m = String((err && (err.message || err.error_description)) || err || ''); const c = err && err.code;
  if (c === 'invalid_credentials' || /invalid login credentials/i.test(m)) return 'E-Mail oder Passwort stimmt nicht.';
  if (c === 'email_not_confirmed' || /email not confirmed/i.test(m)) return 'Bitte bestätige zuerst deine E-Mail-Adresse über den Link in der Bestätigungsmail.';
  if (c === 'user_already_exists' || /already (been )?registered/i.test(m)) return 'Für diese E-Mail gibt es schon ein Konto. Bitte melde dich an.';
  if (c === 'weak_password' || /password should|at least 6/i.test(m)) return 'Das Passwort ist zu kurz oder zu einfach (mindestens 6 Zeichen).';
  if (/rate limit|too many/i.test(m) || /rate_limit/.test(c || '')) return 'Zu viele Versuche. Bitte in ein paar Minuten erneut versuchen.';
  if (c === 'signup_disabled' || /signups? not allowed|signup is disabled/i.test(m)) return 'Neue Konten legt die Person an, die dieses LehrWerk betreut. Du bekommst dann E-Mail und Passwort zum Anmelden.';
  if (c === 'email_address_not_authorized' || /not authorized/i.test(m)) return 'Die Bestätigungsmail kann an diese Adresse noch nicht verschickt werden. Bitte bei der Person melden, die diese AB-Werkstatt betreut.';
  if (c === 'over_email_send_rate_limit' || /email rate limit/i.test(m)) return 'Gerade wurden zu viele Mails verschickt. Bitte in einer Stunde erneut versuchen.';
  if (/failed to fetch|network|load failed/i.test(m)) return 'Keine Verbindung zum Server. Bitte die Internetverbindung prüfen.';
  return 'Das hat nicht geklappt: ' + m;
}
/* Anmeldung ist Pflicht: solange Online-Ablage verfügbar und niemand angemeldet ist, bleibt nur das Anmeldefenster */
const loginForced = () => !!(store.sb && !store.user && backend && backend.kind === 'local');
function openDlg(mode) { if (!store.sb) return; state.dlg = { mode, email: (state.dlg && state.dlg.email) || '' }; renderDlg(); }
function closeDlg() { const d = state.dlg; if (d && ((d.mode === 'klassen' && d.setup) || (d.mode === 'umf' && d.then === 'setup'))) return; if (d && d.mode === 'login' && loginForced()) return; if (d && d.mode === 'ocr') { ocrRun++; ocrStop(); if (d.url) URL.revokeObjectURL(d.url); } if (d && d.mode === 'dg') dgRead(); if (d && d.mode === 'out' && !d.done && d.orig) { state.dlg = null; outApply(d.orig); renderOut(); } state.dlg = null; renderDlg(); if (d && d.mode === 'login') setTimeout(() => maybeSetup(true), 0); }
/* ---------- Geändert auf einem anderen Gerät ---------- */
function conflictHTML() {
  const t = new Date(state.dlg.remote).toLocaleString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  return `<h2 id="dlg-t">Auf einem anderen Gerät geändert</h2>
    <p>„${esc(state.sheet.meta.title || 'Ohne Titel')}“ wurde inzwischen woanders gespeichert (${esc(t)}). Deine Änderungen hier sind noch nicht gespeichert. Was soll gelten?</p>
    <div class="cf-opts">
      <button type="button" class="tpl" data-act="cf-theirs"><span><b>Neuere Fassung laden</b><span>Die Änderungen vom anderen Gerät übernehmen. Was du hier geändert hast, verfällt.</span></span></button>
      <button type="button" class="tpl" data-act="cf-both"><span><b>Beide behalten</b><span>Deine Fassung wird als Kopie gespeichert, das Blatt behält die Änderungen vom anderen Gerät.</span></span></button>
      <button type="button" class="tpl" data-act="cf-mine"><span><b>Meine Fassung behalten</b><span>Deine Fassung überschreibt die Änderungen vom anderen Gerät.</span></span></button>
    </div>`;
}
async function conflictResolve(how) {
  const sh = state.sheet; const remote = state.conflict && state.conflict.remote; state.dlg = null; renderDlg();
  if (how === 'mine') { state.conflict = null; if (state.base) state.base.stamp = remote || Date.now(); await saveNow(); toast('Ihre Fassung ist gespeichert.'); return; }
  let theirs = null; try { theirs = await backend.load(sh.id); } catch {}
  if (how === 'both') {
    const c = clone(sh); c.id = 'ab-' + uid(); c.meta.title = (c.meta.title || 'Ohne Titel') + ' (Kopie)'; c.updatedAt = Date.now(); c.example = false;
    try { await backend.save(c); upsertLib(entryOf(c)); const fo = folderOf(sh.id, sh.klasse); if (fo) { setPlace(c.id, fo); savePrefs(); } } catch { toast('Die Kopie konnte nicht gespeichert werden.'); return; }
  }
  savePending = false; clearTimeout(saveTimer); state.conflict = null;
  if (theirs) openSheet(theirs, { keepArea: true }); else idleStatus();
  toast(how === 'both' ? 'Deine Fassung liegt jetzt als Kopie in „Meine Stunden“.' : 'Die neuere Fassung ist geladen.');
}
// Beim Zurückkehren zur Seite: neuere Fassung still übernehmen, wenn hier nichts Ungespeichertes ist
let lastStampCheck = 0;
async function checkRemote() {
  const b = backend; const sh = state.sheet;
  if (!b || !b.stamp || !sh || sh.example || state.conflict || state.dlg || Date.now() - lastStampCheck < 4000 || !state.base || state.base.id !== sh.id) return;
  lastStampCheck = Date.now();
  let r = null; try { r = await b.stamp(sh.id); } catch { return; }
  if (!r || r <= state.base.stamp + 500 || state.sheet !== sh) return;
  if (savePending) { saveNow(); return; }
  let theirs = null; try { theirs = await b.load(sh.id); } catch {}
  if (theirs && state.sheet === sh && !savePending) { openSheet(theirs, { keepArea: true }); toast('Neuere Fassung von einem anderen Gerät geladen.'); }
  try { await refreshLib(); } catch {}
}

/* ---------- Hilfe und Tipps ---------- */
const HELP = [
  ['Überblick', [
    ['„+ Baustein hinzufügen“ oder Strg+K', 'zeigt alle Bausteine mit Suche: Material, Aufgaben, Unterrichtsschritte, Tafelbild, A4- und A3-Vorlagen, Exit-Ticket, Gespeichertes aus der Sammlung. Tippen filtert, Enter fügt den ersten Treffer ein; der Baustein landet in seinem Bereich.'],
    ['Aufgaben', 'Offen ist nur die Aufgabe, an der du gerade arbeitest. Die anderen stehen als Zeile da, ein Klick öffnet sie.'],
    ['„Mehr“ an der Aufgabe', 'Dahinter liegen Erwartung, Tipps, Antwortfeld, Operator, Phase, Gruppe, Etikett, Standards und „Nur auf der Folie“, dazu Verschieben und Entfernen. Was schon eingetragen ist, steht kurz daneben. Lässt du „Mehr“ offen, bleibt es bei allen Aufgaben offen, auch beim nächsten Mal. Überschrift, Zeit, Timer, Wahlaufgabe und arbeitsteilig stehen darunter am ganzen Baustein. „Alle Optionen“ über den Karten zeigt immer alles.'],
    ['Zahnrad oben', 'Einstellungen an einem Ort: Kurs und Anrede, Arbeitsblatt (Namensfeld, AFB …), Aussehen (Design, Farbe, Papier), Präsentation (Phasenleiste) und App (Basis oder Experte, Ansicht).'],
    ['Ausgeben', 'links wählen, was ausgegeben wird (auch „Ganze Stunde“ als Ordner), rechts Format und Fassung.']]],
  ['Direkt auf dem Blatt', [
    ['Ein Klick', 'wählt den Baustein aus und öffnet links seine Einstellungen.'],
    ['Neuer Baustein', 'Er ist gleich zum Schreiben offen: einfügen und lostippen.'],
    ['Doppelklick auf einen Text', 'schreibt genau dort: Titel, Thema, Aufgabe, Tabelle, Zitat, Infokasten, Überschrift, Material, Quelle und Fußnoten. Im selben Baustein kommst du danach mit einem Klick weiter, Tab springt zum nächsten Text, Esc beendet das Schreiben. Links zeigt die Zeile mit dem Stift den Anfang des Textes; ein Klick darauf öffnet ihn ebenfalls.'],
    ['Baustein ziehen', 'mit der Maus packen, auch mitten im Text, und an die neue Stelle ziehen. Die anderen Bausteine machen Platz, das Mausrad scrollt weiter, Esc legt den Baustein zurück. Du kannst auch eine Karte von links aufs Blatt ziehen.'],
    ['Doppelklick in eine Tabelle', 'öffnet die Zelle, die nächste danach ein Klick. Tab und Pfeiltasten springen weiter, Enter geht eine Zeile tiefer, Tab in der letzten Zelle hängt eine Zeile an. Über der Tabelle fügst du Zeilen, Spalten und eine Kopfzeile ein. In der Lehrerfassung schreibst du in leere Zellen die Erwartung.'],
    ['Spaltengrenze oder Zeilenrand ziehen', 'macht Spalten breiter und Zeilen höher.'],
    ['Tabelle oder Liste einfügen', 'aus Word, Excel oder dem Netz: Zelle mit Doppelklick öffnen und einfügen. Fehlende Zeilen und Spalten kommen dazu, eine Liste läuft die Spalte hinunter.'],
    ['Wort oder Phrase erklären', 'Doppelklick auf das Wort im Material oder Infokasten: Es ist dann markiert, und darüber steht „Erklären“. Für eine Phrase markierst du die Wörter mit der Maus. Erklärung eintippen, Enter, fertig ist die Fußnote, und du bist wieder im Text beim nächsten Wort.'],
    ['Erklärung ändern', 'Doppelklick auf die Fußnote. Oder das Wort noch einmal markieren und „Erklären“ wählen, dort lässt sie sich auch entfernen. Mit „+ Wort“ holst du im Fenster Nachbarwörter dazu; ein Klick auf das erste oder letzte Wort lässt es wieder weg.'],
    ['Vorschläge zum Glossieren', 'unterstreichen seltene Wörter orange, auch beim Schreiben. Einschalten über „Aa“ in der kleinen Leiste am Material oder mit Strg+K.'],
    ['Zeilennummer anklicken', 'ergibt eine Zeilenangabe für die Aufgabe.']]],
  ['Häufige Fragen', [
    ['Auf Seite 2 stehen nur noch ein paar Zeilen. Was tun?', 'Über der Vorschau erscheint dann „Auf 1 Seite einpassen“. LehrWerk nimmt zuerst engere Abstände, dann eine etwas kleinere Schrift (nie unter 9,5 pt, in der Mittelstufe 10 pt) und erst danach Schreibplatz. Der Knopf kommt nur, wenn es klappt; „Rückgängig“ stellt alles wieder her.'],
    ['Was zeigt der „Didaktische Blick“?', 'Er steht unter den Karten: Anforderungsbereich je Aufgabe, verplante Zeit und Hinweise, etwa auf eine fehlende Sicherung oder zu wenig Lesezeit. Es sind Anregungen, keine Fehler. Mit × blendest du einen Hinweis für dieses Blatt aus. Verweise ins Leere, etwa auf ein M3, das es nicht gibt, stehen unter „Noch offen“.'],
    ['Wo finde ich in „Basis“ Schriftart, Erwartung oder Nummer?', 'Einen Klick tiefer. An der Aufgabenkarte unter ⋯: „Erwartungen eintragen“ und „Überschrift, Zeit, Wahlaufgabe …“. Am Material unten in der Karte: Nummer und Text aus Foto oder PDF. Schrift und Größe: am Rechner über den Pinsel „Gestaltung“ am Material, auf dem Handy am Material unter „Gestaltung“, auf dem Tablet hochkant über „Mehr …“ am Schreibfenster. Suche und große Vorschau stehen hinter den drei Punkten oben. Was du benutzt, bleibt danach sichtbar: Sobald eine Erwartung eingetragen ist, erscheint über der Vorschau auch „Lehrerfassung“. Die Liste „Noch offen“ gibt es nur in „Experte“; Hinweise kommen in „Basis“ vor dem Ausgeben.'],
    ['Wo sind die Textfelder links geblieben?', 'Am Rechner schreibst du jetzt nur noch auf dem Blatt, links stehen die Einstellungen. So gibt es jeden Text nur einmal. Wer lieber links tippt: Einstellungen → App → „Textfelder zusätzlich links zeigen“ (oder Strg+K, „Textfelder“). Auf dem Handy, in der Präsentation und bei Zuordnen, Chat und Formulierungshilfen schreibst du wie bisher in den Karten.'],
    ['Warum schreibt ein einfacher Klick nicht mehr?', 'So landest du nicht aus Versehen im Text, wenn du einen Baustein nur auswählen oder ziehen willst. Überall gilt: Klick wählt aus, Doppelklick schreibt, Ziehen verschiebt.'],
    ['Wie erkläre ich mehrere Wörter zusammen?', 'Text mit Doppelklick öffnen, die Wörter markieren, „Erklären“. Unten auf dem Blatt steht dann „Phrase: Erklärung“.'],
    ['Wo ist der Schalter „Glossieren“?', 'Den gibt es nicht mehr. Nach jeder Erklärung bist du wieder im Text: nächstes Wort doppelt anklicken, „Erklären“, weiter.'],
    ['Wohin sind die Zeilennummern beim Schreiben?', 'Sie pausieren, solange du im Material schreibst, und sind danach neu gezählt wieder da. Zeilenangaben in den Aufgaben wandern mit.'],
    ['Ich ändere den Text. Was wird aus den Erklärungen?', 'Sie bleiben am Wort, auch wenn davor Text dazukommt oder du einen Tippfehler im Wort korrigierst. Löschst du das Wort, bleibt die Erklärung in der Materialkarte stehen, bis du sie entfernst.'],
    ['Wie verschiebe ich ein langes Material?', 'Irgendwo anfassen und ziehen. Beim Ziehen klappt es zusammen und faltet sich beim Loslassen wieder auf. Am oberen und unteren Rand scrollt die Vorschau von selbst.'],
    ['Ich habe etwas falsch verschoben.', 'Strg+Z oder der Pfeil oben holt die alte Reihenfolge zurück.'],
    ['Wie geht das auf Tablet und Handy?', 'Auf dem Tablet schreibst du mit einem Doppeltipp auf den Text. Auf dem Handy öffnet ein Tipp in der Vorschau den Baustein von unten, unter „Bearbeiten“ füllt er den Bildschirm: Dort schreibst und erklärst du (Wort markieren, dann „Erklären“). Zwei Finger vergrößern das Blatt. Bausteine verschiebst du über ⋯.']]],
  ['Bausteine', [
    ['„+ Neue Stunde“ oben', 'fragt Klasse, Vorlage, Nummer, Titel, Thema, Papier und Ordner ab und öffnet danach gleich den ersten Text.'],
    ['„+“ zwischen zwei Karten', 'fügt einen Baustein genau dort ein.'],
    ['Kopfzeile einer Karte anklicken', 'öffnet die Karte und schließt die anderen. Alle auf einmal: Strg+K, dann „Alle Karten aufklappen“.'],
    ['Kopfzeile einer Karte ziehen', 'sortiert die Bausteine um. Genauso direkt auf dem Blatt.'],
    ['⋯ an einer Karte', 'Duplizieren, Löschen, Gruppe A/B, in die Sammlung speichern.'],
    ['Tabelle: Spaltenbreite', 'Auf dem Blatt die Spaltengrenze ziehen. In der Karte die Griffe auf dem Lineal über der Tabelle ziehen, oder einen Griff anklicken und die Pfeiltasten nutzen (mit Umschalt in 5er-Schritten). „gleich breit“ setzt zurück.'],
    ['Tabelle: Ankreuzfelder', 'Unter „Ankreuzfelder“ Spalten wählen: leere Zellen bekommen ein Kästchen. Einzelne Kästchen mit [ ] in einer Zelle, angekreuzt mit [x]. Eine fertige Selbsteinschätzung liegt in der Sammlung.'],
    ['Baustein in der Vorschau anklicken', 'öffnet die passende Karte. Ein Doppelklick auf einen Text schreibt direkt auf dem Blatt.']]],
  ['Material und Gedicht', [
    ['Wörter und Phrasen erklären', 'Wort oder Phrase markieren, dann „Erklären“. Mehr dazu oben unter „Direkt auf dem Blatt“.'],
    ['Zeilennummer in der Vorschau anklicken', 'ergibt eine Zeilenangabe; eine zweite Nummer macht daraus einen Bereich (Z. 3–5). „Einfügen“ setzt sie in die zuletzt bearbeitete Aufgabe.'],
    ['Text aus einem PDF einfügen', 'Zeilenumbrüche, Trennstriche und Zeilennummern werden entfernt. Strg+Umschalt+V behält die Zeilen.'],
    ['Enter / Leerzeile', 'neue Zeile / neuer Absatz.'],
    ['Spalten, Formatierung', 'zweispaltig, Schrift, Größe, Zeilenabstand, Notizrand.']]],
  ['Text formatieren', [
    ['Text markieren', 'zeigt die Leiste mit fett, kursiv, unterstrichen, Marker, Liste und Lücke; im Material und im Infokasten auf dem Blatt auch „Erklären“.'],
    ['Strg+B · Strg+I · Strg+U', 'fett · kursiv · unterstrichen'],
    ['Emojis', 'Windows: Windows-Taste + Punkt · Mac: Ctrl + Cmd + Leertaste · Tablet und Handy: Emoji-Tastatur. Emojis aus Posts (X, Instagram, WhatsApp Web) bleiben beim Einfügen erhalten.'],
    ['Strg+Umschalt+H', 'Textmarker'],
    ['„- “ oder „1. “ am Zeilenanfang', 'beginnt eine Liste; ___ wird eine Lücke zum Ausfüllen.']]],
  ['Digitale Fassung', [
    ['Ausgeben → Digital', 'Das Blatt zum Ausfüllen am Tablet oder Laptop: Lücken, Zuordnen, Ankreuzfelder, Tabellen und Schreibflächen werden ausfüllbar, „Prüfen“ zeigt, was stimmt. Dazu Tipps und ein Antwortfeld je Aufgabe.'],
    ['Online mit QR-Code', 'Mit Anmeldung: „Online stellen“ erzeugt Link und QR-Code (auch groß für den Beamer oder direkt aufs Blatt). Nach Änderungen „Online aktualisieren“, der Link bleibt gleich. „Offline nehmen“ beendet den Zugriff.']]],
  ['Vorhandenes Blatt verwandeln', [
    ['Was heißt Beta?', 'Die Funktion ist noch in Erprobung. Word-Dateien und PDFs gelingen meist sehr gut. Bei Fotos ist etwa jedes dritte Blatt nicht ganz fehlerfrei, meist wegen einzelner Wörter oder Satzzeichen. Vieles davon meldet LehrWerk selbst, aber nicht alles. Sieh das neue Blatt deshalb vor dem Übernehmen kurz durch.'],
    ['Word vor PDF vor Foto', 'Am genauesten wird es mit der Word-Datei (.docx), fast genauso gut mit einem PDF. Ein Foto geht auch, dort liest LehrWerk aber eher einmal ein Wort falsch. Lässt sich der Text im PDF nicht markieren, ist es eingescannt und zählt wie ein Foto.'],
    ['Datei auf die Seite ziehen', 'Word (.docx), PDF oder Foto. Das alte Blatt wird vor deinen Augen zerlegt und im eigenen Design neu gesetzt: Titel, Materialien mit Zeilennummern, Gedichte, Fußnoten, Aufgaben mit Sozialform und Zeit, Kästen, Tabellen, Bilder, Schreiblinien. Weitere Wege: „Stunden“ → „Vorhandenes Blatt verwandeln“ (auf dem Handy oben auf den Titel tippen, dort auch direkt mit der Kamera), Startseite, „Neue Stunde“ und Strg+K. Text aus Word oder Google Docs fügst du im Fenster mit Strg+V ein.'],
    ['Prüfen und ändern', 'Links liegt das alte Blatt mit farbigen Reitern, rechts das neue. Klick auf einen Teil: andere Art wählen, teilen, mit dem Teil darüber verbinden, weglassen oder als Titel nehmen. Strg+Z nimmt das zurück. Klasse und Design wechselst du gleich mit.'],
    ['Selbstkontrolle', 'LehrWerk vergleicht das alte Blatt mit dem neuen. Es meldet sich, wenn etwas auf dem Papier nicht gelesen wurde, Text im neuen Blatt fehlt, eine Aufgabennummer übersprungen ist, ein Satz abbricht oder eine Aufgabe ein Material nennt, das es nicht gibt. Tippe unten auf „Selbstkontrolle“: Du siehst den Ausschnitt vom alten Blatt und kannst den Text gleich nachtragen. Auf dem alten Blatt links ist Übernommenes blass, Vermisstes bleibt schwarz; mit der Maus darüber wird alles wieder kräftig. Ein kurzer eigener Blick bleibt trotzdem sinnvoll.'],
    ['Passt nicht?', 'Das Fähnchen oben packt das alte Blatt, das Ergebnis und deine Notiz in eine PDF-Datei. Damit lässt sich der Fehler nachstellen und beheben. LehrWerk verschickt nichts von selbst. Bitte keine Blätter mit Schülernamen weitergeben.'],
    ['Zeilennummern', 'Alte Zeilennummern werden erkannt und weggelassen: links oder rechts am Rand, in jeder Zeile oder nur alle drei oder fünf, in einer Tabellenspalte, in einem Textfeld oder mitten in kopiertem Text. LehrWerk zählt die Zeilen neu.'],
    ['Zeilenangaben', 'LehrWerk sucht die Stellen vom alten Blatt im neuen Satz: Aus „Z. 12–15“ wird die passende neue Angabe. Was sich nicht zuordnen lässt, wird oben im Hinweis genannt.'],
    ['Übernehmen', 'legt eine neue Stunde an. „Zur offenen Stunde“ hängt das Blatt als weiteres Arbeitsblatt an. Bis dahin ändert sich an deinen Stunden nichts.'],
    ['Eine Seite zu viel?', 'Braucht das neue Blatt mehr Seiten als das alte, passt LehrWerk kleine Überstände von selbst ein. Sonst steht unten „Auf 1 Seite einpassen“: Abstände, Bilder und Zeilenabstand werden enger, die Schrift bleibt gut lesbar. Noch ein Klick darauf setzt das Blatt wieder normal.'],
    ['Fotos', 'Blatt möglichst ganz und bei gutem Licht aufnehmen. Schief, quer oder mit Schatten ist kein Problem, das wird ausgeglichen. Wörter, bei denen die Erkennung unsicher war, sind orange; „Wörter prüfen“ zeigt dir dazu den Ausschnitt aus dem Foto. Mehrere Fotos werden mehrere Seiten.'],
    ['Notizen auf dem Blatt', 'Handschriftliches am Rand, Unterstreichungen und Textmarker kommen nicht mit aufs neue Blatt. Unten steht, wie viele Notizen weggelassen wurden. Soll eine davon doch hinein, tippe sie auf dem alten Blatt an und wähle, was daraus werden soll.'],
    ['Verlesene Wörter', 'Auf Fotos vergleicht LehrWerk jedes Wort mit einer deutschen Wortliste und berichtigt, was eindeutig ist: fehlende Umlautpunkte, zusammengeklebte Wörter, verlorene Punkte und Kommas. Was nicht eindeutig ist, wird orange. Die Wortliste liegt in LehrWerk selbst (Daten: wordfreq von Robyn Speer, CC BY-SA 4.0).'],
    ['Schulbuchseiten und Bildschirmfotos', 'Auch das geht: eine Seite abfotografieren oder einen Screenshot aus dem E-Book nehmen. Zwei Spalten werden nacheinander gelesen, auch wenn ihre Zeilen versetzt stehen. Karikaturen bleiben mit ihren Sprechblasen ein Bild, farbige Aufgabennummern und Teilaufgaben a, b, c werden zu nummerierten Aufgaben. Uhrzeit, Adresszeile und Knöpfe am Rand des Bildschirms fallen weg. Am besten die ganze Seite zeigen und nicht hineinzoomen.'],
    ['Was bleibt auf dem Gerät?', 'Die Datei selbst. Gelesen wird in deinem Browser, ohne KI-Dienst und ohne Hochladen. Erst mit „Übernehmen“ wird das neue Blatt gespeichert wie jede andere Stunde. Beim ersten PDF oder Foto lädt LehrWerk das Leseprogramm aus dem Internet.']]],
  ['Texterkennung', [
    ['Foto oder PDF', 'In der Materialkarte „Text aus Foto oder PDF übernehmen“: Foto einer Buchseite, Screenshot oder PDF wählen, hineinziehen oder einfügen. Der Text kommt bereinigt ins Material (Trennstriche und Zeilennummern entfernt). Ein Bild direkt ins Textfeld einfügen startet die Erkennung ebenfalls.'],
    ['Gut zu wissen', 'Beim ersten Mal wird das deutsche Sprachpaket geladen (einige MB, dafür braucht es Internet). Danach geht es schneller. Bitte den Text immer gegenlesen.']]],
  ['Fächer', [
    ['Fach wechseln', 'Auf die rote Randnotiz neben „LehrWerk“ klicken: Deutsch, Geschichte/Politik oder Biologie. Die Reiter zeigen dann die Klassen dieses Fachs, die Seite bekommt die Farbe des Fachs.'],
    ['Fach einer Klasse', '„+ Klassen“ neben den Reitern. Operatoren, Vorlagen und Formulierungshilfen richten sich nach dem Fach.'],
    ['Quelle, Darstellung', 'In Geschichte/Politik wird ein Material zur Quelle (Q1) oder Darstellung (D1). Bilder bekommen auf Wunsch eine Nummer (M, Q, D) mit Titel.'],
    ['Biologie', 'Bilder als Abbildung nummerieren (Abb. 1), freie Fläche für Zeichnungen und Skizzen (Baustein Schreibfläche, Art „Freie Fläche“).'],
    ['Operatorenübersicht', 'Unter „+ Baustein hinzufügen“ → „Aus der Sammlung“: für Deutsch der IQB-Grundstock, für Geschichte/Politik und Biologie die KMK-Listen mit Erläuterungen.']]],
  ['Aufgaben', [
    ['Enter am Ende einer Aufgabe', 'legt die nächste an, Umschalt+Enter macht eine neue Zeile. Rücktaste in einer leeren Aufgabe löscht sie.'],
    ['Aufgabenliste einfügen', 'Eine nummerierte Liste in eine leere Aufgabe einfügen: Jede Zeile wird eine eigene Aufgabe.'],
    ['„EA 10“ oder „(PA, 15 Min.)“ am Ende', 'setzt Sozialform und Zeit.'],
    ['Antwortfelder', 'Unter der Aufgabe auf „Antwortfeld“: Schreiblinien, Kästchen, freie Fläche, Ankreuzen oder eine kleine Tabelle direkt unter dem Auftrag oder unter a), b), c). „Unter jede Teilaufgabe“ setzt sie überall auf einmal. Ein Klick auf das Feld (links oder auf dem Blatt) ändert Art und Größe oder entfernt es; auf dem Blatt lässt es sich mit der Maus an der Unterkante größer ziehen. Beim Verwandeln alter Blätter wandern Linien und leere Tabellen von selbst in die Aufgabe, unter der sie standen.'],
    ['Ankreuzen mit Lösung', 'Auf das Kästchen vor der richtigen Antwort klicken. Das Kreuz steht nur in der Lehrerfassung; auf dem Blatt, auf den Folien und in der digitalen Fassung bleibt es leer.'],
    ['Operatoren', 'werden erkannt und fett gesetzt; dazu der Anforderungsbereich.'],
    ['Erwartung', 'steht nur in der Lehrerfassung und im Erwartungshorizont (.md).'],
    ['Zuordnen und Sortieren', 'Baustein „Zuordnen“: Paare eins zu eins verbinden. Mit „Sortieren“ stehen links wenige Oberbegriffe und rechts beliebig viele Wörter; mehrere Wörter gehören zum selben Begriff, Ablenker zu keinem. „Mehrere Wörter auf einmal“ nimmt eine ganze Liste.'],
    ['Tipps', 'bis zu drei gestufte Hilfen je Aufgabe; daraus entstehen Tippkarten. Unter „Tipps“ steht ein Vorschlag passend zum Operator und zum Material, dazu Satzanfänge und, bei Niveaustufen, Schritte für die Basis-Fassung. ⋯ am Aufgabenblock schlägt Tipps für alle Aufgaben vor.'],
    ['Zeilenangaben', 'In der Vorschau auf eine Zeilennummer klicken (für einen Bereich danach auf die letzte Zeile), dann „Einfügen“. Eingefügte Angaben wandern mit, wenn sich Text, Schrift oder Papier ändern.'],
    ['Standards', 'unter jeder Aufgabe: Standards aus dem Rahmenlehrplan (Deutsch, gymnasiale Oberstufe) oder eigene zuordnen. Sie stehen in der Lehrerfassung und im Erwartungshorizont.']]],
  ['Meine Stunden', [
    ['Ordner', 'Blätter auf einen Ordner ziehen; ohne Maus bei einem Blatt „Ordner“ wählen.'],
    ['Sortierung', 'zuletzt geändert, nach Nummer, nach Titel oder eigene Reihenfolge (zwischen zwei Blätter ziehen).'],
    ['Suche', 'findet auch Wörter aus Materialtiteln, Aufgaben und Infokästen.'],
    ['Reihe planen', 'Der Kalender am Ordner (oder „Neue Reihe“) öffnet den Plan: Beginn und Unterrichtstage eintragen, dann bekommt jede Stunde ihren Termin, ohne Ferien und Feiertage. Themen untereinander eintippen oder als Liste einfügen, zum Umsortieren ziehen. Fällt eine Stunde aus, klick auf ihr Datum. „Stunde anlegen“ übernimmt Titel, Ziel und Datum. Ausgeben als Word oder zum Drucken.'],
    ['Mappe', '⋯ am Ordner → „Als Mappe ausgeben“: alle Blätter des Ordners in einem PDF, mit Deckblatt, Inhaltsverzeichnis und durchgehenden Seitenzahlen.'],
    ['Standards der Reihe', '⋯ am Ordner zeigt, welche Standards die Blätter darin abdecken und wo Lücken sind. „Standards der Klasse“ unten fasst alle Blätter einer Klasse zusammen.'],
    ['Sicherung', '„Alle Blätter sichern“ lädt alles als Datei herunter, „Sicherung oder Datei laden“ spielt sie wieder ein.']]],
  ['Folien bearbeiten', [
    ['Schreiben', 'Doppelklick auf einen Text, dann schreibst du direkt auf der Folie. Tab springt zum nächsten Text, Esc beendet.'],
    ['Layout wechseln', 'Über der Folie unter „Layout“: zwei Spalten, Gegenüberstellung, Text und Bild, mehrere Bilder, Tabelle und mehr. Text und Bilder ziehen mit um. Wechselst du zurück, ist alles wie vorher.'],
    ['Farbe und Größe', 'In der schwarzen Leiste beim Schreiben. „A“ groß und klein ändert den ganzen Text oder nur das Markierte; die Zahl dazwischen bringt dich mit „Automatisch“ zurück. Bei Aufträgen, die auch auf dem Blatt stehen, sieht man Farbe und Größe nur auf der Folie.'],
    ['Folien vom Blatt', 'Eine Folie mit dem Ketten-Zeichen steht auch auf dem Arbeitsblatt: Was du änderst, ändert sich an beiden Stellen. „Nur diese Folie ändern“ oder ein anderes Layout macht daraus eine eigene Folie.'],
    ['Neue Folie und Reihenfolge', '„+ Neue Folie“ fügt hinter der markierten Folie ein. Eigene Folien ziehst du links an jede Stelle; Aufgaben behalten die Reihenfolge des Blatts.'],
    ['Mehrere Folien', 'Mit Strg oder Umschalt anklicken, dann zusammen ziehen, löschen oder einer Phase zuordnen. „3 von 9“ über der Folie zeigt alle nebeneinander, dort sortiert es sich am leichtesten.'],
    ['In eine andere Stunde kopieren', 'Folien links auswählen, Strg+C, die andere Stunde öffnen, Strg+V. Ohne Tastatur: Rechtsklick → „Kopieren“, drüben „+ Neue Folie“ → „Kopierte Folie einfügen“.'],
    ['Bilder', 'Auf die Folie ziehen oder mit Strg+V einfügen, auch mehrere auf einmal. Ein Klick auf ein Bild zeigt, was damit geht: ersetzen, Seite wechseln, größer, Unterschrift, entfernen.'],
    ['Tabellen', 'Tab geht ins nächste Feld und legt am Ende eine Zeile an. Die Balken mit + ergänzen Zeilen und Spalten. Tabellen aus Word oder Excel fügst du mit Strg+V ein.'],
    ['Schritt für Schritt', 'Rechts unter „Aussehen“ oder in der kleinen Leiste beim Schreiben. Beim Präsentieren kommt dann mit jedem „Weiter“ der nächste Teil.'],
    ['Notizen und Impuls', 'Das gelbe Feld unter der Folie. Du siehst es in der Referentenansicht und auf dem iPad, die Klasse nie.'],
    ['Weitere Befehle', 'Rechtsklick auf eine Folie links. Zeitplan und Folienauswahl stehen über der Folie unter „Mehr“.']]],
  ['Klassenbildschirm statt Folien', [
    ['Wo stelle ich das ein?', 'Beim Anlegen einer Klasse unter „Was die Klasse vorn sieht“: Folien, die von selbst entstehen, oder ein Klassenbildschirm, den du selbst baust. Später geht es über „Klassen“ oder im Bereich Präsentation unter „Mehr“. Beim Wechseln geht nichts verloren.'],
    ['Wand bauen', 'Links unter „Aus deiner Stunde“ liegen Titel, Aufgaben (auch einzeln), Material und Bilder, darunter die Werkzeuge. Zieh sie auf die Wand oder klick sie an. Die anderen Teile rücken zur Seite, die Ränder dazwischen lassen sich ziehen. „Vorschlag“ baut dir Wände aus dem Ablauf der Stunde.'],
    ['Texte ändern', 'Doppelklick auf eine Karte. Steht sie auch auf dem Arbeitsblatt, ändert sie sich dort mit und umgekehrt.'],
    ['Nur für die Wand', 'Text, Bild, Video, Quiz oder Tabelle, die nicht auf dem Arbeitsblatt stehen sollen. Danach liegen sie links bei den anderen Karten; der Papierkorb löscht sie ganz.'],
    ['Mehrere Wände', 'Unten „+ Wand“, zum Beispiel für Einstieg, Arbeiten und Schluss. Name und Zeichen änderst du oben links, die Reihenfolge durch Ziehen. Timer laufen weiter, wenn du die Wand wechselst.'],
    ['Erst später zeigen', 'Das Auge am Teil verdeckt es zu Beginn. „Weiter“ holt es dann nach vorn, am iPad seine Taste. „So beginnt es“ zeigt, was die Klasse am Anfang sieht.'],
    ['Tasten am iPad', 'Jedes Teil hat eine Taste: Ein Tipp holt es nach vorn oder nimmt es weg, beim Timer startet er die Zeit. Halten öffnet mehr, zum Beispiel Minuten, „Groß zeigen“ oder die Erwartung zur Aufgabe. Halten und ziehen ordnet die Tasten um. Links wechselst du die Wand, unter „Bild“ schreibst du darauf.'],
    ['Lange Texte', 'In einer schmalen Karte fließt ein Text neu und verteilt sich auf Seiten, damit er groß genug bleibt. Zeilennummern stehen dann nur auf dem Blatt und in einer breiten Karte.']]],
  ['Folien ausgeben', [
    ['PowerPoint oder PDF', 'Oben „Ausgeben“ oder über der Folie „Mehr“ → „Als PowerPoint oder PDF …“. Nur einzelne Folien: links mit Strg auswählen, Rechtsklick, „Folien ausgeben …“.'],
    ['Was kann ich in PowerPoint ändern?', 'Alles: Texte, Kästen, Tabellen und Bilder sind einzelne Objekte, Überschriften stehen in den Platzhaltern. Wechselst du unter „Entwurf“ die Farben, färbt sich alles mit. Neue Folien bekommen über „Start“ → „Neue Folie“ dieselben Layouts. Timer und „Schritt für Schritt“ laufen als Animation.'],
    ['Warum sieht die Schrift in PowerPoint etwas anders aus?', 'Die Datei nimmt Arial und Georgia, weil sie auf jedem Schulrechner da sind. Soll es genau so aussehen wie im LehrWerk, nimm das PDF.'],
    ['PDF', 'Eine Folie je Seite oder Handzettel: 2 Folien, 3 mit Linien zum Mitschreiben oder 6 auf einem A4-Blatt. „Mit Notizen“ setzt deine Notizen, Erwartungen und Hilfen unter jede Folie und ist nur für dich gedacht.'],
    ['Notizen in der PowerPoint', 'Ist „Meine Notizen mitgeben“ an, stehen auch Erwartungen und Lösungen in der Datei. Gibst du sie an die Klasse weiter, nimm den Haken heraus.']]],
  ['Präsentieren', [
    ['Noch nicht fertig?', 'Fehlt auf einer Folie etwas, etwa die Stundenfrage oder ein Bild, kommt vor dem Präsentieren einmal ein Hinweis. Die Klasse sieht keine Platzhalter: Leere Folien werden übersprungen.'],
    ['Leiste', 'Bewegst du die Maus, erscheinen unten die Leiste und oben rechts die Knöpfe. Ruht die Maus, ist nur die Folie zu sehen. „Weiter“ liegt unten rechts, darunter steht, was als Nächstes kommt.'],
    ['Zeigen und schreiben', 'Maustaste auf der Folie halten zeigt einen roten Punkt. Mit „Stift“ und „Marker“ schreibst du direkt auf die Folie, „Zeigen“ legt den Stift wieder weg.'],
    ['Alle Folien', 'Der Knopf „2 von 9“ (Taste G) zeigt alle Folien auf einen Blick, ein Klick springt hin.'],
    ['Timer', 'Geht auf jeder Folie: Hat sie eine Zeit, genügt „Start“, sonst wählst du die Minuten. Der kleine Pfeil daneben ändert die Zeit.'],
    ['Zwei Bildschirme', '⋯ → „Referentenansicht“: Der Beamer zeigt nur die Folie, du siehst Uhr, nächste Folie und Notizen.'],
    ['Folie mit Timer', 'Unter ⋯. Die Folie wird etwas kleiner, daneben stehen Timer, Arbeitsform, Namen oder Gruppen. Neue Werkzeuge suchen sich selbst einen freien Platz. Zeigst du auf eines oder tippst es an, erscheinen seine Knöpfe; Ziehen verschiebt es, „Groß zeigen“ legt es über die Folie. In der Grundschule zeigt der Timer eine Scheibe, die kleiner wird; Ziffern schaltest du dazu.'],
    ['Werkzeuge je Folie', 'Präsentiert die Klasse mit „Folie mit Timer“, zeigt der Bereich Präsentation die Folie schon so, wie sie an der Wand steht. Rechts unter „Neben der Folie“ wählst du, was dort steht, zum Beispiel Stillarbeit bei Aufgabe 1 und Partnerarbeit bei Aufgabe 2. Oder du klickst Timer und Arbeitsform direkt an der Wand an. Die Minuten am Timer sind die Zeit der Aufgabe. Beim Weiterklicken wechselt alles von selbst; ein laufender Timer geht dabei nicht verloren. Ohne eigene Wahl gilt der Standard der Klasse.'],
    ['Szenen', 'Bei „Folie mit Timer“ unter „Werkzeuge“: Ein Klick auf „Stillarbeit“ zeigt ein ruhiges Bild und den Timer, ein zweiter stellt alles zurück. Ampel und Lautstärke fehlen von Haus aus; wenn du damit arbeitest, schaltest du sie in den Einstellungen unter „Präsentation“ zu. Morgenkreis und Aufräumen füllen den ganzen Bildschirm, „Folie zeigen“ bringt die Stunde zurück. Mit „Als Szene speichern“ merkst du dir deine eigene Anordnung.'],
    ['Klassenbildschirm', 'Timer, Uhr, Tagesplan, Gruppen und Szenen am Beamer, ohne eine Stunde zu öffnen: auf der Startseite „Klassenbildschirm“ oder bei einer Klasse „Bildschirm“ (auch unter ⋯ und mit Strg+K). Unten wechselst du Szene und Klasse, „Tafel“ öffnet eine leere Seite zum Schreiben. iPad und Handy steuern ihn genauso. Öffnest du ihn direkt auf dem iPad, etwa zum Spiegeln auf den Beamer, blendet „Nur das Bild“ alle Leisten aus.'],
    ['Tagesplan', 'Ein Werkzeug für den Klassenbildschirm und für „Folie mit Timer“. Mit „Bearbeiten“ tippst du für jeden Wochentag an, was drankommt; das legst du nur einmal an. Ein Tipp auf einen Eintrag hakt ihn ab. Trägst du Uhrzeiten ein, rückt der Plan von selbst weiter.'],
    ['Alle Tasten', 'Drück beim Präsentieren die Taste „?“.']]],
  ['iPad oder Handy als Tafel', [
    ['Verbinden', 'Auf dem iPad oder Handy LehrWerk mit demselben Konto öffnen. Sobald du am Rechner „Präsentieren“ anklickst, erscheint dort „Als Tafel verbinden“. Wer die Adresse mit ?tafel am Ende auf den Home-Bildschirm legt, muss gar nichts mehr antippen.'],
    ['Vom iPad starten', 'Ist LehrWerk am Rechner offen, zeigt das Gerät „Was soll nach vorn?“: Klassenbildschirm oder Stunde antippen, der Rechner öffnet sie. Mitten im Unterricht findest du das unter ⋯ bei „Etwas anderes nach vorn holen“.'],
    ['Folie', '„Weiter“ liegt groß unten rechts, „Zurück“ links. Wischen blättert auch. Finger auf der Folie halten zeigt der Klasse einen Laserpunkt, ein Tablet-Stift ebenso. Zum Schreiben unten „Stift“ wählen (auf dem Handy „Schreiben“).'],
    ['Klassenbildschirm steuern', 'Alle Werkzeuge liegen offen in einer Leiste: Ein Tipp holt eines nach vorn, der nächste nimmt es weg. Bedient wird direkt im Bild: Tippen startet den Timer, Drehen an der Scheibe stellt die Zeit, Ziehen auf ein anderes Werkzeug tauscht die Plätze, Ziehen nach unten entfernt es, zwei Finger ziehen es groß. „Zurück“ nimmt jede Änderung wieder zurück.'],
    ['Überall schreiben', 'Auf dem Klassenbildschirm schreibt ein Tablet-Stift sofort, auch über Uhr und Tagesplan. Mit dem Finger tippst du vorher auf „Stift“. Jede Szene behält ihre Notizen bis zum Ende des Tages.'],
    ['Foto nach vorn', '„Foto“ in der Leiste: aufnehmen, und das Bild steht auf dem Klassenbildschirm. Es geht direkt von Gerät zu Gerät, wird nicht gespeichert und ist nach dem Schließen weg. Auch als Hintergrund möglich.'],
    ['Timer, Namen und Co.', 'Läuft am Rechner „Folie mit Timer“, stehen die Werkzeuge am Handy und am hochkant gehaltenen iPad fest unter der Folie, quer in einer Leiste. Tippe eines an, dann kommen seine Knöpfe groß. Timer und Würfel bedienst du auch direkt im Bild, und unter „Namen ziehen“ trägst du die Namensliste ein. Davor stehen die Szenen: ein Tipp auf „Stillarbeit“ oder „Aufräumen“, und alles ist eingestellt.'],
    ['Vergrößern', 'Zwei Finger auseinanderziehen, auf der Folie und auf der Tafel. Der Beamer zeigt denselben Ausschnitt, bis du „Nur bei mir“ antippst. Ein Finger verschiebt die vergrößerte Folie, Doppeltippen oder „Ganz zeigen“ holt alles zurück. Beim Weiterblättern geschieht das von selbst.'],
    ['Tafel', 'Was du schreibst, steht sofort am Beamer. Der große Knopf links zeigt die Tafel dort oder nimmt sie weg, „Zur Folie“ bringt die Folie zurück.'],
    ['Fotos', 'Schülerergebnisse fotografieren, antippen, „Am Beamer zeigen“. Auf dem Foto kannst du zoomen, zeigen und markieren.'],
    ['Notizen und Impulse', 'Hochkant und auf dem Handy stehen sie unter der Folie, am iPad quer hinter „Notizen“. Die Klasse sieht sie nie.'],
    ['Mit links bedienen', 'Unter ⋯ legst du „Weiter“ auf die linke Seite. Dort blendest du auch die Leisten aus.'],
    ['„Verbinde neu …“', 'Das WLAN ist kurz weg. Die Folie bleibt stehen, danach geht es von selbst weiter. Beide Geräte müssen online sein.']]],
  ['Teilen und Lehrerzimmer', [
    ['Stunde teilen', 'Über „Teilen“ gibst du eine Stunde ans Kollegium weiter: erst die Stunde wählen, dann Klassenstufe und Kategorien.'],
    ['Geteilte Stunden finden', 'unter „Stunden“ und auf der Startseite, mit Filter nach Klassenstufe und Kategorie, etwa „Vertretungsstunde“.'],
    ['Ränge und Wall of Fame', 'Wer teilt, steigt auf, vom „Abendspender“ bis zur „Absoluten Lehrlegende“ ab 50 geteilten Stunden. Mit dem höchsten Rang darfst du auch ein Bild an die Wall of Fame hängen.'],
    ['Lehrerzimmer', 'das Forum fürs Kollegium: Fragen stellen, Material suchen, Tipps teilen. Ein roter Zähler zeigt neue Beiträge.'],
    ['Startseite', 'zeigt deine nächsten geplanten Stunden, deine Klassen, zuletzt bearbeitete und neu geteilte Stunden und deinen Rang. Ein Klick auf „LehrWerk“ oben links bringt dich hin.']]],
  ['Tastenkürzel', [
    ['Strg+Z · Strg+Y', 'Rückgängig · Wiederholen (außerhalb von Textfeldern für das ganze Blatt)'],
    ['Strg+Umschalt+S', 'Speichern unter'],
    ['Esc', 'schließt Fenster, Menüs und „Meine Stunden“'],
    ['In der Windows-App', 'Strg+N Neue Stunde · Strg+E Ausgeben · Strg+P Drucken · Strg+O Meine Stunden']]]
];
