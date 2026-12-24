"""Blatt verwandeln: Die Wörter fliegen einzeln an ihren neuen Platz."""
import pytest
from conftest import FIX
from test_blatt_verwandeln import oeffnen, verwandeln

BL = FIX / 'blaetter'
REST = "() => ({ hohl: document.querySelectorAll('#vw .vw-hohl, #vw .vw-zu').length, flaechen: document.querySelectorAll('#vw .vw-wf, #vw .vw-pf').length, blass: document.querySelectorAll('#vw .vw-bl').length })"
def flug(pg, name):
    if not pg.locator('#vw').count(): oeffnen(pg)
    pg.set_input_files('#vw-file', str(BL / name)); pg.wait_for_selector('#vw[data-st="flug"]', timeout=60000)

@pytest.mark.parametrize('name,anteil', [('kafka.docx', .85), ('medien.pdf', .9), ('schulbuch/b009.pdf', .8), ('klausur.docx', .8)])
def test_fast_alle_woerter_finden_ihren_platz(lw, name, anteil):
    pg = lw.open(); flug(pg, name); pg.wait_for_selector('#vw .vw-wf', timeout=5000); pg.wait_for_selector('#vw[data-st="fertig"]', timeout=9000)
    z = pg.evaluate("__VW.S().wfZeit"); assert z and z['quote'] >= anteil, z; assert z['ende'] < 3000
    pg.wait_for_timeout(2700); assert pg.evaluate(REST) == {'hohl': 0, 'flaechen': 0, 'blass': pg.evaluate("__VW.S().doc.pages.length")}
    # Danach steht alles wieder da, wo es zum Vergleichen hingehört
    assert pg.evaluate("[getComputedStyle(document.querySelector('.vw-r')).transform, getComputedStyle(document.querySelector('.vw-l')).opacity]") == ['none', '1'] and 'Blasses ist übernommen' in pg.inner_text('.vw-l h3')
    pg.locator('.vw-rg').nth(1).click(); assert pg.locator('#vw-pop').count() == 1

def test_ueberspringen_und_schliessen(lw):
    pg = lw.open(); flug(pg, 'kafka.docx'); pg.wait_for_selector('#vw .vw-wf'); assert 'Klick überspringt' in pg.inner_text('#vw-msg')
    pg.locator('.vw-rg').nth(1).click(); pg.wait_for_selector('#vw[data-st="fertig"]', timeout=700); assert pg.evaluate(REST)['hohl'] == 0 and not pg.locator('#vw-pop').count() and pg.evaluate("document.querySelector('.vw-r').getAnimations().length") == 0
    # Mitten im Flug schließen, dann noch einmal
    pg.click('[data-vw="neu"]'); flug(pg, 'medien.pdf'); pg.wait_for_selector('#vw .vw-wf'); pg.keyboard.press('Escape'); pg.wait_for_selector('#vw', state='detached', timeout=2000); pg.wait_for_timeout(600)
    verwandeln(pg, 'kafka.docx'); pg.wait_for_timeout(300); pg.click('[data-vw="ok"]'); pg.wait_for_timeout(800); assert 'Verwandlung' in pg.evaluate("__S.sheet.meta.title"); assert not lw.errs, lw.errs

def test_vermisstes_bleibt_stehen(lw):
    """Eine Zeile, die nicht gelesen wurde, bleibt auf dem alten Blatt schwarz, alles andere wird blass."""
    pg = lw.open(); verwandeln(pg, 'schulbuch/b009.pdf'); pg.wait_for_timeout(2300)
    b = pg.evaluate("""() => { const S = __VW.S(), P = S.doc.pages[0], e = S.T.find(t => t.art === 'material').els.filter(x => x.t === 'p' && !x.rolle && x.L.length > 2)[0], l = e.L[1], W = P.wo.filter(o => Math.abs(o.y - l.y) < 4 && o.x > l.x - 2 && o.x < l.x1); P.wo = P.wo.filter(x => !W.includes(x)); P.offen = null; S.kok = null; return { x: W[0].x, y: W[0].y, h: W[0].h, w: P.w }; }""")
    pg.evaluate("() => { __VW.flug(); }"); pg.wait_for_selector('#vw[data-st="flug"]'); pg.wait_for_selector('#vw[data-st="fertig"]', timeout=9000); pg.wait_for_timeout(700)
    A = pg.evaluate("""b => { const c = document.querySelector('#vw-alt .vw-bl'), k = c.width / b.w, x = c.getContext('2d'), a = (X, Y) => x.getImageData(X * k, Y * k, 1, 1).data[3]; return [a(b.x + 6, b.y + b.h / 2), a(b.x + 6, b.y - b.h * 3)]; }""", b); assert A == [0, 255], (A, pg.inner_text('.vw-cs'))

def test_langsames_geraet_nimmt_die_einfache_fassung(lw):
    pg = lw.open(); pg.evaluate("localStorage.setItem('abw.vwlahm', JSON.stringify([2, Date.now()]))"); flug(pg, 'kafka.docx'); pg.wait_for_selector('#vw .vw-st', timeout=5000); assert not pg.locator('.vw-wf').count(); pg.wait_for_selector('#vw[data-st="fertig"]', timeout=12000)
    pg.evaluate("localStorage.setItem('abw.vwlahm', JSON.stringify([2, Date.now() - 31 * 864e5]))"); pg.click('[data-vw="neu"]'); flug(pg, 'kafka.docx'); pg.wait_for_selector('#vw .vw-wf', timeout=5000)

def test_handy(lw):
    pg = lw.open(viewport={'width': 390, 'height': 800}); flug(pg, 'kafka.docx'); pg.wait_for_selector('#vw .vw-wf'); pg.wait_for_selector('#vw[data-st="fertig"]', timeout=9000); pg.wait_for_timeout(300)
    assert pg.evaluate(REST) == {'hohl': 0, 'flaechen': 0, 'blass': 0} and pg.get_attribute('#vw', 'data-tab') == 'neu'
