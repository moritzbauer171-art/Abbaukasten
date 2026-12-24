"""Bausteinliste: Häufig genutzte Bausteine stehen oben, in den Gruppen sortiert nach Nutzung; die Zählung wird im Konto gespeichert."""
def add(pg, label):
    pg.click('#editor [data-act="bk-open"]'); pg.wait_for_timeout(250)
    pg.locator(f'#bk-list .bk-fam .bk-it:has(b:text-is("{label}"))').first.click(); pg.wait_for_timeout(350)

def test_haeufig_genutzt(lw):
    pg = lw.open(); lw.new_lesson(pg); pg.wait_for_timeout(400)
    for _ in range(3): add(pg, 'Zitat')
    for _ in range(2): add(pg, 'Filmische Mittel')
    add(pg, 'Tabelle')
    pg.click('#editor [data-act="bk-open"]'); pg.wait_for_timeout(300)
    top = pg.locator('#bk-list .bk-g.bk-top')
    assert top.count() == 1 and 'Häufig genutzt' in top.locator('small').first.inner_text()
    assert top.locator('.bk-v').all_inner_texts() == ['Zitat', 'Filmische Mittel']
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

def test_verwandte_bausteine_teilen_sich_eine_kachel(lw):
    """Statt 21 Kacheln stehen 13 da; jede Art bleibt mit einem Klick erreichbar."""
    pg = lw.open(); lw.new_lesson(pg); pg.wait_for_timeout(300); pg.click('#editor [data-act="bk-open"]'); pg.wait_for_timeout(300)
    K = pg.evaluate("() => [...document.querySelectorAll('#bk-list .bk-g')].filter(g => /^(Material|Aufgaben und Übungen|Gestaltung)/.test(g.innerText)).flatMap(g => [...g.querySelectorAll('.bk-fam')].map(f => [f.querySelector('b').innerText, [...f.querySelectorAll('.bk-v')].map(v => v.innerText)]))")
    assert len(K) == 13, K; D = dict((a, b) for a, b in K); assert D['Material'] == ['Gedicht', 'Post', 'Chat'] and D['Filmische Mittel'] == ['Storyboard', 'Protokoll'] and D['Zuordnen'] == ['Sortieren'] and D['Bild'] == ['mit Beschriftungen'], K
    # Schritte, Tafel und Druckvorlagen erst auf Wunsch
    assert 'Tafelbild' not in pg.inner_text('#bk-list'); pg.click('#bk-list [data-act="bk-all"]'); pg.wait_for_timeout(300); assert 'Tafelbild' in pg.inner_text('#bk-list')
    pg.click('#bk-list .bk-v:text-is("Gedicht")'); pg.wait_for_timeout(500); b = pg.evaluate("__S.sheet.blocks.find(x => x.id === __S.sel)"); assert b['type'] == 'material' and b['form'] == 'gedicht'
    # Die Suche findet jede Art einzeln
    pg.click('#editor [data-act="bk-open"]'); pg.fill('[data-bkq]', 'storyboard'); pg.wait_for_timeout(300); assert pg.locator('#bk-list .bk-it').first.inner_text().startswith('Storyboard'); pg.keyboard.press('Enter'); pg.wait_for_timeout(500)
    assert pg.evaluate("__S.sheet.blocks.find(x => x.id === __S.sel).fk") == 'storyboard'

def test_aussehen_zeigt_zuerst_das_wichtige(lw):
    pg = lw.open(); lw.new_lesson(pg); pg.click('[data-pv="dz-page"]'); pg.wait_for_timeout(300); t = pg.inner_text('#dz'); assert 'Papier' in t and 'Abstand zwischen den Bausteinen' not in t
    pg.click('#dz .more-b'); pg.wait_for_timeout(300); assert 'Abstand zwischen den Bausteinen' in pg.inner_text('#dz')
