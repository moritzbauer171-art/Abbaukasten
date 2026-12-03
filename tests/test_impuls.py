"""Impuls zum Ablesen je Folie: Feld im Folienmanager, gespeichert in P.imp; Overlay in der Companion-App lesbar auf dem iPad mini."""
from conftest import OUT
from test_folien import blocks_standard

def test_impuls_feld(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, blocks_standard())
    pg.locator('[data-act="area-set"][data-v="pres"]').first.click(); pg.wait_for_timeout(800)
    pg.locator('.pp-th').nth(1).click(); pg.wait_for_timeout(500)
    t = pg.locator('#pp-panel textarea[data-imp]'); assert t.count() == 1
    t.fill('Schauen Sie sich die Antwort von My AI noch einmal genau an: Wer spricht hier eigentlich – und zu wem?'); pg.wait_for_timeout(400)
    imp = pg.evaluate("__S.sheet.imp"); assert len(imp) == 1 and 'Wer spricht' in list(imp.values())[0], imp
    # andere Folie: leer, eigene Ablage
    pg.locator('.pp-th').nth(2).click(); pg.wait_for_timeout(400)
    assert pg.locator('#pp-panel textarea[data-imp]').input_value() == ''
    pg.locator('.pp-th').nth(1).click(); pg.wait_for_timeout(400)
    assert 'Wer spricht' in pg.locator('#pp-panel textarea[data-imp]').input_value()

def test_impuls_ipad_mini(lw):
    pg = lw.open()
    html = ('<div class="lfc-imp" role="dialog"><div class="lfc-imp-card"><div class="lfc-imp-h"><small>Impuls · Folie 4 von 12</small><button type="button">✕</button></div>'
            '<div class="lfc-imp-t"><p>Schauen Sie sich die Antwort von My AI noch einmal genau an.</p><p><b>Wer spricht hier eigentlich – und zu wem?</b></p><p>Wenn keine Meldungen kommen: Lesen Sie nur den ersten Satz noch einmal laut vor.</p></div>'
            '<div class="lfc-imp-nav"><button type="button">Zurück</button><button type="button" class="pri">Weiter</button></div></div></div>')
    for name, vp in [('hoch', {'width': 744, 'height': 1133}), ('quer', {'width': 1133, 'height': 744})]:
        pg.set_viewport_size(vp)
        pg.evaluate("h => { document.querySelectorAll('.lfc-imp').forEach(x => x.remove()); document.body.insertAdjacentHTML('beforeend', h); }", html); pg.wait_for_timeout(200)
        fs = pg.evaluate("parseFloat(getComputedStyle(document.querySelector('.lfc-imp-t')).fontSize)")
        assert fs >= 24, fs
        r = pg.evaluate("(() => { const c = document.querySelector('.lfc-imp-card').getBoundingClientRect(); return [c.top >= 0, c.bottom <= innerHeight, c.width < innerWidth]; })()")
        assert all(r), r
        pg.screenshot(path=str(OUT / f'impuls_{name}.png'))
