"""Gemeinsame Hilfen für die LehrWerk-Tests (pytest + Playwright).

Die Tests laden dist/ab-werkstatt.html als Datei, ersetzen Supabase durch eine
Attrappe im localStorage (tests/fixtures/fake_supabase.js) und legen drei Klassen an.
Ohne Netz (z. B. in einer abgeschotteten Umgebung) können Bibliotheken aus einem
Ordner kommen: LW_LIBS=/pfad/mit/html2canvas.min.js,jspdf.umd.min.js,jszip.min.js,pptxgen.bundle.js
"""
import os, pathlib, re, pytest
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
FIX = pathlib.Path(__file__).resolve().parent / 'fixtures'
OUT = pathlib.Path(os.environ.get('LW_TEST_OUT', ROOT / 'tests' / '_out')); OUT.mkdir(parents=True, exist_ok=True)
LIBS = pathlib.Path(os.environ['LW_LIBS']) if os.environ.get('LW_LIBS') else None
NODE = pathlib.Path(os.environ['LW_NODE']) if os.environ.get('LW_NODE') else None

# Haken für die Tests: Zustand und Neuzeichnen von außen erreichbar
HOOKS = [('const state = {', 'const state = window.__S = {'),
         ('function renderEditor(focusSel) {', 'window.__RE = () => renderEditor(); function renderEditor(focusSel) {'),
         ('function openPres(start, opts = {}) {', 'window.__OP = (...a) => openPres(...a);\nfunction openPres(start, opts = {}) {'),
         ('function ytInfo(b) {', 'window.__YI = b => ytInfo(b); window.__YE = (v, a) => ytEmbed(v, a); function ytInfo(b) {'),
         ('function ppHide(s) {', 'window.__PH = s => ppHide(s); function ppHide(s) {'),
         ('function presSlides(quiet) {', 'window.__PS = q => presSlides(q); function presSlides(quiet) {'),
         ('function renderPreview() {', 'window.__RP = () => renderPreview(); function renderPreview() {'),
         ('async function openFass() {', 'window.__FA = () => openFass(); async function openFass() {'),
         ('const VW = {', 'window.__VW = { wort: w => vwWort(w), trenne: w => vwTrenne(w), wz: pg => { vwWortschatz(pg); return pg.items; }, ft: doc => { doc.els.forEach(e => { const z = e.sz, b = e.b; vwPara(e); e.sz = z; e.b = b; }); vwFotoText(doc); return doc.els.map(e => e.txt); }, pdf: f => vwPdf(f), docx: f => vwDocx(f), foto: (f, p) => vwFoto(f, p), html: (h, t) => vwHtml(h, t), erk: d => vwErkennen(d), bau: (d, T, k) => vwBau(d, T, k), kl: d => vwKlasse(d), kon: (d, T, sh) => { Object.assign(VW, { doc: d, T, sh, kok: null, korr: null }); return vwKontrolle().map(({ e, ...f }) => f); }, S: () => VW, flug: () => vwZeig(true) };\nconst VW = {'),
         ('function saveNow() {', 'window.__SV = () => saveNow(); function saveNow() {'),
         ('function fitUI() {', 'window.__FIT = () => ({ L: LAY, r: fitRest(LAY), p: fitPlan(), A: AVAIL }); function fitUI() {'),
         ('function openVP() {', 'window.__VP = () => openVP(); function openVP() {'),
         ("const kOf = () => (tab === 'fol' ? 'sl' : tab);", "const kOf = () => (tab === 'fol' ? 'sl' : tab); window.__LB = () => B;"),
         ('async function foShow(items, v) {', 'window.__FS = (...a) => foShow(...a); async function foShow(items, v) {'),
         ('function chatLineAt(c, mEl, y) {', 'window.__CZ = { ln: () => CHAT_LN, lf: () => lastField, close: () => closeZl() }; function chatLineAt(c, mEl, y) {'),
         ('function savePrefs() {', 'window.__PF = () => savePrefs(); window.__BE = () => backend; function savePrefs() {'),
         ('function applyKlassen() {', 'window.__AK = () => applyKlassen(); function applyKlassen() {'),
         ('const FILM_CATS = Object.keys(FILM_CAT);', 'const FILM_CATS = Object.keys(FILM_CAT); window.__FM = { cats: () => FILM_CATS, n: () => FILM_CATS.reduce((a, c) => a + FILM_CAT[c].items.length, 0), sum: b => filmSummary(b), pal: () => paletteFor().map(x => x.k), pb: (k, t) => paletteBlock(k, t), svg: (k, a) => filmSVG(k, a), keys: () => FILM_CATS.flatMap(c => FILM_CAT[c].items.map(i => [c + "_" + i[0], i[1]])) };'),
         ('function lfcFull(key) {', 'window.__PCT = () => INK.remote.keyed(BOARD.s.id).length;\n  function lfcFull(key) {')]

