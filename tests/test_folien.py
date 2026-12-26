"""Folien wie PowerPoint."""
from conftest import blocks_standard

def test_vorschaubild_linksbuendig_und_einfuegen(lw):
    pg = lw.open(); lw.new_lesson(pg); lw.setup(pg, blocks_standard())
    pg.click('[data-act="area-set"][data-v="pres"]'); pg.wait_for_timeout(1500)
    al = pg.evaluate("getComputedStyle(document.querySelector('.pp-th')).textAlign")
    assert al in ('left', 'start')
    g = pg.locator('.pp-gap').nth(1); assert float(pg.evaluate("getComputedStyle(document.querySelectorAll('.pp-gap .pp-plus')[1]).opacity")) == 0
    gb = g.bounding_box(); pg.mouse.click(gb['x'] + 40, gb['y'] + gb['height'] / 2); pg.wait_for_timeout(500)
    assert pg.locator('#pp-gal').count() == 1

def test_think_pair_share_dreischritt(lw):
    pg = lw.open(); lw.new_lesson(pg); b = blocks_standard(); b[3]['items'][0]['soz'] = 'tps'; b[3]['items'][1]['soz'] = 'tps'; lw.setup(pg, b)
    pg.evaluate("__OP(0)"); pg.wait_for_timeout(1200)
    for _ in range(12):
        if pg.locator('.pr .pr-slide .pr-tps').count(): break
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(350)
    assert pg.locator('.pr .pr-slide .pr-tps-s').count() == 3
    pg.locator('.pr .pr-slide .pr-tps-s').nth(1).click(); pg.wait_for_timeout(300)
    assert pg.locator('.pr .pr-slide .pr-tps-s.on').inner_text().strip() == 'Pair'
    pg.locator('.pr .pr-slide').screenshot(path=str(__import__('conftest').OUT / 'tps_folie.png'))

def test_video_gross_mit_auftrag(lw):
    pg = lw.open(); lw.new_lesson(pg); b = blocks_standard()
    b.insert(1, {'id': 'v1', 'type': 'step', 'tpl': 'video', 'title': '', 'ph': 'ein', 'min': '5', 'soz': 'pl', 'fol': 'video', 'head': '', 'cap': 'Kurzvideo', 'text': 'Achten Sie beim Ansehen darauf, wie Nähe erzeugt wird.', 'yt': 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'quote': '', 'author': '', 'src': '', 'note': '', 'eh': '', 'media': ''})
    lw.setup(pg, b)
    pg.evaluate("__OP(0)"); pg.wait_for_timeout(1000)
    for _ in range(8):
        if pg.locator('.pr .pr-slide .pr-yt').count(): break
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300)
    pg.locator('.pr .pr-slide .pr-yt-go').click(); pg.wait_for_timeout(800)
    assert not pg.locator('.pr .pr-ytb').is_hidden()
    pg.keyboard.press('v'); pg.wait_for_timeout(300)
    assert pg.locator('.pr.pr-ytbig').count() == 1
    assert pg.locator('.pr .pr-slide .pr-phb').is_hidden() and pg.locator('.pr .pro-top').is_hidden()
    assert float(pg.evaluate("getComputedStyle(document.querySelector('.pr > .pr-bar')).opacity")) == 0
    pg.keyboard.press('a'); pg.wait_for_timeout(500)
    assert pg.locator('.pr.pr-ytauf').count() == 1
    pg.screenshot(path=str(__import__('conftest').OUT / 'video_auftrag.png'))

def test_ton_unter_30_prozent(lw):
    pg = lw.open(); lw.new_lesson(pg); b = blocks_standard(); b[3]['timer'] = 'on'; b[3]['min'] = '1'; b[3]['items'][0]['min'] = '1'; b[3]['items'][1]['min'] = '0'; lw.setup(pg, b)
    pg.evaluate("""() => { window.__tones = 0; const P = BaseAudioContext.prototype, o = P.createOscillator; P.createOscillator = function () { window.__tones++; return o.call(this); };
      const d0 = Date.now.bind(Date); window.__off = 0; Date.now = () => d0() + window.__off; }""")
    pg.evaluate("__OP(0)"); pg.wait_for_timeout(800)
    for _ in range(10):
        if pg.locator('.pr .pr-slide .pr-timer').count(): break
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300)
    pg.locator('.pr .pr-slide .pr-timer').click(); pg.wait_for_timeout(600)
    assert pg.evaluate("window.__tones") == 0
    pg.evaluate("window.__off = 45000"); pg.wait_for_timeout(800)
    assert pg.evaluate("window.__tones") == 2, 'ein weicher Doppelton'
    pg.evaluate("window.__off = 50000"); pg.wait_for_timeout(800)
    assert pg.evaluate("window.__tones") == 2

