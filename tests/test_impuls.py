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
    pg = lw.open(); pg.set_viewport_size({'width': 744, 'height': 1133})
    txt = 'Schauen Sie sich die Antwort von My AI noch einmal genau an.\\n**Wer spricht hier eigentlich – und zu wem?**\\nWenn keine Meldungen kommen: Lesen Sie nur den ersten Satz noch einmal laut vor.'
    pg.evaluate(f"""document.body.insertAdjacentHTML('beforeend', `<div class="lfc-imp" role="dialog"><div class="lfc-imp-h"><small>Impuls · Folie 4</small><button type="button">Schließen</button></div><div class="lfc-imp-t">${{parasHTML ? '' : ''}}<p>Schauen Sie sich die Antwort von My AI noch einmal genau an.</p><p><b>Wer spricht hier eigentlich – und zu wem?</b></p><p>Wenn keine Meldungen kommen: Lesen Sie nur den ersten Satz noch einmal laut vor.</p></div></div>`)""") if False else None
    pg.evaluate("""document.body.insertAdjacentHTML('beforeend', '<div class="lfc-imp" role="dialog"><div class="lfc-imp-h"><small>Impuls · Folie 4</small><button type="button">Schließen</button></div><div class="lfc-imp-t"><p>Schauen Sie sich die Antwort von My AI noch einmal genau an.</p><p><b>Wer spricht hier eigentlich – und zu wem?</b></p><p>Wenn keine Meldungen kommen: Lesen Sie nur den ersten Satz noch einmal laut vor.</p></div></div>')""")
    fs = pg.evaluate("parseFloat(getComputedStyle(document.querySelector('.lfc-imp-t')).fontSize)")
    assert fs >= 28, fs
    pg.screenshot(path=str(OUT / 'impuls_ipad.png'))