@pytest.fixture(scope='session')
def page_file():
    src = (ROOT / 'dist' / 'ab-werkstatt.html').read_text()
    for a, b in HOOKS:
        assert src.count(a) >= 1, f'Haken fehlt: {a[:50]}'
        src = src.replace(a, b, 1)
    p = OUT / 'lehrwerk-test.html'
    p.write_text('<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>' + src + '</body></html>')
    return p

FAKE = (FIX / 'fake_supabase.js').read_text()
SCHRIFT = {}
def _schrift(r):
    """Echte Schriften, aber nur einmal aus dem Netz geholt: Käme eine mitten im Test an, verrutschte alles."""
    u = r.request.url
    if u not in SCHRIFT:
        try: a = r.fetch(); SCHRIFT[u] = (a.status, a.body(), a.headers.get('content-type', 'text/css'))
        except Exception: return r.fulfill(status=200, body='', content_type='text/css')
    s, b, t = SCHRIFT[u]; return r.fulfill(status=s, body=b, headers={'content-type': t, 'access-control-allow-origin': '*'})
def _route(r):
    u = r.request.url
    if u.startswith('file:'): return r.continue_()
    if 'supabase-js' in u: return r.fulfill(status=200, body=FAKE, content_type='application/javascript')
    if NODE:   # node_modules mit pdfjs-dist, tesseract.js und dem deutschen Sprachpaket, für Umgebungen ohne Netz
        m = re.search(r'jsdelivr\.net/npm/((?:@[^/]+/)?[^/@]+)@[^/]+/(.+)$', u); m2 = re.search(r'@tesseract\.js-data/deu/(.+)$', u); f = NODE / m.group(1) / m.group(2) if m else None
        if m2: f = NODE / '@tesseract.js-data' / 'deu' / m2.group(1)
        if f and f.exists(): return r.fulfill(status=200, body=f.read_bytes(), headers={'access-control-allow-origin': '*', 'content-type': 'application/wasm' if f.suffix == '.wasm' else 'application/octet-stream' if f.suffix == '.gz' else 'application/javascript'})
    if LIBS:
        for f in ['html2canvas.min.js', 'jspdf.umd.min.js', 'jszip.min.js', 'pptxgen.bundle.js']:
            if f.split('.')[0] in u and (LIBS / f).exists(): return r.fulfill(status=200, body=(LIBS / f).read_text(), content_type='application/javascript')
        return r.fulfill(status=200, body='', content_type='text/css' if 'font' in u else 'application/javascript')
    if 'fonts.g' in u: return _schrift(r)
    if 'youtube' in u or 'wiktionary' in u or 'dwds' in u: return r.fulfill(status=200, body='')
    return r.continue_()

@pytest.fixture(scope='session')
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch(); yield b; b.close()