def test_arbeitsteilige_abs_auf_einer_folie(lw):
    pg = lw.open(); lw.new_lesson(pg)
    tA = {'id': 'ta', 'type': 'tasks', 'title': '', 'min': 20, 'items': [{'text': 'Analysieren Sie die Panels auf S. 12.', 'soz': 'ga'}, {'text': 'Notieren Sie Ihre Ergebnisse.', 'soz': 'ga'}]}
    tA2 = {'id': 'ta2', 'type': 'tasks', 'title': '', 'min': 10, 'items': [{'text': 'Deuten Sie die Leerstelle.', 'soz': 'pa'}, {'text': 'Begründen Sie Ihre Deutung.', 'soz': 'ea'}]}
    lw.setup(pg, [tA, tA2]); pg.evaluate("__S.sheet.meta.title = 'Folman: Versteck'; __RE()")
    pg.evaluate("""(() => { const P = __S.sheet; P.abs = [{ id: 'ab1', active: true }, { id: 'ab2', meta: { nr: '', title: 'Folman: Traum', topic: '' }, zrefs: [],
      blocks: [{ id: 'tb', type: 'tasks', title: '', min: 25, items: [{ text: 'Untersuchen Sie die Farbgebung auf S. 40.', soz: 'ga' }, { text: 'Halten Sie Ihre Beobachtungen fest.', soz: 'ga' }] }, { id: 'tb2', type: 'tasks', title: '', min: 10, items: [{ text: 'Vergleichen Sie mit dem Tagebuch.', soz: 'pa' }, { text: 'Bewerten Sie die Umsetzung.', soz: 'ea' }] }] }]; P.abActive = 0; P.stunde = { title: 'Graphic Diary' }; __RE(); __RP(); })()""")
    pg.wait_for_timeout(500)
    pg.locator('#editor [data-act="abx-par"]').check(); pg.wait_for_timeout(400)
    pg.locator('#editor [data-act="abx-go"][data-abk="1"]').click(); pg.wait_for_timeout(500)
    pg.locator('#editor [data-act="abx-par"]').check(); pg.wait_for_timeout(400)
    assert 'parallel zu AB' in pg.locator('#editor .ab-par').inner_text()
    pg.evaluate("__OP(0)"); pg.wait_for_timeout(1200)
    seen = []
    for _ in range(10):
        seen.append(pg.locator('.pr .pr-slide').inner_text())
        if pg.locator('.pr .pr-slide .pr-cols').count(): break
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(350)
    assert pg.locator('.pr .pr-slide .pr-col').count() == 2
    t = pg.locator('.pr .pr-slide').inner_text()
    assert 'Panels auf S. 12' in t and 'Farbgebung auf S. 40' in t and 'Folman: Traum' in t
    assert 'aufgaben 1–2 · arbeitsteilig · 2 abs parallel' in t.lower() and '25' in t
    assert any('Arbeitsteilige Phase' in s for s in seen)
    assert 'Vergleichen Sie' not in t and 'Deuten Sie' not in t
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(400)
    t2 = pg.locator('.pr .pr-slide').inner_text()
    assert pg.locator('.pr .pr-slide .pr-col').count() == 2 and 'Deuten Sie' in t2 and 'Bewerten Sie' in t2 and 'Panels' not in t2 and '10' in t2 and 'aufgaben 3–4' in t2.lower()
    pg.locator('.pr .pr-slide').screenshot(path=str(__import__('conftest').OUT / 'par_folie.png'))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    # beide Folien lassen sich ausblenden: Titel „Arbeitsteilige Phase“ und die gemeinsame Aufgabenfolie
    pg.evaluate("(() => { const S = __PS(true); __PH(S.find(x => x.k === 'abhead' && x.par)); })()"); pg.wait_for_timeout(300)
    assert not pg.evaluate("__PS(true).some(x => x.k === 'abhead')")
    pg.evaluate("(() => { const S = __PS(true); __PH(S.find(x => x.k === 'tasks' && x.abpar)); })()"); pg.wait_for_timeout(300)
    T = pg.evaluate("__PS(true).filter(x => x.k === 'tasks').map(x => x.items.map(i => i.it.text).join(' | '))")
    assert not any('Panels' in t or 'Farbgebung' in t for t in T), T

