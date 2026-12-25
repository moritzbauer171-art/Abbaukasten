"""Folien ausgeben: PowerPoint aus einzelnen, bearbeitbaren Objekten und PDF (Folien, Handzettel, Notizen), Auswahl im Fenster."""
import collections, io, re, zipfile
import pytest
from test_folien_layouts import ed, step, jpg, th

TF = {'type': 'tafel', 'pres': True, 'stufig': True, 'cols': ['', ''], 'rows': [['', '']], 'center': '', 'branches': [], 'steps': [], 'poles': {'l': '', 'r': '', 'm': ''}, 'scale': [], 'nodes': [], 'rels': []}
BL = [step('a', head='Merkmale', text='Das Gedicht hat:\n- eine klare Form\n- viele Bilder', stufig=True, ph='ein', min=5, note='Kommentarlos zeigen', eh='nennen Merkmale'),
      {'id': 't1', 'type': 'tasks', 'min': '10', 'timer': 'klick', 'items': [{'text': 'Beschreiben Sie die Lage & die „Stimmung“.', 'soz': 'ea', 'eh': 'Bedauern', 'tips': ['Lies Zeile 3.']}]},
      {**TF, 'id': 'c1', 'title': 'Nähe', 'tpl': 'cluster', 'center': 'Nähe', 'branches': [{'h': 'Sprache', 't': 'Du-Anrede'}, {'h': 'Form', 't': 'kurze Sätze'}]},
      {**TF, 'id': 'c2', 'title': 'Vergleich', 'tpl': 'gegen', 'cols': ['Nähe', 'Distanz'], 'rows': [['Du', 'Sie'], ['Emojis', 'Passiv']]},
      step('q', fol='quiz', head='Quiz', text='', qz=[{'t': 'mc', 'q': 'Wer schließt den Laden?', 'o': ['Alma', 'Jens', '', ''], 'ok': 0, 'a': ''}], ph='sich'),
      step('e', head='Exit-Ticket', text='Beantworten Sie die Fragen.', exit=True, qs='Was ist neu?', link='https://example.org/umfrage?a=1&b=2', ph='refl'), step('b', fol='tb', head='Bild', text='Was fällt auf?', fimg=jpg('#C96'))]

def fenster(pg, f): pg.click('.pp-mehrb'); pg.locator('#pp-menu button', has_text='PowerPoint oder PDF').click(); pg.wait_for_timeout(300); pg.click(f'[data-f="fmt"][data-v="{f}"]'); pg.wait_for_timeout(200)
def laden(pg):
    with pg.expect_download(timeout=120000) as d: pg.click('[data-act="out-go"]')
    pg.wait_for_timeout(200); return d.value.suggested_filename, open(d.value.path(), 'rb').read()
