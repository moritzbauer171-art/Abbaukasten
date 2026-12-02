"""Aufgaben über alle Arbeitsblätter einer Stunde durchzählen."""

def nos(pg):
    return [n for n in pg.evaluate("[...document.querySelectorAll('#pages .task-no')].map(x => x.textContent.trim())") if n]

def test_durchzaehlen(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 't1', 'type': 'tasks', 'title': '', 'items': [{'text': 'Lesen Sie.', 'soz': 'ea'}, {'text': 'Fassen Sie zusammen.', 'soz': 'ea'}, {'text': 'Rakete', 'rk': True}]}])
    pg.evaluate("""(() => { const P = __S.sheet; P.abs = [{ id: 'ab1', active: true },
      { id: 'ab2', meta: { nr: '', title: 'Fensterseite', par: true }, zrefs: [], blocks: [{ id: 'f1', type: 'tasks', title: '', items: [{ text: 'Analysieren Sie MyAI.' }, { text: 'Vergleichen Sie.' }] }] },
      { id: 'ab3', meta: { nr: '', title: 'Wandseite', par: true }, zrefs: [], blocks: [{ id: 'w1', type: 'tasks', title: '', items: [{ text: 'Analysieren Sie MetaAI.' }, { text: 'Vergleichen Sie.' }, { text: 'Belegen Sie.' }] }] },
      { id: 'ab4', meta: { nr: '', title: 'Transfer' }, zrefs: [], blocks: [{ id: 'x1', type: 'tasks', title: '', items: [{ text: 'Nehmen Sie Stellung.' }] }] }];
      P.abActive = 0; P.stunde = { title: 'Chatbots' }; __RE(); __RP(); })()"""); pg.wait_for_timeout(500)
    assert nos(pg) == ['1', '2'], nos(pg)
    # aus: jedes AB beginnt bei 1
    pg.locator('#editor [data-act="abx-go"][data-abk="3"]').click(); pg.wait_for_timeout(500)
    assert nos(pg) == ['1'], nos(pg)
    # an: AB 2 und 3 (parallel) beginnen bei 3, AB 4 hinter der höchsten Nummer (3 Aufgaben Wandseite → 5) mit 6
    pg.locator('#editor input[data-st="numCont"]').check(); pg.wait_for_timeout(600)
    assert pg.evaluate("__S.sheet.stunde.numCont") is True
    assert nos(pg) == ['6'], nos(pg)
    pg.locator('#editor [data-act="abx-go"][data-abk="1"]').click(); pg.wait_for_timeout(500)
    assert nos(pg) == ['3', '4'], nos(pg)
    pg.locator('#editor [data-act="abx-go"][data-abk="2"]').click(); pg.wait_for_timeout(500)
    assert nos(pg) == ['3', '4', '5'], nos(pg)
    # Folien und Haken in der Karte „Stunde“
    T = pg.evaluate("__PS(true).filter(s => s.k === 'tasks').map(s => s.items.map(x => x.no).join(','))")
    assert T[0] == '1,2,0' and T[-1] == '6', T
    assert pg.locator('#editor input[data-st="numCont"]').count() == 1


def test_durchzaehlen_materialien(lw):
    pg = lw.open(); lw.new_lesson(pg)
    lw.setup(pg, [{'id': 'm1', 'type': 'material', 'title': 'Text A', 'text': 'Eins.', 'source': '', 'glossary': []}, {'id': 'm2', 'type': 'material', 'title': 'Text B', 'text': 'Zwei.', 'source': '', 'glossary': []}])
    pg.evaluate("""(() => { const P = __S.sheet; P.abs = [{ id: 'ab1', active: true },
      { id: 'ab2', meta: { nr: '', title: 'Fenster', par: true }, zrefs: [], blocks: [{ id: 'f1', type: 'material', title: 'MyAI', text: 'Drei.', source: '', glossary: [] }] },
      { id: 'ab3', meta: { nr: '', title: 'Wand', par: true }, zrefs: [], blocks: [{ id: 'w1', type: 'material', title: 'MetaAI', text: 'Vier.', source: '', glossary: [] }, { id: 'w2', type: 'material', title: 'Chat', text: 'Fünf.', source: '', glossary: [] }] },
      { id: 'ab4', meta: { nr: '', title: 'Transfer' }, zrefs: [], blocks: [{ id: 'x1', type: 'material', title: 'Zuckerberg', text: 'Sechs.', source: '', glossary: [] }] }];
      P.abActive = 0; P.stunde = { title: 'Chatbots', numCont: true }; __RE(); __RP(); })()"""); pg.wait_for_timeout(500)
    tags = lambda: pg.evaluate("[...document.querySelectorAll('#pages .mat-no')].map(x => x.textContent.trim())")
    assert tags() == ['M1', 'M2'], tags()
    pg.locator('#editor [data-act="abx-go"][data-abk="1"]').click(); pg.wait_for_timeout(500)
    assert tags() == ['M3'], tags()
    pg.locator('#editor [data-act="abx-go"][data-abk="2"]').click(); pg.wait_for_timeout(500)
    assert tags() == ['M3', 'M4'], tags()
    pg.locator('#editor [data-act="abx-go"][data-abk="3"]').click(); pg.wait_for_timeout(500)
    assert tags() == ['M5'], tags()
