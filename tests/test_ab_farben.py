"""Farbe je Arbeitsblatt innerhalb einer Stunde; mehr Farben."""

def acc(pg):
    return pg.evaluate("getComputedStyle(document.querySelector('#pages .page')).getPropertyValue('--acc').trim()")

def look(pg):
    pg.evaluate("document.querySelectorAll('.dzp').forEach(x => x.remove())")
    pg.locator('[data-pv="dz-page"]').first.click(); pg.wait_for_timeout(400)

def test_farbe_je_ab(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 't1', 'type': 'tasks', 'title': '', 'items': [{'text': 'Lesen Sie.', 'soz': 'ea'}]}])
    pg.evaluate("""(() => { const P = __S.sheet; P.meta.accent = 'tinte'; P.abs = [{ id: 'ab1', active: true },
      { id: 'ab2', meta: { nr: '', title: 'Fensterseite' }, zrefs: [], blocks: [{ id: 'f1', type: 'tasks', title: '', items: [{ text: 'Analysieren Sie.' }] }] }];
      P.abActive = 0; P.stunde = { title: 'Chatbots' }; __RE(); __RP(); })()"""); pg.wait_for_timeout(500)
    look(pg)
    assert pg.locator('.dzp [data-act="accent"]').count() >= 14, pg.locator('[data-act="accent"]').count()
    assert acc(pg).lower() == '#1f4fa0'
    # AB 2 bekommt Orange, AB 1 bleibt Tinte
    pg.locator('#editor [data-act="abx-go"][data-abk="1"]').click(); pg.wait_for_timeout(400)
    look(pg); pg.evaluate("document.querySelector('.dzp [data-act=\"accent\"][data-v=\"orange\"]').click()"); pg.wait_for_timeout(500)
    assert acc(pg).lower() == '#b4501a'
    pg.locator('#editor [data-act="abx-go"][data-abk="0"]').click(); pg.wait_for_timeout(500)
    assert acc(pg).lower() == '#1f4fa0'
    # Reiter zeigen die Farben
    dots = pg.evaluate("[...document.querySelectorAll('#editor .ab-tab')].map(t => t.style.getPropertyValue('--abc'))")
    assert dots[0].lower() == '#1f4fa0' and dots[1].lower() == '#b4501a', dots
    # Folien der Fensterseite in Orange
    S = pg.evaluate("__PS(true).filter(s => s.acc).map(s => s.acc.c)")
    assert S and all(c.lower() == '#b4501a' for c in S), S
    # für alle übernehmen
    pg.locator('#editor [data-act="abx-go"][data-abk="1"]').click(); pg.wait_for_timeout(400)
    look(pg); pg.evaluate("document.querySelector('.dzp [data-act=\"accent-all\"]').click()"); pg.wait_for_timeout(400)
    pg.locator('#editor [data-act="abx-go"][data-abk="0"]').click(); pg.wait_for_timeout(500)
    assert acc(pg).lower() == '#b4501a'
