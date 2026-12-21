"""Bausteinliste: Häufig genutzte Bausteine stehen oben, in den Gruppen sortiert nach Nutzung; die Zählung wird im Konto gespeichert."""
def add(pg, label):
    pg.click('#editor [data-act="bk-open"]'); pg.wait_for_timeout(250)
    pg.locator(f'#bk-list .bk-it:has(b:text-is("{label}"))').first.click(); pg.wait_for_timeout(350)

def test_haeufig_genutzt(lw):
    pg = lw.open(); lw.new_lesson(pg); pg.wait_for_timeout(400)
    for _ in range(3): add(pg, 'Zitat')
    for _ in range(2): add(pg, 'Filmische Mittel')
    add(pg, 'Tabelle')
    pg.click('#editor [data-act="bk-open"]'); pg.wait_for_timeout(300)
    top = pg.locator('#bk-list .bk-g.bk-top')
    assert top.count() == 1 and 'Häufig genutzt' in top.locator('small').first.inner_text()
    assert top.locator('.bk-it b').all_inner_texts() == ['Zitat', 'Filmische Mittel']
    # nicht doppelt in den Gruppen
    assert pg.locator('#bk-list .bk-it b:text-is("Zitat")').count() == 1
    pg.wait_for_timeout(2500)
    u = pg.evaluate("JSON.parse(localStorage.getItem('fakedb')).ab_einstellungen[0].data.bkUse")
    assert u['quote'][0] == 3 and u['film'][0] == 2 and u['table'][0] == 1, u
    assert not lw.errs, lw.errs

def test_basis_zeigt_oft_genutzte(lw):
    pg = lw.open(init="localStorage.setItem('abw.umfang', JSON.stringify('basis')); localStorage.setItem('abw.bkuse', JSON.stringify({ film: [4, 1] }));"); lw.new_lesson(pg); pg.wait_for_timeout(400)
    pg.evaluate("() => { if (__S.prefs) __S.prefs.bkUse = { film: [4, 1] }; }")
    pg.click('#editor [data-act="bk-open"]'); pg.wait_for_timeout(300)
    assert 'Filmische Mittel' in pg.locator('#bk-list .bk-top').inner_text()
    assert 'Suchsel' not in pg.locator('#bk-list').inner_text()
    assert not lw.errs, lw.errs
