"""Zeit der Stunde gut sichtbar unter dem Stundentitel (linke Leiste)."""
def setup2(lw, school='Georg-Herwegh-Gymnasium'):
    pg = lw.open(); lw.new_lesson(pg)
    pg.evaluate("""s => { const P = __S.sheet; P.meta.school = s; P.abs = [{ id: 'a1', active: true }, { id: 'a2', meta: { nr: '2', title: 'Zwei' }, zrefs: [], blocks: [] }]; P.abActive = 0; P.stunde = { title: 'Blutwoche' }; __RE(); __RP(); }""", school)
    pg.wait_for_timeout(500); return pg

def test_zeitfenster_knopf(lw):
    pg = setup2(lw)
    z = pg.locator('#editor .ab-bar .st-zeit'); assert z.count() == 1
    # direkt unter dem Titel der Stunde
    assert pg.evaluate("(() => { const t = document.querySelector('#editor .ab-st'); return t && t.nextElementSibling && t.nextElementSibling.classList.contains('st-zeit'); })()")
    assert pg.locator('#editor .st-zr').count() == 0; pg.click('#editor .st-zh')  # erst ein Klick zeigt Beginn und Länge
    pg.locator('#editor [data-act="stz-slot"][data-z="ghg75"]').click(); pg.wait_for_timeout(300)
    assert pg.evaluate("[__S.sheet.meta.vp.start, __S.sheet.meta.lesson, __S.sheet.meta.vp.slot]") == ['08:15', '75', 'ghg75']
    assert '8:15–9:30 Uhr' in pg.locator('#editor .st-zh b').inner_text()
    pg.click('#editor .st-zh'); assert pg.locator('#editor [data-z="ghg75"]').get_attribute('aria-pressed') == 'true'
    pg.screenshot(path='/tmp/stz.png')

def test_eigene_zeit(lw):
    pg = setup2(lw, 'Waldseeschule')
    pg.click('#editor .st-zh'); inp = pg.locator('#editor [data-stz="start"]'); inp.fill('10.05'); inp.press('Tab'); pg.wait_for_timeout(300)
    l = pg.locator('#editor [data-stz="len"]'); l.fill('90'); l.press('Tab'); pg.wait_for_timeout(300)
    assert pg.evaluate("[__S.sheet.meta.vp.start, __S.sheet.meta.lesson]") == ['10:05', '90']
    assert '10:05–11:35 Uhr' in pg.locator('#editor .st-zh b').inner_text()