def test_seite_arbeitsteilig_fenster_wand(lw):
    pg = lw.open(); lw.new_lesson(pg)
    t0 = {'id': 't0', 'type': 'tasks', 'title': '', 'items': [{'text': 'Arbeiten Sie die Muster heraus.', 'soz': 'ea'}, {'text': 'Erläutern Sie die Muster.', 'soz': 'pa'}]}
    hF = {'id': 'hf', 'type': 'heading', 'text': 'Fensterseite - MyAI in Snapchat'}
    tF = {'id': 'tf', 'type': 'tasks', 'title': '', 'items': [{'text': 'Analysieren Sie MyAI.', 'soz': 'ga'}, {'text': 'Vergleichen Sie MyAI.', 'soz': 'ga'}, {'text': 'Rakete MyAI', 'rk': True}]}
    hW = {'id': 'hw', 'type': 'heading', 'text': 'Wandseite - Das Beispiel MetaAI'}
    tW = {'id': 'tw', 'type': 'tasks', 'title': '', 'items': [{'text': 'Analysieren Sie MetaAI.', 'soz': 'ga'}, {'text': 'Vergleichen Sie MetaAI.', 'soz': 'ga'}]}
    tF2 = {'id': 'tf2', 'type': 'tasks', 'title': '', 'items': [{'text': 'Analysieren Sie den Chatbot.'}, {'text': 'Notieren Sie Belege.'}, {'text': 'Rakete MyAI', 'rk': True}]}
    tW2 = {'id': 'tw2', 'type': 'tasks', 'title': '', 'par': True, 'items': [{'text': 'Analysieren Sie den Chatbot.'}, {'text': 'Notieren Sie Belege.'}, {'text': 'Rakete MetaAI', 'rk': True}]}
    tE = {'id': 'te', 'type': 'tasks', 'title': '', 'items': [{'text': 'Sichern Sie im Plenum.', 'soz': 'ea'}]}
    lw.setup(pg, [t0, {'id': 'p1', 'type': 'pagebreak'}, hF, tF, {'id': 'p2', 'type': 'pagebreak'}, hW, tW, {'id': 'p3', 'type': 'pagebreak'}, tE, {'id': 'p4', 'type': 'pagebreak'}, {'id': 'h3', 'type': 'heading', 'text': 'Fensterseite'}, tF2, {'id': 'p5', 'type': 'pagebreak'}, {'id': 'h4', 'type': 'heading', 'text': 'Wandseite'}, tW2]); pg.evaluate("__RP()"); pg.wait_for_timeout(700)
    pg.locator('#pages .page').first.hover(); pg.wait_for_timeout(300)
    assert not pg.locator('#pg-split').is_visible()
    pg.locator('#pages .page').nth(2).hover(); pg.wait_for_timeout(300)
    assert pg.locator('#pg-split').is_visible()
    pg.locator('#pg-split .pgs-b').click(); pg.wait_for_timeout(800)
    assert pg.evaluate("__S.sheet.blocks.find(b => b.id === 'tw').par") is True
    nos = pg.evaluate("[...document.querySelectorAll('#pages .task-no')].map(x => x.textContent.trim())")
    assert [n for n in nos if n] [:7] == ['1', '2', '3', '4', '3', '4', '5'], nos
    pg.evaluate("__OP(0)"); pg.wait_for_timeout(1200)
    for _ in range(10):
        if pg.locator('.pr .pr-slide .pr-cols').count(): break
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(350)
    t = pg.locator('.pr .pr-slide').inner_text()
    assert pg.locator('.pr .pr-slide .pr-col').count() == 2 and 'Analysieren Sie MyAI' in t and 'Analysieren Sie MetaAI' in t and 'Fensterseite' in t and 'Wandseite' in t, t

    # gleiche Aufträge einmal über die ganze Breite, nur die Raketen in Spalten
    sl = [x for x in pg.evaluate("__PS(true).filter(s => s.abpar).map(s => s.segs.map(g => g.t === 'rows' ? 'r' + g.items.length : 'c' + g.cols.map(c => c.items.length).join('/')))")]
    assert sl[-1] == ['r2', 'c1/1'], sl

