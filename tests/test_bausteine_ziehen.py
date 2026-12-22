"""Bausteine am Rechner mit der Maus ziehen; das Mausrad scrollt dabei weiter."""
from conftest import blocks_standard
IDS = "() => __S.sheet.blocks.map(b => b.id)"
def start(lw):
    pg = lw.open(viewport={'width': 1440, 'height': 900}); lw.new_lesson(pg); lw.setup(pg, blocks_standard()); return pg
def mid(pg, sel, last=False):
    l = pg.locator(sel); b = (l.last if last else l.first).bounding_box(); return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2, b

def test_auf_dem_blatt_mit_mausrad(lw):
    pg = start(lw); ids = pg.evaluate(IDS); x, y, _ = mid(pg, '#pages .blk-info')
    pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x, y + 30, steps=4)
    assert pg.locator('.bd-ghost').count() == 1
    top = pg.evaluate("document.querySelector('#preview-scroll').scrollTop")
    pg.mouse.move(x, 450); pg.mouse.wheel(0, 3000); pg.wait_for_timeout(400)
    assert pg.evaluate("document.querySelector('#preview-scroll').scrollTop") > top + 300
    _, y2, b = mid(pg, '#pages [data-bid="k1"]'); assert 0 < y2 < 900, b
    pg.mouse.move(x, b['y'] + b['height'] - 4, steps=3); assert pg.locator('.bd-line').is_visible(); pg.screenshot(path='tests/_out/ziehen.png')
    pg.mouse.up(); pg.wait_for_timeout(700)
    r = pg.evaluate(IDS); assert r.index('i1') == r.index('k1') + 1 and sorted(r) == sorted(ids), r
    assert pg.locator('.bd-ghost').count() == 0 and pg.locator('#pages .ib-ed').count() == 0
    assert not lw.errs, lw.errs

def test_karte_mit_mausrad_und_esc(lw):
    pg = start(lw); ids = pg.evaluate(IDS); x, y, _ = mid(pg, '#editor .card[data-bid="q1"] .card-h')
    pg.locator('#editor .card[data-bid="q1"] .card-h').scroll_into_view_if_needed(); x, y, _ = mid(pg, '#editor .card[data-bid="q1"] .card-h')
    pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x, y + 20, steps=3); pg.mouse.wheel(0, 60); pg.wait_for_timeout(200)
    pg.keyboard.press('Escape'); pg.mouse.up(); pg.wait_for_timeout(200); assert pg.evaluate(IDS) == ids
    pg.evaluate("document.querySelector('#editor').scrollTop = 0"); pg.wait_for_timeout(200)
    x, y, _ = mid(pg, '#editor .card[data-bid="q1"] .card-h'); pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x, y + 20, steps=3)
    _, _, b = mid(pg, '#editor .card[data-bid="i1"]'); pg.mouse.move(x, b['y'] + b['height'] - 3, steps=3); pg.mouse.up(); pg.wait_for_timeout(500)
    assert pg.evaluate(IDS)[:2] == ['i1', 'q1'], pg.evaluate(IDS)
    # von der Karte links aufs Blatt; danach rückgängig
    now = pg.evaluate(IDS); x, y, _ = mid(pg, '#editor .card[data-bid="q1"] .card-h'); pg.mouse.move(x, y); pg.mouse.down(); _, _, b = mid(pg, '#pages [data-bid="i1"]')
    pg.mouse.move(b['x'] + 60, b['y'] + 3, steps=8); pg.mouse.up(); pg.wait_for_timeout(500); assert pg.evaluate(IDS)[:2] == ['q1', 'i1']
    pg.locator('.bar [data-act="undo"]').first.click(); pg.wait_for_timeout(500); assert pg.evaluate(IDS) == now
    assert not lw.errs, lw.errs

def test_klick_und_markieren_bleiben(lw):
    pg = start(lw); ids = pg.evaluate(IDS)
    pg.locator('#pages [data-bid="i1"] [data-ib="text"]').click(); pg.wait_for_timeout(300); assert pg.locator('#pages .ib-ed').count() == 1
    x, y, b = mid(pg, '#pages .ib-ed'); pg.mouse.move(b['x'] + 5, y); pg.mouse.down(); pg.mouse.move(b['x'] + 120, y, steps=4); pg.mouse.up()
    assert len(pg.evaluate("getSelection().toString()")) > 3 and pg.evaluate(IDS) == ids
    # Material über den Griff in der Leiste
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); x, y, b = mid(pg, '#pages [data-bid="m1"]'); pg.mouse.move(x, b['y'] + 60); pg.wait_for_timeout(300)
    x, y, _ = mid(pg, '#pv-tools .pvt-l'); pg.mouse.move(x, y, steps=5); pg.mouse.down(); _, _, q = mid(pg, '#pages [data-bid="q1"]'); pg.mouse.move(q['x'] + 80, q['y'] + 2, steps=6); pg.mouse.up(); pg.wait_for_timeout(600)
    assert pg.evaluate(IDS)[0] == 'm1', pg.evaluate(IDS)
    assert not lw.errs, lw.errs
