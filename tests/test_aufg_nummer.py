"""Aufgabennummern frei wählen: Nummernfeld in der Aufgabe, danach wird weitergezählt."""
def nos(pg):
    return pg.evaluate("[...document.querySelectorAll('#pages .task:not(.wx-h) > .task-no')].map(x => x.textContent.trim())")

def setv(pg, i, v, bid='t1'):
    pg.evaluate('''([bid, i, v]) => { const el = document.querySelector(`#editor [data-bid="${bid}"] input[data-k="items.${i}.no"]`); el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); el.blur(); }''', [bid, i, v])
    pg.wait_for_timeout(900)

def test_eigene_aufgabennummer(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 't1', 'type': 'tasks', 'title': '', 'items': [{'text': 'Lesen Sie'}, {'text': 'Fassen Sie zusammen'}, {'text': 'Erläutern Sie'}]},
                  {'id': 't2', 'type': 'tasks', 'title': '', 'items': [{'text': 'Beurteilen Sie'}]}])
    pg.wait_for_timeout(800); pg.evaluate("__S.sel = 't1'; __RE()"); pg.wait_for_timeout(300)
    assert nos(pg) == ['1', '2', '3', '4']
    assert pg.locator('#editor [data-bid="t1"] input[data-k="items.1.no"]').input_value() == '2'
    setv(pg, 1, '5'); assert pg.evaluate("__S.sheet.blocks[0].items[1].no") == '5'
    assert nos(pg) == ['1', '5', '6', '7'], nos(pg)
    assert pg.locator('#editor [data-bid="t1"] input[data-k="items.2.no"]').input_value() == '6'
    setv(pg, 1, '2a'); assert nos(pg) == ['1', '2a', '3', '4'], nos(pg)
    setv(pg, 0, '3'); assert nos(pg) == ['3', '2a', '3', '4'], nos(pg)
    setv(pg, 0, ''); setv(pg, 1, ''); assert nos(pg) == ['1', '2', '3', '4'], nos(pg)
    # Präsentation und Verlaufsplan übernehmen die Nummer
    assert pg.evaluate("'no' in __S.sheet.blocks[0].items[1]") is False
    setv(pg, 1, '2'); assert pg.evaluate("'no' in __S.sheet.blocks[0].items[1]") is False
    setv(pg, 2, '7')
    sl = pg.evaluate("JSON.stringify(__PS(true))"); assert '"no":7' in sl.replace(' ', '') or '"no":"7"' in sl, sl[:400]