def pptx(b): z = zipfile.ZipFile(io.BytesIO(b)); n = len([x for x in z.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml', x)]); return z, [z.read(f'ppt/slides/slide{i}.xml').decode() for i in range(1, n + 1)]
def ok(pg, k, an): c = pg.locator(f'[data-fxo="{k}"]'); (c.check if an else c.uncheck)(); pg.wait_for_timeout(200)
txt = lambda x: ' | '.join(''.join(re.findall(r'<a:t>(.*?)</a:t>', p)) for p in re.findall(r'<a:p>.*?</a:p>', x, re.S))

def test_powerpoint_aus_einzelnen_objekten(lw):
    pg = ed(lw, BL); fenster(pg, 'pptx'); assert pg.locator('#fx-n').inner_text() == '9' and pg.locator('.out-what').count() == 0; name, b = laden(pg); z, X = pptx(b); assert name.endswith('_Praesentation.pptx') and len(X) == 9
    for x in X: assert max(collections.Counter(re.findall(r'<p:cNvPr id="(\d+)"', x)).values()) == 1 and not re.search(r'fx\d+x\d', x)
    assert not [n for n in z.namelist() if n.endswith('/')]; th1 = z.read('ppt/theme/theme1.xml').decode(); assert '<a:accent1><a:srgbClr val="1F4FA0"/>' in th1 or re.search(r'<a:accent1><a:srgbClr val="[0-9A-F]{6}"/></a:accent1>', th1); assert 'schemeClr val="accent1"' in X[2]
    # Überschrift und Text stehen in den Platzhaltern, Neue Folie bietet dieselben Layouts
    assert re.search(r'type="title".*?Merkmale', X[1], re.S) and re.search(r'type="body".*?Das Gedicht hat', X[1], re.S); L = ' '.join(z.read(n).decode() for n in z.namelist() if 'slideLayouts/slideLayout' in n and n.endswith('.xml')); assert all(f'name="{n}"' in L for n in ['Titelfolie', 'Zwei Spalten', 'Überschrift und Text', 'Leer'])
    # Schritt für Schritt: je Klick ein Teil, auch Verbindungslinien und Tabellenzeilen
    k = lambda x: x.count('nodeType="clickEffect"'); assert k(X[1]) == 2 and k(X[3]) == 2 and k(X[4]) == 2 and X[4].count('<a:tbl>') == 3 and k(X[2]) == 1 and '10 Min.' in txt(X[2])
    ids = set(re.findall(r'<p:cNvPr id="(\d+)"', X[4])); assert set(re.findall(r'spTgt spid="(\d+)"', X[4])) <= ids and 'grpId' not in X[4]
    # Quiz mit Lösung als eigener Folie, Link sauber, Bild mit runden Ecken
    assert 'LÖSUNG' in txt(X[6]).upper() and 'LÖSUNG' not in txt(X[5]).upper(); R = ''.join(z.read(n).decode() for n in z.namelist() if 'slides/_rels' in n); assert 'a=1&amp;b=2' in R; assert 'prst="roundRect"' in re.search(r'<p:pic>.*?</p:pic>', X[8], re.S).group(0)
    N = [z.read(n).decode() for n in z.namelist() if re.fullmatch(r'ppt/notesSlides/notesSlide\d+\.xml', n)]; assert any('Kommentarlos zeigen' in x and 'nennen Merkmale' in x for x in N)
    # Ohne Notizen und ohne Lösungen
    fenster(pg, 'pptx'); ok(pg, 'notizen', False); ok(pg, 'loes', False); assert pg.locator('#fx-n').inner_text() == '8'; z, X = pptx(laden(pg)[1]); assert len(X) == 8 and not any('Kommentarlos' in z.read(n).decode() for n in z.namelist() if n.endswith('.xml')); assert not lw.errs, lw.errs

def test_pdf_folien_handzettel_und_notizen(lw):
    pypdf = pytest.importorskip('pypdf'); pg = ed(lw, BL); P = {}
    for a in ['1', '3', '6', 'n']: fenster(pg, 'pdf'); pg.click(f'[data-f="fxblatt"][data-v="{a}"]'); pg.wait_for_timeout(200); n, b = laden(pg); P[a] = (n, pypdf.PdfReader(io.BytesIO(b)))
    n, r = P['1']; assert n.endswith('_Praesentation.pdf') and len(r.pages) == 9 and round(float(r.pages[0].mediabox.width) / float(r.pages[0].mediabox.height), 2) == 1.78
    t = r.pages[2].extract_text(); assert 'Beschreiben Sie' in t and '„Stimmung“' in t; assert any('a=1&b=2' in str((x.get_object().get('/A') or {}).get('/URI')) for x in r.pages[7].get('/Annots') or []) and len(r.outline) == 9 and 'Merkmale' in r.outline[1].title
    assert len(P['3'][1].pages) == 3 and len(P['6'][1].pages) == 2 and 'mit-Linien' in P['3'][0] and float(P['3'][1].pages[0].mediabox.height) > 800
    t = [x.extract_text() for x in P['n'][1].pages]; assert len(t) == 9 and 'Kommentarlos zeigen' in t[1] and 'Bedauern' in t[2] and 'Lies Zeile 3.' in t[2] and not any('Bedauern' in x.extract_text() for x in P['3'][1].pages)
    # Die Wahl wird gemerkt
    pg.click('.pp-mehrb'); pg.locator('#pp-menu button', has_text='PDF').click(); pg.wait_for_timeout(300); assert pg.locator('[data-f="fmt"][data-v="pdf"]').get_attribute('aria-pressed') == 'true' and pg.locator('[data-f="fxblatt"][data-v="n"]').get_attribute('aria-pressed') == 'true' and pg.locator('.fx-host').count() == 0; assert not lw.errs, lw.errs

def test_nur_ausgewaehlte_folien(lw):
    pg = ed(lw, BL); th(pg, 1).click(); th(pg, 2).click(modifiers=['Shift']); pg.wait_for_timeout(300); th(pg, 2).click(button='right'); pg.locator('#pp-menu button', has_text='2 Folien ausgeben').click(); pg.wait_for_timeout(300); assert pg.locator('#fx-n').inner_text() == '2' and pg.locator('.fx-pick').count() == 0
    X = pptx(laden(pg)[1])[1]; assert len(X) == 2 and 'Merkmale' in txt(X[0]); th(pg, 1).click(); pg.wait_for_timeout(200); th(pg, 1).click(button='right'); pg.locator('#pp-menu button', has_text='Diese Folie ausgeben').click(); pg.wait_for_timeout(300); assert 'Folie ·' in pg.locator('.fx-info').inner_text(); pg.click('[data-f="fxnur"][data-v="alle"]'); pg.wait_for_timeout(200); assert pg.locator('#fx-n').inner_text() == '9'
    # Abwählen im Fenster zählt mit
    pg.locator('.fx-pick summary').click(); pg.locator('.fx-pick [data-prk="title"]').uncheck(); pg.wait_for_timeout(200); assert pg.locator('#fx-n').inner_text() == '8'; assert not lw.errs, lw.errs

def test_ausgeben_knopf_und_handy(lw):
    pg = ed(lw, BL); pg.click('#btn-out'); pg.wait_for_timeout(400); assert pg.locator('.out-what').count() == 1 and pg.locator('.out-fmt').all_inner_texts()[0].startswith('PowerPoint') and pg.locator('.out-fmt').count() == 2; pg.click('.ow[data-v="blatt"]'); pg.wait_for_timeout(300); assert pg.locator('.out-fmt').count() >= 4 and pg.locator('.fx-lays').count() == 0
    pg.click('.ow[data-v="pres"]'); pg.wait_for_timeout(300); assert pg.locator('.fx-info').count() == 1; pg.keyboard.press('Escape')
    h = lw.open(viewport={'width': 390, 'height': 844}); lw.new_lesson(h); lw.setup(h, BL); h.evaluate("document.querySelector('[data-act=\"area-set\"][data-v=\"pres\"]').click()"); h.wait_for_timeout(500); h.locator('[data-act="pres-pptx"]').first.click(); h.wait_for_timeout(400); h.click('[data-f="fmt"][data-v="pdf"]'); h.wait_for_timeout(200); b = h.locator('.dlg').bounding_box(); assert b['width'] <= 390 and h.locator('[data-act="out-go"]').bounding_box()['y'] < 844; assert not lw.errs, lw.errs

def test_ganze_stunde_mit_folien_pdf(lw):
    pg = ed(lw, BL[:2]); pg.click('#btn-out'); pg.wait_for_timeout(300); pg.click('.ow-all'); pg.wait_for_timeout(300); pg.locator('[data-whole="fpdf"]').check(); pg.wait_for_timeout(300); assert 'dazu als PDF' in pg.locator('.out-whole').inner_text()
    with pg.expect_download(timeout=120000) as d: pg.click('[data-act="out-stunde"]')
    N = zipfile.ZipFile(d.value.path()).namelist(); assert any(n.endswith('_Praesentation.pdf') for n in N) and any(n.endswith('_Praesentation.pptx') for n in N), N; assert not lw.errs, lw.errs

def test_lange_ueberschrift_wird_nicht_abgeschnitten(lw):
    H = ['Eine etwas zu lange Überschrift für eine einzige Zeile auf dieser Folie', 'Eine sehr lange Überschrift, die auf der Folie über zwei Zeilen läuft, weil sie so viel erklären will und noch mehr']
    pg = ed(lw, [step('a', head=H[0]), step('b', head=H[1], text='1. eins\n2. zwei'), step('c', head='Kurz')]); M = "(() => { const t = document.querySelector('.pp-big .pr-ttl'), c = getComputedStyle(t); return [t.scrollWidth <= t.clientWidth + 1, t.classList.contains('zwei'), parseFloat(c.fontSize), Math.round(t.offsetHeight / parseFloat(c.lineHeight))]; })()"
    a = pg.evaluate(M); th(pg, 2).click(); pg.wait_for_timeout(400); b = pg.evaluate(M); th(pg, 3).click(); pg.wait_for_timeout(400); c = pg.evaluate(M); assert a[0] and not a[1] and 34 < a[2] < 48 and b[0] and b[1] and b[3] == 2 and c == [True, False, 48, 1], (a, b, c)
    fenster(pg, 'pptx'); X = pptx(laden(pg)[1])[1]; assert H[1] in txt(X[2]) and 'type="arabicPeriod"' in X[2] and re.search(r'<a:buClr>.{0,80}<a:buSzPct', X[2]); assert not lw.errs, lw.errs
