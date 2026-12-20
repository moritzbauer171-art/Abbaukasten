"""Klick auf das Logo „LehrWerk“ öffnet die Startseite (auch in Basis); Doppelklick bleibt beim Board."""
import pytest

@pytest.mark.parametrize('umf', ['experte', 'basis'])
def test_logo_startseite(lw, umf):
    pg = lw.open(init=f"localStorage.setItem('abw.umfang', JSON.stringify('{umf}'));"); lw.new_lesson(pg); pg.wait_for_timeout(400)
    assert not pg.evaluate("document.body.classList.contains('home-on')")
    pg.click('.brand .logo'); pg.wait_for_timeout(700)
    assert pg.evaluate("document.body.classList.contains('home-on')")
    assert pg.locator('#home-root .hm').is_visible(); pg.screenshot(path=f'/tmp/home_{umf}.png')
    assert not lw.errs, lw.errs
