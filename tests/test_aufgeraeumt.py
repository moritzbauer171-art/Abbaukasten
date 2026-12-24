"""Aufgeräumter Editor: nur die aktive Aufgabe offen, eine Suche, zwei Leisten, kein leerer Kasten in Basis."""
from conftest import blocks_standard
BASIS = "if (!sessionStorage.getItem('b0')) { localStorage.setItem('abw.umfang', JSON.stringify('basis')); sessionStorage.setItem('b0', '1'); }"
OFFEN = "() => [...document.querySelectorAll('#editor .card[data-bid=\"k1\"] .task-ed')].map(n => !n.classList.contains('zu'))"

def test_nur_die_aktive_aufgabe_ist_offen(lw):
    pg = lw.open(); lw.new_lesson(pg); lw.setup(pg, blocks_standard()); pg.click('#editor .card[data-bid="k1"] .card-h'); pg.wait_for_timeout(300)
    assert pg.evaluate(OFFEN) == [True, False] and pg.locator('#editor .card[data-bid="k1"] [data-act="soz"]:visible').count() == 5
    z = pg.locator('#editor .card[data-bid="k1"] .tk-z:visible'); assert z.count() == 1 and 'Flussdiagramm' in z.inner_text() and '20' in z.inner_text()
    z.click(); pg.wait_for_timeout(200); assert pg.evaluate(OFFEN) == [False, True] and pg.evaluate("document.activeElement.dataset.k") == 'items.1.text'
    # Neue Aufgabe: Sie ist die offene, der Cursor steht darin
    pg.click('#editor .card[data-bid="k1"] [data-act="task-add"]'); pg.wait_for_timeout(300); assert pg.evaluate(OFFEN) == [False, False, True] and pg.evaluate("document.activeElement.dataset.k") == 'items.2.text'
    pg.click('#editor .card[data-bid="k1"] .task-ed:not(.zu) [data-act="task-up"]'); pg.wait_for_timeout(300); assert pg.evaluate(OFFEN) == [False, True, False]
    pg.click('#editor .card[data-bid="k1"] .task-ed:not(.zu) [data-act="task-del"]'); pg.wait_for_timeout(300); assert sum(pg.evaluate(OFFEN)) == 1 and len(pg.evaluate(OFFEN)) == 2

def test_schreiben_auf_dem_blatt_oeffnet_die_aufgabe_links(lw):
    pg = lw.open(); lw.new_lesson(pg); lw.setup(pg, blocks_standard()); n = pg.locator('#pages [data-ib="items.1.text"]').first; n.scroll_into_view_if_needed(); n.dblclick(); pg.wait_for_timeout(500)
    assert pg.evaluate(OFFEN) == [False, True]; pg.keyboard.press('Escape')

def test_eine_suche_und_zwei_leisten(lw):
    pg = lw.open(); lw.new_lesson(pg); lw.setup(pg, blocks_standard()); assert pg.locator('.msr-btn').count() == 0 and pg.locator('#editor .fold-bar:visible').count() == 0
    r = pg.evaluate("() => [document.querySelector('#editor .area-bar').getBoundingClientRect().height, [...document.querySelectorAll('button')].filter(n => n.offsetParent && n.innerText.trim() === 'Mehr').length]"); assert r[0] < 125 and r[1] == 0, r
    pg.keyboard.press('Control+k'); pg.keyboard.type('Multimodalität'); pg.keyboard.press('Enter'); pg.wait_for_timeout(700); assert pg.input_value('#msr-q') == 'Multimodalität' and 'von' in pg.inner_text('#msr .msr-n') or pg.evaluate("document.querySelectorAll('#pages .msr-hit, #pages mark').length") > 0

def test_basis_ohne_leeren_kasten(lw):
    pg = lw.open(init=BASIS); lw.setup(pg, blocks_standard())
    leer = pg.evaluate("() => [...document.querySelectorAll('#editor > div')].filter(n => n.offsetParent && n.offsetHeight > 4 && getComputedStyle(n).borderTopWidth !== '0px' && !n.innerText.trim() && !n.querySelector('input,textarea,.rtx')).map(n => n.className)"); assert leer == [], leer