class LW:
    """Eine geöffnete LehrWerk-Seite mit kleinen Hilfen."""
    def __init__(self, ctx, page_file):
        self.ctx, self.file, self.errs, self.extra = ctx, page_file, [], []
    def tablet(self, w=1180, h=820, init=None):
        """Eine Seite wie auf einem Tablet: Finger statt Maus."""
        c = _ctx(self.browser, viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True); self.extra.append(c); alt, self.ctx = self.ctx, c
        try: return self.open(init=init)
        finally: self.ctx = alt
    def open(self, url_suffix='', viewport=None, init=None):
        pg = self.ctx.new_page()
        if init: pg.add_init_script(init)
        if viewport: pg.set_viewport_size(viewport)
        pg.on('pageerror', lambda e: self.errs.append(str(e)))
        pg.goto('file://' + str(self.file) + url_suffix); pg.wait_for_timeout(1800)
        return pg
    def grundschule(self, pg, jg=2, name='2a'):
        """Die offene Klasse zur Grundschulklasse machen (im Konto gespeichert, gilt also auch auf dem Companion-Gerät)."""
        pg.wait_for_function("__S.klReady && Array.isArray(__S.prefs.klassen) && __S.prefs.klassen.length", timeout=15000); pg.wait_for_timeout(400)
        pg.evaluate("([jg, l]) => { const K = JSON.parse(JSON.stringify(__S.prefs.klassen || [])), i = Math.max(0, K.findIndex(k => k.id === __S.klasse)); Object.assign(K[i], { stufe: 'gs', jg, label: l, course: 'Deutsch' }); __S.prefs.klassen = K; __AK(); __PF(); }", [jg, name]); pg.wait_for_function("/stufe[^a-z]{1,6}gs/.test(localStorage.getItem('fakedb') || '')", timeout=8000)
    def neu_laden(self, pg):
        """Seite neu laden. Bei file://-Seiten verliert Chromium dabei manchmal den Browserspeicher, er geht darum von Hand mit."""
        alt = pg.evaluate("JSON.stringify({ ...localStorage })"); pg.add_init_script("{ const a = " + alt + "; for (const k in a) if (localStorage.getItem(k) == null) localStorage.setItem(k, a[k]); }"); pg.reload()
    def wand(self, pg, an=True):
        """Die offene Klasse präsentiert mit selbst gebauten Wänden statt mit Folien (im Konto gespeichert)."""
        pg.wait_for_function("__S.klReady && Array.isArray(__S.prefs.klassen) && __S.prefs.klassen.length", timeout=15000)
        pg.evaluate("v => { const K = JSON.parse(JSON.stringify(__S.prefs.klassen)); K.find(k => k.id === __S.klasse).zg = v; __S.prefs.klassen = K; __AK(); __PF(); }", 'wand' if an else 'folien'); pg.wait_for_timeout(300)
    def stunden(self, pg):
        """Das Menü mit den Stunden: am Rechner „Stunden“, am Handy der Titel, quer gehalten über ⋯."""
        k = pg.locator('#btn-stunden:visible, #hd-wo:visible')
        if k.count(): k.first.click()
        else: pg.click('#btn-mmore'); pg.click('#mmore-pop [data-mm="hd-wo"]')
    def new_lesson(self, pg):
        self.stunden(pg); pg.click('#mmore-pop [data-mm="btn-lib"]'); pg.wait_for_timeout(300)
        pg.click('#lib-root [data-act="lib-new"]'); pg.wait_for_timeout(250)
        pg.click('#dlg-root [data-act="nw-tpl"][data-k="leer"]'); pg.click('#dlg-root [data-act="nw-go"]'); pg.wait_for_timeout(500)
    def setup(self, pg, blocks_js, title='Nähe und Distanz'):
        """Blöcke setzen und Vorschau neu rechnen lassen (über eine echte Eingabe)."""
        pg.evaluate("([b, t]) => { const S = __S.sheet; S.meta.title = t; S.meta.nr = '6'; S.blocks = b; const f = document.activeElement; if (f && f.closest('#editor')) f.blur(); __S.sel = null; __S.closed = new Set(['meta', 'seite']); __RE(); }", [blocks_js, title])
        if pg.locator('#hb-kopf').count(): pg.click('#hb-kopf [data-hb="zu"]')  # Handy: Eine neue Stunde öffnet den Kopf allein, zurück zur Liste
        pg.evaluate("__RP()"); pg.wait_for_timeout(2500)

