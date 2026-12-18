"""Arbeitsteilige Aufgaben auf einem Blatt nebeneinander, mit Markierung je Spalte (Wandseite / Fensterseite)."""
from test_quer_beschriftung import docx

T = lambda t: {'text': t, 'tag': ''}

def put(pg, blocks):
    pg.evaluate("bs => { __S.sheet.blocks = bs; __RE(); __RP(); }", blocks); pg.wait_for_timeout(900)

def test_nebeneinander(lw):
    pg = lw.open(); lw.new_lesson(pg)
    B = [{'id': 't0', 'type': 'tasks', 'title': '', 'items': [T('Lies den Text.')]},
         {'id': 'ta', 'type': 'tasks', 'title': 'Olimpia', 'nb': True, 'items': [T('Beschreibe Olimpia.'), T('Deute ihr „Ach!“.')]},
         {'id': 'tb', 'type': 'tasks', 'title': 'Samantha', 'par': True, 'items': [T('Beschreibe Samantha.'), T('Deute ihre Stimme.')]},
         {'id': 'tc', 'type': 'tasks', 'title': '', 'items': [T('Vergleicht.')]}]
    put(pg, B)
    ps = pg.locator('#pages .blk-parside')
    assert ps.count() == 1 and ps.locator('.ps-col').count() == 2
    labs = ps.locator('.ps-lab').all_inner_texts(); assert [x.strip().lower() for x in labs] == ['wandseite', 'fensterseite']
    nos = [x.strip() for x in pg.locator('#pages .task-no').all_inner_texts()]
    assert nos == ['1', '2', '3', '2', '3', '4'], nos
    # Spalten stehen wirklich nebeneinander
    c = ps.locator('.ps-col'); assert abs(c.nth(0).bounding_box()['y'] - c.nth(1).bounding_box()['y']) < 2
    pg.locator('#pages .page').first.screenshot(path='tests/_out/parside.png')
    # eigene Markierung, aus: wieder untereinander
    B[2]['seite'] = 'Tafelseite'; put(pg, B)
    assert 'TAFELSEITE' in pg.locator('#pages .blk-parside').inner_text().upper()
    import re; xml = ''.join(re.findall(r'<w:t[^>]*>([^<]*)', docx(pg, 'parside.docx'))); assert 'WANDSEITE' in xml and 'TAFELSEITE' in xml and 'Beschreibe Samantha' in xml
    B[1].pop('nb'); B[2].pop('seite'); put(pg, B)
    assert pg.locator('#pages .blk-parside').count() == 0 and pg.locator('#pages .ps-lab').count() == 0
    assert not lw.errs, lw.errs

def test_editor_schalter(lw):
    pg = lw.open(); lw.new_lesson(pg)
    put(pg, [{'id': 'ta', 'type': 'tasks', 'title': '', 'items': [T('A')]}, {'id': 'tb', 'type': 'tasks', 'title': '', 'par': True, 'items': [T('B')]}])
    pg.locator('#pages [data-bid="tb"]').first.click(); pg.wait_for_timeout(600)
    cb = pg.locator('#editor .card[data-bid="tb"] [data-act="par-nb"]'); assert cb.count() == 1
    cb.click(); pg.wait_for_timeout(900)
    assert pg.evaluate("__S.sheet.blocks[0].nb") is True
    assert pg.locator('#pages .blk-parside').count() == 1
    assert not lw.errs, lw.errs