def test_video_ard_mediathek(lw):
    pg = lw.open(); lw.new_lesson(pg); b = blocks_standard()
    url = 'https://www.ardmediathek.de/video/terra-x/der-volksempfaenger/zdf/Y3JpZDovL2JyLmRlL2Jyb2FkY2FzdC9GMjAyNldPMDA0MzE0QTA?isChildContent'
    b.insert(1, {'id': 'v1', 'type': 'step', 'tpl': 'video', 'title': '', 'ph': 'ein', 'min': '5', 'soz': 'pl', 'fol': 'video', 'head': '', 'cap': 'Doku', 'text': '', 'yt': url, 'quote': '', 'author': '', 'src': '', 'note': '', 'eh': '', 'media': ''})
    lw.setup(pg, b)
    v = pg.evaluate("__YI(__S.sheet.blocks[1])")
    assert v['kind'] == 'ard' and v['id'] == 'Y3JpZDovL2JyLmRlL2Jyb2FkY2FzdC9GMjAyNldPMDA0MzE0QTA'
    assert pg.evaluate("__YE(__YI(__S.sheet.blocks[1]), true)") == 'https://www.ardmediathek.de/embed/Y3JpZDovL2JyLmRlL2Jyb2FkY2FzdC9GMjAyNldPMDA0MzE0QTA'
    # Link wie aus der Adresszeile (ohne www, mit http, andere ID-Form)
    u2 = 'http://ardmediathek.de/video/kinder-und-familienfilme/wo-ist-anne-frank/hr/YTliNWY4NTUtZTFjMC00Mzg5LTk1MTItZDA4MmVmZjQ4MDJh?isChildContent'
    v2 = pg.evaluate("u => __YI({ yt: u })", u2)
    assert v2['kind'] == 'ard' and v2['id'] == 'YTliNWY4NTUtZTFjMC00Mzg5LTk1MTItZDA4MmVmZjQ4MDJh' and v2['watch'].startswith('https://')
    assert pg.evaluate("u => __YI({ yt: u })", 'https://www.ardmediathek.de/sendung/tatort/Y3JpZDovL2Rhc2Vyc3RlLmRlL3RhdG9ydA') is None
    assert pg.evaluate("u => __YI({ yt: u })", 'https://www.ardmediathek.de/video/kinder-und-familienfilme') is None
    pg.route('https://www.ardmediathek.de/**', lambda r: r.fulfill(status=200, body='<html><body>ARD</body></html>', content_type='text/html'))
    pg.evaluate("__OP(0)"); pg.wait_for_timeout(1000)
    for _ in range(8):
        if pg.locator('.pr .pr-slide .pr-yt').count(): break
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300)
    assert 'ARD Mediathek' in pg.locator('.pr .pr-slide .pr-yt').inner_text()
    pg.locator('.pr .pr-slide .pr-yt-go').click(); pg.wait_for_timeout(800)
    assert pg.locator('.pr .pr-slide .pr-yt iframe').get_attribute('src').startswith('https://www.ardmediathek.de/embed/Y3JpZDovL')

def test_video_auftrag_zwei_gruppen(lw):
    from conftest import OUT
    pg = lw.open(); lw.new_lesson(pg); b = blocks_standard()
    b.insert(1, {'id': 'v1', 'type': 'step', 'tpl': 'video', 'title': '', 'ph': 'ein', 'min': '5', 'soz': 'pl', 'fol': 'video', 'head': '', 'cap': 'Wo ist Anne Frank – Ausschnitt', 'text': 'Achten Sie darauf, wie Kitty die Gegenwart erlebt.', 'text2': 'Achten Sie darauf, wie die Vergangenheit erzählt wird.', 'audt': True, 'audA': '', 'audB': '', 'yt': 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'quote': '', 'author': '', 'src': '', 'note': '', 'eh': '', 'media': ''})
    lw.setup(pg, b)
    pg.route('https://www.youtube.com/**', lambda r: r.fulfill(status=200, body='<html><body style="background:#000"></body></html>', content_type='text/html'))
    pg.evaluate("__OP(0)"); pg.wait_for_timeout(1000)
    for _ in range(8):
        if pg.locator('.pr .pr-slide .pr-yt').count(): break
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300)
    a = pg.locator('.pr .pr-slide .pr-yt-auf2')
    assert a.count() == 1 and a.locator('.pr-aufg').count() == 2
    t = a.inner_text()
    assert 'FENSTERSEITE' in t.upper() and 'WANDSEITE' in t.upper() and 'Kitty' in t and 'Vergangenheit' in t
    pg.screenshot(path=str(OUT / 'vid_auf.png'))
    pg.locator('.pr .pr-slide .pr-yt-go').click(); pg.wait_for_timeout(900)
    pg.locator('.pr .pr-bar button', has_text='Video groß').click(); pg.wait_for_timeout(400)
    pg.locator('.pr .pr-bar button', has_text='Auftrag').click(); pg.wait_for_timeout(600)
    pg.screenshot(path=str(OUT / 'vid_auf_big.png'))