LONG = ' '.join(['Das Thema Multimodalität in der Kommunikation ist nicht neu und wird in der Forschung intensiv untersucht.'] * 9)
def blocks_standard():
    tx = LONG + '\n\n## Forschungsfragen\n\nSomit gilt es, Fragen zu stellen: ' + LONG + '\n\nEin neuer Absatz beginnt hier. ' + LONG + '\n\n## Rezeption\n\nEinige Antworten gibt es bereits. ' + LONG
    return [
        {'id': 'q1', 'type': 'quote', 'text': 'Wer nah ist, muss nicht nah sein.', 'author': 'unbekannt'},
        {'id': 'i1', 'type': 'info', 'kind': 'Merke', 'title': 'Sprache der Distanz', 'text': 'Merkmale: Planung, Sachlichkeit, Themenfixierung.'},
        {'id': 'm1', 'type': 'material', 'title': 'Multimodalität', 'text': tx, 'glossary': [], 'source': 'Quelle A', 'lineNumbers': True, 'fmt': {'cols': '2'}, 'memo': '', 'nl': 1, 'gaps': []},
        {'id': 'k1', 'type': 'tasks', 'title': '', 'restart': False, 'items': [
            {'text': 'Erschließen Sie sich mithilfe des Textes den Begriff Multimodalität.', 'soz': 'ea', 'ph': 'era', 'min': '15', 'eh': 'Zusammenspiel mehrerer Zeichensysteme'},
            {'text': 'Stellen Sie in einem Flussdiagramm dar, wie die Modi zusammenwirken.', 'soz': 'ga', 'ph': 'era', 'min': '20'}]},
        {'id': 'k2', 'type': 'tasks', 'title': '', 'restart': False, 'items': [{'text': 'Beurteilen Sie, ob kritisches Hinterfragen im Alltag realistisch ist.', 'soz': 'pl', 'ph': 'refl', 'min': '10'}]},
    ]

def _ctx(browser, **kw):
    ctx = browser.new_context(accept_downloads=True, **kw)
    ctx.add_init_script("localStorage.setItem('abw.tips', '1'); localStorage.setItem('abw.start', '0'); localStorage.setItem('abw.news', JSON.stringify('kollegium-2026-11')); if (!localStorage.getItem('fakeuser')) localStorage.setItem('fakeuser', 'userA'); if (!localStorage.getItem('abw.umfang')) localStorage.setItem('abw.umfang', JSON.stringify('experte')); localStorage.setItem('abw.onecard', '1'); if (localStorage.getItem('abw.tkmehr') == null) localStorage.setItem('abw.tkmehr', JSON.stringify('1'))" + ("" if os.environ.get('LW_BLATT') else "; if (localStorage.getItem('abw.textlinks') == null) localStorage.setItem('abw.textlinks', '1')"))
    ctx.add_init_script((FIX / 'init.js').read_text())
    ctx.route('**/*', _route)
    return ctx

@pytest.fixture
def lw(browser, page_file):
    ctx = _ctx(browser, viewport={'width': 1440, 'height': 900})
    # Live-Kanal zwischen den Seiten eines Tests (Rechner, iPad): kleiner Briefkasten hier im Test statt Speicher-Ereignisse,
    # die zwischen zwei file://-Seiten manchmal ausbleiben
    post = []
    def bc(route):
        req = route.request; kopf = {'access-control-allow-origin': '*', 'content-type': 'application/json'}
        if req.method == 'POST': post.append(req.post_data); route.fulfill(status=200, headers=kopf, body='{}'); return
        n = int(req.url.split('n=')[1]); neu = post[n:] if n >= 0 else [x for x in post if x.startswith('{"db"')]   # am Anfang nur, was in der Datenbank steht
        route.fulfill(status=200, headers=kopf, body='{"n":%d,"m":[%s]}' % (len(post), ','.join(neu)))
    ctx.route('http://127.0.0.1:1/**', bc)
    w = LW(ctx, page_file); w.browser = browser; yield w
    ctx.close(); [c.close() for c in w.extra]
    assert not w.errs, 'Fehler auf der Seite: ' + ' | '.join(w.errs[:3])
