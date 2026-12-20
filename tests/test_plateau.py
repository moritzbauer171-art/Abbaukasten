"""Plateau als eigene Phase (Phasierung nach Tilman von Brand)."""

def test_plateau_phase(lw):
    pg = lw.open(init="localStorage.setItem('abw.umfang', JSON.stringify('experte'))"); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 't1', 'type': 'tasks', 'title': '', 'items': [{'text': 'Arbeiten Sie heraus …', 'soz': 'ea', 'ph': 'era', 'min': '12'}]},
                  {'id': 't2', 'type': 'tasks', 'title': '', 'items': [{'text': 'Legen Sie die Begriffe fest.', 'soz': 'pl', 'ph': 'plat', 'min': '5'}]},
                  {'id': 't3', 'type': 'tasks', 'title': '', 'items': [{'text': 'Analysieren Sie den Chat.', 'soz': 'pa', 'ph': 'era', 'min': '13'}]}])
    pg.evaluate("__S.out = 'vp'; __S.area = 'pres'; __RE(); __RP()"); pg.wait_for_timeout(700)
    assert 'Plateau' in pg.locator('#pages').inner_text(), 'Plateau fehlt im Verlaufsplan'
    pg.evaluate("__S.sheet.blocks[2].items[0].ph = 'urt'; __RP()"); pg.wait_for_timeout(500)
    assert 'Urteil/Transfer' in pg.locator('#pages').inner_text(), 'Urteil/Transfer fehlt im Verlaufsplan'
    pg.evaluate("__S.sheet.blocks[2].items[0].ph = 'anw'; __RP()"); pg.wait_for_timeout(500)
    assert 'Anwendung' in pg.locator('#pages').inner_text(), 'Anwendung fehlt im Verlaufsplan'
    pg.evaluate("__S.sheet.blocks[2].items[0].ph = 'urteil'; __RP()"); pg.wait_for_timeout(500)
    t = pg.locator('#pages').inner_text(); assert 'Urteil' in t and 'Urteil/Transfer' not in t, 'Urteil fehlt im Verlaufsplan'
    pg.evaluate("__S.out = 'blatt'; __S.area = 'blatt'; __RE(); __RP()"); pg.wait_for_timeout(300)
    # Plateau gilt als Sicherung: nach der ersten Erarbeitung wird keine Sicherung eingefügt, nach der zweiten schon
    pg.evaluate("(() => { const b = document.createElement('button'); b.dataset.act = 'sich-fill'; document.querySelector('#editor').appendChild(b); b.click(); })()"); pg.wait_for_timeout(400)
    order = pg.evaluate("__S.sheet.blocks.map(b => b.type === 'step' ? 'step:' + b.ph : b.id)")
    assert order[:3] == ['t1', 't2', 't3'], order
