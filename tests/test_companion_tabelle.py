"""Tabellen-Erwartungen: auf der Folie verdeckt, Klick am Rechner oder Tippen auf dem Companion deckt am Beamer auf."""

def tbl():
    return {'id': 'tb1', 'type': 'table', 'title': 'Vergleich', 'cols': ['', 'Olimpia', 'ELIZA'],
            'rows': [['Sprache', '', ''], ['Wirkung', '', '']], 'pres': True,
            'eh': [['', '„Ach, ach!“', 'spiegelt Aussagen'], ['', 'Nathanael verliebt sich', 'Nutzer vertrauen sich an']]}

def to_table(pg):
    for _ in range(12):
        if pg.locator('.pr .pr-slide [data-tbid]').count(): return
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(250)

def test_folie_und_klick_am_rechner(lw):
    pg = lw.open(); lw.new_lesson(pg); lw.setup(pg, [tbl()]); pg.wait_for_timeout(500)
    pg.evaluate("__OP(0)"); pg.wait_for_timeout(900); to_table(pg)
    cells = pg.locator('.pr .pr-slide [data-tc]'); assert cells.count() == 4
    assert not pg.locator('.pr .pr-slide .pr-tsol').first.is_visible()
    pg.locator('.pr .pr-slide [data-tc="0.1"]').click(); pg.wait_for_timeout(300)
    assert pg.locator('.pr .pr-slide [data-tc="0.1"] .pr-tsol').is_visible()
    assert not pg.locator('.pr .pr-slide [data-tc="0.2"] .pr-tsol').is_visible()
    # Klick deckt auf statt weiterzublättern; nochmal klicken deckt wieder zu
    assert pg.locator('.pr .pr-slide [data-tbid]').count() == 1
    pg.locator('.pr .pr-slide [data-tc="0.1"]').click(); pg.wait_for_timeout(300)
    assert not pg.locator('.pr .pr-slide [data-tc="0.1"] .pr-tsol').is_visible()

def test_companion_deckt_auf(lw):
    pg = lw.open(); lw.new_lesson(pg); lw.setup(pg, [tbl()]); pg.evaluate("__SV()"); pg.wait_for_timeout(600)
    pg.evaluate("__OP(0)"); pg.wait_for_timeout(900); to_table(pg)
    pad = lw.open('?tafel', viewport={'width': 1180, 'height': 820})
    for _ in range(3):
        try: pad.wait_for_selector('.lfc-tkm', timeout=10000); break
        except Exception: pad.reload()
    pad.wait_for_selector('.lfc-sl .lfc-sol [data-tc]', timeout=15000)
    # Auf dem Companion sind alle Lösungen zu sehen, auf der Folie keine
    assert pad.locator('.lfc-sl [data-tc="1.2"] .pr-tsol').is_visible()
    assert not pg.locator('.pr .pr-slide [data-tc="1.2"] .pr-tsol').is_visible()
    pad.evaluate("""() => { const c = document.querySelector('.lfc-sl [data-tc="1.2"]').getBoundingClientRect(), b = document.querySelector('.lfc-board');
      const ev = t => b.dispatchEvent(new PointerEvent(t, { pointerId: 5, pointerType: 'touch', clientX: c.left + c.width / 2, clientY: c.top + c.height / 2, bubbles: true, cancelable: true, buttons: t === 'pointerup' ? 0 : 1 }));
      ev('pointerdown'); ev('pointerup'); }""")
    pad.wait_for_timeout(200)
    assert 'on' in pad.locator('.lfc-sl [data-tc="1.2"]').get_attribute('class')
    pg.wait_for_function("document.querySelector('.pr .pr-slide [data-tc=\"1.2\"]').classList.contains('on')", timeout=8000)
    assert pg.locator('.pr .pr-slide [data-tc="1.2"] .pr-tsol').is_visible()
    assert not pg.locator('.pr .pr-slide [data-tc="0.1"] .pr-tsol').is_visible()
    # Klick am Rechner kommt auf dem Companion an
    pg.locator('.pr .pr-slide [data-tc="0.1"]').click()
    pad.wait_for_function("document.querySelector('.lfc-sl [data-tc=\"0.1\"]').classList.contains('on')", timeout=10000)
    pad.locator('.lfc-board').screenshot(path='/tmp/pad_tb.png'); pg.locator('.pr .pr-slide').screenshot(path='/tmp/pg_tb.png')
