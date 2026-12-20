"""Funktionstour: der Rahmenlehrplan kommt früh (spätestens als 4. Schritt) und zeigt auf den RLP-Knopf, auch in Basis."""
import pytest

@pytest.mark.parametrize('umf', ['experte', 'basis'])
def test_tour_rlp_frueh(lw, umf):
    pg = lw.open(init=f"localStorage.removeItem('abw.tips'); localStorage.removeItem('abw.tour'); localStorage.setItem('abw.umfang', JSON.stringify('{umf}'));")
    pg.wait_for_selector('#tour-root .tour-card', timeout=30000)
    for step in range(1, 6):
        if 'Rahmenlehrplan' in pg.locator('#tour-t').inner_text(): break
        pg.click('#tour-root [data-tour="next"]'); pg.wait_for_timeout(300)
    assert 'Rahmenlehrplan' in pg.locator('#tour-t').inner_text() and step <= 4, step
    spot = pg.locator('#tour-root .tour-spot').bounding_box(); rlp = pg.locator('#btn-rlp').bounding_box()
    assert spot and rlp and abs(spot['x'] + 6 - rlp['x']) < 3, (spot, rlp)
    lw.errs.clear()