def test_arbeitsteilig_folie_ausblenden(lw):
    pg = lw.open(); lw.new_lesson(pg)
    tF = {'id': 'tf', 'type': 'tasks', 'title': '', 'items': [{'text': 'Analysieren Sie den Chatbot.'}, {'text': 'Rakete MyAI', 'rk': True}]}
    tW = {'id': 'tw', 'type': 'tasks', 'title': '', 'par': True, 'items': [{'text': 'Analysieren Sie den Chatbot.'}, {'text': 'Rakete MetaAI', 'rk': True}]}
    lw.setup(pg, [{'id': 'h1', 'type': 'heading', 'text': 'Fensterseite'}, tF, {'id': 'p1', 'type': 'pagebreak'}, {'id': 'h2', 'type': 'heading', 'text': 'Wandseite'}, tW])
    assert pg.evaluate("__PS(true).filter(x => x.k === 'tasks' && x.abpar).length") == 1
    pg.evaluate("__PH(__PS(true).find(x => x.k === 'tasks' && x.abpar))"); pg.wait_for_timeout(300)
    assert pg.evaluate("__PS(true).filter(x => x.k === 'tasks').length") == 0

def test_eigene_folie_fett(lw):
    pg = lw.open(); lw.new_lesson(pg); b = blocks_standard()
    b.insert(1, {'id': 's1', 'type': 'step', 'tpl': 'frei', 'title': 'Impuls', 'ph': 'ein', 'min': '5', 'soz': 'pl', 'fol': 'text', 'head': 'Impuls', 'text': '', 'quote': '', 'author': '', 'src': '', 'note': '', 'eh': '', 'media': ''})
    lw.setup(pg, b)
    pg.locator('[data-act="area-set"][data-v="pres"]').first.click(); pg.wait_for_timeout(800)
    pg.locator('.pp-th').nth(1).click(); pg.wait_for_timeout(600)
    pg.locator('.pp-big .pr-fit.pr-task').dblclick(); pg.wait_for_timeout(300); assert pg.locator('.pp-big .fe-ed').count() == 1
    pg.keyboard.type('Achten Sie auf '); pg.keyboard.press('Control+b'); pg.keyboard.type('die Wortwahl'); pg.keyboard.press('Control+b'); pg.keyboard.type('.')
    pg.wait_for_timeout(600)
    assert pg.evaluate("__S.sheet.blocks[1].text") == 'Achten Sie auf **die Wortwahl**.'
    h = pg.evaluate("__PS(true).find(s => s.b && s.b.id === 's1') ? 1 : 0")
    pg.evaluate("__OP(0)"); pg.wait_for_timeout(1000)
    for _ in range(8):
        if 'Wortwahl' in pg.locator('.pr .pr-slide').inner_text(): break
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300)
    assert pg.locator('.pr .pr-slide .pr-task b', has_text='die Wortwahl').count() == 1

def test_parallele_abs_gleiche_auftraege_einmal(lw):
    # Parallele ABs (Fenster-/Wandseite): gleiche Aufträge stehen einmal über die ganze Breite, nur abweichende in Spalten
    pg = lw.open(); lw.new_lesson(pg)
    tA = {'id': 'ta', 'type': 'tasks', 'title': '', 'items': [{'text': 'Lesen Sie den Chat.', 'soz': 'ea'}, {'text': 'Analysieren Sie MyAI.', 'soz': 'ga'}, {'text': 'Präsentieren Sie Ihre Ergebnisse.', 'soz': 'ga'}]}
    lw.setup(pg, [tA]); pg.evaluate("__S.sheet.meta.title = 'Fensterseite'; __RE()")
    pg.evaluate("""(() => { const P = __S.sheet; P.abs = [{ id: 'ab1', active: true, meta: { par: true } }, { id: 'ab2', meta: { nr: '', title: 'Wandseite', topic: '', par: true }, zrefs: [],
      blocks: [{ id: 'tb', type: 'tasks', title: '', items: [{ text: 'Lesen Sie den Chat.', soz: 'ea' }, { text: 'Analysieren Sie MetaAI.', soz: 'ga' }, { text: 'Präsentieren Sie Ihre Ergebnisse.', soz: 'ga' }] }] }]; P.meta.par = true; P.abActive = 0; P.stunde = { title: 'Chatbots' }; __RE(); __RP(); })()""")
    pg.wait_for_timeout(500)
    S = pg.evaluate("__PS(true).filter(s => s.k === 'tasks' && s.abpar).map(s => s.segs.map(g => g.t + ':' + (g.t === 'rows' ? g.items.length : g.cols.map(c => c.items.length).join('/'))).join(' '))")
    assert S == ['rows:1 cols:1/1 rows:1'], S
