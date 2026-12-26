"""Klassenbildschirm direkt auf dem iPad geöffnet (zum Beispiel auf den Beamer gespiegelt): dasselbe Regiepult, ohne zweites Gerät."""
import pytest
from test_companion_regiepult import bilddatei, GELADEN, FARBE

DA = "() => [...document.querySelectorAll('.lfc-prw .tw')].map(e => e.className.match(/tw-(\\w+)/)[1]).join(' ')"
def tt(pg, sel, dx=.5, dy=.5): r = pg.evaluate("s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }", sel); pg.touchscreen.tap(r[0] + r[2] * dx, r[1] + r[3] * dy); pg.wait_for_timeout(500)
def auf(lw, w=1180, h=820):
    pg = lw.tablet(w, h, init="localStorage.setItem('abw.lfctip3', '5')"); lw.grundschule(pg); pg.evaluate("__S.prefs.twLaut = true; __PF()"); pg.evaluate("document.querySelector('.brand .logo').click()"); pg.wait_for_timeout(800); pg.tap('.hm-hero-a [data-hm="ks"], .hm-kas [data-hm="ks"]'); pg.wait_for_selector('.lfc-prw .tw', timeout=6000); pg.wait_for_timeout(500); return pg

@pytest.mark.parametrize('g', [(1180, 820), (820, 1180), (390, 844)])
def test_bedienen_auf_demselben_geraet(lw, g):
    pg = auf(lw, *g); assert pg.locator('.lfc-st').first.is_hidden() and not pg.locator('.pr .pro-top').is_visible()
    pg.tap('#lfc-root [data-bsz="still"]'); pg.wait_for_timeout(700); assert pg.evaluate(DA) == 'symbol timer'; pg.tap('[data-bdk="ampel"]'); pg.wait_for_timeout(700); assert pg.evaluate(DA) == 'symbol timer ampel' and pg.locator('.lfc-prw .tw-tm.run').count() == 1
    tt(pg, '.lfc-prw .tw-timer'); assert pg.locator('.lfc-prw .tw-tm.run').count() == 0; tt(pg, '.lfc-prw .tw-ampel i.g'); assert pg.locator('.lfc-prw .tw-ampel i.g.on').count() == 1 == pg.locator('.pr-unten .tw-ampel i.g.on').count()
    if g[0] == 1180: pg.tap('.lfc-bed [data-bz0]')
    pg.tap('[data-bdk="wuerfel"]'); pg.wait_for_timeout(600); assert pg.evaluate(DA) == 'symbol timer ampel wuerfel'; pg.locator('[data-l="rueck"]').first.tap(); pg.wait_for_timeout(600); assert pg.evaluate(DA) == 'symbol timer ampel'
    # Nur das Bild: keine Leisten; ein Tipp ins Bild wirkt, die Knöpfe gehen von selbst wieder weg
    pg.locator('.lfc-top [data-l="pur"], .lfc-bot [data-l="pur"]').first.tap(); pg.wait_for_timeout(500); assert pg.locator('.lfc-top').is_hidden() and pg.locator('.lfc-bed .bed-c').count() == 0 and pg.locator('.lfc-board').bounding_box()['width'] > g[0] * .95
    tt(pg, '.lfc-prw .tw-ampel i.r'); assert pg.locator('.lfc-prw .tw-ampel i.r.on').count() == 1 and pg.locator('.lfc-bed .licht').count() == 3; pg.wait_for_timeout(5400); assert pg.locator('.lfc-bed .licht').count() == 0
    pg.tap('.lfc-purx'); pg.wait_for_timeout(400); assert pg.locator('.lfc-top').is_visible()
    # Schließen führt auf die Startseite, wieder öffnen geht
    pg.tap('.lfc-x'); pg.wait_for_timeout(500); assert pg.locator('.pr').count() == 0 and pg.locator('#lfc-root').count() == 0 and pg.locator('.hm').is_visible() and pg.evaluate("document.body.classList.contains('lfc-on')") is False
    pg.tap('.hm-hero-a [data-hm="ks"], .hm-kas [data-hm="ks"]'); pg.wait_for_selector('.lfc-prw .tw', timeout=6000); assert pg.evaluate(DA) == 'symbol timer'
    assert not lw.errs, lw.errs

def test_foto_schreiben_und_klasse_wechseln(lw):
    pg = auf(lw)
    with pg.expect_file_chooser() as fc: pg.tap('[data-bdk="bild"]')
    fc.value.set_files(bilddatei()); pg.wait_for_function(GELADEN, arg='.lfc-prw .tw-bild img', timeout=15000); assert pg.evaluate(DA).endswith('bild')
    pg.tap('[data-bdk="@st"]'); r = pg.locator('.lfc-board').bounding_box(); pg.mouse.move(r['x'] + 200, r['y'] + 200); pg.mouse.down(); pg.mouse.move(r['x'] + 500, r['y'] + 260, steps=8); pg.mouse.up(); pg.wait_for_timeout(500); assert pg.evaluate(FARBE, '.lfc-cv') > 400 and pg.evaluate(FARBE, '.pr-unten .pr-stage > .pr-ink') > 400
    pg.tap('.lfc-bed [data-bz0]'); pg.tap('[data-l="menu"]'); assert 'Rechner' not in pg.locator('.lfc-sh').inner_text(); pg.tap('[data-l="klw"]'); pg.locator('.lfc-sh [data-pick]').nth(1).tap(); pg.wait_for_timeout(1500); assert pg.locator('.pro-klw select').input_value() == 'k10' and pg.locator('.lfc-prw .tw').count() > 0
    assert not lw.errs, lw.errs
