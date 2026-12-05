"""Materialnummern frei wählen: Feld „Nr.“, danach wird weitergezählt."""
def mk(i, **kw):
    return {'id': 'm%d' % i, 'type': 'material', 'title': 'Text %d' % i, 'text': 'Ein kurzer Text.', **kw}

def labels(pg):
    return pg.evaluate("[...document.querySelectorAll('#pages .mat-no')].map(x => x.textContent.trim())")

def setv(pg, v):
    pg.evaluate('''v => { const i = document.querySelector('#editor [data-bid="m2"] input[data-k="mno"]'); i.focus(); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.blur(); }''', v)

def test_eigene_nummer(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [mk(1), mk(2), mk(3), {'id': 'c1', 'type': 'chat', 'people': [{'n': 'A'}, {'n': 'B'}], 'msgs': [{'p': 0, 't': 'Hallo'}]}])
    pg.wait_for_timeout(800)
    assert [l[:2] for l in labels(pg)] == ['M1', 'M2', 'M3', 'M4'], labels(pg)
    # Feld im Editor: leer, Platzhalter = automatische Nummer
    pg.evaluate("__S.sel = 'm2'; __RE()"); pg.wait_for_timeout(300)
    inp = pg.locator('#editor [data-bid="m2"] input[data-k="mno"]')
    assert inp.get_attribute('placeholder') == 'M2' and inp.input_value() == ''
    setv(pg, '5'); pg.wait_for_timeout(900)
    assert pg.evaluate("__S.sheet.blocks[1].mno") == '5'
    L = labels(pg); assert [l.split()[0] for l in L] == ['M1', 'M5', 'M6', 'M7'], L
    setv(pg, '2a'); pg.wait_for_timeout(900)
    L = labels(pg); assert [l.split()[0] for l in L] == ['M1', 'M2a', 'M3', 'M4'], L
    setv(pg, 'Text A'); pg.wait_for_timeout(900)
    L = labels(pg); assert L[1].startswith('Text A') and L[2].startswith('M2'), L
    setv(pg, ''); pg.wait_for_timeout(900)
    L = labels(pg); assert [l.split()[0] for l in L] == ['M1', 'M2', 'M3', 'M4'], L
