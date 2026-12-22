"""Neue Blätter: Abstände oben/unten standardmäßig „weniger“; im Grundkurs Material und Aufgaben in 9,5 pt.
Im „Aussehen der Seite“ (Vorschau) lassen sich alle Schriftgrößen auf einmal ändern."""
def test_standards_und_alle_schriften(lw):
    pg = lw.open(); lw.new_lesson(pg); pg.wait_for_timeout(400)
    r = pg.evaluate("() => { const S = __S.sheet; return { kl: S.klasse, h: S.meta.headGap, b: S.meta.botGap, m: S.blocks.filter(x => x.type === 'material').map(x => x.fmt && x.fmt.size), t: S.blocks.filter(x => x.type === 'tasks').map(x => x.fs) }; }")
    assert r['h'] == 'w' and r['b'] == 'w', r
    if r['kl'] == 'gk':
        assert set(r['m']) <= {'S'} and set(r['t']) <= {'S'}, r
    # Seiten-Popover aus der Vorschau
    pg.click('#pv-opts [data-pv="dz-page"]'); pg.wait_for_timeout(300)
    btn = pg.locator('[data-act="all-fs"][data-v="M11"]').first
    assert btn.is_visible()
    btn.click(); pg.wait_for_timeout(400)
    r2 = pg.evaluate("() => __S.sheet.blocks.filter(x => x.type === 'material' || x.type === 'tasks').map(x => x.type === 'material' ? x.fmt.size : x.fs)")
    assert r2 and all(v == 'M11' for v in r2), r2
    assert pg.locator('[data-act="all-fs"][data-v="M11"][aria-pressed="true"]').count() >= 1
    assert not lw.errs, lw.errs

def _add(pg, label):
    pg.click('#editor [data-act="bk-open"]'); pg.wait_for_timeout(250)
    pg.locator(f'#bk-list .bk-it:has(b:text-is("{label}"))').first.click(); pg.wait_for_timeout(350)

def test_neue_bausteine_je_klasse(lw):
    pg = lw.open(); lw.new_lesson(pg); pg.wait_for_timeout(300)
    fs = "() => __S.sheet.blocks.filter(x => x.type === 'tasks').map(x => x.fs || '').sort()"
    gk = pg.evaluate("__S.sheet.klasse") == 'gk'; before = pg.evaluate(fs)
    pg.evaluate("() => { __S.sheet.klasse = 'k10'; }")
    _add(pg, 'Aufgaben')
    assert pg.evaluate(fs) == sorted(before + ['']), (before, pg.evaluate(fs))
    if gk: assert 'S' in before
    assert not lw.errs, lw.errs
