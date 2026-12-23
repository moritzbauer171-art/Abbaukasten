"""Ränge: der höchste Rang und die Wall of Fame beginnen bei derselben Zahl geteilter Stunden."""
import pytest
@pytest.mark.parametrize('n,rang,rest', [(10, 'Held des Lehrens', 'noch 10 bis „Lehrlegende“'), (20, 'Lehrlegende', 'noch 30 bis „Absolute Lehrlegende“'), (49, 'Lehrlegende', 'noch 1 bis'), (50, 'Absolute Lehrlegende', 'höchster Rang')])
def test_rang(lw, n, rang, rest):
    pg = lw.open(viewport={'width': 1440, 'height': 1000}); lw.new_lesson(pg)
    pg.evaluate("n => { __S.shared = Array.from({ length: n }, (_, i) => ({ id: 's' + i, sheetId: 'x' + i, mine: true, title: 'T' + i, klasse: 'Grundkurs', fach: 'deutsch', text: '', autor: 'M', q: '', cats: [], stufe: 'OS', updatedAt: 1797600000000 })); __S.sharedAt = Date.now() + 1e9; }", n)
    pg.click('.brand .logo'); pg.wait_for_timeout(800); l = pg.locator('#home-root .rk-line').first
    assert l.locator('b').first.inner_text() == rang and rest in l.inner_text(), l.inner_text()
    l.locator('[data-rk="all"]').click(); pg.wait_for_timeout(300); L = pg.locator('#rk-ov .rk-list li')
    assert L.count() == 7 and 'ab 50' in L.nth(5).inner_text() and 'ab 50' in L.nth(6).inner_text()
    assert (pg.locator('#rk-ov .rk-fame.got').count() == 1) == (n >= 50) == (pg.locator('#rk-ov li.cur').inner_text().startswith('Absolute'))
    if n == 50: pg.screenshot(path='tests/_out/raenge.png')
    assert not lw.errs, lw.errs
