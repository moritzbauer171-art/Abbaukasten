"""Startseite: oben ein Knopf zu allen geteilten Stunden; die Übersicht zeigt sie als Karten mit Suche und Filtern."""
SH = [
  {'id': 's1', 'sheetId': 'x1', 'mine': False, 'title': 'Olimpia und ELIZA', 'klasse': 'Grundkurs', 'fach': 'deutsch', 'text': 'Vergleich von Automat und Chatbot', 'autor': 'Frau Kühn', 'q': '', 'cats': ['Erarbeitung'], 'stufe': 'OS', 'updatedAt': 1797700000000},
  {'id': 's2', 'sheetId': 'x2', 'mine': False, 'title': 'Balladen vortragen', 'klasse': '7b', 'fach': 'deutsch', 'text': '', 'autor': 'Herr Ali', 'q': '', 'cats': ['Vertretungsstunde'], 'stufe': '7', 'updatedAt': 1797600000000},
  {'id': 's3', 'sheetId': 'x3', 'mine': True, 'title': 'Nähe als Strategie', 'klasse': 'Grundkurs', 'fach': 'deutsch', 'text': '', 'autor': 'Moritz', 'q': '', 'cats': ['Einstieg in ein Thema'], 'stufe': 'OS', 'updatedAt': 1797500000000}]

def test_uebersicht_geteilte(lw):
    pg = lw.open(); lw.new_lesson(pg)
    pg.evaluate("L => { __S.shared = L; __S.sharedAt = Date.now() + 1e9; }", SH)
    pg.click('.brand .logo'); pg.wait_for_timeout(800)
    b = pg.locator('#home-root .hm-hero-a [data-hm="shared"]'); assert b.count() == 1 and '2' in b.inner_text()
    b.click(); pg.wait_for_timeout(500)
    assert pg.locator('#home-root #hm-t').inner_text() == 'Geteilte Stunden'
    assert pg.locator('#home-root .hm-shc').count() == 3
    # Filter Stufe Oberstufe
    pg.click('#home-root .hm-chip[data-f="stufe"][data-v="OS"]'); pg.wait_for_timeout(300)
    assert pg.locator('#home-root .hm-shc').count() == 2
    # Suche
    pg.click('#home-root .hm-chip[data-f="stufe"][data-v="OS"]'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/geteilt_all.png'); pg.click('#home-root .hm-chip[data-f="stufe"][data-v="OS"]'); pg.wait_for_timeout(300)
    pg.fill('#hm-sq', 'eliza'); pg.wait_for_timeout(600)
    assert pg.locator('#home-root .hm-shc').count() == 1 and 'Olimpia' in pg.locator('#home-root .hm-shc').inner_text()
    pg.screenshot(path='/tmp/geteilt.png')
    pg.click('#home-root [data-hm="sf-reset"]'); pg.wait_for_timeout(300)
    pg.click('#home-root .seg [data-f="mine"][data-v="ich"]'); pg.wait_for_timeout(300)
    assert pg.locator('#home-root .hm-shc').count() == 1 and pg.locator('#home-root [data-hm="edit"]').count() == 1
    # zurück zur Startseite
    pg.click('#home-root [data-hm="back"]'); pg.wait_for_timeout(300)
    assert pg.locator('#home-root .hm-hero').count() == 1
    assert not lw.errs, lw.errs
