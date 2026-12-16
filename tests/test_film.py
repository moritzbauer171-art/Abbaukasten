"""Filmische Mittel (Deutsch): Bildkarten in allen Bereichen und Arten, Erwartungen nur in der Lehrerfassung, Storyboard, Filmprotokoll, Word-Export."""
from test_quer_beschriftung import docx

def put(pg, blocks):
    pg.evaluate("bs => { __S.sheet.blocks = bs; __RE(); __RP(); }", blocks); pg.wait_for_timeout(900)

def test_film_karten(lw):
    pg = lw.open(); lw.new_lesson(pg)
    # Palette im Fach Deutsch hat die drei neuen Bausteine
    ks = pg.evaluate("__FM.pal()")
    assert 'film' in ks and 'storyboard' in ks and 'filmprotokoll' in ks
    cats = pg.evaluate("__FM.cats()")
    put(pg, [{'id': 'f%d' % i, 'type': 'film', 'fk': c, 'fm': 'merke', 'on': {}} for i, c in enumerate(cats)])
    n = pg.evaluate("__FM.n()")
    assert pg.locator('#pages .film-p > svg').count() == n
    assert pg.locator('#pages .film-w').count() == n
    pg.screenshot(path='tests/_out/film_merke.png', full_page=True)
    # Abwählen einer Karte, Benennen mit Wortspeicher
    put(pg, [{'id': 'g', 'type': 'film', 'fk': 'groesse', 'fm': 'benennen', 'bank': True, 'mix': True, 'seed': 3, 'on': {'groesse_weit': False}, 'lines': 0}])
    assert pg.locator('#pages .film-c').count() == 7 and pg.locator('#pages .film-bank span').count() == 7
    assert pg.locator('#pages .film-sol').count() == 0 and pg.locator('#pages .film-ln-t').count() == 7
    pg.get_by_role('button', name='Lehrerfassung').first.click(); pg.wait_for_timeout(900)
    assert pg.locator('#pages .film-sol').count() == 7
    pg.get_by_role('button', name='Schülerfassung').first.click(); pg.wait_for_timeout(600)
    # Eigene Auswahl, Wirkung
    put(pg, [{'id': 'e', 'type': 'film', 'fk': 'eigene', 'fm': 'wirkung', 'on': {'groesse_nah': True, 'perspektive_frosch': True, 'ton_stille': True}}])
    assert pg.locator('#pages .film-c').count() == 3 and pg.locator('#pages .film-c .film-ln').count() == 9
    # Storyboard
    put(pg, [{'id': 's', 'type': 'film', 'fk': 'storyboard', 'n': 4, 'cols': 2, 'lines': 2, 'sb': [{'eh': 'Totale: Nathanael am Fenster'}]}])
    assert pg.locator('#pages .sb-box').count() == 4 and pg.locator('#pages .sb-f').count() == 16
    pg.get_by_role('button', name='Lehrerfassung').first.click(); pg.wait_for_timeout(900)
    assert 'Nathanael' in pg.locator('#pages .sb-box').first.inner_text()
    pg.get_by_role('button', name='Schülerfassung').first.click(); pg.wait_for_timeout(600)
    # Editor: Bereich wechseln baut die Auswahl neu
    put(pg, [{'id': 'h', 'type': 'film', 'fk': 'groesse', 'fm': 'merke', 'on': {}}])
    assert pg.evaluate("__FM.sum(__S.sheet.blocks[0])").startswith('Einstellungsgrößen · 8 Karten')
    # Word
    put(pg, [{'id': 'w1', 'type': 'film', 'fk': 'perspektive', 'fm': 'merke', 'on': {}}, {'id': 'w2', 'type': 'film', 'fk': 'storyboard', 'n': 3}])
    xml = docx(pg, 'film.docx'); assert 'Froschperspektive' in xml and 'STORYBOARD' in xml and 'Einstellungsgröße' in xml
    assert not lw.errs, lw.errs

def test_filmprotokoll_aus_palette(lw):
    pg = lw.open(); lw.new_lesson(pg)
    b = pg.evaluate("__FM.pb('filmprotokoll', 'table')")
    assert b['type'] == 'table' and b['cols'][3] == 'Einstellungsgröße' and len(b['rows']) == 6
    s = pg.evaluate("__FM.pb('storyboard', 'film')"); assert s['fk'] == 'storyboard' and s['n'] == 6
    assert not lw.errs, lw.errs
